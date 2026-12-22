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
        const intensita = (v,base) => Number.isInteger(v) && v > 0 && v <= 100 ? v : base;
        return {
            retro: intensita(scelte.retro,65), apple: intensita(scelte.apple,42),
            dimensione: formati.includes(scelte.dimensione) ? scelte.dimensione : 24,
            font: font.some(f => f.id === scelte.font) ? scelte.font : '',
            zoom: zoom.includes(scelte.zoom) ? scelte.zoom : 1,
            debleed: scelte.debleed !== false, documento: scelte.documento !== false,
            collegaAree: scelte.collegaAree === true,
            nodi: ['simboli','entrambi'].includes(scelte.nodi) ? scelte.nodi : 'colore',
            ampio: scelte.ampio === true, contrasto: scelte.contrasto === true
        };
    }
    function crea(elementi) {
        const {el,t,scelta,opzione} = elementi;
        const font = window.MappAIFont?.elenco() || [];
        const stile = preferenze(font);
        // Le impostazioni del libro valgono per la sessione di acquisizione.
        let tipo = 'automatico', livello = 100, separa = true;
        function opzioniFoto(sostituisci) {
            const dividi = !sostituisci && separa && (tipo === 'automatico' || tipo === 'aperto');
            const piano = tipo === 'piano' || (tipo === 'aperto' && !dividi);
            return {tipo, intensita:piano ? 0 : tipo === 'automatico' ? 100 : livello, separa:dividi};
        }
        function sceltaFoto(aggiorna = () => {}) {
            const gruppo = el('div','il-tipo-foglio');
            const intensita = window.MappAIInquadraRegola.cursore(elementi,
                t('Curvatura del libro','Book curvature'),livello,v=>{livello=v;});
            const dividi = opzione(t('Separa le pagine','Split pages'),separa,v=>{separa=v; mostra(tipo);});
            function mostra(v) {
                tipo = v;
                dividi.hidden = tipo !== 'automatico' && tipo !== 'aperto';
                intensita.riga.hidden = tipo !== 'libro' && !(tipo === 'aperto' && separa);
                aggiorna(tipo,separa);
            }
            gruppo.append(scelta(t('Tipo di documento','Document type'),[
                ['automatico',t('Automatico','Automatic')],
                ['piano',t('Foglio piano','Flat sheet')],
                ['libro',t('Pagina di libro','Book page')],
                ['aperto',t('Libro aperto','Open book')]
            ],tipo,mostra),dividi,intensita.riga);
            mostra(tipo);
            return gruppo;
        }
        function salva() {
            try { localStorage.setItem(CHIAVE, JSON.stringify(stile)); } catch (_) {}
        }
        function salvaFiltri({retro,apple}) {
            stile.debleed = retro > 0;
            stile.documento = apple > 0;
            if (retro) stile.retro = retro;
            if (apple) stile.apple = apple;
            salva();
        }
        function filtri() {
            return {debleed:stile.debleed, documento:stile.documento,
                retro:stile.debleed ? stile.retro : 0, apple:stile.documento ? stile.apple : 0};
        }
        function apri(titolo, scala = stile.zoom, applica = () => {}, azioni = [], lingua, confronto) {
            const righe = el('div', 'il-box il-scelte');
            const aggiorna = (chiave, converti = v => v) => v => {
                stile[chiave] = converti(v);
                applica(chiave === 'zoom' ? stile.zoom : null,chiave);
                salva();
            };
            const contrasto = opzione(t('Contrasto della foto','Photo contrast'), stile.contrasto, aggiorna('contrasto'));
            if (confronto) {
                const campo = contrasto.querySelector('input');
                campo.disabled = confronto.attivo;
                righe.append(opzione(t('Mostra originale','Show original'), confronto.attivo, attivo => {
                    confronto.mostra(attivo);
                    campo.disabled = attivo;
                }));
            }
            const livelli = zoom.includes(scala) ? zoom : [...zoom, scala].sort((a,b) => a-b);
            righe.append(
                scelta(t('Carattere del testo','Text font'), [['',t('Come nell’app','App default')], ...font.map(f => [f.id,f.etichetta])],
                    stile.font, aggiorna('font')),
                scelta(t('Dimensione del testo','Text size'), formati.map(n => [String(n), n + ' px']),
                    stile.dimensione, aggiorna('dimensione', Number)),
                opzione(t('Spaziatura ampia','Wide spacing'), stile.ampio, aggiorna('ampio')),
                scelta(t('Zoom della foto','Photo zoom'), livelli.map(n => [String(n), Math.round(n * 100) + '%']),
                    scala, aggiorna('zoom', Number)),
                contrasto,
                scelta(t('Nodi della mappa','Map nodes'), [
                    ['colore',t('Solo colore','Color only')],
                    ['simboli',t('Solo simboli','Symbols only')],
                    ['entrambi',t('Colore e simboli','Color and symbols')]
                ], stile.nodi, aggiorna('nodi')),
                opzione(t('Collega le aree al centro','Link areas to the center'), stile.collegaAree, aggiorna('collegaAree'))
            );
            const voci = window.MappAIInquadraSceltaVoce.monta(elementi,lingua);
            const filtri = el('fieldset','il-filtri-ocr');
            filtri.append(el('legend','',t('Prossime foto e scansioni PDF','Next photos and scanned PDF pages')));
            function filtro(interruttore, chiave, testo, nome) {
                const spunta = opzione(testo,stile[interruttore],acceso=>{
                    cursore.mostra(acceso ? stile[chiave] : 0);
                    aggiorna(interruttore)(acceso);
                });
                const cursore = window.MappAIInquadraRegola.cursore(elementi,nome,
                    stile[interruttore] ? stile[chiave] : 0, v=>{
                        spunta.querySelector('input').checked = v > 0;
                        if (v) stile[chiave] = v;
                        aggiorna(interruttore)(v > 0);
                    });
                filtri.append(spunta,cursore.riga);
            }
            filtro('debleed','retro',t('Riduci il testo del retro','Reduce print showing through'),
                t('Riduzione del retro','Reduce show-through'));
            filtro('documento','apple',t('Correggi ombre e contrasto con Apple','Correct shadows and contrast with Apple'),
                t('Ombre e contrasto','Shadows and contrast'));
            if (azioni.some(a=>a.id==='aggiungi')) righe.append(sceltaFoto());
            righe.append(voci.corpo, filtri);
            return window.MappAIModal.open({
                titolo, icona:'sliders-horizontal', taglia:'m',
                sezioni:[{ id:'stile', testo:t('Aspetto','Appearance') }],
                azioni:[...azioni, {id:'fine',etichetta:t('Fatto','Done'),ruolo:'primario'}],
                suApertura(box) { box.querySelector('.mm-body').replaceChildren(righe); }
            }).finally(voci.chiudi);
        }
        return {stile, apri, filtri, salvaFiltri, opzioniFoto, sceltaFoto};
    }
    function monta({ elementi, preferenzeLettura, contenuto, brano, originale, foto, azioni, indizio, pagina, ferma, riposiziona, raggiungi }) {
        const { el, t, bottone, icona } = elementi;
        const {stile} = preferenzeLettura;
        let scala = stile.zoom, attiva = false, cui, prossimo;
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
        azioni.append(riga);
        function misura() {
            luce.hidden = !attiva || !cui || !cui.getClientRects().length;
            if (luce.hidden) return;
            const b = brano.getBoundingClientRect(), p = cui.getBoundingClientRect();
            const h = Math.max(p.height, parseFloat(getComputedStyle(brano).lineHeight));
            luce.style.top = (p.top - b.top - (h - p.height) / 2) + 'px';
            luce.style.height = h + 'px';
        }
        function aggiornaMisure() {
            cancelAnimationFrame(prossimo);
            prossimo = requestAnimationFrame(() => { adattaFoto(); riposiziona(); misura(); });
        }
        const osserva = new ResizeObserver(aggiornaMisure);
        document.fonts?.addEventListener('loadingdone',aggiornaMisure);
        osserva.observe(brano);
        osserva.observe(originale);
        osserva.observe(foto);
        function adattaFoto() {
            const altezza = originale.clientHeight;
            const p = pagina();
            if (altezza && p) {
                foto.style.setProperty('--il-foto-in-altezza', (altezza * p.width / p.height) + 'px');
            }
        }
        function dimensiona() { foto.style.setProperty('--il-scala-foto', String(scala)); }
        function applica() {
            contenuto.dataset.nodi = stile.nodi;
            // La regola globale applica --app-font anche alle singole parole.
            // Circoscrivi la scelta al brano per lasciare invariati i comandi.
            if (stile.font && window.MappAIFont) brano.style.setProperty('--app-font', window.MappAIFont.stack(stile.font));
            else brano.style.removeProperty('--app-font');
            brano.style.fontSize = stile.dimensione + 'px';
            brano.classList.toggle('il-ampio', stile.ampio);
            foto.classList.toggle('il-contrasto', stile.contrasto);
            adattaFoto();
            dimensiona();
            riposiziona();
            misura();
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
            scala: () => scala,
            zoom(v) {
                if (v !== scala) {
                    scala = v;
                    dimensiona();
                }
            },
            apri(titolo, azioniFoto, lingua, collegaAree, confronto) {
                ferma();
                return preferenzeLettura.apri(titolo, scala, (zoom,chiave) => {
                    if (chiave === 'collegaAree' && stile.collegaAree) collegaAree?.();
                    if (zoom !== null) scala = zoom;
                    applica();
                }, azioniFoto, lingua, confronto);
            },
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
            chiudi() {
                document.fonts?.removeEventListener('loadingdone',aggiornaMisure);
                osserva.disconnect();
                cancelAnimationFrame(prossimo);
            }
        };
    }
    window.MappAIInquadraAspetto = { crea, monta };
})();
