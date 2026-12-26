/* ===== Anerkennung und danach (Eigene Rasse, Etappe E5, 26.12.2026) =====
   Auftrag: notizen/plaene/PLAN-EIGENE-RASSE.md, Etappe E5. Datei liegt GLEICH im 2D-Ordner und in zuchtstall-app/motor (immer beide ändern). Braucht eigenrasse.js, meinerasse.js und zuechter.js.
   V.brand = { sym, rahmen, init, fell } · V.antrag = { tag } (läuft) · V.antragFrei = vertagt, der nächste Antrag kostet nichts · V.anerkannt = Tag, V.anJz = Jahreszeit der Anerkennung · V.preisF = Preisfaktor (fällt nie) · V.regelJahr = Jahr der letzten Regeländerung
   Ab der Anerkennung: passende Pferde haben p.rasse = V.id und p.anteile = { [V.id]: 100 }; p.zv bleibt und merkt sich Generation und Blutanteile der Gründerrassen.
   p.zv.vb = true: Vorbuch. Das Pferd gehört zur Rasse, passt aber nicht zu den Regeln: unterste Abteilung, keine Körung, weniger wert. Seine Fohlen dürfen passen.
   Unter 12,5 % einer Gründerrasse bekommt ein Pferd den Rassenamen nicht (wie beim Aegidienberger), es bleibt ein Mischling. Wer einmal passt, wird nie zurückgestuft. Zahlen selbst gesetzt, wo der Plan nichts anderes sagt. */
const ANE = { gebuehr: 500, krankMax: .25, preisJahr: .03, preisErfolg: .02, preisMax: 1.5, vbWert: .75, marktJz: 4, markt: .04, einsteller: .03, zeitungJz: 4, init: 2, ohneSym: ["krone", "leiter"] };   /* Krone und Leiter ähneln echten Brandzeichen */
const aneErkannt = () => ezrListe().filter(V => V.anerkannt);
const aneGen = V => V.anJz == null ? 0 : jzJetzt() - V.anJz;

/* ---------- Brandzeichen ---------- */
let aneProbe = null;   /* Vorschau: { id, brand } */
const aneBrandNorm = b => ({ sym: String((b || {}).sym || "stern"), rahmen: String((b || {}).rahmen || "kreis"), init: String((b || {}).init || "").replace(/[^A-Za-zÄÖÜäöü]/g, "").toUpperCase().slice(0, ANE.init), fell: (b || {}).fell !== false, eng: true });
const aneBrandVon = id => aneProbe && aneProbe.id === id ? aneProbe.brand : (ezrVon(id) || {}).brand || null;
/* Für daten/brandzeichen.js (o.p.eigen): das Zeichen der Rasse, zu der das Pferd gehört */
function aneBrandDaten(p) { const V = p && ezrIst(p.rasse) ? ezrVon(p.rasse) : null, b = V && aneBrandVon(V.id); return b ? { brand: b, name: V.name } : null; }
const aneBrandSvg = (b, gross) => { try { return b && typeof window.hofBrandSvg === "function" ? window.hofBrandSvg(b, { gross: gross || 0, farbe: "#3a2412", grund: "#f1e1b8" }) : ""; } catch (e) { return ""; } };
/* Vorschau am Pferd: ein eigenes Pferd des Zuchtversuchs, gezeichnet wie nach der Anerkennung */
function aneBrandBild(V, b) {
  const L = mraEigene().filter(p => p.zv && p.zv.id === V.id && alterJZ(p) >= 1).sort((x, y) => alterJZ(y) - alterJZ(x)), p = L[0]; if (!p) return "";
  aneProbe = { id: V.id, brand: { ...aneBrandNorm(b), fell: true } }; try { return ganzBild({ ...p, rasse: V.id, anteile: { [V.id]: 100 } }, true); } catch (e) { console.error("Brandzeichen am Pferd:", e); return ""; } finally { aneProbe = null; }
}
function aneBrandSeite(V, b) {
  const B = aneBrandNorm(b || V.brand || { init: V.name.slice(0, 1) }); return { B, svg: aneBrandSvg(B), pferd: aneBrandBild(V, B), max: ANE.init, name: V.name, gab: !!V.brand,
    sym: (window.HOF_SYMBOLE || []).filter(s => !ANE.ohneSym.includes(s.id)).map(s => ({ ...s, svg: aneBrandSvg({ sym: s.id, rahmen: "ohne", init: "" }) })), rahmen: window.HOF_RAHMEN || [] };
}

