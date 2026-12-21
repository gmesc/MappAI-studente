# MappAI Studente su iPad · restyle

21 dicembre 2026, seguito sulle tabelle di STUDIA. Giacomo estende i puntini di sospensione ai nomi lunghi dei materiali. Conservare la leggibilità di formato, tipo e data, l'apertura del file dal percorso completo e i messaggi delle tabelle vuote. Prova con due nomi simili nella sola demo temporanea, nello stesso perimetro grafico.

21 dicembre 2026, seguito sulla sidebar di STUDIA. Giacomo chiede lo stesso grigio per la superficie principale e la selezione, un rientro della selezione da entrambi i lati e i puntini sui titoli lunghi. Conservare il nome intero, la classe, gli allineamenti e il tocco in entrambi gli orientamenti. Si applica il perimetro locale del §2. Il confronto delle 38 copie è trattato separatamente in [Allineamento delle copie](allineamento-copie-studente.md).

21 dicembre 2026. Per la richiesta di Giacomo di avvicinare Studente a Docente durante il consolidamento su `main`, applicare la veste di INSEGNA alla gerarchia di STUDIA, ai materiali e agli stati dei comandi. L'allineamento tipografico riprende la decisione del 4 dicembre su Atkinson Hyperlegible Next in `docs/tasks/font-atkinson-next.md` di Docente. Mantenere le preferenze di chi ha scelto un altro carattere e i bersagli da almeno 44 px. Verificare sia il primo avvio sia il ritorno con una scelta salvata. Lasciare invariati i dati, il progetto iOS e tutte le altre copie.

16 dicembre 2026, seguito sui menu. Giacomo ha sostituito il grassetto in hover con un ingrandimento del 2% in 0,2 s con curva ease-in-out. Segue il packet `docs/tasks/regia-hover-menu.md` nel docente. Per gli stessi controlli nel Reader il §2 autorizza il foglio locale, il riferimento a quel foglio, i test e i due documenti. Rispettare il tocco e la riduzione del movimento.

16 dicembre 2026. Giacomo ha chiesto la verifica degli allineamenti verticale e orizzontale fra titolo e chevron su tutte le superfici. Nel Reader il mandato riguarda le testate richiudibili di STUDIA. Limitare l’intervento a questo packet e a `tests/regia-studente.test.js`. Verificare che le colonne siano stabili e i centri allineati, con gruppi aperti e chiusi in entrambi gli orientamenti. Usare solo la demo locale. Lasciare invariati l’app, le dipendenze e le copie condivise.

15 dicembre, seguito della revisione. La decisione di Giacomo sulle tendine riguarda anche gli stessi controlli nel Reader, senza bordo e con peso 600 al passaggio del puntatore. Si applicano lo stesso perimetro e le stesse prove del riesame, compreso il tocco senza hover persistente. Riferimento nel docente in `docs/tasks/regia-tendine-filtri.md`.

## 1. Obiettivo

Estensione del 15 dicembre 2026. Giacomo ha affidato la revisione autonoma di MappAI e di Studente su iPad, inclusa la verifica indipendente. Per il riesame del Reader aggiornare solo il foglio locale, il suo riferimento nella pagina, il test dedicato e la documentazione di questo packet. Preservare le copie del progetto madre e le scelte approvate per l’iPad. Il lavoro è coordinato dal packet `docs/tasks/restyle-riesame-grafico.md` nel progetto MappAI re.

15 dicembre 2026. Giacomo ha esteso la preparazione delle pelli a MappAI Studente. Adottare i ruoli grafici del §18 della mappatura di MappAI re nella console STUDIA, scambio, impostazioni, documenti, mappa e attività. Conservare le dimensioni didattiche approvate sull’iPad e la maniglia del pannello diviso. Revisione indipendente sulle anteprime prima del montaggio locale.

## 2. File consentiti

