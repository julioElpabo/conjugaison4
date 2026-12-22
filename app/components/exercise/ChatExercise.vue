<script setup lang="ts">
import { questionExerciseKind } from '~~/shared/utils/exercise-kinds'
import InfinitiveCoachHelp from '../coach/InfinitiveCoachHelp.vue'
import { INFINITIVE_AMBIGUITY_NOTICE, infinitiveIdentificationFeedback } from '~~/shared/utils/infinitive-identification'
import { subjunctiveIdentificationExample } from '~~/shared/utils/identification-ambiguity'
import type { Component, ShallowRef } from 'vue'
const { interfaceLocale, ui, uiLabel } = useLanguagePreferences()
import { faArrowUpFromBracket, faBullhorn, faPrint, faSpinner, faStop, faVolume } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { AUDIO_READING_ENABLED } from '~~/shared/config/feature-flags'
import type { ConjugationTense, ExerciseAttempt, ExerciseKind, ExerciseQuestion, LearnerErrorDetail, LearnerExerciseTrackingContext, LearningSupportMode, Verb } from '~~/shared/types/conjugation'
import type { CoachEvent, CoachMedia, CoachMessageContext, CoachProfile } from '~~/shared/types/coach'
import type { AnswerComparison } from '~~/shared/utils/answer-difference'
import LearnerErrorFeedback from '~/components/exercise/LearnerErrorFeedback.vue'
import ShareExerciseSummaryDialog from '~/components/exercise/ShareExerciseSummaryDialog.vue'
import VerbConsultationModal from '~/components/exercise/VerbConsultationModal.vue'
import {
  conjugationAnswerPlaceholder,
  conjugationRequiresSubjectPronoun,
  findConjugationConfusions,
  findImpossibleSingularEnding,
  getAlternativeCorrections,
  impossibleSingularEndingReminderMessage,
  isFutureSimpleInsteadOfNearFuture,
  providedSubjunctiveInputPrefix,
  validateAnswer,
  validateConjugationAnswer,
} from '~~/shared/utils/answer'
import { buildAnswerComparison } from '~~/shared/utils/answer-difference'
import { coachMediaCooldownKey, coachMediaRule, createCoachDialogueState, createVariedCoachReaction } from '~~/shared/utils/coach-dialogue'
import {
  answerTurnPlan,
  CHAT_BUBBLE_DELAY_MS,
  CHAT_CORRECT_DELAY_MS,
  CHAT_INCORRECT_DELAY_MS,
  COACH_STREAK_LENGTH,
  chatMessageHasVisibleContent,
  chatReactionAllowsMedia,
  coachReactionText,
  nextConsecutiveCorrectCount,
  softenIncorrectCoachText,
} from '~~/shared/utils/coach-conversation'
import { diagnoseCoachAgreement, diagnoseCoachAnswer } from '~~/shared/utils/coach-feedback'
import { subjectPronounIssue, subjectPronounFeedback } from '~~/shared/utils/subject-pronoun-feedback'
import { conjugationInputGuidance } from '~~/shared/utils/conjugation-input-guidance'
import { preventSubmitWhileComposing } from '~~/shared/utils/exercise-input'
import { coachHelpProgressionNotice } from '~~/shared/utils/coach-help-progression'
import { allophoneAdviceHelpBlocks, conjugationOpeningReminder, identificationHelpTitle, identificationTenseHelpBlock } from '~~/shared/utils/coach-learning-guidance'
import {
  concealLearnerErrorDetail,
  learnerErrorDetailText,
  learnerErrorDisplayCoverage,
  learnerErrorDetails,
  mergeLearnerErrorDetails,
} from '~~/shared/utils/learner-error-diagnostics'
import { coachQuestionBubbles } from '~~/shared/utils/coach-question'
import { buildTargetedConjugationHelp, isHelpCommand } from '~~/shared/utils/conjugation-help'
import { coachHelpQuestionVariables, literaryIdentificationCoachHelpBlocks, localizedCoachVerbDefinition, visibleCoachHelpBlocks } from '~~/shared/utils/coach-help'
import { coachHelpProfile } from '~~/shared/data/coach-help-profiles'
import { CHAT_HELP_REMINDER_DELAY_MS, CHAT_HELP_REMINDER_INCORRECT_COUNT, nextConsecutiveIncorrectCount } from '~~/shared/utils/coach-help-reminder'
import { sanitizeCoachHtml } from '~~/shared/utils/safe-html'
import { withSentenceTerminalMark } from '~~/shared/utils/sentence-punctuation'
import { areOnlyIndicativeTenses, withoutIndicativeMode } from '~~/shared/utils/chat-mode-display'
import { shouldFollowChatAfterLearnerMessage, shouldFollowChatAfterUserScroll } from '~~/shared/utils/chat-scroll-follow'
import { identificationFormParts, type IdentificationFormParts } from '~~/shared/utils/identification-form'
import { isNearFutureTense } from '~~/shared/utils/near-future'


const props = defineProps<{
  questions: ExerciseQuestion[]
  exerciseKind?: ExerciseKind
  coach: CoachProfile
  verbs: Verb[]
  helpVerbs?: Verb[]
  tenses: ConjugationTense[]
  identificationTenses?: ConjugationTense[]
  regenerateQuestions: () => Promise<void>
  tourDemo?: boolean
  trackingContext?: LearnerExerciseTrackingContext
  learningSupportMode?: LearningSupportMode
  requireSuccess?: boolean
  canSaveChallenge?: boolean
  analyticsMetadata?: Record<string, string | number | boolean>
}>()
const audioReadingEnabled = AUDIO_READING_ENABLED
const usesCifFleSupport = computed(() => (
  props.learningSupportMode === 'cif-fle'
  || props.trackingContext?.challenge.learningSupportMode === 'cif-fle'
))
const coachMessageAudioEnabled = computed(() => usesCifFleSupport.value)
const restartCoachMessage = computed<ChatMessage>(() => ({
  id: -1,
  author: 'coach',
  text: ui('Tu veux refaire ce défi ?'),
}))

const emit = defineEmits<{ close: [], changeCoach: [coach: CoachProfile], saveChallenge: [] }>()
const { track } = useSiteAnalytics()
const { recordAttempt, recordQuestionPlan } = useLearnerProgress()
const exerciseAnalyticsMetadata = computed(() => ({
  ...props.analyticsMetadata,
  presentation: 'chat',
  exerciseKind: props.exerciseKind || props.trackingContext?.challenge.exerciseKind || 'conjugation',
  coach: props.coach.id,
}))

function changeCoachFromHelp(coach: CoachProfile) {
  track('coach_selected', { coach: coach.id, previousCoach: props.coach.id, source: 'help_recommendation' })
  emit('changeCoach', coach)
}
const activeExerciseKind = computed(() => questionExerciseKind(currentQuestion.value, props.exerciseKind || props.trackingContext?.challenge.exerciseKind))
const isInfinitiveIdentificationExercise = computed(() => activeExerciseKind.value === 'infinitive-identification')
const helpIsInfinitive = computed(() => questionExerciseKind(helpQuestion.value, props.exerciseKind || props.trackingContext?.challenge.exerciseKind) === 'infinitive-identification')
const isModeIdentificationExercise = computed(() => activeExerciseKind.value === 'mode-identification')
const isIdentificationExercise = computed(() => (
  activeExerciseKind.value === 'tense-identification' || isModeIdentificationExercise.value || isInfinitiveIdentificationExercise.value
))
const isSmallScreen = ref(false)
const modeAnswerChoices = computed(() => [
  { value: 'indicatif', label: ui('Indicatif') },
  { value: 'impératif', label: ui('Impératif') },
  { value: 'subjonctif', label: ui('Subjonctif') },
  { value: 'conditionnel', label: ui('Conditionnel') },
  { value: 'infinitif', label: ui('Infinitif') },
])
const chatAnswerPlaceholder = computed(() => isInfinitiveIdentificationExercise.value
  ? ui('Écris l’infinitif')
  : isSmallScreen.value
  ? ui('Écris ta réponse')
  : isModeIdentificationExercise.value
    ? ui('Écris ta réponse ou clique directement sur le mode correct')
    : activeExerciseKind.value === 'tense-identification'
      ? ui('Écris ta réponse ou clique directement sur le mode puis sur le temps correct')
      : helpOpen.value
        ? ui('Écris ta réponse…')
        : ui('Écris ta réponse ou « Aide »…'))

function coachColorHue(hexColor: string) {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu.exec(hexColor.trim())
  if (!match) return 195
  const [red, green, blue] = match.slice(1).map(value => Number.parseInt(value!, 16) / 255) as [number, number, number]
  const maximum = Math.max(red, green, blue)
  const minimum = Math.min(red, green, blue)
  const delta = maximum - minimum
  if (delta === 0) return 195
  const hue = maximum === red
    ? ((green - blue) / delta) % 6
    : maximum === green
      ? (blue - red) / delta + 2
      : (red - green) / delta + 4
  return Math.round((hue * 60 + 360) % 360)
}

const coachChatStyle = computed(() => {
  const hue = coachColorHue(props.coach.themeColor)
  return {
    '--coach-color': props.coach.themeColor,
    '--coach-message-bg': `hsl(${hue} 62% 89%)`,
    '--coach-message-border': `hsl(${hue} 50% 76%)`,
    '--coach-message-text': `hsl(${hue} 38% 24%)`,
    '--coach-instruction-accent': `hsl(${hue} 58% 43%)`,
  }
})

interface ChatMessage {
  id: number
  author: 'coach' | 'learner'
  text: string
  tone?: 'success' | 'error'
  media?: CoachMedia
  emphasis?: boolean
  mobileHelpHint?: boolean
  questionIndex?: number
  answerComparison?: AnswerComparison
  errorDetails?: LearnerErrorDetail[]
  literaryCitation?: NonNullable<ExerciseQuestion['literaryCitation']>
  identificationForm?: IdentificationFormParts
  identificationPrompt?: boolean
  instructionPrompt?: boolean
  consultVerbId?: number
  consultVerbLabel?: string
  spokenAnswer?: string
  speechToken?: string
  speechOnly?: boolean
  answerLine?: boolean
}

const currentIndex = ref(0)
const answer = ref('')
const selectedIdentificationMode = ref('')
const attempts = ref<ExerciseAttempt[]>([])
const pendingErrorLabels = ref<string[]>([])
const pendingErrorDetails = ref<LearnerErrorDetail[]>([])
const messages = ref<ChatMessage[]>([])
const visibleMessages = computed(() => messages.value.filter(chatMessageHasVisibleContent))
const waitingForNext = ref(false)
const nextQuestionDelay = ref(CHAT_INCORRECT_DELAY_MS)
const deliveringFeedback = ref(false)
const posingQuestion = ref(false)
const consecutiveCorrectCount = ref(0)
const consecutiveIncorrectCount = ref(0)
const answerHeardBeforeSubmission = ref(false)
const speechSupported = ref(false)
const speakingMessageId = ref<number | null>(null)
const coachAudioLoadingMessageId = ref<number | null>(null)
const coachAudioPlayingMessageId = ref<number | null>(null)
const coachAudioErrorMessageId = ref<number | null>(null)
const finished = ref(false)
const finalSummaryPreparing = ref(false)
const finalSummaryVisible = ref(false)
const regeneratingQuestions = ref(false)
const repeatCurrentQuestion = ref(false)
const restartError = ref('')
const printSummaryOpen = ref(false)
const printSummaryComponent: ShallowRef<Component | null> = shallowRef(null)

watch(printSummaryOpen, async (open) => {
  if (!open || printSummaryComponent.value) return
  printSummaryComponent.value = markRaw((await import('./ExerciseSummaryPrintPreview.vue')).default)
})
const shareSummaryOpen = ref(false)
const closeConfirmationOpen = ref(false)
const consultationVerbId = ref<number | null>(null)
const helpOpen = ref(Boolean(props.tourDemo))
const helpQuestionIndex = ref<number | null>(null)
const failedQuestionIndexes = reactive(new Set<number>())
const revealedQuestionIndexes = reactive(new Set<number>())
const helpConsultationOfferedQuestions = new Set<number>()
const tourDemoReady = ref(!props.tourDemo)
const sequence = ref(0)
const lastMediaQuestion = new Map<CoachEvent, number>()
const allowMotion = ref(true)
const autoFollowThread = ref(true)
const chatSessionId = ref('')
const exerciseRunId = ref('')
const input = useTemplateRef<HTMLInputElement>('chat-answer')
const keepChatButton = useTemplateRef<HTMLButtonElement>('keep-chat-button')
const thread = useTemplateRef<HTMLElement>('chat-thread')
const summary = useTemplateRef<HTMLElement>('chat-summary')
const dialog = useTemplateRef<HTMLElement>('chat-dialogs')
let conversationVersion = 0
let coachQueue: Promise<void> = Promise.resolve()
let lastCoachBubbleAt = 0
let dialogueState = createCoachDialogueState()
let questionScrollFrame: number | null = null
let programmaticScrollTimer: number | null = null
let programmaticThreadScroll = false
let threadTouchY: number | null = null
let helpReminderTimer: number | null = null
let speechSequence = 0
let speechPauseTimer: number | undefined
let coachAudio: HTMLAudioElement | null = null
let coachAudioObjectUrl = ''
let coachAudioAbortController: AbortController | null = null
const CHAT_HELP_OPEN_DELAY_MS = 500
const CHAT_MESSAGES_AFTER_HELP_DELAY_MS = 1000

useDialogFocus(dialog, handleEscapeClose, input)

const currentQuestion = computed(() => props.questions[currentIndex.value])
const currentInputGuidance = computed(() => currentQuestion.value && !isIdentificationExercise.value
  ? conjugationInputGuidance(currentQuestion.value, interfaceLocale.value) : '')
const currentSubjectMustBeTyped = computed(() => Boolean(
  currentQuestion.value && !isIdentificationExercise.value
  && conjugationRequiresSubjectPronoun(currentQuestion.value),
))
const providedAnswerPrefix = computed(() => currentQuestion.value && !isIdentificationExercise.value
  ? providedSubjunctiveInputPrefix(currentQuestion.value)
  : '')
const currentAnswerPlaceholder = computed(() => currentQuestion.value
  ? conjugationAnswerPlaceholder(currentQuestion.value)
  : '')
const questionNumberOffset = computed(() => props.trackingContext?.questionIndexOffset || 0)
const displayedQuestionNumber = computed(() => questionNumberOffset.value + currentIndex.value + 1)
const displayedQuestionCount = computed(() => questionNumberOffset.value
  ? props.trackingContext?.challenge.questionCount || props.questions.length
  : props.questions.length)
const helpQuestion = computed(() => props.questions[helpQuestionIndex.value ?? currentIndex.value])
const helpVerb = computed(() => {
  const question = helpQuestion.value
  if (!question) return undefined
  return props.verbs.find(verb => verb.id === question.verbeId)
    || props.verbs.find(verb => normalizedInfinitive(verb.infinitif) === normalizedInfinitive(question.infinitif))
})
const helpConsultVerbId = computed(() => helpIsInfinitive.value ? undefined : helpQuestion.value?.verbeId ?? helpVerb.value?.id)
const helpConsultVerbLabel = computed(() => helpIsInfinitive.value ? '' : helpQuestion.value?.infinitif || helpVerb.value?.infinitif || '')
const helpTense = computed(() => {
  const question = helpQuestion.value
  if (!question) return undefined
  return props.tenses.find(tense => tense.id === question.tenseId)
    || props.tenses.find(tense => normalizedInfinitive(tense.name) === normalizedInfinitive(question.temps))
})
const usesIdentificationHelp = computed(() => helpQuestion.value?.exerciseKind
  ? helpQuestion.value.exerciseKind !== 'conjugation'
  : questionExerciseKind(helpQuestion.value, props.exerciseKind || props.trackingContext?.challenge.exerciseKind) !== 'conjugation')
const selectedCoachHelpProfile = computed(() => coachHelpProfile(props.coach.helpApproach))
const subjectTypoRetriedIndexes = new Set<number>()
const infinitiveHelpAllowsAnswer = computed(() => usesCifFleSupport.value || selectedCoachHelpProfile.value.revealsAnswers)
function markInfinitiveAnswerRevealed() {
  const index = helpQuestionIndex.value ?? currentIndex.value
  if (index !== currentIndex.value || attempts.value.some(attempt => attempt.question === helpQuestion.value)) return
  answerHeardBeforeSubmission.value = true
  revealedQuestionIndexes.add(index)
  track('feature_selected', { ...exerciseAnalyticsMetadata.value, feature: 'chat.answer-reveal' })
}
const helpAnswersRevealed = computed(() => (
  selectedCoachHelpProfile.value.revealsAnswers
  && failedQuestionIndexes.has(helpQuestionIndex.value ?? currentIndex.value)
))
const helpProgressionDescription = computed(() => selectedCoachHelpProfile.value.revealsAnswers
  ? `<p>${coachHelpProgressionNotice(interfaceLocale.value, helpAnswersRevealed.value)}</p>`
  : '')
const effectiveHelpApproach = computed(() => (
  selectedCoachHelpProfile.value.revealsAnswers && !helpAnswersRevealed.value
    ? 'complete'
    : props.coach.helpApproach
))
const usesAllophoneHelp = computed(() => (
  effectiveHelpApproach.value === 'allophone'
  && !usesIdentificationHelp.value
))
const usesAllophoneAdvice = computed(() => props.coach.helpApproach === 'allophone'
  && !helpAnswersRevealed.value && !usesIdentificationHelp.value
  && !isNearFutureTense({ code: helpQuestion.value?.tenseCode, name: helpQuestion.value?.temps }))
const helpIdentificationIncludesTense = computed(() => questionExerciseKind(helpQuestion.value, props.exerciseKind || props.trackingContext?.challenge.exerciseKind) === 'tense-identification'
  || /mode et le temps/u.test(helpQuestion.value?.instruction || ''))
