/* Eigene Rasse, Etappe E3b: Rassen vorschlagen und ganzer Rassenplan (Plan notizen/plaene/PLAN-EIGENE-RASSE.md, Abschnitt 2b).
   Diese Datei liegt gleich im 2D-Ordner und in zuchtstall-app/motor/ – immer beide ändern. Braucht eigenrasse.js, traumpferd.js, meinerasse.js, zuchthilfe.js.
   Oberfläche: zuchtstall-app/oberflaeche/fenster/rassenplan.html (im 2D eingebettet über app-seite-2d-bauen.js).
   Alles nur auf Weg B („Hilfe“). Rassen vorschlagen kann jeder Helfer bei den Themen, die er kennt; den ganzen Plan nur ein Pferdewirtschaftsmeister mit Zucht-Wissen ab RP.ab.
   Gespeichert wird nur spiel.rassePlan = { traum, T (Traumpferd von damals), R: [Hauptrasse, Spender, (2. Spender)], weg: 50 | 75 | 87 | 3, augen, tag }. Alles andere wird daraus gerechnet, darum bleibt der Plan auch ohne Meister lesbar.
   Rechenweg: je Gen eine Verteilung [kein, ein, zwei] der dominanten Anlage. rpKreuz() kreuzt zwei Pferde nach Mendel und behält nur die Fohlen, die der Plan braucht. Zahlen ohne Quelle sind selbst gesetzt. */
const RP = { ab: 70, selten: .008, geht: .0005, doppelt: .02, null: .05, muss: .15, gut: .6, sicher: .9, jahre: 4, ja: 10 };
const RP_HELL = ["Cr", "D", "Z", "Ch", "Mu", "Prl"], RP_FARBGEN = ["E", "A", "F", ...RP_HELL], RP_WEISS = ["To", "O", "Sw", "Sb", "Rn", "Lp", "W", "Br1", "G"], RP_HEIKEL = ["O", "W", "Sw"];
const RP_GEN_N = { E: "Schwarz-Anlage", A: "Braun-Anlage", F: "Anlage für eine dunkle Mähne", Cr: "Creme-Anlage", D: "Falb-Anlage", Z: "Silber-Anlage", Ch: "Champagne-Anlage", Mu: "Mushroom-Anlage", Prl: "Pearl-Anlage", To: "Tobiano-Anlage", O: "Overo-Anlage", Sw: "Splash-Anlage", Sb: "Sabino-Anlage", Rn: "Roan-Anlage", Lp: "Leopard-Anlage", Patn: "Punkte-Anlage", W: "Weiß-Anlage", Br1: "Brindle-Anlage", G: "Schimmel-Anlage", Dm: "Gang-Anlage" };
const RP_MU_WORT = { keins: "einfarbig", tobiano: "gescheckt", overo: "mit Overo-Muster", tovero: "gescheckt", splash: "mit Splash-Muster", sabino: "mit Sabino-Muster", roan: "stichelhaarig", tiger: "gepunktet", decke: "mit Schabracke", lp: "mit Leopard-Muster", schimmel: "Schimmel", dw: "fast weiß", brindle: "gestreift" };
const RP_INFO = {
  anlage: ["Anlage", "Jedes Pferd hat für jede Eigenschaft zwei Anlagen: eine von der Mutter und eine vom Vater. An seine Fohlen gibt es immer nur eine davon weiter."],
  doppelt: ["Doppelte Anlage", "Hat ein Pferd eine Anlage doppelt, bekommt jedes seiner Fohlen sie mit. Ein Gentest zeigt das."],
  zurueck: ["Zurück zur Hauptrasse", "Dein Mischling wird wieder mit der Hauptrasse gepaart. So sieht das Fohlen ihr ähnlicher."],
  sicher: ["Ziemlich sicher", "Mit so vielen Fohlen klappt es in 9 von 10 Fällen mindestens einmal. Pech kann man trotzdem haben."],
  zeit: ["Wie lange dauert das?", "Ein Fohlen darf mit 3 Jahren Eltern werden, dazu kommt fast ein Jahr Tragzeit. Jeder Schritt dauert darum etwa 4 Spieljahre."],
  kosten: ["Was kostet das?", "Gerechnet sind ungefähr: Pferde kaufen, decken lassen und testen. Futter und Pflege kommen dazu."],
  festigen: ["Muster festigen", "Gemeint ist: Deine Pferde geben das Muster immer weiter, nicht nur manchmal."],
  anteil: ["Wie viel von der Hauptrasse?", "Mehr als 87,5 % geht nicht. Jede Gründerrasse muss mit mindestens 12,5 % dabei bleiben."] };

/* ---------- Wer darf was? ---------- */
const rpKann = m => !!(m && m.typ === "stallmeister" && ((m.wissen || {}).zucht || 0) >= RP.ab);
const rpHilft = () => { const m = zhHilft(); return rpKann(m) && maDarf(m, "rassenplan") ? m : null; };
const rpGespeichert = () => { const P = spiel.rassePlan; return P && Array.isArray(P.R) && P.R.length > 1 && P.R.every(r => RASSEN.some(x => x.id === r)) && P.T ? P : null; };

/* ---------- Wünsche und ihre Anlagen ---------- */
const rpThema = k => ({ groesse: "groesse", kopf: "kopf", farbe: "farbe", maehne: "farbe", muster: "muster", kopfAbz: "abz", beinAbz: "abz", gang: "gang", disz: "disz" }[k] || (/^ch_/.test(k) ? "ch" : "bau"));
const rpMu = T => T.w.muster ? TP_MUSTER[tpMuster(T.w.muster.v)[0]] : "";
/* Hängt dieser Wunsch an einzelnen Anlagen (dann gibt es echte Chancen), oder wird er nur nach und nach besser? */
const rpIstGen = w => w.k === "farbe" || w.k === "muster" && !["rabi", "bendor", "bird"].includes(TP_MUSTER[tpMuster(w.v)[0]]) || w.k === "gang" && ["toelt", "pass", "runwalk", "fox"].includes(w.v);
/* L = Gen-Wünsche → { Gen: [erlaubte Anzahl] } */
function rpZiel(L) {
  const Z = {}, f = L.find(w => w.k === "farbe"), mu = L.find(w => w.k === "muster");
  if (f) { let v = TP_TON[f.v] || f.v; if (v === "schwarzbrauner") v = "brauner"; Object.entries(FARB_GENE[v] || {}).forEach(([k, n]) => { if (k !== "Sty") Z[k] = n === 0 ? [0] : n === 2 ? [2] : k === "Cr" ? [1] : [1, 2]; });
    RP_HELL.forEach(k => { if (Z[k]) return; if (k === "Z" && Z.E && Z.E[0] === 0) return; Z[k] = k === "Mu" || k === "Prl" && !Z.Cr ? [0, 1] : [0]; }); }
  if (mu) { const m = tpMuster(mu.v)[0], t = TP_MUSTER[m], S = { tobiano: { To: [1, 2] }, overo: { O: [1] }, tovero: { To: [1, 2], O: [1] }, splash: { Sw: [1] }, sabino: { Sb: [1, 2] }, roan: { Rn: [1, 2] }, tiger: { Lp: [m === "fewspot" ? 2 : 1], Patn: [1, 2] }, decke: { Lp: [m === "schabracke" ? 2 : 1], Patn: [0] }, lp: { Lp: [1], Patn: [0] }, dw: { W: [1] }, brindle: { Br1: [1] }, schimmel: { G: [1, 2] }, keins: Object.fromEntries(RP_WEISS.map(k => [k, [0]])) }[t]; Object.assign(Z, S); }
  if ((f || mu) && !Z.G) Z.G = [0];   /* ein Schimmel wird weiß: Farbe und Muster verschwinden */
  L.filter(w => w.k === "gang").forEach(w => { Z.Dm = w.v === "pass" ? [2] : Z.Dm && Z.Dm.length === 1 ? Z.Dm : [1, 2]; });
  return Z;
}
const rpGangRasse = (L, r) => { const g = L.filter(w => w.k === "gang").map(w => w.v); return !g.length || !TRABER.includes(r); };   /* Traber zeigen trotz der Anlage keinen Tölt */
/* Darf diese Rasse Hauptrasse sein? Running Walk und Foxtrott gibt es erst ab 75 % Blut der eigenen Rasse, Tölt dort nicht */
const rpHauptOk = (L, r) => L.filter(w => w.k === "gang").every(w => ["runwalk", "fox"].includes(w.v) ? RASSEGANG[r] === w.v : !RASSEGANG[r]);