- `public/css/regia-studente.css` — stile del solo Reader.
- `public/index.html` — collegamento e versione dei soli asset interessati.
- `public/js/mappai-quiz-mc-view.js` — soltanto la copia identica del renderer del quiz della stessa revisione, secondo RIUSO.md.
- Per la sola tipografia del 21 dicembre, copie identiche da Docente di `public/js/mappai-font-core.js`, `public/js/mappai-font.js`, `public/js/vendor/atkinson-font.js`, `public/js/vendor/atkinson-incorpora.js`, dei quattro `public/fonts/Atkinson-*.ttf` e di `public/fonts/OFL-Atkinson.txt`. Nessuna sincronizzazione generale.
- `tests/regia-studente.test.js`
- `docs/HANDOFF.md`
- `docs/tasks/restyle-studente-ipad.md`

## 3. File vietati

- `public/js/app.js`
- `public/js/studente/`
- `public/demo/`
- `ios/`
- `docs/sito/`

## 4. Verifica e limiti

Confrontare con la Regia del docente e i vincoli locali di RIUSO.md. Una pelle specifica evita di importare nel Reader dipendenze del docente. Usare i dati dimostrativi in profili temporanei. Provare orientamento verticale e orizzontale, comandi, stati di selezione e contenuti lunghi. Eseguire `npm test`, `node tools/sincronizza.js --verifica` e confronto delle modifiche. Registrare separatamente problemi già presenti e funzioni native.

## 5. Criterio Done

- [x] Valutazione delle pelli rispetto ai ruoli grafici e alle misure tablet.
- [x] Prove delle schermate montate e annotazione dei limiti.
- [x] Aggiornamento dei riferimenti, controllo delle copie e dei test.

## 6. Stop

Lasciare separate le correzioni di logica, i formati di scambio e la risincronizzazione delle altre copie. Nessuna installazione su dispositivi personali o pubblicazione.

## 7. Risultati

15 dicembre 2026. Montaggio grafico locale completato dopo confronto indipendente con la Regia 1.0 e le varianti 0126 e 0128. Il collegamento a `regia-studente.css` segue `studente.css`. Gli stili della pagina docente del quiz sono circoscritti a `.qmc-live`. Le due app condividono la stessa copia di `mappai-quiz-mc-view.js`. Restano invariati i dati dimostrativi, i formati e i comportamenti.

| Ambiente | Verifica |
| --- | --- |
| Simulatore iPad A16, iPadOS 26.5 | Avvio di Studia con i due progetti demo sulla copia temporanea della build locale per simulatore, con le risorse web aggiornate. Simulatore di prova rimosso. |
| WKWebView a 820 × 1180 e 1180 × 820 | 26 stati su 26, 462 misure, nessun errore JavaScript o controllo tagliato. Libreria con e senza progetto, ricezione e indirizzo, impostazioni, mappa, strumenti, materiali, sintesi e attività. Verificati anche i 16 controlli grafici della barra di lettura, inclusi maniglia, contatore allineato, chiusura da 44 px e stampante viola. |
| Chrome con tocco a 768 × 1024 e 1024 × 768, mouse e tastiera a 1180 × 820 | 14 viste principali nelle due orientazioni e 55 stati di attività. Quiz, domande aperte, criteri, giudizio, modalità Meta, scelta, esito, flashcard, pannello diviso, opzioni PDF e foglio nodi. 643 misure, 409 comandi da almeno 44 × 44 px e nessuna eccedenza della pagina. Alcune attività sono state aperte con i metodi pubblici del Reader e provate con gesti sui controlli. |

La galleria locale `Regia-pelli.html` raccoglie le 96 immagini del Reader insieme alle prove delle superfici di MappAI. La prova visiva non certifica i gesti su un iPad fisico, l’audio, la stampa o la ricezione via rete. Il progetto iOS va ricostruito per portare le risorse su un dispositivo.

`npm test` supera 164 test su 165, comprese le due prove in `tests/regia-studente.test.js`. L’unico errore rimane `tests/riuso-divergenza.test.js`. Il controllo `node tools/sincronizza.js --verifica` rileva 133 copie identiche, 45 diverse e nessuna mancante. La verifica iniziale con il nuovo quiz nel progetto madre ne segnalava 46. Le altre 45 divergenze precedevano il restyle e sono rimaste intatte.

