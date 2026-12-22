const { test } = require('node:test');
const assert = require('node:assert/strict');
const { scegliInBolla, avvia, vista, azioneFoto, avanza } = require('../tools/inquadra/banco.cjs');
const conChrome = {skip: process.env.MAPPAI_TEST_IPAD !== '1'};

const radice = p => p.locator('.mn-briciole__l--menu').last();
const pulsante = (p, name) => p.getByRole('button', { name, exact:true }).last();
async function scegli(p, name) {
    await radice(p).tap();
    await p.getByRole('menuitemradio', {name, exact:true}).tap();
}

test('STUDIA senza una mappa apre la lettura, si può chiudere e il comando QR rimane disponibile', conChrome, async t => {
    const p = await avvia(t);
    assert.equal(await p.locator('[data-azione=inquadra]').count(), 0);
    assert.equal(await radice(p).innerText(), 'Studia');
    await scegli(p, 'Leggi');
    assert.equal(await radice(p).innerText(), 'Leggi');
    await p.getByRole('button', {name:'Fotografa', exact:true}).waitFor();
    assert.equal(await p.evaluate(() => provaFoglio.opzioni.length), 0);
    await p.keyboard.press('Escape');
    await p.locator('[data-mod=ricevi]').getByText('Ricevi dal docente', {exact:true}).tap();
    assert.equal(await p.locator('[role=dialog]').count(), 2);
    assert.deepEqual(p.errori, []);
    assert.deepEqual(p.esterne, []);
});

test('Leggi e Biblioteca usano la cornice di Studia, con colonna richiudibile in alto a sinistra', conChrome, async t => {
    const p = await avvia(t);
    const attuale = p.locator('.mm-box').last();
    const misura = () => attuale.evaluate(box => {
        const campi = ['.mm-head', '.mm-body', 'aside', 'main', '.mm-console__man', '.mm-head__ico', '.mn-briciole'];
        return campi.map(s => {
            const n = box.querySelector(s);
            if (!n) return null;
            const r = n.getBoundingClientRect();
            return [Math.round(r.x),Math.round(r.y),s === '.mn-briciole' ? null : Math.round(r.width),getComputedStyle(n).borderRadius];
        });
    });
    for (const [width,height] of [[1180,820],[820,1180]]) {
        await p.setViewportSize({width,height});
        const studia = await misura();
        assert.ok(studia[4][0]+44 <= studia[5][0] && studia[5][0]+44 <= studia[6][0]);
        for (const sezione of ['Leggi','Biblioteca']) {
            await scegli(p,sezione);
            assert.deepEqual(await misura(),studia);
            const barra = attuale.getByRole('complementary');
            const maniglia = attuale.getByRole('button',{name:'Mostra o nascondi la navigazione'});
            const b = await maniglia.boundingBox();
            assert.ok(b.y < 50 && b.width === 44 && b.height === 44);
            assert.ok(await maniglia.locator('svg').isVisible());
            await maniglia.focus();
            await p.keyboard.press('Tab');
            assert.ok(await attuale.locator('.il-cabina').evaluate(n => document.activeElement === n));
            assert.equal(await maniglia.getAttribute('aria-expanded'),'true');
            await maniglia.tap();
            await barra.waitFor({state:'hidden'});
            assert.equal(await maniglia.getAttribute('aria-expanded'),'false');
            await maniglia.press('Enter');
            await barra.waitFor();
            if (sezione === 'Leggi') assert.ok(await barra.getByRole('checkbox',{name:'Più pagine'}).isVisible());
            else {
                assert.equal(await barra.getByRole('button',{name:'Cestino'}).count(),0);
                assert.ok(await attuale.locator('.mm-head').getByRole('button',{name:'Cestino',exact:true}).isVisible());
            }
        }
        await scegli(p,'Studia');
        await p.locator('.il-box').waitFor({state:'detached'});
    }
    assert.deepEqual(p.errori,[]);
});

test('La briciola conserva la mappa al ritorno da Leggi. Studia sulla mappa torna all’elenco', conChrome, async t => {
    const p = await avvia(t, {width:820,height:1180});
    await p.locator('[data-nav]').filter({hasText:'Sistema Albero'}).first().tap();
    await p.locator('.mn-briciole').getByText('Sistema Albero').waitFor();
    await scegli(p, 'Leggi');
    await scegli(p, 'Studia');
    await p.locator('.mn-briciole').getByText('Sistema Albero').waitFor();
    await scegli(p, 'Studia');
    await p.locator('[data-mod=ricevi]').waitFor();
    assert.equal(await p.locator('[data-azione=inquadra]').count(), 0);
    assert.deepEqual(p.errori, []);
});

test('L’interruttore locale ripristina le briciole semplici e non espone la fotocamera', conChrome, async t => {
    const p = await avvia(t, {spento:true});
    assert.equal(await radice(p).count(), 0);
    assert.equal(await p.locator('[data-azione=inquadra]').count(), 0);
    assert.deepEqual(p.errori, []);
});

test('Leggi occupa lo schermo e un permesso negato non lascia il lettore bloccato', conChrome, async t => {
    const p = await avvia(t, {caso:'negata'});
    await scegli(p, 'Leggi');
    const rect = await p.locator('.il-box').boundingBox();
    assert.deepEqual(rect, {x:0, y:0, width:1180, height:820});
    await pulsante(p, 'Fotografa').tap();
    assert.match(await p.locator('.il-box [role=alert]').innerText(), /Impostazioni/);
    await p.evaluate(() => { provaFoglio.caso = 'annulla'; });
    await pulsante(p, 'Fotografa').tap();
    assert.equal(await p.locator('.il-box [role=alert]').isVisible(), false);
    assert.equal(await p.evaluate(() => provaFoglio.opzioni.length), 2);
    assert.deepEqual(p.errori, []);
    assert.deepEqual(p.esterne, []);
});

