/* ================= Einsätze (harmlos, enden gut). Höchstens einer gleichzeitig, alle 3-6 Minuten ================= */
let einT=rnd(150,260),einE=null,einDone=null;
function legsPts(legs){const out=[];for(const L of legs){const e=EM.get(L.e);if(!e)return null;const a=L.dir>0?L.p0:e.len-L.p0,b=L.dir>0?L.p1:e.len-L.p1,n=Math.max(1,Math.ceil(Math.abs(b-a)/8));
    for(let k=0;k<=n;k++){const q=at(e.pts,e.cum,a+(b-a)*k/n),l=out[out.length-1];if(!l||hyp(l[0]-q[0],l[1]-q[1])>.5)out.push([q[0],q[1]])}}return out.length>1?out:null}
let einArt='feuer',einDepB=null;const EIN_DEPOT={feuer:'FW',polizei:'PO',sanitaet:'KH'},EIN_ART={katze:'feuer',enten:'feuer',kuh:'polizei',panne:'polizei',hund:'polizei',velo:'sanitaet'};
/* Abfahrt: von der eigenen Wache (Feuerwehr, Polizei, Krankenhaus), sobald sie gebaut und angeschlossen ist; sonst wie früher von Markt, Schule oder Gemeindehaus */
function einDepot(){einDepB=null;const own=blds.filter(b=>b.t===EIN_DEPOT[einArt]&&!b.cons&&b.acc);if(own.length)return einDepB=own[ri(own.length)];
  const c=[byId(G.market),...blds.filter(b=>b.t==='A'||b.t==='S')].filter(b=>b&&b.acc);return c.length?c[ri(c.length)]:null}
