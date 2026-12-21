const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../public/js/studente/inquadra-core.js');

function riga(text, y, x = .1, w = .78, confidence = .98, h = .035) {
    return { text, box: [x, y, w, h], confidence };
}
const foglio = (...lines) => C.pagina({ width: 1200, height: 1600, lines });

test('il tocco sul seguito del 7 legge quella consegna intera, lasciando fuori il 6 e l’8', () => {
    const p = foglio(riga('6. Conta i semi.', .1), riga('7. Cerchia i frutti', .15),
        riga('che NON hanno semi.', .195, .14, .49), riga('8. Disegna una mela.', .24));
    assert.equal(C.alTocco(p, .2, .21).testo, '7. Cerchia i frutti che NON hanno semi.');
    assert.equal(C.alTocco(p, .91, .51), null);
});

test('titolo e due colonne si leggono dalla prima alla seconda anche con righe OCR alternate', () => {
    const p = foglio(riga('La foresta', .02, .1, .8, .98, .065),
        riga('Gli abeti sono', .11, .10, .34), riga('Le querce sono', .11, .55, .33),
        riga('sempreverdi.', .16, .10, .33), riga('latifoglie.', .16, .55, .30),
        riga('1. Sottolinea i nomi degli alberi.', .29, .1, .8));
    assert.deepEqual(p.blocchi.map(b => b.testo), [
        'La foresta', 'Gli abeti sono sempreverdi.', 'Le querce sono latifoglie.', '1. Sottolinea i nomi degli alberi.'
    ]);
    assert.equal(C.alTocco(p, .7, .18).id, 2);
});

test('la parola toccata e il testo pronunciato condividono gli indici UTF-16 e il riquadro sulla foto', () => {
    const p = foglio(riga('Leggi prima', .1), {
        ...riga('  l’acqua è 12 °C.', .15, .1, .78, .46),
        words: [{ start: 12, length: 2, box: [.55, .15, .08, .035] }]
    });
    const parola = C.parolaAlTocco(p, .61, .16);
    assert.equal(parola.testo, '12');
    assert.equal(parola.da, 'Leggi prima l’acqua è '.length);
    assert.deepEqual(parola.box, [.55, .15, .08, .035]);
    assert.equal(parola.stima, false);
    assert.equal(C.parolaAlTocco(p, .99, .6), null);
    assert.equal(p.dubbi, 1, 'Vision fornisce la fiducia per riga, non per singola parola');
    assert.equal(p.blocchi[0].righe[1].incerta, true);
    assert.equal(p.blocchi[0].testo, 'Leggi prima l’acqua è 12 °C.');
});

test('due angoli anche invertiti ritagliano parole consecutive e lasciano fuori le parole a lato', () => {
    const p = foglio(
        riga('aa bb cc dd', .15, .05, .88),
        riga('ee ff gg hh', .2, .05, .88),
        riga('ii ll mm nn', .25, .05, .88)
    );
    const parti = C.zona(p, [.68, .24], [.25, .14]);
    assert.deepEqual(parti.map(v => p.blocchi[v.blocco].testo.slice(v.da, v.a)), ['bb cc', 'ff gg']);
    assert.deepEqual(C.zona(p, [.1, .6], [.95, .9]), []);
    assert.equal(C.parolaAlTocco(p, .06, .16).stima, true);
});

test('ripetere una frase non stacca il numero dell’esercizio e non spezza 2,5', () => {
    const p = foglio(riga('7. Misura 2,5 cm. Poi disegna.', .1), riga('8. Colora.', .2));
    const frasi = C.frasi(p);
    assert.deepEqual(frasi.map(f => f.testo), ['7. Misura 2,5 cm.', 'Poi disegna.', '8. Colora.']);
    assert.equal(frasi[1].da, 18);
    assert.equal(C.punto(p, frasi[1], 5).parola.testo, 'disegna.');
    assert.equal(C.punto(p, frasi[1], 5).riga.testo, '7. Misura 2,5 cm. Poi disegna.');
    assert.deepEqual(C.frasi(p, [{ blocco: 0, da: 3, a: 9 }]).map(f => f.testo), ['Misura']);
    assert.deepEqual(C.frasi(p, []), []);
});

test('foto senza testo e coordinate corrotte non diventano una lettura inventata', () => {
    const p = foglio(null, {text:'senza riquadro'}, riga(' ', .1), riga('fuori', -.3),
        riga('illeggibile', .2, 0, NaN));
    assert.deepEqual(C.frasi(p), []);
    assert.equal(C.alTocco(p, .1, .1), null);
    assert.throws(() => C.pagina({width: 0, height: 800, lines: []}), /pagina/i);
    assert.throws(() => C.pagina({width: 1000, height: 800, lines: null}), /pagina/i);
});
