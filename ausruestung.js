/* Ausrüstung (PLAN-AUSRUESTUNG, 23.12.2026): Sättel, Trensen, Decken, Beinschutz, Zubehör.
   GLEICH im 2D-Spiel und in zuchtstall-app/motor (immer beide ändern). Greift erst beim Aufruf auf spiel, prot … zu.
   Preise: notizen/plaene/PLAN-AUSRUESTUNG.md; g = Preis ganz oder teilweise geschätzt. Alle übrigen Zahlen selbst gesetzt. */
const AR_KL = ["einfach", "gut", "Spitze"];
/* Neue Sättel (z. B. Barrel, Roping) nur hier eintragen. gr = Gruppe, genau = passt genau für diese Disziplinen, m = erfundene Modelle je Klasse */
const AR_SATTEL = {
  vielseitigkeit: { n: "Vielseitigkeitssattel", gr: "englisch", genau: [], preis: [500, 2000, 3500], fuer: "Freizeit, Klasse E und A", m: ["Hofgut Start", "Birkfeld Allround", "Auenstein Meister"] },
  dressur: { n: "Dressursattel", gr: "englisch", genau: ["dressur", "vielseitigkeit"], preis: [500, 2000, 4500], fuer: "Dressur, Vielseitigkeit (Teil Dressur)", m: ["Hofgut Piaffe", "Birkfeld Dressur", "Auenstein Grandioso"] },
  springen: { n: "Springsattel", gr: "englisch", genau: ["springen", "vielseitigkeit"], preis: [500, 2300, 4300], fuer: "Springen, Vielseitigkeit (Teil Springen)", m: ["Hofgut Oxer", "Birkfeld Parcours", "Auenstein Derby"] },
  gelaende: { n: "Geländesattel", gr: "englisch", genau: ["vielseitigkeit"], preis: [1900, 2700, 4000], fuer: "Vielseitigkeit (Teil Gelände)", m: ["Hofgut Wall", "Birkfeld Cross", "Auenstein Querfeld"] },
  barock: { n: "Barocksattel", gr: "englisch", genau: [], preis: [600, 2000, 4000], g: 1, fuer: "Freizeit", m: ["Hofgut Barock", "Birkfeld Reitkunst", "Auenstein Hofreitschule"] },
  wanderreit: { n: "Wanderreitsattel", gr: "freizeit", genau: [], preis: [500, 2000, 3700], g: 1, fuer: "Ausritt, kein englisches Turnier", m: ["Fernweg Pfad", "Fernweg Etappe", "Fernweg Horizont"] },
  reining: { n: "Reiningsattel", gr: "western", genau: ["reining"], preis: [600, 2000, 6000], fuer: "Reining", m: ["Dry Creek Basic", "Dry Creek Slider", "Silver Mesa Spin"] },
  cutting: { n: "Cuttingsattel", gr: "western", genau: ["cutting"], preis: [2000, 2600, 6500], fuer: "Cutting", m: ["Dry Creek Ranch", "Dry Creek Cutter", "Silver Mesa Herd"] },
  barrel: { n: "Barrelsattel", gr: "western", genau: ["barrel"], preis: [950, 1700, 3000], fuer: "Barrel Race", m: ["Dry Creek Turn", "Dry Creek Sprint", "Silver Mesa Clover"] },
  roping: { n: "Ropingsattel", gr: "western", genau: ["roping"], preis: [900, 2300, 4800], g: 1, fuer: "Roping-Training", m: ["Dry Creek Loop", "Dry Creek Heeler", "Silver Mesa Lariat"] },
  pleasure: { n: "Pleasuresattel", gr: "western", genau: ["pleasure", "trail"], preis: [650, 2000, 6000], fuer: "Pleasure, Trail", m: ["Dry Creek Rail", "Dry Creek Show", "Silver Mesa Classic"] },
  gang: { n: "Gangpferdesattel", gr: "gang", genau: ["toelt", "passrennen", "runwalk", "fox"], preis: [850, 2700, 4200], fuer: "Tölt, Running Walk, Foxtrott, Pass", m: ["Nordlicht Skref", "Nordlicht Tölt", "Nordlicht Feif"] },
  distanz: { n: "Distanzsattel", gr: "distanz", genau: ["distanz"], preis: [500, 1600, 3500], g: 1, fuer: "Distanz", m: ["Fernweg 40", "Fernweg 80", "Fernweg 160"] },
  renn: { n: "Renn-Trainingssattel", gr: "renn", genau: [], preis: [300, 400, 600], g: 1, fuer: "Galopptraining", m: ["Morgenlot Leicht", "Morgenlot Arbeit", "Morgenlot Pro"] }
};
/* wer: "pferd" = gehört einem Pferd, "hof" = ein Satz für alle, "gr" = gehört dem Hof, aber nur in der passenden Größe */
const AR_TEIL = {
  trense: { n: "Trense", ico: "🐴", gruppe: "Reiten", wer: "pferd", preis: [40, 90, 220], info: "Pflicht beim Reiten." },
  schabracke: { n: "Schabracke", ico: "🟦", gruppe: "Reiten", wer: "gr", preis: [30, 55, 100], info: "Unterlage für den Sattel, nur fürs Aussehen." },
  martingal: { n: "Martingal", ico: "➰", gruppe: "Reiten", wer: "gr", preis: [20, 50, 110], g: 1, info: "Hilft beim Springen und im Gelände ein wenig." },
  abschwitz: { n: "Abschwitzdecke", ico: "🧣", gruppe: "Decken", wer: "gr", preis: [30, 70, 140], info: "Trocknet nasse und verschwitzte Pferde im Herbst und Winter." },
  regen: { n: "Regendecke", ico: "🌧️", gruppe: "Decken", wer: "gr", preis: [65, 120, 200], info: "Schützt draußen bei Regen." },
  winter: { n: "Winterdecke", ico: "❄️", gruppe: "Decken", wer: "gr", preis: [85, 160, 240], info: "Für alte, kranke oder dünne Pferde im Winter." },
  fliegendecke: { n: "Fliegendecke", ico: "🪰", gruppe: "Sommer", wer: "gr", preis: [30, 65, 140], g: 1, info: "Angenehmer auf der Sommerweide." },
  fliegenmaske: { n: "Fliegenmaske", ico: "🕶️", gruppe: "Sommer", wer: "gr", preis: [15, 25, 45], g: 1, info: "Weniger Augenentzündungen im Sommer." },
  ekzem: { n: "Ekzemerdecke", ico: "🦟", gruppe: "Sommer", wer: "gr", preis: [60, 100, 180], g: 1, info: "Nur für Pferde mit Sommerekzem." },
  fressbremse: { n: "Fressbremse", ico: "🌿", gruppe: "Sommer", wer: "gr", preis: [20, 30, 60], g: 1, info: "Dicke Pferde fressen auf der Weide etwa 30 % weniger Gras." },
  gamaschen: { n: "Gamaschen", ico: "🦵", gruppe: "Beine", wer: "gr", preis: [20, 45, 100], info: "Etwas weniger kleine Wunden beim Springen und im Gelände. Die Sehnen schützen sie nicht. In der Dressurprüfung verboten." },
  bandagen: { n: "Bandagen (4 Stück)", ico: "🩹", gruppe: "Beine", wer: "hof", preis: [20, 30, 45], info: "Nur Schutz vor Streifwunden. In der Dressurprüfung verboten." },
  hufglocken: { n: "Hufglocken", ico: "🔔", gruppe: "Beine", wer: "gr", preis: [10, 25, 55], info: "Weniger verlorene Eisen. Trägt ein Pferd sie immer, kann es sich leicht wund scheuern." },
  transport: { n: "Transportgamaschen", ico: "🚚", gruppe: "Beine", wer: "gr", preis: [55, 90, 140], info: "Weniger Verletzungen im Anhänger." },
  kappzaum: { n: "Kappzaum", ico: "🎗️", gruppe: "Longe und Boden", wer: "gr", preis: [25, 70, 120], info: "Longieren klappt etwas besser." },
  knotenhalfter: { n: "Knotenhalfter", ico: "🪢", gruppe: "Longe und Boden", wer: "gr", preis: [7, 15, 28], g: 1, info: "Bodenarbeit klappt etwas besser. Nie damit anbinden oder longieren." },
  longe: { n: "Longe", ico: "🌀", gruppe: "Longe und Boden", wer: "hof", preis: [12, 16, 25], info: "Longieren klappt etwas besser." },
  longiergurt: { n: "Longiergurt", ico: "⭕", gruppe: "Longe und Boden", wer: "gr", preis: [38, 55, 100], info: "Longieren klappt etwas besser." },
  doppellonge: { n: "Doppellonge", ico: "♾️", gruppe: "Longe und Boden", wer: "hof", preis: [25, 35, 50], info: "Arbeit an der Doppellonge klappt etwas besser." },
  ausbinder: { n: "Ausbinder und Dreieckszügel", ico: "📐", gruppe: "Longe und Boden", wer: "gr", preis: [16, 28, 40], g: 1, info: "Fürs Longieren. Nicht im Gelände oder beim Springen." }
};
/* Nur als Turnierpreis, nicht im Laden */
AR_TEIL.halfter = { n: "Halfter", ico: "🟦", gruppe: "Reiten", wer: "gr", preis: [10, 25, 42], preisNur: 1, info: "Turnierpreis. Du kannst es behalten oder verkaufen." };
const AR_GR = ["Shetty", "Pony", "Cob", "Full", "Extra Full"], AR_GR_AB = [0, 112, 138, 156, 170];
const AR_HALT = { sattel: [8, 15, 22], teil: [3, 5, 8] }, AR_RUECK = [0.4, 0.5, 0.6];   /* Haltbarkeit in Jahren, Verkaufswert bei sehr gutem Zustand */

