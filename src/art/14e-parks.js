/* ================= Parks (Entwurf 23.12., Philipp 25.12. freigegeben) =================
   ART.park(g,typ,seed,a,{mode,t,lake})  um Ursprung, Eingang/Strassenseite unten (+y). typ:
     PKS Spielplatz 112x88, PKR Rosengarten 106x106, PKH Hundewiese 130x92, PKP Pocketpark 60x60, PKM Picknickwiese 200x116,
     PKT Stadtpark 250x124 (mit Festplatz, ohne Wasser), PKU Stadtpark am Ufer 250x124 (Steg zeigt nach +y ins Wasser, das die Karte liefert)
   mode 'static' = Rasen, Wege, Beete, Spielgeräte, Bäume (einmal backen) · 'dyn' = Schaukel, Karussell, Brunnen, Tiere, Drachen, Jogger, fallende Blätter
   · 'light' = Lampenlicht (nach ART.nightTint). Jahreszeiten über SEASON, immer mit a = Drehung des Sprites (Schatten fallen nach rechts unten).
   ART.parkSize(typ,seed) -> [breite,tiefe]. Eintrag für ART.building: VAR[typ+'1'] (nur ruhender Teil). */
const _PA={human,tree,animal,parkBench,lamp,snowman,smoke,vehicle};
const PARKX=(()=>{
const A=_PA,TAU=Math.PI*2,SH='rgba(30,40,20,.24)';
let ROT=0,SX=1,SY=1,MODE='all',DEFER=null;
const S=()=>SEASON;
const circ=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const snow=()=>S().snow,bloomK=()=>Math.max(S().bloom,S().sum)*(1-S().snow),fallK=()=>S().fall*(1-S().snow);
const sn=(c,k=.8)=>snow()>.02?lighten(c,Math.min(1,snow()*k)):c;
const st=f=>{if(MODE!=='dyn')f()},dy=f=>{if(MODE!=='static')f()};
const sd=d=>[d*SX,d*SY];
const walkCol=()=>sn('#d9cdb0',.85);
function shadowR(g,x,y,w,h,d=1.4,r=1){const[a,b]=sd(d);g.fillStyle=SH;rr(g,x+a,y+b,w,h,r);g.fill()}
function shadowC(g,x,y,r,d=1.4){const[a,b]=sd(d);circ(g,x+a,y+b,r,SH)}
function box(g,x,y,w,h,c,r=.6,d=1.2){shadowR(g,x,y,w,h,d,r);g.fillStyle=c;rr(g,x,y,w,h,r);g.fill();g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+.3,y+.25,w-.6,Math.min(.6,h*.2))}
const snowCap=(g,x,y,w,h,r=.6)=>{if(snow()>.3){g.fillStyle=`rgba(250,252,255,${Math.min(.95,snow())})`;rr(g,x+.2,y+.2,w-.4,h-.4,r);g.fill()}};
function bench(g,x,y,a=0,len=8){g.save();g.translate(x,y);g.rotate(a);A.parkBench(g,a+ROT,{len});if(snow()>.3){g.fillStyle=`rgba(250,252,255,${snow()*.9})`;g.fillRect(-1.6,-len/2+.3,3,len-.6)}g.restore()}
const late=(g,f)=>{if(DEFER)DEFER.push([g.getTransform(),f]);else f()};
function tree(g,x,y,r,seed){const f=()=>{g.save();g.translate(x,y);A.tree(g,r,seed,ROT);g.restore()};if(DEFER)DEFER.push([g.getTransform(),f]);else f()}
function person(g,x,y,seed,age='adult',pose='stand',t=0,rot=0,extra={}){g.save();g.translate(x,y);g.rotate(rot);A.human(g,{seed,age,pose,t,a:rot+ROT,...extra});g.restore()}
function animalAt(g,kind,x,y,dir,o){g.save();g.translate(x,y);g.rotate(dir);A.animal(g,kind,{a:dir+ROT,...o});g.restore()}
function path(g,pts,w=4,closed=false){g.save();g.lineCap='round';g.lineJoin='round';
  const go=()=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(closed)g.closePath()};
  go();g.strokeStyle=darken(walkCol(),.14);g.lineWidth=w+1.8;g.stroke();go();g.strokeStyle=walkCol();g.lineWidth=w;g.stroke();
  go();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=.6;g.setLineDash([2.5,2.5]);g.stroke();g.restore()}
function curve(pts,n=12,closed=false){const o=[],L=pts.length,P=i=>closed?pts[(i+L)%L]:pts[Math.max(0,Math.min(L-1,i))];
  for(let i=0;i<(closed?L:L-1);i++){const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(c=>.5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t2+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t3)))}}if(!closed)o.push(pts[L-1]);return o}
function rpoly(g,p,r=8){const n=p.length;g.beginPath();for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n];const d1=Math.hypot(a[0]-b[0],a[1]-b[1]),d2=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.min(r,d1/2,d2/2);
  const p1=[b[0]+(a[0]-b[0])*k/d1,b[1]+(a[1]-b[1])*k/d1],p2=[b[0]+(c[0]-b[0])*k/d2,b[1]+(c[1]-b[1])*k/d2];i?g.lineTo(p1[0],p1[1]):g.moveTo(p1[0],p1[1]);g.quadraticCurveTo(b[0],b[1],p2[0],p2[1])}g.closePath()}
const LC=['#d9742e','#c9482e','#e6b23a','#b5651d'];
function leaves(g,w,h,t,seed,n=14){const k=fallK();if(k<.05)return;const r=rng(seed);for(let i=0;i<n*k;i++){const x0=r()*w,sp=2.2+r()*2,ph=r()*9,y=((t*sp+r()*h)%h),x=x0+Math.sin(t*1.3+ph)*4;
  g.save();g.translate(x-w/2,y-h/2);g.rotate(t*1.5+ph);g.fillStyle=LC[i%4];g.beginPath();g.ellipse(0,0,1.3,.8,0,0,7);g.fill();g.restore()}}
function leafLitter(g,w,h,seed,n=22){const k=fallK();if(k<.05)return;const r=rng(seed);g.globalAlpha=.8;for(let i=0;i<n*k;i++){g.fillStyle=LC[i%4];g.beginPath();g.ellipse((r()-.5)*w,(r()-.5)*h,1.1,.7,r()*3,0,7);g.fill()}g.globalAlpha=1}

