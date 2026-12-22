# HANDOFF — MappAI studente, stato del repo

> L'unico documento di stato di questo repo. Il *come si costruisce* è in `RIUSO.md` (le
> copie) e nel piano `docs/PIANO-reader.md` (v2, con i bivi sciolti). Il repo madre è
> `MappAI re`: la sua guida (`GUIDA-ARCHITETTO.md`) vale anche qui.
> Ultimo aggiornamento grafico del 21 dicembre 2026. [Pelli per iPad e verifiche](tasks/restyle-studente-ipad.md). Il pulsante di apertura dei menu mantiene il peso 400 e si ingrandisce del 2% con il puntatore. Tocco e movimento ridotto mantengono la dimensione iniziale.
> Progetto: Giacomo Meschini — giacomo@insegnai.ch

## 0. Dove si riprende

**22 dicembre 2026 · [Studente 1.1 (16) sull’iPad](tasks/studente-ipad-ocr.md).** Aggiornamento sul posto dalla 1.1 (15) con i sorgenti di `61b63a6`. Xcode ha confermato la versione e il processo attivo. I 37 file IndexedDB hanno mantenuto percorsi e dimensioni sia prima sia dopo l’avvio. Superati i controlli sul pacchetto firmato, 298 file o membri, le 371 prove di Studente e il confronto delle 179 copie condivise. Da provare con la fotocamera il margine vicino al dorso e la resa su carta sottile. TestFlight invariato.

**22 dicembre 2026 · Preparazione di Studente 1.1 (16).** Il 22 dicembre Giacomo ha chiesto di registrare le modifiche, aggiornare l’iPad e poi inviare i commit al repository di Studente. Il [collaudo locale](tasks/studente-ipad-ocr.md) riparte dalla 1.1 (15) già sul dispositivo. La rigenerazione porta entrambe le configurazioni alla build 16 e mantiene le versioni successive. Rimangono esclusi TestFlight e App Store.

**22 dicembre 2026 · [Libro aperto](tasks/leggi-libro-aperto.md).** Implementato il terzo intervento approvato con ADR 0053. In Leggi, «Automatico» e «Libro aperto» possono separare due pagine nuove. Se il dorso è incerto o il testo attraversa la piega, la foto resta intera. La regolazione di un lato preserva gli originali e l’altra pagina. «Rifai foto» mantiene la numerazione e protegge anche le fonti recuperabili con Annulla. [Uso, misure e prove su carta](ordine-testo-studente.md).

Con il banco iPad attivo sono passate 371 prove su 371, con altre 20 verifiche mirate in WebKit. Controllati Vision, PDF annotato e riapertura della mappa su campioni sintetici. Sul simulatore iPadOS 26.5 il plugin nativo ha regolato solo la seconda pagina dopo la riapertura. Xcode ha compilato le versioni Release per simulatore e iOS arm64 in copie isolate senza firma. Le 179 copie condivise sono allineate. Restano le verifiche con la fotocamera e la carta reali. L’ultima versione installata sull’iPad fisico resta la 1.1 (15) del precedente aggiornamento.

**22 dicembre 2026 · [Curvatura di una pagina](tasks/leggi-curvatura-pagina.md).** La correzione usa la geometria delle righe e conserva il JPEG di base. Verificati il cursore in Cabina e la riapertura sul simulatore iPad e i rimandi nel PDF su una pagina sintetica letta da Vision. Il riconoscimento della singola pagina è la base della correzione dei due lati nel [libro aperto](tasks/leggi-libro-aperto.md).

**22 dicembre 2026 · [Regola foto](tasks/leggi-regola-foto.md).** Giacomo ha approvato ADR 0053, i tre packet e le prove in ordine. In Studente sono disponibili in locale i cursori per l’anteprima e la conferma senza nuovo scatto. [Regole per le pagine e riscontri](ordine-testo-studente.md). Prova nativa su simulatore iPad con scheda sintetica. Nessun aggiornamento del dispositivo in questa fase.

**22 dicembre 2026 · [Originale e copia di lettura](tasks/leggi-ocr-doppia-immagine.md).** Giacomo ha approvato in chat ADR 0052, prove e ordine. Implementati riduzione del retro, filtro Apple, scelte in Cabina e confronto reversibile per pagina. [Prove e limiti](ordine-testo-studente.md). Le vecchie letture mantengono il proprio OCR. [Aggiornamento locale iPad](tasks/studente-ipad-ocr.md) eseguito dalla 1.1 (14) alla 1.1 (15). Avvio verificato, metadati dei 37 file IndexedDB invariati. Superate 348 prove di Studente sul banco iPad, 179 copie allineate e controllo privacy dei 296 file o membri. Nessuna pubblicazione. Da provare la resa su carta sottile e con segni a matita.

**22 dicembre 2026 · [Menu a bolla](tasks/studente-menu-bolla.md) e [collegamenti dalla catena](tasks/mappa-collega-al-tocco.md).** Giacomo ha approvato entrambi, in quest’ordine. Le scelte di Studia, Leggi e Biblioteca conservano valori ed eventi dei moduli, anche per Classe, ramo e angolo delle domande. In Mappa si seleziona il nodo di partenza, poi si tocca la catena e il secondo nodo o si trascina la freccia dalla catena. «Inverti direzione» aggiorna la frase e mantiene la spiegazione. La sovrapposizione dei nodi conserva il verso precedente. Il collegamento viene salvato alla conferma.

Superate tutte le 346 prove di Studente con il banco iPad attivo. Le 179 copie condivise sono allineate. Verifiche aggiuntive su pagine sintetiche in WebKit e simulatore iPadOS 26.5. Nella prova in orizzontale «Nuvole possono produrre Pioggia» è rimasto dopo la riapertura insieme ai nove legami iniziali. Build Release verificata sul simulatore. Il confronto tra filtri per il testo in trasparenza è una proposta di ricerca. Nessun cambiamento all’OCR o alla guida e nessuna distribuzione da questo intervento.

**22 dicembre 2026 · Correzioni su iPad, ADR 0049 e 0050 approvati.** In [Studia](tasks/studia-menu-albero.md) il tocco apre il menu di Albero. Su iPadOS 26.5 il menu finiva anche fuori schermo. Guida invariata su richiesta di Giacomo. In [Evidenzia e Parole](tasks/lettura-gomma-parole.md) la Gomma toglie un segno recuperabile, il Cestino chiede conferma per eliminare la voce con i suoi legami. In [Mappa](tasks/lettura-collega-cabina.md) si può rimuovere un collegamento o scegliere la destinazione per area. La Cabina gestisce il collegamento automatico al centro, spento all’inizio. [Flash e ritaglio](tasks/leggi-luce-libro.md), [ordine del testo](tasks/leggi-ordine-del-testo.md) per le pagine nuove e [voce e carattere](tasks/biblioteca-font-voce.md) restano locali. Le letture esistenti conservano le fonti.

Superate 338 prove di Studente con il banco iPad attivo, 179 copie allineate e build Release Xcode su copia isolata per simulatore. Verificati anche menu e cancellazioni con riapertura, voci native e cambio di carattere. Per la prova fisica restano la luce, la piega di un libro e l’ascolto di due voci italiane. Segnalato ad «ADMIN restyle» che i sorgenti sono pronti per l’aggiornamento del dispositivo. Nessuna nuova distribuzione da questo intervento.

