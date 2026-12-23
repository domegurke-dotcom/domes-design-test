/* Mustang (PLAN-MUSTANG-ZAEHMEN, 23.12.2026): Zähmen, Import aus einer US-Auffangstation, Mustang-Championat Aachen, Auktion.
   GLEICH im 2D-Spiel und in zuchtstall-app/motor (immer beide ändern). Greift erst beim Aufruf auf spiel, prot … zu.
   Preise nach echten Angaben (Quellen im Plan); alle Punkte, Tage und Aufschläge selbst gesetzt. */
const WILD = { stufen: [0, 15, 35, 55, 70, 85, 100], basis: 11, gut: 1, maessig: 0.5, falsch: -0.3,
  vertrauen: { gut: 1.5, maessig: 0.5, falsch: -1 }, alter: [[2, 5, 1], [5, 8, 0.8], [8, 13, 0.65], [13, 99, 0.5]],
  charakter: [0.8, 1.2], rueckNach: 3, rueckJeTag: 1.5, rueckAb: 5, aufgabenJeTag: 3, ma: 0.8, maSchnitt: 0.9, station: 18,
  aufschlag: 1.5, aufschlagVertrauen: 2, panel: 1000, boxTage: 2, engWohl: 4, epUebung: 1, epFertig: 20 };
const MU_STUFE = [["wild", "Füttern und Misten geht, anfassen noch nicht."], ["duldet Nähe", "Leckerli aus der Hand und die erste Berührung gehen."], ["halfterzahm", "Führen geht."],
  ["lässt sich anfassen", "Putzen, Hufschmied, Tierarzt, Weide und Sandpaddock gehen."], ["verladefromm", "Anhänger, Klinikfahrt und Verkauf gehen."], ["gezähmt", "Longe und Bodenarbeit gehen."]];
/* ab: früheste Stufe · ohr: Ohren in der Zeichnung (R, L) · dreh: Bild gespiegelt · a: [gut, mäßig, falsch] · r: Reaktion auf die falsche Antwort */
const MU_ZEICHEN = {
  kaut: { ab: 0, t: "{Name} dreht dir ein Ohr zu und kaut.", d: "Das Pferd denkt nach und entspannt sich.", ohr: { R: "vorne", L: "seite" }, a: ["Einen Schritt näher gehen", "Warten", "Schnell zugreifen"] },
  starrt: { ab: 0, t: "{Name} hebt den Kopf und starrt dich an.", d: "Das Pferd ist angespannt und will vielleicht weg.", ohr: { R: "vorne", L: "vorne" }, a: ["Stehen bleiben und ausatmen", "Seitlich weggehen", "Weitergehen"] },
  hinterhand: { ab: 0, t: "{Name} dreht dir die Hinterhand zu.", d: "Das Pferd braucht mehr Abstand. Jetzt nie dahinter stehen.", ohr: { R: "hinten", L: "hinten" }, dreh: true, a: ["Druck wegnehmen und Abstand halten", "Warten", "Hinterherlaufen"] },
  kommt: { ab: 1, t: "{Name} kommt von selbst zu dir.", d: "Das Pferd ist neugierig.", ohr: { R: "vorne", L: "vorne" }, nah: true, a: ["Ruhig stehen und kraulen", "Ein Leckerli geben", "Das Halfter überwerfen"] },
  huf: { ab: 2, t: "{Name} zieht den Huf weg.", d: "Auf drei Beinen kann ein Fluchttier nicht fliehen.", ohr: { R: "seite", L: "hinten" }, nah: true, a: ["Kurz halten, loslassen und loben", "Eine Pause machen", "Den Huf festhalten"] }
};
const MU_Q = ["gut", "maessig", "falsch"];
const MU_IMPORT = { stufe: 3, posten: { kurz: [["Pferd aus der Auffangstation", 125], ["Vorbereitung in den USA", 1500], ["Transport in den USA", 1500], ["Quarantäne, Flug, Papiere, Zoll und Steuer", 8000], ["Vermittler", 300]],
  gut: [["Pferd aus der Auffangstation", 125], ["Vorbereitung in den USA", 4000], ["Transport in den USA", 1500], ["Quarantäne, Flug, Papiere, Zoll und Steuer", 8000], ["Vermittler", 300]] },
  tage: { kurz: 10, gut: 14 }, punkte: { kurz: 35, gut: 70 }, n: { kurz: "Kurz vorbereitet", gut: "Gut vorbereitet" }, ereignis: [["reif", .19, 3, 500], ["verletzt", .05, 5, 0], ["papiere", .14, 1, 0]], pass: 80, passFrist: 2, passZuschlag: 40, ruhe: 2 };
const MU_STAAT = ["Oregon", "Nevada", "Wyoming", "Utah", "Colorado", "Kalifornien", "Montana", "Idaho"];
const MU_CHAMP = { stufe: 3, spende: 500, erfahrung: 60, erfahrungZahl: 2, punkte: 35, preise: [7000, 5000, 3000], start: 9500, max: 32000, jeNote: 1400, anteilAb: 10000,
  trainer: ["Jule Brandhorst", "Mattis Eckloh", "Svenja Kirchrode", "Ruben Haldenwang", "Tessa Wiesmoor", "Kilian Overbeck", "Merle Sandkamp", "Jannis Tiefental", "Carla Rosenwinkel", "Ole Griesbach", "Fenja Althoff", "Nico Bramstedt", "Paulina Hegemoor"],
  stufen: { leicht: ["Leicht", 0], mittel: ["Mittel", .45], schwer: ["Schwer", .7], aus: ["Auslassen", 0] },
  teile: { handling: ["Handling", "Führen, Hufe geben, Verladen"], trail: ["Trail", "Brücke, Plane und Tor"], horsemanship: ["Horsemanship", "Feine Hilfen an der Hand"] },
  show: { hand: ["An der Hand", .3], freiheit: ["Freiheit", .55], geritten: ["Geritten", .55] } };

const muZahl = () => (spiel.mustang = spiel.mustang || {});
const muRund = x => Math.round(x * 100) / 100, muKl = (x, a, b) => Math.max(a, Math.min(b, x));
const muStufe = p => { const n = (p && p.wild && p.wild.punkte) || 0; let s = 0; WILD.stufen.forEach((x, i) => { if (n >= x) s = i; }); return Math.min(5, s); };
const muText = (t, p) => { const P = pron(p); return String(t).replace(/\{Name\}/g, esc(p.name)).replace(/\{er\}/g, P.er).replace(/\{Er\}/g, P.er[0].toUpperCase() + P.er.slice(1)).replace(/\{ihm\}/g, p.geschlecht === "Stute" ? "ihr" : "ihm"); };
const muIst = p => !!(p && (p.wild || p.muChamp));
const muFrei = () => freiSystem() ? freiNr() : 4;   /* ohne Freischalt-System (alles frei) zählt Stufe 4 */
const muHat = () => muFrei() >= MU_IMPORT.stufe;
const muTage = n => Math.max(1, Math.round(n * tpj() / 7));
function muVertrauen(p, d) { werteErgaenzen(p); const I = p.werte.ist; I.vertrauen = muRund(muKl((I.vertrauen || 0) + d, 0, 100)); }
const muAlterF = p => { const j = alterJahre(p); const z = WILD.alter.find(a => j >= a[0] && j < a[1]); return z ? z[2] : 1; };
const muCharF = p => { werteErgaenzen(p); const C = p.werte.charakter || {}, z = k => (C[k] == null ? 50 : C[k]) / 100; return WILD.charakter[0] + (WILD.charakter[1] - WILD.charakter[0]) * (z("mut") + z("nerven")) / 2; };
/* Wild machen (Import, Championat) */
function muWildNeu(p, punkte, quelle, herkunft) { p.wild = { stufe: 0, punkte, seit: spiel.tag, umgang: spiel.tag, herkunft: herkunft || "", quelle }; p.wild.stufe = muStufe(p); p.anreiten = 0; p.einreiten = 0; p.skala = undefined; delete p.skala; delete p.training; return p; }

