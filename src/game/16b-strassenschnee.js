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