/* ---------- Pferde aufnehmen ---------- */
/* Ein Pferd mit genug Blut aller Gründerrassen bekommt den Rassenamen. bestand = true: Es war bei der Anerkennung schon da und gilt als eingetragen */
function aneAufnehmen(V, p, bestand) {
  const vb = !mraPruefen(mraWerte(p), V.regeln).passt; p.rasse = V.id; p.anteile = { [V.id]: 100 }; if (p.werte) p.werte.reinrassig = 100; if (vb) p.zv.vb = true; else delete p.zv.vb;
  if (bestand) aneBuch(p); return !vb;
}
/* Eintragung von Amts wegen: Hauptabteilung mit Papieren, Vorbuch ohne */
function aneBuch(p) { delete p.zb; delete p.hb; if (p.zv.vb) { p.papiere = false; delete p.zbBestand; if (p.geschlecht === "Stute") p.zb = { i: 2, gesamt: null, tag: spiel.tag, bestand: true }; } else { p.papiere = true; p.zbBestand = true; p.mutterZb = 0; } }
/* Fohlen, bei dem ein Elternteil zur anerkannten Rasse gehört. Aufruf aus ezrGeburt */
function aneFohlen(f) {
  const id = Object.keys(anteileVon(f)).find(ezrIst), V = id && ezrVon(id); if (!V || !V.anerkannt) return;
  delete f.zv; const L = ezrLage(f, V.gruender, ezrPool(), new Map(), V.id); if (!L || !L.gen) return;   /* fremdes Blut: normaler Mischling */
  if (ezrZuWenig(V, L.a).length) { const X = fohlenRasse(L.a, f.zielStockmass); f.anteile = X.a; f.rasse = X.rasse; if (f.werte) f.werte.reinrassig = reinAnteil(X.a, X.rasse); return; }
  f.zv = { id: V.id, gen: L.gen, a: L.a }; aneAufnehmen(V, f, false);
}

