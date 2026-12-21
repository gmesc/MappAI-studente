const { test } = require('node:test');
const assert = require('node:assert/strict');
const camera = require('../public/js/studente/inquadra-camera.js');

const dati = JSON.stringify({ width: 500, height: 600, lines: [
    { text: 'Una foglia.', box: [.1, .2, .3, .04], confidence: .95 }
] });
const jpeg = Buffer.from([255,216,255,220,255,217]).toString('base64');

test('acquisisce due pagine in memoria senza accettare fotogrammi della sessione chiusa', async () => {
    let id;
    const plugin = { async scatta(opzioni) {
        id = opzioni.sessione;
        assert.equal(opzioni.multipla, true);
        assert.equal(camera.ricevi('precedente', dati, jpeg), false);
        assert.equal(camera.ricevi(id, dati, jpeg), true);
        assert.equal(camera.ricevi(id, dati, jpeg), true);
        return { pagine: 2 };
    }};
    const pagine = await camera.scatta(plugin, { multipla: true });
    assert.equal(pagine.length, 2);
    assert.equal(pagine[0].foto.type, 'image/jpeg');
    assert.equal(pagine[0].foto.size, 6);
    assert.equal(pagine[0].dati.lines[0].text, 'Una foglia.');
    assert.equal(camera.ricevi(id, dati, jpeg), false);
});

test('un doppio tocco non apre due camere e chiudere ignora anche la risposta tardiva', { timeout: 2000 }, async () => {
    let risolvi, sessione, arrestata = false;
    const plugin = {
        scatta(o) { sessione = o.sessione; return new Promise(ok => { risolvi = ok; }); },
        annulla(o) { arrestata = o.sessione === sessione; }
    };
    const inCorso = camera.scatta(plugin, {});
    await assert.rejects(camera.scatta(plugin, {}), { code: 'OCCUPATA' });
    assert.equal(camera.ricevi(sessione, dati, jpeg), true);
    camera.annulla();
    assert.equal(arrestata, true);
    assert.equal(camera.ricevi(sessione, dati, jpeg), false);
    risolvi({ pagine: 1 });
    assert.deepEqual(await inCorso, []);
});

test('permesso negato, risultato incompleto e immagini corrotte restano distinguibili da Annulla', async () => {
    await assert.rejects(camera.scatta(null, {}), { code: 'ASSENTE' });
    await assert.rejects(camera.scatta({ async scatta() { throw { code: 'NEGATA' }; } }, {}), { code: 'NEGATA' });
    await assert.rejects(camera.scatta({ async scatta(o) {
        assert.equal(camera.ricevi(o.sessione, dati, 'no'), false);
        assert.equal(camera.ricevi(o.sessione, '{}', jpeg), false);
        return { pagine: 1 };
    } }, {}), { code: 'INCOMPLETA' });
    assert.deepEqual(await camera.scatta({ async scatta() { return { annullato: true }; } }), []);
});
