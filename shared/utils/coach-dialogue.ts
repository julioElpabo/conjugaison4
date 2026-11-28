import type {
  CoachEvent,
  CoachMedia,
  CoachMessageContext,
  CoachProfile,
  CoachReaction,
} from '../types/coach'

const PLACEHOLDER = /\{([a-zA-Z]+)\}/gu

export const COACH_PLACEHOLDERS = [
  'instruction', 'verb', 'complement', 'participle', 'gender', 'number', 'mode', 'tense',
  'expectedAnswer', 'score', 'correctCount', 'questionCount', 'questionNumber',
] as const

export function renderCoachTemplate(template: string, context: CoachMessageContext): string {
  return template.replace(PLACEHOLDER, (match, key: keyof CoachMessageContext) => {
    const value = context[key]
    return value === undefined || value === null || value === '' ? match : String(value)
  })
}

export function unknownCoachPlaceholders(template: string): string[] {
  const allowed = new Set<string>(COACH_PLACEHOLDERS)
  return [...template.matchAll(PLACEHOLDER)]
    .map(match => match[1] || '')
    .filter((key, index, values) => !allowed.has(key) && values.indexOf(key) === index)
}

export function missingCoachPlaceholders(template: string, context: CoachMessageContext): string[] {
  const allowed = new Set<string>(COACH_PLACEHOLDERS)
  return [...template.matchAll(PLACEHOLDER)]
    .map(match => match[1] || '')
    .filter((key, index, values) => {
      if (values.indexOf(key) !== index) return false
      if (!allowed.has(key)) return true
      const value = context[key as keyof CoachMessageContext]
      return value === undefined || value === null || value === ''
    })
}

function canRenderCoachTemplate(template: string, context: CoachMessageContext): boolean {
  return missingCoachPlaceholders(template, context).length === 0
}

function weightedChoice<T extends { weight: number }>(items: T[], random: () => number): T | undefined {
  const total = items.reduce((sum, item) => sum + Math.max(1, item.weight), 0)
  if (!total) return undefined
  let cursor = random() * total
  for (const item of items) {
    cursor -= Math.max(1, item.weight)
    if (cursor < 0) return item
  }
  return items.at(-1)
}

function uniformChoice<T>(items: T[], random: () => number): T | undefined {
  if (!items.length) return undefined
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))]
}

export function coachMediaEvent(eventType: CoachEvent): CoachEvent {
  if (['correct-alternative', 'streak', 'finish'].includes(eventType)) return 'correct'
  if (['cod-before', 'cod-after', 'coi'].includes(eventType)) return 'incorrect'
  return eventType
}

/** La fin de l’exercice a sa propre pause ; les séries partagent celle des réussites. */
export function coachMediaCooldownKey(eventType: CoachEvent): CoachEvent {
  return eventType === 'finish' ? 'finish' : coachMediaEvent(eventType)
}

export function coachMediaRule(coach: CoachProfile, eventType: CoachEvent) {
  return coach.rules.find(item => item.eventType === eventType)
    ?? coach.rules.find(item => item.eventType === coachMediaEvent(eventType))
}

