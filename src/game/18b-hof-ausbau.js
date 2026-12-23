/* ================= Bauernhof-Ausbau (Kauf, Philipp 17.12.) =================
   Ein Hof erntet in sein eigenes Lager (Grundtempo 1 Nahrung / 20 s). Genau ein Fahrzeug holt die Ernte ab,
   liefert und fährt leer zurück; erst dann fährt es wieder. Ausbauten werden gekauft (Klick auf den Hof):
   Silo, Scheune, Kuhstall, Gewächshaus, Windrad je +25 % Ernte, Maschinenhalle doppelte Ladung, Hofladen verkauft direkt.
   Grafik ART.farmUp (100x80), b.ups = gekaufte Ausbauten, b.fu = Hof hat den grossen Platz. */
const HOF_T=20,HOF_P=[500,900,1200,1600,2000,2600,3500],HOF_UP=[
  {id:'silo',w:'Grösseres Lager'},
  {id:'scheune',w:'Traktor lädt 2 mehr pro Fahrt'},
  {id:'maschinen',w:'Grosser Anhänger: doppelte Ladung'},
  {id:'stall',w:'Weide mit Kühen: +25 % Ernte'},
  {id:'hofladen',w:'Verkauft jede 3. Ernte direkt für Geld'},
  {id:'garten',w:'+25 % Ernte, im Winter ohne Einbusse'},
  {id:'windrad',w:'Traktor fährt schneller wieder los'}];
const HOF_N={silo:'Silo',scheune:'Scheune',stall:'Kuhstall',maschinen:'Maschinenhalle',garten:'Gewächshaus',hofladen:'Hofladen',windrad:'Windrad'};
const hofUps=b=>b.ups||(b.ups=[]),hofHas=(b,id)=>hofUps(b).includes(id);
/* Reihenfolge der Ausbauten je Hof (Philipp 22.12.): gekaufte zuerst, der Rest nach Zufall aus der Hofnummer. Preis richtet sich nach der Stufe. */
function hofOrder(b){const have=hofUps(b),rest=HOF_UP.map(u=>u.id).filter(id=>!have.includes(id));let h=((b.seed||1)*2654435761)>>>0;
  for(let i=rest.length-1;i>0;i--){h=(Math.imul(h,1664525)+1013904223)>>>0;const j=h%(i+1);[rest[i],rest[j]]=[rest[j],rest[i]]}return have.concat(rest)}
const hofNext=b=>{const id=hofOrder(b)[hofUps(b).length];return id?HOF_UP.find(u=>u.id===id):null},hofPrice=b=>HOF_P[Math.min(hofUps(b).length,HOF_P.length-1)];
/* Ernte: Kuhstall und Gewächshaus je +25 %; im Winter halbiert, ausser mit Gewächshaus */
function hofRate(b){let k=1;if(hofHas(b,'stall'))k+=.25;if(hofHas(b,'garten'))k+=.25;
  else if(window.SEASON){try{const w=SEASON.get().w;if(w&&w.winter)k*=1-.5*w.winter}catch(e){}}return k/HOF_T}
/* Ladung je Fahrt und Lagergrösse */
const hofCap=b=>(3+(hofHas(b,'scheune')?2:0))*(hofHas(b,'maschinen')?2:1),hofStore=b=>Math.round((hofCap(b)*2+(hofHas(b,'silo')?10:0))*dnStore());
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
const HOF_WAIT=75,HOF_WAIT_FIX=6,HOF_FIX_AB=3;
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
/* Hof kaufen (Philipp 18.12.): Höfe entstehen nur noch durch Kauf, an zufälligem freien Platz. Die ersten 3 Höfe (Gemeindehaus braucht 3) günstig und ohne Limit, danach 1 Hof pro 25 Einwohner. */
const farmPrice=()=>{const n=farms().length;return n<2?80:n<3?160:Math.round(400*Math.pow(1.6,n-3)/10)*10},farmAllowed=()=>Math.max(3,1+Math.floor(popTotal()/25));
function farmBuy(){const n=farms().length;
  if(n>=farmAllowed()){snd('fehler');toast(`Noch kein Platz für einen weiteren Hof: Es braucht ${(n)*25} Einwohner, die Nahrung brauchen.`);return}
  const p=farmPrice();if(money<p){snd('fehler');toast(`Dafür fehlen noch ${fr(p-money)}.`);return}
  for(let k=0;k<400;k++){const x=rnd(60,WW-60),y=rnd(60,HH-60);if(!farmOk(x,y))continue;
    let md=1e9;for(const e of edges)md=Math.min(md,nearestOn(e.pts,e.cum,x,y).d);for(const b of blds)md=Math.min(md,hyp(b.x-x,b.y-y));
    if(md>=170&&md<=400){money-=p;placeFarm(x,y);toast('Ein neuer Hof ist entstanden. Verbinde ihn mit deinem Wegnetz.',farms().slice(-1)[0]);save();farmBtnUpdate();return}}
  snd('fehler');toast('Gerade ist kein freier Platz für einen Hof zu finden. Versuche es später noch einmal.')}
