import type { ExerciseQuestion, LearnerErrorDetail } from '../types/conjugation'
import {
  findConjugationConfusions,
  findImpossibleSingularEnding,
  findConjugationSpacingIssue,
  isFutureSimpleInsteadOfNearFuture,
  normalizeAnswer,
  validateAnswer,
  validateConjugationAnswer,
} from './answer'
import { auxiliaryLemmaForForm, diagnoseCoachAgreement, diagnoseCoachAnswer } from './coach-feedback'
import type { AppLocale } from '../i18n/locales'
import { localizedLearnerErrorMessage, localizedLearnerErrorText } from '../i18n/learner-errors'
import { withSwissObjectAliases } from './object-terminology'
import { subjectPronounIssue, subjectPronounFeedback } from './subject-pronoun-feedback'
import { findConjugationElisionIssue } from './conjugation-orthography'
import { localizedOrthographyIssueMessage } from '../i18n/learner-errors'

export type LearnerErrorConfidence = 'high' | 'medium' | 'low'

export const LEARNER_ERROR_TAXONOMY = [
  { code: 'task.wrong_mode', domain: 'Consigne', label: 'Confondre les modes (Indicatif, Subjonctif, ...)', advice: 'Compare le mode demandé avec la forme que tu as utilisée.' },
  { code: 'task.wrong_tense', domain: 'Consigne', label: 'Confondre les temps (imparfait, futur, ...)', advice: 'Repère le temps demandé avant de construire la forme.' },
  { code: 'task.future_simple_for_near_future', domain: 'Consigne', label: 'Futur simple à la place du futur proche', advice: 'Le futur proche se construit avec aller au présent suivi de l’infinitif.' },
  { code: 'person.other_form', domain: 'Personne', label: 'confondre les pronoms (je, tu, ils...)', advice: 'Relis le pronom et cherche la terminaison qui lui correspond.' },
  { code: 'person.impossible_ending', domain: 'Personne', label: 'Terminaison impossible pour cette personne', advice: 'Avec je ou tu, pas de -t ou -d ; avec il, elle ou iel, pas de -s ou -x.' },
  { code: 'compound.auxiliary', domain: 'Temps composé', label: 'Auxiliaire incorrect', advice: 'Apprends par coeur les verbes être et avoir à tous les temps' },
  { code: 'compound.participle_form', domain: 'Temps composé', label: 'Forme incorrecte après l’auxiliaire', advice: 'Après l’auxiliaire, emploie le participe passé et non une forme conjuguée.' },
  { code: 'agreement.subject', domain: 'Accord', label: 'Accord du participe avec le sujet', advice: 'Avec être, vérifie le genre et le nombre du sujet.' },
  { code: 'agreement.cod_before', domain: 'Accord', label: 'Accord avec un COD placé avant', advice: 'Avec avoir, le participe s’accorde avec le COD lorsque celui-ci est placé avant.' },
  { code: 'agreement.cod_after', domain: 'Accord', label: 'Accord indu avec un COD placé après', advice: 'Un COD placé après le participe ne commande pas son accord.' },
  { code: 'agreement.coi', domain: 'Accord', label: 'Accord indu avec un COI', advice: 'Un COI ne commande jamais l’accord du participe passé avec avoir.' },
  { code: 'agreement.avoir_unwarranted', domain: 'Accord', label: 'Accord indu avec avoir', advice: 'Sans COD placé avant, le participe passé employé avec avoir reste invariable.' },
  { code: 'morphology.ending', domain: 'Construction', label: 'Terminaison incorrecte', advice: 'Apprends par coeur les terminaisons du temps demandé' },
  { code: 'orthography.copied_complement', domain: 'Orthographe', label: 'Faute de recopie du complément', advice: 'Recopie précisément le COD ou le COI donné dans la phrase.' },
  { code: 'orthography.accent', domain: 'Orthographe', label: 'Accent incorrect ou manquant', advice: 'Observe précisément les accents de la forme attendue.' },
  { code: 'orthography.punctuation', domain: 'Orthographe', label: 'Ponctuation ou signe incorrect', advice: 'Vérifie les apostrophes, les traits d’union et la ponctuation utile.' },
  { code: 'input.close_form', domain: 'Saisie', label: 'Forme proche de la réponse', advice: 'Compare lettre par lettre ta réponse avec la correction.' },
  { code: 'unknown', domain: 'Autre', label: 'Erreur non encore classée', advice: 'Relis la correction et compare la construction complète.' },
] as const

