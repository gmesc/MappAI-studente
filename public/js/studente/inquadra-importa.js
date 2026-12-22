/* Consegna alla Biblioteca soltanto documenti interi. La sorgente vive in File. */
(function () {
    'use strict';
    function crea({elementi, db, plugin, filtri, linguaIniziale}) {
        const {t, scelta} = elementi;
        const Camera = window.MappAIInquadraCamera;
        let inCorso, lingua;
        async function scegliLingua() {
            let sceltaLingua = lingua || linguaIniziale();
            const campo = scelta(t('Lingua del PDF','PDF language'),
                [['it','Italiano'],['de','Deutsch'],['fr','Français'],['en','English']],
                sceltaLingua, id => { sceltaLingua = id; });
            const esito = await window.MappAIModal.open({
                titolo:t('Importa PDF','Import PDF'), icona:'file-up', taglia:'s',
                sezioni:[{id:'pdf', testo:t('Lingua per l’ascolto e il riconoscimento.','Language for reading aloud and text recognition.')}],
                azioni:[{id:'annulla',etichetta:t('Annulla','Cancel')},
                    {id:'file',etichetta:t('Scegli da File','Choose from Files'),ruolo:'primario'}],
                suApertura(box) { box.querySelector('.mm-body').append(campo); }
            });
            if (esito?.azione === 'file') return sceltaLingua;
        }
        async function avvia(stato, inVista) {
            if (inCorso) return;
            const operazione = {scrive:false, stato};
            inCorso = operazione;
            const attiva = () => inCorso === operazione && inVista();
            try {
                const nuova = await scegliLingua();
                if (!nuova || !attiva()) return;
                lingua = nuova;
                stato(t('Scelta e preparazione del PDF…','Choosing and preparing the PDF…'),true);
                const lettura = await Camera.importaPDF(plugin(), lingua, (n, totale) => {
                    if (attiva()) stato(t('Pagina ','Page ') + n + ' / ' + totale,true);
                }, filtri());
                if (!lettura || !attiva()) return;
                const {pagine} = lettura;
                try {
                    for (const p of pagine) window.MappAIInquadraCore.pagina(p.dati);
                } catch (_) { throw {code:'PDF_ILLEGGIBILE'}; }
                const titolo = (lettura.titolo || '').trim().slice(0,120) || t('Lettura PDF','PDF reading');
                operazione.scrive = true;
                stato(t('Archiviazione in Biblioteca…','Saving to Library…'),false);
                const progetto = window.MappAIInquadraParoleCore.nuovo();
                const scheda = await db.salva({titolo, pagine, lingua, progetto});
                if (attiva()) return {scheda, pagine, progetto};
            } finally {
                if (inCorso === operazione) {
                    inCorso = null;
                    stato('',false);
                }
            }
        }
        function annulla() {
            if (!inCorso || inCorso.scrive) return false;
            const {stato} = inCorso;
            inCorso = null;
            Camera.annulla();
            stato('',false);
            return true;
        }
        return {avvia, annulla, scrive: () => !!inCorso?.scrive};
    }
    window.MappAIInquadraImporta = {crea};
})();
