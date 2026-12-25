/* Sattler (Coding-Auftrag Nr. 18, 25.12.2026; Plan notizen/plaene/PLAN-SATTLER.md): Termin, Diagnose, Rechnung, Werkstatt, Nähen, Gebrauchtes, Maßsattel.
   GLEICH im 2D-Spiel und in zuchtstall-app/motor (immer beide ändern). Wird nach ausruestung.js geladen und greift erst beim Aufruf auf das Spiel zu.
   Preise nach echten Preislisten (Quellen im Plan); alles mit „selbst gesetzt“ ist ein Startwert ohne Beleg. */
const AR_SATTLER = {
  anfahrt: 40, kontrolle: 80, polster: 120, weite: 190, pad: 90, baum_west: 350, fuellung: 250, fell: 300, baum_neu: 690, baum_neu_west: 1200, leder: 45, stoff: 25, leih: 130,
  nachlass: 30, abPferd: 4, tage: 2,                       /* 30 € je weiterem Sattel desselben Pferdes oder ab dem vierten Pferd am Tag */
  wochen: 2, wochenBaum: 4,                                /* Werkstattzeit in echten Wochen (wochenTage) */
  knappKraft: 12, pruefJahre: 2, wissen: 50,               /* selbst gesetzt; Erinnerung alle zwei Jahre (Dome) */
  frisch: { plus: 20, max: 85, ab: 65, jahre: 3 }, naht: { plus: 30, max: 85, ab: 60 },   /* selbst gesetzt */
  bruchSturz: .05, bruch: [[50, .02], [25, .005]],         /* selbst gesetzt: Klasse „einfach“ unter Zustand 50, „gut“ unter 25, je Jahreszeit mit Nutzung */
  gebraucht: 2, anpassen: 120,                             /* Angebote je Jahreszeit (selbst gesetzt), Aufpreis für das Anpassen */
  mass: { preis: 6000, western: 8000, wert: .4, wohl: 1.5, ruecken: .7, rueckfall: .5, turnier: 1.02, jahre: 2, alter: 22 }
};
const AR_ARBEIT = { kontrolle: "Kontrolle", polster: "Aufpolstern", weite: "Weite einstellen und aufpolstern", pad: "Ausgleich mit Korrekturpad", baum_west: "Passform am Baum ändern", fuellung: "Kissen neu füllen", fell: "Lammfell erneuern", baum_neu: "Neuer Sattelbaum", baum_neu_west: "Neuer Sattelbaum", leder: "Leder nähen", stoff: "Stoff nähen", leih: "Leihsattel", gebr: "Gebrauchter Sattel, angepasst", mass: "Maßsattel: messen und Anzahlung" };
const AR_WERK = ["baum_west", "fuellung", "fell", "baum_neu", "baum_neu_west"], AR_PASSARBEIT = ["kontrolle", "polster", "weite", "pad"];
const AR_NAHT = { leder: ["trense", "martingal", "kappzaum", "longiergurt", "ausbinder"], stoff: ["halfter", "schabracke", "abschwitz", "regen", "winter", "fliegendecke", "ekzem", "fliegenmaske", "fressbremse", "gamaschen", "transport", "longe", "doppellonge"] };
const AR_GRUND_KURZ = { neu: "noch nie an dieses Pferd angepasst", fz: "Pferd hat zu- oder abgenommen", kraft: "Muskeln haben sich verändert", pause: "lange Pause", fohlen: "nach dem Fohlen", wuchs: "Pferd ist gewachsen", ruecken: "der Rücken schmerzt durch den Sattel" };
const arWest = x => AR_SATTEL[x.s].gr === "western";
const arMassFuer = (p, x) => !!x && !!x.mass && x.mass === p.id;
const arWerkTage = a => wochenTage(/^baum_neu/.test(a) ? AR_SATTLER.wochenBaum : AR_SATTLER.wochen);
/* Lebt das Pferd noch bei dir (auch außer Haus oder auf einem anderen Hof)? */
function arLebt(pid) { let p = null; jedenHof(() => { const x = alleEigenenPferde().find(y => y.p && y.p.id === pid && y.ort !== "Gnadenhof"); if (x && !spiel.boxen.some(b => b.tot && b.pferd === x.p)) p = x.p; }); return p; }
const arRueckenKrank = p => befundListe(p).filter(b => ["rueckenschmerz", "kissing", "wirbelarthrose"].includes(b.art) && !imInkub(b));
const arSattelSchmerz = p => befundListe(p).filter(b => b.art === "rueckenschmerz" && !imInkub(b) && rUVon(b) === "sattel" && !(p.sattelAngepasst >= b.seit));
/* Nachricht über einen Befund: nur, was schon jemand bemerkt hat */
const arSchmerzBekannt = p => arSattelSchmerz(p).some(b => b.bemerkt || b.diagnose);

