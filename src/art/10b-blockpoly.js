// ---------- Blockrand auf beliebigem Polygon (ART.blockPoly) ----------
// Weltkoordinaten, kein Drehwinkel nötig (Licht fix von oben links). poly = Fläche zwischen den Strassen (Gehweg schon abgezogen).
// o={lv 1..3, seed, fam, cham 0..1 (Anteil abgeschrägter Ecken), tower (Kantenindex, optional)}
const bpMix=(a,b,f)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*f).toString(16).padStart(2,'0')).join('')};
const BP_D={1:[18,22],2:[22,27],3:[26,32]},BP_FL={1:[2,3],2:[3,5],3:[5,6]},BP_MIN={1:18,2:22,3:26};
const bpArea=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
const bpIn=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const bpSegD=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)};
// grösster freier Kreis [x,y,r] im Polygon
function bpPole(P,step=3){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y] of P){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  let best=[(x0+x1)/2,(y0+y1)/2,0];for(let y=y0+step/2;y<y1;y+=step)for(let x=x0+step/2;x<x1;x+=step){if(!bpIn(P,x,y))continue;let d=1e9;for(let i=0;i<P.length;i++)d=Math.min(d,bpSegD(x,y,P[i],P[(i+1)%P.length]));if(d>best[2])best=[x,y,d]}return best}
function bpCross(a,b,c,d){const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-9)return false;
  const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;return t>.001&&t<.999&&u>.001&&u<.999}
function bpSimple(P){const n=P.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;if(bpCross(P[i],P[(i+1)%n],P[j],P[(j+1)%n]))return false}return true}
// im Uhrzeigersinn auf dem Bildschirm (y nach unten) -> nach innen zeigt (-dy,dx)
function bpNorm(poly){const P=poly.map(p=>[p[0],p[1]]);return bpArea(P)<0?P.reverse():P}
// Innenpolygon mit Randtiefe D[i] je Kante (Gehrung)
function bpInset(P,D){const n=P.length,E=[];for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ex=dx/l,ey=dy/l,nx=-ey,ny=ex;E.push({a:[a[0]+nx*D[i],a[1]+ny*D[i]],ex,ey})}
  const Q=[];for(let i=0;i<n;i++){const p=E[(i+n-1)%n],q=E[i],den=p.ex*q.ey-p.ey*q.ex;let pt;
    if(Math.abs(den)<1e-6)pt=[q.a[0],q.a[1]];else{const t=((q.a[0]-p.a[0])*q.ey-(q.a[1]-p.a[1])*q.ex)/den;pt=[p.a[0]+p.ex*t,p.a[1]+p.ey*t]}
    const lim=Math.max(D[i],D[(i+n-1)%n])*3;if(Math.hypot(pt[0]-P[i][0],pt[1]-P[i][1])>lim){const d=Math.hypot(pt[0]-P[i][0],pt[1]-P[i][1]);pt=[P[i][0]+(pt[0]-P[i][0])*lim/d,P[i][1]+(pt[1]-P[i][1])*lim/d]}
    Q.push(pt)}return Q}
// Passt ein Blockrand der Stufe lv in die Fläche? -> {ok, fehlt, area, inner} (inner = Radius des Innenhofs)
function blockPolyFit(poly,lv=1){lv=Math.max(1,Math.min(3,lv|0||1));const n=poly?poly.length:0;
  if(n<4||n>8)return{ok:false,fehlt:'Der Block braucht 4 bis 8 Ecken',area:0,inner:0};
  const P=bpNorm(poly),area=Math.abs(bpArea(P));
  if(!bpSimple(P))return{ok:false,fehlt:'Die Form überschneidet sich selbst',area,inner:0};
  for(let i=0;i<n;i++)if(Math.hypot(P[(i+1)%n][0]-P[i][0],P[(i+1)%n][1]-P[i][1])<18)return{ok:false,fehlt:'Eine Seite ist zu kurz (unter 18 px)',area,inner:0};
  const R=bpPole(P)[2],inner=R-BP_MIN[lv];
  if(inner<7)return{ok:false,fehlt:`Zu schmal: Hof bräuchte ${Math.ceil(BP_MIN[lv]+7)} px freien Radius, vorhanden ${Math.round(R)}`,area,inner:Math.max(0,inner)};
  const Q=bpInset(P,P.map(()=>BP_MIN[lv]));if(bpArea(Q)<=30||!bpSimple(Q))return{ok:false,fehlt:'Die Form ist zu verwinkelt für einen Innenhof',area,inner};
  return{ok:true,fehlt:'',area,inner}}
