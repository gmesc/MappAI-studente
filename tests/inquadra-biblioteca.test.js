const { test } = require('node:test');
const assert = require('node:assert/strict');
const { avvia, vista, azioneFoto } = require('../tools/inquadra/banco.cjs');
const conChrome = {skip: process.env.MAPPAI_TEST_IPAD !== '1'};
const pulsante = (p, name) => p.getByRole('button',{name, exact:true}).last();
const premi = (p, name) => pulsante(p,name).tap();
const radice = p => p.locator('.mn-briciole__l--menu').last();
async function scegli(p, name) {
    await radice(p).tap();
    await p.getByRole('menuitemradio',{name, exact:true}).tap();
}
async function crea(t, opzioni = {}) {
    const p = await avvia(t, opzioni);
    await scegli(p, 'Leggi');
    for (const name of opzioni.scelte || []) await p.getByRole('checkbox',{name}).check();
    await premi(p, 'Fotografa');
    await p.locator('.il-box .mn-briciole').getByText('Pagina 1').waitFor();
    return p;
}
test('Studia e Leggi condividono la posizione del comando, Biblioteca la geometria delle materie', conChrome, async t => {
    const p = await avvia(t, {width:1366,height:1024});
    const centro = async nome => {
        const {x,y,width,height} = await pulsante(p,nome).boundingBox();
        return [Math.round(x + width / 2), Math.round(y + height / 2)];
    };
    const colonna = () => p.locator('.mm-box--console:visible').last().locator('.mm-nav').evaluate(nav => {
        const misure = nodo => {
            const {x,y,width} = nodo.getBoundingClientRect();
            const {padding,margin,gap} = getComputedStyle(nodo);
            return [x,y,width,padding,margin,gap];
        };
        return [misure(nav), misure(nav.querySelector('.mm-nav__g')), misure(nav.querySelector('.mm-nav__v'))];
    });
    for (const [width,height] of [[1366,1024],[1024,1366],[650,1000]]) {
        await p.setViewportSize({width,height});
        const ricevi = await centro('Ricevi dal docente');
        const studia = await colonna();
        await scegli(p,'Leggi');
        assert.deepEqual(await centro('Fotografa'), ricevi, `${width} × ${height}`);
        if (!await p.evaluate(() => MappAIInquadraArchivio.crea().lista().then(r => r.length))) {
            await premi(p,'Fotografa');
            await p.getByText('Pagina 1',{exact:true}).waitFor();
        }
        await scegli(p,'Biblioteca');
        const gruppo = p.locator('.il-archivio .mm-nav__g--tog').first();
        await gruppo.waitFor();
        assert.deepEqual(await colonna(), studia, `${width} × ${height}`);
        await gruppo.press('Enter');
        assert.equal(await gruppo.getAttribute('aria-expanded'),'false');
        await scegli(p,'Studia');
        await scegli(p,'Biblioteca');
        await gruppo.waitFor();
        assert.equal(await gruppo.getAttribute('aria-expanded'),'false');
        await gruppo.tap();
        assert.equal(await gruppo.getAttribute('aria-expanded'),'true');
        await scegli(p,'Studia');
    }
});
test('Solo il primo livello apre la Biblioteca. La verifica non offre archivio o salvataggio', conChrome, async t => {
    const p = await avvia(t);
    await scegli(p,'Biblioteca');
    await p.getByText('Qui troverai le letture salvate su questo iPad.').waitFor();
    assert.equal(await pulsante(p,'Leggi').count(), 0);
    assert.equal(await pulsante(p,'Condividi').count(),0);
    assert.ok(await p.locator('.il-box > .mm-head').getByRole('button',{name:'Cestino',exact:true}).isVisible());
    assert.equal(await p.getByRole('complementary').getByRole('button',{name:'Cestino',exact:true}).count(),0);
    await scegli(p,'Leggi');
    await p.getByRole('checkbox',{name:'Modalità verifica'}).check();
    await premi(p,'Fotografa');
    assert.equal(await pulsante(p,'Condividi').count(),0);
    await radice(p).tap();
    assert.equal(await p.getByRole('menuitemradio',{name:'Biblioteca'}).count(), 0);
    assert.equal(await pulsante(p,'Salva').count(), 0);
    await p.keyboard.press('Escape');
    await p.keyboard.press('Escape');
    await premi(p,'Chiudi lettura');
    assert.deepEqual(await p.evaluate(() => MappAIInquadraArchivio.crea().lista()),[]);
    assert.deepEqual(p.errori, []);
});

test('La scansione è già in Biblioteca al primo caricamento, anche senza uscire da Leggi', conChrome, async t => {
    const p = await crea(t,{scelte:['Più pagine']});
    assert.equal(await pulsante(p,'Salva').count(),0);
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    await p.locator('.il-foto img').waitFor();
    assert.ok(await pulsante(p,'Pagina successiva').isEnabled());
    assert.deepEqual(p.errori,[]);
});

