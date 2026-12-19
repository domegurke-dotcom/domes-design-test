// Etappe 4 (Dome): Anlage zwillA hat Anzeigenamen + Admin-Gen-Zeile; Rassen-Anzeigenamen Englisches Vollblut / Deutscher Traber / Französischer Traber / Standardbred.
// Start: NODE_PATH=<playwright> node tests/namen-zwilling-test.js [Bilder-Ordner] [BxH]   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path'); const O = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null;
const [BW, BH] = (process.argv[3] || '1366x768').split('x').map(Number);
(async () => {
  const b = await chromium.launch(); const errs = []; const L = []; const ok = (n, c, x) => L.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const pg = await b.newPage({ viewport: { width: BW, height: BH } }); pg.on('pageerror', e => errs.push(e.message));
  const bild = async n => { if (O) await pg.screenshot({ path: `${O}/${n}-${BW}x${BH}.png` }); };
  try {
    await pg.goto('file://' + datei); await pg.waitForTimeout(500);
    await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
    await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Lindenhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = true; spiel.stufenAn = false; });
    const n = await pg.evaluate(() => ({ v: rasseById('vollblut').name, t: rasseById('traber').name, f: rasseById('franztraber').name, s: rasseById('standardbred').name, zn: EX_NAME.zwillA }));
    ok('Rassennamen', n.v === 'Englisches Vollblut' && n.t === 'Deutscher Traber' && n.f === 'Französischer Traber' && /^Standardbred/.test(n.s), JSON.stringify(n));
    ok('EX_NAME.zwillA', /Zwillingsneigung/.test(n.zn || ''), n.zn);
    /* Aufschlüsselung eines Pferdes mit Herkunft */
    const h = await pg.evaluate(() => { const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Nixe' }); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); spiel.boxen[0].pferd = p; aktBox = 0; aufschlTeil = 'anlage'; return { html: aufschluesselungHTML(p), hk: !!p.herkunft }; });
    ok('Aufschlüsselung (Anlagen; seit 28.11. nicht mehr unter Exterieur) nennt „Zwillingsneigung“ – Herkunft ' + h.hk, /Zwillingsneigung/.test(h.html), h.html.replace(/<[^>]+>/g, ' ').slice(0, 300));
    /* Gene selbst wählen in der Enzyklopädie – Rassenansicht */
    await pg.evaluate(() => { zeigeRassen(); }); await pg.waitForTimeout(300);
    const liste = await pg.evaluate(() => document.getElementById("auswahl").innerText); await bild('N1-enz');
    ok('Enzyklopädie nennt Englisches Vollblut', /Englisches Vollblut/.test(liste), liste.slice(0, 200));
    ok('Enzyklopädie nennt Deutscher Traber', /Deutscher Traber/.test(liste));
    await pg.evaluate(() => { const k = document.querySelector('.rasse[data-id="vollblut"]'); k && k.click(); }); await pg.waitForTimeout(500); await bild('N2-ras');
    const b1 = await pg.$('#genLaborAuf'); ok('Knopf Gene selbst wählen da', !!b1);
    if (b1) { await b1.click(); await pg.waitForTimeout(500);
      const gl = await pg.evaluate(() => $('glSteuer').innerText); ok('Genlabor: Zeile Zwillingsneigung', /Zwillingsneigung/.test(gl), gl.slice(0, 300));
      await pg.evaluate(() => document.querySelector('#glSteuer').scrollTo(0, 99999)); await bild('N3-gene');
      await pg.click('[data-glex="zwillA"][data-v="0.9"]'); await pg.waitForTimeout(300);
      const w = await pg.evaluate(() => wahl.ex.zwillA); ok('Wahl „hoch“ setzt zwillA 0,9', w === .9, String(w));
      const an = await pg.evaluate(() => (document.querySelector('[data-glex="zwillA"].an') || {}).textContent); ok('Auswahl „hoch“ markiert', an === 'hoch', an); await bild('N4-hoch'); }
    ok('keine Seitenfehler', !errs.length, errs.join(' | '));
  } catch (e) { ok('Ablauf', false, e.message.split('\n')[0]); await bild('FEHLER'); }
  console.log(L.join('\n')); await b.close(); process.exit(L.some(x => x.startsWith('✗')) ? 1 : 0);
})();
