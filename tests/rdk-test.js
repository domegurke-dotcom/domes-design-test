// Rheinisch-Deutsches Kaltblut (Etappe C, 7.12.2026): Rasse vorhanden, Fohlen und Erwachsener zeichnen ohne Fehler, Farbverteilung (Roan/Braun/Fuchs), PSSM1-Trägeranteil,
// Lymphödem- und Hufknorpel-Veranlagung, Verband/Körung, Brandzeichen. Kleiner Test (ca. 20–40 s), auch MOTOR=1.
// Start (PowerShell): $base='C:\Users\dome_\werkzeug-node'; $env:Path = "$base\node;" + $env:Path; $env:NODE_PATH = "$base\pw\node_modules"; node tests/rdk-test.js   ·   BILDER=<Scratchpad-Ordner> speichert Bilder
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = false; spiel.stufenAn = false; spiel.geld = 300000;
    const o = { zeichen: [] };
    o.rasse = !!rasseById('rdk'); const ra = rasseById('rdk'); o.name = ra.name; o.h = ra.h;
    ['fohlen', 'jaehrling', 'jungpferd', null].forEach(st => ['brauner', 'fuchs', 'rappe', 'bayroan', 'blueroan', 'rotschimmel', 'schimmel', 'hellfuchs'].forEach(f => { try { const z = zeichnePferd('rdk', f, st ? { alterStufe: st } : {}); o.zeichen.push(!!(z && z.svg && z.svg.length > 500)); } catch (e) { o.zeichen.push(String(e)); } }));
    /* 400 reinrassige Pferde: Farbverteilung, PSSM1, Lymphödem, Hufknorpel */
    const N = 400, farben = {}, erb = { pssm: 0, pssm2: 0 }; let roan = 0, vlLymph = 0, vlHuf = 0, vlPf = 0, tobi = 0;
    for (let i = 0; i < N; i++) {
      const p = neuesPferd({ rasse: 'rdk', geschlecht: i % 2 ? 'Stute' : 'Hengst', alter: 7, name: 'R' + i, rein: true }); p.pflege = erzeugePflege(p); werteErgaenzen(p);
      { const rr = zufall('rdkf-' + i); const g = genNorm(Object.fromEntries(GENE.filter(([k]) => !EIGENER_STROM.includes(k)).map(([k]) => [k, [allel('rdk', k, rr), allel('rdk', k, rr)]]))); const fb = farbeAus(g, p.ex); p.farbe = fb; } /* Farbe aus den Rassegenen gezogen (neuesPferd nimmt sonst die erste Farbe der Liste) */
      farben[p.farbe] = (farben[p.farbe] || 0) + 1; if (/roan|rotschimmel/.test(p.farbe)) roan++; if (/^to_|tobiano|overo|tovero|splash/.test(p.farbe)) tobi++;
      const e = erbVon(p); if (e.pssm >= 1) erb.pssm++; if (e.pssm >= 2) erb.pssm2++;
      const v = veranlagungVon(p); if (v.lymph >= 0.5) vlLymph++; if (v.hufknorpel >= 0.5) vlHuf++; if (v.pfeifen >= 0.5) vlPf++;
    }
    o.farben = farben; o.roanAnteil = roan / N; o.tobi = tobi; o.pssmTraeger = erb.pssm / N; o.pssmHom = erb.pssm2 / N; o.lymph = vlLymph / N; o.huf = vlHuf / N; o.pf = vlPf / N;
    o.ver = verbandVon && 1; const st = neuesPferd({ rasse: 'rdk', geschlecht: 'Stute', alter: 8, name: 'Stute', rein: true }); st.pflege = erzeugePflege(st); werteErgaenzen(st);
    o.verband = VERBAND.rdk.stufen.map(x => x.n).join('/'); o.verbandName = VERBAND.rdk.v;
    o.koer = HENGST.rdk && [HENGST.rdk.sys, HENGST.rdk.ab, HENGST.rdk.note, HENGST.rdk.min, HENGST.rdk.cmMin, HENGST.rdk.lp.note]; o.gentest = HENGST.rdk.gentest;
    o.ht = HT_PONY.includes('rdk'); o.leicht = LEICHTFUTTRIG.includes('rdk'); o.gestuet = GESTUETE.warendorfkb && GESTUETE.warendorfkb.r.join();
    o.pssmWahr = ERBKRANK.pssm.wahrRasse && ERBKRANK.pssm.wahrRasse.rdk;
    /* PSSM1-Befunde: 300 Träger durch 90 Jahreszeiten – wenige zeigen Zeichen */
    o.gene = RASSE_GENE.rdk; o.preis = RASSE_PREIS && 1; o.seltenSchwelle = SELTEN_SCHWELLE.rdk && SELTEN_SCHWELLE.rdk.length;
    /* Fohlen aus rdk × rdk bleibt rdk, Stockmaß im Rahmen */
    while (spiel.boxen.length < 2) spiel.boxen.push({ pferd: null });
    const M = neuesPferd({ rasse: 'rdk', geschlecht: 'Stute', alter: 7, name: 'M' }), V = neuesPferd({ rasse: 'rdk', geschlecht: 'Hengst', alter: 8, name: 'V' });
    M.anteile = { rdk: 100 }; V.anteile = { rdk: 100 }; M.pflege = erzeugePflege(M); V.pflege = erzeugePflege(V); M.werte = M.werte || erzeugeWerte(M); V.werte = V.werte || erzeugeWerte(V);
    const box = { pferd: M }; M.traechtig = { vater: V }; let f; try { f = geburt(box, V, true); o.fohlen = [f.rasse, f.zielStockmass]; } catch (e) { o.fohlenFehler = String(e); }
    return o;
  });
  const dir = process.env.BILDER;
  if (dir) { for (const [st, f] of [['fohlen', 'brauner'], [null, 'brauner'], [null, 'fuchs'], [null, 'bayroan']]) { await pg.evaluate(([st, f]) => { let d = document.getElementById('rdkBild'); if (!d) { d = document.createElement('div'); d.id = 'rdkBild'; d.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:600px;background:#eef;z-index:99999;padding:20px'; document.body.appendChild(d); } d.innerHTML = '<div style="width:850px;height:550px">' + zeichnePferd('rdk', f, st ? { alterStufe: st } : {}).svg + '</div>'; d.querySelector('svg').setAttribute('width', '850'); d.querySelector('svg').setAttribute('height', '550'); }, [st, f]); await pg.waitForTimeout(200); await pg.screenshot({ path: path.join(dir, 'rdk-' + (st || 'erw') + '-' + f + '.png'), clip: { x: 0, y: 0, width: 900, height: 600 } }); } }
  ok('Rasse rdk vorhanden (Rheinisch-Deutsches Kaltblut, 158–174 cm)', r.rasse && r.name === 'Rheinisch-Deutsches Kaltblut' && r.h[0] === 158 && r.h[1] === 174, r.name + ' ' + r.h);
  ok('Fohlen, Jährling, Jungpferd und Erwachsener in allen Farben zeichnen ohne Fehler', r.zeichen.every(x => x === true), r.zeichen.filter(x => x !== true).slice(0, 3).join('|'));
  ok('Farben: Roan 12–26 % (Soll 18 %), keine Schecken', r.roanAnteil > 0.12 && r.roanAnteil < 0.26 && r.tobi === 0, 'Roan ' + Math.round(r.roanAnteil * 100) + ' %, Schecken ' + r.tobi + ' ' + JSON.stringify(r.farben));
  ok('PSSM1-Träger zwischen 45 und 70 % (belegt 53–68 %)', r.pssmTraeger > 0.45 && r.pssmTraeger < 0.7, 'Träger ' + Math.round(r.pssmTraeger * 100) + ' %, reinerbig ' + Math.round(r.pssmHom * 100) + ' %');
  ok('Lymphödem-Veranlagung hoch (≥ 60 % der Pferde), Hufknorpel-Veranlagung vorhanden', r.lymph >= 0.6 && r.huf > 0.1, 'Lymph ' + Math.round(r.lymph * 100) + ' %, Hufknorpel ' + Math.round(r.huf * 100) + ' %, Kehlkopf ' + Math.round(r.pf * 100) + ' %');
  ok('Verband: Stutbuch I/II/Anhang; Körung Note 7,0 ab 2 J., Stockmaß 158, LP 6,5; PSSM-Gentest Pflicht', r.verband === 'Stutbuch I/Stutbuch II/Anhang' && r.koer && r.koer[0] === 'koer' && r.koer[1] === 8 && r.koer[2] === 7 && r.koer[4] === 158 && r.koer[5] === 6.5 && r.gentest.pflicht[0] === 'pssm', JSON.stringify(r.koer) + JSON.stringify(r.gentest));
  ok('Hengst-Titel (Pony/Kaltblut-Liste), leichtfuttrig, Gestüt Warendorf-Kaltblut, Seltenheits-Schwelle', r.ht && r.leicht && r.gestuet === 'rdk' && r.seltenSchwelle === 6, '');
  ok('Fohlen rdk × rdk bleibt rdk, Stockmaß im Rahmen', !r.fohlenFehler && r.fohlen && r.fohlen[0] === 'rdk' && r.fohlen[1] >= 158 && r.fohlen[1] <= 174, JSON.stringify(r.fohlen) + (r.fohlenFehler || ''));
  { const vm = require('vm'), w = {}; vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'oberflaeche', 'daten', 'brandzeichen.js'), 'utf8'), { window: w, document: {}, console });
    const sv = w.brandSvg('rdk', {}); ok('Brandzeichen rdk (R mit Krone) eingetragen, nicht das neutrale Wappen, beleg teilweise', w.BRAND.rdk && w.BRAND.rdk.beleg === 'teilweise' && !w.brandLeer('rdk') && sv.includes('<svg'), String(w.BRAND.rdk && w.BRAND.rdk.beleg)); }
  ok('keine Seiten-/Konsolenfehler', errs.filter(e => !/version.json/.test(e)).length === 0, errs.filter(e => !/version.json/.test(e)).slice(0, 5).join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l.startsWith('✗')) ? 1 : 0);
})();
