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
    // Una curva che passa per il centro dell'etichetta. Le due estremità
    // si arrestano al bordo delle schede, così resta visibile la freccia.
    function arco(a,b,etichetta) {
        let x = etichetta.x, y = etichetta.y;
        function bordo(n) {
            const k = Math.min(.94, 1/Math.max(Math.abs(x-n.x)/(w/2+4), Math.abs(y-n.y)/(h/2+4),.01));
            return [n.x+(x-n.x)*k, n.y+(y-n.y)*k];
        }
        let ax,ay,bx,by;
        for (let i=0; i<3; i++) {
            [ax,ay]=bordo(a);
            [bx,by]=bordo(b);
            x=2*etichetta.x-(ax+bx)/2;
            y=2*etichetta.y-(ay+by)/2;
        }
        return {ax,ay,x,y,bx,by};
    }
    // Sia in SVG sia nel PDF la punta finisce al bordo del nodo. Fermiamo
    // la curva 9 px prima, dentro il triangolo, anche con il tratto più largo.
    function freccia(a,b,etichetta,legame) {
        const {ax,ay,x,y,bx,by} = arco(a,b,etichetta);
        const tinta = legame.isCross ? '#6653b5' : '#526782';
        const spessore = legame.explanation?.trim() ? 3.5 : 2;
        const lunghezza = Math.hypot(bx-x,by-y);
        const angolo = lunghezza > 0 ? Math.atan2(by-y,bx-x) : Math.atan2(by-ay,bx-ax);
        const dx = Math.cos(angolo), dy = Math.sin(angolo);
        const baseX = bx-14*dx, baseY = by-14*dy;
        const punta = [bx,by,baseX-6*dy,baseY+6*dx,baseX+6*dy,baseY-6*dx];
        return {ax,ay,x,y,bx:bx-9*dx,by:by-9*dy,punta,tinta,spessore};
    }
    function spazio(a,z,b,occupati) {
        const x=(a.x+z.x)/2, y=(a.y+z.y)/2;
        const piano = Math.abs(a.y-z.y) < h+24;
        const verso = z.x>=a.x ? 1 : -1;
        const sotto = Math.max(a.y,z.y) + h/2 + b.h/2 + 22;
        function libero(x,y) {
            return x>=b.w/2+8 && y>=b.h/2+8 && !occupati.some(o=>
                Math.abs(o.x-x)<(o.w+b.w)/2+8 && Math.abs(o.y-y)<(o.h+b.h)/2+8);
        }
        // Tra due colonne può esserci spazio per una linea orizzontale
        // diretta. Tra fratelli più vicini la facciamo passare sotto.
        if (piano && Math.abs(a.x-z.x)>=w+b.w+16 && libero(x,y)) return {...b,x,y};
        const centro = piano ? sotto : y;
        for (let i=0; i<=8; i++) {
            for (const lato of [verso,-verso]) {
                const sx = x+lato*i*26;
                if (libero(sx,centro)) return {...b,x:sx,y:centro};
            }
        }
        let sy = sotto;
        while (!libero(Math.max(b.w/2+8,x),sy)) sy += b.h+12;
        return {...b,x:Math.max(b.w/2+8,x),y:sy};
    }

    function crea({elementi,progetto,cambia,etichette,scegli,aggancia,modifica,anteprima}) {
        const {el,t,icona,bottone} = elementi;
        const quadro = el('div','il-quadro-mappa');
        quadro.setAttribute('role','region');
        quadro.setAttribute('aria-label',t('Mappa dei concetti','Concept map'));
        const tavola = el('div','il-tavola');
        tavola.tabIndex = 0;
        tavola.setAttribute('role','group');
        tavola.setAttribute('aria-label',t('Nodi e legami','Concepts and links'));
        const vista = el('div','il-vista-mappa');
        vista.setAttribute('role','group');
        vista.setAttribute('aria-label',t('Vista mappa','Map view'));
        const centra = bottone('',ricentra);
        centra.title = t('Centra','Center');
        centra.setAttribute('aria-label',centra.title);
        centra.append(icona('scan'));
        const riordina = bottone('',()=>{
            cambia(M.riordina(progetto()),selezione);
            ricentra();
        });
        riordina.setAttribute('aria-label',t('Riordina','Arrange'));
        const livelli = el('label','il-livelli');
        const cursore = el('input');
        cursore.type = 'range';
        cursore.min = '0';
        cursore.step = '1';
        cursore.setAttribute('aria-label',t('Livelli','Levels'));
        const numero = el('span');
        numero.setAttribute('aria-hidden','true');
        livelli.append(cursore,numero);
        vista.append(centra,riordina,etichette,livelli);
        quadro.append(tavola);
        // Il cursore non modifica il progetto né la cronologia.
        let limite = Infinity;
        cursore.addEventListener('input',()=>{
            limite = cursore.valueAsNumber;
            disegna();
            scegli(perId.has(selezione) ? selezione : undefined);
            ricentra();
        });
        function aggiornaComandi(p) {
            const max = dati.livelli;
            if (limite >= max) limite = Infinity;
            cursore.max = String(max);
            cursore.disabled = !max;
            cursore.value = String(Math.min(limite,max));
            numero.textContent = cursore.value + '/' + max;
            cursore.setAttribute('aria-valuetext',!max ? t('Nessun ramo collegato','No connected branches') :
                limite===Infinity ? t('Tutti i livelli','All levels') :
                t('Fino al livello ','Up to level ')+limite+t(' di ',' of ')+max);
            const orizzontale = p.mappa.orizzontale;
            riordina.title = orizzontale ? t('Riordina dall’alto','Arrange top to bottom') :
                t('Riordina da sinistra','Arrange left to right');
            riordina.setAttribute('aria-description',riordina.title);
            riordina.replaceChildren(icona(orizzontale ? 'arrow-down' : 'arrow-right'));
        }
        const foglio = el('div','il-spazio');
        const piano = el('div','il-piano');
        const linee = svg('svg',{'aria-hidden':'true',class:'il-linee'});
        foglio.append(piano);
        tavola.append(foglio);
        let dati, perId, scala = 1, gesto, selezione;
        tavola.addEventListener('click',e=>{
            if (selezione && !e.target.closest('button')) scegli();
        });
        const bottoni = new Map(), archi = new Map();
        // Il pulsante è fratello del nodo. Il trascinamento del cartoncino
        // mantiene il suo gesto e non riceve gli eventi della catena.
        const eventi = new AbortController();
        const catena = bottone('',e=>{
            if (sopprimiClick && e.detail) return;
            if (inAttesa) interrompi();
            else {
                inAttesa = true;
                catena.setAttribute('aria-pressed','true');
                anteprima(perId.get(selezione),null,true);
            }
        });
        catena.className = 'il-catena';
        catena.title = t('Collega da questo nodo','Link from this concept');
        catena.setAttribute('aria-label',catena.title);
        catena.append(icona('link'));
        const traccia = svg('svg',{class:'il-traccia','aria-hidden':'true'});
        const tratto = svg('line',{stroke:'currentColor','stroke-width':3,'stroke-dasharray':'7 4'});
        const punta = svg('polygon',{points:'0,0 -15,-7 -15,7',fill:'currentColor'});
        traccia.append(tratto,punta);
        let inAttesa = false, tiro, sopprimiClick = false;
        function mostraCatena() {
            const n = perId.get(selezione);
            if (!n || perId.size<2) { catena.remove(); return; }
            if (catena.parentNode!==piano) piano.append(catena);
            catena.hidden = false;
            const r = 23/scala;
            // Teniamo il bersaglio interamente sul piano anche agli angoli.
            posiziona(catena,Math.min(n.x+w/2,piano.offsetWidth-r),Math.max(r,n.y-h/2));
        }
        function interrompi() {
            if (tiro?.vicino) bottoni.get(tiro.vicino.id)?.classList.remove('il-destinazione');
            if (inAttesa || tiro) anteprima();
            tiro = null;
            inAttesa = false;
            traccia.remove();
            catena.setAttribute('aria-pressed','false');
        }
        function destinazione(n) {
            const da = perId.get(selezione);
            interrompi();
            if (da && n && da.id!==n.id) aggancia(da,n,true);
        }
        function puntaSu(e) {
            if (!tiro || e.pointerId!==tiro.id) return;
            const dx=e.clientX-tiro.x, dy=e.clientY-tiro.y;
            if (!tiro.attivo && Math.hypot(dx,dy)<8) return;
            if (!tiro.attivo) {
                tiro.attivo=true;
                catena.setAttribute('aria-pressed','true');
                piano.append(traccia);
            }
            const x=(e.clientX-tiro.piano.left)/scala, y=(e.clientY-tiro.piano.top)/scala;
            const theta=Math.atan2(y-tiro.cy,x-tiro.cx);
            tratto.setAttribute('x2',x-10*Math.cos(theta));
            tratto.setAttribute('y2',y-10*Math.sin(theta));
            punta.setAttribute('transform','translate('+x+' '+y+') rotate('+(theta*180/Math.PI)+')');
            const bersaglio=document.elementFromPoint(e.clientX,e.clientY)?.closest('.il-nodo');
            const vicino=dati.nodi.find(n=>n.id!==selezione && bottoni.get(n.id)===bersaglio);
            if (tiro.vicino!==vicino) {
                bottoni.get(tiro.vicino?.id)?.classList.remove('il-destinazione');
                tiro.vicino=vicino;
                bottoni.get(vicino?.id)?.classList.add('il-destinazione');
                anteprima(perId.get(selezione),vicino,true);
            }
        }
        catena.addEventListener('pointerdown',e=>{
            if (e.button!==0 || !e.isPrimary || tiro || gesto) return;
            sopprimiClick=false;
            const a=catena.getBoundingClientRect(), p=piano.getBoundingClientRect();
            tiro={id:e.pointerId,x:e.clientX,y:e.clientY,piano:p,
                cx:(a.left+a.width/2-p.left)/scala,cy:(a.top+a.height/2-p.top)/scala};
            tratto.setAttribute('x1',tiro.cx);
            tratto.setAttribute('y1',tiro.cy);
            catena.setPointerCapture(e.pointerId);
        });
        catena.addEventListener('pointermove',puntaSu);
        catena.addEventListener('pointerup',e=>{
            if (tiro?.id!==e.pointerId) return;
            puntaSu(e);
            if (!tiro.attivo) { tiro=null; return; }
            sopprimiClick=true;
            destinazione(tiro.vicino);
        });
        catena.addEventListener('contextmenu',e=>e.preventDefault());
        for (const evento of ['pointercancel','lostpointercapture']) {
            catena.addEventListener(evento,e=>{ if (tiro?.id===e.pointerId) interrompi(); });
        }
        const opt={capture:true,signal:eventi.signal};
        window.addEventListener('keydown',e=>{
            if (e.key!=='Escape' || !(inAttesa || tiro)) return;
            e.preventDefault();
            e.stopPropagation();
            sopprimiClick=!!tiro;
            interrompi();
            catena.focus({preventScroll:true});
        },opt);
        window.addEventListener('pointerdown',e=>{
            if (tiro && e.pointerId!==tiro.id) { sopprimiClick=true; interrompi(); }
            if (inAttesa && !tavola.contains(e.target)) interrompi();
        },opt);
        // Il passaggio di fuoco da un nodo all’altro non annulla il gesto.
        window.addEventListener('blur',interrompi,{signal:eventi.signal});
        document.addEventListener('visibilitychange',interrompi,opt);
        function posiziona(nodo,x,y) { nodo.style.left=x+'px'; nodo.style.top=y+'px'; }
        function lineeTra(n) {
            const occupati = n ? [] : dati.nodi.map(v=>({x:v.x,y:v.y,w,h}));
            let larghezza=dati.larghezza, altezza=dati.altezza;
            const legami = n ? dati.legami.filter(l=>l.source===n || l.target===n) :
                dati.legami.slice().sort((a,b)=>Number(a.isCross)-Number(b.isCross));
            const misure = legami.map(l=>{
                const [path,b,testa] = archi.get(l.id);
                return {l,path,b,testa,w:b.offsetWidth,h:b.offsetHeight};
            });
            for (const {l,path,b,testa,w,h} of misure) {
                const a = perId.get(l.source), z = perId.get(l.target);
                const c = spazio(a,z,{w,h},occupati);
                occupati.push(c);
                const {ax,ay,x,y,bx,by,punta,tinta,spessore} = freccia(a,z,c,l);
                path.setAttribute('stroke',tinta);
                path.setAttribute('stroke-width',spessore);
                testa.setAttribute('points',punta.join(' '));
                testa.setAttribute('fill',tinta);
                path.setAttribute('d','M '+ax+' '+ay+' Q '+x+' '+y+' '+bx+' '+by);
                posiziona(b,c.x,c.y);
                larghezza=Math.max(larghezza,c.x+w/2+12);
                altezza=Math.max(altezza,c.y+h/2+12);
            }
            if (!n) {
                // Usare la misura del piano anche per il contenitore. Arrotondare
                // per eccesso può aggiungere un pixel di scorrimento a mappa intera.
                foglio.style.width = larghezza*scala+'px';
                foglio.style.height = altezza*scala+'px';
                piano.style.width = larghezza+'px';
                piano.style.height = altezza+'px';
            }
        }
        function ridimensiona() {
            if (!dati || !tavola.clientWidth) return;
            const fit = Math.min(1,tavola.clientWidth/dati.larghezza,tavola.clientHeight/dati.altezza);
            // All'80% le etichette dei nodi restano sopra i 15 px.
            // Per le mappe più estese il resto si raggiunge scorrendo.
            scala = Math.max(.8,fit);
            piano.style.transform = 'scale('+scala+')';
            piano.style.setProperty('--il-tocco', Math.ceil(44/scala)+'px');
            lineeTra();
            mostraCatena();
        }
        const osserva = new ResizeObserver(ricentra);
        osserva.observe(tavola);
        function ricentra() {
            if (!dati || !tavola.clientWidth || gesto) return;
            ridimensiona();
            const n = perId.get(selezione) || perId.get(M.RADICE);
            tavola.scrollLeft = n.x*scala - tavola.clientWidth/2;
            tavola.scrollTop = n.y*scala - tavola.clientHeight/2;
        }
        function seleziona(id) {
            // Una parola nella colonna può appartenere a un livello nascosto.
            if (id && !perId.has(id) && limite !== Infinity) {
                limite = Infinity;
                disegna();
            }
            interrompi();
            selezione = id;
            mostraCatena();
            for (const [k,b] of bottoni) b.setAttribute('aria-pressed',String(id===k));
        }
        function trova(id) { bottoni.get(id)?.scrollIntoView({block:'nearest',inline:'center'}); }
        function avvia(e,n,b) {
            if (e.button !== 0 || !e.isPrimary || gesto || tiro || inAttesa) return;
            gesto = {id:e.pointerId, n, b, x:e.clientX, y:e.clientY, ox:n.x, oy:n.y, attivo:false};
            b.setPointerCapture(e.pointerId);
        }
        function muovi(e) {
            if (!gesto || e.pointerId !== gesto.id) return;
            const g = gesto;
            const dx=(e.clientX-g.x)/scala,dy=(e.clientY-g.y)/scala;
            if (!g.attivo && Math.hypot(dx,dy)<8) return;
            g.attivo = true;
            catena.hidden=true;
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
            lineeTra();
            mostraCatena();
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
            interrompi();
            gesto = null;
            const p = progetto(), prima = !dati;
            dati = M.vista(p,limite);
            aggiornaComandi(p);
            piano.classList.toggle('il-orizzontale',!!p.mappa.orizzontale);
            perId = new Map(dati.nodi.map(n => [n.id,n]));
            const conLegame = new Set(p.mappa.legami.flatMap(l=>[l.source,l.target]));
            bottoni.clear(); archi.clear();
            linee.replaceChildren();
            piano.replaceChildren(linee);
            for (const l of dati.legami) {
                const nome = l.isCross ? 'libero' : 'ramo';
                const path = svg('path',{class:'il-linea-'+nome,fill:'none'});
                const testa = svg('polygon',{});
                const b = bottone('', () => { interrompi(); modifica(l); });
                b.className = 'il-arco' + (l.isCross ? ' il-trasversale' : '');
                b.title = M.frase(p,l);
                b.setAttribute('aria-label',t('Collegamento ','Link ') + b.title);
                b.append(el('span','',l.rel || t('Scrivi legame','Add words')));
                if (l.explanation) b.append(icona('message-square-text'));
                linee.append(path,testa);
                piano.append(b);
                archi.set(l.id,[path,b,testa]);
            }
            for (const n of dati.nodi) {
                const b = bottone('', () => {
                    if (b.sopprimi) return;
                    if (inAttesa) destinazione(n);
                    else scegli(n.id===selezione ? undefined : n.id);
                });
                b.className = 'il-nodo il-nodo-' + n.tipo;
                b.style.width = w+'px'; b.style.height = h+'px';
                const colore = K.stile(p,n.area);
                b.style.setProperty('--evidenziatore',colore.hex);
                const titolo = el('strong','',n.label);
                const info = el('span','il-livello');
                const lv = n.id===M.RADICE ? t('Centro','Center') :
                    n.level===null && conLegame.has(n.id) ? t('Senza livello','No level') :
                    n.level===null ? (n.tipo==='area' ? t('Area','Area') : t('Libera','Unlinked')) :
                        t('Livello ','Level ') + n.level;
                if (n.level===null && (n.tipo==='area' || conLegame.has(n.id))) info.append(lv);
                if (n.desc) info.append(icona('notebook-text'));
                b.title = n.label;
                b.setAttribute('aria-label',[n.label, K.tema(p,n.area)?.nome !== n.label && K.tema(p,n.area)?.nome, lv].filter(Boolean).join(' · '));
                b.append(titolo);
                if (n.area) {
                    const simbolo = icona(colore.icona);
                    simbolo.classList.add('il-simbolo-nodo');
                    // Quando è l'unico segno lo si può nascondere senza lasciare una riga vuota.
                    if (info.hasChildNodes()) info.prepend(simbolo);
                    else b.append(simbolo);
                }
                if (info.hasChildNodes()) b.append(info);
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
            window.safeCreateIcons?.();
            if (prima) ricentra();
            else ridimensiona();
        }
        return {quadro, vista, disegna, seleziona, trova, nodo:id=>perId.get(id), interrompi,
            chiudi(){ interrompi(); eventi.abort(); osserva.disconnect(); }};
    }
    window.MappAIInquadraTavola = {crea, freccia, spazio};
})();