/* ---------- Welche Pferde braucht man? ---------- */
const rpVert = f => [(1 - f) * (1 - f), 2 * f * (1 - f), f * f];
/* R = Rassen, Z = Ziel → je Rasse { will: { Gen: 0|1|2 }, q: Anteil der Pferde, die so sind }. null = geht mit diesen Rassen nicht */
function rpPferde(R, Z) {
  const W = R.map(() => ({})); for (const k of Object.keys(Z)) { const A = Z[k], f = R.map(r => genFreq(r, k));
    if (A[0] === 0) { if (A.length > 1) continue; if (Math.min(...f) > 1 - MRA.gen) return null; f.forEach((x, i) => { if (x > 0) { const p = rpVert(x); W[i][k] = p[0] >= RP.null ? 0 : p[1] >= RP.null ? 1 : 2; } }); if (W.every((w, i) => f[i] > 0 && w[k] === 2)) W[f.indexOf(Math.min(...f))][k] = 0; continue; }
    const p = f.indexOf(Math.max(...f)); if (f[p] < MRA.gen) return null; const eins = A.length === 1 && A[0] === 1;
    f.forEach((x, i) => { if (i === p || !eins && x >= .5) W[i][k] = !RP_HEIKEL.includes(k) && (x * x >= RP.doppelt || k === "Br1") ? 2 : 1; else if (eins && x > 0) W[i][k] = 0; }); }
  const pr = (i, k, v) => { const p = rpVert(genFreq(R[i], k)); return k === "Br1" && v === 2 ? genFreq(R[i], k) : v === 2 ? Z[k][0] === 0 ? 1 : p[2] : v === 1 ? Z[k][0] === 0 ? p[0] + p[1] : p[1] + p[2] : p[0]; }, ges = i => Object.keys(W[i]).reduce((s, k) => s * pr(i, k, W[i][k]), 1);
  const o = []; for (let i = 0; i < R.length; i++) { for (let n = 0; n < 12 && ges(i) < RP.selten; n++) { let b = null; Object.entries(W[i]).forEach(([k, v]) => { const nv = Z[k][0] === 0 ? v < 2 ? v + 1 : null : v === 2 && k !== "Br1" ? 1 : null; if (nv == null) return; const g = pr(i, k, nv) / Math.max(1e-9, pr(i, k, v)); if (g > 1.2 && (!b || g > b.g)) b = { k, nv, g }; }); if (!b) break; W[i][b.k] = b.nv; }
    const q = ges(i); if (q < RP.geht) return null; o.push({ will: W[i], q }); }
  for (const k of Object.keys(Z)) if (Z[k][0] === 0 && Z[k].length === 1 && R.every((r, i) => W[i][k] === 2)) return null;
  return o;
}
/* Ein gedachtes Pferd: { Gen: [kein, ein, zwei] } für alle Farb- und Zielgene */
function rpTier(r, will, Z) { const o = {}; [...new Set([...RP_FARBGEN, ...Object.keys(Z)])].forEach(k => { const v = will[k]; o[k] = v == null ? rpVert(genFreq(r, k)) : v === 0 ? [1, 0, 0] : v === 1 ? [0, 1, 0] : [0, 0, 1]; }); return o; }

/* ---------- Kreuzen und auswählen ---------- */
/* { q: Anteil der Fohlen, die der Plan braucht, K: so sind diese Fohlen, E: { Gen: erlaubte Anzahl } }. schluss = das Ziel selbst, sonst nur „trägt weiter, was nötig ist“ */
function rpKreuz(X, Y, Z, schluss) {
  const K = {}, E = {}; let q = 1; Object.keys(X).forEach(k => { const a = X[k][1] / 2 + X[k][2], b = Y[k][1] / 2 + Y[k][2], d = [(1 - a) * (1 - b), a * (1 - b) + b * (1 - a), a * b], A = Z[k]; K[k] = d; if (!A) return;
    let e = A; if (!schluss) e = A[0] === 0 ? A.length > 1 ? A : [0, 1, 2].slice(0, d.findIndex(x => x >= .2) + 1) : A[0] === 2 ? [1, 2] : A; const p = e.reduce((s, i) => s + d[i], 0);
    if (p < 1e-9) { if (schluss) q = 0; return; } q *= p; E[k] = e; K[k] = d.map((x, i) => e.includes(i) ? x / p : 0); });
  if (Z.Br1) q *= .5;   /* nur Stuten zeigen die Streifen */
  return { q, K, E };
}
/* Der Partner aus der eigenen Zucht: bei heiklen Anlagen ohne sie, sonst wie das Fohlen selbst */
const rpPartner = (K, Z, spaet) => Object.fromEntries(Object.entries(K).map(([k, d]) => [k, Z[k] && Z[k].length === 1 && Z[k][0] === 1 && (spaet || RP_HEIKEL.includes(k) || k === "Br1") ? [1, 0, 0] : d]));
const rpZahl = d => d.indexOf(Math.max(...d));
/* Farbe und Muster eines gedachten Pferds zum Zeichnen und Benennen */
function rpAussehen(K, Z, L) {
  const g = genNorm(Object.fromEntries(RP_FARBGEN.map(k => { const n = rpZahl(K[k]), [, , d, r] = GEN[k]; return [k, [n > 0 ? d : r, n > 1 ? d : r]]; }))), f0 = phaenotyp(g, .6, .5, .5, .5), f = TP_FARBEN[TP_TON[f0] || f0] ? TP_TON[f0] || f0 : "brauner", n = k => Z[k] && K[k] ? rpZahl(K[k]) : 0, lp = n("Lp"), w = L.find(x => x.k === "muster"), wt = w && TP_MUSTER[tpMuster(w.v)[0]];
  const m = n("G") && wt === "schimmel" ? "grau" : n("To") && n("O") ? "tovero" : n("To") ? "tobiano" : n("O") ? "overo" : lp ? wt === "lp" ? tpMuster(w.v)[0] : n("Patn") ? lp === 2 ? "fewspot" : "tiger" : lp === 2 ? "schabracke" : "schabrackentiger" : n("Sw") ? "splash" : n("Sb") ? "sabino" : n("Rn") ? "roan" : n("W") ? "dw" : n("Br1") ? "brindleW" : "keins";
  return { f, m };
}
const rpBildC = new Map();
function rpBild(r, A) { const key = [r, A.f, A.m].join("|"); if (rpBildC.has(key)) return rpBildC.get(key); if (rpBildC.size > 150) rpBildC.clear(); const b = tpKartenBild(tpNorm({ art: "rasse", rasse: r, w: { farbe: { v: A.f }, muster: { v: A.m === "keins" ? "keins" : A.m + (A.m === "grau" ? ":2" : ":1") } } })); rpBildC.set(key, b); return b; }
const rpOft = q => q >= .97 ? "alle" : q >= .7 ? "etwa 3 von 4" : q >= .6 ? "etwa 2 von 3" : q >= .4 ? "etwa jedes zweite" : `etwa 1 von ${Math.min(99, Math.round(1 / Math.max(.01, q)))}`;
const rpN90 = q => q >= .97 ? 1 : Math.ceil(Math.log(1 - RP.sicher) / Math.log(1 - Math.max(.002, q)));
/* So heißen die Fohlen, die man behält */
function rpNenne(A, Z, L, haupt) {
  const t = [], f = L.find(w => w.k === "farbe"), gr = x => (TP_FARBEN[x] || [])[1]; let still = false;
  if (f) { still = gr(A.f) !== gr(f.v) && gr(A.f) === gr(haupt.f); t.push(tpFarbName(A.f)); } if (L.some(w => w.k === "muster")) { const m = TP_MUSTER[A.m]; if (m !== "keins" || !f) t.push(RP_MU_WORT[m]); } const g = L.filter(w => w.k === "gang").map(w => tpWort("gang", [w.v])); if (g.length) t.push("mit " + mraUnd(g));
  return { t: t.join(", "), still };
}

