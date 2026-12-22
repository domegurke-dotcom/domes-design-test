/* App-Funktionen des Motors (22.12.2026, Dome): Lernfragen beim Putzen und Fährte. Diese Datei liegt GLEICH in zuchtstall-app/motor/app/lernfragen.js (Aufruf ueber Motor.app()) und im 2D-Spiel unter lernfragen/regeln.js (Dome, Frage 225) – immer beide aendern.
   Beschluesse: notizen/ETAPPEN-OFFEN.md „Anbinden/Lernfragen, entschieden“ und Frage 39 (Fährte). Keine Vertrauensstrafe.
   spiel.lern = { richtig, serie, jz (letzte Pflichtrunde), f: { Frage-id: { r: Jz zuletzt gezaehlt, x: zuletzt falsch, g: zuletzt gestellt } }, geholt: [Stationen], gut: { stunde, messen, anfahrt, lehrgang } }
   Mengen und Serien-Regel selbst gesetzt. */
const LF = { runde: 2, serie: 5, ab: 50, alle: 10 };
const LF_STATION = {
  5:  { art: "fund", n: "Möhren und Äpfel", ico: "moehre", t: "2 kg Möhren und Äpfel", kg: { moehren: 2 } },
  10: { art: "fund", geheim: true, n: "Ein Sack Pellets", ico: "sack", t: "10 kg Pellets für die Futterkammer", kg: { kraftpellets: 10 } },
  15: { art: "wahl", n: "Such dir eins aus", ico: "paket", wahl: { shampoo: "Eine Flasche Pferdeshampoo", oel: "1 kg Öl fürs Futter", leckstein: "2 Salzlecksteine" } },
  20: { art: "kraul", geheim: true, n: "Lieblings-Kraulstelle", ico: "herz", t: "Du weißt jetzt, wo jedes deiner Pferde am liebsten gekrault wird" },
  30: { art: "gutschein", n: "Ein Gutschein nach Wahl", ico: "schein", wahl: { stunde: "Eine Reitstunde", messen: "Einmal Hufe messen", anfahrt: "Eine Anfahrt des Hufschmieds" } },
  40: { art: "fund", geheim: true, n: "Mineralfutter", ico: "sack", t: "5 kg Mineralfutter", kg: { mineral: 5 } },
  50: { art: "gutschein", n: "Ein Lehrgang", ico: "urkunde", wahl: { lehrgang: "Ein Lehrgang für dich oder einen Mitarbeiter" } } };
