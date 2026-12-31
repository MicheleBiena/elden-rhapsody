import type { QuestEntry } from "../types";

// Il Questbook viene compilato esclusivamente con le quest e le tappe fornite
// dall’utente. Non ricostruire missioni dalle schede lore o da guide esterne.
export const quests: QuestEntry[] = [
  {
    id: "melina",
    title: "I offer you an accord",
    npc: "Melina",
    region: "Sepolcride, Liurnia, Altus e Leyndell",
    status: "conclusa",
    summary: "A Leyndell l’accordo con Melina è compiuto. Lei parte per cercare le proprie origini e ci lascia la capacità di crescere e di evocare Torrente.",

    lastSeen: { location: "Leyndell, capitale reale", note: "Melina si separa da Red dopo l’arrivo nella capitale." },

    destination: {
      location: "Leyndell, ai piedi dell’Albero Madre",
      note: "Melina vuole raggiungere l’Albero Madre per capire meglio la propria origine.",
    },

    steps: [
      {
        title: "La creatura innestata",
        text: "All’inizio del viaggio incontriamo una creatura con numerose membra innestate.",
      },
      {
        title: "Incontro con Melina",
        text: "Incontriamo Melina e accettiamo di accompagnarla ai piedi dell’Albero Madre.",
      },
      {
        title: "Margit a guardia di Grantempesta",
        text: "Affrontiamo Margit con l’aiuto di Rogier. Alla sconfitta Margit scompare in una luce dorata, ma la sua voce ci avvisa che verremo perseguitati dalla notte.",
      },
      {
        title: "Gli innesti nel castello",
        text: "A Grantempesta ritroviamo una creatura dello stesso tipo di quella incontrata all’inizio del gioco, un altro risultato degli innesti.",
      },
      {
        title: "Godrick sconfitto",
        text: "Combattiamo Godrick: durante lo scontro si innesta la testa di un drago e invoca i propri avi. Lo sconfiggiamo, ma la meta concordata con Melina resta l’Albero Madre.",
      },
      {
        title: "La via per la capitale",
        text: "Scopriamo che per accedere a Leyndell dobbiamo prima acquisire abbastanza Rune Maggiori. Melina ci aspetta nella capitale.",
      },
      {
        title: "L’eco al Grande Montacarichi",
        text: "Melina ci incontra al Grande Montacarichi di Dectus e riferisce le parole di Marika: l’Albero Madre controlla ogni cosa e impone di scegliere fra l’Ordine e una vita senza potere ai suoi margini.",
      },
      {
        title: "Il medaglione completo",
        text: "Troviamo la metà destra del Medaglione di Dectus a Forte Faroth, nel Dracotumulo, e completiamo il sigillo.",
      },
      { title: "L’Albero Madre è vicino", text: "A una Grazia di Altus Melina ricorda di essere nata ai piedi dell’Albero Madre, dove sua madre le diede uno scopo. Vuole scoprire da sé perché vive, bruciata e priva di corpo." },
      { title: "L’accordo è compiuto", text: "Raggiungiamo Leyndell e Melina si separa da Red. Le lascia la capacità di trasformare le rune in forza e di evocare Torrente; vuole raggiungere l’Albero Madre per comprendere meglio la propria origine." },
    ],

    portrait: {
      imageUrl: "./concepts/melina.png",
      imageAlt: "Melina con un occhio chiuso e un simbolo scuro sul volto",
      imagePosition: "50% 25%",
    },
    gallery: [
      {
        imageUrl: "./concepts/margit.png",
        imageAlt: "Margit a guardia di Grantempesta",
        caption: "Margit il Presagio",
      },
      {
        imageUrl: "./concepts/godrick.png",
        imageAlt: "Godrick con le sue membra innestate",
        caption: "Godrick l’Innestato",
      },
      {
        imageUrl: "./concepts/progenie-innestata.webp",
        imageAlt: "La creatura con numerosi arti innestati",
        caption: "La creatura innestata di Grantempesta",
      },
    ],
    linkedConceptIds: [
      "melina",
      "albero-madre",
      "margit",
      "godrick-innestato",
      "progenie-innestata",
      "regina-marika",
      "medaglione-dectus",
      "dracotumulo",
    ],
  },
  {
    id: "big-boys",
    title: "The Big Boys",
    npc: "Araldi delle Rune Maggiori",
    region: "Interregno",
    status: "in-corso",
    summary:
      "I cinque portatori di Rune Maggiori indicati da Gideon. Ottenere abbastanza rune aprirà la strada verso Leyndell.",
    lastSeen: {
      location: "Tavola Rotonda",
      note: "Gideon ci ha descritto i principali obiettivi conosciuti.",
    },
    destination: {
      location: "Leyndell, capitale reale",
      note: "Le Due Dita vietano di entrarvi finché non avremo raccolto abbastanza Rune Maggiori.",
    },
    steps: [
      {
        title: "L’elenco di Gideon",
        text: "Gideon identifica cinque portatori di Rune Maggiori: Godrick, Radahn, Rykard, Morgott e Rennala.",
      },
      {
        title: "Godrick eliminato",
        text: "Godrick l’Innestato è stato sconfitto a Grantempesta e la sua Runa Maggiore è in nostro possesso.",
      },
      {
        title: "La Torre Divina di Sepolcride",
        text: "Raggiungiamo la sommità della Torre Divina di Sepolcride e riattiviamo il potere della Runa Maggiore di Godrick davanti a Due Dita avvizzite.",
      },
      {
        title: "Rennala affrontata",
        text: "Affrontiamo Rennala nella biblioteca di Raya Lucaria: cade a terra stringendo l'uovo d'ambra e la seconda fase mostra la sua versione spiritica al pieno potere.",
      },
    ],
    nextStep: {
      text: "Sconfiggere altri portatori e acquisire abbastanza Rune Maggiori per ottenere accesso a Leyndell.",
      hypothetical: false,
    },
    targets: [
      {
        id: "godrick",
        name: "Godrick l’Innestato",
        epithet: "Signore di Grantempesta",
        location: "Sepolcride nord-occidentale",
        description:
          "Pur discendendo da Godfrey, Gideon lo considera un vecchio grottesco e sciocco, affamato di potere. Il suo castello sorge sulla scogliera a nord-ovest di Sepolcride.",
        image: {
          imageUrl: "./concepts/godrick.png",
          imageAlt:
            "Godrick l’Innestato con le numerose membra aggiunte al corpo",
          imagePosition: "50% 22%",
        },
        linkedConceptId: "godrick-innestato",
        initiallyDefeated: true,
      },
      {
        id: "radahn",
        name: "Generale Radahn",
        epithet: "Leone Rosso, flagello delle stelle",
        location: "Caelid",
        description:
          "Leone Rosso e conquistatore delle stelle, sopravvissuto allo scontro con Malenia ma divorato dalla marcescenza fino a perdere il senno.",
        image: {
          imageUrl: "./concepts/radahn.webp",
          imageAlt: "Il generale Radahn in armatura rossa",
          imagePosition: "50% 24%",
        },
        linkedConceptId: "radahn",
      },
      {
        id: "rykard",
        name: "Pretore Rykard",
        epithet: "Signore di Villa Vulcano",
        location: "Monte Gelmir, Altopiano di Altus occidentale",
        description:
          "Giustiziere spietato a capo di una compagnia di inquisitori, disprezzato per il suo contegno serpentino. Sul Monte Gelmir si combatté la battaglia più terribile dello Shattering; la sua blasfemia lo ha reso un nemico imperdonabile.",
      },
      {
        id: "morgott",
        name: "Morgott, il Benedetto dalla Grazia",
        epithet: "Monarca Velato e signore di Leyndell",
        location: "Leyndell, Altopiano di Altus orientale",
        description:
          "Governa la capitale ai piedi dell’Albero Madre. Le Due Dita ci vietano di raggiungerlo finché non avremo ottenuto abbastanza Rune Maggiori per riparare l’Elden Ring.",
      },
      {
        id: "rennala",
        name: "Rennala",
        epithet: "Regina dei reali cariani",
        location: "Accademia di Raya Lucaria, Liurnia",
        description:
          "Governa l’Accademia, ma non è una semidea. La sua Runa Maggiore dimora nell’uovo d’ambra donatole da Radagon, che la lasciò per diventare secondo marito di Marika e Re Consorte.",
        image: {
          imageUrl: "./concepts/rennala.webp",
          imageAlt: "Rennala spiritica al pieno potere davanti alla luna piena",
        },
        linkedConceptId: "rennala",
      },
    ],
    linkedConceptIds: [
      "gideon-ofnir",
      "godrick-innestato",
      "radahn",
      "rennala",
      "leyndell",
      "torri-divine",
    ],
  },
  {
    id: "varre",
    title: "La Maschera Bianca",
    npc: "Varré",
    region: "Liurnia Lacustre e Palazzo di Mohgwyn",
    status: "conclusa",
    updateKind: "aggiornata",
    summary:
      "Red usa la medaglia, raggiunge Mohgwyn e invade il mondo di Varré. Dopo la sconfitta Varré muore nel mausoleo.",

    lastSeen: {
      location: "Palazzo di Mohgwyn, mausoleo",
      note: "Dopo l’invasione Varré invoca Mohg e muore.",
    },
    steps: [
      {
        title: "Incontro al Primo Passo",
        text: "Varré sottolinea che siamo senza vergine e ci indica la strada verso Grantempesta: uccidere Godrick per ottenere udienza dalle Due Dita.",
      },
      {
        title: "Godrick sconfitto",
        text: "Raggiungiamo Grantempesta e sconfiggiamo Godrick.",
      },
      {
        title: "Udienza dalle Due Dita",
        text: "Otteniamo udienza dalle Due Dita, completando l’incarico iniziale indicato da Varré.",
      },
      {
        title: "Verso Liurnia",
        text: "Varré ci consiglia di raggiungerlo alla Chiesa della Rosa a Liurnia (Nord).",
      },
      {
        title: "La Chiesa della Rosa",
        text: "Ritroviamo Varré alla Chiesa della Rosa. Non si fida delle Due Dita: le considera scombussolate dalla Disgregazione e sostiene che odino noi Senzaluce.",
      },
      {
        title: "Le dita sanguinanti",
        text: "Varré ci consegna dita sanguinanti e ci chiede di partecipare a tre duelli online.",
      },
      {
        title: "Tre invasioni",
        text: "Usiamo le dita ricevute e invadiamo altri mondi tre volte. Varré interpreta la prova come dimostrazione del nostro gusto per il sangue nobile.",
      },
      {
        title: "La prova del sangue di vergine",
        text: "Accettiamo di essere consacrati al servizio di Mohg. Varré ci consegna un drappo da impregnare con il sangue di una vergine e glielo riportiamo dopo aver completato la prova.",
      },
      {
        title: "Dito Sanguinante",
        text: "Offriamo il dito a Varré e sopportiamo il rito. Riceviamo il Dito Sanguinante permanente e diventiamo formalmente cavalieri della futura dinastia Mohgwyn.",
      },
      {
        title: "Udienza da Mohg",
        text: "Varré ci dona la Medaglia del Cavaliere Purosangue, capace di condurci da Mohg. Ci chiede di attendere perché il Lord del Sangue dorme ancora accanto alla Divinità.",
      },
      { title: "Il Palazzo di Mohgwyn", text: "Usiamo la Medaglia del Cavaliere Purosangue e raggiungiamo il mausoleo e la palude ai suoi piedi." },
      { title: "Nel mausoleo", text: "Nel palazzo Red sconfigge Mohg e raccoglie la sua Runa maggiore, ancora priva di benedizione, e la Rimembranza. Red invade anche il mondo di Varré e lo sconfigge. Tornata al mausoleo, gli parla: Varré invoca Mohg e la forza promessa, poi muore. Red raccoglie il suo Bouquet." },
    ],
    portrait: {
      imageUrl: "./concepts/varre.webp",
      imageAlt: "Varré con la sua maschera bianca",
      imagePosition: "50% 20%",
    },
    gallery: [
      {
        imageUrl: "./concepts/dito-sanguinante.webp",
        imageAlt: "Un dito pallido dal lungo artiglio intriso di sangue",
        caption: "Dito Sanguinante",
      },
      {
        imageUrl: "./concepts/medaglia-sangue-puro.webp",
        imageAlt: "Medaglia dorata dei Cavalieri Purosangue ornata di rosso",
        caption: "Medaglia del Cavaliere Purosangue",
      },
    ],
    linkedConceptIds: ["varre", "godrick-innestato", "due-dita", "lord-del-sangue", "palazzo-mohgwyn"],
  },
  {
    id: "boc",
    title: "Il vestito è un po’ antiquato…",
    npc: "Boc il semiumano",
    region: "Sepolcride",
    status: "in-corso",
    summary:
      "Boc ha recuperato ago e filo della madre e si è offerto di seguirci come nostro sarto. Non conosciamo il prossimo passo.",

    lastSeen: {
      location: "Leyndell, capitale reale",
      note: "L’ultima posizione verificata di Boc è nella capitale.",
    },
    steps: [
      {
        title: "Incontro con Boc",
        text: "Incontriamo Boc, un semiumano, nella Sepolcride centrale.",
      },
      {
        title: "Gli strumenti di sua madre",
        text: "Nella grotta sulla spiaggia recuperiamo l’ago e il filo appartenuti alla madre di Boc e glieli consegniamo.",
      },
      {
        title: "Il nostro sarto",
        text: "Ritroviamo Boc presso la Rupe sul Lago. Si offre di diventare il nostro sarto e di seguirci durante il viaggio.",
      },
      { title: "Boc nella capitale", text: "Ritroviamo Boc nella capitale." },
    ],
    portrait: {
      imageUrl: "./concepts/boc.jpg",
      imageAlt: "Boc, il piccolo semiumano con un cappello",
      imagePosition: "50% 25%",
    },
    linkedConceptIds: ["boc"],
  },
  {
    id: "alexander",
    title: "Amico Vaso",
    npc: "Alexander Iron Fist",
    region: "Sepolcride, Caelid, Liurnia e Monte Gelmir",
    status: "in-corso",
    summary:
      "Ritroviamo Alexander nella lava del Monte Gelmir: vuole temprare il proprio corpo e pensa alle Vette dei Giganti.",
    lastSeen: {
      location: "Lago di lava presso Forte Laiedd, Monte Gelmir",
      note: "Alexander si tempra nella lava, ma cerca un fuoco più intenso.",
    },
    destination: { location: "Vette dei Giganti", note: "Alexander pensa di dirigersi a est, verso la fiamma ricordata da un antico detto." },
    steps: [
      {
        title: "Verso Castello Mantorosso",
        text: "Liberiamo Alexander dal terreno e, più tardi, dalla miniera fra Sepolcride e Caelid. Il Vaso Guerriero prosegue verso il festival di combattimento.",
      },
      {
        title: "La prova del festival",
        text: "A Castello Mantorosso Alexander giura di affrontare Radahn senza arretrare, nonostante la fama del semidio lo faccia tremare.",
      },
      {
        title: "Il vaso incrinato",
        text: "Un solo colpo lo rompe e gli fa perdere le interiora. Alexander ammette di essersi nascosto, ma non rinuncia al proprio viaggio.",
      },
      {
        title: "Resti di guerrieri",
        text: "Raccoglie nel proprio corpo i resti dei caduti dello Shattering per diventare più forte. Che fra questi ci sia anche Radahn è possibile, ma non confermato.",
      },
      {
        title: "L’olio e il monte infuocato",
        text: "Lo liberiamo con i vasi d’olio. Si era incastrato mentre si avvicinava al ciglio per guardare la sua casa, dove ha giurato di non tornare. Ringrazia Red e parte per rafforzare il vaso nel fuoco.",
      },
      { title: "Un messaggio presso Villa Vulcano", text: "Vicino a Villa Vulcano troviamo un messaggio di Alexander rivolto verso il basso, dove c’è altra lava: dice che deve cercare ancora. Non lo incontriamo di persona." },
      { title: "Nella lava del Gelmir", text: "Ritroviamo Alexander nella lava. Vuole temprare il vaso perché non si incrini più, ma il calore gli sembra insufficiente. Pensa di dirigersi a est e ricorda un detto sulla fiamma presso la vetta gelida dei giganti." },
    ],
    nextStep: {
      text: "Cercare Alexander sulle Vette dei Giganti.",
      hypothetical: false,
    },
    portrait: {
      imageUrl: "./concepts/alexander.webp",
      imageAlt: "Alexander, il grande vaso guerriero incastrato nel terreno",
      imagePosition: "50% 45%",
    },
    linkedConceptIds: ["alexander-vaso-guerriero", "festival-radahn", "radahn"],
  },
  {
    id: "sellen",
    title: "Maestra di stelle",
    npc: "Sellen",
    region: "Sepolcride, Caelid, Monte Gelmir e Liurnia",
    status: "conclusa",
    summary:
      "Aiutiamo Sellen a ritrovare Lusat, tornare in un nuovo corpo e affrontare Jerren; all’Accademia la ritroviamo trasformata in un seme di stelle.",
    lastSeen: {
      location: "Accademia di Raya Lucaria, Liurnia",
      note: "Sellen è stata ritrovata nella forma di un seme di stelle.",
    },
    steps: [
      {
        title: "Incontro con Sellen",
        text: "Incontriamo la strega Sellen nella Sepolcride centrale.",
      },
      {
        title: "Il manichino",
        text: "Troviamo anche una seconda figura identica a Sellen: per ora il suo legame con la maestra rimane da chiarire.",
      },
      {
        title: "Il fantoccio di Seluvis",
        text: "Nel nascondiglio segreto di Seluvis troviamo un fantoccio con l’aspetto di Sellen. La scoperta lega lo stregone ai suoi molteplici corpi, senza ancora spiegarne il funzionamento.",
      },
      { title: "Azur e la corrente originaria", text: "Incontriamo lo stregone originario Azur sul Monte Gelmir. Sellen lo riconosce come suo primo maestro e ci chiede aiuto per ristabilire la corrente originaria della stregoneria." },
      { title: "La ricerca di Lusat", text: "Sellen ci affida una chiave per cercare Lusat. Nel Ritiro di Sellia oltrepassiamo il sigillo, troviamo lo stregone e riceviamo Stelle della rovina." },
      { title: "La scintipietra primigenia", text: "Sellen spiega che la maestra alle Rovine del Crocevia è una proiezione: il suo corpo è imprigionato nella Penisola del Pianto. Ci affida la sua scintipietra primigenia, che trapiantiamo nel fantoccio del nascondiglio di Seluvis, restituendole un corpo." },
      { title: "Il ritorno all’Accademia", text: "A Raya Lucaria scegliamo di aiutare Sellen contro Jerren. Ritroviamo la maestra all’Accademia; in seguito appare trasformata in un seme di stelle. Il Talismano della scuola di pietra collega la creazione di semi di stelle alla ricerca della corrente originaria." },
    ],
    nextStep: {
      text: "Rivisitare i luoghi dove si trovavano Azur e Lusat.",
      hypothetical: false,
    },
    portrait: {
      imageUrl: "./concepts/sellen.png",
      imageAlt: "La strega Sellen con la sua maschera di pietra",
      imagePosition: "50% 20%",
    },
    linkedConceptIds: ["sellen", "seluvis", "fantocci-seluvis", "azur", "lusat"],
  },
  {
    id: "blaidd",
    title: "Era delle Stelle",
    npc: "Ranni e i suoi seguaci",
    region: "Liurnia, Caelid, Nokron, Nokstella e Lago marcescente",
    status: "conclusa",
    summary:
      "Ranni riconosce Red come suo lord e parte verso il cielo notturno. La quest è conclusa e il finale Era delle Stelle sarà disponibile dopo il boss finale.",
    lastSeen: {
      location: "Altare della Luna, Liurnia",
      note: "Ritroviamo Ranni sull’altopiano raggiunto con l’ascensore oltre Astel.",
    },
    steps: [
      {
        title: "Blaidd e Iji",
        text: "Dopo aver sconfitto Darriwil insieme a Blaidd, incontriamo Iji, fabbro dei reali cariani e suo alleato.",
      },
      {
        title: "L’accordo con Ranni",
        text: "Nel Maniero Cariano ritroviamo la strega che si era presentata come Renna. Accettiamo di servire Ranni e di cercare il tesoro di Nokron.",
      },
      {
        title: "I tre seguaci",
        text: "Ranni ci presenta Blaidd, Iji e Seluvis. Blaidd parte per cercare Nokron dal Siofra; Seluvis ci indirizza da Sellen.",
      },
      {
        title: "Nokron fuori portata",
        text: "Raggiungiamo Blaidd al Siofra. La Città Eterna è visibile, ma troppo in alto: manca ancora un accesso.",
      },
      {
        title: "Il destino fermato",
        text: "Sellen spiega che le stelle regolano il destino dei reali cariani. Radahn ne ha arrestato il moto: soltanto la sua morte permetterebbe alle stelle e al destino di Ranni di riprendere il corso.",
      },
      {
        title: "Il festival di Radahn",
        text: "A Castello Mantorosso ritroviamo Blaidd fra i campioni radunati. Ci chiede di non morire: il duello serve anche al destino di Ranni.",
      },
      {
        title: "Una stella apre la strada",
        text: "Sconfitto Radahn, il suo dominio gravitazionale cede. Una stella precipita nel Tetrobosco, in Limgrave, e Blaidd capisce che il cammino verso Nokron è finalmente aperto.",
      },
      {
        title: "Nokron, città gemella",
        text: "Iji spiega che Nokstella ha una gemella, Nokron, localizzata sotto il pozzo del Tetrobosco. Nessuna via era stata trovata: Blaidd vi si era arenato.",
      },
      {
        title: "La galera di Blaidd",
        text: "Iji confessa di aver rinchiuso Blaidd nella galera eterna del Limiere: se Ranni resiste alle Due Dita, la sua ombra impazzisce. Red lo libera e Blaidd corre dalla principessa.",
      },
      {
        title: "La discesa nel cratere",
        text: "Red scende nel cratere aperto dalla stella caduta, presso il pozzo del Tetrobosco, e raggiunge Nokron.",
      },
      {
        title: "Lacrime e soldati emaciati",
        text: "Nella città incontriamo lacrime d’argento, soldati pallidi della Compagnia del Falco Caduto e seguaci ancestrali.",
      },
      {
        title: "Il tesoro di Nokron",
        text: "In fondo alla città troviamo una lama nata da un cadavere, intrisa di sangue: prova dell’alto tradimento della Città Eterna e simbolo della sua caduta.",
      },
      {
        title: "Tutti i pezzi al loro posto",
        text: "Consegniamo la lama a Ranni. La principessa ci ringrazia, dice che tutto è pronto e parte lungo un sentiero oscuro che soltanto lei può percorrere.",
      },
      {
        title: "Il dono capovolto",
        text: "Prima di congedarci Ranni ci affida una statuetta. Collocata sul globo della Torre di Studio Cariana, ne capovolge la struttura e rivela il passaggio verso la Torre Divina.",
      },
      {
        title: "Il corpo e il Marchio",
        text: "Sulla Torre Divina di Liurnia, oltre un guardiano mastodontico che usa fiamme nere, troviamo il corpo fisico di Ranni e il Marchio della Morte inciso sulla carne.",
      },
      {
        title: "La torre vuota di Seluvis",
        text: "Troviamo Seluvis senza vita e scopriamo il suo nascondiglio di fantocci, fra cui uno con l’aspetto di Sellen.",
      },
      {
        title: "Dalla torre di Renna all’Ainsel",
        text: "Nella torre troviamo il set della strega delle nevi. Attraversiamo il portale, raccogliamo una bambola fredda al tatto e le parliamo tre volte alla Grazia prima che Ranni risponda e ci affidi la caccia alle Ombre funeste.",
      },
      {
        title: "Nokstella",
        text: "Raggiungiamo Nokstella, dove Ranni racconta perché si è ribellata alle Due Dita e rivela che le Ombre funeste sono i loro assassini. Troviamo anche il talismano Luna di Nokstella.",
      },
      {
        title: "L’ultima Ombra funesta",
        text: "Alla cascata di Nokstella, Ranni ci confida quanto Blaidd e Iji le siano rimasti devoti. Poco oltre sconfiggiamo un’Ombra funesta con le sembianze di Blaidd. Ranni parte per uccidere le Due Dita e ci lascia la Chiave del palazzo scartata. Prima di congedarsi ci chiede di dire a Blaidd e Iji che li ama.",
      },
      {
        title: "Lo scrigno di Raya Lucaria",
        text: "Con la chiave apriamo lo scrigno delle principesse cariane nella Grande Biblioteca, accanto a Rennala. Dentro troviamo l’Anello della Luna Nera.",
      },
      {
        title: "Dal Lago marcescente alla caverna di Astel",
        text: "Oltre l’Ombra troviamo il Lago marcescente. Lo attraversiamo e una bara nel fiume ci conduce in una caverna profonda, dove affrontiamo Astel.",
      },
      {
        title: "Astel sconfitto",
        text: "Sconfiggiamo Astel e otteniamo il suo Ricordo. L’ascensore oltre la caverna ci porta all’Altare della Luna, sull’altopiano sopra Liurnia.",
      },
      {
        title: "Il giuramento della Luna Nera",
        text: "Mettiamo l’Anello della Luna Nera al dito di Ranni. Ci riconosce come suo lord, annuncia che cercherà il proprio ordine nel cielo notturno e ci dà appuntamento quando avremo portato a termine il cammino. La quest si conclude qui: il finale Era delle Stelle è ora ottenibile dopo aver sconfitto il boss finale.",
      },
      {
        title: "L’ultimo scontro con Blaidd",
        text: "Alla guglia di Ranni troviamo Blaidd fuori di sé, circondato dai corpi delle Assassine dei Neri Coltelli che hanno tentato di fermarlo. Continua a ripetere che non potrebbe mai tradirla, poi ci attacca. Lo sconfiggiamo e raccogliamo lo Spadone reale, l’armatura e i guanti di Blaidd.",
      },
      {
        title: "L’ordine di Ranni",
        text: "Alla sua guglia Ranni approfondisce la propria visione: un ordine di stelle e luna, lontano dalla terra e dal legame fra vita e anime. Chiede a Red se la seguirà ancora.",
      },
    ],
    portrait: {
      imageUrl: "./concepts/strega-sconosciuta.webp",
      imageAlt: "Ranni nella sua forma di bambola, sotto un grande cappello",
      imagePosition: "50% 20%",
    },
    gallery: [
      { imageUrl: "./concepts/ombra-funesta.png", imageAlt: "L’Ombra funesta con le sembianze di Blaidd", caption: "L’ultima Ombra funesta" },
      { imageUrl: "./concepts/chiave-palazzo-ranni.png", imageAlt: "La chiave lasciata da Ranni", caption: "Chiave del palazzo scartata" },
      { imageUrl: "./concepts/anello-luna-nera.png", imageAlt: "Un anello con una luna piena di colore plumbeo", caption: "Anello della Luna Nera, trovato nello scrigno" },
      { imageUrl: "./concepts/lago-marcescente.jpg", imageAlt: "La distesa rossa del Lago marcescente", caption: "Lago marcescente, oltre Nokstella" },
      { imageUrl: "./concepts/astel.png", imageAlt: "Astel nella caverna profonda", caption: "Astel, nella caverna raggiunta con la bara" },
      { imageUrl: "./concepts/ricordo-astel.png", imageAlt: "Il Ricordo di Astel", caption: "Ricordo ottenuto dopo la vittoria su Astel" },
      { imageUrl: "./concepts/ranni-miniatura.png", imageAlt: "La piccola bambola di Ranni", caption: "Ranni in miniatura, raccolta all’Ainsel" },
      { imageUrl: "./concepts/nokstella.jpg", imageAlt: "Veduta della Città Eterna di Nokstella", caption: "Nokstella, Città Eterna" },
      {
        imageUrl: "./concepts/festival-radahn.webp",
        imageAlt: "Radahn circondato dai campioni del festival nelle Dune Gementi",
        caption: "Il duello finale del Festival di Radahn · fanart di Aljerek",
      },
      {
        imageUrl: "./concepts/jerren.png",
        imageAlt: "Jerren seduto in abiti eccentrici a Castello Mantorosso",
        caption: "Jerren · araldo del Festival",
      },
      {
        imageUrl: "./concepts/citta-eterna.webp",
        imageAlt: "Nokron sotto il cielo stellato sotterraneo",
        caption: "Nokron · la Città Eterna sotto il cielo stellato",
      },
      {
        imageUrl: "./concepts/galere-eterne.png",
        imageAlt: "Il sigillo della Galera Eterna del Limiere",
        caption: "La Galera Eterna del Limiere · prigione di Blaidd",
      },
      {
        imageUrl: "./concepts/tesoro-di-nokron.png",
        imageAlt: "La lama del tesoro di Nokron, un feticcio scuro e insanguinato",
        caption: "Il tesoro di Nokron · lama nata da un cadavere",
      },
    ],
    linkedConceptIds: [
      "ranni-principessa-lunare", "mezzolupo", "radahn", "festival-radahn", "jerren",
      "citta-eterna", "iji", "galere-eterne", "tesoro-di-nokron", "lacrime-argento",
      "compagnia-falco-caduto", "torre-studio-cariana", "marchio-centipede", "seluvis",
      "fantocci-seluvis", "due-dita", "rennala", "bestia-meteoritica", "assassine-neri-coltelli",
    ],
  },
  {
    id: "rogier",
    title: "Beata ignoranza",
    npc: "Stregone Rogier",
    region: "Grantempesta",
    status: "conclusa",
    summary:
      "Rogier è morto consumato dal morbo mortale. La sua ultima lettera indica il fratello minore di D, addormentato nell’acquedotto presso Nokron vicino al Principe della Morte.",
    lastSeen: {
      location: "Tavola Rotonda",
      note: "Ritrovato senza vita, con una lettera scritta da una mano tremante.",
    },
    steps: [
      {
        title: "L’aiuto contro Margit",
        text: "Rogier ci aiuta nel combattimento contro Margit.",
      },
      {
        title: "L’insegnante nella chiesa",
        text: "Incontriamo poi Rogier nella chiesa di Grantempesta, dove consultiamo il suo negozio e le descrizioni delle tecniche offerte.",
      },
      {
        title: "Il cadavere sotto Grantempesta",
        text: "Sotto il castello troviamo un cadavere deforme e quasi sciolto, segnato dal morbo mortale. Interagendo con la reliquia vediamo lo spirito di Rogier venire impalato.",
      },
      {
        title: "Rogier infermo",
        text: "Alla Tavola Rotonda ritroviamo Rogier infermo e contaminato. Ci spiega che il cadavere è una reliquia della congiura dei Neri Coltelli e che il contatto con quella creatura è responsabile delle sue condizioni.",
      },
      {
        title: "La ricerca sulla morte",
        text: "Rogier studia la congiura e il morbo mortale per comprendere come il mondo sia diventato così distorto. D, un tempo suo compagno di viaggio in questa ricerca, ora lo considera perduto.",
      },
      {
        title: "Il Marchio del Centipede",
        text: "D ha scoperto il Marchio del Centipede, antico simbolo del marchio maledetto. Rogier vorrebbe parlare con chi lo troverà e usarlo per formare un’alleanza, purché non abbia intenzioni malvagie.",
      },
      {
        title: "L’Assassina dei Neri Coltelli",
        text: "Con l’aiuto di D affrontiamo un’Assassina dei Neri Coltelli e otteniamo il Grafopugnale Nero, impronta del rito compiuto sulle lame della congiura.",
      },
      {
        title: "Il nome nell’impronta",
        text: "Consegniamo il Grafopugnale a Rogier. Dopo averlo esaminato ce lo restituisce e identifica la Principessa Lunare Ranni come la persona che officiò il rito.",
      },
      {
        title: "Il marchio di Ranni",
        text: "Rogier ci chiede di procurarci il marchio maledetto della Morte Fatidica che Ranni dovrebbe portare sulla carne. Indica come pista la dimora reale cariana a nord dell’Accademia.",
      },
      {
        title: "Salvare chi vive nella morte",
        text: "Rogier chiarisce il proprio scopo: Coloro che vivono nella morte non hanno commesso colpe, ma hanno toccato una falla nell’Ordine. Cerca il marchio per provare a salvarli.",
      },
      {
        title: "Il corpo abbandonato",
        text: "Ranni rivela di aver lasciato il proprio corpo fisico. Il marchio cercato da Rogier deve trovarsi su quella carne, non sulla bambola che la ospita.",
      },
      {
        title: "Entrare al servizio di Ranni",
        text: "Rogier ci consiglia di servire Ranni per avvicinarci ai suoi segreti. Seguiamo il suggerimento e accettiamo l’incarico della principessa.",
      },
      {
        title: "L’ultimo avvertimento",
        text: "Rogier ci confessa di sentirsi sull’orlo di un sonno profondo e senza fondo. Teme che possa crearci problemi e vuole scusarsi in anticipo.",
      },
      {
        title: "La morte di Rogier",
        text: "Torniamo alla Tavola Rotonda e troviamo Rogier morto, ormai sopraffatto dal morbo mortale.",
      },
      {
        title: "La lettera tremante",
        text: "Rogier lascia scritto che D ha un fratello minore: dorme nell’acquedotto presso Nokron e si dice abbia sostato davanti al Principe della Morte.",
      },
    ],
    portrait: {
      imageUrl: "./concepts/rogier.png",
      imageAlt:
        "Rogier con il cappello da stregone nella chiesa di Grantempesta",
      imagePosition: "50% 20%",
    },
    linkedConceptIds: ["rogier", "ranni-principessa-lunare", "assassine-neri-coltelli", "morbo-mortale", "marchio-centipede", "notte-neri-coltelli", "runa-della-morte", "coloro-che-vivono-nella-morte", "d-cacciatore", "citta-eterna", "lord-della-morte"],
  },
  {
    id: "fia",
    title: "Con la morte in seno",
    npc: "Fia, Compagna di Morte",
    region: "Abisso tra le Radici",
    status: "conclusa",
    summary:
      "Fia genera la Runa riparatoria del Principe della morte nell’Abisso tra le Radici. Dopo la sconfitta di Fortissax, il gemello di D la uccide e Red uccide lui.",
    lastSeen: {
      location: "Abisso tra le Radici, Trono del Principe della Morte",
      note: "Fia è stata uccisa dal gemello di D dopo il sogno e la nascita della runa.",
    },
    steps: [
      {
        title: "Le impronte dei Neri Coltelli",
        text: "Fia ci parla dei Grafopugnali che nascondono la verità della congiura. Ricorda che Rogier ne parlava piangendo quando giaceva con lei.",
      },
      {
        title: "L’indizio del Grafopugnale",
        text: "Fia ha saputo da un’altra persona dove cercare un’impronta. Non vuole consegnare la pista direttamente a Rogier, infermo alla Tavola Rotonda, e la affida a noi.",
      },
      {
        title: "Rogier aiutato",
        text: "Dopo che abbiamo consegnato il Grafopugnale a Rogier, Fia ci ringrazia per avergli dato nuova forza e ci dona un Ramoscello sacrificale.",
      },
      {
        title: "Il pugnale da restituire",
        text: "Fia ci chiede di trovare il proprietario di un pugnale rovinato e di restituirglielo. Lo ha ricevuto in dono da una persona a cui tiene molto e lo considera un oggetto prezioso.",
      },
      {
        title: "Il pugnale riconsegnato",
        text: "Consegniamo il pugnale a D. Dichiara di sapere bene di chi è e si offre di restituirlo lui stesso.",
      },
      {
        title: "La morte di D",
        text: "Poco dopo troviamo D morto, trafitto dal morbo mortale. Fia è accanto al cadavere e si assume la responsabilità del gesto. Ci chiede di riferire alla Tavola Rotonda di non turbare la morte di Godwyn l’Elevato: Coloro che vivono nella morte attendono il proprio Signore, che risorgerà, signore dei molti e dei miti.",
      },
      { title: "I campioni di Fia", text: "Nell’Abisso tra le Radici sconfiggiamo i campioni di Fia e la ritroviamo presso Godwyn, Principe della Morte." },
      { title: "Il sacromarchio", text: "Consegniamo a Fia il Marchio della Morte trovato sul corpo di Ranni. Fia vuole generare una runa per Coloro che vivono nella morte." },
      { title: "Il sogno e il necrodrago", text: "Entriamo nel sogno di Fia e sconfiggiamo il Necrodrago Fortissax. Raccogliamo la Runa riparatoria del Principe della morte." },
      { title: "La fine di Fia", text: "Il gemello di D uccide Fia. Lo troviamo accanto al suo corpo e ascoltiamo la sua vendetta; Red lo uccide e raccoglie il suo equipaggiamento e le vesti di Fia." },
    ],
    portrait: {
      imageUrl: "./concepts/fia-tavola-rotonda.png",
      imageAlt: "Fia seduta nella propria stanza alla Tavola Rotonda",
      imagePosition: "50% 20%",
    },
    gallery: [
      {
        imageUrl: "./concepts/pugnale-rovinato.png",
        imageAlt: "Il Pugnale Rovinato ricevuto da Fia, consunto e segnato da una fenditura nera",
        caption: "Pugnale Rovinato · da restituire al legittimo proprietario",
      },
    ],
    linkedConceptIds: ["fia", "rogier", "assassine-neri-coltelli", "notte-neri-coltelli", "pugnale-rovinato", "lord-della-morte", "d-cacciatore", "fortissax", "abisso-tra-le-radici"],
  },
  {
    id: "roderika",
    title: "Crisalidi",
    npc: "Roderika",
    region: "Grantempesta",
    status: "conclusa",
    summary:
      "Dopo aver scoperto il destino dei suoi compagni, Roderika riconosce il proprio potenziale come Spirit Tuner e trova un nuovo scopo sotto la guida di Hewg.",
    lastSeen: {
      location: "Tavola Rotonda",
      note: "Studia come Spirit Tuner sotto la guida del Maestro Fabbro Hewg.",
    },
    steps: [
      {
        title: "Il messaggio per i suoi uomini",
        text: "Roderika ci chiede di portare un messaggio ai suoi uomini a Grantempesta.",
      },
      {
        title: "Il cumulo di cadaveri",
        text: "Troviamo i suoi uomini nel cumulo di cadaveri utilizzati per gli innesti.",
      },
      {
        title: "Un nuovo scopo",
        text: "Roderika comprende il proprio potenziale come Spirit Tuner e inizia a coltivarlo sotto la guida di Hewg, trovando un nuovo scopo dopo il destino terribile dei suoi compagni.",
      },
    ],
    portrait: {
      imageUrl: "./concepts/roderika.jpg",
      imageAlt: "Roderika con il mantello rosso all’interno della capanna",
      imagePosition: "50% 25%",
    },
    linkedConceptIds: ["roderika", "godrick-innestato", "hewg", "spiriti"],
  },
  {
    id: "d",
    title: "La doppia faccia",
    npc: "D, cacciatore di non morti",
    region: "Abisso tra le Radici",
    status: "conclusa",
    summary:
      "Il gemello di D aiuta Red contro i gargoyle, uccide Fia nell’Abisso e viene ucciso da Red.",
    lastSeen: {
      location: "Abisso tra le Radici, Trono del Principe della Morte",
      note: "Il gemello uccide Fia; Red lo uccide e recupera il suo equipaggiamento.",
    },
    steps: [
      {
        title: "L’avvertimento di D",
        text: "D ci mette in guardia dal marinaio non morto.",
      },
      {
        title: "Il marinaio sconfitto",
        text: "Affrontiamo e uccidiamo il marinaio non morto.",
      },
      {
        title: "L’incontro con Gurranq",
        text: "D ci indirizza verso Gurranq, la bestia ecclesiastica. Lo abbiamo raggiunto e incontrato.",
      },
      {
        title: "Il pugnale rovinato",
        text: "D riconosce il pugnale ricevuto da Fia, dice di sapere bene di chi è e si offre di restituirlo lui stesso.",
      },
      {
        title: "La morte di D",
        text: "Poco dopo lo troviamo morto, trafitto dal morbo mortale. Fia è accanto al cadavere e rivendica il gesto.",
      },
      {
        title: "Il fratello minore",
        text: "Nella sua ultima lettera Rogier rivela che il fratello minore di D dorme in un acquedotto presso Nokron e che avrebbe sostato davanti al Principe della Morte.",
      },
      {
        title: "L’Armatura gemella",
        text: "Troviamo il gemello rannicchiato nell’acquedotto e gli consegniamo l’armatura appartenuta a D.",
      },
      {
        title: "Contro i Gargoyle",
        text: "Poco più avanti il gemello risponde alla chiamata e combatte al nostro fianco contro i Gargoyle.",
      },
      { title: "La vendetta e la fine", text: "Il gemello di D raggiunge Fia nell’Abisso tra le Radici e la uccide. Red ascolta il suo discorso, lo uccide e recupera l’Armatura gemella e la Spada inscindibile." },
    ],
    portrait: {
      imageUrl: "./concepts/d.jpg",
      imageAlt: "D con l’armatura gemella e una seconda testa sulla spalla",
      imagePosition: "50% 20%",
    },
    linkedConceptIds: [
      "d-cacciatore",
      "coloro-che-vivono-nella-morte",
      "gurranq",
      "pugnale-rovinato",
      "fia",
      "lord-della-morte",
      "morbo-mortale",
      "rogier",
      "citta-eterna",
    ],
  },
  {
    id: "kenneth",
    title: "Successione",
    npc: "Kenneth Haight",
    region: "Sepolcride",
    status: "in-corso",
    summary:
      "Abbiamo liberato il forte di Kenneth. Ora attende un degno erede al trono di Sepolcride.",
    lastSeen: {
      location: "Forte Haight",
    },
    steps: [
      {
        title: "Il forte liberato",
        text: "Liberiamo il forte di Kenneth.",
      },
      {
        title: "In attesa di un erede",
        text: "Kenneth aspetta un degno erede al trono di Sepolcride. Non abbiamo ancora un candidato da indicargli.",
      },
    ],
    nextStep: {
      text: "Individuare un possibile erede degno del trono di Sepolcride.",
      hypothetical: true,
    },
    portrait: {
      imageUrl: "./concepts/kenneth-haight.png",
      imageAlt:
        "Kenneth Haight, nobile dai capelli chiari e dagli occhi dorati",
      imagePosition: "50% 16%",
    },
    linkedConceptIds: ["kenneth-haight"],
  },
  {
    id: "gurranq",
    title: "Consumare la morte",
    npc: "Gurranq, bestia ecclesiastica",
    region: "Dracotumulo",
    status: "in-corso",
    summary:
      "Abbiamo consegnato altre radici mortali a Gurranq. La sua fame lo ha reso aggressivo; calmato lo scontro, chiede ancora morte da consumare.",
    lastSeen: {
      location: "Santuario Ferino, Dracotumulo",
    },
    destination: {
      location: "Santuario Ferino",
      note: "Dove portare a Gurranq le radici mortali trovate.",
    },
    steps: [
      {
        title: "Incontro al Santuario Ferino",
        text: "Incontriamo Gurranq, la bestia ecclesiastica, al Santuario Ferino nel Dracotumulo.",
      },
      {
        title: "L’occhio e il sigillo",
        text: "Gurranq ci consegna un occhio per trovare le radici mortali e il Sigillo artiglio. Leggiamo le descrizioni dei due oggetti.",
      },
      {
        title: "La piaga delle radici",
        text: "Scopriamo che le radici mortali si diffusero dopo la congiura dei Neri Coltelli e che in seguito apparvero Coloro che vivono nella morte. Red ipotizza che farle consumare tutte a Gurranq possa porre fine ai non morti, ma non è ancora confermato.",
      },
      { title: "La fame si risveglia", text: "Consegniamo altre radici mortali. Dopo la quarta, Gurranq diventa aggressivo; lo affrontiamo finché si calma e ci supplica di fermarci, riconoscendo il proprio appetito e il proprio peccato." },
      { title: "Il quinto dono", text: "Dopo avergli consegnato un’altra radice, Gurranq ci ringrazia, parla della morte come del proprio peccato e ci concede i suoi artigli. Otteniamo l’incantesimo Artiglio Ferino; la bestia chiede ancora radici." },
    ],
    nextStep: {
      text: "Trovare altre radici mortali e consegnarle a Gurranq.",
      hypothetical: false,
    },
    portrait: {
      imageUrl: "./concepts/gurranq.webp",
      imageAlt: "Gurranq, la bestia ecclesiastica del Santuario Ferino",
      imagePosition: "50% 35%",
    },
    linkedConceptIds: ["gurranq", "d-cacciatore", "radici-mortali", "coloro-che-vivono-nella-morte", "notte-neri-coltelli"],
  },
  {
    id: "edgar-irina",
    title: "Insurrezione",
    npc: "Edgar e Irina",
    region: "Penisola del Pianto e Liurnia",
    status: "conclusa",
    summary:
      "Dopo la morte di Irina, Edgar perde il senno e diventa un vendicatore assetato di sangue. Lo uccidiamo in una capanna di Liurnia.",
    lastSeen: {
      location: "Capanna del Vendicatore, Liurnia",
      note: "Edgar ci attacca e muore nello scontro. La storia di padre e figlia è terminata.",
    },
    steps: [
      {
        title: "La lettera di Irina",
        text: "Irina ci racconta della rivolta a Castel Morne e ci affida una lettera per suo padre Edgar, rimasto a difendere la fortezza.",
      },
      {
        title: "Edgar a Castel Morne",
        text: "Consegniamo la lettera a Edgar. Ci dona un ramoscello, ma resta nella fortezza per adempiere al proprio dovere.",
      },
      {
        title: "La morte di Irina",
        text: "Ritroviamo Irina morta al Ponte dei Sacrifici. Accanto al corpo c’è un’arma usata dalle Progenie. La sua storia si conclude qui.",
      },
      {
        title: "La promessa di Edgar",
        text: "Al Ponte dei Sacrifici, Edgar dice che vendicherà sua figlia. La sua storia resta aperta; non sappiamo ancora dove si dirigerà.",
      },
      {
        title: "Edgar il Vendicatore",
        text: "Ritroviamo Edgar presso una capanna di Liurnia, circondato dai corpi delle persone che ha ucciso. Ha perso il senno, ci assale e lo uccidiamo nello scontro.",
      },
      {
        title: "L’Uva di Shabriri",
        text: "Edgar lascia un’Uva di Shabriri. Il legame con la Frenesia è plausibile, ma resta un’ipotesi.",
      },
    ],
    portrait: {
      imageUrl: "./concepts/edgar-vendicatore.webp",
      imageAlt: "Edgar il Vendicatore combatte presso una capanna di Liurnia",
      imagePosition: "50% 28%",
    },
    gallery: [
      {
        imageUrl: "./concepts/irina.png",
        imageAlt: "Irina seduta presso il Ponte dei Sacrifici",
        caption: "Irina al nostro primo incontro",
      },
      {
        imageUrl: "./concepts/edgar.png",
        imageAlt: "Edgar il castellano in armatura sulle mura di Castel Morne",
        caption: "Edgar prima della morte di Irina",
      },
    ],
    linkedConceptIds: ["edgar-castellano", "irina", "castel-morne", "frenesia", "hyetta"],
  },
  {
    id: "nepheli",
    title: "Via col vento",
    npc: "Nepheli Loux",
    region: "Grantempesta, Liurnia e Tavola Rotonda",
    status: "in-corso",
    summary:
      "Dopo il massacro degli Albinauri, Gideon ripudia Nepheli. Alla Tavola Rotonda le consegniamo le ceneri del Re Falco.",
    lastSeen: {
      location: "Tavola Rotonda",
    },
    steps: [
      {
        title: "La richiesta di Nepheli",
        text: "Nepheli si presenta come Senzaluce e guerriera, arrivata per ordine del padre. Ci chiede aiuto per liberare Grantempesta dalla sozzura compiuta da Godrick.",
      },
      {
        title: "Combattere insieme",
        text: "Evochiamo Nepheli e combattiamo insieme contro Godrick.",
      },
      {
        title: "Godrick ucciso",
        text: "Uccidiamo Godrick, portando a termine l’obiettivo indicato da Nepheli.",
      },
      {
        title: "Il padre adottivo",
        text: "Ritroviamo Nepheli alla Tavola Rotonda e scopriamo che Gideon è suo padre adottivo. Nepheli continuerà a svolgere incarichi per lui ed è pronta ad aiutarci ancora in battaglia.",
      },
      {
        title: "La pista del Re Falco",
        text: "Troviamo le ceneri dell’antico Re Falco di Grantempesta. Poiché Nepheli condanna Godrick per aver insozzato i venti della fortezza, annotiamo un possibile legame da verificare.",
      },
      {
        title: "La pozione di Seluvis",
        text: "Seluvis ci affida una pozione destinata a Nepheli. Gideon suggerisce di consegnargliela perché possa eliminarla di nascosto, poi riferire a Seluvis che il piano è riuscito. Non sappiamo ancora se voglia soltanto proteggere la figlia adottiva o perseguire un altro scopo.",
      },
      {
        title: "Il villaggio degli Albinauri",
        text: "Troviamo Nepheli sconvolta dal massacro. La violenza le ricorda ciò che vide da bambina. Oggi può combattere per chi ha subito il sopruso. Sconfiggiamo l’Ammazzapresagi.",
      },
      {
        title: "Il ripudio",
        text: "Alla Tavola Rotonda, Gideon tratta Nepheli come una pedina ormai inutile. Lei dice di aver ucciso i suoi uomini e di essere stata ripudiata. Sapere chi ordinò il massacro la porta a dubitare della sua promessa di difendere i più deboli.",
      },
      {
        title: "Le ceneri del Re Falco",
        text: "Consegniamo a Nepheli le ceneri. Pur dicendo di non percepire gli spiriti come Roderika, riconosce l’odore dell’antica tempesta e ricorda il suo primo falco.",
      },
    ],
    nextStep: {
      text: "Resta da capire come proseguirà la storia di Nepheli dopo la consegna delle ceneri.",
      hypothetical: true,
    },
    trainerAdvice: "Se ne parla dopo la capitale.",
    portrait: {
      imageUrl: "./concepts/nepheli.png",
      imageAlt: "Nepheli Loux con abiti da guerriera e una grande ascia",
      imagePosition: "50% 22%",
    },
    gallery: [
      { imageUrl: "./concepts/ammazzapresagi.png", imageAlt: "L’Ammazzapresagi armato di due lame", caption: "L’Ammazzapresagi del villaggio degli Albinauri" },
    ],
    linkedConceptIds: [
      "nepheli-loux",
      "godrick-innestato",
      "senzaluce",
      "hoarah-loux",
      "gideon-ofnir",
      "antica-grantempesta",
      "seluvis",
    ],
  },
  {
    id: "diallos",
    title: "Vocazione",
    npc: "Diallos Hoslow",
    region: "Tavola Rotonda, Liurnia e Villa Vulcano",
    status: "in-corso",
    summary:
      "Diallos si pente di aver rinunciato alla vendetta e disonorato gli Hoslow senza ottenere nulla.",
    lastSeen: {
      location: "Villa Vulcano, Monte Gelmir",
      note: "Diallos dubita del cammino intrapreso e chiede tempo per riflettere.",
    },
    steps: [
      {
        title: "La ricerca di Lanya",
        text: "Incontriamo Diallos alla Tavola Rotonda. Ci chiede aiuto per trovare la sua serva Lanya.",
      },
      {
        title: "Il giuramento degli Hoslow",
        text: "Nel centro di Liurnia Diallos chiama Lanya invano. Ci chiede dove si nascondano i ribelli che danno la caccia ai propri simili e che ritiene responsabili di ciò che è accaduto alla sua serva. Giura di vendicarla appellandosi al motto della sua casata.",
      },
      { title: "Il cammino di Tanith", text: "Ritroviamo Diallos a Villa Vulcano. Dice che la vendetta non è la risposta e che Tanith vede in lui la stoffa del campione; accetta che quella strada sia macchiata, nonostante il dolore per Lanya." },
      { title: "Il rimorso", text: "Diallos ammette che, pur avendo sporcato le proprie mani, non ha ottenuto nulla. Si pente di aver rinunciato alla vendetta e di aver disonorato la sua casata." },
    ],
    nextStep: { text: "Continuare gli incarichi di Villa Vulcano.", hypothetical: false },
    trainerAdvice: "Se scompare Diallos, qualcuno aveva detto di cercare un uomo con mani delicate: ricordi?",
    portrait: {
      imageUrl: "./concepts/diallos.png",
      imageAlt: "Diallos con l’armatura decorata della casata Hoslow",
      imagePosition: "50% 20%",
    },
    linkedConceptIds: ["diallos"],
  },
  {
    id: "patches",
    title: "Con amici come questi",
    npc: "Patches",
    region: "Sepolcride e Monte Gelmir",
    status: "in-corso",
    summary: "Patches è a Villa Vulcano: ci affida una caccia e sconfiggiamo Tragoth.",
    lastSeen: {
      location: "Villa Vulcano, Monte Gelmir",
      note: "Patches commercia nella villa e ci ha affidato un incarico.",
    },
    steps: [
      {
        title: "Il forziere nella grotta",
        text: "Apriamo un forziere nella Grotta di Acquafosca e Patches ci aggredisce accusandoci di furto.",
      },
      {
        title: "La resa di Patches",
        text: "Durante lo scontro Patches si arrende. Lo risparmiamo e al nostro ritorno lo troviamo alla guida del suo emporio.",
      },
      {
        title: "La trappola di trasferimento",
        text: "Patches ci indirizza verso un altro forziere: aprendolo veniamo teletrasportati a Tetrobosco, senza poter viaggiare rapidamente finché non troviamo un luogo di grazia.",
      },
      {
        title: "Ritorno alla grotta",
        text: "Torniamo da Patches dopo la trappola. Si mostra sorpreso di vederci vivi e tratta l’inganno come una lezione, poi riprende i suoi affari.",
      },
      { title: "Le pietre arcobaleno", text: "Sul Monte Gelmir seguiamo le pietre arcobaleno: Patches ci tira un calcio e ci fa cadere nel burrone. Torniamo da lui; si scusa, ci insegna il gesto «Calmati» e sostiene che a Villa Vulcano i Senzaluce vengano cacciati come animali." },
      { title: "Un incarico per Patches", text: "Ritroviamo Patches a Villa Vulcano. Ci consegna una lettera con un incarico di caccia: sconfiggiamo Tragoth." },
    ],
    nextStep: { text: "Confermare a Patches di aver battuto Tragoth.", hypothetical: false },
    portrait: {
      imageUrl: "./concepts/patches.png",
      imageAlt: "Primo piano di Patches, mercante calvo dal volto segnato",
      imagePosition: "50% 32%",
    },
    linkedConceptIds: ["patches"],
  },
  {
    id: "yura",
    title: "Il cacciatore solitario",
    npc: "Yura, cacciatore di Dita Sanguinanti",
    region: "Sepolcride, Liurnia e Altus",
    status: "conclusa",
    summary: "Yura muore alla Seconda Chiesa di Marika dopo essere stato ferito da Eleonora, che sconfiggiamo.",
    lastSeen: { location: "Seconda Chiesa di Marika, Altus", note: "Yura, ferito da Eleonora, la supplica di abbandonare il sangue corrotto." },
    steps: [
      {
        title: "Un incontro non registrato",
        text: "Abbiamo perso il dialogo introduttivo di Yura e non ne annotiamo il contenuto.",
      },
      {
        title: "L’invasione di Nerijus",
        text: "Il Dito Sanguinante Nerijus ci invade lungo il corso di Acquafosca. Yura entra nello scontro e ci aiuta a sconfiggerlo.",
      },
      {
        title: "Il cacciatore di Dita Sanguinanti",
        text: "Dopo lo scontro Yura loda la nostra sopravvivenza e si presenta. Descrive le Dita Sanguinanti come Senzaluce soggiogati da un sangue corrotto: fanatici che cacciano i propri simili e con cui, secondo lui, non è più possibile ragionare.",
      },
      {
        title: "Il segno ai cancelli di Raya Lucaria",
        text: "Rispondiamo al segno di Yura e lo aiutiamo a sconfiggere il Dito Sanguinante Assassino di Montecorvo. Yura ci ringrazia e ci mette in guardia da Eleonora: la considera la più letale delle Dita Sanguinanti, ma ancora una fiera cavaliera. Se la incontriamo, ci consiglia di fuggire.",
      },
      { title: "La Seconda Chiesa di Marika", text: "Troviamo Yura ferito mortalmente da Eleonora. Prima di morire la implora di non cedere al sangue corrotto. Sconfiggiamo Eleonora e otteniamo la sua spada gemella e la Lacrima di cristallo purificante." },
    ],
    portrait: {
      imageUrl: "./concepts/yura.jpg",
      imageAlt: "Yura con il grande cappello di ferro dopo lo scontro con Nerijus",
      imagePosition: "22% 50%",
    },
    linkedConceptIds: ["yura"],
  },
  {
    id: "hyetta",
    title: "Grant Us Eyes",
    npc: "Hyetta",
    region: "Liurnia Lacustre",
    status: "in-corso",
    summary:
      "Al Ponte della Città del Cancello abbiamo dato a Hyetta un’altra Uva di Shabriri e le abbiamo rivelato che si tratta di occhi umani. La scoperta l’ha sconvolta.",
    lastSeen: {
      location: "Ponte della Città del Cancello, Liurnia Lacustre",
      note: "È rimasta vicino alla grazia dopo aver scoperto la vera natura delle uve.",
    },
    steps: [
      {
        title: "Una fanciulla dal volto noto",
        text: "Incontriamo Hyetta dopo la morte di Irina. È cieca e il suo aspetto è identico a quello della giovane della Penisola del Pianto.",
      },
      {
        title: "Le Uve di Shabriri",
        text: "Hyetta ci chiede uve per farsi guidare verso una luce lontana. Scopriamo che si tratta di bulbi oculari ingialliti e marci, strappati da alcuni fedeli per essere donati a lei.",
      },
      {
        title: "Rovine Purificate",
        text: "L’ultima volta incontriamo Hyetta presso le Rovine Purificate di Liurnia Lacustre.",
      },
      {
        title: "La verità sulle uve",
        text: "Ritroviamo Hyetta presso il Ponte della Città del Cancello. Dopo un’altra uva le diciamo che sono occhi umani: reagisce con disgusto e malessere.",
      },
    ],
    nextStep: {
      text: "Esaurire il dialogo con Hyetta nell’ultima posizione.",
      hypothetical: false,
    },
    trainerAdvice: "Consegnale l’occhio di Vyke.",
    portrait: {
      imageUrl: "./concepts/hyetta.jpg",
      imageAlt: "Primo piano di Hyetta con gli occhi coperti da una benda",
      imagePosition: "50% 24%",
    },
    gallery: [
      {
        imageUrl: "./concepts/hyetta-grapes-fanart.jpg",
        imageAlt: "Fanart di Hyetta che regge un occhio simile a un’uva",
        caption: "Hyetta e le Uve di Shabriri · fanart",
      },
      {
        imageUrl: "./concepts/uva-shabriri.png",
        imageAlt: "Un bulbo oculare ingiallito e deformato chiamato Uva di Shabriri",
        caption: "Uva di Shabriri",
      },
    ],
    linkedConceptIds: ["hyetta", "irina", "liurnia-lacustre", "vyke", "frenesia"],
  },
  {
    id: "thops",
    title: "Un maestro senza allievo",
    npc: "Thops",
    region: "Liurnia Lacustre",
    status: "conclusa",
    summary:
      "Consegnata la seconda Chiave di scintipietra, Thops torna a Raya Lucaria e completa una barriera degna di una nuova Epitome. Lo ritroviamo morto alla sua scrivania.",
    lastSeen: {
      location: "Accademia di Raya Lucaria",
      note: "Giace senza vita alla sua scrivania, accanto alla stregoneria che ha creato.",
    },
    steps: [
      {
        title: "Incontro alla Chiesa di Irith",
        text: "Incontriamo Thops, studente di Raya Lucaria rimasto fuori dai cancelli dopo lo Shattering.",
      },
      {
        title: "Una piccola donazione",
        text: "Gli doniamo dieci rune. Thops si presenta e mantiene la promessa di insegnarci i pochi incantesimi, piuttosto deboli, che conosce.",
      },
      {
        title: "I sigilli dell’Accademia",
        text: "Thops spiega che Raya Lucaria dichiarò la propria neutralità nello Shattering e sigillò i cancelli orientale e meridionale. Senza una Chiave di scintipietra non è possibile entrare né proseguire verso la capitale.",
      },
      {
        title: "Una chiave anche per Thops",
        text: "Ci chiede di cercare una Chiave di scintipietra e, se ne troveremo una seconda dopo aver sistemato i nostri affari, di donargliela per permettergli di tornare all’Accademia.",
      },
      {
        title: "La prima chiave",
        text: "Troviamo una Chiave di scintipietra che ci permette di entrare a Raya Lucaria. Thops rifiuta di prenderla e insiste perché usiamo noi questa occasione; accetterebbe soltanto un secondo esemplare.",
      },
      {
        title: "Il ritorno all’Accademia",
        text: "Gli consegniamo una seconda chiave. In lacrime per la gioia, Thops ci ringrazia e parte finalmente per Raya Lucaria.",
      },
      {
        title: "Una nuova Epitome",
        text: "Lo ritroviamo morto alla sua scrivania. Prima di morire ha completato la Barriera di Thops, capace di deviare stregonerie e incantesimi: una scoperta che le generazioni future riterranno degna di una nuova Epitome.",
      },
    ],
    portrait: {
      imageUrl: "./concepts/thops.jpg",
      imageAlt: "Thops seduto su una panca con le vesti da studioso di scintipietra",
      imagePosition: "50% 34%",
    },
    gallery: [
      {
        imageUrl: "./concepts/barriera-thops.png",
        imageAlt: "Icona della Barriera di Thops",
        caption: "Barriera di Thops · la sua eredità accademica",
      },
    ],
    linkedConceptIds: ["thops", "accademia-raya-lucaria", "scintipietra", "liurnia-lacustre"],
  },
  {
    id: "rya",
    title: "Family’s complicated",
    npc: "Zorayas (Rya)",
    region: "Liurnia Lacustre e Villa Vulcano",
    status: "in-corso",
    summary:
      "Zorayas scopre la propria origine e chiede a Red di ucciderla. Red le dà il Tonico dell’oblio e riferisce la scelta a Tanith.",
    lastSeen: {
      location: "Villa Vulcano, oltre il Tempio di Eiglay",
      note: "Zorayas si addormenta dopo aver bevuto il Tonico dell’oblio.",
    },
    steps: [
      {
        title: "L’esploratrice di Liurnia",
        text: "Incontriamo Rya nel centro di Liurnia. La sua pelle chiarissima e la postura fortemente curva la rendono immediatamente riconoscibile.",
      },
      {
        title: "Il medaglione rubato",
        text: "Rya racconta che qualcuno le ha sottratto un medaglione e ci chiede di recuperarlo. Il responsabile dovrebbe trovarsi poco distante.",
      },
      {
        title: "Il Mercante di gamberi",
        text: "Troviamo il ladro presso una baracca di Liurnia e recuperiamo il medaglione, decorato con il ritratto di una donna dall’aspetto dignitoso proveniente da un paese straniero.",
      },
      {
        title: "L’invito di Villa Vulcano",
        text: "Restituiamo il medaglione. Rya rivela di servire Lady Tanith di Villa Vulcano e, giudicandoci adatti alla sua famiglia di campioni, ci consegna un invito ufficiale.",
      },
      {
        title: "Due vie verso Altus",
        text: "Rya ci invita a raggiungere l’Altopiano di Altus. Oltre al Grande Montacarichi di Dectus, segnala un vecchio tunnel che attraversa la rupe alla base della valle.",
      },
      { title: "Di nuovo insieme alla villa", text: "Ritroviamo Rya a Villa Vulcano. Dopo il primo incarico confida di sentire oltre le pareti un respiro o uno strisciare di scaglie, poi attribuisce i rumori alla stanchezza." },
      { title: "Il segreto di Zorayas", text: "Dopo il secondo incarico scopriamo la vera forma di Rya: è una donna serpente di nome Zorayas. Ci chiede di custodire il segreto. Tanith conferma di essere sua madre adottiva e ci chiede di essere gentili con lei." },
      { title: "Il Tempio di Eiglay", text: "Esploriamo Villa Vulcano e sconfiggiamo il Nobile Sacriderma nel Tempio di Eiglay. Sull’altare raccogliamo l’Amnio di serpente." },
      { title: "Le origini di Zorayas", text: "Mostriamo l’Amnio a Zorayas. Lei lo riconosce come parte della madre naturale e vuole scoprire come nacque e incontrò Tanith." },
      { title: "Il Tonico dell’oblio", text: "Zorayas scompare e Tanith ci affida un tonico per risparmiarle il dolore. Ritrovata nella villa, Zorayas racconta di essere nata da un orrendo rituale e ci chiede di ucciderla. Red le dà il tonico e Zorayas si addormenta." },
      { title: "Le parole di Tanith", text: "Parliamo con Tanith dopo la scelta. Ringrazia Red e si dice una madre dal cuore troppo fragile." },
    ],
    portrait: {
      imageUrl: "./concepts/zorayas.jpg",
      imageAlt: "Fan art di Zorayas nella sua forma serpentina con mantello verde",
      imagePosition: "50% 38%",
    },
    gallery: [
      {
        imageUrl: "./concepts/mercante-gamberi.webp",
        imageAlt: "Il mercante di gamberi accovacciato accanto a una grande pentola a Liurnia",
        caption: "Il ladro del medaglione",
      },
    ],
    linkedConceptIds: ["rya", "liurnia-lacustre", "mercante-gamberi", "medaglione-dectus", "tanith", "monte-gelmir", "nobile-sacriderma"],
  },
  {
    id: "ehi-cuggi",
    title: "EHI CUGGI",
    npc: "Vasi di Vasburgo",
    region: "Liurnia Lacustre",
    status: "in-corso",
    summary:
      "A Vasburgo un piccolo vaso ci chiama cuggino e ci propone di diventare Potentato. Dopo l’attacco ai vasi, l’assoluzione alla Chiesa dei Voti ha salvato la storia dalla chiusura prematura.",
    lastSeen: {
      location: "Vasburgo, Liurnia Lacustre",
      note: "Il piccolo vaso resta nel villaggio e ci invita a tornare a trovarlo.",
    },
    destination: {
      location: "Non ancora nota",
    },
    steps: [
      {
        title: "Arrivo a Vasburgo",
        text: "Raggiungiamo un villaggio abitato da vasi pacifici, che non mostrano ostilità al nostro arrivo.",
      },
      {
        title: "L’attacco ai vasi",
        text: "Red attacca i vasi di Vasburgo e i superstiti diventano ostili: la storia del villaggio sembra interrompersi.",
      },
      {
        title: "Assoluzione",
        text: "Alla Chiesa dei Voti chiediamo l’assoluzione dei peccati per l’attacco ai vasi: la storia di Vasburgo torna aperta.",
      },
      {
        title: "Il piccolo cuggino",
        text: "Un piccolo vaso ci accoglie chiamandoci cuggino, un nomignolo affettuoso in stile bro, e ci chiede se vogliamo diventare il nuovo Potentato, termine arcaico per vasaio. Accettiamo e ci sottopone alla prova delle mani: le nostre non sono abbastanza lisce e scivolose, così rifiuta, ma resta amichevole e ci invita a tornare.",
      },
      {
        title: "Fiori e zio Alexander",
        text: "Il vaso ci segnala i fiori rari del villaggio che possiamo raccogliere e ci parla dello zio Alexander, partito per diventare campione. Ci chiede di farci insegnare a combattere da lui se lo incontriamo. Confessa di essere anche lui un vaso guerriero e di voler un giorno lasciare il villaggio.",
      },
    ],
    nextStep: {
      text: "Trovare qualcuno con mani più lisce e adatte a diventare Potentato. Non abbiamo ancora un nome o un luogo da seguire.",
      hypothetical: true,
    },
    portrait: {
      imageUrl: "./concepts/vasburgo-vaso.webp",
      imageAlt: "Un piccolo vaso senziente seduto fra i fiori di Vasburgo",
      imagePosition: "30% 46%",
    },
    linkedConceptIds: ["liurnia-lacustre", "chiesa-dei-voti", "miriel", "alexander-vaso-guerriero"],
  },
  {
    id: "valchiria",
    title: "Valchiria",
    npc: "Gowry e Millicent",
    region: "Caelid e Altopiano di Altus",
    status: "in-corso",
    summary: "A Dominula Millicent ci racconta di aver ripreso a usare la spada grazie alla protesi e si offre di aiutarci in battaglia.",
    lastSeen: { location: "Dominula, villaggio dei mulini", note: "Ritroviamo Millicent dove abbiamo sconfitto l’Apostolo Sacriderma." },
    destination: { location: "A nord, oltre l’Albero Madre", note: "Millicent pensa che Malenia si trovi nelle terre oltre l’albero." },
    steps: [
      {
        title: "La capanna di Gowry",
        text: "Incontriamo Gowry, un anziano incappucciato e vestito di rosso, nella sua capanna. Si presenta come un grande saggio e promette di rivelarci il segreto di Sellia se accetteremo di aiutarlo.",
      },
      {
        title: "La richiesta",
        text: "Gowry ci chiede di curare, o almeno alleviare, le sofferenze di Millicent. Afferma che la marcescenza non ha cura, ma che un ago d’oro puro perduto nella Palude di Aeonia può aiutarla.",
      },
      {
        title: "Millicent",
        text: "Troviamo Millicent nella chiesa sopra Sellia. La sua carne è tormentata dalla marcescenza scarlatta e lei ci invita ad andarcene, definendola una maledizione con cui gli uomini non dovrebbero interferire. Gli uomini-insetto attorno alla chiesa non sembrano aggredirla: paiono piuttosto proteggerla.",
      },
      {
        title: "Il veterano al centro di Aeonia",
        text: "Sconfiggiamo il Comandante O’Neil, che evoca e rinvigorisce i propri cavalieri sotto uno stendardo rosso. Alla sua caduta recuperiamo l’ago d’oro puro spezzato.",
      },
      {
        title: "L’ago riparato",
        text: "Consegnato l’ago a Gowry, il saggio mantiene la promessa e ci rivela il segreto di Sellia, poi ripara lo strumento. La descrizione dell’ago rivela che fu creato per ostacolare l’intromissione delle divinità esterne e arrestare il morbo.",
      },
      {
        title: "La marcescenza si quieta",
        text: "Millicent accetta di conficcare l’ago nel proprio corpo. Al risveglio la marcescenza ha smesso di contorcersi, gli incubi sono cessati e lei può muoversi liberamente. Ci dona il Cimelio della portatrice di protesi e decide di partire, guidata da ricordi ancora indistinti del proprio destino.",
      },
      {
        title: "Un addio senza memoria",
        text: "Millicent visita la capanna di Gowry perché il luogo le sembra familiare, ma la trova vuota e non ricorda chi sperasse di incontrare. Gowry racconta di averla trovata neonata ad Aeonia, la chiama una delle proprie figlie e ci chiede di proteggerla durante il viaggio.",
      },
      {
        title: "Millicent al confine di Altus",
        text: "Durante uno scontro con un boss al confine dell’Altopiano di Altus evochiamo Millicent, che combatte al nostro fianco. La sua presenza conferma che il viaggio l’ha portata verso questa regione.",
      },
      { title: "Sulle tracce di Malenia", text: "A nord delle Rovine di Lux ritroviamo Millicent. La marcescenza è quieta; segue il percorso di Malenia dopo lo scontro con Radahn e vorrebbe incontrarla. Pensa che sia a nord, oltre l’Albero Madre." },
      { title: "La protesi della valchiria", text: "A Castellombroso troviamo la protesi aurea della valchiria e la consegniamo a Millicent. Lei spera di poter tornare a impugnare una spada e aiutarci in battaglia." },
      { title: "Millicent a Dominula", text: "Ritroviamo Millicent dove abbiamo sconfitto l’Apostolo Sacriderma. La protesi le sembra parte di sé anche quando usa la spada; sicura della propria abilità, ci invita a chiamarla in battaglia, il solo modo in cui sente di poterci ringraziare." },
    ],
    nextStep: { text: "Ritrovare Millicent durante il viaggio.", hypothetical: false },
    portrait: {
      imageUrl: "./quests/millicent.png",
      imageAlt: "Millicent accasciata nella chiesa, debilitata dalla marcescenza scarlatta",
      imagePosition: "50% 34%",
    },
    gallery: [
      {
        imageUrl: "./quests/gowry.png",
        imageAlt: "Gowry anziano, incappucciato e vestito di rosso, seduto nella propria capanna",
        caption: "Gowry nella sua capanna",
        imagePosition: "50% 30%",
      },
      {
        imageUrl: "./concepts/cimelio-portatrice-protesi.png",
        imageAlt: "Il Cimelio della portatrice di protesi donato da Millicent",
        caption: "Cimelio della portatrice di protesi · il dono di Millicent",
        imagePosition: "50% 50%",
      },
    ],
    linkedConceptIds: ["millicent", "marcescenza", "palude-aeonia", "sellia", "comandante-oneil", "cavalieri-marcescenti", "castellombroso"],
  },
  {
    id: "terra-promessa",
    title: "Terra Promessa",
    npc: "Albus e Latenna",
    region: "Liurnia e Vette dei Giganti",
    status: "in-corso",
    summary: "Albus affida a Red metà del medaglione segreto. Latenna chiede di essere accompagnata alla terra dell’Albero Sacro di Miquella.",
    lastSeen: { location: "Grotta a ovest delle Rovine di Laskyar", note: "Latenna ha salutato Lobo e ora viaggia con Red come spirito." },
    destination: { location: "Albero Sacro di Miquella", note: "Le due metà del medaglione aprono un percorso nascosto al Grande Montacarichi di Rold." },
    steps: [
      {
        title: "Il vaso di Albus",
        text: "Nel villaggio devastato troviamo il vecchio Albus nascosto sotto le sembianze di un vaso. Prima di morire ci affida la metà destra del Medaglione segreto dell’Albero Sacro, da tenere lontana dagli aggressori e mostrare a Latenna.",
      },
      {
        title: "L’attacco di Ensha",
        text: "Ensha ci assale alla Tavola Rotonda e viene sconfitto. Gideon sostiene che il suo servitore abbia agito d’impulso e, per scusarsi, ci indirizza da una donna albinaura nascosta a ovest delle Rovine di Laskyar.",
      },
      {
        title: "Latenna e Lobo",
        text: "Latenna ci scambia per un altro Senzaluce mandato a cercare il medaglione. Vedendo la metà di Albus si fida di Red, le chiede di accompagnarla all’Albero Sacro e indica Castel Sol come luogo in cui cercare l’altra metà. Si congeda dal suo lupo Lobo e sceglie di unirsi a noi come spirito evocabile.",
      },
    ],
    nextStep: { text: "Cercare l’altra metà a Castel Sol, sulle Vette dei Giganti. Latenna indica il Grande Montacarichi di Rold per raggiungere la regione.", hypothetical: false },
    trainerAdvice: "Se ne parla dopo la capitale.",
    portrait: { imageUrl: "./concepts/latenna.png", imageAlt: "Le ceneri di Latenna l’Albinaura" },
    gallery: [
      { imageUrl: "./concepts/medaglione-albero-sacro.png", imageAlt: "Metà destra del medaglione segreto dell’Albero Sacro", caption: "La metà destra affidata da Albus" },
    ],
    linkedConceptIds: ["albinauri", "profezia-leggidita", "gideon-ofnir", "miquella"],
  },
  {
    id: "cogito-ergo-sum", title: "Cogito ergo sum", npc: "Maschera d’Oro", region: "Altopiano di Altus", status: "in-corso",
    summary: "Abbiamo indicato a Corhyn dove trovare Maschera d’Oro; ora il chierico studia al suo fianco sul ponte di Altus.",
    lastSeen: { location: "Ponte crollato, Altopiano di Altus", note: "Corhyn ha raggiunto Maschera d’Oro e ne annota i movimenti delle dita." },
    steps: [{ title: "Il nobile sul ponte", text: "Incontriamo Maschera d’Oro sul ponte crollato di Altus. Indica in direzione della capitale." }, { title: "Corhyn ritrova il maestro", text: "Incontriamo Corhyn vicino alla mappa di Altus e gli indichiamo dove si trova Maschera d’Oro. Ritroviamo poi il chierico sul ponte al fianco del maestro, intento a registrare i movimenti delle sue dita." }],
    trainerAdvice: "Dentro la Capitale.",
    portrait: { imageUrl: "https://static.wikia.nocookie.net/eldenring/images/0/07/ER_NPC_Closeup_Goldmask.png/revision/latest?cb=20230712224626", imageAlt: "Il nobile Maschera d’Oro" },
    linkedConceptIds: ["goldmask", "corhyn", "leyndell"],
  },
  {
    id: "maledire-il-mondo", title: "Maledire il mondo", npc: "Mangiasterco", region: "Tavola Rotonda e Leyndell", status: "in-corso",
    summary: "Il Mangiasterco riconosce la maledizione del semenzaio e ci chiede di liberare il suo corpo nelle fogne sotto la capitale.",
    lastSeen: { location: "Tavola Rotonda", note: "La sua forma rossa ci consegna la chiave e indica il corpo imprigionato nelle fogne." },
    destination: { location: "Prigione nelle fogne sotto Leyndell", note: "Il Mangiasterco dice che il suo corpo fisico è incatenato lì." },
    steps: [
      { title: "Un ospite inquietante", text: "Incontriamo il Mangiasterco alla Tavola Rotonda, in una forma rossa simile a quella di un invasore. Parla di una maledizione e di una benedizione aborrita, poi ci minaccia se disturbiamo la sua quiete." },
      { title: "Il timore degli spiriti", text: "Roderika sente da lontano gli spiriti urlare e gemere di paura per una maledizione. Immagina la sofferenza inflitta a molte anime e ci chiede di stare lontani dal Mangiasterco." },
      { title: "La maledizione del semenzaio", text: "A Leyndell troviamo una maledizione del semenzaio su un cadavere legato a una sedia. La descrizione la attribuisce a un corpo ucciso e contaminato dal Mangiasterco: la maledizione impedisce all’anima di tornare all’Albero Madre." },
      { title: "La chiave delle fogne", text: "Il Mangiasterco sente l’odore della maledizione su di noi e ci chiede di liberare il suo corpo fisico dalla prigione nelle fogne sotto la capitale. Ci consegna la chiave e continua a minacciare di ucciderci e contaminare il nostro cadavere." },
    ],
    nextStep: { text: "Trovare il corpo imprigionato del Mangiasterco nelle fogne sotto la capitale.", hypothetical: false },
    trainerAdvice: "Controlla i pozzi nella capitale.",
    portrait: { imageUrl: "./quests/mangiasterco.png", imageAlt: "Il Mangiasterco in forma rossa alla Tavola Rotonda" },
    linkedConceptIds: ["mangiasterco", "roderika", "spiriti", "tavola-rotonda"],
  },
  {
    id: "recusants", title: "Recusants", npc: "Lady Tanith e i ribelli", region: "Villa Vulcano, Monte Gelmir", status: "in-corso",
    summary: "Completiamo il secondo incarico per Villa Vulcano. Tanith parla di Rykard e Bernahl ci affida una nuova caccia.",
    lastSeen: { location: "Villa Vulcano, Monte Gelmir", note: "Tanith, Rya, Diallos e Bernahl sono alla villa." },
    destination: { location: "Camera del lord, Villa Vulcano", note: "Lo spirito dice di avervi lasciato una lancia ammazza-serpenti." },
    steps: [
      { title: "La famiglia di Tanith", text: "Arriviamo a Villa Vulcano e incontriamo Lady Tanith. Accettiamo il suo invito a combattere contro l’Albero Madre e riceviamo la chiave del salotto. Nella villa ritroviamo Rya e Diallos e incontriamo Bernahl." },
      { title: "Il primo incarico", text: "Leggiamo la lettera della villa e portiamo a termine il primo incarico di assassinio. Tanith ci accoglie come membri a pieno titolo e ci ricompensa con la stregoneria Proiettile magmatico. Bernahl si presenta come ribelle e ci offre arti di guerra." },
      { title: "Oltre le pareti", text: "Scopriamo una galleria segreta che sembra condurre nelle zone proibite della villa. Rya ci parla di rumori di respiro o di scaglie oltre i muri." },
      { title: "La supplica dello spirito", text: "Uno spirito nel corridoio ci chiede di uccidere il grande serpente che ha divorato il pretore Rykard. Dice di aver lasciato una lancia ammazza-serpenti nella camera del lord e vuole risparmiare ulteriore disonore alle ambizioni di Rykard." },
      { title: "Il secondo incarico", text: "Invadiamo Rileigh e lo sconfiggiamo per conto della villa, ottenendo la Fiala di Crepus. Tanith ci ricompensa con la Lama osso di serpe e rivela che Rykard guida la ribellione. Bernahl ci consegna una lettera per cacciare alcuni dei primi Senzaluce della Tavola Rotonda." },
    ],
    nextStep: { text: "Completare altri incarichi e continuare a parlare con Zorayas.", hypothetical: false },
    portrait: { imageUrl: "./concepts/tanith.webp", imageAlt: "Lady Tanith nella sala di Villa Vulcano" },
    linkedConceptIds: ["monte-gelmir", "tanith", "rykard", "bernahl", "rya", "diallos"],
  },
];
