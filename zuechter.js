/* ===== Andere Züchter (Eigene Rasse, Etappe E4, 26.12.2026) =====
   Auftrag: notizen/plaene/PLAN-EIGENE-RASSE.md, Etappe E4. Datei liegt GLEICH im 2D-Ordner und in zuchtstall-app/motor (immer beide ändern). Braucht eigenrasse.js und meinerasse.js.
   Ab dem dritten passenden Fohlen meldet sich ein Züchter per Brief, höchstens einer je Jahr, höchstens drei. Sagt der Spieler Ja, bringt er 2 bis 4 passende Pferde mit, züchtet selbst weiter und bietet seinen Hengst zum Decken an.
   Seine Pferde stehen nie im Stall des Spielers, nur in V (Eintrag in spiel.eigeneRassen):
   V.zuechter = [{ id, n, ort, seit, pferde: [Pferd], h: Id des Hengsts }] · V.zAngebot = { id, n, ort, tag, pferde, h } (offene Anfrage) · V.zGut = [Lebensnummern passender eigener Fohlen] · V.zNr = [Lebensnummern aller Pferde anderer Züchter, auch früherer] · V.zJahr = Jahr der letzten Anfrage · V.zZucht = Jahr des letzten Nachwuchses · V.zAb = Tag, seit dem genug Fohlen passen.
   Zählen: Die Pferde zählen zu den 12 und zu den 3 Hengsten, aber nie als „selbst gezüchtet“ und nie für die Fohlen der drei Generationen. Alle Zahlen selbst gesetzt, wo der Plan nichts anderes sagt. */
const MRZ = { ab: 3, max: 3, chance: .35, jeErfolg: .06, erfolgMax: 6, sicherJz: 4, frist: 4, voll: 6, alt: 18, taxe: .5, taxeMin: 80, versuche: 6, jeVersuch: 8, fohlen: 4 };
const MRZ_INFO = ["Andere Züchter", "In echt gehört eine Rasse nie nur einem Menschen. Machen andere mit, gibt es mehr Pferde, und sie sind nicht alle miteinander verwandt."];
const mrzListe = V => (V && V.zuechter) || [];
const mrzPferde = V => mrzListe(V).flatMap(Z => Z.pferde.map(p => ({ p, Z })));
/* Für pferdePool(): Pferde der anderen Züchter und der offenen Anfrage */
const mrzPool = () => ezrListe().flatMap(V => [...mrzPferde(V).map(x => ({ p: x.p, ort: `bei ${x.Z.n}` })), ...(V.zAngebot ? V.zAngebot.pferde.map(p => ({ p, ort: `bei ${V.zAngebot.n}` })) : [])]);
const mrzFremd = (V, nr) => !!nr && (V.zNr || []).includes(nr);

