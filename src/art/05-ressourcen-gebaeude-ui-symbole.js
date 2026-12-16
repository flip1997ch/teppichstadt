// ---------- Ressourcen: Gebäude ----------
function stump(g,x,y,r=2){circ(g,x+.8,y+.8,r,PAL.shadow);circ(g,x,y,r,'#8a5a32');circ(g,x,y,r*.7,'#e0c08a');g.strokeStyle='#c79a5c';g.lineWidth=.4;g.beginPath();g.arc(x,y,r*.4,0,7);g.stroke()}
function pile(g,x,y,w,n,a){shadowRect(g,x,y,w,n*2.6,a,2,1);logs(g,x,y,w,n,a)}
function boards(g,x,y,w,h,a){shadowRect(g,x,y,w,h,a,2,0);for(let i=0;i*1.6<h;i++){g.fillStyle=i%2?'#e3c79a':'#d9b880';g.fillRect(x,y+i*1.6,w,1.5)}g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x+w*.3,y,1,h);g.fillRect(x+w*.7,y,1,h)}
function sawdust(g,x,y,r){circ(g,x,y,r,'#e9d6a8');circ(g,x-r*.25,y-r*.25,r*.55,'#f3e6c4')}
function millBlades(g,t=0,R=13){g.save();g.rotate(t*Math.PI*2);for(let k=0;k<4;k++){g.save();g.rotate(k*Math.PI/2);g.fillStyle=PAL.shadow;g.fillRect(1.5,.5,R,3.4);
  g.fillStyle='#7a5230';g.fillRect(0,-.5,R,1);g.fillStyle='#efe6d2';g.fillRect(3,.4,R-3,3);g.strokeStyle='rgba(122,82,48,.6)';g.lineWidth=.4;for(let j=4;j<R;j+=2.5){g.beginPath();g.moveTo(j,.4);g.lineTo(j,3.4);g.stroke()}g.restore()}
  circ(g,0,0,1.6,'#5a3a24');g.restore()}