test('Riapre dopo il riavvio alla parola ascoltata e ricorda la pagina', conChrome, async t => {
    const p = await crea(t,{scelte:['Più pagine']});
    await premi(p,'Pagina successiva');
    await vista(p,'Testo');
    await p.locator('.il-parola').getByText('vento',{exact:true}).tap();
    await p.evaluate(() => provaFoglio.ultima.onboundary({name:'word',charIndex:3}));
    await premi(p,'Pausa');
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio').waitFor();
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio').tap();
    await p.locator('.il-foto img').waitFor();
    const percorso = await p.locator('.il-box .mn-briciole').innerText();
    assert.match(percorso,/Biblioteca\s*›\s*I semi in viaggio\s*›\s*Pagina 2/);
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola[aria-current]').innerText(),'vento');
    await premi(p,'Riprendi');
    assert.equal(await p.evaluate(() => provaFoglio.audio.at(-1)), 'vento trasporta i semi leggeri.');
    await p.locator('.il-box .mn-briciole').getByText('I semi in viaggio').tap();
    await p.locator('.il-libro').waitFor();
    assert.ok(await p.locator('.il-libro').isVisible());
    assert.equal(await p.evaluate(() => provaFoglio.parlando),false);
    assert.deepEqual(p.esterne,[]);
    assert.deepEqual(p.errori,[]);
});

test('Le materie della Biblioteca si aprono e si chiudono come in Studia e rispettano la ricerca', conChrome, async t => {
    const p = await crea(t, {width:820,height:1180});
    await scegli(p,'Biblioteca');
    await premi(p,'Modifica titolo e materia di I semi in viaggio');
    const dialogo = p.getByRole('dialog').last();
    await dialogo.getByLabel('Titolo della lettura').fill('Le piante');
    assert.ok(await dialogo.getByText('Materia',{exact:true}).isVisible());
    await dialogo.getByLabel('Materia',{exact:true}).fill('  Scienze   naturali ');
    await premi(p,'Fatto');
    await p.locator('.il-libro').getByText('Le piante',{exact:true}).tap();
    await azioneFoto(p,'Aggiungi pagina');
    await p.getByText('Pagina 2',{exact:true}).waitFor();
    await scegli(p,'Leggi');
    await premi(p,'Fotografa');
    await scegli(p,'Biblioteca');
    const barra = p.getByRole('complementary',{name:'Biblioteca'});
    const gruppo = nome => barra.getByRole('button',{name:nome,exact:true});
    const lettura = nome => barra.getByRole('button',{name:nome,exact:true});
    const visibili = () => p.locator('.il-libro:visible strong').allInnerTexts();
    await gruppo('Senza materia').waitFor();
    assert.equal(await gruppo('Senza materia').getAttribute('aria-expanded'),'true');
    await gruppo('Senza materia').press('Enter');
    assert.equal(await gruppo('Senza materia').getAttribute('aria-expanded'),'false');
    assert.equal(await lettura('I semi in viaggio').count(),0);
    await gruppo('Senza materia').tap();
    assert.ok(await lettura('I semi in viaggio').isVisible());
    await premi(p,'Modifica titolo e materia di I semi in viaggio');
    await dialogo.getByLabel('Materia',{exact:true}).fill('Geografia');
    await premi(p,'Fatto');
    await p.locator('.il-libro').getByText(/^Geografia ·/).waitFor();
    assert.ok(await gruppo('Geografia').isVisible());
    assert.match(await p.locator('.il-libro').filter({hasText:'Le piante'}).innerText(),/2 pagine/);
    await p.getByRole('searchbox').fill('semi');
    assert.deepEqual(await visibili(),['I semi in viaggio']);
    assert.equal(await gruppo('Scienze naturali').count(),0);
    await p.getByRole('searchbox').clear();
    await premi(p,'Sposta nel cestino Le piante');
    await p.getByLabel('Scrivi il titolo esatto').fill('Le piante');
    await premi(p,'Sposta nel cestino');
    await p.locator('.il-libro').getByText('Le piante',{exact:true}).waitFor({state:'detached'});
    await premi(p,'Cestino');
    await gruppo('Scienze naturali').waitFor();
    assert.ok(await p.locator('.il-box > .mm-head').getByRole('button',{name:'Le mie letture',exact:true}).isVisible());
    await premi(p,'Ripristina Le piante');
    await p.locator('.il-libro').waitFor({state:'detached'});
    await p.reload();
    await scegli(p,'Biblioteca');
    await gruppo('Geografia').waitFor();
    assert.equal((await visibili()).length,2);
    await lettura('Le piante').tap();
    await p.locator('.il-foto img').waitFor();
    assert.equal(await barra.count(),0);
    assert.ok(await p.locator('.il-box .mm-console__man').isDisabled());
    assert.deepEqual(p.errori,[]);
    assert.deepEqual(p.esterne,[]);
});

