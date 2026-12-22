const { test } = require('node:test');
const assert = require('node:assert/strict');
const { scegliInBolla, avvia, vista, avanza } = require('../tools/inquadra/banco.cjs');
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
async function archiviata(p) {
    assert.equal(await pulsante(p,'Salva').count(),0);
    await p.getByRole('status').filter({hasText:/^Salvata$/}).waitFor();
}
async function riapriMappa(p) {
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
}
async function prepara(t, opzioni={}) {
    const p = await lettura(t,opzioni);
    await vista(p,'Testo');
    await avanza(p,'Leggi');
    await nuovaArea(p,'Trasporto','Verde');
    await tocca(p,'vento');
    await premi(p,'Aggiungi parola');
    await tocca(p,'semi');
    await premi(p,'Aggiungi parola');
    await avanza(p,'Evidenzia');
    return p;
}
async function selezionaNodo(p,nome) {
    const b=nodo(p,nome);
    if (await b.getAttribute('aria-pressed')!=='true') await b.tap();
    assert.equal(await b.getAttribute('aria-pressed'),'true');
}
async function scegliNodo(p,nome) {
    await premi(p,'Altro concetto');
    const menu=p.getByRole('menu',{name:'Altro concetto'});
    await menu.getByRole('menuitemradio',{name:nome,exact:true}).tap();
}
async function automatici(p,accendi=true) {
    await p.getByRole('button',{name:/^Apri la Cabina di (Leggi|Biblioteca)$/}).last().tap();
    await p.getByRole('checkbox',{name:'Collega le aree al centro'}).setChecked(accendi);
    await premi(p,'Fatto');
}
async function disegna(p, rami=false) {
    if (rami) await automatici(p);
    await campo(p,'Concetto centrale').fill('I semi in viaggio');
    await premi(p,'Avanti');
    assert.equal(await p.getByRole('checkbox',{name:'Collega le aree al centro'}).count(),0);
    await premi(p,'Apri mappa');
    await p.locator('.il-tavola').waitFor();
}
const nodo = (p, nome) => p.locator('.il-nodo').filter({has:p.getByText(nome,{exact:true})});
async function verificaEtichettaNodo(p, nome, nomeAccessibile) {
    const pulsante = p.getByRole('button',{name:nomeAccessibile,exact:true});
    assert.equal((await pulsante.innerText()).trim(),nome);
}
async function trascina(p, da, a) {
    const x = await nodo(p,da).boundingBox(), y = await nodo(p,a).boundingBox();
    await p.mouse.move(x.x+x.width/2,x.y+x.height/2);
    await p.mouse.down();
    await p.mouse.move(y.x+y.width/2,y.y+y.height/2,{steps:8});
    await p.mouse.up();
}

const indiceParole = p => p.getByRole('complementary',{name:'Parole chiave',exact:true});

test('La colonna della mappa raggruppa solo parole e pagine. Dal numero si torna al tratto originale',conChrome,async t=>{
    const p = await prepara(t);
    await disegna(p,true);
    const indice = indiceParole(p);
    assert.equal(await indice.count(),1);
    const gruppo = indice.getByRole('group',{name:'Trasporto'});
    assert.deepEqual(await gruppo.getByRole('button').allInnerTexts(),['vento','p.1','','semi','p.1','']);
    assert.doesNotMatch(await indice.innerText(),/Trasporto|«|»/);
    const chip = gruppo.getByRole('button',{name:'Modifica vento'});
    const colore = await chip.evaluate(b=>getComputedStyle(b).backgroundColor);
    assert.equal(colore,'rgb(137, 237, 183)');
    assert.equal(await chip.locator('svg').count(),1);
    const posizioni = await gruppo.getByRole('button').evaluateAll(bs=>bs.map(b=>{
        const {left,right,width,height} = b.getBoundingClientRect();
        return {left,right,width,height};
    }));
    assert.ok(posizioni.every(b=>b.width >= 44 && b.height >= 44));
    assert.ok(posizioni[2].left >= Math.max(posizioni[0].right,posizioni[1].right));
    await gruppo.getByRole('button',{name:'vento',exact:true}).tap();
    assert.equal(await nodo(p,'vento').getAttribute('aria-pressed'),'true');
    await gruppo.getByRole('button',{name:'Mostra vento a pagina 1'}).tap();
    await p.locator('.il-tavola').waitFor({state:'detached'});
    assert.equal(await indice.count(),0);
    assert.equal(await p.locator('.il-parola[aria-current]').innerText(),'vento');
    assert.deepEqual(p.errori,[]);
});

test('Modifica dal simbolo cambia titolo e area in un passo conservando legame, due pagine e tratti',conChrome,async t=>{
    const p = await prepara(t,{scelte:['Più pagine']});
    await disegna(p,true);
    await avanza(p,'Mappa');
    await premi(p,'Pagina successiva');
    await vista(p,'Testo');
    await avanza(p,'Leggi');
    await tocca(p,'vento');
    await premi(p,'Aggiungi parola');
    await p.getByRole('button',{name:/^Aggiungi rimando vento/}).tap();
    await avanza(p,'Evidenzia');
    const indice = indiceParole(p);
    assert.deepEqual(await indice.getByRole('button').allInnerTexts(),['vento','p.1','p.2','','semi','p.1','']);
    await indice.getByRole('button',{name:'vento',exact:true}).tap();
    await premi(p,'Collega');
    await scegliNodo(p,'Trasporto');
    await campo(p,'Parole del collegamento').fill('con il');
    await premi(p,'Collega');
    const modifica = p.getByRole('dialog',{name:'Modifica',exact:true});
    await premi(p,'Modifica vento');
    const input = modifica.getByRole('textbox',{name:'Parola chiave'});
    await input.fill('   ');
    assert.equal(await pulsante(p,'Aggiorna').isDisabled(),true);
    await nuovaArea(p,'Provvisoria','Lilla');
    await premi(p,'Annulla');
    assert.equal(await nodo(p,'Provvisoria').count(),0);
    await premi(p,'Modifica vento');
    assert.equal(await input.inputValue(),'vento');
    await input.fill('Aria in movimento');
    await nuovaArea(p,'Clima','Giallo');
    await premi(p,'Aggiorna');
    const clima = indice.getByRole('group',{name:'Clima'});
    assert.deepEqual(await clima.getByRole('button').allInnerTexts(),['Aria in movimento','p.1','p.2','']);
    assert.equal(await nodo(p,'Aria in movimento').getAttribute('aria-pressed'),'true');
    assert.equal(await pulsante(p,'Collegamento Trasporto con il Aria in movimento').count(),1);
    await premi(p,'Annulla ultima modifica');
    assert.equal(await nodo(p,'Clima').count(),0);
    await premi(p,'Modifica vento');
    await input.fill('Brezza');
    await nuovaArea(p,'Clima','Giallo');
    await premi(p,'Aggiorna');
    await premi(p,'Modifica Brezza');
    await premi(p,'Area di Brezza: Clima');
    const box = await modifica.getByRole('menuitemradio').first().boundingBox();
    assert.ok(box.width >= 44 && box.width === box.height);
    await p.keyboard.press('Escape');
    assert.equal(await modifica.count(),1);
    await premi(p,'Area di Brezza: Clima');
    await p.getByRole('menuitemradio',{name:'Da sistemare'}).tap();
    await premi(p,'Aggiorna');
    assert.equal(await indice.getByRole('group',{name:'Da sistemare'}).getByText('Brezza').count(),1);
    await premi(p,'Annulla ultima modifica');
    await archiviata(p);
    await scegli(p,'Studia');
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    assert.equal(await pulsante(p,'Collegamento Trasporto con il Brezza').count(),1);
    for (const i of [1,2]) {
        await premi(p,'Mostra Brezza a pagina '+i);
        await vista(p,'Mista');
        const segno = p.locator('.il-parola.il-marcata[aria-current]');
        assert.equal(await segno.innerText(),'vento');
        assert.equal(await segno.getAttribute('title'),'Clima');
        assert.equal(await p.locator('.il-foto img').getAttribute('alt'),'Pagina fotografata '+i);
        await avanza(p,'Leggi');
        await avanza(p,'Evidenzia');
    }
    assert.deepEqual(p.errori,[]);
});

