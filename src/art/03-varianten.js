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

// Gemeindehaus-Details: Pflaster-Vorplatz, Fahne, Uhr, Münzschild, Brunnen, Laterne
function civic_paving(g,x,y,w,h,a){g.fillStyle='#d9cfb6';rr(g,x,y,w,h,3);g.fill();g.strokeStyle='rgba(120,105,80,.35)';g.lineWidth=.7;
  for(let k=x+6;k<x+w-3;k+=6){g.beginPath();g.moveTo(k,y+1);g.lineTo(k,y+h-1);g.stroke()}
  g.strokeStyle='#b9ad92';g.lineWidth=1;g.setLineDash([2,2.2]);rr(g,x+1.8,y+1.8,w-3.6,h-3.6,2);g.stroke();g.setLineDash([])}
function flagPole(g,x,y,h,a,col){const[sx,sy]=sv(a,2);g.strokeStyle=PAL.shadow;g.lineWidth=1;g.beginPath();g.moveTo(x+sx,y+sy);g.lineTo(x+sx+h*.1,y+sy+2);g.stroke();
  circ(g,x,y,1.3,'#8a8f94');g.fillStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(x+h*.35,y+1.5);g.lineTo(x+h*.3,y+4.5);g.lineTo(x,y+4);g.fill();
  g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.6;g.beginPath();g.moveTo(x+.5,y+2);g.lineTo(x+h*.3,y+3);g.stroke()}
function clockFace(g,x,y,r){circ(g,x,y,r,'#f4efe2');g.strokeStyle='#5a5348';g.lineWidth=.6;g.beginPath();g.arc(x,y,r,0,7);g.stroke();
  g.beginPath();g.moveTo(x,y);g.lineTo(x,y-r*.7);g.moveTo(x,y);g.lineTo(x+r*.5,y+r*.2);g.stroke()}
function coinBadge(g,x,y,r){circ(g,x,y,r+.6,'#b8923a');circ(g,x,y,r,'#e8c240');g.strokeStyle='#b8923a';g.lineWidth=.6;g.beginPath();g.arc(x,y,r*.65,0,7);g.stroke();circ(g,x-r*.3,y-r*.3,r*.25,'#fff3b8')}
function civic_fountain(g,x,y,r,a){shadowCirc(g,x,y,r+1,a,2);circ(g,x,y,r+1,'#bdb29a');circ(g,x,y,r,'#6fb0c8');circ(g,x,y,r*.55,'#8cc7d9');
  g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=.7;g.beginPath();g.arc(x,y,r*.78,0,7);g.stroke();circ(g,x,y,r*.22,'#cfc5b0');circ(g,x,y,r*.1,'#fff')}
function civic_lamp(g,x,y,a){shadowCirc(g,x,y,1,a,2);circ(g,x,y,1,'#4a4f55');circ(g,x-.2,y-.2,.5,'#f2d680')}
// Kirche: Kreuz (golden, mit Schatten), Grabstein, niedrige Kirchhofmauer
function kCross(g,x,y,s,a){const[sx,sy]=sv(a,s*.9);g.fillStyle=PAL.shadow;g.fillRect(x+sx-.6,y+sy-s/2,1.2,s);g.fillRect(x+sx-s*.28,y+sy-s*.2,s*.56,1.2);
  g.fillStyle='#e8c240';g.fillRect(x-.6,y-s/2,1.2,s);g.fillRect(x-s*.28,y-s*.2,s*.56,1.2)}
function kGrave(g,x,y,a){g.fillStyle='#7fa05a';g.fillRect(x-1.2,y+1,2.4,5);shadowRect(g,x-1.6,y-2.4,3.2,4,a,1.2,1);g.fillStyle='#bdb8aa';rr(g,x-1.6,y-2.4,3.2,4,1.4);g.fill()}
function kWall(g,x,y,w,h){g.save();rr(g,x,y,w,h,3);g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=3.4;g.stroke();rr(g,x,y,w,h,3);g.strokeStyle='#bdb6a6';g.lineWidth=2.4;g.stroke();g.setLineDash([3,2.5]);g.strokeStyle='#e4ded0';g.lineWidth=.9;g.stroke();g.restore()}
/* Kirche: Bauteile (Philipp 22.12.: mehr Liebe und Details). Alles von oben gesehen: Mauerkranz mit farbigen
   Glasfenstern und Strebepfeilern unter dem Dach, Apsis mit Fächerdach, Turm mit Gauben/Zinnen, Vorbau mit Stufen. */
