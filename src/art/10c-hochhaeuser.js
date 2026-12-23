/* ================= Hochhäuser (Entwurf v2): Typ 'HH', Stufe 1-3 = drei Höhen, je 2 Formen =================
   Schrägsicht wie ein Teppichmotiv: Dach um die Höhe nach links oben versetzt, darunter sichtbare Fassaden (Süd und Ost) mit Geschossreihen und Fenstern,
   Stufen mit Absätzen, langer Schatten nach rechts unten. Farben wie die Häuser der Stadt (Ziegel, Sandstein, Beton, Schiefer), Nähte auf Dächern und Kanten. */
function hhShadow(g,x,y,w,h,a,len,k=1){ // weicher Schlagschatten: nah am Haus dunkel, nach aussen heller, mit weichem Rand
  const[ux,uy]=sv(a,1);const pass=(l,al,gr)=>{g.fillStyle=`rgba(30,40,20,${al*k})`;g.beginPath();for(let k=0;k<=l;k+=1){g.roundRect(x+ux*k-gr,y+uy*k-gr,w+2*gr,h+2*gr,1+gr)}g.fill()};
  pass(len*1.0,.05,1.4);pass(len*.7,.055,.5);pass(len*.42,.055,0);pass(len*.18,.05,0)}
function hhTier(g,x,y,w,h,col,a,len,o={}){ // reine Draufsicht: Dachfläche mit Brüstung, Schatten fällt nach rechts unten (wie bei den übrigen Häusern)
  hhShadow(g,x,y,w,h,a,len,o.up?.5:1);
  g.fillStyle=col;g.fillRect(x,y,w,h);
  if(!o.glass){g.strokeStyle='rgba(60,50,40,.09)';g.lineWidth=.5;for(let k=x+5;k<x+w-1;k+=5){g.beginPath();g.moveTo(k,y+3);g.lineTo(k,y+h-3);g.stroke()}}  // Dachbahnen
  // Brüstung: helle Kante oben/links, schattige Kante unten/rechts, innen ein Streifen Schlagschatten der Brüstung
  g.fillStyle=lit(col,0,-1,a,2);g.fillRect(x,y,w,1.8);g.fillStyle=lit(col,-1,0,a,2);g.fillRect(x,y,1.8,h);g.fillStyle=lit(col,0,1,a,2);g.fillRect(x,y+h-1.8,w,1.8);g.fillStyle=lit(col,1,0,a,2);g.fillRect(x+w-1.8,y,1.8,h);
  g.fillStyle='rgba(20,30,20,.16)';g.fillRect(x+1.8,y+1.8,w-3.6,1.5);g.fillRect(x+1.8,y+1.8,1.5,h-3.6);
  snowRoof(g,x+1.8,y+1.8,w-3.6,h-3.6,'');
  if(o.glass){g.strokeStyle='rgba(190,220,228,.45)';g.lineWidth=.5;for(let k=x+5;k<x+w-3;k+=4){g.beginPath();g.moveTo(k,y+2.5);g.lineTo(k,y+h-2.5);g.stroke()}for(let k=y+5;k<y+h-3;k+=4){g.beginPath();g.moveTo(x+2.5,k);g.lineTo(x+w-2.5,k);g.stroke()}
    g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(x+3,y+h-3);g.lineTo(x+w*.55,y+3);g.lineTo(x+w*.75,y+3);g.lineTo(x+3+w*.2,y+h-3);g.closePath();g.fill()}   // Glanz
  else{ // Kies und Dachfarbe
    for(let i=0;i<w*h/38;i++){const px=x+3+((i*37)%97)/97*(w-6),py=y+3+((i*53)%89)/89*(h-6);g.fillStyle=i%3?'rgba(255,255,255,.28)':'rgba(70,60,50,.16)';g.fillRect(px,py,1,1)}}
  if(o.rail){g.save();g.setLineDash([4,2]);g.strokeStyle='rgba(90,98,104,.8)';g.lineWidth=.7;g.strokeRect(x+3.4,y+3.4,w-6.8,h-6.8);g.restore()}   // Fassadenaufzug-Schiene
  stitch(g,x+3,y+3,w-6,h-6,1.5,'rgba(255,255,255,.55)')}
