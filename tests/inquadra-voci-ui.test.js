const {test} = require('node:test');
const assert = require('node:assert/strict');
const {avvia,vista} = require('../tools/inquadra/banco.cjs');
const conChrome = {skip:process.env.MAPPAI_TEST_IPAD !== '1'};
const pulsante = (p,nome) => p.getByRole('button',{name:nome,exact:true}).last();
const premi = (p,nome) => pulsante(p,nome).tap();
const selettore = p => p.getByRole('combobox',{name:'Voce di lettura'});
const pronuncia = p => p.evaluate(()=>provaFoglio.ultima?.voice?.voiceURI);
async function sezione(p,nome) {
    await p.locator('.mn-briciole__l--menu').last().tap();
    await p.getByRole('menuitemradio',{name:nome,exact:true}).tap();
}

test('La Cabina usa voci locali per lingua, salva la scelta e aggiorna le voci disponibili',conChrome,async t=>{
    const p=await avvia(t,{vociMultiple:true});
    await sezione(p,'Biblioteca');
    await premi(p,'Apri la Cabina di Biblioteca');
    const lingua=p.getByRole('combobox',{name:'Lingua della voce'});
    assert.deepEqual(await selettore(p).locator('option').allTextContents(),
        ['Automatica','Voce it-IT · it-IT','Lettura italiana · it-IT']);
    await lingua.selectOption('fr');
    await selettore(p).selectOption('fr-lecture');
    await premi(p,'Ascolta un esempio');
    assert.equal(await pronuncia(p),'fr-lecture');
    assert.ok(await pulsante(p,'Ferma esempio').isVisible());
    await lingua.selectOption('it');
    assert.equal(await p.evaluate(()=>provaFoglio.parlando),false);
    await selettore(p).selectOption('it-lettura');
    await premi(p,'Ascolta un esempio');
    assert.equal(await pronuncia(p),'it-lettura');
    await premi(p,'Fatto');
    assert.equal(await p.evaluate(()=>provaFoglio.parlando),false);
    await sezione(p,'Leggi');
    await premi(p,'Fotografa');
    await vista(p,'Testo');
    await premi(p,'Ascolta');
    assert.equal(await pronuncia(p),'it-lettura');
    await premi(p,'Pausa');
    await p.reload();

    await sezione(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    await premi(p,'Apri la Cabina di Biblioteca');
    assert.equal(await selettore(p).inputValue(),'it-lettura');
    assert.equal(await lingua.count(),0);
    await p.evaluate(()=>{
        provaFoglio.voci = provaFoglio.voci.filter(v=>v.voiceURI!=='it-lettura');
        speechSynthesis.dispatchEvent(new Event('voiceschanged'));
    });
    assert.equal(await selettore(p).inputValue(),'');
    await premi(p,'Fatto');
    await vista(p,'Testo');
    await premi(p,'Riprendi');
    assert.equal(await pronuncia(p),'it-IT');
    assert.ok(await p.locator('.il-parola[aria-current=true]').isVisible());
    assert.deepEqual(p.esterne,[]);
    assert.deepEqual(p.errori,[]);
});
