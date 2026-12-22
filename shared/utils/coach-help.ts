
import { translateUiMessage } from '../i18n/ui-messages'
import { withDutchVariants } from '../i18n/dutch-variants'
import { COACH_EXPLANATION_APPROACHES, type CoachExplanationApproach, type CoachHelpBlock, type CoachHelpBlockType, type CoachHelpEngineKey, type CoachHelpTemplate, type CoachProfile } from '../types/coach'
import { coachHelpProfile, normalizeCoachHelpEngineKey, type CoachAutomaticHelpBlockId } from '../data/coach-help-profiles'
import { coachCondensedTenseRule } from '../data/coach-condensed-tense-rules'
import { condensedExampleLabel, localizedCondensedTenseRule } from '../i18n/coach-condensed-help'
import type { ConjugationTense, ExerciseQuestion, Verb } from '../types/conjugation'
import { withoutIndicativeMode } from './chat-mode-display'
import { buildCompleteConjugationAdviceHtml, buildConjugationBaseHtml, buildConjugationEndingsHtml, buildPassiveVoiceHelpHtml, buildPassiveVoiceMethodHtml, decomposeConjugationForm, inferCompoundAuxiliary } from './conjugation-help'
import { VARIABLE_AUXILIARY_EXPLANATION, hasMultipleAuxiliaryModels } from './variable-auxiliary'
import { auxiliaryLemmaForForm } from './coach-feedback'
import { condensedConjugationExample } from './condensed-conjugation-example'
import { compoundSimpleTense } from './compound-auxiliaries'
import { bareNearFutureInfinitive, isNearFutureTense, isPronominalNearFutureInfinitive, nearFutureReflexivePronoun } from './near-future'
import type { AppLocale } from '../i18n/locales'
import { withSwissObjectAliases } from './object-terminology'

const DEFAULT_TITLES: Record<CoachHelpBlockType, string> = {
  normal: '',
  info: '',
  success: '',
  warning: '',
  danger: '',
}

export function coachHelpBlockTitle(block: CoachHelpBlock): string {
  return block.title.trim() || DEFAULT_TITLES[block.type]
}

export function automaticCoachHelpApproach(help?: CoachHelpTemplate | CoachHelpEngineKey | CoachExplanationApproach | null): CoachHelpEngineKey {
  if (typeof help === 'string') return normalizeCoachHelpEngineKey(help)
  const profileId = help?.blocks.find(block => block.profileId)?.profileId
  if (profileId) return profileId
  const legacy = help?.blocks.find(block => block.content.trim() === '{contextualBaseHelp}')?.explanationApproach
    || help?.blocks.find(block => COACH_EXPLANATION_APPROACHES.includes(block.explanationApproach))?.explanationApproach
  return normalizeCoachHelpEngineKey(legacy)
}

const AUTOMATIC_BLOCKS: Record<CoachAutomaticHelpBlockId, Pick<CoachHelpBlock, 'type' | 'title' | 'content'>> = {
  definition: { type: 'normal', title: 'Définition', content: '{definitionHelp}' },
  'complete-with-answers': { type: 'normal', title: '', content: '{contextualBaseHelp}' },
  'complete-advice': { type: 'normal', title: '', content: '{completeAdviceHelp}' },
  'condensed-verb-group': { type: 'normal', title: '', content: '{condensedVerbGroupHelp}' },
  'condensed-tense-rule': { type: 'normal', title: '', content: '{condensedTenseRuleHelp}' },
}

/** La composition vient du profil : ajouter une exception revient à déclarer un bloc et sa règle. */
export function defaultCoachHelpBlocks(approach: CoachHelpEngineKey | CoachExplanationApproach = 'complete-avec-reponses'): CoachHelpBlock[] {
  const profile = coachHelpProfile(approach)
  return profile.blocks.map((blockId, index) => ({
    id: -8_001 - index,
    ...AUTOMATIC_BLOCKS[blockId],
    explanationApproach: profile.legacyPresentation,
    profileId: profile.id,
    isActive: true,
    sortOrder: index + 1,
    children: [],
  }))
}

const NEAR_FUTURE_CORE_TOKENS = new Set([
  '{contextualBaseHelp}',
  '{completeAdviceHelp}',
  '{condensedVerbGroupHelp}',
  '{condensedTenseRuleHelp}',
])

const PASSIVE_METHOD_BLOCK_ID = -8_103
const PASSIVE_HELP_BLOCK_ID = -8_104

export function visibleCoachHelpBlocks(
  help?: CoachHelpTemplate | CoachHelpEngineKey | CoachExplanationApproach | null,
  context?: Pick<ExerciseQuestion, 'tenseCode' | 'temps' | 'voice'>,
): CoachHelpBlock[] {
  const blocks = defaultCoachHelpBlocks(automaticCoachHelpApproach(help))
  const profile = coachHelpProfile(automaticCoachHelpApproach(help))
  const isPassive = context?.voice === 'passive'
  const isNearFuture = Boolean(context && isNearFutureTense({ code: context.tenseCode, name: context.temps }))
  if (!isPassive && !isNearFuture) return blocks

  const result = blocks.filter(block => !NEAR_FUTURE_CORE_TOKENS.has(block.content.trim()))
  if (isPassive) result.push(
    {
      id: PASSIVE_METHOD_BLOCK_ID,
      type: 'normal',
      title: 'Marche à suivre',
      content: profile.revealsAnswers ? '{passiveVoiceMethodHelp}' : '{passiveVoiceMethodAdviceHelp}',
      explanationApproach: profile.legacyPresentation,
      profileId: profile.id,
      isActive: true,
      sortOrder: result.length + 1,
      children: [],
    },
    {
      id: PASSIVE_HELP_BLOCK_ID,
      type: 'info',
      title: 'Comprendre la voix passive',
      content: profile.revealsAnswers
        ? '{passiveVoiceHelp}'
        : profile.id === 'tres-condensee'
          ? '{passiveVoiceCondensedHelp}'
          : '{passiveVoiceAdviceHelp}',
      explanationApproach: profile.legacyPresentation,
      profileId: profile.id,
      isActive: true,
      sortOrder: result.length + 2,
      children: [],
    },
  )
  if (isNearFuture) result.push(
    {
      id: -8_101,
      type: 'normal',
      title: 'Futur proche',
      content: '{nearFutureHelp}',
      explanationApproach: profile.legacyPresentation,
      profileId: profile.id,
      isActive: true,
      sortOrder: blocks.length + 1,
      children: [],
    },
    {
      id: -8_102,
      type: 'normal',
      title: 'Verbe aller',
      content: '{nearFutureAllerHelp}',
      explanationApproach: profile.legacyPresentation,
      profileId: profile.id,
      isActive: true,
      sortOrder: blocks.length + 2,
      children: [],
    },
  )
  return result
}

/** Aide de référence pour identifier un mode dans une citation, sans expliquer la conjugaison de la réponse. */
export function literaryIdentificationCoachHelpBlocks(): CoachHelpBlock[] {
  const mode = (id: number, title: string, description: string, examples: string): CoachHelpBlock => ({
    id,
    type: 'info',
    title,
    content: `<p>${description}</p><p><strong>Exemples :</strong> ${examples}</p>`,
    explanationApproach: 'cif-falc',
    profileId: 'complete',
    isActive: true,
    sortOrder: id,
    children: [],
  })

  return [
    {
      id: -8_201,
      type: 'normal',
      title: 'Définition du verbe',
      content: '{definitionHelp}',
      explanationApproach: 'cif-falc',
      profileId: 'complete',
      isActive: true,
      sortOrder: 1,
      children: [],
    },
    {
      id: -8_202,
      type: 'normal',
      title: 'Reconnaître les modes',
      content: '<p>Observe ce que la forme verbale exprime dans la phrase.</p>',
      explanationApproach: 'cif-falc',
      profileId: 'complete',
      isActive: true,
      sortOrder: 2,
      children: [
        mode(-8_211, 'Indicatif', 'Il présente un fait, une action ou une situation comme réelle ou certaine.', '<em>Il arrive.</em> · <em>Il arrivait.</em> · <em>Il arrivera.</em>'),
        mode(-8_212, 'Subjonctif', 'Il exprime souvent un souhait, une nécessité, un doute ou une possibilité. Il est fréquemment introduit par « que ».', '<em>Il faut qu’il arrive.</em> · <em>Je souhaite qu’il vienne.</em>'),
        mode(-8_213, 'Conditionnel', 'Il exprime une action soumise à une condition, une hypothèse ou une information incertaine.', '<em>Il arriverait s’il pouvait.</em> · <em>Elle viendrait peut-être.</em>'),
        mode(-8_214, 'Impératif', 'Il sert à donner un ordre, un conseil ou une consigne. Le sujet n’est généralement pas écrit.', '<em>Arrive à l’heure !</em> · <em>Prenons le temps.</em>'),
      ],
    },
  ]
}

const AUTOMATIC_LETTER_G_HELP_ID = -9_001
const AUTOMATIC_LETTER_C_HELP_ID = -9_002
const AUTOMATIC_COD_BEFORE_HELP_ID = -9_003
const AUTOMATIC_PARTICIPLE_AGREEMENT_HELP_ID = -9_004
const AUTOMATIC_PRONOMINAL_HELP_ID = -9_005

export function automaticOrthographyHelpKind(block: Pick<CoachHelpBlock, 'id'>): 'g' | 'c' | null {
  if (block.id === AUTOMATIC_LETTER_G_HELP_ID) return 'g'
  if (block.id === AUTOMATIC_LETTER_C_HELP_ID) return 'c'
  return null
}

