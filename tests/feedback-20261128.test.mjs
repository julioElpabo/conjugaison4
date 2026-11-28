import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { coachHelpQuestionVariables, renderCoachHelpContent, literaryIdentificationCoachHelpBlocks } from '../shared/utils/coach-help.ts'
import { allophoneAdviceHelpBlocks, conjugationOpeningReminder, identificationHelpTitle, identificationTenseHelpBlock } from '../shared/utils/coach-learning-guidance.ts'
import { buildCompleteConjugationAdviceHtml, buildConjugationBaseHtml } from '../shared/utils/conjugation-help.ts'
import { validateConjugationAnswer } from '../shared/utils/answer.ts'
import { formatNonFiniteQuestion } from '../server/services/non-finite-formatter.ts'
import { SUPPORTED_LOCALES } from '../shared/i18n/locales.ts'
import { condensedConjugationExample } from '../shared/utils/condensed-conjugation-example.ts'

const fixtures = JSON.parse(readFileSync(new URL('./fixtures/feedback-2026-11-28.json', import.meta.url), 'utf8'))
const parts = id => { const f = fixtures[id]; return [f.currentQuestion, f.currentVerb, f.currentTense] }
const plain = html => html.replace(/<[^>]*>/gu, ' ').replace(/\s+/gu, ' ').trim()
const values = (id, locale = 'fr') => coachHelpQuestionVariables(...parts(id), locale)

test('#831 : le passé simple montre la bonne personne et la série, avec un autre verbe', () => {
  const html = values(831).condensedTenseRuleHelp
  assert.match(html, /chant- \+ -âmes = nous chantâmes/u)
  assert.doesNotMatch(html, /chantèrent|allâmes/u)
  for (const [infinitif, reference, expected] of [['prendre', 'prit', 'finirent'], ['vouloir', 'voulut', 'coururent'], ['venir', 'vint', 'tinrent']]) {
    const example = condensedConjugationExample('indicatif', 'passé simple', { infinitif, groupeConjugaison: 3 }, 'ils', reference)
    assert.match(example.example, new RegExp(`ils ${expected}$`, 'u'))
    assert.notEqual(example.infinitive, infinitif)
  }
})

test('#891 : le modèle du temps composé respecte vous, sans livrer voulu', () => {
  for (const locale of SUPPORTED_LOCALES) {
    const html = values(891, locale).condensedTenseRuleHelp
    assert.match(html, /vous avez chanté/u)
    assert.doesNotMatch(html, /il a chanté|voulu/u)
  }
  assert.match(values(901).condensedTenseRuleHelp, /arriver/u)
  assert.match(values(901).condensedTenseRuleHelp, /tu étais \+ arrivé = tu étais arrivé/u)
  assert.doesNotMatch(values(901).condensedTenseRuleHelp, /verbe « chanter »/u)
})

test('#839, #895, #904 : la construction est illustrée sans donner la réponse demandée', () => {
  for (const [id, pattern] of [[839, /pren- \+ -ez = vous prenez/u], [895, /fin- \+ -irent = ils finirent/u], [904, /pren- \+ -ais = je prenais/u]]) {
    const html = values(id).completeAdviceHelp
    assert.match(html, pattern)
    for (const answer of parts(id)[0].reponsesPourCorrige) assert.ok(!plain(html).includes(answer))
  }
})

test('#855, #905 : aucune instruction ne demande de mémoriser une forme masquée', () => {
  assert.match(plain(values(855).completeAdviceHelp), /Consulte le verbe/u)
  assert.match(plain(values(905).completeAdviceHelp), /Consulte le verbe/u)
  for (const id of [855, 905]) assert.doesNotMatch(plain(values(id).completeAdviceHelp), /il forme à trouver|Apprends cette forme comme un modèle:?[ ]*forme à trouver/u)
})

test('#887 : une aide allophone courte fonctionne avant la première erreur, dans les sept langues', () => {
  const titles = new Set()
  for (const locale of SUPPORTED_LOCALES) {
    const blocks = allophoneAdviceHelpBlocks(...parts(887), locale)
    titles.add(blocks[1].title)
    const html = blocks.map(b => renderCoachHelpContent(b.content, values(887, locale))).join('')
    assert.ok((html.match(/<li>/gu) || []).length <= 6)
    assert.match(html, /elles ont chanté/u)
    assert.doesNotMatch(html, /elles ont payé|forme à trouver|<table>|<mark>/u)
    if (locale !== 'fr') assert.doesNotMatch(html, /Conjugue|Ajoute le|Une étape/u)
  }
  assert.equal(titles.size, 6)
})

