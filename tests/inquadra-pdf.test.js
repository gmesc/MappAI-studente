const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pluginFoto, azioneFoto, scegliInBolla, avvia, ricarica, vista, avanza } = require('../tools/inquadra/banco.cjs');
const conChrome = {skip:process.env.MAPPAI_TEST_IPAD!=='1'};
const premi = (p,name) => p.getByRole('button',{name,exact:true}).last().tap();
const scrivi = (p,name,v) => p.getByRole('textbox',{name,exact:true}).last().fill(v);
const formato = (p,name) => p.getByRole('radio',{name,exact:true}).check();

async function prepara(t, caso, nomi = ['vento'], nativa) {
    const p = await avvia(t,{caso,nativa,width:1024,height:1366});
    if (caso === 'regola') await p.evaluate(pluginFoto);
    await p.locator('.mn-briciole__l--menu').last().tap();
    await p.getByRole('menuitemradio',{name:'Leggi',exact:true}).tap();
    if (caso !== 'aperto') await p.getByRole('checkbox',{name:'Più pagine'}).check();
    await premi(p,'Fotografa');
    await vista(p,'Testo');
    await avanza(p,'Leggi');
    await premi(p,'Nuova area');
    await scrivi(p,'Nome dell’area','Natura');
    await formato(p,'Verde');
    await premi(p,'Crea area');
    for (const [i,nome] of nomi.entries()) {
        if (i) await premi(p,'Pagina successiva');
        await p.locator('.il-parola').getByText(nome,{exact:true}).first().tap();
        await premi(p,'Aggiungi parola');
    }
    await avanza(p,'Evidenzia');
    await premi(p,'Apri la Cabina di Leggi');
    await p.getByRole('checkbox',{name:'Collega le aree al centro'}).check();
    await premi(p,'Fatto');
    await scrivi(p,'Concetto centrale','L’aria e la città');
    await premi(p,'Avanti');
    await premi(p,'Apri mappa');
    await p.locator('.il-tavola').waitFor();
    await p.addScriptTag({url:'js/vendor/pdf.min.js'});
    await p.evaluate(()=>{
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/vendor/pdf.worker.min.js';
        const prova = window.condivisione = {file:[],rimossi:[],chiamate:[]};
        Capacitor.Plugins.Filesystem = {
            async writeFile({path,directory,data}) {
                prova.file.push({path,directory,data});
                return {uri:'file:///tmp/'+path};
            },
            async deleteFile({path,directory}) { prova.rimossi.push({path,directory}); }
        };
        Capacitor.Plugins.Share = {async share(opzioni) {
            prova.chiamate.push(opzioni);
            if (prova.errore) throw Error(prova.errore);
        }};
    });
    return p;
}

async function leggiPDF(p) {
    await p.waitForFunction(()=>condivisione.rimossi.length>0);
    return p.evaluate(async()=>{
        const {file,rimossi,chiamate} = condivisione;
        const {data,path,directory} = file[0];
        const bytes = Uint8Array.from(atob(data),c=>c.charCodeAt(0));
        const doc = await pdfjsLib.getDocument({data:bytes}).promise;
        const pagine = [];
        for (let i=1;i<=doc.numPages;i++) {
            const pagina = await doc.getPage(i);
            const testo = (await pagina.getTextContent()).items.map(v=>v.str).join(' ');
            const vista = pagina.getViewport({scale:1});
            const c = document.createElement('canvas');
            c.width = Math.ceil(vista.width);
            c.height = Math.ceil(vista.height);
            const ctx = c.getContext('2d');
            await pagina.render({viewport:vista,canvasContext:ctx}).promise;
            const pixel = ctx.getImageData(0,0,c.width,c.height).data;
            let verde = 0, scuro = 0, griglia = 0, casella = 0, x = 0, y = 0;
            for (let j=0;j<pixel.length;j+=4) {
                const r = pixel[j], g = pixel[j+1], b = pixel[j+2];
                if (g>195 && g-r>50 && g-b>20) {
                    verde++;
                    x += (j/4)%c.width;
                    y += Math.floor((j/4)/c.width);
                }
                if (r<120 && g<120 && b<120) scuro++;
                if ((j/4)%c.width < 32 && r<249 && b-r>=4) griglia++;
                if (r===244 && g===248 && b===252) casella++;
            }
            pagine.push({angolo:ctx.getImageData(12,12,1,1).data[0],testo,verde,scuro,griglia,casella,x:verde && x/verde/c.width,y:verde && y/verde/c.height});
        }
        await doc.destroy();
        return {pagine,rimossi,chiamate,path,directory,cartella:!!provaFoglio.cartella};
    });
}
function verificaCondivisione(r) {
    assert.equal(r.directory,'CACHE');
    assert.match(r.path,/^[a-zA-Z0-9-]+\.pdf$/);
    assert.equal(r.chiamate.length,1);
    assert.equal(r.chiamate[0].url,'file:///tmp/'+r.path);
    assert.deepEqual(r.rimossi,[{path:r.path,directory:r.directory}]);
    assert.equal(r.cartella,false);
}

