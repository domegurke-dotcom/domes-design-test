// 22.12.2026 (Dome, feste Regel): Kalenderbild mit den 3 wertvollsten Pferden – Rand über den Ohren = Rand vor der Nase (4 Einheiten), PC und Handy; dazu Pass-Diagramm im 2D-Pferdebuch.
// Start: node tests/kalender-rand-test.js [Ordner für Bilder]
const { chromium } = require("playwright"), path = require("path"), ORD = process.argv[2];
const MESSEN = async () => Promise.all([...document.querySelectorAll(".fav .fb svg")].map((el) => new Promise((res) => { const v = el.getAttribute("viewBox").split(" ").map(Number), sc = 4, W = Math.round(v[2] * sc), H = Math.round(v[3] * sc), img = new Image();
  img.onload = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, W, H).data; let l = W, o = H, r = 0; for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const i = (y * W + q) * 4; if (d[i + 3] > 100 && d[i] + d[i + 1] + d[i + 2] < 300) { l = Math.min(l, q); o = Math.min(o, y); r = Math.max(r, q); } } res({ nase: l / sc, ohren: o / sc, hinten: (W - 1 - r) / sc }); };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="' + v.join(" ") + '">' + el.innerHTML + "</svg>"); })));
module.exports = { MESSEN };
if (require.main === module) (async () => {
  const b = await chromium.launch(), out = [], errs = [], ok = (n, c, x) => { out.push(!!c); console.log((c ? "✓ " : "✗ ") + n + (x !== undefined ? " – " + x : "")); };
  for (const [W, H] of [[1366, 768], [844, 390], [390, 844]]) {
    const pg = await b.newPage({ viewport: { width: W, height: H } }); pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto("file://" + path.resolve(__dirname, "..", "index.html")); await pg.waitForTimeout(700);
    await pg.click("#smNeu"); await pg.waitForTimeout(150); await pg.fill("#chName", "Test"); await pg.click("#chLos"); await pg.waitForTimeout(150);
    await pg.click("#dlgKnoepfe button"); await pg.click('[data-immo="pension"]'); await pg.fill("#kaufName", "Testhof"); await pg.click("#dlgKnoepfe button:first-child"); await pg.waitForTimeout(400);
    await pg.evaluate(() => { document.getElementById("dlg").hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; [["hannoveraner", "brauner"], ["fjord", "braunfalbe"], ["paint", "to_brauner"]].forEach(([r, f], k) => { const p = neuesPferd({ id: "kr" + k, rasse: r, geschlecht: "Stute", alter: 7, name: "Pferd " + k, farbe: f, rein: true }); genVon(p); p.pflege = erzeugePflege(p); spiel.boxen[k].pferd = p; spiel.boxen[k].tot = false; }); appSeiteAuf("kalender"); });
    await pg.waitForTimeout(2800); const f = await (await pg.$("#appSeiteF")).contentFrame(); const R = await f.evaluate(MESSEN);
    ok(`${W}×${H}: 3 Pferde, Ohren und Nase je 4 Einheiten Rand`, R.length === 3 && R.every((r) => Math.abs(r.nase - 4) < .6 && Math.abs(r.ohren - 4) < .6), JSON.stringify(R));
    ok(`${W}×${H}: Pferde sichtbar, nichts vom Fenster abgeschnitten`, await f.evaluate(() => { const B = document.getElementById("bild").getBoundingClientRect(); return getComputedStyle(document.querySelector(".favs")).visibility === "visible" && [...document.querySelectorAll(".fav .fb svg")].every((e) => { const r = e.getBoundingClientRect(); return r.width > 20 && r.top >= B.top - 1 && r.left >= B.left - 1 && r.right <= B.right + 1; }); }));
    if (ORD) await pg.screenshot({ path: path.join(ORD, `kalrand-${W}x${H}.png`) });
    await f.click('.fav[data-fav="2"]'); await pg.waitForTimeout(900); ok(`${W}×${H}: Lieblingspferd antippen öffnet sein Pferdebuch`, await pg.evaluate(() => !!document.getElementById("appSeiteV") && appSeiteName === "buch" && appSeiteQ === "?i=2")); await pg.waitForTimeout(1500); const g = await (await pg.$("#appSeiteF")).contentFrame(); await g.click("#deckel"); await pg.waitForTimeout(2300); await g.click('#reg [data-r="pass"]'); await pg.waitForTimeout(1800);
    ok(`${W}×${H}: Pass liest das Weiß aus der Zeichnung`, await g.evaluate(() => !!(PASS && PASS.mess && PASS.mess.maske && document.querySelector(".passdia #pdMk")))); if (ORD) await pg.screenshot({ path: path.join(ORD, `pass2d-${W}x${H}.png`) });
    await pg.close();
  }
  ok("keine Skriptfehler", !errs.length, errs.join(" | ")); await b.close(); process.exit(out.every(Boolean) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
