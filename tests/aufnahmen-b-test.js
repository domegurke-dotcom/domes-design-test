// Aufnahmen 6/7/8 (Dome 30.11.2026), Etappe B: Schmerzmittel bei Arthrose nur bei Bedarf, Bereiter springt nicht, Tierarzt-Plan mit Häkchen, „So verläuft es“ als i, Befund einklappbar.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/aufnahmen-b-test.js [BxH] [Bilderordner]   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
const [W, H] = (process.argv[2] || '390x844').split('x').map(Number), BILD = process.argv[3] || null;
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W < 1000 });
  if (W >= 1000) await pg.addInitScript(() => { localStorage.setItem("zuchtstall-boxfenster", "1"); });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const foto = async n => { if (BILD) await pg.screenshot({ path: path.join(BILD, `${process.env.MOTOR ? 'motor-' : ''}${n}-${W}x${H}.png`) }); };
  await pg.goto('file:///' + datei.replace(/\\/g, '/')); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 200000;
    const p = neuesPferd({ rein: true, rasse: "fjord", geschlecht: "Wallach", alter: 12, name: "Charly" }); p.pflege = erzeugePflege(p); spiel.boxen[0].pferd = p;
    const bf = befundNeu(p, "arthrose", 1, "Test", "du"); delete bf.inkub; bf.bemerkt = { von: "du", tag: spiel.tag }; bf.diagnose = spiel.tag; bf.tierarzt = true; bf.beh = spiel.tag; delete bf.schub;
    (spiel.apotheke = spiel.apotheke || {}); window.__frei = () => { document.getElementById('dlg').hidden = true; spiel.hofFenster = []; try { blaseWeg(); } catch (e) {} };
    aktBox = 0; zeigeSchirm(null); zeigeStall(); zeigeTag(); });
  const art = () => pg.evaluate(() => befundListe(spiel.boxen[0].pferd).find(x => x.art === "arthrose"));
  // ---- B9: ruhige Phase ohne Schmerzmittel ----
  let r = await pg.evaluate(() => { const p = spiel.boxen[0].pferd, b = befundListe(p).find(x => x.art === "arthrose"); return { plan: planVon(b), html: befundPlanHTML(p).replace(/<[^>]+>/g, ' ') }; });
  ok('B9 ruhige Phase: Plan ohne Schmerzmittel, mit Schritt', !r.plan.includes('schmerzmittel') && r.plan.includes('schritt'), JSON.stringify(r.plan));
  ok('B9 Plan erklärt „Schmerzmittel nur bei Bedarf“', /Schmerzmittel nur bei Bedarf/.test(r.html), r.html.slice(0, 300));
  r = await pg.evaluate(() => { const p = spiel.boxen[0].pferd, b = befundListe(p).find(x => x.art === "arthrose"); b.schub = { tag: spiel.tag, grund: "kalt" }; const pl = planVon(b); delete b.schub; return pl; });
  ok('B9 Schubtag: Schmerzmittel steht im Plan', r.includes('schmerzmittel'), JSON.stringify(r));
  r = await pg.evaluate(() => { const p = spiel.boxen[0].pferd, b = befundListe(p).find(x => x.art === "arthrose"); p.behHeute = { tag: spiel.tag - 1, a: { schritt: 1 } }; const w1 = behandlungsWert(p, b).wert; p.behHeute = { tag: spiel.tag - 1, a: {} }; p.weide = { wid: "x" }; const w2 = behandlungsWert(p, b).wert; delete p.weide; p.behHeute = { tag: spiel.tag, a: {} }; return { w1, w2, mw: mitwirkung(p) }; });
  ok('B9 ruhige Phase: Schritt führen allein ist eine gute Behandlung', r.w1 >= 0.8 * (0.5 + 0.5 * r.mw) - 1e-9, JSON.stringify(r));
  ok('B9 Weide/Sandpaddock hilft bei Arthrose', r.w2 > 0, JSON.stringify(r));
  r = await pg.evaluate(() => { const p = spiel.boxen[0].pferd, t0 = spiel.tag; let l = false; for (let i = 0; i < 6; i++) { spiel.tag = t0 + i; behHeute(p); p.nsaid = { tage: p.nsaid && p.nsaid.letzt === spiel.tag - 1 ? p.nsaid.tage + 1 : 1, letzt: spiel.tag }; } l = nsaidLange(p); spiel.tag = t0; delete p.nsaid; p.behHeute = { tag: t0, a: {} }; return l; });
  ok('B9 Schmerzmittel viele Tage hintereinander → Magen-Risiko', r);
  r = await pg.evaluate(() => { const p = spiel.boxen[0].pferd; const m = { id: "m1", name: "Pia", typ: "pfleger", wissen: { huf: 100 }, eig: ["zuverlaessig"], aufgaben: {} }; spiel.mitarbeiter = [m]; p.behPlan = { mid: "m1", seit: spiel.tag, akt: [{ k: "schmerzmittel", stufe: 3 }, { k: "schritt" }] };
    const alt = window.maDa, alt2 = window.maDarf; try { behandlungsPlaene(); } catch (e) { return "Fehler " + e.message; } const a = Object.assign({}, behHeute(p).a); delete p.behPlan; spiel.mitarbeiter = []; p.behHeute = { tag: spiel.tag, a: {} }; return a; });
  ok('B9 Pfleger-Plan gibt in der ruhigen Phase kein Schmerzmittel', typeof r === 'object' && !r.schmerzmittel, JSON.stringify(r));
  // ---- B10: Bereiter springt nicht mit Arthrose ----
  r = await pg.evaluate(() => { const p = spiel.boxen[0].pferd; return { spr: schont(p, "springen", BEREITER_EXTERN), dr: schont(p, "dressur", BEREITER_EXTERN) }; });
  ok('B10 Bereiter lässt Springen weg, Dressur ist erlaubt', r.spr === true && r.dr === false, JSON.stringify(r));
  // ---- B11: Plan mit Häkchen (echte Klicks) ----
  const versorgung = async () => { await pg.evaluate(() => { __frei(); zeigeSchirm(null); zeigeStall(); zeigeTag(); }); if (W < 1000) { await pg.click('button[data-m="pflege"]'); await pg.waitForTimeout(250); const g = pg.locator('button[data-r="gesundheit"]'); if (await g.count()) await g.click(); } else await pg.evaluate(() => bxFensterAuf("versorgung", "gesund")); await pg.waitForTimeout(300); };
  await versorgung();
  let t = await pg.evaluate(() => (document.querySelector('.plan-karte') || {}).innerText || '');
  ok('B11 Plan zeigt „Heute zu tun“ mit ⬜ Schritt führen', /Heute zu tun/.test(t) && /⬜[^\n]*Schritt führen/.test(t), t.slice(0, 300));
  await pg.locator('.plan-karte').scrollIntoViewIfNeeded().catch(() => {}); await foto('b11-plan-offen');
  const kn = pg.locator('button[data-beh="schritt"]').first();
  for (let v = 0; v < 6 && !(await pg.evaluate(() => !!behHeute(spiel.boxen[0].pferd).a.schritt)); v++) { const kk = pg.locator('button[data-beh="schritt"]').first(); if (!(await kk.count())) { await versorgung(); continue; } await kk.scrollIntoViewIfNeeded(); await kk.click(); await pg.waitForTimeout(400); await pg.evaluate(() => { __frei(); const H = behHeute(spiel.boxen[0].pferd); delete H.a.schrittVersuch; }); await versorgung(); }   // das Pferd wehrt sich manchmal – dann noch einmal
  await versorgung();
  t = await pg.evaluate(() => (document.querySelector('.plan-karte') || {}).innerText || '');
  ok('B11 nach „Schritt führen“: ✅ erledigt von dir', /✅[^\n]*Schritt führen[^\n]*erledigt von dir/.test(t), t.slice(0, 300) + ' · versuch=' + JSON.stringify(await pg.evaluate(() => behHeute(spiel.boxen[0].pferd).a)));
  await pg.locator('.plan-karte').scrollIntoViewIfNeeded().catch(() => {}); await foto('b11-plan-erledigt');
  // ---- B12: Befund einklappbar, i-Knopf ----
  const k = pg.locator('details.bf-klapp').first();
  ok('B12 Befund ist eine einklappbare Karte (offen)', (await k.count()) > 0 && await k.evaluate(d => d.open));
  const i = pg.locator('details.bf-klapp [data-begriff="verlauf"]').first();
  if (await i.count()) { await i.scrollIntoViewIfNeeded(); await i.click(); await pg.waitForTimeout(200); }
  ok('B12 i-Knopf zeigt „So verläuft es“, Karte bleibt offen', (await i.count()) > 0 && await pg.evaluate(() => { const s = document.querySelector('details.bf-klapp .begriff-txt'); return !!s && !s.hidden && /So verläuft es/.test(s.innerText) && document.querySelector('details.bf-klapp').open; }));
  ok('B12 keine eigene „So verläuft es“-Karte mehr', await pg.evaluate(() => ![...document.querySelectorAll('.bf-karte > b')].some(x => /So verläuft es/.test(x.innerText))));
  await foto('b12-befund-info');
  await pg.locator('details.bf-klapp > summary').first().click({ position: { x: 20, y: 10 } }); await pg.waitForTimeout(200);
  await versorgung();
  ok('B12 eingeklappt bleibt eingeklappt nach Neuzeichnen', await pg.evaluate(() => { const d = document.querySelector('details.bf-klapp'); return !!d && !d.open; }));
  await foto('b12-befund-zu');
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.join(';') : '✓ keine Seitenfehler'); await b.close(); process.exit(R.some(l => l[0] === '✗') || errs.length ? 1 : 0); })();