test('Uscire mentre la camera è in attesa interrompe la sessione una sola volta', conChrome, async t => {
    const p = await avvia(t, {caso:'attende'});
    await scegli(p, 'Leggi');
    await pulsante(p, 'Fotografa').tap();
    await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(() => provaFoglio.annullati), 1);
    assert.equal(await p.locator('.il-box').count(), 0);
    assert.deepEqual(p.errori, []);
});

async function leggi(t, opzioni = {}) {
    const p = await avvia(t, opzioni);
    await scegli(p, 'Leggi');
    for (const name of opzioni.scelte || []) await p.getByRole('checkbox', {name}).check();
    await pulsante(p, 'Fotografa').tap();
    await p.locator('.il-box .mn-briciole').getByText('Pagina 1').waitFor();
    return p;
}
const voce = p => p.evaluate(() => provaFoglio.audio);
async function tocca(p, x, y) {
    const b = await p.locator('.il-foto img').boundingBox();
    await p.touchscreen.tap(b.x + b.width * x, b.y + b.height * y);
}
const aggiornaMisure = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

test('In orizzontale e verticale la voce è in fondo a destra e le due azioni sulla foto sono distinte', conChrome, async t => {
    const p = await leggi(t,{scelte:['Più pagine']});
    for (const [width,height] of [[1180,820],[768,1024]]) {
        await p.setViewportSize({width,height});
        const comandi = p.locator('.il-comandi');
        const barra = await comandi.boundingBox();
        const riquadro = await p.locator('.il-lettura > .mm-body').boundingBox();
        const foto = await pulsante(p,'Foto').boundingBox();
        assert.ok(barra.y > riquadro.y+riquadro.height,'I comandi vanno sotto il riquadro grigio');
        assert.ok(Math.abs(foto.x-riquadro.x)<1);
        assert.ok(barra.y+barra.height <= height-12);
        const velocita = await p.getByRole('button',{name:/^Velocità di lettura/}).boundingBox();
        const ripeti = await pulsante(p,'Ripeti frase').boundingBox();
        const ascolta = await pulsante(p,'Ascolta').boundingBox();
        assert.ok(velocita.x < ripeti.x && ripeti.x < ascolta.x);
        assert.equal(foto.y, ascolta.y);
        assert.ok(Math.abs(barra.x + barra.width - ascolta.x - ascolta.width) < 1);
        for (const azione of ['Aggiungi pagina','Rifai foto']) {
            assert.equal(await pulsante(p,azione).count(),0);
        }
    }
    await avanza(p,'Leggi');
    const avanti = pulsante(p,'Pagina successiva');
    const corpo = await p.locator('.il-lettura > .mm-body').boundingBox();
    assert.ok((await avanti.boundingBox()).y > corpo.y+corpo.height);
    await avanti.tap();
    assert.ok(await pulsante(p,'Evidenzia').isVisible());
    assert.ok(await pulsante(p,'Nuova area').isVisible());
    await avanza(p,'Evidenzia');
    assert.equal(await avanti.isVisible(), false);
    assert.equal(await pulsante(p,'Ascolta').isVisible(), false);
    await avanza(p,'Mappa');
    assert.ok(await pulsante(p,'Ascolta').isVisible());
    assert.ok(await pulsante(p,'Pagina precedente').isEnabled());
    assert.deepEqual(p.errori,[]);
});

test('Foto e testo arrivano al grigio senza bordo, anche in Mista ed Evidenzia',conChrome,async t=>{
    const p = await leggi(t);
    const pannelli = p.locator('.il-pannelli');
    async function verifica(n) {
        const misure = await pannelli.evaluate(el=>{
            const rett = el.getBoundingClientRect();
            const corpo = el.closest('.mm-body');
            const grigio = getComputedStyle(corpo).backgroundColor;
            const box = corpo.getBoundingClientRect();
            function sfondo(x,y) {
                let nodo = document.elementFromPoint(x,y);
                while (nodo && getComputedStyle(nodo).backgroundColor==='rgba(0, 0, 0, 0)') nodo=nodo.parentElement;
                return nodo && getComputedStyle(nodo).backgroundColor;
            }
            const aree = [...el.children].filter(a=>!a.hidden);
            const bordi = aree.map(a=>getComputedStyle(a).borderWidth);
            const colori = [sfondo(rett.left-3,rett.top+35),sfondo(rett.right+3,rett.top+35),
                sfondo(rett.left+35,rett.top-3),sfondo(rett.left+35,rett.bottom+3)];
            if (aree.length===2) {
                const a=aree[0].getBoundingClientRect(), b=aree[1].getBoundingClientRect();
                colori.push(sfondo((a.right+b.left)/2,(a.bottom+b.top)/2));
            }
            return {grigio,bordi,colori,lato:box.right-rett.right,base:box.bottom-rett.bottom};
        });
        assert.deepEqual(misure.bordi,Array(n).fill('0px'));
        assert.ok(misure.colori.every(c=>c===misure.grigio),JSON.stringify(misure));
        assert.ok(Math.abs(misure.lato-misure.base)<1,JSON.stringify(misure));
    }
    for (const [width,height] of [[1366,1024],[1180,820],[820,1180]]) {
        await p.setViewportSize({width,height});
        for (const nome of ['Foto','Testo','Mista']) {
            await vista(p,nome);
            await verifica(nome==='Mista'?2:1);
            await avanza(p,'Leggi');
            await verifica(nome==='Mista'?2:1);
            await avanza(p,'Evidenzia');
            await avanza(p,'Mappa');
        }
    }
    assert.deepEqual(p.errori,[]);
});

