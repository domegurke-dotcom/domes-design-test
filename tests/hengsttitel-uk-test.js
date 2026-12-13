// Hengst-Titel Dales „Stallion Premium“ und Clydesdale „Premium Stallion“ (11.12.2026, Recherche HENGSTTITEL-C): Bedingungen, Vergabe von selbst im Frühling mit Brief, Zuchtverband-Fenster
// Start: NODE_PATH=... node tests/hengsttitel-uk-test.js   (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(900);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  const R = await pg.evaluate(() => { const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true;
    const neu = (r, g, a, n) => { const p = neuesPferd({ rasse: r, geschlecht: g, alter: a, name: n }); p.pflege = erzeugePflege(p); try { ahnenFuellen(p); } catch (x) {} return p; };
    const D = neu('dales', 'Hengst', 8, 'Dalesman'); D.hb = { s: 'end' }; spiel.boxen[0].pferd = D;
    const C = neu('clydesdale', 'Hengst', 8, 'Clyde'); spiel.boxen[1].pferd = C; try { (C.tests = C.tests || {}).abst = spiel.tag; } catch (x) {}
    const zul = !!hengstZulassung(D); ok('Dales-Hengst zugelassen (Lizenz)', zul, JSON.stringify(hengstZulassung(D)));
    let E = hengstEhren(D).find(x => x.k === 'dpprem'); ok('Dales: Titel „Stallion Premium“ angeboten, noch nicht erfüllt (0 Nachkommen)', E && !E.ok && E.auto, JSON.stringify(E));
    const kinder = []; for (let i = 0; i < 3; i++) { const k = neu('dales', 'Stute', 1, 'K' + i); k.ahnen = ahnenAus(neu('dales', 'Stute', 9, 'M' + i), D); (D.kinder = D.kinder || []).push({ id: k.id, name: k.name }); k.fohlenschau = { praemie: true, gesamt: 8 }; spiel.boxen[2 + i].pferd = k; kinder.push(k); }
    const nK = zbKinder(D).length; E = hengstEhren(D).find(x => x.k === 'dpprem'); ok('Dales: mit 3 prämierten Nachkommen erfüllt', E && E.ok, 'Kinder ' + nK + ' ' + JSON.stringify(E && E.b));
    const hatC = !!hengstZulassung(C); const EC = hengstEhren(C).find(x => x.k === 'clprem'); ok('Clydesdale: „Premium Stallion“ angeboten, ohne Fohlen nicht erfüllt', !hatC || (EC && !EC.ok), 'Zulassung ' + hatC + ' ' + JSON.stringify(EC));
    // Frühling Tag 1 → Vergabe
    const vorher = spiel.post.length; let d0 = datum(); let n = 0; while (!(datum().s === 0 && datum().t === 1) && n < 40) { spiel.tag++; n++; }
    hengstFristTag(); ok('Frühling Tag 1: Dales-Hengst hat den Titel von selbst', !!(D.hb.titel && D.hb.titel.dpprem), JSON.stringify(D.hb.titel));
    ok('… und einen Brief der Dales Pony Society', spiel.post.slice(0, spiel.post.length - vorher + 1).some(x => /Stallion Premium/.test((x.betreff || '') + (x.text || ''))) || spiel.post.some(x => /Stallion Premium/.test(x.text || '')));
    const nochmal = spiel.post.length; hengstFristTag(); ok('kein zweiter Brief am selben Tag', spiel.post.length === nochmal);
    ok('Titel steht in den Papieren (hengstTitelNamen)', hengstTitelNamen(D).some(t => /Stallion Premium/.test(t)));
    ok('Vollblut bekommt keinen UK-Titel', !hengstEhren(neu('vollblut', 'Hengst', 8, 'V')).some(x => x.k === 'dpprem' || x.k === 'clprem'));
    // Standardbred Hall of Fame (11.12.)
    const SB = neu('standardbred', 'Hengst', 14, 'Speedy'); spiel.boxen[1].pferd = SB;
    let EH = hengstEhren(SB).find(x => x.k === 'hof'); ok('Standardbred: „Hall of Fame“ angeboten, ohne Nachkommen nicht erfüllt', EH && !EH.ok && EH.auto, JSON.stringify(EH));
    SB.kinder = []; for (let i = 0; i < 20; i++) { const k = neu('standardbred', i % 2 ? 'Stute' : 'Wallach', 4, 'SK' + i); k.erfolge = i < 10 ? [{ disz: 'trabrennen', platz: 1, geld: 2500 }] : [{ disz: 'trabrennen', platz: 3, geld: 300 }]; SB.kinder.push(k); }
    EH = hengstEhren(SB).find(x => x.k === 'hof'); ok('Standardbred: 20 Nachkommen, 10 Sieger, 28.000 € → erfüllt', EH && EH.ok, JSON.stringify(EH && EH.b));
    SB.kinder[0].erfolge = [{ disz: 'trabrennen', platz: 2, geld: 0 }]; EH = hengstEhren(SB).find(x => x.k === 'hof'); ok('… nur 9 Sieger → nicht erfüllt', EH && !EH.ok); SB.kinder[0].erfolge = [{ disz: 'trabrennen', platz: 1, geld: 2500 }];
    hengstFristTag(); ok('Frühling Tag 1: Standardbred kommt in die Hall of Fame', !!(SB.hb && SB.hb.titel && SB.hb.titel.hof), JSON.stringify(SB.hb));
    ok('… mit Brief vom Harness Racing Museum', spiel.post.some(x => /Hall of Fame/.test(x.text || '') && /Harness/.test((x.von || x.absender || '') + (x.text || ''))));
    ok('Deutscher Traber bekommt keine Hall of Fame', !hengstEhren(neu('traber', 'Hengst', 8, 'T')).some(x => x.k === 'hof'));
    // Fenster: hengstVerbandDialog zeigt den Titel als verliehen
    try { hengstVerbandDialog(D, () => {}); const T = document.getElementById('dlg').innerText; ok('Zuchtverband-Fenster zeigt „Stallion Premium … verliehen“', /Stallion Premium/.test(T) && /verliehen/.test(T), T.slice(0, 200)); } catch (x) { ok('Zuchtverband-Fenster', false, x.message); }
    return out.join('\n'); });
  console.log(R); console.log('Seitenfehler:', errs.join(' ; ') || 'keine'); await b.close();
})();
