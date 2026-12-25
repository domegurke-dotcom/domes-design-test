/* ===== Rassetypen innerhalb einer Rasse und echte Leistungsgene (Coding-Auftrag Nr. 16, 25.12.2026) =====
   Plan, Quellen und Begründungen: notizen/plaene/PLAN-RASSETYPEN.md. Datei liegt GLEICH im 2D-Ordner und in zuchtstall-app/motor (immer beide ändern). Wird vor dem Spiel geladen, benutzt dessen Funktionen erst zur Laufzeit.
   Feld p.rtyp je Gruppe in Prozent, z. B. { wb: { sp: 75, dr: 25 } }. Vererbung: Mittel der Eltern, gewichtet mit ihrem Rasseanteil, kein Würfeln.
   Friese: eigene Anlage p.typF (seit v1154, index.html). Zahlen „übersetzt“ oder selbst gesetzt, außer Gänge beim Warmblut, Erbkrankheiten (fett im Plan), Speed-Gen-Distanzen und Shetty-Größen (gemessen). */
const RTYPEN = {
  wb: { n: "Zuchtrichtung", r: ["hannoveraner", "holsteiner", "oldenburger", "westfale", "trakehner", "sportpferd", "kwpn", "selle"], mix: "Doppelveranlagung", neutral: { sp: 50, dr: 50 }, pole: ["sp", "dr"],
    t: { sp: { n: "Springen", an: { kraft: 4, koordination: 4, reaktion: 4, beweglichkeit: -7, konzentration: -3, lernfaehigkeit: -2 }, gang: [-.24, -.37, -.04], bau: { richtung: -12, halsA: -6, halsL: -4 } }, dr: { n: "Dressur", gegen: "sp" } },
    /* Springen / Doppelveranlagung / Dressur in Prozent des Angebots – je Verband nicht belegt, selbst gesetzt */
    angebot: { holsteiner: [80, 15, 5], selle: [85, 13, 2], kwpn: [45, 10, 45], hannoveraner: [40, 15, 45], oldenburger: [40, 10, 50], westfale: [40, 20, 40], sportpferd: [35, 20, 45], trakehner: [15, 40, 45] } },
  qh: { n: "Zuchtlinie", r: ["quarter", "paint"], mix: "gemischter Typ", neutral: { al: 100 },
    t: {
      ha: { n: "Halter", an: { kraft: 4, konstitution: 3, konzentration: 4, lernfaehigkeit: 4, wendigkeit: -4, ausdauer: -4, koordination: -4, reaktion: -3 }, gang: [0, 0, -.2], bau: { muskel: 15, rahmen: 4 }, cm: 7 },
      pl: { n: "Pleasure", an: { konzentration: 6, beweglichkeit: 4, lernfaehigkeit: 2, geschwindigkeit: -5, beschleunigung: -4, wendigkeit: -3 }, gang: [.3, .3, .3], bau: { kruppe: 6, halsA: -4 }, cm: 5 },
      re: { n: "Reining", an: { wendigkeit: 5, kraft: 3, beschleunigung: 3, geschwindigkeit: -4, ausdauer: -4, zaehigkeit: -3 }, gang: [0, -.2, .1], bau: { rahmen: -4, kruppe: -4 }, cm: -5 },
      co: { n: "Cow (Rinderarbeit)", an: { reaktion: 7, wendigkeit: 6, geschwindigkeit: -5, kraft: -3, ausdauer: -3, konzentration: -2 }, gang: [0, -.2, -.1], bau: { rahmen: -6, kruppe: -6 }, cm: -6, rind: .1 },
      ra: { n: "Racing", an: { geschwindigkeit: 8, beschleunigung: 5, ausdauer: 4, konzentration: -6, wendigkeit: -5, beweglichkeit: -3, koordination: -3 }, gang: [-.2, -.2, .4], bau: { rahmen: 8, muskel: -8, fundament: -5 }, cm: 3 },
      fo: { n: "Foundation (alter Typ)", an: { kraft: 3, konstitution: 3, zaehigkeit: 2, geschwindigkeit: -5, beschleunigung: -3 }, bau: { muskel: 8, fundament: 6, rahmen: -6 }, cm: -2 },
      al: { n: "Allround" } },
    angebot: { quarter: { ha: 5, pl: 15, re: 15, co: 15, ra: 10, fo: 10, al: 30 }, paint: { ha: 5, pl: 15, re: 15, co: 15, ra: 10, al: 40 } },
    /* Trägeranteile je Typ (Träger ≈ 2 × Allel) */
    erb: { hypp: { ha: .60, al: .01, sonst: .005 }, pssm: { ha: .55, ra: .02, sonst: .03 }, gbed: { pl: .23, re: .22, co: .14, ra: .02, sonst: .05 }, herda: { co: .28, pl: .10, re: .06, ha: .005, ra: 0, sonst: .02 }, imm: { re: .27, ha: .19, co: .10, al: .07, fo: .07, ra: 0, sonst: .04 } } },
  kn: { n: "Zuchtprogramm", r: ["knabstrupper"], mix: "gemischter Typ", neutral: { sp: 50, kl: 50 }, pole: ["sp", "kl"],
    t: { sp: { n: "Sport", an: { ausdauer: 3, kraft: 3, geschwindigkeit: 3, beweglichkeit: -4, konzentration: -3, lernfaehigkeit: -2 }, gang: [0, -.1, .3], char: { temperament: 5 }, bau: { rahmen: 8, format: -8, halsA: -6 }, cm: 3 }, kl: { n: "Klassisch", gegen: "sp" } }, angebot: { knabstrupper: [50, 20, 30] } },
  ti: { n: "Typ", r: ["tinker"], mix: "Medium Cob", neutral: { co: 50, gr: 50 }, pole: ["co", "gr"],
    t: { co: { n: "Heavy Cob (schwer)", an: { konstitution: 5, kraft: 3, zaehigkeit: 2, geschwindigkeit: -4, koordination: -3, wendigkeit: -2, beweglichkeit: -1 }, gang: [0, 0, -.2], bau: { muskel: 8, fundament: 6, schulter: -6, halsL: -6, halsA: -4 } }, gr: { n: "Grai (edel)", gegen: "co" } }, angebot: { tinker: [45, 20, 35] } },
  /* Morgan: ein Zuchtziel für alle, der Typ verschiebt nur die Mitte des Pferdes (wie beim Friesen) */
  mo: { n: "Typ", r: ["morgan"], mix: "Mischtyp", neutral: { al: 0, he: 100 }, pole: ["al", "he"], einZiel: true,
    t: { al: { n: "alter Typ (Foundation)", bau: { rahmen: -8, muskel: 6, fundament: 6 }, cm: -3 }, he: { n: "" } }, angebot: { morgan: [15, 15, 70] } }
};
const RTYP_NAME_AB = 70;   /* ab so viel Prozent steht der Typname da (selbst gesetzt) */
const RTYP_GRUPPE = {}; Object.entries(RTYPEN).forEach(([g, G]) => G.r.forEach(id => { RTYP_GRUPPE[id] = g; }));
Object.values(RTYPEN).forEach(G => Object.values(G.t).forEach(T => { if (!T.gegen) return; const S = G.t[T.gegen], m = o => o && Object.fromEntries(Object.entries(o).map(([k, v]) => [k, -v])); T.an = m(S.an); T.bau = m(S.bau); T.char = m(S.char); T.gang = S.gang && S.gang.map(x => -x); T.cm = -(S.cm || 0); }));

