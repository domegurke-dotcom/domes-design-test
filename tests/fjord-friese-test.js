// FJS + FT (24.12.2026): Fjord-Schweif nach Pflege und Friesentyp. MOTOR=1 prüft den Motor der App.
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } }); let rot = 0; const ok = (n, x, i) => { console.log((x ? "✓ " : "✗ ") + n + (i != null ? " – " + i : "")); if (!x) rot++; };
  p.on("pageerror", e => ok("Seitenfehler", false, e.message));
  await p.goto("file:///" + path.join(__dirname, "..", process.env.MOTOR ? "../zuchtstall-app/motor" : "", "index.html").replace(/\\/g, "/")); await p.waitForTimeout(800);
  await p.click("#smNeu"); await p.waitForTimeout(150); await p.fill("#chName", "Test"); await p.click("#chLos"); await p.waitForTimeout(150); await p.click("#dlgKnoepfe button"); await p.click('[data-immo="pension"]'); await p.fill("#kaufName", "Testhof"); await p.click("#dlgKnoepfe button:first-child"); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const o = {}, m = a => a.reduce((x, y) => x + y, 0) / a.length;
    /* Fjord: echte Funktion der Nacht über viele Tage, bei jedem Spieltempo gleich viele Jahreszeiten */
    const F = (id, r = "fjord") => { const q = neuesPferd({ id, name: "Fj", rasse: r, geschlecht: "Stute", alter: 7, rein: true }); q.dreck = { fell: 0, maehne: 0 }; return q; };
    const f = F("fj1"); o.start = [schweifPfl(f), schweifStufe(f), schweifTxt(f)];
    f.dreck.maehne = 80; let t = 0; while (schweifPfl(f) > 0 && t < 200) { schweifNacht(f); t++; } o.ab = t / tpj(); o.abTxt = schweifTxt(f); o.st3 = schweifStufe(f);
    f.dreck.maehne = 10; t = 0; while (schweifPfl(f) < 100 && t < 200) { schweifNacht(f); t++; } o.auf = t / tpj(); o.st0 = schweifStufe(f);
    f.dreck.maehne = 45; const v = schweifPfl(f); schweifNacht(f); o.mitte = schweifPfl(f) === v;
    const h = F("ha1", "haflinger"); h.dreck.maehne = 90; schweifNacht(h); o.andere = h.schweifPfl === undefined && schweifTxt(h) === "" && kopfOpt(h).schweifPfl === undefined;
    const bild = (farbe, s) => zeichnePferd("fjord", farbe, { seed: "x", statisch: 1, schweifPfl: s }).svg;
    o.farben = RASSEN.find(x => x.id === "fjord").farben.map(c => [0, 1, 2, 3].map(s => /class="fj-ende"/.test(bild(c, s))).join()); o.warmblut = /fj-ende/.test(zeichnePferd("hannoveraner", "brauner", { seed: "x", schweifPfl: 3 }).svg);
    f.pflege = erzeugePflege(f); ahnenFuellen(f); f.schweifPfl = 30; f.schweifRicht = 1; spiel.boxen[0].pferd = f; spiel.boxen[0].tot = false; o.nacht0 = f.schweifPfl; f.dreck.maehne = 95; befundeNacht(); o.nacht1 = f.schweifPfl;
    /* Friese */
    const H = []; for (let i = 0; i < 600; i++) { const q = neuesPferd({ id: "fr" + i, rasse: "friese", geschlecht: i % 2 ? "Hengst" : "Stute", alter: 6, name: "T", rein: true }); bauErgaenzen(q); H.push(q); }
    const g = s => H.filter(q => typStufe(q) === s); o.typ = m(H.map(q => q.typF)); o.anteil = [0, 1, 2].map(s => g(s).length / 6);
    o.wert = [0, 1, 2].map(s => m(g(s).map(q => marktwert(q)))); o.koerper = [0, 1, 2].map(s => m(g(s).map(q => merkNoten(q).koerper)));
    const alt = JSON.parse(JSON.stringify(H[5])); delete alt.typF; const bv = JSON.stringify(alt.bau); typVon(alt); o.alt = JSON.stringify(alt.bau) === bv && alt.typF >= 2 && alt.typF <= 98;
    const K = H.reduce((a, q) => q.typF < a.typF ? q : a), M = H.reduce((a, q) => q.typF > a.typF ? q : a), kind = (x, y) => m(Array.from({ length: 200 }, (_, i) => { const c = { id: "k" + i, rasse: "friese", anteile: { friese: 100 }, geschlecht: "Stute" }; bauErben(x, y, c); return c.typF; }));
    o.erb = [kind(K, K), kind(K, M), kind(M, M), K.typF, M.typF]; o.disz = [typDiszF(M, "dressur"), typDiszF(K, "dressur"), typDiszF(K, "fahren"), typDiszF(M, "springen")];
    o.fremd = typVon(F("ha2", "haflinger")) === null && typZeile(F("ha3", "haflinger")) === ""; spiel.admin = false; o.zeile = typZeile(M); spiel.admin = true; o.zeileA = typZeile(M); spiel.admin = false;
    return o; });
  ok("Fjord startet gepflegt", r.start[0] === 80 && r.start[1] === 0, r.start[2]);
  ok("verfilzt: in 1–2,5 Jahreszeiten stark abgebrochen", r.ab >= 1 && r.ab <= 2.5 && r.st3 === 3, r.ab.toFixed(1) + " Jz · " + r.abTxt);
  ok("gekämmt: wächst in rund 1 Jahr nach", r.auf >= 3.5 && r.auf <= 4.5 && r.st0 === 0, r.auf.toFixed(1) + " Jz");
  ok("dazwischen ändert sich nichts", r.mitte); ok("andere Rassen unberührt", r.andere && !r.warmblut);
  ok("alle Fjordfarben: Stufe 0 wie bisher, 1–3 mit dunklem Ende", r.farben.every(x => x === "false,true,true,true"), r.farben.length + " Farben"); ok("echte Nacht senkt den Wert bei verfilztem Schweif", r.nacht1 < r.nacht0, r.nacht0 + " → " + r.nacht1);
  ok("Friesentyp: Mitte um 58", Math.abs(r.typ - 58) < 4, r.typ.toFixed(1)); ok("alle drei Typen kommen vor", r.anteil.every(x => x > 5), r.anteil.map(x => x.toFixed(0) + " %").join(" · "));
  ok("Marktwert der Typen gleich (±12 %)", Math.max(...r.wert) / Math.min(...r.wert) < 1.12, r.wert.map(Math.round).join(" · ")); ok("Körpernote der Typen gleich (±0,3)", Math.max(...r.koerper) - Math.min(...r.koerper) < .3);
  ok("alter Spielstand: Körperwerte bleiben, Typ wird abgelesen", r.alt); ok("Vererbung: Fohlen liegt zwischen den Eltern", r.erb[0] < 25 && r.erb[2] > 80 && r.erb[1] > 35 && r.erb[1] < 70, r.erb.map(Math.round).join(" · "));
  ok("Dressur/Fahren höchstens +2 %, sonst nichts", r.disz[0] > 1 && r.disz[0] <= 1.02 && r.disz[1] === 1 && r.disz[2] > 1 && r.disz[2] <= 1.02 && r.disz[3] === 1); ok("andere Rassen ohne Typ", r.fremd);
  ok("Zahl nur für Admin", !/\(\d+\)/.test(r.zeile) && /\(\d+\)/.test(r.zeileA));
  await p.evaluate(() => { spiel.stufenAn = false; aktBox = 0; aktenModus = "pflege"; putzModus = true; zeigeSchirm(null); zeigeStall(); zeigeAkte(); }).catch(() => {}); await p.waitForTimeout(300);
  if (process.env.BILD) await p.screenshot({ path: process.env.BILD });
  console.log(rot ? rot + " rot" : "alles grün"); await b.close(); process.exit(rot ? 1 : 0);
})();