const identificationTitle = computed(() => helpIdentificationIncludesTense.value
  ? identificationHelpTitle(interfaceLocale.value) : ui('Reconnaître les modes'))
const usesImmediateAnswerAudio = computed(() => (
  helpAnswersRevealed.value
  && (props.coach.helpApproach === 'complete-avec-reponses' || props.coach.helpApproach === 'allophone')
))
const usesDelayedAnswerAudio = computed(() => (
  helpAnswersRevealed.value
  && props.coach.helpApproach === 'tres-condensee'
))
const targetedHelp = computed(() => helpQuestion.value
  ? buildTargetedConjugationHelp(helpQuestion.value, helpVerb.value, helpTense.value, {
      tense: uiLabel(helpQuestion.value.temps || helpTense.value?.name),
      mode: uiLabel(helpQuestion.value.mode || helpTense.value?.mode?.name),
    })
  : null)
const helpBlocks = computed(() => usesIdentificationHelp.value
  ? [...literaryIdentificationCoachHelpBlocks(), ...(helpIdentificationIncludesTense.value ? [identificationTenseHelpBlock(interfaceLocale.value)] : [])]
  : usesAllophoneAdvice.value && helpQuestion.value
    ? allophoneAdviceHelpBlocks(helpQuestion.value, helpVerb.value, helpTense.value, interfaceLocale.value)
    : visibleCoachHelpBlocks(effectiveHelpApproach.value, helpQuestion.value))

function displayedChatAnswer(question: ExerciseQuestion, expectedAnswer: string) {
  return question.complementFunction === 'cod' || question.complementFunction === 'coi'
    ? withSentenceTerminalMark(expectedAnswer, question.mode)
    : expectedAnswer
}

const revealedHelpAnswers = computed(() => helpAnswersRevealed.value
  ? [...new Set(helpQuestion.value?.reponsesPourCorrige
      .map(item => displayedChatAnswer(helpQuestion.value!, item))
      .filter(Boolean) || [])]
  : [])
const correctCount = computed(() => attempts.value.filter(item => item.status === 'correct' && !item.answerWasHeard).length)
const score = computed(() => attempts.value.length
  ? Math.round(correctCount.value / attempts.value.length * 100)
  : 0)
const omitIndicativeMode = computed(() => areOnlyIndicativeTenses(props.tenses))
const attemptSummaries = computed(() => attempts.value.map((attempt, index) => {
  const bubbles = coachQuestionBubbles(attempt.question, {
    omitIndicativeMode: omitIndicativeMode.value,
  })
  const formula = omitIndicativeMode.value ? withoutIndicativeMode(bubbles.formula) : bubbles.formula
  return {
    index: index + 1,
    questionIndex: index,
    status: attempt.status,
    answerWasHeard: attempt.answerWasHeard,
    questionLabel: formula,
    learnerAnswer: attempt.answer,
    expectedAnswer: (attempt.question.reponsesPourCorrige.length
      ? attempt.question.reponsesPourCorrige
      : attempt.question.reponses)
      .map(answer => displayedChatAnswer(attempt.question, answer))
      .join(` ${ui('ou')} `),
    errorLabels: attempt.errorLabels || [],
    errorDetails: attempt.errorDetails || [],
    attemptNumber: attempt.attemptNumber,
    verbId: attempt.question.verbeId,
    verbLabel: attempt.question.infinitif,
    identificationForm: (attempt.question.exerciseKind ? attempt.question.exerciseKind !== 'conjugation' : isIdentificationExercise.value) && attempt.status === 'incorrect'
      ? identificationFormParts(attempt.question)
      : null,
    literaryCitation: attempt.question.literaryCitation,
  }
}))
const hasIncorrectMedia = computed(() => props.coach.assignments.some(assignment => assignment.isActive
  && assignment.eventType === 'incorrect'
  && props.coach.media.some(item => item.id === assignment.mediaId
    && item.isActive
    && item.category === 'encouragement'
    && (item.mediaType === 'animation' || item.mediaType === 'emoji'))))

function normalizedInfinitive(value?: string | null) {
  return (value || '').normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLocaleLowerCase('fr')
}

const femaleVoiceHints = [
  'female', 'amelie', 'audrey', 'aurelie', 'marie', 'julie', 'celine', 'virginie',
  'hortense', 'lea', 'charlotte', 'alice', 'florence', 'sabine',
]
const maleVoiceHints = [
  'male', 'thomas', 'nicolas', 'paul', 'henri', 'daniel', 'jacques', 'louis',
  'felix', 'hugo', 'pierre',
]
// Fige le profil vocal actuellement associé à Gabriel (id 10, slug gabriel-rossi).
const GABRIEL_VOICE_SEED = 1_273_307_114

function coachVoiceSeed() {
  if (props.coach.gender === 'male') return GABRIEL_VOICE_SEED
  return [...`${props.coach.id}:${props.coach.slug}`]
    .reduce((total, character) => ((total * 31) + character.charCodeAt(0)) >>> 0, 0)
}

function selectedCoachVoice() {
  const voices = window.speechSynthesis.getVoices()
  const frenchVoices = voices.filter(voice => voice.lang.toLocaleLowerCase().startsWith('fr-fr'))
  const candidates = frenchVoices.length
    ? frenchVoices
    : voices.filter(voice => voice.lang.toLocaleLowerCase().startsWith('fr'))
  const hints = props.coach.gender === 'female' ? femaleVoiceHints : maleVoiceHints
  const genderVoices = candidates.filter((voice) => {
    const name = normalizedInfinitive(voice.name)
    return hints.some(hint => name.includes(hint))
  })
  const matchingVoices = genderVoices.length ? genderVoices : candidates
  return matchingVoices.length ? matchingVoices[coachVoiceSeed() % matchingVoices.length]! : null
}

function stopSpeech() {
  if (!speechSupported.value) return
  speechSequence += 1
  if (speechPauseTimer !== undefined) {
    window.clearTimeout(speechPauseTimer)
    speechPauseTimer = undefined
  }
  window.speechSynthesis.cancel()
  speakingMessageId.value = null
}

function spokenAnswerParts(text: string) {
  return text.trim().split(/\s+/u).filter(Boolean)
}

function speakCoachAnswer(message: ChatMessage) {
  const spokenText = message.spokenAnswer?.trim()
  if (!speechSupported.value || !spokenText) return
  if (speakingMessageId.value === message.id) {
    stopSpeech()
    return
  }
  stopSpeech()
  if (message.questionIndex === currentIndex.value && !waitingForNext.value && !finished.value) {
    answerHeardBeforeSubmission.value = true
  }
  const activeSequence = speechSequence
  const parts = spokenAnswerParts(spokenText)
  const voice = selectedCoachVoice()
  const seed = coachVoiceSeed()
  const rate = 0.74 + (seed % 3) * 0.02
  const pitchBase = props.coach.gender === 'female' ? 1.04 : 0.92
  const pitch = pitchBase + ((seed % 5) - 2) * 0.025

  const speakPart = (index: number) => {
    if (speechSequence !== activeSequence || speakingMessageId.value !== message.id) return
    const utterance = new SpeechSynthesisUtterance(parts[index]!)
    utterance.lang = 'fr-FR'
    utterance.rate = rate
    utterance.pitch = pitch
    utterance.voice = voice
    utterance.onend = () => {
      if (speechSequence !== activeSequence || speakingMessageId.value !== message.id) return
      if (index >= parts.length - 1) {
        speakingMessageId.value = null
        return
      }
      speechPauseTimer = window.setTimeout(() => {
        speechPauseTimer = undefined
        speakPart(index + 1)
      }, 420)
    }
    utterance.onerror = () => {
      if (speechSequence === activeSequence && speakingMessageId.value === message.id) speakingMessageId.value = null
    }
    window.speechSynthesis.speak(utterance)
  }

  speakingMessageId.value = message.id
  speakPart(0)
}

function coachMessageSpeechText(message: ChatMessage) {
  if (message.errorDetails?.length) {
    return message.errorDetails.map(detail => learnerErrorDetailText(detail, interfaceLocale.value)).join(' ')
  }
  if (message.literaryCitation) {
    const citation = message.literaryCitation
    return `${citation.before}${citation.target}${citation.after}. ${citation.author}, ${citation.work}.`
  }
  if (message.identificationForm) {
    return `${message.identificationForm.before}${message.identificationForm.target}${message.identificationForm.after}`
  }
  if (message.answerComparison) {
    const introduction = message.answerComparison.mode === 'focused'
      ? ui('Regarde où ça change :')
      : ui('Repars de la correction complète :')
    return `${introduction} ${ui('Correction')} : ${message.answerComparison.expectedAnswer}`
  }
  return message.text || message.media?.altText || ''
}

function coachMessageCanBeRead(message: ChatMessage) {
  if (message.author !== 'coach' || message.mobileHelpHint || message.speechOnly) return false
  if (message.answerLine) return Boolean(message.speechToken)
  return Boolean(message.speechToken || coachMessageSpeechText(message).trim())
}

function clearCoachAudio() {
  coachAudio?.pause()
  if (coachAudio) {
    coachAudio.onended = null
    coachAudio.onerror = null
  }
  coachAudio = null
  if (coachAudioObjectUrl) URL.revokeObjectURL(coachAudioObjectUrl)
  coachAudioObjectUrl = ''
  coachAudioPlayingMessageId.value = null
}

function stopCoachAudio() {
  coachAudioAbortController?.abort()
  coachAudioAbortController = null
  coachAudioLoadingMessageId.value = null
  clearCoachAudio()
}

async function toggleCoachMessageAudio(message: ChatMessage) {
  if (!coachMessageAudioEnabled.value || message.author !== 'coach') return
  if (coachAudioPlayingMessageId.value === message.id || coachAudioLoadingMessageId.value === message.id) {
    stopCoachAudio()
    return
  }
  const text = coachMessageSpeechText(message).trim()
  if (!message.speechToken && !text) return

  stopCoachAudio()
  coachAudioErrorMessageId.value = null
  coachAudioLoadingMessageId.value = message.id
  const controller = new AbortController()
  coachAudioAbortController = controller
  try {
    const response = await fetch(message.speechToken ? '/api/speech/classic' : '/api/speech/coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message.speechToken
        ? { token: message.speechToken, coachId: props.coach.id, voiceGender: props.coach.gender }
        : { text, coachId: props.coach.id, voiceGender: props.coach.gender }),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`Lecture audio indisponible (${response.status}).`)
    const blob = await response.blob()
    if (controller.signal.aborted) return
    coachAudioAbortController = null
    coachAudioLoadingMessageId.value = null
    coachAudioObjectUrl = URL.createObjectURL(blob)
    coachAudio = new Audio(coachAudioObjectUrl)
    coachAudioPlayingMessageId.value = message.id
    coachAudio.onended = clearCoachAudio
    coachAudio.onerror = () => {
      coachAudioErrorMessageId.value = message.id
      clearCoachAudio()
    }
    await coachAudio.play()
  } catch (error) {
    if (controller.signal.aborted) return
    coachAudioAbortController = null
    coachAudioLoadingMessageId.value = null
    coachAudioErrorMessageId.value = message.id
    clearCoachAudio()
    console.error('[chat] Lecture du message du coach impossible.', error)
  }
}

function answerLineParts(value: string) {
  return value.split(/(_{2,})/gu).filter(Boolean).map(text => ({
    text,
    isLine: /^_{2,}$/u.test(text),
  }))
}

function openVerbConsultation(id: number) {
  consultationVerbId.value = id
  track('chat_conjugation_opened', exerciseAnalyticsMetadata.value)
}

const helpScrollTracked = ref(false)

function trackHelpScroll() {
  if (helpScrollTracked.value) return
  helpScrollTracked.value = true
  track('help_scrolled', exerciseAnalyticsMetadata.value)
}

function closeVerbConsultation() {
  consultationVerbId.value = null
}

const displayedIdentificationModeChoices = computed(() => modeAnswerChoices.value)
type ChatTenseChoice = ConjugationTense
const selectedModeTenses = computed(() => {
  const tenses = new Map<string, ChatTenseChoice>()
  for (const tense of props.identificationTenses?.length ? props.identificationTenses : props.tenses) {
    if (normalizedInfinitive(tense.mode?.name) !== normalizedInfinitive(selectedIdentificationMode.value)) continue
    const key = normalizedInfinitive(tense.name)
    if (key === 'futur proche') continue
    if (!tenses.has(key)) tenses.set(key, {
      ...tense,
    })
  }
  return [...tenses.values()]
})
const selectedModeTenseRows = computed(() => pairChatTenseChoices(
  selectedIdentificationMode.value,
  selectedModeTenses.value,
))

function pairChatTenseChoices(mode: string, choices: ChatTenseChoice[]) {
  const pairsByMode: Record<string, Array<[string | null, string | null]>> = {
    indicatif: [
      ['present', 'passe compose'],
      ['imparfait', 'plus-que-parfait'],
      ['passe simple', 'passe anterieur'],
      ['futur', 'futur anterieur'],
    ],
    imperatif: [['present', 'passe']],
    subjonctif: [
      ['present', 'passe'],
      ['imparfait', 'plus-que-parfait'],
    ],
    conditionnel: [
      ['present', 'passe 1'],
      [null, 'passe 2'],
    ],
  }
  const byName = new Map(choices.map(choice => [normalizedInfinitive(choice.name), choice]))
  const used = new Set<string>()
  const rows: Array<{ key: string, simple: ChatTenseChoice | null, compound: ChatTenseChoice | null }> = []
  for (const [simpleName, compoundName] of pairsByMode[normalizedInfinitive(mode)] || []) {
    const simple = simpleName ? byName.get(simpleName) || null : null
    const compound = compoundName ? byName.get(compoundName) || null : null
    if (!simple && !compound) continue
    if (simpleName && simple) used.add(simpleName)
    if (compoundName && compound) used.add(compoundName)
    rows.push({ key: `${simpleName || 'empty'}:${compoundName || 'empty'}`, simple, compound })
  }
  for (const choice of choices) {
    const key = normalizedInfinitive(choice.name)
    if (used.has(key)) continue
    rows.push({
      key,
      simple: choice.isCompound ? null : choice,
      compound: choice.isCompound ? choice : null,
    })
  }
  return rows
}

function randomIdentifier(prefix: string) {
  const cryptoId = globalThis.crypto?.randomUUID?.()
  return `${prefix}-${cryptoId || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`
}

function resetExerciseRunId() {
  exerciseRunId.value = randomIdentifier('exercise')
}

function compactVerb(verb: Verb) {
  return {
    id: verb.id,
    infinitif: verb.infinitif,
    meaning: verb.meaning,
    auxiliaire: verb.auxiliaire,
    participePasse: verb.participePasse,
    groupeConjugaison: verb.groupeConjugaison,
    familleConjugaison: verb.familleConjugaison,
    particularites: verb.particularites,
  }
}

function compactTense(tense: ConjugationTense) {
  return {
    id: tense.id,
    name: tense.name,
    code: tense.code,
    modeId: tense.modeId,
    mode: tense.mode,
    isCompound: tense.isCompound,
    selected: tense.selected,
  }
}

const helpValues = computed(() => {
  if (!helpQuestion.value) return { coach: props.coach }
  const values = coachHelpQuestionVariables(helpQuestion.value, helpVerb.value, helpTense.value, interfaceLocale.value)
  return {
    coach: props.coach,
    ...values,
    ...(!helpAnswersRevealed.value ? {
      correctAnswers: '',
      auxiliaryAnswer: '',
      pastParticipleAnswer: '',
    } : {}),
    definition: localizedCoachVerbDefinition(helpVerb.value, interfaceLocale.value) || targetedHelp.value?.meaning || '',
    helpTitle: usesIdentificationHelp.value ? identificationTitle.value : targetedHelp.value?.title || '',
    omitIndicativeMode: omitIndicativeMode.value,
  }
})
const helpDefinition = computed(() => helpQuestion.value
  ? localizedCoachVerbDefinition(helpVerb.value, interfaceLocale.value) || targetedHelp.value?.meaning || ''
  : '')
const helpFeedbackContext = computed(() => {
  const questionIndex = helpQuestionIndex.value ?? currentIndex.value
  const question = helpQuestion.value
  return {
    sessionId: chatSessionId.value,
    exerciseRunId: exerciseRunId.value,
    capturedAt: new Date().toISOString(),
    coachId: props.coach.id,
    coachName: props.coach.firstName,
    coach: {
      id: props.coach.id,
      slug: props.coach.slug,
      firstName: props.coach.firstName,
      caractereId: props.coach.caractereId,
      caractereName: props.coach.caractereName,
      pedagogicalStyle: props.coach.pedagogicalStyle,
      helpApproach: props.coach.helpApproach,
      themeColor: props.coach.themeColor,
    },
    caractereId: props.coach.caractereId,
    caractereName: props.coach.caractereName,
    helpApproach: props.coach.helpApproach,
    helpName: `Aide automatique — ${props.coach.caractereName}`,
    questionNumber: question ? questionNumberOffset.value + questionIndex + 1 : undefined,
    questionIndex: questionNumberOffset.value + questionIndex,
    questionCount: displayedQuestionCount.value,
    verbId: question?.verbeId,
    verb: question?.infinitif,
    tenseId: question?.tenseId,
    tense: question?.temps,
    mode: question?.mode,
    person: question?.pronom || question?.saisiePrefixe,
    expectedAnswer: question?.reponsesPourCorrige.join(` ${ui('ou')} `),
    currentAnswerDraft: answer.value,
    currentQuestion: question || null,
    currentVerb: helpVerb.value || null,
    currentTense: helpTense.value || null,
    exerciseContext: {
      currentIndex: currentIndex.value,
      questionCount: props.questions.length,
      questions: props.questions,
      selectedVerbs: props.verbs.map(compactVerb),
      selectedTenses: props.tenses.map(compactTense),
      omitIndicativeMode: omitIndicativeMode.value,
      score: score.value,
      correctCount: correctCount.value,
      consecutiveCorrectCount: consecutiveCorrectCount.value,
      waitingForNext: waitingForNext.value,
      finished: finished.value,
    },
    attempts: attempts.value,
    messages: messages.value,
  }
})

