# Studente · Condividere il PDF dell’attività aperta

Approvato da Giacomo il 21 dicembre 2026, dopo la barra unica, insieme all'ADR 0046. Percorsi del Reader.

## 1. Obiettivo unico

Dall'icona di condivisione preparare e confermare il PDF dell'attività aperta. Il formato della cartella per Docente resta invariato.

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

Correzione di Giacomo dopo il collaudo in Codex del 21 dicembre. Prevale sulle tre scelte iniziali. In testata, a destra di Salva, Condividi offre solo il PDF dell'attività aperta. Nell'elenco e nel cestino rimane visibile e disattivato. Leggi ed Evidenzia propongono il PDF sottolineato dopo conferma delle pagine incluse. Mappa propone il PDF con tutti i livelli. La cartella del Vault esce dalla finestra, il formato resta invariato. Riprendere dalla vista l'aspetto di nodi e archi senza riquadri di legame vuoti e stampare descrizioni e spiegazioni su pagine ulteriori. Verificare le tre viste, il ritorno all'elenco, la modalità verifica, i PDF generati e gli errori.

## 5. Vincoli

ADR 0041–0046. Usare gli strumenti PDF e di condivisione locali già presenti. Solo il PDF sottolineato contiene le fotografie e la finestra lo dichiara. Nessun invio automatico, nessun accesso alle mappe ricevute, nessuna esportazione in verifica. Non salvare materiale di prova nel prodotto. Italiano e inglese.

## 6. Prove

Verificare scelta e annullamento, tastiera, errori, livello nascosto, parole lunghe e accentate, più pagine, segni e colori, assenza della fonte nelle altre due uscite. Rileggere e rendere i PDF sintetici. Confermare l'apertura della cartella con le regole di Docente. Eseguire `npm test`, banco Chrome, `npm run verifica`, controllo diff e perimetro.

## 7. Criterio Done

- [x] Tre scelte, documenti e cartella verificati con dati sintetici — `bb7eb74`, test Chrome in `tests/inquadra-pdf.test.js` e `tests/inquadra-mappa-ui.test.js`. PDF riaperti con PDF.js e controllati visivamente con Poppler. Verificata la riapertura della cartella con il lettore del Vault condiviso con Docente.
- [x] Suite e perimetro verificati — 21 dicembre 2026, 279 prove su 279 con `MAPPAI_TEST_IPAD=1 npm test` e 179 copie identiche con `npm run verifica`. Controllati `git diff --check` e file consentiti da `1d0093d`.
- [x] Condivisione per attività e disegno del PDF con testo di approfondimento — `7344630`, `634c4f1` e `b187f6c`. Verificati i PDF sintetici con PDF.js e Poppler, inclusi una mappa senza note, un esempio di due pagine e la continuità del testo su cinque pagine. Provate le tre attività in WKWebView su iPadOS 26.5 simulato, in verticale e orizzontale, con condivisione simulata. Il 22 dicembre 2026 superate tutte le 285 prove con `MAPPAI_TEST_IPAD=1 node --test --test-concurrency=2 tests/*.test.js` dopo sei timeout iniziali di `page.goto` a carico elevato. Tempi limite invariati. Verificate 179 copie identiche e perimetro da `0448b2c`.
- [ ] Prova manuale con Giacomo sul dispositivo — aspetta Giacomo.

> Contabilità chiusa da «contabile» il 22/12/2026: 3 con prova · 1 aspettano Giacomo · 0 non verificabili.

## 8. Condizioni di stop

Perdita di segni, pagine o rami, copia involontaria di dati, dipendenza esterna, modifica a Docente o incompatibilità del formato, file fuori perimetro, regressione non spiegata.