const fbEl=$('farmBuy');
function farmBtnUpdate(){if(!fbEl)return;fbEl.style.display='';
  const n=farms().length,ok=n<farmAllowed();fbEl.innerHTML=`Hof kaufen<small>${ok?fr(farmPrice()):'ab '+n*25+' Einw.'}</small>`;fbEl.classList.toggle('dis',!ok||money<farmPrice())}
if(fbEl){fbEl.onclick=farmBuy;setInterval(farmBtnUpdate,700)}
/* Weide: Mit dem Kuhstall bekommt der Hof eine eigene Weide (sein grösstes Feld, eingezäunt). Nur dort stehen Kühe. */
function hofWeide(b){if(!hofHas(b,'stall'))return;const mine=fields.filter(f=>f.f===b.id);if(!mine.length)return;
  let w=mine.find(f=>f.weide);if(!w){w=mine.reduce((a,f)=>f.w*f.h>a.w*a.h?f:a);w.weide=true;w.c=8;netDirty=true;markR(w.x,w.y,(w.rad||Math.max(w.w,w.h)/2)+12)}
  const n=cows.filter(c=>c.fl===w).length;for(let k=n;k<3;k++)cows.push({f:b.id,fl:w,x:w.x+rnd(-8,8),y:w.y+rnd(-8,8),a:rnd(0,6),t:0})}
/* Kauf */
function hofBuy(b,id){const u=HOF_UP.find(q=>q.id===id);if(!u||hofHas(b,id))return;const pr=hofPrice(b);
  if(money<pr){snd('fehler');toast(`Dafür fehlen noch ${fr(pr-money)}.`);return}
  if(!hofFit(b)){snd('fehler');toast('Rund um den Hof ist zu wenig Platz für den Ausbau. Verlege Wege oder Häuser direkt am Hof, dann klappt es.');return}
  money-=pr;markB(b);hofUps(b).push(id);b.lv=hofLv(b);markB(b);netDirty=true;poof(b.x,b.y,1);snd('upgrade',{x:b.x,y:b.y,spieler:true});
  if(id==='stall')hofWeide(b);toast(`${HOF_N[id]} gebaut: ${u.w}.`,b);save();hmUpdate()}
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
  L.dataset.d=1;L.innerHTML=`<p class="rmS" id="hmRv"></p><input id="hmR" type="range" min="10" max="200" step="10" style="width:100%"><p class="rmS">Nur der Überschuss über diesem Wert wird verkauft (${fr(EXP_FOOD)} je Nahrung). Ganz rechts: aus.</p>`;
  const r=$('hmR');r.value=k;$('hmRv').textContent=k>=200?'Nahrung nicht exportieren':`Nahrung exportieren ab Lager ${k}`;r.oninput=()=>{G.keep=+r.value;$('hmRv').textContent=G.keep>=200?'Nahrung nicht exportieren':`Nahrung exportieren ab Lager ${G.keep}`};r.onchange=save}