function hhTank(g,x,y,a,r=3){const[sx,sy]=sv(a,r*.8);g.fillStyle=PAL.shadow;g.beginPath();g.arc(x+sx,y+sy,r,0,7);g.fill();circ(g,x,y,r,'#b8b2a4');circ(g,x,y,r-1,'#d3cdbf');g.strokeStyle='#8d867a';g.lineWidth=.5;g.beginPath();g.arc(x,y,r-.4,0,7);g.stroke();circ(g,x-r*.2,y-r*.2,r*.28,'#ece7da')}
function hhVent(g,x,y,a){shadowCirc(g,x,y,1.5,a,1.2);circ(g,x,y,1.5,'#9fa4a8');circ(g,x,y,.8,'#6f757a')}
function hhSky(g,x,y,w,h,a){shadowRect(g,x,y,w,h,a,1.2,.4);g.fillStyle='#e9eeee';g.fillRect(x-.6,y-.6,w+1.2,h+1.2);g.fillStyle='#5f8493';g.fillRect(x+.4,y+.4,w-.8,h-.8);g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.moveTo(x+.4,y+h-.4);g.lineTo(x+w*.6,y+.4);g.lineTo(x+w*.85,y+.4);g.lineTo(x+w*.25,y+h-.4);g.closePath();g.fill()}
function hhDish(g,x,y,a){shadowCirc(g,x,y,2.2,a,1.4);circ(g,x,y,2.2,'#f1eee4');circ(g,x,y,.8,'#8d969e');g.strokeStyle='#8d969e';g.lineWidth=.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+1.8,y-1.8);g.stroke()}
function hhLamp(g,x,y){circ(g,x,y,.9,'#f4d77a')}
function hhBeton(g,x,y,w,h,a,door){box(g,x,y,w,h,'#b9b3a4',a,2.6);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x+1,y+1,w-2,1);if(door){g.fillStyle='#6f757a';g.fillRect(x+w/2-1.2,y+h-1.6,2.4,1.6)}}   // Treppenhaus/Maschinenhaus mit Tür
function hhAnt(g,x,y,a,hh=14){const[ux,uy]=sv(a,1);g.strokeStyle='rgba(40,50,70,.3)';g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);g.lineTo(x+ux*hh*.3,y+uy*hh*.3);g.stroke();
  g.strokeStyle='#8d969e';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x-ux*hh*.18,y-uy*hh*.18);g.stroke();circ(g,x-ux*hh*.18,y-uy*hh*.18,1.1,'#e0503f')}
