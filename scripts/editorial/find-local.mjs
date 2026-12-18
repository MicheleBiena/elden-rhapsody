import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { loadTs, output, parseArgs, readJson, root, run } from './shared.mjs'

export function searchLocal(kind) {
  run(() => {
    const options = parseArgs(process.argv.slice(2), { lang: true })
    if (kind === 'entity' && !process.argv.includes('--lang')) options.lang = 'both'
    if (options.help) {
      console.log(`Uso: node scripts/editorial/${kind}.mjs <ricerca o ID> [...] [--lang it|en|both] [--limit 1..50] [--full] [--json]\nCatalogo locale riservato all'autore: la presenza nei file non implica una scoperta nella run.`)
      return
    }
    const local = process.env.ELDEN_EDITORIAL_LOCAL || join(root, '.editorial-local')
    const path = join(local, 'catalogs', kind === 'entity' ? 'entities.json' : 'dialogues.json')
    if (!existsSync(path)) throw new Error('Catalogo locale assente: seguire la procedura di acquisizione ed estrazione nel README.')
    const data = readJson(path)
    if (data.schema !== 1 || !Array.isArray(data.records)) throw new Error('Catalogo locale non valido')
    const { normalizeKeyword } = loadTs('src/lib/keywordSearch.ts')
    const field = kind === 'entity' ? 'name' : 'text'
    const entries = options.queries.map(query => {
      const key = normalizeKeyword(query.trim())
      const found = data.records.flatMap(row => {
        const values = row.fields[field]
        const idMatch = row.fmgId === query.trim()
        const matches = ['it', 'en'].filter(lang => values[lang] && normalizeKeyword(values[lang]).includes(key))
        if (!idMatch && !matches.length) return []
        const exact = matches.some(lang => {
          const value = normalizeKeyword(values[lang])
          return value === key || (kind === 'entity' && lang === 'en' && value.replace(/^the\s+/, '') === key.replace(/^the\s+/, ''))
        })
        return [{ row, matches, rank: idMatch ? 0 : exact ? 1 : 2 }]
      }).sort((a, b) => a.rank - b.rank || Number(a.row.fmgId) - Number(b.row.fmgId) || a.row.category.localeCompare(b.row.category))
      const langs = options.lang === 'both' ? ['it', 'en'] : [options.lang]
      return { query, total: found.length, ambiguous: found.length > 1, truncated: found.length > options.limit, results: found.slice(0, options.limit).map(({ row, matches }) => ({
        category: row.category, fmgId: row.fmgId, matchedLanguages: matches,
        values: Object.fromEntries(langs.map(lang => {
          const value = row.fields[field][lang]
          if (!value || options.full || kind === 'entity') return [lang, value]
          const at = normalizeKeyword(value).indexOf(key)
          return [lang, at < 0 ? value.slice(0, 180) : `${at > 35 ? '…' : ''}${value.slice(Math.max(0, at - 35), at + key.length + 100)}${at + key.length + 100 < value.length ? '…' : ''}`]
        })),
        source: row.source[field],
      })) }
    })
    output(entries, options, entry => [
      `Ricerca riservata: ${entry.query} — ${entry.total} risultati${entry.ambiguous ? ' (ambigua)' : ''}${entry.truncated ? `; mostrati ${entry.results.length}` : ''}`,
      ...(entry.results.length ? entry.results.map(r => `  ${r.category}:${r.fmgId} · ${JSON.stringify(r.values)}\n    Fonte: ${JSON.stringify(r.source)}`) : ['  Nessun risultato.']),
    ].join('\n'))
  })
}
