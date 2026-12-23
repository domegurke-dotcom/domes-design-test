// 23.12.2026 – Ausrüstung A1: Bestand je Pferd und Hof, einmalige Übernahme alter Spielstände.
// Start: node tests/ausruestung-test.js (MOTOR=1 = App-Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && /Ausrüstung/.test(m.text())) errs.push(m.text()); });
  await pg.goto('file://' + (process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos', { position: { x: 30, y: 20 } }); await pg.waitForTimeout(500); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x))); };
  const N = await pg.evaluate(() => ({ v: spiel.ausrV, a: Object.keys(spiel.ausruestung), l: arHof().liste.length }));
  ok('neues Spiel: nichts geschenkt, keine Übernahme mehr offen', N.v === 1 && N.l === 0 && !N.a.includes('sattel'), N);
  /* alten Spielstand nachbauen */
  const vor = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; const E = spiel.einsteller = spiel.einsteller || [];
    const neu = (i, rasse, id, geritten, x) => { const p = neuesPferd({ rasse, geschlecht: 'Stute', alter: geritten ? 9 : 2, name: id, id }); p.pflege = erzeugePflege(p); werteErgaenzen(p); skalaErgaenzen(p); p.anreiten = p.einreiten = geritten ? 100 : 0; p.erfolge = []; Object.assign(p, x || {}); spiel.boxen[i].pferd = p; return p; };
    neu(0, 'hannoveraner', 'spring', true, { erfolge: [{ disz: 'springen', stufe: 1, platz: 2, tag: 1 }] });
    neu(1, 'isi', 'toelt', true, { schwerpunkt: 'gangpferde' });
    neu(2, 'quarter', 'rein', true, { schwerpunktD: 'reining' });
    neu(3, 'hannoveraner', 'jung', false);
    neu(4, 'hannoveraner', 'pension', true, { einsteller: 'e1' });
    delete spiel.ausrV; delete spiel.ausr; spiel.boxen.forEach(b => { if (b.pferd) delete b.pferd.ausr; });
    Object.assign(spiel.ausruestung, { sattel: true, trense: true, decke: true, schabracke: false, gamaschen: false });
    speichern(); speichernJetzt(); return spiel.geld;
  });
  const lade = async () => { await pg.reload(); await pg.waitForTimeout(1200); return pg.evaluate(() => { const o = { geld: spiel.geld, v: spiel.ausrV, l: arHof().liste, a: spiel.ausruestung, P: {} }; spiel.boxen.forEach(b => { if (b.pferd) o.P[b.pferd.name] = b.pferd.ausr || null; }); return o; }); };
  const A = await lade();
  ok('Geld unverändert', A.geld === vor, [vor, A.geld]);
  ok('gerittene Pferde: Sattel der Hauptdisziplin, passend, und Trense', A.P.spring.saettel[0].s === 'springen' && A.P.toelt.saettel[0].s === 'gang' && A.P.rein.saettel[0].s === 'reining' && ['spring', 'toelt', 'rein'].every(k => A.P[k].saettel.length === 1 && A.P[k].saettel[0].pass && A.P[k].trense.kl === 0), A.P);
  ok('nicht gerittenes Jungpferd und Pensionspferd bekommen nichts', !A.P.jung && !A.P.pension, A.P);
  ok('Gekauftes bleibt als „einfach“ im Hofbestand', A.l.map(x => x.s || x.k).join() === 'vielseitigkeit,trense,abschwitz' && A.l.every(x => x.kl === 0) && A.a.halfter && A.a.sattel === undefined, A);
  const B = await lade(); ok('zweimal laden ändert nichts', JSON.stringify(A) === JSON.stringify(B), [A, B]);
  /* zweiter Hof: eigener Bestand */
  const H = await pg.evaluate(() => ({ feld: HOF_FELDER.includes('ausr'), gr: [100, 130, 145, 165, 175].map(h => AR_GR[arGr({ stockmass: h })]).join(), dreier: Object.values(AR_SATTEL).concat(Object.values(AR_TEIL)).every(x => x.preis.length === 3 && x.preis[0] < x.preis[1] && x.preis[1] < x.preis[2]) }));
  ok('Bestand je Hof, Größen, drei Preisklassen', H.feld && H.gr === 'Shetty,Pony,Cob,Full,Extra Full' && H.dreier, H);
  ok('keine Seitenfehler', !errs.length, errs);
  console.log(rot ? `${rot} rot` : 'alles grün'); await b.close(); process.exit(rot ? 1 : 0);
})();
