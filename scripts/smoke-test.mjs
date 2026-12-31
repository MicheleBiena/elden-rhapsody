import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const baseUrl = process.env.ELDEN_RHAPSODY_URL || 'http://localhost:4173/'
const executablePath =
  process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

const browser = await chromium.launch({ executablePath, headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })

async function assertBoardZonesSpanCanvas(targetPage) {
  const geometry = await targetPage.locator('.board-canvas').evaluate((canvas) => {
    const canvasRect = canvas.getBoundingClientRect()
    const zones = [...canvas.querySelectorAll('.board-zone')].map((zone) => {
      const rect = zone.getBoundingClientRect()
      const style = getComputedStyle(zone)
      return {
        leftInset: rect.left - canvasRect.left,
        rightInset: canvasRect.right - rect.right,
        widthRatio: rect.width / canvasRect.width,
        borderTopWidth: Number.parseFloat(style.borderTopWidth),
        borderTopStyle: style.borderTopStyle,
      }
    })

    return { zones }
  })

  for (const zone of geometry.zones) {
    assert.ok(zone.leftInset <= 14 && zone.rightInset <= 14, 'Il bordo della sezione non copre la lavagna')
    assert.ok(zone.widthRatio >= 0.97, 'La sezione occupa meno del 97% della larghezza utile')
    assert.ok(zone.borderTopWidth >= 5 && zone.borderTopStyle === 'solid', 'Il divisore di sezione non Ã¨ visibile')
  }
}

await page.goto(baseUrl, { waitUntil: 'domcontentloaded' })
await page.evaluate(() => localStorage.clear())
await page.reload({ waitUntil: 'domcontentloaded' })
await page.getByRole('button', { name: 'Lavagna completa', exact: true }).click()

