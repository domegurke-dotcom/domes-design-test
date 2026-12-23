// 23.12.2026 (Dome): Brandzeichen sichtbar auf dem Fell – nur Pferde mit Brand, richtige Stelle, Seite und Art. MOTOR=1 prüft den Motor der App.
const { chromium } = require("playwright"), path = require("path");
const DATEI = process.env.MOTOR ? path.resolve(__dirname, "../../zuchtstall-app/motor/index.html") : path.resolve(__dirname, "../index.html");
let rot = 0; const ok = (n, b, x) => { console.log((b ? "✓ " : "✗ ") + n + (b ? "" : " – " + JSON.stringify(x))); if (!b) rot++; };
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), fehler = []; pg.on("pageerror", e => fehler.push(e.message));
  await pg.goto("file:///" + DATEI.replace(/\\/g, "/")); await pg.waitForTimeout(900);
  await pg.click("#smNeu"); await pg.waitForTimeout(150); await pg.fill("#chName", "Test"); await pg.click("#chLos"); await pg.waitForTimeout(150);
  await pg.click("#dlgKnoepfe button"); await pg.click('[data-immo="pension"]'); await pg.fill("#kaufName", "Hof"); await pg.click("#dlgKnoepfe button:first-child"); await pg.waitForTimeout(400);
  const E = await pg.evaluate(() => {
    const R = {}; for (const r of RASSEN) { const L = R[r.id] = []; for (let i = 0; i < 12; i++) { const p = neuesPferd({ rasse: r.id, geschlecht: i % 2 ? "Stute" : "Hengst", alter: 6, name: "x" }), B = brandFellVon(p); L.push(B && { ort: B.ort, s: B.seite, k: B.kalt, nr: B.nr, g: p.geschlecht[0], n: /<(path|text|g|circle|rect)/.test(B.svg) }); } }
    const m = (r, a, g, f) => { const p = neuesPferd({ rasse: r, geschlecht: g || "Stute", alter: a, name: "y" }); if (f) p.farbe = f; return p; }, z = (p, o) => zeichnePferd(p.rasse, p.farbe, { seed: p.id, statisch: 1, ...kopfOpt(p), ...o }).svg, da = s => (s.match(/class="fell-brand"/g) || []).length;
    const o = m("oldenburger", 6), l = m("lusitano", 6), t = m("tennessee", 6), f = m("hannoveraner", 6); f.geb = null;
    const jung = m("oldenburger", 0.1), k2 = m("kwpn", 2), k5 = m("kwpn", 5); 
    let us = null; for (let i = 0; i < 40 && !us; i++) { const p = m("mustang", 5); if (usBrandVon(p)) us = p; }
    const heiss = []; for (const fa of ["rappe", "dunkelbrauner", "schwarzbrauner", "brauner", "fuchs", "palomino", "weissfalbe", "perlino", "isabell", "schimmel"]) for (const r of ["trakehner", "kwpn", "selle", "oldenburger"]) { const c = (/fell-brand[^>]*style="color:#([0-9a-f]{6})/.exec(z(m(r, 6, "Stute", fa))) || [])[1]; heiss.push([r, fa, c, c ? Math.max(...[0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16))) : 999]); }
    return { heiss, R, old: da(z(o)), oldText: (z(o).match(/class="fell-brand"[^>]*/) || [])[0], lusL: da(z(l)), lusR: da(z(l, { brandSeite: "R" })), ten: da(z(t)), jung: [jung.geb ? alterJahre(jung) : null, !!brandFellVon(jung)], k2: !!brandFellVon(k2), k5: !!brandFellVon(k5), us: us && [!!brandFellVon(us), /us-brand/.test(z(us)), da(z(us))],
      nr: [brandFellVon(o).nr, nrVon(o).slice(-4, -2)], gleich: brandFellVon(o) === brandFellVon(o), pass: (() => { spiel.boxen[0].pferd = o; const q = passSvg(0); return q && da(q.svg); })() };
  });
  const alle = (r, f) => E.R[r].every(f), ohne = ["vollblut", "traber", "franztraber", "tennessee", "foxtrotter", "morgan", "marwari"];
  for (const r of ohne) ok(r + ": kein Brand", alle(r, x => !x), E.R[r]);
  for (const r of ["hannoveraner", "oldenburger", "trakehner", "sportpferd", "tekke", "poa", "reitpony", "selle"]) ok(r + ": linker Schenkel, Heißbrand", alle(r, x => x && x.ort === "schenkel" && x.s === "L" && !x.k), E.R[r]);
  for (const r of ["holsteiner", "kwpn", "westfale"]) ok(r + ": linke Hüfte", alle(r, x => x && x.ort === "kruppe" && x.s === "L"), E.R[r]);
  ok("lusitano: rechts", alle("lusitano", x => x && x.s === "R"), E.R.lusitano); ok("standardbred: Hals rechts, Gefrierbrand", alle("standardbred", x => x && x.ort === "hals" && x.s === "R" && x.k), E.R.standardbred);
  ok("andalusier: Hengst links, Stute rechts", E.R.andalusier.filter(x => x && x.nr === "").every(x => x.s === (x.g === "S" ? "R" : "L")), E.R.andalusier);
  ok("araber: Sattellage, Gefrierbrand", alle("araber", x => x && x.ort === "sattel" && x.k), E.R.araber);
  ok("jeder Brand hat ein Zeichen", Object.values(E.R).flat().every(x => !x || x.n)); ok("Zeichnung zeigt den Brand", E.old === 1 && /data-seite="L"/.test(E.oldText), E.oldText);
  ok("Heißbrand immer dunkel, auch auf Rappen (Dome 23.12.2026)", E.heiss.every(x => x[3] < 60), E.heiss.filter(x => x[3] >= 60));
  ok("rechter Brand nur auf der rechten Seite", E.lusL === 0 && E.lusR === 1, [E.lusL, E.lusR]); ok("Tennessee Walker ohne", E.ten === 0); ok("Fohlen noch ohne", !E.jung[1], E.jung);
  ok("KWPN erst ab 3 Jahren", !E.k2 && E.k5, [E.k2, E.k5]); ok("US-Mustang nur Gefrierbrand der Behörde", E.us && !E.us[0] && E.us[1] && E.us[2] === 0, E.us);
  ok("Nummer aus der Lebensnummer", E.nr[0] === E.nr[1], E.nr); ok("Zwischenspeicher", E.gleich); ok("Pass liest den Brand nicht als Abzeichen", !E.pass, E.pass); ok("keine Seitenfehler", !fehler.length, fehler);
  await b.close(); console.log(rot ? "FEHLER " + rot : "alles ok"); process.exit(rot ? 1 : 0);
})().catch(e => { console.log("✗ " + e.stack); process.exit(1); });