const K_GLASS=['#5f8fcf','#d4574c','#f0c040','#58a99a','#9a6ac4'];
function kSlit(g,x,y,w,h,col){g.fillStyle='#2f3438';rr(g,x-.3,y-.3,w+.6,h+.6,Math.min(w,h)/2+.3);g.fill();g.fillStyle=col;rr(g,x,y,w,h,Math.min(w,h)/2);g.fill();
  g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x+w*.25,y+h*.2,Math.max(.3,w*.25),Math.max(.3,h*.3))}
// Mauerkranz um ein Dach x,y,w,h (Dach danach mit gable(...,0) darüberlegen). ridge = Richtung des Firsts.
function kWalls(g,x,y,w,h,a,ridge,o={}){const m=o.m??1.9,st=o.step??7,gl=o.gl||K_GLASS,sd=o.sd||0;
  shadowRect(g,x-m,y-m,w+2*m,h+2*m,a,o.d??3.5,1);
  g.fillStyle=PAL.stone;g.fillRect(x-m,y-m,w+2*m,h+2*m);
  g.fillStyle=lit(PAL.stone,0,-1,a,1.6);g.fillRect(x-m,y-m,w+2*m,.9);g.fillStyle=lit(PAL.stone,-1,0,a,1.6);g.fillRect(x-m,y-m,.9,h+2*m);
  g.strokeStyle='rgba(60,50,40,.35)';g.lineWidth=.6;g.strokeRect(x-m+.3,y-m+.3,w+2*m-.6,h+2*m-.6);
  const len=ridge==='y'?h:w,n=Math.max(1,Math.floor((len-3)/st)),sp=len/n;
  for(let i=0;i<n;i++){const t=(i+.5)*sp,col=gl[(i+sd)%gl.length];
    if(i>0){const p=i*sp;if(ridge==='y'){box(g,x-m-.9,y+p-1,1.7,2,PAL.stone2,a,.6);box(g,x+w+m-.8,y+p-1,1.7,2,PAL.stone2,a,.6)}
      else{box(g,x+p-1,y-m-.9,2,1.7,PAL.stone2,a,.6);box(g,x+p-1,y+h+m-.8,2,1.7,PAL.stone2,a,.6)}}
    if(ridge==='y'){kSlit(g,x-m+.45,y+t-1.1,1,2.2,col);kSlit(g,x+w+m-1.45,y+t-1.1,1,2.2,col)}
    else{kSlit(g,x+t-1.1,y-m+.45,2.2,1,col);kSlit(g,x+t-1.1,y+h+m-1.45,2.2,1,col)}}
  if(o.ends){const col=gl[(sd+2)%gl.length];
    if(ridge==='y'){kSlit(g,x+w/2-1.6,y-m+.3,3.2,1.3,col);kSlit(g,x+w/2-1.6,y+h+m-1.6,3.2,1.3,col)}
    else{kSlit(g,x-m+.3,y+h/2-1.6,1.3,3.2,col);kSlit(g,x+w+m-1.6,y+h/2-1.6,1.3,3.2,col)}}}