## 8. Riesame autonomo del 15 dicembre

Montaggio e revisione indipendente della pelle locale. Per questa iterazione sono cambiati `public/css/regia-studente.css`, il riferimento in `public/index.html`, `tests/regia-studente.test.js`, questo packet e `docs/HANDOFF.md`. Nessuna modifica alle copie condivise o al progetto iOS. La mappatura di riferimento è il §22 di `docs/tasks/restyle-montaggio-e-copertura.md` di MappAI re.

| Ambito | Riscontro |
| --- | --- |
| Libreria, navigazione e controlli | Rese più leggibili le briciole e portati a 44 px i bersagli insufficienti, compresi ordinamento e comandi della mappa. Verificati puntatore, stato selezionato e fuoco da tastiera. |
| Albero e mappa libera | Nomi scuri sui fondi chiari senza perdere la tinta del bordo e i numeri dei passi. Il contrasto sui due esempi ambra e magenta passa a 9,13 e 8,66. Nome bianco sulla radice scura della mappa libera. |
| Vista affiancata | Con indice aperto e documento affiancato, il cursore dei livelli rimane raggiungibile. A 1024 e 1180 misura rispettivamente 88 × 44 e 116 × 44 px. Controllati anche la barra di lettura, il timer e i comandi sul retro delle flashcard. |

157 immagini nella nuova galleria locale `Regia-riesame.html`.

- WKWebView, verticale e orizzontale, 820 e 1180 px. Superati 46 stati, 978 misure e 16 controlli della barra di lettura. Per i quattro scatti della mappa libera il banco ha fornito un timer di 16 ms a `requestAnimationFrame` perché la vista nascosta sospende il disegno. L’app mantiene il proprio renderer.
- Chrome alle larghezze 768, 1024 e 1180. Controllate 14 viste principali, 42 stati dei pannelli e 55 delle attività. Nelle attività 409 bersagli misurati di almeno 44 × 44 px. Nessuna eccedenza della pagina.
- Passano i quattro test grafici e 166 su 167 nella suite generale. Resta il solo `tests/riuso-divergenza.test.js`. Confermate 133 copie identiche, 45 diverse già prima del riesame e zero mancanti.

Restano separati gli aiuti condivisi che citano i tasti del mouse nell’indice e nelle opzioni avanzate. Una nuova build iOS e i gesti su dispositivo fisico, compresi ricezione, stampa e voce, non fanno parte di questa verifica.

## 9. Tendine e filtri Classe

15 dicembre 2026. Decisione di Giacomo dopo il riesame. Il foglio locale applica l’assenza di bordo a Classe, Ramo, Angolo e Livello del Foglio nodi. Peso 400 al tocco, 600 al passaggio del mouse abilitato. Restano leggibili freccia, segnale di errore e focus. Prove in Chrome con 44 riscontri, in WKWebView con 8. Verificato il Foglio nodi a 166 × 44 px con le quattro famiglie di caratteri. Aggiornati `public/css/regia-studente.css`, il riferimento in `public/index.html` e `tests/regia-studente.test.js`. Cinque test grafici superati, 167 su 168 nella suite generale. Restano le 45 divergenze già registrate.

## 10. Allineamento delle testate del 16 dicembre 2026

In STUDIA la maniglia della navigazione è autonoma. Le testate richiudibili sono quelle delle materie e dei materiali. Il test ordinario controlla il centraggio e le distanze CSS. Per misurare anche il disegno effettivo, con Chrome disponibile e Playwright risolvibile da Node, eseguire `MAPPAI_TEST_IPAD=1 node --test tests/regia-studente.test.js`. La prova apre la demo locale a 768 × 1024 e 1024 × 768 e misura i gruppi aperti e chiusi. Tolleranze di 1 px sui centri verticali e 0,5 px su rientri, distanze e colonne. Distanza tra icona e testo di 6 px nelle materie e 7 px nei materiali. Una controprova temporanea ha rilevato uno spostamento di 4 px su ciascun asse.

