// 22.12.2026 (Dome, Frage 264): Prüfung „Geprüfte Pferdehaltung“ – anmelden, zahlen, nach 4 Jahren wiederholen; Schild nur mit gültiger Prüfung.
// Start (im Repo-Ordner): NODE_PATH=<playwright> node tests/hofpruefung-test.js [Bilder-Ordner|-] [BxH]   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path'); const O = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null;
const [BW, BH] = (process.argv[3] || '1366x768').split('x').map(Number);
(async () => {
  const b = await chromium.launch(); const errs = []; const L = []; const ok = (n, c, x) => L.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const pg = await b.newPage({ viewport: { width: BW, height: BH } }); pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && /Pferdehaltung/.test(m.text())) errs.push(m.text()); });
  const bild = async n => { if (O) await pg.screenshot({ path: `${O}/${n}-${BW}x${BH}.png` }); };
  const hof = async () => { await pg.evaluate(() => { document.getElementById('dlg').hidden = true; zeigeHof('hof'); }); await pg.waitForTimeout(250); };
  const auf = async () => { await hof(); await pg.click('#pruefZeile'); await pg.waitForTimeout(250); };
  const gut = () => pg.evaluate(() => { spiel.boxen.forEach(x => { if (!x.pferd) return; const p = x.pferd; x.mistig = false; x.mistStufe = 0; x.hunger = x.durst = null; p.befunde = []; p.dreck = 0; p.pflege.huf = spiel.tag; p.pflege.gesundheit = 95; delete p.quarPflicht; }); const V = vetDaten(); V.auflage = null; V.vorfaelle = []; V.naechsteKontrolle = null; V.meldung = null; });
  const briefe = () => pg.evaluate(() => spiel.post.filter(x => /^Geprüfte Pferdehaltung/.test(x.betreff)).map(x => [x.betreff, x.text.replace(/<[^>]+>/g, ' '), x.typ]));
  try {
    await pg.goto('file://' + datei); await pg.waitForTimeout(500);
    await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
    await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
    let r = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; const f1 = freiStufe('hofpruefung'); spiel.frei.stufe = 2; const f2 = freiStufe('hofpruefung'); return { f1, f2 }; });
    ok('Freischaltung: Stufe 1 nein, Stufe 2 ja', !r.f1 && r.f2, JSON.stringify(r));
    await pg.evaluate(() => { spiel.stufenAn = false; spiel.tippsAus = true; spiel.admin = false; spiel.geld = 50000; spiel.einsteller = []; spiel.mitarbeiter = []; spiel.kursAnz = 0; delete spiel.hof.haftpflicht;
      ['Anna', 'Bella'].forEach((n, i) => { const P = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: 8, name: n }); P.pflege = erzeugePflege(P); werteErgaenzen(P); P.befunde = []; spiel.boxen[i].pferd = P; spiel.boxen[i].tot = false; }); });
    await gut(); await auf(); await bild('P1-offen'); let t = await pg.innerText('#dlgInhalt');
    ok('Fenster: Prüfliste mit Lücken (2 Pferde, keine Sachkunde, keine Haftpflicht), 180 €', /❌\s*Mindestens 3 Pferde/.test(t) && /❌\s*Sachkunde/.test(t) && /❌\s*Pferdehalter-Haftpflicht/.test(t) && /180/.test(t), t.slice(0, 500));
    await pg.click('#dlg .begriff-k'); ok('Info-Knopf klappt die Erklärung auf', /freiwillige Prüfung/.test(await pg.innerText('#dlgInhalt'))); await bild('P1b-info');
    r = await pg.evaluate(() => spiel.geld); await pg.click('#dlgKnoepfe button[data-txt="📅 Anmelden: übermorgen"]'); await pg.waitForTimeout(250); await bild('P2-angemeldet');
    let q = await pg.evaluate(() => ({ geld: spiel.geld, P: spiel.hof.pruefung, tag: spiel.tag, kal: [0, 1].flatMap(k => kalTermine(jzJetzt() + k)).filter(x => /Geprüfte/.test(x.text)).map(x => x.tag) }));
    ok('Anmelden: 180 € bezahlt, Termin in 2 Tagen, steht im Kalender', r - q.geld === 180 && q.P.termin === q.tag + 2 && q.kal[0] === q.tag + 2, JSON.stringify(q));
    await pg.click('#dlgKnoepfe button'); await auf(); await bild('P3-termin'); await pg.click('#dlgKnoepfe button[data-txt="Termin absagen"]'); await pg.waitForTimeout(200);
    ok('Absagen: Geld zurück, kein Termin', await pg.evaluate(g => spiel.geld === g && !spiel.hof.pruefung.termin, r));
    await pg.click('#dlgKnoepfe button'); await auf(); await pg.click('#dlgKnoepfe button[data-txt="📅 Anmelden: übermorgen"]');
    /* echte Nächte bis zum Termin: nicht bestanden */
    const nacht = () => pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.boxen.forEach(x => { if (x.pferd) { x.krippeVoll = true; x.mistig = false; x.wasserTag = spiel.tag; } }); naechsteNacht(); document.getElementById('dlg').hidden = true; });
    await nacht(); ok('Tag davor: noch kein Ergebnis', !(await briefe()).length); await nacht(); let B = await briefe();
    ok('am Termin: „nicht bestanden“ mit Mängelliste, kein Schild', B[0] && /nicht bestanden/.test(B[0][0]) && /3 Pferde/.test(B[0][1]) && /Haftpflicht/.test(B[0][1]) && B[0][2] === 'hofpruefung' && !(await pg.evaluate(() => pruefungGilt())), JSON.stringify(B));
    /* alles in Ordnung bringen → bestanden */
    await pg.evaluate(() => { const P = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: 9, name: 'Cora' }); P.pflege = erzeugePflege(P); werteErgaenzen(P); P.befunde = []; let x = spiel.boxen.find(x => !x.pferd); x.pferd = P; x.tot = false; spiel.kursAnz = 1; spiel.hof.haftpflicht = { ab: spiel.tag }; (spiel.gebaeude || []).forEach(g => { if (g.zustand != null) g.zustand = 90; }); });
    await gut(); await auf(); await bild('P4-alles-ok'); t = await pg.innerText('#dlgInhalt'); ok('zu großes Pferd in der 9-m²-Box: Punkt „Stall“ fehlt mit Namen', await pg.evaluate(() => { const p = spiel.boxen[0].pferd, a = p.stockmass; p.stockmass = 175; const x = pruefungPunkte().find(x => x.k === 'stall'); p.stockmass = a; return !x.ok && /Anna/.test(x.t); }));
    ok('frisch krank zählt nicht, nach 3 Tagen ohne Behandlung schon', await pg.evaluate(() => { const p = spiel.boxen[0].pferd, b = befundNeu(p, 'husten', 3, 'Test', 'du'), z = () => pruefungPunkte().find(x => x.k === 'zustand').ok; const a = z(); b.seit = spiel.tag - 3; b.inkub = 0; const c = z(); p.befunde = []; return a && !c; }));
    ok('Prüfliste jetzt vollständig ✅', !/❌/.test(t), t.slice(0, 600));
    await pg.click('#dlgKnoepfe button[data-txt="📅 Anmelden: übermorgen"]'); await nacht(); await gut(); await nacht(); B = await briefe();
    q = await pg.evaluate(() => ({ g: pruefungGilt(), d: spiel.hof.pruefung.bis - jzJetzt(), p: pruefungPunkte().filter(x => !x.ok).map(x => x.n + ': ' + x.t) }));
    ok('bestanden: Schild gilt 16 Jahreszeiten = 4 Jahre', /: bestanden/.test(B[0][0]) && q.g && q.d === 16, JSON.stringify([q, B[0]]));
    await auf(); await bild('P5-bestanden'); ok('gültig: keine neue Anmeldung nötig oder möglich', !(await pg.$('#dlgKnoepfe button[data-txt^="📅 Anmelden"]')));
    /* Brief per Klick öffnen */
    q = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; zeigeHof('post'); return spiel.post.find(x => /: bestanden/.test(x.betreff)).id; }); await pg.waitForTimeout(300); await pg.click(`[data-brief="${q}"]`);
    await pg.waitForTimeout(300); await bild('P6-brief');
    /* Ablauf: Erinnerung 2 Jz vorher, erneuern verlängert um 16, ohne Erneuern läuft es ab; Vorfall = weg */
    q = await pg.evaluate(() => { const P = spiel.hof.pruefung, R = {}, n = s => spiel.post.filter(x => x.betreff === 'Geprüfte Pferdehaltung: ' + s).length; const s0 = JSON.stringify(P);
      P.bis = jzJetzt() + 3; pruefungTag(); R.frueh = n('bald neue Prüfung'); P.bis = jzJetzt() + 2; pruefungTag(); pruefungTag(); R.erinnert = n('bald neue Prüfung'); R.kann = pruefungStand().kann;
      const bis = P.bis; R.an = pruefungAnmelden(spiel.tag + 2).ok; spiel.hof.pruefung.termin = spiel.tag; pruefungTag(); R.plus = spiel.hof.pruefung.bis - bis;
      spiel.hof.pruefung.bis = jzJetzt(); pruefungTag(); R.ab = n('Schild abgelaufen'); R.gilt = pruefungGilt();
      spiel.hof.pruefung = JSON.parse(s0); spiel.tag++; vetDaten().vorfaelle.push({ tag: spiel.tag, jz: jzJetzt(), hid: aktivHid(), text: 'Test', art: 'x' }); pruefungTag(); R.weg = n('Schild entzogen'); R.gilt2 = pruefungGilt(); return R; });
    ok('Erinnerung genau einmal, erneuern +16 Jz, Ablauf, Entzug bei Vorfall', q.frueh === 0 && q.erinnert === 1 && q.kann && q.an && q.plus === 16 && q.ab === 1 && !q.gilt && q.weg === 1 && !q.gilt2, JSON.stringify(q));
    q = await pg.evaluate(() => { spiel.geld = -1950; return pruefungAnmelden(spiel.tag + 2); }); ok('zu wenig Geld: keine Anmeldung', !q.ok && /180/.test(q.text));
    ok('keine Seitenfehler', !errs.length, errs.join(' | '));
  } catch (e) { ok('Ablauf', false, e.message.split('\n').slice(0, 3).join(' ')); await bild('FEHLER'); }
  console.log(L.join('\n')); await b.close(); process.exit(L.some(x => x.startsWith('✗')) ? 1 : 0);
})();
