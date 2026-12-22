/* Ingresso da STUDIA. L'originale e il testo non entrano mai nel vault. */
(function () {
    'use strict';
    const Camera = window.MappAIInquadraCamera;
    const Core = window.MappAIInquadraCore;
    const Archivio = window.MappAIInquadraArchivio;
    const K = window.MappAIInquadraParoleCore;
    function progettoAttivo() {
        try { return localStorage.getItem('mappai_studente_progetto') !== '0'; } catch (_) { return true; }
    }
    const inInglese = () => window.currentLanguage === 'en';
    const t = (it, en) => inInglese() ? en : it;
    let aperto = false;

    function plugin() { return window.MappAIStudenteFS?.plugin('Inquadra'); }
    function attivo() {
        try { if (localStorage.getItem('mappai_studente_inquadra') === '0') return false; } catch (_) {}
        return !!(Camera && Core && window.MappAIInquadraVoce && plugin() && window.MappAIConsoleBento?.montaPercorso);
    }
    function el(tag, classe, testo) {
        const nodo = document.createElement(tag);
        if (classe) nodo.className = classe;
        if (testo != null) nodo.textContent = testo;
        return nodo;
    }
    function icona(nome) {
        const nodo = el('i');
        nodo.setAttribute('data-lucide', nome);
        nodo.setAttribute('aria-hidden', 'true');
        return nodo;
    }
    function bottone(testo, azione, classe = '') {
        const b = el('button', 'il-btn ' + classe, testo);
        b.type = 'button';
        b.addEventListener('click', azione);
        return b;
    }
    function alterna(testi, azione, simboli) {
        const b = bottone('', azione, 'il-toggle');
        const etichette = testi.map((testo,i) => {
            const etichetta = el('span','',testo);
            if (simboli) etichetta.prepend(icona(simboli[i]));
            b.append(etichetta);
            return etichetta;
        });
        function mostra(indice) {
            etichette.forEach((n,i) => {
                n.classList.toggle('il-toggle-misura', i !== indice);
                n.setAttribute('aria-hidden', String(i !== indice));
            });
        }
        mostra(0);
        return {bottone:b, mostra};
    }
    function opzione(testo, acceso, cambia) {
        const r = el('label', 'il-opzione'), c = el('input');
        c.type = 'checkbox';
        c.checked = acceso;
        c.addEventListener('change', () => cambia(c.checked));
        r.append(el('span', '', testo), c);
        return r;
    }
    function scelta(testo, voci, impostata, cambia) {
        const r = el('label', 'il-opzione'), c = el('select');
        for (const [id, titolo] of voci) {
            const o = el('option', '', titolo);
            o.value = id;
            c.append(o);
        }
        c.value = impostata;
        c.addEventListener('change', () => cambia(c.value));
        r.append(el('span', '', testo), c);
        return r;
    }

    function messaggio(codice) {
        switch (codice) {
        case 'NEGATA': return t('Per fotografare, attiva Fotocamera in Impostazioni › App › MappAI Studente.', 'Allow camera access in Settings › Apps › MappAI Studente.');
        case 'ASSENTE': return t('La fotocamera posteriore non è disponibile. Chiudi le altre app che la usano e riprova.', 'The rear camera is unavailable. Close other apps using it and try again.');
        case 'INTERROTTA': return t('La fotocamera si è fermata. Puoi riprovare.', 'The camera stopped. You can try again.');
        case 'OCCUPATA': return t('La fotocamera è già aperta.', 'The camera is already open.');
        default: return t('Non ho ricevuto la pagina completa. Riprova a fotografarla.', 'I did not receive the full page. Please try again.');
        }
    }

    function percorso(box, attuale, successivi, vai, indietro, verifica) {
        const sezioni = [['studia', t('Studia', 'Study')], ['leggi', t('Leggi', 'Read')]];
        if (!verifica) sezioni.push(['biblioteca', t('Biblioteca', 'Library')]);
        const voci = sezioni.map(([id, et]) => ({ et, on: attuale === id, onPick: () => vai(id) }));
        const radice = { et: voci.find(v => v.on).et, menu: { tipo: 'lista', voci } };
        window.MappAIConsoleBento.montaPercorso(box, {
            livelli: [radice, ...successivi.map(statico => ({ statico }))]
        });
        // La console comune prepara il chevron. Qui l'ordine di tabulazione
        // segue quello visivo anche passando da Studia a una lettura.
        if (!box.classList.contains('il-percorso')) {
            box.classList.add('il-percorso');
            window.MappAIConsoleManifesto?.aggiorna();
            const maniglia = box.querySelector('.mm-console__man');
            if (maniglia) box.querySelector('.mm-head > .mm-head__ico').before(maniglia);
        }
        if (indietro) box.querySelector('.mn-briciole button:not(.mn-briciole__l--menu)')?.addEventListener('click', indietro);
    }
    function studia(box, voci, elenco) {
        percorso(box, 'studia', voci.slice(1).map(v => v.et), id => {
            if (id === 'studia') elenco();
            else apri(id);
        }, elenco);
    }
    function apri(destinazione) {
        if (aperto || !attivo()) return;
        aperto = true;
        const opzioni = { lingua: inInglese() ? 'en' : 'it', voce: false, multipla: false, verifica: false };
        const titolo = t('Inquadra e leggi', 'Scan and read');
        const pagine = [];
        let box, contenuto, avviso, lettore, cabina, comandiProgetto, condividi, cestino, occupato = false, chiuso = false;
        const elementi = { t, el, bottone, alterna, scelta, opzione, icona, colonna };
        const esitoSalva = el('span', 'il-esito-salva');
        esitoSalva.setAttribute('role', 'status');
        function colonna(nome, ...nodi) {
            const lato = box.querySelector('.mm-console__side');
            const nav = lato.querySelector('.mm-nav');
            const maniglia = box.querySelector('.mm-console__man');
            const cambia = !nome || lato.hidden || lato.getAttribute('aria-label') !== nome;
            nav.replaceChildren(...nodi);
            nav.setAttribute('aria-label', nome || '');
            lato.setAttribute('aria-label', nome || '');
            lato.hidden = !nome;
            maniglia.disabled = !nome;
            if (cambia) {
                box.classList.toggle('is-nav-chiusa', !nome);
                lato.scrollTop = 0;
            }
        }
        const preferenzeLettura = window.MappAIInquadraAspetto.crea(elementi);
        let biblioteca, volume, modifica = false, sezione = destinazione, salvataggio = null, inUscita = false;
        let erroreSalva = null, pagineModificate = false;
        let progetto = K.nuovo(), revisioneAttiva = null;
        // Annulla può ripristinare una fonte anche dopo l'aggiunta di pagine.
        // La cronologia segue il documento aperto e non si salva in Biblioteca.
        const cronologia = [];
        function paginaProtetta(indice) {
            return K.usata(progetto,indice) || cronologia.some(p => K.usata(p,indice));
        }
        function aggiorna(p) {
            if (opzioni.verifica || chiuso || !progettoAttivo()) return;
            progetto = p;
            modifica = true;
            if (volume && !pagineModificate) Archivio.proteggi(volume, progetto, revisioneAttiva);
            aggiornamento();
            salva();
        }
        let chiusuraConfermata = false, scrittura = Promise.resolve(), ultimoSegno = '', puntoInAttesa;
        function titoloIniziale() {
            const testo = pagine[0]?.pagina.blocchi[0]?.righe[0]?.testo?.trim();
            return testo?.slice(0,80) || t('Lettura', 'Reading');
        }
        function segna(punto) {
            if (!volume || opzioni.verifica || !punto) return;
            if (modifica) {
                if (!occupato) puntoInAttesa = punto;
                return;
            }
            const v = volume, sigla = JSON.stringify(punto);
            if (ultimoSegno === sigla) return;
            ultimoSegno = sigla;
            scrittura = scrittura.then(() => biblioteca.db.segno(v, punto)).catch(e => {
                if (v === volume && !chiuso) {
                    ultimoSegno = '';
                    avvisa(t('Non ho aggiornato il punto. ', 'Could not update the reading position. ') + biblioteca.errore(e));
                }
            });
        }
        function salva(punto) {
            if (salvataggio) return salvataggio;
            if (!modifica || opzioni.verifica || chiuso) return;
            salvataggio = scrivi(punto).finally(() => { salvataggio = null; });
            return salvataggio;
        }
        async function scrivi(punto) {
            try {
                await scrittura;
                do {
                    const versione = progetto;
                    punto ??= lettore.posizione();
                    puntoInAttesa = null;
                    revisioneAttiva = Archivio.identificatore();
                    const dati = {scheda:volume, progetto:versione, punto, verifica:opzioni.verifica, revisione:revisioneAttiva};
                    volume = pagineModificate
                        ? await biblioteca.db.salva({...dati, titolo:volume?.titolo || titoloIniziale(), pagine, lingua:opzioni.lingua})
                        : await biblioteca.db.salvaProgetto(dati);
                    pagineModificate = false;
                    ultimoSegno = JSON.stringify(punto);
                    punto = null;
                    revisioneAttiva = null;
                    // La scrittura del progetto ha cambiato versione. Solo ora
                    // il segnalibro può usare la nuova scheda della Biblioteca.
                    while (puntoInAttesa && versione === progetto) {
                        const ultimo = puntoInAttesa;
                        puntoInAttesa = null;
                        const sigla = JSON.stringify(ultimo);
                        if (sigla !== ultimoSegno) {
                            await biblioteca.db.segno(volume,ultimo);
                            ultimoSegno = sigla;
                        }
                    }
                    modifica = progetto !== versione;
                    if (modifica) Archivio.proteggi(volume, progetto, null);
                    else Archivio.rimuovi(volume);
                } while (modifica);
                if (erroreSalva) {
                    erroreSalva = null;
                    avvisa('');
                }
                aggiornamento();
                return true;
            } catch (e) {
                revisioneAttiva = null;
                erroreSalva = e;
                avvisa('');
                return false;
            }
        }
        function aggiornaAzioni() {
            const inElenco = sezione === 'biblioteca' && !pagine.length;
            condividi.hidden = opzioni.verifica || !progettoAttivo() || !pagine.length;
            condividi.disabled = condividi.hasAttribute('aria-busy') ||
                (contenuto.classList.contains('il-in-mappa') && !progetto.mappa);
            cestino.hidden = !inElenco;
            if (inElenco) {
                const ritorno = biblioteca.nelCestino();
                const nome = ritorno ? t('Le mie letture','My readings') : t('Cestino','Trash');
                cestino.setAttribute('aria-label',nome);
                cestino.title = nome;
                cestino.replaceChildren(icona(ritorno ? 'library' : 'trash-2'));
                window.safeCreateIcons?.();
            }
        }
        async function esporta() {
            if (!lettore || condividi.hidden || condividi.disabled || occupato) return;
            condividi.setAttribute('aria-busy','true');
            aggiornaAzioni();
            try {
                await lettore.esporta();
            } finally {
                condividi.removeAttribute('aria-busy');
                aggiornaAzioni();
            }
        }
        function aggiornamento() {
            aggiornaAzioni();
            const archiviabile = pagine.length > 0 && !opzioni.verifica;
            esitoSalva.textContent = archiviabile && !modifica ? t('Salvata', 'Saved') : '';
        }
        function leggi({scheda, pagine:fogli, progetto:salvato}) {
            const nuove = fogli.map(f => ({...f, pagina: Core.pagina(f.dati)}));
            if (!nuove.length || nuove.some(f => !f.foto?.size)) throw {code:'INCOMPLETA'};
            biblioteca.chiudi();
            avvisa('');
            pagine.push(...nuove);
            volume = scheda;
            const sospeso = Archivio.recupera(scheda);
            cronologia.length = 0;
            progetto = sospeso || salvato || K.nuovo();
            ultimoSegno = JSON.stringify(scheda.punto);
            opzioni.lingua = scheda.lingua;
            modifica = !!sospeso;
            mostraPagina(scheda.punto.indice, scheda.punto);
            if (modifica) salva();
        }
        async function confermaFineVerifica() {
            lettore?.pausa();
            const scelta = await window.MappAIModal.open({
                titolo: t('Chiudere la lettura?', 'Close this reading?'), icona: 'book-open', taglia: 's',
                invio: false, sezioni: [{testo: t('Le foto e il testo di questa lettura andranno persi.',
                    'The photos and text from this reading will be discarded.')}],
                azioni: [{ id:'resta', etichetta:t('Resta qui', 'Stay here') },
                    { id:'chiudi', etichetta:t('Chiudi lettura', 'Close reading'), ruolo:'distruttivo' }]
            });
            return scelta?.azione === 'chiudi';
        }
        function esci() {
            if (!lettore?.indietro()) return vai(volume ? 'biblioteca' : 'studia');
        }
        async function vai(id) {
            if (inUscita || occupato || chiuso || biblioteca.importaInScrittura() ||
                (opzioni.verifica && id === 'biblioteca')) return;
            if (sezione === id && !pagine.length && id === 'leggi') return;
            inUscita = true;
            try {
                if (pagine.length && opzioni.verifica && !await confermaFineVerifica()) return;
                if (modifica && !opzioni.verifica && !await salva()) return;
                await cambiaSezione(id);
            } finally { inUscita = false; }
        }
        async function cambiaSezione(id) {
            if (chiuso) return;
            Camera.annulla();
            biblioteca.chiudi();
            lettore?.distruggi();
            lettore = null;
            await scrittura;
            if (chiuso) return;
            volume = null;
            progetto = K.nuovo();
            cronologia.length = 0;
            erroreSalva = null;
            pagineModificate = false;
            pagine.length = 0;
            modifica = false;
            ultimoSegno = '';
            aggiornamento();
            avvisa('');
            box.classList.remove('il-lettura','il-archivio');
            if (id === 'studia') {
                chiusuraConfermata = true;
                box.querySelector('.mm-close').click();
                return;
            }
            sezione = id;
            opzioni.verifica = false;
            opzioni.multipla = false;
            opzioni.lingua = inInglese() ? 'en' : 'it';
            if (id === 'biblioteca') elenco();
            else inizio();
        }
        function elenco() {
            box.classList.add('il-archivio');
            testata();
            biblioteca.mostra();
        }
        function avvisa(testo) {
            avviso.hidden = !testo && !erroreSalva;
            avviso.textContent = erroreSalva ? biblioteca.errore(erroreSalva) : testo;
            if (!erroreSalva) return;
            const conflitto = ['CAMBIATA','MANCANTE'].includes(erroreSalva.code);
            avviso.append(' ', conflitto
                ? bottone(t('Torna in Biblioteca','Back to Library'), lasciaConflitto)
                : bottone(t('Riprova','Retry'), () => salva()));
        }
        async function lasciaConflitto() {
            if (inUscita || salvataggio || chiuso) return;
            inUscita = true;
            try {
                const scelta = await window.MappAIModal.open({
                    titolo:t('Tornare in Biblioteca?', 'Go back to Library?'), icona:'library', taglia:'s',
                    invio:false, sezioni:[{testo:t(
                        'Se esci, perdi le modifiche non salvate in questa scheda. La versione in Biblioteca rimane intatta.',
                        'Leaving discards unsaved changes in this tab. The Library copy stays unchanged.')}],
                    azioni:[{id:'resta',etichetta:t('Resta qui','Stay here')},
                        {id:'esci',etichetta:t('Scarta modifiche locali','Discard local changes'),ruolo:'distruttivo'}]
                });
                if (scelta?.azione !== 'esci' || chiuso) return;
                Archivio.rimuovi(volume);
                await cambiaSezione('biblioteca');
            } finally { inUscita = false; }
        }
        async function acquisisci(come = 'aggiungi') {
            if (occupato || chiuso || inUscita) return;
            if (salvataggio && !await salvataggio) return;
            if (occupato || chiuso || inUscita) return;
            if (come === 'rifai' && paginaProtetta(lettore.indice())) {
                lettore.pausa();
                const conferma = await window.MappAIModal.open({
                    titolo:t('Pagina con parole chiave', 'Page with keywords'), icona:'bookmark', taglia:'s', invio:false,
                    sezioni:[{testo:t('Per conservare la fonte delle parole, puoi aggiungere una nuova foto dopo le altre pagine.',
                        'To preserve the source of the keywords, add a new photo after the other pages.')}],
                    azioni:[{id:'resta',etichetta:t('Tieni questa pagina','Keep this page')},
                        {id:'aggiungi',etichetta:t('Aggiungi pagina','Add page'),ruolo:'primario'}]
                });
                if (conferma?.azione !== 'aggiungi' || chiuso) return;
                come = 'aggiungi';
            } else if (come === 'rifai' && pagine[lettore.indice()].pagina.blocchi.length) {
                lettore.pausa();
                const conferma = await window.MappAIModal.open({
                    titolo:t('Rifare la foto?', 'Retake photo?'), icona:'camera', taglia:'s', invio:false,
                    sezioni:[{testo:t('La nuova foto sostituirà solo questa pagina.', 'Only this page will be replaced.')}],
                    azioni:[{id:'resta',etichetta:t('Tieni questa pagina','Keep this page')},
                        {id:'rifai',etichetta:t('Fotografa di nuovo','Take another photo'),ruolo:'primario'}]
                });
                if (conferma?.azione !== 'rifai' || chiuso) return;
            }
            occupato = true;
            lettore?.ferma();
            avvisa('');
            contenuto.setAttribute('aria-busy', 'true');
            try {
                const foto = await Camera.scatta(plugin(), { ...opzioni, ...preferenzeLettura.filtri(),
                    ...preferenzeLettura.opzioniFoto(come === 'rifai'), multipla: come !== 'rifai' && opzioni.multipla,
                    interfaccia: inInglese() ? 'en' : 'it' });
                if (!foto.length || chiuso) return;
                if (come === 'rifai' && foto.length !== 1) throw {code:'INCOMPLETA'};
                const nuove = foto.map(f => ({ ...f, pagina: Core.pagina(f.dati) }));
                // Verifica un'immagine alla volta. Nessuna pagina sostituita o
                // aggiunta finché entrambe le copie dei due lati sono leggibili.
                for (const f of nuove) {
                    await Camera.verificaFoto(f.foto,f.dati);
                    if (f.originale) await Camera.verificaFoto(f.originale,f.dati);
                    if (chiuso) return;
                }
                const indice = come === 'rifai' ? lettore.indice() : pagine.length;
                pagine.splice(indice, come === 'rifai' ? 1 : 0, ...nuove);
                pagineModificate = modifica = !opzioni.verifica;
                if (modifica) await salva({indice,blocco:0,da:0});
                if (!chiuso) mostraPagina(indice);
            } catch (e) {
                if (!chiuso) avvisa(messaggio(e?.code));
            } finally {
                occupato = false;
                contenuto.removeAttribute('aria-busy');
            }
        }
        async function regola(indice) {
            if (occupato || chiuso || inUscita) return;
            const foglio = pagine[indice];
            occupato = true;
            try {
                return await window.MappAIInquadraRegola.apri({
                    elementi, plugin:plugin(), foglio, protetta:paginaProtetta(indice), lingua:opzioni.lingua,
                    errore:biblioteca.errore, salvaFiltri:preferenzeLettura.salvaFiltri,
                    async conferma(nuovoFoglio, rileggi) {
                        if (salvataggio) await salvataggio;
                        if (modifica && !await salva()) throw erroreSalva;
                        await scrittura;
                        if (chiuso || pagine[indice] !== foglio) throw {code:'CAMBIATA'};
                        nuovoFoglio.pagina = rileggi ? Core.pagina(nuovoFoglio.dati) : foglio.pagina;
                        if (rileggi && foglio.pagina.blocchi.length && !nuovoFoglio.pagina.blocchi.length) throw {code:'OCR'};
                        if (!opzioni.verifica) {
                            const punto = rileggi ? {indice,blocco:0,da:0} : lettore.posizione();
                            const nuove = pagine.slice();
                            nuove[indice] = nuovoFoglio;
                            // Il lettore cambia solo dopo il commit della transazione IndexedDB.
                            volume = await biblioteca.db.salva({scheda:volume,titolo:volume.titolo,
                                lingua:opzioni.lingua,pagine:nuove,progetto,punto});
                            ultimoSegno = JSON.stringify(punto);
                        }
                        pagine[indice] = nuovoFoglio;
                    }
                });
            } finally { occupato = false; }
        }
        function testata(indice) {
            const mostraMappa = contenuto.classList.contains('il-in-mappa');
            const dopo = mostraMappa ? [t('Mappa','Map')] :
                indice == null ? [] : [t('Pagina ', 'Page ') + (indice + 1)];
            if (volume) dopo.unshift(volume.titolo);
            percorso(box, sezione, dopo, vai, () => vai('biblioteca'), opzioni.verifica);
            const titolo = sezione === 'leggi' ? t('Leggi', 'Read') : t('Biblioteca', 'Library');
            box.setAttribute('aria-label', [titolo,...dopo].join(' · '));
            box.querySelector('.mm-title').textContent = titolo;
            cabina.replaceChildren(icona(sezione === 'leggi' ? 'scan' : 'library'));
            cabina.setAttribute('aria-label', sezione === 'leggi' ? t('Apri la Cabina di Leggi', 'Open Read settings') :
                t('Apri la Cabina di Biblioteca', 'Open Library settings'));
            cabina.title = cabina.getAttribute('aria-label');
            comandiProgetto.hidden = !pagine.length || opzioni.verifica || !progettoAttivo();
            aggiornaAzioni();
            window.safeCreateIcons?.();
        }
        function mostraPagina(indice, ripresa) {
            lettore?.distruggi();
            box.classList.remove('il-archivio');
            box.classList.add('il-lettura');
            colonna();
            contenuto.replaceChildren();
            lettore = window.MappAIInquadraLettore.monta({
                contenuto, pagine, indice, opzioni, elementi, acquisisci, avvisa, testata, ripresa, segna,
                comandiProgetto, preferenzeLettura, cronologia, regola:plugin()?.regolaFoto ? regola : null,
                progetto: !opzioni.verifica && progettoAttivo() ? () => progetto : null, aggiorna
            });
            aggiornamento();
        }
        function inizio() {
            testata();
            const home = el('div', 'il-inizio');
            const scatta = bottone(t('Fotografa', 'Take a photo'), () => acquisisci(), 'il-fotografa il-primario');
            scatta.prepend(icona('camera'));
            const suggerimento = el('p','il-consiglio');
            function indica(tipo,separa) {
                if (tipo === 'aperto') {
                    suggerimento.textContent = separa
                        ? t('Inquadra entrambe le pagine con il dorso al centro. Se la piega è poco visibile, la foto resta intera.',
                            'Frame both pages with the spine in the middle. If the fold is unclear, the photo stays whole.')
                        : t('Inquadra il libro aperto. La foto resterà un’unica pagina.',
                            'Frame the open book. The photo will stay on a single page.');
                } else if (tipo === 'libro') {
                    suggerimento.textContent = t('Inquadra una pagina alla volta, compreso il margine vicino al dorso.',
                        'Frame one page at a time, including the margin by the spine.');
                } else {
                    suggerimento.textContent = t('Inquadra i quattro angoli del foglio. L’iPad scatta da solo.',
                        'Show all four corners. Your iPad takes the photo automatically.');
                }
            }
            const righe = el('div', 'il-scelte');
            const nota = el('p', 'il-nota');
            function modalita() {
                nota.textContent = opzioni.verifica
                    ? t('Verifica · Solo lettura. Le pagine si eliminano quando chiudi.', 'Test · Reading only. Pages are discarded when you close.')
                    : t('Foto e testo si salvano in Biblioteca su questo iPad.', 'Photos and text are saved in Library on this iPad.');
            }
            nota.setAttribute('role', 'status');
            righe.append(
                scelta(t('Lingua del foglio','Page language'), [['it','Italiano'],['de','Deutsch'],['fr','Français'],['en','English']], opzioni.lingua, v => { opzioni.lingua = v; }),
                preferenzeLettura.sceltaFoto(indica),
                opzione(t('Guida vocale','Voice guidance'), opzioni.voce, v => { opzioni.voce = v; }),
                opzione(t('Più pagine','Multiple pages'), opzioni.multipla, v => { opzioni.multipla = v; }),
                opzione(t('Modalità verifica','Test mode'), opzioni.verifica, v => { opzioni.verifica = v; modalita(); testata(); })
            );
            modalita();
            colonna(t('Scansione','Scan'),righe);
            const note = el('div', 'il-avvio-note');
            note.append(suggerimento, nota);
            home.append(scatta, note);
            contenuto.replaceChildren(home);
            window.safeCreateIcons?.();
            scatta.focus({ preventScroll: true });
        }

        window.MappAITTS?.stop();
        return window.MappAIModal.open({
            id: 'inquadra', titolo, icona: 'scan-text', taglia: 'xl', invio: false, veloChiude: false,
            layout: 'console', piena: true, navChiudibile: true,
            nav: [{ id:'letture', etichetta:t('Le mie letture','My readings'), chiude:false }],
            suAzione(ev, _box, _ridisegna, sorgente) {
                if (ev.azione === '__gruppo') biblioteca?.piegaMateria(sorgente?.dataset.materia, ev.chiuso);
                if (ev.azione === '__esc' && (biblioteca?.importaInScrittura() || biblioteca?.annullaImportazione())) return false;
                if (ev.azione === '__esc' && (pagine.length || salvataggio)) { esci(); return false; }
            },
            suApertura(finestra) {
                box = finestra;
                document.body.classList.add('il-aperto');
                box.classList.add('il-box');
                cabina = bottone('', () => {
                    const titolo = sezione === 'leggi' ? t('Cabina di Leggi','Read settings') :
                        t('Cabina di Biblioteca','Library settings');
                    if (lettore) lettore.apriCabina(titolo);
                    else preferenzeLettura.apri(titolo);
                });
                cabina.className = 'mm-head__ico il-cabina';
                // La Cabina contestuale ha già il proprio gestore.
                cabina.dataset.manVestito = '1';
                box.querySelector('.mm-head__ico').replaceWith(cabina);
                const azioni = el('div', 'il-azioni-lettura');
                comandiProgetto = el('div', 'il-strumenti-progetto');
                condividi = bottone('',esporta,'il-condividi');
                condividi.title = t('Condividi','Share');
                condividi.setAttribute('aria-label',condividi.title);
                condividi.setAttribute('aria-haspopup','dialog');
                condividi.append(icona('share'));
                cestino = bottone('',() => biblioteca.mostra(!biblioteca.nelCestino()),'il-condividi');
                azioni.append(comandiProgetto, condividi, cestino);
                box.append(esitoSalva);
                box.querySelector('.mm-close').before(azioni);
                box.querySelector('.mm-close').hidden = true;
                box.querySelector('.mm-close').addEventListener('click', e => {
                    if (!chiusuraConfermata && pagine.length) { e.stopPropagation(); esci(); }
                });
                contenuto = el('div', 'il-contenuto');
                avviso = el('p', 'il-avviso');
                avviso.setAttribute('role', 'alert');
                avviso.hidden = true;
                box.querySelector('.mm-console__area').replaceChildren(avviso, contenuto);
                biblioteca = window.MappAIInquadraBiblioteca.crea({
                    elementi, contenuto, avvisa, leggi, plugin, filtri:preferenzeLettura.filtri, linguaIniziale:() => opzioni.lingua, suElenco:aggiornaAzioni
                });
                if (sezione === 'biblioteca') elenco();
                else inizio();
            }
        }).finally(() => {
            chiuso = true;
            aperto = false;
            document.body.classList.remove('il-aperto');
            window.MappAIConsoleBento.chiudiPercorso();
            Camera.annulla();
            biblioteca?.chiudi();
            lettore?.distruggi();
            pagine.length = 0;
        });
    }
    window.MappAIStudenteInquadra = { studia, attivo };
})();
