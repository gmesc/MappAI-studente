/* Evidenziatore, raccolta e rimandi. Nessuna modifica ai pixel: il segno
   si ridisegna dalle stesse parole usate dalla sintesi vocale. */
(function () {
    'use strict';
    const K = window.MappAIInquadraParoleCore;
    function monta({elementi, progetto, aggiorna, precedente, ripristina, foto, parole, pagina, paginaDi, indice, pannelli, consiglio, comandi,
        gesti, pausa, raggiungi, rettangolo, evidenziando}) {
        const { t, el, bottone, icona } = elementi;
        const aree = window.MappAIInquadraAree.crea({elementi,progetto,aggiorna});
        const modo = elementi.alterna([t('Evidenzia','Highlight'),t('Lettura','Read')],
            () => barra.hidden ? inizia() : esci(true), ['highlighter','glasses']);
        const raccogli = modo.bottone;
        const raccolta = bottone(t('Parole','Keywords'), elenco);
        comandi.append(raccogli, raccolta);
        const barra = el('div','il-palette');
        const penne = el('div','il-penne');
        const inserisci = el('div','il-inserisci');
        const nome = aree.oggetto(t('Parola chiave','Keyword'));
        const aggiungi = bottone(t('Aggiungi parola','Add keyword'), registra, 'il-primario');
        const nota = el('span','il-aiuto');
        nota.setAttribute('role','status');
        const annulla = bottone(t('Annulla','Cancel'), azzera);
        inserisci.append(nota, nome, annulla, aggiungi);
        barra.append(inserisci);
        barra.hidden = true;
        pannelli.before(barra);
        let selezionata = '', prima, sceltaTesto;
        const segni = el('div','il-segni');
        segni.setAttribute('aria-hidden','true');
        foto.insertBefore(segni,foto.querySelector('.il-riga-foto'));
        const haSegno = new Set();
        function marca(fonte, area, inCorso) {
            if (fonte.pagina !== indice()) return;
            const stile = K.stile(progetto(),area);
            for (const r of K.tratti(pagina(),fonte)) {
                const striscia = el('div', 'il-tratto');
                if (inCorso) striscia.classList.add('il-in-corso');
                striscia.style.backgroundColor = stile.hex;
                rettangolo(striscia,r.box);
                segni.append(striscia);
                for (const v of r.parole) {
                    const span = parole.get(v);
                    span.style.setProperty('--evidenziatore', stile.hex);
                    span.classList.add('il-marcata');
                    span.classList.toggle('il-in-corso',!!inCorso);
                    span.title = K.tema(progetto(),area)?.nome || aree.senza;
                    haSegno.add(span);
                }
            }
        }
        function dipingi() {
            segni.replaceChildren();
            for (const span of haSegno) {
                span.classList.remove('il-marcata','il-in-corso');
                span.style.removeProperty('--evidenziatore');
                span.removeAttribute('title');
            }
            haSegno.clear();
            for (const v of progetto().voci) for (const f of v.fonti) marca(f,v.area,false);
            if (sceltaTesto) marca(sceltaTesto,selezionata,true);
            raccolta.setAttribute('aria-description', t('Parole raccolte ', 'Collected keywords ') + progetto().voci.length);
            raccogli.disabled = !pagina().blocchi.length;
        }
        function azzera() {
            prima = sceltaTesto = null;
            nome.value = '';
            nome.hidden = annulla.hidden = aggiungi.hidden = true;
            nota.textContent = t('Tocca una parola. Per una frase tocca anche l’ultima parola.',
                'Tap a word. For a phrase, tap the last word too.');
            dipingi();
        }
        function colonna() {
            if (barra.hidden) return elementi.colonna();
            elementi.colonna(t('Evidenziatori','Highlighters'), penne);
            colori();
        }
        function colori(fuoco = false) {
            penne.replaceChildren();
            for (const id of ['', ...progetto().aree.map(a=>a.id)]) {
                const b = aree.chip(id, () => {
                    selezionata = id;
                    colori(true);
                    dipingi();
                });
                b.setAttribute('aria-pressed',String(selezionata === id));
                penne.append(b);
            }
            const nuova = bottone(t('Nuova area','New area'), async () => {
                const id = await aree.area();
                if (id) { selezionata = id; colori(true); dipingi(); }
            });
            nuova.prepend(icona('plus'));
            nuova.disabled = !aree.libera();
            penne.append(nuova);
            window.safeCreateIcons?.();
            const attiva = penne.querySelector('[aria-pressed=true]');
            if (fuoco) attiva?.focus({preventScroll:true});
            attiva?.scrollIntoView({block:'nearest',inline:'nearest'});
        }
        function inizia() {
            pausa();
            if (!K.tema(progetto(),selezionata)) selezionata = '';
            gesti.azzera();
            consiglio.hidden = true;
            barra.hidden = false;
            modo.mostra(1);
            raccogli.setAttribute('aria-pressed','true');
            gesti.evidenzia(tocca);
            evidenziando(true);
            azzera();
            colonna();
        }
        function esci(ridaiFuoco = false) {
            gesti.evidenzia(null);
            consiglio.hidden = false;
            barra.hidden = true;
            modo.mostra(0);
            raccogli.setAttribute('aria-pressed','false');
            colonna();
            azzera();
            evidenziando(false);
            if (ridaiFuoco) raccogli.focus({preventScroll:true});
        }
        function tocca(v) {
            if (!v) {
                nota.textContent = t('Qui non trovo una parola. Prova nella vista Testo.', 'No word found here. Try Text view.');
                return;
            }
            if (!prima) prima = v;
            sceltaTesto = K.selezione(pagina(),indice(),prima,v);
            nome.value = sceltaTesto.testo.slice(0,120);
            nome.hidden = annulla.hidden = aggiungi.hidden = false;
            aggiungi.disabled = false;
            nota.textContent = sceltaTesto.testo.length > 120 ? t('Dai un titolo breve alla selezione.', 'Give the selection a short name.') : '';
            dipingi();
        }
        nome.addEventListener('input', () => { aggiungi.disabled = !nome.value.trim(); });
        async function registra() {
            if (!sceltaTesto || !nome.value.trim()) return;
            const param = {titolo:nome.value, area:selezionata, fonte:sceltaTesto};
            const simili = K.omonimi(progetto(),param.titolo);
            if (simili.length) {
                const esito = await window.MappAIModal.open({
                    titolo:t('Parola già raccolta','Keyword already collected'), icona:'bookmark',invio:false,
                    sezioni:[{testo:t('Puoi collegare questo passaggio alla stessa parola o crearne una con un altro significato.',
                        'Link this passage to the same keyword or create a new one with a different meaning.'),
                        voci:simili.map(v=>({id:v.id, etichetta:t('Aggiungi rimando','Add reference'),
                            sotto:v.titolo + ' · ' + (K.tema(progetto(),v.area)?.nome || aree.senza) +
                                t(' · pag. ',' · p. ') + (v.fonti[0].pagina + 1)}))}],
                    azioni:[{id:'distinta',etichetta:t('Crea voce distinta','Create separate entry')}]
                });
                if (!esito?.azione) return;
                if (esito.azione === 'distinta') param.distinta = true;
                else param.unisci = esito.azione;
            }
            const nuovo = K.aggiungi(progetto(),param);
            const uguale = nuovo === progetto();
            if (!uguale) aggiorna(nuovo);
            azzera();
            nota.textContent = uguale ? t('Rimando già presente.','Already linked.') :
                t('Aggiunta alla raccolta. Tocca un’altra parola o scegli Lettura.', 'Added. Tap another word or choose Read.');
        }

        async function togli(v) {
            const p = progetto(), M = window.MappAIInquadraMappaCore;
            const corpo = el('div','il-assistente');
            const legami = p.mappa?.legami.filter(l => l.source === v.id || l.target === v.id) || [];
            corpo.append(el('p','',t('Il foglio resta intatto. Rimandi da togliere · ',
                'The original page stays intact. References to remove · ') + v.fonti.length));
            if (p.mappa) corpo.append(el('p','',t('Scompariranno anche il nodo e la sua descrizione. Gli altri nodi resteranno nella mappa.',
                'The concept and its description will also be removed. Other concepts will stay on the map.')));
            if (legami.length) {
                corpo.append(el('strong','',t('Legami e spiegazioni da togliere','Links and explanations to remove')));
                const lista = el('ul');
                for (const l of legami) lista.append(el('li','',M.frase(p,l)));
                corpo.append(lista);
            }
            const campo = aree.oggetto(t('Scrivi la parola esatta','Type the exact keyword'));
            campo.setAttribute('autocapitalize','none');
            campo.setAttribute('autocorrect','off');
            const esatto = () => campo.value.normalize('NFC') === v.titolo;
            const et = el('label','',t('Per confermare scrivi «','To confirm, type “') + v.titolo + t('».','”.'));
            et.append(campo);
            corpo.append(et);
            const r = await aree.finestra(t('Togliere la parola?','Remove keyword?'),'trash-2',corpo,{
                conferma:t('Togli','Remove'),distruttiva:true,pronta(box) {
                    const ok = box.querySelector('[data-azione=ok]');
                    ok.disabled = true;
                    campo.addEventListener('input',()=>{ ok.disabled = !esatto(); });
                    campo.focus();
                }
            });
            if (r?.azione !== 'ok' || !esatto() || progetto() !== p) return false;
            aggiorna(M.togliParola(p,v.id));
            dipingi();
            return true;
        }

        async function elenco() {
            pausa();
            const corpo = el('div','il-raccolta');
            let filtro = null, daMostrare;
            function componi(fuoco) {
                const p = progetto();
                const filtri = el('div','il-filtri');
                const menuFiltro = aree.menuArea({
                    nome:t('Area tematica','Thematic area'), tutte:t('Tutte','All'), valore:filtro,
                    seleziona(id) { filtro = id; componi('filtro'); }
                });
                const nuova = bottone(t('Nuova area','New area'), async () => {
                    if (await aree.area()) { dipingi(); componi('nuova'); }
                });
                nuova.disabled = !aree.libera();
                const tema = K.tema(p,filtro);
                const modificaArea = bottone(t('Modifica area','Edit area'), async () => {
                    if (tema && await aree.area(tema)) { dipingi(); componi('modifica'); }
                });
                modificaArea.disabled = !tema;
                filtri.append(el('span','il-filtro-titolo',t('Area tematica:','Thematic area:')),
                    menuFiltro.contenitore, nuova, modificaArea);
                const prossimoFuoco = {filtro:menuFiltro.trigger, nuova, modifica:modificaArea};
                corpo.replaceChildren(filtri);
                const prima = precedente();
                if (prima && prima.voci.length > p.voci.length) {
                    const tolta = prima.voci.find(v=>!p.voci.some(q=>q.id===v.id));
                    const recupera = bottone(t('Ripristina ','Restore ') + tolta.titolo, () => {
                        ripristina();
                        filtro = null;
                        dipingi();
                        componi('filtro');
                    });
                    recupera.prepend(icona('undo-2'));
                    corpo.append(recupera);
                }
                const voci = K.filtra(p,filtro);
                if (!voci.length) corpo.append(el('p','il-aiuto',p.voci.length ? t('Non ci sono parole in questa area.', 'No keywords in this area.') :
                    t('Scegli Evidenzia e tocca una parola sulla foto o nel testo.', 'Choose Highlight and tap a word in the photo or text.')));
                for (const v of voci) {
                    const scheda = el('article','il-termine');
                    scheda.style.setProperty('--evidenziatore',K.stile(p,v.area).hex);
                    const testa = el('div','il-termine-testa');
                    const nome = el('strong','',v.titolo);
                    const modifica = bottone('', async () => {
                        const input = aree.oggetto(t('Parola chiave','Keyword'),v.titolo);
                        const riga = el('div','il-assistente');
                        let rimuovi = false;
                        riga.append(input,bottone(t('Togli parola','Remove keyword'), () => {
                            rimuovi = true;
                            riga.closest('.mm-box').querySelector('.mm-close').click();
                        }));
                        const ris = await aree.finestra(t('Modifica parola','Edit keyword'),'pencil',riga,{
                            conferma:t('Aggiorna','Update'), pronta() { input.select(); }
                        });
                        if (rimuovi && await togli(v)) {
                            componi();
                            corpo.querySelector(':scope > button')?.focus();
                            return;
                        }
                        if (ris?.azione === 'ok' && input.value.trim()) {
                            aggiorna(K.modifica(progetto(),v.id,{titolo:input.value}));
                            componi();
                        }
                    });
                    modifica.setAttribute('aria-label',t('Rinomina ','Rename ') + v.titolo);
                    modifica.append(icona('pencil'));
                    const etichetta = t('Area di ','Area for ') + v.titolo;
                    const menu = aree.menuArea({
                        nome:etichetta, valore:v.area, soloSimboli:true,
                        seleziona(area) {
                            aggiorna(K.modifica(progetto(),v.id,{area}));
                            dipingi();
                            componi(v.id);
                        }
                    });
                    prossimoFuoco[v.id] = menu.trigger;
                    testa.append(nome, modifica, menu.contenitore);
                    scheda.append(testa);
                    for (const f of v.fonti) {
                        const rimando = bottone(t('Pagina ','Page ') + (f.pagina+1), () => {
                            daMostrare = f;
                            corpo.closest('.mm-box').querySelector('.mm-close').click();
                        });
                        rimando.setAttribute('aria-label',t('Mostra ','Show ') + v.titolo + t(' a pagina ',' on page ') + (f.pagina+1));
                        const citazione = el('div','il-citazione');
                        const [prima, testo, dopo] = K.contesto(paginaDi(f.pagina), f);
                        const cit = el('span');
                        cit.append('«' + prima, el('mark','',testo), dopo + '»');
                        citazione.append(rimando, cit);
                        scheda.append(citazione);
                    }
                    corpo.append(scheda);
                }
                if (corpo.isConnected) window.safeCreateIcons?.();
                if (fuoco) (prossimoFuoco[fuoco] || menuFiltro.trigger).focus({preventScroll:true});
            }
            componi();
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
            try {
                await aree.finestra(t('Parole chiave','Keywords'),'highlighter',corpo,{taglia:'l',
                    pronta:box => box.classList.add('il-finestra-parole')});
            } finally { eventi.abort(); }
            if (daMostrare) raggiungi(daMostrare);
            else if (!barra.hidden) colori();
        }
        function cambiaPagina(rimando) {
            if (rimando || barra.hidden || !pagina().blocchi.length) esci();
            else inizia();
        }
        return { pagina:cambiaPagina, dipingi, aree, comandi, elenco, colonna };
    }
    window.MappAIInquadraParole = { monta };
})();
