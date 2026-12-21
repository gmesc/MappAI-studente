/* La Biblioteca vive nel profilo locale dell'app. L'elenco non carica le
   fotografie. La lettura del documento avviene solo su richiesta. */
(function () {
    'use strict';
    function crea({elementi, contenuto, avvisa, leggi}) {
        const {t, el, bottone, icona} = elementi;
        const db = window.MappAIInquadraArchivio.crea();
        let cartella = false, apertura = 0, ricerca = '';
        function errore(e) {
            switch (e?.code) {
            case 'SPAZIO': return t('Spazio insufficiente. Libera spazio sull’iPad e riprova.', 'Not enough space. Free up space on your iPad and try again.');
            case 'CAMBIATA': return t('La lettura è cambiata. Riaprila dalla Biblioteca.', 'This reading has changed. Open it again in Library.');
            case 'NOME': return t('Scegli un titolo fra 1 e 120 caratteri.', 'Choose a title with 1 to 120 characters.');
            case 'MANCANTE': return t('Non trovo più la lettura. Controlla il cestino.', 'Reading not found. Check the trash.');
            case 'INCOMPLETA': return t('La lettura è incompleta. Verifica le pagine.', 'The reading is incomplete. Check your pages.');
            default: return t('La Biblioteca non è disponibile. Riprova tra poco.', 'Library is unavailable. Try again later.');
            }
        }
        async function chiedi(azione, titolo) {
            const cestino = azione === 'cestino';
            const nuovo = azione === 'nuova';
            const comando = nuovo ? t('Salva sul dispositivo','Save on device') :
                cestino ? t('Sposta nel cestino','Move to trash') : t('Rinomina','Rename');
            const risposta = await window.MappAIModal.open({
                titolo:nuovo ? t('Salva in Biblioteca','Save to Library') : comando,
                icona:cestino ? 'trash-2' : nuovo ? 'book-marked' : 'pencil',
                taglia:'m', invio:false, veloChiude:false,
                sezioni:[{id:'titolo-lettura', etichette:'sopra',
                    testo:cestino ? t('Puoi recuperare la lettura dal cestino. Conferma scrivendo «','To confirm, type “') + titolo + t('».','”.') :
                        nuovo ? t('Foto e testo resteranno nell’app su questo iPad. Chi usa lo stesso profilo potrà aprirli.',
                            'Photos and text will stay on this iPad. Anyone using the same profile can open them.') : '',
                    campi:[{id:'nome', etichetta:cestino ? t('Scrivi il titolo esatto','Type the exact title') :
                        t('Titolo della lettura','Reading title'), valore:cestino ? '' : titolo}]}],
                azioni:[{id:'annulla', etichetta:t('Annulla','Cancel')},
                    {id:'conferma', etichetta:comando, ruolo:cestino ? 'distruttivo' : 'primario'}],
                suApertura(box) {
                    const campo = box.querySelector('[data-campo=nome]');
                    const invia = box.querySelector('[data-azione=conferma]');
                    campo.maxLength = 120;
                    function aggiorna() {
                        invia.disabled = cestino ? campo.value !== titolo : !campo.value.trim();
                    }
                    campo.addEventListener('input', aggiorna);
                    aggiorna();
                    if (!cestino) campo.select();
                }
            });
            if (risposta?.azione !== 'conferma') return null;
            return risposta.valori.nome;
        }
        function iconaAzione(nome, simbolo, azione) {
            const b = bottone('', azione);
            b.append(icona(simbolo));
            b.setAttribute('aria-label', nome);
            b.title = nome;
            return b;
        }
        function chiudi() { apertura++; }
        async function mostra(cestino = false) {
            if (cestino !== cartella) ricerca = '';
            cartella = cestino;
            const chiamata = ++apertura;
            avvisa('');
            const biblioteca = el('div', 'il-biblioteca');
            const barra = el('div', 'il-elenco-testa');
            const titolo = el('h2','',cestino ? t('Cestino','Trash') : t('Le mie letture','My readings'));
            titolo.tabIndex = -1;
            function cartellaLetture(nome, simbolo, eliminati) {
                const b = bottone('', () => { if (cestino !== eliminati) mostra(eliminati); });
                b.className = 'mm-nav__v' + (cestino === eliminati ? ' is-attiva' : '');
                if (cestino === eliminati) b.setAttribute('aria-current','page');
                b.append(icona(simbolo), el('span','mm-nav__t',nome));
                return b;
            }
            elementi.colonna(t('Biblioteca','Library'),
                cartellaLetture(t('Le mie letture','My readings'),'library',false),
                cartellaLetture(t('Cestino','Trash'),'trash-2',true));
            barra.append(titolo);
            const lista = el('div','il-volumi');
            lista.setAttribute('aria-busy','true');
            biblioteca.append(barra, lista);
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
            let occupata = false;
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
                nome.append(el('strong','',s.titolo), el('span','',data + ' · ' + n + ripresa));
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
                    r.append(iconaAzione(t('Rinomina ','Rename ') + s.titolo, 'pencil', () => esegui(async () => {
                        const nome = await chiedi('rinomina',s.titolo);
                        if (!nome || !inVista()) return;
                        await db.rinomina(s, nome);
                        ricerca = '';
                        if (inVista()) mostra();
                    })), iconaAzione(t('Sposta nel cestino ','Move to trash ') + s.titolo, 'trash-2', () => esegui(async () => {
                        const conferma = await chiedi('cestino',s.titolo);
                        if (conferma !== s.titolo || !inVista()) return;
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
                    righe.forEach((r,i) => { r.hidden = !dati[i].titolo.toLocaleLowerCase().includes(q); });
                    nessuna.hidden = righe.some(r => !r.hidden);
                }
                campo.addEventListener('input', filtra);
                filtra();
            } else {
                ricerca = '';
                const vuoto = el('div', 'il-vuoto');
                vuoto.append(icona(cestino ? 'trash-2' : 'book-open'),
                    el('p','',cestino ? t('Il cestino è vuoto.', 'Trash is empty.') :
                        t('Qui troverai le letture che decidi di salvare.', 'Readings you save will appear here.')));
                if (!cestino) vuoto.append(el('p','il-nota',t('Per fotografare un foglio scegli Leggi dal menu in alto.',
                    'Choose Read in the top menu to take a photo.')));
                lista.append(vuoto);
            }
            window.safeCreateIcons?.();
        }
        return { mostra, chiudi, chiedi, errore, db };
    }
    window.MappAIInquadraBiblioteca = { crea };
})();
