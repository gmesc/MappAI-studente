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

function nuova(...lines) { return C.pagina({impaginazione:2,width:1200,height:1600,lines}); }
const paragrafi = p => p.blocchi.map(b=>b.testo);
const pagine = [
    riga('Fiumi e monti',.01,.1,.8,1,.052),
    riga('I fiumi nascono',.09,.065,.31,1,.022),
    riga('dalle sorgenti.',.13,.068,.3,1,.022),
    riga('La foce è nel mare.',.17,.066,.29,1,.022),
    riga('Le montagne sono',.11,.443,.45,1,.022),
    riga('alte.',.15,.444,.09,1,.022),
    riga('Seconda parte',.25,.06,.87,1,.041),
    riga('La neve',.324,.06,.24,1,.028),
    riga('è bianca.',.366,.06,.25,1,.028),
    riga('In estate i ghiacciai',.31,.64,.33,1,.028),
    riga('si sciolgono.',.352,.64,.22,1,.028)
];
test('Nuove acquisizioni. Colonne sfalsate e disuguali prima e dopo un titolo, anche se Vision inverte le righe',()=>{
    const atteso=['Fiumi e monti','I fiumi nascono dalle sorgenti. La foce è nel mare.',
        'Le montagne sono alte.','Seconda parte','La neve è bianca.','In estate i ghiacciai si sciolgono.'];
    assert.deepEqual(paragrafi(nuova(...pagine)),atteso);
    assert.deepEqual(paragrafi(nuova(...pagine.slice().reverse())),atteso);
    const p=nuova(...pagine);
    assert.equal(C.alTocco(p,.68,.32).id,5);
    assert.equal(C.punto(p,C.frasi(p)[3],4).parola.testo,'montagne');
    assert.equal(C.frasi(p).map(f=>f.testo).join(' '),atteso.join(' '));
});

test('Le vecchie pagine riaprono con gli indici, la fonte e la parola della mappa precedenti',()=>{
    const K = require('../public/js/studente/inquadra-parole-core.js');
    const M = require('../public/js/studente/inquadra-mappa-core.js');
    const p=foglio(...pagine);
    const v=C.parolaAlTocco(p,.47,.115);
    const fonte=K.selezione(p,0,v);
    const progetto=M.centro(K.aggiungi(K.nuovo(),{titolo:'Rilievi',fonte}),'Geografia');
    const prima=JSON.parse(JSON.stringify({progetto,dati:{width:1200,height:1600,lines:pagine}}));
    const aperta=C.pagina(prima.dati),rimando=prima.progetto.voci[0].fonti[0];
    assert.deepEqual(aperta,p);
    assert.equal(rimando.parti[0].blocco,2);
    assert.equal(aperta.blocchi[2].testo,'Le montagne sono');
    assert.equal(K.tratti(aperta,rimando)[0].parole[0].testo,'Le');
    assert.equal(M.trova(prima.progetto,'p1').label,'Rilievi');
    assert.equal(M.vista(prima.progetto).nodi.length,2);
});

test('Le righe si riuniscono senza appiattire titolo, rientri e consegne numerate. Le misure non diventano consegne',()=>{
    const p=nuova(riga('Una città sul lago',.05,.1,.65,.9,.045),
        riga('Tra due montagne',.11,.1,.4),riga('sorge',.108,.514,.11),
        riga('una città di',.178,.1,.6),riga('2 milioni di abitanti.',.238,.1,.4),
        riga('Ogni mattina',.29,.15,.34),riga('si apre il mercato.',.34,.1,.59),
        riga('1.',.393,.1,.03),riga('Osserva la città.',.394,.15,.41),
        riga('• Elenca le piazze.',.44),riga('• Trova il porto.',.49));
    assert.deepEqual(paragrafi(p),['Una città sul lago','Tra due montagne sorge una città di 2 milioni di abitanti.',
        'Ogni mattina si apre il mercato.','1. Osserva la città.','• Elenca le piazze.','• Trova il porto.']);
    assert.equal(C.parolaAlTocco(p,.57,.118).testo,'sorge');
    assert.equal(C.punto(p,C.frasi(p)[1],18).parola.testo,'sorge');
});