/* ---------- Sperren (MUZ1): leerer Text = geht ---------- */
function muSperre(p, was) {
  if (!p) return "";
  if (p.muChamp && ["verkauf", "zucht", "turnier"].includes(was)) return `gehört dir nicht: ${p.name} ist für das Mustang-Championat bei dir`;
  if (p.muChamp && was === "anhaenger") return "bleibt bis zum Finale bei dir";
  if (p.muRuhe != null && spiel.tag < p.muRuhe && ["verkauf", "anhaenger", "turnier"].includes(was)) return `muss nach dem Import noch bis ${tagText(p.muRuhe)} am Hof bleiben`;
  if (!p.wild) return "";
  const s = muStufe(p);
  if (was === "reiten") return "ist noch nicht gezähmt. Erst kommen Halfter, Hufe und Bodenarbeit";
  if (was === "turnier") return "ist noch nicht gezähmt";
  if (was === "zucht") return "ist noch nicht gezähmt";
  const ab = { training: 5, spazieren: 2, putzen: 3, weide: 3, fuehr: 5, anhaenger: 4, verkauf: 4 }[was];
  if (ab == null || s >= ab) return "";
  return `ist noch nicht so weit (${MU_STUFE[s][0]}). Das geht ab „${MU_STUFE[ab][0]}“`;
}
const muAufschlag = p => p && p.wild && muStufe(p) < 3 ? WILD.aufschlag : 1;
/* Hufschmied und Tierarzt: Posten teurer, Vertrauen sinkt. Behandelt wird immer. */
function muAufwand(p, posten) {
  if (muAufschlag(p) === 1) return posten; const sum = posten.reduce((a, x) => a + (x.betrag || 0), 0); if (!(sum > 0)) return posten;
  posten.push({ text: `${p.name}: mehr Aufwand, noch nicht zahm (+50 %)`, betrag: muRund(sum * (WILD.aufschlag - 1)) }); muVertrauen(p, -WILD.aufschlagVertrauen); return posten;
}

/* ---------- Zähmen (MUZ2) ---------- */
const muBoxI = p => spiel.boxen.findIndex(b => b.pferd === p && !b.tot);
function muPferd(id) { const b = spiel.boxen.find(x => x.pferd && x.pferd.id === String(id) && !x.tot); if (b) return b.pferd; const S = muZahl().station; return S && (S.liste || []).find(h => h.id === String(id)) || null; }
const muStation = p => { const S = muZahl().station; return !!(S && (S.liste || []).includes(p)); };
function muUebSperre(p) {
  if (!p || !p.wild) return "ist kein wilder Mustang"; if (muStation(p)) return muDort() ? "" : "Du bist nicht in der Auffangstation";
  if (p.klinik) return "ist in der Klinik"; if (p.pflege && p.pflege.gesundheit < 40) return "ist zu krank zum Üben"; if (befundListe(p).some(b => b.grad >= 4)) return "hat starke Schmerzen und braucht Ruhe"; return "";
}
/* Zeichen des Tages stehen fest (kein neues Würfeln beim Neuladen); Antworten gemischt */
function muHeute(p) {
  const W = p.wild; if (W.heute && W.heute.tag === spiel.tag) return W.heute;
  const r = zufall("mu-" + p.id + "-" + spiel.tag), s = muStufe(p); let K = Object.keys(MU_ZEICHEN).filter(k => MU_ZEICHEN[k].ab <= s); const z = [];
  while (z.length < WILD.aufgabenJeTag) { if (!K.length) K = Object.keys(MU_ZEICHEN).filter(k => MU_ZEICHEN[k].ab <= s); z.push(K.splice(Math.floor(r() * K.length), 1)[0]); }
  return (W.heute = { tag: spiel.tag, z, o: z.map(() => { const o = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }), a: [] });
}
/* Punkte ändern; meldet neue Stufe oder „fertig“ */
function muPunkte(p, d) {
  const W = p.wild, vor = W.stufe; W.punkte = muRund(muKl(W.punkte + d, d < 0 ? WILD.stufen[vor] : 0, 100)); const s = muStufe(p);
  if (W.punkte >= 100) { delete p.wild; p.gezaehmt = { tag: spiel.tag, tage: spiel.tag - W.seit, quelle: W.quelle }; p.anreiten = 0; p.einreiten = 0; erfahrung(WILD.epFertig, "Mustang gezähmt"); prot("Mustang gezähmt", { p }); return "fertig"; }
  if (s > vor) { W.stufe = s; return "stufe"; } return "";
}
/* Führen geht ab „halfterzahm“, obwohl anderes Training noch gesperrt ist */
const muStufenText = (p, was) => was === "fertig" ? muText("{Name} ist gezähmt und vertraut dir. Das bleibt. Jetzt kann das Anreiten beginnen.", p)
  : muStufe(p) === 3 ? muText("{Name} gibt dir zum ersten Mal den Huf. Ein Fluchttier, das den Huf gibt, vertraut dir.", p) : muText(`{Name} ist jetzt „${MU_STUFE[muStufe(p)][0]}“. ${MU_STUFE[muStufe(p)][1]}`, p);