// Apsis (Halbrund nach +y) mit Fächerdach, Fenstern und Pfeilern. cx,cy = Mitte der geraden Kante.
function kApse(g,cx,cy,r,col,a,o={}){const n=o.n||5,m=1.9,gl=o.gl||K_GLASS,sd=o.sd||0,R=r+m,[sx,sy]=sv(a,o.d??3.5);
  g.fillStyle=PAL.shadow;g.beginPath();g.arc(cx+sx,cy+sy,R,0,Math.PI);g.closePath();g.fill();
  g.fillStyle=PAL.stone;g.beginPath();g.arc(cx,cy,R,0,Math.PI);g.closePath();g.fill();
  g.strokeStyle='rgba(60,50,40,.35)';g.lineWidth=.6;g.beginPath();g.arc(cx,cy,R-.3,0,Math.PI);g.stroke();
  for(let i=0;i<n;i++){const a0=i*Math.PI/n,a1=(i+1)*Math.PI/n,am=(a0+a1)/2;
    g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a0)*r,cy+Math.sin(a0)*r);g.lineTo(cx+Math.cos(a1)*r,cy+Math.sin(a1)*r);g.closePath();
    g.fillStyle=lit(col,Math.cos(am),Math.sin(am),a);g.fill();g.strokeStyle=lighten(col,.35);g.lineWidth=.7;g.stroke();
    const wx=cx+Math.cos(am)*(r+m*.55),wy=cy+Math.sin(am)*(r+m*.55);circ(g,wx,wy,1.05,'#2f3438');circ(g,wx,wy,.75,gl[(i+sd)%gl.length]);
    if(i>0){const px=cx+Math.cos(a0)*(r+m*.55),py=cy+Math.sin(a0)*(r+m*.55);box(g,px-.9,py-.9,1.8,1.8,PAL.stone2,a,.5)}}
  g.strokeStyle=darken(col,.35);g.lineWidth=.9;g.beginPath();g.arc(cx,cy,r,0,Math.PI);g.stroke()}
