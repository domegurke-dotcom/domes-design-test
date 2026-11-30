// Etappe R5 (29.11.2026): Araber-Linien – Verteilung, Vererbung, Straight Egyptian / Egyptian Related, Erbkrankheiten je Linie, Pferdebuch, Pride of Poland, Marbach.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/araber-linien-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version.json/.test(m.text())) errs.push(m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false;
    const o = {}, mk = (i, g) => neuesPferd({ rasse: 'araber', geschlecht: g || 'Stute', alter: 6, name: 'A' + i, plaetze: Array(8).fill('araber') });
    const cnt = {}; let mix = 0, to = 0; const N = 1500;
    for (let i = 0; i < N; i++) { const p = mk(i); const L = linieVon(p); const k = Object.keys(L); if (k.length > 1) mix++; else cnt[k[0]] = (cnt[k[0]] || 0) + 1; if ((genVon(p).To || []).includes('To')) to++; }
    o.cnt = cnt; o.mix = mix / N; o.to = to;
    const M = mk('m'), V = mk('v', 'Hengst'); M.linie = { eg: 100 }; V.linie = { eg: 100 }; const f = {}; linieErben(f, M, V); o.se = f.linie && f.linie.eg === 100 && linieText(Object.assign(mk('x'), { linie: f.linie }));
    const M2 = mk('m2'); M2.linie = { pl: 100 }; const f2 = {}; linieErben(f2, M2, V); o.rel = JSON.stringify(f2.linie) + ' ' + !!f2.egRel;
    const hm = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 6, name: 'H', plaetze: Array(8).fill('hannoveraner') }); const f3 = {}; linieErben(f3, hm, V); o.halb = JSON.stringify(f3.linie || null);
    o.hannLinie = linieVon(hm);
    const lfs = l => { let n = 0; for (let i = 0; i < 3000; i++) { const p = mk('e' + l + i); p.linie = { [l]: 100 }; delete p.erb; if (erbVon(p).lfs) n++; } return n / 30; };
    o.lfsEg = lfs('eg'); o.lfsPl = lfs('pl');
    const p = mk('buch'); p.pflege = erzeugePflege(p); werteErgaenzen(p); p.linie = { pl: 50, eg: 50 }; spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'steckbrief'; zeigeSchirm(null); zeigeStall(); zeigeAkte();
    o.buch = /Araber-Linie/.test(document.getElementById('info').textContent) && /Polnisch 50/.test(document.getElementById('info').textContent);
    try { const H = gHerde('marbach'); const ar = [...(H.hengste || []), ...(H.stuten || [])].filter(h => h.rasse === 'araber'); o.marbach = ar.length + ':' + ar.filter(h => (linieVon(h) || {}).eg > 0).length; } catch (e) { o.marbach = 'Fehler ' + e.message; }
    o.hengstTest = JSON.stringify(HENGST.araber.gentest); o.name = rasseName('araber');
    return o;
  });
  console.log(JSON.stringify(r));
  const c = r.cnt;
  ok('Linien kommen alle vor (Polnisch am häufigsten), Mischungen ~25 %', ['pl', 'eg', 'ru', 'es', 'cr', 'us'].every(k => c[k] > 0) && c.pl === Math.max(...Object.values(c)) && Math.abs(r.mix - .25) < .05, JSON.stringify(c) + ' ' + r.mix);
  ok('kein Tobiano beim Vollblutaraber', r.to === 0, r.to);
  ok('Straight Egyptian bei 100 % Ägyptisch', /Straight Egyptian/.test(r.se), r.se);
  ok('Polnisch × SE-Vater = 50/50 und Egyptian Related', /"pl":50/.test(r.rel) && /"eg":50/.test(r.rel) && / true$/.test(r.rel), r.rel);
  ok('Halbblut erbt nur die Araber-Linie, Hannoveraner hat keine', r.halb === '{"eg":100}' && r.hannLinie === null, r.halb + ' ' + r.hannLinie);
  ok('LFS-Träger ägyptisch deutlich häufiger als polnisch (Studie 10 % vs. 0,5 %)', r.lfsEg > 6 && r.lfsEg < 14 && r.lfsPl < 2, r.lfsEg + ' / ' + r.lfsPl);
  ok('Pferdebuch zeigt die Linie', r.buch);
  ok('Marbach-Araber ägyptisch', /^(\d+):\1$/.test(r.marbach) && !/^0:/.test(r.marbach), r.marbach);
  ok('Hengste: SCID + CA Pflicht, Rassename', /"pflicht":\["scid","ca"\]/.test(r.hengstTest) && r.name === 'Arabisches Vollblut', r.hengstTest + ' ' + r.name);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
