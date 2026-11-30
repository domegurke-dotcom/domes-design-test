// 30.11.2026 (Dome, Etappe 2D-A): Stallwahl im 2D-Spiel – Liste der echten Ausbildungsställe mit Filtern, Gründe, Hinbringen. MOTOR=1 prüft den Motor.
// Start: NODE_PATH=<playwright> node tests/ausbildungsstall-2d-test.js [BxH] [Bilderordner]
const { chromium } = require('playwright'); const path = require('path');
const [W, H] = (process.argv[2] || '390x844').split('x').map(Number), BILD = process.argv[3] || null;
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W < 1000 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const foto = async n => { if (BILD) await pg.screenshot({ path: path.join(BILD, `${process.env.MOTOR ? 'motor-' : ''}${n}-${W}x${H}.png`) }); };
  await pg.goto('file:///' + datei.split(String.fromCharCode(92)).join('/')); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.admin = true; spiel.geld = 100000;
    const mk = (name, alter) => { const p = neuesPferd({ rein: true, rasse: 'hannoveraner', geschlecht: 'Wallach', alter, name }); p.pflege = erzeugePflege(p); p.pflege.gesundheit = 100; try { impfGeben(p); } catch (e) { } return p; };
    spiel.boxen[0].pferd = mk('Bruno', 6); spiel.boxen[1].pferd = mk('Fohlen', 1);
    window.__zeigeAkte = () => { aktBox = 0; spiel.aktBox = 0; zeigeSchirm(null); aktenModus = 'steckbrief'; aktenReiter = 'steckbrief'; zeigeStall(); zeigeTag(); }; window.__zeigeAkte(); });
  ok('Es gibt Ausbildungsställe (Daten geladen)', await pg.evaluate(() => AUSB_ST.length > 100), '' + await pg.evaluate(() => AUSB_ST.length));
  // Einstieg: Pferdebuch → Orte → Ausbildungsstall (direkt über die Funktion des Ort-Knopfs wie im Spiel)
  await pg.evaluate(() => { const p = spiel.boxen[0].pferd, box = spiel.boxen[0]; ausbStallDialog([{ p, box }], (stId) => { window.__gewaehlt = stId; }); });
  await pg.waitForTimeout(300);
  ok('Dialog „Ausbildungsstall wählen“ mit Liste', await pg.evaluate(() => /Ausbildungsstall wählen/.test(document.getElementById('dlgInhalt').innerText) && document.querySelectorAll('.aw-zeile').length >= 10));
  ok('Zeilen zeigen Entfernung, Preis und Fahrt', await pg.evaluate(() => /km/.test(document.querySelector('.aw-zeile').innerText) && /Tag/.test(document.querySelector('.aw-zeile').innerText) && /Fahrt/.test(document.querySelector('.aw-zeile').innerText)));
  ok('„In diesen Stall“ ist ohne Auswahl gesperrt', await pg.evaluate(() => { const k = [...document.querySelectorAll('#dlgKnoepfe button')].find(x => /In diesen Stall/.test(x.textContent)); return !!k && k.disabled; }));
  await foto('ausb2d-liste');
  // Filter Disziplin Dressur
  const n0 = await pg.evaluate(() => AUSB_ST.length);
  await pg.selectOption('#awD', 'dressur'); await pg.waitForTimeout(200);
  const nD = await pg.evaluate(() => AUSB_ST.filter(s => s.d === 'dressur').length), zeigD = await pg.evaluate(() => /(\d+) Ställe/.exec(document.getElementById('dlgInhalt').innerText));
  ok('Filter Dressur zeigt nur Dressurställe', zeigD && +zeigD[1] === nD && await pg.evaluate(() => [...document.querySelectorAll('.aw-d')].every(e => e.textContent === 'Dressur')), JSON.stringify(zeigD && zeigD[1]) + ' von ' + nD);
  await pg.selectOption('#awS', '3'); await pg.waitForTimeout(200);
  ok('Filter Sterne ★★★ wirkt zusätzlich', await pg.evaluate(() => [...document.querySelectorAll('.aw-st')].every(e => e.textContent === '★★★') && document.querySelectorAll('.aw-zeile').length > 0));
  // Stall antippen (ersten, der Bruno nimmt) → Details + Knopf aktiv
  const id = await pg.evaluate(() => { const L = [...document.querySelectorAll('.aw-zeile:not(.nein)')]; return L.length ? L[0].dataset.aws : null; });
  ok('Es gibt einen Stall, der Bruno nimmt', !!id);
  await pg.click(`.aw-zeile[data-aws="${id}"]`); await pg.waitForTimeout(200);
  ok('Details zum Stall erscheinen', await pg.evaluate(() => /je Tag/.test(document.querySelector('.aw-det').innerText)));
  ok('„In diesen Stall“ ist jetzt aktiv', await pg.evaluate(() => { const k = [...document.querySelectorAll('#dlgKnoepfe button')].find(x => /In diesen Stall/.test(x.textContent)); return !!k && !k.disabled; }));
  await foto('ausb2d-details');
  await pg.evaluate(() => [...document.querySelectorAll('#dlgKnoepfe button')].find(x => /In diesen Stall/.test(x.textContent)).click()); await pg.waitForTimeout(200);
  ok('Auswahl wird an den Aufrufer übergeben', await pg.evaluate((i) => window.__gewaehlt === i, id));
  // Ablehnungsgrund: Fohlen (zu jung) – Ställe zeigen ✖ mit Grund
  await pg.evaluate(() => { const p = spiel.boxen[1].pferd, box = spiel.boxen[1]; ausbStallDialog([{ p, box }], () => { }); }); await pg.waitForTimeout(250);
  ok('Zu junges Pferd: alle Ställe zeigen ✖ mit Grund', await pg.evaluate(() => { const Z = [...document.querySelectorAll('.aw-zeile')]; return Z.length > 0 && Z.every(z => z.classList.contains('nein') && /zu jung/.test(z.innerText)); }));
  await foto('ausb2d-nein');
  ok('Mit abgelehntem Pferd bleibt „In diesen Stall“ gesperrt', await pg.evaluate(() => { document.querySelector('.aw-zeile').click(); const k = [...document.querySelectorAll('#dlgKnoepfe button')].find(x => /In diesen Stall/.test(x.textContent)); return !!k && k.disabled; }));
  // Echter Weg: Hinbringen über ausbSchicken (Geld, Pferd weg, Stall gesetzt)
  const r = await pg.evaluate((i) => { const p = spiel.boxen[0].pferd, g0 = spiel.geld; const R = ausbSchicken(p, spiel.boxen[0], i); return { ok: R.ok, text: R.text, geld: g0 - spiel.geld, extern: (spiel.extern || []).some(e => e.ort === 'ausbildung' && e.stall && e.stall.id === i || (e.ort === 'ausbildung' && e.stallN)) }; }, id);
  ok('Hinbringen klappt: Pferd ist im gewählten Stall', r.ok && r.extern, JSON.stringify(r));
  // Mehrfach (Anhänger): zwei Pferde, Gründe je Pferd
  await pg.evaluate(() => { const mk = (name) => { const p = neuesPferd({ rein: true, rasse: 'hannoveraner', geschlecht: 'Stute', alter: 6, name }); p.pflege = erzeugePflege(p); p.pflege.gesundheit = 100; try { impfGeben(p); } catch (e) { } return p; }; spiel.boxen[2].pferd = mk('Anna'); spiel.boxen[3].pferd = mk('Berta'); spiel.boxen[3].pferd.pflege.gesundheit = 40;
    ausbStallDialog([{ p: spiel.boxen[2].pferd, box: spiel.boxen[2] }, { p: spiel.boxen[3].pferd, box: spiel.boxen[3] }], () => { }); }); await pg.waitForTimeout(250);
  ok('Mehrere Pferde: Grund steht mit Pferdenamen (Berta zu schwach)', await pg.evaluate(() => /Berta<?\/?b?>?:? ?.*zu schwach|Berta.*zu schwach/s.test(document.querySelector('.aw-liste').innerText)));
  // Echter Klickweg: Anhänger → Ausbildungsstall → Pferd wählen → Losfahren → Stallwahl → Hinbringen
  await pg.evaluate(() => { document.getElementById("dlg").hidden = true; spiel.extern = []; spiel.boxen[0].pferd = null; const p = neuesPferd({ rein: true, rasse: "hannoveraner", geschlecht: "Wallach", alter: 6, name: "Carlo" }); p.pflege = erzeugePflege(p); p.pflege.gesundheit = 100; try { impfGeben(p); } catch (e) { } spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; aktBox = 0; zeigeSchirm(null); zeigeStall(); zeigeTag(); anhZiel = "ausbildung"; anhAuswahl = new Set(); zeigeAnhaenger(); });
  await pg.waitForTimeout(300);
  const keys = await pg.evaluate(() => anhKandidaten("ausbildung").map(x => x.key + ":" + x.p.name));
  ok("Anhänger-Liste zeigt Carlo für den Ausbildungsstall", keys.some(k => /Carlo/.test(k)), JSON.stringify(keys));
  await pg.evaluate(() => { const k = anhKandidaten("ausbildung").find(x => x.p.name === "Carlo"); anhAuswahl = new Set([k.key]); zeigeAnhaenger(); });
  await pg.evaluate(() => document.getElementById("anhLos").click()); await pg.waitForTimeout(300);
  ok("„Losfahren“ öffnet die Stallwahl (nicht den Pauschal-Dialog)", await pg.evaluate(() => /Ausbildungsstall wählen/.test(document.getElementById("dlgInhalt").innerText)));
  const id2 = await pg.evaluate(() => { const L = [...document.querySelectorAll(".aw-zeile:not(.nein)")]; return L.length ? L[0].dataset.aws : null; });
  await pg.click(`.aw-zeile[data-aws="${id2}"]`); await pg.evaluate(() => [...document.querySelectorAll("#dlgKnoepfe button")].find(x => /In diesen Stall/.test(x.textContent)).click()); await pg.waitForTimeout(500);
  ok("Carlo ist danach im Ausbildungsstall (Box leer, außer Haus)", await pg.evaluate(() => (spiel.extern || []).some(e => e.ort === "ausbildung" && e.pferd && e.pferd.name === "Carlo")));
  ok("Meldung nennt den Stall", await pg.evaluate(() => /ist im Stall/.test(document.body.innerText)));
  await foto("ausb2d-fertig");
  ok('keine Seitenfehler', errs.length === 0, errs.join(';'));
  R.forEach(l => console.log(l)); await b.close(); process.exit(R.some(l => l[0] === '✗') ? 1 : 0); })();