Object.assign(VAR,{
 HF1:[r=>({w:26,h:22,chim:[[-3,0]],draw:(g,a)=>{g.fillStyle='#bfa877';rr(g,-13,-11,26,22,5);g.fill();stitch(g,-11.5,-9.5,23,19,4);
   gable(g,-10,-4,13,10,'#6b4a33',a,'x',3);chimneyDraw(g,-3,0,a);pile(g,5,-8,7,4,a);stump(g,7,6,2.4);g.strokeStyle='#555';g.lineWidth=.9;g.beginPath();g.moveTo(7,6);g.lineTo(10,3.5);g.stroke();
   stump(g,-8,8,1.6);stump(g,0,9,1.4)}})],
 F3:[r=>({w:100,h:74,chim:[[-38,-26]],draw:(g,a)=>{g.fillStyle='#bdb6a6';rr(g,-50,-37,100,74,6);g.fill();stitch(g,-47.5,-34.5,95,69,5);
   const rc=rcol(r,PAL.roof);gable(g,-48,-35,22,14,rc,a);chimneyDraw(g,-38,-28,a);bush(g,-24,-31,3,a);bush(g,-24,-24,2.6,a);
   // Maschinenhalle mit offener Front und Maschinen
   shadowRect(g,-18,-35,48,26,a,6);g.fillStyle='#3f4448';g.fillRect(-18,-35,48,26);g.save();g.translate(-8,-20);vehicle(g,'tractor',{trailer:false,col:'#3f7f43',a:0});g.restore();g.save();g.translate(12,-20);g.rotate(Math.PI);vehicle(g,'truck',{cargo:'grain',load:4,col:'#3d74c8',a:a+Math.PI});g.restore();
   gable(g,-18,-35,48,12,'#8d9196',a,'x',0);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(-16,-29.6,44,.8);
   for(let i=0;i<4;i++)silo(g,38,-30+i*11,5,a);g.fillStyle='#8d9196';g.fillRect(36,-31,4,34);for(let i=0;i<4;i++)silo(g,38,-30+i*11,5,a);
   // Ställe, Fahrsilo, Ballen
   gable(g,-48,-14,30,22,'#7a5a4a',a,'x',4);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(-46,-3.6,26,1);
   g.fillStyle='#9aa0a6';g.fillRect(-12,0,36,14);g.fillStyle='#2b2b2b';g.fillRect(-11,1,34,12);g.fillStyle='#c8d0a0';g.fillRect(-11,1,26,12);for(let k=-10;k<14;k+=3){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(k,1,.6,12)}
   wrapBales(g,-44,18,6,a);wrapBales(g,-44,24,5,a);bales(g,30,20,6,a);dung(g,-14,22,a);
   g.save();g.translate(14,30);vehicle(g,'tractor',{trailer:false,col:'#c94a35',a:0});g.translate(-7.5,0);trailer(g,'big',{cargo:'grain',load:3,a:0});g.restore()}})],
 HF2:[r=>({w:42,h:32,chim:[[-12,-7]],draw:(g,a)=>{g.fillStyle='#bfa877';rr(g,-21,-16,42,32,6);g.fill();stitch(g,-19.5,-14.5,39,29,5);
   hip(g,-19,-14,16,13,'#4f6a4a',a,4);chimneyDraw(g,-12,-7,a);g.fillStyle='#e8dcc0';g.fillRect(-15,-.6,8,1.2);
   // Baumschule: Beete mit Setzlingen in drei Grössen
   g.fillStyle='#8f6e46';rr(g,0,-14,19,28,3);g.fill();for(let i=0;i<4;i++)for(let j=0;j<6;j++){const x=2.6+i*4.6,y=-11.6+j*4.6,rs=.9+i*.45;shadowCirc(g,x,y,rs,a,.6+i*.3);circ(g,x,y,rs,i%2?PAL.tree2:'6aa24c');circ(g,x-rs*.3,y-rs*.3,rs*.4,lighten('#6aa24c',.25))}
   paddock(g,0,-14,19,28,a,false);pile(g,-19,3,11,4,a);stump(g,-6,9,1.8);stump(g,-11,12,1.4);
   cart(g,-15,-1,'#6aa24c',a);gable(g,-6,4,6,7,'#7a5a3a',a,'y',2)}})],
 SA1:[
  r=>({w:40,h:32,chim:[],draw:(g,a)=>{g.fillStyle='#bfa877';rr(g,-20,-16,40,32,5);g.fill();stitch(g,-18.5,-14.5,37,29,4);
   gable(g,-17,-12,26,12,'#7d6a5a',a,'x',3.5);g.fillStyle='#4a4f55';g.fillRect(-4,-1,10,2);
   pile(g,-17,3,14,4,a);pile(g,-1,4,12,3,a);boards(g,12,-12,6,12,a);boards(g,13,3,5,9,a);sawdust(g,6,12,3)}}),
  r=>({w:44,h:36,chim:[[12,-10]],draw:(g,a)=>{g.fillStyle='#bfa877';rr(g,-22,-18,44,36,5);g.fill();stitch(g,-20.5,-16.5,41,33,4);
   gable(g,-19,-14,30,13,'#6b7a86',a,'x',4);chimneyDraw(g,12,-10,a);
   for(let i=0;i<3;i++)pile(g,-19+i*12,3,10,4,a);boards(g,15,-14,5,14,a);boards(g,14,5,6,10,a);
   g.strokeStyle='#e8c240';g.lineWidth=1.4;g.beginPath();g.moveTo(-20,1.5);g.lineTo(13,1.5);g.stroke();box(g,-6,-.5,4,4,'#e8c240',a,3);sawdust(g,17,-2,2.6)}}),
 ],
 HZ1:[r=>({w:34,h:26,chim:[],draw:(g,a)=>{g.fillStyle='#bfa877';rr(g,-17,-13,34,26,4);g.fill();
   shadowRect(g,-16,-1,32,13,a,3,0);g.fillStyle=lit('#7a5230',0,1,a);g.fillRect(-16,-1,32,13);g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=.8;for(let k=-13;k<16;k+=3.5){g.beginPath();g.moveTo(k,-1);g.lineTo(k,12);g.stroke()}
   g.strokeStyle=darken('#7a5230',.3);g.strokeRect(-15.5,-.5,31,12);
   boards(g,-15,-11,8,8,a);boards(g,-5,-11,8,8,a);pile(g,5,-11,10,3,a)}})],
 MU1:[r=>({w:28,h:28,chim:[],anchor:[0,-1],draw:(g,a)=>{g.fillStyle=PAL.yard;rr(g,-14,-14,28,28,6);g.fill();stitch(g,-12.5,-12.5,25,25,5);
   shadowCirc(g,0,-1,8,a,5);circ(g,0,-1,8,'#d8cbb0');hip(g,-5.5,-6.5,11,11,'#7a5230',a,0);
   cargo(g,'grain',4,6,9,6,5,a);box(g,-12,6,7,5,PAL.wood,a,1)}})],
 SB1:[r=>({w:36,h:30,chim:[],draw:(g,a)=>{g.fillStyle='#b8b2a6';rr(g,-18,-15,36,30,6);g.fill();
   for(let i=0;i<3;i++){g.fillStyle=darken('#a3a9ae',i*.1);rr(g,-15+i*2.5,-2+i*2.5,22-i*5,14-i*4,3);g.fill();g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-15+i*2.5,-2+i*2.5,22-i*5,1)}
   gable(g,8,-12,9,8,'#7d6a5a',a,'x',3);cargo(g,'stone',-15,-12,12,7,6,a);
   g.strokeStyle='#e8c240';g.lineWidth=1.4;g.beginPath();g.moveTo(12,2);g.lineTo(-2,8);g.stroke();box(g,10.5,.5,3,3,'#e8c240',a,5)}})],
 WK1:[r=>({w:30,h:26,chim:[[8,-2]],draw:(g,a)=>{g.fillStyle='#b8b2a6';rr(g,-15,-13,30,26,4);g.fill();gable(g,-13,-5,22,15,'#8d9196',a,'x',3.5);chimneyDraw(g,8,-2,a);
   g.fillStyle='#4a4f55';g.fillRect(-6,-6.5,10,2);cargo(g,'goods',-13,-12,12,6,6,a);cargo(g,'logs',2,-12,11,6,2,a)}})],
});
ONE.add('HF');ONE.add('SA');ONE.add('HZ');ONE.add('MU');ONE.add('SB');ONE.add('WK');
// Wald: dichte Baumgruppe; cut 0..1 = gerodeter Anteil (Stümpfe statt Bäume, von der rechten Seite her)
function forest(g,p,seed=1,cut=0){const r=rng(seed);const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  g.save();roundPoly(g,p,14);g.fillStyle=darken(PAL.grass,.08);g.fill();g.clip();g.fillStyle=lighten(PAL.grass,.04);g.fillRect(x1-(x1-x0)*cut,y0,x1,y1-y0);g.restore();
  const inside=(x,y)=>{g.save();roundPoly(g,p,14);const k=g.isPointInPath(x,y);g.restore();return k};
  const T=[];for(let i=0;i<(x1-x0)*(y1-y0)/55;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);if(inside(x,y))T.push([x,y,5+r()*4,(r()*999)|0])}
  T.sort((a,b)=>a[1]-b[1]);const cx=x1-(x1-x0)*cut;
  for(const[x,y,s,sd] of T){if(x>cx){if(sd%3===0)stump(g,x,y,1.1+s*.06);}else{g.save();g.translate(x,y);circ(g,3,3,s,PAL.shadow);circ(g,0,0,s,PAL.tree3);circ(g,0,0,s-1.3,sd%3?PAL.tree:'#356f3a');circ(g,-s*.3,-s*.3,s*.4,PAL.tree2);g.restore()}}}
