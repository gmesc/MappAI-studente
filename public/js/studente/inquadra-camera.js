/* Una pagina per consegna al lettore. Il deposito si fa dopo l'acquisizione.
   Nessun URL di file o testo nei log di Capacitor. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MappAIInquadraCamera = factory();
})(typeof window === 'object' ? window : this, function () {
    'use strict';
    let attiva = null;

    function ricevi(sessione, json, jpeg, totale) {
        const s = attiva;
        if (!s || s.id !== sessione || typeof json !== 'string' || typeof jpeg !== 'string') return false;
        try {
            const dati = JSON.parse(json);
            if (!Array.isArray(dati.lines) || !dati.width || !dati.height || !jpeg.startsWith('/9j/')) return false;
            if (s.progresso && (!Number.isSafeInteger(totale) || totale <= s.pagine.length)) return false;
            const bytes = atob(jpeg);
            const foto = new Uint8Array(bytes.length);
            for (let i = 0; i < foto.length; i++) foto[i] = bytes.charCodeAt(i);
            s.pagine.push({ dati, foto: new Blob([foto], { type: 'image/jpeg' }) });
            s.progresso?.(s.pagine.length, totale);
            return true;
        } catch (_) { return false; }
    }

    function errore(code) { return Object.assign(new Error(code), { code }); }

    async function acquisisci(plugin, metodo, opzioni, progresso) {
        if (attiva) throw errore('OCCUPATA');
        if (typeof plugin?.[metodo] !== 'function') throw errore('ASSENTE');
        const s = {
            id: Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
            pagine: [], plugin, progresso
        };
        attiva = s;
        try {
            const esito = await plugin[metodo]({ ...opzioni, sessione: s.id });
            if (attiva !== s || esito?.annullato) return null;
            if (!s.pagine.length || esito?.pagine !== s.pagine.length) throw errore('INCOMPLETA');
            return {pagine:s.pagine, titolo:esito.titolo};
        } catch (e) {
            if (attiva !== s) return null;
            throw e;
        } finally { if (attiva === s) attiva = null; }
    }
    async function scatta(plugin, opzioni = {}) {
        return (await acquisisci(plugin, 'scatta', opzioni))?.pagine || [];
    }
    function importaPDF(plugin, lingua, progresso) {
        return acquisisci(plugin, 'importaPDF', {lingua}, progresso);
    }
    function annulla() {
        const s = attiva;
        if (!s) return;
        attiva = null;
        s.pagine.length = 0;
        try { Promise.resolve(s.plugin.annulla({ sessione: s.id })).catch(() => {}); } catch (_) {}
    }
    return { scatta, importaPDF, ricevi, annulla };
});