/* ---------- Welche Arbeit ist nötig? ---------- */
function arDiagnose(p, x) {
  const A = (arbeit, grund, text) => ({ arbeit, n: AR_ARBEIT[arbeit], preis: AR_SATTLER[arbeit], ort: AR_WERK.includes(arbeit) ? "werk" : "hof", tage: AR_WERK.includes(arbeit) ? arWerkTage(arbeit) : 0, grund, text: text || "" }), west = arWest(x);
  if (x.werk) return null;
  if (x.baum) return A(west ? "baum_neu_west" : "baum_neu", "Sattelbaum gebrochen", x.kl ? "Danach hält der Baum wieder dauerhaft." : "Bei einem einfachen Sattel lohnt sich das kaum. Ein anderer Sattel ist günstiger.");
  if (!x.pass) {
    const d = x.gr == null ? 0 : Math.abs(x.gr - arGr(p));
    if (d >= 2) return { arbeit: null, grund: `Größe ${AR_GR[x.gr]}, ${p.name} braucht ${AR_GR[arGr(p)]}`, text: "Der Unterschied ist zu groß. Hier hilft nur ein anderer Sattel." };
    if (!west) return A("weite", AR_GRUND_KURZ.neu); return d ? A("baum_west", `eine Größe daneben (${AR_GR[x.gr]})`, "Teuer. Oft ist es besser, ihn zu verkaufen und einen passenden zu nehmen.") : A("pad", AR_GRUND_KURZ.neu);
  }
  const g = x.pass.weg, dick = Math.abs(futterZustand(p) - x.pass.fz) >= 3;
  if (g) {
    if (west) return x.pad || g === "wuchs" || dick ? A("baum_west", AR_GRUND_KURZ[g], "Ein Westernsattel hat keine Polster. Oft ist es besser, ihn zu verkaufen.") : A("pad", AR_GRUND_KURZ[g]);
    return A(g === "wuchs" || dick ? "weite" : "polster", AR_GRUND_KURZ[g]);
  }
  if (arSchmerzBekannt(p) && x === arZuletzt(p)) return A(west ? "pad" : "polster", AR_GRUND_KURZ.ruecken);
  return null;
}
const arZuletzt = p => ((p.ausr && p.ausr.saettel) || []).filter(x => !x.werk && !x.baum && x.zu > 0).sort((a, b) => (b.nutz || 0) - (a.nutz || 0))[0] || null;
/* passt noch, aber knapp */
function arKnapp(p, x) { if (!arPasst(x) || x.werk) return false; const M = arMass(p); return Math.abs(M.fz - x.pass.fz) === 1 || Math.abs(M.kraft - x.pass.kraft) >= AR_SATTLER.knappKraft; }
const arRiss = x => !x.baum && !x.baumNeu && !x.mass && x.kl < 2 && x.zu < AR_SATTLER.bruch[x.kl][0];
/* Auffrischen: Kissen neu füllen, bei Westernsätteln das Lammfell. Gibt null oder die Arbeit mit Nutzen zurück. */
function arFrisch(x) {
  const F = AR_SATTLER.frisch, west = arWest(x); if (x.werk || x.baum || !(x.zu >= 1 && x.zu <= F.ab) || (west && !x.kl) || (x.aufTag != null && spiel.tag - x.aufTag < F.jahre * 4 * tpj())) return null;
  const arbeit = west ? "fell" : "fuellung", plus = Math.min(F.max, x.zu + F.plus) - x.zu, wert = Math.round(arPreis(x) * plus / 100);
  return { arbeit, n: AR_ARBEIT[arbeit], preis: AR_SATTLER[arbeit], tage: arWerkTage(arbeit), plus: Math.round(plus), wert, lohnt: wert > AR_SATTLER[arbeit] };
}
/* Nähen: Halfter, Decken, Trensen … */
function arNaht(x) {
  const N = AR_SATTLER.naht, art = AR_NAHT.leder.includes(x.k) ? "leder" : AR_NAHT.stoff.includes(x.k) ? "stoff" : ""; if (!art || x.rep || !(x.zu >= 1 && x.zu <= N.ab)) return null;
  const plus = Math.min(N.max, x.zu + N.plus) - x.zu, neu = arPreis(x), wert = Math.round(neu * plus / 100), preis = AR_SATTLER[art];
  return { arbeit: art, n: AR_ARBEIT[art], preis, plus: Math.round(plus), wert, lohnt: wert > preis, txt: neu <= preis ? "neu ist günstiger" : wert > preis ? "lohnt sich" : "lohnt sich kaum" };
}

