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
        if (Array.isArray(nativa)) return nativa[numero-1];
        if (nativa && numero === 1) return nativa;
        const {caso} = prova;
        const canvas = document.createElement('canvas');
        canvas.width = 1200; canvas.height = 1600;
        const c = canvas.getContext('2d');
        c.fillStyle = 'white'; c.fillRect(0, 0, 1200, 1600);
        c.fillStyle = '#23272d'; c.textBaseline = 'top';
        const lines = [];
        function stampa(text, y, corpo = 42, confidence = .96, sx = 108) {
            c.font = corpo + 'px sans-serif';
            c.fillText(text, sx, y);
            const words = [...text.matchAll(/\S+/g)].map(m => {
                const x = sx + c.measureText(text.slice(0, m.index)).width;
                return { start: m.index, length:m[0].length, box: [x/1200, y/1600, c.measureText(m[0]).width/1200, corpo/1600] };
            });
            lines.push({text, confidence, words, box:[sx/1200, y/1600, c.measureText(text).width/1200, corpo/1600]});
        }
        if (prova.caso === 'libro') {
            stampa('Le piante',100,62);
            stampa('La fotosin-',230,40);
            stampa('Il suolo ospita',264,40,.98,674);
            stampa('tesi usa la luce.',296,40);
            stampa('radici.',330,40,.98,674);
        } else if (prova.caso !== 'vuota') {
            stampa(numero === 1 ? 'I semi in viaggio' : 'La germinazione', 125, 66);
            stampa('Il vento trasporta i semi leggeri.', 268);
            stampa('Ogni seme cerca un terreno adatto.', 330);
            stampa('6. Conta i frutti sul ramo.', 512);
            stampa('7. Cerchia i frutti che NON hanno semi.', 680, 43, prova.caso === 'dubbio' ? .38 : .97);
            stampa('8. Disegna una mela.', 852);
        }
        const jpeg = canvas.toDataURL('image/jpeg').split(',')[1];
        let originale;
        if (caso === 'pulizia' || caso === 'regola') {
            c.fillStyle = '#888';
            c.fillRect(0,0,60,60);
            originale = canvas.toDataURL('image/jpeg').split(',')[1];
        }
        const dati = { width:1200, height:1600, lines };
        if (caso === 'regola') {
            dati.origine = 'foto';
            dati.filtri = {retro:65,apple:42};
        }
        return { dati, jpeg, originale };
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
                const scatti = opzioni.multipla ? 2 : 1;
                let pagine = 0;
                for (let i = 1; i <= scatti; i++) {
                    const unLibro = prova.caso === 'aperto' && opzioni.separa;
                    const foto = unLibro ? [pagina(1),pagina(2)] : [pagina(i)];
                    if (prova.guasto && foto.length===2)
                        foto[1].jpeg = prova.guasto === 'troncato' ? '/9j/AAAB/9k=' : 'rotto';
                    const lati = foto.map(p=>({...p,dati:JSON.stringify(p.dati)}));
                    if (!window.MappAIInquadraCamera.riceviScatto(opzioni.sessione,lati))
                        throw {code:'INCOMPLETA'};
                    pagine += foto.length;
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
    if (pdf) window.Capacitor.Plugins.Inquadra.importaPDF = async ({sessione,lingua,debleed,documento,retro,apple}) => {
        prova.intensitaPDF = [retro,apple];
        prova.filtriPDF = {debleed,documento};
        prova.linguaPDF = lingua;
        if (prova.caso === 'pdfProtetto') throw {code:'PDF_PROTETTO'};
        if (prova.caso === 'pdfAnnullato') return {annullato:true};
        for (let i = 1; i <= 2; i++) {
            const p = pagina(i);
            if (caso === 'regola') {
                p.dati.origine = i === 1 ? 'testoPDF' : 'scansione';
                if (i === 1) delete p.dati.filtri;
            }
            if (!window.MappAIInquadraCamera.ricevi(sessione,JSON.stringify(p.dati),p.jpeg,2,i===2 ? p.originale : undefined))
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
        // iPadOS 26.5 scarta l'intera lista di selettori se non riconosce
        // ::picker(select). Usiamo il parser CSS del motore anche per questo caso.
        if (opzioni.senzaPicker && file.endsWith('.css')) {
            const css = fs.readFileSync(file,'utf8').replaceAll('::picker(select)','::pseudo-non-supportato(select)');
            return route.fulfill({contentType:'text/css',body:css});
        }
        return route.fulfill({path:file});
    });
    await page.addInitScript(installa, opzioni);
    await page.goto('https://studente.test/index.html');
    await pronta(page);
    return page;
}
function pluginFoto() {
    const n = Capacitor.Plugins.Inquadra;
    const f = provaFoglio;
    f.render = [];
    f.chiusure = [];
    n.chiudiRegolazione = async ({sessione}) => { f.chiusure.push(sessione); };
    n.regolaFoto = async op => {
        const {sessione,passaggio,anteprima,retro,apple,rileggi} = op;
        const canale = window.MappAIInquadraRegola;
        const base = await canale.preleva(sessione);
        if (!base?.startsWith('/9j/')) throw Error('Originale assente');
        f.render.push(op);
        if (f.attendi) {
            f.attendi = false;
            await new Promise(r=>{ f.sblocca = r; });
        }
        if (f.errore) throw Error('Immagine non disponibile');
        // Il plugin è simulato. Il filtro effettivo è verificato da ProvaRegolazione.swift.
        const img = new Image();
        img.src = 'data:image/jpeg;base64,'+base;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.width; c.height = img.height;
        const ctx = c.getContext('2d');
        ctx.drawImage(img,0,0);
        f.tonoPartenza = ctx.getImageData(16,16,1,1).data[0];
        const curva = op.intensita && !f.piana
            ? {...(op.conserva ? JSON.parse(op.conserva) : {sinistra:true,basso:0.01,alto:0.02}),intensita:op.intensita} : null;
        const v = 40 + retro + apple + (curva?.intensita||0);
        ctx.fillStyle = 'rgb('+[v,v,v].join(',')+')';
        ctx.fillRect(0,0,60,60);
        const jpeg = c.toDataURL('image/jpeg').split(',')[1];
        const ocr = !anteprima && rileggi ? JSON.stringify({
            width:1200, height:1600, lines:f.vuota ? [] : [{text:'Nuovo testo',confidence:1,box:[.1,.1,.75,.05]}]
        }) : '';
        if (!canale.ricevi(sessione,passaggio,f.corrotta && !anteprima ? '/9j/AAAA' : jpeg,ocr,curva ? JSON.stringify(curva) : '')) throw Error('Sessione terminata');
    };
}

// Studia ridisegna le briciole una volta letta la libreria. Anche dopo un
// reload, attendi la voce della mappa di prova prima di aprire quel menu.
async function pronta(page) {
    await page.locator('[data-nav]').filter({hasText:'Sistema Albero'}).waitFor();
    await page.evaluate(() => document.fonts.ready);
}
async function ricarica(page) {
    await page.reload();
    await pronta(page);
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
async function scegliInBolla(campo, valore) {
    await campo.tap();
    const lista = campo.page().getByRole('listbox');
    const opzione = typeof valore === 'object'
        ? lista.getByRole('option',{name:valore.label,exact:true})
        : lista.locator('[role="option"][data-valore='+JSON.stringify(String(valore))+']');
    await opzione.tap();
    await lista.waitFor({state:'hidden'});
}
module.exports = { pluginFoto, scegliInBolla, avvia, ricarica, installa, vista, azioneFoto, avanza };
