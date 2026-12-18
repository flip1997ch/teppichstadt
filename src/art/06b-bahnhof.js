// ---------- Bahnhof (S1-S4): parallel zur Bahnlinie, Bahnsteige neben/zwischen den Gleisen ----------
// Lokal: x entlang der Gleise, -y Strassenseite (Vorplatz, Gebäude), Hauptgleis bei y=h/2+10 (das Spiel zeichnet es selbst).
// Weitere Gleise (S3/S4) sind Nebengleise im Bild, Züge halten am Hauptgleis. Bahnsteige liegen zwischen den Gleisen.
function perron(g,x,y,w,h,a,edgeTop,edgeBot){shadowRect(g,x,y,w,h,a,2.5,1);g.fillStyle='#b9b6ae';g.fillRect(x,y,w,h);
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y,w,1);g.fillStyle='#e8c240';if(edgeTop)g.fillRect(x,y,w,1.1);if(edgeBot)g.fillRect(x,y+h-1.1,w,1.1);
  g.strokeStyle='rgba(0,0,0,.08)';g.lineWidth=.5;for(let k=x+8;k<x+w;k+=8){g.beginPath();g.moveTo(k,y);g.lineTo(k,y+h);g.stroke()}}
function sideTrack(g,x0,x1,y){g.fillStyle=darken(PAL.ballast,.12);g.fillRect(x0,y-6.8,x1-x0,13.6);g.fillStyle=PAL.ballast;g.fillRect(x0,y-6.3,x1-x0,12.6);trackTop(g,[[x0,y],[x1,y]])}
// Weiche: S-Kurve von (x0,y0) nach (x1,y1), Anfang und Ende laufen waagrecht; am Abzweig ein Weichenantrieb
function link(g,x0,y0,x1,y1){const P=[];for(let k=0;k<=16;k++){const t=k/16;P.push([x0+(x1-x0)*t,y0+(y1-y0)*(3*t*t-2*t*t*t)])}
  g.save();g.lineJoin='round';g.lineCap='butt';polyline(g,P);g.strokeStyle=darken(PAL.ballast,.12);g.lineWidth=13.6;g.stroke();polyline(g,P);g.strokeStyle=PAL.ballast;g.lineWidth=12.6;g.stroke();g.restore();
  trackTop(g,P);const sx=x0<x1?1:-1;box(g,x0+sx*3-1,y0+(y1>y0?7:-8),2.4,2,'#3d74c8',0,1)}
