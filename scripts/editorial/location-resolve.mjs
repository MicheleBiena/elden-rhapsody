import { run, positionalArgs } from './shared.mjs'
import { cachePath, catalogs, itemKey, mergeInventory, readLocal, writeLocal } from './location-core.mjs'

run(() => {
  const args = positionalArgs(process.argv.slice(2), 'Uso: node scripts/editorial/location-resolve.mjs <place_name:ID> <nome non risolto> <categoria:ID>', 3)
  if (!args) return
  const [locationId, inputName, chosenKey] = args
  const file = cachePath(locationId), inventory = readLocal(file)
  if (!inventory) throw new Error('Inventario assente.')
  const matches = inventory.items.filter(item => !item.itemKey && item.inputName === inputName)
  if (matches.length !== 1) throw new Error('Specificare un nome non risolto presente una sola volta nell’inventario.')
  const row = catalogs().items.find(item => itemKey(item) === chosenKey)
  if (!row) throw new Error('ID oggetto non presente nel catalogo FMG.')
  const old = matches[0]
  const updated = { ...old, itemKey: chosenKey, association: 'explicit_review', candidates: old.candidates, verificationStatus: old.verificationStatus }
  inventory.items = mergeInventory({ items: inventory.items.filter(item => item !== old) }, [updated])
  writeLocal(file, inventory)
  console.log(`Associazione confermata: ${locationId}, ${inputName} → ${chosenKey}.`)
})
