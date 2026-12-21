# Studente · Leggi e Biblioteca dopo il collaudo su iPad

Stato — approvato da Giacomo in chat. Prima interfaccia e salvataggio, poi dettatura. Approvato l'ADR 0044 anche per la prima scansione. Feedback dalla build 1.1 (7) installata via cavo. Base Studente `5ff0cd0`.

## 1. Obiettivo unico

Affinare l'interfaccia della lettura e il passaggio tra le sue sezioni, conservando l'impaginazione di Leggi e Biblioteca. Attuare il [salvataggio al cambio di sezione](../../../MappAI%20re/docs/adr/0044-salvataggio-al-cambio-di-sezione.md) dopo la decisione di Giacomo.

## 2. File consentiti

- `public/js/studente/inquadra*.js` per le funzioni di lettura e l'interazione con Biblioteca, Parole e Mappa
- `public/js/studente/cabina.js`
- `public/css/inquadra*.css`
- `public/index.html` per i riferimenti alle risorse interessate
- `tests/inquadra*.test.js`
- `tools/inquadra/banco.cjs`
- `docs/tasks/lettura-ipad-interfaccia.md`
- `docs/HANDOFF.md`
- `LEGGIMI-studente.md`

## 3. File vietati

- `public/js/app.js`
- `public/js/mappai-*.js` e copie condivise
- `plugins/`
- `ios/` salvo la copia isolata di compilazione
- `public/demo/` salvo l'esclusione delle risorse non distribuibili dalla build di prova

## 4. Input e output

In primo livello Studia ha il puntino, Leggi la cornice e Biblioteca i libri. Il cerchio di Biblioteca apre i controlli di Aspetto, togliendo il pulsante dalla sua vista. Il cerchio di Studia continua ad aprire la Cabina attuale. In Leggi il pannello contiene le impostazioni di lettura. Le due sezioni mantengono la loro impaginazione. In alto a destra, nell'ordine, Evidenzia, Parole, Mappa, Salva o Salvata. Nel lettore l'uscita passa dalle briciole.

I comandi di lettura sono in basso a sinistra. Un comando cicla Foto, Testo e Mista. Un altro alterna Parola e Frasi. Ciascuno mantiene la larghezza dell'etichetta più lunga con 10 px per lato. Zona è disponibile in Foto e Mista. Riga è disponibile in Testo e Mista. Il pinch ridimensiona la foto e la posizione di parole ed evidenziatori resta coerente. Un comando utilizzabile senza pinch rimane disponibile. Evidenzia nasconde i comandi e le indicazioni di ascolto durante la selezione, conservando i segni già salvati.

Parole apre il pannello Parole chiave, più largo del 30% in orizzontale entro i bordi dello schermo. Sotto «Area tematica» un menu a bolla mostra Tutte, Da sistemare e le aree con nome, simbolo e sfondo assegnato. Il selettore della singola parola offre colore e simbolo, etichette per VoiceOver e 10 px a destra del chevron. Nuova area e Modifica area seguono il filtro. Modifica area si abilita solo con una delle aree dell'allievo selezionata.

### Correzioni chieste da Giacomo nel collaudo della build 1.1 (9) del 21 dicembre 2026

Per la testata prevalgono queste indicazioni. Un solo comando a larghezza fissa indica la vista attuale e scorre in ordine Leggi, Evidenzia, Mappa, Leggi. Sostituisce anche l'ingresso separato Mappa e il ritorno Foglio. Il chevron precede la Cabina. Dove manca la colonna il pulsante resta in posizione, disattivato e senza icona. Nella Cabina del documento aperto si trovano Rifai foto e Aggiungi pagina, insieme ai comandi di aspetto. Togliere dai tre stati le istruzioni iniziali indicate in chat e recuperare il loro spazio. Mantenere i messaggi di errore e i controlli legati a una selezione, il ritorno alle fonti e lo stato della lettura.

Ulteriore correzione chiesta da Giacomo sulla stessa interfaccia in Codex. Nelle tre viste del documento i comandi inferiori vanno dopo il riquadro grigio della console. La barra di Mappa conserva i due gruppi e il controllo dei livelli rimane sulla mappa. In Leggi ed Evidenzia le aree di scorrimento della foto e del testo confinano direttamente con il grigio senza bordi. Verificare lo scorrimento di mappe che entrano nello spazio disponibile e di quelle più larghe. Togliere l'avviso visivo permanente «Salvata» conservando lo stato accessibile previsto dall'ADR 0044, il comando Salva in presenza di modifiche e gli errori. Restano invariati i momenti della scrittura.

