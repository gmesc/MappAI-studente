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
            });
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
        return { chip, area, libera, opzioniArea, finestra, oggetto, senza };
    }
    window.MappAIInquadraAree = { crea };
})();