function sideLinks(g,x,ys,yt,len){for(const sg of[-1,1])link(g,sg*x,ys,sg*(x+len),yt)}
function roofOn(g,x,y,w,h,a,col='#8d9196'){gable(g,x,y,w,h,col,a,'x',2.5);g.fillStyle='rgba(60,60,60,.5)';for(let k=x+4;k<x+w;k+=14){g.fillRect(k-.5,y+h,1.2,1.2);g.fillRect(k-.5,y-1.2,1.2,1.2)}}
function stairs(g,x,y,w,h){g.fillStyle='#4a4f55';g.fillRect(x,y,w,h);g.strokeStyle='#9aa0a6';g.lineWidth=.5;for(let k=y+1.2;k<y+h;k+=1.6){g.beginPath();g.moveTo(x,k);g.lineTo(x+w,k);g.stroke()}g.strokeStyle='#c8553d';g.lineWidth=.8;g.strokeRect(x-.4,y-.4,w+.8,h+.8)}
function forecourt(g,x,y,w,h){g.fillStyle='#d3c9b4';rr(g,x,y,w,h,3);g.fill();stitch(g,x+1.5,y+1.5,w-3,h-3,2)}
function underline(g,x,y0,y1){g.save();g.setLineDash([2,2.5]);g.strokeStyle='rgba(40,45,50,.35)';g.lineWidth=1.4;g.beginPath();g.moveTo(x,y0);g.lineTo(x,y1);g.stroke();g.restore()}
function stCar(g,x,y,col,a){g.save();g.translate(x,y);g.rotate(Math.PI/2);vehicle(g,'car',{col,a:a+Math.PI/2});g.restore()}
Object.assign(VAR,{
 S1:[r=>({w:44,h:22,chim:[],draw:(g,a)=>{forecourt(g,-22,-11,44,12);
   perron(g,-22,2,44,10.5,a,false,true);roofOn(g,-9,3.5,18,5,a,'#7a5230');bench(g,-17,8,a);bench(g,12,8,a);
   box(g,16,3.5,3,2,'#3d74c8',a,1.5);box(g,-20,-6,6,3,'#3d74c8',a,1.5);bench(g,-4,-6,a);circ(g,15,-5,2.2,'#6f9a4a');
   person(g,'#c8553d',-3,6);person(g,'#3a3f44',5,9)}})],
 S2:[r=>({w:56,h:32,chim:[[-12,-12]],draw:(g,a)=>{forecourt(g,-28,-16,56,22);
   gable(g,-22,-14,28,13,'#a8543f',a,'x',3.5);chimneyDraw(g,-14,-10,a);clock(g,-8,-6.5,a);dormer(g,-16,-9,'#a8543f',a);
   flatRoof(g,8,-12,16,9,'#c7bba2',a,3);stCar(g,16,3,'#e8c240',a);stCar(g,-24,2,'#efeae0',a);bench(g,10,-1,a);
   perron(g,-28,5,56,11.5,a,false,true);roofOn(g,-20,7,40,6.5,a);
   bench(g,-6,11,a);bench(g,8,11,a);person(g,'#3a3f44',-12,12.5);person(g,'#c8553d',2,13)}})],
 S3:[r=>({w:76,h:52,chim:[],draw:(g,a)=>{forecourt(g,-38,-26,76,24);
   gable(g,-30,-26,60,15,'#7a5a4a',a,'x',4);clock(g,0,-18.5,a);for(const x of[-20,20])dormer(g,x,-21,'#7a5a4a',a);
   stCar(g,-34,-6,'#e8c240',a);stCar(g,-30,-6,'#efeae0',a);stCar(g,32,-6,'#3d74c8',a);
   perron(g,-38,-2,76,9,a,false,true);roofOn(g,-30,0,60,5.5,a);
   sideTrack(g,-42,42,13.5);sideLinks(g,42,13.5,36,32);
   perron(g,-38,20,76,8,a,true,true);roofOn(g,-30,22,60,4.5,a);
   stairs(g,-16,0,5,5);stairs(g,16,0,5,5);stairs(g,-16,22,5,4.5);stairs(g,16,22,5,4.5);underline(g,-13.5,5,22);underline(g,18.5,5,22);
   bench(g,-4,5,a);bench(g,6,24,a);person(g,'#c8553d',-24,3);person(g,'#3a3f44',24,25)}})],
 S4:[r=>({w:104,h:76,chim:[],draw:(g,a)=>{forecourt(g,-52,-38,104,26);
   barrel(g,-46,-37,92,20,'#9fc4d8',a,true,6);hip(g,-14,-38,28,17,'#6b7a86',a,5);hip(g,-6,-41,12,12,'#4f9c8f',a,0);clock(g,0,-31,a);for(const x of[-34,-24,24,34])dormer(g,x,-30,'#6b7a86',a);
   for(const x of[-44,-38,38,44])stCar(g,x,-13,x<0?'#e8c240':'#efeae0',a);
   perron(g,-50,-10,100,8,a,false,true);roofOn(g,-42,-8,84,4.5,a);
   sideTrack(g,-46,46,3);sideLinks(g,46,3,26,16);
   perron(g,-50,10.5,100,9,a,true,true);roofOn(g,-42,12,84,5.5,a);
   sideTrack(g,-62,62,26);sideLinks(g,62,26,48,30);
   perron(g,-50,33,100,6.5,a,true,true);roofOn(g,-42,34,84,3.5,a);
   for(const x of[-30,0,30]){stairs(g,x-2.5,-8,5,4.5);stairs(g,x-2.5,12,5,5);stairs(g,x-2.5,34,5,3.5);underline(g,x,-3.5,12);underline(g,x,17,34)}
   bench(g,-14,-5,a);bench(g,14,-5,a);person(g,'#c8553d',-40,-6);person(g,'#3a3f44',40,15);person(g,'#3d6a8a',12,16)}})],
});