/* ---------- Bestellen ---------- */
const arTermin = () => arHof().sattlerTermin || null;
const arWannTxt = t => { const d = t - spiel.tag; return d <= 0 ? "heute" : d === 1 ? "morgen" : d === 2 ? "übermorgen" : `in ${d} Tagen`; };
const arTeilSuche = id => { const N = arNimm(id); return N ? N.x : null; };
/* Nachlass: weiterer Sattel desselben Pferdes oder ab dem vierten Pferd, nie beides, nur Arbeiten an der Passform */
function arNachlass(L) {
  const pf = []; L.forEach(a => { a.preis = a.basis; if (!AR_PASSARBEIT.includes(a.arbeit)) return; const i = pf.indexOf(a.pid); if (i < 0) pf.push(a.pid); if (i >= 0 || pf.length >= AR_SATTLER.abPferd) a.preis = Math.max(0, a.basis - AR_SATTLER.nachlass); }); return L;
}
/* Ein Wunsch aus dem Fenster → geprüfter Auftrag (oder Fehlertext) */
function arAuftrag(w) {
  const p = w.pid ? arFinde(w.pid) : null, S = AR_SATTLER, auf = (arbeit, basis, mehr) => ({ arbeit, basis, preis: basis, pid: p ? p.id : null, name: p ? p.name : "", ...mehr });
  if (w.arbeit === "leder" || w.arbeit === "stoff") { const x = arTeilSuche(w.sid), N = x && x.k ? arNaht(x) : null; return N && N.arbeit === w.arbeit ? { arbeit: w.arbeit, basis: N.preis, preis: N.preis, pid: null, sid: w.sid, name: arName(x) } : "Das lässt sich nicht nähen."; }
  if (!p) return "Das Pferd ist nicht da."; if (p.klinik) return `${p.name} ist in der Klinik.`;
  if (w.arbeit === "gebr") { const g = arSattlerAngebote().find(y => y.id === w.sid); if (!g) return "Dieser Sattel ist schon weg."; if (g.gr !== arGr(p)) return `Der Sattel hat Größe ${AR_GR[g.gr]}, ${p.name} braucht ${AR_GR[arGr(p)]}.`; return auf("gebr", g.preis, { sid: g.id, x: { s: g.s, kl: g.kl, zu: g.zu, gr: g.gr } }); }
  if (w.arbeit === "mass") { const A = AR_SATTEL[w.sid]; if (!A || w.sid === "renn") return "Diesen Sattel gibt es nicht nach Maß."; if (alterJZ(p) < S.mass.alter) return `${p.name} wächst noch. Ein Maßsattel lohnt sich erst mit fünfeinhalb Jahren.`; if (arMassListe().some(m => m.pid === p.id && m.s === w.sid)) return "Dieser Maßsattel ist schon bestellt."; const pr = A.gr === "western" ? S.mass.western : S.mass.preis; return auf("mass", pr / 2, { sid: w.sid, ganz: pr }); }
  const x = ((p.ausr && p.ausr.saettel) || []).find(y => y.id === w.sid); if (!x) return "Der Sattel ist nicht mehr da."; if (x.werk) return "Der Sattel ist gerade beim Sattler.";
  if (w.arbeit === "kontrolle") return auf("kontrolle", S.kontrolle, { sid: x.id, ...(w.knapp ? { knapp: 1 } : {}) });
  if (w.arbeit === "fuellung" || w.arbeit === "fell") { const F = arFrisch(x); return F && F.arbeit === w.arbeit ? auf(F.arbeit, F.preis, { sid: x.id, ...(w.leih ? { leih: 1 } : {}) }) : "Das geht bei diesem Sattel gerade nicht."; }
  const D = arDiagnose(p, x); if (!D) return "Dieser Sattel passt."; if (!D.arbeit) return `Den Sattel kann der Sattler nicht anpassen: ${D.grund}.`; if (w.arbeit && w.arbeit !== D.arbeit) return "Hier ist inzwischen eine andere Arbeit nötig."; return auf(D.arbeit, D.preis, { sid: x.id, ...(D.ort === "werk" && w.leih ? { leih: 1 } : {}) });
}
const arDoppelt = (L, a) => L.some(y => y.sid === a.sid && y.arbeit === a.arbeit && y.pid === a.pid) || (a.arbeit !== "gebr" && a.arbeit !== "mass" && L.some(y => y.pid === a.pid && y.sid === a.sid));
function arSammeln(W) { const L = [], F = []; const alt = ((arTermin() || {}).auftraege || []); (W || []).forEach(w => { const a = arAuftrag(w); if (typeof a === "string") F.push(a); else if (arDoppelt([...alt, ...L], a)) F.push("Das ist schon bestellt."); else L.push(a); }); return { L, F, alt }; }
const arSumme = L => L.reduce((a, x) => a + x.preis + (x.leih ? AR_SATTLER.leih : 0), 0);
/* Vorschau: Summe mit Anfahrt und Nachlass, ohne etwas zu bestellen */
function arSattlerVorschau(W) {
  const { L, F, alt } = arSammeln(W), alle = arNachlass([...alt.map(a => ({ ...a })), ...L]), neu = arSumme(alle) - arSumme(alt), nach = alle.reduce((a, x) => a + x.basis - x.preis, 0);
  return { n: L.length, fehler: F[0] || "", neu, anfahrt: alt.length ? 0 : AR_SATTLER.anfahrt, nachlass: nach, summe: L.length ? neu + (alt.length ? 0 : AR_SATTLER.anfahrt) : 0, wann: arWannTxt(arTermin() ? arTermin().tag : spiel.tag + AR_SATTLER.tage) };
}
function arSattlerBestellen(W, von) {
  if (spiel.ansehen) return arFehlt("Du siehst dir das Spiel nur an."); const V = arSattlerVorschau(W); if (!V.n) return arFehlt(V.fehler || "Nichts ausgewählt.");
  if (!von && !arZahlbar(V.summe)) return arFehlt("Dafür reicht das Geld nicht.");
  const { L } = arSammeln(W), H = arHof(), T = H.sattlerTermin = H.sattlerTermin || { tag: spiel.tag + AR_SATTLER.tage, auftraege: [] };
  L.forEach(a => { if (a.arbeit === "gebr") H.sgeb.weg.push(a.sid); }); T.auftraege.push(...L); arNachlass(T.auftraege); if (von) T.von = von; prot("Sattler bestellt", { x: String(L.length), b: -V.summe }); try { tippMerken("sattler"); } catch (e) { } speichern();
  return { ok: true, text: `Der Sattler kommt ${arWannTxt(T.tag)}. ${L.some(a => ["polster", "weite", "pad", "baum_west"].includes(a.arbeit)) ? "Bis dahin drückt der Sattel weiter, also besser noch nicht reiten. " : ""}Die Rechnung über etwa ${fmt(arSumme(T.auftraege) + AR_SATTLER.anfahrt)} kommt danach per Brief.` };
}
/* i = Nummer des Auftrags, ohne i = ganzer Termin. Kostenlos. */
function arSattlerAbsagen(i) {
  if (spiel.ansehen) return arFehlt("Du siehst dir das Spiel nur an."); const H = arHof(), T = H.sattlerTermin; if (!T) return arFehlt("Es gibt keinen Termin."); const weg = i == null ? T.auftraege.splice(0) : T.auftraege.splice(+i, 1); if (!weg.length) return arFehlt("Das ist nicht mehr da.");
  weg.forEach(a => { if (a.arbeit === "gebr" && H.sgeb) H.sgeb.weg = H.sgeb.weg.filter(y => y !== a.sid); }); if (!T.auftraege.length) delete H.sattlerTermin; else arNachlass(T.auftraege); speichern();
  return { ok: true, text: T.auftraege.length ? "Der Auftrag ist abgesagt." : "Der Termin mit dem Sattler ist abgesagt. Das kostet nichts." };
}
/* Kurzer Weg für ein Pferd (Box, Rückenkarte): bestellt alles, was nötig ist */
const arNoetig = p => ((p.ausr && p.ausr.saettel) || []).map(x => ({ x, D: arDiagnose(p, x) })).filter(y => y.D && y.D.arbeit && !/^baum_neu/.test(y.D.arbeit) && !(((arTermin() || {}).auftraege || []).some(a => a.pid === p.id && a.sid === y.x.id)));
function arSattler(pid) {
  if (spiel.ansehen) return arFehlt("Du siehst dir das Spiel nur an."); const p = arFinde(pid); if (!p) return arFehlt("Das Pferd ist nicht da."); if (!(p.ausr && p.ausr.saettel && p.ausr.saettel.length)) return arFehlt(`${p.name} hat noch keinen Sattel.`);
  const N = arNoetig(p); if (!N.length) { const T = arTermin(); return arFehlt(T && T.auftraege.some(a => a.pid === pid) ? `Der Sattler ist schon bestellt und kommt ${arWannTxt(T.tag)}.` : p.ausr.saettel.some(x => { const D = arDiagnose(p, x); return D && !D.arbeit; }) ? "Diesen Sattel kann der Sattler nicht anpassen. Die Größe passt nicht." : "Alle Sättel passen."); }
  return arSattlerBestellen(N.map(y => ({ pid, sid: y.x.id, arbeit: y.D.arbeit })));
}
/* Grund und Preis vor dem Ja (2D-Dialog bei Rückenkrankheiten) */
function arSattlerFrage(p) {
  const N = arNoetig(p), T = arTermin(); if (!N.length) return ""; const V = arSattlerVorschau(N.map(y => ({ pid: p.id, sid: y.x.id, arbeit: y.D.arbeit })));
  return `<ul>${N.map(y => `<li><b>${esc(arName(y.x))}</b>: ${esc(y.D.grund)} – ${esc(y.D.n)} ${fmt(y.D.preis)}${y.D.ort === "werk" ? ` (${tageTxt2(y.D.tage)} Werkstatt)` : ""}</li>`).join("")}</ul><p>${T ? "Er kommt ohnehin, keine neue Anfahrt." : `Dazu ${fmt(AR_SATTLER.anfahrt)} Anfahrt.`} Zusammen <b>${fmt(V.summe)}</b>. Er kommt ${V.wann}, bis dahin drückt der Sattel weiter.</p>`;
}

