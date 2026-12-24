// Runder Bauch tragender Stuten (24.12.2026): Verlauf, nur Tragende, nur der Bauch. MOTOR=1 prüft den Motor der App.
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } }); let rot = 0; const ok = (n, x, i) => { console.log((x ? "✓ " : "✗ ") + n + (i != null ? " – " + i : "")); if (!x) rot++; };
  p.on("pageerror", e => ok("Seitenfehler", false, e.message));
  await p.goto("file:///" + path.join(__dirname, "..", process.env.MOTOR ? "../zuchtstall-app/motor" : "", "index.html").replace(/\\/g, "/")); await p.waitForTimeout(800);
  await p.click("#smNeu"); await p.waitForTimeout(150); await p.fill("#chName", "Test"); await p.click("#chLos"); await p.waitForTimeout(150); await p.click("#dlgKnoepfe button"); await p.click('[data-immo="pension"]'); await p.fill("#kaufName", "Testhof"); await p.click("#dlgKnoepfe button:first-child"); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const o = {}, S = neuesPferd({ id: "st1", name: "Stute", rasse: "hannoveraner", geschlecht: "Stute", alter: 8 }); S.pflege = erzeugePflege(S); o.leer = [tragBauch(S), fzOpt(S).trag];
    S.traechtig = { geburt: jzJetzt() + 4 }; const V = []; for (let t = 0; t < 4 * tpj(); t++) { S.traechtig.geburt = jzJetzt() + 4 - t / tpj(); V.push(tragBauch(S)); } o.V = V; S.traechtig.geburt = jzJetzt() + .1; o.opt = fzOpt(S).trag;
    const Z = (t, fz = 5, r = "hannoveraner") => zeichnePferd(r, "brauner", { seed: "a", statisch: 1, fz, trag: t }).svg; o.anders = Z(1) !== Z(0) && Z(.5) !== Z(1); const A = Z(0), B = zeichnePferd("hannoveraner", "brauner", { seed: "a", statisch: 1, fz: 5 }).svg, nr = s => (s.match(/ d="[^"]*"/g) || []).join(); o.null = nr(A) === nr(B); o.nullRest = [A.length, B.length];
    { S.traechtig.geburt = jzJetzt() + .1; const d = x => (JSON.stringify(x).match(/ d=[^>]{20,400}/g) || []).join(), bx = spiel.boxen[0], al = bx.pferd; bx.pferd = S; const mit = d(passSvg(0)); delete S.traechtig; const ohne = d(passSvg(0)); bx.pferd = al; o.pass = [mit === ohne, mit.length]; } o.alle = RASSEN.filter(x => /NaN|undefined/.test(Z(1, 5, x.id)) || /NaN|undefined/.test(Z(1, 9, x.id)) || /NaN|undefined/.test(Z(1, 1, x.id))).map(x => x.id); return o; });
  ok("nicht tragend: kein Bauch", r.leer[0] === 0 && r.leer[1] === undefined); ok("Bauch wächst nur, nie zurück", r.V.every((x, i) => !i || x >= r.V[i - 1]), r.V.join(" "));
  ok("erste Hälfte unsichtbar, am Ende voll", r.V.slice(0, r.V.length / 2).every(x => x === 0) && r.V[r.V.length - 1] >= .95); ok("Zeichnung bekommt den Wert", r.opt >= .95, r.opt); ok("Stufen sehen verschieden aus", r.anders); ok("ohne Trächtigkeit unverändert", r.null); ok("Pass-Zeichnung bleibt gleich", r.pass[0] && r.pass[1] > 500, r.pass.join()); ok("alle Rassen ohne Zeichenfehler", !r.alle.length, r.alle.join());
  console.log(rot ? rot + " Fehler" : "alles grün"); await b.close(); process.exit(rot ? 1 : 0);
})();
