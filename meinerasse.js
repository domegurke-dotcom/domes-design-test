/* ===== Meine Rasse (Eigene Rasse, Etappe E2b, 26.12.2026) =====
   Auftrag: notizen/plaene/PLAN-EIGENE-RASSE.md, Abschnitte 3 (Liste mit 13 Schritten) und 3b (Rasseregeln), Anmeldung des Zuchtversuchs.
   Datei liegt GLEICH im 2D-Ordner und in zuchtstall-app/motor (immer beide ändern). Oberfläche: zuchtstall-app/oberflaeche/fenster/meinerasse.html (im 2D eingebettet über app-seite-2d-bauen.js).
   Baut auf eigenrasse.js (Unterbau, V = Eintrag in spiel.eigeneRassen) und traumpferd.js (EDITOR_MERKMALE, Vergleich, Zeichnung) auf.
   Neu in V: regeln (oder null), traum (Id), notiz, buch = [{ nr, id, n, g, gen, tag, a, x }] (alle Fohlen, x = Messwerte ab der 2. Generation), gt = { Lebensnummer: { n, r, k: [verwandte Nummern] } } (Gründertiere mit Fohlen), gemeldet = { Schritt: Tag }.
   Regeln R = { farbe: { Gruppe: 1 erwünscht | -1 nicht erlaubt }, muster: ebenso, abz: "alle"|"wenig"|"keine", bau: { Merkmal: { v, m } }, ch: { Eigenschaft: { v, m } }, cm: { v, m } | null, gang: { toelt: "muss"|"gut" }, kopf: [Formen], disz: { l: [Aufgaben], m }, merkmal: "overo"|"dw"|"" }.  m: 1 wichtig, 2 muss sein (★). Was fehlt, ist erlaubt bzw. egal.
   Solange nichts angemeldet ist, steht der Entwurf in spiel.rasseEntwurf = { gruender, regeln, traum, name, notiz }.
   Hier wird nur gesagt, WAS fehlt, nie WIE man es erreicht (Weg A). „Als Nächstes“, Sterne und Vorschläge gehören zum Weg B und stehen in zuchthilfe.js (Etappe E3). Alle Zahlen sind selbst gesetzt, wo der Plan nichts anderes sagt. */
const MRA = { gebuehr: 100, tiere: 5, jeGen: 3, pferde: 12, eigene: 5, hengste: 3, gut: 8, letzte: 10, spanne: 5, bau: 15, ch: 15, chMax: 3, diszMax: 2, von4: 3, anteil: 2 / 3, streng: .05, merkmal: 4, name: [3, 24], notiz: 600, gen: .001, bauWeit: 25, chWeit: 30, hinweise: 2 };
/* Farbgruppen (Schlüssel wie in TP_FARBEN) und Mustergruppen: [Schlüssel, gezeichnete Farbe bzw. Muster, Name] */
const MRA_FARBEN = [["fuchs", "fuchs", "Fuchs"], ["fuchshell", "hellfuchs", "Fuchs, helle Mähne"], ["braun", "brauner", "Brauner"], ["rappe", "rappe", "Rappe"], ["palomino", "palomino", "Palomino"], ["buckskin", "buckskin", "Buckskin"], ["isabell", "isabell", "Isabell, Perlino"], ["falbe", "braunfalbe", "Falbe"], ["cremefalbe", "weissfalbe", "Heller Falbe"], ["silber", "windfarben", "Silber"], ["champagne", "goldchampagne", "Champagne"], ["mushroom", "mushroom", "Mushroom"], ["apricot", "apricot", "Apricot"]];
const MRA_MUSTER = [["keins", "keins", "Einfarbig"], ["tobiano", "tobiano", "Schecke (Tobiano)"], ["overo", "overo", "Overo"], ["splash", "splash", "Splashed White"], ["sabino", "sabino", "Sabino"], ["roan", "roan", "Stichelhaar (Roan)"], ["schimmel", "grau", "Schimmel"], ["tiger", "tiger", "Leopard"], ["decke", "schabrackentiger", "Schabracke"], ["dw", "dw", "Weißgeborener"], ["brindle", "brindleW", "Brindle"], ["rabi", "rabi", "Rabicano"], ["bendor", "bendor", "Bend-Or"], ["bird", "bird", "Birdcatcher"]];
const MRA_HAUPT = ["halsL", "halsA", "schulter", "rueckenL", "muskel", "fundament"];
const MRA_GANG = [["toelt", "Tölt"], ["pass", "Pass"], ["runwalk", "Running Walk"], ["fox", "Foxtrott"]];
const MRA_ABZ = [["alle", "Alle erlaubt"], ["wenig", "Wenig Weiß"], ["keine", "Keine"]];
const MRA_KAP = ["Planen", "Die ersten Pferde", "Drei Generationen züchten", "Genug gute Pferde", "Anerkennung"];
/* Was ist das? Warum? – je Schritt, höchstens zwei kurze Sätze */
const MRA_SCHRITT = {
  gruender: [0, "Gründerrassen gewählt", "Aus diesen Rassen entsteht deine neue Rasse. Es sind zwei bis vier.", "Jede Gründerrasse bringt etwas mit. Darum muss von jeder mindestens ein Achtel im Stammbaum bleiben."],
  ziel: [0, "Zuchtziel festgelegt", "Das Zuchtziel sind deine Rasseregeln: So soll ein Pferd deiner Rasse aussehen und das soll es gut können.", "Nur mit Regeln kann der Zuchtverband sagen, welches Pferd zur Rasse passt. Du brauchst sie erst für den Antrag."],
  name: [0, "Name gewählt und angemeldet", "Der Zuchtverband trägt deinen Zuchtversuch ein.", "Ab dann führt er ein Zuchtbuch für dich. Passende Pferde, die du schon gezüchtet hast, zählen mit."],
  tiere: [1, "5 Gründertiere, die nicht verwandt sind", "Gründertiere sind die ersten Pferde deiner Zucht. Sie gehören rein zu einer Gründerrasse.", "Sind am Anfang alle verwandt, werden die Fohlen später öfter krank. Darum braucht es mindestens fünf."],
  jede: [1, "Jede Gründerrasse ist dabei", "Von jeder Gründerrasse gibt es mindestens ein Gründertier.", "Fehlt eine Rasse, fehlt auch das, was sie mitbringen soll."],
  g1: [2, "1. Generation: 3 Fohlen", "Das sind die Kinder der Gründertiere.", "Hier mischen sich deine Gründerrassen zum ersten Mal."],
  g2: [2, "2. Generation: 3 Fohlen", "Das sind die Enkel der Gründertiere.", "Jetzt zeigt sich, was sich wirklich vererbt."],
  g3: [2, "3. Generation: 3 Fohlen", "Das sind die Urenkel. Beide Eltern müssen aus deinem Zuchtversuch sein.", "Erst ab hier ist es eine echte Rasse und keine Kreuzung mehr."],
  zwoelf: [3, "12 eingetragene Pferde, davon 5 selbst gezüchtet", "Es zählen lebende Gründertiere und alle Fohlen, die zu deinen Regeln passen. Gründertiere sind im Zuchtbuch gekennzeichnet, so wie in echt.", "Eine Rasse mit wenigen Pferden stirbt schnell wieder aus."],
  hengste: [3, "3 Hengste, die nicht verwandt sind", "Es zählen Hengste aus deinem Zuchtversuch, die zu den Regeln passen. Bis zu den Großeltern dürfen sie keinen gemeinsamen Vorfahren haben.", "Mit nur einem Hengst wären bald alle Pferde verwandt. Das nennt man Inzucht."],
  passen: [3, "8 von 10 Fohlen passen zum Zuchtziel", "Es zählen die letzten zehn Fohlen ab der 2. Generation.", "Eine Rasse erkennt man daran, dass die Fohlen ihren Eltern ähnlich sind."],
  brand: [4, "Brandzeichen ausgesucht", "Das Brandzeichen ist das Zeichen deiner Rasse.", "Früher erkannte man daran, woher ein Pferd kommt. Heute genügt meist ein Chip."],
  antrag: [4, "Antrag angenommen", "Mit dem Antrag bittest du darum, dass deine Rasse anerkannt wird.", "Danach bekommen deine Pferde richtige Papiere."] };