/* ---------- Antrag ---------- */
const aneTaub = L => L.filter(p => istTaub(p) || nachtblind(p));
/* Zählende Pferde ohne reine Gründertiere: Um sie geht es bei der Gesundheit */
const aneZaehlt = V => mraPferde(V).filter(x => x.zaehlt && x.gen >= 1).map(x => x.p);
const aneOffen = V => mraStand(V, V).S.filter(s => s.k !== "antrag" && !s.fertig);
function aneAntrag(V) {
  if (!V || V.anerkannt) return { fehler: "Es gibt keinen Zuchtversuch." }; if (V.antrag) return { fehler: "Dein Antrag läuft schon." }; const o = aneOffen(V); if (o.length) return { fehler: `Vorher fehlt noch: ${o.map(s => s.n).join(", ")}.` };
  const k = V.antragFrei ? 0 : ANE.gebuehr; if (k && geldFrei() < k) return { fehler: `Dafür fehlt dir Geld. Der Antrag kostet ${k} €.` }; if (k) buchen(-k, "Zuchtverband"); delete V.antragFrei; V.antrag = { tag: spiel.tag }; prot("Anerkennung beantragt", { n: V.name });
  brief("Zuchtverband", `Antrag für ${V.name} ist da`, `{dein|Ihr} Antrag auf Anerkennung der Rasse <b>${esc(V.name)}</b> ist angekommen.${k ? ` Die Gebühr von ${k} € ist bezahlt.` : " {Du musst|Sie müssen} dafür nichts mehr bezahlen."}<br><br>Wir prüfen das Zuchtbuch und die Pferde. Die Antwort kommt in etwa ${tpj()} Tagen.`); speichern(); return { ok: true, text: "Dein Antrag ist unterwegs." };
}
function aneVertagen(V, text) { delete V.antrag; V.antragFrei = true; brief("Zuchtverband", `Antrag für ${V.name}: noch nicht`, `wir können die Rasse <b>${esc(V.name)}</b> noch nicht anerkennen.<br><br>${text}<br><br>{Du kannst|Sie können} den Antrag danach noch einmal stellen. Er kostet dann nichts.`); prot("Anerkennung vertagt", { n: V.name }); }
function aneEntscheiden(V) {
  const o = aneOffen(V); if (o.length) return aneVertagen(V, `Seit {deinem|Ihrem} Antrag fehlt wieder etwas:<br>${o.map(s => `⬜ ${esc(s.n)}`).join("<br>")}`);
  const L = aneZaehlt(V), K = aneTaub(L); if (L.length && K.length / L.length > ANE.krankMax) {
    K.forEach(p => { p.tests = p.tests || {}; if (istTaub(p)) p.tests.hoer = p.tests.hoer || spiel.tag; });   /* der Verband hat sie untersucht */
    const eig = p => [istTaub(p) ? "hört nichts" : "", nachtblind(p) ? "sieht im Dunkeln nichts" : ""].filter(Boolean).join(" und ");
    return aneVertagen(V, `Bei der Untersuchung waren zu viele Pferde taub oder nachtblind: ${K.length} von ${L.length}. Erlaubt ist höchstens ein Viertel.<br><br>${K.map(p => `🐴 <b>${esc(p.name)}</b> ${eig(p)}`).join("<br>")}<br><br>Beides ist vererbt. {Züchte|Züchten Sie} mit den gesunden Pferden weiter.`); }
  aneAnerkennen(V);
}
function aneAnerkennen(V) {
  delete V.antrag; delete V.antragFrei; ezrAnteilNeu(V); V.anerkannt = spiel.tag; V.anJz = jzJetzt(); V.preisF = 1; V.zAb = V.zAb || spiel.tag; V.ziel = { bau: aneZiel(V.regeln) }; (V.gemeldet = V.gemeldet || {}).antrag = spiel.tag; ezrAbgleich();
  V.start = Object.values(V.gt || {}).slice(0, 12).map(x => ({ n: x.n, r: x.r }));   /* für Urkunde und Lexikon */
  const eigen = mraEigene(), alle = [...eigen, ...mrzPferde(V).map(x => x.p), ...((V.zAngebot || {}).pferde || [])].filter(p => p.zv && p.zv.id === V.id), rein = [], vb = [], wenig = [];
  alle.forEach(p => { const da = eigen.includes(p); if (ezrZuWenig(V, p.zv.a).length) { if (da) wenig.push(p); return; } (aneAufnehmen(V, p, true) ? rein : vb).push(p); });
  const mein = L => L.filter(p => eigen.includes(p)), namen = L => L.map(p => `<b>${esc(p.name)}</b>`).join(", "), R = mein(rein), B = mein(vb);
  brief("Zuchtverband", `🏆 ${V.name} ist jetzt eine Rasse!`, `herzlichen Glückwunsch! Die Rasse <b>${esc(V.name)}</b> ist anerkannt.${R.length ? `<br><br><b>Im Stutbuch und Hengstbuch</b> stehen jetzt: ${namen(R)}. Sie haben richtige Papiere.` : ""}${B.length ? `<br><br><b>Im Vorbuch</b> stehen: ${namen(B)}. Sie passen nicht ganz zu {deinen|Ihren} Regeln. Das Vorbuch ist die Vorstufe zum Stutbuch: Ihre Fohlen können ganz normal zur Rasse gehören.` : ""}${wenig.length ? `<br><br><b>Mischlinge bleiben:</b> ${namen(wenig)}. Sie haben von einer Gründerrasse zu wenig Blut.` : ""}<br><br>Die Urkunde liegt unter „Meine Rasse“.`, { pferde: [...R, ...B] });
  prot("Rasse anerkannt", { n: V.name });
}
const aneZiel = R => Object.fromEntries(Object.entries((R && R.bau) || {}).map(([k, x]) => [k, x.v]));

