const {test} = require('node:test');
const assert = require('node:assert/strict');
const {avvia} = require('../tools/inquadra/banco.cjs');
const conChrome = {skip:process.env.MAPPAI_TEST_IPAD !== '1'};
async function albero(t,senzaPicker=false) {
    const p = await avvia(t,{width:1366,height:1024,senzaPicker});
    await p.locator('[data-nav]').filter({hasText:'Sistema Albero'}).tap();
    await p.getByRole('button',{name:'Mappa',exact:true}).first().tap();
    const nodo = p.locator('#studio-svg g[data-op]').filter({hasText:'Apparato radicale'}).first();
    await nodo.waitFor();
    return {p,nodo,menu:p.locator('#sv-ctxmenu')};
}

async function raggiungibile(menu,azione) {
    const ok = await azione.evaluate(b => {
        const r = b.getBoundingClientRect();
        return r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight &&
            b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    });
    assert.ok(ok, 'Il comando deve essere toccabile senza scorrere la pagina');
    assert.ok(await menu.evaluate(m => {
        const r = m.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.bottom <= innerHeight && r.right <= innerWidth &&
            getComputedStyle(m).position !== 'static';
    }));
}

test('Studia. Le briciole restano sulla console anche su iPadOS senza ::picker',conChrome,async t=>{
    const p=await avvia(t,{width:1366,height:1024,senzaPicker:true});
    for (const nome of ['Biblioteca','Studia']) {
        const apri=p.locator('.mn-briciole__l--menu').last();
        const altezza=()=>p.locator('.mm-box--console:visible').last().evaluate(n=>n.querySelector('.mm-body').clientHeight);
        const h=await altezza();
        await apri.tap();
        const menu=p.locator('.mn-bric-menu[role=menu]');
        await menu.waitFor();
        const azione=menu.getByRole('menuitemradio',{name:nome,exact:true});
        await raggiungibile(menu,azione);
        assert.equal(await altezza(),h);
        const r=await apri.boundingBox(), m=await menu.boundingBox();
        assert.ok(Math.abs(r.y+r.height-m.y)<10 && Math.abs(r.x-m.x)<10);
        await azione.tap();
        await p.waitForFunction(n=>[...document.querySelectorAll('.mn-briciole__l--menu')].at(-1)?.innerText===n,nome);
    }
    assert.deepEqual(p.errori,[]);
});

test('Studia, Albero. Il tocco sul testo apre il menu e la lettura del nodo scelto',conChrome,async t=>{
    const {p,nodo,menu} = await albero(t);
    await nodo.locator('tspan').first().tap();
    await menu.getByRole('button',{name:'Leggi ad alta voce'}).waitFor({timeout:1400});
    assert.match(await menu.innerText(),/Apparato radicale/);
    assert.equal(await menu.getByRole('button',{name:'Lettura veloce'}).count(),1);
    assert.equal(await menu.getByRole('button',{name:/Modifica|Elimina/}).count(),0);
    const lettura = menu.getByRole('button',{name:'Leggi ad alta voce'});
    await raggiungibile(menu,lettura);
    await lettura.tap();
    await p.locator('#mai-tts-float').waitFor();
    assert.match(await p.locator('#mai-tts-float').innerText(),/Apparato radicale/i);
    assert.equal(await menu.count(),0);
    assert.deepEqual(p.errori,[]);
});

test('Studia, Albero. Comandi visibili sul cartoncino anche su iPadOS senza ::picker',conChrome,async t=>{
    const {p,nodo,menu} = await albero(t,true);
    await nodo.tap();
    await menu.waitFor();
    const ascolta = menu.getByRole('button',{name:'Leggi ad alta voce'});
    await raggiungibile(menu,ascolta);
    assert.equal(await p.evaluate(()=>document.body.scrollHeight),1024);
    await ascolta.tap();
    await p.locator('#mai-tts-float').waitFor();
    assert.deepEqual(p.errori,[]);
});

test('Studia, Albero. Pressione lunga, trascinamento, zoom e annullamento restano gesti distinti',conChrome,async t=>{
    const {p,nodo,menu} = await albero(t);
    const cdp=await p.context().newCDPSession(p);
    const invia=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    async function punto() {
        // Durante la centratura la carta può muoversi. Ricontrolliamo il
        // bersaglio a ogni gesto, inclusi quelli che non devono aprire nulla.
        const rect=nodo.locator('rect');
        await nodo.tap({trial:true});
        const r=await rect.boundingBox();
        const x=Math.round(r.x+10), y=Math.round(r.y+10);
        assert.ok(await nodo.evaluate((n,[x,y])=>n.contains(document.elementFromPoint(x,y)),[x,y]));
        return {x,y,id:1};
    }
    await invia('touchStart',await punto());
    await invia('touchCancel');
    await p.waitForTimeout(520);
    assert.equal(await menu.count(),0);
    const a=await punto();
    await invia('touchStart',a,{...a,x:a.x+64,id:2});
    await p.waitForTimeout(520);
    await invia('touchEnd');
    assert.equal(await menu.count(),0);
    const b=await punto();
    await invia('touchStart',b);
    await invia('touchMove',{...b,x:b.x-54});
    await invia('touchEnd');
    assert.equal(await menu.count(),0);
    await invia('touchStart',await punto());
    await menu.waitFor({timeout:1600});
    await invia('touchEnd');
    assert.equal(await menu.getByText('Lettura veloce').count(),1);
    await p.keyboard.press('Escape');
    assert.equal(await menu.count(),0);
    await p.locator('#card-btn-layout').tap();
    await p.waitForFunction(()=>window.MappAIStudioView.profile().mode==='fasci');
    await p.locator('#studio-svg g[data-op]').first().tap();
    await menu.getByRole('button',{name:'Descrizione'}).waitFor();
    await p.keyboard.press('Escape');
    assert.equal(await menu.count(),0);
    assert.deepEqual(p.errori,[]);
});
