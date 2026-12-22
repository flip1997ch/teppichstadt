/* ================= Zustand ================= */
let nodes,edges,blds,trees,fields,rails,money,trips,G,river,rivers=[],lakes=[],rocks=[],hills=[];
let cars=[],parts=[],floats=[],cows=[],peds=[],boat=null,train=null,tnoise=[],nid=1,eid=1,bid=1;
/* Tempo-Schalter nur für Entwickler: Adresse mit ?dev=1 */
const DEV=/[?&]dev=1/.test(location.search);if(DEV)document.body.classList.add('dev');
let tool=1,overlay=false,paused=false,fast=false,dirty=true,netDirty=true,now=0,stroke=null,hoverP=null;
const nodeMap=()=>{const m=new Map;for(const n of nodes)m.set(n.id,n);return m};
let NM=new Map,EM=new Map;

function riverX(y){const p=G.rv;return p.base+Math.sin(y*.006+p.ph)*70+Math.sin(y*.017+p.ph2)*22}
function mkRiv(pts,w){const r=pts.map(p=>[p[0],p[1]]);r.cum=cumOf(r);r.w=w;const xs=r.map(p=>p[0]),ys=r.map(p=>p[1]),h=w/2;r.x0=Math.min(...xs)-h;r.x1=Math.max(...xs)+h;r.y0=Math.min(...ys)-h;r.y1=Math.max(...ys)+h;return r}
function lakePoly(l){const pp=[];for(let k=0;k<20;k++){const a=k/20*6.283,wob=1+Math.sin(k*1.7+l.ph)*.06+Math.sin(k*3.1+l.ph)*.03,u=Math.cos(a)*l.rx*wob,v=Math.sin(a)*l.ry*wob;pp.push([l.x+u*Math.cos(l.rot)-v*Math.sin(l.rot),l.y+u*Math.sin(l.rot)+v*Math.cos(l.rot)])}return pp}
function buildWater(){
  if(G.rivers){rivers=G.rivers.map(r=>mkRiv(r.pts,r.w));lakes=G.lakes.map(l=>({...l}))}
  else{const pts=[];for(let y=-40;y<=HH+40;y+=12)pts.push([riverX(y),y]);rivers=[mkRiv(pts,62)];lakes=[{x:G.pond[0],y:G.pond[1],rx:80,ry:50,rot:0,ph:0}]}
  river=rivers[0];for(const l of lakes){l.poly=lakePoly(l);const c=Math.cos(l.rot),s=Math.sin(l.rot);l.c=c;l.s=s}
  rocks=G.rocks||[];hills=[];G.hills=[];
}
function isWater(x,y,m=0){
  for(const r of rivers){if(x<r.x0-m||x>r.x1+m||y<r.y0-m||y>r.y1+m)continue;if(nearestOn(r,r.cum,x,y).d<r.w/2+m)return true}
  for(const l of lakes){const dx=x-l.x,dy=y-l.y,u=dx*l.c+dy*l.s,v=-dx*l.s+dy*l.c;if((u/(l.rx+m))**2+(v/(l.ry+m))**2<1)return true}
  return false}
const rockAt=(x,y)=>rocks.find(k=>hyp(k.x-x,k.y-y)<k.r+3),rockCost=k=>Math.round(20+k.r*4); // Steine gegen Geld entfernen (Philipp)
function isRock(x,y,m=0){for(const k of rocks)if(hyp(k.x-x,k.y-y)<k.r+m)return true;return false}
function onHill(x,y){for(const h of hills){const dx=x-h.x,dy=y-h.y,c=Math.cos(h.rot),s=Math.sin(h.rot),u=dx*c+dy*s,v=-dx*s+dy*c;if((u/h.rx)**2+(v/h.ry)**2<.55)return true}return false}
/* Fluss von Rand zu Rand mit Mäandern */
function edgePt(side,t){return side===0?[t*WW,-50]:side===1?[WW+50,t*HH]:side===2?[t*WW,HH+50]:[-50,t*HH]}
function genRiver(a,b,amp,w){const L=hyp(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/12),dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L,f1=rnd(.0045,.0075),f2=rnd(.014,.02),p1=rnd(0,6),p2=rnd(0,6),pts=[];
  for(let k=0;k<=n;k++){const t=k/n,d=t*L,env=Math.min(1,t*5,(1-t)*5)*.7+.3,o=(Math.sin(d*f1+p1)*amp+Math.sin(d*f2+p2)*amp*.3)*env;pts.push([a[0]+dx*d-dy*o,a[1]+dy*d+dx*o])}
  return{pts,w}}
