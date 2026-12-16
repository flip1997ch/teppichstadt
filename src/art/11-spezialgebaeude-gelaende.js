// ---------- Spezialgebäude ----------
function cone(g,x,y,r,col,a,d=6){shadowCirc(g,x,y,r,a,d);const n=12;for(let i=0;i<n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283,m=(a0+a1)/2;g.fillStyle=lit(col,Math.cos(m),Math.sin(m),a,1.3);g.beginPath();g.moveTo(x,y);g.arc(x,y,r,a0,a1+.02);g.closePath();g.fill()}circ(g,x,y,.8,lighten(col,.5))}
function fairWheel(g,t=0,a=0,R=16){// Riesenrad: oben nur Achse sichtbar, der Schatten zeigt das Rad
  const[sx,sy]=sv(a,10);g.save();g.translate(sx+R*.2,sy);g.scale(.55,1);g.strokeStyle=PAL.shadow;g.lineWidth=1.6;g.beginPath();g.arc(0,0,R,0,7);g.stroke();
  for(let k=0;k<8;k++){const an=t+k*Math.PI/4;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(an)*R,Math.sin(an)*R);g.lineWidth=.6;g.stroke();g.fillStyle=PAL.shadow;g.beginPath();g.arc(Math.cos(an)*R,Math.sin(an)*R,2,0,7);g.fill()}g.restore();
  g.fillStyle='#e8e6e0';g.fillRect(-1.4,-R,2.8,2*R);g.strokeStyle='#bfc3c6';g.lineWidth=.6;g.strokeRect(-1.4,-R,2.8,2*R);
  const cs=['#c8553d','#3d74c8','#e8c240','#4f9c8f'];for(let k=0;k<8;k++){const y=Math.sin(t+k*Math.PI/4)*R;if(Math.cos(t+k*Math.PI/4)<0)continue;box(g,-2.4,y-1.4,4.8,2.8,cs[k%4],a,4)}
  circ(g,0,0,2,'#9aa0a6')}
function carousel(g,t=0,a=0,R=9){shadowCirc(g,0,0,R,a,4);g.save();g.rotate(t);const n=12;for(let i=0;i<n;i++){g.fillStyle=i%2?'#f6f1e6':['#c8553d','#3d74c8','#e8c240'][i/2%3|0];g.beginPath();g.moveTo(0,0);g.arc(0,0,R,i/n*6.283,(i+1)/n*6.283+.02);g.closePath();g.fill()}g.restore();
  g.fillStyle=lighten('#ffffff',0);g.globalAlpha=.25;g.beginPath();g.arc(-R*.25,-R*.25,R*.6,0,7);g.fill();g.globalAlpha=1;circ(g,0,0,1.6,'#e8c240')}
