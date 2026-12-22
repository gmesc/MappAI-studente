const { test } = require('node:test');
const assert = require('node:assert/strict');
const { avvia, ricarica, vista, avanza, azioneFoto, pluginFoto, scegliInBolla } = require('../tools/inquadra/banco.cjs');
const suIPad = {skip: process.env.MAPPAI_TEST_IPAD !== '1'};
const bottone = (p,name) => p.getByRole('button',{name,exact:true}).last();
const premi = (p,name) => bottone(p,name).tap();
const slider = (p,name) => p.getByRole('slider',{name,exact:true});
const imposta = (p,nome,v) => slider(p,nome).fill(String(v));
const retro = 'Riduzione del retro', apple = 'Ombre e contrasto';
const lavoro = '.il-foto img', anteprima = 'img[alt="Anteprima della pagina"]';

async function apri(p, nome) {
    await p.locator('.mn-briciole__l--menu').last().tap();
    await p.getByRole('menuitemradio',{name:nome,exact:true}).tap();
}
async function foto(t, opzioni = {}) {
    const p = await avvia(t,{caso:'regola',...opzioni});
    await p.evaluate(pluginFoto);
    await apri(p,'Leggi');
    await premi(p,'Fotografa');
    await p.locator(lavoro).waitFor();
    return p;
}
async function tono(p,sel,atteso) {
    await p.waitForFunction(({sel,atteso})=>{
        const img = document.querySelector(sel);
        if (!img?.complete || !img.naturalWidth) return false;
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.drawImage(img,0,0);
        return Math.abs(ctx.getImageData(16,16,1,1).data[0]-atteso) <= 2;
    },{sel,atteso},{timeout:6000});
}

test('Cabina · solo l’ultima anteprima è visibile. Confronto e annullamento lasciano intatta la pagina',suIPad,async t=>{
    const p = await foto(t);
    await azioneFoto(p,'Regola foto');
    await tono(p,anteprima,255);
    assert.equal(await slider(p,retro).inputValue(),'65');
    assert.equal(await slider(p,apple).inputValue(),'42');
    await p.evaluate(()=>{ provaFoglio.attendi = true; });
    await imposta(p,retro,20);
    await p.waitForFunction(()=>!!provaFoglio.sblocca);
    await imposta(p,retro,30);
    await imposta(p,apple,15);
    await p.evaluate(()=>provaFoglio.sblocca());
    await tono(p,anteprima,85);
    await premi(p,'Originale');
    await tono(p,anteprima,136);
    await premi(p,'Originale');
    await tono(p,anteprima,85);
    await premi(p,'Ripristina');
    await tono(p,anteprima,255);
    assert.equal(await slider(p,retro).inputValue(),'65');
    await premi(p,'Annulla');
    await tono(p,lavoro,255);
    const {render,chiusure} = await p.evaluate(()=>({render:provaFoglio.render,chiusure:provaFoglio.chiusure}));
    assert.ok(render.length >= 2 && render.every(op=>op.anteprima && !op.rileggi));
    assert.ok(render.every(op=>JSON.stringify(op).length < 500));
    assert.deepEqual(chiusure,[render[0].sessione]);
    assert.deepEqual(p.errori,[]);
    assert.deepEqual(p.esterne,[]);
});

test('Le intensità della singola foto diventano predefinite soltanto su scelta e persistono alla riapertura',suIPad,async t=>{
    const p = await foto(t,{pdf:true});
    await azioneFoto(p,'Regola foto');
    assert.ok(await bottone(p,'Applica').isDisabled());
    await imposta(p,retro,39);
    await imposta(p,apple,0);
    await p.getByRole('checkbox',{name:'Usa anche per le prossime scansioni'}).check();
    await premi(p,'Applica');
    await tono(p,lavoro,79);
    await azioneFoto(p,'Regola foto');
    await imposta(p,retro,30);
    await imposta(p,apple,12);
    await premi(p,'Applica');
    await tono(p,lavoro,82);
    await ricarica(p);
    await apri(p,'Leggi');
    await premi(p,'Apri la Cabina di Leggi');
    assert.equal(await slider(p,retro).inputValue(),'39');
    assert.equal(await slider(p,apple).inputValue(),'0');
    await imposta(p,apple,35);
    await premi(p,'Fatto');
    await premi(p,'Fotografa');
    await p.locator(lavoro).waitFor();
    const op = await p.evaluate(()=>provaFoglio.opzioni[0]);
    assert.deepEqual([op.retro,op.apple,op.debleed,op.documento],[39,35,true,true]);
    await apri(p,'Biblioteca');
    await premi(p,'Importa PDF');
    await premi(p,'Scegli da File');
    await p.locator(lavoro).waitFor();
    assert.deepEqual(await p.evaluate(()=>provaFoglio.intensitaPDF),[39,35]);
    assert.deepEqual(p.errori,[]);
});