function arSattlerDialog(p, nach) {
  const t = arSattlerFrage(p), T = arTermin(); if (!t) { const R = arSattler(p.id); return dialog(`<h3>🪡 Sattler</h3><p>${esc(R.fehler || R.text)}</p>`, [["OK", nach]]); }
  dialog(`<h3>🪡 Sattler ${T ? "dazubestellen" : "bestellen"}?</h3>${t}`, [["Ja, bestellen", () => { const R = arSattler(p.id); dialog(`<h3>🪡 Sattler</h3><p>${esc(R.fehler || R.text)}</p>`, [["OK", nach]]); }], ["Nein", null, "zweit"]]);
}

/* ---------- Der Sattler ist da ---------- */
const AR_DRUCK = ["scharf begrenzte trockene Stellen im nassen Fell", "einzelne weiße und abgebrochene Haare in der Sattellage", "eine leichte Schwellung hinter dem Widerrist", "verhärtete Muskeln unter dem Sattelkissen; beim Gurten legt er die Ohren an"];
const AR_RAT = ["", "Nur leichte Arbeit, kein Springen. {Lass|Lassen Sie} den Tierarzt schauen, wenn es nicht besser wird.", "{Reite|Reiten Sie} ihn nicht, bis es besser ist. Longe oder Schritt an der Hand geht. Bitte den Tierarzt fragen.", "Nicht reiten. Der Tierarzt muss bald kommen."];
/* Rat zur Reitpause: gilt, bis Grad 1 oder geheilt */
const arReitpause = p => p.arRat && arRueckenKrank(p).some(b => b.grad >= 2 && (b.bemerkt || b.diagnose));
function arRueckenBlick(p) {   /* sieht und fühlt, misst aber nicht; keine Diagnose */
  const z = []; if (p.arPasst === false) z.push(`Ich sehe Druckstellen: ${AR_DRUCK[Math.floor(zufall("druck-" + p.id + "-" + spiel.tag)() * AR_DRUCK.length)]}.`);
  return z;
}
function arRueckenRat(p) {
  const L = arRueckenKrank(p); if (!L.length) return ""; L.forEach(b => { if (!b.bemerkt) b.bemerkt = { von: "Sattler", tag: spiel.tag }; }); p.arRat = spiel.tag; const g = Math.max(...L.map(b => b.grad)), er = p.geschlecht === "Stute" ? "sie" : "ihn";
  return `Der Rücken tut ${esc(p.name)} weh. ${AR_RAT[Math.min(3, g)].replace(" ihn ", " " + er + " ")}`;
}
/* Nach dem Anpassen: Maß merken, Rückenschmerz durch den Sattel lässt nach */
function arGepasst(p, x) { x.pass = arMass(p); x.gr = arGr(p); x.gepr = spiel.tag; const alt = arSattelSchmerz(p); p.sattelAngepasst = spiel.tag; if (p.arPasst != null && arAlles(p)) p.arPasst = true; alt.forEach(b => { b.grad = Math.max(1, b.grad - 1); }); }
function arSattlerKommt() {
  const H = arHof(), T = H.sattlerTermin; if (!T || spiel.tag < T.tag) return; delete H.sattlerTermin;
  const posten = [], zeilen = [], pferde = new Set(), geprueft = new Set(), P = (t, b) => posten.push({ text: t, betrag: b });
  T.auftraege.forEach(a => {
    if (a.arbeit === "leder" || a.arbeit === "stoff") { const N = arNimm(a.sid); if (!N) return; const M = AR_SATTLER.naht, z = N.p && N.x.k === "trense" ? N.p.ausr.trense : N.x, plus = Math.max(0, Math.min(M.max, z.zu + M.plus) - z.zu); z.zu = Math.round((z.zu + plus) * 10) / 10; z.auf = Math.round(((z.auf || 0) + plus) * 10) / 10; z.rep = 1; P(`${arName(N.x)}: ${AR_ARBEIT[a.arbeit]}`, a.preis); zeilen.push(`<b>${esc(arName(N.x))}</b> genäht, hält wieder länger`); return; }
    const p = arFinde(a.pid); if (!p || p.klinik) { if (a.arbeit === "gebr" && H.sgeb) H.sgeb.weg = H.sgeb.weg.filter(y => y !== a.sid); return; }
    if (a.arbeit === "gebr") { const x = { ...arNeuSattel(a.x.s, a.x.kl, a.x.zu, p), gr: arGr(p) }; arPferd(p).saettel.push(x); pferde.add(p); P(`${p.name}: ${arName(x)} gebraucht, angepasst`, a.preis); zeilen.push(`<b>${esc(p.name)}</b>: gebrauchter ${esc(arName(x))} übergeben und angepasst`); return; }
    if (a.arbeit === "mass") { arMassListe().push({ pid: p.id, name: p.name, s: a.sid, ab: spiel.tag, tag: spiel.tag + tpj(), rest: a.ganz - a.preis }); pferde.add(p); P(`${p.name}: Maßsattel, Anzahlung`, a.preis); zeilen.push(`<b>${esc(p.name)}</b> für den Maßsattel vermessen. Er ist in einer Jahreszeit fertig`); return; }
    const x = ((p.ausr && p.ausr.saettel) || []).find(y => y.id === a.sid); if (!x || x.werk) return; pferde.add(p); const N = `<b>${esc(p.name)}</b>, ${esc(arName(x))}: `, riss = arRiss(x) ? " Im Sattelbaum sind feine Risse. Ich rate zu einem neuen Sattel, bevor er bricht." : "";
    if (!geprueft.has(p)) { geprueft.add(p); arRueckenBlick(p).forEach(t => zeilen.push(`<b>${esc(p.name)}</b>: ${t}`)); }
    if (AR_WERK.includes(a.arbeit)) { x.werk = { bis: spiel.tag + arWerkTage(a.arbeit), art: a.arbeit, preis: a.preis, pid: p.id, name: p.name, ...(a.leih ? { leih: 1 } : {}) }; zeilen.push(`${N}mitgenommen (${AR_ARBEIT[a.arbeit]}), zurück ${arWannTxt(x.werk.bis)}${a.leih ? ". Bis dahin ist ein Leihsattel da" : ""}.${riss}`); return; }
    if (a.arbeit === "kontrolle") { const eng = arKnapp(p, x), D = arDiagnose(p, x);
      if (a.knapp && eng) { const w = arWest(x) ? "pad" : "polster"; if (w === "pad") x.pad = 1; arGepasst(p, x); P(`${p.name}: ${AR_ARBEIT[w]}`, Math.max(0, AR_SATTLER[w] - (a.basis - a.preis))); zeilen.push(`${N}passte nur noch knapp, ich habe ihn gleich angepasst.${riss}`); }
      else { P(`${p.name}: Kontrolle`, a.preis); x.gepr = spiel.tag; zeilen.push(`${N}${D ? `passt nicht mehr (${esc(D.grund)}). ${D.arbeit ? `Nötig: ${D.n} für ${fmt(D.preis)}.` : D.text}` : eng ? "passt noch, aber knapp. Bald aufpolstern lassen." : "passt."}${riss}`); } return; }
    if (a.arbeit === "pad") x.pad = 1; arGepasst(p, x); P(`${p.name}: ${AR_ARBEIT[a.arbeit]}`, a.preis); zeilen.push(`${N}angepasst (${AR_ARBEIT[a.arbeit]}). Er liegt jetzt gleichmäßig auf.${riss}`);
  });
  if (!zeilen.length) { brief("Sattler", "Termin entfällt", "bei {dir|Ihnen} gibt es für mich nichts mehr zu tun. Der Termin heute entfällt und kostet nichts.", {}); return; }
  pferde.forEach(p => { const t = arRueckenRat(p); if (t) zeilen.push(t); });
  const n = arBesitzerMit(); if (n) zeilen.push(`${n === 1 ? "Ein Besitzer hat" : `${n} Besitzer haben`} den Sattel auf eigene Kosten mitprüfen lassen und ${n === 1 ? "ist" : "sind"} zufrieden.`);
  rechnungStellen("Sattler", "klinik", [{ text: "Anfahrt Sattler", betrag: AR_SATTLER.anfahrt }, ...posten], [...pferde].map(p => p.id), "Sattler war da – Rechnung", `ich war heute bei {dir|Ihnen}${T.von ? ` (${T.von})` : ""}:<ul>${zeilen.map(z => `<li>${z}</li>`).join("")}</ul>`);
  prot("Sattler war da", { b: -(AR_SATTLER.anfahrt + posten.reduce((a, x) => a + x.betrag, 0)) });
}
/* Besitzer von Pensionspferden lassen mitprüfen: +1 Zufriedenheit, höchstens einmal im Jahr */
function arBesitzerMit() { let n = 0; (spiel.einsteller || []).forEach(e => { if (e.art || (e.sattler != null && spiel.tag - e.sattler < 4 * tpj()) || !spiel.boxen.some(b => b.pferd && !b.tot && !b.pferd.klinik && einstellerVon(b.pferd) === e && reitFertig(b.pferd))) return; e.sattler = spiel.tag; eZufr(e, 1, "Sattel vom Sattler geprüft"); n++; }); return n; }

