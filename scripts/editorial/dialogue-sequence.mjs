import { run } from './shared.mjs'
import { dialogueCatalog, recordKey, sequenceCache } from './dialogue-sequence-core.mjs'

run(() => {
  const args = process.argv.slice(2), usage = 'Uso: dialogue-sequence.mjs <id-sequenza> | --ids <categoria:ID,...> | --range <categoria:inizio-fine> | --list [--json] [--lang it|en|both]'
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) { console.log(usage); return }
  let mode = null, query = null, lang = 'it', json = false
  for (let i=0; i<args.length; i++) {
    const arg = args[i]
    if (arg === '--json') { if (json) throw new Error(usage); json = true }
    else if (arg === '--lang') { if (!args[i+1] || !['it','en','both'].includes(args[++i])) throw new Error(usage); lang = args[i] }
    else if (arg === '--list') { if (mode) throw new Error(usage); mode = 'list' }
    else if (arg === '--ids' || arg === '--range') { if (mode || !args[i+1] || args[i+1].startsWith('-')) throw new Error(usage); mode = arg.slice(2); query = args[++i] }
    else if (arg.startsWith('-') || mode) throw new Error(usage)
    else { mode = 'sequence'; query = arg }
  }
  if (!mode) throw new Error(usage)
  const cache = sequenceCache()
  if (mode === 'list') { const list = Object.values(cache.sequences).map(({ids,...meta}) => ({...meta,count:ids.length})); console.log(json ? JSON.stringify(list,null,2) : list.map(x=>`${x.id} · ${x.npc} · ${x.event} · ${x.interaction} [${x.verification}]`).join('\n')); return }
  const records = dialogueCatalog(), byId = new Map(records.map(row => [recordKey(row),row]))
  let sequence = null, ids = []
  if (mode === 'sequence') { sequence = cache.sequences[query]; if (!sequence) throw new Error('Sequenza non presente nella cache.'); ids = sequence.ids }
  else if (mode === 'ids') { ids = query.split(','); if (!ids.length || ids.some(id => !/^(TalkMsg|TalkMsg_FemalePC_Alt):\d+$/.test(id)) || new Set(ids).size !== ids.length) throw new Error(usage) }
  else {
    const match = query.match(/^(TalkMsg|TalkMsg_FemalePC_Alt):(\d+)-(\d+)$/)
    if (!match || !Number.isSafeInteger(Number(match[2])) || !Number.isSafeInteger(Number(match[3])) || Number(match[2]) > Number(match[3]) || Number(match[3]) - Number(match[2]) > 10000) throw new Error(usage)
    ids = records.filter(r=>r.category===match[1] && Number(r.fmgId)>=Number(match[2]) && Number(r.fmgId)<=Number(match[3])).sort((a,b)=>Number(a.fmgId)-Number(b.fmgId)).map(recordKey)
  }
  if (!ids.length) throw new Error('Nessun record corrispondente.')
  const lines = ids.map(id=>{ const r=byId.get(id); if(!r) return { id, missing:true }; const values=Object.fromEntries((lang==='both'?['it','en']:[lang]).map(l=>[l,r.fields.text?.[l] ?? null])); return {id,values,source:r.source?.text ?? null} })
  const result = { mode, query, sequence, order: sequence ? (sequence.verification === 'source_checked' ? 'editorialmente_verificato' : 'parziale') : 'non_verificato', availabilityDoesNotConfirmHearing: true, lines }
  console.log(json ? JSON.stringify(result,null,2) : [`${query} · ${sequence ? sequence.interaction : 'ordine e contesto non verificati'} · disponibilità non implica ascolto`, ...(sequence?.gaps ?? []).map(x=>`Lacuna: ${x}`), ...lines.map(x=>`${x.id}: ${x.missing ? '[record assente]' : JSON.stringify(x.values)}`)].join('\n'))
})
