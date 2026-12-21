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

- [x] Numeri verificati nel progetto e nella build con identificatore originale — Il 21/12 `de2ecd4` porta il modello Capacitor e una copia del progetto locale a 1.1 (7) sia in Debug sia in Release. Secondo passaggio invariato. Nel progetto Xcode locale ignorato da Git sono cambiate solo tre righe di versione. Nella copia di collaudo, compilazione Release senza imporre i numeri dalla riga di comando. Verificati il bundle `com.insegnai.mappai.studente`, i numeri nel plist compilato, i permessi e il plugin di acquisizione.
- [x] Controlli automatici e firma locale verificati — Il 21/12 superate 251 prove su 251, incluse 42 in Chrome. Invariati i 179 file condivisi. Controllati con Git i percorsi toccati e con confronto diretto il progetto ignorato. Verificati firma di sviluppo e controllo privacy di 291 file per la copia destinata all'iPad. Aggiornamento via cavo da 1.1 (6) senza disinstallazione. `devicectl` ha rilevato Studente 1.1 (7) installata, avvio riuscito e processo attivo. Anche la ricompilazione dai numeri del progetto ha superato verifica della firma e controllo privacy.
- [ ] Prova del percorso sul dispositivo — aspetta Giacomo.

## 8. Condizioni di stop

Firma non disponibile offline, dispositivo ambiguo, esito privacy bloccante, rischio di perdita dei dati, modifica concorrente, errore nuovo non spiegato.

## 9. Come ripetere la prova

Prima dell'aggiornamento il registro di Xcode su questo Mac mostrava l'ultimo caricamento riuscito il 28 ottobre, versione 1.1 (5). Non è una conferma dello stato attuale di TestFlight o dell'approvazione di Apple. Per questa prova è stata usata solo la firma locale di sviluppo. Nessun caricamento.

In una copia di collaudo pulita preparare il progetto iOS come descritto in [Inquadra e leggi](inquadra-e-leggi.md#9-ripetere-il-collaudo). Prima di far copiare il contenuto di `public` a Capacitor escludere i dati di sviluppo, le mappe demo con PDF e la schermata `img/scambio/passo-3.png` che contiene un QR di scambio. La copia usata per l'iPad aveva un elenco demo vuoto. Di conseguenza nella vecchia guida alle prove manca l'immagine del terzo passo. Per una distribuzione occorre preparare materiali pubblicabili e ripetere il controllo privacy sull'artefatto finale. Il normale progetto di sviluppo può contenere risorse locali.

Per una nuova build della stessa beta controllare in App Store Connect che la versione sia ancora disponibile e il numero sia libero. Alzare `BUILD` in `tools/plist-ipad.py` per conservare il nuovo minimo anche quando si ricrea da zero `ios/`. Il comando `python3 tools/plist-ipad.py` mantiene il maggiore fra il minimo e i due valori presenti per ciascun campo e li allinea in Debug e Release. Ripetere `npx cap sync ios` prima di compilare. La preparazione non incrementa il numero da sola. [Indicazioni Apple sulla revisione delle beta esterne](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/).

Il collaudo con Giacomo prosegue con il [foglio di Riva e il passaggio della cartella a Docente](lettura-mappa.md#9-ripetere-la-prova). La conferma di installazione non attesta la prova di scansione, ascolto, dettatura o consegna.
