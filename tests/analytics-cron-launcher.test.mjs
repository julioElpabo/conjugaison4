import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { mkdtemp, mkdir, copyFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createError } from 'h3'
import { ensureAnalyticsCronCredentials, readAnalyticsCronCredentials } from '../server/services/analytics-cron.ts'

function php(script) {
  return new Promise((resolve, reject) => {
    const child = spawn('php', [script], { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = '', stderr = ''
    child.stdout.on('data', data => { stdout += data }); child.stderr.on('data', data => { stderr += data })
    child.on('error', reject); child.on('close', code => resolve({ code, stdout, stderr }))
  })
}

test('le lanceur PHP appelle réellement le traitement avec un en-tête privé et remonte les erreurs sans secret', async () => {
  const root = await mkdtemp(join(tmpdir(), 'analytics-php-test-'))
  const requests = []
  let status = 200
  const server = createServer((req, res) => {
    requests.push({ url: req.url, authorization: req.headers.authorization })
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true, batches: 4, events: 8000, completedDays: 1, secretNotForOutput: 'internal' }))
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
