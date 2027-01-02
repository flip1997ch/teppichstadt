/* ART.fest – Feste im Jahreslauf (Philipp 1.1.2027), Entwurf v4 in /mnt/project-files/feste/
 *  ART.festSize                     [104,84] Fläche eines Festes in Weltpixeln (Mitte = Ursprung)
 *  ART.festBake(kind,sea)           Bild (Canvas, Massstab FEST_S, Rand FEST_M) der ruhigen Teile: kind 'winter' Weihnachtsmarkt, 'herbst' Erntedank, 'sommer' Sommerfest; sea = Jahreszeit 0..3 für die Kleidung
 *  ART.festDyn(g,kind,t)            bewegte Teile (Rauch, Drachen, Ballons, Seifenblasen), Ursprung = Mitte
 *  ART.festLight(g,kind,k)          Nachtlichter (Glühen um Baum, Buden, Lampions), k 0..1
 *  ART.festBuild(g,kind,sea,t)      alles auf einmal (Entwurfsbilder)  */
const festArt=(()=>{
const A={human,person,pumpkin,tree,xmasTree,fairyLights,snowman,animal,bunting,vehicle,pond,pier};
const FW=104,FH=84,FS=4,FM=10;let SEA=3;
function lrng(s){return()=>{s=(s*16807)%2147483647;return(s&65535)/65536}}
function ppl(g,list,sea){for(const[x,y,seed,age,a,pose]of list){g.save();g.translate(x,y);try{A.human(g,{seed,age:age||'adult',pose:pose||'stand',a:a||0,t:0,season:SEA})}catch(e){A.person(g,'#'+(((seed*2654435)&0xffffff)|0x404040).toString(16).slice(0,6).padStart(6,'4'))}g.restore()}}
function tent(g,x,y,w,h,col,snow){ // Bude von oben: Streifendach
  g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+1.2,y+1.2,w,h);
  for(let k=0,i=0;k<w;k+=2.2,i++){g.fillStyle=i%2?'#f6f1e6':col;g.fillRect(x+k,y,Math.min(2.2,w-k),h)}
  g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x,y,w,h/2);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x,y+h-.7,w,.7);
  if(snow){g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.roundRect(x+.4,y+.2,w-.8,1.6,.8);g.fill();for(let k=1;k<4;k++){g.beginPath();g.arc(x+k*w/4,y+h*.6,1.1,0,7);g.fill()}}}
function glow(g,x,y,r,col){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(255,200,100,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function cobble(g,x,y,w,h,c1,c2){g.fillStyle=c1;g.beginPath();g.roundRect(x,y,w,h,3);g.fill();const r=lrng(5);g.fillStyle=c2;for(let i=0;i<w*h/6;i++){g.fillRect(x+r()*w,y+r()*h,1.4,.9)}g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.4;g.stroke()}
function smoke(g,x,y,t){for(let i=0;i<4;i++){g.fillStyle='rgba(255,255,255,'+(.45-i*.1)+')';g.beginPath();g.arc(x+i*1.2+Math.sin(i+t)*.8,y-i*2.2,1.3+i*.5,0,7);g.fill()}}

function cr2(g,x,y,rx,ry,c,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,7);g.fill()}
function kite(g,x,y,sx,sy,c){g.strokeStyle='rgba(60,60,60,.6)';g.lineWidth=.3;g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo((x+sx)/2+6,(y+sy)/2,x,y);g.stroke();g.save();g.translate(x,y);g.rotate(.6);g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(1,-5);g.lineTo(4,0);g.lineTo(1,7);g.lineTo(-2,0);g.closePath();g.fill();g.fillStyle=c;g.beginPath();g.moveTo(0,-6);g.lineTo(3,-1);g.lineTo(0,6);g.lineTo(-3,-1);g.closePath();g.fill();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.4;g.beginPath();g.moveTo(0,-6);g.lineTo(0,6);g.moveTo(-3,-1);g.lineTo(3,-1);g.stroke();for(let i=0;i<5;i++){g.fillStyle=['#e8607a','#e8c240','#4fa0c8'][i%3];g.beginPath();g.arc(Math.sin(i)*1.4,7+i*2.2,.9,0,7);g.fill()}g.restore()}
function heartS(g,x,y,s,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y+s);g.bezierCurveTo(x-s*1.6,y-s*.2,x-s*.5,y-s*1.2,x,y-s*.3);g.bezierCurveTo(x+s*.5,y-s*1.2,x+s*1.6,y-s*.2,x,y+s);g.fill()}
function prints(g,pts){g.fillStyle='rgba(120,130,150,.35)';pts.forEach(([x,y],i)=>{g.beginPath();g.ellipse(x+(i%2?1.1:-1.1),y,.7,.35,0,0,7);g.fill()})}

