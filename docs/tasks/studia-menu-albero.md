# Studia · Menu dei nodi in Albero

Approvato da Giacomo il 22 dicembre 2026 con le prove, gli ADR 0049 e 0050 e l’ordine 1 di 6. Percorsi relativi a MappAI reader.

## Obiettivo unico

Bug. Rendere raggiungibili sulla mappa ricevuta la lettura e le azioni del nodo con lo stesso gesto delle altre viste.

## Serve davvero?

Un secondo menu duplicherebbe la logica. Verificare prima che il gesto raggiunga la scheda del nodo e riusare i comandi dell’allievo.

## File consentiti

`public/js/studente/{mappa,pota,boot,console}.js`, `public/css/{studente,regia-studente}.css`, `tests/{regia-studente,studia-menu-albero}.test.js` e banco in `tools/inquadra/`. Anche `public/index.html` solo per i riferimenti alle risorse toccate, questo packet e `docs/HANDOFF.md`.

## File vietati

Tutto il resto, in particolare le copie condivise elencate da `tools/sincronizza.js`, Docente, scambio, demo, progetto Xcode in uso, credenziali e dati reali. Nessuna distribuzione.

## Prove

Aprire una mappa locale come quella del docente, toccare e tenere premuto su cartoncino e testo, poi attivare la lettura. Confrontare con Fasci e mappa classica. Nessun menu dopo scorrimento, zoom o gesto annullato. Verificare tastiera, chiusura, cambio di vista e assenza delle azioni riservate a Docente.

Esempi sintetici, una prova prima di ogni correzione. Eseguire `npm test`, prove pertinenti con il banco iPad, `npm run verifica` e `git diff --name-only` distinguendo le modifiche preesistenti.

## Criterio Done

Riproduzione prima della correzione, causa documentata e prova verde del menu e della sua azione vocale.

## Condizioni di stop

Richiesta di modifiche fuori perimetro, rischio di perdita di dati, necessità di una nuova dipendenza o di elaborazione esterna, esito non verificabile o conflitto su un file in lavorazione.

## Riscontro del 22 dicembre 2026

In Albero mancava il tocco breve e la pressione lunga apriva un menu contestuale. Su iPadOS 26.5 la WebView scartava anche la regola contenente `::picker(select)`. Il menu finiva sotto lo schermo e la scelta della briciola in fondo alla console. Il gesto usa ora lo stesso menu di Studio. Il foglio locale gestisce il caso in cui il selettore è sconosciuto.

Con una mappa sintetica nel formato di Docente, XCTest ha misurato «Leggi ad alta voce» fuori vista a y 1109 su 1032 punti prima della correzione. Dopo il tocco sul testo di «Condensazione» il comando a y 474 è raggiungibile e apre il lettore del nodo. Le briciole lasciano invariata l’altezza della console. Il banco controlla anche Fasci, Esc, pressione lunga, trascinamento, pinch e annullamento. Giacomo ha chiesto espressamente di lasciare invariata la guida.

Implementato e verificato nella copia di lavoro. Nessun commit, push o invio da questo intervento. I controlli sul simulatore non costituiscono una conferma manuale di Giacomo.