test('La Cabina agisce sulla pagina aperta in Biblioteca e il chevron vuoto conserva la posizione', conChrome, async t => {
    const p = await avvia(t);
    await scegli(p,'Leggi');
    const chevron = p.locator('.il-box .mm-console__man');
    const cabina = p.locator('.il-box .il-cabina');
    const posto = await chevron.boundingBox();
    const cerchio = await cabina.boundingBox();
    await pulsante(p,'Fotografa').tap();
    await p.locator('.il-foto img').waitFor();
    assert.ok(await chevron.isDisabled());
    assert.equal(await chevron.locator('svg').isVisible(),false);
    assert.deepEqual(await chevron.boundingBox(),posto);
    assert.deepEqual(await cabina.boundingBox(),cerchio);
    assert.equal(await p.locator('.il-indizio').isVisible(),false);
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').waitFor();
    assert.ok(await chevron.isEnabled());
    await cabina.tap();
    assert.equal(await pulsante(p,'Aggiungi pagina').count(),0);
    assert.equal(await pulsante(p,'Rifai foto').count(),0);
    await pulsante(p,'Fatto').tap();
    await p.locator('.il-libro .il-titolo').tap();
    await p.locator('.il-foto img').waitFor();
    assert.deepEqual(await chevron.boundingBox(),posto);
    assert.deepEqual(await cabina.boundingBox(),cerchio);
    assert.ok(await chevron.isDisabled());
    assert.equal(await chevron.getAttribute('aria-expanded'),'false');
    assert.equal(await chevron.locator('svg').isVisible(),false);
    assert.equal(await p.locator('.il-sfoglia').isVisible(),false);
    assert.equal(await pulsante(p,'Rifai foto').count(),0);
    assert.equal(await pulsante(p,'Aggiungi pagina').count(),0);
    await azioneFoto(p,'Rifai foto');
    await pulsante(p,'Tieni questa pagina').tap();
    await azioneFoto(p,'Aggiungi pagina');
    await p.getByText('Pagina 2',{exact:true}).waitFor();
    assert.ok(await pulsante(p,'Pagina precedente').isEnabled());
    assert.deepEqual(p.errori,[]);
});

test('Foto, Testo e Mista mantengono le misure e regolano Zona e Riga', conChrome, async t => {
    const p = await leggi(t);
    const cmd = name => pulsante(p,name);
    const basso = p.locator('.il-comandi');
    const width = (await basso.getByRole('button',{name:'Foto',exact:true}).boundingBox())?.width;
    assert.ok(width);
    assert.equal(await cmd('Zona').isEnabled(),true);
    assert.equal(await cmd('Riga').isDisabled(),true);
    await cmd('Foto').tap();
    assert.equal((await cmd('Testo').boundingBox()).width,width);
    assert.equal(await p.locator('.il-testo').isVisible(),true);
    assert.equal(await p.locator('.il-originale').isVisible(),false);
    assert.equal(await cmd('Zona').isDisabled(),true);
    assert.equal(await cmd('Riga').isEnabled(),true);
    await cmd('Testo').tap();
    assert.equal((await cmd('Mista').boundingBox()).width,width);
    assert.equal(await p.locator('.il-originale').isVisible(),true);
    assert.equal(await cmd('Zona').isEnabled(),true);
    assert.equal(await cmd('Riga').isEnabled(),true);
    const frasi = basso.getByRole('button',{name:'Frasi',exact:true});
    const widthFrasi = (await frasi.boundingBox()).width;
    await frasi.tap();
    assert.equal((await cmd('Parola').boundingBox()).width,widthFrasi);
    assert.equal(await cmd('Parola').getAttribute('aria-pressed'),'true');
    await cmd('Parola').tap();
    assert.equal(await frasi.getAttribute('aria-pressed'),'false');
    await cmd('Riga').tap();
    await cmd('Mista').tap();
    assert.equal(await cmd('Riga').getAttribute('aria-pressed'),'false');
    assert.equal(await cmd('Riga').isDisabled(),true);
    assert.deepEqual(p.errori,[]);
});

test('Il pannello bianco della sidebar ha la stessa altezza dell’area principale',conChrome,async t=>{
    const p = await avvia(t);
    async function misure() {
        for (const [width,height] of [[1180,820],[820,1180],[650,1000]]) {
            await p.setViewportSize({width,height});
            await aggiornaMisure(p);
            const [colonna,area] = await p.locator('.mm-box--piena.mm-box--console').last().evaluate(box => {
                return ['.mm-console__side > .mm-nav','.mm-console__area'].map(s => box.querySelector(s).getBoundingClientRect().height);
            });
            assert.ok(colonna>100 && Math.abs(colonna-area)<=1, width+' px, sidebar '+colonna+', area '+area);
        }
    }
    await misure();
    await scegli(p,'Biblioteca');
    await misure();
    await scegli(p,'Leggi');
    await misure();
    await pulsante(p,'Fotografa').tap();
    await p.locator('.il-foto img').waitFor();
    await avanza(p,'Leggi');
    await misure();
    await avanza(p,'Evidenzia');
    await p.getByRole('textbox',{name:'Concetto centrale'}).fill('I semi');
    await pulsante(p,'Avanti').tap();
    await pulsante(p,'Apri mappa').tap();
    // Senza parole raccolte, l’editor apre la propria colonna al primo ingresso.
    await p.locator('.il-tavola').waitFor();
    await misure();
    assert.deepEqual(p.errori,[]);
});