/* ---------- Ein Pferd für einen Züchter ---------- */
let mrzBau = false;   /* true = gerade entsteht ein Pferd eines anderen Züchters: nicht ins Zuchtbuch des Spielers schreiben */
const mrzWahl = L => L[Math.floor(Math.random() * L.length)];
function mrzGruender(r, g, jahre) {
  const R = rasseById(r), h = neuesPferd({ name: pferdeName(g, r, "zucht"), rasse: r, geschlecht: g, farbe: marktFarbe(R, Math.random), alter: jahre, rein: true }); try { preZuchtpferd(h); } catch (e) { /* nur bei einigen Rassen nötig */ }
  return h;
}
/* Fohlen aus zwei Pferden, mit der Vererbung des Spiels; jahre = Alter, das es heute haben soll (0 = neugeboren) */
function mrzKind(M, H, V, g, jahre) {
  mrzBau = true; try {
    const f = geburt({ pferd: { ...M, kinder: [], traechtig: undefined } }, H, true); if (!f || f.lethalWhite || f.erbTot || f.erbTod || Object.keys(ERBKRANK).some(k => erbKrank(f, k))) return null;
    if (g && f.geschlecht !== g) { if (g === "Hengst") f.gen.Br1 = [f.gen.Br1[0], "n"]; f.geschlecht = g; f.name = pferdeName(g, f.rasse, "zucht"); }
    const d = datum(), i = d.j * 4 + d.s - Math.round(jahre * 4); f.geb = { s: ((i % 4) + 4) % 4, j: Math.floor(i / 4) }; f.alter = Math.floor(alterJZ(f) / 4); f.stockmass = Math.round(f.zielStockmass * wuchs(alterJZ(f) * 3));
    ["kinder", "nachkommen", "meld", "schein", "maehneSeit", "schopfSeit"].forEach(k => delete f[k]); if (jahre) { delete f.gebTag; f.maehne = "lang"; delete f.schopf; }
    const l = ezrLage(f, V.gruender, new Map(), new Map(), V.id); if (l && l.gen >= 1) { f.zv = { ...(f.zv && f.zv.vb ? { vb: true } : {}), id: V.id, gen: l.gen, a: l.a }; if (V.anerkannt && !ezrZuWenig(V, l.a).length) { aneAufnehmen(V, f, false); if (jahre) aneBuch(f); } } return f;
  } finally { mrzBau = false; }
}
const mrzPasst = (V, f) => !!(f && f.zv) && !ezrZuWenig(V, f.zv.a).length && mraPruefen(mraWerte(f), V.regeln).passt;
/* Passendes Pferd der Generation gen, nicht mit der Zucht des Spielers verwandt. null = mit diesen Regeln keins gefunden */
function mrzPassend(V, gen, g, jahre) {
  const G = V.gruender.slice(); for (let i = G.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [G[i], G[j]] = [G[j], G[i]]; }
  const paar = (a, b) => Math.random() < .5 ? [a, b] : [b, a], f1 = (a, b, gg) => { const [m, h] = paar(a, b); for (let i = 0; i < 4; i++) { const f = mrzKind(mrzGruender(m, "Stute", 12), mrzGruender(h, "Hengst", 12), V, gg, jahre + 5); if (f) return f; } return null; };
  for (let n = 0; n < MRZ.versuche; n++) {
    let M, H; if (G.length === 2 && gen < 2) { const [m, h] = paar(G[0], G[1]); M = mrzGruender(m, "Stute", jahre + 6); H = mrzGruender(h, "Hengst", jahre + 6); } else { M = f1(G[0], G[1], "Stute"); H = f1(G[2] || G[0], G[3] || (G.length === 3 ? G[n % 2] : G[1]), "Hengst"); } if (!M || !H) continue;
    for (let i = 0; i < MRZ.jeVersuch; i++) { const f = mrzKind(M, H, V, g, jahre); if (mrzPasst(V, f)) return f; }
  }
  return null;
}
/* 2 bis 4 Pferde: ein Hengst, dazu Stuten. Passt mit sehr strengen Regeln keins, bringt der Züchter reine Pferde der Gründerrassen mit – sie zählen immer */
function mrzHerde(V) {
  const eigen = mraEigene().filter(p => p.zv && p.zv.id === V.id && alterJZ(p) >= ZUCHTALTER), gen = Math.min(2, Math.max(1, ...eigen.map(p => p.zv.gen))), n = 2 + Math.floor(Math.random() * 3), L = [], alter = () => 4 + Math.floor(Math.random() * 5);
  for (let i = 0; i < n; i++) { const g = i ? "Stute" : "Hengst"; L.push(mrzPassend(V, gen, g, alter()) || mrzGruender(V.gruender[i % V.gruender.length], g, alter())); }
  return L;
}

