// Solo per una copia di collaudo isolata nel simulatore, con un JPEG sintetico.
// Caricare in coda a index.html della copia. Il plugin Inquadra è quello reale.
(async () => {
    const libro = document.currentScript.hasAttribute('data-libro');
    const confronta = document.currentScript.hasAttribute('data-confronto');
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
        const canvas = document.createElement('canvas');
        canvas.width=1200; canvas.height=1600;
        const c = canvas.getContext('2d');
        const gradiente = c.createLinearGradient(0,0,880,0);
        gradiente.addColorStop(0,'#aeaeae');
        gradiente.addColorStop(1,'#fafafa');
        c.fillStyle=gradiente;
        c.fillRect(0,0,1200,1600);
        c.save();
        c.translate(1200,0);
        c.scale(-1,1);
        c.fillStyle='rgba(30,30,40,0.09)';
        c.font='38px Helvetica';
        for (let y=90;y<1580;y+=96) c.fillText('Le linee azzurre indicano i fiumi sulla carta geografica.',100,y);
        c.restore();
        c.fillStyle='#11695c';
        c.font='bold 30px Helvetica';
        c.fillText('GEOGRAFIA     /     ACQUA E PAESAGGIO',90,103);
        c.fillStyle='#18314a';
        c.font='bold 74px Helvetica';
        c.fillText('Il fiume di Riva',90,225);
        c.font='46px Helvetica';
        const righe = ['La sorgente si trova in montagna.', 'Il fiume scende verso la pianura.', 'Attraversa la città e raggiunge il lago.'];
        righe.forEach((s,i)=>c.fillText(s,90,350+80*i));
        const forma = (colore,d) => {c.fillStyle=colore; c.fill(new Path2D(d));};
        forma('#c6ebf4','M90 610H1110V1150H90Z');
        forma('#65948b','M90 930L415 650L640 900L845 720L1110 940V1150H90Z');
        forma('#ffffff','M289 758L415 650L537 785L407 748L377 790Z');
        forma('#91bd78','M90 980Q300 800 740 955T1110 970V1150H90Z');
        forma('#47a7cb','M646 907Q410 960 609 984T782 1150H284Q776 1060 542 1011T631 907Z');
        c.fillStyle='#11695c';
        c.font='bold 52px Helvetica';
        c.fillText('Osserva e rispondi',90,1280);
        c.fillStyle='#18314a';
        c.font='46px Helvetica';
        c.fillText('Dove nasce il fiume?',90,1370);
        c.fillText('Quali ambienti attraversa?',90,1450);
        // Con data-libro la stessa scheda ha testo continuo e una piega
        // progressiva vicino al dorso sinistro. Nessuna immagine personale.
        if (libro) {
            c.fillStyle = gradiente;
            c.fillRect(0,270,1200,1330);
            c.fillStyle = '#18314a';
            c.font = '44px Helvetica';
            const frasi = [
                'Il fiume di Riva nasce tra le montagne.',
                'La sorgente si trova vicino a un bosco.',
                'Le piogge riempiono i ruscelli del paese.',
                'I ruscelli si uniscono e formano il fiume.',
                'Da lì il fiume scende verso la pianura.',
                'Lungo il letto scorrono acqua e sabbia.',
                'In città il fiume passa sotto tre ponti.',
                'Dalla riva si vedono le barche sul lago.',
                'I canneti proteggono la sponda del lago.',
                'La foce è il punto in cui il fiume finisce.'
            ];
            frasi.forEach((s,i)=>c.fillText(s,90,361+i*88+(i>4?40:0)));
            const d = c.getImageData(0,0,1200,1600), buffer = d.data;
            for (let x=0;x<1200;x++) {
                const scarto = Math.round(74*Math.exp(-5.3*x/1200));
                if (!scarto) continue;
                for (let y=1599;y>=scarto;y--) {
                    const j = 4*(1200*y+x), a=j-4800*scarto;
                    for (let k=0;k<3;k++) buffer[j+k]=buffer[a+k];
                }
            }
            c.putImageData(d,0,0);
        }
        const foto = await new Promise(r=>canvas.toBlob(r,'image/jpeg',0.95));
        const dati = {width:1200,height:1600,origine:'foto',filtri:{retro:0,apple:0},impaginazione:2,
            lines:[{text:'Pagina di prova',box:[0.1,0.1,0.6,0.06],confidence:1}]};
        const scheda = await db.salva({titolo:'Riva',pagine:[{dati,foto}],lingua:'it',progetto:MappAIInquadraParoleCore.nuovo()});
        document.querySelector('.mn-briciole__l--menu').click();
        await premi('Biblioteca');
        (await attendi(()=>[...document.querySelectorAll('.il-libro .il-titolo')].find(v=>v.querySelector('strong')?.textContent===scheda.titolo),'scheda')).click();
        await attendi(()=>document.querySelector('.il-foto img')?.naturalWidth,'fotografia');
        await premi('Apri la Cabina di Biblioteca');
        await premi('Regola foto');
        const immagine = await attendi(()=>document.querySelector('.il-regola-area img'),'anteprima');
        function regola(nome,v) {
            const campo = document.querySelector('.il-regola-comandi input[aria-label="'+nome+'"]');
            campo.value = v;
            campo.dispatchEvent(new Event('input',{bubbles:true}));
        }
        const primo = immagine.src;
        regola('Riduzione del retro',65);
        regola('Ombre e contrasto',42);
        if (libro) regola('Curvatura del libro',100);
        await attendi(()=>immagine.src!==primo && immagine.complete && immagine.naturalWidth>0,'foto regolata');
        if (immagine.naturalHeight>1024) throw Error('Anteprima non ridotta');
        await pausa(300);
        const miniatura = immagine.naturalWidth+' × '+immagine.naturalHeight;
        await premi('Applica');
        await attendi(()=>!immagine.isConnected || document.querySelector('.il-regola-stato')?.textContent.startsWith('Testo non')
            || document.querySelector('.il-regola-stato')?.textContent.startsWith('Foto invariata'),'applicazione',25000);
        if (immagine.isConnected) throw Error(document.querySelector('.il-regola-stato').textContent);
        const {pagine} = await db.apri(scheda.id);
        const f = pagine[0];
        if (libro && f.dati.curvatura?.intensita!==100) throw Error('Curva non riconosciuta');
        if (!f.originale || f.originale.size !== foto.size || f.foto.size === foto.size) throw Error('Originale');
        if (!f.dati.lines.some(r=>/fiume/i.test(r.text))) throw Error('Testo di Riva assente');
        await premi('Apri la Cabina di Biblioteca');
        await premi('Regola foto');
        const valori = [...document.querySelectorAll('.il-regola-comandi input[type=range]')].map(r=>r.value);
        if (valori[0]!=='65' || valori[1]!=='42') throw Error('Intensità non conservate');
        await attendi(()=>document.querySelector('.il-regola-area img')?.naturalWidth===1200,'copia intera');
        if (libro) {
            if (valori[2]!=='100') throw Error('Curvatura persa');
            const nuovo = document.querySelector('.il-regola-area img');
            const intera = nuovo.src;
            regola('Ombre e contrasto',53);
            await attendi(()=>nuovo.src!==intera && nuovo.complete && nuovo.naturalWidth>0,'regolazione con geometria salvata');
            if (confronta) await premi('Originale');
        }
        await pausa(240);
        const corpo = document.querySelector('.il-finestra-regola');
        const fondo = corpo.querySelector('.mm-foot').getBoundingClientRect().top;
        const fine = corpo.querySelector('.il-regola-nota').getBoundingClientRect().bottom;
        if (fine>fondo+1 || corpo.scrollHeight>corpo.clientHeight+1) throw Error('Riga coperta di '+Math.round(fine-fondo)+' px');
        await scrivi('OK anteprima '+miniatura+', Vision '+f.dati.lines.length+' righe, originale e regolazioni riletti'
            +(libro ? ', curvatura '+valori[2]+'%' : ''));
    } catch (e) { await scrivi('ERRORE '+e.message); }
})();
