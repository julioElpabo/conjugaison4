import { preparePedagogicalBatch } from './lib/prepare-pedagogical-verb-batch.mjs'
import { YOUTH_VERB_BATCH_ID, youthVerbEditorialEntries, auditYouthEditorialContent } from '../shared/data/youth-verbs-2026-11-20.mjs'
const option = name => process.argv.find(arg => arg.startsWith(`--${name}=`))?.slice(name.length + 3)
if (!option('sources') || !option('morphalou')) throw new Error('Utiliser --sources=... et --morphalou=...')
const errors = auditYouthEditorialContent(youthVerbEditorialEntries)
if (errors.length) throw new Error(errors.join('\n'))
const { audit } = await preparePedagogicalBatch({
  editorialEntries: youthVerbEditorialEntries, batchId: YOUTH_VERB_BATCH_ID, date: '2026-11-20', audience: 'jeune-public',
  listPath: new URL('../docs/100-verbes-jeunes-lot-2-2026-11-20.md', import.meta.url),
  sourcesDirectory: option('sources'), morphalouPath: option('morphalou'),
  payloadPath: new URL('../shared/data/youth-verbs-2026-11-20.json', import.meta.url),
  auditPath: new URL('../shared/data/youth-verbs-2026-11-20-audit.json', import.meta.url),
  homographProofs: new Map([
    ['fleurir:2:4', ['fleurissais', 'https://www.larousse.fr/conjugaison/francais/fleurir/10567']],
  ]),
  editorialNotes: [
    'Deuxième lot : aucun doublon avec le catalogue contrôlé ni le premier lot pédagogique de 100 verbes.',
    'Sens ordinaires, sans grossièreté, violence, sexualité, humiliation ni activité illicite ; exemples scolaires, créatifs, naturels, culinaires, sportifs et numériques.',
    'Définitions originales et niveaux CECRL estimatifs ; aucune certification externe de niveau ou de tranche d’âge.',
    'Les pluriels sont conservés pour alterner, dénombrer, différencier, énumérer, espacer, regrouper, relier et trier : pas de singulier artificiel.',
    'Associer et assortir conservent leur second argument après le verbe ; multiplier conserve le facteur introduit par par.',
    'Dialoguer et jongler sont laissés sans objet : aucun complément avec avec n’est maquillé en COD ou COI en à/de.',
    'Composter correspond aux déchets végétaux ; fleurir correspond à l’ornement avec des fleurs, sans mélange avec florir/prospérer.',
  ],
})
console.log(JSON.stringify({ verbs: audit.baseVerbs, finiteSlots: audit.finiteSlots, complements: audit.complementCount, comparedSlots: audit.morphalouComparedSlots, homographs: audit.homographs.length, errors: audit.errors }))
