/* ===== Eigene Rasse (Etappe E1: Unterbau, 25.12.2026) =====
   Auftrag: notizen/plaene/PLAN-EIGENE-RASSE.md. Datei liegt GLEICH im 2D-Ordner und in zuchtstall-app/motor (immer beide ändern). Wird vor dem Spiel geladen, benutzt dessen Tabellen erst beim Aufruf.
   spiel.eigeneRassen = [{ id: "eigen1", name, gruender: [2–4 Rassen], anteil: {rasse: %}, tag, anerkannt: null | Tag, ziel: { bau: {…} } }]
   Pferd im Zuchtversuch: p.zv = { id, gen, a: {Gründerrasse: %} }. p.rasse und p.anteile bleiben bis zur Anerkennung, wie das Spiel sie sonst vergibt – darum ändert sich für Mischlinge
   nichts (Preise, Prüfungen, Vererbung), und bauZiel bleibt der Schnitt der Gründerrassen. Erst ab der Anerkennung (Etappe E5) steht „eigen1“ in p.rasse.
   Eigene Rassen stehen bewusst NICHT in RASSEN, sondern in EZR_RASSEN (rasseById findet beide): Markt, Raritäten, Einsteller und Listen ziehen aus RASSEN und dürfen sie nicht erwischen. */
const EZR_RASSEN = {};   /* Id → Eintrag wie in RASSEN */
const EZR = { min: 12.5, gruender: [2, 4], rueckGen: 2, testsAb: 10, kleinste: .002 };   /* Mindestanteil je Gründerrasse · Anzahl Gründerrassen · Rückkreuzung zählt höchstens als 2. Generation · Krankheiten neu rechnen ab 10 getesteten Pferden */
const ezrIst = id => typeof id === "string" && /^eigen[0-9]+$/.test(id);
const ezrListe = () => (spiel && spiel.eigeneRassen) || [];
const ezrVon = id => ezrListe().find(V => V.id === id) || null;
/* Für rasseById: eigene Rasse oder – wenn der Spielstand sie nicht (mehr) kennt – eine Ersatzrasse, damit nie etwas abstürzt */
function ezrRasse(id) {
  if (!ezrIst(id)) return undefined; if (EZR_RASSEN[id]) return EZR_RASSEN[id];
  const H = RASSEN.find(r => r.id === "hannoveraner") || RASSEN[0]; return { ...H, id, name: "Eigene Rasse", herkunft: "Deutschland", text: "", eigen: true, ersatz: true };
}

/* ---------- Mittelwerte ---------- */
const ezrTeile = V => { const g = V.gruender || [], a = V.anteil || {}, s = g.reduce((x, r) => x + (a[r] || 0), 0); return g.map(r => [r, s > 0 ? (a[r] || 0) / s : 1 / g.length]).sort((x, y) => y[1] - x[1]); };
const ezrRund = x => Math.round(x * 10000) / 10000;
/* Zahl → gewichteter Schnitt, Objekt/Liste aus Zahlen → je Stelle, alles andere → stärkste Gründerrasse. fehlt = Wert einer Rasse ohne Eintrag */
function ezrMitte(L, fehlt = 0) {
  const da = L.filter(([w]) => w != null); if (!da.length) return undefined;
  const v = da[0][0];
  if (typeof v === "number") return ezrRund(L.reduce((s, [w, g]) => s + (typeof w === "number" ? w : fehlt) * g, 0));
  if (Array.isArray(v)) return v.every(x => typeof x === "number") && da.every(([w]) => Array.isArray(w) && w.length === v.length) ? (() => { const G = da.reduce((s, [, g]) => s + g, 0) || 1; return v.map((_, i) => ezrRund(da.reduce((s, [w, g]) => s + w[i] * g, 0) / G)); })() : JSON.parse(JSON.stringify(v));
  if (typeof v === "object") { const o = {}; new Set(da.flatMap(([w]) => Object.keys(w))).forEach(k => { const m = ezrMitte(L.map(([w, g]) => [w ? w[k] : null, g]), fehlt); if (m !== undefined) o[k] = m; }); return o; }
  return v;
}
/* Tabellen des Spiels: [Zugriff, Art, Wert ohne Eintrag]. Die Zugriffe laufen erst beim Aufruf; ist eine Tabelle beim Laden noch nicht da, wird sie am Skriptende nachgeholt.
   mitte = Schnitt nach Anteil · stark = von der stärksten Gründerrasse · liste = Rasse steht in einer Aufzählung (ab der Hälfte des Blutes) */
