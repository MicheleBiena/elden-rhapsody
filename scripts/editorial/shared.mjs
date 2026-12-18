import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve, relative, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import ts from 'typescript'

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const cache = new Map()
const nodeRequire = createRequire(import.meta.url)

// Transpile the project's data and search modules in memory. Never emit JS.
export function loadTs(relativePath) {
  const filename = resolve(root, relativePath)
  const within = relative(root, filename)
  if (within.startsWith('..') || isAbsolute(within)) throw new Error('Import fuori dal progetto')
  if (cache.has(filename)) return cache.get(filename)
  const source = readFileSync(filename, 'utf8')
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
  const exports = {}
  cache.set(filename, exports)
  const require = (specifier) => {
    if (!specifier.startsWith('.')) return nodeRequire(specifier)
    const dependency = resolve(dirname(filename), specifier)
    return specifier.endsWith('.json') ? { default: JSON.parse(readFileSync(dependency, 'utf8')) } : loadTs(`${dependency}.ts`)
  }
  vm.runInNewContext(compiled, { exports, require }, { filename })
  return exports
}

export function readJson(path) { return JSON.parse(readFileSync(resolve(root, path), 'utf8')) }

export function parseArgs(args, { category = false, author = false, lang = false } = {}) {
  if (args.some(x => x === '--help' || x === '-h') && args.length !== 1) throw new Error('--help non accetta altri argomenti')
  const result = { queries: [], limit: 8, full: false, json: false, category: null, author: false, lang: 'it', help: false }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--') { if (args.slice(i + 1).some(x => x.startsWith('-'))) throw new Error('Argomento sconosciuto dopo --'); result.queries.push(...args.slice(i + 1)); break }
    if (arg === '--full') result.full = true
    else if (arg === '--json') result.json = true
    else if (arg === '--help' || arg === '-h') result.help = true
    else if (arg === '--author' && author) result.author = true
    else if (arg === '--limit' || (arg === '--category' && category) || (arg === '--lang' && lang)) {
      const value = args[++i]
      if (!value || value.startsWith('--')) throw new Error(`Valore mancante per ${arg}`)
      if (arg === '--limit') {
        if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 50) throw new Error('--limit deve essere un intero tra 1 e 50')
        result.limit = Number(value)
      } else if (arg === '--lang') {
        if (!['it', 'en', 'both'].includes(value)) throw new Error('--lang deve essere it, en o both')
        result.lang = value
      } else result.category = value.toLowerCase()
    } else if (arg.startsWith('-')) throw new Error(`Opzione sconosciuta: ${arg}`)
    else result.queries.push(arg)
  }
  if (!result.help && (!result.queries.length || result.queries.some(q => !q.trim()))) throw new Error('Indicare almeno una ricerca non vuota. Usare --help per la guida.')
  return result
}

export function positionalArgs(args, usage, count) {
  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) { console.log(usage); return null }
  if (args.length !== count || args.some(x => !x || x.startsWith('-'))) throw new Error(usage)
  return args
}

export function output(result, options, render) {
  console.log(options.json ? JSON.stringify(result, null, 2) : result.map(render).join('\n\n'))
}

export function run(main) {
  try { main() } catch (error) { console.error(`Errore: ${error.message}`); process.exitCode = 1 }
}
