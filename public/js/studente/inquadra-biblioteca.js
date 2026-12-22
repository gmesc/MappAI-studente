/* La Biblioteca vive nel profilo locale dell'app. L'elenco non carica le
   fotografie. La lettura del documento avviene solo su richiesta. */
(function () {
    'use strict';
    function crea({elementi, contenuto, avvisa, leggi, plugin, linguaIniziale}) {
        const {t, el, bottone, icona} = elementi;
        const db = window.MappAIInquadraArchivio.crea();
        const importa = window.MappAIInquadraImporta.crea({elementi, db, plugin, linguaIniziale});
        let cartella = false, apertura = 0, ricerca = '', filtro = null;
        const senza = t('Senza materia','No subject');
        function materie(dati) {
            return [...new Set(dati.map(s => s.materia).filter(Boolean))].sort((a,b) => a.localeCompare(b));
        }
        function errore(e) {
            switch (e?.code) {
            case 'SPAZIO': return t('Spazio insufficiente. Libera spazio sull’iPad e riprova.', 'Not enough space. Free up space on your iPad and try again.');
            case 'PDF_ILLEGGIBILE': return t('Impossibile leggere questo PDF. Aprilo in File per verificarlo.', 'Could not read this PDF. Check it by opening it in Files.');
            case 'PDF_PROTETTO': return t('Il PDF è protetto da una password. Scegli un PDF apribile da File.', 'This PDF is password protected. Choose an unlocked PDF from Files.');
            case 'ASSENTE': return t('Questa versione di Studente non può importare PDF.', 'This version of Studente cannot import PDFs.');
            case 'CAMBIATA': return t('La lettura è cambiata. Riaprila dalla Biblioteca.', 'This reading has changed. Open it again in Library.');
            case 'NOME': return t('Scegli un titolo fra 1 e 120 caratteri.', 'Choose a title with 1 to 120 characters.');
            case 'MATERIA': return t('Usa al massimo 80 caratteri per la materia.', 'Use up to 80 characters for the subject.');
            case 'MANCANTE': return t('Non trovo più la lettura. Controlla il cestino.', 'Reading not found. Check the trash.');
            case 'INCOMPLETA': return t('La lettura è incompleta. Verifica le pagine.', 'The reading is incomplete. Check your pages.');
            default: return t('La Biblioteca non è disponibile. Riprova tra poco.', 'Library is unavailable. Try again later.');
            }
        }
        async function chiedi(azione, titolo, materia = '', elenco) {
            const cestino = azione === 'cestino';
            const comando = cestino ? t('Sposta nel cestino','Move to trash') : t('Fatto','Done');
            const campi = [{id:'nome', etichetta:cestino ? t('Scrivi il titolo esatto','Type the exact title') :
                t('Titolo della lettura','Reading title'), valore:cestino ? '' : titolo}];
            if (!cestino) campi.push({id:'materia', etichetta:t('Materia','Subject'), valore:materia});
            const suggerimenti = cestino ? [] : materie(elenco);
            const risposta = await window.MappAIModal.open({
                titolo:cestino ? comando : t('Modifica titolo e materia','Edit title and subject'),
                icona:cestino ? 'trash-2' : 'pencil',
                taglia:'m', invio:false, veloChiude:false,
                sezioni:[{id:'titolo-lettura', etichette:'sopra',
                    testo:cestino ? t('Puoi recuperare la lettura dal cestino. Conferma scrivendo «','To confirm, type “') + titolo + t('».','”.') :
                        '',
                    campi}],
                azioni:[{id:'annulla', etichetta:t('Annulla','Cancel')},
                    {id:'conferma', etichetta:comando, ruolo:cestino ? 'distruttivo' : 'primario'}],
                suApertura(box) {
                    const campo = box.querySelector('[data-campo=nome]');
                    const invia = box.querySelector('[data-azione=conferma]');
                    campo.maxLength = 120;
                    if (!cestino) {
                        const disciplina = box.querySelector('[data-campo=materia]');
                        // Il modale comune mostra di norma la sola etichetta dei campi già compilati.
                        if (!disciplina.labels.length) {
                            const nome = el('label','mm-label',t('Materia','Subject'));
                            nome.htmlFor = disciplina.id;
                            disciplina.before(nome);
                        }
                        disciplina.maxLength = 80;
                        disciplina.placeholder = t('Es. Scienze','e.g. Science');
                        disciplina.autocomplete = 'off';
                        if (suggerimenti.length) {
                            const lista = el('datalist');
                            lista.id = 'il-materie';
                            for (const m of suggerimenti) lista.append(new Option(m,m));
                            disciplina.after(lista);
                            disciplina.setAttribute('list',lista.id);
                        }
                    }
                    function aggiorna() {
                        invia.disabled = cestino ? campo.value !== titolo : !campo.value.trim();
                    }
                    campo.addEventListener('input', aggiorna);
                    aggiorna();
                    if (!cestino) campo.select();
                }
            });
            if (risposta?.azione !== 'conferma') return null;
            return {titolo:risposta.valori.nome, materia:risposta.valori.materia};
        }
        function iconaAzione(nome, simbolo, azione) {
            const b = bottone('', azione);
            b.append(icona(simbolo));
            b.setAttribute('aria-label', nome);
            b.title = nome;
            return b;
        }
        function chiudi() {
            importa.annulla();
            apertura++;
            ricerca = '';
            filtro = null;
        }
        async function mostra(cestino = false) {
            if (importa.scrive()) return;
            importa.annulla();
            if (cestino !== cartella) { ricerca = ''; filtro = null; }
            cartella = cestino;
            const chiamata = ++apertura;
            avvisa('');
            const biblioteca = el('div', 'il-biblioteca');
            const barra = el('div', 'il-elenco-testa');
            const titolo = el('h2','',cestino ? t('Cestino','Trash') : t('Le mie letture','My readings'));
            let occupata = false;
            titolo.tabIndex = -1;
            function cartellaLetture(nome, simbolo, eliminati) {
                const b = bottone('', () => { if (cestino !== eliminati) mostra(eliminati); });
                b.className = 'mm-nav__v' + (cestino === eliminati ? ' is-attiva' : '');
                if (cestino === eliminati) b.setAttribute('aria-current','page');
                b.append(icona(simbolo), el('span','mm-nav__t',nome));
                return b;
            }
            const etichetta = el('label','mn-filtro il-materia');
            const scelta = el('select','mn-filtro__v');
            scelta.setAttribute('aria-label', t('Materia','Subject'));
            scelta.append(new Option(t('Tutte','All'),'*'));
            scelta.disabled = true;
            const conto = el('div','mn-filtri__conto');
            conto.setAttribute('role','status');
            etichetta.append(el('span','mn-filtro__k',t('Materia','Subject')), scelta);
            elementi.colonna(t('Biblioteca','Library'), etichetta, conto,
                cartellaLetture(t('Le mie letture','My readings'),'library',false),
                cartellaLetture(t('Cestino','Trash'),'trash-2',true));
            barra.append(titolo);
            const progresso = el('div','il-progresso-importa');
            const messaggio = el('p','');
            messaggio.setAttribute('role','status');
            const annulla = bottone(t('Annulla importazione','Cancel import'), importa.annulla);
            progresso.append(messaggio,annulla);
            progresso.hidden = true;
            if (!cestino && typeof plugin()?.importaPDF === 'function') {
                const bottonePDF = bottone(t('Importa PDF','Import PDF'), () => esegui(async () => {
                    bottonePDF.disabled = true;
                    avvisa('');
                    try {
                        const lettura = await importa.avvia((testo, annullabile) => {
                            progresso.hidden = !testo;
                            messaggio.textContent = testo;
                            annulla.hidden = !annullabile;
                        }, inVista);
                        if (lettura && inVista()) leggi(lettura);
                    } finally {
                        bottonePDF.disabled = false;
                    }
                }), 'il-primario');
                bottonePDF.prepend(icona('file-up'));
                barra.append(bottonePDF);
            }
            const lista = el('div','il-volumi');
            lista.setAttribute('aria-busy','true');
            biblioteca.append(barra, progresso, lista);
            contenuto.replaceChildren(biblioteca);
            titolo.focus({preventScroll:true});
            window.safeCreateIcons?.();
            function inVista() { return apertura === chiamata && biblioteca.isConnected; }
            function problema(e) { if (inVista()) avvisa(errore(e)); }
            let dati;
            try { dati = await db.lista(cestino); }
            catch (e) {
                problema(e);
                lista.removeAttribute('aria-busy');
                lista.append(bottone(t('Riprova','Try again'), () => mostra(cestino)));
                return;
            }
            if (!inVista()) return;
            const opzioni = materie(dati);
            if (dati.some(s=>!s.materia)) opzioni.push('');
            if (!opzioni.includes(filtro)) filtro = null;
            for (const m of opzioni) scelta.append(new Option(m || senza,'m:' + m));
            scelta.disabled = !opzioni.length;
            scelta.value = filtro === null ? '*' : 'm:' + filtro;
            async function esegui(fn) {
                if (!inVista() || occupata) return;
                occupata = true;
                try { await fn(); }
                catch (e) { problema(e); }
                finally { occupata = false; }
            }
            function riga(s) {
                const r = el('article','il-libro');
                const apri = cestino ? el('div','il-titolo') : bottone('', () => esegui(async () => {
                    const file = await db.apri(s.id);
                    if (inVista()) leggi(file);
                }), 'il-titolo');
                const n = s.totale === 1 ? t('1 pagina','1 page') : s.totale + t(' pagine',' pages');
                const data = new Date(s.modificato).toLocaleDateString('it-IT', {day:'2-digit', month:'2-digit', year:'numeric'});
                const ripresa = s.totale > 1 && !cestino ? t(' · Riprendi da pagina ',' · Resume from page ') + (s.punto.indice + 1) : '';
                const nome = el('span', 'il-nome');
                nome.append(el('strong','',s.titolo), el('span','',(s.materia || senza) + ' · ' + data + ' · ' + n + ripresa));
                apri.append(icona('book-open'), nome);
                r.append(apri);
                if (cestino) {
                    const ripristina = bottone(t('Ripristina','Restore'), () => esegui(async () => {
                        await db.sposta(s,false);
                        if (inVista()) mostra(true);
                    }));
                    ripristina.setAttribute('aria-label', t('Ripristina ','Restore ') + s.titolo);
                    r.append(ripristina);
                } else {
                    r.append(iconaAzione(t('Modifica titolo e materia di ','Edit title and subject of ') + s.titolo, 'pencil', () => esegui(async () => {
                        const modifica = await chiedi('rinomina',s.titolo,s.materia,dati);
                        if (!modifica || !inVista()) return;
                        await db.rinomina(s, modifica.titolo, modifica.materia);
                        ricerca = '';
                        filtro = null;
                        if (inVista()) mostra();
                    })), iconaAzione(t('Sposta nel cestino ','Move to trash ') + s.titolo, 'trash-2', () => esegui(async () => {
                        const conferma = await chiedi('cestino',s.titolo);
                        if (conferma?.titolo !== s.titolo || !inVista()) return;
                        await db.sposta(s,true);
                        if (inVista()) mostra();
                    })));
                }
                return r;
            }
            lista.removeAttribute('aria-busy');
            if (dati.length) {
                const campo = el('input','il-cerca');
                campo.type = 'search';
                campo.placeholder = t('Cerca per titolo','Search by title');
                campo.setAttribute('aria-label', campo.placeholder);
                campo.value = ricerca;
                biblioteca.insertBefore(campo, lista);
                const righe = dati.map(riga);
                const nessuna = el('p','il-manca',t('Nessun titolo trovato.','No matching titles.'));
                lista.append(...righe, nessuna);
                function filtra() {
                    ricerca = campo.value;
                    const q = ricerca.trim().normalize('NFC').toLocaleLowerCase();
                    filtro = scelta.value === '*' ? null : scelta.value.slice(2);
                    let visibili = 0;
                    righe.forEach((r,i) => {
                        r.hidden = (filtro !== null && (dati[i].materia || '') !== filtro) ||
                            !dati[i].titolo.toLocaleLowerCase().includes(q);
                        if (!r.hidden) visibili++;
                    });
                    nessuna.hidden = visibili > 0;
                    conto.hidden = visibili === dati.length;
                    conto.textContent = visibili + t(' di ',' of ') + dati.length;
                    scelta.title = scelta.selectedOptions[0].text;
                }
                scelta.addEventListener('change', filtra);
                campo.addEventListener('input', filtra);
                filtra();
            } else {
                ricerca = '';
                const vuoto = el('div', 'il-vuoto');
                vuoto.append(icona(cestino ? 'trash-2' : 'book-open'),
                    el('p','',cestino ? t('Il cestino è vuoto.', 'Trash is empty.') :
                        t('Qui troverai le letture salvate su questo iPad.', 'Readings saved on this iPad will appear here.')));
                if (!cestino) vuoto.append(el('p','il-nota',t('Per fotografare un foglio scegli Leggi dal menu in alto.',
                    'Choose Read in the top menu to take a photo.')));
                lista.append(vuoto);
            }
            window.safeCreateIcons?.();
        }
        return { mostra, chiudi, errore, db, annullaImportazione:importa.annulla, importaInScrittura:importa.scrive };
    }
    window.MappAIInquadraBiblioteca = { crea };
})();
