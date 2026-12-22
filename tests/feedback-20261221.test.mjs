import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { validateAnswer, validateConjugationAnswer, findConjugationSpacingIssue } from '../shared/utils/answer.ts'
import { learnerErrorDetails } from '../shared/utils/learner-error-diagnostics.ts'
import { subjectPronounIssue, subjectPronounFeedback } from '../shared/utils/subject-pronoun-feedback.ts'
import { conjugationInputGuidance } from '../shared/utils/conjugation-input-guidance.ts'
import { conjugationOpeningReminder } from '../shared/utils/coach-learning-guidance.ts'
import { coachHelpQuestionVariables } from '../shared/utils/coach-help.ts'
import { condensedConjugationExample } from '../shared/utils/condensed-conjugation-example.ts'
import { SUPPORTED_LOCALES } from '../shared/i18n/locales.ts'
import { preventSubmitWhileComposing } from '../shared/utils/exercise-input.ts'

const fixtures = JSON.parse(readFileSync(new URL('./fixtures/feedback-2026-12-21.json', import.meta.url), 'utf8'))
const question = id => fixtures[id].currentQuestion
const values = (id, locale = 'fr') => {
  const f = fixtures[id]
  return coachHelpQuestionVariables(f.currentQuestion, f.currentVerb, f.currentTense, locale)
}
const plain = html => html.replace(/<[^>]*>/gu, ' ').replace(/\s+/gu, ' ').trim()

test('#1087 : Entrée pendant une composition valide le texte sans envoyer la réponse', () => {
  for (const [isComposing, keyCode, expected] of [[true, 13, true], [false, 229, true], [false, 13, false]]) {
    let prevented = false
    preventSubmitWhileComposing({ isComposing, keyCode, preventDefault() { prevented = true } })
    assert.equal(prevented, expected)
  }
})

test('#924/#1007 : la ponctuation terminale facultative ne pénalise pas une bonne conjugaison', () => {
  for (const [id, base] of [[924, 'Nous avons pris'], [924, 'Nous avons pris une canne'], [1007, 'Dors']]) {
    for (const mark of ['', '.', '!', '?', '…', '...', ' !', '\u00a0!', '\u202f!', ' !? ']) {
      const answer = `${base}${mark}`
      assert.equal(validateConjugationAnswer(answer, question(id)).isCorrect, true, answer)
      assert.equal(findConjugationSpacingIssue(answer, question(id)), null, answer)
      assert.deepEqual(learnerErrorDetails(answer, question(id)), [], `aucun faux diagnostic : ${answer}`)
    }
  }
  // Le moteur d’identification garde sa comparaison ; la tolérance est propre à la conjugaison.
  assert.equal(validateAnswer('indicatif.', ['indicatif']).isCorrect, false)
  const passive = { pronom: 'les fruits', mode: 'indicatif', reponses: ['Les fruits furent pelés.'] }
  for (const answer of ['Les fruits furent pelés', 'Les fruits furent pelés !']) {
    assert.equal(validateConjugationAnswer(answer, passive).isCorrect, true)
    assert.deepEqual(learnerErrorDetails(answer, passive), [])
  }
})

test('la tolérance terminale conserve les erreurs grammaticales, les accents et les frontières entre mots', () => {
  const cases = [
    ['Nous avons pri.', question(924), 'compound.participle_form'],
    ['Nousavonspris.', question(924), 'orthography.punctuation'],
    ['Dort!', question(1007), 'person.impossible_ending'],
    ['Elle a oublie.', { pronom: 'elle', mode: 'indicatif', isCompound: true, reponses: ['elle a oublié'] }, 'orthography.accent'],
    ['j ai aimé.', { pronom: 'je', mode: 'indicatif', isCompound: true, reponses: ["j'ai aimé"] }, 'orthography.punctuation'],
    ['Lève toi!', { pronom: 'tu', mode: 'impératif', reponses: ['lève-toi !'] }, 'orthography.punctuation'],
  ]
  for (const [answer, q, code] of cases) {
    assert.equal(validateConjugationAnswer(answer, q).isCorrect, false, answer)
    assert.ok(learnerErrorDetails(answer, { ...q, reponsesPourCorrige: q.reponses }).some(detail => detail.code === code), answer)
  }
  assert.equal(validateConjugationAnswer('Nousavonspris.', question(924)).reason, 'incorrect-word-spacing')
  assert.equal(validateConjugationAnswer('Dors;!', question(1007)).isCorrect, false)
})

test('#1045 : le sujet imposé reste exigé sans présenter une bonne forme verbale comme une autre conjugaison', () => {
  const q = question(1045)
  for (const answer of ['il dormît', 'il dormît.']) {
    assert.equal(validateConjugationAnswer(answer, q).isCorrect, false)
    const issue = subjectPronounIssue(answer, q)
    assert.deepEqual(issue, { kind: 'mismatch', expected: 'elle', learner: 'il' })
    const details = learnerErrorDetails(answer, q)
    assert.deepEqual(details.map(d => d.code), ['person.other_form'])
    assert.equal(details[0].message, 'La conjugaison du verbe est correcte. La consigne demande le sujet « elle » : écris ce sujet plutôt que « il ».')
    assert.doesNotMatch(details[0].message, /La forme verbale correspond à/u)
    for (const locale of SUPPORTED_LOCALES) {
      const message = subjectPronounFeedback(issue, locale)
      assert.ok(message.includes('elle') && message.includes('il'), locale)
      if (locale !== 'fr') assert.doesNotMatch(message, /La conjugaison|La consigne/u)
    }
  }
  assert.equal(validateConjugationAnswer('elle dormît.', q).isCorrect, true)
  assert.equal(subjectPronounIssue('il dormit', q), null, 'ne pas masquer l’accent erroné')
  const agreement = { ...q, mode: 'indicatif', isCompound: true, reponses: ['elle est arrivée'] }
  assert.equal(subjectPronounIssue('il est arrivé', agreement), null, 'ne pas accepter ou masquer un autre accord')
})

