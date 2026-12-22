const { test } = require('node:test');
const assert = require('node:assert/strict');
const A = require('../public/js/studente/inquadra-archivio.js');
const conChrome = {skip: process.env.MAPPAI_TEST_IPAD !== '1'};
const { avvia } = require('../tools/inquadra/banco.cjs');

test('I nomi locali sono univoci anche dopo il ripristino, indipendenti da maiuscole e accenti composti', () => {
    const nomi = [{id:'a', titolo:'Città'}, {id:'b', titolo:'Città (2)'}, {id:'c', titolo:'Città (3)', cestino:true}];
    assert.equal(A.libero(nomi, ' Citta\u0300  '), 'Città (3)');
    assert.equal(A.libero(nomi, 'CITTÀ', 'a'), 'CITTÀ');
    assert.throws(() => A.libero([], '   '), {code:'NOME'});
});

test('Nessun accesso all’archivio per un documento in verifica o senza azione di salvataggio', async () => {
    let accessi = 0;
    const db = A.crea(() => { accessi++; throw Error('non disponibile'); });
    assert.equal(accessi, 0);
    await assert.rejects(db.salva({verifica:true}), {code:'VERIFICA'});
    assert.equal(accessi, 0);
    await assert.rejects(db.lista(), {code:'INDISPONIBILE'});
});

test('L’archivio riapre il JPEG, i dati OCR e il punto corretto dopo il salvataggio', conChrome, async t => {
    const p = await avvia(t);
    const salvato = await p.evaluate(async () => {
        const db = MappAIInquadraArchivio.crea();
        const dati = {width:1200,height:1600,lines:[{text:'Città',confidence:1,box:[0,0,.4,.1]}]};
        const foglio = {dati,foto:new Blob([new Uint8Array([255,216,255,217])],{type:'image/jpeg'})};
        const op = {titolo:'Prova',lingua:'it',pagine:[{...foglio,originale:new Blob(['base'],{type:'image/jpeg'})},foglio],punto:{indice:0}};
        const a = await db.salva(op);
        const b = await db.salva(op);
        await db.segno(a, {indice:1,blocco:0,da:2});
        await db.rinomina(b, 'Test');
        const elenco = await db.lista();
        return {a, b, soloTitoli:elenco.every(v => !v.pagine && !v.foto),n:elenco.length};
    });
    assert.equal(salvato.n, 2);
    assert.equal(salvato.b.titolo, 'Prova (2)');
    assert.equal(salvato.soloTitoli, true);
    await p.reload();
    const dati = await p.evaluate(async ({a}) => {
        const db = MappAIInquadraArchivio.crea();
        const {scheda,pagine} = await db.apri(a.id);
        await db.sposta(scheda,true);
        const viste = (await db.lista()).map(v => v.titolo);
        const cestino = await db.lista(true);
        const r = await db.sposta(cestino[0],false);
        return {base:await pagine[0].originale.text(),singola:!pagine[1].originale,punto:scheda.punto, testo:pagine[1].dati.lines[0].text, bytes:[...new Uint8Array(await pagine[0].foto.arrayBuffer())],
            viste,cestino:cestino.length,id:r.id, traccia:JSON.stringify(localStorage).includes('Città')};
    },salvato);
    assert.deepEqual(dati,{base:"base",singola:true,punto:{indice:1,blocco:0,da:2},testo:'Città',bytes:[255,216,255,217],viste:['Test'],cestino:1,id:salvato.a.id,traccia:false});
    assert.deepEqual(p.esterne, []);
});

test('Poco spazio o una vecchia scheda non lasciano né titoli vuoti né modifiche parziali', conChrome, async t => {
    const p = await avvia(t);
    const r = await p.evaluate(async () => {
        const db = MappAIInquadraArchivio.crea();
        const dati = {width:10,height:10,lines:[]};
        const pagina = {dati,foto:new Blob(['jpeg'],{type:'image/jpeg'})};
        const scheda = await db.salva({titolo:'Prima',lingua:'it',pagine:[pagina]});
        const dopo = await db.rinomina(scheda, 'Dopo');
        let conflitto, quota;
        try { await db.sposta(scheda, true); } catch (e) { conflitto = e.code; }
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (...args) {
            if (this.name === 'indice') throw new DOMException('Memoria esaurita','QuotaExceededError');
            return put.apply(this,args);
        };
        try {
            await db.salva({scheda:dopo,titolo:'Modificata',lingua:'it',pagine:[pagina,pagina]});
        } catch (e) { quota = e.code; }
        finally { IDBObjectStore.prototype.put = put; }
        const riaperto = await db.apri(dopo.id);
        return {conflitto,quota,titolo:riaperto.scheda.titolo,n:riaperto.pagine.length};
    });
    assert.deepEqual(r,{conflitto:'CAMBIATA',quota:'SPAZIO',titolo:'Dopo',n:1});
});
