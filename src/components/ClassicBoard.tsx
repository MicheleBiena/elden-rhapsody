import {
  ArrowRight,
  BookOpen,
  Check,
  Expand,
  ExternalLink,
  Grip,
  Minus,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { concepts, connections } from '../data/project'
import { usePersistentState } from '../hooks/usePersistentState'
import { isSafeContentUrl } from '../lib/urls'
import { conceptExcerpt, normalizeKeyword } from '../lib/keywordSearch'
import type { ConceptBoardProps } from './ConceptBoard'
import type { BoardPosition, ConceptCategory, LoreConcept, QuestImage } from '../types'
import { ConceptImage } from './ConceptImage'
import { HighlightedText } from './HighlightedText'
import { ImageLightbox } from './ImageLightbox'
import { KeywordText } from './KeywordText'
import { Genealogy } from './Genealogy'

const legacyBoardHeight = 3600
const previousBoardHeight = 4400
const latestBoardHeight = 8000
const priorBoardHeight = 9000
const newestBoardHeight = 10000
const lastBoardHeight = 11000
const previousEpisodeBoardHeight = 12000
const currentBoardHeight = 12500
const latestEpisodeBoardHeight = 14000
const newestEpisodeBoardHeight = 15500
const previousFullBoardHeight = 17000
const lastFullBoardHeight = 19000
const previousBoardCanvasHeight = 21000
const latestBoardCanvasHeight = 23000
const currentBoardCanvasHeight = 25000
const previousLiveBoardCanvasHeight = 27000
const boardHeight = 29000
const latestLiveLayoutConceptIds = new Set([
  'palazzo-mohgwyn', 'pietra-funerea-drago-antico', 'campione-di-onice',
  'nobile-sacriderma',
  'abisso-tra-le-radici', 'audaci-gargoyle', 'fortissax',
  'lusat',
  'castellombroso', 'altus-indizi-aurei', 'dominula', 'apostolo-sacriderma', 'monte-gelmir', 'tanith', 'rykard', 'bernahl',
  'albinauri',
  'festival-radahn',
  'jerren',
  'pugnale-rovinato',
  'lord-della-morte',
  'lacrime-argento',
  'compagnia-falco-caduto',
  'tesoro-di-nokron',
  'torre-studio-cariana',
  'fantocci-seluvis',
  'farfalle',
  'drago-di-magma',
  'comandante-oneil',
  'cavalieri-marcescenti',
  'millicent',
  'eochaid',
  'okina',
  'shabriri',
  'vyke',
  'divinita-esterne',
])
const previousLiveLayoutConceptIds = new Set([
  'ragno-mani',
  'loretta',
  'seluvis',
])
const currentLiveLayoutConceptIds = new Set([
  'dracotumulo',
  'cacciatore-globi-cinerei',
  'cristalliani',
  'azur',
  'farum-azula-in-frantumi',
])
const freshEpisodeLayoutConceptIds = new Set([
  'soldati-marionetta',
  'corrente-primeva',
  'ritratti-raya-lucaria',
])
const lastEpisodeLayoutConceptIds = new Set([
  'mercante-gamberi',
  'iji',
])
const newEpisodeLayoutConceptIds = new Set([
  'assassine-neri-coltelli',
  'maschere-scintipietra',
  'ranni-principessa-lunare',
  'albero-genealogico-aureo',
  'maliketh-lama-nera',
])
const latestEpisodeLayoutConceptIds = new Set([
  'profezia-leggidita',
  'draghi-antichi',
  'cavalieri-cariani',
  'antica-grantempesta',
  'serosh',
  'rya',
])
const newestEpisodeLayoutConceptIds = new Set([
  'guerra-civile-liurnia',
  'incubi-di-red',
  'radici-mortali',
])
const currentEpisodeLayoutConceptIds = new Set([
  'fiume-ainsel',
  'soldato-draconico-nokstella',
  'bestia-meteoritica',
  'miriel',
  'chiesa-dei-voti',
  'rennala',
  'radagon',
])
const episodeLayoutConceptIds = new Set([
  'nepheli-loux',
  'volonta-superiore',
  'morbo-mortale',
  'marchio-centipede',
  'patches',
  'yura',
  'torri-divine',
  'liurnia-lacustre',
  'hyetta',
  'thops',
])
const previousEpisodeLayoutConceptIds = new Set(['gurranq', 'margit', 'rogier', 'principesse-cariane', 'progenie-innestata'])
const previousLayoutConceptIds = new Set([
  'accademia-raya-lucaria',
  'scintipietra',
])
const currentLayoutConceptIds = new Set([
  'godfrey',
  'irina',
  'castel-morne',
  'edgar-castellano',
  'progenie',
  'progenie-leonina',
  'galere-eterne',
  'sellen',
  'caelid',
  'palude-aeonia',
  'marcescenza',
  'sellia',
  'tavola-rotonda',
  'diallos',
  'corhyn',
  'd-cacciatore',
  'hewg',
  'ordine-aureo',
  'fiamma-della-rovina',
  'coloro-che-vivono-nella-morte',
  'santa-trina',
  'frenesia',
])
const priorLayoutConceptIds = new Set([
  'chanting-winged-dames',
  'leyndell',
  'statue-chiese-marika',
])
const newestLayoutConceptIds = new Set([
  'kenneth-haight',
  'medaglione-dectus',
  'mezzolupo',
  'lord-del-sangue',
])
const newLayoutConceptIds = new Set([
  'crogiolo-primordiale',
  'citta-eterna',
  'seguaci-ancestrali',
  'alexander-vaso-guerriero',
])
const layoutOverrides: Record<string, BoardPosition> = {
  'albero-madre': { x: 13, y: 9.5 },
  godfrey: { x: 38, y: 9.5 },
  'guerra-shattering': { x: 63, y: 9.5 },
  semidei: { x: 87, y: 9.5 },
  miquella: { x: 13, y: 15.5 },
  'malenia-la-recisa': { x: 38, y: 15.5 },
  radahn: { x: 63, y: 15.5 },
  'godrick-innestato': { x: 87, y: 15.5 },
  'mercante-kale': { x: 13, y: 40.5 },
  boc: { x: 38, y: 40.5 },
  roderika: { x: 63, y: 40.5 },
  'galere-eterne': { x: 87, y: 40.5 },
  'accademia-raya-lucaria': { x: 25, y: 47.85 },
  scintipietra: { x: 50, y: 47.85 },
  sellen: { x: 75, y: 47.85 },
  irina: { x: 10, y: 55 },
  'castel-morne': { x: 30, y: 55 },
  'edgar-castellano': { x: 50, y: 55 },
  progenie: { x: 70, y: 55 },
  'progenie-leonina': { x: 90, y: 55 },
  spiriti: { x: 30, y: 93 },
  fia: { x: 90, y: 76 },
  'gideon-ofnir': { x: 30, y: 83 },
}

const defaultPositions = Object.fromEntries(
  concepts.map((concept) => {
    const override = layoutOverrides[concept.id]
    if (override) return [concept.id, { ...override, y: override.y * (latestBoardHeight / boardHeight) }]
    if (latestLiveLayoutConceptIds.has(concept.id)) return [concept.id, concept.position]
    if (previousLiveLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (previousLiveBoardCanvasHeight / boardHeight) }]
    if (currentLiveLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (currentBoardCanvasHeight / boardHeight) }]
    if (freshEpisodeLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (latestBoardCanvasHeight / boardHeight) }]
    if (lastEpisodeLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (previousBoardCanvasHeight / boardHeight) }]
    if (newEpisodeLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (lastFullBoardHeight / boardHeight) }]
    if (currentEpisodeLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (previousFullBoardHeight / boardHeight) }]
    if (newestEpisodeLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (newestEpisodeBoardHeight / boardHeight) }]
    if (latestEpisodeLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (latestEpisodeBoardHeight / boardHeight) }]
    if (episodeLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (currentBoardHeight / boardHeight) }]
    if (previousEpisodeLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (previousEpisodeBoardHeight / boardHeight) }]
    if (newLayoutConceptIds.has(concept.id)) return [concept.id, { ...concept.position, y: concept.position.y * (lastBoardHeight / boardHeight) }]
    if (newestLayoutConceptIds.has(concept.id)) {
      return [concept.id, { ...concept.position, y: concept.position.y * (newestBoardHeight / boardHeight) }]
    }
    if (priorLayoutConceptIds.has(concept.id)) {
      return [concept.id, { ...concept.position, y: concept.position.y * (priorBoardHeight / boardHeight) }]
    }
    if (currentLayoutConceptIds.has(concept.id)) {
      return [concept.id, { ...concept.position, y: concept.position.y * (latestBoardHeight / boardHeight) }]
    }

    const sourceHeight = previousLayoutConceptIds.has(concept.id)
      ? previousBoardHeight
      : legacyBoardHeight
    return [
      concept.id,
      { ...concept.position, y: concept.position.y * (sourceHeight / boardHeight) },
    ]
  }),
) as Record<string, BoardPosition>

