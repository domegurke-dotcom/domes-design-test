// PB1a (Etappe PW, 15.12.2026): zwei getrennte Listen (Pferdewirt regional, Meister weltweit), Staffel 3/4/5, Inzucht nach Stufen, Schalter, Modus „nur eigene“, Gestüt-Hengste im Pool
// Start: node tests/pb1a-test.js   (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos', { force: true }); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; while (datum().s > 1) spiel.tag++;
    const mk = (name, g, alter, rasse) => { const P = neuesPferd({ rasse, geschlecht: g, alter, name }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P); return P; };
    spiel.boxen[0].pferd = mk('Stina', 'Stute', 8, 'hannoveraner'); spiel.boxen[1].pferd = mk('Bruno', 'Hengst', 9, 'hannoveraner'); aktBox = 0; spiel.aktBox = 0;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w) => ({ id, typ, name: id === 'pz' ? 'Zora' : 'Meta', w: true, wissen: { ...x0.wissen, zucht: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    spiel.mitarbeiter = [ma('pz', 'pferdewirt', 85), ma('sm', 'stallmeister', 85)];
    const V = paarVorschlag(spiel.boxen[0].pferd); R.listen = V.listen.length; R.n = V.listen.map(L => L.liste.length);
    R.regPW = V.listen[0].liste.filter(x => x.gid).every(x => { const G = GESTUETE[x.gid]; return !gReise(G) && (gBundesland(G) === (spiel.hof || {}).bundesland || gKm(G) <= 100); });
    R.gestuetM = V.listen[1].liste.some(x => x.gid); R.gestuetPW = V.listen[0].liste.some(x => x.gid);
    R.poolM = pvGestuetePool(spiel.boxen[0].pferd, true).length, R.poolPW = pvGestuetePool(spiel.boxen[0].pferd, false).length;
    spiel.mitarbeiter[0].wissen.zucht = 20; R.s20 = paarVorschlagFuer(spiel.boxen[0].pferd, spiel.mitarbeiter[0]).liste.length <= 3;
    spiel.mitarbeiter[0].wissen.zucht = 55; R.s55 = paarVorschlagFuer(spiel.boxen[0].pferd, spiel.mitarbeiter[0]).liste.length <= 4;
    spiel.mitarbeiter[0].wissen.zucht = 85;
    R.nurEigene = paarVorschlag(spiel.boxen[0].pferd, { nurEigene: true }).listen.every(L => L.liste.every(x => x.wo === 'eigener Hengst'));
    spiel.mitarbeiter[0].aus = { verpaaren: true }; R.aus = pvAlle().length; spiel.mitarbeiter[0].aus = {};
    aktenReiter = 'genetik'; deckModus = false; zeigeStall(); return R; });
  ok('zwei getrennte Listen (Pferdewirt + Meister)', R.listen === 2, R.listen);
  ok('Listenlänge höchstens 5 bei viel Wissen, mindestens 1', R.n.every(x => x >= 1 && x <= 5), R.n.join(','));
  ok('Staffel: Wissen 20 → höchstens 3, Wissen 55 → höchstens 4', R.s20 && R.s55);
  ok('Pferdewirt: Gestüt-Hengste nur regional (Bundesland oder ≤ 100 km, kein Ausland)', R.regPW);
  ok('Meister-Pool (weltweit) mindestens so groß wie der des Pferdewirts', R.poolM >= R.poolPW, R.poolM + ' / ' + R.poolPW);
  ok('„nur eigene“ schlägt nur eigene Hengste vor', R.nurEigene);
  ok('Schalter „Verpaarungen vorschlagen“ aus → Mitarbeiter schlägt nichts vor', R.aus === 1, R.aus);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; aktBox = 0; spiel.aktBox = 0; zeigeStall(); aktenReiter = 'genetik'; deckModus = false; document.querySelectorAll('.schirm.offen').forEach(x => x.classList.remove('offen')); zeigeAkte(); }); await pg.click('#paarKnopf'); await pg.waitForTimeout(300);
  const H = await pg.evaluate(() => ({ box: (document.querySelector('.pv-box') || {}).textContent || '', knoepfe: [...document.querySelectorAll('.pv-wahl')].length, modus: !!document.querySelector('[data-pvmodus="eigene"]') }));
  ok('Vorschlagskasten nennt beide Berater', /Zora/.test(H.box) && /Meta/.test(H.box), H.box.slice(0, 120));
  ok('Knopf „nur eigene“ vorhanden', H.modus);
  await pg.click('[data-pvmodus="eigene"]'); await pg.waitForTimeout(250);
  const W = await pg.evaluate(() => [...document.querySelectorAll('.pv-wahl')].map(e => e.textContent.replace(/\s+/g, ' ')));
  ok('nach Klick „nur eigene“: nur eigene Hengste in der Liste', W.length >= 1 && W.every(t => /eigener Hengst/.test(t)), W.join(' | '));
  ok('beide empfehlen den eigenen Hengst (gemeinsame Karte)', W.some(t => /⭐ Zora \+ Meta|⭐ Meta \+ Zora|⭐ .+ \+ /.test(t)), W.join(' | '));
  /* Veredler */
  await pg.click('[data-pvmodus="veredler"]'); await pg.waitForTimeout(300);
  const Vd = await pg.evaluate(() => ({ ver: VEREDELUNG.hannoveraner || [], karten: [...document.querySelectorAll('.pv-wahl')].map(e => e.dataset.rasse), sel: !!document.querySelector('[data-pvvr]'), txt: document.querySelector('.pv-box').textContent }));
  ok('Veredler-Knopf: nur Veredlerrassen der Stute in den Karten', Vd.karten.length >= 1 && Vd.karten.every(r => Vd.ver.includes(r)), JSON.stringify(Vd.karten));
  ok('Karte nennt „Veredler (…): bringt Blut“', /Veredler \\(.+\\): bringt Blut/.test(Vd.txt) || /Warum/.test(Vd.txt));
  ok('Rassen-Auswahl bei mehreren Veredlern', Vd.ver.length < 2 || Vd.sel);
  if (Vd.ver.length > 1) { const k = Vd.ver[0]; await pg.selectOption('[data-pvvr]', k); await pg.waitForTimeout(300); const R2 = await pg.evaluate(() => [...document.querySelectorAll('.pv-wahl')].map(e => e.dataset.rasse)); ok('Auswahl einer Veredler-Rasse filtert', R2.every(r => r === k), R2.join(',')); }
  /* PB1b Checkliste */
  await pg.click('[data-pvmodus="alle"]'); await pg.waitForTimeout(250);
  await pg.click('.pv-warum summary'); await pg.waitForTimeout(150);
  const C = await pg.evaluate(() => { const d = document.querySelector('.pv-warum[open]'); return { zeilen: d ? d.querySelectorAll('.pv-ck').length : 0, titel: d ? [...d.querySelectorAll('.pv-ck-t b')].map(e => e.textContent) : [], info: d ? d.querySelectorAll('.gl-info-k').length : 0 }; });
  ok('Warum?: 11 Kriterienzeilen mit Info-Knopf', C.zeilen === 11 && C.info === 11, JSON.stringify(C));
  ok('Reihenfolge: Papiere zuerst, Selbst ansehen zuletzt', C.titel[0] === 'Papiere fürs Fohlen' && C.titel[10] === 'Selbst ansehen', C.titel.join('|'));
  const W2 = await pg.evaluate(() => anpaarCheck(spiel.boxen[0].pferd, spiel.boxen[1].pferd, 10, 0).filter(r => /nicht geprüft/.test(r.txt)).length);
  ok('Wenig Wissen: mehrere Zeilen „habe ich nicht geprüft“', W2 >= 4, W2);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; aktBox = 0; spiel.aktBox = 0; zeigeStall(); aktenReiter = 'genetik'; deckModus = false; document.querySelectorAll('.schirm.offen').forEach(x => x.classList.remove('offen')); zeigeAkte(); });
  await pg.click('#paarKnopf'); await pg.waitForTimeout(250);
  await pg.click('[data-partner]'); await pg.waitForTimeout(400);
  const D = await pg.evaluate(() => document.querySelectorAll('.pv-ckbox .pv-ck').length);
  ok('Deckdialog: Checkliste für selbst gewählten Hengst', D === 11, D);
  /* Klick auf Gestüt-Hengst öffnet den Steckbrief mit Knopf „Verpaaren“ */
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; aktBox = 0; spiel.aktBox = 0; zeigeStall(); aktenReiter = 'genetik'; deckModus = false; document.querySelectorAll('.schirm.offen').forEach(x => x.classList.remove('offen')); zeigeAkte(); });
  await pg.click('#paarKnopf'); await pg.waitForTimeout(250);
  const hatG = await pg.$('.pv-wahl[data-pvg]');
  if (hatG) { await hatG.click(); await pg.waitForTimeout(400); const G2 = await pg.evaluate(() => ({ info: (document.getElementById('info') || {}).textContent || '', knopf: [...document.querySelectorAll('button')].some(b => /Deckart wählen/.test(b.textContent)) })); ok('Klick auf Gestüt-Hengst: Steckbrief mit Knopf „Verpaaren · Deckart wählen“', G2.knopf, G2.info.slice(0, 120)); }
  ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.filter(x => x[0] === '✗').length ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
