/* Evidenziatore, raccolta e rimandi. Nessuna modifica ai pixel: il segno
   si ridisegna dalle stesse parole usate dalla sintesi vocale. */
(function () {
    'use strict';
    const K = window.MappAIInquadraParoleCore;
    function monta({elementi, progetto, aggiorna, precedente, ripristina, foto, parole, pagina, paginaDi, indice, pannelli, consiglio,
        gesti, pausa, raggiungi, rettangolo, evidenziando}) {
        const { t, el, bottone, icona } = elementi;
        const aree = window.MappAIInquadraAree.crea({elementi,progetto,aggiorna});
        const pulsante = bottone(t('Parole','Keywords'), elenco);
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
        // La seconda estremità di una frase resta sotto il dito quando
        // compare il campo per confermare la selezione.
        pannelli.after(barra);
        let selezionata = '', prima, sceltaTesto, gomma = false, ultimaCancellazione;
        const segni = el('div','il-segni');
        segni.setAttribute('aria-hidden','true');
        foto.insertBefore(segni,foto.querySelector('.il-riga-foto'));
        const haSegno = new Set();
        const vicino = {block:'nearest',inline:'nearest'};
        function marca(fonte, area, inCorso, parolaFoto) {
            if (fonte.cancellata || fonte.pagina !== indice()) return;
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
                    if (v === parolaFoto) striscia.scrollIntoView(vicino);
                }
            }
        }
        function dipingi(parolaFoto) {
            segni.replaceChildren();
            for (const span of haSegno) {
                span.classList.remove('il-marcata','il-in-corso');
                span.style.removeProperty('--evidenziatore');
                span.removeAttribute('title');
            }
            haSegno.clear();
            for (const v of progetto().voci) for (const f of v.fonti) marca(f,v.area,false);
            if (sceltaTesto) marca(sceltaTesto,selezionata,true,parolaFoto);
            pulsante.setAttribute('aria-description', t('Parole raccolte ', 'Collected keywords ') + progetto().voci.length);
        }
        function azzera() {
            prima = sceltaTesto = null;
            nome.value = '';
            nome.hidden = annulla.hidden = aggiungi.hidden = true;
            nota.textContent = '';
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
                    gomma = false;
                    nota.textContent = '';
                    selezionata = id;
                    colori(true);
                    dipingi();
                });
                b.setAttribute('aria-pressed',String(!gomma && selezionata === id));
                penne.append(b);
            }
            const nuova = bottone(t('Nuova area','New area'), async () => {
                const id = await aree.area();
                if (id) { gomma = false; nota.textContent = ''; selezionata = id; colori(true); dipingi(); }
            });
            nuova.prepend(icona('plus'));
            nuova.disabled = !aree.libera();
            penne.append(nuova);
            const cancella = bottone(t('Gomma','Eraser'), () => {
                gomma = !gomma;
                azzera();
                colori(true);
                if (!gomma) penne.querySelector('.il-gomma').focus({preventScroll:true});
            },'il-gomma');
            cancella.prepend(icona('eraser'));
            cancella.setAttribute('aria-pressed',String(gomma));
            penne.append(cancella);
            if (ultimaCancellazione === progetto() && precedente()) {
                const recupera = bottone(t('Annulla cancellazione','Undo erasing'), () => {
                    ripristina();
                    ultimaCancellazione = null;
                    azzera();
                    colori(true);
                });
                recupera.prepend(icona('undo-2'));
                penne.append(recupera);
            }
            window.safeCreateIcons?.();
            const attiva = penne.querySelector('[aria-pressed=true]');
            if (fuoco) attiva?.focus({preventScroll:true});
            attiva?.scrollIntoView({block:'nearest',inline:'nearest'});
        }
        function inizia() {
            pausa();
            if (!K.tema(progetto(),selezionata)) selezionata = '';
            gesti.azzera();
            consiglio.hidden = !!pagina().blocchi.length;
            barra.hidden = false;
            gesti.evidenzia(tocca);
            evidenziando(true);
            azzera();
            colonna();
        }
        function esci() {
            gomma = false;
            gesti.evidenzia(null);
            consiglio.hidden = false;
            barra.hidden = true;
            colonna();
            azzera();
            evidenziando(false);
        }
        async function cancella(parola) {
            const p = progetto();
            const trovate = K.sotto(p,indice(),parola);
            if (!trovate.length) {
                nota.textContent = t('Qui non ci sono sottolineature.', 'There are no highlights here.');
                return;
            }
            let scelta = trovate[0];
            if (trovate.length > 1) {
                const r = await window.MappAIModal.open({
                    titolo:t('Quale sottolineatura vuoi cancellare?', 'Which highlight do you want to erase?'),
                    icona:'eraser', invio:false,
                    sezioni:[{voci:trovate.map(({voce,fonte},i)=>({
                        id:'segno'+i, etichetta:voce.titolo,
                        sotto:(K.tema(p,voce.area)?.nome || aree.senza)+' · '+fonte.testo
                    }))}],
                    azioni:[{id:'annulla',etichetta:t('Annulla','Cancel')}]
                });
                scelta = trovate.find((_,i) => r?.azione === 'segno'+i);
                if (!scelta || progetto() !== p || barra.hidden || !gomma) return;
            }
            ultimaCancellazione = K.segna(p,scelta.voce.id,scelta.indice,false);
            aggiorna(ultimaCancellazione);
            dipingi();
            colori();
            nota.textContent = t('Sottolineatura cancellata. La parola resta nella raccolta.',
                'Highlight erased. The keyword stays in the collection.');
        }
        function tocca(v,sullaFoto) {
            if (!pagina().blocchi.length) return;
            if (!v) {
                nota.textContent = t('Qui non trovo una parola. Prova nella vista Testo.', 'No word found here. Try Text view.');
                return;
            }
            if (gomma) return cancella(v);
            if (!prima) prima = v;
            sceltaTesto = K.selezione(pagina(),indice(),prima,v);
            nome.value = sceltaTesto.testo.slice(0,120);
            nome.hidden = annulla.hidden = aggiungi.hidden = false;
            aggiungi.disabled = false;
            nota.textContent = sceltaTesto.testo.length > 120 ? t('Dai un titolo breve alla selezione.', 'Give the selection a short name.') : '';
            // Se la conferma copre la parola porta in vista solo il bordo
            // mancante, senza spostare l'altra metà della vista Mista.
            dipingi(sullaFoto ? v : null);
            if (!sullaFoto) parole.get(v)?.scrollIntoView(vicino);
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
                t('Aggiunta alla raccolta.', 'Added to keywords.');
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
            corpo.prepend(el('strong','',v.titolo));
            const r = await aree.finestra(t('Eliminare la parola?','Delete keyword?'),'trash-2',corpo,{
                conferma:t('Elimina','Delete'),distruttiva:true
            });
            if (r?.azione !== 'ok' || progetto() !== p) return false;
            aggiorna(M.togliParola(p,v.id));
            dipingi();
            return true;
        }

        async function elenco() {
            pausa();
            const corpo = el('div','il-raccolta');
            let filtro = null, daMostrare;
            let inModifica = false;
            const modificaElenco = bottone('', () => {
                inModifica = !inModifica;
                aggiornaPulsante();
                componi();
            },'mm-btn mm-btn--secondario');
            function aggiornaPulsante() {
                modificaElenco.textContent = inModifica ? t('Fine','Done') : t('Modifica','Edit');
                modificaElenco.setAttribute('aria-pressed',String(inModifica));
            }
            aggiornaPulsante();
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
                    menuFiltro.contenitore, nuova);
                if (inModifica) filtri.append(modificaArea);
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
                    t('Nessuna parola chiave.', 'No keywords yet.')));
                for (const v of voci) {
                    const scheda = el('article','il-termine');
                    scheda.style.setProperty('--evidenziatore',K.stile(p,v.area).hex);
                    const testa = el('div','il-termine-testa');
                    const nome = el('strong','',v.titolo);
                    const modifica = bottone('', async () => {
                        const input = aree.oggetto(t('Parola chiave','Keyword'),v.titolo);
                        const riga = el('div','il-assistente');
                        riga.append(input);
                        const ris = await aree.finestra(t('Modifica parola','Edit keyword'),'pencil',riga,{
                            conferma:t('Aggiorna','Update'), pronta() { input.select(); }
                        });
                        if (ris?.azione === 'ok' && input.value.trim()) {
                            aggiorna(K.modifica(progetto(),v.id,{titolo:input.value}));
                            componi(v.id);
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
                    const cestino = bottone('', async () => {
                        if (!await togli(v)) return;
                        componi();
                        corpo.querySelector(':scope > button')?.focus();
                    },'il-icona-parola');
                    cestino.setAttribute('aria-label',t('Elimina ','Delete ') + v.titolo);
                    cestino.title = t('Cestino','Trash');
                    cestino.append(icona('trash-2'));
                    modifica.classList.add('il-icona-parola');
                    testa.append(nome,menu.contenitore);
                    if (inModifica) testa.append(modifica,cestino);
                    scheda.append(testa);
                    for (const [i,f] of v.fonti.entries()) {
                        const rimando = bottone(t('pag.','p.') + (f.pagina+1), () => {
                            daMostrare = f;
                            corpo.closest('.mm-box').querySelector('.mm-close').click();
                        });
                        rimando.setAttribute('aria-label',t('Mostra ','Show ') + v.titolo + t(' a pagina ',' on page ') + (f.pagina+1));
                        const citazione = el('div','il-citazione');
                        const [prima, testo, dopo] = K.contesto(paginaDi(f.pagina), f);
                        const cit = el('span');
                        cit.append('«' + prima, el(f.cancellata ? 'strong' : 'mark','',testo), dopo + '»');
                        citazione.append(rimando, cit);
                        if (inModifica && f.cancellata) {
                            const riprendi = bottone('', () => {
                                aggiorna(K.segna(progetto(),v.id,i,true));
                                dipingi();
                                componi(v.id);
                            },'il-icona-parola');
                            riprendi.setAttribute('aria-label',t('Ripristina sottolineatura di ','Restore highlight for ') +
                                v.titolo + t(' a pagina ',' on page ') + (f.pagina+1));
                            riprendi.prepend(icona('highlighter'));
                            citazione.append(riprendi);
                        }
                        scheda.append(citazione);
                    }
                    corpo.append(scheda);
                }
                if (corpo.isConnected) window.safeCreateIcons?.();
                if (fuoco) (prossimoFuoco[fuoco] || menuFiltro.trigger).focus({preventScroll:true});
            }
            componi();
            await aree.finestra(t('Parole chiave','Keywords'),'highlighter',corpo,{taglia:'l',
                pronta(box) {
                    box.classList.add('il-finestra-parole');
                    box.querySelector('.mm-close').before(modificaElenco);
                }});
            if (daMostrare) raggiungi(daMostrare);
            else if (!barra.hidden) colori();
        }
        function cambiaPagina(rimando) {
            if (rimando || barra.hidden) esci();
            else inizia();
        }
        return { pagina:cambiaPagina, dipingi, aree, pulsante, elenco, inizia, esci };
    }
    window.MappAIInquadraParole = { monta };
})();