test('La Gomma protegge il rimando alla mappa anche regolando una pagina riaperta',suIPad,async t=>{
    const p = await foto(t,{width:820,height:1180});
    await vista(p,'Mista');
    await avanza(p,'Leggi');
    const vento = p.locator('.il-parola').getByText('vento',{exact:true});
    await vento.tap();
    await premi(p,'Aggiungi parola');
    await premi(p,'Gomma');
    await vento.tap();
    await avanza(p,'Evidenzia');
    await p.getByRole('textbox',{name:'Concetto centrale'}).fill('Viaggio');
    await premi(p,'Avanti');
    await premi(p,'Apri mappa');
    await p.locator('.il-tavola').waitFor();
    await p.getByRole('status').filter({hasText:/^Salvata$/}).waitFor();
    await riapri(p);
    await azioneFoto(p,'Regola foto');
    await p.getByText('Testo e rimandi restano invariati.',{exact:true}).waitFor();
    await imposta(p,apple,8);
    await premi(p,'Applica');
    await tono(p,lavoro,113);
    assert.equal(await p.evaluate(()=>provaFoglio.render.some(o=>o.rileggi)),false);
    await riapri(p);
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    await premi(p,'Mostra vento a pagina 1');
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola[aria-current]').innerText(),'vento');
    assert.equal(await p.locator('.il-tratto').count(),0);
    await premi(p,'Parole');
    await premi(p,'Modifica');
    await premi(p,'Ripristina sottolineatura di vento a pagina 1');
    await premi(p,'Mostra vento a pagina 1');
    assert.equal(await p.locator('.il-parola.il-marcata').innerText(),'vento');
    await tono(p,lavoro,113);
    assert.deepEqual(p.errori,[]);
});

async function riapri(p) {
    await ricarica(p);
    await p.evaluate(pluginFoto);
    await apri(p,'Biblioteca');
    await p.locator('.il-libro .il-titolo').first().tap();
    await p.locator(lavoro).waitFor();
}

test('Applica · conferma la foto e il nuovo OCR insieme e riapre gli stessi valori sulla base iniziale',suIPad,async t=>{
    const p = await foto(t);
    await azioneFoto(p,'Regola foto');
    await imposta(p,retro,18);
    await imposta(p,apple,25);
    await premi(p,'Applica');
    await tono(p,lavoro,83);
    await vista(p,'Testo');
    assert.equal(await p.locator('.il-parola').allTextContents().then(a=>a.join(' ')),'Nuovo testo');
    await premi(p,'Ascolta');
    assert.equal(await p.evaluate(()=>provaFoglio.audio.at(-1)),'Nuovo testo');
    const finali = await p.evaluate(()=>provaFoglio.render.filter(v=>!v.anteprima));
    assert.equal(finali.length,1);
    assert.deepEqual([finali[0].retro,finali[0].apple,finali[0].rileggi,finali[0].lingua],[18,25,true,'it']);
    await riapri(p);
    await tono(p,lavoro,83);
    await azioneFoto(p,'Regola foto');
    assert.equal(await slider(p,retro).inputValue(),'18');
    assert.equal(await slider(p,apple).inputValue(),'25');
    await premi(p,'Originale');
    await tono(p,anteprima,136);
    await imposta(p,retro,38);
    await tono(p,anteprima,103);
    assert.ok(Math.abs(await p.evaluate(()=>provaFoglio.tonoPartenza)-136)<3);
    await premi(p,'Applica');
    await tono(p,lavoro,103);
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola').first().innerText(),'Nuovo');
    assert.deepEqual(p.errori,[]);
    assert.deepEqual(p.esterne,[]);
});

