const {test} = require('node:test');
const assert = require('node:assert/strict');
const K = require('../public/js/studente/inquadra-parole-core.js');
const C = require('../public/js/studente/inquadra-core.js');

const pagina = C.pagina({width:900,height:1200,lines:[
    {text:'Nell’antica Roma i',box:[.1,.1,.8,.05],confidence:1},
    {text:'tributi pagano le strade.',box:[.1,.16,.8,.05],confidence:1},
    {text:'Un altro testo.',box:[.1,.31,.8,.05],confidence:1}
]});
const [r1,r2] = pagina.blocchi[0].righe;
const fonte = K.selezione(pagina, 0, r2.parole[0], r1.parole.at(-1));

test('Due estremi anche in ordine inverso producono una fonte su più righe. Il colore rispetta la geometria', () => {
    assert.equal(fonte.testo,'i tributi');
    assert.deepEqual(K.contesto(pagina,fonte),['Nell’antica Roma ', 'i tributi', ' pagano le strade.']);
    assert.ok(K.contesto(pagina,fonte,8)[0].startsWith('…'));
    assert.deepEqual(K.contesto(null,fonte),['','i tributi','']);
    assert.equal(fonte.pagina,0);
    const tratti = K.tratti(pagina,fonte);
    assert.equal(tratti.length,2);
    assert.deepEqual(tratti.map(v=>v.parole.map(p=>p.testo)), [['i'],['tributi']]);
    assert.equal(tratti[0].box[0],r1.parole.at(-1).box[0]);
    assert.ok(tratti[1].box[2] < .32);
    const fino = K.selezione(pagina,1,r2.parole.at(-1),pagina.blocchi[1].righe[0].parole[1]);
    assert.equal(fino.testo,'strade. Un altro');
    assert.equal(K.tratti(pagina, fino).length,2);
});

test('Il titolo corretto non altera la fonte. Cambiare area aggiorna i rimandi e rende filtrabile la parola', () => {
    const vuoto = K.nuovo();
    const a = K.area(vuoto,{nome:'Economia',colore:'verde'});
    const id = a.aree[0].id;
    const b = K.aggiungi(a,{titolo:'Tributi',fonte});
    const v = b.voci[0];
    assert.equal(K.filtra(b,'').length,1);
    const c = K.modifica(b,v.id,{area:id});
    assert.equal(K.filtra(c,id)[0].fonti[0].testo,'i tributi');
    const d = K.area(c,{id,nome:'Finanze',colore:'giallo'});
    assert.equal(K.tema(d,d.voci[0].area).colore,'giallo');
    assert.equal(K.tema(c,id).colore,'verde');
    assert.equal(v.area,'');
    assert.deepEqual(vuoto,K.nuovo());
    assert.throws(()=>K.area(a,{nome:' ECONOMIA ',colore:'rosa'}),{code:'NOME_USATO'});
    assert.throws(()=>K.area(a,{nome:'Politica',colore:'verde'}),{code:'COLORE_USATO'});
    assert.throws(()=>K.modifica(b,v.id,{area:'sconosciuta'}),{code:'AREA'});
});

test('Ritrovare una parola aggiunge un rimando una sola volta oppure crea una voce omonima indipendente', () => {
    const a = K.aggiungi(K.nuovo(),{titolo:'Tributi',fonte});
    const id = a.voci[0].id, altra = {...fonte,pagina:2};
    assert.throws(()=>K.aggiungi(a,{titolo:'tributi',fonte:altra}),{code:'OMONIMO'});
    const b = K.aggiungi(a,{titolo:'tributi',fonte:altra,unisci:id});
    const c = K.aggiungi(b,{titolo:'Tributi',fonte:altra,unisci:id});
    assert.deepEqual(c.voci[0].fonti.map(f=>f.pagina),[0,2]);
    assert.ok(K.usata(c,0) && K.usata(c,2) && !K.usata(c,1));
    const d = K.aggiungi(b,{titolo:'Tributi',fonte:altra,distinta:true});
    assert.equal(d.voci.length,2);
    assert.notEqual(d.voci[0].id,d.voci[1].id);
});

test('La legenda ha colori e simboli distinti, con testo scuro leggibile su ogni fondo', () => {
    function luce(hex) {
        const valori = hex.slice(1).match(/../g).map(c=> parseInt(c,16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
        return valori[0]*.2126+valori[1]*.7152+valori[2]*.0722;
    }
    assert.equal(new Set(K.colori.map(c=>c.icona)).size,K.colori.length);
    assert.equal(new Set(K.colori.map(c=>c.hex)).size,K.colori.length);
    for (const c of K.colori) assert.ok((luce(c.hex)+.05)/(luce('#202835')+.05)>=4.5,c.id);
});
