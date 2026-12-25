// 25.12.2026: Plakat „Unsere Pferde“ im Büro und Fotoalbum im 2D, echte Klicks, alle Seiten. Aufruf: node tests/zeitreise2d-test.js [BxH] [Ordner für Bilder]
const { chromium } = require('playwright'); const path = require('path');
const [bw, bh] = (process.argv[2] || '1366x768').split('x').map(Number), ordner = process.argv[3];
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: bw, height: bh }, hasTouch: bw < 900 }), errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c || x == null ? '' : ' – ' + x)), bild = async n => { if (ordner) await pg.screenshot({ path: path.join(ordner, `z2d-${bw}x${bh}-${n}.png`) }); };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; appSeiteAuf('buero'); }); await pg.waitForTimeout(1200);
  const F = async () => (await pg.$('#appSeiteF')).contentFrame();
  let f = await F(); await f.waitForSelector('[data-id="zeitreise"]');
  ok('Plakat mit 3 geladenen Bildern', await f.evaluate(async () => { const L = [...document.querySelectorAll('[data-id="zeitreise"] image')]; const r = await Promise.all(L.map(i => new Promise(z => { const x = new Image(); x.onload = () => z(true); x.onerror = () => z(false); x.src = i.href.baseVal; }))); return L.length === 3 && r.every(Boolean); }));
  await bild('buero'); await f.click('[data-id="zeitreise"] .koerper'); await pg.waitForTimeout(1200); f = await F(); await f.waitForSelector('#buch h1');
  const n = await f.evaluate(() => N); ok('Album offen mit ' + n + ' Seiten', n >= 14);
  for (let i = 0; i < n; i++) {
    await pg.waitForTimeout(500);
    const m = await f.evaluate(() => { const L = document.getElementById('leiste').getBoundingClientRect(), B = document.getElementById('buch').getBoundingClientRect(), hoch = innerWidth < 701 && innerHeight > innerWidth; if (hoch) document.body.scrollTop = document.documentElement.scrollTop = 1e5; const E = document.getElementById('buch').getBoundingClientRect();
      return { s, kaputt: [...document.images].filter(x => !x.complete || !x.naturalWidth).length, raus: [...document.querySelectorAll('.seite')].some(e => [...e.children].some(c => { const a = c.getBoundingClientRect(), q = e.getBoundingClientRect(); return a.top < q.top - 1 || a.bottom > q.bottom + 1 || a.left < q.left - 1 || a.right > q.right + 1; })), leiste: L.top >= (hoch ? E : B).bottom - 1 && L.left >= 0 && L.right <= innerWidth }; });
    ok('Seite ' + i, m.s === i && !m.kaputt && !m.raus && m.leiste, JSON.stringify(m)); await f.evaluate(() => { document.body.scrollTop = document.documentElement.scrollTop = 0; }); await bild('a' + String(i).padStart(2, '0')); if (i < n - 1) await f.click('#weiter'); }
  await f.click('#punkte button[data-s="3"]'); ok('Punkt springt auf Seite 3', await f.evaluate(() => s) === 3);
  await pg.click('#appSeiteX'); await pg.waitForTimeout(900); f = await F(); ok('Zurück führt ins Büro', !!(await f.$('[data-id="zeitreise"]'))); await pg.click('#appSeiteX'); await pg.waitForTimeout(200); ok('Schließen schließt das Büro', !(await pg.$('#appSeiteV')));
  ok('keine Fehler', !errs.length, errs.slice(0, 3).join(' | ')); console.log(bw + 'x' + bh + '\n' + out.filter(z => !/^✓ Seite/.test(z)).join('\n')); await b.close(); process.exit(out.some(z => z[0] === '✗') ? 1 : 0);
})().catch(e => { console.log('✗ Ablauf', e.message.slice(0, 400)); process.exit(1); });