/* ---------- Werkstatt: fertig ---------- */
function arWerkTag() {
  const L = [...arEigene().flatMap(p => ((p.ausr && p.ausr.saettel) || []).map(x => ({ x, p }))), ...arHof().liste.filter(x => x.s).map(x => ({ x, p: null }))].filter(y => y.x.werk && spiel.tag >= y.x.werk.bis); if (!L.length) return;
  const posten = [], z = []; L.forEach(({ x, p }) => { const W = x.werk; delete x.werk; const F = AR_SATTLER.frisch;
    if (W.art === "fuellung" || W.art === "fell") { const plus = Math.max(0, Math.min(F.max, x.zu + F.plus) - x.zu); x.zu = Math.round((x.zu + plus) * 10) / 10; x.auf = Math.round(((x.auf || 0) + plus) * 10) / 10; x.aufTag = spiel.tag; }
    if (W.art === "baum_west") delete x.pad; if (/^baum_neu/.test(W.art)) { delete x.baum; delete x.pad; x.baumNeu = 1; }
    if (p && p.id === W.pid) { if (W.art !== "fell" || arPasst(x)) arGepasst(p, x); }
    posten.push({ text: `${W.name}: ${arName(x)}, ${AR_ARBEIT[W.art]}`, betrag: W.preis }); if (W.leih) posten.push({ text: `${W.name}: Leihsattel`, betrag: AR_SATTLER.leih }); z.push(`<li><b>${esc(arName(x))}</b>${p ? ` von <b>${esc(p.name)}</b>` : " liegt jetzt im Hofbestand"}: ${AR_ARBEIT[W.art]} fertig</li>`); });
  rechnungStellen("Sattler", "klinik", posten, L.map(y => y.p && y.p.id).filter(Boolean), "Sattel ist fertig – Rechnung", `die Arbeit in der Werkstatt ist fertig:<ul>${z.join("")}</ul>`);
}

