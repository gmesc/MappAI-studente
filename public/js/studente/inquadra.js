/* Ingresso da STUDIA. L'originale e il testo non entrano mai nel vault. */
(function () {
    'use strict';
    const Camera = window.MappAIInquadraCamera;
    const Core = window.MappAIInquadraCore;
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

    function percorso(box, attuale, successivi, vai, indietro) {
        const voci = [['studia', t('Studia', 'Study')], ['leggi', t('Leggi', 'Read')]]
            .map(([id, et]) => ({ et, on: attuale === id, onPick: () => vai(id) }));
        const radice = { et: voci.find(v => v.on).et, menu: { tipo: 'lista', voci } };
        window.MappAIConsoleBento.montaPercorso(box, {
            livelli: [radice, ...successivi.map(statico => ({ statico }))]
        });
        if (indietro) box.querySelector('.mn-briciole button:not(.mn-briciole__l--menu)')?.addEventListener('click', indietro);
    }
    function studia(box, voci, elenco) {
        percorso(box, 'studia', voci.slice(1).map(v => v.et), id => {
            if (id === 'studia') elenco();
            else apri(id);
        }, elenco);
    }
    function apri() {
        if (aperto || !attivo()) return;
        aperto = true;
        const opzioni = { lingua: inInglese() ? 'en' : 'it', voce: false, multipla: false, verifica: false };
        const titolo = t('Inquadra e leggi', 'Scan and read');
        const pagine = [];
        let box, contenuto, avviso, lettore, occupato = false, chiuso = false;
        const elementi = { t, el, bottone, scelta, opzione, icona };
        let chiusuraConfermata = false;
        async function esci() {
            lettore?.pausa();
            const scelta = await window.MappAIModal.open({
                titolo: t('Chiudere la lettura?', 'Close this reading?'), icona: 'book-open', taglia: 's',
                invio: false, sezioni: [{testo:t('Le foto e il testo di questa lettura andranno persi.',
                    'The photos and text from this reading will be discarded.')}],
                azioni: [{ id:'resta', etichetta:t('Resta qui', 'Stay here') },
                    { id:'chiudi', etichetta:t('Chiudi lettura', 'Close reading'), ruolo:'distruttivo' }]
            });
            if (scelta?.azione !== 'chiudi') return;
            chiusuraConfermata = true;
            box.querySelector('.mm-close').click();
        }
        function avvisa(testo) {
            avviso.textContent = testo;
            avviso.hidden = !testo;
        }
        async function acquisisci(come = 'aggiungi') {
            if (occupato || chiuso) return;
            if (come === 'rifai' && pagine[lettore.indice()].pagina.blocchi.length) {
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
                const foto = await Camera.scatta(plugin(), { ...opzioni, multipla: come !== 'rifai' && opzioni.multipla,
                    interfaccia: inInglese() ? 'en' : 'it' });
                if (!foto.length || chiuso) return;
                const nuove = foto.map(({dati, foto}) => ({ dati, foto, pagina: Core.pagina(dati) }));
                const indice = come === 'rifai' ? lettore.indice() : pagine.length;
                pagine.splice(indice, come === 'rifai' ? 1 : 0, ...nuove);
                mostraPagina(indice);
            } catch (e) {
                if (!chiuso) avvisa(messaggio(e?.code));
            } finally {
                occupato = false;
                contenuto.removeAttribute('aria-busy');
            }
        }
        function testata(indice) {
            const dopo = indice == null ? [] : [t('Pagina ', 'Page ') + (indice + 1)];
            percorso(box, 'leggi', dopo, id => {
                if (id === 'studia') box.querySelector('.mm-close').click();
            });
        }
        function mostraPagina(indice) {
            lettore?.distruggi();
            box.classList.add('il-lettura');
            contenuto.replaceChildren();
            lettore = window.MappAIInquadraLettore.monta({
                contenuto, box, pagine, indice, opzioni, elementi, acquisisci, avvisa, testata
            });
        }
        function inizio() {
            testata();
            const home = el('div', 'il-inizio');
            const scatta = bottone(t('Fotografa', 'Take a photo'), () => acquisisci(), 'il-fotografa il-primario');
            scatta.prepend(icona('camera'));
            const suggerimento = el('p', 'il-consiglio', t('Inquadra i quattro angoli del foglio. L’iPad scatta da solo.', 'Show all four corners. Your iPad takes the photo automatically.'));
            const righe = el('div', 'il-scelte');
            const nota = el('p', 'il-nota');
            function modalita() {
                nota.textContent = opzioni.verifica
                    ? t('Verifica · Solo lettura. Le pagine si eliminano quando chiudi.', 'Test · Reading only. Pages are discarded when you close.')
                    : t('Il testo viene riconosciuto su questo iPad.', 'Text recognition happens on this iPad.');
            }
            nota.setAttribute('role', 'status');
            righe.append(
                scelta(t('Lingua del foglio','Page language'), [['it','Italiano'],['de','Deutsch'],['fr','Français'],['en','English']], opzioni.lingua, v => { opzioni.lingua = v; }),
                opzione(t('Guida vocale','Voice guidance'), opzioni.voce, v => { opzioni.voce = v; }),
                opzione(t('Più pagine','Multiple pages'), opzioni.multipla, v => { opzioni.multipla = v; }),
                opzione(t('Modalità verifica','Test mode'), opzioni.verifica, v => { opzioni.verifica = v; modalita(); })
            );
            modalita();
            home.append(scatta, suggerimento, righe, nota);
            contenuto.replaceChildren(home);
            window.safeCreateIcons?.();
            scatta.focus({ preventScroll: true });
        }

        window.MappAITTS?.stop();
        return window.MappAIModal.open({
            id: 'inquadra', titolo, icona: 'scan-text', taglia: 'm', invio: false, veloChiude: false,
            sezioni: [{ id:'foglio', testo:titolo }],
            suAzione(ev) {
                if (ev.azione === '__esc' && pagine.length) { esci(); return false; }
            },
            suApertura(finestra) {
                box = finestra;
                document.body.classList.add('il-aperto');
                box.classList.add('il-box', 'mm-box--piena');
                box.querySelector('.mm-close').addEventListener('click', e => {
                    if (!chiusuraConfermata && pagine.length) { e.stopPropagation(); esci(); }
                });
                contenuto = el('div', 'il-contenuto');
                avviso = el('p', 'il-avviso');
                avviso.setAttribute('role', 'alert');
                avviso.hidden = true;
                box.querySelector('.mm-body').replaceChildren(avviso, contenuto);
                inizio();
            }
        }).finally(() => {
            chiuso = true;
            aperto = false;
            document.body.classList.remove('il-aperto');
            window.MappAIConsoleBento.chiudiPercorso();
            Camera.annulla();
            lettore?.distruggi();
            pagine.length = 0;
        });
    }
    window.MappAIStudenteInquadra = { studia, attivo };
})();