test('La testata cambia icona e apre la Cabina della sezione con gli stessi controlli di lettura', conChrome, async t => {
    const p = await leggi(t,{width:820,height:1180});
    const testata = p.locator('.il-box.il-lettura > .mm-head');
    const cabinaLeggi = testata.getByRole('button',{name:'Apri la Cabina di Leggi'});
    assert.equal(await cabinaLeggi.locator('.lucide-scan').count(),1);
    await cabinaLeggi.tap();
    await scegliInBolla(p.getByRole('combobox',{name:'Dimensione del testo'}),'32');
    await pulsante(p,'Fatto').tap();
    assert.deepEqual(await testata.locator('.il-azioni-lettura').getByRole('button').allInnerTexts(),
        ['Leggi','Parole','']);
    assert.equal(await testata.locator('.mm-close').isVisible(),false);
    await scegli(p,'Biblioteca');
    const cabinaBiblioteca = p.getByRole('button',{name:'Apri la Cabina di Biblioteca'});
    await cabinaBiblioteca.locator('.lucide-library').waitFor();
    assert.equal(await pulsante(p,'Aspetto').count(),0);
    await cabinaBiblioteca.tap();
    assert.equal(await p.getByRole('combobox',{name:'Dimensione del testo'}).getAttribute('value'),'32');
    assert.equal(await p.getByRole('combobox',{name:'Zoom della foto'}).count(),1);
    await pulsante(p,'Fatto').tap();
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    const salvata = p.getByRole('status').filter({hasText:/^Salvata$/});
    await salvata.waitFor();
    assert.doesNotMatch(await testata.innerText(),/Salvata/);
    assert.equal(await pulsante(p,'Salva').count(),0);
    assert.ok((await salvata.boundingBox()).width<=1);
    assert.equal(await testata.locator('.lucide-check').count(),0);
    const condivisione = await pulsante(p,'Condividi').boundingBox();
    const corpo = await p.locator('.il-lettura > .mm-body').boundingBox();
    assert.ok(Math.abs(condivisione.x+condivisione.width-corpo.x-corpo.width)<1);
    await avanza(p,'Leggi');
    await p.locator('.il-foto img').waitFor();
    await tocca(p,.19,.18);
    await pulsante(p,'Aggiungi parola').tap();
    await salvata.waitFor();
    assert.equal(await pulsante(p,'Salva').count(),0);
    assert.doesNotMatch(await testata.innerText(),/Salvata/);
    assert.deepEqual(p.errori,[]);
});

test('Lo stesso pulsante indica Leggi, Evidenzia e Mappa e torna al punto di lettura', conChrome, async t => {
    const p = await leggi(t);
    await vista(p,'Mista');
    await tocca(p,.19,.18);
    await p.evaluate(() => provaFoglio.ultima.onboundary({charIndex:3,name:'word'}));
    const tasto = p.locator('.il-strumenti-progetto .il-toggle');
    const chevron = p.locator('.il-lettura .mm-console__man');
    const posto = await tasto.boundingBox();
    const postoChevron = await chevron.boundingBox();
    const parola = p.locator('.il-parola[aria-current]');
    const punto = await parola.innerText();
    const verifica = async (nome,icona,colonna) => {
        assert.equal(await tasto.innerText(),nome);
        assert.deepEqual(await tasto.boundingBox(),posto);
        assert.deepEqual(await chevron.boundingBox(),postoChevron);
        assert.equal(await chevron.isEnabled(),colonna);
        assert.equal(await chevron.locator('svg').isVisible(),colonna);
        assert.ok(await tasto.locator('.lucide-'+icona).isVisible());
        assert.equal(await pulsante(p,'Foglio').count(),0);
        assert.deepEqual(await tasto.evaluate(n=>[getComputedStyle(n).paddingLeft,getComputedStyle(n).paddingRight]),['10px','10px']);
    };
    await verifica('Leggi','glasses',false);
    assert.ok(await p.locator('.il-foto .il-evidenza').isVisible());
    await avanza(p,'Leggi');
    await verifica('Evidenzia','highlighter',true);
    assert.equal(await p.locator('.il-palette').isVisible(),false);
    assert.equal(await p.locator('.il-comandi').isVisible(),false);
    const penne = p.getByRole('complementary',{name:'Evidenziatori'});
    assert.deepEqual(await penne.getByRole('button').allInnerTexts(),['Da sistemare','Nuova area','Gomma']);
    assert.equal(await pulsante(p,'Fine').count(),0);
    assert.equal(await pulsante(p,'Frasi').count(),0);
    assert.equal(await pulsante(p,'Mista').count(),0);
    assert.equal(await pulsante(p,'Ripeti frase').count(),0);
    assert.equal(await p.locator('.il-foto .il-evidenza').isVisible(),false);
    assert.equal(await parola.count(),0);
    const vento = p.locator('.il-testo .il-parola').getByText('vento',{exact:true});
    const prima = await vento.boundingBox();
    await vento.tap();
    assert.equal(await p.getByRole('textbox',{name:'Parola chiave'}).inputValue(),'vento');
    assert.deepEqual(await vento.boundingBox(),prima);
    await pulsante(p,'Aggiungi parola').tap();
    assert.ok(await p.locator('.il-foto .il-tratto').first().isVisible());
    await chevron.tap();
    assert.equal(await penne.count(),0);
    await avanza(p,'Evidenzia');
    await verifica('Mappa','network',true);
    assert.equal(await chevron.getAttribute('aria-expanded'),'true');
    assert.ok(await p.getByRole('complementary',{name:'Parole chiave'}).getByText('vento',{exact:true}).isVisible());
    assert.ok(await p.getByLabel('Concetto centrale',{exact:true}).isVisible());
    assert.ok(await pulsante(p,'Avanti').isDisabled());
    await p.getByLabel('Concetto centrale',{exact:true}).fill('I semi');
    await avanza(p,'Mappa');
    await verifica('Leggi','glasses',false);
    assert.ok(await pulsante(p,'Frasi').isVisible());
    assert.equal(await parola.innerText(),punto);
    assert.ok(await pulsante(p,'Riprendi').isVisible());
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    assert.equal(await p.getByLabel('Concetto centrale',{exact:true}).inputValue(),'I semi');
    await pulsante(p,'Avanti').tap();
    await pulsante(p,'Apri mappa').tap();
    await p.locator('.il-tavola').waitFor();
    await verifica('Mappa','network',true);
    assert.equal(await p.locator('.il-pannello-nodo').isVisible(),false);
    assert.equal(await pulsante(p,'Parole').count(),1);
    await p.locator('.il-nodo-parola').tap();
    assert.ok(await pulsante(p,'Descrivi').isVisible());
    assert.equal(await pulsante(p,'Deseleziona').count(),0);
    await p.locator('.il-nodo-parola').press('Enter');
    assert.equal(await p.locator('.il-pannello-nodo').isVisible(),false);
    await tasto.press('Enter');
    await verifica('Leggi','glasses',false);
    assert.equal(await parola.innerText(),punto);
    await pulsante(p,'Riprendi').tap();
    assert.equal(await p.evaluate(() => provaFoglio.parlando),true);
    assert.deepEqual(p.errori,[]);
});

