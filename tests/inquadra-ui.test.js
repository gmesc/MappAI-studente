const { test } = require('node:test');
const assert = require('node:assert/strict');
const { avvia, vista, azioneFoto } = require('../tools/inquadra/banco.cjs');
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
            else assert.ok(await barra.getByRole('button',{name:'Cestino'}).isVisible());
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

test('In orizzontale e verticale la voce è in fondo a destra e le due azioni sulla foto sono distinte', conChrome, async t => {
    const p = await leggi(t,{scelte:['Più pagine']});
    for (const [width,height] of [[1180,820],[768,1024]]) {
        await p.setViewportSize({width,height});
        const comandi = p.locator('.il-comandi');
        const barra = await comandi.boundingBox();
        const foto = await pulsante(p,'Foto').boundingBox();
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
    await pulsante(p,'Evidenzia').tap();
    await pulsante(p,'Pagina successiva').tap();
    assert.ok(await pulsante(p,'Lettura').isVisible());
    assert.ok(await pulsante(p,'Nuova area').isVisible());
    await pulsante(p,'Lettura').tap();
    assert.ok(await pulsante(p,'Ascolta').isVisible());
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

test('La testata cambia icona e apre la Cabina della sezione con gli stessi controlli di lettura', conChrome, async t => {
    const p = await leggi(t,{width:820,height:1180});
    const testata = p.locator('.il-box.il-lettura > .mm-head');
    const cabinaLeggi = testata.getByRole('button',{name:'Apri la Cabina di Leggi'});
    assert.equal(await cabinaLeggi.locator('.lucide-scan').count(),1);
    await cabinaLeggi.tap();
    await p.getByRole('combobox',{name:'Dimensione del testo'}).selectOption('32');
    await pulsante(p,'Fatto').tap();
    assert.deepEqual(await testata.locator('.il-azioni-lettura').getByRole('button').allInnerTexts(),
        ['Evidenzia','Parole','Mappa','Salva']);
    assert.equal(await testata.locator('.mm-close').isVisible(),false);
    await scegli(p,'Biblioteca');
    const cabinaBiblioteca = p.getByRole('button',{name:'Apri la Cabina di Biblioteca'});
    await cabinaBiblioteca.locator('.lucide-library').waitFor();
    assert.equal(await pulsante(p,'Aspetto').count(),0);
    await cabinaBiblioteca.tap();
    assert.equal(await p.getByRole('combobox',{name:'Dimensione del testo'}).inputValue(),'32');
    assert.equal(await p.getByRole('combobox',{name:'Zoom della foto'}).count(),1);
    await pulsante(p,'Fatto').tap();
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    await testata.getByText('Salvata',{exact:true}).waitFor();
    assert.deepEqual(p.errori,[]);
});

test('Evidenzia libera il foglio e sospende i comandi e i segni della lettura', conChrome, async t => {
    const p = await leggi(t);
    await vista(p,'Mista');
    await tocca(p, .19, .18);
    await p.evaluate(() => provaFoglio.ultima.onboundary({charIndex:3,name:'word'}));
    assert.ok(await p.locator('.il-foto .il-evidenza').isVisible());
    const evidenzia = pulsante(p,'Evidenzia');
    const larghezza = (await evidenzia.boundingBox()).width;
    await evidenzia.tap();
    const lettura = pulsante(p,'Lettura');
    assert.ok(await lettura.isVisible());
    assert.equal(await lettura.getAttribute('aria-pressed'),'true');
    assert.equal((await lettura.boundingBox()).width,larghezza);
    assert.deepEqual(await lettura.evaluate(n=>[getComputedStyle(n).paddingLeft,getComputedStyle(n).paddingRight]),['10px','10px']);
    assert.ok(await lettura.locator('.lucide-glasses').isVisible());
    const penne = p.getByRole('complementary',{name:'Evidenziatori'});
    assert.deepEqual(await penne.getByRole('button').allInnerTexts(),['Da sistemare','Nuova area']);
    assert.equal(await pulsante(p,'Fine').count(),0);
    assert.equal(await pulsante(p,'Frasi').count(),0);
    assert.equal(await pulsante(p,'Mista').count(),0);
    assert.equal(await pulsante(p,'Ripeti frase').count(),0);
    assert.equal(await p.locator('.il-foto .il-evidenza').isVisible(),false);
    assert.equal(await p.locator('.il-testo [aria-current]').count(),0);
    await p.locator('.il-testo .il-parola').getByText('vento',{exact:true}).tap();
    assert.equal(await p.getByRole('textbox',{name:'Parola chiave'}).inputValue(),'vento');
    await pulsante(p,'Aggiungi parola').tap();
    assert.ok(await p.locator('.il-foto .il-tratto').first().isVisible());
    await lettura.tap();
    assert.equal(await penne.count(),0);
    assert.ok(await pulsante(p,'Frasi').isVisible());
    assert.equal(await evidenzia.getAttribute('aria-pressed'),'false');
    assert.deepEqual(p.errori,[]);
});

test('Con una lettura dal titolo lungo la pagina e i comandi restano visibili anche in finestra stretta', conChrome, async t => {
    const p = await leggi(t);
    await pulsante(p,'Salva').tap();
    await p.getByLabel('Titolo della lettura').fill('Storia delle antiche civiltà del Mediterraneo e dell’Asia Minore');
    await pulsante(p,'Salva sul dispositivo').tap();
    await p.locator('.il-salvata').waitFor();
    for (const width of [820,768,564]) {
        await p.setViewportSize({width,height:1024});
        for (const nome of ['Evidenzia','Lettura']) {
            const b = pulsante(p,nome);
            const raggiungibile = await b.evaluate(n => {
                const r = n.getBoundingClientRect();
                return n.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
            });
            assert.ok(raggiungibile,nome+' a '+width);
            const percorso = p.locator('.il-lettura .mn-briciole');
            assert.ok(await percorso.evaluate(n=>n.scrollWidth <= n.clientWidth+1),'Pagina a '+width);
            await b.tap();
        }
    }
    assert.deepEqual(p.errori,[]);
});

test('Il pinch ingrandisce e riduce la foto senza selezionare o leggere una zona', conChrome, async t => {
    const p = await leggi(t);
    const originale = p.locator('.il-originale');
    const foto = p.locator('.il-foto img');
    const prima = (await foto.boundingBox()).width;
    await pulsante(p,'Zona').tap();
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

test('La riga segue la voce e le preferenze di carattere, spaziatura, zoom e contrasto durano fra pagine', conChrome, async t => {
    const p = await leggi(t, {scelte:['Più pagine'],width:820,height:1180});
    const foto = p.locator('.il-foto img');
    const w = (await foto.boundingBox()).width;
    await vista(p,'Mista');
    await pulsante(p, 'Apri la Cabina di Leggi').tap();
    await p.getByRole('combobox', {name:'Carattere del testo', exact:true}).selectOption('atkinson');
    await p.getByRole('combobox', {name:'Dimensione del testo', exact:true}).selectOption('32');
    await p.getByLabel('Spaziatura ampia', {exact:true}).check();
    await p.getByLabel('Contrasto della foto', {exact:true}).check();
    await p.getByRole('combobox', {name:'Zoom della foto', exact:true}).selectOption('1.5');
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
    assert.match(stile[0], /atkinson/i);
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
