import { acceptsAnalyticsCronAuthorization, readAnalyticsCronCredentials } from '../../services/analytics-cron'
import { runAnalyticsRollupBatch } from '../../services/analytics-rollups'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  // Le secret est envoyé dans un en-tête par le lanceur PHP, jamais dans l'URL.
  let credentials
  try { credentials = await readAnalyticsCronCredentials() }
  catch { throw createError({ statusCode: 503, statusMessage: 'Tâche statistiques non configurée.' }) }
  if (!acceptsAnalyticsCronAuthorization(getHeader(event, 'authorization'), credentials.token)) {
    throw createError({ statusCode: 401, statusMessage: 'Authentification requise.' })
  }
  try {
    return { ok: true, ...await runAnalyticsRollupBatch(useDatabase()) }
  } catch (error) {
    console.error('[analytics-cron] Échec du lot de préparation.', error)
    throw createError({ statusCode: 503, statusMessage: 'Préparation des statistiques interrompue. Le prochain passage reprendra le lot.' })
  }
})