/* ---------- Gebrochener Sattelbaum ---------- */
function arBruch(p, x, grund) { x.baum = 1; delete x.pass; const w = arWest(x);
  brief("Hofverwaltung", `${p.name}: Sattelbaum gebrochen`, `Der Sattelbaum im ${esc(arName(x))} von <b>${esc(p.name)}</b> ist gebrochen (${grund}). Das ist das feste Gerüst im Sattel. ${esc(p.name)} ist nichts passiert, aber mit diesem Sattel darf niemand mehr reiten.<br><br>{Du kannst|Sie können} beim Sattler einen neuen Baum einbauen lassen (${fmt(AR_SATTLER[w ? "baum_neu_west" : "baum_neu"])}) oder den Sattel wegwerfen.${x.kl ? "" : " Bei einem einfachen Sattel lohnt sich der neue Baum nicht."}`, { pferde: [p] }); prot("Sattelbaum gebrochen", { p }); }
/* Turniersturz: Zufall fest aus Turnier und Pferd */
function arSturz(p, P, t, ich) {
  if (!ich || !/\(Sturz\)/.test(ich.txt || "") || !arPflicht(p) || !["springen", "vielseitigkeit"].includes(P.disz)) return; const x = arWahl(p, AR_DISZ_GR[P.disz], P.disz); if (!x || x.werk || x.baum) return;
  if (zufall("baum-" + t.id + "-" + P.id + "-" + p.id)() < AR_SATTLER.bruchSturz) { arBruch(p, x, "beim Sturz auf dem Turnier"); ich.txt += " – der Sattelbaum ist gebrochen"; }
}
/* Materialermüdung: nur Sättel, die in der letzten Jahreszeit benutzt wurden */
function arErmuedung() { arEigene().forEach(p => ((p.ausr && p.ausr.saettel) || []).forEach(x => { if (x.werk || !arRiss(x) || x.nutz == null || spiel.tag - x.nutz > tpj()) return; if (zufall("ermued-" + x.id + "-" + jzJetzt())() < AR_SATTLER.bruch[x.kl][1]) arBruch(p, x, "das Material war müde"); })); }

