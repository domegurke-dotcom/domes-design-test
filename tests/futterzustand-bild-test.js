/* Futterzustand und Muskeln sichtbar (FZS, 24.12.2026): neun Stufen, drei Muskelstände, Pass neutral, alte Spielstände. Auch MOTOR=1. Bilder: BILDER_ORDNER=<Scratchpad> */
const { chromium } = require("playwright"), path = require("path");
const ORT = process.env.MOTOR ? path.join(__dirname, "..", "..", "zuchtstall-app", "motor", "index.html") : path.join(__dirname, "..", "index.html");
(async () => {
  let rot = 0; const ok = (b, t) => { console.log((b ? "✓ " : "✗ ") + t); if (!b) rot++; };
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } }), F = []; p.on("pageerror", e => F.push(e.message));
  await p.goto("file:///" + ORT.replace(/\\/g, "/")); await p.click("#smNeu"); await p.fill("#chName", "Test"); await p.click("#chLos");
  await p.click("#dlgKnoepfe button"); await p.click('[data-immo="pension"]'); await p.fill("#kaufName", "Testhof"); await p.click("#dlgKnoepfe button:first-child");
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    /* laufende Nummern (p12, h…) aus dem Bild nehmen, damit nur die Zeichnung zählt */
    const h = s => { s = String(s).replace(/p[0-9]+/g, "p"); let x = 0; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return x; };
    const o = {}, mk = (id, r, f, j) => { const q = neuesPferd({ id, name: "Probe", rasse: r, geschlecht: "Stute", farbe: f, rein: true }); q.geb = { j: datum().j - j, s: datum().s, t: 1 }; return q; };
    const bild = q => zeichnePferd(q.rasse, fb(q), { alterStufe: stufeKey(q), seed: q.id, geschlecht: q.geschlecht, typ: q.typ, statisch: 1, ...kopfOpt(q) }).svg, fest = fn => { const mr = Math.random; let z = 7; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = mr; } };
    const q = mk("fzt1", "hannoveraner", "brauner", 8); q.muskel = 0; o.alter = alterJZ(q);
    o.gleich = [fest(() => h(bild(q))), fest(() => h(bild(q)))];
    o.neun = []; for (let i = 1; i <= 9; i++) { q.fz = i; o.neun.push(fest(() => h(bild(q)))); }
    q.fz = 5; o.mu = []; for (const m of [0, Math.ceil(muskelMax() / 3), muskelMax()]) { q.muskel = m; o.mu.push([muStufe2D(q), fest(() => h(bild(q)))]); }
    delete q.fz; q.typ = "dick"; o.alt = [kopfOpt(q).fz, q.fz == null]; q.typ = "duenn"; o.alt2 = kopfOpt(q).fz; delete q.typ; o.alt3 = kopfOpt(q).fz;
    const j = mk("fzt2", "hannoveraner", "brauner", 2); j.muskel = 99; j.fz = 5; o.jung = [alterJZ(j), muStufe2D(j)];
    q.muskel = 0; o.passEcht = typeof passSvg === "function"; o.pass = o.passEcht ? [1, 5, 9].map(i => { const n = spiel.boxen.findIndex(x => !x.pferd); q.fz = i; spiel.boxen[n].pferd = q; const w = fest(() => passSvg(n)); spiel.boxen[n].pferd = null; return w ? h(JSON.stringify(w)) : "leer" + i; }) : [];
    const s = mk("fzt3", "quarter", "sw_brauner", 7); o.spl = [1, 5, 9].map(i => { s.fz = i; return JSON.stringify(beinAnzeige(s)); });
    return o;
  });
  ok(r.gleich[0] === r.gleich[1], "gleiches Pferd ergibt zweimal dasselbe Bild");
  ok(new Set(r.neun).size === 9, "neun Futterstufen ergeben neun verschiedene Bilder (" + new Set(r.neun).size + ")");
  ok(r.alt[0] === 8 && r.alt[1] && r.alt2 === 2 && r.alt3 === 5, "alter Spielstand ohne p.fz: dick 8, dünn 2, sonst 5, nichts wird ins Pferd geschrieben (" + JSON.stringify([r.alt, r.alt2, r.alt3]) + ")");
  ok(r.mu[2][0] === 2 && r.mu[1][0] >= 1 && r.mu[2][1] !== r.mu[0][1], "Muskelstände " + r.mu.map(x => x[0]).join("/") + ", Bild ändert sich");
  ok(r.jung[0] < 12 && r.jung[1] === 0, "unter 3 Jahren keine Trainingsmuskeln");
  if (r.passEcht) ok(new Set(r.pass).size === 1, "Pass-Zeichnung bei 1, 5 und 9 gleich"); else console.log("  (passSvg hier nicht erreichbar)");
  ok(new Set(r.spl).size === 1, "Beinweiß beim Splash hängt nicht am Futterzustand");
  for (let i = 0; i < 6 && await p.isVisible("#dlgKnoepfe button"); i++) { await p.click("#dlgKnoepfe button:last-child"); await p.waitForTimeout(200); }   /* Begrüßungsbriefe wegklicken */
  /* mit echten Klicks: Admin-Auswahl im Test-Reiter */
  await p.evaluate(() => { spiel.admin = true; spiel.stufenAn = false; const i = spiel.boxen.findIndex(x => !x.pferd), q = neuesPferd({ id: "fzk", name: "Klickprobe", rasse: "hannoveraner", geschlecht: "Stute", farbe: "brauner", rein: true }); q.geb = { j: datum().j - 8, s: datum().s, t: 1 }; spiel.boxen[i].pferd = q; q.pflege = erzeugePflege(q); q.werte = q.werte || erzeugeWerte(q); werteErgaenzen(q); aktBox = i; spiel.aktBox = i; zeigeSchirm(null); zeigeStall(); aktenModus = "pflege"; aktenReiter = "test"; zeigeAkte(); });
  await p.waitForTimeout(400); const da = await p.$$("[data-fztest]");
  ok(da.length === 9, "Admin-Auswahl im Test-Reiter ist da (" + da.length + ")");
  if (da.length) for (const i of [1, 5, 9]) { await p.evaluate(() => { const d = document.getElementById("dlg"); if (d) d.hidden = true; });   /* zufälliger Tipp oder Brief darf den Knopf nicht verdecken */ await p.click(`[data-fztest="${i}"]`); await p.waitForTimeout(300);
    const q = await p.evaluate(() => [spiel.boxen.find(x => x.pferd && x.pferd.id === "fzk").pferd.fz, +document.querySelector("[data-fztest].an").dataset.fztest]); ok(q[0] === i && q[1] === i, "Klick auf " + i + " stellt den Futterzustand");
    if (process.env.BILDER_ORDNER) await p.screenshot({ path: path.join(process.env.BILDER_ORDNER, "fz-klick" + (process.env.MOTOR ? "-m" : "") + i + ".png") }); }
  /* Fenster „Futterzustand prüfen“ und Lehrtafel (24.12.2026) */
  const W = await p.evaluate(() => { const q = spiel.boxen.find(x => x.pferd && x.pferd.id === "fzk").pferd, r = []; for (const [z, ad] of [[1, 0], [5, 0], [9, 0], [9, 1]]) { q.fz = z; spiel.admin = !!ad; fzPruefDialog(q); const k = document.querySelector(".dlg-karte"); r.push([k.querySelectorAll(".fzp-bilder svg").length, /NaN|undefined/.test(k.innerHTML), /Stufe [0-9]/.test(k.innerText) === !!ad]); } document.getElementById("dlg").hidden = true; const h = futterTafelHTML(); return { r, karten: h.split('class="ft-k"').length - 1, nan: /NaN|undefined/.test(h) }; });
  ok(W.r.every(x => x[0] === 2 && !x[1] && x[2]), "Prüf-Fenster: zwei Bilder, die Stufenzahl sieht nur der Admin " + JSON.stringify(W.r)); ok(W.karten === 9 && !W.nan, "Lehrtafel mit neun Karten");
  ok(!F.length, "keine Seitenfehler " + F.slice(0, 2).join(" | ")); await b.close(); process.exit(rot ? 1 : 0);
})().catch(e => { console.log("ABBRUCH", e.message.slice(0, 500)); process.exit(1); });