test('l’aide allophone conserve les accords avec être, avec un COD avant et avec un verbe pronominal', () => {
  const [question, verb, tense] = parts(887)
  const content = (q, v = verb) => plain(allophoneAdviceHelpBlocks(q, v, tense, 'fr')[1].content)
  assert.match(content({ ...question, preferredAuxiliary: 'être', conjugaison1: 'sont arrivées' }, { ...verb, auxiliaire: 'être' }), /s’accorde avec le sujet/u)
  assert.match(content({ ...question, complementFunction: 'cod', complementPosition: 'before', complement: 'les factures' }), /complément placé avant : les factures/u)
  assert.match(content({ ...question, infinitif: 'se laver' }, { ...verb, infinitif: 'se laver', typePronominal: 'reflechi', auxiliaire: 'être' }), /rôle de se/u)
})

test('#918 : une question de mode et temps dispose de repères de temps en plus des quatre modes', () => {
  for (const locale of SUPPORTED_LOCALES) {
    assert.ok(identificationHelpTitle(locale))
    const block = identificationTenseHelpBlock(locale)
    assert.match(block.content, /il chantait/u)
    assert.match(block.content, /il chantera/u)
    assert.match(block.content, /il chanterait/u)
    assert.match(block.content, /il avait chanté/u)
    assert.match(block.content, /qu’il chantât/u)
    assert.doesNotMatch(block.content, /ils iraient/u)
  }
  assert.equal(literaryIdentificationCoachHelpBlocks().length, 2, 'le guide littéraire des modes est conservé')
})

test('#879 : le participe passé seul ne demande ni pronom ni auxiliaire, y compris les anciens questionnaires', () => {
  const [question, verb, tense] = parts(879)
  assert.equal(conjugationOpeningReminder(question), '')
  for (const isCompound of [true, false]) {
    const q = { ...question, isCompound }
    const advice = buildCompleteConjugationAdviceHtml(q, verb, tense)
    assert.match(advice, /Participe passé/u)
    assert.doesNotMatch(advice, /auxiliaire|ayant|Écris le sujet/u)
    assert.doesNotMatch(buildConjugationBaseHtml(q, verb, tense), /ayant|auxiliaire/u)
    assert.equal(validateConjugationAnswer('fini', q).isCorrect, true)
    assert.equal(validateConjugationAnswer('ayant fini', q).isCorrect, false)
  }
  const generated = formatNonFiniteQuestion({ id: 49, infinitif: 'finir', participe_passe: 'fini', participe_present: 'finissant', auxiliaire_participe_present: 'ayant' }, { id: 21, name: 'passé', mode_name: 'participe', is_compound: 1 })
  assert.equal(generated.isCompound, false)
  assert.deepEqual(generated.reponses, ['Fini'])
  assert.match(conjugationOpeningReminder(parts(883)[0]), /pronom/u)
  const allophone = allophoneAdviceHelpBlocks(question, verb, tense, 'fr')[1].content
  assert.match(allophone, /chanter → chanté/u)
  assert.doesNotMatch(allophone, /auxiliaire|ayant|avec <strong><\/strong>/u)
  for (const [mode, time] of [['infinitif', 'présent'], ['infinitif', 'passé'], ['participe', 'présent'], ['gérondif', 'passé']]) {
    const html = allophoneAdviceHelpBlocks({ ...question, mode, temps: time }, verb, tense, 'fr')[1].content
    assert.doesNotMatch(html, /avec <strong><\/strong>|forme à trouver/u)
  }
})

test('les modèles variables gardent le choix selon le sens, et le modèle préféré reste respecté', () => {
  const [question, verb, tense] = parts(901)
  const html = allophoneAdviceHelpBlocks({ ...question, preferredAuxiliary: undefined, auxiliaryChoices: ['avoir', 'être'] }, verb, tense, 'fr')[1].content
  assert.match(html, /Choisis avoir ou être selon le sens/u)
  const preferred = allophoneAdviceHelpBlocks({ ...question, preferredAuxiliary: 'être', auxiliaryChoices: ['avoir', 'être'] }, verb, tense, 'fr')[1].content
  assert.match(preferred, /Conjugue <strong>être/u)
})

test('#861 reste non confirmé ; #883 protège elle finit et rejette elle finis', () => {
  const [question] = parts(883)
  assert.equal(validateConjugationAnswer('elle finit', question).isCorrect, true)
  assert.equal(validateConjugationAnswer('elle finis', question).isCorrect, false)
  const example = condensedConjugationExample('indicatif', 'présent', { infinitif: 'grandir', groupeConjugaison: 2 }, 'elle')
  assert.equal(example.example, 'elle finit')
})
