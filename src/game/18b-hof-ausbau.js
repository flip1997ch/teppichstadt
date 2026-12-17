/* ================= Bauernhof-Ausbau (Kauf, Philipp 17.12.) =================
   Ein Hof erntet in sein eigenes Lager (Grundtempo 1 Nahrung / 20 s). Genau ein Fahrzeug holt die Ernte ab,
   liefert und fährt leer zurück; erst dann fährt es wieder. Ausbauten werden gekauft (Klick auf den Hof):
   Silo, Scheune, Kuhstall, Gewächshaus, Windrad je +25 % Ernte, Maschinenhalle doppelte Ladung, Hofladen verkauft direkt.
   Grafik ART.farmUp (100x80), b.ups = gekaufte Ausbauten, b.fu = Hof hat den grossen Platz. */
const HOF_T=20,HOF_UP=[
  {id:'silo',p:500,w:'+25 % Ernte'},
  {id:'scheune',p:900,w:'+25 % Ernte'},
  {id:'maschinen',p:1200,w:'Grosser Anhänger: doppelte Ladung'},
  {id:'stall',p:1600,w:'+25 % Ernte'},
  {id:'hofladen',p:2000,w:'Verkauft einen Teil direkt: Fr. 4 pro Ernte'},
  {id:'garten',p:2600,w:'+25 % Ernte'},
  {id:'windrad',p:3500,w:'+25 % Ernte'}];
const HOF_N={silo:'Silo',scheune:'Scheune',stall:'Kuhstall',maschinen:'Maschinenhalle',garten:'Gewächshaus',hofladen:'Hofladen',windrad:'Windrad'};
const hofUps=b=>b.ups||(b.ups=[]),hofHas=(b,id)=>hofUps(b).includes(id);
function hofRate(b){let k=1;for(const id of['silo','scheune','stall','garten','windrad'])if(hofHas(b,id))k+=.25;return k/HOF_T}
const hofCap=b=>hofHas(b,'maschinen')?6:3;
const hofCar=b=>cars.find(c=>c.farm===b&&!c.dead);
/* Grafik-Stufe für den Rückfall ohne farmUp und für alte Logik (Fahrzeugtyp) */
function hofLv(b){const n=hofUps(b).length;return n>=4?3:n>=2?2:1}
/* Alter Spielstand: Stufe -> Ausbauten */
function hofMigrate(b){if(b.ups)return;b.ups=b.lv>=3?['silo','scheune','maschinen','stall']:b.lv>=2?['silo','maschinen']:[];b.store=b.store||0}
/* Platz für den grossen Hof (100x80) prüfen und belegen: eigene Felder und Bäume im Weg weichen */
function hofFit(b){if(!A||!A.farmUp)return false;if(b.fu)return true;
  // Platz suchen: am Ort, sonst etwas von der Strasse weg (lokal +y) und seitlich verschoben
  const x0=b.x,y0=b.y,rot=b.a+Math.PI/2,c=Math.cos(rot),sn=Math.sin(rot);let ok=false;
  out:for(const back of[0,6,12,18,24,30,36,42,48])for(const side of[0,-8,8,-16,16,-24,24,-32,32]){b.x=x0+side*c-back*sn;b.y=y0+side*sn+back*c;if(nearEdge(b.x,b.y,54)&&farmRoom(b)&&hofRoadFree(b)&&!fields.some(f=>f.f!==b.id&&boxHit(farmBox(b),{x:f.x,y:f.y,w:f.w,d:f.h,rot:f.a},1))){ok=true;break out}}
  if(!ok){b.x=x0;b.y=y0;return false}
  const B=farmBox(b);if(b.x!==x0||b.y!==y0){markR(x0,y0,70);b.acc=null}
  fields=fields.filter(f=>f.f!==b.id||!boxHit(B,{x:f.x,y:f.y,w:f.w,d:f.h,rot:f.a},2));cows=cows.filter(c=>fields.includes(c.fl));
  if(fields.some(f=>boxHit(B,{x:f.x,y:f.y,w:f.w,d:f.h,rot:f.a},1)))return false;
  markB(b);b.fu=1;clearTrees(b.x,b.y,Math.max(B.w,B.d)/2);markB(b);netDirty=true;return true}
