# Le pagine per insegnai.ch

I percorsi in questa cartella corrispondono a quelli nella radice del sito.

| Qui | Sul sito |
|---|---|
| `mappai/studente/index.html` | `https://insegnai.ch/mappai/studente/` |
| `assets/mappai-studente/*` | `https://insegnai.ch/assets/mappai-studente/*` |
| `mappai/privacy/index.html` | `https://insegnai.ch/mappai/privacy/` (indirizzo già dichiarato ad Apple, pagina spostata qui da `docs/privacy/` il 13/10) |
| `assets/mappai-pagine.css`, `assets/mappai-sito.css`, `assets/mappai-atkinson.css`, `assets/mappai-puntini.js`, `assets/fonts-atkinson/*` | `https://insegnai.ch/assets/…` (veste, caratteri e indice a pallini) |

La copia `mappai/studente/stile-mappai.html` ha lo stesso contenuto di
`mappai/studente/index.html` e indica come canonico l’indirizzo della pagina Studente.
Se si modifica la pagina, tenere allineati i due file.

## Anteprima locale

Dalla radice del progetto eseguire `python3 -m http.server 8799 --bind 127.0.0.1 -d docs/sito`
e aprire [Studente](http://127.0.0.1:8799/mappai/studente/) e
[Privacy](http://127.0.0.1:8799/mappai/privacy/). Entrambe le pagine usano la radice
del sito per risolvere i percorsi.

Le copie locali di `style.css` e `navbar.js` sono escluse da Git. Anche
`assets/favicon.png` e `assets/apple-touch-icon.png` provengono dal sito comune.
I caratteri Atkinson Next e Mono sono inclusi qui. Le pagine web richiamano
Noto Color Emoji da Google Fonts.

## Prima di pubblicare
- La pagina presenta la **beta** e propone di richiedere la prova anche tramite
  TestFlight. Per il passaggio all’App Store aggiornare i due avvisi di beta e
  il collegamento alla prova. Usare il badge italiano originale
  `assets/mappai-studente/app-store-it.svg` con il link effettivo all’app.
- Controllare che il menu comune in `navbar.js` porti a Studente e che le
  indicazioni sullo scambio via QR in `/mappai/` siano coerenti con la pagina.
- Le immagini vengono da `resources/app-store/` (gli screenshot per Apple),
  ridotte a 1400 px di lato lungo.