const MRA_INFO = {
  vorbuch: ["Vorbuch", "Das Vorbuch ist die Vorstufe zum Stutbuch. Dort stehen Pferde deiner Rasse, die nicht ganz zu den Regeln passen. Ihre Fohlen können trotzdem passen."],
  brand: ["Brandzeichen", "Ein Brandzeichen ist das Zeichen einer Rasse oder eines Züchters. Es wird mit einem heißen Eisen auf den Schenkel gebrannt. Heute haben Pferde dafür einen Chip."],
  versuch: ["Zuchtversuch", "So heißt deine Zucht, solange die Rasse noch nicht anerkannt ist. Deine Pferde bleiben bis dahin normale Mischlinge."],
  gruender: ["Gründerrassen", "Aus zwei bis vier Rassen entsteht deine neue Rasse. Jedes Pferd, das zählen soll, braucht von jeder mindestens 12,5 %, also ein Achtel."],
  generation: ["Generation", "Gründertiere sind der Anfang. Ihre Fohlen sind die 1. Generation, die Enkel die 2. und die Urenkel die 3. Kommt wieder ein Gründertier dazu, zählt das Fohlen höchstens als 2. Generation."],
  zuchtbuch: ["Zuchtbuch", "Im Zuchtbuch stehen alle Pferde deiner Zucht mit Eltern, Generation und den Anteilen der Gründerrassen. Gründertiere sind darin gekennzeichnet, wie bei einer neuen Rasse in echt."],
  anteil: ["Blutanteil", "Er sagt, wie viel von welcher Rasse in einem Pferd steckt. Hat ein Pferd einen reinen Haflinger als Vater und einen reinen Araber als Mutter, ist es halb und halb."],
  anerkennung: ["Anerkennung", "Erst mit der Anerkennung ist deine Zucht eine echte Rasse. Die Zahlen 12, 5 und 3 sind Spielregeln. In echt muss es „genug Zuchttiere“ geben, eine feste Zahl gibt es nicht."],
  exterieur: ["Körperbau", "Züchter sagen dazu Exterieur. Deine Pferde müssen nicht genau gleich sein: Der grüne Bereich gilt als passend."],
  interieur: ["Charakter", "Züchter sagen dazu Interieur. Du kannst bis zu drei Eigenschaften wichtig nehmen. Der grüne Bereich gilt als passend."],
  farbe: ["Fellfarbe", "Erwünscht heißt: So soll dein Pferd am liebsten aussehen. Nicht erlaubt heißt: Ein Fohlen mit dieser Farbe zählt nicht für deine Rasse."],
  muster: ["Muster", "Hier geht es um Flecken, Punkte und weiße Haare. Ein Schimmel kommt dunkel zur Welt. Er wird nach seiner Anlage beurteilt, nicht nach der Farbe als Fohlen."],
  abzeichen: ["Abzeichen", "Das ist das Weiß am Kopf und an den Beinen. Wenig Weiß heißt: höchstens ein Stern oder eine Schnippe und höchstens weiße Fesseln."],
  gang: ["Gangart", "Tölt, Pass, Running Walk und Foxtrott kann ein Pferd nur mit der passenden vererbten Anlage."],
  kopf: ["Kopfform", "Eine erwünschte Kopfform ist ein Pluspunkt. Ein Fohlen mit anderem Kopf zählt trotzdem."],
  groesse: ["Größe", "Gemeint ist das Stockmaß eines erwachsenen Pferds: die Höhe am Widerrist. Beim Fohlen wird geschätzt, wie groß es wird."],
  eignung: ["Gut für", "Dein Pferd soll für diese Aufgabe mindestens so begabt sein wie ein durchschnittliches Pferd im Spiel."],
  stern: ["Wichtig oder muss sein", "Wichtig heißt: Es wird geprüft, eine Abweichung ist aber erlaubt. ★ muss sein heißt: Stimmt es nicht, zählt das Fohlen nicht."],
  pruefung: ["So wird ein Fohlen geprüft", "Farbe, Muster und Abzeichen müssen erlaubt sein, und alles mit ★ muss stimmen. Von Größe, Körperbau, Charakter und Eignung müssen drei von vier passen."] };

/* ---------- Kleine Helfer ---------- */
const mraKl = (x, a, b) => Math.max(a, Math.min(b, x));
const mraUnd = a => a.length > 1 ? a.slice(0, -1).join(", ") + " und " + a[a.length - 1] : a[0] || "";
const mraRN = r => rasseById(r).name;
const mraFrei = () => freiStufe("zucht");
const mraAktiv = () => ezrListe().find(V => !V.anerkannt) || null;
const mraEntwurf = () => { const E = spiel.rasseEntwurf || {}; return { gruender: (E.gruender || []).filter(r => RASSEN.some(x => x.id === r)).slice(0, EZR.gruender[1]), regeln: E.regeln ? mraNorm(E.regeln) : null, traum: E.traum || "", name: String(E.name || ""), notiz: String(E.notiz || "") }; };
/* Lebende eigene Pferde auf allen Höfen, ohne Pensionspferde */
const mraEigene = () => { const da = new Set(); return hofSammeln(() => [...spiel.boxen.flatMap(b => [b.tot ? null : b.pferd, b.fohlen, b.fohlen2]), ...(spiel.extern || []).map(e => e.pferd), ...(spiel.gnadenhof || []).map(g => g.pferd)].filter(p => p && !p.einsteller)).filter(p => !da.has(p.id) && da.add(p.id)); };

/* ---------- Was ist mit diesen Gründerrassen möglich? ---------- */
const mraDa = (G, k) => G.some(r => genFreq(r, k) >= MRA.gen);
function mraFarbeGeht(G, gruppe) { return !G.length || Object.keys(TP_FARBEN).some(f => TP_FARBEN[f][1] === gruppe && FARB_GENE[f] && Object.entries(FARB_GENE[f]).every(([k, n]) => n ? mraDa(G, k) : G.some(r => genFreq(r, k) <= 1 - MRA.gen))); }
function mraMusterGeht(G, k) { const M = MRA_MUSTER.find(x => x[0] === k), W = M && MUSTER_WAHL.find(x => x.k === M[1]); return !G.length || k === "keins" || !!W && (W.gibt ? G.some(r => W.gibt(r)) : Object.keys(W.gen || {}).every(g => mraDa(G, g))); }
const mraGangGeht = (G, g) => !G.length || G.some(r => tpGangAnteil(r, g) > 0) && !(["runwalk", "fox"].includes(g) && G.length > 3);   /* eigener Gang erst ab 75 % Blut dieser Rasse: mit vier Gründerrassen nicht erreichbar */
const mraKopfGeht = (G, f) => !G.length || f === "gerade" || G.some(r => (tpDaten(r).kopf[f] || 0) > .01);
const mraDiszListe = () => tpDiszListe().filter(([k]) => !["galopprennen", "trabrennen", "passrennen"].includes(k));   /* Rennen sind den Rennpferderassen vorbehalten */
let mraSchwelleC = null;
/* Grenze je Aufgabe: das durchschnittliche Pferd im Spiel (mittlere Rasse) */
function mraSchwelle(k) { if (!mraSchwelleC) mraSchwelleC = {}; if (mraSchwelleC[k] == null) { const L = RASSEN.map(r => tpDiszRoh(tpDiszX(r.id), k)).sort((a, b) => a - b); mraSchwelleC[k] = L[Math.floor(L.length / 2)]; } return mraSchwelleC[k]; }
const mraDiszGeht = (G, k) => !G.length || G.some(r => tpDiszRoh(tpDiszX(r), k) >= mraSchwelle(k));
const mraWarumNicht = G => (G.length === 2 ? `Weder ${mraRN(G[0])} noch ${mraRN(G[1])} haben diese Anlage.` : "Keine deiner Gründerrassen hat diese Anlage.");
/* Grenzen der Regler: nur, was mit den Gründerrassen erreichbar ist */
function mraGrenze(G, art, k) {
  if (art === "cm") { const L = G.length ? G.map(r => rasseById(r).h) : [[80, 190]]; return [Math.min(...L.map(h => h[0])), Math.max(...L.map(h => h[1]))]; }
  const L = (G.length ? G : ["hannoveraner"]).map(r => art === "bau" ? bauZielRasse(r)[k] : tpProfil(r).char[CHARAKTER.findIndex(c => c.key === k)]), w = art === "bau" ? MRA.bauWeit : MRA.chWeit;
  return G.length ? [Math.max(0, Math.round(Math.min(...L) - w)), Math.min(100, Math.round(Math.max(...L) + w))] : [0, 100];
}
const mraMitte = (G, art, k) => { if (!G.length) return art === "cm" ? 150 : 50; const w = r => art === "cm" ? (rasseById(r).h[0] + rasseById(r).h[1]) / 2 : art === "bau" ? bauZielRasse(r)[k] : tpProfil(r).char[CHARAKTER.findIndex(c => c.key === k)]; return Math.round(G.reduce((s, r) => s + w(r), 0) / G.length); };

