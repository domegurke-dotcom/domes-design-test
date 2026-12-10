// Messung (9.12.2026): Fohlenschau-Noten von Fohlen aus Spitzen-Eltern (beste 3 % Stuten, 2 % Hengste) gegen Durchschnitts-Eltern, 8 Rassen. Start: node tests/fohlenschau-elite-messung.js index.html
const {chromium}=require("playwright");const path=require("path");
(async()=>{const b=await chromium.launch();const pg=await b.newPage();const errs=[];pg.on("pageerror",e=>errs.push(e.message));
await pg.goto(require("url").pathToFileURL(path.resolve(process.argv[2])).href);await pg.waitForTimeout(700);
await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
const r=await pg.evaluate(()=>{document.getElementById('dlg').hidden=true;window.zeigeStall=()=>{};window.zeigeTag=()=>{};
const R=["hannoveraner","trakehner","oldenburger","haflinger","welshcob","friese","noriker","araber"];const box=spiel.boxen[0];const out={};const fehl=[];
const mk=(r,g)=>{const p=neuesPferd({rasse:r,alter:8,geschlecht:g});p.pflege=erzeugePflege(p);p.werte=p.werte||erzeugeWerte(p);werteErgaenzen(p);p.s=fohlenNoten(p,null,true).gesamt;return p;};
const stat=a=>{a=a.slice().sort((x,y)=>x-y);const m=a.reduce((s,x)=>s+x,0)/a.length;return {n:a.length,mittel:+m.toFixed(2),median:a[a.length>>1],p10:a[Math.floor(a.length*.1)],p90:a[Math.floor(a.length*.9)],max:a[a.length-1],silber:+(100*a.filter(x=>x>=FS_PRAEMIE&&x<FS_GOLD).length/a.length).toFixed(1),gold:+(100*a.filter(x=>x>=FS_GOLD).length/a.length).toFixed(1)};};
const alleE=[],alleD=[];
for(const r of R){const St=[],H=[];for(let i=0;i<300;i++){St.push(mk(r,"Stute"));H.push(mk(r,"Hengst"));}
 St.sort((a,b)=>b.s-a.s);H.sort((a,b)=>b.s-a.s);const eS=St.slice(0,9),eH=H.slice(0,6);   /* beste 3 % Stuten, 2 % Hengste */
 const zucht=(Ms,Vs,n,ziel)=>{for(let i=0;i<n;i++){const M=Ms[i%Ms.length],V=Vs[i%Vs.length];try{box.pferd=M;box.tot=false;box.fohlen=null;M.traechtig={vater:V};geburt(box,V,true);const f=box.fohlen;if(!f){fehl.push("kein Fohlen");continue;}f.werte=f.werte||erzeugeWerte(f);ziel.push(fohlenNoten(f,Math.random).gesamt);}catch(e){fehl.push(e.message);}}};
 const E=[],D=[];zucht(eS,eH,100,E);zucht(St.slice(100,200),H.slice(100,200),100,D);
 out[r]={eltern:`Stute ${eS[0].s}–${eS[8].s}, Hengst ${eH[0].s}–${eH[5].s}`,elite:stat(E),durchschnitt:stat(D)};alleE.push(...E);alleD.push(...D);}
out.GESAMT_elite=stat(alleE);out.GESAMT_durchschnitt=stat(alleD);out.fehler=[...new Set(fehl)].slice(0,3);return out;});
console.log(JSON.stringify(r,null,1),errs.slice(0,2));await b.close();})();
