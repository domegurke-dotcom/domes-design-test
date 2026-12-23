// 23.12.2026 – Ausrüstung A2/A3: Reitsportgeschäft, Sattelpflicht, Passform, Sattler, Abnutzung.
// Start: node tests/reitsport-test.js (MOTOR=1 = App-Motor, ohne Klick-Teil; BILD=<Ordner> speichert Bilder)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const MOT = !!process.env.MOTOR, b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); pg.setDefaultTimeout(6000); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load|Fetch API/.test(m.text())) errs.push(m.text()); });
  await pg.addInitScript(() => localStorage.setItem('zuchtstall-ausruestung', '1'));
  await pg.goto('file://' + (MOT ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos', { position: { x: 30, y: 20 } }); await pg.waitForTimeout(500); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x))); }, bild = async n => { if (process.env.BILD) await pg.screenshot({ path: path.join(process.env.BILD, n + '.png') }); };
  await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 40000; spiel.admin = false;
    const neu = (i, rasse, id, x) => { const p = neuesPferd({ rasse, geschlecht: 'Stute', alter: 9, name: id, id }); p.pflege = erzeugePflege(p); werteErgaenzen(p); skalaErgaenzen(p); p.anreiten = p.einreiten = 100; p.erfolge = []; p.befunde = []; Object.assign(p, x || {}); spiel.boxen[i].pferd = p; spiel.boxen[i].tot = false; };
    neu(0, 'hannoveraner', 'Luna', { schwerpunktD: 'springen' }); neu(1, 'quarter', 'Rio', { schwerpunktD: 'reining' }); neu(2, 'hannoveraner', 'Gast', { einsteller: 'e1' }); window.tpf = n => spiel.boxen.map(b => b.pferd).find(p => p && p.name === n);
  });
  const S1 = await pg.evaluate(() => ({ dr: uebSperre(tpf('Luna'), 'dressur'), boden: arSperre(tpf('Luna'), 'bodenarbeit'), longe: arSperre(tpf('Luna'), 'longieren'), an: arSperre(tpf('Luna'), 'anreiten'), gast: arSperre(tpf('Gast'), 'dressur'), we: arSperre(tpf('Rio'), 'western'), e: trainieren(tpf('Luna'), 'dressur', 'reitplatz', null), en: tpf('Luna').trainHeute || null }));
  ok('ohne Sattel und Trense: Reiten gesperrt, Boden und Longe frei, Pensionspferd frei', /einen Sattel und eine Trense/.test(S1.dr) && !S1.boden && !S1.longe && !!S1.an && !S1.gast && /Westernsattel/.test(S1.we), S1);
  ok('trainieren bricht ab, ohne Energie zu kosten', S1.e.abbruch && S1.e.kosten === 0 && !S1.en, S1.e);
  const K = await pg.evaluate(() => { const g0 = spiel.geld, a = arKauf('sattel', 'springen', 1, 'Luna'), g1 = spiel.geld, b = arKauf('teil', 'trense', 0, 'Luna'), g2 = spiel.geld, c = arKauf('teil', 'winter', 2, 3), g3 = spiel.geld; const s = spiel.geld; spiel.geld = -1990; const d = arKauf('sattel', 'dressur', 0, 'Luna'), leer = spiel.geld; spiel.geld = s; return { a, b, c, d, leer, d1: g0 - g1, d2: g1 - g2, d3: g2 - g3, p: [AR_SATTEL.springen.preis[1], AR_TEIL.trense.preis[0], AR_TEIL.winter.preis[2]], h: arHof().liste, gast: arKauf('sattel', 'dressur', 0, 'Gast') }; });
  ok('Kauf bucht genau den Preis', K.a.ok && K.b.ok && K.c.ok && K.d1 === K.p[0] && K.d2 === K.p[1] && K.d3 === K.p[2] && K.h.length === 1 && K.h[0].gr === 3, K);
  ok('zu wenig Geld und fremdes Pferd werden abgelehnt', !K.d.ok && K.leer === -1990 && !K.gast.ok, [K.d, K.gast]);
  const T = await pg.evaluate(() => { const p = tpf('Luna'), spr = { disz: 'springen', stufe: 2 }, r = arReiten(p, 'dressur'); return { frei: arSperre(p, 'dressur'), spr: arNennSperre(p, spr), dis: arNennSperre(p, { disz: 'distanz' }), rei: arNennSperre(p, { disz: 'reining' }), r, f: arTurnierF(p, spr), fE: arTurnierF(p, { disz: 'springen', stufe: 0 }), rk: arRueckF(p) }; });
  ok('mit Sattel: Dressurarbeit und Springprüfung frei, Distanz und Reining gesperrt', !T.frei && !T.spr && T.dis && /Westernsattel/.test(T.rei), T);
  ok('guter, passender Sattel: Lernen ×1,03, genau passend ab Klasse L +1 %, weniger Rückenrisiko', T.r.f === 1.03 && T.f === 1.01 && T.fE === 1 && T.rk === .8, T);
  const W = await pg.evaluate(() => {
    const p = tpf('Luna'), x = p.ausr.saettel[0], n0 = (spiel.briefe || spiel.post || []).length, tag = spiel.tag, fz0 = x.pass.fz; x.pass.fz = fz0 >= 5 ? fz0 - 3 : fz0 + 3; arTag(); const frueh = !!x.pass.weg; spiel.tag += 2 * tpj(); p.arRitt = spiel.tag; arTag(); const spaet = x.pass.weg, r = arReiten(p, 'dressur'), rk = arRueckF(p), g = spiel.geld, s = arSattler('Luna'), k = g - spiel.geld, nach = arPasst(x), nochmal = arSattler('Luna');
    x.pass.tag -= 3 * tpj(); p.arRitt = spiel.tag - 2 * tpj(); const pause = arPassGrund(p, x); x.pass = arMass(p); return { frueh, spaet, r, rk, s, k, nach, nochmal, pause };
  });
  ok('starke Veränderung: frühestens nach 2 Jahreszeiten, dann drückt der Sattel', !W.frueh && W.spaet === 'fz' && W.r.f === .8 && W.rk === 1.8, W);
  ok('Sattler: 120 €, passt wieder, zweiter Besuch unnötig; lange Pause wird erkannt', W.s.ok && W.k === 120 && W.nach && !W.nochmal.ok && W.pause === 'pause', W);
  const G = await pg.evaluate(() => { const L = arGebraucht(), L2 = arGebraucht(), x = L[0], q = L.every(y => { const n = arPreis(y), a = y.preis / n; return a >= .39 && a <= .61 && arWert(y) <= y.preis; }); const g = spiel.geld, r = arKauf('gebraucht', x.id, 0, 'Rio'), k = g - spiel.geld, s = tpf('Rio').ausr.saettel[0]; return { gleich: JSON.stringify(L) === JSON.stringify(L2), q, r, k, pr: x.preis, pass: !!s.pass, rest: arGebraucht().length, n: L.length, wieder: arKauf('gebraucht', x.id, 0, 'Rio').ok }; });
  ok('Gebrauchtes: fest je Jahreszeit, 40–60 %, kein Gewinn beim Weiterverkauf, Sattler nötig', G.gleich && G.q && G.r.ok && G.k === G.pr && !G.pass && G.rest === G.n - 1 && !G.wieder, G);
  const V = await pg.evaluate(() => { const p = tpf('Luna'), id = p.ausr.saettel[0].id, a = arGeben(id, 'Rio'), n = [p.ausr.saettel.length, tpf('Rio').ausr.saettel.length], z = arGeben(id, null), hof = arHof().liste.some(x => x.id === id), g = spiel.geld, w = arWert(arHof().liste.find(x => x.id === id)), v = arVerkauf(id); return { a, n, z, hof, v, w, d: spiel.geld - g, weg: !arHof().liste.some(x => x.id === id) }; });
  ok('Weitergeben, in den Hofbestand legen, verkaufen', V.a.ok && V.n.join() === '0,2' && V.z.ok && V.hof && V.v.ok && V.d === V.w && V.weg, V);
  const Z = await pg.evaluate(() => { const p = tpf('Luna'); arKauf('sattel', 'springen', 0, 'Luna'); const x = p.ausr.saettel[0]; p.arRitt = spiel.tag; const v = x.zu; arJahreszeit(); const n = x.zu; for (let i = 0; i < 40; i++) { p.arRitt = spiel.tag; arJahreszeit(); } return { v, n, ende: x.zu, sperre: arSperre(p, 'dressur') }; });
  ok('Abnutzung: einfacher Sattel hält etwa 8 Jahre, verschlissen zählt nicht mehr', Z.v === 100 && Z.n > 96 && Z.n < 97.5 && Z.ende === 0 && !!Z.sperre, Z);
  if (!MOT) {
    await pg.evaluate(() => { tpf('Luna').ausr = undefined; delete tpf('Luna').ausr; spiel.boxen.forEach(b => { if (b.pferd) b.pferd.pflege.gesundheit = 95; }); marktBereich = null; zeigeMarkt(); }); await pg.waitForTimeout(400); await bild('ar-markt');
    await pg.click('[data-mb="reitsport"]'); const fr = await (await pg.waitForSelector('#appSeiteV iframe')).contentFrame(); await fr.waitForSelector('.ware'); await fr.selectOption('#fP', 'Luna'); await pg.waitForTimeout(700);
    await bild('ar-laden-pc'); const g0 = await pg.evaluate(() => spiel.geld);
    ok('Laden: passender Sattel steht vorn', /passt zu Lunas Disziplin/.test(await fr.textContent('.ware >> nth=0')), 1);
    await fr.click('[data-kauf="sattel|springen|2"]'); await pg.waitForTimeout(150); await bild('ar-frage'); await fr.click('#ja'); await fr.click('[data-t="teile"]'); await bild('ar-teile-pc'); await fr.click('[data-kauf="teil|trense|0"]'); await fr.click('#ja');
    const kk = await pg.evaluate(() => ({ g: spiel.geld, s: tpf('Luna').ausr.saettel[0], t: tpf('Luna').ausr.trense, soll: AR_SATTEL.springen.preis[2] + AR_TEIL.trense.preis[0] })); ok('Klick-Kauf: Sattel und Trense am Pferd, Geld stimmt', g0 - kk.g === kk.soll && kk.s.s === 'springen' && kk.s.kl === 2 && kk.t.kl === 0, [g0, kk]);
    await fr.click('[data-t="gebraucht"]'); await bild('ar-gebraucht-pc'); await fr.click('[data-t="bestand"]'); await bild('ar-bestand-pc'); await fr.click('[data-geben]'); await pg.waitForTimeout(150); await bild('ar-geben'); await fr.click('#nein');
    const breit = async () => fr.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).length);
    for (const [n, w, h] of [['quer', 844, 390], ['hoch', 390, 844]]) { await pg.setViewportSize({ width: w, height: h }); for (const t of ['sattel', 'teile', 'gebraucht', 'bestand']) { await fr.click(`[data-t="${t}"]`); await pg.waitForTimeout(120); const x = await breit(); if (x) ok(`${n}/${t}: nichts ragt über den Rand`, false, x); if (t !== 'gebraucht') await bild(`ar-${t}-${n}`); } }
    ok('Handy quer und hochkant geprüft', true); await pg.setViewportSize({ width: 1366, height: 768 }); await pg.evaluate(() => ueberZu());
    await pg.evaluate(() => { tpf('Luna').ausr.saettel[0].pass.weg = 'fz'; zeigeSchirm(null); aktBox = spiel.aktBox = 0; aktenReiter = 'ausruestung'; aktenModus = 'pferdepflege'; zeigeStall(); zeigeTag(); zeigeAkte(); });
    await pg.waitForTimeout(400); await bild('ar-box0'); await pg.click('#zaumKachel'); await pg.waitForTimeout(300); await bild('ar-box');
    const da = await pg.$('#arSattlerK'); ok('Box: Knopf „Sattler rufen“', !!da, 0); if (da) { await da.click(); await pg.waitForTimeout(200); ok('Klick auf Sattler: Sattel passt', await pg.evaluate(() => arPasst(tpf('Luna').ausr.saettel[0])), 0); await pg.click('#arLadenK'); await pg.waitForTimeout(400); ok('Box → Geschäft mit diesem Pferd', await (await (await pg.$('#appSeiteV iframe')).contentFrame()).inputValue('#fP') === 'Luna', 0); }
  }
  ok('keine Seitenfehler', !errs.length, errs); console.log(rot ? `${rot} rot` : 'alles grün'); await b.close(); process.exit(rot ? 1 : 0);
})();
