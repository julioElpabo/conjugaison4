import { createHash } from 'node:crypto'
import { createError } from 'h3'
import type { Pool, PoolConnection, RowDataPacket } from 'mysql2/promise'

// Tout changement de format devra fournir sa migration et un nouveau calcul.
export const ROLLUP_VERSION = 1
export const ROLLUP_BATCH_SIZE = 2000
export const ROLLUP_METADATA_KEYS = [
  'feature', 'item', 'preset', 'presentation', 'source', 'exerciseKind', 'coach', 'locale',
  'theme', 'falc', 'voiceMode', 'complements', 'complementPlacement', 'helpSource', 'format',
  'tourFormat', 'inclusiveDisplay', 'showGrade', 'showVerbs', 'showTenses', 'showFirstName',
  'showLastName', 'showDate', 'showRandomNumber',
] as const

export function calendarDays(start: string, end: string): string[] {
  if (![start, end].every(day => /^\d{4}-\d{2}-\d{2}$/.test(day)
    && Number.isFinite(Date.parse(`${day}T12:00:00Z`))
    && new Date(`${day}T12:00:00Z`).toISOString().slice(0, 10) === day) || start > end) {
    throw createError({ statusCode: 400, statusMessage: 'Période invalide.' })
  }
  const days: string[] = []
  for (let time = Date.parse(`${start}T12:00:00Z`); time <= Date.parse(`${end}T12:00:00Z`); time += 86400000) {
    if (days.length >= 3660) throw createError({ statusCode: 400, statusMessage: 'Choisis une période de dix ans au maximum.' })
    days.push(new Date(time).toISOString().slice(0, 10))
  }
  return days
}

