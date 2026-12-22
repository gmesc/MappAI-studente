# Studente · Indicatore di focus con tastiera fisica

Stato — approvato da Giacomo il 22 dicembre 2026 come secondo intervento.

## 1. Obiettivo unico

Mostrare i contorni di focus dell’app Studente quando l’iPad ha una tastiera fisica collegata e il controllo riceve focus da tastiera.

## 2. File consentiti

- `plugins/mappai-inquadra/ios/Sources/InquadraPlugin/InquadraPlugin.swift`, `plugins/mappai-inquadra/ios/Sources/InquadraPlugin/Tastiera.swift`
- `public/js/studente/tastiera.js`, `public/css/regia-studente.css`, `public/index.html`
- `tests/regia-studente.test.js`, `tests/inquadra-ios.test.js`, `tools/inquadra/`
- `docs/tasks/studente-focus-tastiera.md`, `docs/HANDOFF.md`

## 3. File vietati

- Risorse sincronizzate da Docente, `public/js/app.js`, dati degli allievi e dipendenze.

## 4. Input e output

Lo stato iniziale e le notifiche di collegamento e scollegamento provengono da `GCKeyboard` sul dispositivo. Dal bridge passa un booleano. La WebView applica l’indicatore solo in presenza di tastiera e con focus rilevante. Nel browser rimane il comportamento di `:focus-visible` per le prove da tastiera.

## 5. Vincoli

Conservare ordine di tabulazione, cursori di scrittura, VoiceOver, focus nativo di iPadOS e stati di selezione. Osservare la presenza della tastiera senza raccoglierne i tasti. Usare il bridge nativo già incluso, con lo stesso vincolo di origine locale.

## 6. Prove

Provare avvio con e senza tastiera, collegamento e scollegamento a sessione aperta e ritorno dall’app in background. Nel banco coprire tocco, Tab e campi di testo. Verificare compilazione iOS, `npm test`, `npm run verifica` e `git diff --name-only`.

## 7. Criterio Done

- [x] Il banco Chrome verifica assenza, collegamento, scollegamento e permanenza del focus. Enter aziona la stessa materia dopo lo scollegamento simulato. Il componente delle notifiche compila per il target iPadOS.
- [ ] Prova su iPad collegando e scollegando una tastiera fisica.

## 8. Condizioni di stop

Indicatore invisibile durante la navigazione da tastiera, dipendenza aggiuntiva o richiesta di permessi nativi.
