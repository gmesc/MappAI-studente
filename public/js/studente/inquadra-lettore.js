/* Una pagina alla volta. L'originale e il testo usano le stesse posizioni
   della pagina riconosciuta. Gli URL delle foto vivono solo finché servono. */
(function () {
    'use strict';
    const Core = window.MappAIInquadraCore;

    function rettangolo(nodo, [x, y, w, h]) {
        Object.assign(nodo.style, {
            left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%'
        });
    }
    function portaInVista(area, nodo) {
        if (area.hidden || !nodo || !nodo.getClientRects().length) return;
        const a = area.getBoundingClientRect(), r = nodo.getBoundingClientRect();
        if (r.top < a.top + 4 || r.bottom > a.bottom - 4)
            area.scrollTop += r.top - a.top - (a.height - r.height) * .4;
        if (r.left < a.left || r.right > a.right)
            area.scrollLeft += r.left - a.left - (a.width - r.width) * .5;
    }
    function monta({ contenuto, pagine, indice, opzioni, elementi, acquisisci, regola, avvisa, testata, ripresa, segna,
        comandiProgetto, preferenzeLettura, progetto, aggiorna, cronologia = [] }) {
        const { t, el, bottone, alterna, icona } = elementi;
        let pagina, url, punto, vista = 'originale', stato = 'ferma', distrutto = false;
        let promemoria, daRiprendere = false, staEvidenziando = false;
        function posizione() {
            return { indice, blocco:punto?.parola.blocco || 0, da:punto?.parola.da || 0 };
        }
        function conserva() {
            clearTimeout(promemoria);
            if (pagina) segna(posizione());
        }
        function riparti() {
            const qui = posizione();
            const daQui = pagina.blocchi.slice(qui.blocco).map(b => ({
                blocco:b.id, da:b.id === qui.blocco ? qui.da : 0, a:b.testo.length
            }));
            ascolta(daQui);
        }
        const velocita = window.MappAITTS?._speeds || [.75, 1, 1.25, 1.5];
        let ritmo = 1;
        try { ritmo = velocita[parseInt(localStorage.getItem('mappai_tts_rate_idx'), 10)] || 1; } catch (_) {}
        function comando(nome, azione, simbolo, classe = '') {
            const b = bottone(simbolo ? '' : nome, azione, classe);
            if (simbolo) {
                b.append(icona(simbolo));
                b.title = nome;
                b.setAttribute('aria-label', nome);
            }
            return b;
        }

        const strumenti = el('div', 'il-strumenti');
        const viste = el('div', 'il-viste');
        const cambiaVista = [
            ['originale', t('Foto', 'Photo')], ['testo', t('Testo', 'Text')], ['entrambi', t('Mista', 'Mixed')]
        ];
        const modo = alterna(cambiaVista.map(([,nome]) => nome), () => {
            const i = cambiaVista.findIndex(([id]) => id === vista);
            mostra(cambiaVista[(i + 1) % cambiaVista.length][0]);
        });
        modo.bottone.setAttribute('aria-description', t('Cambia la vista della lettura.', 'Change the reading view.'));
        viste.append(modo.bottone);
        const consiglio = el('div', 'il-indizio');
        consiglio.setAttribute('role', 'status');
        const pannelli = el('div', 'il-pannelli');
        const originale = el('div', 'il-originale');
        const foto = el('div', 'il-foto');
        const immagine = el('img');
        immagine.draggable = false;
        const riga = el('div', 'il-riga-foto'), evidenza = el('div', 'il-evidenza');
        foto.append(immagine, riga, evidenza);
        originale.append(foto);
        const testo = el('div', 'il-testo');
        const brano = el('div', 'il-brano');
        const parole = new Map();
        testo.append(brano);
        for (const [area, nome] of [[originale, t('Fotografia', 'Photograph')], [testo, t('Testo riconosciuto', 'Recognized text')]]) {
            area.tabIndex = 0;
            area.setAttribute('role', 'region');
            area.setAttribute('aria-label', nome);
        }
        pannelli.append(originale, testo);
        const comandi = el('div', 'il-comandi'), ascolto = el('div', 'il-ascolto'), sfoglia = el('div', 'il-sfoglia');
        const azione = comando('', () => {
            if (stato === 'legge') voce.pausa();
            else if (stato === 'pausa') voce.riprendi();
            else if (daRiprendere) riparti();
            else ascolta();
        }, null, 'il-primario il-play');
        const ripeti = comando(t('Ripeti frase', 'Repeat sentence'), () => voce.ripeti(), 'repeat-1');
        const rate = comando('', () => {
            ritmo = velocita[(velocita.indexOf(ritmo) + 1) % velocita.length];
            try { localStorage.setItem('mappai_tts_rate_idx', String(velocita.indexOf(ritmo))); } catch (_) {}
            voce.velocita(ritmo);
            scriviVelocita();
        });
        function scriviVelocita() {
            rate.textContent = '×' + ritmo;
            rate.setAttribute('aria-label', t('Velocità di lettura ', 'Reading speed ') + rate.textContent);
        }
        const precedente = comando(t('Pagina precedente','Previous page'), () => paginaA(indice - 1), 'chevron-left');
        const successiva = comando(t('Pagina successiva','Next page'), () => paginaA(indice + 1), 'chevron-right');
        const numero = el('span', 'il-numero');
        // Un confronto locale alla pagina, senza ricaricare OCR, zoom o rimandi.
        function mostraFoto(base) {
            if (distrutto) return;
            const foglio = pagine[indice];
            const nuovo = URL.createObjectURL(base ? foglio.originale : foglio.foto);
            immagine.src = nuovo;
            foto.classList.toggle('il-senza-filtri',base);
            if (url) URL.revokeObjectURL(url);
            url = nuovo;
        }
        async function apriCabina(titolo) {
            mappa?.sospendi();
            const scelta = await aspetto.apri(titolo, [
                ...(regola ? [{id:'regola',etichetta:t('Regola foto','Adjust photo'),icona:'sliders-horizontal'}] : []),
                {id:'rifai', etichetta:t('Rifai foto','Retake photo'), icona:'camera'},
                {id:'aggiungi', etichetta:t('Aggiungi pagina','Add page'), icona:'file-plus-2'}
            ], opzioni.lingua, () => { if (!distrutto) mappa?.collegaAree(); },
                // La base curva si confronta nella bozza senza sovrapporre le coordinate raddrizzate.
                pagine[indice].originale && !pagine[indice].dati.curvatura ? {attivo:foto.classList.contains('il-senza-filtri'), mostra:mostraFoto} : null);
            if (!distrutto && scelta?.azione === 'regola') {
                const esito = await regola(indice);
                if (distrutto || !esito) return;
                if (esito.rileggi) paginaA(indice);
                else mostraFoto(false);
                return;
            }
            if (!distrutto && (scelta?.azione === 'rifai' || scelta?.azione === 'aggiungi'))
                return acquisisci(scelta.azione);
        }
        const richiamo = el('span');
        const verifica = el('span', 'il-verifica', t('Verifica', 'Test mode'));
        verifica.hidden = !opzioni.verifica;
        strumenti.append(verifica);
        consiglio.append(richiamo);
        ascolto.append(rate, ripeti, azione);
        sfoglia.append(precedente, numero, successiva);
        comandi.append(viste, sfoglia, ascolto);
        contenuto.append(strumenti, consiglio, pannelli);
        const piede = el('div', 'il-piede');
        piede.append(comandi);
        contenuto.closest('.mm-body').after(piede);
        const voce = window.MappAIInquadraVoce.crea({
            sintesi: window.speechSynthesis,
            Pronuncia: window.SpeechSynthesisUtterance,
            segui(frase, da) {
                punto = Core.punto(pagina, frase, da);
                ripeti.disabled = false;
                clearTimeout(promemoria);
                promemoria = setTimeout(conserva, 750);
                evidenzia();
            },
            stato(s) {
                stato = s;
                if (s !== 'legge') conserva();
                azione.textContent = s === 'legge' ? t('Pausa', 'Pause') :
                    s === 'pausa' ? t('Riprendi', 'Resume') : t('Ascolta', 'Listen');
            },
            errore() {
                avvisa(t('Non riesco a usare una voce locale per questa lingua. Controlla le voci in Accessibilità nelle impostazioni dell’iPad.',
                    'A local voice for this language is unavailable. Check the voices in iPad Accessibility settings.'));
            }
        });
        const gesti = window.MappAIInquadraGesti.monta({
            elementi, foto, brano, strumenti:viste, richiamo, pagina: () => pagina, ascolta,
            sospendi:voce.pausa
        });
        const aspetto = window.MappAIInquadraAspetto.monta({
            elementi, preferenzeLettura, contenuto, brano, originale, foto, indizio:consiglio, azioni:viste.querySelector('.il-gesti'),
            pagina: () => pagina, ferma:voce.pausa, riposiziona:() => evidenzia(false),
            raggiungi(b, da, sulFoglio) {
                punto = Core.punto(pagina, {blocco:b.id, da, a:b.testo.length});
                if (sulFoglio && vista === 'testo') mostra('entrambi');
                else evidenzia();
            }
        });
        const chiudiZoom = window.MappAIInquadraGesti.montaZoom({
            area:originale, foto, scala:aspetto.scala, imposta:aspetto.zoom, interrompi:gesti.interrompiTocco
        });
        function raggiungi(fonte) {
            mappa?.chiudi();
            const {blocco, da} = fonte.parti[0];
            if (!pagine[fonte.pagina]?.pagina.blocchi[blocco]) return;
            paginaA(fonte.pagina, {blocco, da});
            if (vista === 'testo') mostra('entrambi');
        }
        // Parole e Mappa condividono la cronologia del progetto aperto.
        const modifiche = {
            progetto,
            precedente: () => cronologia.at(-1),
            ripristina() { if (cronologia.length) aggiorna(cronologia.pop()); },
            aggiorna(p) {
                const prima = progetto();
                if (p === prima) return;
                if (preferenzeLettura.stile.collegaAree && p.mappa && (!prima.mappa || prima.aree !== p.aree))
                    p = window.MappAIInquadraMappaCore.rami(p,prima);
                if (!prima.mappa && p.mappa) cronologia.length = 0;
                else {
                    cronologia.push(prima);
                    if (cronologia.length > 30) cronologia.shift();
                }
                aggiorna(p);
            }
        };
        // Il pulsante descrive la vista corrente. Lo stesso elemento conserva
        // posizione e fuoco anche quando cambiano la colonna e i suoi comandi.
        const fase = progetto && alterna([t('Leggi','Read'),t('Evidenzia','Highlight'),t('Mappa','Map')],
            avanza, ['glasses','highlighter','network']);
        function avanza() {
            if (mappa.aperta()) mappa.chiudi();
            else if (staEvidenziando) {
                raccolta.esci();
                mappa.avvia();
            } else raccolta.inizia();
        }
        // Un PDF in preparazione appartiene a questa sola apertura della vista.
        let versioneVista = 0;
        async function esporta() {
            if (!progetto || distrutto) return;
            const p = progetto(), versione = versioneVista, inMappa = mappa.aperta();
            const attiva = () => !distrutto && versione === versioneVista && progetto() === p;
            voce.pausa();
            avvisa('');
            try {
                const pdf = await import('./inquadra-pdf.js?v=20261222-gomma-1');
                if (attiva()) await pdf.esporta({p,inMappa,elementi,finestra:raccolta.aree.finestra,
                    stile:contenuto.dataset.nodi,pagine:inMappa ? [] : pagine.slice(),attiva});
            } catch (e) {
                if (attiva() && e?.name!=='AbortError') avvisa(t(
                    'Non riesco a esportare il PDF. Controlla lo spazio disponibile e riprova.',
                    'Could not export the PDF. Check the available storage and try again.'));
            }
        }
        function indicaFase() {
            versioneVista++;
            const inMappa = mappa.aperta();
            fase.mostra(inMappa ? 2 : staEvidenziando ? 1 : 0);
            fase.bottone.setAttribute('aria-description', inMappa ? t('Passa a Leggi','Switch to Read') :
                staEvidenziando ? t('Passa a Mappa','Switch to Map') : t('Passa a Evidenzia','Switch to Highlight'));
            raccolta.pulsante.classList.toggle('il-toggle-misura', inMappa);
            mappa.annulla.hidden = !inMappa;
            const barra = inMappa ? mappa.barra : comandi;
            if (piede.firstChild !== barra) piede.replaceChildren(barra);
        }
        const raccolta = progetto && window.MappAIInquadraParole.monta({
            elementi, ...modifiche, foto, parole, pagina:() => pagina, paginaDi:i => pagine[i]?.pagina, indice:() => indice,
            pannelli, consiglio, gesti, pausa:voce.pausa, raggiungi, rettangolo,
            evidenziando(attiva) {
                staEvidenziando = attiva;
                viste.hidden = ascolto.hidden = attiva;
                indicaFase();
                evidenzia(false);
            }
        });
        const mappa = raccolta && window.MappAIInquadraMappa.monta({
            elementi, contenuto, ...modifiche, opzioni, raccolta, raggiungi, avvisa,
            testata() {
                testata(indice);
                indicaFase();
                fase.bottone.focus({preventScroll:true});
            }
        });
        if (fase) {
            const altro = el('div','il-azione-contesto');
            altro.append(raccolta.pulsante,mappa.annulla);
            comandiProgetto.append(fase.bottone,altro);
        }
        function ascolta(parti) {
            daRiprendere = false;
            avvisa('');
            voce.ascolta(Core.frasi(pagina, parti, opzioni.lingua), opzioni.lingua, ritmo);
        }
        function paragrafo(b) {
            ascolta([{blocco:b.id, da:0, a:b.testo.length}]);
        }
        function evidenzia(scorri = true) {
            const ultima = brano.querySelector('[aria-current]');
            ultima?.removeAttribute('aria-current');
            ultima?.closest('.il-riga')?.classList.remove('il-corrente');
            riga.hidden = evidenza.hidden = !punto || staEvidenziando;
            if (!punto || staEvidenziando) return aspetto.segui(null);
            rettangolo(riga, punto.riga.box);
            rettangolo(evidenza, punto.parola.box);
            const nodo = parole.get(punto.parola);
            nodo.setAttribute('aria-current', 'true');
            nodo.closest('.il-riga').classList.add('il-corrente');
            if (scorri) {
                portaInVista(originale, evidenza);
                portaInVista(testo, nodo);
            }
            aspetto.segui(nodo);
        }
        function mostra(id) {
            vista = id;
            originale.hidden = vista === 'testo';
            testo.hidden = vista === 'originale';
            pannelli.classList.toggle('il-doppia', vista === 'entrambi');
            modo.mostra(cambiaVista.findIndex(([chiave]) => chiave === id));
            gesti.vista(!originale.hidden);
            aspetto.vista(!testo.hidden);
            evidenzia();
        }
        function disegnaTesto() {
            brano.replaceChildren();
            brano.lang = opzioni.lingua;
            parole.clear();
            for (const b of pagina.blocchi) {
                const par = bottone('', () => paragrafo(b));
                par.className = 'il-paragrafo';
                let precedente, fine=0;
                for (const r of b.righe) {
                    const linea = el('span', 'il-riga');
                    if (r.incerta) linea.classList.add('il-incerta');
                    for (const v of r.parole) {
                        // Una parola sillabata ha due coordinate sulla foto
                        // ma un solo bersaglio nel testo ricomposto.
                        if (v.da < fine && precedente) {
                            parole.set(v,precedente);
                            if (r.incerta) precedente.classList.add('il-incerta');
                            continue;
                        }
                        const span = el('span', 'il-parola', v.testo);
                        span.parola = v;
                        parole.set(v, span);
                        if (v.da > fine) linea.append(' ');
                        fine=v.a;
                        precedente=span;
                        linea.append(span);
                    }
                    if (linea.firstChild) par.append(linea);
                }
                brano.append(par);
            }
        }
        foto.addEventListener('click', e => {
            const r = foto.getBoundingClientRect();
            const b = Core.alTocco(pagina, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
            if (b) paragrafo(b);
        });
        function paginaA(i, iniziale) {
            if (!pagine[i]) return;
            voce.ferma();
            avvisa('');
            indice = i;
            punto = null;
            daRiprendere = false;
            pagina = pagine[i].pagina;
            testata(i);
            mostraFoto(false);
            immagine.width = pagina.width;
            immagine.height = pagina.height;
            immagine.alt = t('Pagina fotografata ', 'Photographed page ') + (i + 1);
            const vuota = !pagina.blocchi.length;
            modo.bottone.disabled = vuota;
            azione.disabled = rate.disabled = vuota;
            ripeti.disabled = true;
            precedente.disabled = i === 0;
            successiva.disabled = i + 1 === pagine.length;
            sfoglia.hidden = pagine.length === 1;
            numero.textContent = (i + 1) + ' / ' + pagine.length;
            gesti.azzera();
            disegnaTesto();
            aspetto.pagina();
            raccolta?.pagina(iniziale);
            mostra(vuota ? 'originale' : vista);
            originale.scrollTop = testo.scrollTop = originale.scrollLeft = 0;
            const b = pagina.blocchi[iniziale?.blocco];
            if (b && iniziale.da < b.testo.length) {
                punto = Core.punto(pagina, {blocco:b.id, da:iniziale.da, a:b.testo.length});
                daRiprendere = true;
                azione.textContent = t('Riprendi', 'Resume');
                evidenzia();
            }
            conserva();
            window.safeCreateIcons?.();
        }
        function sospendi() { if (document.hidden) { voce.pausa(); conserva(); } }
        scriviVelocita();
        paginaA(indice, ripresa);
        document.addEventListener('visibilitychange', sospendi);
        (azione.disabled ? originale : azione).focus({preventScroll:true});
        return {
            indice: () => indice, posizione, esporta,
            indietro: () => mappa?.chiudi(),
            ferma: voce.ferma,
            pausa() { voce.pausa(); mappa?.sospendi(); },
            apriCabina,
            distruggi() {
                if (distrutto) return;
                distrutto = true;
                comandiProgetto.replaceChildren();
                piede.remove();
                gesti.annulla();
                chiudiZoom();
                mappa?.distruggi();
                contenuto.classList.remove('il-in-mappa');
                aspetto.chiudi();
                voce.ferma();
                document.removeEventListener('visibilitychange', sospendi);
                URL.revokeObjectURL(url);
                parole.clear();
            }
        };
    }
    window.MappAIInquadraLettore = { monta };
})();
