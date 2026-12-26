/* ===== Mein Traumpferd (Eigene Rasse, Etappe E2a, 25.12.2026) =====
   Auftrag: notizen/plaene/PLAN-EIGENE-RASSE.md, Abschnitt 2b (Warnung „gibt es schon“) und 2c (Editor).
   Datei liegt GLEICH im 2D-Ordner und in zuchtstall-app/motor (immer beide ändern). Oberfläche: zuchtstall-app/oberflaeche/fenster/traumpferd.html (im 2D eingebettet über app-seite-2d-bauen.js).
   Ein Traumpferd T = { id, name, art: "frei" | "rasse", rasse, form, w: { Merkmal: { v: Wert, m: 1 (muss sein) | 0 (wäre schön) } }, egal: [Merkmale], tag }. Gespeichert in spiel.traumpferde (höchstens TP.max).
   Was nicht in T.w steht, ist „egal“: kommt nicht in den Steckbrief und wird nicht verglichen. Neue Merkmale stehen bei alten Traumpferden damit von selbst auf „egal“.
   Beim Verändern einer Rasse stehen in T.w nur die Änderungen (immer „muss sein“), alles andere kommt aus tpTypisch(rasse).
   Alle Grenzen (60 %, 5 %, höchstens 2 Unterschiede …) sind selbst gesetzt. */
const TP = { rar: 3, max: 5, min: 3, ueblich: .6, moeglich: .05, sterne: 3, proben: 400, bauS: 15, charS: 7.33, cm: [80, 190] };

/* ---------- Die eine Tabelle: Editor, Vergleich und später Rasseregeln und Meister lesen alle daraus ----------
   b = Bereich · r = Reiter · art: karten | regler | worte (nur Worte, noch nicht gezeichnet) · gez = im Bild zu sehen · mehr = mehrere gleichzeitig wählbar.
   Kommt eine Zeichnung dazu: gez auf true, r auf den Reiter setzen und zeichnePferd ergänzen – mehr ist nicht nötig. */
const EDITOR_BEREICHE = [["form", "🐎", "Grundform"], ["kopf", "🐴", "Kopf und Hals"], ["beine", "🦵", "Rücken und Beine"], ["fell", "🎨", "Fell"], ["wesen", "💛", "Wesen"], ["koennen", "🏅", "Können"]];
const tpBauM = (k, b, r, n, worte, info, gez = true) => ({ k, b, r: gez ? r : "Mehr Merkmale", n, art: gez ? "karten" : "worte", gez, bau: k, opt: [["tief", worte[0]], ["mittel", "mittel"], ["hoch", worte[1]]], info });
const EDITOR_MERKMALE = [
  { k: "form", b: "form", r: "Freie Form", n: "Grundform", art: "karten", gez: true, opt: [["neutral", "Ganz neutral", ""], ["barock", "Barock", "rund und stolz"], ["sport", "Sportlich", "lange Beine"], ["pony", "Pony", "klein, stämmig"], ["zierlich", "Zierlich", "fein, edel"], ["schwer", "Schwer", "viel Kraft"]] },
  { k: "groesse", b: "form", r: "Freie Form", n: "Größe", art: "regler", gez: true, von: TP.cm[0], bis: TP.cm[1], links: "kleines Pony", rechts: "sehr groß", info: "Gemeint ist das Stockmaß: die Höhe am Widerrist, dem höchsten Punkt zwischen Hals und Rücken. Bis 148 cm spricht man von einem Pony." },
  { k: "koerper", b: "form", r: "Freie Form", n: "Körper", art: "regler", gez: true, von: -2, bis: 2, links: "leicht", rechts: "kräftig", info: "Leichte Pferde haben feine Beine und einen schmalen Rumpf. Kräftige Pferde haben starke Knochen und viele Muskeln." },
  { k: "kopf", b: "kopf", r: "Kopfform", n: "Kopfform", art: "karten", gez: true, ansicht: "kopf", opt: ["gerade", "hecht", "ramsnase", "rams", "keil", "schaf", "schwein"].map(f => [f, KOPFFORMEN[f]]) },
  tpBauM("halsL", "kopf", "Hals", "Halslänge", ["kurzer Hals", "langer Hals"], "Ein langer Hals hilft beim Ausbalancieren. Ein kurzer Hals wirkt kräftig und kompakt."),
  tpBauM("halsA", "kopf", "Hals", "Halsansatz", ["tiefer Ansatz", "hoher Ansatz"], "Der Ansatz sagt, wie hoch der Hals aus der Brust kommt. Ein hoher Ansatz sieht stolz aus, ein tiefer ist typisch für Westernpferde."),
  tpBauM("halsSt", "kopf", "", "Halshaltung", ["eher waagerecht", "eher aufrecht"], "Manche Pferde tragen den Hals von Natur aus aufrecht, andere eher waagerecht.", false),
  tpBauM("halsM", "kopf", "", "Halsmuskeln", ["schlanker Hals", "kräftiger Hals"], "Ein kräftiger Hals hat viele Muskeln an der Oberlinie.", false),
  tpBauM("kopfHals", "kopf", "", "Übergang vom Kopf zum Hals", ["breiter Übergang", "feiner Übergang"], "Ist der Übergang fein, kann das Pferd den Hals leichter beugen.", false),
  tpBauM("rahmen", "beine", "Rücken", "Körperlänge", ["kurz und kompakt", "lang gestreckt"], "Kompakte Pferde sind wendig. Lang gestreckte Pferde machen große Schritte."),
  tpBauM("kruppe", "beine", "Hinterhand", "Kruppe", ["abfallende Kruppe", "gerade Kruppe"], "Die Kruppe ist der hintere Teil des Rückens bis zum Schweif. Fällt sie ab, sitzt der Schweif tiefer."),
  tpBauM("muskel", "beine", "Hinterhand", "Muskeln", ["schlank", "stark bemuskelt"], "Viele Muskeln in der Hinterhand geben Kraft zum Springen, Ziehen und schnellen Starten."),
  tpBauM("fundament", "beine", "Beine", "Beinstärke", ["feine Beine", "starke Beine"], "Starke Beine haben dicke Knochen und breite Gelenke. Feine Beine sind leichter."),
  tpBauM("rueckenL", "beine", "", "Rückenlänge", ["kurzer Rücken", "langer Rücken"], "Ein kurzer Rücken trägt den Reiter leichter. Ein langer Rücken ist oft bequemer.", false),
  tpBauM("widerH", "beine", "", "Widerrist", ["flacher Widerrist", "hoher Widerrist"], "Der Widerrist ist der höchste Punkt zwischen Hals und Rücken. Ist er hoch, liegt der Sattel sicherer.", false),
  tpBauM("schulter", "beine", "", "Schulter", ["steile Schulter", "schräge Schulter"], "Mit einer schrägen Schulter kann das Pferd weit nach vorne greifen. Eine steile Schulter passt gut zum Ziehen.", false),
  tpBauM("brust", "beine", "", "Brust", ["schmale Brust", "breite Brust"], "In einer breiten Brust haben Herz und Lunge viel Platz.", false),
  tpBauM("behosung", "beine", "", "Oberschenkel", ["schmale Oberschenkel", "kräftige Oberschenkel"], "Kräftige Oberschenkel geben Schub aus der Hinterhand.", false),
  tpBauM("fessel", "beine", "", "Fesseln", ["steile Fesseln", "weiche Fesseln"], "Die Fessel sitzt direkt über dem Huf. Weiche Fesseln federn mehr.", false),
  tpBauM("hufF", "beine", "", "Hufe", ["schmale Hufe", "breite Hufe"], "Breite Hufe sinken auf weichem Boden weniger ein. Schmale Hufe passen gut zu trockenem, hartem Boden.", false),
  { k: "farbe", b: "fell", r: "Farbe", n: "Farbe", art: "karten", gez: true },
  { k: "muster", b: "fell", r: "Muster", n: "Muster", art: "karten", gez: true },
  { k: "kopfAbz", b: "fell", r: "Abzeichen", n: "Am Kopf", art: "karten", gez: true, ansicht: "kopf", opt: [["keine", "Kein Abzeichen"], ["flocke", "Flocke"], ["stern", "Stern"], ["keilstern", "Keilstern"], ["schnippe", "Schnippe"], ["schmaleBlesse", "Schmale Blesse"], ["blesse", "Blesse"], ["breiteBlesse", "Breite Blesse"], ["laterne", "Laterne"]] },
  { k: "beinAbz", b: "fell", r: "Abzeichen", n: "An den Beinen", art: "karten", gez: true, opt: [["keine", "Keine weißen Beine"], ["krone", "Weiße Kronen"], ["fessel", "Weiße Fesseln"], ["halberFuss", "Halbweiße Füße"], ["fuss", "Weiße Füße"], ["hochweiss", "Hochweiße Füße"]] },
  { k: "maehne", b: "fell", r: "Mähne", n: "Mähne", art: "karten", gez: true, opt: [["kurz", "Kurze Mähne"], ["mittel", "Mittlere Mähne"], ["lang", "Lange Mähne"], ["steh", "Stehmähne"], ["hell", "Helle Mähne", "", "farbe"]] },
  ...CHARAKTER.map(c => ({ k: "ch_" + c.key, b: "wesen", r: "Wesen", n: c.titel, art: "karten", gez: false, ch: c.key, opt: [["tief", c.links], ["hoch", c.rechts]] })),
  { k: "gang", b: "koennen", r: "Gangarten", n: "Gangarten", art: "karten", gez: false, mehr: true, opt: [["toelt", "Tölt", "✨"], ["pass", "Pass", "💨"], ["runwalk", "Running Walk", "🚶"], ["fox", "Foxtrott", "🦊"], ["schritt", "Guter Schritt", "👣"], ["trab", "Guter Trab", "🐎"], ["galopp", "Guter Galopp", "🏇"]] },
  { k: "disz", b: "koennen", r: "Aufgaben", n: "Aufgaben", art: "karten", gez: false, mehr: true }
];
const tpM = k => EDITOR_MERKMALE.find(m => m.k === k);
const TP_CH_ICO = { temperament: ["😌", "🔥"], mut: ["🙈", "🦁"], wachheit: ["💭", "👀"], bezug: ["🌿", "🤗"], wille: ["🙃", "💪"], nerven: ["⚡", "🧘"], sensibel: ["🛡️", "🪶"] };
/* Zeichenvorlage je freier Grundform. Der Rassenname erscheint nirgends. */
const TP_FORM = { neutral: { r: "hannoveraner", cm: 155 }, barock: { r: "lusitano", cm: 158 }, sport: { r: "trakehner", cm: 166 }, pony: { r: "welshc", cm: 132 }, zierlich: { r: "araber", cm: 152 }, schwer: { r: "noriker", cm: 162 } };
const TP_FORM_GRUPPE = { barock: ["barock"], sport: ["warmblut"], pony: ["cob", "islaender", "kleinpony"], zierlich: ["edel"], schwer: ["kaltblut"] };
/* Farb-Familien (Filter) und welche Töne beim Vergleich als dieselbe Farbe zählen */
const TP_FAMILIE = [["alle", "Alle"], ["dunkel", "Schwarz und Braun"], ["fuchs", "Fuchs"], ["falbe", "Falbe"], ["creme", "Creme"], ["silber", "Silber"], ["selten", "Champagne und Co."]];
const TP_FARBEN = { rappe: ["dunkel", "rappe"], brauner: ["dunkel", "braun"], dunkelbrauner: ["dunkel", "braun"], schwarzbrauner: ["dunkel", "braun"], fuchs: ["fuchs", "fuchs"], dfuchs: ["fuchs", "fuchs"], hellfuchs: ["fuchs", "fuchshell"], dunkelfuchs: ["fuchs", "fuchshell"],
  braunfalbe: ["falbe", "falbe"], rotfalbe: ["falbe", "falbe"], mausfalbe: ["falbe", "falbe"], gelbfalbe: ["falbe", "cremefalbe"], weissfalbe: ["falbe", "cremefalbe"], smokygrulla: ["falbe", "cremefalbe"], palomino: ["creme", "palomino"], buckskin: ["creme", "buckskin"], russbuckskin: ["creme", "buckskin"], isabell: ["creme", "isabell"], perlino: ["creme", "isabell"],
  windfarben: ["silber", "silber"], silverbay: ["silber", "silber"], silverbuckskin: ["silber", "silber"], silverbraunfalbe: ["silber", "silber"], silvermausfalbe: ["silber", "silber"], goldchampagne: ["selten", "champagne"], amberchampagne: ["selten", "champagne"], sablechampagne: ["selten", "champagne"], classicchampagne: ["selten", "champagne"], ivorychampagne: ["selten", "champagne"],
  mushroom: ["selten", "mushroom"], mushbrauner: ["selten", "mushroom"], apricot: ["selten", "apricot"] };