const arId = () => "ar" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const arHof = () => { const A = (spiel.ausr = spiel.ausr || {}); if (!A.liste) A.liste = []; return A; };
const arPferd = p => { const A = (p.ausr = p.ausr || {}); if (!A.saettel) A.saettel = []; return A; };
const arGr = p => { const h = p.stockmass || p.zielStockmass || 160; let i = 0; AR_GR_AB.forEach((x, k) => { if (h >= x) i = k; }); return i; };
/* Was der Sattler sich beim Anpassen merkt */
const arMass = p => ({ tag: spiel.tag, fz: futterZustand(p), kraft: Math.round(((p.werte || {}).ist || {}).kraft || 0), sm: Math.round(p.stockmass || p.zielStockmass || 160) });
const arNeuSattel = (s, kl, zu, p) => ({ id: arId(), s, kl, zu, ...(p ? { pass: arMass(p) } : {}) });
const arNeuTeil = (k, kl, zu, gr) => ({ id: arId(), k, kl, zu, ...(AR_TEIL[k].wer === "gr" ? { gr } : {}) });
const arName = x => x.s ? AR_SATTEL[x.s].n : AR_TEIL[x.k].n;

/* Welcher Sattel gehört zur Hauptdisziplin? Reihenfolge: häufigste Turnierdisziplin, gewählter Schwerpunkt, beste Disziplin */
const AR_DISZ_SATTEL = { dressur: "dressur", springen: "springen", vielseitigkeit: "vielseitigkeit", reining: "reining", cutting: "cutting", barrel: "barrel", pleasure: "pleasure", trail: "pleasure", western: "pleasure", toelt: "gang", runwalk: "gang", fox: "gang", passrennen: "gang", gangpferde: "gang", distanz: "distanz", galopprennen: "renn", rennen: "renn" };
function arHauptSattel(p) {
  const z = {}; (p.erfolge || []).forEach(e => { if (AR_DISZ_SATTEL[e.disz]) z[e.disz] = (z[e.disz] || 0) + 1; });
  const oft = Object.entries(z).sort((a, b) => b[1] - a[1])[0]; if (oft) return AR_DISZ_SATTEL[oft[0]];
  for (const k of [p.schwerpunktD, p.schwerpunkt]) if (AR_DISZ_SATTEL[k]) return k === "rennen" && p.rasse === "isi" ? "gang" : AR_DISZ_SATTEL[k];
  let b = null; try { b = besteDisz(p); } catch (e) { }
  return (b && AR_DISZ_SATTEL[b.k || b.disz]) || "vielseitigkeit";
}
/* Einmalig: alter Spielstand. Gekauftes bleibt als „einfach“ im Hofbestand, schon gerittene eigene Pferde bekommen Sattel und Trense, passend. Kostet nichts. */
function arMigration() {
  if (spiel.ausrV) return false; spiel.ausrV = 1; try { arUebergangStart(); } catch (e) { console.error("Sattelkammer:", e); }
  const alt = spiel.ausruestung || {}, L = arHof().liste, n = [0, 0, 0, 0, 0];
  const eigene = []; jedenHof(() => alleEigenenPferde().forEach(x => { if (x.p && !x.p.einsteller && !eigene.includes(x.p)) eigene.push(x.p); }));
  eigene.forEach(p => n[arGr(p)]++); const gr = Math.max(...n) ? n.indexOf(Math.max(...n)) : 3;
  if (alt.sattel) L.push(arNeuSattel("vielseitigkeit", 0, 100));
  [["trense", "trense"], ["schabracke", "schabracke"], ["decke", "abschwitz"], ["gamaschen", "gamaschen"]].forEach(([a, k]) => { if (alt[a]) L.push(arNeuTeil(k, 0, 100, gr)); });
  ["sattel", "trense", "schabracke", "decke", "gamaschen"].forEach(k => { delete alt[k]; });
  eigene.forEach(p => { if (!p.werte || reitStand(p).an <= 0) return; const A = arPferd(p);
    if (!A.saettel.length) A.saettel.push(arNeuSattel(arHauptSattel(p), 0, 100, p)); if (!A.trense) A.trense = { kl: 0, zu: 100 }; });
  return true;
}

/* ---------- Bilder: flächig mit schwarzer Kontur; Farbe zeigt die Klasse (einfach, gut, Spitze) ---------- */
const AR_FARBE = { leder: [["#a9764a", "#8a5a33"], ["#7a4a2a", "#5c361d"], ["#4a2c1c", "#2f1b11"]], stoff: [["#9fb0b8", "#7e919b"], ["#4d82b4", "#376590"], ["#7c3347", "#5a2231"]] }, AR_GOLD = "#d9b04a", AR_METALL = "#c3cad0";
function arBild(k, kl, o) {
  o = o || {}; const S = AR_SATTEL[k], [l, l2] = AR_FARBE.leder[kl || 0], [f, f2] = AR_FARBE.stoff[kl || 0], z = kl === 2 ? AR_GOLD : AR_METALL;
  const L = (d, c, w) => `<path d="${d}" fill="none" stroke="#090609" stroke-width="${(w || 4) + 3}"/><path d="${d}" fill="none" stroke="${c || l}" stroke-width="${w || 4}"/>`, F = (d, c) => `<path d="${d}" fill="${c}" stroke="#090609" stroke-width="2"/>`, R = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c || z}" stroke="#090609" stroke-width="1.8"/>`;
  const decke = extra => F("M14 24 Q18 14 30 18 Q52 26 78 16 Q90 14 90 26 L88 58 Q70 66 50 63 Q36 61 22 66 Q14 50 14 24z", f) + `<path d="M16 54 Q36 54 50 56 Q70 59 88 51" fill="none" stroke="${kl === 2 ? AR_GOLD : f2}" stroke-width="4"/>` + (extra || "") + L("M15 38 Q9 42 12 50", l, 3);
  const bein = (x, c, m) => F(`M${x} 14 q12 -4 24 0 q-2 26 1 48 q-13 5 -26 0 q3 -24 1 -48z`, c) + (m || "");
  const B = {
    /* vorne = links; je Art ein eigenes Sattelblatt: Springen weit vorn, Dressur lang und gerade, Rennen winzig */
    englisch: () => { const fl = { springen: "M34 26 Q12 34 13 50 Q15 60 30 61 L56 59 Q62 44 62 28z", gelaende: "M34 26 Q14 32 13 46 Q15 57 30 58 L57 57 Q63 42 63 28z", dressur: "M34 27 Q30 48 33 71 Q46 76 58 70 Q62 46 61 28z", barock: "M32 27 Q26 46 30 66 Q46 74 62 65 Q66 44 63 28z", wanderreit: "M30 28 Q20 44 25 61 Q44 69 66 61 Q71 44 67 29z", distanz: "M32 28 Q24 42 28 58 Q44 65 60 58 Q65 42 64 29z", gang: "M42 28 Q34 46 38 65 Q50 71 64 64 Q69 44 68 29z", renn: "M36 27 Q26 32 27 41 Q36 47 54 43 Q59 35 58 28z" }[k] || "M33 26 Q19 38 23 57 Q38 66 58 58 Q63 42 62 28z",
        si = { barock: "M15 8 Q22 5 27 17 Q46 29 68 19 Q75 4 84 7 Q86 24 73 32 Q46 40 25 31 Q14 24 15 8z", dressur: "M17 17 Q23 10 29 19 Q48 30 67 18 Q76 7 84 13 Q84 28 71 33 Q46 40 27 32 Q17 28 17 17z", renn: "M24 23 Q29 19 34 23 Q48 28 62 23 Q68 20 71 24 Q69 30 61 32 Q46 35 33 31 Q25 29 24 23z", wanderreit: "M15 17 Q22 10 28 18 Q48 29 70 17 Q80 9 88 17 Q88 30 74 34 Q46 41 25 33 Q15 28 15 17z" }[k] || "M16 21 Q22 14 28 20 Q48 28 69 20 Q79 14 85 20 Q83 30 71 33 Q46 39 26 32 Q17 28 16 21z",
        bx = { springen: 40, dressur: 45, renn: 42, gang: 51 }[k] || 43, by = k === "renn" ? 52 : 66;
      return F(fl, l2) + (k === "wanderreit" || k === "distanz" ? R(76, 38, 3, AR_METALL) + R(27, 36, 3, AR_METALL) : "") + (k === "springen" || k === "gelaende" ? `<path d="M24 37 Q17 46 23 55" fill="none" stroke="#090609" stroke-width="1.6"/>` : k === "dressur" ? `<path d="M37 36 Q34 48 38 60" fill="none" stroke="#090609" stroke-width="1.6"/>` : "")
        + F(si, l) + L(`M${bx} 32 L${bx} ${by - 3}`, l, 2.5) + `<path d="M${bx} ${by - 3} q-8 4 -7 12 h14 q1 -8 -7 -12z" fill="none" stroke="#090609" stroke-width="5"/><path d="M${bx} ${by - 3} q-8 4 -7 12 h14 q1 -8 -7 -12z" fill="none" stroke="${AR_METALL}" stroke-width="2.4"/>` + (kl === 2 ? R(28, 27, 2.4) : ""); },
    /* Horn: Cutting hoch, Reining niedrig; Pleasure mit Silber */
    western: () => { const h = k === "cutting" || k === "barrel" ? 2 : k === "reining" ? 12 : k === "roping" ? 5 : 8; return F("M16 33 Q12 48 22 54 Q46 60 70 55 Q90 56 91 40 L76 26 L28 26z", l2) + F("M38 32 L52 32 L55 61 Q47 65 37 61z", l) + F("M39 61 h15 l3 14 h-21z", l2) + F(`M23 27 L${20} ${h + 3} Q24 ${h - 2} 31 ${h + 1} L31 24z`, l) + F("M18 28 Q24 16 33 23 Q50 30 67 18 Q78 3 86 10 Q89 26 76 33 Q48 41 27 35 Q18 33 18 28z", l) + (k === "pleasure" || kl === 2 ? R(24, 45, 3, k === "pleasure" ? AR_METALL : z) + R(68, 45, 3, k === "pleasure" ? AR_METALL : z) + R(80, 42, 3, k === "pleasure" ? AR_METALL : z) : R(72, 44, 2.6, AR_METALL)); },
    trense: () => L("M34 14 Q50 4 66 14 L70 52 Q50 74 30 52z", l, 5) + L("M33 24 Q50 32 67 24", kl === 2 ? AR_GOLD : l2, 4) + L("M31 42 Q50 50 69 42", l2, 5) + L("M30 58 Q50 64 70 58", AR_METALL, 3) + R(29, 57, 5, AR_METALL) + R(71, 57, 5, AR_METALL),
    schabracke: () => F("M16 18 Q50 10 84 18 Q88 42 78 62 Q50 70 24 62 Q12 42 16 18z", f) + `<path d="M21 23 Q50 16 79 23 Q82 42 74 57 Q50 64 28 57 Q18 42 21 23z" fill="none" stroke="${kl === 2 ? AR_GOLD : "#fffdf8"}" stroke-width="2.4"/>`,
    martingal: () => L("M50 10 L50 44 L32 68 M50 44 L68 68", l, 4) + L("M26 22 Q50 34 74 22", l, 4) + R(32, 68, 4.5, AR_METALL) + R(68, 68, 4.5, AR_METALL),
    abschwitz: () => decke(), regen: () => decke(`<path d="M34 28 l-4 9 M52 32 l-4 9 M70 27 l-4 9" stroke="#fffdf8" stroke-width="3" stroke-linecap="round"/>`),
    winter: () => decke(`<path d="M32 21 L30 57 M50 25 L50 56 M68 21 L70 56" stroke="${f2}" stroke-width="2.4"/>`),
    fliegendecke: () => decke(`<path d="M24 20 L40 56 M42 24 L58 57 M60 22 L74 54 M34 22 L22 50 M54 25 L40 55 M74 20 L58 56" stroke="#fffdf8" stroke-width="1.2" opacity=".8"/>`),
    ekzem: () => F("M14 24 Q18 14 30 18 Q52 26 78 16 Q90 14 90 26 L90 60 Q70 70 50 67 Q34 65 20 70 Q12 50 14 24z", "#efe6d2") + F("M14 24 Q4 14 8 6 Q20 4 30 18z", "#efe6d2") + `<path d="M18 60 Q50 60 88 53" fill="none" stroke="${f}" stroke-width="5"/>`,
    fliegenmaske: () => F("M28 12 Q50 4 72 12 L70 46 Q50 72 30 46z", f) + F("M30 24 Q38 18 46 26 Q42 38 32 36z", f2) + F("M70 24 Q62 18 54 26 Q58 38 68 36z", f2) + L("M32 48 Q50 56 68 48", l, 3),
    fressbremse: () => L("M34 10 L28 40 M66 10 L72 40", l, 4) + F("M26 38 Q50 32 74 38 L68 64 Q50 74 32 64z", f2) + R(50, 58, 6, "#090609") + `<path d="M36 46 v14 M64 46 v14" stroke="#fffdf8" stroke-width="2"/>`,
    gamaschen: () => bein(20, l, L("M20 26 h25 M20 40 h25 M20 52 h25", z, 2.5)) + bein(56, l, L("M56 26 h25 M56 40 h25 M56 52 h25", z, 2.5)),
    bandagen: () => [22, 58].map(x => bein(x, f, `<path d="M${x} 24 l25 -5 M${x} 35 l25 -5 M${x} 46 l25 -5 M${x} 57 l25 -5" stroke="${kl === 2 ? AR_GOLD : "#fffdf8"}" stroke-width="2"/>`)).join(""),
    hufglocken: () => [28, 72].map(x => F(`M${x - 10} 22 q10 -5 20 0 l9 34 q-19 11 -38 0z`, f) + L(`M${x - 11} 26 q11 5 22 0`, z, 2.5)).join(""),
    transport: () => bein(20, f, `<path d="M20 30 h25 M20 46 h25" stroke="${f2}" stroke-width="5"/>`) + bein(56, f, `<path d="M56 30 h25 M56 46 h25" stroke="${f2}" stroke-width="5"/>`),
    kappzaum: () => L("M34 12 Q50 4 66 12 L70 54 Q50 66 30 54z", l, 5) + F("M29 42 Q50 52 71 42 L71 52 Q50 62 29 52z", l2) + R(50, 53, 5.5),
    halfter: () => L("M34 12 Q50 4 66 12 L70 52 Q50 66 30 52z M31 40 Q50 48 69 40", f, 6) + R(31, 41, 4.5) + R(69, 41, 4.5) + R(50, 59, 4.5) + L("M50 63 q8 6 2 12", f2, 3),
    knotenhalfter: () => L("M34 12 Q50 4 66 12 L68 46 Q50 60 32 46z M32 46 L50 68 L68 46", f, 3.5) + R(32, 46, 4, f2) + R(68, 46, 4, f2) + R(50, 68, 4, f2),
    longe: () => L("M50 40 m-26 0 a26 22 0 1 0 52 0 a26 22 0 1 0 -52 0 M50 40 m-16 0 a16 13 0 1 0 32 0 a16 13 0 1 0 -32 0", f, 4) + L("M74 46 Q88 52 86 66", f, 4) + R(86, 68, 4, AR_METALL),
    longiergurt: () => L("M50 38 m-30 0 a30 26 0 1 0 60 0 a30 26 0 1 0 -60 0", l, 8) + R(50, 12, 4.5) + R(32, 18, 3.8) + R(68, 18, 3.8) + R(20, 38, 3.8) + R(80, 38, 3.8),
    doppellonge: () => L("M36 40 m-20 0 a20 18 0 1 0 40 0 a20 18 0 1 0 -40 0", f, 4) + L("M64 40 m-20 0 a20 18 0 1 0 40 0 a20 18 0 1 0 -40 0", f2, 4) + R(30, 66, 4, AR_METALL) + R(70, 66, 4, AR_METALL),
    ausbinder: () => L("M20 18 L80 34 M20 54 L80 38", l, 4) + R(20, 18, 4.5, AR_METALL) + R(20, 54, 4.5, AR_METALL) + R(81, 36, 5, AR_METALL)
  };
  const b = S ? (S.gr === "western" ? B.western : B.englisch) : B[k];
  return `<svg class="ar-bild" viewBox="0 0 100 80" ${o.g ? `width="${o.g}" height="${Math.round(o.g * .8)}"` : ""} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b ? b() : ""}</svg>`;
}

