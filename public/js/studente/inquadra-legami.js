/* L'allievo esprime il legame. La frase è la lettura dei tre campi,
   senza completamento automatico delle parole o della spiegazione. */
(function () {
    'use strict';
    const M = window.MappAIInquadraMappaCore;
    const K = window.MappAIInquadraParoleCore;
    function crea({elementi, campi, aree, progetto, cambia, seleziona, stile}) {
        const {t,el,bottone,scelta,icona} = elementi;
        const problemi = {
            CICLO:t('Un ramo non può tornare su un suo genitore. Puoi usare un legame trasversale.',
                'A branch cannot point back to a parent. You can create a cross-link.'),
            RADICE:t('Il centro non può essere figlio di un altro nodo.', 'The center cannot be a child node.'),
            DOPPIO:t('Questo collegamento esiste già. Tocca la linea per modificarlo.',
                'This link already exists. Tap its label to edit it.'),
            GENITORE:t('Questo nodo ha già un genitore.', 'This node already has a parent.')
        };
        async function descrivi(id) {
            const p = progetto(), n = M.trova(p,id);
            const f = campi.modulo();
            const titolo = f.campo(n.tipo === 'centro' ? t('Concetto centrale','Central concept') :
                n.tipo === 'area' ? t('Nome dell’area','Area name') : t('Parola chiave','Keyword'), n.label,
                {limite:n.tipo === 'area' ? 48 : 120});
            const desc = f.campo(t('Descrizione','Description'),p.mappa.descrizioni[id],{lungo:true,limite:8000});
            function valido() {
                const nome = titolo.value.normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
                const doppio = n.tipo === 'area' && p.aree.some(a => a.id !== id && a.nome.toLowerCase() === nome);
                titolo.setCustomValidity(doppio ? t('Nome già usato','Name already in use') : '');
                return nome && !doppio;
            }
            const ok = await f.apri(t('Descrivi il concetto','Describe the concept'),'notebook-pen',
                t('Conferma','Confirm'),valido);
            if (!ok) return;
            let q = M.descrivi(p,id,desc.value);
            if (n.tipo === 'centro') q = M.centro(q,titolo.value);
            else if (n.tipo === 'area') q = K.area(q,{...K.tema(q,id),nome:titolo.value});
            else q = K.modifica(q,id,{titolo:titolo.value});
            cambia(q,id);
        }
        function menuNodi(p,nodi,attivo,scegli) {
            const nome = t('Altro concetto','Other concept');
            const campo = el('div','il-opzione il-scelta-nodo');
            const trigger = bottone('',null,'il-nodo-scelto');
            trigger.setAttribute('aria-label',nome);
            const menu = el('div','il-menu-aree il-menu-nodi');
            const bottoni = [];
            const modo = stile();
            const omonimi = new Map();
            for (const n of nodi) {
                if (!omonimi.has(n.label)) omonimi.set(n.label,[]);
                omonimi.get(n.label).push(n.id);
            }
            function presenta(b,n) {
                const uguali = omonimi.get(n.label);
                const etichetta = uguali.length===1 ? n.label : n.label + ' · ' + (uguali.indexOf(n.id)+1);
                const s = n.tipo==='centro' ? {hex:'#4f46e5',icona:'target'} : K.stile(p,n.area);
                const segno = el('span','il-segno-nodo');
                segno.setAttribute('aria-hidden','true');
                if (modo !== 'simboli') segno.style.backgroundColor = s.hex;
                if (modo !== 'colore') segno.append(icona(s.icona));
                if (n.tipo==='centro' && modo !== 'simboli') segno.classList.add('il-segno-centro');
                b.replaceChildren(segno,el('span','il-titolo-nodo',etichetta));
                if (b === trigger) {
                    b.append(icona('chevron-down'));
                    b.setAttribute('aria-description',etichetta);
                }
            }
            function gruppo(titolo,candidati) {
                if (!candidati.length) return;
                const sezione = el('div','il-gruppo-nodi');
                sezione.setAttribute('role','group');
                sezione.setAttribute('aria-label',titolo);
                const testa = el('div','il-titolo-gruppo',titolo);
                testa.setAttribute('aria-hidden','true');
                sezione.append(testa);
                for (const n of candidati) {
                    const b = bottone('', () => {
                        chiudi();
                        for (const voce of bottoni) voce.setAttribute('aria-checked',String(voce===b));
                        presenta(trigger,n);
                        window.safeCreateIcons?.();
                        scegli(n.id);
                    },'il-area-opzione');
                    b.setAttribute('role','menuitemradio');
                    b.setAttribute('aria-checked',String(n.id===attivo));
                    b.tabIndex = -1;
                    presenta(b,n);
                    sezione.append(b);
                    bottoni.push(b);
                }
                menu.append(sezione);
            }
            gruppo(t('Centro','Center'),nodi.filter(n=>n.tipo==='centro'));
            gruppo(t('Aree tematiche · L1','Thematic areas · L1'),nodi.filter(n=>n.tipo==='area'));
            // Lo stesso ordine della colonna. Un legame trasversale o lo
            // spostamento di un ramo non cambia l’area della parola.
            for (const a of [...p.aree,{id:'',nome:aree.senza}]) {
                const parole = nodi.filter(n=>n.tipo==='parola' && n.area===a.id);
                gruppo(a.nome,parole.sort((x,y)=>x.label.localeCompare(y.label)));
            }
            presenta(trigger,nodi.find(n=>n.id===attivo));
            const chiudi = aree.bolla({nome,trigger,menu,bottoni,destra:true});
            campo.append(el('span','',nome),trigger,menu);
            return campo;
        }
        function eliminazione(p,id,esistente,f) {
            const legami = esistente ? [esistente] : p.mappa.legami.filter(l=>l.source===id || l.target===id);
            if (!legami.length) return;
            const titolo = t('Elimina collegamento','Delete link');
            const gruppo = el('div','il-legami-nodo');
            if (!esistente) gruppo.append(el('strong','',t('Collegamenti del nodo','Concept links')));
            for (const l of legami) {
                const frase = M.frase(p,l);
                const elimina = bottone(titolo, async () => {
                    f.sospendi();
                    const corpo = el('div','il-assistente');
                    corpo.append(el('strong','',frase),
                        el('p','',t('I due nodi resteranno nella mappa.','Both concepts will stay on the map.')));
                    if (l.explanation) corpo.append(el('p','',t('Verrà eliminata anche la spiegazione.', 'The explanation will also be deleted.')),
                        el('p','',l.explanation));
                    const r = await aree.finestra(t('Eliminare il collegamento?','Delete this link?'),'unlink',corpo,{
                        conferma:t('Elimina','Delete'),distruttiva:true
                    });
                    if (r?.azione!=='ok' || progetto()!==p || !f.corpo.isConnected) return;
                    f.corpo.closest('.mm-box').querySelector('.mm-close').click();
                    cambia(M.stacca(p,l.id),id);
                },'il-elimina-legame');
                elimina.prepend(icona('unlink'));
                if (esistente) gruppo.append(elimina);
                else {
                    const riga = el('div','il-legame-nodo');
                    const da=M.trova(p,l.source).label, a=M.trova(p,l.target).label;
                    elimina.setAttribute('aria-label',titolo+' '+frase);
                    elimina.title = titolo;
                    elimina.replaceChildren(icona('unlink'));
                    riga.append(el('span','',[da,l.rel,'→',a].filter(Boolean).join(' ')),elimina);
                    gruppo.append(riga);
                }
            }
            f.corpo.append(gruppo);
        }
        async function collega(id, vicino, esistente, dallaCatena=false) {
            const p = progetto();
            const nodi = M.vista(p).nodi.filter(n => n.id !== id);
            if (!nodi.length) return;
            const f = campi.modulo();
            let altro = vicino || nodi[0].id;
            let tipo = esistente?.isCross ? 'libero' : esistente || dallaCatena || id === M.RADICE ? 'figlio' : 'padre';
            let invertito = false, sceltaTipo;
            const titolo = M.trova(p,id).label;
            const riga = el('div','il-scelta-legame');
            const tipi = [
                ['padre',t('È un ramo di','Branch of')],
                ['figlio',t('Ha come ramo','Has branch')],
                ['libero',t('Legame trasversale','Cross-link')]
            ];
            riga.append(el('strong','',titolo));
            if (!esistente) {
                sceltaTipo = scelta(t('Tipo di collegamento','Link type'),tipi.filter(([k]) => id !== M.RADICE || k !== 'padre'),tipo,
                    v => {tipo = v; invertito = false; aggiorna();});
                riga.append(sceltaTipo);
                riga.append(menuNodi(p,nodi,altro,v=>{altro=v; aggiorna();}));
            } else riga.append(el('span','',' → ' + M.trova(p,altro).label));
            f.corpo.append(riga);
            eliminazione(p,id,esistente,f);
            const parole = f.campo(t('Parole del collegamento','Linking words'),esistente?.rel,{limite:160});
            const frase = el('div','il-frase');
            const testo = el('span');
            const ascolta = bottone('', () => f.ascolta(M.frase(p,dati()),ascolta));
            ascolta.setAttribute('aria-label',t('Ascolta la frase','Listen to sentence'));
            ascolta.append(icona('volume-2'));
            const inverti = bottone('',()=>{
                if (esistente || tipo==='libero') {
                    invertito = !invertito;
                    aggiorna();
                } else {
                    const s = sceltaTipo.querySelector('select');
                    s.value = tipo==='padre' ? 'figlio' : 'padre';
                    s.dispatchEvent(new Event('change',{bubbles:true}));
                }
            });
            inverti.title=t('Inverti direzione','Reverse direction');
            inverti.setAttribute('aria-label',inverti.title);
            inverti.append(icona('arrow-left-right'));
            testo.setAttribute('aria-live','polite');
            frase.append(testo,inverti,ascolta);
            f.corpo.append(frase);
            const spiega = f.campo(t('Spiegazione del legame','Link explanation'),esistente?.explanation,{lungo:true,limite:8000});
            const avviso = el('p','il-esito');
            avviso.setAttribute('role','status');
            let confermaCambio = false;
            const conferma = elementi.opzione(t('Confermo il cambio di genitore','Confirm change of parent'),false, v=>{
                confermaCambio = v;
                f.controlla();
            });
            f.corpo.append(avviso,conferma);
            function dati() {
                const indietro = (tipo === 'padre') !== invertito;
                return {id:invertito ? undefined : esistente?.id, source:indietro ? altro : id,
                    target:indietro ? id : altro, isCross:tipo === 'libero',
                    rel:parole.value, explanation:spiega.value, sostituisci:confermaCambio};
            }
            // Per l'inversione di un legame salvato si valuta l'intera
            // sostituzione su una copia. Un solo aggiornamento alla conferma.
            function base() { return esistente && invertito ? M.stacca(p,esistente.id) : p; }
            function valido() {
                const l = dati();
                inverti.disabled = !l.isCross && l.source===M.RADICE;
                inverti.title = inverti.disabled ? problemi.RADICE : inverti.getAttribute('aria-label');
                if (esistente) {
                    riga.firstChild.textContent=M.trova(p,l.source).label;
                    riga.lastChild.textContent=' → '+M.trova(p,l.target).label;
                }
                const prima = !l.isCross && base().mappa.legami.find(v => !v.isCross && v.id !== l.id && v.target === l.target && v.source !== l.source);
                conferma.hidden = !prima;
                testo.textContent = [M.trova(p,l.source).label, l.rel.trim() || '…', M.trova(p,l.target).label].join(' ');
                ascolta.disabled = !l.rel.trim();
                try {
                    M.collega(base(),{...l,sostituisci:true});
                    avviso.textContent = prima ? t('Sostituirai il legame e la sua spiegazione. ','This replaces the link and its explanation. ') +
                        '«' + M.frase(p,prima) + '»' : '';
                    return !prima || confermaCambio;
                } catch (e) {
                    avviso.textContent = problemi[e.code] || t('Controlla i due concetti.', 'Check the concepts.');
                    return false;
                }
            }
            function aggiorna() {
                confermaCambio = false;
                conferma.querySelector('input').checked = false;
                f.controlla();
            }
            const ok = await f.apri(esistente ? t('Il legame','Link') : t('Collega i concetti','Link concepts'),'link-2',
                esistente ? t('Aggiorna legame','Update link') : t('Collega','Link'), valido);
            if (ok && progetto()===p) cambia(M.collega(base(),dati()),id);
        }
        function modifica(l) { return collega(l.source,l.target,l); }
        async function rivedi() {
            const p = progetto(), v = M.rivedi(p);
            const corpo = el('div','il-rivedi');
            let vai;
            function gruppo(nome, lista, nodo) {
                if (!lista.length) return;
                corpo.append(el('h3','',nome));
                for (const id of lista) {
                    const l = !nodo && p.mappa.legami.find(v=>v.id===id);
                    const b = bottone(nodo ? M.trova(p,id).label : [M.trova(p,l.source).label,
                        l.rel || '…',M.trova(p,l.target).label].join(' '), () => {
                        vai = nodo ? () => seleziona(id) : () => modifica(l);
                        corpo.closest('.mm-box').querySelector('.mm-close').click();
                    });
                    corpo.append(b);
                }
            }
            gruppo(t('Quali parole vuoi collegare?','Which keywords would you like to connect?'),v.libere,true);
            gruppo(t('Quali parole completano la frase?','What words complete the sentence?'),v.senzaParole);
            gruppo(t('Come spiegheresti questo legame?','How would you explain this link?'),
                v.senzaSpiegazione.filter(id=>!v.senzaParole.includes(id)));
            if (!corpo.children.length) corpo.append(el('p','',t('Ogni parola ha un legame e ogni legame ha una spiegazione.',
                'Each keyword has a link and each link has an explanation.')));
            gruppo(t('Legami spiegati','Explained links'),p.mappa.legami.filter(l=>l.rel && l.explanation).map(l=>l.id));
            await aree.finestra(t('Rivedi la mappa','Review map'),'list-checks',corpo);
            vai?.();
        }
        return { descrivi, collega, modifica, rivedi };
    }
    window.MappAIInquadraLegami = {crea};
})();
