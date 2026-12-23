// Strenge Körung (Trakehner, Deutsches Sportpferd) und Pflicht-Gentest der Friesen – 23.12.2026. node tests/koerquote-gentest-test.js · auch MOTOR=1
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const BILD = process.argv[2]; if (BILD) fs.mkdirSync(BILD, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = false; spiel.stufenAn = false; spiel.mitglied = Object.fromEntries(Object.keys(MITGLIED).map(k => [k, { seit: 1, j: 99999 }]));   /* ZS3a: überall Mitglied */  spiel.geld = 300000;
    window.mk = (rasse, g, n, alter, cm) => { let p = neuesPferd({ rasse, geschlecht: g, alter, name: n }); for (let i = 0; rasse === 'friese' && i < 60 && friesAbzNicht(p); i++) p = neuesPferd({ rasse, geschlecht: g, alter, name: n });   /* nicht zufällig ein großes Abzeichen */ p.anteile = { [rasse]: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; if (cm) { p.stockmass = cm; p.zielStockmass = cm; } return p; };
    window.setzeAbz = a => { window.__abz0 = window.__abz0 || window.friesAbzNicht; window.friesAbzNicht = a ? () => a : window.__abz0; }; setzeAbz("");
    window.pferdeSetzen = (p, i) => { spiel.boxen[i] = spiel.boxen[i] || {}; spiel.boxen[i].pferd = p; }; });
  const g = await pg.evaluate(() => { const o = {};
    const p = mk('friese', 'Stute', 'Fenna', 8, 160); p.tests = {}; pferdeSetzen(p, 1); zbEintragen(p, 'schau', 'Test', zufall('g1')); p.zb.gesamt = 7.6; delete p.zb.ster; p.tests = {}; const g0 = spiel.geld, n0 = spiel.briefe ? spiel.briefe.length : 0;
    kfpsStute(p, 'eintrag'); o.ster = !!p.zb.ster; o.test = testGemacht(p, 'krank'); o.kosten = g0 - spiel.geld; const g1 = spiel.geld; o.zweimal = kfpsGenPflicht(p, 'x') === false && spiel.geld === g1;
    const h = mk('hannoveraner', 'Stute', 'H', 8, 165); h.tests = {}; o.andere = kfpsGenPflicht(h, 'x') === false && !testGemacht(h, 'krank');
    const e = mk('friese', 'Stute', 'E', 8, 160); e.tests = {}; e.einsteller = { name: 'X' }; o.fremd = kfpsGenPflicht(e, 'x') === false;
    const brf = JSON.stringify(spiel.briefe || spiel.post || []); o.brief = /Pflicht-Gentest/.test(brf);
    const q = { trakehner: 0, sportpferd: 0, hannoveraner: 0 }, N = 120; for (const id in q) for (let i = 0; i < N; i++) { const p = neuesPferd({ rasse: id, geschlecht: 'Hengst', alter: 4, name: 'k' + i }); p.werte = p.werte || erzeugeWerte(p); const a = zbNoten(p, zufall('a' + i)), b = koerStreng(p, a, zufall('b' + i)); if (b.gesamt > a.gesamt) o.hoch = 1; q[id] += a.gesamt - b.gesamt; }
    o.t = q.trakehner / N; o.s = q.sportpferd / N; o.h = q.hannoveraner; return o; });
  ok('Ster-Stute: Pflicht-Gentest gemacht, 143 €', g.ster && g.test && g.kosten === 143, JSON.stringify(g));
  ok('nur einmal', g.zweimal); ok('andere Rasse nicht', g.andere); ok('Pensionspferd nicht', g.fremd); ok('Brief kommt', g.brief);
  ok('Körung Trakehner strenger (≈ 0,25)', g.t > .15 && g.t < .35, g.t); ok('Körung Sportpferd strenger (≈ 0,5)', g.s > .38 && g.s < .62, g.s); ok('Hannoveraner unverändert, nie höher', g.h === 0 && !g.hoch);
  if (BILD) await pg.screenshot({ path: path.join(BILD, (process.env.MOTOR ? 'motor' : '2d') + '-friese-hengst-zuchtverband.png') });
  ok('keine Skriptfehler', errs.length === 0, errs.join(' | ').slice(0, 300));
  console.log(out.join('\n')); console.log(out.every(x => x.startsWith('✓')) ? 'alles ok' : 'FEHLER'); await b.close(); process.exit(out.every(x => x.startsWith('✓')) ? 0 : 1);
})();