// Weide mit Zaun
function pasture(g,p){g.save();roundPoly(g,p,8);g.fillStyle=lighten(PAL.grass,.05);g.fill();g.strokeStyle='#8a6a4a';g.lineWidth=1;g.stroke();
  g.setLineDash([1.6,5]);g.strokeStyle='#5a3a24';g.lineWidth=2.4;g.stroke();g.restore()}
// Baustelle über einer Gebäudefläche (w,h), progress 0..1, t = Zeit für den Kran
function construction(g,w,h,progress=.5,t=0,a=0){g.save();
  if(progress<.35){g.fillStyle='#b5a27e';rr(g,-w/2,-h/2,w,h,2);g.fill();g.strokeStyle='#8a7a5a';g.lineWidth=1;g.setLineDash([2,2]);g.strokeRect(-w/2+2,-h/2+2,w-4,h-4);g.setLineDash([])}
  g.strokeStyle='#e0a63a';g.lineWidth=1.1;g.setLineDash([3,1.5]);g.strokeRect(-w/2-2,-h/2-2,w+4,h+4);g.setLineDash([]);
  g.strokeStyle='rgba(90,95,100,.9)';g.lineWidth=.8;for(let k=-w/2-2;k<=w/2+2;k+=4){g.beginPath();g.moveTo(k,-h/2-2);g.lineTo(k,-h/2-4);g.stroke();g.beginPath();g.moveTo(k,h/2+2);g.lineTo(k,h/2+4);g.stroke()}
  boards(g,w/2-7,h/2-5,6,4,a);pile(g,-w/2+1,h/2-6,7,2,a);
  // Kran
  const kx=-w/2+3,ky=-h/2+3;box(g,kx-2,ky-2,4,4,'#e8c240',a,6);g.save();g.translate(kx,ky);g.rotate(Math.sin(t*.6)*1.2+.6);
  g.fillStyle=PAL.shadow;g.fillRect(2,4,w*.9,2);g.fillStyle='#e8c240';g.fillRect(-4,-1,w*.9+4,2);g.fillStyle='#3f4a55';g.fillRect(-5,-1.6,3,3.2);
  g.strokeStyle='#3f4a55';g.lineWidth=.5;for(let k=0;k<w*.9;k+=3){g.beginPath();g.moveTo(k,-1);g.lineTo(k+1.5,1);g.stroke()}g.restore();
  g.restore()}
