/* Il lettore condiviso non espone i confini delle parole sulla fotografia.
   Qui la posizione nella frase è pubblica e la voce deve essere locale. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MappAIInquadraVoce = factory();
})(typeof window === 'object' ? window : this, function () {
    'use strict';

    const linguaBase = codice => String(codice || '').toLowerCase().split(/[-_]/)[0];
    const identificatore = voce => voce.voiceURI || voce.lang + ':' + voce.name;
    const chiave = lingua => 'mappai_lettura_voce.' + linguaBase(lingua);

    function locali(sintesi, lingua) {
        return (sintesi?.getVoices() || []).filter(v => v.localService && linguaBase(v.lang) === linguaBase(lingua));
    }

    function preferita(lingua) {
        try { return localStorage.getItem(chiave(lingua)) || ''; } catch (_) { return ''; }
    }

    function scegli(lingua, voce) {
        try {
            if (voce) localStorage.setItem(chiave(lingua), voce);
            else localStorage.removeItem(chiave(lingua));
        } catch (_) {}
    }

    function nativo() {
        const plugin = typeof window === 'object' && window.MappAIStudenteFS?.plugin('Inquadra');
        if (typeof plugin?.vociLocali === 'function' && typeof plugin.pronuncia === 'function' &&
            typeof plugin.fermaVoce === 'function') return plugin;
    }

    // Come per la dettatura, nel comando Capacitor viaggiano solo opzioni e
    // un identificativo temporaneo. La WebView consegna la frase su richiesta.
    let attiva;
    function preleva(id) { return attiva?.sessione === id && id ? attiva.testo : null; }
    function avanza(id, offset) {
        if (id && attiva?.sessione === id) attiva.parola(offset);
    }

    function prepara({ plugin, sintesi, Pronuncia, lingua, velocita, testo, parola, fine, fallita }) {
        const voce = preferita(lingua);
        if (plugin) {
            const sessione = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
            const s = {sessione, testo, parola};
            const ritira = () => { if (attiva === s) attiva = null; };
            return {
                async avvia() {
                    attiva = s;
                    try {
                        const esito = await plugin.pronuncia({sessione, lingua, voce, velocita});
                        ritira();
                        fine(esito?.annullata);
                    } catch (_) { ritira(); fallita(); }
                },
                async annulla() {
                    ritira();
                    try { await plugin.fermaVoce({sessione}); } catch (_) {}
                }
            };
        }
        const disponibili = locali(sintesi, lingua);
        const locale = disponibili.find(v => identificatore(v) === voce) || disponibili[0];
        if (!locale || !Pronuncia) return null;
        const u = new Pronuncia(testo);
        u.voice = locale;
        u.lang = locale.lang;
        u.rate = velocita;
        u.onboundary = e => { if (e.name !== 'sentence') parola(e.charIndex); };
        u.onend = () => fine(false);
        u.onerror = fallita;
        return {
            avvia() { try { sintesi.speak(u); } catch (_) { fallita(); } },
            annulla() { sintesi.cancel(); }
        };
    }

    function crea({ sintesi, Pronuncia, segui, stato, errore }) {
        const plugin = nativo();
        let lista = [], indice = 0, corrente, lingua = 'it', velocita = 1;
        let posizione = 0, sospesa = false;
        function pronuncia() {
            const f = lista[indice], partenza = posizione;
            const testo = f.testo.slice(partenza);
            const lettura = prepara({
                plugin, sintesi, Pronuncia, lingua, velocita, testo,
                parola(offset) {
                    if (corrente !== lettura || !Number.isInteger(offset) || offset < 0 || offset >= testo.length) return;
                    posizione = partenza + offset;
                    segui(f, posizione);
                },
                fine(annullata) {
                    if (corrente !== lettura) return;
                    corrente = null;
                    if (annullata) { sospesa = true; stato('pausa'); return; }
                    posizione = 0;
                    if (indice + 1 < lista.length) { indice++; pronuncia(); }
                    else stato('ferma');
                },
                fallita() {
                    if (corrente !== lettura) return;
                    corrente = null;
                    stato('ferma');
                    errore('VOCE');
                }
            });
            if (!lettura) { errore('VOCE'); stato('ferma'); return; }
            corrente = lettura;
            segui(f, partenza);
            stato('legge');
            lettura.avvia();
        }
        function interrompi() {
            const lettura = corrente;
            corrente = null;
            lettura?.annulla();
        }
        function pausa() {
            if (!corrente) return;
            interrompi();
            sospesa = true;
            stato('pausa');
        }
        function riprendi() {
            if (!sospesa) return;
            sospesa = false;
            pronuncia();
        }
        function cambiaVelocita(rate) {
            velocita = rate;
            if (corrente) { interrompi(); pronuncia(); }
        }
        function ferma() {
            interrompi();
            sospesa = false;
            posizione = 0;
            lista = [];
            stato('ferma');
        }
        function ascolta(frasi, lang = lingua, rate = velocita) {
            ferma();
            lista = frasi;
            indice = 0;
            lingua = lang;
            velocita = rate;
            if (frasi.length) pronuncia();
        }
        function ripeti() { if (lista[indice]) ascolta([lista[indice]]); }
        return { ascolta, ripeti, ferma, pausa, riprendi, velocita: cambiaVelocita };
    }
    return {crea, locali, identificatore, preferita, scegli, nativo, preleva, avanza};
});
