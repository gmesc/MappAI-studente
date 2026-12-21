/* Gli archi e le posizioni sono quelli della tavola a livelli aperti.
   Il PDF è vettoriale. Non dipende dallo zoom né dal nodo selezionato. */
const M = window.MappAIInquadraMappaCore;
const K = window.MappAIInquadraParoleCore;
const T = window.MappAIInquadraTavola;
const {w,h} = M.CARD;
const inchiostro = '#202835', viola = '#4f46e5', grigio = '#526782';

// Solo icone locali della legenda e delle note, senza testo della fonte.
async function pittogramma(nome) {
    const chiave = nome.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join('');
    const icona = window.lucide.icons[chiave];
    const svg = window.lucide.createElement(icona);
    svg.setAttribute('stroke',inchiostro);
    svg.setAttribute('width',80);
    svg.setAttribute('height',80);
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await img.decode();
    const tela = document.createElement('canvas');
    tela.width = tela.height = 80;
    tela.getContext('2d').drawImage(img,0,0);
    return tela.toDataURL();
}

function impagina(doc, font, p, stile) {
    const {nodi,legami} = M.vista(p);
    const perId = new Map(nodi.map(n=>[n.id,n]));
    const occupati = nodi.map(n=>({x:n.x,y:n.y,w,h}));
    const note = [], estesi = [];
    function testo(titolo,larghezza,altezza,corpo,peso) {
        let righe;
        doc.setFont(font,peso);
        while (true) {
            doc.setFontSize(corpo);
            righe = doc.splitTextToSize(titolo,larghezza);
            if (righe.length*corpo*1.15<=altezza || corpo<=12) break;
            corpo-=1;
        }
        const max = Math.floor(altezza/(corpo*1.15)), lungo = righe.length>max;
        if (lungo) {
            righe = righe.slice(0,max);
            righe[max-1] = righe[max-1].slice(0,-2).trimEnd()+'…';
        }
        return {righe,corpo,peso,lungo};
    }
    for (const n of nodi) {
        const area = K.stile(p,n.area);
        n.colore = area.hex;
        n.icone = [];
        if (stile!=='colore' && n.area) n.icone.push(area.icona);
        if (n.desc) n.icone.push('notebook-text');
        n.testo = testo(n.label,w-28,h-(n.icone.length?40:18),19,'bold');
        if (n.desc) note.push({tipo:'nodo',titolo:n.label,corpo:n.desc});
        else if (n.testo.lungo) estesi.push({tipo:'testo',titolo:n.label});
    }
    const archi = legami.slice().sort((a,b)=>Number(a.isCross)-Number(b.isCross)).map(l=>{
        const a=perId.get(l.source), b=perId.get(l.target);
        const corto = p.mappa.orizzontale && !l.isCross;
        const icona = !!(l.rel && l.explanation);
        const margini = (corto?14:22)+(icona?22:0);
        const max = (corto?118:182)-margini;
        const parole = l.rel ? testo(l.rel,max,40,16,'normal') : null;
        // Il percorso conserva lo spazio del comando anche quando non va stampato.
        const larghezza = parole ? Math.max(52,Math.min(max,Math.max(...parole.righe.map(r=>doc.getTextWidth(r))))+margini) : 118;
        const altezza = parole ? Math.max(48,parole.righe.length*parole.corpo*1.15+12) : 48;
        const posto = T.spazio(a,b,{w:larghezza,h:altezza},occupati);
        occupati.push(posto);
        const titolo = [a.label,l.rel,b.label].filter(Boolean).join(' → ');
        if (l.explanation) note.push({tipo:'legame',titolo,corpo:l.explanation});
        else if (parole?.lungo) estesi.push({tipo:'testo',titolo});
        return {posto,parole,icona,punti:T.freccia(a,b,posto,l),trasversale:l.isCross};
    });
    // Includere anche i vertici delle curve che girano intorno agli altri nodi.
    for (const {punti:{x,y}} of archi) occupati.push({x,y,w:0,h:0});
    const sx = Math.min(...occupati.map(b=>b.x-b.w/2)), dx = Math.max(...occupati.map(b=>b.x+b.w/2));
    const alto = Math.min(...occupati.map(b=>b.y-b.h/2)), basso = Math.max(...occupati.map(b=>b.y+b.h/2));
    return {nodi,archi,note:note.concat(estesi),sx,alto,larghezza:dx-sx,altezza:basso-alto};
}

