// 2.12.2026 (Dome: Exterieur-Erweiterung, plaene/PLAN-EXTERIEUR-ERWEITERUNG.md E1–E3): 20 neue Körpermerkmale hinter den 12 alten (Swisshorse/KWPN/Danish Warmblood/WBFSH). Prüft: alte Pferde behalten ihre Werte, neue werden fest ergänzt, Vererbung, Marktwert bleibt im Mittel gleich, Karte „Merkmale“ mit Gruppen.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/exterieur-erweiterung-test.js   (BILDER=<Ordner> speichert ein Bild)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__altesBuch = true; });
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const r = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false; const R = {};
    R.zahl = [BAU_KEYS.length, BAU_KEYS_ALT.length, BAU_KEYS_NEU.length, BAU_KEYS.slice(0, 12).join() === BAU_KEYS_ALT.join()];
    /* alter Spielstand: nur die 12 alten Werte */
    const alt = { id: 'alt1', rasse: 'hannoveraner', name: 'Alt', anteile: { hannoveraner: 100 }, geschlecht: 'Stute', alter: 8 }; alt.bau = {}; BAU_KEYS_ALT.forEach((k, i) => { alt.bau[k] = 40 + i; });
    const vor = JSON.stringify(BAU_KEYS_ALT.map(k => alt.bau[k])); bauErgaenzen(alt); const nach = JSON.stringify(BAU_KEYS_ALT.map(k => alt.bau[k]));
    R.alt = { gleich: vor === nach, alleDa: BAU_KEYS.every(k => alt.bau[k] != null && alt.bau[k] >= 0 && alt.bau[k] <= 100) };
    const kopie = JSON.stringify(BAU_KEYS_NEU.map(k => alt.bau[k])); const alt2 = { ...alt, bau: {} }; BAU_KEYS_ALT.forEach((k, i) => { alt2.bau[k] = 40 + i; }); bauErgaenzen(alt2); R.fest = kopie === JSON.stringify(BAU_KEYS_NEU.map(k => alt2.bau[k]));
    /* Vererbung */
    const M = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'M' }), V = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Hengst', alter: 8, name: 'V' }); const f = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0, name: 'F' });
    const H = bauErben(M, V, f); R.erbe = BAU_KEYS.every(k => f.bau[k] != null && H[k]) && BAU_KEYS_NEU.some(k => Math.abs(f.bau[k] - Math.round((M.bau[k] + V.bau[k]) / 2)) < 40);
    /* Marktwert: Mittel wie vor der Erweiterung (alte Formel mit nur 12 Merkmalen vs. neue) */
    let sa = 0, sn = 0, N = 400; for (let i = 0; i < N; i++) { const x = { id: 'mw' + i, rasse: 'hannoveraner', name: 'x', anteile: { hannoveraner: 100 } }; bauErgaenzen(x); const Z = bauZiel(x), I = bauIst(x); let m = 0, s = 0;
      BAU_KEYS_ALT.forEach(k => { const d = Math.abs(I[k] - Z[k]) / BAU_S, st = bauStufe(d); if (st === 2) m += BAU_WERT.deutlich; else if (st === 3) m += BAU_WERT.stark; else if (d < BAU_WERT.staerkeD) s += BAU_WERT.staerke; });
      sa += Math.max(BAU_WERT.min, Math.min(BAU_WERT.max, 1 - Math.min(BAU_WERT.minus, m) + Math.min(BAU_WERT.plus, s))); sn += bauWertFaktor(x); }
    R.mw = [sa / N, sn / N];
    /* Befunde und Disziplin laufen mit den neuen Schlüsseln */
    const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'B' }); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); werteErgaenzen(p); bauErgaenzen(p); p.bau.sprung = 95; p.bau.stVs = 5;
    try { const q = { x: 1 }; bauBefundFaktor(p, q); R.befund = true; } catch (e) { R.befund = 'FEHLER ' + e.message; }
    try { R.disz = DISZ && Object.keys(DISZ).every(k => { const x = bauDisziplinFaktor(p, k); return x > 0.9 && x < 1.1; }); } catch (e) { R.disz = 'FEHLER ' + e.message; }
    /* Karte „Merkmale“ im Stall */
    spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; spiel.admin = false; spiel.stufenAn = false; zeigeStall(); zeigeAkte();
    const I = document.getElementById('info'); R.karte = { balken: I.querySelectorAll('[data-merk="exterieur"] .skala.merk').length, gruppen: [...I.querySelectorAll('[data-merk="exterieur"] .merk-unter')].map(x => x.textContent), staerke: staerkenSatz(p).length > 10, text: /Sprunggelenk|säbelbeinig|gerade/.test(I.innerText) };
    return R; });
  ok('32 Merkmale: 12 alte vorn, 20 neue hinten', r.zahl[0] === 32 && r.zahl[1] === 12 && r.zahl[2] === 20 && r.zahl[3] === true, JSON.stringify(r.zahl));
  ok('Pferd aus altem Spielstand: die 12 alten Werte bleiben, alle 32 liegen in 0–100', r.alt.gleich && r.alt.alleDa, JSON.stringify(r.alt));
  ok('Ergänzte Werte sind fest (gleiches Pferd, gleiche neuen Werte)', r.fest);
  ok('Vererbung liefert alle 32 Merkmale mit Herkunft', r.erbe);
  ok('Marktwert im Mittel wie vorher (Unterschied < 1,5 Prozentpunkte)', Math.abs(r.mw[0] - r.mw[1]) < 0.015, r.mw.map(x => x.toFixed(4)).join(' vs '));
  ok('Befundrisiko und Disziplinfaktoren laufen mit den neuen Schlüsseln', r.befund === true && r.disz === true, JSON.stringify([r.befund, r.disz]));
  ok('Karte Merkmale: 32 Balken in 8 Gruppen, Stärken/Schwächen-Satz', r.karte.balken === 32 && r.karte.gruppen.length === 8 && r.karte.staerke, JSON.stringify(r.karte));
  ok('Neue Beinmerkmale sichtbar (Sprunggelenk, Stand von der Seite)', r.karte.text);
  if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.evaluate(() => { zeigeSchirm(null); zeigeStall(); aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeAkte(); const O = (spiel.merkOffen = spiel.merkOffen || {}); O.exterieur = true; zeigeAkte(); const e = document.querySelector('[data-merk="exterieur"]'); if (e) { e.open = true; e.scrollIntoView(); } }); await pg.screenshot({ path: path.join(process.env.BILDER, 'exterieur-karte.png') }); }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