test('Riprova · un errore, un OCR vuoto o una foto incompleta lasciano al sicuro la pagina',suIPad,async t=>{
    const p = await foto(t);
    await azioneFoto(p,'Regola foto');
    await imposta(p,retro,17);
    await tono(p,anteprima,99);
    for (const [guasto,avviso] of [['errore',/Foto invariata/],['vuota',/Testo non riconosciuto/],['corrotta',/Foto invariata/]]) {
        await p.evaluate(k=>{provaFoglio[k]=true;},guasto);
        await premi(p,'Applica');
        await p.locator('.il-regola-stato').filter({hasText:avviso}).waitFor();
        await tono(p,lavoro,255);
        await p.evaluate(k=>{provaFoglio[k]=false;},guasto);
    }
    await premi(p,'Applica');
    await tono(p,lavoro,99);
    assert.deepEqual(p.errori,[]);
});

test('Se finisce lo spazio o la scheda cambia durante la regolazione, foto e preferenze restano intatte',suIPad,async t=>{
    const p = await foto(t);
    await azioneFoto(p,'Regola foto');
    await imposta(p,retro,2);
    await p.getByRole('checkbox',{name:'Usa anche per le prossime scansioni'}).check();
    await p.evaluate(()=>{
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (...args) {
            if (this.name === 'indice') throw new DOMException('Memoria esaurita','QuotaExceededError');
            return put.apply(this,args);
        };
        provaFoglio.ripristina = ()=>{IDBObjectStore.prototype.put=put;};
    });
    await premi(p,'Applica');
    await p.locator('.il-regola-stato').filter({hasText:/Spazio insufficiente/}).waitFor();
    await p.evaluate(async ()=>{
        provaFoglio.ripristina();
        const db = MappAIInquadraArchivio.crea();
        await db.rinomina((await db.lista())[0],'Lettura aggiornata');
    });
    await premi(p,'Applica');
    await p.locator('.il-regola-stato').filter({hasText:/lettura è cambiata/}).waitFor();
    await premi(p,'Annulla');
    await riapri(p);
    await tono(p,lavoro,255);
    await premi(p,'Apri la Cabina di Biblioteca');
    assert.equal(await slider(p,retro).inputValue(),'65');
    await premi(p,'Fatto');
    await vista(p,'Testo');
    assert.equal(await p.locator('.il-parola').getByText('vento',{exact:true}).count(),1);
    assert.deepEqual(p.errori,[]);
});

test('Verifica in inglese · ingrandimento, rotazione, applicazione temporanea e nessuna pagina archiviata',suIPad,async t=>{
    const p = await avvia(t,{lingua:'en',caso:'regola'});
    await p.evaluate(pluginFoto);
    await apri(p,'Read');
    await p.getByRole('checkbox',{name:'Test mode'}).check();
    await premi(p,'Take a photo');
    await azioneFoto(p,'Adjust photo');
    const img = p.locator('.il-regola-area img');
    await img.waitFor();
    const prima = await img.boundingBox();
    await premi(p,'Zoom in');
    assert.ok((await img.boundingBox()).width >= 1.9*prima.width);
    await premi(p,'Fit to window');
    await imposta(p,'Reduce show-through',27);
    await p.setViewportSize({width:820,height:1180});
    await imposta(p,'Shadows and contrast',50);
    await tono(p,'.il-regola-area img',117);
    assert.ok(await p.locator('.il-regola-foto').evaluate(el=>{
        const foto=el.querySelector('.il-regola-area').getBoundingClientRect();
        const comandi=el.querySelector('.il-regola-comandi').getBoundingClientRect();
        return foto.height > 200 && foto.bottom <= comandi.top && el.scrollWidth <= el.clientWidth + 2;
    }));
    await premi(p,'Apply');
    await tono(p,lavoro,117);
    assert.equal(await p.evaluate(async()=> (await MappAIInquadraArchivio.crea().lista()).length),0);
    assert.deepEqual(p.errori,[]);
});

