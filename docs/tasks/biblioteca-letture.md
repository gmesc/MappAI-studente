# Biblioteca personale delle letture · iPad

Approvato in chat il 21 dicembre da Giacomo insieme all’ADR 0041 e alle prove del §6. Parte al termine dell’implementazione del primo packet.

21 dicembre 2026 · Secondo passo richiesto da Giacomo dopo la lettura in classe. ADR 0041 del progetto madre. In coda dopo [Inquadra e leggi](inquadra-e-leggi.md).

## 1. Obiettivo unico

Conservare su scelta esplicita una lettura e ritrovare il punto quando la si riapre sullo stesso iPad.

## 2. File consentiti

- `docs/tasks/biblioteca-letture.md`
- `docs/HANDOFF.md`
- `LEGGIMI-studente.md`
- `public/js/studente/inquadra*.js`
- `public/css/inquadra*.css`
- `public/index.html` per asset e versioni
- `plugins/mappai-inquadra/` per l'archivio privato se necessario
- `tests/inquadra*.test.js`
- `tools/inquadra/` per il collaudo locale

## 3. File vietati

- `public/js/app.js`
- `public/js/mappai-*.js`
- `public/demo/`
- `public/traduzioni/`
- `public/css/regia-studente.css`
- `docs/sito/`
- `ios/` esclusa la rigenerazione ignorata nella copia di collaudo

Nessun cambiamento a motori, prompt, grounding, ancoraggio, codice Docente, mappe, consegne e progetti di altri.

## 4. Input e output

Lettura, nome, pagine e punto corrente. Archivio locale separato dai vault, elenco e riapertura, rinomina e rimozione recuperabile. Nessuna registrazione automatica di scatti temporanei. Nessun archivio nel percorso verifica.

## 5. Vincoli

GUIDA §3, in particolare 1, 4–7, 11–16, 21. Stesso interruttore della lettura. Foto e testo fuori da localStorage. Operazioni coerenti in caso di poco spazio. Nessuna rete, condivisione, dipendenza da una mappa o nuova identità.

## 6. Test da eseguire

`npm test`, confronto file e nuove risorse con §2, collaudo UI. Confini osservabili: salvataggio → riapertura al punto, dati temporanei assenti dopo chiusura, gestione omonimi, rimozione e recupero, archivio indisponibile, verifica senza accesso ai salvataggi.

## 7. Criterio Done

- [ ] Lettura riaperta al punto corretto, flusso temporaneo protetto — in coda.
- [ ] Suite e perimetro dei commit documentati — in coda.
- [ ] Riapertura su iPad fisico dopo il riavvio dell'app — aspetta Giacomo.

## 8. Condizioni di stop

Richiesta di un servizio esterno, nuovo formato vault, file vietato, necessità di isolare utenti diversi di un singolo iPad o errore nuovo non spiegato.
