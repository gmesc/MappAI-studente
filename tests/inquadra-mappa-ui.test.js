const { test } = require('node:test');
const assert = require('node:assert/strict');
const { avvia } = require('../tools/inquadra/banco.cjs');
const conChrome = {skip: process.env.MAPPAI_TEST_IPAD !== '1'};
const pulsante = (p, name) => p.getByRole('button',{name,exact:true}).last();
const premi = (p, name) => pulsante(p,name).tap();
async function scegli(p,name) {
    await p.locator('.mn-briciole__l--menu').last().tap();
    await p.getByRole('menuitemradio',{name,exact:true}).tap();
}
async function lettura(t, opzioni = {}) {
    const p = await avvia(t,opzioni);
    if (opzioni.spentoProgetto) await p.evaluate(() => localStorage.setItem('mappai_studente_progetto','0'));
    await scegli(p,'Leggi');
    for (const name of opzioni.scelte || []) await p.getByRole('checkbox',{name}).check();
    await premi(p,'Fotografa');
    await p.locator('.il-foto img').waitFor();
    return p;
}
const campo = (p,name) => p.getByRole('textbox',{name,exact:true}).last();
const tocca = (p,parola) => p.locator('.il-parola').getByText(parola,{exact:true}).first().tap();
async function nuovaArea(p,nome,colore) {
    await premi(p,'Nuova area');
    await campo(p,'Nome dell’area').fill(nome);
    await p.getByRole('radio',{name:colore,exact:true}).check();
    await premi(p,'Crea area');
}
async function salva(p,nome) {
    await premi(p,'Salva');
    await campo(p,'Titolo della lettura').fill(nome);
    await premi(p,'Salva sul dispositivo');
    await p.locator('.il-salvata').waitFor();
}
async function prepara(t, opzioni={}) {
    const p = await lettura(t,opzioni);
    await premi(p,'Lettura');
    await premi(p,'Evidenzia');
    await nuovaArea(p,'Trasporto','Verde');
    await tocca(p,'vento');
    await premi(p,'Aggiungi parola');
    await tocca(p,'semi');
    await premi(p,'Aggiungi parola');
    await premi(p,'Fine');
    await premi(p,'Mappa');
    return p;
}
async function disegna(p, rami=false) {
    await campo(p,'Concetto centrale').fill('I semi in viaggio');
    await premi(p,'Avanti');
    if (rami) await p.getByRole('checkbox',{name:'Collega le aree al centro'}).check();
    await premi(p,'Apri mappa');
    await p.locator('.il-tavola').waitFor();
}
const nodo = (p, nome) => p.locator('.il-nodo').filter({has:p.getByText(nome,{exact:true})});
async function trascina(p, da, a) {
    const x = await nodo(p,da).boundingBox(), y = await nodo(p,a).boundingBox();
    await p.mouse.move(x.x+x.width/2,x.y+x.height/2);
    await p.mouse.down();
    await p.mouse.move(y.x+y.width/2,y.y+y.height/2,{steps:8});
    await p.mouse.up();
}

test('L’assistente riprende la legenda senza inventare legami. La mappa si salva e rimanda alla riga', conChrome, async t=>{
    const p=await prepara(t);
    await campo(p,'Concetto centrale').fill('I semi in viaggio');
    await premi(p,'Avanti');
    await nuovaArea(p,'Germinazione','Giallo');
    await premi(p,'Apri mappa');
    await nodo(p,'Germinazione').waitFor();
    assert.equal(await p.locator('.il-nodo').count(),5);
    assert.equal(await p.locator('.il-arco').count(),0);
    assert.match(await nodo(p,'vento').innerText(), /Libera/);
    await nodo(p,'vento').tap();
    await premi(p,'Descrivi');
    await campo(p,'Descrizione').fill('Sposta i semi più leggeri.');
    await premi(p,'Conferma');
    await salva(p,'Scienze');
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('Scienze').tap();
    await premi(p,'Mappa');
    await nodo(p,'vento').tap();
    await premi(p,'Descrivi');
    assert.equal(await campo(p,'Descrizione').inputValue(),'Sposta i semi più leggeri.');
    await premi(p,'Annulla');
    await premi(p,'Fonte');
    await p.locator('.il-foto img').waitFor();
    await premi(p,'Affiancata');
    assert.equal(await p.locator('.il-parola[aria-current]').innerText(),'vento');
    assert.deepEqual(p.errori,[]);
});

