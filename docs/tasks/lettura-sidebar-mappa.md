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

Giacomo chiede di togliere dai nodi il testo «Livello N». Conservare simboli e livello nel nome accessibile. Verificare ancora il cambio di genitore e il filtro dei livelli.

Per la stessa vista, Giacomo chiede in Cabina il selettore «Nodi della mappa» con Solo colore come scelta iniziale, Solo simboli e Colore e simboli. Usare le preferenze locali di aspetto. Conservare segnali di descrizione, evidenziatori, colonna, struttura e contenuto della mappa.

Con la precisazione successiva di Giacomo, nascondere anche «Centro» e «Libera» nei riquadri in tutte e tre le viste. Mantenere le informazioni nei nomi accessibili.

Correzione di Giacomo del 21 dicembre. Sotto la mappa una sola barra con le azioni del nodo selezionato a sinistra e quelle della mappa a destra. Togliere titolo e X. Esporta mostra solo l'icona di condivisione. La produzione dei due PDF è trattata separatamente.

Aggiornamento del 21 dicembre chiesto da Giacomo sull'anteprima in Codex. Centrare il gruppo Vista mappa sotto la console tra i comandi del nodo e quelli della mappa. Conservare il nome del cursore per VoiceOver e nasconderlo a schermo. L'icona a etichetta mostra e nasconde le caselle dei legami. Una spiegazione aumenta il tratto del 75%. Arrestare il tratto all'interno della punta. Giacomo conferma il ritorno alla fonte solo dai pulsanti p.N nella colonna. La condivisione in testata segue nel packet lettura-esportazioni. Provare la barra in entrambe le rotazioni, con e senza nodo, e verificare i legami dopo filtro, riordino e modifica.

## 5. Vincoli

GUIDA §3, ADR 0041–0044. Riusare i componenti della console e i dati del progetto, conservare le briciole e gli interruttori correnti. Nessun nuovo archivio, modifica di Studia o Docente, accesso al Vault o invio. Verifica resta temporanea. Comandi accessibili al tocco e da tastiera, italiano e inglese.

## 6. Prove

Provare parola libera e collegata, più fonti e più aree, cambio di nome e di colore, annullamento, ritorno alla stessa evidenziatura, orientamenti e filtro con rami spostati, legami trasversali, riapertura e cartella esportata completa anche con nodi nascosti. Banco Chrome con dati sintetici, entrambe le rotazioni, `npm test` e `npm run verifica`.

## 7. Criterio Done

- [x] Percorso completo e misure nei due orientamenti — `b88fcb7` modifica e annulla una parola collegata con due rimandi su due pagine, conservando i tratti dopo riapertura. `127abcd` alterna i due ordini e verifica il cambio di genitore. `9db097c` controlla dimensioni dei pulsanti, rotazione, selezione e filtro a 564, 768, 820 e 1180 px. `fdc309b` prova anche la tastiera in inglese con due aree. Prova delle risorse della build firmata a 1366 × 1024 con cinque nodi, due legami e spiegazione nella cartella riletta dopo il filtro al minimo.
- [x] Suite e copie condivise — `npm test` con il banco Chrome supera 270 prove su 270, `npm run verifica` restituisce 0 diversi, 0 mancanti, 179 uguali. Build 1.1 (9) con firma di sviluppo verificata, controllo privacy su 292 file, aggiornamento sul posto da 1.1 (8) e avvio riuscito sull'iPad Pro.
- [x] `git diff --name-only` entro il perimetro — 11 file ammessi da `29b1c64` a `fdc309b` oltre a questo packet e HANDOFF. Nessun file condiviso o sorgente iOS modificato.
- [x] Icone nel gruppo Vista mappa — `c768746` mantiene i nomi accessibili in italiano e inglese, i bersagli da 44 px e la freccia che cambia direzione. Provati tocco e tastiera, icone a 1180, 820 e 768 px e riapertura della mappa in verticale in Codex. Banco Chrome con 273 prove superate su 273, 179 copie condivise identiche.
- [x] Nodi senza etichetta numerica — `5f6497c` conserva nome accessibile e testo del concetto ai livelli 1, 2 e 3. Provati cambio di genitore, annullamento, legami trasversali e cursore. Banco Chrome con 273 prove superate su 273.
- [x] Cabina e nodi — `453738d` aggiunge la scelta locale Solo colore, Solo simboli o Colore e simboli. Banco Chrome con 274 prove superate su 274. Verificati preferenza alla riapertura, icone delle note, nodi selezionati, colonna, stato Salvata e tastiera in inglese.
- [x] Centro e parole libere — `6b9f8f7` mantiene le diciture nei nomi accessibili e le toglie dai riquadri in tutte e tre le viste. Riaperta in Codex la mappa con nove nodi in verticale. Banco Chrome con 274 prove superate su 274, incluse le etichette in inglese. Copie condivise identiche, 179 su 179. Da `73ffe2b` nove file ammessi incluso HANDOFF, nessuna modifica iOS.
- [x] Barra unica — `ba0e760` mette a sinistra i comandi del nodo e a destra quelli della mappa con l'icona di condivisione. A 564, 768, 820, 1024 e 1366 px verificati ordine, una sola riga, altezza invariata della mappa e bersagli da almeno 44 px. Doppia selezione, tocco sullo sfondo e Invio tolgono la selezione. Banco Chrome con 275 prove superate su 275. Copie condivise identiche, 179 su 179.
- [x] Controlli centrati, etichette e frecce nella mappa di lettura — `744f65d` sposta il gruppo nel piede. Il comando Parole dei legami conserva la selezione e i tratti anche dopo il filtro e il ritorno dalla lettura. `75981ba` distingue 2 e 3,5 px con la fine del tratto dentro la punta. Banco iPad con Chrome, 283 prove su 283. `05f68d1` mantiene i rimandi solo nella colonna come confermato da Giacomo. Ripetute le cinque prove di fonte e di barra da 564 a 1366 px. Risultano 179 copie condivise identiche.
- [ ] Prova manuale su iPad con Giacomo — aspetta Giacomo.

> Contabilità chiusa da «contabile» il 21/12/2026: 9 con prova · 1 aspettano Giacomo · 0 non verificabili.

## 8. Condizioni di stop

Percorso o requisito non verificabile, conflitti con ADMIN, rischio di perdita dei dati, modifica fuori perimetro o al formato di consegna, regressione non spiegata.
