/* Il lettore condiviso non espone i confini delle parole sulla fotografia.
   Qui la posizione nella frase è pubblica e la voce deve essere locale. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MappAIInquadraVoce = factory();
})(typeof window === 'object' ? window : this, function () {
    'use strict';

    function crea({ sintesi, Pronuncia, segui, stato, errore }) {
        let lista = [], indice = 0, corrente, lingua = 'it', velocita = 1;
        let posizione = 0, sospesa = false;
        function pronuncia() {
            const f = lista[indice];
            const locale = sintesi?.getVoices().find(v => v.localService &&
                v.lang.toLowerCase().split(/[-_]/)[0] === lingua);
            if (!locale || !Pronuncia) { errore('VOCE'); stato('ferma'); return; }
            const partenza = posizione;
            const u = new Pronuncia(f.testo.slice(partenza));
            corrente = u;
            u.voice = locale;
            u.lang = locale.lang;
            u.rate = velocita;
            segui(f, partenza);
            stato('legge');
            u.onboundary = e => {
                if (corrente !== u || e.name === 'sentence' || !Number.isInteger(e.charIndex) ||
                    e.charIndex < 0 || e.charIndex >= u.text.length) return;
                posizione = partenza + e.charIndex;
                segui(f, posizione);
            };
            u.onend = () => {
                if (corrente !== u) return;
                corrente = null;
                posizione = 0;
                if (indice + 1 < lista.length) { indice++; pronuncia(); }
                else stato('ferma');
            };
            u.onerror = () => {
                if (corrente !== u) return;
                corrente = null;
                stato('ferma');
                errore('VOCE');
            };
            try { sintesi.speak(u); } catch (_) { u.onerror(); }
        }
        function interrompi() {
            if (corrente) {
                corrente = null;
                sintesi.cancel();
            }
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
    return { crea };
});