test('Trascinare chiede conferma, il legame si può spiegare, riascoltare e modificare anche senza trascinare', conChrome, async t=>{
    const p = await prepara(t);
    await disegna(p,true);
    assert.equal(await p.locator('.il-arco').count(),1);
    await trascina(p,'vento','Trasporto');
    await premi(p,'Annulla');
    assert.equal(await p.locator('.il-arco').count(),1);
    await trascina(p,'vento','Trasporto');
    await campo(p,'Parole del collegamento').fill('avviene con il');
    await campo(p,'Spiegazione del legame').fill('Il vento sposta i semi.');
    await premi(p,'Ascolta la frase');
    assert.equal(await p.evaluate(()=>provaFoglio.audio.at(-1)),'Trasporto avviene con il vento');
    await premi(p,'Collega');
    await p.locator('.il-arco').getByText('avviene con il',{exact:true}).waitFor();
    assert.match(await nodo(p,'vento').innerText(),/Livello 2/);
    await nodo(p,'semi').tap();
    await premi(p,'Collega');
    await p.getByRole('combobox',{name:'Altro concetto'}).selectOption({label:'vento'});
    await campo(p,'Parole del collegamento').fill('trasporta');
    await premi(p,'Collega');
    assert.match(await nodo(p,'semi').innerText(),/Livello 3/);
    await p.locator('.il-arco').getByText('avviene con il',{exact:true}).tap();
    assert.equal(await campo(p,'Spiegazione del legame').inputValue(),'Il vento sposta i semi.');
    await premi(p,'Annulla');
    await p.getByRole('button',{name:/^Rivedi/}).tap();
    await p.getByText(/Quali parole/).first().waitFor();
    await p.keyboard.press('Escape');
    assert.deepEqual(p.errori,[]);
    assert.deepEqual(p.esterne,[]);
});

test('La dettatura parte soltanto dal microfono scelto. Se annullo torna il testo precedente e se non è disponibile resta la tastiera', conChrome, async t=>{
    const p=await prepara(t,{width:820,height:1180});
    const nome=campo(p,'Concetto centrale');
    await nome.fill('I semi');
    await premi(p,'Detta Concetto centrale');
    await p.evaluate(()=>provaFoglio.detta('in viaggio'));
    assert.equal(await nome.inputValue(),'I semi in viaggio');
    await premi(p,'Annulla dettatura');
    assert.equal(await nome.inputValue(),'I semi');
    await premi(p,'Detta Concetto centrale');
    await p.evaluate(()=>provaFoglio.detta('in viaggio'));
    await premi(p,'Fine dettatura');
    assert.equal(await nome.inputValue(),'I semi in viaggio');
    await premi(p,'Avanti');
    await premi(p,'Apri mappa');
    await nodo(p,'vento').tap();
    await premi(p,'Descrivi');
    await p.evaluate(()=>{provaFoglio.caso='microfono';});
    await premi(p,'Detta Descrizione');
    await p.getByText(/Microfono in Impostazioni/).waitFor();
    await campo(p,'Descrizione').fill('Aria in movimento');
    await premi(p,'Ascolta Descrizione');
    assert.equal(await p.evaluate(()=>provaFoglio.audio.at(-1)),'Aria in movimento');
    await premi(p,'Conferma');
    assert.equal(await p.evaluate(()=>provaFoglio.parlando),false);
    assert.deepEqual(p.errori,[]);
});