function hmUpdate(){const b=hmSel;if(!b)return;if(!blds.includes(b)){closeFarmMenu();return}
  if(b.t==='D'){dockMenu(b);return}if(b.t==='SA'||b.t==='HF'){indMenu(b);return}$('hmL').dataset.d='';
  const per=1/hofRate(b),c=hofCar(b),rest=Math.max(0,Math.ceil(hofWait(b)-(now-(b.rdy==null?now:b.rdy))));
  const n=hofUps(b).length,st=!linked(b)?'Nicht mit dem Markt verbunden':c?(c.ret?'Traktor fährt zurück':'Traktor unterwegs'):hofReady(b)?(n>=HOF_FIX_AB?'Traktor fährt gleich los':`Traktor fährt in ${rest} s los · Klick: sofort`):'Wartet auf Ernte';
  $('hmT').textContent='Bauernhof · Stufe '+(n+1);
  $('hmI').innerHTML=hmStats([[hofRate(b).toFixed(3).replace(/0+$/,'').replace(/\.$/,'')+'/s','Nahrung'],[Math.floor(b.store||0)+' / '+hofStore(b),'Lager'],[hofCap(b),'pro Fahrt']].concat(hofHas(b,'hofladen')?[[fr(b.shop||0),'Hofladen']]:[]))+`<div class="hmSt${!linked(b)?' bad':''}">${st}</div>`;
  const L=$('hmL');L.innerHTML='';
  const nx=hofNext(b);
  if(!nx){const p=document.createElement('p');p.className='hmMax';p.textContent='Voll ausgebaut';L.appendChild(p)}
  else{const h=document.createElement('div');h.className='hmH2';h.textContent='Nächste Stufe';L.appendChild(h);
    const bt=document.createElement('button'),ok=money>=hofPrice(b);bt.className='rmB hmUp'+(ok?' ok':'');
    const eff=nx.w;
    bt.innerHTML=`<span><b>${HOF_N[nx.id]}</b><small>${eff}</small></span><em>${fr(hofPrice(b))}</em>`;
    bt.title=ok?'':`Es fehlen ${fr(hofPrice(b)-money)}`;bt.setAttribute('aria-disabled',ok?'false':'true');bt.onclick=()=>{if(money>=hofPrice(b))hofBuy(b,nx.id);else{snd('klick');toast(`Es fehlen noch ${fr(hofPrice(b)-money)}.`)}};L.appendChild(bt)}
  const mb=document.createElement('button');mb.className='rmB';mb.textContent='Hof verschieben';mb.onclick=()=>{closeFarmMenu();mvOpenMenu(b);mvEl.style.left=hmEl.style.left;mvEl.style.top=hmEl.style.top;$('vmGo').click()};L.appendChild(mb)}
function hmStats(a){return'<div class="hmS">'+a.map(x=>`<div><b>${x[0]}</b><small>${x[1]}</small></div>`).join('')+'</div>'}
$('hmX').onclick=closeFarmMenu;

/* Hinweis über dem Hof, wenn Ernte bereitliegt und der Traktor noch wartet */
function hofDraw(){const k=1/Math.max(.55,cam.z);for(const b of blds){if(b.t!=='F'||b.cons||!hofReady(b)||hofUps(b).length>=HOF_FIX_AB)continue;
  const[w,d]=sz(b),y=b.y-Math.max(w,d)/2-8*k,f=Math.min(1,(now-(b.rdy==null?now:b.rdy))/HOF_WAIT);
  /* grosses, rundes Abzeichen wie «Holz fehlt»: Nahrungs-Symbol, Ring zeigt die Wartezeit bis zur Abfahrt */
  /* Klickbar = helle Pille mit Nahrungs-Symbol; der Balken zeigt die Wartezeit bis zur Abfahrt */
  const t='Ernte',bob=Math.sin(now*3)*1.2;ctx.save();ctx.translate(b.x,y+4*k+bob);ctx.scale(k,k);ctx.font='600 11px Inter,system-ui,sans-serif';const tw=ctx.measureText(t).width+36;
  ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=6;ctx.fillStyle='#f6f1e4';ctx.beginPath();ctx.roundRect(-tw/2,-12,tw,24,12);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle='rgba(42,36,24,.15)';ctx.fillRect(-tw/2+10,8,tw-20,2);ctx.fillStyle='#2f9e5b';ctx.fillRect(-tw/2+10,8,(tw-20)*f,2);
  ctx.save();ctx.translate(-tw/2+5,-8.5);A.icon(ctx,'food',16,null,{rich:true});ctx.restore();
  ctx.fillStyle='#2a2418';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t,-tw/2+24,-1);ctx.restore()}}
