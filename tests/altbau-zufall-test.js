// Altbau zufällig beim Spielstart (Dome 15.12.2026): ein Würfel pro Stall (Seed spielId|gid, FNV-1a wie die App), Wand D–H, Verfall 1–3, Rückwand kaputt 1–3.
// Start (PowerShell): $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/altbau-zufall-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true; spiel.geld = 200000; });
  // Referenz: dieselbe Formel wie die App (basis3d.js), hier unabhängig gerechnet
  const app = fs.readFileSync(path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'oberflaeche', 'js', 'basis3d.js'), 'utf8');
  ok('App-Quelle hat noch dieselbe Formel (FNV-1a, h % 5, h>>>4 % 3, h>>>8 % 3)', /2166136261/.test(app) && /16777619/.test(app) && /"9-" \+ \(h % 5\)/.test(app) && /1 \+ \(\(h >>> 4\) % 3\)/.test(app) && /\(h >>> 8\) % 3/.test(app));
  const ref = seed => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return { wand: 'alt' + 'DEFGH'[h % 5], verfall: 1 + ((h >>> 4) % 3), rueck: 1 + ((h >>> 8) % 3) }; };
  const st = await pg.evaluate(() => { const g = gebaeude().find(x => AUSST_TYPEN.includes(x.typ)); return { gid: g.gid, wand: ausstVon(g).wand }; });
  ok('Startstall ist der kaputte Altbau', st.wand === 'altk', JSON.stringify(st));
  // 20 Spiele
  const L = [], arten = new Set(); let gleich = true, gesamt = true;
  for (let i = 0; i < 80; i++) {
    const id = 'spiel-test-' + i, r = await pg.evaluate(id => { spiel.spielId = id; const g = gebaeude().find(x => AUSST_TYPEN.includes(x.typ)); delete g.altVar; const a = altVar(g), a2 = altVar(g); return { a, a2, gid: g.gid, gesp: g.altVar }; }, id);
    const e = ref(id + '|' + r.gid); arten.add(r.a.wand);
    if (r.a.wand !== e.wand || r.a.verfall !== e.verfall || r.a.rueck !== e.rueck) gesamt = false;
    if (r.a2.wand !== r.a.wand || r.a2.verfall !== r.a.verfall || !r.gesp) gleich = false; L.push(r.a.wand + r.a.verfall + r.a.rueck);
  }
  ok('80 spielIds ergeben alle 5 Wandarten D–H', arten.size === 5, [...arten].join(',') + ' | ' + L.join(' '));
  ok('Wert = unabhängig gerechneter App-Hash (Wand, Verfall 1–3, Rückwand 1–3)', gesamt);
  ok('gleiche spielId → gleiche Art, Ergebnis steht in g.altVar', gleich);
  // alter Spielstand: kein g.altVar → wird aus dem Seed gerechnet, Speichern/Laden bleibt gleich
  const alt = await pg.evaluate(() => { spiel.spielId = 'alt-save-7'; const g = gebaeude().find(x => AUSST_TYPEN.includes(x.typ)); delete g.altVar; const kopie = JSON.parse(JSON.stringify(g)); delete kopie.altVar; const v1 = altVar(g); delete g.altVar; const v2 = altVar(g); return { v1, v2, gid: g.gid, hat: 'altVar' in kopie }; });
  const eAlt = ref('alt-save-7|' + alt.gid);
  ok('alter Spielstand ohne altVar: beim ersten Zugriff aus dem Seed, ohne Migration', !alt.hat && alt.v1.wand === eAlt.wand && alt.v2.wand === eAlt.wand && alt.v1.verfall === eAlt.verfall);
  // reparieren behält die Art, andere Wand räumt den Altbau weg
  const kauf = await pg.evaluate(() => { spiel.spielId = 'kauf-1'; const g = gebaeude().find(x => AUSST_TYPEN.includes(x.typ)); delete g.altVar; const v0 = altVar(g);
    ausstSetzen(g, 'wand', 'altr', ausstZielAlle(g, 'wand')); const v1 = altVar(g);
    ausstSetzen(g, 'wand', 'C', ausstZielAlle(g, 'wand')); const v2 = altVar(g); return { v0, v1, v2, gesp: g.altVar }; });
  ok('altr (repariert) behält die Art D–H', kauf.v1 && kauf.v1.wand === kauf.v0.wand && kauf.v1.repariert === true, JSON.stringify(kauf));
  ok('Kauf einer anderen Wand räumt den Altbau-Look weg (g.altVar bleibt im Save)', kauf.v2 === null && !!kauf.gesp);
  // Boxenbild-Schlüssel je Art verschieden
  const keys = await pg.evaluate(() => { const g = gebaeude().find(x => AUSST_TYPEN.includes(x.typ)); g.ausstattung.wand = 'altk'; const b = spiel.boxen.find(x => x.geb === g.gid); return ['altD', 'altE', 'altF', 'altG', 'altH'].map(w => { g.altVar = { wand: w, verfall: 2, rueck: 1 }; return bbTeile(b, false, false).key; }); });
  ok('Boxenbild-Schlüssel unterscheidet die 5 Arten (nur Stufe 1)', new Set(keys).size === 5 && keys.every(k => k), keys.join(' '));
  ok('Gerüst ALT_WAND in boxstufen.js (5 Arten, Verfall, Rückwand)', await pg.evaluate(() => !!window.ALT_WAND && ['altD', 'altE', 'altF', 'altG', 'altH'].every(k => ALT_WAND[k] && ALT_WAND[k].n) && !!ALT_WAND.verfall));
  // Ausstattungs-Dialog (nur 2D): Karte nennt die Art
  if (!process.env.MOTOR) {
    await pg.evaluate(() => { spiel.spielId = 'dialog-3'; const g = gebaeude().find(x => AUSST_TYPEN.includes(x.typ)); g.ausstattung = { ...AUSST_VORLAGE[1] }; delete g.altVar; hofBereich = 'bauen'; zeigeHof('hof'); });
    await pg.waitForTimeout(300); const kn = await pg.$('[data-ausst]'); if (kn) { await kn.click(); await pg.waitForTimeout(400); await pg.click('[data-aut="wand"]'); await pg.waitForTimeout(300); }
    const t = await pg.evaluate(() => document.getElementById('dlgInhalt').innerText), e = ref('dialog-3|' + await pg.evaluate(() => gebaeude().find(x => AUSST_TYPEN.includes(x.typ)).gid));
    ok('Dialog: Karte „Altbau, kaputt“ nennt Art und Verfall', t.includes('Altbau, kaputt · Wand ' + e.wand.slice(3) + ', Verfall ' + e.verfall), t.slice(0, 300));
  }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
