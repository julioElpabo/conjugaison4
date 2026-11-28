import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { createAuditedVerbBatchImporter, type Batch, type BatchEntry, type VerbBatchDatabase, type VerbBatchSeal } from './audited-verb-batch-import'

export interface PedagogicalComplement {
  text: string
  anteposed: string | null
  gender: 'masculin' | 'feminin'
  number: 'singulier' | 'pluriel'
}
export interface PedagogicalEntry extends BatchEntry {
  complementFunction: 'cod' | 'coi' | null
  complements: PedagogicalComplement[]
  objectSense?: { definition: string, construction: string, transitivity: string, preposition: string | null, auxiliary: string }
}
export type PedagogicalBatch = Omit<Batch, 'entries'> & { entries: PedagogicalEntry[] }
export interface PedagogicalBatchPolicy { batchId: string, constructionPrefix: string, baseVerbs: number }

export function createPedagogicalVerbBatchImporter(pedagogicalVerbBatch: PedagogicalBatch, auditJson: VerbBatchSeal, policy: PedagogicalBatchPolicy) {
  const BATCH_ID = policy.batchId
  const importer = createAuditedVerbBatchImporter(pedagogicalVerbBatch, auditJson, {
    batchId: BATCH_ID, baseVerbs: policy.baseVerbs, requestedLines: policy.baseVerbs, uniqueSelections: policy.baseVerbs,
  })
  const marks = (values: readonly unknown[]) => values.map(() => '?').join(',')
  const constructionCode = (entry: PedagogicalEntry) => `${policy.constructionPrefix}_${entry.complementFunction}`
  const objectSense = (entry: PedagogicalEntry) => entry.objectSense || { ...entry, construction: entry.infinitive }

  function validatePedagogicalVerbBatch() {
    const integrity = importer.validate()
    for (const entry of pedagogicalVerbBatch.entries) {
      const sense = objectSense(entry)
      if (!['cod', 'coi', null].includes(entry.complementFunction)) throw new Error(`Fonction d’objet invalide : ${entry.infinitive}`)
      if (entry.complements.length !== (entry.complementFunction ? 4 : 0)) throw new Error(`Compléments incomplets : ${entry.infinitive}`)
      if ((entry.complementFunction === 'cod' && (sense.transitivity !== 'transitif_direct' || sense.preposition))
        || (entry.complementFunction === 'coi' && (sense.transitivity !== 'transitif_indirect' || !['à', 'de'].includes(sense.preposition || '')))
        || (!entry.complementFunction && sense.transitivity !== 'intransitif')) throw new Error(`Construction incohérente : ${entry.infinitive}`)
      if (new Set(entry.complements.map(item => item.text)).size !== entry.complements.length) throw new Error(`Complément dupliqué : ${entry.infinitive}`)
      for (const item of entry.complements) {
        if (!item.text || item.text.length > 180 || /[<>\d]/u.test(item.text)
          || !['masculin', 'feminin'].includes(item.gender) || !['singulier', 'pluriel'].includes(item.number)
          || (item.anteposed && (item.anteposed.length > 180 || entry.complementFunction !== 'cod'))) throw new Error(`Grammaire du complément invalide : ${entry.infinitive}`)
      }
    }
    return { ...integrity, complements: pedagogicalVerbBatch.entries.reduce((sum, entry) => sum + entry.complements.length, 0) }
  }

  interface StoredComplement extends RowDataPacket {
    infinitif: string
    sense_id: number
    definition: string
    sense_construction: string
    transitivite: string
    auxiliaire: string
    sense_preposition: string | null
    construction_id: number | null
    code: string | null
    fonction_objet: string | null
    preposition: string | null
    patron: string | null
    construction_active: number | null
    complement_id: number | null
    texte: string | null
    texte_antepose: string | null
    genre: string | null
    nombre: string | null
    actif: number | null
  }

  async function inspectComplements(connection: VerbBatchDatabase, complete = false) {
    const names = pedagogicalVerbBatch.entries.map(entry => entry.infinitive)
    const [verbs] = await connection.execute<Array<RowDataPacket & { id: number, infinitif: string }>>(`SELECT id,infinitif FROM verbes WHERE infinitif IN (${marks(names)})`, names)
    const [rows] = await connection.execute<StoredComplement[]>(`
      SELECT v.infinitif,vs.id AS sense_id,vs.definition,vs.construction AS sense_construction,vs.transitivite,vs.auxiliaire,vs.preposition AS sense_preposition,
        cv.id AS construction_id,cv.code,cv.fonction_objet,cv.preposition,cv.patron,cv.actif AS construction_active,
        c.id AS complement_id,c.texte,c.texte_antepose,c.genre,c.nombre,c.actif
      FROM verbes v JOIN verbe_sens vs ON vs.verbe_id=v.id AND vs.source=? AND vs.est_pronominal=0
      LEFT JOIN constructions_verbales cv ON cv.sens_id=vs.id AND cv.source=?
      LEFT JOIN complements_verbaux c ON c.construction_id=cv.id AND c.source=?
      WHERE v.infinitif IN (${marks(names)})`, [BATCH_ID, BATCH_ID, BATCH_ID, ...names])
    let missingSenses = 0, missingConstructions = 0, missingComplements = 0
    for (const entry of pedagogicalVerbBatch.entries) {
      const sense = objectSense(entry)
      const allOwned = rows.filter(row => row.infinitif === entry.infinitive)
      const allowed = new Map([{ ...entry, construction: entry.infinitive }, ...(entry.additionalSenses || [])].map(item => [item.construction, item]))
      if (allOwned.some(row => {
        const expected = allowed.get(row.sense_construction)
        return !expected || row.definition !== expected.definition || row.transitivite !== expected.transitivity
          || row.auxiliaire !== expected.auxiliary || row.sense_preposition !== expected.preposition
      })) throw new Error(`Sens déjà importé puis modifié : ${entry.infinitive}`)
      const owned = allOwned.filter(row => row.sense_construction === sense.construction)
      if (new Set(owned.map(row => Number(row.sense_id))).size > 1) throw new Error(`Plusieurs sens portent le marqueur du lot : ${entry.infinitive}`)
      if (!owned.length) missingSenses++
      for (const row of owned) {
        if (row.definition !== sense.definition || row.transitivite !== sense.transitivity
          || row.auxiliaire !== sense.auxiliary || row.sense_preposition !== sense.preposition) throw new Error(`Sens déjà importé puis modifié : ${entry.infinitive}`)
        if (row.construction_id && (row.code !== constructionCode(entry) || row.fonction_objet !== entry.complementFunction
          || row.preposition !== entry.preposition || !row.construction_active)) throw new Error(`Construction importée divergente : ${entry.infinitive}`)
        if (!row.complement_id) continue
        const expected = entry.complements.find(item => item.text === row.texte)
        if (!expected || row.texte_antepose !== expected.anteposed || row.genre !== expected.gender
          || row.nombre !== expected.number || !row.actif) throw new Error(`Complément déjà importé puis modifié : ${entry.infinitive} / ${row.texte}`)
      }
      if (entry.complementFunction && !owned.some(row => row.construction_id)) missingConstructions++
      for (const expected of entry.complements) {
        const matching = owned.filter(row => row.texte === expected.text)
        if (!matching.length) missingComplements++
        if (matching.length > 1) throw new Error(`Complément dupliqué : ${entry.infinitive} / ${expected.text}`)
      }
    }
    if (complete && (missingSenses || missingConstructions || missingComplements)) throw new Error('Lot pédagogique incomplet après insertion.')
    return { verbs, rows, missingSenses, missingConstructions, missingComplements }
  }

  /** Les sens/objets InnoDB sont une deuxième étape réexécutable, sans modifier les anciens sens. */
  async function applyComplements(connection: VerbBatchDatabase) {
    const [[lock]] = await connection.query<Array<RowDataPacket & { acquired: number }>>('SELECT GET_LOCK(?,30) AS acquired', [`${BATCH_ID}:objects`])
    if (Number(lock?.acquired) !== 1) throw new Error('Import des compléments déjà en cours.')
    let started = false
    try {
      const state = await inspectComplements(connection)
      const [engines] = await connection.execute<Array<RowDataPacket & { TABLE_NAME: string, ENGINE: string }>>(`
        SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE()
        AND TABLE_NAME IN ('verbe_sens','verbe_sens_categories','constructions_verbales','complements_verbaux')`)
      if (engines.length !== 4 || engines.some(row => row.ENGINE !== 'InnoDB')) throw new Error('Les sens et compléments doivent être transactionnels (InnoDB).')
      if (!state.missingSenses && !state.missingConstructions && !state.missingComplements) return { mode: 'already-applied', insertedSenses: 0, insertedConstructions: 0, insertedComplements: 0 }
      await connection.beginTransaction(); started = true
      const [categories] = await connection.execute<Array<RowDataPacket & { id: number, slug: string }>>('SELECT id,slug FROM categories_semantiques')
      let insertedSenses = 0, insertedConstructions = 0, insertedComplements = 0
      for (const entry of pedagogicalVerbBatch.entries) {
        const sense = objectSense(entry)
        const verb = state.verbs.find(row => row.infinitif === entry.infinitive)
        if (!verb) throw new Error(`Verbe absent avant ses compléments : ${entry.infinitive}`)
        const owned = state.rows.filter(row => row.infinitif === entry.infinitive && row.sense_construction === sense.construction)
        let senseId = owned[0]?.sense_id
        if (!senseId) {
          const [[number]] = await connection.execute<Array<RowDataPacket & { next_number: number }>>('SELECT COALESCE(MAX(numero_sens),0)+1 AS next_number FROM verbe_sens WHERE verbe_id=?', [verb.id])
          const [created] = await connection.execute<ResultSetHeader>(`INSERT INTO verbe_sens
            (verbe_id,numero_sens,intitule,definition,construction,transitivite,preposition,auxiliaire,registre,est_pronominal,est_principal,source,sort_order)
            VALUES (?,?,?,?,?,?,?,?,'courant',0,0,?,?)`,
          [verb.id, number!.next_number, sense.definition.replace(/\.$/u, ''), sense.definition, sense.construction, sense.transitivity, sense.preposition, sense.auxiliary, BATCH_ID, number!.next_number])
          senseId = Number(created.insertId)
          const category = categories.find(row => row.slug === entry.semanticDomain)
          if (!category) throw new Error(`Catégorie absente : ${entry.semanticDomain}`)
          await connection.execute('INSERT INTO verbe_sens_categories (sens_id,categorie_id) VALUES (?,?)', [senseId, category.id])
          insertedSenses++
        }
        if (!entry.complementFunction) continue
        let constructionId = owned.find(row => row.construction_id)?.construction_id
        if (!constructionId) {
          const [created] = await connection.execute<ResultSetHeader>(`INSERT INTO constructions_verbales
            (sens_id,code,fonction_objet,preposition,patron,complement_obligatoire,source,source_url,statut_validation,actif)
            VALUES (?,?,?,?,?,1,?,?,'valide',1)`,
          [senseId, constructionCode(entry), entry.complementFunction, entry.preposition, entry.complementFunction === 'cod' ? 'N0 V N1' : `N0 V ${entry.preposition} N1`, BATCH_ID, entry.sourceUrl])
          constructionId = Number(created.insertId)
          insertedConstructions++
        }
        for (const complement of entry.complements) {
          if (owned.some(row => row.texte === complement.text)) continue
          await connection.execute(`INSERT INTO complements_verbaux
            (construction_id,texte,texte_antepose,genre,nombre,classe_semantique,niveau_cecrl,poids,source,source_url,statut_validation,actif)
            VALUES (?,?,?,?,?,'objet-pedagogique',?,1,?,?,'valide',1)`,
          [constructionId, complement.text, complement.anteposed, complement.gender, complement.number, entry.cefr, BATCH_ID, entry.sourceUrl])
          insertedComplements++
        }
      }
      await inspectComplements(connection, true)
      await connection.commit(); started = false
      return { mode: 'applied', insertedSenses, insertedConstructions, insertedComplements }
    } catch (error) {
      if (started) await connection.rollback()
      throw error
    } finally {
      await connection.query('SELECT RELEASE_LOCK(?)', [`${BATCH_ID}:objects`])
    }
  }

  async function importPedagogicalVerbBatch(connection: VerbBatchDatabase, { apply = false } = {}) {
    const integrity = validatePedagogicalVerbBatch()
    if (!apply) {
      const verbs = await importer.importBatch(connection)
      const objects = await inspectComplements(connection)
      return { mode: 'audit', integrity, verbs, objects: { missingSenses: objects.missingSenses, missingConstructions: objects.missingConstructions, missingComplements: objects.missingComplements } }
    }
    // Si la seconde étape échoue, les verbes déjà importés restent valides et la reprise ne fait que compléter les objets.
    const verbs = await importer.importBatch(connection, { apply: true })
    const objects = await applyComplements(connection)
    return { mode: verbs.mode === 'already-applied' && objects.mode === 'already-applied' ? 'already-applied' : 'applied', integrity, verbs, objects }
  }

  return { validate: validatePedagogicalVerbBatch, importBatch: importPedagogicalVerbBatch }
}
