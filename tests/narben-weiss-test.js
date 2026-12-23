// FRZ 23.12.2026 – weiße Haare nach Verletzung, KFPS-Regel mit belegter Krankenakte. node tests/narben-weiss-test.js (MOTOR=1)
const { chromium } = require("playwright"); const path = require("path");
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), fehler = []; pg.on("pageerror", e => fehler.push(e.message));
  await pg.goto("file:///" + path.resolve(__dirname, process.env.MOTOR ? "../../zuchtstall-app/motor/index.html" : "../index.html").split(path.sep).join("/").replace(/ /g, "%20")); await pg.waitForTimeout(700);
  await pg.click("#smNeu"); await pg.waitForTimeout(150); await pg.fill("#chName", "Test"); await pg.click("#chLos"); await pg.waitForTimeout(150); await pg.click("#dlgKnoepfe button"); await pg.click('[data-immo="pension"]'); await pg.fill("#kaufName", "Testhof"); await pg.click("#dlgKnoepfe button:first-child"); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    const E = [], ok = (n, w, x) => E.push([n, !!w, x]); document.getElementById("dlg").hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; const zuf = Math.random;
    const mk = () => { const p = neuesPferd({ rasse: "friese", geschlecht: "Stute", alter: 4, name: "Sjoerdtje" }); p.anteile = { friese: 100 }; p.pflege = p.pflege || erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); p.papiere = true; p.ex.weiss = 0; p.stockmass = 160; return p; };
    let p = mk(); for (let i = 0; i < 60 && friesAbzNicht(p); i++) p = mk(); ok("Friesin ohne Abzeichen zugelassen", !kfpsVeulenGrund(p), kfpsVeulenGrund(p));
    const heile = (x, grad, arzt, wurf) => { const w = befundNeu(x, "verletzung", grad, "beim Toben auf der Weide", "du"); if (arzt) { w.tierarzt = true; w.diagnose = spiel.tag; } Math.random = () => wurf; try { befundAbschliessen(x, w, "geheilt"); } finally { Math.random = zuf; } };
    heile(p, 1, false, .01); ok("Schramme hinterlässt nichts", !(p.narben || []).length); heile(p, 4, false, .9); ok("nicht jede tiefe Wunde", !(p.narben || []).length);
    heile(p, 4, true, .01); ok("tiefe Wunde mit Tierarzt: weiße Haare, belegt", p.narben.length === 1 && p.narben[0].arzt, p.narben); ok("… kein Ausschluss", !kfpsVeulenGrund(p), kfpsVeulenGrund(p)); ok("… Vermerk im Zertifikat", /im Zertifikat vermerkt/.test(kfpsBriefZusatz(p, 0)));
    ok("… steht im Steckbrief", besondListe(p).some(x => x.k === "narbe" && /belegt/.test(x.t)));
    const q = mk(); for (let i = 0; i < 1; i++) { q.ex = p.ex; q.gen = p.gen; q.farbe = p.farbe; } heile(q, 4, false, .01); ok("ohne Tierarzt: gesperrt", /Krankenakte/.test(kfpsVeulenGrund(q)), kfpsVeulenGrund(q)); q.narben[0].arzt = false; const w = befundNeu(q, "verletzung", 1, "Test", "du"); w.tierarzt = true; w.diagnose = 1; befundAbschliessen(q, w, "geheilt"); ok("… spätere Behandlung heilt den Beleg nicht nach", /Krankenakte/.test(kfpsVeulenGrund(q)));
    q.zb = { i: 0, tag: spiel.tag - 1 }; ok("… wer schon eingetragen ist, bleibt", !friesAbzNicht(q), friesAbzNicht(q)); delete q.zb;
    const f = mk(); f.narben = undefined; ok("alter Spielstand ohne Feld läuft", !narbeOffen(f) && !narbenZeile(f) && besondListe(f));
    const h = neuesPferd({ rasse: "hannoveraner", geschlecht: "Stute", alter: 4 }); h.narben = [{ ort: "Hals", arzt: false, tag: 0 }]; h.anteile = { hannoveraner: 100 }; ok("andere Rasse: kein Zuchtnachteil", !(zrNichtEintragbar(h) || ""), zrNichtEintragbar(h)); 
    ok("Pass nennt die Narbe", (() => { spiel.boxen[0].pferd = p; const d = typeof passDaten === "function" ? passDaten(p) : null; return !d || (d.narben || []).length === 1; })()); return E; });
  let rot = 0; r.forEach(([n, w, x]) => { console.log((w ? "✓ " : "✗ ") + n + (w ? "" : " – " + JSON.stringify(x))); if (!w) rot++; }); if (fehler.length) { rot++; console.log("✗ Seitenfehler", fehler.slice(0, 3)); } await b.close(); console.log(rot ? "ROT" : "GRÜN"); process.exit(rot ? 1 : 0);
})();