function openHelp(candidate: string) {
  addMessage('learner', candidate)
  answer.value = ''
  helpQuestionIndex.value = null
  helpOpen.value = true
  restartHelpReminderTimer()
  scrollToHelpOnSmallScreen()
}

function openHelpForQuestion(questionIndex: number) {
  if (!Number.isInteger(questionIndex) || !props.questions[questionIndex]) return
  helpQuestionIndex.value = questionIndex
  helpOpen.value = true
  restartHelpReminderTimer()
  scrollToHelpOnSmallScreen()
}

function showLatestHelp() {
  helpQuestionIndex.value = null
  helpOpen.value = true
  restartHelpReminderTimer()
  scrollThreadToBottom()
  scrollToHelpOnSmallScreen()
}

function showDemoHelp() {
  helpQuestionIndex.value = currentIndex.value
  helpOpen.value = true
  scrollThreadToBottom()
}

function waitUntilTourReady() {
  if (tourDemoReady.value) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const stop = watch(tourDemoReady, (ready) => {
      if (!ready) return
      stop()
      resolve()
    })
  })
}

function hideDemoHelp() {
  helpOpen.value = false
  helpQuestionIndex.value = null
}

defineExpose({ showDemoHelp, hideDemoHelp, waitUntilTourReady })

function closeHelp() {
  helpOpen.value = false
  helpQuestionIndex.value = null
  focusAnswerInput()
}

function scrollToHelpOnSmallScreen() {
  if (typeof window === 'undefined' || !window.matchMedia('(max-width: 760px)').matches) return
  input.value?.blur()
  void nextTick(() => {
    window.requestAnimationFrame(() => {
      const help = dialog.value?.querySelector<HTMLElement>('[data-tour="chat-help"]')
      help?.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      })
    })
  })
}

function focusAnswerInput() {
  void nextTick(() => {
    window.requestAnimationFrame(() => input.value?.focus({ preventScroll: true }))
  })
}

function markProgrammaticThreadScroll() {
  programmaticThreadScroll = true
  if (programmaticScrollTimer !== null) window.clearTimeout(programmaticScrollTimer)
  programmaticScrollTimer = window.setTimeout(() => {
    programmaticThreadScroll = false
    programmaticScrollTimer = null
  }, allowMotion.value ? 700 : 50)
}

function onThreadScroll() {
  const container = thread.value
  if (!container || programmaticThreadScroll) return
  autoFollowThread.value = shouldFollowChatAfterUserScroll(container)
}

function stopProgrammaticThreadScroll() {
  programmaticThreadScroll = false
  if (programmaticScrollTimer !== null) window.clearTimeout(programmaticScrollTimer)
  programmaticScrollTimer = null
}

function pauseThreadAutoFollow() {
  stopProgrammaticThreadScroll()
  autoFollowThread.value = false
}

function onThreadWheel(event: WheelEvent) {
  if (event.deltaY < 0) pauseThreadAutoFollow()
}

function onThreadTouchStart(event: TouchEvent) {
  threadTouchY = event.touches[0]?.clientY ?? null
}

function onThreadTouchMove(event: TouchEvent) {
  const currentY = event.touches[0]?.clientY
  if (threadTouchY !== null && currentY !== undefined && currentY > threadTouchY + 2) {
    pauseThreadAutoFollow()
  }
  threadTouchY = currentY ?? null
}

function resumeThreadAutoFollow() {
  autoFollowThread.value = shouldFollowChatAfterLearnerMessage()
}

function scrollThreadToBottom(force = false) {
  if (!force && !autoFollowThread.value) return
  void nextTick(() => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const container = thread.value
        if (!container || (!force && !autoFollowThread.value)) return
        markProgrammaticThreadScroll()
        container?.scrollTo({
          top: container.scrollHeight,
          behavior: allowMotion.value ? 'smooth' : 'auto',
        })
      })
    })
  })
}

function scrollThreadToSummary() {
  if (!autoFollowThread.value) return
  void nextTick(() => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const container = thread.value
        const target = summary.value
        if (!container || !target) return
        const top = container.scrollTop + target.getBoundingClientRect().top - container.getBoundingClientRect().top - 8
        markProgrammaticThreadScroll()
        container.scrollTo({ top, behavior: allowMotion.value ? 'smooth' : 'auto' })
      })
    })
  })
}

function scrollThreadToMessage(messageId: number) {
  if (!autoFollowThread.value) return
  if (questionScrollFrame !== null) window.cancelAnimationFrame(questionScrollFrame)
  void nextTick(() => {
    questionScrollFrame = window.requestAnimationFrame(() => {
      questionScrollFrame = window.requestAnimationFrame(() => {
        questionScrollFrame = null
        const container = thread.value
        const target = container?.querySelector<HTMLElement>(`[data-chat-message-id="${messageId}"]`)
        if (!container || !target) return
        const top = target.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - 4
        markProgrammaticThreadScroll()
        container.scrollTo({
          top: Math.max(0, top),
          behavior: allowMotion.value ? 'smooth' : 'auto',
        })
      })
    })
  })
}

function mediaLoaded() {
  scrollThreadToBottom()
}

function addMessage(author: ChatMessage['author'], text: string, tone?: ChatMessage['tone'], questionIndex?: number) {
  if (author === 'learner') resumeThreadAutoFollow()
  messages.value.push({ id: ++sequence.value, author, text, ...(tone ? { tone } : {}), ...(questionIndex === undefined ? {} : { questionIndex }) })
  scrollThreadToBottom(author === 'learner')
}

async function chooseIdentificationMode(mode: string) {
  if (!isIdentificationExercise.value || waitingForNext.value || posingQuestion.value || deliveringFeedback.value || finished.value) return
  if (isModeIdentificationExercise.value) {
    answer.value = mode
    await submit()
    return
  }
  selectedIdentificationMode.value = mode
  scrollThreadToBottom()
}

async function submitIdentificationTense(tense: ConjugationTense) {
  if (activeExerciseKind.value !== 'tense-identification' || !selectedIdentificationMode.value
    || waitingForNext.value || posingQuestion.value || deliveringFeedback.value || finished.value) return
  answer.value = `${tense.name} ${selectedIdentificationMode.value}`
  await submit()
}

function contextFor(question?: ExerciseQuestion, hideIdentificationAnswer = false, keepGrammarFrench = false): CoachMessageContext {
  const reminder = question?.agreementReminder
  const displayedQuestion = question?.literaryCitation
    ? `${question.literaryCitation.before}【${question.literaryCitation.target}】${question.literaryCitation.after}`
    : question?.consigne
  const instruction = question ? [question.instruction, displayedQuestion].filter(Boolean).join('\n') : undefined
  const hidesAnswer = hideIdentificationAnswer && isIdentificationExercise.value
  const questionIndex = question ? props.questions.indexOf(question) : -1
  const mayRevealAnswer = questionIndex >= 0
    && failedQuestionIndexes.has(questionIndex)
  const correctedAnswers = question?.reponsesPourCorrige.filter(value => value.trim()) || []
  const expectedAnswers = correctedAnswers.length
    ? correctedAnswers
    : question?.reponses.filter(value => value.trim()) || []
  return {
    instruction: instruction && omitIndicativeMode.value ? withoutIndicativeMode(instruction) : instruction,
    verb: question?.exerciseKind === 'infinitive-identification' ? undefined : question?.infinitif || reminder?.infinitive,
    complement: reminder?.complement || question?.complement,
    participle: mayRevealAnswer ? reminder?.participle : undefined,
    gender: reminder?.gender === 'feminin' ? 'féminin' : reminder?.gender === 'masculin' ? 'masculin' : undefined,
    number: reminder?.number || undefined,
    mode: hidesAnswer ? undefined : keepGrammarFrench ? question?.mode : uiLabel(question?.mode),
    tense: hidesAnswer ? undefined : keepGrammarFrench ? question?.temps : uiLabel(question?.temps),
    expectedAnswer: hidesAnswer || !mayRevealAnswer || !expectedAnswers.length || !question
      ? undefined
      : expectedAnswers.map(answer => displayedChatAnswer(question, answer)).join(' ou '),
    questionNumber: question ? displayedQuestionNumber.value : undefined,
  }
}

function agreementReminderText(question: ExerciseQuestion) {
  const reminder = question.agreementReminder
  if (!reminder) {
    return ui('Le participe passé n’a pas le bon accord. Compare sa terminaison avec la correction.')
  }
  if (!selectedCoachHelpProfile.value.revealsAnswers) {
    if (reminder.kind === 'cod-before') {
      return ui('Repère le COD (CVD) placé avant le verbe : avec avoir, il commande l’accord du participe passé en genre et en nombre.')
    }
    if (reminder.kind === 'cod-after') {
      return ui('Le COD (CVD) est placé après le verbe : avec avoir, il ne commande pas l’accord du participe passé.')
    }
    return ui('Ce complément est un COI (CVI) : il ne commande pas l’accord du participe passé avec avoir.')
  }
  const features = reminder.gender && reminder.number
    ? `, ${uiLabel(reminder.gender === 'feminin' ? 'féminin' : 'masculin')} ${uiLabel(reminder.number)}`
    : ''
  const values = {
    complement: reminder.complement,
    verb: reminder.infinitive,
    participle: reminder.participle,
    features,
  }
  if (reminder.kind === 'cod-before') {
    return ui('Ici, le COD « {complement} » est placé avant le verbe « {verb} ». Avec avoir, il commande l’accord du participe passé{features} : « {participle} ».', values)
  }
  if (reminder.kind === 'cod-after') {
    return ui('Ici, le COD « {complement} » est placé après le verbe « {verb} ». Il ne commande donc aucun accord : le participe passé reste « {participle} ».', values)
  }
  return ui('Attention : « {complement} » n’est pas un COD, mais un COI du verbe « {verb} ». Il ne faut pas accorder le participe avec ce complément : il reste « {participle} ».', values)
}

function auxiliaryReminderText(
  question: ExerciseQuestion,
  learnerAuxiliary: string,
  expectedAuxiliary: string,
) {
  if (!selectedCoachHelpProfile.value.revealsAnswers) {
    return ui('L’auxiliaire choisi ne convient pas. Reprends la construction du temps demandé avec cette personne.')
  }
  return ui(
    'L’auxiliaire « {learnerAuxiliary} » ne convient pas. Avec {person} au {tense}, il fallait « {expectedAuxiliary} ».',
    {
      learnerAuxiliary,
      expectedAuxiliary,
      person: question.pronom || question.saisiePrefixe || ui('cette personne'),
      tense: uiLabel(question.temps),
    },
  )
}

function alternativePossibilitiesText(alternatives: readonly string[]) {
  if (alternatives.length === 1) {
    return ui('L’autre possibilité correcte est « {answer} ».', { answer: alternatives[0]! })
  }
  return ui('Les autres possibilités correctes sont {answers}.', {
    answers: alternatives.map(answer => `« ${answer} »`).join(` ${ui('ou')} `),
  })
}

function wait(milliseconds: number) {
  return new Promise(resolve => window.setTimeout(resolve, milliseconds))
}

function clearHelpReminderTimer() {
  if (helpReminderTimer === null) return
  window.clearTimeout(helpReminderTimer)
  helpReminderTimer = null
}

function restartHelpReminderTimer() {
  clearHelpReminderTimer()
  if (waitingForNext.value || posingQuestion.value || finished.value || !currentQuestion.value) return
  const version = conversationVersion
  const questionIndex = currentIndex.value
  helpReminderTimer = window.setTimeout(() => {
    helpReminderTimer = null
    if (version !== conversationVersion || questionIndex !== currentIndex.value
      || waitingForNext.value || posingQuestion.value || finished.value) return
    void suggestHelp(true)
  }, CHAT_HELP_REMINDER_DELAY_MS)
}

function enqueueCoachBubble(createMessage: () => Omit<ChatMessage, 'id' | 'author'>) {
  const version = conversationVersion
  coachQueue = coachQueue.then(async () => {
    const remainingDelay = props.tourDemo
      ? 0
      : Math.max(0, CHAT_BUBBLE_DELAY_MS - (Date.now() - lastCoachBubbleAt))
    if (remainingDelay) await wait(remainingDelay)
    if (version !== conversationVersion) return
    messages.value.push({ id: ++sequence.value, author: 'coach', ...createMessage() })
    lastCoachBubbleAt = Date.now()
    scrollThreadToBottom()
  })
  return coachQueue
}

function addCoachText(text: string, tone?: ChatMessage['tone'], emphasis = false, instructionPrompt = false) {
  return enqueueCoachBubble(() => ({
    text,
    ...(tone ? { tone } : {}),
    ...(emphasis ? { emphasis: true } : {}),
    ...(instructionPrompt ? { instructionPrompt: true } : {}),
  }))
}

async function suggestHelp(offerConsultation = false) {
  const question = currentQuestion.value
  if (!question || finished.value) return
  const questionIndex = currentIndex.value
  if (offerConsultation && helpConsultationOfferedQuestions.has(questionIndex)) {
    helpQuestionIndex.value = null
    helpOpen.value = true
    return
  }
  if (offerConsultation) helpConsultationOfferedQuestions.add(questionIndex)
  helpQuestionIndex.value = null
  helpOpen.value = true
  await nextTick()
  if (!offerConsultation) await addCoachReaction('help-announcement', contextFor(question))
  const verbId = question.verbeId ?? helpVerb.value?.id
  const verbLabel = question.infinitif || helpVerb.value?.infinitif
  if (offerConsultation && !isInfinitiveIdentificationExercise.value && verbId && verbLabel) {
    await enqueueCoachBubble(() => ({
      text: ui('Tu veux consulter la conjugaison du verbe {verb} ?', { verb: verbLabel }),
      consultVerbId: verbId,
      consultVerbLabel: verbLabel,
    }))
  }
  const spokenAnswer = question.reponsesPourCorrige[0] || question.reponses[0]
  if (offerConsultation && usesDelayedAnswerAudio.value && speechSupported.value && !isIdentificationExercise.value && spokenAnswer) {
    await enqueueCoachBubble(() => ({
      text: ui('Tu peux aussi écouter la réponse.'),
      spokenAnswer,
      questionIndex,
    }))
  }
}

async function revealCurrentAnswer() {
  const question = currentQuestion.value
  if (!question || waitingForNext.value || posingQuestion.value || deliveringFeedback.value || finished.value) return
  clearHelpReminderTimer()
  failedQuestionIndexes.add(currentIndex.value)
  revealedQuestionIndexes.add(currentIndex.value)
  answerHeardBeforeSubmission.value = true
  helpQuestionIndex.value = null
  helpOpen.value = true
  const expected = question.reponsesPourCorrige[0] || question.reponses[0]
  if (expected) {
    await addCoachText(ui('Voici la réponse : « {answer} ». Essaie maintenant de la recopier sans la regarder.', {
      answer: displayedChatAnswer(question, expected),
    }))
  }
  track('feature_selected', { ...exerciseAnalyticsMetadata.value, feature: 'chat.answer-reveal' })
  focusAnswerInput()
}

function addAnswerComparison(
  learnerAnswer: string,
  expectedAnswers: readonly string[],
  displayExpectedAnswers: readonly string[],
  speechToken?: string,
) {
  const answerComparison = buildAnswerComparison(learnerAnswer, expectedAnswers, displayExpectedAnswers)
  if (!answerComparison) return Promise.resolve()
  return enqueueCoachBubble(() => ({
    text: '',
    tone: 'error',
    answerComparison,
    ...(speechToken ? { speechToken } : {}),
  }))
}

async function addCoachReaction(
  eventType: CoachEvent,
  context: CoachMessageContext,
  tone?: ChatMessage['tone'],
  requiredText = '',
  fallbackText = '',
) {
  const rule = coachMediaRule(props.coach, eventType)
  const mediaKey = coachMediaCooldownKey(eventType)
  const cooledDown = currentIndex.value - (lastMediaQuestion.get(mediaKey) ?? -100) >= (rule?.cooldownQuestions || 0)
  const reaction = createVariedCoachReaction(props.coach, eventType, context, dialogueState, {
    allowMotion: allowMotion.value,
    mediaAllowed: chatReactionAllowsMedia(eventType, cooledDown, hasIncorrectMedia.value),
  })
  const rawReactionText = omitIndicativeMode.value ? withoutIndicativeMode(reaction.text) : reaction.text
  const isIncorrectReaction = eventType === 'incorrect' || eventType === 'cod-before'
    || eventType === 'cod-after' || eventType === 'coi'
  const reactionText = isIncorrectReaction ? softenIncorrectCoachText(rawReactionText) : rawReactionText
  const text = coachReactionText(reactionText, requiredText, fallbackText, context.expectedAnswer?.toString())
  if (!text.trim() && !reaction.media) return false
  if (reaction.media) {
    lastMediaQuestion.set(mediaKey, currentIndex.value)
  }
  await enqueueCoachBubble(() => ({ text, ...(tone ? { tone } : {}), ...(reaction.media ? { media: reaction.media } : {}) }))
  return true
}

