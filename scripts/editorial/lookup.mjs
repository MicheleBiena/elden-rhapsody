import { loadTs, output, parseArgs, run } from './shared.mjs'

run(() => {
  const options = parseArgs(process.argv.slice(2), { author: true })
  if (options.help) {
    console.log('Uso: node scripts/editorial/lookup.mjs <ricerca> [altre ricerche] [--limit 1..50] [--full] [--json] [--author]\n--author include i consigli di Trainer nei dettagli; le ricerche non li indicizzano. Archivio post-run escluso.')
    return
  }
  const { concepts, connections } = loadTs('src/data/project.ts')
  const { quests } = loadTs('src/data/quests.ts')
  const { boardGroups } = loadTs('src/data/boardGroups.ts')
  const { normalizeKeyword, conceptExcerpt, questExcerpt } = loadTs('src/lib/keywordSearch.ts')
  const byId = new Map(concepts.map(c => [c.id, c]))
  const rank = (id, name, query, tags = []) => {
    const key = normalizeKeyword(query.trim())
    const normalizedId = normalizeKeyword(id), title = normalizeKeyword(name)
    if (normalizedId === key) return 0
    if (title === key) return 1
    if (title.includes(key) || normalizedId.includes(key)) return 2
    if (tags.some(tag => normalizeKeyword(tag).includes(key))) return 3
    return 4
  }
  function conceptResult(c, excerpt) {
    const associated = quests.filter(q => q.linkedConceptIds?.includes(c.id)).map(q => ({ id: q.id, title: q.title }))
    const related = connections.filter(x => x.from === c.id || x.to === c.id).map(x => {
      const id = x.from === c.id ? x.to : x.from
      return { id, title: byId.get(id)?.name ?? null, label: x.label, kind: x.kind }
    })
    const result = { type: 'concept', id: c.id, title: c.name, category: c.category, state: c.state, group: boardGroups.find(g => g.conceptIds.includes(c.id))?.label ?? null, quests: associated, connections: related, image: c.imageUrl ?? null, excerpt: excerpt ?? null, source: 'src/data/project.ts' }
    if (options.full) result.detail = { summary: c.summary, body: c.body, textSections: c.textSections ?? [], evidence: c.evidence, questions: c.questions, tags: c.tags, gallery: c.gallery ?? [], externalLinks: c.externalLinks ?? [] }
    return result
  }
  function questResult(q, excerpt) {
    const result = { type: 'quest', id: q.id, title: q.title, category: 'Quest', state: q.status, group: q.region, quests: [], connections: (q.linkedConceptIds ?? []).map(id => ({ id, title: byId.get(id)?.name ?? null })), image: q.portrait?.imageUrl ?? null, excerpt: excerpt ?? null, source: 'src/data/quests.ts' }
    if (options.full) {
      result.detail = { npc: q.npc, summary: q.summary, lastSeen: q.lastSeen ?? null, destination: q.destination ?? null, steps: q.steps, nextStep: q.nextStep ?? null, gallery: q.gallery ?? [] }
      if (options.author && q.trainerAdvice) result.detail.authorOnly = { trainerAdvice: q.trainerAdvice, trainerAdviceImage: q.trainerAdviceImage ?? null }
    }
    return result
  }
  const results = options.queries.map(query => {
    const key = normalizeKeyword(query.trim())
    const found = [
      ...concepts.flatMap(c => { const excerpt = conceptExcerpt(c, key); return excerpt || normalizeKeyword(c.id).includes(key) ? [{ rank: rank(c.id, c.name, query, c.tags), value: conceptResult(c, excerpt) }] : [] }),
      ...quests.flatMap(q => { const excerpt = questExcerpt(q, key); return excerpt || normalizeKeyword(q.id).includes(key) ? [{ rank: rank(q.id, q.title, query), value: questResult(q, excerpt) }] : [] }),
    ].sort((a, b) => a.rank - b.rank || a.value.title.localeCompare(b.value.title, 'it') || a.value.id.localeCompare(b.value.id))
    return { query, total: found.length, ambiguous: found.length > 1, truncated: found.length > options.limit, results: found.slice(0, options.limit).map(x => x.value) }
  })
  output(results, options, entry => {
    const header = `Ricerca: ${entry.query} — ${entry.total} risultati${entry.ambiguous ? ' (ambigua)' : ''}${entry.truncated ? `; mostrati ${entry.results.length}` : ''}`
    if (!entry.total) return `${header}\n  Nessun risultato.`
    return [header, ...entry.results.map(r => [
      `  ${r.type === 'quest' ? 'Quest' : r.category}: ${r.title} [${r.id}] · ${r.state} · ${r.group ?? 'senza gruppo'}`,
      `    Fonte: ${r.source} · Immagine: ${r.image ?? 'non disponibile'}`,
      `    Quest: ${r.quests.map(q => `${q.title} [${q.id}]`).join(', ') || 'nessuna'}; collegamenti: ${r.connections.map(c => `${c.title ?? '?'} [${c.id}]`).join(', ') || 'nessuno'}`,
      r.excerpt ? `    Estratto: ${r.excerpt}` : null,
      r.detail ? `    Dettaglio: ${JSON.stringify(r.detail)}` : null,
    ].filter(Boolean).join('\n'))].join('\n')
  })
})
