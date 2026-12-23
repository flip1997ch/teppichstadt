/* ================= Zeichnen ================= */
let swCache={sig:'',m:new Map()};
function drawRoadsArt(g){
  if(A.sidewalks){const sig=blds.length+':'+EM.size+':'+lastSig;if(swCache.sig!==sig){swCache={sig,m:new Map()}}const sw=[];
    for(const e of edges){if(e.lv<2)continue;const ck=e.id+':'+e.lv+':'+Math.round(e.len);let on=swCache.m.get(ck);
      if(on===undefined){const m=at(e.pts,e.cum,e.len/2),lim=e.len/2+60;let n=0;for(const b of blds){if(!'RCIBKEATPGM'.includes(b.t)||Math.abs(b.x-m[0])>lim||Math.abs(b.y-m[1])>lim)continue;if(nearestOn(e.pts,e.cum,b.x,b.y).d<50&&++n>=2)break}on=n>=2;swCache.m.set(ck,on)}
      if(on)sw.push({lv:e.lv,pts:e.pts})}if(sw.length)A.sidewalks(g,sw)}
  if(A.ringWalk)for(const n of nodes)if(n.k==='R')A.ringWalk(g,n.x,n.y,ringLv(n),RR(n));
  if(A.roadside){const rs=[];for(const e of edges)rs.push({id:e.id,lv:e.lv,pts:e.pts});
    A.roadside(g,rs,(x,y)=>{for(const b of blds)if(Math.abs(b.x-x)<30&&Math.abs(b.y-y)<30)return true;for(const n of nodes)if(Math.abs(n.x-x)<26&&Math.abs(n.y-y)<26)return true;return false})}
  g.save();g.lineCap='round';g.lineJoin='round';
  for(const lv of [1,2,3])for(const e of edges)if(e.lv===lv){const R=A.ROAD[lv];polyPath(g,e.pts);g.strokeStyle=R.edge;g.lineWidth=R.w+R.ew*2;g.stroke()}
  for(const lv of [1,2,3])for(const e of edges)if(e.lv===lv){const R=A.ROAD[lv];polyPath(g,e.pts);g.strokeStyle=R.body;g.lineWidth=R.w;g.stroke()}
  g.lineCap='butt';
  const big=id=>(adj.get(id)||[]).length>=3,trm=(id,x)=>{const n=NM.get(id);return n&&n.k==='R'?RR(n)+HW[ringLv(n)]+2:big(id)?HW[3]+x:0};
  for(const e of edges){const p=trimmed(e,trm(e.a,4),trm(e.b,4));if(p.length<2)continue;
    for(const ln of A.ROAD[e.lv].lines){polyPath(g,A.offset(p,ln.off));g.setLineDash(ln.dash||[]);g.strokeStyle=ln.col;g.lineWidth=ln.lw;g.stroke()}g.setLineDash([])}
  g.restore();
  if(A.roadwear){const rw=[];for(const e of edges)if(e.lv===1)rw.push({id:e.id,lv:e.lv,pts:trimmed(e,trm(e.a,8),trm(e.b,8))});A.roadwear(g,rw)}
  for(const n of nodes){const es=adj.get(n.id)||[];if(n.k==='R'){let m=1;for(const e of es)m=Math.max(m,e.lv);A.roundabout(g,n.x,n.y,Math.max(2,m),RR(n));
    for(const e of es){if(e.lv<2||e.len<RFOOT(n)+12)continue;const s=e.a===n.id?RFOOT(n)-3:e.len-RFOOT(n)+3,r=at(e.pts,e.cum,s);A.zebra(g,r[0],r[1],Math.atan2(r[3],r[2]),e.lv)}continue}
    if(es.length<3)continue;
    for(const e of es){if(e.lv<2||e.len<30)continue;const s=e.a===n.id?HW[3]+2:e.len-HW[3]-2,r=at(e.pts,e.cum,s);A.zebra(g,r[0],r[1],Math.atan2(r[3],r[2]),e.lv);
      if(n.k==='L'){const s2=e.a===n.id?HW[3]+8:e.len-HW[3]-8,q=at(e.pts,e.cum,s2),dir=e.a===n.id?-1:1;A.stopLine(g,q[0],q[1],Math.atan2(q[3]*dir,q[2]*dir),e.lv)}}}
}
/* Strassen (ab Stufe 2), deren Gehweg-Rand (HW+10) ins Gebäude reicht; je Gebäude zwischengespeichert */
function swOver(b){const k=b.x+','+b.y+','+lastSig+','+(b.poly?b.poly.length:0);if(b._swk===k)return b._swl;
  const pts=[];if(b.poly){const P=b.poly;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],n=Math.max(1,Math.ceil(hyp(c[0]-a[0],c[1]-a[1])/8));for(let j=0;j<n;j++)pts.push([a[0]+(c[0]-a[0])*j/n,a[1]+(c[1]-a[1])*j/n])}}
  else{const bx=boxOf(b),c=Math.cos(bx.rot),s=Math.sin(bx.rot);for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1],[0,-1],[0,1],[-1,0],[1,0]])pts.push([bx.x+u*bx.w/2*c-v*bx.d/2*s,bx.y+u*bx.w/2*s+v*bx.d/2*c])}
  const out=[];for(const e of edges){if(e.lv<2)continue;const lim=HW[e.lv]+10.3;for(const [x,y] of pts)if(nearestOn(e.pts,e.cum,x,y).d<lim){out.push(e);break}}
  b._swk=k;b._swl=out;return out}
function polyPath(g,pts){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let k=1;k<pts.length;k++)g.lineTo(pts[k][0],pts[k][1])}
function offsetPts(pts,o){const out=[];for(let k=0;k<pts.length;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(pts.length-1,k+1)],L=hyp(b[0]-a[0],b[1]-a[1])||1;out.push([pts[k][0]-(b[1]-a[1])/L*o,pts[k][1]+(b[0]-a[0])/L*o])}return out}
function trimmed(e,cutA,cutB){const out=[];for(let k=0;k<e.pts.length;k++)if(e.cum[k]>=cutA&&e.cum[k]<=e.len-cutB)out.push(e.pts[k]);return out}
let bridgeSegs=[],supT=0;
function drawRoads(g){
  if(A){const segs=[];for(const e of edges){let run=[],land=[];const fl=(arr,br)=>{if(arr.length>1)segs.push({lv:e.lv,pts:arr,bridge:br})};
      let cur=null,w=null;for(const p of e.pts){const iw=isWater(p[0],p[1],14);if(w===null||iw!==w){if(cur)fl(cur.concat([p]),w);cur=[p];w=iw}else cur.push(p)}fl(cur,w);}
    const bridges=segs.filter(s=>s.bridge);bridgeSegs=bridges;A.strokeRoads(g,bridges);
    drawRoadsArt(g);roadSnow(g);return}
  g.lineCap='round';g.lineJoin='round';
  const R=(A&&A.ROAD)||null;
  // Brückenunterbau
  for(const e of edges){let run=[];const flush=()=>{if(run.length>1){polyPath(g,run);g.strokeStyle='#7a5230';g.lineWidth=HW[e.lv]*2+8;g.stroke();g.strokeStyle='#a87a4a';g.lineWidth=HW[e.lv]*2+5;g.stroke()}run=[]};
    for(const p of e.pts){if(isWater(p[0],p[1],6))run.push(p);else flush()}flush()}
  for(const lv of [1,2,3]){for(const e of edges)if(e.lv===lv){polyPath(g,e.pts);g.strokeStyle=R?R[lv].edge:lv===1?'#b8935a':'#3d4046';g.lineWidth=HW[lv]*2+(lv===1?1:3);g.stroke()}}
  for(const lv of [1,2,3]){for(const e of edges)if(e.lv===lv){polyPath(g,e.pts);g.strokeStyle=R?R[lv].body:lv===1?'#d6b37a':lv===2?'#6b6f75':'#4a4d53';g.lineWidth=HW[lv]*2;g.stroke()}}
  for(const e of edges){
    const big=id=>(adj.get(id)||[]).length>=3,ca=big(e.a)?HW[3]+4:0,cb=big(e.b)?HW[3]+4:0,p=trimmed(e,ca,cb);if(p.length<2)continue;
    g.lineCap='butt';
    if(e.lv===1){g.strokeStyle='#c09a60';g.lineWidth=1.6;for(const o of [-3,3]){polyPath(g,offsetPts(p,o));g.stroke()}}
    else if(e.lv===2){g.strokeStyle='#ffffffd0';g.lineWidth=1.6;g.setLineDash([5,6]);polyPath(g,p);g.stroke();g.setLineDash([])}
    else{g.strokeStyle='#ffffffe0';g.lineWidth=1.3;for(const o of [-1.5,1.5]){polyPath(g,offsetPts(p,o));g.stroke()}
      g.setLineDash([5,6]);g.strokeStyle='#ffffff99';for(const o of [-7.5,7.5]){polyPath(g,offsetPts(p,o));g.stroke()}g.setLineDash([])}
    g.lineCap='round';
  }
  // Zebrastreifen an Kreuzungen
  for(const n of nodes){const es=adj.get(n.id)||[];if(es.length<3)continue;
    for(const e of es){if(e.lv<2||e.len<30)continue;const s=e.a===n.id?HW[3]+2:e.len-HW[3]-2,r=at(e.pts,e.cum,s);
      g.save();g.translate(r[0],r[1]);g.rotate(Math.atan2(r[3],r[2]));g.fillStyle='#ffffffcc';for(let k=-HW[e.lv]+2;k<HW[e.lv]-2;k+=4)g.fillRect(-2.5,k,5,2);g.restore()}}
}
/* Baum-Sprites: pro Grösse (0.5 px) und Variante (16) einmal gezeichnet, Cache wird bei Jahreszeitwechsel geleert */
const treeSpr=new Map(),TSP=3;
const PC={spr:0,sprMs:0,sprS:0,sprSMs:0,bake:0,bakeMs:0,sync:0,syncMs:0};window.__pc=PC;
function treeSprite(r,sd){const rr=Math.round(r*2)/2,k=rr+'|'+sd;let c=treeSpr.get(k);if(c)return c;const q0=performance.now();PC.spr++;
  const h=Math.ceil(rr*1.35+7);c=document.createElement('canvas');c.width=c.height=Math.ceil(2*h*TSP);const g=c.getContext('2d');g.setTransform(TSP,0,0,TSP,h*TSP,h*TSP);
  try{A.tree(g,rr,sd,0)}catch(e){}c.h=h;treeSpr.set(k,c);PC.sprMs+=performance.now()-q0;return c}
