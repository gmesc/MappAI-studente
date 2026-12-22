const { test } = require('node:test');
const assert = require('node:assert/strict');
const { avvia, ricarica, vista, avanza, azioneFoto, scegliInBolla } = require('../tools/inquadra/banco.cjs');
const suIPad = {skip:process.env.MAPPAI_TEST_IPAD !== '1'};
const premi = (p,name) => p.getByRole('button',{name,exact:true}).last().tap();
const pagina = (p,n,quante) => p.locator('.il-numero').filter({hasText:n+' / '+quante}).waitFor();
const tipo = p=>p.getByRole('combobox',{name:'Tipo di documento',exact:true});
const separa = p=>p.getByRole('checkbox',{name:'Separa le pagine',exact:true});

async function apri(p,nome) {
    await p.locator('.mn-briciole__l--menu').last().tap();
    await p.getByRole('menuitemradio',{name:nome,exact:true}).tap();
}
async function libro(t,opzioni={}) {
    const p=await avvia(t,{caso:'aperto',...opzioni});
    await apri(p,'Leggi');
    return p;
}
async function riapri(p) {
    await ricarica(p);
    await apri(p,'Biblioteca');
    await p.locator('.il-libro .il-titolo').first().tap();
}
async function archivio(p) {
    return p.evaluate(async()=>{
        const db = MappAIInquadraArchivio.crea();
        const libri = await db.lista();
        if (libri.length!==1) return libri.length;
        return (await db.apri(libri[0].id)).pagine.map(p=>p.dati.lines[0]?.text);
    });
}
const coppia = ['I semi in viaggio','La germinazione'];

test('Libro aperto in Leggi · coppia ordinata, voce, aggiunta e disattivazione dalla Cabina',suIPad,async t=>{
    const p=await libro(t);
    assert.ok(await separa(p).isChecked());
    await scegliInBolla(tipo(p),{label:'Libro aperto'});
    await p.getByRole('slider',{name:'Curvatura del libro'}).fill('77');
    await premi(p,'Fotografa');
    await pagina(p,1,2);
    assert.deepEqual(await p.evaluate(()=>provaFoglio.opzioni.map(v=>[v.tipo,v.separa,v.intensita])),[['aperto',true,77]]);
    await premi(p,'Ascolta');
    await premi(p,'Pagina successiva');
    await premi(p,'Ascolta');
    assert.deepEqual(await p.evaluate(()=>provaFoglio.audio.slice(0,2)),coppia);
    assert.deepEqual(await archivio(p),coppia);
    await azioneFoto(p,'Aggiungi pagina');
    await pagina(p,3,4);
    await premi(p,'Apri la Cabina di Leggi');
    await separa(p).uncheck();
    await premi(p,'Aggiungi pagina');
    await pagina(p,5,5);
    await riapri(p);
    await pagina(p,5,5);
    assert.deepEqual(await archivio(p),[...coppia,...coppia,coppia[0]]);
    assert.deepEqual(p.esterne,[]);
    assert.deepEqual(p.errori,[]);
});

test('Rifare la pagina 2 lascia la fonte sulla 4, anche dopo Gomma e riapertura',suIPad,async t=>{
    const p=await libro(t);
    await p.getByRole('checkbox',{name:'Più pagine'}).check();
    await premi(p,'Fotografa');
    await pagina(p,1,4);
    for (let i=1;i<4;i++) await premi(p,'Pagina successiva');
    await vista(p,'Mista');
    await avanza(p,'Leggi');
    const voce = p.locator('.il-parola').getByText('vento',{exact:true});
    await voce.tap();
    await premi(p,'Aggiungi parola');
    await premi(p,'Gomma');
    await voce.tap();
    await azioneFoto(p,'Rifai foto');
    await p.getByText('Pagina con parole chiave',{exact:true}).waitFor();
    await premi(p,'Tieni questa pagina');
    await premi(p,'Pagina precedente');
    await premi(p,'Pagina precedente');
    await azioneFoto(p,'Rifai foto');
    await premi(p,'Fotografa di nuovo');
    await pagina(p,2,4);
    await p.waitForFunction(()=>provaFoglio.opzioni.length===2 && !document.querySelector('.il-contenuto[aria-busy]'));
    const op=await p.evaluate(()=>provaFoglio.opzioni.at(-1));
    assert.equal(op.separa,false);
    assert.equal(op.multipla,false);
    await riapri(p);
    await pagina(p,2,4);
    assert.deepEqual(await archivio(p),[coppia[0],coppia[0],...coppia]);
    await premi(p,'Parole');
    await premi(p,'Modifica');
    await premi(p,'Ripristina sottolineatura di vento a pagina 4');
    await premi(p,'Mostra vento a pagina 4');
    await pagina(p,4,4);
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola.il-marcata').innerText(),'vento');
    assert.deepEqual(p.errori,[]);
});