function genWater(){
  const kind=ri(4),W=rnd(54,66);let a,b;
  // 0 senkrecht, 1 waagrecht, 2 diagonal, 3 Bogen (zwei benachbarte Ränder)
  if(kind===0){a=edgePt(0,rnd(.2,.8));b=edgePt(2,rnd(.2,.8))}
  else if(kind===1){a=edgePt(3,rnd(.25,.75));b=edgePt(1,rnd(.25,.75))}
  else if(kind===2){const c=ri(2);a=c?edgePt(0,rnd(.05,.3)):edgePt(0,rnd(.7,.95));b=c?edgePt(2,rnd(.7,.95)):edgePt(2,rnd(.05,.3))}
  else{const s0=ri(4),s1=(s0+(RNG()<.5?1:3))%4;a=edgePt(s0,s0%2?rnd(.25,.45):rnd(.2,.4));b=edgePt(s1,s1%2?rnd(.55,.75):rnd(.6,.8))}
  if(RNG()<.5)[a,b]=[b,a];
  let main=genRiver(a,b,rnd(45,80),W);for(let tr=0;tr<12;tr++){const mr0=mkRiv(main.pts,W);if(nearestOn(mr0,mr0.cum,WW/2,HH/2).d<200*Math.sqrt(WW*HH/(1280*832)))break;const s0=ri(4),s1=(s0+2)%4;main=genRiver(edgePt(s0,rnd(.25,.75)),edgePt(s1,rnd(.25,.75)),rnd(45,80),W)}
  const R=[main],L=[];
  const mr=mkRiv(main.pts,W),at2=t=>{const i=Math.round(t*(main.pts.length-1));return main.pts[i]};
  // Gabelung: Seitenarm mündet in den Hauptfluss
  if(RNG()<.45){const t=rnd(.35,.65),j=at2(t),cand=[];for(let sd=0;sd<4;sd++)for(const tt of[.2,.5,.8]){const e=edgePt(sd,tt),d=hyp(e[0]-j[0],e[1]-j[1]);if(d<300||d>900)continue;
      const mid=[(e[0]+j[0])/2,(e[1]+j[1])/2];if(nearestOn(mr,mr.cum,mid[0],mid[1]).d<180)continue;cand.push(e)}
    if(cand.length){const e=cand[ri(cand.length)];R.push(genRiver(e,j,rnd(25,45),W*rnd(.55,.7)))}}
  // See im Fluss
  if(RNG()<.4){const t=rnd(.3,.7),i=Math.round(t*(main.pts.length-1)),p=main.pts[i],q=main.pts[Math.min(i+1,main.pts.length-1)];
    L.push({x:p[0],y:p[1],rx:rnd(105,145),ry:rnd(68,92),rot:Math.atan2(q[1]-p[1],q[0]-p[0]),ph:rnd(0,6),onRiver:t})}
  // Teiche abseits
  const np=Math.round(ri(3)*WW*HH/(1280*832));for(let k=0;k<np;k++)for(let tr=0;tr<40;tr++){const x=rnd(120,WW-120),y=rnd(110,HH-110),l={x,y,rx:rnd(48,80),ry:rnd(34,52),rot:rnd(0,3.14),ph:rnd(0,6)};
    let ok=nearestOn(mr,mr.cum,x,y).d>l.rx+140;for(const o of L)if(hyp(o.x-x,o.y-y)<o.rx+l.rx+120)ok=false;if(ok){L.push(l);break}}
  G.rivers=R;G.lakes=L;G.kind=kind;
}
function genRelief(){
  G.rocks=[];G.hills=[];rocks=G.rocks;hills=G.hills;
  const nh=0;for(let k=0;k<nh;k++)for(let tr=0;tr<40;tr++){const h={x:rnd(140,WW-140),y:rnd(120,HH-120),rx:rnd(90,150),ry:rnd(60,100),rot:rnd(0,3.14),ph:rnd(0,6)};
    if(isWater(h.x,h.y,Math.max(h.rx,h.ry)*.8))continue;if(hills.some(o=>hyp(o.x-h.x,o.y-h.y)<o.rx+h.rx))continue;hills.push(h);break}
  const nc=Math.round((2+ri(4))*WW*HH/(1280*832));for(let k=0;k<nc;k++)for(let tr=0;tr<40;tr++){const cx=rnd(80,WW-80),cy=rnd(80,HH-80);if(isWater(cx,cy,40)||rocks.some(o=>hyp(o.x-cx,o.y-cy)<160))continue;
    const n=3+ri(4);for(let j=0;j<n;j++){const r=rnd(7,16),x=cx+rnd(-26,26),y=cy+rnd(-20,20);if(!isWater(x,y,r+4))rocks.push({x,y,r,s:ri(1e4)})}break}
}
const SIZES={klein:[1280,832],mittel:[1920,1248],gross:[2560,1664]};
function newMap(seed,size){
  seed=seed>0?seed|0:1+(Math.random()*99998|0);RNG=mulberry(seed*2654435761);size=SIZES[size]?size:'mittel';sizeWorld(...SIZES[size]);const AF=WW*HH/(1280*832);
  nodes=[];edges=[];blds=[];trees=[];fields=[];rails=null;money=120;trips=0;cows=[];
  G={fv:1,size,W:WW,H:HH,tempo:'ruhig',seed,dock:0,market:0,station:0,farmT:0,nextFarm:20,firstDel:false,res:{food:0,wood:0},short:{}};
  genWater();buildWater();genRelief();
  // Anlegestelle am Hauptfluss, nicht im See, mit Land dahinter
  let dock=null;
  // Start zentral: unter allen gültigen Stellen die nächste zur Kartenmitte nehmen
  for(let tr=0;tr<400;tr++){const t=rnd(.08,.92),s=t*river.cum[river.cum.length-1],p=at(river,river.cum,s);
    if(p[0]<80||p[1]<80||p[0]>WW-80||p[1]>HH-80)continue;
    if(lakes.some(l=>hyp(l.x-p[0],l.y-p[1])<l.rx+70))continue;
    for(const sd of RNG()<.5?[1,-1]:[-1,1]){const o=river.w/2+18,x=p[0]-p[3]*o*sd,y=p[1]+p[2]*o*sd,bx=p[0]-p[3]*(o+160)*sd,by=p[1]+p[2]*(o+160)*sd;
      if(bx<60||by<60||bx>WW-60||by>HH-60||isWater(x,y,8)||isWater(bx,by,30)||isRock(x,y,30))continue;
      const dc=hyp(x-WW/2,y-HH/2);if(!dock||dc<dock.dc)dock={x,y,dc,a:Math.atan2(y-p[1],x-p[0])};break}}
  if(!dock){const Lr=river.cum[river.cum.length-1];for(let k=0;k<=40&&!dock;k++){const p=at(river,river.cum,Lr*(.1+.8*((k*.618)%1)));
      if(p[0]<60||p[1]<60||p[0]>WW-60||p[1]>HH-60)continue;for(const sd of[1,-1]){const o=river.w/2+18,x=p[0]-p[3]*o*sd,y=p[1]+p[2]*o*sd;if(!isWater(x,y,8)){dock={x,y,a:Math.atan2(y-p[1],x-p[0])};break}}}}
  if(!dock){lakes.length=0;G.lakes=[];const p=at(river,river.cum,river.cum[river.cum.length-1]/2);dock={x:p[0]-p[3]*(river.w/2+18),y:p[1]+p[2]*(river.w/2+18)};dock.a=Math.atan2(dock.y-p[1],dock.x-p[0])}
  const d=mkB('D',dock.x,dock.y);d.a=dock.a;blds.push(d);G.dock=d.id;
  rails=genRails(null);G.railV=rails?2:0;G.ms=[];
  // Wälder: wenige grosse, zusammenhängende Waldgebiete; dazwischen bewusst offene Wiesen
  {const nF=Math.max(3,Math.round(4*AF*.85))+ri(2),SQ=Math.sqrt(AF),cs=[];
    for(let k=0;k<nF;k++){let c=null;for(let t=0;t<80&&!c;t++){const x=rnd(60,WW-60),y=rnd(60,HH-60),r=rnd(80,150)*Math.min(1.5,SQ);
        if(hyp(x-d.x,y-d.y)<r+150||isWater(x,y,20))continue;if(cs.some(o=>hyp(o.x-x,o.y-y)<o.r+r+120))continue;
        // eine grosse freie Mitte bleibt frei (Platz für Stadt und später Flughafen)
        if(hyp(x-WW/2,y-HH/2)<Math.min(WW,HH)*.22+r*.5&&k<nF-1)continue;c={x,y,r,ph:[rnd(0,6.28),rnd(0,6.28),rnd(0,6.28)],sx:rnd(.75,1.3)}}
      if(!c)continue;cs.push(c);
      for(let gy=-c.r*1.4;gy<=c.r*1.4;gy+=15)for(let gx=-c.r*1.4;gx<=c.r*1.4;gx+=15){const x=c.x+gx+rnd(-6,6),y=c.y+gy+rnd(-6,6),an=Math.atan2(gy,gx/c.sx),
          rr=c.r*(1+.22*Math.sin(an*2+c.ph[0])+.12*Math.sin(an*3+c.ph[1])+.07*Math.sin(an*5+c.ph[2])),dd=hyp(gx/c.sx,gy);
        if(dd>rr||(dd>rr*.8&&RNG()<.45)||RNG()<.06)continue;if(x<6||y<6||x>WW-6||y>HH-6||isWater(x,y,10)||isRock(x,y,8))continue;trees.push({x,y,n:1+ri(3),r:rnd(9,13)})}}
    G.forests=cs.map(c=>({x:c.x|0,y:c.y|0,r:c.r|0}));
    // einzelne Bäume und kleine Gruppen am Rand der Felder
    for(let k=0;k<Math.round(22*AF);k++){let x=rnd(20,WW-20),y=rnd(20,HH-20);const n=1+ri(3);for(let j=0;j<n;j++){if(!isWater(x,y,12)&&!isRock(x,y,8))trees.push({x,y,n:1+ri(3),r:rnd(9,12)});x+=rnd(-18,18);y+=rnd(-18,18)}}}
  clearTrees(dock.x,dock.y,30);
  if(rails)trees=trees.filter(t=>nearestOn(rails.pts,rails.cum,t.x,t.y).d>13+t.r*.5);
  // erster Hof: auf derselben Uferseite, mittlere Distanz
  const sameSide=(x,y)=>{for(let k=1;k<12;k++){const t=k/12;if(isWater(d.x+(x-d.x)*t,d.y+(y-d.y)*t))return false}return true};
  let placed=false;for(const [lo,hi,ss] of [[200,380,1],[170,460,1],[150,600,0]]){if(placed)break;
    for(let k=0;k<500;k++){const x=rnd(100,WW-100),y=rnd(100,HH-100),dd=hyp(x-d.x,y-d.y);if(dd<lo||dd>hi||(ss&&!sameSide(x,y))||!farmOk(x,y))continue;placeFarm(x,y);placed=true;money=Math.max(120,Math.ceil(dd*.18*1.5)+(ss?0:dd*.4|0)+20);break}}
  makeNoise();RNG=Math.random;resetDyn();dirty=netDirty=terrDirty=true;if(typeof SEASON!=='undefined')initLife();
  {const f=farms()[0]||d,cx=(f.x+d.x)/2,cy=(f.y+d.y)/2;cam.z=WW<=1280?zMin():1;cam.x=cx-VW/cam.z/2;cam.y=cy-VH/cam.z/2;camClamp();camR.z=-1}
}
function mkB(t,x,y){return{id:bid++,t,lv:1,x,y,a:0,col:ri(6),del:0,born:now,rt:RNG(),cargo:0,acc:null,g:.7,seed:RNG()*1e4|0}}
const SUBT={baeckerei:'BA',metzgerei:'ME',supermarkt:'UH'};
const SL=[0,1,3,4],artT=b=>b.sub&&A?SUBT[b.sub]:b.t==='Z'?'ZO':b.t==='D'&&b.lv>=2&&A?'H':b.t,artL=b=>b.sub&&A?1:b.t==='F'&&A?(A.farmBuild&&b.fu!==1?1:Math.min(b.lv,A.variants&&A.variants('F',3)?3:2)):b.t==='S'&&A?SL[Math.min(3,b.lv)]:b.t==='SA'&&A?Math.min(b.lv,A.variants&&A.variants('SA',3)?3:1):b.t==='HF'&&A?(A.variants&&A.variants('HF',2)?Math.min(2,b.lv):1):b.lv;
const sz=b=>{if(b.t==='X')return[b.w||60,b.d||36];if(b.t==='F'&&b.fu&&A&&A.FARM_UP){const Q=b.fu>=2&&A.FARM_ADD?A.FARM_ADD:A.FARM_UP;return[Q.w,Q.h]}if(b.poly&&b.pw)return[b.pw,b.pd];if(A&&A.size)try{return A.size(artT(b),artL(b),b.seed)}catch(e){}return SIZE[b.t][Math.min(b.lv,SIZE[b.t].length)-1]};
const rad=b=>{const [w,d]=sz(b);return hyp(w,d)/2*.85};
function clearTrees(x,y,r){const n=trees.length;trees=trees.filter(t=>hyp(t.x-x,t.y-y)>r+t.r*.5);if(trees.length!==n)markR(x,y,r+20)}
function farmOk(x,y){if(x<60||y<60||x>WW-60||y>HH-60||isWater(x,y,60)||isRock(x,y,70)||onHill(x,y))return false;
  for(const b of blds)if(hyp(b.x-x,b.y-y)<(b.t==='F'?280:140))return false;
  for(const f of fields)if(hyp(f.x-x,f.y-y)<Math.max(f.w,f.h)/2+150)return false;
  for(const e of edges)if(nearestOn(e.pts,e.cum,x,y).d<95)return false;
  if(rails&&nearestOn(rails.pts,rails.cum,x,y).d<105)return false;return true}
