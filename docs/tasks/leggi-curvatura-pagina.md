# Leggi · Raddrizzare una singola pagina di libro

Packet e prove approvati da Giacomo in chat il 22 dicembre 2026, intervento 2 di 3 nell’ordine scelto. Task in MappAI reader, secondo ADR 0053.

## Obiettivo unico

Rilevare e compensare la curvatura vicino al dorso sul dispositivo. Offrire regola automatica, pagina piana, pagina di libro e controllo manuale di intensità.

## Serve davvero?

La rettifica del quadrilatero non distende le righe. Correggere soltanto in presenza di misure plausibili riduce gli errori su fogli già piani.

## File consentiti

`plugins/mappai-inquadra/ios/Sources/InquadraPlugin/*.swift`, `public/js/studente/inquadra*.js`, `public/css/inquadra*.css`, `public/index.html` solo per i riferimenti alle risorse, `tests/inquadra*.test.js`, `tools/inquadra/`, `docs/ordine-testo-studente.md`, questo packet e `docs/HANDOFF.md`. Compilazione, prove e dati sintetici in copia temporanea isolata.

## File vietati

Tutti gli altri, inclusi progetto Xcode di lavoro, Docente, copie condivise, guida, demo, credenziali e dati personali. Nessuna distribuzione.

## Prove

Confrontare fotografie sintetiche con righe curve a sinistra e a destra, righe dritte, pagine inclinate, margini, disegni e dati insufficienti. Misurare rettilineità dei tratti e riscontro di Vision. Provare selezione a bolla, intensità zero e regolazione, confronto con base, OCR su conferma, riapertura, voce, evidenziazione e PDF. Verificare la protezione dei rimandi e la via conservativa.

Eseguire `npm test`, banco iPad con dati sintetici, prove Swift pertinenti, compilazione iOS locale, `npm run verifica`, `git diff --name-only` e confronto col perimetro e col lavoro preesistente. Separare le verifiche ottiche da fare su carta reale.

## Criterio Done

Il campione curvo migliora in modo misurabile, senza tagliare lettere o duplicare righe. Il foglio piano resta leggibile. Le coordinate corrispondono alla copia di lavoro. I casi incerti conservano la pagina di partenza.

## Condizioni di stop

Perdita di dati, rimandi errati senza possibilità di ripristino, necessità di interventi fuori perimetro, nuove dipendenze esterne o trasferimento di contenuti. Conservare lo stato precedente se manca una via di recupero sicura.

## Riscontro del 22 dicembre 2026

Implementati il riconoscimento della piega, i controlli di scatto e della pagina e la protezione della geometria. Provati `ProvaCurvatura.swift`, `ProvaFoglio.swift`, i gesti e i comandi in Chrome e WebKit e la pagina curva con il plugin reale nel simulatore iPad. Misurati il raddrizzamento, il cambio di segno, il ritorno alla forma iniziale e la posizione del segno nel PDF. La barra dei pulsanti ha una riga propria. Controllate sei dimensioni e i due orientamenti, inclusi i messaggi. [Misure e limiti](../ordine-testo-studente.md). Copie condivise allineate. Restano le prove su libri fisici e il riscontro di Giacomo. Nessuna pubblicazione.
