/* Bozza locale della pagina. Il plugin scambia foto e testo con il solo
   frame di Studente, fuori dai parametri e dai log delle chiamate Capacitor. */
(function () {
    'use strict';
    let attiva;

    async function preleva(id) {
        const s = attiva;
        if (!s || s.id !== id) return null;
        const dati = await new Promise((resolve,reject) => {
            const lettore = new FileReader();
            lettore.onload = () => resolve(lettore.result);
            lettore.onerror = () => reject(lettore.error);
            lettore.readAsDataURL(s.base);
        });
        return attiva === s ? dati.slice(dati.indexOf(',')+1) : null;
    }
    function ricevi(id, passaggio, jpeg, json, modello) {
        const s = attiva;
        if (!s || id !== s.id || s.passaggio !== passaggio || s.risposta) return false;
        try {
            const foto = window.MappAIInquadraCamera.immagine(jpeg);
            s.risposta = { foto, dati:json ? JSON.parse(json) : null, curvatura:modello ? JSON.parse(modello) : null };
            return true;
        } catch (_) { return false; }
    }
    function sessione(plugin, base) {
        const s = { id:window.MappAIInquadraArchivio.identificatore(), passaggio:0, base };
        attiva = s;
        return {
            async elabora(valori) {
                s.risposta = null;
                await plugin.regolaFoto({sessione:s.id, passaggio:++s.passaggio, ...valori});
                if (attiva !== s || !s.risposta) throw Error('INCOMPLETA');
                return s.risposta;
            },
            chiudi() {
                if (attiva === s) attiva = null;
                s.base = s.risposta = null;
                Promise.resolve(plugin.chiudiRegolazione({sessione:s.id})).catch(()=>{});
            }
        };
    }

    function cursore({el}, nome, valore, cambia) {
        const riga = el('label','il-cursore-foto');
        const campo = el('input');
        campo.type = 'range';
        campo.min = '0';
        campo.max = '100';
        campo.setAttribute('aria-label',nome);
        const numero = el('span','il-percentuale');
        numero.setAttribute('aria-hidden','true');
        function mostra(v) {
            campo.value = String(v);
            numero.textContent = v + '%';
            campo.setAttribute('aria-valuetext', numero.textContent);
        }
        campo.addEventListener('input',()=>{
            const v = campo.valueAsNumber;
            mostra(v);
            cambia(v);
        });
        mostra(valore);
        riga.append(el('span','',nome), numero, campo);
        return {riga, mostra, campo};
    }

    async function apri({elementi, plugin, foglio, protetta, lingua, salvaFiltri, conferma, errore}) {
        if (attiva) return;
        const {el,t,bottone,icona} = elementi;
        const base = foglio.originale || foglio.foto;
        const canale = sessione(plugin,base);
        const iniziali = foglio.dati.filtri || (foglio.originale ? {retro:65,apple:42} : {retro:0,apple:0});
        const valori = {...iniziali};
        const precedente = foglio.dati.curvatura;
        const partenza = precedente?.intensita || 0;
        let intensita = partenza;
        function parametri() {
            return {...valori, intensita, ...(precedente && intensita ? {conserva:JSON.stringify(precedente)} : {})};
        }
        const origine = foglio.dati.origine || (foglio.originale ? 'scansione' : 'archivio');
        const rileggi = !protetta && (origine === 'foto' || origine === 'scansione');
        const corpo = el('div','il-box il-regola-foto');
        const area = el('div','il-regola-area');
        const immagine = el('img');
        immagine.alt = t('Anteprima della pagina','Page preview');
        immagine.draggable = false;
        area.append(immagine);
        const lato = el('div','il-regola-comandi');
        const stato = el('p','il-regola-stato');
        stato.setAttribute('role','status');
        const fonte = URL.createObjectURL(base);
        const prima = URL.createObjectURL(foglio.foto);
        let url = prima, confronto = false, chiusa = false, scala = 1;
        let revisione = 0, inCorso, richiesta, timer, esito, inScrittura = false, applicando = false;
        const confronta = bottone(t('Originale','Original'), () => {
            confronto = !confronto;
            mostra();
        });
        confronta.prepend(icona('scan'));
        const zoom = bottone('',()=>dimensiona(scala > 1 ? 1 : 2));
        function dimensiona(nuova) {
            scala = nuova;
            const w = Math.min(area.clientWidth, area.clientHeight*foglio.dati.width/foglio.dati.height);
            immagine.style.width = (w*scala)+'px';
            zoom.setAttribute('aria-label',scala > 1 ? t('Adatta alla finestra','Fit to window') : t('Ingrandisci','Zoom in'));
            zoom.replaceChildren(icona(scala > 1 ? 'minimize' : 'zoom-in'));
            window.safeCreateIcons?.();
        }
        let cambioMisure;
        const osserva = new ResizeObserver(()=>{
            cancelAnimationFrame(cambioMisure);
            cambioMisure = requestAnimationFrame(()=>dimensiona(scala));
        });
        const fermaZoom = window.MappAIInquadraGesti.montaZoom({
            area, foto:immagine, scala:()=>scala, imposta:dimensiona, interrompi:()=>{}
        });
        function mostra() {
            confronta.setAttribute('aria-pressed', String(confronto));
            immagine.src = confronto ? fonte : url;
        }
        function impostaFoto(nuova) {
            if (url !== prima && url !== fonte) URL.revokeObjectURL(url);
            url = nuova;
            mostra();
        }
        // Una sola elaborazione alla volta. Una bozza superata non raggiunge
        // lo schermo e fra due risposte si prende solo l'ultimo valore richiesto.
        function elabora() {
            if (chiusa || inCorso || !richiesta) return;
            const passo = richiesta;
            richiesta = null;
            inCorso = canale.elabora({...passo.valori, anteprima:true, rileggi:false}).then(risultato=>{
                if (chiusa || revisione !== passo.id) return;
                if (passo.valori.intensita && !risultato.curvatura) {
                    if (precedente) throw Error('GEOMETRIA');
                    lasciaPiana();
                    if (!modificata()) return impostaFoto(prima);
                }
                impostaFoto(URL.createObjectURL(risultato.foto));
            }).catch(()=>{
                if (!chiusa && revisione === passo.id)
                    stato.textContent = t('Anteprima non disponibile. Riprova.','Preview unavailable. Try again.');
            }).finally(()=>{
                inCorso = null;
                if (!richiesta) area.removeAttribute('aria-busy');
                else elabora();
            });
        }
        function fermaBozza() {
            clearTimeout(timer);
            revisione++;
            richiesta = null;
            area.removeAttribute('aria-busy');
        }
        let prossime = false, azione;
        const riusa = elementi.opzione(t('Usa anche per le prossime scansioni','Use for future scans too'),false,v=>{
            prossime = v;
            abilita();
        });
        function modificata() {
            return valori.retro !== iniziali.retro || valori.apple !== iniziali.apple || intensita !== partenza;
        }
        function abilita() {
            azione.disabled = applicando || (!modificata() && !prossime);
        }
        function aggiorna() {
            abilita();
            fermaBozza();
            confronto = false;
            stato.textContent = '';
            mostra();
            if (!modificata()) return impostaFoto(prima);
            if (!valori.retro && !valori.apple && !intensita) return impostaFoto(fonte);
            richiesta = {id:revisione, valori:parametri()};
            area.setAttribute('aria-busy','true');
            timer = setTimeout(elabora,35);
        }
        const retro = cursore(elementi,t('Riduzione del retro','Reduce show-through'), valori.retro, n=>{
            valori.retro = n;
            aggiorna();
        });
        const apple = cursore(elementi,t('Ombre e contrasto','Shadows and contrast'), valori.apple, n=>{
            valori.apple = n;
            aggiorna();
        });
        const curva = rileggi ? cursore(elementi,t('Curvatura del libro','Book curvature'),intensita,n=>{
            intensita = n;
            aggiorna();
        }) : null;
        function lasciaPiana() {
            intensita = 0;
            curva?.mostra(0);
            abilita();
            stato.textContent = t('Curvatura non rilevata. La forma della pagina resta invariata.',
                'No reliable curve detected. The page shape stays unchanged.');
        }
        function ripristina() {
            intensita = partenza;
            curva?.mostra(partenza);
            prossime = riusa.querySelector('input').checked = false;
            Object.assign(valori,iniziali);
            retro.mostra(valori.retro);
            apple.mostra(valori.apple);
            aggiorna();
        }
        async function applica(box) {
            if (applicando || chiusa) return;
            if (!modificata()) {
                if (prossime) salvaFiltri(valori);
                box.querySelector('.mm-close').click();
                return;
            }
            applicando = true;
            fermaBozza();
            const comandi = box.querySelectorAll('input,button:not([data-azione="annulla"],.mm-close)');
            const uscite = box.querySelectorAll('[data-azione="annulla"],.mm-close');
            for (const b of comandi) b.disabled = true;
            stato.textContent = rileggi ? t('Riconosco il testo…','Recognizing text…') : t('Aggiorno la foto…','Updating photo…');
            try {
                await inCorso;
                if (chiusa) return;
                // Il Blob proveniente da IndexedDB può dipendere dal record che stiamo
                // sostituendo in WebKit. Mantieni byte autonomi anche a filtri spenti.
                const originale = new Blob([await base.arrayBuffer()],{type:'image/jpeg'});
                if (chiusa) return;
                const attivi = valori.retro > 0 || valori.apple > 0 || intensita > 0;
                const risultato = attivi || rileggi
                    ? await canale.elabora({...parametri(), anteprima:false, rileggi, lingua})
                    : {foto:originale};
                if (chiusa) return;
                const modello = risultato.curvatura;
                if (intensita && !modello && !precedente) {
                    lasciaPiana();
                    impostaFoto(modificata() ? URL.createObjectURL(risultato.foto) : prima);
                    return;
                }
                if (intensita && (!modello || modello.intensita !== intensita || (precedente &&
                    ['sinistra','alto','basso'].some(k=>modello[k] !== precedente[k])))) throw Error('GEOMETRIA');
                await window.MappAIInquadraCamera.verificaFoto(risultato.foto,foglio.dati);
                if (chiusa) return;
                const nuovi = risultato.dati;
                if (rileggi && (nuovi?.width !== foglio.dati.width || nuovi?.height !== foglio.dati.height ||
                    !Array.isArray(nuovi.lines) || (foglio.dati.lines.length && !nuovi.lines.length))) {
                    throw {code:'OCR'};
                }
                const dati = {...foglio.dati, ...(rileggi ? nuovi : {}), origine, filtri:{...valori}};
                if (intensita) dati.curvatura = modello;
                else delete dati.curvatura;
                if (rileggi) dati.impaginazione = 2;
                inScrittura = true;
                for (const b of uscite) b.disabled = true;
                await conferma({dati, foto:attivi ? risultato.foto : originale, originale:attivi ? originale : undefined},rileggi);
                if (prossime) salvaFiltri(valori);
                esito = {rileggi};
            } catch (e) {
                if (!chiusa) stato.textContent = e?.code === 'OCR'
                    ? t('Testo non riconosciuto. Prova a ridurre i filtri.','Text not recognized. Try lowering the filters.')
                    : e?.code && ['SPAZIO','CAMBIATA','MANCANTE'].includes(e.code) ? errore(e)
                    : t('Foto invariata. Riprova.','Photo unchanged. Try again.');
            } finally {
                inScrittura = applicando = false;
                for (const b of [...comandi,...uscite]) b.disabled = false;
                abilita();
            }
            if (esito) box.querySelector('.mm-close').click();
        }
        const barra = el('div','il-regola-barra');
        barra.append(confronta,zoom);
        const nota = rileggi ? t('Applica per aggiornare anche il testo.','Apply to update the text too.')
            : protetta ? t('Testo e rimandi restano invariati.','Text and references stay in place.')
            : origine === 'testoPDF' ? t('Il testo del PDF resta invariato.','PDF text stays unchanged.')
            : t('Usi la copia disponibile. Il testo resta invariato.','Using the available copy. Text stays unchanged.');
        lato.append(barra, retro.riga, apple.riga, riusa);
        if (curva) lato.append(curva.riga);
        lato.append(el('p','il-regola-nota',nota), stato);
        corpo.append(lato,area);
        mostra();
        try {
            await window.MappAIModal.open({
                titolo:t('Regola foto','Adjust photo'), icona:'sliders-horizontal', taglia:'xl',
                invio:false, veloChiude:false, sezioni:[{id:'regola',testo:immagine.alt}],
                azioni:[{id:'ripristina',etichetta:t('Ripristina','Reset'),chiude:false},
                    {id:'annulla',etichetta:t('Annulla','Cancel')},
                    {id:'applica',etichetta:t('Applica','Apply'),ruolo:'primario',chiude:false}],
                suApertura(box) {
                    box.classList.add('il-finestra-regola');
                    box.querySelector('.mm-body').replaceChildren(corpo);
                    azione = box.querySelector('[data-azione="applica"]');
                    abilita();
                    osserva.observe(area);
                    dimensiona(1);
                },
                suAzione(ev,box) {
                    if (ev.azione === '__esc' && inScrittura) return false;
                    if (ev.azione === 'ripristina') ripristina();
                    if (ev.azione === 'applica') applica(box);
                }
            });
            return esito;
        } finally {
            chiusa = true;
            clearTimeout(timer);
            richiesta = null;
            canale.chiudi();
            osserva.disconnect();
            cancelAnimationFrame(cambioMisure);
            fermaZoom();
            for (const v of new Set([fonte,prima,url])) URL.revokeObjectURL(v);
        }
    }
    window.MappAIInquadraRegola = {apri, cursore, preleva, ricevi};
})();
