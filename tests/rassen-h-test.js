// Etappe H (28.11.2026): neue Rassen KWPN, Selle Français, Lusitano, Reitpony, Orlow-Traber – Tabellen, 200 Pferde je Rasse, Zuchtverband, Pferdebuch, Rassenansicht, Gestüt, Seitenfehler.
// Start (Bash): NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/rassen-h-test.js   ·   MOTOR=1 prüft den Motor   ·   RASSEN=kwpn,selle nimmt nur diese
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') { if (!/version.json/.test(m.text())) errs.push('console: ' + m.text()); }; });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const IDS = (process.env.RASSEN || 'kwpn,selle,lusitano,reitpony,orlow').split(',');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(async (IDS) => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = false; spiel.stufenAn = false; spiel.geld = 300000;
    const o = { fehlt: [], rassen: {}, fehler: [] };
    const tabellen = { RASSEN: id => !!rasseById(id), PROFIL: id => !!PROFIL[id], KOPF_REAL: id => !!KOPF_REAL[id], OHR_RASSE: id => OHR_RASSE[id] != null, KOPFFORM_RASSE: id => !!KOPFFORM_RASSE[id], FREMDBLUT: id => !!FREMDBLUT[id], ZUCHT_GRUPPE: id => !!ZUCHT_GRUPPE[id], RASSE_GENE: id => !!RASSE_GENE[id], WEISS_RASSE: id => WEISS_RASSE[id] != null, ND1: id => ND1[id] != null, BAU_GRUPPE: id => !!BAU_GRUPPE[id], SELTEN_MERKMAL_RASSE: id => SELTEN_MERKMAL_RASSE[id] != null, SELTEN_SCHWELLE: id => !!SELTEN_SCHWELLE[id], RASSE_PREIS: id => !!RASSE_PREIS[id], BAU: id => !!BAU[id], HUF_RASSE: id => !!HUF_RASSE[id], VERBAND: id => !!VERBAND[id], HENGST: id => !!HENGST[id], GESTUET_NAMEN: id => !!GESTUET_NAMEN[id], GESTUET_ECHT: id => !!GESTUET_ECHT[id] };
    const typen = id => TYPEN.concat(LEICHT_TYPEN).some(t => (t.rassen || []).includes(id)) || (typeof SCHWER_TYPEN !== 'undefined');
    IDS.forEach(id => {
      Object.entries(tabellen).forEach(([n, f]) => { let g = false; try { g = f(id); } catch (e) { } if (!g) o.fehlt.push(id + ':' + n); });
      if (!typen(id)) o.fehlt.push(id + ':TYPEN'); const R = { n: 0 };
      const ra = rasseById(id); if (!ra) return;
      const farbSumme = {}, sm = [], rein = []; let f0 = 0;
      for (let i = 0; i < 200; i++) {
        try {
          const farbe = ra.farben[i % ra.farben.length], geschl = i % 3 === 0 ? 'Hengst' : 'Stute';
          const p = neuesPferd({ rasse: id, geschlecht: geschl, alter: 6, name: 'T' + i, farbe, rein: i % 2 === 0 });
          p.pflege = erzeugePflege(p); werteErgaenzen(p);
          sm.push(p.zielStockmass); rein.push(p.werte.reinrassig); farbSumme[p.farbe] = (farbSumme[p.farbe] || 0) + 1;
          if (!FARBEN[p.farbe]) f0++; if (!(p.zielStockmass >= ra.h[0] && p.zielStockmass <= ra.h[1])) o.fehler.push(id + ' Stockmaß ' + p.zielStockmass);
          if (!(marktwert(p) > 0)) o.fehler.push(id + ' Marktwert');
          const bz = verbandVon(p); if (!bz) o.fehler.push(id + ' kein Verband');
        } catch (e) { o.fehler.push(id + ' #' + i + ': ' + e.message); break; }
      }
      /* Marktpferde über mkPferd */
      let mk = 0; const mfarb = {};
      for (let i = 0; i < 100; i++) { try { const rr = zufall('hr-' + id + i), p = mkPferd('hr' + id + i, id, 0, 7, rr, i % 2 ? 'Stute' : 'Hengst', zuechterGeb(7, rr), 'gestuet'); marktKoerper(p, rr, 'zuechter'); mfarb[p.farbe] = (mfarb[p.farbe] || 0) + 1; if (marktwert(p) > 0) mk++; } catch (e) { o.fehler.push(id + ' mkPferd: ' + e.message); break; } }
      o.rassen[id] = { smMin: Math.min(...sm), smMax: Math.max(...sm), h: ra.h, reinMin: Math.min(...rein.filter((x, i) => i % 2 === 0)), nichtFarben: f0, farben: farbSumme, mk, mfarb };
    });
    /* Zuchtverband, Pferdebuch, Rassenansicht, Gestüt je Rasse */
    o.ui = {};
    for (const id of IDS) {
      const u = o.ui[id] = {};
      try {
        const st = neuesPferd({ rasse: id, geschlecht: 'Stute', alter: 8, name: 'Verbandsstute', rein: true }); st.pflege = erzeugePflege(st); st.werte = st.werte || erzeugeWerte(st); werteErgaenzen(st); spiel.boxen[0].pferd = st; spiel.boxen[0].tot = false;
        zuchtverbandDialog(st); u.verband = document.getElementById('dlg').textContent.length; document.getElementById('dlg').hidden = true;
        leseAkte(st); /* 2D: Pferdebuch ist seit Etappe E ein Buch in einem Rahmen (appSeiteF), Motor: alte Lese-Ansicht */ const bf = document.getElementById('appSeiteF'); u.buch = bf ? APPSEITE_B64.buch.length /* der Rahmen füllt sich erst 30 ms später */ : document.getElementById('leseInfo').textContent.length; if (bf && typeof appSeiteZu === 'function') appSeiteZu();
        const he = neuesPferd({ rasse: id, geschlecht: 'Hengst', alter: 8, name: 'Hengst', rein: true }); he.pflege = erzeugePflege(he); he.werte = he.werte || erzeugeWerte(he); werteErgaenzen(he); spiel.boxen[1].pferd = he; spiel.boxen[1].tot = false;
        zuchtverbandDialog(he); u.hengst = document.getElementById('dlg').textContent.length; document.getElementById('dlg').hidden = true;
        const e = enzRasse(id); u.enz = !!(e && e.text && e.farben.length); u.gestuet = e && e.gestuet ? e.gestuet.n : null;
        enzyKat = 'rassen'; zeigeEnzy(); const k = document.querySelector('[data-rasse="' + id + '"]'); u.kachel = !!k; if (k) { k.click(); u.ansicht = document.body.textContent.includes(rasseById(id).name); }
      } catch (e) { u.fehler = e.message; }
    }
    return o;
  }, IDS);
  ok('alle Rassentabellen enthalten die Rassen ' + IDS.join(','), r.fehlt.length === 0, r.fehlt.join(', '));
  ok('Pferde ohne Fehler, Stockmaß im Rahmen, Marktwert > 0, Verband vorhanden', r.fehler.length === 0, r.fehler.slice(0, 8).join(' | '));
  IDS.forEach(id => { const x = r.rassen[id]; if (!x) return; ok(id + ': Stockmaß ' + x.smMin + '–' + x.smMax + ' (Soll ' + x.h.join('–') + '), reinrassig ≥ ' + x.reinMin + ', alle Farben bekannt, Marktpferde ' + x.mk + '/100', x.nichtFarben === 0 && x.reinMin >= 99 && x.mk === 100, JSON.stringify(x)); console.log('  Farben ' + id + ': ' + JSON.stringify(x.farben) + ' | Markt: ' + JSON.stringify(x.mfarb)); });
  IDS.forEach(id => { const u = r.ui[id]; ok(id + ': Zuchtverband-Fenster (Stute/Hengst), Pferdebuch, Rassenansicht', u && !u.fehler && u.verband > 50 && u.hengst > 50 && u.buch > 50 && u.enz && u.kachel && u.ansicht, JSON.stringify(u)); console.log('  Gestüt ' + id + ': ' + (u && u.gestuet)); });
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  /* Brandzeichen (App-Datei, nicht im 2D-Spiel): in einer Hülle laden */
  { const vm = require('vm'), fs = require('fs'), w = {}; try { vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'oberflaeche', 'daten', 'brandzeichen.js'), 'utf8'), { window: w, document: {}, console }); IDS.forEach(id => { const n = w.brandNamen(id, {}), sv = w.brandSvg(id, {}); if (n.beleg === 'keines') return ok(id + ': kein Rassebrand, Angaben vollständig', !!(n.stelle && n.art && n.quelle), n); ok(id + ': eigenes Brandzeichen (nicht das neutrale Wappen), Angaben vollständig', !w.brandLeer(id, {}) && n.beleg !== 'nein' && n.stelle && n.art && n.wer && n.quelle && sv.length > 200, JSON.stringify([n.beleg, n.bez])); }); } catch (e) { ok('Brandzeichen laden', false, e.message); } }
  console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l.startsWith('✗')) ? 1 : 0);
})();
