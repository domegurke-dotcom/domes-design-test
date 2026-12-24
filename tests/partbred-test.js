// Partbred-AT (29.11.2026): Österreichischer Partbred-Araber (ÖAZV) als Kreuzungsrasse – Zuordnung der Fohlen (mind. 25 % Araberblut), Zuchtbuch, Körung/HLP, Zeichnung, Pferdebuch, Enzyklopädie.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/partbred-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version.json/.test(m.text())) errs.push(m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false;
    const o = {}, mk = (rasse, g, farbe) => { const p = neuesPferd({ rasse, geschlecht: g, alter: 8, name: rasse + g, farbe, rein: true }); p.pflege = erzeugePflege(p); werteErgaenzen(p); return p; };
    o.rasse = !!rasseById('partbred') && rasseName('partbred');
    o.zu = [rasseZuordnen({ partbred: 100 }), rasseZuordnen({ partbred: 50, hannoveraner: 50 }), rasseZuordnen({ partbred: 50, araber: 50 }), rasseZuordnen({ partbred: 25, hannoveraner: 75 }), rasseZuordnen({ partbred: 50, haflinger: 50 }), rasseZuordnen({ hannoveraner: 50, araber: 50 }), rasseZuordnen({ partbred: 50, quarter: 50 })];
    const e = mk('partbred', 'Stute'); o.sm = e.zielStockmass || smVon(e); o.zb = !!VERBAND.partbred && VERBAND.partbred.v; o.stufen = VERBAND.partbred.stufen.map(s => s.n).join('/');
    o.koer = HENGST.partbred && [HENGST.partbred.note, HENGST.partbred.lp.note, HENGST.partbred.lp.ab].join(',');
    o.markt = []; for (let i = 0; i < 200; i++) { const p = neuesPferd({ rasse: 'partbred', geschlecht: 'Stute', alter: 5, name: 'M' + i, plaetze: Array(8).fill('partbred') }); o.markt.push(p.farbe); }
    o.farbVielfalt = new Set(o.markt).size;
    o.sms = []; for (let i = 0; i < 100; i++) { const p = neuesPferd({ rasse: 'partbred', geschlecht: 'Stute', alter: 8, name: 'S' + i }); o.sms.push(p.zielStockmass || p.stockmass || 0); }
    o.smMin = Math.min(...o.sms); o.smMax = Math.max(...o.sms);
    try { const svg = zeichnePferd(e.rasse, fb(e), {}); o.svg = svg && svg.svg ? svg.svg.length : 0; } catch (x) { o.svg = 'Fehler ' + x.message; }
    o.preis = RASSE_PREIS.partbred; o.mw = Math.round(marktwert(e));
    spiel.boxen[0].pferd = e; spiel.boxen[0].tot = false; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte();
    o.buch = /Partbred-Araber/.test(document.getElementById('info').textContent);
    o.enz = typeof zrRasseZusatz === 'function' ? /25 %/.test(zrRasseZusatz('partbred') || '') : 'keine Fkt';
    /* 23.12.2026: Größe, Prämienhengst, Prämienfohlen, Freilaufchampionat, Farben */
    o.h = rasseById('partbred').h.join('–'); o.fs = FS_RASSE.partbred && JSON.stringify((typeof FS_VERBAND !== 'undefined' ? FS_VERBAND : typeof FSV !== 'undefined' ? FSV : {}).oeazv || null);
    const hh = (n) => { const p = mk('partbred', 'Hengst'); p.hb = { s: 'end', gesamt: n, lp: 7, noten: { typ: 7, koerper: 7, korrekt: 7, schritt: 7, trab: 7, eindruck: 7 } }; const x = hengstEhren(p).find(q => q.k === 'praem'); return x ? x.ok : null; };
    o.pr = [hh(7.5), hh(7.4)]; const G = ['To', 'Cr', 'O'].map(k => { let n = 0; for (let i = 0; i < 400; i++) { const p = mkPferd('g' + k + i, 'partbred', 0, 6, zufall('pbg' + k + i), 'Stute', undefined, 'privat'); if (genHat(p, k)) n++; if (k === 'O' && genVon(p).O.every(x => x === 'O')) o.lw = (o.lw || 0) + 1; } return k + ' ' + (n / 4).toFixed(0) + ' %'; }).join(', '); o.gen = G;
    const jz = datum(); let T = null; for (let t0 = 0; t0 < 8 && !T; t0++) { const D = { j: Math.floor(t0 / 4) + 1, s: t0 % 4 }; if (D.s !== 1) continue; const vor = spiel.turniere || []; spiel.turniere = []; const tag = spiel.tag; zsTermineErzeugen(D, tag + 10); T = spiel.turniere.find(x => x.pruef[0].zb === 'oeazvfrei'); spiel.turniere = vor.concat(T ? [T] : []); }
    o.term = T && T.name; if (T) { spiel.geld = 5000; e.impf = e.impf || {}; const G0 = geimpft; o.kost = zsKosten('oeazvfrei', e); o.sperre = zsSperre(e, T, T.pruef[0]); T.nennung = [{ pid: e.id, prid: T.pruef[0].id, geld: 120, reiter: 'profi' }]; const n0 = (spiel.post || spiel.briefe || []).length; zsErgebnis(e, T, T.pruef[0], () => .5); o.schau = JSON.stringify(e.schauen); o.daten = zsDaten(e).map(d => d.k + ':' + d.stand).join(); }
    /* 313: Fohlen in Deutschland = Deutscher Partbred */
    o.f = [fohlenRasse({ partbred: 100 }), fohlenRasse({ partbred: 50, hannoveraner: 50 }), fohlenRasse({ partbred: 25, hannoveraner: 75 }), fohlenRasse({ hannoveraner: 100 }), fohlenRasse({ partbred: 50, partbredde: 50 })].map(x => x.rasse + ':' + reinAnteil(x.a, x.rasse));
    { const V = mk('partbred', 'Hengst'), M = mk('partbred', 'Stute'); try { const K = geburt({ pferd: M }, V, true); o.geb = K && K.rasse; } catch (x) { o.geb = 'Fehler ' + x.message; } }
    return o;
  });
  console.log(JSON.stringify({ ...r, markt: undefined, sms: undefined }));
  ok('Rasse vorhanden', r.rasse === 'Österreichischer Partbred-Araber', r.rasse);
  ok('Zuordnung (rein, ×Hann, ×ox, 25 %=12,5 ox→kein Pb, Hann×ox kein Pb, ×Quarter)', r.zu[0] === 'partbred' && r.zu[1] === 'partbred' && r.zu[2] === 'partbred' && r.zu[3] !== 'partbred' && r.zu[5] !== 'partbred' && r.zu[6] === 'partbred', r.zu.join(','));
  ok('Zuchtbuch ÖAZV mit Stutbuch I/II/Vorbuch', /ÖAZV/.test(r.zb) && r.stufen === 'Stutbuch I/Stutbuch II/Vorbuch', r.zb + ' ' + r.stufen);
  ok('Körung 7,0, HLP 6,5 ab 4 Jahren', r.koer === '7,6.5,16', r.koer);
  ok('mehrere Farben am Markt', r.farbVielfalt >= 4, r.farbVielfalt);
  ok('Stockmaß etwa 154–165 cm', r.smMin >= 148 && r.smMax <= 171, r.smMin + '–' + r.smMax);
  console.log('   Farben: ' + r.gen + ' | Termin: ' + r.term + ' | ' + r.kost + ' € | Sperre: ' + (r.sperre || 'keine') + ' | ' + r.schau);
  { const z = (k) => +(new RegExp(k + ' (\\d+) %').exec(r.gen) || [])[1]; ok('Marktpferde: Schecken etwa 10–30 %, Cream 3–15 %, kein O/O (' + r.gen + ')', z('To') >= 10 && z('To') <= 30 && z('Cr') >= 3 && z('Cr') <= 15 && !r.lw, r.gen + ' ' + r.lw); }
  ok('Größe 150–165 cm', r.h === '150–165', r.h);
  ok('Prämienhengst ab Körnote 7,5', r.pr[0] === true && r.pr[1] === false, JSON.stringify(r.pr));
  ok('Prämienfohlen ab 7,8, keine Goldprämie', /7\.8/.test(r.fs || '') && !/Gold/.test(r.fs || ''), r.fs);
  ok('Freilaufchampionat in Österreich mit Ergebnis', /Stadl-Paura|Weikersdorf/.test(r.term || '') && /oeazvfrei/.test(r.schau || '') && /oeazvfrei/.test(r.daten || ''), r.term + ' ' + r.schau);
  ok('313: Fohlen aus Österreichern werden Deutsche Partbred (rein), Grenze 25 % bleibt', r.f[0] === 'partbredde:100' && r.f[1] === 'partbredde:100' && !/partbred/.test(r.f[2]) && r.f[3] === 'hannoveraner:100' && r.f[4] === 'partbredde:100', r.f.join(' '));
  ok('313: echte Geburt', r.geb === 'partbredde', r.geb);
  ok('Zeichnung', typeof r.svg === 'number' && r.svg > 1000, r.svg);
  ok('Marktwert', r.mw > 1000, r.mw);
  ok('Pferdebuch nennt die Rasse', r.buch);
  ok('Enzyklopädie-Zuchtregel', r.enz === true, r.enz);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
