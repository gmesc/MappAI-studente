# Leggi · Due pagine dallo scatto di un libro aperto

Packet e prove approvati da Giacomo in chat il 22 dicembre 2026, intervento 3 di 3 nell’ordine scelto. Task in MappAI reader, secondo ADR 0053.

## Obiettivo unico

Acquisire due pagine in un solo scatto, trattandole in modo indipendente e conservando l’ordine di lettura nella stessa scheda.

## Serve davvero?

Seguire il libro come se fosse un’unica pagina mescola le colonne. Un taglio fisso nel mezzo può troncare una frase o una figura.

## File consentiti

`plugins/mappai-inquadra/ios/Sources/InquadraPlugin/*.swift`, `public/js/studente/inquadra*.js`, `public/css/inquadra*.css`, `public/index.html` solo per i riferimenti alle risorse, `tests/inquadra*.test.js`, `tools/inquadra/`, `docs/ordine-testo-studente.md`, questo packet e `docs/HANDOFF.md`. Compilazione, prove e dati sintetici in copia temporanea isolata.

## File vietati

Tutti gli altri, inclusi progetto Xcode di lavoro, Docente, copie condivise, guida, demo, credenziali e dati personali. Nessuna distribuzione.

## Prove

Scatto sintetico singolo e multiplo, rilegatura centrale e decentrata, due colonne sullo stesso foglio, immagini incerte e selezione a bolla «Libro aperto». Spegnimento della separazione, correzione dei due lati, ordine e conteggi, ripetizione e annullamento, aggiunta, rifacimento protetto, controllo dei rimandi, evidenziazioni e voci, PDF, riapertura, verifica, errore sulla seconda metà e spazio insufficiente.

Eseguire `npm test`, banco iPad con dati sintetici, prove Swift pertinenti, compilazione iOS locale, `npm run verifica`, `git diff --name-only` e confronto col perimetro e col lavoro preesistente. Separare le verifiche ottiche da fare su carta reale.

## Criterio Done

In presenza di un dorso affidabile e della scelta di separare, il lettore riceve sinistra e destra in sequenza e senza salvataggi parziali. Un foglio a colonne resta intero in automatico. Nel dubbio si conserva l’immagine intera.

## Condizioni di stop

Perdita di dati, rimandi errati senza possibilità di ripristino, necessità di interventi fuori perimetro, nuove dipendenze esterne o trasferimento di contenuti. Conservare lo stato precedente se manca una via di recupero sicura.

## Riscontro del 22 dicembre 2026

Implementati la scelta in Leggi e in Cabina, il riconoscimento prudente del dorso e l’acquisizione dei due lati nella stessa operazione. Con una fonte recuperabile «Rifai foto» propone di aggiungere. Le prove comprendono i dorsi decentrati, le ombre del tavolo, le pieghe concorrenti, le righe che attraversano il dorso, l’annullamento e l’errore su una metà. Confrontati i byte degli originali dopo la riapertura, il testo letto, la posizione dei due segni nel PDF e i rimandi della mappa. [Misure, ripetizione e prove da fare su carta](../ordine-testo-studente.md).

Superate 371 prove di Studente con il banco iPad attivo, altre 20 verifiche in WebKit e le prove native di foglio, filtri, regolazione, curvatura, libro e PDF. Xcode ha compilato in Release per il simulatore e per iOS arm64 senza firma. Le 33 risorse del lettore corrispondono ai sorgenti in entrambe le copie temporanee. Le 179 copie condivise sono allineate. Nessuna installazione sul dispositivo o distribuzione. Rimangono il riscontro ottico su un libro fisico e la valutazione di Giacomo.
