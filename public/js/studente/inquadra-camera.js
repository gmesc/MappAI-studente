/* Una foto per consegna al lettore. Unicamente in memoria finché l'allievo
   non sceglie di salvarla. Nessun URL di file o testo nei log di Capacitor. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MappAIInquadraCamera = factory();
})(typeof window === 'object' ? window : this, function () {
    'use strict';
    let attiva = null;

    function ricevi(sessione, json, jpeg) {
        const s = attiva;
        if (!s || s.id !== sessione || typeof json !== 'string' || typeof jpeg !== 'string') return false;
        try {
            const dati = JSON.parse(json);
            if (!Array.isArray(dati.lines) || !dati.width || !dati.height || !jpeg.startsWith('/9j/')) return false;
            const bytes = atob(jpeg);
            const foto = new Uint8Array(bytes.length);
            for (let i = 0; i < foto.length; i++) foto[i] = bytes.charCodeAt(i);
            s.pagine.push({ dati, foto: new Blob([foto], { type: 'image/jpeg' }) });
            return true;
        } catch (_) { return false; }
    }

    function errore(code) { return Object.assign(new Error(code), { code }); }

    async function scatta(plugin, opzioni = {}) {
        if (attiva) throw errore('OCCUPATA');
        if (!plugin || typeof plugin.scatta !== 'function') throw errore('ASSENTE');
        const s = { id: Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'), pagine: [], plugin };
        attiva = s;
        try {
            const esito = await plugin.scatta({ ...opzioni, sessione: s.id });
            if (attiva !== s || esito?.annullato) return [];
            if (!s.pagine.length || esito?.pagine !== s.pagine.length) throw errore('INCOMPLETA');
            return s.pagine;
        } catch (e) {
            if (attiva !== s) return [];
            throw e;
        } finally { if (attiva === s) attiva = null; }
    }
    function annulla() {
        const s = attiva;
        if (!s) return;
        attiva = null;
        s.pagine.length = 0;
        try { Promise.resolve(s.plugin.annulla({ sessione: s.id })).catch(() => {}); } catch (_) {}
    }
    return { scatta, ricevi, annulla };
});
