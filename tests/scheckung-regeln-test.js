// 23.12.2026 – SAB1/SAB2, TOF, FRO: Kaltblut-Sabino, W20 neben anderen KIT-Formen, Tobiano/Overo in weiteren Rassen, Lethal-White-Gentest beim Paint. node tests/scheckung-regeln-test.js (MOTOR=1)
const { chromium } = require("playwright"); const path = require("path");
const SEITE = "file:///" + path.resolve(__dirname, process.env.MOTOR ? "../../zuchtstall-app/motor/index.html" : "../index.html").split(path.sep).join("/").replace(/ /g, "%20");
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), fehler = []; pg.on("pageerror", e => fehler.push(e.message)); await pg.goto(SEITE); await pg.waitForTimeout(1500);
  const r = await pg.evaluate(() => {
    const E = [], ok = (n, w, x) => E.push([n, !!w, x]), roh = o => genNorm(Object.assign(Object.fromEntries(GENE.map(([k, , , rez]) => [k, [rez, rez]])), o));
    const pf = (rasse, gen, x) => { const p = { id: "sr-" + rasse + JSON.stringify(gen), name: "Test", rasse, geschlecht: "Stute", geb: 0, gen: roh({ E: ["E", "E"], A: ["A", "a"], ...gen }), ex: exZufall(zufall("sr1")), swV: 1, swV2: 1, nd1V: 1, dunCrV: 1, g2V: 1, ...x }; p.farbe = farbeAus(p.gen, p.ex); genVon(p); return p; };
    const c = pf("clydesdale", { Sb: ["Sb", "Sb"] }); c.ex.muster = .99; ok("Clydesdale: alter Wert Sb wird Kaltblut-Sabino", c.gen.Sb.join() === "DS,DS", c.gen.Sb.join()); ok("… zwei Anlagen nicht fast weiß", musterStufeVon(c) === 2, musterStufeVon(c)); ok("… sieht aus wie ein Sabino", /^sa_/.test(c.farbe), c.farbe);
    const h = gentestHTML(c); ok("… Labor findet kein Sabino 1", /n \/ n/.test(h) && /kein Labor kann sie nachweisen/.test(h));
    const t = pf("tennessee", { Sb: ["Sb", "Sb"] }); ok("Tennessee Walker Sb/Sb fast weiß", musterStufeVon(t) === 3); ok("… Test zeigt Sabino 1", /Sabino 1, reinerbig/.test(gentestHTML(t)));
    const z = zufall("cly"); let ds = 0, sb = 0; for (let i = 0; i < 1000; i++) { const x = allel("clydesdale", "Sb", z); if (x === "DS") ds++; if (x === "Sb") sb++; } ok("neue Clydesdales nur DS", ds > 60 && !sb, ds);
    const k = genNorm(roh({ To: ["To", "n"], W20: ["W20", "n"], Sb: ["n", "Sb"] })); ok("Tobiano + Sabino + W20 zusammen möglich", hat(k, "To") && hat(k, "Sb") && hat(k, "W20") && kitOk(k));
    let zus = 0, n = 0; const leer = roh({}); for (let i = 0; i < 600; i++) { const f = genVererben(k, leer); if (hat(f, "To")) { n++; if (hat(f, "W20")) zus++; } } ok("W20 geht mit dem Platz mit", n > 200 && zus === n, zus + "/" + n);
    ok("Häufigkeiten", genFreq("welshpony", "To") === .006 && genFreq("appaloosa", "To") === .015 && genFreq("shetty", "O") === .006 && !genFreq("clydesdale", "To"));
    const wp = pf("welshpony", { To: ["To", "n"] }); ok("Welsh Pony mit Tobiano nicht eintragbar", /nicht zugelassen/.test(zrNichtEintragbar(wp) || "")); const ap = pf("appaloosa", { To: ["To", "n"], Lp: ["Lp", "n"] }); ok("Appaloosa mit Tobiano: Verstoß", !farbeFrei(ap));
    const hp = pf("paint", { O: ["O", "n"] }, { geschlecht: "Hengst", tests: { krank: true } }); ok("Hengst: Vermerk Träger", /Lethal White: Träger/.test(a18GentestVermerk(hp)), a18GentestVermerk(hp));
    return E; });
  // Paint-Stute: Pflicht-Gentest bei der Eintragung, im echten Spiel
  await pg.click("#smNeu"); await pg.waitForTimeout(150); await pg.fill("#chName", "Test"); await pg.click("#chLos"); await pg.waitForTimeout(150); await pg.click("#dlgKnoepfe button"); await pg.click('[data-immo="pension"]'); await pg.fill("#kaufName", "Testhof"); await pg.click("#dlgKnoepfe button:first-child"); await pg.waitForTimeout(400);
  const r2 = await pg.evaluate(() => { const E = [], ok = (n, w, x) => E.push([n, !!w, x]); document.getElementById("dlg").hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 90000;
    const mk = (rasse, o) => { const p = neuesPferd({ rasse, geschlecht: "Stute", alter: 4, name: "Dot" + o }); p.anteile = { [rasse]: 100 }; p.pflege = p.pflege || erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); p.papiere = true; genVon(p); p.gen.O = [o ? "O" : "n", "n"]; p.tests = {}; delete p.gentest; return p; };
    const p = mk("paint", 1), g0 = spiel.geld; ok("Paint-Trägerin: Test gemacht und bezahlt", olwsPflicht(p) && p.tests.krank && spiel.geld < g0); const br = JSON.stringify(spiel.post.find(x => /Pflicht-Gentest: Dot1/.test(x.betreff || x.titel || "")) || ""); ok("… Brief nennt Träger, keine Sperre", /Träger/.test(br) && /Züchten/.test(br), br.slice(0, 200)); ok("… nur einmal", !olwsPflicht(p)); const q = mk("paint", 0); olwsPflicht(q); ok("freie Stute: Vermerk frei", /„frei“/.test(JSON.stringify(spiel.post.find(x => /Dot0/.test(x.betreff || x.titel || "")) || ""))); ok("andere Rasse ohne Pflicht", !olwsPflicht(mk("quarter", 0)));
    let ein = null; for (let i = 0; i < 12 && !ein; i++) { const x = mk("paint", 0); x.name = "Ein" + i; zbEintragen(x, "schau", "Test", () => .5); if (x.zb && x.zb.i != null && x.zb.i <= 1) ein = x; } ok("Eintragung löst den Test aus", ein && ein.tests.krank, ein && ein.zb.i); return E; });
  r.push(...r2);
  let rot = 0; r.forEach(([n, w, x]) => { console.log((w ? "✓ " : "✗ ") + n + (w ? "" : " – " + x)); if (!w) rot++; }); if (fehler.length) { console.log("✗ Seitenfehler", fehler.slice(0, 3)); rot++; } await b.close(); console.log(rot ? "ROT" : "GRÜN"); process.exit(rot ? 1 : 0);
})();