/* ---------- Der ganze Plan ---------- */
/* R = [Hauptrasse, Spender, (2. Spender)], weg = 50 | 75 | 87 (Anteil der Hauptrasse) | 3 (drei Rassen) */
function rpRechne(T0, R, weg0) {
  const T = tpNorm(T0), alle = tpWuensche(T).filter(w => w.v[0] !== "!"), n = R[0], N = R.map(mraRN); let L = alle.filter(rpIstGen), P = rpPferde(R, rpZiel(L)), ohne = [];
  if (!P) { const mit = []; L.slice().sort((a, b) => (b.m || 0) - (a.m || 0)).forEach(w => { if (rpPferde(R, rpZiel([...mit, w]))) mit.push(w); else ohne.push(w); }); L = mit; P = rpPferde(R, rpZiel(L)); if (!P) return null; }
  const eigen = L.some(w => ["runwalk", "fox"].includes(w.v)), wege = R.length > 2 ? [3] : T.art === "rasse" || eigen ? [75, 87] : [50, 75, 87], weg = wege.includes(+weg0) ? +weg0 : wege[0], Z = rpZiel(L), X = R.map((r, i) => rpTier(r, P[i].will, Z)), S = [], haupt = rpAussehen(X[0], Z, L), genda = L.length > 0;
  const tier = (K, r, name) => { const A = rpAussehen(K, Z, L); return { A, r, n: name || (genda ? rpNenne(A, Z, L, haupt).t : "dein Fohlen") }; }, start = i => { const A = rpAussehen(X[i], Z, L), grau = P[i].will.G === 0 && genFreq(R[i], "G") > .25; return { A, r: R[i], n: N[i] + (i && L.some(w => w.k === "farbe") && !["fuchs", "braun", "rappe"].includes(TP_FARBEN[A.f][1]) ? ", " + tpFarbName(A.f) : grau ? ", kein Schimmel" : "") }; };
  const neu = (t, a, b, k, anteil, gen, x) => { const A = rpAussehen(k.K, Z, L), W = rpNenne(A, Z, L, haupt); S.push({ t, a, b, k, q: k.q, n90: rpN90(k.q), wort: genda ? `${rpOft(k.q)} ${W.t}` : "die besten behalten", still: genda && W.still, kind: { A, r: n }, anteil, gen, satz: x || "" }); return k; };
  const doppelt = i => Object.entries(P[i].will).filter(([k, v]) => v === 2 && Z[k][0] !== 0 && k !== "F" && rpVert(genFreq(R[i], k))[2] < .9).map(([k]) => k), test = i => { const d = doppelt(i); return d.length ? `Rasse ${N[i]}: Such ein Pferd, das das hier doppelt hat: ${mraUnd(d.map(k => RP_GEN_N[k]))}. Ein Gentest zeigt es.` : ""; };
  const holen = L.some(w => w.k === "muster") && !L.some(w => w.k === "farbe") ? "Muster holen" : L.some(w => w.k === "farbe") && !L.some(w => w.k === "muster") ? "Farbe holen" : genda ? "Anlagen holen" : "Erste Kreuzung", pz = x => String(x).replace(".", ",");
  let k = neu(holen, start(0), start(1), rpKreuz(X[0], X[1], Z), `${weg === 3 ? 50 : 50} % ${N[0]}`, 1, test(1)), nacht = false; const fohlen = "dein Fohlen, erwachsen";
  if (weg === 3) { const k2 = neu("Zweite Linie anfangen", start(0), start(2), rpKreuz(X[0], X[2], Z), `50 % ${N[0]}`, 1, test(2)), v = k; k = neu("Beide Linien verbinden", tier(v.K, n), tier(k2.K, n), rpKreuz(v.K, k2.K, Z), `50 % ${N[0]}`, 2, "Jetzt sind alle drei Rassen dabei."); }
  else if (weg === 50) { const y = rpPartner(k.K, Z, false); nacht = !!Z.Lp && y.Lp[1] > .5; k = neu("Fohlen verpaaren", tier(k.K, n, genda ? null : fohlen), tier(y, n), rpKreuz(k.K, y, Z), `50 % ${N[0]}`, 2, nacht ? "Achtung: 1 von 4 Fohlen ist nachtblind. Mit diesen züchtest du nicht weiter." : "Die beiden dürfen nicht verwandt sein."); }
  else { k = neu(`Zurück zur Hauptrasse: ${N[0]}`, tier(k.K, n, genda ? null : fohlen), start(0), rpKreuz(k.K, X[0], Z), `75 % ${N[0]}`, 2); if (weg === 87) k = neu("Noch einmal zurück", tier(k.K, n, genda ? null : fohlen), start(0), rpKreuz(k.K, X[0], Z), `87,5 % ${N[0]}`, 2, `Jetzt sieht es fast aus wie: ${N[0]}.`); }
  const y = rpPartner(k.K, Z, true), e = rpKreuz(k.K, y, Z, true), warn = Z.Lp && Z.Lp[0] === 1 ? "Nicht zwei Gepunktete paaren: 1 von 4 Fohlen wäre nachtblind." : Z.O || Z.W ? "Nimm nie zwei Pferde mit diesem Muster. Manche Fohlen könnten nicht leben." : Z.Sw && Z.Sw[0] ? "Nimm nicht zwei Pferde mit diesem Muster. Viele Fohlen wären taub." : "Die beiden dürfen nicht verwandt sein.";
  if (Z.Lp && Z.Lp[0] === 1 && !Z.Patn.includes(1)) neu("Untereinander züchten", tier(k.K, n, genda ? null : "deine Zucht"), tier(y, n, genda ? null : "deine Zucht"), e, "deine eigene Rasse", 3, "Nicht zwei Pferde mit Muster paaren: 1 von 4 Fohlen wäre nachtblind."); else neu("Untereinander züchten", tier(k.K, n, genda ? null : "deine Zucht"), tier(y, n, genda ? null : "deine Zucht"), e, "deine eigene Rasse", 3, warn);
  if (e.q < 1e-6) return null;
  const A = weg === 3 ? [.5, .25, .25] : [weg === 87 ? .875 : weg / 100, 1 - (weg === 87 ? .875 : weg / 100)], fz = S.reduce((s, x) => s + Math.max(MRA.jeGen, x.n90), 0), eur = R.reduce((s, r) => s + (RASSE_PREIS[r] || RASSE_PREIS_BEZUG) * 2, 0) + fz * (RASSE_PREIS[n] || RASSE_PREIS_BEZUG) * .1 + R.length * 2 * 180;
  return { T, R, N, weg, wege, L, ohne, Z, P, S, A, nacht, jahre: S.length * RP.jahre - (weg === 3 ? RP.jahre : 0), euro: Math.round(eur / 1000) * 1000, fohlen: fz, schwer: Math.min(...S.map(x => x.q)) >= .4 ? 1 : Math.min(...S.map(x => x.q)) >= .15 ? 2 : 3, X };
}
/* Was der Meister dazu sagt: höchstens drei kurze Sätze und eine Warnung */
function rpSatz(B) {
  const o = [], { L, R, N, P, Z } = B, bringt = i => mraUnd(L.filter(w => { const z = rpZiel([w]); return Object.keys(z).some(k => z[k][0] !== 0 && genFreq(R[i], k) >= MRA.gen && R.every(r => genFreq(r, k) <= genFreq(R[i], k)) && genFreq(R[0], k) < .5); }).map(tpZeile)); o.push(["Das geht gut.", "Das geht, braucht aber Geduld.", "Das geht, ist aber schwer."][B.schwer - 1]);
  R.slice(1).forEach((r, i) => { const b = bringt(i + 1); if (b) o.push(`Von der Rasse ${N[i + 1]} holen wir: ${b}.`); }); let a = "";
  const g = P.findIndex((p, i) => p.will.G != null && genFreq(R[i], "G") > .25); if (g >= 0 && Z.G && Z.G[0] === 0) a = `Viele Pferde der Rasse ${N[g]} werden weiß, dann sieht man nichts mehr davon. Wir brauchen Pferde ${P[g].will.G === 0 ? "ohne" : "mit höchstens einer"} Schimmel-Anlage. Das zeigt ein Gentest.`;
  else if (Z.A && Z.A[0] === 0 && Z.E && Z.E[0] !== 0 && P.some((p, i) => genFreq(R[i], "A") > .3)) a = "Manche Pferde tragen versteckt die Braun-Anlage. Dann stimmt die Farbe nicht. Ein Gentest zeigt sie."; else { const K = zhKrankGemeinsam(R); if (K.length) a = `Diese Rassen haben dieselbe Krankheit: ${ERBKRANK[K[0]].kurz}. Lass die Eltern testen.`; }
  return { t: o.join(" "), a };
}
/* „Muster festigen“: ein eigener Schritt für später */
function rpFest(B) {
  const { Z, L } = B, g = k => Z[k] && Z[k].length === 1 && Z[k][0] === 1; if (!L.length || g("O") || g("W") || g("Sw") || g("Br1")) return "";
  if (g("Lp")) return "Zieh aus zwei Pferden mit Muster einen Hengst, der die Leopard-Anlage doppelt hat. Mit einfarbigen Stuten bekommen dann alle seine Fohlen das Muster. Er selbst ist nachtblind und braucht im Dunkeln Licht im Stall.";
  if (g("Cr")) return "Zieh ein Pferd, das die Creme-Anlage doppelt hat. Mit einem Partner ohne Creme bekommen dann alle Fohlen genau eine Creme-Anlage.";
  const d = ["To", "Sb", "Rn", "D", "Z", "Ch", "G", "Dm", "Patn"].find(k => Z[k] && Z[k].length === 2 && Z[k][0] === 1); return d ? `Zieh Pferde, die die ${RP_GEN_N[d]} doppelt haben. Alle ihre Fohlen bekommen sie dann mit.` : "";
}
/* Worauf man bei den Pferden einer Rasse achten muss */
const rpBraucht = (B, i) => Object.entries(B.P[i].will).filter(([k, v]) => { const p = rpVert(genFreq(B.R[i], k)), nein = B.Z[k][0] === 0; return (nein ? v < 2 && p[0] + (v ? p[1] : 0) < .97 : (v === 2 ? p[2] : p[1] + p[2]) < .97); }).map(([k, v]) => B.Z[k][0] === 0 ? v ? `höchstens eine ${RP_GEN_N[k]}` : `keine ${RP_GEN_N[k]}` : v === 2 ? `${RP_GEN_N[k]} doppelt` : RP_GEN_N[k]);

