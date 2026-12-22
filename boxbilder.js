/* 2B (22.12.2026): Boxenbild aus gerenderten Ebenen. Manifest window.BOXBILDER (boxbilder/index.js, erzeugt von arbeitsordner/werkzeuge/boxbilder-rendern.js).
   Maße im Koordinatensystem von #stall (0–400 = Box, −200 … 600 mit Nachbarboxen, 0–300 hoch). Die Zuordnung Ausstattung → Teile steht in index.html (bbTeile). */
(() => {
  const M = window.BOXBILDER || null, B = M ? M.b : {};
  const da = n => !!B[n];
  const im = (n, x = "") => { const b = B[n]; return b ? `<image href="boxbilder/${b.d}?b=${M.v}" x="${b.l[0]}" y="${b.l[1]}" width="${b.l[2]}" height="${b.l[3]}" preserveAspectRatio="none" ${x}/>` : ""; };
  const rgb = h => [1, 3, 5].map(i => parseInt(String(h).slice(i, i + 2), 16));
  const filter = (id, z, b) => `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix values="${(z[0] / b[0]).toFixed(3)} 0 0 0 0 0 ${(z[1] / b[1]).toFixed(3)} 0 0 0 0 0 ${(z[2] / b[2]).toFixed(3)} 0 0 0 0 0 1 0"/></filter>`;
  /* T = { bild } fertiges Bild oder { form, r, h, mitte } mit Farben "#rrggbb" (Rahmen, Holz) */
  const teil = (T, id) => { if (!T) return ""; if (T.bild) return im(T.bild); if (!da(T.form)) return "";
    return filter(id + "h", rgb(T.h), M.hell.h) + filter(id + "r", rgb(T.r), M.hell.r) + im(T.form, `filter="url(#${id}h)"`) + im(T.form + "-r", `filter="url(#${id}r)"`) + (T.mitte && da("bk/pfosten-" + T.mitte) ? im("bk/pfosten-" + T.mitte, `filter="url(#${id}r)"`) : ""); };
  window.BoxBild = {
    ok: !!M, da, im,
    loch: n => (B[n] && B[n].o) || null,
    hinten: T => im(T.rueck) + teil(T.oeff, "bbO") + im(T.dach) + im(T.boden) + (T.streu ? im(T.streu, 'transform="translate(-8,0)"') + im(T.streu, 'transform="translate(8,0)"') : ""),   /* Einstreu verschoben darunter: füllt den Spalt neben schmalen Pfosten */
    vorn: T => `<g>${teil(T.wandL, "bbL")}</g><g transform="translate(400,0) scale(-1,1)">${teil(T.wandR, "bbR")}</g>` + (T.streu ? im(T.streu) + (T.tief ? im(T.streu, 'transform="translate(0,-8)"') : "") : "")
  };
})();
