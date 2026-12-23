/* ================= Feuerwehr (FW1-5) und Polizei (PO1-5), Entwurf 23.12. =================
   ART.wache(g,'FW'|'PO'|'KH',stufe 1-5,seed,a,{t,fahrzeuge:true})  um Ursprung, Front (Ausfahrt) -y.
   Masse FW: 44x38, 62x46, 80x56, 100x70, 124x92. PO: 40x34, 56x40, 72x50, 92x62, 116x84 (Hof/Vorplatz inklusive). */
/* Bewegte Teile (Fahne, Blaulicht, Funkmast-Ringe, Lüfter, Brunnen): Im Spiel wird das Gebäude ohne sie gebacken (WSTAT, o.dyn===false),
   ART.wacheDyn(typ,stufe) liefert ihre Plätze, ART.wacheAnim zeichnet sie pro Bild. In der Vorschau (o.dyn nicht false) laufen sie mit o.t. */
let WSTAT=false,WCOL=null;const WDC={};
const WSIZE={KH:[[44,38],[64,48],[84,58],[104,72],[128,94]],FW:[[44,38],[62,46],[80,56],[100,70],[124,92]],PO:[[40,34],[56,40],[100,50],[92,62],[116,84]]};
function wacheSize(typ,st){return WSIZE[typ][st-1].slice()}
function flach(g,x,y,w,h,col,a,d){flatRoof(g,x,y,w,h,col,a,d);if(w>10&&h>10)stitch(g,x+2.8,y+2.8,w-5.6,h-5.6,1.5,'rgba(70,85,95,.5)')}
function kasten(g,x,y,w,h,col,a,d){box(g,x,y,w,h,col,a,d);if(w>10&&h>10)stitch(g,x+2.4,y+2.4,w-4.8,h-4.8,1.5,'rgba(70,85,95,.5)')}
function pyramid(g,x,y,w,h,col,a){shadowRect(g,x,y,w,h,a,3.5,0);const cx=x+w/2,cy=y+h/2;
  [[[x,y],[x+w,y],[cx,cy],0,-1],[[x+w,y],[x+w,y+h],[cx,cy],1,0],[[x+w,y+h],[x,y+h],[cx,cy],0,1],[[x,y+h],[x,y],[cx,cy],-1,0]].forEach(f=>{
    g.fillStyle=lit(col,f[3],f[4],a,1.3);poly(g,[f[0],f[1],f[2]]);g.fill()});
  g.strokeStyle=darken(col,.35);g.lineWidth=.8;g.strokeRect(x+.4,y+.4,w-.8,h-.8);circ(g,cx,cy,.9,lighten(col,.5))}
function tor(g,x,y,w,pol){const c1=pol?'#e8ecf2':'#f2efe6',c2=pol?'#3f6aa8':'#c8453a';g.fillStyle='#3a3f45';g.fillRect(x,y-3,w,3.6);
  for(let k=0;k<w-.5;k+=1.6){g.fillStyle=(k/1.6|0)%2?c2:c1;g.fillRect(x+k,y-3,Math.min(1.6,w-k),1.1)}g.fillStyle='rgba(255,255,255,.16)';for(let k=1.4;k<2.6;k+=.9)g.fillRect(x+.5,y-3+k+.9,w-1,.35)}
function fenster(g,x,y,w,h,col='#bcd7e6'){g.fillStyle='#4a4f55';g.fillRect(x-.4,y-.4,w+.8,h+.8);g.fillStyle=col;g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,y,w,h*.35)}
function schild(g,x,y,w,pol){shadowRect(g,x,y,w,3.2,0,1,.6);g.fillStyle=pol?'#2f5fae':'#c8453a';rr(g,x,y,w,3.2,.8);g.fill();g.fillStyle='#f6f2e4';
  for(let k=1.2;k<w-1.2;k+=1.9)g.fillRect(x+k,y+1.1,1,1)}
function hydrant(g,x,y){circ(g,x,y,1.5,PAL.shadow);circ(g,x-.2,y-.2,1.2,'#d8453a');circ(g,x-.5,y-.5,.5,'#f2a89f')}
function fahnePfahl(g,x,y,a){shadowRect(g,x-.5,y-.5,1,9,a,2,.3);circ(g,x,y,1.2,'#8d969e')}
function fahneTuch(g,x,y,col,t){const N=6,top=[],bot=[];for(let k=0;k<=N;k++){const f=k/N,w=Math.sin(t*4.5-f*5.5)*(.3+1.5*f)*(1+.3*Math.sin(t*1.3));top.push([x+f*7.2*(1-.06*Math.abs(w)),y+.3+f*.9+w]);bot.push([x+f*7.2*(1-.06*Math.abs(w)),y+3.3+f*.4+w])}
  g.fillStyle=col;poly(g,[...top,...bot.reverse()]);g.fill();g.strokeStyle=darken(col,.3);g.lineWidth=.35;poly(g,[...top]);g.stroke()}
