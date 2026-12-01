// 2.12.2026 (Dome: „die ganzen Seiten, auch unten“): Aufnahmen der Hofverwaltungs-Seiten über die GANZE Länge in PC (1366×768), Handy quer (844×390) und Handy hochkant (390×844 bzw. 360×740).
// Start: BILDER_ORDNER=<Scratchpad-Ordner> NODE_PATH=… node tests/seiten-ganz-bilder.js   (nie im Projektordner speichern)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ORDNER = process.env.BILDER_ORDNER; if (!ORDNER) { console.log('BILDER_ORDNER fehlt'); process.exit(1); }
const SEITEN = [
  ['hof-uebersicht', "hofBereich='uebersicht'; zeigeHof('hof')"], ['hof-hofplan', "hofBereich='plan'; zeigeHof('hof')"], ['hof-bauen', "hofBereich='bauen'; zeigeHof('hof')"], ['hof-pension', "hofBereich='pension'; zeigeHof('hof')"], ['hof-futter', "hofBereich='futter'; zeigeHof('hof')"],
  ['reiter', "zeigeHof('reiter')"], ['pferde', "zeigeHof('pferde')"], ['finanzen', "zeigeHof('finanzen')"], ['mitarbeiter', "zeigeHof('mitarbeiter')"], ['kalender', "zeigeHof('kalender')"], ['postfach', "postOrdner='eingang'; chatVon=null; offenerBrief=null; zeigeHof('post')"], ['einstellungen', "zeigeHof('einst')"],
  ['markt', "zeigeMarkt(null)"], ['hauptmenue', "zeigeHaupt()"], ['whiteboard', "stallAlt = false; wbSicht = 'uebersicht'; wbWahl = null; zeigeBoxen()"], ['whiteboard-boxen', "stallAlt = false; wbSicht = 'boxen'; wbWahl = null; zeigeBoxen()"]];
(async () => {
  const b = await chromium.launch(); const prot = [];
  for (const [w, h, name] of [[1366, 768, 'PC'], [844, 390, 'quer'], [360, 740, 'hochkant']]) {
    const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 1000 }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { localStorage.setItem('zuchtstall-boxfenster', '1'); });
    await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
    await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
    await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 60000; speicherSperre = true; planAutoSetzen && planAutoSetzen();
      for (const [i, n, r] of [[0, 'Rocco', 'hannoveraner'], [1, 'Anna', 'fjord'], [2, 'Luna', 'haflinger']]) { const p = neuesPferd({ rasse: r, geschlecht: i === 0 ? 'Wallach' : 'Stute', alter: 7 + i, name: n }); p.pflege = erzeugePflege(p); werteErgaenzen(p); spiel.boxen[i].pferd = p; spiel.boxen[i].tot = false; }
      brief('Tierarztpraxis', 'Rechnung Zahnkontrolle', 'Rechnung über <b>60 €</b>.'); brief('Landwirtschaftsamt', 'Status zurück', 'Der Status wurde bestätigt.'); });
    for (const [id, code] of SEITEN) {
      await pg.evaluate(() => { const d = document.getElementById('dlg'); if (d) d.hidden = true; try { zeigeSchirm(null); } catch (e) { } }); await pg.setViewportSize({ width: w, height: h });
      try { await pg.evaluate(code); } catch (e) { prot.push(name + ' ' + id + ': Fehler ' + e.message.slice(0, 80)); continue; }
      await pg.waitForTimeout(700);
      const hoehe = await pg.evaluate(() => { let m = 0; document.querySelectorAll('.schirm.offen, .schirm.offen *').forEach(e => { if (e.scrollHeight > m && e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) m = Math.max(m, e.scrollHeight); }); return Math.max(m, document.documentElement.scrollHeight); });
      const H = Math.max(h, Math.min(hoehe + 120, 4200)); await pg.setViewportSize({ width: w, height: H }); await pg.waitForTimeout(500);
      const datei = path.join(ORDNER, `${name}-${id}.png`); fs.mkdirSync(ORDNER, { recursive: true }); await pg.screenshot({ path: datei });
      prot.push(`${name} ${id}: ${w}×${H}`);
    }
    prot.push(name + ' Seitenfehler: ' + (errs.length ? errs.join(' | ') : 'keine')); await pg.close();
  }
  console.log(prot.join('\n')); await b.close();
})();