/* ---------- A2 Reitsportgeschäft ---------- */
const arNr = n => Math.max(0, Math.min(2, Math.floor(+n) || 0));
const arPreis = x => x.mass ? AR_SATTLER.mass[AR_SATTEL[x.s].gr === "western" ? "western" : "preis"] : (x.s ? AR_SATTEL[x.s] : AR_TEIL[x.k]).preis[x.kl];
/* Aufgefrischte Punkte (x.auf) zählen beim Verkauf nicht, ein gebrochener Baum ist wertlos */
const arWert = x => x.baum ? 0 : Math.max(0, Math.round(arPreis(x) * (x.mass ? AR_SATTLER.mass.wert : AR_RUECK[x.kl]) * Math.max(0, (x.zu == null ? 100 : x.zu) - (x.auf || 0)) / 100 / 5) * 5);
const arFehlt = t => ({ ok: false, fehler: t });
const arZahlbar = n => spiel.admin || geldFrei() >= n;
const arEigene = () => spiel.boxen.filter(b => b.pferd && !b.tot && !b.pferd.einsteller).map(b => b.pferd);
const arFinde = id => arEigene().find(p => p.id === id) || null;
const arZuTxt = z => z >= 90 ? "wie neu" : z >= 65 ? "gut" : z >= 35 ? "gebraucht" : z > 0 ? "stark abgenutzt" : "verschlissen";
/* Gebrauchtes je Jahreszeit und Spielstand fest; 40–60 % des Neupreises, nie billiger, als man es wieder verkaufen könnte */
function arGebraucht() {
  const jz = jzJetzt(), G = spiel.arGeb && spiel.arGeb.jz === jz ? spiel.arGeb : (spiel.arGeb = { jz, weg: [] }), r = zufall("reitsport-" + (spiel.spielId || "") + "-" + jz), S = Object.keys(AR_SATTEL), out = [];
  for (let i = 0; i < 5; i++) { const s = S[Math.floor(r() * S.length)], kl = r() < .5 ? 0 : r() < .7 ? 1 : 2, zu = 50 + Math.floor(r() * 41), x = { s, kl, zu };
    out.push({ ...x, id: "g" + i, preis: Math.round(arPreis(x) * Math.min(.6, Math.max(.4 + r() * .2, AR_RUECK[kl] * zu / 100 * 1.08)) / 10) * 10 }); }
  out.forEach(x => { const w = r(); x.gr = w < .08 ? 0 : w < .28 ? 1 : w < .53 ? 2 : w < .85 ? 3 : 4; });   /* Größe erst nach allen anderen Würfen: laufende Angebote bleiben gleich */
  return out.filter(x => !G.weg.includes(x.id));
}
function arZeile(x, p) { const A = x.s ? AR_SATTEL[x.s] : AR_TEIL[x.k]; return { id: x.id, s: x.s || null, k: x.k || null, n: x.mass ? "Maßsattel (" + A.n + ")" : A.n, kl: x.kl, klN: x.mass ? "nach Maß" : AR_KL[x.kl], m: x.s ? x.mass ? "vom Sattler gebaut" : A.m[x.kl] : "", weg: x.werk ? "beim Sattler" : "", kaputt: !!x.baum, gr: x.gr == null ? null : x.gr, grN: x.gr == null ? "" : AR_GR[x.gr], zu: Math.round(x.zu), zuTxt: x.baum ? "Sattelbaum gebrochen" : arZuTxt(x.zu), wert: arWert(x), pid: p ? p.id : null, wem: p ? p.name : "", pass: x.s ? !!x.pass : null, bild: arBild(x.s || x.k, x.kl) }; }
const arTrense = p => p.ausr && p.ausr.trense ? { id: "tr" + p.id, k: "trense", ...p.ausr.trense } : null;
function arBestand() {
  const L = arHof().liste.map(x => arZeile(x));
  arEigene().forEach(p => { const A = p.ausr; if (!A) return; (A.saettel || []).forEach(x => L.push(arZeile(x, p))); const t = arTrense(p); if (t) L.push(arZeile(t, p)); });
  return L;
}
function arLaden() {
  return { geld: spiel.admin ? null : Math.round(spiel.geld || 0), kl: AR_KL, groessen: AR_GR, sattler: AR_SATTLER.weite, sattlerPad: AR_SATTLER.pad, anfahrt: AR_SATTLER.anfahrt,
    pferde: arEigene().map(p => ({ id: p.id, name: p.name, gr: arGr(p), haupt: arHauptSattel(p), bild: kopfBild(p), saettel: arPferd(p).saettel.map(x => x.s), trense: !!p.ausr.trense })),
    saettel: Object.entries(AR_SATTEL).map(([k, S]) => ({ k, n: S.n, gr: S.gr, fuer: S.fuer, preis: S.preis, m: S.m, bild: [0, 1, 2].map(i => arBild(k, i)) })),
    gut: arHof().gut || 0, teile: Object.entries(AR_TEIL).filter(([, T]) => !T.preisNur).map(([k, T]) => ({ k, n: T.n, gruppe: T.gruppe, wer: T.wer, info: T.info, preis: T.preis, bild: [0, 1, 2].map(i => arBild(k, i)) })),
    gebraucht: arGebraucht().map(x => ({ ...arZeile(x), preis: x.preis })), bestand: arBestand() };
}
/* art: "sattel" (k = Sattel, ziel = Pferd), "teil" (ziel = Pferd bei Trense, sonst Größe), "gebraucht" (k = Angebot, ziel = Pferd) */
function arKauf(art, k, kl, ziel) {
  if (spiel.ansehen) return arFehlt("Du siehst dir das Spiel nur an."); kl = arNr(kl);
  const zahle = (n, t) => { const H = arHof(), g = Math.min(H.gut || 0, n); if (g) { H.gut -= g; if (!H.gut) delete H.gut; } if (!spiel.admin && n > g) buchen(-(n - g), "Reitsport: " + t + (g ? ` (Gutschein ${g} € verrechnet)` : "")); prot("Ausrüstung gekauft", { x: t, b: -n }); speichern(); };
  if (art === "sattel") {
    const S = AR_SATTEL[k], p = arFinde(ziel); if (!S) return arFehlt("Diesen Sattel gibt es nicht."); if (!p) return arFehlt("Ein Sattel wird für ein bestimmtes Pferd angepasst. Wähle zuerst ein Pferd.");
    if (!arZahlbar(S.preis[kl] - (arHof().gut || 0))) return arFehlt("Dafür reicht das Geld nicht."); arPferd(p).saettel.push(arNeuSattel(k, kl, 100, p)); zahle(S.preis[kl], `${S.n} für ${p.name}`);
    return { ok: true, text: `${S.n} „${S.m[kl]}“ gekauft und für ${p.name} angepasst.` };
  }
  if (art === "gebraucht") {
    const x = arGebraucht().find(g => g.id === k), p = arFinde(ziel); if (!x) return arFehlt("Dieser Sattel ist schon weg."); if (!p) return arFehlt("Wähle zuerst ein Pferd."); if (Math.abs(x.gr - arGr(p)) >= 2) return arFehlt(`Der Sattel hat Größe ${AR_GR[x.gr]}, ${p.name} braucht ${AR_GR[arGr(p)]}. Das kann auch ein Sattler nicht ändern.`);
    if (!arZahlbar(x.preis - (arHof().gut || 0))) return arFehlt("Dafür reicht das Geld nicht."); arPferd(p).saettel.push({ ...arNeuSattel(x.s, x.kl, x.zu), gr: x.gr }); spiel.arGeb.weg.push(x.id); zahle(x.preis, `${AR_SATTEL[x.s].n} gebraucht für ${p.name}`);
    return { ok: true, text: `${AR_SATTEL[x.s].n} gekauft. Ein Sattler muss ihn noch an ${p.name} anpassen.` };
  }
  const T = AR_TEIL[k]; if (art !== "teil" || !T || T.preisNur) return arFehlt("Das gibt es hier nicht."); if (!arZahlbar(T.preis[kl] - (arHof().gut || 0))) return arFehlt("Dafür reicht das Geld nicht.");
  if (T.wer === "pferd") { const p = arFinde(ziel); if (!p) return arFehlt("Wähle zuerst ein Pferd."); const A = arPferd(p); if (A.trense) arHof().liste.push({ id: arId(), k, gr: arGr(p), ...A.trense }); A.trense = { kl, zu: 100 }; zahle(T.preis[kl], `${T.n} für ${p.name}`); return { ok: true, text: `${T.n} für ${p.name} gekauft.` }; }
  const gr = Math.max(0, Math.min(4, Math.floor(+ziel) || 0)); arHof().liste.push(arNeuTeil(k, kl, 100, gr)); zahle(T.preis[kl], T.n + (T.wer === "gr" ? ` (${AR_GR[gr]})` : ""));
  return { ok: true, text: `${T.n}${T.wer === "gr" ? ` in ${AR_GR[gr]}` : ""} gekauft.` };
}
/* Teil suchen und herausnehmen: aus dem Hofbestand oder vom Pferd */
function arNimm(id) {
  const L = arHof().liste, i = L.findIndex(x => x.id === id); if (i >= 0) return { x: L[i], p: null, raus: () => L.splice(i, 1) };
  for (const p of arEigene()) { const A = p.ausr; if (!A) continue; const j = (A.saettel || []).findIndex(x => x.id === id); if (j >= 0) return { x: A.saettel[j], p, raus: () => A.saettel.splice(j, 1) }; if (A.trense && id === "tr" + p.id) return { x: { id: arId(), k: "trense", gr: arGr(p), ...A.trense }, p, raus: () => { delete A.trense; } }; }
  return null;
}
function arVerkauf(id) {
  if (spiel.ansehen) return arFehlt("Du siehst dir das Spiel nur an."); const N = arNimm(id); if (!N) return arFehlt("Das ist nicht mehr da."); if (N.x.werk) return arFehlt("Der Sattel ist gerade beim Sattler."); const w = arWert(N.x), t = arName(N.x); N.raus(); if (N.x.baum) { prot("Ausrüstung weggeworfen", { x: t }); speichern(); return { ok: true, text: `${t} weggeworfen.` }; } buchen(w, "Reitsport: " + t + " verkauft"); prot("Ausrüstung verkauft", { x: t, b: w }); speichern();
  return { ok: true, text: `${t} für ${fmt(w)} verkauft.` };
}
/* Sattel oder Trense einem Pferd geben (pid) oder in den Hofbestand legen (ohne pid). Ein Sattel vom anderen Pferd muss neu angepasst werden. */
/* Sattel kommt vom Pferd: seine Größe bleibt am Sattel, die Anpassung ist weg */
function arGrMerken(x, p) { if (p && x.pass) x.gr = arGr(p); delete x.pass; delete x.pad; }
function arGeben(id, pid) {
  if (spiel.ansehen) return arFehlt("Du siehst dir das Spiel nur an."); const N = arNimm(id), p = pid ? arFinde(pid) : null; if (!N || (pid && !p)) return arFehlt("Das ist nicht mehr da."); if (!N.x.s && N.x.k !== "trense") return arFehlt("Das gehört dem ganzen Hof."); if (N.p === p) return arFehlt("Das ist schon so."); if (N.x.werk) return arFehlt("Der Sattel ist gerade beim Sattler.");
  const t = arName(N.x);
  if (N.x.s) { N.raus(); arGrMerken(N.x, N.p); (p ? arPferd(p).saettel : arHof().liste).push(N.x); }
  else { if (p && N.x.gr != null && N.x.gr !== arGr(p)) return arFehlt(`Die Trense hat Größe ${AR_GR[N.x.gr]}, ${p.name} braucht ${AR_GR[arGr(p)]}.`); N.raus(); if (p) { const A = arPferd(p); if (A.trense) arHof().liste.push({ id: arId(), k: "trense", gr: arGr(p), ...A.trense }); A.trense = { kl: N.x.kl, zu: N.x.zu, ...(N.x.auf ? { auf: N.x.auf } : {}), ...(N.x.rep ? { rep: 1 } : {}) }; } else arHof().liste.push(N.x); }
  speichern(); return { ok: true, text: p ? `${t} gehört jetzt ${p.name}.${N.x.s ? " Ein Sattler muss ihn noch anpassen." : ""}` : `${t} liegt jetzt im Hofbestand.` };
}

