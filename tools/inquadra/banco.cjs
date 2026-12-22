// Solo collaudo in Chrome, mai copiato in public. Il documento di prova nasce
// qui oppure dalla prova Swift su un foglio sintetico. Nessun servizio esterno.
const fs = require('node:fs');
const path = require('node:path');

function installa({ caso, nativa, spento, lingua, pdf, vociMultiple, tastiera }) {
    if (spento) localStorage.setItem('mappai_studente_inquadra', '0');
    if (lingua) localStorage.setItem('mappai_language', lingua);
    window.provaFoglio = { caso, audio: [], opzioni: [], annullati: 0 };
    const prova = window.provaFoglio;
    function pagina(numero) {
        if (nativa && numero === 1) return nativa;
        const canvas = document.createElement('canvas');
        canvas.width = 1200; canvas.height = 1600;
        const c = canvas.getContext('2d');
        c.fillStyle = 'white'; c.fillRect(0, 0, 1200, 1600);
        c.fillStyle = '#23272d'; c.textBaseline = 'top';
        const lines = [];
        function stampa(text, y, corpo = 42, confidence = .96) {
            c.font = corpo + 'px sans-serif';
            c.fillText(text, 108, y);
            const words = [...text.matchAll(/\S+/g)].map(m => {
                const x = 108 + c.measureText(text.slice(0, m.index)).width;
                return { start: m.index, length:m[0].length, box: [x/1200, y/1600, c.measureText(m[0]).width/1200, corpo/1600] };
            });
            lines.push({text, confidence, words, box:[.09, y/1600, c.measureText(text).width/1200, corpo/1600]});
        }
        if (prova.caso !== 'vuota') {
            stampa(numero === 1 ? 'I semi in viaggio' : 'La germinazione', 125, 66);
            stampa('Il vento trasporta i semi leggeri.', 268);
            stampa('Ogni seme cerca un terreno adatto.', 330);
            stampa('6. Conta i frutti sul ramo.', 512);
            stampa('7. Cerchia i frutti che NON hanno semi.', 680, 43, prova.caso === 'dubbio' ? .38 : .97);
            stampa('8. Disegna una mela.', 852);
        }
        return { dati: { width:1200, height:1600, lines }, jpeg: canvas.toDataURL('image/jpeg').split(',')[1] };
    }
    window.Capacitor = {
        isNativePlatform: () => true,
        Plugins: { Inquadra: {
            async esportaMappa({sessione}) {
                const file = window.MappAIInquadraEsporta.preleva(sessione);
                if (!file) throw Error('Nessuna cartella');
                if (prova.caso === 'annullaCartella') return {annullata:true};
                prova.cartella = file;
                return {annullata:false};
            },
            async detta({sessione}) {
                if (prova.caso === 'microfono') throw {code:'MICROFONO'};
                if (prova.caso === 'ingressoAudio') throw {code:'INGRESSO'};
                let versione = 0;
                prova.detta = testo => window.MappAIInquadraDettatura.ricevi(sessione,testo,++versione);
                prova.microfonoPronto = () => prova.detta('');
                if (prova.caso !== 'attendeVoce') prova.microfonoPronto();
                return new Promise(r => {prova.fineVoce = r;});
            },
            async fineDettatura({annulla}) {
                if (annulla || prova.caso !== 'attendeVoce') prova.fineVoce?.({annullata:annulla});
            },
            async scatta(opzioni) {
                prova.opzioni.push(opzioni);
                if (prova.caso === 'negata') throw { code: 'NEGATA' };
                if (prova.caso === 'annulla') return { annullato: true };
                if (prova.caso === 'attende') return new Promise(resolve => { prova.fine = resolve; });
                const pagine = opzioni.multipla ? 2 : 1;
                for (let i = 1; i <= pagine; i++) {
                    const p = pagina(i);
                    if (!window.MappAIInquadraCamera.ricevi(opzioni.sessione, JSON.stringify(p.dati), p.jpeg))
                        throw Error('La sessione ha rifiutato la pagina');
                }
                return { pagine };
            },
            async annulla() { prova.annullati++; prova.fine?.({ annullato:true }); }
        } }
    };
    if (typeof tastiera === 'boolean') {
        const inquadra = window.Capacitor.Plugins.Inquadra;
        inquadra.statoTastiera = async () => ({collegata:tastiera});
        inquadra.addListener = async (evento, aggiorna) => {
            if (evento === 'tastieraCambiata') prova.cambiaTastiera = collegata => aggiorna({collegata});
            return {remove:async () => { delete prova.cambiaTastiera; }};
        };
    }
    if (pdf) window.Capacitor.Plugins.Inquadra.importaPDF = async ({sessione,lingua}) => {
        prova.linguaPDF = lingua;
        if (prova.caso === 'pdfProtetto') throw {code:'PDF_PROTETTO'};
        if (prova.caso === 'pdfAnnullato') return {annullato:true};
        for (let i = 1; i <= 2; i++) {
            const p = pagina(i);
            if (!window.MappAIInquadraCamera.ricevi(sessione,JSON.stringify(p.dati),p.jpeg,2))
                throw {code:'INCOMPLETA'};
            if (i === 1 && prova.caso === 'pdfAttende') {
                return new Promise(resolve => { prova.fine = resolve; });
            }
        }
        return {pagine:2,titolo:'Piante e semi'};
    };
    prova.voci = ['it-IT','en-US','de-DE','fr-FR'].map(lang =>
        ({lang, localService:true, name:'Voce ' + lang, voiceURI:lang}));
    if (vociMultiple) prova.voci.push(
        {lang:'it-IT',localService:true,name:'Lettura italiana',voiceURI:'it-lettura'},
        {lang:'fr-FR',localService:true,name:'Lecture française',voiceURI:'fr-lecture'},
        {lang:'it-IT',localService:false,name:'Voce remota',voiceURI:'online'}
    );
    Object.defineProperty(window, 'speechSynthesis', { value:Object.assign(new EventTarget(),{
        getVoices: () => prova.voci,
        cancel: () => { prova.parlando = false; },
        speak: u => { prova.audio.push(u.text); prova.ultima = u; prova.parlando = true; }
    })});
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
}

