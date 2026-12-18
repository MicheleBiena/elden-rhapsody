# Verifiche e chiusura

Il validatore è in sola lettura: `npm.cmd run editorial:validate -- --full`; per output macchina aggiungi `--json`. I gruppi selezionabili sono `--group=references`, `--group=local` e `--group=isolation`. `ERROR` è una violazione deterministica e produce uscita non zero; `WARNING` richiede revisione; `INFO` segnala contesto o controlli saltati. Cataloghi e build assenti rendono parziali o saltano i controlli dipendenti, non li fanno passare. Il controllo non interpreta semanticamente la lore né verifica gli URL in rete.

`references` controlla strutture essenziali, ID e riferimenti fra fascicoli, fili, quest, gruppi e post-run. Quattro occorrenze dei riferimenti post-run a `statua` e `regressione` sono preesistenti e restano warning; un nuovo orfano è errore. `local` verifica identità, associazioni, valutazioni e hash, provenienza, evidenze, sequenze di dialogo e override immagini quando i dati necessari sono disponibili. Le fixture testano anche protezione delle note approvate, conservazione delle varianti e sicurezza degli argomenti CLI. `isolation` verifica Git e import diretti nel frontend; quando `dist` esiste richiama il controllo di isolamento che cerca file completi e campioni di record e dialoghi nei bundle. Il campionamento e la ricerca degli import non garantiscono l'assenza assoluta di dati locali.

La [baseline](../../scripts/editorial/baseline.json) confronta impronte delle singole schede, fili e quest e dell'archivio post-run. Quest'ultimo comprende post di traduzione, riferimenti, testi, metadati, URL autore e flag di rilascio, non l'intero `project.ts`. Il confronto elenca aggiunte, rimozioni e modifiche e distingue gli orfani noti. Non aggiornare la baseline per far passare il controllo: una modifica autorizzata alla parte protetta richiede una decisione esplicita e revisione. È protezione dell'integrità, non della riservatezza.

## Definition of Done

- **Consultazione**: controlla fonti e pertinenza; non serve automaticamente una build.
- **Preparazione/cache**: verifica identificazioni, provenienza, stati e copertura con `--group=local`; non dichiarare scoperte i candidati.
- **Proposta**: verifica che il perimetro sia comprensibile e distingua fatti, teorie, contenuti esistenti e ambiguità; attendi l'approvazione appropriata.
- **Contenuti pubblici approvati**: controlla il perimetro, esegui il validatore completo, i test pertinenti, typecheck e build (`npm.cmd run build`), isolamento (`npm.cmd run editorial:verify-local`), compatibilità Build Lab e `git diff --check`. Esegui lo smoke test quando applicabile, con preview disponibile come da README. Segnala warning preesistenti e controlli saltati.

Non dichiarare conclusa un'implementazione con errori bloccanti irrisolti. Se un controllo segnala un errore, individua ID e provenienza, confronta con il perimetro e correggi solo ciò che è autorizzato; non modificare l'archivio o la baseline per aggirarlo. I validatori affiancano, non sostituiscono, la revisione narrativa dell'autore.
