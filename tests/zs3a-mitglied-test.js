// ZS3a (22.12.2026): Mitgliedschaft im Zuchtverband – Regeln je Rasse, Sperre, Aufschlag, Beitritt mit Klick, Fohlenpapiere, Jahresbeitrag, Kündigung, alter Spielstand
// Start: NODE_PATH=... node tests/zs3a-mitglied-test.js   (MOTOR=1 für den Motor, BILD=<Ordner> für Bilder)
const { chromium } = require('playwright'); const path = require('path');
const BILD = process.env.BILD;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__altesBuch = true; });
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(900);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x))); };
  const T0 = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e5; turnierKalender();
    window.stell = (i, r, g, alter) => { const p = neuesPferd({ rasse: r, geschlecht: g, alter, name: r + '-' + g }); p.pflege = erzeugePflege(p); try { ahnenFuellen(p); } catch (x) { } delete p.hb; delete p.zb; p.zbBestand = false; p.papiere = true; p.impf = p.impf || {}; spiel.boxen[i].pferd = p; spiel.boxen[i].tot = false; return p; };
    window.auf = (i) => { document.getElementById('dlg').hidden = true; aktBox = i; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte(); };
    return { mitglied: JSON.stringify(spiel.mitglied), ohne: RASSEN.map(r => r.id).filter(r => VERBAND[r] && !mgKey(r)), doppelt: RASSEN.map(r => r.id).filter(r => Object.keys(MITGLIED).filter(k => MITGLIED[k].r.includes(r)).length > 1), fremde: Object.values(MITGLIED).flatMap(m => m.r).filter(r => !VERBAND[r]) }; });
  ok('neues Spiel startet ohne Mitgliedschaft', T0.mitglied === '{}', T0.mitglied);
  ok('jede Rasse mit Verband hat genau eine Mitgliedschafts-Regel', !T0.ohne.length && !T0.doppelt.length && !T0.fremde.length, T0);
  const R = await pg.evaluate(() => { const o = {}; ['hannoveraner', 'kwpn', 'vollblut', 'isi', 'connemara', 'haflinger'].forEach((r, i) => { const p = stell(0, r, 'Stute', 6); o[r] = { regel: mgRegel(p), sp: mgSperre(p), hof: zbKosten('hof', p), sperre: zbSperre(p, null, { zb: 'hof' }) }; }); return o; });
  ok('Hannoveraner: nur für Mitglieder', R.hannoveraner.regel === 'pflicht' && /nur für Mitglieder/.test(R.hannoveraner.sperre), R.hannoveraner);
  ok('KWPN: geht ohne, kostet 1,5-fach', R.kwpn.regel === 'aufschlag' && !/Mitglied/.test(R.kwpn.sperre) && R.kwpn.hof === 390, R.kwpn);
  ok('Vollblut und Islandpferd: frei, normaler Preis', R.vollblut.regel === 'frei' && R.isi.regel === 'frei' && R.isi.hof === 260, [R.vollblut, R.isi]);
  ok('Connemara Aufschlag, Haflinger Pflicht (gleicher Verband)', R.connemara.regel === 'aufschlag' && R.haflinger.regel === 'pflicht', R);
  /* echter Weg: Merkmale → Zuchtverband → Mitglied werden */
  await pg.evaluate(() => { stell(0, 'hannoveraner', 'Stute', 6); auf(0); }); await pg.waitForTimeout(200);
  await pg.click('[data-zuchtverband]'); await pg.waitForTimeout(250);
  const vor = await pg.evaluate(() => ({ t: document.getElementById('dlg').innerText, g: spiel.geld, k: !!document.getElementById('mgWerden'), hof: !!document.getElementById('zbHofBuchen') }));
  ok('Fenster: Karte „Nur für Mitglieder“ mit Knopf und Preis 180 €', vor.k && /Nur für Mitglieder/.test(vor.t) && /180/.test(vor.t), vor.t.slice(0, 400));
  ok('Hofbesuch vorher gesperrt', !vor.hof);
  if (BILD) await pg.screenshot({ path: path.join(BILD, 'zs3a-1-vorher.png') });
  await pg.click('#dlg [data-begriff="mitglied"]'); await pg.waitForTimeout(100);
  ok('Info-Knopf erklärt die Mitgliedschaft', await pg.evaluate(() => /Verein von Züchtern/.test(document.getElementById('dlg').innerText)));
  await pg.click('#mgWerden'); await pg.waitForTimeout(300);
  const nach = await pg.evaluate(() => ({ t: document.getElementById('dlg').innerText, g: spiel.geld, hof: !!document.getElementById('zbHofBuchen'), sp: zbSperre(spiel.boxen[0].pferd, null, { zb: 'hof' }), post: spiel.post[0].betreff }));
  ok('nach dem Beitritt: 180 € abgebucht, Mitglied, keine Mitglieder-Sperre', vor.g - nach.g === 180 && /Mitglied seit/.test(nach.t) && !/Mitglied/.test(nach.sp), [vor.g - nach.g, nach.sp]);
  ok('Willkommensbrief', /Willkommen/.test(nach.post), nach.post);
  if (BILD) await pg.screenshot({ path: path.join(BILD, 'zs3a-2-nachher.png') });
  await pg.setViewportSize({ width: 390, height: 844 }); await pg.waitForTimeout(200); if (BILD) await pg.screenshot({ path: path.join(BILD, 'zs3a-3-hoch.png') }); await pg.setViewportSize({ width: 1366, height: 768 });
  /* Fohlenpapiere */
  const F = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const M = stell(1, 'holsteiner', 'Stute', 8), V = stell(2, 'holsteiner', 'Hengst', 8); M.zb = { i: 0, gesamt: 8, tag: 1 }; V.hb = { s: 'end' };
    M.traechtig = { vater: V, geburt: jzJetzt(), sicher: true }; geburt(spiel.boxen[1], V); const f = spiel.boxen[1].fohlen; const a = { pap: f && f.papiere, fehlt: f && f.mgFehlt, nie: f && f.papiereNie, brief: spiel.post.some(x => /Papiere für/.test(x.betreff)) };
    const r = mgWerden(M); return { a, r: r.text, b: { pap: f.papiere, fehlt: f.mgFehlt, meld: !!f.meld } }; }).catch(e => ({ fehler: e.message }));
  ok('Fohlen ohne Mitgliedschaft: keine Papiere, Brief mit Hinweis', F.a && F.a.pap === false && F.a.fehlt === 'holst' && !F.a.nie && F.a.brief, F);
  ok('nach dem Beitritt bekommt das Fohlen seine Papiere', F.b && F.b.pap === true && !F.b.fehlt && F.b.meld, F);
  /* Kündigen (Klick) und Jahreswechsel */
  await pg.evaluate(() => auf(0)); await pg.waitForTimeout(200); await pg.click('[data-zuchtverband]'); await pg.waitForTimeout(200); await pg.click('#mgEnde'); await pg.waitForTimeout(150); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(200);
  const J = await pg.evaluate(() => { const v = Object.assign({}, spiel.mitglied), txt = document.getElementById('dlg').innerText; const alt = spiel.tag; const g0 = spiel.geld; spiel.tag = alt + 4 * tpj(); const d = datum(); mgJahr(); const g1 = spiel.geld; mgJahr(); const g2 = spiel.geld; spiel.tag = alt; return { ende: v.hann && v.hann.ende, gek: /gekündigt/.test(txt), s: d.s, ab: g0 - g1, doppelt: g1 - g2, M: Object.keys(spiel.mitglied) }; });
  ok('Kündigung vorgemerkt', J.ende === true && J.gek, J);
  ok('Frühling: gekündigte Mitgliedschaft endet, andere zahlt 130 € genau einmal', J.ab === 130 && J.doppelt === 0 && J.M.join() === 'holst', J);
  /* alter Spielstand */
  const A = await pg.evaluate(() => { spiel.mitglied = { alt: true }; const g = spiel.geld; const M = mgStand(); return { k: Object.keys(M).sort(), g: g - spiel.geld }; });
  ok('alter Spielstand: Bestand gilt kostenlos als Mitglied', A.k.join() === 'hann,holst' && A.g === 0, A);
  ok('keine Seitenfehler', !errs.length, errs); console.log(rot ? 'FEHLER ' + rot : 'ALLES GRÜN'); await b.close(); process.exit(rot ? 1 : 0);
})();
