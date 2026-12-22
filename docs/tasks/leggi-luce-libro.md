# Leggi · Luce e pagine di libro

Approvato da Giacomo il 22 dicembre 2026 con le prove, gli ADR 0049 e 0050 e l’ordine 4 di 6. Percorsi relativi a MappAI reader.

## Obiettivo unico

Task. Facilitare l’acquisizione di una pagina di libro lievemente incurvata e accendere la luce posteriore dove disponibile.

## Serve davvero?

Il lettore locale ha già una sessione della fotocamera. Riusarla per la luce e verificare le difficoltà vicino alla piega su esempi sintetici. Evitare una correzione geometrica invasiva.

## File consentiti

`plugins/mappai-inquadra/ios/Sources/InquadraPlugin/*.swift`, `public/js/studente/inquadra{,-camera}.js`, `public/css/inquadra.css`, `tests/inquadra-{camera,ios}.test.js`, `tools/inquadra/`. Anche `public/index.html` solo per i riferimenti alle risorse toccate, questo packet e `docs/HANDOFF.md`.

## File vietati

Tutto il resto, in particolare le copie condivise elencate da `tools/sincronizza.js`, Docente, scambio, demo, progetto Xcode in uso, credenziali e dati reali. Nessuna distribuzione.

## Prove

Scatto automatico e manuale, piano e con piega leggera, margini e ombra vicini alla rilegatura, instabilità, assenza del foglio. Permesso negato, torcia assente, on/off, uscita e sospensione, riapertura spenta. Prove sintetiche, compilazione iOS locale e separazione delle verifiche che richiedono un iPad reale.

Esempi sintetici, una prova prima di ogni correzione. Eseguire `npm test`, prove pertinenti con il banco iPad, `npm run verifica` e `git diff --name-only` distinguendo le modifiche preesistenti.

## Criterio Done

La pressione accende e spegne la luce sugli iPad compatibili. L’assenza di torcia non blocca la lettura. Nessun taglio del testo causato dalla nuova ottimizzazione nei campioni.

## Condizioni di stop

Richiesta di modifiche fuori perimetro, rischio di perdita di dati, necessità di una nuova dipendenza o di elaborazione esterna, esito non verificabile o conflitto su un file in lavorazione.

## Riscontro del 22 dicembre 2026

Il comando Flash usa la luce continua posteriore al 45% quando disponibile. La sessione la spegne allo scatto e in uscita. La prova Swift controlla assenza della torcia, comando rifiutato, attivazione e spegnimento, indisponibilità temporanea e rientro. La guida allo scatto è stata verificata a parte.

Vision ha riconosciuto tutte e sei le righe del libro sintetico con tre ombre diverse sul dorso. Prima della modifica l’ombra più forte faceva perdere la pagina sinistra. Verificati anche prospettiva, immagini senza bordi utili e conservazione del testo prima del taglio. La correzione riduce il rischio di taglio. Una pagina molto curva può richiedere uno scatto per lato. Restano da verificare su iPad fisico il LED, la luce riflessa e il comportamento su un libro reale.

Implementato e verificato nella copia di lavoro. Nessun commit, push o invio da questo intervento. I controlli sul simulatore non costituiscono una conferma manuale di Giacomo.
