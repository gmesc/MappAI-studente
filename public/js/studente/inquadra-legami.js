/* L'allievo esprime il legame. La frase è la lettura dei tre campi,
   senza completamento automatico delle parole o della spiegazione. */
(function () {
    'use strict';
    const M = window.MappAIInquadraMappaCore;
    const K = window.MappAIInquadraParoleCore;
    function crea({elementi, campi, aree, progetto, cambia, seleziona}) {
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
        async function scollega(l) {
            const p = progetto();
            const frase = M.frase(p,l);
            const nome = M.trova(p,l.target).label;
            const corpo = el('div');
            const campo = aree.oggetto(t('Scrivi il nome del secondo nodo','Type the second concept name'));
            corpo.append(el('p','',frase),el('p','',t('Per staccare il legame scrivi «','To unlink, type “') + nome + t('».','”.')),campo);
            const r = await aree.finestra(t('Stacca il legame','Remove link'),'unlink',corpo,{
                conferma:t('Stacca','Remove'),pronta(box) {
                    const ok = box.querySelector('[data-azione=ok]');
                    ok.disabled = true;
                    campo.addEventListener('input',()=>{ ok.disabled = campo.value !== nome; });
                    campo.focus();
                }
            });
            if (r?.azione === 'ok' && campo.value === nome) cambia(M.stacca(p,l.id),l.target);
        }
        async function collega(id, vicino, esistente) {
            const p = progetto();
            const nodi = M.vista(p).nodi.filter(n => n.id !== id);
            if (!nodi.length) return;
            const f = campi.modulo();
            let altro = vicino || nodi[0].id;
            let tipo = esistente?.isCross ? 'libero' : esistente || id === M.RADICE ? 'figlio' : 'padre';
            const titolo = M.trova(p,id).label;
            const riga = el('div','il-scelta-legame');
            const tipi = [
                ['padre',t('È un ramo di','Branch of')],
                ['figlio',t('Ha come ramo','Has branch')],
                ['libero',t('Legame trasversale','Cross-link')]
            ];
            riga.append(el('strong','',titolo));
            if (!esistente) {
                riga.append(scelta(t('Tipo di collegamento','Link type'),tipi.filter(([k]) => id !== M.RADICE || k !== 'padre'),tipo,
                    v => {tipo = v; aggiorna();}));
                const voci = nodi.map(n => {
                    const omonimi = nodi.filter(k => k.label === n.label);
                    const et = omonimi.length > 1 ? n.label + ' · ' + (omonimi.indexOf(n)+1) : n.label;
                    return [n.id,et];
                });
                riga.append(scelta(t('Altro concetto','Other concept'),voci,altro,v=>{altro = v; aggiorna();}));
            } else riga.append(el('span','',' → ' + M.trova(p,altro).label));
            f.corpo.append(riga);
            const parole = f.campo(t('Parole del collegamento','Linking words'),esistente?.rel,{limite:160});
            const frase = el('div','il-frase');
            const testo = el('span');
            const ascolta = bottone('', () => f.ascolta(M.frase(p,dati()),ascolta));
            ascolta.setAttribute('aria-label',t('Ascolta la frase','Listen to sentence'));
            ascolta.append(icona('volume-2'));
            frase.append(testo,ascolta);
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
            let stacca = false;
            if (esistente) f.corpo.append(bottone(t('Stacca il legame','Remove link'), () => {
                stacca = true;
                f.corpo.closest('.mm-box').querySelector('.mm-close').click();
            }));
            function dati() {
                return {id:esistente?.id, source:tipo === 'padre' ? altro : id,
                    target:tipo === 'padre' ? id : altro, isCross:tipo === 'libero',
                    rel:parole.value, explanation:spiega.value, sostituisci:confermaCambio};
            }
            function valido() {
                const l = dati();
                const prima = !l.isCross && p.mappa.legami.find(v => !v.isCross && v.id !== l.id && v.target === l.target && v.source !== l.source);
                conferma.hidden = !prima;
                testo.textContent = [M.trova(p,l.source).label, l.rel.trim() || '…', M.trova(p,l.target).label].join(' ');
                ascolta.disabled = !l.rel.trim();
                try {
                    M.collega(p,{...l,sostituisci:true});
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
            if (stacca) return scollega(esistente);
            if (ok) cambia(M.collega(p,dati()),id);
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
