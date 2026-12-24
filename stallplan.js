/* Stallplan = Draufsicht auf den Grundriss + Boxenverteilung (PB2f2, PW7 Punkt 6, Dome 14.12./22.12.2026).
   Diese Datei liegt GLEICH im 2D-Spiel und im Motor der App (Kopie, nie nur eine Seite ändern). Alle Namen beginnen mit bv…
   Regeln (Dome): Nur die direkte Nachbarbox in derselben Reihe zählt (Box 1 und 3), gegenüber hat keine Wirkung; an Ecken (Winkel/T) zählt die berührende Box.
   Feinde nie nebeneinander, Hengst und Stute nicht nebeneinander, im Hengststall keine Stuten, Freunde gern nebeneinander.
   Der Pferdewirt Haltung und Service (oder Meister) schlägt nur vor. Er kennt nur, was man beobachten kann (wmPaar), nie die versteckte Chemie. Gewichte selbst gesetzt. */
const BVP = { gang: .42, quer: .5, lauf: .42, feind: 10, hengst: 8, verboten: 12, stall: 2, klein: 2, freund: 2, umzug: .9, stufeAb: 1.5, abGewinn: .5 };
let bvPlan = null;      /* gezeigter Vorschlag: { name, zuege: [{ p, q, b, grund: [] }], hinweis: [], text, brief } */
let bvTab = null;       /* offener Stall (Schlüssel „Art|Gebäude“ oder „alle“) */

/* ---------- Putzplatz (24.12.2026, Dome: so groß wie eine Box dieses Stalls, füllt die Lücke) – Preis und Höchstzahl selbst gesetzt ---------- */
const BV_PUTZ = { preis: 600, max: 4 };
const bvPutzOk = s => !!s.g && ["stall", "paddock"].includes(s.k);
const bvPutzN = s => bvPutzOk(s) ? Math.min(BV_PUTZ.max, s.g.putz || 0) : 0;
function bvPutz(gid, d) {
  const g = gebaeude().find(x => x.gid === gid); if (!g || spiel.ansehen) return "";
  const n = g.putz || 0;
  if (d < 0) { if (n) { g.putz = n - 1; prot("Putzplatz ausgebaut"); speichern(); } return ""; }
  if (n >= BV_PUTZ.max) return "Mehr Putzplätze passen nicht in diesen Stall.";
  if (!spiel.admin && geldFrei() < BV_PUTZ.preis) return "Dafür reicht das Geld nicht.";
  if (!spiel.admin) buchen(-BV_PUTZ.preis, "Putzplatz eingebaut"); g.putz = n + 1; prot("Putzplatz eingebaut", { b: -BV_PUTZ.preis }); speichern(); return "";
}
const bvPutzReihe = s => bvPutzN(s) > 0 && s.g.putzArt === "reihe";   /* Reihe = vorne angebunden, ohne Trennwände, je Boxbreite 2 Pferde */
function bvPutzArt(gid, art) { const g = gebaeude().find(x => x.gid === gid); if (!g || spiel.ansehen) return; g.putzArt = art === "reihe" ? "reihe" : ""; prot("Putzplatz-Art gewählt"); speichern(); }
const bvPutzHTML = s => !bvPutzOk(s) || spiel.ansehen || spiel.tutorial ? "" : `<div class="bv-putz">🧹 <b>Putzplätze: ${bvPutzN(s)}</b> ${begriffI("putzplatz")} ${bvPutzN(s) < BV_PUTZ.max ? `<button class="bv-kn klein" data-bvputz="1" data-gid="${esc(s.g.gid)}">Einbauen · ${fmt(BV_PUTZ.preis)}</button>` : ""}${bvPutzN(s) ? ` <button class="bv-kn klein" data-bvputz="-1" data-gid="${esc(s.g.gid)}">Einen ausbauen (ohne Geld zurück)</button> <button class="bv-kn klein" data-bvputzart="${bvPutzReihe(s) ? "einzel" : "reihe"}" data-gid="${esc(s.g.gid)}">${bvPutzReihe(s) ? "Zu Einzelplätzen umbauen" : "Zur Anbinde-Reihe umbauen"} · kostenlos</button>` : ""}</div>`;

/* ---------- Grundriss ---------- */
function bvStaelle() {
  gebaeude();   /* legt bei neuen Spielen die Gebäudeliste an */
  const M = new Map();
  BOX_GRUPPEN.forEach(([k, ico, n]) => spiel.boxen.forEach((b, i) => {
    if (boxGruppe(b) !== k) return;
    const key = stallKey(b);
    if (!M.has(key)) { const id = gebWurzel(b.geb), g = gebaeude().find(x => x.gid === id) || null; M.set(key, { key, k, ico: k === "quar" ? "⛔" : ico, g, name: "", L: [] , art: ((g && BAUTEN[g.typ] ? BAUTEN[g.typ].n : n) || n).split(String.fromCharCode(173)).join("") }); }
    M.get(key).L.push(i);
  }));
  const S = [...M.values()];
  S.forEach(s => { const gl = S.filter(x => x.art === s.art && !(x.g && x.g.name)); s.name = s.g && s.g.name ? s.g.name : gl.length > 1 ? s.art + " " + (gl.indexOf(s) + 1) : s.art; });
  return S;
}
/* Lage der Boxen in Box-Einheiten (1 = eine Box); Winkel und T wie im 3D-Stall (plaetzeSetzen): Abschnitt 1 (T: linker und rechter Balken), dann der Abschnitt um die Ecke */
function bvGeo(s, hoch) {
  const echt = s.L.length, L = s.L, n = echt, putz = bvPutzN(s), g = s.g || {}, G = BVP.gang, ein = s.k === "quar" || s.k === "abfohl" || g.reihen === 1;
  const f = ein ? null : flVon({ reihen: g.reihen, fl: g.fl, form: g.form, boxen: echt }), paare = ein ? n : Math.ceil(n / 2);
  const R = [], gassen = [], laeufe = [], B = (x, y, i) => R.push({ i, x, y });
  if (f) {
    const m = f.s, t = !!f.t, runter = f.seite > 0, q0 = t ? 2 * m : m;
    L.forEach((i, bi) => {
      const r = bi % 2, q = Math.floor(bi / 2);
      if (q < q0) { B(q + (t && q >= m ? G : 0), r ? 1 + G : 0, i); return; }
      const j = q - q0, y = runter ? 2 + G + j : -1 - j, rechts = runter ? r === 0 : r === 1;
      B(rechts ? m + G : m - 1, y, i);
    });
    gassen.push([0, 1, t ? 2 * m + G : m + G, G]);
    gassen.push(runter ? [m, 1, G, 1 + G + f.m2] : [m, -f.m2, G, 1 + G + f.m2]);
  } else {
    const S = paare + 1, gs = !g.quergang || paare < 2 ? -1 : g.reihen === 1 ? Math.floor(S / 2) : S % 2 === 1 ? (S - 1) / 2 : -1;
    L.forEach((i, bi) => { const [r, p] = ein ? [0, bi] : boxRP(g, bi), x = p + (gs >= 0 && p >= gs ? BVP.quer : 0); B(x, r ? 1 + G : 0, i); if (s.k === "paddock") laeufe.push(r ? [x, 2 + G, 1, BVP.lauf] : [x, -BVP.lauf, 1, BVP.lauf]); });
    const len = paare + (gs >= 0 ? BVP.quer : 0);
    gassen.push([0, 1, len, G]); if (gs >= 0) gassen.push([gs, 0, BVP.quer, ein ? 1 + G : 2 + G]);
  }
  /* Putzplätze wie im 3D-Stall: am freien Ende vor Box 1, abwechselnd beide Reihen; die Stallgasse geht bis dorthin durch */
  if (putz) { const je = ein ? 1 : 2; for (let k = 0; k < putz; k++) B(-1 - Math.floor(k / je), k % je ? 1 + G : 0, null); const sp = Math.ceil(putz / je); gassen[0][0] -= sp; gassen[0][2] += sp; }
  const alle = [...R.map(r => [r.x, r.y, 1, 1]), ...gassen, ...laeufe], x0 = Math.min(...alle.map(a => a[0])), y0 = Math.min(...alle.map(a => a[1]));
  let W = Math.max(...alle.map(a => a[0] + a[2])) - x0, H = Math.max(...alle.map(a => a[1] + a[3])) - y0;
  R.forEach(r => { r.x -= x0; r.y -= y0; }); [...gassen, ...laeufe].forEach(a => { a[0] -= x0; a[1] -= y0; });
  if (hoch) { R.forEach(r => { [r.x, r.y] = [r.y, r.x]; }); [...gassen, ...laeufe].forEach(a => { [a[0], a[1], a[2], a[3]] = [a[1], a[0], a[3], a[2]]; }); [W, H] = [H, W]; }
  return { R: R.filter(r => r.i !== null), P: R.filter(r => r.i === null), gassen, laeufe, W, H };
}
/* Nachbarn = Boxen, die sich eine Wand teilen (nie über die Stallgasse) */
function bvKanten(R) {
  const K = [];
  R.forEach((a, m) => R.slice(m + 1).forEach(b => { const dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y); if ((Math.abs(dx - 1) < .05 && dy < .6) || (Math.abs(dy - 1) < .05 && dx < .6)) K.push([a, b]); }));
  return K;
}
function bvNachbarn() { const N = {}; bvStaelle().forEach(s => { if (s.k === "offen") return; bvKanten(bvGeo(s).R).forEach(([a, b]) => { (N[a.i] = N[a.i] || []).push(b.i); (N[b.i] = N[b.i] || []).push(a.i); }); }); return N; }

