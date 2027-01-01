/* ================= Bauernhof-Ausbau (Kauf, Philipp 17.12.) =================
   Ein Hof erntet in sein eigenes Lager (Grundtempo 1 Nahrung / 20 s). Genau ein Fahrzeug holt die Ernte ab,
   liefert und fährt leer zurück; erst dann fährt es wieder. Ausbauten werden gekauft (Klick auf den Hof):
   Silo, Scheune, Kuhstall, Gewächshaus, Windrad je +25 % Ernte, Maschinenhalle doppelte Ladung, Hofladen verkauft direkt.
   Grafik ART.farmUp (100x80), b.ups = gekaufte Ausbauten, b.fu = Hof hat den grossen Platz. */
/* Nahrungsmodell (Philipp 23.12.): Jeder Einwohner isst laufend FOOD_EW Nahrung pro Minute, die Höfe müssen das decken.
   Ein Grundhof versorgt HOF_EW0 Einwohner, jeder Ausbau HOF_EW_UP mehr (voll ausgebaut 450). Alle Zahlen hier an einer Stelle. */
const FOOD_EW=.03,HOF_EW0=100,HOF_EW_UP=50,EAT_RAMP=1200,FARM_K=1.35;
const HOF_P=[500,900,1200,1600,2000,2600,3500],HOF_UP=[
  {id:'silo',w:'Grösseres Lager, versorgt 50 Einwohner mehr'},
  {id:'scheune',w:'Traktor lädt mehr, versorgt 50 Einwohner mehr'},
  {id:'maschinen',w:'Grosser Anhänger, versorgt 50 Einwohner mehr'},
  {id:'stall',w:'Weide mit Kühen, versorgt 50 Einwohner mehr'},
  {id:'hofladen',w:'Verkauft jede 3. Ernte für Geld, versorgt 50 mehr'},
  {id:'garten',w:'Versorgt 50 mehr, im Winter ohne Einbusse'},
  {id:'windrad',w:'Traktor startet früher, versorgt 50 mehr'}];
const HOF_N={silo:'Silo',scheune:'Scheune',stall:'Kuhstall',maschinen:'Maschinenhalle',garten:'Gewächshaus',hofladen:'Hofladen',windrad:'Windrad'};
const hofUps=b=>b.ups||(b.ups=[]),hofHas=(b,id)=>hofUps(b).includes(id);
/* Reihenfolge der Ausbauten je Hof (Philipp 22.12.): gekaufte zuerst, der Rest nach Zufall aus der Hofnummer. Preis richtet sich nach der Stufe. */
function hofOrder(b){const have=hofUps(b),rest=HOF_UP.map(u=>u.id).filter(id=>!have.includes(id));let h=((b.seed||1)*2654435761)>>>0;
  for(let i=rest.length-1;i>0;i--){h=(Math.imul(h,1664525)+1013904223)>>>0;const j=h%(i+1);[rest[i],rest[j]]=[rest[j],rest[i]]}return have.concat(rest)}
