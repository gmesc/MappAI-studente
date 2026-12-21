/* Editor nel progetto della lettura. Le modifiche tornano allo stesso
   comando Salva della pagina. Il disegno non cambia i dati delle fonti. */
(function () {
    'use strict';
    const M = window.MappAIInquadraMappaCore;
    function monta({elementi, contenuto, progetto, aggiorna, precedente, ripristina, opzioni, raccolta, testata, raggiungi, avvisa}) {
        const {t,el,bottone,icona,opzione} = elementi;
        const {aree} = raccolta;
        const campi = window.MappAIInquadraCampi.crea({elementi,aree,lingua:opzioni.lingua});
        let aperta = false, tavola, editor, pannello, indicazione, rivedi, centro, bozza = '';
        const annulla = comando(t('Annulla ultima modifica','Undo last change'),'undo-2',()=>{
            ripristina();
            raccolta.dipingi();
            disegna();
        });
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
        function montaTavola() {
            const barra = el('div','il-barra-mappa');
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
            barra.append(pannello,generali);
            indicazione = el('p','il-indicazione');
            indicazione.setAttribute('role','status');
            tavola = window.MappAIInquadraTavola.crea({
                elementi,progetto,cambia,scegli:seleziona,modifica:legami.modifica,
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
            editor.append(tavola.quadro,indicazione,barra);
            indicazione.hidden = true;
            disegna();
        }
        async function esporta(comando) {
            const p = progetto(), v = M.rivedi(p);
            const corpo = el('div','il-assistente');
            corpo.append(el('strong','',p.mappa.centro),
                el('p','',t('Concetti · ','Concepts · ') + (1+p.aree.length+p.voci.length) +
                    t('     Legami · ','     Links · ') + p.mappa.legami.length),
                el('p','',t('La copia contiene i concetti, le descrizioni e i collegamenti con le tue spiegazioni. Le foto, la pagina di testo e l’audio restano esclusi.',
                    'The copy contains concepts, descriptions, links and your explanations. Photos, page text and audio are excluded.')));
            const incompleti = new Set([...v.senzaParole,...v.senzaSpiegazione]).size;
            if (v.libere.length || incompleti) corpo.append(el('p','il-aiuto',
                t('Parole libere · ','Unlinked words · ') + v.libere.length +
                t('     Legami da completare · ','     Incomplete links · ') + incompleti +
                t('. Puoi tornare a Rivedi o esportare così.', '. You can go back to Review or export as is.')));
            corpo.append(el('p','',t('Scegli una posizione in File. Il docente può aprire la cartella con «Importa dal Vault».',
                'Choose a location in Files. Your teacher can open the folder with Import from Vault.')));
            const r = await aree.finestra(t('Esporta la mappa','Export map'),'folder-output',corpo,
                {conferma:t('Esporta cartella','Export folder')});
            if (r?.azione !== 'ok' || !aperta) return;
            comando.disabled = true;
            try {
                const fatto = await window.MappAIInquadraEsporta.esporta(window.MappAIStudenteFS.plugin('Inquadra'),p);
                if (fatto && aperta) window.showToast?.(t('Cartella esportata','Folder exported'),'success');
            } catch (_) {
                if (aperta) avvisa(t('Non riesco a esportare la cartella. Riprova su iPad o salva la lettura in Biblioteca.',
                    'Could not export the folder. Try again on iPad or save the reading to Library.'));
            } finally { comando.disabled = false; }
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
            pannello.replaceChildren(descrivi,collega,azioneBarra(t('Sposta','Move'),'move',()=>sposta(id)));
            if (n.tipo==='parola') pannello.append(azioneBarra(t('Fonte','Source'),'book-open',()=>{
                const v = progetto().voci.find(v=>v.id===id);
                const fonte = v.fonti[0];
                raggiungi(fonte);
            }));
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
        return {avvia, chiudi, aperta:()=>aperta, annulla, sospendi, distruggi};
    }
    window.MappAIInquadraMappa = {monta};
})();
