import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { pedagogicalVerbBatch, validatePedagogicalVerbBatch } from '../server/services/pedagogical-verb-batch-20261120.ts'
import { formatConjugationQuestion } from '../server/services/question-formatter.ts'
import { validateConjugationAnswer } from '../shared/utils/answer.ts'
import { diagnoseLearnerError } from '../shared/utils/learner-error-diagnostics.ts'
import { agreePastParticiple } from '../shared/utils/past-participle-agreement.ts'
import { createAuditedVerbBatchImporter } from '../server/services/audited-verb-batch-import.ts'
import audit from '../shared/data/pedagogical-verbs-2026-11-20-audit.json' with { type: 'json' }

const entry = name => pedagogicalVerbBatch.entries.find(item => item.infinitive === name)
const forms = (name, tenseId, personId) => entry(name).rows.find(row => row.tenseId === tenseId && row.personId === personId).forms
const tenses = new Map([[1,['indicatif','présent']], [2,['indicatif','imparfait']], [3,['indicatif','futur']], [4,['indicatif','passé simple']], [5,['indicatif','passé composé']], [6,['indicatif','futur antérieur']], [7,['indicatif','plus-que-parfait']], [8,['indicatif','passé antérieur']], [9,['impératif','présent']], [10,['subjonctif','présent']], [11,['subjonctif','passé']], [14,['conditionnel','présent']], [15,['conditionnel','passé']], [16,['subjonctif','imparfait']], [17,['subjonctif','plus-que-parfait']], [18,['impératif','passé']], [19,['conditionnel','passé 2']]])
function rowFor(item, coordinate) {
  const [mode, tense] = tenses.get(coordinate.tenseId)
  return { id:1,verbe_id:1,personne_id:coordinate.personId,temp_id:coordinate.tenseId,infinitif:item.infinitive,
    auxiliaire:item.auxiliary,participe_passe:item.pastParticiple,temps_name:tense,mode_name:mode,
    is_compound:!['1','2','3','4','9','10','14','16'].includes(String(coordinate.tenseId)),
    conjugaison1:coordinate.forms[0],conjugaison2:coordinate.forms[1]||'',conjugaison3:coordinate.forms[2]||'' }
}

test('les 100 verbes demandés ont 9600 coordonnées contrôlées et 352 compléments', async () => {
  const expected = [...(await readFile(new URL('../docs/100-verbes-a-ajouter-2026-11-20.md',import.meta.url),'utf8')).matchAll(/^\d+\. (.+)$/gm)].map(match=>match[1])
  assert.deepEqual(pedagogicalVerbBatch.requested, expected)
  assert.equal(validatePedagogicalVerbBatch().finiteSlots,9600)
  assert.equal(validatePedagogicalVerbBatch().complements,352)
  assert.deepEqual(audit.errors,[])
  assert.equal(audit.morphalouComparedSlots,4700)
  assert.equal(audit.homographs.length,4)
})

test('une modification d’une conjugaison ou d’un complément invalide le sceau', () => {
  for (const change of [b=>{b.entries[0].rows[0].forms[0]='faux'},b=>{b.entries[0].complements[0].gender='masculin'}]) {
    const changed=structuredClone(pedagogicalVerbBatch);change(changed)
    const importer=createAuditedVerbBatchImporter(changed,audit,{batchId:changed.batchId,baseVerbs:100,requestedLines:100,uniqueSelections:100})
    assert.throws(()=>importer.validate(),/modifié après audit/u)
  }
})

test('les homonymes et les formes irrégulières sont explicites', () => {
  assert.deepEqual(forms('repartir',1,4),['repars'])
  assert.deepEqual(forms('repartir',2,4),['repartais'])
  assert.deepEqual(forms('repartir',10,4),['reparte'])
  assert.deepEqual(forms('repartir',5,4),['suis reparti'])
  assert.deepEqual(forms('ressortir',1,4),['ressors'])
  assert.deepEqual(new Set(forms('ressortir',5,4)),new Set(['ai ressorti','suis ressorti']))
  assert.equal(entry('émettre').pastParticiple,'émis')
  assert.equal(entry('déduire').pastParticiple,'déduit')
  assert.equal(entry('défaire').pastParticiple,'défait')
  assert.equal(entry('hériter').hType,'muet')
  for (const lemma of ['accoucher','empirer']) assert.deepEqual(forms(lemma,5,4),[`ai ${entry(lemma).pastParticiple}`])
  assert.equal(entry('décéder').auxiliary,'être')
  assert.equal(entry('ressortir').auxiliary,'être')
  assert.equal(entry('ressortir').transitivity,'intransitif')
  assert.equal(entry('ressortir').objectSense.auxiliary,'avoir')
  assert.equal(entry('ressortir').objectSense.transitivity,'transitif_direct')
})

