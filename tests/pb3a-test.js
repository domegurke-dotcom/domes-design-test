// PB3a (Etappe PW8): Trainer in jedem Stall anstellbar, Eignungsurteil nach Wissen, Schwerpunkt-Übernahme. Start: node tests/pb3a-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; spiel.tutorial = false;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, n, r) => ({ id, typ, name: n, w: false, wissen: { ...x0.wissen, ruecken: r, verhalten: 40 }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const mk = (rasse, n, id) => { const q = neuesPferd({ rasse, geschlecht: 'Stute', alter: 9, name: n, id }); q.pflege = erzeugePflege(q); werteErgaenzen(q); return q; };
    R.arten = stallarten().join(','); R.frei = ['bereiter', 'renntrainer', 'westerntrainer'].map(t => maVerfuegbar(t));
    R.ohneStaelle = !MA_TYP.bereiter.staelle && !MA_TYP.renntrainer.staelle && !MA_TYP.westerntrainer.staelle;
    const q = mk('hannoveraner', 'Hanna', 'h1'); spiel.boxen[0].pferd = q;
    const U = r => { const m = ma('b' + r, 'bereiter', 'Bea', r); maErgaenzen(m); return eignungsUrteil(q, m); };
    const u10 = U(10), u40 = U(40), u70 = U(70); R.texte = [u10.text, u40.text, u70.text];
    R.stufen = !/Auffällig/.test(u10.text) && /Auffällig/.test(u40.text) && /Auffällig/.test(u70.text); R.name = /Hanna/.test(u70.text) && !!DISZ[u70.k];
    R.gleich = U(70).k === u70.k && U(70).text === u70.text;
    /* Prüfen: Brief + einmal */
    const B = ma('b1', 'bereiter', 'Bea', 70); spiel.mitarbeiter = [B]; maErgaenzen(B); spiel.post = []; eignungPruefen(q, B);
    const br = (spiel.post || []).find(x => /Eignung: Hanna/.test(x.betreff)); R.brief = !!br; R.aktion = !!(br && br.aktion && br.aktion.typ === 'disz-eignung'); R.pe = !!q.eignung && q.eignung.g === (br && br.aktion && br.aktion.g);
    const n1 = spiel.post.length; eignungPruefen(q, B); R.einmal = spiel.post.length === n1;
    q.eignung.jz -= 5; eignungPruefen(q, B); R.nachJahr = spiel.post.length === n1 + 1;
    B.aus = { diszeignung: true }; q.eignung.jz -= 9; const n2 = spiel.post.length; eignungPruefen(q, B); R.aus = spiel.post.length === n2; delete B.aus;
    spiel.tutorial = true; q.eignung.jz -= 9; eignungPruefen(q, B); R.tut = spiel.post.length === n2; spiel.tutorial = false;
    /* Übernehmen */
    const br2 = [...spiel.post].reverse().find(x => /Eignung: Hanna/.test(x.betreff) && x.aktion); R.hatAktion2 = !!br2;
    if (br2) { const g = br2.aktion.g; briefAktionAus({ dataset: { baktion: 'de-ja', bid: br2.id } }, br2, br2.aktion, () => { }); R.uebernommen = q.schwerpunkt === g && /Schwerpunkt/.test(br2.aktion.antwort || ''); R.g = g; }
    const ueb = Object.keys(REITER_DISZ[q.schwerpunkt || 'dressur'].ueb)[0]; R.faktor = schwerpunktF(q, ueb) === 1.1 && schwerpunktF(q, 'ausritt_xx') === 1;
    const q2 = mk('hannoveraner', 'Zweit', 'h2'); R.ohneSchwerpunkt = schwerpunktF(q2, ueb) === 1;
    /* Western-Hinweis */
    let west = null; for (const r of ['quarter', 'paint', 'appaloosa']) { if (!PROFIL[r]) continue; for (let i = 0; i < 6 && !west; i++) { const w = mk(r, 'Wy' + i, 'w' + r + i), Bm = ma('bw', 'bereiter', 'Bea', 70); spiel.mitarbeiter = [Bm]; const u = eignungsUrteil(w, Bm); if (u && u.west) west = { w, r, u }; } }
    R.west = !!west; if (west) { const WT = ma('wt', 'westerntrainer', 'Willi', 50); spiel.mitarbeiter = [ma('bw', 'bereiter', 'Bea', 70), WT]; spiel.mitarbeiter.forEach(maErgaenzen); R.westMit = !eignungsUrteil(west.w, spiel.mitarbeiter[0]).west; R.westTxt = /Spezialreitweisen/.test(west.u.text); }
    /* Renntrainer und Westerntrainer bekommen ein Urteil */
    const RT = ma('rt', 'renntrainer', 'Rolf', 70); maErgaenzen(RT); const vb = mk('vollblut', 'Blitz', 'v1'); const ur = eignungsUrteil(vb, RT); R.renn = !!ur && /Rennen|Galopp|Trab|Pass|Rennpferd/.test(ur.text);
    const WT2 = ma('wt2', 'westerntrainer', 'Willi', 70); maErgaenzen(WT2); R.westUrteil = !!eignungsUrteil(mk('quarter', 'Q', 'q1'), WT2);
    /* Nacht mit Bereiter ohne Ausbildungsstall */
    try { spiel.mitarbeiter = [B]; maErgaenzen(B); spiel.post = []; q.eignung = null; naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = e.message; }
    return R; });
  ok('Pension-Hof: Bereiter, Renntrainer und Westerntrainer anstellbar', R.frei.every(Boolean) && R.ohneStaelle, R.arten + ' ' + JSON.stringify(R.frei));
  ok('Urteil wird mit Wissen genauer (Grund ab Grundkenntnisse)', R.stufen, JSON.stringify(R.texte)); ok('Urteil nennt Pferd und Disziplin', R.name); ok('Urteil ist stabil (kein Würfeln)', R.gleich);
  ok('Brief mit Eignung', R.brief); ok('… mit Übernehmen-Knopf', R.aktion); ok('… Eignung am Pferd gemerkt', R.pe); ok('nur einmal je Jahr', R.einmal); ok('nach einem Jahr neu', R.nachJahr); ok('Aufgabe aus = kein Urteil', R.aus); ok('Tutorial: kein Urteil', R.tut);
  ok('Übernehmen setzt Schwerpunkt', R.uebernommen, JSON.stringify(R)); ok('Schwerpunkt: Übungen ×1,1', R.faktor); ok('ohne Schwerpunkt ×1', R.ohneSchwerpunkt);
  ok('Western-Talent wird erkannt (Bereiter)', R.west); ok('… mit Hinweis auf Spezialreitweisen', R.westTxt); ok('… nicht mehr, wenn ein Westerntrainer da ist', R.westMit);
  ok('Renntrainer gibt ein Urteil', R.renn); ok('Westerntrainer gibt ein Urteil', R.westUrteil); ok('Eine ganze Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
