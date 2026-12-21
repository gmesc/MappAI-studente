/* Gli archi e le posizioni sono quelli della tavola a livelli aperti.
   Il PDF è vettoriale. Non dipende dallo zoom né dal nodo selezionato. */
const M = window.MappAIInquadraMappaCore;
const K = window.MappAIInquadraParoleCore;
const T = window.MappAIInquadraTavola;
const {w,h} = M.CARD;
const inchiostro = '#202835', viola = '#4f46e5', grigio = '#526782';

// Gli stessi otto simboli della legenda, senza testo proveniente dal documento.
async function pittogramma(nome) {
    const icona = window.lucide.icons[nome[0].toUpperCase()+nome.slice(1)];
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
    const note = [];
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
        n.simbolo = stile!=='colore' && n.area ? area.icona : null;
        n.testo = testo(n.label,w-20,h-(n.simbolo?34:16),18,'bold');
        if (n.desc || n.testo.lungo) note.push({titolo:n.label,corpo:n.desc});
    }
    const archi = legami.slice().sort((a,b)=>Number(a.isCross)-Number(b.isCross)).map(l=>{
        const a=perId.get(l.source), b=perId.get(l.target);
        const max = p.mappa.orizzontale && !l.isCross ? 102 : 164;
        const parole = testo(l.rel,max,52,15,'normal');
        const larghezza = l.rel ? Math.min(max,Math.max(...parole.righe.map(r=>doc.getTextWidth(r))))+18 : 0;
        const altezza = l.rel ? parole.righe.length*parole.corpo*1.15+12 : 0;
        const posto = T.spazio(a,b,{w:larghezza,h:altezza},occupati);
        occupati.push(posto);
        if (l.explanation || parole.lungo || a.testo.lungo || b.testo.lungo)
            note.push({titolo:[a.label,l.rel,b.label].filter(Boolean).join(' → '),corpo:l.explanation});
        return {posto,parole,punti:T.arco(a,b,posto),trasversale:l.isCross};
    });
    // Includere anche i vertici delle curve che girano intorno agli altri nodi.
    for (const {punti:{x,y}} of archi) occupati.push({x,y,w:0,h:0});
    const sx = Math.min(...occupati.map(b=>b.x-b.w/2)), dx = Math.max(...occupati.map(b=>b.x+b.w/2));
    const alto = Math.min(...occupati.map(b=>b.y-b.h/2)), basso = Math.max(...occupati.map(b=>b.y+b.h/2));
    return {nodi,archi,note,sx,alto,larghezza:dx-sx,altezza:basso-alto};
}

function testata(doc,font,titolo,destra) {
    const fine = doc.internal.pageSize.getWidth()-32;
    doc.setFont(font,'bold').setFontSize(17).setTextColor(inchiostro);
    doc.text(titolo,32,37);
    doc.setFont(font,'normal').setFontSize(11).setTextColor(grigio);
    doc.text(destra,fine,36,{align:'right'});
    doc.setDrawColor('#d7deea').setLineWidth(1).line(32,52,fine,52);
    doc.setDrawColor(viola).setLineWidth(3).line(32,52,72,52);
}

