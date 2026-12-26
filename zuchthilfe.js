/* Eigene Rasse, Etappe E3: Züchten mit Hilfe (Plan notizen/plaene/PLAN-EIGENE-RASSE.md, Abschnitte 2b, 3c und E3).
   Diese Datei liegt gleich im 2D-Ordner und in zuchtstall-app/motor/ – immer beide ändern. Braucht eigenrasse.js, traumpferd.js, meinerasse.js.
   Zwei Wege: „selbst“ (nichts wird verraten) und „hilfe“ (ein angestellter Pferdewirtschaftsmeister oder Pferdewirt Pferdezucht hilft). Alles, was hilft, läuft über zhHilft().
   Gespeichert wird nur spiel.zuchtHilfe = { weg, gesagt: { Schlüssel: Tag }, schonAus }. Zahlen selbst gesetzt. */
const ZH = { n: 40, nKurz: 10, oben: 6, wissen: { stallmeister: [[25, 1, 0], [50, 4, 0], [70, 8, 4], [101, 10, 10]], pferdewirt: [[25, 1, 0], [50, 2, 0], [70, 4, 0], [101, 5, 2]] }, trend: 2, anteil: .2, anteilAb: 5, sterne: [.6, .25], kaum: .05, wartenGen: 12 };
const ZH_THEMA = [["groesse", "Größe"], ["bau", "Körperbau"], ["kopf", "Kopfform"], ["farbe", "Fellfarbe"], ["muster", "Muster"], ["abz", "Abzeichen"], ["ch", "Charakter"], ["gang", "Gangart"], ["disz", "Eignung"], ["gesund", "Gesundheit"]];
const ZH_ZEILE = { Farbe: "farbe", Muster: "muster", Abzeichen: "abz", Gangart: "gang", "Größe": "groesse", "Körperbau": "bau", Charakter: "ch", Eignung: "disz" };
const ZH_INFO = {
  weg: ["Zwei Wege", "Du kannst allein züchten oder einen Angestellten fragen. Wechseln geht jederzeit, du verlierst dabei nichts."],
  helfer: ["Wer hilft?", "Helfen können der Pferdewirtschaftsmeister und der Pferdewirt Pferdezucht. Je mehr Wissen über Zucht jemand hat, desto mehr kann er dir sagen."],
  grob: ["Grob oder genau", "Grob heißt: Es stimmt, ist aber ungenau. Genau heißt: Du hörst eine Zahl. Wovon jemand nichts versteht, das sagt er dir."],
  vergleich: ["Vergleichen", "Hier steht, was an diesem Pferd schon zu deinem Ziel passt. „Noch nicht bekannt“ heißt: Das sieht man nicht, oder es braucht erst einen Test."],
  gesund: ["Gesundheit deiner Zucht", "Hier zählen nur Pferde, die getestet sind. Ohne Test weiß niemand, ob ein Pferd taub oder nachtblind ist."],
  sterne: ["Wie streng sind die Regeln?", "Ein Stern heißt: Die meisten Fohlen passen. Drei Sterne heißt: Nur wenige Fohlen passen, das dauert lange."] };