### Adattamento della foto richiesto nella prova della 1.1 (10)

Al 100% la fotografia occupa l'altezza disponibile in orizzontale e la larghezza disponibile in verticale. Mantiene le proporzioni, con scorrimento quando l'altro lato supera il riquadro. L'adattamento segue rotazione, cambio pagina e passaggio tra Foto e Mista. Il pinch e la Cabina applicano lo zoom a questa misura. L'ascolto e le selezioni seguono le coordinate della foto.

## 5. Vincoli

GUIDA §3. Riusare i componenti grafici locali e coordinare la testata con ADMIN restyle. Conservare modalità verifica temporanea, separazione dal Vault e controlli da tastiera. Nessun cambiamento a Docente o formato di esportazione.

## 6. Prove

Comandi reali del lettore e dei menu nel banco iPad. Studia, Leggi e Biblioteca, ritorno e apertura della Cabina, misure dei toggle, riordino dei comandi e limiti di Zona e Riga, lettura e selezione durante e dopo lo zoom, Evidenzia, filtro e modifica area con tocco e tastiera, orientamenti verticale e orizzontale. Attraverso Biblioteca verificare che i salvataggi automatici riaprano foto e progetto corretti, che un errore lasci aperto il lettore e che Verifica non crei letture. `npm test`, `npm run verifica` e inventario dei file modificati. Pinch fisico e VoiceOver restano prove su iPad.

## 7. Criterio Done

- [x] Interfaccia del lettore e Parole verificata in verticale e orizzontale — In `4ddffee` i toggle e i comandi in basso. In `85c44b2` Cabina della sezione, comandi in testata, Evidenzia e pinch. In `63342db` menu delle aree e larghezza orizzontale. Verificati tocco, tastiera e focus, colori, bersagli da almeno 44 px e viste Chrome a 820 × 1180 e 1180 × 820. Gesto a due dita verificato con eventi tattili nel browser.
- [x] Salvataggio e navigazione verificati anche se il disco rifiuta la scrittura — `758016d` salva prima del cambio di sezione e lascia la pagina aperta se l'archivio non accetta la scrittura. Riaperti prima scansione, pagina aggiunta e mappa con descrizione. Verifica resta temporanea. Suite Studente 257/257 con Chrome, 179 copie condivise identiche e perimetro controllato con Git.
- [x] Correzioni del 21 dicembre in anteprima iPad — `417c0e1` allinea i riquadri da 44 px nelle tre sezioni e sposta le azioni sulla pagina nella Cabina. `2132003` conserva il punto di ascolto, lascia libero il passaggio Leggi → Evidenzia → Mappa → Leggi fin dal primo giro e rimuove Foglio e le tre istruzioni. Verificati con titolo lungo i margini effettivi di 10 px da 564 a 1366 px. `ffe765b` mantiene visibile anche una selezione sul bordo inferiore della foto al 125%. Banco locale con Chrome e fogli sintetici, 273 prove passate su 273, comprese le fonti dopo la riapertura, il ritorno da Mappa, l'arresto della dettatura e l'esportazione. `npm run verifica` conta 179 copie condivise identiche. Verificato il ciclo nell'anteprima iPad Pro di Codex.
- [x] Barra esterna e contenuto senza cornice — `beeaa46`, `e155efa` e `b138780`. In entrambi gli orientamenti su iPad Pro simulato con iPadOS 26.5 e WKWebView, verificati Foto, Testo, Mista ed Evidenzia, gli otto comandi della mappa con bersagli da almeno 44 px e la riapertura della mappa dopo averla riordinata. Controllati Salva, uscita dalle briciole ed errore di scrittura. Su cinque parole affiancate si scorre solo in verticale con la colonna aperta. Superate 281 prove su 281 con Chrome e controllate 179 copie condivise identiche.
- [x] Adattamento della foto — `760aa7b` verifica l’altezza in orizzontale, la larghezza in verticale, il cambio pagina e il 125% in Mista. Passano anche le prove di pinch e di selezione vicino al bordo. Banco Chrome con 292 prove su 292, 179 copie condivise identiche.
- [ ] Collaudo sul dispositivo con Giacomo — aspetta Giacomo.

> Contabilità chiusa da «contabile» il 21/12/2026: 4 con prova · 1 aspettano Giacomo · 0 non verificabili.

## 8. Condizioni di stop

Layout di ADMIN incompatibile, cambiamento a formati condivisi, rischio di perdita dati, modifica concorrente, esito privacy bloccante oppure test regressivo non spiegato.
