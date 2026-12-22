// Paket G4 (3.12.2026): belegte Korrekturen Tinker/Tekke/Trakehner/Lusitano/Isländer.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/g4-korrekturen-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const errs = []; const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version\.json/.test(m.text())) errs.push(m.text()); });
  const L = [], ok = (n, c, x = '') => L.push((c ? '✓ ' : '✗ ') + n + (x !== '' ? ' (' + x + ')' : ''));
  await pg.goto('file://' + datei); await pg.waitForTimeout(500);
  const d = await pg.evaluate(() => {
    const r = id => RASSEN.find(x => x.id === id).h;
    return { tk: r('tinker'), isi: r('isi'), tekke: r('tekke'), pssm: ERBKRANK.pssm.rassen, ekz: VERANLAGUNG.ekzem.rassen, ekzS: VERANLAGUNG.ekzem.sonst,
      bt: bauZielRasse('tekke'), bv: bauZielRasse('vollblut'), ba: bauZielRasse('araber'), btr: bauZielRasse('trakehner'), bh: bauZielRasse('hannoveraner'), bi: bauZielRasse('isi') };
  });
  ok('Tinker Stockmaß 135–165', d.tk[0] === 135 && d.tk[1] === 165, d.tk.join('–'));
  ok('Isländer Stockmaß 130–146 (Etappe RW 22.12.2026, vorher 132–154)', d.isi[0] === 130 && d.isi[1] === 146, d.isi.join('–'));
  ok('PSSM1 Tinker .05 (Shire .03, Quarter .08 unverändert)', d.pssm.tinker === .05 && d.pssm.shire === .03 && d.pssm.quarter === .08, d.pssm.tinker);
  ok('Sommerekzem Lusitano .15–.2 (nicht mehr sonst .08), Isländer .6 unverändert', d.ekz.lusitano >= .15 && d.ekz.lusitano <= .2 && d.ekz.isi === .6 && d.ekzS === .08, d.ekz.lusitano);
  ok('Tekke: Hals länger, Brust schmaler, Fundament trockener als Vollblut/Araber', d.bt.halsL > d.bv.halsL && d.bt.halsL > d.ba.halsL && d.bt.brust < 50 && d.bt.fundament < d.ba.fundament && d.bt.fundament < d.bv.fundament, [d.bt.halsL, d.bt.brust, d.bt.fundament].join('/'));
  ok('Tekke: Rücken länger, Kruppe flacher/oval, Muskel geringer', d.bt.rueckenL > 50 && d.bt.kruppe < d.ba.kruppe && d.bt.muskel < d.ba.muskel, [d.bt.rueckenL, d.bt.kruppe, d.bt.muskel].join('/'));
  ok('Trakehner: eigene Werte (Widerrist, Schulterlänge, Kruppenlänge hoch, Fundament trockener als Hannoveraner)', d.btr.widerH > d.bh.widerH && d.btr.schulterL > d.bh.schulterL && d.btr.kruppeL > d.bh.kruppeL && d.btr.fundament < d.bh.fundament, [d.btr.widerH, d.btr.schulterL, d.btr.kruppeL, d.btr.fundament].join('/'));
  ok('Isländer-Körperwerte unverändert (Schulter 62, Hals A 64)', d.bi.schulter === 62 && d.bi.halsA === 64);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.waitForTimeout(200); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const e = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.stufenAn = false;
    const res = {}; let n = 0;
    for (const ra of ['tinker', 'tekke', 'trakehner', 'lusitano', 'isi']) { let mx = 0, mn = 999, bad = 0, vl = 0;
      for (let i = 0; i < 150; i++) { try { const p = neuesPferd({ id: ra + i, rasse: ra, geschlecht: i % 2 ? 'Stute' : 'Hengst', alter: 6, name: 'X' + i }); n++; if (p.bau && BAU_KEYS.some(k => !(p.bau[k] >= 0 && p.bau[k] <= 100))) bad++; if (veranlagungVon(p).ekzem > 0) vl++; const h = p.stock || p.hoehe || p.h; if (h) { mx = Math.max(mx, h); mn = Math.min(mn, h); } } catch (x) { bad++; } }
      res[ra] = { bad, vl, mx, mn }; }
    return res;
  });
  ok('je 150 Pferde der 5 Rassen ohne Fehler, Körperwerte 0–100', Object.values(e).every(v => v.bad === 0), JSON.stringify(Object.fromEntries(Object.entries(e).map(([k, v]) => [k, v.bad]))));
  ok('Lusitano: Ekzem-Veranlagung kommt jetzt vor', e.lusitano.vl > 0, e.lusitano.vl + ' von 150');
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(L.join('\n')); await b.close(); process.exit(L.some(x => x[0] === '✗') ? 1 : 0);
})();
