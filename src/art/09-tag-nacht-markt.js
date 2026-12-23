// ---------- Tag und Nacht ----------
// ART.setTime(h) 0..24. Ablauf pro Frame: Welt normal zeichnen -> ART.nightTint(g,x,y,w,h) -> Lichter (windows, lamp, carLights, glow) zeichnen.
const DAY={h:12,dark:0,dusk:0,lightsOn:0};
function setTime(h){h=((h%24)+24)%24;DAY.h=h;
  const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  DAY.dark=h<12?1-sm(5.5,7.5,h):sm(18.5,21,h); // 0 Tag .. 1 Nacht
  DAY.dusk=Math.max(0,1-Math.abs(h-19.3)/1.6,1-Math.abs(h-6.4)/1.3)*.9; // Abend- und Morgenrot
  DAY.lightsOn=h<12?1-sm(6.2,7.2,h):sm(17.8,19,h);return{...DAY}}
const hash=(a,b=0,c=0)=>{let x=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return x-Math.floor(x)};
function nightTint(g,x,y,w,h){const d=DAY.dark,du=DAY.dusk;if(d<.01&&du<.01)return;g.save();
  if(du>.01){g.globalCompositeOperation='multiply';g.fillStyle=`rgba(255,${Math.round(200-40*du)},${Math.round(160-60*du)},${(.55*du).toFixed(3)})`;g.fillRect(x,y,w,h)}
  if(d>.01){g.globalCompositeOperation='multiply';const c=mixC('#ffffff','#34457a',d*.86);g.fillStyle=c;g.fillRect(x,y,w,h);
    g.globalCompositeOperation='source-over';g.fillStyle=`rgba(20,30,70,${(.12*d).toFixed(3)})`;g.fillRect(x,y,w,h)}
  g.restore()}
// weiches Licht (additiv)
// ---------- Leucht-Sprites (einmal pro Farbe/Profil gerendert, danach nur drawImage) ----------
const SPR={},PROF={g:[[0,1],[.4,.36],[1,0]],f:[[0,1],[1,0]],l:[[0,1],[.5,.28],[1,0]]};
const mkCv=(w,h)=>{if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=w;c.height=h;return c}return null};
function sprite(col,prof){const key=col+prof;if(SPR[key]!==undefined)return SPR[key];const c=mkCv(64,64);if(!c)return SPR[key]=null;const x=c.getContext('2d'),[r,gg,b]=hex(col),q=x.createRadialGradient(32,32,0,32,32,32);
  for(const[o,a] of PROF[prof])q.addColorStop(o,`rgba(${r},${gg},${b},${a})`);x.fillStyle=q;x.fillRect(0,0,64,64);return SPR[key]=c}
// blob: Leuchtfleck Radius r, Deckkraft al (Mischmodus setzt der Aufrufer)
function blob(g,x,y,r,col,prof,al){if(al<=.004)return;const c=sprite(col,prof);if(!c){const[a,b,d]=hex(col),q=g.createRadialGradient(x,y,0,x,y,r);for(const[o,v] of PROF[prof])q.addColorStop(o,`rgba(${a},${b},${d},${v*al})`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);return}
  const ga=g.globalAlpha;g.globalAlpha=ga*Math.min(1,al);g.drawImage(c,x-r,y-r,2*r,2*r);g.globalAlpha=ga}
let CONE;function beamSprite(){if(CONE!==undefined)return CONE;const c=mkCv(120,64);if(!c)return CONE=null;const x=c.getContext('2d');x.scale(4,4);const L=0,len=26,y0=8;
  const q=x.createRadialGradient(L,y0,0,L+len*.5,y0,len*.75);q.addColorStop(0,'rgba(255,244,210,1)');q.addColorStop(.6,'rgba(255,236,190,.24)');q.addColorStop(1,'rgba(255,236,190,0)');
  x.fillStyle=q;x.beginPath();x.moveTo(L,y0-.6);x.lineTo(L+len,y0-len*.28);x.quadraticCurveTo(L+len*1.08,y0,L+len,y0+len*.28);x.lineTo(L,y0+.6);x.closePath();x.fill();return CONE=c}
function glow(g,x,y,r,col='#ffd98a',k=1){if(k<=.01)return;g.save();g.globalCompositeOperation='lighter';blob(g,x,y,r,col,'g',.55*k);g.restore()}
// Anteil beleuchteter Fenster nach Uhrzeit: Abend viel, tiefe Nacht wenig, Morgen etwas
function winShare(h){if(h>=17&&h<23)return .75-(h-17)*.05;if(h>=23||h<5)return .18;if(h<7.5)return .45;return .1}
// Fenster eines Gebäudes (gleiche Transformation wie building). o={time (s), share}
function windows(g,t,l,seed,a=0,o={}){const k=DAY.lightsOn;if(k<.02)return;const[w,h]=size(t,l,seed);const time=o.time||0,share=o.share??winShare(DAY.h);
  const office=('BPA'.includes(t[0])&&t.length<=2)||t==='HH',step=office?4:Math.max(7,w/3),warm=office?'#fff1c8':'#ffcf7a';g.save();g.globalCompositeOperation='lighter';
  const edge=(x0,y0,x1,y1,side)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.floor(L/step));for(let i=0;i<n;i++){const f=(i+.5)/n,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;
      const on=hash(seed,i+side*31,Math.floor(time/(25+hash(seed,i,side)*50)))<share;if(!on)continue;const fl=office?1:.85+.15*Math.sin(time*2+i);
      g.fillStyle=`rgba(255,215,140,${(.9*k*fl).toFixed(3)})`;if(side%2===0)g.fillRect(x-1.3,y-.7,2.6,1.4);else g.fillRect(x-.7,y-1.3,1.4,2.6);
      const[nx,ny]=side===0?[0,-1]:side===1?[1,0]:side===2?[0,1]:[-1,0];blob(g,x+nx*2.5,y+ny*2.5,office?4:6,'#ffc469','f',(office?.18:.3)*k)}};
  edge(-w/2+1,-h/2,w/2-1,-h/2,0);edge(w/2-1,h/2,-w/2+1,h/2,2);if(office||h>26){edge(w/2,-h/2+1,w/2,h/2-1,1);edge(-w/2,h/2-1,-w/2,-h/2+1,3)}
  if(office&&w>20)for(let i=0;i<w*h/40;i++){if(hash(seed,i,99+Math.floor(time/40))>share*.6)continue;const x=-w/2+3+hash(seed,i,1)*(w-6),y=-h/2+3+hash(seed,i,2)*(h-6);g.fillStyle=`rgba(255,240,200,${(.25*k).toFixed(3)})`;g.fillRect(x,y,1.4,1.4)}
  if(t==='HH'){const sp=spec(t,l,seed);if(sp.lights)for(const q of sp.lights){const kk=k; // Hochhaus: Oberlichter leuchten, Eckleuchten, Warnlicht blinkt
      if(q[0]==='s'){g.fillStyle=`rgba(200,235,255,${(.55*kk).toFixed(3)})`;g.fillRect(q[1],q[2],q[3],q[4]);blob(g,q[1]+q[3]/2,q[2]+q[4]/2,9,'#9fd2ff','l',.35*kk)}
      else if(q[0]==='l'){circ(g,q[1],q[2],.9,`rgba(255,235,170,${kk.toFixed(3)})`);blob(g,q[1],q[2],6,'#ffd98a','l',.4*kk)}
      else{const on=Math.sin(time*3.2+q[1])>.1?1:.15;circ(g,q[1],q[2],1.1,`rgba(255,70,50,${(on*kk).toFixed(3)})`);blob(g,q[1],q[2],8,'#ff3a28','g',.55*on*kk)}}
    const[w2,h2]=size(t,l,seed);blob(g,0,0,Math.max(w2,h2)*.8,'#ffcf7a','f',.2*k)}   // Lichtschein rund um den Turm
  g.restore()}
