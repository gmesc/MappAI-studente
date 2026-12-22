/* Il selettore usa le voci locali rese disponibili da iPadOS al lettore. */
(function () {
    'use strict';
    const esempi = {
        it:'Questa è la voce che leggerà le tue pagine.',
        en:'This voice will read your pages aloud.',
        de:'Diese Stimme liest deine Seiten vor.',
        fr:'Cette voix lira tes pages.'
    };
    const lingue = [['it','Italiano'],['en','English'],['de','Deutsch'],['fr','Français']];

    function monta({el,t,bottone,scelta}, linguaDocumento) {
        const V = window.MappAIInquadraVoce;
        const sintesi = window.speechSynthesis;
        const plugin = V.nativo();
        let versione = 0;
        let lingua = linguaDocumento || t('it','en');
        let inAscolto = false;
        const corpo = el('div','il-voci');
        const riga = el('label','il-opzione');
        const opzioni = el('select');
        const titolo = t('Voce di lettura','Reading voice');
        riga.append(el('span','',titolo),opzioni);
        const esempio = bottone(t('Ascolta un esempio','Play a sample'), () => {
            stato.textContent = '';
            if (inAscolto) voce.ferma();
            else voce.ascolta([{testo:esempi[lingua] || esempi[t('it','en')]}],lingua,1);
        });
        const stato = el('p','il-stato-voce');
        stato.setAttribute('role','status');
        const voce = V.crea({sintesi, Pronuncia:window.SpeechSynthesisUtterance, segui() {},
            stato(esito) {
                inAscolto = esito === 'legge';
                esempio.textContent = inAscolto ? t('Ferma esempio','Stop sample') : t('Ascolta un esempio','Play a sample');
            },
            errore() {
                stato.textContent = t('Non riesco a riprodurre la voce.','Could not play this voice.');
            }
        });
        if (!linguaDocumento) corpo.append(scelta(t('Lingua della voce','Voice language'),lingue,lingua,id => {
            voce.ferma();
            lingua = id;
            aggiorna();
        }));
        corpo.append(riga,esempio,stato);

        async function aggiorna() {
            const corrente = ++versione;
            let disponibili;
            if (plugin) {
                opzioni.disabled = esempio.disabled = true;
                try { disponibili = (await plugin.vociLocali({lingua})).voci; }
                catch (_) { disponibili = []; }
                if (corrente !== versione) return;
            } else disponibili = V.locali(sintesi,lingua);
            opzioni.replaceChildren(new Option(t('Automatica','Automatic'),''));
            const presi = new Set();
            for (const v of disponibili) {
                const id = V.identificatore(v);
                if (presi.has(id)) continue;
                presi.add(id);
                const qualita = v.qualita === 'premium' ? ' · Premium' :
                    v.qualita === 'enhanced' ? t(' · Migliorata',' · Enhanced') : '';
                opzioni.append(new Option(v.name + ' · ' + v.lang + qualita,id));
            }
            const scelta = V.preferita(lingua);
            opzioni.value = presi.has(scelta) ? scelta : '';
            opzioni.disabled = !disponibili.length;
            esempio.disabled = !disponibili.length || (!plugin && !window.SpeechSynthesisUtterance);
            const mancante = scelta && opzioni.value === '';
            stato.textContent = disponibili.length ? (mancante ?
                t('La voce scelta non è più disponibile. Uso una voce locale automatica.',
                  'The selected voice is unavailable. Using an automatic local voice.') : '') :
                t('Nessuna voce locale per questa lingua. Controlla le voci nelle impostazioni dell’iPad.',
                  'No local voice for this language. Check voices in iPad Settings.');
        }

        opzioni.addEventListener('change', () => {
            voce.ferma();
            stato.textContent = '';
            V.scegli(lingua,opzioni.value);
        });
        function riapri() { if (!document.hidden) aggiorna(); }
        document.addEventListener('visibilitychange',riapri);
        sintesi?.addEventListener?.('voiceschanged',aggiorna);
        aggiorna();
        return {corpo, chiudi() {
            voce.ferma();
            versione++;
            document.removeEventListener('visibilitychange',riapri);
            sintesi?.removeEventListener?.('voiceschanged',aggiorna);
        }};
    }

    window.MappAIInquadraSceltaVoce = {monta};
})();
