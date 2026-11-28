import payloadJson from '../../shared/data/youth-verbs-2026-11-20.json'
import auditJson from '../../shared/data/youth-verbs-2026-11-20-audit.json'
import previousJson from '../../shared/data/pedagogical-verbs-2026-11-20.json'
import { createPedagogicalVerbBatchImporter, type PedagogicalBatch } from './pedagogical-object-batch-import'
import { auditYouthEditorialContent } from '../../shared/data/youth-verbs-2026-11-20.mjs'

export const youthVerbBatch = payloadJson as PedagogicalBatch & { audience: string }
const importer = createPedagogicalVerbBatchImporter(youthVerbBatch, auditJson, {
  batchId: 'youth-verbs-2026-11-20', constructionPrefix: 'y20261120', baseVerbs: 100,
})
export function validateYouthVerbBatch() {
  const result = importer.validate()
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr')
  const previous = new Set(previousJson.entries.map(entry => normalize(entry.infinitive)))
  if (youthVerbBatch.audience !== 'jeune-public' || youthVerbBatch.entries.some(entry => previous.has(normalize(entry.infinitive)))) throw new Error('Lot jeunesse mal identifié ou dupliqué avec le premier lot.')
  const errors = auditYouthEditorialContent(youthVerbBatch.entries)
  if (errors.length) throw new Error(`Relecture jeunesse bloquante : ${errors.join('; ')}`)
  return result
}
export const importYouthVerbBatch = (async (...args: Parameters<typeof importer.importBatch>) => {
  validateYouthVerbBatch()
  return importer.importBatch(...args)
})