/* ---------- Gebrauchtes vom Sattler und Maßsattel ---------- */
function arSattlerAngebote() {
  const H = arHof(), jz = jzJetzt(); if (!H.sgeb || H.sgeb.jz !== jz) { const E = arEigene().filter(p => alterJZ(p) >= 12); if (!E.length) return []; const r = zufall("sattler-" + (spiel.spielId || "") + "-" + aktivHid() + "-" + jz), L = [];
    for (let i = 0; i < AR_SATTLER.gebraucht; i++) { const p = E[Math.floor(r() * E.length)], s = arHauptSattel(p), kl = r() < .5 ? 0 : r() < .7 ? 1 : 2, zu = 60 + Math.floor(r() * 31), x = { s, kl, zu };
      L.push({ ...x, id: "sg" + jz + "-" + i, gr: arGr(p), preis: Math.round(arPreis(x) * Math.min(.6, Math.max(.4 + r() * .2, AR_RUECK[kl] * zu / 100 * 1.08)) / 10) * 10 + AR_SATTLER.anpassen }); }
    H.sgeb = { jz, L, weg: [] }; }
  return H.sgeb.L.filter(x => !H.sgeb.weg.includes(x.id));
}
const arMassListe = () => { const H = arHof(); return (H.mass = H.mass || []); };
function arMassTag() {
  const H = arHof(); if (!H.mass || !H.mass.length) return; H.mass = H.mass.filter(m => { const p = arLebt(m.pid);
    if (!p) { brief("Sattler", `Maßsattel für ${m.name}`, `schade, dass <b>${esc(m.name)}</b> nicht mehr bei {dir|Ihnen} ist. Der Maßsattel passt keinem anderen Pferd, deshalb endet der Auftrag. Die Anzahlung kann ich nicht zurückgeben, es fällt aber auch nichts mehr an.`, {}); return false; }
    if (spiel.tag < m.tag || p.klinik || !arEigene().includes(p)) return true;
    arPferd(p).saettel.push({ ...arNeuSattel(m.s, 2, 100, p), mass: p.id, gr: arGr(p) }); rechnungStellen("Sattler", "klinik", [{ text: `${p.name}: Maßsattel, Rest`, betrag: m.rest }], [p.id], "Der Maßsattel ist da – Rechnung", `der ${esc(AR_SATTEL[m.s].n)} nach Maß für <b>${esc(p.name)}</b> ist fertig. Die Anprobe war gut, er liegt überall gleichmäßig auf. Auch ein Maßsattel muss regelmäßig geprüft werden.`); return false; });
}

/* ---------- Hinweise: Mitarbeiter, Meister, Erinnerung ---------- */
const arMeister = () => angestellte("stallmeister").find(m => maAktiv(m) && maDarf(m, "termine")) || null;
function arHinweisTag() {
  const H = arHof(), T = arTermin(), sm = arMeister(), inT = (p, x) => T && T.auftraege.some(a => a.pid === p.id && a.sid === x.id), W = [], frage = [];
  arEigene().forEach(p => { if (!arPflicht(p) || p.klinik || p.arRitt == null || spiel.tag - p.arRitt > tpj()) return; (p.ausr && p.ausr.saettel || []).forEach(x => { if (x.werk || inT(p, x)) return;
    const D = arDiagnose(p, x); if (D && sm) { if (["polster", "weite", "pad"].includes(D.arbeit)) W.push({ pid: p.id, sid: x.id, arbeit: D.arbeit, name: p.name }); else if (!x.gefragt) { x.gefragt = 1; frage.push([p, x, D]); } return; }
    if (!D) delete x.gefragt;
    if (!D && arKnapp(p, x) && p.arKnappJz !== jzJetzt()) { const m = (maBoxMap()[spiel.boxen.findIndex(b => b.pferd === p)] || []).find(y => ((y.wissen || {}).ruecken || 0) >= AR_SATTLER.wissen) || sm; if (m) { p.arKnappJz = jzJetzt(); maMelde(m, `${p.name}: Sattel sitzt knapp`, `<b>${esc(m.name)}</b> ist aufgefallen, dass der ${esc(arName(x))} von <b>${esc(p.name)}</b> nur noch knapp passt. Beim nächsten Besuch sollte der Sattler ihn prüfen.`); } } }); });
  if (W.length && (H.sattlerAuto == null || spiel.tag - H.sattlerAuto >= Math.ceil(tpj() / 2))) { const R = arSattlerBestellen(W, "vom Pferdewirtschaftsmeister gerufen"); if (R.ok) { H.sattlerAuto = spiel.tag; maMelde(sm, "Sattler bestellt", `<b>${esc(sm.name)}</b> hat den Sattler bestellt, er kommt ${arWannTxt(arTermin().tag)}: ${[...new Set(W.map(w => `<b>${esc(w.name)}</b>`))].join(", ")}.`); } }
  if (frage.length) maMelde(sm, "Sattler: bitte entscheiden", `Bei diesen Sätteln ist mehr nötig als Aufpolstern. <b>${esc(sm.name)}</b> bestellt das nicht allein:<br>${frage.map(([p, x, D]) => `• <b>${esc(p.name)}</b>, ${esc(arName(x))}: ${esc(D.grund)}. ${D.arbeit ? `${D.n}, ${fmt(D.preis)}` : D.text}`).join("<br>")}`);
  const d = datum(); if (d.s === 0 && d.t === 1) { const alt = arEigene().filter(p => !p.klinik && ((p.ausr && p.ausr.saettel) || []).some(x => arPasst(x) && !x.werk && !inT(p, x) && spiel.tag - Math.max(x.pass.tag, x.gepr == null ? -1e9 : x.gepr) >= AR_SATTLER.pruefJahre * 4 * tpj()));
    if (alt.length) brief("Sattler", "Sättel wieder prüfen?", `bei ${alt.map(p => `<b>${esc(p.name)}</b>`).join(", ")} war ich seit zwei Jahren nicht mehr. Ein Pferderücken verändert sich langsam. Eine Kontrolle kostet ${fmt(AR_SATTLER.kontrolle)} und ist freiwillig. {Bestelle|Bestellen Sie} mich über Hofverwaltung, Mitarbeiter, Sattler.`, { pferde: alt }); }
}
/* Jeden Morgen je Hof (aus arTag); arHinweisTag kommt dort erst nach der Passform-Prüfung */
function arSattlerTag() { [arSattlerKommt, arWerkTag, arMassTag].forEach(f => { try { f(); } catch (e) { console.error("Sattler:", e); } }); }
function arSattlerKalender(add) {
  const H = spiel.ausr || {}, T = H.sattlerTermin; if (T) add(T.tag, "pferd", "🪡", `Sattler: ${[...new Set(T.auftraege.map(a => esc(a.name)))].join(", ")}`);
  arEigene().forEach(p => ((p.ausr && p.ausr.saettel) || []).forEach(x => { if (x.werk) add(x.werk.bis, "pferd", "🪡", `${esc(arName(x))} von ${esc(p.name)} ist fertig`); })); (H.mass || []).forEach(m => add(m.tag, "pferd", "🪡", `Maßsattel für ${esc(m.name)} ist fertig`));
}