function einRoute(dst,src){const d=src?null:einDepot();const S=src||(d&&{e:d.acc.e,s:d.acc.s});if(!S)return null;const legs=plan(S,dst);if(!legs)return null;const p=legsPts(legs);if(!p)return null;const P=ANIM.path(p);return P.len>=40?P:null}
function einPick(){const mk=byId(G.market);if(!mk)return null;const town=edges.filter(e=>e.len>60&&hyp(at(e.pts,e.cum,e.len/2)[0]-mk.x,at(e.pts,e.cum,e.len/2)[1]-mk.y)<520);if(!town.length)return null;
  const E=ANIM.einsatz,pick=a=>a[ri(a.length)],kinds=['katze','enten','kuh','panne','hund','velo'],hw=blds.filter(b=>(b.t==='FW'||b.t==='PO'||b.t==='KH')&&b.lv>=5&&!b.cons&&!b.dead);
  if(hw.length&&E.heli)kinds.push('heli','heli','heli'); // Wache Stufe 5: Hubschrauber-Einsätze
  for(let k=0;k<8;k++){const kind=pick(kinds);einArt=EIN_ART[kind]||'feuer';try{
    if(kind==='heli'){const w=pick(hw),e=pick(town),s=rnd(20,e.len-20),q=at(e.pts,e.cum,s),o=HW[e.lv]+22+rnd(0,26),sd=Math.random()<.5?1:-1,sx=q[0]-q[3]*o*sd,sy=q[1]+q[2]*o*sd;if(isWater(sx,sy,0)||blds.some(b=>hyp(b.x-sx,b.y-sy)<40))continue;
      const M={FW:['cargo','Waldbrand gelöscht'],PO:['police','Vermisster gefunden'],KH:['rescue','Patient abgeholt']}[w.t];einArt={FW:'feuer',PO:'polizei',KH:'sanitaet'}[w.t];einDepB=w;
      return{kind,art:einArt,x:sx,y:sy,ent:E.heli({from:{x:w.x,y:w.y},spot:{x:sx,y:sy},model:M[0],text:M[1]})}}
    if(kind==='katze'){const e=pick(town),s=rnd(20,e.len-20),q=at(e.pts,e.cum,s),t=trees.find(t=>hyp(t.x-q[0],t.y-q[1])<36);if(!t)continue;const r=einRoute({e:e.id,s});if(!r)continue;
      const h=blds.find(b=>b.t==='R'&&hyp(b.x-q[0],b.y-q[1])<120);return{kind,art:'feuer',x:q[0],y:q[1],ent:E.katze({route:r,tree:{x:t.x,y:t.y},home:h?{x:h.x,y:h.y}:null})}}
    if(kind==='enten'){const e=pick(town);let s=-1;for(let j=0;j<10;j++){const ss=rnd(30,e.len-30),q=at(e.pts,e.cum,ss);if(!isWater(q[0],q[1],0)&&isWater(q[0],q[1],70)){s=ss;break}}if(s<0)continue;
      const q=at(e.pts,e.cum,s),r=einRoute({e:e.id,s:Math.max(2,s-40)});if(!r)continue;return{kind,art:'feuer',x:q[0],y:q[1],ent:E.enten({route:r,cross:{x:q[0],y:q[1],a:Math.atan2(q[3],q[2])}})}}
    if(kind==='kuh'){const c=cows.find(c=>!c.hide&&c.fl&&edges.some(e=>nearestOn(e.pts,e.cum,c.x,c.y).d<60));if(!c)continue;let be=null,bq=null;for(const e of edges){const q=nearestOn(e.pts,e.cum,c.x,c.y);if(!bq||q.d<bq.d){bq=q;be=e}}
      const r=einRoute({e:be.id,s:clamp(bq.s,2,be.len-2)});if(!r)continue;const p=at(be.pts,be.cum,bq.s),nx=-p[3],ny=p[2],sd=Math.sign((c.x-p[0])*nx+(c.y-p[1])*ny)||1,o=HW[be.lv]+6;
      c.hide=true;return{kind,art:'polizei',x:p[0],y:p[1],done:()=>{c.hide=false},ent:E.kuh({route:r,cow:{x:p[0]+nx*o*sd,y:p[1]+ny*o*sd},weide:{x:c.fl.x,y:c.fl.y}})}}
    if(kind==='panne'){const big=town.filter(e=>e.lv>=2&&e.len>220);if(!big.length)continue;const e=pick(big),s=rnd(70,e.len-160),r=einRoute({e:e.id,s});if(!r)continue;
      const ep=ANIM.path(e.pts),qa=at(e.pts,e.cum,s),endA=r.at(r.len).a,fwd=Math.cos(endA-Math.atan2(qa[3],qa[2]))>0;
      const tow=fwd?ANIM.sub(ep,Math.min(e.len,s+150),s+14):ANIM.sub(ep,Math.max(0,s-150),s-14);return{kind,art:'polizei',x:qa[0],y:qa[1],ent:E.panne({route:r,tow})}}
    if(kind==='hund'){const e=pick(town),s=rnd(20,e.len-20),q=at(e.pts,e.cum,s),h=blds.find(b=>b.t==='R'&&b.acc&&hyp(b.x-q[0],b.y-q[1])>120&&hyp(b.x-q[0],b.y-q[1])<400);if(!h)continue;
      const r=einRoute({e:e.id,s}),hr=einRoute({e:h.acc.e,s:h.acc.s},{e:e.id,s});if(!r||!hr)continue;const o=HW[e.lv]+8;
      return{kind,art:'polizei',x:q[0],y:q[1],ent:E.hund({route:r,dog:{x:q[0]-q[3]*o,y:q[1]+q[2]*o},homeRoute:hr,home:{x:h.x,y:h.y}})}}
    if(kind==='velo'){const sm=town.filter(e=>e.lv<=2&&e.len>120);if(!sm.length)continue;const e=pick(sm),s=rnd(60,e.len-40),q=at(e.pts,e.cum,s),r=einRoute({e:e.id,s:Math.max(2,s-26)});if(!r)continue;
      return{kind,art:'sanitaet',x:q[0],y:q[1],ent:E.velo({route:r,spot:{x:q[0],y:q[1],a:Math.atan2(q[3],q[2])}})}}
  }catch(err){console.warn('einsatz',kind,err)}}return null}
