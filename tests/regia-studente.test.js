const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const read = path => readFileSync(join(__dirname, '../public', path), 'utf8');
const html = read('index.html');
const css = read('css/regia-studente.css').replace(/\/\*[\s\S]*?\*\//g, '');

test('Studente carica una sola pelle locale dopo la base e tiene separati i selettori LIVE', () => {
  const styles = Array.from(html.matchAll(/<link[^>]*href="css\/([^"?]+)/g), m => m[1]);
  assert.ok(styles.includes('studente.css'));
  assert.equal(styles.filter(name => name === 'regia-studente.css').length, 1);
  assert.ok(styles.indexOf('regia-studente.css') > styles.indexOf('studente.css'));
  assert.doesNotMatch(html + css, /\bqmc-live\b/);
  assert.doesNotMatch(css, /@import|url\(["']?(?!data:)[a-z]+:/i);
  assert.match(css, /html\.studente #studente-dock/);
  assert.match(css, /html\.studente #sf-nodi/);
  assert.doesNotMatch(css, /font-family|\.sd-man\b|\.sf-man\b/);
});

test('La palette della Regia copre ogni ruolo usato e mantiene la lettura a tocco', () => {
  const roles = new Map(Array.from(css.matchAll(/(--rs-[\w-]+):\s*([^;]+)/g), m => [m[1], m[2]]));
  for (const m of css.matchAll(/var\((--rs-[\w-]+)/g)) assert.ok(roles.has(m[1]), m[1]);
  assert.equal(roles.get('--rs-primario'), '#6ee7b7');
  assert.equal(roles.get('--rs-hover'), '#4f46e5');
  assert.equal(roles.get('--rs-focus'), '#ea580c');
  assert.match(css, /\.mai-tts-chip\s*\{[^}]*height:\s*46px/);
  assert.match(css, /select\.mm-campo\s*\{[^}]*min-height:\s*48px/);
  assert.match(css, /\.sc-go\s*\{[^}]*min-height:\s*52px/);
  assert.match(css, /\.qmc \.tts\s*\{[^}]*min-height:\s*56px/);
  assert.match(css, /\.sc-ta--live\s*\{[^}]*font-size:\s*19px/);
});

test('Console e colonna della mappa mantengono bersagli da 44 px e contrasto dei testi', () => {
  const rule = selector => {
    const block = css.split('}').find(part => part.split('{')[0].includes(selector));
    assert.ok(block, selector);
    return block.split('{')[1];
  };
  for (const selector of ['.mm-head .mm-head__ico--cabina', '.mm-tabg .mm-tab__ord', '#sidebar :is(button, [role="button"]']) {
    assert.match(rule(selector), /min-height:\s*44px/, selector);
    assert.match(rule(selector), /min-width:\s*44px/, selector);
  }
  assert.match(rule('button.mn-briciole__l'), /min-height:\s*44px/);
  assert.match(rule('.mm-opz__d'), /color:\s*var\(--rs-secondario\)/);
  assert.match(rule('#d3-container g[data-op] > rect + title + text'), /fill:\s*var\(--rs-testo\)/);
  assert.match(rule('.node-circle[fill="#0f172a" i] ~ .node-text'), /fill:\s*var\(--rs-pieno\)/);
  assert.match(rule('.mai-fila:not(.mai-fila--libera) .mai-tts-time'), /color:\s*var\(--rs-secondario\)/);
});

test('Mappa e documento affiancati lasciano il cursore dei livelli nella barra', () => {
  assert.match(css, /#map-control-card:has\(#level-filter-control:not\(\.hidden\)\)\s*\{[^}]*flex-wrap:\s*wrap\s*!important/);
  assert.match(css, /#map-control-card #level-filter-control\s*\{[^}]*flex:\s*1 1 11rem;[^}]*min-width:\s*0/);
  assert.match(css, /:is\(#level-slider,[^{]+\{[^}]*min-width:\s*0;[^}]*height:\s*44px/);
});

test('STUDIA centra titolo e chevron e mantiene la distanza di materie e materiali', () => {
  assert.match(read('css/mappai-console-manifesto.css'),
    /\.mm-nav__g--tog\s*\{[^}]*display:\s*flex;[^}]*align-items:\s*center;[^}]*gap:\s*6px;/);
  assert.match(read('css/mappai-modal-tokens.css'),
    /\.mm-sez__t--tog\s*\{[^}]*display:\s*flex;[^}]*align-items:\s*center;[^}]*gap:\s*7px;/);
});

test('STUDIA usa lo stesso grigio per la console e la selezione rientrata', () => {
  assert.match(css, /\.mm-body--console\s*\{[^}]*background:\s*var\(--rs-azione\)/);
  assert.match(css, /\.mm-nav__v\.is-attiva\s*\{[^}]*background:\s*var\(--rs-azione\)/);
  assert.match(css, /\.mm-nav__v\s*\{[^}]*margin:\s*0 var\(--rs-rientro\)/);
  assert.match(read('css/mappai-modal-tokens.css'),
    /\.mm-nav__t\s*\{[^}]*overflow:\s*hidden;[^}]*text-overflow:\s*ellipsis;[^}]*white-space:\s*nowrap/);
});

test('Atkinson Hyperlegible Next è il default, con precedenza al documento e alla Cabina', () => {
  const catalogo = require('../public/js/mappai-font-core.js');
  const famiglia = catalogo.font(catalogo.risolvi());
  assert.equal(famiglia.famiglia, 'Atkinson Hyperlegible Next');
  assert.equal(catalogo.risolvi(null, 'space-mono'), 'space-mono');
  assert.equal(catalogo.risolvi('testme-alt', 'atkinson'), 'testme-alt');
  for (const nome of Object.values(famiglia.file)) {
    const bytes = readFileSync(join(__dirname, '../public/fonts', nome));
    assert.equal(bytes.readUInt32BE(), 0x00010000, nome);
  }
});

// Prove facoltative con Playwright esterno e Chrome. Nessun server o profilo personale.
const conChrome = { skip: process.env.MAPPAI_TEST_IPAD === '1' ? false : 'Attivare con MAPPAI_TEST_IPAD=1' };
test('Su iPad l’indicatore segue la tastiera fisica senza spostare il focus', conChrome, async t => {
  const { avvia } = require('../tools/inquadra/banco.cjs');
  const p = await avvia(t, {tastiera:false});
  const materia = p.locator('.mm-nav__g--tog').first();
  await p.waitForFunction(() => typeof provaFoglio.cambiaTastiera === 'function');
  await p.keyboard.press('Tab');
  await materia.focus();
  const indicatore = () => materia.evaluate(el => ({
    daTastiera:el.matches(':focus-visible'),
    attivo:document.activeElement === el,
    bordo:getComputedStyle(el).outlineStyle
  }));
  assert.deepEqual(await indicatore(), {daTastiera:true,attivo:true,bordo:'none'});
  await p.evaluate(() => provaFoglio.cambiaTastiera(true));
  assert.deepEqual(await indicatore(), {daTastiera:true,attivo:true,bordo:'solid'});
  await p.evaluate(() => provaFoglio.cambiaTastiera(false));
  assert.deepEqual(await indicatore(), {daTastiera:true,attivo:true,bordo:'none'});
  await materia.press('Enter');
  assert.equal(await materia.getAttribute('aria-expanded'),'false');
});
async function demoLocale(t) {
  const { chromium } = require('playwright');
  const { existsSync, realpathSync } = require('node:fs');
  const { sep } = require('node:path');
  const root = realpathSync(join(__dirname, '../public'));
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  return async (width, height, touch = true) => {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== 'https://studente.test') return route.abort();
      const path = join(root, decodeURIComponent(url.pathname));
      if (!path.startsWith(root + sep) || !existsSync(path) || realpathSync(path) !== path) {
        return route.fulfill({ status: 404, body: '' });
      }
      return route.fulfill({ path });
    });
    await page.goto('https://studente.test/index.html');
    await page.locator('[data-nav]').filter({ hasText: 'Sistema Albero' }).waitFor();
    return page;
  };
}

