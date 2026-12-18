import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import { spawnSync } from 'node:child_process'
import { root } from './shared.mjs'
import { classifyCandidate, hashDescription, inventoryOutcome, imageFor, collapseWeaponVariants, itemMatches } from './location-core.mjs'
import { compareSnapshot, snapshot, validateData, validateLocal } from './validate-core.mjs'

const concept={id:'a',name:'A',summary:'A',evidence:[],questions:[],tags:[],position:{x:1,y:2}}
const project={isTranslationArchiveReleased:false,translationAuthorProfileUrl:'https://example.test',translationPosts:[{id:'p',title:'originale',linkedConceptIds:['a']}]}
const data={concepts:[concept],connections:[{id:'edge',from:'a',to:'a',label:'link',kind:'traccia'}],quests:[{id:'q',title:'Q',npc:'N',region:'R',summary:'S',steps:[],status:'pista',linkedConceptIds:['a']}],groups:[{id:'g',conceptIds:['a']}],project}
const baseline={snapshot:snapshot(data),knownOrphans:[]}
assert.deepEqual(validateData(data,baseline),[])
const dupe={...data,concepts:[concept,concept]}; assert.ok(validateData(dupe,baseline).some(x=>x.id==='REF.DUPLICATE'))
const orphan={...data,connections:[{...data.connections[0],to:'orphan'}]}; assert.ok(validateData(orphan,baseline).some(x=>x.id==='REF.ORPHAN' && x.severity==='ERROR'))
assert.ok(validateData(orphan,{...baseline,knownOrphans:['connection:edge:to->orphan']}).some(x=>x.id==='REF.ORPHAN' && x.severity==='WARNING'))
const changed={...data,project:{...project,translationPosts:[{...project.translationPosts[0],title:'cambiato'}]}}
assert.ok(validateData(changed,baseline).some(x=>x.id==='ARCHIVE.FINGERPRINT' && x.severity==='ERROR'))
assert.equal(compareSnapshot(baseline.snapshot,snapshot({...data,concepts:[{...concept,summary:'altro'}]})).archiveChanged,false)
assert.deepEqual(compareSnapshot(baseline.snapshot,snapshot({...data,concepts:[{...concept,summary:'altro'}]})).concepts.modified,['a'])
const item=(category,id,description)=>({category,fmgId:id,fields:{name:{it:'Oggetto',en:'Object'},description:{it:description}},source:{description:{it:{archive:'fixture',table:'test'}}}})
const one=item('goods','101','Testo uno'), two=item('goods','102','Testo due'), collision=item('armor','101','Testo tre')
assert.equal(collapseWeaponVariants(itemMatches('Oggetto',[one,two,collision])).length,3)
const evaluation={itemKey:'goods:101',language:'it',descriptionHash:hashDescription('precedente'),relevance:'irrelevant',reason:'meccanica',by:'test',origin:'editorial-interpretation'}
const local={records:[one,two,collision],assessments:{'goods:101:it':evaluation},discoveries:{'goods:101':{obtained:'confirmed',documentation:'unverified',evidence:[{kind:'obtained',confidence:'confirmed',detail:'senza fonte'}]}},inventories:[{locationId:'place_name:1',items:[{itemKey:'goods:101',association:'ambiguous_or_partial',sources:['s'],conditions:[]}]}],registry:{s:{name:'Fonte',kind:'author'}}}
const issues=validateLocal(local)
for (const id of ['ITEM.CATEGORY_COLLISION','EVAL.STALE','EVIDENCE.PROVENANCE','EVIDENCE.CONFIRMATION','ITEM.AMBIGUOUS']) assert.ok(issues.some(x=>x.id===id),id)
assert.ok(validateLocal({records:null}).some(x=>x.id==='LOCAL.CATALOG'))
assert.ok(validateLocal({...local,overrides:{'goods:101':{verified:true,url:'placeholder.png',source:'fixture'}}}).some(x=>x.id==='IMAGE.OVERRIDE'))
assert.equal(imageFor(item('unknown','123','test')).available,false)
assert.equal(classifyCandidate({status:'relevant'},{documentation:'confirmed',obtained:'unverified'}),'documented')
assert.equal(classifyCandidate({status:'relevant'},{documentation:'confirmed',obtained:'confirmed',progressionPending:true}),'progression_update')
assert.equal(classifyCandidate({status:'relevant'},{documentation:'confirmed'},'nuovo contesto'),'context_update')
const counts={relevant:0,uncertain:0,context_update:0,progression_update:0,unresolved:0}
assert.equal(inventoryOutcome('partial',counts),'none_in_partial_inventory')
assert.equal(inventoryOutcome('complete',counts),'none_in_complete_inventory')
assert.equal(inventoryOutcome('partial',{...counts,unresolved:1}),'incomplete_unresolved')
const temp=mkdtempSync(join(tmpdir(),'elden-validate-test-'))
try {
  const env={...process.env,ELDEN_EDITORIAL_LOCAL:temp}
  const run=(script,args,expected=0)=>{const r=spawnSync(process.execPath,[`scripts/editorial/${script}.mjs`,...args],{cwd:root,env,encoding:'utf8'});assert.equal(r.status,expected,r.stderr);return r.stdout}
  const write=(p,x)=>{mkdirSync(join(p,'..'),{recursive:true});writeFileSync(p,JSON.stringify(x))}
  const fixture=join(temp,'fixture.json'); write(fixture,{data:orphan,baseline}); const report=JSON.parse(run('validate',['--group=references',`--fixture=${fixture}`,'--json'],1)); assert.equal(report.fixture,true); assert.equal(report.issues[0].id,'REF.ORPHAN')
  const skipped=JSON.parse(run('validate',['--group=local','--json']));assert.equal(skipped.checks[0].status,'partial'); assert.ok(skipped.issues.some(x=>x.id==='LOCAL.CATALOG'))
  write(join(temp,'catalogs/items.json'),{records:[one,two]});write(join(temp,'catalogs/entities.json'),{records:[]})
  write(join(temp,'cache/discovery-history.json'),{schema:1,items:{'goods:101':{obtained:'unverified',documentation:'confirmed',evidence:[{kind:'documentation',confidence:'confirmed',source:'fixture',detail:'già documentato'}]}}})
  const input=join(temp,'review.json')
  write(input,{evidence:[{itemKey:'goods:101',kind:'obtained',confidence:'confirmed',source:'autore:live',detail:'nuovo ottenimento',newForRun:true}]})
  run('review-import',[input]); let h=JSON.parse(readFileSync(join(temp,'cache/discovery-history.json'),'utf8')).items['goods:101']
  assert.equal(h.obtained,'confirmed');assert.equal(h.documentation,'confirmed');assert.equal(h.progressionPending,true)
  run('review-import',[input]); write(input,{acknowledgeProgression:['goods:101']});run('review-import',[input]);h=JSON.parse(readFileSync(join(temp,'cache/discovery-history.json'),'utf8')).items['goods:101'];assert.equal(h.progressionPending,false)
  run('review-import',[input],1)
} finally { if (!resolve(temp).startsWith(resolve(tmpdir())+sep)) throw new Error('Percorso temporaneo non sicuro');rmSync(temp,{recursive:true,force:true}) }
console.log('Validatori, baseline, progressione e copertura: test passati.')
