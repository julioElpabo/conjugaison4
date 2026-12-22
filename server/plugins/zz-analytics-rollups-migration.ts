import { useDatabase } from '../utils/database'
import { createAnalyticsRollupSchema } from '../services/analytics-rollups'
import { ensureAnalyticsCronCredentials } from '../services/analytics-cron'

export default defineNitroPlugin(async () => {
  try {
    await createAnalyticsRollupSchema(useDatabase())
    await ensureAnalyticsCronCredentials(useRuntimeConfig().public.siteUrl)
    console.info('[analytics] Préparation des statistiques et lanceur Cron disponibles.')
  } catch (error) {
    console.error('[analytics] Préparation des statistiques indisponible.', error)
  }
})