/* ---------- Anfrage ---------- */
const mrzNamen = V => new Set([...mrzListe(V).map(Z => Z.n.split(" ").pop()), ...(V.zAngebot ? [V.zAngebot.n.split(" ").pop()] : [])]);
function mrzMensch(V) { const da = mrzNamen(V), nn = mrzWahl(PENSION_NN.filter(n => !da.has(n))), vn = mrzWahl(Math.random() < .5 ? MA_NAMEN_W : MA_NAMEN_M), O = Object.entries(HOF_ORTE).flatMap(([bl, L]) => L.map(x => [x[0], bl])), o = mrzWahl(O); return { n: `${vn} ${nn}`, ort: o[0] }; }
/* Erfolge der eigenen Zucht: Prämien auf der Fohlenschau und Platzierungen im Turnier */
const mrzErfolge = V => mraEigene().filter(p => p.zv && p.zv.id === V.id).reduce((s, p) => s + (p.fohlenschau && p.fohlenschau.praemie ? 1 : 0) + Math.min(2, (p.erfolge || []).filter(e => e.plaziert).length), 0);
/* Chance je Jahreszeit. Ansehen (versteckt) und Erfolge machen es wahrscheinlicher */
const mrzChance = V => Math.max(.15, Math.min(.9, MRZ.chance + MRZ.jeErfolg * Math.min(MRZ.erfolgMax, mrzErfolge(V)) + (rufWert("Zuchtverband") - 100) / 400));
const mrzText = p => `<b>${esc(p.name)}</b> (${p.geschlecht}, ${alterText(p)}, ${p.zv ? `${p.zv.gen}. Generation` : `${esc(mraRN(p.rasse))}, Gründertier`})`;
function mrzAnfrage(V) {
  const X = mrzMensch(V), L = mrzHerde(V), id = "z" + (V.zLauf = (V.zLauf || 0) + 1); V.zJahr = datum().j; V.zAngebot = { id, n: X.n, ort: X.ort, tag: spiel.tag, jz: jzJetzt(), pferde: L, h: L[0].id };
  brief(X.n, `Darf ich bei ${V.name} mitmachen?`, `ich züchte in ${esc(X.ort)} und habe {deine|Ihre} Fohlen gesehen. Sie gefallen mir sehr. Ich möchte bei <b>${esc(V.name)}</b> mitmachen und bringe ${L.length} Pferde mit:<br><br>${L.map(p => "🐴 " + mrzText(p)).join("<br>")}<br><br><b>Das {hast du|haben Sie} davon:</b> ${V.anerkannt ? "Es gibt mehr Pferde der Rasse." : "Meine Pferde zählen für die Anerkennung mit."} Mein Hengst <b>${esc(L[0].name)}</b> darf {deine|Ihre} Stuten decken, zum halben Preis. Er ist mit {deinen|Ihren} Pferden nicht verwandt.<br><br>Meine Pferde bleiben bei mir und kosten {dich|Sie} nichts.`, { aktion: { typ: "mrz", vid: V.id, aid: id }, pferde: L });
  mraTipp("rasseZuechter"); prot("Züchter fragt an", { n: X.n });
}
function mrzAntwort(vid, aid, ja) {
  const V = ezrVon(vid), A = V && V.zAngebot; if (!A || A.id !== aid) return { fehler: "Diese Anfrage gilt nicht mehr." }; delete V.zAngebot; prot(ja ? "Züchter aufgenommen" : "Züchter abgelehnt", { n: A.n });
  if (!ja) { speichern(); return { ok: true, text: `Du hast ${A.n} abgesagt.` }; }
  (V.zuechter = V.zuechter || []).push({ id: A.id, n: A.n, ort: A.ort, seit: datum().j, pferde: A.pferde, h: A.h }); (V.zNr = V.zNr || []).push(...A.pferde.map(nrVon)); V.zZucht = datum().j; if (!V.anerkannt) mraTag(); speichern(); return { ok: true, text: `${A.n} züchtet jetzt mit.` };
}
/* Brief: Knöpfe und Antwort */
function mrzBriefHTML(br) {
  const A = br.aktion, V = ezrVon(A.vid), offen = V && V.zAngebot && V.zAngebot.id === A.aid, da = V && mrzListe(V).find(Z => Z.id === A.aid); if (!offen) return `<p class="brief-aktion-info">${A.antwort || (da ? `✅ ${esc(da.n)} züchtet mit.` : "Diese Anfrage gilt nicht mehr.")}</p>`;
  return `<div class="brief-aktion"><button class="knopf" data-baktion="mrz-ja" data-bid="${br.id}">✅ Ja, mach mit</button><button class="knopf zweit" data-baktion="mrz-nein" data-bid="${br.id}">Lieber nicht</button></div>`;
}
function mrzBriefAus(k, A) { const E = mrzAntwort(A.vid, A.aid, k === "ja"); A.antwort = esc(E.fehler || (k === "ja" ? "✅ " : "") + E.text); }