function testata(doc,font,titolo,destra) {
    const fine = doc.internal.pageSize.getWidth()-32;
    doc.setFont(font,'bold').setFontSize(17).setTextColor(inchiostro);
    const righe = doc.splitTextToSize(titolo,fine-110);
    doc.text(righe.length>1 ? righe[0].trimEnd()+'…' : titolo,32,37);
    doc.setFont(font,'normal').setFontSize(11).setTextColor(grigio);
    doc.text(destra,fine,36,{align:'right'});
    doc.setDrawColor('#d7deea').setLineWidth(1).line(32,52,fine,52);
    doc.setDrawColor(viola).setLineWidth(3).line(32,52,72,52);
}

function griglia(doc,L,A,s) {
    // File di punti vettoriali a passo costante come sulla tavola dell'app.
    const passo = Math.max(12,22*s);
    doc.setDrawColor('#d6dce5').setLineWidth(2*s).setLineCap(1);
    doc.setLineDashPattern([.01,passo-.01],0);
    for (let y=passo/2; y<A-1; y+=passo) doc.line(passo/2,y,L-1,y);
    doc.setLineDashPattern([],0).setLineCap(0);
}

function disegna(doc,font,d,stile,icone) {
    const {larghezza:W,altezza:H} = d;
    const orizzontale = W>H;
    // Per le mappe grandi allargare la pagina prima di ridurre il carattere.
    const L = Math.min(14400,Math.max(orizzontale?842:595, W*.74+72));
    const A = Math.min(14400,Math.max(orizzontale?595:842, H*.74+72));
    doc.addPage([L,A],L>A?'landscape':'portrait');
    doc.deletePage(1);
    const s = Math.min(1.15,(L-72)/W,(A-72)/H);
    const X = x=>(L-W*s)/2+(x-d.sx)*s;
    const Y = y=>(A-H*s)/2+(y-d.alto)*s;
    griglia(doc,L,A,s);
    function simbolo(nome,x,y,lato) {
        doc.addImage(icone.get(nome),'PNG',X(x-lato/2),Y(y-lato/2),lato*s,lato*s,nome);
    }
    function scrivi({righe,corpo,peso},x,y,colore) {
        doc.setFont(font,peso).setFontSize(corpo*s).setTextColor(colore);
        const inizio = y-(righe.length-1)*corpo*.575+corpo*.34;
        righe.forEach((r,i)=>doc.text(r,X(x),Y(inizio+i*corpo*1.15),{align:'center'}));
    }
    for (const {punti,trasversale} of d.archi) {
        const {ax,ay,bx,by,x,y,tinta,spessore,punta} = punti;
        const dx = bx-ax, dy = by-ay;
        // Da quadratica SVG a cubica PDF, mantenendo le due tangenti.
        doc.setLineDashPattern(trasversale?[7*s,4*s]:[],0);
        doc.setLineWidth(spessore*s).setDrawColor(tinta);
        doc.lines([[(x-ax)*2/3,(y-ay)*2/3,dx+(x-bx)*2/3,dy+(y-by)*2/3,dx,dy]],X(ax),Y(ay),[s,s],'S');
        doc.setLineDashPattern([],0);
        doc.setFillColor(tinta).triangle(...punta.map((v,i)=>i%2 ? Y(v) : X(v)),'F');
    }
    for (const {posto:b,parole,trasversale,icona} of d.archi) {
        if (!parole) continue;
        doc.setFillColor(trasversale?'#f1edff':'#f4f8fc').setDrawColor(trasversale?'#806db8':'#b5c4d4').setLineWidth(s);
        if (trasversale) doc.setLineDashPattern([4*s,3*s],0);
        doc.roundedRect(X(b.x-b.w/2),Y(b.y-b.h/2),b.w*s,b.h*s,12*s,12*s,'FD');
        doc.setLineDashPattern([],0);
        scrivi(parole,b.x-(icona?11:0),b.y,'#243952');
        if (icona) simbolo('message-square-text',b.x+b.w/2-17,b.y,17);
    }
    for (const n of d.nodi) {
        const colore = stile!=='simboli';
        const centro = n.id===M.RADICE, area = n.tipo==='area';
        const fondo = colore && centro ? viola : colore && area ? n.colore : '#ffffff';
        const x = X(n.x-w/2), y = Y(n.y-h/2), r = (centro?28:18)*s;
        doc.setFillColor('#eef0f4').roundedRect(x,y+3*s,w*s,h*s,r,r,'F');
        doc.setFillColor(fondo).setDrawColor('#c0cbd7').setLineWidth(2*s);
        doc.roundedRect(x,y,w*s,h*s,r,r,fondo==='#ffffff'?'FD':'F');
        const fascia = colore && n.tipo==='parola';
        if (fascia) {
            // Seguire gli angoli superiori della scheda come fa il bordo CSS.
            doc.saveGraphicsState();
            doc.roundedRect(x-s,y-s,(w+2)*s,(h+2)*s,r,r,null);
            doc.clip().discardPath();
            doc.setFillColor(n.colore).rect(x-s,y-s,(w+2)*s,7*s,'F');
            doc.restoreGraphicsState();
        }
        const centroY = n.y + (fascia?2.5:0) - (n.icone.length?11:0);
        scrivi(n.testo,n.x,centroY,centro&&colore?'#ffffff':inchiostro);
        const yIcone = centroY+n.testo.righe.length*n.testo.corpo*.575+13;
        n.icone.forEach((nome,i)=>simbolo(nome,n.x+(i-(n.icone.length-1)/2)*23,yIcone,18));
    }
}