/* Regeln in Form bringen: Unbekanntes und Unerreichbares fällt weg. weg = Liste, in die das Gestrichene geschrieben wird */
function mraNorm(R, G = [], weg = []) {
  R = R && typeof R === "object" ? R : {}; const o = { farbe: {}, muster: {}, abz: ["wenig", "keine"].includes(R.abz) ? R.abz : "alle", bau: {}, ch: {}, cm: null, gang: {}, kopf: [], disz: { l: [], m: 1 }, merkmal: ["overo", "dw"].includes(R.merkmal) && mraMusterGeht(G, R.merkmal) ? R.merkmal : "" }, m = x => (x && +x.m === 2 ? 2 : 1), st = x => (x === 1 || x === -1);
  MRA_FARBEN.forEach(([k, , n]) => { if (st((R.farbe || {})[k])) { if (mraFarbeGeht(G, k)) o.farbe[k] = R.farbe[k]; else if (R.farbe[k] === 1) weg.push(n); } });
  MRA_MUSTER.forEach(([k, , n]) => { if (st((R.muster || {})[k])) { if (mraMusterGeht(G, k)) o.muster[k] = R.muster[k]; else if (R.muster[k] === 1) weg.push(n); } });
  BAU_KEYS.forEach(k => { const x = (R.bau || {})[k]; if (x && isFinite(+x.v)) { const [a, b] = mraGrenze(G, "bau", k); o.bau[k] = { v: mraKl(Math.round(+x.v), a, b), m: m(x) }; } });
  CHARAKTER.forEach(({ key: k, titel }) => { const x = (R.ch || {})[k]; if (x && isFinite(+x.v)) { if (Object.keys(o.ch).length >= MRA.chMax) { weg.push(titel); return; } const [a, b] = mraGrenze(G, "ch", k); o.ch[k] = { v: mraKl(Math.round(+x.v), a, b), m: m(x) }; } });
  if (R.cm && isFinite(+R.cm.v)) { const [a, b] = mraGrenze(G, "cm"); o.cm = { v: mraKl(Math.round(+R.cm.v), a, b), m: m(R.cm) }; }
  MRA_GANG.forEach(([k, n]) => { const x = (R.gang || {})[k]; if (x === "muss" || x === "gut") { if (mraGangGeht(G, k)) o.gang[k] = x; else weg.push(n); } });
  o.kopf = Object.keys(KOPFFORMEN).filter(f => (R.kopf || []).includes(f) && (mraKopfGeht(G, f) || (weg.push(KOPFFORMEN[f]), false)));
  const D = R.disz || {}; o.disz = { l: mraDiszListe().filter(([k, n]) => (D.l || []).includes(k) && (mraDiszGeht(G, k) || (weg.push(n), false))).map(x => x[0]).slice(0, MRA.diszMax), m: m(D) };
  if (o.merkmal) { o.muster[o.merkmal] = 1; if (o.muster.keins === -1) delete o.muster.keins; }
  return o;
}
/* Regeln aus einem Traumpferd: ★ wird „muss sein“. weg = was keine Rasseregel sein kann oder mit den Gründerrassen nicht geht */
function mraAusTraum(T0, G) {
  const T = tpNorm(T0), W = {}, weg = [], R = { farbe: {}, muster: {}, bau: {}, ch: {}, gang: {}, kopf: [], disz: { l: [], m: 1 } }; Object.entries(T.w).forEach(([k, x]) => { W[k] = x; });
  if (T.art === "rasse") { const t = tpTypisch(T.rasse); ["groesse", "farbe", "muster", ...MRA_HAUPT, ...CHARAKTER.map(c => "ch_" + c.key)].forEach(k => { if (!W[k] && t[k] != null && !T.egal.includes(k) && !(/^ch_/.test(k) && Object.keys(W).filter(x => /^ch_/.test(x)).length >= MRA.chMax)) W[k] = { v: t[k], m: 0 }; }); }
  const m = x => x.m ? 2 : 1, P = { tief: 35, mittel: 52, hoch: 68 };
  Object.entries(W).forEach(([k, x]) => { const M = tpM(k);
    if (k === "groesse") R.cm = { v: x.v, m: m(x) };
    else if (k === "farbe") { const g = (TP_FARBEN[x.v] || [])[1]; if (g) { R.farbe[g] = 1; if (x.m && mraFarbeGeht(G, g)) MRA_FARBEN.forEach(([f]) => { if (f !== g) R.farbe[f] = -1; }); } }
    else if (k === "muster") { const t = TP_MUSTER[tpMuster(x.v)[0]], L = t === "tovero" ? ["tobiano", "overo"] : [t === "lp" ? "decke" : t], heikel = L.find(y => ["overo", "dw"].includes(y)); L.forEach(y => { R.muster[y] = 1; }); if (x.m && L.every(y => mraMusterGeht(G, y))) { if (heikel) R.merkmal = heikel; MRA_MUSTER.forEach(([f]) => { if (!L.includes(f) && !(heikel && f === "keins")) R.muster[f] = -1; }); } }
    else if (k === "kopfAbz" || k === "beinAbz") { const S = { keine: 0, klein: 1, gross: 2 }, s = tpAbzArt(k, x.v); R._abz = Math.max(R._abz == null ? 0 : R._abz, S[s]); }
    else if (k === "koerper") ["muskel", "fundament"].forEach(b => { if (!W[b]) R.bau[b] = { v: 52 + 8 * x.v, m: m(x) }; });
    else if (M && M.bau) R.bau[M.bau] = { v: P[x.v], m: m(x) };
    else if (M && M.ch) R.ch[M.ch] = { v: x.v === "hoch" ? 70 : 30, m: m(x) };
    else if (k === "kopf") R.kopf = [x.v];
    else if (k === "gang") x.v.forEach(g => { if (MRA_GANG.some(y => y[0] === g)) R.gang[g] = x.m ? "muss" : "gut"; else weg.push(tpWort("gang", [g])); });
    else if (k === "disz") R.disz = { l: x.v, m: m(x) };
    else if (k === "maehne") weg.push("Mähne"); else if (k === "form") weg.push("Grundform"); });
  if (W.kopfAbz && W.beinAbz) R.abz = ["keine", "wenig", "alle"][R._abz]; else if (R._abz === 1) R.abz = "wenig";
  if (R.disz.l.length > MRA.diszMax) R.disz.l.slice(MRA.diszMax).forEach(k => weg.push(tpWort("disz", [k])));
  return { R: mraNorm(R, G, weg), weg: [...new Set(weg)] };
}
/* Regeln als Traumpferd: für Bild und Vergleich „gibt es schon“. Nur, was eindeutig festgelegt ist */
function mraTraum(R) {
  const w = {}, eins = o => { const L = Object.keys(o).filter(k => o[k] === 1); return L.length === 1 ? L[0] : null; }, nur = (o, alle, k) => alle.every(([f]) => f === k || o[f] === -1) ? 1 : 0;
  if (R.cm) w.groesse = { v: R.cm.v, m: R.cm.m === 2 ? 1 : 0 };
  { const g = eins(R.farbe), F = MRA_FARBEN.find(x => x[0] === g); if (F) w.farbe = { v: F[1], m: nur(R.farbe, MRA_FARBEN, g) }; } { const g = eins(R.muster), M = MRA_MUSTER.find(x => x[0] === g); if (M) w.muster = { v: M[1], m: R.merkmal === g ? 1 : nur(R.muster, MRA_MUSTER, g) }; }
  if (R.abz === "keine") { w.kopfAbz = { v: "keine", m: 0 }; w.beinAbz = { v: "keine", m: 0 }; }
  Object.entries(R.bau).forEach(([k, x]) => { if (tpM(k)) w[k] = { v: x.v < 45 ? "tief" : x.v >= 59 ? "hoch" : "mittel", m: x.m === 2 ? 1 : 0 }; }); Object.entries(R.ch).forEach(([k, x]) => { if (x.v >= 55 || x.v <= 45) w["ch_" + k] = { v: x.v >= 55 ? "hoch" : "tief", m: x.m === 2 ? 1 : 0 }; });
  { const L = Object.keys(R.gang); if (L.length) w.gang = { v: L, m: L.some(g => R.gang[g] === "muss") ? 1 : 0 }; } if (R.kopf.length === 1) w.kopf = { v: R.kopf[0], m: 0 }; if (R.disz.l.length) w.disz = { v: R.disz.l, m: R.disz.m === 2 ? 1 : 0 };
  return tpNorm({ art: "frei", form: "neutral", w });
}
/* Bild eines typischen Pferds: Traumpferd, sonst Regeln auf der Gestalt der ersten Gründerrasse */
function mraBildT(E) { const T = E.traum && tpListe().find(t => t.id === E.traum); if (T) return tpNorm(T); const G = E.gruender || [], X = E.regeln ? mraTraum(E.regeln) : { w: {} }; return G.length ? tpNorm({ art: "rasse", rasse: G[0], w: X.w }) : tpNorm({ w: X.w }); }

