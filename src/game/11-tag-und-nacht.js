/* ================= Tag und Nacht (Optik und Klang) =================
   Ein Tag dauert 16 Minuten Echtzeit (Wanduhr). Der Tag (6-20 Uhr) nimmt 7/8 davon ein, die Nacht 1/8 (2 Minuten, Philipp 22.12.). Taste N springt 3 Stunden weiter, ?zeit=21 setzt fest. */
const DAYC=(()=>{const LEN=16*60;let ov=null;try{const q=new URLSearchParams(location.search).get('zeit');if(q!==null&&q!==''&&!isNaN(+q))ov=((+q)%24+24)%24}catch(e){}
  const real=()=>{const f=((Date.now()/1000)%LEN)/LEN;return f<.875?6+f/.875*14:(20+(f-.875)/.125*10)%24};
  return{h:()=>ov!==null?ov:real(),skip(){ov=((ov!==null?ov:real())+3)%24;return ov},clear(){ov=null},set(h){ov=((+h%24)+24)%24},fest:()=>ov!==null}})();
window.DAYC=DAYC;
/* Verkehrsfaktor nach Uhrzeit: 1 am Tag, 20-22 Uhr sinkend, bis 5 Uhr tief (.2), 5-7 Uhr wieder auf 1. Betrifft nur Autos/Busse, Personenzüge, Flugzeuge (nicht Lieferungen, Steuern, Offline-Wachstum) */
const NIGHT_MIN=.2;
function nightAct(){const h=DAYC.h(),sm=t=>t*t*(3-2*t);let k;
  if(h>=22||h<5)k=1;else if(h>=20)k=sm((h-20)/2);else if(h>=5&&h<7)k=1-sm((h-5)/2);else k=0;
  return 1-k*(1-NIGHT_MIN)}
const isDeepNight=()=>{const h=DAYC.h();return h>=22||h<5};
let lampE=null,lampSig='';
function lampsTick(){if(!life||!window.ANIM||!ANIM.lamps||!ANIM.path)return;let lk=0;for(const e of edges)lk+=e.lv*(e.id%997+1);const lsg=lastSig+'|'+lk;if(lampSig===lsg&&lampE)return;lampSig=lsg; // Ausbau ändert Breite: Laternen neu setzen
  if(lampE){const i=life.ents.indexOf(lampE);if(i>=0)life.ents.splice(i,1);lampE=null}
  const mk=byId(G.market),w=edges.filter(e=>e.lv>=2&&e.len>40).map(e=>({lv:Math.min(3,e.lv),path:ANIM.path(e.pts)}));if(!w.length)return;
  try{lampE=life.add(ANIM.lamps(w,{origin:mk?{x:mk.x,y:mk.y}:null}))}catch(e){lampE=null}}
/* Fensterlicht: in eine eigene Ebene (Weltgrösse, Auflösung TS) gebacken, schrittweise (4 ms/Frame), alle 4 s bzw. bei Änderungen; pro Frame nur ein Blit */
let wl=document.createElement('canvas'),wl2=document.createElement('canvas'),wJob=null,wT=-99,wK=-1,wN=-1,wOK=false,wLamp=null;
/* Laternenlicht: sobald alle Laternen ruhig brennen, wird ihr Licht mit in die Fensterebene gebacken (spart hunderte additive Sprites pro Frame) */
const lampsSteady=()=>!!(lampE&&lampE.list&&lampE.list.length&&lampE.list.every(l=>l.on>=1&&!(l.fl>0)));
function winTick(){const D=A.DAY;if(D.lightsOn<=.02){wOK=false;wJob=null;return}const t0=performance.now();
  const lsd=lampsSteady()?lampE:null;if(!wJob&&(now-wT>4||Math.abs(D.lightsOn-wK)>.08||blds.length!==wN||!wOK||lsd!==wLamp)){wJob={i:0,j:0,lamp:lsd,list:blds.filter(b=>b.t!=='X'&&b.t!=='D'&&!PK_T.includes(b.t)&&!isSite(b)),k:D.lightsOn};
    const W=Math.ceil(WW*TS),H=Math.ceil(HH*TS);if(wl2.width!==W||wl2.height!==H){wl2.width=W;wl2.height=H}const g=wl2.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H)}
  if(!wJob)return;const g=wl2.getContext('2d');
  while(wJob.i<wJob.list.length){const b=wJob.list[wJob.i++],rot=b.a+Math.PI/2;g.setTransform(TS,0,0,TS,0,0);g.translate(b.x,b.y);g.rotate(rot);try{A.windows(g,artT(b),artL(b),b.seed,rot,{time:now})}catch(e){}
    if((wJob.i&7)===0&&performance.now()-t0>4)return}
  if(wJob.lamp&&A.lamp){const LL=wJob.lamp.list;while(wJob.j<LL.length){const l=LL[wJob.j++];g.setTransform(TS,0,0,TS,0,0);g.translate(l.x,l.y);g.rotate(l.an);try{A.lamp(g,l.an,{reach:5,part:'light',on:1,r:20})}catch(e){}
    if((wJob.j&15)===0&&performance.now()-t0>4)return}}
  [wl,wl2]=[wl2,wl];wT=now;wK=wJob.k;wN=blds.length;wOK=true;wLamp=wJob.lamp;wJob=null}