// Turm mit Steinsockel, Eckzinnen, Spitzdach mit Gauben, goldener Kugel und Kreuz
function kTower(g,cx,cy,s,a,sl,o={}){const m=o.m??2.2,h=s/2,S=s+2*m;
  box(g,cx-h-m,cy-h-m,S,S,PAL.stone,a,o.d?o.d*.5:2.5);
  g.strokeStyle='rgba(60,50,40,.35)';g.lineWidth=.6;g.strokeRect(cx-h-m+.3,cy-h-m+.3,S-.6,S-.6);
  if(s>=12)for(const[ux,uy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const px=cx+ux*(h+m*.5),py=cy+uy*(h+m*.5);box(g,px-1.4,py-1.4,2.8,2.8,PAL.stone2,a,1);circ(g,px,py,.6,lighten(PAL.stone2,.4))}
  hip(g,cx-h,cy-h,s,s,sl,a,o.d||5);
  g.strokeStyle=lighten(sl,.22);g.lineWidth=.5;g.strokeRect(cx-h+s*.2,cy-h+s*.2,s*.6,s*.6);
  if(s>=12){const q=s*.3;for(const[dx,dy,rg]of[[0,-q,'y'],[0,q,'y'],[-q,0,'x'],[q,0,'x']]){dormer(g,cx+dx,cy+dy,lighten(sl,.12),a,rg);g.fillStyle='#2b2f33';
    if(rg==='y')g.fillRect(cx+dx-.7,cy+dy+(dy<0?-1.9:1.2),1.4,.7);else g.fillRect(cx+dx+(dx<0?-1.9:1.2),cy+dy-.7,.7,1.4)}}
  if(o.clock)clockFace(g,cx,cy-h-m*.5,1.3);
  circ(g,cx,cy,1.2,'#e8c240');kCross(g,cx,cy-.5,o.cross||8,a)}
// Vorbau mit Giebeldach, Tür, Stufen und zwei Laternen. y = Wandkante vorn, ragt nach -y
function kPorch(g,cx,y,w,a,col,lv){const h=lv>=3?4:5,sh=3.4;
  const sy=y-h-sh;g.fillStyle='rgba(0,0,0,.12)';g.fillRect(cx-w/2-1.2+1,sy+1,w+2.4,sh);
  for(let i=0;i<3;i++){g.fillStyle=i%2?'#bfb8a8':'#d3ccbc';g.fillRect(cx-w/2-1.2,sy+i*sh/3,w+2.4,sh/3)}
  g.strokeStyle='rgba(80,70,55,.35)';g.lineWidth=.5;g.strokeRect(cx-w/2-1.2,sy,w+2.4,sh);
  g.fillStyle='#5a3b22';rr(g,cx-1.7,y-h-1.2,3.4,1.8,.8);g.fill();
  gable(g,cx-w/2,y-h,w,h+1,darken(col,.04),a,'y',2.5);
  for(const s of[-1,1]){const lx=cx+s*(w/2+.6),ly=sy+.9;circ(g,lx,ly,1.1,'#4a4f55');circ(g,lx,ly,.7,'#f2d680')}}
/* Kirchhof in freier Form (Philipp 18.12.): füllt die freie Fläche um die Kirche bis zu Strassen/Häusern.
   P = Polygon in Weltkoordinaten, o = {lv,seed,x,y,rot,w,d} (Mitte und Drehung der Kirche, w/d = Grundmass der Kirche). */
function churchYard(g,P,o){const lv=o.lv||1,cs=Math.cos(o.rot),sn=Math.sin(o.rot),hw=o.w/2,hd=o.d/2;
  const W=(u,v)=>[o.x+u*cs-v*sn,o.y+u*sn+v*cs],L=(x,y)=>{const dx=x-o.x,dy=y-o.y;return[dx*cs+dy*sn,-dx*sn+dy*cs]};
  const inP=(x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
  const edgeD=(x,y)=>{let m=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const[ax,ay]=P[j],[bx,by]=P[i],vx=bx-ax,vy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1))),d=Math.hypot(x-ax-vx*t,y-ay-vy*t);if(d<m)m=d}return m};
  const free=(u,v,m)=>{if(Math.abs(u)<hw+m&&Math.abs(v)<hd+m)return false;const[x,y]=W(u,v);return inP(x,y)&&edgeD(x,y)>m};
  let sd=(o.seed||1)*7919+lv;const r=()=>{sd=(sd+0x6D2B79F5)|0;let q=Math.imul(sd^sd>>>15,1|sd);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296};
  const path=()=>{g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
  g.save();g.lineJoin='round';
  path();g.fillStyle='rgba(40,50,30,.16)';g.save();g.translate(1.5,2);g.fill();g.restore();
  path();g.fillStyle=lv>=2?'#a9c47c':'#9fbf72';g.fill();
  g.save();path();g.clip();
  // Wege: Hauptweg vor das Hauptportal, bei Stufe 3 gepflasterter Vorplatz
  g.fillStyle=PAL.path;for(let v=-hd;v>-hd-90;v-=2){const[x,y]=W(0,v-2);if(!inP(x,y))break;const[x2,y2]=W(0,v);g.save();g.translate(x2,y2);g.rotate(o.rot);g.fillRect(-lv*1.4-1.5,-2.2,lv*2.8+3,4.4);g.restore()}
  if(lv>=3){g.fillStyle='#d9cfb6';g.strokeStyle='rgba(120,105,80,.35)';g.lineWidth=.7;const pw=Math.min(o.w*.8,64);g.save();g.translate(o.x,o.y);g.rotate(o.rot);g.fillRect(-pw/2,-hd-26,pw,26);g.strokeRect(-pw/2,-hd-26,pw,26);g.restore()}
  g.restore();
  // Gräber hinter und neben der Kirche, Beete vorn
  const gs=lv===1?6.5:7;
  for(let u=-hw-70;u<=hw+70;u+=gs)for(let v=-hd-6;v<=hd+70;v+=gs+1.5){if(r()<.32)continue;if(v<-hd*.2&&Math.abs(u)<hw+14)continue;if(free(u+(r()-.5)*1.5,v,6+(lv>1?1:0))){const[x,y]=W(u,v);g.save();g.translate(x,y);g.rotate(o.rot);kGrave(g,0,0,o.rot);g.restore()}}
  if(lv>=2)for(const s of[-1,1])for(let k=0;k<3;k++){const u=s*(hw+9+k*5.5),v=-hd-9-(k%2)*4;if(free(u,v,5)){const[x,y]=W(u,v);const col=['#d8453a','#e8c240','#f2efe6'][(k+(s>0?1:0))%3];circ(g,x,y,2.2,col);circ(g,x,y,.8,'#f6e9a0')}}
  // Sträucher/Bäume entlang des Randes
  for(let i=0;i<P.length;i++){const[x,y]=P[i];const[cx,cy]=[o.x,o.y],dd=Math.hypot(x-cx,y-cy)||1,k=7/dd,bx=x+(cx-x)*k,by=y+(cy-y)*k,[u,v]=L(bx,by);if(r()<.7&&free(u,v,3))bush(g,bx,by,2.8+r()*2.2,o.rot)}
  if(lv>=3){const[fu,fv]=[0,-hd-13],[fx,fy]=W(fu,fv);if(inP(fx,fy)&&edgeD(fx,fy)>8){shadowCirc(g,fx,fy,6,o.rot,2);circ(g,fx,fy,5.2,'#bdb29a');circ(g,fx,fy,4.2,'#6fb0c8');circ(g,fx,fy,2.3,'#8cc7d9')}}
  // Einfassung: Hecke (Kapelle) bzw. niedrige Steinmauer
  g.save();path();if(lv>=2){g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=3.6;g.save();g.translate(.8,1.1);g.stroke();g.restore();path();g.strokeStyle='#bdb6a6';g.lineWidth=2.6;g.stroke();g.setLineDash([3,2.5]);g.strokeStyle='#e4ded0';g.lineWidth=.9;g.stroke()}
  else{g.strokeStyle=PAL.tree;g.lineWidth=3;g.stroke();g.setLineDash([2,2.5]);g.strokeStyle=PAL.tree2;g.lineWidth=1.2;g.stroke()}
  g.restore();g.restore()}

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
 K1:[ // Kapelle (Stufe 1): kleines Schiff mit Glasfenstern, Fächer-Apsis, Vorbau mit Stufen, Dachreiter mit Kreuz. Kirchhof zeichnet ART.churchYard
  r=>{const c=rcol(r,['#b5654a','#a8483a','#c8553d']),sl='#5f7f78',sd=r()*5|0;return{w:22,h:44,chim:[],draw:(g,a)=>{g.save();g.translate(0,-2.5);
    kApse(g,0,12,5.6,darken(c,.08),a,{n:4,sd});
    kWalls(g,-5.5,-7,11,19,a,'y',{sd,step:8,m:1.8});gable(g,-5.5,-7,11,19,c,a,'y',0);
    kPorch(g,0,-7,6,a,c,1);
    kTower(g,0,-1.5,5.2,a,sl,{m:1.1,d:5,cross:6});g.restore()}}},
 ],
 K2:[ // Dorfkirche (Stufe 2): Kreuzgrundriss, Glasfenster, Fächer-Apsis, Sakristei, Turm mit Gauben und Zinnen, Vorbau
  r=>{const c=rcol(r,['#a8483a','#7d6a5a','#b5654a']),sl='#4f7f78',sd=r()*5|0;return{w:38,h:80,chim:[],draw:(g,a)=>{
    kApse(g,0,32,6,darken(c,.08),a,{n:5,sd});
    kWalls(g,-6,28,12,4,a,'y',{sd,step:9,m:1.6});gable(g,-6,28,12,4.2,darken(c,.06),a,'y',0);
    kWalls(g,12,20,8,8,a,'y',{sd:sd+2,step:8,m:1.6});hip(g,12,20,8,8,darken(c,.1),a,0);chimneyDraw(g,17.5,26,a);
    kWalls(g,-19,3,38,13,a,'x',{sd,step:8,ends:true});kWalls(g,-10,-12,20,40,a,'y',{sd:sd+1,step:7});
    gable(g,-19,3,38,13,c,a,'x',0);gable(g,-10,-12,20,40,c,a,'y',0);
    kTower(g,0,-22,16,a,sl,{d:8,cross:8});
    kPorch(g,0,-31,10,a,c,2)}}},
 ],
 K3:[ // Stadtkirche / Münster (Stufe 3): Zwillingstürme mit Uhr, Vierungsturm, Querschiff, Seitenschiffe, Chor mit Apsis, Sakristeien, Portal
  r=>{const c=rcol(r,['#a8483a','#6b7a86','#8e5240']),sl='#4f7f78',sd=r()*5|0;return{w:84,h:106,chim:[],draw:(g,a)=>{
    kApse(g,0,42,8,darken(c,.08),a,{n:7,sd});
    kWalls(g,-8,32,16,10,a,'y',{sd,step:9,m:1.6});gable(g,-8,32,16,10.2,darken(c,.04),a,'y',0);
    for(const s of[-1,1]){const x=s<0?-20:10;kWalls(g,x,28,10,10,a,'y',{sd:sd+s,step:8,m:1.6});hip(g,x,28,10,10,darken(c,.1),a,0)}
    for(const s of[-1,1]){const x=s<0?-23:14;kWalls(g,x,-32,9,58,a,'y',{sd:sd+s+2,step:8,m:1.8});gable(g,x,-32,9,58,lighten(c,.04),a,'y',0)}
    kWalls(g,-42,-4,84,26,a,'x',{sd,step:9,ends:true});kWalls(g,-14,-34,28,66,a,'y',{sd:sd+1,step:8});
    gable(g,-42,-4,84,26,c,a,'x',0);gable(g,-14,-34,28,66,c,a,'y',0);
    kWalls(g,-8,-42,16,8,a,'y',{sd,step:9,m:1.6});gable(g,-8,-42,16,8.2,lighten(c,.06),a,'y',0);
    kPorch(g,0,-42,12,a,c,3);
    for(const s of[-1,1])kTower(g,s*18,-42,16,a,sl,{d:10,cross:9,clock:true});
    kTower(g,0,9,18,a,darken(sl,.08),{d:10,cross:10})}}},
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
 A2:[ // Gemeindehaus Stufe 2: Walmdach, Eingangsgiebel, Fahne, Münzschild
  r=>{const c=rcol(r,['#6b7a86','#a8483a']);return{w:44,h:36,chim:[[-10,2]],draw:(g,a)=>{
    civic_paving(g,-18,-17,36,7,a);bush(g,-17,-13,2.6,a);bush(g,17,-13,2.6,a);
    hip(g,-17,-9,34,20,c,a,5);gable(g,-6,-12,12,10,lighten(c,.06),a,'y',0);
    box(g,-1.5,-13,3,2.2,'#7a5230',a,.5);coinBadge(g,0,-5,2.2);
    dormer(g,-11,1,c,a);dormer(g,11,1,c,a);chimneyDraw(g,-10,3,a);
    flagPole(g,20,-9,15,a,'#d8453a')}}},
 ],
 A3:[ // Rathaus: Flügel, Uhrturm, Münzgiebel, Vorplatz mit Brunnen
  r=>{const c=rcol(r,['#a8483a','#8e5240']),tw='#d6cdb8';return{w:62,h:50,chim:[[-18,4]],draw:(g,a)=>{
    civic_paving(g,-26,-25,52,12,a);civic_fountain(g,0,-19,4.4,a);bush(g,-23,-19,2.8,a);bush(g,23,-19,2.8,a);
    shadowRect(g,-24,-11,48,22,a,5);hip(g,-24,-11,16,22,c,a,0);hip(g,8,-11,16,22,c,a,0);hip(g,-10,-9,20,18,darken(c,.04),a,0);
    gable(g,-8,-14,16,11,lighten(c,.05),a,'y',0);coinBadge(g,0,-8,2.8);
    box(g,-3,-14.6,6,2,PAL.stone2,a,.5);
    box(g,-5,2,10,10,tw,a,3);hip(g,-6,1,12,12,'#4f9c8f',a,0);clockFace(g,0,7,3.2);circ(g,0,7,.5,'#333');
    dormer(g,-17,0,c,a);dormer(g,17,0,c,a);chimneyDraw(g,-18,5,a);chimneyDraw(g,18,5,a);
    flagPole(g,-21,-12,16,a,'#d8453a');flagPole(g,21,-12,16,a,'#e8c240')}}},
 ],
 A4:[ // Rathaus mit hohem Turm, Seitenflügel, Hof
  r=>{const c=rcol(r,['#a8483a','#8e5240']),tw='#d6cdb8';return{w:74,h:60,chim:[[-24,5]],draw:(g,a)=>{
    civic_paving(g,-32,-30,64,16,a);civic_fountain(g,0,-22,5.5,a);
    for(const x of[-27,27])bush(g,x,-24,3,a);for(const x of[-14,14])civic_lamp(g,x,-20,a);
    shadowRect(g,-30,-12,60,28,a,5);hip(g,-30,-12,20,28,c,a,0);hip(g,10,-12,20,28,c,a,0);hip(g,-12,-10,24,24,darken(c,.04),a,0);
    gable(g,-10,-15,20,12,lighten(c,.05),a,'y',0);coinBadge(g,0,-9,3.2);
    for(const x of[-5,5])box(g,x-1,-15.6,2,1.6,PAL.stone2,a,.3);
    box(g,-7,2,14,14,tw,a,4);hip(g,-8,1,16,16,'#4f9c8f',a,0);clockFace(g,0,9,4.6);
    dormer(g,-22,0,c,a);dormer(g,22,0,c,a);dormer(g,-16,8,c,a);dormer(g,16,8,c,a);chimneyDraw(g,-24,6,a);chimneyDraw(g,24,6,a);
    flagPole(g,-27,-13,18,a,'#d8453a');flagPole(g,27,-13,18,a,'#e8c240');flagPole(g,6,3,20,a,'#d8453a')}}},
 ],
 A5:[ // Stadthaus: Haupthaus, Flügel, Kuppelturm, Innenhof mit Brunnen
  r=>{const c=rcol(r,['#8e5240','#6b7a86']),tw='#e0d8c4';return{w:90,h:74,chim:[[-34,8]],draw:(g,a)=>{
    civic_paving(g,-42,-37,84,20,a);civic_fountain(g,0,-26,7,a);
    for(const x of[-36,36])bush(g,x,-30,3.2,a);for(const x of[-18,18,-30,30])civic_lamp(g,x,-24,a);
    // Seitenflügel, vorgezogen
    for(const s of[-1,1]){shadowRect(g,s<0?-42:26,-16,16,40,a,5);hip(g,s<0?-42:26,-16,16,40,c,a,0);dormer(g,s*34,-6,c,a);dormer(g,s*34,8,c,a);chimneyDraw(g,s*34,16,a);flagPole(g,s*34,-18,16,a,s<0?'#d8453a':'#e8c240')}
    shadowRect(g,-26,-14,52,34,a,5);hip(g,-26,-14,52,34,darken(c,.04),a,0);
    gable(g,-13,-18,26,14,lighten(c,.05),a,'y',0);coinBadge(g,0,-11,4);
    for(const x of[-9,-4.5,0,4.5,9])box(g,x-1,-18.8,2,2,PAL.stone2,a,.3);
    // Kuppelturm
    box(g,-9,0,18,18,tw,a,4);hip(g,-10,-1,20,20,'#4f9c8f',a,0);circ(g,0,9,6.5,'#c9bfa8');circ(g,-.8,8.2,5,'#f4efe2');
    g.strokeStyle='#e8c240';g.lineWidth=.9;for(let k=0;k<4;k++){g.beginPath();g.moveTo(0,9);g.lineTo(Math.cos(k*Math.PI/2+.4)*6.2,9+Math.sin(k*Math.PI/2+.4)*6.2);g.stroke()}
    circ(g,0,9,1.6,'#e8c240');
    dormer(g,-20,-2,c,a);dormer(g,20,-2,c,a);dormer(g,-20,10,c,a);dormer(g,20,10,c,a);chimneyDraw(g,-22,14,a);chimneyDraw(g,22,14,a);
    flagPole(g,0,9,18,a,'#d8453a')}}},
 ],
};