async function askCurrentQuestion() {
  const question = currentQuestion.value
  if (!question) return
  selectedIdentificationMode.value = ''
  posingQuestion.value = true
  const firstQuestionMessageId = sequence.value + 1
  if (currentIndex.value > 0) await addCoachReaction('question', contextFor(question, true, true))
  if (question.instruction) await addCoachText(question.instruction, undefined, false, true)
  if (isInfinitiveIdentificationExercise.value && question.reponsesPourCorrige.length > 1) await addCoachText(ui(INFINITIVE_AMBIGUITY_NOTICE))
  if (isIdentificationExercise.value) {
    if (question.literaryCitation) {
      await enqueueCoachBubble(() => ({
        text: '',
        literaryCitation: question.literaryCitation,
        questionIndex: currentIndex.value,
        identificationPrompt: true,
        instructionPrompt: true,
      }))
    } else {
      const formParts = identificationFormParts(question)
      await enqueueCoachBubble(() => ({
        text: formParts ? '' : question.consigne,
        emphasis: !formParts,
        identificationForm: formParts || undefined,
        questionIndex: currentIndex.value,
        identificationPrompt: true,
        instructionPrompt: true,
      }))
    }
    posingQuestion.value = false
    restartHelpReminderTimer()
    scrollThreadToMessage(firstQuestionMessageId)
    focusAnswerInput()
    return
  }
  const bubbles = coachQuestionBubbles(question, {
    omitIndicativeMode: omitIndicativeMode.value,
  })
  await enqueueCoachBubble(() => ({
    text: bubbles.formula,
    emphasis: true,
    instructionPrompt: true,
    ...(question.speech?.questionToken ? { speechToken: question.speech.questionToken } : {}),
  }))
  if (bubbles.sentence) {
    await enqueueCoachBubble(() => ({
      text: bubbles.sentence!,
      emphasis: true,
      answerLine: true,
      instructionPrompt: true,
      ...(question.speech?.answerToken ? { speechToken: question.speech.answerToken } : {}),
    }))
  }
  const spokenAnswer = question.reponsesPourCorrige[0] || question.reponses[0]
  if (usesImmediateAnswerAudio.value && speechSupported.value && spokenAnswer) {
    await enqueueCoachBubble(() => ({
      text: '',
      spokenAnswer,
      speechOnly: true,
      questionIndex: currentIndex.value,
    }))
  }
  posingQuestion.value = false
  restartHelpReminderTimer()
  scrollThreadToMessage(firstQuestionMessageId)
  focusAnswerInput()
}

async function runChatOpening(eventType: Extract<CoachEvent, 'introduction' | 'restart'>) {
  const version = conversationVersion
  posingQuestion.value = true

  if (!props.tourDemo) await wait(CHAT_HELP_OPEN_DELAY_MS)
  if (version !== conversationVersion) return
  helpQuestionIndex.value = null
  helpOpen.value = true

  if (!props.tourDemo) await wait(CHAT_MESSAGES_AFTER_HELP_DELAY_MS)
  if (version !== conversationVersion) return
  await addCoachReaction(eventType, {})
  if (version !== conversationVersion) return
  if (eventType === 'introduction') {
    await enqueueCoachBubble(() => ({
      text: ui('Glisse vers le bas pour voir l’aide.'),
      tone: 'success',
      mobileHelpHint: true,
    }))
  }
  if (version !== conversationVersion) return
  await askCurrentQuestion()
  if (version !== conversationVersion) return
  if (!isIdentificationExercise.value) {
    const reminder = currentQuestion.value ? conjugationOpeningReminder(currentQuestion.value) : ''
    if (reminder) await enqueueCoachBubble(() => ({ text: ui(reminder) }))
  }
}

async function submit() {
  const question = currentQuestion.value
  const candidate = answer.value.trim()
  if (!question || !candidate || deliveringFeedback.value || waitingForNext.value || posingQuestion.value || finished.value) return
  clearHelpReminderTimer()
  if (isHelpCommand(candidate)) {
    openHelp(candidate)
    return
  }
  const version = conversationVersion

  const displayedCandidate = providedAnswerPrefix.value
    ? `${providedAnswerPrefix.value}${providedAnswerPrefix.value.endsWith('’') ? '' : ' '}${candidate}`
    : candidate
  addMessage('learner', displayedCandidate, undefined, currentIndex.value)
  lastCoachBubbleAt = Date.now()
  const result = isIdentificationExercise.value
    ? validateAnswer(candidate, question.reponses)
    : validateConjugationAnswer(candidate, question)
  const subjectIssue = isIdentificationExercise.value ? null : subjectPronounIssue(candidate, question)
  if (!result.isCorrect && subjectIssue?.kind === 'typo' && !subjectTypoRetriedIndexes.has(currentIndex.value)) {
    subjectTypoRetriedIndexes.add(currentIndex.value)
    deliveringFeedback.value = true
    await enqueueCoachBubble(() => ({ text: subjectPronounFeedback(subjectIssue, interfaceLocale.value) }))
    if (version !== conversationVersion) return
    deliveringFeedback.value = false
    restartHelpReminderTimer()
    focusAnswerInput()
    return
  }
  if (result.reason === 'missing-subject-pronoun') {
    answer.value = ''
    deliveringFeedback.value = true
    await enqueueCoachBubble(() => ({
      text: `${ui('Il manque le pronom')} 🙂`,
    }))
    if (version !== conversationVersion) return
    deliveringFeedback.value = false
    restartHelpReminderTimer()
    focusAnswerInput()
    return
  }
  track('answer_submitted', exerciseAnalyticsMetadata.value)
  track(result.isCorrect ? 'answer_correct' : 'answer_retry', exerciseAnalyticsMetadata.value)
  answer.value = ''

  const currentErrorDetails = result.isCorrect || isIdentificationExercise.value ? [] : learnerErrorDetails(candidate, question)
  if (!result.isCorrect) failedQuestionIndexes.add(currentIndex.value)
  const currentErrorLabels = currentErrorDetails.map(detail => detail.label)
  const attemptErrorLabels = [...new Set([...pendingErrorLabels.value, ...currentErrorLabels])]
  const attemptErrorDetails = mergeLearnerErrorDetails(pendingErrorDetails.value, currentErrorDetails)
  const trackedAttempt: ExerciseAttempt = {
    question,
    answer: candidate,
    status: result.isCorrect ? 'correct' : 'incorrect',
    attemptNumber: props.requireSuccess && attempts.value[currentIndex.value] ? 2 : 1,
    ...(answerHeardBeforeSubmission.value ? { answerWasHeard: true } : {}),
    ...(result.matchedAnswer ? { matchedAnswer: result.matchedAnswer } : {}),
    ...(attemptErrorLabels.length ? { errorLabels: attemptErrorLabels } : {}),
    ...(attemptErrorDetails.length ? { errorDetails: attemptErrorDetails } : {}),
  }
  if (props.requireSuccess) attempts.value[currentIndex.value] = trackedAttempt
  else attempts.value.push(trackedAttempt)
  if (props.requireSuccess && !result.isCorrect) {
    pendingErrorLabels.value = attemptErrorLabels
    pendingErrorDetails.value = attemptErrorDetails
  }
  void recordAttempt(
    props.trackingContext,
    trackedAttempt,
    currentIndex.value,
  )
  consecutiveCorrectCount.value = nextConsecutiveCorrectCount(consecutiveCorrectCount.value, result.isCorrect)
  consecutiveIncorrectCount.value = nextConsecutiveIncorrectCount(consecutiveIncorrectCount.value, result.isCorrect)
  const shouldSuggestHelp = consecutiveIncorrectCount.value >= CHAT_HELP_REMINDER_INCORRECT_COUNT
  const reachedStreak = consecutiveCorrectCount.value === COACH_STREAK_LENGTH
  waitingForNext.value = true
  deliveringFeedback.value = true

  const alternatives = result.isCorrect ? getAlternativeCorrections(candidate, question.reponsesPourCorrige) : []
  const agreementDiagnostic = result.isCorrect || isIdentificationExercise.value ? undefined : diagnoseCoachAgreement(candidate, question)
  const diagnostic = isIdentificationExercise.value ? null : diagnoseCoachAnswer(candidate, question, result.isCorrect)
  const usedFutureSimple = !isIdentificationExercise.value && !result.isCorrect && isFutureSimpleInsteadOfNearFuture(candidate, question)
  const otherConjugations = isIdentificationExercise.value || result.isCorrect ? [] : findConjugationConfusions(candidate, question)
  const auxiliaryDiagnostic = currentErrorDetails.some(detail => detail.code === 'compound.auxiliary')
    && !otherConjugations.length
    && diagnostic?.errorKind === 'auxiliary'
    && diagnostic.learnerAuxiliary
    && diagnostic.expectedAuxiliary
    ? diagnostic
    : undefined
  const impossibleEnding = isIdentificationExercise.value || result.isCorrect ? null : findImpossibleSingularEnding(candidate, question)
  const incorrectEvent = agreementDiagnostic?.errorKind === 'agreement' && question.agreementReminder
    ? question.agreementReminder.kind
    : 'incorrect'
  const plan = answerTurnPlan({
    correct: result.isCorrect,
    hasAlternative: alternatives.length > 0,
    streak: reachedStreak,
    hasNext: (props.requireSuccess && !result.isCorrect) || currentIndex.value < props.questions.length - 1,
    incorrectEvent,
  })
  nextQuestionDelay.value = result.isCorrect ? CHAT_CORRECT_DELAY_MS : CHAT_INCORRECT_DELAY_MS
  repeatCurrentQuestion.value = Boolean(props.requireSuccess && !result.isCorrect)
  let comparisonDisplayed = false
  let futureSimpleReminderDisplayed = false
  let conjugationConfusionDisplayed = false
  let impossibleEndingReminderDisplayed = false
  let agreementReminderDisplayed = false
  let auxiliaryReminderDisplayed = false
  let errorTypesDisplayed = false
  for (const step of plan) {
    if (step.kind === 'reaction') {
      const isIncorrectReaction = step.eventType === 'incorrect' || step.eventType === 'cod-before'
        || step.eventType === 'cod-after' || step.eventType === 'coi'
      const isCorrectReaction = step.eventType === 'correct' || step.eventType === 'correct-alternative' || step.eventType === 'streak'
      const ambiguityExample = isIncorrectReaction && isIdentificationExercise.value
        ? subjunctiveIdentificationExample(question, candidate)
        : null
      if (ambiguityExample) {
        await addCoachText(ui('Cette forme est aussi possible au subjonctif, mais elle est très souvent précédée de « que » ou « qu’ » : « {example} ». Ici, sans ce contexte, on attend l’indicatif.', { example: ambiguityExample }))
        continue
      }
      const reactionContext = contextFor(question)
      const correctionText = isIncorrectReaction && reactionContext.expectedAnswer
        ? ui('La bonne réponse est « {expectedAnswer} ».', { expectedAnswer: reactionContext.expectedAnswer })
        : ''
      const displayed = await addCoachReaction(
        step.eventType,
        reactionContext,
        isIncorrectReaction ? 'error' : isCorrectReaction ? 'success' : undefined,
        step.eventType === 'correct-alternative' ? alternativePossibilitiesText(alternatives) : correctionText,
        isIncorrectReaction ? ui('Ce n’est pas encore ça.') : '',
      )
      if (displayed && agreementDiagnostic && step.eventType !== 'incorrect') {
        agreementReminderDisplayed = true
      }
      if (!displayed && isIncorrectReaction && step.eventType !== 'incorrect') {
        if (agreementDiagnostic) {
          addMessage('coach', agreementReminderText(question), 'error')
          agreementReminderDisplayed = true
        }
        else {
          await addCoachReaction('incorrect', contextFor(question), 'error', '', ui('Ce n’est pas encore ça.'))
        }
      }
      if (isIncorrectReaction && currentErrorDetails.length && !errorTypesDisplayed) {
        const unconcealedErrorDetails = agreementReminderDisplayed
          ? currentErrorDetails.filter(detail => !detail.code.startsWith('agreement.'))
          : currentErrorDetails
        const displayedErrorDetails = selectedCoachHelpProfile.value.revealsAnswers
          ? unconcealedErrorDetails
          : unconcealedErrorDetails.map(concealLearnerErrorDetail)
        if (displayedErrorDetails.length) {
          await enqueueCoachBubble(() => ({
            text: displayedErrorDetails.map(detail => learnerErrorDetailText(detail, interfaceLocale.value)).join(' '),
            tone: 'error',
            errorDetails: displayedErrorDetails,
          }))
        }
        const coverage = learnerErrorDisplayCoverage(displayedErrorDetails)
        if (coverage.agreement) agreementReminderDisplayed = true
        if (coverage.auxiliary) auxiliaryReminderDisplayed = true
        if (coverage.futureSimpleForNearFuture) futureSimpleReminderDisplayed = true
        if (coverage.conjugationConfusion) conjugationConfusionDisplayed = true
        if (coverage.impossibleEnding) impossibleEndingReminderDisplayed = true
        errorTypesDisplayed = true
      }
      if (isIncorrectReaction && agreementDiagnostic && !agreementReminderDisplayed) {
        addMessage('coach', agreementReminderText(question), 'error')
        agreementReminderDisplayed = true
      }
      if (isIncorrectReaction && auxiliaryDiagnostic && !auxiliaryReminderDisplayed) {
        addMessage(
          'coach',
          auxiliaryReminderText(
            question,
            auxiliaryDiagnostic.learnerAuxiliary!,
            auxiliaryDiagnostic.expectedAuxiliary!,
          ),
          'error',
        )
        auxiliaryReminderDisplayed = true
      }
      if (isIncorrectReaction && usedFutureSimple && !futureSimpleReminderDisplayed) {
        addMessage(
          'coach',
          ui('Ta conjugaison est correcte au futur simple, mais la question demande le futur proche. Au futur simple, le verbe est conjugué en un seul mot (« tu mangeras »). Au futur proche, on utilise « aller » au présent suivi de l’infinitif (« tu vas manger »).'),
          'error',
        )
        futureSimpleReminderDisplayed = true
      }
      if (isIncorrectReaction && !usedFutureSimple && otherConjugations.length && !conjugationConfusionDisplayed) {
        const confusion = otherConjugations[0]!
        addMessage(
          'coach',
          ui(
            'Ta forme est correcte pour le mode {sourceMode}, au temps {sourceTense}. Ici, il fallait le mode {targetMode}, au temps {targetTense}.',
            {
              sourceMode: uiLabel(confusion.mode),
              sourceTense: uiLabel(confusion.tense),
              targetMode: uiLabel(question.mode),
              targetTense: uiLabel(question.temps),
            },
          ),
          'error',
        )
        conjugationConfusionDisplayed = true
      }
      if (isIncorrectReaction && impossibleEnding && !impossibleEndingReminderDisplayed) {
        addMessage(
          'coach',
          ui(impossibleSingularEndingReminderMessage(impossibleEnding)),
          'error',
        )
        impossibleEndingReminderDisplayed = true
      }
      if (isIncorrectReaction && !isIdentificationExercise.value && !comparisonDisplayed
          && selectedCoachHelpProfile.value.revealsAnswers) {
        // Le texte de correction peut contenir tout le contexte de la phrase
        // (« Ce sont… que j’… »), alors que l'élève ne saisit que les blancs.
        // On compare donc en priorité avec les formes réellement validées.
        const officialAnswers = question.reponses.length ? question.reponses : question.reponsesPourCorrige
        const displayedAnswers = question.reponsesPourCorrige
          .map(answer => displayedChatAnswer(question, answer))
        await addAnswerComparison(candidate, officialAnswers, displayedAnswers, question.speech?.answerToken)
        comparisonDisplayed = true
      }
      if (step.eventType === 'streak') consecutiveCorrectCount.value = 0
    }
  }
  if (isInfinitiveIdentificationExercise.value) {
    if (!result.isCorrect) await addCoachText(ui('La réponse attendue était :') + ' ' + question.reponsesPourCorrige.join(` ${ui('ou')} `), 'error')
    await addCoachText(infinitiveIdentificationFeedback(question, candidate, ui))
  }
  if (shouldSuggestHelp) {
    await suggestHelp()
    consecutiveIncorrectCount.value = 0
  }
  deliveringFeedback.value = false
  const delay = plan.find(step => step.kind === 'delay')
  await wait(delay?.kind === 'delay' ? delay.milliseconds : 0)
  if (version === conversationVersion && waitingForNext.value && !finished.value) await continueChat()
}

async function continueChat() {
  if (!waitingForNext.value || deliveringFeedback.value) return
  if (repeatCurrentQuestion.value) {
    repeatCurrentQuestion.value = false
    waitingForNext.value = false
    await askCurrentQuestion()
    return
  }
  if (currentIndex.value >= props.questions.length - 1) {
    const version = conversationVersion
    finished.value = true
    track('exercise_completed', exerciseAnalyticsMetadata.value)
    waitingForNext.value = false
    pendingErrorLabels.value = []
    pendingErrorDetails.value = []
    finalSummaryPreparing.value = true
    scrollThreadToBottom()
    await wait(2000)
    if (version !== conversationVersion) return
    await addCoachReaction('finish', {
      score: score.value,
      correctCount: correctCount.value,
      questionCount: attempts.value.length,
    }, 'success')
    if (version !== conversationVersion) return
    finalSummaryPreparing.value = false
    finalSummaryVisible.value = true
    scrollThreadToSummary()
    return
  }

  currentIndex.value += 1
  helpQuestionIndex.value = null
  stopSpeech()
  answerHeardBeforeSubmission.value = false
  pendingErrorLabels.value = []
  pendingErrorDetails.value = []
  waitingForNext.value = false
  await askCurrentQuestion()
}

