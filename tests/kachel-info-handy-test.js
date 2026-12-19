// Pferdekarte (Info-Fenster) auf dem Handy 360x618: die Knopfleiste unten liegt über dem Inhalt, nichts überlagert sich. Bilder: BILDER=<Ordner>
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const BIL = process.env.BILDER; let rot = 0; const ok = (t, b, x) => { console.log((b ? '✓ ' : '✗ ') + t + (b ? '' : ' – ' + (x || ''))); if (!b) rot++; };
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 360, height: 618 }, hasTouch: true, isMobile: true }); const pg = await ctx.newPage();
  const fehler = []; pg.on('pageerror', e => fehler.push(e.message)); const ev = (f, a) => pg.evaluate(f, a);
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/')); await pg.waitForTimeout(500);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await ev(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false; marktBereich = 'privat'; zeigeMarkt('privat'); });
  await pg.waitForTimeout(500); await pg.click('#nebenSchirm .paar >> nth=0'); await pg.waitForTimeout(900);
  await ev(() => { const d = document.querySelector('.dlg-karte, #dlgInhalt'); (document.querySelector('#dlgInhalt') || d).scrollTop = 99999; const k = document.querySelector('.dlg-karte'); if (k) k.scrollTop = 99999; });
  await pg.waitForTimeout(300); if (BIL) await pg.screenshot({ path: path.join(BIL, 'kachel-info.png') });
  const r = await ev(() => { const f = document.querySelector('.dlg-karte .dlg-knoepfe'); if (!f) return null; const b = f.getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { oben: !!e && f.contains(e), top: Math.round(b.top), bot: Math.round(b.bottom) }; });
  ok('Knopfleiste liegt vorn', !!r && r.oben, JSON.stringify(r));
  ok('keine Seitenfehler', !fehler.length, fehler.join(';')); await br.close(); process.exit(rot ? 1 : 0);
})();