function migrateBoardPositions(
  savedPositions: Record<string, BoardPosition>,
  sourceHeight: number,
  preserveSavedPositions = false,
) {
  return Object.fromEntries(
    concepts.map((concept) => {
      const override = layoutOverrides[concept.id]
      const savedPosition = savedPositions[concept.id]
      const migratedOverride = override
        ? { ...override, y: override.y * (latestBoardHeight / boardHeight) }
        : undefined
      const migratedSaved = savedPosition
        ? { ...savedPosition, y: savedPosition.y * (sourceHeight / boardHeight) }
        : undefined
      return [
        concept.id,
        (preserveSavedPositions ? migratedSaved || migratedOverride : migratedOverride || migratedSaved) ||
          defaultPositions[concept.id],
      ]
    }),
  ) as Record<string, BoardPosition>
}

function getInitialBoardPositions() {
  try {
    const previousLiveBoardSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v20')
    if (previousLiveBoardSaved) {
      return migrateBoardPositions(
        JSON.parse(previousLiveBoardSaved) as Record<string, BoardPosition>,
        previousLiveBoardCanvasHeight,
        true,
      )
    }

    const latestBoardSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v19')
    if (latestBoardSaved) {
      return migrateBoardPositions(
        JSON.parse(latestBoardSaved) as Record<string, BoardPosition>,
        currentBoardCanvasHeight,
        true,
      )
    }

    const currentBoardSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v18')
    if (currentBoardSaved) {
      return migrateBoardPositions(
        JSON.parse(currentBoardSaved) as Record<string, BoardPosition>,
        latestBoardCanvasHeight,
        true,
      )
    }

    const previousBoardSavedV17 = window.localStorage.getItem('elden-rhapsody:board-positions-v17')
    if (previousBoardSavedV17) {
      return migrateBoardPositions(
        JSON.parse(previousBoardSavedV17) as Record<string, BoardPosition>,
        latestBoardCanvasHeight,
        true,
      )
    }

    const previousBoardSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v16')
    if (previousBoardSaved) {
      return migrateBoardPositions(
        JSON.parse(previousBoardSaved) as Record<string, BoardPosition>,
        previousBoardCanvasHeight,
        true,
      )
    }

    const lastFullSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v15')
    if (lastFullSaved) {
      return migrateBoardPositions(
        JSON.parse(lastFullSaved) as Record<string, BoardPosition>,
        lastFullBoardHeight,
        true,
      )
    }

    const previousFullSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v14')
    if (previousFullSaved) {
      return migrateBoardPositions(
        JSON.parse(previousFullSaved) as Record<string, BoardPosition>,
        previousFullBoardHeight,
        true,
      )
    }

    const newestEpisodeSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v13')
    if (newestEpisodeSaved) {
      return migrateBoardPositions(
        JSON.parse(newestEpisodeSaved) as Record<string, BoardPosition>,
        newestEpisodeBoardHeight,
        true,
      )
    }

    const latestEpisodeSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v12')
    if (latestEpisodeSaved) {
      return migrateBoardPositions(
        JSON.parse(latestEpisodeSaved) as Record<string, BoardPosition>,
        latestEpisodeBoardHeight,
        true,
      )
    }

    const currentEpisodeSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v11')
    if (currentEpisodeSaved) {
      return migrateBoardPositions(
        JSON.parse(currentEpisodeSaved) as Record<string, BoardPosition>,
        currentBoardHeight,
        true,
      )
    }

    const previousEpisodeSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v10')
    if (previousEpisodeSaved) {
      return migrateBoardPositions(
        JSON.parse(previousEpisodeSaved) as Record<string, BoardPosition>,
        previousEpisodeBoardHeight,
        true,
      )
    }

    const lastSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v9')
    if (lastSaved) {
      return migrateBoardPositions(
        JSON.parse(lastSaved) as Record<string, BoardPosition>,
        lastBoardHeight,
        true,
      )
    }

    const newestSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v8')
    if (newestSaved) {
      return migrateBoardPositions(
        JSON.parse(newestSaved) as Record<string, BoardPosition>,
        newestBoardHeight,
        true,
      )
    }

    const priorSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v7')
    if (priorSaved) {
      return migrateBoardPositions(
        JSON.parse(priorSaved) as Record<string, BoardPosition>,
        priorBoardHeight,
        true,
      )
    }

    const latestSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v6')
    if (latestSaved) {
      return migrateBoardPositions(
        JSON.parse(latestSaved) as Record<string, BoardPosition>,
        latestBoardHeight,
        true,
      )
    }

    const currentSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v5')
    if (currentSaved) {
      return migrateBoardPositions(
        JSON.parse(currentSaved) as Record<string, BoardPosition>,
        latestBoardHeight,
      )
    }

    const previousSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v4')
    if (previousSaved) {
      return migrateBoardPositions(
        JSON.parse(previousSaved) as Record<string, BoardPosition>,
        latestBoardHeight,
      )
    }

    const olderSaved = window.localStorage.getItem('elden-rhapsody:board-positions-v3')
    if (olderSaved) {
      return migrateBoardPositions(
        JSON.parse(olderSaved) as Record<string, BoardPosition>,
        previousBoardHeight,
      )
    }

    const legacySaved = window.localStorage.getItem('elden-rhapsody:board-positions-v2')
    if (legacySaved) {
      return migrateBoardPositions(
        JSON.parse(legacySaved) as Record<string, BoardPosition>,
        legacyBoardHeight,
      )
    }
  } catch {
    // Invalid or blocked storage falls back to the curated layout.
  }

  return defaultPositions
}

