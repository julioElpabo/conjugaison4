import { migrateSuccessMediaFrequency, migrateFeedbackMediaFrequency } from '../../scripts/migrate-success-media-frequency.mjs'
import { useDatabase } from '../utils/database'

export default defineNitroPlugin(async () => {
  const connection = await useDatabase().getConnection()
  try {
    await connection.beginTransaction()
    const result = await migrateSuccessMediaFrequency(connection)
    const feedbackResult = await migrateFeedbackMediaFrequency(connection)
    await connection.commit()
    console.info(result.applied
      ? `[database] GIFs de réussite renforcés : ${result.updatedRuleCount} règle(s) synchronisée(s).`
      : '[database] Fréquence des GIFs de réussite déjà synchronisée.')
    if (feedbackResult.applied) console.info(`[database] GIFs des réponses et du bilan renforcés : ${feedbackResult.updatedRuleCount} règle(s) synchronisée(s).`)
  }
  catch (error) {
    await connection.rollback()
    const code = error && typeof error === 'object' && 'code' in error ? error.code : null
    if (code === 'ER_NO_SUCH_TABLE') return
    console.error('[database] Échec de la synchronisation des GIFs de réussite.', error)
  }
  finally {
    connection.release()
  }
})
