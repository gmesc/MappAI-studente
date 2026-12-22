# Studente · Build iPad e distribuzione TestFlight

Stato — approvato il 22 dicembre 2026 come terzo intervento. Giacomo ha chiesto la distribuzione tramite Xcode e di evitare l’accesso ad App Store Connect dal browser.

## 1. Obiettivo unico

Consegnare la stessa revisione corretta prima sull’iPad collegato, poi come build TestFlight tramite l’archivio di Xcode.

## 2. File consentiti

- `tools/plist-ipad.py`, `tests/inquadra-ios.test.js` per il minimo di build iOS
- `docs/tasks/studente-distribuzione-testflight.md`, `docs/HANDOFF.md`
- Progetto iOS, archivio e pacchetti prodotti in una copia pulita di collaudo

## 3. File vietati

- Sorgenti delle funzionalità, credenziali, dati sull’iPad, repository remoto e impostazioni dei gruppi di tester.

## 4. Input e output

Revisione verificata con i due interventi. La 1.1 (12) è la più recente verificata sull’iPad. Preparare la 1.1 (13) e verificare la disponibilità del numero con Xcode. Aggiornare sul posto l’iPad e verificare l’avvio. Creare l’archivio Release con Xcode e distribuire via TestFlight. Verificare lo stato effettivo della consegna.

## 5. Vincoli

Conservare identificatore e contenitore dei dati. Prima di inviare byte a qualunque destinazione applicare il controllo privacy ai pacchetti effettivi e ai loro contenuti annidati. L’eventuale esecuzione di firma remota richiede un percorso verificabile. La consegna riguarda TestFlight. Nessun invio in revisione per l’App Store.

## 6. Prove

Controllare numero di build, integrità, firma, entitlements, risorse spedite, installazione sopra la versione esistente e avvio. Eseguire `npm test`, `npm run verifica` e `git diff --name-only` se cambia il minimo della build. Controllare in App Store Connect che il caricamento appartenga al prodotto e alla versione corretti.

## 7. Criterio Done

- [x] Build 1.1 (13) installata e avviata sull’iPad Pro sopra la 1.1 (12). I sette percorsi e le dimensioni della cartella IndexedDB sono risultati invariati prima dell’avvio.
- [x] Archivio Release creato in Xcode. La copia per distribuzione esclude i simboli di debug di Capacitor e Cordova, nei quali erano presenti percorsi utente. Verificati l’archivio ripulito, l’IPA esportato e l’IPA effettivo di Organizer, 296 elementi per ciascun controllo.
- [x] Ricevuta del caricamento da Organizer. Il 22/12 Xcode ha mostrato «App upload complete» per la 1.1 (13) e la riga dell’archivio segna «Uploaded to Apple». Sono state mantenute le opzioni di versione e simboli disattivate. La disponibilità per i tester dipende dall’elaborazione di Apple.

Suite di Studente con Chrome: 299 su 299 e 179 copie condivise identiche a Docente. Revisione di build `db14d4c`.

Aggiornamento del 22 dicembre dopo la consegna Xcode. Giacomo ha confermato la notifica di fine elaborazione e ha autorizzato espressamente l’uso della scheda Chrome già aperta, l’assegnazione al gruppo attivo TESTER e il solo invio beta con notifica automatica. Dopo la verifica delle impronte dei due IPA e il controllo privacy su archivio, IPA e testo per i tester, la build 1.1 (13) è stata aggiunta a TESTER. Al ricaricamento TestFlight mostrava «Test in corso», 90 giorni residui e due tester. La 1.1 (3) resta disponibile. Nessun cambiamento ai membri o agli altri gruppi. Le installazioni da parte dei tester non sono state verificate. La [scheda pubblica](../APP-STORE.md) è rimasta in bozza.

## 8. Condizioni di stop

Verifica privacy incompleta, firma o profilo incompatibili, scrittura remota su byte diversi da quelli esaminati, dispositivo ambiguo o modifica concorrente.
