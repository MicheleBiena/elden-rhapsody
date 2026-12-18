import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { run, positionalArgs } from './shared.mjs'
import { cachePath, catalogs, collapseWeaponVariants, itemKey, itemMatches, localRoot, locationMatches, mergeInventory, readLocal, writeLocal } from './location-core.mjs'

const types = ['pickup', 'boss_reward', 'guaranteed_drop', 'random_drop', 'quest_reward', 'purchase', 'unknown']
run(() => {
  const args = positionalArgs(process.argv.slice(2), 'Uso: node scripts/editorial/location-import.mjs <file.json>', 1)
  if (!args) return
  const [path] = args
  const input = JSON.parse(readFileSync(path, 'utf8'))
  if (!input.source?.id || !/^[a-z0-9-]+$/.test(input.source.id) || !input.source.name || !Array.isArray(input.items)) throw new Error('Servono source.id, source.name e items[].')
  if (['game-fmg', 'build-lab', 'saveforge-icons', 'author', 'editorial-interpretation'].includes(input.source.id)) throw new Error('ID fonte riservato: usare un identificatore specifico per la fonte importata.')
  if (input.source.kind && !['external-location', 'author'].includes(input.source.kind)) throw new Error('La fonte importata deve essere external-location o author.')
  if (input.coverage && !['partial', 'complete'].includes(input.coverage)) throw new Error('Copertura non valida.')
  if (input.locationType && !['region', 'subregion', 'dungeon', 'location', 'unknown'].includes(input.locationType)) throw new Error('Tipo di luogo non valido.')
  if (input.staleAfterDays !== undefined && (!Number.isInteger(input.staleAfterDays) || input.staleAfterDays < 1)) throw new Error('staleAfterDays deve essere un intero positivo.')
  const { items, places } = catalogs()
  const itemAliases = readLocal(join(localRoot(), 'sources', 'item-aliases.json'), [])
  const query = input.locationId ?? input.location
  if (!query) throw new Error('Indicare locationId o location.')
  const locations = locationMatches(query, places)
  if (locations.length !== 1) throw new Error(`Luogo ambiguo o assente (${locations.length} corrispondenze): specificare locationId.`)
  const location = locations[0]
  if (input.locationId && !places.some(p => `place_name:${p.fmgId}` === location.id)) throw new Error('ID luogo non presente nel catalogo FMG.')
  const incoming = input.items.map(entry => {
    const type = entry.acquisitionType ?? 'unknown'
    if (!types.includes(type) || !Array.isArray(entry.conditions ?? []) || !['unverified', 'source_checked', 'author_approved'].includes(entry.verificationStatus ?? 'unverified')) throw new Error(`Tipo, condizioni o verifica non validi per ${entry.name ?? entry.itemKey}`)
    const term = entry.itemKey ?? entry.name
    if (!term) throw new Error('Oggetto senza nome o itemKey.')
    const found = collapseWeaponVariants(itemMatches(term, items, entry.category ?? null, itemAliases))
    const selected = found.length === 1 && found[0].match !== 'partial' ? found[0] : null
    if (entry.itemKey && !selected) throw new Error(`ID oggetto non trovato: ${entry.itemKey}`)
    return {
      inputName: entry.name ?? null, itemKey: selected ? itemKey(selected.row) : null,
      association: selected ? selected.match : found.length ? 'ambiguous_or_partial' : 'missing',
      candidates: selected ? [] : found.slice(0, 20).map(x => itemKey(x.row)), candidateCount: selected ? 1 : found.length,
      acquisitionType: type, conditions: entry.conditions ?? [], sources: [input.source.id],
      verificationStatus: entry.verificationStatus ?? 'unverified',
      contextNote: entry.contextNote ?? null,
    }
  })
  const file = cachePath(location.id)
  const old = readLocal(file)
  const aliases = [...(old?.aliases ?? [])]
  for (const alias of input.aliases ?? []) {
    if (!alias.value || alias.verified !== true || !alias.source) throw new Error('Ogni alias deve avere value, verified:true e source.')
    if (!aliases.some(a => a.value === alias.value)) aliases.push(alias)
  }
  const sourcePath = join(localRoot(), 'sources', 'registry.json')
  const registry = readLocal(sourcePath, { schema: 1, sources: {
    'game-fmg': { name: 'FMG originali del gioco', kind: 'official', manifest: '../manifests/resources.json' },
    'build-lab': { name: 'Cataloghi Build Lab', kind: 'technical', manifest: 'src/data/build/item-names.json' },
    'saveforge-icons': { name: 'SaveForge, icone alla revisione fissata', kind: 'images', revision: 'ee1042d7a5bd933f91e6f8a0162e0e0237a1c4c5', url: 'https://github.com/oisis/EldenRing-SaveForge', license: 'GPL-3.0', note: 'Licenza del progetto; verificare separatamente i diritti dei singoli asset.' },
    'author': { name: 'Informazioni fornite dall’autore', kind: 'author' },
    'editorial-interpretation': { name: 'Annotazioni editoriali', kind: 'interpretation' },
  } })
  const previous = registry.sources[input.source.id]
  if (previous?.url && input.source.url && previous.url !== input.source.url) throw new Error('ID fonte già associato a un URL diverso.')
  if (previous?.kind && input.source.kind && previous.kind !== input.source.kind) throw new Error('ID fonte già associato a un tipo diverso.')
  registry.sources[input.source.id] = { ...previous, ...input.source, kind: input.source.kind ?? previous?.kind ?? 'external-location' }
  const document = { schema: 1, locationId: location.id, names: location.names, aliases, locationType: input.locationType ?? old?.locationType ?? 'unknown',
    coverage: old?.coverage === 'complete' ? 'complete' : input.coverage === 'complete' ? 'complete' : 'partial',
    updatedAt: new Date().toISOString(), staleAfterDays: input.staleAfterDays ?? old?.staleAfterDays ?? 90,
    sources: [...new Set([...(old?.sources ?? []), input.source.id])], items: mergeInventory(old, incoming) }
  writeLocal(sourcePath, registry)
  writeLocal(file, document)
  const unresolved = incoming.filter(x => !x.itemKey).length
  console.log(`Inventario ${location.id}: ${document.items.length} candidati conservati; ${incoming.length} importati, ${unresolved} da risolvere. Copertura: ${document.coverage}.`)
})
