const { test } = require('node:test');
const assert = require('node:assert/strict');
const { avvia, vista, azioneFoto, avanza } = require('../tools/inquadra/banco.cjs');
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
    await p.getByRole('status').filter({hasText:/^Salvata$/}).waitFor();
}

test('Parole chiave filtra e assegna le aree con due menu a bolla', conChrome, async t => {
    const p = await lettura(t);
    await vista(p,'Testo');
    await avanza(p,'Leggi');
    await tocca(p,'vento');
    await premi(p,'Aggiungi parola');
    await premi(p,'Parole');
    const dialogo = p.getByRole('dialog',{name:'Parole chiave'});
    const modifica = dialogo.getByRole('button',{name:'Modifica area',exact:true});
    await dialogo.getByText('Area tematica:',{exact:true}).waitFor();
    assert.ok(await modifica.isDisabled());
    const misure = await dialogo.evaluate(d => [d.getBoundingClientRect().width,
        parseFloat(getComputedStyle(d).getPropertyValue('--mm-l'))]);
    assert.ok(Math.abs(misure[0] - misure[1]*1.3) < 2);
    await nuovaArea(p,'Fenomeni','Azzurro');
    const tutte = dialogo.getByRole('button',{name:'Tutte',exact:true});
    await tutte.press('ArrowDown');
    const menuFiltro = dialogo.getByRole('menu',{name:'Area tematica'});
    await menuFiltro.getByRole('menuitemradio',{name:'Tutte',exact:true}).waitFor();
    assert.equal(await menuFiltro.getByRole('menuitemradio',{name:'Tutte',exact:true}).getAttribute('aria-checked'),'true');
    await p.keyboard.press('Escape');
    assert.equal(await dialogo.getByRole('menu').count(),0);
    assert.ok(await tutte.evaluate(b => b === document.activeElement));
    await tutte.tap();
    const tema = menuFiltro.getByRole('menuitemradio',{name:'Fenomeni',exact:true});
    assert.equal(await tema.locator('svg').count(),1);
    assert.equal(await tema.evaluate(b => getComputedStyle(b).backgroundColor),'rgb(146, 215, 255)');
    await menuFiltro.getByRole('menuitemradio',{name:'Da sistemare',exact:true}).tap();
    assert.ok(await modifica.isDisabled());
    const selettore = dialogo.getByRole('button',{name:/^Area di vento/});
    assert.equal(await selettore.evaluate(b => getComputedStyle(b).paddingRight),'10px');
    await selettore.tap();
    const sceltaArea = dialogo.getByRole('menu',{name:'Area di vento'}).getByRole('menuitemradio',{name:'Fenomeni',exact:true});
    assert.equal(await sceltaArea.innerText(),'');
    assert.equal(await sceltaArea.locator('svg').count(),1);
    await sceltaArea.tap();
    await dialogo.getByText('Non ci sono parole in questa area.').waitFor();
    await dialogo.getByRole('button',{name:'Da sistemare',exact:true}).tap();
    await tema.tap();
    assert.ok(await modifica.isEnabled());
    await modifica.tap();
    assert.equal(await campo(p,'Nome dell’area').inputValue(),'Fenomeni');
    assert.deepEqual(p.errori,[]);
});

test('Un tratto su foto e testo resta legato alla legenda, anche dopo la riapertura e la correzione OCR', conChrome, async t => {
    const p = await lettura(t,{width:820,height:1180});
    await vista(p,'Mista');
    await avanza(p,'Leggi');
    await nuovaArea(p,'Economia','Verde');
    const barra = p.getByRole('complementary',{name:'Evidenziatori'});
    assert.deepEqual(await barra.getByRole('button').allInnerTexts(),['Da sistemare','Economia','Nuova area']);
    assert.equal(await barra.getByRole('button',{name:'Economia'}).getAttribute('aria-pressed'),'true');
    assert.ok(await pulsante(p,'Evidenzia').locator('.lucide-highlighter').isVisible());
    const b = await p.locator('.il-foto img').boundingBox();
    await p.touchscreen.tap(b.x + b.width*.15,b.y + b.height*.18);
    await tocca(p,'seme');
    assert.equal(await campo(p,'Parola chiave').inputValue(),'vento trasporta i semi leggeri. Ogni seme');
    await campo(p,'Parola chiave').fill('Trasporto');
    await premi(p,'Aggiungi parola');
    await avanza(p,'Evidenzia');
    await avanza(p,'Mappa');
    const tratti = p.locator('.il-foto .il-tratto');
    assert.equal(await tratti.count(),2);
    assert.equal(await tratti.first().evaluate(n=>getComputedStyle(n).mixBlendMode),'multiply');
    assert.equal(await p.locator('.il-testo .il-marcata').count(),7);
    assert.deepEqual(await p.evaluate(()=>provaFoglio.audio),[]);
    await premi(p,'Parole');
    await premi(p,'Tutte');
    await p.getByRole('menuitemradio',{name:'Economia',exact:true}).tap();
    await premi(p,'Modifica area');
    await campo(p,'Nome dell’area').fill('Politica');
    await p.getByRole('radio',{name:'Giallo'}).check();
    await premi(p,'Aggiorna area');
    await p.locator('.il-raccolta').getByText('Politica',{exact:true}).first().waitFor();
    await p.keyboard.press('Escape');
    const colore = await tratti.first().evaluate(n=>getComputedStyle(n).backgroundColor);
    assert.equal(colore,'rgb(255, 230, 107)');
    await salva(p,'Agricoltura');
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('Agricoltura').tap();
    await premi(p,'Parole');
    assert.ok(await p.locator('.il-raccolta').getByText('Trasporto',{exact:true}).isVisible());
    await premi(p,'Mostra Trasporto a pagina 1');
    await p.locator('.il-evidenza').waitFor();
    assert.equal(await tratti.count(),2);
    await azioneFoto(p,'Rifai foto');
    await p.getByText(/conservare la fonte/).waitFor();
    await premi(p,'Tieni questa pagina');
    assert.deepEqual(p.errori,[]);
    assert.deepEqual(p.esterne,[]);
});