/* Wald-Kacheln: Bäume pro 256er-Kachel einmal in SS gebacken (gleiche Pixel wie Einzelzeichnung), nur Kacheln mit geänderten Bäumen werden neu gebacken */
const FT=256;let fTiles=new Map(),fArr=null,fLen=-1,fSS=0;
function fSync(){if(fSS!==SS){fTiles.clear();fSS=SS;fArr=null}if(trees===fArr&&trees.length===fLen)return;const q0=performance.now();PC.sync++;try{fSync2()}finally{PC.syncMs+=performance.now()-q0}}
function fSync2(){fArr=trees;fLen=trees.length;
  const nb=new Map();for(const t of trees){const p=t.r*1.35+8,i0=Math.floor((t.x-p)/FT),i1=Math.floor((t.x+p)/FT),j0=Math.floor((t.y-p)/FT),j1=Math.floor((t.y+p)/FT);
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i+','+j;let L=nb.get(k);if(!L)nb.set(k,L=[]);L.push(t)}}
  for(const k of [...fTiles.keys()])if(!nb.has(k))fTiles.delete(k);
  for(const [k,L] of nb){const o=fTiles.get(k);if(o&&o.list.length===L.length&&o.list.every((t,q)=>t===L[q]))continue;
    const [i,j]=k.split(',').map(Number),X0=Math.round(SS*i*FT),Y0=Math.round(SS*j*FT),X1=Math.round(SS*(i+1)*FT),Y1=Math.round(SS*(j+1)*FT);
    // Anzeige-Canvas (c) bleibt bis zum fertigen Neubacken stehen; gebacken wird in b, dann getauscht (keine Löcher im Wald)
    const ok=o&&o.c&&o.c.width===X1-X0&&o.c.height===Y1-Y0;
    fTiles.set(k,{list:L,c:ok?o.c:null,b:ok?o.b:null,X0,Y0,W:X1-X0,H:Y1-Y0,x0:i*FT,y0:j*FT,x1:(i+1)*FT,y1:(j+1)*FT,k:0,done:false})}}
function forestClear(){for(const T of fTiles.values()){T.k=0;T.done=false}}
function fBake(T,until){const q0=performance.now();PC.bake++;try{return fBake2(T,until)}finally{PC.bakeMs+=performance.now()-q0}}
function fBake2(T,until){if(!T.b){T.b=document.createElement('canvas');T.b.width=T.W;T.b.height=T.H}const g=T.b.getContext('2d');if(T.k===0){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,T.b.width,T.b.height)}
  while(T.k<T.list.length){const t=T.list[T.k++],c=treeSpriteS(t.r,t.n*97+((t.x|0)%16));g.drawImage(c,Math.round(SS*t.x)-T.X0-c.hp,Math.round(SS*t.y)-T.Y0-c.hp);if(performance.now()>until)return false}
  const old=T.c;T.c=T.b;T.b=old;T.done=true;return true}
/* 1:1-Sprites in Zielauflösung SS für die statische Ebene (keine Skalierung beim Kopieren) */
const treeSprS=new Map();let treeSprSS=0;
function treeSpriteS(r,sd){if(treeSprSS!==SS){treeSprS.clear();treeSprSS=SS}const rr=Math.round(r*2)/2,k=rr+'|'+sd;let c=treeSprS.get(k);if(c)return c;const q0=performance.now();PC.sprS++;
  const h=Math.ceil(rr*1.35+7),hp=Math.ceil(h*SS);c=document.createElement('canvas');c.width=c.height=2*hp;const g=c.getContext('2d');g.setTransform(SS,0,0,SS,hp,hp);
  try{A.tree(g,rr,sd,0)}catch(e){}c.hp=hp;treeSprS.set(k,c);PC.sprSMs+=performance.now()-q0;return c}
function drawTree(g,t){
  if(A){const c=treeSprite(t.r,t.n*97+((t.x|0)%16));g.drawImage(c,t.x-c.h,t.y-c.h,2*c.h,2*c.h);return}
  const pts=t.n===1?[[0,0,t.r]]:t.n===2?[[-5,-4,t.r*.72],[5,4,t.r*.8]]:[[-6,-5,t.r*.62],[6,-3,t.r*.62],[0,6,t.r*.7]];
  for(const [a,b,r] of pts){g.fillStyle='#0002';g.beginPath();g.arc(t.x+a+3,t.y+b+3,r,0,7);g.fill()}
  for(const [a,b,r] of pts){g.fillStyle='#2f8f3a';g.beginPath();g.arc(t.x+a,t.y+b,r,0,7);g.fill();g.fillStyle='#46a84a';g.beginPath();g.arc(t.x+a-r*.3,t.y+b-r*.3,r*.5,0,7);g.fill()}
}
/* Hügel: weiche, aufgenähte Filzlagen; Felsen: graue Filzsteine */
function hillPoly(h,f){const p=[];for(let k=0;k<24;k++){const a=k/24*6.283,w=1+Math.sin(k*1.3+h.ph)*.08+Math.sin(k*2.9+h.ph)*.05,u=Math.cos(a)*h.rx*f*w,v=Math.sin(a)*h.ry*f*w;p.push([h.x+u*Math.cos(h.rot)-v*Math.sin(h.rot),h.y+u*Math.sin(h.rot)+v*Math.cos(h.rot)])}return p}
function blob(g,p){const n=p.length;g.beginPath();const m=i=>[(p[i%n][0]+p[(i+1)%n][0])/2,(p[i%n][1]+p[(i+1)%n][1])/2];let q=m(0);g.moveTo(q[0],q[1]);for(let i=1;i<=n;i++){const c=p[i%n];q=m(i);g.quadraticCurveTo(c[0],c[1],q[0],q[1])}g.closePath()}
function drawHills(g){
  const L=[['#9dc06c','#bcd88f'],['#accd7a','#c8e29d'],['#bbd98a','#d4eaae']];
  for(const h of hills){g.save();
    blob(g,hillPoly(h,1.03).map(([x,y])=>[x+7,y+9]));g.fillStyle='rgba(50,70,25,.22)';g.fill();
    L.forEach(([c,st],i)=>{const p=hillPoly(h,1-i*.3);if(i)p.forEach(q=>{q[0]-=i*4;q[1]-=i*5});blob(g,p);g.fillStyle=c;g.fill();
      g.setLineDash([4,3]);g.strokeStyle=st;g.lineWidth=1.3;blob(g,p.map(([x,y])=>[h.x-i*4+(x-h.x+i*4)*.94,h.y-i*5+(y-h.y+i*5)*.94]));g.stroke();g.setLineDash([])});
    g.restore()}
}
function drawRocks(g,V){
  for(const k of rocks){if(V&&!V(k.x,k.y,k.r+6))continue;const r=k.r,sq=.75+(k.s%7)/30,rot=(k.s%31)/5;g.save();g.translate(k.x,k.y);
    g.fillStyle='rgba(40,50,30,.25)';g.beginPath();g.ellipse(2.5,3.5,r*1.02,r*sq,rot,0,7);g.fill();
    g.fillStyle='#9c9a90';g.beginPath();g.ellipse(0,0,r,r*sq,rot,0,7);g.fill();
    g.fillStyle='#b9b6aa';g.beginPath();g.ellipse(-r*.18,-r*.2,r*.72,r*sq*.66,rot,0,7);g.fill();
    g.fillStyle='#d0cdc1';g.beginPath();g.ellipse(-r*.35,-r*.38,r*.3,r*sq*.24,rot,0,7);g.fill();
    g.setLineDash([3,2.5]);g.strokeStyle='#7f7d74';g.lineWidth=1;g.beginPath();g.ellipse(0,0,r*.82,r*sq*.8,rot,0,7);g.stroke();g.setLineDash([]);g.restore()}
}
/* Wasser als eine Fläche: erst alle Ufer, dann alles Wasser, dann Details */
function inOther(x,y,self,m){for(const r of rivers)if(r!==self&&x>=r.x0-m&&x<=r.x1+m&&y>=r.y0-m&&y<=r.y1+m&&nearestOn(r,r.cum,x,y).d<r.w/2+m)return true;
  for(const l of lakes)if(l!==self){const dx=x-l.x,dy=y-l.y,u=dx*l.c+dy*l.s,v=-dx*l.s+dy*l.c;if((u/(l.rx+m))**2+(v/(l.ry+m))**2<1)return true}return false}
function runs(pts,keep){const out=[];let cur=[];for(const p of pts){if(keep(p))cur.push(p);else{if(cur.length>1)out.push(cur);cur=[]}}if(cur.length>1)out.push(cur);return out}
function drawWater(g){
  const P=(A&&A.PAL)||{},bank=P.bank||'#7a9a52',water=P.water||'#5f9fc4',deep=P.waterDeep||'#548fb2',w2=P.water2||'#82b9d6',stitch=P.stitch||'rgba(255,255,255,.35)';
  g.save();g.lineCap='round';g.lineJoin='round';
  for(const r of rivers){polyPath(g,r);g.strokeStyle=bank;g.lineWidth=r.w+8;g.stroke()}
  for(const l of lakes){blob(g,l.poly);g.strokeStyle=bank;g.lineWidth=8;g.stroke()}
  for(const r of rivers){polyPath(g,r);g.strokeStyle=water;g.lineWidth=r.w;g.stroke()}
  for(const l of lakes){blob(g,l.poly);g.fillStyle=water;g.fill()}
  // tiefe Rinne nur im Fluss, läuft im See aus
  for(const r of rivers)for(const s of runs(r,p=>!lakes.some(l=>{const dx=p[0]-l.x,dy=p[1]-l.y,u=dx*l.c+dy*l.s,v=-dx*l.s+dy*l.c;return(u/l.rx)**2+(v/l.ry)**2<1.05}))){polyPath(g,s);g.strokeStyle=deep;g.lineWidth=r.w*.45;g.stroke()}
  for(const l of lakes){g.save();blob(g,l.poly);g.clip();g.globalAlpha=.5;g.strokeStyle=w2;g.lineWidth=5;g.stroke();g.restore()}
  // Nähte entlang der Ufer, unterbrochen wo anderes Wasser anschliesst
  g.setLineDash([4,3]);g.strokeStyle=stitch;g.lineWidth=1.2;
  for(const r of rivers)for(const o of[r.w/2-3,-(r.w/2-3)])for(const s of runs(offsetPts(r,o),p=>!inOther(p[0],p[1],r,4))){polyPath(g,s);g.stroke()}
  for(const l of lakes){const q=l.poly.map(([x,y])=>[l.x+(x-l.x)*.86,l.y+(y-l.y)*.86]);q.push(q[0]);for(const s of runs(q,p=>!inOther(p[0],p[1],l,6))){polyPath(g,s);g.stroke()}}
  g.setLineDash([6,9]);g.strokeStyle=w2;g.lineWidth=1.6;
  for(const r of rivers)for(const s of runs(r,p=>!inOther(p[0],p[1],r,-r.w*.2))){polyPath(g,s);g.stroke()}
  g.setLineDash([]);iceDraw(g);
  g.restore()}