test('L’assistente riprende la legenda. La mappa si salva passando a Studia e rimanda alla riga', conChrome, async t=>{
    const p=await prepara(t);
    await campo(p,'Concetto centrale').fill('I semi in viaggio');
    await premi(p,'Avanti');
    await nuovaArea(p,'Germinazione','Giallo');
    await premi(p,'Apri mappa');
    await nodo(p,'Germinazione').waitFor();
    assert.equal(await p.locator('.il-nodo').count(),5);
    assert.equal(await p.locator('.il-arco').count(),0);
    await verificaEtichettaNodo(p,'vento','vento · Trasporto · Libera');
    await nodo(p,'vento').tap();
    await premi(p,'Descrivi');
    await campo(p,'Descrizione').fill('Sposta i semi più leggeri.');
    await premi(p,'Conferma');
    await scegli(p,'Studia');
    await p.locator('.il-box.il-lettura').waitFor({state:'detached'});
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    await nodo(p,'vento').tap();
    await premi(p,'Descrivi');
    assert.equal(await campo(p,'Descrizione').inputValue(),'Sposta i semi più leggeri.');
    await premi(p,'Annulla');
    assert.equal(await pulsante(p,'Fonte').count(),0);
    await premi(p,'Mostra vento a pagina 1');
    await p.locator('.il-foto img').waitFor();
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola[aria-current]').innerText(),'vento');
    assert.deepEqual(p.errori,[]);
});

