import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { root, run, positionalArgs } from './shared.mjs'

run(() => {
  if (!positionalArgs(process.argv.slice(2), 'Uso: node scripts/editorial/verify-local.mjs (nessun argomento)', 0)) return
  const local = join(root, '.editorial-local'), dist = join(root, 'dist')
  if (!existsSync(dist)) throw new Error('Eseguire prima la build: dist assente.')
  const ignored = spawnSync('git', ['check-ignore', '--no-index', '.editorial-local/catalogs/items.json'], { cwd: root, encoding: 'utf8' })
  if (ignored.status !== 0) throw new Error('Il catalogo locale non risulta ignorato da Git.')
  const tracked = spawnSync('git', ['ls-files', '--', '.editorial-local'], { cwd: root, encoding: 'utf8' })
  if (tracked.status !== 0 || tracked.stdout.trim()) throw new Error('Sono presenti file locali tracciati da Git.')
  const files = []
  const visit = dir => { for (const name of readdirSync(dir)) { const path = join(dir, name); if (statSync(path).isDirectory()) visit(path); else files.push(path) } }
  visit(dist)
  if (files.some(p => p.includes('.editorial-local'))) throw new Error('Directory locale presente nella build.')
  const sha = buffer => createHash('sha256').update(buffer).digest('hex')
  const bundles = files.map(path => readFileSync(path))
  for (const name of ['items', 'entities', 'dialogues']) {
    const path = join(local, 'catalogs', `${name}.json`)
    if (existsSync(path) && bundles.some(b => sha(b) === sha(readFileSync(path)))) throw new Error(`Catalogo ${name} presente nella build.`)
  }
  const locationDir = join(local, 'cache', 'locations')
  if (existsSync(locationDir)) for (const name of readdirSync(locationDir).filter(x => x.endsWith('.json'))) {
    const data = readFileSync(join(locationDir, name))
    if (bundles.some(b => sha(b) === sha(data))) throw new Error('Inventario locale completo presente nella build.')
  }
  for (const path of [join(local, 'cache', 'keywords.json'), join(local, 'cache', 'evaluations.json'), join(local, 'cache', 'discovery-history.json'), join(local, 'cache', 'dialogue-sequences.json'), join(local, 'sources', 'registry.json')]) {
    if (existsSync(path) && bundles.some(b => sha(b) === sha(readFileSync(path)))) throw new Error('Cache o registro locale completo presente nella build.')
  }
  // Sample complete serialized local records, even if a bundler renamed the containing file.
  const sampledPaths = [join(local, 'cache', 'keywords.json'), join(local, 'cache', 'evaluations.json'), join(local, 'cache', 'discovery-history.json'), join(local, 'cache', 'dialogue-sequences.json'), join(local, 'sources', 'registry.json')]
  if (existsSync(locationDir)) sampledPaths.push(...readdirSync(locationDir).filter(x => x.endsWith('.json')).map(x => join(locationDir, x)))
  let sampled = 0
  for (const path of sampledPaths) if (existsSync(path)) {
    const data = JSON.parse(readFileSync(path, 'utf8'))
    const rows = Array.isArray(data.items) ? data.items : Object.values(data.items ?? data.sources ?? data.sequences ?? {})
    for (const row of rows.slice(0, 10)) {
      const sample = JSON.stringify(row)
      if (sample.length < 80) continue
      sampled++
      if (bundles.some(b => b.includes(Buffer.from(sample)))) throw new Error('Record locale incorporato nella build pubblica.')
    }
  }
  console.log(`Verificati ${sampled} record locali serializzati nei bundle (campionamento, non garanzia assoluta).`)
  const dialoguePath = join(local, 'catalogs', 'dialogues.json')
  if (existsSync(dialoguePath)) {
    const records = JSON.parse(readFileSync(dialoguePath, 'utf8')).records
    const samples = records.filter(x => x.source.text.en?.layer === 1).map(x => x.fields.text.en).filter(x => x && x.length > 80).slice(-5).map(x => x.slice(0, 60))
    if (!samples.length) throw new Error('Nessun campione di dialogo locale disponibile per la verifica.')
    if (samples.some(sample => bundles.some(b => b.includes(Buffer.from(sample))))) throw new Error('Campione di dialogo locale trovato nella build.')
    console.log(`Verificati ${samples.length} campioni di dialoghi locali nella build.`)
  }
  console.log('Directory locale ignorata da Git; nessun catalogo, inventario o registro locale completo trovato in dist.')
})
