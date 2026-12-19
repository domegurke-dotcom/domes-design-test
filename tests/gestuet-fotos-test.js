// Gestüt (Pferdemarkt): Hengste und Verkaufspferde als Fotokarten im Holzrahmen (.paar), keine Textzeilen; Besuch ebenso. Handy 360x760. Bilder: BILDER=<Ordner>
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const BIL = process.env.BILDER; let rot = 0; const ok = (t, b, x) => { console.log((b ? '✓ ' : '✗ ') + t + (b ? '' : ' – ' + (x || ''))); if (!b) rot++; };
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 360, height: 760 }, hasTouch: true, isMobile: true }); const pg = await ctx.newPage();
  const fehler = []; pg.on('pageerror', e => fehler.push(e.message)); const ev = (f, a) => pg.evaluate(f, a);
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/')); await pg.waitForTimeout(500);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await ev(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 90000; });
  const rassen = await ev(() => Object.keys(GESTUETE).slice(0, 60));
  let gefunden = null;
  for (const gid of rassen) {
    const r = await ev((g) => { const G = GESTUETE[g]; const rid = G.rasse || g; if (!gestuetVon(rid)) return null; gestuetWahl = rid; marktBereich = 'gestuet'; zeigeMarkt('gestuet'); return { rid, n: document.querySelectorAll('#nebenSchirm .paar, .schirm .paar').length, alt: document.querySelectorAll('.fin-posten .ansehen-link').length, kn: !!document.querySelector('[data-gbesuch]') }; }, gid).catch(() => null);
    if (r && r.n > 0) { gefunden = [gid, r]; break; }
  }
  ok('Gestütsseite zeigt Fotokarten', !!gefunden, JSON.stringify(gefunden)); if (gefunden) ok('keine Pferde mehr als Textzeile', gefunden[1].alt === 0, JSON.stringify(gefunden));
  await ev(() => { const e = document.querySelector('.paar'); if (e) e.scrollIntoView({ block: 'start' }); }); await pg.waitForTimeout(300); if (BIL) await pg.screenshot({ path: path.join(BIL, 'gestuet-1.png') });
  // Besuch
  const b = await ev(() => { const gid = Object.keys(GESTUETE)[0]; const B = { tag: spiel.tag, art: 'gestuet', ort: 'X', km: 0, name: 'X', d: 'kurz', anh: false, pferde: [], lose: [] }; gestuetBesuchStart(B, gid, null); spiel.besuch = B; marktBereich = 'besuch'; zeigeMarkt(); return { n: document.querySelectorAll('.paar').length, alt: document.querySelectorAll('.fin-posten .ansehen-link').length, pf: B.pferde.length }; });
  ok('Besuch: Pferde als Fotokarten', b.n > 0 && b.alt === 0, JSON.stringify(b)); await ev(() => { const e = document.querySelector('.paar'); if (e) e.scrollIntoView({ block: 'start' }); }); await pg.waitForTimeout(300); if (BIL) await pg.screenshot({ path: path.join(BIL, 'gestuet-2.png') });
  ok('keine Seitenfehler', !fehler.length, fehler.join(';')); await br.close(); process.exit(rot ? 1 : 0);
})();