test('STUDIA allinea le testate sui due assi, aperte e chiuse nei due orientamenti', conChrome, async t => {
  const apri = await demoLocale(t);
  for (const [width, height] of [[768, 1024], [1024, 768]]) {
    const page = await apri(width, height);
    await page.locator('[data-nav]').filter({ hasText: 'Sistema Albero' }).click();
    await page.locator('[data-sez="mat-sintesi"] .mm-sez__t--tog').waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const [selector, gap, inset] of [['.mm-nav__g--tog', 6, 10], ['.mm-sez__t--tog', 7, 0]]) {
      const buttons = page.locator(selector);
      let first;
      for (const expanded of ['true', 'false']) {
        await buttons.evaluateAll((list, state) => {
          for (const button of list) if (button.getAttribute('aria-expanded') !== state) button.click();
        }, expanded);
        const rows = await buttons.evaluateAll(list => list.map(el => {
          for (const a of el.getAnimations({ subtree: true })) if (a instanceof CSSTransition) a.finish();
          const button = el.getBoundingClientRect();
          const icon = el.querySelector('svg').getBoundingClientRect();
          const title = el.querySelector('span').getBoundingClientRect();
          const center = rect => (rect.top + rect.bottom) / 2;
          return { label: el.innerText, expanded: el.getAttribute('aria-expanded'), x: icon.left, text: title.left,
            gap: title.left - icon.right, inset: icon.left - button.left,
            dy: Math.max(Math.abs(center(icon) - center(title)), Math.abs(center(icon) - center(button))) };
        }));
        assert.ok(rows.length >= 2, selector);
        first ??= rows[0];
        for (const row of rows) {
          const id = width + ' px · ' + row.label + ' · ' + expanded;
          assert.equal(row.expanded, expanded, id);
          assert.ok(row.dy <= 1, id + ' · scarto verticale ' + row.dy);
          assert.ok(Math.abs(row.inset - inset) <= 0.5, id + ' · rientro ' + row.inset);
          assert.ok(Math.abs(row.gap - gap) <= 0.5, id + ' · distanza ' + row.gap);
          assert.ok(Math.abs(row.x - first.x) <= 0.5 && Math.abs(row.text - first.text) <= 0.5, id + ' · colonne');
        }
      }
    }
    await page.close();
  }
});

