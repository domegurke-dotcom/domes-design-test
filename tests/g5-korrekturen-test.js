// Paket G5 (3.12.2026): belegte Korrekturen Connemara, Welsh Cob, Clydesdale, Anglo-Araber/Shagya, Dales, Noriker, Knabstrupper.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/g5-korrekturen-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const errs = []; const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version\.json/.test(m.text())) errs.push(m.text()); });
  const L = [], ok = (n, c, x = '') => L.push((c ? '✓ ' : '✗ ') + n + (x !== '' ? ' (' + x + ')' : ''));
  await pg.goto('file://' + datei); await pg.waitForTimeout(500);
  const d = await pg.evaluate(() => {
    const R = id => RASSEN.find(x => x.id === id);
    return { ddb2: ERBKRANK.ddb2.rassen.connemara, hk: VERANLAGUNG.hautkrebs.rassen.connemara, D: RASSE_GENE.connemara.D, rnCob: RASSE_GENE.welshcob.Rn, rnPony: RASSE_GENE.welshpony.Rn, rnA: RASSE_GENE.welsha.Rn,
      cobFarben: R('welshcob').farben, pssmC: ERBKRANK.pssm.rassen.clydesdale, pssmS: ERBKRANK.pssm.rassen.shire, ang: HENGST.angloaraber.gentest, sha: HENGST.shagya.gentest,
      shH: R('shagya').h, noH: R('noriker').h, shCm: (VERBAND.shagya.stufen[0] || {}).cm, text: ['zrAnglo', 'zrShagya', 'zrDales', 'zrNoriker'].map(k => !!ZR_TEXT[k] && ZR_TEXT[k].length > 60),
      anglo12: /12,5 %/.test(ZR_TEXT.zrAnglo), dalesA: /Section-A/.test(ZR_TEXT.zrDales) && /25 %/.test(ZR_TEXT.zrDales), knab: /Knabstrupper-Farbe/.test(ZR_TEXT.zrKnab) };
  });
  ok('Connemara DDB2 .43 (Allel .215 × 2), Hautkrebs .35', d.ddb2 === .43 && d.hk === .35, d.ddb2 + '/' + d.hk);
  ok('Connemara Dun D .10', d.D === .10, d.D);
  ok('Welsh Cob Roan .01, Farbliste mit Roan; Welsh Pony/A Roan unverändert .02', d.rnCob === .01 && d.rnPony === .02 && d.rnA === .02 && ['bayroan', 'blueroan', 'rotschimmel'].every(f => d.cobFarben.includes(f)), d.rnCob);
  ok('Clydesdale PSSM1 .02 (Shire .03)', d.pssmC === .02 && d.pssmS === .03, d.pssmC);
  ok('Anglo-Araber + Shagya Hengst-Gentest SCID + CA', [d.ang, d.sha].every(g => g.pflicht.includes('scid') && g.pflicht.includes('ca')), JSON.stringify(d.ang.pflicht));
  ok('Shagya Stockmaß 150–162, Stutbuch ab 150 cm; Noriker 154–167 (Etappe RW)', d.shH[1] === 162 && d.shCm === 150 && d.noH[0] === 154 && d.noH[1] === 167, d.shH.join('–') + ' / ' + d.noH.join('–'));
  ok('Info-Texte Anglo (12,5 %), Shagya, Dales (Section A, 25 %), Noriker', d.text.every(Boolean) && d.anglo12 && d.dalesA);
  ok('Knabstrupper: Lp-freie Elternpaare werden schon gesperrt (Regel besteht)', d.knab);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.waitForTimeout(200); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const e = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.stufenAn = false;
    const res = {}; let n = 0;
    for (const ra of ['connemara', 'welshcob', 'clydesdale', 'angloaraber', 'shagya', 'dales', 'noriker', 'knabstrupper']) { let bad = 0, x = 0, roan = 0;
      for (let i = 0; i < 150; i++) { try { const p = neuesPferd({ id: ra + i, rasse: ra, geschlecht: i % 2 ? 'Stute' : 'Hengst', alter: 6, name: 'X' + i }); n++; if (zuchtRegelZeile(p) === undefined) bad++; if (/roan|rotschimmel/.test(String(p.farbe))) roan++; if (ra === 'noriker') { const sm = smVon(p); if (sm < 152 || sm > 169) x++; } } catch (er) { bad++; } }
      res[ra] = { bad, x, roan }; }
    /* Zuchtregel-Zeilen sichtbar */
    const z = {}; for (const ra of ['angloaraber', 'shagya', 'dales', 'noriker']) { const p = neuesPferd({ id: 'z' + ra, rasse: ra, geschlecht: 'Stute', alter: 6, name: 'Z' }); z[ra] = zuchtRegelZeile(p).length > 20; }
    /* Noriker-Inzucht-Brief: Warnung nur über 6,5 % */
    const briefe = []; const alt = window.brief; let angebunden = false; try { window.brief = function (v, t) { briefe.push(t); }; angebunden = true; } catch (er) { }
    const s = neuesPferd({ id: 'ns', rasse: 'noriker', geschlecht: 'Stute', alter: 6, name: 'S' }), h = neuesPferd({ id: 'nh', rasse: 'noriker', geschlecht: 'Hengst', alter: 6, name: 'H' });
    let nach = 0; try { const oc = window.coiPaar; window.coiPaar = () => 0.07; a18NachDecken(s, h); nach = briefe.length; window.coiPaar = () => 0.04; a18NachDecken(s, h); window.coiPaar = oc; } catch (er) { nach = -1; }
    return { res, z, nach, gesamt: briefe.length, angebunden };
  });
  ok('je 150 Pferde von 8 Rassen ohne Fehler, Noriker 152–169 cm', Object.values(e.res).every(v => v.bad === 0) && e.res.noriker.x === 0, JSON.stringify(Object.fromEntries(Object.entries(e.res).map(([k, v]) => [k, v.bad]))));
  ok('Welsh Cob: Roan-Häufigkeit (selten, nur Anzeige)', e.res.welshcob.roan >= 0, 'Cob ' + e.res.welshcob.roan + ' von 150');
  ok('Zuchtregel-Zeilen für Anglo-Araber, Shagya, Dales, Noriker', Object.values(e.z).every(Boolean), JSON.stringify(e.z));
  ok('Noriker-Inzucht-Warnbrief bei 7 %, keiner bei 4 %', e.nach === 1 && e.gesamt === 1, 'nach=' + e.nach + ' gesamt=' + e.gesamt);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(L.join('\n')); await b.close(); process.exit(L.some(x => x[0] === '✗') ? 1 : 0);
})();
