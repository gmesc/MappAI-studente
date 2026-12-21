/* Editor nel progetto della lettura. Le modifiche tornano allo stesso
   comando Salva della pagina. Il disegno non cambia i dati delle fonti. */
(function () {
    'use strict';
    const M = window.MappAIInquadraMappaCore;
    function monta({elementi, contenuto, progetto, aggiorna, opzioni, raccolta, ferma, testata, raggiungi, avvisa}) {
        const {t,el,bottone,icona,opzione} = elementi;
        const {aree,comandi} = raccolta;
        const campi = window.MappAIInquadraCampi.crea({elementi,aree,lingua:opzioni.lingua});
        const apri = bottone(t('Mappa','Map'), avvia);
        apri.prepend(icona('network'));
        comandi.append(apri);
        let aperta = false, tavola, editor, pannello, indicazione, annulla, rivedi;
        const cronologia = [];
        function comando(nome, simbolo, azione) {
            const b = bottone('',azione);
            b.append(icona(simbolo));
            b.setAttribute('aria-label',nome);
            b.title = nome;
            return b;
        }
        function cambia(p,id) {
            if (progetto() === p) return;
            if (progetto().mappa) {
                cronologia.push(progetto());
                if (cronologia.length > 30) cronologia.shift();
            }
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
            cronologia.length = 0;
            if (aperta) disegna();
        }
        async function avvia() {
            if (aperta) return;
            ferma();
            avvisa('');
            if (!progetto().mappa) {
                const f = campi.modulo();
                const titolo = f.campo(t('Concetto centrale','Central concept'),'');
                const ok = await f.apri(t('Di che cosa parla il foglio?','What is the page about?'),'network',t('Avanti','Next'),
                    () => !!titolo.value.trim(),{annulla:t('Lo decido dopo','Decide later')});
                if (!ok) return;
                cambia(M.centro(progetto(),titolo.value));
                await guida(true);
            }
            aperta = true;
            editor = el('section','il-laboratorio');
            contenuto.classList.add('il-in-mappa');
            contenuto.append(editor);
            testata();
            const barra = el('div','il-barra-mappa');
            const foglio = bottone(t('Foglio','Page'), chiudi);
            foglio.prepend(icona('arrow-left'));
            const parole = bottone(t('Parole','Keywords'),async () => {
                await raccolta.elenco();
                cronologia.length = 0;
                if (aperta) disegna();
            });
            const macro = bottone(t('Aree','Areas'),()=>guida(false));
            rivedi = bottone(t('Rivedi','Review'),()=>legami.rivedi());
            annulla = comando(t('Annulla ultima modifica','Undo last change'),'undo-2',()=>{
                if (!cronologia.length) return;
                aggiorna(cronologia.pop());
                raccolta.dipingi();
                disegna();
            });
            const copia = bottone(t('Esporta','Export'),()=>esporta(copia));
            copia.prepend(icona('folder-output'));
            barra.append(foglio,macro,parole,rivedi,copia,annulla);
            const scala = el('div','il-zoom-mappa');
            scala.append(comando(t('Riduci','Zoom out'),'minus',()=>tavola.zoom(-.15)),
                comando(t('Vista iniziale','Initial view'),'scan',()=>tavola.zoom(0)),
                comando(t('Ingrandisci','Zoom in'),'plus',()=>tavola.zoom(.15)),
                comando(t('Riordina i nodi','Arrange nodes'),'layout-dashboard',()=>cambia(M.riordina(progetto()))));
            barra.append(scala);
            pannello = el('div','il-pannello-nodo');
            indicazione = el('p','il-indicazione');
            indicazione.setAttribute('role','status');
            tavola = window.MappAIInquadraTavola.crea({
                elementi,progetto,cambia,scegli:n=>seleziona(n.id),modifica:legami.modifica,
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
            editor.append(barra,tavola.tavola,indicazione,pannello);
            indicazione.hidden = true;
            disegna();
            foglio.focus({preventScroll:true});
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
            tavola.disegna();
            annulla.disabled = !cronologia.length;
            const v = M.rivedi(progetto());
            const n = v.libere.length + new Set([...v.senzaParole,...v.senzaSpiegazione]).size;
            rivedi.textContent = t('Rivedi','Review') + (n ? ' · '+n : '');
            seleziona(id);
        }
        function seleziona(id) {
            tavola.seleziona(id);
            if (!id) {
                pannello.replaceChildren(el('p','il-aiuto',t('Tocca un nodo per descriverlo o collegarlo. Trascinalo su un altro per creare un ramo.',
                    'Tap a concept to describe or link it. Drag onto another to create a branch.')));
                window.safeCreateIcons?.();
                return;
            }
            tavola.trova(id);
            const n = M.trova(progetto(),id);
            const nome = el('strong','',n.label);
            nome.title = n.label;
            const descrivi = bottone(t('Descrivi','Describe'),()=>legami.descrivi(id));
            const collega = bottone(t('Collega','Link'),()=>legami.collega(id),'il-primario');
            collega.disabled = progetto().aree.length + progetto().voci.length === 0;
            pannello.replaceChildren(nome,descrivi,collega,bottone(t('Sposta','Move'),()=>sposta(id)));
            if (n.tipo==='parola') pannello.append(bottone(t('Fonte','Source'),()=>{
                const v = progetto().voci.find(v=>v.id===id);
                const fonte = v.fonti[0];
                chiudi();
                raggiungi(fonte);
            }));
            pannello.append(comando(t('Deseleziona','Deselect'),'x',()=>seleziona()));
            window.safeCreateIcons?.();
        }
        function sposta(id) {
            const n = M.vista(progetto()).nodi.find(n=>n.id===id);
            const opzioni = [[t('Sinistra','Left'),'arrow-left',-60,0],[t('Alto','Up'),'arrow-up',0,-60],
                [t('Basso','Down'),'arrow-down',0,60],[t('Destra','Right'),'arrow-right',60,0]];
            pannello.replaceChildren(el('strong','',n.label));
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
        function chiudi() {
            if (!aperta) return false;
            aperta=false;
            cronologia.length = 0;
            tavola.chiudi();
            editor.remove();
            contenuto.classList.remove('il-in-mappa');
            testata();
            raccolta.dipingi();
            apri.focus({preventScroll:true});
            return true;
        }
        const legami = window.MappAIInquadraLegami.crea({elementi,campi,aree,progetto,cambia,seleziona});
        return {chiudi, aperta:()=>aperta, distruggi() { if (aperta) tavola.chiudi(); }};
    }
    window.MappAIInquadraMappa = {monta};
})();