test('STUDIA mantiene interi i nomi ma li abbrevia a video senza spostare la classe', conChrome, async t => {
  const apri = await demoLocale(t);
  for (const [width, height] of [[768, 1024], [1180, 820]]) {
    const page = await apri(width, height);
    await page.locator('[data-nav]').filter({ hasText: 'Sistema Albero' }).tap();
    await page.locator('[data-sez="mat-sintesi"]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const misure = await page.locator('.mm-nav__v.is-attiva[aria-current="page"]').evaluate(voce => {
      const titolo = voce.querySelector('.mm-nav__t');
      const classe = voce.querySelector('.mm-nav__s');
      const nav = voce.closest('.mm-nav').getBoundingClientRect();
      const area = document.querySelector('.mn-bento-area').getBoundingClientRect();
      const box = voce.getBoundingClientRect();
      const y = classe.getBoundingClientRect().top;
      const lungo = 'Il percorso dell’acqua fra le nuvole e il sottosuolo '.repeat(5);
      titolo.textContent = lungo;
      const stile = getComputedStyle(titolo);
      return {
        grigio: getComputedStyle(voce).backgroundColor === getComputedStyle(voce.closest('.mm-body--console')).backgroundColor,
        margini: [box.left - nav.left, nav.right - box.right],
        distanza: area.left - nav.right,
        integro: titolo.textContent === lungo && titolo.scrollWidth > titolo.clientWidth,
        taglio: [stile.whiteSpace, stile.overflowX, stile.textOverflow],
        stabile: classe.clientHeight > 0 && classe.getBoundingClientRect().top === y &&
          voce.getBoundingClientRect().height === box.height && voce.scrollWidth <= voce.clientWidth
      };
    });
    assert.ok(misure.grigio && misure.integro && misure.stabile, JSON.stringify(misure));
    assert.deepEqual(misure.margini, [10, 10]);
    assert.equal(misure.distanza, 14);
    assert.deepEqual(misure.taglio, ['nowrap', 'hidden', 'ellipsis']);
    await page.close();
  }
});