async function avvia(t, opzioni = {}) {
    const { chromium } = require('playwright');
    const browser = await chromium.launch({ channel: 'chrome' });
    t.after(() => browser.close());
    const root = fs.realpathSync(path.join(__dirname, '../../public'));
    const { width = 1180, height = 820 } = opzioni;
    const page = await browser.newPage({ viewport:{width, height}, isMobile:true, hasTouch:true });
    page.setDefaultTimeout(4500);
    page.errori = [];
    page.esterne = [];
    page.on('pageerror', e => page.errori.push(e.message));
    await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin !== 'https://studente.test') { page.esterne.push(url.origin); return route.abort(); }
        const file = path.join(root, decodeURIComponent(url.pathname));
        if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.realpathSync(file) !== file)
            return route.fulfill({status:404, body:''});
        return route.fulfill({path:file});
    });
    await page.addInitScript(installa, opzioni);
    await page.goto('https://studente.test/index.html');
    await page.locator('[data-nav]').filter({hasText:'Sistema Albero'}).waitFor();
    await page.evaluate(() => document.fonts.ready);
    return page;
}
async function vista(pagina, nome) {
    const comando = pagina.getByRole('button',{name:/^(Foto|Testo|Mista)$/});
    for (let giro = 0; giro < 3; giro++) {
        if (await comando.innerText() === nome) return;
        await comando.tap();
    }
    throw Error('Non è comparsa la vista ' + nome);
}
async function azioneFoto(pagina, nome) {
    await pagina.locator('.il-lettura .il-cabina').tap();
    await pagina.getByRole('dialog').last().getByRole('button',{name:nome,exact:true}).tap();
}
async function avanza(pagina, attuale) {
    await pagina.locator('.il-strumenti-progetto').getByRole('button',{name:attuale,exact:true}).tap();
}
module.exports = { avvia, installa, vista, azioneFoto, avanza };