function fahne(g,x,y,col,a,t=0){fahnePfahl(g,x,y,a);if(WSTAT){WCOL&&WCOL.push({k:'f',x,y,col});fahneTuch(g,x,y,col,0.9);return}fahneTuch(g,x,y,col,t)}  // gebacken: ruhiges Tuch, die Bewegung zeichnet die Animation darüber
function blau(g,x,y,r,on){if(WSTAT){WCOL&&WCOL.push({k:'b',x,y,r});beacon(g,x,y,r,false);return}beacon(g,x,y,r,on)}
function platte(g,w,h,r=6){g.fillStyle='#cbc3ae';rr(g,-w/2,-h/2,w,h,r);g.fill();stitch(g,-w/2+1.5,-h/2+1.5,w-3,h-3,r-1)}
function warn(g,x,y,w,h){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#f4f1e8';g.fillRect(x,y,w,h);g.fillStyle='#c8453a';for(let k=-h;k<w;k+=3){poly(g,[[x+k,y+h],[x+k+1.5,y+h],[x+k+1.5+h,y],[x+k+h,y]]);g.fill()}g.restore()}
function kegel(g,x,y){circ(g,x+.4,y+.4,1.1,PAL.shadow);circ(g,x,y,1,'#e8742a');circ(g,x,y,.45,'#f6f2e4')}
function auto(g,typ,x,y,rot,o={}){g.save();g.translate(x,y);g.rotate(rot);vehicle(g,typ,{...o,a:rot});g.restore()}
function hund(g,x,y,rot,t,fleck){g.save();g.translate(x,y);g.rotate(rot);g.scale(.75,.75);animal(g,'dog',{a:rot,t,col:fleck?'#f2efe8':'#8a6a4a',seed:3});g.restore()}

function antStat(g,x,y){g.save();g.translate(x,y);
  g.strokeStyle='rgba(30,40,20,.28)';g.lineWidth=2.2;g.beginPath();g.moveTo(0,0);g.lineTo(11,11);g.stroke();   // langer Schatten
  g.strokeStyle='rgba(235,235,235,.8)';g.lineWidth=.5;[[-11,-11],[11,-11],[11,11],[-11,11]].forEach(([dx,dy])=>{g.beginPath();g.moveTo(0,0);g.lineTo(dx,dy);g.stroke();circ(g,dx,dy,.9,'#8d969e')}); // Abspannseile
  g.fillStyle='#f4f1e8';g.fillRect(-3.5,-3.5,7,7);g.strokeStyle='#c8453a';g.lineWidth=1.1;g.strokeRect(-3.5,-3.5,7,7);g.beginPath();g.moveTo(-3.5,-3.5);g.lineTo(3.5,3.5);g.moveTo(3.5,-3.5);g.lineTo(-3.5,3.5);g.stroke();
  g.strokeStyle='#8d969e';g.lineWidth=.8;g.strokeRect(-1.6,-1.6,3.2,3.2);
  circ(g,3.6,-3.6,2.4,PAL.shadow);circ(g,3,-4,2.3,'#f4f1e8');circ(g,3,-4,1,'#8d969e');   // Richtfunk-Schüssel
  g.restore()}
function antDyn(g,x,y,t,rings=true){g.save();g.translate(x,y);circ(g,0,0,1.5,Math.floor(t*2)%2?'#ff5a4a':'#a83a2a');
  if(rings)for(let k=0;k<3;k++){const p=(t*.7+k/3)%1;g.strokeStyle=`rgba(79,154,223,${.7*(1-p)})`;g.lineWidth=.9;g.beginPath();g.arc(0,0,3+p*10,0,7);g.stroke()}
  g.restore()}
function antenne(g,x,y,t){antStat(g,x,y);if(WSTAT){WCOL&&WCOL.push({k:'a',x,y});circ(g,x,y,1.5,'#a83a2a');return}antDyn(g,x,y,t)}
function wacheFW(g,st,a,o){const t=o.t||0,R='#b8443a',W='#ece3cf';
  if(st===1){platte(g,44,38);
    g.fillStyle=W;rr(g,-16,-14,32,26,3);g.fill();stitch(g,-14.8,-12.8,29.6,23.6,2.5);gable(g,-15,-13,30,24,R,a,'x',4);tor(g,-8,-13,16,0);
    hydrant(g,19,-11);pyramid(g,9,-3,7,7,'#9a3a30',a);fahne(g,-18,6,'#c8453a',a,t);
    if(o.fahrzeuge!==false)auto(g,'fire',0,-24.5,-Math.PI/2,{t,col:R});return}
  if(st===2){platte(g,62,46);
    g.fillStyle=W;rr(g,-25,-17,50,32,3);g.fill();stitch(g,-23.8,-15.8,47.6,29.6,2.5);gable(g,-24,-16,38,30,R,a,'x',4);tor(g,-21,-16,13);tor(g,-6,-16,13);
    box(g,15,-16,9,9,W,a,3);pyramid(g,14,-17,11,11,'#9a3a30',a);fenster(g,17,-3,5,3);fahne(g,-26,-1,'#c8453a',a,t);
    for(let i=0;i<3;i++)kegel(g,-14+i*5,5);hydrant(g,27,-15);hydrant(g,-27,10);
    if(o.fahrzeuge!==false)auto(g,'fire',-13,-29.5,-Math.PI/2,{t,col:R});return}
  if(st===3){platte(g,80,56);
    g.fillStyle=W;rr(g,-33,-21,66,42,3);g.fill();stitch(g,-31.8,-19.8,63.6,39.6,2.5);gable(g,-32,-20,46,28,R,a,'x',4);tor(g,-29,-20,13);tor(g,-14,-20,13);tor(g,1,-20,13);
    // Schlauchturm mit Trockenschlauch
    box(g,16,-20,10,10,W,a,3);pyramid(g,15,-21,12,12,'#9a3a30',a);box(g,-32,10,26,10,'#d9d1bd',a,2);warn(g,-31,12,24,2);
    // Übungshof hinten: Kletterwand, Leiter, Kegel
    g.fillStyle='#a8a08c';rr(g,16,-6,16,24,2);g.fill();box(g,18,-2,12,4,'#8a4a32',a,2);g.strokeStyle='#e8c240';g.lineWidth=.8;g.strokeRect(18.5,-1.5,11,3);
    for(let i=0;i<4;i++)kegel(g,19+i*3,10);
    fahne(g,-35,-4,'#c8453a',a,t);hydrant(g,34,-18);
    if(o.fahrzeuge!==false){auto(g,'fire',-22,-33.5,-Math.PI/2,{t,col:R});auto(g,'fire',-7,-33.5,-Math.PI/2,{t,kind:'ladder',col:R})}return}
  if(st===4){platte(g,100,70);
    g.fillStyle=W;rr(g,-42,-27,84,54,4);g.fill();stitch(g,-40.8,-25.8,81.6,51.6,3.5);gable(g,-41,-26,60,34,R,a,'x',4.5);
    for(let i=0;i<4;i++)tor(g,-38+i*14.5,-26,13);
    // Turm mit Sirene und Schriftzug, Verwaltung mit Flachdach
    box(g,21,-26,12,12,W,a,3.5);pyramid(g,20,-27,14,14,'#9a3a30',a);circ(g,27,-20,1.6,'#e8c240');
    flach(g,22,-9,19,34,'#cfc4aa',a,3);fenster(g,24,-5,3,4);fenster(g,24,3,3,4);fenster(g,24,11,3,4);schild(g,-8,-30.5,16,0);
    // Übungsturm hinten
    box(g,-40,12,26,13,'#d9d1bd',a,2.5);warn(g,-39,14,24,2);box(g,-18,10,8,15,'#8a4a32',a,3);for(let k=0;k<4;k++){g.fillStyle='#e8c240';g.fillRect(-17.4,12+k*3,6.8,.7)}
    for(let i=0;i<5;i++)kegel(g,-5+i*3.2,18);fahne(g,-44,-8,'#c8453a',a,t);hydrant(g,45,-24);hydrant(g,-45,-24);
    if(o.fahrzeuge!==false){auto(g,'fire',-31,-37,-Math.PI/2,{t,col:R});auto(g,'fire',-16.5,-37,-Math.PI/2,{t,kind:'ladder',col:R});auto(g,'truck',-2,-37,-Math.PI/2,{col:R});auto(g,'ambulance',12.5,-37,-Math.PI/2,{t})}return}
  platte(g,124,92);
  g.fillStyle=W;rr(g,-54,-33,90,60,4);g.fill();stitch(g,-52.8,-31.8,87.6,57.6,3.5);gable(g,-53,-32,66,38,R,a,'x',5);
  for(let i=0;i<5;i++)tor(g,-50+i*13,-32,11.5);
  box(g,15,-32,12,12,W,a,3.5);pyramid(g,14,-33,14,14,'#9a3a30',a);circ(g,21,-26,1.6,'#e8c240');
  flach(g,16,-14,19,40,'#cfc4aa',a,3);fenster(g,18,-10,3,4);fenster(g,18,-2,3,4);fenster(g,18,6,3,4);fenster(g,18,14,3,4);schild(g,-14,-36.5,20,0);
  // Hubschrauber-Landeplatz auf Vorbau und Rettungshelikopter
  g.save();g.translate(-28,33);helipad(g,12);heli(g,{model:'rescue',alt:0,a:-.5,t});g.restore();
  // Übungsturm, Hydranten
  box(g,-4,10,9,16,'#8a4a32',a,3.2);for(let k=0;k<5;k++){g.fillStyle='#e8c240';g.fillRect(-3.4,12+k*3,7.8,.7)}for(let i=0;i<4;i++)kegel(g,8+i*3,22);
  // Löschboot-Steg am Wasser (rechts)
  g.fillStyle='#5f9fc4';rr(g,38,-4,22,40,5);g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1;g.setLineDash([3,3]);rr(g,38.5,-3.5,21,39,5);g.stroke();g.setLineDash([]);
  g.fillStyle='#9a6b3f';g.fillRect(34,6,16,5);g.fillStyle='#7a5230';for(let k=0;k<16;k+=3)g.fillRect(34+k,6,.6,5);
  g.save();g.translate(49,16);g.rotate(Math.PI/2);g.scale(.75,.75);auto(g,'boat',0,0,0,{col:'#c8453a',t,wake:false});g.restore();
  fahne(g,-56,-10,'#c8453a',a,t);fahne(g,-56,4,'#3f6aa8',a,t);hydrant(g,38,-30);hydrant(g,-57,-30);
  if(o.fahrzeuge!==false){auto(g,'fire',-47,-43,-Math.PI/2,{t,col:R});auto(g,'fire',-34,-43,-Math.PI/2,{t,kind:'ladder',col:R});auto(g,'truck',-21,-43,-Math.PI/2,{col:R});auto(g,'fire',-8,-43,-Math.PI/2,{t,col:R});auto(g,'ambulance',5,-43,-Math.PI/2,{t})}}

function wachePO(g,st,a,o){const t=o.t||0,B='#3f6aa8',W='#e9ecf0';
  if(st===1){platte(g,40,34);
    g.fillStyle=W;rr(g,-12,-10,24,20,3);g.fill();stitch(g,-10.8,-8.8,21.6,17.6,2.5);gable(g,-11,-9,22,18,B,a,'x',3.5);
    box(g,-2,-14,4,4,'#2f5fae',a,1.5);blau(g,0,-12,1.1,Math.floor(t*2)%2===0);fenster(g,-8,-9.2,4,1.6);fenster(g,4,-9.2,4,1.6);
    chimneyDraw(g,6,2,a);fahne(g,-16,6,'#3f6aa8',a,t);
    if(o.fahrzeuge!==false){auto(g,'bike',-7,-18,-Math.PI/2,{col:'#3f6aa8',t,helmet:true});auto(g,'police',9,-18,-Math.PI/2,{t})}return}
  if(st===2){platte(g,56,40);
    g.fillStyle=W;rr(g,-22,-13,44,28,3);g.fill();stitch(g,-20.8,-11.8,41.6,25.6,2.5);gable(g,-21,-12,28,26,B,a,'x',3.5);
    flach(g,8,-8,13,22,'#cfd3da',a,3);for(let k=0;k<3;k++){g.fillStyle='#2a2f36';g.fillRect(10+k*3.5,-6,.9,5)}   // Zellentrakt mit Gitter
    tor(g,-14,-12,12,1);box(g,-2,-16,4,4,'#2f5fae',a,1.5);blau(g,0,-14,1.1,Math.floor(t*2)%2===0);chimneyDraw(g,-14,6,a);
    fahne(g,-25,6,'#3f6aa8',a,t);kegel(g,18,-16);kegel(g,22,-16);
    if(o.fahrzeuge!==false){auto(g,'police',-8,-22,-Math.PI/2,{t});auto(g,'bike',6,-22,-Math.PI/2,{col:'#2a2f36',t,helmet:true})}return}
  if(st===3){platte(g,100,50);
    g.fillStyle=W;rr(g,-29,-17,58,36,3);g.fill();stitch(g,-27.8,-15.8,55.6,33.6,2.5);flach(g,-28,-16,38,34,'#cfd3da',a,4);
    for(let k=0;k<6;k++)fenster(g,-24+k*5.4,-12,3.4,2.4);tor(g,-24,-16,14,1);tor(g,-8,-16,14,1);box(g,-9,-8,18,4,'#2f5fae',a,1.5);
    gable(g,12,-16,16,34,B,a,'y',3.5);blau(g,20,-18,1.2,Math.floor(t*2)%2===0);schild(g,-14,-21.5,14,1);
    // Hundestaffel-Zwinger mit Zaun
    g.fillStyle='#a9a48a';rr(g,32,-8,18,30,2);g.fill();fence(g,[[32,-8],[50,-8],[50,22],[32,22]],true);box(g,34,-6,6,5,'#9a6b3f',a,1.5);box(g,42,-6,6,5,'#9a6b3f',a,1.5);
    hund(g,43,12,.5,t);hund(g,37,17,3.2,t+1);fahne(g,-33,6,'#3f6aa8',a,t);
    if(o.fahrzeuge!==false){auto(g,'police',-17,-27,-Math.PI/2,{t});auto(g,'van',-2,-27,-Math.PI/2,{col:'#e9ecf0'})}return}
  if(st===4){platte(g,92,62);
    g.fillStyle=W;rr(g,-38,-23,76,46,4);g.fill();stitch(g,-36.8,-21.8,73.6,43.6,3.5);flach(g,-37,-22,50,44,'#cfd3da',a,4.5);
    for(let k=0;k<8;k++)fenster(g,-33+k*5.4,-18,3.6,2.6);for(let k=0;k<8;k++)fenster(g,-33+k*5.4,12,3.6,2.6);
    tor(g,-32,-22,14,1);tor(g,-16,-22,14,1);kasten(g,-7,-12,14,18,'#e8ecf2',a,2);g.strokeStyle='#8d969e';g.lineWidth=.6;g.strokeRect(-6.5,-11.5,13,17);
    gable(g,16,-22,21,44,B,a,'y',4);schild(g,-12,-27,20,1);
    // Funkmast der Leitstelle mit Ringen, die senden
    antenne(g,26,0,t);
    // Parkplatz hinten
    g.fillStyle='#8f9397';rr(g,-37,25,70,7,1.5);g.fill();for(let k=0;k<9;k++){g.fillStyle='#f2efe6';g.fillRect(-35+k*7.5,26,.6,5)}
    fahne(g,-42,-4,'#3f6aa8',a,t);fahne(g,-42,6,'#c8a83a',a,t);
    if(o.fahrzeuge!==false){auto(g,'police',-26,-32,-Math.PI/2,{t});auto(g,'police',-12,-32,-Math.PI/2,{t:t+.5});auto(g,'bus',8,-32,-Math.PI/2,{col:'#3f6aa8'})}return}
  platte(g,124,84);
  g.fillStyle=W;rr(g,-50,-30,70,52,4);g.fill();stitch(g,-48.8,-28.8,67.6,49.6,3.5);flach(g,-49,-29,50,48,'#cfd3da',a,5);
  for(let k=0;k<8;k++)fenster(g,-45+k*5.4,-25,3.6,2.6);for(let k=0;k<8;k++)fenster(g,-45+k*5.4,12,3.6,2.6);
  tor(g,-44,-29,14,1);tor(g,-28,-29,14,1);kasten(g,-19,-17,14,22,'#e8ecf2',a,2);gable(g,4,-29,15,48,B,a,'y',4);schild(g,-26,-34,24,1);blau(g,-12,-36,1.4,Math.floor(t*2)%2===0);
  antenne(g,12,0,t);
  // Hubschrauber (Streifenhelikopter), Reiterstaffel mit Koppel, Boot
  g.save();g.translate(44,-8);helipad(g,12);heli(g,{model:'police',alt:0,a:2.7,t});g.restore();
  g.fillStyle='#8aa85a';rr(g,26,8,28,26,4);g.fill();fence(g,[[26,8],[54,8],[54,34],[26,34]],true);box(g,28,10,10,7,'#9a6b3f',a,2);gable(g,28,10,10,7,'#7a5230',a,'x',2);
  g.save();g.translate(44,22);g.scale(.8,.8);animal(g,'horse',{a:.4,t,saddle:true,seed:5});g.restore();g.save();g.translate(36,28);g.scale(.8,.8);animal(g,'horse',{a:2.8,t:t+1,seed:8});g.restore();
  g.fillStyle='#5f9fc4';rr(g,-61,26,30,15,5);g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1;g.setLineDash([3,3]);rr(g,-60.5,26.5,29,14,5);g.stroke();g.setLineDash([]);
  g.fillStyle='#9a6b3f';g.fillRect(-34,31,6,3.5);g.save();g.translate(-46,33.5);g.scale(.8,.8);auto(g,'boat',0,0,0,{col:'#3f6aa8',t,wake:false});g.restore();
  fahne(g,-54,-12,'#3f6aa8',a,t);fahne(g,-54,2,'#c8a83a',a,t);
  if(o.fahrzeuge!==false){auto(g,'police',-40,-40,-Math.PI/2,{t});auto(g,'police',-26,-40,-Math.PI/2,{t:t+.5});auto(g,'van',-12,-40,-Math.PI/2,{col:'#e9ecf0'});auto(g,'bus',4,-40,-Math.PI/2,{col:'#3f6aa8'})}}


function kreuz(g,x,y,r){g.fillStyle='#f6f4ee';rr(g,x-r,y-r,2*r,2*r,r*.3);g.fill();g.fillStyle='#d8453a';g.fillRect(x-r*.28,y-r*.8,r*.56,r*1.6);g.fillRect(x-r*.8,y-r*.28,r*1.6,r*.56)}
function vordach(g,x,y,w,a){box(g,x,y,w,6,'#e9ecf0',a,2.5);g.fillStyle='#d8453a';g.fillRect(x,y,w,1.3);g.fillStyle='#3a3f45';for(let k=2;k<w-1;k+=5)g.fillRect(x+k,y+4.2,.8,1.8)}
function baum(g,x,y,r,sd,a){g.save();g.translate(x,y);tree(g,r,sd,a);g.restore()}
function leute(g,x,y,age,seed,o={}){g.save();g.translate(x,y);g.scale(o.s||1,o.s||1);human(g,{age,seed,pose:o.pose||'stand',aid:o.aid,a:o.rot||0,t:o.t||0});g.restore()}
function pfleger(g,x,y,rot,seed,t,aid,age='senior'){// Pflegerin schiebt jemanden, beide gehen mit
  leute(g,x,y,age,seed+3,{aid,rot,pose:'walk',t});leute(g,x-Math.cos(rot)*5.2,y-Math.sin(rot)*5.2,'adult',seed,{rot,pose:'walk',t,s:1})}
function solar(g,x,y,w,h,a){shadowRect(g,x,y,w,h,a,1.4,.5);g.fillStyle='#2f4a72';g.fillRect(x,y,w,h);g.strokeStyle='#7f9cc4';g.lineWidth=.45;
  for(let k=0;k<=w;k+=w/Math.max(2,Math.round(w/4.2))){g.beginPath();g.moveTo(x+k,y);g.lineTo(x+k,y+h);g.stroke()}for(let k=0;k<=h;k+=h/Math.max(1,Math.round(h/4.2))){g.beginPath();g.moveTo(x,y+k);g.lineTo(x+w,y+k);g.stroke()}
  g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x,y,w,h*.3)}
