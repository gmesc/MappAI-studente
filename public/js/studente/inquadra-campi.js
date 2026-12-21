/* Un'etichetta, un campo standard, dettatura esplicita e riascolto. La
   trascrizione in corso è provvisoria finché l'allievo non la conclude. */
(function () {
    'use strict';
    const D = window.MappAIInquadraDettatura;
    function crea({elementi, aree, lingua}) {
        const {t,el,bottone,icona} = elementi;
        function modulo() {
            const corpo = el('div','il-modulo');
            const nota = el('p','il-esito');
            nota.setAttribute('role','status');
            let inCorso, conferma, pulsanteVoce, chiuso = false;
            let valida = () => true;
            const voce = window.MappAIInquadraVoce.crea({
                sintesi:window.speechSynthesis, Pronuncia:window.SpeechSynthesisUtterance,
                stato(s) { pulsanteVoce?.setAttribute('aria-pressed', String(s === 'legge')); },
                segui() {},
                errore() {
                    nota.textContent = t('Per riascoltare serve una voce locale per questa lingua.', 'A local voice is needed for this language.');
                }
            });
            function controlla() {
                if (conferma) conferma.disabled = !!inCorso || !valida();
            }
            function ascolta(testo, pulsante) {
                if (inCorso) return;
                const attivo = pulsante.getAttribute('aria-pressed') === 'true';
                voce.ferma();
                pulsanteVoce = pulsante;
                if (attivo || !testo.trim()) return;
                nota.textContent = '';
                voce.ascolta([{testo:testo.trim()}],lingua);
            }
            function avviso(e) {
                if (e?.code === 'MICROFONO') return t('Attiva Microfono in Impostazioni per dettare. Puoi anche scrivere.',
                    'Enable Microphone in Settings to dictate. You can also type.');
                if (e?.code === 'RICONOSCIMENTO') return t('Consenti il riconoscimento vocale nelle impostazioni dell’iPad oppure scrivi.',
                    'Allow speech recognition in iPad settings or type instead.');
                if (e?.code === 'SILENZIO') return t('Non ho sentito parole. Riprova o scrivi.', 'No words heard. Try again or type.');
                if (e?.code === 'INGRESSO') return t('Non riesco ad avviare il microfono. Controlla gli accessori audio e riprova.',
                    'Could not start the microphone. Check audio accessories and try again.');
                if (e?.code === 'RISORSE_VOCE') return t('Mancano i dati per la dettatura locale in questa lingua.',
                    'On-device dictation data for this language is missing.');
                if (e?.code === 'DETTATURA_DISATTIVATA') return t('Controlla che Dettatura sia attiva in Impostazioni › Generali › Tastiera.',
                    'Check that Dictation is enabled in Settings › General › Keyboard.');
                if (e?.code === 'OCCUPATA') return t('C’è già una sessione in corso. Attendi e riprova.',
                    'A session is already running. Wait a moment and try again.');
                if (e?.code === 'RICONOSCITORE' || e?.code === 'INTERROTTA') return t('Il riconoscimento vocale si è interrotto. Riprova o scrivi.',
                    'Speech recognition stopped. Try again or type.');
                return t('Dettatura locale non disponibile. Puoi usare la tastiera.', 'On-device dictation unavailable. You can type instead.');
            }
            function campo(nome, valore, {lungo = false, limite = 120} = {}) {
                const campo = el(lungo ? 'textarea' : 'input','il-campo');
                campo.setAttribute('aria-label',nome);
                campo.value = valore || '';
                campo.autocomplete = 'off';
                campo.maxLength = limite;
                if (lungo) campo.rows = 3;
                const gruppo = el('div','il-scrivi');
                const riga = el('div','il-detta-riga');
                const ripeti = bottone('', () => ascolta(campo.value,ripeti));
                ripeti.setAttribute('aria-label', t('Ascolta ','Listen to ') + nome);
                ripeti.title = ripeti.getAttribute('aria-label');
                ripeti.append(icona('volume-2'));
                ripeti.disabled = !campo.value.trim();
                let pronto = false, finendo = false;
                const microfono = bottone('', () => {
                    if (!inCorso) detta();
                    else if (inCorso === campo && pronto && !finendo) {
                        finendo = true;
                        microfono.disabled = true;
                        nota.textContent = t('Completo la trascrizione…','Finishing the transcription…');
                        D.fine();
                    }
                });
                const annulla = bottone(t('Annulla dettatura','Cancel dictation'), () => D.annulla());
                const titolo = el('span','',nome);
                function disegna(attivo) {
                    campo.readOnly = attivo;
                    annulla.hidden = !attivo;
                    const etichetta = attivo ? t('Fine dettatura','Finish dictating') : t('Detta ','Dictate ') + nome;
                    microfono.setAttribute('aria-label',etichetta);
                    microfono.setAttribute('aria-pressed',String(attivo));
                    microfono.title = etichetta;
                    microfono.disabled = attivo && !pronto;
                    microfono.replaceChildren(icona(attivo ? 'square' : 'mic'));
                    if (attivo) microfono.append(t('Fine','Done'));
                    ripeti.disabled = attivo || !campo.value.trim();
                    if (gruppo.isConnected) window.safeCreateIcons?.();
                }
                async function detta() {
                    voce.ferma();
                    const testo = campo.value;
                    const selezionato = campo.selectionStart !== campo.selectionEnd;
                    const da = selezionato ? campo.selectionStart : testo.length;
                    const a = selezionato ? campo.selectionEnd : testo.length;
                    inCorso = campo;
                    pronto = finendo = false;
                    disegna(true);
                    controlla();
                    let finale = testo;
                    const altri = [...corpo.querySelectorAll('.il-scrivi button:not(:disabled)')].filter(b => !gruppo.contains(b));
                    altri.forEach(b => { b.disabled = true; });
                    nota.textContent = t('Preparo il microfono…','Preparing microphone…');
                    try {
                        const risultato = await D.avvia(window.MappAIStudenteFS.plugin('Inquadra'),lingua, ipotesi => {
                            if (chiuso) return;
                            pronto = true;
                            microfono.disabled = finendo;
                            const proposta = D.inserisci(testo,da,a,ipotesi);
                            campo.value = proposta.length > limite ? testo : proposta;
                            campo.dispatchEvent(new Event('input',{bubbles:true}));
                            if (!finendo) nota.textContent = t('Parla ora. Tocca Fine quando hai finito.', 'Speak now. Tap Done when finished.');
                        });
                        const unione = D.inserisci(testo,da,a,risultato);
                        if (unione.length <= limite) {
                            finale = unione;
                            nota.textContent = risultato ? t('Controlla il testo prima di confermare.','Check the text before confirming.') : '';
                        } else nota.textContent = t('La frase è troppo lunga per questo campo. Prova con meno parole.',
                            'Too many words for this field. Try a shorter sentence.');
                    } catch (e) { nota.textContent = avviso(e); }
                    finally {
                        inCorso = null;
                        if (!chiuso) {
                            campo.value = finale;
                            altri.forEach(b => { b.disabled = false; });
                            disegna(false);
                            campo.dispatchEvent(new Event('input',{bubbles:true}));
                            controlla();
                        }
                    }
                }
                campo.addEventListener('input', () => { ripeti.disabled = !!inCorso || !campo.value.trim(); });
                disegna(false);
                riga.append(titolo, microfono, annulla, ripeti);
                gruppo.append(riga, campo);
                corpo.append(gruppo);
                return campo;
            }
            function sospendi() {
                voce.ferma();
                if (inCorso) D.annulla();
            }
            function visibilita() { if (document.hidden) sospendi(); }
            function chiudi() {
                chiuso = true;
                document.removeEventListener('visibilitychange',visibilita);
                sospendi();
            }
            function prepara(controllo, pulsante) {
                valida = controllo || valida;
                conferma = pulsante;
                corpo.append(nota);
                corpo.addEventListener('input', controlla);
                corpo.addEventListener('change', controlla);
                document.addEventListener('visibilitychange',visibilita);
                controlla();
            }
            async function apri(titolo, simbolo, comando, controllo, opzioni = {}) {
                prepara(controllo);
                try {
                    const risposta = await aree.finestra(titolo,simbolo,corpo,{
                        taglia:opzioni.taglia, conferma:comando, annulla:opzioni.annulla,
                        pronta(box) {
                            conferma = box.querySelector('[data-azione=ok]');
                            controlla();
                            opzioni.pronta?.(box);
                        }
                    });
                    return risposta?.azione === 'ok' && !inCorso && valida();
                } finally { chiudi(); }
            }
            return {corpo, campo, nota, apri, ascolta, controlla, prepara, sospendi, chiudi};
        }
        return {modulo};
    }
    window.MappAIInquadraCampi = {crea};
})();