/* ---------- Regeln ---------- */
const bvStuteZaehlt = p => p.geschlecht === "Stute" && alterJZ(p) >= 8 && !istSenior(p);   /* wie in hengstStallNacht: junge und alte Stuten stören einen Hengst kaum */
const bvHengstStute = (a, b) => (deckfaehig(a) && bvStuteZaehlt(b)) || (deckfaehig(b) && bvStuteZaehlt(a));
const bvPaar = (a, b) => { const w = wmPaar(a, b); return w === "feind" ? "feind" : bvHengstStute(a, b) ? "hengst" : w; };
const bvDa = b => b && b.pferd && !b.tot ? b.pferd : null;
/* Darf Pferd aus Box i in Box j? Belegt = Tausch. Gibt den Grund zurück, warum nicht („“ = geht) */
const bvDraussen = p => !!(p && (p.weide || paddockVon(p)));   /* Dome 14.12.: wer draußen ist, lässt sich im Stallplan nicht ziehen; ein Vorschlag wird dann für den Abend vorgemerkt */
function bvSperre(i, j, plan) {
  const a = spiel.boxen[i], b = spiel.boxen[j], p = bvDa(a); if (!p || !b || i === j) return "Hier gibt es nichts umzustellen.";
  const offen = "Im Aufzucht-Offenstall ziehen die Pferde von selbst um, wenn sie älter werden."; if (a.offen || b.offen) return offen;
  if (!boxZiehbar(a)) return p.name + " " + (boxZiehSperre(a) || "kann gerade nicht umziehen") + ".";
  const q = bvDa(b), drau = !plan && [p, q].find(bvDraussen);
  if (drau) return drau.name + " ist gerade draußen. Umstellen geht wieder, wenn " + drau.name + " in der Box steht.";
  if (b.tot) return "Die Box ist noch nicht frei."; if (b.gesperrt) return "Die Box wird gerade umgebaut.";
  if (q && !boxZiehbar(b)) return q.name + " " + (boxZiehSperre(b) || "kann gerade nicht umziehen") + ".";
  if (!q && b.reserviert) return "Die Box ist reserviert."; if (!q && !boxFrei(b)) return "Die Box ist noch nicht fertig.";
  for (const [x, von, nach] of q ? [[p, a, b], [q, b, a]] : [[p, a, b]]) {
    if (von.quar && !nach.quar && inQuarantaene(x)) return x.name + " muss noch in Quarantäne bleiben.";
    if (fremd(x) && boxGruppe(von) !== boxGruppe(nach)) return x.name + " ist ein Pensionspferd – die gebuchte Boxart bleibt.";
    if (!stallErlaubt(nach, x)) return x.name + " darf in diesem Stall nicht stehen (Whiteboard, Boxen: „Erlaubt“).";
  }
  return "";
}
/* Was man vor dem Umstellen wissen sollte (Dome: Warnung in Worten, entscheiden darf der Spieler) */
function bvWarnung(i, j) {
  const N = bvNachbarn(), a = spiel.boxen[i], b = spiel.boxen[j], p = bvDa(a), q = bvDa(b), W = [], inBox = k => k === i ? q : k === j ? p : bvDa(spiel.boxen[k]);
  [[p, i, j], [q, j, i]].forEach(([x, von, nach]) => { if (!x) return;
    const alt = (N[von] || []).map(k => bvDa(spiel.boxen[k])).filter(Boolean);
    (N[nach] || []).map(inBox).filter(y => y && y !== x).forEach(y => { const v = bvPaar(x, y); if (alt.includes(y) || (y === p && x === q)) return;
      if (v === "feind") W.push(`${x.name} steht dann neben ${y.name} – die beiden streiten sich.`); else if (v === "hengst") W.push(`${x.name} steht dann neben ${y.name} – Hengst und Stute nebeneinander macht Unruhe.`); });
    const B = spiel.boxen[nach], V = spiel.boxen[von];
    if (B.abfohl && !V.abfohl && !x.traechtig && !V.fohlen) W.push(`${x.name} belegt dann die Abfohlbox, obwohl kein Fohlen erwartet wird.`);
    if (boxZuKlein(x, B) && !boxZuKlein(x, V)) W.push(`Die neue Box ist für ${x.name} zu klein.`);
    if (V.fohlen && boxEngMitFohlen(x, B) && !boxEngMitFohlen(x, V)) W.push(`Für ${x.name} mit Fohlen ist die neue Box eng.`);
    if (fremd(x) && boxenStufe(B) < boxenStufe(V)) W.push(`${x.name} ist ein Pensionspferd – über eine schlechtere Box ärgert sich der Besitzer.`);
  });
  return [...new Set(W)];
}
/* Zwei belegte Boxen tauschen: alles, was zum Pferd gehört, zieht mit (wie inBoxUmziehen). Auch der Mist zieht mit, damit Tauschen kein kostenloses Misten ist. */
function bvTauschen(i, j) {
  const a = spiel.boxen[i], b = spiel.boxen[j];
  ["pferd", "fohlen", "fohlen2", "krippeVoll", "kraftVoll", "wasserTag", "einstreu", "ohneEinstreu", "vorWeide", "mistig", "mistStufe"].forEach(k => { const x = a[k], hx = k in a, y = b[k], hy = k in b; if (hy) a[k] = y; else delete a[k]; if (hx) b[k] = x; else delete b[k]; });
}
function bvUmstellen(i, j) {
  if (spiel.ansehen || bvSperre(i, j)) return false;
  const a = spiel.boxen[i], b = spiel.boxen[j], p = bvDa(a), q = bvDa(b), sa = boxenStufe(a), sb = boxenStufe(b);
  if (q) bvTauschen(i, j); else inBoxUmziehen(a, j);
  if (fremd(p)) einstellerBoxWechsel(p, sa, sb); if (q && fremd(q)) einstellerBoxWechsel(q, sb, sa);
  if (b.quar && !a.quar) quarantaeneNeu(b); if (q && a.quar && !b.quar) quarantaeneNeu(a);
  if (aktBox === i) aktBox = j; else if (q && aktBox === j) aktBox = i; spiel.aktBox = aktBox;
  prot(q ? "Stallplan: Pferde getauscht" : "Stallplan: Pferd umgestellt"); speichern(); return true;
}

