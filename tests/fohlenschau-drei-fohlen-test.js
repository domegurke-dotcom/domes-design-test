// Drei eigene Spitzenfohlen in derselben Klasse (9.12.2026, Dome): gemeinsame Rangliste, nur ein Klassensieger, höchstens ein Champion; Silber-/Goldprämie im Brief und an der Plakette
// Start: node tests/fohlenschau-drei-fohlen-test.js [Bilderordner]   (MOTOR=1 prüft den Motor der App)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'), ordner = process.argv[2];
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(require('url').pathToFileURL(datei).href); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const R = await pg.evaluate(() => {
    const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : '')); document.getElementById('dlg').hidden = true;
    const zs = window.zeigeStall, zt = window.zeigeTag; window.zeigeStall = () => {}; window.zeigeTag = () => {}; window.zeigeAkte = () => {}; window.reaktionZeigen = () => {};
    spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 1e6;
    const neu = o => { const p = neuesPferd(o); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); werteErgaenzen(p); return p; };
    let platzOk = 0, champOk = 0, laeufe = 0, gold = 0, briefTxt = '';
    for (let lauf = 0; lauf < 12; lauf++) {
      // drei sehr gute Stutfohlen (aus 400 Kandidaten die besten)
      const kand = Array.from({ length: 400 }, () => neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.2 })).map(f => [f, fohlenNoten(f, null, true).gesamt]).sort((a, c) => c[1] - a[1]).slice(0, 3).map(x => x[0]);
      const T = { id: 'fs3' + lauf, tag: spiel.tag, art: 'fohlenschau', typ: 'zucht', name: 'Fohlenschau Testdorf', halle: false, nennung: [],
        pruef: [{ id: 'ps', disz: 'fohlenschau', fohlenschau: true, klasse: 'stut', stufe: -1, starter: 12, name: 'Stutfohlen', nenn: FS_NENNGELD, preis: 0 }, { id: 'ph', disz: 'fohlenschau', fohlenschau: true, klasse: 'hengst', stufe: -1, starter: 12, name: 'Hengstfohlen', nenn: FS_NENNGELD, preis: 0 }] };
      kand.forEach((f, i) => { const M = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Mutter' + i }); f.name = 'Fohlen ' + 'ABC'[i]; f.anteile = { hannoveraner: 100 }; const bx = spiel.boxen[i]; bx.pferd = M; bx.tot = false; bx.fohlen = f; M.turnier = { tid: T.id, tag: spiel.tag }; T.nennung.push({ pid: M.id, prid: 'ps' }); });
      spiel.turniere = [T]; turnierNacht(); laeufe++;
      const fs = kand.map(f => f.fohlenschau).filter(Boolean), pl = fs.map(x => x.platz).sort((a, c) => a - c);
      if (fs.length === 3 && new Set(pl).size === 3 && pl.every(x => x >= 1 && x <= 12)) platzOk++;
      if (fs.filter(x => x.champion).length <= 1) champOk++;
      gold += fs.filter(x => x.gesamt >= FS_GOLD).length;
      if (lauf === 0) { briefTxt = (spiel.post.find(x => /Fohlen A|Fohlen B|Fohlen C/.test(x.text)) || {}).text || ''; window._br = spiel.post.find(x => x.text === briefTxt); window._kand = kand; out.push('ℹ️ Lauf 1: ' + kand.map(f => `${f.name} Note ${f.fohlenschau.gesamt} Platz ${f.fohlenschau.platz}${f.fohlenschau.champion ? ' Champion' : ''}`).join(' · ')); }
    }
    ok('Drei eigene Fohlen: verschiedene Plätze (gemeinsame Rangliste)', platzOk === laeufe, `${platzOk}/${laeufe}`);
    ok('Höchstens ein Fohlenchampion je Schau', champOk === laeufe, `${champOk}/${laeufe}`);
    ok('Spitzenfohlen bekommen meist Gold', gold >= 24, `${gold} von ${laeufe * 3}`);
    ok('Brief nennt Gold- oder Silberprämie', /(Gold|Silber)prämie/.test(briefTxt), briefTxt.replace(/<[^>]+>/g, ' ').slice(0, 300));
    // Bild: Brief + Plaketten (Gold und Silber)
    const sil = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.3, name: 'Silberfohlen' }); sil.fohlenschau = { praemie: true, champion: false, gesamt: 7.6, schau: 'Fohlenschau Testdorf', tag: spiel.tag, noten: { typ: 7.5, koerper: 7.5, schritt: 7.5, trab: 8, eindruck: 7.5 } };
    const gol = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.3, name: 'Goldfohlen' }); gol.fohlenschau = { praemie: true, champion: false, gesamt: 8.2, schau: 'Fohlenschau Testdorf', tag: spiel.tag, noten: { typ: 8, koerper: 8, schritt: 8, trab: 8.5, eindruck: 8 } };
    const svg = plakettenSVG([gol, sil]);
    ok('Plaketten: gold und silber verschieden', /#d8b343/.test(plakettenSVG([gol])) && /#b9bec4/.test(plakettenSVG([sil])));
    window.zeigeStall = zs; window.zeigeTag = zt;
    dialog(`<h3>📨 ${esc(window._br ? window._br.betreff : 'Brief')}</h3><div class="text">${window._br ? briefMitLinks(window._br, window._br.text) : ''}</div><p>Plaketten (Gold, Silber): <svg width="160" height="80" viewBox="233 39 32 16">${svg}</svg></p>`, [['OK', () => {}]]);
    return out;
  });
  if (ordner) { await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(ordner, (process.env.MOTOR ? 'motor-' : '') + 'fohlenschau-drei-brief.png') }); }
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.slice(0, 3).join(' | ') : '✓ keine Seitenfehler');
  await b.close(); process.exit(R.some(l => l.startsWith('✗')) || errs.length ? 1 : 0);
})();