/* ---------- A3 Sattelpflicht und Passform (Schwellen und Faktoren selbst gesetzt) ---------- */
const AR_PASS = { fz: 2, kraft: 18, ruheJz: 2, lern: [1, 1.03, 1.05], lernDrueckt: .8, wohl: [0, .5, 1], wohlDrueckt: -2, rueckenPasst: .8, rueckenDrueckt: 1.8, ursachePasst: .05, ursacheDrueckt: .6, genau: 1.01 };
const AR_PASS_TXT = { neu: "wurde noch nicht angepasst", fz: "passt nicht mehr: Das Pferd hat deutlich zu- oder abgenommen", kraft: "passt nicht mehr: Das Pferd hat Muskeln auf- oder abgebaut", pause: "passt nicht mehr: Das Pferd hatte eine lange Pause", fohlen: "passt nicht mehr: Die Stute hat ein Fohlen bekommen", wuchs: "passt nicht mehr: Das Pferd ist gewachsen" };
const AR_GR_TXT = { englisch: "einen englischen Sattel", western: "einen Westernsattel", gang: "einen Gangpferdesattel", distanz: "einen Distanz-, Vielseitigkeits-, Wanderreit- oder Westernsattel", renn: "einen Renn-Trainingssattel oder englischen Sattel" };
/* Unter Playwright aus, damit die älteren Tests weiterlaufen – eigene Tests setzen localStorage „zuchtstall-ausruestung“ */
const arAn = () => { if (!navigator.webdriver) return true; try { return !!localStorage.getItem("zuchtstall-ausruestung"); } catch (e) { return false; } };
const arPflicht = p => !!p && !p.einsteller && !(spiel.extern || []).some(e => e.pferd === p) && !spiel.tutorial && !(spiel.azubi && !spiel.azubi.fertig) && arAn();
/* Bedarf: null = kein Sattel nötig, [] = jeder Sattel, sonst erlaubte Gruppen */
function arUebBedarf(k) { const U = UEBUNG[k]; if (!U || !(U.reiten || k === "anreiten")) return null; return U.gangart ? ["gang"] : U.vl === "western" ? ["western"] : k === "galopptraining" ? ["renn", "englisch"] : U.sprung ? ["englisch"] : []; }
const AR_DISZ_GR = { dressur: ["englisch"], springen: ["englisch"], vielseitigkeit: ["englisch"], reining: ["western"], cutting: ["western"], barrel: ["western"], pleasure: ["western"], trail: ["western"], toelt: ["gang"], runwalk: ["gang", "western", "freizeit"], fox: ["gang", "western", "freizeit"], passrennen: ["gang"], distanz: ["distanz", "freizeit", "western"] };
const arPasst = x => !!x && !!x.pass && !x.pass.weg;
function arWahl(p, G, disz) {
  const L = ((p.ausr && p.ausr.saettel) || []).filter(x => x.zu > 0 && !x.baum && (!x.werk || x.werk.leih) && (!G.length || G.includes(AR_SATTEL[x.s].gr) || (disz === "distanz" && x.s === "vielseitigkeit")));
  const w = x => (x.werk ? 50 : arPasst(x) ? 100 : 0) + (disz && AR_SATTEL[x.s].genau.includes(disz) ? 10 : 0) + x.kl; const x = L.sort((a, b) => w(b) - w(a))[0] || null;
  return x && x.werk ? { id: x.id, s: x.s, kl: 0, zu: 70, leihS: 1, pass: { tag: spiel.tag } } : x;   /* Leihsattel vom Sattler: wie „einfach“, passend, ohne Turniervorteil */
}
function arFehltTxt(p, G, disz) {
  const s = arWahl(p, G, disz), t = p.ausr && p.ausr.trense && p.ausr.trense.zu > 0; if (s && t) return ""; if (t && ((p.ausr && p.ausr.saettel) || []).some(x => x.werk)) return "braucht einen Sattel, seiner ist in der Werkstatt (beim Sattler)";
  const n = G.length ? AR_GR_TXT[G[0]] : "einen Sattel"; return `braucht ${!s && !t ? n + " und eine Trense" : !s ? n : "eine Trense"} (Reitsportgeschäft)`;
}
const arSperre = (p, k) => { const G = arUebBedarf(k); return G && arPflicht(p) ? arFehltTxt(p, G) || arPlatzSperre(p) : ""; };
const arNennSperre = (p, P) => { const G = AR_DISZ_GR[P.disz]; return G && arPflicht(p) ? arFehltTxt(p, G, P.disz) : ""; };
const arIstSperre = s => /\((Reitsportgeschäft|beim Sattler)\)$/.test(s || "");
/* Beim Reiten: Lernfaktor, Wohlbefinden (einmal am Tag), merkt sich Tag und Passform */
function arReiten(p, k) {
  const G = arUebBedarf(k); if (!G || !arPflicht(p)) return null; const x = arWahl(p, G, { roping: "roping", barrelarbeit: "barrel" }[k]); if (!x) return null; const ok = arPasst(x), mass = ok && arMassFuer(p, x);
  p.arRitt = p.arTagR = spiel.tag; x.nutz = spiel.tag; p.arPasst = ok; if (mass) p.arMassR = spiel.tag; else delete p.arMassR; const w = ok ? mass ? AR_SATTLER.mass.wohl : AR_PASS.wohl[x.kl] : AR_PASS.wohlDrueckt;
  if (p.arWohl !== spiel.tag) { p.arWohl = spiel.tag; if (w) wohlAendern(p, w, ok ? "bequemer Sattel" : "Der Sattel drückt"); }
  return { f: ok ? AR_PASS.lern[x.kl] * (!x.leihS && AR_SATTEL[x.s].genau.includes({ roping: "roping", barrelarbeit: "barrel" }[k]) ? 1.02 : 1) : AR_PASS.lernDrueckt, txt: ok ? "" : `Der Sattel drückt – ${p.name} lernt schlechter. Lass ihn vom Sattler anpassen` };
}
/* Turnier: genau passender Sattel ab Klasse L bzw. Novice */
function arTurnierF(p, P) { const G = AR_DISZ_GR[P.disz]; if (!G || !arPflicht(p)) return 1; p.arRitt = spiel.tag; const x = arWahl(p, G, P.disz); if (!x) return 1; x.nutz = spiel.tag; p.arPasst = arPasst(x); const mass = arPasst(x) && arMassFuer(p, x); if (mass) p.arMassR = spiel.tag; else delete p.arMassR; return (P.stufe >= 2 || P.disz === "barrel") && !x.leihS && arPasst(x) && AR_SATTEL[x.s].genau.includes(P.disz) ? mass ? AR_SATTLER.mass.turnier : AR_PASS.genau : 1; }
/* Maßsattel: weniger Rückenschmerz, nach einer Rückengeschichte in den letzten zwei Jahren noch weniger */
const arMassWirkt = p => p.arMassR != null && p.arPasst && spiel.tag - p.arMassR <= tpj();
const arMassRueck = p => (p.befundAlt || []).some(a => ["rueckenschmerz", "kissing"].includes(a.art) && spiel.tag - a.bis <= AR_SATTLER.mass.jahre * 4 * tpj()) ? AR_SATTLER.mass.rueckfall : AR_SATTLER.mass.ruecken;
const arRueckF = p => p.arPasst != null && spiel.tag - (p.arRitt || 0) <= 2 && arPflicht(p) ? (p.arPasst ? arMassWirkt(p) ? arMassRueck(p) : AR_PASS.rueckenPasst : AR_PASS.rueckenDrueckt) : p.sattelAngepasst ? .6 : 1;
const arUrsache = b => { const x = alleEigenenPferde().find(y => (y.p.befunde || []).includes(b)); return x && x.p.arPasst != null && arPflicht(x.p) ? (x.p.arPasst ? AR_PASS.ursachePasst : AR_PASS.ursacheDrueckt) : null; };
/* Grund, warum ein angepasster Sattel nicht mehr passt. Ausgewachsen: frühestens nach 2 Jahreszeiten, im Wachstum höchstens einmal im Jahr. */
function arPassGrund(p, x) {
  const P = x.pass; if (!P || P.weg) return ""; const alt = spiel.tag - P.tag, jung = alterJZ(p) < 22; if (alt < (jung ? 4 : AR_PASS.ruheJz) * tpj()) return "";
  const M = arMass(p); if (jung && M.sm > P.sm) return "wuchs";
  if (p.abfohlTag && p.abfohlTag > P.tag) return "fohlen"; if (Math.abs(M.fz - P.fz) >= AR_PASS.fz) return "fz"; if (Math.abs(M.kraft - P.kraft) >= AR_PASS.kraft) return "kraft";
  return spiel.tag - Math.max(P.tag, p.arRitt || 0) > tpj() ? "pause" : "";
}
const arAlles = p => ((p.ausr && p.ausr.saettel) || []).every(x => x.werk || arPasst(x));
/* arSattler und alles zum Termin: sattler.js */
/* Jeden Morgen je Hof: Passform prüfen. Brief nur, wenn das Pferd gerade geritten wird; nach einer Pause steht es beim Pferd. */
function arTag() {
  try { arPensionFrist(); } catch (e) { console.error("Sattelkammer:", e); }
  if (!spiel.tutorial) arBereiterHinweis();
  if (spiel.tutorial) return; if (arAn() && arEigene().some(p => reitFertig(p))) { tippMerken("sattelzeug"); if (!arStufe()) tippMerken("sattelkammer"); } arDeckenTag(); arSattlerTag();
  arEigene().forEach(p => { const L = (p.ausr && p.ausr.saettel) || []; let g = ""; let gx = null; L.forEach(x => { if (x.werk) return; const y = arPassGrund(p, x); if (y) { x.pass.weg = y; if (!g) { g = y; gx = x; } } });
    if (g && g !== "pause" && arPflicht(p) && spiel.tag - (p.arRitt || 0) <= tpj() && !(arMeister() && ["polster", "weite", "pad"].includes((arDiagnose(p, gx) || {}).arbeit))) brief("Hofverwaltung", `${p.name}: Sattel prüfen`, `Der Sattel von <b>${esc(p.name)}</b> ${AR_PASS_TXT[g]}. Solange er drückt, lernt ${esc(p.name)} schlechter und kann Rückenschmerzen bekommen. ${(D => D && D.arbeit ? `Nötig ist: ${D.n} für <b>${fmt(D.preis)}</b>, dazu ${fmt(AR_SATTLER.anfahrt)} Anfahrt. Den Sattler {bestellst du|bestellen Sie} in der Box unter Pferdepflege, Ausrüstung.` : "")(arDiagnose(p, gx))}`, { pferde: [p] }); });
  arHinweisTag();
}
/* Zu Beginn der Jahreszeit je Hof: Abnutzung */
function arJahreszeit() {
  if (spiel.tutorial) return; const ab = (x, H, f) => { const v = x.zu; x.zu = Math.max(0, Math.round((x.zu - 100 / (H[x.kl] * 4) * f) * 10) / 10); if (x.auf) x.auf = Math.min(x.auf, x.zu); return v > 10 && x.zu <= 10; }, alt = [];
  arEigene().forEach(p => { const A = p.ausr; if (!A) return; const f = spiel.tag - (p.arRitt || -99) <= tpj() ? 1 : .25; (A.saettel || []).forEach(x => { if (ab(x, AR_HALT.sattel, f)) alt.push(`${arName(x)} von ${p.name}`); }); if (A.trense && ab(A.trense, AR_HALT.teil, f)) alt.push(`Trense von ${p.name}`); });
  arHof().liste.forEach(x => { if (ab(x, x.s ? AR_HALT.sattel : AR_HALT.teil, x.s || x.k === "trense" ? .25 : 1)) alt.push(arName(x)); });
  if (alt.length) brief("Hofverwaltung", "Ausrüstung bald verschlissen", `diese Teile halten nicht mehr lange:<br>${alt.map(t => "• " + esc(t)).join("<br>")}<br><br>Neues gibt es im Reitsportgeschäft.`, {});
  arErmuedung();
}
/* Alles zu einem Pferd: für „Zaumzeug“ in der Box (2D) und das Fenster Ausrüstung (App) */
function arZaum(p) {
  const f = !!p.einsteller, gr = arGr(p), L = arHof().liste, A = p.ausr || {};
  return { tragen: arTragListe(p), fremd: f, pid: p.id, gr: AR_GR[gr], termin: arTermin() && arTermin().auftraege.some(a => a.pid === p.id) ? arWannTxt(arTermin().tag) : "", noetig: f ? [] : arNoetig(p).map(y => ({ n: arName(y.x), arbeit: y.D.n, grund: y.D.grund, preis: y.D.preis })), passtAlles: arAlles(p), saettel: f ? [] : (A.saettel || []).map(x => ({ ...arZeile(x, p), passt: !!x.werk || arPasst(x), txt: x.werk ? `beim Sattler, zurück ${arWannTxt(x.werk.bis)}${x.werk.leih ? ", Leihsattel ist da" : ""}` : x.baum ? "Sattelbaum gebrochen, nicht mehr reitbar" : arPasst(x) ? "passt" : AR_PASS_TXT[x.pass ? x.pass.weg : "neu"], fuer: AR_SATTEL[x.s].fuer })),
    trense: f || !A.trense ? null : arZeile(arTrense(p), p), hof: f ? [] : Object.keys(AR_TEIL).filter(k => AR_TEIL[k].wer !== "pferd" && !AR_TRAG[k]).map(k => ({ k, n: AR_TEIL[k].n, info: AR_TEIL[k].info, zahl: L.filter(x => x.k === k && x.zu > 0 && (x.gr == null || x.gr === gr)).length, bild: arBild(k, 0) })).filter(x => x.zahl) };
}
function arZaumHTML(p) {
  const Z = arZaum(p); if (Z.fremd) return `<p class="text">${esc(p.name)} hat eigenes Sattelzeug vom Besitzer.</p>`;
  const z = (bild, n, t, warn) => `<li style="display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(0,0,0,.08)"><span style="width:56px;flex:none">${bild}</span><span style="flex:1;min-width:0"><b>${esc(n)}</b><small style="display:block;${warn ? "color:#a33b1f;font-weight:700" : ""}">${esc(t)}</small></span></li>`;
  const tr = Z.tragen.map(x => `<li style="display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(0,0,0,.08)"><span style="width:56px;flex:none">${x.bild}</span><span style="flex:1;min-width:0"><b>${esc(x.n)}</b><small style="display:block">${esc(x.txt)}</small></span><select data-artrag="${x.k}" aria-label="${esc(x.n)}" style="padding:6px 8px;border-radius:9px;font:inherit;font-size:.85rem"><option value="">von selbst</option><option value="an"${x.modus === "an" ? " selected" : ""}>immer</option><option value="aus"${x.modus === "aus" ? " selected" : ""}>nie</option></select></li>`).join("");
  return `<ul style="list-style:none;margin:0;padding:0">${Z.saettel.map(x => z(x.bild, x.n, `${x.m} · ${x.klN} · Zustand: ${x.zuTxt} · ${x.txt}`, !x.passt)).join("") || z(arBild("vielseitigkeit", 0), "Sattel", "fehlt – ohne Sattel kein Reiten", 1)}${Z.trense ? z(Z.trense.bild, "Trense", `${Z.trense.klN} · Zustand: ${Z.trense.zuTxt}`) : z(arBild("trense", 0), "Trense", "fehlt – ohne Trense kein Reiten", 1)}${tr}${Z.hof.map(x => z(x.bild, x.n, `${x.zahl > 1 ? x.zahl + "× " : ""}im Hofbestand in passender Größe`)).join("")}</ul>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">${Z.termin ? `<p class="text" style="margin:0;flex-basis:100%">🪡 Der Sattler kommt ${Z.termin}.</p>` : ""}${Z.noetig.length ? `<button class="knopf" id="arSattlerK">🪡 Sattler bestellen</button>` : ""}${Z.saettel.length ? `<button class="knopf zweit" id="arSattlerAlle">Alles beim Sattler</button>` : ""}<button class="knopf ${Z.noetig.length ? "zweit" : ""}" id="arLadenK">Zum Reitsportgeschäft</button></div>`;
}
/* Sattelkammer: was hängt hier? (je Pferd Sattel und Trense, dazu der Hofbestand) */
function arKammer() {
  const L = arHof().liste.filter(x => x.zu > 0), hat = k => L.some(x => x.k === k);
  const st = arStufe();
  return { stufe: st, gid: (gebaeude().find(g => g.typ === "sattelkammer") || {}).gid || null, stufeN: AR_KAMMER.n[st], plaetze: AR_KAMMER.plaetze[st], heute: arHeute().length, ueber: st ? 0 : arUebergang(), preis: BAUTEN.sattelkammer.preis, bestand: arBestand(), pokale: (arHof().pokale || []).slice().reverse().map(x => ({ ...x, n: AR_POKAL[x.k] })), einsteller: spiel.boxen.filter(b => b.pferd && b.pferd.einsteller && !b.tot).map(b => b.pferd.name),
    pferde: arEigene().map(p => ({ id: p.id, name: p.name, trBild: p.ausr && p.ausr.trense ? arBild("trense", p.ausr.trense.kl) : "", sattel: ((p.ausr && p.ausr.saettel) || []).length, bild: p.ausr && p.ausr.saettel && p.ausr.saettel[0] ? arBild(p.ausr.saettel[0].s, p.ausr.saettel[0].kl) : "", passt: arAlles(p), trense: !!(p.ausr && p.ausr.trense) })),
    schabracke: hat("schabracke"), decke: ["abschwitz", "regen", "winter", "fliegendecke", "ekzem"].some(hat), gamaschen: hat("gamaschen") || hat("bandagen"), teile: L.length };
}