function muAntwort(id, q) {   /* q: "gut" | "maessig" | "falsch" */
  const p = muPferd(id), sp = muUebSperre(p); if (sp) return { fehler: p ? `${p.name} ${sp}.` : "Pferd nicht gefunden." };
  if (!MU_Q.includes(q)) return { fehler: "Diese Antwort gibt es nicht." }; const H = muHeute(p); if (H.a.length >= H.z.length) return { fehler: "Für heute ist genug geübt." };
  H.a.push(q); muVertrauen(p, WILD.vertrauen[q]); p.wild.umgang = spiel.tag;
  let text = q === "gut" ? muText("{Name} bleibt ruhig und schaut dich an. Du nimmst den Druck weg, und {er} versteht das als Lob.", p) : q === "maessig" ? muText("{Name} wartet ab. Es passiert nicht viel, aber {er} ist ruhig geblieben.", p) : muText("Das war zu schnell. {Name} weicht aus.", p);
  const R = { ok: true, q, text, nr: H.a.length, ende: H.a.length >= H.z.length };
  if (R.ende) {
    const schnitt = H.a.reduce((a, x) => a + WILD[x], 0) / H.a.length; R.schnitt = muRund(schnitt);
    if (muStation(p)) { muPunkte(p, WILD.station * schnitt); R.schluss = schnitt >= .5 ? muText("Das war eure erste Begegnung. {Name} hat dich schon einmal in Ruhe angesehen.", p) : muText("Heute blieb {Name} lieber auf Abstand. Das ist am ersten Tag normal.", p); return R; }
    if (!spiel.tutorial) erfahrung(WILD.epUebung, "Zähmen"); prot("Zähmen", { p }); beruehrt(p, "du", "kontakt");
    const n = muPunkte(p, WILD.basis * schnitt * muAlterF(p) * muCharF(p) * 7 / tpj()); if (typeof tippMerken === "function") tippMerken("mustang");
    R.stufeNeu = !!n; R.fertig = n === "fertig"; R.schluss = n ? muStufenText(p, n) : schnitt >= .7 ? "Das war eine gute Übung. Aufhören, wenn es gut läuft: Morgen geht es weiter." : schnitt >= .3 ? "Ein kleiner Schritt. Morgen geht es weiter." : "Morgen beginnt ihr wieder etwas weiter weg.";
  }
  return R;
}
/* Umgang zählt gegen den Rückfall: du oder ein erlaubter Mitarbeiter; Füttern und Misten nicht */
const muDarfMa = m => !!m && ["westerntrainer", "stallmeister"].includes(m.typ);
function muUmgang(p, wer, wie) { if (!p || !p.wild || wie === "stall") return; if (wer === "du" || muDarfMa((spiel.mitarbeiter || []).find(m => m.id === wer))) p.wild.umgang = spiel.tag; }
const muPanels = () => (spiel.hof && spiel.hof.mustangPanel) || 0;
const muEng = () => spiel.boxen.map(b => b.pferd && !b.tot ? b.pferd : null).filter(p => p && p.wild && !p.klinik && muStufe(p) < 3);
const muPanelFehlt = p => { const L = muEng().filter(x => spiel.tag - (x.wild.da || spiel.tag) >= WILD.boxTage), i = L.indexOf(p); return i >= muPanels(); };

/* ---------- Tageslauf je Hof ---------- */
function muTag() {
  spiel.boxen.forEach(b => { const p = b.pferd; if (!p || b.tot) return; const W = p.wild;
    if (p.muPass && spiel.tag > p.muPass) { buchen(-(MU_IMPORT.pass + MU_IMPORT.passZuschlag), `Equidenpass (verspätet): ${p.name}`); delete p.muPass; brief("Zuchtverband", `${p.name}: Equidenpass zu spät beantragt`, `die Frist für den Equidenpass von <b>${esc(p.name)}</b> ist abgelaufen. Wir haben den Pass ausgestellt und berechnen <b>${fmt(MU_IMPORT.pass + MU_IMPORT.passZuschlag)}</b> (mit ${fmt(MU_IMPORT.passZuschlag)} Zuschlag).`, { pferde: [p] }); }
    if (!W) return;
    if (W.da == null) muAngekommen(p);
    if (p.klinik) { W.umgang = spiel.tag; return; }
    /* Mitarbeiter: holt den gestrigen Tag nach, wenn du nicht geübt hast */
    const gestern = W.heute && W.heute.tag === spiel.tag - 1 && W.heute.a.length;
    if (W.ma && !gestern && W.da < spiel.tag && !muUebSperre(p)) { const m = (spiel.mitarbeiter || []).find(x => x.id === W.ma);
      if (!m || !muDarfMa(m)) { delete W.ma; } else if (maDa(m) && m.muTag !== spiel.tag) { m.muTag = spiel.tag; W.umgang = spiel.tag; muVertrauen(p, WILD.vertrauen.gut * 3 * WILD.ma * WILD.maSchnitt);
        const n = muPunkte(p, WILD.basis * WILD.maSchnitt * WILD.ma * muAlterF(p) * muCharF(p) * 7 / tpj()); if (n) brief(m.name, n === "fertig" ? `${p.name} ist gezähmt` : `${p.name} macht Fortschritte`, muStufenText(p, n), { pferde: [p] }); if (n === "fertig") return; } }
    /* Rückfall nur in der Zähmzeit und erst ab 5 Jahren */
    if (alterJahre(p) >= WILD.rueckAb && spiel.tag - W.umgang > WILD.rueckNach) { const vor = W.punkte; muPunkte(p, -WILD.rueckJeTag * 7 / tpj()); if (W.punkte < vor && !W.rueckBrief) { W.rueckBrief = spiel.tag; brief("Hofverwaltung", `${p.name} wird wieder scheuer`, muText("mit {Name} hat seit ein paar Tagen niemand geübt. Ältere Wildpferde werden dann wieder vorsichtiger. Schon ein kurzer Umgang am Tag reicht.", p), { pferde: [p] }); } } else if (spiel.tag - W.umgang <= 1) delete W.rueckBrief;
    /* Unterkunft: nach den ersten Tagen braucht ein noch nicht zahmer Mustang den hohen Auslauf */
    if (muStufe(p) < 3) { if (muPanelFehlt(p)) { wohlAendern(p, -WILD.engWohl, "nur Box, kein hoher Auslauf"); if (!W.engBrief) { W.engBrief = 1; brief("Hofverwaltung", `${p.name} braucht einen hohen Auslauf`, muText(`{Name} steht seit der Ankunft in der Box. Auf eine normale Weide kann {er} noch nicht, weil {er} über den Zaun springen könnte. Ein hoher Auslauf aus Panels kostet <b>${fmt(WILD.panel)}</b> und lässt sich wieder benutzen.`, p), { pferde: [p], aktion: { typ: "mu", art: "panel", hid: aktivHid() } }); } } else if (spiel.tag - W.da >= WILD.boxTage) wohlAendern(p, 1, "hoher Auslauf"); }
  });
}
function muAngekommen(p) {
  const W = p.wild; W.da = spiel.tag; W.umgang = spiel.tag; W.seit = spiel.tag; if (W.quelle !== "import") return;
  p.fzTage = -Math.ceil(fzSchwelle() / 2); p.muRuhe = spiel.tag + MU_IMPORT.ruhe; p.muPass = spiel.tag + MU_IMPORT.passFrist;
  brief("Zuchtverband", `${p.name}: Equidenpass beantragen`, `für <b>${esc(p.name)}</b> aus den USA brauchen Sie einen Equidenpass. Bitte beantragen Sie ihn bis <b>${tagText(p.muPass)}</b>. Er kostet ${fmt(MU_IMPORT.pass)}, danach kommt ein Zuschlag von ${fmt(MU_IMPORT.passZuschlag)} dazu.`, { pferde: [p], aktion: { typ: "mu", art: "pass", pid: p.id } });
}
function muPassBeantragen(id) { const e = alleEigenenPferde().find(x => x.p.id === String(id)), p = e && e.p; if (!p || !p.muPass) return { fehler: "Für dieses Pferd ist kein Antrag offen." }; if (geldFrei() < MU_IMPORT.pass) return { fehler: `Nicht genug Geld: Der Pass kostet ${fmt(MU_IMPORT.pass)}.` }; buchen(-MU_IMPORT.pass, `Equidenpass: ${p.name}`); delete p.muPass; prot("Equidenpass", { p, b: -MU_IMPORT.pass }); return { ok: true, text: `Der Equidenpass für ${p.name} ist beantragt.` }; }
function muPanelKaufen() { if (geldFrei() < WILD.panel) return { fehler: `Nicht genug Geld: Der Auslauf kostet ${fmt(WILD.panel)}.` }; buchen(-WILD.panel, "Hoher Auslauf (Panels)"); spiel.hof.mustangPanel = muPanels() + 1; prot("Hoher Auslauf", { b: -WILD.panel }); return { ok: true, text: "Der hohe Auslauf steht. Er hat Platz für einen Mustang." }; }
function muMaSetzen(id, mid) { const p = muPferd(id); if (!p || !p.wild) return { fehler: "Pferd nicht gefunden." }; const m = (spiel.mitarbeiter || []).find(x => x.id === String(mid || "")); if (!mid) { delete p.wild.ma; return { ok: true, text: "Du zähmst wieder allein." }; } if (!muDarfMa(m)) return { fehler: "Zähmen können nur Pferdewirte Spezialreitweisen und Pferdewirtschaftsmeister." };
  const belegt = spiel.boxen.find(b => b.pferd && b.pferd !== p && b.pferd.wild && b.pferd.wild.ma === m.id); if (belegt) return { fehler: `${m.name} zähmt schon ${belegt.pferd.name}. Mehr als ein Pferd am Tag geht nicht.` }; p.wild.ma = m.id; return { ok: true, text: `${m.name} übt mit ${p.name}, wenn du an einem Tag nicht selbst übst.` }; }