const hofNext=b=>{const id=hofOrder(b)[hofUps(b).length];return id?HOF_UP.find(u=>u.id===id):null},hofPrice=b=>HOF_P[Math.min(hofUps(b).length,HOF_P.length-1)];
/* Ernte: Grundhof HOF_EW0 Einwohner, jeder Ausbau +HOF_EW_UP; im Winter halbiert, ausser mit Gewächshaus. Ergebnis: Nahrung pro Sekunde */
const hofEW=b=>HOF_EW0+HOF_EW_UP*hofUps(b).length;
function hofRate(b){let k=1;if(!hofHas(b,'garten')&&window.SEASON){try{const w=SEASON.get().w;if(w&&w.winter)k*=1-.5*w.winter}catch(e){}}return hofEW(b)*FOOD_EW/60*k*(1+mkE('ernte'))}
/* Ladung je Fahrt und Lagergrösse */
const hofCap=b=>Math.max(3,Math.ceil(hofEW(b)*FOOD_EW*2))+(hofHas(b,'scheune')?2:0)+(hofHas(b,'maschinen')?Math.ceil(hofEW(b)*FOOD_EW):0),hofStore=b=>Math.round((hofCap(b)*2+(hofHas(b,'silo')?10:0))*dnStore());
const hofCar=b=>cars.find(c=>c.farm===b&&!c.dead);
/* Grafik-Stufe für den Rückfall ohne farmUp und für alte Logik (Fahrzeugtyp) */
function hofLv(b){const n=hofUps(b).length;return n>=4?3:n>=2?2:1}
/* Alter Spielstand: Stufe -> Ausbauten */
function hofMigrate(b){if(b.ups)return;b.ups=b.lv>=3?['silo','scheune','maschinen','stall']:b.lv>=2?['silo','maschinen']:[];b.store=b.store||0}
/* Platz für den grossen Hof (100x80) prüfen und belegen: eigene Felder und Bäume im Weg weichen */
function hofFit(b,strict){if(!A||!A.farmUp)return false;if(b.fu>=2||!A.farmBuild)return !!b.fu;const old=b.fu||0;if(old)markB(b);b.fu=2;
  // Platz suchen: am Ort, sonst etwas von der Strasse weg (lokal +y) und seitlich verschoben
  const x0=b.x,y0=b.y,rot=b.a+Math.PI/2,c=Math.cos(rot),sn=Math.sin(rot);let ok=false;
  // der Grundhof soll an seinem Platz bleiben: Hofmitte liegt hinter ihm (alter Grosshof: nur kleine Verschiebung)
  const sh=old?(strict?0:16):-A.farmBase(b.seed).oy;
  out:for(const back0 of strict?[0]:[0,6,12,18,24,30,36,42,48,60,72,-12,-24]){const back=back0+sh;for(const side of strict?[0]:[0,-8,8,-16,16,-24,24,-32,32,-48,48,-64,64]){b.x=x0+side*c-back*sn;b.y=y0+side*sn+back*c;if((nearEdge(b.x,b.y,54+sh)||!linked(b))&&farmRoom(b)&&hofRoadFree(b)){ok=true;break out}}}
  if(!ok){b.x=x0;b.y=y0;b.fu=old||undefined;if(old)markB(b);return old===1}
  const B=farmBox(b);if(b.x!==x0||b.y!==y0){markR(x0,y0,70);b.acc=null}
  fieldsFix(f=>fieldHitBox(f,B,6),[B]); // Felder (auch fremde) weichen: eindellen oder neu ansetzen
  markB(b);b.fu=2;clearTrees(b.x,b.y,Math.max(B.w,B.d)/2);markB(b);netDirty=true;return true}
/* keine Strasse und keine Schiene im Inneren des Hofplatzes (Raster 10 px) */
function hofRoadFree(b){const B=farmBox(b),c=Math.cos(B.rot),sn=Math.sin(B.rot),R=hyp(B.w,B.d)/2+30,st=farmStubs(B),E=edges.filter(e=>!st.has(e.id)&&e.pts.some(p=>hyp(p[0]-B.x,p[1]-B.y)<R+e.len));
  for(let u=-B.w/2;u<=B.w/2;u+=10)for(let v=-B.d/2;v<=B.d/2;v+=10){const x=B.x+u*c-v*sn,y=B.y+u*sn+v*c;
    for(const e of E)if(nearestOn(e.pts,e.cum,x,y).d<HW[e.lv]+1)return false;if(rails&&nearestOn(rails.pts,rails.cum,x,y).d<10)return false}
  return true}
/* Ernte ins Lager; Fahrzeug losschicken, wenn es zu Hause ist */
const HOF_SHOP=12;
function hofTick(b){b.store=Math.min(hofStore(b),(b.store||0)+1);
  if(hofHas(b,'hofladen')&&(b.store||0)>=1&&((b.sold=(b.sold||0)+1)%3===0)){b.store--;money+=HOF_SHOP;b.shop=(b.shop||0)+HOF_SHOP}}
/* Traktoren fahren allein, aber langsam los (Philipp 17.12.): Wartezeit nach der Heimkehr, ab dem 3. Ausbau nur noch kurz.
   Ein Klick auf den Hof schickt ihn sofort los. */
