import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { root, loadTs } from './shared.mjs'
import { localRoot } from './location-core.mjs'
import { compareSnapshot, readLocalData, snapshot, validateData, validateIsolation, validateLocal } from './validate-core.mjs'

try {
  const args=process.argv.slice(2), json=args.includes('--json'), full=args.includes('--full'), groupArg=args.find(x=>x.startsWith('--group=')), group=groupArg?.slice(8) ?? 'all', fixtureArg=args.find(x=>x.startsWith('--fixture='))
  if ((args.includes('--help') && args.length !== 1) || args.filter(x=>x.startsWith('--group=')).length > 1 || args.filter(x=>x.startsWith('--fixture=')).length > 1 || (fixtureArg && !fixtureArg.slice(10))) throw new Error('Argomenti duplicati, mancanti o incompatibili con --help')
  if (args.some(x=>!['--json','--full','--help'].includes(x) && !x.startsWith('--group=') && !x.startsWith('--fixture=')) || !['all','references','local','isolation'].includes(group)) throw new Error('Uso: validate.mjs [--json] [--full] [--group=references|local|isolation]')
  if (args.includes('--help')) { console.log('Validazione offline, in sola lettura. Gruppi: references, local, isolation; opzioni --full e --json.'); process.exit(0) }
  const project=loadTs('src/data/project.ts'), realData={project,concepts:project.concepts,connections:project.connections,quests:loadTs('src/data/quests.ts').quests,groups:loadTs('src/data/boardGroups.ts').boardGroups}
  const fixture=fixtureArg ? JSON.parse(readFileSync(fixtureArg.slice(10),'utf8')) : null, data=fixture?.data ?? realData
  const baselinePath=join(root,'scripts/editorial/baseline.json'), baseline=fixture ? fixture.baseline : existsSync(baselinePath)?JSON.parse(readFileSync(baselinePath,'utf8')):null
  const checks=[], issues=[]
  const execute=(id,fn)=>{ try { const found=fn(); issues.push(...found); checks.push({id,status:found.some(x=>x.severity==='ERROR')?'error':found.some(x=>x.severity==='WARNING')?'warning':'passed'}) } catch(e) { checks.push({id,status:'error'}); issues.push({id:'VALIDATOR.FAILURE',severity:'ERROR',key:id,message:e.message}) } }
  if(group==='all'||group==='references') { if (!baseline) issues.push({id:'BASELINE.MISSING',severity:'ERROR',key:'baseline',message:'Baseline esplicita assente'}); execute('references',()=>validateData(data,baseline ?? {})) }
  if(group==='all'||group==='local') execute('local',()=>validateLocal(readLocalData(localRoot())))
  if(group==='all'||group==='isolation') {
    execute('isolation',()=>validateIsolation(root))
    if(existsSync(join(root,'dist'))) execute('build-isolation',()=>{const r=spawnSync(process.execPath,['scripts/editorial/verify-local.mjs'],{cwd:root,encoding:'utf8'});return r.status===0?[]:[{id:'ISOLATION.BUILD',severity:'ERROR',key:'dist',message:r.stderr.trim() || r.stdout.trim() || 'Verifica build fallita'}]})
    else checks.push({id:'build-isolation',status:'skipped',reason:'dist assente'})
  }
  if ((group==='all'||group==='local') && issues.some(x=>['LOCAL.CATALOG','DIALOGUE.CATALOG'].includes(x.id))) { const c=checks.find(x=>x.id==='local'); if(c && c.status==='passed') c.status='partial'; else if(c && c.status==='warning') c.status='partial-warning'; }
  const delta=baseline?.snapshot ? compareSnapshot(baseline.snapshot,snapshot(data)) : null
  const counts=Object.fromEntries(['ERROR','WARNING','INFO'].map(s=>[s,issues.filter(x=>x.severity===s).length]))
  const result={fixture:!!fixture,checks,counts,issues,delta}
  if(json) console.log(JSON.stringify(result,null,2)); else { console.log(`${fixture ? 'FIXTURE SINTETICA ? ' : ''}Verifiche: ${checks.map(x=>`${x.id}=${x.status}`).join(', ')}. ERROR ${counts.ERROR}; WARNING ${counts.WARNING}; INFO ${counts.INFO}.`); for(const x of issues.filter(x=>full || x.severity!=='INFO')) console.log(`${x.severity} ${x.id} ${x.key}: ${x.message}`); if(full && delta) console.log(`Differenze baseline: ${JSON.stringify(delta)}`) }
  if(counts.ERROR) process.exitCode=1
} catch(e) { console.error(`Errore validazione: ${e.message}`); process.exitCode=1 }
