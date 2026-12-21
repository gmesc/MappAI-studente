const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');

test('il progetto rigenerato distingue la fotocamera dalla dettatura della mappa e non accede al rullino', t => {
    const ios = mkdtempSync(join(tmpdir(), 'inquadra-plist-'));
    t.after(() => rmSync(ios, { recursive: true, force: true }));
    const plist = join(ios, 'App/App/Info.plist');
    mkdirSync(join(ios, 'App/App'), {recursive: true});
    mkdirSync(join(ios, 'App/App.xcodeproj'));
    writeFileSync(plist, '<plist version="1.0"><dict></dict></plist>');
    writeFileSync(join(ios, 'App/App.xcodeproj/project.pbxproj'), 'TARGETED_DEVICE_FAMILY = "1,2";');
    const prepara = () => execFileSync('python3', [join(__dirname, '../tools/plist-ipad.py'), ios]);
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

test('il plugin iPad proviene dai sorgenti del Reader e il lock lo risolve in locale', () => {
    const pkg = require('../package.json');
    const lock = require('../package-lock.json');
    assert.equal(pkg.dependencies['mappai-inquadra'], 'file:plugins/mappai-inquadra');
    assert.equal(lock.packages['node_modules/mappai-inquadra'].resolved, 'plugins/mappai-inquadra');
    const plugin = require('../plugins/mappai-inquadra/package.json');
    assert.equal(plugin.capacitor.ios.src, 'ios');
    assert.doesNotThrow(() => readFileSync(join(__dirname, '../plugins/mappai-inquadra/Package.swift')));
});
