/* Legenda condivisa fra evidenziatori, raccolta e assistente della mappa. */
(function () {
    'use strict';
    const K = window.MappAIInquadraParoleCore;
    function crea({ elementi, progetto, aggiorna }) {
        const { t, el, bottone, icona } = elementi;
        const nomi = {
            verde:t('Verde','Green'), giallo:t('Giallo','Yellow'), azzurro:t('Azzurro','Blue'), rosa:t('Rosa','Pink'),
            lilla:t('Lilla','Lilac'), arancio:t('Arancio','Orange'), acqua:t('Acqua','Aqua'), lime:t('Lime','Lime')
        };
        const senza = t('Da sistemare','Unsorted');
        function finestra(titolo, simbolo, corpo, { conferma, annulla, taglia = 'm', pronta, distruttiva } = {}) {
            const eventi = new AbortController();
            window.addEventListener('keydown', e => {
                if (e.key !== 'Escape') return;
                const menu = corpo.querySelector('.il-menu-aree:popover-open');
                if (!menu) return;
                e.preventDefault();
                e.stopPropagation();
                menu.hidePopover();
                menu.previousElementSibling.focus({preventScroll:true});
            }, {capture:true, signal:eventi.signal});
            return window.MappAIModal.open({
                titolo, icona:simbolo, taglia, invio:false, veloChiude:false,
                sezioni:[{id:'progetto',testo:titolo}],
                azioni:conferma ? [
                    {id:'annulla',etichetta:annulla || t('Annulla','Cancel')},
                    {id:'ok',etichetta:conferma,ruolo:distruttiva ? 'distruttivo' : 'primario'}
                ] : [],
                suApertura(box) {
                    box.classList.add('il-finestra');
                    corpo.classList.add('il-box');
                    box.querySelector('.mm-body').replaceChildren(corpo);
                    window.safeCreateIcons?.();
                    pronta?.(box);
                }
            }).finally(()=>eventi.abort());
        }
        function chip(id, azione) {
            const p = progetto(), stile = K.stile(p,id);
            const nome = K.tema(p,id)?.nome || senza;
            const b = azione ? bottone(nome, azione, 'il-chip') : el('span','il-chip',nome);
            b.style.setProperty('--evidenziatore',stile.hex);
            b.prepend(icona(stile.icona));
            return b;
        }
        function oggetto(nome, valore = '') {
            const campo = el('input','il-campo');
            campo.value = valore;
            campo.type = 'text';
            campo.setAttribute('aria-label',nome);
            campo.autocomplete = 'off';
            campo.placeholder = nome;
            campo.maxLength = 120;
            return campo;
        }
        function opzioniArea() {
            return [['',senza], ...progetto().aree.map(a => [a.id,a.nome])];
        }
        // Una sola bolla nel livello superiore del dialogo. La tastiera può
        // chiudersi dopo il tocco e cambiare ancora lo spazio utilizzabile.
        function bolla({nome,trigger,menu,bottoni,colonne=1,destra=false}) {
            menu.setAttribute('popover','auto');
            menu.setAttribute('role','menu');
            menu.setAttribute('aria-label',nome);
            // Il secondo tocco sullo stesso pulsante appartiene alla bolla.
            // Senza il legame nativo il browser la chiude già al pointerup.
            trigger.popoverTargetElement = menu;
            trigger.setAttribute('aria-haspopup','menu');
            trigger.setAttribute('aria-expanded','false');
            function chiudi() {
                if (!menu.matches(':popover-open')) return;
                menu.hidePopover();
                trigger.focus({preventScroll:true});
            }
            let eventi;
            menu.addEventListener('beforetoggle', e => {
                trigger.setAttribute('aria-expanded',String(e.newState === 'open'));
                if (e.newState === 'closed') eventi?.abort();
            });
            function posiziona() {
                if (!menu.matches(':popover-open')) return;
                const a = trigger.getBoundingClientRect(), v = window.visualViewport;
                const x = v?.offsetLeft || 0, y = v?.offsetTop || 0;
                const dx = x+(v?.width || innerWidth)-8, fondo = y+(v?.height || innerHeight)-8;
                const sopra = a.top-y-14, sotto = fondo-a.bottom-6;
                const altezza = Math.max(64, Math.min(480, Math.max(sopra,sotto)));
                menu.style.maxHeight = altezza + 'px';
                const m = menu.getBoundingClientRect();
                const sx = destra ? a.right-m.width : a.left;
                const alto = sotto < m.height && sopra > sotto ? a.top-6-m.height : a.bottom+6;
                menu.style.left = Math.max(x+8, Math.min(sx,dx-m.width)) + 'px';
                menu.style.top = Math.max(y+8, Math.min(alto,fondo-m.height)) + 'px';
            }
            function apri(estremo) {
                if (!menu.matches(':popover-open')) {
                    menu.showPopover();
                    eventi = new AbortController();
                    const opt = {signal:eventi.signal};
                    window.addEventListener('resize',posiziona,opt);
                    window.visualViewport?.addEventListener('resize',posiziona,opt);
                    window.visualViewport?.addEventListener('scroll',posiziona,opt);
                    trigger.closest('.mm-body')?.addEventListener('scroll',posiziona,opt);
                    trigger.closest('.mm-box')?.addEventListener('animationend',posiziona,opt);
                }
                posiziona();
                const iniziale = estremo === 'ultimo' ? bottoni.at(-1) : estremo === 'primo' ? bottoni[0] :
                    bottoni.find(b => b.getAttribute('aria-checked') === 'true');
                const scelto = iniziale || bottoni[0];
                scelto.focus({preventScroll:true});
                scelto.scrollIntoView({block:'nearest'});
                requestAnimationFrame(posiziona);
            }
            trigger.addEventListener('click', e => {
                e.preventDefault();
                if (menu.matches(':popover-open')) chiudi();
                else apri();
            });
            trigger.addEventListener('keydown', e => {
                if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
                e.preventDefault();
                apri(e.key === 'ArrowUp' ? 'ultimo' : 'primo');
            });
            menu.addEventListener('keydown', e => {
                if (e.key === 'Tab') { chiudi(); return; }
                const i = bottoni.indexOf(document.activeElement);
                const passo = colonne === bottoni.length ? 1 : colonne;
                const sposta = {ArrowDown:passo, ArrowUp:-passo, ArrowRight:1, ArrowLeft:-1};
                let b;
                if (e.key === 'Home') b = bottoni[0];
                else if (e.key === 'End') b = bottoni.at(-1);
                else if (Object.hasOwn(sposta,e.key)) {
                    const n = bottoni.length;
                    b = bottoni[(i + sposta[e.key] + n) % n];
                }
                if (b) { e.preventDefault(); b.focus(); }
            });
            return chiudi;
        }
        function menuArea({nome, valore, tutte, soloSimboli = false, seleziona}) {
            const p = progetto();
            const scelte = tutte ? [[null,tutte], ...opzioniArea()] : opzioniArea();
            const contenitore = el('div','il-menu-area');
            const menu = el('div','il-menu-aree' + (soloSimboli ? ' il-menu-simboli' : ''));
            const colonne = soloSimboli ? Math.min(scelte.length,3) : 1;
            if (soloSimboli) menu.style.setProperty('--colonne',colonne);
            function presenta(b, id, etichetta) {
                if (id !== null) {
                    const stile = K.stile(p,id);
                    b.classList.add('il-chip');
                    b.style.setProperty('--evidenziatore',stile.hex);
                    b.append(icona(stile.icona));
                }
                if (!soloSimboli) b.append(el('span','',etichetta));
            }
            const corrente = scelte.find(([id]) => id === valore) || scelte[0];
            const trigger = bottone('',null,'il-scelta-area');
            presenta(trigger,...corrente);
            trigger.append(icona('chevron-down'));
            if (soloSimboli) trigger.setAttribute('aria-label',nome + ': ' + corrente[1]);
            else trigger.setAttribute('aria-description',nome);
            const bottoni = scelte.map(([id,etichetta]) => {
                const scelta = bottone('', () => {
                    chiudi();
                    seleziona(id);
                }, 'il-area-opzione');
                presenta(scelta,id,etichetta);
                scelta.setAttribute('aria-label',etichetta);
                scelta.setAttribute('role','menuitemradio');
                scelta.setAttribute('aria-checked',String(id === corrente[0]));
                scelta.tabIndex = -1;
                return scelta;
            });
            const chiudi = bolla({nome,trigger,menu,bottoni,colonne,destra:soloSimboli});
            menu.append(...bottoni);
            contenitore.append(trigger,menu);
            return {contenitore, trigger};
        }
        function libera() {
            return K.colori.some(c => !progetto().aree.some(a => a.colore === c.id));
        }
        async function area(prima) {
            if (!prima && !libera()) return;
            const corpo = el('div','il-definisci');
            const titolo = t('Nome dell’area','Area name');
            const nome = oggetto(titolo, prima?.nome);
            nome.maxLength = 48;
            const etichetta = el('label','',titolo);
            etichetta.append(nome);
            const tinte = el('fieldset','il-colori');
            tinte.append(el('legend','',t('Colore e simbolo','Color and symbol')));
            const nota = el('p','il-esito');
            nota.setAttribute('role','status');
            let scelto = prima?.colore, conferma;
            function valida() {
                const duplicato = progetto().aree.some(a => a.id !== prima?.id &&
                    a.nome.toLowerCase() === nome.value.trim().normalize('NFC').replace(/\s+/g,' ').toLowerCase());
                nota.textContent = duplicato ? t('Questo nome è già in uso.', 'This name is already in use.') : '';
                conferma.disabled = duplicato || !nome.value.trim() || !scelto;
            }
            for (const c of K.colori) {
                if (progetto().aree.some(a => a.id !== prima?.id && a.colore === c.id)) continue;
                if (!scelto) scelto = c.id;
                const r = el('label','il-tinta');
                const input = el('input');
                input.type = 'radio';
                input.name = 'il-colore';
                input.checked = scelto === c.id;
                input.addEventListener('change', () => { scelto = c.id; valida(); });
                r.style.setProperty('--evidenziatore',c.hex);
                r.append(input, icona(c.icona), el('span','',nomi[c.id]));
                tinte.append(r);
            }
            nome.addEventListener('input',valida);
            corpo.append(etichetta,tinte,nota);
            const esito = await finestra(prima ? t('Modifica area','Edit area') : t('Nuova area','New area'), 'palette', corpo, {
                conferma:prima ? t('Aggiorna area','Update area') : t('Crea area','Create area'),
                pronta(box) {
                    conferma = box.querySelector('[data-azione=ok]');
                    valida();
                    nome.focus();
                }
            });
            if (esito?.azione !== 'ok' || conferma.disabled) return;
            const p = K.area(progetto(),{id:prima?.id, nome:nome.value, colore:scelto});
            aggiorna(p);
            return prima?.id || p.aree.at(-1).id;
        }
        return { chip, area, libera, opzioniArea, menuArea, bolla, finestra, oggetto, senza };
    }
    window.MappAIInquadraAree = { crea };
})();