/* ---------- Import aus den USA (MUZ3) ---------- */
const muDort = () => { const R = reiseUnterwegs(); return !!(R && R.ziel === "usa"); };
function muStationListe() {
  const M = muZahl(), jz = jzJetzt(); if (M.station && M.station.jz === jz) return M.station.liste;
  const r = zufall("mu-station-" + jz + (spiel.spieler ? spiel.spieler.name : "")), n = 4 + Math.floor(r() * 3);
  const liste = Array.from({ length: n }, (_, i) => muPferdNeu(`must${jz}-${i}`, r, 2 + Math.floor(r() * 7), ["Stute", "Wallach", "Wallach"][Math.floor(r() * 3)], 0, "import"));
  muNamen(liste, r); M.station = { jz, liste }; return liste;
}
/* Namen ohne Farbe, damit „Grullo“ nie ein Fuchs ist; in einer Gruppe (Station, Wahl, Finale) kommt jeder Name nur einmal vor */
const MU_NAMEN = { m: ["Cheyenne", "Dakota", "Bandit", "Ranger", "Maverick", "Cody", "Nevada", "Sundance", "Rowdy", "Wrangler", "Comanche", "Diego", "Santiago", "Colt", "Tucson", "Bronco", "Laramie", "Pecos", "Outlaw", "Chaco", "Waylon", "Apache", "Rio", "Durango", "Steens", "Pryor", "Mesteño", "Navajo", "Bridger", "Teton"], w: ["Sierra", "Cheyenne", "Montana", "Savannah", "Willow", "Juniper", "Sedona", "Prairie", "Aspen", "Lakota", "Carolina", "Wildrose", "Mesa", "Tahoe", "Shoshone", "Luna", "Esperanza", "Paloma", "Sage", "Cassidy", "Oregon", "Wyoma", "Calico", "Kiowa", "Abilene"] };
function muName(h, r, weg) { const L = MU_NAMEN[h.geschlecht === "Stute" ? "w" : "m"].filter(n => !weg.has(n)), n = L[Math.floor(r() * L.length)] || h.name; weg.add(n); h.name = n; return h; }
function muNamen(L, r) { const weg = new Set(alleEigenenPferde().map(x => x.p && x.p.name)); L.forEach(h => muName(h, r, weg)); return L; }
function muPferdNeu(id, r, jahre, g, punkte, quelle) {
  const h = mkPferd(id, "mustang", 0, jahre, r, g); marktKoerper(h, r, "zuechter"); h.gid = "americanmustang";   /* gid: trägt sicher den US-Gefrierbrand */ h.papiere = false; h.tests = {}; werteErgaenzen(h);
  muWildNeu(h, punkte, quelle, MU_STAAT[Math.floor(r() * MU_STAAT.length)]); h.werte.ist.vertrauen = 5 + Math.round(r() * 5); return h;
}
const muSumme = art => MU_IMPORT.posten[art].reduce((a, x) => a + x[1], 0);
function muImport(id, art) {
  if (!muHat()) return { fehler: `Der Import geht ab Stufe ${MU_IMPORT.stufe}.` }; if (!muDort()) return { fehler: "Du musst dafür in den USA sein." }; if (!MU_IMPORT.posten[art]) return { fehler: "Bitte wähle eine Vorbereitung." };
  const L = muStationListe(), h = L.find(x => x.id === String(id)); if (!h) return { fehler: "Dieser Mustang ist nicht mehr da." };
  const S = muSumme(art); if (geldFrei() < S) return { fehler: `Nicht genug Geld: Zusammen sind es ${fmt(S)}.` };
  const erste = h.wild.heute && h.wild.heute.a.length >= WILD.aufgabenJeTag ? h.wild.heute.a.reduce((a, x) => a + WILD[x], 0) / WILD.aufgabenJeTag : 0, staat = h.wild.herkunft;
  buchen(-MU_IMPORT.posten[art][0][1], `Kauf (USA): ${h.name}`); buchen(-(S - MU_IMPORT.posten[art][0][1]), `Import: ${h.name}`); prot("Mustang importiert", { p: h, b: -S, x: art });
  const p = JSON.parse(JSON.stringify(h)); delete p.preis; muWildNeu(p, MU_IMPORT.punkte[art], "import", staat); p.werte.ist.vertrauen = Math.round(5 + 10 * muKl(erste, 0, 1)) + (art === "gut" ? 10 : 0);
  const w = zufall("mu-ev-" + h.id)(), E = []; let s = 0; for (const e of MU_IMPORT.ereignis) { s += e[1]; if (w < s) { E.push(e[0]); break; } }
  const tage = muTage(MU_IMPORT.tage[art]);
  (spiel.importe = spiel.importe || []).push({ hid: aktivHid(), pferd: p, ziel: "usa", ankunft: spiel.tag + tage, kosten: S, von: "Mustang-Vermittlung", mu: { art, ev: E[0] || "", evTag: spiel.tag + Math.max(1, Math.floor(tage / 2)) },
    text: muText("<b>{Name}</b> ist da und steht in Box {box}. {Er} lässt sich führen, aber hier ist {ihm} alles fremd: die Box, die Tränke und du. Gib {ihm} heute einfach Ruhe, viel Heu und Wasser aus dem Eimer. Kraftfutter braucht {er} nicht.", p) });
  muZahl().station.liste = L.filter(x => x !== h); return { ok: true, text: `${p.name} gehört jetzt dir. Ankunft: ${tagText(spiel.tag + tage)}.` };
}
function muImportTag() {
  (spiel.importe || []).forEach(I => { const X = I.mu; if (!X || !X.ev || spiel.tag < X.evTag) return; const e = MU_IMPORT.ereignis.find(z => z[0] === X.ev), d = muTage(e[2]), p = I.pferd; X.ev = ""; I.ankunft += d; if (e[3]) { buchen(-e[3], `Import: ${p.name} (längere Vorbereitung)`); I.kosten += e[3]; }
    const T = { reif: ["ist noch nicht reisefertig", "{Name} lässt sich noch nicht sicher verladen. Der Trainer in den USA übt weiter."], verletzt: ["hat sich verletzt", "{Name} hat sich im Auslauf verletzt und wird in den USA behandelt. Es heilt gut, aber fliegen darf {er} noch nicht."], papiere: ["wartet auf Papiere", "Für {Name} fehlt noch ein Papier der Behörde."] }[e[0]];
    brief("Mustang-Vermittlung", `${p.name} ${T[0]}`, muText(T[1], p) + ` Die Ankunft verschiebt sich auf <b>${tagText(I.ankunft)}</b>.` + (e[3] ? ` Das kostet ${fmt(e[3])} mehr.` : ""), { pferde: [p] }); });
}