const stateLabels = {
  osservato: 'Osservato in live',
  ipotesi: 'Ipotesi',
  'da-verificare': 'Da verificare',
} as const

const liveReadLabels = {
  'gia-letto': 'Già letto in live',
  'da-leggere': 'Da leggere in live',
} as const

const zoomMin = 0.7
const zoomMax = 1.4
const zoomStep = 0.1
const boardPositionBounds = {
  minX: 10,
  maxX: 90,
  // Keep the top clearance in pixels as the canvas grows; otherwise grabbing
  // an existing card near the top makes it jump down to a new percentage limit.
  minY: (200 / boardHeight) * 100,
  maxY: 97,
} as const

const categoryOrder: ConceptCategory[] = [
  'Tema',
  'Evento',
  'Indizio',
  'Personaggio',
  'Luogo',
]

const categoryClassNames: Record<ConceptCategory, string> = {
  Tema: 'tema',
  Evento: 'evento',
  Indizio: 'indizio',
  Personaggio: 'personaggio',
  Luogo: 'luogo',
}

const boardConceptOrder = [
  'elden-ring',
  'regina-marika',
  'notte-neri-coltelli',
  'assassine-neri-coltelli',
  'runa-della-morte',
  'maliketh-lama-nera',
  'radici-mortali',
  'albero-madre',
  'godfrey',
  'serosh',
  'guerra-shattering',
  'semidei',
  'albero-genealogico-aureo',
  'miquella',
  'malenia-la-recisa',
  'radahn',
  'godrick-innestato',
  'torri-divine',
  'dracotumulo',
  'senzaluce',
  'frenesia',
  'shabriri',
  'vyke',
  'grazia',
  'vergini-delle-dita',
  'melina',
  'hoarah-loux',
  'goldmask',
  'mangiasterco',
  'varre',
  'due-dita',
  'volonta-superiore',
  'divinita-esterne',
  'profezia-leggidita',
  'morbo-mortale',
  'marchio-centipede',
  'mercante-kale',
  'patches',
  'yura',
  'kenneth-haight',
  'medaglione-dectus',
  'mezzolupo',
  'boc',
  'roderika',
  'galere-eterne',
  'liurnia-lacustre',
  'albinauri',
  'torre-studio-cariana',
  'accademia-raya-lucaria',
  'ritratti-raya-lucaria',
  'maschere-scintipietra',
  'cristalliani',
  'azur',
  'lusat',
  'thops',
  'rya',
  'incubi-di-red',
  'scintipietra',
  'sellen',
  'irina',
  'hyetta',
  'castel-morne',
  'edgar-castellano',
  'progenie',
  'progenie-leonina',
  'caelid',
  'palude-aeonia',
  'marcescenza',
  'sellia',
  'drago-di-magma',
  'comandante-oneil',
  'cavalieri-marcescenti',
  'millicent',
  'eochaid',
  'okina',
  'tavola-rotonda',
  'diallos',
  'corhyn',
  'd-cacciatore',
  'fia',
  'gideon-ofnir',
  'hewg',
  'ordine-aureo',
  'spiriti',
  'fiamma-della-rovina',
  'coloro-che-vivono-nella-morte',
  'santa-trina',
  'lord-del-sangue',
  'chanting-winged-dames',
  'leyndell',
  'draghi-antichi',
  'statue-chiese-marika',
  'crogiolo-primordiale',
  'farfalle',
  'citta-eterna',
  'fiume-ainsel',
  'soldato-draconico-nokstella',
  'bestia-meteoritica',
  'seguaci-ancestrali',
  'alexander-vaso-guerriero',
  'gurranq',
  'antica-grantempesta',
  'margit',
  'rogier',
  'principesse-cariane',
  'cavalieri-cariani',
  'guerra-civile-liurnia',
  'progenie-innestata',
  'nepheli-loux',
  'miriel',
  'chiesa-dei-voti',
  'cacciatore-globi-cinerei',
  'rennala',
  'ranni-principessa-lunare',
  'radagon',
  'mercante-gamberi',
  'iji',
  'soldati-marionetta',
  'corrente-primeva',
  'farum-azula-in-frantumi',
  'ragno-mani',
  'loretta',
  'seluvis',
  'fantocci-seluvis',
  'festival-radahn',
  'jerren',
  'pugnale-rovinato',
  'lord-della-morte',
  'lacrime-argento',
  'compagnia-falco-caduto',
  'tesoro-di-nokron',
  'altus-indizi-aurei',
  'dominula',
  'apostolo-sacriderma',
  'monte-gelmir',
  'tanith',
  'rykard',
  'bernahl',
  'castellombroso',
  'abisso-tra-le-radici',
  'audaci-gargoyle',
  'fortissax',
  'nobile-sacriderma',
  'palazzo-mohgwyn',
  'pietra-funerea-drago-antico',
  'campione-di-onice',
] as const