function beam(g,t=0,len=90){g.save();g.rotate(t);const gr=g.createRadialGradient(0,0,2,0,0,len);gr.addColorStop(0,'rgba(255,246,200,.55)');gr.addColorStop(1,'rgba(255,246,200,0)');g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.arc(0,0,len,-.12,.12);g.closePath();g.fill();g.restore()}
Object.assign(VAR,{
 RR1:[r=>({w:46,h:44,chim:[],draw:(g,a)=>{g.fillStyle=GROUND.town.pave;rr(g,-23,-22,46,44,8);g.fill();stitch(g,-21,-20,42,40,6);
   for(const[x,y,c] of[[-18,-18,'#c8553d'],[-18,10,'#3d74c8'],[8,12,'#e8c240']])awning(g,x,y,10,6,c,a);if(curDyn){g.save();g.translate(12,-10);carousel(g,.3,a,7);g.restore();
   g.save();g.translate(-4,0);fairWheel(g,0,a,15);g.restore()}else{circ(g,12,-10,7.5,'rgba(0,0,0,.08)');g.fillStyle='rgba(0,0,0,.08)';g.fillRect(-6,-16,4,32)}for(let i=0;i<8;i++)person(g,['#c8553d','#3d74c8','#e8c240','#3a3f44'][i%4],-18+r()*36,-18+r()*36)}})],
 ST1:[r=>({w:92,h:70,chim:[],draw:(g,a)=>{g.save();g.beginPath();g.ellipse(0,0,46,35,0,0,7);g.fillStyle=PAL.shadow;g.translate(...sv(a,6));g.fill();g.restore();
   g.beginPath();g.ellipse(0,0,46,35,0,0,7);g.fillStyle='#c7c2b8';g.fill();
   const secs=['#c8553d','#3d74c8','#c8553d','#3d74c8','#e8c240','#3d74c8','#c8553d','#3d74c8'];for(let i=0;i<32;i++){const a0=i/32*6.283,a1=(i+1)/32*6.283;g.fillStyle=lit(secs[(i/4)|0],-Math.cos((a0+a1)/2),-Math.sin((a0+a1)/2),a,.8);
     g.beginPath();g.ellipse(0,0,43,32,0,a0,a1+.01);g.ellipse(0,0,33,23,0,a1+.01,a0,true);g.closePath();g.fill()}
   g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=.5;for(const k of[36,39]){g.beginPath();g.ellipse(0,0,k,k*.74,0,0,7);g.stroke()}
   g.fillStyle='#5ea84f';rr(g,-28,-19,56,38,4);g.fill();g.fillStyle='rgba(255,255,255,.08)';for(let k=-28;k<28;k+=8)g.fillRect(k,-19,4,38);
   g.strokeStyle='#f4f1ea';g.lineWidth=.8;g.strokeRect(-25,-16,50,32);g.beginPath();g.moveTo(0,-16);g.lineTo(0,16);g.stroke();g.beginPath();g.arc(0,0,5,0,7);g.stroke();g.strokeRect(-25,-7,6,14);g.strokeRect(19,-7,6,14);
   for(const[x,y] of[[-40,-28],[40,-28],[-40,28],[40,28]]){longShadow(g,x-1.5,y-1.5,3,3,a,18,1);box(g,x-2.5,y-2.5,5,5,'#d9dde0',a,0);circ(g,x,y,1.2,'#fff6c8')}
   circ(g,-6,3,.9,'#f4f1ea')}})],
 LT1:[r=>({w:20,h:20,chim:[],draw:(g,a)=>{circ(g,0,0,10,PAL.stone2);longShadow(g,-5,-5,10,10,a,22,5);for(const[rad,c] of[[6.5,'#d8453a'],[5.2,'#f4f1ea'],[4,'#d8453a']])circ(g,0,0,rad,c);
   circ(g,0,0,2.8,'rgba(255,246,200,.95)');cone(g,0,0,2,'#3f4a55',a,0)}})],
 SL1:[r=>({w:84,h:74,chim:[],draw:(g,a)=>{g.save();rr(g,-42,-37,84,74,16);g.fillStyle=PAL.bank;g.fill();rr(g,-39,-34,78,68,14);g.fillStyle=PAL.water;g.fill();g.setLineDash([4,3]);g.strokeStyle=PAL.stitch;g.lineWidth=1.1;rr(g,-36,-31,72,62,12);g.stroke();g.restore();
   g.fillStyle=PAL.wood;g.fillRect(-4,-37,8,10);g.fillStyle=PAL.wood2;for(let k=-36;k<-27;k+=2)g.fillRect(-4,k,8,.7);
   shadowRect(g,-28,-24,56,48,a,6,2);g.fillStyle='#cfc5b0';g.fillRect(-28,-24,56,48);g.fillStyle=lighten(PAL.grass,.1);g.fillRect(-20,-16,40,32);
   g.save();g.setLineDash([2.4,1.6]);g.strokeStyle='#a89e88';g.lineWidth=2.4;g.strokeRect(-26.8,-22.8,53.6,45.6);g.restore();
   gable(g,-6,-14,26,20,'#6b7a86',a,'x',6);gable(g,-18,-12,10,24,'#6b7a86',a,'y',5);
   for(const[x,y] of[[-28,-24],[28,-24],[-28,24],[28,24]]){circ(g,x,y,7.5,'#cfc5b0');cone(g,x,y,6.5,'#4f7fb8',a,4)}
   cone(g,8,-4,5,'#4f7fb8',a,7);g.fillStyle='#d8453a';g.fillRect(8,-11,.7,4);g.fillRect(8.7,-11,3,1.8);
   for(const[x,y] of[[-12,10],[10,12]]){g.save();g.translate(x,y);tree(g,3.5,x+40,a);g.restore()}}})],
 ZO1:[r=>({w:80,h:60,chim:[],draw:(g,a)=>{g.fillStyle=lighten(PAL.grass,.06);rr(g,-40,-30,80,60,6);g.fill();
   g.save();g.lineCap='round';g.strokeStyle=PAL.yard;g.lineWidth=4;g.beginPath();g.moveTo(0,-30);g.lineTo(0,-6);g.moveTo(-36,-4);g.quadraticCurveTo(0,-10,36,-2);g.moveTo(0,-6);g.lineTo(0,28);g.stroke();g.restore();
   const enc=(x,y,w,h,fill)=>{g.fillStyle=fill;rr(g,x,y,w,h,5);g.fill();g.strokeStyle='#6a5a4a';g.lineWidth=.8;g.setLineDash([1.2,1.8]);g.stroke();g.setLineDash([])};
   enc(-37,-27,32,20,'#d8c79a');enc(4,-27,33,20,'#a9c47c');enc(-37,1,32,26,'#9fb97a');enc(4,3,33,24,'#cfd6d6');
   animal(g,'giraffe',{a:.3});g.save();g.translate(-22,-18);animal(g,'giraffe',{a:.3});g.restore();g.save();g.translate(-12,-12);animal(g,'giraffe',{a:-2.5});g.restore();
   g.save();g.translate(18,-17);animal(g,'elephant',{a:2.8});g.restore();g.save();g.translate(28,-12);g.scale(.7,.7);animal(g,'elephant',{a:2.2});g.restore();
   g.save();g.translate(-20,14);animal(g,'lion',{a:.2});g.restore();g.save();g.translate(-12,20);animal(g,'lion',{a:2.6});g.restore();g.save();g.translate(-28,8);tree(g,4,3,a);g.restore();
   g.fillStyle=PAL.water;rr(g,8,7,18,14,6);g.fill();g.strokeStyle=PAL.water2;g.lineWidth=1;g.stroke();for(const[x,y] of[[28,8],[30,11],[27,13],[31,15],[29,18],[12,10]]){g.save();g.translate(x,y);animal(g,'penguin');g.restore()}
   gable(g,-6,-32,12,5,'#4f9c8f',a,'x',2);for(let i=0;i<6;i++)person(g,['#c8553d','#3d74c8','#e8c240'][i%3],-2+r()*4,-24+r()*48)}})],
 WT1:[r=>({w:22,h:22,chim:[],draw:(g,a)=>{longShadow(g,-8,-8,16,16,a,22,8);circ(g,0,0,9,'#cfc5b0');cone(g,0,0,8,'#6b7a86',a,0);g.fillStyle='#d8453a';g.fillRect(-.3,-11,.6,3)}})],
});
['RR','ST','LT','SL','ZO','WT'].forEach(k=>ONE.add(k));
// Dynamische Teile, die das Spiel/die Animation selbst zeichnet (lokale Koordinaten vor Drehung). building(...,{dyn:false}) lässt sie weg.
const DYN={RR1:[{k:'wheel',x:-4,y:0,R:15},{k:'carousel',x:12,y:-10,R:7}],MU1:[{k:'blades',x:0,y:-1,R:13}],LT1:[{k:'beam',x:0,y:0,R:90}]};
// ---------- Gelände ----------
function ground(g,w,h,seed=1){const r=rng(seed);
  g.fillStyle=PAL.grass;g.fillRect(0,0,w,h);
  const n=(w*h/220)|0;for(let i=0;i<n;i++){g.fillStyle=r()<.5?PAL.speck:PAL.grass2;g.fillRect(r()*w,r()*h,2,1.2)}
  g.strokeStyle=PAL.weave;g.lineWidth=1;g.beginPath();for(let k=0;k<w+h;k+=4){g.moveTo(k,0);g.lineTo(k-h,h)}g.stroke();
  if(SEASON.bloom>.3)flowers(g,w,h,seed,w*h/260*SEASON.bloom);if(SEASON.fall>.3){const r2=rng(seed+7);for(let i=0;i<w*h/300*SEASON.fall;i++){g.fillStyle=['#d9762a','#c8553d','#e8b040'][i%3];g.fillRect(r2()*w,r2()*h,1.4,1)}}
}
function polyline(g,pts){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1])}
function river(g,pts,bw=40,seed=3){
  g.save();g.lineCap='round';g.lineJoin='round';
  polyline(g,pts);g.strokeStyle=PAL.bank;g.lineWidth=bw+8;g.stroke();
  polyline(g,pts);g.strokeStyle=PAL.water;g.lineWidth=bw;g.stroke();
  polyline(g,pts);g.strokeStyle=PAL.waterDeep;g.lineWidth=bw*.45;g.stroke();
  g.setLineDash([6,9]);polyline(g,pts);g.strokeStyle=PAL.water2;g.lineWidth=1.6;g.stroke();
  // Nähte entlang des Ufers
  g.setLineDash([4,3]);g.strokeStyle=PAL.stitch;g.lineWidth=1.2;
  const off=(o)=>{const q=[];for(let i=0;i<pts.length;i++){const p=pts[Math.max(0,i-1)],n=pts[Math.min(pts.length-1,i+1)];const dx=n[0]-p[0],dy=n[1]-p[1],L=Math.hypot(dx,dy)||1;q.push([pts[i][0]-dy/L*o,pts[i][1]+dx/L*o])}return q};
  for(const o of[bw/2-3,-(bw/2-3)]){polyline(g,off(o));g.stroke()}
  g.setLineDash([]);g.strokeStyle=PAL.water2;g.lineWidth=1.5;const r=rng(seed);
  for(let i=1;i<pts.length-1;i+=2){const[px,py]=pts[i];const ox=(r()-.5)*bw*.5;wave(g,px+ox,py)}
  if(SEASON.snow>.05){g.globalAlpha=SEASON.snow;g.lineCap='round';for(const o of[bw/2-2,-(bw/2-2)]){polyline(g,off(o));g.strokeStyle='#e9f2f6';g.lineWidth=6;g.stroke();polyline(g,off(o*.86));g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.2;g.stroke()}g.globalAlpha=1}
  g.restore();
}
function wave(g,x,y){g.beginPath();g.moveTo(x-6,y);g.quadraticCurveTo(x-3,y-3,x,y);g.quadraticCurveTo(x+3,y+3,x+6,y);g.stroke()}
function smoothPoly(g,p){const n=p.length;g.beginPath();const m=i=>[(p[i%n][0]+p[(i+1)%n][0])/2,(p[i%n][1]+p[(i+1)%n][1])/2];const s=m(0);g.moveTo(s[0],s[1]);
  for(let i=1;i<=n;i++){const q=p[i%n],e=m(i);g.quadraticCurveTo(q[0],q[1],e[0],e[1])}g.closePath()}