function klimaLuefter(g,x,y,t){g.save();g.translate(x,y);g.rotate(t*6);g.fillStyle='#e9eeee';for(let k=0;k<3;k++){g.rotate(2.094);g.fillRect(0,-.4,2,.8)}g.restore()}
function klima(g,x,y,a,t){box(g,x-3.2,y-3.2,6.4,6.4,'#cdd3d4',a,1.6);circ(g,x,y,2.2,'#7d868a');if(WSTAT){WCOL&&WCOL.push({k:'k',x,y});klimaLuefter(g,x,y,0);return}klimaLuefter(g,x,y,t)}
function schirm(g,x,y,col,a){shadowCirc(g,x,y,4.6,a,2.4);circ(g,x,y,4.4,col);for(let k=0;k<8;k++){g.fillStyle=k%2?'#f6f2e4':col;g.beginPath();g.moveTo(x,y);g.arc(x,y,4.4,k*.785,(k+1)*.785);g.fill()}circ(g,x,y,.7,'#6b4a2a')}
function beet(g,x,y,w,h,sd){g.fillStyle='#6f9a48';rr(g,x,y,w,h,Math.min(w,h)/2.2);g.fill();g.save();g.translate(x,y);flowers(g,w,h,sd,w*h/9);g.restore()}
function spielplatz(g,x,y,a,t){g.fillStyle='#e0cf9c';rr(g,x,y,18,12,3);g.fill();stitch(g,x+1,y+1,16,10,2);   // Sandkasten-Platz
  box(g,x+2,y+2,6,5,'#c9a060',a,1.2);circ(g,x+5,y+4.5,1.2,'#e8c240');                                       // Sandkasten mit Eimer
  g.strokeStyle='#8a4a32';g.lineWidth=.9;g.beginPath();g.moveTo(x+11,y+2);g.lineTo(x+11,y+10);g.moveTo(x+16,y+2);g.lineTo(x+16,y+10);g.moveTo(x+11,y+6);g.lineTo(x+16,y+6);g.stroke(); // Schaukel
  const sw=Math.sin(t*2.2)*1.6;circ(g,x+13.5+sw*.3,y+6+sw,1.1,'#d8453a');
  leute(g,x+6,y+9,'kid',77,{s:.9,pose:'stand',t})}