const EZR_TAB = [
  [() => KOPF_REAL, "mitte"], [() => PROFIL, "mitte"], [() => OHR_RASSE, "mitte"], [() => KOPFFORM_RASSE, "stark"], [() => ZUCHT_GRUPPE, "stark"],
  [() => RASSE_GENE, "mitte"], [() => SW_ALLEL, "mitte"], [() => G2_ANTEIL, "mitte"], [() => ND1, "mitte", () => ND1_SONST], [() => DMRT3, "mitte"], [() => W20_RASSE, "mitte"],
  [() => WEISS_RASSE, "mitte"], [() => BEIN_PLUS, "mitte"], [() => PANGARE_RASSE, "mitte", () => PANGARE_SONST], [() => ZEBRA_RASSE, "mitte"], [() => MUSTER_RASSE, "mitte"],
  [() => BIRD_RASSE, "mitte", () => BIRD_SONST], [() => BRINDLE_RASSE, "mitte"], [() => BENDOR_RASSE, "mitte"], [() => KOPF_NEIGUNG, "stark"],
  [() => BAU_GRUPPE, "stark"], [() => KRUPPE_MITTEL, "mitte"], [() => BAU, "mitte", () => 1.35], [() => HUF_RASSE, "mitte", () => 50],
  [() => RASSE_PREIS, "mitte", () => RASSE_PREIS_BEZUG], [() => GESCHLECHT_PREIS, "mitte", () => 1], [() => SELTEN_MERKMAL_RASSE, "mitte"], [() => SELTEN_SCHWELLE, "mitte"], [() => POP_MITTEL, "mitte", () => 7.7],
  [() => BAU_RUECKEN, "mitte", () => .4], [() => BAU_HUFROLLE, "mitte", () => .4], [() => BAU_SPAT, "mitte", () => .7], [() => BAU_SEHNE, "mitte", () => 1], [() => BAU_RENNEN, "mitte"], [() => BAU_BRUCH, "mitte", () => .15], [() => BAU_STEIN, "mitte", () => .5],
  [() => LEICHTFUTTRIG, "liste"], [() => SCHWERFUTTRIG, "liste"], [() => BEHANG, "liste"], [() => REIT_STARK, "liste"], [() => REIT_SCHMAL, "liste"], [() => SB_KALT, "liste"], [() => DS_KALT, "liste"]
];
const ezrHol = f => { try { return f(); } catch (e) { if (e instanceof ReferenceError) return null; throw e; } };   /* null = beim Laden noch nicht angelegt */