const HOF_WAIT=40,HOF_WAIT_FIX=6,HOF_FIX_AB=3;
const hofWait=b=>(hofUps(b).length>=HOF_FIX_AB?HOF_WAIT_FIX:HOF_WAIT)*(hofHas(b,'windrad')?.6:1);
const hofHome=b=>{b.rdy=now};
const hofReady=b=>linked(b)&&(b.store||0)>=1&&!hofCar(b);
let hofAcc=0;
let hofRefitT=0;
function hofAutoTick(dt){hofAcc+=dt;if(hofAcc<.5)return;hofAcc=0;if((hofRefitT+=.5)>=30){hofRefitT=0;for(const b of blds)if(b.t==='F'&&b.fu===1&&!b.cons&&A&&A.farmBuild){hofFit(b,true);break}}for(const b of blds)if(b.t==='F'&&!b.cons&&hofReady(b)){if(b.rdy==null)b.rdy=now-hofWait(b)/2;if(now-b.rdy>=hofWait(b))hofSend(b)}}
function hofSend(b,manual){if(!linked(b)||(b.store||0)<1||hofCar(b)||cars.length>240)return false;
  const [dst,kind0]=chooseTrip(b);if(!dst||dst===b||!dst.acc)return false;
  const legs=plan({e:b.acc.e,s:b.acc.s},{e:dst.acc.e,s:dst.acc.s});if(!legs)return false;
  const L0=legs[0],big=hofHas(b,'maschinen'),kind='tractor';if(!laneFree(L0.e,L0.dir,0,L0.p0,GAP[kind]+(big?14:4)))return false;
  let ideal=0;for(const L of legs)ideal+=(L.p1-L.p0)/SPEED[EM.get(L.e).lv];
  const load=Math.min(b.store,hofCap(b));b.store-=load;
  const c={mult:big?2:1,load,farm:b,cargo:b.seed%3?'grain':hofHas(b,'stall')?'cattle':'hay',legs,li:0,p:L0.p0,lane:0,kind,src:b,dst,col:CARC[ri(8)],wait:0,time:0,ideal:Math.max(.5,ideal),age:0,dx:b.acc.x,dy:b.acc.y,da:0,res:null};
  placeCar(c,true);cars.push(c);return true}
/* nach der Lieferung leer zurück zum Hof */
function hofReturn(c){const b=c.farm,d=c.dst;if(!b||!blds.includes(b)||!b.acc||!d.acc)return;
  const legs=plan({e:d.acc.e,s:d.acc.s},{e:b.acc.e,s:b.acc.s});if(!legs)return;
  let ideal=0;for(const L of legs)ideal+=(L.p1-L.p0)/SPEED[EM.get(L.e).lv];
  const r={mult:c.mult,load:0,farm:b,ret:true,cargo:null,legs,li:0,p:legs[0].p0,lane:0,kind:c.kind,src:d,dst:b,col:c.col,wait:0,time:0,ideal:Math.max(.5,ideal),age:0,dx:d.acc.x,dy:d.acc.y,da:0,res:null};
  placeCar(r,true);cars.push(r)}
/* Hof kaufen (Philipp 23.12.): Platz selbst wählen (Vorschau folgt dem Zeiger, Klick setzt), kein Einwohner-Limit mehr: ob ein weiterer Hof nötig ist,
   zeigt das Nahrungs-Abzeichen. Preis steigt sanft (FARM_K), die ersten Höfe bleiben günstig. */
const farmPrice=()=>{const n=farms().length;return n<2?80:n<3?160:Math.round(400*Math.pow(FARM_K,n-3)/10)*10};
let hofPlace=false,hofPend=null,hofGhSeed=1+ri(9000);
function hofPlaceOff(){hofPlace=false;hofPend=null}
function farmBuy(){if(hofPlace){hofPlaceOff();snd('klick');return}
  const p=farmPrice();if(money<p){snd('fehler');toast(`Dafür fehlen noch ${fr(p-money)}.`);return}
  setTool(4);hofPlace=true;hofPend=null;toast(MOB?'Tippe aufs freie Land, wo der Hof stehen soll, und tippe nochmals zum Bauen.':'Klicke aufs freie Land, wo der Hof stehen soll. Esc bricht ab.')}
/* Klick/Tippen im Platzwahl-Modus; Maus setzt sofort, Touch erst beim zweiten Tippen an derselben Stelle */
function hofPlaceClick(e,x,y){
  if(e.pointerType!=='mouse'){if(!hofPend||hyp(hofPend[0]-x,hofPend[1]-y)>40){hofPend=[x,y];snd('klick');return}x=hofPend[0];y=hofPend[1]}
  if(!farmOk(x,y)){snd('fehler');toast('Hier ist kein Platz für einen Hof: Er braucht freies Land, etwas Abstand zu Wegen, Häusern, Wasser und anderen Höfen.');return}
  const p=farmPrice();if(money<p){snd('fehler');toast(`Dafür fehlen noch ${fr(p-money)}.`);hofPlaceOff();return}
  money-=p;placeFarm(x,y);hofPlaceOff();hofGhSeed=1+ri(9000);toast('Ein neuer Hof ist entstanden. Verbinde ihn mit deinem Wegnetz.',farms().slice(-1)[0]);save();farmBtnUpdate()}
