/* Inquadra e leggi. Le coordinate sono frazioni della foto raddrizzata, origine in alto a sinistra. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./inquadra-impaginazione.js'));
    else root.MappAIInquadraCore = factory(root.MappAIInquadraImpaginazione);
})(typeof window === 'object' ? window : this, function (layout) {
    'use strict';

    function contiene([x, y, w, h], px, py) {
        return px >= x && px <= x + w && py >= y && py <= y + h;
    }
    function alTocco(p, x, y) {
        return p.blocchi.find(b => b.righe.some(r => contiene(r.box, x, y))) || null;
    }

    function parolaAlTocco(p, x, y) {
        const b = alTocco(p, x, y);
        if (!b) return null;
        const r = b.righe.find(r => contiene(r.box, x, y));
        return r.parole.find(v => !v.stima && contiene(v.box, x, y)) ||
            r.parole.find(v => contiene(v.box, x, y)) || null;
    }

    function rettangolo(box) {
        if (!Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite)) return null;
        const [x, y, w, h] = box;
        const l = Math.max(0, x), t = Math.max(0, y);
        const dx = Math.min(1, x + w), basso = Math.min(1, y + h);
        if (dx <= l || basso <= t) return null;
        return x === l && y === t && x + w === dx && y + h === basso ? box.slice() : [l, t, dx - l, basso - t];
    }

    function parole(l, r, blocco) {
        const [x, y, w, h] = r.box;
        const scala = w / r.testo.length, spazi = l.text.length - l.text.trimStart().length;
        const boxes = new Map((Array.isArray(l.words) ? l.words : []).filter(Boolean).map(v => [v.start, v]));
        return Array.from(r.testo.matchAll(/\S+/gu), m => {
            const v = boxes.get(m.index + spazi), da = r.da + m.index;
            const preciso = v && v.length === m[0].length && rettangolo(v.box);
            return {
                testo: m[0], blocco, da, a: da + m[0].length, stima: !preciso,
                box: preciso || [x + m.index * scala, y, m[0].length * scala, h]
            };
        });
    }

    // Vision può alternare le righe di due colonne. Un corridoio è credibile
    // quando separa più coppie alla stessa altezza. Titoli e righe a tutta
    // larghezza chiudono la sezione, le etichette isolate non fanno colonna.
    function ordina(righe) {
        const ordinate = righe.slice().sort((a, b) => a.box[1] - b.box[1] || a.box[0] - b.box[0]);
        const fine = r => r.box[0] + r.box[2];
        const voti = new Map();
        for (let i = 0; i < ordinate.length; i++) {
            const r = ordinate[i], [, y, w, h] = r.box;
            if (w < .09) continue;
            for (let k = i + 1; k < ordinate.length; k++) {
                const s = ordinate[k];
                if (s.box[1] - y > h * .55) break;
                if (s.box[2] < .09) continue;
                const [sx, dx] = r.box[0] < s.box[0] ? [r, s] : [s, r];
                for (let x = 30; x <= 70; x++) {
                    if (fine(sx) + .015 < x / 100 && dx.box[0] - .015 > x / 100)
                        voti.set(x, (voti.get(x) || 0) + 1);
                }
            }
        }
        const max = Math.max(0, ...voti.values());
        if (max < 2) return ordinate;
        const spazi = [...voti.keys()].filter(x => voti.get(x) === max).sort((a, b) => a - b);
        const confine = spazi[Math.floor(spazi.length / 2)] / 100;
        const lista = [], gruppo = [];
        function scarica() {
            const sx = gruppo.filter(r => fine(r) <= confine);
            const dx = gruppo.filter(r => r.box[0] >= confine);
            if (sx.length >= 2 && dx.length >= 2) lista.push(...sx, ...dx);
            else lista.push(...gruppo);
            gruppo.length = 0;
        }
        for (const r of ordinate) {
            if (r.box[0] < confine && fine(r) > confine) {
                scarica();
                lista.push(r);
            } else gruppo.push(r);
        }
        scarica();
        return lista;
    }

    function inizio(r, sopra) {
        if (!sopra || /^(?:(?:es(?:ercizio)?\.?\s*)?\d{1,3}[.)\s:–-]|[a-z]\)|[•‣▪])\s*/i.test(r.testo)) return true;
        const [x, y, w, h] = r.box, [sx, sy, sw, sh] = sopra.box;
        return y < sy + sh * .5 || y - sy > Math.max(sh, h) * 1.8 ||
            Math.max(sh, h) > Math.min(sh, h) * 1.48 || x >= sx + sw || sx >= x + w;
    }

    function pagina({ width, height, lines, impaginazione }) {
        if (![width, height].every(n => Number.isInteger(n) && n > 0 && n <= 16384) ||
            !Array.isArray(lines) || lines.length > 3000)
            throw new Error('Pagina non valida');
        const blocchi = [];
        let b, sopra, dubbi = 0;
        const valide = lines.filter(l => l && typeof l.text === 'string' && l.text.trim() && rettangolo(l.box));
        if (impaginazione === 2) {
            const righe = valide.map(l => {
                const r = {testo:l.text.trim(), box:rettangolo(l.box), da:0,
                    incerta:!Number.isFinite(l.confidence) || l.confidence < .75};
                if (r.incerta) dubbi++;
                r.parole = parole(l,r,0);
                return r;
            });
            return {width,height,blocchi:layout.ricomponi(righe,height/width),dubbi};
        }
        // La geometria storica determina gli indici delle fonti salvate.
        for (const l of ordina(valide)) {
            const r = { testo: l.text.trim(), box: rettangolo(l.box),
                incerta: !Number.isFinite(l.confidence) || l.confidence < .75 };
            if (r.incerta) dubbi++;
            if (inizio(r, sopra)) {
                b = { id: blocchi.length, testo: '', righe: [] };
                blocchi.push(b);
            }
            if (b.testo) b.testo += ' ';
            r.da = b.testo.length;
            r.parole = parole(l, r, b.id);
            b.testo += r.testo;
            r.a = b.testo.length;
            b.righe.push(r);
            sopra = r;
        }
        return { width, height, blocchi, dubbi };
    }
    // Mantieni il legame col testo anche se la selezione taglia righe lunghe.
    // Due spezzoni con parole escluse in mezzo restano due parti distinte.
    function zona(p, [x, y], [x2, y2]) {
        const area = [Math.min(x, x2), Math.min(y, y2), Math.abs(x2 - x), Math.abs(y2 - y)];
        const parti = [];
        for (const b of p.blocchi) {
            let parte = null;
            for (const r of b.righe) for (const v of r.parole) {
                const [px, py, w, h] = v.box;
                if (!contiene(area, px + w / 2, py + h / 2)) { parte = null; continue; }
                if (parte) parte.a = v.a;
                else {
                    parte = { blocco: b.id, da: v.da, a: v.a };
                    parti.push(parte);
                }
            }
        }
        return parti;
    }
    function frasi(p, parti, lingua = 'it') {
        const segmenti = typeof Intl.Segmenter === 'function'
            ? new Intl.Segmenter(lingua, { granularity: 'sentence' }) : null;
        const lista = parti || p.blocchi.map(b => ({ blocco: b.id, da: 0, a: b.testo.length }));
        const esito = [];
        for (const taglio of lista) {
            const b = p.blocchi[taglio.blocco];
            if (!b) continue;
            const testo = b.testo.slice(taglio.da, taglio.a);
            const pezzi = segmenti ? Array.from(segmenti.segment(testo), s => s.segment) :
                (testo.match(/.+?(?:[.!?](?=\s|$)|$)/gu) || []);
            let indice = 0, numero = null;
            for (const pezzo of pezzi) {
                const frase = pezzo.trim();
                if (!frase) continue;
                const inizio = testo.indexOf(frase, indice);
                indice = inizio + frase.length;
                if (/^\d{1,3}\.$/.test(frase) && testo.slice(indice).trim()) { numero = inizio; continue; }
                const da = taglio.da + (numero ?? inizio), a = taglio.da + indice;
                esito.push({ blocco: b.id, da, a, testo: b.testo.slice(da, a) });
                numero = null;
            }
        }
        return esito;
    }

    function punto(p, frase, offset = 0) {
        const b = p.blocchi[frase.blocco];
        const pos = Math.min(frase.a - 1, frase.da + Math.max(0, offset));
        const riga = b.righe.find(r => r.a > pos) || b.righe[b.righe.length - 1];
        const parola = riga.parole.find(v => v.a > pos) || riga.parole[riga.parole.length - 1];
        return { riga, parola };
    }
    return { pagina, alTocco, parolaAlTocco, zona, frasi, punto };
});
