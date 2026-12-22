// Paket G2 (2.12.2026): belegte Korrekturen Andalusier/Lipizzaner/Shetty/Franz. Traber/Vollblut.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/g2-korrekturen-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const errs = []; const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version\.json/.test(m.text())) errs.push(m.text()); });
  const L = [], ok = (n, c, x = '') => L.push((c ? '✓ ' : '✗ ') + n + (x !== '' ? ' (' + x + ')' : ''));
  await pg.goto('file://' + datei); await pg.waitForTimeout(500);
  const d = await pg.evaluate(() => {
    const g = RASSE_GENE, r = id => RASSEN.find(x => x.id === id);
    const fr = { rasse: 'franztraber' }, fr2 = { rasse: 'franztraber' }, hf = { rasse: 'haflinger' }, vb = { rasse: 'vollblut' };
    return {
      and: [g.andalusier.E, g.andalusier.G], lip: [g.lipizzaner.E, g.lipizzaner.A, g.lipizzaner.G], shMu: g.shetty.Mu, shZ: g.shetty.Z || 0,
      shWind: r('shetty').farben.includes('windfarben'), frH: r('franztraber').h, ocd: VERANLAGUNG.ocd.rassen.andalusier,
      kipp: VERANLAGUNG.kippkamm && [vlRasse(VERANLAGUNG.kippkamm, 'andalusier'), vlRasse(VERANLAGUNG.kippkamm, 'lusitano'), vlRasse(VERANLAGUNG.kippkamm, 'hannoveraner')], kippInfo: !!VL_INFO.kippkamm,
      koer: HENGST.andalusier && [HENGST.andalusier.ab, HENGST.andalusier.cmMin], lf: LEICHTFUTTRIG.includes('lipizzaner'),
      frN: [frNurFrisch(fr, fr2), frNurFrisch(fr, hf), dhNurNatur(fr), dhNurNatur(hf), dhNurNatur(vb)],
      st: [GESTUETE.schlenderhan.st.vollblut, GESTUETE.roettgen.st.vollblut]
    };
  });
  ok('Andalusier E .9, G .25 (12.12.2026: PRE-Zuchtbuch 2005–2021 Schimmel 40 %, vorher .48)', d.and[0] === .9 && d.and[1] === .25, d.and.join('/'));
  ok('Lipizzaner E .97, A .6, G .83 (11.12. Piber-Studie)', d.lip[0] === .97 && d.lip[1] === .6 && d.lip[2] === .83, d.lip.join('/'));
  ok('Lipizzaner leichtfuttrig', d.lf);
  ok('Shetty Mu .12, Silver Z .03 (belegt, 11.12.2026), Windfarben wählbar (Dome 12.12.2026, FG10)', d.shMu === .12 && d.shZ === .03 && d.shWind, `${d.shMu}/${d.shZ}/${d.shWind}`);
  ok('Franz. Traber Stockmaß 155–170', d.frH[0] === 155 && d.frH[1] === 170, d.frH.join('–'));
  ok('Andalusier OCD .25', d.ocd === .25, d.ocd);
  ok('Kippkamm: Andalusier .25, Lusitano .12, sonst 0, Info-Text', d.kipp && d.kipp[0] === .25 && d.kipp[1] === .12 && d.kipp[2] === 0 && d.kippInfo, JSON.stringify(d.kipp));
  ok('Andalusier Körung ab 3 Jahren (12 Jz), Mindestmaß 154 cm', d.koer && d.koer[0] === 12 && d.koer[1] === 154, JSON.stringify(d.koer));
  ok('Franz. Traber: nur Natursprung/Frischsamen vor Ort; Deckhengst ohne Versand', d.frN[0] === true && d.frN[1] === false && d.frN[2] === true && d.frN[3] === false && d.frN[4] === true, d.frN.join('/'));
  ok('Schlenderhan 27, Röttgen 29 Stuten', d.st[0] === 27 && d.st[1] === 29, d.st.join('/'));
  // Start + Deckarten über die Motor-Schnittstelle bzw. den Dialog
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.waitForTimeout(200); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const e = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.admin = false;
    const S = neuesPferd({ id: 'frs', rasse: 'franztraber', geschlecht: 'Stute', alter: 6, name: 'Stute' }), H = neuesPferd({ id: 'frh', rasse: 'franztraber', geschlecht: 'Hengst', alter: 8, name: 'Hengst' });
    const bx = spiel.boxen.find(x => !x.pferd); if (bx) bx.pferd = H; const A = a => frNurFrisch(S, H) && (a === 'tief' || a === 'besamung' && istDeckstation(H));
    return { fehler: [], eigenBes: !!bx && !istDeckstation(H) && !A('besamung'), tief: A('tief'), fremd: istDeckstation(Object.assign({}, H, { id: 'fremd' })) && (a => frNurFrisch(S, H) && (a === 'besamung' && istDeckstation({ id: 'x' })))('besamung'), kippMarkt: (() => { const p = neuesPferd({ id: 'an1', rasse: 'andalusier', geschlecht: 'Stute', alter: 6, name: 'A' }); const v = veranlagungVon(p); return typeof v.kippkamm === 'number'; })() };
  });
  ok('Besamung mit Frischsamen vom eigenen Franz.-Traber-Hengst erlaubt, Tiefgefriersamen nicht, Station-Besamung (Versand) nicht', e.eigenBes && e.tief && e.fremd, JSON.stringify([e.eigenBes, e.tief, e.fremd]));
  ok('Andalusier-Stute bekommt eine Kippkamm-Anlage (Zahl)', e.kippMarkt);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(L.join('\n')); await b.close(); process.exit(L.some(x => x[0] === '✗') ? 1 : 0);
})();
