# Studente · Versione iPad 1.1 (7)

Stato — approvato da Giacomo in chat il 21 dicembre 2026. «Approvo 1.1 (7) anche per le prossime build, con protezione dei numeri successivi». Prima dell'aggiornamento, sul dispositivo 1.1 (6). Nell'ultimo archivio locale 1.1 (5). Nel progetto locale Debug 1.1 (6) e Release 1 (4).

## 1. Obiettivo unico

Rendere riproducibile la versione iPad 1.1 (7) per la prova del percorso Leggi, Biblioteca, Mappa, Docente. La configurazione iOS si rigenera fuori da Git. Allineare Debug e Release con lo strumento già usato dal progetto, rispettando numeri successivi. Conservare l'identificatore di Studente. Giacomo privilegia la rapidità su TestFlight. Mantenere la versione 1.1 e aumentare solo Build rispetto all'iPad, senza garanzie sul riesame di Apple.

## 2. File consentiti

- `docs/tasks/versione-ipad-build-7.md`
- `docs/HANDOFF.md`
- `tools/plist-ipad.py`
- `tests/inquadra-ios.test.js`
- `ios/App/App.xcodeproj/project.pbxproj` per i soli numeri delle due configurazioni locali

## 3. File vietati

- `public/`
- `plugins/`
- `package.json`
- `package-lock.json`

Esclusi i sorgenti delle funzioni, credenziali, profili, progetti di altre chat e ogni pubblicazione. Normale rigenerazione e firma locale in una copia di collaudo. Nessuna cancellazione dell'app o dei dati sull'iPad.

## 4. Input e output

Versioni lette dal progetto e dal modello Capacitor. Configurazioni coerenti, copia separata per la build di sviluppo senza dati di prova personali. Nessun caricamento in App Store Connect.

## 5. Vincoli

Numeri iOS indipendenti dalle dipendenze npm. Fermarsi con un messaggio prima di sovrascrivere configurazioni non riconosciute. Procedura privacy del progetto prima di trasferire la build.

## 6. Test

Test della generazione da modello, caso dei numeri discordanti, ripetizione, numeri successivi, controllo di entrambe le configurazioni e del bundle. `npm test`, `npm run verifica` e `git diff --name-only`.

## 7. Criterio Done

- [ ] Numeri verificati nel progetto e nella build con identificatore originale.
- [ ] Controlli automatici e firma locale verificati.
- [ ] Prova del percorso sul dispositivo — aspetta Giacomo.

## 8. Condizioni di stop

Firma non disponibile offline, dispositivo ambiguo, esito privacy bloccante, rischio di perdita dei dati, modifica concorrente, errore nuovo non spiegato.
