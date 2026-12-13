// G2-Schimmel (Dome 10.12.2026, Rubin/Lindgren 2024): Allel G2 bei Andalusier/Connemara/Welsh, langsames Ergrauen, kaum Melanome
// Start: NODE_PATH=... node tests/g2-schimmel-test.js  (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
const DATEI = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///' + DATEI); await pg.waitForTimeout(1200);
  const R = await pg.evaluate(() => {
    const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x != null ? ' – ' + x : ''));
    let g2 = 0, gAll = 0; for (let i = 0; i < 3000; i++) { const p = neuesPferd({ rasse: 'connemara', geschlecht: 'Stute', alter: 6, name: 'C' + i, id: 'g2t-' + i }); p.gen.G.forEach(x => { if (x === 'G2') g2++; if (x === 'G' || x === 'G2') gAll++; }); }
    ok('Connemara: ca. 11 % der Schimmel-Allele sind G2', gAll > 50 && g2 / gAll > .05 && g2 / gAll < .2, (g2 / gAll).toFixed(3) + ' von ' + gAll);
    let q2 = 0; for (let i = 0; i < 500; i++) { const p = neuesPferd({ rasse: 'quarter', geschlecht: 'Stute', alter: 6, name: 'Q' + i, id: 'g2q-' + i }); if (p.gen.G.includes('G2')) q2++; }
    ok('Quarter: kein G2', q2 === 0, q2);
    const p = neuesPferd({ rasse: 'connemara', geschlecht: 'Stute', alter: 10, name: 'X', id: 'g2x' }); p.gen.G = ['G2', 'g']; p.ex.grauTempo = 8; p.ex.kurve = 0; p.ex.maehne = 0;
    const q = neuesPferd({ rasse: 'connemara', geschlecht: 'Stute', alter: 10, name: 'Y', id: 'g2y' }); q.gen.G = ['G', 'g']; q.ex = { ...p.ex };
    ok('G2 ist Schimmel', hat(genVon(p), 'G'));
    const s2 = grauStand(p, 8), s3 = grauStand(q, 8); ok('G2 wird langsamer weiß als G3', s2 && s3 && s2.t < s3.t, s2 && s3 && (s2.t.toFixed(2) + ' < ' + s3.t.toFixed(2)));
    ok('Seltenheits-Wahrscheinlichkeit G2/g kleiner als G/g', genotypProb('connemara', 'G', { G: ['G2', 'g'] }) < genotypProb('connemara', 'G', { G: ['G', 'g'] }));
    const k = neuesPferd({ rasse: 'connemara', geschlecht: 'Hengst', alter: 6, name: 'K', id: 'g2k' }); k.gen.G = ['G2', 'G2']; const m = neuesPferd({ rasse: 'connemara', geschlecht: 'Stute', alter: 6, name: 'M', id: 'g2m' }); m.gen.G = ['g', 'g'];
    let erb = 0; for (let i = 0; i < 50; i++) if (genVererben(genVon(m), genVon(k)).G.includes('G2')) erb++; ok('G2 wird vererbt', erb === 50, erb);
    return out; });
  R.forEach(z => console.log(z)); if (errs.length) console.log('Seitenfehler', errs.slice(0, 3));
  const f = R.filter(z => z.startsWith('✗')).length; console.log(f ? f + ' rot' : 'alles grün'); await b.close(); process.exit(f ? 1 : 0);
})();