// ---------- UI-Symbole (für Leiste und Hinweise) ----------
// Ressourcen-Symbole v2: detailreich ab 14 px, darunter vereinfachte Zweiton-Version. col = einfarbig (für Abzeichen/Monochrom)
function iconFlat(g,kind,c){g.fillStyle=c;g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';
  if(kind==='food'){g.beginPath();g.ellipse(8,10,6.2,4,0,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;for(const x of[5.5,8,10.5]){g.beginPath();g.moveTo(x-1,8);g.lineTo(x+1,11);g.stroke()}}
  else if(kind==='wood'){for(const[x,y] of[[4.5,11],[11.5,11],[8,5.5]]){g.beginPath();g.arc(x,y,3.4,0,7);g.fill()}g.fillStyle='rgba(0,0,0,.3)';for(const[x,y] of[[4.5,11],[11.5,11],[8,5.5]]){g.beginPath();g.arc(x,y,1.2,0,7);g.fill()}}
  else if(kind==='stone'){g.fillRect(2,8,7,6);g.fillRect(9.5,9,5,5);g.fillRect(4.5,2.5,7,5.5);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(2,12.5,7,1.5);g.fillRect(9.5,12.5,5,1.5);g.fillRect(4.5,6.5,7,1.5)}
  else if(kind==='goods'){g.fillRect(2.5,4,11,10);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(2.5,4,11,2);g.fillRect(7,4,2,10)}
  else if(kind==='money'){for(let i=0;i<3;i++){g.beginPath();g.ellipse(8,12-i*3,6,2.4,0,0,7);g.fill()}g.fillStyle='rgba(0,0,0,.28)';g.fillRect(2,12,12,.8);g.fillRect(2,9,12,.8)}
  else if(kind==='people'){g.beginPath();g.arc(6,5,2.6,0,7);g.fill();g.beginPath();g.moveTo(1.5,15);g.quadraticCurveTo(2,8.5,6,8.5);g.quadraticCurveTo(10,8.5,10.5,15);g.fill();g.globalAlpha=.75;g.beginPath();g.arc(11.5,7,2,0,7);g.fill();g.beginPath();g.moveTo(8.5,15);g.quadraticCurveTo(9,10.5,11.5,10.5);g.quadraticCurveTo(14,10.5,14.5,15);g.fill();g.globalAlpha=1}}
function iconRich(g,kind){ // Raster 32
  const sh=(x,y,w,h)=>{g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()};
  const grad=(x0,y0,x1,y1,c0,c1)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,c0);q.addColorStop(1,c1);return q};
  g.lineJoin='round';g.lineCap='round';
  if(kind==='food'){sh(16,27,12,2.6);
    // Ähre hinter dem Brot
    g.strokeStyle='#b8923a';g.lineWidth=1.4;g.beginPath();g.moveTo(9,24);g.quadraticCurveTo(15,12,24,4);g.stroke();
    for(let i=0;i<5;i++){const t=.45+i*.12,x=9+(24-9)*t,y=24+(4-24)*t-Math.sin(t*3)*2;for(const s of[-1,1]){g.save();g.translate(x,y);g.rotate(-.75+s*.55);g.fillStyle=i%2?'#e8c45a':'#f0d27a';g.beginPath();g.ellipse(0,s*1.6,2.4,1.2,0,0,7);g.fill();g.restore()}}
    g.strokeStyle='#d9b45a';g.lineWidth=.6;g.beginPath();g.moveTo(23.5,4.5);g.lineTo(27,1.5);g.moveTo(24.5,5.5);g.lineTo(28.5,4);g.stroke();
    // Brotlaib
    g.fillStyle='#8a4f22';g.beginPath();g.ellipse(15,20.5,11.5,6.2,-.12,0,7);g.fill();
    g.fillStyle=grad(6,12,22,26,'#f0b25a','#c47a32');g.beginPath();g.ellipse(15,19,11,5.8,-.12,0,7);g.fill();
    g.fillStyle='rgba(255,235,190,.55)';g.beginPath();g.ellipse(12,16.6,6.5,2.2,-.2,0,7);g.fill();
    g.strokeStyle='#9a5a26';g.lineWidth=1.3;for(const x of[9,13.5,18,22]){g.beginPath();g.moveTo(x-1.6,16.4);g.quadraticCurveTo(x,19,x+1.4,21.6);g.stroke()}
    g.strokeStyle='rgba(255,240,210,.7)';g.lineWidth=.6;for(const x of[9,13.5,18,22]){g.beginPath();g.moveTo(x-1.1,16.6);g.quadraticCurveTo(x+.3,18.6,x+1.4,20.6);g.stroke()}
    g.fillStyle='#fff6e0';for(const[x,y] of[[11,17.6],[16,16.8],[20,18],[14,21]])g.fillRect(x,y,.8,.8)}
  else if(kind==='wood'){sh(16,27.5,13,2.6);
    const logEnd=(x,y,r)=>{g.fillStyle='#6a4024';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle=grad(x-r,y-r,x+r,y+r,'#f2d49a','#d8a866');g.beginPath();g.arc(x,y,r-1.3,0,7);g.fill();
      g.strokeStyle='rgba(150,95,45,.55)';g.lineWidth=.55;for(const k of[.72,.48,.26]){g.beginPath();g.arc(x+.3,y+.2,(r-1.3)*k,0,7);g.stroke()}
      g.strokeStyle='rgba(120,70,30,.5)';g.lineWidth=.5;g.beginPath();g.moveTo(x+.3,y+.2);g.lineTo(x+r*.55,y-r*.35);g.stroke();circ(g,x+.3,y+.2,.7,'#a86a34')};
    // Rinde als Körper nach hinten
    g.fillStyle='#7a4a28';for(const[x,y,r] of[[9.5,20.5,6],[22.5,20.5,6],[16,10,6]]){g.beginPath();g.moveTo(x-r*.2,y-r);g.lineTo(x+5,y-r-2.5);g.lineTo(x+5+r*.15,y+r-2.5);g.lineTo(x,y+r);g.closePath();g.fill()}
    g.strokeStyle='#5a3418';g.lineWidth=.6;for(const[x,y] of[[9.5,20.5],[22.5,20.5],[16,10]])for(const k of[-3,0,3]){g.beginPath();g.moveTo(x+1.5,y+k-1);g.lineTo(x+5,y+k-3.2);g.stroke()}
    logEnd(9.5,20.5,6);logEnd(22.5,20.5,6);logEnd(16,10,6);
    g.fillStyle='#6aa24c';g.beginPath();g.ellipse(25.5,9,2.2,1.1,-.6,0,7);g.fill();g.strokeStyle='#4f7f3a';g.lineWidth=.5;g.beginPath();g.moveTo(22,12);g.quadraticCurveTo(23.5,10,25.5,9);g.stroke()}
  else if(kind==='stone'){sh(16,27.5,13,2.4);
    const blk=(x,y,w,h,d,c)=>{g.fillStyle=darken(c,.28);g.beginPath();g.moveTo(x+w,y);g.lineTo(x+w+d,y-d*.6);g.lineTo(x+w+d,y+h-d*.6);g.lineTo(x+w,y+h);g.fill();
      g.fillStyle=lighten(c,.25);g.beginPath();g.moveTo(x,y);g.lineTo(x+d,y-d*.6);g.lineTo(x+w+d,y-d*.6);g.lineTo(x+w,y);g.fill();
      g.fillStyle=grad(x,y,x,y+h,c,darken(c,.1));g.fillRect(x,y,w,h);g.fillStyle='rgba(0,0,0,.1)';for(let i=0;i<5;i++)g.fillRect(x+1+((i*37)%(w-2)),y+1+((i*53)%(h-2)),.9,.9);
      g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=.5;g.strokeRect(x+.25,y+.25,w-.5,h-.5)};
    blk(3,17,12,8,3.5,'#b7bcc0');blk(15.5,18,10,7,3,'#a3a9ae');blk(8,8.5,12,8,3.5,'#c3c7ca');
    g.fillStyle='#9aa0a6';g.beginPath();g.moveTo(26,24);g.lineTo(28.5,22);g.lineTo(30,24.5);g.lineTo(28,26);g.fill()}
  else if(kind==='goods'){sh(16,27.5,13,2.6);
    g.fillStyle='#8a5a30';g.beginPath();g.moveTo(24,9);g.lineTo(28,6);g.lineTo(28,22);g.lineTo(24,25.5);g.fill();
    g.fillStyle='#d9ad6a';g.beginPath();g.moveTo(5,9);g.lineTo(9,6);g.lineTo(28,6);g.lineTo(24,9);g.fill();
    g.fillStyle=grad(5,9,24,25,'#c8904c','#a8703a');g.fillRect(5,9,19,16.5);
    g.strokeStyle='#7a4a24';g.lineWidth=.6;for(const y of[13,17,21]){g.beginPath();g.moveTo(5,y);g.lineTo(24,y);g.stroke()}
    g.fillStyle='#e8c88a';g.fillRect(5,9,19,1.6);g.fillRect(5,9,1.6,16.5);g.fillRect(22.4,9,1.6,16.5);g.fillRect(5,23.9,19,1.6);
    g.strokeStyle='#e8c88a';g.lineWidth=1.6;g.beginPath();g.moveTo(6,10);g.lineTo(23,24.5);g.stroke();g.strokeStyle='#7a4a24';g.lineWidth=.4;g.stroke();
    g.fillStyle='#5a3418';for(const[x,y] of[[6,10],[23,10],[6,24.6],[23,24.6]])circ(g,x,y,.5,'#5a3418');
    // Etikett
    g.fillStyle='#f6efe0';g.fillRect(13,15,7,5);g.fillStyle='#c8553d';g.fillRect(14,16.2,5,1);g.fillStyle='#3d74c8';g.fillRect(14,18,3.5,.8)}
  else if(kind==='money'){sh(16,27.5,12,2.6);
    const coin=(x,y,rx,ry,th)=>{g.fillStyle='#a87a1a';g.beginPath();g.ellipse(x,y+th,rx,ry,0,0,7);g.fill();g.fillRect(x-rx,y,rx*2,th);g.fillStyle='#c8961e';g.fillRect(x-rx,y,rx*2,th*.5);
      g.fillStyle=grad(x-rx,y-ry,x+rx,y+ry,'#ffe27a','#e0a82a');g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.strokeStyle='#b8861e';g.lineWidth=.6;g.beginPath();g.ellipse(x,y,rx*.78,ry*.78,0,0,7);g.stroke()};
    coin(11,23,8.5,3.2,2.2);coin(11,19.6,8.5,3.2,2.2);coin(11,16.2,8.5,3.2,2.2);
    // stehende Münze vorne rechts
    g.fillStyle='#a87a1a';g.beginPath();g.arc(22.4,17.4,8,0,7);g.fill();g.fillStyle=grad(14,9,30,25,'#fff0a0','#e0a82a');g.beginPath();g.arc(21.6,16.8,7.6,0,7);g.fill();
    g.strokeStyle='#c8961e';g.lineWidth=.8;g.beginPath();g.arc(21.6,16.8,6,0,7);g.stroke();
    g.fillStyle='#b8861e';g.save();g.translate(21.6,16.8);g.beginPath();for(let i=0;i<10;i++){const r=i%2?1.6:3.8,an=-Math.PI/2+i*Math.PI/5;g.lineTo(Math.cos(an)*r,Math.sin(an)*r)}g.closePath();g.fill();g.restore();
    g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(18.6,12.6,2.2,1,-.6,0,7);g.fill()}
  else if(kind==='people'){sh(16,28,12,2.4);
    const fig=(x,y,s,body,hair)=>{g.fillStyle=darken(body,.25);g.beginPath();g.moveTo(x-6*s,y+10*s);g.quadraticCurveTo(x-6*s,y+1.5*s,x,y+1.5*s);g.quadraticCurveTo(x+6*s,y+1.5*s,x+6*s,y+10*s);g.closePath();g.fill();
      g.fillStyle=body;g.beginPath();g.moveTo(x-5.4*s,y+10*s);g.quadraticCurveTo(x-5.4*s,y+2*s,x,y+2*s);g.quadraticCurveTo(x+4*s,y+2*s,x+4.6*s,y+10*s);g.closePath();g.fill();
      g.fillStyle='#f0c8a0';g.beginPath();g.arc(x,y-3*s,3.6*s,0,7);g.fill();g.fillStyle=hair;g.beginPath();g.arc(x,y-3.6*s,3.7*s,Math.PI*1.05,Math.PI*1.95);g.fill();
      g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(x-1.4*s,y-4.4*s,1.2*s,.8*s,-.5,0,7);g.fill()};
    fig(21.5,12.5,.85,'#4f9c8f','#3a2a22');fig(11.5,10.5,1,'#c8553d','#8a5a2a')}
}
function icon(g,kind,s=16,col,o={}){g.save();
  if(col||o.flat||(s<14&&!o.rich)){g.scale(s/16,s/16);iconFlat(g,kind,col||RES[kind]||'#eef1f3')}else{g.scale(s/32,s/32);iconRich(g,kind)}g.restore()}