/* Nachtschicht im Sägewerk (Philipp 22.12.): solange gesägt wird, leuchtet die Anlage warm, mit flackernden Sägefunken */
function saNacht(K,x0,y0,w,h){for(const b of blds){if(b.t!=='SA'||b.cons||!b.sawing||now-b.sawing>3)continue;if(b.x<x0-90||b.y<y0-90||b.x>x0+w+90||b.y>y0+h+90)continue;
    const f=Math.min(1,(3-(now-b.sawing))/1.5)*K,fl=.85+.15*Math.sin(now*17+b.seed);ctx.save();ctx.globalCompositeOperation='lighter';
    if(A&&A.glow){A.glow(ctx,b.x,b.y,70,'#ffc060',.7*f*fl)}
    ctx.fillStyle='rgba(255,170,70,'+(.9*f)+')';for(let i=0;i<4;i++){const q=Math.sin(now*23+i*5.1+b.seed)*.5+.5;if(q<.45)continue;ctx.fillRect(b.x+Math.cos(i*1.9+b.seed+now*3)*(6+i*3),b.y+Math.sin(i*2.3+b.seed+now*4)*(5+i*2.5),1.4,1.4)}
    ctx.restore()}}
function nightPass(){if(!A||!A.nightTint||!A.DAY)return;const D=A.DAY,x0=cam.x,y0=cam.y,w=VW/cam.z,h=VH/cam.z;
  if(D.dark>.01||D.dusk>.01)try{A.nightTint(ctx,x0,y0,w,h)}catch(e){}
  if(A.windows){winTick();if(wOK&&D.lightsOn>.02){ctx.save();ctx.globalCompositeOperation='lighter';{const sx=Math.max(0,x0),sy=Math.max(0,y0),ex=Math.min(WW,x0+w),ey=Math.min(HH,y0+h),K=wl.width/WW;if(ex>sx&&ey>sy)ctx.drawImage(wl,sx*K,sy*K,(ex-sx)*K,(ey-sy)*K,sx,sy,ex-sx,ey-sy)}ctx.restore()}}
  if(A.blockPolyWindows&&D.lightsOn>.02)for(const b of blds)if(b.t==='X'&&b.poly&&!b.cons&&b.x+b.w/2>x0&&b.x-b.w/2<x0+w&&b.y+b.d/2>y0&&b.y-b.d/2<y0+h)try{A.blockPolyWindows(ctx,b.poly,{...brOpt(b),time:now})}catch(e){}
  if(lampE)lampE.layers=wOK&&wLamp===lampE&&D.lightsOn>.02?['over']:['over','light'];
  if(life)try{life.draw(ctx,'light')}catch(e){}
  if(D.lightsOn>.02)try{ctx.save();trainLights(ctx,D.lightsOn);ctx.restore();saNacht(D.lightsOn,x0,y0,w,h)}catch(e){}
  try{drawLichter(ctx,true)}catch(e){}
  let nL=0;if(D.lightsOn>.02&&window.ANIM&&ANIM.carLights)for(const c of cars){if(c.dx<x0-40||c.dy<y0-40||c.dx>x0+w+40||c.dy>y0+h+40)continue;if(++nL>60)break;if(c._ls==null)c._ls=Math.random()*997;
    try{ANIM.carLights(ctx,c.dx,c.dy,c.da,c.v||c.kind,{brake:c.wait>.3,seed:c._ls})}catch(e){}}}
