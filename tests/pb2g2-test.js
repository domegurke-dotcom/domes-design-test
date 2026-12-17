// PB2g2: Mängelkarte, Zaun-Sperre, Verletzungsrisiko, 🔧 im Hofplan, Ausblick in den Finanzen. Start: node tests/pb2g2-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, k, n) => ({ id, typ, name: n, w: false, wissen: { ...x0.wissen, klima: k, verhalten: k, huf: k }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const HS = ma('hs1', 'pferdewirtHS', 60, 'Hans'), SM = ma('sm1', 'stallmeister', 80, 'Meike');
    while (spiel.boxen.length < 3) spiel.boxen.push(JSON.parse(JSON.stringify(spiel.boxen[0]))); spiel.boxen.forEach(b => { b.pferd = null; });
    const q = neuesPferd({ rasse: 'vollblut', geschlecht: 'Stute', alter: 8, name: 'Stella', id: 'q1' }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen[0].pferd = q; spiel.boxen[0].tot = false;
    spiel.weiden = [{ wid: 'w1', name: 'Weide 1', ha: 3, gras: 70, matsch: 0 }]; spiel.hof.weideHa = 3;
    const zaun = gebaeude().find(g => g.typ === 'weide'); R.zaunDa = !!zaun; if (!zaun) return R; zaun.wid = 'w1'; zaun.zustand = 100;
    const G = () => gebaeude().filter(g => !ohnePflege(g.typ) && !g.bau); G().forEach(g => { g.zustand = 100; delete g.rep; });
    /* Verletzungsrisiko */
    q.weide = { wid: 'w1' }; const f1 = zaunFaktor(q); zaun.zustand = 30; const f2 = zaunFaktor(q); zaun.zustand = 60; const f3 = zaunFaktor(q); R.faktor = f1 === 1 && f2 === 1.3 && f3 === 1.1; R.faktorW = [f1, f2, f3];
    /* Rundgang sperrt die Weide */
    zaun.zustand = 30; spiel.mitarbeiter = [HS]; maErgaenzen(HS); spiel.post = []; apJahreszeit();
    const w = weideById('w1'); R.gesperrt = !!(w.gesperrt && w.apSperre); R.heim = !q.weide; R.text = sperrText(w) === 'Zaun kaputt – gesperrt bis zur Reparatur'; R.brief = (spiel.post || []).some(x => /Wegen des Zauns gesperrt/.test(x.text));
    /* Reparatur -> Freigabe */
    zaun.rep = { ab: spiel.tag + 1, bis: spiel.tag }; spiel.tag += 2; reparaturTag(); R.zustand = zaun.zustand === 100; R.frei = !w.gesperrt && !w.apSperre; R.freiBrief = (spiel.post || []).some(x => /Zaun kontrolliert/.test(x.betreff));
    /* ohne Pferdewirt: keine Sperre */
    zaun.zustand = 30; w.gesperrt = false; spiel.mitarbeiter = []; spiel.post = []; apJahreszeit(); R.ohneSperre = !w.gesperrt;
    /* Mängelkarte */
    zaun.zustand = 30; const h = apMaengelHTML(); R.karte = /Mängelliste/.test(h) && /dringend/.test(h) && /🛡️/.test(h) && /data-aprep/.test(h) && /Alle dringenden/.test(h); R.karteKeinZahl = !/Zustand \d/.test(h);
    G().forEach(g => { g.zustand = 100; }); R.karteLeer = apMaengelHTML() === '';
    /* Finanzen */
    zaun.zustand = 50; spiel.mitarbeiter = []; R.finOhne = apFinanzHTML() === ''; spiel.mitarbeiter = [SM]; maErgaenzen(SM); R.finMit = /Ausblick Meike/.test(apFinanzHTML());
    G().forEach(g => { g.zustand = 100; }); spiel.mitarbeiter = [];
    try { R.nacht = false; naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = e.message; }
    return R; });
  ok('Weidezaun vorhanden', R.zaunDa); ok('Verletzungsfaktor 1 / 1,3 / 1,1', R.faktor, JSON.stringify(R.faktorW)); ok('Rundgang sperrt die Weide', R.gesperrt); ok('Pferd zurück in die Box', R.heim); ok('Sperrtext', R.text); ok('Brief erwähnt die Sperre', R.brief);
  ok('Reparatur setzt Zaun gut', R.zustand); ok('Nach Reparatur freigegeben', R.frei); ok('Freigabe-Brief', R.freiBrief); ok('Ohne Pferdewirt keine Sperre', R.ohneSperre);
  ok('Mängelkarte mit Ampel, 🛡️, Knöpfen', R.karte); ok('Keine Zustandszahl', R.karteKeinZahl); ok('Karte leer, wenn alles gut', R.karteLeer); ok('Finanzen: ohne Meister kein Ausblick', R.finOhne); ok('Finanzen: Meister-Ausblick', R.finMit);
  /* echte Klicks: Hofplan 🔧 und Mängelkarte */
  await pg.evaluate(() => { const G = gebaeude().filter(g => !ohnePflege(g.typ) && !g.bau); G.forEach(g => { g.zustand = 100; delete g.rep; }); const st = G.find(g => g.typ === 'stall'); if (st) st.zustand = 35; window.__st = st && st.gid; speichern(); try { planAutoSetzen(); } catch (e) { } });
  const r2 = await pg.evaluate(() => { try { hofBereich = 'bauen'; zeigeHof('hof'); } catch (e) { return String(e); } return 'ok'; }); await pg.waitForTimeout(500);
  const karte = await pg.$('[data-aprep]'); ok('Mängelkarte im Bauen-Reiter sichtbar', !!karte, r2);
  if (karte) { await karte.click(); await pg.waitForTimeout(400); const d = await pg.evaluate(() => document.getElementById('dlg').innerText); ok('Klick öffnet den Mangel mit Handwerker-Knopf', /Handwerker/.test(d) && /dringend|Dringend/.test(d), d.slice(0, 120)); await pg.evaluate(() => { document.getElementById('dlg').hidden = true; }); }
  const r3 = await pg.evaluate(() => { try { hofBereich = 'plan'; zeigeHof('hof'); } catch (e) { return String(e); } return 'ok'; }); await pg.waitForTimeout(700);
  const m = await pg.$('[data-pmangel]'); ok('🔧 im Hofplan am Stall', !!m, r3);
  if (m) { await m.dispatchEvent('click'); await pg.waitForTimeout(400); const d = await pg.evaluate(() => document.getElementById('dlg').innerText); ok('Klick auf 🔧 öffnet den Mangel', /Handwerker/.test(d), d.slice(0, 120)); }
  ok('Eine ganze Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
