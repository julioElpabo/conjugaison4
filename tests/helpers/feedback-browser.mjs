import { spawn } from 'node:child_process'
import { access, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'

const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds))

async function firstExecutable(candidates) {
  for (const candidate of candidates) {
    if (!candidate) continue
    try {
      await access(candidate)
      return candidate
    } catch {
      // Essaie le chemin suivant.
    }
  }
  return ''
}

async function chromeExecutable() {
  const pathCandidates = String(process.env.PATH || '')
    .split(delimiter)
    .flatMap(directory => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].map(name => join(directory, name)))
  return firstExecutable([
    process.env.CHROME_BIN,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    ...pathCandidates,
  ])
}

export async function launchBrowser() {
  const executable = await chromeExecutable()
  if (!executable) return { unavailable: 'Chrome ou Chromium n’est pas installé sur ce serveur.' }

  const profile = await mkdtemp(join(tmpdir(), 'tatitotu-browser-tests-'))
  const child = spawn(executable, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--no-sandbox', '--disable-dev-shm-usage', '--remote-debugging-address=127.0.0.1',
    '--remote-debugging-port=0', '--window-size=1680,1300', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore' })

  const activePortFile = join(profile, 'DevToolsActivePort')
  let debuggerAddress = ''
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (child.exitCode !== null) break
    try {
      const [port, browserPath] = (await readFile(activePortFile, 'utf8')).trim().split('\n')
      if (port && browserPath) {
        debuggerAddress = `ws://127.0.0.1:${port}${browserPath}`
        break
      }
    } catch {
      await delay(100)
    }
  }

  if (!debuggerAddress) {
    child.kill('SIGTERM')
    await rm(profile, { recursive: true, force: true })
    return { unavailable: 'Le navigateur sans interface n’a pas pu démarrer sur ce serveur.' }
  }

  return {
    debuggerAddress,
    async close() {
      child.kill('SIGTERM')
      await Promise.race([
        new Promise(resolve => child.once('exit', resolve)),
        delay(2_000),
      ])
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
    },
  }
}

export async function connect(debuggerAddress, baseUrl = '') {
  const socket = new WebSocket(debuggerAddress)
  const pending = new Map()
  const events = new Map()
  let nextId = 0

  socket.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.id && pending.has(message.id)) {
      const operation = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) operation.reject(new Error(message.error.message))
      else operation.resolve(message.result)
      return
    }
    const key = `${message.sessionId || ''}:${message.method}`
    const listeners = events.get(key) || []
    events.delete(key)
    for (const resolve of listeners) resolve(message.params)
  }
  await new Promise((resolve, reject) => {
    socket.onopen = resolve
    socket.onerror = () => reject(new Error('Connexion impossible au navigateur.'))
  })

  function send(method, params = {}, sessionId) {
    const id = ++nextId
    socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }))
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }))
  }
  function once(method, sessionId) {
    const key = `${sessionId || ''}:${method}`
    return new Promise(resolve => events.set(key, [...(events.get(key) || []), resolve]))
  }

  const target = await send('Target.createTarget', { url: 'about:blank' })
  const attached = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true })
  const sessionId = attached.sessionId
  await send('Page.enable', {}, sessionId)
  await send('Runtime.enable', {}, sessionId)

  return {
    send: (method, params) => send(method, params, sessionId),
    async evaluate(expression) {
      const response = await send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      }, sessionId)
      if (response.exceptionDetails) {
        throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text || 'Erreur dans la page')
      }
      return response.result.value
    },
    async navigate(path) {
      const loaded = once('Page.loadEventFired', sessionId)
      await send('Page.navigate', { url: `${baseUrl}${path}` }, sessionId)
      await loaded
      await delay(1_800)
    },
    async close() {
      await send('Target.closeTarget', { targetId: target.targetId })
      socket.close()
    },
  }
}

export async function waitFor(page, expression, timeoutMs = 10_000) {
  const startedAt = Date.now()
  let value
  while (Date.now() - startedAt < timeoutMs) {
    value = await page.evaluate(expression)
    if (value) return value
    await delay(200)
  }
  return value
}

