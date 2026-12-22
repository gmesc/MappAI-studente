# Studente · Menu a bolla in tutta l’app

Approvato da Giacomo il 22 dicembre 2026, primo intervento. Percorsi relativi a MappAI reader.

## Obiettivo unico

Uniformare i menu a tendina visibili nell'app a quelli delle aree e dei nodi. Coprire Studia, Leggi, Biblioteca, Mappa, Cabine e finestre generate dinamicamente, compresi i campi delle finestre condivise. Valgono i nomi accessibili, la scelta attuale, i valori disattivati e i cambi di lingua e voce.

## Serve davvero?

Il menu «Altro concetto» è già a bolla. «Tipo di collegamento» usa ancora la tendina nativa. Riutilizzare un comportamento comune anche per le scelte generate dalle finestre condivise, conservando i loro eventi. Nessuna modifica a formati o dati.

## File consentiti

`public/js/studente/{menu-bolla,inquadra,inquadra-aree,inquadra-scelta-voce,inquadra-importa,foglio-nodi}.js`, `public/css/{menu-bolla,regia-studente,inquadra*}.css`, `public/index.html` solo risorse, `tests/{menu-bolla,regia-studente,inquadra*,foglio-nodi*}.test.js`, `tools/inquadra/banco.cjs`, questo packet e `docs/HANDOFF.md`.

## Vietati e stop

Esclusi gli altri file, le copie condivise, Docente, guida, progetto iOS e dati reali. Fermarsi se serve modificare questi file o cambiare il modello dati. Nessuna distribuzione.

## Prove e criterio Done

Provare con tocco e tastiera, nei due orientamenti iPad. Apertura ancorata, selezione, navigazione da tastiera, scorrimento, chiusura esterna ed Esc senza chiudere il dialogo. Provare le voci caricate in ritardo, le scelte in finestre condivise, i livelli di Studia, la lingua PDF, il tipo di legame e le bolle già esistenti. Verificare che una scelta aggiorni una sola volta il campo, che le tendine visibili abbiano una bolla e che i controlli disabilitati restino tali. Eseguire `npm test`, banco iPad, `npm run verifica` e `git diff --name-only`.

## Riscontro del 22 dicembre 2026

Le tendine conservano il loro valore nei moduli e l’app mostra un pulsante con bolla e spunta. Coperte anche le finestre condivise di Studia. Prima della modifica il banco contava sei tendine visibili nella Cabina di Biblioteca. Ora ne conta zero. Superate trenta prove mirate in Chrome e sette in WebKit. Il simulatore iPadOS 26.5 mostra «Tipo di collegamento» a sei punti dal comando con tutte e tre le scelte visibili. Nessuna modifica alle copie condivise.