// Aufbau (deterministisch aus poly+Optionen, wird zwischengespeichert)
const BP_CACHE=new Map();
function bpLayout(pg,o={}){const lv=Math.max(1,Math.min(3,o.lv|0||1)),seed=o.seed||1,cham=o.cham??.5,tw=o.tower??-1;
  const key=[lv,seed,cham,tw,o.fam??'',...pg.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1))].join('|');if(BP_CACHE.has(key))return BP_CACHE.get(key);
  curFam=o.fam===null||o.fam===undefined?null:FAM[o.fam%FAM.length];
  const P=bpNorm(pg),n=P.length,r=rng(seed*7919+lv*131+n),R0=bpPole(P)[2];
  const dmax=Math.max(4,R0-7);let D=[];const[d0,d1]=BP_D[lv];for(let i=0;i<n;i++)D.push(Math.min((d0+r()*(d1-d0))*Math.min(1.15,Math.max(1,R0/80)),dmax));
  let Q=bpInset(P,D);for(let k=0;k<4&&(bpArea(Q)<=10||!bpSimple(Q));k++){D=D.map(v=>v*.8);Q=bpInset(P,D)}
  const E=P.map((a,i)=>{const b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return{ex:dx/l,ey:dy/l,len:l}});
  // Ecken: Fusspunkte t (Abstand vom Eckpunkt entlang der Kante), ab dem die rechteckigen Häuser der Kante beginnen
  const sn=P.map((_,i)=>{const e0=E[(i+n-1)%n],e1=E[i];return e0.ex*e1.ey-e0.ey*e1.ex}); // >0 konvex
  const T0=[],T1=[]; // T0[i]: Anfang der Kante i (Ecke i), T1[i]: Ende der Kante i-1 (Ecke i), beide Abstand vom Eckpunkt
  for(let i=0;i<n;i++){const pi=(i+n-1)%n;if(sn[i]<.35){T0.push(0);T1.push(0)}else{T0.push(Math.min(D[pi]/sn[i],E[i].len*.45));T1.push(Math.min(D[i]/sn[i],E[pi].len*.45))}}
  const C=P.map((_,i)=>{if(sn[i]<.5||r()>=cham||!T0[i])return 0;return Math.min(T0[i],T1[i])*(.45+r()*.4)});
  const corners=[],parcels=[];let tower=null;const FLn=BP_FL[lv];
  const pk=()=>{const x=r(),t=lv===1?[.55,.85]:lv===2?[.3,.7]:[.1,.4];return x<t[0]?'gable':x<t[1]?'mansard':'flat'};
  // Rechteck entlang Kante i: von x0 bis x1 (Abstand vom Eckpunkt i), Tiefe d
  const rect=(i,x0,x1,d,kind,fl)=>{const e=E[i],o=P[i],pt=(x,y)=>[o[0]+e.ex*x-e.ey*y,o[1]+e.ey*x+e.ex*y];
    return{q:[pt(x0,0),pt(x1,0),pt(x1,d),pt(x0,d)],ex:e.ex,ey:e.ey,nx:-e.ey,ny:e.ex,len:x1-x0,kind,fl,edge:i}};
  for(let i=0;i<n;i++){const e=E[i],j=(i+1)%n,xa=T0[i],xb=e.len-T1[j];if(xb-xa<8)continue;
    let ranges=[[xa,xb]];
    if(i===tw&&xb-xa>44){const w=Math.min(36,Math.max(26,(xb-xa)*.36)),c=xa+(xb-xa)*(.3+r()*.4),t0=Math.max(xa+8,c-w/2),t1=Math.min(xb-8,c+w/2);ranges=[[xa,t0],[t1,xb]];
      const tp=rect(i,t0,t1,D[i],'tower',0);tp.ht=24+r()*10;tp.col=rcol(r,['#a9b3ba','#9aa5ad','#b8bec4','#c7c2b8']);tower=tp;parcels.push(tp)}
    for(const[ra,rb] of ranges){const len=rb-ra;if(len<6)continue;const cnt=Math.max(1,Math.round(len/(18+r()*12))),ws=[];let sum=0;for(let k=0;k<cnt;k++){const w=.75+r()*.5;ws.push(w);sum+=w}
      let x=ra;for(let k=0;k<cnt;k++){const x2=k===cnt-1?rb:x+len*ws[k]/sum,dd=D[i]-(r()<.35?1+r()*3:0),p=rect(i,x,x2,Math.max(8,dd),pk(),FLn[0]+Math.floor(r()*(FLn[1]-FLn[0]+1)));
        p.flat=['#e8d5b0','#d9a98a','#c9d6b8','#cdd6e0','#e6c9a0','#d8b8c4','#bfd3d9'][(r()*7)|0];p.col=p.kind==='flat'?p.flat:rcol(r,PAL.roof);p.shop=r()<.6&&p.len>11;p.bal=lv>=2&&r()<.5;p.sd=r()*1000;p.rnd=[r(),r(),r(),r()];parcels.push(p);x=x2}}}
  // Eckhäuser: Fünfeck/Rechteck zwischen den beiden Reihen, Ecke eckig oder abgeschrägt
  for(let i=0;i<n;i++){if(!T0[i])continue;const pi=(i+n-1)%n,e0=E[pi],e1=E[i],A=[P[i][0]-e0.ex*T1[i],P[i][1]-e0.ey*T1[i]],B=[P[i][0]+e1.ex*T0[i],P[i][1]+e1.ey*T0[i]];
    const Ad=[A[0]-e0.ey*D[pi],A[1]+e0.ex*D[pi]],Bd=[B[0]-e1.ey*D[i],B[1]+e1.ex*D[i]];let pts;
    if(C[i]){const Ac=[P[i][0]-e0.ex*C[i],P[i][1]-e0.ey*C[i]],Bc=[P[i][0]+e1.ex*C[i],P[i][1]+e1.ey*C[i]];pts=[A,Ac,Bc,B,Bd,Q[i],Ad]}else pts=[A,P[i],B,Bd,Q[i],Ad];
    const ox=e0.ey+e1.ey,oy=-e0.ex-e1.ex,ol=Math.hypot(ox,oy)||1;
    corners.push({pts,col:rcol(r,PAL.roof),tur:r()<.5,fl:FLn[1],nx:ox/ol,ny:oy/ol,i,ch:!!C[i]})}
  // Innenhof
  const Y=bpInset(Q,Q.map(()=>2.4)),ok=Y.length>=3&&bpArea(Y)>8&&bpSimple(Y),yard=ok?Y:Q,pole=bpPole(yard,2.5);
  const kinds=pole[2]>=15?(r()<.4?'fountain':r()<.6?'play':'garden'):pole[2]>=9?'garden':'lawn';
  const res={P,Q,D,C,parcels,corners,tower,lv,seed,yard,pole,yardKind:kinds,fam:o.fam,r,
    // Hofdaten für ANIM: Mitte, Radius, Bänke (x,y,a), Gehpunkte
    benches:[],trees:[]};
  // Bänke am Hofrand und Bäume
  const yr=rng(seed*31+7);const area=Math.abs(bpArea(yard));
  const cx=pole[0],cy=pole[1],cr=kinds==='fountain'?Math.min(pole[2]*.5,10):kinds==='play'?Math.min(pole[2]*.55,9):0;
  res.feat=[cx,cy,cr];
  const nb=Math.min(4,Math.round(Math.sqrt(area)/12));for(let k=0;k<yard.length&&res.benches.length<nb;k++){const a=yard[k],b=yard[(k+1)%yard.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<18)continue;
    const t=.3+yr()*.4,ex=(b[0]-a[0])/l,ey=(b[1]-a[1])/l,x=a[0]+(b[0]-a[0])*t+(-ey)*3,y=a[1]+(b[1]-a[1])*t+ex*3;if(bpIn(yard,x,y))res.benches.push({x,y,a:Math.atan2(ey,ex)})}
  const nt=Math.max(1,Math.min(16,Math.round(area/(kinds==='garden'?210:300)))),trs=[];
  for(let k=0,tries=0;k<nt&&tries<200;tries++){const[bx0,by0,bx1,by1]=yard.reduce((m,p)=>[Math.min(m[0],p[0]),Math.min(m[1],p[1]),Math.max(m[2],p[0]),Math.max(m[3],p[1])],[1e9,1e9,-1e9,-1e9]);
    const x=bx0+yr()*(bx1-bx0),y=by0+yr()*(by1-by0),rr=3.4+yr()*2.2;if(!bpIn(yard,x,y))continue;let d=1e9;for(let i=0;i<yard.length;i++)d=Math.min(d,bpSegD(x,y,yard[i],yard[(i+1)%yard.length]));if(d<rr+1.5)continue;
    if(Math.hypot(x-cx,y-cy)<cr+rr+3.5)continue;if(trs.some(t=>Math.hypot(t.x-x,t.y-y)<t.r+rr+1.5))continue;if(res.benches.some(b=>Math.hypot(b.x-x,b.y-y)<rr+3))continue;trs.push({x,y,r:rr,s:seed*13+k});k++}
  res.trees=trs;
  if(BP_CACHE.size>80)BP_CACHE.clear();BP_CACHE.set(key,res);return res}
