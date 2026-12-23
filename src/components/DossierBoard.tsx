import { ArrowLeft, ArrowRight, BookOpen, Check, Expand, ExternalLink, Grip, Minus, Plus, RotateCcw, Search, X } from 'lucide-react'
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import { boardGroups, defaultBoardGroup, groupForConcept } from '../data/boardGroups'
import { concepts, connections } from '../data/project'
import { usePersistentState } from '../hooks/usePersistentState'
import { isSafeContentUrl } from '../lib/urls'
import { conceptExcerpt, normalizeKeyword } from '../lib/keywordSearch'
import type { BoardPosition, LoreConcept, QuestImage } from '../types'
import type { ConceptBoardProps } from './ConceptBoard'
import { ConceptImage } from './ConceptImage'
import { HighlightedText } from './HighlightedText'
import { ImageLightbox } from './ImageLightbox'
import { KeywordText } from './KeywordText'
import { Genealogy } from './Genealogy'

const sceneWidth = 880
const cardHeight = 262
const cardWidth = 208
const stateLabels = { osservato: 'Osservato in live', ipotesi: 'Ipotesi', 'da-verificare': 'Da verificare' }
const positionStorageKey = 'elden-rhapsody:dossier-positions-v2'
const previousPositionStorageKey = 'elden-rhapsody:dossier-positions-v1'
const orderedConcepts = boardGroups.flatMap(group => group.conceptIds.map(id => concepts.find(item => item.id === id)!))
const unreadConcepts = orderedConcepts.filter(item => item.liveReadStatus === 'da-leggere')
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function readLabel(concept: LoreConcept) {
  if (concept.liveReadStatus !== 'da-leggere') return 'Già letta in live'
  return concept.liveUpdateKind === 'aggiornata' ? 'Aggiornata · da leggere' : 'Nuova · da leggere'
}

function sceneLayout(ids: string[]) {
  if (ids.length === 5) {
    const points = [{ x: 178, y: 192 }, { x: 440, y: 358 }, { x: 702, y: 192 }, { x: 178, y: 526 }, { x: 702, y: 526 }]
    return { height: 708, positions: Object.fromEntries(ids.map((id, index) => [id, points[index]])) }
  }
  const columns = Math.min(ids.length, 3)
  return {
    height: Math.max(650, Math.ceil(ids.length / columns) * 310 + 64),
    positions: Object.fromEntries(ids.map((id, index) => [id, {
      x: (sceneWidth / columns) * ((index % columns) + .5), y: 190 + Math.floor(index / columns) * 310,
    }])),
  }
}

function migrateDossierPositions() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(previousPositionStorageKey) || '{}') as Record<string, BoardPosition>
    const migrated: Record<string, BoardPosition> = {}
    for (const group of boardGroups) {
      const layout = sceneLayout(group.conceptIds)
      const points = group.conceptIds.map(id => {
        const saved = parsed[id]
        return saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)
          ? { x: clamp(saved.x, 122, sceneWidth - 122), y: clamp(saved.y, 156, layout.height - 156) }
          : layout.positions[id]
      })
      const overlaps = points.some((point, index) => points.slice(index + 1).some(other =>
        Math.abs(point.x - other.x) < cardWidth + 20 && Math.abs(point.y - other.y) < cardHeight + 20,
      ))
      if (overlaps) continue
      group.conceptIds.forEach((id, index) => {
        if (parsed[id]) migrated[id] = points[index]
      })
    }
    return migrated
  } catch {
    return {}
  }
}

