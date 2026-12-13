// Etappe ZS1 (11.12.2026): Tabelle aller Zuchtregeln je Rasse direkt aus den Spieltabellen (VERBAND, HENGST, FS_RASSE/FS_VERBAND, VEREDELUNG, ERBKRANK, Brand) – nur lesen, nichts ändern
// Start: NODE_PATH=... node tests/zs1-regeln-dump.js <Ausgabe.html>
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const AUS = process.argv[2]; if (!AUS) { console.log('Ausgabedatei fehlt'); process.exit(1); }
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500);
  const R = await pg.evaluate(() => {
    const e = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const nf = x => String(x).replace('.', ',');
    const hinw = Object.keys(HINWEISE).filter(k => /zucht|deck|koer|hengst|fohlen|stut|verband|slp|hlp/i.test(k));
    const zeilen = RASSEN.map(r => {
      const V = VERBAND[r.id], H = HENGST[r.id], fsk = FS_RASSE[r.id], FV = fsk && FS_VERBAND[fsk];
      const stuten = !V ? '<i>kein Verband</i>' : `<b>${e(V.v)}</b> (${e(V.sys)})<br>` + (V.stufen || []).map(s => `${e(s.n)}${s.ab != null ? ' ab ' + nf(s.ab) : ''}${s.min != null ? ', keine Teilnote unter ' + nf(s.min) : ''}${s.cm ? ', ≥ ' + s.cm + ' cm' : ''}${s.slp ? ', mit Stutenleistungsprüfung' + (s.slp !== true ? ' ≥ ' + nf(s.slp) : '') : ''}${s.gen ? ', Abstammung ' + e(s.gen) : ''}`).join('<br>');
      const hengst = !H ? '<i>keine Regel</i>' : `${e(H.sys)}${H.n ? ' – ' + e(H.n) : ''}${H.ab ? ', Körung ab ' + (H.ab / 4) + ' J.' : ''}${H.note ? ', Note ≥ ' + nf(H.note) : ''}${H.min ? ', Teilnote ≥ ' + nf(H.min) : ''}${H.cmMin ? ', ≥ ' + H.cmMin + ' cm' : ''}` + (H.lp ? `<br>HLP: ${e(H.lp.name)}${H.lp.fn ? ' (FN-Note ≥ ' + nf(H.lp.fn) + ')' : ' (≥ ' + nf(H.lp.note) + ')'}, bis ${Math.floor(H.lp.bis / 4)} J., vorläufig max. ${H.lp.max} Stuten` : '');
      const fs = fsk === 'keine' || !fsk ? (fsk === 'keine' ? 'keine Fohlenschau (nur Registrierung)' : 'regionale Schau') : FV ? `${e(FV.kurz)}: ${e(FV.schau)}; ${(FV.st || []).map(s => e(s[1]) + ' ab ' + nf(s[0])).join(', ')}` : e(fsk);
      const ver = (VEREDELUNG[r.id] || []).map(x => rasseById(x).name).join(', ') || '–';
      const erb = Object.entries(ERBKRANK).filter(([, K]) => (K.rassen || {})[r.id] >= 0.01).map(([k, K]) => `${e(K.kurz || K.n || k)} ${Math.round(K.rassen[r.id] * 1000) / 10} %`).join(', ') || '–';
      let brand = '–'; try { const I = window.brandNamen ? brandNamen(r.id) : null; brand = I ? e(I.stelle || I.bez || '') : '(Datei nicht geladen)'; } catch (x) { brand = '?'; }
      return `<tr><td><b>${e(r.name)}</b><br><small>${e(r.id)}</small></td><td>${stuten}</td><td>${hengst}</td><td>${fs}</td><td>${e(ver)}</td><td>${erb}</td></tr>`;
    });
    return { n: RASSEN.length, html: zeilen.join('\n'), hinw };
  });
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>ZS1 – Zuchtregeln je Rasse</title><style>body{font:14px system-ui;margin:20px;background:#faf6ee;color:#2b2118}table{border-collapse:collapse;width:100%}td,th{border:1px solid #cbb89a;padding:6px;vertical-align:top}th{background:#5a3a1a;color:#fff;position:sticky;top:0}tr:nth-child(even){background:#f2eadb}small{color:#7a6a55}</style></head><body>
<h1>Etappe ZS1 – Zuchtregeln je Rasse (aus dem Spiel gelesen, ${new Date().toLocaleDateString('de-DE')})</h1>
<p>${R.n} Rassen. Quelle: Tabellen im 2D-Spiel (VERBAND, HENGST, FS_RASSE/FS_VERBAND, VEREDELUNG, ERBKRANK). Erbkrankheiten ab 1 % Trägern.</p>
<p><b>Wo der Spieler davon erfährt (für alle Rassen gleich):</b> Zuchtverband-Fenster (Stute/Hengst, mit Info-Knöpfen), Briefe nach Körung/Leistungsprüfung/Stutbuch, Deckfenster-Warnungen (Fremdblut, Zuchtbuch, Inzucht, Erbkrankheit), Kalender (Termine), Enzyklopädie. Hinweisblasen zum Thema: ${R.hinw.join(', ')}.</p>
<table><tr><th>Rasse</th><th>Stuten (Verband, Stutbuch)</th><th>Hengste (Körung, HLP)</th><th>Fohlenschau</th><th>Veredler</th><th>Erbkrankheiten (Träger)</th></tr>
${R.html}</table></body></html>`;
  fs.writeFileSync(AUS, html); console.log('geschrieben:', AUS, R.n, 'Rassen'); console.log('Seitenfehler:', errs.join(' ; ') || 'keine'); await b.close();
})();
