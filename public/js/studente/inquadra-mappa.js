/* Editor nel progetto della lettura. Le modifiche tornano allo stesso
   comando Salva della pagina. Il disegno non cambia i dati delle fonti. */
(function () {
    'use strict';
    const M = window.MappAIInquadraMappaCore;
    function monta({elementi, contenuto, pagine, progetto, aggiorna, precedente, ripristina, opzioni, raccolta, testata, raggiungi, avvisa}) {
        const {t,el,bottone,icona,opzione} = elementi;
        const {aree} = raccolta;
        const campi = window.MappAIInquadraCampi.crea({elementi,aree,lingua:opzioni.lingua});
        let aperta = false, tavola, editor, pannello, indicazione, rivedi, centro, bozza = '';
        const annulla = comando(t('Annulla ultima modifica','Undo last change'),'undo-2',()=>{
            ripristina();
            raccolta.dipingi();
            disegna();
        });
        const etichette = comando(t('Parole dei legami','Linking words'),'tag',()=>{
            const visibili = etichette.getAttribute('aria-pressed') !== 'true';
            etichette.setAttribute('aria-pressed',String(visibili));
            editor.classList.toggle('il-senza-etichette',!visibili);
        });
        etichette.setAttribute('aria-pressed','true');
        function sospendi() { centro?.sospendi(); }
        const indice = window.MappAIInquadraIndice.crea({elementi,progetto,cambia,aree,seleziona,raggiungi,sospendi});
        function comando(nome, simbolo, azione) {
            const b = bottone('',azione);
            b.append(icona(simbolo));
            b.setAttribute('aria-label',nome);
            b.title = nome;
            return b;
        }
        function cambia(p,id) {
            if (progetto() === p) return;
            aggiorna(p);
            raccolta.dipingi();
            if (aperta) disegna(id);
        }
        async function guida(prima) {
            const corpo = el('div','il-assistente');
            const legenda = el('div','il-filtri');
            const nuova = bottone(t('Nuova area','New area'), async () => {
                if (await aree.area()) { elenca(); raccolta.dipingi(); }
            });
            const nota = el('p','il-aiuto',t('Le parole si dispongono vicino alla loro area. Sarai tu a collegarle.',
                'Keywords are placed near their area. You choose how to connect them.'));
            let creaRami = false;
            const rami = opzione(t('Collega le aree al centro','Link areas to the center'), false, v=>{creaRami=v;});
            corpo.append(el('strong','',progetto().mappa.centro),nota,legenda,nuova,rami);
            function elenca() {
                legenda.replaceChildren();
                for (const area of progetto().aree) {
                    const b = aree.chip(area.id,async () => {
                        if (await aree.area(area)) { elenca(); raccolta.dipingi(); }
                    });
                    b.title = t('Modifica area ','Edit area ') + area.nome;
                    b.append(icona('pencil'));
                    legenda.append(b);
                }
                nuova.hidden = !aree.libera();
                rami.hidden = !progetto().aree.some(a => !progetto().mappa.legami.some(l => l.target===a.id && !l.isCross));
                if (corpo.isConnected) window.safeCreateIcons?.();
            }
            elenca();
            const r = await aree.finestra(t('Quali aspetti vuoi raccontare?','Which topics would you like to explore?'),
                'palette',corpo,{conferma:prima?t('Apri mappa','Open map'):t('Fatto','Done'),
                    annulla:t('Lo decido dopo','Decide later')});
            if (r?.azione==='ok' && creaRami) cambia(M.rami(progetto()));
            if (aperta) disegna();
        }
        function avvia() {
            if (aperta) return;
            avvisa('');
            aperta = true;
            editor = el('section','il-laboratorio');
            editor.classList.toggle('il-senza-etichette',etichette.getAttribute('aria-pressed')==='false');
            contenuto.classList.add('il-in-mappa');
            contenuto.append(editor);
            testata();
            if (progetto().mappa) montaTavola();
            else chiediCentro();
        }
        // Il primo passo resta dentro la mappa. La testata è disponibile
        // anche prima di decidere il centro e nessun nodo nasce per il solo accesso.
        function chiediCentro() {
            const f = campi.modulo();
            centro = f;
            const titolo = f.campo(t('Concetto centrale','Central concept'),bozza);
            titolo.addEventListener('input', () => {
                if (!titolo.readOnly) bozza = titolo.value;
            });
            const avanti = bottone(t('Avanti','Next'), () => {
                if (avanti.disabled || !aperta || centro !== f) return;
                f.chiudi();
                centro = null;
                bozza = '';
                cambia(M.centro(progetto(),titolo.value));
                editor.replaceChildren();
                montaTavola();
                guida(true);
            }, 'il-primario');
            titolo.addEventListener('keydown', e => {
                if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); avanti.click(); }
            });
            f.prepara(() => !!titolo.value.trim(),avanti);
            const inizio = el('div','il-centro-mappa');
            inizio.append(el('h2','',t('Di che cosa parla il foglio?','What is the page about?')), f.corpo, avanti);
            editor.append(inizio);
            disegna();
        }
        function azioneBarra(nome,simbolo,azione,classe='') {
            const b = bottone('',azione,'il-azione-barra '+classe);
            b.append(icona(simbolo),el('span','',nome));
            b.title = nome;
            return b;
        }
        const barra = el('div','il-barra-mappa');
        function montaTavola() {
            const generali = el('div','il-azioni-mappa');
            generali.setAttribute('role','group');
            generali.setAttribute('aria-label',t('Azioni della mappa','Map actions'));
            const parole = azioneBarra(t('Parole','Keywords'),'tags',async () => {
                await raccolta.elenco();
                if (aperta) disegna();
            });
            const macro = azioneBarra(t('Aree','Areas'),'palette',()=>guida(false));
            const revisione = azioneBarra(t('Rivedi','Review'),'list-checks',()=>legami.rivedi());
            rivedi = revisione.querySelector('span');
            const copia = comando(t('Esporta','Export'),'share',()=>esporta(copia));
            generali.append(macro,parole,revisione,copia);
            pannello = el('div','il-pannello-nodo');
            pannello.setAttribute('role','group');
            pannello.setAttribute('aria-label',t('Azioni del nodo','Node actions'));
            indicazione = el('p','il-indicazione');
            indicazione.setAttribute('role','status');
            tavola = window.MappAIInquadraTavola.crea({
                elementi,progetto,cambia,etichette,scegli:seleziona,modifica:legami.modifica,
                aggancia(n, vicino) {
                    const l = progetto().mappa.legami.find(l=>l.target===n.id && l.source===vicino.id);
                    if (l) return legami.modifica(l);
                    return legami.collega(n.id,vicino.id);
                },
                anteprima(n,vicino) {
                    if (!vicino) { indicazione.hidden=true; return; }
                    indicazione.hidden = false;
                    const lv = vicino.level == null ? '' : t(' · Livello ',' · Level ') + (vicino.level + 1);
                    indicazione.textContent = n.id === M.RADICE ? t('Il centro non può diventare un ramo.', 'The center cannot be a branch.') :
                        vicino.label + ' → ' + n.label + lv;
                }
            });
            barra.append(pannello,tavola.vista,generali);
            editor.append(tavola.quadro,indicazione);
            indicazione.hidden = true;
            disegna();
        }
        async function scegliFormato(p) {
            const corpo = el('div','il-assistente il-esporta');
            const gruppo = el('div','il-formati');
            gruppo.setAttribute('role','radiogroup');
            gruppo.setAttribute('aria-label',t('Formato','Format'));
            let formato = 'mappa', ok;
            const pdf = t('Esporta PDF','Export PDF');
            function scelta(id,simbolo,nome,descrizione) {
                const riga = el('label','il-formato');
                const opzione = el('input'), testo = el('span'), aiuto = el('span','il-aiuto',descrizione);
                opzione.type = 'radio';
                opzione.name = 'il-formato';
                opzione.checked = formato===id;
                aiuto.id = 'il-aiuto-'+id;
                opzione.setAttribute('aria-label',nome);
                opzione.setAttribute('aria-describedby',aiuto.id);
                opzione.addEventListener('change',()=>{
                    formato = id;
                    ok.textContent = id==='vault' ? t('Esporta cartella','Export folder') : pdf;
                    riepilogo.textContent = id==='foglio' ?
                        t('Pagine fotografate incluse · ','Photographed pages included · ')+pagine().length : conteggi;
                });
                testo.append(el('b','',nome),aiuto);
                riga.append(icona(simbolo),testo,opzione);
                gruppo.append(riga);
            }
            scelta('mappa','network',t('Mappa in PDF','Map PDF'),
                t('Tutti i livelli, le descrizioni e i legami con le tue spiegazioni.',
                  'All levels, descriptions, links and your explanations.'));
            scelta('foglio','highlighter',t('PDF sottolineato','Highlighted PDF'),
                t('Include tutte le pagine fotografate con le tue evidenziazioni.',
                  'Includes all photographed pages with your highlights.'));
            scelta('vault','folder-output',t('Cartella del Vault','Vault folder'),
                t('Mappa modificabile in Docente. Foto e audio esclusi.',
                  'Editable map for Teacher. No photos or audio.'));
            const v = M.rivedi(p);
            const incompleti = new Set([...v.senzaParole,...v.senzaSpiegazione]).size;
            const conteggi = t('Concetti ','Concepts ') + (1+p.aree.length+p.voci.length) +
                t(' · Legami ',' · Links ') + p.mappa.legami.length +
                (v.libere.length ? t(' · Parole libere ',' · Unlinked words ')+v.libere.length : '') +
                (incompleti ? t(' · Legami da completare ',' · Incomplete links ')+incompleti : '');
            const riepilogo = el('p','il-aiuto',conteggi);
            riepilogo.setAttribute('role','status');
            corpo.append(el('strong','',p.mappa.centro),gruppo,riepilogo);
            const r = await aree.finestra(t('Esporta','Export'),'share',corpo,{
                conferma:pdf, pronta(box) { ok = box.querySelector('[data-azione=ok]'); }
            });
            return r?.azione==='ok' ? formato : null;
        }
        async function esporta(comando) {
            const p = progetto();
            const formato = await scegliFormato(p);
            if (!formato || !aperta || !comando.isConnected || p!==progetto()) return;
            comando.disabled = true;
            comando.setAttribute('aria-busy','true');
            avvisa('');
            try {
                if (formato==='vault') {
                    const fatto = await window.MappAIInquadraEsporta.esporta(window.MappAIStudenteFS.plugin('Inquadra'),p);
                    if (fatto && aperta) window.showToast?.(t('Cartella esportata','Folder exported'),'success');
                    return;
                }
                const pdf = await import('./inquadra-pdf.js');
                const attiva = () => aperta && comando.isConnected && p===progetto();
                if (!attiva()) return;
                const copia = formato==='foglio' ? await pdf.sottolineato(p,pagine(),attiva) :
                    await pdf.mappa(p,contenuto.dataset.nodi,t);
                if (attiva()) await pdf.condividi(copia,formato==='foglio' ?
                    t('Lettura sottolineata','Highlighted reading') : t('Mappa','Map'),attiva);
            } catch (e) {
                if (aperta && comando.isConnected && e?.name!=='AbortError') avvisa(formato==='vault' ?
                    t('Non riesco a esportare la cartella. Riprova su iPad o salva la lettura in Biblioteca.',
                      'Could not export the folder. Try again on iPad or save the reading to Library.') :
                    t('Non riesco a esportare il PDF. Controlla lo spazio disponibile e riprova.',
                      'Could not export the PDF. Check the available storage and try again.'));
            } finally {
                comando.disabled = false;
                comando.removeAttribute('aria-busy');
            }
        }
        function disegna(id) {
            if (!aperta) return;
            indice.disegna();
            annulla.disabled = !precedente();
            if (!tavola) { window.safeCreateIcons?.(); return; }
            tavola.disegna();
            const v = M.rivedi(progetto());
            const n = v.libere.length + new Set([...v.senzaParole,...v.senzaSpiegazione]).size;
            rivedi.textContent = t('Rivedi','Review') + (n ? ' · '+n : '');
            seleziona(id);
        }
        function seleziona(id) {
            indice.indica(id);
            tavola.seleziona(id);
            if (!id) {
                pannello.replaceChildren();
                window.safeCreateIcons?.();
                return;
            }
            tavola.trova(id);
            const n = M.trova(progetto(),id);
            const descrivi = azioneBarra(t('Descrivi','Describe'),'notebook-pen',()=>legami.descrivi(id));
            const collega = azioneBarra(t('Collega','Link'),'link',()=>legami.collega(id),'il-primario');
            collega.disabled = progetto().aree.length + progetto().voci.length === 0;
            pannello.replaceChildren(descrivi,collega);
            if (n.tipo==='parola') pannello.append(azioneBarra(t('Fonte','Source'),'book-open',()=>{
                const v = progetto().voci.find(v=>v.id===id);
                const fonte = v.fonti[0];
                raggiungi(fonte);
            }));
            pannello.append(azioneBarra(t('Sposta','Move'),'move',()=>sposta(id)));
            window.safeCreateIcons?.();
        }
        function sposta(id) {
            const n = tavola.nodo(id);
            const opzioni = [[t('Sinistra','Left'),'arrow-left',-60,0],[t('Alto','Up'),'arrow-up',0,-60],
                [t('Basso','Down'),'arrow-down',0,60],[t('Destra','Right'),'arrow-right',60,0]];
            pannello.replaceChildren();
            for (const [nome,simbolo,dx,dy] of opzioni) {
                const b = comando(nome,simbolo,()=>{
                    cambia(M.sposta(progetto(),id,n.x+dx,n.y+dy),id);
                    sposta(id);
                    pannello.querySelector('[aria-label="' + nome + '"]')?.focus();
                });
                pannello.append(b);
            }
            pannello.append(bottone(t('Fine','Done'),()=>seleziona(id)));
            window.safeCreateIcons?.();
        }
        function distruggi() {
            if (!aperta) return;
            aperta = false;
            centro?.chiudi();
            centro = null;
            tavola?.chiudi();
            tavola = null;
            editor.remove();
            barra.replaceChildren();
        }
        function chiudi() {
            if (!aperta) return false;
            distruggi();
            contenuto.classList.remove('il-in-mappa');
            elementi.colonna();
            testata();
            raccolta.dipingi();
            return true;
        }
        const legami = window.MappAIInquadraLegami.crea({elementi,campi,aree,progetto,cambia,seleziona});
        return {avvia, chiudi, aperta:()=>aperta, annulla, barra, sospendi, distruggi};
    }
    window.MappAIInquadraMappa = {monta};
})();
