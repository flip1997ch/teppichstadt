/* ================= Feuerwehr (FW1-5) und Polizei (PO1-5), Entwurf 23.12. =================
   ART.wache(g,'FW'|'PO',stufe 1-5,seed,a,{t,fahrzeuge:true})  um Ursprung, Front (Ausfahrt) -y.
   Masse FW: 44x38, 62x46, 80x56, 100x70, 124x92. PO: 40x34, 56x40, 72x50, 92x62, 116x84 (Hof/Vorplatz inklusive). */
const WSIZE={FW:[[44,38],[62,46],[80,56],[100,70],[124,92]],PO:[[40,34],[56,40],[100,50],[92,62],[116,84]]};
function wacheSize(typ,st){return WSIZE[typ][st-1].slice()}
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
function fahne(g,x,y,col,a,t=0){shadowRect(g,x-.5,y-.5,1,9,a,2,.3);circ(g,x,y,1.2,'#8d969e');const w=Math.sin(t*3)*.8;g.fillStyle=col;poly(g,[[x,y],[x+7,y+1.2+w],[x+6,y+3.6],[x,y+3]]);g.fill()}
function platte(g,w,h,r=6){g.fillStyle='#cbc3ae';rr(g,-w/2,-h/2,w,h,r);g.fill();stitch(g,-w/2+1.5,-h/2+1.5,w-3,h-3,r-1)}
function warn(g,x,y,w,h){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#f4f1e8';g.fillRect(x,y,w,h);g.fillStyle='#c8453a';for(let k=-h;k<w;k+=3){poly(g,[[x+k,y+h],[x+k+1.5,y+h],[x+k+1.5+h,y],[x+k+h,y]]);g.fill()}g.restore()}
function kegel(g,x,y){circ(g,x+.4,y+.4,1.1,PAL.shadow);circ(g,x,y,1,'#e8742a');circ(g,x,y,.45,'#f6f2e4')}
function auto(g,typ,x,y,rot,o={}){g.save();g.translate(x,y);g.rotate(rot);vehicle(g,typ,{...o,a:rot});g.restore()}
function hund(g,x,y,rot,t,fleck){g.save();g.translate(x,y);g.rotate(rot);g.scale(.75,.75);animal(g,'dog',{a:rot,t,col:fleck?'#f2efe8':'#8a6a4a',seed:3});g.restore()}

function antenne(g,x,y,t){g.save();g.translate(x,y);
  g.strokeStyle='rgba(30,40,20,.28)';g.lineWidth=2.2;g.beginPath();g.moveTo(0,0);g.lineTo(11,11);g.stroke();   // langer Schatten
  g.strokeStyle='rgba(235,235,235,.8)';g.lineWidth=.5;[[-11,-11],[11,-11],[11,11],[-11,11]].forEach(([dx,dy])=>{g.beginPath();g.moveTo(0,0);g.lineTo(dx,dy);g.stroke();circ(g,dx,dy,.9,'#8d969e')}); // Abspannseile
  g.fillStyle='#f4f1e8';g.fillRect(-3.5,-3.5,7,7);g.strokeStyle='#c8453a';g.lineWidth=1.1;g.strokeRect(-3.5,-3.5,7,7);g.beginPath();g.moveTo(-3.5,-3.5);g.lineTo(3.5,3.5);g.moveTo(3.5,-3.5);g.lineTo(-3.5,3.5);g.stroke();
  g.strokeStyle='#8d969e';g.lineWidth=.8;g.strokeRect(-1.6,-1.6,3.2,3.2);
  circ(g,3.6,-3.6,2.4,PAL.shadow);circ(g,3,-4,2.3,'#f4f1e8');circ(g,3,-4,1,'#8d969e');   // Richtfunk-Schüssel
  circ(g,0,0,1.5,Math.floor(t*2)%2?'#ff5a4a':'#a83a2a');
  for(let k=0;k<3;k++){const p=(t*.7+k/3)%1;g.strokeStyle=`rgba(79,154,223,${.7*(1-p)})`;g.lineWidth=.9;g.beginPath();g.arc(0,0,3+p*10,0,7);g.stroke()}
  g.restore()}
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
    flatRoof(g,22,-9,19,34,'#cfc4aa',a,3);fenster(g,24,-5,3,4);fenster(g,24,3,3,4);fenster(g,24,11,3,4);schild(g,-8,-30.5,16,0);
    // Übungsturm hinten
    box(g,-40,12,26,13,'#d9d1bd',a,2.5);warn(g,-39,14,24,2);box(g,-18,10,8,15,'#8a4a32',a,3);for(let k=0;k<4;k++){g.fillStyle='#e8c240';g.fillRect(-17.4,12+k*3,6.8,.7)}
    for(let i=0;i<5;i++)kegel(g,-5+i*3.2,18);fahne(g,-44,-8,'#c8453a',a,t);hydrant(g,45,-24);hydrant(g,-45,-24);
    if(o.fahrzeuge!==false){auto(g,'fire',-31,-37,-Math.PI/2,{t,col:R});auto(g,'fire',-16.5,-37,-Math.PI/2,{t,kind:'ladder',col:R});auto(g,'truck',-2,-37,-Math.PI/2,{col:R});auto(g,'ambulance',12.5,-37,-Math.PI/2,{t})}return}
  platte(g,124,92);
  g.fillStyle=W;rr(g,-54,-33,90,60,4);g.fill();stitch(g,-52.8,-31.8,87.6,57.6,3.5);gable(g,-53,-32,66,38,R,a,'x',5);
  for(let i=0;i<5;i++)tor(g,-50+i*13,-32,11.5);
  box(g,15,-32,12,12,W,a,3.5);pyramid(g,14,-33,14,14,'#9a3a30',a);circ(g,21,-26,1.6,'#e8c240');
  flatRoof(g,16,-14,19,40,'#cfc4aa',a,3);fenster(g,18,-10,3,4);fenster(g,18,-2,3,4);fenster(g,18,6,3,4);fenster(g,18,14,3,4);schild(g,-14,-36.5,20,0);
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
    box(g,-2,-14,4,4,'#2f5fae',a,1.5);beacon(g,0,-12,1.1,Math.floor(t*2)%2===0);fenster(g,-8,-9.2,4,1.6);fenster(g,4,-9.2,4,1.6);
    chimneyDraw(g,6,2,a);fahne(g,-16,6,'#3f6aa8',a,t);
    if(o.fahrzeuge!==false){auto(g,'bike',-7,-18,-Math.PI/2,{col:'#3f6aa8',t,helmet:true});auto(g,'police',9,-18,-Math.PI/2,{t})}return}
  if(st===2){platte(g,56,40);
    g.fillStyle=W;rr(g,-22,-13,44,28,3);g.fill();stitch(g,-20.8,-11.8,41.6,25.6,2.5);gable(g,-21,-12,28,26,B,a,'x',3.5);
    flatRoof(g,8,-8,13,22,'#cfd3da',a,3);for(let k=0;k<3;k++){g.fillStyle='#2a2f36';g.fillRect(10+k*3.5,-6,.9,5)}   // Zellentrakt mit Gitter
    tor(g,-14,-12,12,1);box(g,-2,-16,4,4,'#2f5fae',a,1.5);beacon(g,0,-14,1.1,Math.floor(t*2)%2===0);chimneyDraw(g,-14,6,a);
    fahne(g,-25,6,'#3f6aa8',a,t);kegel(g,18,-16);kegel(g,22,-16);
    if(o.fahrzeuge!==false){auto(g,'police',-8,-22,-Math.PI/2,{t});auto(g,'bike',6,-22,-Math.PI/2,{col:'#2a2f36',t,helmet:true})}return}
  if(st===3){platte(g,100,50);
    g.fillStyle=W;rr(g,-29,-17,58,36,3);g.fill();stitch(g,-27.8,-15.8,55.6,33.6,2.5);flatRoof(g,-28,-16,38,34,'#cfd3da',a,4);
    for(let k=0;k<6;k++)fenster(g,-24+k*5.4,-12,3.4,2.4);tor(g,-24,-16,14,1);tor(g,-8,-16,14,1);box(g,-9,-8,18,4,'#2f5fae',a,1.5);
    gable(g,12,-16,16,34,B,a,'y',3.5);beacon(g,20,-18,1.2,Math.floor(t*2)%2===0);schild(g,-14,-21.5,14,1);
    // Hundestaffel-Zwinger mit Zaun
    g.fillStyle='#a9a48a';rr(g,32,-8,18,30,2);g.fill();fence(g,[[32,-8],[50,-8],[50,22],[32,22]],true);box(g,34,-6,6,5,'#9a6b3f',a,1.5);box(g,42,-6,6,5,'#9a6b3f',a,1.5);
    hund(g,43,12,.5,t);hund(g,37,17,3.2,t+1);fahne(g,-33,6,'#3f6aa8',a,t);
    if(o.fahrzeuge!==false){auto(g,'police',-17,-27,-Math.PI/2,{t});auto(g,'van',-2,-27,-Math.PI/2,{col:'#e9ecf0'})}return}
  if(st===4){platte(g,92,62);
    g.fillStyle=W;rr(g,-38,-23,76,46,4);g.fill();stitch(g,-36.8,-21.8,73.6,43.6,3.5);flatRoof(g,-37,-22,50,44,'#cfd3da',a,4.5);
    for(let k=0;k<8;k++)fenster(g,-33+k*5.4,-18,3.6,2.6);for(let k=0;k<8;k++)fenster(g,-33+k*5.4,12,3.6,2.6);
    tor(g,-32,-22,14,1);tor(g,-16,-22,14,1);box(g,-7,-12,14,18,'#e8ecf2',a,2);g.strokeStyle='#8d969e';g.lineWidth=.6;g.strokeRect(-6.5,-11.5,13,17);
    gable(g,16,-22,21,44,B,a,'y',4);schild(g,-12,-27,20,1);
    // Funkmast der Leitstelle mit Ringen, die senden
    antenne(g,26,0,t);
    // Parkplatz hinten
    g.fillStyle='#8f9397';rr(g,-37,25,70,7,1.5);g.fill();for(let k=0;k<9;k++){g.fillStyle='#f2efe6';g.fillRect(-35+k*7.5,26,.6,5)}
    fahne(g,-42,-4,'#3f6aa8',a,t);fahne(g,-42,6,'#c8a83a',a,t);
    if(o.fahrzeuge!==false){auto(g,'police',-26,-32,-Math.PI/2,{t});auto(g,'police',-12,-32,-Math.PI/2,{t:t+.5});auto(g,'bus',8,-32,-Math.PI/2,{col:'#3f6aa8'})}return}
  platte(g,124,84);
  g.fillStyle=W;rr(g,-50,-30,70,52,4);g.fill();stitch(g,-48.8,-28.8,67.6,49.6,3.5);flatRoof(g,-49,-29,50,48,'#cfd3da',a,5);
  for(let k=0;k<8;k++)fenster(g,-45+k*5.4,-25,3.6,2.6);for(let k=0;k<8;k++)fenster(g,-45+k*5.4,12,3.6,2.6);
  tor(g,-44,-29,14,1);tor(g,-28,-29,14,1);box(g,-19,-17,14,22,'#e8ecf2',a,2);gable(g,4,-29,15,48,B,a,'y',4);schild(g,-26,-34,24,1);beacon(g,-12,-36,1.4,Math.floor(t*2)%2===0);
  antenne(g,12,0,t);
  // Hubschrauber (Streifenhelikopter), Reiterstaffel mit Koppel, Boot
  g.save();g.translate(44,-8);helipad(g,12);heli(g,{model:'police',alt:0,a:2.7,t});g.restore();
  g.fillStyle='#8aa85a';rr(g,26,8,28,26,4);g.fill();fence(g,[[26,8],[54,8],[54,34],[26,34]],true);box(g,28,10,10,7,'#9a6b3f',a,2);gable(g,28,10,10,7,'#7a5230',a,'x',2);
  g.save();g.translate(44,22);g.scale(.8,.8);animal(g,'horse',{a:.4,t,saddle:true,seed:5});g.restore();g.save();g.translate(36,28);g.scale(.8,.8);animal(g,'horse',{a:2.8,t:t+1,seed:8});g.restore();
  g.fillStyle='#5f9fc4';rr(g,-61,26,30,15,5);g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1;g.setLineDash([3,3]);rr(g,-60.5,26.5,29,14,5);g.stroke();g.setLineDash([]);
  g.fillStyle='#9a6b3f';g.fillRect(-34,31,6,3.5);g.save();g.translate(-46,33.5);g.scale(.8,.8);auto(g,'boat',0,0,0,{col:'#3f6aa8',t,wake:false});g.restore();
  fahne(g,-54,-12,'#3f6aa8',a,t);fahne(g,-54,2,'#c8a83a',a,t);
  if(o.fahrzeuge!==false){auto(g,'police',-40,-40,-Math.PI/2,{t});auto(g,'police',-26,-40,-Math.PI/2,{t:t+.5});auto(g,'van',-12,-40,-Math.PI/2,{col:'#e9ecf0'});auto(g,'bus',4,-40,-Math.PI/2,{col:'#3f6aa8'})}}

function wache(g,typ,st,seed,a=0,o={}){g.save();(typ==='FW'?wacheFW:wachePO)(g,Math.max(1,Math.min(5,st|0)),a,o);g.restore()}
