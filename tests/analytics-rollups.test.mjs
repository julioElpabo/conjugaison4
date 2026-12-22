import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { aggregateEventBatch, calendarDays, rewriteAnalyticsEventQuery, analyticsReportDatabase } from '../server/services/analytics-rollups.ts'
import { acceptsAnalyticsCronAuthorization, ensureAnalyticsCronCredentials, readAnalyticsCronCredentials } from '../server/services/analytics-cron.ts'

const event = (id, metadata = {}, overrides = {}) => ({ id: String(id), sessionId: 'session-A', eventName: 'feature_selected',
  actorType: 'anonymous', metadata: JSON.stringify(metadata), createdAt: '2026-12-01 08:00:00', ...overrides })

test('regroupe les répétitions sans perdre sessions, populations, dimensions ou dernière utilisation', () => {
  const groups = aggregateEventBatch([
    event(1, { feature: 'exercise.chat', questionId: 1 }),
    event(2, { questionId: 2, feature: 'exercise.chat' }, { createdAt: '2026-12-01 10:00:00' }),
    event(3, { feature: 'exercise.chat' }, { sessionId: 'session-B' }),
    event(4, { feature: 'exercise.chat' }, { actorType: 'learner' }),
    event(5, { feature: 'exercise.chat', falc: 'true', showDate: false }),
    event(6, { feature: null }), event(7, {}),
  ])
  assert.equal(groups.length, 6)
  assert.equal(groups[0].count, 2)
  assert.equal(groups[0].lastUsedAt, '2026-12-01 10:00:00')
  assert.equal(groups.reduce((sum, group) => sum + group.count, 0), 7)
  assert.equal(new Set(groups.map(row => row.sessionId)).size, 2)
  assert.equal(groups[0].metadata.includes('questionId'), false)
  assert.notEqual(groups[4].hash, groups[5].hash, 'null JSON diffère d’une clé absente')
  const withoutDimensions = aggregateEventBatch([event(8, {}, { metadata: 'null' }), event(9, {}, { metadata: null })])
  assert.equal(withoutDimensions.length, 1, 'les anciennes métadonnées JSON null se traitent comme les métadonnées SQL NULL')
  assert.equal(withoutDimensions[0].count, 2)
})

test('les jours sont inclusifs, y compris année bissextile, et les dates SQL sont contrôlées', () => {
  assert.deepEqual(calendarDays('2024-02-28', '2024-03-01'), ['2024-02-28', '2024-02-29', '2024-03-01'])
  for (const [start, end] of [['2026-02-30', '2026-03-01'], ['2026-99-99', '2027-01-01'], ["2026-01-01'", '2026-12-01'], ['2026-12-02', '2026-12-01']]) {
    assert.throws(() => calendarDays(start, end), error => error.statusCode === 400)
  }
})

test('utilise les poids pour les totaux et conserve COUNT DISTINCT, jointures, horodatages et jour courant', () => {
  const sql = `SELECT COUNT(*) AS value, COUNT(DISTINCT events.session_id) AS sessions,
    MAX(created_at) AS latest, SUM(CASE WHEN event_name='exercise_started' THEN 1 ELSE 0 END) AS starts
    FROM analytics_events events JOIN analytics_sessions s ON s.session_id=events.session_id
    WHERE created_at>=? GROUP BY events.actor_type`
  const prepared = rewriteAnalyticsEventQuery(sql, '2026-12-01', '2026-12-22', '2026-12-22')
  assert.match(prepared, /COALESCE\(SUM\(multiplicity\),0\)/)
  assert.match(prepared, /COUNT\(DISTINCT events.session_id\)/)
  assert.match(prepared, /MAX\(last_used_at\)/)
  assert.match(prepared, /THEN multiplicity ELSE 0 END/)
  assert.match(prepared, /\) AS events JOIN analytics_sessions/)
  assert.match(prepared, /created_at>='2026-12-22'/)
  assert.match(prepared, /day<'2026-12-22'/)
  assert.doesNotMatch(rewriteAnalyticsEventQuery(sql, '2026-12-01', '2026-12-20', '2026-12-22'), /UNION ALL/)
  assert.equal(rewriteAnalyticsEventQuery('SELECT COUNT(*) FROM learner_accounts', '2026-12-01', '2026-12-22', '2026-12-22'), 'SELECT COUNT(*) FROM learner_accounts')
})

test('une période courte garde les données brutes ; une longue période incomplète ne publie aucun zéro trompeur', async () => {
  const untouched = { query() { throw new Error('requête inattendue') } }
  assert.equal(await analyticsReportDatabase(untouched, '2026-12-01', '2026-12-07'), untouched)
  const queries = []
  const pending = { async query(sql) {
    queries.push(sql)
    if (sql.includes('MIN(created_at)')) return [[{ firstDay: '2026-12-01', lastDay: '2026-12-22' }]]
    if (sql.includes('CURRENT_DATE()')) return [[{ today: '2026-12-22' }]]
    if (sql.includes('MAX(updated_at)')) return [[{ lastActivity: null }]]
    if (sql.includes('ORDER BY day DESC')) return [[{ day: '2026-12-21', status: 'ready', processedEvents: 5 }]]
    return [[]]
  } }
  await assert.rejects(analyticsReportDatabase(pending, '2026-12-01', '2026-12-22'), error => error.statusCode === 503 && error.data.code === 'ANALYTICS_PREPARING')
  const rawReads = queries.filter(sql => sql.includes('FROM analytics_events'))
  assert.equal(rawReads.length, 1)
  assert.match(rawReads[0], /MIN\(created_at\)[\s\S]*MAX\(created_at\)/, 'seules les bornes indexées sont lues, pas les événements détaillés')
})

test('le secret Cron est privé, stable, indépendant des identifiants SQL et absent des URLs', async () => {
  const root = await mkdtemp(join(tmpdir(), 'analytics-cron-secret-'))
  try {
    await Promise.all(Array.from({length: 8}, () => ensureAnalyticsCronCredentials('https://example.test/fr/', root)))
    const first = await readAnalyticsCronCredentials(root)
    await ensureAnalyticsCronCredentials('https://example.test/', root)
    assert.deepEqual(await readAnalyticsCronCredentials(root), first)
    assert.equal((await stat(join(root, '.private/analytics-cron.json'))).mode & 0o777, 0o600)
    assert.equal(first.url, 'https://example.test/api/tasks/analytics')
    assert.equal(acceptsAnalyticsCronAuthorization('Bearer ' + first.token, first.token), true)
    for (const header of [undefined, '', first.token, 'Bearer wrong', 'Bearer ' + 'x'.repeat(64)]) assert.equal(acceptsAnalyticsCronAuthorization(header, first.token), false)
    await assert.rejects(ensureAnalyticsCronCredentials('https://other.test/', root))
    const launcher = await readFile(new URL('../scripts/run-analytics-cron.php', import.meta.url), 'utf8')
    assert.match(launcher, /PHP_SAPI !== 'cli'/)
    assert.match(launcher, /Authorization: Bearer/)
    assert.match(launcher, /CURLOPT_FOLLOWLOCATION => false/)
    assert.doesNotMatch(launcher, /DB_PASSWORD|mysqli|PDO/)
  } finally { await rm(root, { recursive: true, force: true }) }
})
