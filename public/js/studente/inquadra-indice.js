/* Indice delle evidenziature nella colonna di Mappa. Il titolo del nodo
   può cambiare, ogni pulsante di pagina continua a usare la propria fonte. */
(function () {
    'use strict';
    const K = window.MappAIInquadraParoleCore;
    function crea({elementi, progetto, cambia, aree, seleziona, raggiungi, sospendi}) {
        const {t, el, bottone, icona, colonna} = elementi;
        const voci = new Map();
        async function modifica(v) {
            sospendi();
            const prima = progetto();
            // L'area eventualmente creata e la nuova parola entrano insieme
            // nella cronologia soltanto quando si conferma la finestra.
            let bozza = prima, area = v.area, ok;
            const legenda = window.MappAIInquadraAree.crea({
                elementi, progetto:()=>bozza, aggiorna:p=>{bozza=p;}
            });
            const corpo = el('div','il-assistente');
            const parola = t('Parola chiave','Keyword');
            const campo = aree.oggetto(parola,v.titolo);
            const etichetta = el('label','',parola);
            etichetta.append(campo);
            const riga = el('div','il-filtri');
            const nuova = bottone(t('Nuova area','New area'),async ()=>{
                const id = await legenda.area();
                if (id) scegli(id);
            });
            nuova.prepend(icona('plus'));
            function scegli(id) {
                area = id;
                const menu = legenda.menuArea({
                    nome:t('Area di ','Area for ')+v.titolo, valore:area, soloSimboli:true, seleziona:scegli
                });
                const nome = K.tema(bozza,area)?.nome || aree.senza;
                nuova.disabled = !legenda.libera();
                riga.replaceChildren(menu.contenitore,el('span','il-nome-area',nome),nuova);
                if (riga.isConnected) {
                    controlla();
                    window.safeCreateIcons?.();
                    menu.trigger.focus({preventScroll:true});
                }
            }
            scegli(area);
            corpo.append(etichetta,el('div','',t('Area tematica','Thematic area')),riga);
            const valida = () => campo.value.trim() && (bozza !== prima || area !== v.area || campo.value.trim() !== v.titolo);
            const controlla = () => { ok.disabled = !valida(); };
            const esito = await aree.finestra(t('Modifica','Edit'),'pencil',corpo,{
                conferma:t('Aggiorna','Update'),
                pronta(box) {
                    ok = box.querySelector('[data-azione=ok]');
                    campo.addEventListener('input',controlla);
                    controlla();
                    campo.focus();
                    campo.select();
                }
            });
            if (esito?.azione !== 'ok' || !valida() || progetto() !== prima) return;
            cambia(K.modifica(bozza,v.id,{titolo:campo.value,area}),v.id);
            voci.get(v.id)?.chip.focus({preventScroll:true});
        }
        function voce(v, nome) {
            const riga = el('div','il-voce-mappa');
            const parola = progetto().mappa ? bottone(v.titolo,()=>seleziona(v.id),'il-parola-mappa') :
                el('span','il-parola-mappa',v.titolo);
            const testo = el('div','il-origini');
            testo.append(parola);
            for (const [i,f] of v.fonti.entries()) {
                const pagina = f.pagina+1;
                const vai = bottone('p.'+pagina,()=>raggiungi(f),'il-pagina-fonte');
                const etichetta = t('Mostra ','Show ')+v.titolo+t(' a pagina ',' on page ')+pagina;
                vai.setAttribute('aria-label',etichetta);
                if (v.fonti.length>1) vai.setAttribute('aria-description',
                    t('Rimando ','Reference ')+(i+1)+t(' di ',' of ')+v.fonti.length);
                vai.title = etichetta;
                testo.append(vai);
            }
            const stile = K.stile(progetto(),v.area);
            const chip = bottone('',()=>modifica(v),'il-chip');
            chip.style.setProperty('--evidenziatore',stile.hex);
            chip.append(icona(stile.icona));
            chip.setAttribute('aria-label',t('Modifica ','Edit ')+v.titolo);
            chip.setAttribute('aria-description',nome);
            chip.setAttribute('aria-haspopup','dialog');
            chip.title = nome;
            riga.append(testo,chip);
            voci.set(v.id,{parola,chip});
            return riga;
        }
        function disegna() {
            const p = progetto();
            voci.clear();
            const elenco = el('div','il-indice-mappa');
            for (const {id,nome} of [...p.aree,{id:'',nome:aree.senza}]) {
                const parole = K.filtra(p,id);
                if (!parole.length) continue;
                const gruppo = el('div','il-gruppo-parole');
                gruppo.setAttribute('role','group');
                gruppo.setAttribute('aria-label',nome);
                gruppo.append(...parole.map(v=>voce(v,nome)));
                elenco.append(gruppo);
            }
            if (!p.voci.length) elenco.append(el('p','il-aiuto',t(
                'Nessuna parola chiave.',
                'No keywords yet.')));
            colonna(t('Parole chiave','Keywords'),elenco);
        }
        function indica(id) {
            for (const [k,{parola}] of voci) parola.setAttribute('aria-pressed',String(k===id));
            voci.get(id)?.parola.scrollIntoView({block:'nearest',inline:'nearest'});
        }
        return {disegna,indica};
    }
    window.MappAIInquadraIndice = {crea};
})();
