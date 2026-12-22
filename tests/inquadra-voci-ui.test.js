const {test} = require('node:test');
const assert = require('node:assert/strict');
const { scegliInBolla, avvia,vista} = require('../tools/inquadra/banco.cjs');
const conChrome = {skip:process.env.MAPPAI_TEST_IPAD !== '1'};
const pulsante = (p,nome) => p.getByRole('button',{name:nome,exact:true}).last();
const premi = (p,nome) => pulsante(p,nome).tap();
const selettore = p => p.getByRole('combobox',{name:'Voce di lettura'});
const pronuncia = p => p.evaluate(()=>provaFoglio.ultima?.voice?.voiceURI);
async function sezione(p,nome) {
    await p.locator('.mn-briciole__l--menu').last().tap();
    await p.getByRole('menuitemradio',{name:nome,exact:true}).tap();
}

test('La Cabina usa voci locali per lingua, salva la scelta e aggiorna le voci disponibili',conChrome,async t=>{
    const p=await avvia(t,{vociMultiple:true});
    await sezione(p,'Biblioteca');
    await premi(p,'Apri la Cabina di Biblioteca');
    const lingua=p.getByRole('combobox',{name:'Lingua della voce'});
    assert.deepEqual(await selettore(p).locator('..').locator('select option').allTextContents(),
        ['Automatica','Voce it-IT · it-IT','Lettura italiana · it-IT']);
    await scegliInBolla(lingua,'fr');
    await scegliInBolla(selettore(p),'fr-lecture');
    await premi(p,'Ascolta un esempio');
    assert.equal(await pronuncia(p),'fr-lecture');
    assert.ok(await pulsante(p,'Ferma esempio').isVisible());
    await scegliInBolla(lingua,'it');
    assert.equal(await p.evaluate(()=>provaFoglio.parlando),false);
    await scegliInBolla(selettore(p),'it-lettura');
    await premi(p,'Ascolta un esempio');
    assert.equal(await pronuncia(p),'it-lettura');
    await premi(p,'Fatto');
    assert.equal(await p.evaluate(()=>provaFoglio.parlando),false);
    await sezione(p,'Leggi');
    await premi(p,'Fotografa');
    await vista(p,'Testo');
    await premi(p,'Ascolta');
    assert.equal(await pronuncia(p),'it-lettura');
    await premi(p,'Pausa');
    await p.reload();

    await sezione(p,'Biblioteca');
    await p.locator('.il-libro').getByText('I semi in viaggio',{exact:true}).tap();
    await premi(p,'Apri la Cabina di Biblioteca');
    assert.equal(await selettore(p).getAttribute('value'),'it-lettura');
    assert.equal(await lingua.count(),0);
    await p.evaluate(()=>{
        provaFoglio.voci = provaFoglio.voci.filter(v=>v.voiceURI!=='it-lettura');
        speechSynthesis.dispatchEvent(new Event('voiceschanged'));
    });
    assert.equal(await selettore(p).getAttribute('value'),'');
    await premi(p,'Fatto');
    await vista(p,'Testo');
    await premi(p,'Riprendi');
    assert.equal(await pronuncia(p),'it-IT');
    assert.ok(await p.locator('.il-parola[aria-current=true]').isVisible());
    assert.deepEqual(p.esterne,[]);
    assert.deepEqual(p.errori,[]);
});

test('Il catalogo nativo tardivo non sostituisce la lingua scelta e una voce mancante non attiva il web',conChrome,async t=>{
    const p=await avvia(t);
    await p.evaluate(installaVociIPad);
    await p.evaluate(()=>{
        const plugin=Capacitor.Plugins.Inquadra;
        const carica=plugin.vociLocali;
        plugin.vociLocali=({lingua})=>lingua==='it'
            ? new Promise(resolve=>{provaFoglio.arriva=()=>resolve(carica({lingua}));})
            : carica({lingua});
        plugin.pronuncia=async ()=>{throw Error('Voce non disponibile');};
    });
    await sezione(p,'Biblioteca');
    await premi(p,'Apri la Cabina di Biblioteca');
    const lingua=p.getByRole('combobox',{name:'Lingua della voce'});
    assert.ok(await selettore(p).isDisabled());
    await scegliInBolla(lingua,'fr');
    await p.evaluate(()=>provaFoglio.arriva());
    assert.deepEqual(await selettore(p).locator('..').locator('select option').allTextContents(),['Automatica','Marie · fr-FR']);
    await scegliInBolla(selettore(p),'fr-marie');
    await premi(p,'Ascolta un esempio');
    await p.getByText('Non riesco a riprodurre la voce.').waitFor();
    assert.deepEqual(await p.evaluate(()=>provaFoglio.audio),[]);
    await scegliInBolla(lingua,'de');
    assert.ok(await selettore(p).isDisabled());
    assert.ok(await pulsante(p,'Ascolta un esempio').isDisabled());
    await premi(p,'Fatto');
    assert.deepEqual(p.errori,[]);
});

