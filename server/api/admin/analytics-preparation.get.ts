import { analyticsPreparationStatus } from '../../services/analytics-rollups'
import { readAnalyticsCronCredentials } from '../../services/analytics-cron'

export default defineEventHandler(async (event) => {
  requireAdministrator(event)
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const query = getQuery(event)
  let launcherReady = false
  try { await readAnalyticsCronCredentials(); launcherReady = true } catch { /* aucun secret dans la réponse */ }
  return { ...await analyticsPreparationStatus(useDatabase(), String(query.start || ''), String(query.end || '')), launcherReady }
})