async function restart() {
  stopSpeech()
  stopCoachAudio()
  conversationVersion += 1
  restartError.value = ''
  resetExerciseRunId()
  coachQueue = Promise.resolve()
  lastCoachBubbleAt = 0
  dialogueState = createCoachDialogueState()
  currentIndex.value = 0
  answer.value = ''
  attempts.value = []
  failedQuestionIndexes.clear()
  subjectTypoRetriedIndexes.clear()
  revealedQuestionIndexes.clear()
  pendingErrorLabels.value = []
  pendingErrorDetails.value = []
  messages.value = []
  autoFollowThread.value = true
  waitingForNext.value = false
  deliveringFeedback.value = false
  posingQuestion.value = false
  consecutiveCorrectCount.value = 0
  consecutiveIncorrectCount.value = 0
  answerHeardBeforeSubmission.value = false
  repeatCurrentQuestion.value = false
  finished.value = false
  track('exercise_started', exerciseAnalyticsMetadata.value)
  finalSummaryPreparing.value = false
  finalSummaryVisible.value = false
  printSummaryOpen.value = false
  shareSummaryOpen.value = false
  consultationVerbId.value = null
  helpOpen.value = false
  helpQuestionIndex.value = null
  helpConsultationOfferedQuestions.clear()
  lastMediaQuestion.clear()
  await runChatOpening('restart')
}

async function restartWithNewQuestions() {
  if (regeneratingQuestions.value) return
  regeneratingQuestions.value = true
  restartError.value = ''
  try {
    await props.regenerateQuestions()
    await nextTick()
    await restart()
  } catch {
    restartError.value = ui('Impossible de préparer de nouvelles questions. Le défi actuel reste disponible.')
  } finally {
    regeneratingQuestions.value = false
  }
}

function requestClose() {
  closeConfirmationOpen.value = true
  nextTick(() => keepChatButton.value?.focus())
}

function handleEscapeClose() {
  if (consultationVerbId.value !== null) closeVerbConsultation()
  else if (shareSummaryOpen.value) shareSummaryOpen.value = false
  else if (printSummaryOpen.value) printSummaryOpen.value = false
  else if (closeConfirmationOpen.value) cancelClose()
  else if (helpOpen.value) closeHelp()
  else requestClose()
}

function cancelClose() {
  closeConfirmationOpen.value = false
  nextTick(() => (finished.value ? dialog.value : input.value)?.focus())
}

function confirmClose() {
  closeConfirmationOpen.value = false
  emit('close')
}

let smallScreenQuery: MediaQueryList | null = null
function updateSmallScreen(event: MediaQueryList | MediaQueryListEvent) {
  isSmallScreen.value = event.matches
}

onMounted(async () => {
  speechSupported.value = audioReadingEnabled
    && 'speechSynthesis' in window
    && 'SpeechSynthesisUtterance' in window
  smallScreenQuery = window.matchMedia('(max-width: 760px)')
  updateSmallScreen(smallScreenQuery)
  smallScreenQuery.addEventListener('change', updateSmallScreen)
  chatSessionId.value = randomIdentifier('chat')
  resetExerciseRunId()
  allowMotion.value = !props.tourDemo && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  await recordQuestionPlan(props.trackingContext, props.questions)
  await runChatOpening('introduction')
  tourDemoReady.value = true
})

onBeforeUnmount(() => {
  stopSpeech()
  stopCoachAudio()
  smallScreenQuery?.removeEventListener('change', updateSmallScreen)
  clearHelpReminderTimer()
  if (questionScrollFrame !== null) window.cancelAnimationFrame(questionScrollFrame)
  if (programmaticScrollTimer !== null) window.clearTimeout(programmaticScrollTimer)
  conversationVersion += 1
  if (!finished.value && attempts.value.length) track('exercise_abandoned', exerciseAnalyticsMetadata.value)
})
</script>

<template>
  <Teleport to="body">
    <div v-show="tourDemoReady" class="chat-overlay" data-tour="chat-exercise" @click.self="requestClose">
      <div ref="chat-dialogs" class="chat-dialogs" :class="{ 'chat-dialogs--with-help': helpOpen, 'chat-dialogs--confirming': closeConfirmationOpen }" :style="coachChatStyle" role="dialog" aria-modal="true" aria-labelledby="chat-title" tabindex="-1" @click.self="requestClose">
      <section class="chat-dialog" data-tour="chat-dialog" role="region" aria-labelledby="chat-title">
        <header class="chat-header">
          <img class="coach-avatar" :src="coach.avatarPath" alt="">
          <div class="chat-header__identity">
            <h2 id="chat-title">{{ coach.firstName }}</h2>
            <p v-if="coach.likes" class="chat-header__likes"><strong>{{ ui('Aime :') }}</strong> {{ coach.likes }}</p>
          </div>
          <div class="chat-header__actions">
            <button type="button" class="chat-close" :aria-label="ui('Quitter le chat')" @click="requestClose">×</button>
          </div>
        </header>

        <div class="chat-progress" :aria-label="ui('Progression')">
          <span :style="{ width: `${finished ? 100 : ((questionNumberOffset + currentIndex) / displayedQuestionCount) * 100}%` }" />
        </div>

        <div v-if="!finished && currentQuestion" class="chat-instruction">
          <span>{{ ui('Question {current} sur {total}', { current: displayedQuestionNumber, total: displayedQuestionCount }) }}</span>
        </div>

        <div
          ref="chat-thread"
          class="chat-thread"
          aria-live="polite"
          @scroll.passive="onThreadScroll"
          @wheel.passive="onThreadWheel"
          @touchstart.passive="onThreadTouchStart"
          @touchmove.passive="onThreadTouchMove"
        >
          <div
            v-for="message in visibleMessages"
            :key="message.id"
            class="chat-message-row"
            :class="`chat-message-row--${message.author}`"
          >
            <div
              class="chat-message"
              :data-chat-message-id="message.id"
              :class="[
                `chat-message--${message.author}`,
              message.tone ? `chat-message--${message.tone}` : '',
              { 'chat-message--comparison': !!message.answerComparison },
              { 'chat-message--identification-question': message.identificationPrompt },
              { 'chat-message--instruction': message.instructionPrompt },
              { 'chat-message--speech-only': message.speechOnly },
              { 'chat-message--mobile-help-hint': message.mobileHelpHint },
              { 'chat-message--help-link': message.author === 'learner' && message.questionIndex !== undefined },
              { 'is-help-selected': helpOpen && message.questionIndex !== undefined && message.questionIndex === helpQuestionIndex },
            ]"
            :role="message.author === 'learner' && message.questionIndex !== undefined ? 'button' : undefined"
            :tabindex="message.author === 'learner' && message.questionIndex !== undefined ? 0 : undefined"
            :aria-label="message.author === 'learner' && message.questionIndex !== undefined ? ui('Voir l’aide de la question {number} pour la réponse {answer}', { number: message.questionIndex + 1, answer: message.text }) : undefined"
              @click="message.author === 'learner' && message.questionIndex !== undefined && openHelpForQuestion(message.questionIndex)"
              @keydown.enter.prevent="message.author === 'learner' && message.questionIndex !== undefined && openHelpForQuestion(message.questionIndex)"
              @keydown.space.prevent="message.author === 'learner' && message.questionIndex !== undefined && openHelpForQuestion(message.questionIndex)"
            >
            <LearnerErrorFeedback
              v-if="message.errorDetails?.length"
              :details="message.errorDetails"
            />
            <div v-else-if="message.literaryCitation" class="chat-literary-question">
              <blockquote class="chat-literary-citation">
                <p><span>{{ message.literaryCitation.before }}</span><mark>{{ message.literaryCitation.target }}</mark><span>{{ message.literaryCitation.after }}</span></p>
                <footer>
                  {{ message.literaryCitation.author }}, <cite>{{ message.literaryCitation.work }}</cite>
                </footer>
              </blockquote>
            </div>
            <p v-else-if="message.identificationForm" class="chat-identification-form">
              <span>{{ message.identificationForm.before }}</span><mark>{{ message.identificationForm.target }}</mark><span>{{ message.identificationForm.after }}</span>
            </p>
            <div v-else-if="message.answerComparison" class="answer-comparison">
              <strong>{{ message.answerComparison.mode === 'focused' ? ui('Regarde où ça change :') : ui('Repars de la correction complète :') }}</strong>
              <div class="answer-comparison__line answer-comparison__line--learner">
                <small>{{ ui('Ta réponse') }}</small>
                <p>
                  <span
                    v-for="(part, partIndex) in message.answerComparison.learnerParts"
                    :key="`learner-${partIndex}`"
                    :class="`answer-comparison__part--${part.kind}`"
                  >{{ part.text }}</span>
                </p>
              </div>
              <div class="answer-comparison__line answer-comparison__line--expected">
                <small>{{ ui('Correction') }}</small>
                <p>
                  <span
                    v-for="(part, partIndex) in message.answerComparison.expectedParts"
                    :key="`expected-${partIndex}`"
                    :class="`answer-comparison__part--${part.kind}`"
                  >{{ part.text }}</span>
                </p>
              </div>
              <small v-if="message.answerComparison.mode === 'full'" class="answer-comparison__guidance"> {{ ui('Les deux réponses sont très différentes : observe d’abord la construction complète.') }} </small>
            </div>
            <span
              v-else-if="message.text && message.author === 'coach' && message.answerLine"
              class="chat-message__text chat-message__text--emphasis"
            ><span
              v-for="(part, partIndex) in answerLineParts(message.text)"
              :key="partIndex"
              :class="{ 'chat-answer-line': part.isLine }"
            >{{ part.text }}</span></span>
            <span
              v-else-if="message.text && message.author === 'coach'"
              class="chat-message__text"
              :class="{ 'chat-message__text--emphasis': message.emphasis }"
              v-html="sanitizeCoachHtml(message.text)"
            />
            <strong v-else-if="message.text && message.emphasis">{{ message.text }}</strong>
            <span v-else-if="message.text">{{ message.text }}</span>
            <button
              v-if="message.consultVerbId"
              type="button"
              class="chat-consult-verb-link"
              @click.stop="openVerbConsultation(message.consultVerbId)"
            >
              {{ ui('Consulter le verbe') }}
            </button>
            <button
              v-if="audioReadingEnabled && message.spokenAnswer && speechSupported"
              type="button"
              class="chat-hear-answer-button"
              :class="{ 'chat-hear-answer-button--icon-only': message.speechOnly }"
              :aria-label="speakingMessageId === message.id ? ui('Arrêter la lecture') : ui('Entendre la réponse')"
              :aria-pressed="speakingMessageId === message.id"
              @click.stop="speakCoachAnswer(message)"
            >
              <FontAwesomeIcon :icon="speakingMessageId === message.id ? faStop : faBullhorn" aria-hidden="true" />
              <span v-if="!message.speechOnly">{{ speakingMessageId === message.id ? ui('Arrêter la lecture') : ui('Entendre la réponse') }}</span>
            </button>
            <video v-if="message.media?.mediaType === 'video'" :src="message.media.filePath" :aria-label="message.media.altText" muted playsinline controls @loadedmetadata="mediaLoaded" />
            <img v-else-if="message.media" :class="{ 'chat-media--emoji': message.media.mediaType === 'emoji' }" :src="message.media.filePath" :alt="message.media.altText" @load="mediaLoaded">
            <div
              v-if="message.identificationPrompt && message.questionIndex === currentIndex && !isInfinitiveIdentificationExercise"
              class="chat-identification-choices"
            >
              <div
                v-if="activeExerciseKind === 'tense-identification' && selectedIdentificationMode"
                class="chat-tense-choice-step"
              >
                <div class="chat-tense-choice-step__header">
                  <button type="button" @click.stop="selectedIdentificationMode = ''">← {{ ui('Modes') }}</button>
                  <strong>{{ ui('Choisis le temps') }}</strong>
                </div>
                <div class="chat-tense-choices" role="group" :aria-label="ui('Choisis le temps')">
                  <div v-for="row in selectedModeTenseRows" :key="row.key" class="chat-tense-choice-row">
                    <button
                      v-if="row.simple"
                      type="button"
                      :disabled="waitingForNext || posingQuestion || deliveringFeedback"
                      @click.stop="submitIdentificationTense(row.simple)"
                    >
                      {{ uiLabel(row.simple.name) }}
                    </button>
                    <span v-else aria-hidden="true" />
                    <button
                      v-if="row.compound"
                      type="button"
                      :disabled="waitingForNext || posingQuestion || deliveringFeedback"
                      @click.stop="submitIdentificationTense(row.compound)"
                    >
                      {{ uiLabel(row.compound.name) }}
                    </button>
                    <span v-else aria-hidden="true" />
                  </div>
                </div>
              </div>
              <div v-else class="chat-mode-choices" role="group" :aria-label="ui('Choisis le mode')">
                <button
                  v-for="choice in displayedIdentificationModeChoices"
                  :key="choice.value"
                  type="button"
                  :disabled="waitingForNext || posingQuestion || deliveringFeedback"
                  @click.stop="chooseIdentificationMode(choice.value)"
                >
                  {{ choice.label }}
                </button>
              </div>
            </div>
            </div>
            <button
              v-if="coachMessageAudioEnabled && coachMessageCanBeRead(message)"
              type="button"
              class="chat-message-audio-button"
              :class="{ 'is-error': coachAudioErrorMessageId === message.id }"
              :aria-label="coachAudioPlayingMessageId === message.id || coachAudioLoadingMessageId === message.id ? ui('Arrêter la lecture') : ui('Écouter le message du coach')"
              :aria-pressed="coachAudioPlayingMessageId === message.id"
              :title="coachAudioErrorMessageId === message.id ? ui('La lecture audio a échoué. Réessayer.') : undefined"
              @click.stop="toggleCoachMessageAudio(message)"
            >
              <FontAwesomeIcon
                :icon="coachAudioLoadingMessageId === message.id ? faSpinner : coachAudioPlayingMessageId === message.id ? faStop : faVolume"
                :spin="coachAudioLoadingMessageId === message.id"
                aria-hidden="true"
              />
            </button>
          </div>

          <div v-if="finalSummaryPreparing" class="chat-summary-loading" role="status" aria-live="polite">
            <span aria-hidden="true" />
            <strong>{{ ui('Création du bilan') }}</strong>
          </div>

          <section v-if="finalSummaryVisible" ref="chat-summary" class="chat-summary-tool" aria-labelledby="chat-summary-title">
            <header>
              <div>
                <h3 id="chat-summary-title">{{ ui('Bilan du défi') }}</h3>
              </div>
              <strong>{{ score }} %</strong>
            </header>
            <ol class="chat-summary-list">
              <li
                v-for="item in attemptSummaries"
                :key="item.index"
                :class="[`is-${item.answerWasHeard ? 'heard' : item.status}`, { 'is-help-selected': helpOpen && item.questionIndex === helpQuestionIndex }]"
                :style="{ '--summary-item-index': `${item.index - 1}` }"
                role="button"
                tabindex="0"
                :aria-label="ui('Voir l’aide de la question {number} : {question}', { number: item.index, question: item.questionLabel })"
                @click="openHelpForQuestion(item.questionIndex)"
                @keydown.enter.prevent="openHelpForQuestion(item.questionIndex)"
                @keydown.space.prevent="openHelpForQuestion(item.questionIndex)"
              >
                <span class="chat-summary-list__status" aria-hidden="true">{{ item.answerWasHeard ? '🔊' : item.status === 'correct' ? '✓' : '×' }}</span>
                <div>
                  <div class="chat-summary-question-row">
                  <strong class="chat-summary-list__question">
                    <span>{{ ui('Question') }} {{ item.index }}</span>
                    <span>{{ item.questionLabel }}</span>
                  </strong>
                  <button
                    v-if="item.verbId"
                    type="button"
                    class="chat-summary-consult-link"
                    @click.stop="openVerbConsultation(item.verbId)"
                  >
                    {{ ui('Consulter') }}
                  </button>
                  </div>
                  <blockquote v-if="item.identificationForm" class="chat-summary-list__citation">
                    <p>
                      <span>{{ item.identificationForm.before }}</span><mark>{{ item.identificationForm.target }}</mark><span>{{ item.identificationForm.after }}</span>
                    </p>
                    <footer v-if="item.literaryCitation">
                      {{ item.literaryCitation.author }}, <cite>{{ item.literaryCitation.work }}</cite>
                    </footer>
                  </blockquote>
                  <LearnerErrorFeedback
                    v-if="item.errorDetails.length"
                    :details="item.errorDetails"
                    compact
                  />
                  <dl>
                    <div>
                      <dt>{{ ui('Réponse donnée') }}</dt>
                      <dd>{{ item.learnerAnswer }}</dd>
                    </div>
                    <div>
                      <dt>{{ ui('Bonne réponse') }}</dt>
                      <dd>{{ item.expectedAnswer }}</dd>
                    </div>
                  </dl>

                </div>
              </li>
            </ol>
            <footer>
              <strong>{{ correctCount }} / {{ attempts.length }}</strong>
              <span>{{ correctCount === 1 ? ui('réponse juste') : ui('réponses justes') }}</span>
            </footer>
          </section>

          <div v-if="finalSummaryVisible" class="chat-message-row chat-message-row--coach">
            <div class="chat-message chat-message--coach chat-restart-prompt">
              <span>{{ restartCoachMessage.text }}</span>
              <div class="chat-restart-prompt__actions">
                <button type="button" class="chat-restart-prompt__same" :disabled="regeneratingQuestions" @click="restart"><span aria-hidden="true">↻</span>{{ ui('Avec les mêmes questions') }}</button>
                <button type="button" class="chat-restart-prompt__new" :disabled="regeneratingQuestions" @click="restartWithNewQuestions">
                  <span aria-hidden="true">↻</span>{{ regeneratingQuestions ? ui('Préparation…') : ui('Avec d’autres questions') }}
                </button>
                <button v-if="canSaveChallenge" type="button" class="chat-restart-prompt__challenge-share" :disabled="regeneratingQuestions" @click="emit('saveChallenge')"><span aria-hidden="true"><FontAwesomeIcon :icon="faArrowUpFromBracket" /></span>{{ ui('Enregistrer / partager ce défi') }}</button>
                <button type="button" class="chat-restart-prompt__share" :disabled="regeneratingQuestions" @click="shareSummaryOpen = true"><span aria-hidden="true"><FontAwesomeIcon :icon="faArrowUpFromBracket" /></span>{{ ui('Partager mon bilan') }}</button>
                <button type="button" class="chat-restart-prompt__print" :disabled="regeneratingQuestions" @click="printSummaryOpen = true"><span aria-hidden="true"><FontAwesomeIcon :icon="faPrint" /></span>{{ ui('Imprimer mon bilan') }}</button>
                <button type="button" class="chat-restart-prompt__quit" :disabled="regeneratingQuestions" @click="emit('close')">{{ ui('Quitter le chat') }}</button>
              </div>
              <small v-if="restartError" class="chat-restart-prompt__error" role="alert">{{ restartError }}</small>
            </div>
            <button
              v-if="coachMessageAudioEnabled"
              type="button"
              class="chat-message-audio-button"
              :class="{ 'is-error': coachAudioErrorMessageId === restartCoachMessage.id }"
              :aria-label="coachAudioPlayingMessageId === restartCoachMessage.id || coachAudioLoadingMessageId === restartCoachMessage.id ? ui('Arrêter la lecture') : ui('Écouter le message du coach')"
              :aria-pressed="coachAudioPlayingMessageId === restartCoachMessage.id"
              :title="coachAudioErrorMessageId === restartCoachMessage.id ? ui('La lecture audio a échoué. Réessayer.') : undefined"
              @click.stop="toggleCoachMessageAudio(restartCoachMessage)"
            >
              <FontAwesomeIcon
                :icon="coachAudioLoadingMessageId === restartCoachMessage.id ? faSpinner : coachAudioPlayingMessageId === restartCoachMessage.id ? faStop : faVolume"
                :spin="coachAudioLoadingMessageId === restartCoachMessage.id"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <form v-if="!finished" class="chat-composer" @submit.prevent="submit">
          <p v-if="currentInputGuidance" id="chat-answer-guidance" class="chat-composer__guidance">{{ currentInputGuidance }}</p>
          <div v-if="usesCifFleSupport && !isInfinitiveIdentificationExercise" class="chat-composer__help-actions" role="group" :aria-label="ui('Aide pour cette question')">
            <button type="button" :disabled="waitingForNext || posingQuestion || deliveringFeedback || revealedQuestionIndexes.has(currentIndex)" @click="revealCurrentAnswer">{{ ui('Voir la réponse') }}</button>
          </div>
          <div class="chat-answer-control" :class="{ 'has-prefix': providedAnswerPrefix }">
            <span v-if="providedAnswerPrefix" class="chat-answer-control__prefix">{{ providedAnswerPrefix }}</span>
            <input
              id="chat-answer"
              ref="chat-answer"
              v-model="answer"
              @keydown.enter="preventSubmitWhileComposing"
              type="text"
              autocomplete="off"
              :aria-describedby="currentInputGuidance ? 'chat-answer-guidance' : undefined"
              :aria-label="ui('Ta réponse')"
              :disabled="waitingForNext"
              :placeholder="currentSubjectMustBeTyped ? currentAnswerPlaceholder : chatAnswerPlaceholder"
            >
          </div>
          <button type="submit" :disabled="waitingForNext || posingQuestion || deliveringFeedback || !answer.trim()">
            {{ posingQuestion ? ui('Question…') : deliveringFeedback ? ui('Réponse…') : waitingForNext ? ui('Suite…') : ui('Envoyer') }}
          </button>
        </form>

        <button
          v-if="helpOpen && helpQuestionIndex !== null"
          type="button"
          class="chat-latest-help"
          :class="{ 'chat-latest-help--above-composer': !finished }"
          :aria-label="finished ? ui('Revenir à l’aide de la dernière question') : ui('Revenir à l’aide de la question actuelle')"
          :title="finished ? ui('Voir l’aide de la dernière question') : ui('Voir l’aide de la question actuelle')"
          @click="showLatestHelp"
        >
          <span aria-hidden="true">↓</span>
        </button>

        <div v-if="closeConfirmationOpen" class="chat-close-confirmation" @click.self="cancelClose">
          <section role="alertdialog" aria-modal="true" :aria-label="ui('Quitter le chat ?')">
            <div class="chat-close-confirmation__actions">
              <button ref="keep-chat-button" class="secondary-button" type="button" @click="cancelClose">{{ ui('Continuer l’exercice') }}</button>
              <button class="primary-button chat-close-confirmation__leave" type="button" @click="confirmClose">{{ ui('Quitter') }}</button>
            </div>
          </section>
        </div>
      </section>

      <Transition name="chat-help" appear>
        <InfinitiveCoachHelp
          v-if="helpOpen && helpIsInfinitive && helpQuestion"
          :question="helpQuestion"
          :question-number="(helpQuestionIndex ?? currentIndex) + 1"
          :coach="coach"
          :learning-support-mode="usesCifFleSupport ? 'cif-fle' : 'normal'"
          :verbs="helpVerbs || verbs"
          :allow-answer="infinitiveHelpAllowsAnswer"
          :feedback-context="helpFeedbackContext"
          @change-coach="changeCoachFromHelp"
          @reveal-answer="markInfinitiveAnswerRevealed"
          :corrected="attempts.some(attempt => attempt.question === helpQuestion)"
          @close="closeHelp"
        />
        <CoachHelpPanel
          v-else-if="helpOpen && (targetedHelp || usesIdentificationHelp)"
          :active-coach="coach"
          :help-approach="selectedCoachHelpProfile.id"
          :blocks="helpBlocks"
          :values="helpValues"
          header-title="{helpTitle}"
          :header-description="helpProgressionDescription"
          :question-number="(helpQuestionIndex ?? currentIndex) + 1"
          :coach-color="coach.themeColor"
          :feedback-context="helpFeedbackContext"
          :revealed-answers="revealedHelpAnswers"
          :include-automatic-orthography="!usesIdentificationHelp && !usesAllophoneHelp && !usesAllophoneAdvice"
          :enable-automatic-audit="!usesIdentificationHelp && !usesAllophoneHelp && !usesAllophoneAdvice"
          :consult-verb-id="helpConsultVerbId"
          :consult-verb-label="helpConsultVerbLabel"
          :allophone-mode="usesAllophoneHelp"
          :allophone-definition="helpDefinition"
          :allophone-tenses="tenses"
          :allophone-coach-id="coach.id"
          :allophone-audio-enabled="coachMessageAudioEnabled"
          @content-scroll="restartHelpReminderTimer"
          @user-scroll="trackHelpScroll"
          @consult-verb="openVerbConsultation"
          @change-coach="changeCoachFromHelp"
          @close="closeHelp"
        />
      </Transition>
      </div>
      <component
        :is="printSummaryComponent"
        v-if="printSummaryOpen && printSummaryComponent"
        :items="attemptSummaries"
        :score="score"
        :correct-count="correctCount"
        :verbs="verbs.map(verb => verb.infinitif)"
        :tenses="tenses.map(tense => ({ name: tense.name, mode: tense.mode?.name }))"
        @close="printSummaryOpen = false"
      />
      <ShareExerciseSummaryDialog
        v-if="shareSummaryOpen"
        presentation="chat"
        :items="attemptSummaries"
        :verbs="verbs.map(verb => verb.infinitif)"
        :tenses="tenses.map(tense => ({ name: tense.name, mode: tense.mode?.name }))"
        @close="shareSummaryOpen = false"
      />
      <VerbConsultationModal
        v-if="consultationVerbId !== null"
        :verb-id="consultationVerbId"
        :header-color="coach.themeColor"
        @close="closeVerbConsultation"
      />
    </div>
  </Teleport>