function dettagli(doc,font,note,centro,t) {
    const fondo = 790, larghezza = 505;
    let y = Infinity, sezione;
    const titoli = {
        nodo:t('Descrizioni dei nodi','Node descriptions'),
        legame:t('Spiegazioni dei legami','Link explanations'),
        testo:t('Testi completi','Full labels')
    };
    function nuova() {
        doc.addPage('a4','portrait');
        testata(doc,font,centro,'p.'+doc.getNumberOfPages());
        y=91;
        sezione=null;
    }
    function inizio(nota,titolo,continua) {
        if (sezione !== nota.tipo) {
            sezione = nota.tipo;
            doc.setFillColor(viola).roundedRect(33,y-14,4,17,2,2,'F');
            doc.setFont(font,'bold').setFontSize(17).setTextColor(inchiostro).text(titoli[sezione],45,y);
            y+=31;
        }
        doc.setFont(font,'bold').setFontSize(15).setTextColor(viola);
        for (const r of titolo) {
            doc.text(r,45,y);
            y+=20;
        }
        if (continua) {
            doc.setFont(font,'normal').setFontSize(12).setTextColor(grigio)
                .text(t('Segue dalla pagina precedente','Continued from previous page'),45,y);
            y+=19;
        }
        y+=4;
    }
    for (const nota of note) {
        const titolo = doc.setFont(font,'bold').setFontSize(15).splitTextToSize(nota.titolo,larghezza);
        const righe = nota.corpo ? doc.setFont(font,'normal').setFontSize(14).splitTextToSize(nota.corpo,larghezza) : [];
        // Tenere titolo e prime righe insieme. Ripetere il riferimento sulle continuazioni.
        const spazio = (sezione===nota.tipo?0:31)+titolo.length*20+4+Math.min(3,righe.length)*21;
        if (y+spazio>fondo) nuova();
        inizio(nota,titolo,false);
        for (const r of righe) {
            if (y>fondo) {
                nuova();
                inizio(nota,titolo,true);
            }
            doc.setFont(font,'normal').setFontSize(14).setTextColor(inchiostro).text(r,45,y);
            y+=21;
        }
        y+=20;
    }
}

export async function mappa(p,stile,t) {
    const doc = new window.jspdf.jsPDF({unit:'pt',compress:true,putOnlyUsedFonts:true});
    const font = await window.MappAIFont.registraIn(doc,'atkinson') || 'helvetica';
    const d = impagina(doc,font,p,stile);
    const icone = new Map(), nomi = new Set(d.nodi.flatMap(n=>n.icone));
    if (d.archi.some(l=>l.icona)) nomi.add('message-square-text');
    for (const nome of nomi) icone.set(nome,await pittogramma(nome));
    disegna(doc,font,d,stile,icone);
    dettagli(doc,font,d.note,p.mappa.centro,t);
    return doc.output('blob');
}