/* Boden in Kacheln (gleiche Kacheln für Voll- und Hintergrundzeichnung) */
const GT=128;
function groundTiles(){const t=[];let i=0;for(let y=0;y<HH;y+=GT)for(let x=0;x<WW;x+=GT)t.push({x,y,w:Math.min(GT,WW-x),h:Math.min(GT,HH-y),i:i++});return t}
function groundTile(g,T){g.save();g.setTransform(TS,0,0,TS,0,0);g.beginPath();g.rect(T.x,T.y,T.w,T.h);g.clip();g.translate(T.x,T.y);A.ground(g,T.w,T.h,((G.seed||7)%997)*31+T.i);g.restore()}
/* Jahreszeiten-Übergang: neue Ebene im Hintergrund kachelweise zeichnen (max ~8 ms pro Frame), dann tauschen und überblenden */
function seasonRebake(){if(!A||terrDirty||dirty||!st.width){terrDirty=true;dirty=true;return}
  sJob={ph:0,i:0,gt:groundTiles(),pend:[]}}
function sJobBody(){const J=sJob;J.ph=2;J.i=0;J.fd=false;J.bs=0;J.sw=false;J.sk=null}
function sJobStep(){const J=sJob;if(!J)return;if(terrDirty){sJob=null;return}if(window.__sjDbg)try{sx.getImageData(0,0,1,1);sx2.getImageData(0,0,1,1);tx2.getImageData(0,0,1,1)}catch(e){}
  const t0=performance.now(),ph0=J.ph,i0=J.i,pc0=pcSnap(),sub=J.ph===2?(J.fd?(J.sw?'streifen'+J.bs:'sprites'):'wald'):'';try{sJobStep2(J,t0)}finally{if(window.__sjDbg)try{sx2.getImageData(0,0,1,1);tx2.getImageData(0,0,1,1)}catch(e){}const d=performance.now()-t0;if(d>30){(window.__sjLog||(window.__sjLog=[])).push({ms:Math.round(d),ph:ph0,sub,i:i0,ph1:sJob?sJob.ph:'end',pc:pcDiff(pc0)});if(window.__sjLog.length>50)window.__sjLog.shift()}}}
function sJobStep2(J,t0){let cnt=0; // Obergrenze pro Frame: das 8-ms-Budget misst nur das Absetzen der Befehle, gerastert wird später gesammelt

  do{
    if(J.ph===0){if(J.i===0){if(tc2.width!==tc.width||tc2.height!==tc.height){tc2.width=tc.width;tc2.height=tc.height}}
      {const T=J.gt[J.i];tx2.setTransform(1,0,0,1,0,0);tx2.clearRect(Math.floor(T.x*TS),Math.floor(T.y*TS),Math.ceil(T.w*TS)+1,Math.ceil(T.h*TS)+1)} // pro Kachel leeren statt Vollbild
      groundTile(tx2,J.gt[J.i++]);if(J.i>=J.gt.length){J.ph=1;J.i=0}}
    else if(J.ph===1){tx2.setTransform(TS,0,0,TS,0,0);drawWater(tx2);sJobBody();return}
    else if(J.ph===2&&!J.fd){if(A){fSync();let all=true;for(const T of fTiles.values())if(!T.done){all=false;if(!fBake(T,t0+8))return}if(!all)continue}J.fd=true}
    else if(J.ph===2&&!J.sw){if(A){if(!J.sk){const m=new Map;for(const t of trees){const sd=t.n*97+((t.x|0)%16);m.set(Math.round(t.r*2)/2+'|'+sd,[t.r,sd])}J.sk=[...m.values()];J.si=0}
      while(J.si<J.sk.length){const [r,sd]=J.sk[J.si++];treeSprite(r,sd);treeSpriteS(r,sd);if(performance.now()-t0>8)return}}J.sw=true}
    else if(J.ph===2){if(st2.width!==st.width||st2.height!==st.height){st2.width=st.width;st2.height=st.height}
      const N=32,k=J.bs||0,y0=Math.floor(st2.height*k/N),y1=Math.floor(st2.height*(k+1)/N),ty0=tc2.height*y0/st2.height,ty1=tc2.height*y1/st2.height;
      sx2.setTransform(1,0,0,1,0,0);sx2.clearRect(0,y0,st2.width,y1-y0);sx2.drawImage(tc2,0,ty0,tc2.width,ty1-ty0,0,y0,st2.width,y1-y0);
      J.bs=k+1;if(J.bs>=N){J.bs=0;J.ph=3;J.i=0;J.q=[];for(const T of J.gt)for(let qy=0;qy<T.h;qy+=64)for(let qx=0;qx<T.w;qx+=64)J.q.push({x:T.x+qx,y:T.y+qy,w:Math.min(64,T.w-qx),h:Math.min(64,T.h-qy)})}}
    else{if(A){fSync();for(const F of fTiles.values())if(!F.done&&!fBake(F,t0+8))return}
      const T=J.q[J.i++],bs=bridgeSegs;incrOne(sx2,{x0:T.x,y0:T.y,x1:T.x+T.w,y1:T.y+T.h},()=>sx2.setTransform(SS,0,0,SS,0,0),tc2);bridgeSegs=bs;
      if(J.i>=J.q.length){[st,st2]=[st2,st];[sx,sx2]=[sx2,sx];[tc,tc2]=[tc2,tc];[tx,tx2]=[tx2,tx];sJob=null;fadeT=performance.now();svOK=false;dRects.push(...J.pend);return}}
  }while(performance.now()-t0<8&&++cnt<(J.ph===0?2:J.ph===3?3:J.ph===2&&J.sw?1:99))}
/* Boden nur im Umkreis neu zeichnen (z. B. Stein entfernt), statt die ganze Karte */
function terrLocal(x,y,r){if(!A||sJob||terrDirty){terrDirty=dirty=true;return}const x0=Math.max(0,Math.floor(x-r)),y0=Math.max(0,Math.floor(y-r)),x1=Math.min(WW,Math.ceil(x+r)),y1=Math.min(HH,Math.ceil(y+r));
  const g=tx;g.save();g.setTransform(TS,0,0,TS,0,0);g.beginPath();g.rect(x0,y0,x1-x0,y1-y0);g.clip();g.clearRect(x0,y0,x1-x0,y1-y0);
  for(const T of groundTiles())if(T.x<x1&&T.x+T.w>x0&&T.y<y1&&T.y+T.h>y0)groundTile(g,T);drawWater(g);g.restore();markR(x,y,r+4)}
function drawTerrain(){
  const g=tx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,tc.width,tc.height);g.setTransform(TS,0,0,TS,0,0);
  if(A){for(const T of groundTiles())groundTile(g,T);drawWater(g)}
  else{
  g.fillStyle='#8bc567';g.fillRect(0,0,WW,HH);
  for(const [x,y,r,l] of tnoise){g.fillStyle=l?'#95cd72':'#82bd5f';g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  // Wasser
  g.lineCap='round';g.lineJoin='round';for(const r of rivers){polyPath(g,r);g.strokeStyle='#d8c690';g.lineWidth=r.w+8;g.stroke();g.strokeStyle='#5aaee0';g.lineWidth=r.w;g.stroke()}
  for(const l of lakes){g.fillStyle='#5aaee0';polyPath(g,l.poly);g.closePath();g.fill()}
  }
  terrDirty=false;
}
/* ganze Welt vorzeichnen (st), bei starkem Zoom zusätzlich scharfer Ausschnitt (sv) */
let dRects=[],lastSig='';
function markR(x,y,r){dRects.push({x0:x-r,y0:y-r,x1:x+r,y1:y+r})}
function markB(b){let r;if(b.t==='D'){r=Math.max(...sz(b))+river.w/2+20}else if(b.t==='X'){r=hyp(b.w||60,b.d||36)/2+12}else{const [w,d]=sz(b);r=hyp(w,d)/2+12}
  const R={x0:b.x-r,y0:b.y-r,x1:b.x+r,y1:b.y+r};if(b.acc){R.x0=Math.min(R.x0,b.acc.x-8);R.y0=Math.min(R.y0,b.acc.y-8);R.x1=Math.max(R.x1,b.acc.x+8);R.y1=Math.max(R.y1,b.acc.y+8)}dRects.push(R)}
function incrOne(g,R0,xf,src,k=SS,ox=0,oy=0){src=src||tc;// Rechteck auf ganze Gerätepixel runden, sonst bleiben an den Clip-Kanten feine Linien
  const R={x0:(Math.floor(R0.x0*k+ox)-ox)/k,y0:(Math.floor(R0.y0*k+oy)-oy)/k,x1:(Math.ceil(R0.x1*k+ox)-ox)/k,y1:(Math.ceil(R0.y1*k+oy)-oy)/k},W=R.x1-R.x0,H=R.y1-R.y0;g.save();xf();g.beginPath();g.rect(R.x0,R.y0,W,H);g.clip();g.clearRect(R.x0,R.y0,W,H);
  g.drawImage(src,R.x0*TS,R.y0*TS,W*TS,H*TS,R.x0,R.y0,W,H);staticBody(g,R);g.restore()}