test('les rectifications orthographiques attestées sont conservées', () => {
  for(const [lemma,traditional,reformed] of [['accéder','accéderai','accèderai'],['interpréter','interpréterai','interprèterai'],['pénétrer','pénétrerai','pénètrerai']]) {
    assert.ok(forms(lemma,3,4).includes(traditional))
    assert.ok(forms(lemma,3,4).includes(reformed))
  }
})

test('les objets sont liés au sens, sans faux COD de lieu ni faux COI de durée', () => {
  for(const name of ['circuler','décéder','repartir','grouiller','empirer','flotter','pénétrer','régner']) {
    assert.equal(entry(name).complementFunction,null)
    assert.deepEqual(entry(name).complements,[])
  }
  for(const [name,prep] of [['accéder','à'],['bénéficier','de'],['hériter','de'],['repenser','à'],['débattre','de']]) {
    assert.equal(entry(name).complementFunction,'coi');assert.equal(entry(name).preposition,prep)
  }
  for(const name of ['attribuer','confier','destiner']) {
    assert.ok(entry(name).complements.every(c=>c.anteposed===null))
    assert.ok(entry(name).complements.every(c=>/ à | au | aux /u.test(c.text)))
  }
  assert.ok(entry('braquer').complements.every(c=>!/arme|pistolet|fusil/u.test(c.text)))
  assert.equal(entry('émettre').complements.find(c=>c.text==='une hypothèse').anteposed,'l’hypothèse')
})

test('chaque forme affichée par le moteur réel reste validable', () => {
  let checked=0
  for(const item of pedagogicalVerbBatch.entries) for(const coordinate of item.rows) {
    const pronoun=coordinate.tenseId===9||coordinate.tenseId===18?'':['je','tu','il','nous','vous','ils'][coordinate.personId-4]
    const question=formatConjugationQuestion(rowFor(item,coordinate),pronoun)
    for(const answer of question.reponsesPourCorrige) {
      assert.equal(validateConjugationAnswer(answer,question).isCorrect,true,`${item.infinitive} ${coordinate.tenseId}/${coordinate.personId} : ${answer}`)
      assert.deepEqual(diagnoseLearnerError(answer,question),[],answer)
      checked++
    }
  }
  assert.ok(checked>=9600)
})

test('tous les compléments produisent des phrases correctes, et les COD antéposés commandent le bon accord', () => {
  let before=0,after=0
  for(const item of pedagogicalVerbBatch.entries) for(const object of item.complements) {
    const coordinate=item.rows.find(c=>c.tenseId===5&&c.personId===6)
    const base={...rowFor(item,coordinate),complement_phrase:object.text,complement_function:item.complementFunction,complement_preposition:item.preposition}
    const question=formatConjugationQuestion({...base,complement_position:'after'},'il')
    assert.ok(question.reponsesPourCorrige.some(answer=>answer.endsWith(object.text)),item.infinitive)
    for(const answer of question.reponsesPourCorrige)assert.equal(validateConjugationAnswer(answer,question).isCorrect,true,answer)
    after++
    if(item.complementFunction!=='cod'||!object.anteposed)continue
    const beforeQuestion=formatConjugationQuestion({...base,complement_position:'before',complement_anteposed:object.anteposed,complement_relative_pronoun:'que',complement_gender:object.gender,complement_number:object.number},'il')
    const agreed=agreePastParticiple(item.pastParticiple,object.gender,object.number)
    assert.ok(beforeQuestion.reponsesPourCorrige.some(answer=>answer.endsWith(agreed)),`${item.infinitive}/${object.text} : ${beforeQuestion.reponsesPourCorrige}`)
    for(const answer of beforeQuestion.reponsesPourCorrige)assert.equal(validateConjugationAnswer(answer,beforeQuestion).isCorrect,true,answer)
    before++
  }
  assert.equal(after,352);assert.ok(before>=300)
})
