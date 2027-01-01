/* ================= Bahnlinie ================= */
function catmull(P,step){const out=[];for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||P[i+1],n=Math.max(2,Math.ceil(hyp(p2[0]-p1[0],p2[1]-p1[1])/step));
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
  out.push(P[P.length-1].slice());return out}
function genRails(avoid){
  const AF=Math.sqrt(WW*HH/(1280*832)),r0=river,ra=Math.atan2(r0[r0.length-1][1]-r0[0][1],r0[r0.length-1][0]-r0[0][0]),dock=byId(G.dock);
  let best=null;
  for(let tr=0;tr<140;tr++){
    const th=ra+Math.PI/2+rnd(-.6,.6),cx=WW/2+rnd(-.22,.22)*WW,cy=HH/2+rnd(-.22,.22)*HH,dx=Math.cos(th),dy=Math.sin(th);
    const sl=(a,b,d)=>{const p=a/d,q=b/d;return[Math.min(p,q),Math.max(p,q)]};
    const [ax0,ax1]=sl(-50-cx,WW+50-cx,dx),[ay0,ay1]=sl(-50-cy,HH+50-cy,dy),t0=Math.max(ax0,ay0),t1=Math.min(ax1,ay1);
    const n=3+ri(2),ctl=[];
    for(let k=0;k<=n;k++){const t=t0+(t1-t0)*k/n,j=(k===0||k===n)?0:rnd(-1,1)*85*AF;ctl.push([cx+dx*t-dy*j,cy+dy*t+dx*j])}
    const pts=catmull(ctl,8);let ok=true,runs=0,runL=0,inW=false,maxRun=0;
    for(const p of pts){const inside=p[0]>4&&p[1]>4&&p[0]<WW-4&&p[1]<HH-4;
      if(inside&&isRock(p[0],p[1],10)){ok=false;break}
      if(inside&&G.sea&&seaD(p[0],p[1])>-24){ok=false;break}
      if(avoid&&inside){for(const b of avoid)if(hyp(b.x-p[0],b.y-p[1])<rad(b)+16){ok=false;break}if(!ok)break}
      const w=inside&&isWater(p[0],p[1],5);if(w&&!inW){runs++;runL=0}if(w){runL+=8;maxRun=Math.max(maxRun,runL)}inW=w}
    if(!ok||runs>2||maxRun>150)continue;
    let bad=false;for(let k=2;k<pts.length;k++){const a1=Math.atan2(pts[k-1][1]-pts[k-2][1],pts[k-1][0]-pts[k-2][0]),a2=Math.atan2(pts[k][1]-pts[k-1][1],pts[k][0]-pts[k-1][0]);let da=Math.abs(a2-a1);if(da>Math.PI)da=2*Math.PI-da;if(da>.16){bad=true;break}}
    if(bad)continue;const cum=cumOf(pts);
    if(dock&&nearestOn(pts,cum,dock.x,dock.y).d<120)continue;
    const sc=-nearestOn(pts,cum,WW/2,HH/2).d+rnd(0,140);if(!best||sc>best.sc)best={pts,sc};if(tr>50&&best)break}
  if(!best)return null;
  const R={pts:best.pts,cum:cumOf(best.pts)};R.len=R.cum[R.cum.length-1];R.segs=railSegs(R);return R}
function railSegs(R){const P=R.pts,w=P.map(p=>isWater(p[0],p[1],0)),wb=w.map((v,i)=>v||w.slice(Math.max(0,i-2),i+3).some(Boolean));
  const segs=[];let cur=[P[0]],br=wb[0];
  for(let i=1;i<P.length;i++){cur.push(P[i]);if(wb[i]!==br){segs.push({pts:cur,bridge:br});cur=[P[i]];br=wb[i]}}
  if(cur.length>1)segs.push({pts:cur,bridge:br});
  const out=[];for(const q of segs){if(q.pts.length<3&&out.length){out[out.length-1].pts.push(...q.pts.slice(1));continue}out.push(q)}return out.filter(q=>q.pts.length>=2)}