/* ---------- Masse, Umriss, Lampen ---------- */
const PW={PKS:[112,88],PKR:[106,106],PKH:[130,92],PKP:[60,60],PKM:[200,116],PKT:[250,124],PKU:[250,124]};
const PSC={PKS:1.35,PKR:1,PKH:1.3,PKP:1.3,PKM:1.25,PKT:1,PKU:1};
const parkSize=(t,seed=1)=>{const w=PW[t]||[60,60],r=rng(seed*31+5),k=.94+r()*.12;return[Math.round(w[0]*k),Math.round(w[1]*k)]};
function outline(t,w,h){const x=w/2,y=h/2,c=t==='PKM'||t==='PKT'||t==='PKU'?Math.min(w,h)*.14:0;
  return c?[[-x+c,-y],[x-c,-y],[x,-y+c],[x,y],[-x,y],[-x,-y+c]]:[[-x,-y],[x,-y],[x,y],[-x,y]]}
// Lampen in den Koordinaten des Inhalts (nach der Skalierung)
const LAMPS={PKS:(w,h)=>[[w/2-6,0]],PKR:(w,h)=>{const hw=w/2-4,hh=h/2-4;return[[-hw+4,-8],[hw-4,8],[8,-hh+4],[-8,hh-4]]},
  PKH:(w,h)=>[[2,h/2-8]],PKP:(w,h)=>[[-w/2+4,2]],PKM:(w,h)=>[[-10,h/2-6]],
  PKT:(w,h)=>[[-70,-46],[42,26],[-30,50],[60,-4]],PKU:(w,h)=>[[-70,h/2-22],[0,h/2-22],[70,h/2-22],[56,-4]]};
function lamp(g,x,y){g.save();g.translate(x,y);A.lamp(g,ROT,{reach:4,r:24,part:'pole'});g.restore()}

/* ---------- Grundfläche ---------- */
function base(g,P,t,inner){const{w,h,seed,kind}=P,sc=PSC[kind]||1,pl=outline(kind,w,h),iw=w/sc,ih=h/sc;
  if(MODE==='dyn'){g.save();g.scale(sc,sc);inner(g,iw,ih,t);g.restore();return}
  DEFER=[];rpoly(g,pl,9);g.fillStyle=lighten(PAL.grass,.1);g.fill();g.save();g.clip();
  const r=rng(seed*3+1);g.fillStyle=lighten(PAL.grass,.2);g.globalAlpha=.5;for(let i=0;i<w*h/60;i++)g.fillRect((r()-.5)*w,(r()-.5)*h,1.1,.7);g.globalAlpha=1;
  g.save();g.scale(sc,sc);inner(g,iw,ih,t);g.restore();g.restore();
  rpoly(g,pl,9);g.strokeStyle=sn('#b9b2a0',.9);g.lineWidth=2.8;g.stroke();g.strokeStyle='rgba(255,250,235,.6)';g.lineWidth=.8;g.setLineDash([3,2.5]);g.stroke();g.setLineDash([]);
  const D=DEFER;DEFER=null;const m0=g.getTransform();for(const[m,f]of D){g.setTransform(m);f()}g.setTransform(m0)}
function fall(g,P,t){dy(()=>{leaves(g,P.w,P.h,t,P.seed,P.kind==='PKT'||P.kind==='PKU'?22:P.kind==='PKM'?18:9)})}

