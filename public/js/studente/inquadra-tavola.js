/* Proiezione accessibile del progetto. I nodi e le parole dei collegamenti
   sono veri pulsanti. Il disegno SVG è solo la linea che li unisce. */
(function () {
    'use strict';
    const K = window.MappAIInquadraParoleCore, M = window.MappAIInquadraMappaCore;
    const {w,h} = M.CARD;
    function svg(tipo, attributi) {
        const node = document.createElementNS('http://www.w3.org/2000/svg',tipo);
        for (const [k,v] of Object.entries(attributi)) node.setAttribute(k,v);
        return node;
    }
    function arco(a,b,curvo) {
        const dx=b.x-a.x, dy=b.y-a.y, d=Math.max(1,Math.hypot(dx,dy));
        const devia = curvo ? Math.min(112, d*.32) : 0;
        const x=(a.x+b.x)/2 - dy/d*devia, y=(a.y+b.y)/2 + dx/d*devia;
        function bordo(n) {
            const k = Math.min(.94, 1/Math.max(Math.abs(x-n.x)/(w/2+4), Math.abs(y-n.y)/(h/2+4),.01));
            return [n.x+(x-n.x)*k, n.y+(y-n.y)*k];
        }
        const [ax,ay]=bordo(a), [bx,by]=bordo(b);
        return {d:'M '+ax+' '+ay+' Q '+x+' '+y+' '+bx+' '+by,
            x:(ax+2*x+bx)/4, y:(ay+2*y+by)/4};
    }

    function crea({elementi,progetto,cambia,scegli,aggancia,modifica,anteprima}) {
        const {el,t,icona,bottone} = elementi;
        const tavola = el('div','il-tavola');
        tavola.tabIndex = 0;
        tavola.setAttribute('role','region');
        tavola.setAttribute('aria-label',t('Mappa dei concetti','Concept map'));
        const foglio = el('div','il-spazio');
        const piano = el('div','il-piano');
        const linee = svg('svg',{'aria-hidden':'true',class:'il-linee'});
        const definizioni = svg('defs',{});
        for (const [nome,c] of [['ramo','#526782'],['libero','#6653b5']]) {
            const punta = svg('marker',{id:'il-'+nome, markerWidth:8,markerHeight:8,refX:7,refY:4,orient:'auto'});
            punta.append(svg('path',{d:'M 0 1 L 7 4 L 0 7 z', fill:c}));
            definizioni.append(punta);
        }
        linee.append(definizioni);
        foglio.append(piano);
        tavola.append(foglio);
        let dati, perId, scala = 1, impostata, gesto, selezione;
        const bottoni = new Map(), archi = new Map();
        function posiziona(nodo,x,y) { nodo.style.left=x+'px'; nodo.style.top=y+'px'; }
        function lineeTra(n) {
            for (const l of dati.legami) {
                if (n && l.source !== n && l.target !== n) continue;
                const [path,b] = archi.get(l.id);
                const a = perId.get(l.source), z = perId.get(l.target);
                const c = arco(a,z, l.isCross || Math.abs(z.y-a.y)<h || Math.abs(z.y-a.y)>M.CARD.dy*1.4);
                path.setAttribute('d', c.d);
                posiziona(b,c.x,c.y);
            }
        }
        function ridimensiona() {
            if (!dati || !tavola.clientWidth) return;
            const fit = Math.min(1,tavola.clientWidth/dati.larghezza,tavola.clientHeight/dati.altezza);
            scala = impostata || Math.max(.82,fit);
            foglio.style.width = Math.ceil(dati.larghezza*scala)+'px';
            foglio.style.height = Math.ceil(dati.altezza*scala)+'px';
            piano.style.width = dati.larghezza+'px';
            piano.style.height = dati.altezza+'px';
            piano.style.transform = 'scale('+scala+')';
        }
        const osserva = new ResizeObserver(ridimensiona);
        osserva.observe(tavola);
        function zoom(delta) {
            impostata = delta ? Math.max(.65,Math.min(1.7,scala+delta)) : undefined;
            ridimensiona();
            if (selezione) trova(selezione);
        }
        function seleziona(id) {
            selezione = id;
            for (const [k,b] of bottoni) b.setAttribute('aria-pressed',String(id===k));
        }
        function trova(id) { bottoni.get(id)?.scrollIntoView({block:'nearest',inline:'center'}); }
        function avvia(e,n,b) {
            if (e.button !== 0 || !e.isPrimary || gesto) return;
            gesto = {id:e.pointerId, n, b, x:e.clientX, y:e.clientY, ox:n.x, oy:n.y, attivo:false};
            b.setPointerCapture(e.pointerId);
        }
        function muovi(e) {
            if (!gesto || e.pointerId !== gesto.id) return;
            const g = gesto;
            const dx=(e.clientX-g.x)/scala,dy=(e.clientY-g.y)/scala;
            if (!g.attivo && Math.hypot(dx,dy)<8) return;
            g.attivo = true;
            g.b.classList.add('il-volante');
            const x = Math.min(Math.max(w/2+8,g.ox+dx),Math.max(dati.larghezza,tavola.clientWidth/scala)-w/2-8);
            const y = Math.min(Math.max(h/2+8,g.oy+dy),Math.max(dati.altezza,tavola.clientHeight/scala)-h/2-8);
            g.n.x=x; g.n.y=y;
            posiziona(g.b,x,y);
            lineeTra(g.n.id);
            const vicino = dati.nodi.find(v => v.id !== g.n.id && Math.abs(v.x-x)<=w/2 && Math.abs(v.y-y)<=h/2);
            if (vicino?.id !== g.vicino?.id) {
                bottoni.get(g.vicino?.id)?.classList.remove('il-destinazione');
                g.vicino = vicino;
                bottoni.get(vicino?.id)?.classList.add('il-destinazione');
                anteprima(g.n,vicino);
            }
        }
        function termina(e, annulla) {
            if (!gesto || e.pointerId !== gesto.id) return;
            const g = gesto;
            gesto = null;
            if (!g.attivo) return;
            const {n,b,vicino} = g;
            const {x,y} = n;
            n.x=g.ox; n.y=g.oy;
            posiziona(b,n.x,n.y);
            lineeTra(n.id);
            b.classList.remove('il-volante');
            bottoni.get(vicino?.id)?.classList.remove('il-destinazione');
            anteprima();
            b.sopprimi = true;
            setTimeout(()=>{ b.sopprimi = false; },300);
            if (annulla) return;
            if (vicino) aggancia(n,vicino);
            else cambia(M.sposta(progetto(),n.id,x,y),n.id);
        }
        function disegna() {
            gesto = null;
            const p = progetto();
            dati = M.vista(p);
            perId = new Map(dati.nodi.map(n => [n.id,n]));
            pianifica();
            function pianifica() {
                bottoni.clear(); archi.clear();
                linee.replaceChildren(definizioni);
                piano.replaceChildren(linee);
                for (const l of dati.legami) {
                    const nome = l.isCross ? 'libero' : 'ramo';
                    const path = svg('path',{'marker-end':'url(#il-'+nome+')',class:'il-linea-'+nome});
                    const b = bottone('', () => modifica(l));
                    b.className = 'il-arco' + (l.isCross ? ' il-trasversale' : '');
                    b.title = M.frase(p,l);
                    b.setAttribute('aria-label',t('Collegamento ','Link ') + b.title);
                    b.append(el('span','',l.rel || t('Scrivi legame','Add words')));
                    if (l.explanation) b.append(icona('message-square-text'));
                    linee.append(path);
                    piano.append(b);
                    archi.set(l.id,[path,b]);
                }
                lineeTra();
                for (const n of dati.nodi) {
                    const b = bottone('', () => { if (!b.sopprimi) scegli(n); });
                    b.className = 'il-nodo il-nodo-' + n.tipo;
                    b.style.width = w+'px'; b.style.height = h+'px';
                    const colore = K.stile(p,n.area);
                    b.style.setProperty('--evidenziatore',colore.hex);
                    const titolo = el('strong','',n.label);
                    const info = el('span','il-livello');
                    if (n.area) info.append(icona(colore.icona));
                    const lv = n.id===M.RADICE ? t('Centro','Center') :
                        n.level===null ? (n.tipo==='area' ? t('Area','Area') : t('Libera','Unlinked')) :
                            t('Livello ','Level ') + n.level;
                    info.append(lv);
                    if (n.desc) info.append(icona('notebook-text'));
                    b.title = n.label;
                    b.setAttribute('aria-label',[n.label, K.tema(p,n.area)?.nome !== n.label && K.tema(p,n.area)?.nome, lv].filter(Boolean).join(' · '));
                    b.append(titolo,info);
                    posiziona(b,n.x,n.y);
                    b.addEventListener('pointerdown',e => avvia(e,n,b));
                    b.addEventListener('pointermove',muovi);
                    b.addEventListener('pointerup',e => termina(e,false));
                    b.addEventListener('pointercancel',e => termina(e,true));
                    b.addEventListener('lostpointercapture',e => termina(e,true));
                    b.addEventListener('contextmenu',e => e.preventDefault());
                    piano.append(b);
                    bottoni.set(n.id,b);
                }
                seleziona(selezione);
                ridimensiona();
                window.safeCreateIcons?.();
            }
        }
        return {tavola, disegna, zoom, seleziona, trova, chiudi:()=>osserva.disconnect()};
    }
    window.MappAIInquadraTavola = {crea};
})();