function railsAdopt(){trees=trees.filter(t=>nearestOn(rails.pts,rails.cum,t.x,t.y).d>13+t.r*.5);
  fieldsFix(f=>fieldNear(f,rails.pts,rails.cum,16));dirty=terrDirty=true}
function loadRails(){
  if(!G.ms){G.ms=[];if(G.market)G.ms.push('M');for(const t of['K','E','A'])if(blds.some(b=>b.t===t))G.ms.push(t);if(G.station)G.ms.push('S1')}
  if(!rails&&!G.station){rails=genRails(blds);if(rails){G.railV=2;railsAdopt()}}
  if(rails){rails.segs=railSegs(rails);for(const b of blds)if(b.t==='S'&&b.rs==null){const q=nearestOn(rails.pts,rails.cum,b.x,b.y),p=at(rails.pts,rails.cum,q.s);b.rs=q.s;b.side=Math.sign((b.x-p[0])*-p[3]+(b.y-p[1])*p[2])||1}
    for(const b of blds.filter(o=>o.t==='S'&&!o.cons&&o.rs>=40)){const dv=stationDev(b.rs);if(dv>1.5&&dv<=40){const r=flattenRails(b.rs);if(r!=null){b.rs=r;stationSnap(b)}}}}}
/* Bahnhof liegt auf einem GERADEN Streckenabschnitt: Die Strecke wird im Bereich ±STH auf die Sehne gelegt (Philipp 18.12.: Bahnhof stand neben der gebogenen Strecke) */
const STH=110;
function stationDev(rs,H=STH){if(!rails)return 99;const s0=rs-H,s1=rs+H;if(s0<30||s1>rails.len-30)return 99;const a=at(rails.pts,rails.cum,s0),b=at(rails.pts,rails.cum,s1),dx=b[0]-a[0],dy=b[1]-a[1],L=hyp(dx,dy)||1;let m=0;
  for(let i=0;i<rails.pts.length;i++){const q=rails.cum[i];if(q<s0||q>s1)continue;m=Math.max(m,Math.abs((rails.pts[i][0]-a[0])*dy-(rails.pts[i][1]-a[1])*dx)/L)}return m}
function flattenRails(rs,H=STH){const P=rails.pts,C=rails.cum,s0=rs-H,s1=rs+H;if(s0<30||s1>rails.len-30)return null;
  const a=at(P,C,s0),b=at(P,C,s1),dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;if(L2<1)return null;
  const out=P.map((p,i)=>{const q=C[i];if(q<s0||q>s1)return p.slice();const t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2,0,1);return[a[0]+dx*t,a[1]+dy*t]});
  for(let it=0;it<8;it++)for(let i=1;i<out.length-1;i++){const q=C[i];if((q<s0&&q>s0-48)||(q>s1&&q<s1+48)){out[i]=[(out[i-1][0]+out[i][0]*2+out[i+1][0])/4,(out[i-1][1]+out[i][1]*2+out[i+1][1])/4]}}
  const sts=blds.filter(x=>x.t==='S'&&x.rs!=null);rails.pts=out;rails.cum=cumOf(out);rails.len=rails.cum[rails.cum.length-1];rails.segs=railSegs(rails);
  for(const x of sts){const q=nearestOn(rails.pts,rails.cum,x.x,x.y);x.rs=q.s}
  railsAdopt();try{calcXings()}catch(e){}netDirty=true;return nearestOn(rails.pts,rails.cum,(a[0]+b[0])/2,(a[1]+b[1])/2).s}
function stationSnap(b){const f=stationFit(b.rs,b.side,clamp(b.lv||1,1,3));b.x=f.x;b.y=f.y;b.a=f.a;b.fixedA=true}
function stationFit(rs,side,lv){const p=at(rails.pts,rails.cum,rs),nx=-p[3]*side,ny=p[2]*side,[w,d]=A&&A.size?A.size('S',SL[lv],1):[36,26];
  const off=10+d/2,x=p[0]+nx*off,y=p[1]+ny*off,a=Math.atan2(ny,nx);return{x,y,a,w,d,rs,side,box:{x,y,w,d,rot:a+Math.PI/2}}}