// ---- Zeichenhelfer ----
const bpL=(q,u,v)=>{const a=[q[0][0]+(q[1][0]-q[0][0])*u,q[0][1]+(q[1][1]-q[0][1])*u],b=[q[3][0]+(q[2][0]-q[3][0])*u,q[3][1]+(q[2][1]-q[3][1])*u];return[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v]};
function bpFill(g,pts,col){poly(g,pts);g.closePath();g.fillStyle=col;g.fill()}
function bpBand(g,p,u0,u1,v0,v1,col){bpFill(g,[bpL(p.q,u0,v0),bpL(p.q,u1,v0),bpL(p.q,u1,v1),bpL(p.q,u0,v1)],col)}
// kleiner Aufbau (Klimagerät, Kamin ...) mit Schatten: Mitte bei (u,v), Breite w entlang, Tiefe d quer (px)
function bpBox(g,p,u,v,w,d,col,sh=1.3,hi=true){const c=bpL(p.q,u,v),ex=p.ex*w/2,ey=p.ey*w/2,nx=p.nx*d/2,ny=p.ny*d/2;
  const pts=[[c[0]-ex-nx,c[1]-ey-ny],[c[0]+ex-nx,c[1]+ey-ny],[c[0]+ex+nx,c[1]+ey+ny],[c[0]-ex+nx,c[1]-ey+ny]];
  bpFill(g,pts.map(q=>[q[0]+sh,q[1]+sh]),PAL.shadow);bpFill(g,pts,col);if(hi){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=.7;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);g.lineTo(pts[1][0],pts[1][1]);g.stroke()}return c}
