// 2.12.2026 (Dome): Handy hochkant – das Klemmbrett „Pferd · heute“ unter dem Boxbild zeigt auch die Termine (Hufe, Impfung, Wurmkur, Zähne). Aufruf: node tests/klemmbrett-termine-hochformat-test.js [BxH] (Standard 390x844)
const { chromium } = require('playwright'); const [W, H] = (process.argv[2] || '390x844').split('x').map(Number);
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true });
  await pg.addInitScript(() => { localStorage.setItem("zuchtstall-boxfenster", "1"); });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true;
    const p = neuesPferd({ rein: true, rasse: "hannoveraner", geschlecht: "Wallach", alter: 8, name: "Eigen" }); p.pflege = erzeugePflege(p); spiel.boxen[0].pferd = p; aktBox = 0; zeigeSchirm(null); zeigeStall(); zeigeTag(); });
  await pg.waitForTimeout(600);
  const r = await pg.evaluate(() => { const k = [...document.querySelectorAll('.klemmbrett')].filter(x => x.getBoundingClientRect().width > 2); return { n: k.length, termine: k.some(x => !!x.querySelector('.kb-termine .kb-tliste li')), text: k.map(x => x.innerText.replace(/\s+/g, ' ').slice(0, 220)).join(' | ') }; });
  ok('Klemmbrett sichtbar (Hochformat)', r.n >= 1, JSON.stringify(r));
  ok('Klemmbrett zeigt „📅 Termine“ mit Zeilen', r.termine, r.text);
  await pg.screenshot({ path: (process.env.BILDER || '.') + '/klemmbrett-hochformat.png' }).catch(() => {});
  const info = pg.locator('.klemmbrett [data-kbinfo]').first(); if (await info.count()) { await info.scrollIntoViewIfNeeded().catch(() => {}); await info.click().catch(() => {}); ok('Info-Knopf an einem Termin klappt auf', await pg.evaluate(() => [...document.querySelectorAll('.kb-tliste [id^=kbt]')].some(e => !e.hidden))); }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some(x => x[0] === '✗') ? 1 : 0); })();