const orderedConcepts = boardConceptOrder
  .map((conceptId) => concepts.find((concept) => concept.id === conceptId))
  .filter((concept): concept is LoreConcept => Boolean(concept))

const previousBoardZones = [
  {
    id: 'ordine-spezzato',
    label: 'Ordine spezzato',
    note: 'Marika, l’Elden Ring e la guerra dei semidei',
    top: 0.286,
    height: 12.518,
  },
  {
    id: 'chiamata-senzaluce',
    label: 'Chiamata dei Senzaluce',
    note: 'Grazia, vergini e figure dell’introduzione',
    top: 13.745,
    height: 13.091,
  },
  {
    id: 'primi-incontri',
    label: 'Sepolcride',
    note: 'Mercanti, richieste e prigioni della prima regione',
    top: 27.491,
    height: 4.336,
  },
  {
    id: 'sapere-delle-stelle',
    label: 'Sapere delle stelle',
    note: 'Accademia, scintipietra e correnti di studio',
    top: 32.809,
    height: 4.418,
  },
  {
    id: 'castel-morne',
    label: 'Castel Morne in rivolta',
    note: 'Irina, Edgar e l’insurrezione delle Progenie',
    top: 37.8,
    height: 4.664,
  },
  {
    id: 'terre-marcescenti',
    label: 'Caelid e terre marcescenti',
    note: 'Aeonia, Sellia e la contaminazione scarlatta',
    top: 42.955,
    height: 6.464,
  },
  {
    id: 'tavola-rotonda',
    label: 'Visitatori della Tavola Rotonda',
    note: 'Ospiti, membri e prigionieri raccolti attorno alla Tavola',
    top: 50.891,
    height: 11.618,
  },
  {
    id: 'fede-morte-sonno',
    label: 'Fede, morte e sonno',
    note: 'Due Dita, spiriti e dottrine ai margini',
    top: 63.982,
    height: 7.282,
  },
  {
    id: 'penisola-capitale-chiese',
    label: 'Penisola, capitale e chiese',
    note: 'Penisola del Pianto, Leyndell e statue nelle chiese',
    top: 72,
    height: 8.836,
  },
  {
    id: 'sepolcride-orientale',
    label: 'Sepolcride orientale',
    note: 'Forte Haight, Tetrobosco e strada per l’Altopiano di Altus',
    top: 82,
    height: 8.182,
  },
  {
    id: 'siofra-civilta-antiche',
    label: 'Siofra e civiltà antiche',
    note: 'Città sotterranee, popoli ancestrali e vita primordiale',
    top: 91,
    height: 4.5,
  },
] as const

