/*
 * studente/scambio.js — lo scambio col docente: lo scanner, la rete, il velo
 * ---------------------------------------------------------------------------
 * È l'unico pezzo che tocca DOM, plugin e rete; le regole stanno in
 * scambio-core.js (puro) e in mappai-files-core.js (la stessa copia del
 * docente: `relVaultStudente`, `identitaStudente`).
 *   RICEVI  QR (plugin @capacitor/barcode-scanner, scanner nativo a schermo
 *           intero) o indirizzo scritto → GET /api/vault → un file alla volta da
 *           /vault/<rel> → `MappAIStudenteFS.scriviRicevuto` (allowlist della
 *           ricezione) → la console si ridisegna sulla mappa ricevuta.
 *   INVIA   dalla riga di «Le tue prove» o dal modale Docente: il PDF delle
 *           risposte (più report/jsonl a spunta) → POST /api/consegna col numero
 *           personale e la classe (chiesti una volta, ricordati).
 * Kill-switch `mappai_studente_scambio='0'` (console.js non mostra la voce).
 * Chiavi: mappai_studente_identita {numero,classe} · mappai_studente_docente {base,token,ts}.
 */
(function () {
    'use strict';
    if (window.MappAIStudenteScambio) return;

    function t(k, f) { try { return (window.t ? window.t(k, f) : f) || f; } catch (e) { return f; } }
    function MM() { return window.MappAIModal; }
    function SC() { return window.MappAIScambioCore; }
    function FC() { return window.MappAIFilesCore; }
    function FS() { return window.MappAIStudenteFS; }
    function toast(m, tipo) { if (window.showToast) window.showToast(m, tipo || 'info'); else console.log('[scambio]', m); }
    function esc(x) { var d = document.createElement('div'); d.textContent = x == null ? '' : String(x); return d.innerHTML; }
    var K_ID = 'mappai_studente_identita', K_DOC = 'mappai_studente_docente', DOC_TTL = 12 * 3600 * 1000;

    function identita() {
        try { var j = JSON.parse(localStorage.getItem(K_ID) || 'null'); return j ? FC().identitaStudente(j.numero, j.classe) : null; } catch (e) { return null; }
    }
    function docente() {
        try { var j = JSON.parse(localStorage.getItem(K_DOC) || 'null'); return (j && j.base && j.token && (Date.now() - (j.ts || 0)) < DOC_TTL) ? j : null; } catch (e) { return null; }
    }
    function ricordaDocente(d) { try { localStorage.setItem(K_DOC, JSON.stringify({ base: d.base, token: d.token, ts: Date.now() })); } catch (e) { } }
    function camera() { var p = FS() && FS().plugin && FS().plugin('CapacitorBarcodeScanner'); return !!(p && p.scanBarcode); }

    /* ── Chi sei: numero di registro, classe a tendina, sezione MAIUSCOLA mentre si digita ── */
    function chiediIdentita() {
        var s = SC().schemaIdentita({ t: window.t, identita: identita() });
        s.suApertura = function (box) {
            var c = box.querySelector('[data-campo="sezione"]'), n = box.querySelector('[data-campo="numero"]');
            if (c) { c.setAttribute('autocapitalize', 'characters'); c.setAttribute('maxlength', '1'); c.addEventListener('input', function () { var v = SC().sezionePulita(c.value); if (v !== c.value) c.value = v; }); }
            if (n) { n.setAttribute('inputmode', 'numeric'); n.addEventListener('input', function () { var v = n.value.replace(/[^0-9]/g, ''); if (v !== n.value) n.value = v; }); }
        };
        return MM().open(s).then(function (r) {
            if (!r || r.azione !== 'ok') return identita();
            var v = r.valori || {};
            var id = FC().identitaStudente(v.numero, SC().classeDa(v));
            if (!id) { toast(t('sc_identita_ko', 'Scrivi il numero di registro solo con cifre, scegli la classe e scrivi la sezione (una lettera).'), 'warning'); return chiediIdentita(); }
            try { localStorage.setItem(K_ID, JSON.stringify({ numero: id.numero, classe: id.classe })); } catch (e) { }
            return id;
        });
    }

    /* ── il velo: «Ricevo 12/57 · Sintesi…» con Annulla (ciò che è già scritto resta) ── */
    var velo = null;
    function veloApri(titolo, annulla) {
        veloChiudi();
        velo = document.createElement('div'); velo.id = 'sc-velo';
        velo.style.zIndex = (MM() && MM().prossimoZ) ? MM().prossimoZ() : 20000;
        velo.innerHTML = '<div class="sc-velo__box"><div class="sc-velo__t">' + esc(titolo) + '</div><div class="sc-velo__s" role="status"></div><div class="sc-velo__b" role="progressbar" aria-label="' + esc(titolo) + '"><div class="sc-velo__f"></div></div>' +
            '<button type="button" class="mm-btn mm-btn--quieto sc-velo__x">' + esc(t('mm_annulla', 'Annulla')) + '</button></div>';
        if (annulla) velo.querySelector('.sc-velo__x').addEventListener('click', annulla);
        document.body.appendChild(velo);
    }
    function veloDici(testo, frazione) {
        if (!velo) return;
        velo.querySelector('.sc-velo__s').textContent = testo || '';
        var percentuale = Math.round(Math.max(0, Math.min(1, frazione || 0)) * 100);
        velo.querySelector('.sc-velo__b').setAttribute('aria-valuenow', percentuale);
        velo.querySelector('.sc-velo__f').style.width = percentuale + '%';
    }
    function veloChiudi() { if (velo) { velo.remove(); velo = null; } }

    /* ── RICEVI ────────────────────────────────────────────────────────────── */
    function inquadra() {
        var p = FS().plugin('CapacitorBarcodeScanner');
        /* ⚠️ Il plugin nativo PRETENDE tutti i campi (scanButton, scanText, scanOrientation):
           il wrapper JS del pacchetto li riempie, ma qui si chiama il nativo diretto — senza,
           rifiutava con «Scanning parameters are invalid» e si finiva nel modale a mano
           (iPad, 17/9). Un errore vero ora si dice; l'annullo (codice …0006) resta muto. */
        return p.scanBarcode({ hint: 0 /* QR_CODE */, scanInstructions: t('sc_scan_hint', 'Inquadra il QR sullo schermo del docente'),
            scanButton: false, scanText: ' ', cameraDirection: 1 /* BACK */, scanOrientation: 3 /* ADAPTIVE */ })
            .then(function (r) { return r && r.ScanResult ? String(r.ScanResult) : ''; })
            .catch(function (e) {
                if (!/0006/.test(String(e && e.code))) toast(t('sc_scan_ko', 'La fotocamera non si è avviata:') + ' ' + (e && e.message || e), 'error');
                return '';
            });
    }
    function scrivi(valore) {
        return MM().open(SC().schemaIndirizzo({ t: window.t, valore: valore || '' })).then(function (r) {
            return (r && r.azione === 'ok' && r.valori) ? String(r.valori.indirizzo || '') : '';
        });
    }
    function daTesto(testo) {
        var e = SC().esitoQr(testo);
        if (!e.ok) {
            if (testo) toast(e.motivo === 'telefono'
                ? t('sc_qr_telefono', 'Questo QR è per i telefoni. Per l\'app chiedi al docente il QR «Vault su iPad».')
                : t('sc_qr_ko', 'Non è un codice di MappAI: serve il QR «Vault su iPad» del docente, o il suo indirizzo con il codice.'), 'warning');
            return null;
        }
        return { base: e.base, token: e.token };
    }
    function fetchJson(url, opts) {
        return fetch(url, opts).then(function (r) {
            if (r.ok) return r.json();
            /* il corpo dice PERCHÉ (`{ error: 'troppe-consegne' }`): erroreTesto ne ha bisogno (0119) */
            return r.json().catch(function () { return null; }).then(function (j) {
                var e = new Error('http ' + r.status); e.status = r.status; e.codice = j && j.error; throw e;
            });
        });
    }
    function blobToB64(b) {
        return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).split(',')[1] || ''); }; fr.onerror = rej; fr.readAsDataURL(b); });
    }
    // L'inattività si misura tra due blocchi, non dalla partenza del vault.
    // Anche una fetch senza stream resta annullabile in attesa del corpo.
    async function scarica(url, signal, rinnova, progresso) {
        rinnova();
        var risposta = await fetch(url, { signal: signal, cache: 'no-store' });
        rinnova();
        if (!risposta.ok) throw Object.assign(new Error('http'), { status: risposta.status });
        if (!risposta.body || !risposta.body.getReader) return progresso ? risposta.blob() : risposta.json();

        var lettore = risposta.body.getReader(), parti = [], byte = 0;
        try {
            while (true) {
                var blocco = await lettore.read();
                if (blocco.done) break;
                if (!blocco.value.byteLength) continue;
                rinnova();
                parti.push(blocco.value);
                byte += blocco.value.byteLength;
                if (progresso) progresso(byte);
            }
        } finally { lettore.releaseLock(); }
        var dati = new Blob(parti);
        return progresso ? dati : JSON.parse(await dati.text());
    }

    /* Una ricezione per volta. Se il plugin ha già iniziato a scrivere, quel file
       può finire sul disco. Dopo lo stop non si inizia un altro file e non si apre la mappa. */
    var ricezioneInCorso = null;
    async function ricevi(d, poi) {
        if (ricezioneInCorso) ricezioneInCorso();
        var controller = new AbortController(), fase = 'elenco', motivo, timer, termina;
        var interrotta = new Promise(function (_, reject) { termina = reject; });
        function interrompi(causa) {
            if (motivo) return;
            motivo = causa;
            termina(new Error(causa));
            controller.abort();
        }
        function annulla() { interrompi('annulla'); }
        function rinnova() {
            if (motivo) throw new Error(motivo);
            clearTimeout(timer);
            timer = setTimeout(function () { interrompi('scaduto'); }, fase === 'salva' ? 45000 : 20000);
        }
        // Il limite resta efficace anche se il trasporto o il plugin ignorano abort().
        function attendi(p) { return Promise.race([p, interrotta]); }
        ricezioneInCorso = annulla;
        veloApri(t('sc_ricevo_t', 'Ricevo dal docente…'), annulla);
        var piano;
        try {
            veloDici(t('sc_leggo', 'Leggo l’elenco dei file…'), 0);
            var man = await attendi(scarica(d.base + '/api/vault?s=' + encodeURIComponent(d.token), controller.signal, rinnova));
            piano = SC().pianoRicezione(man, d.base, d.token, FS().ROOT, FC());
            if (!piano) throw Object.assign(new Error('manifest'), { codice: 'elenco' });
            if (!piano.files.length) throw Object.assign(new Error('vuoto'), { status: 404 });
            ricordaDocente(d);
            var fatti = 0, n = piano.files.length;
            for (let i = 0; i < n; i++) {
                fase = 'file';
                const f = piano.files[i], numero = (i + 1) + '/' + n, nome = f.rel.split('/').pop();
                let ultimo = -1;
                function progresso(byte) {
                    var quota = piano.totale ? (fatti + Math.min(byte, f.size)) / piano.totale : i / n;
                    var pct = Math.min(99, Math.floor(quota * 100));
                    if (pct === ultimo) return;
                    ultimo = pct;
                    veloDici(t('sc_ricevo', 'Ricevo') + ' ' + numero + ' · ' + pct + '% · ' + nome, pct / 100);
                }
                progresso(0);
                var blob = await attendi(scarica(f.url, controller.signal, rinnova, progresso));
                fase = 'salva';
                rinnova();
                progresso(blob.size);
                veloDici(t('sc_salvo', 'Salvo') + ' ' + numero + ' · ' + ultimo + '% · ' + nome, ultimo / 100);
                var b64 = await attendi(blobToB64(blob));
                rinnova();
                await attendi(FS().scriviRicevuto(piano.dest, f.rel, b64));
                fatti += f.size;
            }
            veloDici(t('sc_ricevuto', 'Ricevuta la mappa'), 1);
        } catch (e) {
            if (ricezioneInCorso !== annulla) return;
            if (fase === 'elenco' && e && e.name === 'SyntaxError') e = { codice: 'elenco' };
            toast(SC().erroreRicezione(t, fase, e, motivo), motivo === 'annulla' ? 'warning' : 'error');
            return;
        } finally {
            clearTimeout(timer);
            if (ricezioneInCorso === annulla) { ricezioneInCorso = null; veloChiudi(); }
        }
        toast(t('sc_ricevuto', 'Ricevuta la mappa') + ' «' + piano.nome + '» · ' + piano.files.length + ' ' + t('sc_file', 'file'), 'success');
        if (poi) poi(piano.dest);
    }

    /* ── INVIA ─────────────────────────────────────────────────────────────── */
    /* una sola prova: chiede l'identità se manca, il docente se non è ricordato o non risponde, le spunte, poi POSTa */
    function invia(vaultPath, prova, folderName) {
        if (!prova) return Promise.resolve();
        var st = { id: identita(), doc: docente() };
        var passo1 = st.id ? Promise.resolve(st.id) : chiediIdentita();
        return passo1.then(function (id) {
            if (!id) return null; st.id = id;
            return FS().esiste(vaultPath + '/Studio Attivo/sessioni.jsonl').then(function (jl) {
                /* «Cambia» accanto a «Chi consegna» (0119): si corregge e si torna qui */
                function chiedi() {
                    return MM().open(SC().schemaInvio({ t: window.t, prova: prova, jsonl: !!jl, identita: st.id })).then(function (r) {
                        if (!r || r.azione !== 'identita') return r;
                        return chiediIdentita().then(function (nuova) { if (nuova) st.id = nuova; return chiedi(); });
                    });
                }
                return chiedi();
            });
        }).then(function (r) {
            if (!r || r.azione !== 'invia') return null;
            var files = SC().fileDaInviare(prova, r.valori || {});
            if (!files.length) { toast(t('sc_niente', 'Questa prova non ha un file da consegnare.'), 'warning'); return null; }
            return trovaDocente().then(function (d) { return d ? { d: d, files: files } : null; });
        }).then(function (x) {
            if (!x) return;
            veloApri(t('sc_consegno_t', 'Consegno al docente…'));
            var i = 0, esiti = [];
            function uno() {
                if (i >= x.files.length) return Promise.resolve(esiti);
                var f = x.files[i++];
                veloDici(f.nome + ' (' + i + '/' + x.files.length + ')', (i - 1) / x.files.length);
                return FS().leggiB64(vaultPath, f.rel).then(function (b64) {
                    if (!b64) throw new Error('file mancante: ' + f.nome);
                    return fetchJson(x.d.base + '/api/consegna?s=' + encodeURIComponent(x.d.token), {
                        method: 'POST', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ numero: st.id.numero, classe: st.id.classe, vault: folderName, sessione: prova.id, nome: f.nome, base64: b64 })
                    });
                }).then(function (j) { esiti.push(j); return uno(); });
            }
            return uno().then(function (es) {
                veloChiudi();
                toast(t('sc_consegnato', 'Consegnato al docente') + ': ' + es.map(function (e) { return (e.rel || '').split('/').pop(); }).join(', '), 'success');
            }).catch(function (e) { veloChiudi(); toast(SC().erroreTesto(window.t, e), 'error'); });
        });
    }
    /* il docente: quello ricordato se risponde ancora, altrimenti QR o indirizzo */
    function trovaDocente() {
        var d = docente();
        var prova = d ? fetch(d.base + '/api/materials?s=' + encodeURIComponent(d.token)).then(function (r) { return r.ok ? d : null; }).catch(function () { return null; }) : Promise.resolve(null);
        return prova.then(function (vivo) {
            if (vivo) return vivo;
            var p = camera() ? inquadra().then(function (tx) { return tx ? tx : scrivi(''); }) : scrivi('');
            return p.then(function (tx) { var x = daTesto(tx); if (x) ricordaDocente(x); return x; });
        });
    }

    /* ── la guida a slide (0119) ─────────────────────────────────────────────
       Una finestra sola: ‹ e › ridisegnano sul posto (`chiude:false`), «Ho capito»
       o la × la chiudono. */
    function guida() {
        var passo = 1;
        function schema() {
            var g = SC().schemaGuida({ t: window.t, passo: passo });
            g.suAzione = function (ev, box, ridisegna) {
                if (ev.azione === 'avanti') passo++;
                else if (ev.azione === 'indietro') passo--;
                else return;
                ridisegna(schema());
            };
            return g;
        }
        return MM().open(schema());
    }

    /* ── il modale Docente ─────────────────────────────────────────────────── */
    function apri(vaultPath) {
        var st = (window.MappAIStudente && window.MappAIStudente.stato) || {};
        var v = (st.vaults || []).filter(function (x) { return x.fullPath === vaultPath; })[0] || null;
        var prove = (st.sessioni || []).map(function (s) { return { id: s.id, nome: s.nome, tipo: s.tipo, mappa: s.mappa, titolo: s.titolo, pdf: s.pdf, html: s.html, data: s.data || '' }; });
        var s = SC().schemaDocente({ t: window.t, identita: identita(), camera: camera(), prove: prove, vault: v ? (v.rootNodeLabel || v.folderName) : '' });
        return MM().open(s).then(function (r) {
            var a = r && r.azione || '';
            if (a === 'identita') return chiediIdentita().then(function () { return apri(vaultPath); });
            if (a === 'guida') return guida().then(function () { return apri(vaultPath); });
            if (a === 'inquadra' || a === 'scrivi') {
                var p = a === 'inquadra' ? inquadra().then(function (tx) { return tx ? tx : scrivi(''); }) : scrivi('');
                return p.then(function (tx) {
                    var d = daTesto(tx); if (!d) return apri(vaultPath);
                    return ricevi(d, function (dest) { if (window.MappAIStudente && window.MappAIStudente.ricarica) window.MappAIStudente.ricarica(dest); });
                });
            }
            if (/^invia:/.test(a)) {
                var id = a.slice(6), prova = prove.filter(function (p) { return p.id === id; })[0];
                return invia(vaultPath, prova, v ? v.folderName : '').then(function () { return apri(vaultPath); });
            }
        });
    }
    /* dalla cella «Invia» di «Le tue prove» */
    function inviaProva(vaultPath, id) {
        var st = (window.MappAIStudente && window.MappAIStudente.stato) || {};
        var v = (st.vaults || []).filter(function (x) { return x.fullPath === vaultPath; })[0] || null;
        var s = (st.sessioni || []).filter(function (x) { return x.id === id; })[0];
        if (!s) return Promise.resolve();
        return invia(vaultPath, { id: s.id, nome: s.nome, tipo: s.tipo, mappa: s.mappa, titolo: s.titolo, pdf: s.pdf, html: s.html }, v ? v.folderName : '');
    }

    window.MappAIStudenteScambio = { apri: apri, guida: guida, inviaProva: inviaProva, identita: identita, chiediIdentita: chiediIdentita, ricevi: ricevi, camera: camera };
}());
