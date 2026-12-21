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

- [x] Regola di correzione verificata nel codice e nelle prove automatiche — `ae1a472` restituisce la frase finale con la risposta del plugin Capacitor. Fine attende la disponibilità dell'ingresso e blocca le richieste ripetute. Il riconoscitore locale viene scelto dopo i permessi, considerando la lingua preferita e le varianti disponibili. La chiusura libera la sessione audio dopo la conclusione. Verificati 259 test con Chrome, dieci codici di esito in Swift e 179 copie identiche. Compilata e firmata la 1.1 (8) per iPad.
- [ ] Una dettatura reale immette testo con Fine e interrompe il microfono quando si esce — aspetta Giacomo.

## 8. Condizioni di stop

Riproduzione che richiede testi personali, cambio al requisito locale esclusivo, vincolo tecnico verificato sull'iPad, esito privacy bloccante o errore nuovo non spiegato.

## 9. Aggiornamento e prova sul dispositivo

Sull'iPad Pro 12,9" erano presenti iOS 26.7.3 e Studente di sviluppo 1.1 (7). Aggiornata via cavo a 1.1 (8) senza disinstallazione, con l'identificatore originale. Firma locale, profilo con il dispositivo e controllo privacy di 291 file verificati prima di trasferire. Confermati numero, avvio e processo attivo dopo il trasferimento. La copia di prova esclude le risorse di sviluppo, le mappe demo con PDF e l'immagine della vecchia guida con QR, come nel collaudo precedente. Il progetto Xcode generato per la build è separato. Nessun caricamento.

Per provare in classe, aprire una mappa di fantasia e dettare una descrizione o la spiegazione di un legame. Attendere «Parla ora», dire una frase breve e toccare «Fine». Verificare il testo nel campo, l'arresto del microfono e il comportamento con «Annulla dettatura». I messaggi distinguono permesso, ingresso audio, dati locali mancanti, dettatura disattivata ed errore del riconoscitore [secondo i codici di Apple](https://developer.apple.com/documentation/speech/sfspeechrecognitiontask/error). Non abbiamo ancora una prova con voce reale sull'iPad aggiornato.