function brunnenWelle(g,cx,cy,t){for(let k=0;k<2;k++){const p=(t*.6+k*.5)%1;g.strokeStyle=`rgba(255,255,255,${.8*(1-p)})`;g.lineWidth=.6;g.beginPath();g.arc(cx,cy,.8+p*3,0,7);g.stroke()}circ(g,cx,cy,.9,'#e9f4fa')}
function innenhof(g,x,y,w,h,a,t,sd,brunnen){g.fillStyle=darken('#cfd4d4',.15);g.fillRect(x-1.2,y-1.2,w+2.4,h+2.4);g.fillStyle='#7fb069';g.fillRect(x,y,w,h);
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);flowers(g,w,h,sd,w*h/22);
  g.fillStyle='#e4d8b4';g.fillRect(w/2-1.8,0,3.6,h);g.fillRect(0,h/2-1.8,w,3.6);g.restore();
  if(brunnen){const cx=x+w/2,cy=y+h/2;circ(g,cx,cy,5,'#b9b3a4');circ(g,cx,cy,4,'#82b9d6');if(WSTAT){WCOL&&WCOL.push({k:'w',x:cx,y:cy});circ(g,cx,cy,.9,'#e9f4fa')}else brunnenWelle(g,cx,cy,t)}
  // Hof liegt tief im Gebäude: Schatten der Wände fällt auf den Boden (Licht oben links), Fensterreihen an den Innenwänden
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='rgba(20,30,25,.34)';g.fillRect(x,y,w,5);g.fillStyle='rgba(20,30,25,.26)';g.fillRect(x,y,4,h);
  g.fillStyle='rgba(20,30,25,.12)';g.fillRect(x,y+5,w,2.5);g.fillRect(x+4,y,2.5,h);g.restore();
  g.fillStyle='#f4f1e8';g.fillRect(x-1.2,y+h,w+2.4,.9);g.fillRect(x+w,y-1.2,.9,h+2.4);       // helle Mauerkante unten/rechts
  g.strokeStyle='#5d6970';g.lineWidth=.8;g.strokeRect(x-.4,y-.4,w+.8,h+.8);
  for(let k=4;k<w-4;k+=6){g.fillStyle='#a9c7d6';g.fillRect(x+k,y-1.1,2.6,.9);g.fillRect(x+k,y+h+.2,2.6,.9)}}