/* ---------- 1 Spielplatz ---------- */
function spielplatz(g,P,t){const sd0=P.seed;base(g,P,t,(g,w,h)=>{
  const sx=-w/2+22,sy=-h/2+17,rx=w/2-20,ry=-h/2+20,bx=-w/2+17,by=h/2-19,kx=4,ky=h/2-19,wx=w/2-17,wy=h/2-14;
  st(()=>{g.fillStyle=sn('#e2d3a4',.7);rr(g,-w/2+5,-h/2+5,w-10,h-10,8);g.fill();g.strokeStyle=sn('#9a6b3f',.5);g.lineWidth=1.6;rr(g,-w/2+5,-h/2+5,w-10,h-10,8);g.stroke();
    const r=rng(sd0);g.fillStyle='rgba(150,110,60,.35)';for(let i=0;i<60;i++)g.fillRect((r()-.5)*(w-16),(r()-.5)*(h-16),1,.7);
    for(const dx of[-11,11]){shadowR(g,sx+dx-.7,sy-5,1.4,10,1.2,.5);g.strokeStyle='#8a5a38';g.lineWidth=1.1;g.beginPath();g.moveTo(sx+dx,sy-5);g.lineTo(sx+dx,sy+5);g.stroke()}
    box(g,sx-12,sy-.8,24,1.6,'#c8553d',.6,1.2);
    box(g,rx-4,ry-9,8,8,'#c8553d',1,1.6);g.fillStyle='#8a3a2a';g.fillRect(rx-3.2,ry-8.2,6.4,.8);
    shadowR(g,rx-2.6,ry-1,5.2,17,1.8,2);g.fillStyle='#4f9fd8';rr(g,rx-2.6,ry-1,5.2,17,2);g.fill();g.fillStyle='#ffd34a';g.fillRect(rx-2.6,ry-1,.9,17);g.fillRect(rx+1.7,ry-1,.9,17);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(rx-.6,ry,1.2,15);
    g.strokeStyle='#5b3a28';g.lineWidth=.5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(rx-4,ry-7.5+i*1.8);g.lineTo(rx-6,ry-7.5+i*1.8);g.stroke()}
    box(g,bx-8,by-8,16,16,'#9a6b3f',1,1.4);g.fillStyle=sn('#f0e0b0',.7);g.fillRect(bx-6.6,by-6.6,13.2,13.2);circ(g,bx+3,by+3,1.6,'#e0453a');circ(g,bx+3,by+3,.9,'#a63028');g.fillStyle='#3d74c8';g.fillRect(bx-5,by+1.5,2,1.6);
    g.fillStyle='#e8d08a';g.beginPath();g.ellipse(bx-2,by-2,2.6,1.6,.4,0,7);g.fill();person(g,bx-2,by-1,sd0+5,'kid','sit',0,.6);
    if(snow()>.4){g.save();g.translate(w/2-12,-2);g.scale(1.4,1.4);A.snowman(g,ROT,{scarf:'#e0453a'});g.restore()}
    bench(g,-w/2+3.6,-2,0,8);person(g,-w/2+3.2,-3,sd0+21,'adult','sit',0,0);
    tree(g,w/2-10,h/2-10,6,sd0+2);tree(g,-w/2+10,-h/2+9,5.5,sd0+4);
    for(const[x,y]of LAMPS.PKS(w,h))lamp(g,x,y);leafLitter(g,w,h,sd0)});
  dy(()=>{
    [[-5,'#3d74c8',0],[5,'#e8c240',1.4]].forEach(([dx,c,ph])=>{const o=Math.sin(t*2.3+ph)*4.2;g.strokeStyle='rgba(60,60,60,.7)';g.lineWidth=.35;g.beginPath();g.moveTo(sx+dx-1.1,sy);g.lineTo(sx+dx-1.1,sy+o+2);g.moveTo(sx+dx+1.1,sy);g.lineTo(sx+dx+1.1,sy+o+2);g.stroke();box(g,sx+dx-1.7,sy+o+1.4,3.4,1.5,c,.5,1.2+Math.abs(o)*.1)});
    person(g,sx-5,sy+2.2+Math.sin(t*2.3)*4.2,sd0+3,'kid','sit',t,-Math.PI/2);
    const u=(t*.22)%1;person(g,rx,ry-1+u*16,sd0+9,'kid',u<.1?'stand':'sit',t,Math.PI/2);
    shadowC(g,kx,ky,8,1.8);const rot=t*.9;for(let i=0;i<6;i++){g.fillStyle=['#e0453a','#ffd34a','#3d74c8'][i%3];g.beginPath();g.moveTo(kx,ky);g.arc(kx,ky,8,rot+i*TAU/6,rot+(i+1)*TAU/6);g.fill()}
    g.strokeStyle='#e8e4dc';g.lineWidth=.9;g.beginPath();g.arc(kx,ky,6.4,0,7);g.stroke();for(let i=0;i<3;i++){const an=rot+i*TAU/3;g.beginPath();g.moveTo(kx,ky);g.lineTo(kx+Math.cos(an)*6.4,ky+Math.sin(an)*6.4);g.stroke()}circ(g,kx,ky,1.2,'#888');
    person(g,kx+Math.cos(rot+1)*4.6,ky+Math.sin(rot+1)*4.6,sd0+11,'kid','sit',t,rot+1+Math.PI/2);
    const tilt=Math.sin(t*1.8)*.18;g.save();g.translate(wx,wy);g.rotate(tilt);box(g,-9,-1.2,18,2.4,'#e8c240',.8,1.2+tilt*3);circ(g,-8,0,1.1,'#444');circ(g,8,0,1.1,'#444');g.restore();
    person(g,wx-8,wy,sd0+13,'kid','sit',t,0);person(g,wx+8,wy,sd0+14,'kid','sit',t,Math.PI);
    for(const[fx,fy,c]of[[w/2-24,2,'#d8453a'],[w/2-18,8,'#4f9c8f']]){const wob=Math.sin(t*3+fx)*.6;shadowC(g,fx,fy,2.4,1.2);circ(g,fx+wob,fy,2.4,c);circ(g,fx+wob+1.6,fy,1.2,lighten(c,.35));circ(g,fx+wob-.6,fy,.7,'#fff')}})
  });fall(g,P,t)}

/* ---------- 2 Rosengarten ---------- */
function roses(g,x,y,w,h,seed,pal){const r=rng(seed),k=bloomK();g.fillStyle=sn('#5a4030',.6);rr(g,x,y,w,h,2.5);g.fill();
  const lw=snow()>.4?0:1;
  for(let j=0;j*4.2<h-3;j++)for(let i=0;i*4.2<w-3;i++){const px=x+2.6+i*4.2+(j%2)*2.1,py=y+2.6+j*4.2;if(px>x+w-1.5)continue;
    if(lw){circ(g,px,py,1.9,fallK()>.4?'#8a7a3a':'#3f7a3a');if(r()<k*.9){const c=pal[(i+j*2)%pal.length];circ(g,px+.1,py,1.35,c);circ(g,px-.3,py-.35,.5,'rgba(255,255,255,.55)');circ(g,px+.2,py+.2,.45,darken(c,.18))}}else{g.fillStyle='#4a3a30';g.fillRect(px,py,.8,.8)}}
  g.strokeStyle=sn('#c9b27f',.8);g.lineWidth=.7;rr(g,x,y,w,h,2.5);g.stroke();snowCap(g,x+.5,y+.5,w-1,h-1,2)}
