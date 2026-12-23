// 23.12.2026 – Ausrüstung A4: Sattelzeug beim Pferdekauf und -verkauf, dazu Turnier-Nennung und Bereiter ohne Sattel.
// Start: node tests/ausruestung-kauf-test.js (MOTOR=1 = App-Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); pg.setDefaultTimeout(6000); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load|Fetch API/.test(m.text())) errs.push(m.text()); });
  await pg.addInitScript(() => localStorage.setItem('zuchtstall-ausruestung', '1'));
  await pg.goto('file://' + (process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos', { position: { x: 30, y: 20 } }); await pg.waitForTimeout(500); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x))); };
  const A = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 90000;
    const z = { n: 0, drin: 0, dazu: 0, ohne: 0, jung: 0 }, H = {}; for (let i = 0; i < 160; i++) { const h = privatPferd('pt' + i, zufall('pt' + i)); z.n++; const a = h.arZub; if (!a) { z.ohne++; H.ohne = H.ohne || h; } else if (a.dazu) { z.dazu++; H.dazu = H.dazu || h; } else { z.drin++; H.drin = H.drin || h; } if (a && alterJZ(h) < 16) z.jung++; }
    const kauf = (h, q, i) => { const p = JSON.parse(JSON.stringify(h)); delete p.preis; p.pflege = erzeugePflege(p); spiel.boxen[i].pferd = p; spiel.boxen[i].tot = false; akuUebernehmen(p, h, q); return p; };
    const n0 = arHof().liste.length, d = kauf(H.drin, 'Privat', 0), e = kauf(H.dazu, 'Privat', 1), br = spiel.post.find(x => x.aktion && x.aktion.typ === 'arDazu'), au = kauf({ ...H.ohne, id: 'auk' }, 'Auktion', 2), hof = arHof().liste.slice(n0);
    const r = { z, txt: ['drin', 'dazu', 'ohne'].map(k => arKaufTxt('Privat', H[k])), hae: arKaufTxt('Händler', H.ohne), drin: d.ausr, rest: 'arZub' in d, vorher: e.ausr || null, brief: !!br, html: br && briefAktionHTML(br), hof, au: au.ausr || null };
    const g = spiel.geld; window.dialog = () => { }; briefAktionAus({ dataset: { baktion: 'ar-ja' } }, br, br.aktion, () => { }); r.kosten = g - spiel.geld; r.soll = H.dazu.arZub.preis; r.nach = e.ausr; r.offen = briefOffen(br); briefAktionAus({ dataset: { baktion: 'ar-ja' } }, br, br.aktion, () => { }); r.doppelt = g - spiel.geld; return r;
  });
  ok('Privat: teils im Preis, teils gegen Aufpreis, teils ohne; nie bei Jungpferden', A.z.drin > 5 && A.z.dazu > 5 && A.z.ohne > 5 && !A.z.jung, A.z);
  ok('steht vorher in der Anzeige', /im Preis dabei/.test(A.txt[0]) && /zusätzlich/.test(A.txt[1]) && /ohne Sattel/.test(A.txt[2]) && /keine dabei/.test(A.hae), A.txt);
  ok('im Preis: Sattel (muss angepasst werden) und Trense kommen mit', A.drin && A.drin.saettel.length === 1 && !A.drin.saettel[0].pass && !!A.drin.trense && !A.rest, A.drin);
  ok('gegen Aufpreis: erst per Brief, Preis stimmt, nur einmal', !A.vorher && A.brief && /Sattel und Trense kaufen/.test(A.html) && A.kosten === A.soll && A.nach.saettel.length === 1 && !A.offen && A.doppelt === A.soll, A);
  ok('Auktion: Abschwitzdecke für den Hof, kein Sattel', A.hof.length === 1 && A.hof[0].k === 'abschwitz' && !A.au, [A.hof, A.au]);
  const V = await pg.evaluate(() => {
    const p = spiel.boxen[0].pferd, q = spiel.boxen[1].pferd, t = zubehoerTeile(p), w0 = verkaufsWert(p); p.zubehoerMit = true; const w1 = verkaufsWert(p), n0 = arHof().liste.length; archivieren(p); const n1 = arHof().liste.length; spiel.boxen[0].pferd = null;
    archivieren(q); const n2 = arHof().liste.length; spiel.boxen[1].pferd = null; return { t, w: w1 - w0, summe: t.reduce((a, x) => a + x[1], 0), mit: n1 - n0, da: n2 - n1, ausr: q.ausr || null };
  });
  ok('Verkauf: mitgeben erhöht den Wert, sonst bleibt alles im Hofbestand', V.t.length === 2 && V.w === V.summe && V.w > 0 && V.mit === 0 && V.da === 2 && !V.ausr, V);
  const T = await pg.evaluate(() => {
    const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Luna', id: 'Luna' }); p.pflege = erzeugePflege(p); werteErgaenzen(p); skalaErgaenzen(p); p.anreiten = p.einreiten = 100; p.befunde = []; p.impfung = p.impf = spiel.tag; spiel.boxen[0].pferd = p; const o = {}, alt = geimpft; window.geimpft = () => true;
    const K = turnierKalender(); let t, P; for (const x of K) { if (x.tag <= spiel.tag) continue; const y = x.pruef.find(z => z.disz === 'dressur' && z.stufe === 0 && !z.zb && !z.fohlenschau); if (y) { t = x; P = y; break; } }
    if (!P) return { kein: true }; o.ohne = nennSperre(p, t, P); o.sicht = arTurnierOffen(o.ohne); arKauf('sattel', 'dressur', 0, 'Luna'); arKauf('teil', 'trense', 0, 'Luna'); o.mit = nennSperre(p, t, P); window.geimpft = alt;
    spiel.extern = [{ ort: 'ausbildung', pferd: { ...p, id: 'x', ausr: null } }]; o.ext = arNennSperre(spiel.extern[0].pferd, P); spiel.extern = [];
    delete p.ausr; const mb = window.maBoxen; window.maBoxen = () => [0]; const n = spiel.post.length; arBereiterHinweis(); arBereiterHinweis(); window.maBoxen = mb; o.briefe = spiel.post.length - n; o.b = spiel.post.find(x => /Sattelzeug fehlt/.test(x.betreff || x.titel || JSON.stringify(x))); o.b = !!o.b; return o;
  });
  ok('Nennung: ohne Sattel gesperrt, aber sichtbar; mit Dressursattel frei', !T.kein && /englischen Sattel und eine Trense/.test(T.ohne) && T.sicht && !/Sattel|Trense/.test(T.mit), T);
  ok('fremder Ausbildungsstall ausgenommen; Bereiter-Hinweis höchstens einmal je Jahreszeit', !T.ext && T.briefe === 1 && T.b, T);
  ok('keine Seitenfehler', !errs.length, errs); console.log(rot ? `${rot} rot` : 'alles grün'); await b.close(); process.exit(rot ? 1 : 0);
})();
