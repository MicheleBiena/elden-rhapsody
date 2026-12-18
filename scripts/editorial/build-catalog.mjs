import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { root, readJson, run, positionalArgs } from './shared.mjs'
import { parseFmg, mergeTables, usable } from './fmg-core.mjs'

const local = join(root, '.editorial-local')
const langs = { it: 'itait', en: 'engus' }
const groups = {
  weapons: { name: 'WeaponName', description: 'WeaponCaption', info: 'WeaponInfo' },
  armor: { name: 'ProtectorName', description: 'ProtectorCaption', info: 'ProtectorInfo' },
  talismans: { name: 'AccessoryName', description: 'AccessoryCaption', info: 'AccessoryInfo' },
  goods: { name: 'GoodsName', description: 'GoodsCaption', info: 'GoodsInfo', info2: 'GoodsInfo2' },
  magic: { name: 'MagicName', description: 'MagicCaption', info: 'MagicInfo' },
  ashes_of_war: { name: 'GemName', description: 'GemCaption', info: 'GemInfo', effect: 'GemEffect' },
  arts: { name: 'ArtsName', description: 'ArtsCaption' },
}
const entityGroups = { place_name: 'PlaceName', npc_name: 'NpcName' }
const dialogueGroups = ['TalkMsg', 'TalkMsg_FemalePC_Alt']

