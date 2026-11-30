// Aufnahmen 6 (Dome 30.11.2026): C13 Futterbild nach dem Füllen abschaltbar · E19 Arbeitsbeginn je Mitarbeiter sichtbar
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/aufnahmen-ce-test.js [BxH] [Bilderordner]   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
const [W, H] = (process.argv[2] || '390x844').split('x').map(Number), BILD = process.argv[3] || null;
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W < 1000 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const foto = async n => { if (BILD) await pg.screenshot({ path: path.join(BILD, `${process.env.MOTOR ? 'motor-' : ''}${n}-${W}x${H}.png`) }); };
  await pg.goto('file:///' + datei.replace(/\\/g, '/')); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 200000;
    const L = futterkammer().lager; L.heu = 500; L.hafer = 50; L.mineral = 20;
    const p = neuesPferd({ rein: true, rasse: "hannoveraner", geschlecht: "Wallach", alter: 8, name: "Ronja" }); p.pflege = erzeugePflege(p); p.futterplan = { mahl: 2, kg: { heu: 9, hafer: 1.5, mineral: 0.1 }, vom: 'du' }; spiel.boxen[0].pferd = p;
    window.__frei = () => { document.getElementById('dlg').hidden = true; spiel.hofFenster = []; try { blaseWeg(); } catch (e) {} };
    aktBox = 0; zeigeSchirm(null); zeigeStall(); zeigeTag(); });
  // ---- C13: Schalter in den Einstellungen ----
  await pg.evaluate(() => { zeigeHof("einst"); }); await pg.waitForTimeout(300);
  const kn = pg.locator('#hfFutterBild'); ok('C13 Schalter „Futterbild nach dem Füllen“ in den Einstellungen', (await kn.count()) > 0);
  if (await kn.count()) { await kn.scrollIntoViewIfNeeded(); await foto('c13-einstellung'); await kn.click(); await pg.waitForTimeout(200); }
  ok('C13 Schalter schaltet aus', await pg.evaluate(() => spiel.futterBildAus === true && /ist aus/.test(document.getElementById('hfFutterBild').innerText)));
  await pg.evaluate(() => { zeigeSchirm(null); aktenModus = "pflege"; aktenReiter = "versorgung"; spiel.aktBox = 0; zeigeStall(); zeigeTag(); const b = spiel.boxen[0]; b.kraftVoll = false; b.krippeVoll = false; }); await pg.waitForTimeout(300);
  const krippe = async () => { const z = await pg.$(".stufeEl .sKrippe") || await pg.$("#krippe"); await z.click({ force: true }); await pg.waitForTimeout(500); };
  await krippe(); await pg.evaluate(() => __frei());
  ok('C13 aus: nach dem Füllen kein Eimerbild', await pg.evaluate(() => spiel.boxen[0].kraftVoll && !document.getElementById('eimerBlase')), await pg.evaluate(() => JSON.stringify({ voll: spiel.boxen[0].kraftVoll, blase: !!document.getElementById('eimerBlase') })));
  await krippe();
  ok('C13 volle Krippe antippen zeigt das Bild trotzdem', await pg.evaluate(() => !!document.getElementById('eimerBlase')));
  // ---- C13 Wasser ----
  await pg.evaluate(() => { __frei(); const e = document.getElementById("eimerBlase"); if (e) e.remove(); spiel.boxen[0].wasserTag = -1; const w = document.querySelector(".stufeEl .sWasser"); window.__w = !!w; if (w) w.dispatchEvent(new MouseEvent("click", { bubbles: true })); }); await pg.waitForTimeout(300);
  ok("C13 Wasser: Schalter aus → kein Bild nach dem Füllen", !(await pg.evaluate(() => !!document.getElementById("eimerBlase"))) && await pg.evaluate(() => spiel.boxen[0].wasserTag === spiel.tag));
  await pg.evaluate(() => { spiel.futterBildAus = false; spiel.boxen[0].wasserTag = -1; document.querySelector(".stufeEl .sWasser").dispatchEvent(new MouseEvent("click", { bubbles: true })); }); await pg.waitForTimeout(300);
  ok("C13 Wasser: Schalter an → Wassereimer-Bild", await pg.evaluate(() => { const b = document.getElementById("eimerBlase"), i = b && b.querySelector("img"); return !!i && /wasser-12.webp/.test(i.getAttribute("src")); }));
  // ---- E19: Arbeitsbeginn ----
  await pg.evaluate(() => { __frei(); const e = document.getElementById('eimerBlase'); if (e) e.remove(); zeigeHof(); mitarbeiterDialog("stallbursche"); }); await pg.waitForTimeout(300);
  let t = await pg.evaluate(() => document.getElementById('dlgInhalt').innerText);
  ok('E19 Bewerberliste nennt den Arbeitsbeginn', /Wer jetzt eingestellt wird, fängt am .*Tag 1 an/.test(t), t.slice(0, 200));
  const ei = pg.locator('[data-einst]').first(); if (await ei.count()) { await ei.click(); await pg.waitForTimeout(400); }
  t = await pg.evaluate(() => document.getElementById('dlgInhalt').innerText);
  ok('E19 Angestellter zeigt „fängt am … Tag 1 an (in … / morgen)“', /fängt am .*Tag 1 an \((morgen|in \d+ Tagen|heute)\)/.test(t), t.slice(0, 300));
  await foto('e19-mitarbeiter');
  await pg.evaluate(() => { __frei(); wbSicht = 'boxen'; zeigeWhiteboard(); }); await pg.waitForTimeout(300);
  ok('E19 Whiteboard: „👋 … fängt am … an“', await pg.evaluate(() => /👋 .*fängt am .*Tag 1 an/.test((document.querySelector('.wb-ma-bald') || {}).innerText || '')));
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.join(';') : '✓ keine Seitenfehler'); await b.close(); process.exit(R.some(l => l[0] === '✗') || errs.length ? 1 : 0); })();