/* ---------- Rassen vorschlagen ---------- */
const rpWertC = new Map();
function rpRoh(w, r) {   /* Rohwert eines Wunsches in einer Rasse */
  const key = w.k + "|" + w.v + "|" + r; if (rpWertC.has(key)) return rpWertC.get(key); const M = tpM(w.k); let x;
  if (w.k === "groesse") { const h = rasseById(r).h; x = (h[0] + h[1]) / 2; } else if (w.k === "koerper") { const z = bauZielRasse(r); x = (z.muskel + z.fundament) / 2; } else if (M.bau) x = bauZielRasse(r)[M.bau]; else if (M.ch) x = tpProfil(r).char[CHARAKTER.findIndex(c => c.key === M.ch)]; else x = tpAnteil(r, w.k, w.v);
  if (rpWertC.size > 6000) rpWertC.clear(); rpWertC.set(key, x); return x;
}
/* Wie gut erfüllt die Mischung den Wunsch? 0–1. A = Anteile */
function rpPunkt(w, R, A) {
  const M = tpM(w.k), x = R.reduce((s, r, i) => s + A[i] * rpRoh(w, r), 0); if (w.k === "groesse") { const d = Math.abs(x - w.v); return d <= 5 ? 1 : Math.max(0, 1 - (d - 5) / 20); }
  if (w.k === "koerper") { const b = TP_KBAND(w.v); return tpZw(x, TP.bauS / Math.SQRT2, b[0], b[1]); } if (M.bau) { const b = TP_BAND[w.v]; return tpZw(x, TP.bauS, b[0], b[1]); } if (M.ch) return w.v === "hoch" ? 1 - tpPhi((47 - x) / TP.charS) : tpPhi((53 - x) / TP.charS); return x;
}
const RP_FORMW = ["groesse", "form", "koerper", "kopf", "maehne"], rpIstForm = w => RP_FORMW.includes(w.k) || !!tpM(w.k).bau;
const rpPreis = R => R.reduce((s, r) => s + (RASSE_PREIS[r] || RASSE_PREIS_BEZUG), 0);
const rpAehnlich = (a, b) => { const h = r => (rasseById(r).h[0] + rasseById(r).h[1]) / 2, Z1 = bauZielRasse(a), Z2 = bauZielRasse(b), c1 = tpProfil(a).char, c2 = tpProfil(b).char; return Math.max(0, 1 - Math.abs(h(a) - h(b)) / 60 - BAU_KEYS.reduce((s, k) => s + Math.abs(Z1[k] - Z2[k]), 0) / BAU_KEYS.length / 60 - c1.reduce((s, x, i) => s + Math.abs(x - c2[i]), 0) / c1.length / 80); };
/* Passen Stute und Hengst von der Größe her zusammen? Das Spiel sperrt mehr als 25 cm Unterschied (groessenSperre) */
const rpDeckbar = (a, b) => { const x = rasseById(a).h, y = rasseById(b).h; return Math.max(x[0], y[0]) - Math.min(x[1], y[1]) <= 18; };
/* Eine Kombination bewerten. W = bekannte Wünsche. null = ein „muss sein“ geht nicht */
function rpBewerte(T, W, R, streng) {
  const rasse = T.art === "rasse", A = R.length > 2 ? [.5, .25, .25, .25].slice(0, R.length) : rasse ? [.75, .25] : [.5, .5]; if (R.length > 3) A.fill(1 / R.length); const G = W.filter(rpIstGen); let mit = [], z = [], sum = 0, ges = 0, leicht = 1, eff = 1;
  if (!R.slice(1).every(r => rpDeckbar(R[0], r))) return null; if (!R.every(r => rpGangRasse(G, r))) return null; if (!rpHauptOk(G, R[0])) return null;
  if (G.length) { const P = rpPferde(R, rpZiel(G)); if (P) { mit = G; leicht = Math.min(...P.map(p => p.q)); } else { if (streng && G.filter(w => w.m).length && !rpPferde(R, rpZiel(G.filter(w => w.m)))) return null; G.slice().sort((a, b) => (b.m || 0) - (a.m || 0)).forEach(w => { if (rpPferde(R, rpZiel([...mit, w]))) mit.push(w); }); if (streng && G.some(w => w.m && !mit.includes(w))) return null; if (mit.length) leicht = Math.min(...rpPferde(R, rpZiel(mit)).map(p => p.q)); } }
  if (mit.length) { const Z = rpZiel(mit), P = rpPferde(R, Z); eff = leicht * rpKreuz(rpTier(R[0], P[0].will, Z), rpTier(R[1], P[1].will, Z), Z).q; }   /* wie leicht findet man die Pferde, und wie oft klappt dann die erste Kreuzung? */
  for (const w of W) { const g = rpIstGen(w), p = w.v[0] === "!" ? .8 : g ? mit.includes(w) ? .5 + .5 * Math.min(1, Math.sqrt(eff * 12)) : 0 : rpPunkt(w, R, A); if (streng && w.m && p < RP.muss) return null; z.push({ w, p }); sum += p * (w.m ? 2 : 1); ges += w.m ? 2 : 1; }
  if (rasse) { sum += 1.5 * rpAehnlich(R[0], R[1]); ges += 1.5; } else { sum += .5 * rpAehnlich(R[0], R[1]); ges += .5; } let s = ges ? sum / ges : 0; s -= Math.min(.12, zhKrankGemeinsam(R).length * .03); const F = z.filter(x => rpIstForm(x.w)); return { R, A, z, s, leicht, form: rasse ? rpAehnlich(R[0], R[1]) : F.length ? F.reduce((q, x) => q + x.p, 0) / F.length : 0, preis: rpPreis(R) };
}
const rpSchonC = {}, rpSchon = R => { if (R.length !== 2) return ""; const k = R.slice().sort().join("+"); if (rpSchonC[k] == null) { try { const X = fohlenRasse(mischAnteile({ [R[0]]: 100 }, { [R[1]]: 100 }), 145).rasse; rpSchonC[k] = X && !R.includes(X) && !ezrIst(X) && RASSEN.some(r => r.id === X) ? X : ""; } catch (e) { rpSchonC[k] = ""; } } return rpSchonC[k]; };
/* Hauptrasse ist die, die Größe, Körper und Wesen am ehesten trifft */
function rpOrdne(T, W, R) { if (T.art === "rasse" && R.includes(T.rasse)) return [T.rasse, ...R.filter(r => r !== T.rasse)]; const G = W.filter(rpIstGen), p = r => (rpHauptOk(G, r) ? 100 : 0) + W.filter(w => !rpIstGen(w) && w.v[0] !== "!").reduce((s, w) => s + rpPunkt(w, [r], [1]) * (w.m ? 2 : 1), 0) - genFreq(r, "G") * .3; const H = R.slice().sort((a, b) => p(b) - p(a))[0]; return [H, ...R.filter(r => r !== H)]; }
function rpSuche(T, W, streng) {
  const alle = RASSEN.map(r => r.id), L = [], nimm = R => { const x = rpBewerte(T, W, rpOrdne(T, W, R), streng); if (x) { if (rpSchon(R)) x.s -= .15; L.push(x); } };
  if (T.art === "rasse") alle.forEach(r => { if (r !== T.rasse) nimm([T.rasse, r]); }); else for (let i = 0; i < alle.length; i++) for (let j = i + 1; j < alle.length; j++) nimm([alle[i], alle[j]]);
  if (!L.length && streng) {   /* erst wenn zwei Rassen nicht reichen: drei. Nur Rassen, die für einen Wunsch vorn liegen */
    const pool = new Set(T.art === "rasse" ? [T.rasse] : []); W.filter(w => w.m).forEach(w => { const wert = r => rpIstGen(w) ? (z => Math.min(...Object.keys(z).filter(k => z[k][0] !== 0).map(k => genFreq(r, k)), 1))(rpZiel([w])) : rpPunkt(w, [r], [1]); alle.slice().sort((a, b) => wert(b) - wert(a)).slice(0, 7).forEach(r => pool.add(r)); });
    const Q = [...pool]; for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) for (let k = j + 1; k < Q.length; k++) if (T.art !== "rasse" || i === 0) nimm([Q[i], Q[j], Q[k]]); }
  return L.sort((a, b) => b.s - a.s);
}
/* Drei verschiedene: am besten, näher an der Form, einfacher zu bekommen */
function rpDrei(L) {
  if (!L.length) return []; const o = [{ ...L[0], titel: "Passt am besten" }], b = L[0], F = L.filter(x => x.s >= b.s * .75).slice(0, 60), anders = x => !o.some(y => y.R.slice().sort().join() === x.R.slice().sort().join()), f = F.filter(anders).sort((x, y) => y.form - x.form || y.s - x.s)[0]; if (f) o.push({ ...f, titel: f.form > b.form + .02 ? "Näher an deiner Form" : "Auch gut" });
  const l = x => Math.min(1, Math.sqrt(x.leicht * 4)) - x.preis / 60000, e = F.filter(anders).sort((x, y) => l(y) - l(x))[0]; if (e) o.push({ ...e, titel: l(e) > l(b) + .02 ? "Einfacher zu bekommen" : "Noch eine Möglichkeit" }); return o;
}
/* Eine Kombination in Worten: was passt, was nicht */
function rpKarte(T, x, Th) {
  const gut = [], schlecht = [], cm = Math.round(x.R.reduce((s, r, i) => s + x.A[i] * rpRoh({ k: "groesse", v: 0 }, r), 0)); x.z.forEach(({ w, p }) => { const genau = !!Th[rpThema(w.k)], n = tpZeile(w); if (w.k === "groesse") { const c = genau ? `etwa ${cm} cm` : "die Größe"; if (p >= RP.gut) gut.push(c); else schlecht.push(genau ? `Wird etwa ${cm} cm groß.` : `Wird wohl zu ${cm < w.v ? "klein" : "groß"}.`); } else if (p >= RP.gut || p > 0 && rpIstGen(w)) gut.push(n); else schlecht.push(p >= RP.muss ? `Nur manche Fohlen: ${n}.` : `Geht damit nicht: ${n}.`); });
  const s = rpSchon(x.R); if (s) schlecht.push(`Diese Kreuzung gibt es schon: ${mraRN(s)}. Etwas Wichtiges muss anders sein.`); const K = Th.gesund !== undefined ? zhKrankGemeinsam(x.R) : []; if (K.length) schlecht.push(`Beide haben dieselbe Krankheit: ${ERBKRANK[K[0]].kurz}. Eltern testen lassen.`.replace(/^Beide/, x.R.length > 2 ? "Mehrere" : "Beide"));
  if (x.leicht < .02) schlecht.push("Die richtigen Pferde sind selten."); return { R: x.R, titel: x.titel || "", namen: x.R.map(mraRN), bilder: x.R.map(tpRasseBild), gut: tpGross(gut.join(", ")), schlecht: schlecht.slice(0, 3) };
}
function rpKennt(T, Th) { const L = tpWuensche(T); return { W: L.filter(w => Th[rpThema(w.k)] !== undefined), fremd: [...new Set(L.filter(w => Th[rpThema(w.k)] === undefined).map(w => zhThemaN(rpThema(w.k))))] }; }
function rpVorschlag(T, m) {
  const Th = zhThemen(m), { W, fremd } = rpKennt(T, Th), o = { L: [], fremd, text: "", statt: null }; if (!W.length) return { ...o, text: `Mit deinen Wünschen kenne ich mich nicht aus: ${mraUnd(fremd)}.` };
  let L = rpSuche(T, W, true); if (!L.length) {   /* ein Wunsch geht nicht: den nennen, der am meisten stört, und das Nächstmögliche anbieten */
    const M = W.filter(w => w.m), V = M.map(w => ({ w, L: rpSuche(T, W.filter(y => y !== w), true) })).filter(x => x.L.length).sort((a, b) => b.L[0].s - a.L[0].s)[0]; if (V) { L = V.L; o.text = `Alles zusammen geht nicht. Am meisten stört: ${tpZeile(V.w)}. Ohne diesen Wunsch habe ich Vorschläge.`; o.statt = rpStatt(T, V.w, L[0].R, W); } else { L = rpSuche(T, W, false); o.text = "Alles zusammen geht nicht. So kommst du am nächsten heran."; } }
  const a = L[0]; if (!o.text && a) { const G = W.filter(rpIstGen), eine = G.length > 1 && !RASSEN.some(r => G.every(w => tpAnteil(r.id, w.k, w.v) >= TP.moeglich)); o.text = a.R.length > 2 ? "Zwei Rassen reichen hier nicht. Du brauchst drei." : eine ? `Keine Rasse hat das alles: ${mraUnd(G.map(tpZeile))}. Diese Rassen ergänzen sich.` : T.art === "rasse" ? `Der Rasse ${mraRN(T.rasse)} fehlt dafür etwas. Eine zweite Rasse bringt es mit.` : "Diese Rassen passen gut zu deinen Wünschen."; }
  o.L = rpDrei(L).map(x => rpKarte(T, x, Th)); return o;
}
/* Das Nächstmögliche statt eines unerfüllbaren Wunsches */
function rpStatt(T, w, R, W) { if (!["farbe", "muster"].includes(w.k)) return null; const rest = W.filter(y => y !== w && rpIstGen(y)), fam = v => w.k === "farbe" ? (TP_FARBEN[v] || [])[0] : TP_MUSTER_ERKL[tpMuster(v)[0]], L = tpOpt(w.k).map(x => x[0]).filter(v => v !== w.v && v !== "keins" && !["rabi", "bendor", "bird"].includes(v) && fam(v) === fam(w.v) && rpPferde(R, rpZiel([...rest, { k: w.k, v, m: 1 }]))); const v = L[0]; return v ? { k: w.k, v, t: tpWort(w.k, v) } : null; }