function rosengarten(g,P,t){const sd0=P.seed;base(g,P,t,(g,w,h)=>{const hw=w/2-4,hh=h/2-4;
  st(()=>{g.strokeStyle=sn('#2f6634',.5);g.lineWidth=5;g.lineJoin='round';rr(g,-hw,-hh,hw*2,hh*2,6);g.stroke();g.strokeStyle=sn('#4a8a44',.5);g.lineWidth=2.4;rr(g,-hw,-hh,hw*2,hh*2,6);g.stroke();
    const r=rng(sd0);g.fillStyle=sn('#6aa85a',.5);for(let i=0;i<70;i++){const s=(r()*4)|0,u=r();let x,y;if(s==0){x=-hw+u*hw*2;y=-hh}else if(s==1){x=-hw+u*hw*2;y=hh}else if(s==2){x=-hw;y=-hh+u*hh*2}else{x=hw;y=-hh+u*hh*2}g.fillRect(x+(r()-.5)*3,y+(r()-.5)*3,1,1)}
    path(g,[[-hw,0],[hw,0]],6);path(g,[[0,-hh],[0,hh]],6);circ(g,0,0,11,darken(walkCol(),.14));circ(g,0,0,10.2,walkCol());
    const q=[['#e0453a','#f6b6c8'],['#f6b6c8','#ffffff'],['#ffd34a','#f08a3a'],['#ffffff','#e0453a']];
    [[-hw+9,-hh+9],[4,-hh+9],[-hw+9,4],[4,4]].forEach(([x,y],i)=>roses(g,x,y,hw-13,hh-13,sd0+i*5,q[i]));
    shadowC(g,0,0,7.2,1.6);circ(g,0,0,7,sn('#b9b3a4',.7));circ(g,0,0,5.8,sn(PAL.water2,.5));
    if(snow()>.6){g.fillStyle='rgba(235,245,252,.85)';g.beginPath();g.arc(0,0,5.6,0,7);g.fill()}
    for(const[sx,sy,rot]of[[0,-hh,0],[0,hh,0],[-hw,0,1],[hw,0,1]]){g.save();g.translate(sx,sy);if(rot)g.rotate(Math.PI/2);for(const dx of[-4.2,4.2])box(g,dx-.7,-.7,1.4,1.4,'#7a5230',.3,.8);g.fillStyle=sn('#9a6b3f',.6);g.fillRect(-4.9,-.5,9.8,1);
      for(let i=0;i<6;i++)circ(g,-3.6+i*1.45,0,.7,i%2?'#f08aa8':'#e0453a');g.restore()}
    for(const y of[-24,24]){bench(g,-hw+4.5,y,0,7);bench(g,hw-4.5,y,Math.PI,7)}for(const x of[-24,24]){bench(g,x,-hh+4.5,Math.PI/2,7);bench(g,x,hh-4.5,-Math.PI/2,7)}
    person(g,hw-6.5,24,sd0+7,'senior','sit',0,Math.PI);person(g,-24,-hh+6.5,sd0+8,'adult','sit',0,Math.PI/2);
    for(const[x,y]of LAMPS.PKR(w,h))lamp(g,x,y);leafLitter(g,w,h,sd0,14)});
  dy(()=>{
    if(snow()<.6){for(let k=0;k<3;k++){const p=(t*.7+k/3)%1;g.strokeStyle=`rgba(255,255,255,${.8*(1-p)})`;g.lineWidth=.6;g.beginPath();g.arc(0,0,1.2+p*4.4,0,7);g.stroke()}
      for(let i=0;i<10;i++){const an=i*TAU/10+t*.4,p=(t*1.3+i*.37)%1,rd=1+Math.sin(p*Math.PI)*3.6;circ(g,Math.cos(an)*rd+p*.6,Math.sin(an)*rd+p*.6,.55,'rgba(240,250,255,.9)')}}
    circ(g,0,0,1.7,sn('#d8d2c2',.7));circ(g,-.4,-.4,.8,'#fff');
    if(bloomK()>.3)for(let i=0;i<3;i++){const ph=t*.8+i*2.1,x=Math.cos(ph*.7+i)*(hw-8),y=Math.sin(ph*.9+i*2)*(hh-8),fl=Math.abs(Math.sin(t*14+i))*1.1;g.fillStyle=['#f6a23a','#fff','#8ab8f0'][i];g.beginPath();g.ellipse(x-.3,y,fl*.9+.2,.9,0,0,7);g.ellipse(x+.3,y,fl*.9+.2,.9,0,0,7);g.fill();circ(g,x,y,.45,'#333')}})
  });fall(g,P,t)}

/* ---------- Café mit Schirmen (Stadtparks) ---------- */
function cafe(g,cx,cy,seed){box(g,cx-8,cy-5,16,10,sn('#e8e2d2',.7),1,1.8);for(let i=0;i<8;i++){g.fillStyle=i%2?sn('#d8453a',.6):'#fbf6ea';g.fillRect(cx-8+i*2,cy-5,2,10)}g.fillStyle='rgba(0,0,0,.12)';g.fillRect(cx-8,cy+3.6,16,1.4);snowCap(g,cx-8,cy-5,16,10,1);
  [[cx-14,cy+14,'#3d74c8'],[cx+4,cy+16,'#e8c240'],[cx+20,cy+10,'#d8453a']].forEach(([x,y,c])=>{shadowC(g,x,y,5.4,1.6);for(let k=0;k<8;k++){g.fillStyle=k%2?c:lighten(c,.45);g.beginPath();g.moveTo(x,y);g.arc(x,y,5.2,k*TAU/8,(k+1)*TAU/8);g.fill()}circ(g,x,y,.6,'#444');if(snow()>.3)circ(g,x,y,5,'rgba(250,252,255,.8)')});
  person(g,cx-18.5,cy+14,seed+41,'adult','sit',0,0);person(g,cx+8.5,cy+17,seed+42,'teen','sit',0,Math.PI)}
function rondell(g,rx,ry,seed){circ(g,rx,ry,9.6,sn('#a39d8c',.8));circ(g,rx,ry,8.4,sn('#5a4030',.6));const fr=rng(seed+5);if(bloomK()>.2)for(let i=0;i<38;i++){const an=fr()*TAU,rd=Math.sqrt(fr())*7.6;circ(g,rx+Math.cos(an)*rd,ry+Math.sin(an)*rd,.9,['#f6b6c8','#ffd34a','#fff','#b8a8e8','#e0453a'][i%5])}
  if(snow()>.3)circ(g,rx,ry,8.2,'rgba(250,252,255,.85)');bench(g,rx+13,ry,Math.PI,8);bench(g,rx-13,ry,0,8);person(g,rx-12.5,ry,seed+43,'senior','sit',0,0)}
function pavillon(g,px,py){shadowC(g,px,py,10,2);circ(g,px,py,9.4,sn('#c9b8a0',.7));
  for(let i=0;i<10;i++){g.fillStyle=i%2?sn('#c8553d',.7):sn('#a8402e',.7);g.beginPath();g.moveTo(px,py);g.arc(px,py,9,i*TAU/10,(i+1)*TAU/10);g.fill()}circ(g,px,py,1.5,'#d8b64a');circ(g,px-.3,py-.3,.6,'#fff')}

/* ---------- 3 Stadtpark mit Festplatz (ohne Wasser) und 3b Stadtpark am Ufer ---------- */
function jogger(g,loop,t,seed){const L=loop.length,seg=f=>{const i=((f%1)+1)%1*L,k=Math.floor(i),u=i-k,p=loop[k%L],q=loop[(k+1)%L];return[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,Math.atan2(q[1]-p[1],q[0]-p[0])]};
  {const[x,y,an]=seg(t*.012);person(g,x,y,seed+31,'adult','walk',t*1.6,an,{speed:14})}
  {const[x,y,an]=seg(.5-t*.007);person(g,x,y,seed+32,'senior','walk',t,an+Math.PI);const[x2,y2]=seg(.5-t*.007+.012);person(g,x2,y2,seed+33,'kid','walk',t,an+Math.PI)}}