test('Trascinare chiede conferma, il legame si può spiegare, riascoltare e modificare anche senza trascinare', conChrome, async t=>{
    const p = await prepara(t);
    await disegna(p,true);
    assert.equal(await p.locator('.il-arco').count(),1);
    await verificaEtichettaNodo(p,'Trasporto','Trasporto · Livello 1');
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
    await verificaEtichettaNodo(p,'vento','vento · Trasporto · Livello 2');
    await nodo(p,'semi').tap();
    await premi(p,'Collega');
    await scegliNodo(p,'vento');
    await campo(p,'Parole del collegamento').fill('trasporta');
    await premi(p,'Collega');
    await verificaEtichettaNodo(p,'semi','semi · Trasporto · Livello 3');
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

test('Il centro resta una bozza e il microfono si spegne quando si cambia attività', conChrome, async t=>{
    const p = await prepara(t);
    const nome = campo(p,'Concetto centrale');
    await nome.fill('I semi');
    await premi(p,'Detta Concetto centrale');
    await p.evaluate(()=>provaFoglio.detta('provvisorio'));
    await premi(p,'Modifica vento');
    await p.getByRole('dialog',{name:'Modifica',exact:true}).waitFor();
    assert.equal(await p.evaluate(()=>provaFoglio.detta('ritardo')),false);
    await p.keyboard.press('Escape');
    assert.equal(await nome.inputValue(),'I semi');
    await premi(p,'Detta Concetto centrale');
    await p.evaluate(()=>provaFoglio.detta('da scartare'));
    await avanza(p,'Mappa');
    assert.equal(await p.evaluate(()=>provaFoglio.detta('ritardo')),false);
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    assert.equal(await nome.inputValue(),'I semi');
    await premi(p,'Ascolta Concetto centrale');
    await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(()=>provaFoglio.parlando),false);
    assert.ok(await pulsante(p,'Frasi').isVisible());
    assert.equal(await p.locator('.il-nodo').count(),0);
    assert.deepEqual(p.errori,[]);
});

test('Il campo attende il microfono, conferma la frase finale e distingue un errore audio', conChrome, async t=>{
    const p = await prepara(t);
    const nome = campo(p,'Concetto centrale');
    await nome.fill('I semi');
    await p.evaluate(()=>{provaFoglio.caso='attendeVoce';});
    await premi(p,'Detta Concetto centrale');
    const fine = pulsante(p,'Fine dettatura');
    assert.ok(await fine.isDisabled());
    assert.ok(await pulsante(p,'Annulla dettatura').isEnabled());
    await p.evaluate(()=>provaFoglio.microfonoPronto());
    await p.getByText(/Parla ora/).waitFor();
    assert.ok(await fine.isEnabled());
    await p.evaluate(()=>provaFoglio.detta('in'));
    await fine.tap();
    assert.ok(await fine.isDisabled());
    await p.evaluate(()=>provaFoglio.fineVoce({annullata:false,testo:'in viaggio'}));
    await p.getByText(/Controlla il testo/).waitFor();
    assert.equal(await nome.inputValue(),'I semi in viaggio');
    await p.evaluate(()=>{provaFoglio.caso='ingressoAudio';});
    await premi(p,'Detta Concetto centrale');
    await p.getByText(/Non riesco ad avviare il microfono/i).waitFor();
    assert.equal(await nome.inputValue(),'I semi in viaggio');
    assert.deepEqual(p.errori,[]);
});

test('Un legame trasversale lascia il livello invariato. Rivedi rende accessibili anche i legami completi', conChrome,async t => {
    const p = await prepara(t);
    await disegna(p,true);
    await nodo(p,'vento').tap();
    await premi(p,'Collega');
    await scegliInBolla(p.getByRole('combobox',{name:'Tipo di collegamento'}),'libero');
    await scegliNodo(p,'semi');
    await campo(p,'Parole del collegamento').fill('trasporta');
    await campo(p,'Spiegazione del legame').fill('I semi sono leggeri.');
    await premi(p,'Collega');
    assert.match(await nodo(p,'vento').innerText(),/Senza livello/);
    assert.equal(await p.locator('.il-trasversale').count(),1);
    await p.getByRole('button',{name:/^Rivedi/}).tap();
    await premi(p,'vento trasporta semi');
    assert.equal(await campo(p,'Spiegazione del legame').inputValue(),'I semi sono leggeri.');
    await premi(p,'Annulla');
    assert.equal(await nodo(p,'vento').getAttribute('aria-pressed'),'true');
    await premi(p,'Collega');
    await scegliNodo(p,'Trasporto');
    await premi(p,'Collega');
    await verificaEtichettaNodo(p,'vento','vento · Trasporto · Livello 2');
    assert.equal(await p.locator('.il-trasversale').count(),1);
    await premi(p,'Collega');
    assert.equal(await pulsante(p,'Collega').isDisabled(),true);
    await p.getByRole('checkbox',{name:'Confermo il cambio di genitore'}).check();
    await premi(p,'Collega');
    await verificaEtichettaNodo(p,'vento','vento · Trasporto · Livello 1');
    await premi(p,'Annulla ultima modifica');
    await verificaEtichettaNodo(p,'vento','vento · Trasporto · Livello 2');
    assert.equal(await p.locator('.il-trasversale').count(),1);
    await nodo(p,'Trasporto').tap();
    await premi(p,'Collega');
    await scegliNodo(p,'vento');
    await p.getByText(/Un ramo non può tornare/).waitFor();
    assert.equal(await pulsante(p,'Collega').isDisabled(),true);
    await premi(p,'Annulla');
    await p.keyboard.press('Escape');
    await p.locator('.il-tavola').waitFor({state:'detached'});
    assert.equal(await p.locator('.il-parola').first().isVisible(),true);
    assert.deepEqual(p.errori,[]);
});

test('L’interruzione della dettatura scarta solo il provvisorio. La chiusura stacca il microfono',conChrome,async t=>{
    const p=await prepara(t);
    await disegna(p,true);
    await nodo(p,'vento').tap();
    await premi(p,'Collega');
    await campo(p,'Spiegazione del legame').fill('Testo iniziale');
    await premi(p,'Detta Spiegazione del legame');
    await p.evaluate(()=>provaFoglio.detta('da scartare'));
    assert.equal(await pulsante(p,'Collega').isDisabled(),true);
    await p.evaluate(()=>{
        Object.defineProperty(document, 'hidden', {value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
    });
    assert.equal(await campo(p,'Spiegazione del legame').inputValue(),'Testo iniziale');
    await premi(p,'Detta Parole del collegamento');
    await p.keyboard.press('Escape');
    await p.locator('.il-modulo').waitFor({state:'detached'});
    assert.equal(await p.evaluate(()=>provaFoglio.detta('ritardo')),false);
    assert.equal(await p.locator('.il-arco').count(),1);
    assert.deepEqual(p.errori,[]);
});

test('La Cabina cambia i segni delle aree solo sui nodi e ricorda la scelta alla riapertura',conChrome,async t=>{
    const p = await prepara(t,{width:820,height:1180});
    await disegna(p,true);
    const area = nodo(p,'Trasporto'), parola = nodo(p,'vento');
    const chip = pulsante(p,'Modifica vento');
    const selettore = p.getByRole('combobox',{name:'Nodi della mappa',exact:true});
    const sfondo = b => b.evaluate(n=>getComputedStyle(n).backgroundColor);
    const bordo = b => b.evaluate(n=>getComputedStyle(n).borderTopColor);
    const verde = await sfondo(chip);
    const simbolo = b => b.locator('svg.lucide-circle').isVisible();
    async function aspetto(colore,segno) {
        assert.equal((await sfondo(area))===verde,colore);
        assert.equal((await bordo(parola))===verde,colore);
        assert.equal(await simbolo(area),segno);
        assert.equal(await simbolo(parola),segno);
        assert.equal(await sfondo(chip),verde);
        assert.ok(await simbolo(chip));
        await verificaEtichettaNodo(p,'I semi in viaggio','I semi in viaggio · Centro');
        await verificaEtichettaNodo(p,'Trasporto','Trasporto · Livello 1');
        await verificaEtichettaNodo(p,'vento','vento · Trasporto · Libera');
    }
    await aspetto(true,false);
    await parola.tap();
    await premi(p,'Descrivi');
    await campo(p,'Descrizione').fill('Sposta i semi.');
    await premi(p,'Conferma');
    await archiviata(p);
    for (const [scelta,colore,segno] of [
        ['Colore e simboli',true,true], ['Solo colore',true,false], ['Solo simboli',false,true]
    ]) {
        await premi(p,'Apri la Cabina di Leggi');
        await scegliInBolla(selettore,{label:scelta});
        await premi(p,'Fatto');
        await aspetto(colore,segno);
        assert.ok(await parola.locator('.lucide-notebook-text').isVisible());
        assert.equal(await parola.getAttribute('aria-pressed'),'true');
        assert.equal(await p.getByRole('status').filter({hasText:/^Salvata$/}).count(),1);
        assert.doesNotMatch(await p.locator('.il-lettura > .mm-head').innerText(),/Salvata/);
    }
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    await aspetto(false,true);
    assert.deepEqual(p.errori,[]);
});

test('Una sola riga sotto la mappa con la vista centrata fra le azioni del nodo e della mappa',conChrome,async t=>{
    const p = await prepara(t);
    await disegna(p,true);
    const barra = p.locator('.il-barra-mappa');
    const comandi = barra.locator('.il-pannello-nodo, .il-azioni-mappa').getByRole('button');
    const chip = barra.getByRole('group',{name:'Vista mappa'});
    assert.ok(await chip.isVisible());
    assert.doesNotMatch(await chip.innerText(),/Livelli/);
    const foto = () => p.locator('.il-quadro-mappa').boundingBox();
    const altezza = (await foto()).height;
    await nodo(p,'vento').tap();
    assert.deepEqual(await comandi.allInnerTexts(),['Descrivi','Collega','Sposta','Aree','Parole','Rivedi · 3']);
    assert.doesNotMatch(await barra.innerText(),/vento/);
    assert.equal(await pulsante(p,'Deseleziona').count(),0);
    assert.equal((await foto()).height,altezza);
    for (const [width,height] of [[1366,1024],[1024,1366],[820,1180],[768,1024],[564,820]]) {
        await p.setViewportSize({width,height});
        const bordo = await barra.boundingBox();
        const corpo = await p.locator('.il-lettura > .mm-body').boundingBox();
        assert.ok(bordo.y > corpo.y+corpo.height,'Le azioni della mappa vanno sotto il riquadro grigio');
        assert.ok(Math.abs(bordo.x-corpo.x)<1 && Math.abs(bordo.width-corpo.width)<1);
        assert.ok(bordo.y+bordo.height <= height-12);
        assert.equal(await barra.evaluate(n=>n.scrollWidth-n.clientWidth),0);
        const pos = await comandi.evaluateAll(el=>el.map(b=>b.getBoundingClientRect().toJSON()));
        assert.equal(pos.length,6);
        const centro = await chip.boundingBox();
        assert.ok(Math.abs(centro.x+centro.width/2-width/2)<1,JSON.stringify({width,centro}));
        assert.ok(pos[2].right<=centro.x && centro.x+centro.width<=pos[3].left,JSON.stringify({width,centro,pos}));
        assert.ok(Math.abs(centro.y+centro.height/2-pos[0].top-pos[0].height/2)<1);
        assert.ok(await chip.locator('button,input').evaluateAll(bs=>bs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)));
        assert.equal(await comandi.evaluateAll(bs=>bs.filter(b=>
            !b.querySelector('svg')?.getBoundingClientRect().width && !(b.querySelector('span')?.offsetWidth>1)).length),0);
        assert.ok(pos.every(b=>Math.abs(b.top-pos[0].top)<1 && b.width>=44 && b.height>=44),String(width));
        assert.ok(Math.abs(pos[0].left-bordo.x)<1);
        if (bordo.width>=380) assert.ok(Math.abs(pos.at(-1).right-bordo.x-bordo.width)<1,JSON.stringify({width,bordo,pos}));
        assert.ok(pos.every((b,i)=>!i || b.left>=pos[i-1].right));
        assert.equal(await barra.locator('.lucide-share').count(),0);
    }
    await p.setViewportSize({width:1180,height:820});
    await premi(p,'Sposta');
    assert.doesNotMatch(await barra.innerText(),/vento/);
    await premi(p,'Destra');
    await premi(p,'Fine');
    await p.locator('.il-tavola').tap({position:{x:5,y:5}});
    assert.equal(await comandi.count(),3);
    await nodo(p,'Trasporto').tap();
    assert.equal(await pulsante(p,'Fonte').count(),0);
    await nodo(p,'Trasporto').tap();
    assert.equal(await comandi.count(),3);
    assert.deepEqual(p.errori,[]);
});

test('Spegnere le etichette conserva tratti, parole, selezione e stato di salvataggio',conChrome,async t=>{
    const p=await prepara(t);
    await disegna(p,true);
    await trascina(p,'vento','Trasporto');
    await campo(p,'Parole del collegamento').fill('avviene con il');
    await premi(p,'Collega');
    await archiviata(p);
    const etichette = pulsante(p,'Parole dei legami');
    assert.ok(await etichette.isVisible());
    assert.equal(await etichette.getAttribute('aria-pressed'),'true');
    const tratti = ()=>p.locator('.il-linee > path').evaluateAll(linee=>linee.map(l=>l.getAttribute('d')));
    const prima = await tratti();
    assert.equal(prima.length,2);
    await nodo(p,'semi').tap();
    await etichette.tap();
    assert.equal(await etichette.getAttribute('aria-pressed'),'false');
    assert.equal(await p.getByRole('button',{name:/^Collegamento /}).count(),0);
    assert.equal(await p.locator('.il-arco:visible').count(),0);
    assert.equal(await nodo(p,'semi').getAttribute('aria-pressed'),'true');
    assert.deepEqual(await tratti(),prima);
    await p.getByRole('slider',{name:'Livelli'}).press('ArrowLeft');
    assert.equal(await p.locator('.il-arco:visible').count(),0);
    await p.getByRole('slider',{name:'Livelli'}).press('End');
    await avanza(p,'Mappa');
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    assert.equal(await p.locator('.il-arco:visible').count(),0);
    await etichette.press('Enter');
    assert.equal(await p.locator('.il-arco:visible').count(),2);
    assert.equal(await pulsante(p,'Salva').count(),0);
    await p.locator('.il-arco').getByText('avviene con il').tap();
    assert.equal(await campo(p,'Parole del collegamento').inputValue(),'avviene con il');
    assert.deepEqual(p.errori,[]);
});

test('Il tratto finisce dentro la punta e si ispessisce del 75% solo con una spiegazione',conChrome,async t=>{
    const p=await prepara(t);
    await disegna(p,true);
    await trascina(p,'vento','Trasporto');
    await campo(p,'Spiegazione del legame').fill('Il vento trasporta i semi.');
    await premi(p,'Collega');
    const misura = ()=>p.locator('.il-linee > path').evaluateAll(linee=>linee.map(l=>{
        const fine = l.getPointAtLength(l.getTotalLength());
        const punta = l.nextElementSibling;
        const spessore = parseFloat(getComputedStyle(l).strokeWidth);
        const margine = punta?.isPointInFill(fine) && Math.max(...Array.from(punta.points,
            v=>Math.hypot(v.x-fine.x,v.y-fine.y)));
        return {spessore,margine};
    }));
    for (const tasto of ['Centra','Riordina','Parole dei legami']) {
        await premi(p,tasto);
        const misure = await misura();
        assert.deepEqual(misure.map(v=>v.spessore),[2,3.5]);
        assert.ok(misure.every(v=>v.margine>=6 && v.margine<=15),JSON.stringify(misure));
    }
    await premi(p,'Parole dei legami');
    await p.locator('.il-arco').last().tap();
    await campo(p,'Spiegazione del legame').fill('  ');
    await campo(p,'Parole del collegamento').fill('grazie al');
    await premi(p,'Aggiorna legame');
    assert.deepEqual((await misura()).map(v=>v.spessore),[2,2]);
    await premi(p,'Annulla ultima modifica');
    assert.deepEqual((await misura()).map(v=>v.spessore),[2,3.5]);
    assert.deepEqual(p.errori,[]);
});

test('Cinque parole su iPad Pro entrano in orizzontale e scorrono solo in verticale con la colonna aperta',conChrome,async t=>{
    const p = await lettura(t,{width:1024,height:1366});
    await vista(p,'Testo');
    await avanza(p,'Leggi');
    await nuovaArea(p,'Trasporto','Verde');
    for (const parola of ['vento','semi','terreno','frutti','mela.']) {
        await tocca(p,parola);
        await premi(p,'Aggiungi parola');
    }
    await avanza(p,'Evidenzia');
    await disegna(p,true);
    const maniglia = pulsante(p,'Mostra o nascondi la navigazione');
    const tavola = p.locator('.il-tavola');
    const eccedenza = ()=>tavola.evaluate(el=>el.scrollWidth-el.clientWidth);
    await maniglia.tap();
    await premi(p,'Centra');
    assert.equal(await eccedenza(),0);
    await maniglia.tap();
    for (const [width,height] of [[1366,1024],[1024,1366]]) {
        await p.setViewportSize({width,height});
        await premi(p,'Centra');
        if (width>height) assert.equal(await eccedenza(),0);
        else assert.ok(await eccedenza()>0);
        const misure = await tavola.locator('button').evaluateAll(tasti=>tasti.map(b=>{
            const r = b.getBoundingClientRect();
            return Math.min(r.width,r.height);
        }));
        assert.ok(misure.every(m=>m>=43.99),JSON.stringify(misure));
    }
    // Partire dal primo nodo e scorrere a sinistra sullo sfondo libero.
    const primo = nodo(p,'vento');
    await primo.tap();
    await premi(p,'Centra');
    const x0 = await tavola.evaluate(el=>el.scrollLeft);
    const r = await tavola.boundingBox();
    const cdp = await p.context().newCDPSession(p);
    const dito = (type,frazione)=>cdp.send('Input.dispatchTouchEvent',{type,
        touchPoints:frazione?[{id:1,x:Math.round(r.x+r.width*frazione),y:Math.round(r.y+42)}]:[]});
    await dito('touchStart',.8);
    for (const x of [.7,.6,.5,.4,.3,.2]) await dito('touchMove',x);
    await dito('touchEnd');
    await p.waitForFunction(x=>document.querySelector('.il-tavola').scrollLeft>x+40,x0);
    await nodo(p,'mela.').tap();
    assert.ok(await pulsante(p,'Sposta').isVisible());
    assert.ok(await pulsante(p,'Mostra mela. a pagina 1').isVisible());
    assert.equal(await pulsante(p,'Fonte').count(),0);
    assert.deepEqual(p.errori,[]);
});

test('I comandi della vista restano sotto la mappa. La colonna ritrova anche un nodo nascosto',conChrome,async t=>{
    const p = await prepara(t);
    await disegna(p,true);
    const zona = p.getByRole('region',{name:'Mappa dei concetti'});
    const vista = p.getByRole('group',{name:'Vista mappa'});
    assert.equal(await zona.getByRole('group',{name:'Vista mappa'}).count(),0);
    const livelli = vista.getByRole('slider',{name:'Livelli'});
    const centra = vista.getByRole('button',{name:'Centra',exact:true});
    const riordina = vista.getByRole('button',{name:'Riordina',exact:true});
    assert.deepEqual(await vista.getByRole('button').allInnerTexts(),['','','']);
    const etichette = vista.getByRole('button',{name:'Parole dei legami',exact:true});
    assert.ok(await etichette.locator('.lucide-tag').isVisible());
    assert.equal(await livelli.getAttribute('max'),'1');
    assert.equal(await livelli.inputValue(),'1');
    assert.equal(await p.getByRole('button',{name:/^(Riduci|Ingrandisci|Vista iniziale)$/}).count(),0);
    const sotto = p.locator('.il-barra-mappa');
    assert.deepEqual(await sotto.getByRole('group',{name:'Azioni della mappa'}).getByRole('button').allInnerTexts(),['Aree','Parole','Rivedi · 3']);
    assert.equal(await sotto.getByRole('button',{name:'Condividi'}).count(),0);
    for (const [width,height] of [[1180,820],[820,1180],[768,1024]]) {
        await p.setViewportSize({width,height});
        assert.ok(await centra.locator('svg.lucide-scan').isVisible());
        assert.ok(await riordina.locator('svg.lucide-arrow-right').isVisible());
        await centra.tap();
        const area = await zona.boundingBox(), gruppo = await vista.boundingBox();
        assert.ok(area.height > 300);
        assert.ok(Math.abs(gruppo.x+gruppo.width/2-width/2)<1);
        assert.ok(gruppo.y>area.y+area.height);
        assert.ok((await sotto.boundingBox()).y>=area.y+area.height-1);
        for (const el of await vista.locator('input,button').all()) {
            const r = await el.boundingBox();
            assert.ok(r.width>=44 && r.height>=44);
        }
    }
    const direzione = async ()=>{
        const centro = await nodo(p,'I semi in viaggio').boundingBox(), area = await nodo(p,'Trasporto').boundingBox();
        return Math.abs(area.x-centro.x)>Math.abs(area.y-centro.y) ? 'destra':'basso';
    };
    assert.equal(await direzione(),'basso');
    await riordina.tap();
    assert.equal(await direzione(),'destra');
    assert.equal(await riordina.innerText(),'');
    assert.ok(await riordina.locator('svg.lucide-arrow-down').isVisible());
    assert.equal(await riordina.getAttribute('aria-description'),'Riordina dall’alto');
    await riordina.press('Enter');
    assert.equal(await direzione(),'basso');
    assert.ok(await riordina.locator('svg.lucide-arrow-right').isVisible());
    assert.equal(await riordina.getAttribute('aria-description'),'Riordina da sinistra');
    await premi(p,'Annulla ultima modifica');
    assert.equal(await direzione(),'destra');
    await indiceParole(p).getByRole('button',{name:'vento',exact:true}).tap();
    await premi(p,'Collega');
    await scegliNodo(p,'Trasporto');
    await premi(p,'Collega');
    assert.equal(await livelli.getAttribute('max'),'2');
    assert.equal(await livelli.inputValue(),'2');
    await archiviata(p);
    await livelli.press('ArrowLeft');
    assert.equal(await nodo(p,'vento').count(),0);
    assert.equal(await nodo(p,'semi').count(),1);
    assert.equal(await zona.locator('.il-arco').count(),1);
    assert.equal(await pulsante(p,'Descrivi').count(),0);
    await livelli.press('Home');
    assert.equal(await zona.locator('.il-nodo').count(),2);
    assert.equal(await zona.locator('.il-arco').count(),0);
    assert.equal(await p.getByRole('status').filter({hasText:/^Salvata$/}).count(),1);
    await indiceParole(p).getByRole('button',{name:'vento',exact:true}).tap();
    assert.equal(await livelli.inputValue(),'2');
    assert.equal(await nodo(p,'vento').getAttribute('aria-pressed'),'true');
    await zona.locator('.il-tavola').evaluate(el=>el.scrollLeft=0);
    await premi(p,'Centra');
    const r = await nodo(p,'vento').boundingBox(), quadro = await zona.boundingBox();
    assert.ok(r.x>=quadro.x-1 && r.x+r.width<=quadro.x+quadro.width+1);
    assert.equal(await p.getByRole('status').filter({hasText:/^Salvata$/}).count(),1);
    await avanza(p,'Mappa');
    assert.equal(await pulsante(p,'Annulla ultima modifica').count(),0);
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    assert.equal(await direzione(),'destra');
    assert.deepEqual(p.errori,[]);
});

test('Una mappa breve entra in orizzontale e la rotazione conserva in vista la parola scelta',conChrome,async t=>{
    const p=await prepara(t);
    await disegna(p,true);
    await premi(p,'Riordina');
    const quadro = p.locator('.il-tavola');
    const tutta = await quadro.evaluate(el=>el.scrollWidth<=el.clientWidth+1);
    assert.ok(tutta,'Le tre colonne devono stare nei 723 px del pannello');
    await indiceParole(p).getByRole('button',{name:'semi',exact:true}).tap();
    const maniglia = pulsante(p,'Mostra o nascondi la navigazione');
    for (const [width,height] of [[820,1180],[564,920],[768,1024],[1180,820]]) {
        await p.setViewportSize({width,height});
        await p.evaluate(()=>new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f))));
        const q = await quadro.boundingBox(), n = await nodo(p,'semi').boundingBox();
        assert.ok(n.x>=q.x-1 && n.x+n.width<=q.x+q.width+1,'Parola fuori campo a '+width);
    }
    await maniglia.tap();
    await indiceParole(p).waitFor({state:'hidden'});
    await premi(p,'Riordina');
    assert.equal(await maniglia.getAttribute('aria-expanded'),'false');
    await maniglia.tap();
    await indiceParole(p).waitFor();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).waitFor();
    assert.equal(await pulsante(p,'Foglio').count(),0);
    assert.equal(await pulsante(p,'Annulla ultima modifica').count(),0);
    assert.deepEqual(p.errori,[]);
});

