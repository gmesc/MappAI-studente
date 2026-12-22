/* I PDF della lettura sono copie locali. Non usare doc.save(), che in
   Studia scrive nel Vault della mappa ricevuta. */
import {mappa} from './inquadra-pdf-mappa.js?v=attivita-1';
export {mappa};

export async function esporta({p,inMappa,elementi,finestra,stile,pagine,attiva}) {
    const {el,icona,t} = elementi;
    const corpo = el('div','il-assistente il-esporta');
    const voce = el('div','il-formato');
    const nome = inMappa ? t('Mappa in PDF','Map PDF') : t('PDF sottolineato','Highlighted PDF');
    const dettaglio = inMappa ?
        t('Tutti i livelli e le parole dei legami. Le descrizioni e le spiegazioni seguono la mappa.',
          'All levels and linking words. Descriptions and explanations follow the map.') :
        t('Include tutte le pagine della lettura con le tue evidenziazioni. Controllale prima di condividerle.',
          'Includes all pages of this reading with your highlights. Check them before sharing.');
    const testo = el('div');
    testo.append(el('b','',nome),el('p','il-aiuto',dettaglio));
    voce.append(icona(inMappa?'network':'highlighter'),testo);
    if (inMappa) corpo.append(el('strong','',p.mappa.centro));
    const riepilogo = inMappa ?
        t('Concetti ','Concepts ')+(1+p.aree.length+p.voci.length)+t(' · Legami ',' · Links ')+p.mappa.legami.length :
        t('Pagine incluse · ','Pages included · ')+pagine.length;
    corpo.append(voce,el('p','il-aiuto',riepilogo));
    const scelta = await finestra(t('Condividi','Share'),'share',corpo,{conferma:t('Esporta PDF','Export PDF')});
    if (scelta?.azione!=='ok' || !attiva()) return;
    const copia = inMappa ? await mappa(p,stile,t) : await sottolineato(p,pagine,attiva);
    if (attiva()) await condividi(copia,inMappa?t('Mappa','Map'):t('Lettura sottolineata','Highlighted reading'),attiva);
}

// Ricostruire i segni sul raster dello scatto, indipendentemente da pagina,
// scorrimento, cursore, scala della foto e dimensione del testo visibili.
async function evidenzia(foglio, segni) {
    const img = new Image(), tela = document.createElement('canvas');
    const url = URL.createObjectURL(foglio.foto);
    try {
        img.src = url;
        await img.decode();
        const w = tela.width = img.naturalWidth, h = tela.height = img.naturalHeight;
        const ctx = tela.getContext('2d',{alpha:false});
        ctx.drawImage(img,0,0);
        ctx.globalCompositeOperation = 'multiply';
        for (const {fonte,colore} of segni) {
            const tratti = window.MappAIInquadraParoleCore.tratti(foglio.pagina,fonte);
            if (!tratti.length) throw Error('FONTE');
            ctx.fillStyle = colore;
            for (const {box:[x,y,dx,dy]} of tratti) ctx.fillRect(x*w,y*h,dx*w,dy*h);
        }
        // Un nuovo JPEG conserva solo i pixel, senza i metadati della foto.
        const foto = await new Promise(r=>tela.toBlob(r,'image/jpeg',.94));
        if (!foto) throw Error('FOTO');
        const scala = 842/Math.max(w,h);
        return {bytes:new Uint8Array(await foto.arrayBuffer()),formato:[w*scala,h*scala],
            verso:w>h?'landscape':'portrait'};
    } finally {
        URL.revokeObjectURL(url);
        tela.width = tela.height = 0;
    }
}

export async function sottolineato(p,pagine,attiva) {
    const segni = pagine.map(()=>[]);
    for (const voce of p.voci) {
        const colore = window.MappAIInquadraParoleCore.stile(p,voce.area).hex;
        for (const fonte of voce.fonti) {
            if (fonte.cancellata) continue;
            if (!segni[fonte.pagina]) throw Error('FONTE');
            segni[fonte.pagina].push({fonte,colore});
        }
    }
    let doc;
    for (const [i,foglio] of pagine.entries()) {
        if (!attiva()) throw new DOMException('','AbortError');
        const {bytes,formato,verso} = await evidenzia(foglio,segni[i]);
        if (!doc) doc = new window.jspdf.jsPDF({unit:'pt',format:formato,orientation:verso,putOnlyUsedFonts:true});
        else doc.addPage(formato,verso);
        doc.addImage(bytes,'JPEG',0,0,...formato,'pagina-'+i);
    }
    if (!doc) throw Error('PAGINE');
    return doc.output('blob');
}

function base64(file) {
    return new Promise((resolve,reject)=>{
        const lettore = new FileReader();
        lettore.onload = () => resolve(lettore.result.split(',')[1]);
        lettore.onerror = () => reject(lettore.error);
        lettore.readAsDataURL(file);
    });
}

export async function condividi(file, titolo, attiva) {
    const plugin = window.MappAIStudenteFS.plugin;
    const fs = plugin('Filesystem'), share = plugin('Share');
    const nome = titolo.replaceAll(' ','-') + '.pdf';
    if (!fs && !share && /^https?:$/.test(location.protocol)) {
        // Nell'anteprima web non ci sono i plugin di iPadOS.
        const a = document.createElement('a');
        a.download = nome;
        a.href = URL.createObjectURL(file);
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),60000);
        return;
    }
    if (!fs?.writeFile || !fs.deleteFile || !share?.share) throw Error('ASSENTE');
    const id = crypto.getRandomValues(new Uint32Array(2)).join('-');
    const destinazione = {directory:'CACHE',path:id+'-'+nome};
    const data = await base64(file);
    if (!attiva()) return;
    try {
        const {uri} = await fs.writeFile({...destinazione,data});
        if (!uri?.startsWith('file://')) throw Error('FILE');
        if (attiva()) await share.share({title:titolo,url:uri});
    } catch (e) {
        if (e?.message!=='Share canceled') throw e;
    } finally {
        await fs.deleteFile(destinazione);
    }
}
