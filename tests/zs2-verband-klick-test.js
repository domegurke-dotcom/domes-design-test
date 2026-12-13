// Etappe ZS2 (11.12.2026, Dome „Zuchtregeln aus Spielersicht, auch Hengstprüfungen“): für JEDE Rasse eine Stute (8 J.) und einen Hengst (3 J.) in den Stall,
// Steckbrief → Merkmale → Knopf „🏅 Zuchtverband“ echt anklicken → Fenster muss die Regeln der Rasse zeigen (Stute: Stutbuch/Eintragung; Hengst: Körung/HLP oder „keine Körung“) – ohne Seitenfehler.
// Start: NODE_PATH=... node tests/zs2-verband-klick-test.js [Bilder-Ordner]   (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ORD = process.argv[2]; if (ORD) fs.mkdirSync(ORD, { recursive: true });
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__altesBuch = true; });
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(900);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  const rassen = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; return RASSEN.map(r => r.id); });
  const L = []; let rot = 0; const ok = (n, c, x) => { if (!c) rot++; const z = (c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')); L.push(z); if (!c) console.log(z); };
  for (const r of rassen) {
    for (const g of ['Stute', 'Hengst']) {
      const e0 = errs.length;
      const hat = await pg.evaluate(([r, g]) => { const p = neuesPferd({ rasse: r, geschlecht: g, alter: g === 'Stute' ? 8 : 3, name: (g === 'Stute' ? 'S-' : 'H-') + r }); p.pflege = erzeugePflege(p); try { ahnenFuellen(p); } catch (x) {} delete p.hb; p.zbBestand = false;
        spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; document.getElementById('dlg').hidden = true; aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte();
        return { verband: !!verbandVon(p), knopf: !!document.querySelector('[data-zuchtverband]') }; }, [r, g]);
      await pg.waitForTimeout(150);
      if (!hat.verband) { ok(`${r} ${g}: kein Verband – kein Knopf`, !hat.knopf); continue; }
      if (!hat.knopf) { ok(`${r} ${g}: Knopf „Zuchtverband“ da`, false, 'fehlt'); continue; }
      await pg.click('[data-zuchtverband]'); await pg.waitForTimeout(250);
      const T = await pg.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? '' : d.innerText; });
      const passt = g === 'Stute' ? /Stutbuch|Stammbuch|Stamboek|Hauptbuch|Zuchtbuch|Register|Studbook|Prämienbuch|Gestütbuch|Eintragung|Section|Reprodutora|Livro|Libro|Elite|Klasse/i.test(T) : /Körung|Hengstlizenz|Leistungsprüfung|keine Körung|Hengstbuch|Gestütbuch|Register|Deckhengst|Anerkennung|Rennleistung|Titel/i.test(T);
      ok(`${r} ${g}: Fenster zeigt die Regeln`, T.length > 60 && passt, T.slice(0, 160).replace(/\s+/g, ' '));
      ok(`${r} ${g}: keine Seitenfehler`, errs.length === e0, errs.slice(e0).join(' | '));
      if (ORD && ['araber', 'friese', 'noriker', 'isi', 'vollblut', 'quarter'].includes(r)) await pg.screenshot({ path: path.join(ORD, `ZS2-${r}-${g}.png`) });
      await pg.evaluate(() => { document.getElementById('dlg').hidden = true; });
    }
  }
  console.log(`${L.length - rot} ok, ${rot} rot (${rassen.length} Rassen × Stute/Hengst)`); await b.close(); process.exit(rot ? 1 : 0);
})();