// Mangel-Abzeichen in der Welt: Sprechblase mit Spitze nach unten, Symbol, warmer Ring mit Fortschritt (have/need), sanftes Wippen
function need(g,kind,t=0,o={}){const bob=Math.sin(t*2.2)*1.2,p=o.progress??null;g.save();g.translate(0,-10+bob);
  g.fillStyle='rgba(20,25,20,.25)';g.beginPath();g.ellipse(1.5,13-bob,5,1.6,0,0,7);g.fill();
  g.fillStyle='#fffaf0';g.beginPath();g.arc(0,0,8.4,0,7);g.fill();g.beginPath();g.moveTo(-3,7);g.lineTo(0,11);g.lineTo(3,7);g.fill();
  g.strokeStyle='#f0b429';g.lineWidth=1.6;g.beginPath();g.arc(0,0,8.4,0,7);g.stroke();
  if(p!==null){g.strokeStyle='#e8eaec';g.lineWidth=1.6;g.beginPath();g.arc(0,0,8.4,-Math.PI/2+p*Math.PI*2,Math.PI*1.5);g.stroke()}
  g.translate(-6,-6);icon(g,kind,12,null,{rich:true});g.restore();
  g.save();g.translate(6,-16+bob);circ(g,0,0,3,'#f0b429');g.fillStyle='#3a2a10';g.font='bold 4.6px Inter,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',0,.3);g.restore()}
