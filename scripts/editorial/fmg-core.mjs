// Pure helpers: extracted FMG XML is local, fixtures can exercise this module.
export function decodeXml(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, entity) => {
    if (entity[0] === '#') return String.fromCodePoint(entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10))
    return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[entity.toLowerCase()]
  })
}
export function parseFmg(xml) {
  const entries = new Map(), duplicates = []
  const pattern = /<text\s+id="(-?\d+)"\s*(?:\/\s*>|>([\s\S]*?)<\/text\s*>)/g
  for (const match of xml.matchAll(pattern)) {
    const id = match[1], text = decodeXml(match[2] ?? '')
    if (entries.has(id)) duplicates.push(id)
    entries.set(id, text)
  }
  return { entries, duplicates }
}
export function usable(text) { return typeof text === 'string' && Boolean(text.trim()) && !['%null%', '[ERROR]', 'DLC dummy'].includes(text.trim()) }

// Archive precedence chooses the newest copy of a table, then DLC suffix layers
// override base on an actual nonempty ID collision. Provenance stays per value.
export function mergeTables(tables) {
  const sorted = [...tables].sort((a, b) => a.layer - b.layer || a.archiveRank - b.archiveRank || a.file.localeCompare(b.file))
  const records = new Map(), conflicts = []
  for (const table of sorted) for (const [id, text] of table.entries) {
    if (!usable(text)) continue
    const previous = records.get(id)
    const source = { archive: table.archive, table: table.file, layer: table.layer }
    if (previous && previous.text !== text) conflicts.push({ id, previous: previous.source, selected: source })
    records.set(id, { text, source })
  }
  return { records, conflicts }
}