/* ---------- Alles fürs Fenster (fenster/sattler.html, in 2D und App gleich) ---------- */
function arSattlerFenster() {
  const T = arTermin(), S = AR_SATTLER, best = (pid, sid) => !!T && T.auftraege.some(a => a.pid === pid && a.sid === sid);
  const zeile = (p, x) => { const D = arDiagnose(p, x), knapp = arKnapp(p, x), g = AR_SATTEL[x.s].gr, zweit = p.ausr.saettel.some(y => y !== x && arPasst(y) && !y.werk && AR_SATTEL[y.s].gr === g);
    return { ...arZeile(x, p), bestellt: best(p.id, x.id), werk: x.werk ? { wann: arWannTxt(x.werk.bis), n: AR_ARBEIT[x.werk.art], leih: !!x.werk.leih } : null, baum: !!x.baum, diag: D, frisch: arFrisch(x), riss: arRiss(x), zweit, mass: arMassFuer(p, x),
      stat: x.werk ? "werk" : x.baum ? "baum" : D ? "weg" : knapp ? "knapp" : "passt", txt: x.werk ? `beim Sattler, zurück ${arWannTxt(x.werk.bis)}` : x.baum ? "Sattelbaum gebrochen" : D ? (x.pass ? "passt nicht mehr" : "noch nicht angepasst") : knapp ? "passt noch, aber knapp" : "passt" }; };
  return { geld: spiel.admin ? null : Math.round(spiel.geld || 0), preise: S, tage: S.tage, meister: !!arMeister(), jungAlter: S.mass.alter,
    termin: T ? { wann: arWannTxt(T.tag), wannTxt: tagText(T.tag), summe: arSumme(T.auftraege) + S.anfahrt, liste: T.auftraege.map((a, i) => { const x = a.pid && a.sid ? ((((arFinde(a.pid) || {}).ausr || {}).saettel || []).find(y => y.id === a.sid)) : null; return { i, name: a.name, n: AR_ARBEIT[a.arbeit], was: x ? arName(x) : a.arbeit === "mass" ? AR_SATTEL[a.sid].n : a.x ? AR_SATTEL[a.x.s].n : "", preis: a.preis + (a.leih ? S.leih : 0), leih: !!a.leih }; }) } : null,
    pferde: arEigene().filter(p => !p.klinik).map(p => ({ id: p.id, name: p.name, bild: kopfBild(p), gr: arGr(p), grN: AR_GR[arGr(p)], haupt: arHauptSattel(p), alt: alterJZ(p) >= S.mass.alter, reit: reitFertig(p), pause: !!arReitpause(p), saettel: ((p.ausr && p.ausr.saettel) || []).map(x => zeile(p, x)) })).filter(p => p.saettel.length || p.reit),
    naht: [...arHof().liste.filter(x => x.k).map(x => [x, null]), ...arEigene().map(p => [arTrense(p), p])].filter(([x]) => x).map(([x, p]) => ({ x, p, N: arNaht(x) })).filter(y => y.N).map(({ x, p, N }) => ({ ...arZeile(x, p), ...N, id: x.id, n: arName(x), arbeitN: N.n, bestellt: !!T && T.auftraege.some(a => a.sid === x.id) })),
    gebraucht: arSattlerAngebote().map(x => ({ ...arZeile(x), id: x.id, preis: x.preis, gr: x.gr, grN: AR_GR[x.gr] })),
    massArten: Object.entries(AR_SATTEL).filter(([k]) => k !== "renn").map(([k, A]) => ({ k, n: A.n, preis: A.gr === "western" ? S.mass.western : S.mass.preis, bild: arBild(k, 2) })), mass: (arHof().mass || []).map(m => ({ name: m.name, n: AR_SATTEL[m.s].n, wann: tagText(m.tag), rest: m.rest })) };
}
const arSattlerOffen = () => arEigene().filter(p => !p.klinik && arNoetig(p).length).length;
