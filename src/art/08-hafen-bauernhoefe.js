// ---------- Hafen (H1-H3), Land -y, Wasser +y; Uferlinie bei y=0 ----------
function bollard(g,x,y,a){shadowCirc(g,x,y,1,a,1.2);circ(g,x,y,1.1,'#3f4448');circ(g,x-.3,y-.3,.5,'#7d858b')}
function quay(g,x,y,w,a){ // Kaimauer: Kante an y, Land darüber
  g.fillStyle='rgba(20,40,60,.25)';g.fillRect(x,y,w,3);g.fillStyle='#8f897c';g.fillRect(x,y-3,w,3);g.fillStyle='#b8b09c';g.fillRect(x,y-3,w,1);
  g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.6;for(let k=x+5;k<x+w;k+=5){g.beginPath();g.moveTo(k,y-3);g.lineTo(k,y);g.stroke()}
  for(let k=x+6;k<x+w-2;k+=14)bollard(g,k,y-4.6,a)}
function container(g,x,y,w,h,col,a,d=1.5){box(g,x,y,w,h,col,a,d);g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=.5;if(w>=h)for(let k=x+1.5;k<x+w-.5;k+=1.6){g.beginPath();g.moveTo(k,y+.4);g.lineTo(k,y+h-.4);g.stroke()}
  else for(let k=y+1.5;k<y+h-.5;k+=1.6){g.beginPath();g.moveTo(x+.4,k);g.lineTo(x+w-.4,k);g.stroke()}}
const CCOL=['#c8553d','#3d74c8','#4f9c8f','#e0a63a','#8a6aa8','#6d7d8a','#d9b74a'];
function portCrane(g,x,y,a,t=0,boom=26){ // Portalkran auf Schienen, Ausleger nach +y übers Wasser
  const[sx,sy]=sv(a,10);g.fillStyle='rgba(30,40,20,.16)';g.fillRect(x-6+sx,y-8+sy,12,3);g.fillRect(x-6+sx,y+5+sy,12,3);g.fillRect(x-1.6+sx,y+5+sy,3.2,boom);
  for(const ox of[-6,4.5])box(g,x+ox,y-8,1.5,16,'#d9a43a',a,2);
  box(g,x-6,y-8,12,3,'#e0b03a',a,3);box(g,x-6,y+5,12,3,'#e0b03a',a,3);
  box(g,x-4,y-4,8,9,'#e8c240',a,3);g.fillStyle='#2a2e32';g.fillRect(x-3,y+2,6,2);
  g.fillStyle='#d9a43a';g.fillRect(x-1.6,y+5,3.2,boom);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=.5;for(let k=y+6;k<y+5+boom;k+=3){g.beginPath();g.moveTo(x-1.6,k);g.lineTo(x+1.6,k+3);g.stroke()}
  const hy=y+5+boom*(.55+.35*Math.sin(t*.6));g.strokeStyle='#333';g.lineWidth=.4;g.beginPath();g.moveTo(x,hy-2);g.lineTo(x,hy);g.stroke();box(g,x-1.2,hy,2.4,1.6,'#3f4448',a,1)}
