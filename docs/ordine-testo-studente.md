# Dal foglio al testo in Leggi

22 dicembre 2026 · [Decisione e perimetro](tasks/leggi-ordine-del-testo.md) · ADR 0050

## Cosa cambia per chi legge

Testo e Mista mostrano le colonne da sinistra a destra. Un titolo a tutta pagina apre una nuova sezione. La sintesi vocale, i rimandi alla pagina e l’evidenziatore usano lo stesso ordine. Toccando una delle due parti di «fotosin-» a fine riga e «tesi» sulla successiva si ottiene la parola intera. Sul foglio restano due tratti.

La correzione si applica alle nuove foto e alle pagine dei nuovi PDF importati, sia da testo selezionabile sia da Vision. Le vecchie letture conservano l’ordine con cui lo studente le ha annotate. Si può aggiungere una pagina nuova a una lettura precedente.

## Metodo

1. Il plugin trasmette righe, riquadri delle parole e foto dello stesso foglio. Il ponte di acquisizione imposta `dati.impaginazione = 2` per ogni nuova pagina. Le pagine prive di indicatore seguono il percorso storico in `inquadra-core.js`.
2. `inquadra-impaginazione.js` usa le distanze tra parole con coordinate misurate per riconoscere una riga che attraversa due colonne. Riunisce frammenti vicini sulla stessa linea. Una posizione stimata da sola non basta a dividere la riga.
3. La ricerca di spazi verticali richiede due righe per lato e un tratto di altezza in comune. La ricerca riparte sopra e sotto i titoli e all’interno di ciascuna colonna. La profondità è limitata a sei tagli.
4. Spaziatura, altezza delle lettere, rientri, punteggiatura e numerazione separano i paragrafi. Una continuazione in minuscolo tollera una maggiore variazione di altezza. I trattini interni restano. Si ricompongono il trattino di sillabazione e i probabili spezzamenti fra minuscole a fine riga.
5. Gli intervalli UTF-16 della parola ricomposta sono comuni ai suoi riquadri fisici. Il testo mostra una sola occorrenza. La foto e il PDF conservano la geometria di ogni tratto. Il testo OCR sorgente rimane disponibile nei dati locali della pagina.

## Confronto con soluzioni pubbliche