function einTick(dt){if(!life||!window.ANIM||!ANIM.einsatz)return;
  if(einE){if(!life.ents.includes(einE)){einE=null;if(einDone)try{einDone()}catch(e){}einDone=null;if(ANIM.blocks){ANIM.blocks.length=0;if(ANIM.sirens)ANIM.sirens.length=0};einT=rnd(180,360)}return}
  if(popTotal()<40||(einT-=dt)>0)return;einT=rnd(40,80);if(life.busy&&life.busy('event'))return;
  const P=einPick();if(!P)return;einE=life.add(P.ent);einDone=P.done||null;einT=rnd(180,360);
  try{window.SND&&SND.play('einsatz',{art:P.art,x:P.x,y:P.y})}catch(e){}}
let life=null,szE=null,sleds=[];
function smokeF(){try{return szE&&szE.smokeFactor?szE.smokeFactor():1}catch(e){return 1}}
function sledTick(){try{if(!life||!ANIM.walker||!ANIM.path)return;sleds=sleds.filter(e=>e.legs>=0);
  const w=szE&&szE.w?szE.w.winter||0:0;if(w<.6||sleds.length>=4||Math.random()<.5)return;
  const es=edges.filter(e=>e.lv===1&&e.len>80);if(!es.length)return;const e=es[Math.floor(Math.random()*es.length)];
  const en=ANIM.walker(ANIM.path(e.pts),{sled:true,seite:HW[1]+4,life:2});life.add(en);sleds.push(en)}catch(e){}}

/* Menschen (anim-menschen.js): Trottoirs, Marktplatz, Park; neu aufgebaut, wenn sich Wege/Plätze ändern */
let crowdE=null,crowdSig='',freiSig='',freiG=null;
/* Raster für die Menschen: 1 = Gebäude (Box + 1 px, Markt/Park sind offen), 2 = Fahrbahn (ausser 26 px um Knoten). 4-px-Zellen */
const FG=4;function freiBuild(){const W=Math.ceil(WW/FG),H=Math.ceil(HH/FG),m=new Uint8Array(W*H);
  for(const b of blds){if(b.t==='M'||b.t==='G')continue;const B=boxOf(b),c=Math.cos(B.rot),sn=Math.sin(B.rot),hw=B.w/2+1,hd=B.d/2+1,r=hyp(hw,hd);
    const i0=Math.max(0,Math.floor((B.x-r)/FG)),i1=Math.min(W-1,Math.floor((B.x+r)/FG)),j0=Math.max(0,Math.floor((B.y-r)/FG)),j1=Math.min(H-1,Math.floor((B.y+r)/FG));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=(i+.5)*FG-B.x,dy=(j+.5)*FG-B.y;if(Math.abs(dx*c+dy*sn)<=hw&&Math.abs(-dx*sn+dy*c)<=hd)m[j*W+i]|=1}}
  /* Polygon-Markt: Stände/Halle/Brunnen sperren, nur die freien Stellen der Grafik sind begehbar */
  for(const b of blds){const pl=b.t==='M'&&b.poly&&b._pl;if(!pl)continue;const xs=b.poly.map(p=>p[0]),ys=b.poly.map(p=>p[1]);
    const i0=Math.max(0,Math.floor(Math.min(...xs)/FG)),i1=Math.min(W-1,Math.floor(Math.max(...xs)/FG)),j0=Math.max(0,Math.floor(Math.min(...ys)/FG)),j1=Math.min(H-1,Math.floor(Math.max(...ys)/FG));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(pip(b.poly,(i+.5)*FG,(j+.5)*FG))m[j*W+i]|=1;
    for(const [x,y] of pl.spots)for(let j=Math.floor((y-4)/FG);j<=Math.floor((y+4)/FG);j++)for(let i=Math.floor((x-4)/FG);i<=Math.floor((x+4)/FG);i++)if(i>=0&&j>=0&&i<W&&j<H)m[j*W+i]&=~1}
  for(const e of edges){const hw=HW[e.lv];for(let k=1;k<e.pts.length;k++){const [ax,ay]=e.pts[k-1],[bx,by]=e.pts[k],vx=bx-ax,vy=by-ay,L2=vx*vx+vy*vy||1;
    const i0=Math.max(0,Math.floor((Math.min(ax,bx)-hw)/FG)),i1=Math.min(W-1,Math.floor((Math.max(ax,bx)+hw)/FG)),j0=Math.max(0,Math.floor((Math.min(ay,by)-hw)/FG)),j1=Math.min(H-1,Math.floor((Math.max(ay,by)+hw)/FG));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=(i+.5)*FG,py=(j+.5)*FG,t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/L2));if(hyp(px-ax-vx*t,py-ay-vy*t)<=hw)m[j*W+i]|=2}}}
  for(const n of nodes){const r=26,i0=Math.max(0,Math.floor((n.x-r)/FG)),i1=Math.min(W-1,Math.floor((n.x+r)/FG)),j0=Math.max(0,Math.floor((n.y-r)/FG)),j1=Math.min(H-1,Math.floor((n.y+r)/FG));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(hyp((i+.5)*FG-n.x,(j+.5)*FG-n.y)<r)m[j*W+i]&=~2}
  freiG={m,W,H}}
