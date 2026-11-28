import assert from 'node:assert/strict'
import { test } from 'node:test'
import mysql from 'mysql2/promise'
import { importYouthVerbBatch, youthVerbBatch } from '../server/services/youth-verb-batch-20261120.ts'
import { importPedagogicalVerbBatch } from '../server/services/pedagogical-verb-batch-20261120.ts'
import { validateConjugationAnswer } from '../shared/utils/answer.ts'
import { build } from 'esbuild'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const configured=Boolean((process.env.DB_HOST||process.env.NUXT_DB_HOST)&&(process.env.DB_NAME||process.env.NUXT_DB_NAME))
test('lot jeunesse : coexistence des deux lots, pannes compensées, reprise et vraies questions sur copies isolées', {skip:!configured,timeout:180000}, async()=>{
  const db=await mysql.createConnection({host:process.env.DB_HOST||process.env.NUXT_DB_HOST,port:Number(process.env.DB_PORT||process.env.NUXT_DB_PORT||3306),database:process.env.DB_NAME||process.env.NUXT_DB_NAME,user:process.env.DB_USER||process.env.NUXT_DB_USER,password:process.env.DB_PASSWORD||process.env.NUXT_DB_PASSWORD})
  const tables=['verbes','verbesconjugues','verbe_sens','verbe_sens_categories','emplois_pronominaux','constructions_verbales','complements_verbaux']
  const names=new Map([...tables,'fle_verb_import_journal'].map(name=>[name,`test_y20261120_${name}`]))
  const rewrite=sql=>sql.includes('information_schema')?sql:sql.replace(/\b(verbesconjugues|verbe_sens_categories|constructions_verbales|complements_verbaux|verbe_sens|verbes|emplois_pronominaux|fle_verb_import_journal)\b/gu,name=>names.get(name)).replace('CREATE TABLE IF NOT EXISTS','CREATE TEMPORARY TABLE IF NOT EXISTS')
  let failForms=false,failObjects=false,forms=0,objects=0,writes=0
  const bundleDirectory=await mkdtemp(join(tmpdir(),'youth-generator-'))
  const connection={
    execute(sql,values){
      if(/^\s*(INSERT|UPDATE|DELETE|CREATE)/iu.test(sql))writes++
      if(/^INSERT INTO verbesconjugues/u.test(sql)&&failForms&&++forms===4)throw Error('Panne MyISAM simulée')
      if(/INSERT INTO complements_verbaux/u.test(sql)&&failObjects&&++objects===4)throw Error('Panne des objets simulée')
      return db.execute(rewrite(sql),values)
    },query:(sql,values)=>db.query(rewrite(sql),values),beginTransaction:()=>db.beginTransaction(),commit:()=>db.commit(),rollback:()=>db.rollback(),
  }
  const counts=async(original=false)=>Object.fromEntries(await Promise.all(tables.map(async name=>{
    const [[row]]=await db.query(`SELECT COUNT(*) AS count FROM ${original?name:names.get(name)}`);return[name,Number(row.count)]
  })))
  try{
    const original=await counts(true)
    for(const name of tables){await db.query(`CREATE TEMPORARY TABLE ${names.get(name)} LIKE ${name}`);await db.query(`INSERT INTO ${names.get(name)} SELECT * FROM ${name}`)}
    // Après un déploiement réel, vider uniquement les copies des lignes appartenant au lot.
    const [owned]=await db.query(`SELECT id FROM ${names.get('verbes')} WHERE JSON_CONTAINS(particularites,JSON_QUOTE('import:youth-verbs-2026-11-20'))`)
    if(owned.length){
      const ids=owned.map(row=>Number(row.id)).join(',')
      const [senses]=await db.query(`SELECT id FROM ${names.get('verbe_sens')} WHERE verbe_id IN (${ids})`)
      if(senses.length){
        const senseIds=senses.map(row=>Number(row.id)).join(',')
        const [constructions]=await db.query(`SELECT id FROM ${names.get('constructions_verbales')} WHERE sens_id IN (${senseIds})`)
        if(constructions.length)await db.query(`DELETE FROM ${names.get('complements_verbaux')} WHERE construction_id IN (${constructions.map(row=>Number(row.id)).join(',')})`)
        await db.query(`DELETE FROM ${names.get('constructions_verbales')} WHERE sens_id IN (${senseIds})`)
        await db.query(`DELETE FROM ${names.get('verbe_sens_categories')} WHERE sens_id IN (${senseIds})`)
      }
      for(const name of ['verbe_sens','emplois_pronominaux','verbesconjugues'])await db.query(`DELETE FROM ${names.get(name)} WHERE verbe_id IN (${ids})`)
      await db.query(`DELETE FROM ${names.get('verbes')} WHERE id IN (${ids})`)
    }
    // Le premier lot est appliqué uniquement aux mêmes copies : ses données doivent rester intactes.
    await importPedagogicalVerbBatch(connection,{apply:true})
    const before=await counts()
    writes=0
    const audit=await importYouthVerbBatch(connection)
    assert.equal(audit.verbs.missingVerbs.length,100);assert.equal(audit.objects.missingComplements,372);assert.equal(writes,0)
    failForms=true
    await assert.rejects(importYouthVerbBatch(connection,{apply:true}),/Panne MyISAM/u)
    assert.deepEqual(await counts(),before)
    failForms=false;failObjects=true
    await assert.rejects(importYouthVerbBatch(connection,{apply:true}),/Panne des objets/u)
    const partial=await counts()
    assert.equal(partial.verbes,before.verbes+100);assert.equal(partial.verbesconjugues,before.verbesconjugues+9600)
    assert.equal(partial.complements_verbaux,before.complements_verbaux)
    assert.equal(partial.constructions_verbales,before.constructions_verbales)
    failObjects=false
    const applied=await importYouthVerbBatch(connection,{apply:true})
    assert.equal(applied.verbs.mode,'already-applied');assert.equal(applied.objects.insertedComplements,372)
    const after=await counts()
    assert.equal(after.complements_verbaux,before.complements_verbaux+372)
    assert.equal(after.constructions_verbales,before.constructions_verbales+93)
    assert.equal((await importYouthVerbBatch(connection,{apply:true})).mode,'already-applied')
    assert.deepEqual(await counts(),after)
    // Compiler le vrai générateur avec la seule connexion remplacée par les copies temporaires.
    // Aucun paramètre de test ni changement d'API n'est ajouté au code de production.
    // MySQL refuse de lire deux fois la même table TEMPORARY dans un SELECT.
    // Le vrai générateur utilise des auto-jointures : leurs seules lectures reçoivent des copies identiques.
    const aliasTables=new Set()
    async function generatorRead(sql,values){
      assert.match(sql,/^\s*SELECT/iu,'le générateur de ce test est en lecture seule')
      const occurrences=new Map(),pending=[]
      const rewritten=rewrite(sql).replace(/\b(FROM|JOIN)\s+(test_y20261120_(?:verbesconjugues|verbe_sens_categories|constructions_verbales|complements_verbaux|verbe_sens|verbes|emplois_pronominaux))\b/giu,(all,clause,table)=>{
        const count=occurrences.get(table)||0;occurrences.set(table,count+1)
        if(!count)return all
        const alias=`${table}_read${count}`
        if(!aliasTables.has(alias)){aliasTables.add(alias);pending.push([alias,table])}
        return `${clause} ${alias}`
      })
      for(const [alias,table] of pending){await db.query(`CREATE TEMPORARY TABLE ${alias} LIKE ${table}`);await db.query(`INSERT INTO ${alias} SELECT * FROM ${table}`)}
      return db.execute(rewritten,values)
    }
    globalThis.__pedagogicalBatchTestDb={execute:generatorRead,query:generatorRead}
    const bundle=await build({entryPoints:[fileURLToPath(new URL('../server/services/questionnaire.ts',import.meta.url))],bundle:true,platform:'node',format:'esm',write:false,packages:'external',plugins:[{name:'isolated-database',setup(builder){
      builder.onLoad({filter:/[/\\]utils[/\\]database\.ts$/},()=>({contents:'export const useDatabase = () => globalThis.__pedagogicalBatchTestDb;',loader:'ts'}))
    }}]})
    const bundlePath=join(bundleDirectory,'questionnaire.mjs')
    await writeFile(bundlePath,bundle.outputFiles[0].text)
    const {generateQuestionnaire}=await import(pathToFileURL(bundlePath).href)
    const [imported]=await db.query(`SELECT id,infinitif FROM ${names.get('verbes')} WHERE JSON_CONTAINS(particularites,JSON_QUOTE('import:youth-verbs-2026-11-20'))`)
    const request={questionCount:4,exerciseKind:'conjugation',identificationSource:'selected-verbs',pastSimplePronouns:'all',inclusivePronouns:false,includeOnPronoun:false,learningSupportMode:'normal',voiceMode:'active',includeComplements:false,complementPlacement:'after',complementOptions:[],tenseIds:[5]}
    let generated=0,plans=0
    for(const entry of youthVerbBatch.entries){
      const verb=imported.find(row=>row.infinitif===entry.infinitive)
      const options=[[],...(entry.complementFunction?[ [`${entry.complementFunction}-after`] ]:[]),
        ...(entry.complementFunction==='cod'&&entry.complements.some(c=>c.anteposed&&(c.gender==='feminin'||c.number==='pluriel'))?[['cod-before']]:[]),
        ...(entry.complementFunction==='coi'?[['coi-before']]:[])]
      for(const complementOptions of options){
        const questions=await generateQuestionnaire({...request,verbIds:[Number(verb.id)],includeComplements:complementOptions.length>0,complementOptions})
        assert.ok(questions.length,`${entry.infinitive} / ${complementOptions}`)
        for(const question of questions)for(const answer of question.reponsesPourCorrige)assert.equal(validateConjugationAnswer(answer,question).isCorrect,true,`${entry.infinitive}: ${answer}`)
        generated+=questions.length;plans++
      }
      if(entry.complementFunction==='cod'&&entry.complements.some(c=>c.anteposed)){
        const questions=await generateQuestionnaire({...request,verbIds:[Number(verb.id)],voiceMode:'passive'})
        assert.ok(questions.length,`passif de ${entry.infinitive}`)
        assert.ok(questions.every(q=>q.voice==='passive'))
        for(const q of questions)for(const answer of q.reponsesPourCorrige)assert.equal(validateConjugationAnswer(answer,q).isCorrect,true,answer)
        generated+=questions.length;plans++
      }
    }
    console.log(JSON.stringify({verbs:imported.length,plans,generatedQuestions:generated,isolatedDatabase:true}))
    assert.equal((await importPedagogicalVerbBatch(connection,{apply:true})).mode,'already-applied','le premier lot reste intact après le deuxième')
    const alleger=youthVerbBatch.entries.find(item=>item.infinitive==='alléger')
    await db.query(`UPDATE ${names.get('verbe_sens')} SET definition='Définition altérée' WHERE source='youth-verbs-2026-11-20' AND construction='alléger'`)
    await assert.rejects(importYouthVerbBatch(connection,{apply:true}),/Sens déjà importé puis modifié/u)
    await db.query(`UPDATE ${names.get('verbe_sens')} SET definition=? WHERE source='youth-verbs-2026-11-20' AND construction='alléger'`,[alleger.definition])
    // Un changement ultérieur par l’éditeur doit être signalé, jamais écrasé.
    await db.query(`UPDATE ${names.get('complements_verbaux')} SET genre='masculin' WHERE source='youth-verbs-2026-11-20' AND texte='une valise'`)
    await assert.rejects(importYouthVerbBatch(connection,{apply:true}),/Complément déjà importé puis modifié/u)
    assert.deepEqual(await counts(true),original,'aucune table du site modifiée')
  }finally{delete globalThis.__pedagogicalBatchTestDb;await db.end();await rm(bundleDirectory,{recursive:true,force:true})}
})