test('Si può rinominare e recuperare una lettura, nel cestino solo dopo il nome esatto', conChrome, async t => {
    const p = await crea(t,{width:820,height:1180});
    await scegli(p,'Biblioteca');
    await premi(p,'Modifica titolo e materia di I semi in viaggio');
    const nome = 'Scienze <em>piante</em>';
    await p.getByRole('textbox',{name:'Titolo della lettura'}).fill(nome);
    await premi(p,'Fatto');
    await p.locator('.il-libro').getByText(nome).waitFor();
    assert.equal(await p.locator('.il-libro em').count(),0);
    await premi(p,'Sposta nel cestino ' + nome);
    const input = p.getByRole('textbox',{name:'Scrivi il titolo esatto'});
    await input.fill(nome.toLowerCase());
    assert.ok(await pulsante(p,'Sposta nel cestino').isDisabled());
    await input.fill(nome);
    await premi(p,'Sposta nel cestino');
    await p.locator('.il-libro').waitFor({state:'hidden'});
    await premi(p,'Cestino');
    await premi(p,'Ripristina ' + nome);
    await p.locator('.il-libro').waitFor({state:'hidden'});
    await premi(p,'Le mie letture');
    await p.locator('.il-libro').getByText(nome).tap();
    await p.locator('.il-foto img').waitFor();
    assert.deepEqual(p.errori,[]);
});

test('Se manca spazio il documento resta leggibile e si può ritentare', conChrome, async t => {
    const p = await avvia(t);
    await scegli(p,'Leggi');
    await p.evaluate(() => {
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (...a) {
            if (this.name === 'fogli') throw new DOMException('Memoria esaurita','QuotaExceededError');
            return put.apply(this,a);
        };
        window.riprendiProva = () => { IDBObjectStore.prototype.put = put; };
    });
    await premi(p,'Fotografa');
    await p.locator('.il-box [role=alert]').getByText(/spazio/i).or(p.locator('.il-avviso').filter({hasText:/spazio/i})).first().waitFor();
    assert.ok(await p.locator('.il-foto img').isVisible());
    assert.equal(await p.getByRole('status').filter({hasText:/^Salvata$/}).count(),0);
    assert.equal(await pulsante(p,'Salva').count(),0);
    await p.evaluate(() => riprendiProva());
    await premi(p,'Riprova');
    await p.getByRole('status').filter({hasText:/^Salvata$/}).waitFor();
    assert.equal(await pulsante(p,'Riprova').count(),0);
    assert.equal((await p.evaluate(() => MappAIInquadraArchivio.crea().lista())).length,1);
    assert.deepEqual(p.errori,[]);
});

test('La prima scansione rimane salvata passando a Studia e si riapre dalla Biblioteca', conChrome, async t => {
    const p = await crea(t);
    await scegli(p, 'Studia');
    await p.locator('.il-box .il-foto').waitFor({state:'hidden'});
    assert.equal(await radice(p).innerText(), 'Studia');
    await scegli(p, 'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio', {exact:true}).tap();
    await p.locator('.il-foto img').waitFor();
    await premi(p,'Riprendi');
    assert.equal(await p.evaluate(() => provaFoglio.audio.at(-1)), 'I semi in viaggio');
    assert.equal(await p.locator('.il-libro').count(), 0);
    assert.deepEqual(p.errori, []);
});

test('Aggiungere una pagina aggiorna lo stesso documento prima di tornare in Biblioteca', conChrome, async t => {
    const p = await crea(t);
    await azioneFoto(p,'Aggiungi pagina');
    await p.getByText('Pagina 2',{exact:true}).waitFor();
    assert.equal(await pulsante(p,'Salva').count(),0);
    await p.reload();
    await scegli(p, 'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    await p.locator('.il-foto img').waitFor();
    assert.ok(await pulsante(p,'Pagina precedente').isEnabled());
    const letture = await p.evaluate(() => MappAIInquadraArchivio.crea().lista());
    assert.equal(letture.length, 1);
    assert.equal(letture[0].punto.indice, 1);
    assert.equal(letture[0].totale, 2);
    assert.deepEqual(p.errori, []);
});

test('Una Biblioteca non disponibile lascia aperta la lettura quando si prova a uscire', conChrome, async t => {
    const p = await avvia(t);
    await p.evaluate(() => {
        window.interrogazioni = 0;
        const apri = IDBFactory.prototype.open;
        IDBFactory.prototype.open = function (nome, ...resto) {
            if (nome === 'mappai-letture') { interrogazioni++; throw new DOMException('Nessun accesso','SecurityError'); }
            return apri.call(this,nome,...resto);
        };
    });
    await scegli(p,'Biblioteca');
    await pulsante(p,'Riprova').waitFor();
    await scegli(p, 'Leggi');
    await premi(p,'Fotografa');
    await premi(p,'Ascolta');
    assert.equal(await p.evaluate(() => provaFoglio.audio.at(-1)), 'I semi in viaggio');
    await scegli(p, 'Studia');
    await p.locator('.il-avviso').filter({hasText:/Biblioteca non è disponibile/i}).waitFor();
    assert.ok(await p.locator('.il-foto img').isVisible());
    assert.ok(await pulsante(p,'Riprova').isVisible());
    assert.equal(await pulsante(p,'Salva').count(),0);
    assert.ok(await p.evaluate(() => interrogazioni) >= 2);
    assert.deepEqual(p.errori, []);
});
