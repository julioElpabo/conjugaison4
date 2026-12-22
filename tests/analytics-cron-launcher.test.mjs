import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { mkdtemp, mkdir, copyFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createError } from 'h3'
import { ensureAnalyticsCronCredentials, readAnalyticsCronCredentials } from '../server/services/analytics-cron.ts'

function php(script, args = []) {
  return new Promise((resolve, reject) => {
    const child = spawn('php', [script, ...args], { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = '', stderr = ''
    child.stdout.on('data', data => { stdout += data }); child.stderr.on('data', data => { stderr += data })
    child.on('error', reject); child.on('close', code => resolve({ code, stdout, stderr }))
  })
}

test('le lanceur PHP appelle réellement le traitement avec un en-tête privé et remonte les erreurs sans secret', async () => {
  const root = await mkdtemp(join(tmpdir(), 'analytics-php-test-'))
  const requests = []
  let status = 200
  let responses = []
  const server = createServer((req, res) => {
    requests.push({ url: req.url, authorization: req.headers.authorization })
    const response = responses.shift() || { ok: true, batches: 4, events: 8000, completedDays: 1, secretNotForOutput: 'internal' }
    res.writeHead(response.httpStatus || status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(response))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    await mkdir(join(root, 'scripts'))
    const script = join(root, 'scripts/run-analytics-cron.php')
    await copyFile(new URL('../scripts/run-analytics-cron.php', import.meta.url), script)
    const missing = await php(script)
    assert.equal(missing.code, 1)
    assert.doesNotMatch(missing.stderr, /Warning:|file_get_contents|\.json/)
    await ensureAnalyticsCronCredentials(`http://127.0.0.1:${server.address().port}`, root)
    const { token } = await readAnalyticsCronCredentials(root)
    const result = await php(script)
    assert.equal(result.code, 0, result.stderr)
    assert.deepEqual(JSON.parse(result.stdout), { ok: true, batches: 4, events: 8000, completedDays: 1 })
    assert.deepEqual(requests[0], { url: '/api/tasks/analytics', authorization: 'Bearer ' + token })
    assert.doesNotMatch(result.stdout + result.stderr, new RegExp(token + '|internal'))
    responses = [
      { ok: true, busy: false, batches: 4, events: 8000, completedDays: 0 },
      { ok: true, busy: false, batches: 1, events: 12, completedDays: 1 },
      { ok: true, busy: false, batches: 0, events: 0, completedDays: 0 },
    ]
    const daily = await php(script, ['--daily'])
    assert.equal(daily.code, 0, daily.stderr)
    assert.deepEqual(JSON.parse(daily.stdout), { ok: true, busy: false, passes: 3, batches: 5, events: 8012, completedDays: 1, moreWork: false })
    responses = [{ ok: true, busy: true, batches: 0, events: 0, completedDays: 0 }]
    const busy = await php(script, ['--daily'])
    assert.equal(busy.code, 0, busy.stderr)
    assert.equal(JSON.parse(busy.stdout).passes, 1, 'le mode quotidien ne boucle pas contre un travailleur occupé')
    assert.equal(JSON.parse(busy.stdout).busy, true)
    responses = [
      { ok: true, busy: false, batches: 4, events: 8000, completedDays: 0 },
      { httpStatus: 503 },
    ]
    const interrupted = await php(script, ['--daily'])
    assert.equal(interrupted.code, 1)
    assert.match(interrupted.stderr, /HTTP 503/)
    assert.equal(interrupted.stdout, '', 'aucun succès global après un lot interrompu')
    assert.equal(responses.length, 0)
    assert.equal(requests.every(request => request.url === '/api/tasks/analytics' && request.authorization === 'Bearer ' + token), true)
    assert.doesNotMatch(daily.stdout + busy.stdout + interrupted.stderr, new RegExp(token))
    const invalid = await php(script, ['--unexpected'])
    assert.equal(invalid.code, 1)
    assert.match(invalid.stderr, /Argument accepté/)
    status = 503
    const failure = await php(script)
    assert.equal(failure.code, 1)
    assert.match(failure.stderr, /HTTP 503/)
    assert.equal(failure.stdout, '')
    assert.doesNotMatch(failure.stderr, new RegExp(token))
  } finally { await new Promise(resolve => server.close(resolve)); await rm(root, { recursive: true, force: true }) }
})

test('la route Cron refuse un appel sans secret avant toute connexion SQL', async () => {
  const root = await mkdtemp(join(tmpdir(), 'analytics-task-route-'))
  const originalCwd = process.cwd()
  const saved = new Map(['defineEventHandler', 'createError', 'setResponseHeader', 'getHeader', 'useDatabase'].map(key => [key, globalThis[key]]))
  let header, databaseCalls = 0
  const headers = {}
  globalThis.defineEventHandler = handler => handler
  globalThis.createError = createError
  globalThis.setResponseHeader = (_, name, value) => { headers[name] = value }
  globalThis.getHeader = () => header
  globalThis.useDatabase = () => {
    databaseCalls++
    return { async getConnection() { return { async query() { return [[{ acquired: 0 }]] }, release() {} } } }
  }
  process.chdir(root)
  try {
    const handler = (await import('../server/api/tasks/analytics.get.ts')).default
    await assert.rejects(handler({}), error => error.statusCode === 503)
    await ensureAnalyticsCronCredentials('https://example.test', root)
    const { token } = await readAnalyticsCronCredentials(root)
    for (const value of [undefined, 'Bearer incorrect']) {
      header = value
      await assert.rejects(handler({}), error => error.statusCode === 401)
      assert.equal(databaseCalls, 0)
    }
    header = 'Bearer ' + token
    assert.deepEqual(await handler({}), { ok: true, busy: true, batches: 0, events: 0, completedDays: 0 })
    assert.equal(headers['Cache-Control'], 'no-store')
    assert.equal(databaseCalls, 1)
  } finally {
    process.chdir(originalCwd)
    for (const [key, value] of saved) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value }
    await rm(root, { recursive: true, force: true })
  }
})
