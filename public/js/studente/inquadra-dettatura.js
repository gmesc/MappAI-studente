/* Un solo microfono e un solo destinatario. Al bridge Capacitor si passano
   lingua e identificativo temporaneo. Nessuna frase negli argomenti dei comandi. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MappAIInquadraDettatura = factory();
})(typeof window === 'object' ? window : this, function () {
    'use strict';
    let attiva;
    const errore = code => Object.assign(new Error(code), {code});
    async function avvia(plugin, lingua, mostra) {
        if (attiva) throw errore('OCCUPATA');
        if (!plugin?.detta || !plugin?.fineDettatura) throw errore('NON_LOCALE');
        const sessione = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
        const s = {sessione, plugin, testo:'', versione:-1, mostra, inChiusura:false};
        attiva = s;
        try {
            const esito = await plugin.detta({sessione,lingua});
            if (attiva !== s || esito?.annullata) return '';
            const finale = typeof esito?.testo === 'string' ? esito.testo : s.testo;
            return finale.trim();
        } catch (e) {
            if (attiva !== s) return '';
            throw e;
        } finally { if (attiva === s) attiva = null; }
    }
    function ricevi(id, testo, versione) {
        if (attiva?.sessione !== id || typeof testo !== 'string' ||
            !Number.isSafeInteger(versione) || versione <= attiva.versione) return false;
        attiva.testo = testo;
        attiva.versione = versione;
        attiva.mostra(testo);
        return true;
    }
    function termina(annulla) {
        const s = attiva;
        if (!s || (!annulla && s.inChiusura)) return;
        if (annulla) attiva = null;
        else s.inChiusura = true;
        try { Promise.resolve(s.plugin.fineDettatura({sessione:s.sessione,annulla})).catch(() => {}); } catch (_) {}
    }
    function inserisci(prima, da, a, dettato) {
        const sinistra = prima.slice(0,da), destra = prima.slice(a), parte = dettato.trim();
        if (!parte) return prima;
        const separa = (x,y) => /[\p{L}\p{N}.,;:!?]$/u.test(x) && /^[\p{L}\p{N}]/u.test(y) ? ' ' : '';
        return sinistra + separa(sinistra,parte) + parte + separa(parte,destra) + destra;
    }
    return {avvia, ricevi, fine:() => termina(false), annulla:() => termina(true), inserisci};
});
