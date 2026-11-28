import payloadJson from '../../shared/data/pedagogical-verbs-2026-11-20.json'
import auditJson from '../../shared/data/pedagogical-verbs-2026-11-20-audit.json'
import { createPedagogicalVerbBatchImporter, type PedagogicalBatch } from './pedagogical-object-batch-import'

export const pedagogicalVerbBatch = payloadJson as PedagogicalBatch
const importer = createPedagogicalVerbBatchImporter(pedagogicalVerbBatch, auditJson, {
  batchId: 'pedagogical-verbs-2026-11-20', constructionPrefix: 'p20261120', baseVerbs: 100,
})
export const validatePedagogicalVerbBatch = importer.validate
export const importPedagogicalVerbBatch = importer.importBatch