function drawIncr(){if(terrDirty||dRects.length>16){drawStatic();return}const bs=bridgeSegs;
  for(const r of dRects){const R={x0:Math.max(0,Math.floor(r.x0)),y0:Math.max(0,Math.floor(r.y0)),x1:Math.min(WW,Math.ceil(r.x1)),y1:Math.min(HH,Math.ceil(r.y1))};if(R.x1<=R.x0||R.y1<=R.y0)continue;
    incrOne(sx,R,()=>sx.setTransform(SS,0,0,SS,0,0));if(svOK){const k=dpr*camR.z;incrOne(svx,R,()=>{svx.setTransform(1,0,0,1,0,0);camXf(svx,camR)},tc,k,-camR.x*k,-camR.y*k)}}
  bridgeSegs=bs}
function drawStatic(){if(terrDirty)drawTerrain();sx.setTransform(1,0,0,1,0,0);sx.clearRect(0,0,st.width,st.height);sx.drawImage(tc,0,0,st.width,st.height);sx.setTransform(SS,0,0,SS,0,0);staticBody(sx);svOK=false}
function drawSharp(){if(terrDirty)drawTerrain();camR.z=cam.z;camR.x=cam.x;camR.y=cam.y;svx.setTransform(1,0,0,1,0,0);svx.clearRect(0,0,sv.width,sv.height);camXf(svx,camR);svx.drawImage(tc,0,0,WW,HH);const vz=Math.max(cam.z,1e-3);staticBody(svx,{x0:cam.x-40,y0:cam.y-40,x1:cam.x+VW/vz+40,y1:cam.y+VH/vz+40});svOK=true}
function staticBody(g,R){
  const V=R?(x,y,r)=>x+r>R.x0&&x-r<R.x1&&y+r>R.y0&&y-r<R.y1:()=>true,allE=edges,allN=nodes;
  if(R){edges=edges.filter(e=>e.pts.some(p=>V(p[0],p[1],HW[3]+30)));nodes=nodes.filter(n=>V(n.x,n.y,80))}
  try{staticInner(g,R,V)}finally{edges=allE;nodes=allN}}
const pcSnap=()=>({...PC}),pcDiff=(a)=>{const o={};for(const k in PC){const d=PC[k]-a[k];if(d)o[k]=Math.round(d*10)/10}return o};
/* Schienen pro Kachel nur im Ausschnitt (plus Nachbarpunkt), statt die ganze Strecke zu zeichnen */
function railClip(segs,V){const out=[];for(const q of segs){let run=null;const P=q.pts;
  for(let k=0;k<P.length;k++){const inn=V(P[k][0],P[k][1],60);if(inn){if(!run){run=[];if(k>0)run.push(P[k-1])}run.push(P[k])}else if(run){run.push(P[k]);if(run.length>=2)out.push({...q,pts:run});run=null}}
  if(run&&run.length>=2)out.push({...q,pts:run})}return out}
function staticInner(g,R,V){const DBG=window.__sjDbg&&R,pc0=DBG?pcSnap():null,tt=DBG?[performance.now()]:null,mk=k=>{if(DBG){try{g.getImageData(0,0,1,1)}catch(e){}tt.push(k,performance.now())}};if(DBG)try{g.getImageData(0,0,1,1);tt[0]=performance.now()}catch(e){}
  drawRocks(g,V); // Steine vektoriell in jeder Auflösung (nicht im Boden-Bitmap, das beim Zoomen unscharf würde)
  if(A){for(const f of fields)if(V(f.x,f.y,f.rad?f.rad+6:Math.max(f.w,f.h)*.75)){if(f.weide&&f.poly)A.pasture(g,fieldDrawPoly(f));else if(f.poly)A.field(g,fieldDrawPoly(f),f.c,(f.x*7|0),f.a);else A.fieldRect(g,f.x,f.y,f.w,f.h,f.a,f.c,(f.x*7|0))}} // Klammern: sonst gehörte das else zum inneren if (alte Felder wurden übermalt -> Flackern)
  else{
  for(const f of fields){if(f.poly){g.fillStyle=CROP[f.c];g.beginPath();f.poly.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill();continue}g.save();g.translate(f.x,f.y);g.rotate(f.a);g.fillStyle='#0001';g.fillRect(-f.w/2+2,-f.h/2+2,f.w,f.h);g.fillStyle='#b98d58';g.beginPath();g.roundRect(-f.w/2,-f.h/2,f.w,f.h,3);g.fill();
    g.fillStyle=CROP[f.c];for(let k=-f.h/2+3;k<f.h/2-2;k+=6)g.fillRect(-f.w/2+2,k,f.w-4,3);g.restore()}
  }
mk('felder');  // Schienen
  if(rails&&A)try{const sg=R?railClip(rails.segs||[{pts:rails.pts}],V):(rails.segs||[{pts:rails.pts}]);if(sg.length)A.strokeRails(g,sg,{poles:true})}catch(err){if(!window.__rlErr){window.__rlErr=1;console.warn('rails',err,JSON.stringify((rails.segs||[]).map(q=>[q.bridge,q.pts.length])))}}
  else if(rails){g.lineCap='butt';const sl=offsetPts(rails.pts,0);polyPath(g,sl);g.strokeStyle='#8b6a4a';g.lineWidth=14;g.setLineDash([3,4]);g.stroke();g.setLineDash([]);
    for(const o of [-4,4]){polyPath(g,offsetPts(rails.pts,o));g.strokeStyle='#5b616b';g.lineWidth=2;g.stroke()}g.lineCap='round'}
mk('schienen');  drawRoads(g);mk('strassen');
  if(rails&&rails.xs)for(const x of rails.xs){if(!V(x.x,x.y,40))continue;if(A){if(x.lv>=3&&A.underpass)A.underpass(g,x.x,x.y,x.a,x.lv);else A.crossing(g,x.x,x.y,x.a,x.lv,{closed:0});continue}
    g.save();g.translate(x.x,x.y);g.rotate(x.a);g.fillStyle='#5b616b';g.fillRect(-HW[x.lv]-2,-5,HW[x.lv]*2+4,2);g.fillRect(-HW[x.lv]-2,3,HW[x.lv]*2+4,2);g.restore()}
mk('uebergaenge');  // Zufahrten
  g.lineCap='round';
  /* Zufahrt nur für grosse Gebäude und nur bis zum Gehweg-Rand (nicht mehr über die Fahrbahn); kleine Häuser stehen direkt am Gehweg */
  for(const b of blds){if(!b.acc||!'FDMS'.includes(b.t)||!V(b.x,b.y,hyp(b.acc.x-b.x,b.acc.y-b.y)+rad(b)+10))continue;const e=EM.get(b.acc.e),dx=b.acc.x-b.x,dy=b.acc.y-b.y,L=hyp(dx,dy),cut=(e?HW[e.lv]+(e.lv>=2?9:2):8);if(L<rad(b)+8||L<=cut)continue;
    const k=(L-cut)/L;g.strokeStyle='#d6b37a';g.lineWidth=7;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x+dx*k,b.y+dy*k);g.stroke()}
mk('zufahrten');  /* Betonstreifen: Lücke zwischen Gehweg-Rand und Hausfront wird grau gepflastert, folgt der Strassenkurve */
  g.fillStyle=g.strokeStyle='#cdc6b4';g.lineJoin='round';g.lineWidth=2;
  for(const b of blds){if(!'RCIBKEATPG'.includes(b.t)||b.poly||!b.acc||!V(b.x,b.y,rad(b)+30))continue;const e=EM.get(b.acc.e);if(!e||e.lv<2)continue;
    const q=nearestOn(e.pts,e.cum,b.x,b.y),[bw,bd]=sz(b),io=HW[e.lv]+10,oo=q.d-bd/2+2;if(oo-io<.8||oo-io>40)continue;
    const p0=at(e.pts,e.cum,q.s),side=Math.sign((b.x-p0[0])*-p0[3]+(b.y-p0[1])*p0[2])||1,hw=bw/2+7,s0=Math.max(0,q.s-hw),s1=Math.min(e.len,q.s+hw),n=Math.max(2,Math.ceil((s1-s0)/4)),A1=[],B1=[];
    for(let k=0;k<=n;k++){const p=at(e.pts,e.cum,s0+(s1-s0)*k/n);A1.push([p[0]-p[3]*io*side,p[1]+p[2]*io*side]);B1.push([p[0]-p[3]*(oo+bd/2)*side,p[1]+p[2]*(oo+bd/2)*side])}
    g.beginPath();A1.forEach((c,i)=>i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]));for(let k=B1.length-1;k>=0;k--)g.lineTo(B1[k][0],B1[k][1]);g.closePath();g.fill();g.stroke()}
  if(A&&A.lots){const mk=byId(G.market);A.lots(g,blds.filter(b=>'RCIBXKEATPG'.includes(b.t)&&!(b.t==='X'&&b.poly)&&V(b.x,b.y,rad(b)+40)).map(b=>{const [w,d]=sz(b);const la=b.a+Math.PI/2,bk=[-Math.sin(la),Math.cos(la)],sd=[Math.cos(la),Math.sin(la)],wet=[-1,0,1].some(u=>isWater(b.x+bk[0]*(d/2+14)+sd[0]*u*w/2,b.y+bk[1]*(d/2+14)+sd[1]*u*w/2,3));return{x:b.x,y:b.y,w,h:d,a:la,wet,kind:mk&&hyp(b.x-mk.x,b.y-mk.y)<200||b.lv>=3?'town':'village',seed:b.seed}}))}
