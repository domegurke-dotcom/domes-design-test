// Traber-Jährlingsauktionen (10.12.2026, Dome „kaufen + verkaufen“): Derby-Auktion Berlin-Mariendorf (Sommer), Arqana Trot Deauville und Lexington Selected (Herbst)
// Anmeldung per Brief mit echten Klicks, Vorauswahl (Impfung, DNA-Test), Versteigerung mit Provision/Rückkauf/Rückflug, Kauf im Pferdemarkt mit Käufergebühr und Import
// Start (PowerShell): $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/jaehrlingsauktion-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const brief = async (name, knopf) => { await pg.evaluate(n => { document.getElementById('dlg').hidden = true; const p = spiel.boxen.find(b => b.pferd && b.pferd.name === n).pferd; briefFenster(spiel.post.find(x => x.aktion && x.aktion.typ === 'stAuk' && x.aktion.pid === p.id).id); }, name); await pg.waitForTimeout(150); await pg.click('#dlg [data-baktion="' + knopf + '"]'); await pg.waitForTimeout(120); };
  await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = false; spiel.stufenAn = false; spiel.geld = 400000;
    window.bisTag = (s, t) => { for (let i = 0; i < 200 && !(datum().s === s && datum().t === t); i++) spiel.tag++; };
    window.jung = (rasse, name, g, impf) => { const p = neuesPferd({ rasse, geschlecht: g, alter: 1, name }); p.anteile = { [rasse]: 100 }; p.papiere = true; p.geb = { j: datum().j - 1, s: datum().s }; /* genau 1 Jahr alt */ p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); p.pflege.gesundheit = 100; p.gekauftTag = -99; if (impf) { p.gi = 2; impfGeben(p); } else { p.gi = 0; p.pflege.impf = -999; } return p; };
    window.inBox = (i, p) => { while (spiel.boxen.length <= i + 4) spiel.boxen.push({ pferd: null }); const bx = spiel.boxen[i]; bx.pferd = p; bx.tot = false; delete bx.fohlen; return bx; };
    spiel.boxen.forEach(bx => { bx.pferd = null; delete bx.fohlen; });
    bisTag(0, 1);   /* Frühling: Anmeldung für die Derby-Auktion im Sommer */
    inBox(0, jung('traber', 'Blitz', 'Hengst', true)); inBox(1, jung('traber', 'Funke', 'Stute', false));
    spiel.post = []; stutenAuktionTag();
  });
  const an = await pg.evaluate(() => { const br = spiel.post.find(x => x.aktion && x.aktion.typ === 'stAuk' && x.aktion.pid === spiel.boxen[0].pferd.id); return { da: !!br, von: br && br.von, betreff: br && br.betreff, text: br ? br.text.replace(/<[^>]+>/g, '') : '', n: spiel.post.filter(x => x.aktion && x.aktion.typ === 'stAuk').length }; });
  ok('Frühling: Anmeldebrief der Derby-Auktion für Traber-Jährlinge (auch Hengste)', an.da && an.von === 'Derby-Auktion Berlin-Mariendorf' && /Jährlingsauktion/.test(an.betreff) && an.n === 2, JSON.stringify({ von: an.von, b: an.betreff, n: an.n }));
  ok('Brief nennt Impfpflicht nach TRO und keine Regel „garantiert tragend“', /Influenza und Herpes/.test(an.text) && !/garantiert tragend/.test(an.text) && /7 % Marktgebühr/.test(an.text), an.text.slice(0, 220));
  const g0 = await pg.evaluate(() => spiel.geld);
  await brief('Blitz', 'sta-ja'); await brief('Funke', 'sta-ja');
  const t1 = await pg.evaluate(g0 => { const p = spiel.boxen[0].pferd; return { st: p.stAuk && p.stAuk.st, minus: g0 - spiel.geld, sperre: abgabeSperre(p, spiel.boxen[0], true) }; }, g0);
  ok('Klick „Anmelden“ zweimal: je 250 € Nenngeld', t1.st === 'angemeldet' && t1.minus === 500, JSON.stringify(t1));
  ok('Angemeldeter Jährling ist für andere Verkäufe gesperrt', /Zur Auktion angemeldet/.test(t1.sperre), t1.sperre);
  const va = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const g = spiel.geld; spiel.post = []; bisTag(1, 1); stutenAuktionTag(); const B = spiel.boxen[0].pferd, F = spiel.boxen[1].pferd;
    return { B: B.stAuk && B.stAuk.st, F: !!F.stAuk, minus: g - spiel.geld, briefe: spiel.post.map(x => x.betreff + ': ' + (x.text || '').replace(/<[^>]+>/g, '')).join(' || ') }; });
  ok('Vorauswahl: geimpfter Jährling zugelassen (Fahrt 300 €), ungeimpfter bekommt Absage mit Grund', va.B === 'zugelassen' && !va.F && va.minus === 300 && /Absage für Funke/.test(va.briefe) && /Impfschutz/.test(va.briefe) && /ihn|sie/.test(va.briefe), va.briefe.slice(0, 260));
  const au = await pg.evaluate(() => { bisTag(1, tpj()); const B = spiel.boxen[0].pferd, w = verkaufsWert(B), g = spiel.geld; spiel.post = [];
    const r0 = Math.random; Math.random = () => 0.5; try { stutenAuktionTag(); } finally { Math.random = r0; }
    const preis = Math.max(500, Math.round(w * (0.7 + 0.5 * 1.1) * 9.6 / 100) * 100), prov = Math.round(preis * 0.07);
    return { plus: spiel.geld - g, soll: preis - prov, preis, leer: !spiel.boxen[0].pferd, briefe: spiel.post.map(x => x.betreff + ': ' + (x.text || '').replace(/<[^>]+>/g, '')).join(' || ') }; });
  ok('Derby-Auktion: Zuschlag (geeicht auf den echten Schnitt) minus 7 % Provision', au.leer && au.plus === au.soll && au.preis >= 5000, `plus ${au.plus}, soll ${au.soll}, Zuschlag ${au.preis}`);
  ok('Verkaufsbrief „Jährlingsauktion: Blitz verkauft“', /Jährlingsauktion: Blitz verkauft/.test(au.briefe), au.briefe.slice(0, 200));
  /* Herbst: Arqana (Rückkauf 2,5 %) und Lexington (DNA-Test Pflicht, Flug 13.000 €, Rückflug bei Rücknahme) */
  await pg.evaluate(() => { spiel.post = []; bisTag(1, 1); spiel.boxen.forEach(bx => { bx.pferd = null; }); inBox(0, jung('franztraber', 'Étoile', 'Stute', true)); inBox(1, jung('standardbred', 'Yankee', 'Hengst', true)); inBox(2, jung('standardbred', 'Dixie', 'Stute', true)); (spiel.boxen[1].pferd.tests = spiel.boxen[1].pferd.tests || {}).abst = { tag: spiel.tag }; stutenAuktionTag(); });
  const hb = await pg.evaluate(() => spiel.post.filter(x => x.aktion && x.aktion.typ === 'stAuk').map(x => x.von));
  ok('Sommer: Briefe von Arqana Trot und Lexington Selected Sales Co.', hb.includes('Arqana Trot') && hb.filter(v => v === 'Lexington Selected Sales Co.').length === 2, hb.join(', '));
  const abst = await pg.evaluate(() => testGemacht(spiel.boxen[1].pferd, 'abst'));
  if (!abst) await pg.evaluate(() => { const p = spiel.boxen[1].pferd; const k = Object.keys(LABOR_TESTS).find(x => x === 'abst'); (p.tests = p.tests || {})[k] = { tag: spiel.tag }; p.gentests = p.gentests || {}; p.gentests.abst = spiel.tag; });
  const abst2 = await pg.evaluate(() => testGemacht(spiel.boxen[1].pferd, 'abst'));
  /* Étoile mit hohem Mindestpreis, Yankee und Dixie ohne */
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const p = spiel.boxen[0].pferd; briefFenster(spiel.post.find(x => x.aktion && x.aktion.typ === 'stAuk' && x.aktion.pid === p.id).id); }); await pg.waitForTimeout(150);
  const letzte = await pg.$$eval('#dlg select[id^="stMin-"] option', o => o[o.length - 1].value); await pg.selectOption('#dlg select[id^="stMin-"]', letzte); await pg.click('#dlg [data-baktion="sta-ja"]'); await pg.waitForTimeout(120);
  await brief('Yankee', 'sta-ja'); await brief('Dixie', 'sta-ja');
  const hv = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const g = spiel.geld; spiel.post = []; bisTag(2, 1); stutenAuktionTag(); const E = spiel.boxen[0].pferd, Y = spiel.boxen[1].pferd, D = spiel.boxen[2].pferd;
    return { E: E.stAuk && E.stAuk.st, Y: Y.stAuk && Y.stAuk.st, D: !!D.stAuk, minus: g - spiel.geld, briefe: spiel.post.map(x => x.betreff + ': ' + (x.text || '').replace(/<[^>]+>/g, '')).join(' || ') }; });
  ok('Lexington: ohne DNA-Abstammungstest Absage, mit Test zugelassen (Flug 13.000 €, Arqana Fahrt 1.200 €)', abst2 && hv.Y === 'zugelassen' && !hv.D && /DNA-Abstammungsnachweis/.test(hv.briefe) && hv.E === 'zugelassen' && hv.minus === 14200, JSON.stringify({ abst2, E: hv.E, Y: hv.Y, D: hv.D, minus: hv.minus }) + ' ' + hv.briefe.slice(0, 200));
  const hx = await pg.evaluate(() => { bisTag(2, tpj()); const E = spiel.boxen[0].pferd, Y = spiel.boxen[1].pferd, wE = verkaufsWert(E), wY = verkaufsWert(Y), g = spiel.geld; spiel.post = [];
    const r0 = Math.random; Math.random = () => 0.5; try { stutenAuktionTag(); } finally { Math.random = r0; }
    const pE = Math.max(500, Math.round(wE * 1.25 * 14.4 / 100) * 100), pY = Math.max(500, Math.round(wY * 1.25 * 20.5 / 100) * 100), provY = Math.max(740, Math.round(pY * 0.06));
    return { plus: spiel.geld - g, soll: -Math.round(pE * 0.025) + pY - provY, eDa: !!spiel.boxen[0].pferd, yWeg: !spiel.boxen[1].pferd, pE, pY, briefe: spiel.post.map(x => x.betreff + ': ' + (x.text || '').replace(/<[^>]+>/g, '')).join(' || ') }; });
  ok('Arqana: unter Mindestpreis zurückgekauft (2,5 % vom Höchstgebot), Lexington verkauft (6 %, mindestens 800 $)', hx.eDa && hx.yWeg && hx.plus === hx.soll && /zurückgenommen/.test(hx.briefe), `plus ${hx.plus}, soll ${hx.soll}, Arqana ${hx.pE}, Lexington ${hx.pY}`);
  /* Kauf im Pferdemarkt (Herbst): Lose der Traber-Auktionen */
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.markt = null; zeigeMarkt(null); }); await pg.waitForTimeout(200);
  const kach = await pg.evaluate(() => { const k = document.querySelector('[data-mb="stuten"]'); return k ? { an: !k.disabled, txt: k.textContent } : null; });
  ok('Kachel „Stuten- und Jährlingsauktion“ im Herbst aktiv', kach && kach.an && /Jährlingsauktion/.test(kach.txt.split(String.fromCharCode(173)).join('')), JSON.stringify(kach));
  const lose = await pg.evaluate(() => { const L = stutenLose().filter(a => ST_AUK[a.stute].jg); const ger = L.map(a => a.pferd.geschlecht); return { n: L.length, arten: [...new Set(L.map(a => a.stute))].sort().join(','), rassen: [...new Set(L.map(a => a.pferd.rasse))].sort().join(','), jung: L.every(a => alterJZ(a.pferd) >= 4 && alterJZ(a.pferd) <= 7), beide: ger.includes('Hengst') && ger.includes('Stute'), leer: L.every(a => !a.pferd.traechtig), schnitt: Math.round(L.reduce((s, a) => s + a.wert, 0) / Math.max(1, L.length)) }; });
  ok('Herbst-Angebot: Jährlinge (Hengste und Stuten) von Arqana, Åby, Lexington und Harrisburg', lose.n >= 4 && lose.arten === 'franztraber,standardbred,standardbred_hb,traber_aby' && lose.rassen === 'franztraber,standardbred,traber' && lose.jung && lose.beide && lose.leer, JSON.stringify(lose));
  await pg.click('[data-mb="stuten"]'); await pg.waitForTimeout(300);
  const kauf = await pg.evaluate(() => { const a = stutenLose().find(x => x.stute === 'standardbred'); a.fuehrt = 'du'; a.duGeboten = true; a.duMax = a.gebot; a.hid = aktivHid(); const g = spiel.geld, n = a.pferd.name;
    bisTag(3, 1); spiel.post = []; auktionsEnde(); const bx = spiel.boxen.find(b => b.pferd && b.pferd.name === n);
    return { minus: g - spiel.geld, soll: a.gebot + Math.round(a.gebot * 0.0025) + 13000 + Math.round((a.gebot + 13000) * 0.19), da: !!bx, gebot: a.gebot }; });
  ok('Kauf in Lexington: Gebot + 0,25 % + Import (13.000 € Flug + 19 % Einfuhrumsatzsteuer)', kauf.da && kauf.minus === kauf.soll, JSON.stringify(kauf));
  const zus = await pg.evaluate(() => { const r = {}; ["standardbred_hb", "traber_aby"].forEach(k => { spiel.markt = null; bisTag(2, 1); const a = stutenLose().find(x => x.stute === k); if (!a) return; a.fuehrt = "du"; a.duGeboten = true; a.duMax = a.gebot; a.hid = aktivHid(); const g = spiel.geld, n = a.pferd.name, A = ST_AUK[k];
    bisTag(3, 1); spiel.post = []; auktionsEnde(); const bx = spiel.boxen.find(b => b.pferd && b.pferd.name === n); r[k] = { da: !!bx, rasse: bx && bx.pferd.rasse, minus: g - spiel.geld, soll: a.gebot + Math.round(a.gebot * (A.kaeufer || 0)) + (A.import ? A.import + Math.round((a.gebot + A.import) * 0.19) : 0) + (A.fahrtKauf || 0), von: (spiel.post.find(x => /Zuschlag/.test(x.betreff)) || {}).von }; if (bx) bx.pferd = null; }); r.nurKauf = !stBasis(jung("traber", "Sven", "Hengst", true), ST_AUK.traber_aby, jzJetzt()); return r; });
  ok("Harrisburg: Standardbred gekauft, Gebot + Import (Flug + 19 % EUSt)", zus.standardbred_hb && zus.standardbred_hb.da && zus.standardbred_hb.rasse === "standardbred" && zus.standardbred_hb.minus === zus.standardbred_hb.soll, JSON.stringify(zus.standardbred_hb));
  ok("Åby: Traber gekauft, Gebot + 5 % + Fahrt 900 €; dort kein Verkauf", zus.traber_aby && zus.traber_aby.da && zus.traber_aby.rasse === "traber" && zus.traber_aby.minus === zus.traber_aby.soll && zus.nurKauf, JSON.stringify(zus.traber_aby));
  ok('keine Seitenfehler', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); const f = out.filter(x => x.startsWith('✗')).length; if (f) console.log('Fehler', f);
  await b.close(); process.exit(f ? 1 : 0);
})();
