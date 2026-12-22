// ---------- Hof mit Anbauten (Philipp 22.12.) ----------
// Der Grundhof (ART.building 'F', Stufe 1, 9 Formen) bleibt wie er ist. Die gekauften Ausbauten werden um ihn herum angebaut,
// jeder an seinem festen Platz. farmBuild(g,{ups,seed,a,t}) zeichnet alles um den Ursprung, Front (Strasse) bei -y.
// FARM_ADD = Platz des ganzen Hofs, farmBase(seed) = {bw,bh,oy} Grösse und Versatz des Grundhofs (für Rauch und Zufahrt).
const FARM_ADD={w:140,h:112};
function farmBase(seed){const[bw,bh]=size('F',1,seed);return{bw,bh,oy:-FARM_ADD.h/2+7+bh/2}}
function farmBaseChimney(seed){const B=farmBase(seed),c=chimney('F',1,seed)[0];return c?[c[0],c[1]+B.oy]:[-10,B.oy-4]}
// Rotorblätter des Hof-Windrads um den Ursprung (Nabe), Winkel aus t (Sekunden). Das Spiel zeichnet sie bewegt mit farmBuild({noBlades:true}).
function windBlades(g,t){g.save();g.rotate(t*1.4);for(let k=0;k<3;k++){g.rotate(2.094);g.fillStyle=PAL.shadow;g.beginPath();g.ellipse(9+3,3,9,1.3,0,0,7);g.fill();g.fillStyle='#f4f4f0';g.beginPath();g.ellipse(9,0,9,1.2,0,0,7);g.fill();g.fillStyle='#c8553d';g.fillRect(16.5,-.9,1.5,1.8)}circ(g,0,0,1.4,'#dcdcd6');g.restore()}
// Nabe des Windrads im Hofsystem (Ursprung = Hofmitte, Front -y), mit Spiegelung je Hof
function farmWind(seed){const V=farmVar(seed),x=-FARM_ADD.w/2+8-1,y=-FARM_ADD.h/2+12-1;return[V.mir?-x:x,y]}
function farmBuild(g,o={}){const U=new Set(o.ups||[]),seed=o.seed||1,a0=o.a||0,t=o.t||0,V=farmVar(seed),B=farmBase(seed),r=rng(seed*131+7);
  const{bw,bh,oy}=B,hw=FARM_ADD.w/2,fy=-FARM_ADD.h/2;
  // Zufahrt von der Strasse zum Grundhof
  g.fillStyle=PAL.path;g.fillRect(-5,fy,10,oy-bh/2-fy+1);g.fillStyle=PAL.path2;g.fillRect(-5,fy,1.2,oy-bh/2-fy+1);g.fillRect(3.8,fy,1.2,oy-bh/2-fy+1);
  // Grundhof unverändert
  g.save();g.translate(0,oy);building(g,'F',1,seed,a0);g.restore();
  // Anbauten gespiegelt oder nicht (je nach Hof), Licht folgt der Spiegelung
  const m=V.mir,a=m?-a0-Math.PI/2:a0;
  g.save();if(m)g.scale(-1,1);
  const pad=(x,y,w,h)=>{g.fillStyle=PAL.yard;rr(g,x,y,w,h,5);g.fill();g.fillStyle='rgba(120,90,50,.12)';for(let i=0;i<w*h/14;i++)g.fillRect(x+r()*w,y+r()*h,1,1)};
  const bt=oy+bh/2+5;// Oberkante des hinteren Streifens
  // Maschinenhalle links neben dem Hof: offene Halle mit Traktor und Anhänger
  if(U.has('maschinen')){const hx=-hw,hy=oy-6;pad(hx-2,hy-3,32,22);longShadow(g,hx,hy,26,16,a,5,1);g.fillStyle='#5a5f64';g.fillRect(hx,hy,26,16);
    g.save();g.translate(hx+9,hy+8);g.rotate(Math.PI);vehicle(g,'tractor',{a:a+Math.PI,trailer:false,col:'#3f8a3f'});g.restore();
    g.save();g.translate(hx+20,hy+8);g.rotate(Math.PI);trailer(g,'cart',{a:a+Math.PI,cargo:'hay',load:2});g.restore();
    flatRoof(g,hx,hy,26,5,'#8d9196',a,0);for(let k=0;k<4;k++){g.fillStyle=k%2?'#9aa0a4':'#848a8e';g.fillRect(hx+k*6.5,hy,6.5,5)}
    for(const x of[hx,hx+25])g.fillStyle='#3a3f44',g.fillRect(x,hy+5,1,11);box(g,hx+27,hy+11,3,3,'#3d74c8',a,1);box(g,hx+27,hy+6,3,3,'#c8553d',a,1)}
  // Silos rechts neben dem Hof, Förderband zum Hof
  if(U.has('silo')){const sx=bw/2+14,s1=[sx,oy-7],s2=[sx,oy+8];pad(sx-11,oy-16,22,33);
    g.strokeStyle='#8d9196';g.lineWidth=1.6;g.beginPath();g.moveTo(sx-5,oy-7);g.lineTo(bw/2-2,oy-7);g.stroke();g.strokeStyle='#6a7076';g.lineWidth=.4;g.setLineDash([.6,.6]);g.beginPath();g.moveTo(sx-5,oy-7);g.lineTo(bw/2-2,oy-7);g.stroke();g.setLineDash([]);
    for(const[[x,y],R] of[[s2,5],[s1,6]]){silo(g,x,y,R,a);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.4;for(const k of[.55,.8])g.beginPath(),g.arc(x,y,R*k,0,7),g.stroke();circ(g,x-R*.25,y-R*.25,R*.25,'#eef0f0');
      g.fillStyle='#55595e';g.fillRect(x+R-1,y-.6,2,1.2);g.fillStyle='#3d74c8';g.fillRect(x-R*.15,y-R-.1,R*.3,.9)}}
  // Hofladen vorne rechts an der Strasse
  if(U.has('hofladen')){const lx=bw/2+7,ly=fy+7;pad(lx-3,ly-6,28,16);gable(g,lx,ly,12,7,'#c8553d',a,'x',2.5);awning(g,lx,ly-2.2,12,2.4,SCOL[V.awn],a);
    for(let i=0;i<4;i++)circ(g,lx+1.5+i*3,ly-1.2,.9,GOODS[i]);cart(g,lx+14,ly,'#e0a63a',a);
    if(!o.noAnimals)for(let i=0;i<2;i++){g.save();g.translate(lx+6+i*5+Math.sin(t*.9+i)*1,ly+10+i*.8);g.rotate(1.2+i*2.5);g.scale(.8,.8);animal(g,'goose',{seed:i+8,t,a:a+1.2+i*2.5});g.restore()}
    sign(g,lx-4,ly+3,'#f6e7c8',a,(x,y)=>{circ(g,x,y,1.2,'#d8453a')})}
  // Hinterer Streifen: Kuhstall mit Weide (links), Gewächshaus (Mitte), Scheune mit Auslauf (rechts)
  if(U.has('stall')){const sx=-hw;g.save();g.translate(sx,bt);
    g.fillStyle=lighten(PAL.grass,.06);rr(g,0,15,46,19,3);g.fill();paddock(g,0,15,46,19,a);
    if(!o.noAnimals)for(let i=0;i<3;i++){g.save();g.translate(8+i*13+Math.sin(t*.3+i)*2,22+(i%2)*6);g.rotate(.4+i*1.7+Math.sin(t*.2+i)*.3);animal(g,'cow',{seed:i+3,t:t*.2,a:a+.4+i*1.7});g.restore()}
    if(!o.noAnimals)for(let i=0;i<2;i++){g.save();g.translate(34+i*6+Math.sin(t*.25+i)*1.5,19+i*8);g.rotate(2.2+i*2.4);g.scale(.8,.8);animal(g,'sheep',{seed:i+11,t:t*.2,a:a+2.2+i*2.4});g.restore()}
    gable(g,1,0,40,13,ROOFS[V.roof],a,'x',3.5);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(3,6,36,1);for(const x of[9,21,33])box(g,x-1.6,4.6,3.2,3.2,'#c4c9cb',a,1);
    g.fillStyle='#8a5a3a';g.fillRect(42,3,1.4,7);dung(g,40,-4,a);g.restore()}
  if(U.has('garten')){const gx=-22;pad(gx-2,bt-2,44,22);greenhouse(g,gx,bt,18,14,a);beds(g,gx+20,bt+1,20,12,r)}
  if(U.has('scheune')){const bx=22,by=bt-1,bw2=28,bh2=24;pad(bx-3,by-3,bw2+8,bh2+7);gable(g,bx,by,bw2,bh2,BARNS[V.barn],a,'y',5);
    g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.6;for(let y=by+3;y<by+bh2;y+=3){g.beginPath();g.moveTo(bx+1,y);g.lineTo(bx+bw2-1,y);g.stroke()}
    g.fillStyle='#f2efe6';g.fillRect(bx+bw2/2-.6,by,1.2,bh2);box(g,bx+bw2/2-3.5,by+bh2-6,7,6,'#6e3e24',a,0);g.strokeStyle='#f2efe6';g.lineWidth=.6;g.strokeRect(bx+bw2/2-3.5,by+bh2-6,7,6);
    g.beginPath();g.moveTo(bx+bw2/2-3.5,by+bh2-6);g.lineTo(bx+bw2/2+3.5,by+bh2);g.moveTo(bx+bw2/2+3.5,by+bh2-6);g.lineTo(bx+bw2/2-3.5,by+bh2);g.stroke();
    g.fillStyle='#e2c46e';g.fillRect(bx+bw2/2-2,by+2,4,3);wrapBales(g,bx+4,by+bh2+4,3,a);
    // Auslauf neben der Scheune: Schweine und Ziege
    const px=bx+bw2+2,py=by;g.fillStyle=lighten(PAL.grass,.04);rr(g,px,py,20,22,3);g.fill();paddock(g,px,py,20,22,a);
    if(!o.noAnimals){g.save();g.translate(px+8+Math.sin(t*.4)*1.5,py+7);g.rotate(.7);animal(g,'pig',{seed:5,t:t*.2,a:a+.7});g.restore();g.save();g.translate(px+14,py+13+Math.sin(t*.3)*1.2);g.rotate(-2.2);animal(g,'pig',{seed:6,t:t*.2,a:a-2.2});g.restore();
    g.save();g.translate(px+6,py+17);g.rotate(1.9);g.scale(.85,.85);animal(g,'goat',{seed:7,t:t*.2,a:a+1.9});g.restore()}}
  // Windrad vorne links
  if(U.has('windrad')){const wx=-hw+8,wy=fy+12;shadowCirc(g,wx,wy,2.6,a,8);circ(g,wx,wy,2.6,'#e8e8e4');circ(g,wx,wy,1.2,'#c4c9cb');
    if(!o.noBlades){g.save();g.translate(wx-1,wy-1);windBlades(g,t);g.restore()}}
  g.restore()}
