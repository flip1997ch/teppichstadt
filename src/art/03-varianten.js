// ---------- Varianten (freie Formen) ----------
// Walmdach / Zeltdach (w==h)
function hip(g,x,y,w,h,col,a,d=3.5){
  if(d)shadowRect(g,x,y,w,h,a,d);
  const cx=x+w/2,cy=y+h/2,F=[];
  if(w>=h){const i=h/2;const r1=[x+i,cy],r2=[x+w-i,cy];
    F.push([[[x,y],[x+w,y],r2,r1],0,-1],[[[x,y+h],[x+w,y+h],r2,r1],0,1],[[[x,y],r1,[x,y+h]],-1,0],[[[x+w,y],r2,[x+w,y+h]],1,0])}
  else{const i=w/2;const r1=[cx,y+i],r2=[cx,y+h-i];
    F.push([[[x,y],[x,y+h],r2,r1],-1,0],[[[x+w,y],[x+w,y+h],r2,r1],1,0],[[[x,y],r1,[x+w,y]],0,-1],[[[x,y+h],r2,[x+w,y+h]],0,1])}
  for(const[p,nx,ny] of F){poly(g,p);g.closePath();g.fillStyle=lit(col,nx,ny,a);g.fill()}
  g.strokeStyle=lighten(col,.4);g.lineWidth=.9;
  for(const[p] of F.slice(0,2)){g.beginPath();g.moveTo(p[2][0],p[2][1]);g.lineTo(p[3][0],p[3][1]);g.stroke()}
  for(const[p] of F){g.beginPath();g.moveTo(p[0][0],p[0][1]);g.lineTo(p[p.length===3?1:3][0],p[p.length===3?1:3][1]);g.stroke();
    if(p.length===4){g.beginPath();g.moveTo(p[1][0],p[1][1]);g.lineTo(p[2][0],p[2][1]);g.stroke()}}
  snowRoof(g,x,y,w,h,w>=h?'x':'y');g.strokeStyle=darken(col,.35);g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);
}
function dormer(g,x,y,col,a,ridge='y'){gable(g,x-2.5,y-2.5,5,5,col,a,ridge,1.2)}
function hedge(g,x,y,w,h,a){g.save();g.lineJoin='round';const[sx,sy]=sv(a,1.5);rr(g,x+sx,y+sy,w,h,4);g.strokeStyle=PAL.shadow;g.lineWidth=3;g.stroke();
  rr(g,x,y,w,h,4);g.strokeStyle=PAL.tree;g.lineWidth=3;g.stroke();g.setLineDash([2,2.5]);g.strokeStyle=PAL.tree2;g.lineWidth=1.2;g.stroke();g.restore()}
function umbrella(g,x,y,c,a){shadowCirc(g,x,y,3.2,a,2);circ(g,x,y,3.2,c);g.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<4;k++){g.beginPath();g.moveTo(x,y);g.arc(x,y,3.2,k*Math.PI/2,k*Math.PI/2+Math.PI/4);g.fill()}circ(g,x,y,.7,'#555')}
function parkLot(g,x,y,w,h,a,r,n){g.fillStyle='#7b7f84';rr(g,x,y,w,h,2);g.fill();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.8;
  const cols=Math.floor((w-2)/7.5);for(let i=0;i<=cols;i++){const px=x+1+i*7.5;g.beginPath();g.moveTo(px,y+1);g.lineTo(px,y+h/2-2);g.moveTo(px,y+h/2+2);g.lineTo(px,y+h-1);g.stroke()}
  for(let i=0;i<cols;i++)for(const row of[0,1])if(r()<n){g.save();g.translate(x+1+i*7.5+3.75,y+(row?h*.75:h*.25));g.rotate(Math.PI/2);vehicle(g,'car',{col:PAL.car[(r()*PAL.car.length)|0],a:a+Math.PI/2});g.restore()}}
const FAM=[
  {name:'Altstadt rot',roof:['#b5654a','#a8483a','#c8553d','#9c5a44','#b86e52']},
  {name:'Schiefer',roof:['#6b7a86','#5e6b75','#7a8691','#4f5d68','#86919a']},
  {name:'Ocker',roof:['#d98b3a','#c98a5a','#d9b74a','#b8864a','#e0a060']},
  {name:'Braun',roof:['#7d6a5a','#8a6a4a','#6e5a4a','#9a7a5a','#a0705a']},
  {name:'Bunt',roof:null}];
let curFam=null,curDyn=true;
function rcol(r,list){if(curFam&&curFam.roof&&(list===PAL.roof||list.length>=3&&list.every(c=>PAL.roof.includes(c)||c==='#6b7a86'||c==='#7d6a5a')))list=curFam.roof;
  const c=list[(r()*list.length)|0];const f=(r()-.5)*.16;return f>0?lighten(c,f):darken(c,-f)}