/* ---------- Ein- und Austragen ---------- */
const EZR_WEG = [];   /* was eingetragen wurde: Funktionen, die es wieder entfernen */
function ezrSetzen(T, id, wert) { if (!T || wert === undefined) return; T[id] = wert; EZR_WEG.push(() => { delete T[id]; }); }
function ezrAustragen() {
  while (EZR_WEG.length) EZR_WEG.pop()();
  Object.keys(EZR_RASSEN).forEach(id => delete EZR_RASSEN[id]);
  const Z = ezrHol(() => bauZielCache); if (Z) Object.keys(Z).forEach(k => { if (/eigen[0-9]/.test(k)) delete Z[k]; });
  const F = ezrHol(() => FARBE_ANTEIL); if (F) Object.keys(F).forEach(k => { if (/^eigen[0-9]/.test(k)) delete F[k]; });
}
function ezrName(V) { return V.anerkannt ? V.name : `Zuchtversuch ${V.name}`; }
function ezrRasseBauen(V) {
  const T = ezrTeile(V).map(([r, g]) => [RASSEN.find(x => x.id === r), g]).filter(([R]) => R); if (!T.length) return null;
  const k = ezrMitte(T.map(([R, g]) => [R.k, g])), h = ezrMitte(T.map(([R, g]) => [R.h, g])).map(Math.round);
  return { id: V.id, name: ezrName(V), herkunft: "Deutschland", h, text: V.anerkannt ? aneText(V) : `Gezüchtet aus ${T.map(([R]) => R.name).join(", ")}.`, farben: [...new Set(T.flatMap(([R]) => R.farben))], k, eigen: true };
}
function ezrEintragenEine(V) {
  const id = V.id, T = ezrTeile(V), R = ezrRasseBauen(V); if (!R) return; EZR_RASSEN[id] = R;
  EZR_TAB.forEach(([hol, art, sonst]) => {
    const X = ezrHol(hol); if (!X) return;
    if (art === "liste") { if (T.reduce((s, [r, g]) => s + (X.includes(r) ? g : 0), 0) >= .5) { X.push(id); EZR_WEG.push(() => { const i = X.indexOf(id); if (i >= 0) X.splice(i, 1); }); } return; }
    if (art === "stark") { ezrSetzen(X, id, X[T[0][0]] === undefined ? undefined : JSON.parse(JSON.stringify(X[T[0][0]]))); return; }
    const f = sonst ? ezrHol(sonst) : 0; ezrSetzen(X, id, ezrMitte(T.map(([r, g]) => [X[r], g]), f == null ? 0 : f));
  });
  ezrSetzen(FREMDBLUT, id, (T[1] || T[0])[0]);
  ezrSetzen(ezrHol(() => VEREDELUNG), id, []);
  /* Zuchtziel: im Zuchtversuch immer der Schnitt der Gründerrassen, das Wunschziel gilt erst ab der Anerkennung (sonst züchtet sich die Rasse über bauErben von allein) */
  if (ezrHol(() => BAU_EINZEL) && ezrHol(() => BAU_GRUPPEN)) {
    const B = ezrHol(() => BAU_KEYS_NEU) ? ezrMitte(T.map(([r, g]) => [bauZielRasse(r), g])) : null;
    if (B) ezrSetzen(BAU_EINZEL, id, V.anerkannt && V.ziel && V.ziel.bau ? { ...B, ...V.ziel.bau } : B);
  }
  /* Krankheiten: nur, was die Gründerrassen mitbringen – nie etwas Neues */
  const E = ezrHol(() => ERBKRANK), W = ezrHol(() => VERANLAGUNG), echt = E ? ezrErbEcht(V) : null;
  if (E) Object.entries(E).forEach(([k, K]) => { const m = ezrMitte(T.map(([r, g]) => [K.rassen[r], g])); if (m > 0) ezrSetzen(K.rassen, id, echt ? Math.max(EZR.kleinste, echt[k] || 0) : m); });
  if (W) Object.values(W).forEach(K => ezrSetzen(K.rassen, id, ezrMitte(T.map(([r, g]) => [K.rassen[r], g]), K.sonst || 0)));
  /* Zuchtbuch und Körung: Grundgerüst, die Einzelheiten der anerkannten Rasse setzt aneTabellen (anerkennung.js). Kein Verein (MITGLIED), bis es ihn gibt. */
  ezrSetzen(ezrHol(() => VERBAND), id, { v: `Zuchtverband ${V.name}`, sys: "noten", eigen: true, stufen: [{ n: "Stutbuch I", f: "gold", ab: 7, min: 5, gen: "eltern" }, { n: "Stutbuch II", f: "silber", ab: 6, gen: "eltern" }, { n: "Vorbuch", f: "gruen" }] });
  const H = ezrHol(() => HENGST);
  if (H) { const q = T.map(([r]) => H[r]).find(x => x && x.sys === "koer") || H.hannoveraner, n = JSON.parse(JSON.stringify(q)); n.gentest = { pflicht: [], empf: [] }; n.eigen = true; ezrSetzen(H, id, n); }
  if (V.anerkannt) aneTabellen(V, T);   /* anerkennung.js */
}
/* Alles auf den Stand des geladenen Spiels bringen. Beliebig oft aufrufbar: nach dem Laden, am Skriptende, bei jedem Wechsel des Spielstands */
function ezrAbgleich() { ezrAustragen(); ezrListe().forEach(V => { try { ezrEintragenEine(V); } catch (e) { console.error("Eigene Rasse:", e); } }); }

/* Anteil der Träger aus den echten, getesteten Pferden der Rasse (ab EZR.testsAb), sonst null = Mittel der Gründerrassen */
function ezrErbEcht(V) {
  if (!ezrHol(() => testGemacht) || !ezrHol(() => alleEigenenPferde)) return null;
  let L; try { L = alleEigenenPferde().map(x => x.p).filter(p => p && p.erb && (p.rasse === V.id || (p.zv && p.zv.id === V.id)) && testGemacht(p, "krank")); } catch (e) { return null; }   /* beim Laden noch nicht möglich */
  if (L.length < EZR.testsAb) return null;
  return Object.fromEntries(Object.keys(ERBKRANK).map(k => [k, L.filter(p => p.erb[k] > 0).length / L.length]));
}

