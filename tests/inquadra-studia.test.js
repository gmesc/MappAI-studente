const { test } = require('node:test');
const assert = require('node:assert/strict');
const Studia = require('../public/js/studente/studia-core.js');
const Modali = require('../public/js/mappai-modal-core.js');

test('Il percorso è l’unico ingresso alla lettura. Nessun pulsante rapido in STUDIA', () => {
    const vaults = [{ fullPath:'Documents/M', folderName:'M' }];
    for (const sel of ['', 'Documents/M']) for (const scambio of [false, true]) {
        const dati = { vaults, sel, scambio, ipad: true };
        const s = Studia.schema({ ...dati, inquadra: true });
        assert.deepEqual(Modali.validaSchema(s).errori, []);
        const voci = s.bento?.[0]?.voci || [];
        assert.equal(voci.some(v => v.id === 'inquadra' || v.id === 'leggi' || v.id === 'biblioteca'), false);
        assert.equal(voci.some(v => v.id === 'docente'), scambio);
        assert.equal(Studia.schema(dati).bento?.[0].voci.some(v => v.id === 'inquadra') || false, false);
    }
});