test('#920 : les consignes de saisie expliquent le sujet, les formes non personnelles et le complément', () => {
  const imperative = conjugationInputGuidance(question(920), 'fr')
  assert.match(imperative, /sans pronom sujet/u)
  assert.match(imperative, /Garde les pronoms nécessaires.*lève-toi/u)
  assert.match(imperative, /complément déjà affiché est facultatif/u)
  assert.equal(validateConjugationAnswer('ayons aimé', question(920)).isCorrect, true)
  assert.match(conjugationOpeningReminder(question(920)), /n'écris pas le pronom/u)
  assert.match(conjugationInputGuidance(question(924), 'fr'), /Écris le pronom sujet et le verbe/u)
  for (const mode of ['participe', 'infinitif', 'gérondif']) {
    assert.match(conjugationInputGuidance({ mode, pronom: 'nous' }, 'fr'), /seulement la forme demandée, sans pronom sujet/u)
  }
  for (const locale of SUPPORTED_LOCALES) for (const q of [question(920), question(924), { mode: 'participe' }]) {
    const guidance = conjugationInputGuidance(q, locale)
    assert.ok(guidance.length > 20)
    if (locale !== 'fr') assert.doesNotMatch(guidance, /Écris|Garde les pronoms|déjà affiché/u)
  }
})

test('#976 : les exemples du subjonctif présent respectent la personne et les deux radicaux du modèle', () => {
  const subjects = ['je', 'tu', 'il', 'elle', 'on', 'iel', 'nous', 'vous', 'ils', 'elles', 'iels']
  const expected = ['chante', 'chantes', 'chante', 'chante', 'chante', 'chante', 'chantions', 'chantiez', 'chantent', 'chantent', 'chantent']
  for (const [i, subject] of subjects.entries()) {
    const result = condensedConjugationExample('subjonctif', 'présent', { infinitif: 'douer', groupeConjugaison: 1 }, subject)
    assert.ok(result.example.endsWith(`${/^[aeiouy]/u.test(subject) ? 'qu’' : 'que '}${subject} ${expected[i]}`), result.example)
    assert.doesNotMatch(result.example, /doue/u)
  }
  for (const [subject, expected] of [['il', 'qu’il prenne'], ['nous', 'que nous prenions'], ['vous', 'que vous preniez'], ['elles', 'qu’elles prennent']]) {
    const result = condensedConjugationExample('subjonctif', 'présent', { infinitif: 'voir', groupeConjugaison: 3 }, subject)
    assert.ok(result.example.endsWith(expected), result.example)
    assert.ok(result.example.startsWith(subject === 'nous' || subject === 'vous' ? 'nous prenons' : 'ils prennent'))
  }
  for (const locale of SUPPORTED_LOCALES) {
    assert.match(plain(values(976, locale).condensedTenseRuleHelp), /qu’il chante/u)
    assert.doesNotMatch(plain(values(976, locale).condensedTenseRuleHelp), /que nous chantions|qu.il doue/u)
  }
})

test('le subjonctif imparfait respecte aussi la personne et les quatre séries du passé simple', () => {
  for (const [infinitif, reference, subject, expected] of [
    ['douer', 'doua', 'il', 'qu’il chantât'], ['douer', 'doua', 'nous', 'que nous chantassions'],
    ['dormir', 'dormit', 'elle', 'qu’elle finît'], ['vouloir', 'voulut', 'vous', 'que vous courussiez'],
    ['venir', 'vint', 'ils', 'qu’ils tinssent'],
  ]) {
    const result = condensedConjugationExample('subjonctif', 'imparfait', { infinitif, groupeConjugaison: infinitif === 'douer' ? 1 : 3 }, subject, reference)
    assert.ok(result.example.endsWith(expected), result.example)
    assert.notEqual(result.infinitive, infinitif)
  }
})

test('#1041 : une forme repère masquée donne une démarche utilisable sans révéler la réponse', () => {
  for (const locale of SUPPORTED_LOCALES) {
    const html = values(1041, locale).completeAdviceHelp
    const text = plain(html)
    assert.doesNotMatch(text, /achèterai|J’ forme à trouver|Apprends-la par cœur/u)
    const reference = html.match(/<blockquote><strong>Forme repère<\/strong>([\s\S]*?)<\/blockquote>/u)?.[1]
    assert.ok(reference)
    assert.doesNotMatch(reference, /<kbd>|Apprends-la/u)
    if (locale === 'fr') assert.match(text, /Consulte le verbe pour la mémoriser/u)
    else assert.doesNotMatch(text, /Consulte le verbe pour la mémoriser/u)
    assert.match(html, /achèteras|achètera/u, 'conserver les autres personnes du tableau')
  }
})