const TREES_T=[[-76,-36,9],[-84,30,9],[104,6,8],[34,-44,8],[-48,40,7],[72,-26,7],[-4,-50,6.5],[52,-40,7],[-104,-30,8],[-108,-2,6.5],[-104,40,7],[102,40,7],[110,-18,6.5],[84,-46,6.5]];
function stadtpark(g,P,t){const sd0=P.seed;const loop=curve([[-70,-34],[-30,-48],[10,-46],[40,-20],[44,12],[18,40],[-30,44],[-66,24],[-78,-4]].map(([x,y])=>[x*.96,y*.9]),8,true);
  base(g,P,t,(g,w,h)=>{
  st(()=>{path(g,loop,4.2,true);path(g,[[44,-8],[w/2,-8]],3.4);path(g,[[-10,-46],[-4,-h/2]],3.4);
    // Festplatz mit Springbrunnen in der Mitte
    circ(g,-14,-2,24,darken(walkCol(),.12));circ(g,-14,-2,23,walkCol());circ(g,-14,-2,18,sn('#cdbfa0',.8));
    for(let i=0;i<12;i++){const an=i*TAU/12;circ(g,-14+Math.cos(an)*14.5,-2+Math.sin(an)*14.5,1.2,sn('#b9b3a4',.7))}
    shadowC(g,-14,-2,9.2,2);circ(g,-14,-2,9,sn('#b9b3a4',.7));circ(g,-14,-2,7.6,sn(PAL.water2,.5));if(snow()>.6)circ(g,-14,-2,7.4,'rgba(235,245,252,.85)');
    for(const an of[.8,2.4,4,5.6])bench(g,-14+Math.cos(an)*21,-2+Math.sin(an)*21,an+Math.PI,8);person(g,-14+Math.cos(2.4)*20,-2+Math.sin(2.4)*20,sd0+3,'adult','sit',0,2.4);
    pavillon(g,w/2-24,-h/2+22);cafe(g,w/2-58,18,sd0);rondell(g,-w/2+34,8,sd0);
    bench(g,26,30,Math.PI*.8,8);person(g,26,29,sd0+5,'senior','sit',0,Math.PI*.8);
    TREES_T.forEach(([x,y,r],i)=>tree(g,x,y,r,sd0+i*3));
    for(const[x,y]of LAMPS.PKT(w,h))lamp(g,x,y);leafLitter(g,w,h,sd0,40)});
  dy(()=>{jogger(g,loop,t,sd0);
    circ(g,-14,-2,1.7,sn('#d8d2c2',.7));circ(g,-14.4,-2.4,.8,'#fff');
    if(snow()<.6){for(let k=0;k<3;k++){const p=(t*.7+k/3)%1;g.strokeStyle=`rgba(255,255,255,${.8*(1-p)})`;g.lineWidth=.6;g.beginPath();g.arc(-14,-2,1.2+p*5.8,0,7);g.stroke()}
      for(let i=0;i<12;i++){const an=i*TAU/12+t*.4,p=(t*1.3+i*.37)%1,rd=1+Math.sin(p*Math.PI)*4.8;circ(g,-14+Math.cos(an)*rd+p*.6,-2+Math.sin(an)*rd+p*.6,.6,'rgba(240,250,255,.9)')}}})
  });fall(g,P,t)}
// am Ufer: Wasser liegt unten (+y) ausserhalb der Fläche, der Steg führt hinein
function ufer(g,P,t){const sd0=P.seed;const shore=curve([[-112,36],[-80,40],[-36,36],[10,40],[56,36],[92,40],[114,36]],8);
  base(g,P,t,(g,w,h)=>{const sy=h/2-8;
  st(()=>{path(g,shore.map(([x,y])=>[x,y+(h/2-50)*.25-4]),4.4);path(g,[[-60,-h/2],[-52,-20],[-40,6]],3.4);path(g,[[20,-h/2],[28,-10],[24,8]],3.4);path(g,[[110,8],[w/2,8]],3.2);
    // Steg (ragt über den Rand hinaus ins Wasser, darum erst nach dem Zuschneiden)
    late(g,()=>{
    shadowR(g,-3.5,h/2-26,7,48,1.6,1);g.fillStyle=sn('#9a6b3f',.4);rr(g,-3.5,h/2-28,7,50,1);g.fill();g.strokeStyle='#7a5230';g.lineWidth=.45;for(let i=0;i<19;i++){g.beginPath();g.moveTo(-3.5,h/2-27+i*2.6);g.lineTo(3.5,h/2-27+i*2.6);g.stroke()}
    g.strokeStyle='#5a3a22';g.lineWidth=.9;g.beginPath();g.moveTo(-3.6,h/2-28);g.lineTo(-3.6,h/2+22);g.moveTo(3.6,h/2-28);g.lineTo(3.6,h/2+22);g.stroke();snowCap(g,-3.5,h/2-28,7,50,1);
    });
    // Schilf am Ufer
    g.strokeStyle=sn('#6a8a3a',.6);g.lineWidth=.6;const r=rng(sd0);for(let i=0;i<30;i++){const x=-w/2+10+r()*(w-20);if(Math.abs(x)<8)continue;g.beginPath();g.moveTo(x,h/2-1);g.lineTo(x-1.4,h/2-5-r()*2);g.stroke()}
    for(const x of[-90,-52,44,84]){bench(g,x,h/2-20,Math.PI/2,8);person(g,x+2,h/2-20,sd0+x,'adult','sit',0,Math.PI/2)}
    pavillon(g,w/2-24,-h/2+22);cafe(g,w/2-62,-6,sd0);rondell(g,-w/2+34,-14,sd0);
    for(const[x,y,rd]of[[-76,-40,9],[-104,-46,8],[-108,6,7],[-30,-38,7],[8,-46,6.5],[84,-44,7],[108,-22,6.5],[36,-6,6],[-60,0,6.5],[-30,14,6.5]])tree(g,x,y,rd,sd0+x);
    for(const[x,y]of LAMPS.PKU(w,h))lamp(g,x,y);leafLitter(g,w,h,sd0,40)});
  dy(()=>{jogger(g,shore.map(([x,y])=>[x,y+(h/2-50)*.25-4]).concat(shore.map(([x,y])=>[x,y+(h/2-50)*.25-4]).reverse()),t,sd0);
    if(snow()<.5)[[0,0,1],[1.6,.5,-1],[3.1,.3,1]].forEach(([ph,o,dr],i)=>{const an=t*.16*dr+ph*2+i,x=Math.cos(an)*26+(i-1)*10,y=h/2+20+Math.sin(an)*7,vx=-Math.sin(an)*26*dr,vy=Math.cos(an)*7*dr,dir=Math.atan2(vy,vx);
      g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=.5;g.beginPath();g.arc(x,y,3.2,dir+Math.PI-.9,dir+Math.PI+.9);g.stroke();animalAt(g,'duck',x,y,dir,{t,seed:i+2,walk:false})})})
  });fall(g,P,t)}