function ring(g,x,y,w,h,d,a,t,sd,brunnen){// Vier Flügel mit Satteldach um einen tiefen Hof am Boden
  const c='#c3cfd0';innenhof(g,x+d,y+d,w-2*d,h-2*d,a,t,sd,brunnen);
  gable(g,x,y,w,d,c,a,'x',3.2);gable(g,x,y+h-d,w,d,c,a,'x',3.2);gable(g,x,y+d,d,h-2*d,c,a,'y',3.2);gable(g,x+w-d,y+d,d,h-2*d,c,a,'y',3.2);
  for(let k=5;k<w-5;k+=8){g.fillStyle='#bcd7e6';g.fillRect(x+k,y-.9,3,.8);g.fillRect(x+k,y+h+.1,3,.8)}}
function wacheKH(g,st,a,o){const t=o.t||0,W='#eef0f0',T='#4f9c8f',F=o.fahrzeuge!==false;
  if(st===1){platte(g,44,38);g.fillStyle=W;rr(g,-15,-12,30,24,3);g.fill();stitch(g,-13.8,-10.8,27.6,21.6,2.5);gable(g,-14,-11,28,22,T,a,'x',3.5);
    kreuz(g,0,-2,4.5);vordach(g,-6,-17,12,a);chimneyDraw(g,9,4,a);baum(g,-19,10,5,3,a);baum(g,19,-12,4.5,5,a);
    beet(g,-17,13,12,4,2);beet(g,5,13,12,4,3);parkBankKH(g,-3,-21);leute(g,-4.5,-22,'senior',4,{pose:'sit'});klima(g,-9,5,a,t);
    if(F)auto(g,'ambulance',14,-25,-Math.PI/2,{t});return}
  if(st===2){platte(g,64,48);g.fillStyle=W;rr(g,-26,-16,52,32,3);g.fill();stitch(g,-24.8,-14.8,49.6,29.6,2.5);
    gable(g,-25,-15,34,30,T,a,'x',3.5);flach(g,10,-15,15,30,'#d5dbdb',a,3);kreuz(g,-8,0,5);vordach(g,-8,-21,16,a);
    for(let k=0;k<3;k++)fenster(g,12,-11+k*9,11,3);klima(g,17,10,a,t);solar(g,-22,-12,28,5,a);solar(g,-22,6,28,5,a);
    baum(g,-29,10,5,7,a);baum(g,29,10,5,9,a);beet(g,-22,17,18,4,5);beet(g,4,17,14,4,6);parkBankKH(g,21,19);leute(g,23,18,'adult',12,{pose:'sit'});
    schirm(g,-30,-6,'#e8742a',a);leute(g,-30,-1,'senior',9,{aid:'rollator',rot:1.57,pose:'walk',t});
    if(F){auto(g,'ambulance',-14,-30,-Math.PI/2,{t});auto(g,'ambulance',2,-30,-Math.PI/2,{t:t+.4})}return}
  if(st===3){platte(g,84,58);g.fillStyle=W;rr(g,-34,-20,68,40,3);g.fill();stitch(g,-32.8,-18.8,65.6,37.6,2.5);
    ring(g,-33,-19,46,38,12,a,t,3,false);parkBankKH(g,-19,-4);leute(g,-18,-4.5,'senior',14,{pose:'sit'});pfleger(g,-8,3,0,21,t,'wheelchair');
    gable(g,14,-19,19,38,T,a,'y',3.5);kreuz(g,23.5,-6,6);solar(g,27,2,5,14,a);klima(g,18,12,a,t);vordach(g,-12,-25,24,a);
    for(let k=0;k<3;k++)baum(g,-37,-8+k*10,4.5,11+k,a);parkBankKH(g,24,25);baum(g,37,22,5,20,a);beet(g,-30,23,20,4,8);schirm(g,38,-8,'#d8453a',a);leute(g,38,-2,'kid',31,{s:.9,pose:'walk',rot:1.5,t});
    if(F){auto(g,'ambulance',-19,-34,-Math.PI/2,{t});auto(g,'ambulance',-2,-34,-Math.PI/2,{t:t+.4});auto(g,'van',14,-34,-Math.PI/2,{col:'#eef0f0'})}return}
  if(st===4){platte(g,104,72);g.fillStyle=W;rr(g,-42,-26,84,52,4);g.fill();stitch(g,-40.8,-24.8,81.6,49.6,3.5);
    ring(g,-41,-25,50,50,14,a,t,4,true);parkBankKH(g,-25,-8);leute(g,-24,-8.5,'adult',41,{pose:'sit'});parkBankKH(g,-25,6);leute(g,-24,5.5,'senior',43,{pose:'sit'});pfleger(g,-13,8,0,52,t,'rollator');
    kasten(g,12,-23,26,36,'#e3e8e8',a,6);g.fillStyle='#4f9c8f';g.fillRect(12,-23,26,2.4);g.save();g.translate(25,-11);helipad(g,9);g.restore();kreuz(g,25,6,5);solar(g,14,3,6,8,a);klima(g,32,10,a,t);
    vordach(g,-28,-31,24,a);
    g.fillStyle='#7fb069';rr(g,-40,28,44,9,4);g.fill();for(let k=0;k<5;k++)baum(g,-36+k*9.5,32.5,4,30+k,a);
    g.fillStyle='#8f9397';rr(g,12,28,34,8,1.5);g.fill();for(let k=0;k<5;k++){g.fillStyle='#f2efe6';g.fillRect(16+k*6.5,29,.6,6)}
    schirm(g,46,-14,'#e8742a',a);schirm(g,46,-2,'#4f9c8f',a);leute(g,46,5,'adult',61,{pose:'walk',rot:1.5,t});
    if(F){auto(g,'ambulance',-34,-40,-Math.PI/2,{t});auto(g,'ambulance',-20,-40,-Math.PI/2,{t:t+.4});auto(g,'ambulance',-6,-40,-Math.PI/2,{t:t+.8})}return}
  platte(g,128,94);g.fillStyle=W;rr(g,-56,-34,92,60,4);g.fill();stitch(g,-54.8,-32.8,89.6,57.6,3.5);
  ring(g,-55,-33,54,58,15,a,t,5,true);parkBankKH(g,-38,-13);leute(g,-37,-13.5,'senior',71,{pose:'sit'});parkBankKH(g,-38,5);leute(g,-37,4.5,'kid',72,{pose:'sit',s:.9});pfleger(g,-26,-12,0,73,t,'wheelchair');leute(g,-18,4,'adult',74,{pose:'walk',rot:3.14,t});baum(g,-19,-15,3.6,50,a);baum(g,-35,8,3.6,51,a);
  kasten(g,-2,-31,38,18,'#e3e8e8',a,5);kasten(g,6,-9,30,32,'#e3e8e8',a,7);g.fillStyle='#4f9c8f';g.fillRect(6,-9,30,2.4);g.fillRect(-2,-31,38,2.4);
  // Dachgarten auf dem Vorbau, Solarfelder auf dem Turm, Klimageräte
  solar(g,2,-28,16,5,a);solar(g,2,-21,16,5,a);klima(g,28,-22,a,t);klima(g,30,-16,a,t);
  solar(g,9,-3,10,6,a);solar(g,21,-3,10,6,a);solar(g,9,6,10,6,a);klima(g,30,12,a,t);kreuz(g,21,17,4.5);vordach(g,-42,-40,28,a);
  // Park mit Teich, Spielplatz, Café-Kiosk mit Schirmen und Rettungshelikopter am Boden
  g.fillStyle='#8fb468';rr(g,-60,28,66,16,5);g.fill();g.fillStyle='#82b9d6';g.beginPath();g.ellipse(-30,36,10,5,0,0,7);g.fill();for(let k=0;k<6;k++)if(k!=3&&k!=4)baum(g,-56+k*10,34,4.2,40+k,a);parkBankKH(g,-18,40);
  circ(g,-34,36,1.1,'#f6f2e4');circ(g,-26,37,.9,'#f6f2e4');
  leute(g,-3,40,'senior',81,{pose:'walk',aid:'cane',rot:3.14,t});
  spielplatz(g,10,28,a,t);box(g,32,30,10,8,'#c9a060',a,2);gable(g,32,30,10,8,'#d8453a',a,'x',2);schirm(g,46,36,'#e8c240',a);schirm(g,40,44,'#4f9c8f',a);leute(g,46,42,'adult',82,{pose:'sit'});
  g.save();g.translate(52,6);helipad(g,10);heli(g,{model:'rescue',alt:0,a:-1.9,t});g.restore();
  if(F){auto(g,'ambulance',-48,-49,-Math.PI/2,{t});auto(g,'ambulance',-34,-49,-Math.PI/2,{t:t+.4});auto(g,'ambulance',-20,-49,-Math.PI/2,{t:t+.8});auto(g,'van',-6,-49,-Math.PI/2,{col:'#eef0f0'})}}