// Old saved layouts can collide with defaults when a group gains or reorders notes.
// Preserve saved positions first, then place the remaining notes in free slots.
function repairDossierPositions(saved: Record<string, BoardPosition>) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {}
  const repaired = { ...saved }
  for (const group of boardGroups) {
    const layout = sceneLayout(group.conceptIds)
    const occupied: BoardPosition[] = []
    const valid = (point: BoardPosition | undefined) => point && Number.isFinite(point.x) && Number.isFinite(point.y)
    const ids = [...group.conceptIds].sort((a, b) => Number(Boolean(valid(saved[b]))) - Number(Boolean(valid(saved[a]))))
    const free = (point: BoardPosition) => occupied.every(other =>
      Math.abs(point.x - other.x) >= cardWidth + 20 || Math.abs(point.y - other.y) >= cardHeight + 20,
    )
    const slots = group.conceptIds.map(id => layout.positions[id])
    const spareSlots: BoardPosition[] = []
    for (let y = 156; y <= layout.height - 156; y += 16) {
      for (let x = 122; x <= sceneWidth - 122; x += 16) spareSlots.push({ x, y })
    }
    let failed = false
    for (const id of ids) {
      const previous = valid(saved[id]) ? saved[id] : undefined
      const desired = previous
        ? { x: clamp(previous.x, 122, sceneWidth - 122), y: clamp(previous.y, 156, layout.height - 156) }
        : layout.positions[id]
      const point = [desired, ...slots].find(free) || spareSlots.find(free)
      if (!point) { failed = true; break }
      occupied.push(point)
      if (previous || point !== desired) repaired[id] = point
      else delete repaired[id]
    }
    // A heavily customized layout may leave no default slot free. Reset only
    // that group rather than losing positions in other groups.
    if (failed) for (const id of group.conceptIds) delete repaired[id]
  }
  return repaired
}