function disegna(doc,font,d,stile,icone,t) {
    const {larghezza:W,altezza:H} = d;
    const orizzontale = W>H;
    // Per le mappe grandi allargare la pagina prima di ridurre il carattere.
    const L = Math.min(14400,Math.max(orizzontale?842:595, W*.74+72));
    const A = Math.min(14400,Math.max(orizzontale?595:842, H*.74+114));
    doc.addPage([L,A],L>A?'landscape':'portrait');
    doc.deletePage(1);
    const s = Math.min(1.15,(L-72)/W,(A-114)/H);
    const X = x=>(L-W*s)/2+(x-d.sx)*s;
    const Y = y=>76+(A-114-H*s)/2+(y-d.alto)*s;
    testata(doc,font,t('Mappa dei concetti','Concept map'),
        t('Concetti ','Concepts ')+d.nodi.length+t('   ·   Legami ','   ·   Links ')+d.archi.length);
    function scrivi({righe,corpo,peso},x,y,colore) {
        doc.setFont(font,peso).setFontSize(corpo*s).setTextColor(colore);
        const inizio = y-(righe.length-1)*corpo*.575+corpo*.34;
        righe.forEach((r,i)=>doc.text(r,X(x),Y(inizio+i*corpo*1.15),{align:'center'}));
    }
    for (const {punti,trasversale} of d.archi) {
        const {ax,ay,bx,by,x,y} = punti;
        const tinta = trasversale ? '#6653b5' : grigio;
        const dx = bx-ax, dy = by-ay;
        // Da quadratica SVG a cubica PDF, mantenendo le due tangenti.
        doc.setLineDashPattern(trasversale?[7*s,4*s]:[],0);
        doc.setLineWidth(2*s).setDrawColor(tinta);
        doc.lines([[(x-ax)*2/3,(y-ay)*2/3,dx+(x-bx)*2/3,dy+(y-by)*2/3,dx,dy]],X(ax),Y(ay),[s,s],'S');
        doc.setLineDashPattern([],0);
        const angolo = Math.atan2(by-y,bx-x);
        const punta = a=>[X(bx-12*Math.cos(a)),Y(by-12*Math.sin(a))];
        doc.setFillColor(tinta).triangle(X(bx),Y(by),...punta(angolo-.4),...punta(angolo+.4),'F');
    }
    for (const {posto:b,parole,trasversale} of d.archi) {
        if (!b.w) continue;
        doc.setFillColor(trasversale?'#f1edff':'#f4f8fc').setDrawColor(trasversale?'#806db8':'#b2c2d5').setLineWidth(s);
        doc.roundedRect(X(b.x-b.w/2),Y(b.y-b.h/2),b.w*s,b.h*s,9*s,9*s,'FD');
        scrivi(parole,b.x,b.y,inchiostro);
    }
    for (const n of d.nodi) {
        const colore = stile!=='simboli';
        const centro = n.id===M.RADICE, area = n.tipo==='area';
        const fondo = colore && centro ? viola : colore && area ? n.colore : '#ffffff';
        const x = X(n.x-w/2), y = Y(n.y-h/2), r = (centro?28:18)*s;
        doc.setFillColor(fondo).setDrawColor(fondo==='#ffffff'?'#bdc9d6':fondo).setLineWidth(1.5*s);
        doc.roundedRect(x,y,w*s,h*s,r,r,'FD');
        if (colore && n.tipo==='parola' && n.area) {
            doc.setFillColor(n.colore).roundedRect(x+13*s,y+2*s,(w-26)*s,6*s,3*s,3*s,'F');
        }
        scrivi(n.testo,n.x,n.y-(n.simbolo?11:0),centro&&colore?'#ffffff':inchiostro);
        if (n.simbolo) doc.addImage(icone.get(n.simbolo),'PNG',X(n.x-9),
            Y(n.y+n.testo.righe.length*n.testo.corpo*.575-7),18*s,18*s,n.simbolo);
    }
}

function dettagli(doc,font,note,t) {
    const fondo = 796, larghezza = 507;
    let y = Infinity;
    function nuova() {
        doc.addPage('a4','portrait');
        testata(doc,font,t('Concetti e legami','Concepts and links'),String(doc.getNumberOfPages()));
        y=88;
    }
    for (const nota of note) {
        const titolo = doc.setFont(font,'bold').setFontSize(15).splitTextToSize(nota.titolo,larghezza);
        if (y+titolo.length*20+22>fondo) nuova();
        for (const r of titolo) {
            doc.setFont(font,'bold').setFontSize(15).setTextColor(viola).text(r,44,y);
            y+=20;
        }
        if (nota.corpo) {
            y+=4;
            const righe = doc.setFont(font,'normal').setFontSize(13).splitTextToSize(nota.corpo,larghezza);
            for (const r of righe) {
                if (y>fondo) nuova();
                doc.setFont(font,'normal').setFontSize(13).setTextColor(inchiostro).text(r,44,y);
                y+=19;
            }
        }
        y+=18;
    }
}

export async function mappa(p,stile,t) {
    const doc = new window.jspdf.jsPDF({unit:'pt',compress:true,putOnlyUsedFonts:true});
    const font = await window.MappAIFont.registraIn(doc,'atkinson') || 'helvetica';
    const d = impagina(doc,font,p,stile);
    const icone = new Map();
    for (const n of d.nodi) if (n.simbolo && !icone.has(n.simbolo))
        icone.set(n.simbolo,await pittogramma(n.simbolo));
    disegna(doc,font,d,stile,icone,t);
    dettagli(doc,font,d.note,t);
    return doc.output('blob');
}