/* ---------- 4 Pocketpark ---------- */
function pigeon(g,x,y,a,pk,i){g.save();g.translate(x,y);g.rotate(a);const[sx,sy]=sd(1);circ(g,sx*.7,sy*.7,1.3,SH);g.fillStyle=['#8f969c','#a7a49c','#767d84'][i%3];g.beginPath();g.ellipse(0,0,1.5,1,0,0,7);g.fill();g.fillStyle='#5a6a8a';g.beginPath();g.ellipse(.4,0,.8,.6,0,0,7);g.fill();circ(g,1.7+pk*.4,0,.65,'#6a7076');g.fillStyle='#e8c07a';g.fillRect(2.2+pk*.4,-.12,.5,.24);g.fillStyle='#8f969c';g.beginPath();g.moveTo(-1.4,-.5);g.lineTo(-2.5,0);g.lineTo(-1.4,.5);g.fill();g.restore()}
function pocket(g,P,t){const sd0=P.seed;base(g,P,t,(g,w,h)=>{
  st(()=>{circ(g,-1,2,13.6,darken(walkCol(),.14));circ(g,-1,2,12.8,walkCol());
    g.fillStyle=sn('#5a4030',.6);rr(g,-w/2+8,-h/2+3,w-16,4.6,2);g.fill();if(bloomK()>.2)for(let i=0;i<14;i++)circ(g,-w/2+9.5+i*(w-19)/13,-h/2+5.3+Math.sin(i*2)*.8,.85,['#f6b6c8','#ffd34a','#fff','#b8a8e8','#e0453a'][i%5]);snowCap(g,-w/2+8,-h/2+3,w-16,4.6,2);
    const tx=-1,ty=2;for(const[c,wd]of[['#7a5230',2.8],['#9a6b3f',1.9]]){g.strokeStyle=c;g.lineWidth=wd;g.beginPath();g.arc(tx,ty,10,.3,TAU-.5);g.stroke()}if(snow()>.3){g.strokeStyle='rgba(250,252,255,.9)';g.lineWidth=1.2;g.beginPath();g.arc(tx,ty,10,.3,TAU-.5);g.stroke()}
    person(g,tx-10,ty+2,sd0+1,'adult','sit',0,0);person(g,tx+1,ty-10,sd0+2,'teen','sit',0,Math.PI/2);tree(g,tx,ty,6,sd0+4);
    for(let i=0;i<3;i++){g.strokeStyle='#555a60';g.lineWidth=.7;g.beginPath();g.moveTo(-w/2+5+i*3,h/2-9);g.lineTo(-w/2+5+i*3,h/2-3);g.stroke()}
    for(let i=0;i<2;i++){g.save();g.translate(-w/2+6.5+i*3,h/2-6);g.rotate(Math.PI/2);A.vehicle(g,'bike',{col:['#e0453a','#3d74c8'][i],a:ROT});g.restore()}
    circ(g,w/2-6,h/2-9,1.5,'#4a6a50');circ(g,w/2-6,h/2-9,1,'#6a8a70');
    for(const[x,y]of LAMPS.PKP(w,h))lamp(g,x,y);leafLitter(g,w,h,sd0,10)});
  dy(()=>{for(let i=0;i<3;i++){const x=-12+i*4.5+Math.sin(t*1.5+i*3)*.9,y=17+(i%2)*2.4,pk=Math.max(0,Math.sin(t*5+i*2.3))*.9;pigeon(g,x,y,i*2.2+Math.floor(t*.5+i)*1.1,pk,i)}})
  });fall(g,P,t)}