export const ROLLUP_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS analytics_rollup_days (
    day DATE NOT NULL PRIMARY KEY, version INT NOT NULL DEFAULT 1,
    status ENUM('pending','ready') NOT NULL DEFAULT 'pending',
    cursor_at DATETIME NULL, cursor_id BIGINT UNSIGNED NOT NULL DEFAULT 0,
    processed_events BIGINT UNSIGNED NOT NULL DEFAULT 0,
    completed_at DATETIME NULL, last_error VARCHAR(100) NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_rollup_pending (status, day)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS analytics_event_daily (
    day DATE NOT NULL, group_hash CHAR(64) NOT NULL,
    session_id CHAR(36) NOT NULL, event_name VARCHAR(64) NOT NULL,
    actor_type VARCHAR(16) NULL, metadata JSON NOT NULL,
    event_count BIGINT UNSIGNED NOT NULL, last_used_at DATETIME NOT NULL,
    PRIMARY KEY (day, group_hash),
    KEY idx_rollup_event_day (event_name, day),
    KEY idx_rollup_actor_event_day (actor_type, event_name, day, session_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
] as const

export async function createAnalyticsRollupSchema(database: Pick<Pool, 'query'>) {
  for (const sql of ROLLUP_SCHEMA) await database.query(sql)
}

export async function databaseToday(database: Pick<Pool, 'query'>): Promise<string> {
  const [[row]] = await database.query<RowDataPacket[]>("SELECT DATE_FORMAT(CURRENT_DATE(), '%Y-%m-%d') AS today")
  return String(row!.today)
}

export async function queueAnalyticsDays(database: Pick<Pool, 'query'>, days: string[]) {
  if (!days.length) return
  // Les bornes se lisent via l'index temporel. Les dates hors de ces bornes
  // ne contiennent aucun événement : inutile d'attendre un passage Cron par jour vide.
  const [[bounds]] = await database.query<RowDataPacket[]>(`
    SELECT DATE_FORMAT(MIN(created_at),'%Y-%m-%d') AS firstDay,
      DATE_FORMAT(MAX(created_at),'%Y-%m-%d') AS lastDay FROM analytics_events`)
  // INSERT IGNORE ne modifie jamais le curseur d'un traitement déjà engagé.
  for (let offset = 0; offset < days.length; offset += 100) {
    const batch = days.slice(offset, offset + 100)
    await database.query(`INSERT IGNORE INTO analytics_rollup_days (day,version,status,completed_at)
      VALUES ${batch.map(() => '(?,?,?,IF(?,CURRENT_TIMESTAMP,NULL))').join(',')}`,
      batch.flatMap(day => {
        const empty = !bounds?.firstDay || day < String(bounds.firstDay) || day > String(bounds.lastDay)
        return [day, ROLLUP_VERSION, empty ? 'ready' : 'pending', empty]
      }))
  }
}

export async function analyticsPreparationStatus(database: Pool, start: string, end: string) {
  const today = await databaseToday(database)
  const days = calendarDays(start, end).filter(day => day < today)
  await queueAnalyticsDays(database, days)
  const [rows] = await database.query<RowDataPacket[]>(`
    SELECT DATE_FORMAT(day,'%Y-%m-%d') AS day, status, processed_events AS processedEvents,
      completed_at AS completedAt, last_error AS lastError
    FROM analytics_rollup_days WHERE day>=? AND day<=? AND version=? ORDER BY day DESC`, [start, end, ROLLUP_VERSION])
  const ready = rows.filter(row => row.status === 'ready').length
  const [[lastRun]] = await database.query<RowDataPacket[]>(`
    SELECT MAX(updated_at) AS lastActivity FROM analytics_rollup_days WHERE processed_events>0 OR status='ready'`)
  return { totalDays: days.length, readyDays: ready, pendingDays: days.length - ready,
    processedEvents: rows.reduce((sum, row) => sum + Number(row.processedEvents), 0),
    lastActivity: lastRun?.lastActivity || null, hasError: rows.some(row => row.lastError), today }
}

/** Adapte uniquement les lectures d'événements : les COUNT DISTINCT gardent les identités réelles. */
export function rewriteAnalyticsEventQuery(sql: string, start: string, end: string, today: string): string {
  calendarDays(start, end)
  if (!/\bFROM analytics_events\b/.test(sql)) return sql
  const closedEnd = end < today ? end : today
  // Une base historique peut avoir une collation différente des nouvelles tables.
  const dimensions = ['event_name', 'session_id', 'actor_type'].map(column =>
    `CONVERT(${column} USING utf8mb4) COLLATE utf8mb4_unicode_ci AS ${column}`).join(',')
    + ',CONVERT(metadata USING utf8mb4) COLLATE utf8mb4_bin AS metadata'
  const live = end >= today
    ? ` UNION ALL SELECT ${dimensions},1 AS multiplicity,created_at,created_at AS last_used_at
        FROM analytics_events WHERE created_at>='${today}' AND created_at<DATE_ADD('${end}',INTERVAL 1 DAY)` : ''
  const source = `(SELECT ${dimensions},event_count AS multiplicity,day AS created_at,last_used_at
    FROM analytics_event_daily WHERE day>='${start}' AND day<='${closedEnd}' AND day<'${today}'${live})`
  return sql.replace(/\bFROM analytics_events(?: events\b)?/g,
    match => `FROM ${source} AS ${match.endsWith(' events') ? 'events' : 'prepared_events'}`)
    .replace(/COUNT\(\*\)/g, 'COALESCE(SUM(multiplicity),0)')
    .replace(/THEN 1 ELSE 0 END/g, 'THEN multiplicity ELSE 0 END')
    .replace(/MAX\(created_at\)/g, 'MAX(last_used_at)')
}

export async function analyticsReportDatabase(database: Pool, start: string, end: string): Promise<Pool> {
  if (calendarDays(start, end).length <= 7) return database
  const state = await analyticsPreparationStatus(database, start, end)
  if (state.pendingDays) {
    throw createError({ statusCode: 503, statusMessage: 'Les statistiques de cette période sont en préparation. Réessaie après le passage de la tâche planifiée.',
      data: { code: 'ANALYTICS_PREPARING', readyDays: state.readyDays, totalDays: state.totalDays } })
  }
  return new Proxy(database, {
    get(target, property) {
      if (property === 'execute') return (sql: string, values?: Parameters<Pool['execute']>[1]) => target.execute(
        rewriteAnalyticsEventQuery(sql, start, end, state.today), values)
      const value = Reflect.get(target, property)
      return typeof value === 'function' ? value.bind(target) : value
    },
  })
}

export interface RawRollupEvent extends RowDataPacket {
  id: string; sessionId: string; eventName: string; actorType: string | null;
  metadata: string | Record<string, unknown> | null; createdAt: string
}

export function aggregateEventBatch(rows: RawRollupEvent[]) {
  const groups = new Map<string, { hash: string, sessionId: string, eventName: string,
    actorType: string | null, metadata: string, count: number, lastUsedAt: string }>()
  for (const row of rows) {
    const parsed = typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata
    const raw = parsed && typeof parsed === 'object' ? parsed : {}
    const dimensions: Record<string, unknown> = {}
    for (const key of ROLLUP_METADATA_KEYS) if (Object.hasOwn(raw, key)) dimensions[key] = raw[key]
    const metadata = JSON.stringify(dimensions)
    const hash = createHash('sha256').update(JSON.stringify([row.sessionId, row.eventName, row.actorType, metadata])).digest('hex')
    const group = groups.get(hash)
    if (group) { group.count++; if (row.createdAt > group.lastUsedAt) group.lastUsedAt = row.createdAt }
    else groups.set(hash, { hash, sessionId: row.sessionId, eventName: row.eventName,
      actorType: row.actorType, metadata, count: 1, lastUsedAt: row.createdAt })
  }
  return [...groups.values()]
}

async function prepareDayBatch(connection: PoolConnection, day: string, cursorAt: string | null, cursorId: string) {
  const [events] = await connection.query<RawRollupEvent[]>(`
    SELECT CAST(id AS CHAR) AS id, session_id AS sessionId, event_name AS eventName,
      actor_type AS actorType, metadata, DATE_FORMAT(created_at,'%Y-%m-%d %H:%i:%s') AS createdAt
    FROM analytics_events
    WHERE created_at>=? AND created_at<DATE_ADD(?, INTERVAL 1 DAY)
      AND (created_at>? OR (created_at=? AND id>?))
    ORDER BY created_at,analytics_events.id LIMIT ${ROLLUP_BATCH_SIZE}`, [day, day, cursorAt || day, cursorAt || day, cursorId])
  await connection.beginTransaction()
  try {
    const groups = aggregateEventBatch(events)
    for (let offset = 0; offset < groups.length; offset += 100) {
      const batch = groups.slice(offset, offset + 100)
      await connection.query(`INSERT INTO analytics_event_daily
        (day,group_hash,session_id,event_name,actor_type,metadata,event_count,last_used_at)
        VALUES ${batch.map(() => '(?,?,?,?,?,?,?,?)').join(',')}
        ON DUPLICATE KEY UPDATE event_count=event_count+VALUES(event_count),
          last_used_at=GREATEST(last_used_at,VALUES(last_used_at))`,
      batch.flatMap(row => [day, row.hash, row.sessionId, row.eventName, row.actorType, row.metadata, row.count, row.lastUsedAt]))
    }
    const last = events.at(-1)
    const complete = events.length < ROLLUP_BATCH_SIZE
    await connection.query(`UPDATE analytics_rollup_days
      SET cursor_at=?,cursor_id=?,processed_events=processed_events+?,status=?,
        completed_at=IF(?,CURRENT_TIMESTAMP,NULL),last_error=NULL,updated_at=CURRENT_TIMESTAMP
      WHERE day=?`, [last?.createdAt || cursorAt, last?.id || cursorId, events.length,
      complete ? 'ready' : 'pending', complete, day])
    await connection.commit()
    return { events: events.length, complete }
  } catch (error) { await connection.rollback(); throw error }
}

export async function runAnalyticsRollupBatch(database: Pool, options: { budgetMs?: number, maxBatches?: number } = {}) {
  const connection = await database.getConnection()
  let locked = false
  let day: string | null = null
  const result = { busy: false, batches: 0, events: 0, completedDays: 0 }
  try {
    // Verrou nommé par base : deux sites/tests ne se bloquent pas mutuellement.
    const [[lock]] = await connection.query<RowDataPacket[]>("SELECT GET_LOCK(CONCAT('analytics-rollup:',DATABASE()),0) AS acquired")
    locked = Number(lock?.acquired) === 1
    if (!locked) return { ...result, busy: true }
    const today = await databaseToday(connection)
    const yesterday = new Date(`${today}T12:00:00Z`)
    yesterday.setUTCDate(yesterday.getUTCDate() - 1)
    await queueAnalyticsDays(connection, [yesterday.toISOString().slice(0, 10)])
    const deadline = Date.now() + (options.budgetMs ?? 8000)
    while (Date.now() < deadline && result.batches < (options.maxBatches ?? 4)) {
      const [[next]] = await connection.query<RowDataPacket[]>(`
        SELECT DATE_FORMAT(day,'%Y-%m-%d') AS day, DATE_FORMAT(cursor_at,'%Y-%m-%d %H:%i:%s') AS cursorAt,
          CAST(cursor_id AS CHAR) AS cursorId
        FROM analytics_rollup_days WHERE status='pending' AND version=? AND day<CURRENT_DATE()
        ORDER BY (processed_events>0) DESC, day DESC LIMIT 1`, [ROLLUP_VERSION])
      if (!next) break
      day = String(next.day)
      const batch = await prepareDayBatch(connection, day, next.cursorAt ? String(next.cursorAt) : null, String(next.cursorId))
      result.batches++; result.events += batch.events
      if (batch.complete) result.completedDays++
    }
    return result
  } catch (error) {
    if (day) await connection.query('UPDATE analytics_rollup_days SET last_error=? WHERE day=?',
      [String((error as { code?: string }).code || 'ROLLUP_FAILED').slice(0, 100), day]).catch(() => {})
    throw error
  } finally {
    if (locked) await connection.query("SELECT RELEASE_LOCK(CONCAT('analytics-rollup:',DATABASE()))").catch(() => {})
    connection.release()
  }
}
