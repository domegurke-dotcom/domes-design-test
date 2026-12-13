// Messung (11.12.2026, Etappenliste „HLP-Bestehensquoten prüfen“): Anteil gekörter Junghengste, die die Hengstleistungsprüfung bestehen – je Rasse; Vergleich mit echten Quoten (Noriker ~96 %, Ponys ~100 %, Lipizzaner Lipica 1 von 4)
// Start: NODE_PATH=... node tests/hlp-quote-messung.js [anzahl]   (MOTOR=1 für den Motor der App)
const { chromium } = require('playwright'); const path = require('path');
const N = +process.argv[2] || 300;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.addInitScript(([h, a]) => { window.__herk = h; window.__ausb = a; }, [process.env.HERK || "gestuet", process.env.AUSB != null ? +process.env.AUSB : 20]); await pg.goto('file://' + datei); await pg.waitForTimeout(900);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const R = await pg.evaluate((N) => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e9; spiel.admin = true;
    window.brief = () => {}; window.zeigeTag = () => {}; window.speichern = () => {};
    const out = []; const HERK = (window.__herk || ""); if (window.__ausb != null) { const alt = diszAusb; window.diszAusb = (p, D) => window.__ausb; }
    Object.keys(HENGST).filter(r => HENGST[r].lp).forEach(r => { let k = 0, g = 0, e = 0;
      for (let i = 0; i < N; i++) { const p = neuesPferd({ rasse: r, geschlecht: 'Hengst', alter: 3, name: 'H' + i }); p.pflege = erzeugePflege(p); try { ahnenFuellen(p); } catch (x) {} p.werte = p.werte || erzeugeWerte(p); werteErgaenzen(p); if (HERK) herkunftZucht(p, HERK); spiel.boxen[0].pferd = p;
        delete p.hb; p.zbBestand = false; k++;
        try { hengstKoerung(p, 'Test', Math.random); } catch (x) { out.push(r + ' Körung-Fehler ' + x.message); break; }
        if (!p.hb || p.hb.s !== 'vorl') continue; g++;
        try { hengstLeistung(p, 'Test', Math.random); } catch (x) { out.push(r + ' HLP-Fehler ' + x.message); break; }
        if (p.hb.s === 'end') e++; }
      out.push(`${r.padEnd(16)} gekört ${String(Math.round(g / k * 100)).padStart(3)} %  HLP bestanden ${g ? String(Math.round(e / g * 100)).padStart(3) : '  –'} % (${e}/${g})`); });
    spiel.boxen[0].pferd = null; return out.join('\n'); }, N);
  console.log(R); console.log('Seitenfehler:', errs.join(' ; ') || 'keine'); await b.close();
})();
