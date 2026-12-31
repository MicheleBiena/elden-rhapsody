export type ConceptCategory = 'Personaggio' | 'Luogo' | 'Evento' | 'Indizio' | 'Tema'
export type ConceptState = 'osservato' | 'ipotesi' | 'da-verificare'
export type LiveReadStatus = 'gia-letto' | 'da-leggere'

export interface BoardPosition {
  x: number
  y: number
}

export interface LoreConcept {
  id: string
  name: string
  eyebrow: string
  category: ConceptCategory
  state: ConceptState
  liveReadStatus: LiveReadStatus
  liveUpdateKind?: 'nuova' | 'aggiornata'
  // Approfondimento editoriale di Trainer: separato dai fatti osservati in live.
  trainerInsight?: boolean
  summary: string
  body: string
  bodyHighlights?: string[]
  imageUrl?: string
  imageAlt?: string
  imagePosition?: string
  imageFit?: 'cover' | 'contain'
  gallery?: Array<{
    imageUrl: string
    imageAlt: string
    caption: string
  }>
  textSections?: Array<{
    title: string
    text: string
    language?: string
    highlighted?: boolean
  }>
  externalLinks?: Array<{
    label: string
    url: string
  }>
  evidence: string[]
  questions: string[]
  tags: string[]
  position: BoardPosition
}

export interface LoreConnection {
  id: string
  from: string
  to: string
  label: string
  note: string
  kind: 'traccia' | 'ipotesi'
}

export interface TranslationPost {
  id: string
  title: string
  eyebrow: string
  excerpt: string
  sourceName: string
  sourceUrl?: string
  publishedAt?: string
  readingMinutes: number
  tags: string[]
  linkedConceptIds: string[]
  featured?: boolean
}

export interface MapMarker {
  id: string
  mapStageId?: string
  title: string
  region: string
  coordinates: string
  note: string
  mapUrl?: string
  x?: number
  y?: number
  createdAt: string
}

export type QuestStatus = 'in-corso' | 'pista' | 'conclusa' | 'fallita'

export interface QuestImage {
  imageUrl: string
  imageAlt: string
  caption?: string
  imagePosition?: string
}

export interface QuestTarget {
  id: string
  name: string
  epithet: string
  location: string
  description: string
  image?: QuestImage
  linkedConceptId?: string
  initiallyDefeated?: boolean
}

export interface QuestEntry {
  id: string
  title: string
  npc: string
  region: string
  status: QuestStatus
  updateKind?: 'nuova' | 'aggiornata'
  summary: string
  portrait?: QuestImage
  lastSeen?: { location: string; note?: string }
  destination?: { location: string; note?: string }
  // Soltanto tappe effettivamente raccontate dall’utente, in ordine cronologico.
  steps: Array<{ title: string; text: string }>
  nextStep?: { text: string; hypothetical?: boolean }
  // Aiuto esterno facoltativo: resta nascosto finché il lettore non accetta lo spoiler.
  trainerAdvice?: string
  trainerAdviceImage?: QuestImage
  gallery?: QuestImage[]
  linkedConceptIds?: string[]
  targets?: QuestTarget[]
}
