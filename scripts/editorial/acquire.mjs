import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { root, run, positionalArgs } from './shared.mjs'

const local = join(root, '.editorial-local')
const source = process.env.ELDEN_GAME_MSG || 'C:/Program Files (x86)/Steam/steamapps/common/ELDEN RING/Game/msg'
const archives = ['item.msgbnd.dcx', 'item_dlc01.msgbnd.dcx', 'item_dlc02.msgbnd.dcx', 'menu.msgbnd.dcx', 'menu_dlc01.msgbnd.dcx', 'menu_dlc02.msgbnd.dcx']
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex')

run(() => {
  if (!positionalArgs(process.argv.slice(2), 'Uso: node scripts/editorial/acquire.mjs (nessun argomento)', 0)) return
  const manifestPath = join(local, 'manifests', 'archives.json')
  const manifest = { acquiredAt: new Date().toISOString(), sourceRoot: source, gameBuildId: null, files: [] }
  const appManifest = process.env.ELDEN_STEAM_MANIFEST || 'C:/Program Files (x86)/Steam/steamapps/appmanifest_1245620.acf'
  if (existsSync(appManifest)) manifest.gameBuildId = readFileSync(appManifest, 'utf8').match(/"buildid"\s+"(\d+)"/)?.[1] ?? null
  for (const language of ['itait', 'engus']) {
    mkdirSync(join(local, 'raw', language), { recursive: true })
    for (const name of archives) {
      const input = join(source, language, name), target = join(local, 'raw', language, name)
      if (!existsSync(input)) throw new Error(`Archivio sorgente assente: ${input}`)
      const sourceHash = hash(input)
      if (existsSync(target) && hash(target) !== sourceHash) throw new Error(`Copia locale diversa: ${target}. Conservare la copia e risolvere manualmente prima di acquisire una nuova versione.`)
      if (!existsSync(target)) copyFileSync(input, target)
      const copiedHash = hash(target)
      if (copiedHash !== sourceHash) throw new Error(`Hash della copia non corrispondente: ${target}`)
      manifest.files.push({ language, name, source: input, local: `raw/${language}/${name}`, size: statSync(input).size, sha256: sourceHash })
    }
  }
  mkdirSync(join(local, 'manifests'), { recursive: true })
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
  console.log(`Acquisiti e verificati ${manifest.files.length} archivi; manifest locale: ${manifestPath}`)
})