function balconies(g,x,y,w,step=5){g.fillStyle='rgba(255,255,255,.6)';for(let k=x+2;k<x+w-3;k+=step)g.fillRect(k,y-1.4,3,1.4)}
function stair(g,x,y,col,a){box(g,x,y,5,5,darken(col,.15),a,1)}

// Gemeindehaus-Details: Pflaster-Vorplatz, Fahne, Uhr, Münzschild, Brunnen, Laterne, Kuppel
function civic_paving(g,x,y,w,h,a){g.fillStyle='#d9cfb6';rr(g,x,y,w,h,3);g.fill();g.strokeStyle='rgba(120,105,80,.35)';g.lineWidth=.7;
  for(let k=x+6;k<x+w-3;k+=6){g.beginPath();g.moveTo(k,y+1);g.lineTo(k,y+h-1);g.stroke()}
  g.strokeStyle='#b9ad92';g.lineWidth=1;g.setLineDash([2,2.2]);rr(g,x+1.8,y+1.8,w-3.6,h-3.6,2);g.stroke();g.setLineDash([])}
function civic_beds(g,x,y,w,h,a){g.fillStyle='#7da05c';rr(g,x,y,w,h,2);g.fill();const cs=['#d8453a','#e8c240','#f4efe2','#c86ab0'];
  for(let i=0;i<w*h/9;i++){const px=x+1.5+((i*37)%100)/100*(w-3),py=y+1.5+((i*61)%100)/100*(h-3);circ(g,px,py,.8,cs[i%4])}}
function civic_dome(g,x,y,R,col,a){shadowCirc(g,x,y,R,a,4);const N=8;for(let k=0;k<N;k++){const a0=k/N*Math.PI*2+.39,a1=(k+1)/N*Math.PI*2+.39,m=(a0+a1)/2;
  poly(g,[[x,y],[x+Math.cos(a0)*R,y+Math.sin(a0)*R],[x+Math.cos(a1)*R,y+Math.sin(a1)*R]]);g.closePath();g.fillStyle=lit(col,Math.cos(m),Math.sin(m),a);g.fill()}
  g.strokeStyle=darken(col,.3);g.lineWidth=.8;for(let k=0;k<N;k++){const a0=k/N*Math.PI*2+.39;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a0)*R,y+Math.sin(a0)*R);g.stroke()}
  circ(g,x,y,R*.16,'#e8c240')}
function gold(g,x,y,a){circ(g,x,y,1.2,'#e8c240')}
function civic_fountain(g,x,y,r,a){shadowCirc(g,x,y,r+1,a,2);circ(g,x,y,r+1,'#bdb29a');circ(g,x,y,r,'#6fb0c8');circ(g,x,y,r*.55,'#8cc7d9');
  g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=.7;g.beginPath();g.arc(x,y,r*.78,0,7);g.stroke()}
function civic_lamp(g,x,y,a){shadowCirc(g,x,y,1,a,2);circ(g,x,y,1,'#4a4f55');circ(g,x-.2,y-.2,.5,'#f2d680')}
function clockFace(g,x,y,r){circ(g,x,y,r,'#f4efe2');g.strokeStyle='#5a5348';g.lineWidth=.6;g.beginPath();g.arc(x,y,r,0,7);g.stroke();
  g.beginPath();g.moveTo(x,y);g.lineTo(x,y-r*.7);g.moveTo(x,y);g.lineTo(x+r*.5,y+r*.2);g.stroke()}
function coinBadge(g,x,y,r){circ(g,x,y,r+.6,'#b8923a');circ(g,x,y,r,'#e8c240');g.strokeStyle='#b8923a';g.lineWidth=.6;g.beginPath();g.arc(x,y,r*.65,0,7);g.stroke();circ(g,x-r*.3,y-r*.3,r*.25,'#fff3b8')}
// Bewegte Teile je Stufe: f = Fahne (x,y,h,col), j = Springbrunnen-Strahlen (x,y,R,n)
const CIVIC={2:[{k:'f',x:19,y:-15,h:15,c:'#d8453a'}],
 3:[{k:'f',x:-22,y:-12,h:16,c:'#d8453a'},{k:'f',x:22,y:-12,h:16,c:'#e8c240'},{k:'j',x:0,y:-19,R:5,n:6}],
 4:[{k:'f',x:-37,y:-15,h:18,c:'#d8453a'},{k:'f',x:37,y:-15,h:18,c:'#e8c240'},{k:'f',x:0,y:6,h:20,c:'#d8453a'},{k:'j',x:0,y:-25,R:5.6,n:9},{k:'j',x:-14,y:-22,R:2.8,n:4},{k:'j',x:14,y:-22,R:2.8,n:4}],
 5:[{k:'f',x:-43,y:-27,h:20,c:'#d8453a'},{k:'f',x:43,y:-27,h:20,c:'#e8c240'},{k:'f',x:-30,y:20,h:18,c:'#e8c240'},{k:'f',x:30,y:20,h:18,c:'#d8453a'},{k:'f',x:0,y:24,h:24,c:'#d8453a'},{k:'j',x:0,y:-9,R:10,n:14}]};
