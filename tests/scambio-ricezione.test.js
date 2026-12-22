'use strict';

// Il percorso reale dal QR al plugin, senza fotocamera né dispositivi in rete.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const SC = require('../public/js/studente/scambio-core.js');
const FC = require('../public/js/mappai-files-core.js');
const codice = fs.readFileSync(require.resolve('../public/js/studente/scambio.js'), 'utf8');
const qr = SC.esitoQr('http://127.0.0.1:8768/?s=abc123&vault=1');
const elenco = (files = [{ rel:'Allegati/Prima.pdf', size:96 }, { rel:'index.yaml', size:4 }]) =>
    Response.json({ nome:'Pioggia', classe:'1A', materia:'Scienze', files });
const passo = () => new Promise(resolve => setImmediate(resolve));

function prova(rispondi, scrivi) {
    const richieste = [], scritti = [], aperti = [], avvisi = [], progressi = [], testi = [];
    const timer = new Map();
    let stop, id = 0, visibile;
    const elementi = {
        '.sc-velo__x': { addEventListener: (_, f) => { stop = f; } },
        '.sc-velo__b': { setAttribute() {} },
        '.sc-velo__s': { set textContent(v) { testi.push(v); } },
        '.sc-velo__f': { style: { set width(v) { progressi.push(parseFloat(v)); } } }
    };
    const ambiente = {
        MappAIScambioCore:SC, MappAIFilesCore:FC,
        MappAIStudenteFS:{ ROOT:'Documents', async scriviRicevuto(dest, rel, base64) {
            scritti.push([rel, Buffer.from(base64, 'base64')]);
            if (scrivi) await scrivi();
        } },
        document:{ body:{ appendChild() { visibile = true; } }, createElement:() => ({
            style:{}, querySelector(k) { return elementi[k]; }, remove() { visibile = false; }
        }) },
        localStorage:{ setItem() {} }, showToast:(msg, tipo) => avvisi.push([tipo, msg]),
        async fetch(url, opts) {
            richieste.push({ url, signal:opts?.signal });
            return rispondi(richieste.length, opts?.signal);
        },
        FileReader:class {
            async readAsDataURL(b) {
                this.result = 'data:;base64,' + Buffer.from(await b.arrayBuffer()).toString('base64');
                this.onload();
            }
        },
        setTimeout(fn, ms) { timer.set(++id, { fn, ms }); return id; },
        clearTimeout(key) { timer.delete(key); },
        AbortController, Blob, TextDecoder
    };
    ambiente.window = ambiente;
    vm.runInNewContext(codice, ambiente);
    return {
        richieste, scritti, aperti, avvisi, progressi, testi, timer,
        avvia: () => ambiente.MappAIStudenteScambio.ricevi(qr, dest => aperti.push(dest)),
        annulla: () => stop(),
        scadi() {
            assert.equal(timer.size, 1);
            const attuale = [...timer.values()][0];
            assert.ok(attuale.ms > 0 && attuale.ms <= 60000);
            attuale.fn();
        },
        verificaStop(tipo, testo) {
            assert.equal(visibile, false);
            assert.equal(timer.size, 0);
            assert.deepEqual(aperti, []);
            assert.equal(avvisi.length, 1);
            assert.equal(avvisi[0][0], tipo);
            assert.match(avvisi[0][1], testo);
            assert.doesNotMatch(avvisi[0][1], /127\.0\.0\.1|abc123|TypeError/);
        }
    };
}

test('il primo file pesa il 96% e avanza durante il download, il 100% segue la scrittura', async () => {
    let flusso, conferma;
    const p = prova(i => i === 1 ? elenco() : i === 2
        ? new Response(new ReadableStream({ start(c) { flusso = c; } }))
        : new Response('fine'), () => p.scritti.length === 2 && new Promise(r => { conferma = r; }));
    const fine = p.avvia();
    await passo();
    const prima = [...p.timer.keys()][0];
    flusso.enqueue(Buffer.alloc(25, 65));
    await passo();
    assert.equal(p.progressi.at(-1), 25);
    assert.ok(!p.timer.has(prima), 'ricevere byte rinnova la scadenza');
    assert.match(p.testi.at(-1), /1\/2.*25%/);
    assert.deepEqual(p.scritti, []);
    flusso.enqueue(Buffer.alloc(71, 66));
    flusso.close();
    await passo();
    assert.ok(p.progressi.includes(96));
    assert.match(p.testi.at(-1), /Salvo.*2\/2/);
    assert.ok(Math.max(...p.progressi) < 100);
    conferma();
    await fine;
    assert.deepEqual(p.scritti, [['Allegati/Prima.pdf', Buffer.from('A'.repeat(25)+'B'.repeat(71))], ['index.yaml', Buffer.from('fine')]]);
    assert.deepEqual(p.aperti, ['Documents/1A/Scienze/Pioggia']);
    assert.equal(p.progressi.at(-1), 100);
    assert.equal(p.avvisi[0][0], 'success');
    assert.equal(p.timer.size, 0);
});