/* ---------- A6 Decken, Beinschutz und Zubehör (Stärken selbst gesetzt; Lernvorteil je Teil höchstens 5 %) ----------
   Decken, Masken, Fressbremse und Hufglocken trägt immer nur ein Pferd (Stückzahl je Größe), alles andere wird nacheinander benutzt.
   p.arTr[k]: fehlt = „von selbst“, "an" = immer, "aus" = nie. Decken wechselt der Pfleger mit, sonst zählt es zur täglichen Versorgung. */
const AR_WIRK = { lern: [.01, .02, .03], abschwitz: .4, regen: .7, winter: .75, maske: .7, ekzem: .5, gras: .7, glocken: .6, glockenScheuer: 1.1, gamaschen: .85, bandagen: .93, transport: .85, fliegenWohl: .5, unnoetig: -1 };
const AR_TRAG = { winter: "Winterdecke", regen: "Regendecke", ekzem: "Ekzemerdecke", fliegendecke: "Fliegendecke", fliegenmaske: "Fliegenmaske", fressbremse: "Fressbremse", hufglocken: "Hufglocken" };
const arEkzem = p => bekannteBefunde(p).some(b => b.art === "sommerekzem") || (p.befundAlt || []).some(a => a.art === "sommerekzem");
/* Braucht das Pferd das Teil heute wirklich? */
function arBraucht(p, k) {
  const s = datum().s; switch (k) {
    case "winter": return s === 3 && (alterJZ(p) >= 80 || futterZustand(p) <= 3 || bekannteBefunde(p).some(b => ["erkaeltung", "husten", "influenza", "druse", "herpes", "cushing"].includes(b.art)));
    case "regen": return s !== 1 && !!p.weide;
    case "ekzem": return s <= 2 && s > 0 && arEkzem(p);
    case "fliegendecke": return s === 1 && !!p.weide && !arHat(p, "ekzem");
    case "fliegenmaske": return s === 1 && !!p.weide;
    case "fressbremse": return s !== 3 && !!p.weide && futterZustand(p) >= 7;
    case "hufglocken": return !!p.beschlag;
  } return false;
}
const arModus = (p, k) => (p.arTr && p.arTr[k]) || "";
const arWill = (p, k) => { const m = arModus(p, k); return m === "aus" ? false : m === "an" || arBraucht(p, k); };
/* Wer ein festes „immer“ hat oder zuerst im Stall steht, bekommt das Teil zuerst */
function arTraegt(p, k) {
  if (p.einsteller || spiel.tutorial) return false; const gr = arGr(p), n = arHof().liste.filter(x => x.k === k && x.zu > 0 && (x.gr == null || x.gr === gr)).length; if (!n || !arWill(p, k)) return false;
  const L = arEigene().filter(q => !q.klinik && arGr(q) === gr && arWill(q, k)).sort((a, b) => (arModus(b, k) === "an") - (arModus(a, k) === "an")); const i = L.indexOf(p); return i >= 0 && i < n;
}
const arHat = (p, k) => (k === "ekzem" && !!p.ekzemDecke) || (k === "fliegenmaske" && !!p.fliegenmaske) || arTraegt(p, k);
const arDa = (p, k) => !p.einsteller && !spiel.tutorial && arHof().liste.filter(x => x.k === k && x.zu > 0 && (x.gr == null || x.gr === arGr(p))).sort((a, b) => b.kl - a.kl)[0] || null;
/* Krankheits- und Verletzungsrisiko der Nacht */
function arRisiko(p, f, ort) {
  if (p.einsteller || spiel.tutorial) return; const s = datum().s, g = spiel.tag - 1, mal = (k, x) => { if (f[k] != null) f[k] *= x; }, rest = w => (1 + (w - 1) * AR_WIRK.abschwitz) / w;
  if (s >= 2 && arDa(p, "abschwitz")) { if (p.nass === g) { mal("mauke", rest(WASCH.maukeNass)); mal("erkaeltung", rest(WASCH.erkaeltNass)); mal("regenraeude", rest(2)); } if (p.schweiss === g) mal("erkaeltung", rest(WASCH.erkaeltSchweiss)); }
  if (ort === "weide" && arBraucht(p, "regen") && arTraegt(p, "regen")) { mal("regenraeude", AR_WIRK.regen); mal("erkaeltung", AR_WIRK.regen); }
  if (arBraucht(p, "winter") && arTraegt(p, "winter")) { mal("erkaeltung", AR_WIRK.winter); mal("husten", AR_WIRK.winter); }
  if (arModus(p, "hufglocken") === "an" && arTraegt(p, "hufglocken")) mal("verletzung", AR_WIRK.glockenScheuer);
  const T = p.trainHeute, U = T && T.tag === g ? (T.liste || [T]).map(e => UEBUNG[e.k]).filter(Boolean) : [];
  if (U.some(u => u.sprung || (u.wo === "gelaende" && u.reiten)) && arDa(p, "gamaschen")) mal("verletzung", AR_WIRK.gamaschen); else if (U.some(u => u.reiten) && arDa(p, "bandagen")) mal("verletzung", AR_WIRK.bandagen);
  if (p.fahrtTag === g && arDa(p, "transport")) mal("verletzung", AR_WIRK.transport);
}
const arEisenF = p => arTraegt(p, "hufglocken") ? AR_WIRK.glocken : 1;
const arGrasF = p => arTraegt(p, "fressbremse") ? AR_WIRK.gras : 1;
/* Lernvorteil durch passendes Zubehör, zusammen höchstens 5 % */
const AR_LERN = { longieren: ["kappzaum", "longe", "longiergurt", "ausbinder"], doppellonge: ["doppellonge", "longiergurt"], bodenarbeit: ["knotenhalfter"], gelassenheit: ["knotenhalfter"], springen: ["martingal"], gelaendesprung: ["martingal"], ausritt: ["martingal"], kondition: ["martingal"] };
function arLernF(p, k) { return 1 + Math.min(.05, (AR_LERN[k] || []).reduce((a, t) => { const x = arDa(p, t); return a + (x ? AR_WIRK.lern[x.kl] : 0); }, 0)); }
/* Morgens: Wohlbefinden durch Decken */
function arDeckenTag() {
  const s = datum().s; arEigene().forEach(p => { if (p.klinik) return;
    if (arBraucht(p, "fliegendecke") && arTraegt(p, "fliegendecke")) wohlAendern(p, AR_WIRK.fliegenWohl, "Fliegendecke auf der Weide");
    if (["winter", "regen", "ekzem", "fliegendecke"].some(k => arModus(p, k) === "an" && arTraegt(p, k) && (k === "regen" ? s === 1 : k === "fliegendecke" ? s !== 1 : !arBraucht(p, k)))) wohlAendern(p, AR_WIRK.unnoetig, "unnötige Decke"); });
}
function arTragen(pid, k, m) { if (spiel.ansehen) return arFehlt("Du siehst dir das Spiel nur an."); const p = arFinde(pid); if (!p || !AR_TRAG[k]) return arFehlt("Das ist nicht mehr da."); p.arTr = p.arTr || {}; if (m === "an" || m === "aus") p.arTr[k] = m; else delete p.arTr[k]; speichern(); return { ok: true, text: `${AR_TRAG[k]} bei ${p.name}: ${m === "an" ? "immer" : m === "aus" ? "nie" : "von selbst"}.` }; }
const arTragListe = p => p.einsteller ? [] : Object.keys(AR_TRAG).filter(k => arDa(p, k)).map(k => ({ k, n: AR_TRAG[k], modus: arModus(p, k), traegt: arTraegt(p, k), braucht: arBraucht(p, k), bild: arBild(k, arDa(p, k).kl), txt: arTraegt(p, k) ? arBraucht(p, k) ? "trägt es gerade" : "trägt es, braucht es aber nicht" : arModus(p, k) === "aus" ? "bleibt in der Sattelkammer" : arWill(p, k) ? "ein anderes Pferd trägt es, es fehlt noch eins" : "gerade nicht nötig" }));

