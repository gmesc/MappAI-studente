# Studente · Allineamento della console

Stato — approvato da Giacomo il 22 dicembre 2026 come primo dei tre interventi, dopo la prova della 1.1 (12).

## 1. Obiettivo unico

Allineare la navigazione e il comando primario delle tre sezioni di Studente. In Biblioteca riprendere da Studia larghezza, rientri, spaziature e apertura delle materie. In Studia collocare «Ricevi dal docente» nelle coordinate che «Fotografa» occupa in Leggi.

## 2. File consentiti

- `public/css/regia-studente.css`, `public/css/inquadra.css`, `public/css/inquadra-biblioteca.css`
- `public/js/studente/console.js`, `public/js/studente/studia-core.js`, `public/js/studente/inquadra.js`, `public/js/studente/inquadra-biblioteca.js`
- `tests/inquadra-studia.test.js`, `tests/inquadra-biblioteca.test.js`, `tests/regia-studente.test.js`, `tools/inquadra/`
- `docs/tasks/studente-allineamento-console.md`, `docs/HANDOFF.md`

## 3. File vietati

- Risorse condivise con Docente, `public/js/app.js`, plugin nativi, dati di archivio e demo.

## 4. Input e output

Confronto tra Studia, Leggi e la lista di Biblioteca sullo stesso viewport iPad. Misure e comportamento delle materie corrispondono tra Studia e Biblioteca. Il comando verde resta nella posizione di Leggi al passaggio tra le due schermate iniziali.

## 5. Vincoli

Riusare classi, misure e schemi della console dove disponibili. Tenere la maniglia da 44 × 44 px e rispettare la safe area. Conservare il collegamento delle voci a mappe e letture, lo stato di chiusura, la ricerca e il resto dei comandi.

## 6. Prove

Confrontare larghezza, padding, gap e coordinate dei due comandi verdi a parità di orientamento. Provare espansione e chiusura con tocco e tastiera, riapertura della sezione e uso della ricerca. Eseguire `npm test` con il banco Chromium, `npm run verifica` e `git diff --name-only`.

## 7. Criterio Done

- [x] Banco Chromium del 22/12. Materie e pulsanti verificati a 1366 × 1024, 1024 × 1366 e 650 × 1000. La Biblioteca conserva i gruppi chiusi anche dopo il ritorno da Studia.
- [x] Dieci prove di Biblioteca in Chromium, 212 prove della suite standard, 179 copie condivise identiche e diff entro il perimetro.

## 8. Condizioni di stop

Modifica necessaria a Docente, perdita di un gesto o regressione della navigazione.
