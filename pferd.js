// =====================================================================
//  Pferde-Generator: Rassen, Fellfarben und SVG-Zeichnung
//  Einheiten: Widerristhöhe = 100, Boden bei y = 0, Pferd schaut nach links
// =====================================================================

// ---------- Fellfarben ----------
const FARBEN_BASIS = {
  schimmel:      { name: "Schimmel (weiß)",        body: "#f3f1ed", mane: "#e2ddd3", muzzle: "#6f6a6a", hoof: "#8a8580", grau: 1 },
  grauschimmel:  { name: "Rappschimmel",           body: "#6f6c6a", mane: "#2a2726", points: "#2f2c2b", head: "#4e4b49", muzzle: "#2f2b2b", pattern: "roan", hoof: "#2c2a29" },
  braunschimmel: { name: "Braunschimmel",          body: "#a2887a", mane: "#3a302c", points: "#4a3d36", head: "#b4a196", muzzle: "#3a302c", pattern: "roan", hoof: "#3a3230" },
  fuchsschimmel: { name: "Fuchsschimmel",          body: "#c9a48e", mane: "#b98a6c", head: "#d6bcab", muzzle: "#6f5a50", pattern: "roan", hoof: "#6a5246" },
  fliegenschimmel: { name: "Fliegenschimmel",      body: "#eeebe5", mane: "#d6d0c6", muzzle: "#6f6a6a", hoof: "#8a8580", grau: 1, pattern: "fleck", fleck: "#8b5a3e" },
  apfelschimmel: { name: "Apfelschimmel",          body: "#b9b9b6", mane: "#626262", points: "#666666", head: "#aaaaa7", muzzle: "#4a4646", grau: .6, pattern: "dapple", dapple: "#e6e6e3", hoof: "#474442" },
  rappe:         { name: "Rappe (schwarz)",        body: "#211e1f", mane: "#121011", hoof: "#2c2a29" },
  brauner:       { name: "Brauner",                body: "#7c3f1d", mane: "#161212", points: "#1b1616", hoof: "#2c2a29" },
  dunkelbrauner: { name: "Dunkelbrauner",          body: "#58301b", russ: "#2a1810", mane: "#120f0f", points: "#161212", hoof: "#2c2a29" },   // v485 (Dome): Ruß oben (Kopf, Hals, Rücken, Kruppe), Bauch/Flanke heller
  fuchs:         { name: "Fuchs",                  body: "#b65a29", mane: "#a64c22", hoof: "#4a3a30" },
  dfuchs:        { name: "Dunkelfuchs",            body: "#86401f", russ: "#4a2010", mane: "#5f2913", hoof: "#3c3029" },
  hellfuchs:     { name: "Fuchs mit Flachsmähne",  body: "#c98843", mane: "#f3e6c2", hoof: "#4a3a30" },
  sandfuchs:     { name: "Hellfuchs", body: "#d29a5c", mane: "#c68a52", hoof: "#4a3a30" },   // Dome 30.10.: heller, sandfarbener Fuchs, Mähne gleichfarbig (Farbton-Anlage wie beim Hellbraunen)
  dunkelfuchs:   { name: "Dunkelfuchs mit Flachsmähne", body: "#96502a", russ: "#52281a", mane: "#eadbb0", hoof: "#3c3029" },
  palomino:      { name: "Palomino",               body: "#dcb164", mane: "#f6eed6", hoof: "#6b5a48" },
  isabell:       { name: "Isabell",     body: "#efe4cc", mane: "#f7f1e3", muzzle: "#d8a699", hoof: "#b9a88f" },
  buckskin:      { name: "Buckskin",               body: "#c9a064", mane: "#171313", points: "#1d1818", hoof: "#2c2a29" },
  russbuckskin:  { name: "Sooty Buckskin", body: "#c2a172", russ: "#5f4d3d", mane: "#141111", points: "#1a1515", hoof: "#2c2a29" },   // v484 (Dome): Buckskin mit Rußanflug (Sty) – dunkler Kopf/Hals, heller Körper
  braunfalbe:    { name: "Braunfalbe",             body: "#c9a878", mane: "#1d1818", points: "#2a2220", stripe: "#2a2220", hoof: "#2c2a29" },
  rotfalbe:      { name: "Rotfalbe",               body: "#d8a882", mane: "#9a5a38", stripe: "#9e5c38", hoof: "#5a4538" },
  mausfalbe:     { name: "Mausfalbe",     body: "#8f887c", mane: "#1a1818", points: "#1f1d1c", stripe: "#1f1d1c", head: "#6d675f", hoof: "#2c2a29" },
  weissfalbe:    { name: "Weißfalbe",   body: "#efe3c6", mane: "#d9cfba", points: "#6e5f50", stripe: "#4a3d33", hoof: "#5a4c40" },   /* 2.12.2026 korrigiert: Braunfalbe + Falbe + Cream (englisch Dunskin; beim Fjordpferd Weißfalbe/ulsblakk) */
  gelbfalbe:     { name: "Gelbfalbe",    body: "#e3ca90", mane: "#f1e6c8", stripe: "#c4956a", hoof: "#8a7a66" },   /* 2.12.2026 korrigiert: Rotfalbe + Falbe + Cream (englisch Dunalino; beim Fjordpferd Gelbfalbe/gulblakk) */
  smokygrulla:   { name: "Smoky Grulla",           body: "#b3a894", mane: "#2a2522", points: "#2f2a26", stripe: "#2f2a26", head: "#958b7c", hoof: "#2c2a29" },   // Dome 30.10.: Rappe + Falbe + Cream
  goldchampagne:   { name: "Gold Champagne",         body: "#d8b06c", mane: "#efe2c2", muzzle: "#c9a3a8", hoof: "#9a8672" },   // Dome 30.10.: Champagne-Gen (Ch) – Rot wird Gold, Schwarz wird Taupe
  amberchampagne:  { name: "Amber Champagne",        body: "#c8a469", mane: "#6f5a4a", points: "#76604f", muzzle: "#c9a3a8", hoof: "#7a6656" },
  sablechampagne:  { name: "Sable Champagne",        body: "#8c7058", mane: "#5c4838", points: "#5f4a3a", muzzle: "#c9a3a8", hoof: "#6a5646" },
  classicchampagne:{ name: "Classic Champagne",      body: "#8e8174", mane: "#5f5248", points: "#64574c", muzzle: "#c9a3a8", hoof: "#6a5e54" },
  ivorychampagne:  { name: "Ivory Champagne",        body: "#ecdfc4", mane: "#f3ebd8", muzzle: "#d8b0b0", hoof: "#b9a88f" },
  mushroom:      { name: "Mushroom",       body: "#a08467", mane: "#eadfc4", hoof: "#5a4a3c" },
  mushbrauner:   { name: "Mushroom-Brauner", body: "#94735a", mane: "#1d1818", points: "#2a2220", hoof: "#2c2a29" },
  apricot:       { name: "Apricot",        body: "#e6c7a0", mane: "#efd8b5", muzzle: "#d8a699", hoof: "#b9a88f" },
  silverbay:     { name: "Silver Bay",      body: "#9a5530", mane: "#e2d9c8", points: "#7d6049", hoof: "#3a302a" },   /* Dome 15.12.2026: Silver (Z) auf Brauner – roter Körper bleibt, Mähne/Schweif flachsig-silbern, Beine silbrig-schokoladenbraun (UC Davis VGL, Wikipedia, equi-scope.ch, colorgenetics.info) */
  silverbuckskin: { name: "Silver Buckskin", body: "#c9a064", mane: "#e2d9c8", points: "#8a6a4c", hoof: "#3a302a" },   /* Silver (Z) + Cream auf Braun: Buckskin-Körper, Mähne/Schweif/Beine vom Silber aufgehellt – Wikipedia (Silver dapple gene), Aussehen laut Forenberichten, siehe notizen/recherche/RECHERCHE-SILBER-KOMBINATIONEN.md */
  silverbraunfalbe: { name: "Silver Braunfalbe", body: "#d4b98e", mane: "#e2d9c8", points: "#8a7058", stripe: "#8a7058", hoof: "#3a302a" },   /* Silver + Falbe auf Braun: Körper und Points heller (schwach belegt: Morgan/Islandpferd) */
  silvermausfalbe: { name: "Silver Mausfalbe", body: "#a39c90", mane: "#e2d9c8", points: "#6f665c", stripe: "#6f665c", head: "#85796c", hoof: "#3a302a" },   /* Silver + Falbe auf Rappe (Grulla): Körper und Points heller (schwach belegt) */
  perlino:       { name: "Perlino",     body: "#ecdcbb", mane: "#d8bf98", points: "#c9a27a", muzzle: "#d8a699", hoof: "#b39c80" },   /* Dome 15.12.2026: Doppel-Cream auf Braun – Mähne, Schweif und Points leicht dunkler/rötlich (Wikipedia Cream gene, Docsity-Capas, horseracingsense) */
  windfarben:    { name: "Windfarben",    body: "#5c4034", mane: "#ded6c7", points: "#4d362c", hoof: "#3a302a" },
  rappschecke:   { name: "Rappschecke",            body: "#211e1f", mane: "#121011", hoof: "#2c2a29", pattern: "tobiano" },
  braunschecke:  { name: "Braunschecke",           body: "#7c3f1d", mane: "#161212", points: "#1b1616", hoof: "#2c2a29", pattern: "tobiano" },
  fuchsschecke:  { name: "Fuchsschecke",           body: "#b65a29", mane: "#a64c22", hoof: "#4a3a30", pattern: "tobiano" },
  blueroan:      { name: "Blue Roan", roanBase: "#2b292a",              body: "#757c82", mane: "#1a1818", points: "#222021", head: "#2c2a2a", pattern: "roan", hoof: "#2c2a29" },
  bayroan:       { name: "Bay Roan", roanBase: "#7c3f1d",               body: "#946a52", mane: "#161212", points: "#1b1616", head: "#3a2218", pattern: "roan", hoof: "#2c2a29" },
  rotschimmel:   { name: "Red Roan", roanBase: "#b65a29",     body: "#c3947c", mane: "#8a4424", points: "#8f4a28", head: "#9a4e2a", pattern: "roan", hoof: "#4a3a30" },
  hellbrauner:   { name: "Hellbrauner",            body: "#a8643a", mane: "#1d1716", points: "#2a201c", hoof: "#2c2a29" },
  schwarzbrauner:{ name: "Schwarzbrauner",         body: "#2a1d18", mane: "#100d0d", points: "#141010", muzzle: "#8a5a3a", hoof: "#2c2a29" },
  lethalwhite:   { name: "Lethal White",    body: "#f7f3ee", mane: "#f3eee6", muzzle: "#e3b5ae", hoof: "#cdbfa8" },
};
// Scheckungen, die auf jeder Grundfarbe vorkommen: Kürzel + "_" + Grundfarbe (z. B. "ov_brauner")
//  to Tobiano (v505) · ov Overo · tv Tovero · tg Tigerschecke · fs Wenigpunkt-Tiger · sb Schabrackentiger · sk Schabracke ohne Punkte (Snowcap) · sa Sabino (v316) · sw Splashed White (v426)
const MUSTER = {
  to: ["Schecke", "tobiano"], ov: ["Overo", "overo"], tv: ["Tovero", "tovero"], tg: ["Tigerschecke", "leopard"], fs: ["Wenigpunkt-Tiger", "fewspot"], sb: ["Schabrackentiger", "blanket"], sk: ["Schabracke ohne Punkte", "snowcap"], sa: ["Sabino", "sabino"], rn: ["Roan", "roan"], sw: ["Splashed White", "splash"],
};
function musterFarbe(id, t) {
  const m = /^(to|ov|tv|tg|fs|sb|sk|sa|sw|rn)_(.+)$/.exec(id); if (!m || !t[m[2]]) return null;   // v505: to_ = Tobiano auf jeder Grundfarbe (Rapp-/Braun-/Fuchsschecke bleiben eigene Farben)
  const B = t[m[2]], [name, pattern] = MUSTER[m[1]], e = { ...B, pattern, name: `${name} (${B.name.replace(/ \(.*\)$/, "")})` };
  if (m[1] === "rn") { const kurz = B.name.replace(/ \(.*\)$/, "").replace(/^Dunkelfuchs mit Flachsmähne$/, "Dunkelfuchs (Flachsmähne)"); return { ...B, pattern: "roan", roanBase: B.body, name: `${kurz} Roan${m[2] === "hellfuchs" ? " (Strawberry Roan)" : /^(dfuchs|dunkelfuchs)$/.test(m[2]) ? " (Lilac Roan)" : ""}`, body: mix(B.body, "#f2efe9", .4), head: B.head || B.body, points: B.points || mix(B.body, "#000000", .3) }; }   // Dome 30.10.: Roan als Muster über jeder Grundfarbe – Kopf und Beine behalten die Grundfarbe
  if (pattern === "leopard" || pattern === "fewspot") delete e.stripe;   // v510 (Dome): Aalstrich bleibt bei Scheckungen (wird unter dem Weiß gezeichnet), nur bei fast weißen Tigern nicht
  if (pattern === "tovero" || pattern === "fewspot") { e.head = mix(B.head || B.body, "#f7f5f1", pattern === "fewspot" ? .75 : .2); e.hoof = "#b8a88f"; }
  if (pattern === "leopard") { e.head = mix(B.head || B.body, "#f7f5f1", .45); e.hoof = "#b8a88f"; }
  if (pattern === "tovero" || pattern === "fewspot" || pattern === "leopard") e.muzzle = "#c9a49a";
  if (pattern === "sabino" || pattern === "splash") e.hoof = "#b8a88f";   // weiße Beine → helle Hufe; v506 (Dome): kein pauschal rosa Maul mehr – rosa Haut nur unter dem Kopfabzeichen (Domes Schnippe/Laterne)
  return e;
}
// Roan in 3 Stufen (v439): wenig = Grundfarbe scheint stärker durch, viel = sehr hell; andere Muster unverändert (deren Stufe steckt in der Zeichnung)
var LACK_NEU = true;   // Dome 30.10.: Lackschimmel (Varnish Roan) fast weiß mit Farbflecken über den Knochen; false = alte Darstellung (Vergleich)
/* Pangaré 22.12.2026 (Dome abgenommen, nach Fotos): Zielton je Grundfarbe – [schwach, mittel, stark] */
const PANGARE_TON = { fuchs: ["#d9a878", "#eacda0", "#f4e6cb"], brauner: ["#b98350", "#d3a874", "#e6c897"], dunkel: ["#8f5a33", "#bb8350", "#dcb27a"], schwarzbraun: ["#5c331f", "#7d4727", "#9d6033"], falbe: ["#e0ccaa", "#ede0c8", "#f6eedf"] };
const PANGARE_MAUL = { fuchs: ["#e6c9a4", "#f0e2cc", "#f7f1e6"], brauner: ["#c79f78", "#e0c8a8", "#efe2cc"], dunkel: ["#a87a55", "#d3b28c", "#ead8bc"], schwarzbraun: ["#6f3f24", "#92552c", "#b0703c"], falbe: ["#e6dac6", "#f3ece0", "#faf6ee"] };
function pangareArt(C) { const h = [1, 3, 5].map(i => parseInt(C.body.slice(i, i + 2), 16)), su = h[0] + h[1] + h[2]; return C.stripe || su > 420 ? "falbe" : !C.points ? "fuchs" : su < 130 ? "schwarzbraun" : C.russ || su < 190 ? "dunkel" : "brauner"; }
var PANGARE_NEU = true;   // Dome 30.10.: Pangaré auch am Körper (false = nur Mehlmaul, Vergleich)
var ROAN_NEU = true;   // Dome 30.10.: Roan als weiße Wolken mit weichem Rand (Light/Medium/Heavy) statt gleichmäßigem Schleier; false = alte Darstellung (Vergleich)
function musterStufeFarbe(C, st) {
  if (ROAN_NEU && C.pattern === "roan" && C.roanBase && C.roanDeck == null) return { ...C, body: C.roanBase, roanW: st == null ? 1 : st };   // Grundfarbe bleibt, das Weiß kommt als Wolke darüber
  if (st == null || st === 1 || C.pattern !== "roan" || C.roanDeck != null) return C;   // roanDeck = Schimmel im Ausgrauen, nicht betroffen
  return { ...C, body: st === 0 ? mix(C.body, C.points || C.mane || C.body, .45) : mix(C.body, "#f2efe9", .35) };   // Stufe 3 („fast weiß“) gibt es beim Roan nicht – wie „viel“
}
const FARBEN = new Proxy(FARBEN_BASIS, { get(t, k) { if (typeof k === "string" && !(k in t)) { const e = musterFarbe(k, t); if (e) t[k] = e; } return t[k]; } });


// ---------- Rassen ----------
// Körperwerte relativ zur Widerristhöhe:
// len Rumpflänge · depth Rumpftiefe · legT Beindicke · neck Halslänge · nAng Halswinkel
// crest Mähnenkamm · head Kopflänge · hAng Kopfwinkel · profile (-1 Hechtkopf … +1 Ramskopf)
// hw Kopfbreite · jw Ganasche · muz Maulgröße · ear Ohrlänge · curl Marwari-Ohren
// mane Mähnenart · maneLen · vol · fore Schopf · tail Schweiflänge · tvol · tset Schweifansatz
// feather Kötenbehang · croup Kruppenneigung · hq Hinterhand · eye Augengröße
const RASSEN = [
  { id: "araber", name: "Arabisches Vollblut", herkunft: "Arabische Halbinsel", h: [148, 158],   // R5 29.11.2026: VZAP-Zuchtziel Arabisches Vollblut 148–158 cm
   
    text: "Edles Wüstenpferd mit Hechtkopf, großen Augen, flacher Kruppe und hoch getragenem Schweif.",
    farben: ["schimmel", "fliegenschimmel", "fuchs", "dfuchs", "brauner", "rappe"],
    k: { len: .96, depth: .42, legT: .072, neck: .56, nAng: 54, crest: .03, head: .35, hAng: 52, profile: -1, hw: .92, jw: 1.2, muz: .8, ear: .09, mane: "lang", maneLen: .13, vol: .6, fore: .5, tail: .62, tvol: .7, tset: 1, feather: 0, croup: 0, hq: 1, eye: 1.3 } },
  { id: "friese", name: "Friese", herkunft: "Niederlande", h: [155, 170],
    text: "Barockes Rappenpferd mit hoch aufgesetztem Hals, üppiger Mähne und langem Kötenbehang.",
    farben: ["rappe"],
    k: { nk: 1, len: 1.0, depth: .47, legT: .095, neck: .6, nAng: 64, crest: .08, head: .44, hAng: 62, profile: -.1, hw: 1, jw: 1, muz: 1, ear: .11, mane: "lang", maneLen: .38, vol: 1.1, fore: 1, tail: .95, tvol: 1.2, tset: .1, feather: .75, croup: .5, hq: 1, eye: 1 } },
  { id: "marwari", name: "Marwari", herkunft: "Indien (Rajasthan)", h: [142, 157],   /* Batch 2 2.12.2026: ICAR n=226 Ø 150 cm, Profile 142–157 */
    text: "Kriegspferd der Rajputen – berühmt für die nach innen gebogenen Ohren, deren Spitzen sich berühren.",
    farben: ["brauner", "fuchs", "dfuchs", "rappe", "schimmel", "braunfalbe", "palomino", "bayroan", "braunschecke"],
    k: { nk: 0.3, len: 1.0, depth: .41, legT: .075, neck: .56, nAng: 58, crest: .04, head: .42, hAng: 55, profile: .3, hw: .95, jw: 1, muz: .9, ear: .115, curl: true, mane: "lang", maneLen: .12, vol: .6, fore: .4, tail: .7, tvol: .8, tset: .5, feather: 0, croup: .3, hq: 1, eye: 1.1 } },
  { id: "fjord", name: "Fjordpferd (Norweger)", herkunft: "Norwegen", h: [135, 150],
    text: "Kompaktes Falbpferd aus Norwegen. Fünf Farbschläge: Braunfalbe (norweg. brunblakk, rund 90 %), Rotfalbe (rødblakk), Mausfalbe (grå), Weißfalbe (ulsblakk) und Gelbfalbe (gulblakk, sehr selten). Typisch sind die Urzeichnung – Aalstrich vom Schweif über den Rücken bis in die Mähne, oft Zebrastreifen an den Beinen und dunkle Streifen am Widerrist bzw. an der Schulter – und die kurz und aufrecht geschnittene Stehmähne mit dunklem Mittelstreifen. Weiße Abzeichen sind im Zuchtstandard unerwünscht: höchstens ein kleiner Stern bei Stuten und Wallachen, bei Hengsten gar keines",
    farben: ["braunfalbe", "rotfalbe", "mausfalbe", "weissfalbe", "gelbfalbe", "smokygrulla"], farbAnteil: { braunfalbe: .884, rotfalbe: .05, mausfalbe: .04, weissfalbe: .02, gelbfalbe: .005, smokygrulla: .001 },
    k: { nk: 1, len: .98, depth: .52, legT: .1, neck: .45, nAng: 48, crest: .08, head: .44, hAng: 50, profile: 0, hw: 1.1, jw: 1.1, muz: 1, ear: .085, mane: "fjord", maneLen: 0, vol: 1, fore: .5, tail: .75, tvol: 1, tset: .2, feather: .15, croup: .5, hq: 1.05, eye: 1 } },
  { id: "haflinger", name: "Haflinger", herkunft: "Südtirol / Österreich", h: [145, 154],   /* Batch 2 2.12.2026: Zuchtziel Rheinland 144–152 */
    text: "Kräftiges Gebirgspferd, immer fuchsfarben mit heller Flachsmähne.",
    farben: ["hellfuchs", "dunkelfuchs"],
    k: { nk: 0.8, len: 1.0, depth: .5, legT: .095, neck: .48, nAng: 50, crest: .06, head: .42, hAng: 52, profile: 0, hw: 1.05, jw: 1.05, muz: 1, ear: .09, mane: "lang", maneLen: .2, vol: .9, fore: .8, tail: .8, tvol: 1, tset: .3, feather: .1, croup: .6, hq: 1.05, eye: 1 } },
  // Edelbluthaflinger (Etappe R3 110, 29.11.2026): deutsche Zuchtrichtung des Haflingers mit 1,57–25 % Araberblut (Zuchtprogramm Rheinland 02/2025) – Spielkopf wie der Haflinger, etwas feiner
  { id: "scheckaraber", name: "Scheck-Araber", herkunft: "USA / Deutschland", h: [147, 158],   // R5 Teil 2 29.11.2026: Pintabian (PHRI, USA) 147–157 cm, VZAP-Araber 148–160 cm
    text: "Gescheckter Araber: Arabische Vollblüter tragen nie die Tobiano-Scheckung – Schecken entstehen nur, wenn einmal ein Tobiano eingekreuzt und danach über viele Generationen Araber zurückgekreuzt wurde. In Deutschland führt ihn der VZAP als „Arabisch Partbred – Typ Spezial“; anders als beim Araberpinto sind auch andere Rassen eingekreuzt.",
    farben: ["to_brauner", "to_fuchs", "to_rappe", "brauner", "fuchs", "schimmel"],
    k: { len: .96, depth: .43, legT: .074, neck: .56, nAng: 54, crest: .035, head: .355, hAng: 52, profile: -.8, hw: .93, jw: 1.18, muz: .82, ear: .09, mane: "lang", maneLen: .13, vol: .62, fore: .52, tail: .62, tvol: .7, tset: .9, feather: 0, croup: .05, hq: 1, eye: 1.25 } },
  // Österreichischer Partbred-Araber (Partbred-AT 29.11.2026, Dome „wie in real“): ÖAZV-Zuchtprogramm Nov. 2017 – Idealmaß 154–165 cm, alle Farben auch Scheckung, mind. 25 % Araberblut
  { id: "partbred", name: "Österreichischer Partbred-Araber", herkunft: "Österreich", h: [150, 165],
    text: "Österreichisches Reitpferd mit mindestens 25 % Araberblut: Der Österreichische Araberzuchtverband (ÖAZV) kreuzt Arabische Vollblüter, Shagya- und Anglo-Araber mit Englischem Vollblut, Sportpferden (WBFSH), Quarter, Paint und Pinto. Edel, nervenstark und rittig – für Dressur, Springen, Vielseitigkeit, Distanz oder Western. Alle Farben sind erlaubt, auch Schecken. Eine kleine Rasse: 2017 standen 28 Stuten und 5 Hengste im Zuchtbuch.",
    warnung: "In dieser Rasse kommt selten das Frame-Overo-Gen vor. Werden zwei Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O) und stirbt in den ersten Lebenstagen.",
    farben: ["brauner", "fuchs", "dunkelbrauner", "rappe", "schimmel", "palomino", "buckskin", "to_brauner", "to_fuchs", "to_rappe"],
    k: { len: 1, depth: .43, legT: .08, neck: .6, nAng: 52, crest: .035, head: .4, hAng: 53, profile: -.3, hw: .94, jw: 1.08, muz: .9, ear: .095, mane: "kurz", maneLen: .06, vol: .62, fore: .32, tail: .63, tvol: .7, tset: .55, feather: 0, croup: .28, hq: 1, eye: 1.12 } },
  // Deutscher Partbred-Araber (Arabisch Partbred – Typ Spezial, 2.12.2026, Dome „wie in real“): VZAP/ZSAA-Grundsätze Juni 2020 und ZfdP-Zuchtprogramm 15.3.2021 – Stockmaß 140–160 cm, mindestens 25 % Araberblut, alle Farben auch Schecken; Körpermaße selbst gesetzt (zwischen Österreichischem Partbred und Quarter Horse)
  { id: "partbredde", name: "Deutscher Partbred-Araber", herkunft: "Deutschland", h: [140, 160],
    text: "Junge deutsche Mischzucht mit mindestens 25 % Araberblut: VZAP und ZSAA (Zuchtprogramm „Arabisch Partbred – Typ Spezial“) kreuzen Arabische Vollblüter, Shagya- und Anglo-Araber mit Warmblütern, Western-, Barock- und Farbpferderassen. Edel und trocken, vielseitig im Reiten, Fahren, Distanz und Western; alle Farben sind erlaubt, auch Schecken und Cremefarben. Zuchtsektionen: Quarab, Arasier, Arabofriese und Reitpony.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel", "palomino", "buckskin", "to_brauner", "to_fuchs", "to_rappe"],
    warnung: "In dieser Rasse kommt das Overo-Gen (Frame Overo) vor; die Gen-Tabelle des Zuchtprogramms nennt ausdrücklich das Lethal-White-Syndrom (OLWS). Werden zwei Overo-Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O): Ihm fehlen Nervenzellen im Darm, es bekommt schwere Koliken und stirbt in den ersten Lebenstagen. Vor der Zucht mit einem Overo den Partner per Gentest prüfen!",
    k: { len: .99, depth: .45, legT: .082, neck: .58, nAng: 53, crest: .04, head: .4, hAng: 52, profile: -.25, hw: .96, jw: 1.05, muz: .92, ear: .095, mane: "lang", maneLen: .1, vol: .65, fore: .4, tail: .65, tvol: .72, tset: .5, feather: 0, croup: .2, hq: 1, eye: 1.12 } },
  // Deutsches Edelblutpferd (ex Arabisch Partbred – Typ Deutsches Reitpferd, 2.12.2026, Dome „wie in real“): VZAP/ZSAA-Grundsätze Juni 2020 und VZAP-Zuchtprogramm Stand 26.10.2023 – Größe 160–170 cm, Warmblut mit mindestens 3,125 % (Fohlenbuch) bzw. 12,5 % (Stutbuch I, Hengstbuch I) Araberblut, alle Farben auch Schecken, keine Albinos; Körpermaße selbst gesetzt (zwischen Hannoveraner und Österreichischem Partbred)
  { id: "edelblutpferd", name: "Deutsches Edelblutpferd", herkunft: "Deutschland", h: [160, 170],
    text: "Junge deutsche Reitpferderasse (bis 2019 „Arabisch Partbred – Typ Deutsches Reitpferd“): Deutsche und ausländische Warmblüter werden mit Arabischen Vollblütern, Shagya-, Anglo-Arabern oder Englischem Vollblut verpaart. Gezüchtet wird ein edles, trockenes Reitpferd von 160 bis 170 cm mit viel Adel, großen Augen, schräger Schulter und taktreinen Gängen, das Ausdauer, Härte, Mut und Umgänglichkeit des Arabers mitbringt – für alle Reit- und Fahrsportdisziplinen. Alle Farben sind erlaubt, auch Schecken. Eine sehr kleine Rasse: 2023 standen 19 Stuten und 5 Hengste im Zuchtprogramm.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel", "palomino", "buckskin", "to_brauner", "to_fuchs"], farbAnteil: { brauner: .3, dunkelbrauner: .17, fuchs: .2, dfuchs: .07, rappe: .06, schimmel: .12, palomino: .02, buckskin: .01, to_brauner: .03, to_fuchs: .02 },   /* Programm: „alle Farben, auch Schecken, keine Albinos“; Anteile selbst gesetzt (Warmblut-Farben plus Schimmel vom Araber) */
    k: { nk: 0.4, len: 1.02, depth: .45, legT: .088, neck: .6, nAng: 52, crest: .045, head: .42, hAng: 54, profile: -.12, hw: .98, jw: 1.03, muz: .95, ear: .098, mane: "kurz", maneLen: .06, vol: .67, fore: .3, tail: .65, tvol: .75, tset: .4, feather: 0, croup: .32, hq: 1, eye: 1.06 } },
  { id: "edelhaflinger", name: "Edelbluthaflinger", herkunft: "Deutschland", h: [144, 152],
    text: "Die deutsche Zuchtrichtung des Haflingers mit Araberblut: Seit der zweiten Hälfte des 20. Jahrhunderts werden fuchsfarbene Arabische Vollblüter eingekreuzt, der Araberanteil liegt zwischen 1,57 und 25 %. Etwas größer, edler und bewegungsstärker als der klassische Haflinger – ein vielseitiges Reit- und Fahrpferd, immer Fuchs mit hellem Langhaar.",
    farben: ["hellfuchs", "dunkelfuchs"],
    k: { nk: 0.7, len: 1.0, depth: .48, legT: .09, neck: .5, nAng: 52, crest: .055, head: .41, hAng: 53, profile: -.05, hw: 1.02, jw: 1.03, muz: .97, ear: .09, mane: "lang", maneLen: .2, vol: .85, fore: .7, tail: .78, tvol: .95, tset: .35, feather: .06, croup: .55, hq: 1.04, eye: 1.05 } },
  // Araber-Haflinger (Österreich, 2.12.2026, Dome „wie in real“): Verband der Züchter des Araber-Haflinger Pferdes (Wilhelmsburg), Zuchtprogramm 5.2.2025 – Kleinpferd auf Haflingerbasis mit 25–75 % Araberblut, Stockmaß Ideal Stuten 140–150 / Hengste 145–155 cm, Fuchs bevorzugt, keine Scheckung (Schimmel: Dome-Entscheidung nein); Körpermaße selbst gesetzt zwischen Edelbluthaflinger und Araber
  { id: "araberhaflinger", name: "Araber-Haflinger", herkunft: "Österreich", h: [140, 155],
    text: "Österreichisches Kleinpferd auf Haflingerbasis mit 25–75 % Araberblut: Der Verband in Wilhelmsburg (gegründet 1979) kreuzt Haflinger mit Arabischen Vollblütern und Shagya-Arabern. Trockener, edler Kopf, lange Schulter, Fuchs bevorzugt, nie gescheckt – Reit-, Wagen- und Therapiepferd.",
    farben: ["hellfuchs", "dunkelfuchs", "fuchs", "brauner", "rappe"], farbAnteil: { hellfuchs: .35, fuchs: .2, dunkelfuchs: .15, brauner: .2, rappe: .1 },   /* Fuchs „überwiegend und bevorzugt“ laut Zuchtprogramm, Zahlen selbst geschätzt (rund 70 % Fuchs) */
    k: { nk: 0.75, len: 1.0, depth: .47, legT: .085, neck: .52, nAng: 54, crest: .045, head: .39, hAng: 52, profile: -.25, hw: .98, jw: 1.1, muz: .9, ear: .09, mane: "lang", maneLen: .17, vol: .75, fore: .6, tail: .7, tvol: .85, tset: .4, feather: .04, croup: .45, hq: 1.02, eye: 1.1 } },
  { id: "shetty", name: "Shetlandpony", herkunft: "Shetlandinseln (Schottland)", h: [80, 107],
    text: "Kleines, robustes Pony mit kurzen Beinen, dichtem Fell, üppiger Mähne und großem Kopf im Verhältnis.",
    warnung: "In dieser Rasse kommt selten das Frame-Overo-Gen vor. Werden zwei Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O) und stirbt in den ersten Lebenstagen.",
    farben: ["rappe", "brauner", "fuchs", "dfuchs", "schimmel", "rappschecke", "braunschecke", "fuchsschecke", "windfarben", "silverbay", "palomino", "buckskin"], farbAnteil: { rappe: .22, brauner: .16, fuchs: .19, dfuchs: .06, schimmel: .04, rappschecke: .1, braunschecke: .07, fuchsschecke: .08, windfarben: .02, silverbay: .01, palomino: .03, buckskin: .02 },   /* FG10 22.12.2026: Farben aus den Genhäufigkeiten abgeleitet; alle Farben außer Tigerscheckung zugelassen (SPSBS, NSPS, Rheinland) */
    k: { nk: 1, kb: 0.04, kw: 6, ts: 0.56, len: .98, depth: .56, legT: .12, neck: .38, nAng: 45, crest: .06, head: .47, hAng: 52, profile: 0, hw: 1.1, jw: 1.1, muz: 1, ear: .08, mane: "lang", maneLen: .28, vol: 1.3, fore: 1.2, tail: .9, tvol: 1.3, tset: .2, feather: .2, croup: .5, hq: 1, eye: 1.05 } },
  { id: "shire", name: "Shire Horse", herkunft: "England", h: [163, 190],
    text: "Eines der größten Pferde der Welt: massiger Kaltblüter mit Ramsnase und langem Fesselbehang.",
    farben: ["rappe", "brauner", "sa_brauner", "dunkelbrauner", "sa_rappe", "schimmel"],
    k: { nk: 1, len: 1.08, depth: .5, legT: .125, neck: .55, nAng: 55, crest: .08, head: .48, hAng: 55, profile: .6, hw: 1.1, jw: 1, muz: 1.05, ear: .1, mane: "lang", maneLen: .15, vol: 1, fore: .6, tail: .6, tvol: 1, tset: .2, feather: 1, croup: .6, hq: 1.05, eye: .95 } },
  { id: "andalusier", name: "Andalusier (PRE)", herkunft: "Spanien", h: [152, 172],
    text: "Barockpferd mit ausdrucksvollem, geradem bis leicht gewölbtem Kopf, kräftigem, hoch aufgesetztem Hals und welliger Langmähne.",
    farben: ["schimmel", "apfelschimmel", "fliegenschimmel", "brauner", "rappe", "braunfalbe", "mausfalbe"], farbAnteil: { schimmel: .5, apfelschimmel: .15, fliegenschimmel: .1, brauner: .12, rappe: .07, braunfalbe: .04, mausfalbe: .02 },   /* 2.12.2026: Falben laut Rheinland-Zuchtprogramm häufig; Anteile selbst gesetzt */
    k: { nk: 0.9, len: .98, depth: .46, legT: .085, neck: .57, nAng: 62, crest: .09, head: .42, hAng: 60, profile: .2, hw: 1, jw: 1, muz: 1, ear: .1, mane: "lang", maneLen: .3, vol: 1.1, fore: .9, tail: .85, tvol: 1.1, tset: .2, feather: .05, croup: .7, hq: 1, eye: 1 } },
  { id: "lipizzaner", name: "Lipizzaner", herkunft: "Slowenien / Österreich", h: [150, 160] /* 22.12.2026: Slowenien (ZRLS 2025) Stuten 150–158, Hengste 153–160 cm; Zuchtziel 153–158 */,
    text: "Die weißen Pferde der Spanischen Hofreitschule – kompakt, mit geradem bis leicht gewölbtem Kopf. Fohlen kommen dunkel zur Welt.",
    farben: ["schimmel", "apfelschimmel", "fliegenschimmel", "brauner", "rappe", "fuchs"], farbAnteil: { schimmel: .62, apfelschimmel: .17, fliegenschimmel: .12, brauner: .05, rappe: .02, fuchs: .02 },   /* 2.12.2026: Piber heute über 90 % Schimmel, dunkle Farben selten (Ursprungszuchtbuch) */
    k: { nk: 0.8, len: .97, depth: .47, legT: .09, neck: .52, nAng: 58, crest: .08, head: .44, hAng: 58, profile: .35, hw: 1, jw: 1, muz: 1, ear: .1, mane: "lang", maneLen: .2, vol: .9, fore: .7, tail: .75, tvol: 1, tset: .3, feather: 0, croup: .6, hq: 1, eye: 1 } },
  { id: "vollblut", name: "Englisches Vollblut", herkunft: "England", h: [155, 172],
    text: "Das Rennpferd schlechthin: lange Beine, tiefe Brust, langer schräger Hals und feiner Kopf.",
    warnung: "In dieser Rasse kommt sehr selten das Frame-Overo-Gen vor. Werden zwei Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O) und stirbt in den ersten Lebenstagen.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel"],
    k: { len: 1.02, depth: .41, legT: .075, neck: .6, nAng: 45, crest: .02, head: .42, hAng: 50, profile: 0, hw: .92, jw: 1, muz: .9, ear: .1, mane: "kurz", maneLen: .05, vol: .6, fore: .3, tail: .6, tvol: .6, tset: .3, feather: 0, croup: .3, hq: 1, eye: 1.05 } },
  { id: "traber", name: "Deutscher Traber", herkunft: "Deutschland", h: [155, 170],
    text: "Rennpferd für Trabrennen vor dem Sulky: kräftig bemuskelte Hinterhand, trockene Beine mit kurzen Fesseln, harte Hufe – im Renntrab 45–50 km/h. Nach der Rennkarriere oft ein ausdauerndes Freizeitpferd.",
    farben: ["brauner", "dunkelbrauner", "rappe", "fuchs"],
    k: { len: 1.05, depth: .42, legT: .075, neck: .56, nAng: 40, crest: .03, head: .44, hAng: 48, profile: 0, hw: .95, jw: 1, muz: .95, ear: .11, mane: "kurz", maneLen: .08, vol: .7, fore: .3, tail: .65, tvol: .65, tset: .32, feather: 0, croup: .33, hq: 1.05, eye: 1 } },
  { id: "franztraber", name: "Französischer Traber", herkunft: "Frankreich (Normandie)", h: [155, 170],
    text: "Kompakter, ausdauernder Traber aus der Normandie, langsamer reif als das Standardbred. Läuft vor dem Sulky und unter dem Sattel (Trabrennen „monté“); wird auch auf Reiteignung gezüchtet. Besamt wird nur mit Frischsamen vor Ort (Zuchtreglement Art. 7), sonst gilt der Natursprung.",
    farben: ["fuchs", "brauner", "dunkelbrauner", "rappe"],
    k: { len: 1.03, depth: .44, legT: .08, neck: .56, nAng: 42, crest: .04, head: .45, hAng: 48, profile: 0, hw: .96, jw: 1, muz: .96, ear: .11, mane: "kurz", maneLen: .1, vol: .75, fore: .35, tail: .65, tvol: .7, tset: .32, feather: 0, croup: .34, hq: 1.06, eye: 1 } },
  { id: "standardbred", name: "Standardbred (Amerikanischer Traber)", herkunft: "USA", h: [152, 163],
    text: "Der schnellste Traber der Welt und Grundlage fast aller Traberzuchten; läuft im Trab oder – als Passgänger – im Pass. Etwas schwerer als ein Vollblut, großer Kopf, oft mit Ramsnase.",
    farben: ["brauner", "dunkelbrauner", "rappe", "fuchs", "schimmel", "bayroan", "blueroan"], farbAnteil: { brauner: .45, dunkelbrauner: .2, rappe: .1, fuchs: .22, schimmel: .015, bayroan: .01, blueroan: .005 },   /* 2.12.2026: USTA ohne Farbvorschrift, Schimmel/Roan selten belegt; Anteile selbst gesetzt */
    k: { len: 1.04, depth: .43, legT: .08, neck: .54, nAng: 40, crest: .04, head: .46, hAng: 48, profile: .25, hw: .97, jw: 1.02, muz: .97, ear: .12, mane: "kurz", maneLen: .08, vol: .7, fore: .3, tail: .65, tvol: .65, tset: .32, feather: 0, croup: .33, hq: 1.08, eye: 1 } },
  /* WR3–WR5 (23.12.2026): Quellen notizen/rassen/rassen-neu/{tennessee,foxtrotter,morgan}.md; Zeichnungsmaße aus den Rassestandards übertragen */
  { id: "tennessee", name: "Tennessee Walking Horse", herkunft: "USA (Tennessee)", h: [150, 173],
    text: "Gangpferd aus Tennessee mit dem weichen, sehr schnellen Running Walk: Die Hinterhufe treten weit über, der Kopf nickt im Takt. Ruhig, gelehrig und bequem zu sitzen. Ein deutsches Zuchtbuch gibt es nicht – Fohlen eingetragener Eltern bekommen mit DNA-Test Papiere aus den USA und dazu einen deutschen Equidenpass.",
    warnung: "In dieser Rasse kommt selten das Frame-Overo-Gen vor. Werden zwei Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O) und stirbt in den ersten Lebenstagen.",
    farben: ["rappe", "brauner", "fuchs", "dunkelbrauner", "palomino", "buckskin", "to_rappe", "to_brauner", "to_fuchs", "sb_rappe", "blueroan", "schimmel", "goldchampagne", "windfarben"], farbAnteil: { rappe: .36, brauner: .13, fuchs: .15, dunkelbrauner: .05, palomino: .04, buckskin: .03, to_rappe: .09, to_brauner: .04, to_fuchs: .04, sb_rappe: .02, blueroan: .015, schimmel: .02, goldchampagne: .007, windfarben: .008 },
    k: { nk: .8, len: 1, depth: .44, legT: .08, neck: .59, nAng: 60, crest: .05, head: .44, hAng: 54, profile: 0, hw: .98, jw: 1.02, muz: .97, ear: .09, mane: "lang", maneLen: .15, vol: .8, fore: .42, tail: .78, tvol: .9, tset: .38, feather: 0, croup: .4, hq: 1.04, eye: 1.02 } },
  { id: "foxtrotter", name: "Missouri Foxtrotter", herkunft: "USA (Missouri)", h: [143, 163],
    text: "Trittsicheres Gangpferd aus den Ozark-Bergen mit dem gleitenden Foxtrott: vorne Schritt, hinten fast Trab. Sehr freundlich, nervenstark und ausdauernd, ideal für lange Ritte. In Deutschland züchtet ihn die EMFTHA; Zuchthengste müssen im Gentest frei von PSSM sein.",
    warnung: "In dieser Rasse kommt selten das Frame-Overo-Gen vor. Werden zwei Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O) und stirbt in den ersten Lebenstagen.",
    farben: ["fuchs", "rappe", "palomino", "dfuchs", "brauner", "schimmel", "buckskin", "dunkelbrauner", "goldchampagne", "to_fuchs", "to_rappe", "bayroan", "rotschimmel", "windfarben", "rotfalbe"], farbAnteil: { fuchs: .29, rappe: .18, palomino: .16, dfuchs: .09, brauner: .05, schimmel: .05, buckskin: .035, dunkelbrauner: .03, goldchampagne: .025, to_fuchs: .035, to_rappe: .015, bayroan: .01, rotschimmel: .01, windfarben: .01, rotfalbe: .01 },
    k: { nk: .7, len: .97, depth: .46, legT: .086, neck: .53, nAng: 54, crest: .045, head: .43, hAng: 54, profile: 0, hw: 1.02, jw: 1.03, muz: .94, ear: .088, mane: "lang", maneLen: .11, vol: .8, fore: .38, tail: .72, tvol: .85, tset: .22, feather: 0, croup: .44, hq: 1.08, eye: 1.05 } },
  { id: "morgan", name: "Morgan Horse", herkunft: "USA (Vermont)", h: [143, 157],
    text: "Kompaktes, vielseitiges Pferd aus Neuengland, das auf einen einzigen Hengst zurückgeht: Figure, genannt Justin Morgan. Stolz aufgesetzter Hals, große Augen, kurze Ohren; mutig, klug und fleißig – vor der Kutsche, im Western- und Dressursattel. Sehr leichtfuttrig, deshalb anfällig für Hufrehe.",
    warnung: "In dieser Rasse kommt sehr selten das Frame-Overo-Gen vor. Werden zwei Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O) und stirbt in den ersten Lebenstagen.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "rappe", "dfuchs", "palomino", "buckskin", "sandfuchs", "schimmel", "bayroan", "windfarben"], farbAnteil: { brauner: .42, dunkelbrauner: .14, fuchs: .19, rappe: .12, dfuchs: .04, palomino: .03, buckskin: .03, sandfuchs: .01, schimmel: .01, bayroan: .006, windfarben: .004 },
    k: { nk: .8, len: .95, depth: .47, legT: .087, neck: .55, nAng: 62, crest: .07, head: .41, hAng: 58, profile: -.2, hw: 1, jw: 1.1, muz: .88, ear: .08, mane: "lang", maneLen: .19, vol: 1, fore: .6, tail: .82, tvol: 1, tset: .62, feather: .05, croup: .16, hq: 1.05, eye: 1.12 } },
  /* 23.12.2026: Quellen notizen/rassen/rassen-neu/{sportpferd,mustang,scheckaraber}.md und ZSAA-Zuchtprogramm Pintabien; Zeichnungsmaße aus den Rassestandards übertragen */
  { id: "sportpferd", name: "Deutsches Sportpferd", herkunft: "Deutschland", h: [157, 176],
    text: "Elegantes, vielseitiges Reitpferd aus Süd- und Ostdeutschland: Fünf Zuchtverbände führen dafür ein gemeinsames Zuchtbuch. Darin sind das Bayerische, Württemberger, Zweibrücker, Brandenburger, Sächsische und Thüringer Warmblut aufgegangen. Unkompliziert und leistungsbereit; der Brand richtet sich nach dem Bundesland.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel", "palomino", "to_brauner"], farbAnteil: { brauner: .44, dunkelbrauner: .13, fuchs: .2, dfuchs: .045, rappe: .063, schimmel: .115, palomino: .004, to_brauner: .003 },
    k: { nk: 0.4, len: 1.02, depth: .455, legT: .089, neck: .59, nAng: 52, crest: .055, head: .44, hAng: 55, profile: 0, hw: 1, jw: 1.01, muz: 1, ear: .1, mane: "kurz", maneLen: .05, vol: .7, fore: .3, tail: .65, tvol: .8, tset: .3, feather: 0, croup: .4, hq: 1.03, eye: 1.03 } },
  { id: "araberpinto", name: "Araberpinto", herkunft: "USA", h: [147, 158],
    text: "Der gescheckte Araber, in den USA „Pintabian“ genannt. Reine Araber tragen die Tobiano-Scheckung nie: Ein Tobiano wurde einmal eingekreuzt und danach über mindestens sieben Generationen mit Arabern zurückgekreuzt. Das US-Register verlangt über 99 % Araberblut, der deutsche Verband ZSAA mindestens 93,75 %. Ins Stutbuch kommen nur Schecken, einfarbige Fohlen stehen im Anhang.",
    farben: ["to_brauner", "to_fuchs", "to_rappe", "brauner", "fuchs", "rappe", "schimmel"], farbAnteil: { to_brauner: .33, to_fuchs: .24, to_rappe: .16, brauner: .08, fuchs: .06, rappe: .04, schimmel: .09 },
    k: { len: .96, depth: .42, legT: .073, neck: .56, nAng: 54, crest: .033, head: .35, hAng: 52, profile: -.9, hw: .92, jw: 1.19, muz: .81, ear: .09, mane: "lang", maneLen: .13, vol: .6, fore: .5, tail: .62, tvol: .7, tset: .95, feather: 0, croup: .03, hq: 1, eye: 1.28 } },
  { id: "mustang", name: "Mustang", herkunft: "USA (Wildherden)", h: [137, 158],
    text: "Nachfahre entlaufener spanischer Pferde, der in den Weiten Nordamerikas verwildert ist. Zäh, trittsicher und klug, mit sehr harten Hufen; er sucht sich seinen Menschen selbst aus. Viele Falben mit Aalstrich. Ein deutsches Zuchtbuch gibt es für den Kiger Mustang aus Oregon. Sehr leichtfuttrig, deshalb anfällig für Hufrehe.",
    farben: ["rappe", "brauner", "fuchs", "schimmel", "mausfalbe", "braunfalbe", "rotfalbe", "buckskin", "palomino", "dunkelbrauner", "to_brauner", "to_rappe", "to_fuchs", "bayroan", "blueroan", "ov_brauner"], farbAnteil: { rappe: .17, brauner: .15, fuchs: .11, schimmel: .12, mausfalbe: .1, braunfalbe: .09, rotfalbe: .07, buckskin: .04, palomino: .03, dunkelbrauner: .02, to_brauner: .02, to_rappe: .02, to_fuchs: .01, bayroan: .02, blueroan: .02, ov_brauner: .01 },
    warnung: "In dieser Rasse kommt selten das Overo-Gen (Frame Overo) vor. Werden zwei Overo-Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O) und stirbt in den ersten Lebenstagen. Vor der Zucht mit einem Overo den Partner per Gentest prüfen!",
    k: { nk: .7, len: .97, depth: .45, legT: .086, neck: .53, nAng: 56, crest: .055, head: .44, hAng: 55, profile: .15, hw: 1.04, jw: 1.05, muz: .92, ear: .09, mane: "lang", maneLen: .13, vol: .95, fore: .55, tail: .74, tvol: .95, tset: .15, feather: .03, croup: .46, hq: 1.02, eye: 1.02 } },
  /* WR2 (23.12.2026): Quelle notizen/rassen/rassen-neu/poa.md; Zeichnungsmaße aus dem Rassestandard übertragen */
  { id: "poa", name: "Pony of the Americas", herkunft: "USA (Iowa)", h: [117, 142],
    text: "Geflecktes Reitpony aus Iowa, seit 1954 für Kinder und Jugendliche gezüchtet: ein kleiner Appaloosa mit edlem Kopf. Gefleckte Haut, weiße Augenhaut und gestreifte Hufe gehören dazu, das Muster soll man aus zwölf Metern sehen. Sanft, willig und vielseitig, vor allem im Westernsattel. In Deutschland sehr selten. Leichtfuttrig.",
    farben: ["sb_fuchs", "sb_brauner", "tg_fuchs", "tg_brauner", "fs_brauner", "sk_brauner", "sb_rappe", "fuchs", "brauner", "dfuchs", "rappe", "palomino", "buckskin"], farbAnteil: { sb_fuchs: .3, sb_brauner: .13, sb_rappe: .06, tg_fuchs: .15, tg_brauner: .09, fs_brauner: .07, sk_brauner: .07, fuchs: .05, brauner: .03, dfuchs: .02, rappe: .01, palomino: .01, buckskin: .01 },   /* rund 87 % Tigerschecken aus der belegten Lp-Häufigkeit 0,64 (2pq + p²); Verteilung auf die Grundfarben selbst gesetzt */
    warnung: "Ponys of the Americas tragen das Leopard-Gen (Lp). Werden zwei Lp-Träger verpaart, ist jedes vierte Fohlen Lp/Lp und damit nachtblind (CSNB). Außerdem neigen Tigerpferde stark zur Mondblindheit (periodische Augenentzündung).",
    k: { nk: .55, len: .97, depth: .47, legT: .087, neck: .52, nAng: 54, crest: .045, head: .43, hAng: 55, profile: -.25, hw: 1.03, jw: 1.05, muz: .92, ear: .085, mane: "kurz", maneLen: .07, vol: .55, fore: .25, tail: .56, tvol: .55, tset: .2, feather: 0, croup: .32, hq: 1.12, eye: 1.06 } },
  { id: "quarter", name: "Quarter Horse", herkunft: "USA", h: [142, 163],
    text: "Muskulöses Westernpferd mit kurzem Kopf, großen Ganaschen und extrem kräftiger Hinterhand.",
    farben: ["fuchs", "dfuchs", "brauner", "rappe", "palomino", "buckskin", "braunfalbe", "mausfalbe", "blueroan", "bayroan", "rotschimmel", "ov_brauner"],
    warnung: "In dieser Rasse kommt das Overo-Gen (Frame Overo) vor. Werden zwei Overo-Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O): Ihm fehlen Nervenzellen im Darm, es bekommt schwere Koliken und stirbt in den ersten Lebenstagen. Vor der Zucht mit einem Overo den Partner per Gentest prüfen!",
    k: { nk: 0.7, len: .96, depth: .47, legT: .09, neck: .5, nAng: 54, crest: .05, head: .42, hAng: 56, profile: 0, hw: 1.08, jw: 1.06, muz: .95, ear: .085, mane: "kurz", maneLen: .06, vol: .8, fore: .3, tail: .65, tvol: .8, tset: .1, feather: 0, croup: .5, hq: 1.2, eye: 1 } },
  { id: "hannoveraner", name: "Hannoveraner", herkunft: "Deutschland", h: [160, 175],
    text: "Großrahmiges Warmblut für Dressur und Springen – langer Hals, gerader Kopf, viel Rahmen.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel", "palomino", "buckskin", "isabell", "perlino", "to_brauner", "to_fuchs", "to_rappe"], farbAnteil: { brauner: .348, dunkelbrauner: .2, fuchs: .2, dfuchs: .08, rappe: .08, schimmel: .06, palomino: .008, buckskin: .008, isabell: .002, to_brauner: .008, to_fuchs: .004, to_rappe: .002 },   /* 2.12.2026: seit 4.5.2023 alle Farben im Zuchtprogramm zugelassen (Hannoveraner Verband); Anteile selbst gesetzt */
    k: { nk: 0.4, len: 1.03, depth: .45, legT: .09, neck: .6, nAng: 52, crest: .05, head: .44, hAng: 55, profile: 0, hw: 1, jw: 1, muz: 1, ear: .1, mane: "kurz", maneLen: .05, vol: .7, fore: .3, tail: .65, tvol: .8, tset: .3, feather: 0, croup: .4, hq: 1, eye: 1 } },
  // Holsteiner und Oldenburger (v1033, Dome 14.11.2026) – Spielkopf wie Hannoveraner, bis Dome eigene Köpfe zeichnet
  { id: "holsteiner", name: "Holsteiner", herkunft: "Schleswig-Holstein / Deutschland", h: [160, 175],
    text: "Großrahmiges, kräftiges Warmblut aus Holstein mit viel Vollblut im Pedigree – vor allem für das Springen gezüchtet, mit starker Hinterhand und viel Vermögen.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel"],
    k: { nk: 0.4, len: 1.02, depth: .46, legT: .092, neck: .58, nAng: 52, crest: .06, head: .44, hAng: 55, profile: 0, hw: 1, jw: 1.02, muz: 1, ear: .1, mane: "kurz", maneLen: .05, vol: .7, fore: .3, tail: .65, tvol: .8, tset: .3, feather: 0, croup: .45, hq: 1.06, eye: 1 } },
  { id: "oldenburger", name: "Oldenburger", herkunft: "Oldenburger Land / Deutschland", h: [160, 170],
    text: "Modernes Sportpferd aus dem Oldenburger Land – vor allem für die Dressur gezüchtet, langbeinig, mit langem Hals und schwungvollen, raumgreifenden Gängen.",
    farben: ["brauner", "dunkelbrauner", "rappe", "fuchs", "dfuchs", "schimmel"],
    k: { nk: 0.35, len: 1.03, depth: .44, legT: .088, neck: .62, nAng: 54, crest: .05, head: .43, hAng: 55, profile: 0, hw: .98, jw: 1, muz: .98, ear: .1, mane: "kurz", maneLen: .05, vol: .7, fore: .3, tail: .65, tvol: .8, tset: .32, feather: 0, croup: .38, hq: 1, eye: 1.02 } },
  // Westfale (26.11.2026, Dome: Westfale/Connemara/Welsh Pony einbauen) – Spielkopf wie die anderen Warmblüter (Keilkopf), bis Dome eigene Köpfe zeichnet
  { id: "westfale", name: "Westfale", herkunft: "Westfalen / Deutschland", h: [158, 178],
    text: "Vielseitiges Sportpferd aus Westfalen, einem der größten Warmblut-Zuchtgebiete der Welt – im Springen und in der Dressur erfolgreich, kräftig gebaut und leistungsbereit. Erkennbar am Brand „W“ im gekrönten Schild.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel", "palomino", "buckskin", "russbuckskin"],
    k: { nk: 0.4, len: 1.025, depth: .455, legT: .09, neck: .59, nAng: 52, crest: .055, head: .44, hAng: 55, profile: 0, hw: 1, jw: 1.01, muz: 1, ear: .1, mane: "kurz", maneLen: .05, vol: .7, fore: .3, tail: .65, tvol: .8, tset: .3, feather: 0, croup: .42, hq: 1.03, eye: 1 } },
  // Deutsches Reitpony (Etappe H, 28.11.2026) – Spielkopf wie die Ponys/Warmblüter, bis Dome eigene Köpfe zeichnet
  { id: "reitpony", name: "Deutsches Reitpony", herkunft: "Deutschland", h: [138, 148],
    text: "Das „Miniatur-Warmblut“ unter den Ponys: seit den 1960er-Jahren in Deutschland aus Welsh-Ponys, Arabern, Anglo-Arabern und Vollblütern gezüchtet – ein elegantes, vielseitiges Turnierpony für Kinder und Jugendliche in Dressur, Springen und Vielseitigkeit, bis 148 cm Stockmaß. Alle Farben sind erlaubt, am häufigsten Braune, Rappen, Füchse und Schimmel.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel", "palomino", "buckskin", "braunfalbe", "weissfalbe", "isabell", "perlino", "rotschimmel", "bayroan"],
    k: { nk: .6, len: 1.0, depth: .47, legT: .09, neck: .55, nAng: 55, crest: .05, head: .42, hAng: 55, profile: -.15, hw: 1, jw: 1.02, muz: .95, ear: .09, mane: "lang", maneLen: .12, vol: .85, fore: .45, tail: .7, tvol: .9, tset: .4, feather: .02, croup: .42, hq: 1.03, eye: 1.1 } },
  // Orlow-Traber (Etappe H, 28.11.2026) – Spielkopf wie die anderen Traber, bis Dome eigene Köpfe zeichnet
  { id: "orlow", name: "Orlow-Traber", herkunft: "Russland", h: [157, 170],
    text: "Russischer Traber aus dem Gestüt des Grafen Orlow (1776): schnell, groß und kräftig im Knochen, mit hoch getragenem „Schwanenhals“ und meist grauem Fell. Läuft im Rennen nur im Trab vor dem Sulky, ist aber ausgeglichen genug für Kutsche, Freizeit und sogar Dressur. Seit der Zeit der Sowjetunion eine bedrohte Rasse mit wenigen Zuchtstuten.",
    farben: ["schimmel", "brauner", "dunkelbrauner", "rappe", "fuchs"],
    k: { len: 1.05, depth: .43, legT: .08, neck: .6, nAng: 52, crest: .05, head: .43, hAng: 50, profile: .1, hw: .95, jw: 1, muz: .95, ear: .11, mane: "kurz", maneLen: .1, vol: .7, fore: .35, tail: .65, tvol: .7, tset: .38, feather: 0, croup: .34, hq: 1.04, eye: 1.05 } },
  // KWPN (Etappe H, 28.11.2026) – Spielkopf wie die anderen Warmblüter, bis Dome eigene Köpfe zeichnet
  { id: "kwpn", name: "KWPN (Holländisches Warmblut)", herkunft: "Niederlande", h: [158, 176],
    text: "Sportpferd aus den Niederlanden (Koninklijk Warmbloed Paardenstamboek, 1970 aus zwei Stammbüchern entstanden) – für Dressur und Springen gezüchtet, langbeinig und im Gang sehr ausdrucksstark. Strenge Auswahl der Hengste mit Röntgen, Atemwegs- und Leistungsprüfung; erkennbar am früheren Brand mit dem steigenden Löwen. Gelderländer und Wagenpferde (Tuigpaard) gehören im Verband zu eigenen Zuchtrichtungen.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel", "palomino", "buckskin"],
    k: { nk: 0.38, len: 1.03, depth: .45, legT: .088, neck: .6, nAng: 53, crest: .05, head: .44, hAng: 55, profile: 0, hw: .99, jw: 1, muz: 1, ear: .1, mane: "kurz", maneLen: .05, vol: .7, fore: .3, tail: .65, tvol: .8, tset: .32, feather: 0, croup: .4, hq: 1.03, eye: 1 } },
  // Selle Français (Etappe H, 28.11.2026) – Spielkopf wie die anderen Warmblüter, bis Dome eigene Köpfe zeichnet
  { id: "selle", name: "Selle Français", herkunft: "Frankreich (Normandie)", h: [155, 180],
    text: "Das französische Springpferd schlechthin: 1958 aus den Halbblut-Schlägen der Normandie, des Limousin und der Vendée zusammengelegt, mit viel Vollblut, Anglo-Araber und Traber im Pedigree – sportlich, rittig und leichtfüßig, häufig Braune und Füchse mit weißen Abzeichen.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel", "palomino", "buckskin"],
    k: { nk: 0.38, len: 1.01, depth: .44, legT: .088, neck: .59, nAng: 52, crest: .05, head: .42, hAng: 54, profile: -.05, hw: .98, jw: 1.02, muz: .98, ear: .1, mane: "kurz", maneLen: .05, vol: .65, fore: .3, tail: .62, tvol: .75, tset: .35, feather: 0, croup: .4, hq: 1.04, eye: 1.04 } },
  // Lusitano (Etappe H, 28.11.2026) – Spielkopf wie der Andalusier (Barock), bis Dome eigene Köpfe zeichnet
  { id: "lusitano", name: "Lusitano (PSL)", herkunft: "Portugal", h: [150, 166],
    text: "Das portugiesische Reitpferd mit leicht gewölbtem Profil, rundlicher Kruppe und beweglichem, bequemem Gang – seit Jahrhunderten Stierkampf-, Kriegs- und Hofreitpferd, heute in Dressur und Working Equitation zu Hause.",
    farben: ["schimmel", "apfelschimmel", "fliegenschimmel", "brauner", "dunkelbrauner", "rappe", "fuchs", "buckskin", "palomino", "isabell", "perlino"], farbAnteil: { schimmel: .38, apfelschimmel: .08, fliegenschimmel: .06, brauner: .17, dunkelbrauner: .074, rappe: .06, fuchs: .036, buckskin: .081, isabell: .036, palomino: .019 },   /* 2.12.2026 Batch 5: APSL-Zuchttiere 1990–2021 (Vicente et al. 2024, n = 24.693): Schimmel 51,9, Braun 24,4, baio 8,1, Rappe 6,0, Fuchs 3,6, Isabell 3,6, Palomino 1,9 % */
    k: { nk: .85, len: .97, depth: .46, legT: .085, neck: .55, nAng: 60, crest: .08, head: .42, hAng: 60, profile: .35, hw: 1, jw: 1, muz: 1, ear: .1, mane: "lang", maneLen: .3, vol: 1.05, fore: .9, tail: .85, tvol: 1.1, tset: .2, feather: .05, croup: .65, hq: 1, eye: 1 } },
  { id: "isi", name: "Islandpferd", herkunft: "Island", h: [130, 146],
    text: "Robustes Gangpferd (Tölt!) mit dichter Doppelmähne und fast allen Farben der Pferdewelt.",
    farben: ["fuchs", "dfuchs", "brauner", "rappe", "schimmel", "braunfalbe", "mausfalbe", "palomino", "windfarben", "silverbay", "isabell", "perlino", "fuchsschecke", "braunschecke", "rappschecke"],   /* 2.12.2026 Batch 5: FEIF G3.1 – Tobiano recht häufig auf allen Grundfarben */
    k: { nk: 0.7, len: 1.0, depth: .53, legT: .1, neck: .45, nAng: 50, crest: .06, head: .44, hAng: 52, profile: 0, hw: 1.05, jw: 1.05, muz: 1, ear: .08, mane: "lang", maneLen: .25, vol: 1.3, fore: 1.1, tail: .9, tvol: 1.3, tset: .2, feather: .15, croup: .6, hq: 1, eye: 1 } },
  { id: "tinker", name: "Tinker (Irish Cob)", herkunft: "Irland / Großbritannien", h: [135, 165],
    text: "Kräftiger Cob, meist gescheckt, mit langer Mähne, Bart und üppigem Fesselbehang.",
    farben: ["rappschecke", "braunschecke", "fuchsschecke", "rappe", "brauner", "fuchs", "schimmel", "palomino", "isabell", "perlino", "bayroan"], farbAnteil: { rappschecke: .3, braunschecke: .2, fuchsschecke: .16, rappe: .12, brauner: .08, fuchs: .06, schimmel: .02, palomino: .03, isabell: .01, bayroan: .02 },   /* 2.12.2026 Batch 5: Zuchtprogramm 2025 „alle Farben“, Irish Cob Standard: alle Volltöne inkl. Schimmel/Palomino/Roan, Isabell selten; Anteile selbst gesetzt */
    k: { nk: 1, len: 1.02, depth: .52, legT: .115, neck: .5, nAng: 52, crest: .1, head: .46, hAng: 55, profile: .4, hw: 1.1, jw: 1, muz: 1.05, ear: .09, mane: "lang", maneLen: .3, vol: 1.3, fore: 1.1, tail: .9, tvol: 1.3, tset: .15, feather: 1, croup: .7, hq: 1.05, eye: 1 } },
  { id: "tekke", name: "Achal-Tekkiner", herkunft: "Turkmenistan", h: [150, 168],
    text: "Schlankes Wüstenpferd mit langem Hals, feiner, kurzer Mähne und einzigartigem metallischem Fellglanz.",
    farben: ["isabell", "perlino", "palomino", "buckskin", "brauner", "fuchs", "dfuchs", "rappe", "schimmel"],
    k: { len: 1.06, depth: .41, legT: .07, neck: .56, nAng: 56, crest: .02, head: .41, hAng: 54, profile: -.1, hw: .92, jw: 1, muz: .92, ear: .11, earDx: -1.6, mane: "kurz", maneLen: .03, vol: .4, fore: .15, tail: .55, tvol: .45, tset: .4, feather: 0, croup: .3, hq: .95, eye: 1.1, metallic: true } },
  // ---------- Veredler-Rassen (v316) – Spielkopf, bis Dome eigene Köpfe zeichnet ----------
  { id: "trakehner", name: "Trakehner", herkunft: "Ostpreußen / Deutschland", h: [160, 170],
    text: "Edles Reitpferd mit feinem Kopf, langem Hals und viel Ausdruck – ältestes deutsches Warmblut, darf auch andere Warmblutrassen veredeln.",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "schimmel", "palomino", "buckskin", "isabell", "perlino"], farbAnteil: { brauner: .33, dunkelbrauner: .2, fuchs: .2, dfuchs: .08, rappe: .1, schimmel: .06, palomino: .005, buckskin: .004, isabell: .001 },   /* 2.12.2026 Batch 5: Zuchtprogramm „alle Farben“, Cream/Palomino vereinzelt; Anteile selbst gesetzt */
    k: { nk: 0.3, len: 1.01, depth: .43, legT: .084, neck: .61, nAng: 53, crest: .04, head: .41, hAng: 54, profile: -.15, hw: .96, jw: 1.05, muz: .94, ear: .1, mane: "kurz", maneLen: .05, vol: .65, fore: .3, tail: .65, tvol: .75, tset: .4, feather: 0, croup: .35, hq: 1, eye: 1.08 } },
  { id: "welshcob", name: "Welsh Cob (Sektion D)", herkunft: "Wales", h: [137, 158],
    text: "Kraftvoller, temperamentvoller Cob aus Wales mit spektakulärem Trab, dichter Mähne und leichtem Fesselbehang – robust und genügsam.",
    farben: ["fuchs", "dfuchs", "brauner", "rappe", "dunkelbrauner", "palomino", "buckskin", "schimmel", "bayroan", "blueroan", "rotschimmel"],
    k: { nk: 0.9, len: .98, depth: .5, legT: .1, neck: .52, nAng: 58, crest: .09, head: .42, hAng: 55, profile: -.1, hw: 1.04, jw: 1.1, muz: .95, ear: .085, mane: "lang", maneLen: .22, vol: 1.1, fore: .8, tail: .8, tvol: 1.1, tset: .35, feather: .35, croup: .5, hq: 1.05, eye: 1.1 } },
  // Connemara-Pony und Welsh Pony (26.11.2026) – Spielkopf (gerader Kopf bzw. Hechtkopf), bis Dome eigene Köpfe zeichnet
  { id: "connemara", name: "Connemara-Pony", herkunft: "Irland (Connemara)", h: [128, 148],
    text: "Trittsicheres, ausdauerndes Reitpony von der irischen Westküste – kompakt, mit guter Gurtentiefe, harten Hufen und viel Springvermögen, gutmütig und intelligent. Meist Schimmel, dazu Braune, Falben und Rappen.",
    farben: ["schimmel", "brauner", "dunkelbrauner", "rappe", "buckskin", "russbuckskin", "braunfalbe", "mausfalbe", "weissfalbe", "palomino", "isabell", "perlino", "smokygrulla", "bayroan", "blueroan", "fuchs"],
    k: { nk: .8, len: .99, depth: .5, legT: .1, neck: .5, nAng: 54, crest: .06, head: .42, hAng: 54, profile: 0, hw: 1.02, jw: 1.05, muz: 1, ear: .09, mane: "lang", maneLen: .16, vol: .95, fore: .6, tail: .8, tvol: 1, tset: .3, feather: .08, croup: .45, hq: 1.05, eye: 1.05 } },
  // Welsh-Sektionen (26.11.2026, Dome: A, B, C unterscheiden; Quelle Zuchtprogramm Welsh Ponys und Cobs, Rheinisches Pferdestammbuch 02/2025): A bis 122 cm (A×A=A), B bis 137 cm (A×B, B×B=B), C Cob-Typ bis 137 cm, D (Welsh Cob) über 137 cm
  { id: "welsha", name: "Welsh Mountain Pony (Sektion A)", herkunft: "Wales", h: [105, 122],
    text: "Das kleinste und älteste der Welsh-Ponys, bis 122 cm: zäh und edel, mit kleinem, leicht konkavem Kopf, großen Augen und hoch getragenem Schweif – ideal für kleine Kinder und im Fahrsport. Geschlossenes Zuchtbuch seit 1960 (A × A = A).",
    farben: ["schimmel", "rappe", "brauner", "dunkelbrauner", "fuchs", "dfuchs", "palomino", "buckskin", "russbuckskin", "braunfalbe", "rotfalbe", "mausfalbe", "weissfalbe", "windfarben", "silverbay", "isabell", "perlino", "smokygrulla", "bayroan", "blueroan", "rotschimmel"],
    k: { nk: .9, len: .95, depth: .5, legT: .1, neck: .48, nAng: 56, crest: .06, head: .39, hAng: 55, profile: -.4, hw: 1, jw: 1.1, muz: .85, ear: .08, mane: "lang", maneLen: .2, vol: 1, fore: .7, tail: .85, tvol: 1, tset: .55, feather: .05, croup: .35, hq: 1.04, eye: 1.2 } },
  { id: "welshpony", name: "Welsh Pony (Sektion B)", herkunft: "Wales", h: [120, 137],
    text: "Das vielseitige Reit- und Turnierpony der Welsh-Familie, bis 137 cm: aus dem Welsh Mountain Pony gezüchtet, mit leicht konkavem Kopf, großen Augen, hoch getragenem Schweif und raumgreifendem Trab – für Kinder und im Fahrsport (A × B = B, B × B = B).",
    farben: ["schimmel", "rappe", "brauner", "dunkelbrauner", "fuchs", "dfuchs", "palomino", "buckskin", "russbuckskin", "braunfalbe", "rotfalbe", "mausfalbe", "weissfalbe", "windfarben", "silverbay", "isabell", "perlino", "smokygrulla", "bayroan", "blueroan", "rotschimmel"],
    k: { nk: .9, len: .96, depth: .5, legT: .1, neck: .5, nAng: 56, crest: .07, head: .4, hAng: 55, profile: -.35, hw: 1, jw: 1.1, muz: .88, ear: .08, mane: "lang", maneLen: .2, vol: 1, fore: .7, tail: .85, tvol: 1, tset: .55, feather: .08, croup: .35, hq: 1.04, eye: 1.18 } },
  { id: "welshc", name: "Welsh Pony im Cob-Typ (Sektion C)", herkunft: "Wales", h: [125, 137],
    text: "Das Welsh Pony im Cob-Typ, bis 137 cm: kräftiger und knochenstärker als das Reitpony, mit Fesselbehang, hoher Aktion und ruhigem Wesen – für Erwachsene und Kinder und im Fahrsport (A × C, B × C, C × C und A × D = C).",
    farben: ["brauner", "dunkelbrauner", "fuchs", "dfuchs", "rappe", "palomino", "buckskin", "schimmel", "braunfalbe", "mausfalbe", "weissfalbe", "windfarben", "silverbay", "bayroan", "blueroan", "rotschimmel"],
    k: { nk: .85, len: .97, depth: .5, legT: .1, neck: .5, nAng: 57, crest: .08, head: .41, hAng: 55, profile: -.1, hw: 1.03, jw: 1.1, muz: .92, ear: .085, mane: "lang", maneLen: .2, vol: 1.05, fore: .75, tail: .8, tvol: 1.05, tset: .4, feather: .25, croup: .45, hq: 1.05, eye: 1.12 } },
  { id: "clydesdale", name: "Clydesdale", herkunft: "Schottland", h: [163, 183],
    text: "Schottischer Kaltblüter mit viel Weiß (Sabino), hohem Gang und langem, seidigem Fesselbehang – etwas leichter und höherbeiniger als das Shire.",
    farben: ["sa_brauner", "sa_rappe", "brauner", "sa_fuchs", "rappe", "bayroan", "blueroan", "rotschimmel"],
    k: { nk: 1, len: 1.05, depth: .49, legT: .118, neck: .57, nAng: 57, crest: .08, head: .47, hAng: 56, profile: 0, hw: 1.08, jw: 1, muz: 1.05, ear: .1, mane: "lang", maneLen: .14, vol: .95, fore: .6, tail: .6, tvol: .95, tset: .2, feather: 1, croup: .55, hq: 1.05, eye: .95 } },
  { id: "fell", name: "Fell-Pony", herkunft: "England (Cumbria)", h: [132, 142],
    text: "Robustes Bergpony aus Nordengland, meist schwarz, mit üppiger Mähne und Fesselbehang – trittsicher, ausdauernd und sehr genügsam.",
    farben: ["rappe", "brauner", "dunkelbrauner", "schimmel"],
    k: { nk: 1, len: 1.0, depth: .52, legT: .11, neck: .47, nAng: 52, crest: .08, head: .44, hAng: 53, profile: 0, hw: 1.08, jw: 1.05, muz: 1, ear: .085, mane: "lang", maneLen: .3, vol: 1.3, fore: 1, tail: .9, tvol: 1.3, tset: .2, feather: .7, croup: .6, hq: 1.05, eye: 1 } },
  { id: "dales", name: "Dales-Pony", herkunft: "England (Pennines)", h: [140, 148],
    text: "Größter der englischen Bergponys: kräftig, mit starken Hufen, kräftigem Trab, viel Mähne und Fesselbehang – früher Packpony in den Bleiminen.",
    farben: ["rappe", "brauner", "dunkelbrauner", "schimmel", "blueroan", "bayroan"],
    k: { nk: 1, len: 1.01, depth: .53, legT: .115, neck: .49, nAng: 54, crest: .09, head: .45, hAng: 54, profile: .05, hw: 1.1, jw: 1.05, muz: 1, ear: .085, mane: "lang", maneLen: .3, vol: 1.3, fore: 1, tail: .9, tvol: 1.3, tset: .2, feather: .8, croup: .6, hq: 1.08, eye: 1 } },
  { id: "angloaraber", name: "Anglo-Araber", herkunft: "Frankreich / Polen", h: [155, 168],
    text: "Kreuzung aus Englischem Vollblut und Araber (mindestens 25 % Araber) – leistungsstark, ausdauernd und edel, für Vielseitigkeit, Springen und Rennen.",
    farben: ["fuchs", "dfuchs", "brauner", "dunkelbrauner", "schimmel", "rappe"],
    k: { len: .99, depth: .42, legT: .076, neck: .58, nAng: 50, crest: .03, head: .39, hAng: 52, profile: -.25, hw: .92, jw: 1.1, muz: .86, ear: .095, mane: "kurz", maneLen: .06, vol: .6, fore: .35, tail: .62, tvol: .65, tset: .6, feather: 0, croup: .4, hq: 1, eye: 1.15 } },
  { id: "shagya", name: "Shagya-Araber", herkunft: "Ungarn (Bábolna)", h: [150, 162],
    text: "Großrahmiger Araber aus der ungarischen Militärzucht: edel wie ein Araber, aber kräftiger – sehr oft Schimmel, robust und leistungsbereit.",
    farben: ["schimmel", "apfelschimmel", "fliegenschimmel", "brauner", "fuchs", "dfuchs", "rappe"],
    k: { len: .98, depth: .43, legT: .075, neck: .57, nAng: 54, crest: .03, head: .37, hAng: 52, profile: -.6, hw: .93, jw: 1.15, muz: .84, ear: .09, mane: "lang", maneLen: .12, vol: .6, fore: .45, tail: .62, tvol: .7, tset: .85, feather: 0, croup: .1, hq: 1, eye: 1.25 } },
  // v442 (Dome): Appaloosa, Knabstrupper, Paint Horse – Tigerpferde (Leopard-Komplex) und gescheckter Quarter-Typ
  { id: "appaloosa", name: "Appaloosa", herkunft: "USA (Nez Percé)", h: [142, 165],
    text: "Kompaktes, trittsicheres Westernpferd mit Tigerscheckung – dazu gefleckte Haut, weiße Lederhaut, gestreifte Hufe und oft eine dünne Mähne.",
    farben: ["sb_brauner", "sb_rappe", "sb_fuchs", "tg_brauner", "tg_fuchs", "fs_brauner", "sk_brauner", "brauner", "fuchs", "dfuchs", "rappe"],
    warnung: "Appaloosas tragen das Leopard-Gen (Lp). Werden zwei Lp-Träger verpaart, ist jedes vierte Fohlen Lp/Lp und damit nachtblind (CSNB). Außerdem neigen Tigerpferde stark zur Mondblindheit (periodische Augenentzündung). In dieser Rasse kommt selten das Frame-Overo-Gen vor. Werden zwei Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O) und stirbt in den ersten Lebenstagen.",
    k: { nk: 0.5, len: .98, depth: .46, legT: .085, neck: .52, nAng: 52, crest: .04, head: .42, hAng: 55, profile: 0, hw: 1.04, jw: 1.04, muz: .95, ear: .085, mane: "kurz", maneLen: .05, vol: .45, fore: .15, tail: .5, tvol: .45, tset: .15, feather: 0, croup: .45, hq: 1.12, eye: 1 } },
  { id: "knabstrupper", name: "Knabstrupper", herkunft: "Dänemark", h: [148, 168],
    text: "Dänisches Tigerpferd vom Pony- bis zum Sporttyp – meist Tigerschecke, vielseitig in Dressur und Springen, menschenbezogen und klug.",
    farben: ["tg_brauner", "tg_rappe", "tg_fuchs", "fs_rappe", "sb_brauner", "sb_fuchs", "brauner", "fuchs", "dfuchs", "rappe"],
    warnung: "Knabstrupper tragen das Leopard-Gen (Lp). Werden zwei Lp-Träger verpaart, ist jedes vierte Fohlen Lp/Lp und damit nachtblind (CSNB). Außerdem neigen Tigerpferde stark zur Mondblindheit (periodische Augenentzündung).",
    k: { nk: 0.4, len: 1.0, depth: .45, legT: .088, neck: .58, nAng: 52, crest: .05, head: .43, hAng: 54, profile: 0, hw: 1, jw: 1, muz: .98, ear: .095, mane: "kurz", maneLen: .05, vol: .7, fore: .3, tail: .65, tvol: .75, tset: .3, feather: 0, croup: .4, hq: 1.02, eye: 1 } },
  { id: "paint", name: "Paint Horse", herkunft: "USA", h: [142, 165],
    text: "Gescheckter Quarter-Typ (Stock-Typ): muskulös, ruhig und vielseitig – mit Tobiano-, Frame-Overo-, Sabino-, Splash- oder Tovero-Zeichnung. Eine Rasse, kein Farbschlag: eingetragen werden nur Pferde aus Paint-, Quarter- und Vollblut-Linien; ungescheckte Fohlen heißen „Solid Paint-Bred“. Getigerte Pferde sind nicht zugelassen.",
    farben: ["braunschecke", "fuchsschecke", "rappschecke", "ov_brauner", "ov_fuchs", "tv_brauner", "sa_brauner", "sw_fuchs", "fuchs", "dfuchs", "brauner"],
    warnung: "Im Paint Horse kommt das Overo-Gen (Frame Overo) vor. Werden zwei Overo-Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O): Ihm fehlen Nervenzellen im Darm, es stirbt in den ersten Lebenstagen. Vor der Zucht mit einem Overo den Partner per Gentest prüfen!",
    k: { nk: 0.7, len: .96, depth: .47, legT: .09, neck: .5, nAng: 54, crest: .05, head: .42, hAng: 56, profile: 0, hw: 1.08, jw: 1.06, muz: .95, ear: .085, mane: "kurz", maneLen: .06, vol: .8, fore: .3, tail: .65, tvol: .8, tset: .1, feather: 0, croup: .5, hq: 1.2, eye: 1 } },
  // v445 (Dome): Noriker, Lewitzer, Barock Pinto
  { id: "noriker", name: "Noriker", herkunft: "Österreich (Pinzgau)", h: [154, 167],
    text: "Trittsicheres Kaltblut aus den Alpen – kräftig, aber beweglich, oft braun, als Tiger, Schecke oder „Mohrenkopf“ (Roan mit dunklem Kopf).",
    farben: ["brauner", "rappe", "fuchs", "dunkelfuchs", "hellfuchs", "blueroan", "bayroan", "rotschimmel", "sb_brauner", "tg_brauner", "braunschecke"],
    warnung: "Im Noriker kommt das Leopard-Gen (Tiger) vor. Werden zwei Tiger verpaart, ist jedes vierte Fohlen Lp/Lp und damit nachtblind (CSNB).",
    k: { nk: 1, len: 1.05, depth: .5, legT: .118, neck: .53, nAng: 55, crest: .08, head: .46, hAng: 56, profile: .1, hw: 1.08, jw: 1.05, muz: 1.02, ear: .095, mane: "lang", maneLen: .2, vol: 1.1, fore: .8, tail: .7, tvol: 1.1, tset: .2, feather: .3, croup: .6, hq: 1.08, eye: .95 } },
  /* Etappe C 7.12.2026 (notizen/rassen/rassen-neu/rheinisch-deutsches-kaltblut*.md): Koerperbau-Zahlen geschaetzt (Zuchtprogramm nennt nur Worte); Behang mittelstark bis knapp */
  { id: "rdk", name: "Rheinisch-Deutsches Kaltblut", herkunft: "Deutschland (Rheinland)", h: [158, 174],
    text: "Das größte deutsche Kaltblut aus dem Rheinland, auf belgischer Grundlage gezüchtet: mächtig, tief und breit, mit geradem Kopf, kräftigem Hals und mittelstarkem Fesselbehang – ruhig und arbeitswillig, vor allem als Fahr- und Zugpferd. Meist braun oder fuchs, oft mit hellem Langhaar; auffällig ist der Roan („Stichel“). Eine gefährdete Rasse.",
    farben: ["brauner", "dunkelbrauner", "hellbrauner", "fuchs", "hellfuchs", "dunkelfuchs", "rappe", "bayroan", "blueroan", "rotschimmel", "schimmel"],
    k: { nk: 1, len: 1.04, depth: .5, legT: .114, neck: .54, nAng: 56, crest: .08, head: .46, hAng: 56, profile: 0, hw: 1.07, jw: 1.05, muz: 1.02, ear: .092, mane: "lang", maneLen: .2, vol: 1.1, fore: .75, tail: .75, tvol: 1.1, tset: .25, feather: .5, croup: .52, hq: 1.08, eye: .98 } },
  { id: "lewitzer", name: "Lewitzer", herkunft: "Deutschland (Mecklenburg)", h: [130, 148],
    text: "Gescheckt gezüchtetes Reitpony aus Mecklenburg – umgänglich, rittig und robust, ideal für Kinder und kleine Erwachsene.",
    farben: ["braunschecke", "rappschecke", "fuchsschecke", "braunschecke", "fuchsschecke", "brauner", "fuchs", "dfuchs"],
    k: { nk: 0.6, len: .98, depth: .47, legT: .09, neck: .54, nAng: 56, crest: .06, head: .42, hAng: 55, profile: -.1, hw: 1, jw: 1.05, muz: .92, ear: .085, mane: "lang", maneLen: .18, vol: 1, fore: .7, tail: .75, tvol: 1, tset: .3, feather: .1, croup: .45, hq: 1.02, eye: 1.05 } },
  { id: "barockpinto", name: "Barock Pinto", herkunft: "Niederlande", h: [150, 168],
    text: "Gescheckter Barocktyp mit viel Friesenblut – hohe Aufrichtung, üppiges Langhaar und Fesselbehang, meist schwarz-weiß (Tobiano).",
    warnung: "In dieser Rasse kommt selten das Frame-Overo-Gen vor. Werden zwei Träger verpaart, ist jedes vierte Fohlen ein Lethal-White-Fohlen (O/O) und stirbt in den ersten Lebenstagen.",
    farben: ["rappschecke", "rappschecke", "braunschecke", "fuchsschecke", "rappe", "ov_rappe", "sb_rappe", "tg_rappe", "brauner"], farbAnteil: { rappschecke: .45, braunschecke: .12, fuchsschecke: .08, rappe: .1, brauner: .05, ov_rappe: .06, sb_rappe: .06, tg_rappe: .08 },
    k: { nk: 1, len: 1.0, depth: .47, legT: .098, neck: .6, nAng: 62, crest: .08, head: .44, hAng: 60, profile: .1, hw: 1, jw: 1, muz: 1, ear: .105, mane: "lang", maneLen: .34, vol: 1.1, fore: .95, tail: .9, tvol: 1.15, tset: .15, feather: .65, croup: .5, hq: 1, eye: 1 } },
];

// Kopfgröße wie in echt (v438, Dome): Kopflänge (Genick bis Maul) im Verhältnis zur Widerristhöhe je Rasse – Richtwerte aus der Literatur/Zuchtstandards.
// Spiel-Kopflänge k.head = KOPF_REAL × KOPF_STIL (Cartoon-Faktor, für alle Rassen gleich). Bei Änderungen am Körper NUR diese Tabelle/den Faktor anpassen,
// nicht k.head einzeln – so bleiben die Rassen untereinander proportional. Neue Rassen hier mit eintragen.
const KOPF_STIL = 1.2;
const KOPF_REAL = { poa: .385,  mustang: .375,  tennessee: .375, foxtrotter: .365, morgan: .36,  reitpony: .375, orlow: .37, lusitano: .37, selle: .375, kwpn: .37, araber: .35, partbred: .36, partbredde: .36, edelblutpferd: .365, araberpinto: .35, scheckaraber: .35, shagya: .35, angloaraber: .355, tekke: .36, vollblut: .36, traber: .37, franztraber: .37, standardbred: .38, quarter: .36, marwari: .36, trakehner: .365, hannoveraner: .37, holsteiner: .37, oldenburger: .37, andalusier: .37, lipizzaner: .37,
  knabstrupper: .37, appaloosa: .365, paint: .36, lewitzer: .39, barockpinto: .38, noriker: .40, rdk: .40 /* Etappe C: geschätzt, Kaltblutkopf relativ groß */, friese: .38, welshcob: .38, haflinger: .39, edelhaflinger: .38, araberhaflinger: .37, fjord: .39, isi: .39, fell: .39, dales: .39, tinker: .39, shire: .40, clydesdale: .40, shetty: .45, sportpferd: .37, westfale: .37, connemara: .385, welshpony: .37, welsha: .38, welshc: .385 };
RASSEN.forEach(r => { if (KOPF_REAL[r.id]) r.k.head = Math.round(KOPF_REAL[r.id] * KOPF_STIL * 1000) / 1000; });
const rasseById = id => RASSEN.find(r => r.id === id) || (typeof ezrRasse === "function" ? ezrRasse(id) : undefined);   /* eigene Rassen: eigenrasse.js */

// ---------- Hilfsfunktionen ----------
const f = n => (Math.round(n * 10) / 10).toString();
const P = (x, y) => ({ x, y });
const add = (a, b) => P(a.x + b.x, a.y + b.y);
const sub = (a, b) => P(a.x - b.x, a.y - b.y);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mul = (a, s) => P(a.x * s, a.y * s);
const mid = (a, b) => P((a.x + b.x) / 2, (a.y + b.y) / 2);
const norm = a => { const l = Math.hypot(a.x, a.y) || 1; return P(a.x / l, a.y / l); };
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/* FG10 (Dome 14.12.2026): Sooty in 4 Stufen 0-3 (wie SW). opt.russStufe: 0 kein Ruß, 1 leicht, 2 deutlich, 3 stark; ohne Angabe wie bisher (Farbe entscheidet). russK = Deckkraft der Ruß-Schicht. */
/* je Stufe: K Gesamtdeckkraft, T/M obere/mittlere Deckkraft des Verlaufs von oben, D Tiefe (Anteil Körperhöhe), P Stärke der Ringe/Körnung */
const RUSS_STUFE = [null, { K: .34, T: .62, M: .2, D: .5, P: .5 }, { K: .75, T: .85, M: .42, D: .8, P: .85 }, { K: 1, T: .96, M: .5, D: .8, P: 0 }];
/* Varianten je Stufe (opt.russVar 0-2): Tiefe, Hals/Kopf-Anteil, Körnung */
/* Stufe 1 „sehr wenig“ (Fotos Nr 44/48/50, Körperteil-Analyse 14.12.): Ruß nur als weicher Streifen an der Oberlinie, Kopf und Flanke bleiben Grundfarbe. V0 glatter Streifen (Nr 44), V1 Sattelfleck hinter dem Widerrist (Nr 48), V2 weich über Hals und Kruppe (Nr 50). T/M Deckkraft oben/Mitte, D Tiefe, P Körnung, H Kopf, S Sattelfleck */
/* Körperregionen (Dome 14.12.2026, KOERPERREGIONEN.md): Punkte als Anteile der Pferdebox */
const KOERPER_ZONEN = (px => { const o = {}; for (const k in px) o[k] = px[k].map(([x, y]) => [(x - 68) / 1113, (y - 38) / 964]); return o; })({ achsel: [[565, 515], [600, 540], [598, 610], [580, 650], [560, 658], [548, 640], [560, 590]], bauch: [[530, 620], [560, 600], [700, 590], [820, 578], [860, 590], [850, 625], [700, 650], [540, 660]], flanke: [[828, 545], [838, 505], [862, 490], [880, 440], [915, 445], [910, 560], [890, 640], [862, 615], [840, 585]], brust: [[353, 458], [345, 490], [365, 560], [395, 610], [430, 625], [468, 608], [440, 570], [400, 520], [375, 465]], nacken: [[304, 91], [300, 119], [289, 142], [272, 154], [254, 154], [237, 142], [226, 119], [222, 91], [226, 63], [237, 41], [254, 28], [272, 28], [289, 41], [300, 63]] });
const RUSS_S1 = [{ T: .6, M: .16, D: .4, P: 0, H: .8, S: 0, N: .38, Z: 3, L: 0.32 }, { T: .4, M: .1, D: .42, P: 0, H: .53, S: .5, N: .08, A: 1, R: .75, L: 0, Z: 1 }, { T: .42, M: .18, D: .66, P: 0, H: .64, S: 0, N: .25, Z: 1, L: 0.08 }, { T: .14, M: .06, D: .35, P: 0, H: .3, S: 0, N: .08, Z: 3, A: 1, L: 0.1 }, { T: .5, M: .14, D: .5, P: 0, H: .7, S: 0, N: .1, Z: 3, B: 1, L: 0.52 }];
const RUSS_HT = [[1.21, 1.07, .96, 1.11], [1.44, 1.2, 1.02, 1.18], [1.21, .98, .9, 1.03], [1.88, 1.16, 1.01, .92], [1.98, 1.58, 1.31, 1.25]];   /* Kopf-Ruß je Variante und Stufe: Kopf = dunkelste Halsfarbe (Dome 14.12.), per Messung kalibriert */
const RUSS_VAR = [{ d: 1, h: 1, p: 1 }, { d: .78, h: 1.25, p: .8 }, { d: 1.2, h: .85, p: 1.25 }, { d: .9, h: 1, p: .9 }, { d: 1, h: 1, p: 1 }];   /* Variante 4 (Nr 9) und 5 (Nr 26) */
/* Rußung bei Fohlen (Dome 15.12.2026, Recherche RUSSUNG-FOHLEN-RECHERCHE): Neugeborene nie berußt, baut sich mit dem Alter weich auf (Monate: ab 1,5 höchstens Stufe 1, ab 4,5 Stufe 2, ab 12 Stufe 3, ab 24 voll) – Zahlen sind Annahmen, nicht belegt; kein Abnehmen im Alter, keine Jahreszeit */
const russAlterGrenze = mon => mon < 1.5 ? 0 : mon < 4.5 ? 1 : mon < 12 ? 2 : mon < 24 ? 3 : 4;
function russAlterOpt(opt, ff) {
  if (opt.russStufe == null) return opt;
  const mon = opt.russAlter != null ? opt.russAlter : (ff >= 1 ? 0 : ff >= .5 ? 3 : ff > 0 ? 5 : 99), s = Math.min((opt.russInt == null ? 2 : Math.max(0, Math.min(3, opt.russInt | 0))) + 1, russAlterGrenze(mon));
  return s <= 0 ? { ...opt, russStufe: 0 } : { ...opt, russInt: s - 1 };
}
function russStufeFarbe(c, opt) {
  if (opt.russStufe == null || c.grau || c.pattern === "roan") return c;
  if (/^#[0-9a-f]{6}$/i.test(c.body) && parseInt(c.body.slice(1, 3), 16) + parseInt(c.body.slice(3, 5), 16) + parseInt(c.body.slice(5, 7), 16) < 150) return c;   /* Rappe: Ruß wirkt auf Schwarz nicht (Dome 14.12.) */
  const st = Math.max(0, Math.min(3, opt.russStufe | 0)), rotB = !c.points;   /* Dome 15.12.2026: Pferde ohne schwarzes Pigment (Fuchs-Grundlage ee: Fuchs, Palomino, Rotfalbe …) haben keine schwarzen Beine; die Rußzeichnung ist warmes Braun/Dunkelrot, die Beine bleiben in Körperfarbe */
  if (st === 0) { const e = { ...c }; delete e.russ; return e; }
  if (!rotB) { const pb = st === 1 ? mix(c.russ || mix(c.body, "#17100b", .7), "#0a0605", .55) /* Beine werden vom Ruß dunkel (Dome 14.12.): Farbe aus der Rußfarbe, Stärke aus der Stufe */ : (c.points || mix(c.body, "#1b1410", .8)), pi = st === 1 ? (opt.russInt == null ? 2 : Math.max(0, Math.min(3, opt.russInt | 0))) : 2;   /* Beine gehören zur Rußung: Stufe 1-4 heller bis dunkler, Stufe 3 = abgenommen */
    c = { ...c, points: pi === 3 ? mix(pb, "#0a0605", .5) : pi === 2 ? pb : mix(c.body, pb, [.35, .68][pi]) }; }   /* dunkle Beine bei allen Rußfarben wie bei Buckskin und Brauner (Dome 14.12.) */
  const vi = Math.max(0, Math.min(4, (opt.russVar || 0) | 0)), v = RUSS_VAR[vi], S = RUSS_STUFE[st];
  if (st === 1) { const V = RUSS_S1[vi], ei = !!c.russ && !(c.grau > 0) ? 1.6 : (/^#[0-9a-f]{6}$/i.test(c.body) && parseInt(c.body.slice(1, 3), 16) + parseInt(c.body.slice(3, 5), 16) + parseInt(c.body.slice(5, 7), 16) < 270 ? 1.35 : 1), hl = !!c.russ && ei > 1 && vi === 0, ik = [.3, .62, 1, 1.35][opt.russInt == null ? 2 : Math.max(0, Math.min(3, opt.russInt | 0))];   /* Rußung 1 hat 4 Stufen; Stufe 3 (russInt 2) = Dome-abgenommenes Bild */   /* Variante 1 auf Dunkelfuchs: Hals und Kopf etwas heller (Dome 14.12.) */   /* Farben mit eigener dunkler Rußfarbe (Dunkelfuchs, Dunkelbrauner): Stufe 1 kräftiger (Dome 14.12.) */ return { ...c, russ: c.russ ? mix(c.russ, "#000000", ei > 1 ? .3 : 0) : rotB ? mix(c.body, "#4a2010", .6) : mix(c.body, "#17100b", ei > 1 ? .75 : .66), russK: Math.min(1, ik), russI: ik * (vi === 3 ? .55 : 1), russT: Math.min(1, V.T * (hl ? 1.35 : ei) * Math.max(1, ik)), russM: Math.min(1, V.M * ei * Math.max(1, ik) * (ik < 1 ? ik : 1)), russD: V.D, russP: V.P, russH: (hl ? V.H * .86 : V.H) * (1 + (ei - 1) * (ik < 1 ? .5 : ik === 1 ? .8 : .7)) * (ik > 1 ? .92 : 1.1) * Math.max(1, ik) * (opt.russHx != null ? opt.russHx : ((RUSS_HT[vi] || [])[opt.russInt == null ? 2 : Math.max(0, Math.min(3, opt.russInt | 0))] || 1)), russS: V.S, russN: (hl ? V.N * .75 : V.N) * Math.max(1, ik), russZ: V.Z || 0, russB: V.B || 0, russRippe: V.R || 0, russBein: (V.L || 0) + (ik - 1) * .15, russMaul: 1, russAep: V.A || 0 }; }
  return { ...c, russ: c.russ || (rotB ? mix(c.body, "#3a1808", st === 3 ? .78 : .62) : mix(c.body, st === 3 ? "#0e0906" : "#17100b", st === 3 ? .8 : .68)), russK: S.K, russT: Math.min(1, S.T * (st === 3 ? 1 : v.h)), russM: S.M, russD: S.D * v.d, russP: S.P * v.p, russH: v.h };
}
/* Silver (Z): Mähnen-/Schweiftonstufe, vererbte Anlage ex.silA (0-1) – Dome 15.12.2026: so verschieden wie in echt (dunkel-silbrig mit dunklen Wurzeln, Silber, Weißsilber, Flachsgold). Quelle: UC Davis VGL, Wikipedia (Silver dapple), colorgenetics.info, BMC Genetics 2006 (braunes Silver-Morgan-Foto): Aufhellung nur der schwarzen Haare, Spanne von dunkel-silbergrau bis flachsblond. */
const SILBER_IDS = /^(silverbay|windfarben|silverbuckskin|silverbraunfalbe|silvermausfalbe)$/;
const SILBER_STOPS = [[0, "#a39b90"], [.25, "#d6cfc2"], [.5, "#f4efe6"], [.7, "#f0e2bc"], [.88, "#e8c98c"], [1, "#d9a65e"]];
const SILBER_NAMEN = ["Dunkelsilber", "Silber", "Weißsilber", "Flachsgold"];
const silberStufe = t => t < .25 ? 0 : t < .5 ? 1 : t < .75 ? 2 : 3;
const SILBER_K = { silverbay: [[0, "#b5662f"], [.35, "#8a4a2a"], [.7, "#7a5848"], [1, "#5a3626"]], windfarben: [[0, "#958a7c"], [.3, "#705f52"], [.65, "#544b46"], [1, "#403e3e"]] };   /* Fotos Dome 15.12.: Rocky-Mountain-Taupe (Silver Bay) und Grulla-Grau (Windfarben) */   /* Körperton (Anlage silK): Silver Bay von hellem Kupfer bis Schokoladenbraun, Windfarben von Schokolade bis Dunkelgrau (Fotos Dome 15.12.2026) */
const SILBER_B = { silverbay: [[0, "#9a8068"], [.5, "#6b5342"], [1, "#2c231f"]], windfarben: [[0, "#7a685a"], [.5, "#4d4038"], [1, "#2a2523"]] };   /* Beinton (Anlage silB): hell silbrig-braun bis fast schwarz */
const silberRampe = (R, t) => { t = Math.max(0, Math.min(1, t)); let i = 0; while (i < R.length - 2 && t > R[i + 1][0]) i++; const a = R[i], b = R[i + 1]; return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0])); };
function silberFarbe(c, id, t, kT, bT, alter, mixT) {
  if (t == null || !SILBER_IDS.test(id)) return c;
  /* Alter (Quelle horsesandus.com): Fohlen sehr hell mit weißer Mähne, Mähne/Schweif werden mit dem Alter oft dunkler */
  const AT = { fohlen: [.7, .95], jaehrling: [.45, .6], jungpferd: [.1, .25], reif: [-.03, 0], senior: [-.07, 0] }[alter];
  if (AT && alter !== "reif" && alter !== "senior") t = Math.max(t, AT[0]) ; else if (AT) t += AT[0];
  t = Math.max(0, Math.min(1, t)); let i = 0; while (i < SILBER_STOPS.length - 2 && t > SILBER_STOPS[i + 1][0]) i++;
  const a = SILBER_STOPS[i], b = SILBER_STOPS[i + 1], m = mix(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
  const o = { ...c, mane: m, points: c.points };
  if (kT != null && SILBER_K[id]) o.body = silberRampe(SILBER_K[id], kT);
  if (bT != null && SILBER_B[id]) o.points = silberRampe(SILBER_B[id], bT); else if (c.points) o.points = mix(c.points, m, .08 + .1 * t);
  /* dunkle Wurzeln, hellere Spitzen (Silver); bei Flachsgold (hoher Ton) helle Wurzeln wie bei Flachs – Quelle horsesandus.com/what-is-a-silver-horse */
  if (mixT != null && mixT > .3 && alter !== "fohlen") o.silMix = Math.min(1, (mixT - .3) / .7);   /* gemischte Mähne: dunkle und helle Haare (Anlage silM) */
  if (alter === "fohlen") { o.body = mix(o.body, "#e6cdb4", .5); o.points = mix(o.points || o.body, "#d9c3ad", .5); }
  else if (alter === "jaehrling") o.body = mix(o.body, "#e6cdb4", .2);
  const w = Math.max(0, 1 - t / .5); if (w > .05 && alter !== "fohlen") o.silW = mix(m, "#3a2e26", .2 + .5 * w);
  return o;
}
const mix = (a, b, t) => "#" + hexRgb(a).map((v, i) => Math.round(v + (hexRgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");

/* Splashed White nach Sponenberg (Zeichnungen a–i): Farbflächen als Lauflängen (160×122 Pixel, abwechselnd weiß/farbig, Zeichen − 35) und Messpunkte je Bild (Genick, Kehle, Bug, Widerrist, Kruppe, Schweifansatz, Sitzbein, Flanke, Gurtlage, Vorderknie, Vorderhuf, Sprunggelenk, Hinterhuf, Halsvorderkante 1/3 und 2/3, Mähnenkamm Mitte; Bug und Halskante aus dem Umriss gemessen) */
const SPLASH_SPON = { m: {"a":"#}#EG}#EG}#EG}#EG}#EG}#EG}#FF}#L@}#L@}#M?}#Q;}#Q;}#Q;}#Q;}#Q;}#Q;}#Q;}#R:}#S9}#S9}#S9}#R:}#Q;}#Q;}#O=}#N>}#M?}#L@}#C)&@}#BJ}#BJ}#BJ}#BJ}#CI}#CI}#CI}#DH}#DH}#DH}#EG}#EG}#EG}#FF}#FF}#GE}#GE}#HD}#IC}#JB}#KA}#KA}#LQ}#<P}#=>}#O=}#O=}#O=S+r<S+s;S+s;T*s;T*t:U)t:V(t:V(;,S:W';,T9W';,T9X&;,U8X&;,U8Y%;'Z8Y%;&\\7Z$;%]7s$^7}#V6}#V6}#V6}#WC}#JB}#KC}#JC}#ID}#W<}#P<}#P<I;.}#'(U.}#(&V-}#)&V)}#-&>@}#.&>?}#M?}#M?}#M?}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#@","b":"#s,M@s,M@s,M@s,M@s,M@s,M@s,W6s,V7s,U8s,U8s,}#`,}#`,}#`,W6s,V7s,U8s,U8s,U8s,U8s,T9s,T9s,S:s,P=s,P=s,P=s,P=s,P=s,O>s,HE}#EG}#DH}#DH}#DH}#DH}#DH}#CI}#@L}#@L}#@L}#@L}#@L}#@L}#@L}#@L}#@L}#@L}#@L}#P<}#P<}#Q;}#R:}#S9}#T8}#UQ}#<S}#:T}#8U}#7V;(tV9-qU9-qV8-+-_V8-*3ZV9,*5YV8,*5YV9+*5YV:**5($TU:**5&&TU;)*5%'.{;)*5$(.{<(*;-|<(*;-|='*@'}>&*}#D>&*}#H;%*}#H<$*}#HD}#HD}#H&;)}#H&<(}#H&='}#H&='}#G'='}#G'>&}#G'?$}#I&}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#R","c":"#s)OAs)OAs)OAs)OAs)OAs)OAs)OAs)OAs)P@s)P@s)Q?s)Q?s)R>s)S=s)S=s)S=s)R>s)R>s)Q?s)Q?s)Q?s)Q?s)P@s)NBs)MCs)MCs)LDs)KEs)KEs)KEs)KEs)KE}#FF}#FF}#FF}#FF}#FF}#FF}#KA}#KA}#KA}#L@}#LY}#3Z}#3Z}#2Z}#3Y}#3Y}#4X}#4X}#5W}#5W}#6V}#7U}#8T}#9T}#9S}#:R}#:R}#;Q}#;Q}#;S<(Us:-Qt:-Pv9-Pv,(,,Pw+(,,;+0w+(-+;+/y*(.*8.-{*(.*8.+}#$()/)8.)}#&'*/)8.)}#C8.)}#C8.)}#C8.&}#F8.&}#F8.&}#F8}#T8}#T7}#U6}#W4}#X3}#Z0}#]-}#_,}#`*}#c'}#f%}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#s","d":"#}#IC}#IC}#IC}#IC}#IC}#IC}#JB}#KA}#Q;}#Q;}#R:}#T8}#T8}#T8}#E),8}#E**9}#DH}#DH}#DH}#DH}#DH}#CI}#BJ}#AK}#?M}#>N}#<P}#<P}#;Q}#;Q}#:R}#:R}#:R}#:R}#9S}#9S}#7U}#6V}#5W}#4X}#4X}#4X}#4X}#4X}#5W}#9S}#=O}#M?}#N>}#N>}#O=?*1-o<?+.1n;?+-6k:?,*<h9?Mh8?M4*P8?M2,P8?M2-PM(O1-Q}1.P}#$/0P}#<P}#<Pc&SQ`-NQ`.JT_/JU^0HV^0HW\\1HW\\2GW[4FXZ5EXZ6DXY7DYW9CZV9CZU;GUU;GVT<FYQ<FaJ<EaJ<EaJ=DaJ>CaK=}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#;","e":"#r*F*%Ar*F*%Ar*F*%Ar*F*%Ar*F*%Ar*F*%Ar*F*&@r*F*,:r*F*-9r*F*}#8*F*}#8*F*}#8*H(/7r*H+(;r*HHr*GIr*FJr*EKr*DLr*CMr*?Qr*>Rr*<Tr*;Ur*:Vr*9Wr*8Xr*7Yr*6Z}#-_}#-_}#-_}#-_}#-_i/5_h05_h14_g34^g34^S(153^R*/80_Q+)>0_PM0_PM0_PN-aP}#<P}#<P}#<P}#S9}#S:}#W5}#W5}#W5}#W5}#W5}#W5}#W5}#Y3}#Z1}#[0}#].}#^-}#`+}#a*}#c)}#c)}#c(}#d(}#d(}#d(}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#$","f":"#`0TH`0TH`0TH`0TH`0TH`0TH`0TH`0TH`0TH`0TH`0TH`0TH`0TH`0TH`0TH`0TH`0SI`0SI`0RJ`0QK`0OM`0NN`0LP`0KQ`0KQ`0JR`0JR`0JR`0JR`0JR`0JR`0JR_1IS^2IS^3HS^4GS]5GS\\6GS\\6HR\\6HR\\6HR\\7FS\\7FS\\7ET7(C7ET7(B8ET7(B8ET7)A7FT7)@8Fn@8V_>9W^=:W`9<X_8=Y`)JZ}#3Z}#3Z}#4X}#52(D}#5/,B}#7+}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#5","g":"#a<Q>a<Q>a<Q>a<Q>a<Q>a<Q>a<Q>a<W8a<W8a<W8a<X7a<X7a<X7a<X7a<W8a<V9a<V9a<V9a<V9a<V9a<V9a<W8a<X7a<Y6`=Z5`=Z5`=M(+5`>K)+5_?I,*5^@H/(5]BG/'6\\CG/'6[FD0'6YJA1'6WZ22'6S^13'6Pa04'6Nc04'6Md04'6Le/5'6Le/5'6Kf.6'6Kf.6'6Kf/5'6Kf04'P1f=''P1g=&'P1h=%'Q0h*8'Q0j'9'Q0}#+&Q/}#-%Q/}#.$Q.}#^.}#_,}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#b","h":"#m-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(2Pm-.(3Om-.(3Om-.(3Om-.(3Om-.(2Pm-.(1Qm-.(0Rm-.*,Tm-.*+Um-.-&Wm-.dm-0bm-0bm-0bm-0b}#)c}#)c}#(}#&'*)0Hd@DCe@DCe@DBf?EBf?EAg?F@g>H>h>J;i>L8j>N5k>S.m=}#O=}#O=}#O=}#O=}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#1","i":"#XFN@XFN@XFN@XFN@XFN@XFN@XFN@XFN@XFN@XFN@XFN@XFN@XFN@XFN@XFN@XFKCXFHFXFDJXFCKXFBLXFAMXFAMXF@NXF>PXF8VXF6XXF3[WG2\\UI1]QN/^NQ/^MS-_MT+`MU)aL}#\\.}#^+}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#O"}, p: {"a":[[127,10],[122,28],[110,50],[92,26],[40,23],[22,30],[17,45],[48,58],[90,65],[96,90],[102,112],[35,85],[40,112],[119,35],[114,43],[110,11],[147,37]],"b":[[137,10],[128,30],[121,45],[95,28],[47,24],[30,32],[25,50],[55,60],[97,66],[104,90],[108,112],[45,85],[50,112],[127,35],[125,40],[116,13],[156,36]],"c":[[137,12],[128,32],[120,48],[92,31],[47,27],[28,38],[26,52],[52,63],[95,68],[102,92],[108,117],[42,90],[48,117],[127,37],[124,43],[115,15],[156,38]],"d":[[137,10],[126,26],[119,45],[85,29],[45,25],[25,33],[20,55],[50,60],[95,67],[100,92],[106,114],[40,85],[45,114],[125,32],[123,39],[111,13],[154,36]],"e":[[137,9],[126,22],[120,45],[85,30],[50,24],[25,40],[22,50],[55,58],[95,65],[98,90],[106,113],[35,85],[45,113],[125,30],[124,37],[111,13],[153,37]],"f":[[130,10],[122,22],[117,42],[78,30],[45,26],[20,38],[16,48],[45,60],[90,68],[95,90],[100,115],[28,85],[37,115],[121,29],[121,35],[104,17],[148,38]],"g":[[137,7],[128,20],[123,42],[88,28],[45,23],[25,33],[22,45],[52,57],[98,64],[98,88],[106,113],[35,85],[45,112],[127,27],[127,35],[113,13],[156,35]],"h":[[135,12],[127,25],[121,45],[92,32],[50,30],[25,40],[20,52],[52,62],[97,70],[95,92],[102,119],[32,90],[42,119],[126,32],[126,38],[114,16],[154,40]],"i":[[138,8],[130,25],[123,45],[95,29],[48,25],[28,35],[25,45],[53,58],[100,65],[98,90],[106,114],[35,87],[45,113],[129,32],[127,38],[117,13],[155,38]]} };
/* Splash-Foto-Vorlagen (Dome 12.12.2026, FG9c): 22 Fotos als Splash-Vorlagen – Maske (Lauflängen, Zeichen − 35), Messpunkte p, ferne Beine p2/pf, Korrekturen spiel/kopf/beine, Ohr/Genick/Schopf/Schweif; Stufe nach Weißanteil am Spielpferd (27/50/75 %). Quelle: notizen/fell-genetik/foto-entwurf/masken */
const SPLASH_FOTO = {"10":{"w":474,"h":474,"m":"+}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#G}#q}#}#}#G}#q}#}#}#G}#q}#}#}#G}#q}#}#}#F}#r}#}#}#E}#s}#}#}#E}#s}#}#}#D}#t}#}#}#B}#v}#}#}#A}#w}#}#}#@}#x}#}#}#@}#x}#}#}#@}#x}#}#}#?}#y}#}#}#?}#y}#}#}#>}#z}#}#}#>}#z}#}#}#>}#z}#}#}#>}#z}#}#}#?}#y}#}#}#?}#y}#}#}#?}#y}#}#}#@}#x}#}#}#@}#x}#}#}#@}#x}#}#}#A}#w}#}#}#A}#w}#}#}#A}#w}#}#}#A}#w}#}#}#@}#x}#}#}#?}#y}#}#}#?}#y}#}#}#?}#y}#}#}#@}#x}#}#}#@}#x}#}#}#@}#x}#}#}#@}#x}#}#}#@}#x}#}#}#?}#y}#}#}#?}#y}#}#}#?}#y}#}#}#?}#y}#}#}#>}#z}#}#}#>}#z}#}#}#>}#z}#}#}#=}#{}#}#}#=}#{}#}#\\'Z}#{}#}#\\'Z}#{}#}#[(Z}#{}#}#Z*Y}#{}#}#Y,X}#{}#}#X.W}#{}#}#W0V}#{}#}#V2U}#{}#}#V3U}#z}#}#U5T}#z}#}#T6T}#z}#}#S7T}#z}#}#R8T}#z}#}#R9T}#y}#}#Q:T}#y}#}#Q;S}#y}#}#P<S}#y}#-8}#1<T}#x}#-8}#0=T}#y}#,8}#0>S}#y}#$B}#-?S}#y}#$B}#-?S}#y}#$B}#,AR}#y}#$B}#,BQ}#y}#$B}#+DP}#y}#$B}#*FO}#y}#$B}#*FN}#z}#$B}#)HL}#{}#$B}#(JK}#{}#$B}#(LH}#|}#$E}#$NE}#}#$}#$E}PB}#}#&}#$E|R@}#}#(}E{T;}#}#,}EzV4}#}#2}ExY1}#}#4}Ew[-}#}#7}Ev}#}#z}Ev}#}#z}Eu}#}#{}Eu}#}#{}Et}#}#|}Es}#}#}}Es}#}#}}E8'Y}#}#}#$}E5*X}#}#}#%}E2-W}#}#}#&}E/0W}#}#}#&}E,3W}#}#}#&}E)6W}#}#}#&}^W}#}#}#&}^W}#}#}#&}^X}#}#}#%}^X}#}#}#%}^X}#}#}#%}^Y}#}#}#$}^Z}#}#}}^Z}#}#}}^Z}#}#}}^Z}#}#}}^Z}#}#}}^Y}#}#}#$|_Y}#}#}#$|_Y}#}#}#$|_Y}#}#}#$|}#}#}#}#<{}#}#}#P`-{}#}#%(}#I`-z}#}#$*}#I`-z}#z.}#I`-z}#y/}#J_-z}#w1}#J_*}}#w1}#J}#='G}#x1}#J}#;)G}#x1}#K}#8+G}#x1}#K}#5.G}#x1}#L}#4.F}#y1}#}#,T.F}#y1}#}#,T.F}#y1}#}#,T.F}#y1}#}#,T.F}#y1}#}#,T.F}#y1}#}#,T.E}#z1}#}#,T.E}#z1}#}#,T.E}#z1}#}#,T.E}#z1}#}#,TE.}#z1}#}#,TE.}#z1}#}#,T}#}#M1}#}#,T}#}#M0}#}#-T}#}#M0}#}#-T}#}#M0}#}#-T}#}#M/}#}#.T}#}#M.}#}#/T}#}#M-}#}#0<//}#}#M,}#}#1</0}#}#L,}#}#1<0/}#}#L+}#}#2<1.}#}#L*}#}#32&*1.}#}#L)}#}#41()2-}#}#L)}#}#41()2-}#}#L)}#}#}#}#}#5(}#}#}#}#}#6(}#}#}#}#}#6(}#}#}#}#}#6'}#}#}#}#}#7'}#}#}#}#}#7'}#}#}#}#}#7&}#}#}#}#}#8&}#}#}#}#}#8%}#}#}#}#}#9%}#}#}#}#}#9%}#}#}#}#}#9$}#}#}#}#}#:$}#}#}#}#}#:$}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#i","p":[[35,250],[70,290],[122,240],[190,122],[340,122],[400,145],[418,210],[360,240],[185,250],[97,336],[72,372],[347,298],[295,372],[88,268],[108,242],[95,165],[18,347]],"spiel":[[1,[[-21.7,-124.4],[-7.2,-124.4],[-7.2,-115.7],[-10.1,-110],[-13,-102.7],[-15.9,-89.7],[-21.7,-89.7]]],[1,[[-21.7,-117.9],[-6.9,-117.9],[-7.2,-116.3],[-10.7,-108.5],[-14.2,-100.5],[-15.9,-93.3],[-21.7,-89.7]]],[1,[[-29.7,-108.5],[-17.3,-108.5],[-17.3,-92.6],[-29.7,-92.6]]],[1,[[-14.5,-116.9],[-3.2,-116.9],[-4,-111.7],[-7.2,-106.3],[-9.4,-99.5],[-14.5,-97.6]]]],"ohr":false,"schweif":0},"11":{"w":474,"h":362,"m":"}#}#s}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#-}#}#}#}#1}#,}#}#}#}#2}#,}#}#}#}#2}#+}#}#}#}#3}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#)}#}#}#}#5}#)}#}#}#}#5}#)}#}#}#}#5}#(}#}#}#}#6}#(}#}#}#}#6}#'}#}#}#}#7}#&}#}#}#}#8}#&}#}#}#}#8}#%}#}#}#}#9}#%}#}#}#}#9}#%}#}#}#}#9}#$}#}#}#}#:}#$}#}#}#}#:}#$}#}#}#}#:}#$}#}#}#}#:}#$}#}#}#}#:}#$}#}#}#}#:}}#}#}#}#;}}#}#}#}#;|}#}#}#}#<{}#}#}#}#={}#}#}#}#={}#}#}#}#=z}#}#}#}#>z}#}#}#}#Bu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Bv}#}#}#}#Bu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#?y}#}#}#}#>z}#}#}#}#={}#}#}#}#<|}#}#}#}#<|}#}#}#}#<|}#}#}#}#<|}#}#}#}#<|}#}#}#}#<|}#}#}#}#;}}#}#}#}#;}}#}#}#}#9}#%}#}#}#}#8}#&}#}#}#}#6}#(}#}#}#}#5}#)}#}#}#}#5}#)}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#*}#}#}#}#4}#/}#}#}#}#/}#0}#}#}#}#.}#0}#}#}#}#.}#1}#}#}#}#-}#2}#}#}#}#,}#2}#}#}#}#,}#2}#}#}#}#+}#4}#}#}#}#*}#4}#}#}#}#*}#4}#}#}#}#*}#4}#}#}#}#*}#4}#}#}#}#*}#5}#}#}#}#)}#5}#}#}#}#)}#5}#}#}#}#)}#5}#}#}#}#*}#4}#}#}#}#*}#4}#}#}#}#*}#4}#}#}#}#*}#5}#}#}#}#)}#;}#}#}#}}#;}#}#}#}}#;}#}#}#}}#;}#}#}#}}#;}#}#}#|}#<}#}#}#{}#=}#}#}#{}#=}#}#}#{}#=}#}#}#{}#=}#}#}#{}#=}#}#}#{}#=}#}#}#{}#=}#}#}#|}#<}#}#}#|}#<}#}#}#}}#;}#}#}#}}#;}#}#}#}#$}#:}#}#}#}#%}#9}#}#}#}#&}#8}#}#}#}#'}#?}#}#}#y}#?}#}#}#y}#?}#}#}#y}#?}#}#}#y}#?}#}#}#z}#>}#}#}#z}#>}#}#}#{}#=}#}#}#{}#=}#}#}#{{}#}#}#}#>z}#}#}#}#?y}#}#}#}#?y}#}#}#}#@x}#}#}#}#@x}#}#}#}#Aw}#}#}#}#Bv}#}#}#}#Bv}#}#}#}#Bv}#}#}#}#Bv}#}#}#}#Bv}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Dt}#}#}#}#Es}#}#}#}#Fr}#}#}#}#Io}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Qg}#}#}#}#Qg}#}#}#}#Qg}#}#}#}#Qg}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Se}#}#}#}#Se}#}#}#}#Se}#}#}#}#Td}#}#}#}#Td}#}#}#}#Uc}#}#}#}#Vb}#}#}#}#Wa}#}#}#}#Wa}#}#}#}#X`}#}#}#}#Z^}#}#}#}#\\\\}#}#}#}#_Y}#}#}#}#aW}#}#}#}#bV}#}#}#}#cU}#}#}#}#dT}#}#}#}#dT}#}#}#}#dT}#}#}#}#dT}#}#}#}#dT}#}#}#}#dT}#}#}#}#dT}#}#}#}#cU}#}#}#}#cU}#}#}#}#bT}#}#}#}#dR}#}#}#}#fQ}#}#}#}#eR}#}#}#}#eS}#}#}#}#cT}#}#}#}#cU}#}#}#}#cT}#}#}#}#cU}#}#}#}#aW}#}#}#}#`X}#}#}#}#^Z}#}#}#}#][}#}#}#}#\\[}#}#}#}#][}#}#}#}#[]}#}#}#}#Z^}#}#}#}#X`}#}#}#}#Wa}#}#}#}#Va}#}#}#}#Uc}#}#}#}#Uc}#}#}#}#Td}#}#}#}#Rf}#}#}#}#Qg}#}#}#}#Ph}#}#}#}#Ni}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Ll}#}#}#}#Km}#}#}#}#Jn}#}#}#}#Hp}#}#}#}#Gq}#}#}#}#Es}#}#}#}#Es}#}#}#}#Dt}#}#}#}#Ct}#}#}#}#Cu}#}#}#}#Av}#}#}#}#Av}#}#}#}#Au}#}#}#}#Br}#}#}#}#Dn}#}#}#}#In}#}#}#}#In}#}#}#}#In}#}#}#}#Hp}#}#}#}#Gp}#}#}#}#Gq}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#M","p":[[435,55],[405,125],[385,165],[275,52],[150,50],[68,130],[65,190],[130,180],[295,200],[315,265],[318,361],[80,255],[88,361],[398,137],[392,152],[350,35],[435,198]],"p2":[[322,345],[320,358],[95,255],[100,355]],"pf":[[435,55],[405,125],[385,165],[275,52],[150,50],[68,130],[65,190],[130,180],[360,190],[315,265],[318,361],[80,255],[88,361],[398,137],[392,152],[350,35],[435,198]],"ohr":true,"schweif":0},"12":{"w":474,"h":316,"m":"#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#a(}#}#}#}#Rn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn&'}#}#}#}#Cv}#}#}#}#Bw}#}#}#}#Aw}#}#}#}#Aw}#}#}#}#Av}#}#}#}#Bu}#}#}#}#Ct}#}#}#}#Ds}#}#}#}#Es}#}#}#}#Er}#}#}#}#Fr}#}#}#}#Fq}#}#}#}#Go}#}#}#}#Io}#}#}#}#In}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jm}#}#}#}#Km}#}#}#}#Km}#}#}#}#Kk}#}#}#}#Mk}#}#}#}#Mj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Ni}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oj}#}#}#}#Nk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mj}#}#u'}#Rj}#}#o0}#Oi}#}#C'I3}#Oi}#}#C'I6}#Ld}#}#H'F<}#Id}#}#H*@B}#Fd}#}#E-@E}#Cd}#}#E-=K}#@d}#}#E0:K}#@d}#}#E07N}#@a}#}#H0.W}#@a}#}#Er}#@a}#}#ErI}#X}#}#ErI}#X}#}#ErI}#X}#}#BuH}#Z}#}#AxE}#Z}#}#>{E}#`}#}#8{E}#`}#}#5}#$D}#J&7}#}#2}#'D}#J+2}#}#2}#'D}#J,1}#q*4}#*C}#K,1}#q6(}#*B}#J.1}#n}#EB}#J.1}#n}#EB}#J.1}#n}#EA}#K.1}#n}#EA}#K.1}#k}#H?}#M.1}#j}#I?}#M.1}#h}#K>}#N.1}#g}#L>}#N.1}#f}#M=}#O.1}#e}#N=}#O.1}#d}#O<}#P.1}#d}#O<}#P.1}#c}#P<}#P.1}#c}#P;}#Q.1}#b}#Q:}#R.1}#a}#R:}#R.1}#a}#V5}#S.1}#a}#Z0}#T.1}#a}#\\,}#V.1}#a}#}#}#>.1}#b}#}#}#=.1}#b}#}#}#=.1}#b}#}#}#=.1}#b}#}#}#=.1}#b}#}#}#=.1}#b}#}#}#=.1}#c}#}#}#<.1}#d}#}#}#;.1}#f}#}#}#9.1}#g}#}#}#8.1}#i}#}#}#6.1}#j}#}#}#5.1}#l}#}#}#3.1}#m}#}#}#2.1}#o}#}#}#0.1}#p}#}#}#/.1}#q}#}#}#..1}#r}#}#}#-.1}#s}#}#}#,.1}#s}#}#}#,.1}#t}#}#}#+.1}#u}#}#}#*.1}#v}#}#}#).1}#M'I}#}#}#(.1}#M(I}#}#}#'.1}#M*H}#}#}#&.1}#M}#}#}#R.1}#M}#}#}#R.1}#M}#}#}#R.1}#M}#}#}#R.1}#M}#}#}#R.1}#M}#}#}#R.1}#N}#}#}#Q.1}#N}#}#}#Q.1}#N}#}#}#Q.1}#O}#}#}#P.1}#O}#}#}#P.1}#O}#}#}#P.1}#O}#}#}#P.1}#P}#}#}#O.1}#P}#}#}#O.1}#P}#}#}#O.1}#P}#}#}#O.1}#P}#}#}#O.1}#O}#}#}#P.1}#O}#}#}#P.1}#M}#}#}#R.1}#M}#}#}#R.1}#M}#}#}#R.1@}#}#}#}#_.1@}#}#}#}#_.1?}#}#}#}#`.1?}#}#}#}#`.1>}#}#}#}#a.1>}#}#}#}#a.1=}#}#}#}#b.1=}#}#}#}#b.1<}#}#}#}#c.1<}#}#}#}#c.1;}#}#}#}#d.1;}#}#}#}#d.1:}#}#}#}#e.1:}#}#}#}#e.19}#}#}#}#f.19}#}#}#}#f.18}#}#}#}#g.17}#}#}#}#h.17}#}#}#}#h.16}#}#}#}#i.16}#}#}#}#i.15}#}#}#}#j.15}#}#}#}#j.14}#}#}#}#k.14}#}#}#}#k.13}#}#}#}#l.13}#}#}#}#l.12}#}#}#}#m.12}#}#}#}#m.11}#}#}#}#n.11}#}#}#}#n.10}#}#}#}#o.10}#}#}#}#o.1/}#}#}#}#p.1/}#}#}#}#p.1.}#}#}#}#q.1-}#}#}#}#r.1-}#}#}#}#r.1,}#}#}#}#s.1+}#}#}#}#t.1*}#}#}#}#u.1*}#}#}#}#u.1)}#}#}#}#v.1(}#}#}#}#w.1'}#}#}#}#x.1'}#}#}#}#x.1&}#}#}#}#y.1%}#}#}#}#z.1$}#}#}#}#{.1$}#}#}#}#{.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#}#0.}#}#}#}#^","p":[[80,60],[98,110],[168,152],[230,58],[330,56],[385,70],[395,145],[335,152],[225,168],[217,193],[218,270],[385,195],[375,272],[123,127],[145,142],[150,58],[38,138]],"p2":[[192,214],[200,270],[378,195],[378,272]],"pf":[[80,60],[98,110],[168,152],[230,58],[330,56],[385,70],[395,145],[335,152],[200,160],[217,193],[218,270],[385,195],[375,272],[123,127],[145,142],[150,58],[38,138]],"spiel":[[1,[[16.7,-34.6],[22.5,-34.6],[22.5,-21.6],[16.7,-21.6]]],[1,[[13.1,-36.1],[21.8,-36.1],[21.8,-23.1],[10.9,-23.1],[10.9,-30.3]]],[0,[[60.9,-69.4],[69.5,-72.3],[73.9,-72.3],[76.1,-69.4],[74.6,-57.8],[72.4,-56.4],[71,-60.7],[68.1,-65.1],[65.2,-65.1],[62.3,-62.2],[60.1,-63.6]]]],"ohr":false,"schweif":1},"13":{"w":474,"h":268,"m":"#}#C6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(6}#}#}#}#}#(7}#}#}#}#}#';}#}#}#}#}>}#}#}#}#zB}#}#}#}#vF}#}#}#}#rJ}#}#}#}#mO}#}#}#}#iT}#}#}#}#dU}#}#}#}#cW}#}#}#}#aY}#}#}#}#_[}#}#}#}#]]}#}#}#}#[`}#n4}#}#Ve}#f8}#}#Ug}#Vi}#}#2j}#Si}#}#3l}#Pi}#}#3t}#Hi}#}#3}}#?i}#}#3}#%}#=}#Y}#C}#'}#;}#Y}#C}#(}#:}#Y}#C}#(}#:}#Y}#C}#)}#9}#Y}#C}#)}#9}#Y}#C}#)}#9}#Y}#C}#)}#8}#Z}#B}#*}#8}#Z}#B}#*}#7}#[}#B}#*}#6}#\\}#C}#*}#4}#]}#C}#*}#4}#]}#C}#+}#1}#_}#D}#*}#1}#_}#D}#,}#/}#_}#D}#.}#-}#_}#D}#0}#+}#_}#D}#2\\'E}#`}#D}#2[+A}#a}#D}#3Y,A}#a}#D}#3Y-?}#b}#D}#4X-&'8}#b}#D}#5V58}#b}#D}#6U5+&,}#c}#D}#7T}#}#/}#E}#6T}#}#/}#F}#6S}#}#/}#G}#5S}#}#/}#G}#6R}#}#/}#G}#6Q}#}#0}#G}#7P}#}#0}#F}#9O}#}#0}#E}#<L}#}#1}#E}#=K}#}#1}#E}#=K}#}#1}#E}#=J}#}#2}#E}#=J}#}#2}#E}#=I}#}#3}#E}#=I}#}#3}#E}#=I}#}#3}#E}#=I}#}#3}#E}#?F}#}#4}#E}#@E}#}#4}#E}#AC}#}#5}#E}#AC}#}#5}#E}#CA}#}#5}#D}#E?}#}#6}#D}#G=}#}#6}#D}#K8}#}#7}#D}#M5}#}#8}#D}#N3}#}#9}#B}#}#}#v}#A}#}#}#w}#A}#}#}#w}#>}#}#}#z}#>}#}#}#z}#>}#}#}#z}#>J&,&}#}#}#D}#>J&,&}#}#}#D}#>J&+(}#}#}#C}#?I&(+}#}#}#C}#?;**3}#}#}#C}#@9+)4}#}#}#C}#A7/&4}#}#}#C}#A6F}#}#}#A}#B4G}#}#}#A}#B3J}#}#}#?}#B2L}#}#}#>}#B1M}#}#}#>}#B0N}#}#}#>}#A0Q}#}#}#<}#A.S}#}#}#<}#A)X}#}#}#<}#B(X}#}#}#<}#B([}#}#}#9}#B(]}#}#}#7}#B(^}#}#}#6}#A(`}#}#}#5}#@(c}#}#}#3}#@'d}#}#}#3}#@&e}#}#}#3}#@&?}#}#}#Y}#_}#}#}#Y}#_}#}#}#Y}#_}#}#}#Y}#_}#}#}#Y}#_}#}#}#Y}#_}#}#}#Y}#_}#}#}#Y}#_}#}#}#Y}#;&D}#}#}#Y}#:'D}#}#}#Y}#9(D}#}#}#Y}#9)C}#}#}#Y}#9)C}#}#}#Y}#9*B}#}#}#Y}#8+B}#}#}#Y}#8,A}#}#}#Y}#8,A}#}#}#Y}#50@}#}#}#Y}#41@}#}#}#Y}#.7@}#}#}#Y}#,:?}#}#}#Y}#,:?}#}#}#Y}#,:?}#}#}#Y}#+;?}#}#}#}#}#8&}#}#}#}#}#8&}#}#}#}#}#9%}#}#}#}#}#:$}#}#}#}#}#:$}#}#}#}#}#:$}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#k","p":[[413,43],[380,92],[320,118],[268,40],[125,33],[77,52],[75,125],[130,122],[260,145],[280,195],[297,260],[98,200],[128,258],[360,100],[340,109],[320,35],[435,122]],"p2":[[259,204],[254,264],[80,193],[78,265]],"ohr":true,"genick":"dunkel","schweif":1},"14":{"w":474,"h":358,"m":"}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#{}#}#}#=}#|}#}#}#<}#}}#}#/+}#'}#}}#}#.,}#'}#}}#}#--}#'}#{}#}#/-}#'}#y}#}#0.}#'}#y}#}#0.}#'}#y}#}#//}#'}#w}#}#1/}#'}#u}#}#3/}#'}#u}#}#20}#'}#t}#}#28z}#s}#}#1;y}#q}#}#2<y}#o}#}#3>x}#m}#}#4?}#}#d&}#}#4A}#}#}#}#vC}#}#}#}#tG}#}#}#}#q}#=}#}#}#y}#?}#}#}#y}#?}#}#}#y}#?}#}#}#r'&}#?}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#d}#T}#}#}#c}#U}#}#}#c}#U}#}#}#c}#U}#}#}#b}#V}#}#}#b}#V}#}#}#b}#V}#}#}#a}#W}#}#}#a}#W}#}#}#a}#W}#}#}#a}#W}#}#}#`}#X}#}#}#`}#X}#}#}#_}#Y}#}#}#^}#Z}#}#}#^}#Z}#}#}#^}#Z}#}#}#^}#Z}#}#}#^}#Z}#}#D'}#8}#[}#}#C(}#8}#[}#}#C(}#7}#\\}#}#B)}#7}#\\}#}#B*}#5}#]}#}#A+}#3}#_}#}#A+}#2}#`}#}#@,}#1}#a}#}#?.}#0}#a}#}#?.N}#}#C}#}#?/M}#}#C}#}&2BD}#}#C}#|'2BD}#}#C}#u.2BD}#}#C}#t/2BD}#}#C}#t/2BD}#}#C}#s02BD}#}#C}#r12BD}#}#C}#q31BD}#}#C}#q31BD}#}#C}#q31BD}#}#C}#q31BD}#}#C}#p41BD}#}#C}#p41BD}#}#C}#p41BD}#}#C}#p41BD}#}#C}#p41DB}#}#C}#p4,IB}#}#C}#p4,M>}#}#C}#p4,O<}#}#C}#o4-P;}#}#C}#o4-R9}#}#C}#o4-R9}#}#C}#o4-S8}#}#C}#o33N8}#}#C}#m53O7}#}#C}#j83P6}#}#C}#i84Q3}#}#E}#i75T/}#}#F}#g95U,}#}#H}#f:5V+}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#$","p":[[415,82],[385,130],[345,172],[305,62],[190,73],[172,80],[150,150],[200,160],[282,185],[302,257],[307,318],[147,240],[140,308],[372,144],[358,158],[360,68],[435,178]],"ohr":"R","genick":"dunkel","schweif":0},"15":{"w":474,"h":355,"m":"#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#hm?\\}#}#}#Pn>\\}#}#}#Pn>\\}#}#}#Po=\\}#}#}#Po=\\}#}#}#Po<]}#}#}#Pp;]}#}#}#Pq9^}#}#}#Iy8^}#}#}#Hz8^}#}#}#H{3b}#}#}#H|2b}#}#}#H|2b}#}#}#I|3`}#}#}#I|4_}#}#}#J{4_}#}#}#Kz((*_}#}#}#K}#,(_}#}#}#&'E}#l}#}#}#%(F}#k}#}#S'J)F}#k}#}#R*H)2&4}#k}#}#Q,G)2'3}#k}#}#P-H(/+2}#k}#}#O/G(,/1}#k}#}#N0H',/1}#k}#}#K4G(+/1j(y}#}#D<G(*/1j)x}#}#>BG(*/1j)x}#}#<DG)).1k)x}#}#;E?1),3k)x}#}#:G=2)+4k*w}#}#9H<3)(7k*w}#v&=H:5)(7k*w}#v)9J95Cj*w}#u-5L5.')Cj*w}#s03N4.'(Dj*w}#s01Q3.''Ej*w}#s1-T5*Oj*w}#sl6)Pi*w}#qn7'QO4,*w}#po8&QO4,*w}#d&+pjN4,*w}#c))pjM5,*w}#c)(riL6,*w}#b+&siJ8,*w}#b+&ugE=,*w}#b+&vgA@,*w}#;'F}#)e?B,*w}#:(E}#+d>C,*w}#8*C}#.c=D,*w}#5-B}#/c<E,*w}#4.A}#2a;F,*w}#3/@}#3a:G,*w}#3/@}#3a9H,*w}#3/?}#4a8I,*w}#3-@}#5b5K,*}#?j-?}#7b5K,*}#?j,@}#6c4L,*}#?X'1,?}#7c4L,*}#?W(1,?}#7c4L,*}#?W(164}#8c4L,*}#?W(16('+}#8b5L,*}#?W(17&))}#9]:L,*}#?W(0C'}#8^:L,*}#@V(0D&}#8^:L,*}#@U)/}#]^:L,*}#@U(/}#]_:L,*}#@U(.}#^_:L,*}#@T)-}#__:L,*}#AS),}#`_:L,*}#AR*+}#a_:L,*}#AR+),,}#P_:L,*}#AR+(+/}#O_:L,*}#AR+()3}#N_9L,*}#BT')'7}#M^9L,*}#Bw}#N\\9L,*}#By}#NZ9L,*}#Cx}#OY9L,*}#Cy}#NY9L,*}#Cy}#NX:L,*}#Cz}#MX:L,*}#C{}#LX:L,*}#?}#%}#LX:L,*w}#G}#LV<L,*w}#G}#LU=L,*w}#H}#JTAJ,*w}#H}#JSBJ,*w}#H}#ITBJ,*w}#I}#HSEH,*w}#J}#GRFH,*w}#J}#GQJE,*w}#J}#GQJE,*w}#J}#GPKE,*w}#J''}#?PMC,*w}#J'(}#>PP@,*w}#J'+}#;PP@,*w}#J',}#:PR>,*w}#J'.}#8QT;,*w}#J'/}#7TQ;,*w}#J'1}#4}#A,*w}#J'3}#1}#B,*w}#J'4}#0}#B,*w}#J'5}#.}#C,*w}#J'5}#.}#C,*w}#J'5}#-}#D,*w}#J'5+(y}#E,*w}#J'5(,x}#E,*w}#J'5(,x}#E,*w}#J'5(.:'[}#E,*w}#J'5(16(\\}#E+*w}#J'5(70(\\}#G)*w}#J'5(9,*\\}#K%*w}#J'5(MX}#L$*w}#J'5(OV}#Tw}#J'5(S&'L}#Sw}#J'5(k;}#Sw}#J'5(w/}#Sw}#J'5(w/}#Sw}#J'5(w'}#\\v}#J'5(w'}#\\v}#J'5(w'}#\\v}#J'5(w'}#]u}#J'5(w'}#]u}#J'5(w&}#^u}#J'5(w%}#_u}#J'5(w$}#at}#J'5(}#}#\\t}#J'5(}#}#\\t}#J'5(}#}#]s}#K&5(}#}#]s}#K&5(}#X&}#&r}#L%5(}#V(}#&r}#M$5(}#U)}#&r}#`(}#T}#|}#`(}#S}#}}#`(}#S}#}}#`(}#R}#}#$}#`(}#Q}#}#%}#`(}#P}#}#&}#`(}#P}#}#&}#`(}#L}#}#*}#`(}#I}#}#-}#`(}#H}#}#l|(}#?}#}#u|(}#?}#}#u|(}#?}#}#u|(}#?}#}#u|(}#?}#}#u|(}#;}#}#y|(}#;}#}#y|(}#;}#}#y|(}#;}#}#y|(}#;}#}#y|(}#;}#}#y|(}#;}#}#y|(}#<}#}#x|(}#<}#}#y{(}#<}#}#x|(Z}#}#}#Z|(Y}#}#}#[}'X}#}#}#\\}'W}#}#}#^}&V}#}#}#_}#$%T}#}#}#a}#%$S}#}#}#b}#U}#}#}#c}#T}#}#}#d}#S}#}#}#e}#R}#}#}#f}#Q}#}#}#g}#O}#}#}#i}#N}#}#}#j}#L}#}#}#m}#J}#}#}#n}#I}#}#}#o}#G}#}#}#q}#F}#}#}#r}#D}#}#}#t}#C}#}#}#u}#B}#}#}#v}#@}#}#}#x}#?}#}#}#y}#=}#}#}#|}#;}#}#}#}}#:}#}#}#}#$}#8}#}#}#}#&}#7}#}#}#}#'}#7}#}#}#}#'}#7}#}#}#}#'}#7}#}#}#}#(}#6}#}#}#}#(}#6}#}#}#}#(}#6}#}#}#}#(}#6}#}#}#}#(}#6}#}#}#}#(}#6}#}#}#}#(}#6}#}#}#}#(}#6}#}#}#}#(}#6}#}#}#}#(}#6}#}#}#}#)}#5}#}#}#}#)}#5}#}#}#}#)}#5}#}#}#}#)}#5}#}#}#}#)}#5}#}#}#}#*}#4}#}#}#}#*}#4}#}#}#}#*}#4}#}#}#}#*}#4}#}#}#}#*}#4}#}#}#}#+}#3}#}#}#}#+}#3}#}#}#}#+}#3}#}#}#}#,}#2}#}#}#}#,}#2}#}#}#}#,}#3}#}#}#}#+}#2}#}#}#}#,}#2}#}#}#}#-}#2}#}#}#}#,}#2}#}#}#}#-}#1}#}#}#}#-}#1}#}#}#}#-}#1}#}#}#}#-}#1}#}#}#}#-}#1}#}#}#}#.}#0}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#}#/}#/}#}#}#?","p":[[400,52],[388,93],[306,155],[265,57],[120,42],[42,50],[33,135],[100,138],[255,175],[288,228],[294,296],[40,205],[40,292],[360,108],[335,123],[325,52],[447,117]],"p2":[[252,228],[250,292],[95,205],[100,290]],"pf":[[400,52],[388,93],[306,155],[265,57],[120,42],[42,50],[33,135],[100,138],[250,185],[288,228],[294,296],[40,205],[40,292],[360,108],[335,123],[325,52],[447,117]],"spiel":[[0,[[14.2,-57.8],[16.3,-57.8],[18.1,-50.6],[22.5,-49.1],[22,-40.4],[18.1,-39],[15.2,-43.3]]],[1,[[5.8,-40.4],[11.6,-43.3],[14.8,-36.1],[14.8,-25.2],[11.6,-24.5],[6.5,-34.6]]],[0,[[13.1,-59.3],[18.9,-59.3],[23.2,-50.6],[25.4,-49.1],[21.8,-47.4],[16,-47.4],[13.8,-49.1]]],[1,[[7.4,-48.3],[14.2,-44.2],[18.7,-34.4],[17.8,-25.4],[9.7,-31.2]]],[0,[[11.9,-63],[17.1,-63.9],[22.3,-57.2],[29,-52.3],[25.4,-48.4],[16.3,-47.5],[12.6,-55.6]]]],"ohr":false,"genick":"dunkel","schweif":1},"16":{"w":474,"h":315,"m":"#}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#cU}#}#}#}#aW}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#N}#I}#}#}#o}#I}#}#}#o}#I}#}#}#o}#K}#}#}#m}#K}#}#}#m}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#O}#}#}#X}#`}#}#}#X}#b}#}#}#V}#v}#}#}#B}#v}#}#}#B}#v}#}#}#B}#v}#}#}#B}#v}#}#}#B}#u}#}#}#C}#u}#}#}#C}#u}#}#}#C}#u}#}#}#C}#u}#}#}#C}#u}#}#}#C}#u}#}#}#C}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$h'}#}#K}#}#$g(}#}#K}#}#$g-}#}#F}#}#$f/}#}#E}#}#$f1}#}#C}#}#$e6}#}#?}#}#$d9}#}#=}#}#$c;}#}#<}#}#$`H}#}#2}#}#$_I}#}#2}#}#$\\L}#}#2}#}#$[L}#}#3}#}#$ZM}#}#3}#}#$ZM}#}#1}#}#&YN}#}#1}#}#&QW}#}#0}#}#&QW}#}#0}#}#&PX}#}#0}#}#&PX}#}#0}#}#&P(&P}#}#0}YJP('O}#}#0}YJP$.L}#}#0}YJN&0K}#}#/}YKH+3H}#}#/}ZJH+4H}#}#.}ZJH+5G}#}#.}ZKaG}#}#.}ZL`H}#}#-}ZM^I}#}#-}ZM]K}#}#,}ZM]M}#}#*}ZN\\M}#}#*}ZO^K}#}#)}ZOaH}#}#)}ZOcF}#}#)}ZOgB}#}#)}ZOi@}#}#)}ZOk?}#}#(}#}#,o<}#}#'}#}#,q:}#}#'}#}#,r9}#}#'}#}#)w7}#}#'}#}#(}2}#}#&}#}#)}#$1}#}#&}#}#)}#$1}#}#&}#}#)}#/&}#}#&}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#(}#}#}#6}#}#(}#}#}#6}#}#(}#}#}#6}#}#(}#}#}#6}#}#(}#}#}#6}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#}#}#7}#}#'}#g&}#J}#}#'}#f,}#E}#}#'}#e-}#E}#}#'}#d/}#D}#}#'}#d/}#D}#}#'}#d/}#D}#}#'}#c0}#D}#}#'}#c0}#D}#}#'}#c1}#C}#}#'}#c1}#C}#}#'}#c1}#C}#}#'}#b2}#C}#}#'}#b2}#C}#}#'}#b3}#B}#}#'}#b3}#B}#}#'}#b3}#B}#}#'}#JK}#B}#}#'}#HM}#B}#}#'}#GN}#B}#}#'}#F}#PA}#}#'}#E}#U=}#}#'}#D}#W<}#}#'}#B}#[:}#}#'}#A}#]9}#}#'}#@}#`7}#}#'}#?}#b6}#}#'}#>}#e4}#}#'}#<}#h3}#}#'}#;}#j2}#}#'}#:}#m0}#}#'}#9}#o/}#}#'}#8}#q.}#}#'}#6}#u,}#}#(}#3}#x+}#}#(}#2}#{)}#}#(}#1}#}(}#}#(}#/}#}#&'}#}#(}#-}#}#*%}#}#(}#,}#}#,$}#}#(}#+}#}#}#}#3}#)}#}#}#}#5}#'}#}#}#}#7}#&}#}#}#}#7}#&}#}#}#}#8}#%}#}#}#}#9|}#}#}#}#<{}#}#}#}#=z}#}#}#}#>y}#}#}#}#?v}#}#}#}#Bu}#}#}#}#Ct}#}#}#}#Ds}#}#}#}#Eq}#}#}#}#Gq}#}#}#}#Gp}#}#}#}#Hp}#}#}#}#Hp}#}#}#}#Ho}#}#}#}#Io}#}#}#}#Io}#}#}#}#Io}#}#}#}#Io}#}#}#}#In}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jm}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Kl}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Lk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Ni}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oh}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#U2}#}#}#}#}#+3}#}#}#}#}#+D}#}#}#}#sE}#}#}#}#sE}#}#}#4ktE}#}#}#4ktE}#}#1}#osE}#}#1}#prE}#}#1}#prE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1}#qqE}#}#1","p":[[405,70],[385,118],[305,148],[225,55],[100,54],[52,92],[50,125],[118,145],[250,165],[268,200],[275,285],[72,195],[88,293],[358,128],[332,138],[320,50],[445,160]],"p2":[[245,200],[238,282],[60,200],[60,292]],"ohr":true,"genick":"dunkel","schweif":0},"17":{"w":474,"h":425,"m":"#}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'}#}#}#}#7}#'^'}#}#}#R}#'^'}#}#}#R}#'^)}#}#}#P}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#j}#}#}#N}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#`}#}#}#X}#`}#}#}#X}#`}#}#}#X}#`}#}#}#X}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#b}#}#}#V}#U,&}#}#}#W}#U,&}#}#}#W}#U,&}#}#}#W}#'@7}#}#}#`}#'@7}#}#}#`}#'@7}#}#}#`}#'A3}#}#}#c}#'A3}#}#}#c}#'E-}#}#}#e}#'E-}#}#}#e}#'E,}#}#}#f}#'E+}#}#}#g}#'E+}#}#}#g}#'E*}#}#}#h}#'E)}#}#}#i}#'E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#g}#*E(}#}#}#g}#*E(}#}#}#g}#*E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#i}#(E(}#}#}#i}#(E(}#}#}#i}#(E(}#}#}#i}#(E(}#}#}#i}#(E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#j}#'E(}#}#}#i}#(E(}#}#}#i}#(E(}#}#}#i}#(E(}#}#}#i}#(E(}#}#}#i}#(E(}#}#}#i}#(E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#h}#)E(}#}#}#g}#*E(}#}#}#f}#+E(}#}#}#f}#+E(}#}#}#f}#+E(}#}#}#f}#+E(}#}#}#e}#,E(}#}#}#e}#,E(}#}#}#e}#,E(}#}#}#e}#,E(}#}#}#e}#,E(}#}#}#e}#,E(}#}#}#e}#,E(}#}#}#d}#-E(}#}#}#d}#-E(}#}#}#c}#.E(}#}#}#c}#.E(}#}#}#b}#/E(}#}#}#`}#1E(}#}#}#_}#2E(}#}#}#]}#4E(}#}#}#Z}#7E(}#}#}#X}#9E(}#}#}#X}#9E(}#}#}#X}#9E(}#}#}#W}#:E(}#}#}#W}#:E(}#}#}#W}#:E(}#}#}#W}#:E(}#}#}#W}#:E(}#}#}#W}#:E(}#}#}#VI&lE(}#_&}#qI&lE(}#])}#oJ'kE(}#]*}#nI}#8(}#]+}#mI}#8(}#]+}#mI}#8(}#]+}#mH}#9(}#]+}#mH}#9(}#]+}#lH}#:(}#]+}#kI}#:(}#]+}#kI}#:(}#\\,}#kH}#;(}#\\,8&}#SH}#;(}#\\,7'}#QI}#<(}#\\';)}#NK}#<(}#\\'-(,)}#ML}#<(}#Z)-8}#KM}#<(}#PR}#JM}#=(}#PS}#GN}#>(}#PS}#EP}#>(}#PS}#EO}#?(}#PS}#EO}#?(}#PS}#FN}#?(}#PS}#FM}#@(}#PS}#GK}#A(}#PS}#HJ}#A(}#PS}#JG}#B(}#PS}#KE}#C(}#PS}#LD}#C(}#PS}#MC}#C(}#PS}#MC}#C(}#PS}#MC}#C(}#PS}#MC}#C(}#Ba}#L}#BE(}#Ba}#L}#BE(}#Ba}#L}#BE(2}#q}#5}#YE(1}#r}#4}#ZE(1}#s}#3}#ZE(0}#v}#1}#ZE(/}#x}#/}#[E(/}#y}#-}#\\E(.}#{}#+}#]E(-}#}}#*}#]E(-}#}#$}#(}#^E(,}#}#&}#&}#_E(+}#}#)}#$}#_E(+}#}#*|}#`E()}#}#-z}#aE((}#}#/x}#bE((}#}#0w}#bE((}#}#0v}#cE((}#}#1t}#dE((}#}#2r}#eE((}#}#3q}#eE((}#}#4p}#eE((}#}#5n}#fE((}#}#6l}#gE((}#}#7k}#gE((}#}#8i}#hE((}#}#9g}#iE((}#}#:e}#jE((}#}#;d}#jE((}#}#<b}#kE((}#}#=`}#lE((}#}#>_}#lE((}#}#?]}#mE((}#}#?\\}#nE((}#}#@Z}#oE((}#}#AY}#oE((}#}#BW}#pE('}#}#DU}#qE(&}#}#FT}#qE(%}#}#HR}#rE($}#}#JP}#sE}#}#QN}#tE}#}#RL}#uE}#}#SK}#uD}#}#VH}#vD}#}#WF}#wB}#}#ZD}#xA}#}#\\B}#y?}#}#_@}#}#}#}#z>}#}#}#}#{<}#}#}#}#}:}#}#}#}#}#%8}#}#}#}#}#(5}#}#}#}#}#*3}#}#}#}#}#,2}#}#}#}#}#-0}#}#}#}#}#//}#}#}#}#}#1,}#}#}#}#}#3*}#}#}#}#}#5(}#}#}#}#}#7&}#}#}#}#}#9$}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#O","p":[[75,70],[92,115],[137,215],[205,145],[345,145],[405,175],[415,215],[345,240],[192,240],[180,285],[182,377],[385,300],[367,387],[107,148],[122,181],[140,105],[26,150]],"p2":[[200,285],[198,375],[392,300],[388,385]],"ohr":false,"schweif":1},"18":{"w":474,"h":315,"m":"#}#C-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#L-(<>)}#}#}#}#H1(<>)}#}#}#}#=<(<<+}#}#}#}#1H(4D+}#}#}#}#1E+,L+}#}#}#}#1;)&^0}#}#}#}#/2l1}#}#}#}#//o1}#}#}#}#}#-+}#}#}#}#}#3+}#}#}#}#}#4)}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#I*}#}#}#}#}#4*}#}#}#=E}#Q+}#}#}#=E}#@'0+}#}#}#=E&&}#9(/,}#}#}#=K}#7*.,}#}#}#>K}#6+--}#}#}#>J}#7,,-}#}#}#>J}#6-,-}#}#}#>I}#7/*-}#}#}#>I}#71),}#}#}#>I}#62),}#}#}#>I}#62-)}#}#}#=Hg+D2/)}#}#}#<HK&<+D2/*}#}#}#;GI);,D2/+}#}#}#:GD.:-C2/.}#}#}#8FB1:,D2/1}#}#}#5EB47-0&4102}#}#}#4C/&54+&,-0&3203u&}#}#8B/(35*'+.0&&&-2.6t'}#}#7A/+.8)('2/'&&,2/6r*}#}#6A.4&8)('2/&&',1/8q3&&}#}#'A.N&)&2/'&',1.:p:}#}#&A-j.(&'+2.:p;}#}#%A-j..,2)@b'+>2*}#gA-j+1+3)@b*&C,0}#dA-i+2*5(Aac}#dB*k+2'\\_d}#dC(l+2&^^e}#c}#7*q\\h}#b}#7*wVi}#a}#9'yTk}#`}#9'ySl}#`}#9'yHx}#_}#}#9Fz}#_}#%,}#.6&+}#%}#_}1}#+6((K&U}#_|3}#*6R,R}#_z7}#)7N03'<}#_z8}#)7L21(<}#_y:}#)9I2//7}#_x<}#(:H3.06}#_pF}#&<F3.07}#^mK}#$=E3.0<}#YlOz?D3-1=}#XjUqDD3-1=}#Xi1+BoDD3-1=}#Xi0-GiDE2.0=}#Xh/1HfED1/0=}#Xh);EeGC00.@}#Vh)=DeFC01-A}#Uk&@BdGB11,B}#Tk*<CdFC02+B}#Tk-9EbGC/[}#Rk0)()HaHC.\\}#QkgaGD-^}#Olg`GD.a}#Kmf`HD.d}#Gnf_HD.d}#Gnf_HD.e}#Fnf_HE-e}#Fcr^HF,f}#Ebs_GG+g}#Dat_GH)h}#D`v^GI'i}#D`v^H}#8}#D`w]H}#8}#D`w^G}#8}#D`x]G}#8}#D`y\\H}#7}#D`y]H}#7}#C`{^E}#7}#C`|]E}#7}#C`}8-=F}#7}#B`}8.=E}#(),}#B`}#$7.=F}#&,+}#A`}#%6/=E}#$/+}#@`}#'5.=F|2)}#@`}#'6.<F|5&}#@`}#'6/<E|}#U`}#'8-<E{}#V`}#'9-<C{}#W`}#&<+<Cy}#Y`}#&>)=Ay}#Z`}#&`>)+)'a}#[`}#&`>'-&+`}#[`}#'_)'4&:_}#[`}#)^')PY}#^`}#,fQ.'G}#_`}#2`aF}#_`}#4^cD}#_`}#4_g?}#_`}#6G'5g?}#_`}#7F(5f?}#_`}#8E(6^F}#_`}#0&(F(6]F}#_`}#0(&F(6]+*7}#_`}#0O'6]+.3}#_`}#0O+0_)03}#_`}#10'=+*e)03}#_`}#10'=+&i)03}#_`}#10(<+&i)03}#_`}#01);+&i)03}#_`}#01*:,%i)03}#_`}#02);,$i)03}#_`}#02*;r)03\\({`}#/3,:q)03\\)z`}#/4+:q)03\\)z`}#.5+<o)03])y`}#$je)03^(y`Y}#7c)03^)x`X}#9b)03_)w`X}#:a)03_*v`V}#=`)03`*u`V}#>_)03`*u`U}#@^)03a+s`T}#B])03a,r`R}#E\\)03b,q`R}#F[)03b-p`Q}#HZ)03c,p`O}#KY)03c-o`N}#MX)03d,o`K}#QW)03d-n`J}#SV)03e-m`I}#UU)03e-m`H}#WT)03f,m`G}#ZR)03g+m`E}#]Q)03g,l`D}#_P)03h,k`C}#aO)03i+k`B}#cN)03j*k`@}#eN)03k)k`>}#hM)03k)k`=}#jL)03l(k`<}#lK)03U&9'j`;}#nJ)03U&9(i`:}#pI)03U&9)h`8}#sH)03O}#p7}#uG)02P}#p6}#wF)02P}#p5}#yE)0}#}#R4}#{D)0}#}#R2}#}#$C)0}#}#R1}#}#&B)0}#}#R/}#}#(B)0}#}#R-}#}#+A)0}#}#R,}#}#-@)0}#}#R+}#}#/?)0}#}#R)}#}#2>)0}#}#R(}#}#4=)0}#}#R&}#}#7<)0}#}#R&}#}#8;)0}#}#R%}#}#::)0}#}#R$}#}#<9)0}#}#}#}#m8)0}#}#}#}#n7)0}#}#}#}#o6)0}#}#}#}#o6)0}#}#}#}#p5)0}#}#}#}#q4)0}#}#}#}#r3)0}#}#}#}#s2)0}#}#}#}#t1)0}#}#}#}#u0)0}#}#}#}#v/)0}#}#}#}#w.)0}#}#}#}#x-)/}#}#}#}#z,)/}#}#}#}#{+).}#}#}#}#}*)-}#}#}#}#}#%)),}#}#}#}#}#'()+}#}#}#}#}#)')+}#}#}#}#}#)')*}#}#}#}#}#+&))}#}#}#}#}#-%)(}#}#}#}#}#/$)'}#}#}#}#}#7&}#}#}#}#}#8%}#}#}#}#}#9$}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#E","p":[[50,42],[62,88],[155,140],[190,35],[340,31],[415,50],[418,140],[350,120],[210,150],[200,200],[195,272],[430,195],[420,278],[93,105],[124,123],[120,35],[12,120]],"p2":[[138,225],[126,258],[390,200],[378,275]],"pf":[[50,42],[62,88],[155,140],[190,35],[340,31],[415,50],[418,140],[350,120],[150,190],[200,200],[195,272],[430,195],[420,278],[93,105],[124,123],[120,35],[12,120]],"spiel":[[1,[[10.7,-53.2],[16.3,-53.2],[16.3,-38.7],[10.7,-38.7]]],[1,[[62.3,-49.6],[63.9,-49.6],[64.8,-45.5],[66.6,-41.2],[68.4,-36.8],[68.8,-34.6],[67.4,-30.3],[65.9,-27.8],[59.4,-27.4],[61.6,-34.6]]],[0,[[-17.3,-106.3],[-11.8,-106.3],[-11.8,-99.8],[-17.3,-99.8]]],[0,[[15.2,-100.5],[21,-100.5],[21,-95.5],[15.2,-95.5]]],[1,[[58.7,-29.1],[62.3,-29.1],[62.3,-25.7],[58.7,-25.7]]]],"ohr":false,"schweif":1},"19":{"w":474,"h":355,"m":"#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#9)}#}#}#}#}#4+}#}#}#}#}#3+}#}#}#}#f-&'-*',}#}#}#}#e6*,',}#}#}#}#c:':}#}#}#}#`Y}#}#}#}#]^}#}#}#}#Y_B)}#}#}#}#3`6}#7}#}#}#1`5}#8}#}#}#0b/}#=}#}#}#/c/}#=}#}#}#/d.}#=}#}#}#/d.}#=}#}#}#/d-}#>}#}#}#/d-}#>}#f&}#7&,d,}#?}#f'}#6&,}#}#/}#f)}#4&,}#}#/}#f.}#+++}#}#/}#f/}#(-+}#}#/}#f0}#&.+}#}#/}#f0}#&.+}#}#/}#g0t')0)}#}#0}#g4o((2(}#}#0}#h4l*'3'}#}#1}#i3l*'}#}#E}#i3k}#}#Q}#i.o}#}#R}#j,p}#}#R}#j+p}#}#S}#k)p}#}#T}#k(q}#}#T}#k'4)[}#}#T}#k'4)Z}#/(}#D}#k'4)D'5}#-*}#D}#j'6(0&3*3}#+,}#D}#j'6(.)&'+/-u)+/}#D}#j'6(.1(3*t?}#D}#i)5(.G'4&]D}#D}#i)4),^)VH}#D}#i)4**^+TI}#D}#i*3+)],TI}#D}#i*2,(^,TI}#D}#h,1l,SJ}#D}#h0+m-SJ}#D}#g4'n-ON}#D}#g}#)-NO}#D}#f}#*)RO}#D}#f}#*(SO}#D}#f}#*'TO}#D}#f}#^P}#D}#i}#[P}#D}#j}#ZP}#D}#j}#ZP}#D}#m}#WP}#D}#m}#VQ}#D}#m}#VQ}#D}#n}#UQ}#D}#n}#TR}#D}#v}#LR}#D}#v}#KS}#D}#w}#JS}#D}#x}#IS}#D}#x}#HT}#D}#m&+}#HT}#D}#m&+}#GU}#D}#m&+}#GU}#D}#l()}#HU}#D}#j+&}#JU}#D}#a}#x;}#D}#a}#x;}#D}#a}#y:}#D}#a}#y:}#D}#a}#YZ}#D}#a}#W\\}#D}#U}#c\\}#D}#U}#b]}#D}#U}#a^}#D}#O}#g^}#D}#L}#h`}#D}#K}#ha}#D}#KG'}#?b}#D}#K=4}#<b}#D}#K=5}#;b}#D}#K=5}#;b}#D}#K=5}#;b}#D}#K=5}#=`}#D}#K=5}#=`}#D}#K=5}#=`}#D}#K=5}#=`}#D}#K=5}#l1}#D}#K=5}#l1}#D}#I?5}#m0}#D}#I?5}#m0}#D}#I?5}#m0}#D}#I?5}#n/}#D}#EC5}#n/}#D}#EC5}#n/}#D}#EC5}#o.}#D}#EC5}#o.}#D}#EC5}#o.}#D}#EC5}#p-}#D}#EC5}#q,}#D}#ED4}#r+}#D}#ED4}#r+}#D}#ED4}#t)}#D}#DF3}#u(}#D}#AI3}#v'}#D}#@J3}#w&}#D}#?K3}#w&}#D}#>M2}#x%}#D}#>M2}#y$}#D}#=O1}#}#}#A}#<P1}#}#}#A}#;+W}#}#}#A}#:,W}#}#}#A}#9-W}#}#}#A}#8-X}#}#}#A}#8-X}#}#}#A}#7-Y}#}#}#A}#7-Y}#}#}#A}#7,Z}#}#}#A}#7,Z}#}#}#A}#6,[}#}#}#A}#6+\\}#}#}#A}#6+\\}#}#}#A}#5+]}#}#}#A}#5+]}#}#}#A}#4,]}#}#}#}#bV}#}#}#}#bV}#}#}#}#bV}#}#}#}#}#8&}#}#}#}#}#9%}#}#}#}#}#9%}#}#}#}#}#:$}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#_","p":[[375,95],[362,135],[285,185],[280,107],[130,111],[95,130],[95,155],[170,170],[255,195],[265,240],[277,292],[112,225],[105,302],[336,152],[310,168],[325,97],[400,172]],"p2":[[248,240],[245,276],[98,225],[96,300]],"spiel":[[1,[[59.4,-36.1],[70.3,-36.1],[70.3,-19.4],[59.4,-19.4]]]],"ohr":false,"genick":"dunkel","schweif":1},"20":{"w":474,"h":318,"m":"#}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#M}#}#}#k}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#H}#}#p}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#h}#}#P}#}#h}#}#P}#}#h}#}#P}#}#h}#}#P}#}#h}#}#P}#}#i}#}#O}#}#i}#}#O}#}#i}#}#O}#}#i}#}#O}#}#i}#}#O}#}#i}#}#O}#}#j}#}#N}#}#j}#}#N}#}#j}#}#N}#}#k}#}#M}#}#k}#}#M}#}#k}#}#M6.}#}#M}#}#M6.}#}#M}#}#M6.}#}#M}#}#l3&}#}#9}#}#l*&'(}#}#9}#}#l)0}#}#9}#}#m'1}#}#:}#}#l&1}#}#;}#}#l&1}#}#;}#}#}}#}#;}#}#|}#}#<}#}#|}#}#=}#}#z}#}#>}#}#z}#}#>}#}#y}#}#?}#}#y}#}#>}#}#y}#}#?}#}#y}#}#?}#}#x}#}#@}#}#x}#}#@}#}#x}#}#@}#}#w}#}#A}#}#w}#}#B}#}#v}#}#B}#}#u}#}#C}#}#u}#}#C}#}#t}#}#D}#}#t}#}#E}#}#s}#}#E}#}#s}#}#E}#}#s}#}#F}#}#r}#}#F}#}#r}#}#F}#}#r}#}#G}#}#q}#}#G}#}#q}#}#G}#}#r}#}#F}#}#r}#}#F}#}#r}#}#F}#}#t}#}#D}#}#t}#}#D}#}#t}#}#D}#}#u}#}#C}#}#u}#}#C}#}#u}#}#C}#}#v}#}#A}#}#x}#}#?}#}#z}#}#=}#}#}}#}#;}#}#}#'}#}#6}#}#}#(}#}#6}#}#}#(}#}#6}#}#}#(}#}#6}#}#}#(}#}#6}#}#}#(}#}#6}#}#}#,}#}#2}#}#}#-}#}#1}#}#}#-}#}#1}#}#}#.}#}#0}#}#}#.}#}#0}#}#}#/}#}#/}#}#}#0}#}#-}#}#}#2}#}#,}#}#}#4}#}#*}#}#}#5K/}#O}#}#}#6G3}#M}#}#}#8D6}#4}#}#}#Q5)(;}#2}#}#}#R3H}#1}#}#}#S1J}#0}#}#}#T/L}#/}#}#}#U-P}#,}#}#}#W*Q}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#,}#}#}#}#2}#*}#}#}#}#4}#*}#}#}#}#4}#)}#}#}#}#5}#'}#}#}#}#7}#'}#}#}#}#7}#%}#}#}#}#9}}#}#}#}#;}}#}#}#}#;|}#}#}#}#<z}#}#}#}#>z}#}#}#}#>x}#}#}#}#@v}#}#}#}#Bu}#}#}#}#Cs}#}#}#}#Eq}#}#}#}#Gp}#}#}#}#Hp}#}#}#}#Hn}#}#}#}#Jl}#}#}#}#Lj}#}#}#}#Ni}#}#}#}#Og}#}#}#}#Qe}#}#}#}#Sc}#}#}#}#Ub}#}#}#}#W_}#}#}#}#Z^}#}#}#}#[\\}#}#}#}#]Z}#}#}#}#_Y}#}#}#}#`W}#}#}#}#bU}#}#}#}#eR}#}#}#}#hO}#}#}#}#kM}#}#}#}#lK}#}#}#}#nJ}#}#}#}#pG}#}#}#}#rE}#}#}#}#tC}#}#}#}#wA}#}#}#}#y>}#}#}#}#|;}#}#}#}#}#$9}#}#}#}#}#&7}#}#}#}#}#)5}#}#}#}#}#*4}#}#}#}#}#+2}#}#}#}#}#./}#}#}#}#}#2+}#}#}#}#}#4)}#}#}#}#}#6(}#}#}#}#}#8&}#}#}#}#}#9$}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#&","p":[[88,35],[100,68],[120,128],[200,92],[320,90],[352,100],[370,145],[330,172],[180,185],[165,240],[162,300],[350,225],[332,300],[107,88],[113,108],[150,62],[49,90]],"kopf":[[0,[[317.1,183.8],[631.5,149.2],[685,635.2],[385.8,480.1],[391.9,443.2],[381.5,401],[345.3,361.6],[332,319.6],[324.9,255.3],[308.8,213.7]]],[1,[[308.8,213.7],[324.9,255.3],[332,319.6],[345.3,361.6],[381.5,401],[391.9,443.2],[385.8,480.1],[284.9,549.1],[137.1,652.1],[78.5,513.9],[245.6,191.7]]]],"ohr":false,"schweif":0},"21":{"w":474,"h":331,"m":"}#HL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#EL(}#NQF}#}#DM(}#NQF}#}#DM(}#NQF}#}#CN(}#NQF}#}#BO(}#NQF}#}#AP(}#NQF}#}#@Q(}#NQF}#}#@Q(}#NQF}#}#@Q(}#NQF}#}#@Q(}#NQF}#}#AP(}#NQF}#}#AP(}#NQF}#}#BO(}#NQF}#}#BO(}#NQF}#}#BO(}#NQF}#}#CK+}#NQF}#}#GG*}#OQF}#}#HF+}#NQF}#}#HF+}#NQF}#}#HF+}#NQF}#}#HG*}#NQF}#}#MB+}#MQF}#}#MB+}#IVE}#}#N0&0,}#EZE}#}#T)'*&&,}#B_C}#}#U&?}#>eA}#}#w}#9j>}#}#w}#6m>}#}#w}#2q>}#}#w*&2'oq>}#}#w),,+ks=}#}#w'1&0ey;}#}#}#?W}#-;}#}#}#?W}#.:}#}#}#?U}#19}#}#}#?U}#28}#}#}#@R}#57}#}#}#@O}#96}#}#}#AN}#:'))}#}#}#CL}#H'}#}#}#EI}#}#}#}#qB}#}#}#}#v@}#}#}#}#y:}#}#}#}#}#%6}#}#}#}#}#)5}#}#}#}#}#*4}#}#}#}#}#*4}#}#}#}#}#*4}#}#}#}#}#+4}#}#}#}#}#*4}#}#}#}#}#*4}#}#}#}#}#+4}#}#}#}#}#*4}#}#}#}#}#*4}#}#}#}#}#//}#}#}#}#}#/,}#}#}#}#}#2(}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#,o}#}#}#}#Io}#}#}#}#Io}#}#}#}#Io}#}#}#}#Hp}#}#}#}#Gq}#}#}#}#Gq}#}#}#}#Fr}#}#}#}#Fr}#}#}#}#Es}#}#}#}#Dt}#}#}#}#Dt}#}#}#}#Dt}#}#}#}#Cu}#}#}#}#Bv}#}#}#}#Aw}#}#}#}#Aw}#}#}#}#@x}#}#}#}#@x}#}#}#}#?y}#}#}#}#>z}#}#}#}#>z}#}#}#}#={}#}#}#}#={}#}#}#}#=)}#}#}#}#}#5)}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#o","p":[[58,48],[92,88],[152,158],[185,43],[345,45],[400,75],[400,120],[330,138],[195,165],[183,240],[185,295],[387,225],[382,292],[112,111],[132,135],[120,42],[68,152]],"ohr":true,"schweif":0},"22":{"w":474,"h":318,"m":"#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#Q}#[}#}#}#\\}#\\}#}#}#\\}#\\}#}#}#[}#]}#}#}#[}#]}#}#}#[}#]}#}#}#P&+}#]}#}#}#N(,}#\\}#}#}#M)3}#U}#}#}#L+2}#U}#}#}#K,2}#U}#}#}#J-2}#U}#}#}#I.1}#V}#}#}#H/0}#W}#}#}#G00}#W}#}#}#F1/}#X}#}#}#F2.}#X}#}#}#F2-}#Y}#}#}#F2-}#Y}#}#}#F3,}#Y}#}#}#F3,}#Y}#}#}#F4+}#Y}#}#}#F5*}#Y}#}#}#F}#r}#}#}#F}#r}#}#}#F}#r}#}#}#>*$}#r}#}#}#:.%}#q}#}#}#:.%}#q}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:W*}#C}#}#}#:S/}#B}#}#}#:S1}#@}#}#}#:S2}#?}#}#}#:S3}#>}#}#}#9T5}#<}#}#}#9T5}#<}#}#}#9T5}#<}#}#}#9T5}#<}#}#}#8U5}#<}#}#}#8U5}#<}#}#}#7V5}#<}#}#}#7V5}#<}#}#}#6W5}#<}#}#}#6W5}#<}#}#}#6W5}#<}#}#}#6W5}#<}#}#}#6W5}#<}#}#}#6W5}#<}#}#}#7V5}#<}#}#}#7V5}#<}#}#}#8U5}#<}#}#}#8U5}#<}#}#}#8U5}#<}#}#}#9T5}#<}#}#}#9T5}#<}#}#}#9T5}#<}#}#}#9T5}#<}#}#}#8U5}#<}#}#}#8U5}#<}#}#}#7V5}#<}#}#}#7V5}#<}#}#}#7V5}#<}#}#}#7V5}#<}#}#}#7V5}#<}#}#}#8U5}#<}#}#}#8U5}#<}#}#<&vU5}#<}#}#:*tU5}#<}#}#9,sU5}#<}#}#8.rU5}#<}#}#8.e',U5}#<}#}#8/d+(U5}#<}#}#70db5}#<}#}#70db5}#<}#}#71cb5}#<}#}#71bc5}#<}#}#72ac5}#<}#}#72`d5}#<}#}#73^f4}#<}#}#73^f4}#<}#}#73^g3}#<}#}#73^g3}#<}#}#74]g3}#<}#}#74]g3}#}#D}#/4]h2}#}#D}#/4]h2}#}#D}#/4]h2}#}#E}#-5\\i2}#}#E}#,6[k1}#}#E}#,6Zl1}#}#F}#*7Zm0}#}#F}#)8Xo0}#}#G}#'9Xp/}#}#I}#%9Wq/}#}#K|:Vr/}#}#Kz<Vr/}#}#Lw>Ut.}#}#Mt@Ut.}#}#OqAUu-}#}#QnBTw,}#}#WgDRy+}#}#XfDQz+}#}#YcFP{+}#}#YcFP|*}#}#YbHO})}#}#YaI+'B}#%(}#}#YV')K))3(,}#%(}#}#YUW'*3}#4'}#}#YUc-}#:&}#}#YUg'}#<&}#}#YT}#}#,%}#}#YT}#}#,%}#}#YR}#}#}#}#fQ}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#Vv}#}#}#}#Bv}#}#}#}#Bv}#}#}#}#Bu}#}#}#}#Cu}#[/}#}#Yu}#Y1}#}#Yt}#Z1}#}#Yt}#Z1}#}#Ys}#[1}#}#Yr}#\\1}#}#Yr}#\\1}#}#Yr}#\\1}#}#Yq}#]1}#}#Yq}#]1}#}#Yp}#^1}#}#YoA'}#=1}#}#Yn@)}#=1}#}#Ym@*}#=1}#}#Ym?*}#>1}#}#}#d+}#>1}#}#}#c+}#?1}#}#}#b+}#@1}#}#}#a,}#@1}#}#}#`-}#@1}#}#}#_0}#>1}#}#}#_0}#>1}#}#}#^1}#>1}#}#}#^1}#>1}#}#}#^1}#>1}#}#}#^1}#>0}#}#}#_1}#>/}#}#}#`1}#>.}#}#}#`2}#>-}#}#}#`3}#>,}#}#}#`4}#>+}#}#}#a4}#>*}#}#}#b4}#>)}#}#}#e2}#>(}#}#}#f2}#>'}#}#}#g2}#>&}#}#}#h2}#>%}#}#}#i2}#>$}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#f(}#}#}#}#}#5)}#}#}#}#}#5)}#}#}#}#}#4A}#}#}#}#vB}#}#}#}#uC}#}#}#}#uE}#}#}#}#sE}#}#}#}#tD}#}#}#}#tD}#}#}#}#tE}#}#}#}#sE}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#:","p":[[322,38],[305,72],[293,140],[205,122],[100,117],[75,122],[80,170],[150,170],[258,188],[270,230],[287,282],[62,225],[45,287],[301,95],[297,118],[265,75],[362,92]],"p2":[[262,232],[275,284],[58,225],[42,287]],"pf":[[322,38],[305,72],[293,140],[205,122],[100,117],[75,122],[80,170],[150,170],[262,205],[270,230],[287,282],[62,225],[45,287],[301,95],[297,118],[265,75],[362,92]],"spiel":[[1,[[19.6,-49.8],[23.9,-49.8],[23.9,-39],[19.6,-39]]]],"ohr":false,"genick":"dunkel","schweif":1},"01":{"w":474,"h":355,"m":"}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#<}#}#}#|}#;}#}#}#}}#;}#}#}#}}#9}#}#}#}#%}#3}#}#}#}#+}#1}#}#}#}#-}#-}#}#}#}#1g'0('}#}#}#}#7f*)}#}#}#}#Ef,'}#}#}#}#Ee}#}#}#}#Sb}#}#}#}#}#./}#}#}#}#}#3(}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#`b}#}#}#}#Vb}#}#}#}#Vb}#}#}#}#Vb}#}#}#}#Vb}#}#}#}#Vf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rf}#}#}#}#Rg}#}#}#}#Qg}#}#}#}#Qh}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Pi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Nj}#}#}#}#Nk}#}#}#}#Ml}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Ll}#}#}#}#Lt}#}#}#}#Dt}#}#}#}#Dt}#}#}#}#Dt}#}#}#}#Dt}#}#}#}#Dt}#}#}#}#Dt}#}#}#}#Du}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#}#}#}#Cu}#q&}#}#Lu}#p+}#}#Hu}#p2}#}#Au}#p4}#}#?u}#p5}#}#>u}#p7}#}#<u}#oX}#vu}#oX}#vu}#oX}#vu}#oX}#vu}#oX}#vu}#oX}#vu}#oX}#vu}#oX}#vu}#oX}#vu}#oX}#vu}#oX''}#nu}#oa}#mu}#ob}#lu}#ob}#lu}#oc}#ku}#oc}#ku}#od}#ju}#od}#ju}#oe@'}#Hu}#oP*1@(}#Gu}#oP*2?)}#Fun(yP*3>)}#Fun+vP*4>(}#Fun-tP*5=)}#Eug>jO+7<(}#Eug>jN,9:*}#Cu5pjL/9:+}#Au3rjJ19:,}#@u0ujH3:9-}#?u.wjF5:9.}#>u+zjE6:80}#=u)|jq61}#<u)|jq53}#;u&}#%jq54}#:u$}#'jq46}#9}#zjq1}#}#}#Ljq0}#}#}#Mjq0}#}#}#Mjq/}#}#}#Njq/}#}#}#Njq/}#}#}#Njq.}#}#}#Udq-}#}#}#Wcq-}#}#}#Wcq-}#}#}#Wcq-}#}#}#Wc{-}#}#}#Mcz.}#}#}#Mcz/}#}#}#Lcz/}#}#}#Lcz/}#}#}#Lcz0}#}#}#Kdx2}#}#}#Jew2}#}#}#Jfv3}#}#}#Jfu3}#}#}#Jgt3}#}#}#Jfu3}#}#}#Jft4}#}#}#Jgs4}#}#}#Jgs4}#}#}#Jft4}#}#}#Jft4}#}#}#Jft4}#}#}#Jfs5}#}#}#Jfs5}#}#}#Jfs5}#}#}#Jet5}#}#}#Kdt5}#}#}#Kdt5}#}#}#Kdt5}#}#}#Kds6}#}#}#Kds6}#}#}#Kct6}#}#}#Kct6}#}#}#Kc}#}#}#}#Uc}#}#}#}#Uc}#}#}#}#Uc}#}#}#}#Uc}#}#}#}#Vb}#}#}#}#Vb}#}#}#}#Vb}#}#}#}#Vb}#}#}#}#Vb}#}#}#}#Vb}#}#}#}#Vb}#}#}#}#Wa}#}#}#}#Wa}#}#}#}#Wa}#}#}#}#Wa}#}#}#}#X7&I}#}#}#}#X6'I}#}#}#}#Y5'J}#}#}#}#X5}#}#}#}#}#)5}#}#}#}#}#)5}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#J)}#}#}#}#}#5)}#}#}#}#}#5*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4+}#}#}#}#}#3+}#}#}#}#}#3+}#}#}#}#}#3+}#}#}#}#}#3+}#}#}#}#}#3,}#}#}#}#}#2,}#}#}#}#}#2+}#}#}#}#}#3+}#}#}#}#}#3+}#}#}#}#}#3*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#}#}#}#4*}#}#?","p":[[70,57],[82,114],[135,175],[205,95],[320,95],[352,102],[352,130],[308,186],[185,190],[167,235],[157,335],[360,220],[367,315],[97,150],[117,165],[140,62],[47,155]],"p2":[[203,258],[260,322],[305,248],[276,326]],"ohr":false,"schweif":0},"02":{"w":474,"h":340,"m":"#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#Y&}#}#}#}#}#7(}#}#}#}#}#6(}#}#}#}#}#5*}#}#}#}#}#4*}#}#}#}#9.l,}#}#}#}#8/k,}#}#}#}#64g-}#}#}#}#3:d,}#}#}#}#.Ac,}#}#}#}#-Cb,}#}#}#}#,Ea,}#}#}#}#+Fa,}#}#}#}#*Gb+}#}#}#}#*Gb-}#c`}#_Gb1}#_`}#_Gb3}#]`}#_Gb4}#\\`}#_Gb4}#\\`}#]Ia6}#[`}#ZL-'S6}#[`}#ZN&.P7}#[`}#Z]N8}#[`}#Z]M9}#Za}#Z]L3&(}#Ya}#Y^J5&(}#Ya}#Y^J5&(}#Ya}#Y:'CI6&(}#Ya}#Y7+CG7&(}#Ya}#X51@F8&(}#Ya}#R:5=F7'(}#Ya}#R99;D8')}#Xa}#Q9;<A9'+}#Va}#O:>=>9',}#Ua}#N:A>;9',}#Ua}#M:E;A3&.}#Ta}#M9I8D?}#Sa}#M8O-L>}#Ra}#M8O-L?}#Qa}#L9O-LA}#Oa}#L3&}#J}#Na}#L3&}#J}#N}#m@2'}#J}#N}#m=5'}#K}#F}#t=4(}#L}#E}#t=3)}#M}#D}#t=2*}#:*/}#D}#t;3+}#:*0}#C}#t:3+}#;+0}#B}#t93,}#;,0}#A}#t92-}#;-0}#=}#w720}#:-1}#;}#x621}#:-2}#:}#x522}#:-2}#/}#}#)513}#ev}#}#*504}#eu}#}#+5/5}#eu}#}#+5/5}#et}#}#,5.6}#es}#}#-4.7}#gp}#}#.4-8}#jl}#}#/3-9}#jl}#}#/3-9}#mh}#}#02-:}#pd}#}#12-:}#pc}#}#21-;}#s`}#}#21,<}#s_}#}#31,<}#t]}#}#41(@}#u\\}#}#41(@}#u[}#}#50)A}#uY}#}#60'C}#vX}#}#6/'D}#wV}#}#7.(E}#wU}#}#7.(E}#xS}#}#8-)E}#yQ}#}#JE}#yP}#}#JE}#yO}#}#KE}#zN}#}#KF}#zL}#}#LF}#{J}#}#MF}#{J}#}#MG}#{I}#}#MH}#{H}#}#MI}#{G}#}#MJ}#{F}#}#MK}#{E}#}#ML}#{D}#}#MM}#{C}#}#MN}#{B}#}#MO}#zB}#}#GV}#zA}#}#GV}#{@}#}#GW}#{?}#}#GX}#{>}#}#GY}#{=}#}#GZ}#{<}#}#G[}#|:}#}#G\\}#|9}#}#G]}#|8}#}#G^}#}6}#}#G_}#}5}#}#G`}#}4}#}#Ga}#}#$2}#}#Gb}#}#$1}#}#=m}#}#$0}#}#=n}#}#$/}#}#=o}#}#%-}#}#=p}#}#%,}#}#=p}#}#&+}#}#=q}#}#')}#}#=r}#}#'(}#}#=r}#}#('}#}#=s}#}#)%}#}#=t}#}#)$}#}#=u}#}#($}#}#=v}#}#}#}#Bw}#}#}#}#Ax}#}#}#}#@y}#}#}#}#?z}#}#}#}#>{}#}#}#}#=|}#}#}#}#<}}#}#}#}#;}#$}#}#}#}#:}#%}#}#}#}#9}#&}#}#}#}#8}#'}#}#}#}#7}#(}#}#}#}#6}#)}#}#}#}#4}#+}#}#}#}#3}#,}#}#}#}#2}#,}#}#}#}#2}#-}#}#}#}#1}#.}#}#}#}#0}#.}#}#}#}#1}#-}#}#}#}#1}#-}#}#}#}#1}#-}#}#}#}#1}#-}#}#}#}#1}#-}#}#}#}#1}#-}#}#}#}#1}#-}#}#}#}#1&,{}#}#}#}#1&,{}#}#}#}#1%-{}#}#}#}#={}#}#}#}#<|}#}#}#}#<|}#}#}#}#4*$|}#}#}#}#4*$&&v}#}#}#}#3+*v}#}#}#}#3*+v}#}#}#}#3*+v}#}#}#}#3*+v}#}#}#}#3*-t}#}#}#}#4)-t}#}#}#}#4)-t}#}#}#}#4).s}#}#}#}#4).s}#}#}#}#4).r}#}#}#}#Fr}#}#}#}#Fq}#}#}#}#Gq}#}#}#}#Gp}#}#}#}#Hp}#}#}#}#Ho}#}#}#}#Io}#}#}#}#In}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#}#Jn}#}#}#)","p":[[410,105],[395,145],[320,150],[260,72],[150,62],[107,75],[100,112],[155,152],[282,160],[282,210],[287,275],[92,205],[90,281],[370,150],[345,155],[335,75],[426,187]],"p2":[[274,205],[278,268],[112,210],[117,267]],"spiel":[[1,[[17.7,-63.6],[22,-63.6],[22,-55.2],[17.7,-55.2]]],[1,[[14.8,-51.7],[22.9,-51.7],[22.9,-43.6],[14.8,-43.6]]],[0,[[57.2,-55.6],[60.9,-57.8],[64.5,-57.1],[66.4,-54.9],[66.4,-52],[64.9,-50.3],[62.3,-50],[59.4,-50.6],[57.2,-52]]],[0,[[73.2,-57.8],[78.5,-57.8],[78.2,-50.6],[76.5,-46.2],[75.3,-42.6],[74.2,-37.5],[73.2,-34.9],[71.7,-34.5],[70.8,-36.1],[71.3,-40.4],[72,-46.2],[72.7,-50.6]]]],"kopf":[[0,[[17,86.66],[760.31,4.83],[842.15,748.14],[98.84,829.97]]],[1,[[294.12,250.16],[315.19,240.46],[345.95,251.83],[375.92,255.91],[397.28,275.7],[404.21,311.83],[392.04,335.3],[373.38,366.87],[383.88,395.23],[412.85,417.13],[420.26,457.63],[413.41,502.66],[392.64,541.84],[358.59,567.72],[317.26,594.4],[262.95,637.28],[219.21,642.09],[187.64,623.43],[167.45,574],[162.34,500.78],[182.16,439.57],[204.1,370.75],[227.64,316.51],[266.57,267.95]]]],"beine":{"hn":1,"hf":0},"ohr":false,"schweif":0.5},"03":{"w":474,"h":315,"m":"#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#F*}#}#}#}#}#4.}#}#}#}#|&..}#}#}#}#k&1-'.}#}#}#}#i0&1&1}#}#}#}#f0&1*-}#}#}#}#f0&1.)}#}#}#}#e./&3(}#}#}#}#+)X./&3(}#}#}#}#++U//&*1}#}#}#}#*.S/,?}#}#}#}#(/S/,?}#}#}#}#(0SS}#}#}#}#'1TQ}#}#}#}#'4TN}#}#}#}#(4UM}#}#Q&}#P5UL}#}#R\\s6U8*0}#}#R\\r7U7+/}#}#S\\j&'8K')7+/}#}#S}#eJ)'26*}#}#S}#eJ<6+}#}#R}#eJ<8*}#}#Q}#eI=9)}#}#Q}#eI>9(}#}#Q}#e7&2>;&}#}#Q}#e7'0*)2}#}#l}#e7(/)3)}#}#m}#d8(.)4(}#}#m}#d8),*}#}#}#)}#d8:}#}#}#(}#d7;}#}#}#(}#d6<}#}#}#(}#d5>}#}#}#'}#d5>}#}#}#'}#d5>}#}#}#(}#c5>}#}#}#(}#c5>}#}#}#)}#b5>}#}#}#*}#}#4}#}#}#+}#}#4}#}#}#+}#}#4}#}#}#+}#}#7}#}#}#(}#}#8}#}#}#&}#}#<}#}#|}#}#<}#}#}#S}#e}#}#}#S}#f}#}#}#R}#H(<}#}#}#R}#98<}#}#}#Q}#8:>}#}#}#N}#8<?}#}#}#K}#8>=}#}#}#K}#8@;}#}#}#K}#8D7}#3)}#}#5}#8F6}#2,''}#}#*}#8H4}#1@}#y}#8J3}#0@}#y}#8L2}#/A}#x}#8O/}#/B}#w}#8O/}#.F}#t}#8P,}#0G}#s}#8Q+}#0G}#s}#8S)}#0H}#r}#8}#fH}#r}#8}#fI}#q}#8}#fI}#q}#8}#fJ}#p}#8}#fK}#o}#8}#]&(L}#o}#8}#\\('M}#n}#8}#\\V}#n}#8}#\\W}#m}#8}#\\X}#l}#8}#]Y}#j}#8}#^Y}#i}#8}#_Y}#h}#8}#_[}#f}#8}#_\\}#e}#8}#]_}#d}#8}#\\`}#d}#8}#[a}#d}#8}#[a}#d}#8}#Zb}#d}#8}#Yc}#d}#8}#X2&Q}#e}#8s('D72(J}#k}#8sM/&'2*G}#m}#8sM.:/A}#n}#8sM.:70}#w}#8iW-;}#}#>}#8iW-:}#}#?}#8iW,1}#}#I}#8iW+.}#}#M}#8gY+.}#}#M}#8gY*/}#}#M}#8g}#*}#N'`}#8g}#*}#M(`}#8g}#*}#M(`}#8g}#*}#L)`}#8e}#,}#K*`}#8e}#,}#J+`}#8e}#,}#I,`}#8e}#,}#H-`}#8e}#,}#<'*.`}#8e}#,}#<)&0`}#8c}#.}#<:_}#8a}#0}#<:_}#8^}#3}#<:_}#8^}#3}#<:_}#8\\}#5}#<;^}#8Z}#7}#=:^}#8X}#9}#=;]}#8V}#;}#>:]}#8T}#=}#>;\\}#8R}#?}#?}#}#.R}#?}#@}#}#-Q}#@}#@}#}#-O}#B}#A}#}#,N}#C}#A}#}#,L}#E}#A}#}#,K}#F}#B}#}#+I}#H}#B}#}#+I}#H}#B}#}#+H}#I}#4}#}#9F}#Ks}#}#TE}#Lr}#}#UC}#Nr}#}#UB}#Oq}#}#V@}#Qp}#}#W@}#Qp}#}#W?}#Ro}#}#X=}#Tn}#}#Y<}#Un}#}#Y:}#Wm}#}#Z9}#Xl}#}#[7}#Zl}#}#[7}#Zk}#}#\\6}#\\i}#}#]4}#_h}#}#]3}#af}#}#^1}#dd}#}#_0}#fc}#}#_.}#hb}#}#`-}#j`}#}#a-}#k_}#}#a+}#n]}#}#b*}#p[}#}#c(}#sZ}#}#c'}#tY}#}#d%}#wW}#}#e$}#yU}#}#f$}#zS}#}#}#}#fQ}#}#}#}#hO}#}#}#}#jM}#}#}#}#lK}#}#}#}#nJ}#}#}#}#nI}#}#}#}#pG}#}#}#}#rE}#}#}#}#tC}#}#}#}#vA}#}#}#}#x?}#}#}#}#z=}#}#}#}#|;}#}#}#}#}#$9}#}#}#}#}#&6}#}#}#}#}#)4}#}#}#}#}#+2}#}#}#}#}#,2}#}#}#}#}#-0}#}#}#}#}#0-}#}#}#}#}#2+}#}#}#}#}#4)}#}#}#}#}#6'}#}#}#}#}#8%}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#nh}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Ph}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Oi}#}#}#}#Nj}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#}#}#}#Mk}#'","p":[[95,52],[104,100],[192,135],[215,55],[385,50],[420,67],[425,100],[360,125],[247,157],[228,205],[220,272],[410,205],[410,274],[125,107],[160,120],[155,52],[52,120]],"p2":[[237,205],[235,272],[395,210],[388,274]],"spiel":[[1,[[13.8,-53.8],[29,-50.6],[29,-42.6],[13.8,-42.6]]]],"ohr":false,"schweif":0},"04":{"w":474,"h":316,"m":"}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#8}#}#}#}#&}#=}#}#}#{}#D}#}#}#t}#E}#}#}#s}#E}#}#}#s}#E}#}#}#s}#E}#}#}#s}#D}#}#}#t}#C}#}#}#u}#=}#}#}#{}#<}#}#}#|}#;}#}#}#}}#;}#}#}#}}#:}#}#}#}#$}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#:}#}#}#}#$}#:}#}#}#}#$}#;}#}#}#}}#;}#}#}#}}#;}#}#}#}}#;}#}#}#}}#;}#}#}#}}#;}#}#}#}}#;}#}#}#}}#:}#}#}#}#$}#:}#}#}#}#$}#:}#}#}#}#$}#:}#}#}#}#$}#:}#}#}#}#$}#:}#}#}#}#$}#:}#}#}#}#$}#:}#}#}#}#$}#:}#}#}#}#$}#:}#}#}#}#$}#:}#}#}#}#$}#:}#}#}#}#$}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#9}#}#}#}#%}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#S}#}#}#e}#U}#}#}#c}#W}#}#}#a}#Y}#}#}#_}#`}#}#}#X}#b}#}#}#V}#c}#}#}#U}#c}#}#}#U}#d}#}#}#T}#d}#}#}#T}#d}#}#}#T}#d}#}#}#T}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#f}#}#}#R}#f}#}#}#R}#g}#}#}#Q}#g}#}#}#Q}#g}#}#}#Q}#h}#}#}#P}#h}#}#}#P}#h}#}#}#P}#g}#}#}#Q}#g}#}#}#Q}#g}#}#}#Q}#f}#}#}#R}#f}#}#}#R}#f}#}#}#R}#e}#}#}#S}#e}#}#}#S}#e}#}#}#S}#e}#}#8}#}#}#&}#}#8}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#:}#}#}}#}#;}#}#}}#}#<}#}#|}#}#=}#}#{n+}#E}#}#zn.}#B}#}#zn0}#@}#}#{m3}#<}#}#|m5}#9}#}#}m7}#7}#}#}m:}#3}#}#}#$m=}#0}#}#}#%l?}#.}#}#}#%lC}#*}#}#}#&&&eE}#(}#}#}#&&&fE}#'}#}#}#,fE}#'}#}#}#,fF}#&}#}#}#,eG}#&}#}#}#,eH}#%}#}#}#,eH}#%}#}#}#-dH}#%}#}#}#-cJ}#$}#}#}#-cJ}#$}#}#}#-aM}}#}#}#-`O}}#}#}#,_Q|}#}#}#,_R{}#}#}#,^Ty}#}#}#-^Ux}#}#}#-\\Xu}#}#}#/[Zr}#}#}#1Z\\p}#}#}#2Y^n}#}#}#3Y_k}#}#}#5Y`i}#}#}#6Yaf}#}#}#8Xcc}#}#}#:Xd_}#}#}#=Xe1*G}#}#}#?Xf/-DD%}#}#wXh,1?E}#0}#mXi*3=E}#1}#mWm&6:E}#2}#mW}#+,')G}#2}#mV}#-)S}#2}#mV}#c}#2}#mU}#d}#2}#nS}#e}#2}#oP}#g}#2}#qM}#h}#2}#uH}#i}#2}#xD}#j}#2}#yB}#k}#2}#zA}#k}#2}#z@}#l}#2}#{9}#r}#2}#|8}#r}#2}#}6}#s}#2}#}#$4}#s}#3}#}#%2}#t}#3}#}#&0}#u}#3}#}#'.}#v}#3}#}#(+}#x}#3}#}#}#}#+}#3}#}#}#}#+}#3}#}#}#}#+}#3}#}#}#}#,}#2}#}#}#}#,}#2}#}#}#}#,}#2}#}#}#}#,}#2}#}#}#}#,}#2}#}#}#}#-}#1}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#e","p":[[128,30],[116,74],[158,162],[220,105],[345,111],[362,120],[372,150],[335,178],[190,190],[185,225],[182,272],[382,222],[400,272],[125,98],[143,128],[177,75],[45,48]],"p2":[[193,228],[195,270],[372,222],[370,270]],"ohr":false,"schopf":"weiss","schweif":0},"05":{"w":320,"h":224,"m":"#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#?u}#}#]u}#}#]u}#}#]u}#}#]u}#}#]u}#}#]u}#}#]u}#}#]u}#}#]u}#}#]u}#}#]u}#}#]u}#}#]u}#}#]u}#}#\\v}#}#\\v}#}#[w}#}#Zx}#}#Zx}#}#Zx}#}#Zx}#}#Yy}#}#Yy}#}#Yy}#}#Xz}#}#Xz}#}#W{}#}#V|}#}#U}}#}#T}#$}#}#S}#%}#}#P}#(}#}#O}#)}#}#N}#*}#}#N}#*}#}#E}#3}#}#E}#3}#}#E}#3}#}#EV}#}#|V}#}#j'1V}#}#j'+&&V}#}#i))]}#}#f-'^}#}#em}#}#dn}#}#dn}#}#co}#}#co}#}#bp}#}#bp}#}#aq}#}#aq}#}#aq}#}#`r}#}#`r}#}#`r}#}#_s}#}#_s}#}#^t}#}#\\v}#}#Xz}#}#W{}#}#V|}#}#V|}#}#%40,,}}#}#$7)1+}#$}#}#$K*}#%}#}#$K)}#&}#}L'}#(}#}}#U}#|}#V}#U85}#V}#T;2}#W}#T<0}#X}#S?.}#X}#QB+}#Z}#PD)}#[}#OF'}#\\}#OF'}#\\}#N}#}#*}#L}#}#,}#I}#}#/}#G}#}#1}#F}#}#2}#D}#}#4Z}#}#xZ}#}#xZ}#}#xZ}#}#xZ}#}#xZ}#}#xZ}#}#xZ}#}#xZ}#}#zX}#}#{W}#}#|V}#}#}#$T}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#?$}#}#ji}#}#ik}#}#gl}#}#fm}#}#eo}#}#cp}#}#br}#}#`s}#}#_u}#}#]u}#}#]v}#}#\\v}#}#\\v}#}#\\w}#}#[w}#}#[w}#}#[w}#}#[w}#}#[s}#}#_s}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#7","p":[[240,30],[232,67],[220,115],[175,72],[65,87],[58,95],[60,120],[110,140],[190,148],[232,165],[247,207],[100,185],[128,213],[228,82],[224,98],[205,48],[274,78]],"p2":[[205,170],[172,202],[92,170],[80,205]],"ohr":false,"schweif":0},"06":{"w":474,"h":353,"m":"#}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#Km}#}#}#}#K}#H}#}#}#p}#H}#}#}#p}#H}#}#}#p}#G}#}#}#q}#F}#}#}#r}#F}#}#}#r}#F}#}#}#r}#H}#}#}#p}#H}#}#}#p}#H}#}#}#p}#H}#}#}#p}#H}#}#}#p}#H}#}#}#p}#H}#}#}#p}#G}#}#}#q}#G}#}#}#q}#G}#}#}#q}#H}#}#}#p}#H='}#}#}#R}#H<)}#}#}#Q}#H:,}#}#}#P}#H9.}#}#}#O}#H80}#}#}#N}#I62}#}#}#M}#J52}#}#}#M}#L33}#}#}#L}#M14}#}#}#L}#O-7}#}#}#K}#R':}#}#}#K}#m}#}#}#K}#m}#}#}#K}#m}#}#}#K}#m}#}#}#K}#m}#}#}#K}#m}#}#}#K}#n}#}#}#J}#n}#}#}#J}#n}#}#}#J}#m}#}#}#5&**(}#m}#}#}#1}#}#,}#}#}#1}#}#,}#}#}#1}#}#-}#}#}#0}#}#.}#}#}#0}#}#.}#}#}#0}#}#.}#}#}#0}#}#.}#}#}#0}#}#.}#}#}#0}#}#.}#}#}#0}#N*V}#W)}#P}#L-U}#V+}#O}#L-U}#T/}#M}#L-U}#S1}#K}#M-U}#R2}#J}#N-U}#Q3}#J}#N-U}#P4}#I}#O-U}#O5}#I}#O-U}#N6}#I}#O-U}#M7}#H}#P-U}#L8}#H}#P-T}#L9}#G}#Q-T}#L9}#F}#R-T}#L9}#E}#S-T}#L9}#D}#T-T}#L9}#C}#U-T}#L9}#B}#V-S}#L:}#A}#W-S}#L:}#?}#Y-R}#M:}#?}#Y-R}#M:}#>}#Z-R}#N9}#>}#Z-Q}#O9}#>}#Z-Q}#O:}#=}#Z-Q}#O:}#=}#Z-Q}#O;}#;}#[-Q}#N=}#7}#^-P}#O=}#6}#_-P}#N>}#6}#_-P}#N>}#6}#_-P}#L@F(h}#_-P}#JBE*f}#`-P}#GEE,d}#`-P}#FGD-b}#a-P}#FGD.`}#b-P}#EIC._}#c-P}#EJA0^}#c-P}#EJA1]}#c-O}#FK@3[}#c-O}#EL@3Z}#d-O}#EL@4Y}#d-O}#DN?5X}#d-N}#DQ=9T}#d-N}#DR;;S}#d-N}#DR;<--?}#c-N}#DS8?*0>}#c-M}#FS6T>}#c-M}#FU4T=}#d-M}#FV2U,&0}#e-M}#GU2V+}#u-L}#HV0Z'}#v-L}#HX-\\&}#v-L}#IZ)}#}#Y-L}#I}#}#}#<-K}#J}#}#}#<-K}#J}#}#}#<-K}#J}#}#}#<-K}#K}#}#}#;-K}#K}#}#}#;-K}#K}#}#}#;-K}#K}#}#}#;-J}#L}#}#}#;-J}#L}#}#}#;-J}#L}#}#}#;-I}#M}#}#}#;-I}#M}#}#}#;-I}#M}#}#}#;-H}#N}#}#}#;-H}#M}#}#}#<-H}#<)+}#}#}#?-G}#<,&}#}#}#B-G}#;}#}#}#O-G}#;}#}#}#O-G}#:}#}#}#P-F}#;}#}#}#P-F}#;}#}#}#P-E}#<}#}#}#P-D}#=}#}#}#P-D}#<}#}#}#Q-D}#<}#}#}#Q-C}#=}#}#}#Q-B}#>}#}#}#Q-B}#>}#}#}#Q-A}#?}#}#}#Q-@}#@}#}#}#Q-@}#@}#}#}#Q-@}#@}#}#}#Q-?}#A}#}#}#Q->}#B}#}#}#Q-=}#C}#}#}#Q-=}#D}#}#}#P-=}#E}#}#}#O-<}#G}#}#}#N-<}#G}#}#}#N-;}#H}#}#}#N-:}#H}#}#}#O-:}#H}#}#}#O-:}#H}#}#}#O-9}#H}#}#M&}-8}#H}#}#M'}-7}#I}#}#L(}-7}#I}#}#L(}-7}#I}#}#K)}-6}#J}#}#K)}-6}#J}#}#K)}-5}#K}#}#J*}-4}#L}#}#J)}#$-4}#L}#}#I)}#%-3}#M}#}#H)}#&-2}#N}#}#H(}#'-1}#P}#}#F)}#'-1}#P}#}#E)}#(-0}#Q}#}#E)}#(-/}#<}#}#Z)}#)-.}#=}#}#Z(}#*-.}#=}#}#Z(}#*-.}#=}#}#Y(}#+--}#>}#}#Y(}#+-,}#?}#}#Y(}#+-+}#@}#}#Y&}#--*}#A}#}#Y&}#--)}#B}#}#X&}#.-(}#C}#}#X&}#.-(}#C}#}#X&}#.-'}#D}#}#X&}#.-'}#D}#}#X&}#.-&}#E}#}#}#f-%}#F}#}#}#f-$}#G}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#f}#R}#}#}#J}#n}#}#}#J}#n}#}#}#J}#n}#}#}#J}#n}#}#}#J}#n}#}#}#J}#n}#}#}#J}#n}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#z","p":[[83,33],[90,84],[152,182],[230,95],[395,90],[425,107],[444,148],[352,200],[195,212],[185,280],[180,345],[396,260],[393,345],[112,124],[132,150],[160,58],[23,95]],"p2":[[216,280],[215,336],[410,262],[412,340]],"spiel":[[0,[[56.5,-96.6],[62.3,-98.1],[68.1,-96.6],[68.8,-93.3],[62.3,-92.3],[58.2,-89.7],[56.5,-89.7]]]],"ohr":false,"schweif":0},"07":{"w":474,"h":315,"m":"}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#9}#}#}#%}#}#8}#}#}#&}#}#7}#}#}#'}#}#7}#}#}#'}#}#6}#}#}#(}#}#5}#}#}#)}#}#4}#}#}#*}#}#3}#}#}#+}#}#2}#}#}#,}#}#2}#}#}#,}#}#1}#}#}#-}#}#0}#}#}#.}#}#/}#}#}#/}#}#/}#}#}#/}#}#/}#}#}#/}#}#.}#}#}#0}#}#.}#}#}#0}#}#.}#}#}#0}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#}#-}#}#}#1}#x}#}#}#@}#x}#}#}#@}#u}#}#}#C}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#t}#}#}#D}#s}#}#}#E}#s}#}#}#E}#s}#}#}#E}#r}#}#}#F}#r}#}#}#F}#r}#}#}#F}#r}#}#}#F}#q}#}#}#G}#q}#}#}#G}#q}#}#}#G}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#o}#}#}#I}#o}#}#}#I}#o}#}#}#I}#n}#}#}#J}#n}#}#}#J}#n}#}#}#J}#m}#}#}#K}#m}#}#}#K}#m}#}#}#K}#l}#}#}#L}#l}#}#}#L}#l}#}#}#L}#l}#}#}#L}#l}#}#}#L}#l}#}#}#L}#k}#}#}#M}#k}#}#}#M}#k}#}#}#M}#k}#}#}#M}#k}#}#}#M}#k}#O&}#x}#k}#O'}#w}#k}#N)}#v}#j}#O*}#u}#j}#O}#}#}#i}#O}#}#}#h}#P}#}#}#h}#P}#}#}#h}#P}#}#}#h}#P}#}#}#h}#P}#}#}#h}#P}#}#}#h}#P}#}#}#h]&m}#}#}#h]&n}#}#}#f](m}#}#}#f\\*l}#}#}#f\\+k}#}#}#f[-j}#}#}#fZ0h}#}#}#fZ1h}#}#}#eY4}#}#c}#hX7}#}#a}#hX=}#}#[}#hW?}#}#Z}#hV@Q&}#}#)}#hUAP(}#}#(}#iSAP)}#}#(}#iS=S*}#}#(}#jQ;U+}#}#}#c/Q8V-}#}#}#g-O8S/}#}#}#j+Y,I((1}#}#}#j,}#+=}#}#}#j,}#+>}#}#}#g.}#+>}#}#}#g.}#+>}#}#}#g.}#+>}#}#}#j+}#+>}#}#}#j+}#&D}#}#}#j*}#&D}#}#}#k)}#&E}#}#}#j*}#%E}#}#}#k)}#%E}#}#}#k)}#%E}#}#}#k*}#$F}#}#}#j*}#$F}#}#}#k*|G}#}#}#l*{H}#}#}#k+yI}#}#}#k+yJ}#}#}#j,wK}#}#}#k+vM}#}#}#j+uO}#}#}#i,tO}#}#}#j+s}#}#N}#l+r}#}#O}#l+r}#}#O}#l,p}#}#P}#l,p}#}#P}#m+o}#}#Q}#m+n}#}#R}#m+m}#}#S}#m,k}#}#T}#m-j}#}#T}#m.i}#}#T}#m.h}#}#U}#m/f}#}#V}#m/e}#}#}#}#Tc}#}#}#}#Uc}#}#}#}#Vb}#}#}#}#Va}#}#}#}#W`}#}#}#}#X_}#}#}#}#Z]}#}#}#}#[]}#}#}#}#[]}#}#}#}#[\\}#}#}#}#\\[}#}#}#}#]Z}#}#}#}#^Y}#}#}#}#_Y}#}#}#}#_X}#}#}#}#`W}#}#}#}#`X}#}#}#}#`X}#}#}#}#`Y}#}#}#}#_Y}#}#}#}#_Y}#}#}#}#`X}#}#}#}#`X}#}#}#}#`X}#}#}#}#`X}#}#}#}#`X}#}#}#}#`X}#}#}#}#`X}#}#}#}#aW}#}#}#}#aW}#}#}#}#aW}#}#}#}#aW}#}#}#}#aW}#}#}#}#aW}#}#}#}#bV}#}#}#}#bV}#}#}#}#bV}#}#}#}#bV}#}#}#}#eS}#}#}#}#eT}#}#}#}#dS}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#a","p":[[141,62],[157,96],[148,162],[187,108],[280,112],[295,117],[302,150],[255,170],[190,183],[172,220],[175,268],[288,220],[290,266],[147,118],[147,140],[170,85],[138,119]],"p2":[[160,215],[160,262],[275,222],[278,262]],"ohr":true,"schweif":0.3},"08":{"w":474,"h":317,"m":"}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#D}#}#}#t}#E}#}#}#s}#H}#}#}#p}#L}#}#}#l}#Q}#}#}#g}#Q}#}#}#g}#U}#}#}#c}#V}#}#}#b}#W}#}#}#a}#Z}#}#}#^}#[}#}#}#]}#]}#}#}#[}#A(;}#}#}#Z}#A*9}#}#}#Z}#A,;}#}#}#V}#A/9}#}#}#U}#A1:}#}#}#R}#A5()+}#}#}#R}#A5()+}#}#}#R}#A@(}#}#}#U}#A}#}#}#w}#A}#}#}#w}#A}#}#}#w}#A}#}#}#w}#A}#}#}#w}#A}#}#}#w}#;}#}#}#}}#;}#}#}#}}#;}#}#}#}}#>}#}#}#z}#?}#}#}#y}#?}#}#}#y}#G}#}#}#q}#G}#}#}#q}#G}#}#}#q}#G}#}#}#q}#G}#}#}#q}#G}#}#}#q}#G}#}#}#q}#I}#}#}#o}#L}#}#}#l}#M}#}#}#k}#N}#}#}#j}#O}#}#}#i}#O}#}#}#i}#O}#}#}#i}#T}#}#}#d}#U}#}#}#c}#UA'}#}#}#A}#U>*}#}#}#A}#V=+}#}#}#@}#V=,}#}#}#?}#V<-}#}#}#?}#W;.}#}#}#>}#W;.}#u}#}#}#%6.}#u}#}#}#&12}#q}#}#}#+,4}#s}#}#}#++5}#s}#}#}#,)6}#s}#}#}#H}#q}#}#}#G}#q}#}#}#G}#r}#}#}#F}#r}#}#}#D}#t}#}#}#Dq&}#$}#}#}#Cq&}#$}#}#}#Dp&}#$}#}#}#Gl&}#%}#}#}#Gi)}#%}#}#}#Gi)}#%}#}#}#Gi)}#%}#}#}#Gi)}#%}#}#}#Ao)}#%}#}#}#@o*}#%}#}#}#?p*}#%}#}#}#?p*}#%-}#=}#uq)}#%-}#=}#vq(}#$.}#=}#vq(}.}#>}#wp){/}#>}#yn){/}#>}#yk,{/}#>}#zh/y0}#>}#zh0x.}#@}#zh0w/}#@}#yi&&*v0}#@}#yo*`}#}#}#_p*_}#}#}#]r*_}#}#}#]s)_}#}#}#]s*^}#}#}#]t)^}#}#}#\\u*]}#}#}#\\u*]}#}#}#Yy)]}#}#}#Yy*\\}#}#}#Yz)\\}#}#}#Yz*[}#}#}#Yz*[}#}#}#Yz*[}#}#}#V}+T}#}#}#\\}+T}#}#}#\\}#$*T}#}#}#\\}#$*T}#}#}#\\}#$+?&-}#}#}#dy/=}#}#}#sx0=}#}#}#sw1=}#}#}#s0&''^2=}#}#}#s0/[4=}#}#}#s04T69}#}#}#y.5S69}#}#}#z-5J&(5;&(}#}#}#s,6I&&7C}#}#}#s,6I&&6D}#}#}#s,6I<D}#}#}#s)9I<>}#}#}#|&:H<>}#}#}#|&:H;?}#}#}#|&:E=@}#}#}#{';D9D}#}#}#{+8B9E}#}#}#z,8A9F}#}#}#z,:>9G}#}#}#z,;;;G}#}#}#z+A1@G}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#W","p":[[75,28],[88,80],[115,140],[190,62],[330,60],[355,80],[362,110],[305,163],[168,170],[150,215],[142,272],[360,215],[380,262],[97,100],[106,120],[140,35],[36,118]],"p2":[[160,212],[158,268],[350,215],[370,258]],"ohr":true,"schweif":0},"09":{"w":474,"h":315,"m":"#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#v:}#}#}#I}#o}#}#}#I}#o}#}#}#I}#o}#}#}#I}#o}#}#}#I}#o}#}#}#I}#o}#}#}#I}#o}#}#}#I}#|}#}#}#<}#|}#}#}#<}#|}#}#}#<}#|}#}#}#<}#|}#}#}#<}#|}#}#}#<}#}}#}#}#;}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#$}#}#}#:}#}#%-&}#}#}#,}#}#&,&}#}#}#,}#}#&+/}#}#}#$}#}#((1}#}#}}#}#<}#}#|}#}#=}#}#{}#}#>}#}#z}#}#?}#}#y}#}#?}#}#y}#}#?}#}#y}#}#2',}#}#y}#}#2(+}#}#y}#}#2(+}#}#y}#}#2)*}#}#y}#}#1+(}#}#z}#}#1,'}#}#z}#}#1,'}#}#z}#}#0-'*(}#}#n}#}#0.&*)}#}#m}#}#08)}#}#m}#}#08*}#}#l}#}#08*}#}#l}#}#18)}#}#l}#}#18)}#}#l}#}#27)}#}#l}#}#36)}#}#l}#}#46'}#}#m}#}#46'}#}#m}#}#55&}#}#n}#}#5}#}#}#)}#}#5}#}#}#)}#j74}#}#}#)}#j74}#}#}#)}#i84}#}#}#)}#h94}#}#}#)}#h94}#}#}#)}#g:4}#}#}#)}#f;5}#}#}#(}#e;6}#}#}#(}#e;6}#}#}#(}#e;6}#}#}#(}#d;7}#}#}#(}#c<6}#}#}#)}#c<5}#}#}#*}#b>4}#}#}#*}#a?3}#}#}#+}#`@3}#}#}#+}#`@2}#}#}#,}#_A1}#}#}#-}#^B/}#}#}#/}#^B/}#}#}#/}#]C.}#}#}#0}#]C.}#}#}#0}#\\D.}#8.}#j}#[D/}#09}#g}#[D/}#-<}#g}#[D/}#-<}#g}#ZD0}#-;}#h}#YE0}#07}#i}#}#.}#33}#j}#}#.}#8-}#k}#}#.}#:+}#k}#}#/}#9*}#l}#}#/}#:(}#m}#}#0}#:&}#n}#}#1}#}#}#-}#}#3}#}#}#+}#}#3}#}#}#+}#}#3}#}#}#+}#}#3}#}#}#+}#}#4}#}#}#*}#}#6}#}#}#(}#}#6}#}#}#(}#}#6}#}#}#(}#}#6}#}#}#(}#}#5}#}#}#)}#}#5}#}#}#)}#}#4}#}#}#*}#}#4}#}#}#*}#}#4o'}#}#4}#}#4n*}#}#2}#}#4n0}#}#,}#}#5l4}#}#)}#}#6k9}#}#$}#}#8h<}#|}#}#8h<}#|}#}#9g=}#{}#}#:f>}#z}#}#:f@}#x}#}#;\\''B}#w}#}#;[L}#v}#}#=XM}#v}#}#>WN}#u}#}#?-'HO}#t}#}#@+)GO}#t}#}#NFP}#t}#}#ODR}#s}#}#ODR}#s}#}#OCS}#s}#}#O0(0U}#r}#}#O/*.V}#r}#}#O.,*Z}#q}#}#P,k}#q}#}#P+m}#p}#}#S'o}#o}#}#}#I}#o}#}#}#I}#o}#}#}#I}#o}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#H}#p}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#}#e","p":[[168,55],[172,92],[176,140],[240,118],[330,138],[350,145],[352,165],[300,190],[225,195],[135,222],[117,256],[385,240],[418,282],[172,108],[172,124],[205,80],[120,106]],"ohr":false,"genick":"dunkel","schweif":0}};
/* Vorlagen je Stufe (Sponenberg a–i, Mischungen, Fotos NN) – feste Auswahl je Pferd über den Seed */
const SPLASH_LISTE = [["a","b","ab","01"],["c","d","cd","02","03","07","09","12","15","16","17","18","20","22"],["e","f","ef","04","06","08","10","13","14","19"],["g","h","i","05","11","21"]];
/* Splash (Dome 11.12.2026): reicht das Kopfweiß der Vorlage ans Auge? (für blaue Augen in index.html kopfZeichen) – gleiche Variante wie in zeichnePferd (Seed + "-splash8") */
function splashAugeWeiss(seed, mst) {
  if (typeof SPLASH_SPON === "undefined" || typeof KOPF_NEU === "undefined") return null;
  if (mst === 0) return null;   /* Stufe 0 (wenig Weiß, z. B. SW2): Kopf bekommt das normale Abzeichen statt des Vorlagen-Kopfweißes (Dome 13.12.2026) */
  const SP = SPLASH_SPON, KN = KOPF_NEU, LST = SPLASH_LISTE[Math.max(0, Math.min(3, mst))], wahl = LST[Math.floor(zufall(seed + "-splash8")() * LST.length)], SD = /^\d\d$/.test(wahl) ? SPLASH_FOTO[wahl] : null, PW = SD ? SD.w : 160, PH = SD ? SD.h : 122;
  const welche = SD ? [wahl] : wahl.split("");
  const kh = [[KN.gap.x, KN.gap.y], [KN.kap.basis.x, KN.kap.basis.y], [KN.nase.x, KN.nase.y]];
  const inPg = (pg, x, y) => { let c = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) { const [xi, yi] = pg[i], [xj, yj] = pg[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const weiss = k => { const r = SD ? SD.m : SP.m[k], a = new Uint8Array(PW * PH); let p = 0, cur = 0; for (let n = 0; n < r.length; n++) { const z = r.charCodeAt(n) - 35; a.fill(cur, p, p + z); p += z; cur ^= 1; }
    const z = SD ? SD.p : SP.p[k], zi = [z[0], z[1], z[16]];   /* affine Abbildung aus 3 Punkten (exakt) */
    const det = (kh[1][0] - kh[0][0]) * (kh[2][1] - kh[0][1]) - (kh[2][0] - kh[0][0]) * (kh[1][1] - kh[0][1]);
    const abb = (x, y) => { const u = ((x - kh[0][0]) * (kh[2][1] - kh[0][1]) - (kh[2][0] - kh[0][0]) * (y - kh[0][1])) / det, w = ((kh[1][0] - kh[0][0]) * (y - kh[0][1]) - (x - kh[0][0]) * (kh[1][1] - kh[0][1])) / det;
      return [zi[0][0] + u * (zi[1][0] - zi[0][0]) + w * (zi[2][0] - zi[0][0]), zi[0][1] + u * (zi[1][1] - zi[0][1]) + w * (zi[2][1] - zi[0][1])]; };
    const A = KN.augeMitte; let n = 0;
    for (const [dx, dy] of [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30], [21, 21], [-21, 21], [21, -21], [-21, -21]]) { const x = A.x + dx, y = A.y + dy; let w = null;
      if (SD && SD.kopf) for (let i = SD.kopf.length - 1; i >= 0 && w === null; i--) if (inPg(SD.kopf[i][1], x, y)) w = SD.kopf[i][0] ? 1 : 0;   /* Kopf-Korrekturen der Foto-Vorlage */
      if (w === null) { const [px, py] = abb(x, y), i = Math.max(0, Math.min(PW - 1, Math.round(px))), j = Math.max(0, Math.min(PH - 1, Math.round(py))); w = a[j * PW + i] ? 0 : 1; }
      n += w; }
    return n; };
  return welche.reduce((s, k) => s + weiss(k), 0) / welche.length >= 3;   /* mind. 3 von 9 Punkten um das Auge weiß = Weiß berührt/umschließt das Auge */
}
/* Splash ab Stufe 1: welches Kopfabzeichen zeigt die Vorlage? (Dome 13.12.2026: Text im Pferdebuch = Zeichnung) – misst das Weiß der gewählten Vorlage am Auge (9 Punkte), auf dem Nasenrücken (3 Punkte zwischen Auge und Nase) und an der Wange (4 Punkte) */
function splashKopfMass(wahl) {
  const SP = SPLASH_SPON, KN = KOPF_NEU, SD = /^\d\d$/.test(wahl) ? SPLASH_FOTO[wahl] : null, PW = SD ? SD.w : 160, PH = SD ? SD.h : 122, welche = SD ? [wahl] : wahl.split("");
  const kh = [[KN.gap.x, KN.gap.y], [KN.kap.basis.x, KN.kap.basis.y], [KN.nase.x, KN.nase.y]];
  const inPg = (pg, x, y) => { let c = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) { const [xi, yi] = pg[i], [xj, yj] = pg[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const messen = k => { const r = SD ? SD.m : SP.m[k], a = new Uint8Array(PW * PH); let p = 0, cur = 0; for (let n = 0; n < r.length; n++) { const z = r.charCodeAt(n) - 35; a.fill(cur, p, p + z); p += z; cur ^= 1; }
    const z = SD ? SD.p : SP.p[k], zi = [z[0], z[1], z[16]], det = (kh[1][0] - kh[0][0]) * (kh[2][1] - kh[0][1]) - (kh[2][0] - kh[0][0]) * (kh[1][1] - kh[0][1]);
    const abb = (x, y) => { const u = ((x - kh[0][0]) * (kh[2][1] - kh[0][1]) - (kh[2][0] - kh[0][0]) * (y - kh[0][1])) / det, w = ((kh[1][0] - kh[0][0]) * (y - kh[0][1]) - (x - kh[0][0]) * (kh[1][1] - kh[0][1])) / det;
      return [zi[0][0] + u * (zi[1][0] - zi[0][0]) + w * (zi[2][0] - zi[0][0]), zi[0][1] + u * (zi[1][1] - zi[0][1]) + w * (zi[2][1] - zi[0][1])]; };
    const wf = (x, y) => { let w = null; if (SD && SD.kopf) for (let i = SD.kopf.length - 1; i >= 0 && w === null; i--) if (inPg(SD.kopf[i][1], x, y)) w = SD.kopf[i][0] ? 1 : 0;
      if (w === null) { const [px, py] = abb(x, y), i = Math.max(0, Math.min(PW - 1, Math.round(px))), j = Math.max(0, Math.min(PH - 1, Math.round(py))); w = a[j * PW + i] ? 0 : 1; } return w; };
    const A = KN.augeMitte, Nz = KN.nase; let n = 0, m = 0, c = 0;
    for (const [dx, dy] of [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30], [21, 21], [-21, 21], [21, -21], [-21, -21]]) n += wf(A.x + dx, A.y + dy);
    for (const t of [.35, .65, .95]) m += wf(A.x + (Nz.x - A.x) * t, A.y + (Nz.y - A.y) * t);
    for (const [dx, dy] of [[45, 40], [60, 70], [20, 70], [80, 20]]) c += wf(A.x + dx, A.y + dy);
    return [n, m, c]; };
  const s = welche.map(messen); return s.reduce((t, x) => t.map((v, i) => v + x[i] / s.length), [0, 0, 0]);
}
function splashKopfArt(seed, mst) {
  if (typeof SPLASH_SPON === "undefined" || typeof KOPF_NEU === "undefined" || !(mst > 0)) return null;
  const LST = SPLASH_LISTE[Math.max(0, Math.min(3, mst))], wahl = LST[Math.floor(zufall(seed + "-splash8")() * LST.length)], [n, m, c] = splashKopfMass(wahl);
  return n >= 6 && m >= 2.5 ? "laterne" : n >= 3 ? "breiteBlesse" : m >= 2 ? "blesse" : m >= 1 ? "schmaleBlesse" : n >= 1 ? "stern" : "keine";
}
function glatt(pts, zu = true, t = 1) {
  const n = pts.length;
  const g = i => zu ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0].x)},${f(pts[0].y)}`;
  const end = zu ? n : n - 1;
  for (let i = 0; i < end; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += `C${f(p1.x + (p2.x - p0.x) / 6 * t)},${f(p1.y + (p2.y - p0.y) / 6 * t)} ${f(p2.x - (p3.x - p1.x) / 6 * t)},${f(p2.y - (p3.y - p1.y) / 6 * t)} ${f(p2.x)},${f(p2.y)}`;
  }
  return zu ? d + "Z" : d;
}
const eckig = pts => "M" + pts.map(p => `${f(p.x)},${f(p.y)}`).join("L") + "Z";

function zufall(seedStr) {
  let h = 1779033703;
  for (const c of String(seedStr)) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19);
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

/* 23.12.2026 (Dome: „bei allen die ein brand bekommen auch ein brand sichtbar einbauen“): Lage der Brände auf dem Fell. Breite des Zeichenfelds in Anteilen der Widerristhöhe (0,08 mit Rand ≈ 11 cm Zeichen beim Warmblut, wie die echten Eisen) */
const BRAND_GR = { heiss: .08, kalt: .15, halsKalt: .1 };   /* Gefrierbrand am Hals kleiner (Dome 23.12.2026: „zu großes Brandzeichen“) */
/* Lage der Brände nach Domes Markierungen vom 23.12.2026: Hinterhand bei allen Rassen an derselben Stelle (Mitte des ganzen Zeichens), Sattellage = Linie unter dem Rücken, Hals = direkt unter der Mähne */
const BRAND_LAGE = { hinten: [.877, .625], sattel: [.396, .157, 4], hals: [.45, .108] };
const US_BRAND_TIEF = .078, US_BRAND_MITTE = .45;   /* Abstand Kamm – Gefrierbrand in Anteilen der Widerristhöhe */
let _uid = 0;

// ---------- Zeichnen ----------
// Liefert { svg: "<g>…</g>", box: {minX,maxX,minY} } in Pferde-Einheiten (Widerrist = 100)
// Exterieur (PLAN-MERKMALE M1): opt.bau = Abweichung vom Zuchtziel in Streuungen (σ) für rahmen, halsL, halsA, kruppe, fundament, muskel – je σ 5 %, höchstens ±15 % vom Rassenwert (ab ±3 σ)
// rahmen → Rumpflänge (Tiefe halb), halsL → Halslänge, halsA → Halswinkel, fundament → Beindicke, muskel → Hinterhand (Mähnenkamm etwas), kruppe → Kruppenneigung (waagerecht = weniger Neigung)
function bauK(k, bau) {
  if (!bau) return k;
  const f = key => 1 + 0.05 * Math.max(-3, Math.min(3, bau[key] || 0)), fr = f("rahmen"), fm = f("muskel"), ft = Math.max(-1, Math.min(1, bau.typF || 0)), /* FT3: Friesentyp −1 klassisch-barock … +1 modern: Rumpf tiefer bzw. flacher (= kürzere bzw. längere Beine), Hals kräftiger bzw. leichter */ s = Math.max(-3, Math.min(3, bau.kruppe || 0)) / 3;
  return { ...k, ...(bau.ueber ? { ueber: bau.ueber } : null), len: k.len * fr * (1 + 0.035 * ft), depth: k.depth * (1 + (fr - 1) / 2) * (1 - 0.1 * ft), neck: k.neck * f("halsL") * (1 + 0.035 * ft), nAng: k.nAng * f("halsA"), legT: k.legT * f("fundament") * (1 - 0.08 * ft), hq: (k.hq || 1) * fm * (1 - 0.045 * ft), crest: k.crest * (1 + (fm - 1) / 2) * (1 - 0.35 * ft), ...(ft ? { maneLen: k.maneLen * (1 - 0.15 * ft), vol: k.vol * (1 - 0.12 * ft), tvol: (k.tvol || 1) * (1 - 0.1 * ft) } : null),
    croup: (k.croup || 0) - 0.6 * s };   /* 10.12.2026 (Dome, E5): Kruppenneigung sichtbar – abfallende Kruppe senkt den Schweifansatz, waagerechte hebt ihn (vorher kaum zu sehen) */
}
const HALS_KURZ = 0.9, HALS_KURZ_AB = 0.52;   // Dome 25.10.: normale Hälse wirkten zu lang
// ---------- Skelett (Dome 30.10.): zeichnungen/skelett.svg + skelett-punkte.json → skelett.js (window.SKELETT), wird teilweise verformt über die Pferdeform gelegt. Austauschbar: neue SVG + Punkte, werkzeuge/skelett-export.js ----------
function skelettSVG(Z, SK, uid, deckkraft) {
  const D = SK.daten, W = D.breite, pk = n => { const q = D.punkte[n]; if (!q) throw new Error("Skelettpunkt fehlt: " + n); return q; }, zl = n => { const q = Z[n]; if (!q) throw new Error("Zielpunkt fehlt: " + n); return q; };
  const spiegel = x => D.spiegeln ? W - x : x;
  let defs = "", teile = "";
  D.teile.forEach((t, i) => {
    const F = t.fit; let tf;
    if (F.typ === "aehnlich") {
      const [[a1, b1], [a2, b2]] = F.paare, m1 = [spiegel(pk(a1)[0]), pk(a1)[1]], m2 = [spiegel(pk(a2)[0]), pk(a2)[1]], g1 = zl(b1), g2 = zl(b2);
      const dx = m2[0] - m1[0], dy = m2[1] - m1[1], den = dx * dx + dy * dy, ex = g2.x - g1.x, ey = g2.y - g1.y, ar = (ex * dx + ey * dy) / den, ai = (ey * dx - ex * dy) / den;
      tf = (x, y) => { const mx = spiegel(x) - m1[0], my = y - m1[1]; return [g1.x + ar * mx - ai * my, g1.y + ai * mx + ar * my]; };
    } else if (F.typ === "achsen") {
      const [[xa, xb], [xc, xd]] = F.x, [[ya, yb], [yc, yd]] = F.y, mx1 = spiegel(pk(xa)[0]), mx2 = spiegel(pk(xc)[0]), ax = (zl(xd).x - zl(xb).x) / (mx2 - mx1), ay = (zl(yd).y - zl(yb).y) / (pk(yc)[1] - pk(ya)[1]);
      tf = (x, y) => [zl(xb).x + ax * (spiegel(x) - mx1), zl(yb).y + ay * (y - pk(ya)[1])];
    } else {   // "hoehe": Maßstab aus der Höhe zwischen zwei Punkten, in x gleich skaliert
      const [[ya, yb], [yc, yd]] = F.y, s = (zl(yd).y - zl(yb).y) / (pk(yc)[1] - pk(ya)[1]), mxr = spiegel(pk(F.x[0])[0]), gx = zl(F.x[1]).x;
      tf = (x, y) => [gx + s * (spiegel(x) - mxr), zl(yb).y + s * (y - pk(ya)[1])];
    }
    const o = tf(0, 0), ex = tf(1, 0), ey = tf(0, 1), m = [ex[0] - o[0], ex[1] - o[1], ey[0] - o[0], ey[1] - o[1], o[0], o[1]].map(v => +v.toFixed(5)).join(" ");
    defs += `<clipPath id="sk${i}-${uid}">${t.clip.map(([x1, y1, x2, y2]) => `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}"/>`).join("")}</clipPath>`;
    teile += `<g transform="matrix(${m})"><g clip-path="url(#sk${i}-${uid})">${SK.svg}</g></g>`;
  });
  return `<defs>${defs}</defs><g class="skelett" opacity="${deckkraft === true ? .75 : deckkraft}" pointer-events="none">${teile}</g>`;
}
function skelettLaden(fertig) {   // lädt skelett.js erst, wenn es gebraucht wird (0,7 MB)
  if (typeof SKELETT !== "undefined") return fertig && fertig();
  const s = document.createElement("script"); s.src = "skelett.js"; s.onload = () => fertig && fertig(); document.head.appendChild(s);
}

function zeichnePferd(rasseId, farbId, opt = {}) {
  { const LX = FARBEN[farbId] && FARBEN[farbId].lexOpt; if (LX) opt = { ...LX, ...opt }; }   // v486: Enzyklopädie-Einträge bringen ihre Zeichnung mit (Rabicano, Brindle, Lp …)
  // Körpertyp: duenn | sportlich | normal | dick
  const typ = opt.typ || "normal";
  const TYP = { duenn: { bauch: -1, hq: 0.88, crest: -0.03, legT: 0.94 }, sportlich: { bauch: -0.45, hq: 1.07, crest: 0.025, legT: 1 }, normal: { bauch: 0, hq: 1, crest: 0, legT: 1 }, dick: { bauch: 1, hq: 1.12, crest: 0.07, legT: 1.04 } }[typ] || { bauch: 0, hq: 1, crest: 0, legT: 1 };
  const FZ = opt.fz || 0, fzI = a => a[Math.max(0, FZ - 1)], fzM = FZ && FZ < 5 ? 5 - FZ : 0, fzD = FZ > 5 ? FZ - 5 : 0;
  const MU = FZ && opt.alterStufe !== "fohlen" && opt.alterStufe !== "jaehrling" ? [0, .5, 1][opt.mu || 0] * fzI([0, 0, .5, 1, .9, .65, .25, 0, 0]) : 0;
  if (FZ) Object.assign(TYP, { bauch: fzI([-1.3, -1.0, -.7, -.38, 0, .28, .6, 1, 1.45]), hq: fzI([.76, .84, .91, .96, 1, 1.02, 1.05, 1.09, 1.13]), crest: fzI([-.125, -.085, -.05, -.018, 0, .008, .022, .042, .066]) + MU * .014, legT: fzI([.92, .94, .96, .98, 1, 1, 1.01, 1.015, 1.02]) });
  const TR = Math.max(0, Math.min(1, opt.trag || 0)); const TB = Math.pow(TR, .65);   /* hinterer Bauch schon zur halben Zeit deutlich (Domes Linien) */   /* tragende Stute (24.12.2026): der Bauch hängt tief und rund, am tiefsten hinter der Mitte; Brust und Hals bleiben */
  const R = rasseById(rasseId), stufe = opt.alterStufe || null, kBasis = bauK({ ...R.k, ...ALTERS_K(stufe, R.k), ...(opt.k || {}) }, opt.bau);   // M1: Exterieur des Pferdes wirkt nach dem Alter als Faktor (höchstens ±15 %)
  /* Silver: dunklere Körper zeigen Apfelung (silver dapple), „Chocolate“ ohne – Quelle horsesandus.com */
  /* Jahreszeit (opt.silSaison 0 Frühling, 1 Sommer, 2 Herbst, 3 Winter): Apfelung zeigt sich im glatten Sommerfell am stärksten, im dichten Winterfell gar nicht (Quellen: thehorse.com, horseracingsense.com zu Dapples; für Silber selbst keine Farbumschlag-Quelle gefunden) */
  if (opt.silK != null && opt.aepfelStufe == null && stufe !== "fohlen" && ((farbId === "silverbay" && opt.silK > .6) || (farbId === "windfarben" && opt.silK > .3 && opt.silK < .85))) opt = { ...opt, aepfelStufe: farbId === "silverbay" ? (opt.silK > .85 ? 2 : opt.silK > .72 ? 1 : 0) : (opt.silK < .5 ? 1 : 0) };
  if (opt.silSaison != null && opt.aepfelStufe != null && opt.silK != null) { const m = opt.silSaison === 3 ? -9 : opt.silSaison === 1 ? 0 : -1, ns = opt.aepfelStufe + m; opt = { ...opt, aepfelStufe: ns < 0 ? undefined : ns }; }   /* helles Grulla-Grau (silK unter .3) ohne Apfelung wie im Foto */
  if (R.k.neck >= HALS_KURZ_AB && !(opt.k && opt.k.neck != null)) kBasis.neck *= HALS_KURZ;   // v846 (Dome 25.10.): Hälse normaler Länge 10 % kürzer, kurze Hälse (< .52) bleiben
  const k = { ...kBasis, hq: (kBasis.hq || 1) * TYP.hq, crest: fzM ? kBasis.crest + (-.13 - kBasis.crest) * [.2, .43, .68, .95][fzM - 1] + MU * .03 : kBasis.crest + TYP.crest, legT: kBasis.legT * TYP.legT, nk: Math.max(kBasis.nk || 0, typ === "dick" ? 0.7 : fzD > 1 ? [0, .2, .4, .6][fzD - 1] : 0) }, C0 = (c => opt.dunCh && !c.stripe ? { ...c, body: mix(c.body, "#f3ead8", .16), stripe: mix(c.mane, c.body, .2) } : c)(musterStufeFarbe(FARBEN[farbId] || FARBEN.schimmel, opt.musterStufe)), C = russStufeFarbe(silberFarbe(C0, farbId, opt.silTon, opt.silK, opt.silB, stufe, opt.silM), russAlterOpt(farbId === "russbuckskin" && opt.russStufe == null && (opt.fohlenFell != null ? opt.fohlenFell : stufe === "fohlen" ? 1 : 0) >= .9 ? { ...opt, russStufe: 0 } : opt, opt.fohlenFell != null ? opt.fohlenFell : (stufe === "fohlen" ? 1 : 0)));   /* Rußung: weicher Verlauf nach Alter (Dome 15.12.2026) */   // FG10 14.12.: Sooty-Stufe 0-3 (opt.russStufe)   // Dome 30.10.: Dun Champagne – Falbe + Champagne: etwas heller, mit Aalstrich
  const uid = "p" + (++_uid);
  const rnd = zufall(opt.seed || rasseId + farbId);
  const hengst = opt.geschlecht === "Hengst";
  const H = 100, L = k.len * H * 0.92, D = k.depth * H, Lg = H - D - 4;
  const bottom = -Lg, top = bottom - D;
  const w = k.legT * H * 0.8, hh = Math.max(3.5, w * 0.72);
  const croupY = -H + 2 + k.croup * 2.5 - (k.ueber || 0) * .65;   /* überbaut: cm bei 160 cm Stockmaß, sichtbar, aber nicht übertrieben (Dome 24.12.) */
  const hq = k.hq || 1;
  /* Hinterhand-Muskeln in 3 Stufen (opt.hhS 0 noch schwach, 1 gut im Aufbau, 2 kräftig; Dome 22.12.2026). Umriss und Relief nach Fotos und der MASS-Skala (Herbst 2022: unter dem Hüfthöcker eingefallen – flach – gewölbt) */
  const HHZ = opt.hhS == null || typ === "duenn" || typ === "dick" || stufe === "fohlen" || stufe === "jaehrling" || (opt.fz && (opt.fz < 3 || opt.fz > 7)) ? null : [-1, 0, 1][opt.fz ? Math.min(opt.hhS, (opt.mu || 0) + 1, opt.fz === 3 ? 1 : 2) : opt.hhS], HF = [0, 0, .55, 1, 1, .8, .3, 0, 0][(opt.fz || 5) - 1], hhU = HHZ && HF > .5 ? HHZ : 0, hhP = (v, st) => hhU > 0 ? st : hhU < 0 ? -v : 0;   /* v = Abzug bei schwach, st = Zuschlag bei kräftig */
  // Mähnenlänge: natürliche Länge der Rasse oder geschnitten (opt.maehne: steh | kurz | mittel | lang)
  const natur = naturMaehne(rasseId);
  const laenge = opt.maehne || natur;
  const mstil = laenge === "steh" ? "fjord" : laenge === "kurz" ? "kurz" : "lang"; // lang, mittel und extralang teilen sich die Zeichnung
  const maneLenE = laenge === "kurz" ? 0.085 : laenge === "mittel" ? (natur === "mittel" ? k.maneLen : 0.15) : laenge === "lang" ? (natur === "lang" ? k.maneLen : 0.26) : laenge === "extralang" ? Math.max(0.42, (natur === "lang" ? k.maneLen : 0.26) * 1.4) : 0;
  const crest = k.crest + (hengst ? 0.04 : 0);
  const alle = []; // für Bounding-Box
  const merke = arr => { alle.push(...arr); return arr; };

  // Farben
  const MST = Math.min(C.pattern === "overo" ? 2 : 3, opt.musterStufe == null ? 1 : opt.musterStufe), M2 = Math.min(2, MST);   // Frame Overo hat in echt höchstens etwa die Hälfte Weiß – „fast weiß“ sieht aus wie „viel“   // v439 Muster-Ausprägung: 0 wenig · 1 typisch · 2 viel · 3 fast weiß (v440)
  const weissMuster = ["tobiano", "tovero", "splash", "sabino"].includes(C.pattern), fastWeiss = MST === 3 && weissMuster;
  const DW = opt.dw == null ? null : opt.dw;   // v440 Dominant White (Gen W): 0 wenig · 1 typisch · 2 viel · 3 ganz weiß
  const ganzWeiss = fastWeiss || DW >= 2;
  const MG = opt.glanz != null ? opt.glanz : C.glanzLex || (k.metallic ? 1 : 0), fidT = C.lexBasis || farbId, bronzeOpt = opt.bronze || C.bronzeLex;   // v485: Lexikon-Einträge (Enzyklopädie) mit festem Glanz/Ton   // v446 (Dome): Metallglanz 0–1 – nicht jeder Achal-Tekkiner glänzt gleich stark, Mischlinge anteilig
  const bronze = MG > .3 && !!bronzeOpt && /buckskin/.test(fidT), perl = MG > .3 && !!bronzeOpt && /isabell|perlino/.test(fidT);   // v482: Perlglanz – Isabell (Doppel-Cream) golden-perlmuttfarben statt silbrig   // v482 (Dome): Bronzeglanz – heller, rosig-goldener Buckskin
  const gold = !bronze && MG > .3 && /palomino|buckskin|falbe/i.test(fidT) && !/mausfalbe|gelbfalbe|smokygrulla/.test(fidT);   // v479: Mausfalbe (schwarzbasiert) und Weißfalbe nicht golden   // v443: Achal-Tekkiner „Gold“ – satteres Goldgelb, dazu goldener Glanz (unten)
  let body = perl ? mix(C.body, "#ead3a2", .55 * MG) : bronze ? mix(C.body, "#d4a878", .6 * MG) : gold ? mix(C.body, "#e8a92a", .5 * MG) : MG > .3 && /isabell|perlino/.test(farbId) ? mix(C.body, "#dfe3ea", .35 * MG) : C.body;
  let mane = DW === 3 ? "#efebe2" : (LACK_NEU && opt.lp && opt.lp.lack > 0 ? mix(C.mane, "#ecdcb8", Math.min(.8, opt.lp.lack * .85)) : C.mane), head = DW === 3 ? "#f4f1ea" : C.head || body;
  if (opt.smoky && !gold) { body = mix(body, "#5a4433", .28); mane = mix(mane, "#4a3a2e", .18); if (!C.head) head = body; }   // Dome 30.10.: Smoky Black (eine Anlage Cream auf Rappe) – fast schwarz, leicht bräunlich-matt
  let pts = C.points || null;
  // Dome 30.10.: Fohlenfell – die ersten Monate sehen Fohlen anders aus als später: schwarze mausgrau, Braune mit hellen Beinen, alle anderen etwas heller (opt.fohlenFell 0–1, ohne Angabe beim Fohlen voll)
  const FF = opt.fohlenFell != null ? opt.fohlenFell : (stufe === "fohlen" ? 1 : 0);
  const bkDunkel = farbId === "russbuckskin" || (farbId === "buckskin" && opt.russStufe > 0), bkHell = bkDunkel && FF > 0 && !DW && !C.grau && !opt.grauFohlen;
  if (opt.grauFohlen && !C.grau) { body = mix(body, "#17120f", .38); mane = mix(mane, "#0e0b0a", .4); if (pts) pts = mix(pts, "#0e0b0a", .4); if (C.head) head = mix(head, "#17120f", .38); else head = body; }   // Dome 30.10. (Grey-PDF): Grau-Fohlen sind bei der Geburt besonders dunkel
  else if (FF > 0 && !DW && !C.grau) { const hell = hexRgb(body).reduce((x, y) => x + y) / 3;
    if (hell < 55) { body = mix(body, "#716b66", .6 * FF); mane = mix(mane, "#3d3836", .35 * FF); if (pts) pts = mix(pts, "#57514d", .5 * FF); if (C.head) head = mix(head, "#716b66", .5 * FF); else head = body; }
    else if (bkHell) { body = mix(body, "#bfae9b", .85 * FF); if (!C.head) head = body; mane = mix(mane, "#4a4038", .45 * FF); if (pts) pts = mix(pts, mix(body, "#8d8074", .3), .92 * FF); }   /* OE3 (Dome 22.12.2026): dunkle Buckskins kommen hell graubeige zur Welt, auch die Beine; Foto Echo (Morgan Colors) */
    else { body = mix(body, "#f1e2c8", .2 * FF); if (!C.head) head = body; else head = mix(head, "#f1e2c8", .2 * FF); if (pts && !C.stripe) pts = mix(pts, body, (/buckskin/.test(farbId) ? .85 : .55) * FF); } }
  const hoof = C.pattern === "tobiano" || ganzWeiss ? "#b8a88f" : (C.hoof || "#3b3531");
  const SW = "#f7f5f1", spotFarbe = C.spot || mix(body, pts || body, .35);
  const dunkel = c => opt.hinten ? c : mix(c, "#1b1530", hexRgb(c).reduce((x, y) => x + y) / 3 > 225 ? 0.035 : 0.25);   /* Dome 12.12.2026: Weiß (ausgeschimmelt, Cremello) wird auf der Schattenseite nicht grau */
  const INK = "#090609";   // v492 (Dome): Kontur immer schwarz wie in Domes Zeichnung – bei allen Pferden
  const linie = INK;
  const dunkelWert = hexRgb(body).reduce((x, y) => x + y) / 3;
  const schatten = mix(body, dunkelWert < 60 ? "#000000" : "#2b2240", dunkelWert < 60 ? 0.45 : dunkelWert > 225 ? 0.04 : 0.3);   /* Dome 12.12.2026: weiße/ausgeschimmelte Pferde – Schatten nur leicht, sonst wirkt Weiß grau */
  const licht = dunkelWert < 60 ? mix(body, "#8a9bc0", 0.35) : mix(body, "#ffffff", 0.35);
  const inkFein = (d, sw = 1.3, extra = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" ${extra}/>`;
  let maneOuter = mane, maneStripe = null;
  if (k.mane === "fjord") { maneOuter = "#efe6d2"; maneStripe = C.stripe || mane; }
  // Falben mit Aalstrich: Schopf und Schweif zweifarbig – dunkle Mitte, helle Seiten
  // realistisch: der deutlich zweifarbige Behang (helle Seiten, dunkle Mitte) ist typisch fürs Fjordpferd – andere Falben haben dunklen, einfarbigen Behang
  const dunKern = k.mane === "fjord" ? (C.stripe || null) : null;
  const dunHell = dunKern ? (k.mane === "fjord" ? "#efe6d2" : mstil === "fjord" ? mix(C.body, "#efe6d2", 0.55) : mix(mane, C.body, 0.5)) : null;
  // v440 (Dome): bei viel Weiß sind Mähne und Schweif in Strähnen zweifarbig – weiß dort, wo die Haut darunter weiß ist (Mähne abschnittsweise, Schweif gemischt)
  const rw = zufall((opt.seed || rasseId) + "-strähnen"), maehneWeiss = [];
  let schweifWeiss = 0;
  {
    const ab = (a, l) => { const t1 = a + rw() * Math.max(0, 1 - a - l); maehneWeiss.push([t1, Math.min(1, t1 + l)]); };
    const P_ = C.pattern;
    if (P_ === "tobiano") { if (MST === 1 && rw() < .35) ab(0, .15 + rw() * .15); if (MST === 2) { ab(0, .3 + rw() * .2); if (rw() < .4) ab(0, .15); } if (MST === 3) maehneWeiss.push([0, .72 + rw() * .12]);
      schweifWeiss = [0, rw() < .4 ? .25 : 0, .5, .75][MST]; }
    if (P_ === "tovero") { if (MST === 0 && rw() < .5) ab(0, .2); if (MST === 1) ab(0, .45); if (MST >= 2) maehneWeiss.push([0, MST === 3 ? .88 : .7]); schweifWeiss = [.3, .55, .75, .9][MST]; }
    if (P_ === "sabino") { if (MST === 2 && rw() < .5) ab(0, .2 + rw() * .2); if (MST === 3) maehneWeiss.push([0, .7 + rw() * .2]); schweifWeiss = [0, 0, .3, .7][MST]; }
    if (DW === 2) { ab(0, .4); schweifWeiss = .6; }
  }
  const silG = (id) => C.silW ? `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.silW}"/><stop offset=".4" stop-color="${mane}"/><stop offset="1" stop-color="${mix(mane, "#ffffff", .45)}"/></linearGradient>` : "";
  /* Strähnen-Overlay für die gemischte Silber-Mähne: feine dunkle und helle Haarlinien entlang der Mähne */
  const silMixSVG = (d, id, wink) => { if (!C.silMix) return ""; const nu = (d.match(/-?\d+\.?\d*/g) || []).map(Number), xs = nu.filter((_, i) => i % 2 === 0), ys = nu.filter((_, i) => i % 2 === 1); if (!xs.length) return ""; const x0 = Math.min(...xs) - 12, x1 = Math.max(...xs) + 12, y0 = Math.min(...ys) - 12, y1 = Math.max(...ys) + 12, dk = mix(mane, "#2e231c", .8), sd = ((opt.seed || rasseId) + id).split("").reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 997, 7), st = .45 + .5 * C.silMix, hx = (c) => [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3));
    /* unregelmäßige Haarsträhnen: längs gestrecktes Rauschen (hohe Frequenz quer, niedrige entlang), dunkle und helle Haare, auf die Mähnenform zugeschnitten */
    const [dr, dg, db] = hx(dk);
    return `<clipPath id="${id}c"><path d="${d}"/></clipPath><filter id="${id}f" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".62 .045" numOctaves="2" seed="${sd}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 ${dr} 0 0 0 0 ${dg} 0 0 0 0 ${db} 9 0 0 0 -4.6" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 -9 0 0 0 3.7" result="l"/><feMerge><feMergeNode in="d"/><feMergeNode in="l"/></feMerge></filter><g clip-path="url(#${id}c)" opacity="${st.toFixed(2)}"><g transform="rotate(${wink} ${f((x0 + x1) / 2)} ${f((y0 + y1) / 2)})"><rect x="${f(x0 - 20)}" y="${f(y0 - 20)}" width="${f(x1 - x0 + 40)}" height="${f(y1 - y0 + 40)}" filter="url(#${id}f)"/></g></g>`; };
  let tailCol = DW === 3 ? mane : dunKern ? dunHell : (k.mane === "fjord" ? mix(maneOuter, maneStripe, 0.25) : mane);
  const frost = C.stripe && k.mane !== "fjord" && !ganzWeiss && DW !== 3 ? mix(mane, "#efe6d2", .62) : null;   // Dome 30.10.: Frosting bei jeder Falbe – hellere Haare am Mähnenrand und am Schweifansatz
  if (mstil === "fjord" && k.mane !== "fjord") { maneOuter = dunKern ? dunHell : frost || mane; maneStripe = dunKern || (frost ? mane : null); }   // Stehmähne: mit Aalstrich zweifarbig wie beim Norweger
  if (mstil !== "fjord" && k.mane === "fjord") { maneOuter = mix("#efe6d2", C.stripe || mane, 0.2); maneStripe = null; }

  // --- Rumpf ---
  const rumpf = merke([
    P(0.2 * L, -H), P(0.32 * L, top + 1.2 + 0.6 * (k.sag || 0) + fzM * .5 - fzD * .3), P(0.48 * L, top + 2.6 + (k.sag || 0) + TR * .018 * D + fzM * .7 - fzD * .45 - (k.ueber || 0) * .22), P((0.66 - fzM * .009) * L, top + 1.4 + 0.7 * (k.sag || 0) + fzM * .5 - fzD * .3 - (k.ueber || 0) * .55),
    P((0.8 - fzM * .013) * L, croupY - (fzM ? -.25 * fzM : (hq - 1) * 8 + [0, .1, .5, 1, 1.6][fzD])), ...(hhU ? [P(0.9 * L, croupY - (hq - 1) * 8 + (2.5 + k.croup * 3 + (hq - 1) * 8) * (hhU > 0 ? .2 : .56))] : []), P(L - 0.02 * H, croupY + 2.5 + k.croup * 3 - [0, 0, .3, .6, 1][fzD]),
    P(L + 0.045 * H * hq + hhP(.012, .008) * H, top + 0.3 * D), P(L + 0.04 * H * hq + hhP(.034, .012) * H, top + 0.6 * D), P(L - 0.01 * H + hhP(.03, .014) * H, bottom - 0.05 * D),
    P(0.8 * L, bottom + 0.015 * H + [0, .012, .028, .055, .085][fzD] * D), P(0.71 * L, bottom - 0.1 * D - MU * (FZ > 4 ? .012 : 0) * D + [0, 0, .012, .024, .034][fzD] * D + TYP.bauch * (TYP.bauch < 0 ? 0.16 : FZ ? .13 : 0.09) * D + TB * .32 * D), P(0.55 * L, bottom - 0.02 * D + TYP.bauch * (TYP.bauch < 0 ? 0.1 : 0.13) * D + TB * .365 * D),
    P(0.32 * L, bottom + 1.5 + TYP.bauch * (TYP.bauch < 0 ? 1 : 0.11 * D) + TB * .25 * D), P(0.15 * L, bottom + 0.5 + Math.max(0, TYP.bauch) * 0.04 * D), P(0.03 * L, bottom - 0.1 * D),
    P(-0.055 * H - Math.min(FZ ? .8 : 9, Math.max(0, TYP.bauch)) * 2.5, top + 0.68 * D), P(-0.075 * H, top + 0.45 * D), P(-0.03 * H, top + 0.18 * D), P(0.08 * L, top + 0.03 * D),
  ]);

  const rumpfZ = (() => { 
    if (!FZ || (FZ > 3 && FZ < 7)) return rumpf; const kl = kBasis.neck < .5, wf = kl ? .65 : 1, rY = rumpf[1].y,
      wa = fzI([1.9, 1.5, 1.1, 0, 0, 0, .5, .9, 1.3]) * wf, w0 = -H + .3 - wa, hin = fzI([.7, .5, .3, 0, 0, 0, 0, 0, 0]), dr = fzM ? [[.262, .07], [.293, .38], [.328, .76], [.37, 1]] : [[.275, .03], [.325, .2], [.38, .52], [.44, .83], [.505, .98]],
      z = [P(rumpf[0].x, -H + .8), P(.234 * L, w0 + .1), ...dr.map(([u, t], q) => P(u * L, w0 + ((fzD ? rumpf[2].y : rY) - w0) * t + (q === 3 ? hin : 0)))]; if (fzD) return [...z, P(.58 * L, rumpf[2].y * .7 + rumpf[3].y * .3), ...rumpf.slice(3)]; if (fzM < 3) return [...z, ...rumpf.slice(2)]; const h = fzM === 4 ? .5 : .28, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); let n = 0;
    for (let i = 1; i < 4; i++) { const [a, b, c, d] = [rumpf[i - 1], rumpf[i], rumpf[i + 1], rumpf[i + 2]], N = 5; for (let j = 1; j < N; j++) { const t = j / N; if (cr(a.x, b.x, c.x, d.x, t) < .41 * L) continue; z.push(P(cr(a.x, b.x, c.x, d.x, t), cr(a.y, b.y, c.y, d.y, t) + (i === 3 && j > 1 ? 0 : n++ % 2 ? h * .5 : -h))); } z.push(P(c.x, c.y + (i === 3 ? 0 : n++ % 2 ? h * .5 : -h))); }
    return [...z, ...rumpf.slice(5)]; })();

  // --- Hals + Kopf ---
  const Wn = P(0.22 * L, -H + 1), Cn = P(-0.07 * H, top + 0.42 * D);
  // Haltung je nach Gesundheit: normal | leicht | waagerecht | tief | liegend
  // Waagerechte = Buggelenk (Brustspitze) und Maul auf gleicher Höhe
  const haltung = opt.haltung || "normal", liegt = haltung === "liegend";
  // Domes Kopf (kopfneu.js): opt.kopfform = { f, s } oder Schlüssel wie "hecht2"; eigenKopf: false = alter Spielkopf
  const kfWahl = opt.kopfform ? (typeof opt.kopfform === "string" ? opt.kopfform : kopfKey(opt.kopfform)) : null;
  const ekWahl = opt.eigenKopf === false ? null : (ALTE_NASE[opt.eigenKopf] || opt.eigenKopf || kfWahl || RASSE_KOPF[rasseId]);
  const kopfAlter = stufe && KOPF_ALTER[stufe] ? stufe : null;
  const eigenKopf = ekWahl && typeof KOPF_NEU !== "undefined" ? (KOPF_NEU.formen[ekWahl] ? ekWahl : "gerade") : null;
  let ekMatrix = null, ohrL = null;
  const grasen = haltung === "grasen", senk = grasen ? Math.max(0, Math.min(1, opt.senk == null ? 1 : opt.senk)) : 0, amBoden = grasen && opt.fressZiel !== "krippe", hv = grasen ? (["leicht", "waagerecht", "tief"].includes(opt.von) ? opt.von : "normal") : haltung;   // hv: Haltung, von der aus das Pferd frisst (matte Pferde senken den Kopf aus ihrer Haltung und kehren dorthin zurück)   // v723 (Dome): Fressen – opt.senk 0 (Kopf oben) bis 1 (Maul am Boden bzw. an der Krippe)
  const ohrenHaengen = hv === "tief" || liegt || (amBoden && senk > .5);
  const ohrenGeknickt = !ohrenHaengen && opt.ohren === "geknickt";
  const gl = w * 1.5;                       // Höhe der untergeschlagenen Beine beim Liegen
  const dLiegen = liegt ? Lg - gl : 0;      // so weit sinkt der Körper beim Liegen ab
  let a0 = (k.nAng - 20) * Math.PI / 180;
  let N = k.neck * H * 1.1 * ({ waagerecht: 1.6, tief: 2.2, liegend: 2.2 }[hv] ? 1 + Math.max(0, 0.56 - k.neck) * { waagerecht: 1.6, tief: 2.2, liegend: 2.2 }[hv] : 1);
  const hl = k.head * H;
  const th0 = k.hAng * Math.PI / 180;
  let th = th0 + ({ normal: 0, leicht: 8, waagerecht: 12, tief: 16, liegend: 16 }[hv] || 0) * Math.PI / 180;
  const maulY = (aa, tt) => Wn.y - N * Math.sin(aa) + (Math.sin(tt) * 1.01 + Math.cos(tt) * 0.14 * k.muz) * hl;
  const bugY = top + 0.45 * D;
  // Gesunde Pferde tragen den Kopf deutlich über der Waagerechten (hebt v. a. kurze, tief angesetzte Hälse wie beim Shetty)
  const normMinY = bugY - 0.22 * H;
  if (maulY(a0, th0) > normMinY) {
    const c0 = (Math.sin(th0) * 1.01 + Math.cos(th0) * 0.14 * k.muz) * hl;
    a0 = Math.asin(Math.min(0.97, (Wn.y + c0 - normMinY) / N));
    // kurze Hälse (Shetty, Fohlen) nicht senkrecht aufstellen – sonst wirkt der Hals wie ein dünner Stiel
    const aMax = (k.aMax != null ? k.aMax : k.nAng + 6) * Math.PI / 180;
    if (a0 > aMax) a0 = Math.max((k.nAng - 20) * Math.PI / 180, aMax);
  }
  const normY = maulY(a0, th0);
  // „leicht“: mindestens ~18° tiefer als normal (wichtig für Pferde mit kurzem, tief angesetztem Hals),
  // das Maul bleibt aber sichtbar über der Waagerechten
  const leichtY = Math.max(normY + 0.62 * (bugY - normY), Math.min(maulY(a0 - 18 * Math.PI / 180, th), bugY - 0.06 * H));
  const zielY = { leicht: leichtY, waagerecht: bugY, tief: bugY + 0.5 * (-hh - 3 - bugY), liegend: -dLiegen - 2.5 }[hv];
  let a = a0;
  if (zielY != null) {
    // Messpunkt: bei „waagerecht“ die Mitte des Nasenrückens, sonst das Maul
    const c = hv === "waagerecht"
      ? (Math.sin(th) * 0.55 - Math.cos(th) * 0.045) * hl
      : (Math.sin(th) * 1.01 + Math.cos(th) * 0.14 * k.muz) * hl;
    a = Math.asin(Math.max(-0.97, Math.min(Math.sin(a0), (Wn.y + c - zielY) / N)));
  }
  if (amBoden) {   // v723 Grasen/Heu vom Boden: Hals schräg nach vorn-unten, Kopf fast senkrecht, Maul am Boden (kurze Hälse flacher, sonst stehen sie steil)
    const aEnd = (k.neck < .52 ? -36 : -46) * Math.PI / 180, thE = th0 + 34 * Math.PI / 180;
    // v830 (Dome): Hals bleibt so lang wie er ist – erst wird der Hals steiler (höchstens 50°), reicht das nicht, steht der Kopf steiler (bis +42°); kurze Hälse erreichen den Boden dann nicht ganz
    const cVon = t => (Math.sin(t) * 1.01 + Math.cos(t) * 0.14 * k.muz) * hl, aMin = -50 * Math.PI / 180;
    let thZ = thE, sE = (Wn.y + cVon(thZ) + hh * 0.3) / N;
    for (let i = 0; i < 21 && sE < Math.sin(aMin); i++) { thZ = Math.min(th0 + 42 * Math.PI / 180, thZ + Math.PI / 180); sE = (Wn.y + cVon(thZ) + hh * 0.3) / N; }
    const aZ = Math.asin(Math.max(Math.sin(aMin), Math.min(Math.sin(aEnd), sE)));
    a += (aZ - a) * senk; th += (thZ - th) * senk;
  } else if (grasen) {   // v723 Kraftfutter an der Krippe: Maul etwa auf Brusthöhe – wer den Kopf schon tiefer trägt, bleibt so tief
    const yV = maulY(a, th), yK = 0.85 * bugY;
    if (yV < yK) { const thK = Math.max(th, th0 + 20 * Math.PI / 180), t2 = th + (thK - th) * senk, y = yV + (yK - yV) * senk;
      th = t2; a = Math.asin(Math.max(-0.97, Math.min(0.97, (Wn.y + (Math.sin(th) * 1.01 + Math.cos(th) * 0.14 * k.muz) * hl - y) / N))); }
  }
  const Pll = P(Wn.x - N * Math.cos(a), Wn.y - N * Math.sin(a));
  const u = P(-Math.cos(th), Math.sin(th)), v = P(Math.sin(th), Math.cos(th));
  const hp = (s, b) => P(Pll.x + (u.x * s + v.x * b) * hl, Pll.y + (u.y * s + v.y * b) * hl);
  const pr = k.profile, hw = k.hw, jw = k.jw, m = k.muz;
  const nkK = 1 - 0.32 * (k.nk || 0); // bei kräftigem Hals geht die Ganasche weich in den Hals über
  const kopf = merke([
    hp(-0.03, -0.03), hp(0.12, -0.065), hp(0.3, -0.06 - pr * 0.015), hp(0.55, -0.045 - pr * 0.05), hp(0.8, -0.03 - pr * 0.035),
    hp(0.94, -0.01), hp(1.0, 0.07 * m), hp(1.025, 0.17 * m), hp(0.99, 0.27 * m), hp(0.92, 0.3 * m), hp(0.86, 0.29 * m),
    hp(0.76, 0.32 * hw), hp(0.52, 0.38 * hw), hp(0.34, 0.48 * hw * jw * (0.85 + 0.15 * nkK)), hp(0.18, 0.52 * hw * jw * nkK),
    hp(0.06, 0.45 * hw * nkK), hp(-0.03, 0.22 * hw),
  ]);
  const nk = k.nk || 0; // kräftiger Hals: Kehle setzt weiter vorn unter der Ganasche an
  const T0 = hp(0.15, 0.5 * hw), kSp = (hv === "normal" || hv === "leicht") && senk < .3 && k.ts ? 1 : 0, T1 = hp(0.46 + ((k.ts || 0.46) - 0.46) * kSp, (0.4 - 0.04 * kSp) * hw * Math.min(jw, 1.1));
  let T = P(T0.x + (T1.x - T0.x) * nk, T0.y + (T1.y - T0.y) * nk); const Pn = hp(-0.02, 0.04);
  const d = norm(P(Pn.x - Wn.x, Pn.y - Wn.y));
  const nOut = P(-d.y, d.x);
  const crestCtrl = add(mid(Wn, Pn), mul(nOut, crest * H + 4));
  // Handgezeichneter Kopf: Kehle setzt genau am Ende seiner Ganaschenlinie an
  let ekKehle = null;
  if (eigenKopf) {
    const K = KOPF_NEU, G = K.gap, A = add(Pn, mul(nOut, 1.2)), B = add(A, mul(sub(hp(0.97, 0.0), A), KOPF_GROESSE));
    const ux = K.nase.x - G.x, uy = K.nase.y - G.y, vx = B.x - A.x, vy = B.y - A.y;
    const den = ux * ux + uy * uy, a_ = (vx * ux + vy * uy) / den, b_ = (vy * ux - vx * uy) / den;
    const e_ = A.x - (a_ * G.x - b_ * G.y), f_ = A.y - (b_ * G.x + a_ * G.y);
    const M = (x, y) => P(a_ * x - b_ * y + e_, b_ * x + a_ * y + f_), kp = kopfNeuKehle(eigenKopf, kopfAlter);
    T = M(kp.x, kp.y);
    ekKehle = true;
  }
  // Jungpferde mit Spielkopf: Kehle weiter vorn unter der Ganasche ansetzen – der Hals wird oben breiter
  if (!eigenKopf && stufe && ["fohlen", "jaehrling", "jungpferd"].includes(stufe)) T = hp(0.36, 0.44 * hw * Math.min(jw, 1.1));
  // Kehle: weicher, offener Übergang von der Ganasche in die Halsunterseite
  // weicher Bogen am Kopfansatz: die Linie läuft erst ein Stück an der Ganasche entlang nach hinten und biegt dann nach unten
  const kehle1 = add(add(add(T, mul(sub(Cn, T), 0.3 * (1 - nk))), mul(nOut, 10 * (1 - nk))), P((0.22 + ((k.kb != null ? k.kb : 0.22) - 0.22) * kSp) * hl * nk, 0.14 * hl * nk));
  const kehle2 = add(add(Cn, mul(sub(T, Cn), 0.35 + 0.1 * nk)), mul(nOut, 1.5 - (4 + (k.kw || 0) * kSp) * nk));
  const kehleLen = Math.hypot(Cn.x - T.x, Cn.y - T.y);
  // Jungpferde mit Spielkopf: weicher, gerader Kehlgang wie beim gezeichneten Kopf (sonst wirkt der Hals wie ein dünner Stiel)
  const sanft = ekKehle || (stufe && ["fohlen", "jaehrling", "jungpferd"].includes(stufe));
  const k1 = sanft ? add(add(T, mul(sub(Cn, T), 0.35)), mul(nOut, 0.06 * kehleLen + fzM * 1.5 - fzD * .7)) : kehle1, k2 = sanft ? add(add(Cn, mul(sub(T, Cn), 0.35)), mul(nOut, 0.04 * kehleLen + fzM * .5 - fzD * .8)) : kehle2;
  // Neuer Kopf (v429): Hals reicht bis unter die Backe – sonst bleibt zwischen Genick, Kopfhinterkante und Mähne eine Lücke (Ecke des alten Spielkopfs)
  const halsKopf = eigenKopf ? hp(0.3, 0.22) : hp(0.06, 0.2);
  const halsD = `M${f(Wn.x)},${f(Wn.y)}Q${f(crestCtrl.x)},${f(crestCtrl.y)} ${f(Pn.x)},${f(Pn.y)}L${f(halsKopf.x)},${f(halsKopf.y)}L${f(T.x)},${f(T.y)}C${f(k1.x)},${f(k1.y)} ${f(k2.x)},${f(k2.y)} ${f(Cn.x)},${f(Cn.y)}L${f(0.35 * L)},${f(top + 0.6 * D)}Z`;
  const kamm = t => { const s = 1 - t; return P(s * s * Wn.x + 2 * s * t * crestCtrl.x + t * t * Pn.x, s * s * Wn.y + 2 * s * t * crestCtrl.y + t * t * Pn.y); };

  // --- Beine ---
  let beinVers = null;   // v723 Grasen: Versatz der Hufe je Bein (Schlüssel xc), das Bein dreht um den Ansatz am Rumpf
  const sx = (xc, x, y) => { const d = beinVers && beinVers[xc.toFixed(3)]; return d ? x + d * Math.max(0, Math.min(1, (y - bottom) / -bottom)) : x; };
  const scher = (xc, a) => beinVers ? a.map(q => P(sx(xc, q.x, q.y), q.y)) : a;
  const vorder = xc => scher(xc, [
    P(xc - 1.0 * w, bottom - 12), P(xc - 1.2 * w, bottom + 1), P(xc - 1.15 * w, -0.74 * Lg), P(xc - 0.9 * w, -0.6 * Lg), P(xc - 0.8 * w, -0.51 * Lg),
    P(xc - 0.92 * w, -0.46 * Lg), P(xc - 0.5 * w, -0.39 * Lg), P(xc - 0.42 * w, -0.2 * Lg), P(xc - 0.72 * w, -0.1 * Lg), P(xc - 0.8 * w, -0.05 * Lg),
    P(xc - 0.9 * w, -hh + 0.5),
    P(xc + 0.4 * w, -hh + 0.5), P(xc + 0.92 * w, -0.08 * Lg), P(xc + 0.42 * w, -0.18 * Lg),
    P(xc + 0.45 * w, -0.36 * Lg), P(xc + 0.62 * w, -0.46 * Lg), P(xc + 0.72 * w, -0.52 * Lg), P(xc + 0.68 * w, -0.64 * Lg),
    P(xc + 1.05 * w, bottom + 1), P(xc + 1.7 * w, bottom - 3), P(xc + 1.4 * w, bottom - 12),
  ]);
  const hinter = hx => scher(hx, [
    P(0.7 * L, fzM > 1 ? bottom - .1 * D + TYP.bauch * .16 * D - 3 : bottom - 12 + TB * .27 * D), P(0.79 * L, bottom + 0.015 * H + [0, .012, .028, .055, .085][fzD] * D), P(hx - 0.25 * w - hhP(.12, .16) * w, -0.72 * Lg), P(hx - 0.35 * w - hhP(.06, .1) * w, -0.62 * Lg),
    P(hx - 0.7 * w, -0.53 * Lg), P(hx - 0.45 * w, -0.41 * Lg), P(hx - 0.42 * w, -0.2 * Lg), P(hx - 0.72 * w, -0.1 * Lg),
    P(hx - 0.9 * w, -hh + 0.5),
    P(hx + 0.4 * w, -hh + 0.5), P(hx + 0.92 * w, -0.08 * Lg), P(hx + 0.42 * w, -0.18 * Lg),
    P(hx + 0.5 * w, -0.44 * Lg), P(hx + 1.15 * w, -0.57 * Lg), P(hx + 1.0 * w + hhP(.16, .2) * w, -0.66 * Lg), P(hx + 1.45 * w + hq + hhP(.34, .26) * w, -0.8 * Lg),
    P(L + 0.005 * H * hq + hhP(.03, .014) * H, bottom - 0.05 * D), P(L + 0.035 * H * hq + hhP(.034, .012) * H, top + 0.62 * D), P(hx, top + 0.45 * D),
  ]);
  const huf = xc => scher(xc, [P(xc - 0.9 * w, -hh), P(xc + 0.42 * w, -hh), P(xc + 0.62 * w, 0), P(xc - 1.2 * w, 0)]);
  const behang = xc => {
    return null; // Kötenbehang vorerst bei allen Pferden ausgeblendet
    const tp = -(0.08 + 0.24 * fl) * Lg;
    return [P(xc + 0.5 * w, tp), P(xc + 0.8 * w + 2 * fl, -0.12 * Lg), P(xc + 1.0 * w + 5.5 * fl, 0), P(xc + 0.4 * w + 2 * fl, -2),
      P(xc + 0.1 * w, 0.8), P(xc - 0.4 * w, -1.2), P(xc - 0.8 * w, 0.8), P(xc - 1.05 * w - 1.2 * fl, 0.6), P(xc - 0.9 * w - 0.6 * fl, -0.06 * Lg), P(xc - 0.6 * w, tp * 0.85)];
  };
  const fx = 0.12 * L, fx2 = 0.2 * L, hx = 0.87 * L, hx2 = 0.8 * L;
  if (amBoden && senk > .6) { const t = (senk - .6) / .4; beinVers = { [fx.toFixed(3)]: -0.13 * L * t, [fx2.toFixed(3)]: 0.07 * L * t, [hx.toFixed(3)]: 0.05 * L * t, [hx2.toFixed(3)]: -0.06 * L * t }; }   // v723 (Dome): beim Grasen ein Vorderbein vor, eins zurück, hinten eins unter dem Bauch – wandert in den letzten Bildern mit
  if (!liegt) merke([P(sx(fx, fx - 1.2 * w, 0), 0), P(hx + 1.2 * w, 0)]);

  // --- Schweif ---
  const Tb = P(L - 0.015 * H, croupY + 1.5 + k.croup * 3.5);
  const lpDuenn = opt.lp && opt.lp.duenn ? 1 : 0;   // Dome 30.10.: viele Leopard-Pferde haben einen dünnen, kurzen Schweif („Rattenschwanz“)
  const tl = Math.min(k.tail * H * (1 - .22 * lpDuenn), -Tb.y - dLiegen - 1.5), tv = k.tvol * (1 - .65 * lpDuenn), s = k.tset;
  const X = Tb.x, Y = Tb.y;
  const schweifD =
    `M${f(X)},${f(Y)}C${f(X + 3)},${f(Y - 18 * s - 0.5)} ${f(X + 8 + 12 * s)},${f(Y - 14 * s + 3)} ${f(X + 7 + 11 * s + tv * 3)},${f(Y + 0.3 * tl - 4 * s)}` +
    `C${f(X + 7 + 9 * s + tv * 5)},${f(Y + 0.6 * tl)} ${f(X + 5 + 8 * s + tv * 5)},${f(Y + 0.85 * tl)} ${f(X + 5 + 7 * s + tv * 5)},${f(Y + tl)}` +
    `L${f(X + 3 + 6 * s + tv * 3)},${f(Y + tl - 4)}Q${f(X + 2 + 6 * s + tv * 2)},${f(Y + tl - 2)} ${f(X + 1.5 + 5.5 * s + tv * 2)},${f(Y + tl + 1.5)}L${f(X + 0.5 + 5 * s + tv)},${f(Y + tl - 3.5)}Q${f(X - 0.5 + 4.5 * s)},${f(Y + tl - 1)} ${f(X - 1.5 + 4.5 * s)},${f(Y + tl + 0.5)}L${f(X - 2.5 + 4 * s)},${f(Y + tl - 3)}Q${f(X - 3.5 + 4 * s)},${f(Y + tl - 1.5)} ${f(X - 4.5 + 4 * s)},${f(Y + tl - 0.5)}` +
    `C${f(X - 3 + 4 * s)},${f(Y + 0.6 * tl)} ${f(X + 2 + 7 * s)},${f(Y + 0.35 * tl)} ${f(X + 3 + 9 * s)},${f(Y + 12 - 14 * s)}` +
    `C${f(X + 2 + 5 * s)},${f(Y + 6 - 12 * s)} ${f(X - 2)},${f(Y + 5 - 4 * s)} ${f(X - 3)},${f(Y + 4)}Z`;
  merke([P(X + 12 + 11 * s + tv * 6, Y - 14 * s), P(X, Y + tl)]);

  // --- Ohren ---
  const el = k.ear * H * 1.25;
  const ohr = (Eb, farbe, ohneMuschel = false) => {
    // Ohren hängen, wenn der Kopf unter der Waagerechten ist (tief / liegend)
    if (ohrenHaengen) ohneMuschel = true;
    const sichel = !ohrenHaengen && !ohrenGeknickt; // alle Pferde: Sichelform (Marwari stark, andere ganz fein)
    const sStark = k.curl ? 1 : 0.32;
    const e = ohrenHaengen ? norm(P(0.85, 0.3)) : ohrenGeknickt ? norm(P(0.6, -0.8)) : sichel ? norm(P(k.curl ? 0.25 : -0.12, -1)) : norm(P(-0.22, -1)), q = P(-e.y, e.x), bw = (sichel && k.curl ? 0.2 : 0.28) * el;
    const b1 = add(Eb, mul(q, -bw)), b2 = add(Eb, mul(q, bw));
    let tip = add(Eb, mul(e, el));
    let c1 = add(add(b1, mul(e, el * 0.75)), mul(q, -bw * 0.2));
    let c2 = add(add(b2, mul(e, el * 0.55)), mul(q, bw * 0.5));
    if (ohrenGeknickt) { tip = add(add(Eb, mul(e, el * 0.6)), mul(norm(P(1, 0.15)), el * 0.42)); c1 = add(add(b1, mul(e, el * 0.62)), mul(q, -bw * 0.1)); c2 = add(add(b2, mul(e, el * 0.45)), mul(q, bw * 0.2)); }
    // Marwari: schmale Mondsichel – beide Kanten biegen parallel nach hinten aus, die Spitze dreht nach innen
    if (sichel) {
      // Marwari: schmale Mondsichel entlang eines Bogens; die Spitze dreht nach vorn/innen
      const phiMax = 1.5 * sStark, R = el * (k.curl ? 0.78 : 1.02 / phiMax), vorn = mul(q, -1), O = add(Eb, mul(vorn, R));
      const mitte = t => { const phi = t * phiMax; return add(O, add(mul(vorn, -R * Math.cos(phi)), mul(e, R * Math.sin(phi)))); };
      const breite = t => k.curl ? bw * Math.pow(1 - t, 0.8) + 0.15 : bw * Math.pow(1 - t * t, 0.9) * (1 - 0.55 * t) + 0.2 + 0.4 * Math.pow(t, 2.5); // abgerundete Spitze
      const aussen = [], innen = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, c = mitte(t), c2_ = mitte(Math.min(1, t + 0.01)), c0 = mitte(Math.max(0, t - 0.01));
        const tan = norm(sub(c2_, c0)), nrm = P(-tan.y, tan.x);
        aussen.push(add(c, mul(nrm, breite(t)))); innen.push(add(c, mul(nrm, -breite(t))));
      }
      const spitze = mitte(k.curl ? 1.04 : 1.035);
      merke([spitze]);
      const pfad = glatt(aussen.concat([spitze], innen.reverse()), true, 0.9);
      const dunkelOhr = hexRgb(farbe).reduce((x, y) => x + y) / 3 < 70;
      const mus = [];
      for (let i = 1; i <= 8; i++) { const t = i / 10, c = mitte(t), c0 = mitte(t - 0.01), c2_ = mitte(t + 0.01), tan = norm(sub(c2_, c0)), nrm = P(-tan.y, tan.x); mus.push(add(c, mul(nrm, -breite(t) * 0.75))); }
      for (let i = 8; i >= 1; i--) { const t = i / 10, c = mitte(t); mus.push(c); }
      return `<path d="${pfad}" fill="${farbe}" stroke="${INK}" stroke-width="1.9" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` +
        (ohneMuschel ? "" : `<path d="${glatt(mus, true, 0.8)}" fill="${dunkelOhr ? mix(farbe, "#b59a9a", .5) : mix(farbe, "#2b2240", .35)}"/>`);
    }
    merke([tip]);
    // Ohrmuschel: füllt die vordere Ohrfläche von der Basis bis zur Spitze, nur hinten bleibt ein Rand
    const i1 = add(b1, mul(q, bw * 0.12)), i2 = add(b1, mul(q, bw * 1.45)), itip = add(tip, mul(sub(Eb, tip), 0.06));
    const ic1 = add(c1, mul(q, bw * 0.12)), ic2 = add(mid(itip, i2), mul(q, -bw * 0.05));
    return `<path d="M${f(b1.x)},${f(b1.y)}Q${f(c1.x)},${f(c1.y)} ${f(tip.x)},${f(tip.y)}Q${f(c2.x)},${f(c2.y)} ${f(b2.x)},${f(b2.y)}Z" fill="${farbe}" stroke="${INK}" stroke-width="1.9" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` + (ohneMuschel ? "" :
      `<path d="M${f(i1.x)},${f(i1.y)}Q${f(ic1.x)},${f(ic1.y)} ${f(itip.x)},${f(itip.y)}Q${f(ic2.x)},${f(ic2.y)} ${f(i2.x)},${f(i2.y)}Z" fill="${hexRgb(farbe).reduce((x, y) => x + y) / 3 < 70 ? mix(farbe, "#b59a9a", .5) : mix(farbe, "#2b2240", .35)}"/>` +
      (hexRgb(farbe).reduce((x, y) => x + y) / 3 < 70 ? `<path d="M${f(add(b1, mul(q, bw * 0.2)).x)},${f(add(b1, mul(q, bw * 0.2)).y)}Q${f(c1.x + 0.6)},${f(c1.y + 0.4)} ${f(tip.x + 0.3)},${f(tip.y + 0.8)}" fill="none" stroke="#9aa8c8" stroke-width="1.2" stroke-linecap="round" opacity=".8" vector-effect="non-scaling-stroke"/>` : ""));
  };
  const Eb = add(hp(-0.02, 0.045), P(k.earDx || 0, 0));

  // --- Mähne ---
  let maehneD = "", streifenD = "";
  if (mstil === "lang" || mstil === "kurz") {
    const n = Math.round(6 + k.vol * 2), oben = [], unten = [];
    const runter = norm(P(0.12, 1));
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = kamm(t);
      oben.push(add(p, mul(nOut, 1.5 + k.vol * 1.5)));
      const len = maneLenE * H * (0.2 + 0.8 * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.95))) + (i % 2 ? -1.5 : 1.5) * k.vol;
      unten.push(add(p, mul(runter, Math.max(3, len * (i === 0 || i === n ? 0.35 : 1)))));
    }
    // Unterkante als spitze, leicht nach hinten geschwungene Haarbüschel
    let d = glatt(oben, false, 0.9);
    const ub = unten.slice().reverse(); // vom Genick zum Widerrist
    d += `L${f(ub[0].x)},${f(ub[0].y)}`;
    for (let j = 0; j < ub.length - 1; j++) {
      const a0 = ub[j], a1 = ub[j + 1], m0 = mid(a0, a1);
      const base0 = add(a0, mul(sub(kamm(1 - j / n), a0), 0.15));
      const tip = add(add(m0, mul(sub(m0, kamm(1 - (j + 0.5) / n)), 0.22 + (j % 2) * 0.12)), P(2.2 + (j % 3) * 0.8, 0));
      const back = add(a1, mul(sub(kamm(1 - (j + 1) / n), a1), 0.15));
      d += `Q${f(mid(base0, tip).x - 0.8)},${f(mid(base0, tip).y + 0.6)} ${f(tip.x)},${f(tip.y)}Q${f(mid(tip, back).x - 1.2)},${f(mid(tip, back).y - 0.4)} ${f(back.x)},${f(back.y)}`;
    }
    maehneD = d + "Z";
    merke(oben); merke(unten);
  } else if (mstil === "fjord") {
    const oben = [], unten = [], so = [], su = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, p = kamm(t), taper = Math.sin(Math.PI * (0.08 + 0.84 * t));
      oben.push(add(p, mul(nOut, 1 + 7 * taper))); unten.push(add(p, mul(nOut, -1.5)));
      so.push(add(p, mul(nOut, 1 + 5.8 * taper))); su.push(add(p, mul(nOut, 1 + 2.4 * taper)));
    }
    maehneD = glatt(oben.concat(unten.reverse()));
    if (maneStripe) streifenD = glatt(so.slice(1, 12).concat(su.slice(1, 12).reverse()));
    merke(oben);
  }
  // Schopf
  const naturS = k.fore < 0.25 ? null : k.fore < 0.45 ? "kurz" : k.fore < 0.75 ? "mittel" : k.fore < 1 ? "lang" : "extralang";
  const ohneSchopf = opt.schopf === "ohne";   // Fohlen: Schopf muss erst wachsen
  const schopfL = naturS && !ohneSchopf ? (opt.schopf || naturS) : null;
  // gestutzter Fjord-Schopf nur beim Fjordpferd mit natürlichem Schopf – sonst (auch bei Stehmähne) der normale Schopf in gewählter Länge
  const fjordSchopf = k.mane === "fjord" && (!opt.schopf || opt.schopf === naturS);
  const fl = ohneSchopf ? 0 : !schopfL ? k.fore : fjordSchopf ? Math.max(k.fore, 0.5) : schopfL === naturS ? k.fore : ({ kurz: 0.35, mittel: 0.6, lang: 0.85, extralang: 1.15 })[schopfL];
  const schopf = fjordSchopf
    ? [hp(-0.04, -0.04), hp(-0.02, -0.16), hp(0.06, -0.12), hp(0.1, -0.02), hp(0.05, 0.05)]
    : null;
  // Schopf: wächst am Genick zwischen den Ohren und fällt über die Stirn nach unten,
  // liegt dabei an der Stirnlinie an (Kopf-Koordinaten: s entlang des Gesichts, b quer dazu)
  const schopfBueschel = () => {
    const l = 0.08 + 0.42 * fl;   // Länge deutlich sichtbar: kurz – mittel – lang – extra lang
    const R0 = hp(-0.1, -0.03), R1 = hp(-0.07, 0.12);            // Ansatz zwischen den Ohren
    const o1 = hp(-0.01, -0.09), o2 = hp(0.06 + l * 0.35, -0.088);  // Vorderkante, liegt knapp vor der Stirn
    const t1 = hp(0.03 + l, -0.055), v1 = hp(0.01 + l * 0.72, -0.015);
    const t2 = hp(0.02 + l * 0.92, 0.03), v2 = hp(0.0 + l * 0.6, 0.055);
    const t3 = hp(-0.01 + l * 0.72, 0.095), b1 = hp(-0.03, 0.125);
    const c = (p1, p2, ds, db) => { const m = mid(p1, p2), q = hp(0, 0), r = hp(ds, db); return P(m.x + r.x - q.x, m.y + r.y - q.y); };
    const Q = (ctrl, p) => `Q${f(ctrl.x)},${f(ctrl.y)} ${f(p.x)},${f(p.y)}`;
    return `M${f(R0.x)},${f(R0.y)}` + Q(c(R0, o1, 0, -0.02), o1) + Q(c(o1, o2, 0, -0.012), o2) + Q(c(o2, t1, 0, -0.01), t1) +
      Q(c(t1, v1, 0, 0.012), v1) + Q(c(v1, t2, 0, -0.012), t2) + Q(c(t2, v2, 0, 0.012), v2) + Q(c(v2, t3, 0, -0.01), t3) +
      Q(c(t3, b1, 0.03, 0.01), b1) + Q(c(b1, R1, -0.02, 0), R1) + "Z";
  };
  const schopfStraehnen = () => {
    const l = 0.08 + 0.42 * fl;
    return [[hp(-0.05, -0.035), hp(0.0 + l * 0.8, -0.045)], [hp(-0.05, 0.04), hp(0.0 + l * 0.75, 0.015)], [hp(-0.05, 0.1), hp(-0.02 + l * 0.55, 0.075)]]
      .map(([a, b]) => { const m = mid(a, b), r = sub(hp(0, -0.015), hp(0, 0)); return inkFein(`M${f(a.x)},${f(a.y)}Q${f(m.x + r.x)},${f(m.y + r.y)} ${f(b.x)},${f(b.y)}`, 0.9, 'opacity=".45"'); }).join("");
  };

  // --- Details ---
  const auge = hp(0.3, 0.11), er = 0.048 * hl * (k.eye || 1);
  const maulA = hp(1.0, 0.22 * m), maulB = hp(0.88, 0.25 * m);

  // ---------- SVG zusammensetzen ----------
  const beinFill = pts ? `url(#lg-${uid})` : body;
  const beinFillF = pts ? `url(#lgf-${uid})` : dunkel(body);
  const vorderN = vorder(fx), hinterN = hinter(hx), vorderF = vorder(fx2), hinterF = hinter(hx2);
  const behN = [behang(fx), behang(hx)].filter(Boolean), behF = [behang(fx2), behang(hx2)].filter(Boolean);
  const featherCol = pts || body, featherColF = dunkel(pts || body);

  // Teile: [d, fill]
  // Untergeschlagene Beine beim Liegen (Brustlage)
  const G = bottom + gl;
  const K = P(fx - 0.3 * Lg, G - 0.45 * w);
  const vorderLiegend = [P(fx + 1.4 * w, bottom - 8), P(fx - 1.0 * w, bottom - 6), P(K.x - 0.4 * w, K.y - 0.75 * w), P(K.x - 1.0 * w, K.y + 0.1 * w), P(K.x - 0.4 * w, G), P(fx + 1.2 * w, G)];
  const vorderLiegendUnten = [P(K.x - 0.2 * w, G - 0.95 * w), P(K.x + 0.26 * Lg, G - 0.75 * w), P(K.x + 0.26 * Lg + 0.4 * w, G), P(K.x - 0.3 * w, G)];
  const hinterLiegend = [P(hx + 1.2 * w, bottom - 8), P(hx + 1.6 * w, G - 0.9 * w), P(hx + 1.0 * w, G), P(hx - 0.32 * Lg, G), P(hx - 0.32 * Lg - 0.2 * w, G - 0.8 * w), P(hx - 0.05 * Lg, G - 1.1 * w), P(hx - 0.2 * w, bottom - 4)];
  const hufLiegend = [P(K.x + 0.26 * Lg, G - 0.8 * w), P(K.x + 0.26 * Lg + 0.9 * w, G - 0.7 * w), P(K.x + 0.26 * Lg + 1.0 * w, G), P(K.x + 0.26 * Lg - 0.1 * w, G)];
  const hufLiegendH = [P(hx - 0.32 * Lg - 0.9 * w, G - 0.75 * w), P(hx - 0.32 * Lg + 0.1 * w, G - 0.8 * w), P(hx - 0.32 * Lg + 0.1 * w, G), P(hx - 0.32 * Lg - 1.0 * w, G)];
  if (liegt) merke([P(K.x - 1.2 * w, G), P(hx + 1.6 * w, G)]);
  const ptsFill = pts || body;
  const fern = liegt ? [] : [[glatt(vorderF), beinFillF], [glatt(hinterF), beinFillF], ...behF.map(b => [glatt(b), featherColF])];
  const haupt = liegt ? [[halsD, body], [glatt(rumpfZ), body], [glatt(hinterLiegend), body], [glatt(vorderLiegend), body], [eckig(vorderLiegendUnten), ptsFill], ...(eigenKopf ? [] : [[glatt(kopf), head]])] : [[halsD, body], [glatt(rumpfZ), body], [glatt(vorderN), beinFill], [glatt(hinterN), beinFill],
    ...behN.map(b => [glatt(b), featherCol]), ...(eigenKopf ? [] : [[glatt(kopf), head]])];
  const umriss = (teile, farbe, sw = 3.6) =>
    `<g fill="${farbe}" stroke="${farbe}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke">` +
    teile.map(t => `<path d="${t[0]}" vector-effect="non-scaling-stroke"/>`).join("") + "</g>" +
    teile.map(t => `<path d="${t[0]}" fill="${t[1]}"/>`).join("");

  // Bounding-Box
  let minX = Infinity, maxX = -Infinity, minY = 0;
  alle.forEach(p => { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); });
  const sMinX = -70, sMinY = -150;   // v849 (Dome 25.10.): Muster-Rahmen unabhängig von der Kopfhaltung – sonst wanderten Punkte/Flecken beim Kopfsenken (bbox und Zufallsfolge hingen am Kopf)

  let defs = `<clipPath id="cl-${uid}">${haupt.map(t => `<path d="${t[0]}"/>`).join("")}</clipPath>`;
  defs += `<clipPath id="ck-${uid}"><path d="${glatt(kopf)}"/></clipPath>`;
  if (!liegt) defs += `<clipPath id="cb-${uid}"><path d="${glatt(vorderN)}"/></clipPath>`;
  defs += `<clipPath id="cr-${uid}"><path d="${halsD}"/><path d="${glatt(rumpfZ)}"/></clipPath>`;
  defs += `<clipPath id="cf-${uid}">${fern.map(t => `<path d="${t[0]}"/>`).join("")}</clipPath>`;
  if (pts) {
    defs += `<linearGradient id="lg-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(-(0.72 + (C.russBein || 0)) * Lg)}" x2="0" y2="${f(-(0.32 + (C.russBein || 0)) * Lg)}"><stop offset=".15" stop-color="${body}"/><stop offset=".85" stop-color="${pts}"/></linearGradient>`;
    defs += `<linearGradient id="lgf-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(-(0.72 + (C.russBein || 0)) * Lg)}" x2="0" y2="${f(-(0.32 + (C.russBein || 0)) * Lg)}"><stop offset=".15" stop-color="${dunkel(body)}"/><stop offset=".85" stop-color="${dunkel(pts)}"/></linearGradient>`;
  }
  defs += `<linearGradient id="sh-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(-H * 1.1)}" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity="${dunkelWert > 225 ? .02 : .05}"/><stop offset="1" stop-color="#000" stop-opacity="${dunkelWert > 225 ? .07 : .22}"/></linearGradient>`;
  // Apfelschimmel / Roan: jeder Fleck mit kreisförmiger Blende (weicher Verlauf von innen nach außen)
  if (C.pattern === "dapple") defs += `<radialGradient id="dg-${uid}"><stop offset="0" stop-color="${C.dapple}" stop-opacity=".95"/><stop offset=".55" stop-color="${C.dapple}" stop-opacity=".7"/><stop offset="1" stop-color="${C.dapple}" stop-opacity="0"/></radialGradient>` +
    `<pattern id="dp-${uid}" patternUnits="userSpaceOnUse" width="8" height="7"><circle cx="4" cy="3.5" r="3" fill="url(#dg-${uid})"/><circle cx="0" cy="0" r="2.7" fill="url(#dg-${uid})"/><circle cx="8" cy="0" r="2.7" fill="url(#dg-${uid})"/><circle cx="0" cy="7" r="2.7" fill="url(#dg-${uid})"/><circle cx="8" cy="7" r="2.7" fill="url(#dg-${uid})"/></pattern>`;
  if (C.pattern === "fleck") { const FP = [[1, 1.2, .42], [3.9, 2.6, .36], [2.2, 4.3, .3], [5.3, 4.9, .4], [4.6, .5, .28], [.4, 3.1, .3], [3, .3, .26], [5.6, 2.2, .3], [1.6, 5.2, .27]], nF = C.fleckSt === 0 ? 2 : C.fleckSt === 2 ? 9 : 5;   // v474: wenige/typisch/viele Fliegen
    defs += `<pattern id="fk-${uid}" patternUnits="userSpaceOnUse" width="6" height="5.5">${FP.slice(0, nF).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.fleck}"/>`).join("")}</pattern>`; }
  if (C.pattern === "roan") defs += `<radialGradient id="rg-${uid}"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<pattern id="rn-${uid}" patternUnits="userSpaceOnUse" width="3" height="3"><circle cx="1" cy="1" r=".85" fill="url(#rg-${uid})"/><circle cx="2.4" cy="2.2" r=".7" fill="url(#rg-${uid})"/></pattern>`;
  // v443 (Dome): beim Achal-Tekkiner glänzen Cream- und Falbfarben golden („Gold“: Goldfalbe/Buckskin, Gold-Palomino)
  const silber = !perl && MG > .3 && /isabell|perlino/.test(fidT), mtc = silber ? "#eef2ff" : perl ? "#fff0cf" : bronze ? "#ffd7a6" : gold ? "#ffe08a" : "#fff", mtA = (silber || bronze || perl ? .75 : gold ? .7 : .5) * MG, mtB = (silber || bronze || perl ? .5 : gold ? .48 : .32) * MG;   // v444 (Dome): Isabell silbrig, Braune/Rappen glänzen auch
  // v491 (Dome): auf dunklem Fell wirkte der weiße Glanz zu hart – dort in der Fellfarbe getönt, schwächer und mit weicheren Übergängen (dk 0 = hell … 1 = Rappe)
  const dk = Math.max(0, Math.min(1, (0.5 - hexRgb(body).reduce((x, y) => x + y) / 765) / 0.35)), mtF = MG > 0 ? mix(mtc.length === 4 ? "#ffffff" : mtc, mix(body, "#ffffff", .6), .45 * dk) : mtc, wA = 1 - .3 * dk;
  const mStop = (o, a) => `<stop offset="${o}" stop-color="${mtF}" stop-opacity="${(a * wA).toFixed(3)}"/>`;
  if (MG > 0) defs += `<linearGradient id="mt-${uid}" gradientUnits="userSpaceOnUse" x1="${f(-0.1 * L)}" y1="${f(-H * 1.3)}" x2="${f(L)}" y2="0">` + (dk > 0
    ? mStop(.1, 0) + mStop(.24, mtA * .45) + mStop(.35, mtA) + mStop(.43, mtA * .45) + mStop(.53, 0) + mStop(.62, mtB * .55) + mStop(.68, mtB) + mStop(.74, mtB * .55) + mStop(.84, 0)
    : mStop(.15, 0) + mStop(.35, mtA) + mStop(.48, 0) + mStop(.62, mtB) + mStop(.75, 0)) + `</linearGradient>`;

  const bx = `x="${f(minX - 5)}" y="${f(minY - 5)}" width="${f(maxX - minX + 10)}" height="${f(-minY + 10)}"`;
  if (C.pattern === "roan" && C.roanW != null) {   // Roan-Wolken: Dichte je Stufe (0 Light, 1 Medium, 2 Heavy), Rand läuft weich aus
    const W = C.roanW, bl = [[.52, .3, .15, .18, 1], [.4, .5, .12, .15, .8], [.64, .45, .13, .18, .8]], mid = [[.5, .45, .36, .4, 1], [.3, .4, .22, .3, .9], [.7, .5, .24, .35, .9], [.48, .2, .3, .2, .8]], hv = [[.5, .5, .6, .6, 1], [.25, .4, .3, .5, 1], [.75, .5, .3, .5, 1], [.5, .3, .5, .35, 1]];
    const PK = (W === 0 ? bl : W === 1 ? mid : hv).map(([cx, cy, rx, ry, o]) => `<ellipse cx="${f(cx * L)}" cy="${f(top + cy * D)}" rx="${f(rx * L)}" ry="${f(ry * D)}" fill="#fff" opacity="${o}"/>`).join("") + (W === 0 ? "" : `<ellipse cx="${f(0.12 * L)}" cy="${f(top - 0.35 * D)}" rx="${f(0.2 * L)}" ry="${f(0.5 * D)}" fill="#fff" opacity="${W === 1 ? .55 : .9}"/>`);   // zusätzlich eine Wolke am Hals
    defs += `<filter id="rw-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="${f(D * (W === 0 ? .16 : .12))}"/></filter>` +
      `<mask id="rwm-${uid}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#rw-${uid})">${PK}</g></mask>` +
      `<mask id="rwa-${uid}" maskUnits="userSpaceOnUse" ${bx}><g mask="url(#rwm-${uid})"><rect ${bx} fill="#fff" mask="url(#mk-${uid})"/></g></mask>`;
  }
  if (C.pattern === "dapple" || C.pattern === "roan" || C.pattern === "fleck") defs += `<mask id="mk-${uid}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#wm6-${uid})"><path d="${halsD}" fill="#fff"/><path d="${glatt(rumpfZ)}" fill="#fff" transform="translate(0,-3)"/></g></mask><filter id="wm6-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="5"/></filter>`;
  defs += `<filter id="wm-${uid}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.3"/></filter>`;
  defs += `<filter id="wb-${uid}"${dunkelWert < 60 ? ` color-interpolation-filters="sRGB"` : ""} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>`;
  let g = `<defs>${defs}</defs>`;

  // Beinabzeichen je Bein (v430): opt.beinAbz = { vn, vf, hn, hf } – vorn/hinten, nah = linke Seite (zum Betrachter), fern = rechte Seite
  // Stufen: ballen, krone, halbeFessel, fessel, halberFuss, fuss, hochweiss. Zebrastreifen (Falben): opt.zebra 0–1, Schulterstreifen opt.schulter
  const BA = opt.beinAbz || {};
  const BEIN_H = { krone: .045, halbeFessel: .085, fessel: .12, halberFuss: .3, fuss: .5, hochweiss: .75 };
  const beinClip = (id, pts) => `<clipPath id="bw-${uid}-${id}"><path d="${glatt(pts)}"/></clipPath>`;
  const beinWeiss = (st, xc, id, farbe) => {
    if (!st || C.pattern === "splash") return "";   /* Splash: Beinweiß kommt aus der Splash-Fläche */
    let m;
    if (st === "ballen") m = `<ellipse cx="${f(xc + 0.5 * w)}" cy="${f(-hh - 0.4)}" rx="${f(0.5 * w)}" ry="${f(0.42 * hh)}" fill="${farbe}"/>`;
    else {   // v437 (Dome): unregelmäßiger, leicht schräger Rand statt gerader Kante – je höher das Weiß, desto unruhiger
      const hoehe = BEIN_H[st] || 0, rj = zufall((opt.seed || rasseId) + "-bein-" + id), amp = 0.5 + hoehe * 7, schraeg = (rj() - 0.5) * hoehe * 10, wl = [P(xc - 3 * w, 3), P(xc + 3 * w, 3)];
      for (let x = xc + 3 * w; x >= xc - 3 * w; x -= 1.2) wl.push(P(x, -hoehe * Lg - hh - 1 + (rj() - 0.5) * amp + schraeg * (x - xc) / (3 * w)));
      m = `<path d="${glatt(wl)}" fill="${farbe}"/>`; }
    return `<g clip-path="url(#bw-${uid}-${id})">${m}</g>`;
  };
  const zebraStreifen = (xc, id, farbe) => {   // Streifen am Unterarm bzw. Unterschenkel (oberhalb von Knie/Sprunggelenk)
    if (!opt.zebra || !(C.stripe || C.points)) return "";
    const n = 2 + Math.round(opt.zebra * 3), op = (0.3 + 0.45 * opt.zebra).toFixed(2), sw = (1 + 0.7 * opt.zebra).toFixed(2);
    let m = "";
    for (let i = 0; i < n; i++) { const y = -(0.93 - i * 0.3 / Math.max(1, n - 1)) * Lg; m += `<path d="M${f(xc - 1.6 * w)},${f(y + 0.6)}Q${f(xc)},${f(y + 1.6)} ${f(xc + 1.6 * w)},${f(y - 0.4)}" fill="none" stroke="${farbe}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"/>`; }
    return `<g clip-path="url(#bw-${uid}-${id})">${m}</g>`;
  };
  const weissHuf = st => st && st !== "ballen" && st !== "krone";   // ab weißer Fessel: heller Huf (wie in echt)
  const hufFarbe = st => weissHuf(st) ? "#cbbd9c" : hoof;
  // v441 Leopard-Komplex: gestreifte Hufe (helle und dunkle Längsstreifen)
  const LP = opt.lp || null;
  const HUFSTR = !!(LP && LP.huf) || (stufe === "fohlen" && opt.silTon != null && (farbId === "silverbay" || farbId === "windfarben"));   /* Silver-Fohlen: gestreifte Hufe, verschwinden mit etwa einem Jahr (Quelle horsesandus.com) */
  const hufFill = (st, fern) => HUFSTR && !weissHuf(st) ? `url(#hs${fern ? "f" : ""}-${uid})` : fern ? dunkel(hufFarbe(st)) : hufFarbe(st);
  if (HUFSTR) [["", hoof], ["f", dunkel(hoof)]].forEach(([k, c]) => { defs += `<pattern id="hs${k}-${uid}" patternUnits="userSpaceOnUse" width="2.6" height="10"><rect width="2.6" height="10" fill="${c}"/><rect x="1.5" width="0.9" height="10" fill="${k ? dunkel("#cbbd9c") : "#cbbd9c"}"/></pattern>`; });
  if (!liegt) defs += beinClip("vn", vorderN) + beinClip("hn", hinterN) + beinClip("vf", vorderF) + beinClip("hf", hinterF);
  let splashD = "", splashF = "", splSchw = null, splKopf = null, splFeld = null, splWelche = null, splashH = "", splashI = "", splV = -1, splBein = null, splBeinN = null, splBeinF = null;
  if (C.pattern === "splash") {   /* Splash nach Sponenberg (Dome 11.12.2026: „genau, Bild für Bild“, Vorgehen notizen/fell-genetik/VORGEHEN-MUSTER-NACHBAUEN.md): Farbflächen 1:1 aus Sponenberg a–i, per Messpunkten (Thin-Plate-Spline) aufs Pferd umgerechnet; Stufe 0 = a/b, 1 = c/d, 2 = e/f, 3 = g/h/i, dritte Variante bei 0–2 = Mischung der beiden */
    const rs = zufall((opt.seed || rasseId) + "-splash8");
    const LST = SPLASH_LISTE[MST]; splV = Math.floor(rs() * LST.length); const wahl = LST[splV];
    const SD = /^\d\d$/.test(wahl) ? SPLASH_FOTO[wahl] : null, SP = SD ? { m: { [wahl]: SD.m }, p: { [wahl]: SD.p } } : SPLASH_SPON, PW = SD ? SD.w : 160, PH = SD ? SD.h : 122;   /* Foto-Vorlagen NN oder Sponenberg a–i */
    const welche = SD ? [wahl] : wahl.split("");
    splSchw = SD ? SD.schweif : null;
    const cache = zeichnePferd.__spl || (zeichnePferd.__spl = {});
    const maske = k => { if (cache[k]) return cache[k]; const r = SP.m[k], a = new Uint8Array(PW * PH); let p = 0, cur = 0; for (let n = 0; n < r.length; n++) { const z = r.charCodeAt(n) - 35; a.fill(cur, p, p + z); p += z; cur ^= 1; }
      const b = new Float32Array(PW * PH); for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { let s = 0, c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && xx >= 0 && yy < PH && xx < PW) { s += a[yy * PW + xx]; c++; } } b[y * PW + x] = s / c; }
      return (cache[k] = b); };
    /* Messpunkte am Spielpferd: Genick, Kehle, Bug, Widerrist, Kruppe, Schweifansatz, Sitzbein, Flanke, Gurtlage, Vorderknie, Vorderhuf, Sprunggelenk, Hinterhuf */
    const R_ = rumpf, eig = [Pn, T, Cn, Wn, R_[4], ...[5, 6, 9, 13].map(j => R_[j + (hhU ? 1 : 0)]), P(fx, -0.46 * Lg), P(fx, -hh), P(hx + 0.3 * w, -0.5 * Lg), P(hx, -hh), ...[1 / 3, 2 / 3].map(s => { const u = 1 - s; return P(u * u * u * T.x + 3 * u * u * s * k1.x + 3 * u * s * s * k2.x + s * s * s * Cn.x, u * u * u * T.y + 3 * u * u * s * k1.y + 3 * u * s * s * k2.y + s * s * s * Cn.y); }), P(0.25 * Wn.x + 0.5 * crestCtrl.x + 0.25 * Pn.x, 0.25 * Wn.y + 0.5 * crestCtrl.y + 0.25 * Pn.y)].map(q => [q.x / H, q.y / H]);
    const tps = (ziel, E = eig) => { const n = E.length, N = n + 3, A = [], U = r2 => r2 > 1e-9 ? r2 * Math.log(r2) : 0;
      for (let i = 0; i < N; i++) A.push(new Array(N + 2).fill(0));
      for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] = U((E[i][0] - E[j][0]) ** 2 + (E[i][1] - E[j][1]) ** 2);
        A[i][n] = A[n][i] = 1; A[i][n + 1] = A[n + 1][i] = E[i][0]; A[i][n + 2] = A[n + 2][i] = E[i][1]; A[i][N] = ziel[i][0]; A[i][N + 1] = ziel[i][1]; }
      for (let c = 0; c < N; c++) { let m = c; for (let r = c + 1; r < N; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]];
        for (let r = 0; r < N; r++) if (r !== c) { const f_ = A[r][c] / A[c][c]; for (let k = c; k < N + 2; k++) A[r][k] -= f_ * A[c][k]; } }
      const W_ = A.map((r, i) => [r[N] / A[i][i], r[N + 1] / A[i][i]]);
      return (x, y) => { x /= H; y /= H; let px = W_[n][0] + W_[n + 1][0] * x + W_[n + 2][0] * y, py = W_[n][1] + W_[n + 1][1] * x + W_[n + 2][1] * y;
        for (let i = 0; i < n; i++) { const u = U((x - E[i][0]) ** 2 + (y - E[i][1]) ** 2); px += W_[i][0] * u; py += W_[i][1] * u; } return [px, py]; }; };
    const quellen = welche.map(k => ({ m: maske(k), f: tps(SP.p[k]) }));
    const probe = (m, px, py) => { px = Math.max(0, Math.min(PW - 1.001, px)); py = Math.max(0, Math.min(PH - 1.001, py)); const i = Math.floor(px), j = Math.floor(py), a = px - i, b = py - j;
      return m[j * PW + i] * (1 - a) * (1 - b) + m[j * PW + i + 1] * a * (1 - b) + m[(j + 1) * PW + i] * (1 - a) * b + m[(j + 1) * PW + i + 1] * a * b; };
    const feld = (x, y) => { let s = 0; quellen.forEach(q => { const [px, py] = q.f(x, y); s += probe(q.m, px, py); }); return 0.5 - s / quellen.length; }; splFeld = feld; splWelche = welche;   /* Weiß = Feld > 0 */
    /* Höhenlinie Weiß/Farbe (marching squares) */
    const linie = (feld, X0, X1, Y0, Y1, NX) => { let dd = ""; const cs = (X1 - X0) / NX, NY = Math.ceil((Y1 - Y0) / cs);
    const val = []; for (let j = 0; j <= NY; j++) { const r = []; for (let i = 0; i <= NX; i++) r.push(i === 0 || j === 0 || i === NX || j === NY ? -1 : feld(X0 + i * cs, Y0 + j * cs)); val.push(r); }
    const ept = {}, nb = {}, kante = (a, b) => { (nb[a] = nb[a] || []).push(b); (nb[b] = nb[b] || []).push(a); };
    const pt = (key, i1, j1, i2, j2) => { if (!ept[key]) { const a = val[j1][i1], c = val[j2][i2], t = a / (a - c); ept[key] = [X0 + (i1 + (i2 - i1) * t) * cs, Y0 + (j1 + (j2 - j1) * t) * cs]; } return key; };
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const a = val[j][i] > 0, b = val[j][i + 1] > 0, c = val[j + 1][i + 1] > 0, d = val[j + 1][i] > 0, cas = (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0);
      if (cas === 0 || cas === 15) continue;
      const T = () => pt(`h${i},${j}`, i, j, i + 1, j), Rr = () => pt(`v${i + 1},${j}`, i + 1, j, i + 1, j + 1), B = () => pt(`h${i},${j + 1}`, i, j + 1, i + 1, j + 1), Lf = () => pt(`v${i},${j}`, i, j, i, j + 1);
      const mitte = (val[j][i] + val[j][i + 1] + val[j + 1][i + 1] + val[j + 1][i]) > 0;
      switch (cas) {
        case 1: case 14: kante(Lf(), B()); break; case 2: case 13: kante(B(), Rr()); break; case 3: case 12: kante(Lf(), Rr()); break;
        case 4: case 11: kante(T(), Rr()); break; case 6: case 9: kante(T(), B()); break; case 7: case 8: kante(Lf(), T()); break;
        case 5: if (mitte) { kante(Lf(), T()); kante(B(), Rr()); } else { kante(Lf(), B()); kante(T(), Rr()); } break;
        case 10: if (mitte) { kante(Lf(), B()); kante(T(), Rr()); } else { kante(Lf(), T()); kante(B(), Rr()); } break; } }
    const besucht = {}, chaikin = q => { const o = []; for (let n = 0; n < q.length; n++) { const p = q[n], r = q[(n + 1) % q.length]; o.push([.75 * p[0] + .25 * r[0], .75 * p[1] + .25 * r[1]], [.25 * p[0] + .75 * r[0], .25 * p[1] + .75 * r[1]]); } return o; };
    Object.keys(nb).forEach(s => { if (besucht[s]) return; const loop = []; let cur = s, prev = null;
      while (cur && !besucht[cur]) { besucht[cur] = 1; loop.push(ept[cur]); const nx = (nb[cur] || []).find(n => n !== prev && !besucht[n]); prev = cur; cur = nx; }
      if (loop.length < 6) return; let q = loop.filter((_, n) => n % 2 === 0); q = chaikin(chaikin(q));
      dd += "M" + q.map(p => `${f(p[0])},${f(p[1])}`).join("L") + "Z"; }); return dd; };
    const inPg = (pg, x, y) => { let c = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) { const [xi, yi] = pg[i], [xj, yj] = pg[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const ueber = (L, fn) => !L || !L.length ? fn : (x, y) => { for (let i = L.length - 1; i >= 0; i--) if (inPg(L[i][1], x, y)) return L[i][0] ? 0.5 : -0.5; return fn(x, y); };   /* Dome 12.12.: Korrekturen direkt auf dem Spielpferd (spiel = Koerper, kopf = Kopf-Koordinaten) */
    const BE = (SD && SD.beine) || {}, bp = a => a.map(q => [q.x, q.y]);   /* Dome 12.12.: ganze Beine nach der Beinvorlage (1 weiss, 0 farbig), nur unter der Bauchlinie; spiel-Vielecke haben Vorrang */
    const beinF = (paare, fn) => { const L = paare.filter(([k]) => BE[k] === 1 || BE[k] === 0).map(([k, a]) => [BE[k], bp(a)]); const EX = ((SD && SD.spiel) || []).filter(([z]) => z === 2).map(([, pg]) => pg); return !L.length ? fn : (x, y) => { if (EX.some(pg => inPg(pg, x, y))) return ueber(SD && SD.spielAlt, fn)(x, y);   /* 2 = Stand von vorher (Dome 12.12.) */ if (y > bottom - 2) for (const [z, pg] of L) if (inPg(pg, x, y)) return z ? 0.5 : -0.5; return fn(x, y); }; };
    const SPON_KORR = {"a":[[0,[[13.1,-52],[23.2,-52],[23.2,-35.4],[13.1,-35.4]]]]};   /* Dome 12.12.: Korrekturen der Splash-Vorlagen (a: fernes Vorderbein oben kein Weiß) */
    const sk = !SD && welche.length === 1 ? SPON_KORR[welche[0]] : null;
    splBeinN = ueber(sk || (SD && SD.spiel), beinF([["vn", vorderN], ["hn", hinterN]], feld)); splashD = linie(splBeinN, sMinX - 14, maxX + 10, Math.min(top, Pn.y, Wn.y) - 14, 6, 150);
    if (SD && SD.p2) { const eigF = eig.slice(), zF = (SD.pf || SD.p).slice(); /* pf = eigene Messpunkte nur fuer ferne Beine (Dome 12.12.) */ [P(fx2, -0.46 * Lg), P(fx2, -hh), P(hx2 + 0.3 * w, -0.5 * Lg), P(hx2, -hh)].forEach((q, j) => { eigF[9 + j] = [q.x / H, q.y / H]; zF[9 + j] = SD.p2[j]; });
      const qf = { m: maske(wahl), f: tps(zF, eigF) }; splBeinF = ueber(SD.spiel, beinF([["vf", vorderF], ["hf", hinterF]], (x, y) => { const pq = qf.f(x, y); return 0.5 - probe(qf.m, pq[0], pq[1]); })); splashF = linie(splBeinF, sMinX - 14, maxX + 10, Math.min(top, Pn.y, Wn.y) - 14, 6, 150); }   /* ferne Beine eigene Messpunkte */
    /* Beinweiß aus der Vorlage ablesen (Dome 13.12.2026): Höhe des Weiß je Bein in Stufen, damit das Pferdebuch das echte Beinweiß nennt statt ausgewürfelter Abzeichen */
    { const hBein = (fn, xc) => { if (!(fn(xc, -hh - 1) > 0)) return 0; let y = -hh - 1; const ym = -(0.95 * Lg + hh); while (y > ym && fn(xc, y - 0.5) > 0) y -= 0.5; return (-y - hh) / Lg; }, stBein = h => h < .02 ? null : h < .065 ? "krone" : h < .1 ? "halbeFessel" : h < .21 ? "fessel" : h < .4 ? "halberFuss" : h < .625 ? "fuss" : "hochweiss", fF = splBeinF || splBeinN;
      splBein = { bvl: stBein(hBein(splBeinN, fx)), bvr: stBein(hBein(fF, fx2)), bhl: stBein(hBein(splBeinN, hx)), bhr: stBein(hBein(fF, hx2)) }; }
    const KN = typeof KOPF_NEU !== "undefined" ? KOPF_NEU : null;
    if (KN) {   /* Kopf und Ohren nach derselben Vorlage: Genick, Kehle, Auge, Nase von Domes Kopf -> Vorlage (affin, kleinste Quadrate) */
      const kh = [[KN.gap.x, KN.gap.y], [KN.kap.basis.x, KN.kap.basis.y], [KN.nase.x, KN.nase.y]];
      const fit = k => { const z = SP.p[k], zi = [z[0], z[1], z[16]], M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bx_ = [0, 0, 0], by_ = [0, 0, 0];
        kh.forEach((p, i) => { const v = [p[0], p[1], 1]; for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) M[r][c] += v[r] * v[c]; bx_[r] += v[r] * zi[i][0]; by_[r] += v[r] * zi[i][1]; } });
        const los = b => { const A = M.map((r, i) => r.concat([b[i]])); for (let c = 0; c < 3; c++) { let m = c; for (let r = c + 1; r < 3; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; const tmp = A[c]; A[c] = A[m]; A[m] = tmp; for (let r = 0; r < 3; r++) if (r !== c) { const q = A[r][c] / A[c][c]; for (let k2 = c; k2 < 4; k2++) A[r][k2] -= q * A[c][k2]; } } return A.map((r, i) => r[3] / A[i][i]); };
        const ax = los(bx_), ay = los(by_); return (x, y) => [ax[0] * x + ax[1] * y + ax[2], ay[0] * x + ay[1] * y + ay[2]]; };
      const hq = welche.map(k => ({ m: maske(k), f: fit(k) }));
      const hfeld = (x, y) => { let s = 0; hq.forEach(q => { const pq = q.f(x, y); s += probe(q.m, pq[0], pq[1]); }); return 0.5 - s / hq.length; };
      /* Ohren aus der Vorlage abgelesen (Dome 11.12.: Kopf- und Ohrenfarbe beachten): a–e und g schwarz, f, h, i weiß */
      if (MST > 0) splKopf = { d: linie(ueber(SD && SD.kopf, hfeld), 80, 700, -60, 720, 110), genick: SD ? SD.genick : null, schopf: SD ? SD.schopf : null, /*schopf-schalter*/ ohr: SD ? (SD.ohr === "L" || SD.ohr === "R" ? SD.ohr : !!SD.ohr) : welche.filter(k => "fhi".includes(k)).length * 2 > welche.length };
    }
  }
  g = `<defs>${defs}</defs>`;

  let tobiBand = null;   /* Beinweiß des Tobiano (Band), damit der Körperschatten es nicht grau färbt */
  // Hintere Beine
  const felF = g.length; let felFz = 0, felN = 0, felNz = "";
  g += `<g>${umriss(fern, INK)}`;
  if (!liegt && opt.pangareK && PANGARE_NEU) { const ps = opt.pangareK === true ? 2 : opt.pangareK, art = pangareArt(C), pl = PANGARE_TON[art][ps - 1], pa = [.35, .7, .85][ps - 1], pe = C.points ? [.25, .38, .46][ps - 1] : [.4, .8, 1][ps - 1];   /* Innenseite der fernen Beine: bei schwarzen Beinen nur bis zum Karpal-/Sprunggelenk */
    g += `<defs><linearGradient id="pgf-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(bottom - 0.05 * D)}" x2="0" y2="${f(bottom + pe * Lg)}"><stop offset="0" stop-color="${pl}" stop-opacity="${f(pa)}"/><stop offset=".55" stop-color="${pl}" stop-opacity="${f(pa * .8)}"/><stop offset="1" stop-color="${pl}" stop-opacity="${C.points ? 0 : f(pa * .6)}"/></linearGradient></defs><g clip-path="url(#cf-${uid})"><rect ${bx} fill="url(#pgf-${uid})"/></g>`; }
  if (C.pattern === "fleck" && !liegt) g += `<g clip-path="url(#cf-${uid})"><rect ${bx} fill="url(#fk-${uid})" opacity=".8"/></g>`;   // v468 (Dome): Fliegentupfen auch an den fernen Beinen
  if (C.pattern === "tobiano") g += `<rect x="${f(minX)}" y="${f(-0.68 * Lg)}" width="${f(maxX - minX)}" height="${f(0.68 * Lg + 2)}" fill="#f7f5f1" clip-path="url(#cf-${uid})" filter="url(#wm-${uid})"/>`;
  if (["tovero", "leopard", "fewspot"].includes(C.pattern) || ganzWeiss) {
    g += `<g clip-path="url(#cf-${uid})"><rect x="${f(minX)}" y="${f(-Lg - 6)}" width="${f(maxX - minX)}" height="${f(Lg + 8)}" fill="#f7f5f1"/>`;
    if (C.pattern === "leopard" && !ganzWeiss) for (let i = 0; i < 9; i++) g += `<ellipse cx="${f(sMinX + rnd() * (maxX - sMinX))}" cy="${f(-rnd() * Lg)}" rx="${f(1.6 + rnd() * 1.8)}" ry="${f(1.4 + rnd() * 1.5)}" fill="${dunkel(spotFarbe)}"/>`;
    g += `</g>`;
  }
  if (splashD && !liegt) g += `<g clip-path="url(#cf-${uid})"><path d="${splashF || splashD}" fill="#f1eee8" fill-rule="evenodd"/></g>`;
  if (!liegt) { const sf = dunkel(C.stripe || C.points || body), wf = "#fbfaf6";   // v998 (Dome): das Weiß der fernen Beine (Abzeichen) blieb sonst grau – jetzt weiß wie bei den nahen Beinen
    g += zebraStreifen(fx2, "vf", sf) + zebraStreifen(hx2, "hf", sf) + beinWeiss(BA.vf, fx2, "vf", wf) + beinWeiss(BA.hf, hx2, "hf", wf); }
  felFz = g.length;
  g += `<g stroke="${INK}" stroke-width="1.6" vector-effect="non-scaling-stroke">` +
    (liegt ? [] : [[huf(fx2), BA.vf], [huf(hx2), BA.hf]]).map(([h, st]) => `<path d="${eckig(h)}" fill="${hufFill(st, true)}" vector-effect="non-scaling-stroke"/>`).join("") + "</g></g>";


  // Fernes Ohr
  if (!eigenKopf) g += ohr(add(Eb, P(4.5, 0.5)), dunkel(head), true);

  // Hauptkörper
  felN = g.length; g += `<g>${umriss(haupt, linie)}`;
  // Überlagerungen
  g += `<g clip-path="url(#cl-${uid})">`;
  const WEISS_MUSTER = ["tobiano", "overo", "tovero", "blanket", "snowcap", "sabino", "splash"], aalStrich = () => opt.hinten ? "" : `<path d="${glatt(FZ ? [P((FZ > 3 && FZ < 7 ? .2 : .226) * L, -H + 1.3), ...rumpfZ.slice(1, rumpfZ.length - rumpf.length + 5).map(p => P(p.x, p.y + 1)), P((rumpf[4].x + Tb.x) / 2, (rumpf[4].y + rumpf[5].y) / 2 + .3), Tb] : [P(0.2 * L, -H + 0.5), P(0.42 * L, top + 2.5), P(0.62 * L, top + 1.6), P(0.82 * L, croupY), Tb], false)}" fill="none" stroke="${C.stripe}" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`;
  if (C.stripe && !ganzWeiss && WEISS_MUSTER.includes(C.pattern)) g += aalStrich();   // v510 (Dome): bei Scheckungen vor dem Weiß – Aalstrich nur in den farbigen Flächen sichtbar
  // v440: Stichelhaare (feine weiße Punkte) mit weichem Übergang – Sabino-Ränder, Rabicano. inner = Flächen (SVG), weite = Breite des Saums
  let stN = 0;
  /* 20.12.2026 (Dome): Domes Körperzonen (KOERPER_ZONEN: achsel, bauch, flanke, brust) als Polygon in Pferdekoordinaten, sc = Größe um den Schwerpunkt */
  const zonePoly = (k, sc = 1, fill = "#fff", o = 1) => { const Z = KOERPER_ZONEN[k], zw = maxX - minX, zh = -minY, pts = Z.map(q => [minX + q[0] * zw, minY + q[1] * zh]), cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length; return `<polygon points="${pts.map(q => f(cx + (q[0] - cx) * sc) + "," + f(cy + (q[1] - cy) * sc)).join(" ")}" fill="${fill}" opacity="${f(o)}"/>`; };
  const zoneMitte = k => { const Z = KOERPER_ZONEN[k], zw = maxX - minX, zh = -minY; return [minX + Z.reduce((a, q) => a + q[0], 0) / Z.length * zw, minY + Z.reduce((a, q) => a + q[1], 0) / Z.length * zh]; };
  const stichel = (inner, weite, dichte = 1, T = 11) => { const id = `st${++stN}-${uid}`, rs = zufall("st" + stN + (opt.seed || ""));   // v654: ohne die laufende Zeichen-Nummer (uid) – sonst sprang das Fellmuster bei jedem Neuzeichnen (Fohlen beim Streicheln der Stute)
    let dots = ""; for (let i = 0; i < Math.round(34 * T * T / 121); i++) dots += `<ellipse cx="${f(rs() * T)}" cy="${f(rs() * T)}" rx="${f(0.22 + rs() * 0.3)}" ry="${f(0.35 + rs() * 0.35)}" fill="#fbfaf6" opacity="${f(0.6 + rs() * 0.4)}"/>`;
    return `<pattern id="p${id}" patternUnits="userSpaceOnUse" width="${T}" height="${T}">${dots}</pattern><mask id="m${id}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#wb-${uid})" fill="#fff" stroke="#fff" stroke-width="${f(weite)}" opacity="${f(Math.min(1, dichte))}">${inner}</g></mask><rect ${bx} fill="url(#p${id})" mask="url(#m${id})"/>`; };
  if (C.pattern === "dapple") g += `<g clip-path="url(#cr-${uid})"><rect ${bx} fill="url(#dp-${uid})" mask="url(#mk-${uid})"/></g>`;
  if (C.pattern === "roan" && C.roanW != null) { const RO = opt.roanOpt || {}, rf = (1 - .3 * (RO.winter || 0)) * (1 - Math.min(1, Math.max(0, ((RO.alter || 0) - 8) / 20)) * (RO.stute ? .5 : .3)), rw = [.38, .6, .8][C.roanW] * rf;   // Dome 30.10. (Roan-Artikel): im Winterfell weniger Weiß, mit dem Alter dunkler (Stuten stärker), umgekehrtes V an den Beinen, Corn spots
    const rc = zufall("corn" + (opt.seed || rasseId)), corn = C.roanW === 0 ? 0 : 3 + Math.round(rc() * 2); let cs = ""; for (let i = 0; i < corn; i++) cs += `<ellipse cx="${f((.15 + rc() * .75) * L)}" cy="${f(top + (.1 + rc() * .65) * D)}" rx="${f(.8 + rc() * .8)}" ry="${f(.7 + rc() * .6)}" fill="${C.roanBase}" opacity=".85"/>`;
    const vb = [fx, fx2, hx, hx2].map(cx => `<path d="M${f(cx - .1 * H)},${f(bottom - .08 * D)}L${f(cx + .1 * H)},${f(bottom - .08 * D)}L${f(cx)},${f(bottom + .5 * Lg)}Z" fill="#fff"/>`).join("");
    g += `<defs><clipPath id="rlc-${uid}"><path d="${glatt(vorderN)}"/><path d="${glatt(hinterN)}"/><path d="${glatt(vorderF)}"/><path d="${glatt(hinterF)}"/></clipPath><filter id="rlf-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="${f(.03 * H)}"/></filter><mask id="rlm-${uid}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#rlf-${uid})">${vb}</g></mask></defs>` +
      `<g clip-path="url(#rlc-${uid})"><rect ${bx} fill="#f6f1e8" opacity="${f(rw * .75)}" mask="url(#rlm-${uid})"/></g>`;
    g += `<g clip-path="url(#cr-${uid})"><rect ${bx} fill="#f6f1e8" opacity="${f(rw)}" mask="url(#rwa-${uid})"/>${stichel(`<rect ${bx}/>`, 0, 1, 15).replace(/mask="url\(#m(st\d+-${uid})\)"/, `mask="url(#rwa-${uid})"`)}${cs}</g>`; }
  else if (C.pattern === "roan") g += `<g clip-path="url(#cr-${uid})"><rect ${bx} fill="url(#rn-${uid})" mask="url(#mk-${uid})"${C.roanDeck != null && C.roanDeck < 1 ? ` opacity="${C.roanDeck.toFixed(2)}"` : ""}/></g>`;
  if (C.pattern === "fleck") g += `<g clip-path="url(#cl-${uid})"><rect ${bx} fill="url(#fk-${uid})" opacity=".8"/></g>`;
  const russPos = g.length, musterWeiss = (["tobiano", "overo", "tovero", "sabino", "leopard", "fewspot", "blanket", "snowcap"].includes(C.pattern) || opt.tobianoMix || opt.overoMix || opt.sabinoMix || DW != null), russUnten = !!C.russ && musterWeiss;   /* 23.12.2026: Rußung liegt nur im farbigen Fell – vorher wurde das Weiß bei dunklen Schecken grau */
  if (C.pattern === "tobiano") {
    const flecken = [];
    const blob = (cx, cy, rx, ry, n = 13) => {
      const ps = [];
      for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, r = 0.72 + rnd() * 0.5; ps.push(P(cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r)); }
      return glatt(ps);
    };
    const sc = [0.5, 1, 1.6][M2];
    if (M2 === 0) flecken.push(blob(0.12 * L + rnd() * 0.25 * L, top + 0.05 * D, 0.08 * L, 0.22 * D));   // wenig: ein kleiner Fleck über dem Rücken
    else {
      flecken.push(blob(0.45 * L + (rnd() - .5) * 0.15 * L, top + 0.15 * D * sc, (0.2 * L + rnd() * 0.1 * L) * sc, 0.75 * D * sc));
      if (M2 === 2 || rnd() > 0.3) flecken.push(blob(0.1 * L, -H - 8, 0.12 * L * sc, (0.35 * D + 6) * sc));
      if (M2 === 2 || rnd() > 0.35) flecken.push(blob(0.86 * L, top + 0.3 * D, (0.1 * L + rnd() * 0.08 * L) * sc, 0.45 * D * sc));
    }
    g += `<g filter="url(#wm-${uid})">` + flecken.map(fd => `<path d="${fd}" fill="#f7f5f1"/>`).join("");
    const wl = [P(sMinX, 2)];
    const bh = [0.38, 0.66, 0.9][M2];
    for (let x = sMinX; x <= maxX; x += 6) wl.push(P(x, -(bh + 0.1 * Math.sin(x * 0.21) + rnd() * 0.06) * Lg));
    wl.push(P(maxX, 2));
    tobiBand = eckig(wl);
    g += `<path d="${eckig(wl)}" fill="#f7f5f1"/></g>`;
    if (opt.tinte && zufall((opt.seed || rasseId) + "-tintenwahl")() < (opt.tinte >= 2 ? .7 : .1)) {   // Dome 30.10./24.12.: Tintenflecke, bei To/To häufiger als bei To/n (Anteile selbst gesetzt) – kleine runde Farbtupfer im Weiß („Tintenflecke“), manche verwaschen („Katzenpfoten“); eigener Zufall, ändert nichts am übrigen Muster
      const rt = zufall((opt.seed || rasseId) + "-tinte"), n = 5 + Math.floor(rt() * 7);
      let t = "<g>";
      for (let i = 0; i < n; i++) { const x = 0.08 * L + rt() * 0.84 * L, y = top + 0.15 * D + rt() * 0.75 * D, r = 1.6 + rt() * 2.6, matt = rt() < .3;
        t += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * (matt ? 1.4 : 1))}" ry="${f(r * (matt ? 1.1 : .9))}" fill="${C.body}" opacity="${matt ? .5 : 1}"${matt ? ` filter="url(#wm-${uid})"` : ""}/>`; }
      g += t + "</g>"; }
  }
  // Overo, Tovero, Tiger: Flecken / Punkte
  if (["overo", "tovero", "leopard", "fewspot", "blanket", "snowcap", "sabino", "splash"].includes(C.pattern)) {
    const zack = (cx, cy, rx, ry, n = 20, var_ = .55) => { const ps = []; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, r = 0.7 + rnd() * var_; ps.push(P(cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r)); } return ps; };
    const punkte = (x0, x1, y0, y1, n, r0, r1, farbe) => { let s = ""; for (let i = 0; i < n; i++) { const r = r0 + rnd() * (r1 - r0); s += `<ellipse cx="${f(x0 + rnd() * (x1 - x0))}" cy="${f(y0 + rnd() * (y1 - y0))}" rx="${f(r)}" ry="${f(r * (.75 + rnd() * .35))}" fill="${farbe}"/>`; } return s; };
    if (C.pattern === "overo") {
      // waagerecht gezackte weiße Flecken an Seite und Hals – kreuzen nie den Rücken, Beine bleiben farbig
      const mx = 0.45 * L + (rnd() - .5) * 0.1 * L, sc = [0.45, 1, 1.5][M2];
      let w = `<path d="${eckig(zack(mx - 0.08 * L, top + 0.66 * D, 0.15 * L * sc, 0.24 * D * Math.min(1.3, sc), 26, .6))}" fill="${SW}"/>`;
      if (M2 > 0) { w += `<path d="${eckig(zack(mx + 0.09 * L, top + 0.56 * D + (rnd() - .5) * 4, 0.14 * L * sc, 0.2 * D * Math.min(1.3, sc), 24, .6))}" fill="${SW}"/>`;
        w += `<path d="${eckig(zack(0.04 * L, top + 0.05 * D - 6, 0.09 * L * sc, 0.3 * D * sc, 16))}" fill="${SW}"/>`;
        if (M2 === 2 || rnd() > .4) w += `<path d="${eckig(zack(0.74 * L, top + 0.62 * D, 0.1 * L * sc, 0.2 * D * sc, 16))}" fill="${SW}"/>`; }
      g += `<g filter="url(#wm-${uid})">${w}</g>`;
    }
    if (C.pattern === "tovero") {
      // fast ganz weiß – Farbe bleibt an Kopf/Ohren („Medicine Hat“), Brust und Flanke
      const fc = [2, 1.7, 0.75][M2];   // Farbflecken: wenig Weiß = große Flecken, viel Weiß = nur Brustschild und Flankenfleck (v440: typisch deutlich mehr Farbe)
      g += `<rect ${bx} fill="${SW}"/><g filter="url(#wm-${uid})"><path d="${glatt(zack(0.02 * L, top + 0.42 * D, 0.1 * L * fc, 0.3 * D * Math.min(1.4, fc), 14, .4))}" fill="${body}"/>`;
      g += `<path d="${glatt(zack(0.93 * L, top + 0.3 * D, 0.11 * L * fc, 0.32 * D * Math.min(1.4, fc), 14, .4))}" fill="${body}"/>`;
      if (M2 === 0 || (M2 === 1 && (rnd(), true))) g += `<path d="${glatt(zack(0.15 * L + (M2 ? 0 : 0.2 * L), -H - 4 + (M2 ? 0 : 0.2 * D), 0.08 * L * fc, 0.18 * D * fc, 12, .4))}" fill="${body}"/>`;
      if (M2 <= 1) { const rt = zufall((opt.seed || rasseId) + "-tovero"), w0 = M2 === 0;   // v440 (Dome): typisch mit Farbe über dem Rücken – wenig: Farbe bedeckt den größten Teil des Rumpfs, weiß bleiben Bauch, Beine und Teile von Hals/Flanke
        g += `<path d="${glatt(zack(0.5 * L + (rt() - .5) * 0.12 * L, top + (w0 ? 0.3 : 0.18) * D, (w0 ? 0.34 : 0.16) * L, (w0 ? 0.5 : 0.32) * D, 16, .45))}" fill="${body}"/>`;
        if (w0) g += `<path d="${glatt(zack(0.08 * L, top - 0.05 * D, 0.13 * L, 0.45 * D, 14, .45))}" fill="${body}"/>`; }
      g += `</g>`;
    }
    if (C.pattern === "sabino") {
      // Sabino (v316): weißer Bauchfleck mit unruhigem, gesprenkeltem Rand, oft ein zweiter an Brust/Flanke – dazu Blesse und hohe weiße Beine (unten bei den Abzeichen)
      const mx = 0.5 * L + (rnd() - .5) * 0.12 * L, sc = [0.35, 1, 2.2][M2];
      let w = `<path d="${eckig(zack(mx, bottom - 0.08 * D * sc, (0.2 * L + rnd() * 0.06 * L) * Math.min(1.9, sc), 0.24 * D * sc, 28, .75))}" fill="${SW}"/>`;
      if (M2 === 2 || (M2 === 1 && rnd() > .45)) w += `<path d="${eckig(zack(0.12 * L, bottom - 0.12 * D * sc, 0.08 * L * sc, 0.18 * D * sc, 18, .7))}" fill="${SW}"/>`;
      g += `<g clip-path="url(#cr-${uid})">${stichel(w, [5, 8, 11][M2])}</g><g filter="url(#wm-${uid})">${w}</g>` + punkte(mx - 0.3 * L * Math.min(1.6, sc), mx + 0.3 * L * Math.min(1.6, sc), bottom - 0.45 * D * Math.min(2, sc), bottom - 0.12 * D, [10, 22, 55][M2], 0.6, 1.4, SW);
    }
    /* Splash: alte selbstgebaute Form entfernt (Dome 12.12.2026) – Weiß kommt aus den Vorlagen (SPLASH_SPON, SPLASH_FOTO) */
    if (C.pattern === "leopard") g += `<rect ${bx} fill="${SW}"/>` + punkte(sMinX, maxX, sMinY, 0, Math.round([40, 70, 100][M2] * 1.25), 2.2, 4.6, spotFarbe);
    if (C.pattern === "fewspot") g += `<rect ${bx} fill="${SW}"/>` + punkte(0, L, top, bottom, [3, 7, 14][M2], 1.4, [2.2, 2.6, 3][M2], spotFarbe) + `<linearGradient id="fsk-${uid}" x1="0" y1="0" x2="0" y2="1">${[[0, 0], [.2, .22], [.38, .75], [.5, 1], [.62, .75], [.8, .22], [1, 0]].map(([o, a]) => `<stop offset="${o}" stop-color="${mix(body, SW, .35)}" stop-opacity="${a}"/>`).join("")}</linearGradient><g filter="url(#wm-${uid})"><rect x="${f(minX)}" y="${f(-0.72 * Lg)}" width="${f(maxX - minX)}" height="${f(0.4 * Lg)}" fill="url(#fsk-${uid})" opacity="${[.45, .7, .85][M2]}"/></g>`;   // v497 (Dome): Stufe wirkt – wenige/typisch/mehr Punkte, Restfarbe an Knien/Sprunggelenken
    if (C.pattern === "blanket" || C.pattern === "snowcap") {
      // weiße Decke über Kruppe und Hüfte
      const x0 = ((C.pattern === "snowcap" ? 0.38 : 0.5) + [0.28, 0, -0.25][M2]) * L + (rnd() - .5) * 0.08 * L, rand = [];   // Schabracke klein/typisch/groß
      rand.push(P(L + 8, croupY - 8), P(x0, top - 6));
      for (let i = 0; i <= 8; i++) { const t = i / 8; rand.push(P(x0 + (L + 6 - x0) * t + (rnd() - .5) * 4, top + (0.35 + 0.25 * Math.sin(t * Math.PI) + rnd() * .12) * D)); }
      rand.push(P(L + 8, top + 0.75 * D));
      g += `<clipPath id="bl-${uid}"><path d="${glatt(rand)}"/></clipPath><g filter="url(#wm-${uid})"><path d="${glatt(rand)}" fill="${SW}"/></g>`;
      if (C.pattern === "blanket") g += `<g clip-path="url(#cr-${uid})"><g clip-path="url(#bl-${uid})">${punkte(x0, L + 8, top - 8, top + 0.75 * D, 26, 1.5, 3.1, spotFarbe)}</g></g>`;
    }
  }
  // v440 (Dome): Stufe „fast weiß“ – weißer Körper, Farbe bleibt nur als Kappe hinterm Genick („Medicine Hat“), Brustschild und einzelnen Flecken
  const klecks = (rf, cx, cy, rx, ry, farbe = body) => { const ps = []; for (let i = 0; i < 14; i++) { const an = i / 14 * Math.PI * 2, r = 0.7 + rf() * 0.5; ps.push(P(cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r)); } return `<path d="${glatt(ps)}" fill="${farbe}"/>`; };
  const kappe = add(kamm(0.9), mul(nOut, -3));
  if ((fastWeiss && C.pattern !== "splash") || DW >= 2) {
    const rf = zufall((opt.seed || rasseId) + (DW >= 2 ? "-dw" : "-fastweiss")), pa = DW >= 2 ? "dw" : C.pattern;
    const W_ = { tobiano: [.85, .5, .35, 0], tovero: [1, .9, 0, 0], sabino: [.6, .2, .2, .5], overo: [.7, .3, .2, .7], dw: [.5, .2, .3, .6] }[pa];   // Chance: Kappe, Brustschild, Flankenfleck, Flecken auf dem Rücken
    let rest = "";
    if (DW !== 3) {
      if (rf() < W_[0]) rest += pa === "tovero" ? klecks(rf, kappe.x - 0.01 * L, kappe.y + 0.04 * D, 0.14 * L, 0.22 * D) : klecks(rf, kappe.x, kappe.y, 0.09 * L, 0.15 * D);   // v730 (Dome): Medicine Hat = deutliche „Kappe“ im Genick plus Brustschild
      if (rf() < W_[1]) rest += pa === "tovero" ? klecks(rf, 0.02 * L, top + 0.45 * D, 0.09 * L, 0.26 * D) : klecks(rf, 0.01 * L, top + 0.42 * D, 0.06 * L, 0.18 * D);
      if (rf() < W_[2]) rest += klecks(rf, (0.6 + rf() * 0.25) * L, top + 0.35 * D, 0.08 * L, 0.2 * D);
      if (rf() < W_[3]) { rest += klecks(rf, (0.3 + rf() * 0.1) * L, top + 0.1 * D, 0.11 * L, 0.17 * D); if (rf() < .6) rest += klecks(rf, (0.72 + rf() * 0.1) * L, top + 0.12 * D, 0.09 * L, 0.18 * D); }
    }
    g += `<rect ${bx} fill="${SW}"/>` + (eigenKopf ? "" : `<path d="${glatt(kopf)}" fill="${head}"/>`);
    if (rest) g += (pa === "sabino" || pa === "dw" ? `<g clip-path="url(#cr-${uid})">${stichel(rest, 7)}</g>` : "") + `<g filter="url(#wm-${uid})">${rest}</g>`;
  }
  // v440 Dominant White (Gen W), wenig/typisch: weißer Bauch mit unregelmäßigem Rand, bei „typisch“ großflächig bis zur Körpermitte
  if (DW === 0 || DW === 1) {
    const rd = zufall((opt.seed || rasseId) + "-dw");
    let w = klecks(rd, (0.42 + rd() * 0.1) * L, bottom - (DW ? 0.25 : 0.05) * D, (DW ? 0.42 : 0.22) * L, (DW ? 0.5 : 0.22) * D, SW);
    if (DW === 1) w += klecks(rd, 0.05 * L, top + 0.6 * D, 0.1 * L, 0.3 * D, SW) + klecks(rd, 0.85 * L, top + 0.55 * D, 0.12 * L, 0.3 * D, SW);
    g += `<g clip-path="url(#cr-${uid})">${stichel(w, 6, .7)}</g><g filter="url(#wm-${uid})">${w}</g>`;
  }
  // v440 Rabicano: weiße Stichelhaare an Flanke und Bauch (Stufe 0–3 wie die Muster-Ausprägung)
  if (opt.rabi != null) {
    const sc = [0.65, 1, 1.35, 1.7][opt.rabi] || 1, rr = zufall((opt.seed || rasseId) + "-rabi");
    const fl = klecks(rr, (0.66 + rr() * 0.06) * L, bottom - 0.28 * D, 0.17 * L * sc, 0.3 * D * sc, "#fff") + klecks(rr, 0.45 * L, bottom - 0.05 * D, 0.14 * L * sc, 0.12 * D * sc, "#fff");
    const flZ = zonePoly("flanke", [0.8, 1.1, 1.4, 1.7][opt.rabi] || 1.1, "#fff") + zonePoly("bauch", [0.7, 0.9, 1.1, 1.3][opt.rabi] || 0.9, "#fff");   /* 20.12.2026 (Dome): Rabicano-Stichelhaare an Flanke und Bauch nach Domes Zonen, Ausdehnung je Stufe */
    g += `<g clip-path="url(#cr-${uid})">${stichel(flZ, 9 * sc, 0.6 + 0.15 * (opt.rabi || 0))}</g>`;
  }
  /* 20.12.2026 (Dome): Roan, Sabino und Tobiano hellen an Bauch, Brust, Achsel und Flanke nach Domes Zonen auf – Stufe 0-2 wie die Muster-Ausprägung, Muster selbst unverändert */
  if (C.pattern === "roan" || C.pattern === "sabino" || C.pattern === "tobiano") { const zs = C.pattern === "roan" ? (C.roanW == null ? 1 : C.roanW) : M2, zo = [.5, .72, .88][Math.max(0, Math.min(2, zs))], zl = [["bauch", 1], ["achsel", .9], ["flanke", 1], ["brust", .8]];
    g += `<defs><filter id="zw-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="5"/></filter></defs><g clip-path="url(#cr-${uid})"><g filter="url(#zw-${uid})">${zl.map(([k, w]) => zonePoly(k, 1.12, "#f7f5f1", Math.min(1, zo * w))).join("")}</g></g>`; }
  // v440 Birdcatcher-Tupfen: kleine weiße Tupfen verstreut (Anzahl wächst mit dem Alter)
  if (opt.birdcatcher > 0) {
    const rb = zufall((opt.seed || rasseId) + "-bird"); let t = "";
    for (let i = 0; i < opt.birdcatcher; i++) { const r = 0.45 + rb() * 0.55; t += `<ellipse cx="${f((0.08 + rb() * 0.9) * L)}" cy="${f(top + (0.1 + rb() * 0.7) * D)}" rx="${f(r)}" ry="${f(r * (0.8 + rb() * 0.3))}" fill="#fbfaf6" opacity="${f(0.85 + rb() * 0.15)}"/>`; }
    g += `<g clip-path="url(#cr-${uid})">${t}</g>`;   // v499 (Dome): Birdcatcher = winzige, scharf begrenzte Pünktchen (Snowflake: größere, weiche Flocken)
  }
  // v440 Bend-Or-Flecken: unregelmäßige dunkle Flecken (Farbe aus dem Fell, dunkler) – nur bei Füchsen/Palominos
  if (opt.bendor) {
    const ro = zufall((opt.seed || rasseId) + "-bendor"), fc = mix(body, "#1a0c06", .68); let t = "";
    // v496 (Dome): Lage aus der vererbten Anlage – opt.bendorZone = Zonen (0 Vorhand, 1 Mittelhand, 2 Hinterhand), ohne Angabe überall
    const zonen = Array.isArray(opt.bendorZone) && opt.bendorZone.length ? opt.bendorZone : [0, 1, 2], ZB = [[0.0, 0.26], [0.26, 0.62], [0.62, 0.95]];
    const n = Math.max(2, Math.round((4 + Math.floor(ro() * 4)) * (typeof opt.bendor === "number" ? opt.bendor : 1) * (0.7 + 0.1 * zonen.length)));   /* v504 (Dome): weniger Flecken (typisch 4–7) */   /* opt.bendor .5/1/1.8 = wenige/typisch/viele; auf einer Zone etwas weniger */
    // v503 (Dome): wie in echt unregelmäßig – lockere Gruppen (2–3 je Zone) mit verschieden großen Flecken, dazwischen Lücken; einzelne Flecken auch frei
    const gruppen = []; zonen.forEach(zi => { const z = ZB[zi], m = 2 + Math.floor(ro() * 2); for (let j = 0; j < m; j++) gruppen.push({ x: (z[0] + (z[1] - z[0]) * (0.1 + ro() * 0.8)) * L, y: top + (0.2 + ro() * 0.5) * D, z }); });
    for (let i = 0; i < n; i++) { const G0 = gruppen[Math.floor(ro() * gruppen.length)], frei = ro() < 0.45, gauss = () => (ro() + ro() + ro() - 1.5) / 1.5;
      const cx = frei ? (G0.z[0] + (G0.z[1] - G0.z[0]) * ro()) * L : G0.x + gauss() * 0.14 * L, cy = frei ? top + (0.12 + ro() * 0.66) * D : G0.y + gauss() * 0.3 * D, r = 1.4 + Math.pow(ro(), 1.8) * 3.6;
      t += klecks(ro, cx, cy, r, r * (0.65 + ro() * 0.5), fc); }
    g += `<g clip-path="url(#cr-${uid})" filter="url(#wm-${uid})" opacity=".92">${t}</g>`;
  }
  // v440 Brindle (gestromt): feine dunkle, leicht gewellte senkrechte Streifen
  // v440 Brindle (gestromt): unterbrochene, gewellte senkrechte Streifen – weiß (BR1, vererbt) oder dunkel (Chimäre, Zufall)
  if (opt.brindle) {
    const weiss = opt.brindle === "weiss", rg = zufall((opt.seed || rasseId) + (weiss ? "-brindleW" : "-brindle")), sf = weiss ? "#f1ede6" : mix(body, "#140c08", .55); let t = "";
    const BA = opt.brindleArt || "", sw0 = BA === "fein" ? .55 : 1, op0 = BA === "dezent" ? .45 : 1;   // v500 (Dome): Ausprägung typisch/dezent/fein/teil (nur teilweise)
    for (let x = minX; x < maxX; x += (BA === "fein" ? 1.7 + rg() * 1.2 : 3 + rg() * 2.6)) { let y = minY - 4 + rg() * 8;
      while (y < 2) { const len = 5 + rg() * 14, pts = []; for (let yy = y; yy < y + len; yy += 2.5) pts.push(P(x + Math.sin(yy * 0.22 + x * 0.7) * 1.6 + (rg() - .5) * 0.8, yy));
        if (pts.length > 1) t += `<path d="${glatt(pts, false)}" fill="none" stroke="${sf}" stroke-width="${f((0.5 + rg() * 0.9) * sw0)}" stroke-linecap="round" opacity="${f(((weiss ? 0.45 : 0.6) + rg() * 0.4) * op0)}"/>`;
        y += len + 1 + rg() * 6; } }
    if (BA === "teil") { const rk = zufall((opt.seed || rasseId) + "-brteil"), fl = klecks(rk, 0.82 * L, top + 0.4 * D, 0.2 * L, 0.5 * D, "#fff") + klecks(rk, 0.12 * L, top + 0.35 * D, 0.12 * L, 0.4 * D, "#fff"); t = `<mask id="bt-${uid}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#wb-${uid})">${fl}</g></mask><g mask="url(#bt-${uid})">${t}</g>`; }   // Streifen nur an Hinterhand und Schulter
    g += `<g clip-path="url(#cr-${uid})" filter="url(#wm-${uid})">${t}</g>`;
  }
  // v444 Kombinationen (Dome): Roan unter einem anderen Muster (Stichelhaare in den farbigen Flecken), Tiger + Tobiano („Pintaloosa“: weiße Platten dazu)
  if (opt.roanMix) g += `<g clip-path="url(#cr-${uid})">${stichel(`<path d="${halsD}" fill="#fff"/><path d="${glatt(rumpfZ)}" fill="#fff"/>`, 3, .9, 23)}${stichel(`<path d="${glatt(rumpfZ)}" fill="#fff"/>`, 3, .6, 29)}</g>`;
  if (opt.tobianoMix) { const rt = zufall((opt.seed || rasseId) + "-pinta");
    const pl = klecks(rt, (0.4 + rt() * 0.15) * L, top + 0.25 * D, 0.22 * L, 0.6 * D, SW) + klecks(rt, 0.1 * L, -H - 6, 0.12 * L, 0.35 * D, SW) + (rt() < .6 ? klecks(rt, 0.85 * L, top + 0.35 * D, 0.12 * L, 0.4 * D, SW) : "");
    g += `<g filter="url(#wm-${uid})">${pl}</g>`; }
  /* FG9d (Dome 22.12.2026): Frame und Sabino auch unter Tiger bzw. Roan sichtbar – vorher verschwand das zweite Muster. Eigener Zufallsstrom, Formen wie bei Overo und Sabino */
  if (opt.overoMix || opt.sabinoMix) { const rm = zufall((opt.seed || rasseId) + "-mix2"), zk = (cx, cy, rx, ry, n, v) => { const ps = []; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, r = 0.7 + rm() * v; ps.push(P(cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r)); } return ps; }, pf = ps => `<path d="${eckig(ps)}" fill="${SW}"/>`;
    if (opt.overoMix) { const sc = [0.5, 1, 1.4][M2], mx = 0.4 * L + (rm() - .5) * 0.1 * L; g += `<g filter="url(#wm-${uid})">${pf(zk(mx - 0.04 * L, top + 0.64 * D, 0.15 * L * sc, 0.24 * D * Math.min(1.3, sc), 26, .6))}${M2 ? pf(zk(mx + 0.12 * L, top + 0.56 * D, 0.13 * L * sc, 0.19 * D * Math.min(1.3, sc), 24, .6)) + pf(zk(0.04 * L, top + 0.05 * D - 6, 0.09 * L * sc, 0.3 * D * sc, 16, .55)) : ""}</g>`; }
    if (opt.sabinoMix) { const sc = [0.35, 1, 1.9][M2], w = pf(zk(0.5 * L + (rm() - .5) * 0.12 * L, bottom - 0.08 * D * sc, 0.22 * L * Math.min(1.8, sc), 0.24 * D * sc, 28, .75)) + (M2 === 2 || (M2 === 1 && rm() > .45) ? pf(zk(0.12 * L, bottom - 0.12 * D * sc, 0.08 * L * sc, 0.18 * D * sc, 18, .7)) : ""); g += `<g clip-path="url(#cr-${uid})">${stichel(w, [5, 8, 11][M2])}</g><g filter="url(#wm-${uid})">${w}</g>`; } }
  /* Dome 23.12.2026 („warum so dunkel wie ein Schatten“): Körper-, Kehl-, Bauch- und Beinschatten haben die Farbe des dunklen Fells – auf dem Weiß des Musters bleibt davon nichts (15 % sah Dome immer noch als Grau) */
  const wsMuster = musterWeiss && g.length > russPos ? g.slice(russPos) : ""; let abzBeinW = "", kopfFell = "";
  const russMaske = russUnten && g.length > russPos ? `<defs><filter id="rwf-${uid}" filterUnits="userSpaceOnUse" ${bx} color-interpolation-filters="sRGB"><feColorMatrix values="0 0 -2.6 0 2.3 0 0 -2.6 0 2.3 0 0 -2.6 0 2.3 0 0 0 1 0"/></filter><mask id="rwm-${uid}" maskUnits="userSpaceOnUse" ${bx}><rect ${bx} fill="#fff"/><g filter="url(#rwf-${uid})">${g.slice(russPos)}</g></mask></defs><g mask="url(#rwm-${uid})">` : "";   /* weiße Flächen des Musters werden schwarz = dort keine Rußung */
  // v441 Leopard-Komplex (PLAN-SCHECKUNG.md Schritt 3): Lackschimmel (wird mit dem Alter heller, über Knochen bleibt es dunkel), Snowflake, Frost
  if (LP) {
    const rl = zufall((opt.seed || rasseId) + "-lp"), koerper = `<path d="${halsD}" fill="#fff"/><path d="${glatt(rumpfZ)}" fill="#fff"/>`;
    if (LP.lack > 0 && LACK_NEU) {   // Dome 30.10. (Foto Varnish Roan): fast weißer Körper, die Farbe bleibt als Flecken über den Knochenpunkten (Schulter, Widerrist, Ellbogen, Hüfte, Flanke/Knie), Beine und Kopf bleiben farbig
      const sc = 1 - 0.3 * Math.min(1, LP.lack), rb = [[0.1, top + 0.32 * D, 0.1, 0.26], [0.33, top + 0.08 * D, 0.11, 0.12], [0.2, bottom - 0.1 * D, 0.09, 0.2], [0.8, top + 0.18 * D, 0.13, 0.26], [0.72, bottom - 0.3 * D, 0.12, 0.3], [0.5, top + 0.62 * D, 0.07, 0.14]]
        .map(([x, y, rx, ry]) => `<ellipse cx="${f((x + (rl() - .5) * .04) * L)}" cy="${f(y)}" rx="${f(rx * sc * L)}" ry="${f(ry * sc * D)}" fill="#000" opacity="${f(0.75 + rl() * 0.25)}"/>`).join("");
      g += `<defs><filter id="lb-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="${f(D * .06)}"/></filter><mask id="lm-${uid}" maskUnits="userSpaceOnUse" ${bx}><rect ${bx} fill="#fff"/><g filter="url(#lb-${uid})">${rb}</g></mask></defs>` +
        `<g clip-path="url(#cr-${uid})"><rect ${bx} fill="#f1ece2" opacity="${f(Math.min(.93, LP.lack * 1.05))}" mask="url(#lm-${uid})"/>${stichel(koerper, 3, LP.lack * .7, 23)}</g>`;
    } else if (LP.lack > 0) {
      g += `<g clip-path="url(#cr-${uid})">${stichel(koerper, 3, LP.lack, 29)}${stichel(koerper, 3, LP.lack * 0.85, 23)}${LP.lack > .5 ? stichel(koerper, 3, (LP.lack - .5) * 2, 31) : ""}</g>`;
      const marke = [[0.0, top + 0.45 * D, 0.06, 0.16], [0.13, bottom - 0.12 * D, 0.05, 0.14], [0.8, top + 0.12 * D, 0.06, 0.12], [0.74, bottom - 0.2 * D, 0.06, 0.16], [0.35, top + 0.06 * D, 0.1, 0.08]]
        .map(([x, y, rx, ry]) => klecks(rl, x * L, y, rx * L, ry * D, dunkel(body))).join("");   // „Varnish marks“ an Bug, Ellbogen, Hüfthöcker, Knie, Widerrist
      g += `<g clip-path="url(#cr-${uid})" filter="url(#wb-${uid})" opacity="${f(Math.min(.85, LP.lack))}">${marke}</g>`;
    }
    if (LP.frost) { const fr = klecks(rl, 0.68 * L, top + 0.15 * D, 0.3 * L, 0.32 * D, "#fff") + klecks(rl, 0.38 * L, top + 0.08 * D, 0.18 * L, 0.2 * D, "#fff"); g += `<g clip-path="url(#cr-${uid})">${stichel(fr, 10, .9, 27)}${stichel(fr, 6, .7, 23)}</g>`; }
    if (LP.flocken > 0) { let t = ""; for (let i = 0; i < LP.flocken; i++) { const x = (0.1 + Math.pow(rl(), 0.45) * 0.85) * L, y = top + (0.05 + rl() * 0.7) * D, r = 1.2 + rl() * 1.8;   // v499 (Dome): größere, unregelmäßige Flocken, vor allem über Hüfte/Kruppe
      t += klecks(rl, x, y, r, r * (0.7 + rl() * 0.4), "#f6f3ec"); } g += `<g clip-path="url(#cr-${uid})" filter="url(#wm-${uid})">${t}</g>`; }
  }
  // v454 (Dome): weicher Farbübergang vom Kopf zum Hals – überall dort, wo Kopf und Hals verschieden aussehen (Schecken, Roan, Tiger, Schimmel-Ausgrauen …):
  // die Kopffarbe läuft auf dem Hals hinter der Linie Genick–Kehle weich aus (Verlauf), statt an einer geraden Kante abzubrechen
  const kopfAnders = eigenKopf && C.pattern !== "fleck" && (C.pattern || (C.head && C.head !== C.body) || C.grau != null || opt.roanMix || opt.brindle || (LP && (LP.lack > 0 || LP.flocken > 0 || LP.frost)));   // v492: auch Roan unter Scheckung, Brindle, Lackschimmel/Snowflake/Frost; nicht beim Fliegenschimmel (Kopf hat dieselben Tupfen – der Übergang ließ sie an der Kehle verblassen)
  if (kopfAnders) {
    /* 25.12.2026 (Dome: „hier ist auch was kaputt“): bei Schecken liegt der Übergang nur noch im farbigen Fell (Maske wsm-), sonst verwusch er das Weiß am Hals; über dem Weiß bleibt nur ein kurzes Stück direkt am Kopf */
    const nurFell = ["tobiano", "overo", "tovero", "sabino"].includes(C.pattern) && !!wsMuster && dunkelWert <= 225;
    const bnd = norm(sub(T, Pn)), hin = (d => d.x < 0 ? mul(d, -1) : d)(P(-bnd.y, bnd.x)), dTief = (["roan", "dapple"].includes(C.pattern) || (C.grau != null && !["tobiano", "overo", "tovero", "sabino", "splash"].includes(C.pattern)) || opt.roanMix || opt.brindle || LP ? 1.0 : 0.5) * hl,   /* Punktmuster lang auslaufen, Scheckenweiß kurz (sonst grauer Schleier) */ mt = mid(Pn, T), ende = add(mt, mul(hin, dTief));   // v492: Richtung quer zur Linie Genick–Kehle zum Hals hin (vorher entlang der Kopfachse – wirkte kaum, Roan-Punkte/Tigerfarbe endeten hart am Kopf)
    const vor = mul(hin, -0.3 * hl), q = [add(add(Pn, mul(bnd, -0.4 * hl)), vor), add(add(T, mul(bnd, 0.4 * hl)), vor), add(add(T, mul(bnd, 0.4 * hl)), mul(hin, dTief)), add(add(Pn, mul(bnd, -0.4 * hl)), mul(hin, dTief))];
    g += `<linearGradient id="uh-${uid}" gradientUnits="userSpaceOnUse" x1="${f(mt.x)}" y1="${f(mt.y)}" x2="${f(ende.x)}" y2="${f(ende.y)}"><stop offset="0" stop-color="${head}" stop-opacity="1"/><stop offset=".3" stop-color="${head}" stop-opacity="1"/><stop offset=".55" stop-color="${head}" stop-opacity=".6"/><stop offset=".8" stop-color="${head}" stop-opacity=".2"/><stop offset="1" stop-color="${head}" stop-opacity="0"/></linearGradient>` +
      `<filter id="uf-${uid}" filterUnits="userSpaceOnUse" x="${f(Pn.x - 3 * hl)}" y="${f(Pn.y - 3 * hl)}" width="${f(6 * hl)}" height="${f(6 * hl)}"><feGaussianBlur stdDeviation="${f(0.15 * hl)}"/></filter><g clip-path="url(#cr-${uid})">${nurFell ? `<g mask="url(#wsm-${uid})">` : ""}<path d="${eckig(q)}" fill="url(#uh-${uid})" filter="url(#uf-${uid})"/>${nurFell ? "</g>" : ""}</g>`;
    if (nurFell) { const w = (t, d) => add(add(Pn, mul(bnd, t * dist)), mul(hin, d * hl)), dist = Math.hypot(T.x - Pn.x, T.y - Pn.y);   /* die Kopffarbe endet in einem runden Bogen hinter Genick und Ganasche */
      kopfFell = `<g filter="url(#wm-${uid})"><path d="${glatt([w(-.5, -.4), w(-.45, .24), w(-.1, .27), w(.25, .22), w(.55, .19), w(.85, .16), w(1.08, .06), w(1.15, -.12), w(.9, -.4)])}" fill="#fff"/></g>`; }
  }
  if (C.stripe && !ganzWeiss && !WEISS_MUSTER.includes(C.pattern)) g += aalStrich();
  else if (opt.nd1 && !C.stripe && !ganzWeiss && dunkelWert > 45) g += `<path d="${glatt([P(0.2 * L, -H + 0.5), P(0.42 * L, top + 2.5), P(0.62 * L, top + 1.6), P(0.82 * L, croupY), Tb], false)}" fill="none" stroke="${mix(body, "#120c08", .6)}" stroke-width="3.2" stroke-linecap="round" opacity=".55" transform="translate(0 1.6)" clip-path="url(#cr-${uid})"/>`;   // Dome 30.10.: nd1 – schwacher Aalstrich ohne Falb-Verdünnung
  if (C.muzzle && !eigenKopf) g += `<ellipse cx="${f(hp(0.93, 0.12).x)}" cy="${f(hp(0.93, 0.12).y)}" rx="${f(0.13 * hl)}" ry="${f(0.1 * hl)}" transform="rotate(${f(90 - k.hAng)} ${f(hp(0.93, 0.12).x)} ${f(hp(0.93, 0.12).y)})" fill="${C.muzzle}" opacity=".8" filter="url(#wm-${uid})"/>`;
  // Abzeichen (weiß): Kopf und Beine
  const abz = opt.abzeichen || (C.pattern === "sabino" ? { kopf: rnd() < .6 ? "blesse" : "laterne", beine: rnd() < .55 ? "hochweiss" : "strumpf" }
    : C.pattern === "splash" ? { kopf: "laterne", beine: rnd() < .6 ? "hochweiss" : "strumpf" } : {});   // Sabino/Splash: Blesse/Laterne und hohes Weiß an den Beinen (Kopf: beim neuen Kopf über opt.kopfAbz)
  const WEISS = "#fbfaf6";
  if (abz.kopf && !eigenKopf) {
    const band = (s1, s2, b1, b2, rund) => {
      const pts = [];
      for (let i = 0; i <= 8; i++) { const s = s1 + (s2 - s1) * i / 8; pts.push(hp(s, b1 - 0.02)); }
      for (let i = 8; i >= 0; i--) { const s = s1 + (s2 - s1) * i / 8, w = rund ? Math.sin(Math.PI * i / 8) : 1; pts.push(hp(s, b1 + (b2 - b1) * (0.35 + 0.65 * w))); }
      return glatt(pts);
    };
    const fleck = (s, b, r) => { const c = hp(s, b); return `<ellipse cx="${f(c.x)}" cy="${f(c.y)}" rx="${f(r * hl)}" ry="${f(r * 0.75 * hl)}" transform="rotate(${f(-k.hAng)} ${f(c.x)} ${f(c.y)})" fill="${WEISS}"/>`; };
    let m = "";
    const t = abz.kopf;
    if (t === "flocke") m += fleck(0.26, -0.045, 0.045);
    if (t === "stern" || t === "sternschnippe") m += `<path d="${band(0.14, 0.36, -0.08, 0.05, true)}" fill="${WEISS}"/>`;
    if (t === "schnippe" || t === "sternschnippe") m += `<path d="${band(0.84, 1.03, 0.0, 0.13, true)}" fill="${WEISS}"/>`;
    if (t === "blesse") m += `<path d="${band(0.16, 1.04, -0.09, 0.03, false)}" fill="${WEISS}"/>`;
    if (t === "laterne") m += `<path d="${band(0.12, 1.06, -0.1, 0.24, false)}" fill="${WEISS}"/>`;
    if (t === "durchgehend") m += `<path d="${band(0.14, 1.06, -0.09, 0.08, false)}" fill="${WEISS}"/>`;
    g += `<g clip-path="url(#ck-${uid})">${m}</g>`;
  }
  if (!liegt && opt.beinAbz) {
    const sf = C.stripe || C.points || body;
    g += zebraStreifen(fx, "vn", sf) + zebraStreifen(hx, "hn", sf) + beinWeiss(BA.vn, fx, "vn", WEISS) + beinWeiss(BA.hn, hx, "hn", WEISS);
    // Schulterstreifen (primitives Abzeichen der Falben): kurzer dunkler Streifen vom Widerrist über die Schulter
    if (opt.schulter && C.stripe) g += `<g clip-path="url(#cr-${uid})"><path d="M${f(Wn.x + 0.5)},${f(Wn.y + 2)}Q${f(Wn.x - 1.5)},${f(Wn.y + 0.2 * D)} ${f(Wn.x - 3.5)},${f(Wn.y + 0.38 * D)}" fill="none" stroke="${C.stripe}" stroke-width="2.2" stroke-linecap="round" opacity=".55"/></g>`;
  } else if (abz.beine && !liegt) {
    const hoehe = { krone: 0.05, fessel: 0.12, halbefessel: 0.085, halbstrumpf: 0.33, strumpf: 0.55, hochweiss: 0.75 }[abz.beine] || 0;
    const welle = [P(minX - 5, 2)];
    for (let x = minX - 5; x <= maxX + 5; x += 3) welle.push(P(x, -hoehe * Lg - hh - 1 + Math.sin(x * 0.7) * 0.8));
    welle.push(P(maxX + 5, 2));
    g += `<g clip-path="url(#cb-${uid})"><path d="${eckig(welle)}" fill="${WEISS}"/></g>`; abzBeinW = `<g clip-path="url(#cb-${uid})"><path d="${eckig(welle)}" fill="#000"/></g>`;
  }
  if (C.head && C.head !== body) g += `<g filter="url(#wm-${uid})"><path d="${glatt([hp(-0.1, -0.1), hp(-0.12, 0.3), add(T, mul(sub(Cn, T), 0.25)), add(Pn, mul(sub(Wn, Pn), 0.18)), hp(-0.1, -0.1)])}" fill="${C.head}" opacity=".85"/></g>`;
  if ((opt.glanzAepfel || C.gAepfel) && !C.pattern) { const hl2 = mix(body, "#ffffff", .3);   // v485 (Dome): Glanzäpfel bei gut genährten, gepflegten Pferden (keine Schimmel-Äpfel)
    g += `<defs><radialGradient id="gag-${uid}"><stop offset="0" stop-color="${hl2}" stop-opacity=".6"/><stop offset=".65" stop-color="${hl2}" stop-opacity=".25"/><stop offset="1" stop-color="${hl2}" stop-opacity="0"/></radialGradient>` +
      `<pattern id="ga-${uid}" patternUnits="userSpaceOnUse" width="9" height="8"><circle cx="4.5" cy="4" r="3.3" fill="url(#gag-${uid})"/><circle cx="0" cy="0" r="3" fill="url(#gag-${uid})"/><circle cx="9" cy="0" r="3" fill="url(#gag-${uid})"/><circle cx="0" cy="8" r="3" fill="url(#gag-${uid})"/><circle cx="9" cy="8" r="3" fill="url(#gag-${uid})"/></pattern></defs>` +
      `<linearGradient id="gam-${uid}" gradientUnits="userSpaceOnUse" x1="${f(0.02 * L)}" y1="0" x2="${f(0.3 * L)}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="gamk-${uid}" maskUnits="userSpaceOnUse" ${bx}><rect ${bx} fill="url(#gam-${uid})"/></mask>` +
      `<g clip-path="url(#cr-${uid})"><rect ${bx} fill="url(#ga-${uid})" opacity=".6" mask="url(#gamk-${uid})"/></g>`; }   // v487 (Dome): Äpfel laufen zum Hals/Kopf hin weich aus
  let aepDark = 0;   /* Dunkelanteil der Äppel-Rußung am Rumpf, wird beim Kopf gleich gesetzt (Kopf = Hals) */
  if ((opt.aepfelStufe != null || C.russAep) && !C.pattern && !C.grau && !opt.aepfelArt) {   /* Art 1: kleine Äppelung wie beim Apfelschimmel (Dome: perfekt bei Nr 48), liegt vor der weichen Schattierung */
    const st = Math.max(0, Math.min(3, (opt.aepfelStufe != null ? opt.aepfelStufe : 1) | 0)), W = [11, 10, 9, 8][st], H2 = W * .875, R = [2.5, 2.7, 2.9, 3][st], A = Math.min(.97, [.3, .5, .72, .95][st] * (C.russI || 1) * (L => L < .75 ? Math.max(.35, L / .75) : 1 + 3 * (L - .75))(/^#[0-9a-f]{6}$/i.test(C.body) ? (parseInt(C.body.slice(1, 3), 16) + parseInt(C.body.slice(3, 5), 16) + parseInt(C.body.slice(5, 7), 16)) / 765 : .75)) /* Stärke nach Helligkeit der Grundfarbe (Dome 14.12.): dunkel schwächer, sehr hell stärker, Nr 48 (Helligkeit ≈ .75) bleibt unverändert */, li = C.russ ? body : mix(body, "#ffffff", .38);   /* bei Rußung: Äppel = originale Fellfarbe, die der Ruß nicht dunkel macht (Dome 14.12.) */   /* sehr helle Grundfarben (Isabell): Äppel etwas dunkler, sonst unsichtbar */   /* bei Ruß scheint die helle Grundfarbe durch */
    g += `<defs><radialGradient id="ag-${uid}"><stop offset="0" stop-color="${li}" stop-opacity=".95"/><stop offset=".55" stop-color="${li}" stop-opacity=".7"/><stop offset="1" stop-color="${li}" stop-opacity="0"/></radialGradient>` +
      `<pattern id="ap-${uid}" patternUnits="userSpaceOnUse" width="${W}" height="${f(H2)}"><circle cx="${W / 2}" cy="${f(H2 / 2)}" r="${R}" fill="url(#ag-${uid})"/><circle cx="0" cy="0" r="${R - .3}" fill="url(#ag-${uid})"/><circle cx="${W}" cy="0" r="${R - .3}" fill="url(#ag-${uid})"/><circle cx="0" cy="${f(H2)}" r="${R - .3}" fill="url(#ag-${uid})"/><circle cx="${W}" cy="${f(H2)}" r="${R - .3}" fill="url(#ag-${uid})"/></pattern>` +
      `<filter id="aw-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="5"/></filter><mask id="am-${uid}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#aw-${uid})"><path d="${halsD}" fill="#fff"/><path d="${glatt(rumpfZ)}" fill="#fff" transform="translate(0,-3)"/></g></mask><mask id="am2-${uid}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#aw-${uid})"><path d="${halsD}" fill="#fff"/><path d="${glatt(rumpfZ)}" fill="#fff" transform="translate(0,-3)"/>${C.russRippe ? `<ellipse cx="${f(minX + (maxX - minX) * .6)}" cy="${f(minY * .58)}" rx="${f((maxX - minX) * .15)}" ry="${f(-minY * .1)}" fill="#000" opacity="${C.russRippe}"/>` : ""}</g></mask></defs>` +
      `<g clip-path="url(#cr-${uid})">${C.russ ? `<rect ${bx} fill="${C.russ}" mask="url(#am2-${uid})" opacity="${f(aepDark = Math.min(.7, A * .42 + .16))}"/>` : ""}<rect ${bx} fill="url(#ap-${uid})" mask="url(#am-${uid})" opacity="${C.russ ? f(Math.min(1, Math.max(.5, A * 1.6))) : A}"/></g>`;   /* Rußung: Ruß dunkelt die Fläche, die Äppel sind die Stellen, wo die originale Fellfarbe stehen bleibt */
  }
  if (MG > 0) g += `<rect ${bx} fill="url(#mt-${uid})"/>`;
  // Weiche Schattierung (Airbrush-Look): Schattenformen werden weichgezeichnet
  /* Dome 28.11.2026: weiße Beinabzeichen der nahen Beine bleiben weiß – Bauchschatten und Pangaré-Tönung laufen nicht darüber (vorher grauer Verlauf bzw. rosa-beiges Weiß) */
  const fernWeiss = !liegt && (C.pattern === "tobiano" || ["tovero", "leopard", "fewspot"].includes(C.pattern) || ganzWeiss), bwOffen = !liegt && ((opt.beinAbz && (BA.vn || BA.hn || BA.vf || BA.hf)) || fernWeiss), bwA = bwOffen ? `<defs><mask id="bwm-${uid}" maskUnits="userSpaceOnUse" ${bx}><rect ${bx} fill="#fff"/>${beinWeiss(BA.vn, fx, "vn", "#000")}${beinWeiss(BA.hn, hx, "hn", "#000")}${beinWeiss(BA.vf, fx2, "vf", "#000")}${beinWeiss(BA.hf, hx2, "hf", "#000")}${tobiBand ? `<g clip-path="url(#cl-${uid})"><path d="${tobiBand}" fill="#000"/></g>` : ""}${fernWeiss ? `<g clip-path="url(#cf-${uid})"><rect x="${f(minX)}" y="${f(C.pattern === "tobiano" ? -0.68 * Lg : -Lg - 6)}" width="${f(maxX - minX)}" height="${f(C.pattern === "tobiano" ? 0.68 * Lg + 2 : Lg + 8)}" fill="#000"/></g>` : ""}</mask></defs><g mask="url(#bwm-${uid})">` : "", bwZ = bwOffen ? "</g>" : "", bwG = bwOffen ? `<g mask="url(#bwm-${uid})">` : "";
  const wsAn = (wsMuster || abzBeinW) && dunkelWert <= 225, wsDef = wsAn ? `<defs><filter id="wsf-${uid}" filterUnits="userSpaceOnUse" ${bx} color-interpolation-filters="sRGB"><feColorMatrix values="0 0 -2.6 0 2.3 0 0 -2.6 0 2.3 0 0 -2.6 0 2.3 0 0 0 1 0"/></filter><mask id="wsm-${uid}" maskUnits="userSpaceOnUse" ${bx}><rect ${bx} fill="#fff"/><g filter="url(#wsf-${uid})">${wsMuster}</g>${kopfFell}${abzBeinW}</mask></defs>` : "", wsG = wsAn ? `<g mask="url(#wsm-${uid})">` : "", wsZ = wsAn ? "</g>" : "";
  g += wsDef + bwA + wsG + `<rect ${bx} fill="url(#sh-${uid})" opacity=".8"/>` + wsZ + bwZ + `<g filter="url(#wb-${uid})">` + wsG;
  g += `<g clip-path="url(#cr-${uid})"><path d="${glatt([P(-0.12 * H, top + 0.75 * D), P(0.15 * L, bottom - 0.2 * D), P(0.4 * L, bottom - 0.18 * D), P(0.65 * L, bottom - 0.3 * D), P(0.8 * L, bottom - 0.2 * D), P(L + 0.1 * H, top + 0.7 * D), P(L + 0.1 * H, 5), P(-0.12 * H, 5)])}" fill="${schatten}" opacity=".55"/></g>`;
  const kehleD = glatt([T, add(mid(T, Cn), mul(nOut, -2)), Cn, add(Cn, P(8, 6)), add(mid(T, Cn), mul(nOut, 5)), add(T, mul(nOut, 4))]);
  g += `<path d="${kehleD}" fill="${schatten}" opacity="${eigenKopf ? ".18" : ".45"}"/>`;   // v470 (Dome): bei Domes Köpfen schwächer – sonst dunkle Bahn direkt hinter dem Kopf
  if (!eigenKopf) g += `<path d="${glatt([hp(0.1, 0.42 * hw), hp(0.3, 0.47 * hw * jw), hp(0.55, 0.36 * hw), hp(0.8, 0.28 * hw), hp(0.6, 0.3 * hw), hp(0.35, 0.37 * hw * jw)])}" fill="${schatten}" opacity=".45"/>`;
  g += `<path d="${glatt([P(0.24 * L, -H + 3.5), P(0.42 * L, top + 5), P(0.62 * L, top + 4), P(0.8 * L, croupY + 3), P(0.8 * L, croupY + 6.5), P(0.62 * L, top + 7.5), P(0.42 * L, top + 8.5)], true)}" fill="${licht}" opacity=".7"/>`;
  // v492 (Dome): Lichtflecke Schulter/Hüfte als Verlauf ohne Rand – als Fläche sah man auf dunklem Fell ein Oval mit Kante
  g += `<radialGradient id="lt-${uid}"><stop offset="0" stop-color="${licht}" stop-opacity=".4"/><stop offset=".5" stop-color="${licht}" stop-opacity=".22"/><stop offset="1" stop-color="${licht}" stop-opacity="0"/></radialGradient>`;
  const lichtFlecke = `<ellipse cx="${f(0.1 * L)}" cy="${f(top + 0.3 * D)}" rx="${f(0.11 * L)}" ry="${f(0.27 * D)}" fill="url(#lt-${uid})"/><ellipse cx="${f(0.84 * L)}" cy="${f(top + 0.28 * D)}" rx="${f(0.135 * L)}" ry="${f(0.29 * D)}" fill="url(#lt-${uid})"/>`;
  if (!C.russ) g += lichtFlecke;   // v912: bei Ruß-Farben keine Lichtflecke (sahen auf dunklem Fell wie Ringe aus)
  g += wsZ + russMaske;
  if (C.russ && C.russK != null) g += `<g opacity="${C.russK}">`;
  if (C.russ) g += `<defs><linearGradient id="rv-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(top)}" x2="0" y2="${f(top + (C.russD == null ? 0.85 : C.russD) * D)}"><stop offset="0" stop-color="${C.russ}" stop-opacity="${C.russT == null ? .7 : C.russT}"/><stop offset=".45" stop-color="${C.russ}" stop-opacity="${C.russM == null ? .28 : C.russM}"/><stop offset="1" stop-color="${C.russ}" stop-opacity="0"/></linearGradient>` +
    `<radialGradient id="rh-${uid}"><stop offset="0" stop-color="${C.russ}" stop-opacity=".55"/><stop offset=".6" stop-color="${C.russ}" stop-opacity=".25"/><stop offset="1" stop-color="${C.russ}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="rg-${uid}"><stop offset="0" stop-color="${C.russ}" stop-opacity="0"/><stop offset=".5" stop-color="${C.russ}" stop-opacity=".05"/><stop offset=".78" stop-color="${C.russ}" stop-opacity=".95"/><stop offset="1" stop-color="${C.russ}" stop-opacity="0"/></radialGradient>` +
    `<pattern id="rp-${uid}" patternUnits="userSpaceOnUse" width="12" height="10.5"><circle cx="6" cy="5.25" r="4.6" fill="url(#rg-${uid})"/><circle cx="0" cy="0" r="4.2" fill="url(#rg-${uid})"/><circle cx="12" cy="0" r="4.2" fill="url(#rg-${uid})"/><circle cx="0" cy="10.5" r="4.2" fill="url(#rg-${uid})"/><circle cx="12" cy="10.5" r="4.2" fill="url(#rg-${uid})"/></pattern>` +
    `<linearGradient id="rbm-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(top + 0.1 * D)}" x2="0" y2="${f(top + 0.8 * D)}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity="1"/><stop offset=".6" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="rb-${uid}" maskUnits="userSpaceOnUse" ${bx}><rect ${bx} fill="url(#rbm-${uid})"/></mask></defs>` +
    `<g clip-path="url(#cr-${uid})"><rect ${bx} fill="url(#rv-${uid})"/><ellipse cx="${f(0.88 * L)}" cy="${f(top + 0.45 * D)}" rx="${f(0.2 * L)}" ry="${f(0.5 * D)}" fill="url(#rh-${uid})"/><ellipse cx="${f(0.1 * L)}" cy="${f(top + 0.3 * D)}" rx="${f(0.14 * L)}" ry="${f(0.4 * D)}" fill="url(#rh-${uid})" opacity=".7"/>${C.russS ? `<ellipse cx="${f(0.47 * L)}" cy="${f(top + 0.2 * D)}" rx="${f(0.13 * L)}" ry="${f(0.2 * D)}" fill="url(#rh-${uid})" opacity="${C.russS}"/>` : ""}<filter id="rf-${uid}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="11"/></filter><g filter="url(#rf-${uid})"><rect ${bx} fill="url(#rp-${uid})" opacity="${C.russP == null ? 1 : Math.min(1, C.russP)}" mask="url(#rb-${uid})"/></g></g><path d="${halsD}" fill="${C.russ}" opacity="${(.45 * (C.russN == null ? 1 : C.russN)).toFixed(2)}"/>`;
  if (C.russ && !opt.hellKopf && C.russZ & 2) g += `<defs><filter id="hn-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="5"/></filter></defs><g clip-path="url(#cr-${uid})"><polygon points="${KOERPER_ZONEN.nacken.map(q => f(minX + q[0] * (maxX - minX)) + "," + f(minY + q[1] * (-minY))).join(" ")}" fill="${body}" filter="url(#hn-${uid})"/></g>`;   /* 24.12.: Genick-Aufhellung auch auf dem Hals, sonst Kante zwischen Kopf und Hals */
  if (C.russ && C.russK != null) g += `</g>`;
  if (russMaske) g += "</g>";
    // v912 (Dome 30.10.): Rußung = Verlauf von oben (Hals, Rücken, Kruppe am dunkelsten) mit Ringen im Übergang zum hellen Bauch (Foto-Vorbild) – vorher einzelne Ovale mit hellen Lücken
  if (opt.blutmal) {   // Dome 30.10. (Grey-PDF): „blood marked“ – rote Flecken bei älteren Schimmeln, meist an der Schulter, wachsen mit dem Alter
    const rb = zufall((opt.seed || rasseId) + "-blut"), sB = opt.blutmal, rot = "#9a4a2e";
    let t = `<defs><radialGradient id="bml-${uid}"><stop offset="0" stop-color="${rot}" stop-opacity=".8"/><stop offset=".55" stop-color="${rot}" stop-opacity=".5"/><stop offset="1" stop-color="${rot}" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#cr-${uid})">`;
    t += `<ellipse cx="${f(0.15 * L)}" cy="${f(top + 0.42 * D)}" rx="${f((0.05 + 0.09 * sB) * L)}" ry="${f((0.16 + 0.22 * sB) * D)}" fill="url(#bml-${uid})"/>`;
    const n = Math.floor(rb() * 4 * sB);
    for (let i = 0; i < n; i++) t += `<ellipse cx="${f((0.25 + 0.6 * rb()) * L)}" cy="${f(top + (0.2 + 0.55 * rb()) * D)}" rx="${f((0.025 + 0.05 * rb()) * L * (0.5 + sB))}" ry="${f((0.08 + 0.12 * rb()) * D * (0.5 + sB))}" fill="url(#bml-${uid})"/>`;
    g += t + "</g>"; }
  if (C.russ) g += lichtFlecke;   // Dome 30.10.: Ruß-Farben bekommen dieselben Lichtflecke wie Brauner/Windfarben – über dem Ruß, damit keine hellen Lücken entstehen
  if (/schwarzbrauner/.test(farbId)) g += `<ellipse cx="${f(0.76 * L)}" cy="${f(top + 0.6 * D)}" rx="${f(0.09 * L)}" ry="${f(0.2 * D)}" fill="#a8643a" opacity=".4"/><ellipse cx="${f(0.17 * L)}" cy="${f(bottom - 0.18 * D)}" rx="${f(0.07 * L)}" ry="${f(0.13 * D)}" fill="#a8643a" opacity=".35"/>`;   // v481 (Dome): Schwarzbraune – kupferfarbene Flanke und Ellbogen
  if (/schwarzbrauner/.test(farbId)) g += `<defs><radialGradient id="kg-${uid}"><stop offset="0" stop-color="#b06a38" stop-opacity=".75"/><stop offset=".6" stop-color="#a8643a" stop-opacity=".35"/><stop offset="1" stop-color="#a8643a" stop-opacity="0"/></radialGradient>` +
    `<pattern id="kp-${uid}" patternUnits="userSpaceOnUse" width="12" height="10.5"><circle cx="6" cy="5.25" r="4.4" fill="url(#kg-${uid})"/><circle cx="0" cy="0" r="4" fill="url(#kg-${uid})"/><circle cx="12" cy="0" r="4" fill="url(#kg-${uid})"/><circle cx="0" cy="10.5" r="4" fill="url(#kg-${uid})"/><circle cx="12" cy="10.5" r="4" fill="url(#kg-${uid})"/></pattern>` +
    `<linearGradient id="kmx-${uid}" gradientUnits="userSpaceOnUse" x1="${f(0.08 * L)}" y1="0" x2="${f(0.9 * L)}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff" stop-opacity="1"/><stop offset=".7" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="kmy-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(top + 0.2 * D)}" x2="0" y2="${f(bottom)}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity="1"/><stop offset=".75" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>` +
    `<mask id="km-${uid}" maskUnits="userSpaceOnUse" ${bx}><rect ${bx} fill="url(#kmx-${uid})"/></mask><mask id="kn-${uid}" maskUnits="userSpaceOnUse" ${bx}><rect ${bx} fill="url(#kmy-${uid})" mask="url(#km-${uid})"/></mask></defs><filter id="kf-${uid}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="11"/></filter><g clip-path="url(#cr-${uid})"><g filter="url(#kf-${uid})"><rect ${bx} fill="url(#kp-${uid})" mask="url(#kn-${uid})"/></g></g>`;   // v912 (Dome 30.10., Foto): Schwarzbrauner mit kupferbraunen Ringen auf Rippen und Flanke, Hals/Hinterhand/Beine bleiben dunkel
  g += `</g>`;
  let hZ = opt.hellZonen || (C.russZ && /^#[0-9a-f]{6}$/i.test(C.body) ? ((cz, dk) => [{ p: KOERPER_ZONEN.achsel, c: cz, o: Math.min(1, .9 * dk), b: 4 }, { p: KOERPER_ZONEN.bauch, c: cz, o: Math.min(1, .85 * dk), b: 4 }, { p: KOERPER_ZONEN.flanke, c: cz, o: Math.min(1, .9 * dk), b: 5 }])(mix(mix(body, "#fff2d8", (L => L < .3 ? .3 : .48)((parseInt(C.body.slice(1, 3), 16) + parseInt(C.body.slice(3, 5), 16) + parseInt(C.body.slice(5, 7), 16)) / 765)), "#d89560", .4), C.russI || 1) : null);   /* 20.12.2026 (Dome): Aufhellung kupferfarben statt cremeweiß */   /* Stufe 1: Achsel/Bauch/Flanke hell, auf jeder Farbe aus der Grundfarbe abgeleitet */
  if (hZ && C.russB) hZ = hZ.concat([{ p: [[.16, .06], [.26, .0], [.42, .17], [.43, .34], [.42, .56], [.34, .6], [.27, .46], [.2, .26]], c: mix(body, C.russ, .85), o: Math.min(.95, .8 * (C.russI || 1)), b: 3 }]);   /* Variante 5: dunkles Hals-Schulter-Band mit klarer Kante hinter der Schulter (Nr 26) */
  if (hZ) { /* TEST (Dome 14.12.2026): Körperregionen aufhellen/abdunkeln, Punkte als Anteile der Pferdebox */
    const zw = maxX - minX, zh = -minY; g += `<defs>` + hZ.map((z, i) => `<filter id="hz${i}-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="${z.b || 4}"/></filter>`).join("") + `</defs><g clip-path="url(#cr-${uid})">` + hZ.map((z, i) => `<polygon points="${z.p.map(q => f(minX + q[0] * zw) + "," + f(minY + q[1] * zh)).join(" ")}" fill="${z.c}" opacity="${z.o == null ? .5 : z.o}" filter="url(#hz${i}-${uid})"/>`).join("") + `</g>`; }
  /* FG10 (Dome 14.12.2026): Äppelung in 4 Stufen (opt.aepfelStufe 0-3 = sehr wenig … stark) wie beim Apfelschimmel: dichtes Muster kleiner weicher heller Flecken (gleiche Kachel wie "dapple"), über jeder Grundfarbe, Rumpf und Hals mit weichem Rand, nicht Kopf/Beine; Stufe = Fleckengröße und Deckkraft */
  if (opt.aepfelStufe != null && !C.pattern && !C.grau && opt.aepfelArt === 3) {   /* Art 3 „Zellnetz“ (Voronoi): zusammenhängende Zellen, Rand = dunkles Netz; dichte und leere Stellen; Bauch/Brust/Achsel frei */
    const st = Math.max(0, Math.min(3, opt.aepfelStufe | 0)), P = [{ s: 3.9, n: .26, a: .22 }, { s: 3.6, n: .34, a: .28 }, { s: 3.3, n: .42, a: .34 }, { s: 3.1, n: .5, a: .4 }][st];
    const rk = C.russ ? (C.russK == null ? 1 : C.russK) : 0, ra = zufall((opt.seed || rasseId) + "-aep3"), li = mix(C.russ ? mix(C.body, "#ffffff", .1) : body, "#ffffff", .2), da = mix(body, "#000000", .72);
    const ph = [ra() * 6, ra() * 6, ra() * 6, ra() * 6], W0 = maxX - minX, x0 = minX - 4, x1 = maxX + 4, y0 = top - 0.7 * D, y1 = top + 0.95 * D;
    const nz = (x, y) => .5 + .25 * Math.sin(x * .035 + ph[0]) * Math.cos(y * .05 + ph[1]) + .25 * Math.sin((x + y) * .02 + ph[2]);
    const fade = (x, y) => { const u = (x - minX) / W0, v = (y - top) / D; let a = 1; if (v > .5) a *= Math.max(0, 1 - (v - .5) / .2); if (u < .26) a *= Math.max(0, (u - .12) / .14) * (v > .3 ? 1 : 1); if (v > .38) a *= 1 - .6 * Math.exp(-(((u - .73) / .05) ** 2)); a *= Math.min(1, .35 + 1.3 * nz(x, y)); return Math.max(0, Math.min(1, a)); };
    const pts = []; for (let i = 0; i < 60000 && pts.length < 4000; i++) { const x = x0 + ra() * (x1 - x0), y = y0 + ra() * (y1 - y0), r = P.s * (.7 + .9 * nz(x * 1.3, y * 1.3)); if (pts.every(q => (q[0] - x) ** 2 + (q[1] - y) ** 2 > r * r)) pts.push([x, y, r]); }
    let net = "", lit = "";
    for (const p of pts) { const a = fade(p[0], p[1]); if (a < .08) continue;
      let poly = [[p[0] - 60, p[1] - 60], [p[0] + 60, p[1] - 60], [p[0] + 60, p[1] + 60], [p[0] - 60, p[1] + 60]];
      for (const q of pts) { if (q === p) continue; const dx = q[0] - p[0], dy = q[1] - p[1], d2 = dx * dx + dy * dy; if (d2 > 3600 * 4) continue; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nxn = [], c = (X, Y) => (X - mx) * dx + (Y - my) * dy;
        for (let i = 0; i < poly.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length], ca = c(A[0], A[1]), cb = c(B[0], B[1]); if (ca <= 0) nxn.push(A); if ((ca <= 0) !== (cb <= 0)) { const t = ca / (ca - cb); nxn.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } }
        poly = nxn; if (poly.length < 3) break; }
      if (poly.length < 3 || poly.some(v => (v[0] - p[0]) ** 2 + (v[1] - p[1]) ** 2 > (2.4 * p[2]) ** 2)) continue;
      const cx = poly.reduce((s, v) => s + v[0], 0) / poly.length, cy = poly.reduce((s, v) => s + v[1], 0) / poly.length, sh = poly.map(v => f(cx + (v[0] - cx) * .8) + "," + f(cy + (v[1] - cy) * .8)).join(" ");
      net += `<polygon points="${poly.map(v => f(v[0]) + "," + f(v[1])).join(" ")}" fill="none" stroke="${da}" stroke-opacity="${Math.min(.9, P.n * a * (1 + 1.1 * rk)).toFixed(2)}" stroke-width="1.1" stroke-linejoin="round"/>`;
      lit += `<polygon points="${sh}" fill="${li}" fill-opacity="${Math.min(.85, P.a * a * (1 + .7 * rk)).toFixed(2)}" stroke="${li}" stroke-opacity="${Math.min(.6, P.a * a * .6 * (1 + .7 * rk)).toFixed(2)}" stroke-width="2.2" stroke-linejoin="round"/>`; }
    g += `<defs><filter id="ab3-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation=".7"/></filter><filter id="aw3-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="4"/></filter><mask id="am3-${uid}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#aw3-${uid})"><path d="${halsD}" fill="#fff"/><path d="${glatt(rumpfZ)}" fill="#fff" transform="translate(0,-3)"/></g></mask></defs><g clip-path="url(#cr-${uid})"><g mask="url(#am3-${uid})"><g filter="url(#ab3-${uid})">${net}${lit}</g></g></g>`;
  } else if (opt.aepfelStufe != null && !C.pattern && !C.grau && opt.aepfelArt === 4) {   /* Art 4 „Rauschen“: SVG-Filter feTurbulence, Linien der Höhenlinien = Netz, Hügel = helle Zellen */
    const st = Math.max(0, Math.min(3, opt.aepfelStufe | 0)), fq = [.1, .11, .12, .13][st], sd = ((opt.seed || rasseId) + "").split("").reduce((s, c) => s + c.charCodeAt(0), 0) % 90 + 1;
    const li = mix(C.russ ? mix(C.body, "#ffffff", .1) : body, "#ffffff", .2), da = mix(body, "#000000", .72), rgb = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)), L = rgb(li), Dk = rgb(da);
    g += `<defs><filter id="at4-${uid}" filterUnits="userSpaceOnUse" ${bx} color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${fq} ${fq * 1.25}" numOctaves="2" seed="${sd}" result="n"/>` +
      `<feColorMatrix in="n" type="matrix" values="0 0 0 0 ${Dk[0]} 0 0 0 0 ${Dk[1]} 0 0 0 0 ${Dk[2]} 1 0 0 0 0" result="r1"/><feComponentTransfer in="r1" result="net"><feFuncA type="table" tableValues="0 0 0 0 0 0 0 0 .1 .6 .9 .6 .1 0 0 0 0 0 0 0 0"/></feComponentTransfer>` +
      `<feColorMatrix in="n" type="matrix" values="0 0 0 0 ${L[0]} 0 0 0 0 ${L[1]} 0 0 0 0 ${L[2]} 1 0 0 0 0" result="r2"/><feComponentTransfer in="r2" result="lit"><feFuncA type="table" tableValues="0 0 0 0 0 0 0 0 0 0 .05 .15 .25 .32 .35 .35 .35 .35 .35 .35 .35"/></feComponentTransfer><feMerge><feMergeNode in="lit"/><feMergeNode in="net"/></feMerge></filter>` +
      `<linearGradient id="af4-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(top + .42 * D)}" x2="0" y2="${f(top + .72 * D)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><filter id="aw4-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="4"/></filter><mask id="am4-${uid}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#aw4-${uid})"><path d="${halsD}" fill="url(#af4-${uid})"/><path d="${glatt(rumpfZ)}" fill="url(#af4-${uid})" transform="translate(0,-3)"/></g></mask></defs><g clip-path="url(#cr-${uid})"><rect ${bx} fill="#000" filter="url(#at4-${uid})" mask="url(#am4-${uid})" opacity="${[.55, .7, .85, 1][st]}"/></g>`;
  } else if (opt.aepfelStufe != null && !C.pattern && !C.grau && opt.aepfelArt === 2) {   /* Art 2 „Ringe“ (Fotos Nr 13/38): verschieden große helle Zellen in einem dunklen Netz, Stufe = Zellgröße und Netz-Stärke */
    const st = Math.max(0, Math.min(3, opt.aepfelStufe | 0)), P = [{ s: 13, n: .3 }, { s: 12, n: .4 }, { s: 11, n: .5 }, { s: 10, n: .6 }][st];
    const ra = zufall((opt.seed || rasseId) + "-aep2"), li = mix(C.russ ? mix(C.body, "#ffffff", .1) : body, "#ffffff", .16), da = mix(body, "#000000", .7); let ring = "", row = 0;
    for (let y = top - 0.2 * D; y < top + 0.78 * D; y += P.s * .6, row++) for (let x = minX + (row % 2) * P.s * .5; x < maxX; x += P.s) {
      const fy = y > top + 0.5 * D ? 1 - (y - (top + 0.5 * D)) / (0.28 * D) : 1; if (ra() > fy) continue;
      const cx = x + (ra() - .5) * P.s * .5, cy = y + (ra() - .5) * P.s * .4, rx = P.s * .5 * (.8 + ra() * .45), ry = rx * (.62 + ra() * .2);
      ring += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#ar-${uid})" stroke="${da}" stroke-opacity="${P.n}" stroke-width="1"/>`; }
    g += `<defs><radialGradient id="ar-${uid}"><stop offset="0" stop-color="${li}" stop-opacity=".6"/><stop offset=".7" stop-color="${li}" stop-opacity=".42"/><stop offset="1" stop-color="${li}" stop-opacity=".03"/></radialGradient><filter id="aw2-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="4"/></filter><filter id="ab2-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation=".5"/></filter><mask id="am2-${uid}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#aw2-${uid})"><path d="${halsD}" fill="#fff"/><path d="${glatt(rumpfZ)}" fill="#fff" transform="translate(0,-3)"/></g></mask></defs><g clip-path="url(#cr-${uid})"><g mask="url(#am2-${uid})"><g filter="url(#ab2-${uid})">${ring}</g></g></g>`;
  }
  // v464 (Dome): Bauchschatten läuft weich in die nahen Beine aus (vorher harte Kante an der Rumpflinie) – nur unterhalb des Rumpfs, oben so dunkel wie der Schatten dort
  if (!liegt) g += `<defs><linearGradient id="bs-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(bottom - 0.05 * D)}" x2="0" y2="${f(bottom * 0.55)}"><stop offset="0" stop-color="${schatten}" stop-opacity=".55"/><stop offset="1" stop-color="${schatten}" stop-opacity="0"/></linearGradient>` +
    `<mask id="bm-${uid}" maskUnits="userSpaceOnUse" ${bx}><g filter="url(#bf-${uid})"><path d="${glatt(vorderN)}" fill="#fff"/><path d="${glatt(hinterN)}" fill="#fff"/><path d="${glatt(rumpfZ)}" fill="#000"/></g></mask><filter id="bf-${uid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${f(0.06 * D)}"/></filter></defs>` +
    bwG + wsG + `<g mask="url(#bm-${uid})"><rect ${bx} fill="url(#bs-${uid})"/></g>` + wsZ + bwZ;
  if (!liegt && opt.pangareK && PANGARE_NEU) { const ps = opt.pangareK === true ? 2 : opt.pangareK, art = pangareArt(C), T = PANGARE_TON[art], pl = T[ps - 1], rx = rumpf.map(q => q.x), r0 = Math.min(...rx), rw = Math.max(...rx) - r0;
    /* Partien im Rumpfmaß (0-1 von Brust bis Sitzbein, 0-1 von Rücken bis Bauch): [Form, Deckkraft je Stufe, Weichheit] – nach Fotos: Flanke zuerst, dann Bauch/Achsel, zuletzt Oberschenkelrückseite, Brust und Unterhals */
    const pz = { bauch: [[[.24, .93], [.36, .86], [.5, .84], [.62, .8], [.72, .76], [.76, .95], [.74, 1.2], [.22, 1.2]], [.3, .85, .95], .075],
      bauchHoch: [[[.24, .82], [.38, .72], [.52, .68], [.64, .62], [.74, .6], [.76, 1.1], [.22, 1.1]], [0, .28, .62], .12],
      flanke: ps === 1 ? [[[.69, .62], [.735, .64], [.755, .8], [.74, 1], [.66, .96], [.66, .8]], [.5, 0, 0], .07] : [[[.68, .46], [.735, .44], [.77, .62], [.755, .98], [.62, .95], [.635, .74]], [0, .75, .92], .075],
      achsel: [[[.27, .76], [.33, .78], [.37, .92], [.34, 1.1], [.23, 1.1], [.235, .92]], [.15, .6, .85], .07],
      schenkel: [[[.95, .55], [1.05, .55], [1.05, 1.35], [.88, 1.35], [.9, 1.05], [.925, .8]], [0, .4, .75], .07],
      innen: [[[.7, .92], [.79, .98], [.8, 1.25], [.76, 1.42], [.68, 1.4]], [0, .5, .8], .05],
      brust: [[[-.05, .62], [.03, .64], [.09, .78], [.14, .95], [.1, 1.05], [-.05, .95]], [0, 0, .5], .08] };
    const pp = Object.values(pz).filter(z => z[1][ps - 1]).map(([Z, o, w]) => `<g filter="url(#pw${Math.round(w * 1000)}-${uid})"><path d="${glatt(Z.map(([u, v]) => P(r0 + u * rw, top + v * D)))}" fill="${pl}" opacity="${f(o[ps - 1] * (art === "schwarzbraun" ? .7 : 1))}"/></g>`).join("");
    const wf = [...new Set(Object.values(pz).map(z => z[2]))].map(w => `<filter id="pw${Math.round(w * 1000)}-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="${f(w * D)}"/></filter>`).join("");
    const be = C.points ? [.12, .3, .42][ps - 1] : [.3, .8, 1][ps - 1], bo = C.points ? [0, .25, .4][ps - 1] : [.15, .5, .8][ps - 1];   /* nahe Beine außen: Fuchs nach unten heller, bei schwarzen Beinen nur ein Hauch bis zum Gelenk */
    g += `<defs>${wf}<linearGradient id="pg-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(bottom)}" x2="0" y2="${f(bottom + be * Lg)}"><stop offset="0" stop-color="${pl}" stop-opacity="0"/><stop offset=".6" stop-color="${pl}" stop-opacity="${f(bo)}"/><stop offset="1" stop-color="${pl}" stop-opacity="${C.points ? 0 : f(bo)}"/></linearGradient>` +
      `<clipPath id="pgc-${uid}"><path d="${glatt(rumpfZ)}"/><path d="${glatt(vorderN)}"/><path d="${glatt(hinterN)}"/></clipPath></defs>${bwG}<g clip-path="url(#pgc-${uid})"><rect ${bx} fill="url(#pg-${uid})"/>${pp}</g>${bwZ}`; }
  if (C.grau > 0 && C.grau < 1) { const ga = Math.min(.55, 1.4 * C.grau) * (1 - C.grau) * 1.6;   /* 20.12.2026 (Dome): beim Ausschimmeln hellen Achsel, Flanke und Bauch zuerst auf (am stärksten im mittleren Stadium) */
    g += `<defs><filter id="gz-${uid}" filterUnits="userSpaceOnUse" ${bx}><feGaussianBlur stdDeviation="5"/></filter></defs><g clip-path="url(#cr-${uid})"><g filter="url(#gz-${uid})">${zonePoly("achsel", 1.1, "#f3f1ed", ga)}${zonePoly("flanke", 1.15, "#f3f1ed", ga)}${zonePoly("bauch", 1, "#f3f1ed", ga * .8)}</g></g>`; }
  if (splashD) g += `<defs><clipPath id="spc-${uid}"><path d="${halsD}"/><path d="${glatt(rumpfZ)}"/>${liegt ? "" : `<path d="${glatt(vorderN)}"/><path d="${glatt(hinterN)}"/>`}</clipPath><mask id="spw-${uid}" maskUnits="userSpaceOnUse" ${bx}><path d="${splashD}" fill="#fff" fill-rule="evenodd"/>${splashH ? `<path d="${splashH}" fill="#fff"/>` : ""}${splashI}</mask></defs><g clip-path="url(#spc-${uid})"><g mask="url(#spw-${uid})"><rect ${bx} fill="#fbfaf6" data-splv="${splV}"/><rect ${bx} fill="url(#sh-${uid})" opacity=".05"/></g></g>`;
  g += `</g>`;
  if (opt.hinten) felNz = g.slice(felN) + "</g>";
  // v688 (Dome 23.10.): gewaschenes Pferd (Shampoo, Öl) glänzt – weiche Lichtflächen auf Rücken, Schulter, Kruppe und Bauchlinie, nur wenn kaum Schmutz drauf ist
  if (opt.fellGlanz && !(opt.dreck > 20)) {
    const gs = dunkelWert < 90 ? 0.5 : dunkelWert < 170 ? 0.42 : 0.3;
    g += `<g clip-path="url(#cl-${uid})"><defs><filter id="fg-${uid}" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter></defs><g filter="url(#fg-${uid})" fill="#fff" opacity="${gs}">` +
      `<ellipse cx="${f(0.78 * L)}" cy="${f(top + 0.16 * D)}" rx="${f(0.12 * L)}" ry="${f(0.07 * D)}" transform="rotate(-8 ${f(0.78 * L)} ${f(top + 0.16 * D)})"/>` +
      `<ellipse cx="${f(0.5 * L)}" cy="${f(top + 0.1 * D)}" rx="${f(0.2 * L)}" ry="${f(0.045 * D)}"/>` +
      `<ellipse cx="${f(0.2 * L)}" cy="${f(top + 0.32 * D)}" rx="${f(0.05 * L)}" ry="${f(0.13 * D)}" transform="rotate(10 ${f(0.2 * L)} ${f(top + 0.32 * D)})"/>` +
      `<ellipse cx="${f(0.62 * L)}" cy="${f(top + 0.55 * D)}" rx="${f(0.1 * L)}" ry="${f(0.05 * D)}"/></g></g>`;
  }
  // Schmutz im Fell (opt.dreck 0–100): weiche Schlammflecken am ganzen Körper, dreckige Beine – immer an denselben Stellen.
  // Auf dunklem Fell sieht man eher hellen, getrockneten Staub, auf hellem Fell braunen Schlamm.
  if (opt.dreck > 0) {
    const dr = Math.min(100, opt.dreck) / 100, rd = zufall((opt.seed || rasseId) + "-dreck"), dz = [];
    const dunkelFell = dunkelWert < 110, sehrDunkel = dunkelWert < 70;   // v688 (Dome): auf Rappen und Dunkelbraunen war der Staub kaum zu sehen – heller, kräftiger und mehr Flecken
    const farbe = () => sehrDunkel ? (rd() < 0.5 ? "#c9ad82" : "#bb9e72") : dunkelFell ? (rd() < 0.5 ? "#a88a64" : "#9b7d58") : (rd() < 0.5 ? "#6a4b2c" : "#7d5c39");
    const op = sehrDunkel ? 0.55 + dr * 0.35 : (dunkelFell ? 0.3 : 0.28) + dr * 0.35, n = Math.round((3 + dr * 13) * (sehrDunkel ? 1.35 : 1));
    for (let i = 0; i < n; i++) {
      if (i / n > dr + 0.1) break;
      const cx = (-0.12 + rd() * 1.15) * L, cy = top + (0.15 + rd() * 0.95) * D, r = (2.2 + rd() * 4) * (sehrDunkel ? 1.3 : 1);
      // jeder Fleck aus 2–4 überlappenden Klecksen, damit er unregelmäßig aussieht
      for (let k2 = 0, m = 2 + Math.floor(rd() * 3); k2 < m; k2++) {
        const x = cx + (rd() - 0.5) * r * 1.6, y = cy + (rd() - 0.5) * r, rr = r * (0.45 + rd() * 0.55);
        dz.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rr * (1 + rd() * 0.7))}" ry="${f(rr * (0.55 + rd() * 0.35))}" transform="rotate(${f(rd() * 60 - 30)} ${f(x)} ${f(y)})" fill="${farbe()}"/>`);
      }
    }
    [["achsel", .9], ["flanke", .8], ["bauch", 1]].forEach(([k, w]) => { if (dr < .25 * w) return; const [zx, zy] = zoneMitte(k); for (let q = 0, nq = 1 + Math.floor(dr * 3); q < nq; q++) dz.push(`<ellipse cx="${f(zx + (rd() - .5) * 0.05 * L)}" cy="${f(zy + (rd() - .5) * 0.04 * D)}" rx="${f((4 + rd() * 4) * (.6 + dr))}" ry="${f((2.5 + rd() * 2.5) * (.6 + dr))}" fill="${farbe()}"/>`); });   /* 20.12.2026 (Dome): Schmutz sammelt sich an Achsel, Flanke und Bauch */
    for (let i = 0; i < Math.round(dr * 22); i++) dz.push(`<circle cx="${f((-0.15 + rd() * 1.2) * L)}" cy="${f(top + rd() * (D + Lg))}" r="${f(0.5 + rd() * 0.9)}" fill="${farbe()}"/>`);
    g += `<g clip-path="url(#cl-${uid})"><defs><linearGradient id="dm-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(-Lg * 0.65)}" x2="0" y2="0"><stop offset="0" stop-color="${sehrDunkel ? "#c9ad82" : dunkelFell ? "#a88a64" : "#6a4b2c"}" stop-opacity="0"/><stop offset="1" stop-color="${sehrDunkel ? "#bb9e72" : dunkelFell ? "#9b7d58" : "#5a3d22"}" stop-opacity="${(0.2 + dr * 0.55).toFixed(2)}"/></linearGradient>` +
      `<filter id="db-${uid}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation=".7"/></filter></defs>` +
      `<rect x="${f(minX - 5)}" y="${f(-Lg * 0.65)}" width="${f(maxX - minX + 10)}" height="${f(Lg * 0.65 + 2)}" fill="url(#dm-${uid})"/><g filter="url(#db-${uid})" opacity="${op.toFixed(2)}">${dz.join("")}</g></g>`;
  }
  // Comic-Detaillinien (Schulter, Ellbogen, Hüfte, Knie, Sprunggelenk, Ganasche)
  g += inkFein(`M${f(0.2 * L)},${f(-H + 7)}Q${f(0.16 * L)},${f(top + 0.62 * D)} ${f(0.02 * L)},${f(top + 0.82 * D)}`, 1.3, 'opacity=".7"');
  g += inkFein(`M${f(fx + 1.4 * w)},${f(bottom - 7)}Q${f(fx + 1.8 * w)},${f(bottom - 1)} ${f(fx + 1.3 * w)},${f(bottom + 3)}`, 1.2, 'opacity=".6"');
  g += inkFein(`M${f(0.7 * L)},${f(top + 0.22 * D)}Q${f(0.9 * L)},${f(top + 0.35 * D)} ${f(hx - 0.08 * L)},${f(bottom + 1)}`, 1.3, 'opacity=".7"');
  if (!FZ || (FZ > 4 && FZ < 8 && MU < .3)) g += inkFein(`M${f(0.62 * L)},${f(bottom - 0.3 * D)}Q${f(0.66 * L)},${f(bottom - 0.12 * D)} ${f(0.63 * L)},${f(bottom - 2)}`, 1.1, 'opacity=".45"');
  if (!liegt) g += inkFein(`M${f(sx(fx, fx - 0.5 * w, -0.47 * Lg))},${f(-0.47 * Lg)}l${f(0.6 * w)},0`, 1.1, 'opacity=".55"');
  if (!liegt) g += inkFein(`M${f(sx(hx, hx + 0.3 * w, -0.54 * Lg))},${f(-0.54 * Lg)}l${f(0.6 * w)},${f(-1)}`, 1.1, 'opacity=".55"');
  if (!eigenKopf) g += inkFein(`M${f(hp(0.34, 0.2).x)},${f(hp(0.34, 0.2).y)}Q${f(hp(0.52, 0.4).x)},${f(hp(0.52, 0.4).y)} ${f(hp(0.3, 0.47 * hw * jw).x)},${f(hp(0.3, 0.47 * hw * jw).y)}`, 1.4, 'opacity=".75"');
  // Körpertyp-Details
  if (!liegt && MU) {   /* Trainingsmuskeln nach dem Muskelbild (Dome 24.12.): MU 0 bis 1, Fett und Hungern blenden sie aus */
    const X = u => f(u * L), Y = t => f(top + t * D), dk = dunkelWert < 60, wm = dk && hexRgb(body)[0] - hexRgb(body)[2] > 12, ws = dunkelWert > 200, sc = dk ? '#000000' : ws ? mix(body, '#2b2240', .3) : schatten, lc = wm ? mix(body, '#e0b48c', .5) : dk ? '#8d97b0' : licht, rd = v => Math.round(v * MU * 1000) / 1000;
    const bg = (u1, t1, u2, t2, u3, t3, u4, t4) => 'M' + X(u1) + ',' + Y(t1) + 'C' + X(u2) + ',' + Y(t2) + ' ' + X(u3) + ',' + Y(t3) + ' ' + X(u4) + ',' + Y(t4);
    const st = (d, c, w, o, tr) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + rd(o) + '"' + (tr ? ' transform="translate(' + tr + ')"' : '') + '/>';
    let we = '', su = '', ln = ''; const furche = (d, o, dx, dy) => { we += st(d, sc, 2.6, o * (wm ? .8 : dk ? 1.3 : .75), f(dx * .8) + ',' + f(dy * .8)) + st(d, lc, 2.6, o * (dk ? .4 : ws ? 0 : .75), f(-dx * 1.6) + ',' + f(-dy * 1.6)); ln += (dk ? st(d, lc, .6, o * .1) : '') + inkFein(d, 1, 'opacity="' + rd(o) + '"'); };
    const wb = (u, t, rx, ry, rot, o) => { su += '<ellipse cx="' + X(u) + '" cy="' + Y(t) + '" rx="' + f(rx * L) + '" ry="' + f(ry * D) + '" transform="rotate(' + rot + ' ' + X(u) + ' ' + Y(t) + ')" fill="' + lc + '" opacity="' + rd(o * (dk ? .4 : 1)) + '"/>'; };
    /* weiche Wölbungen: Rückenmuskel, Schulter, Kruppe, Hinterbacke */
    wb(.5, .1, .17, .055, 2, .42); wb(.12, .4, .05, .2, 24, .32);
    furche(bg(.168, .2, .15, .34, .11, .46, .07, .58), .3, .8, .5);             /* Schulterblatt: Rinne zwischen den Schultermuskeln */
    furche(bg(.212, .4, .238, .56, .226, .74, .172, .87), .5, 1.2, .2);          /* Hinterrand des Trizeps */
    we += st(bg(.27, .6, .33, .47, .4, .33, .52, .27), sc, 4, ws ? .13 : .2);              /* Unterrand des breiten Rückenmuskels, nur Schatten */
    if (FZ > 3) furche(bg(.664, .25, .668, .46, .63, .68, .5, .84), .42, 1.1, .5);   /* Hinterrand des äußeren Bauchmuskels */
    furche('M' + f(fx + .3 * w) + ',' + f(-.8 * Lg) + 'Q' + f(fx + .42 * w) + ',' + f(-.66 * Lg) + ' ' + f(fx + .2 * w) + ',' + f(-.54 * Lg), .26, .6, .1);   /* Unterarm */
    const Hu = mid(T, Cn); furche('M' + f(Hu.x + 3.5) + ',' + f(Hu.y) + 'Q' + f(mid(Hu, Cn).x + 8) + ',' + f(mid(Hu, Cn).y - 6) + ' ' + X(.045) + ',' + Y(.26), .34, .5, .8);   /* Arm-Kopf-Muskel am Hals */
    g += '<filter id="mua-' + uid + '" color-interpolation-filters="sRGB" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.3"/></filter><filter id="mub-' + uid + '" color-interpolation-filters="sRGB" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.4"/></filter><g clip-path="url(#cl-' + uid + ')">' + wsG + '<g filter="url(#mub-' + uid + ')">' + su + '</g><g filter="url(#mua-' + uid + ')">' + we + '</g>' + wsZ + ln + '</g>';
  }
  if (!liegt && FZ && HHZ != null && HF) {   /* Hinterhand nach Domes Muskelbild (24.12.): u = Rumpflänge, t = Rumpftiefe, Punkte aus der Vorlage gemessen */
    const X = u => f(u * L), Y = t => f(top + t * D), dk = dunkelWert < 60, wm = dk && hexRgb(body)[0] - hexRgb(body)[2] > 12, ws = dunkelWert > 200, sc = dk ? '#000000' : ws ? mix(body, '#2b2240', .3) : schatten, lc = wm ? mix(body, '#e0b48c', .5) : dk ? '#8d97b0' : licht, rd = v => Math.round(v * HF * 1000) / 1000;
    const zug = a => glatt(a.map(e => P(e[0] * L, top + e[1] * D)), false), st = (d, c, b, o, tr) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + b + '" stroke-linecap="round" opacity="' + rd(o) + '"' + (tr ? ' transform="translate(' + tr + ')"' : '') + '/>';
    let we = '', su = '', ln = ''; const furche = (d, o, dx, dy) => { we += st(d, sc, 2.6, o * (wm ? .8 : dk ? 1.3 : .75), f(dx * .8) + ',' + f(dy * .8)) + st(d, lc, 2.6, o * (dk ? .34 : ws ? 0 : .75), f(-dx * 1.6) + ',' + f(-dy * 1.6)); ln += (dk ? st(d, lc, .6, o * .1) : '') + inkFein(d, 1, 'opacity="' + rd(o) + '"'); };
    const wb = (u, t, rx, ry, rot, c, o) => { su += '<ellipse cx="' + X(u) + '" cy="' + Y(t) + '" rx="' + f(rx * L) + '" ry="' + f(ry * D) + '" transform="rotate(' + rot + ' ' + X(u) + ' ' + Y(t) + ')" fill="' + c + '" opacity="' + rd(o * (c === sc ? ws ? .45 : dk ? .75 : 1 : dk ? .4 : 1)) + '"/>'; };
    const kru = zug([[.835, .03], [.878, .11], [.904, .22], [.912, .33], [.9, .46], [.876, .59], [.853, .71]]), hose = zug([[.925, .09], [.962, .18], [.99, .3], [.996, .42], [.978, .53], [.935, .65], [.88, .76]]), hose2 = zug([[.974, .6], [.95, .73], [.915, .85]]), hueft = zug([[.742, .26], [.757, .34], [.778, .42], [.806, .5]]);
    const us1 = 'M' + f(hx + .02 * w) + ',' + f(-.87 * Lg) + 'Q' + f(hx + .32 * w) + ',' + f(-.74 * Lg) + ' ' + f(hx + .55 * w) + ',' + f(-.61 * Lg), us2 = 'M' + f(hx + .3 * w) + ',' + f(-.9 * Lg) + 'Q' + f(hx + .98 * w) + ',' + f(-.79 * Lg) + ' ' + f(hx + .82 * w) + ',' + f(-.63 * Lg);
    if (HHZ < 0) {   /* schwach: Kruppenmuskel und Hinterbacke eingesunken, Hüfthöcker und Sitzbein stehen vor */
      wb(.835, .3, .05, .22, -32, sc, .5); wb(.915, .52, .034, .24, 12, sc, .42); wb(.715, .1, .024, .05, 50, lc, .85); wb(.965, .27, .022, .08, -20, lc, .8);
      ln += inkFein(zug([[.692, .15], [.7, .1], [.722, .085], [.745, .11]]), 1, 'opacity="' + rd(.5) + '"') + inkFein(zug([[.965, .3], [.95, .48], [.915, .64], [.875, .77]]), 1, 'opacity="' + rd(.3) + '"');
    } else if (HHZ === 0) {   /* im Aufbau: beide Hauptrinnen nur angedeutet */
      wb(.8, .13, .085, .08, 8, lc, .3); wb(.94, .36, .026, .2, -6, lc, .22); furche(kru, .2, 1, .1); furche(hose, .2, 1, .3);
    } else {   /* kräftig: runde Kruppe, volle Hinterbacke, deutliche Rinnen, Muskelbäuche am Unterschenkel */
      wb(.8, .13, .1, .1, 8, lc, .5); wb(.945, .34, .03, .24, -7, lc, .46); wb(.9, .74, .035, .1, 20, lc, .3); wb(.8, .64, .03, .16, -6, lc, .3);
      furche(kru, .46, 1.1, .1); furche(hose, .46, 1, .4); furche(hose2, .26, .9, .4); furche(hueft, .24, .8, -.4); furche(us1, .28, .6, .1); furche(us2, .3, .6, .1);
    }
    g += '<filter id="hma-' + uid + '" color-interpolation-filters="sRGB" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.3"/></filter><filter id="hmb-' + uid + '" color-interpolation-filters="sRGB" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter><g clip-path="url(#cl-' + uid + ')">' + wsG + '<g filter="url(#hmb-' + uid + ')">' + su + '</g><g filter="url(#hma-' + uid + ')">' + we + '</g>' + wsZ + ln + '</g>';
  }
  if (!liegt && FZ) {
    const li = (d, sw, o) => inkFein(d, sw, 'opacity="' + o + '"'), hell = (d, sw, o) => '<path d="' + d + '" fill="none" stroke="' + licht + '" stroke-width="' + sw + '" stroke-linecap="round" opacity="' + o + '" vector-effect="non-scaling-stroke"/>';
    const X = u => f(u * L), Y = t => f(top + t * D), fl = (u, t, rx, ry, rot, c, o) => '<ellipse cx="' + X(u) + '" cy="' + Y(t) + '" rx="' + f(rx * L) + '" ry="' + f(ry * D) + '" transform="rotate(' + rot + ' ' + X(u) + ' ' + Y(t) + ')" fill="' + c + '" opacity="' + o + '"/>';
    let z = '<defs><filter id="fzb-' + uid + '" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>';
    if (fzM) { const m = fzM - 1;
const n = [4, 7, 9, 11][m], u0 = [.41, .325, .275, .25][m], st = [.036, .036, .0335, .0295][m], y0 = [.36, .27, .21, .17][m], y1 = [.56, .69, .78, .86][m], tief = dunkelWert < 60 ? '#000000' : mix(body, '#1a0a04', dunkelWert > 200 ? .5 : .62), kante = '#8d97b0', jt = [0, .035, -.02, .025, -.035, .015, .03, -.025, .01, -.03, .02];
      const sch = dunkelWert < 60 ? '#000000' : dunkelWert > 200 ? mix(body, '#2b2240', .3) : schatten;
      z += '<filter id="fzr-' + uid + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".38"/></filter>';
      z += '<g filter="url(#fzb-' + uid + ')">' + fl(m ? .655 : .69, .5, .035 + m * .006, .16 + m * .03, 12, sch, [.18, .3, .4, .5][m]) + (m ? fl(.86, .4, .045, .15 + m * .02, -20, sch, [0, .18, .3, .42][m]) + fl(.225, .3, .02, .18, 8, sch, [0, .2, .32, .44][m]) + '<path d="M' + rumpf.slice(1, 5).map(p => f(p.x) + ',' + f(p.y + 4.5)).join('L') + '" fill="none" stroke="' + sch + '" stroke-width="3" opacity="' + [0, .3, .42, .55][m] + '"/>' : '') + '</g>';
      const sichel = (x, a, b, sl, wd, c, o) => { const h = b - a; return '<path d="M' + X(x) + ',' + Y(a) + 'C' + X(x + sl * .45) + ',' + Y(a + h * .3) + ' ' + X(x + sl) + ',' + Y(a + h * .62) + ' ' + X(x + sl * .92) + ',' + Y(b) + 'C' + X(x + sl + wd * 1.3) + ',' + Y(a + h * .64) + ' ' + X(x + sl * .45 + wd * 1.3) + ',' + Y(a + h * .28) + ' ' + X(x) + ',' + Y(a) + 'Z" fill="' + c + '" opacity="' + o + '"/>'; };
      let rp = ''; for (let i = 0; i < n; i++) { const v = i / (n - 1), x = u0 + i * st, a = y0 + .05 * v + jt[i] * (m ? .5 : .1), b = y1 - [.06, .2, .27, .32][m] * v * v - .08 * (1 - v) * (1 - v) + jt[i] * (m ? 1 : .3), sl = .05 + .022 * v;
        rp += sichel(x, a, b, sl, [.006, .0085, .0105, .0125][m], tief, dunkelWert < 60 ? .8 : [.42, .55, .7, .85][m]) + (m || dunkelWert < 60 ? sichel(x + st * .5, a + .03, b - .04, sl, .009, dunkelWert < 60 ? kante : licht, dunkelWert < 60 ? [.22, .34, .42, .5][m] : [0, .3, .42, .5][m]) : ''); }
      z += '<g filter="url(#fzr-' + uid + ')">' + rp + '</g>';
      const kn = (d, sw, o) => li(d, sw, o) + (dunkelWert < 60 ? '<g transform="translate(' + f(.007 * L) + ',.7)">' + '<path d="' + d + '" fill="none" stroke="' + kante + '" stroke-width="' + (sw + .3) + '" stroke-linecap="round" opacity="' + f(o * .5) + '" vector-effect="non-scaling-stroke"/></g>' : '');
      if (m) { z += '<g filter="url(#fzb-' + uid + ')">' + fl(.632, .3, .026, .1, 14, sch, [0, .3, .46, .6][m]) + '</g>' + kn('M' + X(.664) + ',' + Y(.25) + 'C' + X(.668) + ',' + Y(.46) + ' ' + X(.63) + ',' + Y(.68) + ' ' + X(.53) + ',' + Y(.8), .9 + m * .08, [0, .2, .34, .46][m]); }
      if (m) { z += '<g filter="url(#fzb-' + uid + ')">' + fl(.3, .15, .035, .075, 25, sch, [0, .4, .62, .8][m]) + fl(.24, .2, .03, .05, 0, sch, [0, .16, .28, .38][m]) + fl(.25, .035, .024, .03, 12, licht, [0, .2, .3, .4][m]) + '</g>' + kn('M' + X(.232) + ',' + Y(.085) + 'Q' + X(.262) + ',' + Y(.05) + ' ' + X(.292) + ',' + Y(.125), 1 + m * .1, [0, .24, .42, .6][m]);
        if (m > 1) z += kn('M' + X(.17) + ',' + Y(.12) + 'Q' + X(.125) + ',' + Y(.29) + ' ' + X(.055) + ',' + Y(.45), 1 + m * .15, [0, 0, .42, .62][m]);
        z += kn("M" + X(.675) + "," + Y(.125) + "q" + f(.03 * L) + "," + f(-.045 * D) + " " + f(.065 * L) + "," + f(.02 * D), 1 + m * .2, [0, .34, .62, .85][m]);
        z += kn("M" + X(.95) + "," + Y(.2) + "q" + f(-.03 * L) + "," + f(.12 * D) + " " + f(-.01 * L) + "," + f(.28 * D), 1 + m * .15, [0, .24, .48, .68][m]);
        z += kn("M" + X(.09) + "," + Y(.2) + "Q" + X(.03) + "," + Y(.4) + " " + X(.005) + "," + Y(.55), 1 + m * .15, [0, .25, .5, .68][m]); }
      z = '<g clip-path="url(#cr-' + uid + ')">' + z + '</g>';
      if (m) { const A = mid(mid(T, Cn), mid(Pn, Wn)), B = add(Cn, P(.09 * L, -.02 * D)); z += '<g clip-path="url(#cl-' + uid + ')">' + li("M" + f(A.x - 1) + "," + f(A.y) + "Q" + f((A.x + B.x) / 2 + 1) + "," + f((A.y + B.y) / 2 - 1) + " " + f(B.x) + "," + f(B.y), 1 + m * .15, [0, .22, .45, .65][m]) + '</g>'; }
    }
    if (fzD) { const m = fzD - 1, o = [.06, .1, .15, .2][m];
      const wp = [0, .3, .46, .62][m] * (dunkelWert < 60 ? .55 : 1); if (m) z += '<filter id="fzw-' + uid + '" x="-60%" y="-90%" width="220%" height="280%"><feGaussianBlur stdDeviation="3.6"/></filter><g filter="url(#fzw-' + uid + ')">' + fl(.325, .1, .085, .045, 7, licht, wp) + '<path d="M' + X(.245) + ',' + Y(.2) + 'Q' + X(.33) + ',' + Y(.255) + ' ' + X(.44) + ',' + Y(.2) + '" fill="none" stroke="' + (dunkelWert < 60 ? '#000000' : dunkelWert > 200 ? mix(body, '#2b2240', .25) : schatten) + '" stroke-width="3.2" stroke-linecap="round" opacity="' + f(wp * (dunkelWert > 200 ? 1 : 1.25)) + '"/></g>';
      z += '<g filter="url(#fzb-' + uid + ')">' + fl(.27, .36, .045, .14, 8, licht, o) + fl(.86, .16, .07, .07, 14, licht, o) + fl(.5, .72, .16, .11, 0, licht, o * .5) + '</g>';
      if (m) z += li("M" + X(.248) + "," + Y(.27) + "q" + f(.028 * L) + "," + f(.1 * D) + " " + f(.004 * L) + "," + f(.22 * D), .9, [0, .2, .28, .36][m]);
      if (m > 1) z += li("M" + X(.885) + "," + Y(.12) + "q" + f(.035 * L) + "," + f(-.005 * D) + " " + f(.052 * L) + "," + f(.065 * D), .9, m === 3 ? .34 : .24);
      if (m === 3) z += li("M" + X(.62) + "," + Y(.9) + "q" + f(.04 * L) + "," + f(-.03 * D) + " " + f(.06 * L) + "," + f(-.12 * D), .9, .28);
      z = '<g clip-path="url(#cr-' + uid + ')">' + z + '</g>';
      if (m) { const steh = mstil === "fjord", c = (t, k) => add(kamm(t), mul(nOut, -(steh ? .05 : .1) * H * k)), bg = k => { const a1 = c(.2, k), b1 = c(.78, k), c1 = add(mid(a1, b1), mul(nOut, crest * H * .4)); return "M" + f(a1.x) + "," + f(a1.y) + "Q" + f(c1.x) + "," + f(c1.y) + " " + f(b1.x) + "," + f(b1.y); };
        const wz = (d, c, sw, o) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + sw + '" stroke-linecap="round" opacity="' + o + '"/>'; z += '<g clip-path="url(#cl-' + uid + ')"><g filter="url(#fzb-' + uid + ')">' + wz(bg(1.45), dunkelWert > 200 ? mix(body, '#2b2240', .22) : schatten, 3.2, [0, .22, .4, .6][m]) + wz(bg(.85), licht, 3, [0, .15, .28, .42][m]) + '</g></g>'; }
    }
    if (wsAn) { g += '<mask id="wsi-' + uid + '" maskUnits="userSpaceOnUse" ' + bx + '><rect ' + bx + ' fill="#fff"/><g mask="url(#wsm-' + uid + ')"><rect ' + bx + ' fill="#000"/></g></mask><filter id="wsg-' + uid + '" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/></filter><g mask="url(#wsi-' + uid + ')"><g filter="url(#wsg-' + uid + ')" opacity="' + (fzM > 1 ? dunkelWert < 60 ? .34 : .5 : .12) + '">' + z + '</g></g>'; }
    g += wsG + z + wsZ;
  }
  if (!liegt && typ === "duenn") {
    g += `<g clip-path="url(#cr-${uid})">`;   // Rippen nur innerhalb des Körpers
    for (let i = 0; i < 6; i++) {
      const x = 0.36 * L + i * 0.052 * L, y0 = top + 0.3 * D, y1 = bottom - 0.16 * D + Math.abs(i - 2.5) * 1.2;
      g += inkFein(`M${f(x)},${f(y0)}Q${f(x + 0.04 * L)},${f((y0 + y1) / 2)} ${f(x + 0.012 * L)},${f(y1)}`, 1.15, 'opacity=".55"');
      g += `<path d="M${f(x + 1.2)},${f(y0 + 2)}Q${f(x + 0.04 * L + 1.2)},${f((y0 + y1) / 2)} ${f(x + 0.012 * L + 1.2)},${f(y1 - 2)}" fill="none" stroke="${licht}" stroke-width="1.4" stroke-linecap="round" opacity=".55" vector-effect="non-scaling-stroke"/>`;
    }
    g += inkFein(`M${f(0.76 * L)},${f(croupY + 6)}q${f(0.03 * L)},-5 ${f(0.07 * L)},-1`, 1.3, 'opacity=".65"');
    g += inkFein(`M${f(0.28 * L)},${f(top + 3)}Q${f(0.5 * L)},${f(top + 5.5)} ${f(0.74 * L)},${f(top + 3)}`, 1, 'opacity=".45"');
    g += inkFein(`M${f(0.08 * L)},${f(top + 0.12 * D)}q${f(-2)},${f(0.25 * D)} ${f(0.02 * L)},${f(0.45 * D)}`, 1, 'opacity=".5"');
    g += `</g>`;
  }
  if (!liegt && typ === "sportlich") {
    // Muskelbäuche wie in Cartoon-Muskelzeichnungen: oben hell, unten Schatten, dazwischen feine Furchen (dezent)
    const hell = mix(body, "#ffffff", dunkelWert < 60 ? 0.28 : 0.24), tief = mix(body, "#1b1020", 0.35);
    const Hu = mid(T, Cn), Hm = mid(Pn, Wn);
    let mu = "";
    const muskel = (cx, cy, rx, ry, rot, st = 1) => {
      const r = rot * Math.PI / 180, ox = Math.sin(r), oy = -Math.cos(r);
      mu += `<ellipse cx="${f(cx - ox * ry * 0.18)}" cy="${f(cy - oy * ry * 0.18)}" rx="${f(rx * 0.98)}" ry="${f(ry)}" transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})" fill="${tief}" opacity="${(0.3 * st).toFixed(2)}"/>`;
      mu += `<ellipse cx="${f(cx + ox * ry * 0.22)}" cy="${f(cy + oy * ry * 0.22)}" rx="${f(rx * 0.82)}" ry="${f(ry * 0.72)}" transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})" fill="${hell}" opacity="${(0.55 * st).toFixed(2)}"/>`;
    };
    const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    // Hals: Halsmuskel unten, Kammmuskel oben
    muskel(mid(Hu, Cn).x + 4, mid(Hu, Cn).y - 2, 0.05 * L, dist(Hu, Cn) * 0.5, ang(Hu, Cn) - 90, .9);
    muskel(mid(Hm, Wn).x + 3, mid(Hm, Wn).y + 7, 0.045 * L, dist(Hm, Wn) * 0.45, ang(Hm, Wn) - 90, .8);
    // Schulter, Oberarm (Trizeps), Brust, Unterarm
    muskel(0.12 * L, top + 0.36 * D, 0.075 * L, 0.3 * D, 25);
    muskel(0.17 * L, top + 0.74 * D, 0.07 * L, 0.16 * D, -10);
    muskel(-0.035 * H, top + 0.66 * D, 0.035 * L, 0.18 * D, 5, .8);
    muskel(fx + 0.15 * w, -0.66 * Lg, 0.75 * w, 0.17 * Lg, 0, .8);
    // Rücken (Sattellage) und Rippenbogen
    muskel(0.5 * L, top + 0.17 * D, 0.17 * L, 0.11 * D, 90, .6);
    // Hinterhand: Kruppe, Hinterbacke, Oberschenkel, Unterschenkel (Gaskin)
    muskel(0.8 * L, top + 0.2 * D, 0.13 * L, 0.13 * D, 90 + 8, .9);
    muskel(0.93 * L, top + 0.58 * D, 0.065 * L, 0.3 * D, -8);
    muskel(0.79 * L, top + 0.66 * D, 0.065 * L, 0.26 * D, 12);
    muskel(hx + 0.4 * w, -0.66 * Lg, 0.85 * w, 0.14 * Lg, -18, .8);
    g += `<g clip-path="url(#cl-${uid})"><g filter="url(#wm-${uid})">${mu}</g>`;
    // feine Furchen zwischen den Muskelgruppen
    const fu = (d, o = ".4") => inkFein(d, 1, `opacity="${o}"`);
    g += fu(`M${f(0.2 * L)},${f(-H + 6)}Q${f(0.18 * L)},${f(top + 0.42 * D)} ${f(0.06 * L)},${f(top + 0.6 * D)}`);
    g += fu(`M${f(0.07 * L)},${f(top + 0.6 * D)}Q${f(0.17 * L)},${f(top + 0.54 * D)} ${f(0.25 * L)},${f(top + 0.62 * D)}`, ".35");
    g += fu(`M${f(0.72 * L)},${f(top + 0.34 * D)}Q${f(0.82 * L)},${f(top + 0.4 * D)} ${f(0.88 * L)},${f(top + 0.3 * D)}`, ".35");
    g += fu(`M${f(0.87 * L)},${f(top + 0.32 * D)}Q${f(0.84 * L)},${f(top + 0.7 * D)} ${f(0.87 * L)},${f(bottom + 0.03 * H)}`);
    g += fu(`M${f(Hu.x + 3)},${f(Hu.y)}Q${f(mid(Hu, Cn).x + 8)},${f(mid(Hu, Cn).y - 6)} ${f(0.05 * L)},${f(top + 0.28 * D)}`, ".35");
    g += `</g>`;
  }
  if (!liegt && HHZ != null && typ !== "sportlich" && !FZ) {
    const hell = mix(body, "#ffffff", dunkelWert < 60 ? 0.24 : 0.3), tief = mix(body, "#1b1020", 0.45), zart = dunkelWert > 205 ? .4 : 1; let mu = "";
    const fl = (x, y, rx, ry, rot, c, o) => { mu += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${f(rot)} ${f(x)} ${f(y)})" fill="${c}" opacity="${(+o).toFixed(2)}"/>`; };
    let li = ""; const fu = (d, o, b = 1) => { li += inkFein(d, b, `opacity="${o}"`); };
    if (HHZ < 0) {   /* Hüfthöcker zeichnet sich ab, dahinter/darunter eingefallen, Kante vom Sitzbein schräg zum Knie */
      fl(.855 * L, top + .37 * D, .062 * L, .2 * D, -34, tief, .27 * zart); fl(.875 * L, top + .47 * D, .05 * L, .2 * D, -20, tief, .16 * zart); fl(.815 * L, top + .58 * D, .035 * L, .2 * D, 6, tief, .2 * zart);
      fl(.768 * L, top + .15 * D, .03 * L, .055 * D, 60, hell, .95); fl(.93 * L, top + .42 * D, .028 * L, .24 * D, 24, hell, .7);
      fu(`M${f(.735 * L)},${f(top + .19 * D)}q${f(.02 * L)},${f(-.09 * D)} ${f(.06 * L)},${f(-.045 * D)}`, ".5", 1.2);
      fu(`M${f(.965 * L)},${f(top + .34 * D)}Q${f(.93 * L)},${f(top + .6 * D)} ${f(.86 * L)},${f(top + .84 * D)}`, ".28");
    } else if (HHZ === 0) {   /* glatt und flach, die Hosenrinne nur angedeutet */
      fl(.86 * L, top + .24 * D, .09 * L, .13 * D, 20, hell, .45);
      fu(`M${f(.965 * L)},${f(top + .42 * D)}Q${f(.975 * L)},${f(top + .68 * D)} ${f(.925 * L)},${f(bottom - .06 * D)}`, ".2");
    } else {   /* runde Kruppe, volle Hinterbacke, tiefe Hosenrinne, dickes Knie und voller Unterschenkel */
      fl(.855 * L, top + .2 * D, .115 * L, .14 * D, 16, hell, .75); fl(.885 * L, top + .58 * D, .055 * L, .27 * D, 4, hell, .7);
      fl(.985 * L, top + .62 * D, .022 * L, .25 * D, 3, hell, .75); fl(.95 * L, top + .62 * D, .016 * L, .27 * D, 3, tief, .7 * zart);
      fl(.795 * L, top + .84 * D, .04 * L, .11 * D, 20, hell, .65); fl(hx + .45 * w, -.72 * Lg, .5 * w, .12 * Lg, -14, hell, dunkelWert < 60 ? .28 : .42);
      fu(`M${f(.945 * L)},${f(top + .3 * D)}Q${f(.985 * L)},${f(top + .66 * D)} ${f(.915 * L)},${f(bottom + .01 * H)}`, ".5", 1.2);
      fu(`M${f(hx + 1.0 * w)},${f(-.86 * Lg)}Q${f(hx + .95 * w)},${f(-.72 * Lg)} ${f(hx + .55 * w)},${f(-.6 * Lg)}`, ".35");
    }
    g += `<filter id="wh-${uid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/></filter>`;
    g += `<g clip-path="url(#cl-${uid})"><g filter="url(#wh-${uid})">${mu}</g>${li}</g>`;
  }
  if (!liegt && typ === "dick") {
    const fett = (d, o = ".45") => inkFein(d, 1.1, `opacity="${o}"`);
    g += fett(`M${f(0.16 * L)},${f(top + 0.25 * D)}q${f(0.03 * L)},${f(0.2 * D)} ${f(0)},${f(0.45 * D)}`);                      // Polster hinter der Schulter
    g += fett(`M${f(0.4 * L)},${f(bottom + 0.06 * D)}Q${f(0.55 * L)},${f(bottom + 0.16 * D)} ${f(0.7 * L)},${f(bottom - 0.02 * D)}`, ".35"); // Bauchrundung
    g += fett(`M${f(0.62 * L)},${f(top + 6)}q${f(0.08 * L)},${f(-3)} ${f(0.16 * L)},${f(1)}`, ".4");                             // Fettpolster Kruppe
    g += fett(`M${f(mid(Pn, Wn).x - 3)},${f(mid(Pn, Wn).y + 3)}q${f(6)},${f(-3)} ${f(12)},${f(2)}`, ".4");                   // Speckkamm
    g += `<ellipse cx="${f(0.5 * L)}" cy="${f(bottom - 0.1 * D)}" rx="${f(0.2 * L)}" ry="${f(0.12 * D)}" fill="${licht}" opacity=".25"/>`;
  }
  // kurze Fellstriche wie bei einer Tuschezeichnung
  const strich = (p, dx, dy) => inkFein(`M${f(p.x)},${f(p.y)}l${f(dx)},${f(dy)}`, 1, 'opacity=".45"');
  g += strich(P(-0.05 * H, top + 0.62 * D), 1.5, 2.5) + strich(P(-0.03 * H, top + 0.72 * D), 1.5, 2.2) + strich(P(-0.045 * H, top + 0.52 * D), 1.8, 2);
  g += strich(P(0.36 * L, bottom - 1 - (fzM > 1 ? fzM * .014 * D : 0)), 1.2, -2.2) + strich(P(0.42 * L, bottom - 1 - (fzM > 1 ? fzM * .026 * D : 0)), 1, -2) + strich(P((fzM > 1 || MU ? .76 : .72) * L, bottom - 0.12 * D), -0.5, -2.4);
  g += `<g clip-path="url(#cr-${uid})">` + strich(add(mid(T, Cn), mul(nOut, -2)), 2, 1.5) + strich(add(mid(T, Cn), add(mul(nOut, -2), P(1, 4))), 2, 1.2) + `</g>`;
  // Hufe vorn
  g += `<g stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke">` +
    (liegt ? [[hufLiegend], [hufLiegendH]] : [[huf(fx), BA.vn], [huf(hx), BA.hn]]).map(([h, st]) => `<path d="${eckig(h)}" fill="${hufFill(st)}" vector-effect="non-scaling-stroke"/>`).join("") + "</g>" +
    (liegt ? [] : [fx, hx]).map(xc => `<path d="M${f(sx(xc, xc - 0.55 * w, -hh + 1.2))},${f(-hh + 1.2)}L${f(sx(xc, xc - 0.75 * w, -1.2))},${f(-1.2)}" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join("");
  // Behang über Hufe (vorn)
  if (behN.length) {
    const bc = C.pattern === "tobiano" ? "#f7f5f1" : featherCol;
    g += behN.map(b => `<path d="${glatt(b)}" fill="${bc}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join("");
  }
  g += `</g>`;

  // Schweif (mit Strähnen)
  /* Splash (Dome 11.12.2026): Schweif wie in der Vorlage – a schwarz mit weißem Ende, b–i weiß; Mischungen gemittelt */
  const WSP = splFeld ? "#fbfaf6" : "#f4f2ec";   /* Splash-Weiß = Körperweiß (Dome 11.12.2026) */
  const splSt = splSchw != null ? splSchw : splWelche ? splWelche.reduce((s, k) => s + (k === "a" ? .65 : 0), 0) / splWelche.length : -1;
  if (splSt === 0) tailCol = WSP;
  const fellHinten = !opt.hinten ? null : { defs: g.slice(0, felF), fern: g.slice(felF, felFz) + "</g>", nah: felNz, L, H, D, top, bottom, Lg, hx, hx2, w: opt.fz > 5 ? w / TYP.legT : w, croupY, hh, body, hq: opt.fz > 5 ? hq / TYP.hq : hq, spl: C.pattern === 'splash', wb: ['tobiano','tovero','leopard','fewspot'].includes(C.pattern), dunkelWert, muster: !!(C.pattern || wsAn), huf: [hufFill(BA.hn), hufFill(BA.hf, true)], tail: { col: tailCol, wsp: WSP, spl: splSt, weiss: schweifWeiss, kern: dunKern, frost, tv, tl, Y, rabi: opt.rabi, duenn: lpDuenn }, streif: C.stripe && !ganzWeiss ? C.stripe : null, seed: opt.seed || rasseId };
  const tailStr = (o, sc) => `M${f(X + 1 + 3 * s + o)},${f(Y + 8 - 10 * s)}C${f(X + 4 + 8 * s + tv * 2 + o)},${f(Y + 0.35 * tl)} ${f(X + 3 + 6 * s + tv * 3 + o)},${f(Y + 0.7 * tl)} ${f(X + 2 + 5 * s + tv * 2 + o * 0.6)},${f(Y + tl * sc)}`;
  /* FJS2 (24.12.2026, Vorlage Bild 7): Fjord-Schweif nach Pflege (opt.schweifPfl 0 gepflegt … 3 stark abgebrochen). Die weißen Außenhaare brechen von unten ab, darunter bleibt die dunkle Mitte sichtbar; am Ansatz bleibt immer Weiß. Gelbfalbe ohne dunkle Haare: das Ende wird nur matter */
  let fjEnde = "";
  if (dunKern && opt.schweifPfl > 0) {
    const st = Math.min(3, Math.round(opt.schweifPfl)), hell = hexRgb(dunKern).reduce((x, y) => x + y) / 3 > 135, col = hell ? mix(dunKern, dunHell, .55) : dunKern, ab = 1 - [0, .2, .45, .65][st], rs = zufall((opt.seed || rasseId) + "-fjschweif"), n = 11, bx = X + 2 + 6 * s + tv * 2, b0 = bx - 9 - 3 * tv, b1 = bx + 12 + 4 * tv;
    let d = `M${f(b0)},${f(Y + tl * 1.2)}`;
    for (let i = 0; i <= n * 2; i++) { const x = b0 + (b1 - b0) * i / (n * 2), y = i % 2 ? ab - .05 - rs() * .13 : ab + .03 + rs() * .09; d += `L${f(x)},${f(Y + tl * y)}`; }   /* gezackte Kante: das Weiß läuft in Strähnen aus */
    fjEnde = `<path class="fj-ende" d="${d}L${f(b1)},${f(Y + tl * 1.2)}Z" fill="${col}"/>`;
    for (let i = 0; i < 5 - st; i++) fjEnde += `<path d="${tailStr(-4 + rs() * (10 + tv * 2), Math.min(.98, ab + .1 + rs() * .16))}" fill="none" stroke="${dunHell}" stroke-width="${f(.7 + rs() * .5)}" stroke-linecap="round"/>`;   /* einzelne lange weiße Haare */
  }
  if (lpDuenn) g += `<g transform="translate(${f(X)} 0) scale(.62 1) translate(${f(-X)} 0)">`;   // dünner Leopard-Schweif: schmaler
  g += `<g class="schweif"><animateTransform attributeName="transform" type="rotate" values="0 ${f(X)} ${f(Y)};5 ${f(X)} ${f(Y)};-2 ${f(X)} ${f(Y)};0 ${f(X)} ${f(Y)}" dur="3.4s" repeatCount="indefinite"/>` +
    silG("sgt-" + uid) + `<path d="${schweifD}" fill="${C.silW && tailCol === mane ? "url(#sgt-" + uid + ")" : tailCol}" stroke="${INK}" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` + silMixSVG(schweifD, "smt-" + uid, -8) +
    (splSt > 0 ? `<clipPath id="spt-${uid}"><path d="${schweifD}"/></clipPath><g clip-path="url(#spt-${uid})"><path d="M${f(X - 40)},${f(Y + tl * splSt)}C${f(X - 10)},${f(Y + tl * (splSt - .06))} ${f(X + 10)},${f(Y + tl * (splSt + .06))} ${f(X + 40)},${f(Y + tl * splSt)}L${f(X + 40)},${f(Y + tl * 2)}L${f(X - 40)},${f(Y + tl * 2)}Z" fill="${WSP}"/></g><path d="${schweifD}" fill="none" stroke="${INK}" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` : "") +
    (dunKern ? `<clipPath id="sw-${uid}"><path d="${schweifD}"/></clipPath><g clip-path="url(#sw-${uid})"><path d="${tailStr(-0.6 + 0.4 * tv, 1.05)}" fill="none" stroke="${dunKern}" stroke-width="${f(2.4 + 2.6 * tv)}" stroke-linecap="round"/>${fjEnde}</g>` +
      `<path d="${schweifD}" fill="none" stroke="${INK}" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` : "") +
    (schweifWeiss > 0 || opt.rabi != null ? (() => {   // v440: weiße Strähnen im Schweif (Schecken mit viel Weiß) bzw. heller Schweifansatz (Rabicano, „Stinktierschwanz“)
      const n = 9; let h = "";
      for (let i = 0; i < n; i++) { const o = -3.5 + i * (8 + tv * 2) / (n - 1);
        if (rw() < schweifWeiss) h += `<path d="${tailStr(o, 1.05)}" fill="none" stroke="${WSP}" stroke-width="${f(1.6 + rw() * 1.6)}" stroke-linecap="round"/>`;
        else if (opt.rabi != null && i % 2) h += `<path d="${tailStr(o, 0.18 + 0.06 * (opt.rabi || 0))}" fill="none" stroke="${WSP}" stroke-width="1" stroke-linecap="round" opacity=".85"/>`; }
      return `<clipPath id="sws-${uid}"><path d="${schweifD}"/></clipPath><g clip-path="url(#sws-${uid})">${h}</g>`; })() : "") +
    inkFein(tailStr(0, 0.88), 1.1, 'opacity=".55"') + inkFein(tailStr(2.5 + tv, 0.7), 1, 'opacity=".45"') +
    `<path d="${tailStr(-1.5, 0.6)}" fill="none" stroke="${mix(tailCol, "#ffffff", .45)}" stroke-width="1.6" stroke-linecap="round" opacity=".7" vector-effect="non-scaling-stroke"/>` +
    (frost ? `<clipPath id="tf-${uid}"><path d="${schweifD}"/></clipPath><g clip-path="url(#tf-${uid})">${[-3, -1.2, 0.6, 2.4, 4.2].map(o => `<path d="${tailStr(o + tv, 0.32)}" fill="none" stroke="${frost}" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`).join("")}</g>` : "") +
    (opt.filz > 0 ? (() => { const rf = zufall((opt.seed || rasseId) + "-filz"), m = Math.round(1 + Math.min(100, opt.filz) / 100 * 7); let h = "";
      for (let i = 0; i < m; i++) { const t = 0.2 + rf() * 0.65, x = X + 2 + 6 * s + tv * 2.5 + (rf() - 0.5) * 6, y = Y + tl * t, a = rf() * 180;
        h += `<path d="M${f(x - 2.2)},${f(y)}l4.4,0" transform="rotate(${f(a)} ${f(x)} ${f(y)})" stroke="#d9b45a" stroke-width="1.1" stroke-linecap="round"/>`; }
      return h; })() : "") + `</g>`;
  if (lpDuenn) g += "</g>";

  if (eigenKopf) {
    // Handgezeichneter Kopf: Stirn- und Nasenpunkt der Zeichnung auf den Spielkopf abbilden
    const K = KOPF_NEU, G = K.gap, A = add(Pn, mul(nOut, 1.2)), B = add(A, mul(sub(hp(0.97, 0.0), A), KOPF_GROESSE));
    const ux = K.nase.x - G.x, uy = K.nase.y - G.y, vx = B.x - A.x, vy = B.y - A.y;
    const den = ux * ux + uy * uy, a_ = (vx * ux + vy * uy) / den, b_ = (vy * ux - vx * uy) / den;
    const e_ = A.x - (a_ * G.x - b_ * G.y), f_ = A.y - (b_ * G.x + a_ * G.y);
    // nur den Kopf zeigen: alles hinter der Linie Genick–Kehle abschneiden
    const nT = norm(sub(T, Pn)), weit = 4 * hl;
    const zur = mul(u, -0.06 * hl), L1 = add(add(Pn, zur), mul(nT, -weit)), L2 = add(add(T, zur), mul(nT, weit));
    const clip = [L1, L2, add(L2, mul(u, weit)), add(L1, mul(u, weit))];
    const muschel = hexRgb(head).reduce((x, y) => x + y) / 3 < 70 ? mix(head, "#b59a9a", .5) : mix(head, "#2b2240", .35);
    g += `<clipPath id="ek-${uid}"><path d="${eckig(clip)}"/></clipPath>`;
    if (opt.schopfExport) {
      // Schopf in Koordinaten der Krita-Zeichnung umrechnen (Umkehrung der Abbildung)
      const det = a_ * a_ + b_ * b_, ia = a_ / det, ib = -b_ / det;
      const ie = -(ia * e_ - ib * f_), iff = -(ib * e_ + ia * f_);
      return { matrix: [ia, ib, -ib, ia, ie, iff], schopf: schopf ? glatt(schopf) : schopfBueschel(), fl };
    }
    ekMatrix = [a_, b_, -b_, a_, e_, f_].map(x => x.toFixed(5)).join(" ");
    // Licht & Schatten wie beim Spielkopf (in Pferdekoordinaten, dann zurück in Zeichnungskoordinaten)
    const det = a_ * a_ + b_ * b_, ia = a_ / det, ib = -b_ / det, ie = -(ia * e_ - ib * f_), iff = -(ib * e_ + ia * f_);
    const mz = hp(0.93, 0.12);
    const schattLage = (ob, bxS) => `<g transform="matrix(${[ia, ib, -ib, ia, ie, iff].map(x => x.toFixed(5)).join(" ")})">` +
      `<rect x="${f(minX - 60)}" y="${f(minY - 5 - ob)}" width="${f(maxX - minX + 120)}" height="${f(-minY + 10 + ob)}" fill="url(#sh-${uid})" opacity=".8"/>` + (C.pattern === "fleck" ? `<rect ${bxS} fill="url(#fk-${uid})" opacity=".8"/>` : "") +   /* v489 (Dome): Kopf mit demselben Rußanflug wie der Hals – keine eigene Kopffarbe mehr */   // v468: Fliegenschimmel-Tupfen auch im Gesicht; v461: größer als bx – Domes Köpfe ragen vorn über den Rahmen (sonst Streifen an der Nasenkante)
      (C.muzzle && !eigenKopf && !opt.maul && !(C.grau > .3) ? `<ellipse cx="${f(mz.x)}" cy="${f(mz.y)}" rx="${f(0.13 * hl)}" ry="${f(0.1 * hl)}" transform="rotate(${f(90 - k.hAng)} ${f(mz.x)} ${f(mz.y)})" fill="${C.muzzle}" opacity=".8" filter="url(#wm-${uid})"/>` : "") +   // Schimmel: Domes Ebene „graumaul“ (im Spiel „dunkel“) in kopfNeuSVG (v449)
      (MG > 0 ? `<rect ${bxS} fill="url(#mt-${uid})"/>` : "") + (C.russ && aepDark ? `<rect x="${f(minX - 60)}" y="${f(minY - 5 - ob)}" width="${f(maxX - minX + 120)}" height="${f(-minY + 10 + ob)}" fill="${C.russ}" opacity="${f(aepDark * .7)}"/>` : "") + (C.russ ? `<rect x="${f(minX - 60)}" y="${f(minY - 5 - ob)}" width="${f(maxX - minX + 120)}" height="${f(-minY + 10 + ob)}" fill="${C.russ}" opacity="${Math.min(.95, .78 * (C.russK == null ? 1 : C.russK) * (C.russH == null ? 1 : C.russH)).toFixed(2)}"/>` : "") + ((opt.hellKopf || (C.russZ & 2 && { b: 5, z: [{ p: KOERPER_ZONEN.nacken, c: body, o: 1 }] })) ? `<defs><filter id="hk-${uid}" filterUnits="userSpaceOnUse" x="${f(minX - 60)}" y="${f(minY - 5 - ob)}" width="${f(maxX - minX + 120)}" height="${f(-minY + 10 + ob)}"><feGaussianBlur stdDeviation="5"/></filter></defs>` + (opt.hellKopf || { z: [{ p: KOERPER_ZONEN.nacken, c: body, o: 1 }] }).z.map(z => `<polygon points="${z.p.map(q => f(minX + q[0] * (maxX - minX)) + "," + f(minY + q[1] * (-minY))).join(" ")}" fill="${z.c}" opacity="${z.o}" filter="url(#hk-${uid})"/>`).join("") : "") + `<g filter="url(#wb-${uid})"><path d="${kehleD}" fill="${schatten}" opacity=".18"/></g></g>`;   /* v914 (Dome): Ruß-Farben – Kopf bekommt wie der Hals erst Licht/Schatten, dann den Ruß darüber */
    const schatt = schattLage(0, bx), obO = H;   // v490: Ohren bekommen dieselben Schichten (Maske aus der Ohrform) – Rechteck nach oben bis in die Ohrspitzen verlängert, die Verläufe sind userSpaceOnUse und bleiben gleich
    const schattOhr = schattLage(obO, `x="${f(minX - 5)}" y="${f(minY - 5 - obO)}" width="${f(maxX - minX + 10)}" height="${f(-minY + 10 + obO)}"`);   // v472 (Dome): Kopf bekommt dieselben Schichten wie der Hals (Glanz, Kehlschatten) – kein eigener Kieferschatten/Lichtfleck mehr, sonst Kanten am Übergang
    // Ohrstellung (opt.ohrStellung = { R, L, spiel }); ohne Angabe: beide Ohren vorne, bei Unwohlsein (opt.ohren „geknickt“) seitlich
    const OS = opt.ohrStellung || (opt.ohren === "geknickt" ? { R: "seite", L: "seite" } : { R: "vorne", L: "vorne" });
    const schopfFarbe = dunKern ? dunHell : (mstil === "fjord" || k.mane === "fjord" ? maneOuter : mane);
    // v492 (Dome): Domes Ebene „schopf-maehne-uebergang“ (Mähnenfarbe) reicht als Keil mit gerader Kante auf den Hals – dort ausblenden (unter der Mähne ist sie ohnehin verdeckt), bis Dome sie in Inkscape anpasst (BEI-INKSCAPE-BEARBEITEN.md 1d)
    const uebMaske = `<g transform="matrix(${[ia, ib, -ib, ia, ie, iff].map(x => x.toFixed(5)).join(" ")})"><filter id="umf-${uid}" filterUnits="userSpaceOnUse" x="${f(minX - 60)}" y="${f(minY - 2 * H)}" width="${f(maxX - minX + 120)}" height="${f(-minY + 3 * H)}"><feGaussianBlur stdDeviation="${f(0.03 * hl)}"/></filter>` +
      `<rect x="${f(minX - 60)}" y="${f(minY - 2 * H)}" width="${f(maxX - minX + 120)}" height="${f(-minY + 3 * H)}" fill="#fff"/><path d="${halsD}" fill="#000" filter="url(#umf-${uid})"/></g>`;
    ohrL = {};   // v492 (Dome): nahes Ohr erst nach der Mähne zeichnen – sonst verdeckt die Mähne das Ohr, wenn es nach hinten zeigt oder angelegt ist
    g += `<g transform="matrix(${ekMatrix})">${kopfNeuSVG(eigenKopf, "ek" + uid, { fell: C.russ ? head : head, muschel,   /* v492 (Dome): Rußanflug direkt in der Kopffarbe – als eigene Schicht gab er am Rand der Kopffläche einen hellen Haarstrich */ maehne: schopfFarbe, ink: INK, statisch: opt.statisch, augenZu: opt.augenZu, schattierung: schatt, schattOhr, ohrLAussen: ohrL, uebMaske, alter: kopfAlter,
      marwari: !!k.curl, wimper: opt.wimper != null ? opt.wimper : (opt.geschlecht === "Stute" || stufe === "fohlen"), ohrR: OS.R, ohrL: OS.L, ohrSpiel: OS.spiel !== false, seed: opt.seed || rasseId,
      ohneUeb: true /* 28.11.2026 (Dome): Ebene schopf-maehne-uebergang liegt bei manchen Kopfformen als schwarzer Strich ueber dem Kopf – ueberall ausgeblendet, siehe BEI-INKSCAPE-BEARBEITEN.md 1g */, abz: C.pattern === "splash" && splKopf ? [] : opt.kopfAbz, splKopf: splKopf, abzUeber: !!C.russ || C.pattern === "splash", maul: (opt.maul === "kupfer" && opt.pangareK ? "mehl" : opt.maul) || (C.russMaul ? "mehl" : undefined) || (C.grau > .3 || (C.muzzle && C.grau > 0) ? "dunkel" : undefined), mehlTon: opt.pangareK && /mehl|kupfer/.test(opt.maul || "") ? PANGARE_MAUL[pangareArt(C)][(opt.pangareK === true ? 2 : opt.pangareK) - 1] : null, mehlSt: opt.mehlSt != null ? opt.mehlSt : (C.russMaul ? 0 : undefined), ohrGr: opt.ohrGr || OHR_RASSE[rasseId] || 1, augenRing: bkHell && FF > .3 ? { farbe: "#5d4c40", st: .55 * FF } /* unter dem Auge schimmert schon die spätere dunkle Farbe durch (Morgan Colors) */ : opt.grauFohlen ? { farbe: "#ece7de", st: .75 } : C.grau > .3 && !opt.maul ? { farbe: C.muzzle, st: C.grau } : /schwarzbrauner/.test(farbId) ? { farbe: "#a8643a", st: .5 } : opt.pangareK && opt.pangareK !== 1 && opt.maul === "mehl" ? { farbe: PANGARE_TON[pangareArt(C)][opt.pangareK === 3 ? 2 : 1], st: opt.pangareK === 3 ? .4 : .25 } : null, /* v481 (Dome): Schwarzbraune – kupferfarben ums Auge (Platzhalter) */ lpHaut: !!(LP && LP.haut) || !!opt.vitiligo || !!opt.kroete || !!opt.champ || /champagne/.test(farbId), kroeteHell: !LP && (!!opt.kroete || !!opt.champ || /champagne/.test(farbId)), sklera: !!(LP && LP.sklera), augeAmber: !!opt.champ || /champagne/.test(farbId), augeBlau: opt.augeBlau != null ? opt.augeBlau : /isabell|perlino/.test(farbId) })}</g>`;
  }
  /* 23.12.2026 (Dome): Brandzeichen auf dem Fell. opt.brand = { svg (100×100), ort, seite "L"/"R", kalt, nr }. Das Pferd schaut nach links = linke Seite; Brände der rechten Seite nur bei opt.brandSeite "R" (gespiegeltes Pferd, Zeichen dann vorab gespiegelt) oder "alle" (3D) */
  let fellBrand = null;
  if (opt.brand && opt.brand.svg && (opt.brandSeite === "alle" || (opt.brandSeite || "L") === opt.brand.seite)) {
    const B = opt.brand, amHals = B.ort === "hals", gr = (B.kalt ? (amHals ? BRAND_GR.halsKalt : BRAND_GR.kalt) : BRAND_GR.heiss) * H, hinten = P(BRAND_LAGE.hinten[0] * L, top + BRAND_LAGE.hinten[1] * D), brandDy = B.nr ? 71 : 50;
    let m, dreh = 0;
    if (amHals) { const k1u = kamm(.55), k2u = kamm(.29), ur = norm(P(k2u.x - k1u.x, k2u.y - k1u.y)), un = P(-ur.y, ur.x); m = add(kamm(BRAND_LAGE.hals[0]), mul(un, (B.kalt ? BRAND_LAGE.hals[1] : .1) * H)); if (B.kalt) dreh = Math.atan2(ur.y, ur.x) * 180 / Math.PI; }
    else { m = { schulter: P(.13 * L, top + .4 * D), sattel: P(BRAND_LAGE.sattel[0] * L, top + BRAND_LAGE.sattel[1] * D), ganasche: hp(.3, .24 * hw) }[B.ort] || hinten; if (B.ort === "sattel" && B.kalt) dreh = BRAND_LAGE.sattel[2]; }
    const hx = /^#[0-9a-f]{6}$/i.test(body) ? [1, 3, 5].map(i => parseInt(body.slice(i, i + 2), 16)) : [120, 90, 60], hell = (.3 * hx[0] + .59 * hx[1] + .11 * hx[2]) / 255;
    const rosa = /^(isabell|perlino|lethalwhite|lex_dw|lex_tekke_)/.test(farbId), grau = C.grau > .6 || hell > .84;
    /* Heißbrand: haarlose dunkle Narbe (Dome 23.12.2026: nie hell, auch nicht auf Rappen; dort fast schwarz), Gefrierbrand: weiße Haare (auf Weiß die dunkle Haut) */
    const farbe = B.kalt ? (rosa ? "#c9a79f" : grau ? "#4a4346" : "#f1ede4") : hell < .24 ? "#030202" : "#1d120d", deck = B.kalt ? (grau ? .8 : .9) : hell < .24 ? 1 : .82;
    const nrG = B.nr ? .5 * gr : 0, s = gr / 100, h0 = 100 + (B.nr ? 46 : 0), spg = B.seite === "R" && opt.brandSeite === "R" ? -1 : 1;
    const innen = B.svg + (B.nr ? `<text x="50" y="140" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="42" fill="currentColor">${B.nr}</text>` : "");
    g += `<g class="fell-brand" data-ort="${B.ort}" data-seite="${B.seite}" opacity="${deck}" pointer-events="none" style="color:${farbe};--brandGrund:${body}" transform="translate(${f(m.x)},${f(m.y)}) rotate(${dreh.toFixed(1)}) scale(${(spg * s).toFixed(4)},${s.toFixed(4)}) translate(-50,-${brandDy})">${innen}</g>`;
    fellBrand = { innen, m, dreh, s, h0, dy: brandDy, farbe, deck, seite: B.seite };
  }
  /* 23.12.2026 (Dome, Frage 279 „wie in real“): Gefrierbrand der US-Behörde BLM links am Hals unter dem Mähnenkamm; Zeichen nach dem amtlichen Schlüssel (notizen: US-GEFRIERBRAND-MUSTANG.md). opt.usBrand = 2 Ziffern Geburtsjahr + 6 Ziffern Nummer */
  if (/^[0-9]{8}$/.test(opt.usBrand || "") && maehneD) {
    const Z = { 0: [[-24, -10, 24, -10], [-24, 10, 24, 10]], 1: [[-10, -24, -10, 24], [10, -24, 10, 24]], 2: [[-22, 25, -22, -22, 25, -22]], 3: [[-31, 16, 0, -15, 31, 16]], 4: [[-25, -22, 22, -22, 22, 25]], 5: [[-15, -31, 16, 0, -15, 31]], 6: [[22, -25, 22, 22, -25, 22]], 7: [[-31, -16, 0, 15, 31, -16]], 8: [[-22, -25, -22, 22, 25, 22]], 9: [[15, -31, -16, 0, 15, 31]] };
    const K = { 0: [-24, 24], 1: [-14, 14], 2: [-26, 25], 3: [-34, 34], 4: [-25, 26], 5: [-18, 21], 6: [-25, 26], 7: [-34, 34], 8: [-26, 25], 9: [-21, 18] };
    const zug = [[3.6, 0, 3.6, 96.4, 84.6, 96.4], [48.4, 96.4, 48.4, 3.6, 81, 3.6], [202, 97.7, 406, 97.7, 610, 97.7]], setz = (c, x, y) => Z[c].forEach(q => zug.push(q.map((v, i) => v + (i % 2 ? y : x))));
    setz(opt.usBrand[0], 139, 24); setz(opt.usBrand[1], 139, 87);
    const zi = [...opt.usBrand.slice(2)], luecke = (402 - zi.reduce((a, c) => a + K[c][1] - K[c][0], 0)) / 5; let zx = 203;
    zi.forEach(c => { setz(c, zx - K[c][0], 50); zx += K[c][1] - K[c][0] + luecke; });
    const ms = .14 * H / 610, k1u = kamm(US_BRAND_MITTE + .13), k2u = kamm(US_BRAND_MITTE - .13), ur = norm(P(k2u.x - k1u.x, k2u.y - k1u.y)), un = P(-ur.y, ur.x), mu = add(kamm(US_BRAND_MITTE), mul(un, US_BRAND_TIEF * H));
    const punkt = (x, y) => { const p = add(add(mu, mul(ur, (x - 305) * ms)), mul(un, y * ms)); return f(p.x) + "," + f(p.y); };
    const d = zug.map(q => { let s = ""; for (let i = 0; i < q.length; i += 2) s += (i ? "L" : "M") + punkt(q[i], q[i + 1]); return s; }).join("");
    const hx = /^#[0-9a-f]{6}$/i.test(body) ? [1, 3, 5].map(i => parseInt(body.slice(i, i + 2), 16)) : [120, 90, 60], hell = (.3 * hx[0] + .59 * hx[1] + .11 * hx[2]) / 255;
    const rosa = /^(isabell|perlino|lethalwhite|lex_dw|lex_tekke_)/.test(farbId), dunkel = !rosa && (C.grau > .6 || hell > .84);
    g += `<path class="us-brand" d="${d}" fill="none" stroke="${rosa ? "#c9a79f" : dunkel ? "#4a4346" : "#f1ede4"}" stroke-width="${(8.5 * ms).toFixed(2)}" stroke-linejoin="miter" opacity="${dunkel ? .8 : .9}"/>`;
  }
  // Mähne
  if (maehneD) g += silG("sgm-" + uid) + `<path class="maehnePfad" d="${maehneD}" fill="${C.silW && maneOuter === mane ? "url(#sgm-" + uid + ")" : maneOuter}" stroke="${INK}" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` + (maehneD && maneOuter === mane ? silMixSVG(maehneD, "smm-" + uid, 32) : "");
  if (splFeld && maehneD) { maehneWeiss.length = 0; let a0 = -1; for (let i = 0; i <= 50; i++) { const t = i / 50, w = [1.5, 4, 7].every(d => { const pk = add(kamm(Math.min(t, .8)), mul(nOut, -d)); return splFeld(pk.x, pk.y) > 0; }); if (w && a0 < 0) a0 = t; if ((!w || i === 50) && a0 >= 0) { maehneWeiss.push([a0, w ? 1 : t]); a0 = -1; } } if (splKopf && splKopf.ohr && splKopf.genick !== "dunkel") { const L = maehneWeiss[maehneWeiss.length - 1]; if (L && L[1] >= .75) L[1] = 1.06; else maehneWeiss.push([.86, 1.06]); } }   /* Splash (Dome 11.12.2026): Mähne weiß, wo die Vorlage am Kamm weiß ist */
  if (maehneD && maehneWeiss.length) {   // v440: weiße Mähnenabschnitte mit einzelnen Strähnen am Übergang
    const runter = norm(P(0.12, 1)), lang = maneLenE * H + 12; let m = "";
    for (const [t1, t2] of maehneWeiss) { const ob = [], un = [];
      for (let i = 0; i <= 10; i++) { const t = t1 + (t2 - t1) * i / 10, pk = kamm(t); ob.push(add(pk, mul(nOut, 6))); un.push(add(pk, mul(runter, lang))); }
      m += `<path d="${eckig([...ob, ...un.reverse()])}" fill="${WSP}"/>`;
      for (const te of [t1, t2]) if (te > 0.01 && te < 0.99) for (let j = 0; j < 3; j++) { const pk = kamm(te + (rw() - .5) * 0.1), e = add(pk, mul(runter, lang * (0.5 + rw() * 0.5)));
        m += `<path d="M${f(pk.x)},${f(pk.y)}L${f(e.x)},${f(e.y)}" stroke="${WSP}" stroke-width="1.3" stroke-linecap="round"/>`; } }
    g += `<clipPath id="mw-${uid}"><path d="${maehneD}"/></clipPath><g clip-path="url(#mw-${uid})">${m}</g><path d="${maehneD}" fill="none" stroke="${INK}" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
  }
  if (mstil === "lang") {
    const runter = norm(P(0.12, 1));
    for (const t of [0.2, 0.38, 0.56, 0.74]) {
      const p = add(kamm(t), mul(nOut, 1)), len = maneLenE * H * (0.2 + 0.8 * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.95))) * 0.75;
      const e = add(p, mul(runter, len)), c = add(mid(p, e), P(-2, 0));
      g += inkFein(`M${f(p.x)},${f(p.y)}Q${f(c.x)},${f(c.y)} ${f(e.x)},${f(e.y)}`, 1, 'opacity=".5"');
    }
    const h1 = add(kamm(0.3), mul(nOut, 0.5)), h2 = add(kamm(0.75), mul(nOut, 0.5));
    g += `<path d="M${f(h1.x)},${f(h1.y)}Q${f(kamm(0.52).x)},${f(kamm(0.52).y + 2)} ${f(h2.x)},${f(h2.y)}" fill="none" stroke="${mix(maneOuter, "#ffffff", .45)}" stroke-width="2" stroke-linecap="round" opacity=".7" vector-effect="non-scaling-stroke"/>`;

  }
  if (frost && (mstil === "lang" || mstil === "kurz")) { const runter = norm(P(0.12, 1));
    const rand = [0.04, 0.2, 0.36, 0.52, 0.68, 0.84, 0.97].map(t => add(kamm(t), mul(nOut, 0.4 + k.vol * 1.1)));
    g += `<g clip-path="url(#mf-${uid})"><clipPath id="mf-${uid}"><path d="${maehneD}"/></clipPath><path d="${glatt(rand, false)}" fill="none" stroke="${frost}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/></g>`;   // heller Haarrand oben an der Mähne
  }
  if (streifenD) g += `<path d="${streifenD}" fill="${maneStripe}"/>`;

  // Kopfdetails
  g += `<g>`;
  if (eigenKopf) {
    // (handgezeichneter Kopf wurde schon vor der Mähne gezeichnet) – hier kommt Domes Schopf obendrauf
    if (ohrL && ohrL.svg && ekMatrix) g += `<g transform="matrix(${ekMatrix})">${ohrL.svg}</g>`;
    const sv = schopfL;
    if (sv && ekMatrix) g += `<g class="schopfTeil" transform="matrix(${ekMatrix})">${schopfNeuSVG(sv, splKopf && (splKopf.schopf === "weiss" || (splKopf.ohr && splKopf.genick !== "dunkel" && splKopf.schopf !== "dunkel")) ? "#fbfaf6" : dunKern ? dunHell : (mstil === "fjord" || k.mane === "fjord" ? maneOuter : mane), dunKern || C.stripe || null, INK, kopfAlter)}</g>`;   // Etappe 3 (v433): Aalstrich im Schopf bei allen Falben
  } else {
  if (fl >= 0.25) g += `<path class="schopfTeil" d="${schopf ? glatt(schopf) : schopfBueschel()}" fill="${mstil === "fjord" || k.mane === "fjord" ? maneOuter : mane}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  if (fl >= 0.25 && !schopf) g += schopfStraehnen();
  g += ohr(Eb, head);
  // Comic-Auge: Weiß, Iris, Pupille, Glanzlicht, Oberlid, Braue – blinzelt
  const ex = er * 1.55, ey = er * 1.42;
  const iris = C.augen || "#2e1a0e";
  const lid = `M${f(-ex)},${f(ey * 0.15)}Q${f(-ex * 0.1)},${f(-ey * 1.45)} ${f(ex)},${f(-ey * 0.05)}`;
  g += `<g transform="translate(${f(auge.x)},${f(auge.y)}) rotate(-14)"><g${opt.augenZu ? ' opacity="0"' : ""}>` +
    (opt.statisch || opt.augenZu ? "" : `<animate attributeName="opacity" values="1;0;1" keyTimes="0;.93;.97" calcMode="discrete" dur="4.5s" repeatCount="indefinite"/>`) +
    `<path d="${lid}Q${f(ex * 0.1)},${f(ey * 1.25)} ${f(-ex)},${f(ey * 0.15)}Z" fill="#fbf7f0"/>` +
    `<clipPath id="ea-${uid}"><path d="${lid}Q${f(ex * 0.1)},${f(ey * 1.25)} ${f(-ex)},${f(ey * 0.15)}Z"/></clipPath>` +
    `<g clip-path="url(#ea-${uid})"><circle cx="${f(-ex * 0.12)}" cy="${f(ey * 0.05)}" r="${f(ey * 0.82)}" fill="${iris}"/>` +
    `<circle cx="${f(-ex * 0.15)}" cy="${f(ey * 0.1)}" r="${f(ey * 0.55)}" fill="#0a0605"/>` +
    `<circle cx="${f(-ex * 0.34)}" cy="${f(-ey * 0.32)}" r="${f(ey * 0.36)}" fill="#fff"/>` +
    `<circle cx="${f(ex * 0.12)}" cy="${f(ey * 0.4)}" r="${f(ey * 0.13)}" fill="#fff" opacity=".8"/></g>` +
    `<path d="M${f(-ex * 0.75)},${f(ey * 0.55)}Q${f(ex * 0.1)},${f(ey * 1.25)} ${f(ex * 0.85)},${f(ey * 0.25)}" fill="none" stroke="${INK}" stroke-width="${f(er * 0.18)}" stroke-linecap="round" opacity=".6"/>` +
    `<path d="${lid}" fill="none" stroke="${INK}" stroke-width="${f(er * 0.42)}" stroke-linecap="round"/>` +
    `<path d="M${f(ex * 0.35)},${f(-ey * 0.62)}l${f(ex * 0.18)},${f(-ey * 0.45)}M${f(ex * 0.7)},${f(-ey * 0.35)}l${f(ex * 0.28)},${f(-ey * 0.35)}" fill="none" stroke="${INK}" stroke-width="${f(er * 0.26)}" stroke-linecap="round"/>` +
    `</g>` +
    // geschlossenes Lid beim Blinzeln (kein Weiß sichtbar)
    (opt.statisch && !opt.augenZu ? "" : `<g opacity="${opt.augenZu ? 1 : 0}">${opt.augenZu ? "" : `<animate attributeName="opacity" values="0;1;0" keyTimes="0;.93;.97" calcMode="discrete" dur="4.5s" repeatCount="indefinite"/>`}` +
      `<path d="M${f(-ex)},${f(ey * 0.15)}Q${f(-ex * 0.05)},${f(ey * 1.1)} ${f(ex)},${f(-ey * 0.05)}" fill="none" stroke="${INK}" stroke-width="${f(er * 0.42)}" stroke-linecap="round"/>` +
      `<path d="M${f(-ex * 0.2)},${f(ey * 0.62)}l${f(-ex * 0.08)},${f(ey * 0.5)}M${f(ex * 0.35)},${f(ey * 0.45)}l${f(ex * 0.12)},${f(ey * 0.48)}" fill="none" stroke="${INK}" stroke-width="${f(er * 0.26)}" stroke-linecap="round"/></g>`) +
    `</g>` +
    `<path d="M${f(-ex * 0.7)},${f(-ey * 1.85)}Q${f(ex * 0.1)},${f(-ey * 2.35)} ${f(ex * 0.95)},${f(-ey * 1.5)}" transform="translate(${f(auge.x)},${f(auge.y)}) rotate(-14)" fill="none" stroke="${INK}" stroke-width="${f(er * 0.2)}" stroke-linecap="round" opacity=".45"/>`;
  // Nüster (Comic-Kringel) + Maul
  const n1 = hp(0.86, 0.07), n2 = hp(0.96, 0.08), n3 = hp(0.91, 0.17);
  g += inkFein(`M${f(n1.x)},${f(n1.y)}Q${f(n2.x)},${f(n2.y)} ${f(n3.x)},${f(n3.y)}`, 1.8);
  g += inkFein(`M${f(maulA.x)},${f(maulA.y)}Q${f(mid(maulA, maulB).x)},${f(mid(maulA, maulB).y + 1)} ${f(maulB.x)},${f(maulB.y)}`, 1.5);
  g += inkFein(`M${f(hp(0.9, 0.3 * m).x)},${f(hp(0.9, 0.3 * m).y)}Q${f(hp(0.84, 0.27).x)},${f(hp(0.84, 0.27).y)} ${f(hp(0.78, 0.31).x)},${f(hp(0.78, 0.31).y)}`, 1.1, 'opacity=".5"');
  }
  g += `</g>`;

  if (opt.debug) g += [T, kehle1, kehle2, Cn].map((q, i) => `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="1.2" fill="${["red","lime","blue","orange"][i]}"/>`).join("");
  if (opt.nurBein) {
    // nur das vordere Bein (für die Enzyklopädie)
    let b = `<defs>${pts ? `<linearGradient id="lg-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(-(0.72 + (C.russBein || 0)) * Lg)}" x2="0" y2="${f(-(0.32 + (C.russBein || 0)) * Lg)}"><stop offset=".15" stop-color="${body}"/><stop offset=".85" stop-color="${pts}"/></linearGradient>` : ""}<clipPath id="cb-${uid}"><path d="${glatt(vorderN)}"/></clipPath></defs>`;
    b += umriss([[glatt(vorderN), beinFill]], INK);
    b += `<defs>${beinClip("vn", vorderN)}</defs>` + zebraStreifen(fx, "vn", C.stripe || C.points || body) + beinWeiss(BA.vn, fx, "vn", "#fbfaf6");
    const hoehe = BA.vn ? 0 : { krone: 0.05, fessel: 0.12, halbefessel: 0.085, halbstrumpf: 0.33, strumpf: 0.55, hochweiss: 0.75 }[(opt.abzeichen || {}).beine] || 0;
    if (hoehe) { const wl = [P(fx - 3 * w, 2)]; for (let x = fx - 3 * w; x <= fx + 3 * w; x += 1.5) wl.push(P(x, -hoehe * Lg - hh - 1 + Math.sin(x * 0.7) * 0.8)); wl.push(P(fx + 3 * w, 2)); b += `<g clip-path="url(#cb-${uid})"><path d="${eckig(wl)}" fill="#fbfaf6"/></g>`; }
    b += `<path d="${eckig(huf(fx))}" fill="${hufFarbe(BA.vn)}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    return { svg: `<g>${b}</g>`, box: { minX: fx - 1.6 * w, maxX: fx + 1.8 * w, minY: bottom - 8 } };
  }
  // Einzelteile für Zeichenvorlagen (Krita/Inkscape)
  if (opt.zonen && !liegt) {   // Darstellung der Min/Max-Zonen (Dome 30.10., Varnish-Roan-Blatt): Körper blau, Kopf und untere Beine grün – nur zum Zeigen
    g += `<defs><clipPath id="zb-${uid}"><rect x="-100" y="${f(-0.42 * Lg)}" width="${f(L + 200)}" height="${f(0.5 * Lg + 5)}"/></clipPath><clipPath id="zu-${uid}"><path d="${glatt(vorderN)}"/><path d="${glatt(hinterN)}"/><path d="${glatt(vorderF)}"/><path d="${glatt(hinterF)}"/></clipPath></defs>` +
      `<path d="${halsD}" fill="#3aa6e0" opacity=".45"/><path d="${glatt(rumpfZ)}" fill="#3aa6e0" opacity=".45"/><path d="${glatt(kopf)}" fill="#3cb043" opacity=".55"/><g clip-path="url(#zu-${uid})"><g clip-path="url(#zb-${uid})"><rect ${bx} fill="#3cb043" opacity=".55"/></g></g>`;
  }
  if (opt.skelett && typeof SKELETT !== "undefined" && !liegt) {   // Dome 30.10.: Skelett über das Pferd gelegt (zur Prüfung / später Röntgenbild)
    const Zs = { genick: Pll, nase: hp(1.0, 0.1), halsbasis: P((Wn.x + Cn.x) / 2, (Wn.y + Cn.y) / 2), brustvorn: P(-0.05 * H, top + 0.45 * D), kruppeEnde: P(L, croupY + 4), widerrist: Wn, bauch: P(0.55 * L, bottom), ellbogen: P(0.16 * L, bottom - 0.08 * D), vorderbein: P(0.16 * L, 0), boden: P(0.5 * L, 0), huefte: P(0.82 * L, top + 0.35 * D), hinterbein: P(0.83 * L, 0) };
    g += skelettSVG(Zs, SKELETT, uid, opt.skelett);
  }
  if (opt.teile) return { svg: `<g transform="translate(0,${f(dLiegen)})">${g}</g>`, box: { minX, maxX, minY: minY + dLiegen }, dy: dLiegen, liegt,
    teile: liegt ? { hals: halsD, rumpf: glatt(rumpfZ), hinterbein: glatt(hinterLiegend), vorderbein: glatt(vorderLiegend), vorderbeinUnten: eckig(vorderLiegendUnten), maehne: maehneD, schweif: schweifD, kopf: glatt(kopf) }
      : { hals: halsD, rumpf: glatt(rumpfZ), vorderbeinNah: glatt(vorderN), vorderbeinFern: glatt(vorderF), hinterbeinNah: glatt(hinterN), hinterbeinFern: glatt(hinterF),
        hufVornNah: eckig(huf(fx)), hufVornFern: eckig(huf(fx2)), hufHintenNah: eckig(huf(hx)), hufHintenFern: eckig(huf(hx2)), maehne: maehneD, schweif: schweifD, kopf: glatt(kopf) },
    punkte: { widerrist: Wn, brust: Cn, genick: Pn, kehle: T, nase: hp(0.95, -0.01) }, kopfMatrix: ekMatrix, L, H, D, top, bottom, fellBrand };
  if (opt.punkte) return { svg: `<g>${g}</g>`, box: { minX, maxX, minY }, kopf: glatt(kopf), stirn: hp(0.2, -0.06), nase: hp(0.95, -0.01), genick: hp(-0.03, -0.03), maul: hp(1.0, 0.22 * m), auge, er };
  return { svg: `<g transform="translate(0,${f(dLiegen)})">${g}</g>`, box: { minX, maxX, minY: minY + dLiegen }, splBein, ...(fellHinten ? { fell: fellHinten } : {}) };
}

// =====================================================================
//  Pferdeakte: Gangwerk, Charakter, Ausbildung (rassetypisch)
// =====================================================================
// gang: Grundnoten Schritt/Trab/Galopp (seit v161 um 1,5 gesenkt: meist 5,5–7, eine 8 hat etwa jedes 20. Pferd) · toelt/pass: Wahrscheinlichkeit, dass die Gangart vorhanden ist
// char: Temperament, Mut, Neugier, Menschenbezug, Arbeitswille, Nervenstärke, Sensibilität (0–100)
// dress: Eignung für die Dressurausbildung (beeinflusst Schwung, Geraderichtung, Versammlung)
// koerper: Rassen-Grundwerte der Anlagen (Reihenfolge wie WERTE_KOERPER) · kopf: Lernfähigkeit, Konzentration, Reaktionsfähigkeit
const PROFIL = { 
  poa:          { gang: [5, 5, 5],       char: [35, 65, 60, 80, 78, 85, 40], dress: .7, koerper: [66, 72, 68, 64, 74, 66, 72, 76, 74, 72], kopf: [74, 72, 66] },   /* WR2: sanft, willig, ruhig (POAC, ApHCG); Zahlen selbst gesetzt */  
  sportpferd:   { gang: [6.5, 6.5, 6.5], char: [58, 60, 70, 72, 80, 66, 62], dress: 1, koerper: [78, 70, 65, 65, 65, 80, 75, 65, 65, 65], kopf: [75, 72, 70] },   /* 23.12.2026: Zuchtprogramm DSP – unkompliziert, gelassen, einsatzfreudig; Werte wie Westfale */
  araberpinto:  { gang: [5.5, 5.5, 6],   char: [80, 50, 85, 75, 70, 45, 80], dress: .75, koerper: [55, 90, 75, 70, 70, 75, 70, 85, 85, 80], kopf: [75, 55, 80] },   /* WR7: wie das Arabische Vollblut */
  mustang:      { gang: [6, 5.5, 5.5],   char: [60, 72, 78, 62, 72, 68, 50], dress: .7, koerper: [62, 86, 66, 58, 74, 66, 68, 86, 84, 86], kopf: [72, 66, 76] },   /* WR6: klug, mutig, ausdauernd, trittsicher (BZVKS); vertraut einzelnen Menschen; Zahlen selbst gesetzt */  
  tennessee:    { gang: [7.5, 5, 6.5],   char: [40, 65, 60, 75, 78, 80, 50], dress: .7, koerper: [66, 80, 60, 55, 60, 70, 72, 70, 68, 65], kopf: [72, 68, 62] },   /* WR3: ruhig, gelehrig (TWHBEA); Zahlen selbst gesetzt */
  foxtrotter:   { gang: [7, 5, 6],       char: [38, 72, 62, 82, 78, 85, 45], dress: .7, koerper: [70, 82, 60, 60, 70, 70, 74, 80, 74, 72], kopf: [70, 70, 68] },   /* WR4: gutartig, sehr freundlich, nervenstark (EMFTHA) */
  morgan:       { gang: [6, 7, 6],       char: [66, 78, 75, 75, 82, 65, 58], dress: .85, koerper: [74, 82, 62, 64, 70, 72, 72, 82, 76, 76], kopf: [78, 70, 72] },   /* WR5: umgänglich, klug, lebhaft, mutig (Rassestandard, USEF) */ 
  lusitano: { gang: [6.2, 6, 6], char: [60, 65, 75, 80, 80, 65, 70], dress: .95, koerper: [75, 65, 55, 60, 75, 80, 75, 65, 65, 70], kopf: [75, 70, 70] },
  selle: { gang: [6.5, 6.5, 6.5], char: [70, 62, 75, 68, 82, 58, 70], dress: .85, koerper: [78, 76, 75, 72, 68, 80, 75, 68, 70, 68], kopf: [75, 70, 78] },
  reitpony: { gang: [6, 6.5, 6], char: [52, 65, 75, 75, 80, 78, 48], dress: .9, koerper: [72, 72, 60, 64, 70, 76, 72, 72, 70, 72], kopf: [72, 66, 72] },   // Etappe H: raumgreifend, elastisch, vielseitig; alles selbst gesetzt
  orlow: { gang: [6, 7.5, 5.5], char: [70, 65, 80, 75, 80, 70, 70], dress: .65, koerper: [75, 80, 82, 85, 62, 72, 66, 80, 72, 78], kopf: [72, 65, 70] },   // Etappe H: Trab etwas unter dem Standardbred, mehr Zähigkeit/Konstitution; selbst gesetzt nach VNIIK-Zuchtplan
  kwpn: { gang: [6.5, 6.5, 6.5], char: [60, 60, 70, 70, 80, 60, 65], dress: 1.02, koerper: [76, 70, 65, 65, 65, 80, 75, 65, 65, 65], kopf: [75, 70, 70] },
  araber:       { gang: [5.5, 5.5, 6],   char: [80, 50, 85, 75, 70, 45, 80], dress: .75, koerper: [55, 90, 75, 70, 70, 75, 70, 85, 85, 80], kopf: [75, 55, 80] },
  partbred:     { gang: [6.5, 6.5, 6.5], char: [75, 60, 80, 70, 80, 50, 78], dress: .9, koerper: [66, 82, 78, 75, 65, 78, 72, 74, 75, 70], kopf: [75, 65, 78] },   /* Partbred-AT 29.11.2026: Mittel Anglo-Araber/Trakehner, Zuchtziel Reitsport (selbst gesetzt) */
  edelblutpferd: { gang: [6.5, 6.5, 6.5], char: [66, 58, 74, 72, 78, 62, 66], dress: .98, koerper: [70, 76, 70, 70, 65, 79, 74, 70, 70, 67], kopf: [72, 68, 72] },   /* 2.12.2026 Deutsches Edelblutpferd: Zuchtziel Reit- und Fahrpferd mit Araber-Eigenschaften, Interieur „vertrauensvoll, gutartig, gute Nervenstärke, Handhabbarkeit“ (VZAP/ZSAA); Zahlen selbst gesetzt zwischen Hannoveraner und Partbred-AT */
  partbredde:   { gang: [6, 6, 6], char: [65, 65, 75, 75, 75, 65, 55], dress: .85, koerper: [64, 80, 76, 74, 66, 78, 72, 74, 74, 72], kopf: [70, 65, 70] },   /* 2.12.2026 Deutscher Partbred-Araber: Zuchtziel „Ausdauer, Härte, Mut, Umgänglichkeit, gute Nervenstärke“ (VZAP/ZfdP), Körperwerte selbst gesetzt */
  scheckaraber: { gang: [5.5, 5.5, 6],   char: [80, 50, 85, 75, 70, 45, 80], dress: .75, koerper: [55, 90, 75, 70, 70, 75, 70, 85, 85, 80], kopf: [75, 55, 80] },   /* R5 Teil 2: wie Arabisches Vollblut (Pintabian = > 99 % Araberblut) */
  friese:       { gang: [6, 6.5, 5.5],   char: [45, 60, 60, 80, 75, 65, 60], dress: .85, koerper: [70, 55, 45, 45, 50, 65, 60, 60, 55, 55], kopf: [65, 70, 55] },
  marwari:      { gang: [5.5, 5, 6],     char: [70, 70, 80, 60, 70, 55, 70], dress: .7, pass: .5, passName: "Pass (Revaal)", koerper: [60, 80, 70, 65, 70, 70, 65, 80, 75, 75], kopf: [65, 60, 75] },
  fjord:        { gang: [5.5, 5, 5],     char: [30, 70, 55, 80, 70, 85, 30], dress: .65, koerper: [70, 75, 40, 45, 55, 55, 60, 85, 75, 85], kopf: [60, 65, 55] },
  haflinger:    { gang: [5.5, 5.5, 5],   char: [45, 70, 65, 80, 70, 80, 35], dress: .7, koerper: [70, 70, 45, 50, 60, 60, 60, 80, 70, 80], kopf: [60, 60, 60] }, edelhaflinger: { gang: [6, 6, 5.5], char: [50, 70, 70, 80, 70, 75, 45], dress: .75, koerper: [70, 70, 45, 50, 60, 60, 60, 80, 70, 80], kopf: [60, 60, 60] }, araberhaflinger: { gang: [6, 6, 5.5], char: [55, 70, 70, 80, 70, 70, 50], dress: .75, koerper: [62, 80, 60, 60, 65, 68, 65, 82, 78, 80], kopf: [65, 65, 65] },
  shetty:       { gang: [4.5, 5, 4.5],   char: [55, 70, 80, 60, 40, 75, 30], dress: .55, koerper: [75, 70, 30, 50, 70, 55, 60, 85, 70, 85], kopf: [55, 45, 65] },
  shire:        { gang: [5.5, 5, 4.5],   char: [20, 75, 45, 85, 70, 90, 30], dress: .5, koerper: [85, 55, 30, 30, 30, 45, 50, 75, 55, 65], kopf: [55, 70, 40] },
  andalusier:   { gang: [6, 6, 6],       char: [60, 65, 75, 80, 80, 65, 70], dress: .95, koerper: [75, 65, 55, 60, 75, 80, 75, 65, 65, 70], kopf: [75, 70, 70] },
  lipizzaner:   { gang: [5.5, 6, 5.5],   char: [55, 65, 75, 75, 85, 70, 75], dress: 1, koerper: [80, 65, 50, 60, 70, 80, 75, 70, 65, 75], kopf: [80, 75, 65] },
  vollblut:     { gang: [5.5, 5.5, 7.5], char: [90, 55, 85, 60, 80, 35, 85], dress: .7, koerper: [65, 80, 95, 90, 60, 70, 65, 60, 70, 55], kopf: [70, 55, 85] },
  traber:       { gang: [5.5, 8, 5.5], char: [80, 60, 80, 65, 75, 45, 80], dress: .55, koerper: [65, 80, 85, 92, 60, 75, 65, 60, 70, 60], kopf: [65, 60, 75] },   // Trab im Mittelpunkt (selbst gesetzt)
  franztraber:  { gang: [6, 8, 6], char: [70, 65, 80, 65, 70, 50, 75], dress: .6, koerper: [70, 80, 80, 95, 65, 75, 65, 60, 70, 60], kopf: [65, 60, 75] },
  standardbred: { gang: [5.5, 8.5, 5], char: [80, 60, 80, 65, 75, 45, 80], dress: .5, koerper: [65, 85, 88, 90, 60, 75, 65, 60, 70, 60], kopf: [65, 60, 75] },
  quarter:      { gang: [5.5, 5, 6],     char: [35, 75, 65, 80, 80, 85, 40], dress: .75, koerper: [80, 60, 75, 90, 90, 65, 75, 75, 70, 75], kopf: [65, 70, 85] },
  hannoveraner: { gang: [6.5, 6.5, 6.5], char: [60, 60, 70, 70, 80, 60, 65], dress: 1, koerper: [75, 70, 65, 65, 65, 80, 75, 65, 65, 65], kopf: [75, 70, 70] },
  holsteiner: { gang: [6.5, 6.5, 6.5], char: [52, 60, 70, 70, 80, 68, 65], dress: .95, koerper: [80, 70, 65, 65, 65, 80, 75, 65, 65, 65], kopf: [75, 70, 70] },
  oldenburger: { gang: [6.5, 6.5, 6.5], char: [60, 60, 70, 70, 80, 65, 65], dress: 1.06, koerper: [75, 70, 65, 65, 65, 80, 75, 65, 65, 65], kopf: [75, 70, 70] },
  westfale:     { gang: [6.5, 6.5, 6.5], char: [55, 60, 70, 70, 80, 66, 60], dress: 1, koerper: [78, 70, 65, 65, 65, 80, 75, 65, 65, 65], kopf: [75, 70, 70] },   // Westfale: gleichwertiges Zuchtziel Dressur/Springen wie Hannoveraner (Werte nahezu gleich, nur etwas größerer Rahmen)
  isi:          { gang: [5.5, 5, 5.5],   char: [60, 70, 80, 75, 80, 75, 45], dress: .7, toelt: 1, pass: .55, koerper: [65, 80, 50, 55, 65, 60, 70, 90, 80, 90], kopf: [65, 60, 65] },
  tinker:       { gang: [5, 5, 4.5],     char: [30, 70, 55, 85, 60, 85, 30], dress: .6, koerper: [75, 65, 40, 45, 50, 55, 55, 80, 65, 80], kopf: [55, 60, 50] },
  tekke:        { gang: [6, 5.5, 7],     char: [85, 55, 85, 55, 75, 40, 80], dress: .7, koerper: [60, 90, 85, 80, 65, 70, 65, 85, 80, 75], kopf: [70, 55, 80] },
  trakehner:    { gang: [6.5, 6.5, 6.5], char: [70, 60, 75, 70, 80, 55, 75], dress: .95, koerper: [70, 78, 70, 70, 65, 80, 75, 68, 70, 68], kopf: [75, 70, 75] },
  welshcob:     { gang: [5.5, 7, 5.5],   char: [65, 70, 75, 75, 75, 70, 50], dress: .75, koerper: [75, 75, 50, 60, 60, 65, 65, 82, 72, 82], kopf: [65, 60, 65] },
  connemara:    { gang: [6, 6, 6.5],     char: [55, 70, 70, 75, 80, 80, 45], dress: .75, koerper: [74, 76, 52, 60, 66, 66, 70, 84, 76, 84], kopf: [66, 64, 68] },   // Connemara: trittsicher, springfreudig, hart (selbst gesetzt nach Zuchtziel)
  welsha:       { gang: [5.5, 6.5, 5.5], char: [60, 70, 80, 75, 75, 70, 55], dress: .7, koerper: [62, 70, 50, 62, 80, 72, 70, 80, 74, 80], kopf: [65, 62, 70] },   // Welsh Mountain Pony (Sektion A): kleiner, leichter, Fahr- und Kinderpony (selbst gesetzt)
  welshc:       { gang: [5.5, 7, 5.5],   char: [55, 75, 75, 75, 75, 72, 50], dress: .75, koerper: [72, 74, 50, 60, 62, 66, 66, 82, 72, 82], kopf: [65, 60, 65] },   // Welsh Pony im Cob-Typ (Sektion C): zwischen Pony und Cob (selbst gesetzt)
  welshpony:    { gang: [5.5, 6.5, 5.5], char: [60, 70, 80, 75, 75, 70, 55], dress: .75, koerper: [68, 72, 50, 62, 78, 72, 70, 80, 74, 80], kopf: [65, 62, 70] },   // Welsh Pony: raumgreifender Trab, wendig (selbst gesetzt nach Zuchtziel)
  clydesdale:   { gang: [6, 5.5, 4.5],   char: [30, 75, 55, 85, 75, 85, 35], dress: .55, koerper: [85, 60, 30, 35, 35, 50, 55, 75, 60, 70], kopf: [55, 65, 45] },
  fell:         { gang: [5.5, 6, 5],     char: [40, 75, 65, 80, 75, 80, 35], dress: .65, koerper: [75, 80, 45, 50, 60, 60, 62, 88, 75, 90], kopf: [60, 60, 60] },
  dales:        { gang: [5.5, 7, 5],     char: [40, 75, 60, 80, 80, 80, 35], dress: .6, koerper: [80, 80, 45, 50, 55, 55, 60, 86, 75, 88], kopf: [60, 62, 55] },
  angloaraber:  { gang: [6, 6, 7],       char: [80, 62, 80, 65, 80, 45, 80], dress: .85, koerper: [62, 86, 85, 80, 65, 75, 70, 78, 80, 72], kopf: [75, 60, 80] },
  shagya:       { gang: [6, 6, 6],       char: [70, 62, 80, 80, 80, 55, 70], dress: .85, koerper: [65, 86, 75, 70, 70, 75, 70, 86, 80, 82], kopf: [75, 65, 75] },
  appaloosa:    { gang: [5.5, 5, 5.5],   char: [40, 75, 70, 75, 80, 80, 45], dress: .7, koerper: [75, 75, 70, 80, 85, 65, 75, 85, 75, 82], kopf: [65, 70, 80] },   // v442: zäh und trittsicher (Ranch, Distanz)
  knabstrupper: { gang: [6, 6, 6],       char: [55, 65, 75, 80, 80, 65, 60], dress: .9, koerper: [72, 72, 65, 65, 70, 78, 75, 72, 70, 72], kopf: [75, 70, 70] },
  paint:        { gang: [5.5, 5, 6],     char: [35, 75, 65, 80, 80, 85, 40], dress: .75, koerper: [80, 60, 75, 90, 90, 65, 75, 75, 70, 75], kopf: [65, 70, 85] },
  noriker:      { gang: [5.5, 5.5, 4.5], char: [30, 75, 55, 85, 80, 85, 35], dress: .55, koerper: [85, 65, 35, 40, 45, 50, 62, 82, 65, 78], kopf: [60, 70, 50] },   // v445: trittsicher (Koordination)
  rdk:          { gang: [5.5, 5.5, 4.5], char: [28, 72, 50, 85, 85, 85, 40], dress: .55, koerper: [85, 62, 32, 38, 42, 50, 64, 80, 62, 76], kopf: [60, 70, 50] },   /* Etappe C: char aus Zuchtprogramm/Wikipedia (geschätzt), gang Schritt betont, koerper/kopf geschätzt (Zugpferd, Nerven stark) */
  lewitzer:     { gang: [5.5, 6, 5.5],   char: [50, 70, 75, 85, 75, 75, 45], dress: .75, koerper: [68, 75, 55, 60, 70, 65, 68, 80, 72, 80], kopf: [65, 65, 65] },
  barockpinto:  { gang: [6, 6.5, 5.5],   char: [45, 65, 65, 80, 75, 70, 55], dress: .85, koerper: [72, 58, 48, 48, 52, 66, 62, 64, 58, 60], kopf: [65, 68, 58] },
};

const CHARAKTER = [
  { key: "temperament", titel: "Temperament",    links: "ruhig",        rechts: "temperamentvoll" },
  { key: "mut",         titel: "Mut",            links: "scheu",        rechts: "mutig" },
  { key: "wachheit",    titel: "Neugier",        links: "verträumt",    rechts: "neugierig" },   // Schlüssel bleibt „wachheit“ (alte Speicherstände)
  { key: "bezug",       titel: "Menschenbezug",  links: "eigenständig", rechts: "verschmust" },
  { key: "wille",       titel: "Arbeitswille",   links: "eigensinnig",  rechts: "leistungsbereit" },
  { key: "nerven",      titel: "Nervenstärke",   links: "nervös",       rechts: "gelassen" },
  { key: "sensibel",    titel: "Sensibilität",   links: "robust",       rechts: "sensibel" },
];
// Körperliche und mentale Werte (0–100). anlage = vererbte Obergrenze; trainierbare Werte füllen sich durch Training bis dorthin auf.
// art: "anlage" = nur vererbt (Wert = Anlage), "training" = trainierbar bis zur Anlage, "erarbeitet" = keine Anlage, nur durch Pflege/Ausbildung (bis 100)
const WERTE_KOERPER = [
  { key: "kraft",          titel: "Kraft",           art: "training", info: "Hinterhandkraft: Sprungkraft, Versammlung halten, im Western enge Wendungen und schnelle Starts. Relativ zur Größe – Ponys sind kräftig." },
  { key: "ausdauer",       titel: "Ausdauer",        art: "training", info: "Wie lange das Pferd Leistung bringen kann, ohne zu ermüden." },
  { key: "geschwindigkeit", titel: "Geschwindigkeit", art: "anlage",   info: "Höchsttempo. Wird vererbt und lässt sich kaum trainieren." },
  { key: "beschleunigung", titel: "Beschleunigung",  art: "training", info: "Wie schnell das Pferd aus dem Stand oder langsamen Tempo antritt." },
  { key: "wendigkeit",     titel: "Wendigkeit",      art: "training", info: "Enge Kurven und schnelle Richtungswechsel." },
  { key: "beweglichkeit",  titel: "Beweglichkeit",   art: "training", info: "Bewegungsumfang und Geschmeidigkeit des ganzen Körpers." },
  { key: "koordination",   titel: "Koordination",    art: "training", info: "Die eigenen Beine sortieren – z. B. ein Hindernis richtig anreiten oder Stangenarbeit." },
  { key: "zaehigkeit",     titel: "Zähigkeit",       art: "training", info: "Wie gut das Pferd Belastung und schwierige Bedingungen wegsteckt." },
  { key: "regeneration",   titel: "Regeneration",    art: "training", info: "Wie schnell sich das Pferd nach dem Training erholt." },
  { key: "konstitution",   titel: "Konstitution",    art: "anlage",   info: "Robustheit des Körpers. Wird vererbt." },
];
const WERTE_KOPF = [
  { key: "lernfaehigkeit", titel: "Lernfähigkeit",    art: "anlage",     info: "Wie schnell das Pferd Neues lernt. Wird vererbt." },
  { key: "konzentration",  titel: "Konzentration",    art: "training",   info: "Lektionen fehlerfrei und aufmerksam durchziehen." },
  { key: "reaktion",       titel: "Reaktionsfähigkeit", art: "training", info: "Schnelle Abfolgen meistern, z. B. Sprungkombinationen." },
  { key: "vertrauen",      titel: "Vertrauen",        art: "erarbeitet", info: "Vertrauen zum Menschen – entsteht nur durch Pflege und gemeinsame Zeit, bei verschmusten Pferden schneller." },
  { key: "gehorsam",       titel: "Gehorsam",         art: "erarbeitet", info: "Wie zuverlässig das Pferd auf Hilfen reagiert – entsteht durch Ausbildung." },
];
// Lernfähigkeit (0–100) → Lerntempo-Faktor wie das frühere „talent“: 33 → ×0,8 · 67 → ×1,0 · 100 → ×1,2
const lernFaktor = lern => Math.round((0.6 + 0.6 * lern / 100) * 100) / 100;
const AUSBILDUNG = ["Takt", "Losgelassenheit", "Anlehnung", "Schwung", "Geraderichtung", "Versammlung"];

function erzeugeWerte(pferd) {
  const pr = PROFIL[pferd.rasse] || PROFIL.hannoveraner;
  const r = zufall("werte-" + pferd.id + pferd.rasse);
  const gauss = () => (r() + r() + r() - 1.5) / 1.5; // ungefähr -1 … 1
  const note = b => Math.max(4, Math.min(10, Math.round((b + gauss() * 2) * 2) / 2));
  const gang = { schritt: note(pr.gang[0]), trab: note(pr.gang[1]), galopp: note(pr.gang[2]) };
  if (pr.toelt && r() < pr.toelt) gang.toelt = note(6);
  if (pr.pass && r() < pr.pass) gang.pass = note(5);
  const charakter = {};
  CHARAKTER.forEach((c, i) => charakter[c.key] = Math.round(Math.max(3, Math.min(97, pr.char[i] + gauss() * 22))));
  const reinOpt = [100, 100, 100, 100, 100, 93.75, 87.5, 75];
  const reinrassig = reinOpt[Math.floor(r() * reinOpt.length)], streuung = AUSBILDUNG.map(() => Math.round(gauss() * 8));
  // Anlagen: Rassen-Grundwert ± Streuung (5–100)
  const ra = zufall("anlage-" + pferd.id + pferd.rasse), ga = () => (ra() + ra() + ra() - 1.5) / 1.5, anlage = {};
  const kb = pr.koerper || PROFIL.hannoveraner.koerper, kk = pr.kopf || PROFIL.hannoveraner.kopf;
  WERTE_KOERPER.forEach((x, i) => anlage[x.key] = Math.round(Math.max(5, Math.min(100, kb[i] + ga() * 14))));
  WERTE_KOPF.slice(0, 3).forEach((x, i) => anlage[x.key] = Math.round(Math.max(5, Math.min(100, kk[i] + ga() * 14))));
  return { reinrassig, gang, charakter, anlage, talent: lernFaktor(anlage.lernfaehigkeit), streuung };
}

// Ausbildungsstand ergibt sich aus Alter, Talent und Rasseneignung (0–100 je Punkt der Skala)
function ausbildungsWerte(pferd) {
  const w = pferd.werte, pr = PROFIL[pferd.rasse] || PROFIL.hannoveraner;
  const a = pferd.alter;
  // Tage im Ausbildungsstall bringen das Pferd schneller voran
  // Ausbildung entsteht nur durch Training (Ausbildungsstall) – ein unausgebildetes Pferd hat überall 0 %
  const basis = a < 3 ? 0 : Math.min(95, (pferd.training || 0) * 0.9) * w.talent;
  // Skala der Ausbildung: jede Stufe baut auf der vorigen auf – sie beginnt erst zu steigen,
  // wenn die vorige mindestens 20 % erreicht hat, und kann sie nicht überholen
  // seit Training daheim (Etappe 4): jede Stufe einzeln gespeichert in pferd.skala (sonst wie bisher aus den Tagen im Ausbildungsstall)
  const sk = Array.isArray(pferd.skala) ? pferd.skala : null;
  let vorher = 100;
  return AUSBILDUNG.map((name, i) => {
    let v = sk ? (sk[i] || 0) : basis * (1.12 - i * 0.13) * Math.pow(pr.dress, i / 4) + (basis > 0 ? w.streuung[i] : 0);
    v = Math.max(0, Math.min(97, v));
    if (i > 0 && !sk) v = Math.min(v, Math.max(0, (vorher - 20) / 80 * 100), vorher);   // gespeicherte Stufen halten die Regel schon beim Training ein (skalaGrenze)
    vorher = v;
    return { name, wert: Math.round(v) };
  });
}
// Klassen der Dressur (E, A, L, M, S): jede verlangt bestimmte Stufen der Ausbildungsskala – S zusätzlich Ausdruck (gutes Gangwerk)
const KLASSEN = [
  { k: "E", name: "Einsteiger", min: { Takt: 20, Losgelassenheit: 20 }, lekt: "Schritt, Trab, Galopp · Zirkel, Volte, Schlangenlinie", fokus: "Gleichmäßigkeit, Takt, Losgelassenheit" },
  { k: "A", name: "Anfänger", min: { Takt: 45, Losgelassenheit: 40, Anlehnung: 30 }, lekt: "Mitteltrab, Mittelgalopp, einfache Galoppwechsel, Rückwärtsrichten", fokus: "Durchlässigkeit, Reaktion auf feine Hilfen" },
  { k: "L", name: "Leicht", min: { Anlehnung: 45, Schwung: 40, Geraderichtung: 30, Versammlung: 10 }, lekt: "Schulterherein, Travers, Kurzkehrt, Außengalopp (auf Trense)", fokus: "Anlehnung, beginnende Versammlung, Geraderichtung" },
  { k: "M", name: "Mittel", min: { Schwung: 60, Geraderichtung: 55, Versammlung: 40 }, lekt: "Traversalen, Schrittpirouetten, Serienwechsel (auf Kandare)", fokus: "stärkere Versammlung, Durchlässigkeit" },
  { k: "S", name: "Schwer", min: { Geraderichtung: 70, Versammlung: 70 }, ausdruck: 7, lekt: "Piaffe, Passage, Galopppirouetten, Wechsel zu zwei und einem Sprung", fokus: "Ausdruck, absolute Versammlung, Exaktheit" },
];
// höchste Klasse, deren Anforderungen das Pferd erfüllt (-1 = noch nicht ausgebildet)
function klasseIndex(werte, gang) {
  const w = Object.fromEntries(werte.map(x => [x.name, x.wert])), g = gang || {}, ausdruck = ((g.schritt || 0) + (g.trab || 0) + (g.galopp || 0)) / 3;
  let k = -1;
  KLASSEN.forEach((c, i) => { if (i === k + 1 && Object.entries(c.min).every(([n, v]) => (w[n] || 0) >= v) && (!c.ausdruck || ausdruck >= c.ausdruck)) k = i; });
  return k;
}
function ausbildungsKlasse(werte, alter, gang) {
  const k = klasseIndex(werte, gang);
  if (k < 0) return alter < 3 ? "Klasse E – Fohlen / Jungpferd, noch nicht ausgebildet" : "Klasse E – noch nicht ausgebildet";
  return `Klasse ${KLASSEN[k].k} (${KLASSEN[k].name})`;
}
const NOTENWORT = n => n >= 10 ? "ausgezeichnet" : n >= 9 ? "sehr gut" : n >= 8 ? "gut" : n >= 7 ? "ziemlich gut" : n >= 6 ? "befriedigend" : n >= 5 ? "genügend" : "mangelhaft";

// Pflege-Startwerte: wann zuletzt Hufschmied, Impfung, Wurmkur und Zahnbehandlung waren (Tag-Nummern)
function erzeugePflege(pferd, heute) {
  const r = zufall("pflege-" + pferd.id);
  const t = heute || (typeof spiel !== "undefined" ? spiel.tag : 1) || 1;
  const T = (typeof spiel !== "undefined" && spiel.tempo) || 7;   // Tage pro Jahreszeit – Termine zählen in Jahreszeiten
  return {
    gesundheit: 100,
    huf: t - Math.floor(r() * 0.8 * T),
    impf: t - Math.floor((0.2 + r() * 1.5) * T),
    wurm: t - Math.floor(r() * 0.8 * T),
    zahn: t - Math.floor((0.3 + r() * 3) * T),
  };
}

// Körperproportionen je Altersstufe (junge Pferde: lange Beine, kurzer flacher Rumpf, großer Kopf, kurzer Schweif)
function ALTERS_K(stufe, k) {
  if (stufe === "fohlen") return { len: k.len * 0.84, depth: k.depth * 0.7, /* Beine ca. 40 % länger als beim Erwachsenen gemessen an der Höhe: Röhrbein wächst nach der Geburt nur ca. 20 %, Fohlen 63 % der Endhöhe */ legT: k.legT * 0.72, neck: k.neck * 0.92, head: k.head * 1.14, crest: 0.015, nk: Math.max(0.5, (k.nk || 0) * 0.9), aMax: Math.min(k.nAng, 50),
    tail: k.tail * 0.5, tvol: Math.min(k.tvol, 0.7) * 0.8, feather: 0, croup: -0.6, hq: (k.hq || 1) * 0.94, fore: Math.min(k.fore, 0.5) };
  if (stufe === "jaehrling") return { len: k.len * 0.92, depth: k.depth * 0.86, legT: k.legT * 0.85, neck: k.neck * 0.95, head: k.head * 1.06, crest: k.crest * 0.5, aMax: Math.min(k.nAng + 3, 56), nk: Math.max(0.5, k.nk || 0),
    tail: k.tail * 0.75, tvol: k.tvol * 0.8, feather: (k.feather || 0) * 0.5, croup: k.croup - 0.3 };
  if (stufe === "jungpferd") return { depth: k.depth * 0.95, legT: k.legT * 0.94, neck: k.neck * 0.98, crest: k.crest * 0.75, aMax: Math.min(k.nAng + 5, 62), tail: k.tail * 0.92 };
  if (stufe === "reif") return { sag: 1 };
  if (stufe === "senior") return { sag: 2.6, crest: k.crest * 0.4, hq: (k.hq || 1) * 0.94 };
  return {};
}

// ---------- Neue Köpfe aus Domes „pferd kopf.svg“ (PLAN-KOEPFE.md, Etappe 1) ----------
// Kopfform je Pferd: { f: "gerade" | "hecht" | "ramsnase" | "rams" | "keil" | "schaf" | "schwein", s: 0 (gerade) | 1 leicht | 2 normal | 3 stark }
const KOPFFORMEN = { gerade: "Gerader Kopf", hecht: "Hechtkopf", ramsnase: "Ramsnase", rams: "Ramskopf", keil: "Keilkopf", schaf: "Schafskopf", schwein: "Schweinskopf" };
const KOPF_STUFE = ["", "leicht", "normal", "stark"];
const MAUL_WEICH = 6;
const ROSA_HAUT = {"an":true,"farbe":"#e0aaa5","maul":0.8,"mt":0.5,"mrx":80,"mry":70,"mb":18,"lrx":60,"lry":30,"ly":10,"auge":0.6,"as":1.45,"ab":5,"nase":0.12};   /* Dome 11.12.: zart – nur Nüstern/Lippen, dünnes Lid, kaum Nasenrücken */
/* Auge: Domes Augenform (Mandel aus augeClip) etwas vergrößert, weich, direkt am Auge anliegend – kein schwebender Ring (Dome 11.12.) */
function kopfRosaAuge(K, H) {
  const cl = K.augeClip.match(/<path[^>]*transform="([^"]+)"[^>]*d="([^"]+)"/) || K.augeClip.match(/<path[^>]*d="([^"]+)"[^>]*transform="([^"]+)"/), tr = (K.auge.match(/<g transform="(translate\([^"]+\))"><g transform="(matrix\([^"]+\))">/) || []);
  if (!cl || !tr[1]) return "";
  const pt = cl[1].startsWith("translate") ? cl[1] : cl[2], d = cl[1].startsWith("translate") ? cl[2] : cl[1], cx = 32.74 * 0 + 32.74, cy = 19;
  return `<g transform="${tr[1]} ${tr[2]}"><g transform="${pt}"><path d="${d}" transform="translate(${cx} ${cy}) scale(${H.as}) translate(${-cx} ${-cy})" fill="${H.farbe}" opacity="${H.auge}" filter="url(#__U__rb)"/></g></g>`; }
function kopfRosaHaut(F, d) {
  const K = KOPF_NEU, A = K.augeMitte, N = K.nuester, S = K.nase, H = ROSA_HAUT, ux = A.x - N.x, uy = A.y - N.y, l = Math.hypot(ux, uy), nx = uy / l, ny = -ux / l;
  const mx = N.x + (S.x - N.x) * H.mt, my = N.y + (S.y - N.y) * H.mt;
  const bx = N.x + ux * .45 - nx * 40, by = N.y + uy * .45 - ny * 40, w = Math.atan2(uy, ux) * 180 / Math.PI;
  return `<clipPath id="__U__rw"><path d="${d}" clip-rule="evenodd"/></clipPath><filter id="__U__rm" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${H.mb}"/></filter><filter id="__U__rb" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${H.ab}"/></filter><filter id="__U__rn" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>` +
    `<g clip-path="url(#__U__rw)"><g fill="${H.farbe}" opacity="${H.maul}" filter="url(#__U__rm)"><ellipse cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" rx="${H.mrx}" ry="${H.mry}"/><ellipse cx="${S.x}" cy="${S.y - H.ly}" rx="${H.lrx}" ry="${H.lry}"/></g>` +
    (H.auge ? kopfRosaAuge(K, H) : "") +
    (H.nase ? `<ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="115" ry="28" transform="rotate(${w.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)})" fill="${H.farbe}" opacity="${H.nase}" filter="url(#__U__rn)"/>` : "") + `</g>`; }
const KOPF_WEISS = "#f6f4ee";   // Farbe der Kopfabzeichen
// Größe von Domes neuen Köpfen im Verhältnis zum Spielkopf (v438, Dome: seit v424 waren alle Köpfe ca. 15 % kleiner als die alten gezeichneten)
var KOPF_GROESSE = 1.15;
// Varianten der Kopfabzeichen (v434, von Dome ausgesucht): unregelmäßiger Rand über Turbulenz
const ABZ_VARIANTE = { "schmaleBlesse~geschwungen": { name: "geschwungen", freq: .022, scale: 25, seed: 11 }, "blesse~unregelmaessig": { name: "unregelmäßiger Rand", freq: .022, scale: 25, seed: 13 } };
// Ohrgröße je Rasse (v430, Dome): Araber klein und fein, Ponys und Quarter klein, Kaltblüter groß – alle anderen 1
const OHR_RASSE = { poa: .9,  mustang: .95,  tennessee: .9, foxtrotter: .92, morgan: .85,  reitpony: .92, orlow: .95, lusitano: 1, selle: 1, kwpn: 1, traber: .95, franztraber: .95, standardbred: .95, araber: .82, partbred: .9, partbredde: .9, edelblutpferd: .96, araberpinto: .82, scheckaraber: .82, shagya: .85, angloaraber: .88, quarter: .88, shetty: .85, isi: .88, welshcob: .88, fell: .9, dales: .92, fjord: .9, haflinger: .95, edelhaflinger: .95, araberhaflinger: .92, vollblut: .95, lipizzaner: .95,
  appaloosa: .9, paint: .88, knabstrupper: 1, lewitzer: .88, noriker: 1.05, rdk: .97 /* geschätzt, Ohren mittelgroß bis klein */, barockpinto: 1, tekke: 1.08, marwari: 1, shire: 1.12, clydesdale: 1.12, tinker: 1.05, friese: 1, andalusier: 1, hannoveraner: 1, holsteiner: 1, oldenburger: 1, trakehner: 1, sportpferd: 1, westfale: 1, connemara: .9, welshpony: .85, welsha: .85, welshc: .87 };
// typische Kopfform je Rasse (fehlt die Rasse: gerader Kopf)
const KOPFFORM_RASSE = { poa: "gerade",  mustang: "gerade",  tennessee: "gerade", foxtrotter: "gerade", morgan: "gerade",  reitpony: "gerade", orlow: "gerade", selle: "gerade", lusitano: "ramsnase", kwpn: "keil", traber: "gerade", franztraber: "gerade", standardbred: "ramsnase", araber: "hecht", partbred: "hecht", partbredde: "hecht", edelblutpferd: "hecht", araberpinto: "hecht", scheckaraber: "hecht", araberhaflinger: "hecht", shagya: "hecht", angloaraber: "hecht", welshcob: "hecht", welshpony: "hecht", welsha: "hecht", sportpferd: "keil", westfale: "keil", vollblut: "keil", trakehner: "keil", hannoveraner: "keil", holsteiner: "keil", oldenburger: "keil", tekke: "keil",
  shire: "ramsnase", rdk: "gerade", friese: "ramsnase", barockpinto: "ramsnase", andalusier: "gerade", lipizzaner: "ramsnase" };   /* 2.12.2026: Andalusier Profil subkonvex bis gerade (Ramsnase = Fehler), Lipizzaner gerade oder leicht konvex */
// alte Admin-Wahl (p.nase) → neue Form
const RASSE_KOPF = new Proxy({}, { get: (t, r) => typeof r === "string" ? kopfKey({ f: KOPFFORM_RASSE[r] || "gerade", s: 2 }) : undefined });
const kopfKey = k => !k || k.f === "gerade" || !k.s ? "gerade" : k.f + k.s;
const kopfAusKey = key => { const m = /^([a-z]+?)([123])$/.exec(key || ""); return m ? { f: m[1], s: +m[2] } : { f: "gerade", s: 0 }; };
const kopfName = k => !k || k.f === "gerade" || !k.s ? "Gerader Kopf" : `${KOPFFORMEN[k.f]} (${KOPF_STUFE[k.s]})`;
const ALTE_NASE = { hecht: "hecht2", gerade: "gerade", rams: "rams2" };
// Ohrstellungen in der Reihenfolge der Datei
const OHR_REIHE = ["angelegt", "hinten", "seite", "vorne"];
// Altersköpfe: Nase kürzer (n = Länge Genick–Nase), Auge größer (a) – wie bei den bisherigen Altersköpfen
const KOPF_ALTER = { fohlen: { n: 0.87, a: 1.42 }, jaehrling: { n: 0.9, a: 1.2 }, jungpferd: { n: 0.97, a: 1.06 }, reif: { n: 1.01, a: 0.97 }, senior: { n: 1.02, a: 0.94 } };
// Stauchung entlang der Achse Genick → Nase (Zeichnungskoordinaten): [a, b, c, d, e, f]
function kopfAlterMatrix(alter) {
  const K = KOPF_NEU, n = (KOPF_ALTER[alter] || {}).n || 1;
  const ux0 = K.nase.x - K.gap.x, uy0 = K.nase.y - K.gap.y, l = Math.hypot(ux0, uy0), ux = ux0 / l, uy = uy0 / l;
  const a = 1 + (n - 1) * ux * ux, b = (n - 1) * ux * uy, d = 1 + (n - 1) * uy * uy;
  return [a, b, b, d, K.gap.x - (a * K.gap.x + b * K.gap.y), K.gap.y - (b * K.gap.x + d * K.gap.y)];
}
const kmPunkt = (m, q) => ({ x: m[0] * q.x + m[2] * q.y + m[4], y: m[1] * q.x + m[3] * q.y + m[5] });
const kmText = m => `matrix(${m.map(x => +x.toFixed(5)).join(" ")})`;
// Ohrenspiel: ein Ohr wechselt ab und zu kurz in die Nachbarstellung (nie ins Anlegen)
function ohrSpielZiel(st, r) { return st === "vorne" ? "seite" : st === "hinten" ? "seite" : st === "seite" ? (r < 0.6 ? "vorne" : "hinten") : null; }
// o: { fell, muschel, maehne, ink, schattierung, statisch, augenZu, alter, marwari, wimper, ohrR, ohrL, ohrSpiel, seed,
//      abz: Kopfabzeichen (Liste, z. B. ["stern", "schnippe"]), maul: "mehl" | "kupfer" | "grau", augeBlau } – Etappe 2
function kopfNeuSVG(key, uid, o = {}) {
  const K = KOPF_NEU, F = K.formen[key] || K.formen.gerade, ink = o.ink || "#090609";
  const farbe = s => s.replaceAll("__FELL__", o.fell || "#9a9a9a").replaceAll("__MUSCHEL__", o.muschel || "#c9a0a0").replaceAll("__MAEHNE__", o.maehne || o.fell || "#555")
    .replaceAll("__AAL__", o.maehne || "#555").replaceAll("#090609", ink).replaceAll("__WEISS__", o.splKopf ? "#fbfaf6" : KOPF_WEISS).replace(/(stop-color:__MEHL__;[^>]*><\/stop><stop style="stop-color:)#a6a6a6/, (m, a) => o.mehlTon ? a + "__MEHL__" : m).replaceAll("__MEHL__", o.mehlTon || mix(o.fell || "#9a9a9a", o.mehlSt != null ? "#fff0dc" : "#faf8f2", o.mehlSt != null ? o.mehlSt : .97)).replaceAll("__DUNKEL__", mix(o.fell || "#9a9a9a", "#171313", .7)).replaceAll("__U__", uid + "-");
  const am = kopfAlterMatrix(o.alter), A = KOPF_ALTER[o.alter] || {}, ac = K.augeMitte, ac2 = kmPunkt(am, ac), as = A.a || 1;
  const rnd = zufall((o.seed || "k") + "-ohren");
  // Ohrgröße je Rasse (v430, o.ohrGr): um den Ohransatz skaliert
  const ohr = seite => { const s = o.ohrGr || 1, B = (K.ohrBasis || {})[(o.marwari ? "marwari" : "basis") + seite], [h, hm] = ohrRoh(seite);
    const um = x => s === 1 || !B ? x : `<g transform="translate(${B.x},${B.y}) scale(${s.toFixed(3)}) translate(${-B.x},${-B.y})">${x}</g>`;
    return um(h) + (o.schattOhr ? `<mask id="${uid}-om${seite}">${um(hm)}</mask><g mask="url(#${uid}-om${seite})">${o.schattOhr}</g>` : ""); };   // v490: Kopf-Schattierung (Verlauf, Glanz, Ruß) auch auf dem Ohr – keine Kante am Ohransatz
  // Maske: Fell und Muschel weiß, Linien schwarz (bleiben scharf)
  const maskeOhr = t => t.replaceAll("__FELL__", "#fff").replaceAll("__MUSCHEL__", "#fff").replaceAll("#090609", "#000");
  // v463 (Dome): Ohren so hell wie der Kopf daneben – der Kopf bekommt oben die helle Schattierung (sh-), die Ohren liegen außerhalb
  const farbeOhr = (t, s) => farbe(o.splKopf && (o.splKopf.ohr === true || (s && o.splKopf.ohr === s)) ? t.replaceAll("__FELL__", "#fbfaf6").replaceAll("__MUSCHEL__", "#eadfda") : o.schattierung && !o.schattOhr ? t.replaceAll("__FELL__", mix(o.fell || "#9a9a9a", "#ffffff", .13)) : t);   // ohne schattOhr (alte Aufrufe): feste Aufhellung wie bis v489
  const ohrRoh = (seite) => {   // [Ohr, Maske] – beide mit demselben Rhythmus
    const T = K.ohren[o.marwari ? "marwari" : "basis"][seite], st = OHR_REIHE.includes(o["ohr" + seite]) ? o["ohr" + seite] : "vorne";
    const ziel = o.ohrSpiel && !o.statisch ? ohrSpielZiel(st, rnd()) : null;
    if (!ziel) return [farbeOhr(T[st], seite), maskeOhr(T[st])];
    // eigener Rhythmus je Ohr: alle 15–30 s für gut 1 s in die Nachbarstellung
    const dur = (15 + rnd() * 15).toFixed(1), a = 0.15 + rnd() * 0.6, b = a + 1.5 / dur;   // v510 (Dome): seltener – alle 15–30 s für gut 1 s
    const zwei = fn => `<g><animate attributeName="opacity" values="1;0;1" keyTimes="0;${a.toFixed(3)};${b.toFixed(3)}" calcMode="discrete" dur="${dur}s" repeatCount="indefinite"/>${fn(T[st])}</g>` +
      `<g opacity="0"><animate attributeName="opacity" values="0;1;0" keyTimes="0;${a.toFixed(3)};${b.toFixed(3)}" calcMode="discrete" dur="${dur}s" repeatCount="indefinite"/>${fn(T[ziel])}</g>`;
    return [zwei(q => farbeOhr(q, seite)), zwei(maskeOhr)];
  };
  // Auge: offen (blinzelt) und geschlossenes Lid; Stuten und Fohlen haben eine Wimper mehr
  const blinkAuf = o.statisch || o.augenZu ? "" : '<animate attributeName="opacity" values="1;0;1" keyTimes="0;.93;.97" calcMode="discrete" dur="4.5s" repeatCount="indefinite"/>';
  const blinkZu = o.statisch || o.augenZu ? "" : '<animate attributeName="opacity" values="0;1;0" keyTimes="0;.93;.97" calcMode="discrete" dur="4.5s" repeatCount="indefinite"/>';
  const lidZu = `<path d="M346.69,328.97C368,346 397,336 409.56,305.9M370,341.5L366.5,356M392,336.5L397,350" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>`;
  const auge = `<g transform="translate(${ac2.x.toFixed(2)},${ac2.y.toFixed(2)}) scale(${as}) translate(${-ac.x},${-ac.y})">` +
    `<g${o.augenZu ? ' opacity="0"' : ""}>${blinkAuf}${K.augeClip.replace("r15-ekp2-auge-3", uid + "-auge")}${(t => o.sklera ? t.replace("</ellipse>", `</ellipse><ellipse cx="31" cy="1" rx="7.5" ry="19" fill="#f3eee4"/>`) : t)((t => o.augeAmber && !o.augeBlau ? t.replace(/#2e1a0e/g, "#a5701f") : t)(farbe(o.augeBlau ? K.augeBlau : K.auge).replace("r15-ekp2-auge-3", uid + "-auge")))}${o.wimper ? farbe(K.wimper) : ""}</g>` +
    (o.statisch && !o.augenZu ? "" : `<g opacity="${o.augenZu ? 1 : 0}">${blinkZu}${lidZu}</g>`) + `</g>`;
  const fell = F.fell.replace('transform="', `transform="${kmText(am)} `);
  // Maulfärbung und Kopfabzeichen liegen auf dem Fell, unter Schattierung und Linien (Reihenfolge wie in Domes Datei)
  // Abzeichen-Varianten (v434, Dome): „Name~Variante“ = Domes Form mit unregelmäßigem Rand (Turbulenz), z. B. schmaleBlesse~geschwungen
  const abzSVG = a => { const [k, v] = a.split("~"), A = ABZ_VARIANTE[k + "~" + v], basis = F.abz && F.abz[k]; if (!basis) return ""; if (!A) return basis;
    const fid = `__U__rv${k}`; return `<filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="${A.freq}" numOctaves="2" seed="${A.seed}"/><feDisplacementMap in="SourceGraphic" scale="${A.scale}"/></filter><g filter="url(#${fid})">${basis}</g>`; };
  const spl = o.splKopf && o.splKopf.d ? '<path d="' + o.splKopf.d + '" fill="__WEISS__" fill-rule="evenodd"/>' : "";
  const maulWeich = t => t.replace(/<filter([^>]*?) x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*">\s*<feGaussianBlur stdDeviation="0\.91"/g, '<filter$1 x="-0.3" y="-0.3" width="1.6" height="1.6"><feGaussianBlur stdDeviation="MAULW"').replace(/MAULW/g, MAUL_WEICH);   /* 20.12.2026 (Dome Nr. 10/14): Maulfärbung mit weichem Rand statt harter Kante */
  const zeichen = (o.maul && F.maul && F.maul[o.maul] && !spl ? maulWeich(F.maul[o.maul]) : "") + (o.abz || []).map(abzSVG).join("") + spl + (spl && ROSA_HAUT.an ? kopfRosaHaut(F, o.splKopf.d) : "");
  const zeichenSVG = zeichen ? `<defs>${farbe(kopfDefs(zeichen))}</defs><g clip-path="url(#${uid}-fell)"><g transform="${kmText(am)}">${farbe(zeichen)}</g></g>` : "";
  // v952 (Dome 8.11.): bei Rußfarben (Dunkelbrauner, Dunkelfuchs, Rußfalbe …) liegt der Rußanflug in der Schattierung – er färbte Blesse/Stern grau-braun. Dann kommen die Abzeichen über die Schattierung (o.abzUeber), sonst wie bisher darunter.
  return ohr("R") + farbe(fell) + `<clipPath id="${uid}-fell">${fell}</clipPath>` +
    (o.abzUeber ? "" : zeichenSVG) +
    (o.augenRing ? `<filter id="${uid}-ar" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter><g clip-path="url(#${uid}-fell)"><g transform="${kmText(am)}"><ellipse cx="${ac.x}" cy="${ac.y}" rx="62" ry="50" fill="${o.augenRing.farbe}" opacity="${(0.25 + 0.3 * o.augenRing.st).toFixed(2)}" filter="url(#${uid}-ar)"/></g></g>` : "") +   // v447: dunkle Haut ums Auge beim Schimmel
    (ALTERS_ZEICHEN[o.alter] ? `<g clip-path="url(#${uid}-fell)"><g transform="${kmText(am)}"><g transform="matrix(${altersZeichenMatrix()})">${ALTERS_ZEICHEN[o.alter].replaceAll("__INK__", ink).replaceAll("__ID__", uid)}</g></g></g>` : "") +   // v468
    (o.lpHaut ? `<g clip-path="url(#${uid}-fell)"><g transform="${kmText(am)}">${lpHautSVG(K, o.seed, o.kroeteHell)}</g></g>` : "") +
    (o.schattierung ? `<g clip-path="url(#${uid}-fell)">${o.schattierung}</g>` : "") +
    (o.abzUeber ? zeichenSVG : "") +
    (o.uebMaske && !o.ohneUeb ? `<mask id="${uid}-um" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="12000" height="12000">${o.uebMaske}</mask><g mask="url(#${uid}-um)"><g transform="${kmText(am)}">${farbe((F.svg.match(/<path[^>]*class="ueb"[^>]*>(<\/path>)?/g) || []).join(""))}</g></g>` : "") +
    `<g transform="${kmText(am)}">${farbe(o.ohneUeb || o.uebMaske ? F.svg.replaceAll('class="ueb"', 'class="ueb" display="none"') : F.svg)}</g>` + (o.ohrLAussen ? ((o.ohrLAussen.svg = ohr("L")), "") : ohr("L")) + auge;   // v463 (Dome): Tekkiner ohne Schopf-Mähne-Übergang
}
// v468 (Dome): Alterszeichen wie bei den alten Köpfen (bis v423) – graue Haare ums Auge (Maulfleck wirkte komisch – raus, Dome), eingefallene Augengrube, Tränenrinne, Falte am Nasenrücken.
// Aus den alten Koordinaten (Auge 68,96/77,85 · Nase 19,85/127,82) per Ähnlichkeitsabbildung auf Domes Kopf übertragen. Platzhalter, bis Dome die Ebenen zeichnet (BEI-INKSCAPE-BEARBEITEN.md).
const ALTERS_ZEICHEN = {
  reif: `<filter id="__ID__-az" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter><g fill="#d8d3ca" opacity=".3" filter="url(#__ID__-az)"><ellipse cx="68.96" cy="77.85" rx="7" ry="5.5"/></g><path fill="none" stroke="__INK__" stroke-width="1.2" stroke-linecap="round" opacity=".55" d="M61.31 63.25 C65.25 59.20 73.04 58.03 79.00 63.00"/>`,
  senior: `<filter id="__ID__-az" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.8"/></filter><g fill="#d8d3ca" opacity=".5" filter="url(#__ID__-az)"><ellipse cx="68.98" cy="77.87" rx="9" ry="7"/></g>` +
    `<path fill="none" stroke="__INK__" stroke-width="1.5" stroke-linecap="round" d="M60.79 64.62 C64.76 58.60 74.07 57.06 80.01 63.01"/><path fill="none" stroke="__INK__" stroke-width="1.2" stroke-linecap="round" opacity=".7" d="M61.88 88.24 C68.16 92.44 76.70 92.69 83.00 88.81"/>` +
    `<path fill="none" stroke="__INK__" stroke-width="1.2" stroke-linecap="round" opacity=".6" d="M51.54 96.59 C53.44 104.77 51.28 110.95 47.09 117.17"/>` };
function altersZeichenMatrix() {
  const K = KOPF_NEU, A0 = { x: 68.96, y: 77.85 }, N0 = { x: 19.85, y: 127.82 }, A1 = K.augeMitte, N1 = K.nase;
  const v0 = { x: N0.x - A0.x, y: N0.y - A0.y }, v1 = { x: N1.x - A1.x, y: N1.y - A1.y }, s = Math.hypot(v1.x, v1.y) / Math.hypot(v0.x, v0.y) * .82, w = Math.atan2(v1.y, v1.x) - Math.atan2(v0.y, v0.x) - .12;
  const a = s * Math.cos(w), b = s * Math.sin(w);   // .82 / −0,12: Domes Kopf ist länger und steiler – Merkpunkte bleiben am Auge, Maulfleck auf dem Nasenrücken
  return [a, b, -b, a, A1.x - (a * A0.x - b * A0.y), A1.y - (b * A0.x + a * A0.y)].map(x => x.toFixed(4)).join(" ");
}
// v441 Leopard-Komplex: weiße Lederhaut im Augenwinkel (wie beim Menschen) und gefleckte rosa Haut um Maul und Augen – in Koordinaten von Domes Kopf
function lpHautSVG(K, seed, hell) {   // hell: Krötenmaul auf heller Haut (Doppel-Cream) – dunkle Sprenkel auf rosa statt rosa Flecken auf dunkel
  const r = zufall((seed || "k") + "-lphaut"), N = K.nase, G = K.gap, A = K.augeMitte, ux = G.x - N.x, uy = G.y - N.y, l = Math.hypot(ux, uy), nx = -uy / l, ny = ux / l;
  let s = "";
  for (let i = 0; i < 26; i++) { const t = 0.02 + r() * 0.2, q = (r() - .5) * 150, x = N.x + ux * t + nx * q, y = N.y + uy * t + ny * q, rr = 5 + r() * 12;
    s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rr.toFixed(1)}" ry="${(rr * (0.6 + r() * 0.5)).toFixed(1)}" fill="${hell ? "#8d6b63" : "#d9a9a2"}" opacity="${(hell ? 0.35 + r() * 0.3 : 0.65 + r() * 0.3).toFixed(2)}"/>`; }
  for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, d = 42 + r() * 22, rr = 4 + r() * 7;
    s += `<ellipse cx="${(A.x + Math.cos(a) * d).toFixed(1)}" cy="${(A.y + Math.sin(a) * d * 0.8).toFixed(1)}" rx="${rr.toFixed(1)}" ry="${(rr * 0.75).toFixed(1)}" fill="${hell ? "#8d6b63" : "#d9a9a2"}" opacity="${hell ? ".4" : ".8"}"/>`; }
  return s; }
// nur die Verläufe/Filter, die die gewählten Abzeichen brauchen (mit ihren Verweisen)
let KOPF_DEFS = null;
function kopfDefs(svg) {
  if (!KOPF_DEFS) { KOPF_DEFS = {}; for (const m of KOPF_NEU.defs.matchAll(/<(linearGradient|radialGradient|filter)\b[^>]*\bid="__U__(d\d+)"[^>]*?(\/>|>[\s\S]*?<\/\1>)/g)) KOPF_DEFS[m[2]] = m[0]; }
  const da = new Set(), los = s => { for (const m of s.matchAll(/(?:url\(#|href="#)__U__(d\d+)/g)) if (!da.has(m[1]) && KOPF_DEFS[m[1]]) { da.add(m[1]); los(KOPF_DEFS[m[1]]); } };
  los(svg);
  return [...da].map(k => KOPF_DEFS[k]).join("");
}
// Kehlpunkt (Anschluss an den Hals) des neuen Kopfs, mit Altersstauchung
function kopfNeuKehle(key, alter) { const K = KOPF_NEU, F = K.formen[key] || K.formen.gerade; return kmPunkt(kopfAlterMatrix(alter), K.kap[F.kap]); }
// Schopf aus Domes Datei (kurz, mittel, lang, extralang) – mit Aalstrich (aal = Farbe des Aalstrichs) bei allen Falben (Etappe 3, v433)
function schopfNeuSVG(variante, farbe, aal, ink, alter) {
  const s = KOPF_NEU.schoepfe[variante]; if (!s) return "";
  return `<g transform="${kmText(kopfAlterMatrix(alter))}">${s.replaceAll("__MAEHNE__", farbe).replaceAll("__AAL__", aal || farbe).replaceAll("#090609", ink)}</g>`;
}

// Natürliche Mähnenlänge der Rasse
function naturMaehne(rasseId) {
  const k = rasseById(rasseId).k;
  if (k.mane === "fjord") return "steh";
  if (k.mane === "kurz") return "kurz";
  return k.maneLen >= 0.2 ? "lang" : "mittel";
}
const MAEHNEN = [["steh", "Stehmähne"], ["kurz", "Kurze Mähne"], ["mittel", "Mittlere Mähne"], ["lang", "Lange Mähne"], ["extralang", "Extra lange Mähne"]];
// Schopf: eigene Länge, wächst wie die Mähne
const SCHOEPFE = [["kurz", "Kurzer Schopf"], ["mittel", "Mittlerer Schopf"], ["lang", "Langer Schopf"], ["extralang", "Extra langer Schopf"]];
function naturSchopf(rasseId) {
  const f = rasseById(rasseId).k.fore;
  return f < 0.25 ? null : f < 0.45 ? "kurz" : f < 0.75 ? "mittel" : f < 1 ? "lang" : "extralang";
}

// =====================================================================
//  Namen und Fremdblut (Stammbaum selbst entsteht in index.html)
// =====================================================================
const FREMDBLUT = { poa: "appaloosa",  mustang: "quarter",  tennessee: "standardbred", foxtrotter: "quarter", morgan: "araber",  reitpony: "araber", orlow: "standardbred", lusitano: "araber", selle: "vollblut", kwpn: "vollblut",
  traber: "standardbred", franztraber: "standardbred", standardbred: "vollblut",
  araber: "vollblut", partbred: "araber", partbredde: "araber", edelblutpferd: "araber", araberpinto: "araber", scheckaraber: "araber", friese: "andalusier", marwari: "araber", fjord: "haflinger", haflinger: "araber", edelhaflinger: "araber", araberhaflinger: "araber",
  shetty: "isi", shire: "tinker", andalusier: "araber", lipizzaner: "andalusier", vollblut: "araber",
  quarter: "vollblut", hannoveraner: "vollblut", holsteiner: "vollblut", oldenburger: "vollblut", isi: "fjord", tinker: "shire", tekke: "araber",
  sportpferd: "vollblut", westfale: "vollblut", connemara: "vollblut", welshpony: "araber", welsha: "araber", welshc: "araber",
  trakehner: "vollblut", welshcob: "araber", clydesdale: "shire", fell: "dales", dales: "fell", angloaraber: "vollblut", shagya: "araber",
  appaloosa: "quarter", knabstrupper: "trakehner", paint: "quarter", noriker: "haflinger", rdk: "noriker", lewitzer: "araber", barockpinto: "friese",
};
const FARBBESCHREIBUNG = {
  schimmel: "Weißes Fell – Schimmel werden dunkel geboren und hellen mit dem Alter auf.",
  grauschimmel: "Rappe mit Schimmel-Gen auf dem Weg zum weißen Schimmel: immer mehr weiße Haare im schwarzen Fell.",
  braunschimmel: "Brauner mit Schimmel-Gen auf dem Weg zum weißen Schimmel – die schwarzen Beine und das Langhaar hellen mit auf.",
  fuchsschimmel: "Fuchs mit Schimmel-Gen: rötlich-graues Fell, wird mit den Jahren weiß. Nicht zu verwechseln mit dem Rotschimmel (Roan).",
  fliegenschimmel: "Spätphase mancher Schimmel: im weißen Fell erscheinen wieder kleine farbige Sprenkel – meist ab etwa 8–15 Jahren.",
  apfelschimmel: "Grauschimmel mit hellen, runden Flecken (Äpfeln) im Fell.",
  rappe: "Schwarzes Fell, schwarze Mähne und schwarzer Schweif. Sommerrappen sind im Sommerfell tiefschwarz und im Winterfell ausgeblichen, Winterrappen sind nur im Winterfell richtig schwarz und bleichen im Sommer in der Sonne rostbraun aus.",
  brauner: "Braunes Fell mit schwarzer Mähne, schwarzem Schweif und dunklen Beinen.",
  dunkelbrauner: "Brauner mit Rußung (vererbte Anlage, kein Gen): Kopf, Hals, Rücken und Kruppe dunkel überhaucht, Bauch und Flanke heller – mit Metallglanz (Achal-Tekkiner) wirkt der Körper goldbraun.",
  fuchs: "Rotbraunes Fell, Mähne und Schweif gleichfarbig.",
  dfuchs: "Dunkler, schokoladen- bis leberbrauner Fuchs mit gleichfarbiger oder dunklerer Mähne (Sooty-Gen) – sehr dunkle heißen auch Kohlfuchs.",
  hellfuchs: "Fuchs mit heller Flachsmähne – typisch Haflinger.",
  goldchampagne: "Champagne auf Fuchs: goldenes Fell mit Metallschimmer, Mähne meist elfenbeinfarben, rosa-lila gesprenkelte Haut um Augen und Maul, bernsteinfarbene Augen.",
  amberchampagne: "Champagne auf Brauner: goldbraunes Fell, Mähne, Schweif und Beine taupe (graubraun) statt schwarz, gesprenkelte Haut, helle Augen.",
  sablechampagne: "Champagne auf Schwarzbraun: dunkles Braun bis Schokolade mit taupefarbener Mähne, gesprenkelte Haut, helle Augen.",
  classicchampagne: "Champagne auf Rappe: taupe bis lila-grau mit Metallschimmer, Mähne etwas dunkler, gesprenkelte Haut, bernsteinfarbene Augen.",
  ivorychampagne: "Champagne und Cream zusammen: sehr hell elfenbeinfarben, gesprenkelte rosa Haut, helle Augen.",
  sandfuchs: "Heller, sandfarbener Fuchs (Sandy Chestnut) – Mähne und Schweif gleichfarbig oder etwas heller, nicht weiß. Wie hell ein Fuchs ist, wird über mehrere Gene vererbt.",
  dunkelfuchs: "Dunkler, schokoladiger Fuchs mit Flachsmähne.",
  palomino: "Goldgelbes Fell mit weißer Mähne (Fuchs + ein Cream-Gen).",
  isabell: "Cremefarben mit rosa Haut und blauen Augen (doppeltes Cream-Gen auf Fuchs, englisch Cremello): Mähne, Schweif und Beine so hell wie der Körper.",
  perlino: "Doppeltes Cream-Gen auf Brauner (englisch Perlino): cremefarben mit rosa Haut und blauen Augen, aber Mähne, Schweif und Beine einen Ton dunkler und rötlich-sandfarben.",
  silverbay: "Silber-Gen (Z) auf Brauner (englisch Silver Bay): der Körper bleibt rotbraun, Mähne und Schweif werden flachsig bis silbern, die Beine silbrig-schokoladenbraun.",
  buckskin: "Gelbbraunes Fell mit schwarzen Beinen und schwarzer Mähne.",
  russbuckskin: "Buckskin mit Rußung (vererbte Anlage, kein Gen; deutsch etwa „rußiger Buckskin“): Kopf und Hals dunkel überhaucht, Körper hell gelblich bis silbrig, schwarze Beine und Mähne. Beim Achal-Tekkiner mit Glanz „Gold-Sooty-Buckskin“.",
  braunfalbe: "Falbfarben mit Aalstrich und dunklen Beinen.",
  rotfalbe: "Falbe auf Fuchsbasis, rötlicher Aalstrich.",
  mausfalbe: "Mausgraues Fell mit dunklem Kopf, Beinen und Aalstrich (Grullo).",
  weissfalbe: "Braunfalbe (englisch Dunskin) mit einem Cream-Gen – sehr helles, fast weißes Fell, helle Mähne mit dunklem Aalstrich. Beim Fjordpferd heißt sie Weißfalbe (ulsblakk).",
  gelbfalbe: "Rotfalbe (englisch Dunalino) mit einem Cream-Gen – hell gelbliches Fell, helle Mähne, rötlicher Aalstrich. Beim Fjordpferd heißt sie Gelbfalbe (gulblakk) und ist sehr selten.",
  smokygrulla: "Smoky Grulla: Mausfalbe mit einem Cream-Gen – heller, sandig-grauer Körper, dunkler Kopf, schwarze Mähne und Beine, Aalstrich.",
  windfarben: "Dunkles Fell mit heller, silbriger Mähne (Silber-Gen auf Rappe, englisch Silver Dapple / Chocolate).",
  mushroom: "Sepia-Fell (rauchiges Braun) mit heller Flachsmähne – Mushroom-Gen, beim Shetlandpony.",
  mushbrauner: "Brauner mit sepiafarbenem Körper, aber schwarzer Mähne, Schweif und Beinen (Mushroom-Gen auf Braun).",
  apricot: "Einheitlich blasses Apricot mit rosa Haut (Pearl-Gen reinerbig auf Fuchs).",
  rappschecke: "Schwarz-weiß gescheckt (Tobiano).",
  braunschecke: "Braun-weiß gescheckt.",
  fuchsschecke: "Fuchsfarben-weiß gescheckt.",
  blueroan: "Schwarzes Fell mit eingestreuten weißen Haaren, wirkt bläulich.",
  hellbrauner: "Heller, rötlich-goldener Brauner mit schwarzen Beinen, Mähne und Schweif. Wie hell ein Brauner ist, wird über mehrere Gene vererbt.",
  schwarzbrauner: "Fast schwarzer Brauner – erkennbar am helleren, rötlichen „Kupfermaul“, kupferfarbenen Haaren um die Augen, in den Flanken und hinter dem Ellbogen (Agouti-Variante At).",
  lethalwhite: "Fast ganz weißes Fohlen mit rosa Haut von zwei Overo-Eltern (O/O). Ihm fehlen Nervenzellen im Darm – es stirbt in den ersten Lebenstagen (Lethal-White-Overo-Syndrom).",
  sa_brauner: "Sabino: viel unregelmäßiges Weiß – breite Blesse, hohe weiße Beine, weiße Flecken am Bauch mit gesprenkeltem Rand. Typisch für Clydesdales (Gen Sb).",
  sw_brauner: "Splashed White: das Weiß kommt von unten und vom Kopf – sehr breite Blesse oder ganz weißer Kopf, meist blaue Augen, hohe weiße Beine und weißer Bauch; die Farbe bleibt oben an Hals, Rücken und Kruppe, mit glattem, klarem Rand. Je nach Ausprägung von wenig Weiß bis fast ganz weiß. Dominant (Gen SW), v. a. bei Quarter, Welsh, Islandpferd und Shetty. Manche Splash-Pferde sind taub.",
  ov_brauner: "Overo (Frame): waagerecht gezackte weiße Flecken an Seite und Hals, die den Rücken nie kreuzen. Beine meist farbig, oft viel Weiß im Gesicht. Zwei Overo-Eltern können ein tödliches Lethal-White-Fohlen bekommen.",
  tv_fuchs: "Tovero: Tobiano und Overo zusammen – fast ganz weiß, Farbe meist nur noch an Ohren und Kopf („Medicine Hat“), an der Brust und an der Flanke.",
  tg_brauner: "Tigerschecke (Leopard): weißes Fell mit farbigen Punkten am ganzen Körper. Gen Lp mischerbig + Muster-Gen PATN1.",
  fs_rappe: "Wenigpunkt-Tiger (Fewspot): fast ganz weiß mit nur wenigen Punkten – reinerbiger Tiger (Lp/Lp). Lp/Lp-Pferde sind nachtblind (CSNB).",
  sb_rappe: "Schabrackentiger: weiße „Decke“ über Kruppe und Hüfte mit farbigen Punkten. Gen Lp ohne PATN1.",
  sk_brauner: "Schabracke ohne Punkte (Snowcap): weiße Decke ohne Punkte – reinerbiger Tiger (Lp/Lp) ohne PATN1. Lp/Lp-Pferde sind nachtblind (CSNB).",
  bayroan: "Roan auf Brauner: weiße Haare im braunen Fell, Kopf, Mähne, Schweif und Beine bleiben dunkel – hellt nicht auf.",
  rotschimmel: "Roan auf Fuchs (Red Roan): schon bei der Geburt weiße Stichelhaare im roten Fell – hellt nicht auf. Nicht zu verwechseln mit einem Fuchs, der zum Schimmel wird.",
};
// Scheckungs-Beispiele für das Lexikon
["ov_brauner", "tv_fuchs", "tg_brauner", "fs_rappe", "sb_rappe", "sk_brauner", "sa_brauner", "sw_brauner"].forEach(id => FARBEN[id]);

// ---------- v405 (Dome): realistischere Pferdenamen – Freizeitpferde einfach, Zuchtpferde besonders (je Rasse), mehr Abwechslung ----------
const NAMEN_HOBBY = {
  Stute: ["Bella", "Luna", "Fee", "Lotte", "Fanny", "Paula", "Kira", "Nala", "Stella", "Lissy", "Mia", "Emma", "Flocke", "Schneeflocke", "Pünktchen", "Krümel", "Biene", "Lilly", "Susi", "Molly", "Daisy", "Ronja", "Lady", "Cindy", "Maja", "Hexe", "Wilma", "Elfe", "Jule", "Gina", "Sternchen", "Mausi", "Toffee", "Cookie", "Lucy", "Tessa", "Leni", "Frieda", "Rosi", "Fritzi", "Polly", "Wendy", "Zora", "Kiki", "Sunny", "Peggy", "Lena", "Amy", "Holly", "Nessie", "Chiara", "Smilla", "Mona", "Uschi", "Hanni", "Nanni", "Bonnie", "Dolly", "Lupina", "Feline"],
  Mann: ["Max", "Moritz", "Jonny", "Charly", "Fritz", "Sammy", "Benny", "Lucky", "Pepe", "Bruno", "Oskar", "Theo", "Emil", "Felix", "Paul", "Anton", "Balou", "Rocky", "Blacky", "Flash", "Snoopy", "Bambi", "Tommy", "Willi", "Leo", "Tobi", "Pablo", "Joker", "Merlin", "Sunny", "Teddy", "Krümel", "Fips", "Jacky", "Ronny", "Hansi", "Fred", "Louis", "Elvis", "Simba", "Nemo", "Pünktchen", "Dakota", "Cooper", "Milo", "Ole", "Bob", "Jimmy", "Cäsar", "Rudi", "Pumuckl", "Tinto", "Speedy", "Frodo", "Rambo", "Gandalf", "Picasso", "Shadow", "Lasse", "Bento"],
};
// Zuchtnamen nach Rassengruppe: [Stuten, Hengste] – teils mit Vorsilbe (Sir, Donna …) zusammengesetzt
const ZUCHT_GRUPPE = { mustang: "mustang",  tennessee: "walker", foxtrotter: "foxtrott", morgan: "morgan",  reitpony: "warm", orlow: "orlow", lusitano: "portugiesisch", selle: "warm", kwpn: "warm", traber: "traber", standardbred: "traber", franztraber: "franztraber", hannoveraner: "warm", holsteiner: "warm", oldenburger: "warm", trakehner: "warm", lipizzaner: "barock", andalusier: "spanisch", araber: "araber", partbred: "warm", partbredde: "araber", edelblutpferd: "warm", araberpinto: "araber", scheckaraber: "araber", angloaraber: "araber", shagya: "araber", tekke: "tekke", marwari: "marwari", vollblut: "vollblut", poa: "western", appaloosa: "western", paint: "western", knabstrupper: "knab", noriker: "noriker", rdk: "rdk", lewitzer: "pony", barockpinto: "friese",
  quarter: "western", isi: "isi", friese: "friese", haflinger: "haflinger", edelhaflinger: "haflinger", araberhaflinger: "haflinger", fjord: "fjord", shetty: "pony", welshcob: "welsh", fell: "britpony", dales: "britpony", shire: "britkalt", clydesdale: "britkalt", tinker: "tinker", sportpferd: "warm", westfale: "warm", connemara: "connemara", welshpony: "welsh", welsha: "welsh", welshc: "welsh" };
const ZUCHT_NAMEN = { 
  mustang: { S: ["Mesteña", "Steens Rose", "Sage Lady", "Prairie Wind", "Wild Rose", "Desert Star", "Cheyenne", "Dakota Moon"], H: ["Mesteño", "Steens Kiger", "Pryor Cloud", "High Desert", "Rio Grullo", "Thunder Ridge", "Lone Wolf", "Sundance"] },  
  walker: { S: ["Southern Belle", "Midnight Lady", "Merry Magnolia", "Sweet Tennessee", "Delight’s Honey", "Dixie Rose", "Moonshine Molly", "Shaker’s Gal"], H: ["Midnight Shadow", "Rebel Pride", "Sundown Allen", "Generator’s Son", "Old Hickory", "Tennessee Gold", "Shelbyville Star", "Dixie Thunder"] },
  foxtrott: { S: ["Ozark Lady", "Missouri Rose", "Golden Traveler", "Dogwood Daisy", "Honey Creek", "Sugar Maple", "Prairie Belle"], H: ["Ozark Traveler", "Missouri Zane", "Golden Ranger", "Cotton Creek", "Red River Rex", "Black Diamond Jim", "Trail Boss"] },
  morgan: { S: ["Vermont Lady", "Green Mountain Rose", "Maple Grace", "Dorset Belle", "Autumn Glory", "Liberty Bell", "Champlain Star"], H: ["Green Mountain Hawk", "Vermont Patriot", "Lippitt Ranger", "Champlain Hero", "Maple Ridge Major", "Stormy Justice", "Woodstock King"] }, 
  portugiesisch: { S: ["Fada", "Estrela", "Saudade", "Aurora", "Beleza", "Dama", "Alegria", "Esperança", "Ginja", "Marquesa", "Tejo", "Lusa", "Maré", "Oliveira", "Safira"], H: ["Fidalgo", "Novilheiro", "Xaquiro", "Hostil", "Rubi", "Altivo", "Valente", "Cavaleiro", "Bravio", "Oxalá", "Tufão", "Sultão", "Lusitano", "Dragão", "Fenómeno"] },
  traber: { S: ["Speedy Girl", "Abbelena", "Tiffany Diamant", "Queen of Speed", "Bella Trotter", "Lady Express", "Sunny Hanover", "Miss Lindy"], H: ["Express Boy", "Speedy Lindy", "Diamant Hanover", "Victory Wind", "Ready Cash", "Turbo Star", "Super Trotter", "Flash Boko"], von: ["Hanover", "Boko", "Diamant", "As", "Bi"] },   // Traber: oft Zuchtname angehängt (selbst gesetzt)
  orlow: { S: ["Gimnastka", "Zadumka", "Doha", "Genetika", "Akustika", "Bylaja Metschta", "Kruschewniza", "Swesdotschka"], H: ["Pion", "Kwadrat", "Ulow", "Pilot", "Woin", "Weter", "Barchuk", "Otboi", "Kowboi", "Turnir"] },
  franztraber: { S: ["Belle de Mai", "Jolie du Bocage", "Reine des Prés", "Fleur d'Écajeul", "Douce de Retz"], H: ["Roi du Vent", "Prince d'Écajeul", "Bold du Bocage", "Fakir de Retz", "Tonnerre des Prés"] },
  warm: { vorS: ["Donna", "Lady", "Fürstin", "Gräfin", "Bella", "Royal", "Miss", "Dame"], vorH: ["Sir", "Lord", "Fürst", "Don", "Grand", "Royal", "Baron", "Graf", "Prince", "Count"],
    S: ["Fleur", "Rubina", "Cassandra", "Florentine", "Valentina", "Diamanta", "Sambalina", "Sarabande", "Cornetta", "Quintana", "Bonita", "Esmeralda", "Galante", "Celeste", "Fiorella", "Anastasia", "Wolkenspiel", "Sonnenwende", "Herzdame", "Rondeau", "Belissima", "Dancing Queen", "Feine Dame", "Amour", "Fürstenliebe", "Laurentia", "Rivage", "Siena", "Vivaldi", "Weltschönheit"],
    H: ["Diamant", "Falkenstein", "Rubinstein", "Cornado", "Feuerglanz", "Valentino", "Silberstern", "Wolkenstürmer", "Bellini", "Cassius", "Lancelot", "Sandokan", "Quintus", "Romanov", "Florian", "Montana", "Brillant", "Escudo", "Dynamo", "Weltmeister", "Fürstenball", "Donnerwetter", "Sansibar", "Belvedere", "Quatermain", "Rockefeller", "Lord Byron", "Sorento", "Vivaldi", "Grafenstolz"] },
  barock: { S: ["Favory Bella", "Conversana Dora", "Neapolitana Sole", "Maestoso Mira", "Siglavy Flora", "Pluto Gaja", "Tulipa", "Allegra", "Bona Fortuna", "Capriola"], H: ["Favory Gratia", "Conversano Bona", "Neapolitano Dubovina", "Maestoso Calcedona", "Siglavy Allegra", "Pluto Theodorosta", "Favory Toscana", "Maestoso Mara", "Conversano Fantasia", "Pluto Bona"] },
  spanisch: { S: ["Esperanza", "Paloma", "Bonita", "Altiva", "Orgullosa", "Carmela", "Dulcinea", "Gitana", "Morena", "Estrella", "Luz del Sol", "Reina", "Bailaora", "Soledad", "Primavera"], H: ["Bailador", "Duende", "Fandango", "Valiente", "Gitano", "Hidalgo", "Faraón", "Orgulloso", "Lucero", "Embrujo", "Bravío", "Diamante", "Torero", "Majestuoso", "Relámpago"] },
  araber: { S: ["Jasira", "Nadira", "Samira", "Layla", "Zahra", "Shakira", "Malika", "Yasmina", "Farida", "Nur el Ain", "Bint Sahra", "Kalila", "Rahima", "Safiya", "Amani", "Dalia", "Ghazal", "Hayat", "Lulwa", "Bint Nadja"], H: ["Amir", "Shahin", "Kahil", "Raschid", "El Sharif", "Nazeer", "Bahri", "Jamil", "Malik", "Al Hadid", "Saladin", "Kasim", "Ibn Faris", "Tariq", "Zafir", "Khalid", "El Ghazi", "Mudir", "Ansata Amir", "Ibn Shahin"] },
  scheckaraber: { S: ["Jasira", "Nadira", "Samira", "Layla", "Zahra", "Shakira", "Malika", "Yasmina", "Farida", "Nur el Ain", "Bint Sahra", "Kalila", "Rahima", "Safiya", "Amani", "Dalia", "Ghazal", "Hayat", "Lulwa", "Bint Nadja"], H: ["Amir", "Shahin", "Kahil", "Raschid", "El Sharif", "Nazeer", "Bahri", "Jamil", "Malik", "Al Hadid", "Saladin", "Kasim", "Ibn Faris", "Tariq", "Zafir", "Khalid", "El Ghazi", "Mudir", "Ansata Amir", "Ibn Shahin"] },
  tekke: { S: ["Gulsara", "Ak-Dzhamal", "Altyn", "Gyzyl", "Aigul", "Dzhennet", "Gülbahar", "Maral"], H: ["Ak-Bars", "Gelishikli", "Absent", "Arslan", "Gyrat", "Dagestan", "Kaplan", "Altyn Ok"] },
  marwari: { S: ["Rani", "Chandni", "Moti", "Lakshmi", "Padmini", "Savitri", "Kesar", "Meera"], H: ["Raja", "Sultan", "Bhim", "Maharaj", "Shamsher", "Veer", "Ranjit", "Kesari"] },
  vollblut: { S: ["Lady Luck", "Sea Pearl", "Morning Glory", "Desert Rose", "Summer Melody", "Crown Jewel", "Silver Lining", "Moonlight Sonata", "Wild Orchid", "Golden Dawn", "Velvet Storm", "Queen of Hearts", "Starlight Express", "Ocean Pearl", "Royal Grace"], H: ["Silver Arrow", "Northern Star", "Midnight Express", "Golden Gate", "Royal Flight", "Storm Chaser", "Lucky Strike", "Wind of Fortune", "Highland Dream", "Dark Victory", "Spirit of Dawn", "Ocean Breeze", "Flying Dutchman", "Red Baron", "Thunder Bay"] },
  western: { a: ["Smart", "Shining", "Little", "Docs", "Hot", "Chics", "Gunners", "Wimpys", "Peppys", "Spooks", "Lenas", "Jacs", "Dun It", "Whizzen", "Starlights"], b: ["Spark", "Lena", "Jewel", "Gotta Gun", "Whiz", "Chex", "Jac", "Starlight", "Command", "Dun Lady", "Playboy", "Olena", "Sugar", "Badger", "Lil Chic"] },
  isi: { S: ["Hekla", "Freyja", "Sunna", "Perla", "Vaka", "Stjarna", "Drífa", "Gola", "Katla", "Hrefna", "Sóley", "Elding", "Gná", "Brynja", "Snót"], H: ["Fengur", "Hrímnir", "Glói", "Skuggi", "Blesi", "Gnýr", "Ljúfur", "Sleipnir", "Þokki", "Kjarni", "Hrafn", "Logi", "Ófeigur", "Gustur", "Sólon"], von: ["Hólum", "Stóra-Hofi", "Kirkjubæ", "Skarði", "Sauðárkróki", "Árbakka", "Feti", "Selfossi"] },
  friese: { S: ["Jildou", "Tjitske", "Doutzen", "Anneke", "Fokje", "Willemke", "Hiske", "Sjoukje", "Baukje", "Lutske"], H: ["Ytsen", "Tsjalle", "Hearke", "Wybe", "Feike", "Sjoerd", "Gerlof", "Tamme", "Bauke", "Jasper"], von: ["fan de Lijnbaan", "fan 'e Swette", "fan Hof Elsbeth", "fan Wiersma", "fan de Heide"] },
  haflinger: { S: ["Nanni", "Anni", "Bergrose", "Almrose", "Nelke", "Sissi", "Mariella", "Afra", "Stella", "Wildrose", "Edelweiß", "Bianca"], H: ["Nordstern", "Abendwind", "Stolzer Prinz", "Bergkönig", "Merano", "Nebos", "Winterzauber", "Afrikanus", "Starlight", "Bodo", "Waldläufer", "Almsturm"] }, edelhaflinger: { S: ["Nanni", "Anni", "Bergrose", "Almrose", "Nelke", "Sissi", "Mariella", "Afra", "Stella", "Wildrose", "Edelweiß", "Bianca"], H: ["Nordstern", "Abendwind", "Stolzer Prinz", "Bergkönig", "Merano", "Nebos", "Winterzauber", "Afrikanus", "Starlight", "Bodo", "Waldläufer", "Almsturm"] },
  fjord: { S: ["Sigrid", "Solveig", "Ingrid", "Kari", "Liv", "Ragna", "Tora", "Hedda"], H: ["Gjest", "Rolf", "Odin", "Torvald", "Haakon", "Bjørn", "Sverre", "Leiv"] },
  pony: { S: ["Tilly", "Pippa", "Moppel", "Trixi", "Fluffy", "Krümel", "Bonnie", "Wuschel"], H: ["Barnaby", "Pumpkin", "Muffin", "Nugget", "Biscuit", "Hamish", "Rascal", "Pebbles"] },
  welsh: { S: ["Rhiannon", "Gwen", "Seren", "Myfanwy", "Arwen", "Ceridwen", "Eirlys", "Megan"], H: ["Dafydd", "Bryn", "Dylan", "Glyndwr", "Rhys", "Taliesin", "Owain", "Emrys"], von: ["Llanarth", "Derwen", "Thorneyside", "Nebo", "Menai"] },
  connemara: { S: ["Maeve", "Aoife", "Siobhan", "Niamh", "Grainne", "Orla", "Roisin", "Saoirse"], H: ["Fintan", "Cormac", "Diarmuid", "Oisin", "Padraig", "Seamus", "Donal", "Eamon"], von: ["Clifden", "Letterfrack", "Roundstone", "Inagh"] },
  britpony: { S: ["Heather", "Bramble", "Moorland Rose", "Fern", "Lady Mary", "Primrose"], H: ["Laddie", "Highland Lad", "Moorland Prince", "Bracken", "Rowan", "Heathcliff"] },
  britkalt: { S: ["Duchess", "Bonnie", "Molly", "Maggie", "Lady Victoria", "Bluebell"], H: ["Duke", "Hercules", "Big Ben", "Prince Albert", "Clyde", "Sir Winston"] },
  tinker: { S: ["Maggie May", "Bonny", "Lucky Clover", "Molly Malone", "Shannon", "Kathleen"], H: ["Paddy", "Shamrock", "Mister Ben", "Seamus", "Finnegan", "Murphy"] },
  rdk: { S: ["Nele", "Talia", "Hanni", "Frieda", "Berta", "Emma", "Liesel", "Lotte", "Gerda", "Mimi"], H: ["Haaland", "Frodo", "Opalius", "Nino", "Nepomuk", "Nordlicht", "Caruso", "Flavio", "Loriot", "Hakon der Große"] },   /* Etappe C: Namen aus den Katalogen der NRW-Kaltblutkörung 2025, Hengstnamen beginnen mit dem Buchstaben der Linie */
  noriker: { S: ["Resi", "Vroni", "Liesl", "Burgl", "Zenzi", "Moni", "Gretl", "Steffi", "Wally", "Rosl"], H: ["Arno Vulkan", "Max Nero", "Sepp Diamant", "Franzl Elmar", "Toni Schaunitz", "Hias Vulkan", "Bertl Nero", "Lois Diamant", "Rupert Elmar", "Hansl Schaunitz"] },   // Hengste mit Linienname (Vulkan, Nero, Diamant, Elmar, Schaunitz)
  knab: { S: ["Frida", "Ingeborg", "Karen", "Sigrun", "Dagmar", "Mette", "Freja", "Astrid", "Tilde", "Ronja"], H: ["Valdemar", "Thor", "Frederik", "Knud", "Ragnar", "Mikkel", "Egil", "Sigurd", "Holger", "Leif"], von: ["fra Skovgaard", "fra Ryegaard", "fra Frederiksborg", "fra Knabstrup", "fra Mosegaard"] },
};
// art "zucht": besonderer Zuchtname je Rasse · "hobby": einfacher Rufname · r: Zufallsfunktion (sonst Math.random)
function pferdeName(g, rasse, art = "hobby", r = Math.random) {
  const pick = a => a[Math.floor(r() * a.length)], mann = g !== "Stute";
  if (art !== "zucht") return pick(mann ? NAMEN_HOBBY.Mann : NAMEN_HOBBY.Stute);
  const Z = ZUCHT_NAMEN[ZUCHT_GRUPPE[rasse] || "warm"];
  if (Z.a) return `${pick(Z.a)} ${pick(Z.b)}`;   // Western: z. B. „Smart Spark“
  const basis = pick(mann ? Z.H : Z.S);
  if (Z.von && r() < 0.6) return Z.von.length && (ZUCHT_GRUPPE[rasse] === "isi") ? `${basis} frá ${pick(Z.von)}` : ZUCHT_GRUPPE[rasse] === "welsh" ? `${pick(Z.von)} ${basis}` : `${basis} ${pick(Z.von)}`;
  if (Z.vorH && r() < 0.4) return `${pick(mann ? Z.vorH : Z.vorS)} ${basis}`;
  return basis;
}

/* ---------- Pferd von hinten (FZS, Dome 24.12.2026, Zeichnung abgenommen; Vorlage notizen/vorbilder/futterzustand/einbau/hinten.js) ---------- */
const hintenF = (fz, E, mu = 1, E2 = E) => {   /* E2 = gleiches Pferd mit dem Abzeichen des rechten Hinterbeins am nahen Bein (Splash: fernes Bein der Vorlage) */
  const br = 1 + (E.D - 45) * .004 + (E.w - 7.2) * .015 + (E.hq - 1) * .7, bl = E.Lg / 51, T = E.tail, bo = 65 + 55 * bl, F = { body: E.body, mane: T.col, bein: 1 + (E.w / 7.2 - 1) * 1.15, schweif: (T.duenn ? .62 : 1) * (4.2 + 1.5 * T.tv) };
  const hh = Math.min(mu, fz === 3 ? 1 : 2), HF = [0, 0, .55, 1, 1, .8, .3, 0, 0][fz - 1], MU = [-1, .25, 1][hh] * HF;
  const A = { 1: [2.4, 7.4, 10.8, 10.8, 17, 12.6, 19, 18, 16.4, 27, 16.2, 45, 11.8, 63], 3: [2.3, 4.6, 11.4, 7.2, 18.6, 10.2, 21, 16.6, 20.2, 28, 20.8, 45, 14, 64], 5: [2.2, 2.6, 12, 4, 19.8, 8, 23.6, 16, 25, 28, 24, 46, 16, 65], 7: [2.6, 2.2, 12, 3, 20.2, 7.4, 24.4, 15.6, 26, 27, 24.6, 46, 16.3, 65.2], 9: [3.6, 1.7, 12, 1.9, 20.9, 6.6, 26, 14.6, 27.7, 26.5, 25.4, 46, 16.7, 65.5] };
  const a = A[fz] || A[fz - 1].map((v, i) => (v + A[fz + 1][i]) / 2), [s0, s1, hx1, hy1, hx2, hy2, hx3, hy3, fx, fy, tx, ty, gx, gy] = a.map((v, i) => i > 3 && i % 2 === 0 ? v * (1 + MU * (MU < 0 ? .075 : .045)) : i === 3 || i === 5 ? v - MU * (MU < 0 ? 1.1 : .7) : v), sb = (x, y) => P(x * br, y), by = y => 65 + (y - 65) * bl;
  const lb = F.bein || 1, lgx = x => (8.5 + (lb - 1) * 1.2 + (x - 8.2) * lb) * br, lg = (x, y) => P(lgx(x), by(y));
  const re = [sb(5, s1), sb(hx1, hy1), sb(hx2, hy2), sb(hx3, hy3), sb(fx, fy), sb(tx, ty), sb(gx + (lb - 1) * 3, gy), lg(12.6, 79), lg(12.8, 86), lg(10.4, 94), lg(10.6, 106), lg(12.2, 111), lg(11.2, 115)];
  const kr = { 1: 47, 2: 50, 3: 53, 4: 56, 5: 59, 6: 62, 7: 66, 8: 71, 9: 77 }[fz], ix = [8, 7, 6, 5, 4, 3.4, 2.6, 1.8, 1.1][fz - 1] * br;
  const inn = [lg(5.2, 115), lg(4.6, 111), lg(5.8, 105), lg(5.6, 94), lg(5.4, 82), P(Math.max(ix, 4 * br), by(75)), P(ix * .75, kr)];
  const sp = p => P(-p.x, p.y), pts = [P(0, s0), ...re, ...inn, P(0, kr - 1.5), ...inn.slice().reverse().map(sp), ...re.slice().reverse().map(sp)];
  const d = glatt(pts), id = "h" + Math.random().toString(36).slice(2), INK = "#090609", hell = hexRgb(F.body).reduce((x, y) => x + y) / 3, sch = E.muster ? "#aeaaa7" : hell < 60 ? "#000000" : mix(F.body, "#000000", .32), li = mix(F.body, hell < 60 ? "#8a9bc0" : "#ffffff", .35);
  const st = (q, o, w = 1.5) => [q, q.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${-x},${y}`)].map(e => `<path d="${e}" fill="none" stroke="${hell < 60 ? "#7d869c" : INK}" stroke-width="${w}" stroke-linecap="round" opacity="${o}" vector-effect="non-scaling-stroke"/>`).join("");
  const el = (x, y, rx, ry, c, o) => [x, -x].map(v => `<ellipse cx="${v * br}" cy="${y}" rx="${rx * br}" ry="${ry}" fill="${c}" opacity="${o}"/>`).join("");
  const sy = (bo - s0) / -E.croupY, my = y => bo + y * sy, xs = E.L + .015 * E.H, kx = br * 25 / (.27 * E.L), hell0 = hell;
  /* Rumpf: die Seitenansicht von der Hüfte bis zum Schweif wird auf die halbe Breite gelegt, rechts gespiegelt; Beine: jedes Hinterbein aus der Seitenansicht (nah = links, fern = rechts) */
  const bk = 5.4 * br * F.bein / (.52 * E.w), spl = E.spl, rL = "matrix(" + [kx, 0, 0, sy, -xs * kx, bo] + ")", rR = "matrix(" + [-kx, 0, 0, sy, xs * kx, bo] + ")", bL = "matrix(" + [bk, 0, 0, sy, -lgx(8.6) - (E.hx - .04 * E.w) * bk, bo] + ")", bR = "matrix(" + [-bk, 0, 0, sy, lgx(8.6) + ((spl ? E.hx2 : E.hx) - .04 * E.w) * bk, bo] + ")", y1 = my(-.93 * E.Lg), y2 = my(-.8 * E.Lg), ohne = s => s.replace(/stroke="[^"]*" stroke-width="3\.6"/g, 'stroke="none"'), lage = (m, x, dy) => '<g transform="' + m + '">' + (dy < 0 ? '<use href="#' + id + x + '" y="' + dy + '"/>' : (dy > 4 ? [9, 6, 3] : []).map(q => '<use href="#' + id + x + '" y="' + q + '"/>').join("") + [-9, -7.5, -6, -4.5, -3, -1.5, 3].map(q => '<use href="#' + id + x + '" x="' + q + '"/>').join("")) + '<use href="#' + id + x + '"/></g>';
  const NS = 9, ya = my(-1.12 * E.Lg), yb = my(-.62 * E.Lg), gleit = (v, oben, unten, hx) => { let s = ""; const a0 = -v * kx, c0 = v * xs * kx, a1 = -v * bk, cU = v * (lgx(8.6) + (hx - .04 * E.w) * bk), c1 = v * (lgx(8.6) + (E.hx - .04 * E.w) * bk);
    for (let n = 0; n <= NS + 1; n++) { const t = Math.min(1, n / NS), u = t * t * (3 - 2 * t), o = n ? ya + (yb - ya) * (n - .5) / NS : -12, h = 180 - o, k = id + 's' + (v < 0 ? 'l' : 'r') + n;
      s += (n ? '<linearGradient id="' + k + 'g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + o + '" y2="' + (o + (yb - ya) / NS) + '"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="' + k + '" maskUnits="userSpaceOnUse" x="-60" y="' + o + '" width="120" height="' + h + '"><rect x="-60" y="' + o + '" width="120" height="' + h + '" fill="url(#' + k + 'g)"/></mask><g mask="url(#' + k + ')">' : '<g>') + lage("matrix(" + [a0 + (a1 - a0) * u, 0, 0, sy, n > NS ? cU : c0 + (c1 - c0) * u, bo] + ")", n > NS ? unten : oben, n > NS ? 5 : n ? 4 : -9) + '</g>'; }
    return s; };
  const FELLBILD = E.defs + (E2 === E ? '' : E2.defs) + '<defs><g id="' + id + 'n">' + ohne(E.nah) + '</g><g id="' + id + 'q">' + ohne(E2.nah) + '</g><g id="' + id + 'f">' + ohne(E.fern).split('#f1eee8').join('#fbfaf6') + '</g><linearGradient id="' + id + 'v" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + y1 + '" y2="' + y2 + '"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="-60" y="-10" width="120" height="160"><rect x="-60" y="-10" width="120" height="160" fill="url(#' + id + 'v)"/></mask><clipPath id="' + id + 'l"><rect x="-60" y="-10" width="60.2" height="160"/></clipPath><clipPath id="' + id + 'r"><rect x="0" y="-10" width="60" height="160"/></clipPath></defs>'
    + '<g clip-path="url(#' + id + 'l)">' + gleit(-1, 'n', 'n', E.hx) + '</g><g clip-path="url(#' + id + 'r)">' + gleit(1, 'q', spl ? 'f' : 'q', spl ? E.hx2 : E.hx) + '</g>'
    + (E.streif ? '<path d="M0,' + (s0 - 1) + 'L0,' + (s0 + 9) + '" stroke="' + E.streif + '" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>' : "");
  let g = `<defs><clipPath id="${id}"><path d="${d}"/></clipPath><filter id="${id}b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>`;
  g += `<path d="${d}" fill="${F.body}"/><g clip-path="url(#${id})">`;
  g += FELLBILD;
  if (E.wb) g += [-1, 1].map(v => `<rect x="${v * lgx(8.6) - 9}" y="${by(109)}" width="18" height="${by(120) - by(109)}" fill="#f7f5f1"/>`).join("");
  g += `<g filter="url(#${id}b)"${E.muster ? ' style="mix-blend-mode:multiply"' : ""}>`;
  const vorS = g.length;
  if (fz < 5) g += el(9.5, 24, 5, 11, sch, [.85, .65, .42, .18][fz - 1]) + el(4.5, 19, 2.6, 8, sch, [.95, .75, .45, .2][fz - 1]) + el(13, 52, 2.5, 8, sch, [.6, .45, .3, .12][fz - 1]);
  if (fz > 5) g += (E.muster ? '</g><g filter="url(#' + id + 'b)">' : '') + el([13, 13.5, 14, 15][fz - 6], 19, 8, 10, li, [.07, .1, .13, .16][fz - 6] * (hell < 60 ? .6 : 1)) + `<ellipse cx="0" cy="${s0 + 1}" rx="2.6" ry="${[2.5, 3.2, 4, 5][fz - 6]}" fill="${sch}" opacity="${[.2, .3, .42, .55][fz - 6]}"/>`;
  g += `</g>`;
  if (fz < 4) g += st(`M${hx2 * br - 5.5},${hy2 + 4.5}Q${hx2 * br - 1},${hy2 + .5} ${hx3 * br - 3},${hy3 + 1.5}`, [.6, .42, .24][fz - 1], 1.3) + st(`M${8 * br},${34}Q${12 * br},${32} ${13 * br},${37}`, [.55, .38, .2][fz - 1], 1.3);
  if (fz >= 5) g += st(`M${15 * br},${58}Q${17 * br},${50} ${19 * br},${43}`, .3, 1.2);
  if (MU < 0) g += `<g filter="url(#${id}b)"${E.muster ? ' style="mix-blend-mode:multiply"' : ""}>` + el(11, 25, 5, 13, sch, (hell < 60 ? .3 : .36) * -MU) + el(17, 40, 2.6, 9, sch, .24 * -MU) + `</g>` + st(`M${(hx2 - 6) * br},${hy2 + 3.5}Q${(hx2 - 1.5) * br},${hy2} ${(hx3 - 3) * br},${hy3 + .5}`, .3 * -MU, 1.2);
  if (MU > 0) g += `<g filter="url(#${id}b)">` + el(14.5, 25, 4.5, 11, li, (hell < 60 ? .22 : .38) * MU) + el(6.8, 34, 2.6, 13, li, (hell < 60 ? .16 : .3) * MU) + `</g>` + st(`M${8.6 * br},${s1 + 8}C${11.6 * br},${s1 + 18} ${12 * br},${40} ${9.6 * br},${55}`, .46 * MU, 1.2) + st(`M${(hx2 - 4) * br},${hy2 + 4}C${(hx3 - 3) * br},${hy3 + 5} ${(fx - 4.5) * br},${fy + 6} ${(tx - 6) * br},${ty + 6}`, .3 * MU, 1.1) + st(`M${lgx(8.6)},${by(71)}Q${lgx(9.8)},${by(77)} ${lgx(8.9)},${by(84)}`, .24 * MU, 1.1);
  if (fz > 7) g += st(`M${6.5 * br},${s1 + 8}Q${10.5 * br},${s1 + 8} ${12.5 * br},${s1 + 12}`, fz === 9 ? .32 : .18, 1.1);
  g += `</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  [-1, 1].forEach((v, i) => g += `<path d="M${v * lgx(5)},${by(114)}L${v * lgx(11.4)},${by(114)}L${v * lgx(12.9)},${by(120)}L${v * lgx(3.7)},${by(120)}Z" fill="${i && !spl ? E2.huf[0] : E.huf[i]}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`);
  const ts = s0 + (fz < 4 ? 3 : 5.5), w = F.schweif || 5.6, tb = Math.min(bo - 1.5, my(T.Y + T.tl)), l = tb - ts, sd = v => `C${v * 2.6},${ts + l * .1} ${v * w * .8},${ts + l * .22} ${v * w * .95},${ts + l * .5}C${v * w * 1.05},${ts + l * .7} ${v * w},${tb - 8} ${v * w * .92},${tb - 4}`;
  const tD = `M-1.9,${ts}Q0,${ts - 2.6} 1.9,${ts}${sd(1)}L${w * .62},${tb - 1.5}L${w * .4},${tb - 4.5}L${w * .05},${tb}L${-w * .3},${tb - 4}L${-w * .6},${tb - .8}L${-w * .92},${tb - 4.5}C${-w},${tb - 8} ${-w * 1.05},${ts + l * .7} ${-w * .95},${ts + l * .5}C${-w * .8},${ts + l * .22} -2.6,${ts + l * .1} -1.9,${ts}Z`;
  /* Schweif: Farben wie in der Seitenansicht (weiße Strähnen, dunkler Kern, helles Ende, Reif, Rabicano) */
  const SCHWEIF = () => { let z = 0; for (const c of E.seed + "schweif") z = (z * 31 + c.charCodeAt(0)) >>> 0; const r = () => (z = (z * 1664525 + 1013904223) >>> 0) / 4294967296, str = (v, bis, c, b, o = 1) => '<path d="M' + v * 1.3 + ',' + ts + 'C' + v * w * .8 + ',' + (ts + l * .25) + ' ' + v * w * 1.05 + ',' + (ts + l * .6) + ' ' + v * w * .9 + ',' + (ts + l * bis) + '" fill="none" stroke="' + c + '" stroke-width="' + b + '" stroke-linecap="round" opacity="' + o + '"/>'; let h = "";
    if (T.spl > 0) h += '<rect x="-30" y="' + (ts + l * T.spl) + '" width="60" height="200" fill="' + T.wsp + '"/>';
    if (T.weiss > 0) for (let i = 0; i < 9; i++) { const v = -.95 + i * .2375; if (r() < T.weiss) h += str(v, 1.05, T.wsp, w * (.17 + r() * .16)); }
    if (T.frost) for (const v of [-.8, -.35, .35, .8]) h += str(v, .34, T.frost, 1, .8);
    if (T.rabi != null) for (const v of [-.75, -.25, .25, .75]) h += str(v, .22, T.wsp, .9, .85);
    return h; };
  if (T.kern) F.saum = F.mane;
  g += `<clipPath id="${id}t"><path d="${tD}"/></clipPath><path d="${tD}" fill="${F.saum || F.mane}"/><g clip-path="url(#${id}t)">`;
  if (F.saum) g += `<path d="M0,${ts - 3}C1.2,${ts + l * .3} ${w * .1},${ts + l * .6} 0,${tb + 4}" fill="none" stroke="${T.kern || F.mane}" stroke-width="${w * .8}"/>`;
  const thell = hexRgb(F.mane).reduce((x, y) => x + y) / 3; g += [-.55, -.18, .24, .58].map((v, i) => `<path d="M${v * 1.6},${ts + l * [.2, .12, .16, .26][i]}Q${v * w * 1.1},${ts + l * .5} ${v * w},${tb - l * [.12, .3, .2, .34][i]}" fill="none" stroke="${thell < 60 && !F.saum ? "#6d7486" : INK}" stroke-width="1.1" stroke-linecap="round" opacity=".38" vector-effect="non-scaling-stroke"/>`).join("") + SCHWEIF() + "</g>";
  g += `<path d="${tD}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  return g;
};
/* Bild von hinten: gleiche Angaben wie zeichnePferd (kopfOpt), das rechte Hinterbein kommt aus einer zweiten Zeichnung mit dessen Abzeichen. Aufwendig, darum gemerkt (höchstens 24 Bilder). */
const HINTEN_MERK = new Map();
function pferdVonHinten(rasse, farbe, opt) {
  const k = rasse + "|" + farbe + "|" + JSON.stringify(opt), da = HINTEN_MERK.get(k); if (da) return da;
  const o = { ...opt, statisch: 1, hinten: 1, fz: opt.fz || 5 }, b = o.beinAbz || {}, A = zeichnePferd(rasse, farbe, o).fell, B = zeichnePferd(rasse, farbe, { ...o, beinAbz: { ...b, hn: b.hf } }).fell;
  const hoch = 65 + 55 * A.Lg / 51 + 6, r = { svg: hintenF(o.fz, A, o.hhS == null ? 1 : o.hhS, B), vb: "-42 -3 84 " + hoch.toFixed(1) };
  if (HINTEN_MERK.size >= 24) HINTEN_MERK.delete(HINTEN_MERK.keys().next().value);
  HINTEN_MERK.set(k, r); return r;
}