/* ---------- Jeden Morgen ---------- */
function mrzTag(V) {
  if (!V || spiel.ansehen || spiel.tutorial) return; const d = datum(), jz = jzJetzt();
  if (V.zAngebot && jz - V.zAngebot.jz >= MRZ.frist) delete V.zAngebot;   /* nach einem Jahr ohne Antwort */
  if (!V.zAb && !V.anerkannt) { const g = new Set(V.zGut || []); mraPferde(V).forEach(x => { if (!x.zuechter && x.gen >= 1 && x.p.herkunft && x.zaehlt) g.add(nrVon(x.p)); }); V.zGut = [...g]; if (g.size >= MRZ.ab) V.zAb = spiel.tag; }
  if (V.zAb && !V.zAngebot && mrzListe(V).length < MRZ.max && V.zJahr !== d.j) { const q = mrzChance(V), warten = (spiel.tag - Math.max(V.zAb, V.zFrei || V.zAb)) / tpj() >= MRZ.sicherJz; if (warten || Math.random() < 1 - Math.pow(1 - q, 1 / tpj())) { mrzAnfrage(V); V.zFrei = spiel.tag; } }
  if (mrzListe(V).length && d.s === 0 && V.zZucht !== d.j) { V.zZucht = d.j; mrzNachwuchs(V); }
}
/* Einmal im Jahr, im Frühling: Jeder Züchter bekommt ein Fohlen, alte Pferde gehen in Rente */
function mrzNachwuchs(V) {
  const T = [], alle = mrzPferde(V), jahre = p => alterJZ(p) / 4, neu = (Z, p) => { Z.pferde.push(p); (V.zNr = V.zNr || []).push(nrVon(p)); };
  mrzListe(V).forEach(Z => {
    const S = Z.pferde.filter(p => p.geschlecht === "Stute" && jahre(p) >= 4 && jahre(p) <= MRZ.alt), M = S.length ? mrzWahl(S) : null;
    if (M) { const k = new Set(mraKreis(M)), H = alle.map(x => x.p).filter(h => h.geschlecht === "Hengst" && jahre(h) >= 3 && !groessenSperre(M, h) && !mraKreis(h).some(n => k.has(n))).sort((a, b) => ((b.zv || {}).gen || 0) - ((a.zv || {}).gen || 0)), V2 = H[0] || mrzGruender(V.gruender[Math.floor(Math.random() * V.gruender.length)], "Hengst", 8);
      let f = null; for (let i = 0; i < MRZ.fohlen && !mrzPasst(V, f); i++) f = mrzKind(M, V2, V, null, 0) || f;
      if (mrzPasst(V, f)) { delete f.gebTag; neu(Z, f); T.push(`<b>${esc(Z.n)}</b> hat ein Fohlen, das zu {deinen|Ihren} Regeln passt: <b>${esc(f.name)}</b> (${f.geschlecht === "Stute" ? "Stutfohlen" : "Hengstfohlen"}, ${f.zv.gen}. Generation).`); } }
    const alt = Z.pferde.filter(p => jahre(p) > MRZ.alt && Z.pferde.length > 1); alt.forEach(p => { Z.pferde.splice(Z.pferde.indexOf(p), 1); T.push(`<b>${esc(p.name)}</b> von ${esc(Z.n)} ist jetzt in Rente.`); });
    const H0 = Z.pferde.find(p => p.id === Z.h); if (!H0) { let h = Z.pferde.filter(p => p.geschlecht === "Hengst" && jahre(p) >= 3).sort((a, b) => jahre(a) - jahre(b))[0]; if (!h) { h = mrzPassend(V, 2, "Hengst", 4) || mrzGruender(mrzWahl(V.gruender), "Hengst", 5); neu(Z, h); } Z.h = h.id; T.push(`Der neue Deckhengst von ${esc(Z.n)} heißt <b>${esc(h.name)}</b>.`); }
    while (Z.pferde.length > MRZ.voll) { const L = Z.pferde.filter(p => p.id !== Z.h).sort((a, b) => jahre(b) - jahre(a)); Z.pferde.splice(Z.pferde.indexOf(L[0]), 1); T.push(`${esc(Z.n)} hat <b>${esc(L[0].name)}</b> verkauft, weil der Platz knapp wird.`); }
  });
  if (V.zNr && V.zNr.length > 90) V.zNr = V.zNr.slice(-90);
  if (T.length) brief("Zuchtverband", `Neues von den anderen Züchtern: ${V.name}`, `das ist bei den anderen Züchtern von <b>${esc(V.name)}</b> passiert:<br><br>${T.join("<br>")}`, { pferde: mrzPferde(V).map(x => x.p) });
}