function civicFlag(g,p,t,a){const L=p.h*.5,n=6;const pts=[],sh=[];for(let i=0;i<=n;i++){const u=i/n,w=Math.sin(t*3.2-u*3.4)*1.7*u;pts.push([p.x+u*L,p.y+w])}
  g.save();g.translate(p.x,p.y);g.rotate(-a);g.translate(-p.x,-p.y);
  const[sx,sy]=[1.4,1.8];g.fillStyle=PAL.shadow;poly(g,[...pts.map(q=>[q[0]+sx,q[1]+sy]),...pts.slice().reverse().map(q=>[q[0]+sx,q[1]+sy+4.2])]);g.fill();
  g.fillStyle=p.c;poly(g,[...pts,...pts.slice().reverse().map(q=>[q[0],q[1]+4.2])]);g.closePath();g.fill();
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.7;g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]+2.1):g.moveTo(q[0],q[1]+2.1));g.stroke();g.restore()}
function civicJet(g,p,t,a){const{x,y,R,n}=p;g.save();g.translate(x,y);g.rotate(-a);
  for(let k=0;k<2;k++){const ph=((t*.6+k*.5)%1);g.strokeStyle=`rgba(255,255,255,${.7*(1-ph)})`;g.lineWidth=.7;g.beginPath();g.arc(0,0,R*(.25+ph*.6),0,7);g.stroke()}
  const hc=R*(.9+.25*Math.sin(t*2.4));g.fillStyle='rgba(235,248,255,.9)';g.beginPath();g.moveTo(-R*.09,0);g.lineTo(0,-hc*.7);g.lineTo(R*.09,0);g.fill();circ(g,0,-hc*.7,R*.1,'#fff');
  for(let i=0;i<n;i++){const an=i/n*Math.PI*2,ph=((t*.8+i*.37)%1),rr0=R*.12+ph*R*.72,hh=Math.sin(ph*Math.PI)*R*.85,px=Math.cos(an)*rr0,py=Math.sin(an)*rr0;
    circ(g,px,py,.55,'rgba(40,90,120,.35)');circ(g,px,py-hh*.8,.85,i%2?'#e9f7ff':'#bfe6f5')}
  g.restore()}
function civicLive(g,lv,t,a){const L=CIVIC[Math.max(2,Math.min(5,lv|0))];if(!L)return;for(const p of L)if(p.k==='j')civicJet(g,p,t,a);for(const p of L)if(p.k==='f')civicFlag(g,p,t,a)}
// statisch: Fahnenmasten (und im Ruhezustand Fahne/Strahl, wenn dyn)
function civicParts(lv,g,a){const L=CIVIC[lv];if(!L)return;for(const p of L)if(p.k==='f'){const[sx,sy]=sv(a,2);g.strokeStyle=PAL.shadow;g.lineWidth=1;g.beginPath();g.moveTo(p.x+sx,p.y+sy);g.lineTo(p.x+sx+p.h*.12,p.y+sy+2.5);g.stroke();circ(g,p.x,p.y,1.4,'#8a8f94');circ(g,p.x-.3,p.y-.3,.5,'#e8c240')}
  if(curDyn){const t=.4;for(const p of L)if(p.k==='j')civicJet(g,p,t,a);for(const p of L)if(p.k==='f')civicFlag(g,p,t,a)}}