test('STUDIA abbrevia il nome del materiale su una riga e apre il file giusto', conChrome, async t => {
  const apri = await demoLocale(t);
  const prefisso = 'Sintesi-Il ciclo dell’acqua fra oceani, ghiacciai e montagne - Evaporazione, condensazione e precipitazioni - ';
  for (const [width, height] of [[768, 1024], [1180, 820]]) {
    const page = await apri(width, height);
    const progetto = page.locator('[data-nav]').filter({ hasText: 'Sistema Albero' });
    await progetto.evaluate(async (voce, base) => {
      const percorso = voce.dataset.nav.slice(2);
      for (const numero of [1, 2]) {
        await window.MappAIStudenteFS.scriviRicevuto(percorso, 'Materiale Studio/' + base + numero + '.html',
          btoa('<main>Sintesi di prova ' + numero + '</main>'));
      }
    }, prefisso);
    await progetto.tap();
    const nome = prefisso + '2.html';
    const cella = page.getByText(nome, { exact: true });
    await cella.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const misure = await cella.evaluate(td => {
      const stile = getComputedStyle(td);
      const formato = td.nextElementSibling;
      return {
        eccede: td.scrollWidth > td.clientWidth,
        taglio: [stile.whiteSpace, stile.overflowX, stile.textOverflow],
        altezza: td.offsetHeight,
        formato: formato.textContent === 'HTML' && formato.scrollWidth <= formato.clientWidth,
        vuota: getComputedStyle(document.querySelector('.mm-tab__vuota')).whiteSpace
      };
    });
    assert.ok(misure.eccede && misure.formato, JSON.stringify(misure));
    assert.deepEqual(misure.taglio, ['nowrap', 'hidden', 'ellipsis']);
    assert.equal(misure.altezza, 46);
    assert.equal(misure.vuota, 'normal');
    await cella.tap();
    const contenuto = page.frameLocator('#studente-dock iframe').locator('main');
    assert.equal(await contenuto.innerText(), 'Sintesi di prova 2');
    await page.close();
  }
});

test('STUDIA mantiene la gerarchia di INSEGNA e la navigazione con nomi lunghi', conChrome, async t => {
  const apri = await demoLocale(t);
  const page = await apri(768, 1024);
  const maniglia = page.locator('.mm-console__man');
  const box = await maniglia.boundingBox();
  assert.ok(box.width >= 44 && box.height >= 44);
  await maniglia.tap();
  await page.locator('.mm-box--console.is-nav-chiusa').waitFor();
  await maniglia.tap();
  await page.locator('[data-nav]').filter({ hasText: 'Sistema Albero' }).tap();
  await page.locator('[data-sez="mat-sintesi"]').waitFor();
  const misure = await page.evaluate(async () => {
    const el = s => document.querySelector(s);
    const stile = s => getComputedStyle(el(s));
    const briciole = [...document.querySelectorAll('.mn-briciole__l')];
    briciole.at(-1).textContent = 'Un titolo molto lungo '.repeat(20);
    await document.fonts.ready;
    return {
      corpi: briciole.map(b => getComputedStyle(b).fontSize),
      materia: briciole[1].clientWidth >= briciole[1].scrollWidth,
      nome: briciole.at(-1).clientWidth < briciole.at(-1).scrollWidth,
      bersagli: briciole.filter(b => b.matches('button')).every(b => b.clientWidth >= 44 && b.clientHeight >= 44),
      font: stile('.mn-briciole__l').fontFamily,
      selezione: stile('.mm-nav__v.is-attiva').backgroundColor,
      titoli: stile('.mm-tab th').textTransform,
      allineamento: el('.mm-nav__gt').getBoundingClientRect().left - el('.mm-nav__v > svg').getBoundingClientRect().left,
      scorrimento: el('.mm-console__area').scrollWidth - el('.mm-console__area').clientWidth
    };
  });
  assert.deepEqual(misure.corpi, ['30px', '18px', '18px']);
  assert.ok(misure.materia && misure.nome && misure.bersagli);
  assert.match(misure.font, /Atkinson Hyperlegible Next/);
  assert.equal(misure.selezione, 'rgb(244, 244, 244)');
  assert.equal(misure.titoli, 'none');
  assert.ok(Math.abs(misure.allineamento) <= 0.5);
  assert.ok(misure.scorrimento <= 1);
  await page.evaluate(() => window.MappAIFont.imposta('space-mono'));
  await page.reload();
  await page.locator('.mn-briciole__l').first().waitFor();
  assert.equal(await page.evaluate(() => window.MappAIFont.attivo()), 'space-mono');
});

