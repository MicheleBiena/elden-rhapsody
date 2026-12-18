import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { run, positionalArgs } from './shared.mjs'
import { annotations, catalogs, evaluations, hashDescription, history, itemKey, localRoot, writeLocal } from './location-core.mjs'

run(() => {
  const args = positionalArgs(process.argv.slice(2), 'Uso: node scripts/editorial/review-import.mjs <file.json>', 1)
  if (!args) return
  const [file] = args
  const input = JSON.parse(readFileSync(file, 'utf8'))
  const rows = new Map(catalogs().items.map(row => [itemKey(row), row]))
  const assessments = evaluations(), notes = annotations(), discoveries = history()
  let created = 0, reused = 0, skippedApproved = 0, evidenceCount = 0
  for (const entry of input.evaluations ?? []) {
    const row = rows.get(entry.itemKey), language = entry.language ?? 'it'
    const reusedEntry = entry.reuseFrom ? assessments.items[`${entry.reuseFrom}:${language}`] : null
    const relevance = reusedEntry?.relevance ?? entry.relevance, reason = reusedEntry?.reason ?? entry.reason
    if (!row || !['it', 'en'].includes(language) || !['relevant', 'irrelevant', 'uncertain'].includes(relevance) || !reason) throw new Error(`Valutazione non valida: ${entry.itemKey}`)
    const description = row.fields.description?.[language] ?? null
    if (!description && relevance !== 'uncertain') throw new Error(`Descrizione assente: ${entry.itemKey} deve restare incerto.`)
    const key = `${entry.itemKey}:${language}`, hash = description ? hashDescription(description) : null, old = assessments.items[key]
    const sourceDescription = entry.reuseFrom ? rows.get(entry.reuseFrom)?.fields.description?.[language] : null
    if (entry.reuseFrom && (!reusedEntry || !hash || !sourceDescription || hashDescription(sourceDescription) !== hash || reusedEntry.descriptionHash !== hash)) throw new Error(`Riutilizzo impossibile: descrizione diversa o valutazione mancante per ${entry.itemKey}.`)
    if (old?.approval === 'approved' && !entry.replaceApproved) { skippedApproved++; continue }
    if (old && old.descriptionHash === hash && !entry.reassess) { reused++; continue }
    if (entry.keywords && (!Array.isArray(entry.keywords) || entry.keywords.length < 1 || entry.keywords.length > 2 || entry.keywords.some(x => typeof x !== 'string' || !x.trim()))) throw new Error(`Parole chiave non valide: ${entry.itemKey}`)
    assessments.items[key] = { schema: 1, itemKey: entry.itemKey, language, descriptionHash: hash, relevance, reason, reuseFrom: entry.reuseFrom ?? null, origin: 'editorial-interpretation', by: entry.by ?? 'Codex', approval: 'draft', updatedAt: new Date().toISOString() }
    const previousNote = notes.items[key]
    if (entry.keywords && (!previousNote || (previousNote.approval !== 'approved' && (entry.reassess || previousNote.descriptionHash !== hash)))) {
      notes.items[key] = { schema: 1, itemKey: entry.itemKey, language, descriptionHash: hash, keywords: entry.keywords, origin: 'editorial-interpretation', by: entry.by ?? 'Codex', approval: 'draft', updatedAt: new Date().toISOString() }
    }
    created++
  }
  for (const entry of input.evidence ?? []) {
    if (!rows.has(entry.itemKey) || !['obtained', 'documentation', 'mention', 'theory', 'anticipation'].includes(entry.kind) || !entry.source || !entry.detail || !['confirmed', 'provisional'].includes(entry.confidence)) throw new Error(`Evidenza non valida: ${entry.itemKey}`)
    const record = discoveries.items[entry.itemKey] ?? { obtained: 'unverified', documentation: 'unverified', evidence: [] }
    if (entry.newForRun && (entry.kind !== 'obtained' || entry.confidence !== 'confirmed')) throw new Error('newForRun richiede una prova confermata di ottenimento.')
    const evidence = { kind: entry.kind, confidence: entry.confidence, source: entry.source, detail: entry.detail, ...(entry.newForRun ? { newForRun: true } : {}) }
    if (!record.evidence.some(x => JSON.stringify(x) === JSON.stringify(evidence))) { record.evidence.push(evidence); evidenceCount++; if (entry.newForRun) record.progressionPending = true }
    if (entry.confidence === 'confirmed' && (entry.kind === 'obtained' || entry.kind === 'documentation')) record[entry.kind] = 'confirmed'
    discoveries.items[entry.itemKey] = record
  }
  for (const id of input.acknowledgeProgression ?? []) {
    if (!discoveries.items[id]?.progressionPending) throw new Error(`Nessun ottenimento da prendere in carico: ${id}`)
    discoveries.items[id].progressionPending = false
  }
  writeLocal(join(localRoot(), 'cache', 'evaluations.json'), assessments)
  writeLocal(join(localRoot(), 'cache', 'keywords.json'), notes)
  writeLocal(join(localRoot(), 'cache', 'discovery-history.json'), discoveries)
  console.log(`Valutazioni nuove: ${created}; riutilizzate: ${reused}; approvate protette: ${skippedApproved}; evidenze aggiunte: ${evidenceCount}.`)
})