assert.equal(await page.locator('.urgent-reminder').count(), 0)
assert.equal(new URL(page.url()).hash, '#/board')
assert.equal(await page.locator('h1').textContent(), 'Lavagna completa')
assert.equal(await page.locator('.concept-card').count(), 146)
assert.deepEqual(
  await page.locator('.concept-card h2').allTextContents(),
  [
    'Elden Ring',
    'Regina Marika l’Eterna',
    'Notte dei Neri Coltelli',
    'Assassine dei Neri Coltelli',
    'Runa della Morte',
    'Maliketh, la Lama Nera',
    'Radici mortali',
    'Albero Madre',
    'Godfrey',
    'Serosh',
    'Guerra dello Shattering',
    'Semidei',
    'Albero genealogico aureo',
    'Miquella',
    'Malenia la Recisa',
    'Radahn',
    'Godrick l’Innestato',
    'Torri Divine',
    'Dracotumulo',
    'I Senzaluce',
    'Frenesia',
    'Shabriri',
    'Vyke',
    'Grazia',
    'Vergini delle Dita',
    'Melina',
    'Hoarah Loux',
    'Goldmask',
    'Mangiasterco',
    'Varré',
    'Due Dita',
    'Volontà Superiore',
    'Divinità esterne',
    'Profezia della Leggidita',
    'Morbo mortale',
    'Marchio della Morte',
    'Kalé',
    'Patches',
    'Yura',
    'Kenneth Haight',
    'Medaglione di Dectus',
    'Blaidd il Mezzolupo',
    'Boc',
    'Roderika',
    'Galere Eterne',
    'Liurnia Lacustre',
    'Albinauri',
    'Torre di Studio Cariana',
    'Accademia di Raya Lucaria',
    'Ritratti di Raya Lucaria',
    'Maschere di scintipietra',
    'Cristalliani',
    'Azur',
    'Lusat',
    'Thops',
    'Zorayas',
    '“Incubi di Red”',
    'Scintipietra',
    'Strega Sellen',
    'Irina',
    'Hyetta',
    'Castel Morne',
    'Edgar il Castellano',
    'Progenie',
    'Progenie Leonina',
    'Caelid',
    'Palude di Aeonia',
    'Marcescenza',
    'Sellia, città della stregoneria',
    'Drago di Magma',
    'Comandante O’Neil',
    'Cavalieri Marcescenti',
    'Millicent',
    'Eochaid',
    'Okina',
    'Tavola Rotonda',
    'Diallos Hoslow',
    'Fratello Corhyn',
    'D, Cacciatore di Morti',
    'Fia',
    'Sir Gideon Ofnir l’Onnisciente',
    'Maestro Fabbro Hewg',
    'Ordine Aureo',
    'Spiriti',
    'Fiamma dei Giganti',
    'Coloro che vivono nella morte',
    'Santa Trina',
    'Mohg, Lord del Sangue',
    'Chanting Winged Dames',
    'Leyndell, capitale reale',
    'Draghi antichi e moderni',
    'Statue nelle chiese',
  'Crogiolo primordiale',
  'Farfalle',
  'Città Eterna',
  'Fiume Ainsel',
  'Soldato Draconico di Nokstella',
  'Astel e la bestia meteoritica',
  'Culto ancestrale',
    'Alexander, Vaso Guerriero',
    'Gurranq, bestia ecclesiastica',
    'L’antica Grantempesta',
    'Margit il Presagio',
    'Stregone Rogier',
    'Principesse cariane',
    'Cavalieri cariani',
    'Guerra civile di Liurnia',
    'Progenie innestata',
    'Nepheli Loux',
    'Miriel',
    'Chiesa dei Voti',
    'Cacciatore di Globi Cinerei',
    'Rennala',
    'Ranni, Principessa Lunare',
    'Radagon',
    'Mercante di gamberi',
    'Iji',
    'Soldati Marionetta',
    'Corrente Primeva',
    'Farum Azula in Frantumi',
    '“Ragno-Mani”',
    'Guardia Reale Loretta',
    'Seluvis',
    'Fantocci di Seluvis',
    'Festival di Radahn',
    'Jerren',
    'Pugnale Rovinato',
    'Signore della Morte',
    'Lacrime d’argento',
    'Compagnia del Falco Caduto',
    'Tesoro di Nokron',
    'Altus: oro e presagi',
    'Dominula, villaggio dei mulini',
    'Apostolo Sacriderma',
    'Monte Gelmir e Villa Vulcano',
    'Lady Tanith',
    'Pretore Rykard',
    'Bernahl il ribelle',
    'Castellombroso',
    'Abisso tra le Radici',
    'Audaci gargoyle',
    'Necrodrago Fortissax',
    'Nobile Sacriderma',
    'Palazzo di Mohgwyn',
    'Pietra funerea del drago antico',
    'Campione di onice',
  ],
)
assert.match(await page.locator('.board-origin-note').textContent(), /Da qui inizia il gioco/)
assert.equal(await page.locator('.board-zone').count(), 22)
assert.match(await page.locator('.board-zones').textContent(), /Ordine spezzato/)
assert.match(await page.locator('.board-zones').textContent(), /Chiamata dei Senzaluce/)
assert.match(await page.locator('.board-zones').textContent(), /Sepolcride/)
assert.match(await page.locator('.board-zones').textContent(), /Sapere delle stelle/)
assert.match(await page.locator('.board-zones').textContent(), /Castel Morne in rivolta/)
assert.match(await page.locator('.board-zones').textContent(), /Caelid e terre marcescenti/)
assert.match(await page.locator('.board-zones').textContent(), /Visitatori della Tavola Rotonda/)
assert.match(await page.locator('.board-zones').textContent(), /Fede, morte e sonno/)
assert.match(await page.locator('.board-zones').textContent(), /Penisola, capitale e chiese/)
assert.match(await page.locator('.board-zones').textContent(), /Sepolcride orientale/)
assert.match(await page.locator('.board-zones').textContent(), /Siofra e civiltà antiche/)
assert.match(await page.locator('.board-zones').textContent(), /Nuove piste in viaggio/)
assert.match(await page.locator('.board-zones').textContent(), /Liurnia, fuoco e antiche stirpi/)
assert.match(await page.locator('.board-zones').textContent(), /Liurnia in guerra e morte diffusa/)
assert.match(await page.locator('.board-zones').textContent(), /Ainsel e Nokstella/)
assert.match(await page.locator('.board-zones').textContent(), /Congiura e parentele/)
assert.match(await page.locator('.board-zones').textContent(), /Sangue e strade di Liurnia/)
assert.match(await page.locator('.board-zones').textContent(), /Nuovi studi di Raya Lucaria/)
assert.match(await page.locator('.board-zones').textContent(), /Mappe, stregoneria e tempeste/)
assert.match(await page.locator('.board-zones').textContent(), /Caria, stelle e spiriti/)
assert.match(await page.locator('.board-zones').textContent(), /Festival di Radahn/)
assert.deepEqual(await page.locator('.board-zone__heading small').allTextContents(), [
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
  '09',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '20',
  '21',
  '22',
])
await assertBoardZonesSpanCanvas(page)
assert.equal(await page.locator('.thread-layer g').count(), 279)
assert.equal(await page.locator('.thread-layer line').count(), 558)
assert.equal(await page.locator('.relation-list button').count(), 279)
assert.equal(await page.locator('.concept-image:not(.concept-image--placeholder)').count(), 142)
assert.equal(await page.locator('.concept-image--placeholder').count(), 4)
assert.deepEqual(
  await page.locator('.concept-card:has(.concept-image--placeholder) h2').allTextContents(),
  [
    'Albero genealogico aureo',
    'Volontà Superiore',
    'Profezia della Leggidita',
    'Principesse cariane',
  ],
)
await page.locator('.concept-card img').evaluateAll((images) => {
  images.forEach((image) => {
    image.loading = 'eager'
  })
})
await page.waitForFunction(() =>
  [...document.querySelectorAll('.concept-card img')].every((image) => image.complete),
)
await page.locator('.concept-card img').evaluateAll((images) =>
  Promise.all(images.map((image) => image.decode().catch(() => undefined))),
)
assert.deepEqual(
  await page.locator('.concept-card img').evaluateAll((images) =>
    images
      .filter((image) => image.naturalWidth === 0 && new URL(image.src).origin === location.origin)
      .map((image) => image.getAttribute('alt')),
  ),
  [],
)
assert.match(await page.locator('.board-legend').textContent(), /Evento\s*4/)
assert.match(await page.locator('.board-legend').textContent(), /Tema\s*31/)
assert.match(await page.locator('.board-legend').textContent(), /Personaggio\s*73/)
assert.match(await page.locator('.board-legend').textContent(), /Luogo\s*23/)
assert.equal(await page.locator('.concept-card.is-read').count(), 138)
assert.equal(await page.locator('.concept-card.is-unread').count(), 8)
assert.equal(
  await page
    .locator('.concept-card.is-read')
    .filter({ has: page.getByRole('heading', { name: 'Scintipietra', exact: true }) })
    .count(),
  1,
)
assert.equal(
  await page
    .locator('.concept-card.is-read')
    .filter({ has: page.getByRole('heading', { name: 'Fiume Ainsel', exact: true }) })
    .count(),
  1,
)
assert.match(
  (await page
    .locator('.concept-card.is-read')
    .filter({ has: page.getByRole('heading', { name: 'Fiume Ainsel', exact: true }) })
    .textContent()) || '',
  /formiche giganti/is,
)
assert.match(
  (await page
    .locator('.concept-card.is-read')
    .filter({ has: page.getByRole('heading', { name: 'Scintipietra', exact: true }) })
    .textContent()) || '',
  /ambra del cosmo/i,
)
assert.match(
  (await page
    .locator('.concept-card.is-read')
    .filter({ has: page.getByRole('heading', { name: 'Fia', exact: true }) })
    .textContent()) || '',
  /Godwyn.*Runa riparatoria/i,
)
assert.match(
  (await page.locator('.concept-card.is-read').filter({ hasText: 'Soldato Draconico' }).textContent()) || '',
  /quattro ali/i,
)
assert.match(
  (await page
    .locator('.concept-card.is-read')
    .filter({ has: page.getByRole('heading', { name: 'Astel e la bestia meteoritica', exact: true }) })
    .textContent()) || '',
  /cranio umano/i,
)
assert.match(
  (await page
    .locator('.concept-card.is-read')
    .filter({ has: page.getByRole('heading', { name: 'Ordine Aureo', exact: true }) })
    .textContent()) || '',
  /Goldmask.*male assoluto/i,
)
assert.match(
  (await page.locator('.concept-card.is-read').filter({ has: page.getByRole('heading', { name: 'Farfalle', exact: true }) }).textContent()) || '',
  /Trainer.*nascita perpetua.*marcescenza.*fuoco eterno/is,
)
assert.match(
  (await page.locator('.concept-card.is-read').filter({ has: page.getByRole('heading', { name: 'Maschere di scintipietra', exact: true }) }).textContent()) || '',
  /Haima.*conflitti/i,
)
assert.match(
  (await page.locator('.concept-card.is-read').filter({ has: page.getByRole('heading', { name: 'Cristalliani', exact: true }) }).textContent()) || '',
  /inorganici.*viventi/is,
)
assert.match(
  (await page.locator('.concept-card.is-read').filter({ has: page.getByRole('heading', { name: 'Farum Azula in Frantumi', exact: true }) }).textContent()) || '',
  /tornado.*draghi/is,
)
assert.match(
  (await page.locator('.concept-card.is-read').filter({ has: page.getByRole('heading', { name: 'Dracotumulo', exact: true }) }).textContent()) || '',
  /draghi.*marcescenza/is,
)
assert.equal(await page.locator('.concept-card.is-read').filter({ has: page.getByRole('heading', { name: 'Marcescenza', exact: true }) }).count(), 1)
assert.match(
  (await page.locator('.concept-card.is-read').filter({ has: page.getByRole('heading', { name: 'Drago di Magma', exact: true }) }).textContent()) || '',
  /eroi.*comunione draconica/is,
)
assert.match(await page.locator('.board-live-note').textContent(), /146 appunti.*279 fili/is)
assert.match(await page.locator('.board-legend').textContent(), /Da leggere\s*8/)