const P={
winter:(g,w,h)=>{
  const r=lrng(11);for(let i=0;i<30;i++){g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(r()*w,r()*h,1.5+r()*2,1+r()*1.4,r()*3,0,7);g.fill()}
  cobble(g,6,4,w-12,h-10,'#bfb8a8','#a9a292');
  for(const[x,y,s]of[[2,6,1],[w-2,8,2],[1,h-8,3],[w-2,h-6,4]]){g.save();g.translate(x,y);A.tree(g,7,s,0,{kind:'conifer'});g.restore()}
  const cols=['#c8553d','#3f7f5a','#c8553d','#3f7f5a'];
  for(let i=0;i<4;i++){const x=10+i*22;tent(g,x,9,17,10,cols[i],1);for(let k=0;k<3;k++)heartS(g,x+4+k*4.5,21,1.1,'#c0392b');cr2(g,x+2,14,.7,.7,'#f0e0c0');ppl(g,[[x+8,25+(i%2),i+2,i%2?'child':'adult']],5)}
  A.fairyLights(g,[[10,8],[w/2,4],[w-10,8]],.5);
  glow(g,w/2,44,22,'rgba(255,214,130,.5)');g.save();g.translate(w/2,44);g.scale(1.7,1.7);A.xmasTree(g,0,.3);g.restore();
  // Eisbahn
  g.fillStyle='#cfe6f2';g.beginPath();g.ellipse(w-24,60,14,9,0,0,7);g.fill();g.strokeStyle='#8a5a2e';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=.35;g.beginPath();g.moveTo(w-34,61);g.quadraticCurveTo(w-24,54,w-14,62);g.stroke();ppl(g,[[w-28,59,41],[w-20,62,42,'child']],5);
  // Krippe mit Schaf
  g.fillStyle='rgba(0,0,0,.2)';g.fillRect(13,60,14,11);g.fillStyle='#8a5a2e';g.fillRect(12,59,14,11);g.fillStyle='#c9a86a';g.fillRect(13,62,12,7);g.fillStyle='#a8483a';g.fillRect(12,59,14,3);cr2(g,17,66,1.1,1.1,'#3f7fb8');cr2(g,21,66,1.1,1.1,'#c8553d');cr2(g,19,68,.9,.6,'#f6f1e6');glow(g,19,66,6,'rgba(255,220,130,.5)');
  try{g.save();g.translate(30,66);g.scale(.45,.45);A.animal(g,'sheep',{a:.5,t:0,seed:4});g.restore()}catch(e){}
  // Nikolaus + Kinder
  cr2(g,w/2+14,60,2.6,2.6,'#b52a2a');cr2(g,w/2+14,57.6,1.4,1.4,'#e5b98f');cr2(g,w/2+14,58.8,1.3,.8,'#fff');cr2(g,w/2+17,63,2,1.5,'#8a5a2e');ppl(g,[[w/2+8,60,620,'child'],[w/2+9,66,621,'child'],[w/2+15,68,622,'child']],5);
  // Schneeballschlacht + Schneemann + Fussspuren
  ppl(g,[[34,50,610,'child'],[46,56,611,'child']],5);for(const[x,y]of[[38,52],[41,53.5],[43,55]])cr2(g,x,y,.7,.7,'#fff');
  g.save();g.translate(33,75);g.scale(1.2,1.2);try{A.snowman(g,0,{scarf:'#c8553d'})}catch(e){}g.restore();ppl(g,[[38,77,601,'child']],5);prints(g,[[48,74],[52,71],[56,68],[60,65]]);
  // Wichtel, Vögel, Besucher
  g.fillStyle='#c8201f';g.beginPath();g.moveTo(8.2,21);g.lineTo(9.6,15.5);g.lineTo(11,21);g.fill();cr2(g,9.6,22,1,.8,'#f6e0c0');
  try{for(const[x,y]of[[70,22],[74,25],[12,50]]){g.save();g.translate(x,y);g.scale(.45,.45);A.animal(g,'bird',{a:x,t:0,seed:x});g.restore()}}catch(e){}
  const r2=lrng(7);for(let i=0;i<8;i++)ppl(g,[[12+r2()*70,32+r2()*30,200+i,i%4==0?'child':i%5==0?'senior':'adult']],5);
},
herbst:(g,w,h)=>{
  const R=lrng(31);
  cobble(g,4,4,w-8,h-8,'#c9b98e','#b5a377');
  for(const[x,y,s]of[[3,4,7],[w-3,4,8],[w-3,h-3,10]]){g.save();g.translate(x,y);A.tree(g,8,s,0,{kind:s%2?'leaf':'fruit'});g.restore()}
  const cols=['#d9762a','#a8483a','#d9b74a'];
  for(let i=0;i<3;i++){const x=12+i*24;tent(g,x,7,19,10,cols[i],0);for(let k=0;k<5;k++)A.pumpkin(g,x+3+k*3.4,21,1.6+(k%2)*.4,0);ppl(g,[[x+9,26,300+i,i%2?'child':'adult']],5)}
  A.bunting(g,10,5,w-10,5,.4);
  // Erntealtar
  cr2(g,w/2,44,13,9,'rgba(0,0,0,.18)');cr2(g,w/2-1,43,12,8,'#c9a86a');for(let i=0;i<16;i++){const an=i*2.4,rr=2+(i%6)*1.6;A.pumpkin(g,w/2-1+Math.cos(an)*rr,43+Math.sin(an)*rr*.7,1.7+(i%3)*.4,0)}
  for(const[x,y]of[[w/2-15,40],[w/2-15,48],[w/2+13,40],[w/2+13,48]]){for(let k=-1;k<=1;k++){g.strokeStyle='#d9b858';g.lineWidth=.8;g.beginPath();g.moveTo(x+k*1.2,y+2.4);g.lineTo(x+k*.4,y-3);g.stroke()}}
  // Tafel
  g.fillStyle='#8a5a2e';g.fillRect(28,66,48,6);g.fillStyle='#f6f1e6';g.fillRect(28,67.2,48,3.6);for(let i=0;i<9;i++){g.fillStyle=['#c8553d','#d9b74a','#4f7fb8','#7fa651'][i%4];g.beginPath();g.arc(31+i*5.2,69,1,0,7);g.fill()}
  for(let i=0;i<8;i++)ppl(g,[[31+i*5.6,63,400+i,i%4==1?'child':i%5==2?'senior':'adult',Math.PI/2],[33+i*5.6,76,420+i,i%3==1?'child':'adult',-Math.PI/2]],5);
  // Schnitzertisch mit Laternen
  g.fillStyle='#8a5a2e';g.fillRect(8,36,17,6);for(let k=0;k<3;k++){A.pumpkin(g,12+k*5,39,2,0);glow(g,12+k*5,39,5,'rgba(255,170,60,.5)');cr2(g,11.4+k*5,38.6,.4,.4,'#ffe9a0');cr2(g,12.8+k*5,38.6,.4,.4,'#ffe9a0')}ppl(g,[[12,33,720,'child'],[20,33,721]],5);
  // Riesenkürbis auf Waage
  A.pumpkin(g,w-14,34,4.6,0);g.fillStyle='#8a5a2e';g.fillRect(w-20,38.5,12,1.6);cr2(g,w-14,28,2.2,1,'#f6f1e6');ppl(g,[[w-22,32,730],[w-6,32,731,'senior']],5);
  // Drachen
  ppl(g,[[10,56,701,'child'],[16,60,702,'child']],5);
  // Apfelbaum mit Leiter + Korb
  g.strokeStyle='#8a5a2e';g.lineWidth=.5;g.beginPath();g.moveTo(w-16,62);g.lineTo(w-11,74);g.moveTo(w-13.5,61);g.lineTo(w-8.5,73);g.stroke();cr2(g,w-22,76,2.4,1.8,'#8a5a2e');for(let i=0;i<4;i++)cr2(g,w-23+i*.9,75.6,.7,.7,'#c8302d');ppl(g,[[w-14,66,710]],5);
  // Igel, Vogelscheuche mit Krähen, Strohballen, Bienenstöcke
  cr2(g,22,76,1.6,1.1,'#7a5a3a');for(let i=0;i<6;i++){g.strokeStyle='#4a3826';g.lineWidth=.3;g.beginPath();g.moveTo(22+Math.cos(i-3)*1.4,76-Math.sin(i-3)*.9);g.lineTo(22+Math.cos(i-3)*2.3,76-Math.sin(i-3)*1.6);g.stroke()}
  g.strokeStyle='#8a5a2e';g.lineWidth=.9;g.beginPath();g.moveTo(10,72);g.lineTo(10,80);g.moveTo(6,76);g.lineTo(14,76);g.stroke();cr2(g,10,74,1.8,1.8,'#e5b98f');cr2(g,10,72.6,2.4,1,'#8a5a2e');
  try{for(const[x,y]of[[6,76],[14,76.5]]){g.save();g.translate(x,y);g.scale(.45,.45);A.animal(g,'bird',{a:1,t:0,seed:9,col:'#1a1a1a'});g.restore()}}catch(e){}
  for(const[x,y]of[[w-10,50],[w-16,54],[w-11,56]]){cr2(g,x+.8,y+.8,4,3.3,'rgba(0,0,0,.2)');cr2(g,x,y,4,3.3,'#d9b858');g.strokeStyle='#a98a32';g.lineWidth=.4;g.beginPath();g.ellipse(x,y,2.6,2.1,0,0,7);g.stroke()}
  for(let i=0;i<3;i++){g.fillStyle='#f2e6c0';g.fillRect(8+i*5.5,50,4,4);g.fillStyle='#c8553d';g.fillRect(8+i*5.5,50,4,1)}
  const r=lrng(4);for(let i=0;i<30;i++){g.fillStyle=['#d9762a','#c8553d','#d9b74a'][i%3];g.beginPath();g.ellipse(r()*w,r()*h,.8,.45,r()*3,0,7);g.fill()}
  for(let i=0;i<5;i++)ppl(g,[[30+R()*40,28+R()*12,500+i,i%3==0?'child':'adult']],5);
},
sommer:(g,w,h)=>{
  const R=lrng(53);
  g.fillStyle='#e3d3a4';g.beginPath();g.moveTo(0,h-48);g.bezierCurveTo(20,h-56,60,h-52,w,h-58);g.lineTo(w,h);g.lineTo(0,h);g.fill();
  A.pond(g,[[2,h-30],[24,h-38],[56,h-34],[80,h-26],[82,h-8],[56,h+2],[18,h+2],[2,h-12]]);
  g.save();g.translate(38,h-42);g.rotate(Math.PI);try{A.pier(g,15,0)}catch(e){}g.restore();
  // Bühne
  const bx=w-50,by=3;g.fillStyle='rgba(0,0,0,.22)';g.fillRect(bx+1,by+1,48,20);g.fillStyle='#8a5a2e';g.fillRect(bx,by,48,20);g.fillStyle='#b98a52';g.fillRect(bx+1,by+5,46,14);for(let k=0;k<12;k++){g.fillStyle=k%2?'#f6f1e6':'#c8553d';g.fillRect(bx+k*4,by,4,5)}
  ppl(g,[[bx+12,by+12,101],[bx+22,by+13,102],[bx+32,by+12,103],[bx+40,by+13,104]],5);g.fillStyle='#e8c240';g.beginPath();g.arc(bx+42,by+17,1.4,0,7);g.fill();
  for(let i=0;i<14;i++)ppl(g,[[bx-2+R()*52,by+26+R()*14,110+i,i%5==0?'child':i%6==0?'senior':'adult']],5);
  const lamp=(x1,y1,x2,y2)=>{g.strokeStyle='rgba(40,40,40,.6)';g.lineWidth=.3;g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+4,x2,y2);g.stroke();for(let k=0;k<=7;k++){const t=k/7,mx=(x1+x2)/2,my=(y1+y2)/2+4,x=(1-t)*(1-t)*x1+2*t*(1-t)*mx+t*t*x2,y=(1-t)*(1-t)*y1+2*t*(1-t)*my+t*t*y2;glow(g,x,y,3.5,'rgba(255,200,100,.35)');g.fillStyle=['#e8607a','#e8c240','#4fa0c8','#7fa651'][k%4];g.beginPath();g.arc(x,y,1,0,7);g.fill()}};
  lamp(bx,by+1,bx+48,by+1);lamp(bx,by+1,28,22);
  // Picknickdecken
  for(const[x,y,c]of[[4,5,'#c8553d'],[24,9,'#4f7fb8'],[6,24,'#d9b74a']]){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+.8,y+.8,15,10);g.fillStyle=c;g.fillRect(x,y,15,10);g.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<15;k+=3)g.fillRect(x+k,y,1.5,10);cr2(g,x+5,y+5,1.6,1.6,'#8a5a2e');cr2(g,x+10,y+3.5,.9,.9,'#c0392b')}
  ppl(g,[[9,11,91],[14,13,92,'child'],[29,15,93],[33,15,94,'child'],[12,30,95,'senior']],5);try{g.save();g.translate(22,28);g.scale(.55,.55);A.animal(g,'dog',{a:2,t:0,seed:9});g.restore()}catch(e){}
  // Eiswagen mit Schlange
  g.save();g.translate(w-12,h-22);try{A.vehicle(g,'van',{col:'#f6f1e6'})}catch(e){}g.restore();cr2(g,w-12,h-22,2.2,1.5,'#f2a6c0');ppl(g,[[w-22,h-20,801,'child'],[w-25,h-23,802],[w-22,h-26,803,'child']],5);
  // Rutsche, Sandburg, Volleyball
  g.save();g.translate(3,h-50);g.rotate(.75);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(.8,.8,24,3);g.fillStyle='#e8c240';g.fillRect(0,0,24,3);g.fillStyle='#e8607a';g.fillRect(0,1,24,1);g.restore();ppl(g,[[4,h-52,810,'child']],5);
  cr2(g,50,h-36,4.4,3,'#d2bd86');cr2(g,50,h-37,2.6,2,'#dcc894');g.strokeStyle='#7a5230';g.lineWidth=.35;g.beginPath();g.moveTo(50,h-37);g.lineTo(50,h-42);g.stroke();g.fillStyle='#c8201f';g.fillRect(50,h-42,2.4,1.3);ppl(g,[[56,h-34,820,'child'],[44,h-34,821,'child']],5);
  g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=.35;g.beginPath();g.moveTo(58,h-52);g.lineTo(76,h-52);g.stroke();ppl(g,[[62,h-48,830,'adult',-Math.PI/2],[72,h-48,831,'adult',-Math.PI/2],[64,h-56,832,'adult',Math.PI/2],[72,h-56,833,'adult',Math.PI/2]],5);cr2(g,68,h-52,.8,.8,'#fff');
  // Angler, Schwan, Badende
  ppl(g,[[38,h-46,840,'senior',Math.PI/2]],5);g.strokeStyle='#5a3a1e';g.lineWidth=.25;g.beginPath();g.moveTo(38,h-45);g.lineTo(40,h-36);g.stroke();cr2(g,40,h-35,.5,.5,'#c0392b');
  cr2(g,62,h-14,3.4,2.2,'#fff');cr2(g,65,h-16,.8,.7,'#fff');
  for(const[x,y,sd]of[[16,h-26,71],[26,h-18,72],[46,h-12,73],[66,h-22,74]]){g.fillStyle='#e5b98f';g.beginPath();g.arc(x,y,1.3,0,7);g.fill();g.strokeStyle=['#fff','#e8607a','#e8c240','#4fa0c8'][sd%4];g.lineWidth=.8;g.beginPath();g.arc(x,y,2.8,0,7);g.stroke()}
  // Seifenblasen, Ballons, Schmetterling, Hängematte
  g.fillStyle='#f2a23a';g.beginPath();g.ellipse(55,30,1.1,.8,.6,0,7);g.ellipse(57,30,1.1,.8,-.6,0,7);g.fill();
  for(const[x,y,s]of[[w-3,h-36,12],[2,50,15]]){g.save();g.translate(x,y);A.tree(g,8,s,0,{kind:'leaf'});g.restore()}
  g.strokeStyle='#4f9c8f';g.lineWidth=1.2;g.beginPath();g.moveTo(w-12,h-40);g.quadraticCurveTo(w-9,h-37,w-6,h-40);g.stroke();ppl(g,[[w-9,h-38,860]],5);
}};
const SEAK={winter:3,herbst:2,sommer:1};
function bake(kind,sea){const cv=document.createElement('canvas');cv.width=(FW+2*FM)*FS;cv.height=(FH+2*FM)*FS;const g=cv.getContext('2d');g.scale(FS,FS);g.translate(FM,FM);SEA=sea!=null?sea:SEAK[kind];
  try{P[kind](g,FW,FH)}catch(e){console.warn('fest',e)}return cv}
