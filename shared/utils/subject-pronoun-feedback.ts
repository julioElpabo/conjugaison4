import { normalizeAnswer } from './answer'
import type { AppLocale } from '../i18n/locales'

const subjects = new Set(['je', 'j', 'tu', 'il', 'elle', 'iel', 'on', 'nous', 'vous', 'ils', 'elles', 'iels'])

export interface SubjectPronounIssue {
  kind: 'typo' | 'mismatch'
  learner: string
  expected: string
}

function splitSubject(value: string) {
  const normalized = normalizeAnswer(value, { ignoreWhitespace: false }).replace(/^(?:que\s+|qu')/u, '')
  const match = normalized.match(/^([\p{L}]+)(?:\s+|')(.+)$/u)
  return match ? { subject: match[1]!, rest: match[2]! } : null
}

function oneEditApart(left: string, right: string) {
  if (Math.abs(left.length - right.length) > 1) return false
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    if (left[index] === right[index]) continue
    return left.slice(index + Number(left.length >= right.length)) === right.slice(index + Number(right.length >= left.length))
  }
  return false
}

/** Une aide sur le sujet seulement si toute la partie verbale est déjà correcte. */
export function subjectPronounIssue(answer: string, question: { reponses: readonly string[], pronom?: string, mode?: string }): SubjectPronounIssue | null {
  if (question.mode?.toLocaleLowerCase('fr') === 'impératif' || !subjects.has(question.pronom || '')) return null
  const learner = splitSubject(answer)
  if (!learner) return null
  for (const candidate of question.reponses) {
    const expected = splitSubject(candidate)
    if (!expected || !subjects.has(expected.subject) || expected.subject === learner.subject
        || [expected.subject, learner.subject].every(subject => subject === 'je' || subject === 'j')
        || normalizeAnswer(learner.rest, { ignoreTerminalPunctuation: true }) !== normalizeAnswer(expected.rest, { ignoreTerminalPunctuation: true })) continue
    if (subjects.has(learner.subject)) return { kind: 'mismatch', learner: learner.subject, expected: question.pronom! }
    if (oneEditApart(learner.subject, expected.subject)) return { kind: 'typo', learner: learner.subject, expected: question.pronom! }
  }
  return null
}

export function subjectPronounFeedback(issue: SubjectPronounIssue, locale: AppLocale = 'fr') {
  const values: Record<string, string> = {
    fr: issue.kind === 'typo'
      ? `La conjugaison du verbe est correcte. Vérifie le pronom : écris « ${issue.expected} » plutôt que « ${issue.learner} ».`
      : `La conjugaison du verbe est correcte. La consigne demande le sujet « ${issue.expected} » : écris ce sujet plutôt que « ${issue.learner} ».`,
    en: `The verb form is correct. The task asks for the subject “${issue.expected}”: use it instead of “${issue.learner}”.`,
    de: `Die Verbform ist richtig. Die Aufgabe verlangt das Subjekt „${issue.expected}“: Schreibe es statt „${issue.learner}“.`,
    it: `La forma verbale è corretta. La consegna richiede il soggetto « ${issue.expected} »: scrivilo al posto di « ${issue.learner} ».`,
    es: `La forma verbal es correcta. La consigna pide el sujeto « ${issue.expected} »: escríbelo en lugar de « ${issue.learner} ».`,
    nl: `De werkwoordsvorm is juist. De opdracht vraagt het onderwerp “${issue.expected}”: schrijf dat in plaats van “${issue.learner}”.`,
  }
  return values[locale === 'nl-NL' ? 'nl' : locale] || values.fr!
}