export function createCoachReaction(
  coach: CoachProfile,
  eventType: CoachEvent,
  context: CoachMessageContext = {},
  options: { random?: () => number, allowMotion?: boolean, mediaAllowed?: boolean, animatedOnly?: boolean, excludeMediaIds?: readonly number[], allowedReplyIds?: readonly number[], mediaUsage?: ReadonlyMap<number, number> } = {}
): CoachReaction {
  const random = options.random ?? Math.random
  const allowedReplyIds = options.allowedReplyIds ? new Set(options.allowedReplyIds) : null
  const replies = coach.replies.filter(reply => reply.isActive
    && reply.eventType === eventType
    && (!allowedReplyIds || allowedReplyIds.has(reply.id))
    && canRenderCoachTemplate(reply.content, context))
  const reply = weightedChoice(replies, random)
  const result: CoachReaction = {
    text: reply ? renderCoachTemplate(reply.content, context) : '',
    ...(reply ? { replyId: reply.id } : {}),
  }
  if (!reply) return result

  const rule = coachMediaRule(coach, eventType)
  if (!options.mediaAllowed || !rule) return result

  const mediaEvent = coachMediaEvent(eventType)
  const exactAssignments = coach.assignments.filter(item => item.isActive && item.eventType === eventType)
  const assignments = exactAssignments.length
    ? exactAssignments
    : coach.assignments.filter(item => item.isActive && item.eventType === mediaEvent)
  const candidates = assignments.flatMap((assignment) => {
    const media = coach.media.find(item => item.id === assignment.mediaId)
    if (!media || !media.isActive || media.safetyStatus !== 'approved' || media.rightsStatus !== 'verified') return []
    if (options.animatedOnly && media.mediaType !== 'animation' && media.mediaType !== 'video') return []
    if (options.allowMotion === false && (media.mediaType === 'animation' || media.mediaType === 'video')) return []
    return [{ media, weight: assignment.weight }]
  })
  const excluded = new Set(options.excludeMediaIds || [])
  const mediaGroups = [
    {
      type: 'animation',
      probability: rule.animationProbability ?? rule.mediaProbability,
      candidates: candidates.filter(item => item.media.mediaType === 'animation' || item.media.mediaType === 'video'),
    },
    {
      type: 'emoji',
      probability: rule.emojiProbability ?? rule.mediaProbability,
      candidates: candidates.filter(item => item.media.mediaType === 'emoji'),
    },
    {
      type: 'other',
      probability: rule.mediaProbability,
      candidates: candidates.filter(item => item.media.mediaType !== 'animation' && item.media.mediaType !== 'video' && item.media.mediaType !== 'emoji'),
    },
  ]

  // One media per bubble: give animations their configured probability, then
  // try emojis/images only if no animation was selected.
  const selectedGroup = mediaGroups.find(group => group.candidates.length
    && group.probability > 0 && random() < Math.min(1, group.probability))
  const freshCandidates = selectedGroup?.candidates.filter(item => !excluded.has(item.media.id)) ?? []
  // Vary within the selected type without excluding its only available GIF.
  const available = freshCandidates.length ? freshCandidates : selectedGroup?.candidates ?? []
  const minimumUsage = available.length ? Math.min(...available.map(item => options.mediaUsage?.get(item.media.id) || 0)) : 0
  const selectable = options.mediaUsage
    ? available.filter(item => (options.mediaUsage!.get(item.media.id) || 0) === minimumUsage)
    : available
  const selected = selectedGroup?.type === 'animation'
    ? uniformChoice(selectable, random)
    : selectedGroup
      ? weightedChoice(selectable, random)
      : undefined
  if (selected) result.media = selected.media
  return result
}

export interface CoachDialogueState {
  usageByEvent: Map<CoachEvent, Map<number, number>>
  lastReplyByEvent: Map<CoachEvent, number>
  lastMediaId?: number
  mediaUsage: Map<number, number>
}

export function createCoachDialogueState(): CoachDialogueState {
  return { usageByEvent: new Map(), lastReplyByEvent: new Map(), mediaUsage: new Map() }
}

export function createVariedCoachReaction(
  coach: CoachProfile,
  eventType: CoachEvent,
  context: CoachMessageContext = {},
  state: CoachDialogueState,
  options: { random?: () => number, allowMotion?: boolean, mediaAllowed?: boolean, animatedOnly?: boolean } = {},
): CoachReaction {
  const eventReplies = coach.replies.filter(reply => reply.isActive
    && reply.eventType === eventType
    && canRenderCoachTemplate(reply.content, context))
  const usage = state.usageByEvent.get(eventType) || new Map<number, number>()
  state.usageByEvent.set(eventType, usage)
  const minimumUsage = eventReplies.length ? Math.min(...eventReplies.map(reply => usage.get(reply.id) || 0)) : 0
  let preferred = eventReplies.filter(reply => (usage.get(reply.id) || 0) === minimumUsage)
  const lastReplyId = state.lastReplyByEvent.get(eventType)
  if (preferred.length > 1 && lastReplyId) preferred = preferred.filter(reply => reply.id !== lastReplyId)

  const reaction = createCoachReaction(coach, eventType, context, {
    ...options,
    allowedReplyIds: preferred.map(reply => reply.id),
    excludeMediaIds: state.lastMediaId ? [state.lastMediaId] : [],
    mediaUsage: state.mediaUsage,
  })
  if (reaction.replyId) {
    usage.set(reaction.replyId, (usage.get(reaction.replyId) || 0) + 1)
    state.lastReplyByEvent.set(eventType, reaction.replyId)
  }
  if (reaction.media) {
    state.lastMediaId = reaction.media.id
    state.mediaUsage.set(reaction.media.id, (state.mediaUsage.get(reaction.media.id) || 0) + 1)
  }
  return reaction
}
