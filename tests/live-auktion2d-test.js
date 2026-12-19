// 2.12.2026 (Dome, Nr. 5 Etappe F): Live-Auktion in der Halle im 2D (Gestütsbesuch → „Live-Auktion in der Halle“): Auktionator mit Sprechblase, Gebote, Zuschlag, nächstes Los. Echte Klicks. (BILDER=<Ordner> speichert Bilder)
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/live-auktion2d-test.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  for (const [w, h, nm] of [[1366, 768, 'pc'], [844, 390, 'quer'], [390, 844, 'hoch']]) {
    const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 1000 }); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' @ ' + String(e.stack).slice(0, 200)));
    const bild = async n => { if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, `liveauk-${nm}-${n}.png`) }); } };
    await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
    await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
    await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
    const info = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 200000;
      const gid = Object.keys(GESTUETE).find(k => GESTUETE[k].t.some(x => x[0] === 'auktion') && gVerkauf(k).length >= 2); if (!gid) return null; const G = GESTUETE[gid], t = G.t.find(x => x[0] === 'auktion');
      const B = { tag: spiel.tag, art: 'gestuet', ort: G.ort, km: 0, name: G.n, d: 'kurz', anh: true, pferde: [], lose: [] }; gestuetBesuchStart(B, gid, { art: 'auktion', n: t[1] + ' – ' + G.n }); spiel.besuch = B;
      document.getElementById('hauptMenue').classList.remove('offen'); marktBereich = 'besuch'; zeigeMarkt(); return { gid, lose: B.lose.length }; });
    ok(nm + ' Gestüt mit Auktion gefunden', !!info && info.lose >= 2, JSON.stringify(info));
    if (!info) { console.log(out.join('\n')); await b.close(); process.exit(1); }
    await pg.waitForTimeout(400);
    let kn = pg.locator('[data-glive]'); ok(nm + ' Knopf „Live-Auktion in der Halle“ da', (await kn.count()) > 0);
    if (!(await kn.count())) { await bild('0-seite'); console.log(out.join('\n')); await b.close(); process.exit(1); }
    await kn.first().scrollIntoViewIfNeeded(); await kn.first().click(); await pg.waitForTimeout(700);
    ok(nm + ' Auktionsfenster offen', await pg.evaluate(() => !!document.getElementById('liveAuk')));
    ok(nm + ' Auktionator mit Sprechblase und Pferd im Ring', await pg.evaluate(() => !!document.querySelector('#liveAuk .la-blase') && !!document.querySelector('#liveAuk .la-aukt') && !!document.querySelector('#liveAuk .la-pferd svg')));
    await bild('1-start');
    await pg.click('#laBiet'); await pg.waitForTimeout(500);
    ok(nm + ' Gebot: „Du führst“', /Du führst|Gebot aus dem Saal/.test(await pg.evaluate(() => document.getElementById('laWer').innerText)) /* Gegengebot aus dem Saal (Zufall) kann schon nach 500 ms kommen */);
    await bild('2-gebot');
    await pg.waitForFunction(() => document.querySelector('#liveAuk #laWeiter, #liveAuk .la-ergebnis'), null, { timeout: 40000 }).catch(() => { });
    ok(nm + ' Zuschlag-Ergebnis erscheint', await pg.evaluate(() => !!document.querySelector('#liveAuk .la-ergebnis')));
    const erg = await pg.evaluate(() => (document.querySelector('#liveAuk .la-ergebnis') || {}).innerText || ''); ok(nm + ' Ergebnistext (Zuschlag/anderer Bieter)', /Zuschlag/.test(erg), erg.slice(0, 120));
    await bild('3-ergebnis');
    const vorher = await pg.evaluate(() => (besuchAktiv().lose || []).filter(a => a.weg).length); ok(nm + ' Los ist vergeben', vorher >= 1, String(vorher));
    await pg.click('#laWeiter'); await pg.waitForTimeout(700);
    ok(nm + ' nächstes Los oder Ende', await pg.evaluate(() => !!document.querySelector('#liveAuk .la-blase') || !document.getElementById('liveAuk')));
    await pg.evaluate(() => { const x = document.getElementById('laX'); if (x) x.click(); }); await pg.waitForTimeout(300);
    ok(nm + ' Schließen entfernt das Fenster', await pg.evaluate(() => !document.getElementById('liveAuk')));
    ok(nm + ' keine Seitenfehler', errs.length === 0, errs.join(' | ')); await pg.close();
  }
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
