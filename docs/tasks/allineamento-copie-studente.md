# Allineamento delle copie di Studente

21 dicembre 2026 · manutenzione richiesta da Giacomo dopo il consolidamento delle pelli.

## Obiettivo

Analizzare le 38 differenze segnalate da `node tools/sincronizza.js --verifica` tra Studente `b24e9fd` e Docente `4e1bd2cf`. Allineare le copie compatibili con l'uso offline e con i comandi iPad. La divergenza fa fallire il controllo di riuso. Una prova in una copia isolata permette di distinguere le differenze innocue dai cambi di comportamento.

## Perimetro

- Solo le 38 risorse diverse già registrate in `tools/sincronizza.js`, copiate con lo strumento di RIUSO.md. Se indispensabile, aggiungere all'elenco il supporto condiviso ai comandi PDF.
- Riferimenti e versioni in `public/index.html`, adattamento dei comandi locali in `public/js/studente/documenti.js` e misure iPad in `public/css/regia-studente.css`.
- Prove in `tests/regia-studente.test.js`, `tests/stile-report-ipad-0132.test.js` e test specifici della compatibilità delle copie. Questo documento e `docs/HANDOFF.md`.
- Esclusi il progetto Docente, le modifiche manuali alle copie, `app.js`, dati, demo, progetto nativo, sito, servizi di rete, generazione e pubblicazione.

## Verifica e arresto

Ripetere il controllo byte per byte e quello dei blocchi HTML, eseguire `npm test`, provare in profili temporanei STUDIA, mappa, materiali, attività e report. Confrontare i file cambiati con il perimetro. Il lavoro è completo quando le copie compatibili sono allineate e le eventuali eccezioni motivate. Fermare l'allineamento del singolo gruppo se richiede un cambio di formato, un servizio esterno o una modifica in Docente.

## Analisi delle 38 differenze

Il confronto iniziale trovava 140 copie uguali, 38 diverse e nessuna mancante. Le 38 copie erano versioni precedenti dei file di Docente. Ho provato il riallineamento in una cartella temporanea prima di usare `node tools/sincronizza.js` in Studente. Tutti i gruppi sono stati copiati integralmente. Nelle righe JavaScript ogni nome indica `public/js/mappai-<nome>.js`.

| Gruppo | Copie | Risorse | Effetto in Studente e controllo |
| --- | ---: | --- | --- |
| Traduzioni | 2 | `traduzioni/it_translations.js`, `traduzioni/en_translations.js` | Dizionari allineati. Le azioni del report usano le etichette localizzate. |
| Stili | 4 | `css/style.css`, `css/mappai-modal-tokens.css`, `css/mappai-stile-manifesto.css`, `css/mappai-console-manifesto.css` | Controlli, tabelle e spazi della console. Il foglio locale conserva la maniglia da 44 px e lo spazio di 14 px tra barra e materiali. |
| JavaScript per l’interfaccia | 8 | `modal-core`, `modal`, `console-bento`, `bento-composizione`, `console-manifesto`, `a11y`, `ui-canvas`, `tts-reader` | Navigazione, icone, stati accessibili e lettura. Provati apertura e chiusura della barra, percorso, disposizione e caratteri della Cabina. |
| JavaScript per progetti e file | 5 | `teach-core`, `storage-lang`, `files-core`, `vault-manager`, `vault-io` | Le funzioni per le cartelle di Docente restano inattive su iPad. Verificate la demo offline e la riapertura dei dati di prova dopo il ricaricamento. Nessuna migrazione. |
| JavaScript per mappe e documenti | 10 | `d3-render`, `studio-view`, `timeline`, `print-layout`, `doc-bar`, `doc-head`, `study-doc`, `causal-chains`, `branch-synthesis`, `print-dossier` | Disegno, caratteri, barre e stampa. Verificati i PDF delle due viste della mappa e del Foglio dei nodi, compresi nome, intestazione e fine file. |
| JavaScript per prove e risultati | 9 | `docedit-core`, `quiz-print`, `active-study`, `live-core`, `live-reports`, `scelta-view`, `scelta`, `mastery-view`, `flashcards-sr` | Consegna, report e comandi PDF. Provate scelta multipla, domande aperte e flashcard fino alla riapertura del report. |

## Compatibilità iPad

La vista dell’esito aggiornata richiede anche `mappai-nome-pdf.js`. Aggiunto all’elenco di sincronizzazione e caricato dopo `mappai-modal.js`. Aggiornate le versioni delle risorse in `public/index.html`. Il totale passa da 178 a 179 copie.

Il modulo locale `studente/documenti.js` conserva l’apertura con un tocco del report già salvato alla consegna e il salvataggio diretto delle due viste in MAPPE PDF. Gli altri comandi usano il menu condiviso. Il test della barra di stampa riconosce il pulsante anche quando `type` precede `onclick`. La prova nel browser verifica la presenza di un unico comando di stampa visibile e la riapertura da «Le tue prove».

## Esito del 21 dicembre 2026

- `node tools/sincronizza.js --verifica` trova 179 file identici, zero diversi e zero mancanti. Superato anche `riuso-divergenza.test.js`.
- `npm test` supera 172 prove e ne salta 6 che richiedono Chrome. Con `MAPPAI_TEST_IPAD=1 npm test` passano tutte le 178 prove.
- Il controllo separato `python3 -B tools/estrai-index.py --confronta` resta invariato. Otto blocchi coincidono. Quattro differiscono per menu della mappa (`map-view`), comandi della fonte (`source-modal`), etichetta di stampa (`dossier-print-modal`) e pannello delle flashcard (`study-player-modal`, con fronte e retro di uguale altezza in Studente). Tre vecchi identificatori mancano in Docente (`user-profile-modal`, `vault-manager-modal`, `quiz-modal`). Questi blocchi sono esterni alle 38 copie. Conservate le personalizzazioni iPad.
