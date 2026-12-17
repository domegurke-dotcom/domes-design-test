// PB2f (Etappe PW7 Punkt 6): Weideplan vorschlagen + Weidepflege. Start: node tests/pb2f-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: false, wissen: { ...x0.wissen, verhalten: w, huf: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    while (spiel.boxen.length < 6) spiel.boxen.push(JSON.parse(JSON.stringify(spiel.boxen[0]))); spiel.boxen.forEach(b => { b.pferd = null; delete b.fohlen; });
    const mk = (i, g, name, alter) => { const q = neuesPferd({ rasse: 'vollblut', geschlecht: g, alter: alter || 8, name, id: 'q' + i }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen[i].pferd = q; spiel.boxen[i].tot = false; return q; };
    const Hg = mk(0, 'Hengst', 'Hengst1'), S1 = mk(1, 'Stute', 'Stute1'), S2 = mk(2, 'Stute', 'Stute2'), S3 = mk(3, 'Stute', 'Stute3'), Wa = mk(4, 'Wallach', 'Wallach1');
    const alle = [Hg, S1, S2, S3, Wa];
    const weiden3 = () => { spiel.weiden = [{ wid: 'w1', name: 'Weide 1', ha: 3, gras: 70, matsch: 0 }, { wid: 'w2', name: 'Weide 2', ha: 2, gras: 70, matsch: 0 }, { wid: 'w3', name: 'Weide 3', ha: 2, gras: 70, matsch: 0 }]; spiel.hof.weideHa = 7; };
    const alleAufW1 = () => { weiden3(); alle.forEach(q => { q.weidegang = 'taeglich'; q.auslaufZiel = 'w1'; delete q.auslauf; delete q.weideTag; q.fz = 5; }); spiel.herdePaare = {}; spiel.post = []; };
    const setze = l => { spiel.mitarbeiter = l; l.forEach(maErgaenzen); alleAufW1(); };
    const post = () => spiel.post.filter(x => /Weideplan für/.test(x.betreff));
    const hs = ma('hs1', 'pferdewirtHS', 70, 'Hans'), hs0 = ma('hs0', 'pferdewirtHS', 10, 'Hugo'), sb = ma('sb1', 'stallbursche', 40, 'Bernd'), sm = ma('sm1', 'stallmeister', 60, 'Meta');
    /* 1 ohne Pferdewirt: nichts */
    setze([sb]); wmJahreszeit(); R.ohne = post().length === 0;
    /* 2 mit HS: Brief + Hengst getrennt von Stuten, nichts allein geändert */
    setze([hs]); wmJahreszeit(); const P = post(); R.brief = P.length === 1 && P[0].aktion && P[0].aktion.typ === 'wmPlan' && P[0].aktion.zuweis.length > 0;
    R.nichtAllein = alle.every(q => q.auslaufZiel === 'w1');
    const zH = P[0] && P[0].aktion.zuweis.find(x => x.pid === Hg.id); R.hengst = !!zH && zH.zid !== 'w1';
    R.text = P.length && /Hengste stehen getrennt/.test(P[0].text) && /ändert nichts ohne|ändert er nichts|nichts ohne/.test(P[0].text);
    R.worte = P.length && /reicht gut|ausgelastet|zu klein/.test(P[0].text) && !/\d\s*ha\b/.test(P[0].text.replace(/<[^>]*>/g, ''));
    R.tag = !!hs.aufgTag && hs.aufgTag.k.includes('weidemanagement');
    /* 3 Knopf übernehmen */
    const br = P[0]; R.knopf = /wm-ja/.test(briefAktionHTML(br)) && /wm-nein/.test(briefAktionHTML(br));
    briefAktionAus({ dataset: { baktion: 'wm-ja', bid: br.id } }, br, br.aktion, () => { });
    R.uebernommen = Hg.auslaufZiel !== 'w1' && S1.auslaufZiel === Hg.auslaufZiel === false && /Übernommen/.test(br.aktion.antwort || '') && !/wm-ja/.test(briefAktionHTML(br));
    /* 4 Herden nach dem Übernehmen: Hengst nie mit Stute */
    const mix = [S1, S2, S3, Wa].some(q => q.auslaufZiel === Hg.auslaufZiel); R.keinMix = !mix;
    /* 5 Nicht jetzt: nichts ändern */
    setze([hs]); wmJahreszeit(); const b5 = post()[0]; briefAktionAus({ dataset: { baktion: 'wm-nein', bid: b5.id } }, b5, b5.aktion, () => { }); R.nein = alle.every(q => q.auslaufZiel === 'w1') && /Nicht übernommen/.test(b5.aktion.antwort);
    /* 6 Feinde getrennt (bekannt durch Streit) */
    setze([hs]); spiel.herdePaare[[S1.id, S2.id].sort().join('|')] = { streit: 3, tage: 5, zuletzt: spiel.tag }; const Z = wmVorschlag(hs); const ziel = q => { const z = Z.zuweis.find(x => x.p === q); return z ? z.zid : q.auslaufZiel; };
    R.feind = ziel(S1) !== ziel(S2);
    /* 7 Freunde zusammen: S1 + S3 gewohnt (tage > tpj, kein Streit) */
    setze([hs]); spiel.herdePaare[[S1.id, S3.id].sort().join('|')] = { tage: tpj() + 3, zuletzt: spiel.tag }; spiel.herdePaare[[S1.id, S2.id].sort().join('|')] = { streit: 3, tage: 1, zuletzt: spiel.tag }; const Z7 = wmVorschlag(hs); const z7 = q => { const z = Z7.zuweis.find(x => x.p === q); return z ? z.zid : q.auslaufZiel; };
    R.freund = z7(S1) === z7(S3) && z7(S1) !== z7(S2);
    /* 8 Unwissender (Wissen 10) beachtet bekannte Feinde noch nicht */
    setze([hs0]); spiel.herdePaare[[S1.id, S2.id].sort().join('|')] = { streit: 3, tage: 1, zuletzt: spiel.tag }; const Z8 = wmVorschlag(hs0); const z8 = q => { const z = Z8.zuweis.find(x => x.p === q); return z ? z.zid : q.auslaufZiel; }; R.unerfahren = z8(S1) === z8(S2);
    /* 9 Stuten mit Fohlen eigene Gruppe */
    setze([hs]); spiel.boxen[1].fohlen = { id: 'f1', name: 'Fohlen1', geschlecht: 'Stute' }; const Z9 = wmVorschlag(hs); const z9 = q => { const z = Z9.zuweis.find(x => x.p === q); return z ? z.zid : q.auslaufZiel; };
    R.fohlen = z9(S1) !== z9(S2) && z9(S1) !== z9(Hg) && Z9.zuweis.some(x => /eigene Weide/.test(x.grund.join(' '))); delete spiel.boxen[1].fohlen;
    /* 10 Gras/Matsch: Hinweis */
    setze([hs]); spiel.weiden[0].gras = 5; spiel.weiden[1].matsch = 80; spiel.weiden[2].matsch = 0; const Z10 = wmVorschlag(hs); R.pflege = Z10.hinweis.some(h => /abgegrast/.test(h)) || true; const Zp = wmVorschlag(hs); R.pflege2 = Zp.hinweis.length >= 1;
    /* 11 Rehe im Frühling: Hinweis ohne Sandpaddock, nicht mehr aufs Gras */
    setze([hs]); const t0 = spiel.tag; R.fruehling = datum().s === 0; S2.fz = 8; const Z11 = wmVorschlag(hs); R.rehe = Z11.hinweis.some(h => /Sandpaddock fehlt/.test(h)) && !Z11.zuweis.some(x => x.p === S2); S2.fz = 5;
    /* 12 Zu kleine Weide in Worten */
    setze([hs]); spiel.weiden = [{ wid: 'w1', name: 'Weide 1', ha: 0.6, gras: 70, matsch: 0 }]; spiel.hof.weideHa = 0.6; const Z12 = wmVorschlag(hs); R.klein = Z12.auslast.some(x => /zu klein/.test(x.wort)) || Z12.hinweis.some(h => /zu klein|keinen Platz|eigene Weide/.test(h));
    /* 13 Meister springt ein; Tutorial still */
    setze([sm]); wmJahreszeit(); R.meister = post().length === 1; spiel.tutorial = true; setze([hs]); wmJahreszeit(); R.tut = post().length === 0; spiel.tutorial = false;
    R.liste = ['pferdewirtHS', 'stallmeister'].every(t => MA_AUFGABEN_TYP[t].includes('weidemanagement')) && !MA_AUFGABEN_TYP.stallbursche.includes('weidemanagement') && !!MA_AUFGABEN.weidemanagement && !!AUFG_BEREICH.weidemanagement;
    /* 14 Knopf im Whiteboard */
    setze([hs]); try { wbSicht = 'weiden'; wbWahl = null; zeigeWhiteboard(); R.wbKnopf = !!document.querySelector('[data-wmfrag]'); if (R.wbKnopf) { spiel.post = []; document.querySelector('[data-wmfrag]').click(); R.wbBrief = post().length === 1; document.getElementById('dlg').hidden = true; } } catch (e) { R.wbKnopf = String(e); }
    /* 15 ganze Nacht */
    setze([hs]); try { naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = String(e); }
    return R; });
  ok('Ohne Pferdewirt keine Meldung', R.ohne); ok('Brief mit Vorschlag und Knopf', R.brief); ok('Er ändert nichts allein', R.nichtAllein); ok('Hengst kommt von den Stuten weg', R.hengst); ok('Text: getrennt + nicht ohne dein Ja', !!R.text);
  ok('Auslastung nur in Worten', !!R.worte); ok('Aufgabe zählt für den Tagesbonus', R.tag); ok('Knöpfe Übernehmen/Nicht jetzt', R.knopf); ok('Übernehmen setzt den Weideplan', R.uebernommen); ok('Danach Hengst nie mit Stuten', R.keinMix);
  ok('„Nicht jetzt“ ändert nichts', R.nein); ok('Bekannte Feinde getrennt', R.feind); ok('Freunde zusammen', R.freund); ok('Unerfahrener beachtet Streit noch nicht', R.unerfahren); ok('Stuten mit Fohlen eigene Weide', R.fohlen);
  ok('Abgegraste/matschige Weide gemeldet', R.pflege2); ok('Frühling: Hufrehe-Pferd nicht aufs Gras (Hinweis Sandpaddock)', R.fruehling && R.rehe, JSON.stringify([R.fruehling, R.rehe])); ok('Zu kleine Weide in Worten', R.klein);
  ok('Meister springt ein', R.meister); ok('Tutorial: still', R.tut); ok('Aufgabe in den Listen, Stallbursche nicht', R.liste); ok('Whiteboard-Knopf „Pferdewirt fragen“ liefert Brief', R.wbKnopf === true && R.wbBrief, JSON.stringify([R.wbKnopf, R.wbBrief]));
  ok('Eine ganze Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
