# Studente · Dettatura della mappa su iPad

Stato — approvato da Giacomo in chat, dopo l'interfaccia e il salvataggio. Giacomo segnala che il microfono STT della build 1.1 (7) non funziona su iPad Pro. Il simulatore aveva provato il rifiuto dei permessi. Il test con voce reale era in attesa.

## 1. Obiettivo unico

Identificare il punto in cui si ferma la dettatura e correggere gli errori riproducibili. Rendere distinguibili permesso negato, riconoscimento locale indisponibile, problema di ingresso audio, mancato riconoscimento e interruzione.

## 2. File consentiti

- `plugins/mappai-inquadra/ios/Sources/InquadraPlugin/Dettatura*.swift`
- `plugins/mappai-inquadra/ios/Sources/InquadraPlugin/InquadraPlugin.swift` per il solo bridge della dettatura
- `public/js/studente/inquadra-dettatura.js`
- `public/js/studente/inquadra-campi.js`
- `public/index.html` per le risorse aggiornate
- `tools/plist-ipad.py` per i soli permessi richiesti
- `tests/inquadra*.test.js` per le prove della dettatura
- `tools/inquadra/` per il banco di prova
- `docs/tasks/lettura-ipad-dettatura.md`
- `docs/HANDOFF.md`

## 3. File vietati

- `public/js/app.js`
- `public/js/mappai-*.js`
- `public/demo/`
- `ios/` salvo la copia isolata di compilazione

## 4. Input e output

Da un campo della mappa, il tocco sul microfono ottiene i permessi e usa il riconoscitore locale iPad. Con Fine arriva il testo nel campo giusto. Un'interruzione, Annulla o l'uscita chiude l'ingresso audio. L'eventuale diagnostica usa solo fase ed esito, senza audio o trascrizione.

## 5. Vincoli

ADR 0042. Microfono solo su gesto esplicito. Nessuna registrazione, nessuna rete per il riconoscimento e nessun cambio alla consegna. Conservare la tastiera e il testo che l'allievo aveva già digitato.

## 6. Prove

Attraverso i campi della mappa e i comandi del plugin verificare permessi, lingua, ascolto che parte, Fine, annullamento e interruzione. Su iPad reale dettare una frase di fantasia in italiano e controllare parola di collegamento e spiegazione. `npm test`, `npm run verifica`, controllo perimetro e compilazione iOS. Se non è possibile riprodurre su iPad un errore di riconoscimento, documentare la fase e distinguere le prove simulate dal collaudo manuale.

## 7. Criterio Done

- [ ] Regola di correzione verificata nel codice e nelle prove automatiche.
- [ ] Una dettatura reale immette testo con Fine e interrompe il microfono quando si esce — aspetta Giacomo.

## 8. Condizioni di stop

Riproduzione che richiede testi personali, cambio al requisito locale esclusivo, vincolo tecnico verificato sull'iPad, esito privacy bloccante o errore nuovo non spiegato.
