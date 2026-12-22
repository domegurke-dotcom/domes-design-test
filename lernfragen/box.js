/* Lernfragen im 2D-Spiel (Dome 22.12.2026, Frage 225): Fenster und Antippen am Pferd. Fragen und Fährte: fragen.js, Regeln und Belohnungen: regeln.js (beide gleich in der App).
   Beim ersten Putzen je Jahreszeit 2 Fragen, danach freiwillig über „Lernfrage“ in der Putzkiste. Keine Strafe. Unter Playwright aus, außer localStorage zs-anbinden. */
const lfApp = { app: (name, ...a) => ({ lfStand, lfZiehen, lfAntwort, lfHolen })[name](...a) };
const lfAus = () => { try { return !!navigator.webdriver && !localStorage.getItem("zs-anbinden"); } catch (e) { return false; } };
const lfKnopfDa = (p) => !!p && !lfAus() && !spiel.tutorial;
const lfPreisTxt = (art, b) => lfPreis(art, b) === b ? fmt(b) : "frei (Gutschein)";
function lfPutzStart(p) { try { if (!lfKnopfDa(p) || fremd(p) || !lfStand().pflicht) return; tippMerken("lernfragen"); lfRunde(p, 2, true); } catch (e) { console.error("Lernfragen:", e); } }
function lfRunde(p, n, pflicht) {
  const R = { p, liste: lfZiehen(LF_FRAGEN.map((q) => q.id), n, !!pflicht), n: 0, station: null }; if (!R.liste.length) return; lfZeig(R);
}
const lfKopf = (R, q) => `<h3>${LF_THEMA[q.th]} <small style="font-weight:400">· Frage ${R.n + 1} von ${R.liste.length}</small></h3><p><b>${q.f}</b></p>`;
function lfZeig(R) {
  const q = lfFrage(R.liste[R.n]), spaeter = ["Jetzt nicht", () => lfEnde(R), "zweit"];
  if (q.tippen) {
    dialog(`${lfKopf(R, q)}<p><small>👆 Tippe direkt auf das Pferd.</small></p>${lfBild(R.p)}`, [spaeter]);
    const s = document.querySelector("#dlgInhalt .lfPferd"); s.style.cursor = "pointer"; s.addEventListener("click", (e) => { const k = lfTreffer(s, e); if (k) lfLoesung(R, q, k.some((x) => q.tippen.includes(x)), q.nein); }); return;
  }
  dialog(lfKopf(R, q), [...lfMischen([[q.ok, true], ...q.fa.map(([t, x]) => [t, false, x])]).map(([t, ok, x]) => [t, () => lfLoesung(R, q, ok, x)]), spaeter]);
}
function lfLoesung(R, q, ok, warum) {
  const r = lfAntwort(q.id, ok); if (r.station) R.station = r.station; const mehr = R.n + 1 < R.liste.length;
  if (ok) { try { reaktionZeigen("😌 steht ruhig"); } catch (e) { } }
  dialog(`${lfKopf(R, q)}<p style="font-weight:700;color:${ok ? "#3f7a2d" : "#b3402a"}">${ok ? "👍 Richtig: " + q.ok : "Nicht ganz. " + warum}</p>${ok ? "" : `<p style="font-weight:700;color:#3f7a2d">Richtig ist: ${q.ok}</p>`}<p class="wn-hinweis">${q.i}</p>${q.zeig ? lfBild(R.p, q.zeig) : ""}`, [[mehr ? "Nächste Frage" : "Weiter putzen", () => { R.n++; if (mehr) lfZeig(R); else lfEnde(R); }]]);
}
function lfEnde(R) { if (R.station && lfFaehrteAn()) lfFaehrteAuf(lfApp); }
function lfMenu(p) {
  if (!lfKnopfDa(p)) return; const S = lfStand();
  dialog(`<h3>❓ Was möchtest du?</h3>`, [["❓ Eine Frage beantworten", () => lfRunde(p, 1)], ...(lfFaehrteAn() ? [[`🐴 Deine Fährte ansehen · ${S.richtig} richtige ${S.richtig === 1 ? "Antwort" : "Antworten"}`, () => lfFaehrteAuf(lfApp)]] : []), ["Weiter putzen", null, "zweit"]]);
}
/* ---- Pferd im Fenster: das eigene Pferd, Zonen aus den Punkten der Zeichnung ---- */
function lfMasse(p) {
  const o = { seed: p.id, geschlecht: p.geschlecht, alterStufe: p.geb ? stufeKey(p) : undefined, maehne: p.maehne, schopf: p.schopf, statisch: 1, ...kopfOpt(p) };
  const z = zeichnePferd(p.rasse, fb(p), { ...o, teile: 1 }), k = zeichnePferd(p.rasse, fb(p), { ...o, punkte: 1 }), P = z.punkte, X = (a) => z.box.minX + a * (z.box.maxX - z.box.minX);
  const mitte = (d) => { const Z = (String(d).match(/-?[0-9]+(?:[.][0-9]+)?/g) || []).map(Number), xs = Z.filter((_, i) => i % 2 === 0), ys = Z.filter((_, i) => i % 2); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }; };
  const T = z.teile, hufe = [T.hufVornNah, T.hufVornFern, T.hufHintenNah, T.hufHintenFern].filter(Boolean).map(mitte), L = z.L;
  return { z, H: z.H, hufe, unten: z.bottom, X, kopf: [k.genick, k.auge, k.maul], widerrist: { x: P.widerrist.x, y: P.widerrist.y + .03 * z.H }, hals: { x: (P.widerrist.x + P.genick.x) / 2, y: (P.widerrist.y + P.genick.y) / 2 + .1 * z.H }, ruecken: { x: P.widerrist.x + .33 * L, y: z.top + .06 * z.H }, kruppe: { x: P.widerrist.x + .66 * L, y: z.top + .08 * z.H } };
}
const lfAbst = (a, b, p) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / ((dx * dx + dy * dy) || 1))); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
function lfZonen(M, p) {   /* alle Stellen, zu denen der Punkt gehört */
  const L = [], H = M.H; if (M.hufe.some((h) => Math.hypot(p.x - h.x, p.y - h.y) < .085 * H)) L.push("huf");
  if (Math.min(lfAbst(M.kopf[0], M.kopf[1], p), lfAbst(M.kopf[1], M.kopf[2], p)) < .1 * H) L.push("kopf");
  if (p.y > M.unten + .05 * H) L.push("beine");
  ["widerrist", "hals", "ruecken", "kruppe"].forEach((k) => { if (Math.hypot(p.x - M[k].x, p.y - M[k].y) < .11 * H) L.push(k); }); return L;
}
let lfM = null;
function lfBild(p, zeig) {
  lfM = lfMasse(p); const M = lfM, b = M.z.box, y0 = Math.min(b.minY, M.kopf[0].y - .16 * M.H) - 4, w = b.maxX - b.minX + 8, un = Math.max(...M.hufe.map((h) => h.y), 0) + 8;
  const q = zeig === "kopf" ? { x: (M.kopf[1].x + M.kopf[2].x) / 2, y: (M.kopf[1].y + M.kopf[2].y) / 2 } : zeig === "huf" ? M.hufe[0] : zeig ? M[zeig] : null;
  return `<svg class="lfPferd" viewBox="${[b.minX - 4, y0, w, un - y0].map((v) => v.toFixed(1)).join(" ")}" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;max-height:min(46dvh,300px);margin:4px auto;touch-action:manipulation" role="img" aria-label="${esc(p.name)}">${ohneAnim(M.z.svg)}${q ? `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(.1 * M.H).toFixed(1)}" fill="none" stroke="#fff" stroke-width="${(.036 * M.H).toFixed(1)}"/><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(.1 * M.H).toFixed(1)}" fill="none" stroke="#d69a2d" stroke-width="${(.022 * M.H).toFixed(1)}"/>` : ""}</svg>`;
}
function lfTreffer(s, e) {   /* null = neben dem Pferd, zählt nicht */
  const m = s.getScreenCTM(); if (!m || !lfM) return null; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), L = lfZonen(lfM, q); return L.length || (e.target && e.target !== s) ? L : null;
}
/* ---- Lieblings-Kraulstelle (Station 20): beim Streicheln in der Box über die Stelle fahren, einmal am Tag ---- */
function lfKraulWisch(w, ev) {
  if (w.kraulOk) return; const K = lfKraul(aktBox); if (!K || w.p.kraulTag === spiel.tag) return;
  try {
    if (!w.lfM) w.lfM = lfMasse(w.p); const M = w.lfM, r = document.getElementById("pferdPlatz").getBoundingClientRect(), b = M.z.box, un = Math.max(...M.hufe.map((h) => h.y));
    const oben = Math.min(b.minY, M.kopf[0].y - .14 * M.H), q = { x: b.minX + (ev.clientX - r.left) / r.width * (b.maxX - b.minX), y: oben + (ev.clientY - r.top) / r.height * (un - oben) };
    if (Math.hypot(q.x - M[K.k].x, q.y - M[K.k].y) < .13 * M.H) { w.kraulWeg = (w.kraulWeg || 0) + 1; if (w.kraulWeg > 5 && lfKraulen(aktBox, K.k)) { w.kraulOk = true; reaktionZeigen(`😍 Genau da! ${esc(w.p.name)} wird ${K.t} am liebsten gekrault.`); } }
  } catch (e) { console.error("Kraulstelle:", e); }
}
