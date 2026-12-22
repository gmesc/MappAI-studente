/* L’indice non contiene foto né contenuti della mappa. Pagine e progetto
   usano chiavi distinte nello stesso archivio, senza migrare le letture esistenti. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MappAIInquadraArchivio = factory();
})(typeof window === 'object' ? window : this, function () {
    'use strict';
    const NOME = 'mappai-letture';
    const chiaveProgetto = id => ['progetto',id];
    const identificatore = () => Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
    const errore = code => Object.assign(new Error(code), {code});
    function traduci(e) {
        if (typeof e?.code === 'string') return e;
        return errore(e?.name === 'QuotaExceededError' ? 'SPAZIO' : 'INDISPONIBILE');
    }
    function libero(elenco, nome, id) {
        const testo = String(nome ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
        if (!testo || testo.length > 120) throw errore('NOME');
        const presi = new Set(elenco.filter(s => !s.cestino && s.id !== id)
            .map(s => s.titolo.normalize('NFC').toLowerCase()));
        let titolo = testo;
        for (let n = 2; presi.has(titolo.toLowerCase()); n++) {
            const fine = ' (' + n + ')';
            titolo = testo.slice(0, 120 - fine.length).trimEnd() + fine;
        }
        return titolo;
    }
    function materiaLocale(valore, elenco) {
        const nome = String(valore ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
        if (nome.length > 80) throw errore('MATERIA');
        const voce = elenco.find(s => !s.cestino && s.materia?.toLowerCase() === nome.toLowerCase());
        return voce?.materia || nome;
    }
    function posizione(punto, totale) {
        const n = v => Number.isSafeInteger(v) && v >= 0 ? v : 0;
        return { indice:Math.min(n(punto?.indice),totale - 1), blocco:n(punto?.blocco), da:n(punto?.da) };
    }
    // Una ricarica può interrompere IndexedDB. La scheda conserva solo la
    // modifica in attesa, mai le immagini, il testo OCR o l'intera cronologia.
    const chiaveSessione = s => 'mappai.lettura.in-attesa.' + s.id;
    function rimuovi(s) {
        try { sessionStorage.removeItem(chiaveSessione(s)); } catch (_) {}
    }
    function proteggi(s, progetto, durante) {
        try {
            sessionStorage.setItem(chiaveSessione(s), JSON.stringify({versione:s.versione, progetto, durante}));
        } catch (_) {
            // Se lo spazio è esaurito non si deve ripristinare una modifica più vecchia.
            rimuovi(s);
        }
    }
    function recupera(s) {
        try {
            const voce = JSON.parse(sessionStorage.getItem(chiaveSessione(s)));
            if (!voce) return;
            // Tra la scrittura e oncomplete l'indice può essere già avanzato.
            // Accettare quell'unico passo solo se è la nostra transazione.
            const nostra = voce.durante && voce.durante === s.revisioneProgetto && s.versione === voce.versione+1;
            const p = voce.progetto;
            if ((s.versione === voce.versione || nostra) && p?.versione === 1 &&
                Array.isArray(p.voci) && Array.isArray(p.aree)) return p;
        } catch (_) {}
        rimuovi(s);
    }
    function crea(fabbrica = () => indexedDB) {
        function apriDB() {
            return new Promise((risolvi, rifiuta) => {
                const req = fabbrica().open(NOME, 1);
                let bloccata = false;
                req.onupgradeneeded = () => {
                    for (const store of ['indice','fogli']) req.result.createObjectStore(store, {keyPath:'id'});
                };
                req.onerror = () => rifiuta(req.error);
                req.onblocked = () => { bloccata = true; rifiuta(errore('INDISPONIBILE')); };
                req.onsuccess = () => {
                    if (bloccata) return req.result.close();
                    risolvi(req.result);
                };
            });
        }
        // In WebKit le operazioni successive vanno accodate durante i callback
        // delle richieste. La sola conferma di una scrittura è oncomplete.
        async function esegui(negozi, modo, lavoro) {
            let db;
            try {
                db = await apriDB();
                return await new Promise((risolvi, rifiuta) => {
                    const tx = db.transaction(negozi, modo);
                    let risultato, problema;
                    const store = nome => tx.objectStore(nome);
                    const ricevi = (req, usa) => {
                        req.onsuccess = () => {
                            try { risultato = usa(req.result); }
                            catch (e) { problema = e; tx.abort(); }
                        };
                    };
                    tx.onerror = e => { problema = problema || e.target.error; };
                    tx.onabort = () => rifiuta(problema || tx.error);
                    tx.oncomplete = () => risolvi(risultato);
                    try { lavoro(store, ricevi); }
                    catch (e) { problema = e; tx.abort(); }
                });
            } catch (e) { throw traduci(e); }
            finally { db?.close(); }
        }
        function lista(cestino = false) {
            return esegui(['indice'],'readonly',(store,ricevi) => {
                ricevi(store('indice').getAll(), tutte => tutte.filter(s => !!s.cestino === cestino)
                    .sort((a,b) => b.modificato - a.modificato || a.titolo.localeCompare(b.titolo)));
            });
        }
        function apri(id) {
            return esegui(['indice','fogli'],'readonly',(store,ricevi) => {
                ricevi(store('indice').get(id), scheda => {
                    if (!scheda || scheda.cestino) throw errore('MANCANTE');
                    ricevi(store('fogli').get(id), dati => {
                        if (dati?.pagine?.length !== scheda.totale) throw errore('INCOMPLETA');
                        const lettura = progetto => ({scheda,pagine:dati.pagine,progetto});
                        // Nei documenti precedenti il progetto si trova insieme alle pagine.
                        if (!scheda.revisioneProgetto) return lettura(dati.progetto);
                        ricevi(store('fogli').get(chiaveProgetto(id)), file => {
                            if (!file) throw errore('INCOMPLETA');
                            return lettura(file.progetto);
                        });
                    });
                });
            });
        }
        function corrente(oggi, prima) {
            if (!oggi) throw errore('MANCANTE');
            if (oggi.versione !== prima.versione || oggi.cestino !== prima.cestino) throw errore('CAMBIATA');
            return oggi;
        }
        function modifica(prima, negozi, aggiorna) {
            return esegui(['indice', ...negozi],'readwrite',(store,ricevi) => {
                ricevi(store('indice').getAll(), tutte => {
                    const s = prima ? corrente(tutte.find(v => v.id === prima.id), prima) :
                        {id:identificatore(), versione:0, cestino:false};
                    aggiorna(s, tutte, store);
                    s.modificato = Date.now();
                    s.versione++;
                    store('indice').put(s);
                    return s;
                });
            });
        }
        function scriviProgetto(s, store, progetto, revisione) {
            s.revisioneProgetto = revisione;
            store('fogli').put({id:chiaveProgetto(s.id), progetto});
        }
        async function salvaProgetto({scheda, progetto, punto, verifica, revisione = identificatore()}) {
            if (verifica) throw errore('VERIFICA');
            if (!scheda || scheda.cestino || !progetto) throw errore('MANCANTE');
            return modifica(scheda, ['fogli'], (s, tutte, store) => {
                s.punto = posizione(punto, s.totale);
                scriviProgetto(s,store,progetto,revisione);
            });
        }
        async function salva({verifica, scheda, titolo, materia, pagine, lingua, punto, progetto}) {
            if (verifica) throw errore('VERIFICA');
            const jpeg = b => b instanceof Blob && b.type === 'image/jpeg' && b.size > 0;
            if (!pagine?.length || pagine.some(p => !p.dati?.width || !Array.isArray(p.dati.lines) ||
                !jpeg(p.foto) || (p.originale !== undefined && !jpeg(p.originale)))) throw errore('INCOMPLETA');
            return modifica(scheda, ['fogli'], (s, tutte, store) => {
                if (s.cestino) throw errore('MANCANTE');
                s.titolo = libero(tutte, titolo, s.id);
                if (materia !== undefined) s.materia = materiaLocale(materia, tutte);
                s.totale = pagine.length;
                s.lingua = lingua;
                s.punto = posizione(punto, s.totale);
                store('fogli').put({id:s.id, pagine:pagine.map(({dati,foto,originale}) =>
                    originale ? {dati,foto,originale} : {dati,foto})});
                scriviProgetto(s,store,progetto,identificatore());
            });
        }
        function segno(scheda, punto) {
            return esegui(['indice'],'readwrite',(store,ricevi) => {
                ricevi(store('indice').get(scheda.id), oggi => {
                    const s = corrente(oggi, scheda);
                    if (s.cestino) throw errore('MANCANTE');
                    s.punto = posizione(punto, s.totale);
                    s.modificato = Date.now();
                    store('indice').put(s);
                    return s.punto;
                });
            });
        }
        return {
            lista, apri, salva, salvaProgetto, segno,
            rinomina: (s, nome, materia) => modifica(s, [], (v, tutte) => {
                v.titolo = libero(tutte, nome, v.id);
                if (materia !== undefined) v.materia = materiaLocale(materia, tutte);
            }),
            sposta: (s, cestino) => modifica(s, [], (v, tutte) => {
                if (!cestino) v.titolo = libero(tutte, v.titolo, v.id);
                v.cestino = !!cestino;
            })
        };
    }
    return { crea, libero, posizione, identificatore, proteggi, recupera, rimuovi };
});