const TP_TON = { hellbrauner: "brauner", sandfuchs: "fuchs" };
/* Muster: Schlüssel aus MUSTER_WAHL. Der dunkle Brindle fehlt, weil er sich nicht vererbt. g = zählt beim Vergleich als dasselbe Muster */
const TP_MUSTER = { keins: "keins", grau: "schimmel", apfel: "schimmel", fliegen: "schimmel", tobiano: "tobiano", overo: "overo", tovero: "tovero", splash: "splash", sabino: "sabino", roan: "roan", tiger: "tiger", fewspot: "tiger", schabrackentiger: "decke", schabracke: "decke", lack: "lp", snow: "lp", frost: "lp", dw: "dw", brindleW: "brindle", rabi: "rabi", bendor: "bendor", bird: "bird" };
const TP_MUSTER_N = { keins: "Einfarbig", tobiano: "Schecke (Tobiano)", overo: "Overo", tiger: "Leopard", roan: "Stichelhaar (Roan)", dw: "Weißgeborener" };
const TP_MUSTER_ERKL = { grau: "schimmel", apfel: "schimmel", fliegen: "schimmel", tobiano: "tobiano", overo: "overo", tovero: "overo", splash: "splash", sabino: "sabino", roan: "roan", tiger: "leopard", fewspot: "leopard", schabrackentiger: "leopard", schabracke: "leopard", lack: "leopard", snow: "leopard", frost: "leopard", dw: "dw" };
const TP_INFO = { "muster:keins": "Das Fell hat eine Farbe ohne Flecken oder Punkte.", "muster:rabi": "Rabicano: weiße Haare an der Flanke und am Ansatz vom Schweif.", "muster:bendor": "Bend-Or: kleine dunkle Flecken, die wie hingetupft aussehen. Es gibt sie nur bei rötlichem Fell.", "muster:bird": "Birdcatcher: viele kleine weiße Tupfen im Fell.", "muster:brindleW": "Brindle: feine helle Streifen im Fell. Nur Stuten zeigen sie, Hengste geben sie weiter.",
  "form:neutral": "Ein ganz normales Pferd. Diese Wahl zählt nicht als Wunsch.", "form:barock": "Kräftiger, runder Körper mit stolzem Hals. So sahen die Pferde an Königshöfen aus.", "form:sport": "Groß, mit langen Beinen und langem Hals.", "form:pony": "Klein, stämmig und stark für die Größe.", "form:zierlich": "Fein gebaut, mit schmalem Körper und dünnen Beinen.", "form:schwer": "Breiter Körper, dicke Knochen und viel Kraft zum Ziehen.",
  "maehne:kurz": "Die Mähne ist dünn und bleibt von Natur aus kurz.", "maehne:mittel": "Die Mähne reicht bis zur Mitte vom Hals.", "maehne:lang": "Die Mähne ist dicht und wird von Natur aus lang.", "maehne:steh": "Die Mähne steht aufrecht wie bei einer Bürste. Meist wird sie dafür geschnitten.", "maehne:hell": "Mähne und Schweif sind viel heller als das Fell. Das gibt es bei Füchsen. Man nennt es Flachsmähne.",
  "kopfAbz:keine": "Der Kopf hat kein Weiß.", "beinAbz:keine": "Alle Beine haben die Farbe vom Fell.",
  "gang:toelt": "Beim Tölt sitzt man fast ohne Schaukeln. Immer ist mindestens ein Huf am Boden. Tölt braucht eine vererbte Anlage.", "gang:pass": "Beim Pass bewegen sich die Beine einer Seite gleichzeitig. Pass braucht eine vererbte Anlage.", "gang:runwalk": "Der Running Walk ist ein schneller, weicher Schritt. Das Pferd nickt dabei mit dem Kopf.", "gang:fox": "Beim Foxtrott geht das Pferd vorne Schritt und trabt hinten. Das ist bequem auf langen Wegen.", "gang:schritt": "Der Schritt hat vier Takte. Ein guter Schritt ist ruhig und raumgreifend.", "gang:trab": "Der Trab hat zwei Takte. Ein guter Trab federt und kommt weit nach vorne.", "gang:galopp": "Der Galopp hat drei Takte. Ein guter Galopp ist rund und kraftvoll.",
  "disz:freizeit": "Ein Pferd zum Kuscheln, Spazierengehen und Ausreiten. Es ist ruhig und mag Menschen." };
/* Drei fertige Ideen für alle, die nicht wissen, womit sie anfangen sollen (ohne Rassennamen) */
const TP_IDEEN = [
  { n: "Ruhiges Familienpferd", ico: "🏡", form: "neutral", w: { groesse: 150, ch_temperament: "tief", ch_nerven: "hoch", ch_bezug: "hoch", disz: ["freizeit"] } },
  { n: "Mutiges Springpony", ico: "🚧", form: "pony", w: { form: "pony", groesse: 144, ch_mut: "hoch", muskel: "hoch", disz: ["springen"] } },
  { n: "Robustes Wanderpferd", ico: "🥾", form: "pony", w: { groesse: 146, koerper: 1, ch_sensibel: "tief", ch_nerven: "hoch", fundament: "hoch", disz: ["distanz"] } }];

