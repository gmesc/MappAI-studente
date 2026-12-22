# Evidenzia e Parole · Correzione delle annotazioni

Approvato da Giacomo il 22 dicembre 2026 con le prove, gli ADR 0049 e 0050 e l’ordine 2 di 6. Percorsi relativi a MappAI reader.

## Obiettivo unico

Bug e task. Cancellare una sottolineatura e gestire la sua parola chiave, con i due menu delle aree utilizzabili su iPad.

## Serve davvero?

Un segno può essere una delle fonti di un concetto già collegato. La gomma agisce sul tratto toccato. Il cestino confermato agisce sull’intera voce. Seguire ADR 0049.

## File consentiti

`public/js/studente/inquadra*.js`, `public/css/inquadra*.css`, `public/css/regia-studente.css` solo per regole concorrenti, `tests/inquadra*.test.js`, `tools/inquadra/`. Anche `public/index.html` solo per i riferimenti alle risorse toccate, questo packet e `docs/HANDOFF.md`.

## File vietati

Tutto il resto, in particolare le copie condivise elencate da `tools/sincronizza.js`, Docente, scambio, demo, progetto Xcode in uso, credenziali e dati reali. Nessuna distribuzione.

## Prove

Gomma nella colonna tra le scelte di area. Rimuovere un solo segno anche se è su più righe o sovrapposto. Provare in Foto, Testo, Mista, in PDF, dopo riapertura e con Annulla. Nei due selettori verificare caselle compatte di 44 punti, rotazione e scorrimento su WebKit. In Parole chiave, Modifica prima della × scopre Modifica area e a destra matita quadrata e cestino. Verificare Annulla ed Elimina senza digitazione, pag.N compatto con il corpo della citazione e ritorno al brano.

Esempi sintetici, una prova prima di ogni correzione. Eseguire `npm test`, prove pertinenti con il banco iPad, `npm run verifica` e `git diff --name-only` distinguendo le modifiche preesistenti.

## Criterio Done

Le altre fonti e i nodi superstiti restano intatti. Il menu appare accanto al pulsante, resta sullo schermo e non allunga le opzioni.

## Condizioni di stop

Richiesta di modifiche fuori perimetro, rischio di perdita di dati, necessità di una nuova dipendenza o di elaborazione esterna, esito non verificabile o conflitto su un file in lavorazione.

## Riscontro del 22 dicembre 2026

Gomma rimuove una sola occorrenza, con scelta in caso di sovrapposizioni. Restano parola, fonte e mappa. Il segno si può recuperare anche dopo la riapertura da Parole chiave → Modifica. Il PDF rispetta le cancellazioni. Il Cestino ha una conferma a pulsanti che indica rimandi, nodo e collegamenti interessati.

Il simulatore ha riprodotto una riga di simboli alta 462 punti. Dopo la correzione le opzioni misurano 48 × 48 sia in Parole chiave sia in Modifica. Con tre tocchi sullo stesso pulsante si sono osservate quattro opzioni, poi zero, poi di nuovo quattro. Verificati lo spostamento della tastiera, i due orientamenti e i comandi di modifica. Cancellazione e ripristino su una lettura con sei segni e nove legami hanno mantenuto tutti i legami. WebKit con profilo persistente ha verificato anche la riapertura da IndexedDB.

Implementato e verificato nella copia di lavoro. Nessun commit, push o invio da questo intervento. I controlli sul simulatore non costituiscono una conferma manuale di Giacomo.
