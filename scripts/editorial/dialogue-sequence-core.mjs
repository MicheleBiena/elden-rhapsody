import { join } from 'node:path'
import { localRoot, readLocal } from './location-core.mjs'

export const sequencePath = () => join(localRoot(), 'cache', 'dialogue-sequences.json')
export function dialogueCatalog() {
  const data = readLocal(join(localRoot(), 'catalogs', 'dialogues.json'))
  if (data?.schema !== 1 || !Array.isArray(data.records)) throw new Error('Catalogo dialoghi locale assente o non valido.')
  return data.records
}
export function sequenceCache() { return readLocal(sequencePath(), { schema: 1, sequences: {} }) }
export const recordKey = row => `${row.category}:${row.fmgId}`
export function checkedSequences(input, records, old) {
  if (!input || Object.keys(input).some(k => k !== 'sequences') || !Array.isArray(input.sequences) || !input.sequences.length) throw new Error('Richiesto sequences[] non vuoto, senza altri campi.')
  const rows = new Map(records.map(row => [recordKey(row), row])), sequences = { ...old.sequences }, seen = new Set()
  for (const entry of input.sequences) {
    if (!entry || Object.keys(entry).some(k => !['id','npc','event','condition','interaction','verification','sources','ids','gaps'].includes(k)) || !/^[a-z0-9-]+$/.test(entry.id ?? '') || seen.has(entry.id) || ![entry.npc,entry.event,entry.condition,entry.interaction].every(x => typeof x === 'string' && x.trim()) || !['source_checked', 'partial'].includes(entry.verification) || !Array.isArray(entry.sources) || !entry.sources.length || !Array.isArray(entry.ids) || !entry.ids.length || !Array.isArray(entry.gaps)) throw new Error(`Sequenza non valida: ${entry?.id}`)
    seen.add(entry.id)
    if (entry.sources.some(s => { try { return !s || Object.keys(s).some(k=>!['name','url','consultedAt'].includes(k)) || typeof s.name !== 'string' || !s.name.trim() || !['http:','https:'].includes(new URL(s.url).protocol) || !/^\d{4}-\d{2}-\d{2}$/.test(s.consultedAt ?? '') } catch { return true } })) throw new Error(`Fonte non valida: ${entry.id}`)
    if (new Set(entry.ids).size !== entry.ids.length || entry.ids.some(id => !/^(TalkMsg|TalkMsg_FemalePC_Alt):\d+$/.test(id) || !rows.has(id))) throw new Error(`Record FMG non valido o duplicato: ${entry.id}`)
    if (entry.gaps.some(g => !g || typeof g !== 'string')) throw new Error(`Lacuna non valida: ${entry.id}`)
    const stored = { id: entry.id, npc: entry.npc, event: entry.event, condition: entry.condition, interaction: entry.interaction, verification: entry.verification, sources: entry.sources.map(s => ({ name: s.name, url: s.url, consultedAt: s.consultedAt })), ids: entry.ids, gaps: entry.gaps }
    if (sequences[entry.id] && JSON.stringify(sequences[entry.id]) !== JSON.stringify(stored)) throw new Error(`Sequenza già esistente diversa: ${entry.id}; revisione manuale necessaria.`)
    sequences[entry.id] = stored
  }
  return { schema: 1, sequences }
}