function stationOk(f,self){const B=f.box,cs=corners(B),c=Math.cos(B.rot),s=Math.sin(B.rot);
  for(const [u,v] of[[0,-1],[0,1],[-1,0],[1,0]])cs.push([B.x+u*B.w/2*c-v*B.d/2*s,B.y+u*B.w/2*s+v*B.d/2*c]);
  for(const [px,py] of cs){if(px<8||py<8||px>WW-8||py>HH-8||isWater(px,py,14)||isRock(px,py,6))return false;if(nearestOn(rails.pts,rails.cum,px,py).d<7)return false}
  for(const e of edges){const lim=HW[e.lv]+1;for(const [px,py] of cs)if(nearestOn(e.pts,e.cum,px,py).d<lim)return false}
  let n=0;for(const b of blds){if(b===self)continue;if(hyp(b.x-B.x,b.y-B.y)>rad(b)+hyp(B.w,B.d)/2)continue;if(!boxHit(B,boxOf(b),1))continue;if('RCIB'.includes(b.t)&&!b.sub&&!b.cons)n++;else return false}
  return n<=6}
function stationSpot(second){
  const mkt=byId(G.market),st=byId(G.station);if(!mkt)return null;let best=null;
  const hs=blds.filter(b=>'RCIBX'.includes(b.t));
  for(let rs=40;rs<rails.len-40;rs+=14)for(const side of[1,-1]){
    const f=stationFit(rs,side,1),dm=hyp(f.x-mkt.x,f.y-mkt.y),dv=stationDev(rs);if(dv>26)continue;let sc;
    if(!second){if(dm<110)continue;sc=-dm-(dm>480?2000:0)-dv*6}
    else{if(!st||hyp(f.x-st.x,f.y-st.y)<480)continue;let n=0;for(const h of hs)if(hyp(h.x-f.x,h.y-f.y)<220)n++;if(n<6)continue;sc=n*20-dm*.1-dv*6}
    if(best&&sc<=best.sc)continue;if(!stationOk(f,null))continue;
    if(!second&&!stationOk(stationFit(rs,side,3),null))sc-=5000;
    if(!best||sc>best.sc)best={...f,sc}}
  return best}
/* Reserveflächen: künftiger Stadtplatz und Bahnhof */
function reserves(){const out=[];const rb=mktReserve();if(rb)out.push(rb);
  if(rails)for(const b of blds)if(b.t==='S'&&b.rs!=null&&b.lv<(b.id===G.station2?1:3)){const k=b.rs+':'+b.lv;if(b._rk!==k){b._rk=k;b._rb=stationFit(b.rs,b.side,b.id===G.station2?1:3).box}out.push(b._rb)}
  return out}
function calcXings(){if(!rails){return}const xs=[],P=rails.pts;
  for(const e of edges){e.xs=[];for(let j=1;j<e.pts.length;j++){const a0=e.pts[j-1],a1=e.pts[j];
    for(let k=1;k<P.length;k++){const b0=P[k-1],b1=P[k];if(Math.abs(a0[0]-b0[0])>24||Math.abs(a0[1]-b0[1])>24)continue;const r=segX(a0,a1,b0,b1);if(!r)continue;
      const o={e:e.id,lv:e.lv,x:a0[0]+(a1[0]-a0[0])*r[0],y:a0[1]+(a1[1]-a0[1])*r[0],a:Math.atan2(b1[1]-b0[1],b1[0]-b0[0]),s:e.cum[j-1]+hyp(a1[0]-a0[0],a1[1]-a0[1])*r[0],rs:rails.cum[k-1]+hyp(b1[0]-b0[0],b1[1]-b0[1])*r[1],cl:0,shut:0};
      if(xs.some(q=>hyp(q.x-o.x,q.y-o.y)<4))continue;xs.push(o);e.xs.push(o)}}}
  const old=rails.xs||[];for(const o of xs){const p=old.find(q=>hyp(q.x-o.x,q.y-o.y)<3);if(p){o.cl=p.cl;o.shut=p.shut}}rails.xs=xs}