export type LearnerErrorTypeCode = typeof LEARNER_ERROR_TAXONOMY[number]['code']

export interface LearnerErrorTag {
  code: LearnerErrorTypeCode
  confidence: LearnerErrorConfidence
  primary: boolean
  evidence?: Record<string, string>
}

export const LEARNER_ERROR_DETECTOR_VERSION = '1.5.1'

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function expectedUsesEtre(question: ExerciseQuestion) {
  if (question.voice === 'passive') return true
  return question.reponses.some(answer => (
    normalizeAnswer(answer, { ignoreWhitespace: false })
      .match(/\p{L}+/gu)
      ?.some(word => auxiliaryLemmaForForm(word) === 'être')
  ))
}

function tag(
  code: LearnerErrorTypeCode,
  confidence: LearnerErrorConfidence,
  evidence?: Record<string, string>,
): Omit<LearnerErrorTag, 'primary'> {
  return { code, confidence, ...(evidence && Object.keys(evidence).length ? { evidence } : {}) }
}

function uniqueTags(tags: Array<Omit<LearnerErrorTag, 'primary'>>) {
  const seen = new Set<LearnerErrorTypeCode>()
  return tags
    .filter((candidate) => {
      if (seen.has(candidate.code)) return false
      seen.add(candidate.code)
      return true
    })
    .map((candidate, index) => ({ ...candidate, primary: index === 0 }))
}

function otherPersonTag(answer: string, question: ExerciseQuestion) {
  const currentPersonId = Number(question.personId)
  const match = question.radicalReference?.paradigmForms?.find(candidate =>
    Number(candidate.personId) !== currentPersonId
    && validateAnswer(answer, [candidate.form]).isCorrect,
  )
  return match
    ? tag('person.other_form', 'high', {
        expectedPerson: text(question.pronom || question.saisiePrefixe),
        detectedPerson: text(match.subject),
        detectedForm: text(match.form),
      })
    : null
}

function pluralPersonEndingTag(answer: string, question: ExerciseQuestion) {
  // Ce raccourci ne prouve une confusion nous/ils qu'au futur simple.
  if (question.isCompound || question.mode !== 'indicatif'
    || !['futur', 'futur simple'].includes(question.temps || '')
    || ![7, 9].includes(Number(question.personId))) return null
  const verb = (value: string) => {
    const tokens = normalizeAnswer(value, { ignoreWhitespace: false }).match(/\p{L}+/gu) || []
    const prefixes = new Set(['que', 'qu', 'je', 'j', 'tu', 'il', 'elle', 'iel', 'on', 'nous', 'vous', 'ils', 'elles', 'iels', 'me', 'm', 'te', 't', 'se', 's', 'ne', 'n', 'le', 'la', 'les', 'l', 'lui', 'leur', 'y', 'en'])
    let index = 0
    while (prefixes.has(tokens[index] || '')) index += 1
    return tokens[index] || ''
  }
  const learnerWord = verb(answer)
  const expectedWord = verb(question.reponses[0] || '')
  if (!learnerWord || learnerWord.slice(0, -3) !== expectedWord.slice(0, -3)) return null
  if (learnerWord.endsWith('ont') && expectedWord.endsWith('ons')) {
    return tag('person.other_form', 'high', {
      detectedPerson: 'ils/elles',
      expectedPerson: 'nous',
      detectedEnding: '-ont',
      expectedEnding: '-ons',
    })
  }
  if (learnerWord.endsWith('ons') && expectedWord.endsWith('ont')) {
    return tag('person.other_form', 'high', {
      detectedPerson: 'nous',
      expectedPerson: 'ils/elles',
      detectedEnding: '-ons',
      expectedEnding: '-ont',
    })
  }
  return null
}