/* ---------- Vorschlag des Pferdewirts ---------- */
const bvMa = () => [...aktive("pferdewirtHS"), ...aktive("stallmeister")].filter(m => !m.probetag && maDarf(m, "boxenverteilung")).sort((a, b) => ((b.wissen || {}).verhalten || 0) - ((a.wissen || {}).verhalten || 0))[0] || null;
function bvVorschlag(m) {   /* { zuege, hinweis } – ändert nichts. Jede Box kommt höchstens in einem Zug vor, darum lässt sich jeder Pfeil einzeln übernehmen. */
  const st = wmStufe(m), N = bvNachbarn(), BX = spiel.boxen, Z = { zuege: [], hinweis: [] }, S = BX.map(bvDa);
  const rest = p => p.traechtig ? p.traechtig.geburt - jzJetzt() : 99, normal = b => ["stall", "paddock"].includes(boxGruppe(b));
  const paare = new Map(), paar = (a, b) => { const k = a.id < b.id ? a.id + "|" + b.id : b.id + "|" + a.id; if (!paare.has(k)) paare.set(k, bvPaar(a, b)); return paare.get(k); };
  const beweglich = i => { const b = BX[i], p = S[i]; return !!p && normal(b) && boxZiehbar(b) && !fremd(p) && !p.boxenruhe && !inQuarantaene(p) && !fohlenNochLiegend(b) && rest(p) > 1; };
  const orte = BX.map((b, i) => i).filter(i => normal(BX[i]) && (S[i] ? beweglich(i) : boxFrei(BX[i])));
  const wert = A => { let s = 0; const stuten = {}; A.forEach((p, i) => { if (p && bvStuteZaehlt(p)) stuten[stallKey(BX[i])] = 1; });
    A.forEach((p, i) => { if (!p || BX[i].offen) return; const b = BX[i];
      if (!stallErlaubt(b, p)) s += BVP.verboten;
      if (st >= 1) { if (deckfaehig(p) && stuten[stallKey(b)]) s += BVP.stall; if (boxZuKlein(p, b)) s += BVP.klein; }
      (N[i] || []).forEach(j => { if (j < i || !A[j]) return; const v = paar(p, A[j]); if (v === "feind" && st >= 1) s += BVP.feind; else if (v === "hengst" || (v === "feind" && bvHengstStute(p, A[j]))) s += BVP.hengst; else if (v === "freund" && st >= 2) s -= BVP.freund; }); });
    return s; };
  const nb = (A, i, p) => (N[i] || []).map(j => A[j]).filter(q => q && q !== p);
  const gruende = (alt, neu, i, j) => { const p = alt[i], G = []; if (!p) return G; const vor = nb(alt, i, p), nach = nb(neu, j, p), hs = stallKey(BX[i]) !== stallKey(BX[j]) ? stallKey(BX[i]) : null;
    if (!stallErlaubt(BX[i], p) && stallErlaubt(BX[j], p)) { const R = ((spiel.hof || {}).stallGeschl || {})[stallKey(BX[i])] || {}; G.push(p.geschlecht === "Stute" && R.h !== false && R.s === false ? `${p.name} ist eine Stute im Hengststall` : `${p.name} soll in diesem Stall nicht stehen`); }
    vor.filter(q => !nach.includes(q)).forEach(q => { const v = paar(p, q); if (v === "feind" && st >= 1) G.push(`${p.name} und ${q.name} streiten sich und stehen nebeneinander`); else if (v === "hengst" || v === "feind") { if (bvHengstStute(p, q)) G.push(`Hengst und Stute nebeneinander (${p.name} und ${q.name})`); } });
    if (st >= 1 && deckfaehig(p) && hs && alt.some((q, k) => q && stallKey(BX[k]) === hs && bvStuteZaehlt(q)) && !neu.some((q, k) => q && stallKey(BX[k]) === stallKey(BX[j]) && bvStuteZaehlt(q))) G.push(`${p.name} kommt aus dem Stall mit den Stuten heraus`);
    if (st >= 1 && boxZuKlein(p, BX[i]) && !boxZuKlein(p, BX[j])) G.push(`die Box ist für ${p.name} zu klein`);
    if (st >= 2) nach.filter(q => !vor.includes(q) && paar(p, q) === "freund").forEach(q => G.push(`${p.name} steht dann neben ${q.name} – die beiden mögen sich`));
    return G; };
  let A = S.slice(); const zu = new Set();
  for (let runde = 0; runde < 12; runde++) {
    const w0 = wert(A); let best = null;
    orte.forEach(i => { if (!A[i] || zu.has(i)) return; orte.forEach(j => { if (i === j || zu.has(j) || (A[j] && j < i) || boxGruppe(BX[i]) !== boxGruppe(BX[j])) return;
      const p = A[i], q = A[j]; if (!stallErlaubt(BX[j], p) || (q && !stallErlaubt(BX[i], q))) return;
      if ((boxZuKlein(p, BX[j]) && !boxZuKlein(p, BX[i])) || (q && boxZuKlein(q, BX[i]) && !boxZuKlein(q, BX[j]))) return;
      if ((BX[i].fohlen && boxEngMitFohlen(p, BX[j]) && !boxEngMitFohlen(p, BX[i])) || (q && BX[j].fohlen && boxEngMitFohlen(q, BX[i]) && !boxEngMitFohlen(q, BX[j]))) return;
      const B = A.slice(); B[j] = p; B[i] = q; const d = boxenStufe(BX[i]) - boxenStufe(BX[j]);
      const gewinn = w0 - wert(B) - BVP.umzug * (q ? 2 : 1) - (d ? (q ? Math.abs(d) : Math.max(0, d)) * BVP.stufeAb : 0);
      if (gewinn > BVP.abGewinn && (!best || gewinn > best.gewinn + 1e-9)) best = { i, j, B, gewinn }; }); });
    if (!best) break;
    const { i, j, B } = best, g = [...new Set([...gruende(A, B, i, j), ...gruende(A, B, j, i)])];
    Z.zuege.push({ p: A[i].id, q: A[j] ? A[j].id : null, b: j, grund: g.length ? g : ["so stehen alle ruhiger"] }); zu.add(i); zu.add(j); A = B;
  }
  /* was er nicht lösen kann oder nur melden soll */
  const gesagt = new Set();
  A.forEach((p, i) => { if (!p || BX[i].offen) return; nb(A, i, p).forEach(q => { const k = [p.id, q.id].sort().join("|"), v = paar(p, q); if (gesagt.has(k) || !v || v === "freund" || (v === "feind" && st < 1)) return; gesagt.add(k); Z.hinweis.push(`${p.name} und ${q.name} bleiben nebeneinander${v === "feind" ? ", obwohl sie sich streiten" : " (Hengst und Stute)"} – dafür fehlt eine passende freie Box`); });
    if (!stallErlaubt(BX[i], p)) Z.hinweis.push(`${p.name} soll in diesem Stall nicht stehen, aber es ist keine passende Box frei`); });
  if (st >= 1) BX.forEach((b, i) => { const p = S[i]; if (!p || p.klinik || p.turnier) return;
    if (rest(p) <= 1 && !b.abfohl && !b.fohlen && BX.some(x => x.abfohl && boxFrei(x))) Z.hinweis.push(`${p.name} fohlt bald – die Abfohlbox ist frei`);
    if (!b.quar && quarKrank(p).length && BX.some(x => x.quar && boxFrei(x))) Z.hinweis.push(`${p.name} ist ansteckend krank – im Quarantänestall ist Platz`);
    const R = !fremd(p) && einstreuRatAktiv(p); if (R && !einstreuPasst(b, R.art)) Z.hinweis.push(`${p.name} braucht andere Einstreu: ${einstreuRatText(R.art)}`); });
  return Z;
}
const bvIdx = pid => spiel.boxen.findIndex(b => b.pferd && b.pferd.id === pid && !b.tot);
const bvZugOrt = z => { const i = bvIdx(z.p), j = z.q ? bvIdx(z.q) : z.b; return i < 0 || j < 0 || !spiel.boxen[j] || (!z.q && bvDa(spiel.boxen[j])) || bvSperre(i, j, true) ? null : [i, j]; };   /* null = passt nicht mehr */
function bvZugMachen(z) {   /* true = umgestellt, "abend" = vorgemerkt, false = geht nicht mehr */
  const o = bvZugOrt(z); if (!o) return false;
  if (o.some(i => bvDraussen(bvDa(spiel.boxen[i])))) { spiel.bvAbend = (spiel.bvAbend || []).filter(x => ![x.p, x.q].some(id => id && (id === z.p || id === z.q))).concat([{ p: z.p, q: z.q, b: z.b }]); return "abend"; }
  return bvUmstellen(o[0], o[1]);
}
function bvAbendTag() { const L = spiel.bvAbend; if (!L) return; delete spiel.bvAbend; L.forEach(z => { const o = bvZugOrt(z); if (o && !o.some(i => bvDraussen(bvDa(spiel.boxen[i])))) bvUmstellen(o[0], o[1]); }); }   /* abends, wenn alle wieder in der Box stehen */
function bvBoxName(i, von) { const S = bvStaelle(), s = S.find(x => x.L.includes(i)); return "Box " + bnr(i) + (s && S.length > 1 && !(von != null && s.L.includes(von)) ? " (" + s.name + ")" : ""); }
function bvZugText(z) { const o = bvZugOrt(z); if (!o) return ""; const [i, j] = o, p = spiel.boxen[i].pferd, q = bvDa(spiel.boxen[j]); return q ? `${p.name} (${bvBoxName(i, j)}) tauscht mit ${q.name} (${bvBoxName(j, i)})` : `${p.name}: ${bvBoxName(i, j)} → ${bvBoxName(j, i)}`; }
function bvGearbeitet(m) { maAufgabeTat(m, "boxenverteilung"); try { maLernt(m, "verhalten", 0.3 * 7 / tpj()); } catch (e) { } }
function bvBrief(m) {
  const Z = bvVorschlag(m), ich = maPron(m); if (!Z.zuege.length && !Z.hinweis.length) return false;
  const JN = ["Frühling", "Sommer", "Herbst", "Winter"][datum().s];
  let t = `${maTitel(m)} <b>${esc(m.name)}</b> hat sich angesehen, wer im Stall neben wem steht. `;
  if (Z.zuege.length) t += `<br>So würde ${ich.er} umstellen:<ul>${Z.zuege.map(z => `<li><b>${esc(bvZugText(z))}</b> – ${z.grund.map(esc).join(", ")}</li>`).join("")}</ul>Im Stallplan sind die Umzüge als Pfeile eingezeichnet. {Du entscheidest|Sie entscheiden}: ${ich.er} ändert nichts ohne {dein|Ihr} Ja.`;
  if (Z.hinweis.length) t += `<br>Aufgefallen ist ${ich.er === "sie" ? "ihr" : "ihm"} außerdem:<ul>${Z.hinweis.map(h => `<li>${esc(h)}</li>`).join("")}</ul>`;
  brief("Hofverwaltung", `${m.name}: Boxenverteilung für den ${JN}`, t, Z.zuege.length ? { aktion: { typ: "bvPlan", zuege: Z.zuege, hinweis: Z.hinweis, m: m.id, name: m.name } } : {});
  bvGearbeitet(m); return true;
}
function bvJahreszeit() { if (spiel.tutorial || !spiel.hof) return; const m = bvMa(); if (m) bvBrief(m); }
function bvFragen() { const m = bvMa(); if (!m) return null; const Z = bvVorschlag(m); bvPlan = { name: m.name, zuege: Z.zuege, hinweis: Z.hinweis, text: Z.zuege.length ? "" : "So passt es – ich würde nichts umstellen." }; bvGearbeitet(m); prot("Pferdewirt gefragt: Boxenverteilung"); speichern(); bvTabZuPlan(); return m.name; }
function bvTabZuPlan() { const z = bvPlan && bvPlan.zuege.map(bvZugOrt).find(Boolean), s = z && bvStaelle().find(x => x.L.includes(z[0])); if (s) bvTab = s.key; }
function bvAusBrief(id) { const br = (spiel.post || []).find(x => x.id === id), A = br && br.aktion; if (!A || A.typ !== "bvPlan" || A.antwort) return false; bvPlan = { name: A.name || "Pferdewirt", zuege: A.zuege.slice(), hinweis: A.hinweis || [], text: "", brief: id }; bvTabZuPlan(); return true; }
function bvAntwort(txt) { const br = bvPlan && bvPlan.brief && (spiel.post || []).find(x => x.id === bvPlan.brief); if (br && br.aktion && !br.aktion.antwort) br.aktion.antwort = txt; }
function bvAlle(zuege) { let n = 0, a = 0; zuege.forEach(z => { const r = bvZugMachen(z); if (r === "abend") a++; else if (r) n++; }); prot("Boxenverteilung übernommen (Vorschlag Pferdewirt)"); return [n, a]; }
const bvUmz = n => n + (n === 1 ? " Umzug" : " Umzüge");
const bvAlleText = ([n, a]) => n || a ? `✅ Übernommen${n ? ` – ${bvUmz(n)} im Stall erledigt` : ""}${a ? ` – ${bvUmz(a)} heute Abend, wenn alle wieder in der Box stehen` : ""}.` : "Es gab nichts mehr zu ändern.";
function bvAktionHTML(br, A) {
  if (A.antwort) return `<p class="brief-aktion-info">${A.antwort}</p>`;
  return `<div class="brief-aktion"><button class="knopf" data-baktion="bv-ja" data-bid="${br.id}">✅ Vorschlag übernehmen</button><button class="knopf zweit" data-baktion="bv-plan" data-bid="${br.id}">🗺️ Im Stallplan ansehen</button><button class="knopf zweit" data-baktion="bv-nein" data-bid="${br.id}">Nicht jetzt</button></div>`;
}
function bvAktion(k, br, A, nachher) {
  if (k === "bv-plan") { bvAusBrief(br.id); if (typeof zeigeStallplan === "function") zeigeStallplan(); return; }
  if (k === "bv-nein") A.antwort = "Nicht übernommen – alle Pferde bleiben in ihren Boxen."; else A.antwort = bvAlleText(bvAlle(A.zuege || []));
  if (bvPlan && bvPlan.brief === br.id) bvPlan = null; speichern(); nachher();
}