/* ---------- Der übernommene Plan: Stand, nächste Paarung, Fohlen ---------- */
let rpPlanC = null;
const rpPlan = () => { const P = rpGespeichert(); if (!P) return null; const k = JSON.stringify([P.T, P.R, P.weg]); if (!rpPlanC || rpPlanC.k !== k) rpPlanC = { k, B: rpRechne(P.T, P.R, P.weg) }; return rpPlanC.B; };
/* Läuft der Plan gerade? Nur mit Meister und solange die Gründerrassen dazu passen */
function rpAktiv() { const B = rpHilft() && rpPlan(), Z = B && zhZucht(); return Z && B.R.every(r => Z.G.includes(r)) ? B : null; }
/* Anlagen eines echten Pferds, wie man sie kennen kann: je Gen [kein, ein, zwei]. Ohne Test aus der sichtbaren Farbe geschätzt */
const rpKenntC = new Map();
function rpKenntPferd(p, k) {
  const da = !p.erbTot && testGemacht(p, "farbe"), key = [p.id, p.nr, da, testGemacht(p, "gang"), p.farbe, spiel.tag].join("|"); let S = rpKenntC.get(key); if (!S) { if (rpKenntC.size > 600) rpKenntC.clear(); S = gSeed("rpk-" + p.id, () => Array.from({ length: da ? 1 : RP.ja }, (_, i) => zhGen(p, i))); rpKenntC.set(key, S); }
  if (k === "Dm") { if (testGemacht(p, "gang")) { const n = anzahl(genVon(p), "Dm"); return [0, 1, 2].map(i => i === n ? 1 : 0); } werteErgaenzen(p); const g = (p.werte || {}).gang || {}; if (g.pass != null) return [0, 0, 1]; if (MRA_GANG.some(([x]) => g[x] != null)) return [0, .5, .5]; return TRABER.includes(p.rasse) ? rpVert(genFreq(p.rasse, "Dm")) : [1, 0, 0]; }
  const o = [0, 0, 0]; S.forEach(g => { o[Math.min(2, anzahl(g, k))] += 1 / S.length; }); return o;
}
/* Passt ein Pferd zu E = { Gen: erlaubte Anzahl }? "ja" | "nein" | "?" (erst ein Gentest zeigt es) */
function rpPasst(p, E) { let q = 1, st = "ja"; for (const [k, A] of Object.entries(E)) { const d = rpKenntPferd(p, k), x = A.reduce((s, i) => s + d[i], 0); if (x < .001) return { st: "nein", q: 0, k }; if (x < .999) st = "?"; q *= x; } return { st, q }; }
const rpWill = (B, i) => Object.fromEntries(Object.entries(B.P[i].will).map(([k, v]) => [k, B.Z[k][0] === 0 ? [0, 1, 2].slice(0, v + 1) : v === 2 && k !== "Br1" ? [2] : [1, 2]]));
/* Trägt das Pferd sicher ein anderes weißes Muster, das den Wunsch verdecken würde? */
const rpStoert = (p, Z) => RP_WEISS.some(k => Z[k]) && ["To", "O", "Sw", "Sb", "W"].some(k => !Z[k] && rpKenntPferd(p, k)[0] < .001);
/* Zu welchem Schritt gehört ein Pferd? -1 = zu keinem */
function rpSchrittVon(B, l) { const a = r => l.a[r] || 0, h = a(B.R[0]); if (!l.gen) return -1; if (B.weg === 3) return l.gen >= 3 ? 3 : a(B.R[1]) && a(B.R[2]) ? 2 : a(B.R[1]) ? 0 : a(B.R[2]) ? 1 : -1; if (l.gen >= 3) return B.S.length - 1; if (l.gen === 1) return 0; return B.weg === 50 ? 1 : h >= 82 && B.weg === 87 ? 2 : h >= 70 ? 1 : 0; }
let rpStC = null;
function rpStand() {
  const B = rpPlan(), Z = zhZucht(); if (!B || !Z) return null; const key = [rpPlanC.k, Z.id, spiel.tag, ...mraEigene().map(p => [p.id, p.farbe, testGemacht(p, "farbe"), testGemacht(p, "gang")].join(":"))].join("|"); if (rpStC && rpStC.key === key) return rpStC.St;
  const pool = ezrPool(), merk = new Map(), da = B.S.map(() => []); mraEigene().forEach(p => { const l = zhLage(p, Z, pool, merk); if (!l || !l.gen) return; const i = rpSchrittVon(B, l); if (i < 0) return; const x = rpPasst(p, B.S[i].k.E); if (x.st !== "nein") da[i].push({ p, st: x.st }); });
  const fertig = da.map(L => L.some(x => x.st === "ja")); for (let i = fertig.length - 2; i >= 0; i--) if (fertig[i + 1] && !(B.weg === 3 && i === 0 && !fertig[2])) fertig[i] = true; const i = fertig.indexOf(false); const St = { B, da, fertig, i, alle: i < 0 }; rpStC = { key, St }; return St;
}
/* Für „Als Nächstes“: Der Plan bestimmt, welche Generation gerade dran ist */
function rpGen(ziel) { try { const St = rpAktiv() && rpStand(); if (!St || St.alle) return ziel; const g = St.B.S[St.i].gen; return !ziel || g < ziel ? g : ziel; } catch (e) { console.error("Rassenplan, Generation:", e); return ziel; } }
/* Wie gut hilft diese Paarung dem Plan? { q: Chance, s: Punkte, satz } oder null */
function rpPaar(M, V, K) {
  try { const B = rpAktiv(), St = B && rpStand(); if (!St || !K || !K.gen) return null; let i = rpSchrittVon(B, K); if (i < 0) return null; const S = B.S[i]; let q = 1; for (const [k, A] of Object.entries(S.k.E)) { const x = rpKenntPferd(M, k), y = rpKenntPferd(V, k), a = x[1] / 2 + x[2], b = y[1] / 2 + y[2], d = [(1 - a) * (1 - b), a * (1 - b) + b * (1 - a), a * b]; q *= A.reduce((s, n) => s + d[n], 0); }
    if (B.Z.Br1) q *= .5; const soll = parseFloat(S.anteil.replace(",", ".")) || B.A[0] * 100, ab = Math.abs((K.a[B.R[0]] || 0) - soll); return { q, i, s: 45 * Math.min(1, q / Math.max(.05, S.q)) - ab * .3 + (i === St.i ? 25 : 0) }; } catch (e) { console.error("Rassenplan, Paarung:", e); return null; }
}
function rpPaarSatz(M, V, K) { const x = rpPaar(M, V, K), B = x && rpPlan(); if (!x) return null; const n = `Plan, Schritt ${x.i + 1}: ${B.S[x.i].t}. `; if (!B.L.length) return [0, n + "Das passt."]; return x.q < .02 ? [1, n + "Mit diesen beiden klappt es nicht."] : [0, n + `Was wir brauchen, haben ${rpOft(x.q)} Fohlen.`.replace("haben etwa jedes zweite", "hat etwa jedes zweite")]; }
/* Begleitung: ein Satz nach der Geburt und mit 3 Jahren. st = "ja" | "nein" | "?" */
function rpFohlen(p, l) {
  try { const B = rpAktiv(); if (!B || !B.L.length) return null; const i = rpSchrittVon(B, l); if (i < 0) return null; const x = rpPasst(p, B.S[i].k.E), n = esc(p.name), w = i + 1 < B.S.length ? `Behalte ${pron(p).ihn} für Schritt ${B.weg === 3 && i === 0 ? 3 : i + 2}.` : "Das Ziel ist erreicht!", was = B.S[i].wort.replace(/^(alle|etwa (jedes zweite|\d+ von \d+)) /, "");
    return { st: x.st, satz: x.st === "ja" ? `${n} bringt mit, was unser Plan braucht (${esc(was)}). ${w}` : x.st === "nein" ? `Leider ist ${n} nicht so, wie unser Plan es braucht (${esc(was)}).` : `Ob ${n} alles mitbringt, was unser Plan braucht, sieht man nicht. Das zeigt ein Gentest im Labor.` }; } catch (e) { console.error("Rassenplan, Fohlen:", e); return null; }
}
/* Welche Rasse fehlt noch mit den richtigen Anlagen? */
function rpFehlt() { const B = rpAktiv(); if (!B || !B.L.length) return null; const E = mraEigene(); for (let i = B.R.length - 1; i >= 0; i--) { const W = rpWill(B, i); if (Object.keys(W).length && !E.some(p => (anteileVon(p)[B.R[i]] || 0) >= 99 && rpPasst(p, W).st === "ja")) return { r: B.R[i], i, text: rpBraucht(B, i) }; } return null; }