- La [guida di PdfPig all’analisi della pagina](https://github.com/UglyToad/PdfPig/wiki/Document-Layout-Analysis) descrive il taglio ricorsivo delle colonne tramite spazi bianchi e il raggruppamento per vicinanza di Docstrum. La prima idea si adatta alle coordinate normalizzate di Studente. La seconda sarebbe utile per righe molto inclinate.
- La [documentazione di swisstopo sull’ordine di lettura](https://github.com/swisstopo/swissgeol-ocr/blob/develop/docs/ReadingOrder.md) è un riferimento per distinguere l’estrazione del testo dalla sua sequenza logica. Il progetto qui mantiene il legame tra la sequenza e i punti della foto.
- [page_dewarp](https://github.com/mzucker/page_dewarp) stima la curvatura della pagina dalle righe. Studente controlla gli angoli esterni e i riquadri del testo prima del ritaglio. La correzione locale della piega e i controlli sul dorso sono descritti nelle sezioni sull’ADR 0053.
- [Vision e i documenti strutturati](https://developer.apple.com/videos/play/wwdc2025/272/) offrono una strada da valutare per le tabelle su iPadOS 26. Il percorso attuale resta locale anche sui dispositivi precedenti e non aggiunge modelli o librerie.

## Prove e limiti

Su un libro sintetico a due pagine, prima della modifica l’ombra più marcata faceva perdere la pagina sinistra. Dopo la modifica Vision riconosce sei righe su sei con tre intensità di ombra. Su una pagina di testo italiano la seconda riga di «Il consiglio comunale decide le imposte e sceglie i servizi per i cittadini» resta nello stesso paragrafo anche quando Vision misura altezze diverse.

Le prove automatiche coprono colonne sfalsate, sezioni con margini diversi, tre colonne, frammenti, rientri, elenchi, sillabazione, riapertura, richiami sulla foto e PDF. Per ripetere le prove usare `tests/inquadra-core.test.js`, `tests/inquadra-ui.test.js`, `tests/inquadra-importa.test.js`, `tests/inquadra-pdf.test.js` e i fogli sintetici in `tools/inquadra/ProvaFoglio.swift` e `ProvaPDF.swift`.

La disposizione è una stima. Una tabella, un riquadro laterale, una didascalia, una parola composta col trattino proprio a fine riga o una piega profonda possono rimanere ambigui. In Mista si può confrontare la trasposizione con il foglio. Con una piega profonda conviene fotografare un lato per volta e scegliere Foto intera se il bordo proposto include solo parte del testo.

## Immagini delle nuove acquisizioni · ADR 0052

Nella Cabina di Leggi e Biblioteca, «Prossime foto e scansioni PDF» contiene due scelte locali, inizialmente attive. «Riduci il testo del retro» stima il fondo su una miniatura con chiusura morfologica e sfocatura, poi regola con una curva morbida i toni chiari poco saturi alla risoluzione di lettura. È un adattamento del metodo di [debleed](https://github.com/umi008/debleed) per Core Image. «Correggi ombre e contrasto con Apple» applica [CIDocumentEnhancer](https://developer.apple.com/documentation/coreimage/cidocumentenhancer) con intensità iniziale 0,42. Le due scelte sono indipendenti.

Lo scatto viene orientato, ritagliato secondo la scelta e ridimensionato. Di quella pagina a colori si conserva il JPEG senza metadati di scatto. Su un foglio piano la copia di lavoro ha la stessa geometria e alimenta Vision, Foto, Mista e il PDF sottolineato. «Mostra originale» in Cabina vale per la pagina corrente e sospende anche il contrasto a schermo. Il confronto mantiene lo stesso testo e le stesse coordinate. Le annotazioni non vengono ricalcolate.

Se non si applicano correzioni, la copia coincide con la pagina iniziale o il risultato non ha testo riconosciuto, si usa un’immagine sola. Anche il PDF con testo selezionabile usa una sola immagine. La coppia, quando presente, occupa più spazio ed è salvata nella stessa operazione delle pagine. In verifica rimane temporanea.

In `ProvaPulizia.swift`, con ombra e testo specchiato al 10,5% di opacità, Vision su macOS ha restituito 8 righe senza filtri, 3 con la sola riduzione del retro, 9 con il solo filtro Apple e 3 con entrambi. Sul foglio pulito le righe erano sempre 3. In tutti i casi sono stati riconosciuti gli accenti, le cifre e la negazione controllati. Il tratto grigio al 32% e il campione blu sono rimasti distinguibili. La stampa reale può avere contrasto diverso. Con carta sottile, matite chiare o segni sbiaditi confrontare la pagina con l’originale e, se occorre, regolare la riduzione del retro.

## Regola foto · ADR 0053

Aprire la pagina e scegliere **Cabina → Regola foto**. I due cursori vanno da 0 a 100%. La riduzione del retro parte dal 65% e la correzione Apple dal 42% per i nuovi scatti. A zero il filtro è spento. L’anteprima segue i cursori. Si può ingrandire con due dita o con la lente e confrontare con «Originale». «Ripristina» torna ai valori della pagina. «Annulla» chiude senza modificare la lettura.

«Applica» usa la base della pagina alla risoluzione di lettura. Le scansioni libere passano di nuovo per Vision. Con rimandi in mappa, sottolineature cancellate con Gomma o ancora recuperabili con Annulla, restano gli stessi indici e la stessa geometria. Il testo selezionabile di un PDF resta quello del PDF. Per le vecchie pagine con una sola immagine e origine sconosciuta si parte dalla copia disponibile e si conserva il testo. La modalità verifica non scrive pagine in Biblioteca.

La spunta «Usa anche per le prossime scansioni» estende i due valori alle foto e ai PDF scansionati successivi. Si possono anche regolare direttamente nella sezione «Prossime foto e scansioni PDF». Ogni regolazione parte dal JPEG iniziale. Con tutti i cursori a zero si recuperano i byte di partenza. Le anteprime restano in memoria, sono ridotte a 1024 pixel sul lato lungo e vengono elaborate una alla volta senza OCR. Una risposta superata viene scartata. Prima di aggiornare la vista si controllano immagine, dimensioni, risultato del riconoscimento e riuscita della transazione locale.

Il 22 dicembre, sulla scheda sintetica di `ProvaRegolazione.swift`, il campione grigio è passato da 179 a 215 e a 251 su 255 al crescere della riduzione del retro (0, 35 e 100%). Nel simulatore iPad il collaudo `ProvaRegolaIPad.js` ha verificato il passaggio reale tra WebKit, Core Image e Vision con anteprima 768 × 1024, otto righe riconosciute e rilettura della pagina 1200 × 1600. La prova non misura la velocità sull’iPad fisico.

## Curvatura di una pagina · ADR 0053

In Leggi, «Tipo di documento» offre il riconoscimento automatico, «Foglio piano» per escludere la correzione e «Pagina di libro» per impostarne l’intensità. In Cabina la scelta vale anche per i prossimi scatti aggiunti alla lettura. Per una scansione già aperta e senza rimandi, «Regola foto» offre lo stesso cursore. Zero restituisce la geometria di partenza. Il 100% applica tutto lo spostamento stimato dalle righe. Il confronto con la foto curva avviene nella bozza senza segni sovrapposti. Quando ci sono rimandi resta disponibile la regolazione dei due filtri sulla geometria già salvata.

Dopo la prospettiva, `Curvatura.swift` segue il centro dell’inchiostro in fasce verticali. Sottrae l’inclinazione rettilinea e confronta la piega ai due bordi. Cerca un andamento coerente su almeno quattro righe in automatico e tre per una pagina di libro esplicita. Conserva i margini facendo sfumare lo spostamento verso i bordi superiore e inferiore. Applica ai pixel la correzione prima dei filtri e di Vision. Il lato e due coefficienti normalizzati permettono di ripetere la trasformazione senza spostare i segni. Se mancano indizi affidabili mantiene la pagina com’è. La correzione non ricostruisce lettere nascoste dal dorso.

Nel test sintetico `ProvaCurvatura.swift` su un foglio di 1200 × 1600, lo scarto medio del centro dell’inchiostro rispetto al disegno piano è sceso da 8,37 a 1,89 pixel a sinistra e da 7,46 a 1,10 a destra. Sulla piega di verso variabile con inclinazione è sceso da 4,76 a 0,68. Le righe piane o inclinate, il disegno e le pagine con poco testo sono rimasti invariati. Vision ha letto le 12 righe di prova, comprese le tre con «città» e «39». Sulla pagina corretta, dopo evidenziazione, esportazione e riapertura in un banco locale, il centro del segno sulla parola «città» nel PDF era entro lo 0,3% della larghezza e lo 0,2% dell’altezza dal centro della parola rilevata da Vision. Sono misure sul campione, da verificare su libri reali.

## Libro aperto · ADR 0053

In **Leggi → Tipo di documento → Libro aperto**, tenere il dorso vicino al centro e includere le due pagine nello stesso scatto. Anche «Automatico» può riconoscere un libro, con una soglia più prudente. La spunta «Separa le pagine» è attiva all’inizio. Toglierla per tenere insieme, ad esempio, una carta geografica a doppia pagina. Per un solo lato scegliere «Pagina di libro». La scelta del formato vale per la sessione, anche quando si aggiungono pagine dalla Cabina.

Se la piega è riconoscibile, uno scatto aggiunge due pagine alla stessa lettura, prima a sinistra e poi a destra. In «Più pagine» il contatore indica le pagine ottenute. Ogni lato ha la sua base a colori e può avere una diversa correzione della curvatura, dei toni e del testo. I due ritagli sono complementari. Non si archivia un terzo JPEG dell’intera scena. La regolazione di un lato lascia invariato l’altro.

«Rifai foto» sostituisce sempre una pagina sola. In presenza di rimandi, anche cancellati con Gomma o ancora recuperabili con Annulla, l’app propone di conservare la pagina o di aggiungerne in fondo. La cronologia resta disponibile per il documento aperto quando si aggiunge o sostituisce una foto. Si svuota all’uscita dal documento. Nessuna divisione retroattiva delle pagine in Biblioteca o importate da PDF.

### Come si decide il taglio

Dopo la rettifica della prospettiva, `LibroAperto.swift` stima il tono della carta per colonna su una copia larga al massimo 1152 pixel. Cerca un’ombra centrale continua che sfumi da entrambe le parti, con inchiostro sui due lati. Scarta i filetti, le fasce uniformi, le pieghe in concorrenza e gli attraversamenti del testo. Al limite superiore o inferiore può esserci un piccolo cuneo del tavolo. Si esclude solo il tratto scuro continuo a contatto con il bordo.

La divisione avviene prima della riduzione alla risoluzione di lettura. Se il dorso è incerto o se uno dei lati non restituisce testo, viene consegnata una sola pagina. Prima di aggiungere la coppia il lettore verifica i dati, la decodifica e le dimensioni di tutti i JPEG. Se una metà è difettosa non compare nemmeno l’altra. Un errore di spazio lascia intatta la versione già salvata e permette di riprovare.

### Riscontri locali del 22 dicembre 2026

- Su una scena sintetica di 2400 × 1620 pixel, `ProvaLibroAperto.swift` ha localizzato tre dorsi posti a 1065, 1200 e 1330 pixel nelle colonne 1065, 1200 e 1329. Vision ha letto dieci righe per lato. Il verso della curvatura è risultato opposto sulle due pagine. Due colonne sullo stesso foglio, un divisore, una fascia, un titolo trasversale, un lato vuoto, un’ombra interrotta e due pieghe concorrenti sono rimasti interi.
- `ProvaFoglio.swift` ha separato il libro su un tavolo con tre intensità dell’ombra. Nel simulatore iPadOS 26.5, `ProvaLibroIPad.js` ha ricevuto la coppia sintetica al posto della fotocamera, riaperto la lettura da Biblioteca e usato il plugin nativo per l’anteprima e Vision. Portando il filtro Apple della seconda pagina dal 42% al 21%, i byte dei due originali e della prima copia di lavoro sono rimasti identici.
- `tests/inquadra-libro.test.js` esercita i comandi, l’ordine di lettura e la voce, il rifacimento protetto, l’aggiunta, la verifica, il recupero e gli errori. `tests/inquadra-pdf.test.js` verifica anche la distanza tra il centro della parola e quello del segno nel PDF e il ritorno dalla mappa alla fonte dopo la riapertura. Sul campione Vision, per «fiume» a pagina 1 e «collina» a pagina 2 lo scarto è stato inferiore allo 0,3% della larghezza e allo 0,2% dell’altezza. Per ripetere questa prova con Vision, impostare `MAPPAI_PROVA_LIBRO` sulla cartella temporanea generata con `ProvaLibroAperto --campione` e attivare il banco con `MAPPAI_TEST_IPAD=1`.

### Da verificare su carta

Provare un libro con piega leggera, uno con rilegatura stretta e un foglio a due colonne. Controllare il margine delle righe vicino al dorso, la lettura ad alta voce e il ritorno alle parole evidenziate su ciascun lato. Per la carta sottile o la matita confrontare l’originale a ingrandimento elevato prima di applicare. Se la piega nasconde lettere, aprire di più il libro o fotografare un lato per volta. Le prove sintetiche non misurano i riflessi, la messa a fuoco o la velocità dell’iPad fisico.