test('La mappa in inglese mantiene i comandi da tastiera anche senza rami e con più aree',conChrome,async t=>{
    const p = await avvia(t,{lingua:'en',width:768,height:1024});
    await scegli(p,'Read');
    await premi(p,'Open Read settings');
    const nodi = p.getByRole('combobox',{name:'Map nodes',exact:true});
    await nodi.tap();
    assert.deepEqual(await p.getByRole('listbox').getByRole('option').allTextContents(),['Color only','Symbols only','Color and symbols']);
    assert.equal(await p.getByRole('listbox').getByRole('option',{selected:true}).innerText(),'Color only');
    await nodi.press('Escape');
    await nodi.press('s');
    assert.equal(await nodi.textContent(),'Symbols only');
    await premi(p,'Done');
    await premi(p,'Take a photo');
    await premi(p,'Photo');
    await avanza(p,'Read');
    for (const [area,colore,parola] of [['Transport','Green','vento'],['Seeds','Yellow','semi']]) {
        await premi(p,'New area');
        await campo(p,'Area name').fill(area);
        await p.getByRole('radio',{name:colore,exact:true}).check();
        await premi(p,'Create area');
        await tocca(p,parola);
        await premi(p,'Add keyword');
    }
    await avanza(p,'Highlight');
    await campo(p,'Central concept').fill('Seeds');
    await premi(p,'Next');
    await premi(p,'Open map');
    const indice=p.getByRole('complementary',{name:'Keywords',exact:true});
    assert.deepEqual(await indice.getByRole('button').allInnerTexts(),['vento','p.1','','semi','p.1','']);
    assert.equal(await indice.getByRole('group').count(),2);
    assert.equal(await p.getByRole('slider',{name:'Levels'}).isDisabled(),true);
    await verificaEtichettaNodo(p,'Seeds','Seeds · Center');
    await verificaEtichettaNodo(p,'vento','vento · Transport · Unlinked');
    assert.ok(await nodo(p,'vento').locator('svg.lucide-circle').isVisible());
    assert.ok(await nodo(p,'semi').locator('svg.lucide-triangle').isVisible());
    const comandi = p.getByRole('group',{name:'Map view',exact:true});
    assert.deepEqual(await comandi.getByRole('button').allInnerTexts(),['','','']);
    assert.ok(await pulsante(p,'Linking words').isVisible());
    await pulsante(p,'Share').press('Enter');
    await p.getByText('Map PDF',{exact:true}).waitFor();
    await premi(p,'Cancel');
    await pulsante(p,'Arrange').press('Enter');
    assert.ok(await pulsante(p,'Arrange').locator('svg.lucide-arrow-down').isVisible());
    await pulsante(p,'Center').press('Enter');
    await pulsante(p,'Edit semi').press('Enter');
    await pulsante(p,'Area for semi: Seeds').press('ArrowDown');
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Enter');
    await pulsante(p,'Update').press('Enter');
    assert.deepEqual(await indice.getByRole('group',{name:'Transport'}).getByRole('button').allInnerTexts(),
        ['vento','p.1','','semi','p.1','']);
    assert.ok(await pulsante(p,'Undo last change').locator('svg').isVisible());
    await avanza(p,'Map');
    assert.equal(await p.getByRole('complementary',{name:'Highlighters'}).count(),0);
    assert.ok(await pulsante(p,'Read').locator('.lucide-glasses').isVisible());
    assert.equal(await pulsante(p,'Save').count(),0);
    await p.getByRole('status').filter({hasText:/^Saved$/}).waitFor();
    assert.doesNotMatch(await p.locator('.il-lettura > .mm-head').innerText(),/Saved/);
    await scegli(p,'Library');
    await premi(p,'Edit title and subject of I semi in viaggio');
    await campo(p,'Subject').fill('Science');
    await premi(p,'Done');
    await p.locator('.il-libro').getByText(/^Science ·/).waitFor();
    const sidebar = p.getByRole('complementary',{name:'Library'});
    await sidebar.getByRole('button',{name:'Science',exact:true}).waitFor();
    await sidebar.getByRole('button',{name:'I semi in viaggio',exact:true}).waitFor();
    assert.deepEqual(p.errori,[]);
    assert.deepEqual(p.esterne,[]);
});

