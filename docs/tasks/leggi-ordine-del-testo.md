# Leggi · Ordine e paragrafi

Approvato da Giacomo il 22 dicembre 2026 con le prove, gli ADR 0049 e 0050 e l’ordine 5 di 6. Percorsi relativi a MappAI reader.

## Obiettivo unico

Ricerca e task. Conservare il filo della lettura nelle colonne, nei paragrafi e nelle frasi spezzate in Testo e Mista.

## Serve davvero?

Verificare esempi pubblici su GitHub e API Vision. Migliorare prima la composizione locale dalle posizioni già disponibili. Nessuna nuova libreria o servizio. Seguire ADR 0050.

## File consentiti

`public/js/studente/inquadra*.js`, `public/css/inquadra-lettore.css`, `plugins/mappai-inquadra/ios/Sources/InquadraPlugin/{Foglio,LetturaPDF,ImportazionePDF}.swift`, `tests/inquadra*.test.js`, `tools/inquadra/`, `docs/ordine-testo-studente.md`. Anche `public/index.html` solo per i riferimenti alle risorse toccate, questo packet e `docs/HANDOFF.md`.

## File vietati

Tutto il resto, in particolare le copie condivise elencate da `tools/sincronizza.js`, Docente, scambio, demo, progetto Xcode in uso, credenziali e dati reali. Nessuna distribuzione.

## Prove

Confrontare l’ordine atteso con quello letto su due colonne di altezza diversa, titoli e sottotitoli a tutta pagina, righe corte, rientri, elenchi, trattini e paragrafi. Verificare coerenza tra testo, parola ascoltata, tocco sulla foto, evidenziazioni e PDF. Riaprire una lettura precedente con fonti e mappa senza cambiare identificativi.

Esempi sintetici, una prova prima di ogni correzione. Eseguire `npm test`, prove pertinenti con il banco iPad, `npm run verifica` e `git diff --name-only` distinguendo le modifiche preesistenti.

## Criterio Done

Risultati e limiti documentati, esempi critici superati, nessuna perdita di parole e vecchi documenti compatibili.

## Condizioni di stop

Richiesta di modifiche fuori perimetro, rischio di perdita di dati, necessità di una nuova dipendenza o di elaborazione esterna, esito non verificabile o conflitto su un file in lavorazione.

## Riscontro del 22 dicembre 2026

Le pagine nuove hanno impaginazione 2. Quelle già in Biblioteca mantengono i riferimenti originali. La [nota sul metodo e i limiti](../ordine-testo-studente.md) riporta i progetti GitHub esaminati. Nessuna dipendenza aggiunta.

Prove su titoli, due e tre colonne, frammenti OCR, testo selezionabile PDF, rientri, esercizi numerati e sillabazione. In Mista il tocco sulle due parti di «fotosintesi» ritrova un’unica parola. Il PDF conserva le due posizioni. Verificati la ripresa con le vecchie fonti e il recupero dopo la chiusura. La prova nativa di PDFKit e Vision copre anche rotazione, ritaglio, file illeggibile e protezione del PDF.

Implementato e verificato nella copia di lavoro. Nessun commit, push o invio da questo intervento. I controlli sul simulatore non costituiscono una conferma manuale di Giacomo.
