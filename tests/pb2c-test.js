// PB2c (Etappe PW7 Punkt 3): Begleitung zu Turnier und Schau. Start: node tests/pb2c-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: true, wissen: { ...x0.wissen, verhalten: w, zucht: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const pf = ma('pf1', 'pfleger', 40, 'Paula'), hs = ma('hs1', 'pferdewirtHS', 60, 'Hans'), sb = ma('sb1', 'stallbursche', 30, 'Bernd'), zu = ma('zu1', 'pferdewirt', 70, 'Zora'), sm = ma('sm1', 'stallmeister', 60, 'Meta');
    while (spiel.boxen.length < 4) spiel.boxen.push(JSON.parse(JSON.stringify(spiel.boxen[0]))); spiel.boxen.forEach(b => { b.pferd = null; delete b.fohlen; });
    const P = [0, 1, 2].map(i => { const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Pferd' + i, id: 'p' + i }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen[i].pferd = q; spiel.boxen[i].tot = false; return q; });
    const tur = (id, p, art) => ({ id, tag: spiel.tag, art: art || 'regional', typ: art ? 'zucht' : 'dressur', name: 'Turnier ' + id, halle: false, pruef: [art ? { id: 'pr' + id, disz: 'dressur', stufe: 0, starter: 10, name: 'Schau', zb: 'schau' } : { id: 'pr' + id, disz: 'dressur', stufe: 0, starter: 10, name: 'Dressur A' }], nennung: [{ pid: p.id, prid: 'pr' + id, geld: 0, reiter: 'selbst' }] });
    const setze = (l) => { spiel.mitarbeiter = l; l.forEach(maErgaenzen); l.forEach(m => { delete m.begleitTag; }); P.forEach(q => { delete q.turnier; delete q.turnierOhne; }); spiel.post = []; spiel.turniere = []; };
    const post = t => (spiel.post || []).filter(x => t.test(x.betreff)).length;
    /* 1 ohne Mitarbeiter */
    setze([]); let T = tur('a', P[0]); spiel.turniere = [T]; turnierMorgen(); R.ohne = P[0].turnierOhne === spiel.tag && !!P[0].turnier; R.ohneBrief = post(/niemand fährt mit/) === 1;
    /* 2 Pfleger zuerst */
    setze([hs, pf, sb]); T = tur('b', P[0]); spiel.turniere = [T]; R.vorschau = /Paula fährt mit/.test(kalTermine(jzJetzt()).map(x => x.text).join('|')); turnierMorgen();
    R.pfleger = pf.begleitTag === spiel.tag && !maDa(pf) && P[0].turnierOhne == null && post(/begleitet/) === 1; R.stallOk = maDa(hs) && maDa(sb); R.morgen = (() => { const t0 = spiel.tag; spiel.tag++; const d = maDa(pf); spiel.tag = t0; return d; })();
    /* 3 Stallbursche nie; Schalter aus: HS */
    setze([hs, pf, sb]); pf.aus = { turnierbegleitung: true }; T = tur('c', P[0]); spiel.turniere = [T]; turnierMorgen(); R.hsFaehrt = hs.begleitTag === spiel.tag && pf.begleitTag == null && sb.begleitTag == null; delete pf.aus.turnierbegleitung;
    setze([sb]); T = tur('d', P[0]); spiel.turniere = [T]; turnierMorgen(); R.sbNie = sb.begleitTag == null && P[0].turnierOhne === spiel.tag;
    /* 4 zwei Turniere am selben Tag: zweiter Begleiter */
    setze([pf, hs]); const T1 = tur('e', P[0]), T2 = tur('f', P[1]); spiel.turniere = [T1, T2]; turnierMorgen(); R.zwei = pf.begleitTag === spiel.tag && hs.begleitTag === spiel.tag && P[0].turnierOhne == null && P[1].turnierOhne == null;
    setze([pf]); spiel.turniere = [tur('g', P[0]), tur('h', P[1])]; turnierMorgen(); R.zweiOhne = P[0].turnierOhne == null && P[1].turnierOhne === spiel.tag;
    /* 5 Zucht-Termin: Pferdewirt Zucht, dann Meister, nie HS/Pfleger */
    setze([hs, pf, zu, sm]); T = tur('i', P[2], 'stutenschau'); spiel.turniere = [T]; turnierMorgen(); R.zuchtZu = zu.begleitTag === spiel.tag && pf.begleitTag == null && hs.begleitTag == null && /führt vor/.test((spiel.post.find(x => /begleitet/.test(x.betreff)) || {}).text || '');
    setze([hs, pf, sm]); T = tur('j', P[2], 'stutenschau'); spiel.turniere = [T]; turnierMorgen(); R.zuchtSm = sm.begleitTag === spiel.tag && hs.begleitTag == null;
    setze([hs, pf]); T = tur('k', P[2], 'stutenschau'); spiel.turniere = [T]; turnierMorgen(); R.zuchtOhne = hs.begleitTag == null && pf.begleitTag == null && P[2].turnierOhne === spiel.tag;
    /* 6 Wirkung auf Vorführen: ohne Begleiter nur halb */
    const q = P[2]; q.vfue = { w: 100, l: 0, n: 0 }; delete q.turnierOhne; const mit = vfuePk(q, null); q.turnierOhne = spiel.tag; const ohne = vfuePk(q, null); R.vfue = mit > 0 && Math.abs(ohne - mit * BEGL.vfue) < 1e-9; delete q.turnierOhne;
    /* 7 Hausturnier und Tutorial: keine Begleitung */
    setze([pf]); T = tur('l', P[0]); T.haus = aktivHid(); spiel.turniere = [T]; turnierMorgen(); R.haus = pf.begleitTag == null && P[0].turnierOhne == null;
    /* 8 Nervosität im Ergebnis: ohne Begleiter nicht besser als mit */
    R.stress = BEGL.pferd > 0 && BEGL.reiter > 0;
    /* 9 Listen */
    R.liste = ['pfleger', 'pferdewirtHS', 'pferdewirt', 'stallmeister'].every(t => MA_AUFGABEN_TYP[t].includes('turnierbegleitung')) && !MA_AUFGABEN_TYP.stallbursche.includes('turnierbegleitung') && !!MA_AUFGABEN.turnierbegleitung && !!AUFG_BEREICH.turnierbegleitung;
    /* 10 Turniernacht läuft mit Begleiter und ohne */
    setze([]); T = tur('m', P[0]); spiel.turniere = [T]; turnierMorgen(); try { turnierNacht(); R.nacht = true; } catch (e) { R.nacht = String(e); }
    return R; });
  ok('Ohne Mitarbeiter: Pferd fährt, Spieler ohne Begleitung, Hinweis', R.ohne && R.ohneBrief, JSON.stringify([R.ohne, R.ohneBrief]));
  ok('Kalender zeigt „Paula fährt mit“', R.vorschau); ok('Pferdepfleger fährt zuerst mit, fehlt im Stall', R.pfleger); ok('Die anderen bleiben im Stall', R.stallOk); ok('Am nächsten Tag ist sie wieder da', R.morgen);
  ok('Schalter aus: der nächste (Pferdewirt Haltung) fährt', R.hsFaehrt); ok('Stallbursche fährt nie mit', R.sbNie);
  ok('Zwei Turniere am Tag: zwei Begleiter', R.zwei); ok('Zwei Turniere, nur einer da: das zweite ohne Begleitung', R.zweiOhne);
  ok('Schau: Pferdewirt Zucht führt vor, Pfleger/HS nicht', R.zuchtZu); ok('Schau ohne Zucht-Pferdewirt: Meister', R.zuchtSm); ok('Schau ohne beide: niemand, Spieler führt unvorbereitet vor', R.zuchtOhne);
  ok('Vorführen ohne Begleiter nur halb so wirksam', R.vfue); ok('Hausturnier: keine Begleitung', R.haus); ok('Aufgabe in den Listen, Stallbursche nicht', R.liste);
  ok('Turniernacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
