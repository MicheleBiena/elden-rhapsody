// Solo i legami già documentati nella run. I rami separati non implicano altri legami.
export const genealogy = [
  { id: 'carian', title: 'Ramo cariano', partners: ['Rennala', 'Radagon'], relationship: 'genitori di', descendants: ['Ranni', 'Radahn', 'Rykard'], certainty: 'confermato' },
  { id: 'marriage', title: 'Secondo matrimonio', partners: ['Marika', 'Radagon'], relationship: 'unione confermata', descendants: [], certainty: 'confermato' },
  { id: 'golden', title: 'Stirpe aurea', partners: ['Godfrey'], relationship: 'discendenza lontana · passaggi ignoti', descendants: ['Godrick'], certainty: 'grado incerto' },
] as const

export const unplacedFamily = ['Godwyn', 'Malenia', 'Miquella', 'Morgott'] as const