/* Vorschau: Hof halbtransparent, grün wenn der Platz frei ist, sonst rot; Preis darunter */
function hofGhost(){const q=hofPend||(hoverP&&!MOB?hoverP:null);if(!q||!A||!A.building)return;const[x,y]=q,ok=farmOk(x,y),k=1/Math.max(.55,cam.z);
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=ok?.7:.4;try{A.building(ctx,'F',1,hofGhSeed,0)}catch(e){}ctx.globalAlpha=1;
  ctx.fillStyle=ok?'rgba(74,222,128,.22)':'rgba(239,68,68,.28)';ctx.strokeStyle=ok?'#bbf7d0':'#fecaca';ctx.lineWidth=2*k;ctx.setLineDash([6*k,4*k]);ctx.beginPath();ctx.roundRect(-70,-56,140,112,10);ctx.fill();ctx.stroke();ctx.setLineDash([]);
  ctx.scale(k,k);ctx.font='700 12px Inter,system-ui,sans-serif';const t=fr(farmPrice()),w=ctx.measureText(t).width+16;ctx.fillStyle='#f6f1e4';ctx.beginPath();ctx.roundRect(-w/2,56/k+6,w,22,11);ctx.fill();
  ctx.fillStyle=ok?'#2a2418':'#b3261e';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,0,56/k+17);ctx.restore()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hofPlace)hofPlaceOff()});
const fbEl=$('farmBuy');
function farmBtnUpdate(){if(!fbEl)return;fbEl.style.display='';
  fbEl.innerHTML=`<img class="ti" alt="" src="${A.filzUrl('hofkaufen')}">Hof kaufen<small>${fr(farmPrice())}</small>`;fbEl.classList.toggle('dis',money<farmPrice());fbEl.classList.toggle('on',hofPlace)}
if(fbEl){fbEl.onclick=farmBuy;setInterval(farmBtnUpdate,700)}
/* ===== Nahrungsverbrauch (Philipp 23.12.): Einwohner essen laufend aus dem Marktlager. Alte Spielstände steigen über EAT_RAMP Sekunden sanft ein. ===== */
const eatRamp=()=>Math.min(1,(G.eatT==null?0:G.eatT)/EAT_RAMP);
const foodNeed=()=>popTotal()*FOOD_EW*eatRamp();                              // Verbrauch pro Minute
const foodSupply=()=>{let s=0;for(const b of blds)if(b.t==='F'&&!b.cons&&linked(b))s+=hofRate(b)*60;return s}; // Ernte verbundener Höfe pro Minute
function eatStep(dt){if(!G.market||!G.res)return;
  if(G.eatT==null){G.eatT=0;if(popTotal()>0)toast('Neu: Deine Einwohner essen jetzt mit. Die Höfe müssen sie versorgen. Das Nahrungs-Abzeichen oben zeigt, ob es reicht.')}
  G.eatT=Math.min(EAT_RAMP,G.eatT+dt);const n=foodNeed();if(n>0)G.res.food=Math.max(0,G.res.food-n/60*dt)}
/* Umzug eines eingeschlossenen Hofs (Philipp 25.12.): Die Stadt baut am Rand einen neuen Hof an die Strasse, der alte wird zum Laden.
   Der neue Hof erbt Ausbauten, Lager und Ausbaustufe, der Spieler verliert nichts. Ohne freien Platz bleibt der Hof, wie er ist. */
