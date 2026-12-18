import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import { root } from './shared.mjs'
import { annotationFor, classifyCandidate, collapseWeaponVariants, evaluationFor, hashDescription, imageFor, itemMatches, mergeInventory } from './location-core.mjs'

const temp = mkdtempSync(join(tmpdir(), 'elden-location-test-'))
const env = { ...process.env, ELDEN_EDITORIAL_LOCAL: temp }
const cli = (script, args, expected = 0) => {
  const result = spawnSync(process.execPath, [`scripts/editorial/${script}.mjs`, ...args], { cwd: root, encoding: 'utf8', env })
  assert.equal(result.status, expected, result.stderr)
  return result.stdout
}
const write = (p, value) => { mkdirSync(join(p, '..'), { recursive: true }); writeFileSync(p, JSON.stringify(value)) }
const item = (category, id, it, en, description = 'Descrizione sintetica') => ({ category, fmgId: id, fields: { name: { it, en }, description: { it: description, en: null } }, source: {} })
try {
  const missing = spawnSync(process.execPath, ['scripts/editorial/location.mjs', 'Luogo'], { cwd: root, encoding: 'utf8', env })
  assert.notEqual(missing.status, 0)
  const items = [item('goods', '8977', 'Protesi di prova', 'Test Prosthesis'), item('goods', '900', 'Gemma', 'Gem'), item('talismans', '900', 'Gemma', 'Gem'), item('weapons', '3150000', 'Lama', 'Blade'), item('weapons', '3150100', 'Lama', 'Blade')]
  const places = [
    { category: 'place_name', fmgId: '1', fields: { name: { it: 'Città di prova', en: 'Test Town' } } },
    { category: 'place_name', fmgId: '2', fields: { name: { it: 'Città di prova', en: 'Test Town' } } },
  ]
  write(join(temp, 'catalogs', 'items.json'), { schema: 1, records: items })
  write(join(temp, 'catalogs', 'entities.json'), { schema: 1, records: places })
  assert.equal(JSON.parse(cli('location', ['Citta di prova', '--json']))[0].status, 'ambiguous')
  assert.equal(collapseWeaponVariants(itemMatches('Blade', items)).length, 2, 'ID diversi non vanno accorpati automaticamente')
  assert.equal(itemMatches('Gem', items).length, 2)
  assert.equal(itemMatches('alias prova', items, null, [{ value: 'alias prova', itemKey: 'goods:8977', verified: true, source: 'author' }])[0].match, 'verified_alias')
  assert.equal(itemMatches('alias prova', items, null, [{ value: 'alias prova', itemKey: 'goods:8977', verified: false, source: 'author' }]).length, 0)
  const input = { locationId: 'place_name:1', locationType: 'dungeon', coverage: 'partial', aliases: [{ value: 'Città di prova', verified: true, source: 'author' }, { value: 'Test Town', verified: true, source: 'author' }], source: { id: 'test-source', name: 'Fonte sintetica', url: 'https://example.test/guide', consultedAt: '2026-01-01' }, items: [
    { itemKey: 'goods:8977', name: 'Protesi di prova', acquisitionType: 'pickup', conditions: ['scrigno'], verificationStatus: 'source_checked' },
    { itemKey: 'goods:8977', name: 'Test Prosthesis', acquisitionType: 'pickup', conditions: ['scrigno'] },
    { name: 'Gem', acquisitionType: 'random_drop', conditions: ['probabilità non nota'] },
  ] }
  const inputPath = join(temp, 'input.json'); write(inputPath, input)
  cli('location-import', [inputPath])
  const cache = join(temp, 'cache', 'locations', '1.json')
  let doc = JSON.parse(readFileSync(cache, 'utf8'))
  assert.equal(doc.items.length, 2, 'I duplicati dello stesso oggetto e ottenimento vengono uniti')
  assert.equal(doc.items.find(x => x.inputName === 'Gem').itemKey, null)
  assert.equal(doc.items.find(x => x.inputName === 'Gem').candidateCount, 2)
  const before = readFileSync(cache)
  const it = JSON.parse(cli('location', ['Citta di prova', '--json']))[0]
  const en = JSON.parse(cli('location', ['Test Town', '--json']))[0]
  assert.equal(it.place.id, 'place_name:1'); assert.equal(en.place.id, it.place.id)
  assert.equal(it.coverage, 'partial'); assert.equal(it.locationType, 'dungeon'); assert.equal(it.items[1].acquisitionType, 'random_drop')
  assert.ok(before.equals(readFileSync(cache)), 'La consultazione deve essere senza effetti collaterali')
  cli('keyword', ['goods:8977', 'Valchiria', 'Marais', '--approve', '--by', 'test'])
  assert.equal(JSON.parse(cli('location', ['Test Town', '--json']))[0].items[0].keywords.status, 'approved')
  cli('keyword', ['goods:8977', 'Nuova', '--approve'], 1)
  input.items = [{ itemKey: 'weapons:3150000', name: 'Lama', acquisitionType: 'boss_reward', conditions: [] }]
  write(inputPath, input); cli('location-import', [inputPath])
  doc = JSON.parse(readFileSync(cache, 'utf8'))
  assert.equal(doc.items.length, 3)
  assert.equal(JSON.parse(cli('location', ['Test Town', '--json']))[0].items[0].keywords.status, 'approved')
  cli('location-resolve', ['place_name:1', 'Gem', 'goods:900'])
  doc = JSON.parse(readFileSync(cache, 'utf8'))
  assert.ok(doc.items.some(x => x.itemKey === 'goods:900' && x.acquisitionType === 'random_drop'))
  const row = items[0], note = { items: { 'goods:8977:it': { descriptionHash: hashDescription('testo precedente'), keywords: ['Altro'], approval: 'approved' } } }
  assert.equal(annotationFor(row, note).status, 'stale')
  assert.equal(imageFor(row).available, true)
  assert.equal(imageFor(row, { 'goods:8977': { url: './concepts/test.png', verified: true, source: 'author' } }).source, 'editorial')
  assert.equal(imageFor(row, { 'goods:8977': { url: './concepts/test.png', verified: false } }).source, 'saveforge')
  assert.equal(imageFor(row, { 'goods:8977': { url: './concepts/test.png', verified: true } }).source, 'saveforge')
  assert.equal(imageFor(items[1]).available, false)
  const merged = mergeInventory({ items: [doc.items[0]] }, [doc.items[0]])
  assert.equal(merged.length, 1)
  const protectedEntry = { ...doc.items[0], verificationStatus: 'author_approved' }
  assert.equal(mergeInventory({ items: [protectedEntry] }, [{ ...protectedEntry, verificationStatus: 'unverified' }])[0].verificationStatus, 'author_approved')
  doc.updatedAt = '2000-01-01T00:00:00.000Z'; write(cache, doc)
  assert.equal(JSON.parse(cli('location', ['Test Town', '--json']))[0].status, 'stale')
  // Le fixture dichiarano giudizi editoriali: il test verifica gli stati, non la semantica.
  const synthetic = [
    item('goods', '201', 'Consumabile comune', 'Common', 'La grazia nasce dalle stelle.'),
    item('goods', '202', 'Pietra [1]', 'Stone [1]', 'Estratta per le truppe reali.'),
    item('goods', '203', 'Pietra [2]', 'Stone [2]', 'Solo potenziamento.'),
    item('goods', '204', 'Rara', 'Rare', 'Un oggetto blu.'),
    item('weapons', '205', 'Premio boss', 'Boss reward', 'Lama affilata.'),
    item('goods', '206', 'Dubbio', 'Doubt', 'Significato ambiguo.'),
    item('goods', '207', 'Assente', 'Missing', null),
    item('weapons', '208', 'Variante', 'Variant', 'Testo uguale.'),
    item('weapons', '209', 'Variante', 'Variant', 'Testo uguale.'),
  ]
  items.push(...synthetic); write(join(temp, 'catalogs', 'items.json'), { schema: 1, records: items })
  const review = { evaluations: [
    {itemKey:'goods:201', relevance:'relevant', reason:'cosmologia', keywords:['Grazia']},
    {itemKey:'goods:202', relevance:'relevant', reason:'storia', keywords:['Truppe']},
    {itemKey:'goods:203', relevance:'irrelevant', reason:'meccanica'},
    {itemKey:'goods:204', relevance:'irrelevant', reason:'estetica'},
    {itemKey:'weapons:205', relevance:'irrelevant', reason:'estetica'},
    {itemKey:'goods:206', relevance:'uncertain', reason:'dubbio'},
    {itemKey:'goods:207', relevance:'uncertain', reason:'assenza testo'},
    {itemKey:'weapons:208', relevance:'relevant', reason:'confronto', keywords:['Storia']},
    {itemKey:'weapons:209', reuseFrom:'weapons:208'},
    {itemKey:'goods:8977', relevance:'relevant', reason:'prova', keywords:['Da non sostituire']},
  ], evidence: [
    {itemKey:'goods:201',kind:'obtained',confidence:'confirmed',source:'fixture',detail:'ottenuto'},
    {itemKey:'goods:202',kind:'obtained',confidence:'confirmed',source:'fixture',detail:'ottenuto'},
    {itemKey:'goods:202',kind:'documentation',confidence:'confirmed',source:'fixture',detail:'analizzato'},
    {itemKey:'goods:203',kind:'mention',confidence:'confirmed',source:'fixture',detail:'citato'},
  ] }
  const reviewPath = join(temp, 'review.json'); write(reviewPath, review)
  assert.match(cli('review-import', [reviewPath]), /Valutazioni nuove: 10/)
  assert.match(cli('review-import', [reviewPath]), /riutilizzate: 10/)
  const evals = JSON.parse(readFileSync(join(temp, 'cache', 'evaluations.json'), 'utf8'))
  const hist = JSON.parse(readFileSync(join(temp, 'cache', 'discovery-history.json'), 'utf8'))
  const notes = JSON.parse(readFileSync(join(temp, 'cache', 'keywords.json'), 'utf8'))
  assert.deepEqual(notes.items['goods:8977:it'].keywords, ['Valchiria', 'Marais'])
  assert.equal(evaluationFor(synthetic[0], evals).status, 'relevant')
  assert.equal(evaluationFor(synthetic[2], evals).status, 'irrelevant')
  assert.equal(evaluationFor(synthetic[5], evals).status, 'uncertain')
  assert.equal(evaluationFor(synthetic[6], evals).status, 'uncertain')
  assert.equal(evaluationFor({...synthetic[0], fields:{...synthetic[0].fields, description:{it:'modificato'}}}, evals).status, 'stale')
  assert.equal(evaluationFor(items[1], evals).status, 'not_analyzed')
  assert.equal(classifyCandidate(evaluationFor(synthetic[0],evals),hist.items['goods:201']), 'relevant')
  assert.equal(classifyCandidate(evaluationFor(synthetic[1],evals),hist.items['goods:202']), 'documented')
  assert.equal(classifyCandidate(evaluationFor(synthetic[1],evals),hist.items['goods:202'],'Nuovo contesto'), 'context_update')
  assert.equal(hist.items['goods:203'].obtained, 'unverified')
  assert.equal(hist.items['goods:203'].documentation, 'unverified')
  assert.equal(collapseWeaponVariants(itemMatches('Variant', synthetic)).length, 2)
  assert.equal(evals.items['weapons:209:it'].reuseFrom, 'weapons:208')
  write(reviewPath, { evaluations:[{itemKey:'goods:203',reuseFrom:'goods:202'}] })
  cli('review-import', [reviewPath], 1)
  const ranking = JSON.parse(cli('lookup', ['Zorayas', '--json', '--limit', '1']))[0]
  assert.equal(ranking.results[0].title, 'Zorayas', 'Titolo esatto prima delle citazioni')
  const ignored = spawnSync('git', ['check-ignore', '--no-index', '.editorial-local/cache/locations/1.json'], { cwd: root })
  assert.equal(ignored.status, 0)
  console.log('Inventari, cache, annotazioni e immagini: test passati.')
} finally {
  if (!resolve(temp).startsWith(resolve(tmpdir()) + sep)) throw new Error('Percorso temporaneo non sicuro')
  rmSync(temp, { recursive: true, force: true })
}
