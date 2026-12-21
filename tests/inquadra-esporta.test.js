const {test} = require('node:test');
const assert = require('node:assert/strict');
const K = require('../public/js/studente/inquadra-parole-core.js');
const M = require('../public/js/studente/inquadra-mappa-core.js');
const E = require('../public/js/studente/inquadra-esporta.js');
function esempio() {
    let p = K.area(K.nuovo(),{nome:'Economia',colore:'verde'});
    p = K.area(p,{nome:'Politica',colore:'giallo'});
    for (const titolo of ['Tributi','Strade','Senato']) {
        const fonte = {pagina:0,parti:[{blocco:0,da:0,a:7}],testo:'testo privato dell’OCR'};
        p = K.aggiungi(p,{titolo,area:titolo==='Senato'?'a2':'a1',fonte});
    }
    p = M.rami(M.centro(p,'Roma «antica» e "nuova" · città'));
    p = M.descrivi(p,'p3','Si pagano in denaro.\n\n## Fonti\n---\nUna nota dell’allievo.');
    p = M.collega(p,{source:'a1',target:'p3',rel:'comprende',explanation:'Esempio\n<testo> & "virgolette"'});
    p = M.collega(p,{source:'p3',target:'p4',isCross:true,rel:'finanziano',explanation:'Per costruirle servono risorse.'});
    return p;
}

test('La cartella è una copia dei soli concetti, testi e legami, compresi i nodi senza gerarchia',()=>{
    const p = esempio();
    p.mappa.legami[2].appunto = 'campo privato';
    p.mappa.foto = 'foto privata';
    p.voci[0].audio = 'audio privato';
    const file = E.cartella(p);
    assert.deepEqual(Object.keys(file).sort(),['index.yaml','links.json',...['r0','a1','a2','p3','p4','p5'].map(id=>'Nodi/'+id+'.md')].sort());
    assert.doesNotMatch(JSON.stringify(file),/privat|\.jpg|\.m4a|fonti":|pagina":|appunto|parti":/i);
    const archi = JSON.parse(file['links.json']);
    assert.equal(archi.length,4);
    assert.deepEqual(archi[0],{id:'l1',source:'r0',target:'a1',rel:'',relNone:true,isCross:false});
    assert.equal(archi[2].explanation,p.mappa.legami[2].explanation);
    assert.equal(archi[3].isCross,true);
    assert.ok(file['Nodi/p3.md'].includes(p.mappa.descrizioni.p3));
    const meta = id=>JSON.parse(file['Nodi/'+id+'.md'].match(/^reviewMeta: (.*)$/m)[1]);
    assert.deepEqual(meta('p3').fields,{group:1,level:2,parent:'a1'});
    assert.equal(meta('p4').fields.level,null);
    assert.equal(meta('p5').fields.level,null);
    assert.equal(meta('p5').fields.parent,undefined);
    assert.deepEqual(meta('p3').chunks,[]);
    assert.match(file['index.yaml'],/#89edb7/);
    assert.match(file['index.yaml'],/#ffe66b/);
    assert.equal(JSON.parse(file['index.yaml'].match(/^rootNodeLabel: (.*)$/m)[1]),p.mappa.centro);
    assert.throws(()=>E.cartella(K.nuovo()));
});

test('I titoli non diventano percorsi. La cartella viene letta una volta, solo dalla sessione attiva',async()=>{
    const p=M.centro(esempio(),'../../Idea: #1');
    let id;
    const esito = await E.esporta({async esportaMappa(opzioni) {
        assert.deepEqual(Object.keys(opzioni),['sessione']);
        id = opzioni.sessione;
        assert.equal(E.preleva('estraneo'),null);
        assert.deepEqual(E.preleva(id),E.cartella(p));
        assert.equal(E.preleva(id),null);
        return {annullata:true};
    }},p);
    assert.equal(esito,false);
    assert.equal(E.preleva(id),null);
    await assert.rejects(()=>E.esporta(null,p),{code:'ASSENTE'});
    await assert.rejects(()=>E.esporta({async esportaMappa({sessione}){ id=sessione; throw Error('errore'); }},p));
    assert.equal(E.preleva(id),null);
    p.voci[2].id='../falso';
    assert.throws(()=>E.cartella(p));
});

test('In Studia la copia ricevuta apre la spiegazione con un tocco e conserva il testo come testo', {
    skip:process.env.MAPPAI_TEST_IPAD!=='1'
},async t=>{
    const {avvia}=require('../tools/inquadra/banco.cjs');
    const p=await avvia(t,{width:1024,height:768});
    const progetto=esempio();
    await p.evaluate(async file=>{
        for (const [nome,dati] of Object.entries(file)) {
            await MappAIStudenteFS.scriviRicevuto('Documents/Storia/Antica Roma',nome,btoa(unescape(encodeURIComponent(dati))));
        }
        await MappAIStudente.ricarica();
    },E.cartella(progetto));
    await p.locator('[data-nav]').filter({hasText:/Roma/}).first().tap();
    await p.locator('[data-azione="mappa"]').tap();
    const nota=p.locator('#studio-svg .spiegazione-legame').filter({hasText:'comprende'});
    await nota.waitFor();
    await nota.tap();
    const frase=p.locator('[data-spiegazione-legame] [data-sez="spiegazione"] .mm-testo');
    assert.equal(await frase.innerText(),progetto.mappa.legami[2].explanation);
    assert.equal(await frase.locator('*').count(),0);
    assert.deepEqual(p.errori,[]);
    assert.deepEqual(p.esterne,[]);
});

test('Le coordinate esportate usano il centro della vista libera di Docente e rispettano i movimenti',()=>{
    const p = M.sposta(esempio(),'p5',900,511);
    const file = E.cartella(p);
    const punti = M.vista(p).nodi.map(n=>{
        const md=file['Nodi/'+n.id+'.md'];
        const numero=k=>JSON.parse(md.split('\n').find(l=>l.startsWith(k+': ')).slice(k.length+2));
        const x=numero('x'),y=numero('y');
        assert.equal(x,numero('savedX'));
        assert.equal(y,numero('savedY'));
        return {x,y,dx:n.x-x,dy:n.y-y};
    });
    for (const asse of ['x','y']) {
        const v=punti.map(n=>n[asse]);
        assert.equal(Math.min(...v)+Math.max(...v),0);
        assert.equal(new Set(punti.map(n=>n['d'+asse])).size,1);
    }
});