/* bewegte Teile in Szenenkoordinaten (0..104, 0..84) */
function dyn(g,kind,t){g.save();g.translate(-FW/2,-FH/2);
  if(kind==='winter'){for(let i=0;i<4;i++){const x=10+i*22;for(let k=0;k<4;k++){const u=((t*.35+k*.25+i*.13)%1);g.fillStyle='rgba(255,255,255,'+(.5*(1-u))+')';g.beginPath();g.arc(x+8+Math.sin(t*1.3+k+i)*1.2*u,8-u*9,1.1+u*1.6,0,7);g.fill()}}}
  else if(kind==='herbst'){const sw=Math.sin(t*.8)*2.5;kite(g,22+sw,42+Math.sin(t*1.1)*1.5,11,56,'#e8607a');kite(g,34-sw,58+Math.sin(t*.9+1)*1.5,17,60,'#4fa0c8')}
  else{for(const[x,y,c]of[[44,6,'#e8607a'],[47,3,'#e8c240'],[49,7,'#4fa0c8']]){const bx=x+Math.sin(t*.9+x)*1.2,by=y+Math.sin(t*1.2+x)*.8;g.strokeStyle='rgba(60,60,60,.5)';g.lineWidth=.2;g.beginPath();g.moveTo(45,17);g.lineTo(bx,by+1.2);g.stroke();cr2(g,bx,by,1.2,1.5,c)}
    for(let k=0;k<4;k++){const u=((t*.18+k*.27)%1);g.strokeStyle='rgba(140,200,255,'+(.85*(1-u))+')';g.lineWidth=.25;g.beginPath();g.arc(20+k*3+u*8,44-u*16+Math.sin(t+k)*1.2,1+k%2*.5,0,7);g.stroke()}}
  g.restore()}
