# Ricezione dei vault in classe

Approvato da Giacomo il 22 dicembre 2026. La diagnosi e le prove con il server di Docente sono descritte anche in `MappAI re/docs/tasks/ricezione-vault-in-classe.md`.

## Obiettivo unico

Mostrare l'avanzamento durante il singolo file, interrompere la ricezione su richiesta o inattività e distinguere l'attesa del Mac dal salvataggio sul dispositivo. Conservare protocollo, destinazione, elenco dei percorsi consentiti e file già scritti.

## File consentiti

- `public/js/studente/scambio.js` e `public/js/studente/scambio-core.js`
- `public/index.html` per le versioni degli script di scambio e le sole traduzioni dei loro messaggi se presenti
- `tests/scambio-core.test.js`, `tests/scambio-ricezione.test.js` e questo documento

## File vietati e stop

Tutti gli altri. Nessun intervento su Studia, Leggi, Evidenzia, Mappa, Cabina, file condivisi, Xcode, firma o TestFlight. Fermarsi se il rimedio richiede di modificare il protocollo, i permessi, la struttura dei dati o la versione distribuita.

## Prove e criterio Done

Rete locale di prova e dati sintetici. Verificare sospensione e interruzione durante elenco e corpo, primo file grande, nuovo tentativo, errori di salvataggio, risposte HTTP e fine normale. Dopo lo stop non devono partire altri file né aprirsi una mappa incompleta. Eseguire `npm test` e controllare il diff tenendo separato il lavoro sulle altre superfici.

## Esito del 22 dicembre

Superate 24 prove di scambio. In WebKit sul Mac con origine `capacitor://localhost` e server locale, il primo file ha mostrato tappe intermedie al 40% e all’80%. Verificati 40 file sintetici in 41 richieste e confronto del contenuto con Node. In una seconda prova WebKit le tre connessioni sospese si sono chiuse dopo annullamento sull’elenco, annullamento al 27% e scadenza per inattività dopo 20 secondi. Il nuovo tentativo ha aperto la mappa una sola volta.

La scrittura già iniziata dal plugin può terminare dopo lo stop. La scadenza di salvataggio è 45 secondi. Nessuna installazione su iPad. Al primo giro della suite generale l’unico errore era il confronto delle 15 copie comuni di Docente, trattato nel successivo packet di allineamento.

### Prova successiva su iPad del 22 dicembre

Con la build locale 1.1 (14) installata sul dispositivo, Giacomo ha confermato in chat il trasferimento via QR da Docente. Verificati sul dispositivo i percorsi e le dimensioni di 52 file su 52, per un totale di 1.424.123 byte. Resta da verificare la ricezione sulla rete scolastica. TestFlight invariato.