function copiedWords(value: unknown) {
  if (typeof value !== 'string') return []
  return normalizeAnswer(value, { ignoreWhitespace: false })
    .match(/\p{L}+(?:'\p{L}+)?/gu) || []
}

function editDistance(left: string, right: string) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index)
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    const current = [leftIndex]
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      current[rightIndex] = Math.min(
        current[rightIndex - 1]! + 1,
        previous[rightIndex]! + 1,
        previous[rightIndex - 1]! + (left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1),
      )
    }
    previous.splice(0, previous.length, ...current)
  }
  return previous[right.length]!
}

function copiedComplementTag(
  answer: string,
  question: ExerciseQuestion,
): Omit<LearnerErrorTag, 'primary'> | null {
  if (question.complementPosition !== 'after'
    || !question.complement
    || (question.complementFunction !== 'cod' && question.complementFunction !== 'coi')) {
    return null
  }
  const expectedComplementWords = copiedWords(question.complement)
  const answerWords = copiedWords(answer)
  if (!expectedComplementWords.length || answerWords.length <= expectedComplementWords.length) return null
  const expectedComplement = expectedComplementWords.join(' ')
  for (const expectedAnswer of question.reponses) {
    const expectedWords = copiedWords(expectedAnswer)
    if (expectedWords.length <= expectedComplementWords.length) continue
    const expectedSuffix = expectedWords.slice(-expectedComplementWords.length).join(' ')
    if (expectedSuffix !== expectedComplement) continue
    const learnerComplement = answerWords.slice(-expectedComplementWords.length).join(' ')
    if (learnerComplement === expectedComplement) continue
    const distance = editDistance(learnerComplement, expectedComplement)
    const maximumDistance = Math.min(3, Math.max(1, Math.floor(expectedComplement.length * .18)))
    if (distance > maximumDistance) continue
    return tag('orthography.copied_complement', 'high', {
      complementFunction: question.complementFunction.toUpperCase(),
      learnerComplement,
      expectedComplement: question.complement,
    })
  }
  return null
}

function agreementTag(
  diagnostic: ReturnType<typeof diagnoseCoachAgreement>,
): Omit<LearnerErrorTag, 'primary'> | null {
  if (!diagnostic) return null
  const agreementCode: LearnerErrorTypeCode = diagnostic.agreementSource === 'cod-before'
    ? 'agreement.cod_before'
    : diagnostic.agreementSource === 'cod-after'
      ? 'agreement.cod_after'
      : diagnostic.agreementSource === 'coi'
        ? 'agreement.coi'
        : diagnostic.agreementSource === 'avoir'
          ? 'agreement.avoir_unwarranted'
          : 'agreement.subject'
  return tag(agreementCode, 'high', {
    features: text(diagnostic.agreementFeatures),
  })
}