for (const fase of ['elenco', 'primo file', 'corpo']) {
    for (const annulla of [true, false]) {
        test('ricezione · ' + (annulla ? 'Annulla' : 'scadenza') + ' durante ' + fase, async () => {
            let tardiva;
            const p = prova(i => {
                if (i === 1 && fase !== 'elenco') return elenco();
                // Anche se il trasporto ignora abort, non deve poter salvare in ritardo.
                if (fase !== 'corpo') return new Promise(r => { tardiva = () => r(i === 1 ? elenco() : new Response('file')); });
                return new Response(new ReadableStream({ start(c) {
                    c.enqueue(Buffer.alloc(12));
                    tardiva = () => { if (c.desiredSize !== null) c.close(); };
                } }));
            });
            const fine = p.avvia();
            await passo();
            if (annulla) p.annulla(); else p.scadi();
            await passo();
            assert.ok(p.richieste.at(-1).signal?.aborted);
            await fine;
            p.verificaStop(annulla ? 'warning' : 'error', annulla ? /interrott/i : /rispond|attesa|fermo|inattiv/i);
            tardiva();
            await passo();
            assert.equal(p.richieste.length, fase === 'elenco' ? 1 : 2);
            assert.deepEqual(p.scritti, []);
        });
    }
}

test('annulla durante la scrittura e riprova senza aprire il progetto incompleto', async () => {
    let termina;
    const p = prova(i => i === 1 || i === 3 ? elenco() : new Response(i === 5 ? 'fine' : 'A'.repeat(96)),
        () => p.scritti.length === 1 && new Promise(r => { termina = r; }));
    const prima = p.avvia();
    await passo();
    p.annulla();
    termina();
    await prima;
    p.verificaStop('warning', /interrott/i);
    assert.equal(p.richieste.length, 2);
    await p.avvia();
    assert.equal(p.richieste.length, 5);
    assert.equal(p.aperti.length, 1);
    assert.deepEqual(p.avvisi.map(v => v[0]), ['warning', 'success']);
    assert.equal(p.timer.size, 0);
});

test('scrittura rifiutata · messaggio locale senza dare la colpa al Wi-Fi', async () => {
    const p = prova(i => i === 1 ? elenco() : new Response('A'.repeat(96)), () => { throw new Error('ENOSPC'); });
    await p.avvia();
    p.verificaStop('error', /salv|spazio/i);
    assert.equal(p.richieste.length, 2);
});

test('un salvataggio che si sblocca dopo la scadenza non avvia altri file', async () => {
    let tardiva;
    const p = prova(i => i === 1 ? elenco() : new Response('A'.repeat(96)),
        () => new Promise(r => { tardiva = r; }));
    const fine = p.avvia();
    await passo();
    assert.match(p.testi.at(-1), /Salvo/);
    p.scadi();
    await fine;
    tardiva();
    await passo();
    p.verificaStop('error', /salv|spazio/i);
    assert.equal(p.richieste.length, 2);
});

test('un elenco arrivato in ritardo non interferisce con un nuovo tentativo', async () => {
    let tardiva;
    const p = prova(i => i === 1 ? new Promise(r => { tardiva = r; }) :
        i === 2 ? elenco([{ rel:'index.yaml', size:4 }]) : new Response('fine'));
    const vecchia = p.avvia();
    await passo();
    const nuova = p.avvia();
    tardiva(elenco());
    await Promise.all([vecchia, nuova]);
    assert.equal(p.richieste[0].signal.aborted, true);
    assert.deepEqual(p.scritti, [['index.yaml', Buffer.from('fine')]]);
    assert.equal(p.aperti.length, 1);
    assert.deepEqual(p.avvisi.map(v => v[0]), ['success']);
    assert.equal(p.timer.size, 0);
});

test('un file scomparso dopo il primo non fa aprire una mappa incompleta', async () => {
    const p = prova(i => i === 1 ? elenco() : i === 2 ? new Response('A'.repeat(96)) : new Response(null, { status:404 }));
    await p.avvia();
    p.verificaStop('error', /file non disponibile/i);
    assert.equal(p.scritti.length, 1);
});

test('WebKit senza stream · blob, dimensione sconosciuta e soli file ammessi', async () => {
    const p = prova(i => i === 1 ? elenco([{ rel:'../escluso.md' }, { rel:'index.yaml' }])
        : { ok:true, blob:async () => new Blob(['abc']) });
    await p.avvia();
    assert.equal(p.richieste.length, 2);
    assert.deepEqual(p.scritti, [['index.yaml', Buffer.from('abc')]]);
    assert.equal(p.aperti.length, 1);
    assert.ok(p.progressi.every(n => Number.isFinite(n)));
    assert.equal(p.timer.size, 0);
});

test('errori del QR, elenco vuoto o illeggibile e rete assente hanno rimedi distinti', async () => {
    for (const [risposta, msg] of [
        [() => new Response(null,{ status:403 }), /scaduto/i],
        [() => elenco([]), /mappa|vault/i],
        [() => new Response('non JSON'), /elenco/i],
        [() => { throw new TypeError('fetch failed'); }, /rete|Wi-Fi/i]
    ]) {
        const p = prova(risposta);
        await p.avvia();
        p.verificaStop('error', msg);
        assert.deepEqual(p.scritti, []);
    }
});