test('Su iPad verticale restano toccabili anche le parole dei legami fra due nodi sullo stesso livello',conChrome,async t=>{
    const p = await prepara(t,{width:820,height:1180});
    await disegna(p,true);
    async function collega(da,a,rel,tipo='padre') {
        if (await nodo(p,da).getAttribute('aria-pressed')!=='true') await nodo(p,da).tap();
        await premi(p,'Collega');
        await scegliInBolla(p.getByRole('combobox',{name:'Tipo di collegamento'}),tipo);
        await scegliNodo(p,a);
        await campo(p,'Parole del collegamento').fill(rel);
        await premi(p,'Collega');
    }
    await collega('vento','Trasporto','avviene con il');
    await collega('semi','Trasporto','succede ai');
    await collega('semi','vento','viaggiano con il','libero');
    const ostacoli = () => p.locator('.il-arco').evaluateAll(bs => {
        const tutti = [...document.querySelectorAll('.il-nodo,.il-arco')];
        return bs.filter(b=>{
            const r=b.getBoundingClientRect();
            return r.width < 43.99 || r.height < 43.99 || tutti.some(n => {
                const a=n.getBoundingClientRect();
                return n!==b && a.left<r.right && a.right>r.left && a.top<r.bottom && a.bottom>r.top;
            });
        }).map(b=>b.textContent);
    });
    assert.deepEqual(await ostacoli(),[]);
    await premi(p,'Riordina');
    await premi(p,'Centra');
    assert.deepEqual(await ostacoli(),[]);
    await premi(p,'Riordina');
    assert.deepEqual(await ostacoli(),[]);
    await p.locator('.il-trasversale').tap();
    assert.equal(await campo(p,'Parole del collegamento').inputValue(),'viaggiano con il');
    assert.deepEqual(p.errori,[]);
});

