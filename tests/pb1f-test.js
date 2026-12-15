// PB1f (Etappe PW4, 15.12.2026): Vorführen üben. Start: node tests/pb1f-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.evaluate(() => { const h = document.getElementById('hinweisBlase'); if (h) h.remove(); }); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const mk = (name, g, alter, id, nerv) => { const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: g, alter, name, id }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P); if (nerv != null) { P.werte.charakter = P.werte.charakter || {}; P.werte.charakter.nerven = nerv; } return P; };
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: true, wissen: { ...x0.wissen, zucht: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    spiel.mitarbeiter = [ma('pz', 'pferdewirt', 85, 'Zora')];
    const nerv = mk('Nervi', 'Stute', 6, 'n1', 10), ruhig = mk('Ruhi', 'Stute', 6, 'r1', 90);
    R.a0 = [vfueA0(nerv), vfueA0(ruhig)]; R.wirkt = vfueA0(nerv) > vfueA0(ruhig) + 0.2;
    nerv.vfue = { w: 100, l: spiel.tag, n: 7 }; ruhig.vfue = { w: 100, l: spiel.tag, n: 7 };
    R.gewinn = [vfuePk(nerv, null), vfuePk(ruhig, null)]; R.nervGroesser = R.gewinn[0] > R.gewinn[1];
    const wort0 = (() => { delete nerv.vfue; return vfueWort(nerv); })(); R.wort0 = wort0; nerv.vfue = { w: 100, l: spiel.tag }; R.wort1 = vfueWort(nerv);
    /* Fohlen mit Mutter */
    const mu = mk('Mama', 'Stute', 8, 'm1', 10), fo = mk('Fohli', 'Hengst', 0, 'f1', 50); fo.alter = 0; spiel.boxen[0].pferd = mu; spiel.boxen[0].fohlen = fo; fo.gebTag = spiel.tag - tpj() * 2;
    delete mu.vfue; delete fo.vfue; const kalt = vfuePk(fo); mu.vfue = { w: 100, l: spiel.tag }; const mitMu = vfuePk(fo); R.mutter = mitMu > kalt; R.mutterWert = [kalt, mitMu];
    delete mu.vfue; delete fo.vfue;
    /* Übung nach Anmeldung */
    const S = mk('Stina', 'Stute', 8, 's1', 20); spiel.boxen[1].pferd = S; spiel.turniere = [{ art: 'stutenschau', tag: spiel.tag + 12, name: 'Stutenschau Test', nennung: [{ pid: 's1' }], pruef: [{ zb: 'schau' }] }];
    spiel.boxen[0].pferd = null; spiel.boxen[0].fohlen = null; spiel.post = [];
    vfueTag(); R.w1 = vfueW(S); for (let i = 0; i < 7; i++) { spiel.tag++; vfueTag(); } R.w8 = vfueW(S);
    R.brief = (spiel.post || []).some(x => /Vorführen geübt/.test(x.betreff));
    const zt = zbTagesEinfluss(S); R.tag = zt.L.some(x => /vorbereitet/.test(x));
    /* Verfall */
    spiel.turniere = []; S.vfue.hand = false; const wvor = vfueW(S); for (let i = 0; i < 25; i++) { spiel.tag++; vfueTag(); } R.verfall = vfueW(S) < wvor;
    /* Aufgabe aus */
    const T = mk('Tina', 'Stute', 8, 't1', 20); spiel.boxen[2].pferd = T; T.vfue = { w: 0, l: 0, hand: true }; spiel.mitarbeiter[0].aus = { vorfuehren: true }; vfueTag(); R.aus = vfueW(T) === 0; delete spiel.mitarbeiter[0].aus; vfueTag(); R.an = vfueW(T) > 0;
    /* Kapazität */
    spiel.boxen.forEach((bx, i) => { if (i > 1 && i < 6) bx.pferd = null; }); const viele = []; for (let i = 0; i < 5; i++) { const P = mk('V' + i, 'Stute', 8, 'v' + i, 20); P.vfue = { w: 0, l: 0, hand: true }; spiel.boxen[i + 2] = spiel.boxen[i + 2] || { ...spiel.boxen[2] }; if (spiel.boxen[i + 2]) spiel.boxen[i + 2].pferd = P; viele.push(P); }
    R.geuebt = viele.filter(P => vfueW(P) > 0).length; vfueTag(); R.geuebt2 = viele.filter(P => vfueW(P) > 0).length; R.kap = maKapazitaet(spiel.mitarbeiter[0]);
    /* Karte + Knopf mit echtem Klick */
    const K = mk('Karte', 'Stute', 8, 'k1', 20); spiel.boxen[0].pferd = K; aktBox = 0; spiel.aktBox = 0; zeigeStall(); aktenReiter = 'ausbildung'; aktenModus = 'steckbrief'; document.querySelectorAll('.schirm.offen').forEach(x => x.classList.remove('offen')); zeigeAkte();
    return R; });
  ok('Nervöses Pferd ist ohne Übung aufgeregter als ruhiges', R.wirkt, JSON.stringify(R.a0));
  ok('Übung hilft dem nervösen Pferd mehr', R.nervGroesser, JSON.stringify(R.gewinn));
  ok('Worte: ungeübt aufgeregt → ruhig an der Hand', /aufgeregt/.test(R.wort0) && /ruhig an der Hand/.test(R.wort1), R.wort0 + ' | ' + R.wort1);
  ok('Fohlen: geübte Mutterstute wirkt mit', R.mutter, JSON.stringify(R.mutterWert));
  ok('Übung nach Anmeldung beginnt von selbst', R.w1 > 0, R.w1);
  ok('Nach einer Woche gut geübt + Abschlussbrief', R.w8 >= 80 && R.brief, R.w8 + ' ' + R.brief);
  ok('Schautag-Einfluss nennt Vorbereitung', R.tag);
  ok('Geübtes lässt nach', R.verfall);
  ok('Aufgabe aus: keine Übung, wieder an: Übung', R.aus && R.an);
  ok('Kapazität begrenzt die Pferde je Tag', R.kap > 0 && R.geuebt2 <= R.kap + 1, JSON.stringify([R.geuebt, R.geuebt2, R.kap]));
  const T = await pg.evaluate(() => document.body.textContent); ok('Ausbildung zeigt die Karte „Vorführen“', /Vorführen/.test(T) && await pg.evaluate(() => !!document.querySelector('[data-vfue]')));
  await pg.evaluate(() => { document.querySelector('[data-vfue]').click(); }); const h = await pg.evaluate(() => !!(spiel.boxen[0].pferd.vfue && spiel.boxen[0].pferd.vfue.hand)); ok('Knopf „Üben lassen“ startet von Hand', h);
  ok('Ausbildung zeigt Balken für Vorführen', !!process.env.MOTOR || await pg.evaluate(() => document.querySelectorAll('[data-vfue]').length && !!document.querySelector('[data-vfue]').closest('.klasse').querySelector('.balken')));
  ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