</template>

<style scoped>
.chat-overlay {
  position: fixed;
  z-index: 1000;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgb(25 44 58 / 68%);
  backdrop-filter: blur(5px);
}

.chat-dialogs {
  position: relative;
  display: flex;
  width: min(760px, calc(100vw - 40px));
  height: min(760px, calc(100vh - 40px));
  min-width: 0;
  gap: 16px;
  outline: none;
  transition: width .24s ease;
}

.chat-dialogs :deep(:is(strong, b, h1, h2, h3, h4, h5, h6, button, dt, dd, summary)),
.chat-dialogs :deep(.chat-message__text--emphasis),
.chat-dialogs :deep(.chat-instruction > span),
.chat-dialogs :deep(.chat-help-requested-form),
.chat-dialogs :deep(.coach-help-block--header > .coach-help-block__content) {
  letter-spacing: .03em;
}

.chat-dialogs--with-help {
  width: min(1240px, calc(100vw - 40px));
  transition-duration: .5s;
  transition-timing-function: ease-out;
}

.chat-dialogs :deep(.infinitive-help) {
  width: min(440px, 38vw);
  min-width: 320px;
  height: 100%;
  flex: 0 0 auto;
  overflow-y: auto;
}

.chat-dialogs :deep(.coach-help-badge) {
  transition: opacity .15s ease, visibility .15s ease;
}

.chat-dialogs--confirming :deep(.coach-help-badge) {
  visibility: hidden;
  opacity: 0;
}

.chat-dialog {
  position: relative;
  display: grid;
  min-width: 0;
  height: 100%;
  flex: 1 1 760px;
  grid-template-rows: auto 4px auto minmax(0, 1fr) auto;
  overflow: hidden;
  border: 1px solid rgb(255 255 255 / 50%);
  border-radius: 24px;
  background: #eef7fa;
  box-shadow: 0 30px 80px rgb(12 29 39 / 35%);
}

.chat-help-dialog {
  display: grid;
  width: min(440px, 38vw);
  min-width: 360px;
  height: 100%;
  grid-template-rows: auto minmax(0, 1fr) auto;
  overflow: hidden;
  border: 1px solid rgb(255 255 255 / 68%);
  border-radius: 24px;
  color: #263b43;
  background: #f8fcfb;
  box-shadow: 0 30px 80px rgb(12 29 39 / 32%);
}

