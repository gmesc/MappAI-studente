# Mappa dell'allievo e voce · Reader

Approvato da Giacomo il 21 dicembre, insieme alle prove e all'ADR 0042. Percorsi riferiti alla radice del Reader. Dopo la raccolta.

## 1. Obiettivo unico

Costruire e spiegare una mappa a partire dalla raccolta di un documento e poterne esportare una copia leggibile in Docente.

## 2. File consentiti

- `docs/tasks/lettura-mappa.md`
- `docs/HANDOFF.md`
- `LEGGIMI-studente.md`
- `public/js/studente/inquadra*.js`
- `public/css/inquadra*.css`
- `public/index.html` per i riferimenti
- `tests/inquadra*.test.js`
- `tools/inquadra/`
- `plugins/mappai-inquadra/` per voce ed esportazione locale esplicita
- `tools/plist-ipad.py` per i motivi dei permessi microfono e riconoscimento vocale
- `public/js/studente/adapter.js` solo per leggere la spiegazione di legami importati
- `public/js/mappai-d3-render.js` solo copia identica da Docente dopo il suo packet
- `public/js/mappai-studio-view.js` solo copia identica da Docente dopo il suo packet
- `public/js/mappai-studio-draw.js` solo copia identica da Docente dopo il suo packet
- `public/js/mappai-studio-layouts.js` solo copia identica da Docente dopo il suo packet

## 3. File vietati

- `public/js/app.js`
- `public/demo/`
- `public/traduzioni/`
- `public/css/regia-studente.css`
- `ios/` esclusa la normale rigenerazione ignorata in una copia di collaudo

Esclusi Zaino, prompt, motori, rete delle consegne, progetti di altri e pubblicazione.

## 4. Input e output

Dalle parole a una radice, rami e collegamenti liberi. Trascinamento con anteprima, equivalente accessibile e livelli ricalcolati. Descrizioni, parole del legame e spiegazioni con tastiera, dettatura e riascolto. Esportazione esplicita della sola mappa, in una nuova cartella leggibile in Docente. Nessuna modifica alle mappe ricevute.

## 5. Vincoli

ADR 0043 approvato da Giacomo. Verificare l'assistente facoltativo per radice, nomi e colori delle macroaree, l'inserimento vicino all'area senza arco, il passaggio a un aggancio esplicito e la revisione delle parole senza legami.

GUIDA §3, in particolare 1–7, 10–16, 18 e 21–22. Identità stabili. Conferma prima di cambiare genitore, impedire cicli gerarchici. Riconoscimento esclusivamente sul dispositivo, senza registrare, permesso su richiesta, stop su uscita e interruzione. Nessun audio, foto o OCR completo nell'esportazione. In verifica resta la sola lettura.

## 6. Test

`npm test`, perimetro, copie dopo sincronizzazione, build senza firma, prove UI. Livelli, ramo spostato, ciclo e collegamenti trasversali, accesso senza trascinare, testo ostile, salvataggio, annullamento, voce assente o interrotta, cartella dimostrativa letta con le regole di Docente.

## 7. Criterio Done

- [x] Mappa modificabile e riapribile con i tre tipi di testo. Il 21 dicembre, logica e dettatura in `c4ddd14` e `67fb20d`, interfaccia in `406ecee` e `cd9eaff`, cartella in `f47114e`, comando senza coordinate in `0daab20`. Verificato il perimetro prima di ogni commit. 241 prove con Chrome, più la successiva prova mirata di scelta diretta e con tastiera. Sul simulatore A16 il lettore ha aperto File con una cartella sintetica da quattro nodi. `tools/inquadra/ProvaCartella.swift` controlla nomi, separazione e pulizia. Nessun microfono reale e nessuna consegna eseguita.
- [ ] Prova di compatibilità andata e ritorno dopo il packet Docente.
- [ ] Suite e build documentate. Dettatura ed esportazione su iPad da provare con Giacomo.

## 8. Condizioni di stop

Richiesta di rete o nuovi formati incompatibili, perdita di dati, uso di un percorso non verificato, errore nuovo non spiegato o interventi concorrenti incompatibili.