function parkBankKH(g,x,y){g.fillStyle=PAL.shadow;g.fillRect(x+.6,y+.6,7,2);g.fillStyle='#9a6b3f';g.fillRect(x,y,7,2);g.fillStyle='#7a5230';g.fillRect(x,y,7,.6)}

/* Liebe zum Detail für Feuerwehr und Polizei: Beete, Solardächer, Klimageräte, Menschen, Hunde (nach dem Gebäude gezeichnet) */
function dekoWache(g,typ,st,a,t){const sp=(x,y,age,sd,o={})=>leute(g,x,y,age,sd,{t,...o});
  if(typ==='FW'){
    if(st===1){beet(g,-17,13,10,3.5,11);beet(g,5,13,10,3.5,12);hund(g,18,7,2.6,t,true);sp(9,-20,'adult',101,{pose:'walk',rot:3.14})}
    if(st===2){beet(g,-24,17,16,4,13);beet(g,8,17,14,4,14);hund(g,22,19,3.6,t,true);sp(-21,-21,'adult',102);sp(28,5,'kid',103,{s:.9,rot:1.57,pose:'walk'})}
    if(st===3){solar(g,-29,-5,22,6,a);solar(g,-4,-5,16,6,a);beet(g,-30,23,22,4,15);sp(2,-24,'adult',104);sp(8,-25,'adult',105);hund(g,36,14,3.14,t,true);sp(37,-6,'kid',106,{s:.9,pose:'walk',rot:1.57})}
    if(st===4){solar(g,-36,-6,24,8,a);solar(g,-9,-6,24,8,a);beet(g,-40,29,30,5,16);beet(g,2,29,22,5,17);sp(-30,22,'adult',107,{pose:'walk',rot:0});sp(-26,23,'adult',108,{pose:'walk',rot:0});hund(g,-44,4,.3,t,true);sp(46,12,'senior',109,{aid:'cane',pose:'walk',rot:1.57})}
    if(st===5){solar(g,-50,-8,28,8,a);solar(g,-18,-8,26,8,a);beet(g,-10,38,20,5,18);beet(g,12,38,16,5,19);hund(g,30,31,3.4,t,true);sp(-58,20,'kid',110,{s:.9});sp(-58,8,'senior',111,{aid:'cane',pose:'walk',rot:1.57});sp(0,-25,'adult',112);sp(6,-25,'adult',113)}
  }else if(typ==='PO'){
    if(st===1){beet(g,-14,11,10,3.5,21);beet(g,4,11,10,3.5,22);hund(g,16,3,3.1,t);sp(-17,-4,'adult',121)}
    if(st===2){beet(g,-22,17,18,3.6,23);beet(g,4,17,16,3.6,24);sp(25,2,'kid',122,{s:.9,pose:'walk',rot:1.57});hund(g,24,-5,1.2,t)}
    if(st===3){solar(g,-30,2,16,8,a);klima(g,-20,-5,a,t);klima(g,-12,-5,a,t);beet(g,-30,19,26,3.6,25);sp(26,-23,'adult',123);sp(30,-22,'adult',124)}
    if(st===4){solar(g,-35,-3,24,8,a);klima(g,-30,-9,a,t);klima(g,-22,-9,a,t);sp(30,-27,'adult',125);sp(34,-26,'adult',126);sp(43,-10,'senior',127,{aid:'cane',pose:'walk',rot:1.57});hund(g,43,-4,1.5,t)}
    if(st===5){solar(g,-46,-17,24,10,a);klima(g,-40,2,a,t);klima(g,-33,2,a,t);beet(g,-26,25,34,4,26);sp(48,26,'adult',128);sp(32,-28,'adult',129);sp(35,-27,'kid',130,{s:.9});hund(g,38,-24,.5,t)}
  }
}
function wache(g,typ,st,seed,a=0,o={}){const ws=WSTAT;WSTAT=o.dyn===false;g.save();const S5=Math.max(1,Math.min(5,st|0));(typ==='FW'?wacheFW:typ==='KH'?wacheKH:wachePO)(g,S5,a,o);if(typ!=='KH')dekoWache(g,typ,S5,a,o.t||0);g.restore();WSTAT=ws}
function wacheDyn(typ,st){const key=typ+st;if(WDC[key])return WDC[key];let g=null;try{const c=document.createElement('canvas');c.width=c.height=4;g=c.getContext('2d')}catch(e){}
  if(!g)return[];const col=WCOL;WCOL=[];try{wache(g,typ,st,1,0,{fahrzeuge:false,dyn:false})}catch(e){}const r=WCOL;WCOL=col;return WDC[key]=r}
// item aus wacheDyn zeichnen (Ursprung = Gebäudemitte, gedreht wie das Gebäude). aktiv = Einsatz läuft: Blaulicht und Funkringe an
function wacheAnim(g,it,t,aktiv){switch(it.k){case 'f':fahneTuch(g,it.x,it.y,it.col,t+it.x*.07);break;case 'b':if(aktiv)beacon(g,it.x,it.y,it.r,Math.floor(t*4)%2===0);break;
  case 'a':antDyn(g,it.x,it.y,t,aktiv);break;case 'k':klimaLuefter(g,it.x,it.y,t+it.x);break;case 'w':brunnenWelle(g,it.x,it.y,t);break}}

/* Eintrag für ART.building/size/windows: Typ FW/PO/KH, Stufe 1-5 (Fahrzeuge kommen vom Spiel, nicht aus dem Bild) */
for(const T of['FW','PO','KH'])for(let st=1;st<=5;st++){const[w,h]=WSIZE[T][st-1];VAR[T+st]=[()=>({w,h,chim:[],draw:(g,a)=>wache(g,T,st,1,a,{fahrzeuge:false,dyn:false})})]}