test('Con una lettura dal titolo lungo la pagina e i comandi restano visibili anche in finestra stretta', conChrome, async t => {
    const p = await leggi(t);
    await scegli(p,'Biblioteca');
    await pulsante(p,'Modifica titolo e materia di I semi in viaggio').tap();
    const titolo='Storia delle antiche civiltà del Mediterraneo e dell’Asia Minore';
    await p.getByLabel('Titolo della lettura').fill(titolo);
    await pulsante(p,'Fatto').tap();
    await p.locator('.il-libro').getByText(titolo,{exact:true}).tap();
    await p.getByRole('status').filter({hasText:/^Salvata$/}).waitFor();
    for (const width of [1366,1194,1024,961,820,768,564]) {
        await p.setViewportSize({width,height:1024});
        const posto = await p.locator('.il-strumenti-progetto .il-toggle').boundingBox();
        for (const nome of ['Leggi','Evidenzia','Mappa']) {
            const b = p.locator('.il-strumenti-progetto').getByRole('button',{name:nome,exact:true});
            const raggiungibile = await b.evaluate(n => {
                const r = n.getBoundingClientRect();
                return n.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
            });
            assert.ok(raggiungibile,nome+' a '+width);
            assert.deepEqual(await b.boundingBox(),posto);
            // Anche i 10 px nominali si perdevano quando il titolo spingeva le azioni.
            const spazi = await p.locator('.il-toggle:visible').evaluateAll(bottoni=>bottoni.map(b=>{
                const r = b.getBoundingClientRect();
                const etichette = [...b.children].map(n=>n.getBoundingClientRect());
                return [Math.min(...etichette.map(e=>e.left-r.left)),Math.min(...etichette.map(e=>r.right-e.right))];
            }));
            assert.ok(spazi.flat().every(px=>Math.abs(px-10)<.1),nome+' a '+width+' px, spazi '+spazi);
            const percorso = p.locator('.il-lettura .mn-briciole');
            assert.ok(await percorso.evaluate(n=>n.scrollWidth <= n.clientWidth+1),'Pagina a '+width);
            await b.tap();
        }
    }
    assert.deepEqual(p.errori,[]);
});

test('La conferma lascia visibile la parola evidenziata sul bordo inferiore della foto',conChrome,async t=>{
    const p = await leggi(t);
    await pulsante(p,'Parole').tap();
    assert.equal(await p.locator('.il-raccolta .il-aiuto').innerText(),'Nessuna parola chiave.');
    await p.keyboard.press('Escape');
    await p.locator('.il-lettura .il-cabina').tap();
    await scegliInBolla(p.getByRole('combobox',{name:'Zoom della foto'}),'2.5');
    await pulsante(p,'Fatto').tap();
    await avanza(p,'Leggi');
    await aggiornaMisure(p);
    const distanza = await p.getByRole('region',{name:'Fotografia'}).evaluate(area => {
        const img = area.querySelector('img');
        // Il punto su «Disegna» deve essere appena sopra il bordo prima della conferma.
        area.scrollTop = img.offsetTop + img.clientHeight * .545 - area.clientHeight + 21;
        return area.getBoundingClientRect().bottom - img.getBoundingClientRect().top - img.clientHeight * .545;
    });
    assert.ok(distanza >= 0 && distanza <= 28);
    await tocca(p,.19,.545);
    await aggiornaMisure(p);
    const tratto = await p.locator('.il-foto .il-in-corso').boundingBox();
    const zona = await p.locator('.il-originale').boundingBox();
    assert.ok(tratto.y >= zona.y && tratto.y+tratto.height <= zona.y+zona.height);
    assert.equal(await p.getByLabel('Parola chiave',{exact:true}).inputValue(),'Disegna');
    await pulsante(p,'Annulla').tap();
    assert.equal(await p.locator('.il-palette').isVisible(),false);
    assert.deepEqual(p.errori,[]);
});

test('La foto al 100% segue l’altezza in orizzontale e la larghezza in verticale', conChrome, async t => {
    const p = await leggi(t,{scelte:['Più pagine'], width:1366, height:1024});
    const area = p.getByRole('region',{name:'Fotografia'});
    async function controlla(dimensione, scala = 1) {
        await aggiornaMisure(p);
        const misura = await area.evaluate(el => {
            const img = el.querySelector('img');
            return [el.clientWidth, el.clientHeight, img.clientWidth, img.clientHeight,
                img.naturalWidth / img.naturalHeight];
        });
        const [w,h,iw,ih,proporzione] = misura;
        assert.ok(Math.abs(iw / ih - proporzione) < .01, 'La foto mantiene le proporzioni');
        const [misurata, attesa] = dimensione === 'altezza' ? [ih,h] : [iw,w];
        assert.ok(Math.abs(misurata - attesa * scala) <= 2, dimensione + ': ' + misura.join(', '));
    }
    await controlla('altezza');
    await p.setViewportSize({width:1024, height:1366});
    await controlla('larghezza');
    await pulsante(p,'Pagina successiva').tap();
    await vista(p,'Mista');
    await controlla('larghezza');
    await p.setViewportSize({width:1366, height:1024});
    await controlla('altezza');
    await pulsante(p,'Apri la Cabina di Leggi').tap();
    await scegliInBolla(p.getByRole('combobox',{name:'Zoom della foto'}),'1.25');
    await pulsante(p,'Fatto').tap();
    await controlla('altezza',1.25);
    assert.deepEqual(p.errori,[]);
});