/* ---------- 5 Hundewiese ---------- */
function hundewiese(g,P,t){const sd0=P.seed;base(g,P,t,(g,w,h)=>{
  const ball=u=>[-20+(u<.5?u*2:(1-u)*2)*50,-2+Math.sin(u*TAU)*6];
  st(()=>{g.fillStyle=sn('#b0a66a',.5);g.globalAlpha=.55;for(const[x,y,rx,ry]of[[-10,6,22,9],[24,-8,12,7],[-30,-14,10,5]]){g.beginPath();g.ellipse(x,y,rx,ry,.3,0,7);g.fill()}g.globalAlpha=1;
    for(let i=0;i<6;i++){const x=-w/2+14+i*4.2,y=-h/2+14,[a,b]=sd(.9);circ(g,x+a,y+b,.9,SH);circ(g,x,y,.8,i%2?'#e0453a':'#f4f4f4')}
    for(const[hx,hy]of[[2,-h/2+14],[-4,h/2-22]]){g.save();g.translate(hx,hy);for(const dx of[-5,5])box(g,dx-.7,-.7,1.4,1.4,'#e0453a',.3,.8);g.fillStyle='#f4f4f4';g.fillRect(-4.4,-.45,8.8,.9);g.fillStyle='#e0453a';for(let i=0;i<3;i++)g.fillRect(-4.4+i*3.2,-.45,1.5,.9);g.restore()}
    g.save();g.lineCap='round';const tun=[[w/2-30,-h/2+10],[w/2-22,-h/2+18],[w/2-16,-h/2+28]],[ox,oy]=sd(1.2);g.beginPath();tun.forEach(([x,y],i)=>i?g.lineTo(x+ox,y+oy):g.moveTo(x+ox,y+oy));g.strokeStyle=SH;g.lineWidth=7;g.stroke();
    g.beginPath();tun.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle='#2f6ab0';g.lineWidth=7;g.stroke();g.strokeStyle='#4f8fd8';g.lineWidth=5.2;g.stroke();g.strokeStyle='#ffd34a';g.lineWidth=.8;g.setLineDash([2,2]);g.stroke();g.restore();
    g.save();g.translate(w/2-22,h/2-20);box(g,-9,-3.6,18,7.2,'#8a6a40',1,1.6);g.fillStyle='#ffd34a';g.fillRect(-9,-3.6,3,7.2);g.fillRect(6,-3.6,3,7.2);g.fillStyle='#b88a52';g.fillRect(-6,-.3,12,.6);g.restore();
    g.save();g.strokeStyle=sn('#7a5230',.5);g.lineWidth=1.4;g.beginPath();g.moveTo(-w/2+2,h/2-2);g.lineTo(-w/2+2,-h/2+2);g.lineTo(w/2-2,-h/2+2);g.lineTo(w/2-2,h/2-2);g.lineTo(8,h/2-2);g.moveTo(-8,h/2-2);g.lineTo(-w/2+2,h/2-2);g.stroke();
    g.strokeStyle='#cfd4d8';g.lineWidth=.5;g.setLineDash([1,1.6]);g.stroke();g.setLineDash([]);
    box(g,-8,h/2-5,16,5,sn('#d8cfb8',.7),1,0);g.fillStyle=darken(sn('#d8cfb8',.7),.14);g.fillRect(-.3,h/2-5,.6,5);g.restore();
    box(g,-w/2+5,h/2-12,4,3,'#7ab0d4',1,.8);circ(g,-w/2+7,h/2-10.5,.9,'#a8d4ee');bench(g,-w/2+5,-h/2+28,0,8);circ(g,-w/2+5,h/2-20,1.6,'#4a6a50');
    person(g,w/2-30,16,sd0+8,'senior','stand',0,Math.PI);
    tree(g,-w/2+11,-h/2+30,5,sd0+6);tree(g,w/2-12,6,5.5,sd0+9);for(const[x,y]of LAMPS.PKH(w,h))lamp(g,x,y);leafLitter(g,w,h,sd0,16)});
  dy(()=>{const u=(t*.12)%1,[bx,by]=ball(u),lift=Math.abs(Math.sin(u*TAU*2))*3,[a,b]=sd(1.2);
    circ(g,bx+a,by+b+.2,.9,SH);circ(g,bx,by-lift,1,'#e8e040');circ(g,bx-.3,by-lift-.3,.4,'#fff');
    person(g,-24,-1,sd0+1,'adult','wave',t,0);
    [[0,1,9],[1.2,2,-9],[2.3,3,0]].forEach(([ph,s,oy],i)=>{const q=(t*.12+ph*.012+i*.02)%1,fw=q<.5?1:-1,[x,y]=ball(q);animalAt(g,'dog',x-fw*(5+i*4),y+oy*.6,fw>0?0:Math.PI,{t:t*1.8,seed:s*3,walk:true})})})
  });fall(g,P,t)}

