// Etappe SW (Dome 12.12.2026): alle zehn Splash-Formen SW1–SW10 – Genetik, Vererbung über die Ahnentafel, Letalität, Taubheit, Kopfweiß, Test-Anzeige
// Start: NODE_PATH=... node tests/sw-formen-test.js  (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
const DATEI = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///' + DATEI); await pg.waitForTimeout(1500);
  const R = await pg.evaluate(() => {
    const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x != null ? ' – ' + x : ''));
    const neu = (rasse, id, extra) => { const p = neuesPferd({ rasse, geschlecht: 'Stute', alter: 6, name: 'T' + id, id: 'swf-' + id, ...(extra || {}) }); p.gen.Sw = ['n', 'n']; p.gen.Pax = ['n', 'n']; delete p.swLinie; return p; };
    const setze = (p, ...formen) => { p.gen.Sw = ['n', 'n']; p.gen.Pax = ['n', 'n']; let s = 0, x = 0; formen.forEach(f => { if (f === 'SW2' || f === 'SW4' || f === 'SW10') p.gen.Pax[x++] = f; else p.gen.Sw[s++] = f === 'SW1' ? 'SW' : f; }); swLinieErben(p); return p; };

    // 1 – alle zehn Formen sind als Gen da
    ['SW1', 'SW2', 'SW3', 'SW4', 'SW5', 'SW6', 'SW7', 'SW8', 'SW9', 'SW10'].forEach(f => { const p = setze(neu('paint', 'a' + f), f); ok(f + ' ist als Splash-Gen erkennbar', swDa(genVon(p)) && swAnz(genVon(p)) === 1); });
    const gn = genNorm({ Sw: ['n', 'n'], Pax: ['SW4', 'n'] }); ok('SW4 bleibt beim Laden erhalten (nicht mehr gelöscht)', gn.Pax[0] === 'SW4');

    // 2 – Einzelfamilien: nur bei passenden Rassen, nie bei Rassen ohne Familie; jeder Träger hat eine Linie
    const zaehl = (rasse, n) => { const z = {}; let ohneLinie = 0; for (let i = 0; i < n; i++) { const p = neuesPferd({ rasse, geschlecht: 'Stute', alter: 6, name: 'F' + i, id: 'swm-' + rasse + '-' + i }); SW_FAMILIE.forEach(f => { if (swAlle(p.gen).includes(f)) { z[f] = (z[f] || 0) + 1; if (!(p.swLinie && p.swLinie[f])) ohneLinie++; } }); } return { z, ohneLinie }; };
    const pa = zaehl('paint', 5000), ap = zaehl('appaloosa', 5000), an = zaehl('andalusier', 5000), vb = zaehl('vollblut', 8000), ha = zaehl('hannoveraner', 3000);
    ok('Paint: SW6/SW7-Familien kommen vor', (pa.z.SW6 || 0) + (pa.z.SW7 || 0) > 0, JSON.stringify(pa.z));
    ok('Appaloosa: SW4 kommt vor', (ap.z.SW4 || 0) > 0, JSON.stringify(ap.z));
    ok('Andalusier (PRE): SW9/SW10 kommen vor', (an.z.SW9 || 0) + (an.z.SW10 || 0) > 0, JSON.stringify(an.z));
    ok('Vollblut: SW8 kommt vor', (vb.z.SW8 || 0) > 0, JSON.stringify(vb.z));
    ok('Hannoveraner: keine Einzelfamilie (SW4/SW6–SW10)', !['SW4', 'SW6', 'SW7', 'SW8', 'SW9', 'SW10'].some(f => ha.z[f]), JSON.stringify(ha.z));
    ok('jeder Träger hat eine eingetragene Linie (Ahnennachweis)', pa.ohneLinie + ap.ohneLinie + an.ohneLinie + vb.ohneLinie === 0, pa.ohneLinie + ap.ohneLinie + an.ohneLinie + vb.ohneLinie);

    // 3 – Vererbung über drei Generationen, Linie wandert mit
    const M = setze(neu('paint', 'm'), 'SW6'); M.name = 'Mara'; const V = neu('paint', 'v'); V.name = 'Vento'; V.geschlecht = 'Hengst';
    let tr = 0; for (let i = 0; i < 400; i++) if (swAlle(genVererben(genVon(M), genVon(V))).includes('SW6')) tr++;
    ok('SW6 wird zu etwa 50 % weitergegeben', tr > 140 && tr < 260, tr + ' von 400');
    let F1 = null; for (let i = 0; i < 40 && !F1; i++) { const g = genVererben(genVon(M), genVon(V)); if (swAlle(g).includes('SW6')) F1 = { name: 'Fina', gen: g, geschlecht: 'Stute', rasse: 'paint' }; }
    swLinieErben(F1, M, V); ok('Enkel-Linie: Fohlen nennt die Mutter als Weg', F1.swLinie && F1.swLinie.SW6 && /Mutter Mara/.test(F1.swLinie.SW6.via), F1.swLinie && F1.swLinie.SW6 && F1.swLinie.SW6.via);
    let F2 = null; for (let i = 0; i < 40 && !F2; i++) { const g = genVererben(genVon(V), genVon(F1)); if (swAlle(g).includes('SW6')) F2 = { name: 'Gina', gen: g, geschlecht: 'Stute', rasse: 'paint' }; }
    swLinieErben(F2, V, F1); ok('Urenkel-Linie: über den Vater Fina, Gründertext bleibt', F2.swLinie.SW6 && /Vater Fina/.test(F2.swLinie.SW6.via) && /Magdesian/.test(F2.swLinie.SW6.g), F2.swLinie.SW6 && F2.swLinie.SW6.via);
    const N = neu('paint', 'n'); swLinieErben(N, M, V); ok('Fohlen ohne die Anlage hat keine Linie', !N.swLinie);

    // 4 – Letalität nach Beleg
    const sl = (a, b) => swLetal({ Sw: [a, b], Pax: ['n', 'n'] }), sp = (a, b) => swLetal({ Sw: ['n', 'n'], Pax: [a, b] });
    ok('reinerbig SW3/SW5/SW6 vermutlich letal', sl('SW3', 'SW3') && sl('SW5', 'SW5') && sl('SW6', 'SW6'));
    ok('reinerbig SW4/SW10 vermutlich letal', sp('SW4', 'SW4') && sp('SW10', 'SW10'));
    ok('reinerbig SW1 und SW2 lebensfähig', !sl('SW', 'SW') && !sp('SW2', 'SW2'));
    ok('reinerbig SW7/SW8/SW9 unbekannt = nicht als letal erklärt', !sl('SW7', 'SW7') && !sl('SW8', 'SW8') && !sl('SW9', 'SW9'));
    ok('SW1 + SW5 ist lebensfähig (VGL: selten, aber lebensfähig)', !sl('SW', 'SW5'));
    const st6 = setze(neu('paint', 's6'), 'SW6'), h6 = setze(neu('paint', 'h6'), 'SW6'), st7 = setze(neu('paint', 's7'), 'SW7'), h7 = setze(neu('paint', 'h7'), 'SW7');
    let l6 = 0, l7 = 0; for (let i = 0; i < 1000; i++) { if (wwLeer(st6, h6)) l6++; if (wwLeer(st7, h7)) l7++; }
    ok('zwei SW6-Träger: Stute bleibt in ca. 25 % leer', l6 > 170 && l6 < 330, l6 + ' von 1000');
    ok('zwei SW7-Träger: Stute bleibt nicht leer', l7 === 0, l7);

    // 5 – Taubheit je Form
    const taubRate = (formen, n, geschl) => { let t = 0; for (let i = 0; i < n; i++) { const p = setze(neu('paint', 't' + formen.join('') + i), ...formen); p.geschlecht = geschl || 'Stute'; if (istTaub(p)) t++; } return t / n; };
    const t1 = taubRate(['SW1'], 800), t4 = taubRate(['SW4'], 800), t7 = taubRate(['SW7'], 400, 'Hengst'), t5 = taubRate(['SW5'], 400);
    ok('SW4 (keine Taubheit angegeben) deutlich seltener taub als SW1', t4 < t1 * .6, 'SW1 ' + t1.toFixed(3) + ' · SW4 ' + t4.toFixed(3));
    ok('SW7-Hengst: sehr häufig taub (Hengstfohlen komplett taub)', t7 > .8, t7.toFixed(2));
    ok('SW5: hoher Anteil taub', t5 > .5, t5.toFixed(2));

    // 6 – Kopfweiß je Form: SW2 mild, SW1 mittel, SW3 viel
    const ex = { muster: .5, weiss: .3 }, wz = f => { const p = neu('paint', 'w'); p.gen = JSON.parse(JSON.stringify(genVon(p))); return weissZuschlag(genVon(setze(p, f)), ex); };
    ok('Kopfweiß-Zuschlag: SW2 < SW1 < SW3', wz('SW2') < wz('SW1') && wz('SW1') < wz('SW3'), wz('SW2').toFixed(2) + ' < ' + wz('SW1').toFixed(2) + ' < ' + wz('SW3').toFixed(2));
    /* immer dasselbe Grundpferd: vorher hatte jede Form eine andere Grundfarbe, und der Fuchs-Zuschlag hat den Vergleich verfälscht (24.12.2026) */
    ok('SW4 mild wie SW2', wz('SW4') < wz('SW1') && Math.abs(wz('SW4') - wz('SW2')) < .001, wz('SW4').toFixed(3) + ' / ' + wz('SW2').toFixed(3) + ' / SW1 ' + wz('SW1').toFixed(3));
    const ohneAbz = f => { let n = 0; for (let i = 0; i < 400; i++) { const p = setze(neu('paint', 'k' + f + i), f); if (!kopfZeichen(p).abz.length) n++; } return n / 400; };
    const o1 = ohneAbz('SW1'), o2 = ohneAbz('SW2'), o3 = ohneAbz('SW3');
    ok('Kopfweiß nicht immer: milde Form SW2 öfter ohne Kopfabzeichen als SW1, SW3 am seltensten', o2 > o1 && o1 >= o3, 'ohne Kopfabzeichen SW1 ' + o1.toFixed(2) + ' · SW2 ' + o2.toFixed(2) + ' · SW3 ' + o3.toFixed(2));

    // 7 – Test-Anzeige: Standardtest SW1–SW8, SW9/SW10 nur Sonderanalyse; Linie im Bericht
    ok('keine Sonderanalyse mehr: SW9/SW10 stehen im Fellfarben-Test', !LABOR_TESTS.swpre);
    const p9 = setze(neu('andalusier', 'p9'), 'SW9', 'SW10'); p9.name = 'Pura'; p9.tests = { farbe: true };
    const farbe9 = gentestHTML(p9);
    ok('Fellfarben-Test zeigt SW9 und SW10 samt Linie', /SW9/.test(farbe9) && /SW10/.test(farbe9) && /Splash-Linie/.test(farbe9) && /McFadden/.test(farbe9));
    const p6 = setze(neu('paint', 'p6'), 'SW6'); p6.name = 'Sechs'; p6.tests = { farbe: true };
    const farbe6 = gentestHTML(p6); ok('Fellfarben-Test zeigt SW6 mit Splash-Linie', /SW6/.test(farbe6) && /Splash-Linie/.test(farbe6) && /Magdesian/.test(farbe6));
    ok('Paint (APHA): Linie im Verbandsprofil nach Test', /Splash-Linie/.test(swLinieZeile(p6)) && /APHA/.test(swLinieZeile(p6)));
    ok('Abstammungsschein zeigt die Splash-Linie nach Test (Paint)', /Splash-Linie/.test(abstammungsschein(p6)) && !/Splash-Linie/.test(abstammungsschein(setze(neu('paint', 'p6x'), 'SW6'))));
    const p6o = setze(neu('paint', 'p6o'), 'SW6'); ok('ohne Test keine Linie im Verbandsprofil', swLinieZeile(p6o) === '');
    const ph = setze(neu('hannoveraner', 'ph'), 'SW6'); ph.tests = { farbe: true }; ok('Verband ohne Gentest-Eintrag (Hannoveraner): nur Laborbericht, keine Profilzeile', swLinieZeile(ph) === '');
    const p4 = setze(neu('appaloosa', 'p4'), 'SW4'); p4.tests = { farbe: true }; ok('SW4 im Test mit Warnung "nie mit Träger derselben Form"', /nie mit einem Träger derselben Form/.test(gentestHTML(p4)));

    // 8 – Seltenheit rechnet mit den neuen Allelen
    ok('Seltenheit: SW6 bei Paint hat eine Wahrscheinlichkeit > 0', genotypProb('paint', 'Sw', { Sw: ['SW6', 'n'] }) > 0);
    ok('Seltenheit: SW9 bei einer Rasse ohne Familie bleibt endlich', isFinite(genotypProb('hannoveraner', 'Sw', { Sw: ['SW9', 'n'] })));
    return out; });
  R.forEach(z => console.log(z)); if (errs.length) console.log('Seitenfehler', errs.slice(0, 3));
  const f = R.filter(z => z.startsWith('✗')).length; console.log(f ? f + ' rot' : 'alles grün'); await b.close(); process.exit(f || errs.length ? 1 : 0);
})();
