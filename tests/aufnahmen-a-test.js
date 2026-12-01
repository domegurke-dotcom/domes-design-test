// Aufnahmen 6/7/8 (Dome 30.11.2026), Etappe A + D16: Putzen-Häkchen, „kein Mitarbeiter“, Impf-/Zahnfälligkeit, Turnier „Nur machbare“,
// welcher Test beim Befund, Tagesmengen-Schild nicht über dem Pfeil, Probeplatz im Hofplan, Boxenruhe bei Anhänger › Turnier.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/aufnahmen-a-test.js [BxH] [Bilderordner]   ·   MOTOR=1 prüft den Motor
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
    const L = futterkammer().lager; L.heu = 500; L.hafer = 50; L.mineral = 20;
    const mk = (i, n, r) => { const p = neuesPferd({ rein: true, rasse: r, geschlecht: "Wallach", alter: 8, name: n }); p.pflege = erzeugePflege(p); spiel.boxen[i].pferd = p; return p; };
    const ro = mk(0, "Ronja", "fjord"), br = mk(1, "Bruno", "vollblut");
    ro.dreck = { fell: 5, maehne: 5, seit: null }; delete ro.geputzt; ro.gi = 3; ro.pflege.impf = null; ro.training = 30;
    const bf = befundNeu(br, "sehne", 1, "Test", "du"); if (bf) { delete bf.inkub; bf.bemerkt = { von: "du", tag: spiel.tag }; bf.diagnose = true; bf.tierarzt = true; }
    br.boxenruhe = true; br.ruheBis = spiel.tag + 5;
    window.__frei = () => { document.getElementById('dlg').hidden = true; spiel.hofFenster = []; try { blaseWeg(); } catch (e) {} };
    aktBox = 0; zeigeSchirm(null); zeigeStall(); zeigeTag(); });
  await pg.waitForTimeout(400);
  // ---- Fehler 1: sauber ≠ geputzt ----
  let kb = await pg.evaluate(() => klemmbrettListe(spiel.boxen[0].pferd, spiel.boxen[0]).map(x => [x[1], x[2]]));
  ok('F1 Klemmbrett: sauberes, ungeputztes Pferd hat keinen Putz-Haken', kb.some(x => /^Putzen/.test(x[0]) && !x[1]) && kb.some(x => /kämmen/.test(x[0]) && !x[1]), JSON.stringify(kb));
  const handy = await pg.evaluate(() => !boxFensterAn());
  if (handy) { await pg.click('button[data-m="pflege"]'); await pg.waitForTimeout(300);
    const t = await pg.evaluate(() => document.getElementById('info').innerText);
    ok('F1 Handy-Liste: „heute noch nicht geputzt/gekämmt“', /heute noch nicht geputzt/.test(t) && /heute noch nicht gekämmt/.test(t), t.slice(0, 300));
    ok('F3 Handy-Liste: „Tierarzt fällig“ mit Impfung oben', /Tierarzt fällig/.test(t) && /Impfung fällig/.test(t), t.slice(0, 300));
    await foto('a1-a3-versorgung'); }
  await pg.evaluate(() => { putzen(spiel.boxen[0].pferd, "buerste"); putzen(spiel.boxen[0].pferd, "kamm"); zeigeAkte && zeigeAkte(); });
  kb = await pg.evaluate(() => klemmbrettListe(spiel.boxen[0].pferd, spiel.boxen[0]).map(x => [x[1], x[2]]));
  ok('F1 nach dem Putzen: Haken bei Putzen und Kämmen', kb.some(x => /^Putzen/.test(x[0]) && x[1]) && kb.some(x => /kämmen/.test(x[0]) && x[1]), JSON.stringify(kb));
  // ---- Fehler 3: Impfung auf dem Klemmbrett ----
  ok('F3 Klemmbrett: Impfung fällig (nie geimpft)', kb.some(x => /Impfung fällig/.test(x[0])), JSON.stringify(kb));
  // ---- Fehler 2: Whiteboard ----
  const offen = () => pg.evaluate(() => { zeigeWhiteboard(); return (window.wbOffenLetzt || { boxen: [] }).boxen.filter(o => /Ronja/.test(o[0])).map(o => o[1]); });
  await pg.evaluate(() => { const x = spiel.boxen[0]; x.krippeVoll = true; x.kraftVoll = true; x.wasserTag = spiel.tag; x.mistig = false; x.mistStufe = 0; const p = x.pferd; p.ausgekratzt = spiel.tag; p.trainHeute = { tag: spiel.tag, liste: [{ k: "longieren" }], verbraucht: 10 }; });
  let o = await offen(); ok('F2 Whiteboard: selbst versorgt → kein „kein Mitarbeiter“', !o.some(t => /kein Mitarbeiter|noch nicht erledigt/.test(t)), JSON.stringify(o));
  ok('F3 Whiteboard: Impfung fällig steht unter „Noch offen“', o.some(t => /Impfung fällig/.test(t)), JSON.stringify(o));
  await pg.evaluate(() => { spiel.boxen[0].mistig = true; });
  o = await offen(); ok('F2 Whiteboard: nicht gemistet → „noch nicht erledigt“', o.some(t => /Füttern und Misten noch nicht erledigt|nicht versorgt: .*Misten/.test(t)), JSON.stringify(o));
  await pg.evaluate(() => { spiel.boxen[0].mistig = false; __frei(); zeigeSchirm(null); });
  // ---- Fehler 4: Turnier nur machbare (echter Klick) ----
  await pg.evaluate(() => { const p = spiel.boxen[0].pferd; impfGeben(p); p.training = 70; turnierSortierung = "datum"; turnierDialog(spiel.boxen[0].pferd, () => {}); });
  await pg.waitForTimeout(300);
  const vorher = await pg.evaluate(() => document.querySelectorAll('#dlgInhalt .tp-zeile').length + document.querySelectorAll('#dlgInhalt details').length);
  const kn = pg.locator('[data-tsort="machbar"]'); if (await kn.count()) { await kn.first().click(); await pg.waitForTimeout(400); }
  const rot = await pg.evaluate(() => { document.querySelectorAll('#dlgInhalt details').forEach(d => d.open = true); return [...document.querySelectorAll("#dlgInhalt .tp-zeile")].filter(z => /🔴 sehr schwer/.test(z.innerText) && !/genannt/.test(z.innerText)).map(z => z.innerText.replace(/\s+/g, " ").slice(0, 160)); }); const rotN = rot.length;
  ok('F4 „Nur machbare“: keine 🔴-Prüfung mehr sichtbar', (await kn.count()) > 0 && rotN === 0, `rot=${JSON.stringify(rot)}, vorher=${vorher}`);
  await foto('a4-turnier-machbar');
  await pg.evaluate(() => { turnierSortierung = "datum"; spiel.tsort = "datum"; __frei(); });
  // ---- D16: Boxenruhe bei Anhänger › Turnier ----
  await pg.evaluate(() => anhTurnier()); await pg.waitForTimeout(300);
  const d16 = await pg.evaluate(() => document.getElementById('dlgInhalt').innerText);
  ok('D16 Anhänger › Turnier: Bruno zeigt „Boxenruhe“', /Bruno[\s\S]*Boxenruhe/.test(d16), d16.slice(0, 300));
  await foto('d16-anhaenger-turnier');
  const tw = pg.locator('#dlgInhalt [data-tw="1"]'); if (await tw.count()) { await tw.click(); await pg.waitForTimeout(400); }
  ok('D16 Turnierfenster von Bruno: Hinweis oben', await pg.evaluate(() => /Boxenruhe/.test(document.querySelector('#dlgInhalt .klasse') ? document.querySelector('#dlgInhalt .klasse').innerText : '')));
  await pg.evaluate(() => __frei());
  // ---- Fehler 5: welcher Test? ----
  await pg.evaluate(() => { aktBox = 1; spiel.aktBox = 1; zeigeStall(); zeigeTag(); }); await pg.waitForTimeout(300);
  const karte = await pg.evaluate(() => befundInfoKarte(spiel.boxen[1].pferd));
  ok('F5 Befund nennt die nächste Untersuchung mit Knopf', /data-bftest/.test(karte) && /beauftragen/.test(karte), karte.replace(/<[^>]+>/g, '').slice(0, 200));
  if (handy) { await pg.click('button[data-m="pflege"]').catch(() => {}); await pg.waitForTimeout(200); }
  await pg.evaluate(() => { if (boxFensterAn()) { bxFensterAuf("versorgung", "gesund"); } else { const t = document.querySelector('[data-vtab="gesund"], [data-vstab="gesund"], button[data-vs="gesund"]'); if (t) t.click(); } });
  await pg.waitForTimeout(300);
  const bt = pg.locator('.bf-karte button[data-bftest]').first();
  if (await bt.count()) { await bt.scrollIntoViewIfNeeded(); await foto('a5-befund-test'); await bt.click(); await pg.waitForTimeout(300); const bes = pg.locator('#dlgKnoepfe button', { hasText: 'Beauftragen' }); if (await bes.count()) { await bes.click(); await pg.waitForTimeout(300); } }
  ok('F5 Knopf beauftragt den Test (Ergebnis/Stufe kommt)', await pg.evaluate(() => { const b = befundListe(spiel.boxen[1].pferd).find(x => x.art === "sehne"); return !!b && (b.testBis != null || (b.uStufe || 0) > 0); }));
  await pg.evaluate(() => __frei());
  // ---- Fehler 6: Tagesmengen-Schild nicht über den Pfeilen ----
  await pg.evaluate(() => { aktBox = 0; spiel.aktBox = 0; zeigeSchirm(null); zeigeStall(); zeigeTag(); }); await pg.waitForTimeout(400);
  const ueber = await pg.evaluate(() => { const e = document.getElementById('mengeKrippe'); if (!e || e.style.display === 'none' || getComputedStyle(e).display === 'none') return false; const r = e.getBoundingClientRect(); if (r.width === 0) return false; return ['pfeilZurueck', 'pfeilWeiter'].some(id => { const q = document.getElementById(id); if (!q) return false; const s = q.getBoundingClientRect(); return r.left < s.right && r.right > s.left && r.top < s.bottom && r.bottom > s.top; }); });
  ok('F6 Tagesmengen-Schild ist weg (Dome 1.12.2026), liegt also nicht über einem Pfeil', !ueber && await pg.evaluate(() => { const e = document.getElementById('mengeKrippe'); return !e || e.getBoundingClientRect().width === 0; })); await foto('a6-box');
  // ---- Fehler 7: Probeplatz im Hofplan ----
  const g7 = await pg.evaluate(() => { __frei(); const n = gebaeude().length; bauStarten("roundpen", 1); const g = gebaeude()[gebaeude().length - 1]; if (gebaeude().length === n || !g) return null; bauLetzt = g; planNachBau(); return g.gid; });
  ok('F7 neues Gebäude angelegt', !!g7);
  if (g7) { const auf = pg.locator('#dlgKnoepfe button', { hasText: 'Im Hofplan aufstellen' }); if (await auf.count()) { await auf.click(); await pg.waitForTimeout(600); }
    let st = await pg.evaluate(id => ({ pos: !!hofPlan().pos[id], probe: planProbe(id), wartet: planWartet(gebaeude().find(x => x.gid === id)), knopf: !!document.querySelector('[data-pbauen]') }), g7);
    ok('F7 sofort im Plan sichtbar (Probeplatz), Bau wartet, Knopf „Hier bauen“', st.pos && st.probe && st.wartet && st.knopf, JSON.stringify(st));
    await foto('a7-probeplatz');
    const p0 = await pg.evaluate(id => JSON.stringify(hofPlan().pos[id]), g7);
    // auf eine andere freie Stelle tippen → verschieben
    const ziel = await pg.evaluate(id => { const it = planItems().find(x => x.id === id), P = hofPlan(), alt = P.pos[id]; for (let dy = -12; dy <= 12; dy += 2) for (let dx = -12; dx <= 12; dx += 2) { if (!dx && !dy) continue; const pos = { x: alt.x + dx, y: alt.y + dy, r: 0 }, R = planRechteck(it, pos); if (planImLand(P, R) && !planKonflikt(id, R)) { const svg = document.getElementById('planSvg'), M = svg.getScreenCTM(); const cx = pos.x + it.l / 2, cy = pos.y + it.t / 2; const z0 = planZelle(0, 0); return { dx, dy }; } } return null; }, g7);
    // Mittelpunkt der Zielzelle auf dem Bildschirm finden: Zellen abtasten
    const pt = await pg.evaluate(([id, z]) => { const it = planItems().find(x => x.id === id), alt = hofPlan().pos[id]; const want = { x: alt.x + z.dx + Math.floor(it.l / 2), y: alt.y + z.dy + Math.floor(it.t / 2) };
      const svg = document.getElementById('planSvg'), r = svg.getBoundingClientRect(); let sx = 0, sy = 0, n = 0; for (let y = r.top + 1; y < r.bottom; y += 2) for (let x = r.left + 1; x < r.right; x += 2) { const c = planZelle(x, y); if (c && c.x === want.x && c.y === want.y) { sx += x; sy += y; n++; } } return n ? { x: sx / n, y: sy / n } : null; }, [g7, ziel || { dx: 4, dy: 0 }]);
    if (pt) { await pg.evaluate(p => { const el = document.elementFromPoint(p.x, p.y); if (el) el.scrollIntoView && 0; }, pt); await pg.mouse.click(pt.x, pt.y); await pg.waitForTimeout(500); }
    st = await pg.evaluate(id => ({ pos: JSON.stringify(hofPlan().pos[id]), probe: planProbe(id) }), g7);
    ok('F7 Probeplatz lässt sich durch Antippen verschieben', !!pt && st.pos !== p0 && st.probe, JSON.stringify({ p0, ...st, pt }));
    const hb = pg.locator('[data-pbauen]'); if (await hb.count()) { await hb.first().click(); await pg.waitForTimeout(400); }
    st = await pg.evaluate(id => ({ probe: planProbe(id), wartet: planWartet(gebaeude().find(x => x.gid === id)), meld: planMeld }), g7);
    ok('F7 „✔ Hier bauen“ startet die Baustelle', !st.probe && !st.wartet && /Baustelle eingerichtet/.test(st.meld), JSON.stringify(st));
    await foto('a7-gebaut'); }
  // ---- Fehler 8: laufende Aufnahme hat eigenen Speicherplatz, die Liste wird nicht bei jedem Eintrag neu gepackt ----
  const f8 = await pg.evaluate(() => { speicherSperre = false; AUF.liste.push({ id: "alt1", nr: 1, name: "alt", eintraege: Array.from({ length: 3000 }, (x, i) => ({ t: 1, a: "Test " + i })) }); aufSpeichern(true, true);
    const vorher = localStorage.getItem("zuchtstall-aufnahmen"); aufnahmeStart(); for (let i = 0; i < 50; i++) tagebuch("Test-Eintrag", { x: "x" + i }); aufSpeichern(true);
    const l = lesen("zuchtstall-aufnahme-laufend"), gleich = localStorage.getItem("zuchtstall-aufnahmen") === vorher; aufnahmeEnde("T");
    const nach = lesen("zuchtstall-aufnahmen"); speicherSperre = true; return { laufend: !!l && l.eintraege.length >= 50, listeUnberuehrt: gleich, nachEnde: nach.liste.length === AUF.liste.length && !localStorage.getItem("zuchtstall-aufnahme-laufend") }; });
  ok('F8 laufende Aufnahme: eigener Speicherplatz, Liste bleibt unberührt, beim Beenden zusammengeführt', f8.laufend && f8.listeUnberuehrt && f8.nachEnde, JSON.stringify(f8));
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.join(';') : '✓ keine Seitenfehler'); await b.close(); process.exit(R.some(l => l[0] === '✗') || errs.length ? 1 : 0); })();