export function diagnoseLearnerError(
  answer: string,
  question: ExerciseQuestion,
): LearnerErrorTag[] {
  if (!question.exerciseKind || question.exerciseKind === 'conjugation') {
    if (validateConjugationAnswer(answer, question).isCorrect) return []
    const elision = findConjugationElisionIssue(answer, question)
    if (elision) return uniqueTags([tag('orthography.punctuation', 'high', { ...elision, orthographyIssueKind: 'elision' })])
    const spacing = findConjugationSpacingIssue(answer, question)
    if (spacing) return uniqueTags([tag('orthography.punctuation', 'high', { ...spacing, orthographyIssueKind: 'word-spacing' })])
  }
  if (validateAnswer(answer, question.reponses).isCorrect) return []

  const subjectIssue = subjectPronounIssue(answer, question)
  if (subjectIssue) return uniqueTags([tag('person.other_form', 'high', {
    expectedPerson: subjectIssue.expected, detectedPerson: subjectIssue.learner, subjectIssueKind: subjectIssue.kind,
  })])

  const independentAgreement = agreementTag(diagnoseCoachAgreement(answer, question))
  const copiedComplement = copiedComplementTag(answer, question)
  const withDetectedContext = (primary: Omit<LearnerErrorTag, 'primary'>) => {
    const genericFormDifference = primary.code === 'morphology.ending'
      || primary.code === 'input.close_form'
    return uniqueTags([
      ...(copiedComplement && copiedComplement.code !== primary.code ? [copiedComplement] : []),
      ...(!copiedComplement || !genericFormDifference ? [primary] : []),
      ...(independentAgreement ? [independentAgreement] : []),
    ])
  }

  if (isFutureSimpleInsteadOfNearFuture(answer, question)) {
    return withDetectedContext(tag('task.future_simple_for_near_future', 'high'))
  }

  const confusions = findConjugationConfusions(answer, question)
  if (confusions.length) {
    const source = confusions[0]!
    const tags: Array<Omit<LearnerErrorTag, 'primary'>> = []
    if (normalizeAnswer(source.mode) !== normalizeAnswer(question.mode || '')) {
      tags.push(tag('task.wrong_mode', 'high', {
        detectedMode: source.mode,
        expectedMode: text(question.mode),
      }))
    }
    if (normalizeAnswer(source.tense) !== normalizeAnswer(question.temps || '')) {
      tags.push(tag('task.wrong_tense', 'high', {
        detectedTense: source.tense,
        expectedTense: text(question.temps),
      }))
    }
    if (copiedComplement) tags.unshift(copiedComplement)
    if (independentAgreement) tags.push(independentAgreement)
    if (tags.length) return uniqueTags(tags)
  }

  const personConfusion = otherPersonTag(answer, question)
  if (personConfusion) return withDetectedContext(personConfusion)

  const pluralEndingConfusion = pluralPersonEndingTag(answer, question)
  if (pluralEndingConfusion) return withDetectedContext(pluralEndingConfusion)

  const impossibleEnding = findImpossibleSingularEnding(answer, question)
  if (impossibleEnding) {
    return withDetectedContext(tag('person.impossible_ending', 'high', {
      ending: impossibleEnding.ending,
      target: impossibleEnding.target,
      personGroup: impossibleEnding.personGroup,
    }))
  }

  const diagnostic = diagnoseCoachAnswer(answer, question, false)
  if (diagnostic.errorKind === 'accent') {
    return withDetectedContext(tag('orthography.accent', 'high'))
  }
  if (diagnostic.errorKind === 'punctuation') {
    return withDetectedContext(tag('orthography.punctuation', 'high'))
  }
  if (diagnostic.errorKind === 'auxiliary') {
    return withDetectedContext(tag('compound.auxiliary', 'high', {
      learnerAuxiliary: text(diagnostic.learnerAuxiliary),
      expectedAuxiliary: text(diagnostic.expectedAuxiliary),
      expectedAnswer: text(diagnostic.expectedAnswer),
    }))
  }
  if (diagnostic.errorKind === 'compound-participle') {
    return withDetectedContext(tag('compound.participle_form', 'high', {
      auxiliary: text(diagnostic.expectedAuxiliary),
      learnerForm: text(diagnostic.learnerFormAfterAuxiliary),
      expectedParticiple: text(diagnostic.expectedParticiple),
    }))
  }
  if (diagnostic.errorKind === 'agreement') {
    const detectedAgreement = agreementTag(diagnostic)
    if (detectedAgreement) {
      return withDetectedContext(detectedAgreement)
    }
  }
  if (diagnostic.errorKind === 'ending') {
    return withDetectedContext(tag('morphology.ending', 'high', {
      learnerEnding: text(diagnostic.learnerEnding),
      expectedEnding: text(diagnostic.expectedEnding),
    }))
  }
  if (diagnostic.errorKind === 'close-form') {
    return withDetectedContext(tag('input.close_form', 'medium'))
  }
  if (copiedComplement) {
    return uniqueTags([
      copiedComplement,
      ...(independentAgreement ? [independentAgreement] : []),
    ])
  }
  return withDetectedContext(tag('unknown', 'low'))
}

