import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import { root } from './shared.mjs'
import { mergeTables, parseFmg } from './fmg-core.mjs'

let localPath = join(tmpdir(), 'elden-editorial-no-catalog')
function cli(script, ...args) {
  const result = spawnSync(process.execPath, [`scripts/editorial/${script}.mjs`, ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, ELDEN_EDITORIAL_LOCAL: localPath } })
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout)
}
const [millicent, patches] = cli('lookup', 'Millicent', 'patches', '--json', '--limit', '3')
const person = millicent.results.find(x => x.id === 'millicent')
assert.ok(person)
assert.ok(person.quests.some(x => x.id === 'valchiria'))
assert.ok(person.connections.some(x => x.id === 'marcescenza'))
assert.equal(patches.results[0].id, 'patches')
assert.equal(cli('lookup', 'progenie-innestata', '--json')[0].results[0].id, 'progenie-innestata')
assert.ok(cli('lookup', 'Citta Eterna', '--json')[0].results.some(x => x.id === 'citta-eterna'))
assert.ok(cli('lookup', 'dell’albero', '--json', '--limit', '3')[0].total > 0)
const missing = cli('lookup', 'termine-inesistente-918273', '--json')[0]
assert.equal(missing.total, 0)
assert.deepEqual(missing.results, [])
const many = cli('lookup', 'albero', '--limit', '2', '--json')[0]
assert.ok(many.ambiguous && many.truncated && many.results.length === 2)
const regular = cli('lookup', 'valchiria', '--full', '--json')[0].results.find(x => x.id === 'valchiria')
assert.ok(regular.detail.steps.length)
assert.ok(!JSON.stringify(regular).includes('trainerAdvice'))
assert.ok(!cli('lookup', 'Controlla i pozzi', '--full', '--author', '--json')[0].results.some(x => x.id === 'maledire-il-mondo'))
const privileged = cli('lookup', 'maledire-il-mondo', '--full', '--author', '--json')[0].results.find(x => x.id === 'maledire-il-mondo')
assert.ok(!JSON.stringify(cli('lookup', 'maledire-il-mondo', '--full', '--json')).includes('trainerAdvice'))
assert.equal(privileged.detail.authorOnly.trainerAdvice, 'Controlla i pozzi nella capitale.')
assert.equal(cli('lookup', 'radagon-marika-revisione', '--full', '--json')[0].total, 0)

const [veil, prosthesis] = cli('item', 'Velo coprente', 'Protesi della valchiria', '--full', '--json')
assert.equal(veil.results[0].id, '6010')
assert.ok(veil.results[0].description?.length > 20)
assert.equal(prosthesis.results[0].category, 'goods')
assert.equal(prosthesis.results[0].descriptionAvailable, false)
assert.equal(prosthesis.results[0].description, null)
assert.equal(prosthesis.results[0].imageAvailable, true)
assert.match(prosthesis.results[0].imageUrl, /valkyries_prosthesis\.png$/)
const byId = cli('item', '6010', '--category', 'talismans', '--json')[0]
assert.equal(byId.results[0].catalogName, 'Velo coprente')
assert.ok(cli('item', '6010', '--json')[0].ambiguous, 'ID condivisi fra categorie devono restare distinti')
assert.ok(cli('item', 'Bloodhound\'s Fang', '--json')[0].results.some(x => x.matchField === 'icon_filename'))
const ambiguous = cli('item', 'spada', '--limit', '2', '--json')[0]
assert.ok(ambiguous.ambiguous && ambiguous.truncated && ambiguous.results.length === 2)
assert.equal(cli('item', 'oggetto-inesistente-918273', '--json')[0].total, 0)
const paths = ['src/data/project.ts', 'src/data/quests.ts', 'src/data/build/item-names.json', 'src/data/build/item-descriptions.json', 'src/data/build/item-stats.json']
const before = paths.map(p => readFileSync(`${root}/${p}`))
cli('item', '6010', '--json')
cli('lookup', 'Millicent', '--json')
paths.forEach((p, i) => assert.ok(before[i].equals(readFileSync(`${root}/${p}`)), `${p} modificato`))
const invalid = spawnSync(process.execPath, ['scripts/editorial/item.mjs', '6010', '--limit', '0'], { cwd: root, encoding: 'utf8' })
assert.notEqual(invalid.status, 0)