test('Condividi resta a destra senza Salva e propone solo il PDF dell’attività corrente',conChrome,async t=>{
    const p = await prepara(t);
    const testa = p.locator('.il-lettura > .mm-head');
    const condividi = testa.getByRole('button',{name:'Condividi',exact:true});
    assert.ok(await condividi.isVisible());
    assert.ok(await condividi.isDisabled(),'Il concetto centrale è ancora da confermare');
    await disegna(p,true);
    const corpo = await p.locator('.il-lettura > .mm-body').boundingBox(), posto = await condividi.boundingBox();
    assert.ok(Math.abs(corpo.x+corpo.width-posto.x-posto.width)<1 && posto.width>=44 && posto.height>=44);
    assert.equal(await condividi.innerText(),'');
    assert.ok(await condividi.locator('.lucide-share').isVisible());
    await archiviata(p);
    for (const vista of ['Mappa','Leggi','Evidenzia','Mappa']) {
        assert.equal(await pulsante(p,'Salva').count(),0);
        assert.deepEqual(await condividi.boundingBox(),posto);
        await condividi.press('Enter');
        const finestra = p.getByRole('dialog').last();
        const mappa = vista==='Mappa';
        await finestra.getByText(mappa?'Mappa in PDF':'PDF sottolineato',{exact:true}).waitFor();
        assert.doesNotMatch(await finestra.innerText(),mappa?/vault|PDF sottolineato|Pagine incluse/i:/vault|Mappa in PDF|Concetti/i);
        if (!mappa) assert.match(await finestra.innerText(),/Pagine incluse · 1/);
        await premi(p,'Annulla');
        assert.equal(await p.evaluate(()=>!!provaFoglio.cartella),false);
        await avanza(p,vista);
    }
    await scegli(p,'Biblioteca');
    assert.equal(await pulsante(p,'Condividi').count(),0);
    await premi(p,'Cestino');
    assert.equal(await pulsante(p,'Condividi').count(),0);
    assert.ok(await pulsante(p,'Le mie letture').isVisible());
    assert.deepEqual(p.esterne,[]);
    assert.deepEqual(p.errori,[]);
});

test('Il Cestino avvisa dei legami coinvolti. Ripristina recupera parola, legame e fonte', conChrome, async t=>{
    const p=await prepara(t);
    await disegna(p,true);
    await nodo(p,'vento').tap();
    await premi(p,'Collega');
    await scegliNodo(p,'Trasporto');
    await campo(p,'Parole del collegamento').fill('grazie al');
    await campo(p,'Spiegazione del legame').fill('Il vento sposta i semi.');
    await premi(p,'Collega');
    await archiviata(p);
    await premi(p,'Parole');
    await premi(p,'Modifica');
    async function togli() {
        await premi(p,'Elimina vento');
        await p.getByText('Trasporto grazie al vento',{exact:true}).last().waitFor();
        assert.equal(await p.getByRole('dialog').last().getByRole('textbox').count(),0);
        await premi(p,'Elimina');
        await pulsante(p,'Ripristina vento').waitFor();
        assert.equal(await p.locator('.il-termine').count(),1);
    }
    await togli();
    await premi(p,'Ripristina vento');
    assert.equal(await p.locator('.il-termine').count(),2);
    await togli();
    await p.keyboard.press('Escape');
    await nodo(p,'vento').waitFor({state:'detached'});
    assert.equal(await p.locator('.il-arco').count(),1);
    await premi(p,'Annulla ultima modifica');
    await nodo(p,'vento').waitFor();
    await premi(p,'Collegamento Trasporto grazie al vento');
    assert.equal(await campo(p,'Spiegazione del legame').inputValue(),'Il vento sposta i semi.');
    await premi(p,'Annulla');
    await nodo(p,'vento').tap();
    assert.equal(await pulsante(p,'Fonte').count(),0);
    await premi(p,'Mostra vento a pagina 1');
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola[aria-current]').innerText(),'vento');
    assert.equal(await p.locator('.il-tratto').count(),2);
    assert.deepEqual(p.errori,[]);
});

test('La mappa salva i rami e le spiegazioni senza riscrivere i fogli fotografati', conChrome,async t=>{
    const p = await prepara(t);
    await disegna(p,true);
    await p.evaluate(()=>{
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (dati,...args) {
            if (dati.pagine) throw new DOMException('Nessuno spazio per altre foto','QuotaExceededError');
            return put.call(this,dati,...args);
        };
    });
    await nodo(p,'vento').tap();
    await premi(p,'Collega');
    await scegliNodo(p,'Trasporto');
    await campo(p,'Parole del collegamento').fill('con il');
    await campo(p,'Spiegazione del legame').fill('I semi viaggiano nel vento.');
    await premi(p,'Collega');
    await archiviata(p);
    await riapriMappa(p);
    await premi(p,'Collegamento Trasporto con il vento');
    assert.equal(await campo(p,'Spiegazione del legame').inputValue(),'I semi viaggiano nel vento.');
    assert.deepEqual(p.errori,[]);
});

test('Se manca spazio per un collegamento, ricaricare la scheda recupera il ramo e le fonti',conChrome,async t=>{
    const p = await prepara(t);
    await disegna(p,true);
    await archiviata(p);
    await p.evaluate(()=>{
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (...args) {
            if (this.name==='fogli') throw new DOMException('Spazio esaurito','QuotaExceededError');
            return put.apply(this,args);
        };
    });
    await nodo(p,'vento').tap();
    await premi(p,'Collega');
    await scegliNodo(p,'Trasporto');
    await premi(p,'Collega');
    await pulsante(p,'Riprova').waitFor();
    assert.equal(await p.getByRole('status').filter({hasText:/^Salvata$/}).count(),0);
    await riapriMappa(p);
    await archiviata(p);
    assert.equal(await pulsante(p,'Collegamento Trasporto vento').count(),1);
    await premi(p,'Mostra vento a pagina 1');
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola.il-marcata[aria-current]').innerText(),'vento');
    assert.deepEqual(p.errori,[]);
});

test('Un’altra scheda ha già aggiornato il documento. Si può restare o tornare alla versione in Biblioteca',conChrome,async t=>{
    const p = await prepara(t);
    await disegna(p,true);
    await archiviata(p);
    await p.evaluate(async()=>{
        const db = MappAIInquadraArchivio.crea();
        const [lettura] = await db.lista();
        await db.rinomina(lettura, 'Versione più recente', 'Scienze');
    });
    await nodo(p,'vento').tap();
    await premi(p,'Collega');
    await scegliNodo(p,'Trasporto');
    await premi(p,'Collega');
    await p.getByRole('alert').filter({hasText:/lettura è cambiata/}).waitFor();
    assert.equal(await p.getByRole('status').filter({hasText:/^Salvata$/}).count(),0);
    await premi(p,'Torna in Biblioteca');
    await premi(p,'Resta qui');
    assert.equal(await pulsante(p,'Collegamento Trasporto vento').count(),1);
    await premi(p,'Torna in Biblioteca');
    await premi(p,'Scarta modifiche locali');
    await p.locator('.il-libro').getByText('Versione più recente',{exact:true}).tap();
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    assert.equal(await pulsante(p,'Collegamento Trasporto vento').count(),0);
    assert.equal(await p.locator('.il-arco').count(),1);
    await archiviata(p);
    assert.deepEqual(p.errori,[]);
});

