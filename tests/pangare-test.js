// Pangaré (22.12.2026): Zielton je Grundfarbe, Schwarzbraune mit Kupfermaul, Rappen ohne sichtbares Pangaré. Start: node tests/pangare-test.js (auch MOTOR=1)
const { chromium } = require("playwright"), path = require("path");
const R = process.env.MOTOR ? path.join(__dirname, "..", "..", "zuchtstall-app", "motor") : path.join(__dirname, "..");
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } }); const f = []; p.on("pageerror", e => f.push(e.message)); let rot = 0; const pr = (x, t) => { console.log((x ? "✓ " : "✗ ") + t); if (!x) rot++; };
  await p.goto("file:///" + path.join(R, "index.html").replace(/\\/g, "/")); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const aus = {}; for (const [n, gen, farbe] of [["brauner", { E: "Ee", A: "Aa" }, "brauner"], ["fuchs", { E: "ee", A: "aa" }, "fuchs"], ["schwarzbrauner", { E: "EE", A: "tt" }, "schwarzbrauner"], ["rappe", { E: "EE", A: "aa" }, "rappe"]])
      aus[n] = [.2, .55, .7, .9].map(w => { const q = { id: "pg" + n, rasse: "hannoveraner", farbe, gen: genNorm(genAusFarbe(farbe, "hannoveraner")), ex: { ...exVon({ id: "pg" + n, rasse: "hannoveraner", farbe }), pangare: w }, geschlecht: "Stute", geb: null }; try { const o = kopfOpt(q), z = zeichnePferd("hannoveraner", farbe, { statisch: 1, seed: "a", ...o }).svg; return [kopfZeichen(q).maul, o.pangareK, /id="pg-/.test(z), /id="pgf-/.test(z), !/NaN|undefined/.test(z)]; } catch (e) { return "FEHLER " + e.message; } }); return aus; });
  console.log(JSON.stringify(r));
  for (const n of ["brauner", "fuchs", "schwarzbrauner"]) { pr(r[n][0][1] === 0 && !r[n][0][2], n + ": ohne Anlage nichts zu sehen"); pr([1, 2, 3].every(i => r[n][i][1] === i && r[n][i][2] && r[n][i][3] && r[n][i][4]), n + ": Stufen 1–3 gezeichnet"); }
  pr(r.schwarzbrauner.every(x => x[0] === "kupfer"), "Schwarzbraune behalten das Kupfermaul (Text)"); pr(r.rappe.every(x => x[1] === 0 && !x[2]), "Rappe: Pangaré unsichtbar"); pr(!f.length, "keine Seitenfehler " + f.join(" | "));
  await b.close(); console.log(rot ? rot + " rot" : "alles grün"); process.exit(rot ? 1 : 0); })();