/* ---------- Mustang-Championat Aachen (MUZ4) ---------- */
const muErfahren = () => alleEigenenPferde().filter(x => !fremd(x.p) && !x.p.muChamp && vertrauenVon(x.p) >= MU_CHAMP.erfahrung).length;
const muChampPferd = () => { const C = muZahl().champ; return C && C.pid && (alleEigenenPferde().find(x => x.p.id === C.pid) || {}).p || null; };
function muChampSperre() { if (muFrei() < MU_CHAMP.stufe) return `Das Championat gibt es ab Stufe ${MU_CHAMP.stufe}.`; const n = muErfahren(); return n < MU_CHAMP.erfahrungZahl ? `Du brauchst Erfahrung: Mindestens ${MU_CHAMP.erfahrungZahl} eigene Pferde müssen dir gut vertrauen (bisher ${n}).` : ""; }
function muBewerben() { const C = muZahl().champ; if (!C || C.st !== "eingeladen") return { fehler: "Gerade läuft keine Bewerbung." }; const s = muChampSperre(); if (s) return { fehler: s }; if (geldFrei() < MU_CHAMP.spende) return { fehler: `Nicht genug Geld: Die Spende beträgt ${fmt(MU_CHAMP.spende)}.` };
  buchen(-MU_CHAMP.spende, "Mustang-Championat (Spende)"); C.st = "beworben"; prot("Mustang-Championat: beworben", { b: -MU_CHAMP.spende }); return { ok: true, text: "Du bist dabei. Im Frühling suchst du dir einen Mustang aus." }; }