/* keine Strasse und keine Schiene im Inneren des Hofplatzes (Raster 10 px) */
function hofRoadFree(b){const B=farmBox(b),c=Math.cos(B.rot),sn=Math.sin(B.rot),R=hyp(B.w,B.d)/2+30,E=edges.filter(e=>e.pts.some(p=>hyp(p[0]-B.x,p[1]-B.y)<R+e.len));
  for(let u=-B.w/2;u<=B.w/2;u+=10)for(let v=-B.d/2;v<=B.d/2;v+=10){const x=B.x+u*c-v*sn,y=B.y+u*sn+v*c;
    for(const e of E)if(nearestOn(e.pts,e.cum,x,y).d<HW[e.lv]+1)return false;if(rails&&nearestOn(rails.pts,rails.cum,x,y).d<10)return false}
  return true}
/* Ernte ins Lager; Fahrzeug losschicken, wenn es zu Hause ist */
function hofTick(b){const cap=hofCap(b);b.store=Math.min(cap*2,(b.store||0)+1);
  if(hofHas(b,'hofladen')&&linked(b)){money+=4;if(now-(b._hl||-9)>6){b._hl=now;floats.push({x:b.x,y:b.y-20,s:'+4',t:0})}}
  hofSend(b)}
function hofSend(b){if(!linked(b)||(b.store||0)<1||hofCar(b)||cars.length>240)return false;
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
/* Kauf */
function hofBuy(b,id){const u=HOF_UP.find(q=>q.id===id);if(!u||hofHas(b,id))return;
  if(money<u.p){snd('fehler');toast(`Dafür fehlen noch ${fr(u.p-money)}.`);return}
  if(!hofFit(b)){snd('fehler');toast('Rund um den Hof ist zu wenig Platz für den Ausbau. Verlege Wege oder Häuser direkt am Hof, dann klappt es.');return}
  money-=u.p;markB(b);hofUps(b).push(id);b.lv=hofLv(b);markB(b);netDirty=true;poof(b.x,b.y,1);snd('upgrade',{x:b.x,y:b.y,spieler:true});
  toast(`${HOF_N[id]} gebaut: ${u.w}.`);save();hmUpdate()}
/* Menü am Hof */
let hmSel=null;const hmEl=$('hm');
function openFarmMenu(b,cx,cy){closeRoadMenu();hmSel=b;hmUpdate();hmEl.style.display='block';
  const w=hmEl.offsetWidth,h=hmEl.offsetHeight;hmEl.style.left=Math.max(8,Math.min(innerWidth-w-8,cx+14))+'px';hmEl.style.top=Math.max(8,Math.min(innerHeight-h-8,cy+14))+'px';tip.style.display='none';snd('klick')}
function closeFarmMenu(){hmSel=null;hmEl.style.display='none'}
function hmUpdate(){const b=hmSel;if(!b)return;if(!blds.includes(b)){closeFarmMenu();return}
  const per=1/hofRate(b),c=hofCar(b);
  $('hmT').textContent='Bauernhof';
  $('hmI').innerHTML=`Ernte: 1 Nahrung alle ${per.toFixed(per<10?1:0)} s · Lager ${Math.floor(b.store||0)} von ${hofCap(b)*2}<br>Traktor: ${hofCap(b)} pro Fahrt · ${!linked(b)?'nicht mit dem Markt verbunden':c?(c.ret?'fährt zurück':'unterwegs'):'wartet auf Ernte'}`;
  const L=$('hmL');L.innerHTML='';
  for(const u of HOF_UP){const has=hofHas(b,u.id),bt=document.createElement('button');bt.className='rmB';
    bt.innerHTML=has?`<span>✓ ${HOF_N[u.id]}<small>${u.w}</small></span>`:`<span>${HOF_N[u.id]}<small>${u.w}</small></span><em>${fr(u.p)}</em>`;
    bt.disabled=has||money<u.p;if(!has)bt.onclick=()=>hofBuy(b,u.id);L.appendChild(bt)}}
$('hmX').onclick=closeFarmMenu;
