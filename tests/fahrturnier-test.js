// Fahrturniere (S6d, Dome 1.12.2026): Dressurfahren, Kegelfahren, Marathon, Kombination, Eignungsprüfung Fahrpferde (Einspänner), Pony/Pferd getrennt,
// Voraussetzungen (eingefahren, Fahrabzeichen FA 5/FA 4 aus dem Lehrgang an einer Landesreitschule), Nennen mit echten Klicks, Ergebnis-Brief.
// Start (PowerShell): $env:NODE_PATH = "C:\Users\Admin\werkzeug-node\pw\node_modules"; node tests/fahrturnier-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); await pg.addInitScript(() => { window.FAHREN_AN_TEST = true; });   /* Fahren ist im Spiel ausgeblendet (FAHREN_AN), dieser Test schaltet es ein */ const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x == null ? '' : x)));
  const ev = (f, a) => pg.evaluate(f, a);
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(200); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await ev(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 500000; spiel.admin = false;
    window.mk = (n, rasse, g, alter, i) => { const P = neuesPferd({ rasse, geschlecht: g, alter, name: n }); P.anteile = { [rasse]: 100 }; P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P); P.pflege.gesundheit = 100; P.pflege.impf = spiel.tag; P.gi = 2; P.anreiten = 100; P.einreiten = 100; P.training = 60; spiel.boxen[i].pferd = P; return P; };
    window.gesund = () => spiel.boxen.forEach(b => { const p = b.pferd; if (!p) return; p.befunde = []; p.pflege.gesundheit = 100; p.pflege.impf = spiel.tag; b.krippeVoll = true; b.mistig = false; b.wasserTag = spiel.tag; p.energie = 100; });
    mk('Norbert', 'noriker', 'Wallach', 7, 0); mk('Shelly', 'shetty', 'Stute', 7, 1); mk('Jung', 'noriker', 'Wallach', 2, 2); { const j = spiel.boxen[2].pferd, d = datum(), z = d.j * 4 + d.s - 9; j.geb = { j: Math.floor(z / 4), s: z % 4 }; } mk('Roh', 'noriker', 'Wallach', 7, 3); speichern(); });

  // ===== 1. Stand vor dem Einfahren =====
  const v = await ev(() => { const n = spiel.boxen[0].pferd, j = spiel.boxen[2].pferd; return { f: fahrFaehig(n), liste: diszListe(n).includes('fahren'), jung: uebSperre(j, 'fahrtraining', 'reitplatz'), ohne: uebSperre(n, 'fahrtraining', 'reitplatz'), wagenOhne: (fahrAusrFehlt(n, 1)), skala: skalaN(n, 'fahren').length, jungSkala: ((SKALEN_N.fahren.nur(j))) }; });
  ok('ohne Einfahren: nicht eingefahren, keine Disziplin Fahren', !v.f && !v.liste, JSON.stringify(v));
  ok('Fahrtraining: Zweijähriger gesperrt (ab 2,5 Jahren), Skala hat 5 Stufen', /ab/.test(v.jung) && v.skala === 5 && !v.jungSkala, JSON.stringify(v));
  ok('ohne Fahrausstattung: Fahrtraining gesperrt (braucht Geschirr)', /Geschirr/.test(v.ohne), v.ohne);
  // Fahrausstattung mit echten Klicks kaufen: Hofverwaltung → Reiter → Fahrausstattung
  await ev(() => { document.getElementById('dlg').hidden = true; zeigeHof('reiter'); }); await pg.waitForTimeout(300);
  await pg.click('#fahrAusrKnopf'); await pg.waitForTimeout(300);
  const kaufKlick = async txt => { const b = pg.locator('#dlgKnoepfe button').filter({ hasText: txt }).first(); await b.click(); await pg.waitForTimeout(250); };
  const geld0 = await ev(() => spiel.geld);
  await kaufKlick('Einspänner-Geschirr Pferd'); await kaufKlick('Einspänner-Wagen'); await kaufKlick('Einspänner-Geschirr Pony');
  const ka = await ev(g => ({ ausr: JSON.stringify(spiel.fahrAusr), diff: g - spiel.geld, text: document.getElementById('dlgInhalt').textContent.replace(/\s+/g, ' ') }), geld0);
  ok('Kauf per Klick: Einspänner-Wagen und Geschirr für Pferde und Ponys, 3.500 + 550 + 350 € abgebucht', ka.diff === 4400 && /✔/.test(ka.text), JSON.stringify(ka));
  await ev(() => { document.getElementById('dlg').hidden = true; });
  const v2 = await ev(() => { const n = spiel.boxen[0].pferd; return { alt: uebSperre(n, 'fahrtraining', 'reitplatz'), ausf: uebSperre(n, 'fahrausfahrt', 'gelaende'), ponyZwei: fahrAusrFehlt(spiel.boxen[1].pferd, 2) }; });
  ok('mit Ausstattung: Fahrtraining und Ausfahrt frei; Zweispänner-Geschirr fehlt noch', v2.alt === '' && v2.ausf === '' && /Zweispänner-Geschirr/.test(v2.ponyZwei), JSON.stringify(v2));
  const t = await ev(() => { const n = spiel.boxen[0].pferd; const vor = skalaN(n, 'fahren').slice(); for (let i = 0; i < 200 && !(skalaN(n, 'fahren')[1] > 0 && skalaN(n, 'fahren')[0] >= 30); i++) { n.energie = 100; trainieren(n, i % 3 === 0 ? 'fahrausfahrt' : 'fahrtraining', i % 3 === 0 ? 'gelaende' : 'reitplatz', null); } return { vor, nach: skalaN(n, 'fahren').slice() }; });
  ok('Fahrtraining und Ausfahrt heben die Fahr-Ausbildung', t.nach[0] > t.vor[0] && t.nach[1] > t.vor[1], JSON.stringify(t));
  await ev(() => { [0, 1].forEach(i => { const p = spiel.boxen[i].pferd; p.skalaF = [90, 80, 60, 50, 50]; }); const sh0 = spiel.boxen[1].pferd; if ((sh0.stockmass || sh0.zielStockmass) < 125) { sh0.stockmass = 125; sh0.zielStockmass = 125; } /* Pony-Mindestgröße einspännig 120 cm (FEI): Shelly auf 125 cm */ });
  const w = await ev(() => { const n = spiel.boxen[0].pferd; const d = diszWert(n, 'fahren'); return { f: fahrFaehig(n), liste: diszListe(n).includes('fahren'), wert: Math.round(d.wert), stufe: d.stufe, pony: ponyP(n), ponyShelly: ponyP(spiel.boxen[1].pferd), reiter: reiterGruppeVon('fahren') }; });
  ok('eingefahren: Disziplin Fahren erscheint mit Wert und Klasse, Norbert Pferd, Shelly Pony', w.f && w.liste && w.wert > 20 && w.stufe >= 0 && !w.pony && w.ponyShelly && w.reiter === 'fahren', JSON.stringify(w));

  // ===== 2. Kalender =====
  const k = await ev(() => { let T = null; for (let i = 0; i < 40 && !T; i++) { turnierKalender(); T = (spiel.turniere || []).find(t => t.typ === 'fahren'); if (!T) { gesund(); naechsteNacht(); } } document.getElementById('dlg').hidden = true;
    const alle = (spiel.turniere || []).filter(t => t.typ === 'fahren'), P = alle.flatMap(t => t.pruef);
    return { n: alle.length, arten: [...new Set(P.map(p => p.fart))].sort(), klassen: [...new Set(P.map(p => p.stufe))].sort(), pony: P.some(p => p.pony) && P.some(p => !p.pony), kombiNurMS: P.filter(p => p.fart === 'kegel' || p.fart === 'dressur').every(p => true) && P.filter(p => p.fart === 'kombi').every(p => p.stufe >= 1) && P.filter(p => p.stufe === 0).every(p => p.fart === 'dressur' || p.fart === 'kegel') && P.filter(p => p.stufe === 4 && !p.jung).every(p => p.ab === 24) && P.filter(p => p.stufe < 4 && p.disz === 'fahren' && !p.jung).every(p => p.ab === 20),
      winter: alle.some(t => datum(t.tag).s === 3), efAlter: P.filter(p => p.fart === 'ef').map(p => p.jung.join('-') + '/' + p.stufe).filter((x, i, a) => a.indexOf(x) === i).sort() }; });
  ok('Fahrturniere im Kalender mit allen Prüfungsarten, Klassen E/A/M/S (ohne L), Ponys und Pferden', k.n >= 1 && k.arten.join() === 'dressur,ef,kegel,kombi,marathon' && !k.klassen.includes(2) && k.klassen.includes(0) && k.klassen.includes(4) && k.pony, JSON.stringify(k));
  ok('Kombination ab Klasse A, Klasse E nur Dressur und Kegel, Klasse S ab 6 Jahren (24 Jahreszeiten), nie im Winter', k.kombiNurMS && !k.winter, JSON.stringify(k));
  ok('Eignungsprüfung: 4–5-jährig Klasse A, 6–7-jährig Klasse M', k.efAlter.join() === '16-23/1,24-31/3', JSON.stringify(k.efAlter));

  // ===== 3. Voraussetzungen =====
  const s = await ev(() => { const T = spiel.turniere.find(t => t.typ === 'fahren' && t.tag > spiel.tag + 1 && t.pruef.some(P => P.stufe === 0)) || spiel.turniere.find(t => t.typ === 'fahren'); const n = spiel.boxen[0].pferd, sh = spiel.boxen[1].pferd, roh = spiel.boxen[3].pferd, j = spiel.boxen[2].pferd;
    const P = (art, st, pony) => T.pruef.find(p => p.fart === art && p.stufe === st && !!p.pony === pony);
    const r = { tid: T.id, rohP: nennSperre(roh, T, P('kegel', 0, false)), ponyFalsch: nennSperre(n, T, P('kegel', 0, true)), ok: nennSperre(n, T, P('kegel', 0, false)), shellyOk: nennSperre(sh, T, P('kegel', 0, true)),
      faA: reiterOptionen(n, T, P('kegel', 1, false)).find(o => o.id === 'du').ok, faE: reiterOptionen(n, T, P('kegel', 0, false)).find(o => o.id === 'du').ok };
    return r; });
  ok('Pferd ohne Fahr-Ausbildung kann nicht nennen', /eingefahren/.test(s.rohP), s.rohP);
  ok('Ponyprüfung für Pferd gesperrt, richtige Größenklasse frei', /Ponys/.test(s.ponyFalsch) && s.ok === '' && s.shellyOk === '', JSON.stringify(s));
  ok('Klasse E ohne Fahrabzeichen möglich, Klasse A verlangt FA 5 (für dich selbst)', s.faE === '' && /FA 5/.test(s.faA), JSON.stringify(s));

  // ===== 4. Lehrgang an der Landesreitschule: FA 5 und FA 4 =====
  const l = await ev(() => { const lehrgangJetzt = (g, sc) => { const r = landesschuleNehmen(g, sc); if (r.fehler) return r; const n0 = (spiel.post || []).length; spiel.lehrgangTermine.forEach(t => { t.tag = spiel.tag; }); reitLehrgangTag(); r.abz = (spiel.post || []).map(b => b.text || '').join(' '); return r; }; /* seit FB2 ist der Lehrgang ein Termin */ const sc = LANDESSCHULEN[0].n, r1 = lehrgangJetzt('fahren', sc); const x = { abz1: r1.abz, fa5: !!(spiel.fahrAbz || {}).fa5, fa4: !!(spiel.fahrAbz || {}).fa4 };
    x.nochmal = landesschuleNehmen('fahren', sc).fehler;
    spiel.reiter.lehrgang = -5; spiel.tag += 1; const r2 = lehrgangJetzt('fahren', sc); x.abz2 = r2.abz; x.fa4frueh = !!(spiel.fahrAbz || {}).fa4;
    spiel.reiter.lehrgang = -5; spiel.tag += 4 * tpj(); spiel.reiter.koennen.fahren = 35; const r3 = lehrgangJetzt('fahren', sc); x.abz3 = r3.abz; x.fa4 = !!(spiel.fahrAbz || {}).fa4; x.fehler3 = r3.fehler;
    const T = spiel.turniere.find(t => t.typ === 'fahren'); return x; });
  ok('Lehrgang gibt FA 5, in derselben Jahreszeit kein zweiter Lehrgang', /FA 5 bestanden/.test(l.abz1 || '') && l.fa5 && /Lehrgang/.test(l.nochmal || ''), JSON.stringify(l));
  ok('FA 4 nicht sofort (Abstand eine Jahreszeit), später mit Können 30+ ja', !l.fa4frueh && /frühestens/.test(l.abz2 || '') && l.fa4 && /FA 4 bestanden/.test(l.abz3 || ''), JSON.stringify(l));
  // erneutes Prüfen mit FA 5 / FA 4: Klasse A und S frei
  const g = await ev(() => { gesund(); turnierKalender(); const T = spiel.turniere.find(t => t.typ === 'fahren' && t.pruef.some(P => P.stufe === 4)) || (() => { for (let i = 0; i < 20; i++) { gesund(); naechsteNacht(); turnierKalender(); const x = spiel.turniere.find(t => t.typ === 'fahren' && t.pruef.some(P => P.stufe === 4)); if (x) return x; } })();
    const n = spiel.boxen[0].pferd; const P = T.pruef.find(p => p.fart === 'kegel' && p.stufe === 4 && !p.pony); return { fa: fahrAbzFehlt(P), du: reiterOptionen(n, T, P).find(o => o.id === 'du').ok }; });
  const g2 = await ev(() => { const T = spiel.turniere.find(t => t.typ === 'fahren' && t.pruef.some(P => P.stufe === 4)), n = spiel.boxen[0].pferd, P = T.pruef.find(p => p.fart === 'kegel' && p.stufe === 4 && !p.pony), PM = { disz: 'fahren', anspann: 1, stufe: 3, pony: false }, PA = { disz: 'fahren', anspann: 1, stufe: 1, pony: false };
    const keep = spiel.fahrAbz, keepM = spiel.fahrM; spiel.fahrAbz = { fa5: 1 }; spiel.fahrM = 0; const o = { mOhneFA4: fahrAbzFehlt(PM), aMitFA5: fahrAbzFehlt(PA) };
    spiel.fahrAbz = { fa5: 1, fa4: 1 }; o.mMitFA4 = fahrAbzFehlt(PM); o.sOhneErfolg = fahrAbzFehlt(P); o.sDu = reiterOptionen(n, T, P).find(x => x.id === 'du').ok; spiel.fahrM = FAHR_S_ERFOLGE; o.sMitErfolg = fahrAbzFehlt(P);
    o.ponyMin = [fahrPonyMin({ anspann: 1 }), fahrPonyMin({ anspann: 2 }), fahrPonyMin({ anspann: 4 })]; const sh = spiel.boxen[1].pferd, sm = sh.stockmass; sh.stockmass = 115; o.shetty = [fahrSperre(sh, { pony: true, anspann: 1 }, null, true), fahrSperre(sh, { pony: true, anspann: 2 }, null, true)]; sh.stockmass = sm;
    spiel.fahrAbz = keep; spiel.fahrM = keepM; return o; });
  ok('Klasse M verlangt FA 4, Klasse A FA 5; Klasse S zusätzlich 3 Erfolge in Kombination Kl. M (klare Meldung)', /FA 4/.test(g2.mOhneFA4) && g2.aMitFA5 === '' && g2.mMitFA4 === '' && /erst nach Erfolgen in Klasse M/.test(g2.sOhneErfolg) && /Klasse S/.test(g2.sDu) && g2.sMitErfolg === '', JSON.stringify(g2));
  ok('Pony-Mindestgröße: Einspänner 120 cm, Zwei-/Vierspänner 108 cm', g2.ponyMin.join() === '120,108,108' && /ab 120 cm/.test(g2.shetty[0]) && !/zu klein/.test(g2.shetty[1] || ''), JSON.stringify(g2.shetty));
  await ev(() => { spiel.fahrM = FAHR_S_ERFOLGE; });
  ok('mit FA 4 fehlt für Klasse S nur noch der Erfolgsnachweis', /erst nach Erfolgen/.test(g.fa), JSON.stringify(g));

  // ===== 5. Nennen mit echten Klicks, Turniertag, Ergebnis =====
  await ev(() => { spiel.admin = false; spiel.reiter.koennen.fahren = 50; });
  const ziel = await ev(() => { for (let d = 0; d < 80; d++) { gesund(); turnierKalender(); const n = spiel.boxen[0].pferd;
      for (const t of spiel.turniere.filter(t => t.typ === 'fahren' && t.tag > spiel.tag + 1).sort((a, b) => a.tag - b.tag)) { const P = t.pruef.find(P => P.fart === 'kegel' && P.stufe === 1 && !P.pony && !nennSperre(n, t, P)); if (P) return { tid: t.id, prid: P.id, tag: t.tag, name: t.name }; }
      naechsteNacht(); document.getElementById('dlg').hidden = true; } return null; });
  ok('ein nennbares Kegelfahren Klasse A gefunden', !!ziel, JSON.stringify(ziel));
  if (ziel) {
    await ev(() => { document.getElementById('dlg').hidden = true; zeigeHaupt(); }); await pg.waitForTimeout(200);
    await ev(() => anhTurnier()); await pg.waitForTimeout(250); await pg.click('[data-tw="0"]'); await pg.waitForTimeout(300);
    const kopf = await ev(() => document.getElementById('dlgInhalt').textContent.replace(/\s+/g, ' '));
    ok('Turnierfenster zeigt Fahrturnier, Kegelfahren und die Strafpunkte-Prüfungen nur für Pferde (keine Ponyprüfung)', /Fahrturnier/.test(kopf) && /Kegelfahren Kl\. A · Pferde/.test(kopf) && !/Kegelfahren Kl\. A · Ponys/.test(kopf), kopf.slice(0, 300));
    await ev(tid => { const d = document.querySelector(`[data-tkarte="${tid}"]`); if (d) d.open = true; const g = d && d.closest('[data-tgruppe]'); if (g) g.open = true; }, ziel.tid);
    const knopf = pg.locator(`[data-tnennen="${ziel.tid}:${ziel.prid}"]`); await knopf.scrollIntoViewIfNeeded(); await knopf.click(); await pg.waitForTimeout(300);
    for (let i = 0; i < 5; i++) { const x = await ev(() => document.getElementById('dlg').hidden ? '' : document.getElementById('dlgInhalt').textContent.replace(/\s+/g, ' ')); if (/Turniere für/.test(x)) break; await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300); }
    const gen = await ev(([tid, prid]) => { const T = spiel.turniere.find(x => x.id === tid); return !!T.nennung.find(n => n.prid === prid && n.pid === spiel.boxen[0].pferd.id); }, [ziel.tid, ziel.prid]);
    ok('Nennen per Klick hat geklappt', gen);
    const r = await ev(tag => { let n = 0; while (spiel.tag <= tag && n < 60) { gesund(); naechsteNacht(); document.getElementById('dlg').hidden = true; n++; }
      const p = spiel.boxen[0].pferd, br = (spiel.post || []).find(x => /Ergebnis: Norbert/.test(x.betreff || '')), e = (p.erfolge || [])[0]; return { brief: !!br, text: br ? br.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300) : '', e: e && { disz: e.disz, erg: e.erg, platz: e.platz }, bilanz: Object.keys(p.bilanz || {}).join(' | '), starts: p.turnierStarts }; }, ziel.tag);
    ok('Ergebnis-Brief mit Strafpunkten (Kegelfahren) und Eintrag in Erfolgen und Bilanz', r.brief && r.e && r.e.disz === 'fahren' && /Strafpunkte/.test(r.e.erg) && /Kegelfahren Kl\. A/.test(r.bilanz), JSON.stringify(r));
  }

  // ===== 5b. Zweispänner und Vierspänner =====
  await ev(() => { spiel.reiter.lehrgang = -5; spiel.tag += 4 * tpj(); spiel.reiter.koennen.fahren = 55; });
  const f3 = await ev(() => { const r = landesschuleNehmen('fahren', LANDESSCHULEN[0].n); if (!r.fehler) { spiel.lehrgangTermine.forEach(t => { t.tag = spiel.tag; }); reitLehrgangTag(); r.abz = (spiel.post || []).map(b => b.text || '').join(' '); } return { abz: r.abz, fa3: !!(spiel.fahrAbz || {}).fa3 }; });
  ok('FA 3 (Vierspänner) eine Jahreszeit nach FA 4 mit Können 50+', f3.fa3 && /FA 3 bestanden/.test(f3.abz || ''), JSON.stringify(f3));
  const g0 = await ev(() => { const n = spiel.boxen[0].pferd; const P2 = { disz: 'fahren', anspann: 2, stufe: 3, pony: false }, P4 = { disz: 'fahren', anspann: 4, stufe: 3, pony: false }; const keep = spiel.fahrAbz; spiel.fahrAbz = { fa5: 1, fa4: 1 }; const ohneFA3 = fahrAbzFehlt(P4), mitFA4 = fahrAbzFehlt(P2); spiel.fahrAbz = keep;
    return { ohneFA3, mitFA4, zweiOhne: fahrAusrFehlt(n, 2), vierOhne: fahrAusrFehlt(n, 4, true) }; });
  ok('Vierspänner verlangt FA 3, Zweispänner FA 4; ohne Wagen/Geschirr gesperrt', /FA 3/.test(g0.ohneFA3) && g0.mitFA4 === '' && /Zweispänner-Geschirr/.test(g0.zweiOhne) && /Vierspänner-Geschirr/.test(g0.vierOhne), JSON.stringify(g0));
  await ev(() => { fahrAusrKaufen('w', 2); fahrAusrKaufen('g', 2, 'pferd'); fahrAusrKaufen('w', 4); fahrAusrKaufen('g', 4, 'pferd'); document.getElementById('dlg').hidden = true;
    while (spiel.boxen.length < 9) spiel.boxen.push({ pferd: null }); ['Norma', 'Nora', 'Nick', 'Nero'].forEach((nm, i) => { const p = mk(nm, 'noriker', 'Wallach', 7, 4 + i); p.skalaF = [90, 80, 60, 50, 50]; }); spiel.boxen[0].pferd.skalaF = [90, 80, 60, 50, 50]; gesund(); });
  const gs = await ev(() => ({ ausr: JSON.stringify(spiel.fahrAusr) }));
  ok('Zweispänner- und Vierspänner-Wagen und -Geschirr (Pferde) gekauft', /"2":/.test(gs.ausr) && /"4":/.test(gs.ausr) && /2pferd/.test(gs.ausr) && /4pferd/.test(gs.ausr), gs.ausr);
  const suche = (anspann, stufe) => ev(([a, s]) => { for (let d = 0; d < 80; d++) { gesund(); turnierKalender(); const L = spiel.turniere.filter(t => t.typ === 'fahren' && t.tag > spiel.tag + 1).sort((x, y) => x.tag - y.tag);
      for (const t of L) { const P = t.pruef.find(P => P.anspann === a && P.stufe === s && P.fart === 'dressur' && !P.pony); if (P) return { tid: t.id, prid: P.id, tag: t.tag, name: P.name }; } naechsteNacht(); document.getElementById('dlg').hidden = true; } return null; }, [anspann, stufe]);
  const Z = await suche(2, 3);
  ok('Zweispänner-Prüfung (Klasse M, Pferde) im Kalender', !!Z && /Zweispänner Pferde/.test(Z.name), JSON.stringify(Z));
  if (Z) {
    const sp = await ev(([tid, prid]) => { const T = spiel.turniere.find(x => x.id === tid), P = T.pruef.find(x => x.id === prid); return { frei: nennSperre(spiel.boxen[0].pferd, T, P), partner: fahrPartnerListe(spiel.boxen[0].pferd, T, P).map(q => q.name) }; }, [Z.tid, Z.prid]);
    ok('Zweispänner nennbar, Partnerliste zeigt eingefahrene Pferde gleicher Größe (keine Ponys)', sp.frei === '' && sp.partner.includes('Norma') && !sp.partner.includes('Shelly'), JSON.stringify(sp));
    await ev(() => { document.getElementById('dlg').hidden = true; zeigeHaupt(); }); await pg.waitForTimeout(200);
    await ev(() => anhTurnier()); await pg.waitForTimeout(250); await pg.click('[data-tw="0"]'); await pg.waitForTimeout(300);
    await ev(tid => { const d = document.querySelector(`[data-tkarte="${tid}"]`); if (d) d.open = true; const g = d && d.closest('[data-tgruppe]'); if (g) g.open = true; }, Z.tid);
    const kn = pg.locator(`[data-tnennen="${Z.tid}:${Z.prid}"]`); await kn.scrollIntoViewIfNeeded(); await kn.click(); await pg.waitForTimeout(300);
    const pd = await ev(() => document.getElementById('dlgInhalt').textContent.replace(/\s+/g, ' '));
    ok('Partner-Fenster erscheint (Zweispänner: Partner wählen, Norma zur Auswahl)', /Partner wählen/.test(pd) && /Norma/.test(pd), pd.slice(0, 200));
    await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(250);   // ohne Auswahl: Hinweis, bleibt offen
    const pd2 = await ev(() => document.getElementById('dlgInhalt').textContent.replace(/\s+/g, ' '));
    ok('ohne Auswahl keine Nennung: Hinweis "genau 1 Pferd"', /genau 1 Pferd/.test(pd2), pd2.slice(0, 160));
    await pg.locator('[data-gp]').first().evaluate(e => { e.closest('ul').querySelectorAll('input').forEach(i => { if (i.closest('li').textContent.includes('Norma')) i.checked = true; }); });
    await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
    for (let i = 0; i < 5; i++) { const x = await ev(() => document.getElementById('dlg').hidden ? '' : document.getElementById('dlgInhalt').textContent.replace(/\s+/g, ' ')); if (/Turniere für/.test(x)) break; await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300); }
    const gz = await ev(([tid, prid]) => { const T = spiel.turniere.find(x => x.id === tid), n = T.nennung.find(n => n.prid === prid); const norma = spiel.boxen[4].pferd; return { n: !!n, partner: n && n.partner.length, norma: n && n.partner[0] === norma.id, besetzt: nennSperre(norma, T, T.pruef.find(p => p.id === prid)) }; }, [Z.tid, Z.prid]);
    ok('Zweispänner per Klick genannt: Norbert mit Partner Norma; Norma ist damit besetzt', gz.n && gz.partner === 1 && gz.norma && /Partner|selben Tag|schon/.test(gz.besetzt), JSON.stringify(gz));
    const away = await ev(tag => { let n = 0; while (spiel.tag < tag && n < 60) { gesund(); naechsteNacht(); document.getElementById('dlg').hidden = true; n++; } gesund(); const a = spiel.boxen[0].pferd, b = spiel.boxen[4].pferd; return { st: spiel.tag, tag, a: !!a.turnier, b: !!b.turnier, bpartner: !!(b.turnier && b.turnier.partner) }; }, Z.tag);
    const zr = await ev(() => { naechsteNacht(); document.getElementById('dlg').hidden = true; const a = spiel.boxen[0].pferd, b = spiel.boxen[4].pferd;
      return { ea: (a.erfolge || [])[0], eb: (b.erfolge || [])[0], awayB: !!b.turnier, brief: (spiel.post || []).some(x => /Ergebnis: Norbert/.test(x.betreff || '') && /Zweispänner mit Norma/.test((x.text || '').replace(/<[^>]+>/g, ''))), sa: (a.turnierStarts || 0), sb: (b.turnierStarts || 0), bil: Object.keys(b.bilanz || {}).join('|') }; });
    ok('Turniertag: beide Pferde unterwegs, danach Brief "Zweispänner mit Norma"; Erfolg, Bilanz und Start auch beim Partner', away.a && away.b && away.bpartner && zr.brief && zr.ea && zr.eb && zr.ea.platz === zr.eb.platz && /Zweispänner mit Norma/.test(zr.eb.erg) && zr.sb >= 1 && /Dressurfahren Kl\. M/.test(zr.bil), JSON.stringify({ away, zr }));
  }
  const V = await suche(4, 3);
  ok('Vierspänner-Prüfung (Klasse M, Pferde) im Kalender', !!V && /Vierspänner Pferde/.test(V.name), JSON.stringify(V));
  if (V) {
    const vr = await ev(([tid, prid, tag]) => { const T = spiel.turniere.find(x => x.id === tid), P = T.pruef.find(x => x.id === prid), nora = spiel.boxen[5].pferd; const L = fahrPartnerListe(nora, T, P).map(q => q.name);
      T.nennung.push({ pid: nora.id, prid, geld: 0, reiter: 'du', partner: [spiel.boxen[6].pferd.id, spiel.boxen[7].pferd.id, spiel.boxen[4].pferd.id] });
      let n = 0; while (spiel.tag < tag && n < 60) { gesund(); const r0 = Math.random; if (spiel.tag === tag - 1) Math.random = () => 0.9999; try { naechsteNacht(); } finally { Math.random = r0; } document.getElementById('dlg').hidden = true; n++; } gesund(); naechsteNacht(); document.getElementById('dlg').hidden = true;
      const alle = [5, 6, 7, 4].map(i => spiel.boxen[i].pferd); return { L, briefs: (spiel.post || []).slice(0, 6).map(x => (x.betreff || '') + ': ' + (x.text || '').replace(/<[^>]+>/g, '').slice(0, 160)), erfolge: alle.map(p => (p.erfolge || [])[0] && p.erfolge[0].erg), plaetze: alle.map(p => (p.erfolge || [])[0] && p.erfolge[0].platz) }; }, [V.tid, V.prid, V.tag]);
    ok('Vierspänner: drei Partner möglich, alle vier Pferde bekommen dasselbe Ergebnis "Vierspänner mit …"', vr.L.length >= 3 && vr.erfolge.every(e => /Vierspänner mit/.test(e || '')) && new Set(vr.plaetze).size === 1, JSON.stringify(vr));
  }
  // Gespann fällt aus: Partner nicht mehr im Stall -> Brief "Gespann nicht gestartet", kein Erfolg für das genannte Pferd
  const Z2 = await suche(2, 3);
  if (Z2) {
    const fr = await ev(([tid, prid, tag]) => { const T = spiel.turniere.find(x => x.id === tid), lead = spiel.boxen[7].pferd, partner = spiel.boxen[6].pferd, vor = (lead.erfolge || []).length;
      T.nennung.push({ pid: lead.id, prid, geld: 0, reiter: 'du', partner: [partner.id] }); spiel.boxen[6].pferd = null;
      let n = 0; while (spiel.tag < tag && n < 60) { gesund(); naechsteNacht(); document.getElementById('dlg').hidden = true; n++; } naechsteNacht(); document.getElementById('dlg').hidden = true;
      return { brief: (spiel.post || []).some(x => /Gespann nicht gestartet/.test(x.betreff || '')), ohneErfolg: (lead.erfolge || []).length === vor, nennungWeg: !T.nennung.some(n => n.pid === lead.id && n.prid === prid) }; }, [Z2.tid, Z2.prid, Z2.tag]);
    ok('fehlt ein Partner am Turniertag, startet das Gespann nicht (Brief, kein Erfolg, Nennung entfernt)', fr.brief && fr.ohneErfolg && fr.nennungWeg, JSON.stringify(fr));
  }

  // ===== 6. Ergebnisse je Prüfungsart (Einzelrechnung) =====
  const E = await ev(() => { let i = 0; const rz = () => { i = (i * 7 + 3) % 10 + 1; return i / 11; }, o = {}; ['dressur', 'kegel', 'marathon', 'kombi', 'ef'].forEach(a => { o[a] = fahrErgebnis({ fart: a, stufe: a === 'ef' ? 1 : 3 }, 5, rz).txt; });
    const gut = fahrErgebnis({ fart: 'kegel' }, 40, rz), schlecht = fahrErgebnis({ fart: 'kegel' }, -40, rz);
    const p = { }; const ich = { note: 7.4, txt: 'Endnote 7,4' }; fahrEfNote(p, { stufe: 1 }, ich); const ich2 = { note: 6.8, txt: 'x' }; fahrEfNote(p, { stufe: 1 }, ich2); const ich3 = { note: 6.6, txt: 'y' }; fahrEfNote(p, { stufe: 3 }, ich3);
    return { o, besser: gut.sort > schlecht.sort, q: [/Qualifikation/.test(ich.txt), /Qualifikation/.test(ich2.txt), /Qualifikation/.test(ich3.txt)] }; });
  ok('Ergebnistexte: Note, Strafpunkte (Kegel 3 je Fehler), Marathon, Kombination, Endnote', /^Note/.test(E.o.dressur) && /Strafpunkte \(\d+ Fehler × 3/.test(E.o.kegel) && /Strafpunkte \(Zeit/.test(E.o.marathon) && /Dressur [\d,]+ · Marathon [\d,]+ · Kegel [\d,]+/.test(E.o.kombi) && /^Endnote/.test(E.o.ef), JSON.stringify(E.o));
  ok('besseres Pferd hat weniger Strafpunkte; Qualifikation Bundeschampionat: A ab 7,0, M ab 6,5', E.besser && E.q.join() === 'true,false,true', JSON.stringify(E));

  // ===== 7. Marathon: Tierarztkontrolle =====
  const M = await ev(() => { const n = spiel.boxen[0].pferd; let i = 0; const rz = () => { i = (i * 5 + 2) % 9 + 1; return i / 10; }; n.befunde = []; n.werte.ist.ausdauer = 80; n.werte.ist.regeneration = 80; /* fit festlegen: das Zufallspferd war sonst selten zu schwach */ const gut = fahrVet(n, { km: 16 }, false, rz);
    n.befunde = [{ art: 'lahmheit', grad: 2, bemerkt: { von: 'du', tag: spiel.tag } }]; const lahm = fahrVet(n, { km: 16 }, false, rz); n.befunde = []; n.werte.ist.ausdauer = 5; n.werte.ist.regeneration = 5; const schwach = fahrVet(n, { km: 16 }, true, rz); return { gut: !gut.aus, lahm: lahm.aus, schwach: schwach.aus || '' }; });
  ok('Tierarztkontrolle: fitte Pferde kommen durch, lahme und konditionsschwache werden nicht zugelassen', M.gut && /lahm/.test(M.lahm) && /Puls/.test(M.schwach), JSON.stringify(M));

  // ===== 8. Ausbildungsstall Fahren und alte Spielstände =====
  const A = await ev(() => { const p = spiel.boxen[3].pferd; const vor = skalaNSchnitt(p, 'fahren'); const st = { d: 'fahren', s: 2 }; return { stand: ausbStallStand(p, 'fahren') === vor, alt: !spiel.fahrNach || Array.isArray(spiel.fahrNach), reihe: Object.keys(REITER_DISZ).includes('fahren') }; });
  ok('Fahrstall misst den Stand an der Fahr-Ausbildung; Gruppe Fahren in REITER_DISZ', A.stand && A.reihe, JSON.stringify(A));
  const alt = await ev(() => { const keys = (spiel.turnierJZ || []).slice(); spiel.turniere = spiel.turniere.filter(t => t.typ !== 'fahren'); spiel.fahrNach = []; turnierKalender(); const neu = spiel.turniere.filter(t => t.typ === 'fahren'); return { n: neu.length, keys: keys.length }; });
  ok('Alter Spielstand ohne Fahrturniere bekommt sie für die kommenden Jahreszeiten nachgetragen', alt.n >= 1, JSON.stringify(alt));
  // Info-Knöpfe und Hinweis
  const h = await ev(() => ({ b: ['fahrsport', 'kegelfahren', 'marathon', 'fahrabzeichen', 'fahreignung'].every(x => BEGRIFF[x] && begriffI(x)), hint: !!HINWEISE.fahrturnier, frei: FREI_NEU[3].some(x => /Fahrturniere/.test(x)) && FREI_NEU[4].some(x => /Fahrturniere/.test(x)) }));
  ok('Info-Knöpfe, Hinweis und Stufen-Eintrag vorhanden', h.b && h.hint && h.frei, JSON.stringify(h));
  ok('keine Seitenfehler', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); const rot = out.filter(x => x[0] === '✗').length; console.log(rot ? `\n${rot} rot` : '\nalles grün'); await b.close(); process.exit(rot ? 1 : 0);
})();
