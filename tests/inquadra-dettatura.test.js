const { test } = require('node:test');
const assert = require('node:assert/strict');
const D = require('../public/js/studente/inquadra-dettatura.js');

function finto() {
    const stato = {comandi:[]};
    return Object.assign(stato, {
        detta(parametri) {
            stato.comandi.push(parametri);
            return new Promise((ok,ko)=>{ stato.concludi=ok; stato.errore=ko; });
        },
        fineDettatura(parametri) {
            stato.chiusure = (stato.chiusure || 0) + 1;
            stato.fine = parametri;
            if (parametri.annulla) stato.concludi({annullata:true});
        }
    });
}

test('La dettatura non manda contenuto al plugin. Solo la richiesta attiva aggiorna il campo e restituisce il dettato', async () => {
    const plugin = finto(), mostrate = [];
    const esito = D.avvia(plugin,'it',testo=>mostrate.push(testo));
    const {sessione} = plugin.comandi[0];
    assert.deepEqual(Object.keys(plugin.comandi[0]).sort(),['lingua','sessione']);
    assert.equal(D.ricevi('sbagliata','ignora'),false);
    assert.equal(D.ricevi(sessione,'Il vento',1),true);
    assert.equal(D.ricevi(sessione,'Il vento porta i semi.',3),true);
    assert.equal(D.ricevi(sessione,'Il vento porta',2),false);
    await assert.rejects(D.avvia(plugin,'it',()=>{}),{code:'OCCUPATA'});
    D.fine();
    assert.deepEqual(plugin.fine,{sessione,annulla:false});
    plugin.concludi({annullata:false});
    assert.equal(await esito,'Il vento porta i semi.');
    assert.deepEqual(mostrate,['Il vento','Il vento porta i semi.']);
    assert.equal(D.ricevi(sessione,'Dopo',4),false);
});

test('Fine invia un solo comando e il risultato finale arriva anche senza l’ultima anteprima', async () => {
    const plugin = finto(), mostrate = [];
    const esito = D.avvia(plugin,'it',testo=>mostrate.push(testo));
    D.ricevi(plugin.comandi[0].sessione,'I semi',1);
    D.fine();
    D.fine();
    plugin.concludi({annullata:false, testo:'I semi crescono.'});
    assert.equal(await esito,'I semi crescono.');
    assert.equal(plugin.chiusure,1);
    assert.deepEqual(mostrate,['I semi']);
});

test('Se annullo o il riconoscimento locale è assente non resta alcuna trascrizione', async () => {
    const plugin = finto();
    const r = D.avvia(plugin,'it',()=>{});
    const id = plugin.comandi[0].sessione;
    D.ricevi(id,'Scarto',1);
    D.annulla();
    assert.equal(await r,'');
    assert.equal(plugin.fine.annulla,true);
    assert.equal(D.ricevi(id,'Ignora',2),false);
    await assert.rejects(D.avvia(null,'de',()=>{}),{code:'NON_LOCALE'});
    const t = D.avvia(plugin,'it',()=>{});
    plugin.errore(Object.assign(Error(),{code:'MICROFONO'}));
    await assert.rejects(t,{code:'MICROFONO'});
});

test('La voce completa o sostituisce la selezione senza perdere né il testo prima né quello dopo',()=>{
    assert.equal(D.inserisci('I semi.',2,6,'frutti'),'I frutti.');
    assert.equal(D.inserisci('I semi',6,6,'volano.'),'I semi volano.');
    assert.equal(D.inserisci('semi',0,0,'I'),'I semi');
    assert.equal(D.inserisci('mela',0,4,''),'mela');
});
