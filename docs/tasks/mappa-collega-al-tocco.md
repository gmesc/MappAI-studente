# Mappa · Collegare due nodi con tocchi separati

Approvato da Giacomo il 22 dicembre 2026, secondo intervento. Percorsi relativi a MappAI reader.

## Obiettivo e utilità

Il trascinamento sul genitore apre già la finestra del legame. Offrire a chi ha difficoltà a trascinare una scorciatoia visibile e senza vincoli di tempo. Dal nodo selezionato toccare una piccola catena, poi la destinazione. Mostrare direzione e nodi in «Collega i concetti», con tipo modificabile, parole e spiegazione. Solo la conferma registra il legame. Dalla stessa catena si può tracciare una freccia fino al secondo nodo. Aggiungere «Inverti direzione» nella finestra. Conservare «Collega» e la sovrapposizione.

## File consentiti

`public/js/studente/inquadra-{tavola,mappa,legami}.js`, `public/css/inquadra-mappa.css`, `public/index.html` solo riferimenti, `tests/inquadra-mappa-ui.test.js`, `tools/inquadra/banco.cjs`, questo packet e `docs/HANDOFF.md`.

## Vietati e stop

Esclusi tutti gli altri file, guida, Docente, copie, dati reali, pubblicazione. Fermarsi se serve modificare le regole del grafo o il formato dei dati.

## Prove e criterio Done

Verificare tocco, trascinamento dalla catena, sovrapposizione, inversione, tastiera, centri, rami, legami trasversali, cicli, collegamento esistente, annullamento, cambio vista, spostamento e zoom. I nodi mantengono posizione e legami fino alla conferma. Dopo la riapertura rimangono direzione, parole e spiegazione. Eseguire `npm test`, banco iPad, `npm run verifica` e `git diff --name-only`.

## Riscontro del 22 dicembre 2026

La catena compare solo sul nodo selezionato quando ci sono altre destinazioni visibili. Un tocco consente di scegliere il secondo nodo senza limite di tempo. Trascinando dalla stessa icona si traccia una freccia provvisoria. Un gesto interrotto o un rilascio sullo sfondo conserva tutte le posizioni. La sovrapposizione dei cartoncini conserva il significato precedente, il nodo trascinato diventa un ramo di quello sottostante.

«Inverti direzione» aggiorna la frase e l’ascolto. Per un legame salvato la sostituzione conserva le parole e la spiegazione. La memoria delle modifiche riceve una sola operazione. Restano i vincoli sui cicli e sul centro e la conferma per sostituire un genitore. Un legame trasversale può puntare al centro.

Prove in Chrome e WebKit con mappe sintetiche, comprese riapertura, annullamento, tastiera e controllo delle dimensioni. XCTest sul simulatore iPadOS 26.5 ha eseguito i due gesti, l’inversione e l’apertura del menu del tipo di collegamento. Nessun aggiornamento del dispositivo fisico.
