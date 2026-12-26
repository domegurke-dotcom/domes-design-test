// Eigene Rasse, Etappe E1 (Unterbau): Tabellen ein-/austragen, Zuchtversuch, Generationen, Spielstände. MOTOR=1 prüft den Motor der App.
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } }); let rot = 0; const ok = (n, x, i) => { console.log((x ? "✓ " : "✗ ") + n + (i != null ? " – " + (typeof i === "string" ? i : JSON.stringify(i)) : "")); if (!x) rot++; };
  p.on("pageerror", e => ok("Seitenfehler", false, e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load|Fetch API/.test(m.text())) ok("Konsole", false, m.text().slice(0, 300)); });
  const url = "file:///" + path.join(__dirname, "..", process.env.MOTOR ? "../zuchtstall-app/motor" : "", "index.html").replace(/\\/g, "/");
  const hilfe = () => p.evaluate(() => {
    window.neu = (rasse, i, x) => neuesPferd({ id: "er" + rasse + i, name: "T" + rasse + i, rasse, geschlecht: i % 2 ? "Hengst" : "Stute", alter: 6, rein: true, ...(x || {}) });
    window.kind = (M, V) => geburt({ pferd: M }, V, true); window.mw = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
    window.tabellen = () => JSON.stringify([...EZR_TAB.map(([h]) => h()), BAU_EINZEL, FREMDBLUT, VEREDELUNG, VERBAND, HENGST, ERBKRANK, VERANLAGUNG, RASSEN]);
    window.lage = (q, G) => ezrLage(q, G, ezrPool()); });
  const neuesSpiel = async () => { await p.click("#smNeu"); await p.waitForTimeout(150); const n = p.locator("#dlgKnoepfe button", { hasText: "Nicht speichern" }); if (await n.count() && await n.first().isVisible()) { await n.first().click(); await p.waitForTimeout(150); }
    await p.fill("#chName", "Test"); await p.click("#chLos"); await p.waitForTimeout(150); await p.click("#dlgKnoepfe button"); await p.click('[data-immo="pension"]'); await p.fill("#kaufName", "Testhof"); await p.click("#dlgKnoepfe button:first-child"); await p.waitForTimeout(400); };
  const laden = async () => { await p.evaluate(() => { speichern(); speichernJetzt(); sessionStorage.setItem(START_FLAG, "spielen"); }); await p.reload(); await p.waitForTimeout(1200); await hilfe(); };
  await p.goto(url); await p.waitForTimeout(800); await neuesSpiel(); await hilfe();
  const G = ["haflinger", "araber"];
  /* Tabellen */
  let r = await p.evaluate(G => { spiel.stufenAn = false; const o = {}, vor = tabellen(); ezrAuffrischen(); o.leer = tabellen() === vor && !spiel.eigeneRassen;
    o.nein = [ezrAnmelden("", G), ezrAnmelden("X", ["haflinger"]), ezrAnmelden("X", ["haflinger", "gibtsnicht"])].every(x => typeof x === "string");
    const n = RASSEN.length, V = ezrAnmelden("Goldstern", G); o.id = V.id; o.rassen = RASSEN.length === n; o.name = rasseById("eigen1").name; o.preis = [RASSE_PREIS.eigen1, (RASSE_PREIS.haflinger + RASSE_PREIS.araber) / 2];
    o.prof = [PROFIL.eigen1.koerper[0], (PROFIL.haflinger.koerper[0] + PROFIL.araber.koerper[0]) / 2]; o.kopf = [rasseById("eigen1").k.head, (rasseById("haflinger").k.head + rasseById("araber").k.head) / 2];
    o.fehlt = EZR_TAB.filter(([h]) => { try { h(); return false; } catch (e) { return true; } }).map(([h]) => String(h)); o.nan = JSON.stringify([...EZR_TAB.map(([h]) => h().eigen1), BAU_EINZEL.eigen1, rasseById("eigen1").k]).match(/NaN/);
    const Z = bauZielRasse("eigen1"), A = bauZielRasse("haflinger"), B = bauZielRasse("araber"); o.ziel = BAU_KEYS.every(k => Math.abs(Z[k] - (A[k] + B[k]) / 2) < .01);
    o.zieht = Array.from({ length: 400 }, () => marktRasse(Math.random).id).every(x => !ezrIst(x)) && rassenABC().every(x => !ezrIst(x.id));
    const q = neu("eigen1", 1), alt = neu("haflinger", 50, {}); o.krank = [erbTestKrankheiten(q), [...new Set([...erbTestKrankheiten(neu("haflinger", 3)), ...erbTestKrankheiten(neu("araber", 3))])]];
    o.wert = marktwert(q); o.typ = typeof typRoh(q); o.fremd = rasseById("eigen99").name; const u = JSON.parse(JSON.stringify(q)); u.rasse = "eigen99"; delete u.anteile; delete u.werte; delete u.bau; u.id = "unb"; try { ahnenFuellen(u); erzeugeWerte(u); marktwert(u); zeichnePferd("eigen99", u.farbe, {}); o.unb = true; } catch (e) { o.unb = e.message; }
    zeichnePferd("eigen1", q.farbe, {}); ezrAufgeben("eigen1"); o.weg = tabellen() === vor && !rasseByIdNur("eigen1"); function rasseByIdNur(i) { return EZR_RASSEN[i]; } o.nr = ezrAnmelden("Zweiter", G).id; ezrAufgeben(o.nr); return o; }, G);
  const nah = a => Math.abs(a[0] - a[1]) < .01 * Math.max(1, Math.abs(a[1]));
  ok("ohne eigene Rasse bleibt jede Tabelle gleich", r.leer); ok("falsche Anmeldungen werden abgelehnt", r.nein); ok("Name im Zuchtversuch", r.name === "Zuchtversuch Goldstern", r.name); ok("Preis, Werte, Kopf = Mittel der Gründerrassen", nah(r.preis) && nah(r.prof) && nah(r.kopf), [r.preis, r.prof, r.kopf]);
  ok("alle Tabellen gefunden, keine NaN", !r.fehlt.length && !r.nan, r.fehlt); ok("Zuchtziel = Schnitt der Gründerrassen", r.ziel); ok("Markt und Listen erwischen die eigene Rasse nicht", r.zieht && r.rassen);
  ok("Gentest zeigt genau die Krankheiten der Gründerrassen (25)", r.krank[0].length > 0 && [...r.krank[0]].sort().join() === [...r.krank[1]].sort().join(), r.krank); ok("Pferd der eigenen Rasse hat Wert und Typnote", r.wert > 0 && r.typ === "number", r.wert); ok("unbekannte Rasse stürzt nicht ab", r.fremd === "Eigene Rasse" && r.unb === true, r.unb); ok("nach dem Aufgeben alles wie vorher, Nummer nie doppelt", r.weg && r.nr === "eigen2", r.nr);
  /* Generationen */
  r = await p.evaluate(G => { const o = {}, g = q => { const l = lage(q, G); return l && l.gen; }, H = i => neu("haflinger", i), A = i => neu("araber", i);
    const f1 = kind(H(2), A(1)), f1b = kind(H(4), A(3)), f2 = kind(f1, f1b), f2b = kind(f1b, f1), f3 = kind(f2, f2b), rk = kind(H(6), f1), rk2 = kind(H(8), rk), f3r = kind(f3, H(5)), f4 = kind(f3, kind(f2, f2b));
    o.gen = [H(2), f1, f2, f3, f4, rk, rk2, f3r].map(g); o.a = [lage(f1, G).a, lage(rk, G).a, lage(rk2, G).a]; o.wenig = ezrZuWenig({ gruender: G }, lage(rk2, G).a);
    o.fremd = g(kind(f1, neu("friese", 1))); o.fremd2 = g(kind(kind(f1, neu("friese", 1)), f2)); o.rein = g(kind(H(2), H(3)));
    const X = kind(neu("hannoveraner", 2), neu("vollblut", 1)); o.hv = [X.rasse, (ezrLage(X, ["hannoveraner", "vollblut"], ezrPool()) || {}).gen, (ezrLage(X, ["hannoveraner", "araber"], ezrPool()) || {}).gen];
    /* Zukauf: Mischling mit erfundenem Stammbaum höchstens 2. Generation */
    const m = neuesPferd({ id: "zuk1", name: "Zukauf", rasse: "haflinger", geschlecht: "Stute", alter: 6, plaetze: ["haflinger", "araber", "haflinger", "araber", "haflinger", "araber", "haflinger", "haflinger"] }); ahnenFuellen(m); o.zuk = [g(m), JSON.stringify(m.anteile)]; return o; }, G);
  ok("Generationen: Gründer 0, dann 1 · 2 · 3 · 4, Rückkreuzung höchstens 2", r.gen.join() === "0,1,2,3,4,2,2,2", r.gen.join(" · ")); ok("Anteile aus dem Stammbaum", r.a[0].haflinger === 50 && r.a[1].haflinger === 75 && r.a[2].haflinger === 87.5 && !r.wenig.length, r.a); ok("fremde Rasse im Stammbaum passt nicht", r.fremd === null && r.fremd2 === null); ok("reines Fohlen bleibt Gründer", r.rein === 0);
  ok("Hannoveraner × Vollblut: 1. Generation, wenn beide Gründerrassen sind", r.hv[1] === 1, r.hv); ok("zugekaufter Mischling höchstens 2. Generation", r.zuk[0] === 2 && /araber/.test(r.zuk[1]), r.zuk);
  /* nachträgliche Anmeldung (Weg A), Mischlinge unverändert, Laden */
  r = await p.evaluate(G => { const o = {}, H = i => neu("haflinger", i), A = i => neu("araber", i), f1 = kind(H(2), A(1)), f2 = kind(f1, kind(H(4), A(3))), f3 = kind(f2, kind(kind(H(6), A(5)), kind(H(8), A(7)))), par = kind(neu("shetty", 2), A(1));
    const L = [f1, f2, f3, par, H(12)]; L.forEach((q, i) => { q.pflege = q.pflege || erzeugePflege(q); if (!spiel.boxen[i]) spiel.boxen.push({ ...JSON.parse(JSON.stringify(spiel.boxen[0])), nr: i + 1, pferd: null }); spiel.boxen[i].pferd = q; spiel.boxen[i].tot = false; });
    const bild = () => JSON.stringify(L.map(q => [q.rasse, q.anteile, marktwert(q), bauZiel(q), reinAnteil(q.anteile, q.rasse), istMischling(q), rasseText(q)])); const ohneText = s => JSON.stringify(JSON.parse(s).map(x => x.slice(0, 6)));
    const v = bild(); ezrAnmelden("Goldstern", G); const n = bild(); o.gleich = ohneText(v) === ohneText(n); o.zv = L.map(q => q.zv ? q.zv.gen : "-"); o.txt = [rasseText(f1), rasseText(par)]; o.ant = ezrListe()[0].anteil; const f = kind(f3, f2); o.neuesF = f.zv && f.zv.gen; o.ahn = f.ahnen.mutter.zv && f.ahnen.mutter.zg;
    const q = neu("eigen3", 1); o.id = ezrListe()[0].id; const e = neu(o.id, 2); e.pflege = erzeugePflege(e); spiel.boxen[4].pferd = e; o.rasse = rasseById(o.id).k; return o; }, G);
  ok("nachträglich angemeldet: Generationen zählen rückwirkend", r.zv.join() === "1,2,3,-,-", r.zv.join(" · ")); ok("Preis, Rasse, Zuchtziel der Mischlinge unverändert (6)", r.gleich); ok("Rassename „Zuchtversuch Goldstern“ nur für passende Pferde", r.txt[0] === "Zuchtversuch Goldstern" && !/Zuchtversuch/.test(r.txt[1]), r.txt); ok("neues Fohlen bekommt das Kennzeichen", r.neuesF === 4 || r.neuesF === 3, r.neuesF); ok("Ahnentafel merkt sich den Zuchtversuch", !!r.ahn);
  const kB = JSON.stringify(r.rasse), id = r.id; await laden();
  r = await p.evaluate(id => ({ n: rasseById(id).name, k: JSON.stringify(rasseById(id).k), zv: spiel.boxen.slice(0, 3).map(b => b.pferd && b.pferd.zv && b.pferd.zv.gen), e: spiel.boxen[4].pferd.rasse, w: marktwert(spiel.boxen[4].pferd), start: window.spielGestartet }), id);
  ok("speichern und laden: Rasse, Körper und Generationen gleich (2)", r.n === "Zuchtversuch Goldstern" && r.k === kB && r.zv.join() === "1,2,3" && r.e === id && r.w > 0 && r.start, [r.n, r.zv, r.w]);
  /* Anzeige der Box eines Pferdes mit eigen… und einige Nächte */
  await p.evaluate(() => { spiel.stufenAn = false; aktBox = 4; aktenModus = "steckbrief"; zeigeSchirm(null); zeigeStall(); }); await p.waitForTimeout(400);
  r = await p.evaluate(() => { const o = {}; const L = spiel.boxen.slice(0, 3).map(b => b.pferd); L.forEach(q => { q.geb = { s: 0, j: q.geb.j - 6 }; delete q.zv; }); o.jz = jzJetzt();   /* Kennzeichen weg: der Jahreszeitwechsel muss sie neu setzen; Pferde jeden Tag versorgt */
    for (let i = 0; i < 9; i++) { L.forEach((q, k) => { const b = spiel.boxen[k]; b.pferd = q; b.tot = false; b.krippeVoll = true; b.mistig = false; b.mistStufe = 0; q.befunde = []; if (q.pflege) q.pflege.gesundheit = 100; }); naechsteNacht(); } o.jz = jzJetzt() - o.jz; o.zv = spiel.boxen.slice(0, 3).map(b => b.pferd && b.pferd.zv && b.pferd.zv.gen); o.tag = spiel.tag; return o; }); ok("neun Nächte mit Jahreszeitwechsel laufen", r.tag >= 9 && r.jz === 1 && r.zv.join() === "1,2,3", r);
  /* Datei und zwei Spielstände */
  r = await p.evaluate(() => { const D = dateiPruefen(JSON.stringify(standDatei(spiel))); platzSchreiben(1, spiel); return { s: !!D.s, n: D.s && D.s.eigeneRassen[0].name, fehler: D.fehler }; }); ok("Datei-Spielstand enthält die Rasse", r.s && r.n === "Goldstern", r);
  await p.evaluate(() => { spiel.platz = 1; speichern(); speichernJetzt(); sessionStorage.removeItem(START_FLAG); }); await p.reload(); await p.waitForTimeout(900); await neuesSpiel(); await hilfe();
  r = await p.evaluate(() => { const o = { leer: !Object.keys(EZR_RASSEN).length && !PROFIL.eigen1 && !PROFIL.eigen3 && !spiel.eigeneRassen }; const V = ezrAnmelden("Silbermond", ["isi", "fjord", "shetty"]); o.id = V.id; o.n = rasseById(V.id).name; speichern(); speichernJetzt(); platzSchreiben(2, spiel); const a = lesenPlatz(1).spiel, b = lesenPlatz(2).spiel; o.p = [a.eigeneRassen.map(x => x.name), b.eigeneRassen.map(x => x.name)]; return o; });
  ok("neues Spiel startet ohne die Rasse des alten", r.leer); ok("zwei Plätze, verschiedene Rassen, nichts vermischt (1)", r.p[0].join() === "Goldstern" && r.p[1].join() === "Silbermond" && r.n === "Zuchtversuch Silbermond", r.p);
  /* Kein Zug zum Wunschziel (11) */
  r = await p.evaluate(G => { const V = ezrAnmelden("Riese", G); V.ziel = { bau: { rahmen: 95 } }; ezrAbgleich(); const S = Array.from({ length: 12 }, (_, i) => kind(neu("haflinger", 2 * i), neu("araber", 2 * i + 1))), m0 = mw(S.map(q => bauErgaenzen(q).rahmen)); let L = S; for (let g = 0; g < 4; g++) L = Array.from({ length: 100 }, () => kind(L[Math.floor(Math.random() * L.length)], L[Math.floor(Math.random() * L.length)]));
    const z = bauZiel(S[0]).rahmen, o = { start: m0, ende: mw(L.map(q => bauErgaenzen(q).rahmen)), z, einz: bauZielRasse(V.id).rahmen }; V.anerkannt = 1; ezrAbgleich(); o.danach = bauZielRasse(V.id).rahmen; return o; }, G);
  ok("ohne Zuchtwahl wandert der Rahmen nicht zum Wunschziel 95 (11)", Math.abs(r.ende - r.z) < 12 && Math.abs(r.einz - r.z) < 1, r); ok("Wunschziel gilt erst ab der Anerkennung", r.danach === 95);
  console.log(rot ? rot + " rot" : "alles grün"); await b.close(); process.exit(rot ? 1 : 0);
})();
