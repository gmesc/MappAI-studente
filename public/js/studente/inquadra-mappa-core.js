/* La gerarchia è l'insieme degli archi principali. Il colore è un dato
   scelto dall'allievo. Le sole coordinate non attribuiscono un genitore. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MappAIInquadraMappaCore = factory();
})(typeof window === 'object' ? window : this, function () {
    'use strict';
    const RADICE = 'r0';
    const CARD = {w:180,h:94,dx:228,dy:195};
    function rifiuta(code) { throw Object.assign(new Error(code), {code}); }
    function testo(v, max) {
        const s = String(v ?? '').trim().normalize('NFC');
        if (s.length > max) rifiuta('LUNGHEZZA');
        return s;
    }
    function centro(p, titolo) {
        const nome = testo(titolo,120).replace(/\s+/g,' ');
        if (!nome) rifiuta('RADICE');
        const m = p.mappa || {descrizioni:{}, posizioni:{}, legami:[], progressivo:0};
        return {...p,mappa:{...m,centro:nome}};
    }
    function elenco(p) {
        return [
            {id:RADICE, tipo:'centro', label:p.mappa.centro, area:''},
            ...p.aree.map(a => ({id:a.id,tipo:'area',label:a.nome,area:a.id})),
            ...p.voci.map(v => ({id:v.id,tipo:'parola',label:v.titolo,area:v.area}))
        ];
    }
    function trova(p, id) {
        const n = elenco(p).find(n => n.id === id);
        if (!n) rifiuta('NODO');
        return n;
    }
    function descrivi(p, id, desc) {
        trova(p,id);
        return {...p,mappa:{...p.mappa,descrizioni:{...p.mappa.descrizioni,[id]:testo(desc,8000)}}};
    }
    function sposta(p, id, x, y) {
        const nodo = trova(p,id);
        if (![x,y].every(Number.isFinite)) rifiuta('POSIZIONE');
        const punto = {x:Math.max(CARD.w/2 + 8,Math.round(x)), y:Math.max(CARD.h/2 + 8,Math.round(y)), area:nodo.area};
        const posizioni = {...p.mappa.posizioni};
        delete posizioni[id];
        posizioni[id] = punto;
        return {...p,mappa:{...p.mappa,posizioni}};
    }
    function riordina(p) { return {...p,mappa:{...p.mappa,posizioni:{}}}; }
    function genitori(legami) {
        return new Map(legami.filter(e => !e.isCross).map(e => [e.target,e.source]));
    }
    function ciclo(genitore, figlio, sopra) {
        const visti = new Set([figlio]);
        while (genitore) {
            if (visti.has(genitore)) return true;
            visti.add(genitore);
            genitore = sopra.get(genitore);
        }
        return false;
    }
    function collega(p, {id, source, target, rel, explanation, isCross = false, sostituisci = false}) {
        const m = p.mappa;
        trova(p,source); trova(p,target);
        if (source === target) rifiuta('STESSO');
        const precedente = id && m.legami.find(l => l.id === id);
        if (id && (!precedente || precedente.source !== source || precedente.target !== target)) rifiuta('LEGAME');
        let altri = m.legami.filter(l => l.id !== id);
        if (altri.some(l => l.source === source && l.target === target)) rifiuta('DOPPIO');
        if (!isCross) {
            if (target === RADICE) rifiuta('RADICE');
            const sopra = genitori(altri);
            if (ciclo(source,target,sopra)) rifiuta('CICLO');
            if (sopra.has(target) && !sostituisci) rifiuta('GENITORE');
            altri = altri.filter(l => l.isCross || l.target !== target);
        }
        const progressivo = m.progressivo + (id ? 0 : 1);
        const legame = {id:id || 'l' + progressivo,source,target,isCross:!!isCross,
            rel:testo(rel,160).replace(/\s+/g,' '), explanation:testo(explanation,8000)};
        const legami = id ? m.legami.filter(l => l.id === id || altri.includes(l)).map(l => l.id === id ? legame : l)
            : [...altri,legame];
        const posizioni = {...m.posizioni};
        if (!isCross && (!id || precedente.isCross)) delete posizioni[target];
        return {...p,mappa:{...m,progressivo,legami,posizioni}};
    }
    function stacca(p,id) {
        const legami = p.mappa.legami.filter(l => l.id !== id);
        if (legami.length === p.mappa.legami.length) rifiuta('LEGAME');
        return {...p,mappa:{...p.mappa,legami}};
    }
    function togliParola(p,id) {
        const voci = p.voci.filter(v => v.id !== id);
        if (voci.length === p.voci.length) rifiuta('PAROLA');
        if (!p.mappa) return {...p,voci};
        // Nessun collegamento implicito tra il vecchio genitore e i figli.
        // Gli altri concetti restano disponibili, anche se ora senza livello.
        const legami = p.mappa.legami.filter(l => l.source !== id && l.target !== id);
        const descrizioni = {...p.mappa.descrizioni}, posizioni = {...p.mappa.posizioni};
        delete descrizioni[id];
        delete posizioni[id];
        return {...p,voci,mappa:{...p.mappa,descrizioni,posizioni,legami}};
    }
    function rami(p) {
        for (const a of p.aree) {
            if (!p.mappa.legami.some(l => (!l.isCross || l.source === RADICE) && l.target === a.id))
                p = collega(p,{source:RADICE,target:a.id});
        }
        return p;
    }
    function frase(p,l) {
        return [trova(p,l.source).label, l.rel, trova(p,l.target).label].filter(Boolean).join(' ');
    }
    function rivedi(p) {
        const legami = p.mappa.legami;
        const toccati = new Set(legami.flatMap(l => [l.source,l.target]));
        return {
            libere:p.voci.filter(v => !toccati.has(v.id)).map(v => v.id),
            senzaParole:legami.filter(l => !l.rel).map(l => l.id),
            senzaSpiegazione:legami.filter(l => !l.explanation).map(l => l.id)
        };
    }
    function vista(p) {
        const m = p.mappa, legami = m.legami;
        const nodi = elenco(p).map(n => ({...n, desc:m.descrizioni[n.id] || '', level:null, group:null}));
        const perId = new Map(nodi.map(n => [n.id,n]));
        const sopra = genitori(legami);
        // Solo i discendenti effettivi del centro ricevono livello e gruppo.
        // I collegamenti trasversali non partecipano neppure in presenza di cicli.
        const figli = new Map(nodi.map(n => [n.id, []]));
        for (const [id, padre] of sopra) {
            const figlio = perId.get(id);
            if (!figlio || !figli.has(padre)) rifiuta('NODO');
            figlio.parent = padre;
            figli.get(padre).push(figlio);
        }
        const radice = perId.get(RADICE);
        radice.level = radice.group = 0;
        const coda = [radice];
        for (const n of coda) for (const f of figli.get(n.id)) {
            if (f.level !== null) rifiuta('CICLO');
            f.level = n.level + 1;
            f.group = n === radice ? nodi.indexOf(f) : n.group;
            coda.push(f);
        }
        // Proiezione temporanea per il solo disegno. Raggruppare le parole
        // libere vicino all'area non modifica legami, parent, level o group.
        for (const n of nodi) {
            if (n === radice || sopra.has(n.id)) continue;
            const vicino = n.tipo === 'parola' && n.area && figli.has(n.area) && !ciclo(n.area,n.id,sopra)
                ? n.area : RADICE;
            sopra.set(n.id,vicino);
            figli.get(vicino).push(n);
        }
        const ordine = [radice];
        for (const n of ordine) ordine.push(...figli.get(n.id));
        if (ordine.length !== nodi.length) rifiuta('CICLO');
        const larghezze = new Map(), inizi = new Map([[RADICE,0]]);
        for (let i = ordine.length - 1; i >= 0; i--) {
            const n = ordine[i];
            larghezze.set(n.id, figli.get(n.id).reduce((w,f) => w + larghezze.get(f.id), 0) || CARD.dx);
        }
        // Una posizione scelta a mano ha precedenza. Teniamo libero lo spazio
        // dei pulsanti anche quando cambia il ramo o si aggiunge una parola.
        const occupati = new Map();
        function posiziona(n, x, y) {
            const fascia = Math.floor(y/(CARD.h+8));
            const vicini = [fascia-1,fascia,fascia+1].flatMap(i => occupati.get(i) || [])
                .filter(v => Math.abs(v.y-y)<CARD.h+8);
            const minX = CARD.w/2+8, iniziale = Math.max(minX,x);
            let passo = 0, candidato = iniziale;
            while (vicini.some(v=>Math.abs(v.x-candidato)<CARD.w+8)) {
                passo++;
                candidato = iniziale + (passo%2 ? 1 : -1)*Math.ceil(passo/2)*CARD.dx;
                if (candidato < minX) candidato = iniziale;
            }
            n.x = candidato;
            n.y = y;
            if (!occupati.has(fascia)) occupati.set(fascia,[]);
            occupati.get(fascia).push(n);
        }
        for (const [id, manuale] of Object.entries(m.posizioni).reverse()) {
            const n = perId.get(id);
            if (n && (n.area === manuale.area || n.parent)) posiziona(n,manuale.x,manuale.y);
        }
        for (const n of ordine) {
            const meta = larghezze.get(n.id) / 2;
            if (n.x == null) posiziona(n,inizi.get(n.id)+meta,n.y ?? 75);
            let inizio = n.x-meta;
            for (const f of figli.get(n.id)) {
                inizi.set(f.id,inizio);
                if (f.y == null) f.y = n.y + CARD.dy;
                inizio += larghezze.get(f.id);
            }
        }
        return {nodi,legami,larghezza:Math.max(...nodi.map(n=>n.x)) + CARD.dx/2,
            altezza: Math.max(...nodi.map(n=>n.y)) + 84};
    }
    return { RADICE, CARD, centro, trova, descrivi, sposta, riordina, collega, stacca, togliParola, rami, frase, rivedi, vista };
});
