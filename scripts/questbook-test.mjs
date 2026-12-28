import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const baseUrl = process.env.ELDEN_RHAPSODY_URL || 'http://localhost:4173/'
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true })
let fixtureServer
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${baseUrl}#/questbook`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await page.getByRole('heading', { name: 'Questbook', exact: true }).count(), 1)
  assert.equal(await page.locator('a[href="#/questbook"].nav-tab').getAttribute('aria-current'), 'page')
  await page.getByRole('heading', { name: 'I offer you an accord', exact: true }).waitFor()
  assert.deepEqual(await page.locator('.quest-index-link').evaluateAll(links => links.map(link => link.dataset.questId)), [
    'melina', 'big-boys', 'varre', 'boc', 'alexander', 'sellen', 'blaidd', 'rogier', 'fia', 'roderika',
    'd', 'kenneth', 'gurranq', 'edgar-irina', 'nepheli', 'diallos', 'patches', 'yura', 'hyetta', 'thops', 'rya', 'ehi-cuggi', 'valchiria', 'terra-promessa', 'cogito-ergo-sum', 'maledire-il-mondo', 'recusants',
  ])
  assert.equal(await page.locator('.quest-index-link.is-aggiornata').count(), 1)
  assert.equal(await page.locator('.quest-index-link.is-nuova').count(), 0)
  assert.equal(await page.locator('.quest-index-update--aggiornata').count(), 1)
  assert.equal(await page.locator('.quest-index-update--nuova').count(), 0)
  assert.deepEqual(await page.locator('.quest-index-update--advice').evaluateAll(badges => badges.map(badge => ({
    id: badge.closest('.quest-index-link')?.dataset.questId,
    label: badge.textContent,
  }))), [
    { id: 'nepheli', label: 'CONSIGLI' },
    { id: 'diallos', label: 'CONSIGLI' },
    { id: 'hyetta', label: 'CONSIGLI' },
    { id: 'terra-promessa', label: 'CONSIGLI' },
    { id: 'cogito-ergo-sum', label: 'CONSIGLI' },
    { id: 'maledire-il-mondo', label: 'CONSIGLI' },
  ])
  assert.equal(await page.getByRole('searchbox', { name: 'Cerca una quest' }).isDisabled(), false)
  assert.match(await page.locator('.questbook-count').textContent(), /17 in corso/)
  assert.equal(await page.locator('.quest-next-step').count(), 0)
  assert.equal(await page.locator('.quest-status').textContent(), 'Terminata')
  assert.match(await page.locator('.quest-whereabouts').textContent(), /Leyndell.*Albero Madre/is)
  assert.match(await page.locator('.quest-history').textContent(), /Margit scompare in una luce dorata/)
  assert.match(await page.locator('.quest-history').textContent(), /si innesta la testa di un drago/)
  assert.match(await page.locator('.quest-history').textContent(), /Albero Madre controlla ogni cosa.*Ordine.*margini/is)
  assert.equal(await page.locator('.quest-lore-links a').count(), 8)
  assert.equal(await page.locator('.quest-gallery img').count(), 3)
  assert.equal(await page.locator('.quest-trainer-copy').count(), 0)
  assert.equal(await page.getByRole('button', { name: /Consiglio di Trainer/ }).count(), 0)
  const proportion = await page.locator('.quest-book').evaluate(book => {
    const index = book.querySelector('.quest-index').getBoundingClientRect()
    const detail = book.querySelector('.quest-page').getBoundingClientRect()
    return detail.width / index.width
  })
  assert.ok(proportion >= 1.9 && proportion <= 2.3)
  await page.locator('.quest-portrait img').evaluate(image => image.decode())
  for (const photo of await page.locator('.quest-gallery img').all()) {
    await photo.scrollIntoViewIfNeeded()
    await photo.evaluate(image => image.decode())
    assert.ok(await photo.evaluate(image => image.naturalWidth > 0))
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: 'artifacts/questbook-desktop.png', fullPage: true })

  await page.locator('[data-quest-id="big-boys"]').click()
  await page.getByRole('heading', { name: 'The Big Boys', exact: true }).waitFor()
  assert.match(await page.locator('.quest-history').textContent(), /Torre Divina di Sepolcride.*Runa Maggiore di Godrick/is)
  assert.match(await page.locator('.quest-history').textContent(), /Rennala affrontata.*biblioteca.*spiritica/is)
  assert.equal(await page.locator('.quest-lore-links a').count(), 6)
  assert.equal(await page.locator('.quest-target').count(), 5)
  assert.deepEqual(await page.locator('.quest-target h4').allTextContents(), [
    'Godrick l’Innestato', 'Generale Radahn', 'Pretore Rykard', 'Morgott, il Benedetto dalla Grazia', 'Rennala',
  ])
  assert.equal(await page.locator('.quest-target img').count(), 3, 'Only already-seen targets may reveal an image')
  for (const id of ['rykard', 'morgott']) {
    assert.equal(await page.locator(`[data-target-id="${id}"] .quest-target-image`).count(), 0, `${id} must remain visually undisclosed`)
  }
  assert.equal(await page.locator('.quest-target.is-defeated').count(), 1)
  assert.equal(await page.locator('[data-target-id="radahn"] .quest-target-toggle').getAttribute('aria-pressed'), 'false', 'Radahn must remain unmarked until Red chooses it')
  assert.equal(await page.locator('[data-target-id="godrick"]').getAttribute('class'), 'quest-target is-defeated')
  assert.match(await page.locator('[data-target-id="godrick"] img').evaluate(image => getComputedStyle(image).filter), /grayscale\(1\)/)
  const crossGeometry = await page.locator('[data-target-id="godrick"] .quest-target-cross').evaluate(cross => {
    const imageWidth = cross.parentElement.getBoundingClientRect().width
    const stroke = getComputedStyle(cross, '::before')
    return { imageWidth, strokeWidth: Number.parseFloat(stroke.width), strokeHeight: Number.parseFloat(stroke.height) }
  })
  assert.ok(crossGeometry.strokeWidth > crossGeometry.imageWidth, 'The red cross must overrun the useful image width')
  assert.ok(crossGeometry.strokeHeight >= 15, 'The red cross must use a thick stroke')
  assert.match(await page.locator('.quest-targets-heading').textContent(), /1 di 5 eliminati/)
  for (const image of await page.locator('.quest-target img').all()) {
    await image.scrollIntoViewIfNeeded()
    await image.evaluate(element => element.decode())
    assert.ok(await image.evaluate(element => element.naturalWidth > 0))
  }
  await page.getByRole('button', { name: 'Segna eliminato: Generale Radahn', exact: true }).click()
  assert.equal(await page.locator('.quest-target.is-defeated').count(), 2)
  assert.match(await page.locator('.quest-targets-heading').textContent(), /2 di 5 eliminati/)
  assert.equal(await page.getByRole('button', { name: 'Ripristina: Generale Radahn', exact: true }).getAttribute('aria-pressed'), 'true')
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('elden-rhapsody:questbook-big-boys-targets-v1')).radahn), true)
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'The Big Boys', exact: true }).waitFor()
  assert.equal(await page.locator('[data-target-id="radahn"].is-defeated').count(), 1, 'Target state must survive reloads')
  await page.getByRole('button', { name: 'Ripristina: Generale Radahn', exact: true }).click()
  assert.equal(await page.locator('.quest-target.is-defeated').count(), 1)
  await page.screenshot({ path: 'artifacts/questbook-big-boys.png', fullPage: true })

  await page.getByRole('searchbox').fill('varre')
  assert.equal(await page.locator('.quest-index-link').count(), 1)
  await page.locator('[data-quest-id="varre"]').click()
  await page.getByRole('heading', { name: 'La Maschera Bianca', exact: true }).waitFor()
  assert.match(await page.locator('.quest-whereabouts').textContent(), /Chiesa della Rosa.*Liurnia/i)
  assert.match(await page.locator('.quest-history').textContent(), /Godrick sconfitto/)
  assert.match(await page.locator('.quest-history').textContent(), /Udienza dalle Due Dita/)
  assert.match(await page.locator('.quest-history').textContent(), /scombussolate.*Disgregazione/is)
  assert.match(await page.locator('.quest-next-step').textContent(), /Medaglia del Cavaliere Purosangue.*udienza da Mohg/i)
  assert.equal(await page.locator('.quest-status').textContent(), 'In corso', 'Initial task completed does not conclude the whole quest')
  assert.equal(await page.locator('.quest-lore-links a').count(), 4)
  assert.equal(await page.locator('.quest-gallery img').count(), 2)
  assert.match(await page.locator('.quest-history').textContent(), /Tre invasioni.*sangue di vergine.*Dito Sanguinante.*udienza da Mohg/is)
  assert.equal(await page.locator('.quest-targets').count(), 0, 'The target tracker belongs only to The Big Boys')
  await page.locator('.quest-portrait img').evaluate(image => image.decode())
  await page.getByRole('searchbox').fill('')
  await page.locator('[data-quest-id="boc"]').click()
  await page.getByRole('heading', { name: 'Il vestito è un po’ antiquato…', exact: true }).waitFor()
  assert.match(await page.locator('.quest-whereabouts').textContent(), /Leyndell.*capitale/i)
  assert.equal(await page.locator('.quest-next-step').count(), 0, 'Boc has no known follow-up yet')
  assert.equal(await page.locator('.quest-history li').count(), 4)
  assert.match(await page.locator('.quest-history').textContent(), /ago e il filo.*consegniamo/s)
  await page.locator('.quest-portrait img').evaluate(image => image.decode())

  const newQuests = [
    { id: 'alexander', title: 'Amico Vaso', lastSeen: 'Lago di lava presso Forte Laiedd, Monte Gelmir', destination: 'Vette dei Giganti', step: /festival.*incrina.*resti.*vasi d’olio.*rafforzare.*lava/is, links: 3, image: true },
    { id: 'sellen', title: 'Maestra di stelle', lastSeen: 'Accademia di Raya Lucaria, Liurnia', destination: 'Non ancora nota', step: /fantoccio.*Seluvis.*Azur.*Lusat.*scintipietra primigenia.*Jerren.*seme di stelle/is, links: 5, image: true, status: 'Terminata' },
    { id: 'blaidd', title: 'Era delle Stelle', lastSeen: 'Altare della Luna, Liurnia', destination: 'Non ancora nota', step: /tesoro di Nokron.*sentiero oscuro.*statuetta.*Torre di Studio.*corpo.*Marchio.*Seluvis.*Ainsel.*Ombre funeste.*Nokstella.*sembianze di Blaidd.*Anello della Luna Nera.*bara.*Astel.*ascensore.*Anello della Luna Nera.*boss finale.*Blaidd.*Spadone reale/is, links: 19, image: true, gallery: 13, status: 'Terminata' },
    { id: 'rogier', title: 'Beata ignoranza', lastSeen: 'Tavola Rotonda', destination: 'Non ancora nota', step: /Grafopugnale Nero.*Principessa Lunare Ranni.*corpo abbandonato.*morte di Rogier.*fratello minore/is, links: 11, image: true, status: 'Terminata' },
    { id: 'fia', title: 'Con la morte in seno', lastSeen: 'Abisso tra le Radici, Trono del Principe della Morte', destination: 'Non ancora nota', step: /Grafopugnali.*Ramoscello sacrificale.*pugnale rovinato.*Fortissax.*gemello di D/is, links: 9, image: true, gallery: 1, status: 'Terminata' },
    { id: 'roderika', title: 'Crisalidi', lastSeen: 'Tavola Rotonda', destination: 'Non ancora nota', step: /Spirit Tuner/, links: 4, image: true, status: 'Terminata' },
    { id: 'd', title: 'La doppia faccia', lastSeen: 'Abisso tra le Radici, Trono del Principe della Morte', destination: 'Non ancora nota', step: /uccidiamo il marinaio.*pugnale.*Fia.*fratello minore.*Armatura gemella.*Gargoyle.*Fia.*la uccide/is, links: 9, image: true, status: 'Terminata' },
    { id: 'kenneth', title: 'Successione', lastSeen: 'Forte Haight', destination: 'Non ancora nota', step: /degno erede/, links: 1, image: true },
    { id: 'gurranq', title: 'Consumare la morte', lastSeen: 'Santuario Ferino, Dracotumulo', destination: 'Santuario Ferino', step: /occhio per trovare le radici mortali.*Sigillo artiglio.*piaga delle radici/is, links: 5, image: true },
    { id: 'edgar-irina', title: 'Insurrezione', lastSeen: 'Capanna del Vendicatore, Liurnia', destination: 'Non ancora nota', step: /Irina morta.*Edgar il Vendicatore.*Uva di Shabriri/is, links: 5, image: true, gallery: 2, status: 'Terminata' },
    { id: 'nepheli', title: 'Via col vento', lastSeen: 'Tavola Rotonda', destination: 'Non ancora nota', step: /Gideon.*padre adottivo.*pozione.*Seluvis.*massacro.*Re Falco/is, links: 7, image: true, gallery: 1 },
    { id: 'diallos', title: 'Vocazione', lastSeen: 'Villa Vulcano, Monte Gelmir', destination: 'Non ancora nota', step: /Lanya.*giuramento degli Hoslow.*ribelli.*vendicarla/is, links: 1, image: true },
    { id: 'patches', title: 'Con amici come questi', lastSeen: 'Villa Vulcano, Monte Gelmir', destination: 'Non ancora nota', step: /trappola di trasferimento.*pietre arcobaleno.*calcio.*Villa Vulcano/is, links: 1, image: true },
    { id: 'yura', title: 'Il cacciatore solitario', lastSeen: 'Seconda Chiesa di Marika, Altus', destination: 'Non ancora nota', step: /Nerijus.*Montecorvo.*Eleonora.*Seconda Chiesa/is, links: 1, image: true, status: 'Terminata' },
    { id: 'hyetta', title: 'Grant Us Eyes', lastSeen: 'Ponte della Città del Cancello, Liurnia Lacustre', destination: 'Non ancora nota', step: /bulbi oculari.*Rovine Purificate.*occhi umani.*disgusto/is, links: 5, image: true, gallery: 2 },
    { id: 'thops', title: 'Un maestro senza allievo', lastSeen: 'Accademia di Raya Lucaria', destination: 'Non ancora nota', step: /seconda chiave.*lacrime.*Barriera di Thops.*nuova Epitome/is, links: 4, image: true, gallery: 1, status: 'Terminata' },
    { id: 'rya', title: 'Family’s complicated', lastSeen: 'Villa Vulcano, oltre il Tempio di Eiglay', destination: 'Non ancora nota', step: /medaglione.*Mercante di gamberi.*Villa Vulcano.*Due vie verso Altus.*Amnio.*Tonico dell’oblio/is, links: 7, image: true, gallery: 1 },
    { id: 'ehi-cuggi', title: 'EHI CUGGI', lastSeen: 'Vasburgo, Liurnia Lacustre', destination: 'Non ancora nota', step: /Potentato.*assoluzione|assoluzione/is, links: 4, image: true },
    { id: 'valchiria', title: 'Valchiria', lastSeen: 'Dominula, villaggio dei mulini', destination: 'A nord, oltre l’Albero Madre', step: /Gowry.*uomini-insetto.*O’Neil.*ago d’oro puro.*divinità esterne.*Cimelio.*neonata.*confine.*evoc.*Dominula/is, links: 7, image: true, gallery: 2 },
    { id: 'terra-promessa', title: 'Terra Promessa', lastSeen: 'Grotta a ovest delle Rovine di Laskyar', destination: 'Albero Sacro di Miquella', step: /Albus.*Ensha.*Latenna.*Castel Sol.*Lobo/is, links: 4, image: true, gallery: 1 },
  ]
  const trainerAdviceByQuest = {
    nepheli: /dopo la capitale/i,
    diallos: /mani delicate/i,
    hyetta: /Consegnale l’occhio di Vyke/i,
    'terra-promessa': /dopo la capitale/i,
  }
  for (const quest of newQuests) {
    await page.locator(`[data-quest-id="${quest.id}"]`).click()
    await page.getByRole('heading', { name: quest.title, exact: true }).waitFor()
    assert.deepEqual(await page.locator('.quest-whereabouts dd strong').allTextContents(), [quest.lastSeen, quest.destination])
    assert.match(await page.locator('.quest-history').textContent(), quest.step)
    assert.equal(await page.locator('.quest-lore-links a').count(), quest.links)
    assert.equal(await page.locator('.quest-portrait img').count(), quest.image ? 1 : 0)
    if (quest.image) await page.locator('.quest-portrait img').evaluate(image => image.decode())
    if (quest.gallery) {
      assert.equal(await page.locator('.quest-gallery img').count(), quest.gallery)
      await page.locator('.quest-gallery img').evaluateAll(images => images.forEach(image => { image.loading = 'eager' }))
      await page.waitForFunction(count => [...document.querySelectorAll('.quest-gallery img')].length === count && [...document.querySelectorAll('.quest-gallery img')].every(image => image.complete), quest.gallery)
      await page.locator('.quest-gallery img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
      assert.deepEqual(await page.locator('.quest-gallery img').evaluateAll(images => images.filter(image => image.naturalWidth === 0).map(image => image.alt)), [])
    }
    assert.equal(await page.locator('.quest-status').textContent(), quest.status || 'In corso')
    if (['kenneth', 'nepheli'].includes(quest.id)) assert.match(await page.locator('.quest-next-step').textContent(), /Pista da verificare/)
    if (quest.id === 'sellen') assert.match(await page.locator('.quest-next-step').textContent(), /Rivisitare.*Azur e Lusat/i)
    if (['blaidd', 'rogier', 'roderika', 'edgar-irina', 'thops', 'yura'].includes(quest.id)) {
      assert.equal(await page.locator('.quest-next-step').count(), 0, 'No invented follow-up for an unknown destination')
    }
    if (trainerAdviceByQuest[quest.id]) {
      assert.equal(await page.locator('.quest-trainer-copy').count(), 0, 'Trainer advice starts hidden')
      const trainerButton = page.getByRole('button', { name: /Consiglio di Trainer/ })
      assert.equal(await trainerButton.getAttribute('aria-expanded'), 'false')
      assert.ok(await trainerButton.evaluate(button => button.getBoundingClientRect().height >= 44))
      await trainerButton.click()
      assert.match(await page.locator('.quest-trainer-copy').textContent(), trainerAdviceByQuest[quest.id])
      assert.equal(await page.getByRole('button', { name: /Nascondi consiglio/ }).getAttribute('aria-expanded'), 'true')
      await page.getByRole('button', { name: /Nascondi consiglio/ }).click()
      assert.equal(await page.locator('.quest-trainer-copy').count(), 0)
    }
    if (quest.id === 'd') assert.equal(await page.locator('.quest-next-step').count(), 0, 'Nessun prossimo passo inventato per D')
    if (quest.id === 'fia') assert.equal(await page.locator('.quest-next-step').count(), 0, 'La quest di Fia è conclusa')
    if (quest.id === 'gurranq') assert.match(await page.locator('.quest-next-step').textContent(), /radici mortali/)
    if (quest.id === 'hyetta') assert.match(await page.locator('.quest-next-step').textContent(), /dialogo.*ultima posizione/i)
    if (quest.id === 'ehi-cuggi') assert.match(await page.locator('.quest-next-step').textContent(), /mani.*Potentato|Potentato/i)
    if (quest.id === 'valchiria') assert.match(await page.locator('.quest-next-step').textContent(), /Ritrovare Millicent durante il viaggio/i)
    if (quest.id === 'edgar-irina') {
      assert.match(await page.locator('.quest-summary').textContent(), /Edgar perde il senno.*uccidiamo/is)
      assert.match(await page.locator('.quest-history').textContent(), /capanna.*corpi.*Uva di Shabriri/is)
    }
  }
  await page.locator('[data-quest-id="cogito-ergo-sum"]').click()
  await page.getByRole('heading', { name: 'Cogito ergo sum', exact: true }).waitFor()
  assert.match(await page.locator('.quest-whereabouts').textContent(), /Ponte crollato.*Altus/i)
  assert.match(await page.locator('.quest-history').textContent(), /Maschera.*capitale/i)
  assert.equal(await page.locator('.quest-next-step').count(), 0)
  assert.match(await page.locator('.quest-history').textContent(), /Corhyn.*dita/is)
  await page.getByRole('button', { name: /Consiglio di Trainer/ }).click()
  assert.match(await page.locator('.quest-trainer-copy').textContent(), /Dentro la Capitale/i)
  await page.locator('[data-quest-id="maledire-il-mondo"]').click()
  await page.getByRole('heading', { name: 'Maledire il mondo', exact: true }).waitFor()
  assert.match(await page.locator('.quest-history').textContent(), /Mangiasterco.*maledizione.*Roderika.*spiriti.*semenzaio/is)
  assert.match(await page.locator('.quest-next-step').textContent(), /fogne.*capitale/i)
  await page.getByRole('button', { name: /Consiglio di Trainer/ }).click()
  assert.match(await page.locator('.quest-trainer-copy').textContent(), /pozzi.*capitale/i)
  await page.locator('.quest-portrait img').evaluate(image => image.decode())
  await page.locator('[data-quest-id="recusants"]').click()
  await page.getByRole('heading', { name: 'Recusants', exact: true }).waitFor()
  assert.match(await page.locator('.quest-history').textContent(), /Tanith.*primo incarico.*galleria segreta.*spirito.*serpente/is)
  assert.match(await page.locator('.quest-next-step').textContent(), /Completare altri incarichi/i)
  await page.getByRole('button', { name: 'Chiuse', exact: true }).click()
  assert.equal(await page.locator('.quest-index-link').count(), 10)
  assert.equal(await page.locator('[data-quest-id="blaidd"]').count(), 1)
  assert.equal(await page.locator('[data-quest-id="rogier"]').count(), 1)
  assert.equal(await page.locator('[data-quest-id="roderika"]').count(), 1)
  assert.equal(await page.locator('[data-quest-id="edgar-irina"]').count(), 1)
  assert.equal(await page.locator('[data-quest-id="thops"]').count(), 1)
  assert.equal(await page.locator('[data-quest-id="ehi-cuggi"]').count(), 0, 'EHI CUGGI was absolved and reopened')
  await page.getByRole('button', { name: 'In corso', exact: true }).click()
  assert.equal(await page.locator('.quest-index-link').count(), 17)
  assert.equal(await page.locator('[data-quest-id="edgar-irina"]').count(), 0)
  await page.getByRole('button', { name: 'Chiuse', exact: true }).click()
  await page.locator('[data-quest-id="edgar-irina"]').click()
  await page.getByRole('heading', { name: 'Insurrezione', exact: true }).waitFor()
  await page.locator('.quest-gallery img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
  await page.getByRole('button', { name: 'Ingrandisci: Irina al nostro primo incontro' }).click()
  await page.locator('.quest-photo-dialog[open]').waitFor()
  await page.keyboard.press('Escape')
  await page.locator('.quest-photo-dialog').waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Tutte', exact: true }).click()
  await page.locator('[data-quest-id="sellen"]').click()
  await page.getByRole('heading', { name: 'Maestra di stelle', exact: true }).waitFor()
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: 'artifacts/questbook-sellen-desktop.png', fullPage: true })

  for (const [width, height] of [[320, 700], [375, 812], [812, 375], [768, 1024], [861, 768], [1024, 768], [1181, 820], [1280, 720]]) {
    await page.setViewportSize({ width, height })
    const outside = await page.locator('.nav-tab, .quest-bookmarks button, .quest-book').evaluateAll(elements => elements.filter(element => {
      const rect = element.getBoundingClientRect()
      return rect.left < -1 || rect.right > innerWidth + 1
    }).map(element => element.textContent))
    assert.deepEqual(outside, [], `Clipped navigation or journal at ${width}`)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(`${baseUrl}#/questbook`, { waitUntil: 'networkidle' })
  await page.locator('.quest-index').waitFor()
  assert.equal(await page.locator('.quest-index-link.is-aggiornata').count(), 1)
  assert.equal(await page.locator('.quest-index-link.is-nuova').count(), 0)
  assert.equal(await page.locator('.quest-index-update--advice').count(), 6)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.screenshot({ path: 'artifacts/questbook-updates-mobile.png', fullPage: true })
  await page.goto(`${baseUrl}#/questbook/big-boys`, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'The Big Boys', exact: true }).waitFor()
  await page.locator('.quest-target img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
  assert.equal(await page.locator('.quest-target-grid').evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length), 1)
  assert.ok(await page.locator('.quest-target-toggle').evaluateAll(buttons => buttons.every(button => button.getBoundingClientRect().height >= 44)))
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.screenshot({ path: 'artifacts/questbook-big-boys-mobile.png', fullPage: true })
  await page.goto(`${baseUrl}#/questbook/non-esiste`)
  await page.getByRole('heading', { name: 'Quest non trovata' }).waitFor()
  await page.getByRole('link', { name: 'Torna all’indice' }).click()
  await page.locator('.quest-index').waitFor()
  await page.locator('[data-quest-id="diallos"]').click()
  await page.getByRole('heading', { name: 'Vocazione', exact: true }).waitFor()
  await page.getByRole('link', { name: 'Indice delle quest', exact: true }).click()
  await page.locator('.quest-index').waitFor()
  await page.waitForFunction(() => document.activeElement.dataset.questId === 'diallos')
  await page.locator('[data-quest-id="melina"]').click()
  await page.getByRole('heading', { name: 'I offer you an accord', exact: true }).waitFor()
  await page.locator('a.nav-tab[href="#/build"]').click()
  await page.locator('.build-lab').waitFor()
  await page.locator('a.nav-tab[href="#/board"]').click()
  assert.equal(await page.getByRole('button', { name: '6 da leggere', exact: true }).isDisabled(), false)
  assert.deepEqual(errors, [])
  await page.close()

  // Technical fixtures exist only in this isolated browser response. The actual
  // quests.ts and production bundle retain only the user-provided quest entries.
  fixtureServer = await createServer({ server: { host: '127.0.0.1', port: 4187, strictPort: true }, logLevel: 'error' })
  await fixtureServer.listen()
  const emptyPage = await browser.newPage({ viewport: { width: 375, height: 812 } })
  emptyPage.on('pageerror', error => errors.push(error.message))
  await emptyPage.route('**/src/data/quests.ts*', route => route.fulfill({ contentType: 'application/javascript', body: 'export const quests = []' }))
  await emptyPage.goto('http://127.0.0.1:4187/#/questbook', { waitUntil: 'networkidle' })
  await emptyPage.getByRole('heading', { name: 'Il diario è ancora vuoto' }).waitFor()
  assert.equal(await emptyPage.locator('.quest-index-link').count(), 0)
  assert.equal(await emptyPage.locator('.quest-search input').isDisabled(), true)
  await emptyPage.goto('http://127.0.0.1:4187/#/questbook/non-esiste')
  await emptyPage.getByRole('heading', { name: 'Quest non trovata' }).waitFor()
  await emptyPage.getByRole('link', { name: 'Torna all’indice' }).click()
  await emptyPage.getByRole('heading', { name: 'Il diario è ancora vuoto' }).waitFor()
  await emptyPage.close()
  const fixturePage = await browser.newPage({ viewport: { width: 1440, height: 1080 }, reducedMotion: 'reduce' })
  fixturePage.on('pageerror', error => errors.push(error.message))
  const fixtures = [
    {
      id: 'test-a', title: 'Voce di prova A', npc: 'Personaggio di prova', region: 'Regione di prova', status: 'in-corso',
      summary: 'Test di impaginazione e navigazione. Questo contenuto non viene pubblicato.',
      portrait: { imageUrl: './elden-ring.webp', imageAlt: 'Immagine di prova', imagePosition: '50% 20%' },
      lastSeen: { location: 'Luogo già visitato', note: 'Posizione osservata durante il test.' },
      destination: { location: 'Destinazione indicata', note: 'Indicazione da tenere distinta dalla posizione attuale.' },
      steps: [{ title: 'Tappa di prova', text: 'Una tappa registrata nel diario.' }],
      nextStep: { text: 'Possibile azione da verificare.', hypothetical: true },
      gallery: [{ imageUrl: './elden-ring.webp', imageAlt: 'Seconda immagine di prova', caption: 'Didascalia di prova' }],
      linkedConceptIds: ['elden-ring'],
    },
    { id: 'test-b', title: 'Voce di prova B', npc: 'Altro personaggio', region: 'Città di prova', status: 'pista', summary: 'Test di una pista ancora incerta.', steps: [] },
    { id: 'test-c', title: 'Voce di prova C', npc: 'Personaggio concluso', region: 'Regione di prova', status: 'conclusa', summary: 'Test di una voce archiviata.', steps: [{ title: 'Tappa finale', text: 'Conclusione annotata.' }] },
  ]
  await fixturePage.route('**/src/data/quests.ts*', route => route.fulfill({ contentType: 'application/javascript', body: `export const quests = ${JSON.stringify(fixtures)}` }))
  await fixturePage.goto('http://127.0.0.1:4187/#/questbook', { waitUntil: 'networkidle' })
  assert.equal(await fixturePage.locator('.quest-index-link').count(), 3)
  await fixturePage.getByRole('button', { name: 'Chiuse', exact: true }).click()
  assert.equal(await fixturePage.locator('.quest-index-link').count(), 1)
  assert.equal(await fixturePage.locator('[data-quest-id="test-c"]').count(), 1)
  await fixturePage.getByRole('button', { name: 'Piste', exact: true }).click()
  assert.equal(await fixturePage.locator('.quest-index-link').count(), 1)
  await fixturePage.getByRole('button', { name: 'Tutte', exact: true }).click()
  await fixturePage.getByRole('searchbox').fill('citta')
  assert.equal(await fixturePage.locator('.quest-index-link').count(), 1, 'Accent-insensitive location search')
  await fixturePage.locator('.quest-index-link').click()
  await fixturePage.waitForURL(/#\/questbook\/test-b$/)
  await fixturePage.getByRole('heading', { name: 'Voce di prova B' }).waitFor()
  assert.match(await fixturePage.locator('.quest-whereabouts').textContent(), /Non ancora nota/)
  await fixturePage.getByRole('searchbox').fill('nessun-risultato')
  await fixturePage.getByRole('button', { name: 'Mostra tutte le quest' }).click()
  await fixturePage.locator('[data-quest-id="test-a"]').focus()
  await fixturePage.keyboard.press('Enter')
  await fixturePage.getByRole('heading', { name: 'Voce di prova A' }).waitFor()
  await fixturePage.waitForFunction(() => document.activeElement.id === 'quest-page-title')
  assert.match(await fixturePage.locator('.quest-next-step').textContent(), /Pista da verificare/)
  await fixturePage.locator('.quest-page img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
  await fixturePage.getByRole('button', { name: 'Ingrandisci: Didascalia di prova' }).click()
  await fixturePage.locator('.quest-photo-dialog[open]').waitFor()
  await fixturePage.keyboard.press('Escape')
  await fixturePage.locator('.quest-photo-dialog').waitFor({ state: 'detached' })
  assert.equal(await fixturePage.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Ingrandisci: Didascalia di prova')
  await fixturePage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await fixturePage.screenshot({ path: 'artifacts/questbook-fixture-desktop.png', fullPage: true })
  await fixturePage.getByRole('link', { name: 'Quest successiva', exact: true }).click()
  await fixturePage.getByRole('heading', { name: 'Voce di prova B' }).waitFor()
  await fixturePage.goBack()
  await fixturePage.getByRole('heading', { name: 'Voce di prova A' }).waitFor()
  await fixturePage.reload({ waitUntil: 'networkidle' })
  await fixturePage.getByRole('heading', { name: 'Voce di prova A' }).waitFor()
  await fixturePage.getByRole('link', { name: 'Elden Ring', exact: true }).click()
  await fixturePage.waitForURL(/#\/board\/elden-ring$/)
  await fixturePage.locator('a.nav-tab[href="#/questbook"]').click()
  await fixturePage.getByRole('heading', { name: 'Voce di prova A' }).waitFor()

  await fixturePage.setViewportSize({ width: 375, height: 812 })
  assert.equal(await fixturePage.locator('.quest-page').isVisible(), false)
  await fixturePage.locator('[data-quest-id="test-a"]').click()
  await fixturePage.getByRole('heading', { name: 'Voce di prova A' }).waitFor()
  assert.equal(await fixturePage.locator('.quest-index').isVisible(), false)
  await fixturePage.evaluate(() => { document.documentElement.style.fontSize = '24px' })
  assert.ok(await fixturePage.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Large text must reflow on mobile')
  await fixturePage.evaluate(() => { document.documentElement.style.fontSize = '' })
  await fixturePage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await fixturePage.screenshot({ path: 'artifacts/questbook-fixture-mobile.png', fullPage: true })
  await fixturePage.getByRole('link', { name: 'Indice delle quest', exact: true }).click()
  await fixturePage.locator('.quest-index').waitFor()
  await fixturePage.waitForFunction(() => document.activeElement.dataset.questId === 'test-a')
  assert.equal(await fixturePage.evaluate(() => document.activeElement.dataset.questId), 'test-a')
  await fixturePage.goto('http://127.0.0.1:4187/#/questbook/non-esiste')
  await fixturePage.getByRole('heading', { name: 'Quest non trovata' }).waitFor()
  assert.deepEqual(errors, [])
  console.log('Questbook passed: 17 active quests, 10 complete, one quest update, six Trainer hints, persistent Big Boys tracker, responsive navigation, filters, deep links, photos, mobile and large text.')
} finally {
  await browser.close()
  await fixtureServer?.close()
}
