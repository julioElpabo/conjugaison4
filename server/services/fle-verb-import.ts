import payloadJson from '../../shared/data/fle-verbs-2026-11-17.json'
import auditJson from '../../shared/data/fle-verbs-2026-11-17-audit.json'
import { createAuditedVerbBatchImporter, type Batch } from './audited-verb-batch-import'

export const fleVerbBatch = payloadJson as Batch
const importer = createAuditedVerbBatchImporter(fleVerbBatch, auditJson, {
  batchId: 'fle-verbs-2026-11-17', baseVerbs: 41, requestedLines: 42, uniqueSelections: 41,
})
export const validateFleVerbBatch = importer.validate
export const auditFleVerbRuntime = importer.auditRuntime
export const importFleVerbBatch = importer.importBatch