function escapedCoachText(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

const hiddenReferenceInstructions = withDutchVariants({
  fr: 'La forme demandée sert aussi de forme repère. Consulte le verbe pour la mémoriser, puis essaie de l’écrire de mémoire.',
  en: 'The requested form is also a reference form. Look up the verb to memorise it, then try writing it from memory.',
  de: 'Die verlangte Form ist zugleich eine Grundform zum Lernen. Schlage das Verb nach, präge dir die Form ein und schreibe sie dann aus dem Gedächtnis.',
  it: 'La forma richiesta è anche una forma di riferimento. Consulta il verbo per memorizzarla, poi prova a scriverla a memoria.',
  es: 'La forma pedida también es una forma de referencia. Consulta el verbo para memorizarla y después intenta escribirla de memoria.',
  nl: 'De gevraagde vorm is ook een basisvorm. Zoek het werkwoord op om de vorm te leren en probeer die daarna uit het hoofd te schrijven.',
})

function concealedRequestedFormsHtml(html: string, question: ExerciseQuestion, locale: AppLocale): string {
  const forms = [...new Set([
    question.conjugaison1?.trim(),
    question.conjugaison2?.trim(),
  ].filter((form): form is string => Boolean(form)))]

  const concealed = forms.reduce((rendered, form) => {
    const escaped = escapedCoachText(form)
    const pattern = escaped.replace(/[.*+?^\${}()|[\]\\]/gu, '\\$&')
    if (!pattern) return rendered
    const exactForm = new RegExp(`(?<![\\p{L}\\p{N}])${pattern}(?![\\p{L}\\p{N}])`, 'giu')
    return rendered.replace(
      /<(strong|mark|samp|td)([^>]*)>([\s\S]*?)<\/\1>/giu,
      (element, tag: string, attributes: string, content: string) => {
        const concealed = content.replace(exactForm, '<kbd>forme à trouver</kbd>')
        return concealed === content ? element : `<${tag}${attributes}>${concealed}</${tag}>`
      },
    )
  }, html).replace(
    /<strong>(Tu|Nous|Vous)\s+<kbd>forme à trouver<\/kbd><\/strong>/gu,
    '<strong>$1</strong> : <kbd>forme à retrouver</kbd>',
  )
  return concealed.replace(/<blockquote>([\s\S]*?)<\/blockquote>/gu, (element, content: string) => {
    const heading = content.match(/<strong>Forme repère(?: du futur)?<\/strong>/u)?.[0]
    return heading && content.includes('<kbd>forme à trouver</kbd>') && /Apprends|Mémorise/u.test(content)
      ? `<blockquote>${heading}<p>${escapedCoachText(hiddenReferenceInstructions[locale])}</p></blockquote>`
      : element
  }).replace(
    /<(p|li)>Apprends cette forme comme un modèle\s*:\s*(?:<br>\s*)?<strong><kbd>forme à trouver<\/kbd><\/strong><\/\1>/gu,
    '<$1>Cette forme est à apprendre par cœur. Consulte le verbe pour la retrouver, puis essaie de l’écrire de mémoire.</$1>',
  ).replace(
    /<p>Forme repère\s*:\s*<strong>[^<]*<kbd>forme à trouver<\/kbd><\/strong>\.<\/p>/gu,
    '<p>Pour cette personne, la forme repère est aussi la réponse à retrouver. Consulte le verbe pour la mémoriser.</p>',
  )
}

function bareHelpInfinitive(value = ''): string {
  return value.trim().toLocaleLowerCase('fr').replace(/^(?:se\s+|s[’']\s*)/u, '')
}

function helpSubjectKey(value: string) {
  const subject = normalizedGrammar(value).replace(/^(?:que\s+|qu[’'])/u, '')
  if (/^(?:je|j')/u.test(subject)) return 'je'
  if (/^tu\b/u.test(subject)) return 'tu'
  if (/^(?:il|elle|on|ils|elles)\b/u.test(subject)) return subject.match(/^(?:il|elle|on|ils|elles)/u)?.[0] || subject
  if (/^nous\b/u.test(subject)) return 'nous'
  if (/^vous\b/u.test(subject)) return 'vous'
  return subject
}

function helpStartsWithVowelSound(value: string) {
  const first = normalizedGrammar(value).charAt(0)
  return 'aeiouy'.includes(first)
}

function displayedHelpConjugatedForm(subject: string, form: string, infinitive: string) {
  const cleanSubject = subject.trim()
  const cleanForm = form.trim()
  if (!cleanSubject) return cleanForm.replace(/^./u, letter => letter.toLocaleUpperCase('fr'))
  const pronominal = /^(?:se\s+|s['’])/iu.test(infinitive.trim())
  if (pronominal) {
    const key = helpSubjectKey(cleanSubject)
    const reflexive = key === 'je'
      ? helpStartsWithVowelSound(cleanForm) ? 'm’' : 'me'
      : key === 'tu'
        ? helpStartsWithVowelSound(cleanForm) ? 't’' : 'te'
        : ['il', 'elle', 'on', 'ils', 'elles'].includes(key)
          ? helpStartsWithVowelSound(cleanForm) ? 's’' : 'se'
          : key === 'nous'
            ? 'nous'
            : key === 'vous'
              ? 'vous'
              : ''
    const separator = reflexive.endsWith('’') ? '' : ' '
    return `${cleanSubject} ${reflexive}${separator}${cleanForm}`.replace(/^./u, letter => letter.toLocaleUpperCase('fr'))
  }
  if (helpSubjectKey(cleanSubject) === 'je' && helpStartsWithVowelSound(cleanForm)) return `J’${cleanForm}`
  return `${cleanSubject} ${cleanForm}`.replace(/^./u, letter => letter.toLocaleUpperCase('fr'))
}

function automaticLetterBlock(id: number, title: string, content: string): CoachHelpBlock {
  return {
    id,
    type: 'normal',
    title,
    content,
    explanationApproach: 'cif-falc',
    isActive: true,
    sortOrder: Number.MAX_SAFE_INTEGER,
    children: [],
  }
}

function visibleHelpText(value = '') {
  return value
    .replace(/<[^>]+>/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
}

function letterGHelp(verb: string, answerText = ''): CoachHelpBlock {
  const escapedVerb = escapedCoachText(verb)
  const nextLetter = visibleHelpText(answerText).match(/suivie de ([eéèêëiîïyÿ])/iu)?.[1] || 'i'
  const contextualExample = verb.endsWith('ger')
    ? /pas besoin de e|suivie de [eéèêëiîïyÿ]/iu.test(visibleHelpText(answerText))
      ? `<p><strong>Avec ${escapedVerb} :</strong> devant <strong>${escapedCoachText(nextLetter)}</strong>, le <strong>g</strong> fait déjà le son « j ». Le <strong>e</strong> n’est donc pas utile dans cette réponse.</p>`
      : `<p><strong>Avec ${escapedVerb} :</strong> on écrit <strong>ge</strong> devant <strong>a</strong> ou <strong>o</strong> pour garder le son « j ».</p>`
    : `<p><strong>Avec ${escapedVerb} :</strong> le <strong>u</strong> après <strong>g</strong> garde le son « g ».</p>`
  const rule = verb.endsWith('ger')
    ? `<p>La lettre <strong>g</strong> fait le son « j » devant <strong>e</strong>, <strong>i</strong> ou <strong>y</strong>.</p>${contextualExample}`
    : `<p>La lettre <strong>g</strong> peut faire le son « j » devant <strong>e</strong>, <strong>i</strong> ou <strong>y</strong>.</p><p>Pour garder le son « g », on ajoute souvent un <strong>u</strong> muet : <em>guitare</em>, <em>guerre</em>.</p>${contextualExample}`

  return automaticLetterBlock(
    AUTOMATIC_LETTER_G_HELP_ID,
    'La lettre G',
    rule,
  )
}

function letterCHelp(verb: string): CoachHelpBlock {
  const escapedVerb = escapedCoachText(verb)
  return automaticLetterBlock(
    AUTOMATIC_LETTER_C_HELP_ID,
    'La lettre C et la cédille',
    `<p><strong>La lettre c peut faire deux sons.</strong></p><table><tbody><tr><th>Le son « k »</th><td>café · colle · cube · courir</td></tr><tr><th>Devant e, i ou y : le son « s »</th><td>cerise · citron · cygne</td></tr><tr><th>Pour garder le son « s » devant a, o ou u</th><td>Ajoute une cédille : ça · garçon · reçu</td></tr></tbody></table><p><strong>Avec ${escapedVerb} :</strong> la cédille sert seulement devant <strong>a</strong>, <strong>o</strong> ou <strong>u</strong>.</p>`,
  )
}

/** Blocs de lecture ajoutés en fin d’aide seulement lorsque l’orthographe du verbe les rend utiles. */
export function automaticOrthographyHelpBlocks(values: Pick<CoachHelpContentValues, 'verb'> & Partial<Pick<CoachHelpContentValues, 'correctAnswers' | 'contextualBaseHelp'>>): CoachHelpBlock[] {
  const verb = bareHelpInfinitive(values.verb)
  const text = `${values.correctAnswers || ''} ${visibleHelpText(values.contextualBaseHelp || '')}`
  const normalizedText = text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr')
  if (!verb) return []
  if (verb.endsWith('ger') && (/\b\p{L}*ge[ao]\p{L}*/iu.test(text) || /pas besoin de e|lettre g est suivie de i/u.test(normalizedText))) return [letterGHelp(verb, text)]
  if (verb.endsWith('guer') && /\b\p{L}*gu\p{L}*/iu.test(text)) return [letterGHelp(verb, text)]
  if (verb.endsWith('cer') && (/\b\p{L}*ç[ao]\p{L}*/iu.test(text) || /cedille ne sert pas|ç redevient c/u.test(normalizedText))) return [letterCHelp(verb)]
  return []
}

function automaticCodBeforeHelpBlock(values: CoachHelpContentValues): CoachHelpBlock[] {
  const cod = values.COD?.trim() || ''
  if (!cod || values.isCODplace_avant !== 'oui') return []
  return [{
    id: AUTOMATIC_COD_BEFORE_HELP_ID,
    type: 'info',
    title: 'Le COD placé avant',
    content: `<p><strong>« ${escapedCoachText(cod)} »</strong> est le complément d’objet direct (COD) et il est placé avant le verbe.</p><p>Ne le confonds pas avec le sujet : pour conjuguer le verbe, cherche qui fait l’action.</p><p>À un temps composé avec <strong>avoir</strong>, le participe passé s’accorde avec le COD lorsqu’il est placé avant.</p>`,
    explanationApproach: 'cif-falc',
    profileId: 'complete',
    isActive: true,
    sortOrder: Number.MAX_SAFE_INTEGER - 1,
    children: [],
  }]
}

function automaticParticipleAgreementHelpBlock(values: CoachHelpContentValues): CoachHelpBlock[] {
  if (!values.isCompound) return []
  const cod = values.COD?.trim() || ''
  const coi = values.COI?.trim() || ''
  if (!cod && !coi) return []

  const auxiliary = normalizedGrammar(values.auxiliary || '') === 'etre' ? 'être' : 'avoir'
  let content = ''
  if (coi) {
    content = `<p><strong>« ${escapedCoachText(coi)} »</strong> est un complément d’objet indirect (COI).</p><p>Un COI ne commande pas l’accord du participe passé.</p>${auxiliary === 'être' ? '<p>Avec <strong>être</strong>, vérifie néanmoins l’accord avec le sujet ou la règle propre au verbe pronominal.</p>' : ''}`
  } else if (values.isCODplace_avant === 'oui') {
    content = `<p><strong>« ${escapedCoachText(cod)} »</strong> est un complément d’objet direct (COD) placé avant le verbe.</p>${auxiliary === 'avoir' ? '<p>Avec <strong>avoir</strong>, le participe passé s’accorde avec le COD placé avant.</p>' : '<p>Avec <strong>être</strong>, vérifie aussi la règle d’accord avec le sujet ou celle du verbe pronominal.</p>'}`
  } else {
    content = `<p><strong>« ${escapedCoachText(cod)} »</strong> est un complément d’objet direct (COD) placé après le verbe.</p>${auxiliary === 'avoir' ? '<p>Avec <strong>avoir</strong>, ce COD placé après ne commande pas l’accord du participe passé.</p>' : '<p>Avec <strong>être</strong>, vérifie l’accord avec le sujet ou la règle propre au verbe pronominal.</p>'}`
  }

  return [{
    id: AUTOMATIC_PARTICIPLE_AGREEMENT_HELP_ID,
    type: 'info',
    title: '',
    content: `<details><summary>Accord du participe passé</summary>${content}</details>`,
    explanationApproach: 'concise',
    profileId: 'tres-condensee',
    isActive: true,
    sortOrder: Number.MAX_SAFE_INTEGER,
    children: [],
  }]
}

function automaticPronominalHelpBlock(values: CoachHelpContentValues): CoachHelpBlock[] {
  if (!values.pronominalHelp?.trim()) return []
  return [{
    id: AUTOMATIC_PRONOMINAL_HELP_ID,
    type: 'info',
    title: 'Verbe pronominal',
    content: '{pronominalHelp}',
    explanationApproach: 'concise',
    profileId: 'tres-condensee',
    isActive: true,
    sortOrder: Number.MAX_SAFE_INTEGER - 1,
    children: [],
  }]
}

/** Résout les blocs exceptionnels déclarés par le profil avec les données de la question. */
export function conditionalCoachHelpBlocks(profileId: CoachHelpEngineKey | undefined, values: CoachHelpContentValues): CoachHelpBlock[] {
  const profile = coachHelpProfile(profileId)
  return profile.conditionalBlocks.flatMap((blockId) => {
    if (blockId === 'pronominal') return automaticPronominalHelpBlock(values)
    if (blockId === 'orthography') return automaticOrthographyHelpBlocks(values)
    if (blockId === 'cod-before') return automaticCodBeforeHelpBlock(values)
    if (blockId === 'participle-agreement') return automaticParticipleAgreementHelpBlock(values)
    return []
  })
}

export interface CoachHelpContentValues {
  coach?: Pick<CoachProfile, 'firstName'>
  verb?: string
  definition?: string
  definitionHelp?: string
  helpTitle?: string
  mode?: string
  tense?: string
  subject?: string
  correctAnswers?: string
  auxiliaryAnswer?: string
  pastParticipleAnswer?: string
  unagreedPastParticiple?: string
  COD?: string
  isCODplace_avant?: string
  COI?: string
  isCOIplace_avant?: string
  isCompound?: boolean
  auxiliary?: string
  endingsHelp?: string
  endingsHelpByApproach?: Partial<Record<CoachExplanationApproach, string>>
  contextualBaseHelp?: string
  contextualBaseHelpByApproach?: Partial<Record<CoachExplanationApproach, string>>
  completeAdviceHelp?: string
  condensedVerbGroupHelp?: string
  condensedTenseRuleHelp?: string
  nearFutureHelp?: string
  nearFutureAllerHelp?: string
  passiveVoiceHelp?: string
  passiveVoiceAdviceHelp?: string
  passiveVoiceCondensedHelp?: string
  passiveVoiceMethodHelp?: string
  passiveVoiceMethodAdviceHelp?: string
  pronominalHelp?: string
  contextualBaseTitle?: string
  referenceFormHelp?: string
  /** Ancien nom conservé pour les blocs déjà enregistrés. */
  nousFormHelp?: string
  conjugationBase?: string
  conjugationEnding?: string
  referenceMode?: string
  referenceTense?: string
  referenceSubject?: string
  referenceForm?: string
  referenceRadical?: string
  removedEnding?: string
  omitIndicativeMode?: boolean
}

export function coachHelpBlockUsesPedagogicalApproach(content: string): boolean {
  return /\{(?:endingsHelp|contextualBaseHelp|completeAdviceHelp|condensedTenseRuleHelp|passiveVoiceHelp|passiveVoiceAdviceHelp|passiveVoiceCondensedHelp|passiveVoiceMethodHelp|passiveVoiceMethodAdviceHelp)\}/u.test(content)
}

export function buildContextualBaseTitle(infinitive: string, typeHInitial?: Verb['typeHInitial']): string {
  const verb = infinitive.trim()
  if (!verb) return 'Trouve le radical'
  const normalizedVerb = verb.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr')
  const elides = /^[aeiouy]/u.test(normalizedVerb) || (normalizedVerb.startsWith('h') && typeHInitial !== 'aspire')
  return `Trouve le radical ${elides ? 'd’' : 'de '}${verb}`
}

/** Définition FALC du verbe courant, prête à être affichée dans un bloc automatique. */
export function buildDefinitionHelpHtml(values: Pick<CoachHelpContentValues, 'verb' | 'definition'>): string {
  const verb = values.verb?.trim() || ''
  const definition = values.definition?.trim() || ''
  if (!verb && !definition) return ''
  if (!definition) return `<p><strong>${escapedCoachText(verb)}</strong></p>`
  if (!verb) return `<p>${escapedCoachText(definition)}</p>`
  return `<p><strong>${escapedCoachText(verb)}</strong> = ${escapedCoachText(definition)}</p>`
}

const semanticDefinitionFallbacks: Record<Exclude<AppLocale, 'fr'>, Record<string, string>> = withDutchVariants({
  de: {
    mouvement: 'eine Bewegung oder Fortbewegung ausdrücken',
    position: 'eine Position oder einen Positionswechsel ausdrücken',
    perception: 'eine Sinneswahrnehmung ausdrücken',
    manipulation: 'eine Handlung an einem Gegenstand ausdrücken',
    'creation-transformation': 'eine Erschaffung oder Veränderung ausdrücken',
    communication: 'Worte, Gedanken oder Informationen mitteilen',
    cognition: 'einen Gedanken, ein Wissen oder einen Lernvorgang ausdrücken',
    emotion: 'ein Gefühl, einen Geschmack oder eine Bewertung ausdrücken',
    modalite: 'ausdrücken, was möglich, notwendig oder erwünscht ist',
    'relation-sociale': 'eine Beziehung oder Handlung mit anderen Personen ausdrücken',
    echange: 'einen Austausch, eine Gabe oder eine Weitergabe ausdrücken',
    corps: 'eine Handlung oder ein Bedürfnis des Körpers ausdrücken',
    nature: 'ein Naturphänomen beschreiben',
    'action-processus': 'eine Handlung oder einen Vorgang ausdrücken',
  },
  en: {
    mouvement: 'express movement or travel',
    position: 'express a position or a change of position',
    perception: 'express something perceived through the senses',
    manipulation: 'express an action performed on an object',
    'creation-transformation': 'express creation or transformation',
    communication: 'communicate words, ideas or information',
    cognition: 'express thought, knowledge or learning',
    emotion: 'express an emotion, preference or appreciation',
    modalite: 'indicate what is possible, necessary or desired',
    'relation-sociale': 'express a relationship or an action involving other people',
    echange: 'express an exchange, a gift or a transfer',
    corps: 'express an action or a need of the body',
    nature: 'describe a natural phenomenon',
    'action-processus': 'express an action or a process',
  },
  it: {
    mouvement: 'esprimere un movimento o uno spostamento',
    position: 'esprimere una posizione o un cambiamento di posizione',
    perception: 'esprimere ciò che si percepisce con i sensi',
    manipulation: 'esprimere un’azione compiuta su un oggetto',
    'creation-transformation': 'esprimere una creazione o una trasformazione',
    communication: 'comunicare parole, idee o informazioni',
    cognition: 'esprimere un pensiero, una conoscenza o un apprendimento',
    emotion: 'esprimere un’emozione, un gusto o un apprezzamento',
    modalite: 'indicare ciò che è possibile, necessario o desiderato',
    'relation-sociale': 'esprimere una relazione o un’azione con altre persone',
    echange: 'esprimere uno scambio, un dono o una trasmissione',
    corps: 'esprimere un’azione o un bisogno del corpo',
    nature: 'descrivere un fenomeno naturale',
    'action-processus': 'esprimere un’azione o un processo',
  },
  es: {
    mouvement: 'expresar un movimiento o un desplazamiento',
    position: 'expresar una posición o un cambio de posición',
    perception: 'expresar lo que se percibe con los sentidos',
    manipulation: 'expresar una acción realizada sobre un objeto',
    'creation-transformation': 'expresar una creación o una transformación',
    communication: 'comunicar palabras, ideas o información',
    cognition: 'expresar un pensamiento, un conocimiento o un aprendizaje',
    emotion: 'expresar una emoción, un gusto o una valoración',
    modalite: 'indicar lo que es posible, necesario o deseado',
    'relation-sociale': 'expresar una relación o una acción con otras personas',
    echange: 'expresar un intercambio, un regalo o una transmisión',
    corps: 'expresar una acción o una necesidad del cuerpo',
    nature: 'describir un fenómeno natural',
    'action-processus': 'expresar una acción o un proceso',
  }, nl: {
    mouvement: "een beweging of verplaatsing uitdrukken",
    position: "een positie of verandering van positie uitdrukken",
    perception: "iets uitdrukken dat je met je zintuigen waarneemt",
    manipulation: "een handeling op een voorwerp uitdrukken",
    'creation-transformation': "een creatie of verandering uitdrukken",
    communication: "woorden, ideeën of informatie overbrengen",
    cognition: "denken, kennis of leren uitdrukken",
    emotion: "een emotie, voorkeur of waardering uitdrukken",
    modalite: "aangeven wat mogelijk, nodig of gewenst is",
    'relation-sociale': "een relatie of een handeling met andere mensen uitdrukken",
    echange: "een uitwisseling, gift of overdracht uitdrukken",
    corps: "een lichamelijke handeling of behoefte uitdrukken",
    nature: "een natuurverschijnsel beschrijven",
    'action-processus': "een handeling of proces uitdrukken",
  },
})

const genericDefinitionFallbacks: Record<Exclude<AppLocale, 'fr'>, string> = withDutchVariants({
  de: 'ein französisches Verb; erschließe seine genaue Bedeutung aus dem Satz',
  en: 'a French verb; use the sentence to identify its precise meaning',
  it: 'un verbo francese; usa la frase per individuarne il significato preciso',
  es: 'un verbo francés; usa la frase para identificar su significado exacto', nl: "een Frans werkwoord; gebruik de zin om de precieze betekenis te achterhalen",
})

/**
 * Les définitions administrées sont encore incomplètes hors français. Dans ce
 * cas, une définition sémantique traduite évite de réinjecter du texte français.
 */
export function localizedCoachVerbDefinition(verb: Verb | undefined, locale: AppLocale): string {
  if (!verb) return ''
  if (locale === 'fr') return verb.meaning?.trim() || ''
  const definitions = verb.categoriesSemantiques
    .map(category => semanticDefinitionFallbacks[locale][category])
    .filter((definition): definition is string => Boolean(definition))
  return [...new Set(definitions)].join('; ') || genericDefinitionFallbacks[locale]
}

type CondensedVerb = Pick<Verb, 'infinitif'> & Partial<Pick<Verb, 'groupeConjugaison' | 'auxiliaire' | 'typePronominal' | 'participePresent'>>

function isCondensedPronominalVerb(verb?: CondensedVerb) {
  const infinitive = verb?.infinitif?.trim() || ''
  return /^(?:se\s+|s[’'])/iu.test(infinitive) || Boolean(verb?.typePronominal && verb.typePronominal !== 'aucun')
}

function reflexivePronounInAnswer(subject: string, answer: string) {
  const key = helpSubjectKey(subject)
  const source = answer.trim()
  if (key === 'tu') {
    const imperative = source.match(/-toi\b/iu)
    if (imperative) return 'toi'
  }
  if (key === 'nous' && /-nous\b/iu.test(source)) return 'nous'
  if (key === 'vous' && /-vous\b/iu.test(source)) return 'vous'

  const alternatives = key === 'je'
    ? ['m’', "m'", 'me']
    : key === 'tu'
      ? ['t’', "t'", 'te']
      : ['il', 'elle', 'on', 'ils', 'elles'].includes(key)
        ? ['s’', "s'", 'se']
        : key === 'nous'
          ? ['nous']
          : key === 'vous'
            ? ['vous']
            : []
  return alternatives.find((candidate) => {
    const escaped = candidate.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
    const lookahead = candidate.endsWith('’') || candidate.endsWith("'") ? '(?=\\p{L})' : '(?=\\s|$)'
    return new RegExp(`(?:^|\\s)${escaped}${lookahead}`, 'iu').test(source)
  })?.replace("'", '’') || ''
}

function fallbackReflexivePronoun(subject: string, infinitive: string, verb?: Verb) {
  const key = helpSubjectKey(subject)
  const lexical = bareHelpInfinitive(infinitive)
  const first = normalizedGrammar(lexical).charAt(0)
  const elides = 'aeiouy'.includes(first) || (first === 'h' && verb?.typeHInitial !== 'aspire')
  if (key === 'je') return elides ? 'm’' : 'me'
  if (key === 'tu') return elides ? 't’' : 'te'
  if (['il', 'elle', 'on', 'ils', 'elles'].includes(key)) return elides ? 's’' : 'se'
  if (key === 'nous') return 'nous'
  if (key === 'vous') return 'vous'
  return ''
}

export function buildPronominalCoachHelpHtml(
  question: Pick<ExerciseQuestion, 'infinitif' | 'pronom' | 'saisiePrefixe' | 'conjugaison1' | 'mode' | 'temps'>,
  verb?: Verb,
) {
  const infinitive = question.infinitif || verb?.infinitif || ''
  if (!isCondensedPronominalVerb(verb || { infinitif: infinitive })) return ''

  const subject = question.pronom || question.saisiePrefixe || ''
  const subjectLabel = helpSubjectKey(subject)
  const contextualPronoun = reflexivePronounInAnswer(subject, question.conjugaison1 || '')
    || fallbackReflexivePronoun(subject, infinitive, verb)
  const contextualHelp = subjectLabel && contextualPronoun
    ? ['m’', 't’', 's’'].includes(contextualPronoun)
      ? `<p><strong>Dans cette question :</strong> avec <strong>${escapedCoachText(subjectLabel)}</strong>, écris <strong>${escapedCoachText(contextualPronoun)}</strong> avec une apostrophe, car la forme suivante commence par un son voyelle.</p>`
      : ['me', 'te', 'se'].includes(contextualPronoun)
        ? `<p><strong>Dans cette question :</strong> avec <strong>${escapedCoachText(subjectLabel)}</strong>, écris <strong>${escapedCoachText(contextualPronoun)}</strong> sans apostrophe.</p>`
        : `<p><strong>Dans cette question :</strong> avec <strong>${escapedCoachText(subjectLabel)}</strong>, utilise <strong>${escapedCoachText(contextualPronoun)}</strong>.</p>`
    : ''
  const imperative = normalizedGrammar(question.mode || '') === 'imperatif'
    ? '<p><strong>À l’impératif affirmatif :</strong> le pronom passe après le verbe : <em>lave-toi, lavons-nous, lavez-vous</em>.</p>'
    : ''

  return `<p>Un verbe pronominal sert souvent à montrer que le sujet fait l’action sur lui-même.</p><p><strong>Exemple :</strong><br><em>Je me lave.</em> Je fais l’action de laver sur moi-même.</p><details><summary>Choisir le pronom : me, te, se…</summary><table><tbody><tr><th>je</th><td>me ou m’</td></tr><tr><th>tu</th><td>te ou t’</td></tr><tr><th>il, elle, on</th><td>se ou s’</td></tr><tr><th>nous</th><td>nous</td></tr><tr><th>vous</th><td>vous</td></tr><tr><th>ils, elles</th><td>se ou s’</td></tr></tbody></table><p>Devant une voyelle ou un <strong>h muet</strong>, <strong>me</strong>, <strong>te</strong> et <strong>se</strong> deviennent <strong>m’</strong>, <strong>t’</strong> et <strong>s’</strong>.</p>${contextualHelp}${imperative}</details>`
}

function condensedVerbAuxiliary(verb?: CondensedVerb) {
  if (isCondensedPronominalVerb(verb)) return 'être'
  const auxiliary = normalizedGrammar(verb?.auxiliaire || '')
  return auxiliary === 'etre' ? 'être' : auxiliary === 'avoir' ? 'avoir' : ''
}

function contextualCondensedTenseRule(mode?: string, tense?: string, verb?: CondensedVerb) {
  const source = coachCondensedTenseRule(mode, tense)
  const key = `${normalizedGrammar(mode || '')}:${normalizedGrammar(tense || '')}`
  const infinitive = bareHelpInfinitive(verb?.infinitif || '')
  const auxiliary = condensedVerbAuxiliary(verb)
  let rule = source.rule
  let example = source.example
  const notes = [...(source.notes || [])]
  if (verb?.groupeConjugaison === 2 && key === 'indicatif:present') {
    rule = 'Au singulier : radical + -is, -is, -it. Au pluriel : radical + -issons, -issez, -issent.'
  }
  if (verb?.groupeConjugaison === 3 && ['indicatif:futur', 'conditionnel:present'].includes(key)) {
    rule = 'Utilise le radical repère du futur de ce verbe, puis ajoute la terminaison de la personne.'
  }
  if (['appeler', 'rappeler', 'jeter', 'rejeter'].includes(normalizedGrammar(infinitive))
      && ['indicatif:present', 'indicatif:futur', 'conditionnel:present'].includes(key)) {
    notes.push('Pour ce verbe, vérifie le doublement de l ou de t au temps et à la personne demandés.')
  }

  if (key === 'imperatif:present' && ['avoir', 'etre', 'savoir', 'vouloir'].includes(normalizedGrammar(infinitive))) {
    rule = 'Exception : ce verbe a des formes particulières à l’impératif, à apprendre par cœur.'
    notes.splice(0, notes.length, 'Ne construis pas sa réponse à partir de la forme habituelle du présent.')
  }

  if (key === 'participe:present' && ['avoir', 'etre', 'savoir'].includes(normalizedGrammar(infinitive))) {
    rule = 'Exception : ce verbe a un participe présent irrégulier, à apprendre par cœur.'
    notes.splice(0, notes.length, 'La règle « nous au présent sans -ons » ne fonctionne pas pour ce verbe.')
  }

  if (key === 'gerondif:present' && ['avoir', 'etre', 'savoir'].includes(normalizedGrammar(infinitive))) {
    rule = '« en » + participe présent.'
    notes.push('Exception : le participe présent de ce verbe est irrégulier et doit être appris par cœur.')
  }

  if (key === 'indicatif:futur proche' && isCondensedPronominalVerb(verb)) {
    notes.push('Avec un verbe pronominal, place « me, te, se, nous, vous, se » devant l’infinitif.')
    example = 'je vais + me lever = je vais me lever'
  }

  const compoundKeys = new Set([
    'indicatif:passe compose', 'indicatif:futur anterieur', 'indicatif:plus-que-parfait', 'indicatif:passe anterieur',
    'imperatif:passe', 'subjonctif:passe', 'subjonctif:plus-que-parfait',
    'conditionnel:passe 1', 'conditionnel:passe 2', 'gerondif:passe',
  ])
  if (auxiliary && compoundKeys.has(key)) {
    rule = source.rule.replace(/^Auxiliaire/u, `Auxiliaire « ${auxiliary} »`)
    if (auxiliary === 'être') {
      notes.push(isCondensedPronominalVerb(verb)
        ? 'Avec un verbe pronominal, vérifie l’accord du participe passé : il dépend de la fonction du pronom et d’un éventuel COD.'
        : 'Avec « être », le participe passé s’accorde avec le sujet.')
    }
    const examplesWithEtre: Record<string, string> = {
      'indicatif:passe compose': 'elle est + arrivée = elle est arrivée',
      'indicatif:futur anterieur': 'elle sera + arrivée = elle sera arrivée',
      'indicatif:plus-que-parfait': 'elle était + arrivée = elle était arrivée',
      'indicatif:passe anterieur': 'elle fut + arrivée = elle fut arrivée',
      'imperatif:passe': 'soyez + partis = soyez partis !',
      'subjonctif:passe': 'qu’elle soit + arrivée = qu’elle soit arrivée',
      'subjonctif:plus-que-parfait': 'qu’elle fût + arrivée = qu’elle fût arrivée',
      'conditionnel:passe 1': 'elle serait + arrivée = elle serait arrivée',
      'conditionnel:passe 2': 'elle fût + arrivée = elle fût arrivée',
      'gerondif:passe': 'en + étant + arrivé = en étant arrivé',
    }
    if (auxiliary === 'être' && examplesWithEtre[key]) example = examplesWithEtre[key]
  }

  // L’exemple modèle ne doit jamais donner par hasard la réponse du verbe demandé.
  if (normalizedGrammar(infinitive) === 'chanter') {
    example = example.replaceAll('chanter', 'parler').replaceAll('chant', 'parl')
  }

  return { ...source, rule, notes, example }
}

export function buildCondensedTenseRuleHtml(mode?: string, tense?: string, verb?: CondensedVerb, locale: AppLocale = 'fr', subject?: string, pastSimpleReference?: string) {
  const key = `${normalizedGrammar(mode || '')}:${normalizedGrammar(tense || '')}`
  const rule = localizedCondensedTenseRule(locale, key, contextualCondensedTenseRule(mode, tense, verb))
  const contextualExample = verb && subject ? condensedConjugationExample(mode || '', tense || '', verb, subject, pastSimpleReference) : null
  if (contextualExample) rule.example = contextualExample.example
  const notes = (rule.notes || []).map(note => `<p>${escapedCoachText(note)}</p>`).join('')
  const fallbackInfinitive = /arriv/u.test(rule.example) ? 'arriver' : /parti/u.test(rule.example) ? 'partir'
    : /parl/u.test(rule.example) ? 'parler' : 'chanter'
  const label = condensedExampleLabel[locale].replace('chanter', contextualExample?.infinitive || fallbackInfinitive)
  return `<p><strong>${escapedCoachText(rule.label)}</strong></p><p>${escapedCoachText(rule.rule)}</p>${notes}<p><strong>${escapedCoachText(label)}</strong><br><code>${escapedCoachText(rule.example)}</code></p>`
}

function condensedReferenceFormExplanation(mode = '', tense = '', currentSubject = '', auxiliary = 'avoir', pronominal = false) {
  const key = `${normalizedGrammar(mode)}:${normalizedGrammar(tense)}`
  const useVous = normalizedGrammar(currentSubject).includes('nous')
  const subject = useVous ? 'vous' : 'nous'
  const choice = useVous ? 1 : 0
  const simpleGuides: Record<string, { reference: string, endings: [string, string], forms: [string, string], omitSubject?: boolean }> = {
    'indicatif:present': { reference: 'Infinitif : « chanter » → radical <code>chant-</code>.', endings: ['-ons', '-ez'], forms: ['nous chantons', 'vous chantez'] },
    'indicatif:imparfait': { reference: 'Forme repère : « nous chantons » → radical <code>chant-</code>.', endings: ['-ions', '-iez'], forms: ['nous chantions', 'vous chantiez'] },
    'indicatif:futur': { reference: 'Infinitif : « chanter » → radical du futur <code>chanter-</code>.', endings: ['-ons', '-ez'], forms: ['nous chanterons', 'vous chanterez'] },
    'indicatif:passe simple': { reference: 'Infinitif : « chanter » → radical <code>chant-</code>.', endings: ['-âmes', '-âtes'], forms: ['nous chantâmes', 'vous chantâtes'] },
    'imperatif:present': { reference: 'Forme repère au présent : « nous chantons » ou « vous chantez ». Enlève le sujet.', endings: ['-ons', '-ez'], forms: ['chantons !', 'chantez !'], omitSubject: true },
    'subjonctif:present': { reference: 'Forme repère : « ils chantent » → radical <code>chant-</code>.', endings: ['-ions', '-iez'], forms: ['que nous chantions', 'que vous chantiez'] },
    'subjonctif:imparfait': { reference: 'Forme repère : « il chanta » → radical <code>chanta-</code>.', endings: ['-ssions', '-ssiez'], forms: ['que nous chantassions', 'que vous chantassiez'] },
    'conditionnel:present': { reference: 'Forme repère au futur : « nous chanterons » → radical <code>chanter-</code>.', endings: ['-ions', '-iez'], forms: ['nous chanterions', 'vous chanteriez'] },
  }
  const compoundGuides: Record<string, { auxiliaryTense: string, omitSubject?: boolean }> = {
    'indicatif:passe compose': { auxiliaryTense: 'présent' },
    'indicatif:futur anterieur': { auxiliaryTense: 'futur' },
    'indicatif:plus-que-parfait': { auxiliaryTense: 'imparfait' },
    'indicatif:passe anterieur': { auxiliaryTense: 'passé simple' },
    'imperatif:passe': { auxiliaryTense: 'impératif présent', omitSubject: true },
    'subjonctif:passe': { auxiliaryTense: 'subjonctif présent' },
    'subjonctif:plus-que-parfait': { auxiliaryTense: 'subjonctif imparfait' },
    'conditionnel:passe 1': { auxiliaryTense: 'conditionnel présent' },
    'conditionnel:passe 2': { auxiliaryTense: 'subjonctif imparfait' },
  }
  const simple = simpleGuides[key]
  if (simple) {
    return `<details><summary>Qu’est-ce que c’est ?</summary><p>Une forme repère est une forme du verbe que tu as apprise par cœur.</p><p><strong>Exemple :</strong></p><p>Trouve le radical. ${simple.reference}</p></details>`
  }
  const compound = compoundGuides[key]
  if (compound) {
    const formsByAuxiliary: Record<string, Record<string, [string, string]>> = {
      avoir: {
        présent: ['nous avons', 'vous avez'], futur: ['nous aurons', 'vous aurez'], imparfait: ['nous avions', 'vous aviez'],
        'passé simple': ['nous eûmes', 'vous eûtes'], 'impératif présent': ['ayons', 'ayez'],
        'subjonctif présent': ['que nous ayons', 'que vous ayez'], 'subjonctif imparfait': ['que nous eussions', 'que vous eussiez'],
        'conditionnel présent': ['nous aurions', 'vous auriez'],
      },
      être: {
        présent: ['nous sommes', 'vous êtes'], futur: ['nous serons', 'vous serez'], imparfait: ['nous étions', 'vous étiez'],
        'passé simple': ['nous fûmes', 'vous fûtes'], 'impératif présent': ['soyons', 'soyez'],
        'subjonctif présent': ['que nous soyons', 'que vous soyez'], 'subjonctif imparfait': ['que nous fussions', 'que vous fussiez'],
        'conditionnel présent': ['nous serions', 'vous seriez'],
      },
    }
    const selectedAuxiliary = normalizedGrammar(auxiliary) === 'etre' ? 'être' : 'avoir'
    const auxiliaryForm = formsByAuxiliary[selectedAuxiliary]![compound.auxiliaryTense]![choice]
    const agreement = selectedAuxiliary === 'être'
      ? pronominal
        ? '<p>3. Pour un verbe pronominal, vérifie l’accord du participe passé selon la fonction du pronom et la présence éventuelle d’un COD.</p>'
        : '<p>3. Avec « être », accorde le participe passé avec le sujet.</p>'
      : ''
    return `<details><summary>Qu’est-ce que c’est ?</summary><p>Une forme repère est une forme du verbe que tu as apprise par cœur.</p><p><strong>Exemple :</strong></p><p>1. Forme repère de l’auxiliaire « ${selectedAuxiliary} » ${tenseWithArticle(compound.auxiliaryTense)} : <code>${auxiliaryForm}</code>.</p><p>2. La terminaison est portée par l’auxiliaire. Ajoute ensuite le participe passé.</p>${agreement}</details>`
  }
  const nonPersonalGuides: Record<string, [string, string, string]> = {
    'participe:present': ['« nous chantons » → radical <code>chant-</code>', 'Ajoute <code>-ant</code>.', '<code>chant- + -ant = chantant</code>'],
    'participe:passe': ['Infinitif : <code>chanter</code>.', 'Apprends sa forme au participe passé : <code>chanté</code>.', '<code>chanter → chanté</code>'],
    'gerondif:present': ['Participe présent de « chanter » : <code>chantant</code>.', 'Ajoute <code>en</code>.', '<code>en + chantant = en chantant</code>'],
    'gerondif:passe': ['Participe présent de l’auxiliaire « avoir » : <code>ayant</code>.', 'Ajoute le participe passé <code>chanté</code>.', '<code>en + ayant + chanté = en ayant chanté</code>'],
  }
  const nonPersonal = nonPersonalGuides[key]
  if (nonPersonal) {
    return `<details><summary>Qu’est-ce que c’est ?</summary><p>Une forme repère est une forme du verbe que tu as apprise par cœur.</p><p><strong>Exemple :</strong></p><p>Ce mode n’a pas de personne grammaticale.</p><p>1. ${nonPersonal[0]}.</p><p>2. ${nonPersonal[1]}</p><p>3. Construis la réponse : ${nonPersonal[2]}.</p></details>`
  }
  return '<details><summary>Qu’est-ce que c’est ?</summary><p>Une forme repère est une forme du verbe que tu as apprise par cœur.</p></details>'
}

export function buildCondensedVerbGroupHtml(
  verb?: CondensedVerb,
  context: { mode?: string, tense?: string, subject?: string, pastSimpleReference?: string } = {},
  locale: AppLocale = 'fr',
) {
  const infinitive = verb?.infinitif?.trim() || 'Ce verbe'
  const group = verb?.groupeConjugaison
  const missingGroup: Record<AppLocale, string> = withDutchVariants({
    fr: 'groupe non renseigné.',
    de: 'Verbgruppe nicht angegeben.',
    en: 'verb group not specified.',
    it: 'gruppo del verbo non indicato.',
    es: 'grupo del verbo no indicado.', nl: "werkwoordgroep niet vermeld.",
  })
  if (!group) return `<p><strong>${escapedCoachText(infinitive)}</strong> : ${missingGroup[locale]}</p>`
  const groupLabels: Record<AppLocale, string> = withDutchVariants({
    fr: `${group}${group === 1 ? 'er' : 'e'} groupe`,
    de: `${group}. Verbgruppe`,
    en: `${group}${group === 1 ? 'st' : group === 2 ? 'nd' : 'rd'} group`,
    it: `${group}º gruppo`,
    es: `${group}.${group === 1 || group === 3 ? 'er' : 'º'} grupo`, nl: `${group}e groep`,
  })
  const membership: Record<AppLocale, string> = withDutchVariants({
    fr: 'appartient au',
    de: 'gehört zur',
    en: 'belongs to the',
    it: 'appartiene al',
    es: 'pertenece al', nl: "behoort tot de",
  })
  const consequencesByLocale: Record<AppLocale, Record<1 | 2 | 3, string[]>> = withDutchVariants({
    fr: {
      1: ['Conjugaison généralement régulière.', 'Attention : le radical ne s’écrit pas toujours de la même façon.'],
      2: ['Conjugaison régulière, sur le modèle de « finir ». Le radical prend souvent « -iss- ».'],
      3: ['Conjugaison souvent irrégulière : le radical et les terminaisons peuvent changer. Appuie-toi sur les formes repères.'],
    },
    de: {
      1: ['Die Konjugation ist normalerweise regelmäßig.', 'Achtung: Der Stamm wird nicht immer gleich geschrieben.'],
      2: ['Regelmäßige Konjugation nach dem Muster von « finir ». Der Stamm enthält häufig « -iss- ».'],
      3: ['Die Konjugation ist oft unregelmäßig: Stamm und Endungen können sich ändern. Orientiere dich an den gelernten Referenzformen.'],
    },
    en: {
      1: ['The conjugation is generally regular.', 'Be careful: the stem is not always spelt in the same way.'],
      2: ['Regular conjugation based on the pattern of « finir ». The stem often contains « -iss- ».'],
      3: ['The conjugation is often irregular: the stem and endings may change. Use the reference forms you have learnt.'],
    },
    it: {
      1: ['La coniugazione è generalmente regolare.', 'Attenzione: la radice non si scrive sempre nello stesso modo.'],
      2: ['Coniugazione regolare sul modello di « finir ». La radice contiene spesso « -iss- ».'],
      3: ['La coniugazione è spesso irregolare: la radice e le desinenze possono cambiare. Usa le forme di riferimento imparate.'],
    },
    es: {
      1: ['La conjugación suele ser regular.', 'Atención: la raíz no siempre se escribe de la misma manera.'],
      2: ['Conjugación regular según el modelo de « finir ». La raíz suele contener « -iss- ».'],
      3: ['La conjugación suele ser irregular: la raíz y las terminaciones pueden cambiar. Usa las formas de referencia aprendidas.'],
    }, nl: {
      1: ["De vervoeging is meestal regelmatig.", "Let op: de stam wordt niet altijd op dezelfde manier geschreven."],
      2: ["Regelmatige vervoeging volgens het model van « finir ». De stam bevat vaak « -iss- »."],
      3: ["De vervoeging is vaak onregelmatig: de stam en de uitgangen kunnen veranderen. Gebruik de basisvormen die je hebt geleerd."],
    },
  })
  const consequences = consequencesByLocale[locale][group]
  const consequenceParagraphs = consequences.map(consequence => `<p>${escapedCoachText(consequence)}</p>`).join('')
  const foreignThirdGroupAdvice: Record<Exclude<AppLocale, 'fr'>, string> = withDutchVariants({
    de: '<p>Bei Verben der 3. Gruppe helfen gelernte Referenzformen dabei, den richtigen Stamm und die richtige Endung zu finden.</p>',
    en: '<p>For third-group verbs, use learnt reference forms to find the correct stem and ending.</p>',
    it: '<p>Per i verbi del 3º gruppo, usa le forme di riferimento imparate per trovare la radice e la desinenza corrette.</p>',
    es: '<p>Para los verbos del 3.er grupo, usa las formas de referencia aprendidas para encontrar la raíz y la terminación correctas.</p>', nl: "<p>Gebruik bij werkwoorden van de derde groep de aangeleerde basisvormen om de juiste stam en uitgang te vinden.</p>",
  })
  const contextualModel = context.subject && verb
    ? condensedConjugationExample(context.mode || '', context.tense || '', verb, context.subject, context.pastSimpleReference)
    : null
  const referenceFormExplanation = group === 3
    ? locale === 'fr'
      ? contextualModel
        ? `<details><summary>Qu’est-ce que c’est ?</summary><p>Une forme repère est une forme apprise qui aide à retrouver le radical.</p>${compoundSimpleTense(context.mode || '', context.tense || '') ? '<p>Dans un temps composé, la terminaison est portée par l’auxiliaire.</p>' : ''}<p>Exemple avec <strong>${escapedCoachText(contextualModel.infinitive)}</strong> : <code>${escapedCoachText(contextualModel.example)}</code>.</p></details>`
        : condensedReferenceFormExplanation(context.mode, context.tense, context.subject, condensedVerbAuxiliary(verb) || 'avoir', isCondensedPronominalVerb(verb))
      : foreignThirdGroupAdvice[locale]
    : ''
  return `<p><strong>${escapedCoachText(infinitive)}</strong> ${membership[locale]} <strong>${groupLabels[locale]}</strong>.</p>${consequenceParagraphs}${referenceFormExplanation}`
}

export function renderCoachHelpContent(content: string, values: CoachHelpContentValues, approach: CoachExplanationApproach = 'cif-falc'): string {
  const replacements: Record<string, string> = {
    coach: values.coach?.firstName.trim() || '',
    verb: values.verb || '',
    definition: values.definition || '',
    definitionHelp: values.definitionHelp || buildDefinitionHelpHtml(values),
    helpTitle: values.helpTitle || '',
    mode: values.mode || '',
    tense: values.tense || '',
    subject: values.subject || '',
    correctAnswers: values.correctAnswers || '',
    auxiliaryAnswer: values.auxiliaryAnswer || '',
    pastParticipleAnswer: values.pastParticipleAnswer || '',
    unagreedPastParticiple: values.unagreedPastParticiple || '',
    COD: values.COD || '',
    isCODplace_avant: values.isCODplace_avant || 'non',
    COI: values.COI || '',
    isCOIplace_avant: values.isCOIplace_avant || 'non',
    endingsHelp: values.endingsHelpByApproach?.[approach] || values.endingsHelp || '',
    contextualBaseHelp: values.contextualBaseHelpByApproach?.[approach] || values.contextualBaseHelp || '',
    completeAdviceHelp: values.completeAdviceHelp || '',
    condensedVerbGroupHelp: values.condensedVerbGroupHelp || '',
    condensedTenseRuleHelp: values.condensedTenseRuleHelp || '',
    nearFutureHelp: values.nearFutureHelp || '',
    nearFutureAllerHelp: values.nearFutureAllerHelp || '',
    passiveVoiceHelp: values.passiveVoiceHelp || '',
    passiveVoiceAdviceHelp: values.passiveVoiceAdviceHelp || '',
    passiveVoiceCondensedHelp: values.passiveVoiceCondensedHelp || '',
    passiveVoiceMethodHelp: values.passiveVoiceMethodHelp || '',
    passiveVoiceMethodAdviceHelp: values.passiveVoiceMethodAdviceHelp || '',
    pronominalHelp: values.pronominalHelp || '',
    referenceFormHelp: values.referenceFormHelp || values.nousFormHelp || '',
    nousFormHelp: values.nousFormHelp || '',
    conjugationBase: values.conjugationBase || '',
    conjugationEnding: values.conjugationEnding || '',
    referenceMode: values.referenceMode || '',
    referenceTense: values.referenceTense || '',
    referenceSubject: values.referenceSubject || '',
    referenceForm: values.referenceForm || '',
    referenceRadical: values.referenceRadical || '',
    removedEnding: values.removedEnding || '',
  }
  const rendered = content.replace(/\{(coach|verb|definition|definitionHelp|helpTitle|mode|tense|subject|correctAnswers|auxiliaryAnswer|pastParticipleAnswer|unagreedPastParticiple|COD|isCODplace_avant|COI|isCOIplace_avant|endingsHelp|contextualBaseHelp|completeAdviceHelp|condensedVerbGroupHelp|condensedTenseRuleHelp|nearFutureHelp|nearFutureAllerHelp|passiveVoiceHelp|passiveVoiceAdviceHelp|passiveVoiceCondensedHelp|passiveVoiceMethodHelp|passiveVoiceMethodAdviceHelp|pronominalHelp|referenceFormHelp|nousFormHelp|conjugationBase|conjugationEnding|referenceMode|referenceTense|referenceSubject|referenceForm|referenceRadical|removedEnding)\}/gu, (_match, key: string) => replacements[key] || '')
  const localizedTerminology = withSwissObjectAliases(rendered)
  return values.omitIndicativeMode ? withoutIndicativeMode(localizedTerminology) : localizedTerminology
}

function startsWithVowelForArticle(value: string) {
  const first = value.trim().normalize('NFD').replace(/\p{Diacritic}/gu, '').charAt(0).toLocaleLowerCase('fr')
  return 'aeiouy'.includes(first)
}

function tenseWithArticle(value: string) {
  const tense = value.trim()
  return startsWithVowelForArticle(tense) ? `à l’${tense}` : `au ${tense}`
}

function modeWithArticle(value: string) {
  const mode = value.trim()
  return startsWithVowelForArticle(mode) ? `de l’${mode}` : `du ${mode}`
}

const nearFutureHelpCopy = withDutchVariants<Record<Exclude<AppLocale, 'nl-NL'>, {
  construction: string
  usage: string
  formulaPresent: string
  example: string
  reflexive: (example: string) => string
}>>({
  fr: {
    construction: 'Le futur proche se construit avec « aller » au présent, suivi de l’infinitif du verbe.',
    usage: "Ce n'est pas un temps comme les autres. Il est utilisé pour une action proche.",
    formulaPresent: 'au présent',
    example: 'Un exemple :',
    reflexive: example => `Pour un verbe pronominal, place le pronom réfléchi devant l’infinitif : <code>${example}</code>.`,
  },
  de: {
    construction: 'Das nahe Futur wird mit « aller » im Präsens und dem Infinitiv des Verbs gebildet.',
    usage: 'Es bezeichnet eine Handlung, die in naher Zukunft stattfinden wird.',
    formulaPresent: 'im Präsens',
    example: 'Beispiel:',
    reflexive: example => `Bei einem reflexiven Verb steht das Reflexivpronomen vor dem Infinitiv: <code>${example}</code>.`,
  },
  en: {
    construction: 'The near future is formed with « aller » in the present tense followed by the infinitive of the verb.',
    usage: 'It describes an action that will happen in the near future.',
    formulaPresent: 'in the present tense',
    example: 'Example:',
    reflexive: example => `With a pronominal verb, place the reflexive pronoun before the infinitive: <code>${example}</code>.`,
  },
  it: {
    construction: 'Il futuro prossimo si forma con « aller » al presente, seguito dall’infinito del verbo.',
    usage: 'Indica un’azione che avverrà in un futuro vicino.',
    formulaPresent: 'al presente',
    example: 'Esempio:',
    reflexive: example => `Con un verbo pronominale, metti il pronome riflessivo davanti all’infinito: <code>${example}</code>.`,
  },
  es: {
    construction: 'El futuro próximo se forma con « aller » en presente, seguido del infinitivo del verbo.',
    usage: 'Indica una acción que ocurrirá en un futuro cercano.',
    formulaPresent: 'en presente',
    example: 'Ejemplo:',
    reflexive: example => `Con un verbo pronominal, coloca el pronombre reflexivo delante del infinitivo: <code>${example}</code>.`,
  }, nl: {
    construction: "De futur proche wordt gevormd met « aller » in de tegenwoordige tijd, gevolgd door de infinitief van het werkwoord.",
    usage: "Deze tijd beschrijft een handeling die binnenkort zal plaatsvinden.",
    formulaPresent: "in de tegenwoordige tijd",
    example: "Voorbeeld:",
    reflexive: example => `Plaats bij een wederkerend werkwoord het wederkerend voornaamwoord vóór de infinitief: <code>${example}</code>.`,
  },
})

export function buildNearFutureCoachHelpHtml(
  verb?: Pick<Verb, 'infinitif'> & Partial<Pick<Verb, 'typeHInitial'>>,
  locale: AppLocale = 'fr',
) {
  const infinitive = verb?.infinitif?.trim() || 'chanter'
  const lexicalInfinitive = bareNearFutureInfinitive(infinitive) || 'chanter'
  const copy = nearFutureHelpCopy[locale]
  const reflexiveExample = `je vais ${nearFutureReflexivePronoun(4, infinitive, verb?.typeHInitial)}${escapedCoachText(lexicalInfinitive)}`
  const pronominal = isPronominalNearFutureInfinitive(infinitive)
    ? `<p>${copy.reflexive(reflexiveExample)}</p>`
    : ''
  return `<p><strong>${copy.construction}</strong></p><p>${copy.usage}</p><p><code>aller ${copy.formulaPresent} + ${escapedCoachText(lexicalInfinitive)}</code></p><p><strong>${copy.example}</strong><br><code>Il va ouvrir la porte.</code></p>${pronominal}`
}

export function buildNearFutureAllerHelpHtml(locale: AppLocale = 'fr') {
  const summary: Record<AppLocale, string> = withDutchVariants({
    fr: 'Aller au présent',
    de: 'aller im Präsens',
    en: 'aller in the present tense',
    it: 'aller al presente',
    es: 'aller en presente', nl: "aller in de tegenwoordige tijd",
  })
  return `<details><summary>${summary[locale]}</summary><table><tbody><tr><th>je</th><td>vais</td></tr><tr><th>tu</th><td>vas</td></tr><tr><th>il, elle, on</th><td>va</td></tr><tr><th>nous</th><td>allons</td></tr><tr><th>vous</th><td>allez</td></tr><tr><th>ils, elles</th><td>vont</td></tr></tbody></table></details>`
}

function normalizedGrammar(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLocaleLowerCase('fr')
}

function strongContext(tense: string, mode: string) {
  const normalizedMode = normalizedGrammar(mode)
  if (normalizedMode === 'conditionnel') {
    return `<strong>au conditionnel ${escapedCoachText(tense)}</strong>`
  }
  if (normalizedMode === 'imperatif') {
    return `<strong>à l’impératif ${escapedCoachText(tense)}</strong>`
  }
  if (normalizedMode === 'participe') {
    return `<strong>au participe ${escapedCoachText(tense)}</strong>`
  }
  if (normalizedMode === 'gerondif') {
    return `<strong>au gérondif ${escapedCoachText(tense)}</strong>`
  }
  if (normalizedMode === 'infinitif') {
    return `<strong>à l’infinitif ${escapedCoachText(tense)}</strong>`
  }
  return `<strong>${escapedCoachText(tenseWithArticle(tense))}</strong> <strong>${escapedCoachText(modeWithArticle(mode))}</strong>`
}

/** Forme principale choisie par la stratégie grammaticale, jamais « nous » par défaut. */
export function buildReferenceFormHelpHtml(question: ExerciseQuestion, verb?: Verb, tense?: ConjugationTense) {
  const infinitive = (question.infinitif || verb?.infinitif || '').trim()
  const tenseName = (question.temps || tense?.name || '').trim()
  const modeName = (question.mode || tense?.mode?.name || '').trim()
  if (!infinitive || !tenseName || !modeName) return ''

  const reference = question.radicalReference?.validated === false ? undefined : question.radicalReference
  const targetContext = strongContext(tenseName, modeName)
  if (reference?.kind === 'infinitive') {
    const displayedForm = reference.form.replace(/^./u, letter => letter.toLocaleUpperCase('fr'))
    return `<p>Pour conjuguer le verbe <strong>${escapedCoachText(infinitive)}</strong> ${targetContext}, pars de son <strong>infinitif</strong>.</p><p>La forme repère est <mark><strong>${escapedCoachText(displayedForm)}</strong></mark>.</p>`
  }
  if (reference?.kind === 'memorized-stem') {
    return `<p>Pour conjuguer le verbe <strong>${escapedCoachText(infinitive)}</strong> ${targetContext}, apprends son <strong>radical particulier</strong>.</p><p>Le radical à retenir est <mark><strong>${escapedCoachText(reference.form)}</strong></mark>.</p>`
  }

  const referenceSubject = reference?.referenceSubject?.trim() || ''
  const referenceMode = reference?.referenceMode?.trim() || modeName
  const referenceTense = reference?.referenceTense?.trim() || tenseName
  if (reference?.form && referenceSubject) {
    const sameContext = normalizedGrammar(referenceMode) === normalizedGrammar(modeName)
      && normalizedGrammar(referenceTense) === normalizedGrammar(tenseName)
    const referenceContext = strongContext(referenceTense, referenceMode)
    const instruction = sameContext
      ? `Voici la forme repère du verbe <strong>${escapedCoachText(infinitive)}</strong> ${referenceContext}. Apprends-la par cœur, c’est très utile :`
      : `Pour conjuguer le verbe <strong>${escapedCoachText(infinitive)}</strong> ${targetContext}, utilise sa forme repère ${referenceContext}. Apprends-la par cœur, c’est très utile :`
    const displayedForm = displayedHelpConjugatedForm(referenceSubject, reference.form, infinitive)
    return `<p>${instruction}</p><p><mark><strong>${escapedCoachText(displayedForm)}</strong></mark></p>`
  }

  const subject = (question.pronom || question.saisiePrefixe || '').trim()
  const nonPersonal = ['participe', 'gerondif', 'infinitif'].includes(normalizedGrammar(modeName))
  const fallbackForm = question.reponsesPourCorrige.find(value => value.trim())?.trim()
    || question.conjugaison1?.trim()
    || reference?.form?.trim()
    || ''
  if (nonPersonal) {
    return `<p>Le <strong>${escapedCoachText(modeName)}</strong> ne se conjugue pas avec un pronom personnel.</p><p>Pour le verbe <strong>${escapedCoachText(infinitive)}</strong>, la forme à retenir est <mark><strong>${escapedCoachText(fallbackForm)}</strong></mark>.</p>`
  }
  if (subject && fallbackForm) {
    return `<p>Cette forme ne se déduit pas sûrement d’une autre personne. Apprends par cœur la forme du verbe <strong>${escapedCoachText(infinitive)}</strong> ${targetContext} avec le pronom <strong>${escapedCoachText(subject)}</strong>.</p><p>La forme à retenir est <mark><strong>${escapedCoachText(fallbackForm)}</strong></mark>.</p>`
  }
  return `<p>Pour le verbe <strong>${escapedCoachText(infinitive)}</strong> ${targetContext}, aucune personne unique ne suffit comme forme repère.</p>`
}

/** Compatibilité des aides déjà enregistrées avec {nousFormHelp}. */
export function buildNousFormHelpHtml(question: ExerciseQuestion, verb?: Verb, tense?: ConjugationTense) {
  return buildReferenceFormHelpHtml(question, verb, tense)
}

function agreedParticipleInAnswer(answer: string, baseParticiple: string): string {
  if (!baseParticiple) return ''
  const escaped = baseParticiple.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
  const match = answer.match(new RegExp(`(?:^|[\\s’'])(${escaped}(?:e|s|es)?)(?=$|[\\s.,!?;:’'])`, 'iu'))
  return match?.[1] || baseParticiple
}

function auxiliaryPart(form: string, baseParticiple: string): string {
  const trimmed = form.trim()
  if (!trimmed || !baseParticiple) return ''
  const escaped = baseParticiple.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
  return trimmed.replace(new RegExp(`\\s+${escaped}(?:e|s|es)?$`, 'iu'), '').trim()
}

export function coachHelpQuestionVariables(
  question: ExerciseQuestion,
  verb?: Verb,
  tense?: ConjugationTense,
  locale: AppLocale = 'fr',
) {
  const complement = question.agreementReminder?.complement || question.complement || ''
  const isCod = question.complementFunction === 'cod' || question.agreementReminder?.kind === 'cod-before' || question.agreementReminder?.kind === 'cod-after'
  const isCoi = question.complementFunction === 'coi' || question.agreementReminder?.kind === 'coi'
  const baseParticiple = verb?.participePasse?.trim() || ''
  const firstCorrectAnswer = question.reponsesPourCorrige.find(answer => answer.trim()) || ''
  const decomposition = decomposeConjugationForm(question, verb, tense)
  const orthographyNote = bareHelpInfinitive(question.infinitif || verb?.infinitif || '').endsWith('ger') && /^[aoâàô]/iu.test(decomposition?.ending.replace(/^-/, '') || '')
    ? `<p>${withDutchVariants({
        fr: 'Pour ce verbe en -ger, garde le e devant a ou o pour conserver le son « j ».',
        de: 'Bei diesem Verb auf -ger bleibt das e vor a oder o, um den weichen g-Laut zu bewahren.',
        en: 'For this -ger verb, keep e before a or o to preserve the soft g sound.',
        it: 'Per questo verbo in -ger, conserva la e davanti ad a o o per mantenere il suono dolce della g.',
        es: 'En este verbo en -ger, conserva la e delante de a u o para mantener el sonido suave de la g.',
        nl: 'Behoud bij dit werkwoord op -ger de e voor a of o om de zachte g-klank te bewaren.',
      })[locale]}</p>`
    : ''
  const endingsHelpByApproach = Object.fromEntries(COACH_EXPLANATION_APPROACHES.map(approach => [
    approach,
    buildConjugationEndingsHtml(question, verb, tense, approach),
  ])) as Record<CoachExplanationApproach, string>
  const contextualBaseHelpByApproach = Object.fromEntries(COACH_EXPLANATION_APPROACHES.map(approach => [
    approach,
    buildConjugationBaseHtml(question, verb, tense, approach),
  ])) as Record<CoachExplanationApproach, string>
  const passiveVoiceHelp = buildPassiveVoiceHelpHtml(question, verb, tense, true)
  const passiveVoiceAdviceHelp = buildPassiveVoiceHelpHtml(question, verb, tense, false)
  const passiveVoiceCondensedHelp = buildPassiveVoiceHelpHtml(question, verb, tense, false, true)
  const passiveVoiceMethodHelp = buildPassiveVoiceMethodHtml(question, verb, tense, true)
  const passiveVoiceMethodAdviceHelp = buildPassiveVoiceMethodHtml(question, verb, tense, false)
  const referenceFormHelp = buildReferenceFormHelpHtml(question, verb, tense)
  const infinitive = question.infinitif || verb?.infinitif || ''
  const variableAuxiliary = hasMultipleAuxiliaryModels(question)
  const contextualVerb = verb && question.isCompound
    ? { ...verb, auxiliaire: variableAuxiliary ? null : inferCompoundAuxiliary(question, verb) }
    : verb
  const auxiliaryAnswers = variableAuxiliary
    ? [...new Set(question.reponsesPourCorrige.flatMap(answer => answer.toLocaleLowerCase('fr').match(/\p{L}+/gu) || [])
        .filter(word => auxiliaryLemmaForForm(word)))].join(' ou ')
    : auxiliaryPart(question.conjugaison1 || '', baseParticiple)
  const pastSimpleReference = question.radicalReference?.kind === 'past-simple-il' && question.radicalReference.validated !== false
    ? question.radicalReference.form : undefined
  const adviceExample = verb && question.radicalReference && question.radicalReference.validated !== false
    && !question.isCompound && question.voice !== 'passive'
    ? condensedConjugationExample(question.mode || '', question.temps || '', verb, question.pronom, pastSimpleReference) : null
  const adviceExampleHtml = adviceExample
    ? `<p><strong>${escapedCoachText(condensedExampleLabel[locale].replace('chanter', adviceExample.infinitive))}</strong><br><code>${escapedCoachText(adviceExample.example)}</code></p>` : ''
  return {
    verb: infinitive,
    mode: question.mode || '',
    tense: question.temps || '',
    subject: question.pronom || question.saisiePrefixe || '',
    correctAnswers: [...new Set(question.reponsesPourCorrige.map(answer => answer.trim()).filter(Boolean))].join(' ou '),
    auxiliaryAnswer: question.isCompound ? auxiliaryAnswers : '',
    pastParticipleAnswer: question.isCompound
      ? variableAuxiliary
        ? [...new Set(question.reponsesPourCorrige.map(answer => agreedParticipleInAnswer(answer, baseParticiple)))].filter(Boolean).join(' ou ')
        : question.agreementReminder?.participle || agreedParticipleInAnswer(firstCorrectAnswer, baseParticiple)
      : '',
    unagreedPastParticiple: baseParticiple,
    COD: isCod ? complement : '',
    isCODplace_avant: isCod && (question.complementPosition === 'before' || question.agreementReminder?.kind === 'cod-before') ? 'oui' : 'non',
    COI: isCoi ? complement : '',
    isCOIplace_avant: isCoi && question.complementPosition === 'before' ? 'oui' : 'non',
    isCompound: Boolean(question.isCompound || tense?.isCompound),
    auxiliary: variableAuxiliary ? 'avoir ou être' : isCondensedPronominalVerb(verb) ? 'être' : contextualVerb?.auxiliaire?.trim() || '',
    endingsHelp: endingsHelpByApproach['cif-falc'],
    endingsHelpByApproach,
    contextualBaseHelp: contextualBaseHelpByApproach['cif-falc'],
    contextualBaseHelpByApproach,
    completeAdviceHelp: concealedRequestedFormsHtml(
      buildCompleteConjugationAdviceHtml(question, verb, tense),
      question,
      locale,
    ) + adviceExampleHtml,
    condensedVerbGroupHelp: `<details><summary>${translateUiMessage(locale, 'Groupe du verbe')}</summary>${buildCondensedVerbGroupHtml(verb, {
      mode: question.mode || tense?.mode?.name,
      tense: question.temps || tense?.name,
      subject: question.pronom || question.saisiePrefixe,
      pastSimpleReference,
    }, locale)}</details>`,
    condensedTenseRuleHelp: buildCondensedTenseRuleHtml(question.mode || tense?.mode?.name, question.temps || tense?.name, contextualVerb, locale, question.pronom, pastSimpleReference)
      + (variableAuxiliary ? `<p>${escapedCoachText(VARIABLE_AUXILIARY_EXPLANATION)}</p>` : '') + orthographyNote,
    nearFutureHelp: buildNearFutureCoachHelpHtml(verb, locale),
    nearFutureAllerHelp: buildNearFutureAllerHelpHtml(locale),
    passiveVoiceHelp,
    passiveVoiceAdviceHelp,
    passiveVoiceCondensedHelp,
    passiveVoiceMethodHelp,
    passiveVoiceMethodAdviceHelp,
    pronominalHelp: buildPronominalCoachHelpHtml(question, verb),
    contextualBaseTitle: buildContextualBaseTitle(infinitive, verb?.typeHInitial),
    referenceFormHelp,
    nousFormHelp: referenceFormHelp,
    conjugationBase: decomposition ? `${decomposition.base}-` : '',
    conjugationEnding: decomposition ? `-${decomposition.ending}` : '',
    referenceMode: question.radicalReference?.referenceMode || '',
    referenceTense: question.radicalReference?.referenceTense || '',
    referenceSubject: question.radicalReference?.referenceSubject || '',
    referenceForm: question.radicalReference?.form || '',
    referenceRadical: question.radicalReference?.kind !== 'memorized-form' && question.radicalReference?.radical ? `${question.radicalReference.radical}-` : '',
    removedEnding: question.radicalReference?.removableEnding ? `-${question.radicalReference.removableEnding}` : '',
  }
}
