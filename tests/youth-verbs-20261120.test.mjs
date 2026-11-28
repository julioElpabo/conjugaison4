import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { youthVerbBatch, validateYouthVerbBatch } from '../server/services/youth-verb-batch-20261120.ts'
import { pedagogicalVerbBatch } from '../server/services/pedagogical-verb-batch-20261120.ts'
import { auditYouthEditorialContent } from '../shared/data/youth-verbs-2026-11-20.mjs'
import { formatConjugationQuestion } from '../server/services/question-formatter.ts'
import { validateConjugationAnswer } from '../shared/utils/answer.ts'
import { diagnoseLearnerError } from '../shared/utils/learner-error-diagnostics.ts'
import { agreePastParticiple } from '../shared/utils/past-participle-agreement.ts'
import { createAuditedVerbBatchImporter } from '../server/services/audited-verb-batch-import.ts'
import audit from '../shared/data/youth-verbs-2026-11-20-audit.json' with { type: 'json' }

const entry = name => youthVerbBatch.entries.find(item => item.infinitive === name)
const forms = (name, tenseId, personId) => entry(name).rows.find(row => row.tenseId === tenseId && row.personId === personId).forms
const tenses = new Map([[1,['indicatif','présent']], [2,['indicatif','imparfait']], [3,['indicatif','futur']], [4,['indicatif','passé simple']], [5,['indicatif','passé composé']], [6,['indicatif','futur antérieur']], [7,['indicatif','plus-que-parfait']], [8,['indicatif','passé antérieur']], [9,['impératif','présent']], [10,['subjonctif','présent']], [11,['subjonctif','passé']], [14,['conditionnel','présent']], [15,['conditionnel','passé']], [16,['subjonctif','imparfait']], [17,['subjonctif','plus-que-parfait']], [18,['impératif','passé']], [19,['conditionnel','passé 2']]])
function rowFor(item, coordinate) {
  const [mode, tense] = tenses.get(coordinate.tenseId)
  return { id:1,verbe_id:1,personne_id:coordinate.personId,temp_id:coordinate.tenseId,infinitif:item.infinitive,
    auxiliaire:item.auxiliary,participe_passe:item.pastParticiple,temps_name:tense,mode_name:mode,
    is_compound:![1,2,3,4,9,10,14,16].includes(coordinate.tenseId),
    conjugaison1:coordinate.forms[0],conjugaison2:coordinate.forms[1]||'',conjugaison3:coordinate.forms[2]||'' }
}

test('lot jeunesse : 100 nouveaux verbes, 9600 coordonnées et 372 compléments contrôlés', async () => {
  const expected = [...(await readFile(new URL('../docs/100-verbes-jeunes-lot-2-2026-11-20.md',import.meta.url),'utf8')).matchAll(/^\d+\. (.+)$/gm)].map(match=>match[1])
  assert.deepEqual(youthVerbBatch.requested, expected)
  const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('fr')
  const previous = new Set(pedagogicalVerbBatch.entries.map(item=>normalize(item.infinitive)))
  assert.equal(youthVerbBatch.entries.length,100)
  assert.ok(youthVerbBatch.entries.every(item=>!previous.has(normalize(item.infinitive))))
  assert.equal(validateYouthVerbBatch().finiteSlots,9600)
  assert.equal(validateYouthVerbBatch().complements,372)
  assert.equal(youthVerbBatch.audience,'jeune-public')
  assert.ok(youthVerbBatch.batchId.length<=32,'respecter la taille de verbe_sens.source')
  assert.deepEqual(audit.errors,[])
  assert.equal(audit.morphalouComparedSlots,4700)
  assert.equal(audit.homographs.length,1)
  assert.equal(audit.homographs[0].infinitive,'fleurir')
})

test('le sceau protège les formes, les exemples, leur grammaire et le public déclaré', () => {
  for (const change of [b=>{b.entries[0].rows[0].forms[0]='faux'},b=>{b.entries[0].complements[0].gender='masculin'},b=>{b.audience='autre'}]) {
    const changed=structuredClone(youthVerbBatch);change(changed)
    const importer=createAuditedVerbBatchImporter(changed,audit,{batchId:changed.batchId,baseVerbs:100,requestedLines:100,uniqueSelections:100})
    assert.throws(()=>importer.validate(),/modifié après audit/u)
  }
})

test('le contrôle lexical jeunesse bloque les termes exclus sans confondre leurs sous-chaînes', () => {
  assert.deepEqual(auditYouthEditorialContent(youthVerbBatch.entries),[])
  const sample={...entry('identifier'),complements:[{text:'une alarme',anteposed:null}]}
  assert.deepEqual(auditYouthEditorialContent([sample]),[])
  for(const word of ['arme','pornographie','humilier','drogue','pirater','chier']) {
    assert.equal(auditYouthEditorialContent([{...sample,definition:word}]).length,1,word)
  }
})