mk('parzellen');  if(A){const m=g.getTransform();if(m.b===0&&m.c===0&&Math.abs(m.a-SS)<1e-3&&Math.abs(m.d-SS)<1e-3){g.setTransform(1,0,0,1,0,0);
      fSync();for(const T of fTiles.values())if(T.x1>(R?R.x0:0)&&T.x0<(R?R.x1:WW)&&T.y1>(R?R.y0:0)&&T.y0<(R?R.y1:HH)){if(!T.done&&(!sJob||!T.c))fBake(T,1e9);if(T.c)g.drawImage(T.c,T.X0+Math.round(m.e),T.Y0+Math.round(m.f))}
      g.setTransform(m)}else{if(DBG)tt.push('baumVektor',1,0);for(const t of trees)if(V(t.x,t.y,t.r+8))drawTree(g,t)}}
  else for(const t of trees)if(V(t.x,t.y,t.r+8))drawTree(g,t);
mk('baeume');  for(const b of blds){if(R&&!V(b.x,b.y,(b.t==='D'?Math.max(...sz(b))+river.w/2:rad(b)/.85)+10))continue;if(now-b.born>.5&&!isSite(b)){const q=DBG?performance.now():0;drawB(g,b,1);if(DBG){const d=performance.now()-q;if(d>5)tt.push(b.t+b.lv+'#'+b.id,d,0)}b.drawn=true}else b.drawn=false}
  /* Gehweg liegt über Häuserkanten/Markt: wo ein Gebäude in den Gehweg ragt, wird der Gehweg (nur dort, ins Gebäude geclippt) darüber gezeichnet */
  if(A&&A.sidewalks)for(const b of blds){if(!'RCIBKEATPGMS'.includes(b.t)||b.cons||!b.drawn||!V(b.x,b.y,(b.poly?(b.pw||200):rad(b))+30))continue;const es=swOver(b);if(!es.length)continue;
    g.save();if(b.poly){polyPath(g,b.poly);g.closePath()}else{const bx=boxOf(b),c=Math.cos(bx.rot),s=Math.sin(bx.rot);g.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v],i)=>{const x=bx.x+u*bx.w/2*c-v*bx.d/2*s,y=bx.y+u*bx.w/2*s+v*bx.d/2*c;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}
    g.clip();for(const e of es)A.sidewalks(g,[{lv:e.lv,pts:e.pts}]);g.restore()}
  mk('gebaeude');if(DBG&&performance.now()-tt[0]>30){const o={R:[R.x0,R.y0],t:{},pc:pcDiff(pc0)};let p=tt[0];for(let k=1;k<tt.length;k+=2){if(tt[k+1]===0||typeof tt[k+1]!=='number'){continue}if(tt[k+2]===0&&false){}}
    for(let k=1;k<tt.length;k+=2){const v=tt[k+1];if(k+2<tt.length&&tt[k+2]===0){o.t[tt[k]]=Math.round(v);k++;continue}o.t[tt[k]]=Math.round(v-p);p=v}
    (window.__siLog||(window.__siLog=[])).push(o);if(window.__siLog.length>40)window.__siLog.shift()}
}
function drawBlock(g,w,d,lv,seed,a,fam){
  if(A&&A.block){A.block(g,w,d,lv,seed,a,fam);return}
  const F=(A&&A.FAM&&fam!=null)?A.FAM[fam%A.FAM.length]:null,base=F&&(F.wall||F[0])||['#d9c7a8','#c9b39a','#b8c2c8','#d6b9a0','#c8c0b0'][seed%5],roof=lv>1?'#5d6670':'#7b858e';
  const sh=lv>1?9:5,sx=Math.cos(-a)*sh*.7+Math.sin(-a)*sh*.7,sy=-Math.sin(-a)*sh*.7+Math.cos(-a)*sh*.7;
  g.fillStyle='rgba(30,40,20,.28)';g.fillRect(-w/2+sx,-d/2+sy,w,d);
  g.fillStyle=typeof base==='string'?base:'#d9c7a8';g.beginPath();g.roundRect(-w/2,-d/2,w,d,2);g.fill();
  const n=Math.max(2,Math.round(w/22));g.fillStyle=roof;for(let k=0;k<n;k++){const x0=-w/2+2+k*(w-4)/n;g.fillRect(x0+1,-d/2+2,(w-4)/n-2,d-4)}
  g.fillStyle='rgba(255,255,255,.18)';for(let k=0;k<n;k++){const x0=-w/2+2+k*(w-4)/n;g.fillRect(x0+1,-d/2+2,(w-4)/n-2,2)}
  if(lv>1){const tw=Math.min(w*.45,34),td=Math.min(d-8,30);g.fillStyle='rgba(30,40,20,.3)';g.fillRect(-tw/2+sx*1.6,-td/2+sy*1.6,tw,td);g.fillStyle='#8a949c';g.fillRect(-tw/2,-td/2,tw,td);g.fillStyle='#a9b2b9';g.fillRect(-tw/2+3,-td/2+3,tw-6,td-6);g.fillStyle='#cfd5da';g.fillRect(-4,-4,8,8)}
  g.setLineDash([3,2]);g.strokeStyle='rgba(255,250,235,.45)';g.lineWidth=1;g.strokeRect(-w/2+1.5,-d/2+1.5,w-3,d-3);g.setLineDash([])}
/* Marktplatz in freier Form: ART.plaza (Visuals), sonst Rückfall: Belag im Polygon + bisherige Markt-Grafik verkleinert in der Mitte */
/* Einrast-Markierung in Bildschirm-Grösse: grün = bestehende Kreuzung, weiss = neue Abzweigung (mit Strich quer zur Strasse) */
function snapMark(sn){const q=snapPt(sn),k=1/cam.z,pu=1+.12*Math.sin(performance.now()/160);ctx.save();ctx.lineWidth=2.2*k;
  ctx.fillStyle='rgba(17,20,23,.35)';ctx.beginPath();ctx.arc(q[0],q[1],11*k*pu,0,7);ctx.fill();
  ctx.strokeStyle=sn.node?'#4ade80':'#ffffff';ctx.beginPath();ctx.arc(q[0],q[1],10*k*pu,0,7);ctx.stroke();
  ctx.fillStyle=sn.node?'#4ade80':'#ffffff';ctx.beginPath();ctx.arc(q[0],q[1],3*k,0,7);ctx.fill();
  if(sn.edge){const r=at(sn.edge.pts,sn.edge.cum,sn.s);ctx.beginPath();ctx.moveTo(q[0]-r[2]*12*k,q[1]-r[3]*12*k);ctx.lineTo(q[0]+r[2]*12*k,q[1]+r[3]*12*k);ctx.stroke()}
  ctx.restore()}
function drawPlaza(g,b,sc){const P=b.poly;
  if(A.plaza){g.save();if(sc!==1){g.translate(b.x,b.y);g.scale(sc,sc);g.translate(-b.x,-b.y)}try{const r=A.plaza(g,P,{lv:b.lv,seed:b.seed,a:b.a,x:b.x,y:b.y}),k=r&&r.fountain?b.lv+':'+r.fountain.map(Math.round).join(','):'';
    if(r&&(!b._pl||b._pl.k!==k)){b._pl={k,fountain:r.fountain,spots:r.spots||[]};freiSig='';crowdSig=''}}catch(e){}g.restore();return}
  g.save();g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  g.fillStyle='rgba(40,50,30,.18)';g.save();g.translate(2,3);g.fill();g.restore();g.fillStyle=b.lv>=2?'#e2d8c2':'#d9c9a4';g.fill();
  g.setLineDash([3,2]);g.strokeStyle='rgba(255,250,235,.6)';g.lineWidth=1;g.stroke();g.setLineDash([]);g.restore();
  const [w0,d0]=A.size?A.size(artT(b),artL(b),b.seed):[72,60],k=Math.min(1,(b.pr||30)*1.8/Math.max(w0,d0))*sc,rot=b.a+Math.PI/2;
  g.save();g.translate(b.x,b.y);g.rotate(rot);g.scale(k,k);A.building(g,artT(b),artL(b),b.seed,rot,b.fam??null);g.restore()}
// Dachfarbe des fertigen Hauses (einmal je Gebäude aus kleinem Probebild gelesen), damit der Rohbau am Schluss nicht umspringt
let roofCv=null;
function roofOf(b,w,d,rot){if(b._rf)return b._rf;let rf={flat:true,col:'#8f9296'};
  try{if(b.t!=='X'&&A&&A.building){const c=roofCv||(roofCv=document.createElement('canvas'));c.width=c.height=64;const g=c.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,64,64);g.save();g.translate(32,32);const k=52/Math.max(w,d,20);g.scale(k,k);g.rotate(rot);A.building(g,artT(b),artL(b),b.seed,rot,b.fam??null);g.restore();
    const px=g.getImageData(26,26,12,12).data,ch=[[],[],[]];for(let i=0;i<px.length;i+=4)if(px[i+3]>200){ch[0].push(px[i]);ch[1].push(px[i+1]);ch[2].push(px[i+2])}
    if(ch[0].length>20){const md=a=>a.sort((x,y)=>x-y)[a.length>>1],r=md(ch[0]),gg=md(ch[1]),bl=md(ch[2]),mx=Math.max(r,gg,bl),mn=Math.min(r,gg,bl),sat=mx?(mx-mn)/mx:0;
      rf={flat:sat<.14,col:'#'+[r,gg,bl].map(v=>v.toString(16).padStart(2,'0')).join('')}}}}catch(e){}
  b._rf=rf;return rf}