test('Il pinch ingrandisce e riduce la foto senza selezionare o leggere una zona', conChrome, async t => {
    const p = await leggi(t);
    const originale = p.locator('.il-originale');
    const foto = p.locator('.il-foto img');
    await pulsante(p,'Zona').tap();
    await aggiornaMisure(p);
    const prima = (await foto.boundingBox()).width;
    const cdp = await p.context().newCDPSession(p);
    const box = await originale.boundingBox();
    const x = Math.round(box.x + box.width / 2), y = Math.round(box.y + box.height / 2);
    const dita = distanza => [{id:1,x:x-distanza,y},{id:2,x:x+distanza,y}];
    const pinch = async (da,a) => {
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:dita(da)});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:dita(a)});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    };
    await pinch(38,75);
    assert.ok((await foto.boundingBox()).width > 1.6 * prima);
    assert.equal(await p.locator('.il-rettangolo').isVisible(),false);
    assert.deepEqual(await voce(p),[]);
    await pinch(75,38);
    await aggiornaMisure(p);
    assert.ok(Math.abs((await foto.boundingBox()).width - prima) < 12);
    assert.deepEqual(p.errori,[]);
});

test('Tocco sul foglio, parola in evidenza nelle due viste, pausa, ripresa e ripetizione', conChrome, async t => {
    const p = await leggi(t);
    await tocca(p, .21, .18);
    assert.deepEqual(await voce(p), ['Il vento trasporta i semi leggeri.']);
    await p.evaluate(() => provaFoglio.ultima.onboundary({charIndex: 3, name:'word'}));
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-testo [aria-current=true]').innerText(), 'vento');
    const posizione = await p.locator('.il-foto .il-evidenza').boundingBox();
    const pagina = await p.locator('.il-foto img').boundingBox();
    assert.ok(posizione.x > pagina.x + pagina.width * .10 && posizione.x < pagina.x + pagina.width * .18);
    await pulsante(p, 'Pausa').tap();
    assert.equal(await p.evaluate(() => provaFoglio.parlando), false);
    await pulsante(p, 'Riprendi').tap();
    assert.equal((await voce(p)).at(-1), 'vento trasporta i semi leggeri.');
    await pulsante(p, 'Ripeti frase').tap();
    assert.equal((await voce(p)).at(-1), 'Il vento trasporta i semi leggeri.');
    await vista(p,'Testo');
    await p.locator('.il-testo').getByText('Conta', {exact:true}).tap();
    assert.equal((await voce(p)).at(-1), '6. Conta i frutti sul ramo.');
    assert.deepEqual(p.errori, []);
    assert.deepEqual(p.esterne, []);
});

test('Più pagine, uscita protetta dal menu e chiusura temporanea senza lasciare la voce accesa', conChrome, async t => {
    const p = await leggi(t, {scelte:['Più pagine','Guida vocale','Modalità verifica']});
    const op = await p.evaluate(() => provaFoglio.opzioni[0]);
    assert.ok(op.voce && op.multipla && op.verifica);
    await pulsante(p, 'Ascolta').tap();
    assert.equal((await voce(p)).at(-1), 'I semi in viaggio');
    await pulsante(p, 'Pagina successiva').tap();
    assert.equal(await p.evaluate(() => provaFoglio.parlando), false);
    await p.locator('.il-box .mn-briciole').getByText('Pagina 2').waitFor();
    await pulsante(p, 'Ascolta').tap();
    assert.equal((await voce(p)).at(-1), 'La germinazione');
    await scegli(p, 'Studia');
    await pulsante(p, 'Resta qui').tap();
    assert.equal(await radice(p).innerText(), 'Leggi');
    await p.keyboard.press('Escape');
    await pulsante(p, 'Chiudi lettura').tap();
    assert.equal(await p.evaluate(() => provaFoglio.parlando), false);
    assert.equal(await p.locator('.il-box').count(), 0);
    assert.equal(await radice(p).innerText(), 'Studia');
    assert.deepEqual(p.errori, []);
});

test('Una pagina senza testo conserva la foto e si può rifare', conChrome, async t => {
    const p = await leggi(t, {caso:'vuota'});
    assert.ok(await p.locator('.il-foto img').isVisible());
    assert.ok(await pulsante(p, 'Ascolta').isDisabled());
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    await avanza(p,'Mappa');
    assert.match(await p.locator('.il-indizio').innerText(),/Non riconosco il testo/);
    await p.evaluate(() => { provaFoglio.caso = 'buona'; });
    await azioneFoto(p,'Rifai foto');
    await pulsante(p, 'Ascolta').tap();
    assert.equal((await voce(p)).at(-1), 'I semi in viaggio');
    assert.equal(await p.locator('.il-foto img').count(), 1);
    assert.deepEqual(p.errori, []);
});

test('Una parola con pressione lunga o con tocco semplice. Scorrere non avvia la voce', conChrome, async t => {
    const p = await leggi(t);
    const b = await p.locator('.il-foto img').boundingBox();
    const x = b.x + b.width * .148, y = b.y + b.height * .18;
    await p.mouse.move(x,y);
    await p.mouse.down();
    await p.mouse.move(x + 42, y + 8);
    await p.mouse.up();
    assert.deepEqual(await voce(p), []);
    await p.mouse.move(x,y);
    await p.mouse.down();
    await p.waitForTimeout(570);
    await p.mouse.up();
    assert.deepEqual(await voce(p), ['vento']);
    await vista(p,'Testo');
    await pulsante(p, 'Frasi').tap();
    await p.locator('.il-parola').getByText('trasporta', {exact:true}).tap();
    assert.deepEqual(await voce(p), ['vento','trasporta']);
    await pulsante(p, 'Parola').tap();
    await p.locator('.il-parola').getByText('trasporta', {exact:true}).tap();
    assert.match((await voce(p)).at(-1), /^Il vento/);
    assert.deepEqual(p.errori, []);
});