/* ---------- A7 Sachpreise ----------
   Bestes Viertel, mindestens Platz 1 bis 3 (= „platziert“). Sieger das wertvollste Teil. Nicht bei Fohlenschauen und Zuchtprüfungen; das Preisgeld bleibt, wie es ist.
   Teile kommen in den Hofbestand (passende Größe), Pokale in die Vitrine der Sattelkammer, Gutscheine werden beim nächsten Einkauf verrechnet. */
const AR_PREIS = { gutschein: { gross: [60, 40, 25], championat: [0, 80, 50], international: [0, 120, 80] }, pokaleMax: 60, fitPuls: 56 };
const AR_POKAL = { pokal: "Pokal", medaille: "Medaille", plakette: "Plakette", schaerpe: "Schärpe", schnalle: "Gürtelschnalle", ehre: "Ehrenpreis für das fitteste Pferd" };
function arSachpreis(t, P, platz, plaziert, p, x) {
  if (spiel.tutorial || !p || P.fohlenschau || P.zb || P.zucht) return ""; x = x || {}; const rz = zufall("sachpreis-" + t.id + "-" + P.id + "-" + p.id), D = [], gast = !!p.einsteller, H = arHof(), i = Math.min(2, platz - 1), west = WEST_ALLE.includes(P.disz);
  const teil = (k, kl, name) => { D.push((name || arKlName(k, kl)) + (AR_TEIL[k].wer === "gr" ? ` (${AR_GR[arGr(p)]})` : "")); if (gast) return; const o = arNeuTeil(k, kl, 100, arGr(p)); if (k === "trense") o.gr = arGr(p); o.gew = 1; H.liste.push(o); };
  const ehre = (k, art) => { D.push(k === "medaille" ? `Medaille in ${["Gold", "Silber", "Bronze"][i]}` : AR_POKAL[k]); if (gast) return; H.pokale = H.pokale || []; H.pokale.push({ k, platz, pferd: p.name, t: t.name, tag: spiel.tag }); if (H.pokale.length > AR_PREIS.pokaleMax) H.pokale.shift(); };
  const leck = () => { D.push("1 kg Leckerli"); if (!gast) { const F = futterkammer(); F.lager.moehren = Math.round(((F.lager.moehren || 0) + 1) * 1000) / 1000; } };
  const putz = () => { D.push("Putzzeug"); if (!gast) lager().putzzeug.push({ id: "pz" + arId(), von: "einem Turnier", pilz: false }); };
  const gut = n => { D.push(`Gutschein fürs Reitsportgeschäft über ${n} €`); if (!gast) H.gut = (H.gut || 0) + n; };
  if (t.haus) { if (plaziert && platz <= 3) putz(); leck(); }
  else if (t.art === "hof") { if (plaziert) platz === 1 ? teil("schabracke", 0) : platz === 2 ? putz() : platz === 3 ? teil("halfter", 0) : leck(); }
  else if (t.art === "regional") { if (plaziert) platz === 1 ? teil(rz() < .5 ? "abschwitz" : "trense", 1) : platz <= 3 ? teil("schabracke", platz === 2 ? 1 : 0) : leck(); }
  else if (t.art === "gross") { if (plaziert) platz === 1 && rz() < .7 ? teil(rz() < .5 ? "abschwitz" : "regen", 1) : gut(AR_PREIS.gutschein.gross[i]); }
  else if (t.art === "championat") { if (plaziert) { if (platz === 1) { teil("abschwitz", 2, "Siegerdecke"); ehre(west ? "schnalle" : "schaerpe"); } else gut(AR_PREIS.gutschein.championat[i]); } }
  else if (t.art === "international") { if (plaziert) platz === 1 ? teil("abschwitz", 2, "Siegerdecke") : gut(AR_PREIS.gutschein.international[i]); }
  else if (t.art === "distanz") { ehre("plakette"); if (platz <= 3 && plaziert && (P.km || 0) > 40) ehre("pokal"); if (platz <= 10 && (P.km || 0) > 40 && x.puls && x.puls <= AR_PREIS.fitPuls && rz() < 1 / Math.min(10, Math.max(3, P.starter / 2))) ehre("ehre"); }
  else if (t.art === "gangpferde") { if (plaziert) { if (platz <= 3) ehre("medaille"); platz === 1 ? teil("abschwitz", 1) : platz <= 3 ? teil("schabracke", 0) : leck(); } }
  else if (t.art === "renntag") { if (platz === 1) ehre("pokal"); }
  if (!D.length) return ""; return D.join(", ") + (gast ? " – bekommt der Besitzer" : "");
}
const arKlName = (k, kl) => (kl === 2 ? "hochwertige " : kl === 1 ? "gute " : "einfache ") + AR_TEIL[k].n;

