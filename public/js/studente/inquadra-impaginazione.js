/* Impaginazione 2. Lavoriamo solo sulle righe già riconosciute. Ciascuna
   parola mantiene il rettangolo sulla fotografia o sulla pagina PDF. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MappAIInquadraImpaginazione = factory();
})(typeof window === 'object' ? window : this, function () {
    'use strict';
    const destra = r => r.box[0]+r.box[2];
    const centro = r => r.box[1]+r.box[3]/2;
    const verticale = (a,b) => centro(a)-centro(b) || a.box[0]-b.box[0];

    function unione(a,b) {
        const x=Math.min(a[0],b[0]), y=Math.min(a[1],b[1]);
        return [x,y,Math.max(a[0]+a[2],b[0]+b[2])-x,Math.max(a[1]+a[3],b[1]+b[3])-y];
    }

    // Una riga di PDFKit può attraversare due colonne. Si divide solo
    // quando il vuoto è misurabile su parole con coordinate reali.
    function parti(r,rapporto) {
        const v=r.parole;
        if (v.length<2 || v.some(p=>p.stima)) return [r];
        const soglia=Math.max(.034,r.box[3]*rapporto*1.15);
        let da=0;
        const pezzi=[];
        function estrai(a) {
            const parole=v.slice(da,a);
            const box=parole.map(p=>p.box).reduce(unione);
            pezzi.push({box,parole,incerta:r.incerta});
            da=a;
        }
        for (let i=1; i<v.length; i++) {
            const spazio=v[i].box[0]-destra(v[i-1]);
            if (spazio>soglia) estrai(i);
        }
        if (!da) return [r];
        estrai(v.length);
        return pezzi;
    }

    // Se Vision ha prodotto più osservazioni per la stessa riga, ricomponi
    // gli spezzoni vicini da sinistra a destra, inclusi i numeri di esercizio.
    function righeFisiche(righe,rapporto) {
        const ordinate=righe.flatMap(r=>parti(r,rapporto)).sort(verticale);
        const risultato=[];
        for (let i=0; i<ordinate.length;) {
            const prima=ordinate[i], fascia=[prima];
            i++;
            while (i<ordinate.length && centro(ordinate[i])-centro(prima) <=
                .43*Math.min(prima.box[3],ordinate[i].box[3])) fascia.push(ordinate[i++]);
            let prec;
            for (const r of fascia.sort((a,b)=>a.box[0]-b.box[0])) {
                const distanza=prec && r.box[0]-destra(prec);
                const limite=Math.min(.032,Math.max(.018,rapporto*r.box[3]*.78));
                if (prec && distanza>=-.004 && distanza<=limite) {
                    prec.parole.push(...r.parole);
                    prec.corpo=Math.max(prec.corpo || prec.box[3],r.box[3]);
                    prec.box=unione(prec.box,r.box);
                    prec.incerta ||= r.incerta;
                } else {
                    risultato.push(r);
                    prec=r;
                }
            }
        }
        return risultato;
    }

    // Si cerca una fascia verticale vuota che separi almeno due righe
    // per lato. Un titolo che attraversa la fascia interrompe la ricerca
    // locale. Le colonne possono avere altezze e interlinee diverse.
    function separatore(righe) {
        let migliore, punteggio=0;
        for (let c=10; c<=90; c++) {
            const x=c/100;
            let da=0, sx=[], dx=[], bordoS=0, bordoD=1;
            for (let i=0; i<=righe.length; i++) {
                const r=righe[i];
                if (r && destra(r)<=x-.011) {
                    sx.push(r);
                    bordoS=Math.max(bordoS,destra(r));
                } else if (r && r.box[0]>=x+.011) {
                    dx.push(r);
                    bordoD=Math.min(bordoD,r.box[0]);
                } else {
                    if (sx.length>=2 && dx.length>=2) {
                        const fine=Math.min(centro(sx.at(-1)),centro(dx.at(-1)));
                        const inizio=Math.max(centro(sx[0]),centro(dx[0]));
                        const valore=Math.min(sx.length,dx.length)*2 + i-da + (bordoD-bordoS);
                        if (fine>inizio && valore>punteggio) {
                            migliore={da,a:i,sx,dx};
                            punteggio=valore;
                        }
                    }
                    da=i+1;
                    sx=[]; dx=[]; bordoS=0; bordoD=1;
                }
            }
        }
        return migliore;
    }

    function colonne(righe,profondita=0) {
        if (!righe.length) return [];
        const taglio=righe.length>=4 && profondita<6 && separatore(righe);
        if (!taglio) return [righe];
        const {da,a,sx,dx}=taglio;
        return [righe.slice(0,da),sx,dx,righe.slice(a)].flatMap(gruppo=>colonne(gruppo,profondita+1));
    }

    const elenco=/^(?:(?:es(?:ercizio)?\.?\s*)?\d{1,3}[.):]($|\s)|[a-z]\)|[•‣▪]|[–—-]\s)/iu;
    function nuovoParagrafo(r,sopra) {
        if (!sopra || elenco.test(r.testo)) return true;
        const prima=sopra.corpo || sopra.box[3], attuale=r.corpo || r.box[3];
        const h=Math.max(prima,attuale);
        const continua=/^\p{Ll}/u.test(r.testo) && !/[.!?…]$/u.test(sopra.testo);
        const passo=(centro(r)-centro(sopra))/h;
        if (passo<.5 || passo>2.35 || h>(continua ? 1.6 : 1.25)*Math.min(prima,attuale) ||
            r.box[0]>=destra(sopra) || sopra.box[0]>=destra(r)) return true;
        const chiusa=/[.!?…][»”"’)]*$/u.test(sopra.testo);
        const rientro=r.box[0]-sopra.box[0]>.026;
        return chiusa && (passo>1.95 || rientro ||
            (sopra.box[2]<r.box[2]*.63 && /^\p{Lu}/u.test(r.testo)));
    }

    function sillaba(prima,dopo) {
        // Trattino di sillabazione esplicito, oppure minuscole ai due
        // lati di un fine riga. Conserva intervalli, sigle e nomi propri.
        return /^\p{Ll}/u.test(dopo.testo) &&
            (/\p{L}\u00ad$/u.test(prima.testo) || /\p{Ll}{3,}[-‐]$/u.test(prima.testo));
    }

    function ricomponi(righe,rapporto) {
        const blocchi=[];
        for (const gruppo of colonne(righeFisiche(righe,rapporto))) {
            let b, sopra, frammenti=[];
            for (const r of gruppo) {
                r.testo=r.parole.map(v=>v.testo).join(' ');
                const inizio=nuovoParagrafo(r,sopra);
                if (inizio) {
                    b={id:blocchi.length,testo:'',righe:[]};
                    blocchi.push(b);
                }
                const ultima=sopra?.parole.at(-1);
                const unisci=!inizio && sillaba(ultima,r.parole[0]);
                if (unisci) {
                    sopra.testo=sopra.testo.slice(0,-1);
                    sopra.a--;
                    b.testo=b.testo.slice(0,-1);
                }
                for (const [i,v] of r.parole.entries()) {
                    const continua=i===0 && unisci;
                    if (b.testo && !continua && !/^[,.;:!?»)]/u.test(v.testo) && !/[’'«(]$/u.test(b.testo))
                        b.testo+=' ';
                    if (!i) r.da=b.testo.length;
                    v.blocco=b.id;
                    v.da=b.testo.length;
                    b.testo+=v.testo;
                    v.a=b.testo.length;
                    if (continua) {
                        // Due riquadri fotografici, una sola parola per tocco,
                        // voce e sottolineatura. Gli indici sono sempre UTF-16.
                        v.da=ultima.da;
                        frammenti.push(v);
                        const intera=b.testo.slice(v.da);
                        for (const pezzo of frammenti) {
                            pezzo.testo=intera;
                            pezzo.a=v.a;
                        }
                    } else frammenti=[v];
                }
                r.a=b.testo.length;
                r.testo=b.testo.slice(r.da);
                b.righe.push(r);
                sopra=r;
            }
        }
        return blocchi;
    }
    return {ricomponi};
});
