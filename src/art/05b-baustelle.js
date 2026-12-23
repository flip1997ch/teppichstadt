// ---------- Baustelle v2: echte Grundrissform, Varianten nach Grösse/Seed, Bauleute, Bagger, Kran mit fester Länge ----------
// ART.construction(g,w,h,progress,t,a,{seed,poly,lite}) – Ursprung = Gebäudemitte (lokal, Front -y); poly = Grundriss in denselben lokalen Koordinaten (sonst Rechteck w x h)
const CONS_L=new Map();
function consPip(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function consEdgeD(P,x,y){let m=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,k=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l));m=Math.min(m,Math.hypot(x-a[0]-k*dx,y-a[1]-k*dy))}return m}
function consPath(g,P){g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1]);g.closePath()}
// Polygon versetzen: d>0 nach aussen, d<0 nach innen (Gehrung, auch für L-Formen); sg>0 = Umlaufsinn, bei dem (dy,-dx) nach aussen zeigt
function consOff(P,d){const n=P.length;let A=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1,N=[];
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;N.push(sg>0?[dy/l,-dx/l]:[-dy/l,dx/l])}
  return{sg,pts:P.map((q,i)=>{const n1=N[(i+n-1)%n],n2=N[i],dt=1+n1[0]*n2[0]+n1[1]*n2[1],k=d/Math.max(dt,.45);return[q[0]+(n1[0]+n2[0])*k,q[1]+(n1[1]+n2[1])*k]})}}