function fieldOk(x,y,w,h,a,self){const cs=corners({x,y,w,d:h,rot:a});
  for(const [px,py] of cs){if(px<4||py<4||px>WW-4||py>HH-4||isWater(px,py,3)||isRock(px,py,4))return false;
    for(const e of edges)if(nearestOn(e.pts,e.cum,px,py).d<HW[e.lv]+4)return false;if(rails&&nearestOn(rails.pts,rails.cum,px,py).d<14)return false}
  for(const b of blds)if(b!==self&&hyp(b.x-x,b.y-y)<rad(b)+Math.min(w,h)/2+4)return false;
  for(const f of fields)if(boxHit({x,y,w,d:h,rot:a},{x:f.x,y:f.y,w:f.w,d:f.h,rot:f.a},3))return false;return true}
/* Felder rund um einen Hof ansetzen (neuer Hof, verschobener Hof) */
function farmFields(f,n,tries=1){const x=f.x,y=f.y,c=ri(11),fr=rad(f);let got=0;
  for(let t=0;t<tries&&got<n;t++){const base=rnd(0,6.28),big=n<3?1.15:1;
    for(let k=0;k<n&&got<n;k++){const ang=base+k*(6.28/n)+rnd(-.25,.25),w=rnd(82,124)*big,h=rnd(56,84)*big,dist=fr+h/2+rnd(6,14);
      const fx=x+Math.cos(ang)*dist,fy=y+Math.sin(ang)*dist,fa=ang+Math.PI/2,nf={x:fx,y:fy,w,h,tw:w,th:h,a:fa,c:(c+k*3)%11,f:f.id,sd:rnd(0,100)};
      if(growField(nf,null,.45)){fields.push(nf);got++}}}
  return got}
function placeFarm(x,y){
  const f=mkB('F',x,y);f.a=rnd(0,6.28);blds.push(f);clearTrees(x,y,70);
  farmFields(f,2+ri(2));
  clearTrees(x,y,105);
  poof(x,y,1);snd('gebaeude',{typ:'F',x,y});dirty=netDirty=true;
}
function makeNoise(){terrDirty=true;tnoise=[];for(let k=0;k<1400;k++)tnoise.push([rnd(0,WW),rnd(0,HH),rnd(1,2.6),RNG()<.5])}
function resetDyn(){cars=[];parts=[];floats=[];boat=null;train=null;peds=[]}

