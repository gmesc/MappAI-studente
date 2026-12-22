# Studente · Colonne laterali e cestino della Biblioteca

Stato — approvato da Giacomo in chat come terzo intervento, dopo «Importa PDF» e «Voce di lettura».

## 1. Obiettivo unico

Allineare i pannelli laterali di Studente al pannello principale e usare in Biblioteca la navigazione per materia della vista Studia.

## 2. File consentiti

- `public/js/studente/inquadra*.js`
- `public/css/inquadra*.css`
- `public/css/regia-studente.css`
- `public/index.html` per i riferimenti alle risorse
- `tests/inquadra*.test.js`
- `tests/regia-studente.test.js`
- `tools/inquadra/`
- `docs/tasks/biblioteca-sidebar.md`
- `docs/HANDOFF.md`
- `LEGGIMI-studente.md`

## 3. File vietati

- `public/js/app.js`
- `public/js/mappai-*.js` e CSS condivisi con Docente
- `public/demo/`
- `plugins/`
- `ios/` salvo la copia di collaudo

## 4. Input e output

Con la colonna visibile, pannello bianco e riquadro principale hanno la stessa altezza e scorrono secondo i loro contenuti. In Biblioteca le materie si aprono e chiudono come in Studia. I titoli dentro ciascuna materia aprono le letture, comprese quelle di «Senza materia». Nell’elenco, mettere Cestino nella testata nello spazio di Condividi e offrire il ritorno da Cestino. Quando viene aperta una lettura, Condividi torna a offrire il PDF della vista. Importa PDF rimane disponibile nell’elenco.

## 5. Vincoli

Riusare lo stile di Studia. Conservare i metadati delle letture, la ricerca e le azioni di ripristino. Il layout si adatta in entrambe le rotazioni. Conservare accessibilità, tastiera e testi in italiano e inglese.

## 6. Prove

Confrontare misure in Studia, Biblioteca, Evidenzia e Mappa. Provare apertura e chiusura delle materie, letture senza materia, ricerca, Cestino, ripristino, Importa PDF e ritorno a Condividi. Eseguire `npm test`, il banco Chrome, `npm run verifica` e il controllo del perimetro.

## 7. Criterio Done

- [x] Pannelli allineati in Studia, Biblioteca, Leggi, Evidenzia e Mappa a 1180 × 820, 820 × 1180 e 650 × 1000. Verificati anche le materie espandibili, la ricerca, Cestino in testata, ripristino e ritorno a Condividi. Suite Chrome 297 su 297 e 179 copie condivise identiche. Build 1.1 (12) installata e avviata sopra la 1.1 (11).
- [ ] Collaudo con Giacomo su iPad.

## 8. Condizioni di stop

Cambio del formato delle letture, intervento nei file condivisi con Docente, perdita della navigazione a tastiera o errore senza spiegazione.