/* ---------- Jeden Morgen ---------- */
function aneTag() {
  if (spiel.ansehen || spiel.tutorial) return; const A = mraAktiv(); if (A && A.antrag && spiel.tag - A.antrag.tag >= tpj()) aneEntscheiden(A);
  aneErkannt().forEach(V => {
    mrzTag(V); if (V.jzTag === jzJetzt()) return; V.jzTag = jzJetzt();
    mraEigene().forEach(p => { if (p.rasse === V.id && !p.zv) p.zv = { id: V.id, gen: 3, a: { ...V.anteil } }; });   /* gekauft: Marktpferde haben kein Kennzeichen */
    V.preisF = Math.max(V.preisF || 1, Math.min(ANE.preisMax, 1 + ANE.preisJahr * aneGen(V) / 4 + ANE.preisErfolg * mrzErfolge(V))); aneAufstieg(V); ezrAbgleich();
  });
}
/* Vorbuch → Stutbuch, sobald ein Pferd zu den (geänderten) Regeln passt. Zurückgestuft wird nie */
function aneAufstieg(V) {
  const mein = mraEigene(), L = [...mein, ...mrzPferde(V).map(x => x.p)].filter(p => p.rasse === V.id && p.zv && p.zv.vb && mraPruefen(mraWerte(p), V.regeln).passt); L.forEach(p => { delete p.zv.vb; aneBuch(p); });
  const M = L.filter(p => mein.includes(p)); if (M.length) brief("Zuchtverband", `${V.name}: aus dem Vorbuch aufgestiegen`, `${M.map(p => `<b>${esc(p.name)}</b>`).join(", ")} ${M.length === 1 ? "passt" : "passen"} jetzt zu {deinen|Ihren} Regeln und ${M.length === 1 ? "hat" : "haben"} richtige Papiere bekommen.`, { pferde: M }); return M.length;
}

/* ---------- Tabellen und Markt ---------- */
/* Aufruf aus ezrEintragenEine, nur bei anerkannten Rassen */
function aneTabellen(V, T) {
  const X = ezrHol(() => RASSE_PREIS), id = V.id; if (X && X[id]) X[id] = Math.round(X[id] * Math.min(ANE.preisMax, V.preisF || 1));
  const E = ezrHol(() => VEREDELUNG); if (E) E[id] = V.gruender.slice();
  const B = ezrHol(() => VERBAND); if (B && B[id]) B[id].stufen = [{ n: "Stutbuch I", f: "gold", ab: 6, min: 5, gen: "eltern" }, { n: "Stutbuch II", f: "silber", ab: 5, gen: "eltern" }, { n: "Vorbuch", f: "gruen" }];
  const H = ezrHol(() => HENGST); if (H) H[id] = { sys: "koer", ab: 8, note: 7, min: 5, gentest: { pflicht: [], empf: [] }, eigen: true };
}
/* Selten steht ab einem Jahr nach der Anerkennung ein Pferd der Rasse in den Privatanzeigen, oder ein Einsteller bringt eins mit. Ohne eigene Rasse wird keine Zufallszahl verbraucht */
function aneZufallsRasse(r, art) { const L = aneErkannt().filter(V => aneGen(V) >= ANE.marktJz); if (!L.length || r() >= ANE[art]) return null; return EZR_RASSEN[L[Math.floor(r() * L.length)].id] || null; }
/* Deckstation: Fremde Hengste der neuen Rasse gibt es nicht, nur die der anderen Züchter. Dafür stehen dort Hengste der Gründerrassen */
const aneDeckRassen = r => { const V = ezrIst(r) && ezrVon(r); return V ? [0, 1, 2].map(i => V.gruender[i % V.gruender.length]) : [r, r, r]; };
const aneWertF = p => p.zv && p.zv.vb && p.papiere !== false && ezrIst(p.rasse) ? ANE.vbWert : 1;
const aneVb = p => !!(p && p.zv && p.zv.vb && ezrIst(p.rasse));
/* Zeichnungen, die nur die mitgelieferten Rassen kennen (Putzen in der App): stärkste Gründerrasse */
const aneZeichenRasse = r => { const V = ezrIst(r) && ezrVon(r); return V ? ezrTeile(V)[0][0] : ezrIst(r) ? "hannoveraner" : r; };