// Variantentabelle: jede Variante gibt {w,h,chim,draw}. Ursprung Mitte, Front -y.
const VAR={
 R1:[
  r=>{const w=16+r()*4|0,h=13+r()*3|0,c=rcol(r,PAL.roof),cs=r()<.5?-1:1,bu=r()<.6;return{w:w+(bu?4:0),h,chim:[[cs*w*.25,-h*.2]],draw:(g,a)=>{const x=-w/2-(bu?2:0),y=-h/2;gable(g,x,y,w,h,c,a);chimneyDraw(g,cs*w*.25-(bu?2:0),-h*.2,a);if(bu)bush(g,x+w+3,y+h-3,2.8,a)}}},
  r=>{const w=18+r()*4|0,h=15+r()*3|0,c=rcol(r,PAL.roof);return{w,h,chim:[[w*.2,0]],draw:(g,a)=>{hip(g,-w/2,-h/2,w,h,c,a);chimneyDraw(g,w*.2,0,a)}}},
  r=>{const s=15+r()*3|0,c=rcol(r,PAL.roof);return{w:s,h:s,chim:[],draw:(g,a)=>{hip(g,-s/2,-s/2,s,s,c,a)}}},
  r=>{const w=22+r()*3|0,h=21,c=rcol(r,PAL.roof),side=r()<.5?-1:1;return{w,h,chim:[[-side*w*.25,-h/2+6]],draw:(g,a)=>{const x=-w/2,y=-h/2,ww=10;
    const wx=side<0?x:x+w-ww;shadowRect(g,wx,y+6,ww,h-6,a,3.5);shadowRect(g,x,y,w,12,a,3.5);gable(g,wx,y+6,ww,h-6,c,a,'y',0);gable(g,x,y,w,12,c,a,'x',0);chimneyDraw(g,-side*w*.25,y+6,a)}}},
  r=>{const w=16+r()*3|0,h=14,c=rcol(r,PAL.roof),side=r()<.5?-1:1;return{w:w+9,h,chim:[],draw:(g,a)=>{const x=-(w+9)/2;const hx=side<0?x+9:x,gx=side<0?x:x+w;
    flatRoof(g,gx,-h/2+3,9,h-3,'#b9b4a8',a,2);gable(g,hx,-h/2,w,h,c,a);g.fillStyle='#bdb3a0';g.fillRect(gx+1.5,-h/2-3,6,4)}}},
  r=>{const c=rcol(r,PAL.roof),S=28;return{w:S,h:S,chim:[[-4,-8]],draw:(g,a)=>{g.fillStyle=lighten(PAL.grass,.08);rr(g,-S/2,-S/2,S,S,4);g.fill();hedge(g,-S/2+1.5,-S/2+1.5,S-3,S-3,a);
    g.fillStyle=PAL.yard;g.fillRect(-2,-S/2,4,8);gable(g,-9,-8,16,12,c,a);chimneyDraw(g,-4,-6,a);box(g,6,7,5,4,PAL.wood,a);g.save();g.translate(-6,8);tree(g,4.5,(r()*99)|0,a);g.restore()}}},
 ],
 R2:[
  r=>{const c=rcol(r,PAL.roof);return{w:28,h:18,chim:[[-8,-3],[8,-3]],draw:(g,a)=>{gable(g,-14,-8,28,16,c,a);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-.5,-8,1,16);chimneyDraw(g,-8,-3,a);chimneyDraw(g,8,-3,a)}}},
  r=>{const n=3+(r()*3|0),uw=9.5,c=rcol(r,PAL.roof),off=[...Array(n)].map(()=>(r()-.5)*3),cols=[...Array(n)].map(()=>r()<.5?lighten(c,r()*.12):darken(c,r()*.12));const w=Math.ceil(n*uw),h=17;
   return{w,h,chim:off.map((o,i)=>[-w/2+uw*i+uw*.7,o-2]),draw:(g,a)=>{for(let i=0;i<n;i++)shadowRect(g,-w/2+uw*i,-h/2+1.5+off[i],uw,h-3,a,3.5,0);
    for(let i=0;i<n;i++)gable(g,-w/2+uw*i,-h/2+1.5+off[i],uw,h-3,cols[i],a,'x',0);for(let i=0;i<n;i++)chimneyDraw(g,-w/2+uw*i+uw*.7,off[i]-2,a)}}},
  r=>{const c=rcol(r,PAL.roof),w=30,h=26;return{w,h,chim:[[8,-8]],draw:(g,a)=>{shadowRect(g,-6,-1,12,14,a,3.5);shadowRect(g,-15,-13,30,13,a,3.5);
    gable(g,-6,-1,12,14,c,a,'y',0);gable(g,-15,-13,30,13,c,a,'x',0);chimneyDraw(g,8,-9,a);dormer(g,-8,-9.5,c,a)}}},
  r=>{const c=rcol(r,PAL.roof),side=r()<.5?-1:1;return{w:34,h:24,chim:[[side*-6,0]],draw:(g,a)=>{const wx=side>0?7:-17;shadowRect(g,wx,-4,10,12,a,3);hip(g,wx,-4,10,12,c,a,0);
    hip(g,side>0?-17:-7,-10,24,20,c,a);dormer(g,side>0?-10:0,-6.5,c,a);dormer(g,side>0?-2:8,-6.5,c,a);chimneyDraw(g,side*-6,1,a)}}},
  r=>{const c=rcol(r,PAL.roof);return{w:30,h:18,chim:[[0,-1]],draw:(g,a)=>{gable(g,-15,-9,30,18,c,a);for(const x of[-9,0,9]){dormer(g,x,-5,c,a);dormer(g,x,5,c,a)}chimneyDraw(g,4.5,-1,a)}}},
 ],
 R3:[
  r=>{const fc=rcol(r,PAL.flat);return{w:26,h:24,chim:[],draw:(g,a)=>{flatRoof(g,-13,-12,26,24,fc,a);box(g,-9,3,7,5,darken(fc,.12),a);box(g,4,-8,6,6,'#9fa4a8',a);balconies(g,-13,-12,26)}}},
  r=>{const fc=rcol(r,PAL.flat),w=44+(r()*6|0);return{w,h:18,chim:[],draw:(g,a)=>{flatRoof(g,-w/2,-9,w,18,fc,a);for(let k=-w/2+8;k<w/2-4;k+=14)stair(g,k,-2.5,fc,a);balconies(g,-w/2,-9,w,4.5);
    g.fillStyle='rgba(255,255,255,.55)';for(let k=-w/2+2;k<w/2-3;k+=4.5)g.fillRect(k,9,3,1.4)}}},
  r=>{const fc=rcol(r,PAL.flat),side=r()<.5?-1:1;return{w:36,h:32,chim:[],draw:(g,a)=>{const wx=side>0?6:-18;shadowRect(g,wx,-16,12,32,a,5);shadowRect(g,-18,-16,36,13,a,5);
    flatRoof(g,wx,-16,12,32,fc,a,0);flatRoof(g,-18,-16,36,13,fc,a,0);stair(g,wx+3.5,5,fc,a);stair(g,-side*8-2.5,-12,fc,a);balconies(g,-18,-16,36)}}},
  r=>{const fc=rcol(r,PAL.flat),S=40;return{w:S,h:S,chim:[],draw:(g,a)=>{shadowRect(g,-S/2,-S/2,S,S,a,5);
    for(const[x,y,w,h] of[[-S/2,-S/2,S,11],[-S/2,S/2-11,S,11],[-S/2,-S/2+11,11,S-22],[S/2-11,-S/2+11,11,S-22]])flatRoof(g,x,y,w,h,fc,a,0);
    g.fillStyle=lighten(PAL.grass,.05);g.fillRect(-9,-9,18,18);g.fillStyle=PAL.shadow;g.fillRect(-9,-9,18,3);g.fillRect(-9,-9,3,18);g.save();g.translate(1,1);tree(g,4.5,7,a);g.restore();balconies(g,-S/2,-S/2,S)}}},
  r=>{const c=rcol(r,['#6b7a86','#7d6a5a','#a8483a','#4f7fb8']);return{w:30,h:26,chim:[[-6,-2],[6,-2]],draw:(g,a)=>{hip(g,-15,-13,30,26,c,a,5);
    for(const x of[-7,7]){dormer(g,x,-9,c,a,'y');dormer(g,x,9,c,a,'y')}dormer(g,-11,0,c,a,'x');dormer(g,11,0,c,a,'x');chimneyDraw(g,-4,-2,a);chimneyDraw(g,4,2,a);balconies(g,-15,-13,30,6)}}},
 ],
 C1:[
  r=>{const c=rcol(r,PAL.roof),ac=rcol(r,['#c8553d','#3d74c8','#4f9c8f','#d98b3a']);return{w:20,h:20,chim:[],draw:(g,a)=>{gable(g,-9,-5,18,14,c,a);awning(g,-8,-10,16,5,ac,a)}}},
  r=>{const c=rcol(r,PAL.roof),ac=rcol(r,['#c8553d','#3d74c8','#4f9c8f']);return{w:22,h:20,chim:[[5,2]],draw:(g,a)=>{hip(g,-11,-5,22,15,c,a);awning(g,-9,-10,18,5,ac,a);chimneyDraw(g,5,3,a)}}},
  r=>{const c=rcol(r,PAL.roof),ac=rcol(r,['#c8553d','#3d74c8','#4f9c8f','#d98b3a']);return{w:26,h:26,chim:[],draw:(g,a)=>{shadowRect(g,3,-6,10,19,a,3.5);shadowRect(g,-13,-8,26,11,a,3.5);
    gable(g,3,-6,10,19,c,a,'y',0);gable(g,-13,-8,26,11,c,a,'x',0);awning(g,-12,-13,24,5,ac,a);awning(g,-12,4,14,4,ac,a)}}},
  r=>{const c=rcol(r,PAL.roof),uc=['#c8553d','#3d74c8','#e8c240','#4f9c8f'];return{w:22,h:28,chim:[[4,6]],draw:(g,a)=>{gable(g,-10,-2,20,15,c,a);chimneyDraw(g,4,6,a);
    for(const[x,y] of[[-6,-9],[1,-11],[7,-8]])umbrella(g,x,y,uc[(r()*4)|0],a)}}},
 ],
 C2:[
  r=>{const fc=rcol(r,PAL.flat),ac=rcol(r,['#c8553d','#3d74c8','#4f9c8f','#d98b3a']);return{w:26,h:22,chim:[],draw:(g,a)=>{flatRoof(g,-13,-6,26,17,fc,a,4);awning(g,-12,-11,24,5,ac,a);box(g,4,-1,5,5,'#9fa4a8',a)}}},
  r=>{const c=rcol(r,['#a8483a','#7d6a5a','#c8553d']),uc=['#2f6fe0','#c8553d','#2fae4e','#e8c240'];return{w:30,h:32,chim:[[-8,4]],draw:(g,a)=>{
    g.fillStyle=PAL.yard;rr(g,-15,-16,30,12,3);g.fill();stitch(g,-13.5,-14.5,27,9,2);for(const[x,y] of[[-9,-11],[-1,-9],[7,-11]])umbrella(g,x,y,uc[(r()*4)|0],a);
    gable(g,-14,-3,28,18,c,a);chimneyDraw(g,-8,4,a);g.fillStyle='#e8c240';g.fillRect(-3,-4.5,6,1.5)}}},
  r=>{const fc=rcol(r,PAL.flat),w=40;return{w,h:20,chim:[],draw:(g,a)=>{flatRoof(g,-w/2,-5,w,15,fc,a,4);
    const ac=['#c8553d','#3d74c8','#4f9c8f','#d98b3a'];awning(g,-w/2+1,-10,18,5,ac[(r()*4)|0],a);awning(g,1,-10,18,5,ac[(r()*4)|0],a);box(g,-6,0,6,5,'#9fa4a8',a)}}},
 ],
 C3:[
  r=>{const fc=rcol(r,PAL.flat),ac=rcol(r,['#c8553d','#3d74c8']);return{w:30,h:26,chim:[],draw:(g,a)=>{flatRoof(g,-15,-8,30,21,fc,a,5);awning(g,-14,-13,28,5,ac,a);
    g.fillStyle='#9fd3f0';g.fillRect(-10,-2,20,4);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(-10,-2,20,1.2);box(g,-10,6,5,4,'#9fa4a8',a);box(g,4,6,6,4,'#9fa4a8',a)}}},
  r=>{const fc=rcol(r,PAL.flat);return{w:40,h:42,chim:[],draw:(g,a)=>{parkLot(g,-20,-21,40,19,a,r,.55);flatRoof(g,-20,0,40,21,fc,a,5);
    g.fillStyle='#d8453a';g.fillRect(-8,-1,16,3);box(g,-14,6,6,5,'#9fa4a8',a);box(g,8,8,5,5,'#9fa4a8',a)}}},
  r=>{const fc=rcol(r,PAL.flat);return{w:46,h:36,chim:[],draw:(g,a)=>{shadowRect(g,-23,-12,46,30,a,6);flatRoof(g,-23,-12,46,30,fc,a,0);
    g.fillStyle='#9fd3f0';g.beginPath();g.arc(0,3,8,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.8;for(let k=0;k<6;k++){g.beginPath();g.moveTo(0,3);g.lineTo(8*Math.cos(k*1.05),3+8*Math.sin(k*1.05));g.stroke()}
    for(const x of[-19,-11,11,19])awning(g,x-4,-17,8,5,['#c8553d','#3d74c8','#4f9c8f','#d98b3a'][(x+19)/8|0],a);box(g,-18,8,6,5,'#9fa4a8',a);box(g,12,-6,6,5,'#9fa4a8',a)}}},
 ],
 I1:[null,
  r=>{const c='#8a6a4a';return{w:30,h:24,chim:[[6,0]],draw:(g,a)=>{g.fillStyle=PAL.yard;rr(g,-15,-12,30,24,3);g.fill();gable(g,-13,-4,18,15,c,a);chimneyDraw(g,0,1,a);
    for(let i=0;i<3;i++){const y=-9+i*6;box(g,8,y,6,4,'#c89a5c',a,1);g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=.6;g.beginPath();g.moveTo(8,y+2);g.lineTo(14,y+2);g.stroke()}}}},
 ],
 I2:[null,
  r=>{const c=rcol(r,['#8d9196','#9a8f80','#7f8a8e']),w=40;return{w,h:28,chim:[],draw:(g,a)=>{gable(g,-w/2,-6,w,20,c,a,'x',5);g.fillStyle='#5a5f64';for(let k=-w/2+4;k<w/2-6;k+=9)g.fillRect(k,-8,6,2);
    g.save();g.translate(-8,-11);vehicle(g,'truck',{col:PAL.car[(r()*8)|0],a});g.restore()}}},
 ],
 I3:[null,
  r=>{return{w:38,h:30,chim:[[12,-8]],draw:(g,a)=>{flatRoof(g,-19,-15,20,14,'#a9acaf',a);for(const[x,y,rr2] of[[-10,7,6],[3,7,6],[13,-2,4.5]]){shadowCirc(g,x,y,rr2,a,5);circ(g,x,y,rr2,'#dfe2e3');circ(g,x-1,y-1,rr2*.55,'#f2f3f4')}
    shadowCirc(g,12,-8,3,a,8);circ(g,12,-8,3,'#9a5a46');circ(g,12,-8,1.7,'#3a2a24')}}},
 ],
 K1:[ // Kirche
  r=>{const c=rcol(r,['#7d6a5a','#a8483a','#6b7a86']);return{w:24,h:40,chim:[],draw:(g,a)=>{g.fillStyle=PAL.stone;rr(g,-12,-20,24,40,4);g.fill();stitch(g,-10.5,-18.5,21,37,3);
    shadowRect(g,-7,-4,14,22,a,5);gable(g,-7,-4,14,22,c,a,'y',0);shadowRect(g,-5,-16,10,10,a,9);hip(g,-5,-16,10,10,'#4f9c8f',a,0);circ(g,0,-11,1,'#e8c240')}}},
 ],
 E1:[ // Schule
  r=>{const c=rcol(r,['#c8553d','#b5654a','#7d6a5a']);return{w:42,h:32,chim:[],draw:(g,a)=>{g.fillStyle='#b8b2a6';rr(g,-21,-16,42,32,3);g.fill();
    g.strokeStyle='#fff';g.lineWidth=.8;g.strokeRect(-14,-13,14,9);g.beginPath();g.arc(-7,-8.5,2.5,0,7);g.stroke();
    shadowRect(g,-21,2,42,14,a,4);shadowRect(g,7,-16,14,18,a,4);gable(g,7,-16,14,18,c,a,'y',0);gable(g,-21,2,42,14,c,a,'x',0);box(g,-2,5,4,4,'#e8c240',a,1)}}},
 ],
 A1:[ // Rathaus
  r=>{const c=rcol(r,['#6b7a86','#a8483a']);return{w:32,h:24,chim:[],draw:(g,a)=>{hip(g,-16,-9,32,18,c,a,5);shadowRect(g,-4,-4,8,8,a,8);hip(g,-4,-4,8,8,'#4f9c8f',a,0);circ(g,0,0,1,'#e8c240');
    g.fillStyle=PAL.stone;g.fillRect(-10,-13,20,4);g.fillStyle='#d8453a';g.fillRect(-1,-13,2,4)}}},
 ],
 A2:[ // Gemeindehaus: gemütliches Langhaus mit Lehmhof, Zaun, Briefkasten, Fahne
  r=>{const c='#c98a5a';return{w:50,h:40,chim:[[-10,2]],draw:(g,a)=>{
    g.fillStyle='#cdbd92';rr(g,-24,-20,48,13,4);g.fill();g.strokeStyle='#b6a272';g.lineWidth=.8;g.setLineDash([1.5,2.5]);rr(g,-22,-18,44,9,3);g.stroke();g.setLineDash([]);
    for(let x=-22;x<=22;x+=4.4)box(g,x-.5,-20.5,1.4,2.4,PAL.wood,a,.6);
    g.strokeStyle=PAL.wood2;g.lineWidth=.9;g.beginPath();g.moveTo(-22,-19.6);g.lineTo(22,-19.6);g.stroke();
    box(g,-16,-15,3,4,'#d8453a',a,1);bush(g,17,-13,2.8,a);bush(g,-21,-11,2.2,a);
    gable(g,-17,-7,34,19,c,a,'x');gable(g,-5,-12,10,12,lighten(c,.08),a,'y',0);
    g.fillStyle=PAL.wood;g.fillRect(-1.6,-12,3.2,3);coinBadge(g,0,-6.5,2.4);
    dormer(g,-11,3,c,a);dormer(g,11,3,c,a);chimneyDraw(g,-10,4,a);
    civicParts(2,g,a)}}},
 ],
 A3:[ // Rathaus: rot, zwei Flügel, Uhrturm, Pflasterplatz mit Brunnen und Blumenbeeten
  r=>{const c='#a8483a';return{w:64,h:52,chim:[[-18,4]],draw:(g,a)=>{
    civic_paving(g,-30,-26,60,15,a);civic_beds(g,-23,-22,9,6,a);civic_beds(g,14,-22,9,6,a);civic_fountain(g,0,-19,5,a);civic_lamp(g,-10,-14,a);civic_lamp(g,10,-14,a);
    shadowRect(g,-25,-11,50,22,a,5);hip(g,-25,-11,16,22,c,a,0);hip(g,9,-11,16,22,c,a,0);hip(g,-11,-9,22,18,darken(c,.05),a,0);
    gable(g,-8,-14,16,11,lighten(c,.06),a,'y',0);coinBadge(g,0,-8,2.8);
    box(g,-5,2,10,10,'#d6cdb8',a,3);hip(g,-6,1,12,12,'#4f9c8f',a,0);clockFace(g,0,7,3.2);
    dormer(g,-17,0,c,a);dormer(g,17,0,c,a);chimneyDraw(g,-18,5,a);chimneyDraw(g,18,5,a);
    civicParts(3,g,a)}}},
 ],
 A4:[ // Grosses Rathaus: Schiefer, Säulenportal, Achteckturm mit Kupferdach, Prunkplatz mit drei Brunnen
  r=>{const c='#5e6b75',cu='#4f9c8f';return{w:82,h:68,chim:[[-26,6]],draw:(g,a)=>{
    civic_paving(g,-40,-34,80,20,a);
    g.fillStyle='#8fb06a';rr(g,-38,-32,16,16,3);g.fill();rr(g,22,-32,16,16,3);g.fill();civic_beds(g,-35,-29,10,10,a);civic_beds(g,25,-29,10,10,a);
    g.fillStyle='#c8553d';g.fillRect(-2.5,-34,5,20);g.strokeStyle='#e8c240';g.lineWidth=.6;g.strokeRect(-2.5,-34,5,20);
    civic_fountain(g,0,-25,5.6,a);civic_fountain(g,-14,-22,2.8,a);civic_fountain(g,14,-22,2.8,a);for(const x of[-30,-8,8,30])civic_lamp(g,x,-15.5,a);
    shadowRect(g,-38,-14,76,38,a,5);hip(g,-38,-14,24,38,c,a,0);hip(g,14,-14,24,38,c,a,0);hip(g,-15,-12,30,34,darken(c,.05),a,0);
    gable(g,-11,-18,22,12,lighten(c,.1),a,'y',0);coinBadge(g,0,-12,3.4);
    for(let x=-9;x<=9;x+=3.6){shadowCirc(g,x,-18.5,1.1,a,2);circ(g,x,-18.5,1.1,'#f2ede0')}
    box(g,-8,-21,16,2.4,PAL.stone,a,1);
    box(g,-8,3,16,16,'#d6cdb8',a,4);civic_dome(g,0,11,10.5,cu,a);clockFace(g,0,11,3.6);circ(g,0,11,.6,'#333');
    dormer(g,-30,-2,c,a);dormer(g,30,-2,c,a);dormer(g,-30,10,c,a);dormer(g,30,10,c,a);chimneyDraw(g,-26,16,a);chimneyDraw(g,26,16,a);
    civicParts(4,g,a)}}},
 ],
 A5:[ // Stadthaus: Hufeisen-Palast, Kupferdächer, goldene Kuppel, Ehrenhof mit Prunkbrunnen
  r=>{const c='#4f9c8f',base='#e6dcc4';return{w:104,h:80,chim:[[-40,24]],draw:(g,a)=>{
    civic_paving(g,-47,-40,94,15,a);
    g.fillStyle='#b04a3a';g.fillRect(-3,-40,6,31);g.strokeStyle='#e8c240';g.lineWidth=.7;g.strokeRect(-3,-40,6,31);
    for(const s of[-1,1]){civic_beds(g,s*36-6,-38,12,8,a);for(const x of[10,22,34])civic_lamp(g,s*x,-27.5,a)}
    // Ehrenhof
    g.fillStyle='#d9cfb6';rr(g,-33,-26,66,36,3);g.fill();g.fillStyle='#8fb06a';for(const s of[-1,1]){rr(g,s<0?-31:9,-24,22,32,3);g.fill()}
    for(const s of[-1,1]){hedge(g,s<0?-30:10,-23,20,30,a);civic_beds(g,s<0?-27:13,-18,14,6,a);civic_beds(g,s<0?-27:13,-4,14,6,a)}
    g.strokeStyle='#e8c240';g.lineWidth=.9;g.setLineDash([1.6,2.2]);g.beginPath();g.arc(0,-9,15,0,7);g.stroke();g.setLineDash([]);
    civic_fountain(g,0,-9,10,a);circ(g,0,-9,3.2,'#cfc5b0');coinBadge(g,0,-9,2.2);
    // Flügel + Haupthaus
    for(const s of[-1,1]){const x=s<0?-52:34;shadowRect(g,x,-26,18,62,a,5);hip(g,x,-26,18,62,c,a,0);for(const y of[-18,-4,10,24])dormer(g,x+9,y,c,a);gold(g,x+9,-26,a)}
    shadowRect(g,-52,10,104,26,a,5);hip(g,-52,10,104,26,darken(c,.05),a,0);
    gable(g,-14,6,28,13,lighten(c,.1),a,'x',0);
    for(const x of[-30,30]){box(g,x-6,14,12,12,base,a,3);civic_dome(g,x,20,6.6,'#e8c240',a)}
    box(g,-10,16,20,20,base,a,4);civic_dome(g,0,24,13.5,c,a);circ(g,0,24,3.4,'#e8c240');circ(g,0,24,1.4,'#fff3b8');
    for(const[dx,dy]of[[0,-9],[0,9],[-9,0],[9,0]])clockFace(g,dx*.97,24+dy*.97,1.9);
    chimneyDraw(g,-40,30,a);chimneyDraw(g,40,30,a);
    civicParts(5,g,a)}}},
 ],
};
VAR.K=VAR.K1;