/* ---------- Weg und Helfer ---------- */
const zhDaten = () => (spiel.zuchtHilfe = spiel.zuchtHilfe || { weg: "", gesagt: {} });
const zhWeg = () => (spiel.zuchtHilfe || {}).weg || "";
const zhGesagt = k => ((spiel.zuchtHilfe || {}).gesagt || {})[k];
const zhMerken = k => { const Z = zhDaten(); (Z.gesagt = Z.gesagt || {})[k] = spiel.tag || 1; };
/* Themen, bei denen eine Person helfen kann: { Schlüssel: true = genau, false = grob } */
function zhThemen(m) {
  const w = (m.wissen || {}).zucht || 0, T = ZH.wissen[m.typ]; if (!T) return {}; const [, n, g] = T.find(x => w < x[0]), r = zufall("zh-" + m.id), L = ZH_THEMA.map(x => [r(), x[0]]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  if (m.typ === "stallmeister") { L.splice(L.indexOf("gesund"), 1); L.unshift("gesund"); }   /* der Meister kennt Gesundheit immer als Erstes */
  return Object.fromEntries(L.slice(0, n).map((k, i) => [k, i < g && !(k === "gesund" && m.typ !== "stallmeister")]));
}
/* Wer kann helfen? { m, da, grund } – auch wenn die Person gerade fehlt (dann pausiert die Hilfe) */
function zhHelfer() {
  const L = (spiel.mitarbeiter || []).map(maErgaenzen).filter(m => ZH.wissen[m.typ] && maAktiv(m) && !m.probetag); if (!L.length) return null;
  const wert = m => Object.values(zhThemen(m)).reduce((s, x) => s + (x ? 2 : 1), 0), O = L.sort((a, b) => wert(b) - wert(a)), da = O.find(m => maDa(m) && maDarf(m, "verpaaren"));
  if (da) return { m: da, da: true, grund: "" }; const m = O[0];
  return { m, da: false, grund: !maDa(m) ? `${m.name} ist gerade nicht da${maKrank(m) ? " (krank)" : maUrlaub(m) ? " (Urlaub)" : ""}. Die Hilfe macht so lange Pause.` : `${m.name} darf gerade nicht bei der Verpaarung helfen. Du kannst die Aufgabe unter Mitarbeiter wieder einschalten.` };
}
/* Der Helfer, wenn der Spieler Hilfe möchte und jemand da ist. Sonst null: Dann wird nichts verraten */
function zhHilft() { if (zhWeg() !== "hilfe" || spiel.tutorial || !mraFrei()) return null; const H = zhHelfer(); return H && H.da ? H.m : null; }

/* ---------- Worte statt Prozente ---------- */
const zhOft = (q, genau) => { const n = Math.round(q * 10); return genau ? n >= 10 ? "fast jedes Fohlen" : n < 1 ? "kaum ein Fohlen" : `etwa ${n} von 10 Fohlen` : q >= .6 ? "die meisten Fohlen" : q >= .3 ? "manche Fohlen" : "nur wenige Fohlen"; };
const zhPasst = (q, genau, w1, w2) => { const t = zhOft(q, genau); return `${t} ${/jedes|kaum|etwa 1 /.test(t) ? w1 || "passt" : w2 || "passen"}`; };
const zhKind = p => p.geschlecht === "Stute" ? "Stutfohlen" : "Hengstfohlen";

/* ---------- Ein gedachtes Fohlen: gleiche Vererbung wie geburt(), aber es entsteht nichts im Spiel ---------- */
/* Gene, wie der Spieler sie kennen kann: mit Fellfarben-Test die echten, sonst aus der sichtbaren Farbe gezogen */
function zhGen(p, i) {
  if (testGemacht(p, "farbe")) return genNorm(genVon(p)); const A = anteileVon(p), r = Object.keys(A).filter(k => RASSEN.some(x => x.id === k)).sort((a, b) => A[b] - A[a])[0] || p.rasse, g = genNorm(genAusFarbe(p.farbe, "zh" + i + p.id, r)), [, , dom, rez] = GEN.G;
  g.G = hat(genVon(p), "G") ? [dom, Math.random() < .5 ? dom : rez] : [rez, rez]; return g;   /* einen Schimmel sieht man; ob er die Anlage doppelt trägt, nicht */
}
function zhFohlen(M, V, i) {
  const g = Math.random() < .5 ? "Stute" : "Hengst", gen = genVererben(zhGen(M, i), zhGen(V, i)), a0 = mischAnteile(anteileVon(M), anteileVon(V)); if (g === "Hengst") gen.Br1 = [gen.Br1[0], "n"]; kitFix(gen);
  const cm = Math.max(70, Math.round(erben(M, V, smVon, { min: 70, max: 195, mut: 11 }).wert || 150)), F = fohlenRasse(a0, cm), d = datum(), f = { id: "zh" + i, name: "Fohlen", rasse: F.rasse, geschlecht: g, zielStockmass: cm, stockmass: cm, geb: { s: d.s, j: d.j }, gebTag: spiel.tag, gen, nd1V: 1, swV: 1, swV2: 1, anteile: F.a, maehne: "steh", ex: {} };
  Object.entries(EX_GRENZEN).forEach(([k, [min, max, schritt]]) => { f.ex[k] = erben(M, V, x => ANL_SEED[k] ? anl(x, k) : exVon(x)[k], { min, max, schritt, mut: (max - min) * .15 }).wert; }); f.farbe = farbeAus(gen, f.ex); f.genFuer = f.farbe;
  rtypErben(f, M, V); mstnErben(f, M, V); bauErben(M, V, f); f.besond = { hahn: false }; const w = erzeugeWerte(f); w.gang = {};
  [...new Set([...Object.keys(M.werte.gang || {}), ...Object.keys(V.werte.gang || {}), "schritt", "trab", "galopp"])].forEach(k => { const e = erben(M, V, x => x.werte && x.werte.gang ? x.werte.gang[k] : undefined, { halb: true, min: 4, max: 10, mut: 1.5 }); if (e.wert != null) w.gang[k] = e.wert; });
  gangNachGen(w.gang, gen, undefined, RASSEGANG[f.rasse] && reinAnteil(F.a, f.rasse) < 75 ? "" : f.rasse);
  Object.keys(w.charakter).forEach(k => { const e = erben(M, V, x => x.werte && x.werte.charakter ? x.werte.charakter[k] : undefined, { min: 3, max: 97, mut: 20 }); if (e.wert != null) w.charakter[k] = e.wert; });
  Object.keys(w.anlage).forEach(k => { const e = erben(M, V, x => x.werte && x.werte.anlage ? x.werte.anlage[k] : undefined, { min: 5, max: 100, mut: 12 }); if (e.wert != null) w.anlage[k] = e.wert; });
  f.werte = w; f.kopf = kopfErben(M, V); return f;
}
const zhC = new Map();
/* n gedachte Fohlen: [{ x: Messwerte, taub, nacht }]. Fester Zufall, damit dieselbe Paarung immer dieselbe Antwort gibt */
function zhWurf(M, V, n) {
  const key = [M.id, V.id, V.nr, testGemacht(M, "farbe"), testGemacht(V, "farbe"), spiel.tag, n].join("|"); if (zhC.has(key)) return zhC.get(key); if (zhC.size > 400) zhC.clear();
  [M, V].forEach(p => { ahnenFuellen(p); werteErgaenzen(p); bauErgaenzen(p); }); const L = gSeed("zhw-" + M.id + "-" + (V.nr || V.id), () => Array.from({ length: n }, (_, i) => { const f = zhFohlen(M, V, i); return { x: mraWerte(f), taub: istTaub(f), nacht: anzahl(f.gen, "Lp") === 2 }; })); zhC.set(key, L); return L;
}

/* ---------- Gesundheit einer Verpaarung ---------- */
const zhGefahr = (a, b) => GEFAHR_GENE.find(G => !(G.harmlos && !G.krank) && (gefahrTest(a, G) || gefahrTest(b, G)) && [a, b].every(q => gefahrTest(q, G) || G.sichtbar(q))) || null;
const zhAuffaellig = p => /^(sw|ov|tv)_/.test(p.farbe) || /leopard|fewspot|blanket|snowcap/.test(FARBEN[p.farbe] ? FARBEN[p.farbe].pattern || "" : "");
/* Krankheiten, die in mindestens zwei Gründerrassen vorkommen */
const zhKrankGemeinsam = G => Object.keys(ERBKRANK).filter(k => G.filter(r => (ERBKRANK[k].rassen[r] || 0) > 0).length >= 2);
function zhPaarGesund(M, V, T) {   /* Sätze des Helfers; was nicht bekannt sein kann, sagt er auch nicht */
  const o = [], eg = erbGefahr(M, V), g = zhGefahr(M, V); if (T.gesund === undefined) return o;
  if (eg) o.push([1, ERBKRANK[eg.k].dominant ? `Diese Krankheit (${ERBKRANK[eg.k].kurz}) vererbt sich schon von einem Elternteil. Nimm lieber zwei Eltern ohne sie.` : `Beide tragen dieselbe Erbkrankheit (${ERBKRANK[eg.k].kurz}). Nimm lieber einen Partner, der sie nicht trägt.`]);
  if (g && g.krank) { const W = zhWurf(M, V, ZH.n), q = W.filter(x => x[g.krank]).length / W.length, wort = g.krank === "taub" ? "taub" : "nachtblind"; if (q > .04) o.push([1, `${T.gesund ? tpGross(zhPasst(q, true, "wird", "werden")) : "Manche Fohlen werden"} ${wort}. Besser ist ein Partner ohne ${g.krank === "taub" ? "Splashed White" : "das Leopard-Gen"}.`]); }
  else if (g) o.push([1, "Aus diesen Eltern können Fohlen entstehen, die nicht leben können. Nimm lieber einen anderen Partner."]);
  if (!g && zhAuffaellig(M) && zhAuffaellig(V) && !(testGemacht(M, "farbe") && testGemacht(V, "farbe"))) o.push([1, T.gesund ? "Beide haben ein auffälliges Muster. Lass sie erst testen, manche solche Fohlen werden krank." : "Bei viel Weiß oder vielen Punkten wäre ich vorsichtig. Lass sie erst testen."]);
  return o;
}

/* ---------- Vorschau vor dem Decken ---------- */
const zhZucht = () => { const V = mraAktiv(), E = V || mraEntwurf(); return E.gruender.length >= EZR.gruender[0] ? { V, E, G: E.gruender, id: V ? V.id : null } : null; };
const zhLage = (p, Z, pool, merk) => ezrLage(p, Z.G, pool || ezrPool(), merk || new Map(), Z.id);
/* Generation und Anteile des Fohlens. null = gehört nicht zum Zuchtversuch */
function zhKindLage(l, h) { if (!l || !h) return null; const a = {}; [l, h].forEach(E => Object.entries(E.a).forEach(([r, w]) => { a[r] = (a[r] || 0) + w / 2; })); if (Object.keys(a).length < 2) return { gen: 0, a }; let gen = 1 + Math.max(l.gen, h.gen); if (!l.gen || !h.gen) gen = Math.min(gen, EZR.rueckGen); return { gen, a }; }
const zhPz = x => String(Math.round(x * 10) / 10).replace(".", ",") + " %";
/* Wie oft passt das Fohlen? Nur bei den Themen, die der Helfer kennt */
function zhPassung(W, R, T) {
  const Z = {}; let gut = 0; W.forEach(w => { const z = mraPruefen(w.x, R).zeilen, k = z.filter(y => T[ZH_ZEILE[y.n]] !== undefined); k.forEach(y => { Z[y.n] = Z[y.n] || 0; if (y.ok) Z[y.n]++; }); if (k.every(y => y.ok)) gut++; });
  if (R.kopf.length && T.kopf !== undefined) Z.Kopfform = W.filter(w => R.kopf.includes(w.x.kopf)).length;
  return { q: gut / W.length, Z: Object.entries(Z).map(([n, c]) => ({ n, q: c / W.length, genau: !!T[ZH_ZEILE[n] || "kopf"] })) };
}
const zhBereiche = R => [["farbe", Object.keys(R.farbe).length], ["muster", Object.keys(R.muster).length], ["abz", R.abz !== "alle"], ["gang", Object.keys(R.gang).length], ["groesse", R.cm], ["bau", Object.keys(R.bau).length], ["ch", Object.keys(R.ch).length], ["disz", R.disz.l.length], ["kopf", R.kopf.length]].filter(x => x[1]).map(x => x[0]);
const zhThemaN = k => ZH_THEMA.find(x => x[0] === k)[1];
/* Zeilen der Vorschau: [Art, Text], Art 1 = Warnung, 0 = Auskunft */
function zhVorschau(M, V) {
  const m = zhHilft(), Z = m && zhZucht(); if (!Z) return null; const T = zhThemen(m), pool = ezrPool(), merk = new Map(), l = zhLage(M, Z, pool, merk), h = zhLage(V, Z, pool, merk), o = []; if (!l && !h) return null;
  if (!l || !h) { const f = [...new Set([l ? V : M].flatMap(p => Object.keys(anteileVon(p))))].filter(r => !Z.G.includes(r)); o.push([1, `${f.length ? mraUnd(f.map(r => (rasseById(r) || {}).name || r)) : "Dieser Partner"} gehört nicht zu deinen Gründerrassen. Das Fohlen zählt dann nicht für deine Rasse.`]); return { m, o, gen: null }; }
  const K = zhKindLage(l, h); if (!K.gen) o.push([1, "Beide haben dieselbe Rasse. Das Fohlen ist ein Gründertier und keine neue Generation."]); else o.push([0, `Das Fohlen ist die ${K.gen}. Generation.`]);
  o.push([0, "Anteile: " + Z.G.map(r => `${mraRN(r)} ${zhPz(K.a[r] || 0)}`).join(", ") + "."]);
  if (K.gen) { const wenig = Z.G.filter(r => (K.a[r] || 0) < EZR.min), faellt = wenig.filter(r => Math.max(l.a[r] || 0, h.a[r] || 0) >= EZR.min), fehlt = wenig.filter(r => !faellt.includes(r)); if (faellt.length) o.push([1, `${mraUnd(faellt.map(mraRN))} fällt unter 12,5 %. Dann zählt das Fohlen nicht mehr für deine Rasse.`]); if (fehlt.length) o.push([0, `${mraUnd(fehlt.map(mraRN))} fehlt noch. Das kann in der nächsten Generation dazukommen.`]); }
  const c = coiPaar(M, V); if (c > A18.coiRot) o.push([1, "Die beiden sind eng verwandt. Nimm lieber einen anderen Partner."]); else if (inzucht(M, V).length) o.push([0, "Die beiden sind entfernt verwandt."]); else o.push([0, "Die beiden sind nicht verwandt."]);
  { const x = rpPaarSatz(M, V, K); if (x) o.push(x); }   /* E3b: der Rassenplan */
  const R = Z.E.regeln; if (R && K.gen) { const B = zhBereiche(R), kann = B.filter(k => T[k] !== undefined), nicht = B.filter(k => T[k] === undefined); if (kann.length) { const P = zhPassung(zhWurf(M, V, ZH.n), R, T), gen = kann.every(k => T[k]) && !kann.includes("disz"); o.push([P.q < .3 ? 1 : 0, `${tpGross(zhPasst(P.q, gen))} zu deinen Regeln${nicht.length ? " bei " + mraUnd(kann.map(zhThemaN)) : ""}.`]);
      const s = P.Z.filter(x => x.q < .6).sort((a, b) => a.q - b.q)[0]; if (s) o.push([0, `Am schwierigsten ist: ${s.n}. Hier gilt: ${tpGross(zhPasst(s.q, s.genau && s.n !== "Eignung"))}.`]); if ((kann.includes("farbe") || kann.includes("muster")) && !(testGemacht(M, "farbe") && testGemacht(V, "farbe"))) o.push([0, "Bei Farbe und Muster weiß ich es erst nach einem Gentest genauer."]); }
    if (nicht.length) o.push([0, `Mit ${mraUnd(nicht.map(zhThemaN))} kenne ich mich nicht aus.`]); }
  return { m, o: [...o, ...zhPaarGesund(M, V, T)], gen: K.gen };
}
const zhBox = "background:#eef5ea;border:2px solid #b9d3a8;border-radius:12px;padding:10px 12px;margin:8px 0;color:#33421f;font-size:14.5px;line-height:1.4;text-align:left";
function zhPaarHTML(M, V) { try { const X = zhVorschau(M, V); if (!X) return ""; return `<div class="zh-vorschau" style="${zhBox}"><b>💬 ${esc(X.m.name)} meint:</b>${X.o.map(([w, t]) => `<div style="margin-top:4px">${w ? "⚠️ " : "• "}${esc(t)}</div>`).join("")}<div style="margin-top:6px;opacity:.8">Du entscheidest.</div></div>`; } catch (e) { console.error("Zuchthilfe, Vorschau:", e); return ""; } }

/* ---------- Partner-Vorschläge ---------- */
function zhKandidaten(M, G) {
  const L = []; spiel.boxen.forEach((b, i) => { const q = b.pferd; if (q && !b.tot && q.geschlecht === "Hengst" && !zuchtSperre(q, b) && !groessenSperre(M, q)) L.push({ q, art: "eigen", k: i, wo: `aus deinem Stall, Box ${bnr(i)}`, attr: `data-partner="${i}"` }); });
  if (datum().s <= 1) { deckhengste(M).forEach((q, k) => { if (!groessenSperre(M, q) && deckPlaetze(q).status !== "aus") L.push({ q, art: "station", k, wo: q.mrz ? `bei ${q.mrz}` : "Deckstation", taxe: nachdeckFrei(M, q) ? 0 : decktaxeS(M, q), attr: `data-deck="${k}"` }); }); try { pvGestuetePool(M, true, G).forEach(x => { if (deckPlaetze(x.q).status !== "aus") L.push({ q: x.q, art: "gestuet", k: x.gid, wo: x.wo, taxe: x.taxe, attr: x.attr }); }); } catch (e) { console.error("Zuchthilfe, Gestüte:", e); } }
  return L;
}
/* Beste Partner: { eigen, fremd }, je { q, K, s, … } oder null. ohneWurf = nur Generation, Anteile, Verwandtschaft (schnell) */
function zhPartner(M, Z, T, ohneWurf) {
  const pool = ezrPool(), merk = new Map(), l = zhLage(M, Z, pool, merk); if (!l) return { eigen: null, fremd: null };
  const L = zhKandidaten(M, Z.G).map(x => { const h = zhLage(x.q, Z, pool, merk), K = zhKindLage(l, h); if (!K || !K.gen) return null; if (coiPaar(M, x.q) > A18.coiRot) return null; const eg = T.gesund !== undefined && erbGefahr(M, x.q), krank = eg ? ERBKRANK[eg.k].kurz : T.gesund !== undefined && zhGefahr(M, x.q) ? "ein gefährliches Muster" : "";   /* nie verstecken, nur ans Ende: Der Helfer verbietet nichts */
    return { ...x, K, krank, s: (krank ? -100 : 0) + K.gen * 8 + Z.G.filter(r => (K.a[r] || 0) >= EZR.min).length * 20 - Math.min(10, (x.taxe || 0) / 500) + ((rpPaar(M, x.q, K) || {}).s || 0) }; }).filter(Boolean).sort((a, b) => b.s - a.s);
  const best = E => { let X = L.filter(x => (x.art === "eigen") === E); if (!X.length) return null; const R = Z.E.regeln; if (!ohneWurf && R) { X = X.slice(0, ZH.oben); X.forEach(x => { x.q2 = zhPassung(zhWurf(M, x.q, ZH.nKurz), R, T).q; x.s += x.q2 * 30; }); X.sort((a, b) => b.s - a.s); X.slice(0, 2).forEach(x => { x.s -= x.q2 * 30; x.q2 = zhPassung(zhWurf(M, x.q, ZH.n), R, T).q; x.s += x.q2 * 30; }); X = X.slice(0, 2).sort((a, b) => b.s - a.s); } return X[0]; };   /* die besten zwei genau nachrechnen: gleiche Zahl wie in der Vorschau */
  return { eigen: best(true), fremd: best(false) };
}
/* Kasten im Verpaaren-Fenster. wie = "app" (data-hg/data-pvk) oder "2d" (data-partner/data-deck/data-pvg) */
function zhPartnerHTML(M, wie) {
  try {
    const m = zhHilft(), Z = m && zhZucht(); if (!Z || M.geschlecht !== "Stute" || !zhLage(M, Z)) return ""; const T = zhThemen(m), P = zhPartner(M, Z, T), attr = x => wie === "2d" ? x.attr : x.art === "gestuet" ? `data-pvk="gestuet|${x.k}"` : `data-hg="${x.art}|${x.k}"`;
    const karte = (t, x, leer) => `<div style="margin-top:8px"><b>${t}</b>${x ? `<button ${attr(x)} style="display:flex;gap:10px;align-items:center;width:100%;margin-top:4px;padding:8px 10px;border:2px solid #b9d3a8;border-radius:12px;background:#fff;color:inherit;text-align:left;font:inherit;cursor:pointer"><span class="kb" style="width:54px;flex:none">${(() => { try { return kopfBild(x.q); } catch (e) { return ""; } })()}</span><span><b>${esc(x.q.name)}</b>, ${esc(rasseById(x.q.rasse).name)}<br><small>${esc(x.wo)}${x.taxe ? ` · ${fmt(x.taxe)}` : ""}</small><br><small>Fohlen: ${x.K.gen}. Generation${x.q2 != null ? `, ${zhPasst(x.q2)}` : ""}</small>${x.krank ? `<br><small>⚠️ Fohlen können krank werden (${esc(x.krank)})</small>` : ""}</span></button>` : `<br><small>${leer}</small>`}</div>`;
    return `<div class="zh-partner" style="${zhBox}"><b>💬 ${esc(m.name)} schlägt vor:</b>${karte("Bester Partner aus deinem Stall", P.eigen, "Bei dir steht gerade kein passender Hengst.")}${karte("Fremder Hengst, der passt", P.fremd, datum().s > 1 ? "Fremde Hengste decken erst wieder im Frühling." : "Gerade ist keiner zu haben.")}<div style="margin-top:6px;opacity:.8">Du entscheidest und kannst auch jeden anderen nehmen.</div></div>`;
  } catch (e) { console.error("Zuchthilfe, Partner:", e); return ""; }
}

/* ---------- „Das machst du als Nächstes“ ---------- */
const zhIn = (p, jz) => { const n = Math.max(1, jz - alterJZ(p)); return n === 1 ? "in der nächsten Jahreszeit" : `in ${n} Jahreszeiten`; };
/* Genau ein Schritt: { t, text, so: [Sätze], knopf, ziel }. ziel: intern (gruender, anmelden, regeln, zucht), url:… oder markt:<Rasse> */
function zhNaechster() {
  const m = zhHilft(); if (!m) return null; const V = mraAktiv(), E = V || mraEntwurf(), T = zhThemen(m), o = (t, text, knopf, ziel, ...so) => ({ t, text, knopf, ziel, so }), jahre = p => Math.floor(alterJahre(p));
  if (E.gruender.length < 2 && tpListe().length) return o("Wähle deine Gründerrassen", "Aus ihnen entsteht deine neue Rasse. Ich habe Vorschläge für dein Traumpferd.", "Vorschläge ansehen", "url:fenster/rassenplan.html", "Schau dir die Vorschläge an.", "Du kannst auch selbst Rassen nennen.");
  if (E.gruender.length < 2) return o("Wähle deine Gründerrassen", "Such dir zwei bis vier Rassen aus. Aus ihnen entsteht deine neue Rasse.", "Gründerrassen wählen", "gruender", "Nimm Rassen, die dir gefallen.", "Mit zwei Rassen ist es am leichtesten.");
  if (!V) { const fehlt = MRA.gebuehr - geldFrei(); if (fehlt > 0) return o("Spare für die Anmeldung", `Die Anmeldung kostet ${MRA.gebuehr} €. Dir fehlen noch ${Math.ceil(fehlt)} €.`, "Pferd verkaufen", "url:fenster/markt.html?b=verkaufen", "Du kannst ein Pferd verkaufen, das du nicht brauchst.", "Oder warte, bis wieder Geld da ist."); return o("Melde deinen Zuchtversuch an", `Du brauchst nur noch einen Namen und ${MRA.gebuehr} €. Ab dann führt der Zuchtverband dein Zuchtbuch.`, "Zur Anmeldung", "anmelden", "Denk dir einen eigenen Namen aus.", "Tippe dann auf „Anmelden“."); }
  const Z = zhZucht(), S = mraStand(V, V), off = k => !S.S.find(s => s.k === k).fertig, B = V.buch || [], pool = ezrPool(), merk = new Map(), jung = [], bereit = [], tragend = [];
  if (off("ziel") && !off("g1")) return o("Lege deine Rasseregeln fest", "Du hast schon die ersten Fohlen. Jetzt sag, wie ein Pferd deiner Rasse sein soll.", "Rasseregeln festlegen", "regeln", "Wähle nur, was dir wichtig ist. Alles andere bleibt erlaubt.", "Nach dem ersten Fohlen der 2. Generation stehen die Regeln fest.");
  const ziel0 = off("g1") ? 1 : off("g2") ? 2 : off("g3") ? 3 : 0, ziel = rpGen(ziel0), soll = ziel || 2, istGen = g => soll === 3 ? g >= 3 : ziel ? g === ziel || g > ziel : g >= 2, gen = b => B.filter(x => ziel === 3 ? x.gen >= 3 : x.gen === ziel).length;
  spiel.boxen.forEach((b, i) => { const p = b.pferd; if (!p || b.tot || fremd(p)) return; const l = zhLage(p, Z, pool, merk); if (!l) return; if (alterJZ(p) < ZUCHTALTER) { if (l.gen) jung.push({ p, l }); return; }
    if (p.geschlecht === "Stute" && (p.traechtig || p.gedeckt)) { const v = (p.traechtig || p.gedeckt).vater, K = v && zhKindLage(l, zhLage(v, Z, pool, merk)); if (K && istGen(K.gen)) tragend.push({ p, i, K, sicher: !!p.traechtig }); return; } if (p.geschlecht === "Stute" && !zuchtSperre(p, b)) bereit.push({ p, i, l }); });
  spiel.boxen.forEach(b => { if (b.fohlen && !b.fohlen.einsteller) { const l = zhLage(b.fohlen, Z, pool, merk); if (l && l.gen) jung.push({ p: b.fohlen, l }); } }); (spiel.extern || []).forEach(e => { if (e.pferd && !e.pferd.einsteller && alterJZ(e.pferd) < ZUCHTALTER) { const l = zhLage(e.pferd, Z, pool, merk); if (l && l.gen) jung.push({ p: e.pferd, l }); } });
  const offen = ["g1", "g2", "g3", "zwoelf", "hengste", "passen"].some(off), winter = datum().s > 1, noch = ziel ? Math.max(ziel === ziel0 ? 0 : 1, MRA.jeGen - gen()) : 1, fehltR = V.gruender.filter(r => !S.T.some(x => x.r === r));
  const kaufen = (r, warum, stute, mehr) => o(`Such ${stute ? "eine Stute" : "ein Gründertier"}: ${mraRN(r)}`, warum, `${mraRN(r)} suchen`, "markt:" + r, ...(mehr ? [mehr, "Lass das neue Pferd vor dem Kauf untersuchen und testen."] : []), "Es muss reinrassig sein.", "Es darf nicht mit deinen anderen Gründertieren verwandt sein.", ...(geldFrei() < 1500 ? ["Gerade hast du wenig Geld. Auch ein fremder Deckhengst zählt als Gründertier, sobald er ein Fohlen hat."] : []));
  if (offen || ziel) {
    /* 1. Eine Stute, die jetzt gedeckt werden kann und die gesuchte Generation bringt */
    if (tragend.length < noch) { const L = bereit.map(x => { const P = zhPartner(x.p, Z, T, true), b = [P.eigen, P.fremd].filter(Boolean).sort((a, c) => c.s - a.s)[0]; return b ? { ...x, b } : null; }).filter(x => x && istGen(x.b.K.gen)).sort((a, c) => !!a.b.krank - !!c.b.krank || c.b.s - a.b.s), x = L[0];
      if (x && x.b.krank) { const r = V.gruender.slice().sort((a, c) => (x.l.a[c] || 0) - (x.l.a[a] || 0))[0]; return kaufen(r, `Bei ${x.p.name} können alle Fohlen krank werden (${x.b.krank}). Such lieber eine gesunde Stute dazu.`, true, `Du kannst ${x.p.name} trotzdem decken lassen. Du entscheidest.`); }
      if (x) {
        const rp = rpPaar(x.p, x.b.q, x.b.K), F = rp && rp.q < .02 ? rpFehlt() : null; if (F) return kaufen(F.r, `Mit deinen Pferden klappt unser Plan noch nicht. ${F.text.length ? `Das neue Pferd braucht: ${F.text.join(", ")}.` : "Dir fehlt noch ein Pferd dieser Rasse."}`, false, "Ob es passt, zeigt ein Gentest.");   /* E3b */
        const kr = T.gesund !== undefined ? zhKrankGemeinsam(V.gruender) : []; if (kr.length && !testGemacht(x.p, "krank") && !testLaeuft(x.p, "krank") && Object.keys(anteileVon(x.p)).some(r => kr.some(k => ERBKRANK[k].rassen[r])) && !zhGesagt("test" + x.p.id)) return o(`Lass ${x.p.name} erst testen`, `In deinen Gründerrassen kommt dieselbe Krankheit vor (${ERBKRANK[kr[0]].kurz}). Der Test zeigt, ob ${x.p.name} sie trägt.`, "Zum Labor", `url:fenster/steckbrief.html?i=${x.i}&r=labor`, "Bestelle den Test „Erbkrankheiten“.", "Das Ergebnis kommt mit der Post.", "Möchtest du nicht testen? Dann kannst du trotzdem decken lassen.");
        if (testLaeuft(x.p, "krank") && kr.length) return o(`Warte auf das Ergebnis von ${x.p.name}`, "Der Test läuft schon. Danach suchen wir den passenden Hengst.", "Zum Kalender", "url:fenster/kalender.html", "Das Ergebnis kommt mit der Post.");
        const frei = spiel.boxen.filter(boxFrei).length - spiel.boxen.filter(b => b.fohlen).length - spiel.boxen.filter(b => b.pferd && b.pferd.traechtig).length; if (frei <= 0) return o("Schaff eine freie Box", "Das Fohlen braucht bald eine eigene Box. Zurzeit ist keine frei.", "Box bauen", "url:fenster/bauen.html", "Bau eine neue Box oder gib ein Pferd ab.", "Danach suchen wir einen Hengst.");
        return o(`Lass ${x.p.name} decken`, `${x.p.name} ist ${jahre(x.p)} Jahre alt und darf Mutter werden. Ihr Fohlen ist dann die ${x.b.K.gen}. Generation.`, `Hengst für ${x.p.name} suchen`, `url:fenster/steckbrief.html?i=${x.i}&v=1`, "Oben im Fenster stehen zwei Hengste, die passen.", "Tippe einen an und wähle, wie gedeckt werden soll."); }
    }
    /* 2. Es fehlt ein Gründertier: das geht auch, während andere tragend oder zu jung sind */
    if (fehltR.length) return kaufen(fehltR[0], `Hier hast du noch kein Pferd: ${mraUnd(fehltR.map(mraRN))}. Jede Gründerrasse muss dabei sein.`);
    if (!tragend.length && !bereit.length && !jung.some(x => x.p.geschlecht === "Stute")) return kaufen(V.gruender[0], "Dir fehlt eine Stute, die ein Fohlen bekommen kann. Sie muss mindestens 3 Jahre alt sein.", true);
    if (off("tiere")) return kaufen(V.gruender.slice().sort((a, b) => S.U.filter(x => x.r === a).length - S.U.filter(x => x.r === b).length)[0], `Du hast ${S.U.length} von ${MRA.tiere} Gründertieren, die nicht verwandt sind.`);
    /* 3. Warten: auf die Geburt, aufs Alter oder auf den Frühling */
    if (tragend.length) { const p = tragend[0]; return o(`Warte auf das Fohlen von ${p.p.name}`, p.sicher ? `${p.p.name} ist tragend. Das Fohlen kommt zu Beginn von ${jzName(p.p.traechtig.geburt)}.` : `${p.p.name} ist gedeckt. Ob es geklappt hat, zeigt der Tierarzt mit dem Ultraschall.`, "Zum Kalender", "url:fenster/kalender.html", "Bis dahin musst du nichts tun."); }
    const J = jung.filter(x => soll === 3 ? x.l.gen >= 2 : x.l.gen >= Math.max(1, soll - 1)).sort((a, b) => alterJZ(b.p) - alterJZ(a.p))[0]; if (J) return o(`Warte, bis ${J.p.name} 3 Jahre alt ist`, `${J.p.name} ist die ${J.l.gen}. Generation und noch zu jung. Mit 3 Jahren ist es so weit, das ist ${zhIn(J.p, ZUCHTALTER)}.`, "Zum Kalender", "url:fenster/kalender.html", "Pferde dürfen erst mit 3 Jahren Eltern werden.", "Bis dahin kannst du dein Fohlen pflegen und üben lassen.");
    if (winter && bereit.length) return o("Warte bis zum Frühling", "Fremde Hengste decken nur im Frühling und Sommer. Bei dir steht gerade kein passender Hengst.", "Zum Kalender", "url:fenster/kalender.html", "Im Frühling suchen wir dann einen Hengst.");
    if (soll >= 3 && !S.P.some(x => x.gen && x.p.geschlecht === "Hengst")) { const b = bereit[0]; if (b) return o("Du brauchst einen eigenen Hengst", "Für die 3. Generation müssen beide Eltern aus deinem Zuchtversuch sein. Behalte darum das nächste Hengstfohlen.", `Hengst für ${b.p.name} suchen`, `url:fenster/steckbrief.html?i=${b.i}&v=1`, `Lass ${b.p.name} noch einmal decken.`, "Wird es ein Hengstfohlen, dann verkauf es nicht."); }
    const s = S.P.find(x => x.p.geschlecht === "Stute" && !x.zuechter); return s && !bereit.length ? o(`Schau nach ${s.p.name}`, "Gerade kann keine deiner Stuten gedeckt werden. Bei ihr steht, warum.", "Ansehen", spiel.boxen.some(b => b.pferd === s.p) ? `url:fenster/steckbrief.html?i=${spiel.boxen.findIndex(b => b.pferd === s.p)}&r=zucht` : "url:fenster/kalender.html", "Oft hilft schon Warten bis zur nächsten Rosse.") : kaufen(V.gruender[0], "Mit deinen Pferden gibt es gerade keine gute Verpaarung. Ein neues Gründertier hilft weiter.");
  }
  if (fehltR.length || off("tiere")) return kaufen(fehltR[0] || V.gruender[0], `Du hast ${S.U.length} von ${MRA.tiere} Gründertieren, die nicht verwandt sind.`);
  if (off("ziel")) return o("Lege deine Rasseregeln fest", "Ohne Regeln kann der Zuchtverband deine Rasse nicht anerkennen.", "Rasseregeln festlegen", "regeln", "Wähle nur, was dir wichtig ist.");
  return o("Pass gut auf deine Pferde auf", "Alles, was du jetzt tun kannst, ist geschafft. Halte deine Pferde gesund und behalte sie.", "Zuchtbuch ansehen", "zucht", "Es müssen immer mindestens zwölf Pferde zählen.");
}
const ZH_SO = { gruender: "Tippe auf „Gründerrassen wählen“ und such dir zwei bis vier Rassen aus.", ziel: "Wähle nur, was dir wichtig ist. Je weniger Regeln, desto leichter.", name: "Denk dir einen eigenen Namen aus, den es noch nicht gibt.", tiere: "Kauf reinrassige Pferde, die nicht miteinander verwandt sind. Auch ein fremder Deckhengst zählt, sobald er ein Fohlen hat.", jede: "Schau, welche Gründerrasse noch fehlt, und such dort ein Pferd.", g1: "Lass eine Stute der einen Rasse von einem Hengst der anderen Rasse decken.", g2: "Warte, bis deine Fohlen 3 Jahre alt sind. Dann lass eins davon decken.", g3: "Beide Eltern müssen aus deiner Zucht sein. Behalte darum gute Stuten und Hengste der 2. Generation.", zwoelf: "Behalte passende Fohlen und verkaufe sie nicht. Fünf müssen selbst gezüchtet sein.", hengste: "Behalte Hengstfohlen mit verschiedenen Vätern und Müttern. Verwandte zählen nur einmal.", passen: "Lass nur Pferde decken, die schon gut zu den Regeln passen.", brand: "Das kommt später dran.", antrag: "Das kommt ganz zum Schluss." };
/* Wohin führt „<Rasse> suchen“? Immer an eine Stelle, an der es weitergeht */
function zhMarktZiel(r) {
  const n = mraRN(r), M = spiel.markt || {}; for (const b of ["haendler", "privat", "auktion", "stuten"]) { try { if ((mktBereich(b).pferde || []).some(h => h.rasse === n)) return { url: `fenster/markt.html?b=${b}&rasse=${encodeURIComponent(n)}`, b, text: "" }; } catch (e) { /* Rubrik gerade geschlossen */ } }
  return { url: "fenster/markt.html", b: null, text: `Gerade wird kein Pferd der Rasse ${n} angeboten. Das Angebot wechselt jede Jahreszeit.` };
}

/* ---------- Nach der Geburt und jeden Morgen ---------- */
const ZH_TIPP = { Farbe: "Nimm nächstes Mal einen Partner mit einer erlaubten Farbe. Ein Gentest zeigt versteckte Farben.", Muster: "Nimm nächstes Mal einen Partner mit dem richtigen Muster.", Abzeichen: "Nimm nächstes Mal einen Partner mit weniger Weiß.", Gangart: "Nimm nächstes Mal einen Partner, der diese Gangart hat.", "Größe": "Nimm nächstes Mal einen Partner, der die Größe ausgleicht.", "Körperbau": "Nimm nächstes Mal einen Partner, der hier genau das Gegenteil mitbringt.", Charakter: "Nimm nächstes Mal einen Partner mit dem passenden Charakter.", Eignung: "Nimm nächstes Mal einen Partner, der diese Aufgabe gut kann." };
function zhFohlenSatz(p, l, V, m) {
  const T = zhThemen(m), X = mraWerte(p), R = V.regeln, z = R ? mraPruefen(X, R) : null, w = ezrZuWenig(V, l.a), schlecht = z ? z.zeilen.filter(x => !x.ok && T[ZH_ZEILE[x.n]] !== undefined) : [], unklar = z ? z.zeilen.filter(x => !x.ok && T[ZH_ZEILE[x.n]] === undefined).length : 0, S = [], F = w.length ? null : rpFohlen(p, l);   /* F = Satz zum Rassenplan (E3b) */
  if (w.length) S.push(l.gen === 1 && V.gruender.length > 2 ? `${esc(p.name)} ist die 1. Generation. ${mraUnd(w.map(mraRN))} fehlt noch, das kommt mit dem nächsten Partner.` : `${esc(p.name)} hat zu wenig ${mraUnd(w.map(mraRN))} und zählt darum nicht für deine Rasse.`);
  else if (F && (!z || z.passt)) S.push(F.satz);
  else if (!z || z.passt) S.push(`${esc(p.name)} passt. Behalte ${pron(p).ihn} für die ${l.gen + 1}. Generation.`);
  else if (schlecht.length) S.push(`Leider passt ${esc(p.name)} nicht ganz: ${schlecht.map(x => x.n).join(", ")}. ${ZH_TIPP[schlecht[0].n]}`, `Als ${p.geschlecht === "Stute" ? "Mutter" : "Vater"} kann ${pron(p).er} trotzdem noch helfen.`);
  else if (unklar) S.push("Etwas passt noch nicht. Damit kenne ich mich aber nicht aus, schau bitte im Zuchtbuch nach.");
  if (F && z && !z.passt) S.push(F.satz);
  if (z && !z.passt && w.length === 0 && l.gen < 2 && schlecht.length) S.push("In der 1. Generation ist das normal.");
  if (R && T.farbe !== undefined && !testGemacht(p, "farbe") && (R.farbe.fuchs === -1 && ["braun", "rappe", "buckskin", "falbe"].includes(X.fa) || R.muster.schimmel === -1 && p.grauHinweis)) S.push("Ob eine unerwünschte Farbe versteckt ist, sieht man nicht. Das zeigt nur ein Gentest.");
  if (T.gesund !== undefined && /^sw_/.test(p.farbe) && !testGemacht(p, "hoer")) S.push("Bei so viel Weiß kann ein Fohlen taub sein. Lass die Ohren testen.");
  return S.join(" ");
}
/* Was in der Zucht schon bekannt ist: nur getestete Pferde zählen */
function zhGesund(V) {
  const L = V ? mraPferde(V).filter(x => !x.zuechter).map(x => x.p) : [], H = L.filter(p => testGemacht(p, "hoer")), N = L.filter(p => testGemacht(p, "farbe") || testGemacht(p, "krank")), K = L.filter(p => testGemacht(p, "krank")), Z = [];
  Z.push({ k: "taub", n: "taub", test: "Hörtest", x: H.filter(istTaub).map(p => p.name), von: H.length }); Z.push({ k: "nacht", n: "nachtblind", test: "Gentest", x: N.filter(nachtblind).map(p => p.name), von: N.length });
  Object.keys(ERBKRANK).forEach(k => { if (k === "csnb") return; const x = K.filter(p => erbKrank(p, k)); if (x.length) Z.push({ k, n: `krank: ${ERBKRANK[k].kurz}`, test: "Gentest", x: x.map(p => p.name), von: K.length, text: ERBKRANK[k].text }); }); Z.push({ k: "erb", n: "krank durch eine Erbkrankheit", test: "Gentest", x: K.filter(p => Object.keys(ERBKRANK).some(k => k !== "csnb" && erbKrank(p, k))).map(p => p.name), von: K.length, summe: true });
  return { alle: L.length, Z };
}
const zhViele = z => z.x.length >= ZH.trend || z.von >= ZH.anteilAb && z.x.length / z.von >= ZH.anteil;
const zhRat = k => k === "taub" ? "Nimm für die Zucht lieber einen Partner ohne Splashed White." : k === "nacht" ? "Nimm für die Zucht lieber einen Partner ohne das Leopard-Gen." : "Lass die Eltern testen und nimm nie zwei Pferde mit derselben Anlage.";
const ZH_ARZT = { taub: ["taub", "Das kommt von der Anlage für Splashed White. Wo sehr viel Weiß ist, fehlen im Ohr manchmal Zellen, die zum Hören nötig sind."], nacht: ["nachtblind", "Das Fohlen hat das Leopard-Gen von beiden Eltern. Bei Tag sieht es ganz normal, im Dunkeln fast nichts."] };
function zhTag() {
  const V = mraAktiv(); if (!V || spiel.ansehen || spiel.tutorial) return; const pool = ezrPool(), merk = new Map(), L = mraEigene().map(p => ({ p, l: ezrLage(p, V.gruender, pool, merk, V.id) })).filter(x => x.l && x.l.gen >= 1 && x.p.herkunft), m = zhHilft();
  if (V.zhAb == null) { V.zhAb = V.zhAb || spiel.tag; L.forEach(({ p }) => { if (alterJZ(p) >= ZUCHTALTER) zhMerken("gross" + p.id); if (spiel.tag - (p.gebTag || 0) > 2) zhMerken("neu" + p.id); }); }   /* vorhandene Pferde nicht nachträglich melden */
  /* Der Helfer: ein Satz nach jeder Geburt und noch einmal mit 3 Jahren */
  const br = (t, x, p) => brief(`${m.name} (${maTitel(m)})`, t, x, p ? { pferde: [p] } : undefined);
  L.forEach(({ p, l }) => { const neu = !zhGesagt("neu" + p.id), gross = !zhGesagt("gross" + p.id) && alterJZ(p) >= ZUCHTALTER; if (!neu && !gross) return; const satz = m && !p.lethalWhite && !p.erbTot && !p.erbTod ? zhFohlenSatz(p, l, V, m) : ""; if (neu) zhMerken("neu" + p.id); if (gross) zhMerken("gross" + p.id); if (!satz) return;
    if (gross) br(`${p.name} ist jetzt 3 Jahre alt`, `ich habe mir <b>${esc(p.name)}</b> noch einmal angesehen (${l.gen}. Generation). ${satz} Ab jetzt darf ${pron(p).er} selbst ${p.geschlecht === "Stute" ? "Mutter" : "Vater"} werden.`, p); else br(`Das neue Fohlen ${p.name}`, `${satz}<br><br>${l.gen}. Generation, ${zhKind(p)}. Du entscheidest.`, p); });
  /* Der Tierarzt erklärt auf beiden Wegen einmal je Krankheit, warum ein Fohlen krank ist – erst wenn ein Test es gezeigt hat */
  const S = zhGesund(V); S.Z.forEach(z => { if (z.summe || !z.x.length || zhGesagt("arzt" + z.k)) return; zhMerken("arzt" + z.k); const A = ZH_ARZT[z.k], p = L.find(x => x.p.name === z.x[0]); brief("Tierarztpraxis", `Warum ist ${z.x[0]} ${A ? A[0] : "krank"}?`, `der Test zeigt: <b>${esc(z.x[0])}</b> ist ${A ? A[0] : `krank (${esc(z.n.replace("krank: ", ""))})`}. ${A ? A[1] : `Das ist eine Erbkrankheit. ${tpGross(z.text || "")}.`}`, p ? { pferde: [p.p] } : undefined); });
  /* Trend: Der Helfer warnt von selbst, wenn es mehrere trifft */
  if (m && zhThemen(m).gesund !== undefined) S.Z.forEach(z => { if (z.summe || !zhViele(z)) return; const k = "trend" + z.k + Math.floor(z.x.length / 2); if (zhGesagt(k)) return; zhMerken(k); br("Sorge um die Gesundheit", `in deiner Zucht sind schon <b>${z.x.length} von ${z.von}</b> getesteten Pferden ${esc(z.n)}. ${zhRat(z.k)}`); });
  zhSchon(V, L); rpTag();
}
/* „Gibt es schon“: höchstens einmal je Generation und Rasse, auf beiden Wegen, abschaltbar, ohne Lösung */
function zhSchon(V, L) {
  if ((spiel.zuchtHilfe || {}).schonAus) return; const x = L.filter(y => y.l.gen >= 2 && spiel.tag - (y.p.gebTag || 0) <= 2)[0]; if (!x || zhGesagt(`gen${V.id}${x.l.gen}`)) return; zhMerken(`gen${V.id}${x.l.gen}`);
  try { const w = mraWerte(x.p), st = (v, a, b) => v < a ? "tief" : v >= b ? "hoch" : "mittel", F = MRA_FARBEN.find(f => f[0] === w.fa), Mu = MRA_MUSTER.find(f => f[0] === w.mu[0]), T = tpNorm({ art: "frei", form: "neutral", w: { groesse: { v: w.cm, m: 0 }, farbe: { v: F ? F[1] : "brauner", m: 0 }, muster: { v: Mu ? Mu[1] : "keins", m: 0 }, ...Object.fromEntries(MRA_HAUPT.filter(tpM).map(k => [k, { v: st(w.bau[k], 45, 59), m: 0 }])) } }), H = tpHinweis(T);
    if (!["schon", "fast"].includes(H.art) || !H.L.length) return; const r = H.L[0], k = `schon${V.id}${r.id}`; if (zhGesagt(k)) return; zhMerken(k);
    brief("Zuchtverband", "Diese Rasse gibt es schon", `{dein|Ihr} Fohlen <b>${esc(x.p.name)}</b> (${x.l.gen}. Generation) sieht aus wie eine Rasse, die es schon gibt: <b>${esc(r.n)}</b>. Für eine eigene Rasse muss mindestens eine wichtige Sache anders sein.<br><br>Diesen Hinweis {kannst du|können Sie} unter „Meine Rasse“ abschalten.`, { pferde: [x.p] }); } catch (e) { console.error("Gibt es schon:", e); }
}

/* ---------- Vergleichen: Pferd gegen Traumpferd oder Rasseregeln. Auf beiden Wegen, nur was man sehen oder wissen kann ---------- */
function zhBekannt(p, eigen) {   /* Bereich → "" = bekannt, sonst der Grund */
  const jung = alterJZ(p) < ZUCHTALTER, G = "Das zeigt erst ein Gentest.", grau = (p.grauHinweis || hat(genVon(p), "G")) && alterJZ(p) < 8 && !testGemacht(p, "farbe");
  const weiss = hat(genVon(p), "G") && alterJahre(p) >= 5 && !testGemacht(p, "farbe") && !(eigen && p.herkunft);   /* beim weißen Schimmel sieht man die Grundfarbe nicht mehr */
  return { farbe: weiss ? "Die Farbe unter dem Weiß zeigt erst ein Gentest." : "", muster: grau ? "Ob es ein Schimmel wird, zeigt erst ein Gentest oder die Zeit." : "", abz: "", groesse: jung && !eigen ? "Es wächst noch." : "", bau: jung && !eigen ? "Es wächst noch." : "", ch: eigen ? "" : "Das lernst du erst im eigenen Stall kennen.", gang: testGemacht(p, "gang") || Object.keys(gangGezeigt(p) || {}).some(k => !["schritt", "trab", "galopp"].includes(k)) ? "" : (p.alter != null && !p.geb || !jung) ? "" : G, disz: !eigen ? "Das zeigt sich erst beim Reiten im eigenen Stall." : jung ? "Das zeigt sich, wenn das Pferd 3 Jahre alt ist." : "", kopf: "" };
}
function zhVergleich(p, gegen) {
  const V = mraAktiv(), E = V || mraEntwurf(), eigen = alleEigenenPferde().some(e => e.p === p), B = zhBekannt(p, eigen), X = mraWerte(p), W = [];
  if (E.regeln) W.push({ id: "regeln", n: V ? `Regeln: ${V.name}` : "Deine Rasseregeln" }); tpListe().forEach(t => W.push({ id: "t:" + t.id, n: `Traumpferd: ${t.name}` })); if (!W.length) return { leer: true, wahl: [] };
  const w = W.find(x => x.id === gegen) || W[0], Z = [], z = (n, soll, k, ok, ist) => { const u = B[k]; Z.push({ n, soll, st: u ? "?" : ok ? "ja" : "nein", t: u || ist || "" }); };
  if (w.id === "regeln") { const P = mraPruefen(X, E.regeln), da = zhBereiche(E.regeln); P.zeilen.forEach(y => { const k = ZH_ZEILE[y.n]; if (da.includes(k)) z(y.n, "", k, y.ok, y.t); }); if (E.regeln.kopf.length) z("Kopfform", "", "kopf", E.regeln.kopf.includes(X.kopf), KOPFFORMEN[X.kopf]); if (V) { const l = ezrLage(p, V.gruender, ezrPool(), new Map(), V.id); Z.unshift({ n: "Abstammung", soll: "", st: l ? "ja" : "nein", t: l ? l.gen ? `${l.gen}. Generation` : "Gründertier" : "gehört nicht zu deinen Gründerrassen" }); } }
  else { const T = tpListe().find(t => "t:" + t.id === w.id), S = { keine: 0, klein: 1, gross: 2 }; tpWuensche(T).forEach(y => { const M = tpM(y.k), soll = tpWort(y.k, y.v); let k, ok;
      if (y.k === "form" || y.k === "maehne" || !M) return; if (y.k === "kopf") { k = "kopf"; ok = X.kopf === y.v; } else if (y.k === "kopfAbz" || y.k === "beinAbz") { k = "abz"; const a = y.k === "kopfAbz" ? kopfZeichen(p).abz : Object.values(beinZeichen(p)).map(b => b || "keine"); ok = Math.max(0, ...a.map(b => S[tpAbzArt(y.k, b)])) === S[tpAbzArt(y.k, y.v)]; }
      else { const R = mraAusTraum({ art: "frei", w: { [y.k]: { v: y.v, m: 1 } } }, []).R; k = y.k === "groesse" ? "groesse" : y.k === "farbe" ? "farbe" : y.k === "muster" ? "muster" : M.ch ? "ch" : y.k === "gang" ? "gang" : y.k === "disz" ? "disz" : "bau"; if (y.k === "farbe" && !Object.keys(R.farbe).length) return; const N = Object.keys(ZH_ZEILE).find(q => ZH_ZEILE[q] === k), l = mraPruefen(X, R).zeilen.find(q => q.n === N); if (!l) return; ok = l.ok; }
      z(M.n, Array.isArray(soll) ? soll.join(", ") : soll, k, ok, k === "groesse" && !B.groesse ? `wird etwa ${X.cm} cm` : k === "farbe" && !ok ? "hat " + ((MRA_FARBEN.find(q => q[0] === X.fa) || [])[2] || "eine andere Farbe") : ""); }); }
  return { n: p.name, wahl: W, an: w.id, Z, ja: Z.filter(x => x.st === "ja").length, offen: Z.filter(x => x.st === "?").length };
}

/* ---------- Hinweise zu Rasseregeln und Traumpferd (nur mit Hilfe) ---------- */
function zhStrenge(G, R) {
  const m = zhHilft(); if (!m || G.length < 2) return null; const q = mraQuote(G, R), n = q > ZH.sterne[0] ? 1 : q >= ZH.sterne[1] ? 2 : 3; let rat = "";
  if (q < ZH.kaum) { const L = [["Farbe", { farbe: {} }], ["Muster", { muster: {}, merkmal: "" }], ["Abzeichen", { abz: "alle" }], ["Größe", { cm: null }], ["Körperbau", { bau: {} }], ["Charakter", { ch: {} }], ["Gangart", { gang: {} }], ["Eignung", { disz: { l: [], m: 1 } }]].map(([n2, x]) => [n2, mraQuote(G, { ...R, ...x })]).sort((a, b) => b[1] - a[1]); rat = `So schaffst du es kaum. Lockere eine Regel, am besten bei: ${L[0][0]}.`; }
  return { n, t: ["Die meisten Fohlen passen.", "Manche Fohlen passen, manche nicht.", "Nur wenige Fohlen passen. Das dauert lange."][n - 1], rat };
}
function zhRegelHinweise(G, R) {
  const L = [], S = zhStrenge(G, R), T = S && zhThemen(zhHilft()); if (!S) return L; L.push({ art: "sterne", t: `${"★".repeat(S.n)}${"☆".repeat(3 - S.n)} ${S.t}` }); if (S.rat) L.push({ art: "rat", t: S.rat });
  const fd = MRA_FARBEN.map(x => x[0]).filter(k => mraFarbeGeht(G, k) && R.farbe[k] !== -1); if (T.farbe !== undefined && fd.length === 1) { if (fd[0] === "palomino") L.push({ art: "rat", t: "Mit einem Cremello und einem Fuchs klappt es immer." }); if (fd[0] === "buckskin") L.push({ art: "rat", t: "Mit einem Perlino und einem Braunen klappt es, wenn beide keine andere Farbe versteckt tragen. Das zeigt ein Gentest." }); }
  const mu = Object.keys(R.muster).filter(k => R.muster[k] === 1); if (T.gesund !== undefined) { const s = zhMusterSatz(mu); if (s) L.push({ art: "rat", t: s }); } return L;
}
const zhMusterSatz = mu => mu.includes("splash") ? "Mit so viel Weiß werden viele Fohlen taub." : mu.includes("tiger") ? "Bei Pferden mit vielen Punkten werden manche Fohlen nachtblind." : mu.includes("overo") ? "Zwei Overo-Eltern können Fohlen bekommen, die nicht leben können. Nimm immer einen einfarbigen Partner." : "";
/* Satz beim Traumpferd und bei der Rassenwahl */
function zhTraumSatz(T0) { const m = zhHilft(); if (!m || zhThemen(m).gesund === undefined) return ""; const T = tpNorm(T0), x = T.w.muster; if (!x) return ""; const t = TP_MUSTER[tpMuster(x.v)[0]], s = zhMusterSatz(t === "tovero" ? ["overo"] : [t]); return s ? `${m.name} sagt: ${s}` : ""; }
function zhRassenSatz(G) { const m = zhHilft(); if (!m || G.length < 2 || zhThemen(m).gesund === undefined) return ""; const K = zhKrankGemeinsam(G); return K.length ? `${m.name} sagt: Diese Rassen haben ${K.length === 1 ? "eine Krankheit" : "Krankheiten"} gemeinsam: ${mraUnd(K.slice(0, 3).map(k => ERBKRANK[k].kurz))}. Lass die Eltern vor dem Decken testen.` : ""; }

/* ---------- Schnittstelle für die Fenster ---------- */
function zhApp(was, a, b) {
  if (was === "start") {
    if (!mraFrei()) return { frei: false }; const H = zhHelfer(), hilfe = zhWeg() === "hilfe", V = mraAktiv(), G = zhGesund(V), m = zhHilft(), T = m ? zhThemen(m) : {}; let N = null; try { N = zhNaechster(); } catch (e) { console.error("Zuchthilfe, nächster Schritt:", e); N = { t: "Schau in deine Liste", text: "Tippe auf einen Schritt, der noch offen ist.", knopf: "Zuchtbuch ansehen", ziel: "zucht", so: [] }; }
    return { frei: true, weg: zhWeg(), so: m ? ZH_SO : null, info: ZH_INFO, naechster: N, schonAus: !!(spiel.zuchtHilfe || {}).schonAus, stelle: ["stallmeister", "pferdewirt"].filter(t => maVerfuegbar(t)), stelleText: ["stallmeister", "pferdewirt"].map(t => ({ n: MA_TYP[t].name, was: nichtVerfuegbarText(t) })), helfer: H ? { name: H.m.name, titel: maTitel(H.m), da: H.da, grund: H.grund, themen: Object.entries(zhThemen(H.m)).map(([k, g]) => ({ n: zhThemaN(k), genau: g })), rest: ZH_THEMA.length - Object.keys(zhThemen(H.m)).length } : null,
      rassen: hilfe ? zhRassenSatz((V || mraEntwurf()).gruender) : "", gesund: V ? { alle: G.alle, Z: G.Z.filter(z => !z.summe || !G.Z.some(y => !y.summe && !["taub", "nacht"].includes(y.k))).map(z => ({ n: z.n, test: z.test, namen: z.x, von: z.von, rat: m && T.gesund !== undefined && z.x.length ? zhRat(z.k) : "", warn: !!m && zhViele(z) })) } : null };
  }
  if (was === "marktZiel") return zhMarktZiel(a); if (was === "traum") return zhTraumSatz(a); if (was === "vergleich") { const p = sbBoxVon(+a) && sbBoxVon(+a).pferd; return p ? zhVergleich(p, b) : null; }
  return null;
}
function zhAkt(was, a) {
  if (spiel.ansehen) return { fehler: "Beim Ansehen kannst du nichts ändern." }; const Z = zhDaten();
  if (was === "weg") { if (!["selbst", "hilfe"].includes(a)) return { fehler: "Diesen Weg gibt es nicht." }; if (Z.weg !== a) prot("Zuchtweg gewählt", { n: a }); Z.weg = a; speichern(); return { ok: true }; }
  if (was === "schonAus") { Z.schonAus = !!a; speichern(); return { ok: true }; }
  if (was === "ohneTest") { zhMerken("test" + a); speichern(); return { ok: true }; }
  return { fehler: "Das ging gerade nicht." };
}
