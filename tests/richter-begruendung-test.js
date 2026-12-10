// Richter-Begründung (9.12.2026, Dome: Noten nachvollziehbar): Turnier-Nacht schreibt „Richter: …“ mit Notenwort, Stärke/Schwäche und Abzügen in den Brief
// Start: node tests/richter-begruendung-test.js   (MOTOR=1 prüft den Motor der App)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const R = await pg.evaluate(() => {
    const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : '')); document.getElementById('dlg').hidden = true;
    window.zeigeStall = () => {}; window.zeigeTag = () => {}; window.zeigeAkte = () => {}; window.reaktionZeigen = () => {};
    spiel.tippsAus = true; spiel.admin = false; spiel.geld = 1e6; spiel.stufenAn = false;
    const neu = o => { const p = neuesPferd(o); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); werteErgaenzen(p); return p; };
    const lauf = (disz, stufe, name, art = 'regional') => {
      const x = neu({ rasse: disz === 'toelt' ? 'isi' : 'hannoveraner', geschlecht: 'Stute', alter: 9, name }); x.erfolge = []; x.energie = 100;
      const bx = spiel.boxen[0]; bx.pferd = x; bx.tot = false;
      const t = { id: 't' + name, tag: spiel.tag, art, name: 'Testturnier', halle: false, nennung: [{ pid: x.id, prid: 'p1' }], pruef: [{ id: 'p1', disz, stufe, name: disz + ' ' + stufe, starter: 12 }] };
      spiel.turniere = (spiel.turniere || []).concat([t]); x.turnier = { tid: t.id, tag: spiel.tag }; turnierNacht();
      return { E: x.erfolge[0], brief: (spiel.post[0] || {}).text || '' };
    };
    const satz = /Richter: (gut|ziemlich gut|befriedigend|genügend|mangelhaft)/;
    for (const [d, s] of [['dressur', 1], ['springen', 1], ['springen', -1], ['reining', 2], ['pleasure', 2], ['trail', 2], ['toelt', 1], ['vielseitigkeit', 1]]) {
      const r = lauf(d, s, d + s); const txt = r.E && r.E.richter || '';
      ok(`${d} Kl. ${s}: Begründung im Erfolg und im Brief`, satz.test(txt) && r.brief.includes('Richter:'), txt);
    }
    const g = lauf('galopprennen', 1, 'renn', 'renntag'); ok('Galopprennen: keine Richter-Begründung (Zeit)', g.E && !g.E.richter, g.E && g.E.erg);
    // Springen mit Fehlern: Abzug genannt
    let mitF = 0, okF = 0; for (let i = 0; i < 25; i++) { const r = lauf('springen', 2, 'sp' + i); if (/[1-9]\d* Fehler/.test(r.E.erg)) { mitF++; if (/Fehlerpunkte am Sprung/.test(r.E.richter)) okF++; } }
    ok('Springen: Fehler stehen in der Begründung', mitF === okF, `${okF}/${mitF}`);
    return out;
  });
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.slice(0, 3).join(' | ') : '✓ keine Seitenfehler');
  await b.close(); process.exit(R.some(l => l.startsWith('✗')) || errs.length ? 1 : 0);
})();