export function learnerErrorLabels(
  answer: string,
  question: ExerciseQuestion,
): string[] {
  return learnerErrorDetails(answer, question).map(detail => withSwissObjectAliases(detail.label))
}

function missingLetterDetail(answer: string, question: ExerciseQuestion) {
  const words = (value: string) => normalizeAnswer(value, { ignoreWhitespace: false }).match(/\p{L}+/gu) || []
  const learner = words(answer)
  for (const candidate of question.reponses) {
    const expected = words(candidate)
    if (learner.length !== expected.length) continue
    const differences = expected.flatMap((word, index) => word === learner[index] ? [] : [{ expected: word, learner: learner[index]! }])
    if (differences.length !== 1) continue
    const difference = differences[0]!
    if (difference.expected.length !== difference.learner.length + 1) continue
    for (let index = 0; index < difference.expected.length; index += 1) {
      if (difference.expected.slice(0, index) + difference.expected.slice(index + 1) === difference.learner) {
        return { learnerValue: difference.learner, expectedValue: difference.expected, missingLetter: difference.expected[index]! }
      }
    }
  }
  return null
}

export function learnerErrorDetails(
  answer: string,
  question: ExerciseQuestion,
): LearnerErrorDetail[] {
  const labels = new Map(LEARNER_ERROR_TAXONOMY.map(item => [item.code, item.label]))
  return diagnoseLearnerError(answer, question)
    .flatMap((item): LearnerErrorDetail[] => {
      // Conserve le type « unknown » pour les statistiques techniques, mais
      // n'affiche pas à l'élève un diagnostic qui n'apporte aucune aide précise.
      if (item.code === 'unknown') return []
      const label = labels.get(item.code)
      if (!label) return []
      if (item.code === 'orthography.punctuation'
        && (item.evidence?.orthographyIssueKind === 'elision' || item.evidence?.orthographyIssueKind === 'word-spacing')) {
        return [{
          code: item.code, label,
          orthographyIssueKind: item.evidence.orthographyIssueKind,
          message: localizedOrthographyIssueMessage(item.evidence.orthographyIssueKind, 'fr'),
          learnerValue: item.evidence.learnerValue,
          expectedValue: item.evidence.expectedValue,
        }]
      }
      if (item.code === 'person.other_form'
        && item.evidence?.detectedPerson
        && item.evidence?.expectedPerson) {
        return [{
          code: item.code,
          label,
          message: item.evidence.subjectIssueKind
            ? subjectPronounFeedback({ kind: item.evidence.subjectIssueKind as 'typo' | 'mismatch', learner: item.evidence.detectedPerson, expected: item.evidence.expectedPerson })
            : `Tu as confondu la personne. Tu as conjugué avec « ${item.evidence.detectedPerson} », alors que c’était « ${item.evidence.expectedPerson} ».`,
          learnerValue: item.evidence.detectedPerson,
          expectedValue: item.evidence.expectedPerson,
          ...(item.evidence.subjectIssueKind ? { subjectIssueKind: item.evidence.subjectIssueKind as 'typo' | 'mismatch' } : {}),
        }]
      }
      if (item.code === 'morphology.ending') {
        return [{
          code: item.code,
          label,
          message: 'La terminaison est fausse.',
          ...(item.evidence?.learnerEnding ? { learnerValue: `-${item.evidence.learnerEnding}` } : {}),
          ...(item.evidence?.expectedEnding ? { expectedValue: `-${item.evidence.expectedEnding}` } : {}),
        }]
      }
      if (item.code === 'input.close_form') {
        const missing = missingLetterDetail(answer, question)
        if (missing) return [{
          code: item.code, label, ...missing,
          message: `Il manque un ${missing.missingLetter} : ${missing.expectedValue}.`,
        }]
      }
      const evidence = item.evidence || {}
      const message = (() => {
        if (item.code === 'task.wrong_mode') {
          return evidence.detectedMode && evidence.expectedMode
            ? `Tu as utilisé le mode « ${evidence.detectedMode} », alors que le mode « ${evidence.expectedMode} » était demandé.`
            : 'Tu as utilisé un autre mode que celui qui était demandé.'
        }
        if (item.code === 'task.wrong_tense') {
          return evidence.detectedTense && evidence.expectedTense
            ? `Tu as utilisé le temps « ${evidence.detectedTense} », alors que le temps « ${evidence.expectedTense} » était demandé.`
            : 'Tu as utilisé un autre temps que celui qui était demandé.'
        }
        if (item.code === 'task.future_simple_for_near_future') {
          return 'Tu as employé le futur simple, alors qu’il fallait construire le futur proche avec « aller » suivi de l’infinitif.'
        }
        if (item.code === 'person.impossible_ending') {
          if (evidence.ending && evidence.target) {
            const subject = evidence.personGroup === 'first-or-second-singular'
              ? '« je » ou « tu »'
              : evidence.personGroup === 'third-singular'
                ? '« il », « elle » ou « iel »'
                : 'cette personne'
            const conjugatedPart = evidence.target === 'auxiliary' ? 'l’auxiliaire' : 'le verbe'
            return `Avec ${subject}, ${conjugatedPart} ne peut pas se terminer par « -${evidence.ending} ».`
          }
          return 'La terminaison utilisée n’est pas possible avec cette personne.'
        }
        if (item.code === 'compound.auxiliary') {
          const infinitive = text(question.infinitif)
          const expectedAuxiliary = evidence.expectedAuxiliary?.split(/\s+/u)[0] || ''
          const lemma = auxiliaryLemmaForForm(expectedAuxiliary)
          if (infinitive && question.temps && lemma && evidence.expectedAnswer) {
            const context = question.mode && question.mode !== 'indicatif' ? ` (${question.mode})` : ''
            const voice = question.voice === 'passive' ? 'passive' : 'active'
            const construction = `Au ${question.temps}${context}, à la voix ${voice}, « ${infinitive} » se construit avec l’auxiliaire « ${voice === 'passive' ? 'être' : lemma} » : « ${evidence.expectedAnswer} ».`
            if (voice === 'active' && lemma === 'avoir' && question.agreementReminder?.kind !== 'cod-before') {
              return `${construction} Avec avoir, sans COD placé avant, le participe passé reste invariable.`
            }
            return construction
          }
          return evidence.learnerAuxiliary && evidence.expectedAuxiliary
            ? `Tu as utilisé l’auxiliaire « ${evidence.learnerAuxiliary} », alors qu’il fallait « ${evidence.expectedAuxiliary} ».`
            : 'Tu n’as pas utilisé le bon auxiliaire pour construire ce temps composé.'
        }
        if (item.code === 'compound.participle_form') {
          return evidence.auxiliary && evidence.learnerForm && evidence.expectedParticiple
            ? `Après l’auxiliaire « ${evidence.auxiliary} », il fallait employer le participe passé « ${evidence.expectedParticiple} », et non « ${evidence.learnerForm} ».`
            : 'Vérifie la forme du participe passé après l’auxiliaire.'
        }
        if (item.code === 'agreement.subject') {
          return 'Le participe passé n’était pas correctement accordé avec le sujet.'
        }
        if (item.code === 'agreement.cod_before') {
          return 'Le participe passé devait s’accorder avec le complément d’objet direct placé avant.'
        }
        if (item.code === 'agreement.cod_after') {
          return 'Tu as accordé le participe passé avec un complément placé après, alors qu’il devait rester invariable.'
        }
        if (item.code === 'agreement.coi') {
          return 'Tu as accordé le participe passé avec un complément indirect, qui ne commande jamais cet accord.'
        }
        if (item.code === 'agreement.avoir_unwarranted') {
          return 'Tu as accordé le participe passé employé avec « avoir », alors qu’aucun complément placé avant ne demandait cet accord.'
        }
        if (item.code === 'orthography.accent') {
          return 'La forme était correcte dans sa construction, mais un accent était incorrect ou manquant.'
        }
        if (item.code === 'orthography.copied_complement') {
          return evidence.complementFunction && evidence.learnerComplement && evidence.expectedComplement
            ? `Tu as fait une faute d’orthographe en recopiant le ${evidence.complementFunction} : « ${evidence.learnerComplement} » au lieu de « ${evidence.expectedComplement} ».`
            : 'Tu as fait une faute d’orthographe en recopiant le complément donné dans la phrase.'
        }
        if (item.code === 'orthography.punctuation') {
          return 'La forme était correcte, mais un signe comme une apostrophe ou un trait d’union était incorrect ou manquant.'
        }
        if (item.code === 'input.close_form') {
          return 'Ta réponse était proche de la bonne forme, mais elle contenait encore une différence orthographique.'
        }
        return label
      })()
      return [{ code: item.code, label, message }]
    })
}