function hhAc(g,x,y,a){box(g,x,y,5,4,'#cdd3d4',a,1.6);circ(g,x+1.6,y+2,1.1,'#7d868a');circ(g,x+3.5,y+2,1.1,'#7d868a')}
function hhSolar(g,x,y,w,h,a){shadowRect(g,x,y,w,h,a,1.2,.4);g.fillStyle='#2f4a72';g.fillRect(x,y,w,h);g.strokeStyle='#7f9cc4';g.lineWidth=.4;for(let k=1;k<w/3;k++){g.beginPath();g.moveTo(x+k*3,y);g.lineTo(x+k*3,y+h);g.stroke()}g.beginPath();g.moveTo(x,y+h/2);g.lineTo(x+w,y+h/2);g.stroke()}
function hhGarten(g,x,y,w,h){g.fillStyle='#86b46f';rr(g,x,y,w,h,2);g.fill();for(let i=0;i<4;i++)circ(g,x+3+i*(w-6)/3,y+h/2+(i%2?1.1:-1.1),1.6,i%2?'#6fa15a':'#5d9150')}
Object.assign(VAR,{
 HH1:[ // Wohnturm, 8 Geschosse: Dachgarten mit Pergola
  r=>{const rc=rcol(r,['#d9b08e','#dcb594','#d3a888']);return{w:34,h:34,chim:[],lights:[['l',-14.5,-14.5],['l',14.5,14.5]],draw:(g,a)=>{hhTier(g,-17,-17,34,34,rc,a,12,{rail:true});hhBeton(g,4,-11,9,8,a,true);hhGarten(g,-12,1,14,10);g.strokeStyle='#8a6a4c';g.lineWidth=.8;g.strokeRect(-13,0,16,12);hhAc(g,-12,-12,a);hhAc(g,-5,-12,a);hhVent(g,6,5,a);hhVent(g,10,9,a);hhTank(g,10,-2,a,2.4);hhLamp(g,-14.5,-14.5);hhLamp(g,14.5,14.5)}}},
  r=>{const rc=rcol(r,['#e0cfb2','#e4d5ba','#d8c6a8']);return{w:30,h:38,chim:[],lights:[['l',-12.5,-16.5],['l',12.5,16.5],['s',-8.5,8.5,5,5]],draw:(g,a)=>{hhTier(g,-15,-19,30,38,rc,a,12,{rail:true});hhSolar(g,-10,-14,20,6,a);hhSolar(g,-10,-6,20,6,a);hhBeton(g,-3,6,8,7,a,true);hhSky(g,-11,6,5,5,a);hhVent(g,9,8,a);hhDish(g,10,-16.5,a);hhLamp(g,-12.5,-16.5);hhLamp(g,12.5,16.5)}}},
 ],
 HH2:[ // 14 Geschosse: Sockel und zurückgesetzter Aufbau, der seinen Schatten aufs Sockeldach wirft
  r=>{return{w:28,h:46,chim:[],lights:[['s',-8,18.5,6,5],['l',-7,12.5],['w',5,-4]],draw:(g,a)=>{hhTier(g,-14,-23,28,46,'#e0d8c6',a,18,{rail:true});hhTank(g,8,-18,a,3);hhSky(g,-11,16,6,5,a);hhVent(g,9,18,a);hhVent(g,-9,-20,a);
    hhTier(g,-9,-14,18,28,'#cdc4b0',a,26,{up:1});hhAc(g,-6,-10,a);hhAc(g,1,-10,a);hhBeton(g,-4,0,9,9,a,true);hhVent(g,-6,11,a);hhAnt(g,5,-4,a,12);hhLamp(g,-7,12.5)}}},
  r=>{return{w:40,h:30,chim:[],lights:[['s',-6.5,7.5,5,5],['l',-18,-13],['l',18,13],['w',0,2]],draw:(g,a)=>{hhTier(g,-20,-15,40,30,'#4b6770',a,20,{glass:true,rail:true});hhSolar(g,-16,-10,14,7,a);hhSolar(g,0,-10,14,7,a);hhVent(g,-17,8,a);hhVent(g,-13,8,a);hhDish(g,15,9,a);hhSky(g,-9,5,5,5,a);
    hhTier(g,-5,0,12,10,'#3f5963',a,28,{glass:true,up:1});hhAnt(g,0,2,a,10);hhLamp(g,-18,-13);hhLamp(g,18,13)}}},
 ],
 HH3:[ // 22 Geschosse, drei zurückgesetzte Stufen: das höchste Haus der Stadt
  r=>{return{w:44,h:44,chim:[],lights:[['s',15.5,17,7,6],['l',-20,-20],['l',20,20],['w',0,0]],draw:(g,a)=>{hhTier(g,-22,-22,44,44,'#ece3cf',a,20,{rail:true});hhAc(g,15,-19,a);hhAc(g,15,-13,a);hhTank(g,-18,15,a,3);hhTank(g,-18,8,a,2.4);hhSky(g,12,14,7,6,a);hhVent(g,-19,-19,a);hhVent(g,18,3,a);hhLamp(g,-20,-20);hhLamp(g,20,20);
    hhTier(g,-14,-14,28,28,'#ddd2ba',a,30,{rail:true,up:1});hhBeton(g,4,-11,8,8,a,true);hhVent(g,-10,10,a);hhVent(g,-6,10,a);hhDish(g,9,9,a);
    hhTier(g,-8,-8,16,16,'#3f5963',a,40,{glass:true,up:1});hhAnt(g,0,0,a,24)}}},
  r=>{return{w:42,h:36,chim:[],lights:[['s',9,11.5,6,5],['l',-19,-16],['l',19,16],['w',-7,-5]],draw:(g,a)=>{hhTier(g,-21,-18,42,36,'#e8d8bd',a,16,{rail:true});hhGarten(g,6,-14,14,9);g.strokeStyle='#8a6a4c';g.lineWidth=.8;g.strokeRect(5,-15,16,11);hhSolar(g,6,0,14,6,a);hhSky(g,6,9,6,5,a);hhVent(g,-19,13,a);hhTank(g,15,12,a,2.6);hhLamp(g,-19,-16);hhLamp(g,19,16);
    hhTier(g,-16,-12,18,24,'#3f5963',a,38,{glass:true,up:1});hhAnt(g,-7,-5,a,20);hhBeton(g,-5,3,7,7,a,false);hhVent(g,-12,8,a)}}},
 ]});
