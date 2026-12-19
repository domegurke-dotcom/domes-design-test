// Whiteboard auf dem Handy hochkant (390x844, Touch): Pferd in der Boxen-Ansicht gedrückt halten, am unteren Rand weiterziehen – die Seite scrollt mit, bis das weit entfernte Ziel (Box 6) erreichbar ist (Autoscroll, 19.12.2026)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const pg = await ctx.newPage();
  const fehler = []; pg.on('pageerror', e => fehler.push(e.message)); let rot = 0; const ok = (t, b, x) => { console.log((b ? '✓ ' : '✗ ') + t + (b ? '' : ' – ' + (x || ''))); if (!b) rot++; };
  const ev = (f, a) => pg.evaluate(f, a);
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei.replace(/\\/g, '/')); await pg.waitForTimeout(500);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await ev(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 20000;
    while (spiel.boxen.length < 8) spiel.boxen.push({ pferd: null });
    const mk = (n, g) => { const P = neuesPferd({ rasse: 'haflinger', geschlecht: g, alter: 8, name: n }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); return P; };
    ['Anna', 'Berta', 'Cora'].forEach((n, i) => { spiel.boxen[i].pferd = mk(n, 'Stute'); spiel.boxen[i].krippeVoll = true; });
    if (!weiden().some(w => w.wid === 'w2')) weiden().push({ wid: 'w2', name: 'Weide 2', ha: 2, gras: 80, matsch: 0 });
    weiden().forEach(w => { w.ha = Math.max(w.ha || 0, 2); w.gras = 80; delete w.gesperrt; });
    (spiel.mitarbeiter = spiel.mitarbeiter || []).push({ id: 'maT1', typ: 'stallbursche', name: 'Sven', w: false, wissen: {}, eig: [], gehalt: 300, ab: jzJetzt(), bis: null });
    spiel.maSicht = 'alle'; speichern(); });
  await ev(() => { document.getElementById('dlg').hidden = true; wbSicht = 'boxen'; wbWahl = null; wbJz = null; zeigeWhiteboard(); }); await pg.waitForTimeout(300);
  const cdp = await ctx.newCDPSession(pg), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const a = pg.locator('[data-wbq="k:0"]').first(); await a.scrollIntoViewIfNeeded(); const ra = await a.boundingBox();
  const sy0 = await ev(() => scrollY + (document.scrollingElement || {}).scrollTop * 0);
  await T('touchStart', ra.x + ra.width / 2, ra.y + ra.height / 2); await pg.waitForTimeout(600);
  for (let i = 1; i <= 8; i++) { await T('touchMove', ra.x + ra.width / 2, ra.y + ra.height / 2 + (830 - ra.y - ra.height / 2) * i / 8); await pg.waitForTimeout(30); }
  let sichtbar = false; for (let i = 0; i < 120 && !sichtbar; i++) { await pg.waitForTimeout(50); sichtbar = await ev(() => { const e = document.querySelector('[data-wbz="b:5"]'); if (!e) return false; const r = e.getBoundingClientRect(); return r.top > 70 && r.bottom < (((document.querySelector('.wb-ma-box') || {}).getBoundingClientRect || (() => ({ top: innerHeight }))).call(document.querySelector('.wb-ma-box') || {}).top) - 15; }); }
  ok('Beim Halten am unteren Rand scrollt die Seite mit (Box 6 kommt ins Bild)', sichtbar);
  if (sichtbar) { await T('touchMove', 195, 420); await pg.waitForTimeout(700); for (let k = 0; k < 3; k++) { const rb = await pg.locator('[data-wbz="b:5"]').first().boundingBox(); await T('touchMove', rb.x + rb.width / 2, rb.y + rb.height / 2); await pg.waitForTimeout(250); } }
  await T('touchEnd'); await pg.waitForTimeout(400);
  const anna = await ev(() => spiel.boxen.findIndex(b => b.pferd && b.pferd.name === 'Anna')); ok('Anna steht danach in Box 6', anna === 5, String(anna));
  ok('keine Seitenfehler', !fehler.length, fehler.join(';')); await br.close(); process.exit(rot || fehler.length ? 1 : 0); })();
