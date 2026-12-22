/* Le parole sono dell'allievo. Le fonti restano legate alle pagine e ai
   caratteri OCR originali anche dopo una correzione del titolo. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MappAIInquadraParoleCore = factory();
})(typeof window === 'object' ? window : this, function () {
    'use strict';
    const colori = [
        {id:'verde', hex:'#89edb7', icona:'circle'},
        {id:'giallo', hex:'#ffe66b', icona:'triangle'},
        {id:'azzurro', hex:'#92d7ff', icona:'square'},
        {id:'rosa', hex:'#ffb5d6', icona:'diamond'},
        {id:'lilla', hex:'#d1baff', icona:'star'},
        {id:'arancio', hex:'#ffc28f', icona:'hexagon'},
        {id:'acqua', hex:'#76ede7', icona:'waves'},
        {id:'lime', hex:'#c9ea77', icona:'leaf'}
    ];
    const senza = {id:'', hex:'#e2e8f0', icona:'inbox'};
    const nuovo = () => ({versione:1, sequenza:0, aree:[], voci:[]});
    function rifiuta(code) { throw Object.assign(new Error(code), {code}); }
    const pulisci = s => String(s ?? '').normalize('NFC').trim().replace(/\s+/g,' ');
    const chiave = s => pulisci(s).toLowerCase();
    function testo(s, max) {
        const nome = pulisci(s);
        if (!nome || nome.length > max) rifiuta('NOME');
        return nome;
    }
    const tema = (p, id) => p.aree.find(a => a.id === id);
    const stile = (p, id) => colori.find(c => c.id === tema(p,id)?.colore) || senza;
    const filtra = (p, id) => p.voci.filter(v => id == null || v.area === id);
    const usata = (p, i) => p.voci.some(v => v.fonti.some(f => f.pagina === i));
    const omonimi = (p, titolo) => p.voci.filter(v => chiave(v.titolo) === chiave(titolo));
    function area(p, {id, nome, colore}) {
        nome = testo(nome,48);
        if (id && !tema(p,id)) rifiuta('AREA');
        if (!colori.some(c => c.id === colore)) rifiuta('COLORE');
        if (p.aree.some(a => a.id !== id && chiave(a.nome) === chiave(nome))) rifiuta('NOME_USATO');
        if (p.aree.some(a => a.id !== id && a.colore === colore)) rifiuta('COLORE_USATO');
        const sequenza = p.sequenza + (id ? 0 : 1);
        const a = {id:id || 'a' + sequenza, nome, colore};
        return {...p, sequenza, aree:id ? p.aree.map(v => v.id === id ? a : v) : [...p.aree, a]};
    }
    function modifica(p, id, cambi) {
        const v = p.voci.find(v => v.id === id);
        if (!v) rifiuta('PAROLA');
        const titolo = testo(cambi.titolo ?? v.titolo,120);
        const area = cambi.area ?? v.area;
        if (area && !tema(p,area)) rifiuta('AREA');
        return {...p, voci:p.voci.map(x => x.id === id ? {...x, titolo, area} : x)};
    }
    // Ogni fonte ha il proprio segno. Senza indicatore, anche le fonti
    // delle letture precedenti restano visibili.
    function sotto(p, pagina, parola) {
        const trovate = [];
        for (const voce of p.voci) voce.fonti.forEach((fonte, indice) => {
            if (fonte.cancellata || fonte.pagina !== pagina) return;
            if (fonte.parti.some(r => r.blocco === parola.blocco && r.da <= parola.da && r.a >= parola.a))
                trovate.push({voce,fonte,indice});
        });
        return trovate;
    }
    function segna(p, id, indice, visibile) {
        const voce = p.voci.find(v => v.id === id);
        const fonte = voce?.fonti[indice];
        if (!fonte || Boolean(fonte.cancellata) === !visibile) return p;
        const fonti = voce.fonti.slice();
        const nuova = {...fonte};
        if (visibile) delete nuova.cancellata;
        else nuova.cancellata = true;
        fonti[indice] = nuova;
        return {...p, voci:p.voci.map(v => v === voce ? {...v,fonti} : v)};
    }
    function aggiungi(p, {titolo, area = '', fonte, unisci, distinta}) {
        titolo = testo(titolo,120);
        if (!fonte?.parti?.length || !Number.isInteger(fonte.pagina) || fonte.pagina < 0) rifiuta('FONTE');
        const uguali = omonimi(p,titolo);
        if (unisci) {
            const v = uguali.find(x => x.id === unisci);
            if (!v) rifiuta('PAROLA');
            const indice = v.fonti.findIndex(f => f.pagina === fonte.pagina && JSON.stringify(f.parti) === JSON.stringify(fonte.parti));
            if (indice >= 0) return segna(p,v.id,indice,true);
            return {...p, voci:p.voci.map(x => x.id === v.id ? {...x,fonti:[...x.fonti,fonte]} : x)};
        }
        if (uguali.length && !distinta) rifiuta('OMONIMO');
        if (area && !tema(p,area)) rifiuta('AREA');
        const sequenza = p.sequenza + 1;
        const voce = {id:'p' + sequenza, titolo, area, fonti:[fonte]};
        return {...p, sequenza, voci:[...p.voci, voce]};
    }
    function selezione(pagina, indice, primo, ultimo = primo) {
        if (primo.blocco > ultimo.blocco || (primo.blocco === ultimo.blocco && primo.da > ultimo.da))
            [primo, ultimo] = [ultimo, primo];
        const parti = pagina.blocchi.slice(primo.blocco, ultimo.blocco + 1).map(b => ({
            blocco:b.id, da:b.id === primo.blocco ? primo.da : 0,
            a:b.id === ultimo.blocco ? ultimo.a : b.testo.length
        }));
        const testo = parti.map(v => pagina.blocchi[v.blocco].testo.slice(v.da, v.a)).join(' ');
        return {pagina:indice, parti, testo};
    }
    function contesto(pagina, fonte, margine = 54) {
        const x = fonte.parti[0], y = fonte.parti.at(-1);
        const prima = pagina?.blocchi[x.blocco]?.testo.slice(0, x.da) || '';
        const dopo = pagina?.blocchi[y.blocco]?.testo.slice(y.a) || '';
        return [
            prima.length > margine ? '…' + prima.slice(-margine) : prima,
            fonte.testo,
            dopo.length > margine ? dopo.slice(0, margine) + '…' : dopo
        ];
    }
    function tratti(pagina, fonte) {
        const elenco = [];
        for (const parte of fonte.parti) {
            const b = pagina.blocchi[parte.blocco];
            if (!b) continue;
            for (const r of b.righe) {
                const parole = r.parole.filter(v => v.da >= parte.da && v.a <= parte.a);
                if (!parole.length) continue;
                const x = Math.min(...parole.map(v => v.box[0]));
                const fine = Math.max(...parole.map(v => v.box[0] + v.box[2]));
                elenco.push({parole, box:[x, r.box[1], fine - x, r.box[3]]});
            }
        }
        return elenco;
    }
    return { colori, nuovo, tema, stile, filtra, usata, omonimi, area, modifica, aggiungi, selezione, tratti, contesto, sotto, segna };
});