test('PDF con testo, versione precedente a copia unica e pagina scansionata seguono percorsi distinti',suIPad,async t=>{
    const p = await avvia(t,{caso:'regola',pdf:true});
    await p.evaluate(pluginFoto);
    await apri(p,'Biblioteca');
    await premi(p,'Importa PDF');
    await premi(p,'Scegli da File');
    await azioneFoto(p,'Regola foto');
    await p.getByText('Il testo del PDF resta invariato.').waitFor();
    await imposta(p,apple,60);
    await premi(p,'Applica');
    await tono(p,lavoro,100);
    await vista(p,'Mista');
    await p.locator('.il-parola').getByText('vento',{exact:true}).waitFor();
    await premi(p,'Pagina successiva');
    await azioneFoto(p,'Regola foto');
    await imposta(p,retro,40);
    await premi(p,'Applica');
    await tono(p,lavoro,122);
    assert.deepEqual(await p.evaluate(()=>provaFoglio.render.filter(o=>!o.anteprima).map(o=>o.rileggi)),[false,true]);
    await premi(p,'Pagina precedente');
    await tono(p,lavoro,100);
    await p.locator('.il-parola').getByText('vento',{exact:true}).waitFor();
    await ricarica(p);
    await p.evaluate(pluginFoto);
    await apri(p,'Leggi');
    await p.evaluate(()=>{provaFoglio.caso='vecchia';});
    await premi(p,'Fotografa');
    await azioneFoto(p,'Regola foto');
    await p.getByText(/Usi la copia disponibile/).waitFor();
    await imposta(p,apple,30);
    await premi(p,'Applica');
    await tono(p,lavoro,70);
    await riapri(p);
    await azioneFoto(p,'Regola foto');
    await p.getByText(/Usi la copia disponibile/).waitFor();
    await imposta(p,apple,0);
    await premi(p,'Applica');
    await tono(p,lavoro,255);
    assert.equal(await p.evaluate(()=>provaFoglio.render.length),0);
    await riapri(p);
    await tono(p,lavoro,255);
    await vista(p,'Testo');
    await p.locator('.il-parola').getByText('vento',{exact:true}).waitFor();
    assert.deepEqual(p.errori,[]);
});

test('Annullare il riconoscimento scarta il risultato tardivo. Riutilizzare i toni non rilancia Vision',suIPad,async t=>{
    const p = await foto(t);
    await azioneFoto(p,'Regola foto');
    await imposta(p,apple,50);
    await tono(p,anteprima,155);
    await p.evaluate(()=>{ provaFoglio.attendi = true; });
    await premi(p,'Applica');
    await p.waitForFunction(()=>!!provaFoglio.sblocca);
    await premi(p,'Annulla');
    await azioneFoto(p,'Regola foto');
    await p.evaluate(()=>provaFoglio.sblocca());
    await tono(p,anteprima,255);
    await p.getByRole('checkbox',{name:'Usa anche per le prossime scansioni'}).check();
    await premi(p,'Applica');
    await p.locator('.il-finestra-regola').waitFor({state:'detached'});
    assert.equal(await p.evaluate(()=>provaFoglio.render.filter(o=>!o.anteprima).length),1);
    await riapri(p);
    await tono(p,lavoro,255);
    await vista(p,'Testo');
    await p.locator('.il-parola').getByText('vento',{exact:true}).waitFor();
    assert.deepEqual(p.errori,[]);
});

test('Tipo di documento · scelta a bolla, pagina di libro con intensità e ritorno al foglio piano',suIPad,async t=>{
    const p=await avvia(t,{caso:'regola',width:820,height:1180});
    await p.evaluate(pluginFoto);
    await apri(p,'Leggi');
    const tipo=p.getByRole('combobox',{name:'Tipo di documento',exact:true});
    assert.equal(await tipo.innerText(),'Automatico');
    await scegliInBolla(tipo,{label:'Pagina di libro'});
    await imposta(p,'Curvatura del libro',68);
    await premi(p,'Fotografa');
    await p.locator(lavoro).waitFor();
    await premi(p,'Apri la Cabina di Leggi');
    assert.equal(await tipo.innerText(),'Pagina di libro');
    await scegliInBolla(tipo,{label:'Foglio piano'});
    assert.equal(await slider(p,'Curvatura del libro').count(),0);
    await premi(p,'Aggiungi pagina');
    await premi(p,'Pagina precedente');
    const opzioni=await p.evaluate(()=>provaFoglio.opzioni.map(v=>[v.tipo,v.intensita]));
    assert.deepEqual(opzioni,[['libro',68],['piano',0]]);
    assert.deepEqual(p.errori,[]);
});