const rtypAnteil = (p, g) => { try { const a = anteileVon(p); return RTYPEN[g].r.reduce((s, id) => s + (a[id] || 0), 0) / 100; } catch (e) { return 0; } };
const rtypGruppen = p => { let a; try { a = anteileVon(p); } catch (e) { return []; } return [...new Set(Object.keys(a).filter(id => a[id] > 0 && RTYP_GRUPPE[id]).map(id => RTYP_GRUPPE[id]))]; };
/* Typ eines Pferdes; alte Pferde ohne Typ: einmal aus den vorhandenen Anlagen ablesen, kein Wert ändert sich */
function rtypVon(p) {
  if (!p || !p.rasse) return null; if (p.rtyp) return p.rtyp; const L = rtypGruppen(p); if (!L.length) return null;
  if (p.nurGrunddaten || !p.werte || !p.werte.anlage) return null;
  const pr = PROFIL[p.rasse] || PROFIL.hannoveraner, soll = {}; WERTE_KOERPER.forEach((x, i) => { soll[x.key] = pr.koerper ? pr.koerper[i] : 60; }); WERTE_KOPF.slice(0, 3).forEach((x, i) => { soll[x.key] = pr.kopf ? pr.kopf[i] : 50; });
  const s = T => { const e = Object.entries(T.an || {}).filter(([k]) => p.werte.anlage[k] != null && soll[k] != null), q = e.reduce((a, [, d]) => a + d * d, 0); return q ? e.reduce((a, [k, d]) => a + (p.werte.anlage[k] - soll[k]) * d, 0) / q : 0; };
  const R = {}; L.forEach(g => { const G = RTYPEN[g];
    if (g === "mo") { const b = p.bau || {}, Z = bauZielRasse("morgan"), T = G.t.al.bau, e = Object.keys(T).filter(k => b[k] != null), w = e.length ? e.reduce((a, k) => a + (b[k] - Z[k]) * T[k], 0) / e.reduce((a, k) => a + T[k] * T[k], 0) : 0, v = Math.round(Math.max(0, Math.min(1, w / 2)) * 10) * 10; R.mo = { al: v, he: 100 - v }; return; }
    if (G.pole) { const v = Math.round(Math.max(0, Math.min(100, 50 + 50 * s(G.t[G.pole[0]]))) / 10) * 10; R[g] = { [G.pole[0]]: v, [G.pole[1]]: 100 - v }; return; }
    let best = "al", w = .5; Object.entries(G.t).forEach(([k, T]) => { if (k === "fo" && p.rasse === "paint") return; const x = s(T); if (x > w) { w = x; best = k; } }); R[g] = { [best]: 100 }; });
  return (p.rtyp = R);
}
/* Abweichung vom Rassenziel: Tabellenwert × Typanteil × Rasseanteil, über alle Gruppen */
const rtypSumme = (p, feld, nur) => { const R = rtypVon(p), o = {}; if (!R) return o; Object.entries(R).forEach(([g, V]) => { const G = RTYPEN[g]; if (!G || (nur != null && !!G.einZiel !== nur)) return; const a = rtypAnteil(p, g); if (!a) return;
  Object.entries(V).forEach(([t, v]) => { const T = G.t[t]; if (T && T[feld]) Object.entries(T[feld]).forEach(([k, d]) => { o[k] = (o[k] || 0) + d * v / 100 * a; }); }); }); return o; };