test('Il PDF riprende la griglia e i nodi della mappa senza comandi, caselle vuote o pagine superflue',conChrome,async t=>{
    const p = await prepara(t);
    assert.ok(await p.getByText('Scrivi legame',{exact:true}).isVisible());
    await premi(p,'Riordina');
    await premi(p,'Condividi');
    await premi(p,'Esporta PDF');
    const r = await leggiPDF(p);
    verificaCondivisione(r);
    assert.equal(r.pagine.length,1);
    const foglio = r.pagine[0];
    assert.doesNotMatch(foglio.testo,/Scrivi legame|Livelli|Mappa dei concetti|Concetti \d|Rivedi/);
    assert.match(foglio.testo,/Natura/);
    assert.ok(foglio.verde>100 && foglio.griglia>15,JSON.stringify(foglio));
    assert.equal(foglio.casella,0);
    assert.deepEqual(p.errori,[]);
});

test('Mappa in PDF comprende rami nascosti, testi lunghi e spiegazioni senza includere la pagina',conChrome,async t=>{
    const p = await prepara(t);
    await p.locator('.il-nodo-parola').tap();
    await premi(p,'Descrivi');
    await scrivi(p,'Descrizione','È aria in movimento. '.repeat(260)+'Fine della descrizione.');
    await premi(p,'Conferma');
    await premi(p,'Collega');
    await premi(p,'Altro concetto');
    await p.getByRole('menuitemradio',{name:'Natura',exact:true}).tap();
    await scrivi(p,'Parole del collegamento','comprende il');
    await scrivi(p,'Spiegazione del legame','Il vento spinge le nuvole.');
    await premi(p,'Collega');
    const livelli = p.getByRole('slider',{name:'Livelli'});
    await livelli.press('Home');
    await premi(p,'Condividi');
    await premi(p,'Esporta PDF');
    const r = await leggiPDF(p);
    verificaCondivisione(r);
    const testo = r.pagine.map(f=>f.testo).join(' ').replace(/\s+/g,' ');
    assert.match(r.pagine[0].testo,/L’aria e la città/);
    assert.match(r.pagine[0].testo,/Natura/);
    assert.match(r.pagine[0].testo,/vento/);
    assert.match(r.pagine[0].testo,/comprende il/);
    assert.ok(r.pagine[0].verde>100);
    assert.ok(r.pagine.length>=3,'La descrizione prosegue sulle pagine successive');
    assert.doesNotMatch(r.pagine[0].testo,/È aria in movimento|Il vento spinge le nuvole|Scrivi legame/);
    const note = r.pagine.slice(1).map(f=>f.testo).join(' ').replace(/\s+/g,' ');
    assert.match(note,/Descrizioni dei nodi .*vento .*È aria in movimento/);
    assert.match(note,/Spiegazioni dei legami .*Natura .*comprende il .*vento .*Il vento spinge le nuvole/);
    assert.match(testo,/È aria in movimento/);
    assert.match(testo,/Fine della descrizione/);
    assert.match(testo,/Il vento spinge le nuvole/);
    assert.doesNotMatch(testo,/I semi in viaggio|Disegna una mela|cerchia i frutti/i);
    assert.equal(await livelli.inputValue(),'0');
    assert.equal(await p.locator('.il-nodo-parola').count(),0);
    assert.deepEqual(p.esterne,[]);
    assert.deepEqual(p.errori,[]);
});

