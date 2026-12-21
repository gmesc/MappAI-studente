# Parole chiave dal foglio · Reader

Approvato da Giacomo il 21 dicembre, insieme alle prove e all'ADR 0042. Percorsi riferiti alla radice del Reader. Dopo Biblioteca.

## 1. Obiettivo unico

Raccogliere le espressioni scelte sul foglio con i rimandi all'originale nel progetto locale.

## 2. File consentiti

- `docs/tasks/lettura-parole-chiave.md`
- `docs/HANDOFF.md`
- `LEGGIMI-studente.md`
- `public/js/studente/inquadra*.js`
- `public/css/inquadra*.css`
- `public/index.html` per i riferimenti
- `tests/inquadra*.test.js`
- `tools/inquadra/`

## 3. File vietati

- `public/js/app.js`
- `public/js/mappai-*.js`
- `public/demo/`
- `public/traduzioni/`
- `public/css/regia-studente.css`

Esclusi Docente, Zaino, motori, prompt, vault e dispositivi reali.

## 4. Input e output

Selezione di una o più parole nella pagina, titolo correggibile, elenco del progetto con pagina e ritorno alla riga, più occorrenze. I dati temporanei richiedono il normale salvataggio esplicito. Nessuna raccolta in verifica.

## 5. Vincoli

ADR 0043 approvato da Giacomo. Verificare un'evidenziazione su più righe con multiply sulla foto, la corrispondenza nel testo, una legenda di nomi e colori modificabile per progetto, il filtro per area, la voce senza area e la riapertura con i rimandi originali.

GUIDA §3, in particolare 1, 4–7, 10–16 e 21–22. Interruttore della lettura e interruttore separato del progetto. Nessun comando rapido in Studia. Nessuna rete. Proteggere i rimandi quando si rifà uno scatto.

## 6. Test

`npm test`, confronto del perimetro, prova UI. Selezione, duplicati, omonimi, chiusura, riapertura, ritorno alla fonte anche con più pagine, testo non fidato, errori e verifica.

## 7. Criterio Done

- [ ] L'allievo ritrova la parola e la fonte dopo la riapertura.
- [ ] Suite, perimetro e prove con documenti sintetici documentati.
- [ ] Prova sul dispositivo fisico con Giacomo.

## 8. Condizioni di stop

Invio esterno, perdita di riferimenti, modifica altrui incompatibile, confini non verificabili o errore nuovo non spiegato.
