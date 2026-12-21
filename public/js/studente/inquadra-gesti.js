/* Un dito, una sola intenzione per volta. Il percorso a due tocchi permette
   di selezionare una zona senza trascinare o tenere fermo il dito. */
(function () {
    'use strict';
    const Core = window.MappAIInquadraCore;

    function montaZoom({area, foto, scala, imposta, interrompi}) {
        const eventi = new AbortController();
        const opzioni = {passive:false, signal:eventi.signal};
        let presa;
        function medi(e) {
            const tocchi = [...e.touches].filter(t => area.contains(t.target));
            if (tocchi.length !== 2) return;
            const [a,b] = tocchi;
            const distanza = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
            if (!distanza) return;
            return {x:(a.clientX+b.clientX)/2, y:(a.clientY+b.clientY)/2, distanza};
        }
        function inizia(e) {
            const centro = medi(e);
            if (!centro) return;
            const r = foto.getBoundingClientRect();
            if (!r.width || !r.height) return;
            presa = {distanza:centro.distanza, scala:scala(),
                x:(centro.x - r.left)/r.width, y:(centro.y - r.top)/r.height};
            interrompi();
            if (e.cancelable) e.preventDefault();
        }
        function muovi(e) {
            const centro = presa && medi(e);
            if (!centro) return;
            if (e.cancelable) e.preventDefault();
            const nuova = Math.round(presa.scala * centro.distanza / presa.distanza * 100) / 100;
            imposta(Math.max(1, Math.min(3, nuova)));
            const r = foto.getBoundingClientRect();
            area.scrollLeft += r.left + presa.x * r.width - centro.x;
            area.scrollTop += r.top + presa.y * r.height - centro.y;
        }
        function fine() { presa = null; }
        area.addEventListener('touchstart', inizia, opzioni);
        area.addEventListener('touchmove', muovi, opzioni);
        area.addEventListener('touchend', fine, opzioni);
        area.addEventListener('touchcancel', fine, opzioni);
        return () => eventi.abort();
    }
    function monta({ elementi, foto, brano, strumenti, richiamo, pagina, ascolta, sospendi }) {
        const { el, t, bottone, alterna } = elementi;
        const gruppo = el('div', 'il-gesti');
        const parola = alterna([t('Frasi', 'Sentences'), t('Parola', 'Word')], () => cambia('parola'));
        const zona = bottone(t('Zona', 'Area'), () => cambia('zona'));
        gruppo.append(parola.bottone, zona);
        strumenti.append(gruppo);
        const selezione = el('div', 'il-rettangolo');
        foto.append(selezione);
        let modo = '', inizio, gesto, attesa, scartaClick = false, scelta, marcatore, fotoVisibile = true;
        function togliScelta() {
            scelta?.classList.remove('il-scelta');
            scelta = null;
        }
        function annulla() {
            clearTimeout(attesa);
            gesto = null;
        }
        function imposta(stato) {
            annulla();
            togliScelta();
            modo = stato;
            inizio = null;
            selezione.hidden = true;
            foto.classList.toggle('il-seleziona', modo === 'zona');
            parola.mostra(modo === 'parola' ? 1 : 0);
            parola.bottone.setAttribute('aria-pressed', String(modo === 'parola'));
            zona.setAttribute('aria-pressed', String(modo === 'zona'));
            parola.bottone.disabled = !pagina().blocchi.length;
            zona.disabled = parola.bottone.disabled || !fotoVisibile;
            richiamo.textContent = parola.bottone.disabled ? t('Non riconosco il testo. Prova con più luce e avvicina l’iPad.', 'No text found. Move closer and try with more light.')
                : modo === 'parola' ? t('Tocca una parola per ascoltarla.', 'Tap a word to listen.')
                : modo === 'zona' ? t('Tocca due angoli opposti o trascina sulla foto.', 'Tap opposite corners or drag on the photo.')
                : '';
        }
        function cambia(stato) {
            if (modo === stato) return imposta('');
            sospendi();
            imposta(stato);
        }
        function xy(e) {
            const r = foto.getBoundingClientRect();
            const limita = v => Math.min(1, Math.max(0, v));
            return [limita((e.clientX - r.left) / r.width), limita((e.clientY - r.top) / r.height)];
        }
        function singola(v) {
            if (v) ascolta([v]);
            else richiamo.textContent = t('Qui non trovo una parola. Prova nella vista Testo.', 'No word found here. Try Text view.');
        }
        function rettangolo([x, y], [x2, y2]) {
            Object.assign(selezione.style, {
                left: 100 * Math.min(x, x2) + '%', top: 100 * Math.min(y, y2) + '%',
                width: 100 * Math.abs(x - x2) + '%', height: 100 * Math.abs(y - y2) + '%'
            });
            selezione.hidden = false;
        }
        function area(fine) {
            const parti = Core.zona(pagina(), inizio, fine);
            const da = inizio;
            imposta('');
            if (!parti.length) {
                richiamo.textContent = t('Qui non trovo testo. Riprova con una zona più grande.', 'No text found. Try a larger area.');
                return;
            }
            rettangolo(da, fine);
            ascolta(parti);
        }
        function vediParola(e) {
            return foto.contains(e.target) ? Core.parolaAlTocco(pagina(), ...xy(e)) : e.target.closest('.il-parola')?.parola;
        }
        function giu(e) {
            annulla();
            if (e.button !== 0 || !e.isPrimary) return;
            scartaClick = false;
            togliScelta();
            const ritaglio = modo === 'zona' && foto.contains(e.target);
            if (modo === 'zona' && !ritaglio) imposta('');
            gesto = { id:e.pointerId, x:e.clientX, y:e.clientY, ritaglio, secondo:!!inizio, mosso:false };
            if (ritaglio) {
                foto.setPointerCapture(e.pointerId);
                if (!inizio) inizio = xy(e);
                rettangolo(inizio, xy(e));
            } else {
                selezione.hidden = true;
                const v = vediParola(e);
                if (v && !modo && !marcatore) attesa = setTimeout(() => {
                    scartaClick = true;
                    singola(v);
                }, 500);
            }
        }
        function muovi(e) {
            if (!gesto || gesto.id !== e.pointerId) return;
            if (Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y) > 9) {
                clearTimeout(attesa);
                gesto.mosso = scartaClick = true;
            }
            if (gesto.ritaglio) rettangolo(inizio, xy(e));
        }
        function su(e) {
            if (!gesto || gesto.id !== e.pointerId) return;
            muovi(e);
            if (gesto.ritaglio) {
                scartaClick = true;
                if (gesto.mosso || gesto.secondo) area(xy(e));
                else richiamo.textContent = t('Ora tocca l’angolo opposto.', 'Now tap the opposite corner.');
            }
            annulla();
        }
        for (const nodo of [foto, brano]) {
            nodo.addEventListener('pointerdown', giu);
            nodo.addEventListener('pointermove', muovi);
            nodo.addEventListener('pointerup', su);
            nodo.addEventListener('pointerleave', () => { if (!gesto?.ritaglio) annulla(); });
            nodo.addEventListener('pointercancel', () => { annulla(); if (modo === 'zona') imposta('zona'); });
            nodo.addEventListener('contextmenu', e => e.preventDefault());
            nodo.addEventListener('click', e => {
                if (scartaClick && e.detail !== 0) { e.stopImmediatePropagation(); return; }
                if (modo !== 'parola' && !marcatore) return;
                e.stopImmediatePropagation();
                const v = e.detail === 0
                    ? (e.target.closest('.il-parola') || scelta || e.target.querySelector('.il-parola'))?.parola
                    : vediParola(e);
                if (marcatore) marcatore(v,nodo === foto);
                else singola(v);
            }, true);
        }
        brano.addEventListener('focusout', togliScelta);
        brano.addEventListener('keydown', e => {
            if ((!marcatore && modo !== 'parola') || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
            e.preventDefault();
            const tutte = [...e.target.querySelectorAll('.il-parola')];
            if (!tutte.length) return;
            const i = tutte.indexOf(scelta);
            togliScelta();
            scelta = tutte[i < 0 ? 0 : Math.max(0, Math.min(tutte.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)))];
            scelta.classList.add('il-scelta');
            scelta.scrollIntoView({block:'nearest'});
        });
        return {
            evidenzia(fn) { marcatore = fn; togliScelta(); },
            azzera: () => imposta(''),
            vista(visibile) {
                fotoVisibile = visibile;
                if (!visibile && modo === 'zona') imposta('');
                zona.disabled = !fotoVisibile || !pagina().blocchi.length;
            },
            interrompiTocco() {
                annulla();
                inizio = null;
                selezione.hidden = true;
                scartaClick = true;
            },
            annulla
        };
    }
    window.MappAIInquadraGesti = { monta, montaZoom };
})();
