# Studente · Voce di lettura nella Cabina

Stato — approvato da Giacomo in chat. Secondo intervento dopo «Importa PDF».

## 1. Obiettivo unico

Scegliere e ascoltare in Cabina una voce di sistema locale per la lingua della lettura.

## 2. File consentiti

- `public/js/studente/inquadra*.js`
- `public/css/inquadra*.css`
- `public/index.html` per i riferimenti alle risorse
- `tests/inquadra*.test.js`
- `tools/inquadra/` per i collaudi
- `docs/tasks/biblioteca-voci-di-lettura.md`
- `docs/HANDOFF.md`
- `LEGGIMI-studente.md`

## 3. File vietati

- `public/js/app.js`
- `public/js/mappai-*.js`
- `public/js/vendor/`
- `plugins/`
- `public/demo/`
- `ios/` salvo la copia locale di collaudo

## 4. Input e output

In Cabina di Biblioteca, «Voce di lettura» offre Automatica e le voci di sistema locali disponibili per la lingua del documento. Nell’elenco di Biblioteca si può scegliere la lingua della preferenza. «Ascolta un esempio» riproduce una frase di prova. La scelta resta sul dispositivo per lingua e vale quando si riascolta la lettura.

## 5. Vincoli

Riusare il lettore vocale e preservare avanzamento, pausa, ripresa ed evidenziazione pronunciata. Con voce rimossa o incompatibile tornare alla selezione automatica. Non includere servizi vocali remoti. Italiano e inglese.

## 6. Prove

Voci simulate per più lingue al confine della sintesi e disponibilità osservata nel WebView su iPadOS. Provare scelta, esempio, riapertura, voce rimossa e lettura con evidenziazione. Eseguire suite, confronto copie e diff.

## 7. Criterio Done

- [x] Scelta, esempio, riapertura, ripresa con evidenziazione e ripiego su una voce locale quando quella preferita scompare verificati in `tests/inquadra-voci-ui.test.js` e `tests/inquadra-voce.test.js`.
- [ ] Prova con le voci installate sull’iPad di Giacomo.

## 8. Condizioni di stop

Richiesta di un motore di sintesi diverso, necessità di aggiungere un nuovo ponte nativo, uso di servizi remoti o regressione senza spiegazione.
