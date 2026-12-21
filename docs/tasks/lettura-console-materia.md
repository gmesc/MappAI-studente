# Studente · La console di Leggi e Biblioteca

Stato — approvato da Giacomo in chat il 21 dicembre 2026 dopo la prova di 1.1 (8). Prima la console con ADR 0045, poi la mappa. Base `fdc37f1`. Percorsi nel Reader.

## 1. Obiettivo unico

Dare a Leggi e Biblioteca la stessa cornice di Studia e una sidebar adatta alla fase di lavoro. Usare il filtro Materia di Biblioteca secondo l’ADR 0045.

## 2. File consentiti

- `public/js/studente/inquadra*.js`
- `public/css/inquadra*.css`
- `public/index.html` per caricare le risorse locali
- `tests/inquadra*.test.js`
- `tools/inquadra/banco.cjs`
- `docs/tasks/lettura-console-materia.md`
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

Stessa testata, briciole, Cabina, margini e pannelli di Studia. Maniglia in alto a sinistra. In Leggi le opzioni di scansione affiancano la fotocamera. In Biblioteca la colonna raccoglie il filtro Materia come in Docente e la navigazione della raccolta e del cestino. Titolo e materia modificabili. Solo la lettura semplice usa l'intera larghezza senza maniglia.

Evidenzia apre la colonna con Da sistemare, aree colorate e Nuova area. Il comando diventa Lettura con gli occhiali. Stessa larghezza nelle due posizioni, 10 px per lato, eliminato Fine per questa modalità. In basso a destra velocità, ripeti e Ascolta. Mantenere distinte Aggiungi pagina e Rifai foto. La mappa riutilizzerà la colonna nel packet successivo.

## 5. Vincoli

GUIDA §3, ADR 0041–0044. Riusare i componenti della console e i dati del progetto, conservare le briciole e gli interruttori correnti. Nessun nuovo archivio, modifica di Studia o Docente, accesso al Vault o invio. Verifica resta temporanea. Comandi accessibili al tocco e da tastiera, italiano e inglese.

## 6. Prove

Confrontare Studia, Leggi e Biblioteca. Verificare maniglia, filtri, letture precedenti, nuova materia, salvataggio automatico e manuale, annullamento, ripristino, apertura delle aree, toggle, comandi e scatto con parole esistenti. Banco Chrome con dati sintetici, entrambe le rotazioni, `npm test` e `npm run verifica`.

## 7. Criterio Done

- [x] Percorso completo e misure nei due orientamenti — `1f2a866` riusa la console di Studia. Confrontati margini, altezza della testata e larghezza dei pannelli a 820 × 1180 e 1180 × 820. In `e07c1d6` passano l'inserimento della materia, il filtro insieme alla ricerca, l'aggiunta di una pagina, il cestino e la riapertura. In `83ae105` la colonna cambia con Evidenzia e Lettura. In `4bb0f11` comandi audio e foto, tocco a 564, 768 e 820 px con titolo lungo.
- [x] Suite e copie condivise — 263 prove superate con Chrome su 263, 179 copie identiche a Docente.
- [x] `git diff --name-only` entro il perimetro — 16 file di guida, prove e risorse da `15f5e00` a `4bb0f11` e i due documenti di stato. Tutti ammessi dal §2.
- [ ] Prova manuale su iPad con Giacomo — aspetta Giacomo.

> Contabilità chiusa da «contabile» il 21/12/2026: 3 con prova · 1 aspettano Giacomo · 0 non verificabili.

## 8. Condizioni di stop

Percorso o requisito non verificabile, conflitti con ADMIN, rischio di perdita dei dati, modifica fuori perimetro o al formato di consegna, regressione non spiegata.