test('Una seconda metà corrotta non altera il documento aperto, anche se il JPEG ha i marcatori',suIPad,async t=>{
    const p=await libro(t);
    await premi(p,'Fotografa');
    await pagina(p,1,2);
    for (const guasto of [true,'troncato']) {
        await p.evaluate(g=>{provaFoglio.guasto=g;},guasto);
        await azioneFoto(p,'Aggiungi pagina');
        await p.getByRole('alert').filter({hasText:/pagina completa/}).waitFor();
        assert.deepEqual(await archivio(p),coppia);
        await pagina(p,1,2);
    }
    await p.evaluate(()=>{provaFoglio.guasto=false;});
    await azioneFoto(p,'Aggiungi pagina');
    await pagina(p,3,4);
    assert.deepEqual(await archivio(p),[...coppia,...coppia]);
    assert.deepEqual(p.errori,[]);
});

test('Poco spazio per la seconda coppia · in archivio rimane la prima fino alla riuscita di Riprova',suIPad,async t=>{
    const p=await libro(t);
    await premi(p,'Fotografa');
    await pagina(p,1,2);
    await p.evaluate(()=>{
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (...args) {
            if (this.name==='indice' && args[0]?.totale===4) throw new DOMException('Spazio esaurito','QuotaExceededError');
            return put.apply(this,args);
        };
        provaFoglio.libera=()=>{IDBObjectStore.prototype.put=put;};
    });
    await azioneFoto(p,'Aggiungi pagina');
    await p.getByRole('alert').filter({hasText:/Spazio insufficiente/}).waitFor();
    assert.deepEqual(await archivio(p),coppia);
    await p.evaluate(()=>provaFoglio.libera());
    await premi(p,'Riprova');
    await p.getByRole('alert').filter({hasText:/Spazio insufficiente/}).waitFor({state:'hidden'});
    await riapri(p);
    await pagina(p,3,4);
    assert.deepEqual(await archivio(p),[...coppia,...coppia]);
    assert.deepEqual(p.errori,[]);
});

test('La verifica su un libro è temporanea. I PDF conservano le pagine numerate dal documento',suIPad,async t=>{
    const p=await libro(t,{pdf:true,width:768,height:1024});
    await scegliInBolla(tipo(p),{label:'Libro aperto'});
    await p.getByRole('checkbox',{name:'Modalità verifica'}).check();
    await premi(p,'Fotografa');
    await pagina(p,1,2);
    await premi(p,'Pagina successiva');
    await vista(p,'Testo');
    await premi(p,'Ascolta');
    assert.equal(await p.evaluate(()=>provaFoglio.audio[0]),coppia[1]);
    assert.equal(await archivio(p),0);
    assert.equal(await p.getByRole('button',{name:'Condividi'}).count(),0);
    await ricarica(p);
    assert.equal(await archivio(p),0);
    await apri(p,'Biblioteca');
    await premi(p,'Importa PDF');
    await premi(p,'Scegli da File');
    await pagina(p,1,2);
    assert.deepEqual(await archivio(p),coppia);
    assert.deepEqual(p.errori,[]);
});

test('Leggi spiega come inquadrare un libro e nasconde il cursore se la foto rimane unica',suIPad,async t=>{
    const p=await libro(t,{width:1024,height:768});
    await scegliInBolla(tipo(p),{label:'Libro aperto'});
    const indizio=p.locator('.il-inizio .il-consiglio');
    assert.match(await indizio.innerText(),/dorso/);
    await separa(p).uncheck();
    assert.equal(await p.getByRole('slider',{name:'Curvatura del libro'}).count(),0);
    assert.match(await indizio.innerText(),/unica pagina/);
    await scegliInBolla(tipo(p),{label:'Pagina di libro'});
    assert.equal(await separa(p).count(),0);
    assert.match(await indizio.innerText(),/una pagina alla volta/);
    await scegliInBolla(tipo(p),{label:'Foglio piano'});
    assert.match(await indizio.innerText(),/quattro angoli/);
    await scegliInBolla(tipo(p),{label:'Automatico'});
    assert.equal(await separa(p).isChecked(),false);
    assert.deepEqual(p.errori,[]);
});

test('Rifai protegge anche la voce recuperabile e aggiungere due pagine conserva Annulla',suIPad,async t=>{
    const p=await libro(t);
    await premi(p,'Fotografa');
    await pagina(p,1,2);
    await vista(p,'Mista');
    await avanza(p,'Leggi');
    await p.locator('.il-parola').getByText('vento',{exact:true}).tap();
    await premi(p,'Aggiungi parola');
    await premi(p,'Parole');
    await premi(p,'Modifica');
    await premi(p,'Elimina vento');
    await premi(p,'Elimina');
    await p.getByRole('button',{name:'Ripristina vento'}).waitFor();
    await p.keyboard.press('Escape');
    await azioneFoto(p,'Rifai foto');
    await p.getByText('Pagina con parole chiave',{exact:true}).waitFor();
    await premi(p,'Aggiungi pagina');
    await pagina(p,3,4);
    await premi(p,'Parole');
    await premi(p,'Ripristina vento');
    await premi(p,'Mostra vento a pagina 1');
    await pagina(p,1,4);
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola.il-marcata').innerText(),'vento');
    await apri(p,'Leggi');
    await premi(p,'Fotografa');
    await pagina(p,1,2);
    await azioneFoto(p,'Rifai foto');
    await p.getByText('Rifare la foto?',{exact:true}).waitFor();
    await premi(p,'Tieni questa pagina');
    assert.deepEqual(p.errori,[]);
});