/* läuft einmal am Tag (nicht je Hof) */
function muChampTag() {
  const M = muZahl(), d = datum(), jz = jzJetzt(); let C = M.champ;
  (M.briefe || []).filter(b => b.tag <= spiel.tag).forEach(b => brief(b.von, b.t, b.txt, {})); if (M.briefe) M.briefe = M.briefe.filter(b => b.tag > spiel.tag);
  if (d.s === 3 && d.t === 2 && muFrei() >= MU_CHAMP.stufe && (!C || C.jahr !== d.j + 1)) { M.champ = C = { jahr: d.j + 1, st: "eingeladen" };
    brief("Mustang-Championat Aachen", `Einladung zum Mustang-Championat ${d.j + 1}`, `vierzehn Trainer, vierzehn Mustangs, ein Sommer. Möchten Sie dabei sein?<br><br>Im Frühling suchen Sie sich einen halfterzahmen Mustang aus und bilden ihn bis zum Ende des Sommers aus. Er gehört Ihnen nicht. Nach dem Finale in Aachen wird er versteigert, und Sie dürfen mitbieten.<br><br>Die Teilnahme kostet eine Spende von <b>${fmt(MU_CHAMP.spende)}</b>. Futter, Hufschmied und Tierarzt zahlen Sie. Bewerben können Sie sich bis zum Ende des Winters.`, { aktion: { typ: "mu", art: "bewerben", jahr: d.j + 1 } }); return; }
  if (!C) return; const jzF = C.jahr * 4;   /* Frühling des Championatsjahrs */
  if (C.st === "eingeladen" && jz >= jzF) { C.st = "vorbei"; return; }
  if (C.st === "beworben" && (jz > jzF || jz === jzF && d.t >= 3)) { const r = zufall("mu-wahl-" + C.jahr + (spiel.spieler ? spiel.spieler.name : "")); C.st = "wahl"; C.liste = [0, 1, 2].map(i => muPferdNeu(`muc${C.jahr}-${i}`, r, 3 + Math.floor(r() * 4), r() < .3 ? "Stute" : "Wallach", MU_CHAMP.punkte, "makeover")); muNamen(C.liste, r);
    brief("Mustang-Championat Aachen", "Ihre drei Mustangs", "drei Mustangs passen zu Ihnen. Bitte suchen Sie sich bis zum Ende des Frühlings einen aus. Sie brauchen dafür eine freie Box.", { aktion: { typ: "mu", art: "wahl", jahr: C.jahr } }); return; }
  if (C.st === "wahl" && jz > jzF) { C.st = "raus"; delete C.liste; brief("Mustang-Championat Aachen", "Kein Mustang ausgesucht", "Sie haben sich keinen Mustang ausgesucht. Wir haben den Platz an einen anderen Trainer vergeben. Nächstes Jahr können Sie sich wieder bewerben.", {}); return; }
  if (["training", "finale", "auktion"].includes(C.st)) { const p = muChampPferd();
    if (!p && C.st !== "auktion") { C.st = "raus"; delete C.feld; return; }
    if (C.st === "training" && jz === jzF + 1 && d.t === tpj()) { C.st = "finale"; brief("Mustang-Championat Aachen", "Heute ist das Finale", `heute zeigen Sie <b>${esc(p.name)}</b> in Aachen. Wählen Sie die Aufgaben, die zu Ihrem Mustang passen. Danach beginnt die Auktion.`, { pferde: [p], aktion: { typ: "mu", art: "finale", jahr: C.jahr } }); return; }
    if (jz > jzF + 1) { if (C.st !== "auktion") muFinale({ handling: "mittel", trail: "mittel", horsemanship: "mittel", show: "hand" }); if (C.st === "auktion") muAuktion({}); } }
}
function muWaehlen(id) {
  const C = muZahl().champ; if (!C || C.st !== "wahl") return { fehler: "Gerade gibt es nichts auszusuchen." }; const h = (C.liste || []).find(x => x.id === String(id)); if (!h) return { fehler: "Mustang nicht gefunden." };
  const zb = neuzugangBox(h); if (zb < 0) return { fehler: "Du brauchst eine freie Box." }; const b = spiel.boxen[zb]; h.pflege = erzeugePflege(h); h.maehneSeit = spiel.tag; h.schopfSeit = spiel.tag; h.muChamp = C.jahr; h.gekauftTag = spiel.tag; h.wild.seit = h.wild.umgang = h.wild.da = spiel.tag;
  b.pferd = h; b.krippeVoll = false; b.mistig = false; b.mistStufe = 0; b.tot = false; C.st = "training"; C.pid = h.id; C.hid = aktivHid(); delete C.liste; prot("Mustang-Championat: Mustang gewählt", { p: h }); return { ok: true, text: `${h.name} steht jetzt in Box ${bnr(zb)}.` };
}
function muRausholen(p) { jedenHof(() => { spiel.boxen.forEach(b => { if (b.pferd !== p) return; archivieren(p); b.pferd = null; b.krippeVoll = false; b.mistig = false; b.mistStufe = 0; }); }); spiel.extern = (spiel.extern || []).filter(e => e.pferd !== p); }
function muAussteigen() { const C = muZahl().champ, p = muChampPferd(); if (!C || C.st !== "training" || !p) return { fehler: "Du nimmst gerade nicht teil." }; muRausholen(p); C.st = "raus"; delete C.pid; prot("Mustang-Championat: ausgestiegen", { p }); return { ok: true, text: muText("Du steigst aus. {Name} zieht zu einem anderen Trainer um und bekommt dort die Zeit, die {er} braucht.", p) }; }
/* Können je Teil 0–1 (Championatspferd) */
function muKoennen(p) {
  werteErgaenzen(p); const I = p.werte.ist, C = p.werte.charakter || {}, z = x => (x == null ? 50 : x) / 100, v = vertrauenVon(p) / 100, G = Object.values(p.wegGew || {}).filter(x => x > 0), g = G.length ? Math.min(1, G.reduce((a, x) => a + x, 0) / 9) : 0;
  return { handling: p.wild ? p.wild.punkte / 100 : 1, trail: muKl(.6 * (z(C.mut) + z(C.nerven)) / 2 + .15 + .25 * g, 0, 1), horsemanship: (z(I.gehorsam) + z(I.konzentration) + v) / 3, show: .5 * v + .5 * wohlbefinden(p) / 100, vertrauen: v, wohl: wohlbefinden(p) / 100, geritten: !p.wild && reitStand(p).an >= 100 };
}
const muNote = (t, K, ausw, aus, r) => muKl(Math.round((10 * (.45 * t + .35 * K.vertrauen + .1 * K.wohl + .1 * ausw - (aus ? .3 : 0)) + r() - .5) * 10) / 10, 0, 10);
/* 1 = passt, 0,7 = zu leicht, 0,4 = zu schwer */
function muPasst(t, st) { const S = MU_CHAMP.stufen, ideal = t >= S.schwer[1] ? "schwer" : t >= S.mittel[1] ? "mittel" : "leicht", R = ["leicht", "mittel", "schwer"], d = R.indexOf(st) - R.indexOf(ideal); return d > 0 ? .4 : d < 0 ? .7 : 1; }
function muFinale(w) {
  const C = muZahl().champ, p = muChampPferd(); if (!C || C.st !== "finale" && C.st !== "training" || !p) return { fehler: "Das Finale ist noch nicht." }; w = w || {};
  const r = zufall("mu-finale-" + C.jahr + "-" + p.id), K = muKoennen(p), krank = !!p.klinik || !!krankFit(p); let N = null;
  if (!krank) { N = {}; for (const k of Object.keys(MU_CHAMP.teile)) { const st = MU_CHAMP.stufen[w[k]] ? w[k] : "mittel"; N[k] = muNote(K[k], K, st === "aus" ? 0 : muPasst(K[k], st), st === "aus", r); }
    let sh = MU_CHAMP.show[w.show] ? w.show : "hand"; if (sh === "geritten" && !K.geritten) sh = "hand"; N.show = muNote(K.show, K, K.show >= MU_CHAMP.show[sh][1] ? 1 : .4, false, r); C.show = sh; }
  const ges = N ? Math.round((N.handling + N.trail + N.horsemanship + N.show) / 4 * 10) / 10 : 0;
  const feld = MU_CHAMP.trainer.map((t, i) => { const h = muPferdNeu(`muf${C.jahr}-${i}`, r, 3 + Math.floor(r() * 4), r() < .3 ? "Stute" : "Wallach", 100, "makeover"); delete h.wild; h.anreiten = 100; h.einreiten = 40; h.gezaehmt = { tag: spiel.tag, tage: 0, quelle: "makeover" }; const n = Math.round(muKl(6.3 + (r() + r() + r() - 1.5) * 2.6, 3.5, 9.6) * 10) / 10; h.werte.ist.vertrauen = Math.round(35 + n * 4); return { t, h, note: n }; });
  muNamen(feld.map(x => x.h), r); if (!krank) feld.push({ t: "du", pid: p.id, note: ges }); feld.sort((a, b) => b.note - a.note || (a.t === "du" ? -1 : 1)); feld.forEach((x, i) => { x.platz = i + 1; });
  if (krank) feld.push({ t: "du", pid: p.id, note: 0, platz: 0 });
  feld.forEach(x => { x.lim = x.platz ? Math.round(muKl((MU_CHAMP.start + MU_CHAMP.jeNote * Math.max(0, x.note - 5)) * (.85 + r() * .4), MU_CHAMP.start, MU_CHAMP.max) / 100) * 100 : MU_CHAMP.start; });
  C.feld = feld; C.noten = N; C.gesamt = ges; C.krank = krank; C.st = "auktion"; const ich = feld.find(x => x.t === "du"); C.platz = ich.platz; C.name = p.name;
  if (ich.platz >= 1 && ich.platz <= 3) { C.preis = MU_CHAMP.preise[ich.platz - 1]; buchen(C.preis, "Mustang-Championat (Preisgeld)"); }
  if (!krank) { schleifeGeben(p, "championat", ich.platz, feld.length, ich.platz <= 3, ich.platz === 1, "Mustang-Championat", "Mustang-Championat Aachen"); (muZahl().plaketten = muZahl().plaketten || []).push({ jahr: C.jahr, name: p.name, platz: ich.platz, note: ges }); erfahrung(15, "Mustang-Championat"); }
  prot("Mustang-Championat: Finale", { p, x: ich.platz ? `Platz ${ich.platz}, Note ${ges}` : "kein Start" }); return { ok: true, text: krank ? `${p.name} ist krank und durfte nicht starten.` : `Platz ${ich.platz} von ${feld.length} mit Note ${String(ges).replace(".", ",")}.` };
}
/* ---------- Auktion (MUZ5): gebote = { id: Höchstgebot } ---------- */
function muAuktion(gebote) {
  const M = muZahl(), C = M.champ; if (!C || C.st !== "auktion") return { fehler: "Gerade läuft keine Auktion." }; const G = {}; let sum = 0;
  for (const x of C.feld) { const id = x.pid || x.h.id, g = Math.floor(+(gebote || {})[id] || 0); if (!g) continue; if (g < MU_CHAMP.start) return { fehler: `Das Mindestgebot ist ${fmt(MU_CHAMP.start)}.` }; G[id] = g; sum += g; }
  if (sum && sum > geldFrei()) return { fehler: `So viel Geld hast du nicht. Zusammen bietest du ${fmt(sum)}.` };
  const p = muChampPferd(), E = [];
  C.feld.forEach(x => { const id = x.pid || x.h.id, g = G[id] || 0, mein = g > x.lim || g > 0 && g >= x.lim && x.lim === MU_CHAMP.start, preis = mein ? Math.min(g, x.lim === MU_CHAMP.start ? MU_CHAMP.start : x.lim + 100) : x.lim, q = x.pid ? p : x.h;
    E.push({ name: q ? q.name : C.name, t: x.t, preis, mein, geboten: g });
    if (x.pid && x.platz && preis > MU_CHAMP.anteilAb) { C.anteil = Math.round((preis - MU_CHAMP.anteilAb) / 2); buchen(C.anteil, "Mustang-Championat (Anteil am Verkauf)"); }
    if (mein) { buchen(-preis, `Kauf (Mustang-Auktion): ${q.name}`); prot("Kauf: Mustang-Auktion", { p: q, b: -preis }); if (x.pid) { delete p.muChamp; p.gekauftTag = spiel.tag; C.behalten = true; } else (spiel.importe = spiel.importe || []).push({ hid: aktivHid(), pferd: JSON.parse(JSON.stringify(q)), ziel: "", ankunft: spiel.tag + 1, kosten: preis, von: "Mustang-Championat Aachen", text: muText("<b>{Name}</b> aus der Auktion ist da und steht in Box {box}. {Er} ist gezähmt und angeritten.", q) }); }
    else if (x.pid && p) { muRausholen(p); (M.briefe = M.briefe || []).push({ tag: spiel.tag + tpj(), von: "Die neuen Besitzer", t: `Grüße von ${p.name}`, txt: muText("<b>{Name}</b> hat sich gut eingelebt. {Er} kommt morgens schon ans Tor, wenn wir rufen. Danke, dass Sie {ihm} den Anfang so leicht gemacht haben.", p) }); } });
  C.ergebnis = E; C.st = "fertig"; delete C.feld; delete C.pid; const ich = E.find(x => x.t === "du");
  brief("Mustang-Championat Aachen", "Ergebnis der Auktion", `<b>${esc(ich.name)}</b> ${C.behalten ? `bleibt bei Ihnen. Der Preis war ${fmt(ich.preis)}` : `wurde für ${fmt(ich.preis)} verkauft`}.${C.anteil ? ` Ihr Anteil: <b>${fmt(C.anteil)}</b>.` : ""}${C.preis ? ` Dazu kommt das Preisgeld von ${fmt(C.preis)}.` : ""} ${C.krank ? "" : `Platz ${C.platz} von 14, Note ${String(C.gesamt).replace(".", ",")}. Ihre Teilnehmerplakette liegt bei.`}`, {});
  const n = E.filter(x => x.mein); return { ok: true, text: n.length ? `Ersteigert: ${n.map(x => x.name).join(", ")}.` : "Die Auktion ist vorbei." };
}

