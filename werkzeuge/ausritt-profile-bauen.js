// W4a (2.12.2026): baut aus den .gel-Geländedateien der App kleine Seitenprofil-Dateien für den Ausritt im 2D.
// Aufruf: node werkzeuge/ausritt-profile-bauen.js [Quellordner] [Zielordner]
//   Quelle Standard: ../zuchtstall-app/oberflaeche/daten/gelaende   Ziel Standard: ./ausritt (nur lokal, nicht nach GitHub – siehe CLAUDE.md)
// Je Ort eine Datei <ort>.js (lädt per <script>, geht auch unter file://) und ausritt/index.js (Orte mit Lage).
// Inhalt je Weg alle 10 m: Höhe (Dezimeter, Differenz zum Vorgänger), Boden in der Mitte/links/rechts (Klasse), Gabelungen (Kreuzungen mit anderen Wegen des Orts), Bach-/Straßenquerungen.
// Datenquellen und Lizenz (Pflicht-Hinweis im Spiel): OpenStreetMap (ODbL) + Höhenmodelle der Länder / Copernicus – siehe daten/gelaende/QUELLEN.md der App.
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const Q = path.resolve(process.argv[2] || path.join(__dirname, "../../zuchtstall-app/oberflaeche/daten/gelaende")), Z = path.resolve(process.argv[3] || path.join(__dirname, "../ausritt"));
fs.mkdirSync(Z, { recursive: true });
const SCHRITT = 10;
function lesen(datei) {
  const buf = zlib.gunzipSync(fs.readFileSync(datei)), kl = buf.readUInt32LE(4), K = JSON.parse(buf.slice(8, 8 + kl).toString()); let off = 8 + kl;
  const lies = n => { const a = new Float32Array(n * n); let alt = 0; for (let i = 0; i < a.length; i++) { alt += buf.readInt16LE(off); off += 2; a[i] = alt / 10; } return a; };
  K.F = new Map(K.fein.kacheln.map(k => [k[0] + "," + k[1], lies(K.fein.n)])); K.G = new Map(K.grob.kacheln.map(k => [k[0] + "," + k[1], lies(K.grob.n)])); return K;
}
function bauen(K) {
  const O = K.ursprung;
  const zelle = (R, M, ix, iy) => { const n = R.n, a = M.get(Math.floor(ix / n) + "," + Math.floor(iy / n)); if (!a) return NaN; const s = ix - Math.floor(ix / n) * n, r = n - 1 - (iy - Math.floor(iy / n) * n); return a[r * n + s]; };
  const bilin = (R, M, E, N) => { const u = E / R.zelle - .5, v = N / R.zelle - .5, ix = Math.floor(u), iy = Math.floor(v), fx = u - ix, fy = v - iy;
    const a = zelle(R, M, ix, iy), b = zelle(R, M, ix + 1, iy), c = zelle(R, M, ix, iy + 1), d = zelle(R, M, ix + 1, iy + 1); if ([a, b, c, d].some(isNaN)) return NaN;
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy; };
  const hUTM = (x, y) => { const E = x + O[0], N = y + O[1], f = bilin(K.fein, K.F, E, N); if (!isNaN(f)) return f; const g = bilin(K.grob, K.G, E, N); return isNaN(g) ? NaN : g; };
  const poly = (L, c) => L.map(o => { const p = o.p, bb = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 2) { bb[0] = Math.min(bb[0], p[i]); bb[2] = Math.max(bb[2], p[i]); bb[1] = Math.min(bb[1], p[i + 1]); bb[3] = Math.max(bb[3], p[i + 1]); } return { p, bb, c, h: o.h }; });
  const flaechen = [...poly(K.umfeld.feld, "f"), ...poly(K.umfeld.wiese, "a"), ...poly(K.umfeld.siedlung, "s"), ...poly(K.umfeld.wald, "w"), ...poly(K.umfeld.wasser, "g")];   /* spätere überdecken frühere (wie in der App) */
  const haeuser = poly(K.umfeld.gebaeude, "h"), linien = [...poly(K.umfeld.bach, "b").map(o => ({ ...o, art: "bach" })), ...poly(K.umfeld.strasse, "t").map(o => ({ ...o, art: "strasse" }))];
  const drin = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { if ((P[i + 1] > y) !== (P[j + 1] > y) && x < (P[j] - P[i]) * (y - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) d = !d; } return d; };
  const klasse = (x, y) => { let c = "."; for (const f of flaechen) { if (x < f.bb[0] || x > f.bb[2] || y < f.bb[1] || y > f.bb[3]) continue; if (drin(f.p, x, y)) c = f.c; } return c; };
  const abstLinie = (P, x, y) => { let m = 1e9; for (let i = 0; i + 3 < P.length; i += 2) { const ax = P[i], ay = P[i + 1], bx = P[i + 2], by = P[i + 3], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)), qx = ax + t * dx, qy = ay + t * dy; m = Math.min(m, Math.hypot(x - qx, y - qy)); } return m; };
  const nahLinie = (art, x, y, r) => linien.some(l => l.art === art && x > l.bb[0] - r && x < l.bb[2] + r && y > l.bb[1] - r && y < l.bb[3] + r && abstLinie(l.p, x, y) < r);
  const nahHaus = (x, y, r) => haeuser.some(h => x > h.bb[0] - r && x < h.bb[2] + r && y > h.bb[1] - r && y < h.bb[3] + r);
  const wege = K.wege.map(W => {
    const pr = []; /* Proben alle SCHRITT m */
    let rest = 0; pr.push(W.pts[0].slice());
    for (let i = 1; i < W.pts.length; i++) { const a = W.pts[i - 1], b = W.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = SCHRITT - rest; while (t <= L) { pr.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += SCHRITT; } rest = L - (t - SCHRITT); }
    if (pr.length < 4) pr.push(W.pts[W.pts.length - 1].slice());
    let hs = pr.map(p => hUTM(p[0], p[1])); let last = hs.find(v => !isNaN(v)) || 0; hs = hs.map(v => (isNaN(v) ? last : (last = v)));
    /* leicht glätten (3 Proben), damit die Seitenansicht ruhig läuft */
    hs = hs.map((v, i) => (hs[Math.max(0, i - 1)] + v * 2 + hs[Math.min(hs.length - 1, i + 1)]) / 4);
    const h0 = hs[0], dm = hs.map(v => Math.round((v - h0) * 10)), delta = dm.map((v, i) => v - (i ? dm[i - 1] : 0));
    let m = "", l = "", r = "", ev = [];
    pr.forEach((p, i) => { const q = pr[Math.min(pr.length - 1, i + 1)], o = pr[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], le = Math.hypot(dx, dy) || 1, nx = -dy / le, ny = dx / le;
      let cm = klasse(p[0], p[1]), cl = klasse(p[0] + nx * 30, p[1] + ny * 30), cr = klasse(p[0] - nx * 30, p[1] - ny * 30);
      if (nahHaus(p[0] + nx * 30, p[1] + ny * 30, 12)) cl = "h"; if (nahHaus(p[0] - nx * 30, p[1] - ny * 30, 12)) cr = "h"; if (nahHaus(p[0], p[1], 15) && cm !== "g") cm = cm === "s" ? "s" : cm;
      const bach = nahLinie("bach", p[0], p[1], 7); if (bach && cm !== "g") ev.push([i, "bach"]);   /* Straßen werden nicht gezählt: die Wege liegen selbst auf Straßen/Wegen */
      m += cm; l += cl; r += cr; });
    /* Bach-Ereignisse nur der erste Treffer je zusammenhängendem Stück */
    ev = ev.filter((e, k) => !(k && ev[k - 1][1] === e[1] && e[0] - ev[k - 1][0] <= 2));
    return { name: W.name, art: W.art, rund: !!W.rund, km: W.km, hm: W.hm, belag: W.belag, n: pr.length, h0: Math.round(h0), d: delta, m, l, r, ev, pr };
  });
  /* Gabelungen: Stellen, an denen ein anderer Weg des Orts (≤ 20 m) kreuzt – dort darf man abbiegen */
  wege.forEach((A, ia) => { A.gab = []; wege.forEach((B, ib) => { if (ia === ib) return; let best = null;
    for (let i = 6; i < A.n - 6; i++) for (let j = 4; j < B.n - 4; j++) { const d = Math.hypot(A.pr[i][0] - B.pr[j][0], A.pr[i][1] - B.pr[j][1]); if (d < 20 && (!best || d < best.d)) best = { d, i, j }; }
    if (best) A.gab.push([best.i, ib, best.j]); });
    A.gab.sort((x, y) => x[0] - y[0]); const ok = []; A.gab.forEach(g => { if (!ok.length || g[0] - ok[ok.length - 1][0] > 25) ok.push(g); }); A.gab = ok.slice(0, 4); });
  wege.forEach(W => delete W.pr);
  return wege;
}
const index = {}; let gesamt = 0;
for (const f of fs.readdirSync(Q).filter(x => x.endsWith(".gel"))) {
  const K = lesen(path.join(Q, f)), id = f.replace(/\.gel$/, ""), wege = bauen(K);
  const D = { name: K.ort, land: K.land, lat: K.lat, lon: K.lon, bl: K.bl, wege };
  const txt = `window.AUSRITT_DATEN=window.AUSRITT_DATEN||{};AUSRITT_DATEN[${JSON.stringify(id)}]=${JSON.stringify(D)};`; fs.writeFileSync(path.join(Z, id + ".js"), txt); gesamt += txt.length;
  index[id] = { name: K.ort, land: K.land, lat: K.lat, lon: K.lon, wege: wege.map(w => [w.name, w.km, w.hm, w.art, w.rund ? 1 : 0]) }; console.log(id, wege.length, "Wege", Math.round(txt.length / 1024) + " KB");
}
fs.writeFileSync(path.join(Z, "index.js"), `window.AUSRITT_INDEX=${JSON.stringify(index)};`); console.log("Gesamt", Math.round(gesamt / 1024) + " KB");