test('Spiegare una freccia senza parole stampa solo la spiegazione con i nomi dei due nodi',conChrome,async t=>{
    const p=await prepara(t);
    await p.locator('.il-arco').tap();
    await scrivi(p,'Spiegazione del legame','La città dipende dalla natura.');
    await premi(p,'Aggiorna legame');
    await premi(p,'Parole dei legami');
    await premi(p,'Condividi');
    await premi(p,'Esporta PDF');
    const r = await leggiPDF(p);
    verificaCondivisione(r);
    assert.equal(r.pagine.length,2);
    assert.equal(r.pagine[0].casella,0);
    assert.doesNotMatch(r.pagine[0].testo,/Scrivi legame|dipende/);
    assert.match(r.pagine[1].testo.replace(/\s+/g,' '),/Spiegazioni dei legami .*L’aria e la città .*Natura .*La città dipende dalla natura\./);
    assert.doesNotMatch(r.pagine[1].testo,/Descrizioni dei nodi|Scrivi legame/);
    assert.deepEqual(p.errori,[]);
});

test('Il PDF sottolineato sovrappone i segni alle due foto anche dopo zoom e cambio di vista',conChrome,async t=>{
    const p = await prepara(t,'pulizia');
    await avanza(p,'Mappa');
    await premi(p,'Pagina successiva');
    await vista(p,'Testo');
    await avanza(p,'Leggi');
    await p.locator('.il-parola').getByText('vento',{exact:true}).first().tap();
    await premi(p,'Aggiungi parola');
    await p.getByRole('button',{name:/^Aggiungi rimando vento/}).tap();
    await premi(p,'Apri la Cabina di Leggi');
    await p.getByRole('checkbox',{name:'Mostra originale'}).check();
    await scegliInBolla(p.getByRole('combobox',{name:'Zoom della foto'}),'2');
    await premi(p,'Fatto');
    await premi(p,'Condividi');
    await p.getByText('PDF sottolineato',{exact:true}).waitFor();
    assert.ok(await p.getByText('Pagine incluse · 2',{exact:true}).isVisible());
    await premi(p,'Esporta PDF');
    const r = await leggiPDF(p);
    verificaCondivisione(r);
    assert.equal(r.pagine.length,2);
    for (const pagina of r.pagine) {
        assert.equal(pagina.testo,'');
        assert.ok(pagina.angolo>245,'Il PDF usa la copia di lavoro anche mentre si confronta l’originale grigio');
        assert.ok(pagina.scuro>500 && pagina.verde>100,JSON.stringify(pagina));
        // Nel foglio sintetico «vento» è sulla seconda riga, verso il margine sinistro.
        assert.ok(Math.abs(pagina.x-.16)<.035 && Math.abs(pagina.y-.18)<.015,JSON.stringify(pagina));
    }
    assert.deepEqual(p.errori,[]);
    assert.deepEqual(p.esterne,[]);
});

test('Gomma lascia il foglio ma toglie il colore anche nel PDF e preserva la mappa',conChrome,async t=>{
    const p=await prepara(t);
    const numero=await p.locator('.il-arco').count();
    await avanza(p,'Mappa');
    await vista(p,'Testo');
    await avanza(p,'Leggi');
    await premi(p,'Gomma');
    await p.locator('.il-parola').getByText('vento',{exact:true}).first().tap();
    await premi(p,'Condividi');
    await premi(p,'Esporta PDF');
    const r = await leggiPDF(p);
    assert.equal(r.pagine[0].verde,0);
    assert.ok(r.pagine[0].scuro>500);
    await avanza(p,'Evidenzia');
    await p.getByRole('button',{name:'Modifica vento'}).waitFor();
    assert.equal(await p.locator('.il-arco').count(),numero);
    assert.deepEqual(p.errori,[]);
});

test('Annullare la condivisione o fallire lascia la mappa aperta e rimuove il PDF temporaneo',conChrome,async t=>{
    const p = await prepara(t);
    await premi(p,'Condividi');
    await premi(p,'Annulla');
    assert.equal(await p.evaluate(()=>condivisione.file.length),0);
    await p.evaluate(()=>condivisione.errore='Share canceled');
    await premi(p,'Condividi');
    await premi(p,'Esporta PDF');
    await p.waitForFunction(()=>condivisione.rimossi.length===1);
    assert.equal(await p.getByText(/Non riesco a esportare/).count(),0);
    await p.evaluate(()=>condivisione.errore='Error sharing item');
    await premi(p,'Condividi');
    await premi(p,'Esporta PDF');
    await p.waitForFunction(()=>condivisione.rimossi.length===2);
    assert.ok(await p.getByText(/Non riesco a esportare il PDF/).isVisible());
    assert.ok(await p.getByRole('button',{name:'Condividi',exact:true}).isEnabled());
    assert.equal(await p.locator('.il-nodo').count(),3);
    assert.deepEqual(p.errori,[]);
});

