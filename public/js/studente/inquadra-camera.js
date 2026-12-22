/* Una pagina per consegna al lettore. Il deposito si fa dopo l'acquisizione.
   Nessun URL di file o testo nei log di Capacitor. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MappAIInquadraCamera = factory();
})(typeof window === 'object' ? window : this, function () {
    'use strict';
    let attiva = null;

    function immagine(jpeg) {
        if (!jpeg.startsWith('/9j/')) throw errore('INCOMPLETA');
        const bytes = atob(jpeg);
        if (bytes.charCodeAt(bytes.length-2)!==255 || bytes.charCodeAt(bytes.length-1)!==217) throw errore('INCOMPLETA');
        const foto = new Uint8Array(bytes.length);
        for (let i = 0; i < foto.length; i++) foto[i] = bytes.charCodeAt(i);
        return new Blob([foto], { type:'image/jpeg' });
    }

    async function verificaFoto(foto, dati) {
        const img = new Image();
        const url = URL.createObjectURL(foto);
        try {
            img.src = url;
            await img.decode();
            if (img.naturalWidth !== dati.width || img.naturalHeight !== dati.height) throw Error('DIMENSIONI');
        } finally { URL.revokeObjectURL(url); }
    }

    function pagina(json, jpeg, originale = '') {
        const dati = JSON.parse(json);
        if (!Array.isArray(dati?.lines) || ![dati.width,dati.height].every(d=>Number.isInteger(d) && d>0 && d<=16384))
            throw errore('INCOMPLETA');
        const p = {dati,foto:immagine(jpeg)};
        if (originale !== '' && originale !== jpeg) p.originale = immagine(originale);
        // Solo i nuovi ingressi ricevono il nuovo ordine del testo.
        dati.impaginazione = 2;
        return p;
    }

    function riceviScatto(sessione, lati) {
        const s = attiva;
        if (!s || s.id !== sessione || s.metodo !== 'scatta' || !Array.isArray(lati) ||
            !lati.length || lati.length > (s.separa ? 2 : 1)) return false;
        try {
            // Decodifica e valida anche la seconda pagina prima di accettare la prima.
            const pagine = lati.map(({dati,jpeg,originale})=>pagina(dati,jpeg,originale));
            s.pagine.push(...pagine);
            return true;
        } catch (_) { return false; }
    }

    function ricevi(sessione, json, jpeg, totale, originale = '') {
        const s = attiva;
        if (!s || s.id !== sessione || typeof json !== 'string' || typeof jpeg !== 'string') return false;
        try {
            if (s.progresso && (!Number.isSafeInteger(totale) || totale <= s.pagine.length)) return false;
            s.pagine.push(pagina(json,jpeg,originale));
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
            pagine: [], plugin, progresso, metodo, separa:opzioni.separa === true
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
    function importaPDF(plugin, lingua, progresso, filtri) {
        return acquisisci(plugin, 'importaPDF', {lingua, ...filtri}, progresso);
    }
    function annulla() {
        const s = attiva;
        if (!s) return;
        attiva = null;
        s.pagine.length = 0;
        try { Promise.resolve(s.plugin.annulla({ sessione: s.id })).catch(() => {}); } catch (_) {}
    }
    return { scatta, importaPDF, riceviScatto, ricevi, annulla, immagine, verificaFoto };
});