// Strassenlaterne: Mast mit Leuchte. Tagsüber sichtbar, nachts Lichtkreis. Ursprung = Mastfuss, Leuchte bei +y (über der Fahrbahn)
function lamp(g,a=0,o={}){const reach=o.reach??4;const[sx,sy]=sv(a,6);if(o.part!=='light'){g.strokeStyle=PAL.shadow;g.lineWidth=.8;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx,reach+sy);g.stroke();
  g.strokeStyle='#4a4f55';g.lineWidth=.8;g.beginPath();g.moveTo(0,0);g.lineTo(0,reach);g.stroke();circ(g,0,0,.9,'#3f4448');
  const k=DAY.lightsOn*(o.on??1);g.fillStyle=k>.1?'#fff3c8':'#8d9196';g.beginPath();g.ellipse(0,reach,1.4,.9,0,0,7);g.fill()}
  const k=DAY.lightsOn*(o.on??1);if(o.part==='light'&&k>.1){g.fillStyle='#fff3c8';g.beginPath();g.ellipse(0,reach,1.4,.9,0,0,7);g.fill()}
  if(k>.05&&o.part!=='pole'){g.save();g.globalCompositeOperation='lighter';blob(g,0,reach,o.r||20,'#ffe0a0','l',.5*k);g.restore()}}
// Laternen entlang eines Weges (beidseitig versetzt). seg={lv,pts}
function lampsAlong(g,seg,step=48,a=0,part){const hw=ROAD[seg.lv||2].w/2+2;walkPts(seg.pts,step,step*.3).forEach(([x,y,an],i)=>{const s=i%2?1:-1;g.save();g.translate(x-Math.sin(an)*hw*s,y+Math.cos(an)*hw*s);g.rotate(an+(s>0?Math.PI:0));lamp(g,a+an+(s>0?Math.PI:0),{reach:5,part});g.restore()})}
// Fahrzeuglicht im Fahrzeug-Koordinatensystem (+x vorne). L = halbe Länge, B = halbe Breite (Standard nach Typ)
const VLEN={car:[6,3],van:[7,3.4],truck:[9,4],bus:[12,4.5],tractor:[6,3.5],fire:[10.6,4.2],ambulance:[8.6,4.1],police:[6.6,3.6],tow:[9,3.9],bike:[3.2,1],tug:[3,2.4],fueltruck:[10,4],followme:[5,2.6],loco:[13,6],kompakt:[5,3.1],limo:[6.5,3.4],kombi:[6.8,3.5],suv:[6.6,4],pickup:[7.7,3.8],oldtimer:[6.2,3.3],taxi:[6.5,3.4],kasten:[8.5,4],pritsche:[8,3.8],kuehl:[8.5,4],kipper:[9,4],sattel:[16,4],postauto:[8,3.9],muell:[9.5,4.1],gelenkbus:[16,4.3],mofa:[3.2,1.3]};
function carLights(g,typ='car',o={}){const k=Math.max(DAY.lightsOn,o.force||0);if(k<.03)return;const[L,B]=VLEN[typ]||[6,3],len=o.beam??26;g.save();g.globalCompositeOperation='lighter';
  const cn=beamSprite();for(const s of[-1,1]){const y0=s*B*.6;
    if(cn){const ga=g.globalAlpha;g.globalAlpha=ga*.5*k;g.save();g.translate(L,y0);g.rotate(s*.04);g.scale(len/26,len/26);g.drawImage(cn,0,-8,30,16);g.restore();g.globalAlpha=ga}
    circ(g,L-.3,y0,.75,`rgba(255,250,225,${k.toFixed(3)})`)}
  const br=o.brake?1:.55;for(const s of[-1,1]){circ(g,-L+.3,s*B*.65,.65,`rgba(255,60,50,${(br*k).toFixed(3)})`);blob(g,-L,s*B*.65,o.brake?5:3,'#ff281e','f',.4*br*k)}
  if(o.blue){const p=Math.sin((o.t||0)*18)>0;glow(g,0,p?-1.5:1.5,8,'#4a8aff',k*.9)}g.restore()}
// Flutlicht für Sondergebäude: Kegel von (x,y) Richtung an, z.B. Kirchturm anstrahlen
function floodlight(g,x,y,tx,ty,o={}){const k=DAY.lightsOn;if(k<.03)return;const r=o.r||Math.hypot(tx-x,ty-y)*1.2;g.save();g.globalCompositeOperation='lighter';const q=g.createRadialGradient(tx,ty,0,tx,ty,o.spread||12);
  q.addColorStop(0,`rgba(255,236,200,${(.5*k).toFixed(3)})`);q.addColorStop(1,'rgba(255,236,200,0)');g.fillStyle=q;g.beginPath();g.arc(tx,ty,o.spread||12,0,7);g.fill();circ(g,x,y,.8,`rgba(255,250,220,${k})`);g.restore()}
