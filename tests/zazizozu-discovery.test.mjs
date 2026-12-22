import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { nextZazizozuDiscoveryVisit, rememberZazizozuDiscoveryClick, isZazizozuDiscoveryPaused, ZAZIZOZU_DISCOVERY_PAUSE_MS as pause, ZAZIZOZU_CLICKED_KEY, ZAZIZOZU_ROTATION_KEY } from '../shared/utils/zazizozu-discovery.ts'
const now=Date.parse('2026-12-07T10:00:00Z')
function browserStorage(data = new Map()) { return { getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value) } }
test('le bandeau apparaît une fois par groupe de quatre visites, après rechargement aussi',()=>{
 const data=new Map(),storage=browserStorage(data)
 assert.deepEqual(Array.from({length:12},()=>nextZazizozuDiscoveryVisit(storage,now)),[true,false,false,false,true,false,false,false,true,false,false,false])
})
test('un clic suspend le bandeau trois semaines, puis relance une apparition et le cycle habituel',()=>{
 for(const phase of ['0','1','2','3']){
  const data=new Map([[ZAZIZOZU_ROTATION_KEY,phase]]),storage=browserStorage(data)
  rememberZazizozuDiscoveryClick(storage,now)
  for(const elapsed of [0,1,pause-1])assert.equal(nextZazizozuDiscoveryVisit(storage,now+elapsed),false)
  assert.equal(data.get(ZAZIZOZU_ROTATION_KEY),phase)
  assert.equal(nextZazizozuDiscoveryVisit(storage,now+pause),true)
  assert.equal(nextZazizozuDiscoveryVisit(storage,now+pause),false)
 }
})
test('les anciens clics permanents sont migrés une fois et ne masquent plus le bandeau définitivement',()=>{
 const data=new Map([[ZAZIZOZU_CLICKED_KEY,'1']]),storage=browserStorage(data)
 assert.equal(isZazizozuDiscoveryPaused(storage,now),true)
 assert.equal(data.get(ZAZIZOZU_CLICKED_KEY),String(now))
 assert.equal(isZazizozuDiscoveryPaused(storage,now+1000),true)
 assert.equal(data.get(ZAZIZOZU_CLICKED_KEY),String(now))
 assert.equal(nextZazizozuDiscoveryVisit(storage,now+pause),true)
})
test('un nouveau clic renouvelle la pause et un retour en arrière de l’horloge ne la prolonge pas indéfiniment',()=>{
 const storage=browserStorage()
 rememberZazizozuDiscoveryClick(storage,now);rememberZazizozuDiscoveryClick(storage,now+1000)
 assert.equal(isZazizozuDiscoveryPaused(storage,now+pause),true)
 assert.equal(isZazizozuDiscoveryPaused(storage,now+pause+1000),false)
 rememberZazizozuDiscoveryClick(storage,now+pause*100)
 assert.equal(isZazizozuDiscoveryPaused(storage,now),true)
 assert.equal(isZazizozuDiscoveryPaused(storage,now+pause),false)
})
test('un compteur corrompu repart sur un cycle valide et un stockage bloqué ne répète pas le bandeau',()=>{
 for(const value of ['NaN','-1','4','Infinity','1.5','']){
  const storage=browserStorage(new Map([[ZAZIZOZU_ROTATION_KEY,value]]))
  assert.equal(nextZazizozuDiscoveryVisit(storage,now),true);assert.equal(nextZazizozuDiscoveryVisit(storage,now),false)
 }
 for(const storage of [{getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}},{getItem(){return null},setItem(){throw Error('quota')}}]){
  for(let i=0;i<4;i++)assert.equal(nextZazizozuDiscoveryVisit(storage,now),false)
  assert.doesNotThrow(()=>rememberZazizozuDiscoveryClick(storage,now))
 }
})
test('les deux liens identifient leur emplacement sans transmettre la page privée Tatitotu',async()=>{
 for(const [file,content]of [['app/components/ZazizozuDiscoveryCard.vue','bandeau'],['app/layouts/default.vue','pied_de_page']]){
  const source=await readFile(new URL('../'+file,import.meta.url),'utf8')
  const link=source.match(/href="https:\/\/zazizozu\.ch\/[^\"]*"[^>]*>/)?.[0]
  assert.ok(link);assert.match(link,/utm_source=tatitotu/);assert.match(link,new RegExp('utm_content='+content))
  assert.match(link,/referrerpolicy="origin"/);assert.match(link,/rel="noopener"/);assert.doesNotMatch(link,/noreferrer|nofollow/)
 }
})
