import { preparePedagogicalBatch } from './lib/prepare-pedagogical-verb-batch.mjs'
import { PEDAGOGICAL_VERB_BATCH_ID, pedagogicalVerbEditorialEntries } from '../shared/data/pedagogical-verbs-2026-11-20.mjs'
const option = name => process.argv.find(arg => arg.startsWith(`--${name}=`))?.slice(name.length + 3)
if (!option('sources') || !option('morphalou')) throw new Error('Utiliser --sources=... et --morphalou=...')
const { audit } = await preparePedagogicalBatch({
  editorialEntries: pedagogicalVerbEditorialEntries, batchId: PEDAGOGICAL_VERB_BATCH_ID, date: '2026-11-20',
  listPath: new URL('../docs/100-verbes-a-ajouter-2026-11-20.md', import.meta.url),
  sourcesDirectory: option('sources'), morphalouPath: option('morphalou'),
  payloadPath: new URL('../shared/data/pedagogical-verbs-2026-11-20.json', import.meta.url),
  auditPath: new URL('../shared/data/pedagogical-verbs-2026-11-20-audit.json', import.meta.url),
  preferredAuxiliaries: { 'décéder': 'être', repartir: 'être', ressortir: 'être' },
  variableAuxiliaries: { ressortir: ['avoir', 'être'] },
  homographProofs: new Map([
    ['repartir:1:4', ['repars', 'https://www.larousse.fr/conjugaison/francais/repartir/10111']],
    ['repartir:2:4', ['repartais', 'https://www.larousse.fr/conjugaison/francais/repartir/10111']],
    ['repartir:10:4', ['reparte', 'https://www.larousse.fr/conjugaison/francais/repartir/10111']],
    ['ressortir:1:4', ['ressors', 'https://www.larousse.fr/conjugaison/francais/ressortir/8045']],
  ]),
  editorialNotes: [
    'Définitions originales et niveaux CECRL estimatifs du projet.',
    'Les compléments de lieu ou de durée ne sont pas étiquetés comme objets.',
    'Attribuer, confier et destiner conservent leurs deux arguments après le verbe ; aucune antéposition artificielle.',
    'Repartir est le sens de déplacement de l’article A9R1824, avec être ; ressortir est le troisième groupe, non le sens juridique du deuxième groupe.',
    'Accoucher et empirer utilisent le modèle courant de l’action avec avoir ; les variantes officielles d’état avec être restent documentées dans cet audit.',
  ],
})
console.log(JSON.stringify({ verbs: audit.baseVerbs, finiteSlots: audit.finiteSlots, complements: audit.complementCount, comparedSlots: audit.morphalouComparedSlots, homographs: audit.homographs.length, errors: audit.errors }))
