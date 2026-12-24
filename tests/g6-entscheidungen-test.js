// 3.12.2026: Dome-Entscheidungen (Barockpinto-Farben, Lewitzer Hengstbuch II, Gestüte gestrichen, Stutenauktionen, Haflinger chf/PSSM1, Shagya E, Clydesdale UK).
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/g6-entscheidungen-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const errs = []; const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version\.json/.test(m.text())) errs.push(m.text()); });
  const L = [], ok = (n, c, x = '') => L.push((c ? '✓ ' : '✗ ') + n + (x !== '' ? ' (' + x + ')' : ''));
  await pg.goto('file://' + datei); await pg.waitForTimeout(500);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.waitForTimeout(200); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const d = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.stufenAn = false;
    const R = id => RASSEN.find(x => x.id === id), o = {};
    o.gest = [!!GESTUETE.ponyholstein, !!GESTUETE.helenenhof, !!GESTUET_ECHT.shetty, !!GESTUET_ECHT.traber];
    o.auk = [!!ST_AUK.holsteiner, !!ST_AUK.oldenburger, !!ST_AUK.hannoveraner, !!ST_AUK.westfale];
    o.chf = [ERBKRANK.chf.rassen.haflinger, ERBKRANK.chf.rassen.edelhaflinger, ERBKRANK.chf.rassen.araberhaflinger, ERBKRANK.chf.rassen.noriker];
    o.pssm = ERBKRANK.pssm.rassen.haflinger; o.shE = RASSE_GENE.shagya.E; o.cly = HENGST.clydesdale;
    o.bpF = R('barockpinto').farben; o.bpG = [RASSE_GENE.barockpinto.O, RASSE_GENE.barockpinto.Sb, RASSE_GENE.barockpinto.Lp];
    const zaehl = {}; let bad = 0;
    for (let i = 0; i < 400; i++) { try { const p = neuesPferd({ id: 'b' + i, rasse: 'barockpinto', geschlecht: i % 2 ? 'Stute' : 'Hengst', alter: 6, name: 'B' + i }); const r0 = zufall('bp' + i), k = String(marktFarbe(R('barockpinto'), r0)).split('_')[0]; zaehl[k] = (zaehl[k] || 0) + 1; if (zuchtRegelZeile(p) === undefined) bad++; } catch (e) { bad++; } }
    o.bpZ = zaehl; o.bpBad = bad;
    /* Lewitzer: einfarbiger Hengst → Hengstbuch II, Tobiano-Hengst → Hengstbuch I */
    const mk = (farbe, n) => { const p = neuesPferd({ id: n, rasse: 'lewitzer', geschlecht: 'Hengst', alter: 4, name: n, farbe }); p.pflege = erzeugePflege(p); spiel.boxen[0].pferd = p; return p; };
    const e1 = mk('brauner', 'Einf'), t1 = mk('to_brauner', 'Tobi');
    hengstKoerung(e1, 'Test', () => 0.99); hengstKoerung(t1, 'Test', () => 0.99);
    o.lew = { e: e1.hb && [e1.hb.s, e1.hb.buch], t: t1.hb && [t1.hb.s, t1.hb.buch], zulE: (hengstZulassung(e1) || {}).n, zulT: (hengstZulassung(t1) || {}).n };
    /* Clydesdale: Zulassung nur mit DNA-Test */
    const c1 = neuesPferd({ id: 'cl', rasse: 'clydesdale', geschlecht: 'Hengst', alter: 4, name: 'Cl' }); c1.pflege = erzeugePflege(c1); spiel.boxen[1].pferd = c1;
    o.clyZul = !!hengstZulassung(c1);
    return o;
  });
  ok('Ponygestüt Holstein und Gestüt Helenenhof gestrichen (auch aus GESTUET_ECHT)', d.gest.every(x => !x), JSON.stringify(d.gest));
  ok('Stutenauktion: Holsteiner und Oldenburger weg, Hannoveraner und Westfale bleiben', !d.auk[0] && !d.auk[1] && d.auk[2] && d.auk[3], JSON.stringify(d.auk));
  ok('Leberfibrose nur noch beim Noriker (Haflinger, Edelhaflinger, Araber-Haflinger weg)', !d.chf[0] && !d.chf[1] && !d.chf[2] && d.chf[3] === .03, JSON.stringify(d.chf));
  ok('Haflinger PSSM1 .18', d.pssm === .18, d.pssm);
  ok('Shagya E .62 (22.12.2026)', d.shE === .62, d.shE);
  ok('Clydesdale: Hengstregister mit DNA, keine Körnote', d.cly.sys === 'auto' && d.cly.dna === true && d.cly.note === undefined, JSON.stringify(d.cly));
  ok('Clydesdale-Hengst ohne DNA-Test nicht zugelassen', d.clyZul === false);
  ok('Barockpinto Farbliste mit Overo, Sabino, Tiger, Einfarbigen; Gene O/Sb/Lp .04', ['ov_rappe', 'sb_rappe', 'tg_rappe', 'brauner'].every(f => d.bpF.includes(f)) && d.bpG.every(x => x === .04), JSON.stringify(d.bpG));
  ok('400 Barockpinto ohne Fehler, Scheckenarten kommen vor', d.bpBad === 0 && Object.keys(d.bpZ).length >= 3, JSON.stringify(d.bpZ));
  ok('Lewitzer: einfarbig → Hengstbuch II (ohne Leistungsprüfung), Tobiano → Hengstbuch I vorläufig', d.lew.e && d.lew.e[0] === 'end' && d.lew.e[1] === 'II' && d.lew.zulE === 'Hengstbuch II' && d.lew.t && d.lew.t[0] === 'vorl' && !d.lew.t[1], JSON.stringify(d.lew));
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(L.join('\n')); await b.close(); process.exit(L.some(l => l[0] === '✗') ? 1 : 0);
})();
