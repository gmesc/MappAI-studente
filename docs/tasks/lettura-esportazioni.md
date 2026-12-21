# Studente · Tre scelte per esportare dalla mappa di lettura

Approvato da Giacomo il 21 dicembre 2026, dopo la barra unica, insieme all'ADR 0046. Percorsi del Reader.

## 1. Obiettivo unico

Scegliere e produrre dall'icona di condivisione una mappa in PDF, un PDF sottolineato o una cartella del Vault.

## 2. File consentiti

- `public/js/studente/inquadra*.js`
- `public/css/inquadra*.css`
- `public/index.html` per riferimenti alle risorse
- `tests/inquadra*.test.js`
- `tools/inquadra/banco.cjs`
- `docs/tasks/lettura-esportazioni.md`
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

L'allievo sceglie una delle tre uscite e conferma prima di creare la copia. Mappa in PDF include tutti i nodi e i legami del progetto corrente, anche quelli filtrati. PDF sottolineato parte dalle fotografie della lettura, in ordine con i tratti nella posizione originale. Cartella del Vault mantiene il formato già compatibile con Docente.

## 5. Vincoli

ADR 0041–0046. Usare gli strumenti PDF e di condivisione locali già presenti. Solo il PDF sottolineato contiene le fotografie e la finestra lo dichiara. Nessun invio automatico, nessun accesso alle mappe ricevute, nessuna esportazione in verifica. Non salvare materiale di prova nel prodotto. Italiano e inglese.

## 6. Prove

Verificare scelta e annullamento, tastiera, errori, livello nascosto, parole lunghe e accentate, più pagine, segni e colori, assenza della fonte nelle altre due uscite. Rileggere e rendere i PDF sintetici. Confermare l'apertura della cartella con le regole di Docente. Eseguire `npm test`, banco Chrome, `npm run verifica`, controllo diff e perimetro.

## 7. Criterio Done

- [x] Tre scelte, documenti e cartella verificati con dati sintetici — `bb7eb74`, test Chrome in `tests/inquadra-pdf.test.js` e `tests/inquadra-mappa-ui.test.js`. PDF riaperti con PDF.js e controllati visivamente con Poppler. Verificata la riapertura della cartella con il lettore del Vault condiviso con Docente.
- [x] Suite e perimetro verificati — 21 dicembre 2026, 279 prove su 279 con `MAPPAI_TEST_IPAD=1 npm test` e 179 copie identiche con `npm run verifica`. Controllati `git diff --check` e file consentiti da `1d0093d`.
- [ ] Prova manuale con Giacomo sul dispositivo — aspetta Giacomo.

> Contabilità chiusa da «contabile» il 21/12/2026: 2 con prova · 1 aspettano Giacomo · 0 non verificabili.

## 8. Condizioni di stop

Perdita di segni, pagine o rami, copia involontaria di dati, dipendenza esterna, modifica a Docente o incompatibilità del formato, file fuori perimetro, regressione non spiegata.
