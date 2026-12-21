# Copia del modulo condiviso dopo la correzione dell’avvio

17 dicembre 2026. Seguito tecnico del bug di avvio approvato da Giacomo nel docente, `docs/tasks/avvio-silenzioso-chiave-ai.md`. Il confronto prima della correzione dà 45 differenze. Dopo la correzione l’unica nuova differenza è `mappai-ui-modals.js`, la cui copia locale coincide ancora byte per byte con il file iniziale del docente.

## 1. Obiettivo unico

Mantenere identica la copia del modulo delle finestre senza modificare l’avvio locale di Studente.

## 2. File consentiti

- `docs/tasks/avvio-silenzioso-chiave-ai.md`
- `docs/HANDOFF.md`
- `public/index.html`
- `public/js/mappai-ui-modals.js`

## 3. File vietati

Tutte le altre copie, l’adapter dello Studente, i test esistenti, lo script di sincronizzazione e il progetto iOS.

## 4. Vincoli

Seguire `RIUSO.md`. Usare la funzione di copia del progetto limitandola al solo modulo verificato. Aggiornare il richiamo nell’indice. Lasciare inattivo il catalogo AI in Studente.

## 5. Prove

Confronto byte per byte, `node tools/sincronizza.js --verifica`, `MAPPAI_TEST_IPAD=1 npm test`, apertura della demo, interazione in Chrome e WKWebView e controllo dei file cambiati rispetto alla copia iniziale.

## 6. Criterio Done

Nessuna nuova divergenza, nessun errore aggiuntivo rispetto al riferimento. Apertura di una mappa di prova e uso dei menu senza avvisi o accesso ai servizi AI.

## 7. Stop

Fermarsi se il modulo di partenza divergeva già, compare un conflitto locale oppure la copia coinvolge altri file.

## 8. Esito

Sincronizzato il solo `js/mappai-ui-modals.js` con la procedura di `tools/sincronizza.js` e aggiornato il riferimento nell’indice. Il modulo coincide con quello del docente. Il confronto torna a 133 file uguali, 45 diversi e nessun file mancante. L’elenco delle differenze coincide con quello precedente alla modifica. La verifica dei blocchi dell’indice distingue ancora la mappa e alcune finestre specifiche delle due applicazioni.

Con la demo locale di Sistema Albero nessun avviso relativo alle credenziali AI e nessun invio ai fornitori. Al primo avvio si vede il messaggio previsto sulle due mappe dimostrative. Passati i controlli dei menu in Chrome e WKWebView. Con le prove per iPad attive passano 169 test su 170. Il solo errore di `tests/riuso-divergenza.test.js` riguarda le 45 differenze pregresse. Nessuna build iOS o prova su dispositivo fisico.