/* ---------- Kleine Helfer ---------- */
const tpKl = (x, a, b) => Math.max(a, Math.min(b, x));
const tpPhi = z => { const t = 1 / (1 + .3275911 * Math.abs(z) / Math.SQRT2), x = Math.abs(z) / Math.SQRT2, e = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return z >= 0 ? (1 + e) / 2 : (1 - e) / 2; };
const tpZw = (m, s, a, b) => tpPhi((b - m) / s) - tpPhi((a - m) / s);   /* Anteil der Normalverteilung zwischen a und b */
const TP_BAND = { tief: [-999, 47], mittel: [37, 64], hoch: [55, 999] };   /* Zuchtwert 0–100; die Bereiche überlappen, weil die Übergänge fließend sind */
const TP_KBAND = v => v <= -1 ? [-999, 56] : v >= 1 ? [61, 999] : [46, 70];
const tpSpiegel = x => JSON.parse(JSON.stringify(x));
const tpFarbName = f => String((FARBEN[f] || {}).name || f).replace(/ \((schwarz|weiß)\)$/, "");
const tpMusterListe = () => [{ k: "keins", n: "Einfarbig", stufe: 0 }, ...MUSTER_WAHL.filter(m => TP_MUSTER[m.k])];
const tpMusterName = k => TP_MUSTER_N[k] || (MUSTER_WAHL.find(m => m.k === k) || {}).n || k;
const tpDiszListe = () => [["freizeit", "Freizeit", "🌼"], ...Object.entries(DISZ).filter(([k]) => !["toelt", "runwalk", "fox"].includes(k)).map(([k, d]) => [k, d.n, d.ico])];
const tpOpt = k => { const M = tpM(k); if (!M) return []; if (k === "farbe") return Object.keys(TP_FARBEN).filter(f => FARBEN[f]).map(f => [f, tpFarbName(f)]); if (k === "muster") return tpMusterListe().map(m => [m.k, tpMusterName(m.k)]); if (k === "disz") return tpDiszListe(); return M.opt || []; };
const tpWem = n => String(n).replace(/^([A-ZÄÖÜ][a-zäöüß]+)es (?=[A-ZÄÖÜ])/, "$1en ").replace(/^Friese$/, "Friesen");   /* „beim Friesen“, „beim Arabischen Vollblut“ */
const tpGross = s => s.charAt(0).toUpperCase() + s.slice(1);
/* Wert in Worten, wie er im Steckbrief steht. Muster-Wert = "tiger:1" (Schlüssel und Ausprägung) */
function tpWort(k, v) {
  const M = tpM(k); if (!M) return String(v);
  if (k === "groesse") return "etwa " + v + " cm"; if (k === "koerper") return v <= -1 ? "leicht gebaut" : v >= 1 ? "kräftig gebaut" : "mittelschwer";
  if (k === "muster") { const [m, s] = tpMuster(v), W = MUSTER_WAHL.find(x => x.k === m); return tpMusterName(m) + (W && W.stufe && m !== "grau" && s !== 1 ? " (" + ["wenig", "typisch", "viel"][s] + ")" : ""); }
  if (M.mehr) return (Array.isArray(v) ? v : [v]).map(x => (tpOpt(k).find(o => o[0] === x) || [x, x])[1]).join(", ");
  const o = tpOpt(k).find(x => x[0] === v); return o ? o[1] : String(v);
}
const tpMuster = v => { const [m, s] = String(v || "keins").split(":"); return [TP_MUSTER[m] ? m : "keins", s == null ? 1 : tpKl(+s || 0, 0, 2)]; };
/* Traumpferd aus Spielstand oder Fenster in Form bringen: Unbekanntes fällt weg, nichts stürzt ab */
function tpNorm(T) {
  T = T && typeof T === "object" ? T : {}; const o = { id: T.id ? String(T.id) : "", name: String(T.name || "").replace(/[<>&"]/g, "").trim().slice(0, 24), art: T.art === "rasse" && T.rasse && RASSEN.some(r => r.id === T.rasse) || T.art === "rasse" && ezrIst(T.rasse) && ezrVon(T.rasse) ? "rasse" : "frei", form: TP_FORM[T.form] ? T.form : "neutral", w: {}, egal: [], tag: T.tag };
  if (o.art === "rasse") o.rasse = T.rasse;
  Object.entries(T.w || {}).forEach(([k, x]) => { const M = tpM(k); if (!M || !x || x.v == null) return; let v = x.v;
    if (M.art === "regler") { v = Math.round(+v); if (!isFinite(v)) return; v = tpKl(v, M.von, M.bis); }
    else if (k === "muster") { const [m, s] = tpMuster(v); v = m === "keins" ? "keins" : m + ":" + s; }
    else if (M.mehr) { v = [...new Set((Array.isArray(v) ? v : [v]).filter(y => tpOpt(k).some(z => z[0] === y)))]; if (!v.length && o.art !== "rasse") return; }
    else if (!tpOpt(k).some(y => y[0] === v)) return;
    if (k === "form" && (v === "neutral" || o.art === "rasse")) return;
    o.w[k] = { v, m: o.art === "rasse" || x.m ? 1 : 0 }; });
  o.egal = [...new Set((T.egal || []).filter(k => tpM(k) && !o.w[k]))]; if (o.art !== "rasse") o.egal = [];
  return o;
}

/* ---------- Was ist in einer Rasse üblich? ---------- */
let tpDatenCache = {};
/* Fell und Kopf als Stichprobe aus denselben Tabellen, aus denen das Spiel Pferde macht (fester Zufall: immer gleich) */
function tpDaten(rasse) {
  if (tpDatenCache[rasse]) return tpDatenCache[rasse];
  const r = zufall("tp-" + rasse), D = { farbe: {}, ton: {}, muster: {}, kopfAbz: {}, beinAbz: {}, kopf: {} }, N = TP.proben, z = (o, k) => { o[k] = (o[k] || 0) + 1 / N; }, da = (g, k) => (g[k] || []).some(x => x !== "n" && x !== GEN[k][3]), W0 = {};
  ["To", "O", "Sw", "Pax", "Sb", "Rn", "Lp", "Patn", "W", "W20", "Br1", "G"].forEach(k => { W0[k] = [GEN[k][3], GEN[k][3]]; });
  const rate = (t, s) => t[rasse] != null ? t[rasse] : s;
  for (let i = 0; i < N; i++) {
    const g = Object.fromEntries(GENE.map(([k]) => [k, [allel(rasse, k, r), allel(rasse, k, r)]])); kitFix(g);
    const ton = r(), f0 = phaenotyp({ ...g, ...W0 }, ton, .5, .5, .5), f = TP_TON[f0] || f0; z(D.ton, f); z(D.farbe, (TP_FARBEN[f] || [0, f])[1]);
    const lp = anzahl(g, "Lp"), M = []; if (da(g, "G")) M.push("schimmel"); if (da(g, "To") && da(g, "O")) M.push("tovero"); else { if (da(g, "To")) M.push("tobiano"); if (da(g, "O")) M.push("overo"); } if (da(g, "Sw")) M.push("splash"); if (da(g, "Sb")) M.push("sabino"); if (da(g, "Rn")) M.push("roan"); if (lp) M.push(da(g, "Patn") ? "tiger" : "decke", "lp"); if (da(g, "W")) M.push("dw"); if (da(g, "Br1")) M.push("brindle");
    if (!M.length) z(D.muster, "keins"); M.forEach(m => z(D.muster, m)); if (r() < rate(RABI_RASSE, RABI_SONST)) z(D.muster, "rabi"); if (r() < rate(BENDOR_RASSE, BENDOR_SONST)) z(D.muster, "bendor"); if (r() < rate(BIRD_RASSE, BIRD_SONST)) z(D.muster, "bird");
    const ex = { ton, ow: .5, weiss: weissZufall(rasse, r), muster: musterZufall(rasse, r), bvl: beinZufall(rasse, r), bvr: beinZufall(rasse, r), bhl: beinZufall(rasse, r), bhr: beinZufall(rasse, r) }, w = sigmoid(logit(ex.weiss) + weissZuschlag(g, ex));
    z(D.kopfAbz, tpAbzArt("kopfAbz", ABZ_STUFEN.find(([t]) => w < t)[1] || "keine"));
    const st = BEINE.map(([k]) => { const x = sigmoid(logit(ex[k]) + beinZuschlag(g, ex, k, null)); return BEIN_STUFEN.findIndex(([t]) => x < t); }); z(D.beinAbz, tpAbzArt("beinAbz", BEIN_STUFEN[Math.max(...st)][1] || "keine"));
    z(D.kopf, kopfZufall(rasse, r).f);
  }
  return (tpDatenCache[rasse] = D);
}
/* Abzeichen werden grob verglichen: Ob Stern oder Flocke macht keine andere Rasse */
const tpAbzArt = (k, v) => v === "keine" ? "keine" : k === "kopfAbz" ? (["schnippe", "flocke", "stern", "keilstern"].includes(v) ? "klein" : "gross") : ["ballen", "krone", "halbeFessel", "fessel"].includes(v) ? "klein" : "gross";
const tpProfil = r => PROFIL[r] || PROFIL.hannoveraner;
/* Eignung einer Rasse für eine Aufgabe (0–1): Rang unter allen Rassen, mit denselben Gewichten wie im Turnier */
let tpDiszCache = null;
/* X = { char, V: Anlagen, gang: [Schritt, Trab, Galopp], dress }: aus dem Profil einer Rasse oder aus einem einzelnen Pferd (meinerasse.js) */
const tpDiszX = r => { const P = tpProfil(r), V = {}; WERTE_KOERPER.forEach((x, i) => { V[x.key] = P.koerper[i]; }); WERTE_KOPF.slice(0, 3).forEach((x, i) => { V[x.key] = P.kopf[i]; }); return { char: Object.fromEntries(CHARAKTER.map((t, i) => [t.key, P.char[i]])), V, gang: P.gang, dress: P.dress }; };
function tpDiszRoh(P, k) {
    const c = P.char; if (k === "freizeit") return c.nerven + c.bezug + (100 - c.temperament) + .5 * (100 - c.sensibel);
    const D = DISZ[k], V = { ...P.V }; V.schritt = P.gang[0] * 10; V.trab = P.gang[1] * 10; V.galopp = P.gang[2] * 10; V.gang = (V.schritt + V.trab + V.galopp) / 3; V.schritttrab = (V.schritt + V.trab) / 2; V.tragkraft = (V.kraft + 100 * P.dress) / 2;
    if (D.teile) return Object.entries(D.teile).reduce((s, [t, g]) => s + g / 100 * (t === "gelaende" ? Object.entries(GELAENDE_TEIL).reduce((a, [x, w]) => a + w / 100 * (V[x] || 50), 0) : tpDiszRoh(P, t)), 0);
    const E = Object.fromEntries(CHARAKTER.map(t => { const v = c[t.key]; return [t.key, { hoch: Math.max(0, (v - 50) / 50), tief: Math.max(0, (50 - v) / 50) }]; }));
    return Object.entries(D.w || {}).reduce((s, [x, w]) => s + w / 100 * (V[x] != null ? V[x] : 50), 0) * (1 + tpKl(D.ch(E), -.1, .1)) * (k === "dressur" ? .7 + .3 * P.dress : 1);
}
function tpDiszRang() {
  if (tpDiszCache) return tpDiszCache; const o = {}, alle = RASSEN.map(r => r.id), wert = (r, k) => tpDiszRoh(tpDiszX(r), k);
  tpDiszListe().forEach(([k]) => { const L = alle.map(r => [r, wert(r, k)]).sort((a, b) => b[1] - a[1]); o[k] = Object.fromEntries(L.map(([r], i) => [r, 1 - i / (L.length - 1)])); });
  return (tpDiszCache = o);
}
function tpGangAnteil(rasse, g) {
  const f = genFreq(rasse, "Dm"), traber = TRABER.includes(rasse), eigen = RASSEGANG[rasse], gibt = 1 - (1 - f) * (1 - f);
  if (g === "runwalk" || g === "fox") return eigen === g ? gibt : 0;
  if (g === "toelt") return eigen || traber ? 0 : gibt; if (g === "pass") return eigen ? 0 : traber ? (rasse === "standardbred" ? .6 : 0) : f * f;
  const i = { schritt: 0, trab: 1, galopp: 2 }[g], n = tpProfil(rasse).gang[i], L = RASSEN.map(r => tpProfil(r.id).gang[i]).sort((a, b) => a - b), rang = L.filter(x => x < n).length / L.length + L.filter(x => x === n).length / L.length / 2; return rang >= .6 ? 1 : rang >= .3 ? .4 : .1;
}
function tpDiszAnteil(rasse, k) {
  if (k === "galopprennen") return ["vollblut", "araber"].includes(rasse) ? 1 : 0; if (k === "trabrennen") return TRABER.includes(rasse) ? 1 : 0; if (k === "passrennen") return tpGangAnteil(rasse, "pass") >= .3 ? 1 : tpGangAnteil(rasse, "pass");
  const R = (tpDiszRang()[k] || {})[rasse], west = DISZ[k] && DISZ[k].g === "Western"; if (west && BAU_GRUPPE[rasse] === "western") return 1; if (R == null) return .4;
  const s = R >= .7 ? 1 : R >= .4 ? .4 : 0; return west ? Math.min(.4, s) : s;
}
/* Anteil der Pferde einer Rasse, die diesen einen Wunsch erfüllen (0–1) */
function tpAnteil(rasse, k, v) {
  if (typeof v === "string" && v[0] === "!") return 1 - tpAnteil(rasse, k, v.slice(1));
  const M = tpM(k), D = () => tpDaten(rasse), Z = () => bauZielRasse(rasse);
  if (k === "form") return (TP_FORM_GRUPPE[v] || []).includes(BAU_GRUPPE[rasse] || "warmblut") ? 1 : 0;
  if (k === "groesse") { const h = rasseById(rasse).h, d = v < h[0] ? h[0] - v : v > h[1] ? v - h[1] : 0; return d <= 0 ? 1 : d <= 3 ? .2 : 0; }
  if (k === "koerper") { const z = Z(), b = TP_KBAND(v); return tpZw((z.muskel + z.fundament) / 2, TP.bauS / Math.SQRT2, b[0], b[1]); }
  if (M && M.bau) { const b = TP_BAND[v]; return b ? tpZw(Z()[M.bau], TP.bauS, b[0], b[1]) : 0; }
  if (k === "kopf") return D().kopf[v] || 0; if (k === "farbe") return D().farbe[(TP_FARBEN[v] || [0, v])[1]] || 0; if (k === "muster") return D().muster[TP_MUSTER[tpMuster(v)[0]]] || 0;
  if (k === "kopfAbz" || k === "beinAbz") return D()[k][tpAbzArt(k, v)] || 0;
  if (k === "maehne") { const n = naturMaehne(rasse), L = ["kurz", "mittel", "lang"]; return n === v ? 1 : L.includes(n) && L.includes(v) && Math.abs(L.indexOf(n) - L.indexOf(v)) === 1 ? .3 : 0; }
  if (M && M.ch) { const m = tpProfil(rasse).char[CHARAKTER.findIndex(c => c.key === M.ch)]; return v === "hoch" ? 1 - tpPhi((47 - m) / TP.charS) : tpPhi((53 - m) / TP.charS); }   /* die beiden Hälften überlappen um die Mitte */
  if (k === "gang") return tpGangAnteil(rasse, v); if (k === "disz") return tpDiszAnteil(rasse, v);
  return 0;
}
/* So sieht ein ganz normales Pferd der Rasse aus: Startwerte für „Eine Rasse verändern“ */
function tpTypisch(rasse) {
  const R = rasseById(rasse), Z = bauZielRasse(rasse), D = tpDaten(rasse), P = tpProfil(rasse), best = o => (Object.entries(o).sort((a, b) => b[1] - a[1])[0] || [null])[0], o = {};
  o.groesse = Math.round((R.h[0] + R.h[1]) / 2); { const m = (Z.muskel + Z.fundament) / 2; o.koerper = m <= 52 ? -1 : m >= 64 ? 1 : 0; }
  EDITOR_MERKMALE.filter(M => M.bau).forEach(M => { o[M.k] = Z[M.bau] < 45 ? "tief" : Z[M.bau] >= 59 ? "hoch" : "mittel"; });
  o.kopf = best(D.kopf) || "gerade"; { const n = {}; Object.entries(D.ton).forEach(([f, w]) => { const g = (TP_FARBEN[f] || [0, f])[1]; n[g] = (n[g] || 0) + w; }); const g = best(n); o.farbe = best(Object.fromEntries(Object.entries(D.ton).filter(([f]) => TP_FARBEN[f] && TP_FARBEN[f][1] === g))) || "brauner"; }
  { const g = best(D.muster) || "keins", W = { schimmel: "grau", tiger: "tiger", decke: "schabrackentiger", lp: "lack", keins: "keins" }; const k = W[g] || g; o.muster = k === "keins" || !TP_MUSTER[k] ? "keins" : k + (k === "grau" ? ":2" : ":1"); }
  o.kopfAbz = "keine"; o.beinAbz = "keine"; o.maehne = naturMaehne(rasse) === "extralang" ? "lang" : naturMaehne(rasse);
  CHARAKTER.forEach((c, i) => { if (P.char[i] >= 57) o["ch_" + c.key] = "hoch"; else if (P.char[i] <= 43) o["ch_" + c.key] = "tief"; });
  o.gang = ["toelt", "pass", "runwalk", "fox"].filter(g => tpGangAnteil(rasse, g) >= TP.ueblich); o.disz = tpDiszListe().map(x => x[0]).filter(k => tpDiszAnteil(rasse, k) >= 1).sort((a, b) => ((tpDiszRang()[b] || {})[rasse] || 0) - ((tpDiszRang()[a] || {})[rasse] || 0)).slice(0, 3);
  return o;
}
/* Werte, die das Bild und die Auswahl gerade zeigen */
const tpWerte = T => { const o = T.art === "rasse" ? tpTypisch(T.rasse) : {}; (T.egal || []).forEach(k => { delete o[k]; }); Object.entries(T.w).forEach(([k, x]) => { o[k] = x.v; }); return o; };

/* ---------- Vergleich „Gibt es das Pferd schon?“ ---------- */
/* Wünsche als einzelne Zeilen [Merkmal, Wert, muss]. Mehrfachwahl wird aufgeteilt. */
function tpWuensche(T) {
  const L = [], neu = (k, v, m, basis) => { const M = tpM(k); (M.mehr ? (Array.isArray(v) ? v : [v]) : [v]).forEach(x => L.push({ k, v: x, m, basis: !!basis })); };
  Object.entries(T.w).forEach(([k, x]) => neu(k, x.v, x.m));
  if (T.art === "rasse" && T.w.gang) tpTypisch(T.rasse).gang.filter(g => !T.w.gang.v.includes(g)).forEach(g => L.push({ k: "gang", v: "!" + g, m: 1 }));   /* abgewählte Gangart = ausdrücklich ohne */
  return L;
}
function tpZeile(w) { const M = tpM(w.k); return typeof w.v === "string" && w.v[0] === "!" ? "kein " + tpWort(w.k, [w.v.slice(1)]) : M.k === "gang" || M.k === "disz" ? tpWort(w.k, [w.v]) : w.k === "kopfAbz" && w.v === "keine" ? "kein Weiß am Kopf" : w.k === "form" ? "Grundform " + tpWort(w.k, w.v) : M.bau && w.v === "mittel" ? M.n + " mittel" : tpWort(w.k, w.v); }
function tpVergleich(T0) {
  const T = tpNorm(T0), W = tpWuensche(T); if (T.art === "rasse" ? !Object.keys(T.w).length && !T.egal.length : W.length < TP.min) return { art: "wenig", n: W.length, min: TP.min, L: [] };
  /* Rasse verändern: das ganze Pferd vergleichen, also Änderungen und alles, was gleich bleiben soll (aber nur, was in der Ausgangsrasse wirklich üblich ist) */
  const B = []; if (T.art === "rasse") { const typ = tpTypisch(T.rasse), G = Object.keys(TP_FORM_GRUPPE).find(f => TP_FORM_GRUPPE[f].includes(BAU_GRUPPE[T.rasse] || "warmblut")); if (G) B.push({ k: "form", v: G, m: 0, basis: true });
    Object.entries(typ).forEach(([k, v]) => { if (T.w[k] || T.egal.includes(k)) return; (tpM(k).mehr ? v : [v]).forEach(x => { if (tpAnteil(T.rasse, k, x) >= TP.ueblich) B.push({ k, v: x, m: 0, basis: true }); }); }); }
  const alle = [...W, ...B], ids = [...RASSEN.map(r => r.id), ...ezrListe().filter(V => V.anerkannt).map(V => V.id)];
  const L = ids.map(id => { try {
    const z = alle.map(w => { const a = tpAnteil(id, w.k, w.v); return { w, a, s: a < TP.moeglich ? "fehlt" : a < TP.ueblich ? "selten" : "da" }; }), fehlt = z.filter(x => x.s === "fehlt"), rar = z.filter(x => x.s === "selten"), grp = x => x.w.k === "muster" ? "farbe" : x.w.k, fg = new Set(fehlt.map(grp)), stern = new Set(fehlt.filter(x => x.w.m).map(grp)).size, /* Farbe und Muster zählen zusammen als ein Unterschied: das Fell */ h = rasseById(id).h, gr = alle.find(w => w.k === "groesse");
    const punkte = fehlt.reduce((s, x) => s + (x.w.m ? 2 : 1), 0) + rar.length * .3 + z.reduce((s, x) => s + (1 - x.a), 0) * .2 + (gr ? Math.abs(gr.v - (h[0] + h[1]) / 2) / 400 : 0) + z.filter(x => tpM(x.w.k).ch).reduce((s, x) => { const m = tpProfil(id).char[CHARAKTER.findIndex(c => c.key === tpM(x.w.k).ch)]; return s + (x.w.v === "hoch" ? 100 - m : m) / 4000; }, 0);
    const art = rar.length > TP.rar ? "neu" : !fehlt.length ? (rar.length ? "selten" : "schon") : fg.size <= 2 && stern <= 1 && fg.size * 2 <= alle.length ? "fast" : "neu";   /* zu vieles nur ausnahmsweise = nicht mehr diese Rasse */
    return { id, n: rasseById(id).name, art, punkte, fehlt, rar, z }; } catch (e) { return null; } }).filter(Boolean).sort((a, b) => a.punkte - b.punkte);
  const Rang = ["schon", "selten", "fast", "neu"], beste = Rang.find(a => L.some(x => x.art === a)), top = beste === "neu" ? [] : L.filter(x => x.art === beste).slice(0, 2);
  return { art: beste, n: W.length, min: TP.min, L: top.map(x => ({ id: x.id, n: x.n, art: x.art, fehlt: x.fehlt.map(y => tpZeile(y.w)), selten: x.rar.map(y => ({ t: tpZeile(y.w), wort: tpAnteilWort(y.a) })), da: x.z.filter(y => y.s !== "fehlt").length, von: x.z.length, zeilen: x.z.filter(y => !y.w.basis || y.s !== "da").map(y => ({ t: tpZeile(y.w), m: y.w.m, s: y.s, wort: y.s === "selten" ? tpAnteilWort(y.a) : "", basis: y.w.basis })) })), rang: L.slice(0, 5).map(x => x.id) };
}
const tpAnteilWort = a => a >= .45 ? "etwa jedes zweite Pferd" : a >= .29 ? "etwa jedes dritte Pferd" : a >= .22 ? "etwa jedes vierte Pferd" : a >= .17 ? "etwa jedes fünfte Pferd" : a >= .08 ? "etwa jedes zehnte Pferd" : "nur wenige Pferde";
/* Hinweis in Worten. Verraten wird nur, welche Rasse es gibt und was anders ist – nie, wie man dorthin kommt. */
function tpHinweis(T0) {
  const V = tpVergleich(T0), n = V.L.map(x => `<b>${esc(x.n)}</b>`), wer = n.length > 1 ? n.join(" oder ein ") : n[0], x = V.L[0], u = a => a.length > 1 ? a.slice(0, -1).join(", ") + " und " + a[a.length - 1] : a[0];
  if (V.art === "wenig") return { ...V, titel: "Beschreib mir noch etwas mehr", text: `Ab ${V.min} Wünschen kann ich dein Traumpferd mit den Rassen vergleichen.` };
  if (V.art === "schon") return { ...V, titel: "Dieses Pferd gibt es schon", text: `Dein Traumpferd ist genau wie ein ${wer}. Als neue Rasse würde es nicht anerkannt. Ändere mindestens eine wichtige Sache, dann kann es deine eigene Rasse werden.` };
  if (V.art === "selten") return { ...V, titel: "Dieses Pferd gibt es, aber selten", text: `So ein Pferd gibt es auch als ${wer}. ${n.length > 1 ? "Beim " + `<b>${esc(tpWem(x.n))}</b>` + " ist" : "Selten ist"}${n.length > 1 ? " selten" : ""}: ${u(x.selten.map(s => `${esc(s.t)} (${s.wort})`))}. Als neue Rasse würde es nicht anerkannt. Ändere mindestens eine wichtige Sache, dann kann es deine eigene Rasse werden.` };
  if (V.art === "fast") return { ...V, titel: `Fast wie ein ${x.n}`, text: V.L.map(y => `${y.fehlt.length > 1 ? "Die Unterschiede zum" : "Der Unterschied zum"} <b>${esc(tpWem(y.n))}</b> ${y.fehlt.length > 1 ? "sind" : "ist"}: ${u(y.fehlt.map(esc))}.`).join(" ") + " Bleibt es dabei, kann es deine eigene Rasse werden." };
  return { ...V, titel: "So ein Pferd gibt es noch nicht", text: "Keine Rasse im Spiel sieht so aus wie dein Traumpferd." };
}

/* ---------- Zeichnen ---------- */
function tpMit(w, f) { const a = wahl, s = saisonFix; wahl = w; saisonFix = 1; try { return f(); } finally { wahl = a; saisonFix = s; } }
/* Farbe und Muster über die echten Anlagen, genau wie in der Rassenansicht */
function tpFell(rasse, farbe, muster, fohlen) {
  const [m, st] = tpMuster(muster), key = [rasse, farbe, muster, fohlen ? 1 : 0].join("|"); if (tpFell.c[key]) return tpFell.c[key];
  const p = { id: "traumpferd", rasse, farbe, farbeWahl: farbe, muster: m === "keins" ? null : m, mStufe: st, geschlecht: "Stute", name: "Traumpferd", alter: 8, zielStockmass: 150, stockmass: 150, anteile: { [rasse]: 100 } };
  const R = tpMit(p, () => {
    p.ex = Object.assign(exZufall(zufall("traumpferd")), { ton: .6 }); if (p.muster) musterAnwenden();
    else { p.gen = genAusFarbe(farbe, "traumpferd", rasse); ["To", "O", "Sw", "Pax", "Sb", "Rn", "Lp", "Patn", "W", "W20", "Br1", "G"].forEach(k => { p.gen[k] = [GEN[k][3], GEN[k][3]]; }); Object.assign(exVon(p), { ton: .6, rabi: .2, bendor: .2, bird: 0, brin: 0 }); }
    Object.assign(exVon(p), { weiss: 0, bvl: 0, bvr: 0, bhl: 0, bhr: 0, pangare: 0, sonne: .2, aepfelA: 0, zebra: /falbe|grulla/.test(farbe) ? .6 : 0, russ: farbe === "russbuckskin" || farbe === "dunkelbrauner" || farbe === "dfuchs" || farbe === "dunkelfuchs" ? .8 : 0 });
    p.swV = p.swV2 = p.nd1V = p.g2V = 1; if (fohlen) p.alter = .3;
    const f = fb(p), o = kopfOpt(p); ["bau", "kopfform", "kopfAbz", "beinAbz", "fz", "mu", "hhS", "trag", "ohrStellung", "schweifPfl", "brand", "usBrand", "fohlenFell", "eigenKopf"].forEach(k => delete o[k]);
    return { f, o, abz: (MUSTER_KOPF_TYP[m] || [])[st] }; });
  return (tpFell.c[key] = R);
}
tpFell.c = {};
function tpZeichne(T, fohlen) {
  const E = tpWerte(T), frei = T.art !== "rasse", F = TP_FORM[E.form || T.form] || TP_FORM.neutral, rasse = frei ? F.r : T.rasse, R = rasseById(rasse), typ = frei ? {} : tpTypisch(T.rasse), stufe = fohlen ? "fohlen" : undefined, P = { tief: -1, mittel: 0, hoch: 1 };
  const muster = E.muster || "keins", hell = !E.farbe, fell = hell && muster === "keins" ? null : tpFell(rasse, E.farbe || "rappe", muster, fohlen);
  const d = k => { const M = E[k]; if (!M || frei && !T.w[k]) return 0; return tpKl((P[M] - (frei ? 0 : P[typ[k]] || 0)) * 3, -3, 3); }, bau = { rahmen: d("rahmen"), halsL: d("halsL"), halsA: d("halsA"), kruppe: d("kruppe"), fundament: d("fundament"), muskel: d("muskel") };
  const kv = T.w.koerper ? tpKl(T.w.koerper.v - (frei ? 0 : typ.koerper || 0), -3, 3) : 0, K0 = { ...R.k, ...(stufe ? ALTERS_K(stufe, R.k) : {}) }, k = {};
  if (kv) { k.depth = K0.depth * (1 + .045 * kv); k.legT = K0.legT * (1 + .11 * kv); k.hq = (K0.hq || 1) * (1 + .045 * kv); }
  if (bau.fundament) k.legT = (k.legT || K0.legT) * (1 + .05 * bau.fundament); if (bau.muskel) { k.hq = (k.hq || K0.hq || 1) * (1 + .06 * bau.muskel); k.depth = (k.depth || K0.depth) * (1 + .02 * bau.muskel); }
  if (bau.halsA) k.nAng = tpKl(K0.nAng + 3 * bau.halsA, 30, 72);   /* opt.bau wirkt höchstens ±15 % – im Editor etwas deutlicher, damit man den Unterschied sieht */
  if (bau.halsL) k.neck = K0.neck * (R.k.neck >= HALS_KURZ_AB ? HALS_KURZ : 1) * (1 + .035 * bau.halsL); if (bau.kruppe) k.croup = (K0.croup || 0) - .55 * bau.kruppe;
  const kf = E.kopf || "gerade", abz = E.kopfAbz ? (E.kopfAbz === "keine" ? [] : [E.kopfAbz]) : fell && fell.abz ? [fell.abz] : [], b = E.beinAbz && E.beinAbz !== "keine" ? E.beinAbz : null;
  const o = { ...(fell ? fell.o : {}), seed: "traumpferd", geschlecht: "Stute", statisch: 1, alterStufe: stufe, k, bau, kopfform: { f: kf, s: kf === "gerade" ? 0 : 2 }, kopfAbz: abz, beinAbz: b ? { vn: b, vf: b, hn: b, hf: b } : {}, maehne: E.maehne || undefined };
  if (fohlen) delete o.maehne;
  /* Ohne gewählte Farbe ist das Pferd hell; Abzeichen sieht man darauf nicht, darum dann ein Brauner */
  const id = fell ? fell.f : (abz.length || b) ? "brauner" : "schimmel";
  return { rasse, id, o, z: zeichnePferd(rasse, id, o), cm: tpKl(E.groesse || F.cm, TP.cm[0], TP.cm[1]) };
}
/* Großes Pferd: steht auf der Wiese, Größe sichtbar (gestaucht, damit auch ein Shetty noch gut zu erkennen ist) */
function tpBild(T, fohlen) {
  const { z, cm } = tpZeichne(T, fohlen), h = 158 + (cm - 150) * .55, s = (fohlen ? h * .72 : h) / 100, x = -(z.box.minX + z.box.maxX) / 2 * s;
  return `<svg viewBox="-172 -262 344 284" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Dein Traumpferd"><g transform="translate(${x.toFixed(1)},0) scale(${s.toFixed(3)})">${ohneAnim(z.svg)}</g></svg>`;
}
function tpKartenBild(T, ansicht, haupt) {   /* haupt = im Hauptfenster des 2D (dort misst enzAuto selbst); sonst misst js/kopfmessen.js der Seite den Rand (Dome: Rand–Ohren = Nase–Rand) */
  if (ansicht === "kopf") { const A = tpZeichne(T), pk = zeichnePferd(A.rasse, A.id, { ...A.o, punkte: 1 }), y0 = pk.genick.y - 17, h = pk.nase.y + 15 - y0; return kopfAuto(pk, ohneAnim(A.z.svg), [pk.nase.x - 11, y0, h, h].map(v => v.toFixed(1)).join(" ")); }
  const { z } = tpZeichne(T), w = z.box.maxX - z.box.minX, h = -z.box.minY; if (haupt) return enzAuto(ohneAnim(z.svg), [z.box.minX - 6, z.box.minY - 6, w + 12, h + 12], "alle");
  const vb = [z.box.minX - 6, z.box.minY - 6, w + 12, h + 12].map(v => v.toFixed(1)).join(" "); let q = 0; /* der Rand wird je Umriss nur einmal gemessen (0,3 s je Messung): Farbe, Muster und Wesen ändern den Umriss nicht */ const t = JSON.stringify([T.art, T.rasse, T.form, vb, T.egal, Object.entries(T.w).filter(([k]) => !/^(farbe|muster|kopfAbz|beinAbz|disz|gang|ch_)/.test(k))]); for (let i = 0; i < t.length; i++) q = (q * 31 + t.charCodeAt(i)) | 0;
  return `<svg class="ganzauto ganz-offen" data-px="420" data-gk="tp${(q >>> 0).toString(36)}${t.length}" data-vb0="${vb}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${ohneAnim(z.svg)}</svg>`;
}

/* ---------- Karten der Auswahl ---------- */
function tpInfo(k, v) {
  const M = tpM(k), t = TP_INFO[k + ":" + v]; if (t) return t; const E = (kat, n) => { const e = ((ENZY[kat] || {}).eintraege || []).find(x => x[0] === n); return e ? e[1] : ""; };
  if (k === "kopf") return E("kopf", KOPFFORMEN[v]); if (k === "kopfAbz") return E("kopfabz", tpWort(k, v)); if (k === "beinAbz") return E("beinabz", { krone: "Weiße Krone", fessel: "Weiße Fessel", halberFuss: "Halbweißer Fuß", fuss: "Weißer Fuß", hochweiss: "Hochweißer Fuß" }[v]);
  if (k === "farbe") { const g = farbGruppe(["", "", null, null, v]); return FARBBESCHREIBUNG[v] || (FARB_ERKL[g] || {}).kurz || ""; } if (k === "muster") return (FARB_ERKL[TP_MUSTER_ERKL[v]] || {}).kurz || "";
  if (M && M.ch) return CHAR_INFO[M.ch] || ""; if (k === "disz" && DISZ[v]) return `${DISZ[v].n} gehört zu: ${DISZ[v].g}. Wichtig ist hier: ${String(DISZ[v].chTxt).replace(/ (\+\+|\+|−−|−)(?=,|$)/g, (m, z) => z[0] === "+" ? " hilft" : " stört")}.`;
  return (M && M.info) || "";
}
/* Eine Auswahl setzen. Antwort: { T } oder { T, satz } (Satz, wenn etwas nicht zusammenpasst) */
function tpSetze(T0, k, v) {
  const T = tpNorm(T0), M = tpM(k); if (!M) return { T }; let satz = "";
  if (k === "maehne" && v === "hell") {   /* helle Mähne = Fuchs mit Flachsmähne, also eine Farbe */
    const f = tpWerte(T).farbe, g = (TP_FARBEN[f] || [])[0]; if (f && g !== "fuchs") { const s = ["palomino", "isabell"].includes(f) || /^(windfarben|silver)/.test(f); return { T, satz: s ? `${tpFarbName(f)} hat schon eine helle Mähne.` : `Das passt nicht zusammen: Die helle Flachsmähne gibt es nur beim Fuchs, nicht bei der Farbe ${tpFarbName(f)}.` }; }
    k = "farbe"; v = f === "dfuchs" || f === "dunkelfuchs" ? "dunkelfuchs" : "hellfuchs"; }
  const E = tpWerte(T), rot = f => !f || ["fuchs", "palomino", "rotfalbe", "gelbfalbe", "goldchampagne", "mushroom", "apricot"].includes((TP_FARBEN[f] || [])[1] === "fuchshell" || (TP_FARBEN[f] || [])[1] === "fuchs" ? "fuchs" : f);
  if (k === "muster" && tpMuster(v)[0] === "bendor") { if (!rot(E.farbe)) return { T, satz: `Das passt nicht zusammen: Bend-Or-Flecken gibt es nur auf rötlichem Fell, nicht bei der Farbe ${tpFarbName(E.farbe)}.` }; if (!E.farbe) { T.w.farbe = { v: "fuchs", m: 0 }; satz = "Bend-Or-Flecken gibt es nur auf rötlichem Fell. Darum ist dein Pferd jetzt ein Fuchs."; } }
  if (k === "farbe" && tpMuster(E.muster)[0] === "bendor" && !rot(v)) return { T, satz: "Das passt nicht zusammen: Bend-Or-Flecken gibt es nur auf rötlichem Fell. Wähle erst ein anderes Muster." };
  const typ = T.art === "rasse" ? tpTypisch(T.rasse) : {}, gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (M.mehr) { const L = Array.isArray(E[k]) ? E[k].slice() : [], i = L.indexOf(v); if (i >= 0) L.splice(i, 1); else L.push(v);
    if (k === "gang" && i < 0) { const X = { runwalk: ["fox", "toelt", "pass"], fox: ["runwalk", "toelt", "pass"], toelt: ["runwalk", "fox"], pass: ["runwalk", "fox"] }[v] || [], w = L.find(x => X.includes(x)); if (w) return { T, satz: `Das passt nicht zusammen: ${tpWort(k, [v])} und ${tpWort(k, [w])} hat kein Pferd zugleich.` }; }
    v = L; if (!L.length && T.art !== "rasse") { delete T.w[k]; return { T, satz }; } }
  else if (T.art !== "rasse" && T.w[k] && gleich(tpNorm({ w: { [k]: { v } } }).w[k], { v: T.w[k].v, m: 0 }) && M.art !== "regler") { delete T.w[k]; return { T, satz }; }   /* gewählte Karte noch einmal antippen = wieder egal */
  if (k === "form") { T.form = v; if (v === "neutral") delete T.w.form; else T.w.form = { v, m: (T.w.form || {}).m || 0 }; return { T, satz }; }
  T.egal = T.egal.filter(x => x !== k); const sort = x => Array.isArray(x) ? x.slice().sort() : x;
  if (T.art === "rasse" && gleich(sort(typ[k]), sort(v)) || T.art === "rasse" && k === "muster" && gleich(tpMuster(typ[k]), tpMuster(v))) delete T.w[k]; else T.w[k] = { v, m: T.art === "rasse" ? 1 : (T.w[k] || {}).m || 0 };
  if (k === "muster" && ["grau", "apfel", "fliegen"].includes(tpMuster(v)[0]) && T.w.farbe && T.art !== "rasse") satz = "Ein Schimmel wird in seiner Farbe geboren und mit den Jahren weiß. Tippe auf „Als Fohlen“.";
  return { T: tpNorm(T), satz };
}
/* Reiter eines Bereichs */
const tpReiter = (T, b) => b === "form" ? (T.art === "rasse" ? ["Größe und Körper", "Freie Form", "Eine Rasse verändern"] : ["Freie Form", "Eine Rasse verändern"]) : [...new Set(EDITOR_MERKMALE.filter(M => M.b === b && (T.art !== "rasse" || M.k !== "form")).map(M => M.r))];
/* Auswahl eines Reiters: Gruppen aus Karten, Reglern oder Worten */
function tpAuswahl(T0, b, r, filter) {
  const T = tpNorm(T0), E = tpWerte(T); if (b === "form" && r === "Eine Rasse verändern") return []; if (r === "Größe und Körper") r = "Freie Form";
  return EDITOR_MERKMALE.filter(M => M.b === b && M.r === r && (T.art !== "rasse" || M.k !== "form")).map(M => {
    const G = { k: M.k, n: M.n, art: M.art, gez: M.gez, mehr: !!M.mehr, wunsch: !!T.w[M.k], m: T.w[M.k] ? T.w[M.k].m : 0, info: M.art === "karten" && !M.bau ? "" : M.info || "", ansicht: M.ansicht || "", aenderung: T.art === "rasse" && !!T.w[M.k], egal: T.egal.includes(M.k) };
    if (M.art === "regler") { const v = E[M.k] != null ? E[M.k] : M.k === "groesse" ? (TP_FORM[T.form] || TP_FORM.neutral).cm : 0; return { ...G, von: M.von, bis: M.bis, links: M.links, rechts: M.rechts, v, wort: M.k === "groesse" ? v + " cm" : tpWort(M.k, v) }; }
    let O = tpOpt(M.k); if (M.k === "farbe" && filter && filter !== "alle") O = O.filter(([f]) => TP_FARBEN[f][0] === filter);
    const st = tpMuster(E.muster)[1];
    G.karten = O.map(([v, n, u]) => { const mu = M.k === "muster", an = M.mehr ? (E[M.k] || []).includes(v) : mu ? E.muster != null && tpMuster(E.muster)[0] === v : M.k === "form" ? T.form === v : E[M.k] === v && !G.egal, W = mu && v !== "keins" ? v + ":" + (an ? st : 1) : v, K = { v: W, id: v, n: tpGross(n), u: M.mehr || M.ch ? "" : u || "", an, info: tpInfo(M.k, v) };
      if (M.k === "maehne" && v === "hell") K.an = ["hellfuchs", "dunkelfuchs"].includes(E.farbe) && !G.egal;
      if (M.ch) K.ico = TP_CH_ICO[M.ch][v === "tief" ? 0 : 1]; else if (M.mehr) K.ico = u; else if (M.gez) { const X = tpSpiegel(T); if (M.k === "form") X.form = v; else if (!(M.k === "maehne" && v === "hell")) X.w[M.k] = { v: W, m: 0 }; else X.w.farbe = { v: "hellfuchs", m: 0 }; if (M.k === "form") delete X.w.form; if (M.k === "beinAbz" || M.k === "kopfAbz") { if (!X.w.farbe && X.art !== "rasse" && !X.w.muster) X.w.farbe = { v: "brauner", m: 0 }; } K.bild = tpKartenBild(X, M.ansicht); } return K; });
    if (M.k === "muster") { const W = MUSTER_WAHL.find(x => x.k === tpMuster(E.muster)[0]); if (W && W.stufe) G.stufen = ["wenig", "typisch", "viel"].map((n, i) => ({ n, v: W.k + ":" + i, an: i === st })); }
    return G; });
}
/* Rassen zum Verändern: mit typischer Farbe */
function tpRassen(such, kont) {
  const s = String(such || "").trim().toLowerCase(), L = [...rassenABC(), ...ezrListe().filter(V => V.anerkannt).map(V => rasseById(V.id))].filter(r => (!s || (r.name + " " + r.herkunft).toLowerCase().includes(s)) && (!kont || kont === "Alle" || kontinentVon(r.id) === kont));
  return L.map(r => ({ id: r.id, n: r.name }));
}
const tpRasseBildC = {}, tpRasseBild = id => tpRasseBildC[id] || (tpRasseBildC[id] = tpKartenBild(tpNorm({ art: "rasse", rasse: id })));
/* Steckbrief: nur echte Wünsche. Beim Verändern einer Rasse: Liste der Änderungen alt → neu */
function tpSteckbrief(T0) {
  const T = tpNorm(T0), typ = T.art === "rasse" ? tpTypisch(T.rasse) : {}, reihe = EDITOR_MERKMALE.map(M => M.k);
  const wort = (k, v) => v == null || Array.isArray(v) && !v.length ? (k === "gang" ? "keine besondere Gangart" : "nichts Besonderes") : tpWort(k, v), nm = k => ({ kopfAbz: "Abzeichen am Kopf", beinAbz: "Weiß an den Beinen" }[k] || tpM(k).n);
  const L = Object.entries(T.w).sort((a, b) => reihe.indexOf(a[0]) - reihe.indexOf(b[0])).map(([k, x]) => ({ k, b: tpM(k).b, n: nm(k), t: wort(k, x.v), m: x.m, alt: T.art === "rasse" ? wort(k, typ[k]) : "" }));
  return { L, egal: T.egal.map(k => ({ k, n: nm(k), b: tpM(k).b })), sterne: L.filter(x => x.m).length, rasse: T.art === "rasse" ? { id: T.rasse, n: rasseById(T.rasse).name, wem: tpWem(rasseById(T.rasse).name) } : null };
}
/* Zufall: ein paar Wünsche, die zusammenpassen */
function tpZufall() {
  const w = a => a[Math.floor(Math.random() * a.length)], T = { art: "frei", form: w(Object.keys(TP_FORM)), w: {} }, S = (k, v) => { T.w[k] = { v, m: 0 }; };
  if (T.form !== "neutral") S("form", T.form); S("groesse", tpKl(TP_FORM[T.form].cm + Math.round((Math.random() - .5) * 20), TP.cm[0], TP.cm[1])); S("farbe", w(Object.keys(TP_FARBEN)));
  if (Math.random() < .5) S("muster", w(["tobiano", "tiger", "schabrackentiger", "sabino", "roan", "splash", "overo"]) + ":" + w([0, 1, 1, 2])); else if (Math.random() < .6) { S("kopfAbz", w(["stern", "blesse", "schmaleBlesse", "schnippe"])); S("beinAbz", w(["fessel", "fuss", "halberFuss"])); }
  S("maehne", w(["kurz", "mittel", "lang"])); if (Math.random() < .5) S("kopf", w(["gerade", "hecht", "ramsnase", "keil"])); if (Math.random() < .5) S("halsL", w(["tief", "hoch"]));
  CHARAKTER.slice().sort(() => Math.random() - .5).slice(0, 2).forEach(c => S("ch_" + c.key, w(["tief", "hoch"]))); S("disz", [w(tpDiszListe().map(x => x[0]))]); if (Math.random() < .25) S("gang", ["toelt"]);
  return tpNorm(T);
}

/* ---------- Schnittstelle für das Fenster ---------- */
const tpListe = () => (spiel && Array.isArray(spiel.traumpferde) ? spiel.traumpferde : []);
const tpFrei = () => freiStufe("zucht");
function tpApp(was, a, b, c, d) {
  if (was === "start") return { frei: !!tpFrei(), max: TP.max, sterne: TP.sterne, bereiche: EDITOR_BEREICHE, familien: TP_FAMILIE, kontinente: ["Alle", ...new Set([...RASSEN.map(r => kontinentVon(r.id))].sort())], ideen: TP_IDEEN.map((x, i) => ({ i, n: x.n, ico: x.ico })), liste: tpListe().map(T => { const N = tpNorm(T), S = tpSteckbrief(N); return { T: N, bild: tpKartenBild(N), n: N.name, text: (S.rasse ? S.rasse.n + ", verändert: " : "") + S.L.slice(0, 4).map(x => x.t).join(", ") }; }) };
  if (was === "neu") return tpNorm(a && a.rasse ? { art: "rasse", rasse: a.rasse } : a && a.idee != null ? (I => ({ form: I.form, w: Object.fromEntries(Object.entries(I.w).map(([k, v]) => [k, { v, m: 0 }])) }))(TP_IDEEN[a.idee] || TP_IDEEN[0]) : {});
  if (was === "zufall") return tpZufall();
  if (was === "bild") { const T = tpNorm(a); return { svg: tpBild(b === "original" && T.rasse ? { ...T, w: {}, egal: [] } : T, b === "fohlen"), S: tpSteckbrief(T), klein: c && T.rasse ? tpRasseBild(T.rasse) : "" }; }
  if (was === "auswahl") { const T = tpNorm(a), R = tpReiter(T, b), r = R.includes(c) ? c : R[0], gr = n => n === "Größe und Körper" ? "Freie Form" : T.art === "rasse" && n === "Freie Form" ? "" : n; return { reiter: R.map(n => ({ n, ok: EDITOR_MERKMALE.some(M => M.b === b && M.r === gr(n) && T.w[M.k]) })), r, G: tpAuswahl(T, b, r, d) }; }
  if (was === "rassen") return tpRassen(a, b);
  if (was === "warm") { const r = RASSEN[a]; if (r) tpDaten(r.id); return !!r; }   /* Stichproben nach und nach rechnen, damit der Vergleich am Ende nicht hakt */
  if (was === "rasseVon") { const b = tpFrei() ? sbBoxVon(a) : null, p = b && b.pferd; return p && rasseById(p.rasse) && (anteileVon(p)[p.rasse] || 0) >= 99 ? p.rasse : ""; }
  if (was === "rassebild") return tpRasseBild(a);
  if (was === "rasse") { const r = rasseById(a); return r ? { n: r.name, herkunft: r.herkunft, h: r.h, text: r.text, bild: tpRasseBild(a) } : null; }
  if (was === "setze") return tpSetze(a, b, c);
  if (was === "vergleich") { const H = tpHinweis(a); return { ...H, L: H.L.map(x => ({ ...x, bild: tpRasseBild(x.id) })) }; }
  return null;
}
function tpAkt(was, a) {
  if (was === "speichern") {
    const T = tpNorm(a), L = spiel.traumpferde = tpListe(), i = L.findIndex(x => x.id && x.id === T.id); if (!tpFrei()) return { fehler: "Traumpferde kannst du planen, sobald die Zucht freigeschaltet ist." };
    if (!T.name) return { fehler: "Dein Traumpferd braucht noch einen Namen." }; if (!Object.keys(T.w).length && !T.egal.length) return { fehler: T.art === "rasse" ? `Noch ist alles wie beim ${tpWem(rasseById(T.rasse).name)}. Ändere etwas.` : "Such dir erst etwas aus." };
    if (i < 0 && L.length >= TP.max) return { fehler: `Du hast schon ${TP.max} Traumpferde. Lösche erst eins.` };
    T.tag = spiel.tag; if (i < 0) { T.id = "tp" + (spiel.traumNr = (spiel.traumNr || 0) + 1); L.push(T); } else L[i] = T; prot("Traumpferd gespeichert", { n: T.name }); speichern(); return { T, text: `${T.name} ist gespeichert.` }; }
  if (was === "loeschen") { const L = tpListe(), T = L.find(x => x.id === a); if (!T) return { fehler: "Dieses Traumpferd gibt es nicht mehr." }; spiel.traumpferde = L.filter(x => x !== T); prot("Traumpferd gelöscht", { n: T.name }); speichern(); return { text: `${T.name} ist gelöscht.` }; }
  return { fehler: "Das ging gerade nicht." };
}

/* ---------- Vor dem ersten Decken zweier Rassen: Gibt es diese Kreuzung schon als Rasse? ---------- */
function tpKreuzung(stute, hengst) {
  try { const a = anteileVon(stute), b = anteileVon(hengst), rein = (x, p) => (x[p.rasse] || 0) >= 99; if (!tpFrei() || stute.rasse === hengst.rasse || !rein(a, stute) || !rein(b, hengst)) return null;
    const X = welshKreuz(stute, hengst, 137) || fohlenRasse(mischAnteile(a, b), null).rasse; if (!X || X === stute.rasse || X === hengst.rasse || !rasseById(X)) return null;
    const key = [stute.rasse, hengst.rasse].sort().join("+"); return { key, id: X, n: rasseById(X).name, a: rasseById(stute.rasse).name, b: rasseById(hengst.rasse).name, neu: !(spiel.tpGesagt || {})[key] }; } catch (e) { return null; }
}
function tpKreuzGesagt(stute, hengst) { const K = tpKreuzung(stute, hengst); if (K && K.neu) (spiel.tpGesagt = spiel.tpGesagt || {})[K.key] = spiel.tag; }
/* App: derselbe Hinweis als Kasten im Deck-Fenster */
function tpKreuzText(stute, hengst) { const K = tpKreuzung(stute, hengst); return K && K.neu ? `<div class="hinweis tp-schon" style="background:#fff6da;border:2px solid #e6c667;border-radius:12px;padding:10px 12px;margin:8px 0;color:#4a2f1d;font-size:14.5px;line-height:1.4">💡 <b>Diese Rasse gibt es schon.</b> ${esc(K.a)} × ${esc(K.b)} ergibt: <b>${esc(K.n)}</b>. Für eine eigene Rasse muss mindestens eine wichtige Sache anders sein.</div>` : ""; }
/* true = Hinweis steht da, weiter geht es über weiter() */
function tpKreuzHinweis(stute, hengst, weiter) {
  const K = tpKreuzung(stute, hengst); if (!K || !K.neu) return false;
  dialog(`<div class="wn-hinweis tp-schon" style="margin:0;background:#fff6da;border:2px solid #e6c667"><h3 style="margin-top:0">💡 Diese Rasse gibt es schon</h3><div style="height:130px;margin:0 0 8px" data-ohne-rahmen>${tpKartenBild(tpNorm({ art: "rasse", rasse: K.id }), "", true).replace("<svg ", '<svg style="width:100%;height:100%" ')}</div><p>${esc(K.a)} × ${esc(K.b)} ergibt: <b>${esc(K.n)}</b>.</p><p>Für eine eigene Rasse muss mindestens eine wichtige Sache anders sein.</p></div>`,
    [["Weiter zum Decken", () => { tpKreuzGesagt(stute, hengst); weiter(); }], ["Abbrechen", null, "zweit"]]);
  return true;
}