/* ---------- Passende Pferde ---------- */
function rpAngebot() {   /* alles, was man gerade kaufen kann: [{ p, b }] */
  const M = marktNeu(), gek = new Set(spiel.marktGekauft || []), L = [], nimm = (b, f) => { try { f().forEach(p => { if (p && !gek.has(p.id)) L.push({ p, b }); }); } catch (e) { /* Rubrik gerade geschlossen */ } }; nimm("haendler", () => marktpferde()); nimm("privat", () => M.privat || []); nimm("auktion", () => (M.auktion || []).map(a => a.pferd)); nimm("stuten", () => stutenLose().map(a => a.pferd)); return L;
}
const RP_WO = { haendler: "Pferdehändler", privat: "Privatanzeige", auktion: "Auktion", stuten: "Stutenauktion" };
function rpPassende(B) {
  const markt = rpAngebot(), eigen = mraEigene(), Z = zhZucht(), kopf = p => { try { return kopfBild(p); } catch (e) { return ""; } }, box = p => spiel.boxen.findIndex(b => b.pferd === p && !b.tot);
  let St = []; try { const i = spiel.boxen.findIndex(b => b.pferd && !b.tot && !fremd(b.pferd) && b.pferd.geschlecht === "Stute" && alterJZ(b.pferd) >= ZUCHTALTER && B.R.some(r => (anteileVon(b.pferd)[r] || 0) > 0)); if (i >= 0) St = zhKandidaten(spiel.boxen[i].pferd, B.R).filter(x => x.art !== "eigen").map(x => ({ ...x, i })); } catch (e) { console.error("Rassenplan, Hengste:", e); }
  return B.R.map((r, i) => { const W = rpWill(B, i), rein = p => (anteileVon(p)[r] || 0) >= 99, L = [], neu = (p, wo, url, art) => { if (!rein(p) || p.geschlecht === "Wallach" || art && rpStoert(p, B.Z)) return; const x = rpPasst(p, W); L.push({ n: p.name, g: p.geschlecht, bild: null, p, wo, url, art, st: x.st, q: x.q }); };
    eigen.forEach(p => { const b = box(p); neu(p, "steht bei dir", b >= 0 ? `fenster/steckbrief.html?i=${b}` : "", 0); }); St.forEach(x => neu(x.q, `${x.wo}, Deckhengst`, `fenster/steckbrief.html?i=${x.i}&v=1`, 1)); markt.forEach(x => neu(x.p, RP_WO[x.b], `fenster/steckbrief.html?markt=${x.b}&id=${encodeURIComponent(x.p.id)}`, 2));
    const ok = L.filter(x => x.st !== "nein").sort((a, b) => (a.st === "?") - (b.st === "?") || a.art - b.art || b.q - a.q).slice(0, 5); return { r, n: mraRN(r), braucht: rpBraucht(B, i), nein: L.length - L.filter(x => x.st !== "nein").length, L: ok.map(({ p, q, ...x }) => ({ ...x, bild: kopf(p) })) }; });
}
/* „Ich halte die Augen offen“: ein Brief, wenn ein passendes Pferd auf den Markt kommt. Höchstens einer am Tag */
function rpTag() {
  try { const P = rpGespeichert(), m = rpHilft(); if (!P || !P.augen || !m || !rpAktiv()) return; const F = rpFehlt(); if (!F) return; const B = rpPlan(), W = rpWill(B, F.i), L = rpAngebot().filter(x => (anteileVon(x.p)[F.r] || 0) >= 99 && x.p.geschlecht !== "Wallach" && !rpStoert(x.p, B.Z) && !zhGesagt("rpm" + x.p.id)).map(x => ({ ...x, ...rpPasst(x.p, W) })).filter(x => x.st !== "nein" && x.q > .02).sort((a, b) => (a.st === "?") - (b.st === "?") || b.q - a.q), x = L[0]; if (!x) return; const jz = "rpj" + F.r + jzJetzt(); if (x.st === "?" && zhGesagt(jz)) return; zhMerken("rpm" + x.p.id); zhMerken(jz);
    brief(`${m.name} (${maTitel(m)})`, `Ein Pferd für deinen Plan: ${x.p.name}`, `ich habe ein Pferd der Rasse <b>${esc(mraRN(F.r))}</b> gefunden: <b>${esc(x.p.name)}</b> (${RP_WO[x.b]}). ${x.st === "ja" ? "Es bringt mit, was unser Plan braucht." : "Es könnte passen. Ob es alles mitbringt, zeigt erst ein Gentest."}<br><br>Du entscheidest.`); } catch (e) { console.error("Rassenplan, Markt:", e); }
}