/* ---------- Messwerte eines Pferds und Prüfung nach den Regeln ---------- */
function mraMusterVon(g, ex, z) {
  const f = farbeAus(g, ex), v = (/^(to|ov|tv|tg|fs|sb|sk|sa|sw|rn)_/.exec(f) || [])[1] || (/schecke$/.test(f) ? "to" : /roan$|^rotschimmel$/.test(f) ? "rn" : f === "lethalwhite" ? "ov" : ""), L = ({ to: ["tobiano"], ov: ["overo"], tv: ["tobiano", "overo"], tg: ["tiger"], fs: ["tiger"], sb: ["decke"], sk: ["decke"], sa: ["sabino"], sw: ["splash"], rn: ["roan"] }[v] || []).slice();
  if (hat(g, "G")) L.push("schimmel"); if (z.dw) L.push("dw"); if (z.brindle) L.push("brindle"); if (z.rabi) L.push("rabi"); if (z.bendor) L.push("bendor"); if (z.bird) L.push("bird"); return L.length ? L : ["keins"];
}
const mraGruppe = (g, ton) => { const f = grundfarbe(g, ton), t = TP_TON[f] || f; return (TP_FARBEN[t] || [0, "braun"])[1]; };
function mraWerte(p) {
  werteErgaenzen(p); const B = bauErgaenzen(p) || {}, g = genVon(p), ex = exVon(p), z = zeichenVon(p), kopf = kopfZeichen(p).abz.map(a => tpAbzArt("kopfAbz", a)), bein = Object.values(beinZeichen(p)).map(a => tpAbzArt("beinAbz", a || "keine")), S = { keine: 0, klein: 1, gross: 2 }, W = p.werte;
  const X = { char: W.charakter, V: W.anlage, gang: ["schritt", "trab", "galopp"].map(k => (W.gang || {})[k] || 6), dress: Object.entries(anteileVon(p)).reduce((s, [r, a]) => s + a / 100 * ((tpProfil(r) || {}).dress || 0), 0) };
  return { fa: mraGruppe(g, ex.ton), mu: mraMusterVon(g, ex, { dw: z.dw != null, brindle: z.brindle === "weiss", rabi: z.rabi != null, bendor: !!z.bendor, bird: z.bird > 0 }), abz: Math.max(0, ...kopf.map(a => S[a]), ...bein.map(a => S[a])), cm: Math.round(p.zielStockmass || p.stockmass), bau: Object.fromEntries(BAU_KEYS.map(k => [k, Math.round(B[k])])), ch: Object.fromEntries(CHARAKTER.map(c => [c.key, Math.round(W.charakter[c.key])])), gang: MRA_GANG.map(x => x[0]).filter(k => (W.gang || {})[k] != null), kopf: kopfVon(p).f, an: Object.fromEntries(mraDiszListe().map(([k]) => [k, Math.round(tpDiszRoh(X, k) * 10) / 10])) };
}
/* Prüfung: { passt, zeilen: [{ n, t, ok }] }. zeilen nur für Bereiche mit einer Regel, dazu immer Farbe */
function mraPruefen(X, R0) {
  const R = R0 || mraNorm({}), Z = [], hart = [], F = k => (MRA_FARBEN.find(x => x[0] === k) || [0, 0, k])[2], M = k => (MRA_MUSTER.find(x => x[0] === k) || [0, 0, k])[2], z = (n, t, ok) => { Z.push({ n, t, ok }); return ok; };
  const fOk = R.farbe[X.fa] !== -1; z("Farbe", F(X.fa) + (fOk ? R.farbe[X.fa] === 1 ? ", erwünscht" : ", erlaubt" : ", nicht erlaubt"), fOk) || hart.push("Farbe");
  if (Object.keys(R.muster).length) { const x = X.mu.filter(k => R.muster[k] === -1); z("Muster", (x.length ? x : X.mu).map(M).join(", ") + (x.length ? ", nicht erlaubt" : X.mu.some(k => R.muster[k] === 1) ? ", erwünscht" : ", erlaubt"), !x.length) || hart.push("Muster"); }
  if (R.abz !== "alle") z("Abzeichen", ["kein Weiß", "wenig Weiß", "viel Weiß"][X.abz], X.abz <= (R.abz === "wenig" ? 1 : 0)) || hart.push("Abzeichen");
  const muss = MRA_GANG.filter(([k]) => R.gang[k] === "muss"); if (muss.length) { const f = muss.filter(([k]) => !X.gang.includes(k)); z("Gangart", f.length ? "kein " + f.map(x => x[1]).join(", kein ") : muss.map(x => x[1]).join(", "), !f.length) || hart.push("Gangart"); }
  /* Vier Bereiche: 3 von 4 müssen passen, ohne Regel gilt der Bereich als passend */
  let gut = 0; const stern = (liste) => liste.some(x => x.m === 2 && !x.ok);
  if (R.cm) { const ok = Math.abs(X.cm - R.cm.v) <= MRA.spanne; z("Größe", `wird etwa ${X.cm} cm, Ziel ${R.cm.v - MRA.spanne} bis ${R.cm.v + MRA.spanne}`, ok); if (ok) gut++; else if (R.cm.m === 2) hart.push("Größe"); } else gut++;
  const teil = (n, L, name) => { if (!L.length) { gut++; return; } const ok = L.filter(x => x.ok).length >= L.length * MRA.anteil - 1e-9, f = L.filter(x => !x.ok), s = stern(L); z(n, f.length ? (ok && !s ? "fast alles passend, nur nicht " : "nicht passend: ") + f.map(x => name(x.k) + (x.m === 2 ? " ★" : "")).join(", ") : "alles passend", ok && !s); if (ok) gut++; if (s) hart.push(n); };
  teil("Körperbau", Object.entries(R.bau).map(([k, r]) => ({ k, m: r.m, ok: Math.abs(X.bau[k] - r.v) <= MRA.bau })), mraBauName);
  teil("Charakter", Object.entries(R.ch).map(([k, r]) => ({ k, m: r.m, ok: Math.abs(X.ch[k] - r.v) <= MRA.ch })), k => CHARAKTER.find(c => c.key === k).titel);
  if (R.disz.l.length) { const f = R.disz.l.filter(k => (X.an[k] || 0) < mraSchwelle(k)), n = L => L.map(k => tpWort("disz", [k])).join(", "); z("Eignung", f.length ? `${n(f)} zu schwach` : n(R.disz.l), !f.length); if (!f.length) gut++; else if (R.disz.m === 2) hart.push("Eignung"); } else gut++;
  return { passt: !hart.length && gut >= MRA.von4, zeilen: Z, hart };
}
const mraBauName = k => { const M = tpM(k); return M ? M.n : BAU_NAME[k].replace(/: /g, ", "); };
/* Wie oft passt ein Fohlen dieser Gründerrassen von allein? (200 gedachte Fohlen, fester Zufall) */
const mraQuoteC = {};
function mraQuote(G, R, N = 200) {
  const key = JSON.stringify([G, R]); if (mraQuoteC[key] != null) return mraQuoteC[key]; const r = zufall("mra-" + G.join()), wo = () => G[Math.floor(r() * G.length)], ga = () => (r() + r() + r() - 1.5) / 1.5, mit = (f) => G.reduce((s, x) => s + f(x), 0) / G.length; let n = 0;
  const dm = G.reduce((s, x) => s + genFreq(x, "Dm"), 0) / G.length, B = Object.fromEntries(BAU_KEYS.map(k => [k, mraMitte(G, "bau", k)])), C = CHARAKTER.map(c => mraMitte(G, "ch", c.key)), dl = mraDiszListe().filter(([k]) => R.disz.l.includes(k));
  for (let i = 0; i < N; i++) {
    const a = wo(), b = wo(), g = Object.fromEntries(GENE.map(([k]) => [k, [allel(a, k, r), allel(b, k, r)]])); kitFix(g); const ex = { ton: r(), ow: r(), muster: musterZufall(a, r), tw: 1, weiss: weissZufall(b, r), bvl: beinZufall(a, r), bvr: beinZufall(b, r), bhl: beinZufall(a, r), bhr: beinZufall(b, r) }, rate = (t, s) => t[a] != null ? t[a] : s;
    const w = sigmoid(logit(ex.weiss) + weissZuschlag(g, ex)), kz = tpAbzArt("kopfAbz", ABZ_STUFEN.find(([t]) => w < t)[1] || "keine"), bz = tpAbzArt("beinAbz", BEIN_STUFEN[Math.max(...BEINE.map(([k]) => { const x = sigmoid(logit(ex[k]) + beinZuschlag(g, ex, k, null)); return BEIN_STUFEN.findIndex(([t]) => x < t); }))][1] || "keine"), S = { keine: 0, klein: 1, gross: 2 };
    const ch = Object.fromEntries(CHARAKTER.map((c, j) => [c.key, mraKl(C[j] + ga() * 22, 3, 97)])), V = {}; WERTE_KOERPER.forEach((x, j) => { V[x.key] = mit(q => tpProfil(q).koerper[j]) + ga() * 14; }); WERTE_KOPF.slice(0, 3).forEach((x, j) => { V[x.key] = mit(q => tpProfil(q).kopf[j]) + ga() * 14; });
    const D = { char: ch, V, gang: [0, 1, 2].map(j => mit(q => tpProfil(q).gang[j]) + ga() * 2), dress: mit(q => tpProfil(q).dress || 0) }, d = (r() < dm) + (r() < dm);
    const X = { fa: mraGruppe(g, ex.ton), mu: mraMusterVon(g, ex, { dw: hat(g, "W"), brindle: hat(g, "Br1") && r() < .5, rabi: r() < rate(RABI_RASSE, RABI_SONST), bendor: r() < rate(BENDOR_RASSE, BENDOR_SONST), bird: r() < rate(BIRD_RASSE, BIRD_SONST) }), abz: Math.max(S[kz], S[bz]), cm: Math.round((h => h[0] + r() * (h[1] - h[0]))([0, 1].map(j => mit(q => rasseById(q).h[j])))), bau: Object.fromEntries(BAU_KEYS.map(k => [k, B[k] + ga() * 30])), ch, gang: [d ? "toelt" : "", d === 2 ? "pass" : "", ...(d ? G.map(q => RASSEGANG[q]) : [])].filter(Boolean), kopf: "gerade", an: Object.fromEntries(dl.map(([k]) => [k, tpDiszRoh(D, k)])) };
    if (mraPruefen(X, R).passt) n++;
  }
  return (mraQuoteC[key] = n / N);
}
/* Ehrliche Hinweise vor dem Speichern. art "stopp" = so nicht speichern. Nichts darüber, wie man es besser macht (Weg A) */
function mraHinweise(G, R) {
  const L = [], f = MRA_FARBEN.map(x => x[0]).filter(k => mraFarbeGeht(G, k)), fd = f.filter(k => R.farbe[k] !== -1), m = MRA_MUSTER.map(x => x[0]).filter(k => mraMusterGeht(G, k)), md = m.filter(k => R.muster[k] !== -1);
  if (!fd.length) L.push({ art: "stopp", t: "Mindestens eine Fellfarbe muss erlaubt sein." }); if (!md.length) L.push({ art: "stopp", t: "Mindestens ein Muster muss erlaubt sein, zum Beispiel „Einfarbig“." });
  if (md.length && md.every(k => ["overo", "dw"].includes(k))) { const k = md.includes("overo") ? "overo" : "dw"; L.push({ art: "stopp", merkmal: k, t: `Nur ${md.map(x => MRA_MUSTER.find(y => y[0] === x)[2]).join(" und ")} geht nicht: Aus zwei solchen Eltern können Fohlen entstehen, die nicht leben können. Du kannst es aber zum Erkennungsmerkmal machen. Dann zählen auch einfarbige Fohlen, und mindestens ${MRA.merkmal} der ${MRA.pferde} Pferde müssen das Muster zeigen.` }); }
  if (fd.length && fd.every(k => ["palomino", "buckskin"].includes(k))) { const n = fd.includes("palomino") ? "Palomino" : "Buckskin"; L.push({ art: "info", t: `Aus zwei ${n}s wird im Schnitt nur jedes zweite Fohlen ein ${n}.` }); }
  if (R.farbe.fuchs === -1 && R.farbe.fuchshell === -1 && fd.some(k => ["braun", "rappe", "buckskin", "falbe"].includes(k)) && G.some(r => genFreq(r, "E") <= 1 - MRA.gen)) L.push({ art: "info", t: "Auch zwei braune oder schwarze Eltern können ein Fuchsfohlen bekommen. Ob ein Pferd die Fuchs-Anlage versteckt trägt, zeigt nur ein Gentest im Labor." });
  if (fd.length && md.length && !L.some(x => x.art === "stopp") && mraQuote(G, R) < MRA.streng) L.push({ art: "streng", t: "Das sind sehr strenge Regeln." });
  return L;
}
/* Regeln in einem Satz */
function mraSatz(R) {
  if (!R) return "Noch keine Regeln. Alles ist erlaubt."; const L = [], n = (T, o) => T.filter(x => o[x[0]] === 1).map(x => x[2]);
  if (R.cm) L.push(`${R.cm.v - MRA.spanne} bis ${R.cm.v + MRA.spanne} cm`); const f = n(MRA_FARBEN, R.farbe), m = n(MRA_MUSTER, R.muster); if (f.length) L.push("am liebsten " + f.join(" oder ")); if (m.length) L.push("Muster: " + m.join(" oder "));
  if (R.abz !== "alle") L.push(R.abz === "wenig" ? "wenig Weiß" : "ohne Abzeichen"); Object.entries(R.bau).slice(0, 4).forEach(([k, x]) => L.push(`${mraBauName(k)} ${mraBauWort(k, x.v)}`)); Object.entries(R.ch).forEach(([k, x]) => L.push(mraChWort(k, x.v)));
  Object.keys(R.gang).forEach(g => L.push(tpWort("gang", [g]))); if (R.disz.l.length) L.push("gut für " + R.disz.l.map(k => tpWort("disz", [k])).join(" und ")); if (R.kopf.length) L.push(R.kopf.map(k => KOPFFORMEN[k]).join(" oder "));
  const nf = MRA_FARBEN.filter(x => R.farbe[x[0]] === -1).length, nm = MRA_MUSTER.filter(x => R.muster[x[0]] === -1).length; if (nf) L.push(`${nf} ${nf === 1 ? "Farbe" : "Farben"} nicht erlaubt`); if (nm) L.push(`${nm} Muster nicht erlaubt`);
  return L.length ? tpGross(L.join(", ")) + "." : "Alles ist erlaubt.";
}
const mraBauWort = (k, v) => BAU_POL[k][2][v < 25 ? 0 : v < 42 ? 1 : v <= 62 ? 2 : v <= 80 ? 3 : 4];
const mraChWort = (k, v) => { const c = CHARAKTER.find(x => x.key === k); return v <= 45 ? c.links : v >= 55 ? c.rechts : `${c.titel} mittel`; };

