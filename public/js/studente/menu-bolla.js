/* Le finestre condivise leggono e scrivono i propri select. In Studente
   la scelta visibile è sempre una bolla, anche nei modali creati in seguito. */
(() => {
    'use strict';
    const campi = new WeakMap(), tasti = new WeakMap();
    let seriale = 0;
    let aperta;
    function monta(s) {
        if (campi.has(s) || s.multiple || s.size > 1 || !s.isConnected) return;
        const b = document.createElement('button'), lista = document.createElement('span');
        b.type = 'button';
        b.className = 'sb-scelta';
        b.setAttribute('role','combobox');
        b.setAttribute('aria-expanded','false');
        const nome = s.getAttribute('aria-label') || s.labels?.[0]?.querySelector('span')?.textContent ||
            s.labels?.[0]?.textContent || s.title || s.name || s.id;
        b.setAttribute('aria-label',nome.trim());
        lista.id = 'sb-opzioni-' + ++seriale;
        lista.className = 'sb-opzioni';
        lista.setAttribute('role','listbox');
        lista.setAttribute('aria-label',nome.trim());
        lista.popover = 'auto';
        b.popoverTargetElement = lista;
        b.setAttribute('aria-controls',lista.id);
        let indice, eventi, ricerca = '', ultimo = 0;
        function posiziona() {
            if (!lista.matches(':popover-open')) return;
            const v = window.visualViewport, a = b.getBoundingClientRect();
            const x = (v?.offsetLeft || 0)+8, y = (v?.offsetTop || 0)+8;
            const w = (v?.width || innerWidth)-16, h = (v?.height || innerHeight)-16;
            const sopra = a.top-y-6, sotto = y+h-a.bottom-6;
            lista.style.maxHeight = Math.min(480,h,Math.max(48,sotto,sopra))+'px';
            lista.style.maxWidth = Math.min(w,Math.max(380,a.width))+'px';
            lista.style.minWidth = Math.min(w,a.width)+'px';
            const r = lista.getBoundingClientRect();
            const top = sotto<r.height && sopra>sotto ? a.top-6-r.height : a.bottom+6;
            lista.style.left = Math.max(x,Math.min(a.left,x+w-r.width))+'px';
            lista.style.top = Math.max(y,Math.min(top,y+h-r.height))+'px';
        }
        function chiudi() {
            if (lista.matches(':popover-open')) lista.hidePopover();
        }
        function disponibili() {
            return Array.from(s.options).filter(o=>!o.matches(':disabled') && !o.hidden && !o.parentElement.hidden);
        }
        function evidenzia(i) {
            const r = lista.children[i];
            if (!r) return;
            lista.children[indice]?.classList.remove('sb-attiva');
            indice = i;
            r.classList.add('sb-attiva');
            b.setAttribute('aria-activedescendant',r.id);
            if (r.offsetTop < lista.scrollTop+6) lista.scrollTop = r.offsetTop-6;
            else if (r.offsetTop+r.offsetHeight > lista.scrollTop+lista.clientHeight-6)
                lista.scrollTop = r.offsetTop+r.offsetHeight-lista.clientHeight+6;
        }
        function scegli(i) {
            const o = s.options[i];
            if (!o || o.matches(':disabled') || s.disabled) return;
            chiudi();
            b.focus({preventScroll:true});
            if (i === s.selectedIndex) return;
            s.selectedIndex = i;
            s.dispatchEvent(new Event('input',{bubbles:true}));
            s.dispatchEvent(new Event('change',{bubbles:true}));
        }
        function aggiorna() {
            b.disabled = s.disabled || !disponibili().length;
            b.hidden = s.hidden;
            b.value = s.value;
            b.textContent = s.selectedOptions[0]?.label || '—';
            if (b.disabled || b.hidden) chiudi();
            if (lista.matches(':popover-open')) riempi();
        }
        function riempi() {
            lista.replaceChildren(...Array.from(s.options,o=>{
                const r = document.createElement('span');
                r.setAttribute('role','option');
                r.setAttribute('aria-selected',String(o.selected));
                r.setAttribute('aria-disabled',String(o.matches(':disabled')));
                r.hidden = o.hidden || (o.parentElement !== s && o.parentElement.hidden);
                r.id = lista.id+'-'+o.index;
                r.dataset.valore = o.value;
                r.textContent = o.label;
                return r;
            }));
            posiziona();
            const opzioni = disponibili();
            evidenzia((opzioni.find(o=>o.selected)||opzioni[0])?.index);
        }
        function apri() {
            if (b.disabled || !b.isConnected) return;
            if (lista.matches(':popover-open')) return;
            b.focus({preventScroll:true});
            lista.showPopover();
            aperta = {b,chiudi};
            eventi = new AbortController();
            const opt = {signal:eventi.signal};
            window.addEventListener('resize',posiziona,opt);
            window.visualViewport?.addEventListener('resize',posiziona,opt);
            window.visualViewport?.addEventListener('scroll',posiziona,opt);
            window.addEventListener('scroll',posiziona,{...opt,capture:true});
            b.closest('.mm-box')?.addEventListener('animationend',posiziona,opt);
            b.setAttribute('aria-expanded','true');
            riempi();
            requestAnimationFrame(posiziona);
        }
        lista.addEventListener('beforetoggle',e=>{
            if (e.newState !== 'closed') return;
            eventi?.abort();
            if (aperta?.b === b) aperta = null;
            b.setAttribute('aria-expanded','false');
            b.removeAttribute('aria-activedescendant');
        });
        lista.addEventListener('click',e=>{
            e.preventDefault();
            const r = e.target.closest('[role=option]');
            if (r) scegli(Array.prototype.indexOf.call(lista.children,r));
        });
        lista.addEventListener('mousedown',e=>e.preventDefault());
        function alterna(e) {
            e.preventDefault();
            if (lista.matches(':popover-open')) chiudi();
            else apri();
        }
        b.addEventListener('click',alterna);
        s.addEventListener('click',alterna);
        s.addEventListener('change',aggiorna);
        s.addEventListener('input',aggiorna);
        function tasto(e) {
            const k = e.key, aperto = lista.matches(':popover-open');
            if (k === 'Tab') { chiudi(); return; }
            if (e.ctrlKey || e.metaKey || e.isComposing) return;
            const azioni = ['Enter',' ','ArrowDown','ArrowUp','Home','End'];
            if (!azioni.includes(k) && k.length !== 1) return;
            e.preventDefault();
            e.stopPropagation();
            if (k==='Enter' || k===' ') return aperto ? scegli(indice) : apri();
            const v = disponibili();
            if (k.length===1) {
                const ora = performance.now();
                ricerca = (ora-ultimo < 750 ? ricerca : '')+k.toLocaleLowerCase();
                ultimo = ora;
                const trovato = v.find(o=>o.label.toLocaleLowerCase().startsWith(ricerca));
                if (trovato) aperto ? evidenzia(trovato.index) : scegli(trovato.index);
                return;
            }
            apri();
            const n = v.findIndex(o=>o.index===indice);
            const i = k==='Home' ? 0 : k==='End' ? v.length-1 :
                Math.max(0,Math.min(v.length-1,n+(k==='ArrowDown'?1:-1)));
            if (v[i]) evidenzia(v[i].index);
        }
        s.classList.add('sb-dato');
        s.after(b,lista);
        campi.set(s,{aggiorna});
        tasti.set(b,tasto);
        aggiorna();
    }
    window.addEventListener('keydown',e=>{
        if (!aperta || e.key!=='Escape') return tasti.get(e.target)?.(e);
        e.preventDefault();
        e.stopPropagation();
        const {b,chiudi} = aperta;
        chiudi();
        b.focus({preventScroll:true});
    },true);
    function cerca(n) {
        if (n.nodeType!==1) return;
        if (n.tagName==='SELECT') monta(n);
        else if (n.childElementCount) n.querySelectorAll('select').forEach(monta);
    }
    const osservatore = new MutationObserver(records=>{
        const cambiati = new Set();
        for (const r of records) {
            if (r.type==='childList') r.addedNodes.forEach(cerca);
            const s = r.target.parentElement && r.target.closest('select');
            if (s && campi.has(s)) cambiati.add(s);
        }
        cambiati.forEach(s=>campi.get(s).aggiorna());
    });
    cerca(document.body);
    osservatore.observe(document.body,{childList:true,subtree:true,attributes:true,
        attributeFilter:['disabled','hidden','selected','label','value']});
})();