Object.assign(VAR,{
 H1:[r=>({w:30,h:44,chim:[],draw:(g,a)=>{g.fillStyle=PAL.sand;rr(g,-15,-22,30,24,6);g.fill();g.fillStyle=PAL.path;rr(g,-5,-22,10,20,2);g.fill();
   g.save();g.rotate(Math.PI);pier(g,22,a+Math.PI);g.restore();
   crate(g,-12,-12,'#c89a5c',a);crate(g,-12,-5,'#b5854a',a);hay(g,10,-8,a);bollard(g,-4,20,a);bollard(g,4,20,a);
   g.fillStyle='#8a5a32';g.fillRect(8,-18,4,1.2)}})],
 H2:[r=>({w:56,h:54,chim:[],draw:(g,a)=>{g.fillStyle=PAL.yard;rr(g,-28,-27,56,28,4);g.fill();stitch(g,-26.5,-25.5,53,25,3);
   // Holzsteg in T-Form
   shadowRect(g,-4,-1,8,22,a,2.5,0);shadowRect(g,-20,19,40,8,a,2.5,0);g.fillStyle=PAL.wood;g.fillRect(-4,-1,8,22);g.fillRect(-20,19,40,8);
   g.fillStyle=PAL.wood2;for(let k=1;k<21;k+=3.5)g.fillRect(-4,k,8,.8);for(let k=-18;k<20;k+=3.5)g.fillRect(k,19,.8,8);
   for(const px of[-20,-8,8,20])circ(g,px,27.5,1.6,PAL.wood2);for(const px of[-14,0,14])bollard(g,px,21,a);
   // Lagerhaus mit Ladeluke
   const c=rcol(r,['#8a4a32','#7d6a5a','#a8483a']);gable(g,-26,-25,30,17,c,a,'x');g.fillStyle='#5a3a28';g.fillRect(-15,-8.8,8,1.8);
   g.fillStyle=lighten(c,.3);g.fillRect(-25,-17.2,28,.8);
   // kleiner Handkran
   box(g,8,-6,4,4,'#7d858b',a,4);g.strokeStyle='#5d656b';g.lineWidth=1.2;g.beginPath();g.moveTo(10,-4);g.lineTo(10,8);g.stroke();box(g,9,7.5,2,2,'#3f4448',a,1);
   crate(g,8,-20,'#c89a5c',a);crate(g,15,-20,'#d4a866',a);crate(g,15,-13,'#b5854a',a);logs(g,6,-25,14,2,a)}})],
 H3:[r=>({w:96,h:70,chim:[],draw:(g,a)=>{const W=96;g.fillStyle='#bdb6a6';g.fillRect(-W/2,-35,W,32);g.strokeStyle='rgba(0,0,0,.08)';g.lineWidth=.6;for(let k=-W/2;k<W/2;k+=8){g.beginPath();g.moveTo(k,-35);g.lineTo(k,-3);g.stroke()}
   // Kranschienen
   g.fillStyle=PAL.rail;g.fillRect(-W/2,-14.5,W,1);g.fillRect(-W/2,-5.5,W,1);
   quay(g,-W/2,0,W,a);
   // Lagerhallen (Flachdach mit Oberlicht)
   const hc=rcol(r,['#b8bec4','#c7c2b8']);flatRoof(g,-46,-34,30,16,hc,a,5);g.fillStyle='#a9cde3';for(let k=-42;k<-19;k+=5)g.fillRect(k,-30,2.6,8);
   flatRoof(g,-14,-34,22,13,darken(hc,.06),a,5);g.fillStyle='#e0a63a';g.fillRect(-12,-21.6,18,1.2);
   // Containerstapel
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)container(g,14+i*7.5,-33+j*9.5,6.5,9,CCOL[(r()*CCOL.length)|0],a,j?2.5:1.5);
   container(g,14,-14,14,5.5,CCOL[(r()*7)|0],a);
   portCrane(g,-28,-10,a,0,24);portCrane(g,32,-10,a,0,22)}})],
});
// ---------- Bauernhöfe v2: viele Formen, Front -y ----------
function paddock(g,x,y,w,h,a,gate=true){g.save();const[sx,sy]=sv(a,1);g.strokeStyle=PAL.shadow;g.lineWidth=.9;g.strokeRect(x+sx,y+sy,w,h);
  g.strokeStyle='#e8dcc0';g.lineWidth=.8;g.beginPath();g.moveTo(x+(gate?6:0),y);g.lineTo(x+w,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.lineTo(x,y);g.stroke();
  g.fillStyle='#8a6a4a';for(let k=0;k<=w;k+=5){g.fillRect(x+k-.5,y-.5,1,1);g.fillRect(x+k-.5,y+h-.5,1,1)}for(let k=0;k<=h;k+=5){g.fillRect(x-.5,y+k-.5,1,1);g.fillRect(x+w-.5,y+k-.5,1,1)}g.restore()}
function farmYard(g,w,h,r){g.fillStyle=PAL.yard;rr(g,-w/2,-h/2,w,h,7);g.fill();g.fillStyle='rgba(120,90,50,.12)';for(let i=0;i<w*h/40;i++)g.fillRect(-w/2+2+r()*(w-4),-h/2+2+r()*(h-4),1.2,1.2);stitch(g,-w/2+2.5,-h/2+2.5,w-5,h-5,5)}
function dung(g,x,y,a){shadowRect(g,x,y,8,6,a,1,2);g.fillStyle='#7a5a3a';rr(g,x,y,8,6,2);g.fill();g.fillStyle='#8f6e46';circ(g,x+3,y+2.5,1.6,'#8f6e46');circ(g,x+5.5,y+3.5,1.2,'#6a4a2e')}
function orchard(g,x,y,cols,rows,sp,a,r,fruit='#d8453a'){for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const tx=x+i*sp+(j%2)*sp*.5,ty=y+j*sp;shadowCirc(g,tx,ty,2.6,a,2);circ(g,tx,ty,2.6,j%2?PAL.tree2:'#6aa24c');circ(g,tx-.8,ty-.8,1.2,lighten('#6aa24c',.2));
  for(let k=0;k<3;k++)circ(g,tx-1.4+r()*2.8,ty-1.4+r()*2.8,.45,fruit)}}