/* ---------- Zuchtversuch: Generation und Anteile aus dem Stammbaum ---------- */
/* Verzeichnis aller bekannten Pferde nach Lebensnummer (für Vorfahren, die weiter zurückliegen als der Stammbaum) */
function ezrPool() { const M = new Map(); try { pferdePool().forEach(({ p }) => { if (p && p.nr && !M.has(p.nr)) M.set(p.nr, p); }); } catch (e) { console.error("Eigene Rasse, Pferdeliste:", e); } return M; }
/* Lage eines Pferdes zu den Gründerrassen G: null = passt nicht, sonst { gen, a }. Gründer (reines Pferd) = 0; Fohlen = 1 + höhere Generation der Eltern;
   mit einem Gründer als Elternteil höchstens 2. Zugekaufte Mischlinge zählen nach ihrem Stammbaum, aber auch höchstens als 2, denn ihre Eltern waren nie im Zuchtversuch (selbst gesetzt). */
function ezrLage(p, G, pool, merk = new Map(), vid = null) {
  const kinderVon = (Q, k) => { const A = Q.ahnen, e = k ? AHN_ELTERN[k] : ["vater", "mutter"]; return A && e && A[e[0]] && A[e[1]] ? e : null; };
  const lauf = (Q, k, tief) => {
    const x0 = k ? Q.ahnen[k] : Q, nr = x0.nr, echt = k && nr ? pool.get(nr) : null;
    if (nr && merk.has(nr)) return merk.get(nr);
    let x = x0; if (echt && echt !== Q && echt.ahnen && !echt.ahnenUnvollst) { Q = echt; k = null; x = echt; }
    const L = tief > 40 ? null : rechne(Q, k, x, tief); if (nr) merk.set(nr, L); return L;
  };
  const rechne = (Q, k, x, tief) => {
    const eig = vid && x.rasse === vid; if (eig && x.zv && x.zv.id === vid) return { gen: x.zv.gen, a: { ...x.zv.a } };   /* anerkannte Rasse (E5): steht am Pferd */
    const n = normAnteile(x.anteile || { [x.rasse]: 100 }), ks = Object.keys(n), gez = !!(x.herkunft || x.zg);   /* gez = im Spiel geboren */
    if (ks.length === 1 && !eig) return G.includes(ks[0]) ? { gen: 0, a: { [ks[0]]: 100 } } : null;
    if (!gez && G.includes(x.rasse) && reinAnteil(n, x.rasse) >= 100) return { gen: 0, a: { [x.rasse]: 100 } };   /* reines Zuchtbuchpferd mit erlaubter Veredelung */
    if (!gez && ks.some(r => r !== vid && !G.includes(r))) return null;
    const e = kinderVon(Q, k);
    if (!e) return eig ? { gen: 3, a: { ...(ezrVon(vid) || {}).anteil } } : x.zv && x.zv.id === vid ? { gen: x.zv.gen, a: { ...x.zv.a } } : ks.every(r => G.includes(r)) ? { gen: 1, a: { ...n } } : null;   /* Stammbaum zu Ende: mindestens 1. Generation */
    const v = lauf(Q, e[0], tief + 1), m = lauf(Q, e[1], tief + 1); if (!v || !m) return null;
    const a = {}; [v, m].forEach(E => Object.entries(E.a).forEach(([r, w]) => { a[r] = (a[r] || 0) + w / 2; }));
    if (Object.keys(a).length === 1) return { gen: 0, a };
    let gen = 1 + Math.max(v.gen, m.gen); if (!v.gen || !m.gen || !gez) gen = Math.min(gen, EZR.rueckGen);
    Object.keys(a).forEach(r => { a[r] = Math.round(a[r] * 100) / 100; });
    return { gen, a };
  };
  return lauf(p, null, 0);
}
/* Gründerrassen, die bei diesem Pferd unter dem Mindestanteil liegen (für Hinweise ab E2/E3) */
const ezrZuWenig = (V, a) => V.gruender.filter(r => (a[r] || 0) < EZR.min);
/* Kennzeichen an einem Pferd setzen oder entfernen. Wer schon zu einem Zuchtversuch gehört, bleibt dort, solange es passt */
function ezrKennzeichnen(p, pool, merk) {
  if (!p || ezrIst(p.rasse)) return;
  const L = ezrListe().filter(V => !V.anerkannt && !V.aufgegeben); L.sort((x, y) => (p.zv && p.zv.id === y.id ? 1 : 0) - (p.zv && p.zv.id === x.id ? 1 : 0));
  for (const V of L) { let M = merk && merk[V.id]; if (merk && !M) M = merk[V.id] = new Map(); const l = ezrLage(p, V.gruender, pool, M || new Map(), V.id); if (l && l.gen >= 1) { p.zv = { id: V.id, gen: l.gen, a: l.a }; return; } }
  if (p.zv) delete p.zv;
}
/* Pferde auf allen Höfen */
const ezrAllePferde = () => { try { return alleHoefePferde(); } catch (e) { return alleEigenenPferde(); } };
/* Alle eigenen Pferde neu kennzeichnen (Anmeldung, Laden, Jahreszeit) */
function ezrNachtragen() {
  const alle = ezrAllePferde(); if (!ezrListe().length) { alle.forEach(({ p }) => { if (p && p.zv) delete p.zv; }); return; }
  const pool = ezrPool(), merk = {}; alle.forEach(({ p }) => { if (p && !p.einsteller) ezrKennzeichnen(p, pool, merk); });
}
function ezrGeburt(f, M) { try { aneFohlen(f); } catch (e) { console.error("Eigene Rasse, Fohlen:", e); } if (M.einsteller || mrzBau) return;   /* mrzBau: Pferd eines anderen Züchters (zuechter.js) */ try { if (ezrListe().length) ezrKennzeichnen(f, ezrPool(), {}); mraGeburt(f); } catch (e) { console.error("Zuchtversuch:", e); } }   /* mraGeburt (meinerasse.js): Zuchtbuch bzw. Hinweis auf die Anmeldung */
/* Tatsächliche Anteile der Gründerrassen: Schnitt der Pferde der höchsten Generation; solange eine Rasse fehlt, alle gleich */
function ezrAnteilNeu(V) {
  const L = ezrAllePferde().map(x => x.p).filter(p => p && p.zv && p.zv.id === V.id), g = Math.max(0, ...L.map(p => p.zv.gen)), O = L.filter(p => p.zv.gen === g), a = {};
  V.gruender.forEach(r => { a[r] = O.length ? O.reduce((s, p) => s + (p.zv.a[r] || 0), 0) / O.length : 0; });
  const s = Object.values(a).reduce((x, y) => x + y, 0); V.anteil = Object.fromEntries(V.gruender.map(r => [r, s && V.gruender.every(q => a[q] > 0) ? Math.round(a[r] / s * 10000) / 100 : Math.round(10000 / V.gruender.length) / 100]));
}
/* Zuchtversuch anmelden (Oberfläche und Prüfungen: meinerasse.js, mraAkt). Gibt den Eintrag zurück oder einen Text, warum es nicht geht */
function ezrAnmelden(name, gruender, mehr = {}) {
  const g = [...new Set(gruender || [])], n = String(name || "").trim();
  if (!n) return "Bitte gib deiner Rasse einen Namen."; if (g.length < EZR.gruender[0] || g.length > EZR.gruender[1]) return "Eine neue Rasse braucht 2 bis 4 Gründerrassen."; if (g.some(r => !RASSEN.find(x => x.id === r))) return "Diese Gründerrasse gibt es nicht.";
  const nr = (spiel.eigenRasseNr = (spiel.eigenRasseNr || 0) + 1), V = { ...mehr, id: "eigen" + nr, name: n, gruender: g, tag: spiel.tag || 1, anerkannt: null };   /* Nummern werden nie wieder vergeben, auch nicht nach dem Aufgeben */
  (spiel.eigeneRassen = spiel.eigeneRassen || []).push(V); ezrNachtragen(); ezrAnteilNeu(V); ezrAbgleich(); return V;
}
/* Aufgeben: die Pferde bleiben normale Mischlinge */
function ezrAufgeben(id) { const V = ezrVon(id); if (!V || V.anerkannt) return false; spiel.eigeneRassen = ezrListe().filter(x => x !== V); ezrNachtragen(); ezrAbgleich(); return true; }
/* Am Skriptende und zu jeder Jahreszeit: Tabellen und Kennzeichen auffrischen */
function ezrAuffrischen() { if (ezrListe().length) { ezrNachtragen(); ezrListe().forEach(V => { if (!V.anerkannt) ezrAnteilNeu(V); }); } ezrAbgleich(); }