.chat-help-header {
  display: flex;
  padding: 22px 22px 18px;
  align-items: flex-start;
  gap: 16px;
  color: white;
  background: linear-gradient(135deg, var(--coach-color, #295f72), #187b83);
}

.chat-help-header > div {
  min-width: 0;
  flex: 1;
}

.chat-help-header h2,
.chat-help-header p {
  margin: 0;
}

.chat-help-header h2 {
  font-size: 1.35rem;
  line-height: 1.15;
}

.chat-help-header p {
  margin-top: 6px;
  color: rgb(255 255 255 / 84%);
  font-size: .9rem;
}

.chat-help-header button {
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  border: 1px solid rgb(255 255 255 / 58%);
  border-radius: 12px;
  color: white;
  background: rgb(255 255 255 / 10%);
  cursor: pointer;
  font-size: 1.5rem;
  line-height: 1;
}

.chat-help-header button:hover,
.chat-help-header button:focus-visible {
  background: rgb(255 255 255 / 22%);
}

.chat-help-content {
  display: flex;
  overflow-y: auto;
  padding: 16px;
  flex-direction: column;
  gap: 12px;
}

.chat-help-card {
  padding: 16px;
  border: 1px solid #cfe0dc;
  border-radius: 16px;
  background: white;
  box-shadow: 0 4px 14px rgb(37 75 78 / 6%);
}

.chat-help-card h3 {
  display: flex;
  margin: 0 0 11px;
  align-items: center;
  gap: 9px;
  color: #17566a;
  font-size: .96rem;
}

.chat-help-card h3 > span {
  display: inline-grid;
  width: 25px;
  height: 25px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 8px;
  color: white;
  background: #267a87;
  font-size: .76rem;
}

.chat-help-card p {
  margin: 0;
  line-height: 1.52;
}

.chat-help-custom-content {
  margin-bottom: 12px !important;
  color: #405b63;
  white-space: pre-line;
}

.chat-help-card--intro,
.chat-help-card--custom {
  border-color: color-mix(in srgb, var(--coach-color, #295f72) 28%, #cfe0dc);
  background: color-mix(in srgb, var(--coach-color, #295f72) 5%, white);
}

.chat-help-requested-form {
  margin-bottom: 10px !important;
  color: #17566a;
  font-weight: 850;
}

.chat-help-meaning {
  color: #405b63;
}

.chat-help-card dl {
  display: grid;
  margin: 14px 0 0;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.chat-help-card dl > div {
  padding: 9px 10px;
  border-radius: 10px;
  background: #eef6f4;
}

.chat-help-card dt {
  color: #6b7e81;
  font-size: .67rem;
  font-weight: 800;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.chat-help-card dd {
  margin: 3px 0 0;
  color: #25484f;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.chat-help-endings {
  display: grid;
  margin-top: 12px;
  padding: 11px 12px;
  gap: 3px;
  border-left: 4px solid #d59a1c;
  border-radius: 5px 10px 10px 5px;
  background: #fff7df;
}

.chat-help-endings strong {
  color: #7d5709;
  font-size: .76rem;
  text-transform: uppercase;
}

.chat-help-endings span {
  line-height: 1.45;
}

.chat-help-exception {
  display: grid;
  margin-top: 12px;
  padding: 12px;
  gap: 4px;
  border: 2px solid #c8753d;
  border-radius: 11px;
  color: #653515;
  background: #fff0e5;
}

.chat-help-exception strong {
  font-size: .76rem;
  letter-spacing: .05em;
  text-transform: uppercase;
}

.chat-help-exception span {
  line-height: 1.45;
}

.chat-help-card ul,
.chat-help-card ol {
  margin: 0;
  padding-left: 1.25rem;
}

.chat-help-card li {
  padding-left: .25rem;
  line-height: 1.48;
}

.chat-help-card li + li {
  margin-top: 7px;
}

.chat-help-card--warning {
  border-color: #ead7a6;
  background: #fffbef;
}

.chat-help-card--warning h3 {
  color: #76530c;
}

.chat-help-card--warning h3 > span {
  color: #4c3504;
  background: #e1ad3d;
}

.chat-help-footer {
  display: grid;
  padding: 14px 16px 16px;
  gap: 10px;
  border-top: 1px solid #d6e4e1;
  background: white;
}

.chat-help-footer p {
  margin: 0;
  color: #65797e;
  font-size: .75rem;
  text-align: center;
}

.chat-help-footer button {
  padding: 11px 16px;
  border: 0;
  border-radius: 12px;
  color: white;
  background: #176b87;
  cursor: pointer;
  font-weight: 800;
}

.chat-help-enter-active {
  transform-origin: right center;
  transition: opacity .5s ease-out, transform .5s ease-out;
  will-change: opacity, transform;
}

.chat-help-leave-active {
  transform-origin: right center;
  transition: opacity .18s ease-in, transform .2s ease-in;
}

.chat-help-enter-from,
.chat-help-leave-to {
  opacity: 0;
  transform: translateX(32px) scale(.975);
}

:global(:root[data-theme='dark'] .chat-help-dialog) {
  color: #dce8e9;
  border-color: #60777d;
  background: #13262b;
}

:global(:root[data-theme='dark'] .chat-help-card),
:global(:root[data-theme='dark'] .chat-help-footer) {
  border-color: #3e595d;
  background: #1b3035;
}

:global(:root[data-theme='dark'] .chat-help-card h3) {
  color: #b5e4e7;
}

:global(:root[data-theme='dark'] .chat-help-requested-form) {
  color: #b5e4e7;
}

:global(:root[data-theme='dark'] .chat-help-meaning),
:global(:root[data-theme='dark'] .chat-help-footer p) {
  color: #bfd0d2;
}

:global(:root[data-theme='dark'] .chat-help-card dl > div) {
  background: #243e42;
}

:global(:root[data-theme='dark'] .chat-help-card dt) {
  color: #a8bdc0;
}

:global(:root[data-theme='dark'] .chat-help-card dd) {
  color: #edf5f5;
}

:global(:root[data-theme='dark'] .chat-help-endings) {
  color: #f4e4bb;
  background: #3b321b;
}

:global(:root[data-theme='dark'] .chat-help-endings strong) {
  color: #f1cb71;
}

:global(:root[data-theme='dark'] .chat-help-exception) {
  color: #f3d1bd;
  border-color: #b96c3b;
  background: #3c271e;
}

:global(:root[data-theme='dark'] .chat-help-card--warning) {
  color: #f0e3c2;
  border-color: #665631;
  background: #332c1c;
}

:global(:root[data-theme='dark'] .chat-help-card--warning h3) {
  color: #f1ce78;
}

.chat-close-confirmation {
  position: fixed;
  z-index: 3;
  inset: 0;
  display: grid;
  padding: 22px;
  place-items: center;
  background: rgb(10 28 35 / 64%);
  backdrop-filter: blur(5px);
}

.chat-close-confirmation > section {
  width: min(440px, 100%);
  padding: 24px;
  text-align: center;
  border: 1px solid rgb(255 255 255 / 72%);
  border-radius: 22px;
  color: #26383f;
  background: #fbfdfd;
  box-shadow: 0 26px 70px rgb(8 25 32 / 34%);
}

.chat-close-confirmation__actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.chat-close-confirmation__leave {
  border-color: #a84b43;
  background: #a84b43;
}

.chat-close-confirmation__leave:hover:not(:disabled) {
  border-color: #873a34;
  background: #873a34;
}

:global(:root[data-theme='dark']) .chat-close-confirmation {
  background: rgb(5 16 21 / 76%);
}

:global(:root[data-theme='dark']) .chat-close-confirmation > section {
  color: #dce8ec;
  background: #17292e;
  border-color: #60777d;
}

.chat-header {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 16px 20px;
  color: white;
  background: var(--coach-color, #295f72);
}

.coach-avatar {
  width: 120px;
  height: 120px;
  flex: 0 0 auto;
  object-fit: cover;
  border: 2px solid rgb(255 255 255 / 72%);
  border-radius: 50%;
  color: #244859;
  font-weight: 800;
  background: #aee4ee;
}

.chat-header h2,
.chat-header p {
  margin: 0;
}

.chat-header h2 {
  color: white;
  font-size: clamp(1.15rem, 2vw, 1.4rem);
  line-height: 1.15;
  letter-spacing: .015em;
}

.chat-header__identity {
  display: grid;
  min-width: 0;
  max-width: 560px;
  gap: 7px;
}

.chat-header__likes {
  width: fit-content;
  padding: 4px 9px;
  color: #e2f2f5;
  background: rgb(255 255 255 / 11%);
  border-radius: 999px;
  font-size: .82rem;
  line-height: 1.35;
}

.chat-header__likes strong {
  color: white;
}

.chat-header__actions {
  display: flex;
  margin-left: auto;
  align-items: center;
  gap: 8px;
}

.chat-header__actions button {
  border: 0;
  color: white;
  cursor: pointer;
}

.chat-close {
  padding: 4px;
  background: transparent;
  font-size: 1.8rem;
  line-height: 1;
}

.chat-progress {
  background: #d7e7ec;
}

.chat-progress span {
  display: block;
  height: 100%;
  background: #52b989;
  transition: width .25s ease;
}

.chat-instruction {
  display: flex;
  min-width: 0;
  padding: 13px 24px;
  align-items: baseline;
  gap: 12px;
  border-bottom: 1px solid #d4e4e9;
  background: #f8fcfd;
}

.chat-instruction span {
  flex: 0 0 auto;
  color: #59717d;
  font-size: .875rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .04em;
}

.chat-thread {
  display: flex;
  overflow-y: auto;
  flex-direction: column;
  gap: 10px;
  padding: 24px;
}

.chat-message-row {
  display: flex;
  flex: 0 0 auto;
  width: fit-content;
  max-width: min(88%, 600px);
  align-items: flex-end;
  gap: 5px;
}

.chat-message-row--coach { align-self: flex-start; }
.chat-message-row--learner { align-self: flex-end; }
.chat-message-row > .chat-message { max-width: 100%; }

.chat-message-audio-button {
  display: grid;
  flex: 0 0 26px;
  width: 26px;
  height: 26px;
  margin-bottom: 2px;
  padding: 0;
  place-items: center;
  border: 1px solid color-mix(in srgb, var(--coach-color) 48%, #7c969e);
  border-radius: 50%;
  color: color-mix(in srgb, var(--coach-color) 76%, #174c5d);
  background: rgb(255 255 255 / 78%);
  box-shadow: 0 2px 7px rgb(27 66 80 / 12%);
  cursor: pointer;
  transition: color .15s ease, background-color .15s ease, transform .15s ease;
}

.chat-message-audio-button svg { font-size: .72rem; }
.chat-message-audio-button:hover,
.chat-message-audio-button:focus-visible {
  color: white;
  background: var(--coach-color);
  outline: 2px solid color-mix(in srgb, var(--coach-color) 35%, transparent);
  outline-offset: 2px;
  transform: translateY(-1px);
}
.chat-message-audio-button.is-error { color: #a3352e; border-color: #cf8d87; }

:global(:root[data-theme='dark']) .chat-message-audio-button {
  color: #bceaf1;
  border-color: color-mix(in srgb, var(--coach-color) 68%, #6c8d96);
  background: rgb(11 39 47 / 88%);
  box-shadow: 0 0 9px color-mix(in srgb, var(--coach-color) 30%, transparent);
}

:global(:root[data-theme='dark']) .chat-message-audio-button:hover,
:global(:root[data-theme='dark']) .chat-message-audio-button:focus-visible {
  color: white;
  background: var(--coach-color);
}

.chat-message {
  display: grid;
  flex: 0 0 auto;
  width: fit-content;
  max-width: min(82%, 560px);
  padding: 11px 15px;
  border-radius: 17px 17px 17px 5px;
  line-height: 1.45;
  background: white;
  box-shadow: 0 3px 14px rgb(50 78 92 / 9%);
}

.chat-message > span,
.chat-message > strong {
  white-space: pre-line;
}
.chat-consult-verb-link,
.chat-summary-consult-link {
  display: inline-flex;
  width: fit-content;
  margin-top: 10px;
  padding: 8px 12px;
  align-items: center;
  justify-content: center;
  border: 1px solid color-mix(in srgb, var(--coach-color) 70%, #184e60);
  border-radius: 10px;
  color: white;
  background: var(--coach-color);
  text-decoration: none;
  font-size: .875rem;
  font-weight: 850;
  font-family: inherit;
  cursor: pointer;
}
.chat-consult-verb-link:hover,
.chat-consult-verb-link:focus-visible,
.chat-summary-consult-link:hover,
.chat-summary-consult-link:focus-visible { filter: brightness(.92); }

.chat-hear-answer-button {
  display: inline-flex;
  width: fit-content;
  min-height: 58px;
  margin-top: 12px;
  padding: 12px 18px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 2px solid color-mix(in srgb, var(--coach-color) 72%, #184e60);
  border-radius: 16px;
  color: white;
  background: var(--coach-color);
  font: inherit;
  font-size: 1rem;
  font-weight: 900;
  cursor: pointer;
}

.chat-hear-answer-button svg { font-size: 1.65rem; }
.chat-hear-answer-button:hover,
.chat-hear-answer-button:focus-visible { filter: brightness(.92); }

.chat-message--coach.chat-message--speech-only {
  padding-block: 5px;
}

.chat-hear-answer-button--icon-only {
  width: 38px;
  height: 38px;
  min-height: 38px;
  margin-top: 0;
  padding: 0;
  border-radius: 50%;
}

.chat-hear-answer-button--icon-only svg { font-size: 1.05rem; }

.chat-message__text--emphasis {
  font-weight: 800;
}

.chat-answer-line {
  color: #aab9bf;
  font-weight: 400;
  letter-spacing: -.035em;
}

.chat-literary-citation { display: grid; max-width: 100%; margin: 0; gap: 7px; }
.chat-literary-citation p { margin: 0; font-size: 1rem; line-height: 1.55; }
.chat-literary-citation mark { padding: 1px 4px; border-radius: 4px; color: #4b3563; background: #eadcf8; box-decoration-break: clone; font-weight: 900; }
.chat-literary-citation footer { color: #637a84; font-size: .875rem; font-weight: 700; }
.chat-literary-question { display: grid; gap: 12px; }
.chat-identification-form { margin: 0; font-weight: 800; }
.chat-identification-form mark { padding: 1px 4px; border-radius: 4px; color: #4b3563; background: #eadcf8; box-decoration-break: clone; font-weight: 900; }
.chat-message--identification-question { width: min(100%, 650px); max-width: 94%; }
.chat-identification-choices { display: grid; margin-top: 12px; gap: 8px; }
.chat-mode-choices { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.chat-tense-choices { display: grid; gap: 6px; }
.chat-tense-choice-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.chat-mode-choices button, .chat-tense-choices button, .chat-tense-choice-step__header button { min-width: 0; min-height: 42px; padding: 8px 7px; overflow: visible; color: #1d6378; border: 1px solid #9fc6cf; border-radius: 10px; background: #edf8fa; cursor: pointer; font: inherit; font-size: clamp(.875rem, 1.4vw, 1rem); font-weight: 800; line-height: 1.3; overflow-wrap: anywhere; white-space: normal; }
.chat-mode-choices button:hover, .chat-mode-choices button:focus-visible, .chat-tense-choices button:hover, .chat-tense-choices button:focus-visible, .chat-tense-choice-step__header button:hover, .chat-tense-choice-step__header button:focus-visible { color: white; border-color: #27758e; background: #27758e; outline: 2px solid rgb(39 117 142 / 22%); outline-offset: 1px; }
.chat-mode-choices button:disabled, .chat-tense-choices button:disabled { color: #87979b; border-color: #d2dbdd; background: #f1f4f4; cursor: not-allowed; opacity: 1; }
.chat-tense-choice-step { display: grid; gap: 7px; }
.chat-tense-choice-step__header { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: #375d68; font-size: .875rem; }
.chat-tense-choice-step__header button { padding-inline: 9px; }
:global(:root[data-theme='dark']) :is(.chat-mode-choices, .chat-tense-choices, .chat-tense-choice-step__header) button { color: #bce6ee; border-color: #426d77; background: #1b3a42; }
:global(:root[data-theme='dark']) :is(.chat-mode-choices, .chat-tense-choices, .chat-tense-choice-step__header) button:hover, :global(:root[data-theme='dark']) :is(.chat-mode-choices, .chat-tense-choices, .chat-tense-choice-step__header) button:focus-visible { color: white; border-color: #65b7c8; background: #286f80; }

.chat-message__text :deep(p),
.chat-message__text :deep(blockquote),
.chat-message__text :deep(ul),
.chat-message__text :deep(ol) {
  margin: 0;
}

.chat-message__text :deep(p + p),
.chat-message__text :deep(p + ul),
.chat-message__text :deep(p + ol),
.chat-message__text :deep(ul + p),
.chat-message__text :deep(ol + p) {
  margin-top: .55em;
}

.chat-message__text :deep(ul),
.chat-message__text :deep(ol) {
  padding-left: 1.4em;
}

.chat-message img,
.chat-message video {
  width: min(320px, 100%);
  max-height: 220px;
  margin-top: 9px;
  object-fit: contain;
  border-radius: 11px;
}

.chat-message .chat-media--emoji {
  width: 3em;
  height: 3em;
  max-width: 3em;
  max-height: 3em;
  object-fit: contain;
}

.chat-message--learner {
  align-self: flex-end;
  border-radius: 17px 17px 5px 17px;
  color: white;
  background: #27758e;
}

.chat-message--help-link {
  cursor: pointer;
  transition: transform .16s ease, box-shadow .16s ease, outline-color .16s ease;
}

.chat-message--help-link:hover,
.chat-message--help-link:focus-visible {
  transform: translateY(-1px);
  outline: 3px solid rgb(111 203 224 / 72%);
  outline-offset: 2px;
  box-shadow: 0 7px 18px rgb(25 80 99 / 22%);
}

.chat-message--help-link.is-help-selected {
  outline: 3px solid #f0c64d;
  outline-offset: 2px;
}

.chat-latest-help {
  position: absolute;
  z-index: 4;
  right: 18px;
  bottom: 18px;
  display: grid;
  width: 64px;
  height: 58px;
  padding: 0;
  place-items: center;
  border: 5px solid #f0c64d;
  border-radius: 20px 20px 7px 20px;
  color: white;
  background: #27758e;
  box-shadow: 0 6px 18px rgb(25 80 99 / 25%);
  cursor: pointer;
  transition: transform .16s ease, box-shadow .16s ease, background-color .16s ease;
}

.chat-latest-help--above-composer {
  bottom: 84px;
}

.chat-latest-help > span {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1;
  transform: translateY(-1px);
}

.chat-latest-help:hover,
.chat-latest-help:focus-visible {
  outline: none;
  background: #1f657d;
  box-shadow: 0 9px 22px rgb(25 80 99 / 34%);
  transform: translateY(-2px);
}

.chat-message--success {
  color: #185f3c;
  background: #dcf5e7;
}

.chat-message--mobile-help-hint {
  display: none;
}

:global(:root[data-theme='dark']) .chat-message--mobile-help-hint {
  color: #a7e1bf;
  border-color: #477c5d;
  background: #1d3b2c;
}

.chat-message--error {
  color: #8b312b;
  background: #ffebe9;
}

.chat-message--coach {
  color: var(--coach-message-text, #263b43);
  border: 1px solid var(--coach-message-border, #a9cbd4);
  background: var(--coach-message-bg, #dceff4);
  box-shadow: none;
}

.chat-message--coach.chat-message--instruction {
  color: #263b43;
  border-color: var(--coach-message-border, #a9cbd4);
  border-left: 6px solid var(--coach-instruction-accent, #28758a);
  background: white;
  box-shadow:
    0 3px 7px rgb(18 40 49 / 22%),
    0 10px 26px rgb(18 40 49 / 30%);
}

:global(:root[data-theme='dark']) .chat-message--coach {
  color: var(--coach-message-text, #263b43);
  border-color: var(--coach-message-border, #a9cbd4);
  background: var(--coach-message-bg, #dceff4);
}

:global(:root[data-theme='dark']) .chat-message--coach.chat-message--instruction {
  color: #263b43;
  border-color: var(--coach-message-border, #a9cbd4);
  border-left-color: var(--coach-instruction-accent, #28758a);
  background: white;
}

.chat-message--comparison {
  width: min(92%, 560px);
}

.answer-comparison {
  display: grid;
  gap: 9px;
}

.answer-comparison > strong {
  color: inherit;
  font-size: .9rem;
}

.answer-comparison__line {
  display: grid;
  padding: 9px 11px;
  gap: 3px;
  border: 1px solid rgb(139 49 43 / 16%);
  border-radius: 10px;
  background: rgb(255 255 255 / 72%);
}

.answer-comparison__line > small {
  color: #795d59;
  font-size: .65rem;
  font-weight: 900;
  letter-spacing: .06em;
  text-transform: uppercase;
}

.answer-comparison__line p {
  margin: 0;
  color: #3e3533;
  font-size: 1.04rem;
  line-height: 1.55;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.answer-comparison__part--changed,
.answer-comparison__part--extra {
  padding: 1px 2px;
  border-radius: 4px;
  font-weight: 900;
}

.answer-comparison__line--learner .answer-comparison__part--changed {
  color: #872f29;
  background: #ffd2ce;
  text-decoration: underline 2px;
  text-underline-offset: 3px;
}

.answer-comparison__line--learner .answer-comparison__part--extra {
  color: #493600;
  background: #f6d85d;
  box-shadow: 0 0 0 2px rgb(230 185 54 / 20%);
  text-decoration: line-through 2px;
}

.answer-comparison__line--expected {
  border-color: #d5b13e;
  background: #fffdf4;
}

.answer-comparison__line--expected .answer-comparison__part--changed {
  color: #493600;
  background: #f6d85d;
  box-shadow: 0 0 0 2px rgb(230 185 54 / 20%);
}

.answer-comparison__guidance {
  color: inherit;
  font-size: .76rem;
  line-height: 1.4;
  opacity: .88;
}

:global(:root[data-theme='dark']) .answer-comparison > strong {
  color: #ffd3cf;
}

:global(:root[data-theme='dark']) .answer-comparison__line {
  border-color: #714b48;
  background: rgb(20 35 39 / 68%);
}

:global(:root[data-theme='dark']) .answer-comparison__line > small,
:global(:root[data-theme='dark']) .answer-comparison__guidance {
  color: #d2b7b3;
}

:global(:root[data-theme='dark']) .answer-comparison__line p {
  color: #f1e8e6;
}

:global(:root[data-theme='dark']) .answer-comparison__line--learner .answer-comparison__part--changed {
  color: #ffe4e1;
  background: #783f3a;
}

:global(:root[data-theme='dark']) .answer-comparison__line--learner .answer-comparison__part--extra {
  color: #211900;
  background: #e8c84f;
}

:global(:root[data-theme='dark']) .answer-comparison__line--expected {
  border-color: #aa8a31;
  background: #302d21;
}

:global(:root[data-theme='dark']) .answer-comparison__line--expected .answer-comparison__part--changed {
  color: #211900;
  background: #e8c84f;
}

.chat-summary-loading {
  display: inline-flex;
  margin: 16px auto 8px;
  padding: 12px 16px;
  align-items: center;
  gap: 10px;
  border: 1px solid #bed8df;
  border-radius: 999px;
  color: #2e6271;
  background: rgb(255 255 255 / 82%);
  box-shadow: 0 6px 18px rgb(30 74 88 / 9%);
}

.chat-summary-loading > span {
  width: 20px;
  height: 20px;
  border: 3px solid #cfe2e7;
  border-top-color: #176b87;
  border-radius: 50%;
  animation: chat-summary-spinner .7s linear infinite;
}

.chat-summary-loading > strong {
  font-size: .9rem;
}

.chat-summary-tool {
  display: grid;
  width: calc(100% - 20px);
  margin: 16px auto 8px;
  padding: 16px;
  gap: 13px;
  align-self: stretch;
  border: 1px solid #bed8df;
  border-radius: 18px;
  color: #254550;
  background:
    linear-gradient(180deg, rgb(255 255 255 / 88%), rgb(241 249 250 / 94%)),
    #f4fbfc;
  box-shadow: 0 8px 26px rgb(30 74 88 / 10%);
  animation: chat-summary-card-in .42s ease-out both;
}

.chat-summary-tool > header {
  display: grid;
  margin: -16px -16px 2px;
  padding: 17px 16px 15px;
  place-items: center;
  gap: 9px;
  text-align: center;
  border-bottom: 1px solid #176b87;
  border-radius: 17px 17px 0 0;
  background: linear-gradient(135deg, #176b87, #2f8791);
}

.chat-summary-tool > header > div {
  display: grid;
  gap: 3px;
  justify-items: center;
}

.chat-summary-tool > header p {
  margin: 0;
  color: rgb(255 255 255 / 78%);
  font-size: .7rem;
  font-weight: 900;
  letter-spacing: .1em;
  text-transform: uppercase;
}

.chat-summary-tool h3 {
  margin: 0;
  color: #173f55;
  font-size: clamp(1.5rem, 4vw, 2rem);
  line-height: 1.1;
}

.chat-summary-tool > header h3 {
  color: white;
}

.chat-summary-tool > header > strong {
  padding: 6px 12px;
  border-radius: 999px;
  color: #174f61;
  background: rgb(255 255 255 / 92%);
  border: 1px solid rgb(255 255 255 / 72%);
  font-size: .95rem;
}

.chat-summary-list {
  display: grid;
  margin: 0;
  padding: 0;
  gap: 9px;
  list-style: none;
}

.chat-summary-list li {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  gap: 10px;
  padding: 12px;
  border: 1px solid #d2e2e6;
  border-radius: 14px;
  background: white;
  opacity: 0;
  transform: translateY(10px);
  animation: chat-summary-item-in .34s ease-out both;
  animation-delay: calc(.16s + var(--summary-item-index, 0) * .11s);
  cursor: pointer;
  transition: border-color .16s ease, box-shadow .16s ease, transform .16s ease;
}

.chat-summary-list li:hover,
.chat-summary-list li:focus-visible {
  outline: none;
  border-color: #65aabd;
  box-shadow: 0 5px 16px rgb(30 91 109 / 16%);
  transform: translateY(-1px);
}

.chat-summary-list li.is-help-selected {
  outline: 3px solid #e6b936;
  outline-offset: 2px;
}

.chat-summary-list li.is-correct {
  border-color: #bde4cf;
}

.chat-summary-list li.is-incorrect {
  border-color: #f0c1bd;
}

.chat-summary-list li.is-heard {
  border-color: #d9c583;
}

.chat-summary-list__status {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border-radius: 50%;
  color: white;
  font-size: 1.2rem;
  font-weight: 900;
  line-height: 1;
}

.chat-summary-list li.is-correct .chat-summary-list__status {
  background: #43aa73;
}

.chat-summary-list li.is-incorrect .chat-summary-list__status {
  background: #d75b52;
}

.chat-summary-list li.is-heard .chat-summary-list__status {
  background: #8c7731;
  font-size: .9rem;
}

.chat-summary-list__question {
  display: block;
  color: #173f55;
  font-size: .94rem;
}

.chat-summary-list__question span + span {
  margin-left: .45em;
  color: #2d7083;
  font-weight: 800;
}

.chat-summary-list__citation {
  display: grid;
  margin: 9px 0;
  padding: 9px 11px;
  gap: 4px;
  border-left: 3px solid #e2b945;
  border-radius: 0 9px 9px 0;
  background: #fffaf0;
}

.chat-summary-list__citation p { margin: 0; color: #294e55; font-weight: 700; line-height: 1.45; }
.chat-summary-list__citation mark { padding: 1px 4px; color: #4b3563; border-radius: 4px; background: #eadcf8; font-weight: 900; }
.chat-summary-list__citation footer { color: #637a84; font-size: .68rem; font-weight: 700; }

.chat-summary-list__errors {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
}

.chat-summary-list__errors > strong {
  color: #a9433d;
  font-size: .64rem;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.chat-summary-list__errors > span {
  padding: 3px 7px;
  border: 1px solid #e8b6b1;
  border-radius: 999px;
  color: #913d37;
  background: #fff1ef;
  font-size: .68rem;
  font-weight: 800;
  line-height: 1.2;
}

.chat-summary-list dl {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
}

.chat-summary-list dl > div {
  min-width: 0;
  padding: 8px 10px;
  border-radius: 10px;
  background: #eef6f8;
}

.chat-summary-list dt {
  color: #6a7e84;
  font-size: .64rem;
  font-weight: 900;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.chat-summary-list dd {
  margin: 2px 0 0;
  color: #173f55;
  font-weight: 850;
  overflow-wrap: anywhere;
}
.chat-summary-question-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.chat-summary-consult-link { flex: 0 0 auto; color: white; margin: 0; padding: 6px 10px; min-height: 32px; font-size: .8rem; line-height: 1.2; border-radius: 8px; white-space: nowrap; }

.chat-summary-tool > footer {
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
  gap: 6px;
  color: #526b73;
}

.chat-summary-tool > footer strong {
  color: #176b87;
  font-size: 1.35rem;
}

@keyframes chat-summary-card-in {
  from {
    opacity: 0;
    transform: translateY(14px) scale(.985);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes chat-summary-item-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes chat-summary-spinner {
  to {
    transform: rotate(360deg);
  }
}

.chat-restart-prompt {
  width: min(100%, 620px);
  max-width: min(96%, 620px);
  margin-inline: auto;
  align-items: center;
  gap: 10px;
  text-align: center;
}

.chat-restart-prompt__actions {
  display: grid;
  width: 100%;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.chat-restart-prompt__actions button {
  display: inline-flex;
  min-height: 42px;
  padding: 8px 12px;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border: 1px solid #bfd4da;
  border-radius: 12px;
  color: #174253;
  background: white;
  cursor: pointer;
  font-weight: 850;
  line-height: 1.25;
  transition: transform .16s ease, border-color .16s ease, background-color .16s ease, box-shadow .16s ease;
}

.chat-restart-prompt__actions button > span {
  flex: 0 0 auto;
  font-size: 1.15em;
  line-height: 1;
}

.chat-restart-prompt__actions button > span svg {
  display: block;
  width: 1em;
  height: 1em;
}

.chat-restart-prompt__actions button:hover:not(:disabled),
.chat-restart-prompt__actions button:focus-visible {
  transform: translateY(-2px);
  border-color: #367e8e;
  box-shadow: 0 6px 14px rgb(25 79 94 / 14%);
  outline: none;
}

.chat-restart-prompt__actions button:disabled {
  cursor: wait;
  opacity: .65;
}

.chat-restart-prompt__same {
  color: white;
  border-color: #176b87;
  background: #176b87;
}

.chat-restart-prompt__same:hover:not(:disabled),
.chat-restart-prompt__same:focus-visible {
  border-color: #10556c;
  background: #105f78;
}

.chat-restart-prompt__new {
  color: #174f5f;
  border-color: #82b9c5;
  background: #e8f6f8;
}

.chat-restart-prompt__new:hover:not(:disabled),
.chat-restart-prompt__new:focus-visible {
  background: #d9f0f3;
}

.chat-restart-prompt__actions .chat-restart-prompt__quit {
  min-height: 36px;
  grid-column: 1 / -1;
  color: #667b82;
  background: transparent;
}

.chat-restart-prompt__actions .chat-restart-prompt__quit:hover:not(:disabled),
.chat-restart-prompt__actions .chat-restart-prompt__quit:focus-visible {
  color: #3e5d66;
  background: #f3f7f8;
}

.chat-restart-prompt__actions .chat-restart-prompt__print {
  min-height: 38px;
  grid-column: 1 / -1;
  color: #174f61;
  border-style: solid;
  background: #f5fafb;
}

.chat-restart-prompt__actions .chat-restart-prompt__share {
  min-height: 38px;
  grid-column: 1 / -1;
  color: #174f61;
  border-color: #82b9c5;
  background: #e8f6f8;
}

.chat-restart-prompt__actions .chat-restart-prompt__challenge-share {
  min-height: 38px;
  grid-column: 1 / -1;
  color: #215f4f;
  border-color: #86b9aa;
  background: #edf8f4;
}

.chat-restart-prompt__actions .chat-restart-prompt__challenge-share:hover:not(:disabled),
.chat-restart-prompt__actions .chat-restart-prompt__challenge-share:focus-visible {
  background: #def2eb;
}

.chat-restart-prompt__actions .chat-restart-prompt__share:hover:not(:disabled),
.chat-restart-prompt__actions .chat-restart-prompt__share:focus-visible {
  background: #d9f0f3;
}

.chat-restart-prompt__actions .chat-restart-prompt__print:hover:not(:disabled),
.chat-restart-prompt__actions .chat-restart-prompt__print:focus-visible {
  border-style: solid;
  background: #e8f4f6;
}

.chat-restart-prompt__error {
  color: #9a403a;
  font-size: .78rem;
  line-height: 1.35;
}

:global(:root[data-theme='dark']) .chat-summary-tool {
  color: #dbe8ea;
  border-color: #3f5e65;
  background:
    linear-gradient(180deg, rgb(27 48 53 / 92%), rgb(20 38 43 / 96%)),
    #172b30;
  box-shadow: 0 8px 26px rgb(0 0 0 / 18%);
}

:global(:root[data-theme='dark']) .chat-summary-loading {
  color: #d9eef1;
  border-color: #3f5e65;
  background: rgb(27 48 53 / 86%);
  box-shadow: 0 8px 24px rgb(0 0 0 / 20%);
}

:global(:root[data-theme='dark']) .chat-summary-loading > span {
  border-color: #39575f;
  border-top-color: #87d6df;
}

:global(:root[data-theme='dark']) .chat-summary-tool > header p {
  color: rgb(255 255 255 / 76%);
}

:global(:root[data-theme='dark']) .chat-summary-tool > header {
  border-bottom-color: #347b87;
  background: linear-gradient(135deg, #1d6175, #2a6f76);
}

:global(:root[data-theme='dark']) .chat-summary-tool h3,
:global(:root[data-theme='dark']) .chat-summary-list__question,
:global(:root[data-theme='dark']) .chat-summary-list dd {
  color: #e8f5f6;
}

:global(:root[data-theme='dark']) .chat-summary-tool > footer,
:global(:root[data-theme='dark']) .chat-summary-list__question span + span {
  color: #b9ccd0;
}

:global(:root[data-theme='dark']) .chat-summary-list__errors > strong {
  color: #ffaaa3;
}

:global(:root[data-theme='dark']) .chat-summary-list__errors > span {
  color: #ffc5c0;
  border-color: #89534e;
  background: #442a29;
}

:global(:root[data-theme='dark']) .chat-summary-tool > header > strong {
  color: white;
  border-color: rgb(255 255 255 / 36%);
  background: rgb(11 35 42 / 34%);
}

:global(:root[data-theme='dark']) .chat-summary-list li {
  border-color: #3c5960;
  background: #1e363b;
}

:global(:root[data-theme='dark']) .chat-summary-list li.is-correct {
  border-color: #326f50;
}

:global(:root[data-theme='dark']) .chat-summary-list li.is-incorrect {
  border-color: #7b443f;
}

:global(:root[data-theme='dark']) .chat-summary-list li.is-heard {
  border-color: #71652f;
}

:global(:root[data-theme='dark']) .chat-summary-list dl > div {
  background: #162a2f;
}

:global(:root[data-theme='dark']) .chat-summary-list dt {
  color: #9db5ba;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__actions button {
  color: #dff3f6;
  border-color: #4a6870;
  background: #162a2f;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__same {
  color: white;
  border-color: #2c839d;
  background: #176b87;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__new {
  color: #dff3f6;
  border-color: #497f89;
  background: #23434a;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__same:hover:not(:disabled),
:global(:root[data-theme='dark']) .chat-restart-prompt__same:focus-visible {
  background: #105f78;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__new:hover:not(:disabled),
:global(:root[data-theme='dark']) .chat-restart-prompt__new:focus-visible {
  background: #2b5058;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__actions .chat-restart-prompt__quit {
  color: #b5c8cc;
  background: transparent;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__actions .chat-restart-prompt__quit:hover:not(:disabled),
:global(:root[data-theme='dark']) .chat-restart-prompt__actions .chat-restart-prompt__quit:focus-visible {
  color: #d7e8eb;
  background: #203a40;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__actions .chat-restart-prompt__print {
  color: #cce9ed;
  border-color: #52737a;
  background: #1b3439;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__actions .chat-restart-prompt__challenge-share {
  color: #d1eee4;
  border-color: #477b6c;
  background: #1d3c34;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__actions .chat-restart-prompt__challenge-share:hover:not(:disabled),
:global(:root[data-theme='dark']) .chat-restart-prompt__actions .chat-restart-prompt__challenge-share:focus-visible {
  background: #285047;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__actions .chat-restart-prompt__print:hover:not(:disabled),
:global(:root[data-theme='dark']) .chat-restart-prompt__actions .chat-restart-prompt__print:focus-visible {
  background: #27474e;
}

:global(:root[data-theme='dark']) .chat-restart-prompt__error {
  color: #efaaa4;
}

.chat-composer {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px;
  border-top: 1px solid #d4e1e6;
  background: white;
}

.chat-composer__guidance {
  flex: 0 0 100%;
  margin: 0;
  color: var(--text-muted, #405853);
  font-size: .8rem;
  line-height: 1.4;
}

:global(:root[data-theme='dark'] .chat-composer__guidance) {
  color: #c3d8d3;
}
.chat-composer__help-actions{display:flex;grid-column:1/-1;flex-wrap:wrap;gap:7px}.chat-composer__help-actions button{min-height:34px;padding:6px 10px;border:1px solid color-mix(in srgb,var(--coach-color,#295f72) 35%,#c7d6d9);border-radius:999px;color:color-mix(in srgb,var(--coach-color,#295f72) 78%,#233b43);background:color-mix(in srgb,var(--coach-color,#295f72) 7%,white);font-size:.78rem}.chat-composer__help-actions button:hover,.chat-composer__help-actions button:focus-visible{background:color-mix(in srgb,var(--coach-color,#295f72) 14%,white)}

.chat-answer-control {
  position: relative;
  min-width: 0;
  flex: 1;
}

.chat-composer input {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 1px solid #bfd0d7;
  border-radius: 12px;
}

.chat-answer-control__prefix {
  position: absolute;
  z-index: 1;
  top: 50%;
  left: 14px;
  color: #405853;
  font-weight: 800;
  pointer-events: none;
  transform: translateY(-50%);
}

.chat-answer-control.has-prefix input {
  padding-inline-start: 4.4rem;
}

:global(:root[data-theme='dark']) .chat-answer-control__prefix {
  color: #c3d8d3;
}

.chat-composer button {
  padding: 0 18px;
  border: 0;
  border-radius: 12px;
  color: white;
  background: #176b87;
  cursor: pointer;
}

.chat-composer button:disabled {
  cursor: not-allowed;
  opacity: .5;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}

@media (max-width: 760px) {
  .chat-overlay {
    display: block;
    overflow: hidden;
    padding: 0;
  }

  .chat-dialogs,
  .chat-dialogs--with-help {
    display: grid;
    width: 100vw;
    height: 100vh;
    height: 100dvh;
    grid-template-columns: minmax(0, 1fr);
    grid-auto-rows: 100vh;
    grid-auto-rows: 100dvh;
    gap: 0;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior-y: contain;
    scroll-behavior: smooth;
    scroll-snap-type: y mandatory;
    scrollbar-width: none;
  }

  .chat-dialogs::-webkit-scrollbar {
    display: none;
  }

  .chat-dialog {
    width: 100%;
    height: 100vh;
    height: 100dvh;
    min-height: 100vh;
    min-height: 100dvh;
    flex: none;
    border: 0;
    border-radius: 0;
    scroll-snap-align: start;
    scroll-snap-stop: always;
  }

  .chat-dialogs :deep(:is(.coach-help-panel, .infinitive-help)) {
    width: 100%;
    height: 100vh;
    height: 100dvh;
    min-width: 0;
    min-height: 100vh;
    min-height: 100dvh;
    overflow: hidden;
    border: 0;
    border-radius: 0;
    scroll-snap-align: start;
    scroll-snap-stop: always;
  }

  .chat-dialogs :deep(.infinitive-help) { overflow-y: auto; }

  .chat-dialogs :deep(.coach-help-header),
  .chat-dialogs :deep(.coach-help-footer) {
    border-radius: 0;
  }

  .chat-dialogs :deep(.coach-help-header) {
    padding-top: max(34px, calc(18px + env(safe-area-inset-top)));
  }

  .chat-dialogs :deep(.coach-help-footer) {
    padding-bottom: max(16px, env(safe-area-inset-bottom));
  }

  .chat-message--mobile-help-hint {
    display: grid;
    border: 1px solid #a9dfbe;
    color: #17613d;
    background: #d9f6e5;
    font-weight: 800;
  }

  .chat-header {
    padding-top: max(12px, env(safe-area-inset-top));
  }

  .chat-composer {
    padding-bottom: max(16px, env(safe-area-inset-bottom));
  }
}

@media (max-width: 600px) {
  .chat-dialogs,
  .chat-dialogs--with-help {
    width: 100vw;
    height: 100vh;
    height: 100dvh;
  }

  .chat-dialog {
    height: 100vh;
    height: 100dvh;
    border-radius: 0;
  }

  .chat-thread {
    padding: 16px;
  }

  .chat-latest-help {
    right: 12px;
    bottom: 12px;
  }

  .chat-latest-help--above-composer {
    bottom: 80px;
  }

  .chat-summary-tool {
    width: 100%;
    margin-inline: 0;
    padding: 13px;
  }

  .chat-summary-list li {
    grid-template-columns: 30px minmax(0, 1fr);
  }

  .chat-summary-list dl {
    grid-template-columns: 1fr;
  }

  .chat-restart-prompt__actions {
    grid-template-columns: 1fr;
  }

  .chat-restart-prompt__actions .chat-restart-prompt__quit {
    grid-column: auto;
  }

  .chat-restart-prompt__actions .chat-restart-prompt__print {
    grid-column: auto;
  }

  .chat-restart-prompt__actions .chat-restart-prompt__share {
    grid-column: auto;
  }

  .chat-restart-prompt__actions .chat-restart-prompt__challenge-share {
    grid-column: auto;
  }

  .coach-avatar {
    width: 94px;
    height: 94px;
  }

  .chat-header {
    padding: max(12px, env(safe-area-inset-top)) 12px 12px;
    gap: 9px;
  }

  .chat-header__actions {
    gap: 3px;
  }

  .chat-instruction {
    padding: 11px 16px;
    flex-wrap: wrap;
    gap: 4px 10px;
  }

  .chat-close-confirmation__actions {
    flex-direction: column;
  }
}

@media (min-width: 601px) and (max-width: 1024px) {
  .chat-restart-prompt__actions {
    grid-template-columns: minmax(0, 1fr);
  }

  .chat-restart-prompt__actions .chat-restart-prompt__quit,
  .chat-restart-prompt__actions .chat-restart-prompt__challenge-share,
  .chat-restart-prompt__actions .chat-restart-prompt__share,
  .chat-restart-prompt__actions .chat-restart-prompt__print {
    grid-column: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .chat-dialogs,
  .chat-help-enter-active,
  .chat-help-leave-active,
  .chat-summary-tool,
  .chat-summary-list li,
  .chat-summary-loading > span {
    transition: none;
    animation: none;
    opacity: 1;
    transform: none;
  }
}
</style>
