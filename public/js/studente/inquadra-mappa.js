/* L’editor modifica il progetto della lettura. Il lettore conserva ogni
   modifica confermata insieme alle parole e ai rimandi alla fonte. */
(function () {
    'use strict';
    const M = window.MappAIInquadraMappaCore;
    function monta({elementi, contenuto, progetto, aggiorna, precedente, ripristina, opzioni, raccolta, testata, raggiungi, avvisa}) {
        const {t,el,bottone,icona} = elementi;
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
        function sospendi() { centro?.sospendi(); tavola?.interrompi(); }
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
            corpo.append(el('strong','',progetto().mappa.centro),nota,legenda,nuova);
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
                if (corpo.isConnected) window.safeCreateIcons?.();
            }
            elenca();
            await aree.finestra(t('Quali aspetti vuoi raccontare?','Which topics would you like to explore?'),
                'palette',corpo,{conferma:prima?t('Apri mappa','Open map'):t('Fatto','Done'),
                    annulla:t('Lo decido dopo','Decide later')});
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
            generali.append(macro,parole,revisione);
            pannello = el('div','il-pannello-nodo');
            pannello.setAttribute('role','group');
            pannello.setAttribute('aria-label',t('Azioni del nodo','Node actions'));
            indicazione = el('p','il-indicazione');
            indicazione.setAttribute('role','status');
            tavola = window.MappAIInquadraTavola.crea({
                elementi,progetto,cambia,etichette,scegli:seleziona,modifica:legami.modifica,
                aggancia(n, vicino, dallaCatena) {
                    const da = dallaCatena ? n : vicino, a = dallaCatena ? vicino : n;
                    const l = progetto().mappa.legami.find(l=>l.source===da.id && l.target===a.id);
                    if (l) return legami.modifica(l);
                    return legami.collega(n.id,vicino.id,undefined,dallaCatena);
                },
                anteprima(n,vicino,dallaCatena) {
                    if (dallaCatena) {
                        indicazione.hidden=false;
                        indicazione.textContent=vicino ? n.label+' → '+vicino.label :
                            t('Tocca il secondo nodo','Tap the second concept');
                        return;
                    }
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
            const descrivi = azioneBarra(t('Descrivi','Describe'),'notebook-pen',()=>legami.descrivi(id));
            const collega = azioneBarra(t('Collega','Link'),'link',()=>legami.collega(id),'il-primario');
            collega.disabled = progetto().aree.length + progetto().voci.length === 0;
            pannello.replaceChildren(descrivi,collega,azioneBarra(t('Sposta','Move'),'move',()=>sposta(id)));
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
        function collegaAree() { cambia(M.rami(progetto())); }
        const legami = window.MappAIInquadraLegami.crea({elementi,campi,aree,progetto,cambia,seleziona,
            stile:()=>contenuto.dataset.nodi});
        return {avvia, chiudi, collegaAree, aperta:()=>aperta, annulla, barra, sospendi, distruggi};
    }
    window.MappAIInquadraMappa = {monta};
})();