function hofUmzug(old){
  const acc=old.acc?EM.get(old.acc.e):null,comp=acc?compOf.get(acc.a):null,C=[];
  for(const e of edges){if(comp!=null&&compOf.get(e.a)!==comp)continue;
    for(let s=50;s<e.len-50;s+=60){const p=at(e.pts,e.cum,s),th=Math.atan2(p[3],p[2]);
      for(const side of[-1,1])for(const dist of[105,125])for(const fl of[0,Math.PI]){
        const x=p[0]-p[3]*dist*side,y=p[1]+p[2]*dist*side;
        if(x<80||y<80||x>WW-80||y>HH-80||isWater(x,y,60)||isRock(x,y,70)||hyp(x-old.x,y-old.y)<260)continue;
        let bad=false,n=0;for(const b of blds){const d=hyp(b.x-x,b.y-y);if(b.t==='F'&&d<170){bad=true;break}if('RCIBX'.includes(b.t)&&d<240)n++}
        if(bad)continue;for(const f of fields)if(f.f!==old.id&&hyp(f.x-x,f.y-y)<Math.max(f.w,f.h)/2+80){bad=true;break}
        if(bad||rails&&nearestOn(rails.pts,rails.cum,x,y).d<105)continue;
        C.push({x,y,a:th-Math.PI/2+fl,px:p[0],py:p[1],sc:n*60+hyp(x-old.x,y-old.y)*.15+Math.random()*40})}}}
  C.sort((a,b)=>a.sc-b.sc);
  for(const c of C.slice(0,80)){
    const nf=mkB('F',c.x,c.y);nf.a=c.a;nf.lv=old.lv;blds.push(nf);
    if(old.ups&&old.ups.length)nf.ups=old.ups.slice();
    const fail=()=>{blds=blds.filter(o=>o!==nf);markB(nf)};
    if(!hofFit(nf,true)){fail();continue} // Platz für den ausgebauten Hof (auch ohne Ausbauten, damit später gebaut werden kann)
    // kurzer Feldweg von der Strasse bis in den Hof (kostenlos), damit der neue Hof gleich angebunden ist
    const L0=hyp(nf.x-c.px,nf.y-c.py),ex=nf.x-(nf.x-c.px)/L0*50,ey=nf.y-(nf.y-c.py)/L0*50, // endet kurz vor der Hofmitte (sonst gilt der Weg als durch den Hof)
      raw=[0,.33,.66,1].map(t=>[c.px+(ex-c.px)*t,c.py+(ey-c.py)*t]),pl=planStroke(raw,1);
    if(!pl||pl.kind!=='new'||pl.blocked){fail();continue}
    const m0=money;snapCars();commitStroke(pl,1);money=m0;calcNet();remapSplits();rerouteAll();
    nf.store=old.store||0;nf.fam=famAt(nf.x,nf.y);
    farmFields(nf,2+ri(2));clearTrees(nf.x,nf.y,105);if(hofHas(nf,'stall'))hofWeide(nf);
    old.ups=undefined;old.store=0;old.fu=undefined;
    poof(nf.x,nf.y,1);snd('gebaeude',{typ:'F',x:nf.x,y:nf.y});netDirty=true;return nf}
  return null}
/* Weide: Mit dem Kuhstall bekommt der Hof eine eigene Weide (sein grösstes Feld, eingezäunt). Nur dort stehen Kühe. */
function hofWeide(b){if(!hofHas(b,'stall'))return;const mine=fields.filter(f=>f.f===b.id);if(!mine.length)return;
  let w=mine.find(f=>f.weide);if(!w){w=mine.reduce((a,f)=>f.w*f.h>a.w*a.h?f:a);w.weide=true;w.c=8;netDirty=true;markR(w.x,w.y,(w.rad||Math.max(w.w,w.h)/2)+12)}
  const n=cows.filter(c=>c.fl===w).length;for(let k=n;k<3;k++)cows.push({f:b.id,fl:w,x:w.x+rnd(-8,8),y:w.y+rnd(-8,8),a:rnd(0,6),t:0})}
/* Kauf */
function hofBuy(b,id){const u=HOF_UP.find(q=>q.id===id);if(!u||hofHas(b,id))return;const pr=hofPrice(b);
  if(money<pr){snd('fehler');toast(`Dafür fehlen noch ${fr(pr-money)}.`);return}
  if(!hofFit(b)){snd('fehler');toast('Rund um den Hof ist zu wenig Platz für den Ausbau. Verlege Wege oder Häuser direkt am Hof, dann klappt es.');return}
  money-=pr;markB(b);hofUps(b).push(id);b.lv=hofLv(b);markB(b);netDirty=true;poof(b.x,b.y,1);snd('upgrade',{x:b.x,y:b.y,spieler:true});
  if(id==='stall')hofWeide(b);snd('klick');save();hmUpdate()}
