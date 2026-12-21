# Studente · Parole e livelli nella mappa

Stato — approvato da Giacomo in chat il 21 dicembre 2026 dopo la prova di 1.1 (8). Prima la console con ADR 0045, poi la mappa. Base `fdc37f1`. Percorsi nel Reader.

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

## 5. Vincoli

GUIDA §3, ADR 0041–0044. Riusare i componenti della console e i dati del progetto, conservare le briciole e gli interruttori correnti. Nessun nuovo archivio, modifica di Studia o Docente, accesso al Vault o invio. Verifica resta temporanea. Comandi accessibili al tocco e da tastiera, italiano e inglese.

## 6. Prove

Provare parola libera e collegata, più fonti e più aree, cambio di nome e di colore, annullamento, ritorno alla stessa evidenziatura, orientamenti e filtro con rami spostati, legami trasversali, riapertura e cartella esportata completa anche con nodi nascosti. Banco Chrome con dati sintetici, entrambe le rotazioni, `npm test` e `npm run verifica`.

## 7. Criterio Done

- [ ] Percorso completo e misure nei due orientamenti
- [ ] Suite e copie condivise
- [ ] `git diff --name-only` entro il perimetro
- [ ] Prova manuale su iPad con Giacomo — aspetta Giacomo.

## 8. Condizioni di stop

Percorso o requisito non verificabile, conflitti con ADMIN, rischio di perdita dei dati, modifica fuori perimetro o al formato di consegna, regressione non spiegata.