function vines(g,x,y,w,h,a,dir=0){g.fillStyle='#a88a5a';g.fillRect(x,y,w,h);for(let k=y+2;k<y+h-1;k+=4){g.fillStyle=PAL.shadow;g.fillRect(x+1.5,k+1,w-3,1.6);g.fillStyle='#5a8a3c';g.fillRect(x+1,k,w-2,1.8);
  g.fillStyle='#7aaa4c';for(let j=x+2;j<x+w-2;j+=3)g.fillRect(j,k,1.4,1);g.fillStyle='#6a3a6a';for(let j=x+3;j<x+w-2;j+=6)g.fillRect(j,k+.9,.9,.9)}}
function beds(g,x,y,w,h,r){const cs=['#6aa24c','#3f7f43','#c8553d','#e0a63a','#8a6aa8','#9fc85a'];for(let k=0;k<w;k+=4.5){g.fillStyle='#8f6e46';g.fillRect(x+k,y,3.8,h);const c=cs[(r()*cs.length)|0];g.fillStyle=c;for(let j=y+1;j<y+h-1;j+=2.2)circ(g,x+k+1.9,j,.85,c)}}
function greenhouse(g,x,y,w,h,a){shadowRect(g,x,y,w,h,a,2,0);g.fillStyle='#cfe4ee';g.fillRect(x,y,w,h);g.fillStyle='#e8f3f8';g.fillRect(x,y,w,h/2);g.strokeStyle='rgba(120,150,170,.7)';g.lineWidth=.5;
  for(let k=x+3;k<x+w;k+=3){g.beginPath();g.moveTo(k,y);g.lineTo(k,y+h);g.stroke()}g.strokeStyle='#8fa8b8';g.lineWidth=.8;g.strokeRect(x+.4,y+.4,w-.8,h-.8);g.beginPath();g.moveTo(x,y+h/2);g.lineTo(x+w,y+h/2);g.stroke()}
