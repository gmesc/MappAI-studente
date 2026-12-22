# Leggi · Regolare una foto già scattata

Packet e prove approvati da Giacomo in chat il 22 dicembre 2026, intervento 1 di 3 nell’ordine scelto. Task in MappAI reader, secondo ADR 0053.

## Obiettivo unico

Regolare in Cabina riduzione del retro e correzione Apple da 0 a 100, con anteprima locale e confronto senza rifare la foto.

## Serve davvero?

Le due opzioni attuali valgono per i prossimi ingressi. La quantità di inchiostro visibile sul retro varia da pagina a pagina. Una preview a risoluzione ridotta limita il lavoro mentre si trascina.

## File consentiti

`plugins/mappai-inquadra/ios/Sources/InquadraPlugin/*.swift`, `public/js/studente/inquadra*.js`, `public/css/inquadra*.css`, `public/index.html` solo per i riferimenti alle risorse, `tests/inquadra*.test.js`, `tools/inquadra/`, `docs/ordine-testo-studente.md`, questo packet e `docs/HANDOFF.md`. Compilazione, prove e dati sintetici in copia temporanea isolata.

## File vietati

Tutti gli altri, inclusi progetto Xcode di lavoro, Docente, copie condivise, guida, demo, credenziali e dati personali. Nessuna distribuzione.

## Prove

Cabina in italiano e inglese, cursori indipendenti in entrambi gli orientamenti, ingrandimento, confronto, ripristino, annullamento, applicazione e preferenze. Verificare sull’interfaccia e sul plugin locale che prevalga l’ultima anteprima, senza OCR ripetuto al trascinamento. Foto di partenza e pagine con una sola copia, voci e tocchi, PDF con testo e scansionati, esportazione, fonti in mappa e Gomma, riapertura, verifica temporanea, concorrenza, errori e spazio insufficiente.

Eseguire `npm test`, banco iPad con dati sintetici, prove Swift pertinenti, compilazione iOS locale, `npm run verifica`, `git diff --name-only` e confronto col perimetro e col lavoro preesistente. Separare le verifiche ottiche da fare su carta reale.

## Criterio Done

L’anteprima è reversibile e «Applica» mantiene coerente la pagina anche alla riapertura. Gli stessi valori non accumulano gli effetti. La scelta per le nuove acquisizioni è distinta dal singolo documento. Nessuna fonte viene spostata.

## Condizioni di stop

Perdita di dati, rimandi errati senza possibilità di ripristino, necessità di interventi fuori perimetro, nuove dipendenze esterne o trasferimento di contenuti. Conservare lo stato precedente se manca una via di recupero sicura.

## Riscontro del 22 dicembre 2026

Implementati e provati in locale i due cursori, la bozza ingrandibile, il confronto, la conferma transazionale e le preferenze distinte per i prossimi ingressi. `tests/inquadra-regola.test.js` copre i due orientamenti e le due lingue, la verifica temporanea, la risposta tardiva, Gomma e mappa, voce, riapertura, foto incompleta, OCR vuoto, spazio esaurito e conflitto. `tests/inquadra-pdf.test.js` verifica i pixel della foto e del segno nel PDF. Passate le prove Swift di regolazione, pulizia e PDF e la build locale del simulatore iPad senza firma. Il [resoconto](../ordine-testo-studente.md) riporta le misure su dati sintetici. 179 copie allineate. Restano la verifica su carta e la valutazione di Giacomo. Nessuna pubblicazione.