export function mergeLearnerErrorDetails(...groups: LearnerErrorDetail[][]): LearnerErrorDetail[] {
  const details = new Map<string, LearnerErrorDetail>()
  for (const detail of groups.flat()) {
    if (!details.has(detail.code)) details.set(detail.code, detail)
  }
  return [...details.values()]
}

/** Les profils sans correction conservent un conseil utile sans dévoiler la forme attendue. */
export function concealLearnerErrorDetail(detail: LearnerErrorDetail): LearnerErrorDetail {
  // Le pronom demandé est déjà dans la consigne ; conserver le sous-type évite une fausse accusation.
  if (detail.subjectIssueKind) return { ...detail }
  const message = detail.code === 'compound.auxiliary'
    ? 'L’auxiliaire choisi ne convient pas pour construire ce temps composé.'
    : detail.code === 'compound.participle_form'
      ? 'Vérifie la forme du participe passé après l’auxiliaire.'
      : detail.missingLetter
        ? 'Ta réponse était proche de la bonne forme, mais elle contenait encore une différence orthographique.'
        : detail.message
  return { ...detail, message, learnerValue: undefined, expectedValue: undefined, missingLetter: undefined }
}

export function learnerErrorDisplayCoverage(details: readonly LearnerErrorDetail[]) {
  const codes = new Set(details.map(detail => detail.code))
  return {
    agreement: [...codes].some(code => code.startsWith('agreement.')),
    auxiliary: codes.has('compound.auxiliary'),
    futureSimpleForNearFuture: codes.has('task.future_simple_for_near_future'),
    conjugationConfusion: codes.has('task.wrong_mode') || codes.has('task.wrong_tense'),
    impossibleEnding: codes.has('person.impossible_ending'),
  }
}