/* ---------- Zuchtbuch: Fohlen und Gründertiere ---------- */
/* Verwandtenkreis bis zu den Großeltern: Lebensnummern. rolle = Ahne von p, sonst p selbst */
function mraKreis(p, rolle) {
  const A = rolle ? p.ahnen || {} : ahnenFuellen(p) || {}, L = [rolle ? (A[rolle] || {}).nr : nrVon(p)], e = r => r ? AHN_ELTERN[r] || [] : ["vater", "mutter"]; e(rolle).forEach(k => { if (A[k]) { L.push(A[k].nr); e(k).forEach(q => { if (A[q]) L.push(A[q].nr); }); } }); return [...new Set(L.filter(Boolean))];
}
/* Größte Gruppe, in der keine zwei verwandt sind. L = [{ k: [Nummern] }]. Bis 22 Pferde genau, darüber eine gute Näherung */
function mraUnverwandt(L) {
  const v = L.map(a => { const s = new Set(a.k); return L.map(b => b !== a && b.k.some(x => s.has(x))); }), reihe = L.map((_, i) => i).sort((a, b) => v[a].filter(Boolean).length - v[b].filter(Boolean).length); let best = [], schritte = 0;
  const lauf = (wahl, rest) => { if (wahl.length > best.length) best = wahl; if (!rest.length || wahl.length + rest.length <= best.length || ++schritte > 20000) return; const [i, ...r] = rest; lauf([...wahl, i], r.filter(j => !v[i][j])); lauf(wahl, r); };
  lauf([], reihe); return best.map(i => L[i]);
}
/* Ein Pferd (und seine Vorfahren) ins Zuchtbuch schreiben. Doppelte werden nie angelegt */
function mraEintragen(V, p, pool) {
  if (!V || !p) return; V.buch = V.buch || []; V.gt = V.gt || {}; const merk = new Map(), L = ezrLage(p, V.gruender, pool || ezrPool(), merk, V.id); if (!L || L.gen < 1) return;
  const da = nr => V.buch.some(b => b.nr === nr), nr = nrVon(p), alt = V.buch.find(b => b.nr === nr);
  if (p.herkunft && !alt) V.buch.push({ nr, id: p.id, n: p.name, g: p.geschlecht, gen: L.gen, a: L.a, tag: p.gebTag || spiel.tag, ...(L.gen >= 2 ? { x: mraWerte(p) } : {}) }); else if (alt) { alt.n = p.name; alt.g = p.geschlecht; }
  const lauf = (r, fremd) => { const A = p.ahnen && p.ahnen[r]; if (!A || !A.nr) return; const l = merk.get(A.nr); if (!l) return; fremd = fremd === true || mrzFremd(V, A.nr);   /* Pferde anderer Züchter (E4) zählen nicht als deine Fohlen */
    if (l.gen === 0) { if (!V.gt[A.nr]) V.gt[A.nr] = { n: A.name, r: Object.keys(l.a)[0], k: mraKreis(p, r) }; return; }
    if (A.zg && !fremd && !da(A.nr)) V.buch.push({ nr: A.nr, n: A.name, g: A.geschlecht, gen: l.gen, a: l.a, tag: A.geb ? Math.max(0, ((A.geb.j - datum().j) * 4 + A.geb.s - datum().s) * tpj() + spiel.tag) : 0 });   /* gezüchtet, aber nicht mehr da: zählt als Fohlen */
    (AHN_ELTERN[r] || []).forEach(q => lauf(q, fremd)); };
  ["vater", "mutter"].forEach(r => lauf(r)); V.buch.sort((a, b) => a.tag - b.tag); const X = V.buch.filter(b => b.x); X.slice(0, Math.max(0, X.length - MRA.letzte - 4)).forEach(b => { delete b.x; });   /* Messwerte nur für die letzten Fohlen, der Spielstand bleibt klein */
}
function mraNachtragen(V, alles) {
  const pool = ezrPool(), eigene = mraEigene(), L = eigene.filter(p => p.zv && p.zv.id === V.id); if (alles) { const da = new Set(eigene.map(p => p.id)); try { [...Object.values(spiel.archiv || {}).filter(p => !p.gekuerzt), ...(spiel.friedhof || []).map(g => g.pferd)].forEach(p => { if (p && !da.has(p.id) && p.herkunft && !p.einsteller) L.push(p); }); } catch (e) { console.error("Zuchtbuch:", e); } }
  L.forEach(p => { try { mraEintragen(V, p, pool); } catch (e) { console.error("Zuchtbuch:", e); } });
}
const mraGesperrt = V => V && V.anerkannt ? V.regelJahr === datum().j : !!(V && V.regeln && (V.buch || []).some(b => b.gen >= 2));

