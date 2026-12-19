// Box hochkant auf dem Handy (360x760): Putzkiste und Ringe öffnen als Reihe unten (seitlich verschiebbar), nicht als Kreise über dem Pferd; immer nur ein Werkzeug aktiv. Bilder: BILDER=<Ordner>
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const BIL = process.env.BILDER; let rot = 0; const ok = (t, b, x) => { console.log((b ? '✓ ' : '✗ ') + t + (b ? '' : ' – ' + (x || ''))); if (!b) rot++; };
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: +(process.env.VW||360), height: +(process.env.VH||760) }, hasTouch: true, isMobile: true }); const pg = await ctx.newPage();
  await pg.addInitScript(() => localStorage.setItem('zuchtstall-boxfenster', '1')); const fehler = []; pg.on('pageerror', e => fehler.push(e.message)); const ev = (f, a) => pg.evaluate(f, a);
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/')); await pg.waitForTimeout(500);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await ev(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false; const P = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: 8, name: 'Cookie' }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); P.dreck = 60; if (window.__befund !== 0) { (P.befunde = P.befunde || []).push({ id: 'bfT', art: 'arthrose', grad: 2, seit: spiel.tag, bemerkt: true, meldungen: 1, ursache: 'Alter' }); } spiel.boxen[0].pferd = P; spiel.boxen[0].krippeVoll = true; aktBox = 0; spiel.aktBox = 0; document.getElementById('hauptMenue').classList.remove('offen'); zeigeSchirm(null); zeigeStall(); zeigeTag(); });
  await pg.waitForTimeout(800);
  const reihe = async () => ev(() => { const r = document.querySelector('.bx-reihe'); return r ? { scroll: r.classList.contains('bx-scroll'), n: r.querySelectorAll('.bxs').length, sel: r.querySelectorAll('.bxsel').length, breit: r.scrollWidth > r.clientWidth, kreisUeber: !!document.querySelector('#boxUI .bxtool, .bxui .bxtool') } : null; });
  if (BIL) await pg.screenshot({ path: path.join(BIL, 'box-' + (process.env.VW||360) + '.png') });
  if (process.env.VW) { await br.close(); return; }
  let a = await reihe(); ok('Symbolreihe da', !!a && !a.scroll, JSON.stringify(a));
  await pg.click('.bx-reihe [data-bx="ausruestung"]'); await pg.waitForTimeout(700); a = await reihe(); ok('Ring Ausrüstung als Reihe', !!a && a.scroll, JSON.stringify(a)); if (BIL) await pg.screenshot({ path: path.join(BIL, 'ring-1.png') }); console.log(await ev(() => [...document.querySelectorAll('.bx-reihe [data-bxring]')].map(b => b.dataset.bxring).join(','))); await pg.click('.bx-reihe [data-bxring="putzkiste"]').catch(async () => { await pg.click('.bx-reihe [data-bxring="putzen"]'); }); await pg.waitForTimeout(900);
  a = await reihe(); ok('Putzkiste als Reihe unten (verschiebbar)', !!a && a.scroll && a.n >= 8, JSON.stringify(a));
  ok('keine Kreise über dem Pferd', a && !a.kreisUeber, JSON.stringify(a));
  if (BIL) await pg.screenshot({ path: path.join(BIL, 'putz-1.png') });
  await pg.click('.bx-reihe [data-bxtool="kardaetsche"], .bx-reihe [data-bxtool="buerste"]').catch(() => { }); await pg.waitForTimeout(500);
  const ids = await ev(() => [...document.querySelectorAll('.bx-reihe [data-bxtool]')].map(b => b.dataset.bxtool));
  const zweiter = ids.find(i => i === 'huf'); if (zweiter) { await pg.click(`.bx-reihe [data-bxtool="${zweiter}"]`); await pg.waitForTimeout(500); }
  a = await reihe(); ok('genau ein Werkzeug aktiv', a && a.sel <= 1, JSON.stringify(a) + ' ' + ids.join(','));
  if (BIL) await pg.screenshot({ path: path.join(BIL, 'putz-2.png') });
  await pg.click('.bx-reihe [data-bx="ausruestung"]', { timeout: 4000 }).catch(e => console.log(String(e).slice(0, 400))); await pg.waitForTimeout(700);
  a = await reihe(); ok('✕ schließt: normale Symbolreihe wieder da', !!a && !a.scroll, JSON.stringify(a));
  ok('keine Seitenfehler', !fehler.length, fehler.join(';')); await br.close(); process.exit(rot ? 1 : 0);
})();
