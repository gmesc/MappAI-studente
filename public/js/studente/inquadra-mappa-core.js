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
    function riordina(p) {
        return {...p,mappa:{...p.mappa,orizzontale:!p.mappa.orizzontale,posizioni:{}}};
    }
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
    // Senza "prima" è un’attivazione esplicita in Cabina. Ad ogni
    // creazione successiva rispetta le scelte sulle aree già esistenti.
    function rami(p, prima) {
        if (!p.mappa) return p;
        const note = new Set(prima?.mappa ? prima.aree.map(a => a.id) : []);
        for (const a of p.aree) {
            if (note.has(a.id)) continue;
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
    function vista(p, limite = Infinity) {
        const m = p.mappa;
        let legami = m.legami;
        let nodi = elenco(p).map(n => ({...n, desc:m.descrizioni[n.id] || '', level:null, group:null}));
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
        // Il filtro agisce dopo il calcolo dei livelli, prima di disporre i
        // nodi. Anche una parola libera vicina a un'area nascosta resta visibile.
        const livelli = coda.at(-1).level;
        if (limite < livelli) {
            nodi = nodi.filter(n=>n.level === null || n.level <= Math.max(0,limite));
            const visibili = new Set(nodi.map(n=>n.id));
            legami = legami.filter(l=>visibili.has(l.source) && visibili.has(l.target));
            for (const [id,rami] of figli) {
                if (visibili.has(id)) figli.set(id,rami.filter(n=>visibili.has(n.id)));
                else { figli.delete(id); perId.delete(id); }
            }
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
        // Nell'ordine da sinistra i livelli avanzano su x e i fratelli
        // si distribuiscono su y. Le coordinate manuali restano quelle del foglio.
        const orizzontale = m.orizzontale;
        const lato = orizzontale ? 'y' : 'x', asse = orizzontale ? 'x' : 'y';
        const passo = orizzontale ? 150 : CARD.dx;
        const profondita = orizzontale ? 324 : CARD.dy;
        const inizio = orizzontale ? CARD.dx/2 : 75;
        const spazio = (orizzontale ? CARD.w : CARD.h) + 8;
        const ingombro = (orizzontale ? CARD.h : CARD.w) + 8;
        const larghezze = new Map(), inizi = new Map([[RADICE,0]]);
        for (let i = ordine.length - 1; i >= 0; i--) {
            const n = ordine[i];
            larghezze.set(n.id, figli.get(n.id).reduce((w,f) => w + larghezze.get(f.id), 0) || passo);
        }
        // Una posizione scelta a mano ha precedenza. Teniamo libero lo spazio
        // dei pulsanti anche quando cambia il ramo o si aggiunge una parola.
        const occupati = new Map();
        function posiziona(n, u, v) {
            const fascia = Math.floor(v/spazio);
            const vicini = [fascia-1,fascia,fascia+1].flatMap(i => occupati.get(i) || [])
                .filter(a => Math.abs(a[asse]-v)<spazio);
            const minimo = ingombro/2+4, iniziale = Math.max(minimo,u);
            let i = 0, candidato = iniziale;
            while (vicini.some(a=>Math.abs(a[lato]-candidato)<ingombro)) {
                i++;
                candidato = iniziale + (i%2 ? 1 : -1)*Math.ceil(i/2)*passo;
                if (candidato < minimo) candidato = iniziale;
            }
            n[lato] = candidato;
            n[asse] = v;
            if (!occupati.has(fascia)) occupati.set(fascia,[]);
            occupati.get(fascia).push(n);
        }
        for (const [id, manuale] of Object.entries(m.posizioni).reverse()) {
            const n = perId.get(id);
            if (n && (n.area === manuale.area || n.parent)) posiziona(n,manuale[lato],manuale[asse]);
        }
        for (const n of ordine) {
            const meta = larghezze.get(n.id) / 2;
            if (n[lato] == null) posiziona(n,inizi.get(n.id)+meta,n[asse] ?? inizio);
            let cursore = n[lato]-meta;
            for (const f of figli.get(n.id)) {
                inizi.set(f.id,cursore);
                if (f[asse] == null) f[asse] = n[asse] + profondita;
                cursore += larghezze.get(f.id);
            }
        }
        return {nodi,legami,livelli,larghezza:Math.max(...nodi.map(n=>n.x)) + CARD.dx/2,
            altezza: Math.max(...nodi.map(n=>n.y)) + 84};
    }
    return { RADICE, CARD, centro, trova, descrivi, sposta, riordina, collega, stacca, togliParola, rami, frase, rivedi, vista };
});