test('les sens et les objets conviennent aux exercices, avec tous leurs arguments nécessaires', () => {
  const noObjects=['bondir','clignoter','dialoguer','germer','jardiner','jongler','progresser']
  assert.deepEqual(youthVerbBatch.entries.filter(item=>!item.complementFunction).map(item=>item.infinitive),noObjects)
  for(const name of noObjects)assert.deepEqual(entry(name).complements,[])
  assert.equal(entry('participer').complementFunction,'coi')
  assert.equal(entry('participer').preposition,'à')
  assert.ok(entry('participer').complements.every(c=>/^(à |au |aux )/u.test(c.text)&&c.anteposed===null))
  assert.match(entry('composter').definition,/déchets végétaux/u)
  assert.ok(entry('composter').complements.every(c=>!/billet|ticket/u.test(c.text)))
  assert.match(entry('fleurir').definition,/fleurs/u)
  for(const name of ['enrichir','illustrer','résumer'])assert.equal(entry(name).complements.find(c=>c.text==='une histoire').anteposed,'l’histoire')
  for(const name of ['associer','assortir','multiplier']) {
    assert.ok(entry(name).complements.every(c=>c.anteposed===null))
    assert.ok(entry(name).complements.every(c=>(name==='multiplier'?/ par /u:/ à | aux /u).test(c.text)))
  }
  for(const name of ['alterner','dénombrer','différencier','énumérer','espacer','regrouper','relier','trier']) {
    assert.ok(entry(name).complements.every(c=>c.number==='pluriel'),name)
  }
})

test('les formes irrégulières et les variantes orthographiques sont préservées', () => {
  assert.deepEqual(forms('inscrire',1,7),['inscrivons'])
  assert.equal(entry('inscrire').pastParticiple,'inscrit')
  assert.deepEqual(forms('transmettre',1,7),['transmettons'])
  assert.equal(entry('transmettre').pastParticiple,'transmis')
  assert.deepEqual(forms('prédire',1,7),['prédisons'])
  assert.equal(entry('prédire').pastParticiple,'prédit')
  assert.equal(entry('interrompre').pastParticiple,'interrompu')
  assert.deepEqual(forms('fleurir',2,4),['fleurissais'])
  assert.equal(entry('fleurir').presentParticiple,'fleurissant')
  assert.deepEqual(forms('alléger',1,7),['allégeons'])
  assert.deepEqual(forms('rincer',1,7),['rinçons'])
  for(const [lemma,traditional,reformed] of [['étiqueter','étiquette','étiquète'],['feuilleter','feuillette','feuillète']]) {
    assert.ok(forms(lemma,1,4).includes(traditional),lemma)
    assert.ok(forms(lemma,1,4).includes(reformed),lemma)
  }
})

test('les 9600 coordonnées du lot jeunesse passent le formateur, le validateur et le diagnostic réels', () => {
  let checked=0
  for(const item of youthVerbBatch.entries) for(const coordinate of item.rows) {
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

test('les 372 objets et les accords des COD antéposés restent validables', () => {
  let before=0,after=0,cod=0,coi=0
  for(const item of youthVerbBatch.entries) for(const object of item.complements) {
    const coordinate=item.rows.find(c=>c.tenseId===5&&c.personId===6)
    const base={...rowFor(item,coordinate),complement_phrase:object.text,complement_function:item.complementFunction,complement_preposition:item.preposition}
    const question=formatConjugationQuestion({...base,complement_position:'after'},'il')
    assert.ok(question.reponsesPourCorrige.some(answer=>answer.endsWith(object.text)),item.infinitive)
    for(const answer of question.reponsesPourCorrige)assert.equal(validateConjugationAnswer(answer,question).isCorrect,true,answer)
    after++;if(item.complementFunction==='cod')cod++;else coi++
    if(item.complementFunction!=='cod'||!object.anteposed)continue
    const beforeQuestion=formatConjugationQuestion({...base,complement_position:'before',complement_anteposed:object.anteposed,complement_relative_pronoun:'que',complement_gender:object.gender,complement_number:object.number},'il')
    const agreed=agreePastParticiple(item.pastParticiple,object.gender,object.number)
    assert.ok(beforeQuestion.reponsesPourCorrige.some(answer=>answer.endsWith(agreed)),`${item.infinitive}/${object.text} : ${beforeQuestion.reponsesPourCorrige}`)
    for(const answer of beforeQuestion.reponsesPourCorrige)assert.equal(validateConjugationAnswer(answer,beforeQuestion).isCorrect,true,answer)
    before++
  }
  assert.equal(after,372);assert.equal(before,356);assert.equal(cod,368);assert.equal(coi,4)
})