function coop(g,x,y,a){gable(g,x,y,8,6,'#a04a32',a,'x',2);g.fillStyle='#8a6a4a';g.fillRect(x+8,y+2.5,3,1)}
function bales(g,x,y,n,a){for(let i=0;i<n;i++)hay(g,x+(i%3)*6.5,y+((i/3)|0)*6.5,a)}
function wrapBales(g,x,y,n,a){for(let i=0;i<n;i++){const bx=x+i*5.6;shadowCirc(g,bx,y,2.6,a,1.5);circ(g,bx,y,2.6,'#f2f2ee');circ(g,bx-.8,y-.8,1.1,'#ffffff')}}
function arena(g,x,y,w,h,a){g.fillStyle='#d9c79e';rr(g,x,y,w,h,4);g.fill();g.strokeStyle='rgba(150,120,80,.5)';g.lineWidth=.7;g.beginPath();g.ellipse(x+w/2,y+h/2,w/2-4,h/2-4,0,0,7);g.stroke();paddock(g,x,y,w,h,a)}
const BARN=['#a04a32','#8a4a32','#7a5a4a','#6b4a3a','#a8483a','#6d7d8a'];
const fr=(r,l)=>l[(r()*l.length)|0];
Object.assign(VAR,{
 F1:[
  // Vierkanthof
  r=>{const S=46,rc=rcol(r,PAL.roof),bc=fr(r,BARN);return{w:S,h:S,chim:[[-12,-17]],draw:(g,a)=>{farmYard(g,S+4,S+4,r);const x=-S/2,y=-S/2;
    for(const[bx,by,bw,bh,c,rd] of[[x,y,S,12,rc,'x'],[x,y+S-12,S,12,bc,'x'],[x,y+12,11,S-24,bc,'y'],[x+S-11,y+12,11,S-24,bc,'y']])shadowRect(g,bx,by,bw,bh,a,3.5,0);
    gable(g,x,y,S,12,rc,a,'x',0);gable(g,x,y+S-12,S,12,bc,a,'x',0);gable(g,x,y+12,11,S-24,bc,a,'y',0);gable(g,x+S-11,y+12,11,S-24,bc,a,'y',0);
    g.fillStyle='#5a3a28';g.fillRect(-4,y+S-12.6,8,1.6);chimneyDraw(g,-12,y+5,a);dung(g,-4,-4,a);animal(g,'chicken',{seed:2});animal(g,'chicken',{seed:3,a});g.save();g.translate(6,5);animal(g,'dog',{seed:r()*9|0,a:2});g.restore()}}},
  // Streckhof (Wohnhaus + Stall in einer Reihe) mit Bauerngarten
  r=>{const rc=rcol(r,PAL.roof),bc=fr(r,BARN);return{w:60,h:34,chim:[[-20,-4]],draw:(g,a)=>{farmYard(g,60,34,r);gable(g,-28,-13,20,12,rc,a);gable(g,-8,-13,36,12,bc,a);g.fillStyle=lighten(bc,.35);for(let k=0;k<3;k++)g.fillRect(-2+k*9,-7.6,5,.8);chimneyDraw(g,-20,-9,a);
    beds(g,-27,3,20,9,r);hedge(g,-28.5,1.5,23,12,a);hay(g,8,6,a);hay(g,14,8,a);g.save();g.translate(22,7);animal(g,'cat',{seed:r()*9|0});g.restore()}}},
  // Winkelhof mit Silos
  r=>{const rc=rcol(r,PAL.roof),bc=fr(r,BARN);return{w:50,h:44,chim:[[-14,-12]],draw:(g,a)=>{farmYard(g,50,44,r);shadowRect(g,-23,-20,12,40,a,3.5);shadowRect(g,-23,-20,28,13,a,3.5);
    gable(g,-23,-20,12,40,bc,a,'y',0);gable(g,-23,-20,28,13,rc,a,'x',0);chimneyDraw(g,-6,-14,a);silo(g,16,-12,5.2,a);silo(g,16,-1,4.2,a);dung(g,-6,6,a);g.fillStyle='#6a4a2e';g.fillRect(4,10,16,1);
    g.save();g.translate(8,14);vehicle(g,'tractor',{trailer:false,col:fr(r,['#c94a35','#3f7f43','#3d74c8']),a:0});g.restore()}}},
  // Obsthof
  r=>{const rc=rcol(r,PAL.roof),fc=fr(r,['#d8453a','#e8c240','#e07a3a']);return{w:58,h:46,chim:[[-17,-15]],draw:(g,a)=>{g.fillStyle=lighten(PAL.grass,.06);rr(g,-29,-23,58,46,7);g.fill();stitch(g,-26.5,-20.5,53,41,5);
    g.fillStyle=PAL.yard;rr(g,-28,-22,24,20,5);g.fill();gable(g,-26,-20,18,12,rc,a);chimneyDraw(g,-17,-15,a);orchard(g,2,-17,4,4,7.5,a,r,fc);
    for(let i=0;i<4;i++)crate(g,-26+i*6.5,2,i%2?'#c89a5c':'#b5854a',a);for(let i=0;i<4;i++)circ(g,-23+i*6.5,4.5,1.1,fc);g.save();g.translate(-12,14);animal(g,'goose',{seed:4,a:.5});g.restore()}}},
  // Weinbauer mit Rebberg
  r=>{const rc=rcol(r,['#c8553d','#d98b3a','#b5654a']);return{w:56,h:46,chim:[[-16,-14]],draw:(g,a)=>{farmYard(g,56,46,r);vines(g,0,-21,26,42,a);gable(g,-26,-20,22,13,rc,a);chimneyDraw(g,-16,-14,a);
    flatRoof(g,-26,-3,14,10,'#b8a68a',a,3);g.save();g.translate(-14,13);for(let i=0;i<3;i++){shadowCirc(g,i*4.2,0,1.8,a,1);circ(g,i*4.2,0,1.8,'#8a5a32');g.strokeStyle='#5a3a20';g.lineWidth=.4;g.beginPath();g.arc(i*4.2,0,1.2,0,7);g.stroke()}g.restore();umbrella(g,-22,14,'#8a6aa8',a)}}},
  // Gemüsehof mit Gewächshäusern
  r=>{const rc=rcol(r,PAL.roof);return{w:58,h:42,chim:[[-18,-14]],draw:(g,a)=>{farmYard(g,58,42,r);gable(g,-27,-19,18,11,rc,a);chimneyDraw(g,-18,-14,a);greenhouse(g,-4,-19,14,18,a);greenhouse(g,13,-19,14,18,a);
    beds(g,-4,3,31,15,r);g.save();g.translate(-18,8);vehicle(g,'van',{col:'#4f9c8f',a:0});g.restore()}}},
  // Pferdehof mit Koppel
  r=>{const rc=rcol(r,PAL.roof),bc=fr(r,BARN);return{w:64,h:46,chim:[[-22,-15]],draw:(g,a)=>{g.fillStyle=lighten(PAL.grass,.05);rr(g,-32,-23,64,46,7);g.fill();g.fillStyle=PAL.yard;rr(g,-32,-23,30,46,7);g.fill();
    gable(g,-30,-21,18,11,rc,a);chimneyDraw(g,-22,-16,a);gable(g,-30,-6,12,26,bc,a,'y');g.fillStyle='#5a3a28';for(let k=-3;k<18;k+=5)g.fillRect(-18.4,k,.9,3);
    paddock(g,0,-20,29,40,a);for(let i=0;i<3;i++){const ro=(r()-.5)*.8+(i%2?Math.PI:0);g.save();g.translate(11+r()*6,-13+i*12);g.rotate(ro);animal(g,'horse',{seed:(r()*9|0)+i,a:ro});g.restore()}bales(g,-12,10,2,a)}}},
  // Milchhof mit Kühen
  r=>{const rc=rcol(r,PAL.roof);return{w:56,h:48,chim:[[-18,-16]],draw:(g,a)=>{farmYard(g,56,48,r);gable(g,-26,-22,18,11,rc,a);chimneyDraw(g,-18,-17,a);
    gable(g,-4,-22,30,20,'#8d9196',a,'x',4);g.fillStyle='#e8c240';g.fillRect(-2,-2.5,26,.8);silo(g,-21,0,5,a);silo(g,-21,11,4,a);wrapBales(g,-8,16,4,a);
    paddock(g,0,2,24,18,a,false);for(let i=0;i<3;i++){g.save();g.translate(5+i*7,7+(i%2)*7);g.rotate(r()*6);animal(g,'cow',{seed:i+3,a:0});g.restore()}}}},
  // Hühner- und Schafhof
  r=>{const rc=rcol(r,PAL.roof),bc=fr(r,BARN);return{w:52,h:40,chim:[[-14,-12]],draw:(g,a)=>{g.fillStyle=lighten(PAL.grass,.05);rr(g,-26,-20,52,40,7);g.fill();g.fillStyle=PAL.yard;rr(g,-26,-20,26,40,7);g.fill();
    hip(g,-24,-18,18,14,rc,a);chimneyDraw(g,-14,-12,a);coop(g,-22,4,a);for(let i=0;i<5;i++){g.save();g.translate(-20+r()*14,12+r()*5);animal(g,'chicken',{seed:i,a:r()*6});g.restore()}
    gable(g,2,-18,22,10,bc,a);paddock(g,2,-5,22,22,a);for(let i=0;i<4;i++){g.save();g.translate(7+r()*12,0+r()*12);g.rotate(r()*6);animal(g,'sheep',{seed:i});g.restore()}}}},
 ],
 F2:[
  // Gutshof mit Allee
  r=>{const rc=rcol(r,['#6b7a86','#a8483a','#7d6a5a']),bc=fr(r,BARN);return{w:76,h:64,chim:[[-8,-24],[8,-24]],draw:(g,a)=>{farmYard(g,76,64,r);g.fillStyle='#d9c79e';g.fillRect(-4,-32,8,64);
    hip(g,-18,-30,36,14,rc,a,4);chimneyDraw(g,-8,-24,a);chimneyDraw(g,8,-24,a);dormer(g,-10,-20,rc,a);dormer(g,10,-20,rc,a);
    gable(g,-36,-12,14,40,bc,a,'y');gable(g,22,-12,14,40,bc,a,'y');gable(g,-20,18,40,12,bc,a,'x');
    circ(g,0,2,5,'#93b866');circ(g,0,2,2.4,'#5f9fc4');for(let i=0;i<3;i++)for(const s of[-1,1]){g.save();g.translate(s*10,-10+i*9);tree(g,3.6,i*2+s+5,a);g.restore()}
    g.save();g.translate(-14,8);vehicle(g,'tractor',{cargo:'hay',load:4,a:0});g.restore()}}},
  // Grossbetrieb modern
  r=>{const rc=rcol(r,PAL.roof);return{w:80,h:58,chim:[[-28,-20]],draw:(g,a)=>{g.fillStyle='#bdb6a6';rr(g,-40,-29,80,58,5);g.fill();stitch(g,-37.5,-26.5,75,53,4);
    gable(g,-38,-27,20,13,rc,a);chimneyDraw(g,-28,-21,a);gable(g,-12,-27,50,24,'#8d9196',a,'x',5);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-10,-15.6,46,1);
    for(let i=0;i<3;i++)silo(g,-30+i*11,6,4.6,a);gable(g,6,4,32,18,'#6d7d8a',a,'x',4);wrapBales(g,-34,22,6,a);
    g.save();g.translate(-4,16);vehicle(g,'truck',{cargo:'grain',load:4,col:'#3d74c8',a:0});g.restore()}}},
  // Gestüt mit Reithalle und Platz
  r=>{const rc=rcol(r,PAL.roof),bc=fr(r,BARN);return{w:80,h:60,chim:[[-28,-21]],draw:(g,a)=>{g.fillStyle=lighten(PAL.grass,.05);rr(g,-40,-30,80,60,7);g.fill();g.fillStyle=PAL.yard;rr(g,-40,-30,36,60,7);g.fill();
    gable(g,-38,-28,20,12,rc,a);chimneyDraw(g,-28,-22,a);gable(g,-38,-12,14,38,bc,a,'y');gable(g,-20,-12,14,30,'#9a8f80',a,'y',4);
    arena(g,0,-28,38,26,a);paddock(g,0,2,38,26,a);for(let i=0;i<4;i++){const ro=(r()-.5)*.6+(i%2?Math.PI:0);g.save();g.translate(10+(i%2)*16+r()*4,7+i*5);g.rotate(ro);animal(g,'horse',{seed:i+r()*5|0,a:ro});g.restore()}
    g.save();g.translate(19,-15);g.rotate(1);animal(g,'horse',{seed:2,saddle:true,walk:true,t:.2});g.restore()}}},
 ],
});
// Feldformen und weitere Kulturen
function fieldShape(kind,w,h,seed=1){const r=rng(seed);const W=w/2,H=h/2,j=()=>(r()-.5)*Math.min(w,h)*.12;
  if(kind==='trap')return[[-W+w*.18,-H],[W,-H+j()],[W+j(),H],[-W,H]];
  if(kind==='L')return[[-W,-H],[0,-H],[0,0],[W,0],[W,H],[-W,H]];
  if(kind==='wedge')return[[-W,-H],[W,-H*.3],[W,H],[-W,H]];
  if(kind==='strip')return[[-W,-H*.4],[W,-H*.5],[W,H*.4],[-W,H*.5]];
  if(kind==='round'){const p=[];for(let i=0;i<9;i++){const an=i/9*6.283;p.push([Math.cos(an)*W*(.85+r()*.2),Math.sin(an)*H*(.85+r()*.2)])}return p}
  return[[-W+j(),-H+j()],[W+j(),-H+j()],[W+j(),H+j()],[-W+j(),H+j()]]}