/* ---------- Kalender, Briefe, Fenster ---------- */
function muKalender(jz, add) {
  const C = muZahl().champ; (spiel.importe || []).forEach(I => { if (I.mu) add(I.ankunft, "pferd", "🤠", `${esc(I.pferd.name)} kommt aus den USA an`); });
  spiel.boxen.forEach(b => { if (b.pferd && b.pferd.muPass) add(b.pferd.muPass, "pferd", "📄", `Equidenpass beantragen: ${esc(b.pferd.name)}`); }); if (!C) return; const F = C.jahr * 4;
  if (C.st === "eingeladen") add(jzStartTag(F) - 1, "pferd", "🤠", "Mustang-Championat: Bewerbung endet"); if (["beworben", "wahl"].includes(C.st)) add(jzStartTag(F) + 2, "pferd", "🤠", "Mustang aussuchen"); if (["beworben", "wahl", "training", "finale"].includes(C.st)) add(jzStartTag(F + 1) + tpj() - 1, "pferd", "🏆", "Mustang-Championat Aachen: Finale");
}
function muBriefHTML(br) {
  const A = br.aktion, C = muZahl().champ || {}, k = (a, t, z) => `<button class="knopf${z ? " zweit" : ""}" data-baktion="mu-${a}">${t}</button>`;
  if (A.art === "pass") { const e = alleEigenenPferde().find(x => x.p.id === A.pid); return e && e.p.muPass ? k("pass", `Beantragen (${fmt(MU_IMPORT.pass)})`) : `<p class="text"><small>✅ Erledigt</small></p>`; }
  if (A.art === "panel") return muEng().some(p => muPanelFehlt(p)) ? k("panel", `Auslauf kaufen (${fmt(WILD.panel)})`) : `<p class="text"><small>✅ Erledigt</small></p>`;
  if (C.jahr !== A.jahr) return ""; if (A.art === "bewerben") return C.st === "eingeladen" ? k("bewerben", `Bewerben (${fmt(MU_CHAMP.spende)} Spende)`) : C.st === "vorbei" ? "" : `<p class="text"><small>✅ Beworben</small></p>`;
  if (A.art === "wahl") return C.st === "wahl" ? k("wahl", "Mustangs ansehen") : ""; if (A.art === "finale") return ["finale", "auktion"].includes(C.st) ? k("finale", "Nach Aachen") : ""; return "";
}
function muBriefAus(k, A) {
  if (k === "wahl" || k === "finale") { if (typeof appSeiteAuf === "function") appSeiteAuf("mustang", "?v=event"); return; }
  const R = k === "pass" ? muPassBeantragen(A.pid) : k === "panel" ? muPanelKaufen() : k === "bewerben" ? muBewerben() : null; if (R) dialog(`<p>${esc(R.fehler || R.text)}</p>`);
}
function muBild(p, z) { const Z = MU_ZEICHEN[z]; try { const o = { seed: p.id, geschlecht: p.geschlecht, alterStufe: p.geb ? stufeKey(p) : undefined, maehne: p.maehne, schopf: p.schopf, statisch: 1, ...kopfOpt(p) }; if (Z) o.ohrStellung = { ...Z.ohr, spiel: false };
    const q = zeichnePferd(p.rasse, fb(p), o), w = q.box.maxX - q.box.minX, h = -q.box.minY, m = Math.max(w, h) * .08; return `<svg class="ganzauto ganz-offen" data-gk="mu${String(p.id).replace(/[^\w-]/g, "")}${z || ""}${p.geb ? stufeKey(p) : ""}" viewBox="${(q.box.minX - m).toFixed(1)} ${(q.box.minY - m).toFixed(1)} ${(w + 2 * m).toFixed(1)} ${(h + 2 * m).toFixed(1)}" preserveAspectRatio="xMidYMax meet">${ohneAnim(q.svg)}</svg>`; } catch (e) { console.error("Mustang-Bild:", e); return ""; } }