/* ---------- Der Stand: 13 Schritte ---------- */
const mraErbKrank = p => testGemacht(p, "krank") && Object.keys(ERBKRANK).some(k => erbKrank(p, k));
/* Alle Pferde des Zuchtversuchs mit Grund, warum sie zählen oder nicht */
function mraPferde(V) {
  const R = V.regeln, pool = ezrPool(), merk = new Map(); return [...mraEigene().map(p => ({ p })), ...mrzPferde(V)].map(({ p, Z }) => { const L = ezrLage(p, V.gruender, pool, merk, V.id); if (!L) return null; const o = { p, gen: L.gen, a: L.a, z: null, grund: "", zuechter: Z ? Z.n : "" };   /* zuechter: Pferd eines anderen Züchters (E4) */
    if (!L.gen) { if (p.geschlecht === "Wallach" && !(V.gt || {})[nrVon(p)]) return null; o.gruender = true; }   /* reine Pferde der Gründerrassen; ein Wallach ohne Fohlen ist kein Gründertier */
    else { const w = ezrZuWenig(V, L.a); o.z = mraPruefen(mraWerte(p), R); if (w.length) o.grund = `zu wenig ${mraUnd(w.map(mraRN))} (mindestens 12,5 %)`; else if (!o.z.passt) o.grund = "passt nicht zu den Regeln: " + (o.z.hart.length ? o.z.hart : o.z.zeilen.filter(x => !x.ok).map(x => x.n)).join(", "); }
    if (!o.grund && mraErbKrank(p)) o.grund = "hat eine schwere Erbkrankheit"; o.zaehlt = !o.grund; return o; }).filter(Boolean).sort((a, b) => b.gen - a.gen || a.p.name.localeCompare(b.p.name));
}
function mraStand(E, V) {   /* E = Entwurf oder V; V = null, solange nichts angemeldet ist */
  const G = E.gruender || [], S = [], neu = (k, ist, soll, t) => S.push({ k, kap: MRA_SCHRITT[k][0], n: MRA_SCHRITT[k][1], ist: Math.min(ist, soll), soll, fertig: ist >= soll, t }), P = V ? mraPferde(V) : [], B = V ? V.buch || [] : [];
  neu("gruender", G.length >= 2 ? 1 : 0, 1, G.length ? mraUnd(G.map(mraRN)) : "Zwei bis vier Rassen."); neu("ziel", E.regeln ? 1 : 0, 1, E.regeln ? mraSatz(E.regeln) : "Freiwillig. Du brauchst es erst für den Antrag."); neu("name", V ? 1 : 0, 1, V ? V.name : `Kostet einmal ${MRA.gebuehr} €.`);
  const T = [...Object.entries(V ? V.gt || {} : {}).map(([nr, x]) => ({ nr, n: x.n, r: x.r, k: x.k })), ...P.filter(x => x.gruender && !x.zuechter).map(x => ({ nr: nrVon(x.p), n: x.p.name, r: Object.keys(x.a)[0], k: mraKreis(x.p) }))].filter((x, i, l) => l.findIndex(y => y.nr === x.nr) === i), U = mraUnverwandt(T), da = G.filter(r => T.some(x => x.r === r));
  neu("tiere", U.length, MRA.tiere, `${Math.min(U.length, MRA.tiere)} von ${MRA.tiere}.${T.length > U.length ? ` ${T.length} Gründertiere, aber einige sind verwandt.` : ""} Fremde Deckhengste zählen, sobald sie ein Fohlen haben.`); neu("jede", V ? da.length : 0, Math.max(2, G.length), !G.length ? "Mindestens ein Pferd je Rasse." : V && da.length === G.length ? "Alle da." : `Es fehlt: ${mraUnd(G.filter(r => !V || !da.includes(r)).map(mraRN))}.`);
  [1, 2, 3].forEach(g => { const n = B.filter(b => g === 3 ? b.gen >= 3 : b.gen === g).length; neu("g" + g, n, MRA.jeGen, `${["Die Kinder der Gründertiere", "Die Enkel", "Beide Eltern aus deinem Zuchtversuch"][g - 1]}. ${Math.min(n, MRA.jeGen)} von ${MRA.jeGen}.`); });
  const Z = P.filter(x => x.zaehlt), zeigt = V && V.regeln && V.regeln.merkmal ? Z.filter(x => !x.gruender && mraWerte(x.p).mu.includes(V.regeln.merkmal)).length : null; const selbst = Z.filter(x => x.gen >= 1 && x.p.herkunft && !x.zuechter).length, andere = Z.filter(x => x.zuechter).length; neu("zwoelf", selbst < MRA.eigene || zeigt != null && zeigt < MRA.merkmal ? Math.min(Z.length, MRA.pferde - 1) : Z.length, MRA.pferde, `Zurzeit ${Z.length}, davon ${selbst} selbst gezüchtet${andere ? ` und ${andere} von anderen Züchtern` : ""}.${zeigt != null ? ` Das Erkennungsmerkmal zeigen ${zeigt} von mindestens ${MRA.merkmal}.` : ""}`);
  const H = Z.filter(x => x.gen >= 1 && x.p.geschlecht === "Hengst").map(x => ({ x, n: x.p.name, k: mraKreis(x.p) })), HU = mraUnverwandt(H); neu("hengste", HU.length, MRA.hengste, `Zurzeit ${HU.length}.${H.length > HU.length ? ` Von ${H.length} Hengsten sind einige verwandt.` : ""}`);
  const X = B.filter(b => b.gen >= 2 && b.x).slice(-MRA.letzte).map(b => ({ ...b, z: mraPruefen(b.x, E.regeln) })), gut = X.filter(b => b.z.passt && !ezrZuWenig(V, b.a).length).length; neu("passen", X.length >= MRA.letzte || gut >= MRA.gut ? gut : Math.min(gut, MRA.gut - 1), MRA.gut, X.length ? `${gut} von ${X.length} Fohlen ${gut === 1 ? "passt" : "passen"}.${E.regeln ? "" : " Ohne Regeln passt jedes."}` : "Noch kein Fohlen der 2. Generation.");
  neu("brand", V && V.brand ? 1 : 0, 1, V && V.brand ? "Ausgesucht. Du kannst es bis zum Antrag noch ändern." : V ? "Such dir ein Zeichen für deine Rasse aus." : "Kommt nach der Anmeldung."); neu("antrag", 0, 1, !V ? "Kommt zuletzt." : V.antrag ? `Läuft. Die Antwort kommt ${(n => n > 1 ? `in etwa ${n} Tagen` : "bald")(V.antrag.tag + tpj() - spiel.tag)}.` : S.every(s => s.fertig) ? `Du kannst ihn jetzt stellen. ${V.antragFrei ? "Diesmal kostet er nichts." : `Er kostet ${ANE.gebuehr} €.`}` : "Kommt zuletzt.");
  const nr = Math.max(0, MRA_KAP.findIndex((_, i) => S.some(s => s.kap === i && !s.fertig && s.k !== "ziel")));   /* das Zuchtziel hält niemanden auf */
  return { S, P, T, U, H, HU, X, fertig: S.filter(s => s.fertig).length, kap: nr };
}

/* ---------- Melden: jeden Morgen und nach der Geburt ---------- */
/* Hinweise der eigenen Rasse (HINWEISE in index.html): als Blase im Spiel und als Karte oben in „Meine Rasse“, jeder nur einmal */
const mraTipp = k => { try { tippMerken(k); } catch (e) { /* beim Laden noch nicht da */ } };
const MRA_TIPPS = ["rasseStart", "rasseFohlen", "rassePasst", "rasseZuechter", "rasseAntrag"];
function mraTippJetzt() { if (!spiel.tipps || spiel.tippsAus || spiel.ansehen) return null; const k = [...(spiel.tippWarte || []).filter(x => MRA_TIPPS.includes(x)), "rasseStart"].find(x => HINWEISE[x] && !spiel.tipps[x]); return k ? { k, n: HINWEISE[k][0], t: HINWEISE[k][1], rat: HINWEISE[k][2] } : null; }
function mraTag() {
  try { aneTag(); } catch (e) { console.error("Anerkennung:", e); }
  const V = mraAktiv(); if (!V || spiel.ansehen) return; mraNachtragen(V, false); const S = mraStand(V, V).S, g = (V.gemeldet = V.gemeldet || {}), neu = S.filter(s => s.fertig && !g[s.k]); S.filter(s => s.fertig).forEach(s => { g[s.k] = g[s.k] || spiel.tag; });
  if (!V.antrag && S.every(s => s.fertig || s.k === "antrag")) mraTipp("rasseAntrag");
  if (neu.length) { const n = S.filter(s => s.fertig).length; brief("Zuchtverband", `${V.name}: ${neu.length === 1 ? "ein Schritt" : neu.length + " Schritte"} geschafft`, `in {deinem|Ihrem} Zuchtversuch <b>${esc(V.name)}</b> ist geschafft:<br>${neu.map(s => `✅ ${esc(s.n)}`).join("<br>")}<br><br>Damit sind <b>${n} von ${S.length} Schritten</b> fertig. Die ganze Liste steht unter „Meine Rasse“.`); }
  try { mrzTag(V); } catch (e) { console.error("Andere Züchter:", e); }
}
/* Nach der Geburt: ins Zuchtbuch schreiben oder – ohne Anmeldung – ab der 2. Generation höchstens zweimal auf die Anmeldung hinweisen (abschaltbar) */
function mraGeburt(f) {
  if (!f || spiel.tutorial) return; if (f.zv) { const V = ezrVon(f.zv.id); if (V) { mraEintragen(V, f); if (!V.anerkannt) { mraTipp("rasseFohlen"); if (f.zv.gen >= 2 && !mraPruefen(mraWerte(f), V.regeln).passt) mraTipp("rassePasst"); } } return; }
  if (mraAktiv() || spiel.rasseHinweisAus || (spiel.rasseHinweis || 0) >= MRA.hinweise || !mraFrei() || !istMischling(f)) return;
  const G = Object.keys(anteileVon(f)); if (G.length < EZR.gruender[0] || G.length > EZR.gruender[1] || G.some(r => !RASSEN.some(x => x.id === r))) return; const L = ezrLage(f, G, ezrPool()); if (!L || L.gen < 2) return;
  spiel.rasseHinweis = (spiel.rasseHinweis || 0) + 1; brief("Zuchtverband", "Eine eigene Rasse?", `{dein|Ihr} Fohlen <b>${esc(f.name)}</b> stammt schon in der 2. Generation aus ${mraUnd(G.map(r => `<b>${esc(mraRN(r))}</b>`))}. {Möchtest du|Möchten Sie} daraus eine eigene Rasse machen? Unter „Meine Rasse“ {kannst du|können Sie} einen Zuchtversuch anmelden. Alle passenden Vorfahren zählen mit.<br><br>Diesen Hinweis {kannst du|können Sie} dort auch abschalten.`, { pferde: [f] });
}
/* Kleine Meldung in der Lokalzeitung, solange es noch keinen Zuchtversuch gibt */
const mraZeitung = () => aneZeitung() || (mraFrei() && !ezrListe().length ? "Neue Pferderasse gesucht: Wer zwei bis vier Rassen über drei Generationen kreuzt, kann beim Zuchtverband einen Zuchtversuch anmelden. Mehr dazu unter „Meine Rasse“ im Bereich Zucht." : "");