function drawB(g,b,sc){
  if(b.t==='K'&&b.kh&&A&&A.churchYard){g.save();if(sc!==1){g.translate(b.x,b.y);g.scale(sc,sc);g.translate(-b.x,-b.y)}try{const [w0,d0]=sz(b);A.churchYard(g,b.kh,{lv:b.lv,seed:b.seed,x:b.x,y:b.y,rot:b.a+Math.PI/2,w:w0,d:d0})}catch(e){}g.restore()}
  const [w,d]=sz(b),lv=b.lv,rot=b.a+Math.PI/2;
  if(A){
    if(b.t==='M'&&b.poly){drawPlaza(g,b,sc);return}
    if(b.t==='X'&&b.poly&&A.blockPoly){g.save();if(sc!==1){g.translate(b.x,b.y);g.scale(sc,sc);g.translate(-b.x,-b.y)}try{brDraw(g,b)}catch(e){}g.restore();return}
    if(b.t==='F'&&b.fu>=2&&A.farmBuild){g.save();g.translate(b.x,b.y);g.rotate(rot);g.scale(sc,sc);A.farmBuild(g,{ups:hofUps(b),seed:b.seed,a:rot,noBlades:true,noAnimals:true});g.restore();return}
    if(b.t==='F'&&b.fu&&A.farmUp){g.save();g.translate(b.x,b.y);g.rotate(rot);g.scale(sc,sc);A.farmUp(g,{ups:hofUps(b),seed:b.seed,a:rot});g.restore();return}
    if(b.t==='D'&&b.lv>=2){const q=nearestOn(river,river.cum,b.x,b.y),pa=Math.atan2(q.y-b.y,q.x-b.x),k=Math.max(0,q.d-river.w/2),bx=b.x+Math.cos(pa)*k,by=b.y+Math.sin(pa)*k;
      g.save();g.translate(bx,by);g.rotate(pa-Math.PI/2);g.scale(sc,sc);A.building(g,'H',b.lv,b.seed,pa-Math.PI/2);g.restore();return}
    if(b.t==='D'){const q=nearestOn(river,river.cum,b.x,b.y),pa=Math.atan2(q.y-b.y,q.x-b.x),bx=b.x+Math.cos(pa)*(d/2),by=b.y+Math.sin(pa)*(d/2);
      g.save();g.translate(bx,by);g.rotate(pa+Math.PI/2);A.pier(g,Math.max(20,q.d-d/2+14),pa+Math.PI/2);g.restore()}
    g.save();g.translate(b.x,b.y);g.rotate(rot);g.scale(sc,sc);if(b.t==='X')drawBlock(g,w,d,b.lv,b.seed,rot,b.fam??null);else A.building(g,artT(b),artL(b),b.seed,rot,b.fam??null);g.restore();return}
  const sh='RCI'.includes(b.t)?[0,3,4,6][lv]:3;
  g.save();g.translate(b.x+sh,b.y+sh);g.rotate(rot);g.scale(sc,sc);g.fillStyle='#0003';g.fillRect(-w/2,-d/2,w,d);g.restore();
  g.save();g.translate(b.x,b.y);g.rotate(rot);g.scale(sc,sc);
  const X=-w/2,Y=-d/2;
  const gable=(c,x,y,W,D)=>{g.fillStyle=c;g.fillRect(x,y,W,D);g.fillStyle='#0002';g.fillRect(x,y+D/2,W,D/2);g.fillStyle='#fff5';g.fillRect(x,y+D/2-.75,W,1.5)};
  if(b.t==='R'){const c=ROOF[b.col];
    if(lv===1){gable(c,X,Y,w,d);g.fillStyle='#7a4a3a';g.fillRect(X+w*.68,Y+2,3.5,3.5)}
    else if(lv===2){gable(c,X,Y,w*.62,d);gable(c,X+w*.55,Y+d*.3,w*.45,d*.7);g.fillStyle='#7a4a3a';g.fillRect(X+3,Y+2,3.5,3.5)}
    else{g.fillStyle='#dcd7cb';g.fillRect(X,Y,w,d);g.fillStyle=c;g.fillRect(X,Y,w,3);g.fillRect(X,Y+d-3,w,3);g.fillRect(X,Y,3,d);g.fillRect(X+w-3,Y,3,d);
      g.fillStyle='#a19c90';g.fillRect(X+6,Y+6,6,5);g.fillRect(X+w-11,Y+d-10,5,5);g.fillStyle='#7cb36a';g.fillRect(X+w-11,Y+6,5,5)}}
  else if(b.t==='C'){g.fillStyle='#f3efe6';g.fillRect(X,Y,w,d);const cols=[['#e04a3a','#fff'],['#2f6fe0','#fff'],['#2fae5a','#fff'],['#ff8a2a','#fff']][b.col%4];
    for(let k=0;k<w;k+=4){g.fillStyle=cols[(k/4)%2];g.fillRect(X+k,Y,Math.min(4,w-k),5)}
    if(lv>=2){g.fillStyle='#9fd3f0';g.fillRect(-4,-1,8,8)}if(lv===3){g.fillStyle='#9fd3f0';g.fillRect(X+4,Y+d-9,5,5);g.fillRect(X+w-9,Y+d-9,5,5)}}
  else if(b.t==='I'){g.fillStyle='#a3a9ae';g.fillRect(X,Y,w,d);g.fillStyle='#868c92';for(let k=3;k<w;k+=6)g.fillRect(X+k,Y,2,d);g.fillStyle='#5a4036';g.beginPath();g.arc(X+w-5,Y+d-5,3+lv/2,0,7);g.fill()}
  else if(b.t==='F'){g.fillStyle='#c9b58c';g.beginPath();g.roundRect(X,Y,w,d,4);g.fill();gable('#b5452f',X+3,Y+3,w*.58,d*.6);
    g.fillStyle='#0003';g.beginPath();g.arc(X+w-7,Y+d-6,6,0,7);g.fill();g.fillStyle='#b9c2c9';g.beginPath();g.arc(X+w-8,Y+d-7,5.5,0,7);g.fill();g.fillStyle='#dfe5e9';g.beginPath();g.arc(X+w-9,Y+d-8,2.2,0,7);g.fill();
    if(lv>1){gable('#6a7f5a',X+w*.62,Y+3,w*.32,d*.4);g.fillStyle='#e6c75e';g.fillRect(X+4,Y+d-9,9,6)}}
  else if(b.t==='D'){g.fillStyle='#d3c4a0';g.fillRect(X,Y,w,d);gable('#56708a',X+3,Y+3,w*.6,d*.7);g.fillStyle='#a5764a';g.fillRect(X+w*.68,Y+3,6,6);g.fillRect(X+w*.68,Y+11,6,6);
    g.fillStyle='#a87a4a';g.fillRect(-7,d/2,14,24);g.fillStyle='#8a5d35';for(let k=d/2+3;k<d/2+24;k+=5)g.fillRect(-7,k,14,1)}
  else if(b.t==='M'){g.fillStyle='#e9e2d0';g.beginPath();g.roundRect(X,Y,w,d,5);g.fill();g.strokeStyle='#d6cdb6';g.lineWidth=1;
    for(let k=X+6;k<w/2;k+=7){g.beginPath();g.moveTo(k,Y+2);g.lineTo(k,Y+d-2);g.moveTo(X+2,k);g.lineTo(X+w-2,k);g.stroke()}
    for(const [c,a,b2] of [['#e04a3a',X+3,Y+3],['#2f6fe0',X+w-12,Y+3],['#f2c230',X+3,Y+d-12],['#2fae5a',X+w-12,Y+d-12]]){g.fillStyle='#0003';g.fillRect(a+1.5,b2+1.5,9,9);g.fillStyle=c;g.fillRect(a,b2,9,9);g.fillStyle='#fff';g.fillRect(a,b2+3.5,9,2)}
    g.fillStyle='#b8b09c';g.beginPath();g.arc(0,0,7,0,7);g.fill();g.fillStyle='#5aaee0';g.beginPath();g.arc(0,0,5,0,7);g.fill();g.fillStyle='#bfe3f7';g.beginPath();g.arc(0,0,1.6,0,7);g.fill()}
  else if(b.t==='S'){g.fillStyle='#d9d4c8';g.fillRect(X,Y,w,d);g.fillStyle='#8a6f9e';g.fillRect(X+3,Y+3,w-6,d-9);g.fillStyle='#fff4';g.fillRect(X+3,Y+3+(d-9)/2-1,w-6,2);
    g.fillStyle='#fff';g.beginPath();g.arc(0,Y+3+(d-9)/2,3,0,7);g.fill();g.fillStyle='#b8b2a4';g.fillRect(X,Y+d-5,w,5)}
  g.restore();
}
/* Traktor mit Anhänger war so gross wie ein Hof (Philipp 16.12.): ganzes Gespann verkleinert */
const TRAKTOR_S=.72;
function drawCar(c){
  const alpha=Math.min(1,c.age/.35);ctx.globalAlpha=alpha;
  if(A&&c.kind==='tractor'&&A.trailer&&A.hitch){const big=c.mult>=2&&(A.hitch('big')||{}).len>0,ht=A.hitch('tractor'),hc=A.hitch(big?'big':'cart'),S=TRAKTOR_S,ax=Math.abs(hc.axle||9)*S,hx=c.dx+Math.cos(c.da)*ht.back*S,hy=c.dy+Math.sin(c.da)*ht.back*S;
    if(!c.ta||hyp(c.ta[0]-hx,c.ta[1]-hy)>ax*3)c.ta=[hx-Math.cos(c.da)*ax,hy-Math.sin(c.da)*ax];
    let vx=hx-c.ta[0],vy=hy-c.ta[1];const L=hyp(vx,vy)||1;c.ta=[hx-vx/L*ax,hy-vy/L*ax];const ta=Math.atan2(vy,vx);
    ctx.save();ctx.translate(hx,hy);ctx.rotate(ta);ctx.scale(S,S);A.trailer(ctx,big?'big':'cart',{cargo:c.cargo||undefined,load:c.cargo?(big?4:3):0,a:ta});ctx.restore();
    ctx.save();ctx.translate(c.dx,c.dy);ctx.rotate(c.da);ctx.scale(S,S);A.vehicle(ctx,'tractor',{trailer:false,wait:c.wait>.6,a:c.da});ctx.restore();ctx.globalAlpha=1;return}
  if(A){ctx.save();ctx.translate(c.dx,c.dy);ctx.rotate(c.da);A.vehicle(ctx,c.v==='velo'?'bike':c.v||c.kind,{col:c.kind==='tractor'||c.v==='van'?undefined:c.col,t:c.age,wait:c.wait>.6,load:c.cargo?3:0,cargo:c.cargo||undefined,a:c.da});ctx.restore();ctx.globalAlpha=1;return}
  ctx.save();ctx.translate(c.dx,c.dy);ctx.rotate(c.da);ctx.fillStyle='#0003';
  if(c.kind==='tractor'){ctx.fillRect(-10,-3,20,8);ctx.fillStyle='#d9b24a';ctx.fillRect(-11,-3.5,9,7);ctx.fillStyle='#c09a38';ctx.fillRect(-10,-1,7,2);ctx.fillStyle='#333';ctx.fillRect(-2,-.5,2,1);
    ctx.fillStyle='#222';ctx.fillRect(0,-4.5,4,2);ctx.fillRect(0,2.5,4,2);ctx.fillStyle='#2e9a4a';ctx.fillRect(0,-3,8,6);ctx.fillStyle='#24303a';ctx.fillRect(1,-2,3,4)}
  else if(c.kind==='truck'){ctx.fillRect(-8,-3,18,8);ctx.fillStyle='#eceae4';ctx.fillRect(-9,-4,12,8);ctx.fillStyle=c.col;ctx.fillRect(4,-4,5,8);ctx.fillStyle='#24303a';ctx.fillRect(6.5,-3,1.5,6)}
  else if(c.kind==='van'||c.kind==='bus'){ctx.fillRect(-6,-3,14,8);ctx.fillStyle='#f6f6f2';ctx.beginPath();ctx.roundRect(-7,-3.5,14,7,2);ctx.fill();ctx.fillStyle='#24303a';ctx.fillRect(3,-2.5,2.5,5)}
  else{ctx.fillRect(-5,-2.5,12,7.5);ctx.fillStyle=c.col;ctx.beginPath();ctx.roundRect(-6,-3.5,12,7,2.5);ctx.fill();ctx.fillStyle='#24303a';ctx.fillRect(1.5,-2.5,2.5,5);ctx.fillRect(-4.5,-2.5,1.8,5);ctx.fillStyle='#fff5';ctx.fillRect(-2.5,-2.3,3.5,4.6)}
  if(c.wait>.6){ctx.fillStyle='#ff2a1a';const L=c.kind==='tractor'?11:c.kind==='truck'?9:c.kind==='van'?7:6;ctx.fillRect(-L-1,-3.5,2,2);ctx.fillRect(-L-1,1.5,2,2)}
  ctx.restore();ctx.globalAlpha=1;
}
function render(){
  if(dirty){drawStatic();dirty=false;dRects=[];if(sJob&&sJob.ph>=2)sJobBody()}else if(dRects.length){if(sJob)sJob.pend.push(...dRects);drawIncr();dRects=[]}
  sJobStep();
  const needSharp=cam.z*dpr>SS*1.12,still=camT<=0;
  if(needSharp&&still&&!sJob&&(fadeT<0||performance.now()-fadeT>150)&&(!svOK||camR.z!==cam.z||camR.x!==cam.x||camR.y!==cam.y))drawSharp();
  {const on=needSharp&&svOK&&camR.z===cam.z&&camR.x===cam.x&&camR.y===cam.y;if(on&&!sharpOn)sharpT=performance.now();sharpOn=on}
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#93b866';ctx.fillRect(0,0,cv.width,cv.height);blitStatic(ctx);camXf(ctx,cam);
  // Wellen
  ctx.strokeStyle='#ffffff50';ctx.lineWidth=1.4;
  for(const rv of rivers)for(let k=0;k<rv.length;k+=3){const p=rv[k],o=Math.sin(now*1.1+k)*6,sd=(k%2?1:-1)*rv.w*.19;if(p[0]<-10||p[1]<-10||p[0]>WW+10||p[1]>HH+10||lakes.some(l=>hyp(l.x-p[0],l.y-p[1])<l.rx*.8))continue;ctx.beginPath();ctx.moveTo(p[0]+sd-5,p[1]+o);ctx.quadraticCurveTo(p[0]+sd,p[1]-4+o,p[0]+sd+5,p[1]+o);ctx.stroke()}
  for(const b of blds)if(now-b.born<=.5){const k=(now-b.born)/.5,sc=k<.7?k/.7*1.12:1.12-(k-.7)/.3*.12;drawB(ctx,b,Math.max(.05,sc));if(now-b.born>.45&&!b._mk){b._mk=1;markB(b)}}
  const SMF=smokeF();
  if(!dirty)for(const b of blds)if(!b.drawn&&now-b.born>.5&&!isSite(b)){markB(b);b.drawn=true}
  if(overlay){ctx.lineCap='round';for(const e of edges){polyPath(ctx,e.pts);ctx.strokeStyle=e.jam<.15?'#22c55e99':e.jam<.45?'#facc15aa':'#ef4444bb';ctx.lineWidth=HW[e.lv]*2-4;ctx.stroke()}}
  if(A){for(const c of cows){if(c.hide)continue;ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);A.cow(ctx,(c.fl.x|0)+(c.a>0?1:2),c.a);ctx.restore()}for(const p of peds)A.person(ctx,p.c,p.x,p.y)}
  else for(const c of cows){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);ctx.fillStyle='#0002';ctx.fillRect(-3,-1.5,8,5);ctx.fillStyle='#fafafa';ctx.fillRect(-4,-2.5,8,5);ctx.fillStyle='#333';ctx.fillRect(-2,-2.5,2.5,2);ctx.fillRect(1,.5,2,2);ctx.fillStyle='#f0c8b8';ctx.fillRect(4,-1.5,2,3);ctx.restore()}
  if(!A)for(const p of peds){ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,1.8,0,7);ctx.fill()}
  for(const b of blds)if(((b.t==='F'||b.t==='I'||(b.t==='R'&&b.lv<3&&b.rt<.45))&&(b.seed%97)/97<Math.min(1,.5*SMF))||(b.t==='SA'&&!b.cons&&now-(b.sawing||-9)<3)){const ph=(now*.35+b.seed%100/100)%1;
    const chs=A?(b.t==='F'&&b.fu>=2&&A.farmBuild?[A.farmBaseChimney(b.seed)]:b.t==='F'&&b.fu&&A.farmUp?[A.farmChimney?A.farmChimney(b.seed):[-14,-30]]:A.chimney(artT(b),artL(b),b.seed)):null,ch=chs&&chs.length?chs[0]:null;if(A&&!ch)continue;
    const [w,d]=sz(b),lx=ch?ch[0]:w*.2,ly=ch?ch[1]:-d*.35,rot=b.a+Math.PI/2,x=b.x+lx*Math.cos(rot)-ly*Math.sin(rot),y=b.y+lx*Math.sin(rot)+ly*Math.cos(rot);
    if(A){ctx.save();ctx.translate(x,y);A.smoke(ctx,ph);ctx.restore()}else{ctx.fillStyle=`rgba(255,255,255,${.42*(1-ph)})`;ctx.beginPath();ctx.arc(x+ph*7,y-ph*13,2+ph*3.5,0,7);ctx.fill()}}
  indLife();
  if(boat&&A){const r=at(river,river.cum,boat.s),a=Math.atan2(r[3],r[2]),dk=byId(G.dock),sd=dk?(Math.sign((dk.x-r[0])*-r[3]+(dk.y-r[1])*r[2])||1):1;ctx.save();ctx.translate(r[0]-r[3]*8*sd,r[1]+r[2]*8*sd);/* auf der Stegseite */ctx.rotate(a);A.vehicle(ctx,boat.big?'freighter':'boat',{load:boat.sup?(boat.done?0:boat.big?8:4):boat.stop>0||boat.done?Math.min(boat.big?10:4,boat.load||0):0,a,cargo:boat.sup||'food',t:now,wake:!(boat.stop>0)});ctx.restore()}
  else if(boat){const r=at(river,river.cum,boat.s);ctx.save();ctx.translate(r[0]+6,r[1]);ctx.rotate(Math.atan2(r[3],r[2]));
    if(boat.stop<=0){ctx.strokeStyle='#ffffff88';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-14,-6);ctx.lineTo(-24,-10);ctx.moveTo(-14,6);ctx.lineTo(-24,10);ctx.stroke()}
    ctx.fillStyle='#0003';ctx.beginPath();ctx.roundRect(-12,-5,28,14,6);ctx.fill();
    ctx.fillStyle='#f4f4f2';ctx.beginPath();ctx.moveTo(-12,-7);ctx.lineTo(8,-7);ctx.quadraticCurveTo(18,0,8,7);ctx.lineTo(-12,7);ctx.closePath();ctx.fill();
    ctx.fillStyle='#2f5f8f';ctx.fillRect(-10,-4,6,8);const ld=Math.min(4,boat.load||0);for(let k=0;k<ld;k++){ctx.fillStyle=k%2?'#c79a5b':'#a87d43';ctx.fillRect(-2+(k>>1)*5,-5+(k%2)*5,4.5,4.5)}
    ctx.restore()}
  if(A)for(const n of nodes){if(n.k!=='L')continue;for(const e of adj.get(n.id)||[]){const s=e.a===n.id?HW[3]+8:e.len-HW[3]-8,q=at(e.pts,e.cum,s),dir=e.a===n.id?-1:1,tx=q[2]*dir,ty=q[3]*dir,o=HW[e.lv]+4;
    ctx.save();ctx.translate(q[0]-ty*o,q[1]+tx*o);const a=Math.atan2(ty,tx);ctx.rotate(a+Math.PI/2);A.trafficLight(ctx,lightState(n,e),a+Math.PI/2);ctx.restore()}}
  if(boat&&(bridgeSegs.length||rails&&rails.segs)){const r=at(river,river.cum,boat.s),near=bridgeSegs.concat(rails&&rails.segs?rails.segs.filter(q=>q.bridge).map(q=>({pts:q.pts,lv:3})):[]).filter(s=>s.pts.some(p=>hyp(p[0]-r[0],p[1]-r[1])<70));
    if(near.length){ctx.save();ctx.beginPath();for(const s of near){const w=HW[s.lv]+6,a=offsetPts(s.pts,w),b=offsetPts(s.pts,-w).reverse();ctx.moveTo(a[0][0],a[0][1]);for(const p of a.concat(b))ctx.lineTo(p[0],p[1]);ctx.closePath()}
      ctx.clip('nonzero');blitStatic(ctx);ctx.restore()}}
  if(A)for(const b of blds){const c=b.cons;if(!c)continue;const [w0,d0]=sz(b),rot=b.a+Math.PI/2,fr0=c.fin?Math.min(1,(now-c.fin)/(c.dur||2.2)):0,pr=c.got?.35+.55*(c.got/c.need)+.1*fr0:.2;
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(rot);
    {let pl=null,w=w0,d=d0;const PP=b.t==='M'&&c.up&&b.npoly?b.npoly.P:b.poly; // Markt-Ausbau: Baustelle in der künftigen Marktform
      if((b.t==='X'||b.t==='M')&&PP){const cr=Math.cos(-rot),sr=Math.sin(-rot);pl=PP.map(q=>{const dx=q[0]-b.x,dy=q[1]-b.y;return[dx*cr-dy*sr,dx*sr+dy*cr]});if(b.t==='M'){w=2*Math.max(...pl.map(q=>Math.abs(q[0])));d=2*Math.max(...pl.map(q=>Math.abs(q[1])))}}
      A.construction(ctx,w,d,c.up?Math.max(.4,pr):pr,now+b.seed,rot,{seed:b.seed,poly:pl,lite:cam.z<.8,up:!!c.up,kind:b.t,roof:c.up?null:roofOf(b,w,d,rot)})}ctx.restore()}
  if(G.stumps)for(const s of G.stumps){if(s.young){const k=clamp(1-s.left/120,.15,1),r=2+s.r*.45*k;ctx.fillStyle='rgba(30,50,20,.25)';ctx.beginPath();ctx.arc(s.x+1.2,s.y+1.2,r,0,7);ctx.fill();ctx.fillStyle='#6f9a4a';ctx.beginPath();ctx.arc(s.x,s.y,r,0,7);ctx.fill();ctx.fillStyle='#86b35a';ctx.beginPath();ctx.arc(s.x-r*.3,s.y-r*.3,r*.5,0,7);ctx.fill()}
    else{ctx.fillStyle='rgba(30,40,20,.3)';ctx.beginPath();ctx.arc(s.x+.8,s.y+.8,2.6,0,7);ctx.fill();ctx.fillStyle='#8a5a32';ctx.beginPath();ctx.arc(s.x,s.y,2.6,0,7);ctx.fill();ctx.fillStyle='#e0c08a';ctx.beginPath();ctx.arc(s.x,s.y,1.6,0,7);ctx.fill()}}
  if(crowdE){crowdE.c.detail=true;crowdE.c.lite=cam.z<2.5;crowdE.c.k=cam.z<1.4?1+Math.min(.4,(1.4-cam.z)*.45):1}
  if(life)try{life.draw(ctx,'ground')}catch(e){}
  for(const c of cars){if(!paused)placeCar(c);drawCar(c)}
  try{drawPlows(ctx);drawWinter(ctx)}catch(e){}
  if(life)try{life.draw(ctx,'over')}catch(e){}
  if(rails&&rails.xs&&A)for(const x of rails.xs)if(x.lv<3&&x.cl>.02)A.crossing(ctx,x.x,x.y,x.a,x.lv,{closed:x.cl,t:now});
  if(rails){drawTrain(ctx);try{boarding(ctx)}catch(e){}}
  nightPass();
  msDraw();taxDraw();hofDraw();boatDraw();mvDraw();
  if(life)try{life.draw(ctx,'air')}catch(e){}
  try{window.ANIM&&ANIM.fx&&ANIM.fx.draw(ctx)}catch(e){}
  const pulse=(now*1.2)%1,anyF=farms().some(linked);
  for(const b of blds)if(b.t==='F'&&!linked(b)||b.t==='HF'&&!b.cons&&!b.dead&&!linked(b)||b.t==='D'&&!anyF){ctx.strokeStyle=`rgba(255,255,255,${.9*(1-pulse)})`;ctx.lineWidth=2.5;{let rx=b.x,ry=b.y;if(b.t==='F'&&b.fu>=2&&A&&A.farmBase){const o=A.farmBase(b.seed).oy,q=b.a+Math.PI/2;rx-=o*Math.sin(q);ry+=o*Math.cos(q)}ctx.beginPath();ctx.arc(rx,ry,22+pulse*22,0,7);ctx.stroke()}}
  for(const p of parts){if(p.t<0)continue;
    if(p.k===0){ctx.fillStyle=`rgba(235,228,210,${.8*(1-p.t)})`;for(let k=0;k<5;k++){const a=k*1.26;ctx.beginPath();ctx.arc(p.x+Math.cos(a)*p.t*12,p.y+Math.sin(a)*p.t*12,3*(1-p.t)+1,0,7);ctx.fill()}}
    else if(p.k===1){ctx.strokeStyle=`rgba(255,255,255,${1-p.t})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,10+p.t*22,0,7);ctx.stroke()}
    else{ctx.fillStyle=`rgba(214,190,140,${.7*(1-p.t)})`;ctx.beginPath();ctx.arc(p.x+p.t*6,p.y-p.t*6,2+p.t*4,0,7);ctx.fill()}}
  ctx.font='600 12px Inter,system-ui,sans-serif';ctx.textAlign='center';
  for(const f of floats){const y=f.y-f.t*18;ctx.fillStyle=`rgba(0,0,0,${.35*(1-f.t)})`;ctx.fillText(f.s,f.x+1,y+1);
    if(f.res&&A){ctx.globalAlpha=1-f.t;ctx.save();ctx.translate(f.x-ctx.measureText(f.s).width/2-11,y-8);A.icon(ctx,f.res,10);ctx.restore();ctx.fillStyle=A.RES[f.res];ctx.fillText(f.s,f.x,y);ctx.globalAlpha=1}
    else{ctx.fillStyle=`rgba(255,255,255,${1-f.t})`;ctx.fillText(f.s,f.x,y)}}
  if(A&&G.market&&G.short){const mk=byId(G.market);if(mk&&now-(G.short.food||-99)<3){ctx.save();ctx.translate(mk.x,mk.y-30);A.need(ctx,'food',now);ctx.restore()}
    let n=0;for(const b of blds)if(b.needW&&now-b.needW<4&&n<8){n++;const k=1/Math.max(.55,cam.z),[w,d]=sz(b);ctx.save();if(b.cons){/* über dem Baustellen-Schild (msDraw), nicht darauf */ctx.translate(b.x,b.y-Math.max(w,d)/2-24*k);ctx.scale(k,k)}else ctx.translate(b.x,b.y-d/2);A.need(ctx,'wood',now,{progress:b.cons?b.cons.got/b.cons.need:0});ctx.restore()}}
  // Vorschau des Strichs
  if(stroke&&stroke.raw.length>1){const pl=stroke.plan;ctx.lineCap='round';ctx.lineJoin='round';
    const ok=pl&&!pl.blocked&&money>=pl.cost;
    if(pl&&pl.kind==='up'){for(const e of pl.list){polyPath(ctx,e.pts);ctx.strokeStyle=ok?'#ffffffaa':'#ef4444aa';ctx.lineWidth=HW[tool]*2+4;ctx.stroke()}}
    else if(pl){polyPath(ctx,pl.pts);ctx.strokeStyle=ok?'#ffffff88':'#ef444488';ctx.lineWidth=HW[tool]*2+2;ctx.stroke();
      if(pl.snap)for(const which of [0,1]){const sn=pl.snap[which];if(sn)snapMark(sn)}}}
  else if(hoverP&&tool>=1&&tool<=3&&isOpen(tool)){const sn=snapAt(hoverP[0],hoverP[1],snapR());if(sn)snapMark(sn);else{ctx.fillStyle='#ffffff88';ctx.beginPath();ctx.arc(hoverP[0],hoverP[1],3/Math.max(.6,cam.z)*1.4,0,7);ctx.fill()}}
  if(rmSel&&EM.get(rmSel.e.id)){const e=rmSel.e;ctx.lineCap='round';ctx.lineJoin='round';polyPath(ctx,e.pts);ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=HW[e.lv]*2+6;ctx.stroke();
    if(rmSel.pts){polyPath(ctx,rmSel.pts);ctx.strokeStyle=rmSel.bl?'rgba(239,68,68,.55)':'rgba(74,222,128,.5)';ctx.lineWidth=HW[e.lv]*2;ctx.stroke();ctx.setLineDash([6,5]);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();ctx.setLineDash([])}}
  if(false){}
  else if(hoverP&&CTRL[tool]){const n=pickNode(hoverP[0],hoverP[1],24);if(n){if(tool===6)ringGhost(n);else{ctx.strokeStyle='#ffffffcc';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.beginPath();ctx.arc(n.x,n.y,18,0,7);ctx.stroke();ctx.setLineDash([])}}}
  if(ringPrev&&nodes.includes(ringPrev.n))ringGhost(ringPrev.n,ringPrev.pl)
  else if(hoverP&&tool===0){const b=pickB(...hoverP),q=!b&&nearEdge(hoverP[0],hoverP[1],12);
    if(b&&'RCIBX'.includes(b.t)){ctx.strokeStyle='#ef4444';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,rad(b)+4,0,7);ctx.stroke()}
    else if(q){polyPath(ctx,q.e.pts);ctx.strokeStyle='#ef444499';ctx.lineWidth=HW[q.e.lv]*2+4;ctx.lineCap='round';ctx.stroke()}}
}


/* Kreisel-Vorschau: Fläche als gestrichelter Kreis, weichende Häuser rot */
let ringGhostC={k:'',pl:null};
function ringGhost(n,pl0){
  let pl=pl0;if(!pl&&n.k!=='R'){const k=n.id+':'+blds.length+':'+edges.length;if(ringGhostC.k!==k)ringGhostC={k,pl:ringPlan(n)};pl=ringGhostC.pl}
  const r=n.k==='R'?RFOOT(n):pl&&!pl.bad?pl.foot:RR(n)+HW[ringLv(n)]+RING_SW,bad=pl&&pl.bad;
  ctx.save();ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.strokeStyle=bad?'#ff6a5a':'#ffffffd8';ctx.fillStyle=bad?'rgba(255,90,70,.14)':'rgba(255,255,255,.12)';
  ctx.beginPath();ctx.arc(n.x,n.y,r,0,7);ctx.fill();ctx.stroke();ctx.setLineDash([]);
  if(pl&&pl.hits)for(const b of pl.hits){ctx.strokeStyle='#ff3b2a';ctx.fillStyle='rgba(255,59,42,.28)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(b.x,b.y,rad(b)*.9,0,7);ctx.fill();ctx.stroke()}
  ctx.restore()}
