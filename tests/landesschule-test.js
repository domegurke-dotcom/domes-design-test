// 1.12.2026: Lehrgang an Landesreitschulen (S8), Anhänger bringt 2,5-Jährige zum Fahrstall (Frage 170), Absetz-Stress in der Aufzucht.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/landesschule-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); await pg.addInitScript(() => { window.FAHREN_AN_TEST = true; });   /* Fahren ist im Spiel ausgeblendet (FAHREN_AN), dieser Test schaltet es ein */ const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => { try { return (() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 900000; spiel.admin = false; const o = {};
    const g = Object.keys(REITER_DISZ)[0], R = reiterErgaenzen(); R.koennen[g] = 10; const k0 = R.koennen[g], geld0 = spiel.geld;
    const lehrgangJetzt = (g, sc) => { const r = landesschuleNehmen(g, sc); if (r.fehler) return r; const n0 = (spiel.post || []).length; spiel.lehrgangTermine.forEach(t => { t.tag = spiel.tag; }); reitLehrgangTag(); r.abz = (spiel.post || []).map(b => b.text || '').join(' '); return r; }; /* seit FB2 ist der Lehrgang ein Termin */ const a = lehrgangJetzt(g, LANDESSCHULEN[1].n); o.lehrgang = { fehler: a.fehler || null, mehr: reiterErgaenzen().koennen[g] - k0, preis: geld0 - spiel.geld, p: a.preis };
    o.nochmal = landesschuleNehmen(g, LANDESSCHULEN[1].n).fehler || null;
    reiterErgaenzen().lehrgang = -1; reiterErgaenzen().koennen[g] = 61; o.zuHoch = landesschuleNehmen(g, LANDESSCHULEN[1].n).fehler || null;
    const mk = (rasse, jz, name) => { const p = neuesPferd({ rasse, geschlecht: 'Wallach', alter: 5, name }); p.pflege = erzeugePflege(p); werteErgaenzen(p); const d = datum(), t = d.j * 4 + d.s - jz; p.geb = { j: Math.floor(t / 4), s: t % 4 }; p.gi = 2; p.pflege.impf = spiel.tag; return p; };
    const jung = mk('hannoveraner', 10, 'Zweieinhalb'), zu = mk('hannoveraner', 9, 'Zwei'); const bx = spiel.boxen[0], bz = spiel.boxen[1]; bx.pferd = jung; bx.tot = false; bz.pferd = zu; bz.tot = false;
    o.sperre = [ANH_ZIEL.ausbildung.sperre(jung, bx), ANH_ZIEL.ausbildung.sperre(zu, bz)];
    const fs = AUSB_ST.find(s => s.d === 'fahren' && s.s === 1), ds = AUSB_ST.find(s => s.d === 'dressur' && s.s === 1);
    o.stall = [ausbAnnahme(jung, fs), ausbAnnahme(jung, ds)];
    const fo = mk('hannoveraner', 2, 'Absetzer'); const bf = spiel.boxen[2]; bf.pferd = fo; bf.tot = false; fo.pflege.wohl = 80; ANH_ZIEL.aufzucht.aus(fo, bf, false, 1); o.wohlAb = fo.pflege.wohl;
    const fo3 = mk('hannoveraner', 2, 'Absetzer3'); const b3 = spiel.boxen[3]; b3.pferd = fo3; b3.tot = false; fo3.pflege.wohl = 80; ANH_ZIEL.aufzucht.aus(fo3, b3, false, 3); o.wohlAb3 = fo3.pflege.wohl;
    return o;
  })(); } catch (e) { return { fehler: e.stack }; } });
  console.log(JSON.stringify(r));
  ok('Lehrgang: Können steigt, Preis gebucht', r.lehrgang && !r.lehrgang.fehler && r.lehrgang.mehr > 1 && r.lehrgang.preis === r.lehrgang.p && r.lehrgang.preis >= 250, JSON.stringify(r.lehrgang));
  ok('nur ein Lehrgang je Jahreszeit', /schon einen Lehrgang/.test(r.nochmal || ''), r.nochmal);
  ok('ab Können 60 kein Lehrgang mehr', /Turnieren/.test(r.zuHoch || ''), r.zuHoch);
  ok('Anhänger: 2,5 Jahre ok, 2 Jahre nicht', r.sperre && r.sperre[0] === '' && /ab 2,5/.test(r.sperre[1]), JSON.stringify(r.sperre));
  ok('2,5-Jähriger: Fahrstall nimmt, Dressurstall nicht', r.stall && r.stall[0] === '' && /zu jung/.test(r.stall[1]), JSON.stringify(r.stall));
  ok('Absetz-Stress: Stufe 1 mehr als Stufe 3', r.wohlAb < r.wohlAb3 && r.wohlAb < 80, JSON.stringify([r.wohlAb, r.wohlAb3]));
  /* echter Klick: Reitunterricht → Lehrgang */
  const k = await pg.evaluate(() => { try { reiterErgaenzen().lehrgang = -1; reiterErgaenzen().koennen[Object.keys(REITER_DISZ)[0]] = 10; unterrichtDialog(null); return !![...document.querySelectorAll('#dlgKnoepfe button')].find(x => /Landesreitschule/.test(x.textContent)); } catch (e) { return String(e); } });
  ok('Reitunterricht-Dialog hat den Lehrgangs-Knopf', k === true, String(k));
  await pg.click('#dlgKnoepfe button:has-text("Landesreitschule")'); await pg.waitForTimeout(300); console.log('DLG1:', (await pg.evaluate(() => document.getElementById('dlg').innerText)).slice(0, 150));
  await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(200);
  const t = await pg.evaluate(() => document.getElementById('dlg').innerText);
  ok('Schulen-Liste mit Ort, km und Preis', /km/.test(t) && /€/.test(t), t.slice(0, 120));
  await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const t2 = await pg.evaluate(() => document.getElementById('dlg').innerText);
  ok('Klick auf Schule bucht den Lehrgang', /Eine Woche/.test(t2), t2.slice(0, 120));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
