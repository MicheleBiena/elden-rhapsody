import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { loadTs, root } from './shared.mjs'

export const localRoot = () => process.env.ELDEN_EDITORIAL_LOCAL || join(root, '.editorial-local')
export const normalize = value => String(value).normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'").toLocaleLowerCase('it').trim()
export const hashDescription = value => createHash('sha256').update(value, 'utf8').digest('hex')
export function readLocal(path, fallback = null) { return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback }
export function writeLocal(path, value) { mkdirSync(join(path, '..'), { recursive: true }); writeFileSync(path, JSON.stringify(value, null, 2) + '\n') }
export function catalogs() {
  const dir = join(localRoot(), 'catalogs')
  const items = readLocal(join(dir, 'items.json')), entities = readLocal(join(dir, 'entities.json'))
  if (!items?.records || !entities?.records) throw new Error('Cataloghi FMG locali assenti: consultare il README per la fase 2.')
  return { items: items.records, places: entities.records.filter(row => row.category === 'place_name') }
}
export function itemKey(row) { return `${row.category}:${row.fmgId}` }
export function cachePath(id) {
  if (!/^place_name:\d+$/.test(id)) throw new Error('ID luogo non valido: usare place_name:<id numerico>.')
  return join(localRoot(), 'cache', 'locations', `${id.slice('place_name:'.length)}.json`)
}
export function locationMatches(query, places) {
  const key = normalize(query)
  const cachedDir = join(localRoot(), 'cache', 'locations')
  const cached = existsSync(cachedDir) ? readdirSync(cachedDir).filter(x => /^\d+\.json$/.test(x)).map(x => readLocal(join(cachedDir, x))) : []
  const explicit = cached.filter(x => x?.aliases?.some(a => a.verified && normalize(a.value) === key))
  if (explicit.length) return explicit.map(x => ({ id: x.locationId, names: x.names, match: 'verified_alias' }))
  const rows = places.map(row => ({ id: `place_name:${row.fmgId}`, names: row.fields.name })).filter(row => row.id === query || [row.names.it, row.names.en].some(n => n && normalize(n) === key))
  if (rows.length) return rows.map(row => ({ ...row, match: row.id === query ? 'id' : 'exact' }))
  return places.map(row => ({ id: `place_name:${row.fmgId}`, names: row.fields.name })).filter(row => [row.names.it, row.names.en].some(n => n && normalize(n).includes(key))).map(row => ({ ...row, match: 'partial' }))
}
export function itemMatches(query, items, requestedCategory = null, aliases = []) {
  const exactId = query.match(/^([a-z_]+):(\d+)$/)
  if (exactId) return items.filter(row => (!requestedCategory || row.category === requestedCategory) && row.category === exactId[1] && row.fmgId === exactId[2]).map(row => ({ row, match: 'explicit_id' }))
  const key = normalize(query)
  const candidates = items.filter(row => !requestedCategory || row.category === requestedCategory)
  const exact = candidates.filter(row => [row.fields.name?.it, row.fields.name?.en].some(n => n && normalize(n) === key))
  if (exact.length) return exact.map(row => ({ row, match: 'exact' }))
  const aliasKeys = aliases.filter(a => a.verified === true && a.source && normalize(a.value) === key).map(a => a.itemKey)
  const matchedAliases = candidates.filter(row => aliasKeys.includes(itemKey(row)))
  if (matchedAliases.length) return matchedAliases.map(row => ({ row, match: 'verified_alias' }))
  return candidates.filter(row => [row.fields.name?.it, row.fields.name?.en].some(n => n && normalize(n).includes(key))).map(row => ({ row, match: 'partial' }))
}
export function collapseWeaponVariants(matches) {
  const unique = new Map()
  for (const match of matches) {
    const row = match.row
    const key = itemKey(row)
    if (!unique.has(key)) unique.set(key, match)
  }
  return [...unique.values()]
}
export function imageFor(item, overrides = {}) {
  const key = itemKey(item)
  const image = overrides[key]
  const category = { weapons: 'weapon', armor: 'armor', talismans: 'talisman', spells: 'spell', goods: 'goods' }[item.category]
  if (!category) return image?.verified && image.url && image.source ? { url: image.url, source: 'editorial', provenance: image.source, available: true } : { url: null, source: null, available: false }
  const { resolveItemImage } = loadTs('src/lib/elden-save-reader.ts')
  return resolveItemImage(category, Number(item.fmgId), image)
}
export function annotations() { return readLocal(join(localRoot(), 'cache', 'keywords.json'), { schema: 1, items: {} }) }
export function evaluations() { return readLocal(join(localRoot(), 'cache', 'evaluations.json'), { schema: 1, items: {} }) }
export function history() { return readLocal(join(localRoot(), 'cache', 'discovery-history.json'), { schema: 1, items: {} }) }
export function evaluationFor(row, data, language = 'it') {
  const entry = data.items[`${itemKey(row)}:${language}`]
  if (!entry) return { status: 'not_analyzed' }
  const description = row.fields.description?.[language] ?? null
  if ((description ? hashDescription(description) : null) !== entry.descriptionHash) return { ...entry, status: 'stale' }
  return { ...entry, status: entry.relevance }
}
export function classifyCandidate(evaluation, record, contextNote = null) {
  if (contextNote) return 'context_update'
  if (record?.documentation === 'confirmed' && record?.progressionPending === true) return 'progression_update'
  if (record?.documentation === 'confirmed' && !contextNote) return 'documented'
  if (evaluation.status === 'irrelevant') return 'excluded'
  if (evaluation.status === 'relevant') return 'relevant'
  return 'uncertain'
}
export function annotationFor(row, data, language = 'it') {
  const key = `${itemKey(row)}:${language}`
  const entry = data.items[key]
  if (!entry) return { status: 'missing', keywords: [] }
  const description = row.fields.description?.[language]
  if (!description || hashDescription(description) !== entry.descriptionHash) return { ...entry, status: 'stale' }
  return { ...entry, status: entry.approval }
}
export function mergeInventory(previous, incoming) {
  const map = new Map()
  const add = entry => {
    const identity = JSON.stringify([entry.itemKey ?? null, entry.itemKey ? null : entry.inputName ?? null, entry.acquisitionType, [...(entry.conditions ?? [])].sort()])
    const old = map.get(identity)
    if (!old) map.set(identity, entry)
    else {
      const priority = { unverified: 0, source_checked: 1, author_approved: 2 }
      const verificationStatus = (priority[entry.verificationStatus] ?? 0) > (priority[old.verificationStatus] ?? 0) ? entry.verificationStatus : old.verificationStatus
      map.set(identity, { ...old, verificationStatus, contextNote: old.contextNote ?? entry.contextNote ?? null, sources: [...new Set([...(old.sources ?? []), ...(entry.sources ?? [])])] })
    }
  }
  for (const entry of previous?.items ?? []) add(entry)
  for (const entry of incoming) add(entry)
  return [...map.values()]
}

export function inventoryOutcome(coverage, counts) {
  if (counts.relevant + counts.uncertain + counts.context_update + (counts.progression_update ?? 0) > 0) return 'candidates_present'
  if (counts.unresolved) return 'incomplete_unresolved'
  return coverage === 'complete' ? 'none_in_complete_inventory' : 'none_in_partial_inventory'
}
