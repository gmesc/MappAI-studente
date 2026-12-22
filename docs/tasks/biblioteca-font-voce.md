# Cabina · Carattere e voce effettivi

Approvato da Giacomo il 22 dicembre 2026 con le prove, gli ADR 0049 e 0050 e l’ordine 6 di 6. Percorsi relativi a MappAI reader.

## Obiettivo unico

Bug. Fare usare al testo e alla sintesi la scelta fatta in Cabina, anche dopo la riapertura.

## Serve davvero?

Una preferenza memorizzata non basta. Controllare la famiglia applicata a riga e parola e la voce effettivamente usata dal lettore. Per iPad seguire ADR 0050.

## File consentiti

`public/js/studente/inquadra*.js`, `public/css/inquadra*.css`, `public/css/regia-studente.css` per il lettore, `plugins/mappai-inquadra/ios/Sources/InquadraPlugin/*.swift`, `tests/inquadra*.test.js`, `tools/inquadra/`. Anche `public/index.html` solo per i riferimenti alle risorse toccate, questo packet e `docs/HANDOFF.md`.

## File vietati

Tutto il resto, in particolare le copie condivise elencate da `tools/sincronizza.js`, Docente, scambio, demo, progetto Xcode in uso, credenziali e dati reali. Nessuna distribuzione.

## Prove

Cambiare carattere con documento aperto in Testo e Mista e prima di aprirlo. Verificare famiglia calcolata sulle parole e riposizionamento della guida. Confrontare due voci locali della stessa lingua, anteprima, ascolto, cambio, pausa, ripresa, evidenziazione, voce rimossa, lingua diversa e riapertura. Verificare iPadOS nel simulatore quando disponibile.

Esempi sintetici, una prova prima di ogni correzione. Eseguire `npm test`, prove pertinenti con il banco iPad, `npm run verifica` e `git diff --name-only` distinguendo le modifiche preesistenti.

## Criterio Done

Il font si vede sul testo. La voce selezionata arriva alla sintesi per esempio e brano. Dichiarare la prova acustica su modello fisico se ancora da fare.

## Condizioni di stop

Richiesta di modifiche fuori perimetro, rischio di perdita di dati, necessità di una nuova dipendenza o di elaborazione esterna, esito non verificabile o conflitto su un file in lavorazione.

## Riscontro del 22 dicembre 2026

Lo stile generale applicava il carattere dell’app a ogni parola. Il brano ora ridefinisce localmente la variabile usata dalla regola globale. Sul simulatore la larghezza di «Il» a 24 punti è passata da 17 a 30 scegliendo Space Mono. Controllati anche i caratteri TestMe, il ritorno al predefinito, la guida di riga e la riapertura.

La selezione WebKit ricordava l’identificatore. Con una sola voce italiana nel simulatore non si poteva riprodurre esattamente il problema acustico dell’iPad. Il plugin ora sceglie fra le voci Apple installate per lingua. Il testo viene prelevato dalla WebView e resta fuori dagli argomenti del comando Capacitor. La sintesi nativa ha confermato Samantha, Daniel e Alice, restituendo le posizioni delle parole. In Cabina, da Samantha a Daniel, pausa e ripresa sono avvenute su «water». Una voce mancante o di un’altra lingua ha fatto scegliere Alice per l’italiano. Coperte le risposte tardive e l’assenza di voci locali. Rimane la prova d’ascolto con due voci italiane installate sull’iPad fisico.

Implementato e verificato nella copia di lavoro. Nessun commit, push o invio da questo intervento. I controlli sul simulatore non costituiscono una conferma manuale di Giacomo.
