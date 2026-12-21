/* Copia locale scelta dall'allievo. La lista positiva evita che eventuali
   nuove proprietà del progetto finiscano nelle cartelle destinate ad altri. */
(function(root,factory) {
    if (typeof module === 'object' && module.exports)
        module.exports = factory(require('./inquadra-mappa-core.js'),require('./inquadra-parole-core.js'));
    else root.MappAIInquadraEsporta = factory(root.MappAIInquadraMappaCore,root.MappAIInquadraParoleCore);
})(typeof window === 'object' ? window : this,function(M,K) {
    'use strict';
    let attiva = null;
    const errore = code => Object.assign(new Error(code),{code});
    const righe = obj => Object.entries(obj).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n')+'\n';
    const testo = v => {
        if (typeof v !== 'string') throw errore('FORMATO');
        return v;
    };
    function cartella(p) {
        if (!p?.mappa) throw errore('FORMATO');
        const {nodi,legami} = M.vista(p);
        const id = new Set(nodi.map(n=>n.id));
        if (id.size !== nodi.length) throw errore('FORMATO');
        // La tavola parte in alto a sinistra. Il canvas di Docente ha lo zero
        // al centro e usa il testo scuro anche per il concetto principale.
        const file = {}, colori = {0:'#bbb8ff'};
        const centro = v => (Math.min(...v)+Math.max(...v))/2;
        const cx = centro(nodi.map(n=>n.x)), cy = centro(nodi.map(n=>n.y));
        const area = new Map(p.aree.map((v,i)=>[v.id,i+1]));
        const neutro = nodi.length;
        for (const n of nodi) {
            if (!/^(?:r0|[ap][1-9]\d*)$/.test(n.id) || typeof n.id !== 'string') throw errore('FORMATO');
            const group = n.group ?? area.get(n.area) ?? neutro;
            if (n.level===1 || n.level===null) colori[group] = K.stile(p,n.area).hex;
            // I metadati del formato di Docente distinguono i titoli «## Fonti»
            // scritti nella descrizione dai brani importati, qui sempre assenti.
            const fields = {group,level:n.level};
            if (n.parent) fields.parent = n.parent;
            const reviewMeta = {schema:'mappai-node-meta@1',fields,chunks:[]};
            const x = n.x-cx, y = n.y-cy;
            const dati = {id:n.id, label:testo(n.label), ...fields, reviewMeta, x, y, savedX:x, savedY:y};
            const corpo = testo(n.desc) ? '# '+n.label+'\n\n'+n.desc+'\n' : '';
            file['Nodi/'+n.id+'.md'] = '---\n'+righe(dati)+'---\n\n'+corpo;
        }
        file['index.yaml'] = righe({extractionMode:'mindmap',rootNodeLabel:testo(p.mappa.centro),
            classe:'',materia:'',customColors:colori});
        const links = legami.map(l=>{
            if (!id.has(l.source) || !id.has(l.target) || !/^l[1-9]\d*$/.test(l.id)) throw errore('FORMATO');
            const link = {id:testo(l.id),source:l.source,target:l.target,rel:testo(l.rel),isCross:!!l.isCross};
            if (!link.rel) link.relNone = true;
            if (l.explanation) link.explanation = testo(l.explanation);
            return link;
        });
        file['links.json'] = JSON.stringify(links,null,2);
        return file;
    }
    function preleva(sessione) {
        if (!attiva || attiva.id!==sessione || !attiva.file) return null;
        const file = attiva.file;
        attiva.file = null;
        return file;
    }
    async function esporta(plugin,p) {
        if (attiva) throw errore('OCCUPATA');
        if (!plugin?.esportaMappa) throw errore('ASSENTE');
        const id = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
        attiva = {id,file:cartella(p)};
        try {
            const r = await plugin.esportaMappa({sessione:id});
            return r?.annullata===false && !attiva.file;
        } finally { attiva = null; }
    }
    return {cartella, esporta, preleva};
});