/* ---------- Schnittstelle für das Fenster ---------- */
const rpTraum = id => { const t = tpListe().find(x => x.id === id); return t ? tpNorm(t) : null; };
function rpPlanSicht(B) {
  const s = rpSatz(B), bild = x => ({ n: x.n, bild: rpBild(x.r, x.A) }), wahl = { 50: "Halb und halb", 75: B.T.art === "rasse" ? "Schneller fertig" : `Mehr ${B.N[0]}`, 87: B.T.art === "rasse" ? "Näher am Original" : `Fast ganz ${B.N[0]}` }, cont = tpWuensche(B.T).filter(w => !rpIstGen(w) && w.v[0] !== "!").map(w => { const p = rpPunkt(w, B.R, B.A), cm = Math.round(B.R.reduce((q, r, i) => q + B.A[i] * rpRoh({ k: "groesse", v: 0 }, r), 0)); return { t: w.k === "groesse" ? `Größe: von allein etwa ${cm} cm` : tpZeile(w), st: p >= RP.gut ? "gut" : p >= RP.muss ? "mittel" : "schwer" }; });
  return { R: B.R, namen: B.N, weg: B.weg, wege: B.wege.length > 1 ? B.wege.map(w => ({ w, n: wahl[w], t: w === 50 ? "50 %" : w === 75 ? "75 %" : "87,5 %" })) : [], text: s.t, achtung: s.a, schritte: B.S.map(x => ({ t: x.t, a: bild(x.a), b: bild(x.b), kind: rpBild(x.kind.r, x.kind.A), wort: x.wort, still: x.still, anteil: x.anteil, satz: x.satz, n90: x.n90, q: x.q })), jahre: B.jahre, euro: B.euro, fest: rpFest(B), cont, ohne: B.ohne.map(tpZeile), braucht: B.R.map((r, i) => ({ n: B.N[i], L: rpBraucht(B, i) })) };
}
/* Kurze Zeile für „Meine Rasse“ */
function rpKurz() {
  const P = rpGespeichert(); if (!P) return null; try { const St = rpStand(), B = rpPlan(); if (!B) return null; return { traum: P.traum, n: St ? St.alle ? "Alle Schritte sind geschafft." : `Schritt ${St.i + 1} von ${B.S.length}: ${B.S[St.i].t}` : `${B.S.length} Schritte`, i: St ? St.i : 0, von: B.S.length, pause: !rpHilft() }; } catch (e) { console.error("Rassenplan, Stand:", e); return null; }
}
function rpApp(was, a, b, c) {
  if (!mraFrei()) return { frei: false }; const V = mraAktiv(), P = rpGespeichert(), H = zhHelfer(), m = zhHilft();
  if (was === "start") {
    const id = a && rpTraum(a) ? a : P ? P.traum : (V || mraEntwurf()).traum || (tpListe()[0] || {}).id, T = rpTraum(id) || (P && P.traum === id ? tpNorm(P.T) : null), g = T && tpSteckbrief(T); let schon = null;
    if (T && m) { const h = tpHinweis(T); if (h.art !== "neu") { const innen = h.art === "fast" ? tpVergleich(T).L[0].fehlt : [], gen = tpWuensche(T).filter(rpIstGen).map(tpZeile), f = innen.filter(x => gen.includes(x)); schon = { art: h.art, titel: h.titel, text: h.text, rat: h.art === "fast" ? f.length ? `Dafür brauchst du eine zweite Rasse. Es fehlt eine Anlage: ${mraUnd(f)}.` : "Das kann auch ohne zweite Rasse klappen, wenn du immer die passendsten Fohlen behältst." : h.art === "schon" ? "Du kannst gleich so ein Pferd kaufen." : h.art === "selten" ? "Mit etwas Geduld findest du so ein Pferd." : "", L: h.L.map(x => ({ id: x.id, n: x.n, bild: tpRasseBild(x.id) })) }; } }
    return { frei: true, weg: zhWeg(), info: { ...RP_INFO, weg: ZH_INFO.weg, helfer: ZH_INFO.helfer }, helfer: H ? { n: H.m.name, titel: maTitel(H.m), da: H.da, grund: H.grund } : null, kann: !!rpHilft(), aus: rpKann(m) && !rpHilft(), ab: RP.ab, traeume: tpListe().map(t => ({ id: t.id, n: t.name })), T: T ? { id, n: T.name, bild: tpKartenBild(T), chips: [...(g.rasse ? [{ t: "Rasse: " + g.rasse.n, m: 1 }] : []), ...g.L.map(x => ({ t: x.t, m: x.m }))], rasse: T.rasse || "" } : null, schon, fest: V ? { n: V.name, R: V.gruender, namen: V.gruender.map(mraRN) } : null, plan: P && P.traum === id ? { R: P.R, weg: P.weg, augen: !!P.augen, ...(rpKurz() || {}) } : null, rassen: rassenABC().map(r => ({ id: r.id, n: r.name })) };
  }
  if (was === "kurz") return { frei: true, weg: zhWeg(), traeume: tpListe().length, plan: rpKurz() };
  if (was === "stand") { const St = rpStand(); return St ? { i: St.i, alle: St.alle, fertig: St.fertig } : null; }
  /* Den übernommenen Plan darf man immer lesen, auch wenn der Meister fehlt */
  if (was === "gespeichert") { if (!P || zhWeg() !== "hilfe") return null; const B = rpPlan(); return B ? { ...rpPlanSicht(B), stand: rpApp("stand") } : null; }
  if (!m) return null; const T = rpTraum(a) || (P && P.traum === a ? tpNorm(P.T) : null); if (!T) return null; const Th = zhThemen(m);
  if (was === "vorschlag") { if (V) { const x = rpApp("eigene", a, V.gruender); return { L: x && x.k ? [{ ...x.k, titel: "Deine Gründerrassen" }] : [], text: "Deine Gründerrassen stehen seit der Anmeldung fest. So passen sie zu deinem Traumpferd:", fremd: x ? x.fremd : [], fest: true }; } return rpVorschlag(T, m); }
  if (was === "eigene") { let R = [...new Set(b || [])].filter(r => RASSEN.some(x => x.id === r)); if (T.art === "rasse" && !R.includes(T.rasse) && !V) R = [T.rasse, ...R]; if (R.length < 2 || R.length > EZR.gruender[1]) return { fehler: "Wähle zwei verschiedene Rassen." }; const { W, fremd } = rpKennt(T, Th), x = rpBewerte(T, W, rpOrdne(T, W, R), false); if (x) return { k: rpKarte(T, { ...x, titel: "Deine Idee" }, Th), fremd }; const O = rpOrdne(T, W, R); return { fehler: O.slice(1).every(r => rpDeckbar(O[0], r)) ? "Mit diesen Rassen geht die Gangart nicht." : "Diese Rassen sind zu verschieden groß. Sie dürfen nicht miteinander decken." }; }
  if (!rpHilft()) return { fehler: "Einen ganzen Plan kann nur ein Pferdewirtschaftsmeister machen, der sehr viel über Zucht weiß." };
  if (was === "plan") { if (!Array.isArray(b) || b.length > 3) return { fehler: "Mit mehr als drei Rassen mache ich keinen ganzen Plan. Ich sage dir aber immer den nächsten Schritt." }; const { W } = rpKennt(T, Th), B = rpRechne(T, rpOrdne(T, W, b), c); return B ? rpPlanSicht(B) : { fehler: "Mit diesen Rassen geht das nicht." }; }
  if (was === "pferde") { const B = rpRechne(T, b, c); return B ? { L: rpPassende(B), augen: !!(P && P.augen), plan: !!(P && P.traum === a) } : null; }
  return null;
}
/* Rasseregeln zum Plan: Farbe und Muster „erwünscht“. Verboten wird nur, was sicher nicht vorkommen muss, sonst zählen zu wenige Fohlen */
function rpRegeln(B) {
  const R = mraAusTraum(B.T, B.R).R, l = B.S[B.S.length - 1].q; ["cm"].forEach(k => { if (R[k]) R[k].m = 1; }); [R.bau, R.ch].forEach(o => Object.values(o).forEach(x => { x.m = 1; })); R.disz.m = 1; Object.keys(R.gang).forEach(k => { if (l < .8) R.gang[k] = "gut"; }); if (l < .8) { R.merkmal = ""; [R.farbe, R.muster].forEach(o => Object.keys(o).forEach(k => { if (o[k] === -1 && k !== "schimmel") delete o[k]; })); if (Object.keys(R.muster).length === 1 && R.muster.schimmel === -1) R.muster = {}; } return mraNorm(R, B.R);
}
function rpAkt(was, a, b, c) {
  if (spiel.ansehen) return { fehler: "Beim Ansehen kannst du nichts ändern." }; if (!mraFrei()) return { fehler: "Eine eigene Rasse geht, sobald die Zucht freigeschaltet ist." };
  if (was === "verlassen") { delete spiel.rassePlan; prot("Rassenplan verlassen", {}); speichern(); return { ok: true, text: "Der Plan ist weg. Deine Pferde und Regeln bleiben." }; }
  if (was === "augen") { const P = rpGespeichert(); if (!P) return { fehler: "Übernimm erst den Plan." }; P.augen = !!a; speichern(); return { ok: true, text: a ? "Du bekommst einen Brief, wenn ein passendes Pferd auf den Markt kommt." : "Es kommt kein Brief mehr." }; }
  const T = rpTraum(a), V = mraAktiv(), gleich = R => V && R.every(r => V.gruender.includes(r)); if (!T) return { fehler: "Dieses Traumpferd gibt es nicht mehr." }; if (!zhHilft()) return { fehler: "Gerade hilft dir niemand." };
  if (was === "rassen") { if (V) return { fehler: "Die Gründerrassen stehen seit der Anmeldung fest." }; const E = mraAkt("gruender", b); if (E.fehler) return E; mraAkt("traum", a); return { ok: true, text: "Deine Gründerrassen sind eingetragen." }; }
  if (was === "uebernehmen") {
    if (!rpHilft()) return { fehler: "Dafür brauchst du einen Pferdewirtschaftsmeister, der sehr viel über Zucht weiß." }; const B = Array.isArray(b) && b.length > 1 && b.length < 4 ? rpRechne(T, b, c) : null; if (!B) return { fehler: "Mit diesen Rassen geht das nicht." }; if (V && !gleich(B.R)) return { fehler: `Dein Zuchtversuch hat andere Gründerrassen: ${mraUnd(V.gruender.map(mraRN))}.` };
    if (!V) { const E = mraAkt("gruender", B.R); if (E.fehler) return E; } mraAkt("traum", a); let regeln = false; if (!mraGesperrt(V)) { const E = mraAkt("regeln", rpRegeln(B)); regeln = !E.fehler; } spiel.rassePlan = { traum: a, T: tpSpiegel(T), R: B.R, weg: B.weg, augen: true, tag: spiel.tag }; prot("Rassenplan übernommen", { n: B.R.join("+") }); speichern();
    return { ok: true, text: regeln ? "Der Plan steht. Gründerrassen und Regeln sind ausgefüllt." : "Der Plan steht. Deine Regeln bleiben, wie sie sind." }; }
  return { fehler: "Das ging gerade nicht." };
}