async function rallentaConferma(p) {
    // Ritarda solo la notifica di completamento, dopo la scrittura reale in IndexedDB.
    await p.evaluate(()=>{
        const proto=Object.getOwnPropertyDescriptor(IDBTransaction.prototype,'oncomplete');
        Object.defineProperty(IDBTransaction.prototype,'oncomplete',{
            ...proto, set(fn) {
                if (!this.objectStoreNames.contains('fogli') || this.mode!=='readwrite') return proto.set.call(this,fn);
                Object.defineProperty(IDBTransaction.prototype,'oncomplete',proto);
                proto.set.call(this,e=>{window.scritturaFinita=()=>fn(e);});
            }
        });
    });
}
test('Ricarica immediata con un secondo collegamento mentre il primo è in scrittura',conChrome,async t=>{
    const p=await prepara(t);
    await disegna(p,true);
    await archiviata(p);
    await rallentaConferma(p);
    for (const [figlio,padre] of [['vento','Trasporto'],['semi','vento']]) {
        await nodo(p,figlio).tap();
        await premi(p,'Collega');
        await scegliNodo(p,padre);
        await premi(p,'Collega');
        if (figlio==='vento') await p.waitForFunction(()=>!!window.scritturaFinita);
    }
    assert.equal(await p.locator('.il-arco').count(),3);
    assert.equal(await p.getByRole('status').filter({hasText:/^Salvata$/}).count(),0);
    await riapriMappa(p);
    assert.equal(await pulsante(p,'Collegamento Trasporto vento').count(),1);
    assert.equal(await pulsante(p,'Collegamento vento semi').count(),1);
    await archiviata(p);
    await riapriMappa(p);
    await verificaEtichettaNodo(p,'semi','semi · Trasporto · Livello 3');
    assert.deepEqual(p.errori,[]);
});

