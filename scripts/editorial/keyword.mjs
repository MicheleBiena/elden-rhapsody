import { join } from 'node:path'
import { run } from './shared.mjs'
import { annotations, catalogs, hashDescription, itemKey, localRoot, writeLocal } from './location-core.mjs'

run(() => {
  const args = process.argv.slice(2)
  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
    console.log('Uso: node scripts/editorial/keyword.mjs <categoria:ID> <parola> [seconda parola] [--lang it|en] [--approve] [--replace-approved] [--by autore]\nScrive solo una annotazione editoriale locale; non genera parole automaticamente.')
    return
  }
  if (!args.length || args.includes('--help') || args.includes('-h')) throw new Error('Indicare ID e parole chiave; --help deve essere usato da solo.')
  const id = args.shift(), terms = []
  let language = 'it', approval = 'draft', by = 'Codex', replace = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--approve') approval = 'approved'
    else if (arg === '--replace-approved') replace = true
    else if (arg === '--lang' || arg === '--by') {
      const value = args[++i]
      if (!value || value.startsWith('--')) throw new Error(`Valore mancante: ${arg}`)
      if (arg === '--lang') language = value; else by = value
    } else if (arg.startsWith('-')) throw new Error(`Opzione sconosciuta: ${arg}`)
    else terms.push(arg.trim())
  }
  if (!['it', 'en'].includes(language) || terms.length < 1 || terms.length > 2 || terms.some(x => !x)) throw new Error('Indicare una o due parole chiave e lingua it o en.')
  const row = catalogs().items.find(item => itemKey(item) === id)
  const description = row?.fields.description?.[language]
  if (!description) throw new Error('Oggetto o descrizione FMG non disponibili per questa lingua.')
  const data = annotations(), key = `${id}:${language}`, previous = data.items[key]
  if (previous?.approval === 'approved' && !replace) throw new Error('Annotazione approvata già presente: usare --replace-approved per sostituirla esplicitamente.')
  data.items[key] = { schema: 1, itemKey: id, language, descriptionHash: hashDescription(description), keywords: terms, origin: 'editorial-interpretation', by, approval, updatedAt: new Date().toISOString() }
  writeLocal(join(localRoot(), 'cache', 'keywords.json'), data)
  console.log(`Annotazione ${id} (${language}): ${terms.join(' · ')} [${approval}].`)
})
