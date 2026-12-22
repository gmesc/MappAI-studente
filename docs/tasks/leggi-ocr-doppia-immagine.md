# Studente · Pulizia del foglio e lettura

Packet e prove approvati da Giacomo in chat il 22 dicembre 2026, intervento 1 di 2. Percorsi relativi a MappAI reader.

## Obiettivo e utilità

Il documento visto dallo studente deve coincidere con la pagina elaborata localmente da Vision. Rendere indipendenti in Cabina la riduzione del testo del retro e la correzione Apple di ombre e contrasto. Conservare la pagina originale secondo ADR 0052.

## File consentiti

`plugins/mappai-inquadra/ios/Sources/InquadraPlugin/*.swift`, `public/js/studente/inquadra*.js`, `public/css/inquadra*.css`, `public/index.html` per riferimenti alle risorse, `tests/inquadra*.test.js`, `tools/inquadra/`, `docs/ordine-testo-studente.md` Anche questo packet e `docs/HANDOFF.md`.

## File vietati

Tutti gli altri, compresi Docente, copie condivise, guida, dati reali e credenziali. Nessuna modifica al progetto Xcode in uso.

## Prove

Confrontare fogli sintetici puliti, ombre, retro specchiato, colori, cifre e accenti con filtri separati, insieme e spenti. Controllare Vision, fotocamera e PDF con e senza testo selezionabile. Verificare Cabina, originale, lettura, segni, PDF, riapertura, vecchie schede, errori, verifica e spazio insufficiente. Eseguire `npm test`, `npm run verifica` e `git diff --name-only`.

## Criterio Done e stop

Originale e pagina di lavoro hanno rimandi coerenti. La preferenza sopravvive alla chiusura. Risultati OCR misurati e limiti dichiarati. Fermarsi per perdita di dati, invio esterno, dipendenze nuove, modifiche ai rimandi preesistenti o assenza di una via sicura in caso di errore.

## Esito del 22 dicembre 2026

Implementato in Studente. [Metodo, confronto dei filtri e limiti](../ordine-testo-studente.md). Superate le prove Swift su macOS con Vision e PDFKit per foglio, libro, filtri indipendenti e PDF misto. In Chrome e WebKit, verificate preferenze, scatto simulato, riproduzione, confronto, evidenziazione, riapertura e importazione. Il controllo del PDF sottolineato in Chrome legge i pixel della copia di lavoro anche quando è visibile l’originale. Rimane da misurare la resa ottica su carta vera.

Banco iPad completo di Studente con 348 prove superate, nessuna saltata. Verificati i 179 file condivisi. Le prove di Docente per la registrazione dell’ADR ritrovano tre errori preesistenti in `grammatica-generazione.test.js`. Il codice Docente non è stato modificato.
