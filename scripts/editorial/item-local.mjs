import { join } from 'node:path'
import { loadTs, output, parseArgs, readJson, root, run } from './shared.mjs'

run(() => {
  const options = parseArgs(process.argv.slice(2), { category: true, lang: true })
  if (options.help) {
    console.log('Uso: node scripts/editorial/item.mjs <nome o ID> [...] [--category weapons|armor|talismans|spells|goods|magic|ashes_of_war|arts] [--lang it|en|both] [--limit 1..50] [--full] [--json]')
    return
  }
  const categories = ['weapons', 'armor', 'talismans', 'spells', 'goods', 'magic', 'ashes_of_war', 'arts']
  if (options.category && !categories.includes(options.category)) throw new Error(`Categoria non valida: usare ${categories.join(', ')}`)
  const local = process.env.ELDEN_EDITORIAL_LOCAL || join(root, '.editorial-local')
  const catalog = readJson(join(local, 'catalogs', 'items.json'))
  if (catalog.schema !== 1 || !Array.isArray(catalog.records)) throw new Error('Catalogo FMG locale non valido')
  const names = readJson('src/data/build/item-names.json')
  const stats = readJson('src/data/build/item-stats.json')
  const { getItemDescription } = loadTs('src/lib/elden-item-descriptions.ts')
  const { getIconUrl } = loadTs('src/lib/elden-save-reader.ts')
  const { normalizeKeyword } = loadTs('src/lib/keywordSearch.ts')
  const compact = s => normalizeKeyword(s).replace(/[^a-z0-9]/g, '')
  const records = new Map()
  for (const category of ['weapons', 'armor', 'talismans', 'spells', 'goods']) {
    const entries = category === 'spells' ? Object.keys(names.spellTypes).map(id => [id, names.goods[id]]) : Object.entries(names[category])
    for (const [id, name] of entries) {
      if (!name || (category === 'goods' && names.spellTypes[id])) continue
      records.set(`${category}:${id}`, { category, id, catalogName: name })
    }
  }
  for (const row of catalog.records) {
    const key = `${row.category}:${row.fmgId}`
    const old = records.get(key) ?? { category: row.category, id: row.fmgId, catalogName: null }
    records.set(key, { ...old, fmg: row })
  }
  const list = [...records.values()].map(item => {
    const baseId = item.category === 'weapons' ? String(Math.floor(Number(item.id) / 10000) * 10000) : item.id
    const cat = { weapons: 'weapon', armor: 'armor', talismans: 'talisman', spells: 'spell' }[item.category]
    const iconPath = cat || item.category === 'goods' ? getIconUrl(cat ?? 'goods', Number(item.id)) ?? null : null
    const fallbackDescription = cat ? getItemDescription({ id: Number(item.id), category: cat }) : null
    const baseRecord = records.get(`${item.category}:${baseId}`)?.fmg
    const fields = item.fmg?.fields ?? {}
    const nameIt = fields.name?.it ?? null, nameEn = fields.name?.en ?? null
    const descriptionIt = fields.description?.it ?? baseRecord?.fields.description?.it ?? fallbackDescription
    const descriptionEn = fields.description?.en ?? baseRecord?.fields.description?.en ?? null
    return { ...item, baseId, iconPath, nameIt, nameEn, descriptionIt, descriptionEn, stats: stats[item.category]?.[item.id] ?? null, baseRecord }
  })
  const entries = options.queries.map(query => {
    const key = normalizeKeyword(query.trim()), compactKey = compact(query.trim())
    const found = list.flatMap(item => {
      if (options.category && options.category !== item.category) return []
      const candidates = [['name_it', item.nameIt], ['name_en', item.nameEn], ['catalog_name', item.catalogName]].filter(([, value]) => value)
      const filename = item.iconPath?.split('/').pop()?.replace(/\.[^.]+$/, '') ?? ''
      let match = item.id === query.trim() ? { rank: 0, field: 'id' } : null
      for (const [field, value] of candidates) {
        const n = normalizeKeyword(value)
        const rank = n === key ? 1 : n.startsWith(key) ? 2 : n.includes(key) ? 3 : 99
        if (rank < (match?.rank ?? 99)) match = { rank, field }
      }
      if (compactKey && compact(filename).includes(compactKey) && !match) match = { rank: 4, field: 'icon_filename' }
      return match ? [{ item, ...match }] : []
    }).sort((a, b) => a.rank - b.rank || (a.item.nameIt ?? a.item.nameEn ?? a.item.catalogName ?? '').localeCompare(b.item.nameIt ?? b.item.nameEn ?? b.item.catalogName ?? '', 'it') || a.item.category.localeCompare(b.item.category) || Number(a.item.id) - Number(b.item.id))
    return { query, total: found.length, ambiguous: found.length > 1, truncated: found.length > options.limit, results: found.slice(0, options.limit).map(({ item, field }) => {
      const info = item.fmg?.fields ?? {}
      const langs = options.lang === 'both' ? ['it', 'en'] : [options.lang]
      const descriptions = Object.fromEntries(langs.map(lang => [lang, lang === 'it' ? item.descriptionIt : item.descriptionEn]))
      return {
        id: item.id, fmgId: item.fmg?.fmgId ?? null, buildLabId: item.catalogName ? item.id : null, baseId: item.baseId, category: item.category,
        catalogName: item.nameIt ?? item.catalogName ?? item.nameEn, italianName: item.nameIt, englishName: item.nameEn,
        matchField: field, descriptionAvailable: Boolean(item.descriptionIt || item.descriptionEn), descriptionAvailability: { it: Boolean(item.descriptionIt), en: Boolean(item.descriptionEn) },
        imageAvailable: Boolean(item.iconPath), imageUrl: item.iconPath,
        source: { names: item.fmg?.source?.name ?? names.source, description: {
          it: item.fmg?.fields.description?.it ? item.fmg.source.description.it : item.baseRecord?.fields.description?.it ? item.baseRecord.source.description.it : item.descriptionIt ? 'Build Lab FMG italiani' : null,
          en: item.fmg?.fields.description?.en ? item.fmg.source.description.en : item.baseRecord?.fields.description?.en ? item.baseRecord.source.description.en : null,
        }, image: item.iconPath ? names.icons.source : null, stats: item.stats ? stats.source : null },
        ...(options.full ? { description: descriptions[options.lang === 'en' ? 'en' : 'it'] ?? null, descriptions, info: Object.fromEntries(['info', 'info2', 'effect'].filter(k => info[k]).map(k => [k, Object.fromEntries(langs.map(lang => [lang, info[k][lang] ?? null]))])), stats: item.stats } : {}),
      }
    }) }
  })
  output(entries, options, entry => {
    const header = `Ricerca: ${entry.query} — ${entry.total} risultati${entry.ambiguous ? ' (ambigua)' : ''}${entry.truncated ? `; mostrati ${entry.results.length}` : ''}`
    if (!entry.total) return `${header}\n  Oggetto non trovato.`
    return [header, ...entry.results.map(r => [
      `  ${r.catalogName} [${r.category}:${r.id}]${r.baseId !== r.id ? ` · ID base ${r.baseId}` : ''}`,
      `    Italiano: ${r.italianName ?? 'non disponibile'}; inglese: ${r.englishName ?? 'non disponibile'}; corrispondenza: ${r.matchField}`,
      `    Descrizioni: IT ${r.descriptionAvailability.it ? 'disponibile' : 'mancante'}, EN ${r.descriptionAvailability.en ? 'disponibile' : 'mancante'}; immagine: ${r.imageUrl ?? 'mancante'}`,
      `    Fonte nomi: ${JSON.stringify(r.source.names)}; descrizioni: ${JSON.stringify(r.source.description)}`,
      options.full ? `    Descrizioni: ${JSON.stringify(r.descriptions)}\n    Altri testi: ${JSON.stringify(r.info)}\n    Statistiche: ${r.stats ? JSON.stringify(r.stats) : 'non disponibili'}` : null,
    ].filter(Boolean).join('\n'))].join('\n')
  })
})
