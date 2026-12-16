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
  const office='BPA'.includes(t[0])&&t.length<=2,step=office?4:Math.max(7,w/3),warm=office?'#fff1c8':'#ffcf7a';g.save();g.globalCompositeOperation='lighter';
  const edge=(x0,y0,x1,y1,side)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.floor(L/step));for(let i=0;i<n;i++){const f=(i+.5)/n,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;
      const on=hash(seed,i+side*31,Math.floor(time/(25+hash(seed,i,side)*50)))<share;if(!on)continue;const fl=office?1:.85+.15*Math.sin(time*2+i);
      g.fillStyle=`rgba(255,215,140,${(.9*k*fl).toFixed(3)})`;if(side%2===0)g.fillRect(x-1.3,y-.7,2.6,1.4);else g.fillRect(x-.7,y-1.3,1.4,2.6);
      const[nx,ny]=side===0?[0,-1]:side===1?[1,0]:side===2?[0,1]:[-1,0];blob(g,x+nx*2.5,y+ny*2.5,office?4:6,'#ffc469','f',(office?.18:.3)*k)}};
  edge(-w/2+1,-h/2,w/2-1,-h/2,0);edge(w/2-1,h/2,-w/2+1,h/2,2);if(office||h>26){edge(w/2,-h/2+1,w/2,h/2-1,1);edge(-w/2,h/2-1,-w/2,-h/2+1,3)}
  if(office&&w>20)for(let i=0;i<w*h/40;i++){if(hash(seed,i,99+Math.floor(time/40))>share*.6)continue;const x=-w/2+3+hash(seed,i,1)*(w-6),y=-h/2+3+hash(seed,i,2)*(h-6);g.fillStyle=`rgba(255,240,200,${(.25*k).toFixed(3)})`;g.fillRect(x,y,1.4,1.4)}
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
const VLEN={car:[6,3],van:[7,3.4],truck:[9,4],bus:[12,4.5],tractor:[6,3.5],fire:[10.6,4.2],ambulance:[8.6,4.1],police:[6.6,3.6],tow:[9,3.9],bike:[3.2,1],tug:[3,2.4],fueltruck:[10,4],followme:[5,2.6],loco:[13,6]};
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
Object.assign(VAR,{
 M1:[r=>({w:72,h:60,chim:[],draw:(g,a)=>{const W=72,H=60,x=-W/2,y=-H/2;paving(g,x,y,W,H,0,r);
   g.fillStyle='rgba(147,184,102,.7)';rr(g,x+W-24,y+H-22,22,20,8);g.fill();
   g.save();g.translate(x+W-13,y+H-12);tree(g,9,(r()*99)|0,a);g.restore();bench(g,x+W-28,y+H-6,a);
   // Brunnen mit Schwengel
   shadowCirc(g,x+14,y+H-14,5,a,2);circ(g,x+14,y+H-14,5,PAL.stone2);circ(g,x+14,y+H-14,3.4,'#4a7f9e');box(g,x+18,y+H-16,1.6,6,PAL.wood2,a,1.5);
   const cs=SCOL.slice().sort(()=>r()-.5);let i=0;
   for(const[sx,sy] of[[x+5,y+9],[x+20,y+9],[x+35,y+9],[x+50,y+9],[x+28,y+30],[x+43,y+30]])stall(g,sx,sy,12,7,cs[i++%cs.length],a,r);
   cart(g,x+6,y+26,'#e0a63a',a);hay(g,x+6,y+H-5,a);crate(g,x+56,y+22,'#c89a5c',a);crate(g,x+62,y+24,'#b5854a',a);
   for(const[px,py,c] of[[x+12,y+6],[x+30,y+5,'#c8553d'],[x+44,y+21],[x+24,y+22,'#3d74c8'],[x+38,y+45],[x+50,y+40,'#e8c240']])person(g,c||'#3a3f44',px,py);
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
   for(const[px,py,c] of[[-20,-16],[-6,-18,'#c8553d'],[14,-15],[30,-14,'#3d74c8'],[-28,2],[24,10,'#e8c240'],[-14,24],[8,28,'#4f9c8f'],[-34,20],[36,22]])person(g,c||'#3a3f44',px,py);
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
   for(const[px,py,c] of[[-30,-28],[-12,-30,'#c8553d'],[10,-28],[34,-27,'#3d74c8'],[-24,-4],[24,0,'#e8c240'],[-36,14],[16,18,'#4f9c8f'],[0,22],[-8,10,'#8a6aa8'],[30,16],[-44,-10]])person(g,c||'#3a3f44',px,py);
   }})],
});
