// T6 (22.12.2026): Ballenboots, Hufgrenze 9,0 cm im Tölt-Turnier, Reitergewicht
// Start: NODE_PATH=... node tests/toelt-beschlag-test.js   (MOTOR=1, BILD=<Ordner>)
const { chromium } = require('playwright'); const path = require('path'); const BILD = process.env.BILD, MOTOR = !!process.env.MOTOR;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__altesBuch = true; });
  await pg.goto('file://' + (MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(900);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x))); };
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e5;
    const mk = (r, sm, i) => { const p = neuesPferd({ rasse: r, geschlecht: 'Stute', alter: 8, name: 'Test ' + r }); p.stockmass = sm; p.pflege = erzeugePflege(p); p.pflege.gesundheit = 100; p.pflege.impfung = spiel.tag; p.impfTag = spiel.tag; werteErgaenzen(p); p.werte.ist.vertrauen = 80; spiel.boxen[i].pferd = p; return p; };
    window.ISI = mk('isi', 137, 0); window.SH = mk('shetty', 100, 1); window.HAN = mk('hannoveraner', 168, 2); });
  const G = await pg.evaluate(() => { const o = {}; ['leicht', 'mittel', 'kraeftig'].forEach(f => { spiel.figur = f; o[f] = [ISI, SH, HAN].map(p => +reiterLast(p).toFixed(2)); });
    delete spiel.figur; o.std = reiterFigur(); const st = uebKosten(SH, 'dressur'), sl = uebKosten(SH, 'longieren'); spiel.figur = 'leicht'; o.reiten = [st, uebKosten(SH, 'dressur')]; o.longe = [sl, uebKosten(SH, 'longieren')]; spiel.figur = 'mittel';
    const F = {}; for (let i = 0; i < 400; i++) { const f = reiterFigur({ id: 'm' + i }); F[f] = (F[f] || 0) + 1; } o.ma = F; o.fest = reiterFigur({ id: 'm7' }) === reiterFigur({ id: 'm7' }); return o; });
  ok('Großpferd nie betroffen, Shetty deutlich, Isländer nur mit kräftigem Reiter spürbar', ['leicht', 'mittel', 'kraeftig'].every(f => G[f][2] === 1) && G.mittel[1] > 1.2 && G.mittel[0] < 1.05 && G.kraeftig[0] > G.mittel[0], G);
  ok('Standard mittel; nur Reiten kostet mehr, Longieren nicht', G.std === 'mittel' && G.reiten[0] > G.reiten[1] && G.longe[0] === G.longe[1], G);
  ok('Mitarbeiter haben feste, verschiedene Figuren', G.fest && G.ma.leicht > 60 && G.ma.mittel > 140 && G.ma.kraeftig > 40, G.ma);
  const B = await pg.evaluate(() => { const lauf = mit => { const p = ISI; p.toeltFest = 20; delete p.toeltPlus; delete p.bootsNutz; p.ballenboots = mit; const r = []; const t0 = spiel.tag; for (let i = 0; i < 5; i++) { spiel.tag = t0 + i; const v = p.toeltFest; const h = toeltNach(p, 'toeltarbeit', null, 0.9); r.push([+(p.toeltFest - v).toFixed(2), h.some(x => /Ballenboots/.test(x)), jzJetzt()]); } spiel.tag = t0; return r; };
    spiel.tag = 1; const ohne = lauf(false), mit = lauf(true), rest = bootsRest(ISI); return { ohne, mit, rest }; });
  ok('Ballenboots helfen genau an 3 Tagen der Jahreszeit, danach wie ohne', B.mit.slice(0, 3).every((x, i) => x[1] && x[0] > B.ohne[i][0]) && B.mit.slice(3).every((x, i) => !x[1] && x[0] === B.ohne[i + 3][0]), B);
  const H = await pg.evaluate(() => { const p = ISI, o = {}, iv = hufIntervall(p); spiel.tag = 1; const P = { id: 'to', disz: 'toelt', stufe: 0, name: 'Tölt', starter: 8, niveau: 20 }, D = { id: 'dr', disz: 'gelassenheit', stufe: 0, name: 'Gelassenheit', starter: 8, niveau: 20 };
    const T = { id: 'tt', name: 'Isländer-Turnier', art: 'regional', typ: 'gang', tag: 2, pruef: [P, D], nennung: [] }; spiel.turniere = [T]; p.befunde = []; p.energie = 100; 
    p.pflege.huf = 1; o.frisch = [hufCm(p), nennSperre(p, T, P)]; p.pflege.huf = 1 - iv; o.faellig = [hufCm(p), nennSperre(p, T, P)]; p.pflege.huf = 1 - 3 * iv; o.lang = [hufCm(p), nennSperre(p, T, P), nennSperre(p, T, D)]; HAN.pflege.huf = -60; o.andere = hufZuLangT(HAN, P);
    T.tag = 1; T.nennung = [{ pid: p.id, prid: 'to' }, { pid: p.id, prid: 'dr' }]; const n0 = spiel.post.length; delete p.turnier; turnierMorgen(); o.beide = [T.nennung.map(n => n.prid).join(), !!p.turnier, spiel.post.some(b => /Hufe zu lang/.test(b.betreff || b.titel || JSON.stringify(b)))];
    delete p.turnier; T.nennung = [{ pid: p.id, prid: 'to' }]; turnierMorgen(); o.nur = [T.nennung.length, !!p.turnier]; return o; });
  ok('Hufe: frisch und fällig erlaubt, überlang gesperrt – nur Gangprüfungen, nur Isländer', H.frisch[0] <= 9 && !/9,0/.test(H.frisch[1]) && H.faellig[0] <= 9 && H.lang[0] > 9 && /9,0 cm/.test(H.lang[1]) && !/9,0/.test(H.lang[2]) && !H.andere, H);
  ok('Turniertag: zu lange Hufe streichen nur die Gangprüfung, sonst kein Start, mit Brief', H.beide[0] === 'dr' && H.beide[1] && H.beide[2] && !H.nur[1], H);
  /* mit Klicks */
  await pg.evaluate(() => { delete ISI.ballenboots; delete ISI.bootsNutz; hufschuhDialog(ISI, () => { document.getElementById('dlg').hidden = true; }); }); await pg.waitForTimeout(200);
  const g0 = await pg.evaluate(() => spiel.geld); await pg.click('[data-begriff="ballenboots"]'); await pg.waitForTimeout(150); if (BILD) await pg.screenshot({ path: path.join(BILD, 't6-boots.png') });
  await pg.click('#bootsKauf'); await pg.waitForTimeout(200); const K = await pg.evaluate(g => ({ da: ISI.ballenboots, diff: g - spiel.geld, txt: document.getElementById('dlg').innerText }), g0);
  ok('Ballenboots kaufen mit Klick: 60 €, danach „da“', K.da && K.diff === 60 && /helfen diese Jahreszeit noch an 3 Tagen/.test(K.txt), K);
  await pg.evaluate(() => hufschuhDialog(HAN, () => {})); ok('Pferd ohne Tölt bekommt keine Ballenboots angeboten', !(await pg.$('#bootsKauf')) && !/Ballenboots/.test(await pg.evaluate(() => document.getElementById('dlg').innerText)));
  ok('keine Seitenfehler', !errs.length, errs); console.log(rot ? 'ROT ' + rot : 'ALLES GRÜN'); await b.close(); process.exit(rot ? 1 : 0);
})();