function pond(g,p){g.save();smoothPoly(g,p);g.strokeStyle=PAL.bank;g.lineWidth=8;g.stroke();g.fillStyle=PAL.water;g.fill();
  g.clip();smoothPoly(g,p);g.strokeStyle=PAL.water2;g.lineWidth=5;g.globalAlpha=.5;g.stroke();g.globalAlpha=1;
  g.setLineDash([4,3]);g.strokeStyle=PAL.stitch;g.lineWidth=1.2;
  const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cy=p.reduce((s,q)=>s+q[1],0)/p.length;
  smoothPoly(g,p.map(([x,y])=>[cx+(x-cx)*.85,cy+(y-cy)*.85]));g.stroke();g.setLineDash([]);if(SEASON.snow>.05){g.globalAlpha=SEASON.snow;smoothPoly(g,p);g.strokeStyle='#e9f2f6';g.lineWidth=10;g.stroke();g.globalAlpha=1}g.strokeStyle=PAL.water2;g.lineWidth=1.5;wave(g,cx-4,cy);g.restore()}
function roundPoly(g,p,r=7){const n=p.length;g.beginPath();const m=[(p[0][0]+p[n-1][0])/2,(p[0][1]+p[n-1][1])/2];g.moveTo(m[0],m[1]);
  for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];g.arcTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2,r)}g.closePath()}
