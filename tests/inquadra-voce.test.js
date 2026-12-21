const {test} = require('node:test');
const assert = require('node:assert/strict');
const Voce = require('../public/js/studente/inquadra-voce.js');
function prova(voci = [{lang: 'it-IT', localService: false}, {lang: 'it-CH', localService: true}]) {
    const suoni = [], posizioni = [], stati = [], errori = [];
    const lettore = Voce.crea({
        sintesi: {
            getVoices: () => voci,
            speak: u => suoni.push(u),
            cancel: () => { if (suoni.length) suoni.at(-1).onend?.(); }
        },
        Pronuncia: class { constructor(testo) { this.text = testo; } },
        segui: (f, offset) => posizioni.push([f.testo, offset]),
        stato: s => stati.push(s), errore: e => errori.push(e)
    });
    return { lettore, suoni, stati, posizioni, errori };
}
const frasi = [{testo: 'Leggi il testo.'}, {testo: 'Ritrova la parola.'}];

test('la voce usa solo il dispositivo, segue gli indici e ripete l’ultima frase senza ripartire', () => {
    const { lettore, suoni, posizioni, stati } = prova();
    lettore.ascolta(frasi, 'it', 0.75);
    assert.equal(suoni[0].voice.lang, 'it-CH');
    assert.equal(suoni[0].rate, 0.75);
    suoni[0].onboundary({name:'word', charIndex:6});
    assert.deepEqual(posizioni.at(-1), ['Leggi il testo.', 6]);
    suoni[0].onend();
    assert.equal(suoni[1].text, 'Ritrova la parola.');
    suoni[1].onend();
    assert.equal(stati.at(-1), 'ferma');
    lettore.ripeti();
    assert.equal(suoni[2].text, 'Ritrova la parola.');
    suoni[2].onend();
    assert.equal(suoni.length, 3);
});

test('pausa e cambio di velocità conservano la parola, i callback tardivi non cambiano pagina', () => {
    const { lettore, suoni, posizioni, stati } = prova();
    lettore.ascolta(frasi);
    suoni[0].onboundary({charIndex: 6});
    lettore.pausa();
    assert.equal(stati.at(-1), 'pausa');
    suoni[0].onend();
    assert.equal(suoni.length, 1);
    lettore.riprendi();
    assert.equal(suoni[1].text, 'il testo.');
    suoni[1].onboundary({charIndex: 3});
    assert.deepEqual(posizioni.at(-1), ['Leggi il testo.', 9]);
    lettore.velocita(1.25);
    assert.equal(suoni[2].text, 'testo.');
    assert.equal(suoni[2].rate, 1.25);
    lettore.ferma();
    suoni[2].onend();
    lettore.riprendi();
    assert.equal(stati.at(-1), 'ferma');
    assert.equal(suoni.length, 3);
});

test('senza una voce locale per la lingua scelta il foglio resta muto e appare un avviso', () => {
    const { lettore, suoni, errori } = prova([{lang:'it-IT', localService:false}, {lang:'fr-FR', localService:true}]);
    lettore.ascolta(frasi, 'it');
    assert.deepEqual(errori, ['VOCE']);
    assert.deepEqual(suoni, []);
    lettore.ascolta(frasi, 'fr');
    assert.equal(suoni[0].voice.lang, 'fr-FR');
});
