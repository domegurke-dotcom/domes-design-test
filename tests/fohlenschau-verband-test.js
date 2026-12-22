// Fohlenschau je Zuchtverband + Fahrtkosten (Etappe F3, 9.12.2026, Dome „je Verband“, „anpassen“)
// Start: node tests/fohlenschau-verband-test.js [Bilderordner]   (MOTOR=1 prüft den Motor der App)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const bilder = process.argv[2]; if (bilder) fs.mkdirSync(bilder, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(require('url').pathToFileURL(datei).href); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const out = [];
  const R1 = await pg.evaluate(() => {
    const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : '')); document.getElementById('dlg').hidden = true;
    spiel.tippsAus = true; spiel.stufenAn = false; spiel.mitglied = Object.fromEntries(Object.keys(MITGLIED).map(k => [k, { seit: 1, j: 99999 }]));   /* ZS3a: überall Mitglied */  spiel.geld = 1e6;
    const neu = o => { const p = neuesPferd(o); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); werteErgaenzen(p); return p; };
    const setz = (i, rasse, mitFohlen) => { const M = neu({ rasse, geschlecht: 'Stute', alter: 9, name: 'Mutter-' + rasse }); const B = spiel.boxen[i]; B.pferd = M; B.tot = false;
      if (mitFohlen) { const F = neu({ rasse, geschlecht: 'Stute', alter: 0.2, name: 'Fohlen-' + rasse }); F.anteile = { [rasse]: 100 }; F.geb = datum().s > 0 ? { j: datum().j, s: datum().s - 1 } : { j: datum().j - 1, s: 3 }; /* 10.12.: fest eine Jahreszeit alt – sonst gilt es zufällig als abgesetzt oder zu jung (fohlenschauSperre) */ B.fohlen = F; } return M; };
    while (spiel.boxen.length < 6) spiel.boxen.push({ ...spiel.boxen[0], pferd: null, fohlen: null });
    setz(0, 'hannoveraner', true); setz(1, 'westfale', true); setz(2, 'vollblut', true); setz(3, 'isi', true); setz(4, 'oldenburger', false).traechtig = { vater: neuesPferd({ rasse: 'oldenburger', geschlecht: 'Hengst', alter: 8, name: 'Vater' }), tag: spiel.tag, geburt: jzJetzt() + 3 };
    window.__M = spiel.boxen.slice(0, 5).map(b => b.pferd);
    spiel.turniere = []; turniereErzeugen(spiel.tag + 1, { ...datum(), s: 1 }, 'fsv');
    const FS = spiel.turniere.filter(t => t.art === 'fohlenschau'), V = k => FS.filter(t => t.fsv === k);
    ok('Hannoveraner-Schauen mit echten Orten', V('hann').length >= 2 && V('hann').every(t => FS_VERBAND.hann.o.some(o => t.name.includes(o[0])) && t.pos), V('hann').map(t => t.name).join(' | '));
    ok('Oldenburger-Schau wegen tragender Stute', V('old').length >= 1, V('old').map(t => t.name).join(' | '));
    ok('Westfalen-Schau ohne Prämie (nur Rangierung)', V('west').length >= 1 && fsStufe(9.5, 'west') === null);
    ok('IPZV-Materialbeurteilung', V('ipzv').length >= 1);
    ok('Keine Schau für Vollblut (nur Registrierung)', !FS.some(t => /Vollblut/.test(t.name)) && /keine Fohlenschau/.test(fsKeineText(spiel.boxen[2].fohlen)));
    ok('Keine Schau für Verbände ohne Pferde (Trakehner)', V('trak').length === 0);
    ok('Championat des Verbands am Ende der Jahreszeit', V('hann').some(t => t.pruef[0].championat), V('hann').filter(t => t.pruef[0].championat).map(t => t.name).join(''));
    const reg = FS.find(t => !t.fsv && !t.pruef[0].championat), P = reg.pruef.find(x => x.klasse === 'stut');
    ok('Hannoveraner-Fohlen nicht in der regionalen Schau', !passtGrundsaetzlich(spiel.boxen[0].pferd, P), fsPasst(spiel.boxen[0].fohlen, P));
    const hs = V('hann').filter(t => !t.pruef[0].championat).sort((x, y) => x.tag - y.tag).find(t => t.tag >= spiel.tag + 2) || V('hann').find(t => !t.pruef[0].championat),   /* 10.12.: Schau mit offenem Nennschluss (bis zum Vortag) – sonst fehlt der Knopf zufällig */ HP = hs.pruef.find(x => x.klasse === 'stut');
    ok('Hannoveraner-Fohlen in der Verbandsschau', passtGrundsaetzlich(spiel.boxen[0].pferd, HP));
    ok('Westfalen-Fohlen nicht in der Hannoveraner-Schau', !passtGrundsaetzlich(spiel.boxen[1].pferd, HP), fsPasst(spiel.boxen[1].fohlen, HP));
    // Gewichtung: IPZV Gang 50 %
    const N = { typ: 6, koerper: 6, schritt: 9, trab: 9, eindruck: 6 };
    ok('IPZV-Gewichtung Typ 20 / Exterieur 30 / Gang 50 %', fsNotenV(N, 'ipzv').gesamt === 7.5 && fsNotenV({ typ: 9, koerper: 6, schritt: 6, trab: 6, eindruck: 6 }, 'ipzv').gesamt === 6.6, fsNotenV(N, 'ipzv').gesamt + ' gegen ' + fsNotenV(N, null).gesamt);
    // Fahrt
    spiel.hof.anhaenger = null; const fa1 = fsFahrt(hs); spiel.hof.anhaenger = { tag: 0 }; const fa2 = fsFahrt(hs); spiel.hof.anhaenger = null;
    ok('Fahrtkosten nach Entfernung', fa1 && fa2 && fa1.km > 0 && fa1.kosten > fa2.kosten && fa2.kosten === Math.round(2 * fa2.km * 0.45), fa1 && `${fa1.km} km: Taxi ${fa1.kosten} €, eigener Anhänger ${fa2.kosten} €`);
    window.__hs = hs.id; return out;
  });
  out.push(...R1);
  // echte Klicks: Zuchtverband-Fenster der Hannoveraner-Mutter öffnen und nennen
  await pg.evaluate(() => zuchtverbandDialog(window.__M[0], () => {})); await pg.waitForTimeout(300);
  const txt = await pg.textContent('#dlg'); out.push((/🚚 \d+ km/.test(txt) ? '✓ ' : '✗ ') + 'Fenster zeigt Fahrt und Kosten');
  if (bilder) await pg.screenshot({ path: path.join(bilder, 'verband-nennen.png') });
  const knopf = await pg.$(`[data-fsnenn^="${await pg.evaluate(() => window.__hs)}:"]`);
  if (knopf) { await knopf.click(); await pg.waitForTimeout(300); const k2 = await pg.$('#dlgKnoepfe button'); if (k2 && await pg.evaluate(() => !document.getElementById('dlg').hidden && /Nenn|nennen/i.test(document.getElementById('dlg').textContent) && !document.querySelector('[data-fsnenn]'))) await k2.click(); }
  out.push(((await pg.evaluate(() => spiel.turniere.find(t => t.id === window.__hs).nennung.length)) ? '✓ ' : '✗ ') + 'Genannt per Klick');
  await pg.evaluate(() => zuchtverbandDialog(window.__M[2], () => {})); await pg.waitForTimeout(300);
  const txt2 = await pg.textContent('#dlg'); out.push((/keine Fohlenschau/.test(txt2) ? '✓ ' : '✗ ') + 'Vollblut-Mutter: Hinweis „keine Fohlenschau“');
  if (bilder) await pg.screenshot({ path: path.join(bilder, 'verband-vollblut.png') });
  // Nächte bis zum Ergebnis
  const R2 = await pg.evaluate(() => { const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : '')); document.getElementById('dlg').hidden = true;
    window.zeigeStall = () => {}; window.zeigeTag = () => {}; window.zeigeAkte = () => {}; window.reaktionZeigen = () => {};
    const t = spiel.turniere.find(x => x.id === window.__hs), f = spiel.boxen[0].fohlen; const g0 = spiel.geld;
    for (let i = 0; i < 30 && !f.fohlenschau; i++) { spiel.boxen.forEach(b => { [b.pferd, b.fohlen].forEach(q => { if (q && q.pflege) { q.pflege.gesundheit = 100; q.pflege.impf = spiel.tag; q.befunde = []; } }); b.krippeVoll = true; b.mistig = false; b.wasserTag = spiel.tag; }); /* 14.12.2026: ohne Futter im Testhof sinkt die Gesundheit unter 50 % und die Stute startet nicht */ try { naechsteNacht(); } catch (e) { out.push('✗ Nacht: ' + e.message); break; } document.getElementById('dlg').hidden = true; }
    ok('Fohlen gerichtet', !!f.fohlenschau, f.fohlenschau && (f.fohlenschau.gesamt + ' ' + (f.fohlenschau.stufe || 'keine Prämie')));
    const s = JSON.stringify(spiel); ok('Fahrt gebucht', /Fahrt zur Fohlenschau/.test(s));
    const br = (spiel.post || spiel.briefe || []).map(x => x.text || x.t || '').find(x => /🚚/.test(x) && /Fohlen-hannoveraner/.test(x)); ok('Brief nennt Fahrt', !!br);
    return out; });
  out.push(...R2);
  out.push((errs.length ? '✗ ' : '✓ ') + 'keine Seitenfehler' + (errs.length ? ' – ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x.startsWith('✗')) ? 1 : 0);
})();