/* ---------- Anmeldung ---------- */
const mraNameKern = s => String(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z]/g, "");
function mraAbstand(a, b) { let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; } return v[b.length]; }
/* "" = Name geht, sonst der Grund in einem Satz */
function mraNamePruefen(name) {
  const n = String(name || "").replace(/[<>&"]/g, "").trim(), k = mraNameKern(n); if (n.length < MRA.name[0]) return `Der Name braucht mindestens ${MRA.name[0]} Buchstaben.`; if (n.length > MRA.name[1]) return `Der Name darf höchstens ${MRA.name[1]} Zeichen haben.`; if (k.length < MRA.name[0]) return "Der Name muss aus Buchstaben bestehen.";
  const ohne = s => s.replace(/(pferde?|ponys?)$/, "").replace(/(en|er|e|s)$/, "") || s, X = [...RASSEN, ...ezrListe()].find(r => { const q = mraNameKern(r.name); return q === k || ohne(q) === ohne(k) || ohne(mraNameKern(r.id)) === ohne(k) || q.length >= 6 && (k.includes(q) || mraAbstand(q, k) <= 1); });
  return X ? `Der Name ist zu ähnlich wie bei einer Rasse, die es schon gibt: ${X.name}.` : "";
}
/* Welche Rassen hat der Spieler schon gekreuzt? Aus dem Stammbaum der eigenen Mischlinge, die häufigste Mischung zuerst */
function mraErkannt() {
  const o = {}; mraEigene().forEach(p => { if (!p.herkunft) return; const G = Object.keys(anteileVon(p)).filter(r => RASSEN.some(x => x.id === r)).sort(); if (G.length < EZR.gruender[0] || G.length > EZR.gruender[1]) return; const k = G.join("+"); o[k] = o[k] || { G, n: [] }; o[k].n.push(p.name); });
  return Object.values(o).sort((a, b) => b.n.length - a.n.length).slice(0, 3).map(x => ({ G: x.G, t: x.G.map(mraRN).join(" und "), pferde: x.n.length === 1 ? x.n[0] : `${x.n[0]} und ${x.n.length - 1} weitere` }));
}
/* „Gibt es das schon?“ bei der Anmeldung: die Kreuzung selbst und der Vergleich des Zuchtziels. Nur eine Warnung, sie sperrt nichts */
function mraWarnung(E) {
  const W = [], G = E.gruender; if (G.length === 2) { try { const X = fohlenRasse(mischAnteile({ [G[0]]: 100 }, { [G[1]]: 100 }), 145).rasse; if (X && !G.includes(X) && !ezrIst(X)) W.push({ titel: "Diese Kreuzung gibt es schon", text: `${esc(mraRN(G[0]))} × ${esc(mraRN(G[1]))} ergibt: <b>${esc(mraRN(X))}</b>. Für eine eigene Rasse muss mindestens eine wichtige Sache anders sein.`, L: [{ id: X, n: mraRN(X), bild: tpRasseBild(X) }] }); } catch (e) { console.error("Vergleich:", e); } }
  const T0 = E.regeln ? mraTraum(E.regeln) : null, T1 = E.traum && tpListe().find(t => t.id === E.traum), T = T0 && Object.keys(T0.w).length >= TP.min ? T0 : T1; if (T) { const H = tpHinweis(T); if (["schon", "selten", "fast"].includes(H.art)) W.push({ titel: H.titel.replace("Dieses Pferd", "So ein Pferd"), text: H.text.replace("Dein Traumpferd", "So ein Pferd"), L: H.L.map(x => ({ id: x.id, n: x.n, bild: tpRasseBild(x.id) })) }); }
  return W;
}

/* ---------- Schnittstelle für das Fenster ---------- */
const mraDavon = n => n === 1 ? "Nur 1 davon zählt, weil die anderen verwandt sind oder nicht passen." : n ? `${n} davon sind nicht miteinander verwandt.` : "Noch zählt keiner.";
let mraKartenC = {};
const mraKarte = (art, v) => mraKartenC[art + v] || (mraKartenC[art + v] = tpKartenBild(tpNorm({ w: art === "farbe" ? { farbe: { v } } : art === "kopf" ? { kopf: { v }, farbe: { v: "brauner" } } : { muster: { v }, farbe: { v: "fuchs" } } }), art === "kopf" ? "kopf" : ""));
function mraRegelSeite(G, R0) {
  const R = mraNorm(R0 || {}, G), warum = G.length ? mraWarumNicht(G) : "", karte = (art, o, geht) => ([k, v, n]) => { const ok = geht(G, k); return { k, n, st: ok ? o[k] || 0 : 0, ok, warum: ok ? "" : warum, bild: mraKarte(art, v) }; };
  return { R, farben: MRA_FARBEN.map(karte("farbe", R.farbe, mraFarbeGeht)), muster: MRA_MUSTER.map(karte("muster", R.muster, mraMusterGeht)), abz: MRA_ABZ, spanne: { bau: MRA.bau, ch: MRA.ch, cm: MRA.spanne },
    bau: [...MRA_HAUPT, ...BAU_KEYS.filter(k => !MRA_HAUPT.includes(k))].map(k => { const [a, b] = mraGrenze(G, "bau", k), x = R.bau[k], M = tpM(k); return { k, n: mraBauName(k), l: BAU_POL[k][0], r: BAU_POL[k][1], von: a, bis: b, v: x ? x.v : mraMitte(G, "bau", k), m: x ? x.m : 0, haupt: MRA_HAUPT.includes(k), info: (M && M.info) || "" }; }),
    ch: CHARAKTER.map(c => { const [a, b] = mraGrenze(G, "ch", c.key), x = R.ch[c.key]; return { k: c.key, n: c.titel, l: c.links, r: c.rechts, von: a, bis: b, v: x ? x.v : mraMitte(G, "ch", c.key), m: x ? x.m : 0, info: CHAR_INFO[c.key] || "" }; }),
    cm: (() => { const [a, b] = mraGrenze(G, "cm"); return { von: a, bis: b, v: R.cm ? R.cm.v : mraMitte(G, "cm"), m: R.cm ? R.cm.m : 0 }; })(), gang: MRA_GANG.map(([k, n]) => ({ k, n, ok: mraGangGeht(G, k), st: R.gang[k] || "", info: tpInfo("gang", k) })), kopf: Object.entries(KOPFFORMEN).map(([k, n]) => ({ k, n, ok: mraKopfGeht(G, k), an: R.kopf.includes(k), bild: mraKarte("kopf", k) })), disz: mraDiszListe().map(([k, n, ico]) => ({ k, n, ico, ok: mraDiszGeht(G, k), an: R.disz.l.includes(k) })), diszM: R.disz.m, chMax: MRA.chMax, diszMax: MRA.diszMax, warum, satz: mraSatz(R) };
}
function mraApp(was, a, b) {
  if (was === "start") aneId = null; const V = (was !== "start" && aneV()) || mraAktiv(), E = V || mraEntwurf(), trz = () => tpListe().map(t => ({ id: t.id, n: t.name }));
  if (was === "start") {
    if (!mraFrei()) return { frei: false }; const S = mraStand(E, V), l = S.X[S.X.length - 1], T = E.traum && tpListe().find(t => t.id === E.traum), schon = (V && V.gemeldet) || {};
    return { frei: true, tipp: mraTippJetzt(), rassen: aneListe(), antrag: { laeuft: !!(V && V.antrag), geht: !!V && !V.antrag && S.S.every(s => s.fertig || s.k === "antrag"), kosten: V && V.antragFrei ? 0 : ANE.gebuehr }, an: !!V, name: E.name, id: V ? V.id : "", gruender: E.gruender.map(r => ({ id: r, n: mraRN(r) })), bild: E.gruender.length || T || E.regeln ? tpKartenBild(mraBildT(E)) : "", kapitel: MRA_KAP, schritte: S.S.map(s => ({ ...s, was: MRA_SCHRITT[s.k][2], warum: MRA_SCHRITT[s.k][3], wieder: !s.fertig && !!schon[s.k] })), fertig: S.fertig, kap: S.kap, regeln: !!E.regeln, satz: mraSatz(E.regeln), gesperrt: mraGesperrt(V), traum: T ? { id: T.id, n: T.name, bild: tpKartenBild(tpNorm(T)), text: tpSteckbrief(T).L.slice(0, 6).map(x => x.t).join(", ") } : null, traeume: trz(), notiz: E.notiz || "", notizMax: MRA.notiz, letztes: l ? { n: l.n, gen: l.gen, passt: l.z.passt && !ezrZuWenig(V, l.a).length, zeilen: l.z.zeilen } : null, gebuehr: MRA.gebuehr, zuechter: mrzApp(V), info: MRA_INFO, hinweisAus: !!spiel.rasseHinweisAus };
  }
  if (was === "brand") return V ? aneBrandSeite(V, a) : null;
  if (was === "buch") { const X = ezrVon(a); return X ? aneBuchListe(X) : { L: [] }; }
  if (was === "liste") { if (!V) return { L: [] }; const S = mraStand(V, V), an = x => V.gruender.filter(r => x[r]).map(r => `${mraRN(r)} ${String(Math.round(x[r] * 10) / 10).replace(".", ",")} %`).join(", "), kopf = p => { try { return kopfBild(p); } catch (e) { return ""; } };
    if (a === "zwoelf") return { titel: "Dein Zuchtbuch", text: `${S.P.filter(x => x.zaehlt).length} Pferde zählen. Gebraucht werden ${MRA.pferde}.`, L: S.P.map(x => ({ n: x.p.name, bild: kopf(x.p), t: (x.gruender ? `Gründertier, ${mraRN(Object.keys(x.a)[0])}` : `${x.gen}. Generation: ${an(x.a)}`) + (x.zuechter ? `. Steht bei ${x.zuechter}` : ""), ok: x.zaehlt, grund: x.grund })) };
    if (a === "tiere" || a === "jede") return { titel: "Deine Gründertiere", text: `${mraDavon(S.U.length)} Gebraucht werden ${MRA.tiere}.`, L: S.T.map(x => { const v = S.T.filter(y => y !== x && y.k.some(q => x.k.includes(q))).map(y => y.n), ok = S.U.includes(x); return { n: x.n, t: mraRN(x.r), ok, grund: v.length ? "verwandt mit " + mraUnd(v) : "" }; }) };
    if (a === "hengste") return { titel: "Deine Hengste", text: `${mraDavon(S.HU.length)} Gebraucht werden ${MRA.hengste}.`, L: [...S.H.map(h => { const v = S.H.filter(y => y !== h && y.k.some(q => h.k.includes(q))).map(y => y.n); return { n: h.n, bild: kopf(h.x.p), t: `${h.x.gen}. Generation${h.x.zuechter ? `. Steht bei ${h.x.zuechter}` : ""}`, ok: S.HU.includes(h), grund: v.length ? "verwandt mit " + mraUnd(v) : "" }; }), ...S.P.filter(x => !x.zaehlt && x.gen && x.p.geschlecht === "Hengst").map(x => ({ n: x.p.name, bild: kopf(x.p), t: `${x.gen}. Generation`, ok: false, grund: x.grund }))] };
    if (a === "passen") return { titel: "Die letzten Fohlen", text: `Es zählen die letzten ${MRA.letzte} ab der 2. Generation. ${MRA.gut} davon müssen passen.`, L: S.X.slice().reverse().map(x => { const w = ezrZuWenig(V, x.a), ok = x.z.passt && !w.length; return { n: x.n, t: `${x.gen}. Generation`, ok, grund: ok ? "" : w.length ? `zu wenig ${mraUnd(w.map(mraRN))} (mindestens 12,5 %)` : x.z.zeilen.filter(y => !y.ok).map(y => `${y.n}: ${y.t}`).join("; ") }; }) };
    const g = +String(a).slice(1); return { titel: `${g}. Generation`, text: "Alle Fohlen, die dazu geboren sind. Auch verkaufte und gestorbene zählen.", L: (V.buch || []).filter(x => g === 3 ? x.gen >= 3 : x.gen === g).map(x => ({ n: x.n, t: `${x.gen}. Generation: ${an(x.a)}`, ok: true, grund: "" })) };
  }
  if (was === "erkannt") return mraErkannt(); if (was === "rassen") return tpRassen(a, b); if (was === "rassebild") return tpRasseBild(a); if (was === "rasse") return tpApp("rasse", a);
  if (was === "kontinente") return ["Alle", ...new Set(RASSEN.map(r => kontinentVon(r.id)).sort())];
  if (was === "regeln") return { ...mraRegelSeite(E.gruender, a === undefined || a === null ? E.regeln : a), gesperrt: mraGesperrt(V), erkannt: !!(V && V.anerkannt), gab: !!E.regeln, buch2: V ? (V.buch || []).some(x => x.gen >= 2) : false, traeume: trz(), name: E.name, bild: tpKartenBild(mraBildT({ gruender: E.gruender, regeln: mraNorm(a || E.regeln || {}, E.gruender) })) };
  if (was === "bild") { const R = mraNorm(a, E.gruender); return { bild: tpKartenBild(mraBildT({ gruender: E.gruender, regeln: R })), satz: mraSatz(R) }; }
  if (was === "ausTraum") { const T = tpListe().find(t => t.id === a); return T ? mraAusTraum(T, E.gruender) : null; }
  if (was === "hinweise") { const R = mraNorm(a, E.gruender), L = mraHinweise(E.gruender, R); return L.some(x => x.art === "stopp") ? L : [...zhRegelHinweise(E.gruender, R), ...L]; }   /* Sterne und Rat nur mit Hilfe (zuchthilfe.js) */
  if (was === "name") return mraNamePruefen(a); if (was === "warnung") return mraWarnung(E);
  return null;
}
function mraAkt(was, a) {
  if (was === "oeffnen") { aneId = a || null; return { ok: !!aneV() }; }   /* Regeln einer anerkannten Rasse ändern */
  const V = (was === "regeln" && aneV()) || mraAktiv(), E = V || mraEntwurf(), halten = x => { if (V) Object.assign(V, x); else spiel.rasseEntwurf = { ...E, ...x }; speichern(); }; if (spiel.ansehen) return { fehler: "Beim Ansehen kannst du nichts ändern." }; if (!mraFrei()) return { fehler: "Eine eigene Rasse geht, sobald die Zucht freigeschaltet ist." };
  if (was === "gruender") { if (V) return { fehler: "Die Gründerrassen stehen seit der Anmeldung fest." }; const G = [...new Set(a || [])].filter(r => RASSEN.some(x => x.id === r)); if (G.length > EZR.gruender[1]) return { fehler: "Mehr als vier Gründerrassen gehen nicht." }; halten({ gruender: G, regeln: E.regeln ? mraNorm(E.regeln, G) : null }); return { ok: true }; }
  if (was === "tippWeg") { if (HINWEISE[a]) { (spiel.tipps = spiel.tipps || {})[a] = 1; spiel.tippWarte = (spiel.tippWarte || []).filter(x => x !== a); speichern(); } return { ok: true }; }
  if (was === "traum") { halten({ traum: tpListe().some(t => t.id === a) ? a : "" }); return { ok: true }; }
  if (was === "notiz") { halten({ notiz: String(a || "").slice(0, MRA.notiz) }); return { ok: true }; }
  if (was === "nameMerken") { if (!V) halten({ name: String(a || "").replace(/[<>&"]/g, "").slice(0, MRA.name[1]) }); return { ok: true }; }
  if (was === "hinweisAus") { spiel.rasseHinweisAus = !!a; speichern(); return { ok: true }; }
  if (was === "regeln") {
    if (mraGesperrt(V)) return { fehler: "Seit dem ersten Fohlen der 2. Generation stehen die Regeln fest. Nach der Anerkennung kannst du sie wieder ändern." }; const R = mraNorm(a, E.gruender), st = mraHinweise(E.gruender, R).find(h => h.art === "stopp"); if (st) return { fehler: st.t }; if (V && V.anerkannt) return aneRegeln(V, R);
    halten({ regeln: R }); prot("Rasseregeln gespeichert", {}); if (V) mraTag(); return { ok: true, text: "Deine Rasseregeln sind gespeichert." }; }
  if (was === "anmelden") {
    if (V) return { fehler: `Du hast schon einen Zuchtversuch: ${V.name}. Eine zweite Rasse geht erst, wenn die erste anerkannt ist.` }; const n = String(a || "").replace(/[<>&"]/g, "").trim(), f = mraNamePruefen(n); if (f) return { fehler: f }; if (geldFrei() < MRA.gebuehr) return { fehler: `Dafür fehlt dir Geld. Die Anmeldung kostet ${MRA.gebuehr} €.` };
    const X = ezrAnmelden(n, E.gruender, { regeln: E.regeln ? mraNorm(E.regeln, E.gruender) : null, traum: E.traum, notiz: E.notiz, buch: [], gt: {}, gemeldet: {} }); if (typeof X === "string") return { fehler: X };
    buchen(-MRA.gebuehr, "Zuchtverband"); delete spiel.rasseEntwurf; mraNachtragen(X, true); const S = mraStand(X, X); S.S.filter(s => s.fertig).forEach(s => { X.gemeldet[s.k] = spiel.tag; }); prot("Zuchtversuch angemeldet", { n: X.name });
    brief("Zuchtverband", `Zuchtversuch ${X.name} angemeldet`, `wir haben {deinen|Ihren} Zuchtversuch <b>${esc(X.name)}</b> aus ${mraUnd(X.gruender.map(r => `<b>${esc(mraRN(r))}</b>`))} eingetragen. Die Gebühr von ${MRA.gebuehr} € ist bezahlt.${X.buch.length ? `<br><br>Aus {deinem|Ihrem} Stammbaum zählen schon <b>${X.buch.length} Fohlen</b> mit.` : ""}<br><br>Ab jetzt führen wir das Zuchtbuch. <b>${S.fertig} von ${S.S.length} Schritten</b> sind geschafft. Was noch fehlt, steht unter „Meine Rasse“.`);
    speichern(); return { ok: true, text: `${X.name} ist angemeldet.` }; }
  if (was === "brand") { if (!V) return { fehler: "Erst musst du deine Rasse anmelden." }; if (V.antrag) return { fehler: "Während der Antrag läuft, geht das nicht." }; V.brand = aneBrandNorm(a); (V.gemeldet = V.gemeldet || {}).brand = spiel.tag; prot("Brandzeichen der Rasse", { n: V.name }); speichern(); return { ok: true, text: "Dein Brandzeichen ist gespeichert." }; }
  if (was === "antrag") return aneAntrag(V);
  if (was === "zuechter") return (V || (a && ezrVon(a.vid))) && a ? mrzAntwort(a.vid || V.id, a.id, !!a.ja) : { fehler: "Das ging gerade nicht." };
  if (was === "aufgeben") { if (!V) return { fehler: "Es gibt keinen Zuchtversuch." }; const n = V.name; if (!ezrAufgeben(V.id)) return { fehler: "Das geht nicht mehr." }; prot("Zuchtversuch aufgegeben", { n }); speichern(); return { ok: true, text: `Der Zuchtversuch ${n} ist beendet.` }; }
  return { fehler: "Das ging gerade nicht." };
}