test('STUDIA apre con un tocco il report consegnato e lo ritrova dopo il riavvio', conChrome, async t => {
  const apri = await demoLocale(t);
  const page = await apri(1180, 820);
  const errori = [];
  page.on('pageerror', e => errori.push(e.message));
  const albero = page.locator('[data-nav]').filter({ hasText: 'Sistema Albero' });
  await albero.tap();
  await page.locator('tr[data-azione^="mc:"]').first().tap();
  const dock = page.locator('#studente-dock');
  const avanti = dock.locator('.sc-nav__b').last();
  await avanti.waitFor();
  const n = Number((await dock.locator('.sc-nav__n').innerText()).split('/').pop());
  assert.ok(n > 0);
  for (let i = 0; i < n; i++) {
    await dock.locator('.opt').first().tap();
    if (i < n - 1) await avanti.tap();
  }
  await dock.getByRole('button', { name: 'Consegna' }).tap();
  const apriReport = dock.locator('.sc-fine__salva');
  await apriReport.waitFor();
  const box = await apriReport.boundingBox();
  assert.equal(box.width, 62);
  assert.equal(box.height, 62);
  assert.match(await apriReport.getAttribute('aria-label'), /report/i);
  await apriReport.tap();
  const stampa = dock.locator('.sd-stampa-pdf');
  const report = dock.frameLocator('iframe');
  await stampa.waitFor();
  assert.equal(await stampa.count(), 1);
  const titolo = await report.locator('h1').first().innerText();
  assert.match(titolo, /Sistema Albero.*Scelta multipla.*Report allievo/);
  assert.ok((await report.locator('body').innerText()).includes(n + '/' + n));
  const originale = report.locator('.no-print button[onclick*="print"]');
  assert.equal(await originale.count(), 1);
  assert.equal(await originale.isVisible(), false);
  await page.reload();
  await albero.tap();
  await page.locator('tr[data-azione^="apri:"]').tap();
  await stampa.waitFor();
  assert.equal(await report.locator('h1').first().innerText(), titolo);
  assert.deepEqual(errori, []);
});

test('Ricevi dal docente resta verde e cresce del 2% solo con il puntatore abilitato', conChrome, async t => {
  const apri = await demoLocale(t);
  for (const touch of [false, true]) {
    const page = await apri(1180, 820, touch);
    const ricevi = page.locator('[data-mod="ricevi"] .mn-cmd');
    const scala = () => ricevi.evaluate(btn => {
      for (const anim of btn.getAnimations()) if (anim instanceof CSSTransition) anim.finish();
      return getComputedStyle(btn).scale;
    });
    const riposo = await scala();
    await ricevi.hover();
    assert.equal(await scala(), touch ? riposo : '1.02');
    assert.equal(await ricevi.evaluate(btn => getComputedStyle(btn).backgroundColor), 'rgb(110, 231, 183)');
    await ricevi.evaluate(btn => { btn.disabled = true; });
    assert.equal(await scala(), riposo);
    await ricevi.evaluate(btn => { btn.disabled = false; });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await scala(), riposo);
    await page.close();
  }
});

test('Tendine di Classe, attività e Foglio nodi senza bordo, peso 400 e ingrandimento solo col puntatore', () => {
  const field = 'html.studente :is(.mm-box select.mm-campo, #sf-nodi select.sf-liv)';
  const base = css.split(field + ':not(.is-errore, [aria-invalid="true"])')[1]?.split('}')[0];
  assert.ok(base);
  assert.match(base, /border:\s*0;/);
  assert.match(base, /box-shadow:\s*none;/);
  assert.match(base, /font-weight:\s*400;/);
  assert.match(css, /#sf-nodi select\.sf-liv\s*\{[^}]*min-inline-size:\s*166px/);
  assert.match(css, /select\.mm-campo:enabled:hover,[^{]+\{[^}]*background-image:\s*url\(/);
  const motion = css.split('@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')[1];
  const active = field + ':enabled:not([aria-disabled="true"], .is-errore, [aria-invalid="true"])';
  assert.ok(motion?.includes(active));
  assert.match(motion.split(active)[1], /^\s*\{\s*transition: scale \.2s ease-in-out;/);
  assert.ok(motion.includes(active + ':hover { scale: 1.02; }'));
});
