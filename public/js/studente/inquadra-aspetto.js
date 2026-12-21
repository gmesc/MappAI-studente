/* Il righello segue la riga VISIBILE anche quando il testo va a capo in
   un punto diverso dalla foto. Le preferenze non contengono dati del foglio. */
(function () {
    'use strict';
    const CHIAVE = 'mappai_lettura_aspetto';
    const formati = [20, 24, 28, 32, 40, 48];
    const zoom = [1, 1.25, 1.5, 2, 2.5, 3];
    function preferenze(font) {
        let scelte = {};
        try { scelte = JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch (_) {}
        return {
            dimensione: formati.includes(scelte.dimensione) ? scelte.dimensione : 24,
            font: font.some(f => f.id === scelte.font) ? scelte.font : '',
            ampio: scelte.ampio === true, contrasto: scelte.contrasto === true
        };
    }
    function monta({ elementi, brano, foto, azioni, indizio, pagina, ferma, riposiziona, raggiungi }) {
        const { el, t, bottone, scelta, opzione, icona } = elementi;
        const font = window.MappAIFont?.elenco() || [];
        const stile = preferenze(font);
        let scala = 1, attiva = false, cui, prossimo;
        const aspetto = bottone(t('Aspetto','Appearance'), scegli);
        const riga = bottone(t('Riga', 'Line guide'), () => impostaRiga(!attiva));
        function impostaRiga(v) {
            attiva = v;
            riga.setAttribute('aria-pressed', String(attiva));
            foto.classList.toggle('il-maschera', attiva);
            if (attiva && !cui) raggiungi(pagina().blocchi[0], 0);
            misura();
        }
        riga.setAttribute('aria-pressed', 'false');
        const luce = el('div', 'il-luce');
        luce.hidden = true;
        const verifica = bottone('', confronta, 'il-dubbi');
        indizio.append(verifica);
        azioni.append(riga, aspetto);
        function misura() {
            luce.hidden = !attiva || !cui || !cui.getClientRects().length;
            if (luce.hidden) return;
            const b = brano.getBoundingClientRect(), p = cui.getBoundingClientRect();
            const h = Math.max(p.height, parseFloat(getComputedStyle(brano).lineHeight));
            luce.style.top = (p.top - b.top - (h - p.height) / 2) + 'px';
            luce.style.height = h + 'px';
        }
        const osserva = new ResizeObserver(() => {
            cancelAnimationFrame(prossimo);
            prossimo = requestAnimationFrame(() => { riposiziona(); misura(); });
        });
        osserva.observe(brano);
        osserva.observe(foto);
        function applica() {
            brano.style.fontFamily = window.MappAIFont?.stack(stile.font) || 'inherit';
            brano.style.fontSize = stile.dimensione + 'px';
            brano.classList.toggle('il-ampio', stile.ampio);
            foto.classList.toggle('il-contrasto', stile.contrasto);
            foto.style.width = scala === 1 ? '' : scala * 100 + '%';
            riposiziona();
            misura();
        }
        function opzioni(scelte) {
            return scelte.map(n => [String(n), n + ' px']);
        }
        function scegli() {
            ferma();
            const righe = el('div', 'il-box il-scelte');
            const aggiorna = f => v => {
                f(v);
                applica();
                try { localStorage.setItem(CHIAVE, JSON.stringify(stile)); } catch (_) {}
            };
            righe.append(
                scelta(t('Carattere del testo','Text font'), [['',t('Come nell’app','App default')], ...font.map(f => [f.id,f.etichetta])],
                    stile.font, aggiorna(v => { stile.font = v; })),
                scelta(t('Dimensione del testo','Text size'), opzioni(formati), stile.dimensione, aggiorna(v => { stile.dimensione = Number(v); })),
                opzione(t('Spaziatura ampia','Wide spacing'), stile.ampio, aggiorna(v => { stile.ampio = v; })),
                scelta(t('Zoom della foto','Photo zoom'), zoom.map(n => [String(n), Math.round(n * 100) + '%']), scala, v => { scala = Number(v); applica(); }),
                opzione(t('Contrasto della foto','Photo contrast'), stile.contrasto, aggiorna(v => { stile.contrasto = v; }))
            );
            window.MappAIModal.open({
                titolo:t('Aspetto','Appearance'), icona:'type', taglia:'m',
                sezioni:[{ id:'stile', testo:t('Aspetto','Appearance') }],
                azioni:[{id:'fine',etichetta:t('Fatto','Done'),ruolo:'primario'}],
                suApertura(box) { box.querySelector('.mm-body').replaceChildren(righe); }
            });
        }
        function confronta() {
            ferma();
            const elenco = el('div', 'il-box il-confronto');
            let scelta;
            for (const b of pagina().blocchi) for (const r of b.righe) {
                if (!r.incerta) continue;
                const [sx, sy, sw, sh] = r.box;
                const x = Math.max(0, sx - .015), y = Math.max(0, sy - .008);
                const w = Math.min(1, sx + sw + .015) - x, h = Math.min(1, sy + sh + .008) - y;
                const taglio = el('div', 'il-taglio');
                const originale = el('img');
                originale.src = foto.querySelector('img').src;
                originale.alt = t('Riga fotografata', 'Original line');
                taglio.style.aspectRatio = String((pagina().width * w) / (pagina().height * h));
                taglio.style.maxWidth = (w * 1050) + 'px';
                originale.style.width = 100 / w + '%';
                originale.style.left = -100 * x / w + '%';
                originale.style.top = -100 * y / h + '%';
                taglio.append(originale);
                const vai = bottone(t('Mostra sul foglio', 'Show on page'), () => {
                    scelta = { b, da:r.da };
                    elenco.closest('.mm-box').querySelector('.mm-close').click();
                });
                elenco.append(taglio, el('p', '', r.testo), vai);
            }
            window.MappAIModal.open({
                titolo:t('Confronta con la foto','Check against the photo'), icona:'scan-text', taglia:'l',
                sezioni:[{ id:'confronta', testo:t('Da controllare','Check') }],
                suApertura(box) { box.querySelector('.mm-body').replaceChildren(elenco); }
            }).then(() => { if (scelta) raggiungi(scelta.b, scelta.da, true); });
        }
        return {
            vista(testoVisibile) {
                if (!testoVisibile && attiva) impostaRiga(false);
                riga.disabled = !testoVisibile || !pagina().blocchi.length;
            },
            pagina() {
                cui = null;
                brano.append(luce);
                const n = pagina().dubbi;
                verifica.hidden = !n;
                verifica.replaceChildren(icona('scan-search'), t('Da controllare','Check') + ' · ' + n);
                applica();
            },
            segui(span) { cui = span; misura(); },
            chiudi() { osserva.disconnect(); cancelAnimationFrame(prossimo); }
        };
    }
    window.MappAIInquadraAspetto = { monta };
})();
