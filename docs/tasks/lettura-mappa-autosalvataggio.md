# Studente · Salvare la lettura e la mappa dopo ogni modifica

Approvato da Giacomo il 22 dicembre 2026 con ADR 0047 e prove, da 6eef0ae. Percorsi del Reader.

## 1. Obiettivo unico

Alla riapertura dopo una ricarica ritrovare tutte le modifiche confermate in Leggi, Evidenzia e Mappa senza premere Salva.

## 2. File consentiti

- `public/js/studente/inquadra*.js`
- `public/css/inquadra*.css`
- `public/index.html` per riferimenti alle risorse
- `tests/inquadra*.test.js`
- `tools/inquadra/banco.cjs`
- `docs/tasks/lettura-mappa-autosalvataggio.md`
- `docs/HANDOFF.md`
- `LEGGIMI-studente.md`

## 3. File vietati

- `public/js/app.js`
- `public/js/mappai-*.js`
- `public/js/studente/adapter.js`
- `public/js/vendor/`
- `public/demo/`
- `plugins/`
- `ios/`

## 4. Input e output

La prima scansione, le pagine aggiunte o rifatte e ogni modifica del progetto, incluso Annulla, avviano il salvataggio in Biblioteca. Proteggere il passaggio fra modifica e conferma anche dopo una ricarica. Come precisato da Giacomo, togliere Salva dalle tre viste. Mantenere la modifica del titolo e della materia in Biblioteca. Conservare la condivisione. In caso di errore indicare cosa è successo e offrire Riprova.

## 5. Vincoli

ADR 0041–0047. Nessuna scrittura in Verifica. Evitare la riscrittura delle foto già salvate e conservare i documenti precedenti. Nessun contenuto di prova nel prodotto. Italiano e inglese.

## 6. Prove

Interfacce pubbliche del lettore e della Biblioteca. Ricarica immediata sui collegamenti, prima scansione e lettura esistente, modifiche in rapida sequenza, annullamento, errori e ripresa, conflitto fra schede, cambio sezione e verifica. Controllare le pagine e i rimandi. Eseguire npm test, banco Chrome, npm run verifica e diff contro il perimetro.

## 7. Criterio Done

- [x] Riapertura da Biblioteca con tutti i collegamenti, modifiche e annullamenti senza Salva nelle tre viste — `ae3254a`, `f724bbc`. Il 22 dicembre 2026 la prova in WKWebView su iPadOS 26.5 simulato ha recuperato cinque legami con l’ultima modifica in attesa. Dopo la ricarica in Codex verificati i cinque archi originali.
- [x] Errori, ripresa, integrità del documento e regressioni verificati — 291 prove su 291 con `MAPPAI_TEST_IPAD=1 node --test --test-concurrency=2 tests/*.test.js`, incluse quota, conflitto, ricarica durante la scrittura, cambio pagina e Verifica. Confrontata anche una lettura sintetica salvata dall’archivio di `6eef0ae` e riaperta due volte con quello attuale. `npm run verifica` conferma 179 copie identiche. Controllati `git diff --check` e perimetro da `6eef0ae`.
- [ ] Prova su iPad fisico — aspetta Giacomo.

> Contabilità chiusa da «contabile» il 22/12/2026: 2 con prova · 1 aspettano Giacomo · 0 non verificabili.

## 8. Condizioni di stop

Perdita o duplicazione di dati, sovrascrittura di una versione diversa, dati della verifica conservati, trasferimenti esterni, necessità di interventi fuori perimetro o regressioni senza spiegazione.