const parsed = parseFmg('<entries><text id="1">Luce &amp; ombra</text><text id="2" /><text id="3">&#xE8;</text></entries>')
assert.equal(parsed.entries.get('1'), 'Luce & ombra')
assert.equal(parsed.entries.get('2'), '')
assert.equal(parsed.entries.get('3'), 'è')
const layer = (archiveRank, dlcLayer, values) => ({ archiveRank, layer: dlcLayer, archive: `a${archiveRank}`, file: `table${dlcLayer}`, entries: new Map(values) })
const merged = mergeTables([
  layer(0, 0, [['1', 'vecchio'], ['2', 'preservato']]),
  layer(2, 0, [['1', 'aggiornato'], ['2', 'preservato']]),
  layer(2, 1, [['1', 'dlc'], ['2', '%null%']]),
])
assert.equal(merged.records.get('1').text, 'dlc')
assert.equal(merged.records.get('1').source.layer, 1)
assert.equal(merged.records.get('2').text, 'preservato')
assert.equal(merged.conflicts.length, 2)

const temporary = mkdtempSync(join(tmpdir(), 'elden-editorial-fixture-'))
try {
  localPath = temporary
  mkdirSync(join(temporary, 'catalogs'))
  const source = { it: { archive: 'synthetic', table: 'Example', layer: 0 }, en: { archive: 'synthetic', table: 'Example', layer: 0 } }
  const item = (category, id, it, en, descriptionIt, descriptionEn) => ({ category, fmgId: id, fields: { name: { it, en }, description: { it: descriptionIt, en: descriptionEn } }, source: { name: source, description: source } })
  const records = [item('goods', '8977', 'Protesi di prova', "Test's Prosthesis", 'Descrizione di prova', 'Test description'), item('goods', '999', 'Luce di prova', null, null, null), item('armor', '8977', 'Veste di prova', 'Test robe', null, null)]
  writeFileSync(join(temporary, 'catalogs', 'items.json'), JSON.stringify({ schema: 1, records }))
  const paired = cli('item', "Test’s Prosthesis", '--full', '--lang', 'both', '--json')[0].results[0]
  assert.equal(paired.italianName, 'Protesi di prova')
  assert.equal(paired.englishName, "Test's Prosthesis")
  assert.equal(paired.descriptions.en, 'Test description')
  assert.equal(cli('item', '8977', '--category', 'goods', '--json')[0].results[0].italianName, 'Protesi di prova')
  assert.equal(cli('item', 'Luce di prova', '--full', '--json')[0].results[0].englishName, null)
  assert.equal(cli('item', 'Luce di prova', '--full', '--json')[0].results[0].description, null)
  assert.ok(cli('item', '8977', '--json')[0].ambiguous)
  writeFileSync(join(temporary, 'catalogs', 'dialogues.json'), JSON.stringify({ schema: 1, records: [{ category: 'TalkMsg', fmgId: '42', fields: { text: { it: 'Una città di prova', en: 'A test town' } }, source: { text: source } }] }))
  assert.equal(cli('dialogue', 'citta di prova', '--json')[0].results[0].fmgId, '42')
  writeFileSync(join(temporary, 'catalogs', 'entities.json'), JSON.stringify({ schema: 1, records: [
    { category: 'place_name', fmgId: '43', fields: { name: { it: 'Città di prova', en: 'The Test Town' } }, source: { name: source } },
    { category: 'npc_name', fmgId: '1', fields: { name: { it: 'Cavaliere di prova', en: 'Test Town Knight' } }, source: { name: source } },
  ] }))
  assert.equal(cli('entity', 'Test Town', '--json')[0].results[0].fmgId, '43')
} finally {
  const safeRoot = resolve(tmpdir()) + sep
  if (!resolve(temporary).startsWith(safeRoot)) throw new Error('Percorso temporaneo non sicuro')
  rmSync(temporary, { recursive: true, force: true })
}
console.log('Editorial lookup: test passati.')