const frei=(x,y)=>{const G2=freiG;if(!G2)return true;const i=Math.floor(x/FG),j=Math.floor(y/FG);if(i<0||j<0||i>=G2.W||j>=G2.H)return false;return G2.m[j*G2.W+i]===0};
function crowdTick(){try{if(!life||!ANIM.crowd||!ANIM.path)return;const pop=popTotal(),mk=byId(G.market);
  const wege=[],ids=[];for(const e of edges){const on=e.lv>=2&&swCache.m.get(e.id+':'+e.lv+':'+Math.round(e.len));
    if(on){wege.push({path:ANIM.path(e.pts),seite:HW[e.lv]+4});ids.push(e.id)}}
  if(!wege.length&&mk)for(const e of edges){if(e.lv!==1||e.len<40)continue;const q=nearestOn(e.pts,e.cum,mk.x,mk.y);if(q.d<220){wege.push({path:ANIM.path(e.pts),seite:HW[1]+3});ids.push(e.id)}}
  {let lk=0;for(const e of edges)lk+=e.lv*(e.id%997+1);let bk=0;for(const b of blds)bk=(bk*31+b.id*7+b.lv+Math.round(b.x))|0;const fs=lastSig+'|'+lk+'|'+blds.length+'|'+bk;
    if(fs!==freiSig){freiSig=fs;freiBuild();if(crowdE&&crowdE.c.setFrei)crowdE.c.setFrei(frei)}}
  const parks=blds.filter(b=>b.t==='G'&&!isSite(b));
  const sig=pop<30||!wege.length?'':(mk?mk.lv+':'+Math.round(mk.x):'')+'|'+parks.map(b=>b.id).join(','),wsig=ids.join(',');
  if(sig&&sig===crowdSig&&crowdE&&crowdE.wsig!==wsig&&crowdE.c.setWege){crowdE.c.setWege(wege);crowdE.wsig=wsig}
  if(sig!==crowdSig){crowdSig=sig;if(crowdE){const i=life.ents.indexOf(crowdE);if(i>=0)life.ents.splice(i,1);crowdE=null}
    if(sig){const plaetze=[],baenke=[];
      const pl=mk&&mk.poly&&mk._pl;
      if(pl&&!isSite(mk)){const [fx,fy,R]=pl.fountain;plaetze.push({x:fx,y:fy,r:Math.max(R+10,(mk.pr||30)*.8),innen:R+4});
        if(R>=8)for(let k=0;k<4;k++){const an=k*1.571+.785,bx=fx+Math.cos(an)*(R+6),by=fy+Math.sin(an)*(R+6);if(pip(mk.poly,bx,by))baenke.push({x:bx,y:by,a:an+Math.PI})}}
      else if(mk&&!isSite(mk)){const r=rad(mk);plaetze.push({x:mk.x,y:mk.y,r:mk.pr?mk.pr*.85:r*.55,innen:mk.lv>=2?12:0});
        if(mk.lv>=2)for(let k=0;k<3;k++){const an=mk.a+k*2.09+.5;baenke.push({x:mk.x+Math.cos(an)*20,y:mk.y+Math.sin(an)*20,a:an+Math.PI/2})}}
      for(const b of parks){plaetze.push({x:b.x,y:b.y,r:rad(b)*.5,kinder:true});baenke.push({x:b.x+Math.cos(b.a)*rad(b)*.45,y:b.y+Math.sin(b.a)*rad(b)*.45,a:b.a+Math.PI/2})}
      const c=ANIM.crowd({wege,baenke,plaetze,n:4,frei});
      crowdE={layer:'ground',kind:'crowd',c,step(dt){c.step(dt)},draw(g){if(ANIM.bench)for(const b of baenke)ANIM.bench(g,b.x,b.y,b.a);c.draw(g)}};crowdE.wsig=wsig;life.add(crowdE)}}
  if(crowdE){const h=DAYC.h(),night=h<6||h>=21;crowdE.c.max=Math.round(Math.min(MOB?24:40,pop/10)*(night?.3:1))}
}catch(e){console.warn('crowd',e);crowdE=null}}
function initLife(){life=null;szE=null;crowdE=null;crowdSig='';sleds=[];lampE=null;lampSig='';einE=null;if(einDone)try{einDone()}catch(e){}einDone=null;try{if(window.ANIM&&ANIM.blocks){ANIM.blocks.length=0;if(ANIM.sirens)ANIM.sirens.length=0}}catch(e){}try{if(!window.ANIM||!ANIM.life)return;life=ANIM.life();
  const tr=[];for(let k=0;k<trees.length;k+=Math.max(1,Math.floor(trees.length/(MOB?100:240))))tr.push([trees[k].x,trees[k].y]);
  if(ANIM.season){szE=ANIM.season({W:WW,H:HH,trees:tr});life.add(szE)}
  if(ANIM.regen)life.add(ANIM.regen({wetter:WEATHER.get,view:()=>({x:cam.x,y:cam.y,w:VW/cam.z,h:VH/cam.z,z:cam.z}),leute:()=>crowdE?crowdE.c.ppl:[],pfuetzen}));
  if(ANIM.nebelBogen)life.add(ANIM.nebelBogen({nebel:WEATHER.nebel,bogen:WEATHER.bogen,view:()=>({x:cam.x,y:cam.y,w:VW/cam.z,h:VH/cam.z,z:cam.z})}));
  if(ANIM.wolken)life.add(ANIM.wolken({W:WW,H:HH,wetter:WEATHER.get,view:()=>({x:cam.x,y:cam.y,w:VW/cam.z,h:VH/cam.z,z:cam.z}),n:MOB?4:7}));
  /* Windräder der Höfe drehen sich (Philipp 22.12.): Turm steckt im Hofbild, die Flügel zeichnet diese Ebene */
  if(A&&A.windBlades&&A.farmWind)life.add({layer:'over',kind:'windrad',t:0,step(dt){this.t+=dt*(ANIM.reduced?0:1)},draw(g){for(const b of blds){if(b.t!=='F'||b.fu<2||b.cons||!hofHas(b,'windrad'))continue;
    const q=b.a+Math.PI/2,[hx,hy]=A.farmWind(b.seed);g.save();g.translate(b.x+hx*Math.cos(q)-hy*Math.sin(q),b.y+hx*Math.sin(q)+hy*Math.cos(q));g.rotate(q);A.windBlades(g,this.t+b.seed*1.7);g.restore()}}});
  /* Feuerwehr, Polizei, Krankenhaus: Fahnen, Blaulicht, Funkmast, Lüfter, Brunnen (Gebäude ist ohne sie gebacken). Nur sichtbare Gebäude, bei weitem Zoom entfällt es */
  if(A&&A.wacheDyn)life.add({layer:'over',kind:'wachen',t:0,step(dt){this.t+=dt*(ANIM.reduced?0:1)},draw(g){if(cam.z<.45)return;const x0=cam.x-110,y0=cam.y-110,x1=cam.x+innerWidth/cam.z+110,y1=cam.y+innerHeight/cam.z+110;
    for(const b of blds){if((b.t!=='FW'&&b.t!=='PO'&&b.t!=='KH')||b.cons||b.x<x0||b.y<y0||b.x>x1||b.y>y1)continue;
      const L=A.wacheDyn(b.t,b.lv||1);if(!L.length)continue;const act=!!einE&&einDepB===b;
      g.save();g.translate(b.x,b.y);g.rotate(b.a+Math.PI/2);for(const it of L)A.wacheAnim(g,it,this.t+b.seed*.37,act);g.restore()}}});
  if(A&&A.sport)spLife();
  if(A&&A.wash)waLife();   // Waschstrasse (13g-waschstrasse.js)
  if(A&&A.museumDyn)mkLife();   // Kunstmuseum (13f-museum.js)
  if(A&&A.fest)feLife();   // Feste im Jahreslauf (13h-feste.js)
  if(A&&A.park)pkLife();   // Parks (13e-parks.js)   // Sportplätze und Stadien (13d-sport.js)
  /* Hof-Tiere bewegen sich (Philipp 22.12.): nur Höfe im Bild, damit es nichts kostet */
  if(A&&A.farmAnimals)life.add({layer:'over',kind:'hoftiere',t:0,step(dt){this.t+=dt*(ANIM.reduced?0:1)},draw(g){for(const b of blds){if(b.t!=='F'||b.fu<2||b.cons||!hofUps(b).length)continue;
    if(b.x<cam.x-90||b.y<cam.y-90||b.x>cam.x+innerWidth/cam.z+90||b.y>cam.y+innerHeight/cam.z+90)continue;
    g.save();g.translate(b.x,b.y);g.rotate(b.a+Math.PI/2);A.farmAnimals(g,{ups:hofUps(b),seed:b.seed,a:b.a+Math.PI/2,t:this.t+b.seed,sleep:A.DAY&&A.DAY.dark>.5?Math.min(1,(A.DAY.dark-.5)*3):0});g.restore()}}});
  if(ANIM.nachttiere)life.add(ANIM.nachttiere({spots:()=>trees,jahr:()=>SEASON.get(),sicht:()=>({x0:cam.x,y0:cam.y,x1:cam.x+VW/cam.z,y1:cam.y+VH/cam.z})}));
  if(ANIM.flock)life.add(ANIM.flock({W:WW,H:HH}));
  if(ANIM.natur)life.add(ANIM.natur({view:()=>({x0:cam.x,y0:cam.y,x1:cam.x+VW/cam.z,y1:cam.y+VH/cam.z,z:cam.z}),trees:()=>trees,lakes:()=>lakes,rivers:()=>rivers,fields:()=>fields,season:()=>SEASON.get(),dark:()=>(window.ART&&ART.DAY?ART.DAY.dark:0),isWater,frei:(x,y)=>x>8&&y>8&&x<WW-8&&y<HH-8&&!edges.some(e=>nearestOn(e.pts,e.cum,x,y).d<HW[e.lv]+6)&&!blds.some(b=>hyp(b.x-x,b.y-y)<rad(b)+6),inField:(f,x,y,m)=>inField(f,x,y,m)}));
  if(ANIM.wild)life.add(ANIM.wild({spots:()=>trees,stunde:()=>DAYC.h(),frei:(x,y)=>x>20&&y>20&&x<WW-20&&y<HH-20&&!isWater(x,y,10)&&!edges.some(e=>nearestOn(e.pts,e.cum,x,y).d<45)&&!blds.some(b=>hyp(b.x-x,b.y-y)<70)}));
  if(river&&ANIM.ducks)life.add(ANIM.ducks(river,{breite:river.w||40}));
  if(river&&ANIM.glints)life.add(ANIM.glints(river,{breite:river.w||40}));
  ANIM.setSeason&&ANIM.setSeason(SEASON.get())}catch(e){console.warn('anim',e);life=null}}