await page.getByRole('button', { name: 'Apri la prima novità' }).click()
await page.locator('.concept-dialog[open]').waitFor()
assert.equal(await page.locator('#concept-dialog-title').textContent(), 'Miquella')
assert.equal(await page.locator('.concept-text-section.is-highlighted').count(), 1)
await page.locator('.dialog-close').click()
await page.locator('.concept-card').filter({ has: page.getByRole('heading', { name: 'Regina Marika l’Eterna', exact: true }) }).locator('.card-action').click()
await page.locator('.concept-dialog[open]').waitFor()
assert.equal(await page.locator('#concept-dialog-title').textContent(), 'Regina Marika l’Eterna')
assert.match(await page.locator('.dialog-content').textContent(), /Già letto in live/i)
assert.match(await page.locator('.dialog-content').textContent(), /Tornate nell’Interregno/i)
assert.equal(await page.locator('.live-update-highlight').count(), 0)
assert.equal(await page.locator('.concept-text-section.is-highlighted').count(), 0)
await page.locator('.dialog-close').click()
await page.waitForURL(/#\/board$/)

await page
  .locator('.concept-card')
  .filter({ has: page.getByRole('heading', { name: 'Strega Sellen', exact: true }) })
  .locator('.card-action')
  .click()
await page.locator('.concept-dialog[open]').waitFor()
assert.equal(await page.locator('.concept-gallery figure').count(), 1)
assert.equal(await page.locator('.concept-gallery figcaption').textContent(), 'Piedi')
const sellenGalleryImage = page.locator('.concept-gallery img')
await sellenGalleryImage.waitFor()
await sellenGalleryImage.evaluate((image) => image.decode())
assert.ok(await sellenGalleryImage.evaluate((image) => image.naturalWidth > 0))
await page.getByRole('button', { name: 'Ingrandisci: Piedi', exact: true }).click()
await page.locator('.image-lightbox[open]').waitFor()
await page.keyboard.press('Escape')
await page.locator('.image-lightbox').waitFor({ state: 'detached' })
assert.equal(await page.locator('.concept-dialog[open]').count(), 1)
await page.locator('.dialog-close').click()
await page.waitForURL(/#\/board$/)

await page
  .locator('.concept-card')
  .filter({ has: page.getByRole('heading', { name: 'Chanting Winged Dames', exact: true }) })
  .locator('.card-action')
  .click()
await page.locator('.concept-dialog[open]').waitFor()
assert.equal(await page.locator('.live-update-highlight').count(), 0)
assert.deepEqual(await page.locator('.concept-text-section h3').allTextContents(), [
  'Canto in latino',
  'Traduzione italiana',
])
assert.equal(
  await page.getByRole('link', { name: /Ascolta il canto su YouTube/i }).getAttribute('href'),
  'https://www.youtube.com/watch?v=GnnvyQn9EPo',
)
await page.locator('.dialog-close').click()
await page.waitForURL(/#\/board$/)

const desktopCards = await page.locator('.concept-card').evaluateAll((cards) =>
  cards.map((card) => {
    const rect = card.getBoundingClientRect()
    return {
      name: card.querySelector('h2')?.textContent || 'Scheda senza nome',
      left: rect.left,
      right: rect.right,
      top: rect.top,
      bottom: rect.bottom,
    }
  }),
)
const desktopBoard = await page.locator('.concept-board').evaluate((board) => {
  const rect = board.getBoundingClientRect()
  return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }
})
for (const card of desktopCards) {
  assert.ok(
    card.left >= desktopBoard.left &&
      card.right <= desktopBoard.right &&
      card.top >= desktopBoard.top &&
      card.bottom <= desktopBoard.bottom,
    `La scheda “${card.name}” esce dai bordi della lavagna`,
  )
}
for (let first = 0; first < desktopCards.length; first += 1) {
  for (let second = first + 1; second < desktopCards.length; second += 1) {
    const a = desktopCards[first]
    const b = desktopCards[second]
    const overlaps =
      a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
    assert.equal(overlaps, false, `Le schede “${a.name}” e “${b.name}” si sovrappongono`)
  }
}

const draggedCard = page.locator('.concept-card').first()
const dragHandle = draggedCard.locator('.drag-handle')
await draggedCard.scrollIntoViewIfNeeded()
const cardBeforeDrag = await draggedCard.boundingBox()
const handleBeforeDrag = await dragHandle.boundingBox()
assert.ok(cardBeforeDrag && handleBeforeDrag, 'Scheda o maniglia di spostamento non misurabile')

const grabPoint = {
  x: handleBeforeDrag.x + handleBeforeDrag.width / 2,
  y: handleBeforeDrag.y + handleBeforeDrag.height / 2,
}
await page.mouse.move(grabPoint.x, grabPoint.y)
await page.mouse.down()
const cardAfterGrab = await draggedCard.boundingBox()
assert.ok(cardAfterGrab, 'Scheda non misurabile dopo la presa')
assert.ok(
  Math.abs(cardAfterGrab.x - cardBeforeDrag.x) < 1 &&
    Math.abs(cardAfterGrab.y - cardBeforeDrag.y) < 1,
  'La scheda salta verso il cursore appena si afferra la maniglia',
)

const dragDelta = { x: 64, y: 48 }
await page.mouse.move(grabPoint.x + dragDelta.x, grabPoint.y + dragDelta.y)
const cardAfterMove = await draggedCard.boundingBox()
const handleAfterMove = await dragHandle.boundingBox()
await page.mouse.up()
assert.ok(cardAfterMove && handleAfterMove, 'Scheda o maniglia non misurabile dopo lo spostamento')
assert.ok(
  Math.abs(cardAfterMove.x - cardBeforeDrag.x - dragDelta.x) < 2 &&
    Math.abs(cardAfterMove.y - cardBeforeDrag.y - dragDelta.y) < 2,
  `La scheda non segue il movimento mantenendo il punto di presa: ${JSON.stringify({ cardBeforeDrag, cardAfterMove, dragDelta })}`,
)
assert.ok(
  Math.abs(handleAfterMove.x + handleAfterMove.width / 2 - (grabPoint.x + dragDelta.x)) < 2 &&
    Math.abs(handleAfterMove.y + handleAfterMove.height / 2 - (grabPoint.y + dragDelta.y)) < 2,
  'La maniglia non resta sotto il cursore durante lo spostamento',
)
await page.getByRole('button', { name: 'Reimposta vista' }).click()

const zoomOutput = page.locator('.zoom-controls output')
const canvas = page.locator('.board-canvas')
const initialZoom = await canvas.evaluate((element) =>
  element.style.getPropertyValue('--board-zoom'),
)
assert.equal(await zoomOutput.textContent(), '100%')
await page.getByRole('button', { name: 'Aumenta zoom' }).click()
assert.equal(await zoomOutput.textContent(), '110%')
const zoomedValue = await canvas.evaluate((element) =>
  element.style.getPropertyValue('--board-zoom'),
)
assert.equal(initialZoom, '1')
assert.equal(zoomedValue, '1.1')
await page.waitForTimeout(250)

await dragHandle.scrollIntoViewIfNeeded()
const zoomedHandleBeforeDrag = await dragHandle.boundingBox()
assert.ok(zoomedHandleBeforeDrag, 'Maniglia non misurabile con zoom al 110%')
const zoomedGrabPoint = {
  x: zoomedHandleBeforeDrag.x + zoomedHandleBeforeDrag.width / 2,
  y: zoomedHandleBeforeDrag.y + zoomedHandleBeforeDrag.height / 2,
}
const zoomedDragDelta = { x: 36, y: 28 }
await page.mouse.move(zoomedGrabPoint.x, zoomedGrabPoint.y)
await page.mouse.down()
await page.mouse.move(
  zoomedGrabPoint.x + zoomedDragDelta.x,
  zoomedGrabPoint.y + zoomedDragDelta.y,
)
const zoomedHandleAfterMove = await dragHandle.boundingBox()
await page.mouse.up()
assert.ok(zoomedHandleAfterMove, 'Maniglia non misurabile dopo il trascinamento al 110%')
const zoomedHandleCenter = {
  x: zoomedHandleAfterMove.x + zoomedHandleAfterMove.width / 2,
  y: zoomedHandleAfterMove.y + zoomedHandleAfterMove.height / 2,
}
const zoomedPointerTarget = {
  x: zoomedGrabPoint.x + zoomedDragDelta.x,
  y: zoomedGrabPoint.y + zoomedDragDelta.y,
}
assert.ok(
  Math.abs(zoomedHandleCenter.x - zoomedPointerTarget.x) < 2 &&
    Math.abs(zoomedHandleCenter.y - zoomedPointerTarget.y) < 2,
  `La maniglia non resta sotto il cursore con la lavagna ingrandita: maniglia ${JSON.stringify(
    zoomedHandleCenter,
  )}, cursore ${JSON.stringify(zoomedPointerTarget)}`,
)
await page.getByRole('button', { name: 'Reimposta vista' }).click()
assert.equal(await zoomOutput.textContent(), '100%')

await page.locator('.concept-card').first().locator('.card-action').click()
await page.locator('.concept-dialog[open]').waitFor()
assert.match(new URL(page.url()).hash, /^#\/board\//)
await page.locator('.dialog-close').click()
await page.waitForURL(/#\/board$/)

await page.locator('a[href="#/build"]').click()
await page.waitForURL(/#\/build$/)

await page.getByRole('heading', { name: 'Build Lab', exact: true }).waitFor()
assert.equal(await page.locator('input[type="file"][accept*=".sl2"]').count(), 1)
assert.match(await page.locator('.build-privacy').textContent(), /dati restano in questo browser/i)
assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))

await page.locator('a[href="#/translations"]').click()
await page.waitForURL(/#\/translations$/)
await page.locator('.post-run-gate, .post-run-status').first().waitFor()
const postRunGate = page.getByRole('heading', { name: 'Una domanda per entrare' })
if ((await postRunGate.count()) > 0) {
  await postRunGate.waitFor()
  assert.equal(await page.getByText('Il segreto di Radagon (ITA)', { exact: true }).count(), 0)
  assert.equal(await page.getByRole('link', { name: /analisi originale/i }).count(), 0)
  assert.ok((await page.getByLabel(/Radagon è/i).count()) > 0)
  assert.equal(await page.locator('#archive-answer[maxlength]').count(), 0)
  assert.equal(await page.locator('#archive-answer[minlength]').count(), 0)
  await page.getByLabel(/Radagon è/i).fill('risposta sbagliata')
  await page.getByRole('button', { name: /Sblocca/i }).click()
  await page.getByRole('alert').waitFor()
  assert.equal(await page.getByText('Il segreto di Radagon (ITA)', { exact: true }).count(), 0)
  assert.match(
    (await page.locator('a[href="#/translations"]').getAttribute('aria-label')) || '',
    /solo dopo la conclusione della run/i,
  )
} else {
  await page.getByRole('button', { name: /^Radagon/ }).first().click()
  await page.waitForURL(/#\/board\/radagon$/)
  await page.locator('.concept-dialog[open]').waitFor()
}

// A 1920 px window at 150% browser zoom exposes roughly a 1280 px CSS viewport.
const zoomedDesktop = await browser.newPage({ viewport: { width: 1280, height: 720 } })
await zoomedDesktop.goto(`${baseUrl}#/board`, { waitUntil: 'domcontentloaded' })
await zoomedDesktop.getByRole('button', { name: 'Lavagna completa', exact: true }).click()
await assertBoardZonesSpanCanvas(zoomedDesktop)
assert.deepEqual(await zoomedDesktop.locator('.board-zone__heading small').allTextContents(), [
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
  '09',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '20',
  '21',
  '22',
])
await zoomedDesktop.close()

const migratedBoard = await browser.newPage({ viewport: { width: 1280, height: 720 } })
await migratedBoard.addInitScript(() => {
  localStorage.removeItem('elden-rhapsody:board-positions-v21')
  localStorage.removeItem('elden-rhapsody:board-positions-v20')
  localStorage.removeItem('elden-rhapsody:board-positions-v19')
  localStorage.removeItem('elden-rhapsody:board-positions-v18')
  localStorage.removeItem('elden-rhapsody:board-positions-v17')
  localStorage.removeItem('elden-rhapsody:board-positions-v16')
  localStorage.removeItem('elden-rhapsody:board-positions-v15')
  localStorage.removeItem('elden-rhapsody:board-positions-v10')
  localStorage.removeItem('elden-rhapsody:board-positions-v11')
  localStorage.removeItem('elden-rhapsody:board-positions-v12')
  localStorage.removeItem('elden-rhapsody:board-positions-v13')
  localStorage.removeItem('elden-rhapsody:board-positions-v14')
  localStorage.removeItem('elden-rhapsody:board-positions-v9')
  localStorage.removeItem('elden-rhapsody:board-positions-v8')
  localStorage.removeItem('elden-rhapsody:board-positions-v7')
  localStorage.setItem('elden-rhapsody:board-view', JSON.stringify('classic'))
  localStorage.setItem(
    'elden-rhapsody:board-positions-v5',
    JSON.stringify({ 'elden-ring': { x: 51, y: 52 } }),
  )
})
await migratedBoard.goto(`${baseUrl}#/board`, { waitUntil: 'domcontentloaded' })
const migratedPosition = await migratedBoard.locator('.concept-card').first().evaluate((card) => ({
  left: Number.parseFloat(card.style.left),
  top: Number.parseFloat(card.style.top),
}))
assert.equal(migratedPosition.left, 51)
assert.ok(Math.abs(migratedPosition.top - (52 * 8000 / 29000)) < 0.01)
await migratedBoard.waitForFunction(() => localStorage.getItem('elden-rhapsody:board-positions-v21'))
assert.equal(
  await migratedBoard.evaluate(() =>
    Object.keys(JSON.parse(localStorage.getItem('elden-rhapsody:board-positions-v21') || '{}')).length,
  ),
  146,
)
await migratedBoard.close()

const currentMigration = await browser.newPage({ viewport: { width: 1280, height: 720 } })
await currentMigration.addInitScript(() => {
  localStorage.removeItem('elden-rhapsody:board-positions-v21')
  localStorage.removeItem('elden-rhapsody:board-positions-v20')
  localStorage.removeItem('elden-rhapsody:board-positions-v19')
  localStorage.removeItem('elden-rhapsody:board-positions-v18')
  localStorage.removeItem('elden-rhapsody:board-positions-v17')
  localStorage.removeItem('elden-rhapsody:board-positions-v16')
  localStorage.removeItem('elden-rhapsody:board-positions-v15')
  localStorage.removeItem('elden-rhapsody:board-positions-v10')
  localStorage.removeItem('elden-rhapsody:board-positions-v11')
  localStorage.removeItem('elden-rhapsody:board-positions-v12')
  localStorage.removeItem('elden-rhapsody:board-positions-v14')
  localStorage.removeItem('elden-rhapsody:board-positions-v9')
  localStorage.setItem('elden-rhapsody:board-view', JSON.stringify('classic'))
  localStorage.setItem(
    'elden-rhapsody:board-positions-v13',
    JSON.stringify({ irina: { x: 42, y: 61 } }),
  )
})
await currentMigration.goto(`${baseUrl}#/board`, { waitUntil: 'domcontentloaded' })
const preservedPosition = await currentMigration.locator('.concept-card').filter({ has: currentMigration.getByRole('heading', { name: 'Irina', exact: true }) }).evaluate((card) => ({
  left: Number.parseFloat(card.style.left),
  top: Number.parseFloat(card.style.top),
}))
assert.equal(preservedPosition.left, 42)
assert.ok(Math.abs(preservedPosition.top - (61 * 15500 / 29000)) < 0.01)
assert.equal(
  await currentMigration.evaluate(() => localStorage.getItem('elden-rhapsody:board-positions-v13')),
  JSON.stringify({ irina: { x: 42, y: 61 } }),
)
await currentMigration.waitForFunction(() => localStorage.getItem('elden-rhapsody:board-positions-v21'))
await currentMigration.close()

const previousBoardMigration = await browser.newPage({ viewport: { width: 1280, height: 720 } })
await previousBoardMigration.addInitScript(() => {
  localStorage.removeItem('elden-rhapsody:board-positions-v21')
  localStorage.setItem('elden-rhapsody:board-view', JSON.stringify('classic'))
  localStorage.setItem(
    'elden-rhapsody:board-positions-v20',
    JSON.stringify({ iji: { x: 44, y: 92 } }),
  )
})
await previousBoardMigration.goto(`${baseUrl}#/board`, { waitUntil: 'domcontentloaded' })
const previousBoardPosition = await previousBoardMigration.locator('.concept-card').filter({ has: previousBoardMigration.getByRole('heading', { name: 'Iji', exact: true }) }).evaluate((card) => ({
  left: Number.parseFloat(card.style.left),
  top: Number.parseFloat(card.style.top),
}))
assert.equal(previousBoardPosition.left, 44)
assert.ok(Math.abs(previousBoardPosition.top - (92 * 27000 / 29000)) < 0.01)
assert.equal(
  await previousBoardMigration.evaluate(() => localStorage.getItem('elden-rhapsody:board-positions-v20')),
  JSON.stringify({ iji: { x: 44, y: 92 } }),
)
await previousBoardMigration.waitForFunction(() => localStorage.getItem('elden-rhapsody:board-positions-v21'))
await previousBoardMigration.close()

const mobile = await browser.newPage({ viewport: { width: 375, height: 812 } })
await mobile.goto(`${baseUrl}#/board`, { waitUntil: 'domcontentloaded' })
await mobile.getByRole('button', { name: 'Lavagna completa', exact: true }).click()
for (let step = 0; step < 4; step += 1) {
  await mobile.getByRole('button', { name: 'Aumenta zoom' }).click()
}
assert.equal(await mobile.locator('.zoom-controls output').textContent(), '140%')
const widths = await mobile.evaluate(() => ({
  viewport: window.innerWidth,
  document: document.documentElement.scrollWidth,
}))
assert.equal(widths.document, widths.viewport)

const mobileCards = await mobile.locator('.concept-card').evaluateAll((cards) =>
  cards.map((card) => {
    const rect = card.getBoundingClientRect()
    return { top: rect.top, bottom: rect.bottom }
  }),
)
for (let index = 1; index < mobileCards.length; index += 1) {
  assert.ok(
    mobileCards[index].top >= mobileCards[index - 1].bottom,
    `Le schede mobile ${index} e ${index + 1} si sovrappongono al 140%`,
  )
}

await mobile.close()
await page.evaluate(() => localStorage.clear())
await browser.close()

console.log(
  'Smoke test completato: board, trascinamento, legenda, zoom, Build Lab, archivio post-run e 375 px.',
)
