/* ================= Schnee auf Strassen =================
   Liegender Schnee deckt die Fahrbahn zu; in der Mitte bleiben dunklere Fahrspuren, wo Autos fahren.
   Tiefe: SNOWD() 0..1 (heute: Winter-Gewicht, später wachsender Schnee). e.clr (0..1) = geräumter Anteil der Strasse. */
let _sd=0,_sdT=-1e9;
function SNOWD(){const t=performance.now();if(t-_sdT>400){_sdT=t;try{_sd=SEASON.get().snow||0}catch(e){_sd=0}}return _sd}
function roadSnow(g){const D=SNOWD();if(D<.05||!A||!A.ROAD)return;
  g.save();g.lineCap='round';g.lineJoin='round';
  for(const e of edges){if(e.pts.length<2)continue;const R=A.ROAD[e.lv],W=R.w+R.ew*2,k=D*(1-(e.clr||0)*.9);if(k<.05)continue;
    polyPath(g,e.pts);g.strokeStyle='rgba(240,245,249,'+(.9*k).toFixed(2)+')';g.lineWidth=W;g.stroke();
    if(e.lv>=2){g.lineCap='butt';const w=Math.max(2.2,R.w*.16);g.strokeStyle='rgba(98,104,112,'+(.42*k).toFixed(2)+')';
      const p=trimmed(e,e.lv>=2?10:0,e.lv>=2?10:0);if(p.length>1)for(const o of e.lv===3?[-R.w*.3,-R.w*.1,R.w*.1,R.w*.3]:[-R.w*.22,R.w*.22]){polyPath(g,A.offset(p,o));g.lineWidth=w;g.stroke()}g.lineCap='round'}
    }
  for(const n of nodes){if(n.k==='R')continue;const es=adj.get(n.id)||[];if(es.length<3)continue;let m=1;for(const e of es)m=Math.max(m,e.lv);
    const k=D*(1-(Math.min(...es.map(e=>e.clr||0)))*.9);g.fillStyle='rgba(240,245,249,'+(.9*k).toFixed(2)+')';g.beginPath();g.arc(n.x,n.y,HW[m]+4,0,7);g.fill()}   // Kreuzungen zudecken
  g.restore()}

/* ================= Schneeräumung =================
   Liegender Schnee bremst Autos bis zu 12 %. Räumfahrzeuge fahren frei (ohne Wechselwirkung mit dem Verkehr, bremsen also nie jemanden)
   die Strassen mit dem meisten Schnee ab; e.clr (0..1) = geräumter Anteil, der Schnee kommt in ca. 200 s zurück. */
const plows=[];let plowAcc=0;
const snowCover=e=>SNOWD()*(1-(e.clr||0));
const snowSlow=e=>1-.12*snowCover(e);
function plowMark(e){const b=ebox(e);dRects.push({x0:b[0],y0:b[1],x1:b[2],y1:b[3]})}
function plowSetClr(e,v){e.clr=v;const q=Math.round(v*4);if(q!==e._cq){e._cq=q;plowMark(e)}}
function plowNext(p,node){let best=null,bc=.2;for(const e of adj.get(node.id)||[]){if(e===p.e)continue;const c=snowCover(e)+Math.random()*.1;if(c>bc){bc=c;best=e}}return best}
function plowTick(dt){
  if(!A||!edges.length)return;const D=SNOWD();
  for(const e of edges)if(e.clr>0)plowSetClr(e,Math.max(0,e.clr-dt/200));
  for(let i=plows.length-1;i>=0;i--){const p=plows[i];
    if(EM.get(p.e.id)!==p.e||p.fade<=0){plows.splice(i,1);continue}
    p.t+=dt;p.age=Math.min(1,p.age+dt/.5);if(p.off||D<.15||p.t>160){p.off=true;p.fade-=dt/.6;continue}
    const e=p.e,v=SPEED[e.lv]*.55;p.s+=p.dir*v*dt;
    const fr=p.dir>0?p.s/e.len:1-p.s/e.len;if(fr>0)plowSetClr(e,Math.max(e.clr||0,Math.min(1,fr)));
    if(p.s>=e.len||p.s<=0){plowSetClr(e,1);const node=NM.get(p.dir>0?e.b:e.a),ne=node&&plowNext(p,node);
      if(!ne){p.off=true;continue}p.e=ne;p.dir=ne.a===node.id?1:-1;p.s=p.dir>0?0:ne.len}}
  plowAcc+=dt;if(D>.25&&plowAcc>5&&plows.length<Math.min(3,1+Math.floor(edges.length/40))){plowAcc=0;
    let best=null,bc=.35;for(const e of edges){if(plows.some(p=>p.e===e))continue;const c=snowCover(e)+Math.random()*.15;if(c>bc){bc=c;best=e}}
    if(best){const dir=Math.random()<.5?1:-1;plows.push({e:best,dir,s:dir>0?0:best.len,t:0,age:0,fade:1})}}}