export function learnerErrorDetailText(detail: LearnerErrorDetail, locale: AppLocale = 'fr'): string {
  if (detail.code === 'person.other_form' || detail.missingLetter) return localizedLearnerErrorMessage(detail, locale)
  return localizedLearnerErrorText(detail, locale)
}

export function applicableLearnerErrorTypes(question: ExerciseQuestion): LearnerErrorTypeCode[] {
  const codes: LearnerErrorTypeCode[] = [
    'task.wrong_mode',
    'task.wrong_tense',
    'orthography.accent',
    'orthography.punctuation',
    'input.close_form',
    'unknown',
  ]
  if (question.complement
    && question.complementPosition === 'after'
    && (question.complementFunction === 'cod' || question.complementFunction === 'coi')) {
    codes.push('orthography.copied_complement')
  }
  if (question.futureSimpleAnswers?.length) codes.push('task.future_simple_for_near_future')
  if (question.personId || question.pronom || question.saisiePrefixe) {
    codes.push('person.other_form', 'person.impossible_ending', 'morphology.ending')
  }
  if (question.isCompound) {
    codes.push(
      'compound.auxiliary',
      'compound.participle_form',
      expectedUsesEtre(question) ? 'agreement.subject' : 'agreement.avoir_unwarranted',
    )
  }
  if (question.agreementReminder?.kind === 'cod-before') codes.push('agreement.cod_before')
  if (question.agreementReminder?.kind === 'cod-after') codes.push('agreement.cod_after')
  if (question.agreementReminder?.kind === 'coi') codes.push('agreement.coi')
  return [...new Set(codes)]
}
