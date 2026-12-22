import assert from 'node:assert/strict'
import { test } from 'node:test'
import mysql from 'mysql2/promise'
import { ROLLUP_SCHEMA, ROLLUP_BATCH_SIZE, calendarDays, queueAnalyticsDays, runAnalyticsRollupBatch, rewriteAnalyticsEventQuery, analyticsReportDatabase } from '../server/services/analytics-rollups.ts'

// Tables temporaires sur une seule connexion : aucune modification des données du site.
test('MariaDB : reprise par lots, rollback, verrou, équivalence des totaux et sessions uniques sur 30/90/365 jours', async () => {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || process.env.NUXT_DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || process.env.NUXT_DB_PORT || 8889),
    database: process.env.DB_NAME || process.env.NUXT_DB_NAME,
    user: process.env.DB_USER || process.env.NUXT_DB_USER,
    password: process.env.DB_PASSWORD || process.env.NUXT_DB_PASSWORD,
  })
  let connectionReleased = 0
  const database = { query: db.query.bind(db), execute: db.execute.bind(db), async getConnection() {
    return { query: db.query.bind(db), beginTransaction: db.beginTransaction.bind(db), commit: db.commit.bind(db), rollback: db.rollback.bind(db), release() { connectionReleased++ } }
  } }
  try {
    await db.query(`CREATE TEMPORARY TABLE analytics_events (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,session_id CHAR(36),event_name VARCHAR(64),
      actor_type VARCHAR(16),metadata JSON,created_at DATETIME,KEY idx_created(created_at)
    ) ENGINE=InnoDB`)
    for (const sql of ROLLUP_SCHEMA) await db.query(sql.replace('CREATE TABLE', 'CREATE TEMPORARY TABLE'))
    const [[{ today }]] = await db.query("SELECT DATE_FORMAT(CURRENT_DATE(),'%Y-%m-%d') AS today")
    const before = count => { const date = new Date(today + 'T12:00:00Z'); date.setUTCDate(date.getUTCDate() - count); return date.toISOString().slice(0, 10) }
    const first = before(2), second = before(1)
    // À minuit, plus de 2000 événements avec le même timestamp : le curseur doit utiliser aussi l'id.
    const events = Array.from({ length: ROLLUP_BATCH_SIZE + 3 }, (_, i) => [
      i % 2 ? 'session-A' : 'session-B', 'feature_selected', i % 3 ? 'anonymous' : 'learner',
      JSON.stringify({ feature: 'exercise.chat', item: 'item', showGrade: i % 2 === 0, questionId: i }), first + ' 00:00:00',
    ])
    events.push(['session-A', 'feature_selected', 'anonymous', JSON.stringify({ feature: 'exercise.chat' }), second + ' 09:00:00'])
    events.push(['session-A', 'exercise_started', null, JSON.stringify({ presentation: 'chat' }), today + ' 11:00:00'])
    await db.query('INSERT INTO analytics_events(session_id,event_name,actor_type,metadata,created_at) VALUES ?', [events])
    await queueAnalyticsDays(database, [first, second])
    // Un échec entre écritures agrégées et curseur doit annuler les deux.
    let injectFailure = true
    const failing = { ...database, async getConnection() {
      const conn = await database.getConnection()
      const query = conn.query
      conn.query = async (sql, values) => {
        if (injectFailure && sql.includes('UPDATE analytics_rollup_days') && sql.includes('SET cursor_at=')) { injectFailure = false; throw Object.assign(new Error('simulated'), { code: 'TEST_FAILURE' }) }
        return query(sql, values)
      }
      return conn
    } }
    await assert.rejects(runAnalyticsRollupBatch(failing, { maxBatches: 1 }), /simulated/)
    assert.equal((await db.query('SELECT COUNT(*) AS n FROM analytics_event_daily'))[0][0].n, 0)
    assert.equal((await db.query('SELECT SUM(processed_events) AS n FROM analytics_rollup_days'))[0][0].n, '0')
    const one = await runAnalyticsRollupBatch(database, { maxBatches: 2, budgetMs: 15000 })
    assert.equal(one.completedDays, 1)
    const [[pending]] = await db.query('SELECT status,processed_events FROM analytics_rollup_days WHERE day=?', [first])
    assert.equal(pending.status, 'pending'); assert.equal(Number(pending.processed_events), ROLLUP_BATCH_SIZE)
    await assert.rejects(analyticsReportDatabase(database, before(29), today), error => error.statusCode === 503)
    // Une journée plus récente redevient éligible (par exemple après invalidation).
    // La journée ancienne déjà entamée doit finir avant celle qui n'a pas commencé.
    await db.query('DELETE FROM analytics_event_daily WHERE day=?', [second])
    await db.query("UPDATE analytics_rollup_days SET status='pending',processed_events=0,cursor_at=NULL,cursor_id=0,completed_at=NULL WHERE day=?", [second])
    const final = await runAnalyticsRollupBatch(database, { maxBatches: 1 })
    assert.equal(final.events, 3)
    assert.equal(final.completedDays, 1)
    const resumed = await runAnalyticsRollupBatch(database, { maxBatches: 1 })
    assert.equal(resumed.events, 1)
    assert.equal(resumed.completedDays, 1)
    assert.equal((await runAnalyticsRollupBatch(database)).events, 0, 'rejouer ne double pas les compteurs')
    assert.ok((await db.query('SELECT COUNT(*) AS n FROM analytics_event_daily'))[0][0].n < 10, 'plus de 2000 événements deviennent moins de dix groupes')
    await db.query("CREATE TEMPORARY TABLE analytics_sessions(session_id CHAR(36) PRIMARY KEY,interface_locale VARCHAR(8)) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci")
    await db.query("INSERT INTO analytics_sessions VALUES ('session-A','fr'),('session-B','de')")

    for (const days of [30, 90, 365]) {
      const start = before(days - 1)
      const queries = [
        'SELECT event_name,COUNT(*) AS n FROM analytics_events WHERE created_at>=? AND created_at<DATE_ADD(?,INTERVAL 1 DAY) GROUP BY event_name ORDER BY event_name',
        'SELECT COUNT(DISTINCT session_id) AS n FROM analytics_events WHERE created_at>=? AND created_at<DATE_ADD(?,INTERVAL 1 DAY)',
        "SELECT sessions.interface_locale AS locale,COUNT(DISTINCT events.session_id) AS n FROM analytics_events events JOIN analytics_sessions sessions ON sessions.session_id=events.session_id WHERE events.created_at>=? AND events.created_at<DATE_ADD(?,INTERVAL 1 DAY) AND events.actor_type='anonymous' GROUP BY locale ORDER BY locale",
        "SELECT session_id,event_name,COALESCE(actor_type,'anonymous') AS actor,JSON_UNQUOTE(JSON_EXTRACT(metadata,'$.feature')) AS feature,COUNT(*) AS n,MAX(created_at) AS latest FROM analytics_events WHERE created_at>=? AND created_at<DATE_ADD(?,INTERVAL 1 DAY) GROUP BY session_id,event_name,actor,feature ORDER BY session_id,event_name,actor,feature",
        "SELECT DATE_FORMAT(created_at,'%Y-%m-%d') AS day,COUNT(*) AS n,SUM(CASE WHEN event_name='exercise_started' THEN 1 ELSE 0 END) AS starts FROM analytics_events WHERE created_at>=? AND created_at<DATE_ADD(?,INTERVAL 1 DAY) GROUP BY day ORDER BY day",
      ]
      for (const sql of queries) {
        const [raw] = await db.execute(sql, [start, today])
        const [prepared] = await db.execute(rewriteAnalyticsEventQuery(sql, start, today, today), [start, today])
        const normalize = rows => JSON.parse(JSON.stringify(rows)).map(row => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, ['n', 'starts'].includes(k) ? Number(v) : v])))
        assert.deepEqual(normalize(prepared), normalize(raw), `${days} jours : ${sql}`)
      }
    }
    // Les jours avant le premier événement sont réellement vides : ils sont prêts immédiatement.
    await queueAnalyticsDays(database, calendarDays(before(364), second))
    assert.equal((await db.query("SELECT COUNT(*) AS n FROM analytics_rollup_days WHERE status='pending'"))[0][0].n, 0)
    const ready = await analyticsReportDatabase(database, before(364), today)
    const [[{n}]] = await ready.execute('SELECT COUNT(*) AS n FROM analytics_events WHERE created_at>=? AND created_at<DATE_ADD(?,INTERVAL 1 DAY)', [before(364), today])
    assert.equal(Number(n), events.length)
    assert.ok(connectionReleased >= 4)
  } finally { await db.end() }
})