// Sterne und Mond auf Wasserflächen? Nein: nur Mondglanz auf Wasser als dezente Linien
function moonGlint(g,x,y,len=30,t=0){const k=DAY.dark;if(k<.2)return;g.save();g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(200,215,255,${(.16*k).toFixed(3)})`;g.lineWidth=.8;g.lineCap='round';
  for(let i=0;i<5;i++){const yy=y+i*4+Math.sin(t+i)*.6,w=len*(.4+.6*Math.abs(Math.sin(i*1.7)))*(0.6+.4*Math.sin(t*1.5+i*2));g.beginPath();g.moveTo(x-w/2,yy);g.lineTo(x+w/2,yy);g.stroke()}g.restore()}
// ---------- Markt v2 (3 Stufen) ----------
function paving(g,x,y,w,h,kind,r){ // kind 0 Kies, 1 Kopfsteinbögen, 2 Platten mit Muster
  g.save();rr(g,x,y,w,h,kind?3:8);g.clip();
  if(kind===0){g.fillStyle='#d9c79e';g.fillRect(x,y,w,h);g.fillStyle='rgba(120,95,60,.22)';for(let i=0;i<w*h/14;i++)g.fillRect(x+r()*w,y+r()*h,1,1);
    g.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<w*h/30;i++)g.fillRect(x+r()*w,y+r()*h,1,1)}
  else if(kind===1){g.fillStyle=PAL.stone;g.fillRect(x,y,w,h);g.strokeStyle=PAL.stone2;g.lineWidth=.7;
    for(let yy=y;yy<y+h+6;yy+=5)for(let xx=x-((yy-y)/5%2)*4;xx<x+w+8;xx+=8){g.beginPath();g.arc(xx,yy,4,Math.PI,2*Math.PI);g.stroke()}}
  else{g.fillStyle='#d6cdb9';g.fillRect(x,y,w,h);g.strokeStyle='rgba(150,135,110,.35)';g.lineWidth=.6;
    for(let k=x;k<x+w;k+=6){g.beginPath();g.moveTo(k,y);g.lineTo(k,y+h);g.stroke()}for(let k=y;k<y+h;k+=6){g.beginPath();g.moveTo(x,k);g.lineTo(x+w,k);g.stroke()}
    g.strokeStyle='#b39c78';g.lineWidth=2;g.strokeRect(x+5,y+5,w-10,h-10)}
  g.restore()}
function fountain(g,x,y,R,a,big){shadowCirc(g,x,y,R,a,1.6);
  if(big){g.save();g.translate(x,y);g.beginPath();for(let i=0;i<16;i++){const an=i/16*Math.PI*2,rr2=i%2?R:R*.9;g.lineTo(Math.cos(an)*rr2,Math.sin(an)*rr2)}g.closePath();g.fillStyle=PAL.stone2;g.fill();g.restore()}
  else circ(g,x,y,R,PAL.stone2);
  circ(g,x,y,R-1.6,'#5f9fc4');circ(g,x-R*.15,y-R*.15,R*.6,'#82b9d6');
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.6;for(const k of[.45,.75]){g.beginPath();g.arc(x,y,(R-1.6)*k,0,7);g.stroke()}
  if(big){shadowCirc(g,x,y,R*.3,a,3);circ(g,x,y,R*.3,PAL.stone);circ(g,x,y,R*.16,'#82b9d6')}
  circ(g,x,y,1.4,'#fff');g.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<8;i++){const an=i*.785;g.fillRect(x+Math.cos(an)*R*.42-.5,y+Math.sin(an)*R*.42-.5,1,1)}}
const GOODS=['#e0a63a','#c8553d','#6fae4a','#e8c240','#a8483a','#f2efe6','#d98b3a','#8a6aa8'];
function stall(g,x,y,w,h,col,a,r){ // Marktstand, Front -y; Ware vorne, gestreifte Plane darüber
  g.fillStyle=PAL.wood2;g.fillRect(x+1,y-3,w-2,3.2);for(let k=x+2;k<x+w-2;k+=2.4){g.fillStyle=GOODS[(r()*GOODS.length)|0];circ(g,k+1,y-1.5,1,g.fillStyle)}
  shadowRect(g,x,y,w,h,a,2.4,.5);for(let k=0,i=0;k<w;k+=2.4,i++){g.fillStyle=i%2?'#f6f1e6':col;g.fillRect(x+k,y,Math.min(2.4,w-k),h)}
  g.fillStyle=lit('#888',0,-1,a)>'#888'?'rgba(255,255,255,.18)':'rgba(0,0,0,.1)';g.fillRect(x,y,w,h/2);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,y+h/2-.3,w,.6);
  g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x,y+h-.8,w,.8)}
function cart(g,x,y,col,a){shadowRect(g,x,y,8,5,a,1.5,1);g.fillStyle=PAL.wood;g.fillRect(x,y,8,5);g.fillStyle=col;for(let i=0;i<6;i++)circ(g,x+1.5+(i%3)*2.5,y+1.5+(i/3|0)*2,1,col);
  g.fillStyle='#3a2a24';g.fillRect(x+1,y-.8,2,.8);g.fillRect(x+5,y-.8,2,.8);g.fillRect(x+1,y+5,2,.8);g.fillRect(x+5,y+5,2,.8)}
function marketLamp(g,x,y,a){shadowCirc(g,x,y,1.2,a,4);circ(g,x,y,1.3,'#3f4448');circ(g,x-.3,y-.3,.6,'#f4e3a0')}
function bollards(g,x,w,y,a){for(let k=x+3;k<x+w-2;k+=7){shadowCirc(g,k,y,.9,a,1);circ(g,k,y,1,'#6d7176')}}
const SCOL=['#c8553d','#3d74c8','#4f9c8f','#d9a43a','#8a6aa8','#6fae4a'];
// ---------- Bauernhof mit Ausbaustufen ----------
// farmUp(g,{ups,seed,a,t}) zeichnet einen Hof um den Ursprung, Front (Strasse) bei -y, fester Platz 100x80 (FARM_UP.w/h).
// ups = Liste gekaufter Ausbauten in beliebiger Reihenfolge, z. B. ['silo','scheune']. Jeder Ausbau hat einen festen Platz.
// FARM_UP.list = [{id,name,info}] Vorschlag für die Reihenfolge. t (Sekunden) bewegt Tiere, Windrad, Rauch nicht (Rauch macht ANIM über chimney).
const FARM_UP={w:100,h:80,list:[
  {id:'silo',name:'Silo',info:'Zwei Futtersilos mit Förderband'},
  {id:'scheune',name:'Scheune',info:'Grosse Holzscheune mit Heuboden'},
  {id:'stall',name:'Kuhstall',info:'Stall mit Weide und Kühen'},
  {id:'maschinen',name:'Maschinenhalle',info:'Offene Halle mit Traktor und Anhänger'},
  {id:'garten',name:'Gewächshaus',info:'Gewächshaus und Gemüsebeete'},
  {id:'hofladen',name:'Hofladen',info:'Kleiner Laden an der Strasse'},
  {id:'windrad',name:'Windrad',info:'Windrad hinter dem Hof'}]};
// Varianten je seed: gespiegelter Hof, Seitentausch (Weide/Stall, Gewächshaus, Maschinenhalle), 3 Hausformen, 8 Dachfarben, 5 Scheunenfarben
const ROOFS=['#a04a32','#8a3a2a','#b5553a','#5f6f7d','#7a5a44','#9a4f3f','#6d7f58','#8a6d3b'],BARNS=['#8a5232','#a8452f','#6e5a48','#b08a4a','#7b6a58'],SHEDS=['#7a5230','#8a6a48','#6a4a30'];
function farmVar(seed){const v=rng((seed||1)*7919+13);v();return{mir:v()<.5,sw:v()<.5,house:(v()*3)|0,roof:(v()*ROOFS.length)|0,barn:(v()*BARNS.length)|0,shed:(v()*SHEDS.length)|0,awn:(v()*SCOL.length)|0}}
// Position des Kamins im Hofsystem (für den Rauch): [x,y] relativ zum Hofmittelpunkt
function farmChimney(seed){const V=farmVar(seed),c=[[-14,-30],[-20,-28],[-14,-30]][V.house];return[V.mir?-c[0]:c[0],c[1]]}
function farmUp(g,o={}){const V=farmVar(o.seed),a0=o.a||0;
  if(V.mir){g.save();g.scale(-1,1);farmDraw(g,o,V,-a0-Math.PI/2);g.restore()}else farmDraw(g,o,V,a0)}
function farmDraw(g,o,V,a){const U=new Set(o.ups||[]),t=o.t||0,r=rng((o.seed||1)*131+7),n=U.size;
  const roof=ROOFS[V.roof],wall='#efe6d2';
  // Seitentausch einer Gruppe: gespiegelt zeichnen, Licht/Schatten folgen
  const side=fn=>{if(!V.sw){fn();return}g.save();g.scale(-1,1);const a1=a;a=-a-Math.PI/2;fn();a=a1;g.restore()};
  // Hofplatz wächst mit den Ausbauten
  g.fillStyle=PAL.yard;rr(g,-34-n*2,-36,56+n*4,40+n*4,8);g.fill();g.fillStyle='rgba(120,90,50,.12)';for(let i=0;i<220+n*60;i++)g.fillRect(-34-n*2+r()*(56+n*4),-36+r()*(40+n*4),1,1);
  // Zufahrt zur Strasse
  g.fillStyle=PAL.path;g.fillRect(-6,-40,10,8);g.fillStyle=PAL.path2;g.fillRect(-6,-40,1.2,8);g.fillRect(2.8,-40,1.2,8);
  // Windrad hinten links (zuerst, steht hinter allem)
  const WX=-2,WY=31;if(U.has('windrad')){shadowCirc(g,WX,WY,2.6,a,8);circ(g,WX,WY,2.6,'#e8e8e4');circ(g,WX,WY,1.2,'#c4c9cb')}
  // Weide mit Kühen (Kuhstall)
  side(()=>{
  if(U.has('stall')){g.fillStyle=lighten(PAL.grass,.06);rr(g,2,20,46,19,3);g.fill();paddock(g,2,20,46,19,a);
    for(let i=0;i<3;i++){g.save();const cx=10+i*13+Math.sin(t*.3+i)*2,cy=27+(i%2)*6;g.translate(cx,cy);g.rotate(.4+i*1.7+Math.sin(t*.2+i)*.3);animal(g,'cow',{seed:i+3,t:t*.2,a:a+.4+i*1.7});g.restore()}
    for(let i=0;i<2;i++){g.save();g.translate(36+i*6+Math.sin(t*.25+i)*1.5,24+i*8);g.rotate(2.2+i*2.4);g.scale(.8,.8);animal(g,'sheep',{seed:i+11,t:t*.2,a:a+2.2+i*2.4});g.restore()}
    // Stall: langes Gebäude mit Lichtfirst und Lüftern
    gable(g,4,4,40,13,roof,a,'x',3.5);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(6,10,36,1);for(const x of[12,24,36])box(g,x-1.6,8.6,3.2,3.2,'#c4c9cb',a,1);
    g.fillStyle='#8a5a3a';g.fillRect(44,7,1.4,7);dung(g,36,-4,a)}
  // Gewächshaus und Beete
  if(U.has('garten')){greenhouse(g,-48,22,18,14,a);beds(g,-28,24,20,12,r);g.fillStyle='#8f6e46';box(g,-28,37,4,2.5,'#5a8f4a',a,.8)}
  // Maschinenhalle: offene Halle, Traktor, Anhänger, Fässer
  if(U.has('maschinen')){const hx=-46,hy=2;longShadow(g,hx,hy,26,16,a,5,1);g.fillStyle='#5a5f64';g.fillRect(hx,hy,26,16);
    g.save();g.translate(hx+9,hy+8);g.rotate(Math.PI);vehicle(g,'tractor',{a:a+Math.PI,trailer:false,col:'#3f8a3f'});g.restore();
    g.save();g.translate(hx+20,hy+8);g.rotate(Math.PI);trailer(g,'cart',{a:a+Math.PI,cargo:'hay',load:2});g.restore();
    flatRoof(g,hx,hy,26,5,'#8d9196',a,0);for(let k=0;k<4;k++){g.fillStyle=k%2?'#9aa0a4':'#848a8e';g.fillRect(hx+k*6.5,hy,6.5,5)}
    for(const x of[hx,hx+25])g.fillStyle='#3a3f44',g.fillRect(x,hy+5,1,11);box(g,hx+27,hy+11,3,3,'#3d74c8',a,1);box(g,hx+27,hy+6,3,3,'#c8553d',a,1)}
  });
  // Scheune: gross, Holz, Tor mit Kreuz, Heuboden-Luke, Ballen
  if(U.has('scheune')){const bx=4,by=-36,bw=28,bh=24;gable(g,bx,by,bw,bh,BARNS[V.barn],a,'y',5);
    g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.6;for(let y=by+3;y<by+bh;y+=3){g.beginPath();g.moveTo(bx+1,y);g.lineTo(bx+bw-1,y);g.stroke()}
    g.fillStyle='#f2efe6';g.fillRect(bx+bw/2-.6,by,1.2,bh);box(g,bx+bw/2-3.5,by+bh-6,7,6,'#6e3e24',a,0);g.strokeStyle='#f2efe6';g.lineWidth=.6;g.strokeRect(bx+bw/2-3.5,by+bh-6,7,6);g.beginPath();g.moveTo(bx+bw/2-3.5,by+bh-6);g.lineTo(bx+bw/2+3.5,by+bh);g.moveTo(bx+bw/2+3.5,by+bh-6);g.lineTo(bx+bw/2-3.5,by+bh);g.stroke();
    g.fillStyle='#e2c46e';g.fillRect(bx+bw/2-2,by+2,4,3);bales(g,bx+bw+3,by+bh-2,3,a);wrapBales(g,bx+bw+1,by+bh+5,2,a)
    // Auslauf neben der Scheune: Schweine und Ziege
    g.fillStyle=lighten(PAL.grass,.04);rr(g,28,-8,20,22,3);g.fill();paddock(g,28,-8,20,22,a);
    g.save();g.translate(36+Math.sin(t*.4)*1.5,-1);g.rotate(.7);animal(g,'pig',{seed:5,t:t*.2,a:a+.7});g.restore();g.save();g.translate(41,7+Math.sin(t*.3)*1.2);g.rotate(-2.2);animal(g,'pig',{seed:6,t:t*.2,a:a-2.2});g.restore();g.save();g.translate(33,10);g.rotate(1.9);g.scale(.85,.85);animal(g,'goat',{seed:7,t:t*.2,a:a+1.9});g.restore()}
  else{// kleiner Schopf mit Holzstapel
    gable(g,8,-30,12,10,SHEDS[V.shed],a,'x',3);box(g,22,-28,6,7,'#9a6a3e',a,1.5);g.fillStyle='#e0c08a';for(let i=0;i<3;i++)circ(g,25,-26.5+i*2.2,.7,'#e0c08a')}
  // Silos: zwei Zylinder mit Kuppel, Leiter, Förderband zur Scheune
  if(U.has('silo')){const s1=[40,-30],s2=[40,-17];
    g.strokeStyle='#8d9196';g.lineWidth=1.6;g.beginPath();g.moveTo(s1[0],s1[1]);g.lineTo(U.has('scheune')?32:28,-22);g.stroke();g.strokeStyle='#6a7076';g.lineWidth=.4;g.setLineDash([.6,.6]);g.beginPath();g.moveTo(s1[0],s1[1]);g.lineTo(U.has('scheune')?32:28,-22);g.stroke();g.setLineDash([]);
    for(const[[x,y],R] of[[s2,5],[s1,6]]){silo(g,x,y,R,a);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.4;for(const k of[.55,.8])g.beginPath(),g.arc(x,y,R*k,0,7),g.stroke();circ(g,x-R*.25,y-R*.25,R*.25,'#eef0f0');
      g.fillStyle='#55595e';g.fillRect(x+R-1,y-.6,2,1.2);g.fillStyle='#3d74c8';g.fillRect(x-R*.15,y-R-.1,R*.3,.9)}}
  // Wohnhaus: Satteldach, Kamin, Gartenbank, Blumen, Hühner
  let hb=-16;// Unterkante des Hauses
  if(V.house===1){gable(g,-34,-34,18,24,roof,a,'y',4);chimneyDraw(g,-20,-28,a);hb=-10}
  else{gable(g,-34,-34,26,18,roof,a,'x',4);chimneyDraw(g,-14,-30,a);if(V.house===2)gable(g,-8,-30,10,14,lighten(roof,.06),a,'y',3)}
  box(g,-31,hb+1.5,4,2,'#8a5a3a',a,.8);
  g.fillStyle='#e8c240';for(let i=0;i<5;i++)circ(g,-32+i*4,hb+3.5,.9,['#e8c240','#d8453a','#f6b6c8','#ffffff','#8a6aa8'][i]);
  coop(g,-46,-24,a);for(let i=0;i<3;i++){g.save();g.translate(-42+i*3.5+Math.sin(t*1.3+i)*1.2,-12+(i%2)*2);g.rotate(i*2+Math.sin(t+i));animal(g,'chicken',{seed:i+1,t,a:a+i*2});g.restore()}
  side(()=>{
  if(!U.has('maschinen')){g.save();g.translate(8,-3);g.rotate(Math.PI*.9);vehicle(g,'tractor',{a:a+Math.PI*.9,trailer:false,col:'#c94a35'});g.restore()}
  if(!U.has('garten')){beds(g,-46,12,12,8,r)}});
  // Hofladen vorne an der Strasse
  if(U.has('hofladen')){const lx=-26,ly=-40;gable(g,lx-12,ly-1,12,7,'#c8553d',a,'x',2.5);awning(g,lx-12,ly-3.2,12,2.4,SCOL[V.awn],a);
    for(let i=0;i<4;i++)circ(g,lx-10.5+i*3,ly-4.3,.9,GOODS[i]);cart(g,lx+2,ly,'#e0a63a',a);for(let i=0;i<2;i++){g.save();g.translate(-10+i*5+Math.sin(t*.9+i)*1,-37.5+i*.8);g.rotate(1.2+i*2.5);g.scale(.8,.8);animal(g,'goose',{seed:i+8,t,a:a+1.2+i*2.5});g.restore()}sign(g,lx-15,ly+3,'#f6e7c8',a,(x,y)=>{circ(g,x,y,1.2,'#d8453a')})}
  if(U.has('windrad')){g.save();g.translate(WX-2,WY-2);g.rotate(t*1.4);for(let k=0;k<3;k++){g.rotate(2.094);g.fillStyle=PAL.shadow;g.beginPath();g.ellipse(9+3,3,9,1.3,0,0,7);g.fill();g.fillStyle='#f4f4f0';g.beginPath();g.ellipse(9,0,9,1.2,0,0,7);g.fill();g.fillStyle='#c8553d';g.fillRect(16.5,-.9,1.5,1.8)}circ(g,0,0,1.4,'#dcdcd6');g.restore()}
  // Briefkasten und Zaun an der Strasse
  box(g,6,-39.5,2.4,1.8,'#d8302a',a,1)}
// ---------- Marktplatz als freie Fläche ----------
// plaza(g,poly,{lv:1|2|3,seed,a}) zeichnet den Markt in ein beliebiges Polygon (Weltkoordinaten): Belag je Stufe, Randstein, Naht,
// Stände entlang der Ränder (Ware zeigt nach innen), Brunnen (lv1 Ziehbrunnen, lv2 Brunnen, lv3 Brunnen + Markthalle am längsten Rand).
// Keine Menschen: die kommen aus ANIM.crowd. Gibt {spots:[[x,y],..] freie Stellen für Leute, hall:{x,y,an,w,h}|null, fountain:[x,y,R]} zurück.
// plazaFit(poly,lv) -> {ok, fehlt:''|Text, area, need, inner} ob die Fläche für die Stufe reicht.
const PLZ={1:{min:2200,R:5,inner:12,pave:0},2:{min:5000,R:11,inner:16,pave:1},3:{min:9000,R:9,inner:14,pave:2,hw:64,hh:24}};
function plArea(p){let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
function plInside(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function plEdgeDist(p,x,y){let m=1e9;for(let i=0;i<p.length;i++){const[ax,ay]=p[i],[bx,by]=p[(i+1)%p.length],dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/L));m=Math.min(m,Math.hypot(ax+dx*t-x,ay+dy*t-y))}return m}
function plClear(p,x,y){return plInside(p,x,y)?plEdgeDist(p,x,y):-1}
function plBox(p){const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
// grösster Innenkreis (grob per Raster), optional mit Sperrkreisen
function plPole(p,block=[],step=3){const[x0,y0,x1,y1]=plBox(p);let best=[0,0,-1];for(let y=y0+step/2;y<y1;y+=step)for(let x=x0+step/2;x<x1;x+=step){let d=plClear(p,x,y);if(d<=0)continue;for(const[bx,by,br] of block)d=Math.min(d,Math.hypot(x-bx,y-by)-br);if(d>best[2])best=[x,y,d]}return best}
function plHall(p,w,h){// Halle parallel zur längsten Kante, 3 px nach innen; prüft alle Ecken
  const ord=p.map((a,i)=>{const b=p[(i+1)%p.length];return[Math.hypot(b[0]-a[0],b[1]-a[1]),i]}).sort((a,b)=>b[0]-a[0]);const ccw=plArea(p)>0;
  for(const[len,i] of ord){if(len<w*.8)break;const a=p[i],b=p[(i+1)%p.length],an=Math.atan2(b[1]-a[1],b[0]-a[0]),nx=ccw?-Math.sin(an):Math.sin(an),ny=ccw?Math.cos(an):-Math.cos(an);
    for(const f of[.5,.4,.6,.3,.7])for(const ins of[h/2+4,h/2+8]){const cx=a[0]+(b[0]-a[0])*f+nx*ins,cy=a[1]+(b[1]-a[1])*f+ny*ins;let ok=true;
      for(const[u,v] of[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2],[0,0]]){const X=cx+Math.cos(an)*u-Math.sin(an)*v,Y=cy+Math.sin(an)*u+Math.cos(an)*v;if(plClear(p,X,Y)<1.5){ok=false;break}}
      if(ok){// Front (Eingang) zeigt zur Platzmitte: lokale -y zeigt nach innen
        return{x:cx,y:cy,an:Math.atan2(-nx,ny)+Math.PI,w,h}}}}return null}
function plazaFit(poly,lv=1){const P=PLZ[lv]||PLZ[1],area=Math.abs(plArea(poly));if(area<P.min)return{ok:false,fehlt:`Zu wenig Platz: ${Math.round(area)} von ${P.min} px²`,area,need:P.min,inner:0};
  let block=[],hall=null;if(lv===3){hall=plHall(poly,P.hw,P.hh);if(!hall)return{ok:false,fehlt:'Die Markthalle passt nicht hinein (braucht eine gerade Seite von etwa 70 px)',area,need:P.min,inner:0};block=[[hall.x,hall.y,Math.hypot(P.hw,P.hh)/2]]}
  const pole=plPole(poly,block);if(pole[2]<P.inner)return{ok:false,fehlt:lv===1?'Der Platz ist zu schmal':`Der Brunnen passt nicht (braucht ${P.inner*2} px freien Durchmesser)`,area,need:P.min,inner:pole[2]};
  return{ok:true,fehlt:'',area,need:P.min,inner:pole[2]}}
function marketHall(g,w,h,a,r){// um den Ursprung, Front -y
  const x=-w/2,y=-h/2;longShadow(g,x,y,w,h,a,7,1);const rc=['#6f9a94','#7d8f9a','#8a9a86'][(r()*3)|0];
  for(let k=0;k<6;k++){const f=[.28,.2,.1,-.05,-.16,-.26][k];g.fillStyle=f>0?lighten(rc,f):darken(rc,-f);g.fillRect(x,y+k*h/6,w,h/6+.2)}
  g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=.7;for(let k=x+8;k<x+w-4;k+=8){g.beginPath();g.moveTo(k,y+1);g.lineTo(k,y+h-1);g.stroke()}
  g.fillStyle='#a9cde3';g.fillRect(x+4,-1.5,w-8,3);g.strokeStyle='rgba(60,80,95,.6)';g.lineWidth=.6;for(let k=x+6;k<x+w-4;k+=5){g.beginPath();g.moveTo(k,-1.5);g.lineTo(k,1.5);g.stroke()}
  g.strokeStyle=darken(rc,.35);g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);
  for(const ex of[x-1,x+w-9])box(g,ex,-h/2+5,10,h-10,'#b9a88c',a,3);
  // Eingang mit Markise zur Platzseite
  g.fillStyle='#e8c240';g.fillRect(-10,y-1.6,20,1.6);awning(g,-8,y-4.5,16,3,'#c8553d',a)}
function plazaPave(g,p,kind,r,P0){const[x0,y0,x1,y1]=plBox(p),w=x1-x0,h=y1-y0;
  if(kind===0){g.fillStyle='#d9c79e';g.fillRect(x0,y0,w,h);g.fillStyle='rgba(120,95,60,.22)';for(let i=0;i<w*h/14;i++)g.fillRect(x0+r()*w,y0+r()*h,1,1);g.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<w*h/30;i++)g.fillRect(x0+r()*w,y0+r()*h,1,1);
    g.fillStyle='rgba(150,120,80,.18)';for(let i=0;i<6;i++){g.beginPath();g.ellipse(x0+r()*w,y0+r()*h,4+r()*6,2+r()*3,r()*3,0,7);g.fill()}}
  else if(kind===1){g.fillStyle=PAL.stone;g.fillRect(x0,y0,w,h);g.strokeStyle=PAL.stone2;g.lineWidth=.7;for(let yy=y0;yy<y1+6;yy+=5)for(let xx=x0-((yy-y0)/5%2)*4;xx<x1+8;xx+=8){g.beginPath();g.arc(xx,yy,4,Math.PI,2*Math.PI);g.stroke()}}
  else{g.fillStyle='#d6cdb9';g.fillRect(x0,y0,w,h);g.strokeStyle='rgba(150,135,110,.35)';g.lineWidth=.6;for(let k=x0;k<x1;k+=6){g.beginPath();g.moveTo(k,y0);g.lineTo(k,y1);g.stroke()}for(let k=y0;k<y1;k+=6){g.beginPath();g.moveTo(x0,k);g.lineTo(x1,k);g.stroke()}
    // Rosette um den Brunnen
    if(P0){g.strokeStyle='#b39c78';g.lineWidth=1.6;for(const rr2 of[P0[2]+5,P0[2]+11]){g.beginPath();g.arc(P0[0],P0[1],rr2,0,7);g.stroke()}g.lineWidth=.8;for(let i=0;i<16;i++){const an=i/16*6.283;g.beginPath();g.moveTo(P0[0]+Math.cos(an)*(P0[2]+5),P0[1]+Math.sin(an)*(P0[2]+5));g.lineTo(P0[0]+Math.cos(an)*(P0[2]+11),P0[1]+Math.sin(an)*(P0[2]+11));g.stroke()}}}}
function insetPoly(p,d){const c=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]);const ccw=plArea(p)>0,n=p.length,out=[];
  for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],cpt=p[(i+1)%n];const nrm=(u,v)=>{const dx=v[0]-u[0],dy=v[1]-u[1],L=Math.hypot(dx,dy)||1;return ccw?[-dy/L,dx/L]:[dy/L,-dx/L]};
    const n1=nrm(a,b),n2=nrm(b,cpt);let mx=n1[0]+n2[0],my=n1[1]+n2[1];const ml=Math.hypot(mx,my)||1;mx/=ml;my/=ml;const cs=Math.max(.35,mx*n1[0]+my*n1[1]);out.push([b[0]+mx*d/cs,b[1]+my*d/cs])}return out}
// Philipp 18.12.: Eckige Ecken, damit der Platz bündig an Strassen anliegt
function sharpPoly(g,p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}
function plaza(g,poly,o={}){const lv=Math.max(1,Math.min(3,o.lv||1)),P=PLZ[lv],r=rng((o.seed||1)*977+lv),a=o.a||0;
  const res={spots:[],hall:null,fountain:null};
  // Planung: Halle, Brunnen
  let block=[];if(lv===3){const h=plHall(poly,P.hw,P.hh);if(h){res.hall=h;block.push([h.x,h.y,Math.hypot(P.hw,P.hh)/2+2])}}
  const pole=plPole(poly,block);const R=Math.max(3,Math.min(P.R,pole[2]-4));res.fountain=[pole[0],pole[1],R];
  // Randstein bzw. Grasrand, dann Belag geclippt
  g.save();g.lineJoin='miter';sharpPoly(g,poly,5);
  if(lv===1){g.strokeStyle=darken(PAL.grass,.08);g.lineWidth=3;g.stroke()}else{g.strokeStyle=darken(PAL.curb,.18);g.lineWidth=4.2;g.stroke();sharpPoly(g,poly,5);g.strokeStyle=PAL.curb;g.lineWidth=2.6;g.stroke()}
  sharpPoly(g,poly,5);g.save();g.clip();plazaPave(g,poly,P.pave,r,lv===3?res.fountain:null);
  if(lv>=2){const ip=insetPoly(poly,4.5);g.strokeStyle=lv===3?'#b39c78':PAL.stone2;g.lineWidth=lv===3?2:1.4;sharpPoly(g,ip,4);g.stroke()}
  g.restore();
  // Naht
  g.setLineDash([3,2.5]);g.strokeStyle=PAL.stitch;g.lineWidth=1;sharpPoly(g,insetPoly(poly,2.2),4);g.stroke();g.setLineDash([]);g.restore();
  // Halle
  if(res.hall){const h=res.hall;g.save();g.translate(h.x,h.y);g.rotate(h.an);marketHall(g,h.w,h.h,a+h.an,r);g.restore()}
  // Brunnen
  const[fx,fy]=pole,taken=[...block,[fx,fy,R+5]];
  if(lv===1){shadowCirc(g,fx,fy,R,a,2);circ(g,fx,fy,R,PAL.stone2);circ(g,fx,fy,R-1.6,'#4a7f9e');circ(g,fx-R*.2,fy-R*.2,R*.35,'#6a9fbe');box(g,fx+R-.5,fy-3,1.6,6,PAL.wood2,a,1.5)}
  else{fountain(g,fx,fy,R,a,lv>=2);if(R>=8)for(let k=0;k<4;k++){const an=k*1.571+.785,bx=fx+Math.cos(an)*(R+6),by=fy+Math.sin(an)*(R+6);if(plClear(poly,bx,by)>4){g.save();g.translate(bx,by);g.rotate(an+Math.PI/2);bench(g,-3,-.8,a+an);g.restore();taken.push([bx,by,4])}}}
  // Stände entlang der Kanten, Ware nach innen
  const ccw=plArea(poly)>0,cs=SCOL.slice().sort(()=>r()-.5);let si=0;const free=(x,y,rad)=>plClear(poly,x,y)>rad&&taken.every(([bx,by,br])=>Math.hypot(x-bx,y-by)>br+rad);
  const maxSt=Math.min(18,Math.round(Math.abs(plArea(poly))/(lv===1?450:lv===2?520:600)));
  for(let i=0;i<poly.length&&si<maxSt;i++){const A=poly[i],B=poly[(i+1)%poly.length],len=Math.hypot(B[0]-A[0],B[1]-A[1]);if(len<14)continue;const an=Math.atan2(B[1]-A[1],B[0]-A[0]),nx=ccw?-Math.sin(an):Math.sin(an),ny=ccw?Math.cos(an):-Math.cos(an);
    for(let d=8;d<len-8&&si<maxSt;d+=14){const cx=A[0]+(B[0]-A[0])*d/len+nx*9,cy=A[1]+(B[1]-A[1])*d/len+ny*9;if(!free(cx,cy,6.5))continue;
      g.save();g.translate(cx,cy);const ra=Math.atan2(ny,nx)+Math.PI/2;g.rotate(ra);stall(g,-5.5,-1.5,11,7,cs[si%cs.length],a+ra,r);g.restore();taken.push([cx,cy,7.5]);si++}}
  // zweite Reihe Rücken an Rücken im Inneren (grosse Plätze): kleine Inseln statt nur Randring
  if(lv>=2){const ip=insetPoly(poly,30),extra=Math.round(Math.abs(plArea(poly))/5500);let k=0;
    for(let i=0;i<ip.length&&k<extra;i++){const A=ip[i],B=ip[(i+1)%ip.length],len=Math.hypot(B[0]-A[0],B[1]-A[1]);if(len<24)continue;const an=Math.atan2(B[1]-A[1],B[0]-A[0]);
      for(let d=12;d<len-12&&k<extra;d+=30){const cx=A[0]+(B[0]-A[0])*d/len,cy=A[1]+(B[1]-A[1])*d/len;if(!free(cx,cy,14))continue;
        for(const s of[0,Math.PI]){g.save();g.translate(cx,cy);g.rotate(an+s);stall(g,-5.5,-7.3,11,7,cs[si++%cs.length],a+an+s,r);g.restore()}taken.push([cx,cy,10]);k++}}}
  // Kleinkram: Karren, Kisten, Schirme, Bäume in Ecken, Laternen
  const sc=(n,rad,f)=>{let k=0,tries=0;while(k<n&&tries++<80){const[x0,y0,x1,y1]=plBox(poly),x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);if(free(x,y,rad)){f(x,y);taken.push([x,y,rad+1]);k++}}};
  sc(lv===1?2:1,4,(x,y)=>cart(g,x-4,y-2.5,GOODS[(r()*GOODS.length)|0],a));
  sc(lv===1?3:2,3,(x,y)=>{crate(g,x-3,y-3,['#c89a5c','#b5854a'][(r()*2)|0],a)});
  if(lv===1)sc(1,3.5,(x,y)=>hay(g,x,y,a));
  if(lv>=2)sc(lv===2?3:4,3.6,(x,y)=>umbrella(g,x,y,cs[(r()*cs.length)|0],a));
  // Bäume in spitzen Ecken
  for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],m=poly[(i-1+poly.length)%poly.length];const v1=[m[0]-p[0],m[1]-p[1]],v2=[q[0]-p[0],q[1]-p[1]],cosA=(v1[0]*v2[0]+v1[1]*v2[1])/(Math.hypot(...v1)*Math.hypot(...v2)||1);
    if(cosA>-.2){const bx=p[0]+(v1[0]/Math.hypot(...v1)+v2[0]/Math.hypot(...v2))*7,by=p[1]+(v1[1]/Math.hypot(...v1)+v2[1]/Math.hypot(...v2))*7;if(free(bx,by,4)){g.save();g.translate(bx,by);tree(g,lv===1?6:5,(r()*99)|0,a);g.restore();taken.push([bx,by,6])}}}
  if(lv>=2){const L0=lens0([...poly,poly[0]]),tot=L0[L0.length-1];for(let d=10;d<tot;d+=lv===3?34:44){const[x,y,an]=at0([...poly,poly[0]],L0,d),nx=ccw?-Math.sin(an):Math.sin(an),ny=ccw?Math.cos(an):-Math.cos(an),lx=x+nx*3,ly=y+ny*3;if(free(lx,ly,1.5))marketLamp(g,lx,ly,a)}}
  // freie Stellen für Menschen
  const[x0,y0,x1,y1]=plBox(poly);for(let y=y0+4;y<y1;y+=7)for(let x=x0+4;x<x1;x+=7)if(free(x,y,2.5))res.spots.push([x,y]);
  return res}
Object.assign(VAR,{
 M1:[r=>({w:72,h:60,chim:[],draw:(g,a)=>{const W=72,H=60,x=-W/2,y=-H/2;paving(g,x,y,W,H,0,r);
   g.fillStyle='rgba(147,184,102,.7)';rr(g,x+W-24,y+H-22,22,20,8);g.fill();
   g.save();g.translate(x+W-13,y+H-12);tree(g,9,(r()*99)|0,a);g.restore();bench(g,x+W-28,y+H-6,a);
   // Brunnen mit Schwengel
   shadowCirc(g,x+14,y+H-14,5,a,2);circ(g,x+14,y+H-14,5,PAL.stone2);circ(g,x+14,y+H-14,3.4,'#4a7f9e');box(g,x+18,y+H-16,1.6,6,PAL.wood2,a,1.5);
   const cs=SCOL.slice().sort(()=>r()-.5);let i=0;
   for(const[sx,sy] of[[x+5,y+9],[x+20,y+9],[x+35,y+9],[x+50,y+9],[x+28,y+30],[x+43,y+30]])stall(g,sx,sy,12,7,cs[i++%cs.length],a,r);
   cart(g,x+6,y+26,'#e0a63a',a);hay(g,x+6,y+H-5,a);crate(g,x+56,y+22,'#c89a5c',a);crate(g,x+62,y+24,'#b5854a',a);
   
   stitch(g,x+2.5,y+2.5,W-5,H-5,6)}})],
 M2:[r=>({w:100,h:84,chim:[],draw:(g,a)=>{const W=100,H=84,x=-W/2,y=-H/2;paving(g,x,y,W,H,1,r);
   g.strokeStyle='#b0a58c';g.lineWidth=1.6;g.beginPath();g.arc(0,4,20,0,7);g.stroke();
   for(const[tx,ty] of[[x+8,y+8],[x+W-8,y+8],[x+8,y+H-8],[x+W-8,y+H-8]]){g.save();g.translate(tx,ty);tree(g,7,(r()*99)|0,a);g.restore()}
   fountain(g,0,4,11,a,true);for(const an of[0,1.57,3.14,4.71])bench(g,Math.cos(an)*17-3,4+Math.sin(an)*17-.8,a);
   const cs=SCOL.slice().sort(()=>r()-.5);let i=0;
   for(let k=0;k<5;k++)stall(g,x+18+k*13.5,y+11,11,7,cs[i++%6],a,r);
   for(const sy of[y+30,y+50])stall(g,x+6,sy,10,7,cs[i++%6],a,r),stall(g,x+W-16,sy,10,7,cs[i++%6],a,r);
   for(let k=0;k<3;k++)umbrella(g,x+28+k*22,y+H-12,cs[i++%6],a);
   cart(g,x+20,y+H-18,'#6fae4a',a);crate(g,x+W-28,y+H-20,'#c89a5c',a);
   for(const[lx,ly] of[[x+3,y+40],[x+W-3,y+40],[x+40,y+3],[x+60,y+3]])marketLamp(g,lx,ly,a);
   
   stitch(g,x+2.5,y+2.5,W-5,H-5,3)}})],
 M3:[r=>({w:132,h:108,chim:[],draw:(g,a)=>{const W=132,H=108,x=-W/2,y=-H/2;paving(g,x,y,W,H,2,r);
   // Markthalle hinten: Tonnendach mit Oberlicht, Seitenschiffe
   const hy=y+H-34,hx=x+20,hw=W-40;longShadow(g,hx,hy,hw,30,a,8,1);
   const rc=rcol(r,['#6f9a94','#7d8f9a','#8a9a86']);flatRoof(g,hx,hy+4,hw,22,lighten(rc,.2),a,0);
   for(let k=0;k<6;k++){const f=[.28,.2,.1,-.05,-.16,-.26][k];g.fillStyle=f>0?lighten(rc,f):darken(rc,-f);g.fillRect(hx,hy+k*5,hw,5)}g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=.7;for(let k=hx+8;k<hx+hw-4;k+=8){g.beginPath();g.moveTo(k,hy+1);g.lineTo(k,hy+29);g.stroke()}
   g.fillStyle='#a9cde3';g.fillRect(hx+4,hy+13.5,hw-8,3);g.strokeStyle='rgba(60,80,95,.6)';g.lineWidth=.6;for(let k=hx+6;k<hx+hw-4;k+=5){g.beginPath();g.moveTo(k,hy+13.5);g.lineTo(k,hy+16.5);g.stroke()}
   g.strokeStyle=darken(rc,.35);g.lineWidth=1;g.strokeRect(hx+.5,hy+.5,hw-1,29);
   for(const ex of[hx-1,hx+hw-9])box(g,ex,hy+9,10,12,'#b9a88c',a,3);g.fillStyle='#e8c240';g.fillRect(-10,hy-1.6,20,1.6);
   // Arkaden links und rechts: Häuser mit Laubengang zum Platz
   for(const s of[-1,1]){const ax=s<0?x:x+W-18;let yy=y+4;while(yy<y+H-40){const hh=Math.min(14+r()*6,y+H-40-yy),c=rcol(r,PAL.roof);
       shadowRect(g,ax,yy,18,hh,a,5,0);mansard(g,ax,yy,18,hh,c,a,0);yy+=hh}
     const cx=s<0?x+18:x+W-22;g.fillStyle='#8f8676';g.fillRect(cx,y+4,4,y+H-40-(y+4));g.fillStyle='#efe6d2';for(let k=y+6;k<y+H-42;k+=5)g.fillRect(cx+(s<0?2.6:0),k,1.4,1.4)}
   fountain(g,0,-6,13,a,true);g.strokeStyle='#b39c78';g.lineWidth=1.2;g.beginPath();g.arc(0,-6,22,0,7);g.stroke();
   for(let k=0;k<6;k++){const an=k*1.047+.5;if(Math.sin(an)>.8)continue;g.save();g.translate(Math.cos(an)*28,-6+Math.sin(an)*26);tree(g,4.5,k+7,a);g.restore()}
   const cs=SCOL.slice().sort(()=>r()-.5);let i=0;
   for(let k=0;k<4;k++)stall(g,x+28+k*12,y+12,10,6,cs[i++%6],a,r);for(let k=0;k<3;k++)stall(g,x+W-56+k*12,y+12,10,6,cs[i++%6],a,r);
   for(const[ux,uy] of[[x+28,y+H-44],[x+36,y+H-48],[x+W-34,y+H-44],[x+W-42,y+H-48]]){umbrella(g,ux,uy,'#2f5d8a',a)}
   bollards(g,x+18,W-36,y+2,a);for(const[lx,ly] of[[x+22,y+28],[x+W-22,y+28],[x+22,y+H-40],[x+W-22,y+H-40]])marketLamp(g,lx,ly,a);
   
   }})],
});