function drawPlows(g){if(!A||!plows.length)return;
  for(const p of plows){const r=at(p.e.pts,p.e.cum,p.s),a=Math.atan2(r[3],r[2])+(p.dir<0?Math.PI:0),o=HW[p.e.lv]*.3*p.dir;
    g.save();g.globalAlpha=Math.min(p.age,Math.max(0,p.fade));g.translate(r[0]-r[3]*o,r[1]+r[2]*o);g.rotate(a);
    try{A.vehicle(g,'truck',{col:'#e8892a',a})}catch(e){}
    g.fillStyle='#f2c230';g.beginPath();g.moveTo(8,-5.5);g.lineTo(14,-3.8);g.lineTo(14,3.8);g.lineTo(8,5.5);g.closePath();g.fill();g.strokeStyle='rgba(60,50,20,.5)';g.lineWidth=.5;g.stroke();
    if(Math.floor(now*3)%2){g.fillStyle='#ffb020';g.beginPath();g.arc(1,0,1.3,0,7);g.fill()}
    g.restore()}}

/* ================= Eis auf Wasser =================
   Fliessgewässer und Seen frieren mit dem Schnee zu (wird beim Jahreszeiten-Neuzeichnen mitgebacken).
   Im Hauptfluss bleibt eine eisfreie Fahrrinne, damit die Boote weiter zum Hafen fahren. */
function iceK(){try{return Math.min(1,SNOWD()*1.15)}catch(e){return 0}}
function iceDraw(g){const k=iceK();if(k<.05)return;
  g.save();g.lineCap='round';g.lineJoin='round';g.setLineDash([]);
  const body='rgba(218,236,246,'+(.93*k).toFixed(2)+')',glow='rgba(255,255,255,'+(.4*k).toFixed(2)+')';
  for(const r of rivers){polyPath(g,r);g.strokeStyle=body;g.lineWidth=r.w-1;g.stroke();polyPath(g,r);g.strokeStyle=glow;g.lineWidth=r.w*.62;g.stroke()}
  for(const l of lakes){blob(g,l.poly);g.fillStyle=body;g.fill();g.save();blob(g,l.poly);g.clip();g.strokeStyle=glow;g.lineWidth=10;g.stroke();g.restore()}
  // Risse
  g.strokeStyle='rgba(110,150,178,'+(.5*k).toFixed(2)+')';g.lineWidth=.6;g.setLineDash([5,7,2,9]);
  for(const r of rivers)for(const o of[-r.w*.28,r.w*.12,r.w*.3]){polyPath(g,offsetPts(r,o));g.stroke()}
  g.setLineDash([]);
  // Fahrrinne für die Boote
  if(river&&river.length>1){polyPath(g,river);g.strokeStyle='rgba(95,159,196,'+(.95*k).toFixed(2)+')';g.lineWidth=Math.max(10,river.w*.3);g.stroke();
    polyPath(g,river);g.strokeStyle='rgba(255,255,255,'+(.5*k).toFixed(2)+')';g.lineWidth=1;g.setLineDash([4,5]);g.stroke()}
  g.restore()}

/* ================= Winterleben: Schlittschuhläufer auf Seen, Schneemänner vor Häusern ================= */
const skaters=[];
function inView(x,y,m=40){return x>cam.x-m&&y>cam.y-m&&x<cam.x+VW/cam.z+m&&y<cam.y+VH/cam.z+m}
/* Abstand eines Punkts zur offenen Fahrrinne (Fluss-Mittellinie); die Läufer dürfen sie nicht kreuzen */
function rinneAbst(x,y){let m=1e9;if(!river||river.length<2)return m;for(let i=1;i<river.length;i++){const a=river[i-1],b=river[i],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?clamp(((x-a[0])*dx+(y-a[1])*dy)/L,0,1):0;m=Math.min(m,hyp(x-a[0]-t*dx,y-a[1]-t*dy))}return m}
const rinneBreit=()=>Math.max(10,river&&river.w?river.w*.3:10)/2+4;
/* Läufer-Revier: Mittelpunkt im See möglichst weit von der Rinne, Radius so, dass sie die Rinne nie erreichen */
function revier(l){let best=null;const c=Math.cos(l.rot),sn=Math.sin(l.rot);
  for(let i=0;i<14;i++){const u=(Math.random()-.5)*.9,v=(Math.random()-.5)*.9,x=l.x+u*l.rx*c-v*l.ry*sn,y=l.y+u*l.rx*sn+v*l.ry*c,
    rho=Math.min(.34*Math.min(l.rx,l.ry),rinneAbst(x,y)-rinneBreit()-4);if(rho>=14&&(!best||rho>best.rho))best={x,y,rho}}
  return best}
