import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { root, run, positionalArgs } from './shared.mjs'

const local = join(root, '.editorial-local')
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex')
run(() => {
  if (!positionalArgs(process.argv.slice(2), 'Uso: node scripts/editorial/extract.mjs (nessun argomento)', 0)) return
  const manifest = JSON.parse(readFileSync(join(local, 'manifests', 'archives.json'), 'utf8'))
  const witchy = join(local, 'tool', 'WitchyBND.exe')
  if (!existsSync(witchy)) throw new Error('Copia locale di WitchyBND assente: consultare la documentazione.')
  const appData = join(local, 'tool', 'appdata')
  mkdirSync(appData, { recursive: true })
  for (const file of manifest.files) {
    const raw = join(local, file.local)
    if (hash(raw) !== file.sha256) throw new Error(`Hash non valido: ${file.local}`)
    const dir = join(local, 'extracted', file.language)
    mkdirSync(dir, { recursive: true })
    const target = join(dir, file.name)
    const output = join(dir, file.name.replaceAll('.', '-'))
    if (existsSync(output)) {
      if (!readdirSync(output).some(name => name.endsWith('.fmg.xml'))) throw new Error(`Estrazione incompleta: ${output}`)
      console.log(`Già estratto: ${file.language}/${file.name}`)
      continue
    }
    if (existsSync(target) && hash(target) !== file.sha256) throw new Error(`Copia di lavoro diversa: ${target}`)
    if (!existsSync(target)) copyFileSync(raw, target)
    const result = spawnSync(witchy, ['--passive', '--unpack', '--recursive', target], { cwd: root, windowsHide: true, stdio: 'inherit', env: { ...process.env, APPDATA: appData, LOCALAPPDATA: appData } })
    if (result.error || result.status !== 0 || !existsSync(output) || !readdirSync(output).some(name => name.endsWith('.fmg.xml'))) throw new Error(`Estrazione fallita: ${file.language}/${file.name}: ${result.error?.message ?? `exit ${result.status}`}`)
    console.log(`Estratto: ${file.language}/${file.name}`)
  }
  writeFileSync(join(local, 'manifests', 'extraction.json'), JSON.stringify({ archivesManifest: 'archives.json', witchy: '3.0.0.1', options: ['--passive', '--unpack', '--recursive'], completedAt: new Date().toISOString() }, null, 2) + '\n')
})
