// Solo nella copia di collaudo del simulatore. Prima generare con
// ProvaLibroAperto --campione i sei file sintetici nella cartella Documents.
// La coppia di prova sostituisce solo l'ingresso da fotocamera. Vision per la
// seconda regolazione, le viste, i menu e il salvataggio locale sono quelli dell'app.
(async () => {
    const soloScelta = document.currentScript.hasAttribute('data-scelta');
    const pausa = ms => new Promise(r => setTimeout(r,ms));
    const scrivi = data => Capacitor.Plugins.Filesystem.writeFile({
        path:'.esito',directory:'DOCUMENTS',encoding:'utf8',data
    });
    async function attendi(leggi,nome,limite=12000) {
        const inizio = performance.now();
        do {
            const r = leggi();
            if (r) return r;
            await pausa(50);
        } while (performance.now() - inizio < limite);
        throw Error('Attesa di '+nome);
    }
    const bottoni = () => [...document.querySelectorAll('button,[role=menuitemradio]')].filter(b=>b.getClientRects().length);
    async function premi(nome) {
        const b = await attendi(()=>bottoni().find(x=>!x.disabled && [x.innerText.trim(),x.getAttribute('aria-label')].includes(nome)),nome);
        b.click();
        await pausa(160);
    }
    try {
        await attendi(()=>document.readyState==='complete' && document.querySelector('.mn-briciole__l--menu'),'Studia');
        if (typeof MappAIStudenteFS.plugin('Inquadra')?.regolaFoto !== 'function') throw Error('Manca il filtro nativo');
        const db = MappAIInquadraArchivio.crea();
        const c = window.MappAIInquadraCamera;
        const leggi = async(path,encoding) => (await Capacitor.Plugins.Filesystem.readFile({path,directory:'DOCUMENTS',encoding})).data;
        const lati = await Promise.all([0,1].map(async i=>({
            dati:await leggi('pagina-'+i+'.json','utf8'), jpeg:await leggi('pagina-'+i+'.jpg'),
            originale:await leggi('base-'+i+'.jpg')
        })));
        const scatta = c.scatta;
        c.scatta = (_,opzioni)=>scatta({async scatta(o) {
            if (!o.separa || !c.riceviScatto(o.sessione,lati)) throw Error('Scatto non consegnato');
            return {pagine:2};
        }},opzioni);
        document.querySelector('.mn-briciole__l--menu').click();
        await premi('Leggi');
        const tipo = await attendi(()=>document.querySelector('[aria-label="Tipo di documento"][role=combobox]'),'tipo');
        tipo.click();
        (await attendi(()=>[...document.querySelectorAll('[role=option]')].find(o=>o.dataset.valore==='aperto'),'libro')).click();
        if (soloScelta) {
            tipo.click();
            await pausa(380);
            await scrivi('OK Scelta Libro aperto');
            return;
        }
        await premi('Fotografa');
        await attendi(()=>document.querySelector('.il-numero')?.textContent==='1 / 2','lato sinistro');
        await premi('Pagina successiva');
        await attendi(()=>document.querySelector('.il-numero')?.textContent==='2 / 2','lato destro');
        // Riapri dalla Biblioteca per usare i Blob effettivi di IndexedDB.
        const scheda = (await db.lista())[0];
        document.querySelector('.il-lettura .mn-briciole__l--menu').click();
        await premi('Biblioteca');
        (await attendi(()=>[...document.querySelectorAll('.il-libro .il-titolo')].find(v=>
            v.querySelector('strong')?.textContent===scheda.titolo),'scheda del libro')).click();
        await attendi(()=>document.querySelector('.il-numero')?.textContent==='2 / 2','pagina alla riapertura');
        await premi('Apri la Cabina di Biblioteca');
        await premi('Regola foto');
        const comandi = await attendi(()=>document.querySelector('.il-regola-comandi'),'regolazione');
        const ombra = comandi.querySelector('[aria-label="Ombre e contrasto"]');
        ombra.value = 21;
        ombra.dispatchEvent(new Event('input',{bubbles:true}));
        await attendi(()=>document.querySelector('.il-regola-area img')?.naturalHeight===1024,'anteprima senza spostare il dorso');
        await premi('Applica');
        await attendi(()=>!comandi.isConnected,'conferma',18000);
        const {pagine} = await db.apri(scheda.id);
        if (pagine.length!==2 || pagine[0].dati.curvatura?.sinistra!==false || pagine[1].dati.curvatura?.sinistra!==true ||
            pagine[0].dati.filtri.apple!==42 || pagine[1].dati.filtri.apple!==21 ||
            !pagine[0].dati.lines.some(l=>/fiume/.test(l.text)) || !pagine[1].dati.lines.some(l=>/collina/.test(l.text)))
            throw Error('Controllo dei due lati e delle impostazioni');
        function base64(blob) {
            return new Promise((resolve,reject)=>{
                const lettore = new FileReader();
                lettore.onerror = ()=>reject(lettore.error);
                lettore.onload = ()=>resolve(lettore.result.split(',')[1]);
                lettore.readAsDataURL(blob);
            });
        }
        for (const [i,f] of pagine.entries()) {
            if (await base64(f.originale) !== lati[i].originale) throw Error('Originale della pagina '+(i+1));
            if ((await base64(f.foto) === lati[i].jpeg) !== (i===0)) throw Error('Copia della pagina '+(i+1));
        }
        await premi('Pagina precedente');
        await document.querySelector('.il-foto img').decode();
        await premi('Pagina successiva');
        await document.querySelector('.il-foto img').decode();
        const vista = document.querySelector('.il-viste button');
        for (let i=0; i<3 && !document.querySelector('.il-doppia'); i++) { vista.click(); await pausa(230); }
        await attendi(()=>document.querySelector('.il-doppia'),'Mista');
        await pausa(300);
        await scrivi('OK riapertura, byte originali dei due lati, curvatura opposta, nuova regolazione solo sul lato destro, Vision e Mista');
    } catch (e) { await scrivi('ERRORE '+e.message); }
})();