function installaVociIPad() {
    const app=window.Capacitor.Plugins.Inquadra;
    const f=window.provaFoglio;
    f.locali=[
        {voiceURI:'it-alice',lang:'it-IT',name:'Alice'},
        {voiceURI:'it-luca',lang:'it-IT',name:'Luca'},
        {voiceURI:'fr-marie',lang:'fr-FR',name:'Marie'}
    ];
    f.richieste=[];
    f.annullaVoce=[];
    app.vociLocali=async ({lingua})=>({voci:f.locali.filter(v=>v.lang.startsWith(lingua))});
    app.pronuncia=parametri=>new Promise(resolve=>{
        const {sessione}=parametri;
        const testo=window.MappAIInquadraVoce.preleva(sessione);
        f.richieste.push({parametri,testo,resolve});
    });
    app.fermaVoce=async ({sessione})=>{f.annullaVoce.push(sessione);};
}

test('Su iPad esempio e pagina usano la voce nativa scelta, senza parole nei comandi del plugin',conChrome,async t=>{
    const p=await avvia(t);
    await p.evaluate(installaVociIPad);
    const cabina=async () => {
        await premi(p,'Apri la Cabina di Biblioteca');
        await selettore(p).locator('..').locator('select option[value="it-alice"]').waitFor({state:'attached'});
    };
    const ultima=()=>p.evaluate(()=>{
        const {parametri,testo}=provaFoglio.richieste.at(-1);
        return {parametri,testo};
    });
    await sezione(p,'Biblioteca');
    await cabina();
    assert.deepEqual(await selettore(p).locator('..').locator('select option').allTextContents(),['Automatica','Alice · it-IT','Luca · it-IT']);
    await scegliInBolla(selettore(p),'it-luca');
    await premi(p,'Ascolta un esempio');
    const esempio=await ultima();
    assert.equal(esempio.parametri.voce,'it-luca');
    assert.match(esempio.testo,/Questa è la voce/);
    assert.deepEqual(Object.keys(esempio.parametri).sort(),['lingua','sessione','velocita','voce']);
    await premi(p,'Fatto');
    assert.deepEqual(await p.evaluate(()=>provaFoglio.annullaVoce),[esempio.parametri.sessione]);
    await sezione(p,'Leggi');
    await premi(p,'Fotografa');
    await vista(p,'Testo');
    await premi(p,'Ascolta');
    const prima=await ultima();
    assert.equal(prima.parametri.voce,'it-luca');
    assert.equal(prima.testo,'I semi in viaggio');
    await p.evaluate(()=>{
        provaFoglio.richieste[0].resolve({annullata:true});
        provaFoglio.richieste[1].resolve({voce:'it-luca'});
    });
    const seconda=await ultima();
    assert.match(seconda.testo,/^Il vento/);
    assert.equal(seconda.parametri.voce,'it-luca');
    await p.evaluate(id=>MappAIInquadraVoce.avanza(id,9),seconda.parametri.sessione);
    assert.equal(await p.locator('.il-parola[aria-current=true]').innerText(),'trasporta');
    await premi(p,'Pausa');
    assert.ok(await p.evaluate(id=>MappAIInquadraVoce.preleva(id)===null,seconda.parametri.sessione));
    await premi(p,'Apri la Cabina di Leggi');
    await scegliInBolla(selettore(p),'it-alice');
    await premi(p,'Fatto');
    await premi(p,'Riprendi');
    const ripresa=await ultima();
    assert.match(ripresa.testo,/^trasporta/);
    assert.equal(ripresa.parametri.voce,'it-alice');
    await p.evaluate(id=>{
        MappAIInquadraVoce.avanza(id,0);
        provaFoglio.richieste[2].resolve({voce:'it-luca'});
    },seconda.parametri.sessione);
    assert.equal(await p.locator('.il-parola[aria-current=true]').innerText(),'trasporta');
    assert.deepEqual(await p.evaluate(()=>provaFoglio.audio),[]);
    await premi(p,'Pausa');
    await p.reload();
    await p.evaluate(installaVociIPad);
    await sezione(p,'Biblioteca');
    await p.locator('.il-libro .il-titolo').tap();
    await cabina();
    assert.equal(await selettore(p).getAttribute('value'),'it-alice');
    await premi(p,'Fatto');
    await p.evaluate(()=>provaFoglio.locali.shift());
    await premi(p,'Apri la Cabina di Biblioteca');
    await selettore(p).locator('..').locator('select option[value="it-luca"]').waitFor({state:'attached'});
    assert.equal(await selettore(p).getAttribute('value'),'');
    await premi(p,'Fatto');
    assert.deepEqual(p.esterne,[]);
    assert.deepEqual(p.errori,[]);
});