/* ---------- Regeln ändern nach der Anerkennung: eine je Spieljahr ---------- */
function aneUnterschied(A, B) {
  const L = [], g = (a, b) => JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b); ["farbe", "muster", "bau", "ch", "gang"].forEach(t => new Set([...Object.keys(A[t] || {}), ...Object.keys(B[t] || {})]).forEach(k => { if (!g((A[t] || {})[k] || 0, (B[t] || {})[k] || 0)) L.push(t + ":" + k); }));
  ["cm", "abz", "merkmal", "kopf", "disz"].forEach(k => { if (!g(A[k] || null, B[k] || null)) L.push(k); }); return L;
}
let aneId = null;   /* Rasse, deren Regeln gerade im Fenster offen sind */
const aneV = () => { const V = aneId && ezrVon(aneId); return V && V.anerkannt ? V : null; };
function aneRegeln(V, R) {
  if (V.regelJahr === datum().j) return { fehler: "Du hast in diesem Jahr schon eine Regel geändert. Nächstes Jahr geht es wieder." }; const U = aneUnterschied(mraNorm(V.regeln, V.gruender), R); if (!U.length) return { ok: true, text: "Es hat sich nichts geändert." }; if (U.length > 1) return { fehler: `Jedes Jahr darfst du nur eine Regel ändern. Gerade sind es ${U.length}.` };
  V.regeln = R; V.regelJahr = datum().j; V.ziel = { bau: aneZiel(R) }; ezrAbgleich(); prot("Rasseregel geändert", { n: V.name }); const n = aneAufstieg(V); speichern(); return { ok: true, text: `Die Regel ist geändert.${n ? ` ${n} ${n === 1 ? "Pferd steigt" : "Pferde steigen"} aus dem Vorbuch auf.` : ""}` };
}

/* ---------- Zeitung, Lexikon, Fenster ---------- */
const aneZeitung = () => aneErkannt().filter(V => aneGen(V) < ANE.zeitungJz).map(V => `Neue Pferderasse anerkannt: Die Rasse „${V.name}“ steht jetzt im Zuchtbuch. Sie ist aus ${mraUnd(V.gruender.map(mraRN))} entstanden.`).join(" ");
const aneText = V => ezrHol(() => aneText0(V)) || "";   /* beim Laden fehlen noch Tabellen, am Skriptende wird der Text nachgeholt */
const aneText0 = V => `Diese Rasse hast du selbst gezüchtet. Sie ist aus ${mraUnd(V.gruender.map(mraRN))} entstanden${V.anJz == null ? "" : ` und seit ${jzName(V.anJz)} anerkannt`}.${(V.start || []).length ? ` Zu den ersten Gründertieren gehörten ${mraUnd(V.start.slice(0, 4).map(x => x.n))}.` : ""} ${mraSatz(V.regeln)}`;
const aneLexikon = () => aneErkannt().map(V => EZR_RASSEN[V.id]).filter(Boolean);
function aneListe() {
  const M = aneErkannt().length ? mraEigene() : []; return aneErkannt().map(V => { const L = M.filter(p => p.rasse === V.id), p = L.find(q => !aneVb(q) && alterJZ(q) >= 8) || L[0]; let bild = ""; try { bild = p ? ganzBild(p, true) : ""; } catch (e) { /* ohne Bild */ }
    return { id: V.id, n: V.name, seit: jzName(V.anJz), aus: mraUnd(V.gruender.map(mraRN)), rein: L.filter(q => !aneVb(q)).length, vb: L.filter(aneVb).length, brand: aneBrandSvg(V.brand), bild, start: V.start || [], satz: mraSatz(V.regeln), regelZu: V.regelJahr === datum().j, zuechter: mrzApp(V), hof: (spiel.hof || {}).name || "", wer: spiel.spieler && spiel.spieler.name || "" }; });
}
function aneBuchListe(V) { const kb = p => { try { return kopfBild(p); } catch (e) { return ""; } }; return { titel: `Zuchtbuch ${V.name}`, text: "Alle deine Pferde dieser Rasse.", L: mraEigene().filter(p => p.rasse === V.id).map(p => { const z = zuchtbuchVon(p); return { n: p.name, bild: kb(p), t: `${p.geschlecht}, ${alterText(p)}${p.zv ? `, ${p.zv.gen}. Generation` : ""}${z ? `, ${z.n}` : ""}`, ok: !aneVb(p), wort: aneVb(p) ? "Vorbuch" : "✓ passt", grund: aneVb(p) ? "Passt nicht ganz zu deinen Regeln. Die Fohlen können trotzdem passen." : "" }; }) }; }