**22 dicembre 2026 · [Scheda App Store e privacy](APP-STORE.md).** Giacomo ha confermato il completamento dell’elaborazione della 1.1 (13), poi ha autorizzato la scheda Chrome già aperta e la sola verifica beta. Dopo il ricaricamento del gruppo esterno TESTER, TestFlight mostra «Test in corso» per la 1.1 (13), due tester e la 1.1 (3) ancora disponibile. Notifica automatica attiva. La scheda italiana dello Store conserva la 1.0 (1) respinta. Sottotitolo, testo promozionale, descrizione, parole chiave e dieci schermate iPad risultano salvati. Nessun nuovo invio pubblico. Pubblicata e confrontata con la [copia locale](sito/mappai/privacy/index.html) l’[informativa del 22 dicembre](https://insegnai.ch/mappai/privacy/).

Per l’invio pubblico restano la verifica del link privacy dentro l’app, la scelta della build coerente con la scheda e del tipo di rilascio, e la risposta alla richiesta 2.1 con video su iPad reale. Le note di ottobre presumevano due demo preinstallate. L’IPA della 1.1 (13) ha un elenco demo vuoto. La scaletta e la traccia per il revisore sono in [APP-STORE.md](APP-STORE.md). La galleria e i due fogli stampabili si trovano nella cartella locale esclusa da Git `resources/app-store/`.

**22 dicembre 2026 · [Build 1.1 (13)](tasks/studente-distribuzione-testflight.md).** La build da `db14d4c` è stata installata e avviata sull’iPad Pro sopra la 1.1 (12), con i sette percorsi e le dimensioni dei file IndexedDB invariati. Passano 299 prove di Studente e il controllo delle 179 copie condivise. L’archivio per Organizer esclude i simboli di debug delle dipendenze con percorsi locali. Controllo privacy superato sull’IPA effettivo di Xcode. Organizer conferma «App upload complete» per la 1.1 (13). La consegna e il collaudo sono registrati su `main` di MappAI-studente.

**22 dicembre 2026 · [Focus con tastiera fisica](tasks/studente-focus-tastiera.md).** Studente riceve lo stato della tastiera da iPadOS, anche al rientro nell’app. Il banco Chrome verifica gli indicatori nei due stati e la permanenza del focus dopo lo scollegamento simulato. Resta la prova con un accessorio fisico.

**22 dicembre 2026 · [Allineamento della console](tasks/studente-allineamento-console.md).** «Ricevi dal docente» e «Fotografa» condividono la posizione nel pannello. Biblioteca usa il gesto di Studia e conserva le materie chiuse durante il passaggio di sezione. Il banco ha confrontato tre dimensioni iPad, compresa la disposizione compatta, e ha superato le dieci prove di Biblioteca.

**22 dicembre 2026 · Build 1.1 (12) sull’iPad Pro.** La build da `0b23177` contiene importazione PDF, scelta delle voci e sidebar aggiornate. Installazione via cavo sopra la 1.1 (11), con avvio e processo confermati. Controllo privacy sui 296 file firmati. Le tre voci di IndexedDB hanno gli stessi metadati prima e dopo. Il numero 12 è impostato nella compilazione locale. Il collaudo manuale da File e delle voci effettive si fa su questa build.

**22 dicembre 2026 · [Colonne laterali e Cestino](tasks/biblioteca-sidebar.md)**. Il pannello bianco della sidebar è allineato in altezza con quello principale. Biblioteca usa le stesse materie espandibili di Studia. Cestino è in testata nell’elenco e Condividi appare nel documento aperto. Verificati ricerca e ripristino e mantenuto Importa PDF nell’elenco. Suite finale con Chrome: 297 prove superate su 297 e 179 copie condivise identiche.

**22 dicembre 2026 · [Voce di lettura in Cabina](tasks/biblioteca-voci-di-lettura.md)**. Il selettore mostra le voci locali esposte al lettore per lingua e riproduce un esempio. La preferenza locale vale per le letture successive. Il banco di prova verifica il cambio di voce, la riapertura e la selezione automatica quando la voce preferita viene rimossa.

**22 dicembre 2026 · [Importa PDF in Biblioteca](tasks/biblioteca-importa-pdf.md)**. Il PDF si sceglie da File. PDFKit estrae testo e coordinate dalle pagine che li contengono. Vision riconosce le pagine scansionate. Biblioteca archivia la lettura intera e il lettore usa le pagine e i rimandi esistenti. Verificati il PDF misto nativo con rotazione e ritaglio e, nel banco Chrome, importazione, riapertura, annullamento ed errori. Resta la prova con File sul dispositivo.

**22 dicembre 2026 · [Foto adattata alla rotazione](tasks/lettura-ipad-interfaccia.md)**. Da `760aa7b` al 100% la foto segue l’altezza in orizzontale e la larghezza in verticale. Verificati anche Mista, cambio pagina, pinch e selezione vicino al bordo. Passate 292 prove in Chrome e verificate 179 copie condivise. Build di sviluppo 1.1 (11) installata sopra la 1.1 (10) e avviata sull’iPad Pro. Il controllo privacy è passato su 294 file firmati. I file IndexedDB rilevati prima e dopo hanno gli stessi metadati.

**22 dicembre 2026 · Build di collaudo 1.1 (10) sull’iPad Pro.** Compilata da `01257f9` con firma di sviluppo locale. Include il salvataggio automatico, i comandi aggiornati della mappa e le esportazioni PDF per attività. Installata via cavo sopra la 1.1 (9) e avviata. I tre file dell’archivio IndexedDB sono stati rilevati prima e dopo l’installazione con gli stessi metadati. Controllo privacy superato sui 294 file dell’app firmata. Il numero 10 è impostato nella sola compilazione di collaudo. Resta da provare il percorso completo sul dispositivo con Giacomo.

**22 dicembre 2026 · [Salvataggio automatico delle letture](tasks/lettura-mappa-autosalvataggio.md)**. Giacomo ha approvato l’ADR 0047, le prove e l’estensione a tutte le viste della lettura. Da `ae3254a` la scansione, le pagine aggiunte o rifatte e ogni modifica confermata in Leggi, Evidenzia e Mappa si salvano sul dispositivo. Salva è rimosso dalle tre viste. Titolo e materia si modificano dalla matita della Biblioteca con Fatto. Verifica resta temporanea.

Il progetto si scrive separatamente dalle foto nello stesso archivio IndexedDB. La lettura dei vecchi documenti resta compatibile. Finché la scrittura è in sospeso, la scheda tiene il solo progetto in sessionStorage. Dopo una ricarica lo recupera riaprendo quel documento se la versione corrisponde. Un’altra scheda più recente è protetta. In caso di errore controllare il messaggio e usare Riprova. Il recupero in attesa richiede la stessa scheda e spazio di sessione disponibile. `f724bbc` conserva anche il punto di lettura cambiato durante una scrittura.

Sul simulatore iPadOS 26.5, WKWebView con scansione sintetica e IndexedDB reale ha riaperto i cinque collegamenti dopo una ricarica con conferma della penultima scrittura sospesa. Nell’anteprima Codex la mappa salvata con la versione precedente ha mantenuto tutti i cinque legami. La prova manuale di Giacomo si svolge sulla build 1.1 (10).

Prove finali del 22 dicembre con Chrome locale e due processi in parallelo, 291 superate su 291. `npm run verifica` conferma 179 copie condivise identiche.

**22 dicembre 2026 · [Condividi per attività e mappa in PDF](tasks/lettura-esportazioni.md)**. Da `7344630` Condividi è accanto a Salva e resta disattivato nell’elenco e nel cestino. Leggi ed Evidenzia propongono il PDF sottolineato dopo conferma delle foto incluse. Mappa offre il PDF con tutti i livelli e le parole di legame compilate, anche quando nascoste sullo schermo. La voce Vault è sospesa, il formato resta compatibile. `634c4f1` riproduce il disegno della mappa e `b187f6c` raccoglie le descrizioni dei nodi e le spiegazioni dei legami in pagine successive solo se presenti.

Superate 285 prove su 285 con il banco Chrome e due processi in parallelo, 179 copie identiche. Provati i tre percorsi in WKWebView sul simulatore iPadOS 26.5 in entrambi gli orientamenti con dati e condivisione simulati. Nessun invio. Resta da provare sul dispositivo fisico, fermo alla 1.1 (9).

**21 dicembre 2026 · [Controlli e collegamenti della mappa](tasks/lettura-sidebar-mappa.md)**. `744f65d` centra sotto la console il gruppo di pulsanti con il cursore e l'icona a etichetta. La visibilità delle parole dei legami dura finché il documento resta aperto. `75981ba` ferma le linee dentro la punta e aumenta del 75% lo spessore dei legami spiegati. `05f68d1` conserva la fonte solo in colonna tramite p.N. Passate le 283 prove del banco Chrome e le cinque ripetute dopo la precisazione sulla fonte. Verificate 179 copie condivise. La modifica a Condividi e al PDF segue nel packet delle esportazioni.

**21 dicembre 2026 · [Comandi sotto il riquadro di lettura e della mappa](tasks/lettura-ipad-interfaccia.md)**. In `beeaa46` i comandi di Leggi e gli otto comandi di Mappa sono sotto il riquadro grigio. Foto e testo confinano col grigio senza bordi anche in Mista ed Evidenzia. In `e155efa` Salva compare quando ci sono modifiche da conservare. La conferma «Salvata» resta per VoiceOver. L'uscita tramite le briciole salva le modifiche, mentre il passaggio da una vista all'altra mantiene il lavoro aperto. In `b138780` i margini sono uniformi e la mappa può ridursi fino all'80%. Le mappe più grandi restano scorrevoli.

Superate 281 prove su 281 con Chrome e verificate 179 copie condivise identiche. Controllati l'anteprima in Codex e il lettore in una WKWebView di prova con dati sintetici su iPad Pro simulato con iPadOS 26.5. Con cinque parole affiancate, in orizzontale la mappa entra anche con la colonna aperta. In verticale la si può scorrere a colonna aperta e si vede per intero chiudendola. Verificati bersagli da almeno 44 px e riapertura dopo il riordino. L'iPad fisico resta alla 1.1 (9).

**21 dicembre 2026 · [Barra della mappa](tasks/lettura-sidebar-mappa.md) e [tre formati di esportazione](tasks/lettura-esportazioni.md)**. In `ba0e760` i comandi del nodo sono a sinistra e quelli della mappa a destra sulla stessa riga. Un secondo tocco sul nodo o sullo sfondo annulla la selezione. Dove manca spazio compaiono le icone con nome accessibile. In `bb7eb74` l'icona di condivisione apre le tre scelte dell'ADR 0046. La mappa in PDF rispetta l'aspetto dei nodi e mostra tutti i livelli. Solo il PDF sottolineato contiene le foto e prima di confermare si vede quante pagine include. La cartella mantiene il formato modificabile per Docente.

Superate 279 prove su 279 nel banco Chrome. Verificate 179 copie condivise identiche. Sui dati sintetici controllati i PDF con PDF.js e Poppler e riaperta la cartella del Vault. Simulati condivisione iPadOS, annullamento, errore e uscita dalla mappa durante la preparazione. Nell'anteprima di Codex controllati la barra e il selettore dei formati riaprendo la lettura in verticale. Resta da provare la condivisione su iPad fisico con Giacomo. Il dispositivo resta alla 1.1 (9).

**21 dicembre 2026 · [Aspetto dei nodi](tasks/lettura-sidebar-mappa.md)**. La Cabina di Leggi e di Biblioteca offre Solo colore come scelta iniziale, Solo simboli e Colore e simboli. La scelta resta sul dispositivo insieme alle preferenze di lettura. La copia della mappa, gli evidenziatori e la colonna delle parole restano invariati. Nei nodi le indicazioni Livello N, Centro e Libera rimangono solo nel nome accessibile.

Modifiche in `5f6497c`, `453738d` e `6b9f8f7`. Superate 274 prove su 274 con il banco Chrome e verificate 179 copie condivise identiche. Controllata la mappa riaperta in verticale nell'anteprima iPad di Codex. Il dispositivo fisico resta alla 1.1 (9).

**21 dicembre 2026 · [Comandi della vista mappa](tasks/lettura-sidebar-mappa.md)**. In `c768746` Centra e Riordina mostrano solo le icone. Restano i nomi accessibili, la direzione del prossimo riordino e il cursore Livelli. Verificati 273 test su 273 nel banco Chrome e riapertura della mappa in verticale nell'anteprima di Codex. L'iPad fisico resta alla 1.1 (9).

Salvataggio invariato secondo l'ADR 0044. Con una mappa di prova, dopo Riordina il documento mostrava Salva. Il passaggio tra Leggi, Evidenzia e Mappa conservava in Biblioteca l'ordine precedente. L'uscita dalle briciole ha scritto il nuovo ordine.

**21 dicembre 2026 · [Correzioni dopo il collaudo della build 9](tasks/lettura-ipad-interfaccia.md)**. Nell'anteprima iPad di Codex il pulsante con gli occhiali indica la vista attuale e scorre fra Leggi, Evidenzia e Mappa. Il chevron precede la Cabina anche in Studia. Nella lettura a pagina intera resta il riquadro vuoto. Rifai foto e Aggiungi pagina si trovano nella Cabina con il documento aperto. La prima domanda della mappa è dentro la vista. Il concetto centrale entra nel progetto con Avanti. La selezione di parole lascia visibile la riga anche vicino al bordo della foto.

Codice e prove in `417c0e1`, `2132003` e `ffe765b`. Superati 273 test su 273 nel banco Chrome con fotocamera, voce e dettatura simulate. Le 179 copie condivise sono identiche. Verificato anche il ciclo nella scheda di Codex con il foglio sintetico. Nessun push, caricamento o cambio di versione. L'iPad fisico resta alla 1.1 (9). Le modifiche successive sono nel Reader e nell'anteprima locale, in attesa del collaudo su dispositivo.

**21 dicembre 2026 · [Mappa della lettura e build 1.1 (9)](tasks/lettura-sidebar-mappa.md)**. La colonna raccoglie le parole per area. La parola seleziona il nodo, il simbolo apre Modifica e ogni numero di pagina torna alla relativa evidenziatura. Centra, Riordina e Livelli sono dentro la mappa. Il filtro dei livelli lascia intatta la copia esportata. Codice `9db097c`, prove fino a `fdc309b`. Passano 270 prove di Studente su 270 con Chrome e coincidono tutte le 179 copie condivise. In Docente cambiano soltanto ADR e INTAKE. Restano i tre errori precedenti in `grammatica-generazione.test.js`.

La build di sviluppo 1.1 (9) è stata installata e avviata via cavo sull'iPad Pro sopra la 1.1 (8). Il progetto Xcode locale e il minimo dello script restano invariati. Il numero 9 vale nella copia isolata di collaudo. Verificati i 292 file dell'app firmata e ripetuto il controllo prima dell'installazione. Come nella build 8 sono esclusi il materiale dimostrativo personale e la schermata della guida con il QR. Nessun push o caricamento. Con le risorse firmate e il foglio sintetico, la cartella riaperta conserva cinque concetti, due legami e la spiegazione anche dopo aver nascosto i rami. Restano da provare con Giacomo lo scatto reale, il pinch, la voce e l'apertura della cartella sul suo Docente.

**21 dicembre 2026 · [Console, evidenziatori e materia](tasks/lettura-console-materia.md)**. Dopo la prova della build 8, Leggi e Biblioteca usano la console di Studia. Salva propone titolo e materia. Al cambio di sezione, una prima scansione resta disponibile in «Senza materia». La matita permette di assegnarla. Lettura usa tutta la larghezza. In Evidenzia, le aree compaiono nella colonna a sinistra e il comando con gli occhiali riporta alla lettura. Fino a `4bb0f11` passano 263 prove con Chrome. Copie condivise 179 su 179. Atteso il riscontro fisico. Segue la [mappa](tasks/lettura-sidebar-mappa.md).

**21 dicembre 2026 · [Studente 1.1 (8) su iPad](tasks/lettura-ipad-dettatura.md)**. La build di sviluppo è installata e avviata via cavo sull'iPad Pro senza disinstallare la 1.1 (7). Contiene la nuova interfaccia, il salvataggio dalla briciola e la correzione `ae1a472` della dettatura. Passano i 259 test di Studente con Chrome. Verificati i 291 file della build prima del trasferimento. Rimangono il pinch e la dettatura con voce reale sul dispositivo. Nessun caricamento.

**21 dicembre 2026 · [Interfaccia di Leggi e Biblioteca](tasks/lettura-ipad-interfaccia.md)**. In `63342db` completati Cabina della sezione, toggle, pinch, Evidenzia e menu delle aree. Con l'ADR 0044 il cambio di sezione attende il salvataggio su iPad anche della prima scansione. Verifica resta temporanea. Suite con Chrome 257/257 e 179 copie identiche. Il pinch su iPad fisico e il percorso di classe restano da collaudare. Segue il [packet dettatura](tasks/lettura-ipad-dettatura.md), poi la build sul dispositivo.

**21 dicembre 2026 · [Studente 1.1 (7) su iPad](tasks/versione-ipad-build-7.md)**. Aggiornata e avviata via cavo la copia di sviluppo sull'iPad Pro, senza disinstallare la 1.1 (6). Verificati build e processo. Con `de2ecd4` la preparazione di iOS allinea Debug e Release rispettando i numeri successivi. Passano le 251 prove con Chrome e coincidono tutte le 179 copie. Da confermare con Giacomo il percorso dal foglio alla consegna. Nessun invio ad Apple. Prima di distribuire leggere il [perimetro della copia di collaudo](tasks/versione-ipad-build-7.md#9-come-ripetere-la-prova) e ricontrollare i materiali e i numeri in App Store Connect.

**21 dicembre 2026 · [Mappa della lettura](tasks/lettura-mappa.md)**. Dalla prima briciola si entra in Leggi o Biblioteca. Nella raccolta ogni parola mantiene la propria fonte e può avere una sola area principale. Nella mappa si possono aggiungere più legami. Lo spostamento libero non cambia il livello e il cambio di genitore confermato aggiorna il ramo. In **Parole** la matita permette di togliere una voce e rivedere i legami interessati prima di confermare. Cronologia temporanea condivisa con la mappa.

Verificati fino a `d94128c` il salvataggio esplicito, la riapertura, i permessi negati e la pulizia al riavvio di un'esportazione interrotta. Suite con Chrome 248/248, 179 copie identiche a Docente, entrambe le build iOS senza firma. La cartella sintetica «La città di Riva» aperta in Docente coincide byte per byte con quella preparata per File sul simulatore. Il docente può scegliere **Archi usati → Gerarchia + cross** per vedere i legami trasversali. Da verificare con Giacomo su iPad fisico la ripresa della pagina, la voce, la dettatura e la destinazione finale in File. Nessuna pubblicazione.

**21 dicembre 2026 · [Parole chiave](tasks/lettura-parole-chiave.md)**. Nel progetto di una lettura, citazioni con ritorno alla pagina, legenda a colori e simboli per area, segno multiply sulla fotografia. L'allievo salva le modifiche con Salva. In verifica l'intero progetto è escluso. Interruttore separato `mappai_studente_progetto=0`. Al commit `42c09f0`, 223 prove superate di cui tre interazioni sulle parole e 179 copie identiche. Prova su carta con Giacomo ancora aperta.

**21 dicembre 2026 · [Biblioteca letture](tasks/biblioteca-letture.md)**. Commit `a779eb4` e `63ec82d`. Su iPad la prima briciola sceglie Studia, Leggi, Biblioteca. L'archivio IndexedDB `mappai-letture` si apre soltanto su richiesta. Dopo Salva il segnalibro si aggiorna con la lettura. La verifica esclude anche l'accesso alla biblioteca. Suite 216/216 e prova di ripresa dopo riavvio nel simulatore. Verifica su iPad reale da eseguire. Seguono i packet dell'ADR 0042, integrati dall'ADR 0043.

**21 dicembre 2026 · [Inquadra e leggi](tasks/inquadra-e-leggi.md)**. Implementato nel Reader fino a `7fca1e2` dopo l'allineamento con ADMIN restyle. Sul primo livello di Studia si sceglie Leggi senza aprire una mappa. La lettura usa Vision e una voce locale. Verificate 206 prove, 179 copie, build senza firma, lettura nel simulatore con il foglio sintetico. Scatto fisico e ascolto con l'allievo da verificare. Per disattivare la funzione, `mappai_studente_inquadra=0`. Nessun push.

**21 dicembre 2026 · STUDIA e INSEGNA**. Studente riprende la gerarchia di Docente e usa Atkinson Hyperlegible Next salvo preferenze in Cabina. In [STUDIA](tasks/restyle-studente-ipad.md#13-sidebar-e-nomi-dei-materiali) la selezione ha 10 px di rientro per lato e lo stesso grigio della console. Nomi lunghi su una riga con puntini sia nella barra laterale sia nelle tabelle dei materiali. [Allineate tutte le 38 copie](tasks/allineamento-copie-studente.md) e incluso il modulo dei comandi PDF. Verificati 179 file identici a Docente e 178 prove superate su 178 con Chrome attivo.

17 dicembre 2026. [Copia del modulo delle finestre](tasks/avvio-silenzioso-chiave-ai.md) dopo la correzione dell’avvio del docente. Verificata la corrispondenza byte per byte di `mappai-ui-modals.js`. Le 45 divergenze precedenti sono rimaste invariate. Il catalogo dei modelli rimane disattivato. Con un profilo vuoto Studente continua a presentare le due mappe dimostrative.

**15 dicembre 2026 · [Tendine e filtri Classe](tasks/restyle-studente-ipad.md#9-tendine-e-filtri-classe)**. Regola applicata al Reader. Nessun bordo, peso 400 al tocco e 600 al passaggio del puntatore. Verificati anche la freccia e l’indicatore di focus.

**15 dicembre 2026 · [Riesame grafico iPad](tasks/restyle-studente-ipad.md#8-riesame-autonomo-del-15-dicembre)**. Montate le correzioni di navigazione, mappa, barra affiancata, lettura e flashcard. Controllate 157 schermate con dati dimostrativi. Per le annotazioni usare la galleria locale `Regia-riesame.html`. La prova riguarda le risorse web e lascia intatta la build iOS. Confermati i limiti sui testi per il mouse e le 45 copie divergenti.

**15 dicembre 2026 · Regia grafica di MappAI Studente**. La console STUDIA, lo scambio con il docente, le impostazioni, i documenti, la mappa e le attività usano la [pelle locale](../public/css/regia-studente.css). La revisione ha mantenuto le misure di lettura e le varianti didattiche. Il solo renderer del quiz è stato riallineato byte per byte al progetto madre. Nessuna sincronizzazione generale delle copie o modifica del progetto iOS.

Avvio di Studia confermato su simulatore iPad A16 con la build locale di sviluppo e le nuove risorse web. Le prove delle altre schermate sono nel [packet](tasks/restyle-studente-ipad.md#7-risultati). Restano da provare su dispositivo la ricezione reale, la voce, la stampa e i gesti nativi. I 45 file già divergenti rispetto al repo madre richiedono una valutazione separata prima del prossimo aggiornamento generale.

**⟵ 16/10, VIA GOOGLE FONTS** (ramo `lavoro/senza-google-fonts`). Giacomo: «sì, togli Google Fonts su un ramo», dopo che
App Review (Guideline 2.1) ha chiesto l'elenco dei servizi esterni. `public/index.html` caricava da `fonts.googleapis.com` il
Noto Color Emoji come riserva: tolti i due `preconnect` e il foglio. Le emoji vengono da `MappAI Emoji`
(`fonts/MappAIEmojiApp.ttf`), primo nello stack di `--emoji-font`. Provato nel browser: nessuna risorsa da google/gstatic,
`MappAI Emoji` caricato, le emoji delle flashcard in stile Noto. ⚠️ Resta una copia di MappAI re che lo carica ancora:
`mappai-live-reports.js` (`docShell`, riga 106), usata da `studente/autotest.js` per scrivere `report.html` dopo un autotest.
Si corregge in MappAI re (packet via ADMIN), poi sync.

**⟵ 13/10 notte, DUE MAPPE DI PROVA** (ramo `lavoro/demo-albero`). Giacomo: «parti dalla mappa di prova e inserisci il
progetto Sistema albero quello che abbiamo mantenuto». `public/demo/vault.json` porta ora «La carta» (2A · Storia) e
«Sistema Albero» (1A · Scienze): 85 file, 4,7 MB. «La carta» si prende dall'Archivio (`Mappe/` è stata archiviata il 28/9) ed
è identica byte per byte a quella di prima. `npm run demo` le impacchetta tutte e due (`tools/vault-json.js` ha `--aggiungi`:
accoda al `dest` già scritto); il toast di `studente/demo.js` nomina le due mappe (`?v=demo-albero`); `docs/APP-STORE.md`
(descrizione, novità, note per il revisore, checklist) aggiornato. Provato nel browser su un'origine vuota (porta 8767):
console con Scienze › Sistema Albero e Storia › La carta; mappa, flashcard (1 / 30) e Studio attivo (3 quiz, 3 fogli)
di «Sistema Albero»; nessun errore. Test 45/45.
Poi gli **screenshot per l'App Store rifatti** (Giacomo: «metti Sistema Albero negli screenshot che possono essere migliorati
con un buon progetto in cui si vedono tutti i materiali di studio»): console, sintesi, flashcard, prova e schermo diviso su
«Sistema Albero»; mappa e scheda del nodo su «Svizzera e 2a GM» rigenerata il 10/10 (39 nodi: il nodo «Neutralità Elvetica»
non c'è più, la campagna tocca «Diplomazia della Neutralità»). `tools/appstore/campagna.js` legge `PORTA`. Venti foto in
`resources/app-store/` del checkout principale, quelle del 21/9 in `precedenti-2026-09-21/` (fuori da git).

**⟵ 13/10 sera, sincronizzate 8 copie da MappAI re `7c777c11`** (dall'ultima, `9a5de519`: 0087 lotto 11, 0093 beta.7,
0094 il nome del progetto è il nome della cartella, 0095 importare un vault), `?v=sync-20261013b`. **Nel reader non cambia
niente**: la modifica di `branch-synthesis` sta nella generazione dell'introduzione (non in `buildHtml`, che la scheda del
dossier usa); i core nuovi (`MappAINomeCartellaCore`, `MappAIImportVault`, `MappAIPercorsoLettura`) qui non esistono e ogni
uso nelle copie è protetto (`NC && NC.acceso(...)`, `window.MappAIImportVault && …`), `loadProject` il reader non lo
raggiunge; `app.js`, `ui-modals`, `bento-composizione`, `stile-manifesto`: correzioni del docente, sotto `data-app` o fuori
dalle strade dell'allievo. `--confronta`: `map-view` più i tre modali morti, come prima. Test 45/45. Provato nel browser:
dossier «LA GUERRE… · 05» → «Scheda» («Aa» ×1,5), nessun errore.

**⟵ 13/10, sincronizzate 32 copie da MappAI re `9a5de519`** (beta.6; dall'ultima, `4b5c03a8`: 0087 lotti 9b-10e, 0088,
0090, 0062, 0091, 0070 a interruttore spento), `?v=sync-20261013`. **Nel comportamento del reader non cambia niente;
nell'aspetto sì, e Giacomo l'ha accettato in MappAI re** («sì, unisci il 10e anche se l'iPad cambia», «sì al merge del 10b»):
testi scuri a `#404040` e grigio `#94a3b8` → `#64748b` nelle viste copiate (studio attivo, padronanza, palazzo, percorso,
timeline, lettore), tabelle del motore che riempiono la cornice (`mappai-modal.js`), anello di `#edit-node-modal` e
`#validate-rel-modal` a `--mm-focus`, voce scelta dell'elenco della console verde piena. Le regole sotto
`html[data-app="docente"]` (velo di CREA, corpi, Cabina) qui non scattano.
- **Nomi tolti** dallo 0087 lotto 10 (catena dello spaced repetition di `flashcards-sr`, `showVaultManager`/`loadVaultList`,
  modale del profilo, `#quiz-modal`): 17 funzioni; nel reader le nominano solo i tre modali morti del suo `index.html`
  (`#user-profile-modal`, `#vault-manager-modal`, `#quiz-modal`, tutti con la classe `hidden`, che nessuno apre) e le voci
  di chiusura di `app.js`, che cercano l'elemento visibile prima. Innocui; toglierli è una pulizia del markup (fuori da
  questa sync). Il player dei set resta (`loadStudySet`, `nextStudyItem`). Nessuna chiave tolta dai dizionari è usata qui.
- **`app.js`**: fornitore di partenza `infomaniak` (il reader non genera) e versione della segnalazione dallo user agent
  (`inviaSegnalazione` qui non ha chiamanti; sull'iPad direbbe «sconosciuta»).
- `--confronta`: `map-view` DIVERSO per costruzione, più i tre id dei modali morti, assenti ora in MappAI re. Test 45/45.
Provato nel browser: «La carta» (mappa, Vista studio, flashcard 1 / 9 → valutata → 2 / 9), dossier «LA GUERRE… · 05» →
«Scheda» («Aa» ×1,5 con la classe del documento, Riga «stretta»); nessun errore.

**⟵ 9/10, sincronizzate 26 copie da MappAI re `4b5c03a8`** (dall'ultima, `0a205769`) e ritoccato
`studente/documenti.js`, `?v=sync-20261009` (copie) e `sync0079` (documenti.js). Le copie vengono dallo **0087**
(ritocchi grafici, lotti 1-9a: grigi al token `--mm-bordo`, controlli 40/12, «Aa» unico a ciclo con `MappAIAa`, Pomodoro
alto `--mm-ctl-h`, tolte `applyDirectZoom` e `changeFontScale`, senza chiamanti qui; le regole nuove dell'`index.html` di
re stanno sotto `html[data-app="docente"]` e qui non scattano) e dallo **0079** (lotti A e B: il costruttore della
sintesi prende `tipo` e `foto.src`, «Aa» dice solo «Aa», Evidenzia e Riga con icona e stato nell'aria-label, bottone
«PDF»; `markdownDaScheda` entra in `visione-core`; «Proietta» e `buildAnalisiFonteHtml` il reader non li usa).
**Nel reader cambia la scheda del dossier, ed è voluto** (Giacomo: «Tutti e cinque»), in `studente/documenti.js`:
1. `vesti()`: il bottone del documento dice «Aa» (prima lo riscriveva «Aa x1», che col costruttore nuovo restava fermo
   mentre la taglia girava), anche dopo ogni clic sui documenti vecchi;
2. `lettoreApp › aa.leggi` dà il NUMERO del fattore: col `tts-reader` nuovo la stringa «×1.5» faceva dire all'aria-label
   (VoiceOver) sempre «×1»;
3. `lettoreApp › riga.leggi` legge lo stato dall'aria-label («Riga: stretta»), poi dal testo (documenti vecchi): il
   bottone nuovo è solo un'icona e la fila dell'app perdeva no/stretta/media/larga;
4. `apriScheda` passa `tipo` e `foto: { src }`: via la riscrittura di «Sintesi di ramo», il segno `SDFOTODELDOSSIER` e il
   `%22` (i due ripieghi che dovevano sparire con lo 0079);
5. il testo della scheda è `MappAIVisioneCore.markdownDaScheda` (neutralizza anche `$`: una scheda con «5$ … 3$» rompeva
   il documento); quella di `studia-core` resta come ripiego, col suo test.
`--confronta`: `map-view` resta DIVERSO per costruzione. Test 45/45. Provato nel browser col dossier «LA GUERRE… · 05» →
«Scheda»: «Analisi della fonte» in titolo e testata, foto per indirizzo (blob), «Aa» dell'app ×1,5 → ×2 → ×1 con le
classi del documento, «Aa» del documento fermo su «Aa», Riga stretta → media → larga; scheda con «5$ … 3$» costruita
(`＄`); nessun errore. Sull'iPad da guardare: la scheda di un dossier e il lettore dell'app.

**⟵ 8/10, sincronizzate 5 copie da MappAI re `0a205769`** (dall'ultima, `b6fb2c8a`): `en_translations`,
`storage-lang`, `study-export-core`, `vista-core`, `vault-io`, tutte dal solo commit `e0e74f1d` (0082, merge `dc631a23`:
il cassetto tiene solo l'indice, la cartella si scrive da sola), `?v=sync-20261008`. **Nel reader non cambia niente.**
L'interruttore `mappai_cassetto_solo_indice` ha un lettore solo, `MappAIVistaCore.cassettoSoloIndice()`, che restituisce
falso con `electronAPI.__studente` (l'adapter lo dichiara): anche con la chiave a `'1'` resta spento. Tutto il nuovo di
`storage-lang` sta dietro quel lettore: `allineaCartella`, `_chiediAllineamento` (il rinvio di 10 s), `_guardaChat` (il
nuovo `setInterval` di 5 s, che qui esce subito come il giro di 120 s), `dopoApertura` (chiama subito, come prima), il
campo `cartella` della riga, il salto della copia, lo stop al `mm_*.json`; il ramo nuovo di «Riprendi» è in
`loadProject`, che il reader non raggiunge. `_scrivi` calcola la copia in `_testoCopia`, con le stesse regole di prima.
`study-export-core › _taglia` e `vault-io` (classe e materia della riga, `opts.clsId`) sono dietro lo stesso lettore o
dietro una chiave che passa solo «Riprendi». «`qualita.json` non si svuota» vale anche a interruttore spento, ma vive in
`mappai-review.js › persistQuality`, che il reader non ha: `unisciQualita` (in `vista-core`, copiato) qui non la chiama
nessuno. `en_translations`: una chiave nuova (`sdoc_oltre_tetto`), dietro lo stesso interruttore. `--confronta`:
`map-view` resta DIVERSO per costruzione. Test 45/45. Provato nel browser con «La carta» e `mappai_cassetto_solo_indice`
= `'1'` per tutta la prova: `cassettoSoloIndice()` falso; mappa aperta, Vista studio su; `allineaCartella`,
`_guardaChat`, `_chiediAllineamento` a mano: nessun rinvio, nessuna impronta, zero `saveVault`, copia nel cassetto
intatta (46 KB); «Torna a STUDIA» → una sola `saveVault` (`soloVista`: `vista.json` con `studioProfile`), la cartella ha
ancora i suoi 14 nodi, la copia resta; pagina ricaricata, mappa riaperta, Vista studio su. Nessun errore; i due avvisi
di sempre alla riapertura (`saveMapJSON`, `[StudioView] rientro`), già visti uguali sul `main` con lo 0078. Chiave di
prova tolta.

**⟵ 7/10 sera, sincronizzata 1 copia da MappAI re `b6fb2c8a`** (dalla voce qui sotto, `2137159f`): `en_translations`,
dai commit `ec95f24d` e `377d7564` (0075, G1 per nodo con la veste, merge `deece255` entrato in re subito dopo il commit
dello 0083), `?v=sync-20261007c`. **Nel reader non cambia niente:** 96 chiavi nuove (`rv_veste_*`, `aff_count*`), 11
tolte e 2 cambiate, tutte del Banco del docente; nessuna usata nel reader, `index.html` compreso (dizionari caricati e
confrontati: 3717 → 3802). Le altre copie che lo 0075 cambia in re (`mappai-review.js`, `mappai-banco-*`,
`mappai-affermazioni-ui.js`, il CSS del Banco) non sono nell'elenco: `--verifica` 128 uguali. `--confronta`: `map-view`
resta DIVERSO per costruzione. Test 45/45. Provato nel browser con l'interfaccia in inglese: «La carta» si apre, Vista
studio su, nessun errore.

**⟵ 7/10, sincronizzate 5 copie da MappAI re `2137159f`** (dall'ultima, `a2669669`): `it_translations`,
`en_translations`, `context-menu`, `flashcards-sr`, `study-session`, tutte dal solo commit `2c9cb459` (0083 con lo 0084,
merge `d13219d8`: via «Espandi da Fonte» e le quattro voci «Spaced Repetition» con «Configura Quiz»),
`?v=sync-20261007b`. Lo 0075 non è ancora in `main` di MappAI re: resta per `lavoro/sync-0075`. **Nel reader non cambia
niente di visibile:** le voci tolte dal menu del nodo erano già dietro `!appState.studentMode` (l'allievo vede le stesse
6 voci: lettura, lettura veloce, quattro semafori); le funzioni tolte da `study-session` (`openStudyConfigModal`,
`selectStudyQuantity`, `startStudySession`, `generateGlobalQuiz/Flashcards`) non hanno chiamanti nel reader né nei test;
resta apposta `closeStudyConfigModal`, che Esc chiama sul nostro `#study-config-modal` vuoto (`hidden` come attributo,
non come classe: `closeActiveModals` lo vede «aperto»). Dai dizionari escono 30 chiavi (24 in `it`, 30 in `en`),
nessuna usata nel reader, `index.html` compreso; tre testi cambiano (`guide_step5_desc`, `study_sr_desc`,
`tst_set_no_material`): i primi due il reader non li mostra, il terzo è dentro «Rigenera», potato. `mappai-contextual-ai.js`
il reader non l'ha mai avuto. `studente/pota.js › CTX_OK` nomina ancora `test_flashcard` e `test_flashcard_branch`: voci
morte e innocue, non toccate (fuori perimetro). `--confronta`: `map-view` resta DIVERSO per costruzione. Test 45/45.
Provato nel browser con «La carta»: le cinque copie col `?v=` nuovo, `openStudyConfigModal`/`startStudySession` assenti,
`closeStudyConfigModal` presente; menu del nodo dell'allievo con le sue 6 voci e senza «Spaced Repetition»; Esc →
`closeStudyConfigModal` sul `div` vuoto, nessun errore; flashcard, player «1 / 9» (il mazzo ha 9 carte). Nessun errore.

**⟵ 7/10, sincronizzate 4 copie da MappAI re `a2669669`** (dall'ultima, `5d989b91`): `vista-core`, `vault-manager`,
`vault-io`, `storage-lang`, tutte dal solo commit `1c7e73eb` (0078, merge `662e101e`: la cartella ha tutto quello che ha
la copia nel cassetto), `?v=sync-20261007`. Interruttore `mappai_cartella_completa`, acceso di default. **Nel reader
cambiano due cose, tutte e due volute dallo 0078:**
- **Aprire una mappa non eredita lo stato di generazione di quella di prima.** `directLoadVault` chiama
  `MappAIVistaCore.azzeraGenerazione` PRIMA di leggere la cartella (prima si scrivono solo identità, classe, materia,
  manifesto): disciplina, «tarata», pagine del PDF, rapporti, consumi si tolgono o tornano di base, e `layoutMode` torna
  a `'default'`. La Vista studio parte lo stesso: `apriMappa` → `assetto()` → `albero()` (studente/mappa.js) la rimette
  a `'studio'` dopo, e guarda il DOM, non il campo; e `riprendi` dentro `initD3Visualization` fa lo stesso.
- **I nodi fissati dall'allievo restano.** «Fissa Layout» (`salvaLayout`, permesso in `pota.js › FN_OK`) segna
  `pinned`; `raccogli` ora mette in `vista.json` l'elenco dei loro id (`pinned`), e alla riapertura `applica` li
  rimarca. Il reader non scrive le posizioni: i nodi restano fissati dove li mette il file del docente (l'adapter dà
  già `fx = x`). Conta solo sulla mappa libera (`applyDefaultLayout` non sgancia i fissati), non nella Vista studio.
Il resto non si raggiunge: `loadMapVault` («Sfoglia altre cartelle») sta nella finestra del gestore dei vault, che nel
reader nessuno apre («Apri una cartella» passa da `directLoadVault`); il ramo nuovo di `storage-lang` è in
`loadProject`, che il reader non raggiunge; `setTutorState` e `completaFontiDellaCartella` sono dietro `window.X &&`
(la seconda vive in `mappai-elabora.js`, che il reader non ha). `fonti-core` ed `elabora`, cambiati dallo 0078, non
sono nell'elenco delle copie. `--confronta`: `map-view` resta DIVERSO per costruzione. Test 45/45. Provato nel browser
con «La carta»: tre campi di generazione finti in `appState` spariscono all'apertura, i consumi vengono dalla cartella,
la Vista studio parte (bottone «Albero»); «Fissa Layout» → «Torna a STUDIA» → `vista.json` con 14 id `pinned` (schema
`@1`); pagina ricaricata, mappa riaperta: 14 nodi fissati, Vista studio di nuovo su. Nessun errore; i due avvisi alla
riapertura (`saveMapJSON is not a function`, `[StudioView] rientro` su `getBoundingClientRect`) ci sono uguali sul
`main` `8b66e04`, stesso giro: non sono dello 0078.

**⟵ 6/10 sera, sincronizzate 3 copie da MappAI re `5d989b91`** (dall'ultima, `a681216c`): `pipeline-core`,
`flashcards-sr`, `study-session`, tutte dal solo commit `8ac16a8a` (0080, merge `dd2750cb`: le risposte della scelta
multipla finiscono sempre col punto), `?v=sync-20261006b`. **Nel reader non cambia niente**, verificato sulle strade e
non solo sugli hash: il punto (`quizPuntoBlock` nel prompt, `MappAIPipelineCore.chiudiOpzioni` dopo il rimescolamento)
e il riconoscimento nuovo della risposta con una virgola davanti (`_indiceCorretta`, interna al core) vivono solo dopo
una risposta del modello: in `generateDynamicQuiz` (da `startStudySession` e `regenerateStudySet`) e in
`generateFlashcardForNode`. Nel reader nessuna di queste parte: `getSystemKey()` è vuota e il controllo viene prima;
il menu contestuale con `studentMode` non disegna la sezione Spaced Repetition («Quiz Nodo», «Flashcard Nodo»…), e
«Rigenera» dei set è potato. I quiz che arriveranno dal docente dopo lo 0080 avranno già il punto: è contenuto, non
codice. Gli altri commit di re dopo `a681216c` sono solo documenti. `--confronta`: `map-view` resta DIVERSO per
costruzione. Test 45/45. Provato nel browser: le tre copie si caricano col `?v=` nuovo, `chiudiOpzioni` chiude
«Roma»/«Milano,» e lascia com'è «Roma»/«Roma.»; «La carta» si apre (mappa, flashcard 1 / 8), nessun errore.

**⟵ 6/10, sincronizzata 1 copia da MappAI re `a681216c`** (dall'ultima, `6189c0dd`): `en_translations`, dai commit
`4df59b62` e `3a3106ab` (0073, la veste di G2) e `474a9c35` e `814bc98b` (0074, la Fonte a destra, il divisore delle
occorrenze), `?v=sync-20261006`. **Nel reader non cambia niente:** solo 132 righe aggiunte, 120 chiavi nuove tutte del
Banco del docente (`rv_veste_*`, `rv_fonte_*`, `rv_split_move_destra`, `rv_occurrences_split`…), nessuna tolta, nessun
valore cambiato (dizionari caricati e confrontati: 3627 → 3747). Nessuna chiave nuova è usata in `public/` fuori da
`traduzioni/`, nemmeno composta a runtime. Le copie JS del Banco (`mappai-review*.js`, `mappai-banco-*.js`) non sono
nell'elenco del reader, `--verifica` 128 uguali. Le 9 chiavi doppie (`cb_v_guida`, `rv_source_empty`, `ui_reranker_*`…)
c'erano già e restano nello stesso ordine; si curano in MappAI re, se mai. MappAI re aveva `docs/INTAKE.md` modificato
(fuori dall'elenco delle copie; `en_translations.js` sul disco = commit); durante il lavoro è entrato `c31aa1eb`, solo
l'ADR 0012: `--verifica` resta 128 uguali. `--confronta`: `map-view` resta DIVERSO per
costruzione. Test 45/45. Provato nel browser con l'interfaccia in inglese: «La carta» si apre (mappa, comandi
«Center»/«Show up to level»), nessun errore. Lo 0075 (G1 per nodo) porterà altre chiavi: un'altra sincronizzazione piccola.

**⟵ 5/10, sincronizzate 3 copie da MappAI re `6189c0dd`** (dall'ultima, `db68e116`): `en_translations`,
`study-export-core`, `files-core`, dal solo commit `73cb4a2d` (0077: i documenti salvati diventano file della cartella
della mappa), `?v=sync-20261005b`. **Nel reader cambia una cosa sola, ed è voluta («Via di mezzo», Giacomo 05/10):**
quando l'archivio dei documenti (`mappai_saved_documents`) non entra nella memoria rapida si scartano ancora i più
vecchi finché il nuovo entra (l'allievo non ha un modo di toglierne), ma l'archivio non si svuota MAI a `'[]'`: se il
nuovo non entra nemmeno da solo, `save` torna `null` e la lista di prima resta intatta (prima un documento troppo grande
la svuotava tutta). Il resto dello 0077 qui non parte, verificato sulle righe: `mappai-documenti-core.js` NON è nel
reader (né nell'elenco di `sincronizza.js`) e l'adapter dichiara `__studente`, quindi `_lettore`/`_scrittore` sono falsi:
niente specchio, niente migrazione, niente file in `Documenti/`, niente `progetto` nelle voci, niente Cestino; `pronto()`
si risolve subito. `files-core` ammette `Documenti/` solo in `sanitizeVaultRelPath`, che il reader non usa (il suo
`saveVaultFile` ha `relAmmesso`); `relVaultStudente` è identica. `en_translations`: 4 chiavi nuove. `--confronta`:
`map-view` resta DIVERSO per costruzione. Test 45/45. Provato nel browser: tre documenti da 50k, memoria riempita → un
documento da 400k torna `null` e l'archivio resta A, B, C; liberati 30k, uno da 60k entra togliendo il più vecchio (D, C,
B) e `get` lo riapre; «Svizzera e la 2a GM» e il dossier «LA GUERRE… · 07» si aprono, `vista.json` si scrive
(`soloVista`), nessun errore, nessuna finestra.

**⟵ 5/10, sincronizzate 3 copie da MappAI re `db68e116`** (dall'ultima, `d817d70e`): `en_translations`,
`storage-lang`, `vista-core`, tutte dal solo commit `8668f8e8` (0076: la memoria rapida tiene solo ciò che la cartella
non ha, e a cassetto pieno dice il vero), `?v=sync-20261005`. **Nel reader non cambia niente**, verificato sulle righe
nuove e non solo sugli hash: l'interruttore `mappai_cassetto_snello` qui non si scrive da nessuna parte, quindi
`saveCurrentProject` (`studente/console.js › torna`) chiama `statoSnello(appState)` senza opzioni, che ritorna la copia
di prima; il ramo nuovo del cassetto pieno (`_cassettoPieno`, finestre, residuo) parte solo con l'interruttore acceso E
`window.MappAIErrori`, che qui non c'è (`mappai-errori.js` non si carica): resta il toast di oggi; la riapertura dal
residuo o dalla copia «superata» sta in `loadProject`, che il reader non raggiunge (niente elenco progetti:
`loadSavedProject` non ha chiamanti, i vault si aprono con `directLoadVault`). `vista.json` passa da
`raccogli`/`applica`, che lo 0076 non tocca. `en_translations`: 20 chiavi nuove. I blocchi di `index.html` non cambiano
(`--confronta`: `map-view` resta DIVERSO per costruzione). Test 45/45. Provato nel browser: «Svizzera e la 2a GM»
(39 nodi, Torna a STUDIA → `vista.json` scritto, `soloVista`), i dossier da foto «LA GUERRE… · 07» e «· 08» (foto al
posto della mappa, scheda accanto, × → `vista.json` scritto); la copia nel cassetto ha la forma di prima (manifesto
dentro, niente `_pipelineSegnale` né `_residuo`), nessun errore, nessuna finestra. Dopo il merge dello 0077 in MappAI re
servirà una seconda sincronizzazione piccola (`study-export-core`, `files-core`).

**⟵ 5/10, ingrandita, la foto non si taglia più a sinistra** (Giacomo dall'iPad: «quando sono in modalità split e
ingrandisco l'immagine una parte del lato sinistro dell'immagine è croppata»). La `.sp-pila` del visore (foto e PDF) era
larga quanto il riquadro e CENTRAVA col flexbox: ciò che si ingrandiva sbordava metà a destra (si scorre) e metà a
sinistra (irraggiungibile, lo scorrimento non va sotto lo zero) — misurato −547 px. Ora la pila è
`width: max-content; min-width: 100%`: piccola resta centrata, grande si allarga con ciò che contiene. Valeva anche per
i PDF nel pannello (difetto nascosto). Misurato: foto zoomata, scorrimento a 0 → bordo sinistro a +12 px (il margine), in
fondo → bordo destro visibile; zoom centrato sul punto (373 px contro 375 attesi); «Adatta» → intera e centrata; PDF 405 →
1715 px, bordo sinistro a +12. ⚠️ La verifica in verticale c'era già: l'altezza cresce da sé. Stampa della scheda con la
foto: VERDE sull'iPad (Giacomo, 5/10).

**⟵ 5/10, un dossier si legge come sulla LIM: la foto al posto della mappa, la scheda accanto** (Giacomo: «se
l'allievo apre la scheda … la visualizzazione come l'apertura di una scheda da MappAI re in modalità LIM», poi «già
divisa a metà, domande e flashcard fuori: vai»). Il modello è «Proietta» di MappAI re (`mappai-proiezione.js`: foto a
tutto schermo con zoom, «Affianca» la scheda). Nel reader: `documenti.js › mostraFoto` monta `#studente-foto` DOVE
STAREBBE IL CANVAS (`width/height: calc(100% - var(--sd-w|--sd-h))`, z 44, sotto il pannello) col visore delle
immagini (intera e centrata, pinch, ⌘ + rotella, `ResizeObserver` per la maniglia) e due comandi: «Adatta» e la × che
torna a STUDIA. La scheda si apre nel pannello ACCANTO (non più a tutto schermo: via il modo `sd--solo` del 4/10), con
la maniglia e i due orientamenti di sempre (sdraiato: foto a sinistra; in piedi: foto sopra). La × del pannello chiude
il documento e lascia la foto; «La fonte» dai Materiali, con la foto già accanto, chiude il pannello. Nel documento della
scheda la foto resta (stampa e PDF la portano) ma a schermo si nasconde (`@media screen`). `console.js › apriMappa`: per
un dossier la foto e poi la scheda; chiude la sidebar della mappa (sta fuori dal riquadro e il caricamento la riapre);
una mappa vera toglie la foto. Il PDF all'allievo non serve: «Stampa» della barra → menu di iOS → «Salva su File».
Misurato nel browser: sdraiato foto 593 px | scheda 430 px, foto centrata (245 px sopra e sotto); in piedi (768×1024)
foto 512 px sopra, scheda 512 px sotto; × del pannello → foto a tutto schermo; × della foto → STUDIA; «Svizzera» dopo
→ niente foto, 39 nodi. ⚠️ **Sull'iPad:** pinch sulla foto accanto alla scheda, la maniglia, la stampa con la foto.

**⟵ 5/10, la scheda del dossier ha la barra e gli stili della sintesi** (Giacomo: «applica alla pagina di
lettura della scheda la stessa tool bar … della sintesi. Allinea gli stili»). Il documento non esce più da
`buildAnalisiFonteHtml` (quiz-print) ma dal costruttore della **sintesi** (`MappAISynthesis.buildHtml`, copia di
branch-synthesis), col testo che `studia-core › markdownDaScheda` scrive dalla scheda (`##` per blocco, «**Etichetta:**
valore» per campo, «(interpretazione)» nei blocchi C e D; `*` e `[n]` neutralizzati; 1 test). Così il pannello lo
tratta come una sintesi senza voce naturale: `vesti` + `lettoreApp` → la stessa fila dell'app (⟲10 · ▶ · 5⟳ ·
velocità · effetto · Aa · Riga · lettura veloce · Stampa · ×), ▶ davanti ai titoli, foto in `.bs-fonte`. Il
costruttore sa dire solo «Sintesi di ramo»: l'etichetta si riscrive in «Analisi della fonte» nel testo prodotto; la
foto passa ancora per un segno (solo lettere) sostituito con l'indirizzo. La stampante della testata del pannello non
serve più (il documento ha la sua, agganciata alla stampa di iOS). Misurato nel browser: fila identica a quella della
sintesi di «La carta» (11 comandi), testata «… · Analisi della fonte · data», 4 titoli coi ▶, × → STUDIA.
⚠️ **Sull'iPad:** dopo `npx cap sync ios`, la voce (▶) e la stampa sulla scheda.

**⟵ 5/10, «solo iPad» sta nel progetto, e lo script non rimette più l'HTTP in chiaro.** Xcode avvisava a ogni
build «User supplied UIDeviceFamily key in the Info.plist will be overwritten»: la famiglia la decide la build
setting `TARGETED_DEVICE_FAMILY`, e la chiave che `tools/plist-ipad.py` scriveva nel plist non contava. Nel
progetto valeva `2` solo perché messa a mano in Xcode; il modello di Capacitor (`ios-spm-template.tar.gz`) ha
`"1,2"`: dopo una rigenerazione di `ios/` l'app sarebbe diventata iPhone + iPad in silenzio. Ora lo script
**toglie** `UIDeviceFamily` e **scrive** `TARGETED_DEVICE_FAMILY = 2;` in `project.pbxproj`, in tutte le
configurazioni (sostituzione sulla riga; senza la riga si ferma con un errore), e accetta la cartella `ios/`
come argomento (`python3 tools/plist-ipad.py [cartella ios]`). Insieme (Giacomo: «1, allinea lo script e
lancialo»): lo script rimetteva a ogni giro `NSAllowsArbitraryLoads`, tolto a mano dal plist il 17/9 — ora l'ATS
è solo `NSAllowsLocalNetworking`, e la voce della checklist di `APP-STORE.md` è spuntata. Provato sul modello
estratto (`"1,2"` → `2` in due configurazioni, secondo giro «già a posto», senza la riga: errore) e lanciato sul
`ios/` vero: tolta solo `UIDeviceFamily`, `project.pbxproj` intatto (valeva già `2`). ⚠️ **In Xcode (Giacomo):**
build pulita senza l'avviso; nel plist dell'app compilata `UIDeviceFamily` = `2` e basta; nessun iPhone fra i
dispositivi. Gli altri due avvisi (`OSBARCScanParameters+Decodable.swift`, `LegacyFilesystemImplementation.swift`)
sono dei plugin in `node_modules` e restano.

**⟵ 4/10, un dossier da foto si apre come SCHEDA, non come mappa** (Giacomo: «solo la scheda,
senza mappa»). Il dossier (0067) è un vault il cui grafo È la scheda (`nodiDaScheda`: radice
`fonte_0`, un ramo `fonte_<blocco>` per blocco, righe «Etichetta: valore»); la scheda intera sta
in `pipeline.json` e il PDF `Analisi-fonte` in `Materiale Studio`, e nessuno dei due arriva allo
studente (`relVaultStudente`). Il reader la **ricompone dai nodi** (`studia-core › schedaDaNodi`,
l'inverso, 3 test con il `nodiDaScheda` vero) e la disegna col documento di MappAI
(`buildAnalisiFonteHtml`, copia di quiz-print), con i quattro blocchi da **`mappai-visione-core.js`,
copia nuova** (in `sincronizza.js` col sì di Giacomo). Console: per un vault `dossier: true` la
cella «Scheda» (icona immagine, anche nell'elenco) al posto di «Mappa». `documenti.js › apriScheda`:
il pannello a **tutto schermo senza maniglia** (`apri({ pieno })`, classe `sd--solo`, e vale per
tutto ciò che si apre col dossier caricato), la × torna a STUDIA; la foto non entra in base64 (un
segno sostituito da un indirizzo); niente barra del documento (la sua × fa `window.close()`), la
stampante nella testata. Sull'iPad l'HTML si scrive in `Studio Attivo/Analisi della fonte.html` e si
apre dal file vero (la stampa di iOS lo carica), la foto per percorso relativo `../Allegati/…`; nel
browser due blob. `console.js › apriMappa(fullPath, conScheda)`: per un dossier apre la scheda
(Flashcard e Prova le stanno sopra; sintesi e materiali passano `false`). Misurato nel browser:
scheda 1023 px su 1023, foto + 4 blocchi, stampante e ×; × → console; la foto dai Materiali a
tutto schermo (914×677); Flashcard → la scheda sotto e l'avviso «non porta mazzi»; «Svizzera»
invariata (pannello 430 px con la maniglia). ⚠️ **Da provare sull'iPad:** la scheda dal file
vero, la foto relativa, la stampa. Copie a **`d817d70e`**: è arrivato anche lo 0069
(`en_translations.js`, `?v=sync-20261004b`) — la seconda sincronizzazione piccola è fatta.

**⟵ 4/10, le immagini nel pannello si vedono intere e si ingrandiscono.** La foto di un dossier
(0067, in `Allegati/`, 6500×4812 quella misurata) andava in un iframe come tutto ciò che non è un
PDF: diventava una pagina con la sola immagine a grandezza naturale, e nel pannello se ne vedeva
un angolo; sull'iPad, poi, un iframe non si ingrandisce col pinch (la ragione dei PDF, 7/9). Ora
`documenti.js › apriImmagine` (png · jpg · webp · gif) monta un `<img>` nel pannello: a zoom 1 la
foto è **intera** nel riquadro (Giacomo, 4/10), mai più grande del vero; si ingrandisce col
**pinch del visore PDF** (`pdf-vista.js › pizzica`, ora esportato, con un tetto facoltativo) fino
ai suoi pixel veri, ⌘ + rotella sul Mac. Sull'iPad la sorgente è il file vero (`convertFileSrc`),
non un base64 da 13 MB. Una foto non ha la stampante (il plugin conosce HTML e PDF). Misurato nel
browser: pannello a destra 405×300 dentro 429×707, pannello in basso (768×1024) 573×424 dentro
767×454; zoom 405 → 1008 px in 5 scatti, tetto 6500, ritorno a 405; PDF ancora a 6× al massimo,
sintesi HTML ancora nell'iframe con la sua veste. ⚠️ **Da provare sull'iPad:** il pinch sulla foto
e la memoria con una foto così grande.

**⟵ 4/10, sincronizzate 9 copie da MappAI re `ada73aa1`** (dall'ultima, `934f42a0`): `en_translations`,
`bento-composizione`, `ui-modals`, `teach-core`, `storage-lang`, `ui-canvas`, `files-core`,
`vault-manager`, `vault-io` (task 0059, 0061, 0064–0067 di MappAI re), `?v=sync-20261004`. I blocchi
di `index.html` non cambiano (`--confronta`: identici a quelli di `934f42a0`; `map-view` resta
DIVERSO per costruzione). **Lo 0061 («creare non è aprire») qui non cambia niente di visibile:**
l'adapter non legge `projectId` da `index.yaml` né lo mette nell'elenco dei vault, quindi
`adottaVault` riconosce per nome come prima (con UNA lettura in più dell'elenco a ogni apertura); il
`projectId` che `buildVaultMapData` ora mette nel `mapData` l'adapter lo ignora, e `vista.json` si
scrive come prima. Le copie nuove non chiamano moduli del docente assenti qui (ogni nome nuovo è
nelle copie o protetto). Provato nel browser: «Svizzera e la 2a GM» (39 nodi, Torna a STUDIA →
`vista.json` scritto), «La carta» (Flashcard `1 / 9`, fronte → retro), il dossier da foto
«LA GUERRE… · 08» (la foto di `Allegati/` compare come «La scheda del docente» e si apre nel
pannello; a grandezza naturale fino alla voce qui sopra, che lo corregge). Dopo il merge
dello 0069 in MappAI re serve una seconda sincronizzazione piccola (`en_translations.js`).

**⟵ 26/9, «Stampa» sull'iPad (task 0036 di MappAI re, più i PDF).** Nella WKWebView
`window.print()` non fa niente: la stampante della sintesi e il «Stampa» della `.mm-doc-bar`
erano bottoni muti (misurato nel simulatore). Ora c'è un **plugin Capacitor locale,
`plugins/mappai-stampa`** (dipendenza `file:` in `package.json`, Swift in
`ios/Sources/StampaPlugin/`): riceve il `file://` vero del documento e apre il menu di stampa di
iOS — AirPrint, anteprima, «Salva su File». Un HTML si carica in una WKWebView fuori schermo e si
stampa col suo `viewPrintFormatter()` (vale il `@media print`: niente barre); un PDF va a iOS così
com'è. Lato JS `studente/stampa.js` (puro, 9 test) sostituisce il `print` dell'iframe del pannello
al `load` — un aggancio solo per tutti i bottoni del documento — e `documenti.js` mette una
stampante nella testata del pannello quando è aperto un PDF (nel browser il PDF si apre in una
scheda sua). Misurato nel simulatore iPad Air 11": sintesi → menu, «Salva su File» → PDF A4 di 3
pagine senza barre; scheda PDF → menu, 2 pagine come l'originale; `.mm-doc-bar` → menu, anteprima
senza barra; seconda stampa dopo la prima: riparte. ⚠️ **Dopo una rigenerazione di `ios/`** (`npx
cap add ios`): `npm install` e `npx cap sync ios` rimettono il plugin in `CapApp-SPM` e in
`packageClassList` — niente da copiare a mano (`plugins/mappai-stampa/README.md`).

**⟵ 8/9, tre rilievi dall'iPad.** (1) **In split la mappa si inquadra da sé.** Il pannello stava
SOPRA il canvas: metà mappa finiva nascosta. Ora `#d3-container` si accorcia davvero con le due
variabili che il dock pubblica (`--sd-w`/`--sd-h`, più `min-height:0` che vince sui 400 px di
MappAI), e `studente/mappa.js` rifà l'inquadratura con **`fit('all')`** — non `fit('read')`, che
tiene una scala minima leggibile e su mezzo schermo lascia fuori i rami. ⚠️ Il riquadro cambia
taglia DUE volte (il dock, poi la sidebar che finisce di chiudersi): un `ResizeObserver` suo
rifà l'inquadratura 200 ms dopo ogni assestamento (dopo i 120 ms di MappAI, o vincerebbe il suo
`fit('read')`), più tre giri a 220/500/900 ms all'apertura. Vale solo in split. Misurato: 14 nodi
su 14 dentro il riquadro, prima 7 fuori. (2) **Il pinch sui PDF ora funziona**: con
`touch-action: pan-x pan-y` WebKit spegne il suo pinch e con esso gli eventi `gesture*`, che da
quel riconoscitore nascono — restavano due dita che non zoomavano niente. Il gesto si legge dai
TOCCHI (distanza fra due dita), `gesture*` resta agganciato solo per dire di no allo zoom della
pagina. Misurato: `scale(2)` durante, tela ridisegnata a 914 px dopo, punto sotto le dita fermo.
(3) **La barra dei comandi della mappa** comincia dopo il bottone tondo del menu (`left:96px`:
«Centra» ci finiva sotto) ed è più stretta di un sesto (bottoni 42, spaziature 8).

**⟵ 8/9: la barra di stato non sta più sopra l'app.** Con `viewport-fit=cover` la WKWebView
arriva fin sotto l'orologio e la batteria: la fila di comandi del documento aperto a destra ci
finiva sotto. Invece di rincorrere ogni superficie con `env(safe-area-inset-top)` si sposta la
webview una volta sola: **`@capacitor/status-bar` 8.0.3** e `setOverlaysWebView({overlay:false})`
in `studente/boot.js` (più `setStyle LIGHT`, testo scuro su fondo chiaro). Da lì in giù ogni
superficie — pannello, console piena, player, iframe dei documenti — è al sicuro per costruzione,
e gli `env()` che restano nel CSS valgono zero da soli. Ripiego per il browser e per il caso in cui
il plugin non risponda: `#studente-dock.sd--destra` porta il suo `padding-top`. ⚠️ Da provare
sull'iPad: è l'unica cosa che il browser non può misurare. Fase 0 in MappAI re (`3a6d9f1`): la
vista di studio non misura più un riquadro che non è a schermo — `fit()` su un SVG staccato o largo
zero lancia «Could not resolve relative length», e capitava a ogni resize con la console sopra la
mappa.

**⟵ 7/9 notte, terzo giro sull'iPad: la barra del documento e l'assetto della mappa.**
(1) La testata del pannello portava solo la × e si mangiava una riga: ora la **× entra nella
barra del documento** (in coda a Aa · Evidenzia · Riga · Stampa, iniettata da `vesti()` nello
stesso origine) e `.sd-testa` si nasconde (`sd--senza-testa`); il player del TTS resta sulla riga
sotto — ce lo manda il documento stesso sotto i 790 px. Se un HTML non ha `#ap-topbar` la testata
resta, o la × sparirebbe. (2) L'etichetta base è **«Aa x1»** (la taglia del testo: x1 · x1,5 · x2): cambiata
alla fonte in MappAI re e riscritta qui anche DOPO un giro completo dei tre stati, perché il ciclo
la ripesca dal suo elenco. (3) **`studente/mappa.js`**: la mappa si presenta sempre con la
**sidebar chiusa** e in **Albero**, e in SPLIT il disegno segue il tablet (`orient` = `lr`
sdraiato, `td` in piedi) girando da sé; **a tutto schermo la rotazione non tocca niente** — lì il
layout è una scelta dello studente. ⚠️ `layoutMode === 'studio'` NON basta come guardia: arriva
anche da `vista.json` mentre a schermo la vista non c'è; comanda il DOM (`#studio-overlay`). E
`renderGraph` può arrivare dopo di noi e portarsi via il riquadro (il `riprendi` di MappAI non lo
rimette: per lui è la stessa mappa), quindi `assetto()` vigila per tre secondi. Misurato nel
browser a 1024×768 e 768×1024: 14 nodi disegnati, `lr` ↔ `td` col dock aperto, invariato col dock
chiuso.

**⟵ 7/9 notte: i quattro rilievi di Giacomo sull'iPad (build con «La carta»).**
(1) **«Aa Dislessia» → «Aa x1»** nella sintesi: l'etichetta dice la taglia, non chi
dovrebbe premerla. Corretta alla fonte in MappAI re (`mappai-branch-synthesis.js`,
la scala è ora x1 · x1,5 · x2 + EN) e riscritta da `vesti()` sui documenti già sul
disco dello studente. (2) **La testata del pannello** non porta più il nome del
documento (resta nel DOM per la voce sintetica, `clip`); resta la ×. (3) **I PDF si
sfogliano**: dentro un iframe la WKWebView mostra solo la prima pagina, senza scorrimento
né pinch — ora `studente/pdf-vista.js` li disegna con pdf.js (vendor, caricato alla prima
apertura), pagine impilate che scorrono, disegnate quando si avvicinano
(IntersectionObserver), pinch con `gesture*` di WebKit più il ripiego a due dita e
ctrl+rotella. Misurato nel browser sul PDF della fonte: 2 pagine, scale(2,2) durante il
gesto e ridisegno a 1005 px dopo. (4) **I PDF di flashcard, fogli dei nodi, quiz e
domande aperte NON arrivano più allo studente** (`materialeSoloDocente` in files-core,
la stessa regola per chi espone e per chi elenca): l'ultima pagina porta le soluzioni, e
le attività lo studente se le compone dai `set-*.json` e dai gemelli in
`Materiale Studio/Sorgenti/` — verificato che «Prova» trova ancora 7 fogli e 8 set.
**Stretta la sera stessa, dalle parole di Giacomo: «l'unico PDF che viaggia dal docente
all'allievo è quello della scheda didattica originale»** — da `Materiale Studio/` non passa
nessun pdf (via anche mappa stampata, Focus, viste di studio, catena: nell'app lo studente
se li genera), e `Allegati/` — che nessuno elencava — diventa il gruppo **«La scheda del
docente»**, primo nella console e nel pannello (`console.leggiMateriali` e `documenti.materiali`
fanno due letture, `daMostrare`/`inAllegati` in studia-core sono la regola sola per entrambi).
Il vault dimostrativo ripacchettato: 34 file, 2,9 MB — la scheda in PDF, la sintesi, i sette
gemelli in Sorgenti e gli otto set, cioè tutto ciò che serve a «Prova». (5) **Quarto comando
«Sintesi»** nel bento (icona `file-text`, apre la mappa e il documento accanto;
`trovaSintesi` è nel core) e **i cinque comandi mostrano icona E testo** — l'etichetta
al passaggio del mouse su un iPad non si vede mai.

**⟵ 7/9 sera: IL VAULT DIMOSTRATIVO e la scheda per l'App Store.** `public/demo/vault.json`
(4,5 MB, 51 file) è «La carta» (2A · Storia), generata da zero in MappAI re da «Storia della
CARTA.pdf» (14 nodi, 7 quiz MC per angolo, 7 fogli di domande aperte + gemelli in Sorgenti,
flashcard, foglio nodi, sintesi, catena, PDF allegato); lo impacchetta `npm run demo`
(`tools/vault-json.js` con un `dest` sotto public/demo/ filtra con `relVaultStudente`).
`studente/demo.js`: al primo avvio, se Documenti è vuoto, `MappAIStudenteFS.importa(lista)` lo
scrive lì (IndexedDB nel browser, Filesystem sull'iPad) e segna `mappai_studente_demo='1'`; è
la mappa che il revisore di Apple vede. Verificato nel browser (`?pulisci=1` senza `?vault=`):
la console mostra «La carta» sotto Storia. `docs/APP-STORE.md`: nome, sottotitolo, testo
promozionale, descrizione, parole chiave, privacy, note per il revisore, elenco degli screenshot
da fare con Giacomo, checklist prima dell'invio (togliere `NSAllowsArbitraryLoads`). MappAI re:
rilascio **v1.0.0-beta.2** su GitHub (varianti del carattere nel Cestino, scambio con lo studente).

**⟵ 7/9 notte: LO SCAMBIO COL DOCENTE, fasi 1-2 (piano `docs/PIANO-scambio-qr.md`, fase 0 in
MappAI re `d1ec90c`).** Nel bento della console la quarta voce **Docente** (`chiude:false`, modale
sopra la console): «Chi sei» (numero personale + classe, `identitaStudente` di files-core — classe
`[1-4][A-Z]`, maiuscolo forzato nell'input, ricordata in `mappai_studente_identita`); «Ricevi»
(Inquadra il QR col plugin `@capacitor/barcode-scanner` 3.1.2 — solo se `Capacitor.Plugins.
CapacitorBarcodeScanner` c'è — o Scrivi l'indirizzo: `daQr` legge sia l'URL del QR di INSEGNA sia
«ip:porta codice»); «Consegna» (le prove con un file). Ricezione: `GET /api/vault` → piano filtrato
con `relVaultStudente` (fiducia zero nel manifest) → un file alla volta da `/vault/<rel>` →
`MappAIStudenteFS.scriviRicevuto` (seconda porta di scrittura dell'adapter, allowlist = la stessa
regola del docente) → velo «Ricevo n/N» con Annulla → `MappAIStudente.ricarica(dest)`. Consegna:
cella **Invia** in «Le tue prove» o dal modale → spunte report/jsonl → `POST /api/consegna` con
numero, classe, vault (folderName), sessione, nome, base64; il docente ricordato 12 h in
`mappai_studente_docente` (si riprova con `/api/materials`, 403 → QR di nuovo). Errori con rimedio
(`erroreTesto`). Kill-switch `mappai_studente_scambio='0'`. Plist: `NSCameraUsageDescription`,
`NSLocalNetworkUsageDescription`, `NSAppTransportSecurity` (LocalNetworking + ArbitraryLoads) da
`tools/plist-ipad.py`. Logica pura in `studente/scambio-core.js` (7 test, schemi da validaSchema);
UI in `studente/scambio.js`. **Provato nel browser contro il server Materiali VERO di MappAI re
avviato da Node** (scratchpad `server-scambio.js`): 77 file ricevuti (8,4 MB, 43 nodi, 7 sorgenti,
vista.json intatto), consegna con «1a» → cartella `Consegne/1A-4517/` sul lato docente con
report.html + sessioni.jsonl, `onConsegna` chiamata. **Da provare sull'iPad**: lo scanner (permesso
camera, UI nativa), il permesso «Rete locale», l'HTTP in chiaro verso l'IP del Mac, e su Electron
la voce «Tutto il vault del progetto» + la tabella delle consegne in INSEGNA.

**⟵ 7/9, quinto giro: la console di un progetto come in INSEGNA.** (1) I tre comandi
(Mappa · Flashcard · Prova) sono un riquadro BENTO identico a `_consBentoMappa` di
mappai-landing-teach.js: stessi `stile`/`bottoni` (#f1f4f8 / #404040 / hover #41e6aa), forma
`azione` (icona a riposo, etichetta al passaggio), `layout.colonneVoci`. ⚠️ Serviva il modulo
`mappai-bento-composizione.js` (`MappAIBento`: colori e griglia dei riquadri) — senza, il bento
usciva NERO e in colonna; ora è copiato (sincronizza + index). (2) I **materiali del vault
nella console**, per tipologia: `studia-core.tabelleMateriali` (GENERI e GRUPPI spostati lì dal
dock, puri, testati) → `s.tabelle` sotto i comandi, un elenco per gruppo (Sintesi · La mappa
stampata · Flashcard · Quiz · Domande aperte · Fogli · Catena · Altri), solo i pieni, niente
json; la riga CONCLUDE con `mat:<rel>` → console.js apre la mappa e il file nel dock. La
tabella «Le tue prove» sta in coda. Verificato nel browser: riga → mappa + dock col PDF.
(3) Lo scambio dei file col docente: NON fatto — vedi la risposta a Giacomo del 7/9 (il
progetto QR-stream è AGPL-3.0; la strada proposta è il server Live di MappAI re, che ha già
`/api/materials` e `/files/<nome>` per la ricezione; manca un endpoint per l'invio).

**⟵ 7/9 notte, quarto giro: tre rilievi di Giacomo sul dock.** (a) «Materiali» a prova in
corso copriva le domande: ora `materiali()` rifiuta con un avviso finché il dock ha una prova
(`chiediChiusura` non nullo). (b) In fondo all'elenco lo scorrimento trascinava tutta la
finestra verso l'alto: era la scroll view della WKWebView — spenta con `ios.scrollEnabled:false`
in `capacitor.config.json`, più `overscroll-behavior: contain` sul corpo del dock e
`overflow:hidden` su html/body (**da provare sull'iPad**). (c) Il bottone **Dossier** (un comando
di CREA) è sostituito da **Sintesi**: apre il `Sintesi-voce*.html` del vault, o `Sintesi*.html`,
o il PDF; se il vault non ne ha (Germania ed Elettricità non ne hanno: il docente non l'ha
pubblicata) lo dice nel sottotitolo e con un avviso. Le righe dei file `Sintesi*` restano
anche nell'elenco. (d) Dallo screenshot: la barra dei comandi passava SOTTO il dock — ora
`misura()`/`chiudi()` pubblicano l'ingombro del dock come `--sd-w`/`--sd-h` sull'<html> e la
barra si ferma al suo bordo (`right`/`bottom` in calc; `transition:none` perché il
`transition-all` di Tailwind nel pannello nascosto non avanza mai — ore perse a misurare
12px). Misurato: dock a 792, barra fino a 780; chiuso il dock torna piena.

**⟵ 7/9 notte: terzo giro iPad — 1-5 del giro precedente funzionano (stampe non provate).**
Due cose: (a) **la barra dei comandi** della mappa: in MappAI è assoluta con `left:50%`, e da
assoluta le spetta metà canvas — con la sidebar aperta in portrait bottoni e cursore non ci
stavano. In `studente.css` prende la larghezza del canvas (left/right 12 px, max 720, margini
auto), il cursore dei livelli flette (misurato: 464 px su un canvas di 488). (b) **Il tocco
lungo**: d3-drag ferma la propagazione del `touchstart` sui nodi, quindi il primo ascoltatore
(in bolla sul contenitore) non lo vedeva mai; e le card delle viste di studio (Albero, Fasci,
DAG, Focus) hanno un menu proprio — Descrizione, Focus vicini/parentela, Anelli, Copia — legato
SOLO a `contextmenu`. Ora `pota.js` ascolta in fase di CATTURA e a 450 ms sintetizza un
`contextmenu` sul bersaglio (`g.node-group` o `svg g[data-op]`): ci pensano gli ascoltatori
loro. Verificato nel browser con TouchEvent sintetici sulle card (menu con le cinque voci);
sul canvas D3 il test sintetico non vale (d3-drag non registra il tocco senza `maxTouchPoints`)
— **da provare sull'iPad**: tocco lungo su un nodo della Mappa e su una card dell'Albero.

**⟵ 7/9 sera: il secondo giro sull'iPad (`992f16e` + questo).** Dai sette screenshot di
Giacomo: (1) **Cabina dello studente** (`studente/cabina.js`, `window.openCabina` che il
pallino del manifesto chiama): il carattere (i quattro di `MappAIFont`, stessa chiave
`mappai_font_app`) e la **guida** (`public/guida/index.html`, per un ragazzo di 11-12 anni,
otto sezioni, in un modale xl con iframe; le foto si fanno sull'iPad vero, dopo). (2) **Le
briciole vivono**: il manifesto emette `mappai-briciola` e nessuno ascoltava — ora la console
STUDIA (Studia/materia → nessun progetto scelto) e il launcher (Studia › mappa › Studio attivo ›
attività: «Studia» chiude e riapre la console con `MappAIStudente.torna()`, «mappa» chiude e
basta, «Studio attivo» torna alla prima pagina) ascoltano finché sono aperti. (3) Nel launcher
c'è sempre **«‹ Torna a STUDIA»** in fondo (`launcher-core` → azione `torna`, 4 test aggiornati).
(4) **La prova su misura non mostra più «Cambia argomenti»**: opzione `senzaAree` della view
in MappAI re (`48fcb7b`, spenta per default, resincronizzata, `?v=st2`). (5) **Safe area** in
`studente.css` (console piena, dock, menu flottante; `env()` vale 0 nel browser). (6) Sull'iPad
`jsPDF.API.save` è sostituito nell'adapter: le quattro «Stampa dalla mappa» scrivono in
`Studio Attivo/Stampe/<nome>.pdf` e aprono il foglio di condivisione (`doc.save` è un no-op
nella WKWebView) — **da misurare sull'iPad**. (7) **L'icona** con la S dentro il pallino arancione del logo: `tools/icona.py`
(PIL) → `resources/icona-1024.png` → `ios/.../AppIcon-512@2x.png`; si rilancia dopo un
`cap add ios`. Verificato nel browser: Cabina, guida, briciole nei due posti, «Torna»,
prova su misura senza passo ①. `npx cap sync ios` fatto: in Xcode basta Run.

**⟵ 7/9: launcher a schermo intero e prova a schermo diviso (piano `docs/PIANO-prova-split.md`,
fatto).** «Studio attivo» è una CONSOLE (`studente/launcher-core.js`, puro, validaSchema in
Node — ha trovato la tendina degli angoli che nasceva vuota sui fogli vecchi): colonna con i tre
gruppi, area col setup dell'attività scelta, «Avvia» che conclude, ESC torna alla mappa. In
ogni setup la spunta **«Rispondi con la mappa accanto»** (spenta per default, ricordata in
`mappai_studente_split`): la prova si monta nel DOCK invece che in un modale — iPad sdraiato
→ dock a destra (maniglia a sinistra, larghezza), iPad in piedi → dock in basso (maniglia in
alto, altezza); `matchMedia('(orientation: portrait)')`, due clamp (360/240 px – 70 %), due
memorie; girare l'iPad cambia solo il CSS, la view resta lo stesso nodo. In split la scelta
multipla usa la view «a scelta» col verdetto immediato (`MappAIProvaCore.verdetto`) e il
report esce dallo stato (`reportMCDaStato`); senza split resta il player. Chiudere il dock a
prova in corso chiede. Misurato nel browser a 1024×768 e 768×1024: box `mm-box--piena`
1018×768; dock 430 → 488 px col drag; in portrait dock in basso 716 px (tetto), stessa view;
MC in split «Giusto — corretta: …», report scritto. **Prossimo: la prova sull'iPad.**

**Prima (6/9 notte): FASE 2 FATTA.** L'autotest vive nel launcher
«Studio attivo» (`studente/autotest.js`, uno schema del motore al posto del modale a mano di
`mappai-active-study.js`: Palazzo via, tre sezioni allineate): **Autotest** — un set pronto a
scelta multipla (il player di MappAI) · un foglio pronto di domande aperte · **domande aperte su
misura** (tutta la mappa o un ramo · tutti gli angoli o uno; con «tutti» la sessione
metacognitiva: righe «Domanda i» attraverso gli angoli, chip «Perché:» a tre colori, il verde
prende, poi si risponde alle verdi con l'autovalutazione) — **Viste** — **Strumenti**.
Alla consegna: i record sul bus (padronanza per nodo L1 del ramo; MC 1/0, aperte =
autovalutazione) e la **sessione su disco** in `Studio Attivo/Prove/<nome>/` (nome da
`FilesCore.sessionFolderName` + progressivo): per le domande aperte `sessione.json` (sorgente)
→ `risposte.html` (foglio compilato di `buildOpenQuestionsHtml`, senza tracce né `qp-set`, si
stampa con `window.print`) → `risposte.pdf` (jsPDF, `studente/prova-pdf.js`, il file da
mandare al docente; niente soluzioni, niente report); per il set MC — agganciando
`showStudySummary` del player — `report.html` (`buildStudentsReportHtml`, identico al report
QR) + `results.json` + `sessione.json`. La console elenca le cartelle nella tabella «Le tue
prove» (documento · tipo · data GG/MM/AAAA) con le celle **stampante** (l'HTML in una
finestra e `window.print()`: su iPad è il menu di stampa) e **cartella** (il PDF al foglio di
condivisione di iOS con `@capacitor/share`; nel browser si scarica); la riga apre il documento
nel dock. Logica pura in `studente/prova-core.js` (9 test).
Provato nel browser sul vault VERO «La Germania e il Nazismo» (7 gemelli in `Sorgenti/`, scritti
il 6/9 dal ripescaggio di MappAI): su misura › un ramo › tutti gli angoli → 4 righe × 26 card
con le domande dei PDF → consegna → cartella con i tre file (PDF 91 KB `%PDF-1.3`; `pdftotext`
NON eseguito) → tabella con la riga → «apri» nel dock; set MC → 24 domande → report 16/24.
⚠️ **I fogli di «Elettricità - MM» non torneranno dal ripescaggio**: l'archivio (tetto 30) li ha
già scartati — dentro ci sono quelli di Germania, Ceresio ×2, Monachesimo, grind this heels.
Per Elettricità vanno rigenerati da CREA («Genera materiali» con le domande aperte): la pipeline
scrive `Sorgenti/` da sé. Misurato via CDP sull'app viva (`mappai_saved_documents`).

**Da provare sull'iPad (mai fatto: il guscio è stato provato SOLO nel browser).** Il
progetto Xcode È generato (`ios/`, fuori dal repo) con Capacitor 8 (SPM, niente CocoaPods) e
le tre chiavi del plist messe da `tools/plist-ipad.py` (`UIFileSharingEnabled`,
`LSSupportsOpeningDocumentsInPlace`, `UIDeviceFamily=[2]` — dal 5/10 al suo posto
`TARGETED_DEVICE_FAMILY = 2` nel progetto, vedi §0 — la prova che funzionavano è nel
plist compilato di «MappAI Studente» in `MappAI re/ios/DerivedData`). ⚠️ Il CLI di
Capacitor vuole **Node ≥ 22**: `nvm use 22` (sul Mac c'è la 22.22.3), poi `npm run ios`
(rigenera se manca, plist, sync, apre Xcode). Poi firma e iPad: tocca a Giacomo.
Gesti: File › Sul mio iPad › MappAI Studente → trascinare `Elettricità - MM` → l'app la
elenca sotto «Scienze» → Mappa (pinch/pan) → Flashcard → Materiali (sintesi con voce, un
PDF in iframe: **da misurare**, WKWebView potrebbe rifiutare il blob PDF) → Torna a STUDIA →
uscire e rientrare: `vista.json` scritto, la mappa del docente intatta.

## 1. Come si verifica

```bash
npm test                                   # riuso-divergenza (hash contro MappAI re) · studia-core (validaSchema)
node tools/sincronizza.js                  # copie verbatim; --verifica per il solo confronto
python3 tools/estrai-index.py --confronta  # i blocchi di index.html contro MappAI: uguale / DIVERSO
node tools/vault-json.js "$CARTELLA_MAPPA_DI_PROVA" 4R/Scienze
npm run serve                              # poi http://localhost:8766/index.html?vault=dev/vault.json
```

Nel browser l'adapter lavora su IndexedDB (`?vault=` importa il JSON impacchettato; «Apri
una cartella» usa `<input webkitdirectory>`). ⚠️ Il pannello del browser di Claude non
esegue JS da `file://` e ha `visibilityState: hidden` (rAF fermi): si misura il DOM, e i
marcatori `?v=stN` degli script `studente/` vanno bumpati a ogni modifica (trappola 4).

Provato il 6/9 nel browser, con `Elettricità - MM` (41 nodi, 11 set, 52 materiali):
console con gruppo «Scienze» e voce «Elettricità · 4R» · selezione → area Mappa · Flashcard ·
Prova + tabella vuota con la frase · Mappa → 41 nodi a schermo nella vista Albero del
docente · Materiali → 52 righe classificate + 4 stampe dalla mappa · sintesi nel dock
(iframe da blob: titolo, `#ap-cues`, audio presenti) · Torna a STUDIA → console con briciole
`Studia › Scienze › Elettricità` · Flashcard → player `1 / 30`, fronte → retro · menu
contestuale a 5 voci (Leggi ad alta voce + i quattro semafori) · Rigenera/Elimina/QR dei set
nascosti, stampa visibile · «Lavagna QR» nascosto.

## 2. Che cosa c'è

| pezzo | file | note |
|---|---|---|
| le copie verbatim (~75 file) | `public/js/mappai-*.js`, `app.js`, vendor, `css/*.css`, `traduzioni/`, `fonts/` | `tools/sincronizza.js` è l'unico elenco; test di divergenza |
| la pagina | `public/index.html` | testa di MappAI (senza pdf.js, lame, three) + 16 blocchi estratti per id + 6 pezzi del docente tolti + script nell'ordine di MappAI + `studente/*` |
| la controfigura di `electronAPI` | `public/js/studente/adapter.js` | IndexedDB (browser) / Capacitor Filesystem (iPad); UN parser del vault (index.yaml minimo, Nodi/**.md, set, vista.json); `getAllVaults` sulla radice di Documents (≤3 livelli); **scrive solo `vista.json` e `Studio Attivo/**`**; `saveVault` = solo vista; niente `htmlToPdf`/`capturePage` (assenti, non finti); `isCapacitor`/`isElectron` globali |
| gli stub del nocciolo duro | `public/js/studente/boot.js` | `tutorState` con la forma vera (d3-render legge `.nodes[id]`), `setTutorState`, `systemPromptsConfig`, la veste (`manifesto`, `mn-bento-app`, `studente`), `mappai_domande_scelta='0'` |
| la potatura | `public/js/studente/pota.js` + `css/studente.css` | `appState.studentMode`, menu contestuale in allowlist via MutationObserver, `refreshGeminiModels`/`initializeAIProvider` spenti, CSS per selettore sui bottoni del docente; bersagli ≥ 44px |
| la console STUDIA | `studente/studia-core.js` (puro, testato) + `studente/console.js` | nav per materia (`materiaDichiarata → discDir → Senza materia`), area con Mappa (conclude) · Flashcard (conclude) · Prova (fase 2), tabella `Studio Attivo/Prove/*/sessione.json`, briciole statiche, ESC non esce, «Apri una cartella» |
| l'autotest | `studente/prova-core.js` (puro, testato) + `studente/autotest.js` + `tools/fogli-finti.js` | sostituisce `ActiveStudy.openLauncher` da fuori; pool MC dai set, aperte dai gemelli `Sorgenti/`; setup su misura coi campi del motore (radio + scelta); la view «a scelta» in una sezione nuda con `mostraAngolo/chip/chipPrende/raggruppa`; consegna → bus |
| il launcher-console e lo split | `studente/launcher-core.js` (puro, 4 test) + `autotest.js` (`openLauncher`, `avvia`, `prova` con `o.split`/`o.mc`) + `documenti.js` (dock `sd--destra`/`sd--basso`, `chiudiChiedendo`) + `prova-core.js` (`orientamento`, `clampSplit`, `foglioDaSet`, `verdetto`, `reportMCDaStato`) | il modale storico del launcher non c'è più; «Avvia» è l'unica azione che conclude |
| la sessione su disco | `studente/prova-core.js` (`nomeSessione`, `foglioCompilato`, `itemsHtml`, `reportMC`) + `studente/prova-pdf.js` + `autotest.js` (`scriviSessione`, `scriviReportMC`) + `documenti.js` (`azione`) | `Studio Attivo/Prove/<nome>/`: sorgente prima della resa (inv. 18); il PDF è jsPDF (l'unico percorso su iPad); stampante = `openPrintable` + `window.print`; cartella = share sheet / download |
| il dock e i materiali | `studente/documenti.js` | `#studente-dock` in `#main-content`, maniglia (clamp 360px–60%), iframe da blob; elenco per prefisso + 4 stampe dalla mappa; `azione()` per stampante/cartella = fase 2 |
| Capacitor | `package.json`, `capacitor.config.json`, `tools/plist-ipad.py`, `plugins/mappai-stampa/` | `@capacitor/core|ios|filesystem|share` 8; il plugin locale `mappai-stampa` (la stampa di iOS, 26/9); `ios/` generato il 6/9 (Node 22), in `.gitignore`, si rigenera con `npm run ios` |

## 3. Le decisioni prese qui (oltre a quelle del piano)

- **Niente `storageAdapter.js` di MappAI**: 1284 righe di cui 22 metodi, con la radice
  cablata su `MappAI - Vault/`, il seeding del vault demo a ogni avvio e le chiamate AI. Un
  adapter nostro di 400 righe fa solo ciò che i moduli copiati usano (26 metodi misurati con
  `grep electronAPI.` sull'allowlist, 12 implementati, il resto assente).
- **Le voci del menu flottante sono tre**: Materiali · Studio attivo · Torna a STUDIA. Le
  quattro stampe dalla mappa stanno in coda all'elenco Materiali, non in un hub.
- **«Torna a STUDIA» non ricarica la pagina** (la strada di `backToLanding`): salva
  `vista.json` con un tetto di 3 s e riapre la console; la mappa resta sotto e «Mappa»
  la rimostra senza ricaricare.
- **La console è la home**: aperta al boot sopra tutto; chiusa dal pallino, se sotto c'è
  una mappa la si mostra, altrimenti si riapre.
- **`docedit-core` e `teach-core` sono nell'allowlist** anche se «del docente»: puri, e li
  pretendono `quiz-print` (normalizzazione dei set) e `storage-lang` (`nfc`, `progettoDelVault`).

## 4. Debiti e cose da sapere

- 🟠 **Mai provato sull'iPad** (§0). Il ramo Capacitor dell'adapter è scritto sulla
  documentazione di `@capacitor/filesystem` 8 (`readdir` con `{name,type}`, `readFile` →
  base64), non misurato.
- 🟡 **Il PDF nell'iframe**: nel browser Chromium lo rende; WKWebView di solito anche, ma da
  un `blob:` non è certo. Ripiego previsto nel piano: foglio di condivisione (`@capacitor/share`).
- 🟡 **`jsPDF.API.save` sostituito sull'iPad** (adapter): scrive e condivide, ma è misurato
  solo per lettura del codice — le stampe dalla mappa vanno provate sull'iPad.
- 🟡 **La guida non ha immagini**: il testo regge da solo; le foto delle superfici si fanno
  sull'iPad vero e si mettono in `public/guida/`.
- 🟡 **Il dock copre il canvas** (`position:absolute` a destra) invece di stringerlo: la
  mappa resta trascinabile sotto. Stringere `#d3-container` vuol dire toccare la cascata di
  `style.css` (713 `!important`): si fa se Giacomo lo chiede.
- 🟡 **`index.html` diverge da MappAI per costruzione**: `tools/estrai-index.py --confronta`
  lo dice blocco per blocco. Va rilanciato dopo ogni sincronizzazione.
- 🟢 **I materiali mostrano anche i PDF del docente con le tracce** (`Domande-aperte-*.pdf`
  con le soluzioni in coda): è il vault com'è. Se il docente non vuole, non li consegna.
- `mappai_domande_scelta='0'` viene scritto nel localStorage dello studente al boot: spegne
  le due card «a scelta» del launcher con l'interruttore di MappAI.
