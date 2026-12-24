/* Versteckter Tobiano (24.12.2026): sieht einfarbig aus, Gentest zeigt ihn; MOTOR=1 prüft die App */
const { chromium } = require("playwright"), path = require("path");
(async () => { const b = await chromium.launch(), p = await b.newPage(), err = []; p.on("pageerror", (e) => err.push(e.message));
  await p.goto("file:///" + path.join(__dirname, process.env.MOTOR ? "../../zuchtstall-app/motor/index.html" : "../index.html").replace(/\\/g, "/").replace(/ /g, "%20")); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const g = genNorm({ ...neuesPferd({ rasse: "tinker", geschlecht: "Stute", alter: 6, name: "A" }).gen, To: ["To", "n"], O: ["n", "n"], Lp: ["n", "n"], G: ["g", "g"], Rn: ["n", "n"], Sw: ["n", "n"] });
    const x = neuesPferd({ rasse: "tinker", geschlecht: "Stute", alter: 6, name: "B", farbe: "to_dunkelbrauner" }); let v = 0; for (let i = 0; i < 2000; i++) { const q = neuesPferd({ rasse: "trakehner", geschlecht: "Stute", alter: 6, name: "C" + i }); if (q.ex.tw < .03) v++; }
    return { sichtbar: farbeAus(g, { tw: .5 }), versteckt: farbeAus(g, { tw: .01 }), alt: farbeAus(g, {}), gewaehlt: x.ex.tw >= .03 && /schecke|^to_/.test(x.farbe), anteil: v / 2000 }; });
  const ok = (t, c) => console.log((c ? "✓ " : "✗ ") + t);
  ok("To mit sichtbarem Weiß ist Schecke – " + r.sichtbar, /schecke|^to_/.test(r.sichtbar)); ok("To versteckt sieht einfarbig aus – " + r.versteckt, !/schecke|^to_/.test(r.versteckt));
  ok("alte Pferde ohne Anlage bleiben Schecken", r.alt === r.sichtbar); ok("gewählte Schecke ist sichtbar", r.gewaehlt); ok("Anteil versteckt klein – " + r.anteil, r.anteil > 0 && r.anteil < .07); ok("keine Fehler " + err.slice(0, 2).join(" "), !err.length);
  await b.close(); })();
