// Rußung (Sooty) fest eingebaut (Dome 15.12.2026): 4 Stufen (1 sehr wenig, 2 leicht, 3 deutlich, 4 stark) aus der vererbten Anlage ex.russ, 5 Formen aus der vererbten Anlage ex.russV;
// Pferdebuch-Zeile mit Info-Knopf, Admin „Gene selbst wählen“, keine Rußung bei Rappen/Schimmeln/Roans/Doppel-Cream, Fohlen: weicher Verlauf nach Alter.
// Start (Windows): $env:NODE_PATH='C:\Users\dome_\werkzeug-node\pw\node_modules'; node tests/russung-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const errs = []; const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version\.json/.test(m.text())) errs.push(m.text()); });
  const L = [], ok = (n, c, x = '') => L.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + x));
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.admin = true;
    window.mk = (farbe, russ, v, alterJ) => { const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: alterJ || 8, name: 'R' + farbe, farbe }); p.id = 'rt-' + farbe; p.farbe = farbe; exVon(p); p.ex.aepfelA = 0; if (alterJ) p.gebTag = spiel.tag - 1; p.ex.russ = russ; if (v != null) p.ex.russV = v; return p; }; });

  // 1) Stufen aus der Anlage: Grenzen .35 / .5 / .65 / .85
  let r = await pg.evaluate(() => [.1, .34, .35, .49, .5, .64, .65, .84, .85, 1].map(x => { const p = mk('brauner', x), o = kopfOpt(p); return [russVon(p), o.russStufe, o.russInt]; }));
  const soll = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  ok('Brauner: Anlage .1–1 ergibt Stufen 0,0,1,1,2,2,3,3,4,4', r.every((x, i) => x[0] === soll[i]), JSON.stringify(r.map(x => x[0])));
  ok('kopfOpt: Stufe 0 ohne Rußung, Stufe 1–4 → russStufe 1, russInt 0–3', r.every((x, i) => soll[i] === 0 ? x[1] == null : x[1] === 1 && x[2] === soll[i] - 1), JSON.stringify(r));

  // 2) Form 1–5 aus ex.russV
  r = await pg.evaluate(() => [0, .19, .2, .39, .4, .6, .8, .99, 1].map(v => { const p = mk('brauner', .6, v); return kopfOpt(p).russVar; }));
  ok('Form: russV 0…1 ergibt russVar 0,0,1,1,2,3,4,4,4', JSON.stringify(r) === JSON.stringify([0, 0, 1, 1, 2, 3, 4, 4, 4]), JSON.stringify(r));

  // 3) keine Rußung: Rappe, Schimmel, Roan, Doppel-Cream, Dominant White
  r = await pg.evaluate(() => { const o = {}; for (const f of ['rappe', 'schimmel', 'bayroan', 'isabell']) { const p = mk(f, .9); o[f] = [russVon(p), kopfOpt(p).russStufe == null]; } return o; });
  ok('Rappe, Schimmel, Roan, Isabell (Doppel-Cream): keine Rußung', Object.values(r).every(x => x[0] === 0 && x[1]), JSON.stringify(r));
  /* Dome 15.12.2026: Was nicht belegt ist, ist auch nicht da – keine Rußung bei Gelbfalbe, Weißfalbe, Isabell/Cremello/Perlino (Creme-Gruppe); Anlage ex.russ bleibt */
  r = await pg.evaluate(() => { const o = {}; for (const f of ['gelbfalbe', 'weissfalbe', 'isabell', 'perlino']) { if (!FARBEN[f]) continue; const p = mk(f, .9); o[f] = [russVon(p), kopfOpt(p).russStufe == null, p.ex.russ]; } return o; });
  ok('Gelbfalbe, Weißfalbe, Isabell, Cremello, Perlino: keine Rußung, Anlage ex.russ bleibt erhalten', Object.keys(r).length >= 3 && Object.values(r).every(x => x[0] === 0 && x[1] && x[2] === .9), JSON.stringify(r));
  r = await pg.evaluate(() => ['fuchs', 'dfuchs', 'buckskin', 'palomino', 'dunkelbrauner', 'braunfalbe', 'mausfalbe', 'smokygrulla'].map(f => [f, russVon(mk(f, .6))]));
  ok('Fuchs, Dunkelfuchs, Buckskin, Palomino, Dunkelbrauner, Braunfalbe, Mausfalbe, Smoky Grulla: Rußung möglich', r.every(x => x[1] === 2), JSON.stringify(r));

  // 3b) Beine: Pferde ohne schwarzes Pigment (Fuchs-Grundlage ee) bekommen durch die Rußung keine schwarzen Beine, Rußton warmes Braun; Pferde mit Points behalten dunkle Beine (Dome 15.12.2026)
  r = await pg.evaluate(() => { const lum = h => { const m = /^#(..)(..)(..)$/.exec(h); return m ? (parseInt(m[1], 16) + parseInt(m[2], 16) + parseInt(m[3], 16)) / 3 : 255; }, o = {}; for (const f of ['palomino', 'fuchs', 'dfuchs', 'dunkelfuchs', 'rotfalbe', 'brauner', 'buckskin', 'dunkelbrauner']) { o[f] = []; for (const [st, ri] of [[1, 0], [1, 3], [2, 0], [3, 0]]) { const c = russStufeFarbe(FARBEN[f], { russStufe: st, russInt: ri, russVar: 0 }); o[f].push([c.points || null, Math.round(lum(c.russ))]); } } return o; });
  ok('Palomino, Fuchs, Dunkelfuchs, Rotfalbe: keine eigenen (dunklen) Beine, Rußton nicht schwarz (Helligkeit > 25)', ['palomino', 'fuchs', 'dfuchs', 'dunkelfuchs', 'rotfalbe'].every(f => r[f].every(x => x[0] === null && x[1] > 25)), JSON.stringify(r));
  ok('Brauner, Buckskin, Dunkelbrauner: dunkle Beine bleiben', ['brauner', 'buckskin', 'dunkelbrauner'].every(f => r[f].every(x => x[0] && /^#/.test(x[0]))), JSON.stringify(r));

  // 4) Zeichnung: Rußschicht (rv-) nur bei Rußung; Fohlenfell keine; Form/Stufe ändern das Bild
  r = await pg.evaluate(() => { const art = p => zeichnePferd(p.rasse, fb(p), { seed: 'rs', geschlecht: 'Stute', statisch: 1, alterStufe: p.gebTag != null && p.gebTag >= spiel.tag - 1 ? 'fohlen' : undefined, ...kopfOpt(p) }).svg, norm = s => s.replace(/(id="|url\(#|href="#)([^"')]*)/g, (m, a, b) => a + b.replace(/\d+/g, '')),
      mit = (p, ex) => { const q = JSON.parse(JSON.stringify(p)); Object.assign(q.ex, ex); return norm(art(q)); }, B = mk('brauner', .6, .1), F = mk('brauner', .75, null, .2), R = mk('rappe', .9), S = mk('schimmel', .9);
    const a = mit(B, {}), a0 = mit(B, { russ: .1 }), a4 = mit(B, { russ: .9 }), v5 = mit(B, { russV: .9 }), f1 = mit(F, {}), f0 = mit(F, { russ: .1 });
    return { mit: /id="rv-/.test(a), ohne: /id="rv-/.test(a0), fohlen: /id="rv-/.test(f1), fohlenGleich: f1 === f0, formen: a !== v5, stufen: a !== a4, rappe: /id="rv-/.test(art(R)), schimmel: /id="rv-/.test(art(S)) }; });
  ok('Zeichnung: Rußschicht nur bei Rußung (Stufe 2 ja, Anlage .1 nein)', r.mit && !r.ohne, JSON.stringify(r));
  ok('Fohlenfell: keine Rußung, Bild gleich wie ohne Anlage', !r.fohlen && r.fohlenGleich, JSON.stringify(r));
  ok('Form 1 ≠ Form 5, Stufe 2 ≠ Stufe 4', r.formen && r.stufen, JSON.stringify(r));
  ok('Rappe und Schimmel: keine Rußschicht', !r.rappe && !r.schimmel, JSON.stringify(r));

  // 5) Vererbung: russ und russV sind Anlagen mit Mittel der Eltern
  r = await pg.evaluate(() => { const E = EX_GRENZEN, m = (a, bb) => { const M = mk('brauner', a, a), V = mk('fuchs', bb, bb); let s = 0, sv = 0, n = 0; for (let i = 0; i < 600; i++) { const e1 = erben(M, V, x => exVon(x).russ, { min: 0, max: 1, schritt: .01, mut: .15 }), e2 = erben(M, V, x => anl(x, 'russV'), { min: 0, max: 1, schritt: .01, mut: .15 }); if (e1.wert != null && e2.wert != null && !/groß/i.test(e1.quelle + e2.quelle)) { s += e1.wert; sv += e2.wert; n++; } } return [s / n, sv / n]; };
    return { grenzen: !!E.russ && !!E.russV, name: /Form/.test(EX_NAME.russV), tief: m(.1, .1), hoch: m(.9, .9), seed: (() => { const p = mk('brauner', .5); delete p.ex.russV; const a = anl(p, 'russV'), c = anl({ ...p, ex: undefined, id: p.id }, 'russV'); return [a >= 0 && a <= 1, a === c]; })() };
  });
  ok('EX_GRENZEN.russV + Name vorhanden, Startwert je Pferd fest', r.grenzen && r.name && r.seed[0] && r.seed[1], JSON.stringify(r));
  ok('Vererbung: Eltern .1/.1 → Kinder ≈ .1, Eltern .9/.9 → Kinder ≈ .9 (russ und russV)', r.tief[0] < .25 && r.tief[1] < .25 && r.hoch[0] > .75 && r.hoch[1] > .75, JSON.stringify([r.tief, r.hoch]));

  // 6) Pferdebuch: Zeile „Rußung“ mit Info-Knopf (echte Klicks)
  await pg.evaluate(() => { const p = mk('brauner', .75, .5); p.pflege = erzeugePflege(p); ahnenFuellen(p); spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; const q = mk('rappe', .9); q.pflege = erzeugePflege(q); ahnenFuellen(q); spiel.boxen[1].pferd = q; spiel.boxen[1].tot = false;
    window.oeffne = i => { aktBox = i; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte(); }; });
  const farbeAuf = async () => { await pg.waitForTimeout(400); const o = await pg.evaluate(() => { const d = document.querySelector('#info details[data-merk="farbe"]'); return d ? d.open : null; }); if (o === false) await pg.click('#info details[data-merk="farbe"] > summary'); await pg.waitForTimeout(300); };
  await pg.evaluate(() => oeffne(0)); await farbeAuf();
  let t = await pg.evaluate(() => { const dt = [...document.querySelectorAll('#info details[data-merk="farbe"] dt')].find(x => /Rußung/.test(x.textContent)); return dt ? { dt: dt.textContent, dd: dt.nextElementSibling.textContent, info: !!dt.querySelector('.begriff-k') } : null; });
  ok('Pferdebuch → Farbe & Abzeichen: Zeile „Rußung“ mit Stufe und Form', !!t && /deutlich \(Stufe 3 von 4, Form 3 von 5\)/.test(t.dd), JSON.stringify(t));
  ok('Zeile hat Info-Knopf (rundes i)', !!t && t.info);
  if (t && t.info) { await pg.click('#info details[data-merk="farbe"] dt .begriff-k'); await pg.waitForTimeout(200);
    const sichtbar = await pg.evaluate(() => { const dt = [...document.querySelectorAll('#info details[data-merk="farbe"] dt')].find(x => /Rußung/.test(x.textContent)); const s = dt.querySelector('.begriff-txt'); return s && !s.hidden && /vier Stufen/.test(s.textContent); });
    ok('Klick auf i klappt den Info-Text auf', sichtbar); }
  await pg.evaluate(() => oeffne(1)); await farbeAuf();
  t = await pg.evaluate(() => !![...document.querySelectorAll('#info details[data-merk="farbe"] dt')].find(x => /Rußung/.test(x.textContent)));
  ok('Rappe: keine Zeile „Rußung“', !t);
  await pg.evaluate(() => { const q = mk('gelbfalbe', .9); q.pflege = erzeugePflege(q); ahnenFuellen(q); spiel.boxen[1].pferd = q; spiel.boxen[1].tot = false; }); await pg.evaluate(() => oeffne(1)); await farbeAuf();
  t = await pg.evaluate(() => !![...document.querySelectorAll('#info details[data-merk="farbe"] dt')].find(x => /Rußung/.test(x.textContent)));
  ok('Gelbfalbe: keine Zeile „Rußung“ im Pferdebuch', !t);

  // 7) Labor weiter „nicht testbar“
  r = await pg.evaluate(() => NICHT_TESTBAR.Sty);
  ok('Labor: Sooty weiter „kein Labortest bekannt“', /kein Labortest/.test(r), r);

  // 8) Admin „Gene selbst wählen“ (Enzyklopädie → Rasse): Rußung 1–4 und Form 1–5 per Klick
  await pg.evaluate(() => { zeigeRassen(); }); await pg.waitForTimeout(300);
  await pg.evaluate(() => { const k = document.querySelector('.rasse[data-id="hannoveraner"]'); k && k.click(); }); await pg.waitForTimeout(500);
  const gl = await pg.$('#genLaborAuf'); ok('Knopf „Gene selbst wählen“ da', !!gl);
  if (gl) { await pg.evaluate(() => { glFarbeSetzen('brauner'); }); await gl.click(); await pg.waitForTimeout(500);
    r = await pg.evaluate(() => [...document.querySelectorAll('[data-glex="russ"]')].map(x => x.textContent + (x.disabled ? ' (gesperrt)' : '')));
    ok('Rußung-Knöpfe: kein, 1 sehr wenig, 2 leicht, 3 deutlich, 4 stark', r.length === 5 && /kein/.test(r[0]) && /1 sehr wenig/.test(r[1]) && /2 leicht/.test(r[2]) && /3 deutlich/.test(r[3]) && /4 stark/.test(r[4]), JSON.stringify(r));
    ok('Brauner: 3 deutlich/4 stark gesperrt (ändern die Farbe), 1/2 frei', /gesperrt/.test(r[3]) && /gesperrt/.test(r[4]) && !/gesperrt/.test(r[1]) && !/gesperrt/.test(r[2]), JSON.stringify(r));
    ok('ohne Rußung keine Zeile „Form“', !(await pg.$('[data-glex="russV"]')));
    await pg.click('[data-glex="russ"][data-v="0.57"]'); await pg.waitForTimeout(300);
    r = await pg.evaluate(() => ({ russ: wahl.ex.russ, formen: document.querySelectorAll('[data-glex="russV"]').length, bild: /id="rv-/.test(document.getElementById('glBild').innerHTML) }));
    ok('Klick „2 leicht“: Anlage .57, Formen-Zeile erscheint, Vorschau mit Rußung', r.russ === .57 && r.formen === 5 && r.bild, JSON.stringify(r));
    const html1 = await pg.evaluate(() => document.getElementById('glBild').innerHTML.replace(/(id="|url\(#|href="#)([^"')]*)/g, (m, a, b) => a + b.replace(/\d+/g, '')));
    /* zufällige Startform: vorher auf Form 1 stellen, damit der Klick auf Form 4 sicher ein anderes Bild ergibt */
    await pg.click('[data-glex="russV"][data-v="0.1"]'); await pg.waitForTimeout(250);
    const html1b = await pg.evaluate(() => document.getElementById('glBild').innerHTML.replace(/(id="|url\(#|href="#)([^"')]*)/g, (m, a, b) => a + b.replace(/\d+/g, '')));
    await pg.click('[data-glex="russV"][data-v="0.7"]'); await pg.waitForTimeout(300);
    r = await pg.evaluate(() => ({ v: wahl.ex.russV, an: (document.querySelector('[data-glex="russV"].an') || {}).textContent, html: document.getElementById('glBild').innerHTML.replace(/(id="|url\(#|href="#)([^"')]*)/g, (m, a, b) => a + b.replace(/\d+/g, '')) }));
    ok('Klick Form „4“: russV .7, Knopf markiert, Bild ändert sich', r.v === .7 && r.an === '4' && r.html !== html1b, JSON.stringify([r.v, r.an]));
    await pg.click('[data-glex="russ"][data-v="0.15"]'); await pg.waitForTimeout(300);
    r = await pg.evaluate(() => ({ russ: wahl.ex.russ, formen: document.querySelectorAll('[data-glex="russV"]').length, bild: /id="rv-/.test(document.getElementById('glBild').innerHTML) }));
    ok('Klick „kein“: Rußung weg, Vorschau ohne Rußung', r.russ === .15 && r.formen === 0 && !r.bild, JSON.stringify(r));
    // Dunkelbrauner-Wahl: 3/4 frei
    await pg.evaluate(() => { glFarbeSetzen('dunkelbrauner'); glZeigen(); }); await pg.waitForTimeout(300);
    r = await pg.evaluate(() => [...document.querySelectorAll('[data-glex="russ"]')].map(x => x.disabled));
    ok('Dunkelbrauner gewählt: 3 deutlich/4 stark frei, kein/1/2 gesperrt', !r[3] && !r[4] && r[1] && r[2], JSON.stringify(r)); }

  // 8b) Admin: bei Gelbfalbe/Weißfalbe keine Rußungs-Knöpfe
  if (gl) { r = await pg.evaluate(() => { const o = {}; for (const f of ['gelbfalbe', 'weissfalbe', 'isabell', 'perlino', 'palomino']) { glFarbeSetzen(f); glZeigen(); o[f] = document.querySelectorAll('[data-glex="russ"]').length + document.querySelectorAll('[data-glex="russV"]').length * 100; } return o; });
    ok('Admin: Gelbfalbe/Weißfalbe/Isabell/Perlino ohne Rußungs-Knöpfe und Formzeile, Palomino mit', r.gelbfalbe === 0 && r.weissfalbe === 0 && r.isabell === 0 && r.perlino === 0 && r.palomino >= 5, JSON.stringify(r)); }

  // 9) nur Motor: App-Daten – Pferdebuch (sbDaten.russ) und Admin-Fenster „Pferd erschaffen“ (admingene.js)
  if (process.env.MOTOR) {
    r = await pg.evaluate(() => { const o = {}; o.sb = sbDaten(0).russ; o.sbRappe = sbDaten(1).russ; o.start = hgGenStart({ rasse: 'hannoveraner', farbe: 'brauner' }); let D = hgGenDaten(); const zl = D.zeilen.find(z => z.id === 'x-russ'); o.opts = zl ? zl.opts.map(x => x.t + (x.ok === false ? '(gesperrt)' : '')) : null; o.sty = D.gene.some(g => g.id === 'Sty'); o.form0 = !!D.zeilen.find(z => z.id === 'x-russv');
      hgGenKlick('ex', 'russ', '0.57'); D = hgGenDaten(); o.form1 = (D.zeilen.find(z => z.id === 'x-russv') || { opts: [] }).opts.length; o.bild = /id="rv-/.test(D.svg || D.bild || JSON.stringify(D).slice(0, 200000)); hgGenKlick('ex', 'russV', '0.7'); D = hgGenDaten(); o.an = ((D.zeilen.find(z => z.id === 'x-russv') || { opts: [] }).opts.find(x => x.an) || {}).t; return o; });
    ok('App-Daten Pferdebuch: sbDaten.russ „deutlich (Stufe 3 von 4, Form 3 von 5)“, Rappe leer', /deutlich \(Stufe 3 von 4, Form 3 von 5\)/.test(r.sb) && r.sbRappe === '', JSON.stringify([r.sb, r.sbRappe]));
    ok('App-Admin: Rußung 5 Knöpfe, Sty nicht mehr als Gen, Form-Zeile erst nach Stufe, Klick „2 leicht“ → Form 1–5, Klick Form „4“ markiert', r.opts && r.opts.length === 5 && /gesperrt/.test(r.opts[3]) && !r.sty && !r.form0 && r.form1 === 5 && r.an === '4' && r.bild, JSON.stringify(r));
  }
  ok('keine Seitenfehler', !errs.length, errs.slice(0, 3).join(' | '));
  // 5) Fohlen: Rußung läuft weich nach dem Alter hoch (Dome 15.12.2026): Neugeborenes 0, 3 Monate Stufe 1, 6 Monate Stufe 1–2, erwachsen voll; kein Abnehmen im Alter
  r = await pg.evaluate(() => { const at = (f, mon) => { const p = mk(f, .9); p.geb = true; p.gebTag = spiel.tag - Math.round(mon / 3 * tpj()); if (!p.geb) p.geb = 1; return p; };
    const o = {}; for (const f of ['buckskin', 'palomino']) o[f] = [0, 3, 6, 12, 24, 60].map(m => { const p = at(f, m), z = russZeichen(p), k = zeichnePferd('hannoveraner', f, { seed: 'a' + m, geschlecht: 'Stute', statisch: 1, alterStufe: m < 12 ? 'fohlen' : undefined, fohlenFell: m < 3 ? 1 : m < 6 ? (6 - m) / 3 : 0, ...kopfOpt(p) }).svg; return [russVon(p), /id="rv-/.test(k)]; });
    o.buch = (() => { const p = at('buckskin', 3); return russText(p); })(); return o; });
  const stufen = f => r[f].map(x => x[0]);
  ok('Buckskin/Palomino Fohlen: Stufe nach Alter 0 / 3 / 6 / 12 / 24 / 60 Monate = 0,1,2,3,4,4', ['buckskin', 'palomino'].every(f => JSON.stringify(stufen(f)) === '[0,1,2,3,4,4]'), JSON.stringify(r));
  ok('Zeichnung: Neugeborenes ohne Rußschicht, ab 3 Monaten mit', ['buckskin', 'palomino'].every(f => !r[f][0][1] && r[f].slice(1).every(x => x[1])), JSON.stringify(r));
  ok('Pferdebuch-Text beim 3 Monate alten Fohlen: Stufe 1', /Stufe 1 von 4/.test(r.buch), r.buch);
  console.log(L.join('\n')); await b.close(); process.exit(L.some(x => x.startsWith('✗')) ? 1 : 0);
})();