function bpShadowPath(g,quads,off){g.beginPath();const add=pts=>{let s=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];s+=a[0]*b[1]-b[0]*a[1]}const q=s<0?pts.slice().reverse():pts;q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
  for(const[q,d] of quads){const sh=q.map(([x,y])=>[x+d,y+d]);add(q);add(sh);for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];add([a,b,[b[0]+d,b[1]+d],[a[0]+d,a[1]+d]])}}}
function bpSnow(g,pts,k=.75){const s=SEASON.snow;if(s<.05)return;g.globalAlpha=Math.min(1,s*k);bpFill(g,pts,'#f4f7fa');g.globalAlpha=1}
function bpRoof(g,p){const q=p.q,out=[-p.nx,-p.ny],inn=[p.nx,p.ny],col=p.col;g.lineJoin='round';
  if(p.kind==='gable'){const A=[bpL(q,0,0),bpL(q,1,0),bpL(q,1,.5),bpL(q,0,.5)],B=[bpL(q,0,.5),bpL(q,1,.5),bpL(q,1,1),bpL(q,0,1)];
    bpFill(g,A,lit(col,out[0],out[1],0,.9));bpFill(g,B,lit(col,inn[0],inn[1],0,.9));
    g.strokeStyle='rgba(0,0,0,.10)';g.lineWidth=.7;g.beginPath();for(let s=3;s<p.len-1;s+=3.5){const u=s/p.len,a=bpL(q,u,.04),b=bpL(q,u,.96);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
    const m0=bpL(q,.04,.5),m1=bpL(q,.96,.5);g.strokeStyle=lighten(col,.45);g.lineWidth=1.3;g.beginPath();g.moveTo(m0[0],m0[1]);g.lineTo(m1[0],m1[1]);g.stroke();
    if(p.rnd[0]<.45){const u=.2+p.rnd[1]*.6,c=bpBox(g,p,u,.5,3.2,3.2,'#8d9196',1.6);if(p.rnd[2]<.4)bpBox(g,p,Math.min(.9,u+.2),.5,2.2,2.2,'#7d8186',1.2,false)}
    bpSnow(g,A,.8);bpSnow(g,B,.8)}
  else if(p.kind==='mansard'){const O=[bpL(q,0,0),bpL(q,1,0),bpL(q,1,.26),bpL(q,0,.26)],I=[bpL(q,0,.74),bpL(q,1,.74),bpL(q,1,1),bpL(q,0,1)],T=[bpL(q,0,.26),bpL(q,1,.26),bpL(q,1,.74),bpL(q,0,.74)];
    bpFill(g,O,lit(col,out[0],out[1],0,.95));bpFill(g,I,lit(col,inn[0],inn[1],0,.95));bpFill(g,T,lighten(col,.12));
    g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=.8;g.beginPath();for(const v of[.26,.74]){const a=bpL(q,0,v),b=bpL(q,1,v);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
    const nd=Math.floor(p.len/6.5);for(let k=0;k<nd;k++){const u=(k+.5)/nd;const c=bpL(q,u,.13);const w=2.6,e=[p.ex*w/2,p.ey*w/2],nn=[p.nx*w/2,p.ny*w/2];
      bpFill(g,[[c[0]-e[0]-nn[0]+.8,c[1]-e[1]-nn[1]+.8],[c[0]+e[0]-nn[0]+.8,c[1]+e[1]-nn[1]+.8],[c[0]+e[0]+nn[0]+.8,c[1]+e[1]+nn[1]+.8],[c[0]-e[0]+nn[0]+.8,c[1]-e[1]+nn[1]+.8]],PAL.shadow);
      bpFill(g,[[c[0]-e[0]-nn[0],c[1]-e[1]-nn[1]],[c[0]+e[0]-nn[0],c[1]+e[1]-nn[1]],[c[0]+e[0]+nn[0],c[1]+e[1]+nn[1]],[c[0]-e[0]+nn[0],c[1]-e[1]+nn[1]]],lighten(col,.38));
      g.fillStyle='rgba(40,35,45,.55)';const c2=bpL(q,u,.08);g.beginPath();g.arc(c2[0],c2[1],.7,0,7);g.fill()}
    if(p.rnd[0]<.3)bpBox(g,p,.3+p.rnd[1]*.4,.5,2.8,2.8,'#8d9196',1.4);
    bpSnow(g,O);bpSnow(g,I);bpSnow(g,T,.85)}
  else{bpFill(g,q,col);bpBand(g,p,0,1,0,.1,lit(col,out[0],out[1],0,1.7));bpBand(g,p,0,1,.9,1,lit(col,inn[0],inn[1],0,1.7));bpBand(g,p,0,1,.1,.9,'rgba(0,0,0,.05)');
    const t=p.rnd[0];
    if(t<.3&&p.len>13){const a=bpL(q,.14,.26),b=bpL(q,.86,.26),c=bpL(q,.86,.74),d=bpL(q,.14,.74);bpFill(g,[a,b,c,d],'#a9b88a');g.strokeStyle='rgba(90,70,40,.25)';g.lineWidth=.6;g.beginPath();for(let k=1;k<5;k++){const x=bpL(q,.14+.72*k/5,.26),y=bpL(q,.14+.72*k/5,.74);g.moveTo(x[0],x[1]);g.lineTo(y[0],y[1])}g.stroke();
      const um=bpL(q,.35,.5);g.fillStyle=PAL.shadow;g.beginPath();g.arc(um[0]+1,um[1]+1,2.4,0,7);g.fill();circ(g,um[0],um[1],2.3,['#c8553d','#d9a43a','#3f7d6b'][(p.rnd[3]*3)|0]);circ(g,um[0],um[1],.6,'#f6f1e6');
      const pt=bpL(q,.7,.5);circ(g,pt[0],pt[1],1.6,'#4f8a4a')}
    else if(t<.55){const a=bpL(q,.2,.3),b=bpL(q,.8,.3),c=bpL(q,.8,.62),d=bpL(q,.2,.62);bpFill(g,[a,b,c,d],'#2c4a72');g.strokeStyle='rgba(160,200,240,.5)';g.lineWidth=.5;g.beginPath();const N=Math.max(2,Math.round(p.len/5));for(let k=1;k<N;k++){const x=bpL(q,.2+.6*k/N,.3),y=bpL(q,.2+.6*k/N,.62);g.moveTo(x[0],x[1]);g.lineTo(y[0],y[1])}g.stroke()}
    else{bpBox(g,p,.3,.5,4,3.4,'#8d9196',1.5);if(p.rnd[1]<.6)bpBox(g,p,.68,.45,3,3,'#a7acb1',1.3);if(p.rnd[2]<.4)bpBox(g,p,.5,.55,3,2.2,'#9ec4d8',1)}
    bpSnow(g,q,.85)}
  g.strokeStyle=darken(col,.38);g.lineWidth=1;poly(g,q);g.closePath();g.stroke();
  if(p.len>11){g.save();g.setLineDash([2.6,2.2]);g.strokeStyle='rgba(255,250,235,.5)';g.lineWidth=.8;poly(g,[bpL(q,.5/p.len*3,.12),bpL(q,1-1.5/p.len*2,.12),bpL(q,1-1.5/p.len*2,.88),bpL(q,.5/p.len*3,.88)]);g.closePath();g.stroke();g.restore()}
  // Fenster-Striche an der Traufe (Strassenseite) und am Hof
  g.strokeStyle='rgba(32,28,40,.4)';g.lineWidth=1;g.beginPath();const sp=4.4,nw=Math.max(1,Math.floor(p.len/sp));for(let k=0;k<nw;k++){const u=(k+.5)/nw;const a=bpL(q,u,.02),b=bpL(q,u,p.kind==='mansard'?.07:.1);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}
  if(p.kind!=='mansard')for(let k=0;k<nw;k++){const u=(k+.5)/nw;const a=bpL(q,u,.93),b=bpL(q,u,.99);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
  // Kamine
  if(p.kind==='gable'&&p.rnd[3]<.4){const u=.15+p.rnd[2]*.7;bpBox(g,p,u,.5,2.6,2.6,'#8a5a48',1.6)}}
function bpAwning(g,p,k){const u=.5,c=bpL(p.q,u,0),w=Math.min(10,p.len-3),e=[p.ex,p.ey],dpt=2.8,col=['#c8553d','#3f7d6b','#2f5d8a','#d9a43a'][(p.rnd[1]*4)|0],n=Math.max(2,Math.round(w/3));
  for(let i=0;i<n;i++){const s0=-w/2+w*i/n,s1=-w/2+w*(i+1)/n;const a=[c[0]+e[0]*s0,c[1]+e[1]*s0],b=[c[0]+e[0]*s1,c[1]+e[1]*s1],o=[-p.nx*dpt,-p.ny*dpt];
    bpFill(g,[a,b,[b[0]+o[0],b[1]+o[1]],[a[0]+o[0],a[1]+o[1]]],i%2?'#f6f1e6':col)}}
// ---- Hauptfunktion ----
function blockPoly(g,pg,o={}){const L=bpLayout(pg,o);
  const S=SEASON,P=L.P,Q=L.Q,r=L.r;g.save();g.lineJoin='round';g.lineCap='round';
  // Grundfläche (Pflaster der Parzellen)
  bpFill(g,P,bpMix('#d9d0bb','#f1f4f7',S.snow*.7));g.strokeStyle='rgba(60,50,35,.25)';g.lineWidth=1;poly(g,P);g.closePath();g.stroke();
  // Innenhof: Rasen, Hecke, Details
  const Y=L.yard;let lawn=bpMix(lighten(PAL.grass,.06),'#c4b25e',S.fall*.35);lawn=bpMix(lawn,'#eef3f6',S.snow*.85);
  bpFill(g,Q,bpMix(darken(PAL.grass,.18),'#dfe7ec',S.snow*.7));bpFill(g,Y,lawn);
  g.strokeStyle='#d6cdb9';g.lineWidth=1.4;poly(g,Q);g.closePath();g.stroke();
  const[cx,cy,cr]=L.feat;
  if(S.bloom>.25&&S.snow<.2){const rr=rng(L.seed*5+1);for(let i=0;i<22;i++){const x=cx+(rr()-.5)*L.pole[2]*2.4,y=cy+(rr()-.5)*L.pole[2]*2.4;if(bpIn(Y,x,y)&&Math.hypot(x-cx,y-cy)>cr+2){circ(g,x,y,.6,['#f6f1e6','#e8c240','#e08a9a'][i%3])}}}
  // Wege: Pflasterring und Kreuz zur nächsten Hofkante
  const paved=bpMix('#d6cdb9','#f1f4f7',S.snow*.7);
  if(L.yardKind!=='lawn'){const X=bpInset(Y,Y.map(()=>3.2));if(X.length>=3&&bpArea(X)>14&&bpSimple(X)&&L.yardKind==='garden'){g.strokeStyle=paved;g.lineWidth=2.4;poly(g,X);g.closePath();g.stroke()}
    if(cr>0){g.strokeStyle=paved;g.lineWidth=2.6;for(let k=0;k<4;k++){const an=k*Math.PI/2+L.seed%7*.1;let t=cr;while(t<L.pole[2]*3&&bpIn(Y,cx+Math.cos(an)*t,cy+Math.sin(an)*t))t+=2;g.beginPath();g.moveTo(cx+Math.cos(an)*cr,cy+Math.sin(an)*cr);g.lineTo(cx+Math.cos(an)*(t-1),cy+Math.sin(an)*(t-1));g.stroke()}
      g.fillStyle=paved;g.beginPath();g.arc(cx,cy,cr+2.2,0,7);g.fill()}}
  if(L.yardKind==='fountain'){circ(g,cx+.8,cy+.8,cr*.62,PAL.shadow);circ(g,cx,cy,cr*.62,'#b9b09a');circ(g,cx,cy,cr*.5,PAL.water);circ(g,cx,cy,cr*.14,'#e6edf0');circ(g,cx-cr*.15,cy-cr*.15,cr*.07,'rgba(255,255,255,.7)');
    if(S.snow>.4){circ(g,cx,cy,cr*.5,'rgba(235,242,248,.8)')}}
  else if(L.yardKind==='play'){const s=cr*1.45,x=cx-s/2,y=cy-s/2;g.fillStyle='#8a6a3f';g.fillRect(x-1,y-1,s+2,s+2);g.fillStyle=bpMix('#e3cd97','#f1f4f7',S.snow*.7);g.fillRect(x,y,s,s);
    g.fillStyle=PAL.shadow;g.fillRect(x+3.5,y+s*.2,2.2,s*.6);g.fillStyle='#c8553d';g.fillRect(x+2.5,y+s*.2-.5,2.2,s*.6);g.fillStyle='#2f5d8a';g.fillRect(x+s-5.5,y+2,1.2,s-4);g.fillRect(x+s-2.8,y+2,1.2,s-4);g.fillStyle='#d9a43a';g.fillRect(x+s-5.5,y+s/2-.5,4,1.1)}
  for(const b of L.benches){g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillStyle=PAL.shadow;g.fillRect(-2.4+.9,-.9+.9,4.8,1.8);g.fillStyle='#9a6b3f';g.fillRect(-2.4,-.9,4.8,1.8);g.fillStyle='#7a5230';g.fillRect(-2.4,-.9,4.8,.5);g.restore()}
  // Schatten der Randbebauung (auf Hof und Umgebung)
  const quads=L.parcels.map(p=>[p.q,p.kind==='tower'?p.ht*.55:p.fl*1.5]).concat(L.corners.map(c=>[c.pts,c.fl*1.5]));bpShadowPath(g,quads);g.fillStyle=PAL.shadow;g.fill();
  // Bäume im Hof
  for(const t of L.trees){g.save();g.translate(t.x,t.y);tree(g,t.r,t.s,0);g.restore()}
  // Dächer
  for(const p of L.parcels)if(p.kind!=='tower')bpRoof(g,p);
  for(const c of L.corners){const pts=c.pts,cc=c.col;let mx=0,my=0;for(const q of pts){mx+=q[0];my+=q[1]}mx/=pts.length;my/=pts.length;
    for(let k=0;k<pts.length;k++){const a=pts[k],b=pts[(k+1)%pts.length],ex=b[0]-a[0],ey=b[1]-a[1],l=Math.hypot(ex,ey);if(l<.5)continue;let nx=ey/l,ny=-ex/l;if(nx*((a[0]+b[0])/2-mx)+ny*((a[1]+b[1])/2-my)<0){nx=-nx;ny=-ny}
      bpFill(g,[a,b,[mx,my]],lit(cc,nx,ny,0,1.05))}
    g.strokeStyle=lighten(cc,.4);g.lineWidth=.9;g.beginPath();for(const q of pts){g.moveTo(mx,my);g.lineTo(q[0],q[1])}g.stroke();
    g.strokeStyle=darken(cc,.38);g.lineWidth=1;poly(g,pts);g.closePath();g.stroke();
    if(c.tur){circ(g,mx+.9,my+.9,2.6,PAL.shadow);circ(g,mx,my,2.5,lighten(cc,.3));circ(g,mx-.5,my-.5,1.1,'#fff6d8')}
    else{g.fillStyle=PAL.shadow;g.fillRect(mx-1.2+.8,my-1.2+.8,3.4,3);g.fillStyle='#8a5a48';g.fillRect(mx-1.7,my-1.5,3.4,3);g.fillStyle='#3a2a24';g.fillRect(mx-.8,my-.6,1.6,1.2)}
    // Dachfenster an den langen Seiten
    for(let k=0;k<pts.length;k++){const a=pts[k],b=pts[(k+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<12)continue;const t=.5,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,wx=x*.6+mx*.4,wy=y*.6+my*.4;
      g.fillStyle=PAL.shadow;g.fillRect(wx-1.5+.7,wy-1.5+.7,3,3);g.fillStyle=lighten(cc,.4);g.fillRect(wx-1.5,wy-1.5,3,3);g.fillStyle='rgba(40,35,45,.6)';g.fillRect(wx-.7,wy-.7,1.4,1.4)}
    bpSnow(g,pts)}
  // Balkone zum Hof (nur ab Stufe 2) und Markisen an der Strasse
  for(const p of L.parcels)if(p.bal&&p.kind!=='tower'){for(const u of[.3,.7]){const c=bpL(p.q,u,1),w=5,d=2.2,e=[p.ex*w/2,p.ey*w/2],nn=[p.nx*d,p.ny*d];
    bpFill(g,[[c[0]-e[0]+1,c[1]-e[1]+1],[c[0]+e[0]+1,c[1]+e[1]+1],[c[0]+e[0]+nn[0]+1,c[1]+e[1]+nn[1]+1],[c[0]-e[0]+nn[0]+1,c[1]-e[1]+nn[1]+1]],PAL.shadow);
    bpFill(g,[[c[0]-e[0],c[1]-e[1]],[c[0]+e[0],c[1]+e[1]],[c[0]+e[0]+nn[0],c[1]+e[1]+nn[1]],[c[0]-e[0]+nn[0],c[1]-e[1]+nn[1]]],'#cfc8b6')}}
  for(const p of L.parcels)if(p.shop&&p.kind!=='tower')bpAwning(g,p);
  // Turm auf der Randbebauung
  if(L.tower){const p=L.tower,q=p.q,col=p.col,cx0=(q[0][0]+q[2][0])/2,cy0=(q[0][1]+q[2][1])/2;
    bpFill(g,q,col);const out=[-p.nx,-p.ny],inn=[p.nx,p.ny],hn=[p.ex,p.ey];
    bpBand(g,p,0,1,0,.1,'#a9cde3');bpBand(g,p,0,1,.9,1,lit(col,inn[0],inn[1],0,1.6));bpBand(g,p,0,.1,0,1,lit(col,-hn[0],-hn[1],0,1.6));bpBand(g,p,.9,1,0,1,lit(col,hn[0],hn[1],0,1.6));
    g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=.7;g.beginPath();for(let u=.18;u<.86;u+=.1){const a=bpL(q,u,.12),b=bpL(q,u,.88);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
    const ca=bpL(q,.5,.5);bpBox(g,p,.32,.5,6,5,'#8d9196',2.2);bpBox(g,p,.68,.55,4.5,4,'#8d9196',1.8);circ(g,ca[0],ca[1],1.4,'#d9d4c6');
    g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;poly(g,q);g.closePath();g.stroke();bpSnow(g,q,.6)}
  g.restore()}
// Nachtfenster, gleiche Aufrufe wie blockPoly (nach nightTint zeichnen)
function blockPolyWindows(g,pg,o={}){const k=DAY.lightsOn;if(k<.02)return;const L=bpLayout(pg,o),time=o.time||0,share=o.share??winShare(DAY.h),seed=L.seed;g.save();g.globalCompositeOperation='lighter';
  let idx=0;for(const p of L.parcels){idx++;const nw=Math.max(1,Math.floor(p.len/4.4)),tw=p.kind==='tower';
    for(let side=0;side<2;side++)for(let i=0;i<nw;i++){const on=hash(seed+idx,i+side*37,Math.floor(time/(25+hash(seed,i,idx)*50)))<share*(tw?.9:1);if(!on)continue;
      const c=bpL(p.q,(i+.5)/nw,side?.96:.05),fl=.85+.15*Math.sin(time*2+i+idx);g.fillStyle=`rgba(255,215,140,${(.9*k*fl).toFixed(3)})`;g.fillRect(c[0]-.8,c[1]-.8,1.6,1.6);
      if((i+idx)%3===0)blob(g,c[0],c[1],tw?4:5,'#ffc469','f',(tw?.15:.24)*k)}
    if(p.shop&&!tw&&hash(seed+idx,3,Math.floor(time/80))<share){const c=bpL(p.q,.5,0);blob(g,c[0]-p.nx*3,c[1]-p.ny*3,7,'#ffc469','f',.22*k)}}
  const yc=L.pole;if(L.yardKind==='fountain'||L.yardKind==='play')blob(g,L.feat[0],L.feat[1],L.feat[2]*2.2,'#ffe0a0','l',.16*k);
  g.restore()}
// Infos für ANIM/Spiel: Hofpolygon, Mitte, freier Radius, Bänke [{x,y,a}], Hofart 'fountain'|'play'|'garden'|'lawn'
function blockPolyInfo(pg,o={}){const L=bpLayout(pg,o);return{yard:L.yard,center:[L.pole[0],L.pole[1]],radius:L.pole[2],kind:L.yardKind,feature:L.feat,benches:L.benches,trees:L.trees.map(t=>({x:t.x,y:t.y,r:t.r})),towerRect:L.tower?L.tower.q:null}}