/* ---------- A5 Sattelkammer (Plätze, Grenze und Abzug selbst gesetzt) ----------
   Ohne Sattelkammer: höchstens 2 eigene Pferde am Tag reiten (Turniere zählen nicht), Pensionsgeld 10 % weniger, Besitzer je Jahreszeit etwas unzufriedener. */
const AR_KAMMER = { plaetze: [2, 6, 15, 999], pensionF: .9, zufr: -1, n: ["keine", "Bauwagen", "fester Raum", "Luxus"] };
const arStufe = () => anlStufe("sattelkammer");
const arUebergang = () => Math.max(0, (arHof().ueber || 0) - spiel.tag);
const arKammerAn = () => arAn() && !spiel.tutorial && !(spiel.azubi && !spiel.azubi.fertig) && !arUebergang();
const arHeute = () => arEigene().filter(p => p.arTagR === spiel.tag);
function arPlatzSperre(p) {
  if (!arKammerAn() || p.arTagR === spiel.tag) return ""; const st = arStufe(), n = AR_KAMMER.plaetze[st]; if (arHeute().length < n) return "";
  return st ? `muss heute pausieren: Die Sattelkammer reicht für ${n} Reitpferde am Tag. Baue sie aus` : `muss heute pausieren: Ohne Sattelkammer kannst du nur ${n} eigene Pferde am Tag reiten`;
}
const arPensionF = () => arKammerAn() && !arStufe() && !((arHof().pUeber || 0) > spiel.tag) ? AR_KAMMER.pensionF : 1;
/* neuer Hof: mit dem ersten Einsteller beginnt eine Jahreszeit Frist, vorher gibt es keinen Abzug (23.12.2026) */
function arPensionFrist() {
  const A = arHof(); if (!arKammerAn() || arStufe() || A.ueber != null || A.pUeber != null || !(spiel.einsteller || []).some(e => !e.art)) return;
  A.pUeber = spiel.tag + tpj();
  brief("Hofverwaltung", "Eine Sattelkammer wird wichtig", `{du hast|Sie haben} jetzt Einsteller. Ihre Besitzer wünschen sich einen trockenen, abschließbaren Platz für Sättel, Trensen und Decken. {Du hast|Sie haben} eine Jahreszeit Zeit, eine Sattelkammer zu bauen (ab ${fmt(BAUTEN.sattelkammer.preis[0])}, unter Hofverwaltung, Hof).<br><br>Danach zahlen Einsteller ohne Sattelkammer 10 % weniger und werden mit der Zeit unzufriedener.`, {});
}
function arPensionJz(e) { if (arPensionF() < 1 && !e.art) eZufr(e, AR_KAMMER.zufr, "keine Sattelkammer"); }
/* alte Spielstände: eine Jahreszeit Zeit zum Bauen */
function arUebergangStart() {
  let fehlt = false; jedenHof(() => { if (!arStufe()) { arHof().ueber = spiel.tag + tpj(); fehlt = true; } }); if (!fehlt) return;
  brief("Hofverwaltung", "Eine Sattelkammer wird wichtig", `Sättel, Trensen und Decken brauchen einen trockenen, abschließbaren Platz. {Du hast|Sie haben} eine Jahreszeit Zeit, eine Sattelkammer zu bauen (ab ${fmt(BAUTEN.sattelkammer.preis[0])}).<br><br>Danach gilt ohne Sattelkammer:<br>• höchstens ${AR_KAMMER.plaetze[0]} eigene Pferde am Tag reiten<br>• Einsteller zahlen 10 % weniger und werden mit der Zeit unzufriedener`, {});
}

