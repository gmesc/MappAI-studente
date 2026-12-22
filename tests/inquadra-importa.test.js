const {test} = require('node:test');
const assert = require('node:assert/strict');
const { scegliInBolla, avvia,vista,avanza} = require('../tools/inquadra/banco.cjs');
const conChrome = {skip:process.env.MAPPAI_TEST_IPAD !== '1'};
const pulsante = (p,nome) => p.getByRole('button',{name:nome,exact:true}).last();
const premi = (p,nome) => pulsante(p,nome).tap();

async function biblioteca(p) {
    await p.locator('.mn-briciole__l--menu').last().tap();
    await p.getByRole('menuitemradio',{name:'Biblioteca',exact:true}).tap();
}

async function scegliFile(p, lingua = 'it') {
    await premi(p,'Importa PDF');
    await scegliInBolla(p.getByRole('combobox',{name:'Lingua del PDF'}),lingua);
    await premi(p,'Scegli da File');
}

test('Importa un PDF intero, ascolta e ritrova dalla mappa la parola della seconda pagina',conChrome,async t=>{
    const p = await avvia(t,{pdf:true});
    await biblioteca(p);
    await scegliFile(p);
    await p.locator('.il-foto img').waitFor();
    assert.equal(await p.evaluate(()=>provaFoglio.linguaPDF),'it');
    await premi(p,'Pagina successiva');
    await vista(p,'Testo');
    await premi(p,'Ascolta');
    assert.equal(await p.evaluate(()=>provaFoglio.audio.at(-1)),'La germinazione');
    await avanza(p,'Leggi');
    await p.locator('.il-parola').getByText('germinazione',{exact:true}).tap();
    await premi(p,'Aggiungi parola');
    await avanza(p,'Evidenzia');
    await p.getByRole('textbox',{name:'Concetto centrale'}).fill('Crescita');
    await premi(p,'Avanti');
    await premi(p,'Apri mappa');
    await p.getByRole('status').filter({hasText:/^Salvata$/}).waitFor();
    await p.reload();
    await biblioteca(p);
    await p.locator('.il-libro').filter({hasText:'Piante e semi'}).getByText('Piante e semi',{exact:true}).tap();
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    await premi(p,'Mostra germinazione a pagina 2');
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-foto img').getAttribute('alt'),'Pagina fotografata 2');
    assert.equal(await p.locator('.il-parola.il-marcata[aria-current]').innerText(),'germinazione');
    await premi(p,'Condividi');
    await p.getByText('Pagine incluse · 2',{exact:true}).waitFor();
    assert.deepEqual(p.esterne,[]);
    assert.deepEqual(p.errori,[]);
});

test('Si può annullare il PDF già in elaborazione o da File senza creare una lettura',conChrome,async t=>{
    const p = await avvia(t,{pdf:true,caso:'pdfAttende'});
    await biblioteca(p);
    await scegliFile(p,'de');
    await p.getByText('Pagina 1 / 2',{exact:true}).waitFor();
    await premi(p,'Annulla importazione');
    assert.equal(await p.evaluate(()=>provaFoglio.linguaPDF),'de');
    assert.equal(await p.evaluate(()=>provaFoglio.annullati),1);
    assert.equal(await p.locator('.il-libro').count(),0);
    await p.evaluate(()=>{ provaFoglio.caso='pdfAnnullato'; });
    await scegliFile(p);
    await p.locator('.il-progresso-importa').waitFor({state:'hidden'});
    assert.equal(await p.locator('.il-libro').count(),0);
    assert.deepEqual(p.errori,[]);
});

test('Un PDF protetto o uno spazio insufficiente lasciano vuota la Biblioteca e si può riprovare',conChrome,async t=>{
    const p = await avvia(t,{pdf:true,caso:'pdfProtetto'});
    await biblioteca(p);
    await scegliFile(p);
    await p.getByRole('alert').filter({hasText:/protetto da una password/}).waitFor();
    assert.equal(await p.locator('.il-libro').count(),0);
    await p.evaluate(()=>{
        provaFoglio.caso = '';
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (...args) {
            if (this.name==='fogli') throw new DOMException('Spazio esaurito','QuotaExceededError');
            return put.apply(this,args);
        };
        provaFoglio.ripristina = () => { IDBObjectStore.prototype.put = put; };
    });
    await scegliFile(p);
    await p.getByRole('alert').filter({hasText:/Spazio insufficiente/}).waitFor();
    assert.equal(await p.locator('.il-libro').count(),0);
    await p.evaluate(()=>provaFoglio.ripristina());
    await scegliFile(p);
    await p.locator('.il-foto img').waitFor();
    await biblioteca(p);
    await p.locator('.il-libro').getByText('Piante e semi',{exact:true}).waitFor();
    assert.equal(await p.locator('.il-libro').count(),1);
    assert.deepEqual(p.errori,[]);
});
test('Entrambe le pagine del PDF conservano l’ordine di lettura nuovo anche dopo il salvataggio',conChrome,async t=>{
    const p=await avvia(t,{pdf:true,caso:'libro'});
    await biblioteca(p);
    await scegliFile(p);
    await p.locator('.il-foto img').waitFor();
    const righe=await p.evaluate(async()=>{
        const db=window.MappAIInquadraArchivio.crea();
        const {pagine}=await db.apri((await db.lista())[0].id);
        return pagine.map(({dati})=>[dati.impaginazione,window.MappAIInquadraCore.pagina(dati).blocchi.map(b=>b.testo)]);
    });
    assert.deepEqual(righe,Array(2).fill([2,['Le piante','La fotosintesi usa la luce.','Il suolo ospita radici.']]));
    assert.deepEqual(p.errori,[]);
});
