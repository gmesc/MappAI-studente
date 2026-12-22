# Studente · Aggiornamento locale iPad dopo la pulizia OCR

Packet e prove approvati da Giacomo in chat il 22 dicembre 2026, intervento 2 di 2. Percorsi relativi a MappAI reader.

## Obiettivo e utilità

Aggiornare sopra la versione installata preservando contenitore, letture e mappe. Verificare prima la versione presente. Usare il successivo numero di build senza retrocedere.

## File consentiti

`tools/plist-ipad.py`, `tests/inquadra-ios.test.js` se serve aggiornare il minimo. Copia temporanea isolata per progetto Xcode, firma locale e pacchetto dispositivo. Anche questo packet e `docs/HANDOFF.md`.

## File vietati

Tutti gli altri, compresi Docente, copie condivise, guida, dati reali e credenziali. Nessuna modifica al progetto Xcode in uso.

## Prove

Controllare bundle, team, versione, profilo, firma, avvio e conservazione dei dati senza esporne i contenuti. Applicare publication-guard agli esatti byte finali e agli archivi annidati dopo ogni modifica, verificando provenienza delle risorse e assenza di dati dimostrativi personali. Eseguire `npm test`, `npm run verifica` e `git diff --name-only`.

## Criterio Done e stop

Build verificata, aggiornamento sul posto e avvio attestati su iPad. Stop se non identificabile, incompatibile, non raggiungibile dopo le verifiche, se la firma o la privacy falliscono oppure occorre disinstallare. Esclusi invio a TestFlight, App Store e push.

## Esito del 22 dicembre 2026

Build Release locale 1.1 (15) installata con Xcode sopra la 1.1 (14) sull’iPad Pro 12,9″ di terza generazione. Il progetto Xcode di lavoro è invariato. Lo script di rigenerazione conserva il nuovo minimo e i numeri successivi. Identificatore e team coincidono, firma verificata e profilo valido per il dispositivo. Risorse grafiche identiche alla build locale precedente, demo vuota. Publication guard superato su un pacchetto e 296 file o membri, impronte ricontrollate prima del trasferimento.

Xcode ha confermato la versione e il processo in esecuzione. Immediatamente dopo l’installazione e dopo il lancio risultano gli stessi 37 file IndexedDB con percorsi e dimensioni invariati rispetto al controllo prima dell’aggiornamento. È una verifica dei metadati. Nessun contenuto personale aperto. Nessuna disinstallazione o pubblicazione. La qualità su fogli reali resta da provare.

## Ripetizione con Regola foto e Libro aperto

Il 22 dicembre Giacomo ha richiesto in chat il commit, l’aggiornamento locale e infine il push sul repository Studente. Per questo aggiornamento si ripete la procedura sopra con il nuovo numero di build. L’iPad Pro collegato ha la 1.1 (15). Il test ha verificato il passaggio alla 1.1 (16) e la conservazione di un numero successivo. Il push autorizzato separatamente riguarda i commit di Studente. Nessun invio ad Apple.

**Esito.** Commit applicativo `61b63a6`. Superate 371 prove su 371 con il banco iPad attivo e verificate le 179 risorse condivise. La compilazione Release in copia isolata ha prodotto la 1.1 (16). Confrontati i file web e i plugin con il commit, verificati identificatore, firma di sviluppo, profilo, certificato e autorizzazione dell’iPad. Immagini e cataloghi identici alla build precedente, elenco demo vuoto e schermata con QR esclusa. Controllo privacy superato su 298 file o membri e impronte ricontrollate prima dell’installazione.

Xcode ha aggiornato l’iPad Pro da 1.1 (15) a 1.1 (16) senza disinstallazione e ha confermato il processo in esecuzione. Per tutti i 37 file IndexedDB, percorso e dimensione coincidono con il rilievo iniziale sia subito dopo l’aggiornamento sia dopo l’avvio. Il confronto riguarda solo i metadati. La resa su carta resta da valutare sul dispositivo.
