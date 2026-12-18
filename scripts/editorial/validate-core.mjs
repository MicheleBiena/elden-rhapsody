import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { hashDescription, itemKey } from './location-core.mjs'
import { checkedSequences } from './dialogue-sequence-core.mjs'

export const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
export const protectedArchive = p => ({ isTranslationArchiveReleased: p.isTranslationArchiveReleased, translationAuthorProfileUrl: p.translationAuthorProfileUrl, translationPosts: p.translationPosts })
export const snapshot = ({ concepts, connections, quests, project }) => ({
  concepts: Object.fromEntries(concepts.map(x => [x.id, hash(x)])),
  connections: Object.fromEntries(connections.map(x => [x.id, hash(x)])),
  quests: Object.fromEntries(quests.map(x => [x.id, hash(x)])), archive: hash(protectedArchive(project)),
})
export function compareSnapshot(old, now) {
  const result = {}
  for (const kind of ['concepts', 'connections', 'quests']) {
    const a = old[kind] ?? {}, b = now[kind] ?? {}
    result[kind] = { added: Object.keys(b).filter(x => !(x in a)), removed: Object.keys(a).filter(x => !(x in b)), modified: Object.keys(b).filter(x => x in a && a[x] !== b[x]) }
  }
  result.archiveChanged = old.archive !== now.archive
  return result
}
export function validateData(data, baseline = {}) {
  const issues = []
  const add = (id, severity, key, message) => issues.push({ id, severity, key, message })
  const { concepts = [], connections = [], quests = [], groups = [], project = {} } = data
  const unique = (rows, label) => { const seen = new Set(); for (const row of rows) { if (!row?.id || typeof row.id !== 'string') add('REF.SCHEMA','ERROR',label,'ID assente o non valido'); else if (seen.has(row.id)) add('REF.DUPLICATE','ERROR',`${label}:${row.id}`,'ID duplicato nello stesso spazio'); else seen.add(row.id) } return seen }
  const ids = unique(concepts, 'concept'); unique(connections, 'connection'); unique(quests, 'quest'); unique(groups, 'group'); unique(project.translationPosts ?? [], 'postrun')
  const orphan = (key, target, postrun = false) => { if (!ids.has(target)) { const signature = `${key}->${target}`, known = (baseline.knownOrphans ?? []).includes(signature); add('REF.ORPHAN', known ? 'WARNING' : 'ERROR', signature, `${postrun ? 'Riferimento post-run' : 'Riferimento'} non risolto${known ? ' (preesistente)' : ' (nuovo)'}`) } }
  for (const c of concepts) if (!c.name || !c.summary || !Array.isArray(c.evidence) || !Array.isArray(c.questions) || !Array.isArray(c.tags) || !Number.isFinite(c.position?.x) || !Number.isFinite(c.position?.y)) add('REF.SCHEMA','ERROR',`concept:${c.id}`,'Struttura del fascicolo incompleta')
  for (const c of connections) { orphan(`connection:${c.id}:from`, c.from); orphan(`connection:${c.id}:to`, c.to); if (!c.label || !['traccia','ipotesi'].includes(c.kind)) add('REF.SCHEMA','ERROR',`connection:${c.id}`,'Collegamento incompleto') }
  for (const q of quests) { if (!q.title || !q.npc || !q.region || !q.summary || !Array.isArray(q.steps) || !['in-corso','pista','conclusa','fallita'].includes(q.status)) add('REF.SCHEMA','ERROR',`quest:${q.id}`,'Quest incompleta'); for (const x of q.linkedConceptIds ?? []) orphan(`quest:${q.id}`,x); for (const t of q.targets ?? []) if (t.linkedConceptId) orphan(`target:${q.id}:${t.id}`,t.linkedConceptId) }
  for (const group of groups) for (const x of group.conceptIds ?? []) orphan(`group:${group.id}`,x)
  for (const post of project.translationPosts ?? []) for (const x of post.linkedConceptIds ?? []) orphan(`postrun:${post.id}`,x,true)
  if (baseline.snapshot && hash(protectedArchive(project)) !== baseline.snapshot.archive) add('ARCHIVE.FINGERPRINT','ERROR','postrun','Archivio protetto diverso dalla baseline esplicita')
  return issues
}
export function validateLocal(data) {
  const issues = [], add = (id,severity,key,message) => issues.push({id,severity,key,message})
  const { records, inventories = [], assessments = {}, notes = {}, discoveries = {}, registry = {}, overrides = {}, dialogueRecords = null, dialogueSequences = {} } = data
  if (!records) add('LOCAL.CATALOG','INFO','catalog','Catalogo assente: controlli di identit?, descrizioni e varianti saltati')
  const hasCatalog = Array.isArray(records), map = new Map(), numeric = new Map()
  for (const row of records ?? []) {
    const key = itemKey(row); if (!/^[a-z_]+:\d+$/.test(key)) add('ITEM.IDENTITY','ERROR',key,'Identità categoria:ID non valida')
    if (map.has(key)) add('ITEM.DUPLICATE','ERROR',key,'Identità duplicata nel catalogo'); map.set(key,row)
    if (!numeric.has(row.fmgId)) numeric.set(row.fmgId,new Set()); numeric.get(row.fmgId).add(row.category)
  }
  const collisions = [...numeric.values()].filter(v => v.size > 1).length
  if (collisions) add('ITEM.CATEGORY_COLLISION','INFO','catalog',`${collisions} ID numerici condivisi tra categorie: identità tenute distinte`)
  for (const inv of inventories) {
    const seen = new Set()
    for (const entry of inv.items ?? []) {
      const key = entry.itemKey
      if (hasCatalog && key && !map.has(key)) add('ITEM.MISSING','ERROR',`${inv.locationId}:${key}`,'ID inventario assente dal catalogo')
      if (key && ['ambiguous_or_partial','partial','missing'].includes(entry.association)) add('ITEM.AMBIGUOUS','ERROR',`${inv.locationId}:${key}`,'Associazione ambigua presentata come certa')
      const identity = JSON.stringify([key, key ? null : entry.inputName,entry.acquisitionType,[...(entry.conditions ?? [])].sort()]); if (seen.has(identity)) add('ITEM.DUPLICATE','ERROR',`${inv.locationId}:${key ?? entry.inputName}`,'Ottenimento duplicato'); seen.add(identity)
      for (const src of entry.sources ?? []) if (!registry[src]) add('SOURCE.MISSING','ERROR',`${inv.locationId}:${src}`,'Fonte ottenimento inesistente nel registro')
      if (!entry.sources?.length) add('SOURCE.MISSING','ERROR',`${inv.locationId}:${key ?? entry.inputName}`,'Ottenimento privo di fonte')
    }
  }
  for (const [key,e] of Object.entries(assessments)) {
    const row = map.get(e.itemKey), desc = row?.fields.description?.[e.language]
    if ((hasCatalog && !row) || key !== `${e.itemKey}:${e.language}` || !['it','en'].includes(e.language) || !['relevant','irrelevant','uncertain'].includes(e.relevance) || !e.reason || !e.by || e.origin !== 'editorial-interpretation') add('EVAL.STRUCTURE','ERROR',key,'Valutazione o provenienza non valida')
    if (row && desc && !row.source?.description?.[e.language]) add('SOURCE.FMG','ERROR',key,'Provenienza descrizione FMG assente')
    if (!hasCatalog) continue
    if (desc && !e.descriptionHash) add('EVAL.HASH','ERROR',key,'Hash della descrizione assente')
    if (!desc && e.relevance !== 'uncertain') add(e.descriptionHash ? 'EVAL.STALE' : 'EVAL.MISSING_TEXT',e.descriptionHash ? 'WARNING' : 'ERROR',key,e.descriptionHash ? 'Descrizione rimossa: valutazione obsoleta' : 'Descrizione mancante classificata come certa')
    if (desc && e.descriptionHash && hashDescription(desc) !== e.descriptionHash) add('EVAL.STALE','WARNING',key,'Valutazione obsoleta; richiede revisione')
    if (e.reuseFrom) { const other=map.get(e.reuseFrom)?.fields.description?.[e.language]; if (!other || !desc || hashDescription(other) !== hashDescription(desc)) add('EVAL.REUSE','ERROR',key,'Riutilizzo con descrizione differente') }
  }
  for (const [key,n] of Object.entries(notes)) { if ((hasCatalog && !map.has(n.itemKey)) || key !== `${n.itemKey}:${n.language}` || !n.by || n.origin !== 'editorial-interpretation' || !['draft','approved'].includes(n.approval) || !n.descriptionHash || !Array.isArray(n.keywords) || n.keywords.length < 1 || n.keywords.length > 2) add('ANNOTATION.STRUCTURE','ERROR',key,'Annotazione o provenienza non valida'); else if (hasCatalog) { const text=map.get(n.itemKey)?.fields.description?.[n.language]; if (!text || hashDescription(text)!==n.descriptionHash) add('ANNOTATION.STALE','WARNING',key,'Annotazione obsoleta') } }
  for (const [key,record] of Object.entries(discoveries)) {
    if (hasCatalog && !map.has(key)) add('EVIDENCE.ITEM','ERROR',key,'Identità della scoperta inesistente')
    for (const e of record.evidence ?? []) if (!e.source || !e.detail || !['confirmed','provisional'].includes(e.confidence) || !['obtained','documentation','mention','theory','anticipation'].includes(e.kind)) add('EVIDENCE.PROVENANCE','ERROR',key,'Evidenza senza tipo, provenienza o dettaglio validi')
    for (const state of ['obtained','documentation']) if (record[state] === 'confirmed' && !(record.evidence ?? []).some(e => e.kind === state && e.confidence === 'confirmed' && e.source && e.detail)) add('EVIDENCE.CONFIRMATION','ERROR',`${key}:${state}`,'Stato confermato privo di prova esplicita')
    if (record.progressionPending && !(record.evidence ?? []).some(e => e.kind === 'obtained' && e.confidence === 'confirmed' && e.newForRun && e.source && e.detail)) add('EVIDENCE.PROGRESSION','ERROR',key,'Progressione priva di conferma esplicita')
  }
  for (const [key,o] of Object.entries(overrides)) if ((hasCatalog && !map.has(key)) || !o?.url || !o?.source || o.verified !== true || /placeholder/i.test(o.url)) add('IMAGE.OVERRIDE','WARNING',key,'Override non verificato, senza fonte o placeholder')
  if (registry['saveforge-icons'] && registry['saveforge-icons'].revision !== 'ee1042d7a5bd933f91e6f8a0162e0e0237a1c4c5') add('IMAGE.REVISION','ERROR','saveforge-icons','Revisione SaveForge diversa da quella fissata')
  for (const [id,src] of Object.entries(registry)) { if (!src.name || !src.kind) add('SOURCE.STRUCTURE','ERROR',id,'Fonte incompleta'); if (src.url) try { const u=new URL(src.url); if (!['http:','https:'].includes(u.protocol)) throw new Error() } catch { add('SOURCE.URL','ERROR',id,'URL fonte non valido') } if (src.url && (!src.license || /non verificat/i.test(src.license))) add('SOURCE.LICENSE','WARNING',id,'Licenza mancante o non verificata') }
  if (Object.keys(dialogueSequences).length && !dialogueRecords) add('DIALOGUE.CATALOG','INFO','dialogues','Catalogo dialoghi assente: associazioni non verificabili')
  if (dialogueRecords && Object.keys(dialogueSequences).length) {
    try {
      for (const [id, entry] of Object.entries(dialogueSequences)) if (id !== entry.id) throw new Error(`ID cache non coerente: ${id}`)
      checkedSequences({sequences:Object.values(dialogueSequences)},dialogueRecords,{sequences:{}})
    } catch (e) { add('DIALOGUE.SEQUENCE','ERROR','dialogues',e.message) }
  }
  return issues
}
export function readLocalData(local) {
  const read = (p,fallback) => existsSync(p) ? JSON.parse(readFileSync(p,'utf8')) : fallback
  const catalog=read(join(local,'catalogs','items.json'),null), dir=join(local,'cache','locations')
  return { records:catalog?.records ?? null, inventories:existsSync(dir)?readdirSync(dir).filter(x=>x.endsWith('.json')).map(x=>read(join(dir,x),{})):[], assessments:read(join(local,'cache','evaluations.json'),{}).items ?? {}, notes:read(join(local,'cache','keywords.json'),{}).items ?? {}, discoveries:read(join(local,'cache','discovery-history.json'),{}).items ?? {}, registry:read(join(local,'sources','registry.json'),{}).sources ?? {}, overrides:read(join(local,'sources','editorial-images.json'),{}), dialogueRecords:read(join(local,'catalogs','dialogues.json'),{}).records ?? null, dialogueSequences:read(join(local,'cache','dialogue-sequences.json'),{}).sequences ?? {} }
}
export function validateIsolation(root) {
  const issues=[], add=(id,severity,key,message)=>issues.push({id,severity,key,message})
  const git=(...args)=>spawnSync('git',args,{cwd:root,encoding:'utf8'})
  if (git('check-ignore','--no-index','.editorial-local/catalogs/items.json').status !== 0) add('ISOLATION.IGNORE','ERROR','git','Directory locale non ignorata')
  const tracked=git('ls-files','--','.editorial-local'); if (tracked.status !== 0 || tracked.stdout.trim()) add('ISOLATION.TRACKED','ERROR','git','File locali tracciati o Git non disponibile')
  const scan=(dir,acc=[])=>{if(existsSync(dir))for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name); if(e.isDirectory())scan(p,acc);else acc.push(p)}return acc}
  for(const file of scan(join(root,'src')).filter(x=>/\.(tsx?|jsx?)$/.test(x))) if (/from\s*['"][^'"]*(?:scripts\/editorial|\.editorial-local)|import\s*\(\s*['"][^'"]*(?:scripts\/editorial|\.editorial-local)/.test(readFileSync(file,'utf8'))) add('ISOLATION.IMPORT','ERROR',file,'Import frontend verso dati o script locali')
  if (!existsSync(join(root,'dist'))) add('ISOLATION.DIST','INFO','dist','Build assente: controllo bundle saltato')
  return issues
}