test('La curvatura segue i cursori e si blocca dopo il primo rimando. La voce usa il nuovo testo',suIPad,async t=>{
    const p = await foto(t);
    await azioneFoto(p,'Regola foto');
    const curva = 'Curvatura del libro';
    await imposta(p,curva,55);
    await tono(p,anteprima,202);
    await premi(p,'Originale');
    await tono(p,anteprima,136);
    await imposta(p,apple,0);
    await imposta(p,retro,0);
    await tono(p,anteprima,95);
    await premi(p,'Applica');
    await tono(p,lavoro,95);
    await riapri(p);
    await premi(p,'Apri la Cabina di Biblioteca');
    assert.equal(await p.getByRole('checkbox',{name:'Mostra originale'}).count(),0);
    await premi(p,'Regola foto');
    assert.equal(await slider(p,curva).inputValue(),'55');
    await imposta(p,curva,0);
    await tono(p,anteprima,136);
    await premi(p,'Annulla');
    await vista(p,'Mista');
    await premi(p,'Riprendi');
    assert.equal(await p.evaluate(()=>provaFoglio.audio.at(-1)),'Nuovo testo');
    await avanza(p,'Leggi');
    await p.locator('.il-parola').getByText('Nuovo',{exact:true}).tap();
    await premi(p,'Aggiungi parola');
    await azioneFoto(p,'Regola foto');
    assert.equal(await slider(p,curva).count(),0);
    await imposta(p,apple,15);
    await premi(p,'Applica');
    await tono(p,lavoro,110);
    const op = await p.evaluate(()=>provaFoglio.render.at(-1));
    assert.deepEqual([op.intensita,op.rileggi],[55,false]);
    assert.deepEqual(JSON.parse(op.conserva),{sinistra:true,basso:0.01,alto:0.02,intensita:55});
    await riapri(p);
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola.il-marcata').innerText(),'Nuovo');
    assert.deepEqual(p.errori,[]);
});

test('In mancanza di una curva affidabile la geometria resta invariata e gli altri filtri funzionano',suIPad,async t=>{
    const p = await foto(t);
    await p.evaluate(()=>{provaFoglio.piana = true;});
    await azioneFoto(p,'Regola foto');
    await imposta(p,'Curvatura del libro',95);
    await p.getByText(/Curvatura non rilevata/).waitFor();
    assert.ok(await bottone(p,'Applica').isDisabled());
    assert.equal(await slider(p,'Curvatura del libro').inputValue(),'0');
    await tono(p,anteprima,255);
    await imposta(p,retro,35);
    await premi(p,'Applica');
    await tono(p,lavoro,117);
    assert.deepEqual(p.errori,[]);
});

test('Nella bozza i comandi e il messaggio restano visibili su iPad in entrambi gli orientamenti',suIPad,async t=>{
    const p=await foto(t,{width:768,height:1024});
    await azioneFoto(p,'Regola foto');
    await imposta(p,apple,21);
    await tono(p,anteprima,126);
    await p.evaluate(()=>{provaFoglio.vuota=true;});
    await premi(p,'Applica');
    await p.getByText(/Testo non riconosciuto/).waitFor();
    for (const [width,height] of [[768,1024],[1024,768],[820,1180],[1180,820],[1024,1366],[1366,1024]]) {
        await p.setViewportSize({width,height});
        await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        const box = await p.locator('.il-regola-foto').evaluate(e=>{
            const comandi = e.querySelector('.il-regola-comandi');
            const corpo = e.closest('.mm-box');
            const fondo = corpo.querySelector('.mm-foot').getBoundingClientRect().top;
            const coperto = comandi.getBoundingClientRect().bottom-fondo;
            return {coperto,sotto:comandi.scrollHeight-comandi.clientHeight,fuori:corpo.scrollHeight-corpo.clientHeight,
                lato:e.scrollWidth-e.clientWidth,foto:e.querySelector('.il-regola-area').clientHeight};
        });
        assert.ok(box.coperto<=1 && box.sotto<=1 && box.fuori<=1 && box.lato<=1 && box.foto>225,JSON.stringify({width,height,...box}));
    }
    assert.deepEqual(p.errori,[]);
});