const boardZones = [
  ...previousBoardZones.map(zone => ({ ...zone, top: zone.top * lastBoardHeight / boardHeight, height: zone.height * lastBoardHeight / boardHeight })),
  { id: 'nuove-piste-in-viaggio', label: 'Nuove piste in viaggio', note: 'Torri Divine e primi incontri in Liurnia', top: 84.3 * currentBoardHeight / boardHeight, height: 5.2 * currentBoardHeight / boardHeight },
  { id: 'grantempesta-nuovi-indizi', label: 'Grantempesta e nuovi indizi', note: '', top: 90 * currentBoardHeight / boardHeight, height: 10 * currentBoardHeight / boardHeight },
  { id: 'liurnia-antichi-poteri', label: 'Liurnia, fuoco e antiche stirpi', note: '', top: 90 * latestEpisodeBoardHeight / boardHeight, height: 10 * latestEpisodeBoardHeight / boardHeight },
  { id: 'liurnia-guerra-morte', label: 'Liurnia in guerra e morte diffusa', note: '', top: 91 * newestEpisodeBoardHeight / boardHeight, height: 9 * newestEpisodeBoardHeight / boardHeight },
  { id: 'ainsel-nokstella', label: 'Ainsel e Nokstella', note: '', top: 91 * previousFullBoardHeight / boardHeight, height: 9 * previousFullBoardHeight / boardHeight },
  { id: 'congiura-parentele', label: 'Congiura e parentele', note: '', top: 91 * lastFullBoardHeight / boardHeight, height: 9 * lastFullBoardHeight / boardHeight },
  { id: 'sangue-strade-liurnia', label: 'Sangue e strade di Liurnia', note: '', top: 91 * previousBoardCanvasHeight / boardHeight, height: 9 * previousBoardCanvasHeight / boardHeight },
  { id: 'nuovi-studi-raya-lucaria', label: 'Nuovi studi di Raya Lucaria', note: '', top: previousBoardCanvasHeight / boardHeight * 100, height: (latestBoardCanvasHeight - previousBoardCanvasHeight) / boardHeight * 100 },
  { id: 'mappe-stregoneria-tempeste', label: 'Mappe, stregoneria e tempeste', note: '', top: latestBoardCanvasHeight / boardHeight * 100, height: (currentBoardCanvasHeight - latestBoardCanvasHeight) / boardHeight * 100 },
  { id: 'caria-stelle-spiriti', label: 'Caria, stelle e spiriti', note: '', top: currentBoardCanvasHeight / boardHeight * 100, height: (previousLiveBoardCanvasHeight - currentBoardCanvasHeight) / boardHeight * 100 },
  { id: 'festival-radahn', label: 'Festival di Radahn', note: '', top: previousLiveBoardCanvasHeight / boardHeight * 100, height: (boardHeight - previousLiveBoardCanvasHeight) / boardHeight * 100 },
]

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function ClassicBoard({
  activeConceptId,
  onOpenConcept,
  onCloseConcept,
  query,
  setQuery,
}: ConceptBoardProps) {
  const [zoom, setZoom] = useState(1)
  const [initialPositions] = useState(getInitialBoardPositions)
  const [positions, setPositions] = usePersistentState(
    'elden-rhapsody:board-positions-v21',
    initialPositions,
  )
  const [draggingId, setDraggingId] = useState<string>()
  const dragOffsetRef = useRef<BoardPosition | null>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const activeConcept = concepts.find((concept) => concept.id === activeConceptId)
  const keyword = normalizeKeyword(query.trim())
  const excerpts = new Map<string, string>()
  if (keyword) {
    for (const concept of concepts) {
      const excerpt = conceptExcerpt(concept, keyword)
      if (excerpt) excerpts.set(concept.id, excerpt)
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (activeConcept && !dialog.open) dialog.showModal()
    if (!activeConcept && dialog.open) dialog.close()
  }, [activeConcept])

  useEffect(() => {
    if (!activeConcept) return
    document.body.classList.add('modal-open')
    return () => document.body.classList.remove('modal-open')
  }, [activeConcept])

  const visibleConcepts = orderedConcepts
  const visibleConnections = connections
  const unreadConcepts = visibleConcepts.filter(
    (concept) => concept.liveReadStatus === 'da-leggere',
  )
  const visibleCategories = categoryOrder
    .map((name) => ({
      name,
      count: visibleConcepts.filter((concept) => concept.category === name).length,
    }))
    .filter((item) => item.count > 0)

  const moveConcept = (conceptId: string, clientX: number, clientY: number) => {
    const board = boardRef.current
    if (!board) return

    const rect = board.getBoundingClientRect()
    const nextPosition = {
      x: clamp(
        ((clientX - rect.left) / rect.width) * 100,
        boardPositionBounds.minX,
        boardPositionBounds.maxX,
      ),
      y: clamp(
        ((clientY - rect.top) / rect.height) * 100,
        boardPositionBounds.minY,
        boardPositionBounds.maxY,
      ),
    }

    setPositions((current) => ({ ...current, [conceptId]: nextPosition }))
  }

  const handlePointerDown = (
    event: PointerEvent<HTMLButtonElement>,
    conceptId: string,
  ) => {
    const card = event.currentTarget.closest<HTMLElement>('.concept-card')
    if (!card) return

    const cardRect = card.getBoundingClientRect()
    dragOffsetRef.current = {
      x: event.clientX - (cardRect.left + cardRect.width / 2),
      y: event.clientY - (cardRect.top + cardRect.height / 2),
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setDraggingId(conceptId)
  }

  const handlePointerMove = (
    event: PointerEvent<HTMLButtonElement>,
    conceptId: string,
  ) => {
    const dragOffset = dragOffsetRef.current
    if (draggingId !== conceptId || !dragOffset) return
    moveConcept(
      conceptId,
      event.clientX - dragOffset.x,
      event.clientY - dragOffset.y,
    )
  }

  const stopDragging = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragOffsetRef.current = null
    setDraggingId(undefined)
  }

  const handleMoveKey = (
    event: KeyboardEvent<HTMLButtonElement>,
    conceptId: string,
  ) => {
    const deltas: Record<string, BoardPosition> = {
      ArrowUp: { x: 0, y: -2 },
      ArrowDown: { x: 0, y: 2 },
      ArrowLeft: { x: -2, y: 0 },
      ArrowRight: { x: 2, y: 0 },
    }
    const delta = deltas[event.key]
    if (!delta) return

    event.preventDefault()
    setPositions((current) => {
      const previous = current[conceptId] || defaultPositions[conceptId]
      return {
        ...current,
        [conceptId]: {
          x: clamp(
            previous.x + delta.x,
            boardPositionBounds.minX,
            boardPositionBounds.maxX,
          ),
          y: clamp(
            previous.y + delta.y,
            boardPositionBounds.minY,
            boardPositionBounds.maxY,
          ),
        },
      }
    })
  }

  const resetLayout = () => {
    setPositions(defaultPositions)
    setZoom(1)
  }

  const changeZoom = (delta: number) => {
    setZoom((current) =>
      Number(clamp(current + delta, zoomMin, zoomMax).toFixed(1)),
    )
  }

  return (
    <section className="page page--board" aria-labelledby="board-title">
      <header className="page-heading board-heading">
        <div>
          <p className="overline">Archivio degli indizi</p>
          <h1 id="board-title">Lavagna completa</h1>
        </div>
        <aside
          className={`spoiler-note board-live-note${
            unreadConcepts.length > 0 ? ' has-unread' : ''
          }`}
          aria-label="Stato contenuti per la prossima live"
        >
          <span className="status-dot" aria-hidden="true" />
          <div>
            <strong>
              {unreadConcepts.length > 0
                ? `${unreadConcepts.length} novità da leggere`
                : 'Tutto già letto'}
            </strong>
            <span>
              {visibleConcepts.length} appunti · {visibleConnections.length} fili
            </span>
            {unreadConcepts[0] && (
              <button
                type="button"
                onClick={() => onOpenConcept(unreadConcepts[0].id)}
              >
                <BookOpen aria-hidden="true" />
                Apri la prima novità
              </button>
            )}
          </div>
        </aside>
      </header>


      <div className="board-toolbar board-toolbar--focused" aria-label="Strumenti della lavagna">
        <div className="board-origin-note">
          <span className="board-origin-note__mark" aria-hidden="true" />
          <span>
            <strong>Da qui inizia il gioco</strong>
          </span>
        </div>

        <div className="zoom-controls" role="group" aria-label="Zoom della lavagna">
          <button
            type="button"
            aria-label="Riduci zoom"
            disabled={zoom <= zoomMin}
            onClick={() => changeZoom(-zoomStep)}
          >
            <Minus aria-hidden="true" />
          </button>
          <output aria-live="polite" aria-label={`Zoom ${Math.round(zoom * 100)}%`}>
            {Math.round(zoom * 100)}%
          </output>
          <button
            type="button"
            aria-label="Aumenta zoom"
            disabled={zoom >= zoomMax}
            onClick={() => changeZoom(zoomStep)}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>

        <button className="icon-text-button" type="button" onClick={resetLayout}>
          <RotateCcw aria-hidden="true" />
          Reimposta vista
        </button>
      </div>

      <div className="classic-keyword-search">
        <label className="dossier-search"><Search aria-hidden="true" /><span className="sr-only">Cerca nell’archivio</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Cerca una parola chiave" /></label>
        {keyword && <>
          <p role="status">{excerpts.size ? `${excerpts.size} ${excerpts.size === 1 ? 'appunto trovato' : 'appunti trovati'}` : 'Nessun appunto trovato. Prova un’altra parola.'}</p>
          <a className="keyword-switch" href="#/questbook">Cerca nel Questbook <ArrowRight aria-hidden="true" /></a>
          {excerpts.size > 0 && <ul className="classic-keyword-results" aria-label="Appunti trovati">{concepts.filter(concept => excerpts.has(concept.id)).map(concept => (
            <li key={concept.id}><button type="button" onClick={() => onOpenConcept(concept.id)}>
              <strong>{concept.name}</strong><span><KeywordText text={excerpts.get(concept.id)!} keyword={keyword} /></span>
            </button></li>
          ))}</ul>}
        </>}
      </div>

      <section className="board-legend" aria-labelledby="board-legend-title">
        <div>
          <p className="overline">Chiave di lettura</p>
          <h2 id="board-legend-title">Legenda della lavagna</h2>
        </div>
        <div className="board-legend__groups">
          <div className="legend-items" aria-label="Categorie presenti">
            {visibleCategories.map((item) => (
              <span key={item.name}>
                <i
                  className={`category-mark category-mark--${categoryClassNames[item.name]}`}
                  aria-hidden="true"
                />
                {item.name}
                <small>{item.count}</small>
              </span>
            ))}
          </div>
          <div className="legend-items legend-items--threads" aria-label="Tipi di collegamento">
            <span>
              <i className="thread-sample" aria-hidden="true" />
              Traccia osservata
            </span>
            <span>
              <i className="thread-sample is-hypothesis" aria-hidden="true" />
              Ipotesi
            </span>
          </div>
          <div className="legend-items legend-items--live" aria-label="Stato di lettura in live">
            <span>
              <i className="live-status-mark live-status-mark--read" aria-hidden="true" />
              Già letto
            </span>
            <span>
              <i className="live-status-mark live-status-mark--unread" aria-hidden="true" />
              Da leggere
              <small>{unreadConcepts.length}</small>
            </span>
          </div>
        </div>
      </section>

      <div
        className={draggingId ? 'concept-board is-dragging' : 'concept-board'}
        aria-label="Mappa concettuale degli indizi"
        style={{ '--board-height': `${boardHeight}px` } as React.CSSProperties}
      >
        <div
          ref={boardRef}
          className="board-canvas"
          style={
            {
              '--board-zoom': zoom,
              '--board-mobile-gap': `${Math.max(
                48,
                Math.round(80 + (zoom - 1) * 400),
              )}px`,
            } as React.CSSProperties
          }
        >
          <div className="board-stamp" aria-hidden="true">
            DA QUI INIZIA IL GIOCO
          </div>

          <div className="board-zones" aria-hidden="true">
            {boardZones.map((zone, index) => (
              <div
                key={zone.id}
                className={`board-zone board-zone--${zone.id}`}
                style={{ top: `${zone.top}%`, height: `${zone.height}%` }}
              >
                <div className="board-zone__heading">
                  <small>{String(index + 1).padStart(2, '0')}</small>
                  <span>
                    <strong>{zone.label}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <svg className="thread-layer" aria-hidden="true">
            {visibleConnections.map((connection) => {
              const from = positions[connection.from] || defaultPositions[connection.from]
              const to = positions[connection.to] || defaultPositions[connection.to]
              const fromConcept = concepts.find((concept) => concept.id === connection.from)
              const toConcept = concepts.find((concept) => concept.id === connection.to)
              const isNewConnection = [fromConcept, toConcept].some(
                (concept) => concept?.liveReadStatus === 'da-leggere',
              )
              const isRelated =
                activeConceptId === connection.from || activeConceptId === connection.to

              return (
                <g
                  key={connection.id}
                  className={`${connection.kind === 'ipotesi' ? 'is-hypothesis' : ''}${
                    isRelated ? ' is-related' : ''
                  }${isNewConnection ? ' is-new' : ''}`}
                >
                  <line
                    className="thread-shadow"
                    x1={`${from.x}%`}
                    y1={`${from.y}%`}
                    x2={`${to.x}%`}
                    y2={`${to.y}%`}
                  />
                  <line
                    className="thread"
                    x1={`${from.x}%`}
                    y1={`${from.y}%`}
                    x2={`${to.x}%`}
                    y2={`${to.y}%`}
                  />
                </g>
              )
            })}
          </svg>

          {visibleConcepts.map((concept, index) => {
            const position = positions[concept.id] || defaultPositions[concept.id]
            const relatedToActive = activeConceptId
              ? connections.some(
                  (connection) =>
                    (connection.from === activeConceptId && connection.to === concept.id) ||
                    (connection.to === activeConceptId && connection.from === concept.id),
                )
              : false
            const isDimmed = Boolean(
              activeConceptId && concept.id !== activeConceptId && !relatedToActive,
            )

            return (
              <article
                key={concept.id}
                className={`concept-card concept-card--${(index % 3) + 1}${
                  isDimmed ? ' is-dimmed' : ''
                }${draggingId === concept.id ? ' is-being-dragged' : ''}${
                  concept.liveReadStatus === 'da-leggere' ? ' is-unread' : ' is-read'
                }${excerpts.has(concept.id) ? ' is-keyword-result' : ''}`}
                style={{ left: `${position.x}%`, top: `${position.y}%` }}
              >
                <span className="push-pin" aria-hidden="true" />
                <button
                  className="drag-handle"
                  type="button"
                  aria-label={`Sposta ${concept.name}. Usa il trascinamento oppure i tasti freccia.`}
                  onPointerDown={(event) => handlePointerDown(event, concept.id)}
                  onPointerMove={(event) => handlePointerMove(event, concept.id)}
                  onPointerUp={stopDragging}
                  onPointerCancel={stopDragging}
                  onKeyDown={(event) => handleMoveKey(event, concept.id)}
                >
                  <Grip aria-hidden="true" />
                </button>
                <div
                  className={`live-read-badge live-read-badge--${concept.liveReadStatus}`}
                  aria-label={`Stato per la live: ${liveReadLabels[concept.liveReadStatus]}`}
                >
                  {concept.liveReadStatus === 'da-leggere' ? (
                    <BookOpen aria-hidden="true" />
                  ) : (
                    <Check aria-hidden="true" />
                  )}
                  {liveReadLabels[concept.liveReadStatus]}
                </div>
                <ConceptImage concept={concept} />
                <div className="concept-card__content">
                  <div className="concept-card__meta">
                    <span
                      className={`concept-category concept-category--${categoryClassNames[concept.category]}`}
                    >
                      {concept.category}
                    </span>
                    <span className={`state-badge state-badge--${concept.state}`}>
                      {concept.id === 'elden-ring'
                        ? 'Punto di partenza'
                        : stateLabels[concept.state]}
                    </span>
                    {concept.trainerInsight && <span className="trainer-insight-badge">Trainer</span>}
                  </div>
                  <h2>{concept.name}</h2>
                  <p>{concept.summary}</p>
                  <button
                    className="card-action"
                    type="button"
                    onClick={() => onOpenConcept(concept.id)}
                  >
                    Apri il fascicolo
                    <Expand aria-hidden="true" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <section className="relation-index" aria-labelledby="relations-title">
        <div>
          <p className="overline">Indice accessibile</p>
          <h2 id="relations-title">Relazioni annotate</h2>
        </div>
        <div className="relation-list">
          {visibleConnections.length === 0 && (
            <p className="relation-empty">
              Nessun filo ancora. La prima connessione apparirà quando la run offrirà
              un nuovo indizio.
            </p>
          )}
          {visibleConnections.map((connection) => {
            const from = concepts.find((concept) => concept.id === connection.from)
            const to = concepts.find((concept) => concept.id === connection.to)
            if (!from || !to) return null
            const isNewConnection =
              from.liveReadStatus === 'da-leggere' ||
              to.liveReadStatus === 'da-leggere'
            return (
              <button
                type="button"
                key={connection.id}
                className={isNewConnection ? 'is-new' : undefined}
                onClick={() => onOpenConcept(from.id)}
              >
                <span className={`relation-mark relation-mark--${connection.kind}`} />
                <span>
                  <strong>
                    {from.name} <ArrowRight aria-hidden="true" /> {to.name}
                  </strong>
                  <small>
                    {isNewConnection ? 'Nuovo · ' : ''}
                    {connection.label}
                  </small>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <ConceptDialog
        dialogRef={dialogRef}
        concept={activeConcept}
        onClose={onCloseConcept}
        onOpenConcept={onOpenConcept}
        keyword={keyword}
      />
    </section>
  )
}

interface ConceptDialogProps {
  dialogRef: React.RefObject<HTMLDialogElement>
  concept?: LoreConcept
  onClose: () => void
  onOpenConcept: (conceptId: string) => void
  keyword: string
}

function ConceptDialog({
  dialogRef,
  concept,
  onClose,
  onOpenConcept,
  keyword,
}: ConceptDialogProps) {
  const [photo, setPhoto] = useState<QuestImage>()

  useEffect(() => setPhoto(undefined), [concept?.id])

  if (!concept) {
    return <dialog ref={dialogRef} className="concept-dialog" onClose={onClose} />
  }

  const conceptConnections = connections.filter(
    (connection) => connection.from === concept.id || connection.to === concept.id,
  )

  return (
    <>
    <dialog
      ref={dialogRef}
      className="concept-dialog"
      aria-labelledby="concept-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className="dialog-sheet">
        <button
          className="dialog-close"
          type="button"
          aria-label="Chiudi il fascicolo"
          onClick={() => dialogRef.current?.close()}
        >
          <X aria-hidden="true" />
        </button>
        {isSafeContentUrl(concept.imageUrl) ? <button
          type="button"
          className="image-open-button dialog-image-open"
          aria-label={`Ingrandisci: ${concept.imageAlt || concept.name}`}
          onClick={() => setPhoto({
            imageUrl: concept.imageUrl!,
            imageAlt: concept.imageAlt || `Immagine collegata a ${concept.name}`,
            imagePosition: concept.imagePosition,
            caption: concept.name,
          })}
        ><ConceptImage concept={concept} large /><span className="image-open-button__icon"><Expand aria-hidden="true" /></span></button> : <ConceptImage concept={concept} large />}
        <div className="dialog-content">
          <div className="dialog-kicker">
            <span>{concept.eyebrow}</span>
            <span className={`live-read-badge live-read-badge--${concept.liveReadStatus}`}>
              {concept.liveReadStatus === 'da-leggere' ? (
                <BookOpen aria-hidden="true" />
              ) : (
                <Check aria-hidden="true" />
              )}
              {liveReadLabels[concept.liveReadStatus]}
            </span>
            <span className={`state-badge state-badge--${concept.state}`}>
              {stateLabels[concept.state]}
            </span>
            {concept.trainerInsight && <span className="trainer-insight-badge">Approfondimento di Trainer</span>}
          </div>
          <h2 id="concept-dialog-title"><KeywordText text={concept.name} keyword={keyword} /></h2>
          <p className="dialog-lede"><KeywordText text={concept.summary} keyword={keyword} /></p>
          <p><HighlightedText text={concept.body} keyword={keyword} highlights={concept.liveUpdateKind === 'aggiornata' ? concept.bodyHighlights : undefined} /></p>
          {concept.id === 'albero-genealogico-aureo' && <Genealogy />}

          {concept.textSections?.map((section) => {
            const isCurrentUpdate = concept.liveUpdateKind === 'aggiornata' && section.highlighted
            return (
            <section className={`concept-text-section${isCurrentUpdate ? ' is-highlighted' : ''}`} key={section.title}>
              {isCurrentUpdate && <span className="live-update-section-label">Aggiunto ora</span>}
              <h3><KeywordText text={section.title} keyword={keyword} /></h3>
              <p lang={section.language}><KeywordText text={section.text} keyword={keyword} /></p>
            </section>
            )
          })}

          {concept.externalLinks?.some((link) => isSafeContentUrl(link.url)) && (
            <section className="concept-external-links" aria-label="Risorse esterne">
              <h3>Risorse</h3>
              {concept.externalLinks
                .filter((link) => isSafeContentUrl(link.url))
                .map((link) => (
                  <a href={link.url} key={link.url} target="_blank" rel="noreferrer">
                    {link.label}
                    <ExternalLink aria-hidden="true" />
                  </a>
                ))}
            </section>
          )}

          {concept.gallery && concept.gallery.length > 0 && (
            <section className="concept-gallery" aria-label={`Immagini aggiuntive di ${concept.name}`}>
              {concept.gallery
                .filter((item) => isSafeContentUrl(item.imageUrl))
                .map((item) => (
                  <figure key={`${item.imageUrl}-${item.caption}`}>
                    <button type="button" className="image-open-button concept-gallery-open" aria-label={`Ingrandisci: ${item.caption || item.imageAlt}`} onClick={() => setPhoto(item)}>
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        width="720"
                        height="480"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                      <span className="image-open-button__icon"><Expand aria-hidden="true" /></span>
                    </button>
                    <figcaption><KeywordText text={item.caption} keyword={keyword} /></figcaption>
                  </figure>
                ))}
            </section>
          )}

          {(concept.evidence.length > 0 || concept.questions.length > 0) && (
            <div className="dialog-columns">
              <section>
                <h3>Elementi raccolti</h3>
                <ul>
                  {concept.evidence.map((item) => (
                    <li key={item}><KeywordText text={item} keyword={keyword} /></li>
                  ))}
                </ul>
              </section>
              <section>
                <h3>Domande aperte</h3>
                <ul>
                  {concept.questions.map((item) => (
                    <li key={item}><KeywordText text={item} keyword={keyword} /></li>
                  ))}
                </ul>
              </section>
            </div>
          )}

          <section className="dialog-relations" aria-labelledby="dialog-relations-title">
            <h3 id="dialog-relations-title">Fili collegati</h3>
            {conceptConnections.length === 0 && (
              <p className="dialog-relations__empty">
                Nessun collegamento: da qui inizia il gioco.
              </p>
            )}
            {conceptConnections.map((connection) => {
              const otherId =
                connection.from === concept.id ? connection.to : connection.from
              const other = concepts.find((item) => item.id === otherId)
              if (!other) return null
              return (
                <button
                  type="button"
                  key={connection.id}
                  onClick={() => onOpenConcept(other.id)}
                >
                  <span>
                    <strong>{other.name}</strong>
                    <small>
                      {connection.label} · {connection.note}
                    </small>
                  </span>
                  <ArrowRight aria-hidden="true" />
                </button>
              )
            })}
          </section>
        </div>
      </div>
    </dialog>
    {photo && <ImageLightbox image={photo} onClose={() => setPhoto(undefined)} />}
    </>
  )
}