const rtypZahl = (p, feld) => { const R = rtypVon(p); let s = 0; if (R) Object.entries(R).forEach(([g, V]) => { const G = RTYPEN[g]; if (!G) return; const a = rtypAnteil(p, g); Object.entries(V).forEach(([t, v]) => { s += ((G.t[t] || {})[feld] || 0) * v / 100 * a; }); }); return s; };
const rtypSchluessel = p => { const R = rtypVon(p); return R ? JSON.stringify(R) : ""; };
const rtypBauZiel = p => rtypSumme(p, "bau", false);      /* gehört zum Zuchtziel */
const rtypBauMitte = p => rtypSumme(p, "bau", true);      /* Morgan: nur die Mitte des Pferdes, Zuchtziel bleibt */

/* Angebot: Gestüte können eigene Anteile haben (rtypMit) */
let RTYP_JETZT = null;
const rtypMit = (A, fn) => { const alt = RTYP_JETZT; RTYP_JETZT = A || null; try { return fn(); } finally { RTYP_JETZT = alt; } };
function rtypWuerfeln(p) {
  const L = rtypGruppen(p); if (!L.length) return null; const r = zufall("rtyp-" + (p.id || p.nr || p.name)), a = anteileVon(p), R = {};
  L.forEach(g => { const G = RTYPEN[g], id = G.r.filter(x => a[x] > 0).sort((x, y) => a[y] - a[x])[0], A = (RTYP_JETZT && RTYP_JETZT[g]) || G.angebot[id]; let u = r() * 100;
    if (G.pole) { const st = Math.floor(r() * 6) * 5, v = u < A[0] ? 75 + st : u < A[0] + A[1] ? 35 + Math.floor(r() * 7) * 5 : 25 - st; R[g] = { [G.pole[0]]: v, [G.pole[1]]: 100 - v }; return; }
    let t = "al"; for (const [k, w] of Object.entries(A)) { u -= w; if (u < 0) { t = k; break; } } R[g] = { [t]: 100 }; });
  return R;
}
/* nur neu erzeugte Pferde: Typ festlegen und Anlagen, Gänge, Charakter, Stockmaß verschieben. Fohlen erben das über die Werte der Eltern */
function rtypNeu(p, o) {
  o = o || {}; mstnVon(p, true); const R = o.rtyp || rtypWuerfeln(p); if (!R) return; p.rtyp = R; const w = p.werte, k = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  Object.entries(rtypSumme(p, "an")).forEach(([n, d]) => { if (w.anlage[n] != null) w.anlage[n] = k(Math.round(w.anlage[n] + d), 5, 100); }); w.talent = lernFaktor(w.anlage.lernfaehigkeit);
  Object.entries(rtypSumme(p, "gang")).forEach(([i, d]) => { const n = ["schritt", "trab", "galopp"][i]; if (w.gang[n] != null) w.gang[n] = Math.round(k(w.gang[n] + d, 4, 10) * 10) / 10; });
  if (!o.charakter) Object.entries(rtypSumme(p, "char")).forEach(([n, d]) => { if (w.charakter[n] != null) w.charakter[n] = Math.round(k(w.charakter[n] + d, 3, 97)); });
  const cm = Math.round(rtypZahl(p, "cm")); if (cm && !o.zielStockmass) { const h = rasseById(p.rasse).h; p.zielStockmass = k(p.zielStockmass + cm, Math.min(h[0], p.zielStockmass), Math.max(h[1], p.zielStockmass)); }
  const ri = rtypZahl(p, "rind"); if (ri) p.ex.rindA = Math.min(1, Math.round((anl(p, "rindA") + ri) * 100) / 100);
}
function rtypErben(f, M, V) {
  const R = {}; [...new Set([...rtypGruppen(M), ...rtypGruppen(V)])].forEach(g => { if (!rtypAnteil(f, g)) return; const S = {}; let sum = 0;
    [M, V].forEach(P => { const a = rtypAnteil(P, g); if (!a) return; const t = (rtypVon(P) || {})[g] || RTYPEN[g].neutral; Object.entries(t).forEach(([k, v]) => { S[k] = (S[k] || 0) + v * a; }); sum += a; });
    if (sum) { Object.keys(S).forEach(k => { S[k] = Math.round(S[k] / sum * 10) / 10; if (!S[k]) delete S[k]; }); R[g] = S; } });
  if (Object.keys(R).length) f.rtyp = R;
}
/* ---------- Anzeige ---------- */
const rtypHaupt = p => { const g = RTYP_GRUPPE[p && p.rasse]; return g && rtypAnteil(p, g) >= .5 ? g : null; };
function rtypArt(p) { const g = rtypHaupt(p), V = g && (rtypVon(p) || {})[g]; if (!V) return null; const [t, v] = Object.entries(V).sort((x, y) => y[1] - x[1])[0]; return { g, t: v >= RTYP_NAME_AB ? t : "mix", v }; }
function rtypText(p) {
  const A = rtypArt(p); if (!A) return ""; const G = RTYPEN[A.g], n = A.t === "mix" ? G.mix : G.t[A.t].n; if (!n) return "";
  const pz = v => String(Math.round(v)) + " %", mehr = A.t === "mix" && A.g !== "mo" ? " (" + Object.entries(rtypVon(p)[A.g]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]).map(([t, v]) => G.t[t].n.replace(/ \(.*/, "") + " " + pz(v)).join(", ") + ")" : A.t !== "mix" && A.v < 100 ? " (" + pz(A.v) + ")" : "";
  return (mehr ? n.replace(/ \(.*/, "") + mehr : n) + (A.g === "ti" && smVon(p) >= 156 ? " · Vanner-Größe" : "");
}
const rtypZeile = p => { const t = rtypText(p), s = shettyKlasse(p); return (t ? `<dt>${RTYPEN[rtypHaupt(p)].n} ${begriffI("rtyp" + rtypHaupt(p))}</dt><dd>${esc(t)}</dd>` : "") + (s ? `<dt>Größenklasse ${begriffI("shettyMini")}</dt><dd>${s}</dd>` : ""); };
/* Papiere: nur wo der Verband den Typ wirklich führt */
function rtypPapier(p) {
  const A = rtypArt(p); if (!A) return "";
  if (p.rasse === "hannoveraner" && A.t === "sp" && A.v >= 90) { const a = p.ahnen || {}, ok = x => x && x.rtyp && x.rtyp.wb && x.rtyp.wb.sp >= RTYP_NAME_AB; if (ok(a.vater) && ok(a.mutter)) return "Programm Hannoveraner Springpferdezucht"; }
  if (p.rasse === "knabstrupper" && A.t !== "mix") return A.t === "sp" ? "Zuchtprogramm Knabstrupper Sport" : "Zuchtprogramm Knabstrupper Klassisch";
  if (p.rasse === "kwpn" && A.t !== "mix") return A.t === "sp" ? "Zuchtrichtung Springpferd" : "Zuchtrichtung Dressurpferd";
  if (p.rasse === "oldenburger" && A.t === "sp") return "Springzucht (Verband OS)";
  return "";
}
/* Vorschau beim Verpaaren */
function rtypPaar(a, b) {
  const L = []; [...new Set([...rtypGruppen(a), ...rtypGruppen(b)])].forEach(g => { const G = RTYPEN[g], x = rtypAnteil(a, g), y = rtypAnteil(b, g); if (x + y < 1) return; const f = {}; [[a, x], [b, y]].forEach(([p, w]) => Object.entries((rtypVon(p) || {})[g] || G.neutral).forEach(([k, v]) => { f[k] = (f[k] || 0) + v * w / (x + y); }));
    const [t, v] = Object.entries(f).sort((m, n) => n[1] - m[1])[0], n = v >= RTYP_NAME_AB ? G.t[t].n : ""; if (n) L.push(["✅", `Fohlen voraussichtlich ${n} ${Math.round(v)} %`]); else if (v < RTYP_NAME_AB) L.push(["✅", `Fohlen eher ${G.mix}`]); });
  return L;
}
/* ---------- Speed-Gen (MSTN): p.mstn = Zahl der C-Allele ---------- */
const MSTN = { best: [2110, 1830, 1250], n: ["T/T", "C/T", "C/C"], art: ["Steher (lange Strecken)", "Meiler (mittlere Strecken)", "Flieger (kurze Strecken)"], sonst: .10,
  c: { shire: .20, clydesdale: .20, noriker: .20, rdk: .20, vollblut: .56, quarter: .95, paint: .95, hannoveraner: .16, holsteiner: .16, oldenburger: .16, westfale: .16, trakehner: .25, sportpferd: .16, kwpn: .16, selle: .16, angloaraber: .13, shetty: .43, fjord: .28, tennessee: .18, isi: .09, foxtrotter: .06, standardbred: .01, araber: 0, scheckaraber: 0, araberpinto: 0, franztraber: 0, connemara: 0, welsha: 0, welshpony: 0, welshc: 0, welshcob: 0 } };
const mstnAllel = (n, r) => n === 2 ? 1 : n === 0 ? 0 : r() < .5 ? 1 : 0;
function mstnVon(p, neu) {
  if (p.mstn != null) return p.mstn; const r = zufall("mstn-" + (p.id || p.nr || p.name));
  if (!neu && p.ahnen && p.ahnen.mutter && p.ahnen.vater) try { const E = alleHoefePferde().map(x => x.p), M = E.find(x => x.nr && x.nr === p.ahnen.mutter.nr), V = E.find(x => x.nr && x.nr === p.ahnen.vater.nr); if (M && V && M !== p && V !== p) return (p.mstn = mstnAllel(mstnVon(M), r) + mstnAllel(mstnVon(V), r)); } catch (e) { }
  let c = 0; try { Object.entries(anteileVon(p)).forEach(([id, a]) => { c += a / 100 * (MSTN.c[id] != null ? MSTN.c[id] : MSTN.sonst); }); } catch (e) { c = MSTN.sonst; }
  return (p.mstn = (r() < c ? 1 : 0) + (r() < c ? 1 : 0));
}
function mstnErben(f, M, V) { const r = zufall("mstn-" + f.id); f.mstn = mstnAllel(mstnVon(M), r) + mstnAllel(mstnVon(V), r); }
const mstnBlut = p => { try { const a = anteileVon(p); return Math.min(1, ((a.vollblut || 0) + (a.angloaraber || 0) / 2) / 100); } catch (e) { return 0; } };
const mstnF = (p, d) => 1 + (Math.max(.97, 1.02 - .01 * Math.abs(d - MSTN.best[mstnVon(p)]) / 200) - 1) * mstnBlut(p);
/* ---------- Gangpferde-Gen im Trabrennen (Französischer und Deutscher Traber) ---------- */
function trabGenF(p) { if (p.rasse !== "franztraber" && p.rasse !== "traber") return 1; const n = anzahl(genVon(p), "Dm"); if (n === 2) return 1; if (n === 0) return .96; const j = alterJZ(p) / 4; return j < 4 ? .985 : j < 5 ? 1 : 1.015; }
const rennGenF = (p, P) => { try { return P.disz === "galopprennen" ? mstnF(p, galoppBahn(P).d) : P.disz === "trabrennen" ? trabGenF(p) : 1; } catch (e) { return 1; } };
/* nach dem Gentest: passt die Distanz? */
function rennGenText(p, P) { if (!P || P.disz !== "galopprennen" || !testGemacht(p, "speed") || mstnBlut(p) < .5) return ""; const d = galoppBahn(P).d, x = Math.abs(d - MSTN.best[mstnVon(p)]); return x <= 400 ? "🧬 Distanz passt zum Speed-Gen" : x <= 700 ? "🧬 Distanz ist nicht ideal für das Speed-Gen" : "🧬 Distanz passt nicht zum Speed-Gen"; }
/* ---------- Größen-Gen beim Shetty (HMGA2): p.hmga = Zahl der kleinen Allele ---------- */
const HMGA = { cm: [103, 95, 84], schnitt: 94.25, streu: [3, 3, 2], mini: 86 };
const hmgaBlut = p => { try { return (anteileVon(p).shetty || 0) / 100; } catch (e) { return 0; } };
function hmgaVon(p) {
  if (p.hmga != null) return p.hmga; const b = hmgaBlut(p); if (!b) return 0; const sm = smVon(p);
  if (b >= .875 && sm) return (p.hmga = sm < 89.5 ? 2 : sm <= 99 ? 1 : 0); const r = zufall("hmga-" + (p.id || p.nr || p.name)); return (p.hmga = (r() < .5 ? 1 : 0) + (r() < .5 ? 1 : 0));
}
function hmgaNeu(p, o) { const b = hmgaBlut(p); if (!b) return; if (o && o.zielStockmass) { hmgaVon(p); return; } const r = zufall("hmga-" + p.id), n = (r() < .5 ? 1 : 0) + (r() < .5 ? 1 : 0); p.hmga = n;
  if (b >= .875) { const h = rasseById("shetty").h; p.zielStockmass = Math.round(Math.max(h[0], Math.min(h[1], HMGA.cm[n] + (r() * 2 - 1) * HMGA.streu[n]))); } else p.zielStockmass = Math.round(p.zielStockmass + (HMGA.cm[n] - HMGA.schnitt) * b); }
const hmgaCm = p => { const b = hmgaBlut(p); return b ? (HMGA.cm[hmgaVon(p)] - HMGA.schnitt) * b : 0; };
/* Fohlen: Gen je Elternteil ein Allel; der Rest des Stockmaßes wird wie immer vererbt */
function hmgaErben(M, V, anteile) { if (!hmgaBlut(M) && !hmgaBlut(V)) return null; const n = mstnAllel(hmgaVon(M), Math.random) + mstnAllel(hmgaVon(V), Math.random); return { n, cm: (HMGA.cm[n] - HMGA.schnitt) * (anteile.shetty || 0) / 100 }; }
const shettyKlasse = p => p && p.rasse === "shetty" && hmgaBlut(p) >= .875 && smVon(p) ? (smVon(p) <= HMGA.mini ? "Mini-Shetty (bis 86 cm)" : "Standard-Shetty (87 bis 107 cm)") : "";

/* ---------- Anschluss ans Spiel: läuft einmal, wenn ERBKRANK, BEGRIFF und LABOR_TESTS da sind ---------- */
function rtypAnschluss() {
  const Q = RTYPEN.qh, A = Q.angebot.quarter, schnitt = k => Object.entries(A).reduce((s, [t, w]) => s + (Q.erb[k][t] != null ? Q.erb[k][t] : Q.erb[k].sonst) * w / 100, 0);
  Object.keys(Q.erb).forEach(k => { const K = ERBKRANK[k]; if (!K) return; const m = schnitt(k), paint0 = K.rassen.paint || 0; K.rassen.quarter = Math.round(m * 1000) / 1000; const alt = K.anteil;
    K.anteil = p => { const f0 = alt ? alt(p) : 1; let a, V; try { a = anteileVon(p); V = (rtypVon(p) || {}).qh; } catch (e) { return f0; } if (!V || !(a.quarter || a.paint)) return f0; const tot = erbFreq(p, K.rassen); if (!(tot > 0)) return f0;
      const e = Object.entries(V).reduce((s, [t, v]) => s + (Q.erb[k][t] != null ? Q.erb[k][t] : Q.erb[k].sonst) * v / 100, 0), g = x => 2 * (1 - Math.sqrt(1 - x)), /* das Spiel würfelt zwei Allele mit Anteil/2: so kommt bei hohen Werten der echte Trägeranteil heraus */
        neu = tot + (a.quarter || 0) / 100 * (g(e) - K.rassen.quarter) + (a.paint || 0) / 100 * (g(Math.min(.9, e / m * paint0)) - paint0); return f0 * Math.max(0, neu) / tot; }; });
  LABOR_TESTS.speed = { ico: "🏇", n: "Speed-Gen-Test (MSTN)", kurz: "Speed-Gen", preis: 50, tage: 2, info: "Zeigt, ob ein Rennpferd eher für kurze, mittlere oder lange Strecken gebaut ist. Wichtig nur für Vollblüter im Galopprennen", nur: p => mstnBlut(p) >= .25 };
  LABOR_TESTS.groesse = { ico: "📏", n: "Größen-Gen-Test (HMGA2)", kurz: "Größen-Gen", preis: 50, tage: 2, info: "Zeigt beim Shetlandpony, wie viele kleine Anlagen es trägt. So lässt sich die Größe der Fohlen besser planen", nur: p => hmgaBlut(p) > 0 };
  Object.assign(BEGRIFF, {
    rtypwb: "Bei Warmblütern züchten viele heute getrennt auf <b>Springen</b> oder <b>Dressur</b>. Springpferde bringen mehr Kraft und Reaktion mit, Dressurpferde mehr Beweglichkeit und bessere Gänge. Das Fohlen liegt zwischen seinen Eltern. Bei einer <b>Doppelveranlagung</b> ist beides gleich stark. Kein Typ ist insgesamt besser.",
    rtypqh: "Bei Quarter und Paint Horses gibt es Linien für verschiedene Aufgaben: <b>Halter</b> (Schau, viel Muskeln), <b>Pleasure</b> (ruhige Gänge), <b>Reining</b> (Manöver), <b>Cow</b> (Arbeit am Rind), <b>Racing</b> (Rennen, viel Vollblut) und <b>Foundation</b> (der alte, kräftige Typ). <b>Allround</b> heißt: von allem etwas. In manchen Linien sind bestimmte Erbkrankheiten häufiger, zum Beispiel HYPP bei Halter. Ob ein Pferd sie trägt, zeigt nur der Gentest.",
    rtypkn: "Beim Knabstrupper führt der Verband zwei eigene Zuchtprogramme: <b>Sport</b> (moderner, länger, mehr Galopp) und <b>Klassisch</b> (kompakter Barocktyp, mehr Beweglichkeit). Pony und Miniatur sind nur Größenklassen.",
    rtypti: "Beim Tinker reicht die Spanne vom schweren <b>Heavy Cob</b> über den <b>Medium Cob</b> bis zum leichteren, edleren <b>Grai</b>. <b>Vanner</b> bedeutet vor allem groß, ab etwa 156 cm.",
    rtypmo: "Ab etwa 1870 wurden beim Morgan langbeinigere Pferde Mode. Einige Züchter erhalten bis heute den <b>alten Typ</b>: stämmiger und etwas kleiner. Das Zuchtziel des Verbands ist für alle gleich.",
    shettyMini: "Shetlandponys bis 86 cm heißen <b>Mini-Shetty</b>, größere <b>Standard-Shetty</b>. Ob ein Shetty klein bleibt, bestimmt vor allem ein einzelnes Gen (HMGA2). Mit dem Größen-Gen-Test im Labor siehst du, was es vererbt." });
}
const laborPasst = (p, T) => !T.nur || T.nur(p);   /* Speed- und Größen-Gen nur dort anbieten, wo sie etwas aussagen */
/* Laborbericht für die beiden neuen Tests */
function rtypLabor(p, t, zeile) {
  if (t === "speed") { const n = mstnVon(p), b = mstnBlut(p); return `<div class="gentab">${zeile("Speed-Gen (MSTN)", MSTN.n[n], b >= .5 ? `${MSTN.art[n]}, beste Distanz etwa ${MSTN.best[n].toLocaleString("de-DE")} m` : "bei dieser Rasse ist für Rennen keine Wirkung belegt")}</div>`; }
  if (t === "groesse") { const n = hmgaVon(p); return `<div class="gentab">${zeile("Größen-Gen (HMGA2)", ["groß / groß", "groß / klein", "klein / klein"][n], hmgaBlut(p) ? ["gibt keine kleine Anlage weiter", "gibt die kleine Anlage an die Hälfte der Fohlen weiter", "gibt die kleine Anlage an jedes Fohlen weiter"][n] : "nur beim Shetlandpony aussagekräftig")}</div>`; }
  return "";
}
/* ---------- Markt, Gestüte, Admin ---------- */
const rtypKurz = p => { try { const A = rtypArt(p); if (!A) return ""; return A.t === "mix" ? (A.g === "wb" ? "doppelt veranlagt" : RTYPEN[A.g].mix) : RTYPEN[A.g].t[A.t].n.replace(/ \(.*/, ""); } catch (e) { return ""; } };
/* hängt den Typ an die Rasse, wenn die Zeile mit dem Rassenamen beginnt */
const rtypInZeile = (p, z) => { const n = rasseById(p.rasse).name, t = typeof z === "string" && z.startsWith(n) ? rtypKurz(p) : ""; return t ? n + ` (${t})` + z.slice(n.length) : z; };
/* Admin: Typ beim Einstellen selbst wählen */
const rtypWahlHTML = w => { const g = RTYP_GRUPPE[w.rasse]; if (!g) return ""; const G = RTYPEN[g], v = (w.rtypW || "").split(":"), an = v[0] === w.rasse ? v[1] : ""; return `<div class="feld"><label>🛠️ ${G.n} <select id="rtypWahl"><option value="">zufällig</option>${Object.entries(G.t).filter(([k]) => !(k === "fo" && w.rasse === "paint")).map(([k, T]) => `<option value="${k}" ${an === k ? "selected" : ""}>${T.n || "heutiger Typ"}</option>`).join("")}</select></label></div>`; };
const rtypAusWahl = w => { const [r, t] = (w.rtypW || "").split(":"), g = RTYP_GRUPPE[w.rasse]; return g && t && r === w.rasse && RTYPEN[g].t[t] ? { rtyp: { [g]: { [t]: 100 } } } : {}; };
const rtypAdminHTML = () => `<p><b>Rassetypen (25.12.2026):</b> Anlage <code>p.rtyp</code> in Prozent, Vererbung Schnitt der Eltern nach Rasseanteil, Name ab ${RTYP_NAME_AB} %. Angebot am Markt: ${Object.entries(RTYPEN).map(([g, G]) => Object.entries(G.angebot).map(([r, A]) => `${rasseById(r).name} ${Array.isArray(A) ? A.join("/") : Object.entries(A).map(([t, v]) => G.t[t].n.replace(/ \(.*/, "") + " " + v).join(", ")}`).join(" · ")).join(" · ")} %. <b>Speed-Gen</b> <code>p.mstn</code> (Zahl der C-Allele): beste Distanz ${MSTN.best.join(" / ")} m, höchstens +2 bis −3 %. <b>Größen-Gen</b> <code>p.hmga</code> beim Shetty: im Schnitt ${HMGA.cm.join(" / ")} cm. <b>Gang-Gen</b> im Trabrennen: A/A ×1, C/A jung ×0,985, ab 5 Jahren ×1,015, C/C ×0,96.</p>`;