test('Uscire dalla mappa durante la preparazione rimuove la copia senza aprire la condivisione',conChrome,async t=>{
    const p = await prepara(t);
    await p.evaluate(()=>{
        const fs = Capacitor.Plugins.Filesystem;
        const scrivi = fs.writeFile;
        fs.writeFile = async dati=>{
            const risultato = await scrivi(dati);
            await new Promise(r=>condivisione.riprendi=r);
            return risultato;
        };
    });
    await premi(p,'Condividi');
    await premi(p,'Esporta PDF');
    await p.waitForFunction(()=>!!condivisione.riprendi);
    await avanza(p,'Mappa');
    await p.locator('.il-tavola').waitFor({state:'hidden'});
    await p.evaluate(()=>condivisione.riprendi());
    await p.waitForFunction(()=>condivisione.rimossi.length===1);
    assert.equal(await p.evaluate(()=>condivisione.chiamate.length),0);
    assert.deepEqual(p.errori,[]);
});

test('Dopo la regolazione il PDF usa la nuova foto e conserva il segno sulla stessa parola',conChrome,async t=>{
    const p = await prepara(t,'regola');
    await avanza(p,'Mappa');
    await azioneFoto(p,'Regola foto');
    await p.getByRole('slider',{name:'Riduzione del retro'}).fill('10');
    await premi(p,'Applica');
    await p.locator('.il-finestra-regola').waitFor({state:'detached'});
    await premi(p,'Condividi');
    await premi(p,'Esporta PDF');
    const r = await leggiPDF(p);
    verificaCondivisione(r);
    assert.ok(Math.abs(r.pagine[0].angolo-92)<8);
    assert.ok(r.pagine[0].verde>100 && Math.abs(r.pagine[0].x-.16)<.035 && Math.abs(r.pagine[0].y-.18)<.015);
    assert.ok(r.pagine[1].angolo>245);
    assert.deepEqual(p.errori,[]);
});

test('Un libro aperto genera due pagine con il proprio segno nel PDF e la propria fonte in mappa',conChrome,async t=>{
    // Facoltativo, usa i dati di Vision creati da ProvaLibroAperto --campione.
    const dir = process.env.MAPPAI_PROVA_LIBRO;
    const fs = require('node:fs'), path = require('node:path');
    const lati = dir && [0,1].map(i=>({
        dati:JSON.parse(fs.readFileSync(path.join(dir,'pagina-'+i+'.json'),'utf8')),
        jpeg:fs.readFileSync(path.join(dir,'pagina-'+i+'.jpg'),'base64'),
        originale:fs.readFileSync(path.join(dir,'base-'+i+'.jpg'),'base64')
    }));
    const nomi = dir ? ['fiume','collina'] : ['vento','terreno'];
    const p = await prepara(t,'aperto',nomi,lati);
    await avanza(p,'Mappa');
    await premi(p,'Condividi');
    await premi(p,'Esporta PDF');
    const r = await leggiPDF(p);
    verificaCondivisione(r);
    assert.equal(r.pagine.length,2);
    const dati = await p.evaluate(async()=>{
        const db = MappAIInquadraArchivio.crea();
        const [libro] = await db.lista();
        return (await db.apri(libro.id)).pagine.map(p=>p.dati);
    });
    assert.equal(dati.length,2);
    for (const [i,nome] of nomi.entries()) {
        const v = r.pagine[i];
        const riga = dati[i].lines.find(l=>l.text.includes(nome));
        const [x,y,w,h] = riga.words.find(p=>p.start===riga.text.indexOf(nome)).box;
        assert.ok(v.verde>25 && Math.abs(v.x-x-w/2)<.01 && Math.abs(v.y-y-h/2)<.01,nome);
    }
    await ricarica(p);
    await p.locator('.mn-briciole__l--menu').last().tap();
    await p.getByRole('menuitemradio',{name:'Biblioteca',exact:true}).tap();
    await p.locator('.il-libro .il-titolo').first().tap();
    await avanza(p,'Leggi');
    await avanza(p,'Evidenzia');
    await premi(p,'Mostra '+nomi[1]+' a pagina 2');
    await vista(p,'Mista');
    assert.equal(await p.locator('.il-parola.il-marcata').first().innerText(),nomi[1]);
    await premi(p,'Pagina precedente');
    assert.equal(await p.locator('.il-parola.il-marcata').first().innerText(),nomi[0]);
    assert.deepEqual(p.errori,[]);
    assert.deepEqual(p.esterne,[]);
});
