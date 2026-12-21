# Studente · Parole e livelli nella mappa

Stato — eseguito, verifiche automatiche superate. In attesa della prova di Giacomo sulla 1.1 (9). Approvato il 21 dicembre 2026 dopo la 1.1 (8). Prima la console con ADR 0045, poi la mappa da `29b1c64`. Percorsi nel Reader.

## 1. Obiettivo unico

Modificare la mappa della lettura dalla stessa console, mantenendo il legame tra ogni parola e le sue evidenziature.

## 2. File consentiti

- `public/js/studente/inquadra*.js`
- `public/css/inquadra*.css`
- `public/index.html` per caricare le risorse locali
- `tests/inquadra*.test.js`
- `tools/inquadra/banco.cjs`
- `docs/tasks/lettura-sidebar-mappa.md`
- `docs/HANDOFF.md`
- `LEGGIMI-studente.md`

## 3. File vietati

- `public/js/app.js`
- `public/js/mappai-*.js`
- `public/css/regia-studente.css`
- `public/js/studente/console.js`
- `public/demo/`
- `plugins/`
- `ios/` esclusa l'eventuale compilazione in una copia temporanea isolata

## 4. Input e output

Mappa usa la colonna con le parole raggruppate per area, senza titoletti o citazioni. Ogni voce ha testo, pagina in forma p.N e simbolo su fondo colorato a destra. Il simbolo apre Modifica con parola, scelta o creazione dell'area. Conservare tutte le fonti, la selezione del nodo, l'assistente iniziale e i collegamenti.

Dentro la mappa, secondo la precisazione di Giacomo, un solo gruppo con Centra, Riordina alternato dall’alto e da sinistra e il cursore dei livelli. Niente più o meno. I concetti liberi restano raggiungibili. Sotto la mappa Aree, Parole, Rivedi, Esporta. Conservare ritorno al foglio e Annulla.

Precisazione di Giacomo durante il collaudo del 21 dicembre 2026. Solo icone per i due pulsanti del gruppo Vista mappa, anche in verticale. Conservare i nomi accessibili, la freccia che indica il prossimo riordino e il cursore Livelli con il conteggio.

## 5. Vincoli

GUIDA §3, ADR 0041–0044. Riusare i componenti della console e i dati del progetto, conservare le briciole e gli interruttori correnti. Nessun nuovo archivio, modifica di Studia o Docente, accesso al Vault o invio. Verifica resta temporanea. Comandi accessibili al tocco e da tastiera, italiano e inglese.

## 6. Prove

Provare parola libera e collegata, più fonti e più aree, cambio di nome e di colore, annullamento, ritorno alla stessa evidenziatura, orientamenti e filtro con rami spostati, legami trasversali, riapertura e cartella esportata completa anche con nodi nascosti. Banco Chrome con dati sintetici, entrambe le rotazioni, `npm test` e `npm run verifica`.

## 7. Criterio Done

- [x] Percorso completo e misure nei due orientamenti — `b88fcb7` modifica e annulla una parola collegata con due rimandi su due pagine, conservando i tratti dopo riapertura. `127abcd` alterna i due ordini e verifica il cambio di genitore. `9db097c` controlla dimensioni dei pulsanti, rotazione, selezione e filtro a 564, 768, 820 e 1180 px. `fdc309b` prova anche la tastiera in inglese con due aree. Prova delle risorse della build firmata a 1366 × 1024 con cinque nodi, due legami e spiegazione nella cartella riletta dopo il filtro al minimo.
- [x] Suite e copie condivise — `npm test` con il banco Chrome supera 270 prove su 270, `npm run verifica` restituisce 0 diversi, 0 mancanti, 179 uguali. Build 1.1 (9) con firma di sviluppo verificata, controllo privacy su 292 file, aggiornamento sul posto da 1.1 (8) e avvio riuscito sull'iPad Pro.
- [x] `git diff --name-only` entro il perimetro — 11 file ammessi da `29b1c64` a `fdc309b` oltre a questo packet e HANDOFF. Nessun file condiviso o sorgente iOS modificato.
- [x] Icone nel gruppo Vista mappa — `c768746` mantiene i nomi accessibili in italiano e inglese, i bersagli da 44 px e la freccia che cambia direzione. Provati tocco e tastiera, icone a 1180, 820 e 768 px e riapertura della mappa in verticale in Codex. Banco Chrome con 273 prove superate su 273, 179 copie condivise identiche.
- [ ] Prova manuale su iPad con Giacomo — aspetta Giacomo.

> Contabilità chiusa da «contabile» il 21/12/2026: 4 con prova · 1 aspettano Giacomo · 0 non verificabili.

## 8. Condizioni di stop

Percorso o requisito non verificabile, conflitti con ADMIN, rischio di perdita dei dati, modifica fuori perimetro o al formato di consegna, regressione non spiegata.