function newTrain(){
  if(G.railV!==2)return{old:1,s:rails.len+60,dir:-1,stop:0,wait:rnd(4,10)};
  const sts=blds.filter(b=>b.t==='S'&&!b.cons&&b.rs!=null),pass=sts.length>0&&Math.random()<.75,st=byId(G.station);
  const n=pass?3+(st&&st.lv>=3?2:st&&st.lv>=2?1:0):4+ri(4),dir=Math.random()<.5?1:-1,CG=['logs','planks','container','tank','container','logs'];
  const cs=[];for(let k=0;k<n;k++)cs.push(pass?{col:['#3d6a8a','#3d6a8a','#c8553d'][k%3]}:{cargo:CG[ri(CG.length)],col:A&&A.PAL.wagon?A.PAL.wagon[k%A.PAL.wagon.length]:undefined});
  const L=(n+1)*28;return{s:dir>0?-30:rails.len+30,dir,pass,cs,L,v:pass?78:66,stop:0,wait:rnd(18,40)*(DEV&&G.tempo==='zuegig'?.5:1)*(pass?1+(1-nightAct())/.8:1),done:[]}}
function stepTrain(dt){
  if(!rails||rails.len<100)return;
  if(!train){train=newTrain();train.horn=false}
  if(train&&!train.old&&!train.horn&&train.wait<=0){train.horn=true;const r=at(rails.pts,rails.cum,clamp(train.s,0,rails.len));snd('zug',{x:r[0],y:r[1]})}
  if(train.old){if(train.wait>0){train.wait-=dt;if(train.wait<=0)snd('zug')}
    else if(train.stop>0){train.stop-=dt;if(train.stop<=0)train.dir=1}
    else{train.s+=train.dir*dt*90;if(train.dir<0&&train.s<=0){train.s=0;train.stop=3}if(train.dir>0&&train.s>rails.len+100)train=null}}
  else if(train.wait>0)train.wait-=dt;
  else if(train.stop>0){train.stop-=dt;if(train.stop<=0)train.stopAt=null}
  else{/* Personenzug: vor dem Bahnsteig sanft bremsen, halten, wieder anfahren (Philipp 18.12.) */
    let hold=false,tgt=null;
    if(train.pass)for(const b of blds)if(b.t==='S'&&!b.cons&&b.rs!=null&&!train.done.includes(b.id)){const tg=b.rs+train.dir*train.L/2,d=(tg-train.s)*train.dir;if(d>=-1&&(!tgt||d<tgt.d))tgt={b,tg,d}}
    const lim=tgt?Math.min(train.v,10+Math.sqrt(2*40*Math.max(0,tgt.d))):train.v;
    train.sp=(train.sp||0)+clamp(lim-(train.sp||0),-90*dt,28*dt);
    const ns=train.s+train.dir*dt*train.sp;
    if(tgt&&(train.s-tgt.tg)*(ns-tgt.tg)<=0){train.s=tgt.tg;train.sp=0;train.stop=7;train.stopAt=tgt.b;train.done.push(tgt.b.id);hold=true;snd('zug',{x:tgt.b.x,y:tgt.b.y})}
    if(!hold)train.s=ns;
    if(train.dir>0?train.s-train.L>rails.len+30:train.s+train.L<-30)train=null}
  // Schranken
  if(rails.xs)for(const x of rails.xs){let sh=0;if(train&&!train.old&&train.wait<=0&&x.lv<3){const h=train.s,t=train.s-train.dir*train.L,lo=Math.min(h,t),hi=Math.max(h,t),d=x.rs<lo?lo-x.rs:x.rs>hi?x.rs-hi:0;
      const ahead=train.dir>0?x.rs>=h:x.rs<=h;sh=d<(ahead?110:25)?1:0}
    x.shut=sh;x.cl+=(sh-x.cl)*Math.min(1,dt*2.5)}
}
function boarding(g){const b=train.stopAt;if(!b||!(train.stop>0)||b.rs==null)return;const p=at(rails.pts,rails.cum,b.rs),nx=-p[3]*b.side,ny=p[2]*b.side,ph=1-train.stop/7,dr=ph<.5?1:-1,t=ph<.5?ph*2:(ph-.5)*2;
  for(let i=0;i<8;i++){const u=(i/7-.5)*(train.L-30),k=clamp(t*1.4-i*.04,0,1),dd=dr>0?4+k*(13-4):13-k*(13-4),q=at(rails.pts,rails.cum,clamp(b.rs+u,0,rails.len));    const x=q[0]+nx*dd+q[2]*((i%3)-1)*2,y=q[1]+ny*dd+q[3]*((i%3)-1)*2;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.arc(x+.7,y+.7,1.3,0,7);g.fill();g.fillStyle=['#c8553d','#3a3f44','#3d74c8','#e8c240'][i%4];g.beginPath();g.arc(x,y,1.3,0,7);g.fill();g.fillStyle='#f0d2b0';g.beginPath();g.arc(x,y,.6,0,7);g.fill()}}