test('La parola senza area si assegna nell’elenco e dal secondo foglio si può tornare alla prima occorrenza', conChrome, async t => {
    const p = await lettura(t,{scelte:['Più pagine']});
    for (const i of [1,2]) {
        if (i === 2) await premi(p,'Pagina successiva');
        await vista(p,'Testo');
        await avanza(p,'Leggi');
        await tocca(p,'vento');
        await premi(p,'Aggiungi parola');
        if (i === 2) await p.getByRole('button',{name:/^Aggiungi rimando vento/}).tap();
        await avanza(p,'Evidenzia');
        await avanza(p,'Mappa');
    }
    await premi(p,'Parole');
    assert.match(await p.locator('.il-citazione').first().innerText(), /Il vento trasporta i semi/);
    await nuovaArea(p,'Fenomeni','Azzurro');
    await premi(p,'Tutte');
    await p.getByRole('menuitemradio',{name:'Da sistemare',exact:true}).tap();
    await premi(p,'Area di vento: Da sistemare');
    await p.getByRole('menuitemradio',{name:'Fenomeni',exact:true}).tap();
    await premi(p,'Da sistemare');
    await p.getByRole('menuitemradio',{name:'Fenomeni',exact:true}).tap();
    await premi(p,'Mostra vento a pagina 1');
    await p.locator('.il-foto img').waitFor();
    await p.locator('.il-box .mn-briciole').getByText('Pagina 1').waitFor();
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola[aria-current]').innerText(),'vento');
    assert.deepEqual(p.errori,[]);
});

test('Né verifica né interruttore spento permettono di prendere appunti', conChrome, async t => {
    for (const opzioni of [{spentoProgetto:true},{scelte:['Modalità verifica']}]) {
        const p = await lettura(t,opzioni);
        assert.equal(await p.locator('.il-strumenti-progetto .il-toggle').count(),0);
        assert.equal(await p.locator('.il-raccolta').count(),0);
        await premi(p,'Ascolta');
        assert.deepEqual(await p.evaluate(()=>provaFoglio.audio),['I semi in viaggio']);
    }
});

test('Un’attivazione senza coordinate raccoglie la parola puntata o quella scelta con le frecce', conChrome,async t=>{
    const p=await lettura(t);
    await vista(p,'Testo');
    await avanza(p,'Leggi');
    const v=p.locator('.il-parola').getByText('vento',{exact:true}).first();
    await v.evaluate(n=>n.click());
    assert.equal(await campo(p,'Parola chiave').inputValue(),'vento');
    await premi(p,'Annulla');
    const paragrafo=p.locator('.il-paragrafo').filter({has:v}).first();
    await paragrafo.focus();
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Enter');
    assert.equal(await campo(p,'Parola chiave').inputValue(),'vento');
    await premi(p,'Aggiungi parola');
    await avanza(p,'Evidenzia');
    await campo(p,'Concetto centrale').fill('I semi');
    await premi(p,'Avanti');
    await premi(p,'Lo decido dopo');
    assert.equal(await p.locator('.il-arco').count(),0);
    assert.equal(await p.locator('.il-nodo-parola').count(),1);
    assert.deepEqual(p.errori,[]);
});

test('Una parola molto lunga resta leggibile nella conferma e nel ripristino prima della mappa', conChrome, async t=>{
    const p=await lettura(t,{width:768,height:1024});
    const nome='DOCUMENTO'.repeat(13);
    await vista(p,'Testo');
    await avanza(p,'Leggi');
    await tocca(p,'vento');
    await campo(p,'Parola chiave').fill(nome);
    await premi(p,'Aggiungi parola');
    await premi(p,'Parole');
    await premi(p,'Rinomina '+nome);
    await premi(p,'Togli parola');
    const senzaTagli = async () => {
        const finestra = p.locator('.il-finestra .mm-body').last();
        assert.equal(await finestra.evaluate(b=>b.scrollWidth<=b.clientWidth+1),true);
    };
    await campo(p,'Scrivi la parola esatta').waitFor();
    await senzaTagli();
    await campo(p,'Scrivi la parola esatta').fill(nome);
    await premi(p,'Togli');
    await pulsante(p,'Ripristina '+nome).waitFor();
    await senzaTagli();
    await p.keyboard.press('Escape');
    await premi(p,'Parole');
    await premi(p,'Ripristina '+nome);
    assert.equal(await p.locator('.il-termine').count(),1);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.il-tratto').count(),1);
    assert.deepEqual(p.errori,[]);
});
