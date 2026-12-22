const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');

function configurazione(nome, versione, build) {
    return `buildSettings = {
        CURRENT_PROJECT_VERSION = ${build};
        MARKETING_VERSION = ${versione};
        PRODUCT_BUNDLE_IDENTIFIER = com.insegnai.mappai.studente;
        TARGETED_DEVICE_FAMILY = "1,2";
    };
    name = ${nome};
`;
}

function progetto(t, debug = ['1.0', '1'], release = debug) {
    const ios = mkdtempSync(join(tmpdir(), 'inquadra-plist-'));
    t.after(() => rmSync(ios, { recursive: true, force: true }));
    const plist = join(ios, 'App/App/Info.plist');
    mkdirSync(join(ios, 'App/App'), {recursive: true});
    mkdirSync(join(ios, 'App/App.xcodeproj'));
    writeFileSync(plist, '<plist version="1.0"><dict></dict></plist>');
    const file = join(ios, 'App/App.xcodeproj/project.pbxproj');
    writeFileSync(file, configurazione('Debug', ...debug) + configurazione('Release', ...release));
    const prepara = () => execFileSync('python3', [join(__dirname, '../tools/plist-ipad.py'), ios], {stdio:'pipe'});
    return { plist, file, prepara, leggi: () => readFileSync(file, 'utf8') };
}

test('il progetto rigenerato distingue la fotocamera dalla dettatura della mappa e non accede al rullino', t => {
    const {prepara, plist} = progetto(t);
    prepara();
    const dati = readFileSync(plist, 'utf8');
    assert.match(dati, /NSCameraUsageDescription<\/key>\s*<string>[^<]*QR/i);
    assert.match(dati, /NSCameraUsageDescription<\/key>\s*<string>[^<]*(fogli|document|pagin)[^<]*(legg|lettur)/i);
    assert.doesNotMatch(dati, /NSPhotoLibrary/);
    assert.match(dati, /NSMicrophoneUsageDescription<\/key>\s*<string>[^<]*dett[^<]*mappa/i);
    assert.match(dati, /NSSpeechRecognitionUsageDescription<\/key>\s*<string>[^<]*solo su questo iPad[^<]*tastiera/i);
    prepara();
    assert.equal(readFileSync(plist, 'utf8'), dati);
});

test('la preparazione iPad allinea sia il modello Capacitor sia le versioni diverse di Debug e Release', t => {
    for (const impostazioni of [[], [['1.1', '6'], ['1', '4']], [['1.1', '15'], ['1.1', '15']]]) {
        const {prepara, leggi} = progetto(t, ...impostazioni);
        prepara();
        const atteso = (configurazione('Debug', '1.1', '16') + configurazione('Release', '1.1', '16'))
            .replaceAll('"1,2"', '2');
        assert.equal(leggi(), atteso);
        prepara();
        assert.equal(leggi(), atteso);
    }
});

test('le versioni future vincono per valore numerico e la preparazione non consuma una build', t => {
    const {prepara, leggi} = progetto(t, ['1.9', '17'], ['1.10.1', '16.2']);
    prepara();
    assert.equal(leggi(), (configurazione('Debug', '1.10.1', '17') + configurazione('Release', '1.10.1', '17'))
        .replaceAll('"1,2"', '2'));
    const prima = leggi();
    prepara();
    assert.equal(leggi(), prima);
});

test('una configurazione sconosciuta non viene sovrascritta, nemmeno nel plist', t => {
    const {file, plist, prepara, leggi} = progetto(t);
    const sorgente = leggi();
    const originale = readFileSync(plist, 'utf8');
    for (const testo of [
        sorgente.replace('MARKETING_VERSION = 1.0;', 'MARKETING_VERSION = "$(VERSIONE)";'),
        sorgente.replace('CURRENT_PROJECT_VERSION = 1;', ''),
        sorgente.replace('1.0;', '1.0.1.4;'),
        sorgente.replace('name = Debug;', 'name = Release;'),
        sorgente.replace('com.insegnai.mappai.studente', 'com.esempio.altraapp')
    ]) {
        writeFileSync(file, testo);
        assert.throws(prepara, /MARKETING_VERSION|CURRENT_PROJECT_VERSION|Configurazioni iPad/);
        assert.equal(leggi(), testo);
        assert.equal(readFileSync(plist, 'utf8'), originale);
    }
});

test('il plugin iPad proviene dai sorgenti del Reader e il lock lo risolve in locale', () => {
    const pkg = require('../package.json');
    const lock = require('../package-lock.json');
    assert.equal(pkg.dependencies['mappai-inquadra'], 'file:plugins/mappai-inquadra');
    assert.equal(lock.packages['node_modules/mappai-inquadra'].resolved, 'plugins/mappai-inquadra');
    const plugin = require('../plugins/mappai-inquadra/package.json');
    assert.equal(plugin.capacitor.ios.src, 'ios');
    assert.doesNotThrow(() => readFileSync(join(__dirname, '../plugins/mappai-inquadra/Package.swift')));
});
