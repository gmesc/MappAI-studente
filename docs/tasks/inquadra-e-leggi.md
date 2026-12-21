# Inquadra e leggi · lettura in classe su iPad

Approvato in chat il 21 dicembre da Giacomo insieme all’ADR 0041 e alle prove del §6. Primo dei due packet. ADMIN restyle ha riservato il posto accanto a «Ricevi dal docente», con adattamento in verticale, ruoli Regia e bersagli di almeno 44 px. Prima delle modifiche, build di partenza avviata nel simulatore iPad A16 26.5. Nella copia locale di ADMIN dopo il riallineamento, 179 copie identiche e 178 prove superate con Chrome, modifiche ancora fuori da `b24e9fd`.

21 dicembre 2026 · Giacomo ha richiesto in chat di iniziare tutte le funzioni proposte, prima la lettura in classe, concordando le superfici con ADMIN restyle e facendo commit locali. ADR 0041 del progetto madre. Base Reader `b24e9fd`. Il controllo di riuso segnala già 38 copie in corso di allineamento da parte di ADMIN restyle.

Decisione di Giacomo in chat, 21 dicembre. La briciola di primo livello è l'unico ingresso. La scelta sostituisce la proposta di ADMIN del pulsante accanto al QR. Usare il percorso Regia esistente, con Studia e Leggi, poi Biblioteca nel secondo packet. Nessun comando rapido, anche a mappa aperta. La scelta non deve far perdere il foglio senza avvertire.

## 1. Obiettivo unico

Da STUDIA, senza dover aprire una mappa, l'allievo fotografa e ascolta in autonomia una consegna stampata, potendo ritrovarla sulla pagina. Nessun salvataggio in biblioteca in questo passo.

## 2. File consentiti

- `docs/tasks/inquadra-e-leggi.md`
- `docs/HANDOFF.md`
- `LEGGIMI-studente.md`
- `public/js/studente/inquadra*.js`
- `public/js/studente/studia-core.js` per la voce di ingresso
- `public/js/studente/console.js` per il collegamento
- `public/css/inquadra*.css`
- `public/index.html` per riferimenti e versioni
- `plugins/mappai-inquadra/` per acquisizione e riconoscimento nativi
- `package.json` per il plugin locale
- `package-lock.json` per il plugin locale
- `tools/plist-ipad.py` per il motivo del permesso fotocamera
- `tests/inquadra*.test.js`
- `tools/inquadra/` per prove locali ripetibili

## 3. File vietati

- `public/js/app.js`
- `public/js/mappai-*.js`
- `public/traduzioni/`
- `public/demo/`
- `public/css/regia-studente.css`
- `docs/sito/`
- `ios/` esclusa la normale rigenerazione ignorata in una copia di collaudo

Sono esclusi copie condivise, dati personali, ancoraggio, grounding, motori, prompt, codice Docente e pubblicazione.

## 4. Input e output

Fotocamera posteriore autorizzata, una guida alla volta con voce facoltativa, scatto automatico stabile o manuale. Fogli raddrizzati con testo stampato, posizioni e incertezze. Selezione di paragrafo, parola e zona, viste Originale, Lettura, Affiancata, evidenziazione, riga, ripetizione, preferenze, più pagine, modalità verifica. Chiusura e annullamento fermano fotocamera e voce.

## 5. Vincoli

GUIDA §3, in particolare 1, 4–7, 10–11, 14–16 e 21. Interruttore `mappai_studente_inquadra=0`, modulo puro UMD, materiali separati da ogni vault. Nessun servizio esterno. Solo testo come dato. Scatto opzionale, permesso negato e OCR insufficiente con via d'uscita. UI da coordinare con ADMIN restyle. Lo strumento di verifica legge senza suggerire risposte, non blocca il dispositivo.

## 6. Test da eseguire

Prove sui confini osservabili: ingresso STUDIA e uscita, camera → pagina riconosciuta, tocco → voce e punto sulla foto, cambio pagina e interruzione, ripiego per acquisizione negata o incompleta. `npm test`, controllo delle copie, build iOS locale senza firma, esercizio del riconoscimento con testo di fantasia e controlli della UI nelle due rotazioni. Confrontare `git diff --name-only` e nuovi file con §2.

## 7. Criterio Done

- [x] Lettura di una consegna — Percorso dallo scatto alla lettura, selezione e gestione degli errori verificati per componenti. Il 21/12 Vision su Mac riconosce 6 righe di un foglio sintetico inclinato, compresa la negazione NON e la sua posizione. Prova Swift della guida superata. Il 21/12 in WKWebView su simulatore iPad A16 26.5 verificati errore della fotocamera assente, 1 voce locale italiana e due frasi con eventi di parola. Per la lettura la foto sintetica e il JSON prodotti da Vision sono stati inseriti al confine della fotocamera in una copia della build di test. Audio silenziato per la prova.
- [x] Controllo delle copie e delle prove — Al commit `7fca1e2` su base ADMIN `3340390`, suite completa 206/206 con Chrome e `MAPPAI_TEST_IPAD=1`, comprese rotazione e 13 prove del lettore. Verifica 179 copie identiche. Build per simulatore e per iOS generico senza firma. Confrontati `git diff --name-only` e file nuovi con §2 a ogni modifica. I due packet sono entrati insieme prima del codice.
- [ ] Giacomo su iPad fisico prova scatto automatico e manuale, assistenza, voce, rotazione e ripresa sul foglio — aspetta Giacomo.

## 8. Condizioni di stop

Serve un file vietato, un invio esterno, un cambiamento al formato delle mappe, una modifica concorrente non conciliabile o un errore nuovo non spiegato. Lasciare esplicite le prove che richiedono la fotocamera fisica.

## 9. Ripetere il collaudo

Usare una copia di prova del Reader. Dopo `npm ci`, eseguire `npm test` e `npm run verifica` con `MAPPAI_RE` impostato alla radice di Docente. Per le prove grafiche rendere Playwright disponibile a Node e Chrome al browser di prova, poi `MAPPAI_TEST_IPAD=1 npm test`. Il banco apre solo le risorse locali e crea il documento in memoria.

Su macOS si possono compilare con `swiftc` le coppie `tools/inquadra/ProvaGuida.swift` e `Guida.swift`, `tools/inquadra/ProvaFoglio.swift` e `Foglio.swift`. I sorgenti del plugin sono in `plugins/mappai-inquadra/ios/Sources/InquadraPlugin/`. Passare alla seconda prova una cartella temporanea vuota per la pagina fittizia e le sue coordinate.

In una copia di collaudo iOS, creare la piattaforma con `npx cap add ios` se manca. Eseguire `python3 tools/plist-ipad.py` e `npx cap sync ios` prima di compilare da Xcode. Verificare la presenza di InquadraPlugin. Una pagina Web nel browser non ha la fotocamera nativa dell'app.

Su iPad provare i due orientamenti, sia con autorizzazione negata sia con autorizzazione concessa, scatto a mano e automatico, ombra, prospettiva, voce di guida, modalità verifica, rientro dallo sfondo, gesto su una parola vicino al margine e due pagine. Controllare anche che la spia della fotocamera si spenga e che Ricevi dal docente continui a leggere i QR.
