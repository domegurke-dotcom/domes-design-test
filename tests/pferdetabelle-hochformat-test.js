// 2.12.2026 (Dome): Hofverwaltung → Pferde auf dem Handy hochkant: nichts läuft rechts aus dem Bild, Pension-heute steht unter dem Namen, Zeilen bleiben flach; auf PC bleiben alle Spalten. (BILDER=<Ordner>)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); const errs = [];
  for (const [w, h, name] of [[360, 740, 'hochkant'], [1366, 768, 'PC']]) {
    const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 1000 }); pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
    await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
    await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; speicherSperre = true;
      [['Rocco', 'hannoveraner', 'Wallach'], ['Anna', 'fjord', 'Stute']].forEach(([n, r, g], i) => { const p = neuesPferd({ rasse: r, geschlecht: g, alter: 8, name: n }); p.pflege = erzeugePflege(p); werteErgaenzen(p); spiel.boxen[i].pferd = p; spiel.boxen[i].tot = false; });
      const q = neuesPferd({ rasse: 'noriker', geschlecht: 'Wallach', alter: 12, name: 'Jonny' }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen[2].pferd = q; spiel.boxen[2].tot = false; q.einsteller = 'e1';
      spiel.einsteller = [{ eid: 'e1', vn: 'Anna', nn: 'X', pferdId: q.id, leistungen: { putzen: true, einstreu: true }, haltung: 'weide', preis: 200, zufr: 70 }]; zeigeHof('pferde'); });
    await pg.waitForTimeout(700);
    const r = await pg.evaluate(() => { const t = document.querySelector('.pf-tab'), w = document.querySelector('.pf-tab-wrap'), vis = s => [...document.querySelectorAll(s)].some(e => e.getBoundingClientRect().width > 0 && getComputedStyle(e).display !== 'none');
      const zeilen = [...document.querySelectorAll('.pf-tab tr[data-pfbox]')].map(x => Math.round(x.getBoundingClientRect().height));
      return { scroll: w.scrollWidth - w.clientWidth, tab: Math.round(t.getBoundingClientRect().right), iw: innerWidth, rasse: vis('.pf-tab th.pf-c-rasse'), heuteKopf: vis('.pf-tab th.pf-c-heute'), kurz: vis('.pf-tab .pf-m'), maxZ: Math.max(...zeilen), zeilen }; });
    if (name === 'hochkant') { ok('Handy: Tabelle läuft nicht seitlich aus dem Bild', r.scroll <= 1 && r.tab <= r.iw, JSON.stringify(r)); ok('Handy: Spalten Rasse/Pension-heute ausgeblendet, Kurzzeile unter dem Namen', !r.rasse && !r.heuteKopf && r.kurz); ok('Handy: Zeilen ohne Leerraum (eigene Pferde höchstens 80 px, Pensionspferd mit Aufgaben höchstens 160 px)', r.zeilen.filter(x => x > 80).length <= 1 && r.maxZ <= 160, JSON.stringify(r.zeilen)); }
    else { ok('PC: alle Spalten sichtbar, keine Kurzzeile', r.rasse && r.heuteKopf && !r.kurz, JSON.stringify(r)); }
    if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, 'pferdetabelle-' + name + '.png') }); }
    await pg.close();
  }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | ')); console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