/* Linksklick/Tippen: Traktor sofort losschicken. Das Menü öffnet sich per Rechtsklick, auf Touch durch langes Drücken. */
function hofClick(b){if(hofReady(b)&&hofSend(b,true)){snd('klick');return}
  if(hofCar(b))return;
  if(!linked(b))toast('Dieser Hof ist noch nicht mit der Anlegestelle oder dem Markt verbunden.');
  else tipOnce('hofmenu',MOB?'Noch keine Ernte bereit. Halte den Hof gedrückt, um das Hof-Menü zu öffnen.':'Noch keine Ernte bereit. Rechtsklick auf den Hof öffnet das Hof-Menü.',30)}
/* Menü am Hof */
let hmSel=null;const hmEl=$('hm');
function openFarmMenu(b,cx,cy){closeRoadMenu();hmSel=b;hmUpdate();hmEl.style.display='block';
  const w=hmEl.offsetWidth,h=hmEl.offsetHeight;hmEl.style.left=Math.max(8,Math.min(innerWidth-w-8,cx+14))+'px';hmEl.style.top=Math.max(8,Math.min(innerHeight-h-8,cy+14))+'px';tip.style.display='none';snd('klick')}
function closeFarmMenu(){hmSel=null;hmEl.style.display='none'}
function dockMenu(b){const L=$('hmL');$('hmT').textContent='Anlegestelle';const k=expKeep(),rest=Math.max(0,Math.ceil(expT-now));
  const bt=boat?'da':expAvail(b)<=0?'—':rest>0?rest+' s':'gleich';
  $('hmI').innerHTML=hmStats([[Math.floor(b.cargo||0),'Lager'],[bt,'Nächstes Boot'],[fr(G.expSum||0),'Verdient']]);
  if(L.dataset.d&&$('hmR')){$('hmRv').textContent=k>=200?'Nahrung nicht exportieren':`Nahrung exportieren ab Lager ${k}`;return}
  L.dataset.d=1;L.innerHTML=`<p class="rmS" id="hmRv"></p><input id="hmR" type="range" min="10" max="200" step="10" style="width:100%">`;
  const r=$('hmR');r.value=k;$('hmRv').textContent=k>=200?'Nahrung nicht exportieren':`Nahrung exportieren ab Lager ${k}`;r.oninput=()=>{G.keep=+r.value;$('hmRv').textContent=G.keep>=200?'Nahrung nicht exportieren':`Nahrung exportieren ab Lager ${G.keep}`};r.onchange=save}
function hmUpdate(){const b=hmSel;if(!b)return;if(!blds.includes(b)){closeFarmMenu();return}hmIcon(b);
  if(b.t==='D'){dockMenu(b);return}if(b.t==='SA'||b.t==='HF'){indMenu(b);return}$('hmL').dataset.d='';
  const per=1/hofRate(b),c=hofCar(b),rest=Math.max(0,Math.ceil(hofWait(b)-(now-(b.rdy==null?now:b.rdy))));
  const n=hofUps(b).length,st=!linked(b)?'Nicht mit dem Markt verbunden':c?(c.ret?'Traktor fährt zurück':'Traktor unterwegs'):hofReady(b)?(n>=HOF_FIX_AB?'Traktor fährt gleich los':`Traktor fährt in ${rest} s los · Klick: sofort`):'Wartet auf Ernte';
  $('hmT').textContent='Bauernhof · Stufe '+(n+1);
  $('hmI').innerHTML=hmStats([[hofEW(b),'Einwohner'],[Math.floor(b.store||0)+' / '+hofStore(b),'Lager'],[hofCap(b),'pro Fahrt']].concat(hofHas(b,'hofladen')?[[fr(b.shop||0),'Hofladen']]:[]))+(!linked(b)?`<div class="hmSt bad">${st}</div>`:'');
  const L=$('hmL');L.innerHTML='';
  const nx=hofNext(b);
  if(!nx){const p=document.createElement('p');p.className='hmMax';p.textContent='Voll ausgebaut';L.appendChild(p)}
  else{const bt=document.createElement('button'),ok=money>=hofPrice(b);bt.className='rmB hmUp'+(ok?' ok':'');
    const eff=nx.w;
    bt.innerHTML=`<span><b>${HOF_N[nx.id]}</b><small>${eff}</small></span><em>${fr(hofPrice(b))}</em>`;
    bt.title=ok?'':`Es fehlen ${fr(hofPrice(b)-money)}`;bt.setAttribute('aria-disabled',ok?'false':'true');bt.onclick=()=>{if(money>=hofPrice(b))hofBuy(b,nx.id);else{snd('klick');toast(`Es fehlen noch ${fr(hofPrice(b)-money)}.`)}};L.appendChild(bt)}
}
function hmStats(a){return'<div class="hmS">'+a.map(x=>`<div><b>${x[0]}</b><small>${x[1]}</small></div>`).join('')+'</div>'}
$('hmX').onclick=closeFarmMenu;

