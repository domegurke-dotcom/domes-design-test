// Fahren ausgeblendet (FAHREN_AN = false, Dome 15.12.2026): keine Fahrturniere, keine Disziplin/Skala/Übungen/Fahrställe, keine Wissenskarte Fahrsport,
// kein Fahrausstattungs-Knopf, kein Fahren in Reiter-Können/Reitunterricht; alte Fahrturniere im Spielstand bleiben erhalten, sind aber unsichtbar.
// Start: NODE_PATH=C:/Users/dome_/werkzeug-node/pw/node_modules node tests/fahren-aus-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') /version\.json/.test(m.text()) || errs.push(m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x == null ? '' : x)));
  const ev = (f, a) => pg.evaluate(f, a);
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(200); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await ev(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 500000; spiel.admin = false;
    const P = neuesPferd({ rasse: 'noriker', geschlecht: 'Wallach', alter: 7, name: 'Norbert' }); P.anteile = { noriker: 100 }; P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); spiel.boxen[0].pferd = P; P.skalaF = [90, 80, 60, 50, 50];
    /* altes Fahrturnier aus einem alten Spielstand (mit Nennung) */
    turnierKalender(); spiel.turniere.push({ id: 'tf-alt', tag: spiel.tag + 3, art: 'regional', typ: 'fahren', name: 'Fahrturnier Altstadt', halle: false, nennung: [], pruef: [{ id: 'pa', disz: 'fahren', stufe: 1, fart: 'dressur', name: 'Dressurfahren Kl. A', starter: 8, ab: 20, nenn: 20, preis: 100, niveau: 40 }] }); });
  const v = await ev(() => { const n = spiel.boxen[0].pferd, T = turnierKalender();
    const wissen = ENZY.wissen.eintraege.map(e => e[0] + ' ' + e[1]);
    return { fahrT: T.filter(t => t.typ === 'fahren').length, name: T.some(t => /Fahrturnier/.test(t.name)), disz: diszListe(n).includes('fahren'), faehig: fahrFaehig(n), skala: SKALEN_N.fahren.nur(n), ueb: ['fahrtraining', 'fahrausfahrt', 'kegelfahren', 'marathontraining'].map(k => uebSperre(n, k, 'reitplatz')), hier: Object.keys(UEBUNG).filter(k => UEBUNG[k].fahr && uebHier(k, 'reitplatz')).length,
      ausb: AUSB_ST.filter(s => s.d === 'fahren').length, ausbAlle: AUSB_ST.length, fahrsport: wissen.some(x => /Fahrsport/.test(x)), richter: wissen.filter(x => /Wie Richter bewerten/.test(x)).join('|'), gespeichert: spiel.turniere.some(t => t.id === 'tf-alt'),
      kal: (() => { const d = datum(); return JSON.stringify(kalTermine(d.j * 4 + d.s)) + JSON.stringify(kalTermine(d.j * 4 + d.s + 1)); })(), freiTxt: JSON.stringify(FREI_NEU) + JSON.stringify(ERFAHRUNG_STUFEN.exp.neu || ''), genannt: genanntBei(n).length }; });
  ok('Turnierliste ohne Fahrturniere (altes bleibt im Spielstand)', v.fahrT === 0 && !v.name && v.gespeichert, JSON.stringify(v));
  ok('Disziplin/Skala/Übungen Fahren gesperrt', !v.disz && !v.skala && v.ueb.every(x => /gibt es noch nicht/.test(x)) && v.hier === 0, JSON.stringify([v.disz, v.faehig, v.skala, v.ueb, v.hier]));
  ok('keine Fahrställe, andere Ausbildungsställe da', v.ausb === 0 && v.ausbAlle > 50, v.ausb + '/' + v.ausbAlle);
  ok('Wissenskarte Fahrsport weg, Richterkarte ohne Fahren', !v.fahrsport && v.richter && !/Fahren/.test(v.richter), v.richter.slice(0, 200));
  ok('Kalender ohne Fahrturnier', !/Fahrturnier/.test(v.kal), v.kal.slice(0, 200));
  /* Turnierfenster, Reiter, Unterricht, Lehrgang */
  await ev(() => { turnierDialog(spiel.boxen[0].pferd, () => { }); }); await pg.waitForTimeout(300);
  let txt = await ev(() => document.getElementById('dlgInhalt').textContent.replace(/\s+/g, ' ')); ok('Turnierfenster zeigt keine Fahrprüfung', !/Fahrturnier|Dressurfahren|Kegelfahren|Marathon/.test(txt), txt.slice(0, 200));
  await ev(() => { document.getElementById('dlg').hidden = true; zeigeHof('reiter'); }); await pg.waitForTimeout(300);
  const rk = await ev(() => ({ knopf: !!document.getElementById('fahrAusrKnopf'), text: document.body.innerText.replace(/\s+/g, ' ') })); ok('Reiter-Seite: kein Fahrausstattungs-Knopf, kein Fahren', !rk.knopf && !/Fahren|Fahrausstattung|🛞/.test(rk.text.slice(rk.text.indexOf('Reiter'))), rk.text.slice(0, 200));
  await ev(() => unterrichtDialog(null)); await pg.waitForTimeout(250);
  txt = await ev(() => document.getElementById('dlgInhalt').textContent.replace(/\s+/g, ' ')); ok('Reitunterricht ohne Fahren', !/Fahren/.test(txt) && /Dressur/.test(txt), (txt.match(/.{40}Fahren.{40}/) || [''])[0]);
  await ev(() => { document.getElementById('dlg').hidden = true; spiel.reiter.koennen = spiel.reiter.koennen || {}; landesschuleDialog('dressur'); }); await pg.waitForTimeout(250);
  txt = await ev(() => document.getElementById('dlgInhalt').textContent.replace(/\s+/g, ' ')); ok('Lehrgang-Fenster öffnet', /Lehrgang/.test(txt), txt.slice(0, 120));
  await ev(() => { document.getElementById('dlg').hidden = true; });
  /* Schalter an: alles wieder da (nur im 2D mit Testschalter, hier nur Kontrolle der Konstante) */
  /* Spiel über 10 Jahreszeiten: keine Fahrturniere neu, keine Fehler */
  const lauf = await ev(() => { let n = 0; const alt = spiel.turniere.filter(t => t.typ === 'fahren').length; try { for (let i = 0; i < 10 * tpj(); i++) { document.getElementById('dlg').hidden = true; spiel.boxen.forEach(b => { if (b.pferd) { b.pferd.befunde = []; b.pferd.pflege.gesundheit = 100; } }); naechsteNacht(); n++; } } catch (e) { return { fehler: e.stack }; }
    const T = turnierKalender(); return { n, neuFahr: spiel.turniere.filter(t => t.typ === 'fahren').length - alt, sichtbar: T.filter(t => t.typ === 'fahren').length, ausb: turnierKalender().length > 0 }; });
  ok('10 Jahreszeiten durchgespielt, keine neuen Fahrturniere', !lauf.fehler && lauf.neuFahr <= 0 && lauf.sichtbar === 0 && lauf.ausb, JSON.stringify(lauf).slice(0, 300));
  ok('keine Konsolenfehler', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(out.join('\n')); console.log(out.every(x => x[0] === '✓') ? '\nalles grün' : '\nFEHLER'); await b.close();
})();