test('Zona legge solo le parole racchiuse e offre due tocchi come alternativa al trascinamento', conChrome, async t => {
    const p = await leggi(t);
    await pulsante(p, 'Zona').tap();
    await tocca(p, .075, .155);
    await tocca(p, .211, .201);
    assert.deepEqual(await voce(p), ['Il vento']);
    await pulsante(p, 'Zona').tap();
    const b = await p.locator('.il-foto img').boundingBox();
    // Il margine destro cade nello spazio fra «seme» e «cerca».
    await p.mouse.move(b.x + .27 * b.width, b.y + .202 * b.height);
    await p.mouse.down();
    await p.mouse.move(b.x + .075 * b.width, b.y + .241 * b.height, {steps:5});
    await p.mouse.up();
    assert.equal((await voce(p)).at(-1), 'Ogni seme');
    assert.equal((await voce(p)).length, 2);
    await pulsante(p, 'Zona').tap();
    await tocca(p, .73, .05);
    await tocca(p, .89, .08);
    assert.equal((await voce(p)).length, 2);
    assert.match(await p.locator('.il-indizio').innerText(), /non trovo testo/i);
    assert.deepEqual(p.errori, []);
});

test('La Cabina di Biblioteca cambia il carattere di ogni parola in Testo e Mista, anche dopo la riapertura', conChrome, async t => {
    const p = await avvia(t);
    await scegli(p,'Leggi');
    await pulsante(p,'Fotografa').tap();
    await p.locator('.il-foto img').waitFor();
    await scegli(p,'Biblioteca');
    const apri = async () => {
        await p.locator('.il-libro .il-titolo').tap();
        await vista(p,'Testo');
    };
    const scegliFont = async id => {
        await pulsante(p,'Apri la Cabina di Biblioteca').tap();
        await scegliInBolla(p.getByRole('combobox',{name:'Carattere del testo'}),id);
        await pulsante(p,'Fatto').tap();
    };
    const verifica = async famiglia => {
        await p.locator('.il-parola').first().waitFor();
        const risultato = await p.evaluate(async () => {
            await document.fonts.ready;
            const nome = n => getComputedStyle(n).fontFamily.split(',')[0].replace(/['"]/g,'');
            const righe = [...document.querySelectorAll('.il-brano, .il-paragrafo, .il-riga, .il-parola')];
            return { famiglie:[...new Set(righe.map(nome))], esterno:nome(document.body),
                larghezza:document.querySelector('.il-riga').getBoundingClientRect().width };
        });
        assert.deepEqual(risultato.famiglie,[famiglia || risultato.esterno]);
        assert.equal(risultato.esterno,origine);
        return risultato.larghezza;
    };
    const origine = await p.evaluate(() => getComputedStyle(document.body).fontFamily.split(',')[0].replace(/['"]/g,''));
    await scegliFont('space-mono');
    await apri();
    const mono = await verifica('Space Mono');
    await vista(p,'Mista');
    await pulsante(p,'Riga').tap();
    await scegliFont('testme-sans');
    const sans = await verifica('TM Sans');
    assert.ok(Math.abs(mono-sans)>2);
    const luce = await p.locator('.il-luce').boundingBox();
    const parola = await p.locator('.il-parola').first().boundingBox();
    assert.ok(luce.y <= parola.y && luce.y + luce.height >= parola.y + parola.height - 1);
    await p.reload();
    await scegli(p,'Biblioteca');
    await apri();
    await verifica('TM Sans');
    await scegliFont('');
    await verifica();
    assert.deepEqual(p.errori,[]);
});

test('La riga segue la voce e le preferenze di carattere, spaziatura, zoom e contrasto durano fra pagine', conChrome, async t => {
    const p = await leggi(t, {scelte:['Più pagine'],width:820,height:1180});
    const foto = p.locator('.il-foto img');
    const w = (await foto.boundingBox()).width;
    await vista(p,'Mista');
    await pulsante(p, 'Apri la Cabina di Leggi').tap();
    await scegliInBolla(p.getByRole('combobox', {name:'Carattere del testo', exact:true}),'space-mono');
    await scegliInBolla(p.getByRole('combobox', {name:'Dimensione del testo', exact:true}),'32');
    await p.getByLabel('Spaziatura ampia', {exact:true}).check();
    await p.getByLabel('Contrasto della foto', {exact:true}).check();
    await scegliInBolla(p.getByRole('combobox', {name:'Zoom della foto', exact:true}),'1.5');
    await pulsante(p, 'Fatto').tap();
    assert.ok((await foto.boundingBox()).width > w * 1.4);
    await pulsante(p, 'Riga').tap();
    await pulsante(p, 'Ascolta').tap();
    await p.evaluate(() => provaFoglio.ultima.onend());
    await p.evaluate(() => provaFoglio.ultima.onboundary({charIndex: 9, name:'word'}));
    assert.equal(await p.locator('.il-testo [aria-current=true]').innerText(), 'trasporta');
    const luce = await p.locator('.il-testo .il-luce').boundingBox();
    const v = await p.locator('.il-testo [aria-current=true]').boundingBox();
    assert.ok(luce.y <= v.y && luce.y + luce.height >= v.y + v.height - 1);
    await pulsante(p, 'Pagina successiva').tap();
    const stile = await p.locator('.il-parola').first().evaluate(e => {
        const s = getComputedStyle(e); return [s.fontFamily, s.fontSize, s.letterSpacing];
    });
    assert.match(stile[0], /Space Mono/i);
    assert.equal(stile[1], '32px');
    assert.ok(parseFloat(stile[2]) >= 2);
    assert.match(await foto.evaluate(e => getComputedStyle(e).filter), /contrast/);
    assert.deepEqual(p.errori, []);
});

test('Un dubbio mostra il ritaglio originale accanto al testo e permette di ritrovarlo sul foglio', conChrome, async t => {
    const p = await leggi(t, {caso:'dubbio'});
    await vista(p,'Testo');
    await pulsante(p, 'Da controllare · 1').tap();
    const confronto = p.locator('.il-confronto');
    assert.ok(await confronto.locator('img').isVisible());
    assert.match(await confronto.innerText(), /7\. Cerchia i frutti che NON hanno semi/);
    await pulsante(p, 'Mostra sul foglio').tap();
    assert.ok(await p.locator('.il-foto img').isVisible());
    assert.ok(await p.locator('.il-riga-foto').isVisible());
    assert.deepEqual(await voce(p), []);
    assert.deepEqual(p.errori, []);
});

test('Una nuova foto non sostituisce una pagina leggibile se si annulla, anche dopo la rotazione', conChrome, async t => {
    const p = await leggi(t, {scelte:['Più pagine']});
    await pulsante(p, 'Pagina successiva').tap();
    await p.setViewportSize({width:768, height:1024});
    await azioneFoto(p,'Rifai foto');
    await pulsante(p, 'Tieni questa pagina').tap();
    assert.equal(await p.evaluate(() => provaFoglio.opzioni.length), 1);
    await p.evaluate(() => { provaFoglio.caso = 'annulla'; });
    await azioneFoto(p,'Rifai foto');
    await pulsante(p, 'Fotografa di nuovo').tap();
    assert.equal(await p.evaluate(() => provaFoglio.opzioni.length), 2);
    await pulsante(p, 'Ascolta').tap();
    assert.equal((await voce(p)).at(-1),'La germinazione');
    assert.equal(await p.locator('.il-box').evaluate(box => [...box.querySelectorAll('button:not([hidden])')]
        .filter(e => e.offsetWidth).every(e => {
            const r = e.getBoundingClientRect();
            return r.width >= 44 && r.height >= 44 && r.right <= innerWidth + .1 && r.bottom <= innerHeight + .1;
        })),true);
    assert.equal(await p.locator('#toast-container').isVisible(),false);
    assert.deepEqual(p.errori, []);
});

test('Testo e Mista riuniscono le righe del libro. Voce e due tratti sulla foto restano sulla parola intera dopo riapertura',conChrome,async t=>{
    const p=await avvia(t,{caso:'libro'});
    await scegli(p,'Leggi');
    const premi=nome=>pulsante(p,nome).tap();
    await premi('Fotografa');
    await vista(p,'Testo');
    const blocchi=p.locator('.il-paragrafo');
    await blocchi.first().waitFor();
    assert.deepEqual(await blocchi.allTextContents(),['Le piante','La fotosintesi usa la luce.','Il suolo ospita radici.']);
    await vista(p,'Mista');
    const concetto=p.locator('.il-parola').getByText('fotosintesi',{exact:true});
    await premi('Frasi');
    await concetto.tap();
    assert.equal(await p.evaluate(()=>provaFoglio.audio.at(-1)),'fotosintesi');
    await avanza(p,'Leggi');
    await concetto.tap();
    await premi('Aggiungi parola');
    assert.equal(await p.locator('.il-tratto').count(),2);
    await p.getByRole('status').filter({hasText:/^Salvata$/}).waitFor();
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').first().tap();
    await premi('Parole');
    await premi('Mostra fotosintesi a pagina 1');
    await vista(p,'Mista');
    assert.equal(await concetto.getAttribute('aria-current'),'true');
    assert.equal(await p.locator('.il-tratto').count(),2);
    assert.deepEqual(p.errori,[]);
});

test('La Cabina separa i filtri delle prossime acquisizioni dal confronto sulla pagina aperta', conChrome, async t => {
    const p = await avvia(t,{caso:'pulizia', pdf:true});
    const premi = n => pulsante(p,n).tap();
    const check = name => p.getByRole('checkbox',{name,exact:true});
    const retro = check('Riduci il testo del retro'), apple = check('Correggi ombre e contrasto con Apple');
    const originale = check('Mostra originale');
    const grigio = () => p.locator('.il-foto img').evaluate(async img => {
        await img.decode();
        const c = document.createElement('canvas').getContext('2d');
        c.drawImage(img,0,0);
        return c.getImageData(16,16,1,1).data[0];
    });
    await scegli(p,'Leggi');
    await premi('Apri la Cabina di Leggi');
    assert.equal(await originale.count(),0);
    assert.ok(await retro.isChecked() && await apple.isChecked());
    await retro.uncheck();
    await premi('Fatto');
    await premi('Fotografa');
    assert.ok(await grigio() > 245);
    assert.deepEqual(await p.evaluate(()=>provaFoglio.opzioni.map(o=>[o.debleed,o.documento])),[[false,true]]);
    await vista(p,'Mista');
    await premi('Apri la Cabina di Leggi');
    await originale.check();
    await apple.uncheck();
    await premi('Fatto');
    assert.ok(await grigio() < 155);
    await premi('Ascolta');
    assert.equal(await p.evaluate(()=>provaFoglio.audio.at(-1)),'I semi in viaggio');
    await avanza(p,'Leggi');
    await p.locator('.il-parola').getByText('viaggio',{exact:true}).tap();
    await premi('Aggiungi parola');
    await p.getByRole('status').filter({hasText:/^Salvata$/}).waitFor();
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro .il-titolo').tap();
    assert.ok(await grigio() > 245);
    await premi('Apri la Cabina di Biblioteca');
    assert.ok(!await retro.isChecked() && !await apple.isChecked() && !await originale.isChecked());
    await originale.check();
    await premi('Fatto');
    assert.ok(await grigio() < 155);
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola.il-marcata').innerText(),'viaggio');
    await premi('Apri la Cabina di Biblioteca');
    await originale.uncheck();
    await retro.check();
    await premi('Fatto');
    assert.ok(await grigio() > 245);
    await scegli(p,'Biblioteca');
    await premi('Importa PDF');
    await premi('Scegli da File');
    await p.locator('.il-foto img').waitFor();
    assert.deepEqual(await p.evaluate(()=>provaFoglio.filtriPDF),{debleed:true,documento:false});
    await premi('Apri la Cabina di Biblioteca');
    assert.equal(await originale.count(),0);
    await premi('Fatto');
    await premi('Pagina successiva');
    await premi('Apri la Cabina di Biblioteca');
    await originale.check();
    await premi('Fatto');
    assert.ok(await grigio() < 155);
    assert.deepEqual(p.esterne,[]);
    assert.deepEqual(p.errori,[]);
});