function field(g,p,f=0,seed=1,a=0){let[c1,c2]=PAL.crop[f]||PAL.crop[f%4];if(SEASON.fall>0){c1=mixC(c1,'#c8b080',SEASON.fall*.45);c2=mixC(c2,'#a8905a',SEASON.fall*.45)}if(SEASON.snow>0){c1=mixC(c1,'#e6ebe8',SEASON.snow*.85);c2=mixC(c2,'#ffffff',SEASON.snow*.7)}if(SEASON.bloom>0&&f<4){c1=mixC(c1,'#a6c46a',SEASON.bloom*.8);c2=mixC(c2,'#8db458',SEASON.bloom*.8)}const fr2=rng(seed*31+f);
  g.save();roundPoly(g,p);g.fillStyle=c1;g.fill();g.clip();
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  const R=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
  g.translate(cx,cy);g.rotate(a);g.fillStyle=c2;
  if(f===3){for(let k=-R;k<R;k+=7){g.fillStyle='#8f6e46';g.fillRect(-R,k,2*R,3);g.fillStyle=c2;for(let j=-R;j<R;j+=5)g.fillRect(j,k+.4,3.2,2.2)}}
  else if(f===2){for(let k=-R;k<R;k+=6)for(let j=-R+(k/6%2?2.5:0);j<R;j+=5)g.fillRect(j,k,2.6,2.6)}
  else if(f===4){for(let k=-R;k<R;k+=5)for(let j=-R+(k/5%2?2.5:0);j<R;j+=5){circ(g,j,k,1.5,c2);circ(g,j,k,.6,'#6a4a2a')}}
  else if(f===5){const cs=['#6aa24c','#3f7f43','#c8553d','#9fc85a','#8a6aa8','#e0a63a'];for(let k=-R,i=0;k<R;k+=4.5,i++){const c=cs[i%cs.length];g.fillStyle=c;for(let j=-R;j<R;j+=2.4)circ(g,j,k+2,.9,c)}}
  else if(f===6){for(let k=-R;k<R;k+=4){g.fillStyle=PAL.shadow;g.fillRect(-R,k+1,2*R,1.6);g.fillStyle=c2;g.fillRect(-R,k,2*R,1.8);g.fillStyle='#6a3a6a';for(let j=-R;j<R;j+=6)g.fillRect(j,k+.9,.9,.9)}}
  else if(f===7){for(let k=-R;k<R;k+=10)for(let j=-R+(k/10%2?5:0);j<R;j+=10){shadowCirc(g,j,k,2.6,a,2);circ(g,j,k,2.6,c2);circ(g,j-.8,k-.8,1.1,lighten(c2,.2));circ(g,j+.8,k+.4,.45,'#d8453a')}}
  else if(f===8){for(let k=-R;k<R;k+=8){g.fillStyle=c2;g.fillRect(-R,k,2*R,4)}for(let i=0;i<R*R/220;i++){const bx=(fr2()-.5)*R,by=(fr2()-.5)*R;hay(g,bx,by,a)}}
  else if(f===9){for(let k=-R;k<R;k+=6)for(let j=-R+(k/6%2?3:0);j<R;j+=6){circ(g,j,k,1.6,'#4f7f3a');if(fr2()<.5){circ(g,j+.8,k+.6,1.2,c2);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(j+.6,k-.4,.4,2)}}}
  else if(f===10){for(let k=-R;k<R;k+=5){g.fillStyle='#6f7a4a';g.fillRect(-R,k+2.6,2*R,1.6);for(let j=-R;j<R;j+=2.2)circ(g,j,k+1.4,1.3,j%4<2?c2:lighten(c2,.12))}}
  else for(let k=-R;k<R;k+=7)g.fillRect(-R,k,2*R,3);
  g.restore();
  g.save();g.setLineDash([4,3]);g.strokeStyle=PAL.stitch;g.lineWidth=1.3;
  const cx2=p.reduce((s,q)=>s+q[0],0)/p.length,cy2=p.reduce((s,q)=>s+q[1],0)/p.length;
  roundPoly(g,p.map(([x,y])=>{const dx=x-cx2,dy=y-cy2,L=Math.hypot(dx,dy)||1;return[x-dx/L*5,y-dy/L*5]}),5);g.stroke();g.restore()}
function fieldRect(g,x,y,w,h,a=0,f=0,seed=1){const c=Math.cos(a),s=Math.sin(a);const pts=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([u,v])=>[x+u*c-v*s,y+u*s+v*c]);field(g,pts,f,seed,a)}