const sm=k=>k*k*(3-2*k),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// Plätze für Kran, Stapel, Container usw. – einmal je Baustelle berechnet und gemerkt
function consLayout(w,h,poly,seed){
  const key=seed+'|'+(w|0)+'|'+(h|0)+'|'+(poly?poly.length+':'+(poly.reduce((s,p)=>s+p[0]*3+p[1],0)|0):0);let Ly=CONS_L.get(key);if(Ly)return Ly;if(CONS_L.size>160)CONS_L.clear();
  const R=rng(seed*7+3),P=poly||[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  const hw=Math.max(4,(x1-x0)/2),hh=Math.max(4,(y1-y0)/2),cx=(x0+x1)/2,cy=(y0+y1)/2,area=hw*hh*4,s=cl(Math.min(hw,hh)*2/30,.6,2);
  const cand=[];for(let x=x0+3;x<=x1-3;x+=3)for(let y=y0+3;y<=y1-3;y+=3)if(consPip(P,x,y)){const e=consEdgeD(P,x,y);if(e>=4)cand.push([x,y,e])}
  if(cand.length<6){cand.length=0;for(let x=x0+3;x<=x1-3;x+=3)for(let y=y0+3;y<=y1-3;y+=3)if(consPip(P,x,y)){const e=consEdgeD(P,x,y);if(e>=2.2)cand.push([x,y,e])}}
  if(!cand.length)cand.push([cx,cy,3]);
  const best=(f,r=0)=>{let b=cand[0],bs=-1e9,ok=cand.filter(c=>c[2]+2>=r);if(!ok.length)ok=cand;for(const c of ok){const v=f(c)+R()*2.5;if(v>bs){bs=v;b=c}}return b},d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const mid=best(c=>-d(c,[cx,cy])*10),tower=area>=2200||(!!poly&&area>=900),mobile=!tower&&area>=420&&(seed%2===0||area>=900);
  const L=tower?cl(Math.max(hw,hh)*1.1+8,24,42):mobile?cl(Math.max(hw,hh)*.9+6,12,20):0;
  const cr=best(c=>-Math.abs(d(c,mid)-(L?L*.5:12)),tower?4:mobile?7:0);
  const taken=[mid,cr],far=c=>taken.reduce((m,q)=>Math.min(m,d(c,q)),99);
  const pile=best(c=>-Math.abs(d(c,cr)-(L?L*.6:12))+Math.min(far(c),10),4.5);taken.push(pile);
  const cab=best(c=>Math.min(far(c),14)-c[2]*.5,5.8*s);taken.push(cab);
  const mix=best(c=>Math.min(far(c),14)-c[2]*.5,5.5*s);taken.push(mix);
  const mound=best(c=>Math.min(far(c),16)-c[2]*.3,3.5);taken.push(mound);
  const exc=best(c=>-Math.abs(d(c,mid)-9*s)+Math.min(far(c),8)*.5,6*s);
  const lamp=best(c=>-c[2]*2+d(c,mid)*.2),big=area>2500,pile2=big?best(c=>Math.min(far(c),16)-c[2]*.3,5.5):null;if(pile2)taken.push(pile2);const cab2=big?best(c=>Math.min(far(c),16)-c[2]*.5,5*s):null;
  const ex=[];if(area>=1200){const T=['pal','pipe','dump','wc','sand','bar','truck','pal','cone','bag'],n=cl(Math.floor(area/550),3,16);for(let i=0;i<n;i++){const k=T[(R()*T.length)|0],es=Math.max(.8,s*.8),rk=(k==='truck'?7:k==='dump'||k==='pipe'?5:3.6)*es,c=best(q=>Math.min(far(q),14)-q[2]*.25,rk);taken.push(c);ex.push({x:c[0],y:c[1],es,k,r:R()*6.28})}}
  const F=consOff(P,3).pts,sgn=consOff(P,0).sg,Iin=consOff(P,-Math.min(3,Math.min(hw,hh)*.22)).pts;
  let gi=0,gy=1e9;for(let i=0;i<F.length;i++){const m=(F[i][1]+F[(i+1)%F.length][1])/2;if(m<gy){gy=m;gi=i}}
  const ga=F[gi],gb=F[(gi+1)%F.length],gate=[(ga[0]+gb[0])/2,(ga[1]+gb[1])/2];
  const lampF=F[(gi+2)%F.length];
  Ly={ex,P,F,I:Iin,sg:sgn,gi,gate,mid,cr,pile,pile2,cab2,cab,mix,mound,exc,lamp:lampF,L,tower,mobile,hw,hh,cx,cy,area,s,
    nw:cl(Math.round(Math.sqrt(area)/7),1,9),cabCol:['#3d74c8','#e0a63a','#4f9c8f','#c8553d','#e8e4da'][seed%5],exOn:area>=250};
  CONS_L.set(key,Ly);return Ly}
// Bauarbeiter von oben: Schatten, Arme, Weste, Helm. pose walk|carry|hammer|stand|dig
function consWk(g,x,y,ang,o){const s=o.s||1,t=o.t||0;g.save();g.translate(x,y);g.scale(s,s);
  g.fillStyle=PAL.shadow;g.beginPath();g.ellipse(.9,1.1,1.9,1.4,0,0,7);g.fill();g.rotate(ang);
  const sw=o.pose==='walk'||o.pose==='carry'?Math.sin(t*9)*1.1:0,hm=Math.sin(t*8);
  g.strokeStyle=o.vest;g.lineWidth=.85;g.lineCap='round';g.beginPath();
  if(o.pose==='carry'||o.barrow){g.moveTo(0,-1.5);g.lineTo(2.4,-1.2);g.moveTo(0,1.5);g.lineTo(2.4,1.2)}
  else if(o.pose==='hammer'){g.moveTo(0,-1.5);g.lineTo(1,-1.6);g.moveTo(0,1.5);g.lineTo(2+hm*1.5,.8)}
  else if(o.pose==='dig'){g.moveTo(0,-1.5);g.lineTo(1.6+hm*.8,-.6);g.moveTo(0,1.5);g.lineTo(1.6+hm*.8,.6)}
  else{g.moveTo(0,-1.5);g.lineTo(sw,-1.9);g.moveTo(0,1.5);g.lineTo(-sw,1.9)}g.stroke();
  if(o.pose==='carry'){g.fillStyle='#e0c08a';g.fillRect(1.4,-1.6,4,3.2);g.fillStyle='#c79a5c';g.fillRect(1.4,-.4,4,.8)}
  if(o.barrow){g.fillStyle='#7a8a96';g.fillRect(2.4,-1.5,3.6,3);g.fillStyle=o.load?'#9c8560':'#aab4bc';g.fillRect(2.9,-1,2.6,2);circ(g,6.3,0,.8,'#2b2b2b')}
  if(o.pose==='hammer'){g.fillStyle='#4a4f54';g.fillRect(2+hm*1.5,.5,1.1,.7);if(hm>.9){g.fillStyle='#fff6c0';circ(g,3.6,.8,.7,'#fff6c0')}}
  if(o.pose==='dig'){g.strokeStyle='#8a6a4a';g.lineWidth=.5;g.beginPath();g.moveTo(1.2+hm*.8,0);g.lineTo(3.6+hm*.8,0);g.stroke();g.fillStyle='#aab4bc';g.fillRect(3.4+hm*.8,-.7,1.2,1.4)}
  g.fillStyle=o.vest;g.beginPath();g.ellipse(0,0,1.3,2.1,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.fillRect(-.5,-2,.5,4);
  circ(g,.3,0,1.1,'#e9b98f');circ(g,.1,0,1.35,o.hat);circ(g,-.3,-.4,.5,'rgba(255,255,255,.5)');g.restore()}
function consExcavator(g,P,t,a,s,mid,mound,p){ // P=Standort
  const[ex,ey]=P,ap=Math.atan2(mid[1]-ey,mid[0]-ex),am=Math.atan2(mound[1]-ey,mound[0]-ex),dd=((am-ap+9.4248)%6.2832)-3.1416,u=(t%7)/7,k=u<.5?sm(u*2):sm(2-u*2),th=ap+dd*k;
  const dp=Math.hypot(mid[0]-ex,mid[1]-ey),dm=Math.hypot(mound[0]-ex,mound[1]-ey),ext=cl(dp+(dm-dp)*k,4,13*s+3);
  g.save();g.translate(ex,ey);g.scale(s,s);g.rotate(ap);
  g.fillStyle=PAL.shadow;rr(g,-4+1.5,-2.5+2,8,5,1.2);g.fill();
  for(const q of[-2.6,2.6]){g.fillStyle='#2f3438';rr(g,-4,q-1,8,2,1);g.fill();g.fillStyle='#4a5258';for(let i=-3;i<4;i+=2)g.fillRect(i,q-.9,.5,1.8)}
  g.rotate(th-ap);
  g.fillStyle=PAL.shadow;g.beginPath();g.arc(1.2,1.6,2.8,0,7);g.fill();g.strokeStyle='#caa02c';g.lineWidth=1.5;g.beginPath();g.moveTo(0,0);g.lineTo(ext/s,0);g.stroke();
  g.fillStyle='#e8c240';rr(g,-2.6,-2,5,4,1.2);g.fill();g.fillStyle='#bfe0ea';g.fillRect(.4,-1.3,1.6,2.6);g.fillStyle='#3f4a55';g.fillRect(-2.6,-.6,1,1.2);
  g.fillStyle='#4a4f54';g.beginPath();g.moveTo(ext/s-.4,-1.6);g.lineTo(ext/s+1.8,-1.1);g.lineTo(ext/s+1.8,1.1);g.lineTo(ext/s-.4,1.6);g.fill();g.restore()}
function consCrane(g,Ly,t,seed,p){ // Turmkran (feste Länge) oder Mobilkran: schwenkt Last vom Stapel zur Baustelle
  const[bx,by]=Ly.cr,L=Ly.L,mob=Ly.mobile,per=mob?11:15,u=((t+seed%7)%per)/per;
  const tgt=[Ly.mid[0],Ly.mid[1]],pl=Ly.pile;
  const pos=q=>{const dx=q[0]-bx,dy=q[1]-by;return[Math.atan2(dy,dx),cl(Math.hypot(dx,dy),mob?3:5,L)]};
  const A=pos(pl),B=pos(tgt);let da=((B[0]-A[0]+9.4248)%6.2832)-3.1416,th,r,lift=0,load=0;
  if(u<.15){th=B[0]+((A[0]-B[0]+9.4248)%6.2832-3.1416)*sm(u/.15);r=B[1]+(A[1]-B[1])*sm(u/.15)}
  else if(u<.3){th=A[0];r=A[1];lift=0;load=(u-.15)/.15>.5?1:0}
  else if(u<.42){th=A[0];r=A[1];lift=sm((u-.3)/.12);load=1}
  else if(u<.72){const k=sm((u-.42)/.3);th=A[0]+da*k;r=A[1]+(B[1]-A[1])*k;lift=1;load=1}
  else if(u<.84){th=B[0];r=B[1];lift=1-sm((u-.72)/.12);load=lift>0?1:0}
  else{th=B[0];r=B[1]}
  const tx=bx+Math.cos(th)*r,ty=by+Math.sin(th)*r,ca=Math.cos(th),sa=Math.sin(th);
  g.save();
  if(mob){ // Fahrzeug unten, Ausleger von der Mitte
    g.save();g.translate(bx,by);g.rotate(Math.atan2(Ly.mid[1]-by,Ly.mid[0]-bx));g.fillStyle=PAL.shadow;rr(g,-6+1.5,-2.4+2,12,5,1);g.fill();
    g.fillStyle='#c8553d';rr(g,-6,-2.4,12,4.8,1.2);g.fill();g.fillStyle='#e8e4da';g.fillRect(3.4,-2,2.2,4);g.fillStyle='#bfe0ea';g.fillRect(4,-1.4,1.2,2.8);g.fillStyle='#2f3438';for(const q of[-5,-1,2])for(const sdy of[-2.8,2.8])g.fillRect(q,sdy-.6,2,1.2);
    g.strokeStyle='#caa02c';g.lineWidth=1.1;for(const sdy of[-4.2,4.2]){g.beginPath();g.moveTo(-4,sdy*.55);g.lineTo(-4,sdy);g.moveTo(3,sdy*.55);g.lineTo(3,sdy);g.stroke()}g.restore();
    g.strokeStyle=PAL.shadow;g.lineWidth=1.3;g.beginPath();g.moveTo(bx+1.5,by+2);g.lineTo(tx+1.5+lift*2,ty+2+lift*3);g.stroke();
    g.strokeStyle='#e8c240';g.lineWidth=1.3;g.beginPath();g.moveTo(bx,by);g.lineTo(tx,ty);g.stroke();g.strokeStyle='#8a6a1a';g.lineWidth=.4;g.stroke()}
  else{ // Turmkran
    const J=L,CW=L*.28;
    g.fillStyle=PAL.shadow;g.fillRect(bx-3+2,by-3+3,6,6);
    // Auslegerschatten (Höhe -> Versatz)
    g.save();g.translate(3,4.5);g.globalAlpha=.55;g.strokeStyle=PAL.shadow;g.lineWidth=1.6;g.beginPath();g.moveTo(bx-ca*CW,by-sa*CW);g.lineTo(bx+ca*J,by+sa*J);g.stroke();g.restore();
    g.fillStyle='#9aa3aa';g.fillRect(bx-3,by-3,6,6);g.fillStyle='#e8c240';g.fillRect(bx-1.9,by-1.9,3.8,3.8);g.strokeStyle='#8a6a1a';g.lineWidth=.4;g.beginPath();g.moveTo(bx-1.9,by-1.9);g.lineTo(bx+1.9,by+1.9);g.moveTo(bx+1.9,by-1.9);g.lineTo(bx-1.9,by+1.9);g.stroke();
    g.save();g.translate(bx,by);g.rotate(th);
    g.fillStyle='#e8c240';g.fillRect(-CW,-.8,CW+J,1.6);g.strokeStyle='#8a6a1a';g.lineWidth=.35;for(let k=-CW;k<J;k+=2.6){g.beginPath();g.moveTo(k,-.8);g.lineTo(k+1.3,.8);g.stroke()}
    g.fillStyle='#6b7278';g.fillRect(-CW,-1.6,CW*.45,3.2);g.fillStyle='#e8c240';g.fillRect(-1.8,-1.6,3.6,3.2);g.fillStyle='#bfe0ea';g.fillRect(.2,-1,1.2,2);
    g.fillStyle='#3f4a55';g.fillRect(r-.9,-1.1,1.8,2.2);g.restore()}
  // Seil, Haken, Last (Last höher = Schatten weiter weg)
  const hz=1+lift*3;if(load||lift){g.fillStyle=PAL.shadow;g.fillRect(tx+hz-1.6,ty+hz-1,3.2,2)}
  g.strokeStyle='#2b2b2b';g.lineWidth=.35;g.beginPath();g.moveTo(tx,ty);g.lineTo(tx-lift*.8,ty-lift*1.2);g.stroke();
  if(load){g.fillStyle='#e3c79a';g.fillRect(tx-lift*.8-1.8,ty-lift*1.2-1,3.6,2);g.fillStyle='#b88a4a';g.fillRect(tx-lift*.8-1.8,ty-lift*1.2-.2,3.6,.5)}
  circ(g,tx-lift*.8,ty-lift*1.2,.55,'#caa02c');g.restore();return load&&u>.7&&u<.74}
function consExtra(g,e,s,t){g.save();g.translate(e.x,e.y);g.rotate(e.k==='truck'?e.r:0);g.scale(s,s);const sh=(x,y,w,h)=>{g.fillStyle=PAL.shadow;g.fillRect(x+1.2,y+1.6,w,h)};
  if(e.k==='pal'){sh(-3,-2,6,4);for(let i=0;i<3;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#c9b79a':'#b9a888';g.fillRect(-3+i*2,-2+j*2,1.9,1.9)}}
  else if(e.k==='pipe'){sh(-4,-1.5,8,3);for(let i=0;i<3;i++){circ(g,-3+i*3,-.4,1.2,'#5a6a7a');circ(g,-3+i*3,-.4,.6,'#2f3a44')}circ(g,-1.5,1.1,1.2,'#6a7a8a');circ(g,1.5,1.1,1.2,'#6a7a8a')}
  else if(e.k==='dump'){sh(-4,-2.2,8,4.4);g.fillStyle='#4f8f4a';rr(g,-4,-2.2,8,4.4,.6);g.fill();g.fillStyle='#3a6f38';g.fillRect(-3.4,-1.6,6.8,3.2);g.fillStyle='#8a6a4a';g.fillRect(-2,-1,2,1.2);g.fillRect(.5,-.4,2,1.2)}
  else if(e.k==='wc'){sh(-1.4,-1.4,2.8,2.8);g.fillStyle='#3d74c8';g.fillRect(-1.4,-1.4,2.8,2.8);g.fillStyle='#e8e4da';g.fillRect(-1.4,-1.4,2.8,.8)}
  else if(e.k==='sand'){circ(g,1,1.2,3,PAL.shadow);circ(g,0,0,3,'#d9c28a');circ(g,-.8,-.9,1.6,'#ecd9a4')}
  else if(e.k==='bar'){for(const[x,y,c] of[[-1.6,-1.3,'#c8553d'],[1.6,.8,'#3d74c8'],[-.6,1.6,'#e0a63a']]){circ(g,x+.9,y+1,1.5,PAL.shadow);circ(g,x,y,1.5,c);circ(g,x,y,.9,darken(c,.2))}}
  else if(e.k==='cone'){for(const[x,y] of[[-2,0],[0,1],[2,-.4]]){circ(g,x+.5,y+.6,.9,PAL.shadow);circ(g,x,y,.9,'#ef7a2a');circ(g,x,y,.4,'#fff6e0')}}
  else if(e.k==='bag'){sh(-2.4,-1.6,4.8,3.2);for(let i=0;i<4;i++){g.fillStyle=i%2?'#e8e4da':'#d8d2c2';g.fillRect(-2.4+i*1.2,-1.6+(i%2)*1.6,1.1,1.6)}}
  else if(e.k==='truck'){g.fillStyle=PAL.shadow;rr(g,-6+1.5,-2.6+2,13,5.2,.8);g.fill();g.fillStyle='#8a8f96';rr(g,-6,-2.6,9,5.2,.6);g.fill();g.fillStyle='#9c8560';g.fillRect(-5.3,-1.9,7.6,3.8);g.fillStyle='#e0a63a';rr(g,3.2,-2.4,3.6,4.8,.8);g.fill();g.fillStyle='#bfe0ea';g.fillRect(5,-1.7,1.2,3.4);g.fillStyle='#2f3438';for(const x of[-4,-1,4.6]){g.fillRect(x-.8,-3,1.6,.7);g.fillRect(x-.8,2.3,1.6,.7)}}
  g.restore()}
function construction(g,w,h,progress=.5,t=0,a=0,o={}){
  const rf=o.roof||{flat:false,col:'#b5573a'},seed=o.seed||1,Ly=consLayout(w,h,o.poly,seed),p=progress,lite=!!o.lite,s=Ly.s,P=Ly.P,R=rng(seed*13+5);
  g.save();g.lineJoin='round';
  // Boden: Aushub, dann Betonplatte
  const up=!!o.up,kd=o.kind||'R',plaza=kd==='M'||kd==='Z',strip=kd==='FP',hafen=kd==='H',roofOk=!plaza&&!strip&&('RCIBXKEA'.includes(kd)),ga=strip?1:up?0:plaza?1:cl((.55-p)/.17,0,1),fa=1-cl((p-.93)/.07,0,1);
  if(ga>0){g.globalAlpha=ga;consPath(g,P);g.fillStyle=strip&&p>=.12?'#6a6e73':p<.28?'#a99069':'#b9b4a6';g.fill();
    if(p<(strip?.12:.3)){g.save();consPath(g,P);g.clip();const k=Math.min(1,p/.12);g.fillStyle='#7a6544';g.translate(Ly.cx,Ly.cy);g.scale(1-.22+.06*(1-k),1-.22+.06*(1-k));g.translate(-Ly.cx,-Ly.cy);consPath(g,P);g.fill();g.restore()}
    else if(strip){const ks=cl((p-.28)/.6,0,1),vv=Ly.hh>Ly.hw;g.save();consPath(g,P);g.clip();g.translate(Ly.cx,Ly.cy);if(vv)g.rotate(Math.PI/2);const AA=vv?Ly.hh:Ly.hw,BB=vv?Ly.hw:Ly.hh;g.fillStyle='#55595e';g.fillRect(-AA,-BB*.28,AA*2*ks,BB*.56);g.strokeStyle='#eee8d8';g.lineWidth=.7;g.setLineDash([3,3]);g.beginPath();g.moveTo(-AA,0);g.lineTo(-AA+AA*2*ks,0);g.stroke();g.setLineDash([]);g.lineWidth=.5;for(const y of[-BB*.28,BB*.28]){g.beginPath();g.moveTo(-AA,y);g.lineTo(-AA+AA*2*ks,y);g.stroke()}g.restore()}
    else{g.strokeStyle='rgba(60,60,60,.35)';g.lineWidth=.4;g.save();consPath(g,P);g.clip();for(let x=Ly.cx-Ly.hw;x<Ly.cx+Ly.hw;x+=3){g.beginPath();g.moveTo(x,Ly.cy-Ly.hh);g.lineTo(x,Ly.cy+Ly.hh);g.stroke()}for(let y=Ly.cy-Ly.hh;y<Ly.cy+Ly.hh;y+=3){g.beginPath();g.moveTo(Ly.cx-Ly.hw,y);g.lineTo(Ly.cx+Ly.hw,y);g.stroke()}g.restore()}
    g.strokeStyle='#7a6a4a';g.lineWidth=.8;g.setLineDash([2,2]);consPath(g,P);g.stroke();g.setLineDash([]);g.globalAlpha=1}
  const I=!up&&!plaza&&!strip&&!hafen&&p>.3?Ly.I:null;
  if(I){consPath(g,I);g.fillStyle='#8f8366';g.fill()} // offener Innenraum, bleibt sichtbar bis das Dach ihn deckt
  g.globalAlpha=fa;
  // Erdhaufen (wächst beim Aushub), Sand
  if(!up){const[mx,my]=Ly.mound,mr0=(1.6+Math.min(p/.3,1)*3.2)*s*(Ly.area<400?.7:1),mr=Math.min(mr0,Ly.mound[2]+.8);circ(g,mx+1,my+1,mr,PAL.shadow);circ(g,mx,my,mr,'#9c8560');circ(g,mx-mr*.25,my-mr*.3,mr*.55,'#b69f78')}
  // Container / Bauwagen
  const[cx0,cy0]=Ly.cab;if(Ly.area>=300&&!lite){g.save();g.translate(cx0,cy0);g.scale(s,s);g.fillStyle=PAL.shadow;rr(g,-4.5+1.4,-2.4+1.8,9,4.8,.8);g.fill();g.fillStyle=Ly.cabCol;rr(g,-4.5,-2.4,9,4.8,.8);g.fill();g.fillStyle='rgba(255,255,255,.28)';g.fillRect(-4.5,-2.4,9,1.1);g.fillStyle='#2f3a44';g.fillRect(-3,-.9,2,1.4);g.fillRect(.4,-.9,2,1.4);g.fillRect(3,-.8,1,2);g.restore()}
  if(!lite)for(const e of Ly.ex)consExtra(g,e,e.es,t);
  // Materialstapel mit Brettern
  const[px,py]=Ly.pile;g.fillStyle=PAL.shadow;g.fillRect(px-3.2+1.2,py-2+1.6,6.4,4);for(let i=0;i<3;i++){g.fillStyle=i%2?'#e3c79a':'#d9b880';g.fillRect(px-3.2,py-2+i*1.4,6.4,1.3)}g.fillStyle='rgba(0,0,0,.15)';g.fillRect(px-1,py-2,.6,4);
  if(Ly.pile2){const[qx,qy]=Ly.pile2;g.fillStyle=PAL.shadow;g.fillRect(qx-4+1.5,qy-2.5+2,8,5);for(let i=0;i<3;i++){g.fillStyle=i%2?'#c9ced2':'#aeb6bc';g.fillRect(qx-4,qy-2.5+i*1.8,8,1.7)}}
  if(Ly.cab2&&!lite){g.save();g.translate(Ly.cab2[0],Ly.cab2[1]);g.scale(s*.8,s*.8);g.fillStyle=PAL.shadow;rr(g,-4.5+1.4,-2.4+1.8,9,4.8,.8);g.fill();g.fillStyle='#e8e4da';rr(g,-4.5,-2.4,9,4.8,.8);g.fill();g.fillStyle='#3d74c8';g.fillRect(-4.5,-2.4,9,1.1);g.restore()}
  // Betonmischer (Trommel dreht), Bauphase Fundament/Rohbau
  if(!up&&!strip&&!lite&&p>.12&&p<.75&&Ly.area>=250){const[qx,qy]=Ly.mix;g.save();g.translate(qx,qy);g.scale(s,s);g.fillStyle=PAL.shadow;g.beginPath();g.ellipse(1.6,1.8,3.3,2.6,0,0,7);g.fill();
    g.fillStyle='#e07a2a';g.beginPath();g.ellipse(0,0,3,2.3,0,0,7);g.fill();g.strokeStyle='#fff6e0';g.lineWidth=.7;const ph=t*3;for(let k=0;k<3;k++){const q=ph+k*2.09;g.beginPath();g.arc(0,0,2.6,q,q+.7);g.stroke()}circ(g,0,0,.8,'#6b7278');
    g.fillStyle='#9c8560';g.beginPath();g.arc(4.6,.4,1.7,0,7);g.fill();g.restore()}
  // Bagger beim Aushub
  if(!up&&!lite&&Ly.exOn&&p<.42){consExcavator(g,Ly.exc,t+seed%5,a,s,Ly.mid,Ly.mound,p)}
  // Bauleute (nicht beim Auszoomen)
  if(!lite){const hats=['#f4c430','#f4c430','#fff','#ff8a2a'],vests=['#ff8a2a','#e8d02a','#ff6a3a'];
    const act=(i)=>{const rr0=R,role=(seed+i)%4,hat=hats[(seed+i*3)%4],vest=vests[(seed+i)%3];return{role,hat,vest}};
    for(let i=0;i<Ly.nw;i++){const{role,hat,vest}=act(i),ph=((t*(.9+((seed+i)%3)*.12)+i*2.7)/9)%1,gt=Ly.gate;let x,y,ang,pose,bar=false,ld=false;
      if(i===0&&Ly.area>=420){ // Bauleiter mit weissem Helm am Tor, schaut sich um
        x=gt[0]+3;y=gt[1]+5;ang=Math.sin(t*.6+seed)*1.2+1.2;consWk(g,x,y,ang,{vest:'#e8e8e8',hat:'#fff',pose:'stand',t,s:1.05});continue}
      const a1=Ly.pile,b1=[Ly.mid[0]+Math.cos(i*2.4)*3,Ly.mid[1]+Math.sin(i*2.4)*3];
      if(role===1||(p<.3&&role===3)){ // hämmern bzw. graben
        const q=[Ly.mid[0]+Math.cos(i*2.4+1)*(4+Ly.hw*.25),Ly.mid[1]+Math.sin(i*2.4+1)*(3+Ly.hh*.25)];
        x=q[0];y=q[1];ang=Math.atan2(Ly.mid[1]-y,Ly.mid[0]-x)+Math.sin(t*.4+i)*.3;pose=p<.3?'dig':'hammer'}
      else{ // Material vom Stapel zur Baustelle
        const k=ph<.4?sm(ph/.4):ph<.5?1:ph<.9?1-sm((ph-.5)/.4):0,f=ph<.5;
        x=a1[0]+(b1[0]-a1[0])*k;y=a1[1]+(b1[1]-a1[1])*k;const mv=(ph<.4)||(ph>=.5&&ph<.9);
        ang=ph<.5?Math.atan2(b1[1]-a1[1],b1[0]-a1[0]):Math.atan2(a1[1]-b1[1],a1[0]-b1[0]);
        pose=mv?(ph<.5?'carry':'walk'):'stand';bar=role===2;ld=f;if(bar&&pose==='carry')pose='walk'}
      consWk(g,x,y,ang,{vest,hat,pose,t:t+i,s:cl(s,.85,1.6),barrow:bar,load:ld})}}
  // Rohbau wächst über Bauleute und Geräte: Mauerring (Schatten wird länger), dann Dachstuhl Schritt für Schritt; erst am Schluss erscheint das fertige Haus
  if(I){const k=cl((p-.3)/.35,0,1),k2=cl((p-.62)/.3,0,1);
    g.globalAlpha=1;g.save();g.translate(1+2.6*k,1.4+3.2*k);consPath(g,P);g.fillStyle='rgba(0,0,0,.14)';g.fill();g.restore();
    g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1]);g.closePath();g.moveTo(I[0][0],I[0][1]);for(let i=1;i<I.length;i++)g.lineTo(I[i][0],I[i][1]);g.closePath();g.fillStyle='#d3c7ab';g.fill('evenodd');
    g.save();g.clip('evenodd');g.strokeStyle='rgba(120,100,70,.35)';g.lineWidth=.4;for(let y=Ly.cy-Ly.hh;y<Ly.cy+Ly.hh;y+=1.8*(1.5-k*.5)){g.beginPath();g.moveTo(Ly.cx-Ly.hw,y);g.lineTo(Ly.cx+Ly.hw,y);g.stroke()}g.restore();
    g.strokeStyle='#a89a7a';g.lineWidth=.6;consPath(g,P);g.stroke();consPath(g,I);g.stroke();
    if(k2>0&&roofOk){const vert=Ly.hh>Ly.hw*1.05,A=vert?Ly.hh:Ly.hw,B=vert?Ly.hw:Ly.hh,kr=cl(k2*2,0,1),kc=cl(k2*2-1,0,1);
      g.save();consPath(g,I);g.clip();g.translate(Ly.cx,Ly.cy);if(vert)g.rotate(Math.PI/2);
      g.fillStyle='rgba(60,52,38,.62)';g.fillRect(-A,-B,A*2*kr,B*2);
      g.strokeStyle=rf.flat?'#aab2b8':'#d6ae72';g.lineWidth=.9;for(let x=-A;x<-A+A*2*kr;x+=2.4){g.beginPath();g.moveTo(x,-B);g.lineTo(x,B);g.stroke()}
      g.lineWidth=1.3;g.strokeStyle=rf.flat?'#c4cbd0':'#e6c284';g.beginPath();g.moveTo(-A,0);g.lineTo(-A+A*2*kr,0);g.stroke();
      if(kc>0){const L2=A*2*kc;
        if(rf.flat){g.fillStyle='#8f9296';g.fillRect(-A,-B,L2,B*2);g.strokeStyle='#b3b6b9';g.lineWidth=1;g.strokeRect(-A+.5,-B+.5,Math.max(0,L2-1),B*2-1);g.fillStyle='#a9acaf';const rr2=rng(seed*3+1);for(let i=0;i<4;i++){const vx=-A+rr2()*A*2,vy=(rr2()-.5)*B*1.3;if(vx<-A+L2-2)g.fillRect(vx,vy,2,2)}}
        else{g.fillStyle=lighten(rf.col,.1);g.fillRect(-A,-B,L2,B);g.fillStyle=darken(rf.col,.12);g.fillRect(-A,0,L2,B);
          g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=.35;for(let y=-B+1.5;y<B;y+=1.5){if(Math.abs(y)<.4)continue;g.beginPath();g.moveTo(-A,y);g.lineTo(-A+L2,y);g.stroke()}
          g.strokeStyle=lighten(rf.col,.3);g.lineWidth=1.1;g.beginPath();g.moveTo(-A,0);g.lineTo(-A+L2,0);g.stroke()}
        g.fillStyle='rgba(0,0,0,.25)';g.fillRect(-A+L2-.8,-B,.8,B*2)}
      g.restore();consPath(g,I);g.strokeStyle='#7a5430';g.lineWidth=.6;g.stroke()}
    g.globalAlpha=fa}
  // Hafen: Holzpfähle und Bohlenbelag wachsen am Rand; Flugplatz: Strassenwalze fährt über den frischen Asphalt
  if(hafen){const pe=cl((p-.1)/.8,0,1);g.save();g.globalAlpha=fa;consPath(g,P);g.clip();g.fillStyle='#a78152';g.save();g.translate(Ly.cx-Ly.hw,0);g.fillRect(0,Ly.cy-Ly.hh,Ly.hw*2*pe,Ly.hh*2);g.strokeStyle='rgba(70,45,20,.45)';g.lineWidth=.4;for(let y=Ly.cy-Ly.hh;y<Ly.cy+Ly.hh;y+=2){g.beginPath();g.moveTo(0,y);g.lineTo(Ly.hw*2*pe,y);g.stroke()}g.restore();g.restore();
    g.save();g.globalAlpha=fa;let tot=0;const seg=[];for(let i=0;i<P.length;i++){const A=P[i],B=P[(i+1)%P.length],l=Math.hypot(B[0]-A[0],B[1]-A[1]);seg.push([A,B,l]);tot+=l}
    let acc=0;for(const[A,B,l] of seg){for(let d=0;d<l;d+=4.2){if((acc+d)/tot>pe)break;const q=d/l,x=A[0]+(B[0]-A[0])*q,y=A[1]+(B[1]-A[1])*q;circ(g,x+.7,y+.9,1.2,PAL.shadow);circ(g,x,y,1.15,'#6a4a2a');circ(g,x-.3,y-.3,.5,'#9a7448')}acc+=l}g.restore()}
  if(strip&&!lite&&p>.3&&p<.97){const vv=Ly.hh>Ly.hw,AA=vv?Ly.hh:Ly.hw,u=Math.sin(t*.35)*.5+.5,pos=-AA*.8+AA*1.6*u,dirx=Math.cos(t*.35)>0?1:-1;g.save();g.globalAlpha=fa;g.translate(Ly.cx,Ly.cy);if(vv)g.rotate(Math.PI/2);g.translate(pos,0);if(dirx<0)g.rotate(Math.PI);
    g.fillStyle=PAL.shadow;rr(g,-5+1.5,-2.8+2,10,5.6,1);g.fill();g.fillStyle='#4a4f54';rr(g,-5,-2.8,3.2,5.6,.8);g.fill();rr(g,2,-2.8,3.2,5.6,.8);g.fill();g.fillStyle='#e8c240';rr(g,-2.6,-1.8,5.2,3.6,1);g.fill();g.fillStyle='#bfe0ea';g.fillRect(-.6,-1,1.8,2);g.restore()}
  // Gerüst am Rohbau
  if(p>.4&&!strip&&!hafen){const al=fa;g.save();g.globalAlpha=al;const gs=Math.min(1,(p-.4)/.12);
    for(let i=0;i<P.length;i++){const A=P[i],B=P[(i+1)%P.length],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,nx=dy/l,ny=-dx/l;
      const ox=Ly.sg>0?1:-1,qx=nx*ox*1.2,qy=ny*ox*1.2;
      g.strokeStyle=PAL.shadow;g.lineWidth=1.8;g.beginPath();g.moveTo(A[0]+qx+1.4,A[1]+qy+1.8);g.lineTo(A[0]+qx+(dx)*gs+1.4,A[1]+qy+dy*gs+1.8);g.stroke();
      g.strokeStyle='#a9b1b7';g.lineWidth=1.6;g.beginPath();g.moveTo(A[0]+qx,A[1]+qy);g.lineTo(A[0]+qx+dx*gs,A[1]+qy+dy*gs);g.stroke();
      g.strokeStyle='#e6e9ea';g.lineWidth=.5;g.setLineDash([1,2.6]);g.stroke();g.setLineDash([])}
    g.restore()}
  // Bauzaun mit Tor: folgt dem Grundriss
  const F=Ly.F,gi=Ly.gi,fe=(A,B,ox=0)=>{g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])};
  g.lineCap='butt';for(const pass of[0,1,2]){for(let i=0;i<F.length;i++){let A=F[i],B=F[(i+1)%F.length];
    if(i===gi){const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,gw=Math.min(3.8,l*.3),mx=Ly.gate[0],my=Ly.gate[1];
      const draw=(X,Y)=>{if(pass===0){g.strokeStyle=PAL.shadow;g.lineWidth=2;g.beginPath();g.moveTo(X[0]+1.2,X[1]+1.5);g.lineTo(Y[0]+1.2,Y[1]+1.5);g.stroke()}else if(pass===1){g.strokeStyle='#e0702a';g.lineWidth=1.25;g.setLineDash([]);g.beginPath();g.moveTo(X[0],X[1]);g.lineTo(Y[0],Y[1]);g.stroke()}else{g.strokeStyle='#fff6e0';g.lineWidth=1.25;g.setLineDash([2.2,2.2]);g.beginPath();g.moveTo(X[0],X[1]);g.lineTo(Y[0],Y[1]);g.stroke();g.setLineDash([])}};
      draw(A,[mx-dx/l*gw,my-dy/l*gw]);draw([mx+dx/l*gw,my+dy/l*gw],B);continue}
    if(pass===0){g.strokeStyle=PAL.shadow;g.lineWidth=2;g.beginPath();g.moveTo(A[0]+1.2,A[1]+1.5);g.lineTo(B[0]+1.2,B[1]+1.5);g.stroke()}
    else if(pass===1){g.strokeStyle='#e0702a';g.lineWidth=1.25;g.setLineDash([]);fe(A,B);g.stroke()}
    else{g.strokeStyle='#fff6e0';g.lineWidth=1.25;g.setLineDash([2.2,2.2]);fe(A,B);g.stroke();g.setLineDash([])}}}
  for(const q of F)circ(g,q[0],q[1],1,'#6b7278');
  // Torpfosten, Kegel, Schild
  {const[mx,my]=Ly.gate;if(!lite){cone(g,mx-5.5,my+1.2,1.1,'#ef7a2a',a,1);cone(g,mx+5.5,my+1.2,1.1,'#ef7a2a',a,1);g.fillStyle=PAL.shadow;g.fillRect(mx+7.4,my-1.2,3.4,2.4);g.fillStyle='#fff';g.fillRect(mx+6.6,my-2,3.4,2.4);g.fillStyle='#d33';g.fillRect(mx+6.6,my-2,3.4,.7)}}
  // blinkende Baulampe
  {const[lx,ly]=Ly.lamp;circ(g,lx,ly,.9,'#4a4f54');const bl=.5+.5*Math.sin(t*5);circ(g,lx,ly,.7,'#ff9a2a');if(!lite){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.35*bl;circ(g,lx,ly,2.4,'#ff9a2a');g.restore()}}
  // Kran zuletzt (liegt über allem)
  if((Ly.tower||Ly.mobile)&&!strip&&p>.28&&p<.97)consCrane(g,Ly,t,seed,p);
  g.globalAlpha=1;
  g.restore()}