/* ---------- 6 Picknickwiese ---------- */
function blanket(g,x,y,rot,c1,c2,w=11,h=8){g.save();g.translate(x,y);g.rotate(rot);shadowR(g,-w/2,-h/2,w,h,1,1);g.fillStyle=c1;rr(g,-w/2,-h/2,w,h,.8);g.fill();g.fillStyle=c2;for(let i=0;i<w/2;i++)if(i%2)g.fillRect(-w/2+i*2,-h/2,2,h);g.globalAlpha=.55;for(let j=0;j<h/2;j++)if(j%2)g.fillRect(-w/2,-h/2+j*2,w,2);g.globalAlpha=1;snowCap(g,-w/2,-h/2,w,h,.8);g.restore()}
function picknick(g,P,t){const sd0=P.seed;base(g,P,t,(g,w,h)=>{
  st(()=>{if(bloomK()>.2){const fr=rng(sd0+9);for(let i=0;i<90*bloomK();i++){const x=(fr()-.5)*w*.85,y=(fr()-.5)*h*.85;circ(g,x,y,.65,['#fff','#ffd34a','#f6b6c8','#b8a8e8'][i%4]);circ(g,x,y,.22,'#f0b43a')}}
    path(g,curve([[-w/2,h/2-10],[-20,h/4],[10,h/6],[w/2,h/2-24]],8),3);
    if(snow()>.4){for(const[sx,sy,k]of[[-30,-6,0],[-22,-2,1]]){g.save();g.translate(sx,sy);g.scale(1.5-k*.4,1.5-k*.4);A.snowman(g,ROT,{scarf:k?'#3d74c8':'#d8453a'});g.restore()}
      g.strokeStyle='rgba(150,175,195,.6)';g.lineWidth=.7;for(const o of[-1,1]){g.beginPath();g.moveTo(10+o,-34);g.bezierCurveTo(16+o,-14,0+o,0,14+o,22);g.stroke()}}
    else{blanket(g,-26,-8,.2,'#d8453a','#f4f0e8');blanket(g,6,12,-.35,'#3d74c8','#f4f0e8');blanket(g,34,-6,.5,'#e8c240','#f4f0e8',10,7.5);
      for(const[x,y,c]of[[-24,-6,'#9a6b3f'],[8,11,'#c8a060']]){box(g,x-1.6,y-1.2,3.2,2.4,c,.6,.8);g.strokeStyle='#5a3a22';g.lineWidth=.3;g.beginPath();g.moveTo(x-1.4,y);g.lineTo(x+1.4,y);g.stroke()}
      for(const[x,y,c]of[[-28,-10,'#e0453a'],[-22,-3,'#f2e8b0'],[32,-4,'#7ab04a'],[4,15,'#f08a3a']])circ(g,x,y,.9,c);
      person(g,-29,-5,sd0+1,'adult','sit',0,0);person(g,-22,-10,sd0+2,'adult','sit',0,Math.PI/2);person(g,-24,-3.5,sd0+3,'kid','sit',0,-.5);
      person(g,3,15,sd0+4,'senior','sit',0,-Math.PI/2);person(g,10,9.5,sd0+5,'teen','sit',0,Math.PI/2);person(g,32,-8,sd0+6,'adult','sit',0,0);
      box(g,-w/2+6,-h/2+8,4,3.2,'#3a3f44',.6,1);circ(g,-w/2+8,-h/2+9.6,.9,'#e8602a')}
    [[-w/2+13,h/2-40,6],[w/2-18,-h/2+14,8],[w/2-22,h/2-24,6.5],[-w/2+12,-h/2+28,6],[16,-h/2+10,6.5]].forEach(([x,y,rd],i)=>tree(g,x,y,rd,sd0+i*4));
    bench(g,w/2-26,h/2-6,Math.PI/2,8);for(const[x,y]of LAMPS.PKM(w,h))lamp(g,x,y);leafLitter(g,w,h,sd0,30)});
  dy(()=>{
    if(snow()>.4){const u=(t*.16)%1,sy=-34+u*56,sx=10+Math.sin(u*3)*6;box(g,sx-1.4,sy-3,2.8,6,'#c8553d',.8,1);person(g,sx,sy-.5,sd0+3,'kid','sit',t,Math.PI/2);
      for(let i=0;i<3;i++){const ph=t*.5+i*2,x=30+Math.cos(ph)*10,y=14+Math.sin(ph*1.3)*8,hd=Math.atan2(Math.cos(ph*1.3)*1.3*8,-Math.sin(ph)*10);person(g,x,y,sd0+20+i,'kid','walk',t,hd)}
      const bu=(t*.5)%1;circ(g,28+bu*14,10-bu*8,.8,'#fff');return}
    const kx=-8+Math.sin(t*.9)*6,ky=-h/2+14+Math.cos(t*.7)*3,hx=-w/2+30,hy=h/2-26;
    person(g,hx,hy,sd0+7,'kid','stand',t,-.8);
    g.strokeStyle='rgba(60,60,60,.6)';g.lineWidth=.3;g.beginPath();g.moveTo(hx+1,hy-1);g.quadraticCurveTo((hx+kx)/2+4,(hy+ky)/2,kx,ky);g.stroke();
    const[a,b]=sd(3),kite=(c)=>{g.beginPath();g.moveTo(0,-4);g.lineTo(2.6,0);g.lineTo(0,5);g.lineTo(-2.6,0)};
    g.save();g.translate(kx+a,ky+b);g.rotate(Math.sin(t*.9)*.3+.5);g.fillStyle=SH;kite();g.fill();g.restore();
    g.save();g.translate(kx,ky);g.rotate(Math.sin(t*.9)*.3+.5);g.fillStyle='#e0453a';kite();g.closePath();g.fill();g.fillStyle='#ffd34a';g.beginPath();g.moveTo(0,-4);g.lineTo(2.6,0);g.lineTo(0,0);g.fill();g.beginPath();g.moveTo(0,5);g.lineTo(-2.6,0);g.lineTo(0,0);g.fill();
    g.strokeStyle='#3d74c8';g.lineWidth=.5;g.beginPath();g.moveTo(0,5);for(let i=1;i<7;i++)g.lineTo(Math.sin(t*5+i)*1.4,5+i*1.5);g.stroke();g.restore();
    const fa=[16,-24],fb=[40,8],fu=(t*.35)%1,fp=fu<.5?fu*2:2-fu*2;
    person(g,fa[0]-2,fa[1],sd0+8,'teen','wave',t,.3);person(g,fb[0]+2,fb[1],sd0+9,'adult','wave',t,Math.PI+.3);
    {const x=fa[0]+(fb[0]-fa[0])*fp,y=fa[1]+(fb[1]-fa[1])*fp,lf=Math.sin(fp*Math.PI)*3;circ(g,x+a*.4,y+b*.4,1.2,SH);g.fillStyle='#f08a3a';g.beginPath();g.ellipse(x,y-lf,1.5,1.2,t*8,0,7);g.fill()}
    g.save();g.translate(-w/2+8,-h/2+8);A.smoke(g,(t*.35)%1);g.restore();
    animalAt(g,'dog',22+Math.sin(t*.6)*10,28,Math.cos(t*.6)>0?0:Math.PI,{t:t*1.5,seed:4,walk:true})})
  });fall(g,P,t)}

const KINDS={PKS:spielplatz,PKR:rosengarten,PKH:hundewiese,PKP:pocket,PKM:picknick,PKT:stadtpark,PKU:ufer};
function park(g,typ,seed=1,a=0,o={}){const f=KINDS[typ];if(!f)return;const[w,h]=parkSize(typ,seed);
  ROT=a;SX=Math.cos(a)+Math.sin(a);SY=Math.cos(a)-Math.sin(a);MODE=o.mode||'all';const P={kind:typ,w,h,seed};
  g.save();g.lineJoin='round';
  if(MODE==='light'){const k=DAY.lightsOn;if(k>.03){const sc=PSC[typ]||1;g.save();g.scale(sc,sc);for(const[x,y]of LAMPS[typ](w/sc,h/sc)){g.save();g.translate(x,y);A.lamp(g,a,{reach:4,r:26,part:'light'});g.restore()}g.restore()}g.restore();return}
  f(g,P,o.t||0);g.restore()}
return{park,parkSize}})();
const park=PARKX.park,parkSize=PARKX.parkSize;
/* Der Zeichen-Seed wird wie in spec() (04-kleinstadt-laeden.js) aus dem Gebäude-seed gewürfelt: parkSd gibt denselben Wert für die bewegte Ebene */
function parkSd(T,seed){let st=(seed*9973+17+T.charCodeAt(0))|0;for(let i=0;i<3;i++)st=st+0x6D2B79F5|0;st|=0;st=st+0x6D2B79F5|0;let q=Math.imul(st^st>>>15,1|st);q=q+Math.imul(q^q>>>7,61|q)^q;return Math.floor(((q^q>>>14)>>>0)/4294967296*9000)+1}
/* Eintrag für ART.building/size: Typ PKS..PKU, Stufe 1. Gebaut wird nur der ruhende Teil; Bewegtes zeichnet das Spiel als Ebene (13e-parks.js). */
for(const T of ['PKS','PKR','PKH','PKP','PKM','PKT','PKU'])VAR[T+'1']=[0].map(k=>r=>{const sd=Math.floor(r()*9000)+1,[w,h]=parkSize(T,sd);return{w,h,chim:[],draw:(g,a)=>park(g,T,sd,a,{mode:'static'})}});