function light(g,kind,k){if(k<=.02)return;g.save();g.translate(-FW/2,-FH/2);g.globalAlpha=k;
  if(kind==='winter'){glow(g,52,44,30,'rgba(255,214,130,.55)');for(let i=0;i<4;i++)glow(g,19+i*22,14,14,'rgba(255,200,110,.45)');glow(g,FW-24,60,14,'rgba(190,230,255,.3)');glow(g,19,66,9,'rgba(255,220,130,.5)')}
  else if(kind==='herbst'){for(let i=0;i<3;i++)glow(g,21+i*24,14,13,'rgba(255,190,90,.4)');for(let q=0;q<3;q++)glow(g,12+q*5,39,7,'rgba(255,170,60,.6)');glow(g,52,44,20,'rgba(255,190,90,.3)')}
  else{for(let q=0;q<10;q++)glow(g,FW-50+q*5.2,4+Math.sin(q*.7)*2,6,'rgba(255,200,100,.5)');glow(g,FW-26,14,22,'rgba(255,210,120,.3)');glow(g,28,22,10,'rgba(255,200,100,.35)')}
  g.restore()}
function full(g,kind,sea,t){const cv=bake(kind,sea);g.drawImage(cv,-FW/2-FM,-FH/2-FM,cv.width/FS,cv.height/FS);dyn(g,kind,t||0)}
return{size:[FW,FH],S:FS,M:FM,bake,dyn,light,full}})();
