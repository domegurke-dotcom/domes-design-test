// S6 (1.12.2026): Fahren als Ausbildungs-Disziplin – neue Fahrbetriebe, Einfahren erst ab 30 Monaten, Wissenskarte, Info-Knopf.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/fahren-test.js   ·   MOTOR=1 prüft den Motor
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
    const F = AUSB_ST.filter(s => s.d === 'fahren'); o.n = F.length; o.neu = ['ni-fahren-pferdebetrieb-lindemann', 'nw-fahren-fahrsport-hessling', 'by-fahren-brainpoldhof', 'sh-fahren-pensionsstall-hornemann', 'bw-fahren-familie-gschwind'].map(id => !!ausbStallVon(id) && ausbStallVon(id).d === 'fahren' && ausbStallVon(id).lat != null);
    o.ids = new Set(AUSB_ST.map(s => s.id)).size === AUSB_ST.length;
    const mk = (rasse, jz, name) => { const p = neuesPferd({ rasse, geschlecht: 'Wallach', alter: 5, name }); const d = datum(), t = d.j * 4 + d.s - jz; p.geb = { j: Math.floor(t / 4), s: t % 4, t: 1 }; p.pflege = erzeugePflege(p); werteErgaenzen(p); p.gi = 2; p.pflege.impf = spiel.tag; return p; };
    const fs = F.find(s => s.s === 2), ds = AUSB_ST.find(s => s.d === 'dressur' && s.s === 2);
    const jung = mk('hannoveraner', 9, 'Jung'), halb = mk('hannoveraner', 10, 'Halb'), tr = mk('traber', 9, 'Tr'), trAlt = mk('traber', 12, 'TrAlt'), alt = mk('hannoveraner', 24, 'Alt');
    o.alterJ = [alterJZ(jung), alterJZ(halb), alterJZ(tr), alterJZ(trAlt)];
    o.a = { jung: ausbAnnahme(jung, fs), halb: ausbAnnahme(halb, fs), halbDressur: ausbAnnahme(halb, ds), tr: ausbAnnahme(tr, fs), trAlt: ausbAnnahme(trAlt, fs), alt: ausbAnnahme(alt, fs) };
    /* Training: 2,5 Jahre im Fahrstall lernt, 2 Jahre nicht */
    const kw = p => ['gehorsam', 'kraft', 'ausdauer'].reduce((x, k) => x + (p.werte[k] ? p.werte[k].ist || p.werte[k] : 0), 0);
    o.tag = {}; [halb, jung].forEach(p => { skalaErgaenzen(p); const v0 = skalaErgaenzen(p).reduce((a, b) => a + b, 0); const e = { seit: spiel.tag - 1, pferd: p }; for (let i = 0; i < 5; i++) ausbStallTag(p, e, fs); o.tag[p.name] = skalaErgaenzen(p).reduce((a, b) => a + b, 0) - v0; });
    return o;
  })(); } catch (e) { return { fehler: e.stack }; } });
  console.log(JSON.stringify(r));
  ok('mindestens 26 Fahrställe, alle 5 neuen mit Koordinaten, Ids eindeutig', r.n >= 26 && r.neu.every(Boolean) && r.ids, JSON.stringify([r.n, r.neu, r.ids]));
  ok('2 Jahre: Fahrstall lehnt ab (30 Monate)', /zu jung/.test(r.a.jung) && /30 Monaten/.test(r.a.jung), r.a.jung);
  ok('2,5 Jahre: Fahrstall nimmt, Dressurstall nicht', r.a.halb === '' && /zu jung/.test(r.a.halbDressur) && r.alterJ[1] === 10, JSON.stringify([r.a.halb, r.a.halbDressur]));
  ok('Traber 2 Jahre: auch nicht vor 30 Monaten; 3 Jahre ok', /zu jung/.test(r.a.tr) && r.a.trAlt === '', JSON.stringify([r.a.tr, r.a.trAlt]));
  ok('6-Jähriger wird genommen', r.a.alt === '', r.a.alt);
  ok('Training nur ab 30 Monaten', r.tag && r.tag.Halb > 0 && r.tag.Jung === 0, JSON.stringify(r.tag));
  /* Wissenskarte + Info-Knopf */
  const w = await pg.evaluate(() => { try { return { karte: /Fahrsport/.test(JSON.stringify(ENZ_WISSEN_PRUEF())), } } catch (e) { return { karte: null } } });
  const quelle = require('fs').readFileSync(datei, 'utf8');
  ok('Wissenskarte „Fahrsport“ und Begriff vorhanden', quelle.includes('["🚙 Fahrsport"') && quelle.includes('fahrsport: "Fahren heißt hier'));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