test('Una sillabazione a fine riga diventa una sola parola ancorata a entrambi i tratti',()=>{
    const K = require('../public/js/studente/inquadra-parole-core.js');
    const p=nuova(riga('La fotosin-',.08,.1,.76), riga('tesi usa luce.',.13,.1,.74),
        riga('Si chiama anche foto\u00AD',.24),riga('sintesi.',.29),
        riga('Una linea est-ovest.',.39),riga('2010-',.52),riga('2015.',.57),
        riga('Roma-',.69),riga('Milano',.74));
    assert.deepEqual(paragrafi(p),['La fotosintesi usa luce.','Si chiama anche fotosintesi.','Una linea est-ovest.','2010- 2015.','Roma- Milano']);
    const a=C.parolaAlTocco(p,.56,.1),b=C.parolaAlTocco(p,.16,.14);
    assert.equal(a.testo,'fotosintesi');
    assert.equal(b.testo,a.testo);
    assert.equal(C.punto(p,C.frasi(p)[0],12).parola,b);
    assert.equal(a.da,b.da);
    assert.equal(a.a,b.a);
    const fonte=K.selezione(p,0,b);
    assert.equal(fonte.testo,'fotosintesi');
    assert.equal(K.tratti(p,fonte).length,2);
    assert.equal(C.punto(p,C.frasi(p)[0],15).parola.testo,'usa');
});

test('Una riga PDF che attraversa il vuoto fra due colonne si divide dalle coordinate reali delle parole',()=>{
    const dati=(a,b,y)=>({...riga(a+' '+b,y,.06,.86),words:[
        {start:0,length:a.length,box:[.06,y,.31,.035]},
        {start:a.length+1,length:b.length,box:[.59,y,.33,.035]}
    ]});
    const p=nuova(dati('Alberi','Monti',.12),dati('verdi.','alti.',.17));
    assert.deepEqual(paragrafi(p),['Alberi verdi.','Monti alti.']);
    assert.equal(C.parolaAlTocco(p,.5,.13),null);
    assert.equal(C.parolaAlTocco(p,.7,.13).stima,false);
    assert.equal(C.parolaAlTocco(p,.7,.13).da,0);
});

test('Una continuazione minuscola non si stacca se Vision dà un’altezza maggiore alla seconda riga',()=>{
    const p=nuova(riga('Il consiglio comunale decide le imposte',.426,.089,.655,.99,.028),
        riga('e sceglie i servizi per i cittadini.',.462,.083,.528,.99,.037),
        riga('Con queste entrate la città apre',.552,.093,.524,.98,.031),
        riga('una biblioteca per tutti.',.594,.093,.380,.98,.029));
    assert.deepEqual(paragrafi(p),['Il consiglio comunale decide le imposte e sceglie i servizi per i cittadini.',
        'Con queste entrate la città apre una biblioteca per tutti.']);
});

test('Tre colonne con parole isolate, più righe sillabate e ritorno agli indici originali della foto',()=>{
    const p=nuova(riga('Gli alberi',.1,.03,.24),riga('sono verdi.',.15,.03,.25),
        riga('Gli insetti',.103,.36,.26),riga('sono piccoli.',.153,.36,.24),
        riga('Sono utili',.1,.68,.24),riga('i funghi.',.15,.68,.21));
    assert.deepEqual(paragrafi(p),['Gli alberi sono verdi.','Gli insetti sono piccoli.','Sono utili i funghi.']);
    const q=nuova(riga('La classi-',.1),riga('fica-',.15),riga('zione in gruppi.',.2));
    assert.equal(q.blocchi[0].testo,'La classificazione in gruppi.');
    const fonte=require('../public/js/studente/inquadra-parole-core.js').selezione(q,0,C.parolaAlTocco(q,.62,.12));
    assert.equal(fonte.testo,'classificazione');
    assert.equal(require('../public/js/studente/inquadra-parole-core.js').tratti(q,fonte).length,3);
});

test('La confidenza resta della riga originale anche se contiene più colonne',()=>{
    const p=nuova({...riga('Sole Luna',.1,.12,.75,.34),words:[
        {start:0,length:4,box:[.12,.1,.14,.035]},{start:5,length:4,box:[.61,.1,.26,.035]}]});
    assert.equal(p.dubbi,1);
    assert.ok(p.blocchi.every(b=>b.righe.every(r=>r.incerta)));
});