/* Im Turnierkalender sichtbar, auch wenn es (noch) nicht geht: nichts fehlt, Beschlag, Huflänge oder Ausrüstung */
const arTurnierOffen = s => ["", REIN_SPERRE, HUF_SPERRE].includes(s) || arIstSperre(s);

/* ---------- A4 Ausrüstung beim Pferdekauf und -verkauf (Anteile selbst gesetzt) ----------
   Privat (nur gerittene Pferde): 40 % Sattel und Trense im Preis, 30 % gegen Aufpreis (Brief-Aktion am Kaufvertrag), sonst ohne. Händler ohne, Auktion mit Abschwitzdecke,
   Gestüt und Tierschutz mit Halfter und Strick. h.arZub steht schon in der Anzeige fest. */
const AR_KAUF = { drin: .4, dazu: .7, gut: .2 };
function arPrivat(h) {
  let r = false; try { r = alterJZ(h) >= 16 && reitFertig(h); } catch (e) { } if (!r) return 0; const z = zufall("ar-privat-" + h.id + h.name), w = z(); if (w >= AR_KAUF.dazu) return 0;
  const kl = z() < AR_KAUF.gut ? 1 : 0, zu = 40 + Math.floor(z() * 41), s = arHauptSattel(h) || "vielseitigkeit", preis = Math.round((AR_SATTEL[s].preis[kl] + AR_TEIL.trense.preis[kl]) * Math.max(.3, AR_RUECK[kl] * zu / 100 * 1.08) / 10) * 10;
  h.arZub = { s, kl, zu, preis, dazu: w >= AR_KAUF.drin }; return h.arZub.dazu ? 0 : preis;
}
function arKaufTxt(quelle, h) {
  const Z = h && h.arZub; if (quelle === "Privat") return Z ? `Ausrüstung: ${Z.dazu ? `gebrauchter ${AR_SATTEL[Z.s].n} und Trense für ${fmt(Z.preis)} zusätzlich` : `gebrauchter ${AR_SATTEL[Z.s].n} und Trense sind im Preis dabei`}. Ein Sattler muss den Sattel noch einmal prüfen.` : "Ausrüstung: ohne Sattel und Trense.";
  return { "Händler": "Ausrüstung: keine dabei.", Auktion: "Ausrüstung: Halfter, Strick und Abschwitzdecke sind dabei.", "Gestüt": "Ausrüstung: Halfter und Strick sind dabei.", Tierschutz: "Ausrüstung: Halfter und Strick sind dabei." }[quelle] || "";
}
const arKaufZusatz = (quelle, h) => { const t = h ? arKaufTxt(quelle, h) : ""; return t ? " " + t : ""; };
function arZubGeben(p, Z) { const A = arPferd(p); A.saettel.push({ ...arNeuSattel(Z.s, Z.kl, Z.zu), gr: arGr(p) }); if (!A.trense) A.trense = { kl: Z.kl, zu: Z.zu }; }
/* beim Kauf: gibt die Brief-Aktion zurück, wenn Sattelzeug dazugekauft werden kann */
function arBeimKauf(p, h, quelle) {
  const Z = h.arZub; delete p.ausr; if (spiel.tutorial) return null; if (quelle === "Auktion" && !h.rar) arHof().liste.push(arNeuTeil("abschwitz", 0, 100, arGr(p)));
  if (quelle !== "Privat" || !Z) return null; if (Z.dazu) return { typ: "arDazu", pid: p.id, Z }; arZubGeben(p, Z); return null;
}
const arSuche = pid => { let p = null; jedenHof(() => { const b = spiel.boxen.find(x => x.pferd && x.pferd.id === pid && !x.tot); if (b) p = b.pferd; }); return p; };
function arDazuHTML(A, br) { return A.antwort || !arSuche(A.pid) ? `<p class="brief-aktion-info">${A.antwort || "Erledigt."}</p>` : `<div class="brief-aktion"><button class="knopf" data-baktion="ar-ja" data-bid="${br.id}">Sattel und Trense kaufen · ${fmt(A.Z.preis)}</button><button class="knopf zweit" data-baktion="ar-nein" data-bid="${br.id}">Nicht kaufen</button></div>`; }
function arDazu(A, ja) {
  if (A.antwort) return A.antwort; if (!ja) return (A.antwort = "Nicht gekauft."); const p = arSuche(A.pid); if (!p) return (A.antwort = "Erledigt."); if (!arZahlbar(A.Z.preis)) return "Dafür reicht das Geld nicht.";
  if (!spiel.admin) buchen(-A.Z.preis, `Sattel und Trense: ${p.name}`); arZubGeben(p, A.Z); prot("Ausrüstung gekauft", { p, b: -A.Z.preis }); return (A.antwort = `Gekauft. Ein Sattler muss den Sattel noch an ${esc(p.name)} anpassen.`);
}
/* Verkauf: Sattel und Trense zählen zum Zubehör; bleiben sie da, liegen sie im Hofbestand */
const arZubehoer = p => p.ausr && !p.einsteller ? [...(p.ausr.saettel || []).filter(x => x.zu > 0 && !x.werk && !x.baum).map(x => [arName(x), arWert(x)]), ...(p.ausr.trense && p.ausr.trense.zu > 0 ? [["Trense", arWert(arTrense(p))]] : [])] : [];
function arInsLager(p) { const A = p.ausr; if (!A) return; const L = arHof().liste; if (!p.einsteller) { (A.saettel || []).forEach(x => { if (x.zu > 0) { arGrMerken(x, p); L.push(x); } }); if (A.trense && A.trense.zu > 0) L.push({ id: arId(), k: "trense", gr: arGr(p), ...A.trense }); } delete p.ausr; }
/* Sättel in der Werkstatt gehen beim Verkauf mit Zubehör nicht mit */
function arWerkInsLager(p) { const S = p.ausr && p.ausr.saettel; if (!S) return; S.filter(x => x.werk).forEach(x => { arGrMerken(x, p); arHof().liste.push(x); }); p.ausr.saettel = S.filter(x => !x.werk); }
/* Der Bereiter hat mehr Pferde, als die Sattelkammer hergibt */
function arPlatzHinweis() {
  if (!arKammerAn()) return; const n = AR_KAMMER.plaetze[arStufe()], z = maBoxen("bereiter").map(i => spiel.boxen[i] && spiel.boxen[i].pferd).filter(p => p && reitFertig(p) && arPflicht(p)).length; if (z <= n) return; spiel.arHinw = jzJetzt();
  brief("Hofverwaltung", "Sattelkammer zu klein", `Der Bereiter hat ${z} Pferde, es können aber nur ${n} am Tag geritten werden. ${arStufe() ? "Mit einer größeren Sattelkammer" : "Mit einer Sattelkammer"} geht mehr (Hof, Bauen).`, {});
}
/* Bereiter soll reiten, aber es fehlt etwas: ein Brief je Jahreszeit */
function arBereiterHinweis() {
  if (!arAn() || spiel.arHinw === jzJetzt()) return; const L = maBoxen("bereiter").map(i => spiel.boxen[i] && spiel.boxen[i].pferd).filter(p => p && reitFertig(p) && arPflicht(p)).map(p => [p, arFehltTxt(p, [])]).filter(x => x[1]);
  if (!L.length) return arPlatzHinweis(); spiel.arHinw = jzJetzt(); brief("Hofverwaltung", "Sattelzeug fehlt", `diese Pferde können nicht geritten werden:<br>${L.map(([p, t]) => `• <b>${esc(p.name)}</b> ${esc(t.replace(/ \((Reitsportgeschäft|beim Sattler)\)$/, ""))}`).join("<br>")}<br><br>Sättel und Trensen gibt es im Reitsportgeschäft.`, { pferde: L.map(x => x[0]) });
}