/* ---------- Deckstation: Hengste der anderen Züchter ---------- */
/* Nur für Stuten, die zum Zuchtversuch oder zu einer Gründerrasse gehören. h.mrz = Name des Züchters (Anzeige, Preis) */
function mrzHengste(stute) {
  if (!stute || !ezrListe().some(V => mrzListe(V).length)) return []; return ezrListe().flatMap(V => { if (!((stute.zv && stute.zv.id === V.id) || stute.rasse === V.id || (V.gruender.includes(stute.rasse) && reinAnteil(anteileVon(stute), stute.rasse) >= 100))) return [];
    return mrzListe(V).map(Z => { const h = Z.pferde.find(p => p.id === Z.h); if (!h || alterJZ(h) < ZUCHTALTER) return null; h.mrz = Z.n; h.alter = Math.floor(alterJZ(h) / 4); return h; }).filter(Boolean); });
}
const mrzTaxe = h => Math.max(MRZ.taxeMin, Math.round(marktwert(h) * .1 * MRZ.taxe / 10) * 10);

/* ---------- Für das Fenster „Meine Rasse“ ---------- */
function mrzApp(V) {
  if (!V) return null; const S = mraPferde(V).filter(x => x.zuechter), kb = p => { try { return kopfBild(p); } catch (e) { return ""; } }, A = V.zAngebot, zeile = (p, h) => { const x = S.find(y => y.p === p); return { n: p.name, bild: kb(p), t: `${p.geschlecht}, ${alterText(p)}, ${p.zv ? `${p.zv.gen}. Generation` : `Gründertier, ${mraRN(p.rasse)}`}`, h: p.id === h, ok: x ? x.zaehlt : true, grund: x ? x.grund : "" }; };
  return { max: MRZ.max, info: MRZ_INFO, L: mrzListe(V).map(Z => ({ id: Z.id, n: Z.n, ort: Z.ort, seit: Z.seit, h: (Z.pferde.find(p => p.id === Z.h) || {}).name || "", pferde: Z.pferde.map(p => zeile(p, Z.h)) })), angebot: A ? { id: A.id, n: A.n, ort: A.ort, pferde: A.pferde.map(p => zeile(p, A.h)) } : null };
}