const LF_KLEIN = { art: "fund", n: "Kleiner Fund", ico: "moehre", t: "1 kg Möhren und Äpfel", kg: { moehren: 1 } };
const LF_GUT = { stunde: "Reitstunde", messen: "Hufe messen", anfahrt: "Anfahrt Hufschmied", lehrgang: "Lehrgang" };
const LF_KRAUL = { widerrist: "am Widerrist", hals: "am Hals", ruecken: "am Rücken", kruppe: "an der Kruppe" };
function lfDaten() { const L = spiel.lern = spiel.lern || {}; L.richtig = L.richtig || 0; L.serie = L.serie || 0; L.f = L.f || {}; L.geholt = L.geholt || []; L.gut = L.gut || {}; return L; }
function lfStationVon(n) { return LF_STATION[n] || (n > LF.ab && n % LF.alle === 0 ? LF_KLEIN : null); }
function lfStationen(L) { const z = Object.keys(LF_STATION).map(Number); for (let n = LF.ab + LF.alle; n <= Math.max(L.richtig, LF.ab) + LF.alle; n += LF.alle) z.push(n); return z; }
function lfStand() {
  const L = lfDaten();
  return { richtig: L.richtig, serie: L.serie, serieAb: LF.serie, pflicht: L.jz !== jzJetzt() && !spiel.tutorial, gut: Object.entries(L.gut).filter(([, z]) => z > 0).map(([k, z]) => ({ k, n: LF_GUT[k], z })),
    stationen: lfStationen(L).map((n) => { const S = lfStationVon(n), da = L.richtig >= n, zu = !!S.geheim && !da; return { n, da, geholt: L.geholt.includes(n), geheim: !!S.geheim, name: zu ? "Überraschung" : S.n, ico: zu ? "frage" : S.ico, text: zu ? "" : S.t || "", wahl: da && S.wahl ? S.wahl : null }; }) };
}
/* Auswahl: zuerst zuletzt falsch beantwortete, dann noch nie gestellte, dann am laengsten her; in dieser Jahreszeit schon gezaehlte Fragen nur, wenn nichts anderes uebrig ist */
function lfZiehen(ids, n, pflicht) {
  const L = lfDaten(), jz = jzJetzt(); if (pflicht) { L.jz = jz; speichern(); }
  const wert = (id) => { const f = L.f[id]; if (!f) return 1; if (f.r === jz) return 9; if (f.x != null && (f.r == null || f.x >= f.r)) return f.x === jz && f.g === spiel.tag ? 5 : 0; return 2 + 1 / (1 + jz - (f.r || 0)); };
  return ids.map((id) => [id, wert(id) + Math.random() * .3]).sort((a, b) => a[1] - b[1]).slice(0, n).map((x) => x[0]);
}
function lfAntwort(id, ok) {
  const L = lfDaten(), jz = jzJetzt(), f = L.f[id] = L.f[id] || {}; f.g = spiel.tag; let zaehlt = false;
  if (ok) { L.serie++; if (f.r !== jz) { f.r = jz; L.richtig++; zaehlt = true; } } else { f.x = jz; L.serie = 0; }
  try { prot("Lernfrage " + (ok ? "richtig" : "falsch"), { o: id }); } catch (e) { }
  speichern(); const S = zaehlt && lfStationVon(L.richtig); return { zaehlt, richtig: L.richtig, serie: L.serie, station: S ? { n: L.richtig, name: S.n } : null };
}
function lfHolen(n, wahl) {
  const L = lfDaten(), S = lfStationVon(+n); if (!S || L.richtig < +n) return { fehler: "Diese Station hast du noch nicht erreicht." }; if (L.geholt.includes(+n)) return { fehler: "Das hast du schon mitgenommen." };
  if (S.wahl && !S.wahl[wahl]) return { fehler: "Such dir erst etwas aus." };
  const F = futterkammer(), dop = L.serie >= LF.serie ? 2 : 1, rein = (k, m) => { F.lager[k] = Math.round(((F.lager[k] || 0) + m) * 100) / 100; }; let t = "", mal = false;
  if (S.art === "fund") { Object.entries(S.kg).forEach(([k, m]) => rein(k, m * dop)); t = S.t; mal = dop > 1; }
  else if (S.art === "wahl") { if (wahl === "shampoo") spiel.shampoo = (spiel.shampoo || 0) + WASCH.shampooN * dop; else rein(wahl, (wahl === "leckstein" ? 2 : 1) * dop); t = S.wahl[wahl]; mal = dop > 1; }
  else if (S.art === "kraul") { L.kraul = true; t = S.t; }
  else { L.gut[wahl] = (L.gut[wahl] || 0) + 1; t = "Gutschein: " + S.wahl[wahl] + ". Er wird beim nächsten Mal von selbst eingelöst"; }
  L.geholt.push(+n); try { prot("Fährte Station", { o: n }); } catch (e) { } speichern();
  return { ok: true, text: t + (mal ? " – doppelt, weil du " + L.serie + " Fragen hintereinander richtig hattest" : "") + "." };
}
/* Gutscheine: lfPreis zeigt den Preis, lfEin loest ein (der Admin zahlt nie, dort bleibt der Gutschein liegen) */
function lfPreis(art, betrag) { return !spiel.admin && (lfDaten().gut[art] || 0) > 0 && betrag > 0 ? 0 : betrag; }
function lfEin(art, betrag) { if (lfPreis(art, betrag) === betrag) return betrag; lfDaten().gut[art]--; try { prot("Gutschein " + LF_GUT[art], {}); } catch (e) { } return 0; }
function lfZurueck(art) { const L = lfDaten(); L.gut[art] = (L.gut[art] || 0) + 1; }
/* Lieblings-Kraulstelle: fest je Pferd (aus der id), bekannt ab Station 20; dort streicheln: einmal am Tag Vertrauen +0,2 zusaetzlich */
function lfKraulStelle(p) { let h = 7; for (const c of String(p.id || p.name)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return Object.keys(LF_KRAUL)[h % 4]; }
function lfKraul(i) { const p = spiel.boxen[+i] && spiel.boxen[+i].pferd; if (!p || !lfDaten().kraul) return null; const k = lfKraulStelle(p); return { k, t: LF_KRAUL[k] }; }
function lfKraulen(i, stelle) { const p = spiel.boxen[+i] && spiel.boxen[+i].pferd, K = lfKraul(i); if (!K || K.k !== stelle || p.kraulTag === spiel.tag) return false; p.kraulTag = spiel.tag; if (p.werte && p.werte.ist) p.werte.ist.vertrauen = Math.min(100, Math.round(((p.werte.ist.vertrauen || 0) + .2) * 100) / 100); speichern(); return true; }
