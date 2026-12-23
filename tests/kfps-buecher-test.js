// KFPS-Original-Bücher (Friese): KFPS-boek / KFPS-D / Bijboek I / Bijboek II / Veulenboek, Ruinenboek – 14.12.2026
// Start: $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/kfps-buecher-test.js [Bilder-Ordner]   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const BILD = process.argv[2]; if (BILD) fs.mkdirSync(BILD, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = false; spiel.stufenAn = false; spiel.mitglied = Object.fromEntries(Object.keys(MITGLIED).map(k => [k, { seit: 1, j: 99999 }]));   /* ZS3a: überall Mitglied */  spiel.geld = 300000;
    window.mk = (rasse, g, n, alter, cm) => { let p = neuesPferd({ rasse, geschlecht: g, alter, name: n }); for (let i = 0; rasse === 'friese' && i < 60 && friesAbzNicht(p); i++) p = neuesPferd({ rasse, geschlecht: g, alter, name: n });   /* nicht zufällig ein großes Abzeichen */ p.anteile = { [rasse]: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; if (cm) { p.stockmass = cm; p.zielStockmass = cm; } return p; };
    window.setzeAbz = a => { window.__abz0 = window.__abz0 || window.friesAbzNicht; window.friesAbzNicht = a ? () => a : window.__abz0; }; setzeAbz("");
    window.pferdeSetzen = (p, i) => { spiel.boxen[i] = spiel.boxen[i] || {}; spiel.boxen[i].pferd = p; }; });
  /* ---------- Verband und Stufen ---------- */
  const v = await pg.evaluate(() => ({ n: VERBAND.friese.stufen.map(s => s.n), v: VERBAND.friese.v, kfps: !!VERBAND.friese.kfps }));
  ok('Friese: Verband KFPS mit KFPS-boek › KFPS-D › Bijboek I › Bijboek II › Veulenboek', v.kfps && /Friesch Paarden-Stamboek/.test(v.v) && v.n.join('|') === 'KFPS-boek|KFPS-D|Bijboek I|Bijboek II|Veulenboek', v.n.join('|'));
  /* ---------- Stutenschau: Mindestmaß 154 cm, Abzeichen ---------- */
  const e1 = await pg.evaluate(() => { const o = {}; const rz = zufall('kfps-t1');
    const a = mk('friese', 'Stute', 'Anna', 8, 155); pferdeSetzen(a, 0); zbEintragen(a, 'schau', 'Test', rz); o.a = zuchtbuchVon(a).n;
    const k = mk('friese', 'Stute', 'Klara', 8, 153); pferdeSetzen(k, 1); zbEintragen(k, 'schau', 'Test', rz); o.k = zuchtbuchVon(k).n; o.kRang = zuchtbuchVon(k).rang; o.kGrund = kfpsVeulenGrund(k);
    k.zb.gesamt = 7.6; k.stockmass = 160; k.zielStockmass = 160; kfpsStute(k, 'eintrag'); o.kSter = !!k.zb.ster;   /* im Veulenboek kein Ster */
    setzeAbz('Beinabzeichen'); const w = mk('friese', 'Stute', 'Weiss', 8, 160); pferdeSetzen(w, 2); zbEintragen(w, 'schau', 'Test', rz); o.w = zuchtbuchVon(w).n; o.wGrund = kfpsVeulenGrund(w); o.wStatus = kfpsBuchText(w); setzeAbz('');
    o.anw = !!a.zb.anw; o.staats = !!a.zb.staats; o.kv = a.zb.kv; return o; });
  ok('155 cm, schwarz: Stamboek (KFPS-boek)', e1.a === 'KFPS-boek', e1.a);
  ok('153 cm: bleibt im Veulenboek, Grund nennt 154 cm', e1.k === 'Veulenboek' && /154/.test(e1.kGrund), e1.k + ' / ' + e1.kGrund);
  ok('Veulenboek-Stute bekommt keinen Ster (auch bei 160 cm später und Note 7,6)', e1.kSter === false);
  ok('Beinabzeichen: Veulenboek statt „nicht eintragbar“, Text im Fenster', e1.w === 'Veulenboek' && /Beinabzeichen/.test(e1.wGrund) && /Veulenboek/.test(e1.wStatus), e1.w);
  ok('Keine Prämienanwartschaft/Staatsprämie beim Friesen, Version-Marke kv=2', !e1.anw && !e1.staats && e1.kv === 2);
  /* ---------- Fohlen: Linie aus Mutter und Vater ---------- */
  const f = await pg.evaluate(() => { const o = {}, JA = { eigen: true, zul: true }, NEIN = { eigen: true, zul: false };
    const stute = (n, buch, gen, cm) => { const m = mk('friese', 'Stute', n, 8, cm || 160); m.kfpsBuch = buch; m.kfpsGen = gen; m.zb = { i: kfpsStufe(m), gesamt: 7, tag: spiel.tag, kv: 2 }; return m; };
    const fohl = (m, V) => { const f = mk('friese', 'Stute', 'F', 0); f.papiere = undefined; zbPapiere(f, m, V); return { buch: f.kfpsBuch, gen: f.kfpsGen, pap: f.papiere, nie: !!f.papiereNie }; };
    o.boekJa = fohl(stute('M1', 'boek'), JA); o.boekNein = fohl(stute('M2', 'boek'), NEIN); o.dJa = fohl(stute('M3', 'd'), JA);
    o.b2Ja = fohl(stute('M4', 'b2'), JA); o.b2Nein = fohl(stute('M5', 'b2'), NEIN); o.b1Ja = fohl(stute('M6', 'b1', 1), JA); o.b1Nein = fohl(stute('M7', 'b1', 1), NEIN);
    const keine = mk('friese', 'Stute', 'Keine', 8, 160); o.ohneZb = fohl(keine, JA);
    const klein = stute('Klein', 'b2', 0, 150); o.kleinRang = zuchtbuchVon(klein).rang; o.kleinF = fohl(klein, JA);
    return o; });
  ok('KFPS-boek × Stamboekhengst = KFPS-boek mit Papieren', f.boekJa.buch === 'boek' && f.boekJa.pap === true, JSON.stringify(f.boekJa));
  ok('KFPS-boek × nicht gekörter Hengst = Bijboek II (mit Papieren, nicht „ohne Papiere“)', f.boekNein.buch === 'b2' && f.boekNein.pap === true && !f.boekNein.nie, JSON.stringify(f.boekNein));
  ok('KFPS-D-Stute × Stamboekhengst = KFPS-boek (Art. 7)', f.dJa.buch === 'boek', JSON.stringify(f.dJa));
  ok('Bijboek II × Stamboekhengst = Bijboek I (Generation 1)', f.b2Ja.buch === 'b1' && f.b2Ja.gen === 1, JSON.stringify(f.b2Ja));
  ok('Bijboek II × Veulenboekhengst bleibt Bijboek II', f.b2Nein.buch === 'b2');
  ok('Bijboek I (Gen. 1) × Stamboekhengst = KFPS-boek nach zwei Generationen', f.b1Ja.buch === 'boek', JSON.stringify(f.b1Ja));
  ok('Bijboek I × Veulenboekhengst fällt auf Bijboek II', f.b1Nein.buch === 'b2');
  ok('Mutter ohne Zuchtbuch: keine Papiere', f.ohneZb.pap === false, JSON.stringify(f.ohneZb));
  ok('Stute 150 cm im Veulenboek (Rang 4), Fohlen trotzdem mit Papieren (Linie Bijboek II × Stamboekhengst = Bijboek I)', f.kleinRang === 4 && f.kleinF.pap === true && f.kleinF.buch === 'b1', JSON.stringify([f.kleinRang, f.kleinF]));
  /* ---------- Ster-Mindestmaß (Keuringsreglement: Stute 156, Wallache/Hengste 158) und Kroon/Model auch aus dem Bijboek – 14.12.2026 ---------- */
  const st = await pg.evaluate(() => { const o = {}; const S = (cm, buch, n) => { const m = mk('friese', 'Stute', n, 8, cm); m.kfpsBuch = buch; m.zb = { i: kfpsStufe(m), gesamt: 7.6, tag: spiel.tag, kv: 2 }; kfpsStute(m, 'eintrag'); return m; };
    o.s155 = !!S(155, 'boek', 'S155').zb.ster; o.s156 = !!S(156, 'boek', 'S156').zb.ster;
    const h = (cm, n, al) => { const x = mk('friese', 'Hengst', n, al || 3, cm); x.hb = { s: 'end', gesamt: 7.6 }; kfpsHengst(x); return !!(x.kf && x.kf.stern) || !!(x.hb.titel && x.hb.titel.stern); };
    o.h157 = h(157, 'H157'); o.h158 = h(158, 'H158'); o.h4_159 = h(159, 'H159', 4); o.h4_160 = h(160, 'H160', 4);
    const b = S(160, 'b2', 'Bijb'); o.bRang = zuchtbuchVon(b).rang; o.bSter = !!b.zb.ster; kfpsStute(b, 'ck'); o.bKroon = !!b.zb.kroon;
    const b1 = S(160, 'b1', 'Bijb1'); b1.nachkommen = 1; kfpsStute(b1, 'ck'); o.b1Kroon = !!(b1.zb.kroon || b1.zb.model); return o; });
  ok('Ster-Stute: 155 cm kein Ster, 156 cm Ster', st.s155 === false && st.s156 === true, JSON.stringify([st.s155, st.s156]));
  ok('Ster-Hengst: 157 cm kein Ster, ab 158 cm Ster in jedem Alter (Reglement 2024 Art. 13)', st.h157 === false && st.h158 === true && st.h4_159 === true && st.h4_160 === true, JSON.stringify([st.h157, st.h158, st.h4_159, st.h4_160]));
  ok('Bijboek-II-Stute (160 cm, Note 7,6): Ster und vorläufige Kroon möglich', st.bRang === 3 && st.bSter && st.bKroon, JSON.stringify(st));
  ok('Bijboek-I-Stute: Kroon oder Model nicht auf das KFPS-boek beschränkt', st.b1Kroon, JSON.stringify(st));
  /* ---------- alte Spielstände ---------- */
  const alt = await pg.evaluate(() => { const o = {}; const a = mk('friese', 'Stute', 'Alt', 9, 160); a.zb = { i: 2, gesamt: 6.1, tag: spiel.tag }; const z = zuchtbuchVon(a); o.n = z.n; o.rang = z.rang; o.kv = a.zb.kv;
    const b = mk('friese', 'Stute', 'AltKlein', 9, 152); b.zb = { i: 1, gesamt: 6.1, tag: spiel.tag }; o.bn = zuchtbuchVon(b).n; return o; });
  ok('Alter Spielstand: Stutbuch I–III wird zum KFPS-boek (Rang 0, kv=2)', alt.n === 'KFPS-boek' && alt.rang === 0 && alt.kv === 2, JSON.stringify(alt));
  ok('Alter Spielstand: 152-cm-Stute wird Veulenboek', alt.bn === 'Veulenboek', alt.bn);
  /* ---------- Wallach: Ruinenboek ab 156 cm ---------- */
  const w = await pg.evaluate(() => { const o = {}; const t = (n, cm) => { const x = mk('friese', 'Wallach', n, 8, cm); x.pflege = Object.assign(x.pflege || {}, { impf: spiel.tag }); return x; };
    const a = t('W155', 155), c = t('W156', 156), d = t('W157', 157); o.s155 = kfpsRuinSperre(a); o.s156 = kfpsRuinSperre(c);
    setzeAbz('Beinabzeichen'); o.sAbz = kfpsRuinSperre(c); setzeAbz('');
    kfpsRuinKeuring(d); o.ruin = !!d.kf.ruin; o.ster = !!(d.kf.ster); o.daten = (kfpsDaten(d) || []).map(x => x.t); return o; });
  ok('Wallach 155 cm: keine Ruinenboek-Keuring (156 cm nötig)', /156/.test(w.s155), w.s155);
  ok('Wallach 156 cm: Keuring möglich; mit Beinabzeichen nicht', w.s156 === '' && /Beinabzeichen/.test(w.sAbz), w.s156 + ' / ' + w.sAbz);
  ok('Wallach 157 cm: Ruinenboek ja, Ster nein (158 cm), Anzeige „Ruinenboek“', w.ruin && !w.ster && w.daten.includes('Ruinenboek'), JSON.stringify(w));
  /* ---------- Info-Knöpfe und Anzeige ---------- */
  const info = await pg.evaluate(() => ['kfps_boek', 'kfps_d', 'kfps_b1', 'kfps_b2', 'kfps_veulen', 'kfps_ruin'].map(k => !!begriffTxt(k)));
  ok('Info-Texte für alle sechs Begriffe', info.every(x => x), JSON.stringify(info));
  await pg.evaluate(() => { const m = mk('friese', 'Stute', 'Fenna', 8, 160); m.kfpsBuch = 'b2'; m.zb = { i: 3, gesamt: 7.2, tag: spiel.tag, kv: 2 }; pferdeSetzen(m, 3); window.FS = m; document.getElementById('dlg').hidden = true; zuchtverbandDialog(m, () => { }); });
  await pg.waitForTimeout(300);
  const txt = await pg.evaluate(() => document.getElementById('dlg').textContent);
  ok('Zuchtverband-Fenster Stute: KFPS-Verband, Bijboek II, Erklärung mit Info-Knopf', /Friesch Paarden-Stamboek/.test(txt) && /Bijboek II/.test(txt) && /Stamboekhengst/.test(txt) && (await pg.$$('#dlg .begriff-k')).length >= 1);
  if (BILD) await pg.screenshot({ path: path.join(BILD, (process.env.MOTOR ? 'motor' : '2d') + '-friese-stute-zuchtverband.png') });
  const z0 = await pg.evaluate(() => kfpsZeile(FS)); ok('Pferdebuch-Zeile zeigt das Buch mit Info-Knopf', /Bijboek II/.test(z0) && /begriff-k/.test(z0), z0.slice(0, 120));
  await pg.evaluate(() => { const h = mk('friese', 'Hengst', 'Fritz', 8, 160); pferdeSetzen(h, 4); window.FH = h; window.HTXT = hengstText(h); document.getElementById('dlg').hidden = true; hengstVerbandDialog(h, () => { }); });
  await pg.waitForTimeout(300);
  ok('Hengst nicht gekört: Veulenboekhengst, Fohlen Bijboek II', /Veulenboekhengst/.test(await pg.evaluate(() => window.HTXT)) && /Bijboek II/.test(await pg.evaluate(() => window.HTXT)));
  if (BILD) await pg.screenshot({ path: path.join(BILD, (process.env.MOTOR ? 'motor' : '2d') + '-friese-hengst-zuchtverband.png') });
  ok('keine Skriptfehler', errs.length === 0, errs.join(' | ').slice(0, 300));
  console.log(out.join('\n')); console.log(out.every(x => x.startsWith('✓')) ? 'alles ok' : 'FEHLER'); await b.close(); process.exit(out.every(x => x.startsWith('✓')) ? 0 : 1);
})();
