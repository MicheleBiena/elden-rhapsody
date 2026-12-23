# Workflow editoriale

Parti da [STATUS](STATUS.md), controlla `git status --short` e scegli la modalità dalla richiesta. I vincoli narrativi e le autorizzazioni sono in [POLICY](POLICY.md); comandi e prerequisiti in [TOOLKIT](TOOLKIT.md); chiusura in [VALIDATION](VALIDATION.md).

## Modalità

1. **Consultazione**: cerca informazioni richieste e rispondi; non modificare contenuti narrativi.
2. **Preparazione**: ricevuti luoghi o un resoconto preliminare, prepara candidati, collegamenti possibili e domande mirate. Puoi aggiornare cache ed evidenze esplicite; non modificare contenuti pubblici.
3. **Proposta**: dalle scoperte confermate prepara un insieme identificabile di aggiunte e modifiche a fascicoli, quest e fili, distinguendo ciò che è già documentato. Attendi l'approvazione dell'insieme prima di implementarlo.
4. **Implementazione**: applica il perimetro approvato, verifica e riferisci. Un'istruzione esplicita di implementare una proposta identificabile è approvazione; non serve una domanda per ogni operazione tecnica. Presenta separatamente eventuali nuove modifiche narrative fuori perimetro.

Non richiedere un formato completo: live, luoghi, boss, NPC, oggetti, dialoghi, screenshot, timestamp e teorie possono arrivare in più messaggi. Non chiedere di ricostruire fatti già confermati.

## Dalla live alla proposta

Per le conversazioni confermate applica l'assunzione sull'ascolto delle sequenze ordinarie e le relative eccezioni in [POLICY](POLICY.md). Distingui le assunzioni dalle conferme esplicite e chiedi conferma solo in presenza di un'incertezza narrativa significativa.

1. Cerca fascicoli, quest e collegamenti pertinenti con il lookup; controlla la documentazione e le evidenze della run. La ricerca ordinaria esclude l'archivio post-run.
2. Risolvi i luoghi nel catalogo bilingue e consulta gli inventari locali. Se la cache non basta, Codex consulta fonti accessibili, le confronta quando necessario e importa le informazioni con provenienza; l'autore non deve compilare JSON o cercare URL.
3. Analizza le descrizioni ufficiali ancora non valutate e riusa i giudizi validi. Presenta candidati sintetici, condizioni e ambiguità; non chiamarli ritrovamenti.
4. Usa quanto confermato dall'autore su ottenimenti, conversazioni ed eventi, applicando ai dialoghi ordinari della fase raggiunta l'assunzione e le eccezioni specificate in [POLICY](POLICY.md). Registra evidenze con fonte e dettaglio, distinguendo le assunzioni dalle conferme esplicite; chiedi soltanto quando resta un'incertezza narrativa significativa.
5. Separa nuovi fascicoli, aggiornamenti coerenti di quelli esistenti, fili, avanzamenti del Questbook, teorie e informazioni già documentate. Non completare le lacune usando sviluppi futuri.
6. Sottoponi la proposta all'approvazione, a meno che l'autore abbia già autorizzato esplicitamente quel perimetro. Una volta approvata, implementala, confronta il diff e usa la verifica proporzionata.

Nella proposta applica la deduplicazione semantica del percorso di lettura descritta in [POLICY](POLICY.md): separa aggiornamenti da leggere, aggiornamenti senza rilettura e nuovi fascicoli, motivando le esclusioni ridondanti. La selezione delle segnalazioni è parte dell'insieme da approvare; controlla gli insiemi di stato effettivi prima di applicarla.

Per un evento di quest, consulta le sezioni Dialogue degli NPC pertinenti, identifica evento e condizioni, poi associa la trascrizione inglese ai singoli record FMG bilingui. Distingui incontro iniziale, interazioni successive e ripetizioni; recupera tutti i frammenti della fase, senza filtrare saluti o frasi apparentemente secondarie. Conserva ID, fonti, livello di verifica e lacune, e segnala quando ordine o attivazione non sono dimostrabili. Non includere fasi successive né considerare ascoltati i dialoghi solo disponibili; rispetta i limiti applicabili alla riproduzione dei testi. Le informazioni rilevanti si analizzano dopo aver identificato le sequenze, senza allungare artificialmente le note. Consultazione e cache sono descritte in [TOOLKIT](TOOLKIT.md).

Un test editoriale può usare la cache in sola lettura e un resoconto dichiarato simulato: non registrare evidenze o progressioni simulate e non modificare contenuti reali. Non è prevista una modalità software separata; esplicita quali dati storici si escludono dalla simulazione.

Per il report ordinario indica solo ciò che è pertinente: luoghi, scoperte confermate, candidati e ambiguità, contenuti e collegamenti proposti o applicati, evidenze, verifiche e warning. Distingui sempre proposta da lavoro completato; non ripetere descrizioni già documentate.

## Richieste brevi

- «Prepara i candidati narrativi per Castellombroso e le Catacombe ripugnanti.» → preparazione e cache, nessuna modifica narrativa.
- «Controlla la descrizione italiana e inglese della Protesi della valchiria e se è documentata.» → consultazione.
- «Queste sono le scoperte confermate: proponi aggiornamenti ai fascicoli e al Questbook.» → proposta, poi approvazione.
- «Approvo le modifiche proposte: implementale e verifica.» → implementazione dell'insieme identificato, senza ampliarlo.