const muBrand = p => { try { return usBrandVon(p) || ""; } catch (e) { return ""; } };
function muKarte(p, bild) { const s = p.wild ? muStufe(p) : -1; return { id: p.id, i: muBoxI(p), name: p.name, g: p.geschlecht, alter: alterText(p), sm: stockmassVon(p), farbe: farbName(p, p.farbe), brand: muBrand(p), staat: p.wild ? p.wild.herkunft : "", stufe: s, stufeN: p.wild ? MU_STUFE[s][0] : "gezähmt", stufeT: p.wild ? MU_STUFE[s][1] : "", punkte: p.wild ? p.wild.punkte : 100, champ: !!p.muChamp, bild: bild === false ? "" : muBild(p) }; }
const stockmassVon = p => { try { return Math.round(typeof stockmass === "function" ? stockmass(p) : p.zielStockmass); } catch (e) { return p.zielStockmass; } };
/* Daten für fenster/mustang.html */
function muApp(v, id) {
  const M = muZahl(), D = { v, geld: spiel.geld, frei: muFrei(), tag: tagText(spiel.tag), begriffe: ["mu:wild", "mu:brand", "mu:champ", "mu:import", "mu:vertrauen"] };
  if (v === "zaehm") { const p = muPferd(id) || (spiel.boxen[+id] || {}).pferd; if (!p) return { ...D, fehler: "Pferd nicht gefunden." }; D.p = muKarte(p); D.stufen = MU_STUFE.map(x => x[0]); D.fertig = !p.wild; if (!p.wild) return D; D.station = muStation(p); D.i = spiel.boxen.findIndex(b => b.pferd === p); D.sperre = muUebSperre(p); D.vertrauen = vertrauenWort(p);
    if (!D.sperre) { const H = muHeute(p), n = H.a.length; D.nr = n; D.von = H.z.length; D.ende = n >= H.z.length; D.heute = H.a.slice(); if (!D.ende) { const Z = MU_ZEICHEN[H.z[n]]; D.z = { k: H.z[n], t: muText(Z.t, p), d: Z.d, dreh: !!Z.dreh, nah: !!Z.nah, bild: muBild(p, H.z[n]), a: H.o[n].map(i => [MU_Q[i], Z.a[i]]) }; } }
    if (!D.station) { D.ma = (spiel.mitarbeiter || []).filter(m => muDarfMa(m) && !m.probetag).map(m => ({ id: m.id, n: m.name, t: maTitel(m), an: p.wild.ma === m.id })); D.eng = muStufe(p) < 3; D.panel = muPanels(); D.panelFehlt = muStufe(p) < 3 && muEng().indexOf(p) >= muPanels(); D.panelPreis = WILD.panel; D.pass = p.muPass ? tagText(p.muPass) : ""; D.passPreis = MU_IMPORT.pass; D.aussteigen = !!p.muChamp; } return D; }
  if (v === "usa") { D.darf = muHat(); D.stufe = MU_IMPORT.stufe; D.dort = muDort(); if (D.darf && D.dort) D.liste = muStationListe().map(p => ({ ...muKarte(p), geuebt: !!(p.wild.heute && p.wild.heute.a.length >= WILD.aufgabenJeTag) })); D.arten = ["kurz", "gut"].map(a => ({ k: a, n: MU_IMPORT.n[a], posten: MU_IMPORT.posten[a], summe: muSumme(a), tage: muTage(MU_IMPORT.tage[a]), stufe: MU_STUFE[a === "gut" ? 4 : 2][0] })); D.box = neuzugangBox(null) >= 0; return D; }
  if (v === "event") { const C = M.champ; D.sperre = muChampSperre(); D.plaketten = M.plaketten || []; D.spende = MU_CHAMP.spende; D.start = MU_CHAMP.start; D.anteilAb = MU_CHAMP.anteilAb; D.preise = MU_CHAMP.preise; if (!C) return D; D.st = C.st; D.jahr = C.jahr; if (C.st === "wahl") D.liste = (C.liste || []).map(p => muKarte(p)); const p = muChampPferd(); if (p) D.p = muKarte(p);
    if (C.st === "training" || C.st === "finale") D.finaleTag = tagText(jzStartTag(C.jahr * 4 + 1) + tpj() - 1);
    if (C.st === "finale" && p) { const K = muKoennen(p), W = x => x >= .7 ? "sehr sicher" : x >= .45 ? "sicher" : "noch unsicher"; D.krank = !!p.klinik || !!krankFit(p); D.teile = Object.entries(MU_CHAMP.teile).map(([k, t]) => ({ k, n: t[0], t: t[1], wort: W(K[k]) })); D.stufen = Object.entries(MU_CHAMP.stufen).map(([k, t]) => [k, t[0]]); D.show = Object.entries(MU_CHAMP.show).map(([k, t]) => ({ k, n: t[0], zu: k === "geritten" && !K.geritten })); D.showWort = W(K.show); }
    if (C.st === "auktion") { D.noten = C.noten; D.gesamt = C.gesamt; D.platz = C.platz; D.krank = C.krank; D.preis = C.preis || 0; D.frei = geldFrei() === Infinity ? null : geldFrei(); D.feld = C.feld.map(x => { const q = x.pid ? p : x.h; return { id: x.pid || x.h.id, t: x.t, note: x.note, platz: x.platz, name: q ? q.name : C.name, g: q ? q.geschlecht : "", alter: q ? alterText(q) : "", farbe: q ? farbName(q, q.farbe) : "", brand: q ? muBrand(q) : "", bild: q ? muBild(q) : "" }; }); }
    if (C.st === "fertig") { D.ergebnis = C.ergebnis; D.platz = C.platz; D.gesamt = C.gesamt; D.anteil = C.anteil || 0; D.preis = C.preis || 0; D.behalten = !!C.behalten; D.krank = C.krank; } return D; }
  D.darf = muHat(); D.pferde = spiel.boxen.filter(b => b.pferd && !b.tot && muIst(b.pferd)).map(b => muKarte(b.pferd)); D.importe = (spiel.importe || []).filter(I => I.mu).map(I => ({ n: I.pferd.name, tag: tagText(I.ankunft) })); D.champ = M.champ ? { st: M.champ.st, jahr: M.champ.jahr } : null; D.panel = muPanels(); return D;
}
const vertrauenWort = p => { const v = vertrauenVon(p); return v >= 75 ? "vertraut dir sehr" : v >= 50 ? "vertraut dir" : v >= 25 ? "wird langsam sicherer" : "ist noch sehr vorsichtig"; };
/* Aktionen aus dem Fenster */
function muAkt(art, a, b) {
  if (spiel.ansehen) return { fehler: "Im Ansehen-Modus geht das nicht." };
  return art === "antwort" ? muAntwort(a, b) : art === "panel" ? muPanelKaufen() : art === "pass" ? muPassBeantragen(a) : art === "ma" ? muMaSetzen(a, b) : art === "import" ? muImport(a, b) : art === "bewerben" ? muBewerben() : art === "wahl" ? muWaehlen(a) : art === "raus" ? muAussteigen() : art === "finale" ? (muZahl().champ && muZahl().champ.st === "finale" ? muFinale(a) : { fehler: "Das Finale ist noch nicht." }) : art === "auktion" ? muAuktion(a) : { fehler: "Unbekannte Aktion." };
}
