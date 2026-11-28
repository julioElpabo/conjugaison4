import { importPedagogicalVerbBatch } from '../services/pedagogical-verb-batch-20261120'
import { useDatabase } from '../utils/database'

/** Données locales versionnées : aucun téléchargement ni commande Plesk supplémentaire. */
export default defineNitroPlugin(async () => {
  // Le lot est préparé pour le prochain déploiement ; un rechargement du serveur de développement ne l'applique pas.
  if (import.meta.dev) return
  const connection = await useDatabase().getConnection()
  try {
    const result = await importPedagogicalVerbBatch(connection, { apply: true })
    console.info(`[database] Lot pédagogique du 20 novembre 2026 : ${result.mode}, ${result.integrity.baseVerbs} verbes, ${result.integrity.complements} compléments contrôlés.`)
  } catch (error) {
    console.error('[database] Lot pédagogique du 20 novembre 2026 interrompu ; les entrées divergentes ne sont pas écrasées. La reprise se fait au prochain démarrage normal.', error)
  } finally {
    connection.release()
  }
})
