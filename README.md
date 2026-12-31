# Elden Rhapsody

Elden Rhapsody è il compagno di viaggio di una blind run italiana di *Elden Ring*.
Durante le live nomi, dialoghi, oggetti e ipotesi si accumulano in fretta; questo
sito serve a rimetterli in ordine senza anticipare ciò che il gioco non ha ancora
mostrato.

Non è una wiki e non prova a ricostruire il gioco a posteriori. Le informazioni non
ancora emerse nella run entrano soltanto quando l'autore ne autorizza esplicitamente
l'anticipazione.

[Apri Elden Rhapsody](https://michelebiena.github.io/elden-rhapsody/#/board)

## Cosa contiene

### Fascicoli

La sezione principale organizza gli appunti come una raccolta di dossier su una
lavagna di sughero. Personaggi, luoghi, eventi e temi hanno una scheda propria;
i fili mostrano i rapporti osservati e separano i fatti dalle ipotesi.
Le immagini principali e quelle nelle gallerie si possono aprire a pieno schermo
con un click; un secondo click o `Esc` riporta alla scheda.

Le note appena introdotte sono marcate come **Nuova**, quelle ampliate come
**Aggiornata**. In questo modo, prima di una live, si può leggere soltanto ciò che
è cambiato dall'episodio precedente. La **Lavagna completa** conserva anche la
vista d'insieme con tutte le schede e tutti i collegamenti.

**«Aggiunto ora» non è uno storico cumulativo.** Quando una scheda già aggiornata
riceve nuove informazioni, le evidenziazioni precedenti vengono sostituite e
restano marcati soltanto i passaggi dell’ultimo aggiornamento ancora da leggere.
Le schede nuove usano il badge **Nuova** e non evidenziano di nuovo ogni paragrafo.

Gli approfondimenti editoriali esterni alla live sono riconoscibili dal tag
**Approfondimento di Trainer**. Restano separati dalle osservazioni confermate e
non anticipano la soluzione del mistero proposto.

Il nuovo giro di lettura raccoglie le scoperte a Castellombroso, gli sviluppi di Villa Vulcano e i legami fra la Progenie e il Crogiolo. Le note mantengono una separazione netta:
identità, lore e ipotesi sulla lavagna;
azioni compiute, posizioni e prossimi passi nel Questbook. Quando un fatto è già
spiegato altrove, il testo rimanda alla scheda dedicata.

La revisione delle vecchie piste aggiorna anche Ranni e la Runa della Morte, le
principesse cariane, il ritorno delle anime, Mohg e le Dita Sanguinanti. Restano
aperte le domande che gli appunti della run non hanno ancora risolto.

### Questbook

Il Questbook è il diario della partita. Per ogni incarico registra soltanto i
passaggi effettivamente compiuti, l'ultima posizione nota del personaggio e una
destinazione quando il gioco ne ha indicata una. Le piste incerte rimangono
dichiaratamente tali.

La pagina **The Big Boys** raccoglie i portatori di Rune Maggiori conosciuti e
permette di depennare quelli sconfitti. Lo stato resta nel browser del visitatore.
Il diario segue le quest della run, inclusi gli incontri ad Altus. I **Consigli di Trainer** restano nascosti dietro un comando che avverte dello spoiler. La pagina **The Big Boys** non depenna Radahn automaticamente: lo
stato cambia soltanto con la scelta esplicita del lettore.

### Build Lab

Il Build Lab legge localmente un salvataggio PC `ER0000.sl2`, mostra i personaggi
presenti e ricostruisce statistiche, equipaggiamento, armi, armature, talismani,
magie, slot memoria e Rune Maggiori. I nomi arrivano dai testi italiani del
gioco, le munizioni sono escluse dalle armi e le miniature aiutano a riconoscere
subito equipaggiamento, stregonerie e incantesimi. Questa prima versione è esclusivamente di
consultazione: non scrive mai nel salvataggio. Il vecchio indirizzo `#/map` porta
alla nuova scheda senza cancellare eventuali pin conservati nel browser.

Il pulsante informativo accanto a ogni oggetto apre una scheda con miniatura grande
e descrizione ufficiale italiana. Il catalogo delle descrizioni è caricato soltanto
alla prima apertura, così non appesantisce l'accesso iniziale alla pagina.

L'equipaggiamento può essere modificato in una bozza temporanea trascinando armi,
armature e talismani dall'inventario, oppure selezionandoli e scegliendo uno slot.
Ogni oggetto è accettato soltanto negli slot compatibili e sostituisce quello già
presente. Il comando di ripristino ricarica il loadout letto dal save; anche questa
funzione resta interamente in memoria e non scrive mai sul file `.sl2`.
L'equipaggiamento è disposto in quadrati attorno alla sagoma del personaggio, mentre
le magie usano una griglia compatta di icone generata dal totale degli slot memoria.
Ogni quadrato occupato conserva il pulsante `i` per aprire immagine e descrizione;
gli oggetti possono essere spostati tra slot compatibili o rimossi dalla bozza.
Equipaggiare o rimuovere la Luna di Nokstella aggiorna subito anche i due slot bonus.
Le Rune Maggiori attivate possono essere scelte da una griglia di simboli quadrati;
ogni runa ha una scheda con immagine grande, effetto e descrizione narrativa.
Salvataggio, personaggio
selezionato e modifiche della build restano in memoria passando tra le schede del sito,
ma vengono dimenticati ricaricando la pagina.

L’analisi della bozza controlla i requisiti di armi e magie, calcola peso corrente,
carico massimo e classe di rotolata includendo i bonus permanenti degli oggetti
equipaggiati. Le armi ricevono inoltre una valutazione colorata — accompagnata sempre
da un’etichetta testuale — della consonanza tra scaling e attributi attuali. Questa
valutazione è orientativa e non sostituisce un calcolo completo del danno finale.

Il controllo dei requisiti include i bonus agli attributi dei sigilli di Radagon
e Marika, dei cimeli del Flagello celeste, della portatrice di protesi,
dell’astrologa e delle Due Dita, oltre alla Protesi di Millicent. Una compatibilità
ottenuta con questi talismani è indicata esplicitamente. La Runa maggiore di Godrick
è invece trattata come condizionale: il suo +5 viene mostrato come sufficiente solo
se la runa selezionata viene attivata con un Arco runico; quando il bonus non risulta
attivo nel save, l’interfaccia avverte che arma o magia tornerebbe inutilizzabile.

Il comando **Valutazione esaustiva** apre, soltanto quando serve, un riepilogo di
punti forti, criticità e attributi da far crescere. I target usano le soglie del
prospetto dei soft cap fornito per la run e danno priorità ai requisiti mancanti;
subito sotto viene calcolato il costo cumulativo di ogni livello necessario e la
quota ancora da farmare, sottraendo le rune già possedute. Il costo per passare dal
livello `L` a `L + 1` segue la formula di gioco documentata dalla comunità:
`floor((max(0, (L - 11) × 0,02) + 0,1) × (L + 81)² + 1)`.

L’inventario offre un filtro generale per categoria e filtri contestuali più brevi:
tipi principali per armi, parti del corpo per armature, stregonerie/incantesimi e
alcune famiglie riconoscibili per le magie. Le opzioni senza risultati non vengono
mostrate, così la lista dei filtri non diventa più grande dell’inventario utile.

### Analisi

La raccolta dedicata alle traduzioni e agli articoli di approfondimento resta
sigillata fino alla conclusione della blind run. È una scelta editoriale: le
analisi sono preziose, ma appartengono al dopo.

## Come vengono trattati gli appunti

Ogni aggiornamento distingue tre livelli:

1. ciò che è stato visto o letto in gioco;
2. le deduzioni nate collegando più indizi;
3. le domande ancora senza risposta.

Le azioni compiute finiscono nel Questbook; identità, descrizioni e relazioni
restano nei Fascicoli. Questa separazione evita che la lavagna diventi un secondo
diario e rende più facile tornare su un mistero dopo molte ore di gioco.

I collegamenti forniti da Trainer sono informazioni da rivelare durante la run e
vanno riportati come tali. Restano teorie soltanto quelli che Trainer o i giocatori
presentano esplicitamente come ipotesi; non aggiungere cautele automatiche.

## Dati locali

Elden Rhapsody è un sito statico e non richiede un account. Posizioni delle
schede, pagina aperta nel Questbook, obiettivi depennati e vecchi pin cartografici
vengono salvati nel `localStorage` del singolo browser. Non vengono inviati a un
server e non si sincronizzano fra dispositivi. Anche il file `.sl2` scelto nel
Build Lab viene elaborato soltanto in memoria: non viene caricato, copiato o
conservato dal sito e sparisce ricaricando la pagina.

## Sviluppo locale

Il progetto usa React, TypeScript e Vite.

```bash
npm install
npm run dev
```

### Lookup editoriale locale

I due comandi leggono i dati esistenti in memoria, senza server, rete o modifiche ai cataloghi. Accettano più ricerche, ciascuna fra virgolette se contiene spazi:

Su PowerShell in questo ambiente usare `npm.cmd`: il wrapper `npm.ps1` può intercettare opzioni come `--limit` e `--json` invece di inoltrarle. Negli altri ambienti si può usare `npm` al posto di `npm.cmd`.

```bash
npm.cmd run editorial:lookup -- "Millicent" "Gowry" "Caelid" --limit 3
npm.cmd run editorial:lookup -- "valchiria" --full
npm.cmd run editorial:lookup -- "valchiria" --full --author --json
npm.cmd run editorial:item -- "Velo coprente" "Protesi della valchiria" --full
npm.cmd run editorial:item -- "Bloodhound's Fang" --limit 3
npm.cmd run editorial:item -- 6010 --category talismans --json
npm.cmd run test:editorial
```

Entrambi supportano `--limit` (da 1 a 50 risultati per ricerca, predefinito 8), `--full`, `--json` e `--help`. Con `npm.cmd run --silent` il JSON non è preceduto dall'intestazione di npm. I risultati indicano totale, ambiguità e troncamento; nessuna corrispondenza produce una lista vuota. Argomenti o categorie non validi terminano con errore.

Il lookup dei fascicoli cerca anche nelle quest e restituisce collegamenti, immagini e fonte. I consigli di Trainer sono esclusi dalla ricerca e dai risultati predefiniti; `--full --author` li include solo come `authorOnly` nei dettagli delle quest. L'archivio post-run resta escluso.

Il lookup oggetti accetta le categorie `weapons`, `armor`, `talismans`, `spells`, `goods` e, con i cataloghi locali, `magic`, `ashes_of_war`, `arts`. Senza `--category` ricerca in tutte. Se il catalogo FMG locale è disponibile usa i nomi ufficiali italiani e inglesi e i testi associati; `--lang it|en|both` seleziona le descrizioni dettagliate (`it` predefinito). Le varianti delle armi possono produrre più risultati. L'ID base segue la normalizzazione del Build Lab; `fmgId` e `buildLabId` restano distinti e quest'ultimo esiste solo per corrispondenze esatte di categoria e ID.

Senza catalogo FMG il comando torna ai dati del Build Lab: nome prevalentemente italiano senza lingua certa per ogni voce, descrizioni limitate e nessun dizionario inglese completo. La ricerca inglese può usare il nome del file dell'icona, segnalato come `icon_filename`, che non è una traduzione ufficiale. Dati mancanti, ambiguità e provenienza sono indicati nell'output.

### Cataloghi FMG locali e riservati

`.editorial-local/` è ignorata da Git e non fa parte dell'app o della build. Contiene materiale potenzialmente spoiler: i risultati dei comandi seguenti sono destinati all'autore e l'esistenza di un record non significa che Red l'abbia scoperto. Non importare questi dati in `src/` o `public/`.

Prerequisiti: archivi originali già estratti con UXM in `Game/msg/itait` e `Game/msg/engus`; WitchyBND 3.0.0.1. L'installazione Steam usata qui è `C:\Program Files (x86)\Steam\steamapps\common\ELDEN RING\Game\msg`. Il comando di acquisizione copia soltanto item/menu e varianti DLC, calcola SHA-256 e registra il build Steam in `.editorial-local/manifests/archives.json`. Non usa UXM e non modifica Steam. `ELDEN_GAME_MSG` e `ELDEN_STEAM_MANIFEST` consentono di indicare rispettivamente il percorso originale e il suo manifest Steam quando diversi.

Per predisporre Witchy nella directory locale, copiare da `C:\WebProgramming\EldenRingTools\Witchy` i file `WitchyBND.exe`, `libzstd.dll`, `SharpShell.dll` e `appsettings.json` in `.editorial-local/tool/`; configurare la copia locale con `Offline: true`, `GitBackup: false`, `PauseOnError: false` ed `EndDelay: 0`. La versione verificata di Witchy scrive anche `AppData\Roaming\WitchyBND\appsettings.user.json`: in un sandbox può richiedere accesso a quel file. L'esecuzione usa `--passive --unpack --recursive` e opera sulle copie di lavoro, lasciando intatti i file in `raw/`.

```powershell
npm.cmd run editorial:acquire
npm.cmd run editorial:extract
npm.cmd run editorial:catalog
npm.cmd run editorial:item -- "Valkyrie's Prosthesis" --full --lang both
npm.cmd run editorial:entity -- "Shaded Castle" --lang both
npm.cmd run editorial:dialogue -- "ago d'oro" --limit 3 --json
npm.cmd run editorial:verify-local
```

`editorial:extract` e `editorial:catalog` usano le copie locali e non richiedono più gli archivi estratti in Steam. L'acquisizione non sovrascrive una copia con hash diverso: dopo un aggiornamento del gioco conservare separatamente il vecchio set locale e acquisirne uno nuovo. Il catalogo è rigenerabile dai file già estratti. Entità e dialoghi supportano ricerche multiple, `--limit`, `--full`, `--lang` e `--json`; in assenza dei cataloghi locali segnalano come prepararli.

`manifests/fmg-inventory.json` registra tabelle, conteggi, ID, corrispondenze linguistiche e sovrapposizioni; `resources.json` collega i manifest alle risorse. I record conservano la provenienza per campo e lingua. La regola riproducibile adottata sceglie, per una stessa tabella, la copia nell'archivio più recente (`dlc02`, `dlc01`, base), quindi applica i livelli di tabella `_dlc02`, `_dlc01`, base in ordine crescente; testi vuoti, `%null%`, `[ERROR]` e `DLC dummy` non sovrascrivono valori utili. I conflitti effettivi sono registrati nel manifest. Questa precedenza è una scelta dell'importatore da rivalutare se i dati o il comportamento del gioco cambiano.

Le tabelle `PlaceName` e `NpcName` non distinguono automaticamente personaggi, nemici e boss. I dialoghi mantengono tabella e ID, senza attribuzione automatica a NPC, sequenza o condizioni di quest. Le descrizioni, i dialoghi e i nomi locali possono contenere informazioni future.

### Inventari locali dei luoghi

I lookup sono **offline e in sola lettura**; mostrano oggetti potenzialmente ottenibili, non raccolte confermate. Gli inventari sono esplicitamente parziali o completi secondo la fonte e l'operatore, e non aggiornano fascicoli o quest:

```powershell
npm.cmd run editorial:location -- "Castellombroso" --limit 8
npm.cmd run editorial:location -- "The Shaded Castle" --full --json
npm.cmd run editorial:location-import -- .editorial-local/sessions/inventario.json
npm.cmd run editorial:location-resolve -- place_name:6302700 "nome ambiguo" goods:8977
npm.cmd run editorial:keyword -- goods:8977 "Valchiria" "Maleigh Marais" --approve --by Trainer
```

`editorial:location` accetta più luoghi, `--limit`, `--full` e `--json`. Se un nome corrisponde a più ID FMG e non ha un alias esplicitamente verificato, elenca i candidati senza sceglierne uno. Il riferimento a un'immagine remota non ne garantisce la disponibilità in rete.

L'importazione è assistita, senza scraping. Un file locale può usare questa struttura; gli ID e la fonte qui sotto sono soltanto esempi di formato:

```json
{
  "locationId": "place_name:6302700",
  "locationType": "dungeon",
  "coverage": "partial",
  "aliases": [{ "value": "Castellombroso", "verified": true, "source": "author" }],
  "source": { "id": "guida-esempio", "name": "Guida consultata", "kind": "external-location", "url": "https://example.com/", "consultedAt": "2026-01-01", "license": "da verificare", "informationType": "ottenimento" },
  "items": [{ "name": "Nome dell'oggetto", "acquisitionType": "pickup", "conditions": [], "verificationStatus": "unverified" }]
}
```

La fonte può anche avere `kind: "author"`. Il `locationType` è facoltativo e può essere `region`, `subregion`, `dungeon`, `location` o `unknown`: viene indicato dall'operatore, non dedotto. Gli oggetti possono specificare `itemKey` come `goods:8977` per una scelta verificata. Tipi supportati: `pickup`, `boss_reward`, `guaranteed_drop`, `random_drop`, `quest_reward`, `purchase`, `unknown`. Una corrispondenza parziale o multipla rimane irrisolta; il comando `location-resolve` registra una scelta esplicita senza dichiararla automaticamente scoperta o approvata dall'autore. Gli alias di oggetto verificati facoltativi sono un array locale in `.editorial-local/sources/item-aliases.json`, con `value`, `itemKey`, `verified: true` e `source`.

Gli inventari vivono in `.editorial-local/cache/locations/`; l'importazione aggiorna soltanto il luogo specificato, unendo le voci e conservando le verifiche di livello superiore. La consultazione non contatta la rete e non scrive file. Per default, dopo 90 giorni la cache è segnalata `stale`, senza cancellazioni; `staleAfterDays` può essere impostato nell'importazione. Il registro condiviso è `.editorial-local/sources/registry.json` e punta ai manifest FMG esistenti. Eseguire importazioni in sequenza: non è previsto un coordinamento fra processi concorrenti.

Le parole chiave sono annotazioni editoriali, non testi ufficiali. `editorial:keyword` salva una o due parole, lingua, autore, stato e SHA-256 della descrizione FMG. Se la descrizione cambia, il lookup mostra `stale` e conserva le parole per revisione. `--approve` registra un'approvazione esplicita; un'annotazione approvata non viene sostituita senza `--replace-approved`. Codex le propone quando necessarie; il comando non le genera da solo né in massa.

### Protocollo editoriale

Il punto di ingresso per Codex è [AGENTS.md](AGENTS.md). Workflow, decisioni, comandi e validazione sono descritti in [docs/editorial](docs/editorial/WORKFLOW.md); il protocollo prevale sugli appunti locali storici quando documenta decisioni più recenti.

Per immagini editoriali certamente associate è possibile creare `.editorial-local/sources/editorial-images.json`, ad esempio `{"goods:8977":{"url":"./concepts/esempio.png","verified":true,"source":"author"}}`. Il resolver condiviso usa prima tale riferimento verificato, poi l'icona SaveForge del Build Lab, altrimenti segnala immagine mancante. Il placeholder Lucide non è contato come immagine. Le condizioni di licenza della fonte e dei singoli asset vanno verificate prima di un eventuale riutilizzo pubblico.

Per controllare la build di produzione:

```bash
npm run build
npm run preview
```

Con la preview attiva su `http://localhost:4173/`, i controlli browser si avviano
da un secondo terminale:

```bash
npm test
npm run smoke
```

Il branch `main` viene pubblicato automaticamente su GitHub Pages dal workflow in
`.github/workflows/deploy.yml`.

## Struttura essenziale

- `src/data/project.ts`: schede, collegamenti e archivio post-run;
- `src/data/quests.ts`: pagine e tappe del Questbook;
- `src/data/boardGroups.ts`: ordine dei fascicoli;
- `src/lib/elden-save-reader.ts`: lettore locale e in sola lettura dei salvataggi PC;
- `src/data/build/`: dizionario degli oggetti riconosciuti dal Build Lab;
- `src/components/`: interfaccia delle quattro sezioni, compreso il Build Lab;
- `public/concepts/` e `public/maps/`: immagini usate dal sito;
- `scripts/`: test di navigazione, layout, persistenza e migrazione dei dati locali.

## Crediti

Elden Rhapsody è un fan project non ufficiale e senza finalità commerciali.
*Elden Ring*, i personaggi e i relativi marchi appartengono ai rispettivi
titolari. Le immagini restano proprietà dei loro autori e delle fonti indicate
nelle schede del sito.

La scheda di Astel include l’immagine della [belva meteoritica](https://i.ytimg.com/vi/kxb6Yw8JKr8/maxresdefault.jpg) e un’[analisi dei giocatori sulle forme meteoritiche](https://i.redd.it/thq87lqbaxn81.png), entrambe fornite per la run.
La copertina di Fortissax è una [fanart di Michal Cavrnoch](https://www.artstation.com/artwork/39Ggnm), indicata dall'autore della run.
Le immagini del [bozzolo di Miquella](https://nascecresceignora.it/wp-content/uploads/sites/3/2022/04/Miquella-egg.jpeg), del [Palazzo di Mohgwyn](https://static0.polygonimages.com/wordpress/wp-content/uploads/chorus/uploads/chorus_asset/file/25496589/Elden_Ring_Mohgwyn_Palace_location_get_to.png), di [Mohg](https://static0.fextralifeimages.com/file/eldenring/1/13/Mohg.png?version=822000c65b2698f6e9f94aef0122f0f8) e la [fanart di Alex Pecheniev](https://cdna.artstation.com/p/assets/images/images/058/682/992/large/alex-pecheniev-mogh-final.jpg?1674731681) sono state indicate dall’autore della run. L’icona della [pietra da forgiatura funerea del drago antico](https://eldenring.wiki.gg/wiki/File:ER_Icon_Bolstering_Material_Somber_Ancient_Dragon_Smithing_Stone.png) proviene da Eldenpedia.
Le immagini dell'[Abisso tra le Radici](https://eip.gg/wp-content/uploads/2022/05/Deeproot-Depths-Featured-Image-Elden-Ring-1536x864.jpg.webp) e degli [audaci gargoyle](https://i.redd.it/w2kw2nxsu8ze1.jpeg) sono state indicate dall'autore della run.
L’immagine del Monte Gelmir proviene dalla [fonte indicata per la run](https://static.wikia.nocookie.net/eldenring/images/a/a8/ER_Mt_Gelmir.png/revision/latest?cb=20230717135942).
Il ritratto di Tanith proviene dalla [fonte indicata per la run](https://image.thenerdstash.com/2022/05/elden-ring-throne-of-volcano-manor-main-min-e1652246309719.jpg).
Le immagini di [Rykard](https://preview.redd.it/rykard-is-blonde-in-his-portrait-v0-q26fft46974e1.png?width=353&format=png&auto=webp&s=a6aecf58cc4acd61d4e4e9b0149c890c7e4814b4) e [Bernahl](https://cdn.mos.cms.futurecdn.net/v2/t:0,l:320,cw:1920,ch:1440,q:80,w:1920/PE25tCXMjauJrTtPWGtmrY.jpg) sono quelle fornite per la run.

Il dizionario degli identificativi usato dal Build Lab è generato dai dati di
[ClayAmore/ER-Save-Editor](https://github.com/ClayAmore/ER-Save-Editor), distribuiti
con licenza MIT oppure Apache-2.0. La struttura binaria è stata verificata anche
con la documentazione comunitaria di
[EldenRing-SaveForge](https://github.com/oisis/EldenRing-SaveForge/blob/main/docs/sl2-binary-format-spec.md).
I nomi italiani sono estratti dai file FMG dell'installazione locale del gioco;
le miniature vengono caricate, con fallback locale, dagli asset di SaveForge
fissati a una revisione precisa e distribuiti con licenza GPL-3.0. Pesi, requisiti,
slot delle magie, coefficienti grezzi di scaling e modificatori del carico provengono
dagli stessi parametri di gioco documentati da SaveForge e vengono salvati in
`src/data/build/item-stats.json` per funzionare senza chiamate a una wiki.
La formula del costo per livello è stata verificata anche contro
[un’implementazione open source con esempi](https://github.com/tavvfiq/elden-rim-leveling-system/blob/master/leveling_curve.md).

Per rigenerare localizzazione, descrizioni e riferimenti alle miniature dopo aver
estratto i file `*Name.fmg.xml` e `*Caption.fmg.xml` con WitchyBND:

```bash
node scripts/enrich-er-build-data.mjs src/data/build/item-names.json <cartella-fmg-xml> <cartella-saveforge>
```

Usare `-` al posto della cartella FMG per aggiornare soltanto i riferimenti alle
miniature; usare `-` al posto della cartella SaveForge per aggiornare soltanto
localizzazione e descrizioni.

Per rigenerare i dati numerici della build da una copia locale di SaveForge:

```bash
node scripts/extract-er-build-stats.mjs src/data/build/item-names.json <weapon_stats_generated.go> <descriptions.go> <equip_load_modifiers.go> src/data/build/item-stats.json
```