export function DossierBoard({ activeConceptId, onOpenConcept, onCloseConcept, query, setQuery }: ConceptBoardProps) {
  const [groupId, setGroupId] = usePersistentState('elden-rhapsody:dossier-group', defaultBoardGroup.id)
  const [positions, setPositions] = usePersistentState<Record<string, BoardPosition>>(positionStorageKey, migrateDossierPositions, repairDossierPositions)
  const [onlyUnread, setOnlyUnread] = useState(false)
  const [focusedWires, setFocusedWires] = useState(true)
  const [liveMode, setLiveMode] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [draggingId, setDraggingId] = useState<string>()
  const [photo, setPhoto] = useState<QuestImage>()
  const viewportRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const inspectorRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const detailScrollRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ id: string; x: number; y: number; start: BoardPosition }>()
  const panRef = useRef<{ x: number; y: number; left: number; top: number }>()
  const group = boardGroups.find(item => item.id === groupId) || defaultBoardGroup
  const groupConcepts = group.conceptIds.map(id => concepts.find(item => item.id === id)!)
  const selectedConcept = concepts.find(item => item.id === activeConceptId) || groupConcepts[0]
  const invalidRoute = Boolean(activeConceptId && !concepts.some(item => item.id === activeConceptId))
  const normalizedQuery = normalizeKeyword(query.trim())
  const excerpts = new Map<string, string>()
  if (normalizedQuery) {
    for (const concept of orderedConcepts) {
      const excerpt = conceptExcerpt(concept, normalizedQuery)
      if (excerpt) excerpts.set(concept.id, excerpt)
    }
  }
  const candidates = normalizedQuery ? orderedConcepts : groupConcepts
  const visibleConcepts = candidates.filter(concept =>
    (!onlyUnread || concept.liveReadStatus === 'da-leggere') &&
    (!normalizedQuery || excerpts.has(concept.id)),
  )
  const layout = sceneLayout(group.conceptIds)
  const pointFor = (id: string) => {
    const saved = positions[id]
    const fallback = layout.positions[id]
    return saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)
      ? { x: clamp(saved.x, 122, sceneWidth - 122), y: clamp(saved.y, 156, layout.height - 156) }
      : fallback
  }
  const visibleIds = new Set(visibleConcepts.map(item => item.id))
  const groupConnections = connections.filter(item => visibleIds.has(item.from) && visibleIds.has(item.to))
  const shownConnections = groupConnections.filter(item => !focusedWires || item.from === selectedConcept.id || item.to === selectedConcept.id)
  const sequence = liveMode ? unreadConcepts : groupConcepts
  const sequenceIndex = sequence.findIndex(item => item.id === selectedConcept.id)

  useEffect(() => {
    if (!activeConceptId) return
    const target = groupForConcept(activeConceptId)
    if (target) setGroupId(target.id)
    detailScrollRef.current?.scrollTo({ top: 0, behavior: 'instant' })
  }, [activeConceptId, setGroupId])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const fitWidth = viewport.clientWidth / sceneWidth
    const fitHeight = group.conceptIds.length <= 6 ? viewport.clientHeight / layout.height : 1
    setZoom(clamp(Math.min(1, fitWidth, fitHeight), .45, 1))
    viewport.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [group.id, group.conceptIds.length, layout.height])

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const showActiveGroup = () => {
      if (!window.matchMedia('(max-width: 1180px)').matches) return
      const active = rail.querySelector<HTMLElement>('[aria-current="true"]')
      if (!active) return
      const railRect = rail.getBoundingClientRect()
      const activeRect = active.getBoundingClientRect()
      rail.scrollTo({ left: rail.scrollLeft + activeRect.left - railRect.left - (rail.clientWidth - activeRect.width) / 2, behavior: 'instant' })
    }
    showActiveGroup()
    const observer = new ResizeObserver(showActiveGroup)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [group.id])

  const revealInspector = () => {
    if (window.matchMedia('(max-width: 820px)').matches) inspectorRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    headingRef.current?.focus({ preventScroll: true })
  }

  const openConcept = (id: string, reading = false) => {
    setLiveMode(reading)
    if (reading) setQuery('')
    setOnlyUnread(false)
    onOpenConcept(id)
    window.requestAnimationFrame(revealInspector)
  }

  const chooseGroup = (id: string) => {
    const target = boardGroups.find(item => item.id === id)!
    setGroupId(id)
    setQuery('')
    setOnlyUnread(false)
    setLiveMode(false)
    onOpenConcept(target.conceptIds[0])
  }

  const moveCard = (id: string, point: BoardPosition) => setPositions(current => ({ ...current, [id]: {
    x: clamp(point.x, 122, sceneWidth - 122), y: clamp(point.y, 156, layout.height - 156),
  } }))

  const startDrag = (event: PointerEvent<HTMLButtonElement>, id: string) => {
    if (event.button !== 0) return
    event.preventDefault()
    dragRef.current = { id, x: event.clientX, y: event.clientY, start: pointFor(id) }
    event.currentTarget.setPointerCapture(event.pointerId)
    setDraggingId(id)
  }

  const moveDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag) return
    moveCard(drag.id, { x: drag.start.x + (event.clientX - drag.x) / zoom, y: drag.start.y + (event.clientY - drag.y) / zoom })
  }

  const stopDrag = () => { dragRef.current = undefined; setDraggingId(undefined) }

  const moveKey = (event: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const deltas: Record<string, BoardPosition> = { ArrowLeft: { x: -12, y: 0 }, ArrowRight: { x: 12, y: 0 }, ArrowUp: { x: 0, y: -12 }, ArrowDown: { x: 0, y: 12 } }
    const delta = deltas[event.key]
    if (!delta) return
    event.preventDefault()
    const point = pointFor(id)
    moveCard(id, { x: point.x + delta.x, y: point.y + delta.y })
  }

  const fit = () => {
    const viewport = viewportRef.current
    if (!viewport) return
    setZoom(clamp(Math.min(viewport.clientWidth / sceneWidth, viewport.clientHeight / layout.height), .45, 1))
    viewport.scrollTo({ left: 0, top: 0, behavior: 'instant' })
  }

  const resetPositions = () => {
    if (!window.confirm('Ripristinare le posizioni di questo fascicolo? Le note non verranno modificate.')) return
    setPositions(current => Object.fromEntries(Object.entries(current).filter(([id]) => !group.conceptIds.includes(id))))
    fit()
  }

  return (
    <section className="dossier-page" aria-labelledby="dossier-page-title">
      <header className="dossier-heading">
        <div><p className="dossier-eyebrow">Fascicoli</p><h1 id="dossier-page-title">{normalizedQuery ? 'Risultati della ricerca' : group.label}</h1></div>
        <button className="dossier-primary" type="button" disabled={!unreadConcepts.length} onClick={() => openConcept(unreadConcepts[0].id, true)}><BookOpen aria-hidden="true" />{unreadConcepts.length} da leggere <ArrowRight aria-hidden="true" /></button>
      </header>

      <div className="dossier-workspace">
        <nav className="dossier-rail" ref={railRef} aria-label="Fascicoli tematici">
          <p className="dossier-eyebrow">Archivio <span>{concepts.length}</span></p>
          {boardGroups.map((item, index) => {
            const unread = concepts.filter(concept => item.conceptIds.includes(concept.id) && concept.liveReadStatus === 'da-leggere').length
            return <button key={item.id} type="button" className={item.id === group.id && !normalizedQuery ? 'is-active' : ''} aria-current={item.id === group.id && !normalizedQuery ? 'true' : undefined} aria-label={`${item.label}, ${item.conceptIds.length} appunti${unread ? `, ${unread} da leggere` : ''}`} onClick={() => chooseGroup(item.id)}><small>{String(index + 1).padStart(2, '0')}</small><span>{item.label}</span>{unread > 0 && <em>{unread}</em>}</button>
          })}
        </nav>

        <section className="dossier-board" aria-label={`Appunti: ${group.label}`}>
          <div className="dossier-tools">
            <label className="dossier-search"><Search aria-hidden="true" /><span className="sr-only">Cerca nell’archivio</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Cerca una parola chiave" /></label>
            {normalizedQuery && <a className="keyword-switch" href="#/questbook">Cerca nel Questbook <ArrowRight aria-hidden="true" /></a>}
            <button type="button" className="dossier-control" aria-pressed={onlyUnread} onClick={() => setOnlyUnread(value => !value)}>Solo da leggere</button>
            <button type="button" className="dossier-control dossier-wire-toggle" aria-pressed={focusedWires} disabled={Boolean(normalizedQuery)} onClick={() => setFocusedWires(value => !value)}>{focusedWires ? 'Fili della selezione' : 'Tutti i fili'}</button>
          </div>

          <div className="dossier-board-status" aria-live="polite"><span>{visibleConcepts.length} appunti{normalizedQuery ? ' trovati' : ` · ${groupConnections.length} legami interni`}</span>{liveMode && <span>Lettura live</span>}</div>
          <div className={`dossier-viewport${normalizedQuery ? ' is-search' : ''}`} ref={viewportRef} tabIndex={0} aria-label="Area della lavagna; scorri per esplorare" onPointerDown={event => {
            if (event.button !== 0 || event.pointerType === 'touch' || (event.target as HTMLElement).closest('button, input, a')) return
            const viewport = event.currentTarget
            panRef.current = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop }
            viewport.setPointerCapture(event.pointerId)
          }} onPointerMove={event => {
            const pan = panRef.current
            if (pan) event.currentTarget.scrollTo({ left: pan.left - event.clientX + pan.x, top: pan.top - event.clientY + pan.y, behavior: 'instant' })
          }} onPointerUp={() => { panRef.current = undefined }} onPointerCancel={() => { panRef.current = undefined }}>
            {visibleConcepts.length === 0 ? <div className="dossier-empty"><p>Nessun appunto trovato.</p><button className="dossier-control" type="button" onClick={() => { setQuery(''); setOnlyUnread(false) }}>Mostra il fascicolo</button></div> : (
              <div className="dossier-extent" style={{ width: sceneWidth * zoom, height: layout.height * zoom }}>
                <div className="dossier-canvas" ref={canvasRef} style={{ width: sceneWidth, height: layout.height, transform: `scale(${zoom})`, '--scene-zoom': zoom } as CSSProperties}>
                  {!normalizedQuery && <svg className="dossier-wires" viewBox={`0 0 ${sceneWidth} ${layout.height}`} aria-hidden="true">{shownConnections.map(connection => {
                    const from = pointFor(connection.from), to = pointFor(connection.to)
                    return <path key={connection.id} data-kind={connection.kind} d={`M ${from.x} ${from.y} Q ${(from.x + to.x) / 2 + 16} ${(from.y + to.y) / 2 + 20} ${to.x} ${to.y}`} />
                  })}</svg>}
                  {visibleConcepts.map((concept, index) => {
                    const point = normalizedQuery ? { x: 0, y: 0 } : pointFor(concept.id)
                    const selected = selectedConcept.id === concept.id
                    return <article key={concept.id} data-concept-id={concept.id} className={`dossier-note${selected ? ' is-selected' : ''}${draggingId === concept.id ? ' is-dragging' : ''}${concept.liveReadStatus === 'da-leggere' ? ' is-unread' : ''}`} style={{ left: point.x, top: point.y, '--note-angle': `${[-1.5, .7, 1.5][index % 3]}deg`, '--note-width': `${cardWidth}px`, '--note-height': `${cardHeight}px` } as CSSProperties}>
                      <button className="dossier-note-open" type="button" aria-label={`Apri ${concept.name}`} aria-pressed={selected} onClick={() => openConcept(concept.id)}>
                        <ConceptImage concept={concept} />
                        {concept.liveReadStatus === 'da-leggere' && <span className="dossier-note-flag">{concept.liveUpdateKind === 'aggiornata' ? 'Aggiornata' : 'Nuova'} · da leggere</span>}
                        <span className="dossier-note-category">{concept.category}{concept.id === 'elden-ring' ? ' · Punto di partenza' : ''}{concept.trainerInsight && <em className="trainer-insight-badge">Trainer</em>}</span>
                        <h2><KeywordText text={concept.name} keyword={normalizedQuery} /></h2>
                        <p className={normalizedQuery ? 'keyword-excerpt' : undefined}><KeywordText text={excerpts.get(concept.id) || concept.summary} keyword={normalizedQuery} /></p>
                      </button>
                      {!normalizedQuery && <button className="dossier-drag" type="button" aria-label={`Sposta ${concept.name}. Trascina o usa i tasti freccia.`} onPointerDown={event => startDrag(event, concept.id)} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag} onLostPointerCapture={stopDrag} onKeyDown={event => moveKey(event, concept.id)}><Grip aria-hidden="true" /></button>}
                    </article>
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="dossier-board-footer">
            <div className="dossier-wire-legend"><span>Osservato</span><span>Ipotesi</span></div>
            {!normalizedQuery && <div className="dossier-zoom" role="group" aria-label="Zoom del fascicolo">
              <button type="button" aria-label="Riduci zoom" disabled={zoom <= .45} onClick={() => setZoom(value => clamp(value - .1, .45, 1.5))}><Minus aria-hidden="true" /></button>
              <output aria-live="polite">{Math.round(zoom * 100)}%</output>
              <button type="button" aria-label="Aumenta zoom" disabled={zoom >= 1.5} onClick={() => setZoom(value => clamp(value + .1, .45, 1.5))}><Plus aria-hidden="true" /></button>
              <button type="button" onClick={fit}>Inquadra</button>
              <button type="button" aria-label="Ripristina posizioni del fascicolo" onClick={resetPositions}><RotateCcw aria-hidden="true" /></button>
            </div>}
          </div>
        </section>

        <aside className="dossier-inspector" ref={inspectorRef} aria-labelledby="dossier-detail-title">
          <button type="button" className="dossier-return" onClick={() => {
            const card = canvasRef.current?.querySelector<HTMLButtonElement>(`[data-concept-id="${selectedConcept.id}"] .dossier-note-open`)
            if (card) { card.scrollIntoView({ block: 'center', behavior: 'instant' }); card.focus({ preventScroll: true }) }
            else viewportRef.current?.focus()
          }}><ArrowLeft aria-hidden="true" />Torna agli appunti</button>
          <div className="dossier-detail-scroll" ref={detailScrollRef}>
            {invalidRoute ? <div className="dossier-detail"><h2 id="dossier-detail-title">Scheda non trovata</h2><button className="dossier-control" type="button" onClick={onCloseConcept}>Torna al fascicolo</button></div> : <>
              {isSafeContentUrl(selectedConcept.imageUrl) ? <button
                type="button"
                className="image-open-button dossier-image-open"
                aria-label={`Ingrandisci: ${selectedConcept.imageAlt || selectedConcept.name}`}
                onClick={() => setPhoto({
                  imageUrl: selectedConcept.imageUrl!,
                  imageAlt: selectedConcept.imageAlt || `Immagine collegata a ${selectedConcept.name}`,
                  imagePosition: selectedConcept.imagePosition,
                  caption: selectedConcept.name,
                })}
              ><ConceptImage concept={selectedConcept} large /><span className="image-open-button__icon"><Expand aria-hidden="true" /></span></button> : <ConceptImage concept={selectedConcept} large />}
              <div className="dossier-detail">
                <div className="dossier-detail-meta"><span>{selectedConcept.category}</span>{selectedConcept.trainerInsight && <span className="trainer-insight-badge">Approfondimento di Trainer</span>}<span className={selectedConcept.liveReadStatus === 'da-leggere' ? 'is-unread' : ''}>{selectedConcept.liveReadStatus === 'da-leggere' ? <BookOpen aria-hidden="true" /> : <Check aria-hidden="true" />}{readLabel(selectedConcept)}</span></div>
                <h2 id="dossier-detail-title" ref={headingRef} tabIndex={-1}><KeywordText text={selectedConcept.name} keyword={normalizedQuery} /></h2>
                <p className="dossier-state">{selectedConcept.id === 'elden-ring' ? 'Punto di partenza del gioco' : stateLabels[selectedConcept.state]}</p>
                <p className="dossier-summary"><KeywordText text={selectedConcept.summary} keyword={normalizedQuery} /></p>
                <p><HighlightedText text={selectedConcept.body} keyword={normalizedQuery} highlights={selectedConcept.liveUpdateKind === 'aggiornata' ? selectedConcept.bodyHighlights : undefined} /></p>
                {selectedConcept.id === 'albero-genealogico-aureo' && <Genealogy />}
                {selectedConcept.gallery?.filter(item => isSafeContentUrl(item.imageUrl)).map(item => <figure className="dossier-gallery" key={item.imageUrl}><button type="button" className="image-open-button dossier-gallery-open" aria-label={`Ingrandisci: ${item.caption || item.imageAlt}`} onClick={() => setPhoto(item)}><img src={item.imageUrl} alt={item.imageAlt} loading="lazy" decoding="async" referrerPolicy="no-referrer" /><span className="image-open-button__icon"><Expand aria-hidden="true" /></span></button><figcaption><KeywordText text={item.caption} keyword={normalizedQuery} /></figcaption></figure>)}
                {selectedConcept.textSections?.map(section => {
                  const isCurrentUpdate = selectedConcept.liveUpdateKind === 'aggiornata' && section.highlighted
                  return <section className={`dossier-text-section${isCurrentUpdate ? ' is-highlighted' : ''}`} key={section.title}>{isCurrentUpdate && <span className="live-update-section-label">Aggiunto ora</span>}<h3><KeywordText text={section.title} keyword={normalizedQuery} /></h3><p lang={section.language}><KeywordText text={section.text} keyword={normalizedQuery} /></p></section>
                })}
                {selectedConcept.externalLinks?.some(link => isSafeContentUrl(link.url)) && <section className="dossier-external-links" aria-label="Risorse esterne"><h3>Risorse</h3>{selectedConcept.externalLinks.filter(link => isSafeContentUrl(link.url)).map(link => <a href={link.url} key={link.url} target="_blank" rel="noreferrer"><KeywordText text={link.label} keyword={normalizedQuery} /><ExternalLink aria-hidden="true" /></a>)}</section>}
                {selectedConcept.evidence.length > 0 && <details key={`evidence-${selectedConcept.id}`} className="dossier-evidence"><summary>Elementi raccolti · {selectedConcept.evidence.length}</summary><ul>{selectedConcept.evidence.map(item => <li key={item}><KeywordText text={item} keyword={normalizedQuery} /></li>)}</ul></details>}
                {selectedConcept.questions.length > 0 && <section><h3>Domande aperte</h3><ul>{selectedConcept.questions.map(item => <li key={item}><KeywordText text={item} keyword={normalizedQuery} /></li>)}</ul></section>}
                <section className="dossier-relations" aria-label="Collegamenti della scheda"><h3>Collegamenti</h3>{connections.filter(item => item.from === selectedConcept.id || item.to === selectedConcept.id).map(connection => {
                  const otherId = connection.from === selectedConcept.id ? connection.to : connection.from
                  const other = concepts.find(item => item.id === otherId)!
                  const otherGroup = groupForConcept(otherId)
                  return <button type="button" key={connection.id} onClick={() => openConcept(otherId)}><strong>{other.name}<ArrowRight aria-hidden="true" /></strong><small>{connection.kind === 'ipotesi' ? 'Ipotesi · ' : ''}{connection.label}{otherGroup?.id !== group.id ? ` · ${otherGroup?.label}` : ''}</small><span>{connection.note}</span></button>
                })}{!connections.some(item => item.from === selectedConcept.id || item.to === selectedConcept.id) && <p>Nessun collegamento.</p>}</section>
              </div>
            </>}
          </div>
          <div className="dossier-stepper"><div><span aria-live="polite">{liveMode ? 'Live' : 'Appunto'} {sequenceIndex + 1} di {sequence.length}</span>{liveMode && <button type="button" onClick={() => setLiveMode(false)}><X aria-hidden="true" />Esci dalla lettura live</button>}</div><div><button type="button" aria-label="Appunto precedente" disabled={sequenceIndex <= 0} onClick={() => openConcept(sequence[sequenceIndex - 1].id, liveMode)}><ArrowLeft aria-hidden="true" /></button><button type="button" aria-label="Appunto successivo" disabled={sequenceIndex < 0 || sequenceIndex >= sequence.length - 1} onClick={() => openConcept(sequence[sequenceIndex + 1].id, liveMode)}><ArrowRight aria-hidden="true" /></button></div></div>
        </aside>
      </div>
      {photo && <ImageLightbox image={photo} onClose={() => setPhoto(undefined)} />}
    </section>
  )
}