/* Nachtzug (Philipp 22.12.): Lok mit Scheinwerferkegel, Personenwagen mit warm erleuchteten Fenstern, Schlusslicht. Zeichnet in die Nachtebene (additiv). */
function trainLights(g,K){if(!train||train.wait>0||K<.02||!window.ANIM)return;const n=train.old?3:train.cs.length+1;
  for(let k=0;k<n;k++){const s=train.s-train.dir*(train.old?k*28:k*28+12);if(s<-20||s>rails.len+20)continue;const r=at(rails.pts,rails.cum,clamp(s,0,rails.len)),a=Math.atan2(r[3],r[2])+(train.dir<0?Math.PI:0);
    if(r[0]<cam.x-60||r[1]<cam.y-60||r[0]>cam.x+VW/cam.z+60||r[1]>cam.y+VH/cam.z+60)continue;
    if(k===0){try{ANIM.carLights(g,r[0],r[1],a,'loco',{seed:5,beam:60})}catch(e){}continue}
    g.save();g.translate(r[0],r[1]);g.rotate(a);g.globalCompositeOperation='lighter';
    if(train.pass||train.old){g.fillStyle='rgba(255,214,120,'+(.75*K)+')';for(const y of[-5.1,3.7])for(let x=-10.5;x<10;x+=4.2)g.fillRect(x,y,3,1.4);
      if(ART&&ART.glow){g.globalAlpha=.35*K;g.fillStyle='rgba(255,200,100,.5)';g.fillRect(-13,-8,26,16)}}
    if(k===n-1){g.globalAlpha=K;g.fillStyle='#ff3a2a';g.fillRect(-13.6,-4,1.4,1.6);g.fillRect(-13.6,2.4,1.4,1.6)}
    g.restore()}}
function drawTrain(g){if(!train||train.wait>0)return;
  if(train.old){for(let k=0;k<3;k++){const s=train.s-train.dir*k*28;if(s>rails.len+40||s<0)continue;const r=at(rails.pts,rails.cum,Math.min(s,rails.len));
      const a=Math.atan2(r[3],r[2])+(train.dir<0?Math.PI:0);g.save();g.translate(r[0],r[1]);g.rotate(a);if(A)A.vehicle(g,k===0?'loco':'wagon',{col:k?A.PAL.wagon[k%3]:undefined,load:k?2:0,a});g.restore()}return}
  for(let k=0;k<=train.cs.length;k++){const s=train.s-train.dir*(k*28+12);if(s<-20||s>rails.len+20)continue;const r=at(rails.pts,rails.cum,clamp(s,0,rails.len)),a=Math.atan2(r[3],r[2])+(train.dir<0?Math.PI:0);
    g.save();g.translate(r[0],r[1]);g.rotate(a);
    if(A){if(k===0)A.vehicle(g,'loco',{a,col:train.pass?'#c8553d':undefined});else{const c=train.cs[k-1];A.vehicle(g,'wagon',{a,col:c.col,cargo:c.cargo,load:c.cargo?3:0})}}
    else{g.fillStyle=k?'#e8e6e0':'#d23c2c';g.fillRect(-13,-6,26,12)}
    g.restore()}}