/* Hinweis über dem Hof, wenn Ernte bereitliegt und der Traktor noch wartet: rundes Filz-Abzeichen (Korb), Ring = Wartezeit bis zur Abfahrt,
   Zahl = Menge im Lager, gelb bei vollem Lager (Philipp 23.12.) */
function hofDraw(){const k=1/Math.max(.55,cam.z);for(const b of blds){if(b.t!=='F'||b.cons||!hofReady(b)||hofUps(b).length>=HOF_FIX_AB)continue;
  const[w,d]=sz(b),FB=b.fu?farmBox(b):null,top=FB?(Math.abs(FB.w*Math.sin(FB.rot))+Math.abs(FB.d*Math.cos(FB.rot)))/2:0,y=b.y-Math.max(Math.max(w,d)/2,top)-8*k,f=Math.min(1,(now-(b.rdy==null?now:b.rdy))/HOF_WAIT),full=(b.store||0)>=hofStore(b)-.01,bob=Math.sin(now*3)*1.2;
  ctx.save();ctx.translate(b.x,y-24*k+bob);ctx.scale(k,k);filzBadge(ctx,{icon:'korb',f,n:Math.floor(b.store||0),col:full?'#d98a00':'#2f9e5b'});ctx.restore()}}
/* ===== Bauschild (Philipp 23.12.): kleine Filz-Tafel an jeder Baustelle. Grau = fehlt noch, farbig = geliefert. Häuser zeigen den Korb (Nahrung, beim Baustart bezahlt) und das Brett (Lieferung). ===== */
function siteTags(){const V=(x,y,r)=>x+r>cam.x&&x-r<cam.x+VW/cam.z&&y+r>cam.y&&y-r<cam.y+VH/cam.z;if(!A||!A.filz||cam.z<.45)return;const k=1/Math.max(.55,cam.z);
  for(const b of blds){const c=b.cons;if(!c||c.up||c.ms||b.dead||!V(b.x,b.y,90))continue;
    const slots=[];if(b.t==='R')slots.push(['korb',1]);slots.push(['holz',Math.min(1,(c.got||0)/Math.max(1,c.need))]);
    const[w,d]=sz(b),S=15,P=3,W=slots.length*S+(slots.length-1)*3+P*2,H=S+P*2;
    ctx.save();ctx.translate(b.x,b.y-Math.max(w,d)/2-6*k);ctx.scale(k,k);
    ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=3;ctx.shadowOffsetY=1;ctx.fillStyle='#f6f1e4';ctx.beginPath();ctx.roundRect(-W/2,-H,W,H,7);ctx.fill();ctx.shadowColor='transparent';
    ctx.strokeStyle='rgba(42,36,24,.3)';ctx.lineWidth=1;ctx.setLineDash([2,2]);ctx.beginPath();ctx.roundRect(-W/2+1.5,-H+1.5,W-3,H-3,5.5);ctx.stroke();ctx.setLineDash([]);
    slots.forEach(([n,f],i)=>{const im=A.filz(n);if(!im)return;const x=-W/2+P+i*(S+3),y=-H+P;
      ctx.save();ctx.beginPath();ctx.arc(x+S/2,y+S/2,S/2,0,7);ctx.clip();ctx.fillStyle='#d8d1bd';ctx.fillRect(x,y,S,S);
      ctx.globalAlpha=.4;ctx.filter='grayscale(1)';ctx.drawImage(im,x,y,S,S);ctx.filter='none';ctx.globalAlpha=1;
      if(f>0){ctx.beginPath();ctx.rect(x,y,S*f,S);ctx.clip();ctx.drawImage(im,x,y,S,S)}ctx.restore()});
    ctx.restore()}}