test('Se cambia la pagina durante una scrittura, la Biblioteca ricorda quella raggiunta per ultima',conChrome,async t=>{
    const p=await prepara(t,{scelte:['Più pagine']});
    await disegna(p,true);
    await archiviata(p);
    await rallentaConferma(p);
    await premi(p,'Riordina');
    await p.waitForFunction(()=>!!window.scritturaFinita);
    await avanza(p,'Mappa');
    await premi(p,'Pagina successiva');
    await p.getByText('Pagina 2',{exact:true}).waitFor();
    await p.evaluate(()=>scritturaFinita());
    await archiviata(p);
    await p.reload();
    await scegli(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    await p.locator('.il-foto img').waitFor();
    assert.equal(await p.locator('.il-foto img').getAttribute('alt'),'Pagina fotografata 2');
    assert.deepEqual(p.errori,[]);
});

test('Annulla da tastiera durante la scrittura conserva la nuova versione anche all’uscita', conChrome,async t=>{
    const p=await prepara(t);
    await disegna(p,true);
    await archiviata(p);
    await nodo(p,'semi').tap();
    await premi(p,'Descrivi');
    await campo(p,'Descrizione').fill('Descrizione da annullare');
    await rallentaConferma(p);
    await premi(p,'Conferma');
    await p.waitForFunction(()=>!!window.scritturaFinita);
    await pulsante(p,'Annulla ultima modifica').press('Enter');
    assert.equal(await p.getByRole('status').filter({hasText:/^Salvata$/}).count(),0);
    await scegli(p,'Studia');
    await p.evaluate(()=>scritturaFinita());
    await p.locator('.il-box').waitFor({state:'detached'});
    await riapriMappa(p);
    await nodo(p,'semi').tap();
    await premi(p,'Descrivi');
    assert.equal(await campo(p,'Descrizione').inputValue(),'');
    assert.deepEqual(p.errori,[]);
});

test('La scelta in Collega ordina per area, tiene distinti gli omonimi e segue i tre stili della Cabina',conChrome,async t=>{
    const p = await prepara(t,{width:1366,height:1024});
    await disegna(p);
    await premi(p,'Aree');
    await nuovaArea(p,'Clima','Giallo');
    await nuovaArea(p,'Paesaggio','Azzurro');
    await premi(p,'Fatto');
    await premi(p,'Modifica semi');
    await premi(p,'Area di semi: Trasporto');
    await p.getByRole('menuitemradio',{name:'Da sistemare'}).tap();
    await campo(p,'Parola chiave').fill('vento');
    await premi(p,'Aggiorna');
    for (const [stile,colore,simbolo] of [
        ['Solo colore',true,false],['Solo simboli',false,true],['Colore e simboli',true,true]
    ]) {
        await premi(p,'Apri la Cabina di Leggi');
        await scegliInBolla(p.getByRole('combobox',{name:'Nodi della mappa'}),{label:stile});
        await premi(p,'Fatto');
        await selezionaNodo(p,'Paesaggio');
        await premi(p,'Collega');
        const apri=pulsante(p,'Altro concetto');
        await apri.press('ArrowDown');
        const menu=p.getByRole('menu',{name:'Altro concetto'});
        const gruppi=menu.getByRole('group');
        await menu.waitFor();
        assert.deepEqual(await gruppi.evaluateAll(gs=>gs.map(g=>g.getAttribute('aria-label'))),
            ['Centro','Aree tematiche · L1','Trasporto','Da sistemare']);
        assert.deepEqual(await menu.getByRole('menuitemradio').allInnerTexts(),
            ['I semi in viaggio','Trasporto','Clima','vento · 1','vento · 2']);
        const segno=gruppi.nth(2).locator('.il-segno-nodo');
        assert.equal(await segno.evaluate(n=>getComputedStyle(n).backgroundColor==='rgb(137, 237, 183)'),colore);
        assert.equal(await segno.locator('svg').isVisible(),simbolo);
        await p.keyboard.press('End');
        await p.keyboard.press('Enter');
        await menu.waitFor({state:'hidden'});
        assert.match(await apri.innerText(),/vento · 2/);
        await apri.tap();
        assert.equal(await menu.locator('[aria-checked=true]').innerText(),'vento · 2');
        await p.setViewportSize({width:820,height:1180});
        await p.waitForFunction(()=>{
            const m=document.querySelector('.il-menu-nodi:popover-open')?.getBoundingClientRect();
            return m && m.left>=0 && m.right<=innerWidth && m.top>=0 && m.bottom<=innerHeight;
        });
        await p.keyboard.press('Escape');
        assert.equal(await p.getByRole('dialog',{name:'Collega i concetti'}).count(),1);
        await premi(p,'Annulla');
    }
    assert.deepEqual(p.errori,[]);
});

test('Eliminare da Collega con etichette nascoste conserva gli altri legami e annulla anche la rimozione trasversale',conChrome,async t=>{
    const p=await prepara(t);
    await disegna(p,true);
    const crea=async (nome,libero,rel)=>{
        await selezionaNodo(p,'vento');
        await premi(p,'Collega');
        if (libero) await scegliInBolla(p.getByRole('combobox',{name:'Tipo di collegamento'}),'libero');
        await scegliNodo(p,nome);
        await campo(p,'Parole del collegamento').fill(rel);
        await campo(p,'Spiegazione del legame').fill('Resta la spiegazione.');
        await premi(p,'Collega');
    };
    await crea('Trasporto',false,'con il');
    await crea('semi',true,'sposta');
    await premi(p,'Parole dei legami');
    assert.equal(await p.locator('.il-arco').count(),3);
    await selezionaNodo(p,'vento');
    await premi(p,'Collega');
    const elimina=()=>premi(p,'Elimina collegamento vento sposta semi');
    await elimina();
    await p.getByText('Resta la spiegazione.',{exact:true}).last().waitFor();
    assert.equal(await p.getByRole('dialog').last().getByRole('textbox').count(),0);
    await premi(p,'Annulla');
    await elimina();
    await premi(p,'Elimina');
    await p.getByRole('dialog',{name:'Collega i concetti'}).waitFor({state:'hidden'});
    assert.equal(await p.locator('.il-arco').count(),2);
    assert.equal(await p.locator('.il-nodo').count(),4);
    await premi(p,'Annulla ultima modifica');
    assert.equal(await p.locator('.il-arco').count(),3);
    await premi(p,'Parole dei legami');
    await premi(p,'Collegamento vento sposta semi');
    assert.equal(await campo(p,'Spiegazione del legame').inputValue(),'Resta la spiegazione.');
    await premi(p,'Elimina collegamento');
    await premi(p,'Elimina');
    await archiviata(p);
    await riapriMappa(p);
    assert.equal(await p.locator('.il-arco').count(),2);
    assert.equal(await pulsante(p,'Collegamento Trasporto con il vento').count(),1);
    assert.deepEqual(p.errori,[]);
});

test('La Cabina collega le aree libere solo su attivazione, nuovo centro o area. Riaprire non ricrea un ramo eliminato',conChrome,async t=>{
    const p=await prepara(t);
    await premi(p,'Apri la Cabina di Leggi');
    const opzione=p.getByRole('checkbox',{name:'Collega le aree al centro'});
    assert.equal(await opzione.isChecked(),false);
    await premi(p,'Fatto');
    await disegna(p);
    const quanti=async n=>assert.equal(await p.locator('.il-arco').count(),n);
    await quanti(0);
    await automatici(p);
    await quanti(1);
    await selezionaNodo(p,'Trasporto');
    await premi(p,'Collega');
    await premi(p,'Elimina collegamento I semi in viaggio Trasporto');
    await premi(p,'Elimina');
    await p.getByRole('dialog',{name:'Collega i concetti'}).waitFor({state:'hidden'});
    await quanti(0);
    await premi(p,'Aree');
    await nuovaArea(p,'Vita','Giallo');
    await premi(p,'Fatto');
    await quanti(1);
    await archiviata(p);
    await riapriMappa(p);
    await quanti(1);
    await selezionaNodo(p,'Trasporto');
    await premi(p,'Descrivi');
    await campo(p,'Nome dell’area').fill('Vento e acqua');
    await premi(p,'Conferma');
    await quanti(1);
    await automatici(p,false);
    await quanti(1);
    await premi(p,'Aree');
    await nuovaArea(p,'Clima','Azzurro');
    await premi(p,'Fatto');
    await quanti(1);
    await automatici(p);
    await quanti(3);
    await premi(p,'Annulla ultima modifica');
    await quanti(1);
    assert.deepEqual(p.errori,[]);
});

const catena = p=>p.getByRole('button',{name:'Collega da questo nodo',exact:true});
const fraseLegame = p=>p.locator('.il-modulo .il-frase > span');

test('Catena. Rilascio sullo sfondo e gesto interrotto non cambiano i nodi, il ciclo resta bloccato',conChrome,async t=>{
    const p=await prepara(t);
    await disegna(p,true);
    await selezionaNodo(p,'vento');
    const c=catena(p);
    const a=await c.boundingBox(), tavola=await p.locator('.il-tavola').boundingBox();
    const posizioni=()=>p.locator('.il-nodo').evaluateAll(v=>v.map(b=>[b.style.left,b.style.top]));
    const prima=await posizioni();
    for (const annulla of [false,true]) {
        await p.mouse.move(a.x+a.width/2,a.y+a.height/2);
        await p.mouse.down();
        await p.mouse.move(tavola.x+6,tavola.y+5,{steps:5});
        assert.ok(await p.locator('.il-traccia').isVisible());
        if (annulla) await p.keyboard.press('Escape');
        await p.mouse.up();
        assert.equal(await c.getAttribute('aria-pressed'),'false');
        assert.equal(await p.locator('.il-traccia').count(),0);
        assert.equal(await p.locator('.il-modulo').count(),0);
        assert.deepEqual(await posizioni(),prima);
    }
    await selezionaNodo(p,'Trasporto');
    await c.tap(); await nodo(p,'vento').tap();
    await premi(p,'Collega');
    await archiviata(p);
    await selezionaNodo(p,'vento');
    await c.tap(); await nodo(p,'Trasporto').tap();
    assert.ok(await pulsante(p,'Collega').isDisabled());
    await p.getByText(/Un ramo non può tornare/).waitFor();
    await premi(p,'Annulla');
    await p.locator('.il-arco').filter({hasText:'Scrivi legame'}).last().tap();
    await premi(p,'Inverti direzione');
    const avviso=p.getByRole('checkbox',{name:'Confermo il cambio di genitore'});
    await avviso.waitFor();
    assert.ok(await pulsante(p,'Aggiorna legame').isDisabled());
    await avviso.check();
    await premi(p,'Aggiorna legame');
    await archiviata(p);
    await p.getByRole('button',{name:'Annulla ultima modifica'}).tap();
    await archiviata(p);
    assert.equal(await p.locator('.il-arco').count(),2);
    assert.deepEqual(p.errori,[]);
});
test('Catena al tocco. La freccia segue i due tocchi, si può invertire, riascoltare e riaprire',conChrome,async t=>{
    const p=await prepara(t);
    await disegna(p);
    await selezionaNodo(p,'vento');
    const c=catena(p);
    const dim=await c.boundingBox();
    assert.ok(dim.width>=44 && dim.height>=44);
    await c.tap();
    assert.equal(await c.getAttribute('aria-pressed'),'true');
    await nodo(p,'semi').tap();
    assert.equal(await fraseLegame(p).textContent(),'vento … semi');
    assert.equal(await p.locator('.il-arco').count(),0);
    await campo(p,'Parole del collegamento').fill('trasporta');
    await campo(p,'Spiegazione del legame').fill('Li muove nell’aria.');
    await premi(p,'Inverti direzione');
    assert.equal(await fraseLegame(p).textContent(),'semi trasporta vento');
    await premi(p,'Inverti direzione');
    await premi(p,'Ascolta la frase');
    assert.equal(await p.evaluate(()=>provaFoglio.audio.at(-1)),'vento trasporta semi');
    await premi(p,'Collega');
    await archiviata(p);
    await riapriMappa(p);
    await selezionaNodo(p,'vento');
    await catena(p).tap(); await nodo(p,'semi').tap();
    assert.equal(await campo(p,'Spiegazione del legame').inputValue(),'Li muove nell’aria.');
    await premi(p,'Inverti direzione');
    await premi(p,'Aggiorna legame');
    await archiviata(p);
    await riapriMappa(p);
    assert.equal(await p.locator('.il-arco').count(),1);
    await premi(p,'Collegamento semi trasporta vento');
    assert.equal(await campo(p,'Spiegazione del legame').inputValue(),'Li muove nell’aria.');
    assert.deepEqual(p.errori,[]);
});
test('Catena trascinata. Freccia provvisoria, rilascio sul bersaglio, annullamento e legame trasversale',conChrome,async t=>{
    const p=await prepara(t,{width:1024,height:768});
    await disegna(p,true);
    await selezionaNodo(p,'vento');
    const prima=await nodo(p,'vento').boundingBox();
    const a=await catena(p).boundingBox(), b=await nodo(p,'semi').boundingBox();
    await p.mouse.move(a.x+a.width/2,a.y+a.height/2); await p.mouse.down();
    await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:9});
    assert.ok(await p.locator('.il-traccia').isVisible());
    assert.ok(await nodo(p,'semi').evaluate(n=>n.classList.contains('il-destinazione')));
    assert.deepEqual(await nodo(p,'vento').boundingBox(),prima);
    await p.mouse.up();
    assert.equal(await fraseLegame(p).textContent(),'vento … semi');
    assert.equal(await p.locator('.il-traccia:visible').count(),0);
    await premi(p,'Annulla');
    assert.equal(await p.locator('.il-arco').count(),1);
    await catena(p).press('Enter'); await nodo(p,'semi').press('Enter');
    await scegliInBolla(p.getByRole('combobox',{name:'Tipo di collegamento'}),'libero');
    await premi(p,'Inverti direzione');
    assert.equal(await fraseLegame(p).textContent(),'semi … vento');
    await campo(p,'Parole del collegamento').fill('viaggiano col');
    await premi(p,'Collega');
    await archiviata(p);
    assert.equal(await p.locator('.il-arco.il-trasversale').count(),1);
    assert.ok(await pulsante(p,'Collegamento semi viaggiano col vento').isVisible());
    assert.deepEqual(p.errori,[]);
});
test('Catena. Esc, secondo tocco, cambio di vista e vincoli sul centro non creano legami',conChrome,async t=>{
    const p=await prepara(t,{width:820,height:1180});
    await disegna(p,true);
    await selezionaNodo(p,'Trasporto');
    const c=catena(p);
    await c.tap(); await p.keyboard.press('Escape');
    assert.equal(await c.getAttribute('aria-pressed'),'false');
    await c.tap(); await c.tap();
    assert.equal(await c.getAttribute('aria-pressed'),'false');
    await c.tap(); await nodo(p,'I semi in viaggio').tap();
    assert.ok(await pulsante(p,'Collega').isDisabled());
    await premi(p,'Annulla');
    await c.tap(); await avanza(p,'Mappa');
    await avanza(p,'Leggi'); await avanza(p,'Evidenzia');
    await selezionaNodo(p,'Trasporto');
    assert.equal(await c.getAttribute('aria-pressed'),'false');
    assert.equal(await p.locator('.il-arco').count(),1);
    assert.deepEqual(p.errori,[]);
});
