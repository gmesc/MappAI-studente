# Mappa · Collegamenti e scelta dei nodi

Approvato da Giacomo il 22 dicembre 2026 con le prove, gli ADR 0049 e 0050 e l’ordine 3 di 6. Percorsi relativi a MappAI reader.

## Obiettivo unico

Task. Selezionare un nodo per area tematica, eliminare un singolo collegamento e gestire dalla Cabina i legami centro–aree.

## Serve davvero?

Riutilizzare il modello dei legami e i comandi di scollegamento esistenti. La suddivisione per area serve alla ricerca e resta indipendente dai livelli dinamici. Seguire ADR 0049.

## File consentiti

`public/js/studente/inquadra*.js`, `public/css/inquadra*.css`, `tests/inquadra*.test.js`, `tools/inquadra/`. Anche `public/index.html` solo per i riferimenti alle risorse toccate, questo packet e `docs/HANDOFF.md`.

## File vietati

Tutto il resto, in particolare le copie condivise elencate da `tools/sincronizza.js`, Docente, scambio, demo, progetto Xcode in uso, credenziali e dati reali. Nessuna distribuzione.

## Prove

In Collega provare nodo centrale, aree L1, parole per area e non assegnate, aree vuote, omonimi, colore, simbolo, entrambi, orientamenti, tastiera e selezione. Togliere separatamente legami principali e trasversali anche con etichette nascoste. Verificare annullamento, cicli, spiegazioni, salvataggio e riapertura. Provare l’interruttore in Cabina prima e dopo la creazione di centro e aree.

Esempi sintetici, una prova prima di ogni correzione. Eseguire `npm test`, prove pertinenti con il banco iPad, `npm run verifica` e `git diff --name-only` distinguendo le modifiche preesistenti.

## Criterio Done

Il menu non esce dalla finestra. Solo il legame scelto scompare e il ricalcolo preserva gli altri. Le scelte manuali prevalgono sulle automatiche.

## Condizioni di stop

Richiesta di modifiche fuori perimetro, rischio di perdita di dati, necessità di una nuova dipendenza o di elaborazione esterna, esito non verificabile o conflitto su un file in lavorazione.

## Riscontro del 22 dicembre 2026

In Collega, Altro concetto offre il centro, le aree L1, le parole delle singole aree e infine Da sistemare. Una sezione vuota viene omessa. I segni seguono lo stile scelto nella Cabina. Il pulsante di scollegamento è disponibile sia sul singolo legame sia nell’elenco del nodo, anche quando le etichette sono spente.

Sul simulatore iPadOS, dopo la conferma per un ramo con spiegazione e il riavvio, erano presenti gli altri otto legami, le sei parole e i sei segni. WebKit e Chrome hanno verificato anche tastiera, omonimi, tre stili, legami trasversali, annullamento e precedenza delle scelte manuali. «Collega le aree al centro» è in Cabina e parte spento. Una nuova area segue la preferenza, la riapertura non ricrea i rami rimossi.

Implementato e verificato nella copia di lavoro. Nessun commit, push o invio da questo intervento. I controlli sul simulatore non costituiscono una conferma manuale di Giacomo.