function skateTick(dt){
  const k=iceK();
  if(k<.8){skaters.length=0;return}
  if(skaters.length<Math.min(6,lakes.length*2)&&Math.random()<dt*.2){const l=lakes[(Math.random()*lakes.length)|0];if(l&&!skaters.some(s=>s.l===l&&skaters.filter(q=>q.l===l).length>=2)){
    const rv=revier(l);if(rv)skaters.push({l,rv,ph:Math.random()*6.28,sp:.35+Math.random()*.25,a:Math.random()*6.28,b:1.3+Math.random()*.8,seed:(Math.random()*997)|0,age:['kind','erw','alt','erw'][(Math.random()*4)|0],tr:[]})}}
  for(const s of skaters){s.ph+=dt*s.sp;const R=s.rv,px=ph=>[R.x+Math.cos(ph)*R.rho,R.y+Math.sin(ph*s.b+s.a)*R.rho*.8];
    [s.x,s.y]=px(s.ph);const q2=px(s.ph+.05);s.ang=Math.atan2(q2[1]-s.y,q2[0]-s.x);
    s.tr.push([s.x,s.y]);if(s.tr.length>40)s.tr.shift()}
  for(let i=skaters.length-1;i>=0;i--)if(rinneAbst(skaters[i].x,skaters[i].y)<rinneBreit())skaters.splice(i,1)} // Sicherung: nie in der offenen Rinne
function smPos(b){if(b._sm!==undefined)return b._sm;b._sm=null;
  if(b.t!=='R'||((b.id*2654435761)>>>0)%5)return null;
  const bx=boxOf(b),c=Math.cos(bx.rot),s=Math.sin(bx.rot),out=bx.d/2+7,x=bx.x-s*out+c*bx.w*.3,y=bx.y+c*out+s*bx.w*.3;
  for(const e of edges)if(nearestOn(e.pts,e.cum,x,y).d<HW[e.lv]+9)return null;
  for(const o of blds)if(o!==b&&Math.abs(o.x-x)<30&&Math.abs(o.y-y)<30&&hyp(o.x-x,o.y-y)<(sz(o)[0]/2+4))return null;
  return b._sm=[x,y,((b.id*7919)>>>0)%100/100]}
function drawWinter(g){const k=SNOWD();if(!A||k<.05)return;
  const ik=iceK();drawLichter(g,false);
  if(ik>.8)for(const s of skaters){if(!inView(s.x,s.y))continue;
    g.save();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.7;g.beginPath();s.tr.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
    g.translate(s.x,s.y);g.rotate(s.ang);g.scale(1.4,1.4);try{A.human(g,A.humanSpec(s.seed,s.age),{a:0,t:now,step:now*2,swing:.4,lean:.3})}catch(e){}g.restore()}
  if(k>.45){const gr=Math.min(1,(k-.4)*2.5);
    for(const b of blds){if(!inView(b.x,b.y,60))continue;const p=smPos(b);if(!p)continue;g.save();g.translate(p[0],p[1]);g.scale((.9+p[2]*.4)*gr*1.4,(.9+p[2]*.4)*gr*1.4);try{A.snowman(g,0)}catch(e){}g.restore()}}}

/* ================= Lichterketten am Dachrand (Winter) =================
   Tags eine dünne Schnur mit matten Kügelchen, abends (A.DAY.lightsOn) leuchten sie und funkeln leicht. */
const LK_COLS=['#ff5a4d','#ffd23f','#5ad17a','#4da6ff','#ff8fd0'];
function lkHas(b){return(b.t==='R'||b.t==='C')&&!b.cons&&((b.id*40503)>>>0)%3===0}
function drawLichter(g,glow){const k=SNOWD();if(!A||k<.5)return;const on=glow?(A.DAY&&A.DAY.lightsOn)||0:0;if(glow&&on<.02)return;
  const x0=cam.x-40,y0=cam.y-40,x1=cam.x+VW/cam.z+40,y1=cam.y+VH/cam.z+40,gr=Math.min(1,(k-.45)*3);
  for(const b of blds){if(!lkHas(b)||b.x<x0||b.x>x1||b.y<y0||b.y>y1)continue;
    const bx=boxOf(b),c=Math.cos(bx.rot),s=Math.sin(bx.rot),N=Math.max(4,Math.round(bx.w/5)),pts=[];
    for(let i=0;i<=N;i++){const u=-bx.w/2+bx.w*i/N,v=-bx.d/2-.5+(i%2?1.2:0);pts.push([bx.x+u*c-v*s,bx.y+u*s+v*c])}
    if(!glow){g.save();g.globalAlpha=gr;g.strokeStyle='rgba(40,40,40,.6)';g.lineWidth=.4;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
      pts.forEach((p,i)=>{g.fillStyle=LK_COLS[(i+b.id)%5];g.globalAlpha=gr*.75;g.beginPath();g.arc(p[0],p[1],.8,0,7);g.fill()});g.restore();continue}
    g.save();g.globalCompositeOperation='lighter';
    pts.forEach((p,i)=>{const tw=.75+.25*Math.sin(now*3+i*1.7+b.id),col=LK_COLS[(i+b.id)%5];
      g.globalAlpha=on*gr*.3*tw;g.fillStyle=col;g.beginPath();g.arc(p[0],p[1],2.8,0,7);g.fill();
      g.globalAlpha=on*gr*tw;g.beginPath();g.arc(p[0],p[1],.9,0,7);g.fill()});g.restore()}}
