# Studente · Importa PDF in Biblioteca

Stato — approvato da Giacomo in chat come primo intervento, insieme all’ADR 0048 del progetto madre.

## 1. Obiettivo unico

Scegliere da File un PDF e riaprirlo come lettura della Biblioteca con pagine, testo e rimandi, usando OCR locale dove necessario.

## 2. File consentiti

- `public/js/studente/inquadra*.js`
- `public/css/inquadra*.css`
- `public/index.html` per includere le risorse del lettore
- `plugins/mappai-inquadra/` per File, PDFKit, OCR e comunicazione con il lettore
- `tests/inquadra*.test.js`
- `tools/inquadra/` per i collaudi con dati sintetici
- `docs/tasks/biblioteca-importa-pdf.md`
- `docs/HANDOFF.md`
- `LEGGIMI-studente.md`

## 3. File vietati

- `public/js/app.js`
- `public/js/mappai-*.js`
- `public/js/vendor/`
- `public/demo/`
- `plugins/mappai-stampa/`
- `ios/` salvo la copia locale di collaudo

## 4. Input e output

Da Biblioteca, aprire File per un PDF. Impostare la lingua per riconoscimento e ascolto. Mostrare avanzamento e Annulla. Conservare le pagine nell’ordine originale. Entrare nella lettura al termine con il titolo derivato dal file. Rendere disponibili Foto, Testo, Mista, ascolto, evidenziatori, rimandi e mappa. Applicare le regole di esportazione PDF esistenti.

## 5. Vincoli

Riusare archivio, lettore e OCR locale. Lasciare l’originale in File. Mantenere allineati testo e immagine, compresa la rotazione. Una sola archiviazione completa per importazione. Materiale sintetico tenuto fuori dal prodotto. Italiano e inglese.

## 6. Prove

Dal selettore al lettore e alla riapertura, con PDF testuale, raster, misto e ruotato. Verificare riconoscimento, evidenziazione e ritorno alla fonte, annullamento, file protetto o illeggibile e scrittura fallita. Usare PDF sintetici per il banco nativo e fixture per il banco UI. Eseguire `npm test`, `npm run verifica`, diff e compilazione iPadOS.

## 7. Criterio Done

- [x] Conversione nativa verificata con `tools/inquadra/ProvaPDF.swift` su un PDF misto sintetico. Controllati testo selezionabile, Vision su raster, coordinate sulla resa normale e ruotata, file illeggibile e PDF protetto. Compilato il ponte del selettore con l’SDK del simulatore iPadOS.
- [x] In `tests/inquadra-importa.test.js` verificate scelta della lingua, riapertura, ascolto, evidenziazione, ritorno dalla mappa alla fonte, condivisione, annullamento e archivio integro con spazio esaurito. Selettore File simulato nel banco Chrome.
- [ ] Provare con Giacomo la scelta da File e il percorso completo sul suo iPad.

## 8. Condizioni di stop

Dati inviati a servizi esterni, lettura incompleta o coordinate errate, accesso oltre il documento scelto, modifica fuori perimetro o regressione senza spiegazione.
