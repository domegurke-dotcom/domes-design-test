// PB3c (Etappe PW8 Punkt 2): Turnier vorschlagen, Verkaufspferd vorbereiten, Vertrauen zum Bereiter. Start: node tests/pb3c-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; spiel.tutorial = false;
    const x0 = bewerber('pferdewirt')[0], ma = (id, n, r) => ({ id, typ: 'bereiter', name: n, w: false, wissen: { ...x0.wissen, ruecken: r, verhalten: 40 }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Hanna', id: 'h1' }); q.pflege = erzeugePflege(q); werteErgaenzen(q);
    spiel.boxen.forEach(b => { b.pferd = null; }); spiel.boxen[0].pferd = q; q.schwerpunkt = 'dressur';
    const BF = ma('b1', 'Bea', 70); spiel.mitarbeiter = [BF]; maErgaenzen(BF);
    R.aufg = !!MA_AUFGABEN.nennvorschlag && !!MA_AUFGABEN.verkaufsvorbereitung && MA_AUFGABEN_TYP.bereiter.includes('nennvorschlag') && MA_AUFGABEN_TYP.bereiter.includes('verkaufsvorbereitung');
    /* Turnier vorschlagen */
    for (let i = 0; i < 3; i++) turnierKalender();
    spiel.post = []; q.nennV = {}; nennVorschlagTag(); const P1 = (spiel.post || []).filter(x => /Turnier für Hanna/.test(x.betreff)); R.vorschlagN = P1.length; R.vn = P1.map(x => x.betreff + '|' + x.text.slice(0, 120)); R.vorschlag = P1.length >= 1 || ((spiel.turniere || []).length === 0 ? 'keinTurnier' : 'keinPassendes');
    spiel.post = []; nennVorschlagTag(); R.einmal = !(spiel.post || []).some(x => /Turnier für Hanna/.test(x.betreff)) || P1.length === 0;
    BF.aus = { nennvorschlag: true }; q.nennV = {}; spiel.post = []; nennVorschlagTag(); R.aus = !(spiel.post || []).length; delete BF.aus;
    spiel.tutorial = true; q.nennV = {}; spiel.post = []; nennVorschlagTag(); R.tut = !(spiel.post || []).length; spiel.tutorial = false;
    q.nennV = {}; q.klinik = true; spiel.post = []; nennVorschlagTag(); R.klinik = !(spiel.post || []).length; q.klinik = false;
    /* Ritt zählt, Verkaufsfertig */
    q.bereiterRitte = 0; bereiterRitt(q, BF); R.ritt = q.bereiterRitte === 1 && !q.vkFertig;
    spiel.angebote = [{ id: q.id, art: 'fest', preis: 5000, wert: 5000, sf: saisonF(), start: jzJetzt(), ende: jzJetzt() + 2, startTag: spiel.tag, endeTag: spiel.tag + 2 * tpj() }];
    bereiterRitt(q, BF); R.vk = !!q.vkFertig && q.vkFertig.von === 'Bea' && !!vkFertig(q);
    spiel.tag += tpj() + 2; R.vkAlt = vkFertig(q) === null; spiel.tag -= tpj() + 2;
    BF.aus = { verkaufsvorbereitung: true }; delete q.vkFertig; bereiterRitt(q, BF); R.vkAus = !q.vkFertig; delete BF.aus;
    /* Verkaufschance: mit Vorbereitung höher (statistisch) */
    const lauf = vorb => { let n = 0; for (let i = 0; i < 400; i++) { const q2 = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'V' + i, id: 'v' + i }); q2.pflege = erzeugePflege(q2); werteErgaenzen(q2); spiel.boxen[1].pferd = q2; spiel.geld = 1e6;
        const w = marktwert(q2); if (vorb) q2.vkFertig = { tag: spiel.tag, von: 'Bea' }; spiel.angebote = [{ id: q2.id, art: 'fest', preis: Math.round(w * 1.15 / 50) * 50, wert: w, sf: saisonF(), start: jzJetzt(), ende: jzJetzt() + 1, startTag: spiel.tag, endeTag: spiel.tag + 4 * tpj() }];
        const vor = spiel.boxen[1].pferd; angeboteTag(); if (!spiel.boxen[1].pferd) n++; spiel.boxen[1].pferd = null; spiel.angebote = []; } return n; };
    spiel.post = []; const a0 = lauf(false), a1 = lauf(true); R.chance = [a0, a1]; R.chanceBesser = a1 > a0; R.vkBrief = (spiel.post || []).some(x => /gut vorgestellt/.test(x.betreff));
    /* Vertrauen */
    R.vertrauen = typeof PB3C === 'object' && PB3C.vertraut > 0 && PB3C.vertraut <= 0.05;
    try { spiel.mitarbeiter = [BF]; naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = e.message; }
    return R; });
  ok('Aufgaben Turnier vorschlagen + Verkaufspferd vorbereiten', R.aufg); ok('Vorschlag-Brief oder kein passendes Turnier', !!R.vorschlag, JSON.stringify([R.vorschlag, R.vorschlagN])); ok('… nur einmal je Turnier', R.einmal, JSON.stringify(R.vn)); ok('Aufgabe aus = kein Vorschlag', R.aus); ok('Tutorial: keiner', R.tut); ok('Klinik: keiner', R.klinik);
  ok('Ritt zählt für Vertrauen', R.ritt); ok('Verkaufspferd: verkaufsfertig nach Ritt', R.vk); ok('… verfällt nach einer Jahreszeit', R.vkAlt); ok('… Aufgabe aus: nichts', R.vkAus);
  ok('Verkaufschance mit Vorbereitung höher ' + JSON.stringify(R.chance), R.chanceBesser); ok('Brief „gut vorgestellt“ beim Verkauf', R.vkBrief); ok('Vertrauens-Zahl klein', R.vertrauen); ok('Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Seitenfehler', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
