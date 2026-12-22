const {test} = require('node:test');
const assert = require('node:assert/strict');
const K = require('../public/js/studente/inquadra-parole-core.js');
const M = require('../public/js/studente/inquadra-mappa-core.js');

function roma() {
    let p = K.area(K.nuovo(),{nome:'Economia',colore:'verde'});
    p = K.area(p,{nome:'Politica',colore:'giallo'});
    for (const titolo of ['Tributi','Strade','Senato']) {
        const fonte = {pagina:0,parti:[{blocco:0,da:0,a:7}],testo:'Riservato alla fonte'};
        p = K.aggiungi(p,{titolo,area:titolo==='Senato' ? 'a2' : 'a1',fonte});
    }
    return M.centro(p,'Roma antica');
}
function collega(p,source,target,rel = '',extra = {}) { return M.collega(p,{source,target,rel,...extra}); }
function nodo(p,id) { return M.vista(p).nodi.find(n=>n.id===id); }

test('L’assistente usa la legenda. La posizione vicina non inventa archi o livelli. Un cambio di tema riposiziona la parola libera',()=>{
    const p = roma();
    assert.equal(p.mappa.legami.length, 0);
    assert.equal(nodo(p,'r0').level, 0);
    assert.equal(nodo(p,'p3').level,null);
    const distanza = (p,x,y) => Math.abs(nodo(p,x).x - nodo(p,y).x);
    assert.ok(distanza(p,'a1','p3') < distanza(p,'a2','p3'));
    const q = K.modifica(p,'p3',{area:'a2'});
    assert.ok(distanza(q,'a1','p3') > distanza(q,'a2','p3'));
    const r = M.sposta(q,'p3',570,240);
    assert.equal(nodo(r,'p3').x,570);
    assert.equal(nodo(r,'p3').y,240);
    assert.equal(r.mappa.legami.length,0);
    assert.throws(()=>M.sposta(r,'p3',NaN,30),{code:'POSIZIONE'});
});

test('Un cambio di genitore richiede conferma, ricalcola tutto il ramo e conserva il colore scelto per la parola',()=>{
    let p = M.rami(roma());
    assert.equal(p.mappa.legami.length,2);
    p = collega(p,'a1','p3','comprende');
    p = collega(p,'p3','p4','finanziano',{explanation:'Una parte delle entrate paga le strade.'});
    assert.equal(nodo(p,'p4').level,3);
    const prima = nodo(p,'p4').group;
    assert.throws(()=>collega(p,'r0','p3'),{code:'GENITORE'});
    const q = collega(p,'r0','p3','riscuote',{sostituisci:true});
    assert.equal(nodo(q,'p3').level,1);
    assert.equal(nodo(q,'p4').level,2);
    assert.notEqual(nodo(q,'p4').group,prima);
    assert.equal(nodo(q,'p4').group,nodo(q,'p3').group);
    assert.equal(nodo(q,'p3').area,'a1');
    assert.equal(q.mappa.legami.find(l=>l.target==='p4').explanation,'Una parte delle entrate paga le strade.');
    assert.equal(nodo(p,'p4').level,3);
    const r = M.stacca(q,q.mappa.legami.find(l=>l.target==='p3').id);
    assert.equal(nodo(r,'p3').level,null);
    assert.equal(nodo(r,'p4').level,null);
});

test('I cicli sono ammessi fra legami liberi e rifiutati nella gerarchia. Si può spiegare anche il legame trasversale',()=>{
    let p = collega(M.rami(roma()),'a1','p3');
    p = collega(p,'p3','p4');
    assert.throws(()=>collega(p,'p4','a1','',{sostituisci:true}),{code:'CICLO'});
    assert.throws(()=>collega(p,'a1','r0'),{code:'RADICE'});
    assert.throws(()=>collega(p,'p3','p3'),{code:'STESSO'});
    assert.throws(()=>collega(p,'p3','p8'),{code:'NODO'});
    const q = collega(p,'p4','a1','aiutano',{isCross:true,explanation:'Le strade agevolano il commercio.'});
    assert.equal(nodo(q,'p4').level,3);
    const l = q.mappa.legami.at(-1);
    assert.equal(M.frase(q,l),'Strade aiutano Economia');
    const r = M.collega(q,{...l,rel:'favoriscono'});
    assert.equal(r.mappa.legami.length,q.mappa.legami.length);
    assert.equal(r.mappa.legami.at(-1).explanation,l.explanation);
    assert.equal(l.rel,'aiutano');
    assert.throws(()=>M.collega(r,{...l,id:'falso'}),{code:'LEGAME'});
});

