import { concepts } from './project'

export const boardGroups = [
  { id: 'ordine-spezzato', label: 'Ordine spezzato', conceptIds: ['elden-ring', 'regina-marika', 'notte-neri-coltelli', 'assassine-neri-coltelli', 'runa-della-morte', 'maliketh-lama-nera', 'albero-madre', 'godfrey', 'guerra-shattering', 'semidei', 'albero-genealogico-aureo', 'miquella', 'malenia-la-recisa', 'radahn', 'godrick-innestato', 'torri-divine'] },
  { id: 'senzaluce', label: 'Senzaluce', conceptIds: ['senzaluce', 'frenesia', 'shabriri', 'vyke', 'grazia', 'vergini-delle-dita', 'melina', 'hoarah-loux', 'goldmask', 'mangiasterco', 'varre'] },
  { id: 'primi-incontri', label: 'Sepolcride', conceptIds: ['mercante-kale', 'patches', 'yura', 'kenneth-haight', 'medaglione-dectus', 'mezzolupo', 'boc', 'roderika', 'galere-eterne'] },
  { id: 'stregoneria', label: 'Stregoneria', conceptIds: ['accademia-raya-lucaria', 'ritratti-raya-lucaria', 'maschere-scintipietra', 'corrente-primeva', 'cristalliani', 'azur', 'lusat', 'soldati-marionetta', 'scintipietra', 'sellen', 'rennala', 'ranni-principessa-lunare', 'loretta', 'seluvis', 'fantocci-seluvis', 'iji', 'radagon', 'principesse-cariane', 'cavalieri-cariani', 'guerra-civile-liurnia'] },
  { id: 'liurnia-lacustre', label: 'Liurnia e Maniero Cariano', conceptIds: ['liurnia-lacustre', 'torre-studio-cariana', 'ragno-mani', 'chiesa-dei-voti', 'miriel', 'cacciatore-globi-cinerei', 'hyetta', 'thops', 'rya', 'mercante-gamberi', 'incubi-di-red', 'albinauri'] },
  { id: 'castel-morne', label: 'Castel Morne', conceptIds: ['irina', 'castel-morne', 'edgar-castellano', 'progenie', 'progenie-leonina'] },
  { id: 'penisola-capitale-chiese', label: 'Penisola, capitale e chiese', conceptIds: ['chanting-winged-dames', 'leyndell', 'draghi-antichi', 'fortissax', 'statue-chiese-marika'] },
  { id: 'caelid', label: 'Caelid e Dracotumulo', conceptIds: ['caelid', 'dracotumulo', 'palude-aeonia', 'marcescenza', 'sellia', 'drago-di-magma', 'comandante-oneil', 'cavalieri-marcescenti', 'millicent', 'festival-radahn', 'jerren', 'alexander-vaso-guerriero'] },
  { id: 'terre-lontane', label: 'Terre lontane', conceptIds: ['eochaid', 'okina'] },
  { id: 'siofra-civilta-antiche', label: 'Fiumi e civiltà antiche', conceptIds: ['fiume-ainsel', 'abisso-tra-le-radici', 'audaci-gargoyle', 'soldato-draconico-nokstella', 'bestia-meteoritica', 'citta-eterna', 'seguaci-ancestrali', 'crogiolo-primordiale', 'lacrime-argento', 'compagnia-falco-caduto', 'tesoro-di-nokron', 'palazzo-mohgwyn'] },
  { id: 'tavola-rotonda', label: 'Tavola Rotonda', conceptIds: ['tavola-rotonda', 'diallos', 'corhyn', 'd-cacciatore', 'fia', 'gideon-ofnir', 'hewg', 'pugnale-rovinato'] },
  { id: 'fede-morte-sonno', label: 'Fede, morte e sonno', conceptIds: ['due-dita', 'volonta-superiore', 'divinita-esterne', 'ordine-aureo', 'spiriti', 'fiamma-della-rovina', 'profezia-leggidita', 'coloro-che-vivono-nella-morte', 'radici-mortali', 'morbo-mortale', 'marchio-centipede', 'santa-trina', 'farfalle', 'lord-del-sangue', 'gurranq', 'lord-della-morte'] },
  { id: 'grantempesta', label: 'Grantempesta', conceptIds: ['margit', 'rogier', 'antica-grantempesta', 'progenie-innestata', 'nepheli-loux', 'serosh'] },
  { id: 'altus', label: 'Altopiano di Altus', conceptIds: ['altus-indizi-aurei', 'dominula', 'apostolo-sacriderma', 'castellombroso', 'campione-di-onice'] },
  { id: 'farum-azula', label: 'Farum Azula', conceptIds: ['farum-azula-in-frantumi', 'pietra-funerea-drago-antico'] },
  { id: 'monte-gelmir', label: 'Monte Gelmir e Villa Vulcano', conceptIds: ['monte-gelmir', 'tanith', 'rykard', 'bernahl', 'nobile-sacriderma'] },
]

// Newly added concepts remain reachable even before receiving a curated group.
const assignedIds = new Set(boardGroups.flatMap(group => group.conceptIds))
const unassignedIds = concepts.filter(concept => !assignedIds.has(concept.id)).map(concept => concept.id)
if (unassignedIds.length) boardGroups.push({ id: 'altri-appunti', label: 'Altri appunti', conceptIds: unassignedIds })

export function groupForConcept(id: string) {
  return boardGroups.find(group => group.conceptIds.includes(id))
}

export const defaultBoardGroup = [...boardGroups].sort((a, b) =>
  concepts.filter(item => b.conceptIds.includes(item.id) && item.liveReadStatus === 'da-leggere').length -
  concepts.filter(item => a.conceptIds.includes(item.id) && item.liveReadStatus === 'da-leggere').length,
)[0]