run(() => {
  if (!positionalArgs(process.argv.slice(2), 'Uso: node scripts/editorial/build-catalog.mjs (nessun argomento)', 0)) return
  const archiveManifest = JSON.parse(readFileSync(join(local, 'manifests', 'archives.json'), 'utf8'))
  const extractionManifest = join(local, 'manifests', 'extraction.json')
  if (!existsSync(extractionManifest) || archiveManifest.files.length !== 12) throw new Error('Acquisizione o estrazione incompleta: servono i dodici archivi originali.')
  for (const file of archiveManifest.files) {
    const binder = join(local, 'extracted', file.language, file.name.replaceAll('.', '-'))
    if (!existsSync(binder)) throw new Error(`Binder estratto assente: ${file.language}/${file.name}`)
  }
  const buildNames = readJson('src/data/build/item-names.json')
  const tables = new Map(), inventory = [], overlap = []
  for (const [language, folder] of Object.entries(langs)) {
    const dir = join(local, 'extracted', folder)
    if (!existsSync(dir)) throw new Error(`Directory estratta assente: ${dir}`)
    for (const binder of readdirSync(dir).filter(x => /^(item|menu)(?:_dlc0[12])?-msgbnd-dcx$/.test(x)).sort()) {
      const archive = binder.replace('-msgbnd-dcx', '.msgbnd.dcx')
      const archiveRank = binder.includes('_dlc02') ? 2 : binder.includes('_dlc01') ? 1 : 0
      for (const file of readdirSync(join(dir, binder)).filter(x => x.endsWith('.fmg.xml')).sort()) {
        const tableName = file.replace(/\.fmg\.xml$/, '')
        const suffix = tableName.match(/_dlc0([12])$/)
        const base = tableName.replace(/_dlc0[12]$/, '')
        const layer = suffix ? Number(suffix[1]) : 0
        const { entries, duplicates } = parseFmg(readFileSync(join(dir, binder, file), 'utf8'))
        const ids = [...entries.keys()].map(Number).sort((a, b) => a - b)
        inventory.push({ language, archive, table: tableName, count: entries.size, nonempty: [...entries.values()].filter(usable).length, minId: ids[0] ?? null, maxId: ids.at(-1) ?? null, duplicateIds: duplicates })
        const key = `${language}:${base}`
        if (!tables.has(key)) tables.set(key, [])
        tables.get(key).push({ archive, archiveRank, file: tableName, layer, entries })
      }
    }
  }
  const merged = new Map()
  const comparisons = []
  for (const [key, list] of tables) {
    const { records, conflicts } = mergeTables(list)
    merged.set(key, records)
    if (conflicts.length) overlap.push({ table: key, count: conflicts.length, examples: conflicts.slice(0, 20) })
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j]
      const common = [...a.entries.keys()].filter(id => b.entries.has(id))
      comparisons.push({ table: key, a: `${a.archive}/${a.file}`, b: `${b.archive}/${b.file}`, commonIds: common.length, changedValues: common.filter(id => a.entries.get(id) !== b.entries.get(id)).length })
    }
  }
  function combine(type, fields) {
    const ids = new Set()
    for (const lang of Object.keys(langs)) for (const table of Object.values(fields)) for (const id of merged.get(`${lang}:${table}`)?.keys() ?? []) ids.add(id)
    return [...ids].sort((a, b) => Number(a) - Number(b)).map(id => {
      const category = type === 'goods' && buildNames.spellTypes[id] ? 'spells' : type
      const row = { category, fmgId: id, fields: {}, source: {} }
      for (const [field, table] of Object.entries(fields)) {
        row.fields[field] = {}; row.source[field] = {}
        for (const lang of Object.keys(langs)) {
          const entry = merged.get(`${lang}:${table}`)?.get(id)
          row.fields[field][lang] = entry?.text ?? null
          row.source[field][lang] = entry?.source ?? null
        }
      }
      return row
    }).filter(row => Object.values(row.fields).some(field => field.it || field.en))
  }
  const items = Object.entries(groups).flatMap(([type, fields]) => combine(type, fields))
  const entities = Object.entries(entityGroups).flatMap(([type, table]) => combine(type, { name: table }))
  const dialogues = dialogueGroups.flatMap(table => combine(table, { text: table }))
  const out = join(local, 'catalogs'); mkdirSync(out, { recursive: true })
  for (const [name, data] of Object.entries({ items, entities, dialogues })) writeFileSync(join(out, `${name}.json`), JSON.stringify({ schema: 1, source: 'original FMG, local only', records: data }))
  // Counts, pairing and conflict metadata only; no original text in the manifest.
  const pairings = inventory.map(row => {
    const otherLanguage = row.language === 'it' ? 'en' : 'it'
    const table = row.table.replace(/_dlc0[12]$/, '')
    const original = tables.get(`${row.language}:${table}`)?.find(x => x.archive === row.archive && x.file === row.table)
    const other = tables.get(`${otherLanguage}:${table}`)?.find(x => x.archive === row.archive && x.file === row.table)
    const common = other ? [...original.entries.keys()].filter(id => other.entries.has(id)) : []
    return { ...row, counterpart: Boolean(other), sharedIds: other ? common.length : null, bothNonempty: other ? common.filter(id => usable(original.entries.get(id)) && usable(other.entries.get(id))).length : null }
  })
  const report = { generatedAt: new Date().toISOString(), precedence: 'layer dlc02 > dlc01 > base; within layer item/menu dlc02 > dlc01 > base; missing and dummy values do not override', inventory: pairings, comparisons, conflicts: overlap, counts: { items: items.length, entities: entities.length, dialogues: dialogues.length } }
  writeFileSync(join(local, 'manifests', 'fmg-inventory.json'), JSON.stringify(report, null, 2))
  writeFileSync(join(local, 'manifests', 'resources.json'), JSON.stringify({ gameBuildId: archiveManifest.gameBuildId, archives: 'archives.json', extraction: 'extraction.json', inventory: 'fmg-inventory.json', catalogs: ['../catalogs/items.json', '../catalogs/entities.json', '../catalogs/dialogues.json'], languageCodes: langs, buildLabNames: 'src/data/build/item-names.json', note: 'Locale e riservato: presenza nei dati non implica scoperta nella run.' }, null, 2) + '\n')
  for (const name of ['items', 'entities', 'dialogues']) console.log(`${name}: ${report.counts[name]} record, ${statSync(join(out, `${name}.json`)).size} byte`)
  console.log(`Tabelle: ${inventory.length}; gruppi con conflitti: ${overlap.length}. Dettagli nel manifest locale.`)
})
