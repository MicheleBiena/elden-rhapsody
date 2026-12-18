import { join } from 'node:path'
import { output, parseArgs, run } from './shared.mjs'
import { annotationFor, annotations, cachePath, catalogs, classifyCandidate, evaluationFor, evaluations, history, imageFor, inventoryOutcome, itemKey, localRoot, locationMatches, readLocal } from './location-core.mjs'

run(() => {
  const options = parseArgs(process.argv.slice(2))
  if (options.help) {
    console.log('Uso: node scripts/editorial/location.mjs <luogo o place_name:ID> [...] [--limit 1..50] [--full] [--json]\nSola lettura, offline: gli oggetti sono candidati, non scoperte della run.')
    return
  }
  const { items, places } = catalogs(), byItem = new Map(items.map(row => [itemKey(row), row]))
  const registry = readLocal(join(localRoot(), 'sources', 'registry.json'), { sources: {} })
  const overrides = readLocal(join(localRoot(), 'sources', 'editorial-images.json'), {})
  const notes = annotations()
  const assessments = evaluations(), discoveries = history()
  const results = options.queries.map(query => {
    const matches = locationMatches(query, places)
    if (matches.length !== 1) return { query, status: matches.length ? 'ambiguous' : 'not_found', candidates: matches.slice(0, options.limit), total: matches.length }
    const place = matches[0], inventory = readLocal(cachePath(place.id))
    if (!inventory) return { query, status: 'not_cached', place, candidates: [], total: 0 }
    const stale = !Number.isFinite(Date.parse(inventory.updatedAt)) || Date.now() - Date.parse(inventory.updatedAt) > (inventory.staleAfterDays ?? 90) * 86400000
    const mapped = inventory.items.map(entry => {
        const row = entry.itemKey ? byItem.get(entry.itemKey) : null
        const image = row ? imageFor(row, overrides) : { url: null, source: null, available: false }
        const evaluation = row ? evaluationFor(row, assessments) : { status: 'not_analyzed' }
        const discovery = entry.itemKey ? discoveries.items[entry.itemKey] ?? { obtained: 'unverified', documentation: 'unverified', evidence: [] } : null
        const section = row ? classifyCandidate(evaluation, discovery, entry.contextNote) : 'unresolved'
        return { itemKey: entry.itemKey, inputName: entry.inputName, names: row?.fields.name ?? null, association: row ? entry.association : entry.itemKey ? 'catalog_record_missing' : entry.association,
          candidates: entry.candidates, candidateCount: entry.candidateCount, acquisitionType: entry.acquisitionType, conditions: entry.conditions,
          verificationStatus: entry.verificationStatus, sources: entry.sources, contextNote: entry.contextNote ?? null, evaluation, discovery, section,
          keywords: row ? annotationFor(row, notes) : { status: 'missing', keywords: [] }, image,
          ...(options.full ? { description: row?.fields.description?.it ?? null } : {}) }
      })
    const counts = Object.fromEntries(['relevant', 'uncertain', 'context_update', 'progression_update', 'documented', 'excluded', 'unresolved'].map(section => [section, mapped.filter(item => item.section === section).length]))
    const visible = options.full ? mapped : mapped.filter(item => !['excluded', 'documented'].includes(item.section))
    visible.sort((a, b) => ['relevant', 'context_update', 'progression_update', 'uncertain', 'unresolved', 'documented', 'excluded'].indexOf(a.section) - ['relevant', 'context_update', 'progression_update', 'uncertain', 'unresolved', 'documented', 'excluded'].indexOf(b.section))
    return { query, status: stale ? 'stale' : 'cached', place, locationType: inventory.locationType ?? 'unknown', coverage: inventory.coverage, updatedAt: inventory.updatedAt, staleAfterDays: inventory.staleAfterDays,
      sources: inventory.sources.map(id => ({ id, ...(registry.sources[id] ?? { missing: true }) })), total: inventory.items.length, counts, outcome: inventoryOutcome(inventory.coverage, counts), truncated: visible.length > options.limit, items: visible.slice(0, options.limit) }
  })
  output(results, options, entry => {
    if (entry.status === 'ambiguous' || entry.status === 'not_found') return `Luogo: ${entry.query} — ${entry.status}; ${entry.total} candidati\n${entry.candidates.map(c => `  ${c.id} · ${c.names.it ?? '?'} / ${c.names.en ?? '?'}`).join('\n')}`
    if (entry.status === 'not_cached') return `${entry.place.names.it ?? entry.query} — inventario assente dalla cache. Importazione assistita necessaria.`
    const header = `${entry.place.names.it ?? '?'} — ${entry.place.names.en ?? '?'} [${entry.place.id}]\nLuogo: ${entry.locationType}; inventario: ${entry.coverage}; cache: ${entry.status}; ${entry.total} voci${entry.truncated ? `, mostrati ${entry.items.length}` : ''}. I candidati non sono scoperte confermate.\nGià documentati: ${entry.counts.documented}; non rilevanti: ${entry.counts.excluded}; irrisolti: ${entry.counts.unresolved}.`
    const outcome = { incomplete_unresolved: 'Inventario incompleto: associazioni irrisolte; nessuna conclusione sulla rilevanza degli oggetti mancanti.', none_in_partial_inventory: 'Nessun candidato rilevante individuato: inventario parziale, non prova assenza di altri oggetti.', none_in_complete_inventory: 'Nessun candidato rilevante nell?inventario dichiarato completo.', candidates_present: '' }[entry.outcome]
    const lines = entry.items.map((item, index) => {
      const keywords = item.keywords.keywords.length ? `${item.keywords.keywords.join(' · ')} (${item.keywords.status})` : 'parole chiave da annotare'
      const image = item.image.available ? `riferimento immagine: ${item.image.source}` : 'immagine mancante'
      return `  [${index + 1}] ${item.names?.it ?? item.inputName ?? '?'} / ${item.names?.en ?? '?'} [${item.section}]\n      ${keywords}\n      ${item.itemKey ?? `${item.association} (${item.candidateCount} candidati)`} | ${item.acquisitionType} | ${image}${item.conditions?.length ? `\n      Condizioni: ${item.conditions.join('; ')}` : ''}${!item.itemKey && item.candidates?.length ? `\n      Possibili ID: ${item.candidates.slice(0, 5).join(', ')}${item.candidates.length > 5 ? '? (elenco completo con --full)' : ''}` : ''}${item.section === 'progression_update' ? '\n      Nuovo ottenimento confermato: contenuto narrativo gi? documentato.' : ''}${item.contextNote ? `\n      Nuovo contesto: ${item.contextNote}` : ''}${options.full ? `\n      Valutazione: ${item.evaluation.status}; motivo: ${item.evaluation.reason ?? 'non valutato'}; ottenuto: ${item.discovery?.obtained ?? 'unverified'}; documentato: ${item.discovery?.documentation ?? 'unverified'}\n      Condizioni: ${JSON.stringify(item.conditions)}; fonti: ${item.sources.join(', ')}; verifica: ${item.verificationStatus}; candidati: ${item.candidates.join(', ')}\n      Descrizione ufficiale: ${item.description ?? 'non disponibile'}` : ''}`
    })
    return [header, outcome, `Fonti: ${entry.sources.map(s => `${s.name ?? s.id}${s.url ? ` (${s.url})` : ''}${options.full ? ` [${s.kind ?? 'tipo non indicato'}; consultata: ${s.consultedAt ?? 'non indicata'}; licenza: ${s.license ?? 'non indicata'}]` : ''}`).join('; ')}`, ...lines].join('\n')
  })
})
