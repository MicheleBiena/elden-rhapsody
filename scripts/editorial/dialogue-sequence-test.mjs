import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import { root } from './shared.mjs'

const temp = mkdtempSync(join(tmpdir(), 'elden-dialogue-test-'))
const env = { ...process.env, ELDEN_EDITORIAL_LOCAL: temp }
const cli = (script,args,expected=0) => { const r=spawnSync(process.execPath,[`scripts/editorial/${script}.mjs`,...args],{cwd:root,env,encoding:'utf8'}); assert.equal(r.status,expected,`${script}: ${r.stderr}`); return r.stdout }
const write = (p,x) => { mkdirSync(join(p,'..'),{recursive:true}); writeFileSync(p,JSON.stringify(x)) }
const snapshotTree = dir => {
  if (!existsSync(dir)) return []
  const found=[]
  const visit = d => { for(const name of readdirSync(d).sort()) { const p=join(d,name), s=statSync(p); found.push([p,s.size,s.mtimeMs]); if(s.isDirectory()) visit(p) } }
  visit(dir); return found
}
try {
  const rows = [1,2,3].map(id=>({category:'TalkMsg',fmgId:String(id),fields:{text:{it:`Testo ${id}`,en:`Text ${id}`}},source:{text:{it:{archive:'fixture',table:'TalkMsg'},en:{archive:'fixture',table:'TalkMsg'}}}}))
  write(join(temp,'catalogs','dialogues.json'),{schema:1,records:rows})
  const entry={id:'npc-evento-inizio',npc:'NPC fittizio',event:'Evento fittizio',condition:'Dopo evento',interaction:'iniziale',verification:'source_checked',sources:[{name:'Fonte fittizia',url:'https://example.test/dialogue',consultedAt:'2026-01-01'}],ids:['TalkMsg:2','TalkMsg:1'],gaps:[]}
  const input=join(temp,'input.json');write(input,{sequences:[entry]})
  cli('dialogue-sequence-import',[input]);cli('dialogue-sequence-import',[input])
  const cache=JSON.parse(readFileSync(join(temp,'cache','dialogue-sequences.json'),'utf8'))
  assert.ok(!JSON.stringify(cache).includes('Testo 1'));assert.ok(!JSON.stringify(cache).includes('obtained'))
  let result=JSON.parse(cli('dialogue-sequence',[entry.id,'--json','--lang','both']))
  assert.deepEqual(result.lines.map(x=>x.id),entry.ids); assert.equal(result.lines[1].values.it,'Testo 1');assert.equal(result.availabilityDoesNotConfirmHearing,true)
  result=JSON.parse(cli('dialogue-sequence',['--range','TalkMsg:1-3','--json']));assert.equal(result.order,'non_verificato');assert.equal(result.lines.length,3)
  result=JSON.parse(cli('dialogue-sequence',['--ids','TalkMsg:3,TalkMsg:1','--json']));assert.deepEqual(result.lines.map(x=>x.id),['TalkMsg:3','TalkMsg:1'])
  write(input,{sequences:[{...entry,ids:['TalkMsg:999']}]});cli('dialogue-sequence-import',[input],1)
  write(input,{sequences:[{...entry,condition:'diversa'}]});cli('dialogue-sequence-import',[input],1)
  cli('dialogue-sequence',['--range','TalkMsg:3-1'],1);cli('dialogue-sequence',['--ids','TalkMsg:1,garbage'],1)
  const pkg=JSON.parse(readFileSync(join(root,'package.json'),'utf8'))
  const commands=Object.entries(pkg.scripts).filter(([name])=>name.startsWith('editorial:')).map(([,command])=>command.match(/scripts\/editorial\/([^ ]+)\.mjs/)[1])
  const cacheBefore=readFileSync(join(temp,'cache','dialogue-sequences.json'))
  // Acquire/extract/catalog use the repository local root, not ELDEN_EDITORIAL_LOCAL.
  const treeBefore=snapshotTree(join(root,'.editorial-local'))
  for(const command of commands) {
    cli(command,['--help'])
    cli(command,['--unknown-option'],1)
    cli(command,['--help','--unknown-option'],1)
  }
  for(const command of ['location-import','review-import','dialogue-sequence-import']) cli(command,[input,'--unknown-option'],1)
  cli('location-resolve',['place_name:1','nome','goods:1','extra'],1)
  cli('keyword',['goods:1','parola','--unknown-option'],1)
  for(const command of ['lookup','item','entity','dialogue','location']) cli(command,['x','--limit','0'],1)
  assert.ok(cacheBefore.equals(readFileSync(join(temp,'cache','dialogue-sequences.json'))),'Comandi non validi non devono scrivere')
  assert.deepEqual(snapshotTree(join(root,'.editorial-local')),treeBefore,'Help e argomenti non validi non devono modificare la cache reale')
  console.log(`Sequenze e sicurezza CLI: test passati (${commands.length} comandi).`)
} finally {
  if (!resolve(temp).startsWith(resolve(tmpdir())+sep)) throw new Error('Percorso temporaneo non sicuro')
  rmSync(temp,{recursive:true,force:true})
}
