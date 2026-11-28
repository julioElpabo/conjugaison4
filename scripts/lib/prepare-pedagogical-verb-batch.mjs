import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parseAcademyParadigms, FLE_SIMPLE_TENSES, sha256 } from '../prepare-fle-verbs.mjs'
import { readMorphalouParadigms } from '../validate-verb-candidates-morphalou.mjs'
import { AUXILIARY_SIMPLE_TENSES, compoundSimpleTense } from '../../shared/utils/compound-auxiliaries.ts'
import { withComplementPreposition } from '../../shared/utils/complement-preposition.ts'

export async function preparePedagogicalBatch({ editorialEntries, batchId, date, listPath, sourcesDirectory, morphalouPath, payloadPath, auditPath, preferredAuxiliaries = {}, variableAuxiliaries = {}, homographProofs = new Map(), editorialNotes = [], audience }) {
  const sources = sourcesDirectory
  const metadata = JSON.parse(await readFile(resolve(sources, 'academy.json'), 'utf8'))
  const morphology = await readMorphalouParadigms(morphalouPath, editorialEntries.map(entry => entry.infinitive))
  const expectedNames = [...(await readFile(listPath, 'utf8')).matchAll(/^\d+\. (.+)$/gm)].map(match => match[1])
  if (expectedNames.length !== 100 || new Set(expectedNames).size !== 100
    || expectedNames.some(name => !editorialEntries.some(entry => entry.infinitive === name))) throw new Error('Le lot doit correspondre exactement aux 100 verbes demandés.')

  const tenseLabels = new Map([
    [5, ['indicatif', 'passé composé']], [6, ['indicatif', 'futur antérieur']], [7, ['indicatif', 'plus-que-parfait']],
    [8, ['indicatif', 'passé antérieur']], [11, ['subjonctif', 'passé']], [15, ['conditionnel', 'passé']],
    [17, ['subjonctif', 'plus-que-parfait']], [18, ['impératif', 'passé']], [19, ['conditionnel', 'passé 2']],
  ])
  const errors = [], homographs = [], officialOnlyVariants = [], scopedAuxiliaryForms = []
  let comparedSlots = 0
  const entries = []
  for (const editorial of editorialEntries) {
    const lemma = editorial.infinitive
    const info = metadata.find(item => item.lemma === lemma)
    if (!info || info.error) throw new Error(`Source absente : ${lemma}`)
    const articleHtml = await readFile(resolve(sources, 'academie', `${lemma}-article.html`), 'utf8')
    const conjugationHtml = await readFile(resolve(sources, 'academie', `${lemma}-conjugation.html`), 'utf8')
    const academy = parseAcademyParadigms(conjugationHtml)
    const reference = morphology.get(lemma)
    for (const [tenseId, mode, tense] of FLE_SIMPLE_TENSES) for (let personId = 4; personId <= 9; personId++) {
      if (mode === 'imperative' && ![5, 7, 8].includes(personId)) continue
      const key = `${mode}|${tense}|${personId < 7 ? 'singular' : 'plural'}|${['firstPerson', 'secondPerson', 'thirdPerson'][(personId - 4) % 3]}|-`
      const forms = academy.slots.get(`${tenseId}:${personId}`) || []
      const compared = [...(reference?.get(key) || [])]
      comparedSlots++
      if (!forms.length || !compared.some(form => forms.includes(form))) {
        const proof = homographProofs.get(`${lemma}:${tenseId}:${personId}`)
        if (proof && forms.includes(proof[0])) homographs.push({ infinitive: lemma, tenseId, personId, officialForms: forms, morphalouForms: compared, corroboration: proof[1] })
        else errors.push(`${lemma} ${tenseId}:${personId} : divergence Académie/Morphalou`)
      }
      for (const form of forms) if (!compared.includes(form)) officialOnlyVariants.push({ infinitive: lemma, tenseId, personId, form, source: info.conjugationUrl })
    }
    for (const [name, key] of [['present', 'participle|present|-|-|-'], ['past', 'participle|past|singular|-|masculine']]) {
      comparedSlots++
      const forms = name === 'past'
        ? [...(reference || [])].filter(([slot]) => slot.startsWith('participle|past|') && slot.endsWith('|masculine')).flatMap(([, values]) => [...values])
        : [...(reference?.get(key) || [])]
      if (!forms.includes(academy.participles[name])) errors.push(`${lemma} : participe ${name} divergent`)
    }
    const auxiliary = preferredAuxiliaries[lemma] || info.auxiliary?.split('/')[0] || 'avoir'
    const auxiliaryChoices = variableAuxiliaries[lemma] || [auxiliary]
    const rows = [...academy.slots].map(([key, sourceForms]) => {
      const [tenseId, personId] = key.split(':').map(Number)
      let forms = sourceForms
      if (tenseLabels.has(tenseId)) {
        const [mode, tense] = tenseLabels.get(tenseId)
        const simple = compoundSimpleTense(mode, tense)
        const paradigm = simple && AUXILIARY_SIMPLE_TENSES.find(item => item.mode === simple.mode && item.tense === simple.tense)
        const index = mode === 'impératif' ? [5, 7, 8].indexOf(personId) : personId - 4
        const expected = auxiliaryChoices.map(choice => `${paradigm?.forms[choice][index]} ${academy.participles.past}${choice === 'être' && personId >= 7 && !/[sx]$/u.test(academy.participles.past) ? 's' : ''}`)
        forms = sourceForms.filter(form => expected.includes(form))
        if (forms.length !== sourceForms.length) scopedAuxiliaryForms.push({ infinitive: lemma, tenseId, personId, retained: forms, otherOfficialForms: sourceForms.filter(form => !forms.includes(form)), reason: 'Sens pédagogique courant exprimant l’action avec avoir ; les formes d’état avec être ne sont pas mélangées à ce modèle.' })
        if (forms.length !== expected.length || expected.some(form => !forms.includes(form))) errors.push(`${lemma} ${key} : auxiliaire du sens choisi absent ou divergent`)
      }
      return { tenseId, personId, forms }
    }).sort((a, b) => a.tenseId - b.tenseId || a.personId - b.personId)
    if (rows.length !== 96) errors.push(`${lemma} : ${rows.length} coordonnées au lieu de 96`)
    const complements = editorial.complements.map(item => ({
      ...item,
      text: editorial.preposition ? withComplementPreposition(item.text, editorial.preposition) : item.text,
      ...(editorial.preposition ? { anteposed: null } : {}),
    }))
    entries.push({
      ...editorial, complements, auxiliary, auxiliaryChoices,
      group: Number(info.groupDescription.match(/^[123]/u)?.[0]) || (lemma.endsWith('er') ? 1 : 3),
      model: info.model.toLocaleLowerCase('fr'), sourceUrl: info.url, conjugationUrl: info.conjugationUrl,
      sourceHashes: { article: sha256(articleHtml), conjugation: sha256(conjugationHtml) },
      presentParticiple: academy.participles.present, pastParticiple: academy.participles.past, rows,
    })
  }
  const payload = { batchId, date, requested: expectedNames, ...(audience ? { audience } : {}), entries }
  const audit = {
    batchId: payload.batchId, date: payload.date, payloadSha256: sha256(payload),
    baseVerbs: entries.length, finiteSlots: entries.reduce((sum, entry) => sum + entry.rows.length, 0),
    complementCount: entries.reduce((sum, entry) => sum + entry.complements.length, 0), morphalouComparedSlots: comparedSlots,
    morphalouSource: 'https://repository.ortolang.fr/api/content/morphalou/4/Morphalou3.1_formatCSV_toutEnUn.zip', morphalouLicense: 'LGPL-LR',
    homographs, officialOnlyVariants, scopedAuxiliaryForms, errors,
    editorialNotes,
  }
  if (errors.length) {
    await writeFile(`/private/tmp/${batchId}-preparation-errors.json`, JSON.stringify(audit, null, 2))
    throw new Error(errors.join('\n'))
  }
  await writeFile(payloadPath, `${JSON.stringify(payload, null, 2)}\n`)
  await writeFile(auditPath, `${JSON.stringify(audit, null, 2)}\n`)
  return { payload, audit }
}