Sette prove grafiche superate. Con il browser attivo passano 169 test su 170. Con `npm test` ordinario ne passano 168 e la prova nel browser viene saltata. L’unico errore, già presente prima della modifica, riguarda le copie condivise. `node tools/sincronizza.js --verifica` conferma 133 copie identiche, 45 differenti e nessuna mancante.

Controllati anche i comandi della guida e «Altre opzioni» in Chrome e WKWebView. Le prove WebKit hanno usato le dimensioni 820 × 1180 e 1180 × 820. In Chrome sono state verificate anche «La fonte» e «Fonti e Note Approfondite» con dati fittizi. Nessuna correzione necessaria nelle risorse dell’app. Nessuna prova su iPad fisico.

## 11. Apertura dei menu

17 dicembre 2026. La decisione del 16 dicembre sostituisce il cambio di peso del §9. I comandi Classe, Ramo, Angolo e Livello del Foglio nodi mantengono il valore a 400. Con puntatore fine crescono del 2% e tornano alla misura iniziale in 0,2 s con curva `ease-in-out`. Bordo e ombra decorativa restano assenti. Lo stato disabilitato, il tocco e la riduzione del movimento escludono l’ingrandimento.

Verificati il foglio locale, il richiamo in `public/index.html` e i test di `tests/regia-studente.test.js`. 48 riscontri in Chrome e 8 in WKWebView alle dimensioni di iPad. Controllati anche focus e freccia. Nessuna prova su iPad fisico. Con il browser attivo superate 169 prove su 170. Resta la verifica delle copie condivise, separata dal lavoro grafico.

## 12. STUDIA e INSEGNA

21 dicembre 2026. STUDIA riprende da INSEGNA il percorso con corpi 30 e 18 px, la selezione grigia in grassetto, le icone allineate alle materie, i pannelli bianchi, le tabelle e i colori dei comandi. Su iPad restano visibili le etichette delle azioni. Il pulsante per chiudere e riaprire la barra laterale si trova nella testata. L’avviso iniziale lascia liberi i comandi.

La demo locale è stata provata in Chrome a sei larghezze da 744 a 1366 px e in WKWebView su Mac a 820 × 1180 e 1180 × 820. Verificati i quattro caratteri, il titolo lungo, il tocco e la barra laterale. In Chrome controllati anche la scelta salvata in Cabina, la mappa dimostrativa, lo scambio e l’incorporamento di Atkinson Next normale e grassetto in un PDF in memoria. Nessuna installazione o prova su iPad fisico.

Prima del riallineamento delle copie, con `MAPPAI_TEST_IPAD=1 npm test` passano 172 prove su 173, comprese tutte le 10 grafiche. Senza il browser sono 169 superate e 3 saltate. L’unico errore è quello preesistente di `riuso-divergenza.test.js`. Rispetto a Docente `4e1bd2cf`, le differenze erano 49 alla revisione `40cde63`, 47 con le copie delle finestre e del quiz già presenti nella cartella di lavoro e 38 dopo le nove copie tipografiche. Il confronto finale conta 140 file identici e nessun file mancante. Il confronto dei blocchi HTML con `tools/estrai-index.py --confronta` dà lo stesso esito di `40cde63`.

## 13. Sidebar e nomi dei materiali

21 dicembre 2026. In STUDIA lo sfondo della console e la selezione usano entrambi `--rs-azione` (`#f4f4f4`). La selezione lascia 10 px bianchi per lato. I titoli dei progetti e i nomi dei materiali lunghi usano i puntini di sospensione su una riga. Il taglio è solo visivo. Nome, percorso e azione restano completi. Le righe vuote possono ancora andare a capo.

Verificati i due orientamenti, quattro caratteri e sei larghezze da 744 a 1366 px. Con due sintesi che differiscono soltanto nel suffisso, il tocco sulla seconda riga apre il secondo file e la colonna del formato resta visibile. Controllata anche la schermata con dati di prova nel simulatore iPad. Nessuna prova su dispositivo fisico. Il [riallineamento delle 38 copie](allineamento-copie-studente.md) risolve l’errore del §12.