// Bewegte Tiere des Hofs (Kühe, Schafe, Schweine, Ziege, Gänse), gleiche Plätze wie farmBuild. Das Spiel zeichnet sie jedes Bild neu
// und ruft farmBuild mit noAnimals:true auf. t = Sekunden. Zeichnet um den Ursprung (Hofmitte), Front -y.
/* schlafende Tiere: kleine, aufsteigende z */
function zzz(g,t,k){g.save();g.font='bold 6.5px sans-serif';g.textAlign='center';for(let j=0;j<2;j++){const u=((t*.35+j*.5)%1);g.globalAlpha=Math.min(1,Math.sin(u*Math.PI)*1.6)*k;g.fillStyle='#fff';g.fillText('z',2+u*3+j*2,-3-u*7)}g.restore()}
function farmAnimals(g,o={}){const U=new Set(o.ups||[]),seed=o.seed||1,a0=o.a||0,sl=o.sleep||0,tz=o.t||0,t=sl>.5?0:tz,V=farmVar(seed),{bw,bh,oy}=farmBase(seed),hw=FARM_ADD.w/2,fy=-FARM_ADD.h/2,bt=oy+bh/2+5,m=V.mir,a=m?-a0-Math.PI/2:a0;
  g.save();if(m)g.scale(-1,1);
  if(U.has('stall')){g.save();g.translate(-hw,bt);
    for(let i=0;i<3;i++){g.save();g.translate(8+i*13+Math.sin(t*.3+i)*2,22+(i%2)*6);g.rotate(.4+i*1.7+Math.sin(t*.2+i)*.3);animal(g,'cow',{seed:i+3,t:t*.2,a:a+.4+i*1.7});g.restore()}
    for(let i=0;i<2;i++){g.save();g.translate(34+i*6+Math.sin(t*.25+i)*1.5,19+i*8);g.rotate(2.2+i*2.4);g.scale(.8,.8);animal(g,'sheep',{seed:i+11,t:t*.2,a:a+2.2+i*2.4});if(sl>.5){g.rotate(-(2.2+i*2.4));zzz(g,tz+i*1.7,sl)}g.restore()}g.restore()}
  if(U.has('hofladen')){const lx=bw/2+7,ly=fy+7;
    for(let i=0;i<2;i++){g.save();g.translate(lx+6+i*5+Math.sin(t*.9+i)*1,ly+10+i*.8);g.rotate(1.2+i*2.5);g.scale(.8,.8);animal(g,'goose',{seed:i+8,t,a:a+1.2+i*2.5});g.restore()}}
  if(U.has('scheune')){const px=22+28+2,py=bt-1;
    g.save();g.translate(px+8+Math.sin(t*.4)*1.5,py+7);g.rotate(.7);animal(g,'pig',{seed:5,t:t*.2,a:a+.7});g.restore();g.save();g.translate(px+14,py+13+Math.sin(t*.3)*1.2);g.rotate(-2.2);animal(g,'pig',{seed:6,t:t*.2,a:a-2.2});g.restore();
    g.save();g.translate(px+6,py+17);g.rotate(1.9);g.scale(.85,.85);animal(g,'goat',{seed:7,t:t*.2,a:a+1.9});g.restore()}
  g.restore()}
