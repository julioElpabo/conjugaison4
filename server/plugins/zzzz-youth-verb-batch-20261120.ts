import { importYouthVerbBatch } from '../services/youth-verb-batch-20261120'
import { useDatabase } from '../utils/database'

/** Deuxième lot versionné, appliqué après le premier au prochain démarrage de production. */
export default defineNitroPlugin(async () => {
  if (import.meta.dev) return
  const connection = await useDatabase().getConnection()
  try {
    const result = await importYouthVerbBatch(connection, { apply: true })
    console.info(`[database] Deuxième lot jeunesse du 20 novembre 2026 : ${result.mode}, ${result.integrity.baseVerbs} verbes et ${result.integrity.complements} compléments contrôlés.`)
  } catch (error) {
    console.error('[database] Import du deuxième lot jeunesse interrompu ; aucune entrée divergente écrasée. Reprise au prochain démarrage normal.', error)
  } finally {
    connection.release()
  }
})
