import { readFileSync } from 'node:fs'
import { run, positionalArgs } from './shared.mjs'
import { writeLocal } from './location-core.mjs'
import { checkedSequences, dialogueCatalog, sequenceCache, sequencePath } from './dialogue-sequence-core.mjs'

run(() => {
  const args = positionalArgs(process.argv.slice(2), 'Uso: node scripts/editorial/dialogue-sequence-import.mjs <file.json>', 1)
  if (!args) return
  const input = JSON.parse(readFileSync(args[0], 'utf8'))
  const data = checkedSequences(input, dialogueCatalog(), sequenceCache())
  writeLocal(sequencePath(), data)
  console.log(`Sequenze locali conservate: ${Object.keys(data.sequences).length}. Nessuna evidenza di ascolto registrata.`)
})
