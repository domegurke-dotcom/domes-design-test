// Etappe PW1 (Dome 10.12.2026): Pferdewirt Pferdezucht schlägt im Fenster „Verpaaren mit …“ passende Hengste vor, der Spieler entscheidet per Klick.
// Start: node tests/pw1-verpaarung-test.js   (MOTOR=1 prüft den Motor der App; BILDER_ORDNER=<Scratchpad> speichert Bilder)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const bild = async n => { if (process.env.BILDER_ORDNER) await pg.screenshot({ path: path.join(process.env.BILDER_ORDNER, (process.env.MOTOR ? 'motor-' : '') + n + '.png') }); };
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const auf = () => pg.evaluate(() => { document.getElementById('dlg').hidden = true; while (datum().s > 1) spiel.tag++; aktBox = 0; spiel.aktBox = 0; zeigeStall(); aktenReiter = 'genetik'; deckModus = false; document.querySelectorAll('.schirm.offen').forEach(x => x.classList.remove('offen')); zeigeAkte(); });
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const mk = (name, g, alter, rasse) => { const P = neuesPferd({ rasse, geschlecht: g, alter, name }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P); return P; };
    spiel.boxen[0].pferd = mk('Stina', 'Stute', 8, 'hannoveraner'); spiel.boxen[1].pferd = mk('Bruno', 'Hengst', 9, 'hannoveraner'); spiel.boxen[2].pferd = mk('Fjordi', 'Hengst', 9, 'fjord'); });
  // 1. ohne Pferdewirt: Hinweis
  await auf(); await pg.click('#paarKnopf'); await pg.waitForTimeout(200);
  ok('Ohne Pferdewirt: grauer Hinweis „Pferdewirt Pferdezucht könnte …“', await pg.$eval('.pv-leer', e => /Pferdewirt Pferdezucht/.test(e.textContent)).catch(() => false));
  ok('Ohne Pferdewirt: keine Vorschläge', !(await pg.$('.pv-wahl')));
  await pg.click('.pv-leer .gl-info-k').catch(() => {}); await pg.waitForTimeout(150);
  ok('Info-Knopf erklärt den Verpaarungsvorschlag', await pg.evaluate(() => [...document.querySelectorAll('.pv-leer .begriff-txt')].some(e => !e.hidden && /Inzucht/.test(e.textContent))));
  await bild('pw1-ohne');
  // 2. Pferdewirt mit viel Wissen
  await pg.evaluate(() => { const x0 = bewerber('pferdewirt')[0]; const m = { id: 'pz1', typ: 'pferdewirt', name: 'Zora', w: true, wissen: { ...x0.wissen, zucht: 85 }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null }; (spiel.mitarbeiter = spiel.mitarbeiter || []).push(m); });
  await auf(); await pg.click('#paarKnopf'); await pg.waitForTimeout(200);
  const V = await pg.evaluate(() => [...document.querySelectorAll('.pv-wahl')].map(e => e.textContent.replace(/\s+/g, ' ')));
  ok('Mit Pferdewirt: Vorschlagskasten mit Name', await pg.$eval('.pv-box', e => /Vorschlag von Zora/.test(e.textContent)).catch(() => false));
  ok('1 bis 5 Vorschläge (Staffel 3/4/5)', V.length >= 1 && V.length <= 5, V.length);
  ok('Jeder Vorschlag hat Gründe (✔)', V.every(t => /✔/.test(t)), V.join(' | '));
  ok('Fjord-Hengst (Mischling ohne Papiere) nicht unter den Vorschlägen', !V.some(t => /Fjordi/.test(t)), V.join(' | '));
  { const E = await pg.evaluate(() => paarVorschlag(spiel.boxen[0].pferd, { nurEigene: true }).liste.map(x => x.q.name + ':' + x.gut.join('/'))); ok('Eigener Hannoveraner Bruno wird (bei „nur eigene“) vorgeschlagen', E.some(t => /Bruno/.test(t) && /keine Decktaxe/.test(t)), E.join(' | ')); }
  await bild('pw1-vorschlag');
  // 3. Klick auf Vorschlag öffnet den Hengst wie in der Liste
  await pg.click('.pv-wahl'); await pg.waitForTimeout(250);
  ok('Klick auf Vorschlag öffnet den Hengst zum Verpaaren', await pg.evaluate(() => !document.getElementById('dlg').hidden && /Verpaaren|Decktaxe|decken/i.test(document.getElementById('dlg').textContent)));
  await bild('pw1-klick');
  // 4. Inzucht: Sohn der Stute als einziger eigener Hengst
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const S = spiel.boxen[0].pferd, B = spiel.boxen[1].pferd; const f = geburt(spiel.boxen[0], B, true); f.geschlecht = 'Hengst'; f.name = 'Sohnemann'; f.alter = 5; spiel.boxen[3].pferd = f; spiel.boxen[0].fohlen = null; delete S.traechtig; f.geb = { j: datum().j - 5, s: 0 }; f.gebTag = spiel.tag - 5 * 4 * tpj(); });
  const ins = await pg.evaluate(() => { const L = paarVorschlag(spiel.boxen[0].pferd).liste; return L.map(x => x.q.name + ':' + x.warn.join('/')); });
  ok('Sohn der Stute wird nicht empfohlen (Inzucht)', !ins.some(t => /^Sohnemann:$/.test(t)), ins.join(' | '));
  // 5. wenig Wissen: Hinweis zum Körperbau
  await pg.evaluate(() => { spiel.mitarbeiter.find(m => m.id === 'pz1').wissen.zucht = 15; });
  await auf(); await pg.click('#paarKnopf'); await pg.waitForTimeout(200);
  ok('Wenig Wissen: sagt, dass er den Körperbau nicht verglichen hat', await pg.$eval('.pv-box', e => /Körperbau kenne ich mich noch nicht/.test(e.textContent)).catch(() => false));
  // 6. Winter: Deckstation zu, eigener Hengst trotzdem
  await pg.evaluate(() => { spiel.mitarbeiter.find(m => m.id === 'pz1').wissen.zucht = 85; while (datum().s !== 3) spiel.tag++; });
  ok('Im Winter nur eigene Hengste vorgeschlagen', await pg.evaluate(() => paarVorschlag(spiel.boxen[0].pferd).liste.every(x => x.wo === 'eigener Hengst')));
  ok('Keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.filter(x => x[0] === '✗').length ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