test('Riordina alterna la direzione dei rami, conserva i legami e libera solo le posizioni manuali',()=>{
    const p = collega(M.rami(roma()),'a1','p3','comprende');
    const q = M.sposta(p,'p3',705,615);
    const r = M.riordina(q);
    assert.ok(nodo(r,'r0').x < nodo(r,'a1').x && nodo(r,'a1').x < nodo(r,'p3').x);
    assert.equal(nodo(r,'a1').x,nodo(r,'a2').x);
    assert.notEqual(nodo(r,'a1').y,nodo(r,'a2').y);
    assert.equal(nodo(r,'p4').level,null);
    assert.deepEqual(r.mappa.legami,p.mappa.legami);
    assert.deepEqual(M.vista(JSON.parse(JSON.stringify(r))),M.vista(r));
    assert.deepEqual(M.vista(M.riordina(r)),M.vista(p));
    assert.equal(nodo(q,'p3').x,705);
    const a = nodo(r,'a1');
    const muovi = M.sposta(r,'a1',a.x-42,a.y+32);
    assert.equal(nodo(muovi,'p4').x,nodo(r,'p4').x-42);
    assert.equal(nodo(muovi,'p4').y,nodo(r,'p4').y+32);
    const insieme = M.vista(M.sposta(r,'a2',a.x,a.y)).nodi;
    for (const n of insieme) for (const altro of insieme) {
        if (n !== altro) assert.ok(Math.abs(n.x-altro.x)>=M.CARD.w || Math.abs(n.y-altro.y)>=M.CARD.h);
    }
});

test('Il limite di livello segue i rami spostati e lascia disponibili le parole libere e i legami visibili',()=>{
    let p = collega(M.rami(roma()),'a1','p3');
    p = collega(p,'p3','p4','finanziano');
    p = collega(p,'p4','a2','utili a',{isCross:true});
    p = collega(p,'p5','a1','decide',{isCross:true});
    for (const progetto of [p,M.riordina(p)]) {
        const intero = M.vista(progetto);
        assert.equal(intero.livelli,3);
        const soloCentro = M.vista(progetto,0);
        assert.deepEqual(soloCentro.nodi.map(n=>n.id),['r0','p5']);
        assert.equal(soloCentro.legami.length,0);
        const v = M.vista(progetto,1);
        assert.deepEqual(v.nodi.map(n=>n.id),['r0','a1','a2','p5']);
        assert.deepEqual(v.legami.map(l=>l.rel),['','','decide']);
        assert.equal(v.livelli,3);
        assert.equal(M.vista(progetto,2).legami.length,4);
        assert.deepEqual(M.vista(progetto),intero);
        const q = collega(progetto,'r0','p3','riscuote',{sostituisci:true});
        const dopo = M.vista(q,2);
        assert.equal(dopo.livelli,2);
        assert.equal(dopo.nodi.length,6);
        assert.equal(dopo.legami.length,6);
        assert.deepEqual(dopo,M.vista(q));
    }
});

test('La revisione distingue parole libere e legami da chiarire senza produrre risposte',()=>{
    const p = M.descrivi(M.rami(roma()),'p3','Imposte raccolte in denaro.');
    const q = collega(p,'a1','p3','include');
    const prova = M.rivedi(q);
    assert.deepEqual(prova.libere.sort(),['p4','p5']);
    assert.equal(prova.senzaParole.length,2);
    assert.equal(prova.senzaSpiegazione.length,3);
    assert.equal(nodo(q,'p3').desc,'Imposte raccolte in denaro.');
    assert.equal(M.centro(q,'Roma').mappa.legami.length,3);
    assert.equal(nodo(JSON.parse(JSON.stringify(q)),'p3').desc,nodo(q,'p3').desc);
});

