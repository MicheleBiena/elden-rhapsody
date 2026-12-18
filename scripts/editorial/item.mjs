import { loadTs, output, parseArgs, readJson, run } from './shared.mjs'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { root } from './shared.mjs'

const local = process.env.ELDEN_EDITORIAL_LOCAL || join(root, '.editorial-local')
if (existsSync(join(local, 'catalogs', 'items.json'))) await import('./item-local.mjs')
else run(() => {
  const options = parseArgs(process.argv.slice(2), { category: true, lang: true })
  if (options.help) {
    console.log('Uso: node scripts/editorial/item.mjs <nome o ID> [altre ricerche] [--category weapons|armor|talismans|spells|goods] [--lang it|en|both] [--limit 1..50] [--full] [--json]\nSenza catalogo locale, i nomi dei file immagine sono indizi di ricerca e la descrizione inglese non è disponibile.')
    return
  }
  const categories = ['weapons', 'armor', 'talismans', 'spells', 'goods']
  if (options.category && !categories.includes(options.category)) throw new Error(`Categoria non valida: usare ${categories.join(', ')}`)
  const names = readJson('src/data/build/item-names.json')
  const stats = readJson('src/data/build/item-stats.json')
  const { getItemDescription } = loadTs('src/lib/elden-item-descriptions.ts')
  const { getIconUrl } = loadTs('src/lib/elden-save-reader.ts')
  const { normalizeKeyword } = loadTs('src/lib/keywordSearch.ts')
  const compact = value => normalizeKeyword(value).replace(/[^a-z0-9]/g, '')
  const records = []
  for (const category of categories) {
    const entries = category === 'spells' ? Object.entries(names.spellTypes).map(([id]) => [id, names.goods[id]]) : Object.entries(names[category])
    for (const [id, name] of entries) {
      if (!name || (category === 'goods' && names.spellTypes[id])) continue
      const baseId = category === 'weapons' ? String(Math.floor(Number(id) / 10000) * 10000) : id
      const itemCategory = { weapons: 'weapon', armor: 'armor', talismans: 'talisman', spells: 'spell' }[category]
      const iconPath = getIconUrl(itemCategory ?? 'goods', Number(id)) ?? null
      const description = itemCategory ? getItemDescription({ id: Number(id), category: itemCategory }) : null
      records.push({ id, name, category, baseId, iconPath, description, itemStats: stats[category]?.[id] ?? null })
    }
  }
  const results = options.queries.map(query => {
    const key = normalizeKeyword(query.trim())
    const compactKey = compact(query.trim())
    const found = records.flatMap(item => {
      if (options.category && item.category !== options.category) return []
      const name = normalizeKeyword(item.name)
      const filename = item.iconPath?.split('/').pop()?.replace(/\.[^.]+$/, '') ?? ''
      const pathKey = compact(filename)
      let match = null
      if (item.id === query.trim()) match = { rank: 0, field: 'id' }
      else if (name === key) match = { rank: 0, field: 'catalog_name' }
      else if (name.startsWith(key)) match = { rank: 1, field: 'catalog_name' }
      else if (compactKey && pathKey === compactKey) match = { rank: 2, field: 'icon_filename' }
      else if (name.includes(key)) match = { rank: 3, field: 'catalog_name' }
      else if (compactKey && pathKey.includes(compactKey)) match = { rank: 4, field: 'icon_filename' }
      return match ? [{ item, ...match }] : []
    }).sort((a, b) => a.rank - b.rank || a.item.name.localeCompare(b.item.name, 'it') || a.item.category.localeCompare(b.item.category) || Number(a.item.id) - Number(b.item.id))
    return {
      query, total: found.length, ambiguous: found.length > 1, truncated: found.length > options.limit,
      results: found.slice(0, options.limit).map(({ item, field }) => ({
        id: item.id, baseId: item.baseId, category: item.category, catalogName: item.name,
        nameLanguage: 'italiano prevalente; lingua della singola voce non verificata', englishName: null,
        matchField: field, descriptionAvailable: Boolean(item.description), imageAvailable: Boolean(item.iconPath),
        imageUrl: item.iconPath,
        source: { names: names.source, description: item.description ? 'FMG italiani: src/data/build/item-descriptions.json' : null, image: item.iconPath ? names.icons.source : null, stats: item.itemStats ? stats.source : null },
        ...(options.full ? { description: options.lang === 'en' ? null : item.description, stats: item.itemStats } : {}),
      })),
    }
  })
  output(results, options, entry => {
    const header = `Ricerca: ${entry.query} — ${entry.total} risultati${entry.ambiguous ? ' (ambigua)' : ''}${entry.truncated ? `; mostrati ${entry.results.length}` : ''}`
    if (!entry.total) return `${header}\n  Oggetto non trovato.`
    return [header, ...entry.results.map(r => [
      `  ${r.catalogName} [${r.category}:${r.id}]${r.baseId !== r.id ? ` · ID base ${r.baseId}` : ''}`,
      `    Nome di catalogo (italiano prevalente; lingua non verificata per voce); nome inglese ufficiale: non disponibile`,
      `    Corrispondenza: ${r.matchField}; descrizione: ${r.descriptionAvailable ? 'disponibile' : 'mancante'}; immagine: ${r.imageUrl ?? 'mancante'}`,
      `    Fonte nomi: ${r.source.names.project}; descrizione: ${r.source.description ?? 'non disponibile'}; icona: ${r.source.image?.project ?? 'non disponibile'}`,
      options.full ? `    Descrizione: ${r.description ?? 'non disponibile'}\n    Statistiche: ${r.stats ? JSON.stringify(r.stats) : 'non disponibili'}` : null,
    ].filter(Boolean).join('\n'))].join('\n')
  })
})