/* ---------- Zeichnung ---------- */
const BV_CSS = `
.bv-putz{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.bv-wurzel { --ink: #2b2622; --papier: #fbf8f1; --gold: #d69a2d; --holz: #6b4a2f; color: var(--ink); text-align: left; }
.bv-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; } .bv-tabs button, .bv-kn { font: inherit; font-weight: 800; font-size: .92rem; padding: 8px 13px; border-radius: 11px; border: 1px solid #d9ccb2; background: #fffdf8; color: var(--ink); cursor: pointer; min-height: 40px; }
.bv-tabs button.an { background: var(--holz); border-color: var(--holz); color: #fff; } .bv-tabs button.drueber { outline: 3px solid var(--gold); } .bv-tabs .warn { color: #c4533a; } .bv-tabs .an .warn { color: #ffd9ce; }
.bv-kn.los { background: #4f8a3a; border-color: #4f8a3a; color: #fff; } .bv-kn.klein { padding: 5px 10px; min-height: 34px; font-size: .85rem; }
.bv-karte { background: #fffdf8; border-radius: 14px; box-shadow: 0 3px 12px rgba(60, 40, 15, .12); padding: 12px 14px; margin: 10px 0; } .bv-karte ul { margin: 6px 0 0; padding-left: 20px; } .bv-karte li { margin: 3px 0; }
.bv-oben { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; justify-content: space-between; }
.bv-zug { display: flex; gap: 10px; align-items: center; padding: 8px 0; border-top: 1px solid #eadfca; } .bv-zug > div { flex: 1; min-width: 0; } .bv-zug small { display: block; color: #6d5d4c; } .bv-nr { flex: none; width: 26px; height: 26px; border-radius: 50%; background: var(--gold); color: #2b2622; font-weight: 900; display: grid; place-items: center; font-size: .9rem; }
.bv-mangel { margin: 8px 0 0; border-color: var(--gold); } .bv-roll { margin-top: 10px; overflow-x: auto; background: var(--papier); border-radius: 14px; box-shadow: 0 3px 12px rgba(60, 40, 15, .12); padding: 12px; } .bv-blatt { position: relative; margin: 0 auto; } .bv-blatt > svg { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
.bv-box { position: absolute; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 1px; padding: 4px 3px 0; margin: 0; border: 0; background: none; font: inherit; color: var(--ink); cursor: pointer; overflow: hidden; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; border-radius: 5px; }
.bv-box.pf { cursor: grab; } .bv-box > small { font-size: 11.5px; font-weight: 800; line-height: 14px; white-space: nowrap; } .bv-box > b { font-size: 12.5px; line-height: 15px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bv-box .bv-kopf { width: 58px; height: 58px; flex: none; display: block; position: relative; margin: 0; padding: 0; border: 0; background: none; box-shadow: none; } .bv-box .bv-kopf svg { width: 58px; height: 58px; display: block; } .bv-box .wb-gs { font-size: 11px; line-height: 15px; font-weight: 700; border-radius: 6px; padding: 0 5px; margin: 0; }
.bv-wurzel .wb-gs.gs-h { background: #dce9fb; color: #1f4f8f; } .bv-wurzel .wb-gs.gs-s { background: #fbe0ea; color: #9a2a5a; } .bv-wurzel .wb-gs.gs-w { background: #e8e8e8; color: #555; }
.bv-box .leer { margin: auto; font-size: 12.5px; font-weight: 700; color: #8a7a64; text-align: center; } .bv-box.ziel-ok { box-shadow: inset 0 0 0 4px #4f8a3a; background: rgba(79, 138, 58, .18); } .bv-box.ziel-nein { box-shadow: inset 0 0 0 4px #c4533a; background: rgba(196, 83, 58, .16); } .bv-box.zieht { opacity: .35; }
.bv-mark { position: absolute; transform: translate(-50%, -50%); z-index: 3; border: 2px solid #fff; border-radius: 50%; width: 24px; height: 24px; display: grid; place-items: center; font-size: 12px; font-weight: 900; background: #c4533a; color: #fff; padding: 0; } .bv-mark.gut { background: #4f8a3a; } button.bv-mark { width: 32px; height: 32px; background: var(--gold); color: #2b2622; font: inherit; font-weight: 900; cursor: pointer; z-index: 5; box-shadow: 0 2px 6px rgba(0, 0, 0, .3); }
.bv-weg { position: absolute; z-index: 4; background: var(--gold); color: #2b2622; font-size: 11px; font-weight: 800; line-height: 14px; border-radius: 7px; padding: 2px 5px; text-align: center; border: 1px solid #2b2622; pointer-events: none; }
.bv-legende { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: .85rem; color: #6d5d4c; margin: 8px 2px; } .bv-legende i { font-style: normal; display: inline-grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; color: #fff; background: #c4533a; font-size: 10px; font-weight: 900; margin-right: 4px; } .bv-legende i.gut { background: #4f8a3a; }
.bv-gr { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; } .bv-gr button.bv-karte { font: inherit; color: inherit; border: 0; text-align: left; cursor: pointer; margin: 0; } .bv-gr b { display: block; font-size: 1.05rem; } .bv-gr small { display: block; color: #6d5d4c; margin-top: 3px; } .bv-gr small.warn { color: #c4533a; font-weight: 800; }
.bv-og { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; } .bv-og .bv-box { position: static; width: 92px; height: 112px; background: #f1ead9; cursor: pointer; }
.bv-geist { position: fixed; z-index: 9999; pointer-events: none; opacity: .92; transform: scale(1.06) rotate(-2deg); filter: drop-shadow(0 8px 14px rgba(0, 0, 0, .35)); background: #fffdf8; border-radius: 8px; }
.bv-geist .bv-kopf { width: 58px; height: 58px; display: block; margin: 0 auto; } .bv-geist .bv-kopf svg { width: 58px; height: 58px; }`;
const bvGs = p => `<small class="wb-gs ${p.geschlecht === "Hengst" ? "gs-h" : p.geschlecht === "Wallach" ? "gs-w" : "gs-s"}">${p.geschlecht === "Hengst" ? "♂ Hengst" : p.geschlecht === "Wallach" ? "Wallach" : "♀ Stute"}</small>`;   /* wie wbGs im Whiteboard */
function bvBoxInnen(i) {
  const b = spiel.boxen[i], p = bvDa(b), ico = !p ? "" : p.klinik ? " 🏥" : p.turnier ? " 🏆" : p.weide ? " 🌿" : paddockVon(p) ? " 🟫" : "";
  if (!p) return `<small>Box ${bnr(i)}</small><span class="leer">${b.tot ? "🕊️ verstorben" : b.gesperrt ? "🚧 Umbau" : b.reserviert ? "🔒 reserviert" : boxFrei(b) || b.offen ? "leer" : "nicht fertig"}</span>`;
  return `<small>${b.offen ? "" : "Box " + bnr(i)}${fremd(p) ? " 🏡" : ""}${b.fohlen ? " 🍼" : ""}${ico}</small><span class="paar-bild bv-kopf">${kopfBild(p)}</span><b>${esc(p.name)}</b>${bvGs(p)}`;
}
const bvOrtText = p => p.klinik ? "in der Klinik" : p.turnier ? "auf dem Turnier" : p.weide ? "auf der Weide" : paddockVon(p) ? "auf dem Sandpaddock" : "";
function bvPfeil(A, B, doppelt, U) {   /* gebogener Pfeil von Boxmitte zu Boxmitte; Spitzen enden vor den Bildern */
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bg = Math.min(U * .55, 16 + L * .16), M = [(A[0] + B[0]) / 2 + nx * bg * 1.6, (A[1] + B[1]) / 2 + ny * bg * 1.6];
  const ein = (P, l) => { const x = M[0] - P[0], y = M[1] - P[1], k = Math.hypot(x, y) || 1; return [P[0] + x / k * l, P[1] + y / k * l, x / k, y / k]; };
  const a = ein(A, doppelt ? U * .3 : U * .22), b = ein(B, U * .3), spitze = P => { const [x, y, ux, uy] = P, h = 15, w = 9; return `<path d="M${x - ux * 5} ${y - uy * 5}L${x + ux * h - uy * w} ${y + uy * h + ux * w}L${x + ux * h + uy * w} ${y + uy * h - ux * w}Z" fill="#d69a2d" stroke="#2b2622" stroke-width="1.6" stroke-linejoin="round"/>`; };
  const kurz = P => [P[0] + P[2] * 12, P[1] + P[3] * 12], s = doppelt ? kurz(a) : a, e = kurz(b), d = `M${s[0]} ${s[1]}Q${M[0]} ${M[1]} ${e[0]} ${e[1]}`;
  return { svg: `<path d="${d}" fill="none" stroke="#2b2622" stroke-width="8.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d69a2d" stroke-width="5.5" stroke-linecap="round"/>${doppelt ? spitze(a) : ""}${spitze(b)}`, m: [(s[0] + 2 * M[0] + e[0]) / 4, (s[1] + 2 * M[1] + e[1]) / 4] };
}
function bvBlatt(s, breit) {
  const hoch = breit < 620, G = bvGeo(s, hoch), U = 118, W = G.W * U, H = G.H * U, INK = "#2b2622", id = "bv" + s.key.replace(/[^a-z0-9]/gi, "");
  const re = (a, f, x) => `<rect x="${a[0] * U}" y="${a[1] * U}" width="${a[2] * U}" height="${a[3] * U}" fill="${f}" ${x || ""}/>`;
  let u = `<defs><pattern id="${id}g" width="16" height="10" patternUnits="userSpaceOnUse"><rect width="16" height="10" fill="#eee8dc"/><path d="M0 9.5H16M8 0V10" stroke="#d6cbb6" stroke-width=".7"/></pattern></defs>`, o = "", marken = "";
  G.laeufe.forEach(a => u += re(a, "#ead9ad", `stroke="${INK}" stroke-width="1.4" stroke-dasharray="7 4"`)); G.gassen.forEach(a => u += re(a, `url(#${id}g)`));
  { const g = G.gassen[0], x = (g[0] + g[2] / 2) * U, y = (g[1] + g[3] / 2) * U; u += `<text x="${x}" y="${y}" ${g[3] > g[2] ? `transform="rotate(-90 ${x} ${y})"` : ""} text-anchor="middle" dominant-baseline="central" font-size="12.5" font-weight="700" fill="#8a7a64">Stallgasse</text>`; }
  G.R.forEach(r => { const b = spiel.boxen[r.i]; u += re([r.x, r.y, 1, 1], b.gesperrt ? "#eadfd6" : b.pferd ? "#f3ead8" : "#faf6ec", `stroke="${INK}" stroke-width="3"`); });
  G.P.forEach(r => { const x = r.x * U, y = r.y * U; u += re([r.x, r.y, 1, 1], "#cfd2d6", `stroke="${INK}" stroke-width="3"`) + `<text x="${x + U / 2}" y="${y + U / 2 - 9}" text-anchor="middle" dominant-baseline="central" font-size="22">🧹</text><text x="${x + U / 2}" y="${y + U / 2 + 16}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="700" fill="#3a3d42">${bvPutzReihe(s) ? "Anbinde-Reihe" : "Putzplatz"}</text>`; });
  bvKanten(G.R).forEach(([a, b]) => { const p = bvDa(spiel.boxen[a.i]), q = bvDa(spiel.boxen[b.i]), v = p && q && bvPaar(p, q); if (!v) return;
    const quer = Math.abs(a.x - b.x) > .7, x = quer ? Math.max(a.x, b.x) : (a.x + b.x) / 2 + .5, y = quer ? (a.y + b.y) / 2 + .5 : Math.max(a.y, b.y), c = v === "freund" ? "#4f8a3a" : "#c4533a";
    o += `<path d="M${(x - (quer ? 0 : .44)) * U} ${(y - (quer ? .44 : 0)) * U}L${(x + (quer ? 0 : .44)) * U} ${(y + (quer ? .44 : 0)) * U}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    marken += `<span class="bv-mark${v === "freund" ? " gut" : ""}" style="left:${(quer ? x : x - .37) * U}px;top:${(quer ? y + .3 : y) * U}px" title="${esc(p.name)} und ${esc(q.name)}: ${v === "freund" ? "mögen sich" : v === "feind" ? "streiten sich" : "Hengst und Stute nebeneinander"}">${v === "freund" ? "♥" : v === "feind" ? "⚡" : "!"}</span>`; });
  const ort = i => G.R.find(r => r.i === i), mitte = r => [(r.x + .5) * U, (r.y + .5) * U];
  if (bvPlan) bvPlan.zuege.forEach((z, n) => { const O = bvZugOrt(z); if (!O) return; const a = ort(O[0]), b = ort(O[1]);
    if (a && b) { const P = bvPfeil(mitte(a), mitte(b), !!z.q, U); o += P.svg; marken += `<button class="bv-mark" data-bvzug="${n}" style="left:${P.m[0]}px;top:${P.m[1]}px" title="${esc(bvZugText(z))}">${n + 1}</button>`; }
    else [[a, O[1], O[0], true], [b, O[0], O[1], !!z.q]].forEach(([r, anderer, hier, raus]) => { if (r) marken += `<span class="bv-weg" style="left:${r.x * U + 5}px;width:${U - 10}px;top:${(r.y + .43) * U}px;box-sizing:border-box">${n + 1} ${z.q ? "⇄" : raus ? "→" : "←"} ${esc(bvBoxName(anderer, hier))}</span>`; }); });
  const boxen = G.R.map(r => { const p = bvDa(spiel.boxen[r.i]); return `<button class="bv-box${p ? " pf" : ""}" data-bvbox="${r.i}" style="left:${r.x * U + 3}px;top:${r.y * U + 3}px;width:${U - 6}px;height:${U - 6}px" title="${p ? esc(p.name) + (bvOrtText(p) ? " – " + bvOrtText(p) : "") : "leere Box"}">${bvBoxInnen(r.i)}</button>`; }).join("");
  return `<div class="bv-roll"><div class="bv-blatt" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}">${u}</svg>${boxen}<svg width="${W}" height="${H}" style="z-index:2">${o}</svg>${marken}</div></div>`;
}
const bvKonflikte = s => s.k === "offen" ? 0 : bvKanten(bvGeo(s).R).filter(([a, b]) => { const p = bvDa(spiel.boxen[a.i]), q = bvDa(spiel.boxen[b.i]), v = p && q && bvPaar(p, q); return v === "feind" || v === "hengst"; }).length;
const bvAuslast = s => { const n = s.L.length, f = s.L.filter(i => !spiel.boxen[i].pferd).length; return !f ? "voll belegt" : f === n ? "steht leer" : f / n <= .25 ? "fast voll" : "noch Platz"; };   /* Dome 14.12.: Auslastung nur in Worten */
function bvOffen(s) {
  offenGruppenSetzen(); let h = "";
  for (let k = 0; k < offenG(); k++) { const P = offenGruppeBoxen(k).filter(bvDa), F = []; P.forEach((a, n) => P.slice(n + 1).forEach(b => { if (wmPaar(a.pferd, b.pferd) === "feind") F.push(`${a.pferd.name} und ${b.pferd.name} streiten sich`); }));
    h += `<div class="bv-karte"><b>🐎 ${esc(offenGruppenName(k))}</b>${F.map(t => `<div style="color:#c4533a;font-weight:800">⚡ ${esc(t)}</div>`).join("")}<div class="bv-og">${P.length ? P.map(b => `<button class="bv-box" data-bvbox="${spiel.boxen.indexOf(b)}">${bvBoxInnen(spiel.boxen.indexOf(b))}</button>`).join("") : "<small>Noch kein Pferd in dieser Gruppe.</small>"}</div></div>`; }
  return h + "<small>Die Pferde ziehen von selbst in die passende Gruppe um, wenn sie älter werden.</small>";
}
function stallPlanHTML(breit) {
  const S = bvStaelle(), m = spiel.ansehen || spiel.tutorial ? null : bvMa(); if (!S.length) return "<p>Du hast noch keinen Stall.</p>";
  if (!(bvTab === "alle" && S.length > 1) && !S.some(s => s.key === bvTab)) bvTab = ((S.find(s => s.L.includes(aktBox))) || S[0]).key;
  if (bvPlan) bvPlan.zuege = bvPlan.zuege.filter(bvZugOrt);
  const Z = bvPlan ? bvPlan.zuege : [], tabs = S.length < 2 ? "" : `<div class="bv-tabs"><button data-bvtab="alle" class="${bvTab === "alle" ? "an" : ""}">Alle Ställe</button>${S.map(s => `<button data-bvtab="${esc(s.key)}" class="${bvTab === s.key ? "an" : ""}">${s.ico} ${esc(s.name)}${bvKonflikte(s) ? ' <span class="warn">⚠</span>' : ""}</button>`).join("")}</div>`;
  const plan = !bvPlan ? "" : `<div class="bv-karte"><div class="bv-oben"><b>🧑‍🌾 ${esc(bvPlan.name)}${Z.length ? " schlägt vor" : ""}</b><span>${Z.length > 1 ? '<button class="bv-kn los klein" data-bvalle="1">✅ Vorschlag übernehmen</button> ' : ""}<button class="bv-kn klein" data-bvweg="1">${Z.length ? "Nicht jetzt" : "Schließen"}</button></span></div>${Z.length ? "" : `<p style="margin:6px 0 0">${esc(bvPlan.text || "Alles erledigt.")}</p>`}${Z.map((z, n) => `<div class="bv-zug"><span class="bv-nr">${n + 1}</span><div><b>${esc(bvZugText(z))}</b><small>${z.grund.map(esc).join(" · ")}</small></div><button class="bv-kn klein" data-bvzug="${n}">Übernehmen</button></div>`).join("")}${bvPlan.hinweis.length ? `<ul>${bvPlan.hinweis.map(h => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}</div>`;
  const abend = (spiel.bvAbend || []).map(bvZugText).filter(Boolean), abendH = abend.length ? `<div class="bv-karte"><b>🌙 Heute Abend wird umgestellt</b><ul>${abend.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : "";
  const mangel = s => { const g = s.g && !spiel.ansehen && !spiel.tutorial && apListe().find(x => x.gid === s.g.gid); return g && reparaturPreis(g) > 0 ? `<button class="bv-kn klein bv-mangel" data-bvmangel="${esc(g.gid)}">🔧 ${g.zustand < ANL.dringend ? "Der Stall muss dringend repariert werden" : "Der Stall ist abgenutzt"}</button>` : ""; };   /* PB2g2 */
  const alle = S.length < 2 ? "" : `<div data-bvteil="alle"${bvTab === "alle" ? "" : " hidden"}><div class="bv-gr">${S.map(s => { const k = bvKonflikte(s); return `<button class="bv-karte" data-bvtab="${esc(s.key)}"><b>${s.ico} ${esc(s.name)}</b><small>${bvAuslast(s)}</small>${k ? `<small class="warn">⚠ ${k === 1 ? "Zwei Nachbarn passen" : "Mehrere Nachbarn passen"} nicht zusammen</small>` : ""}</button>`; }).join("")}</div></div>`;
  return `<div class="bv-oben"><span>${spiel.ansehen ? "" : "Pferd antippen: in die Box. Pferd ziehen: umstellen – auf ein anderes Pferd gezogen tauschen beide."}</span>${m ? `<button class="bv-kn" data-bvfrag="1">🧑‍🌾 ${esc(m.name)} fragen</button>` : ""}</div>${tabs}${plan}${abendH}${alle}${S.map(s => `<div data-bvteil="${esc(s.key)}"${bvTab === s.key ? "" : " hidden"}>${mangel(s)}${s.k === "offen" ? bvOffen(s) : bvBlatt(s, breit) + bvPutzHTML(s)}</div>`).join("")}
    <div class="bv-legende"><span><i>⚡</i>streiten sich</span><span><i>!</i>Hengst neben Stute</span><span><i class="gut">♥</i>mögen sich</span><span>🏡 Pensionspferd</span><span>🍼 mit Fohlen</span></div>`;
}
/* Bedienung für beide Oberflächen. api: { gehe(i), frage(titel, texte[], jaText, ja), meld(text), danach() } – root kann auch in einem Fenster der App liegen */
function stallPlanBinden(root, api) {
  const D = root.ownerDocument, V = D.defaultView; if (!D.getElementById("bvCss")) { const st = D.createElement("style"); st.id = "bvCss"; st.textContent = BV_CSS; D.head.appendChild(st); }
  root.classList.add("bv-wurzel"); let s = null, gezogen = 0;
  const neu = () => { root.innerHTML = stallPlanHTML(root.clientWidth || 900); }, fertig = () => { if (api.danach) api.danach(); neu(); };
  const tab = k => { bvTab = k; root.querySelectorAll("[data-bvteil]").forEach(e => { e.hidden = e.dataset.bvteil !== k; }); root.querySelectorAll(".bv-tabs [data-bvtab]").forEach(e => e.classList.toggle("an", e.dataset.bvtab === k)); };
  const umstellen = (i, j) => { const g = bvSperre(i, j); if (g) { api.meld(g); return; } const W = bvWarnung(i, j), los = () => { bvUmstellen(i, j); fertig(); }; if (W.length) api.frage("🔀 Wirklich umstellen?", W, "Trotzdem umstellen", los); else los(); };
  const zugNehmen = n => { const z = bvPlan && bvPlan.zuege[n]; if (!z) return; bvZugMachen(z); bvPlan.zuege.splice(n, 1); if (!bvPlan.zuege.length) { bvAntwort("✅ Im Stallplan übernommen."); bvPlan.text = "Alles übernommen."; } else { const br = bvPlan.brief && spiel.post.find(x => x.id === bvPlan.brief); if (br && br.aktion) br.aktion.zuege = bvPlan.zuege.slice(); } speichern(); fertig(); };
  root.onclick = e => { const t = e.target.closest("[data-bvtab], [data-bvzug], [data-bvalle], [data-bvweg], [data-bvfrag], [data-bvmangel], [data-bvbox], [data-bvputz], [data-bvputzart]"); if (!t || Date.now() - gezogen < 400) return; const d = t.dataset;
    if (d.bvtab != null) { tab(d.bvtab); return; }
    if (d.bvbox != null) { if (spiel.boxen[+d.bvbox].pferd) api.gehe(+d.bvbox); return; }
    if (spiel.ansehen) return;
    if (d.bvputzart) { bvPutzArt(d.gid, d.bvputzart); fertig(); return; }
    if (d.bvputz != null) { const t2 = bvPutz(d.gid, +d.bvputz); fertig(); if (t2) api.meld(t2, "🧹 Putzplatz"); return; }
    if (d.bvmangel != null) { const g = gebaeude().find(x => x.gid === d.bvmangel); if (g) api.frage("🔧 " + (g.name || "Stall"), [`Der Handwerker kommt morgen und kostet ${fmt(reparaturPreis(g))}.`], "Handwerker bestellen", () => { const t = apBestellen([g.gid]); fertig(); if (t) api.meld(String(t).replace(/<[^>]*>/g, ""), "🔧 Handwerker"); }); return; }
    if (d.bvfrag != null) { bvFragen(); neu(); return; }
    if (d.bvweg != null) { if (bvPlan && bvPlan.zuege.length) { bvAntwort("Nicht übernommen – alle Pferde bleiben in ihren Boxen."); speichern(); } bvPlan = null; neu(); return; }
    if (d.bvalle != null) { const t2 = bvAlleText(bvAlle(bvPlan.zuege)); bvAntwort(t2); bvPlan.zuege = []; bvPlan.text = t2; speichern(); fertig(); return; }
    const z = bvPlan && bvPlan.zuege[+d.bvzug]; if (!z) return;
    if (t.classList.contains("bv-mark")) api.frage(bvZugText(z), z.grund, "Übernehmen", () => zugNehmen(+d.bvzug)); else zugNehmen(+d.bvzug); };
  /* Ziehen mit Maus und Finger (Finger: kurz gedrückt halten). Beim Ziehen auf einen Reiter öffnet sich dieser Stall. */
  const unter = (x, y) => { const e = D.elementFromPoint(x, y); return e && root.contains(e) ? e.closest("[data-bvbox], [data-bvtab]") : null; }, sauber = () => root.querySelectorAll(".ziel-ok, .ziel-nein, .drueber").forEach(x => x.classList.remove("ziel-ok", "ziel-nein", "drueber"));
  const ende = () => { if (!s) return; clearTimeout(s.t); clearTimeout(s.tt); if (s.geist) s.geist.remove(); s.el.classList.remove("zieht"); sauber(); s = null; };
  const starten = () => { if (!s) return; s.an = true; const g = s.el.querySelector(".bv-kopf").cloneNode(true); s.geist = D.createElement("div"); s.geist.className = "bv-geist"; s.geist.appendChild(g); D.body.appendChild(s.geist); s.el.classList.add("zieht"); ort(s.x, s.y); if (s.touch && V.navigator.vibrate) try { V.navigator.vibrate(25); } catch (x) { } };
  const ort = (x, y) => { s.x = x; s.y = y; s.geist.style.left = x - 29 + "px"; s.geist.style.top = y - (s.touch ? 64 : 29) + "px"; sauber(); const z = unter(x, y), k = z && z.dataset.bvtab;
    if (k !== s.k) { clearTimeout(s.tt); s.k = k; if (k && k !== "alle" && k !== bvTab) s.tt = setTimeout(() => { if (s && s.an) tab(k); }, 450); }
    if (!z) return; if (k) z.classList.add("drueber"); else if (+z.dataset.bvbox !== s.i) z.classList.add(bvSperre(s.i, +z.dataset.bvbox) ? "ziel-nein" : "ziel-ok"); };
  root.addEventListener("pointerdown", e => { const el = e.target.closest(".bv-box.pf"); if (!el || spiel.ansehen || (e.pointerType === "mouse" && e.button)) return; ende(); s = { i: +el.dataset.bvbox, el, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== "mouse" }; if (s.touch) s.t = setTimeout(starten, 350); else e.preventDefault(); });
  const weg = () => { if (D.contains(root)) return false; ["pointermove", "pointerup", "pointercancel"].forEach((n, k) => D.removeEventListener(n, [bew, los, ab][k])); ende(); return true; };
  const bew = e => { if (weg() || !s) return; if (!s.an) { if (Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 8) return; if (s.touch) { ende(); return; } starten(); } ort(e.clientX, e.clientY); };
  const los = e => { if (weg() || !s) return; if (!s.an) { ende(); return; } const z = unter(e.clientX, e.clientY), i = s.i; gezogen = Date.now(); ende(); if (z && z.dataset.bvbox != null && +z.dataset.bvbox !== i) umstellen(i, +z.dataset.bvbox); };
  const ab = () => { if (!weg()) ende(); };
  D.addEventListener("pointermove", bew); D.addEventListener("pointerup", los); D.addEventListener("pointercancel", ab);
  root.addEventListener("touchmove", e => { if (s && s.an) e.preventDefault(); }, { passive: false }); root.addEventListener("contextmenu", e => { if (e.target.closest(".bv-box")) e.preventDefault(); });
  neu(); return neu;
}