test('Un raggruppamento visivo non crea cicli quando la parola diventa genitore della propria area',()=>{
    const p = collega(roma(),'p3','a1');
    const v = M.vista(p);
    assert.equal(v.nodi.length,6);
    assert.equal(new Set(v.nodi.map(n=>n.x+','+n.y)).size,6);
    assert.ok(v.nodi.every(n=>Number.isFinite(n.x)&&Number.isFinite(n.y)));
});

test('Se avvicino un’area al bordo le parole libere la seguono senza impedire il tocco degli altri nodi',()=>{
    const p = roma();
    const prima = nodo(p,'a1');
    const traslata = M.sposta(p,'a1',prima.x + 100,prima.y + 40);
    const parola = nodo(traslata,'p3');
    assert.equal(parola.x, nodo(p,'p3').x + 100);
    assert.equal(parola.y, nodo(p,'p3').y + 40);
    assert.equal(parola.level,null);
    const q = M.sposta(p,'a1',nodo(p,'a2').x,nodo(p,'a2').y);
    const nodi = M.vista(q).nodi;
    for (const n of nodi) for (const altro of nodi) {
        if (n === altro) continue;
        assert.ok(Math.abs(n.x-altro.x)>=M.CARD.w || Math.abs(n.y-altro.y)>=M.CARD.h);
        assert.ok(n.x>=M.CARD.w/2 && n.y>=M.CARD.h/2);
    }
    assert.equal(q.mappa.legami.length,0);
});

test('Togliere una parola elimina solo quel nodo e i legami diretti. Nessun rimando o testo riappare nella copia',()=>{
    const E=require('../public/js/studente/inquadra-esporta.js');
    let p = collega(M.rami(roma()),'a1','p3','comprende');
    p = collega(p,'p3','p4','finanziano',{explanation:'Motivazione da togliere'});
    p = collega(p,'p5','p3','decide',{isCross:true});
    p = collega(p,'p4','p5','legame che resta',{isCross:true});
    p = M.sposta(M.descrivi(p,'p3','Contenuto da togliere'),'p3',420,420);
    const q = M.togliParola(p,'p3');
    assert.deepEqual(q.voci.map(v=>v.id),['p4','p5']);
    assert.equal(nodo(q,'p4').level,null);
    assert.equal(q.mappa.legami.length,3);
    assert.equal(q.mappa.legami.at(-1).rel,'legame che resta');
    assert.equal(q.mappa.posizioni.p3,undefined);
    assert.equal(q.mappa.descrizioni.p3,undefined);
    assert.doesNotMatch(JSON.stringify(E.cartella(q)),/p3|Tributi|da togliere/);
    assert.equal(nodo(p,'p4').level,3);
    assert.equal(p.mappa.legami.length,6);
    assert.throws(()=>M.togliParola(p,'a1'),{code:'PAROLA'});
    assert.throws(()=>M.togliParola(q,'p3'),{code:'PAROLA'});
    const {mappa,...soleParole}=p;
    const r=M.togliParola(soleParole,'p3');
    assert.equal(r.mappa,undefined);
    assert.equal(r.sequenza,p.sequenza);
    assert.equal(K.aggiungi(r,{titolo:'Tributi',fonte:p.voci[0].fonti[0]}).voci.at(-1).id,'p6');
});

test('Collegamenti automatici rispettano i genitori manuali e i rami staccati. Solo una nuova area ottiene il suo legame',()=>{
    const p=collega(roma(),'p3','a1','comprende');
    const q=M.rami(p);
    assert.equal(q.mappa.legami.length,2);
    assert.equal(q.mappa.legami[0].source,'p3');
    const deciso=M.stacca(q,q.mappa.legami[1].id);
    const ritocco=K.area(deciso,{...deciso.aree[1],nome:'Storia'});
    assert.equal(M.rami(ritocco,deciso).mappa.legami.length,1);
    const nuova=K.area(ritocco,{nome:'Ambiente',colore:'azzurro'});
    const dopo=M.rami(nuova,ritocco);
    assert.deepEqual(dopo.mappa.legami.map(l=>[l.source,l.target]),[['p3','a1'],['r0',nuova.aree.at(-1).id]]);
    assert.equal(M.rami(dopo,dopo),dopo);
    assert.equal(M.rami(roma(),K.nuovo()).mappa.legami.length,2);
    assert.deepEqual(M.rami(K.nuovo()),K.nuovo());
});
