/* ANIM Paket 8 – Natur beleben (Philipp 1.1.2027): Wald, Wasser, Felder.
 *  ANIM.natur({view,trees,lakes,rivers,fields,season,dark,isWater,frei,inField})  ein Wesen für alles, Ebenen ground/air
 *   view() {x0,y0,x1,y1,z}   frei(x,y) = Boden ist begehbar/nicht Strasse/Haus   inField(f,x,y) Punkt im Feld
 *  Wald:   Eichhörnchen (rennen zwischen Bäumen, sitzen mit Nuss, klettern hoch), Fuchs (schnüffelt), Specht (klopft,
 *          Klopfringe), auffliegende Vögel, Pilze/Buschwindröschen/Laub je Jahreszeit.
 *  Wasser: Fischsprung mit Ringen, Libellen, Seerosen mit hüpfendem Frosch, Schilf im Wind, Enten auf Teichen,
 *          Reiher (steht, fischt, fliegt weg).
 *  Felder: Windwellen, Vogelscheuche mit Krähe, Krähentrupp (landet, pickt, fliegt auf), Schmetterlinge, Strohballen im Herbst.
 *  Alles nur Optik, kein Spielstand. Tiere entstehen nur im sichtbaren Ausschnitt, wenige gleichzeitig (Handy). */
(()=>{
const A=ANIM,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0];
const hs=n=>{n=Math.imul((n|0)^((n|0)>>>15),2246822507);n=Math.imul(n^(n>>>13),3266489909);return((n^(n>>>16))>>>0)/4294967296};
const hyp=Math.hypot,SH='rgba(30,40,20,.24)',WSH='rgba(10,40,70,.22)';
const el=(g,x,y,rx,ry,c,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fill()};
const K=.62; // Tiergrösse (Philipp 1.1.: zu gross)
const ease=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
const lerp=(a,b,u)=>a+(b-a)*u;

/* ================= Zeichnen (alles um den Ursprung, Blick +x) ================= */
function squirrel(g,t,sit,nut){g.save();
  if(sit){ // aufgerichtet, Nuss in den Pfoten, Schwanz über dem Rücken gerollt
    el(g,1,1.4,3.6,3.4,SH);
    g.strokeStyle='#b0663a';g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.arc(-2.2,0,3.4+Math.sin(t*2)*.3,-1.9,1.9);g.stroke();
    g.strokeStyle='#d58a55';g.lineWidth=1.5;g.beginPath();g.arc(-2.2,0,3.4+Math.sin(t*2)*.3,-1.7,1.7);g.stroke();
    el(g,0,0,2.8,2.5,'#b0663a');el(g,.6,0,1.6,1.6,'#eadcc2');
    el(g,2.6,0,1.9,1.7,'#b0663a');el(g,3.2,-1.4,.8,1,'#8d4e2a');el(g,3.2,1.4,.8,1,'#8d4e2a');
    el(g,4.2,-.7,.38,.38,'#1d1a16');el(g,4.2,.7,.38,.38,'#1d1a16');el(g,4.9,0,.4,.3,'#3a2a20');
    if(nut){el(g,3.4,0,1.1,.9,'#8a5a2a');el(g,3,0,.6,.9,'#5a3a1e')}
    el(g,2.4,-1.2,.7,.5,'#eadcc2');el(g,2.4,1.2,.7,.5,'#eadcc2');
  }else{
    const b=Math.sin(t*16);
    el(g,1.4,1.6,5.4,2.8,SH);
    g.strokeStyle='#b0663a';g.lineWidth=3.2;g.lineCap='round';g.beginPath();g.moveTo(-3.4,0);g.quadraticCurveTo(-8,-3-b,-9,-6-b*.6);g.stroke();
    g.strokeStyle='#d58a55';g.lineWidth=1.4;g.beginPath();g.moveTo(-3.4,0);g.quadraticCurveTo(-8,-3-b,-9,-6-b*.6);g.stroke();
    el(g,0,0,4.4,2.3,'#b0663a');el(g,-.5,0,3,1.2,'#c87c48');el(g,4.2,0,2,1.7,'#b0663a');
    el(g,4.6,-1.5,.8,1,'#8d4e2a');el(g,4.6,1.5,.8,1,'#8d4e2a');el(g,5.5,-.8,.36,.36,'#1d1a16');el(g,5.5,.8,.36,.36,'#1d1a16');el(g,6.2,0,.4,.3,'#3a2a20');
    const s=Math.sin(t*16)*1.3;el(g,3+s,-2,.9,.7,'#7a4524');el(g,3-s,2,.9,.7,'#7a4524');el(g,-2-s,-2,.9,.7,'#7a4524');el(g,-2+s,2,.9,.7,'#7a4524');
  }g.restore()}
function fox(g,t,walk,head){g.save();
  const w=Math.sin(t*9)*walk;
  el(g,1.8,2.4,10.5,3.8,SH);
  g.strokeStyle='#cf6a2a';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-9,0);g.quadraticCurveTo(-15,3+Math.sin(t*2.5)*1.6,-21,1+Math.sin(t*3)*1.4);g.stroke();
  g.strokeStyle='#e58a44';g.lineWidth=2.4;g.beginPath();g.moveTo(-9,0);g.quadraticCurveTo(-15,3+Math.sin(t*2.5)*1.6,-21,1+Math.sin(t*3)*1.4);g.stroke();
  g.strokeStyle='#f6ecd8';g.lineWidth=3.6;g.beginPath();g.moveTo(-18.5,1.4+Math.sin(t*3)*1.1);g.lineTo(-22,1+Math.sin(t*3)*1.4);g.stroke();
  const L=[[5,-3.2,w],[5,3.2,-w],[-5,-3.2,-w],[-5,3.2,w]];for(const[x,y,d]of L){el(g,x+d*1.8,y,2.2,1.1,'#cf6a2a');el(g,x+d*1.8+1.3,y,1.3,1,'#35261e')}
  el(g,-1.5,0,8,3.5,'#cf6a2a');el(g,-2,0,6,1.7,'#dd7d38');el(g,3,0,3.6,2,'#f3e7d2');
  const hx=8.5+head*1.4,hy=head*.2;
  el(g,hx,hy,3.7,2.8,'#cf6a2a');el(g,hx+1,hy-1.9,1.8,.8,'#f6ecd8',.3);el(g,hx+1,hy+1.9,1.8,.8,'#f6ecd8',-.3);
  el(g,hx+3.2,hy,2.4,1.3,'#f6ecd8');el(g,hx+5.4,hy,.7,.6,'#221a16');
  g.fillStyle='#35261e';g.beginPath();g.moveTo(hx-1,hy-2.2);g.lineTo(hx+1.5,hy-4.8);g.lineTo(hx+1.8,hy-1.6);g.fill();g.beginPath();g.moveTo(hx-1,hy+2.2);g.lineTo(hx+1.5,hy+4.8);g.lineTo(hx+1.8,hy+1.6);g.fill();
  el(g,hx+1.8,hy-1.1,.45,.45,'#1d1a16');el(g,hx+1.8,hy+1.1,.45,.45,'#1d1a16');
  g.restore()}
function woodpecker(g,t,peck){g.save();
  el(g,.8,1.2,3.4,2.2,SH);
  g.fillStyle='#23262b';g.beginPath();g.moveTo(-2,-.6);g.lineTo(-6.6,0);g.lineTo(-2,.6);g.fill();
  el(g,0,0,3.3,2.1,'#23262b');el(g,-.5,-.9,.9,.6,'#f4f1ea');el(g,-.5,.9,.9,.6,'#f4f1ea');el(g,-1.6,0,1.1,1.2,'#c83a30');
  const hx=3+peck*1.3;el(g,hx,0,1.8,1.6,'#f4f1ea');el(g,hx-.6,0,1.3,1.3,'#c83a30');el(g,hx+.2,-.9,.35,.35,'#1d1a16');el(g,hx+.2,.9,.35,.35,'#1d1a16');
  g.strokeStyle='#3a3f44';g.lineWidth=.9;g.lineCap='round';g.beginPath();g.moveTo(hx+1.2,0);g.lineTo(hx+3.4,0);g.stroke();g.restore()}
function heron(g,t,pose,neck){g.save(); // pose: 0 steht, 1 fliegt
  if(pose){const f=Math.sin(t*7);
    g.fillStyle='#aab6bf';for(const d of[-1,1]){g.save();g.scale(1,d);g.beginPath();g.moveTo(1,1);g.quadraticCurveTo(3-f*2,9+f*2,-1,17+f*3);g.quadraticCurveTo(-5,9,-4,1);g.fill();g.restore()}
    el(g,0,0,7,2.6,'#c6d0d6');el(g,-1,0,4,1.4,'#8f9fab');g.strokeStyle='#c6d0d6';g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(6,0);g.quadraticCurveTo(8,1,9.6,0);g.stroke();el(g,10.2,0,1.5,1.2,'#dfe6ea');
    g.strokeStyle='#e0a030';g.lineWidth=1;g.beginPath();g.moveTo(11,0);g.lineTo(15,0);g.stroke();g.strokeStyle='#9a8a6a';g.lineWidth=.8;g.beginPath();g.moveTo(-7,-.6);g.lineTo(-14,-.6);g.moveTo(-7,.6);g.lineTo(-14,.6);g.stroke()
  }else{
    el(g,1.4,2.4,8,3.4,WSH);
    g.strokeStyle='#d6b070';g.lineWidth=1;g.lineCap='round';g.beginPath();g.moveTo(-1,-2.2);g.lineTo(-1,-6);g.moveTo(-1,2.2);g.lineTo(-1,6);g.stroke();
    el(g,0,0,7.4,3.5,'#c6d0d6');el(g,-1.4,0,5.2,2.3,'#9aa8b3');el(g,-1,-1.6,4,.7,'#7f909d',.1);el(g,-1,1.6,4,.7,'#7f909d',-.1);
    g.fillStyle='#2a2f35';g.beginPath();g.moveTo(-7,-.4);g.lineTo(-11.5,-1.2);g.lineTo(-11.5,1.2);g.lineTo(-7,.4);g.fill();
    g.strokeStyle='#f0f3f5';g.lineWidth=2.1;const nx=5.5+neck*7;g.beginPath();g.moveTo(5,0);g.bezierCurveTo(6.5,-3+neck*3,8+neck*2,2-neck*2,nx,0);g.stroke();
    el(g,nx+.8,0,1.7,1.3,'#f0f3f5');el(g,nx-.2,-.3,1.3,.6,'#23262b',-.2);g.strokeStyle='#e0a030';g.lineWidth=1.2;g.beginPath();g.moveTo(nx+2,0);g.lineTo(nx+6.2,0);g.stroke();el(g,nx+.9,-.7,.35,.35,'#1d1a16');
  }g.restore()}
function dragonfly(g,t,col){g.save();
  el(g,1.6,2.6,4.6,1,WSH);
  const f=.55+.45*Math.sin(t*38);
  g.fillStyle='rgba(225,242,250,.72)';g.strokeStyle='rgba(120,160,180,.6)';g.lineWidth=.3;
  for(const d of[-1,1]){g.save();g.scale(1,d);g.beginPath();g.ellipse(1.6,-3.6*f-.2,4.2,1.15,.35,0,TAU);g.fill();g.stroke();g.beginPath();g.ellipse(-1,-3.3*f-.2,3.8,1.05,-.25,0,TAU);g.fill();g.stroke();g.restore()}
  g.strokeStyle=col;g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.moveTo(-6,0);g.lineTo(1,0);g.stroke();
  g.strokeStyle='#f4f1ea';g.lineWidth=.5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-5+i*1.5,-.6);g.lineTo(-5+i*1.5,.6);g.stroke()}
  el(g,1.6,0,1.5,1.2,col);el(g,3.2,0,1.2,1.2,'#2a6a88');el(g,3.6,-.7,.4,.4,'#f4f1ea');el(g,3.6,.7,.4,.4,'#f4f1ea');g.restore()}
function frog(g,t,hop){g.save();
  const s=1+hop*.35;g.scale(s,s);
  if(!hop)el(g,.8,1,3.2,2.4,'rgba(20,50,70,.25)');
  el(g,-2,-2.4,2.1,.9,'#3f8a33',.5);el(g,-2,2.4,2.1,.9,'#3f8a33',-.5);
  el(g,0,0,3.4,2.5,'#4a9a3a');el(g,-.5,0,2,1,'#6cb855');el(g,2.6,0,1.9,1.6,'#5aaa44');
  el(g,3.2,-1.2,.85,.85,'#f4f1ea');el(g,3.2,1.2,.85,.85,'#f4f1ea');el(g,3.4,-1.2,.4,.4,'#1d1a16');el(g,3.4,1.2,.4,.4,'#1d1a16');
  el(g,4.2,0,.6,.35,'#2f6a28');g.restore()}
function fish(g,col){g.save();
  el(g,0,0,4.6,1.9,col);el(g,-.5,0,3,.8,'#fff8',0);el(g,-5,0,1.9,2.2,'#c8702a');
  el(g,2.6,-.5,.5,.5,'#1d1a16');el(g,0,-1.8,1.6,.6,'#c8702a',.3);g.restore()}
function crow(g,t,mode){g.save(); // 0 steht/pickt (mode 0..1 = Schnabel unten), 'fly'
  if(mode==='fly'){const f=Math.sin(t*13);
    el(g,1.5,2,4.6,2,SH);g.fillStyle='#23262b';for(const d of[-1,1]){g.save();g.scale(1,d);g.beginPath();g.moveTo(1,1);g.quadraticCurveTo(2-f*2,6+f*2,-2,9+f*3);g.quadraticCurveTo(-4,5,-3,1);g.fill();g.restore()}
    el(g,0,0,4.6,1.8,'#23262b');el(g,4.4,0,1.5,1.2,'#23262b');el(g,5.8,0,1,.5,'#8a8a8a');g.strokeStyle='#23262b';g.lineWidth=2;g.beginPath();g.moveTo(-4,0);g.lineTo(-8,0);g.stroke()
  }else{const p=mode||0;
    el(g,1,1.6,4.6,2.3,SH);g.strokeStyle='#23262b';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(-3,0);g.lineTo(-7,0);g.stroke();
    el(g,0,0,4.3,2.3,'#23262b');el(g,-.6,0,2.8,1.1,'#2f343b');el(g,3.4+p*1.2,0,1.8,1.5,'#23262b');el(g,5.2+p*1.5,0,1.2,.5,'#8a8a8a');el(g,3.9+p*1.2,-.8,.35,.35,'#e8e0c8');el(g,3.9+p*1.2,.8,.35,.35,'#e8e0c8')
  }g.restore()}
function butterfly(g,t,c1,c2){g.save();
  const f=Math.abs(Math.sin(t*9));
  el(g,1,1.6,2.6,1.6,SH);
  for(const d of[-1,1]){g.save();g.scale(1,d*(.25+.75*f));el(g,.4,-2.6,2.9,2.3,c1,.5);el(g,-1.2,-1.8,2,1.6,c2,-.3);el(g,.4,-3.2,1,.8,'#f4f1ea',.4);g.restore()}
  el(g,0,0,.7,2.4,'#3a2a20',Math.PI/2);g.strokeStyle='#3a2a20';g.lineWidth=.4;g.beginPath();g.moveTo(2.2,0);g.lineTo(3.6,-1);g.moveTo(2.2,0);g.lineTo(3.6,1);g.stroke();g.restore()}
function scarecrow(g,t,krow){g.save();const sw=Math.sin(t*1.3)*.05;g.rotate(sw);
  el(g,3,5,10,3.4,SH);
  g.strokeStyle='#6a4a28';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(-12,0);g.lineTo(12,0);g.stroke();
  g.strokeStyle='#d8b65a';g.lineWidth=1;for(const d of[-1,1])for(let i=0;i<4;i++){g.beginPath();g.moveTo(d*11,0);g.lineTo(d*(13.5+i*.5),-1.5+i);g.stroke()}
  el(g,0,0,4,3.4,'#b0483a');el(g,-1,-1,1.3,1.3,'#e8c84a');el(g,1.4,1,1.3,1.3,'#4f7fb8'); // Hemd mit Flicken
  g.strokeStyle='#8a3028';g.lineWidth=.5;g.setLineDash([1.2,1]);g.beginPath();g.arc(0,0,3.6,0,TAU);g.stroke();g.setLineDash([]);
  el(g,0,-.2,3.1,3.1,'#ecd6a2');el(g,0,0,6.6,2.7,'#dcb660');el(g,0,0,3.4,3.4,'#c79a3a');g.strokeStyle='#a87f2a';g.lineWidth=.5;g.beginPath();g.arc(0,0,4.4,0,TAU);g.stroke();
  el(g,-.4,-.4,.4,.4,'#3a2a20');el(g,-.4,.4,.4,.4,'#3a2a20');
  if(krow){g.save();g.translate(-10,-1.5);g.rotate(1.2);g.scale(.85,.85);crow(g,t,0);g.restore()}g.restore()}
function bale(g,seed){g.save();
  el(g,2,3.2,10,6,SH);
  g.fillStyle='#e3c066';g.beginPath();g.roundRect(-8,-5.2,16,10.4,4.5);g.fill();
  g.strokeStyle='#b99438';g.lineWidth=.8;for(let k=-6;k<=6;k+=2.4){g.beginPath();g.moveTo(k,-5);g.lineTo(k+.4,5);g.stroke()}
  g.strokeStyle='#a87f2a';g.lineWidth=.6;g.setLineDash([1.6,1.2]);g.beginPath();g.moveTo(-3,-5.4);g.lineTo(-3,5.4);g.moveTo(3,-5.4);g.lineTo(3,5.4);g.stroke();g.setLineDash([]);
  el(g,-5,-2,1.4,.8,'#f2d88a');el(g,4,2.4,1.6,.8,'#f2d88a');g.restore()}
function reed(g,h,ph,t){g.save();const sw=Math.sin(t*1.2+ph*5)*1.6;
  g.lineCap='round';for(let k=0;k<6;k++){const bx=(k-2.5)*1.3,hh=h*(.7+.3*hs(k*7+ph*100|0)),sx=sw*(hh/h)+(k-2.5)*.6;
    g.strokeStyle=k%2?'#6f8a46':'#5f7a3a';g.lineWidth=1.3;g.beginPath();g.moveTo(bx,0);g.quadraticCurveTo(bx+sx*.4,-hh*.55,bx+sx,-hh);g.stroke()}
  for(let k=0;k<3;k++){const hh=h*(.85+.15*hs(k*13+ph*77|0)),sx=sw+(k-1)*.7;el(g,(k-1)*1.6+sx,-hh,1,2.6,'#7a5a32');el(g,(k-1)*1.6+sx-.3,-hh-.6,.35,1,'#a8825a')}
  g.restore()}
function pad(g,r,flower){g.save();
  el(g,1,1.4,r,r*.85,'rgba(20,50,70,.3)');el(g,0,0,r,r*.85,'#5f9a4a');
  g.fillStyle='#3e7a35';g.beginPath();g.moveTo(0,0);g.lineTo(r*1.05,-r*.32);g.lineTo(r*1.05,r*.32);g.fill();
  g.strokeStyle='#4e8640';g.lineWidth=.5;for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(i/6*TAU+.5)*r*.85,Math.sin(i/6*TAU+.5)*r*.7);g.stroke()}
  if(flower){for(let k=0;k<7;k++){g.save();g.rotate(k/7*TAU);el(g,r*.32,0,r*.3,r*.14,'#f7d6e2');g.restore()}for(let k=0;k<5;k++){g.save();g.rotate(k/5*TAU+.3);el(g,r*.16,0,r*.16,r*.09,'#f0a8c0');g.restore()}el(g,0,0,r*.13,r*.13,'#f0cf55')}
  g.restore()}
function shroom(g,c,s){g.save();g.scale(s,s);el(g,.8,1,2.6,1.9,SH);el(g,0,0,2.4,1.8,c);el(g,-.8,-.5,.5,.5,'#fff');el(g,1,.6,.45,.45,'#fff');el(g,.2,-1,.35,.35,'#fff');g.restore()}
function anemone(g,s){g.save();g.scale(s,s);for(let k=0;k<6;k++){g.save();g.rotate(k/6*TAU);el(g,1.3,0,1.3,.65,'#fbfaf4');g.restore()}el(g,0,0,.7,.7,'#e8c84a');g.restore()}
function leaf(g,c,a){g.save();g.rotate(a);el(g,0,0,1.8,1,c);g.strokeStyle='rgba(80,40,10,.5)';g.lineWidth=.3;g.beginPath();g.moveTo(-1.8,0);g.lineTo(1.8,0);g.stroke();g.restore()}
function ring(g,x,y,r,al){if(al<=0)return;g.strokeStyle=`rgba(255,255,255,${al})`;g.lineWidth=1;g.beginPath();g.ellipse(x,y,r,r*.72,0,0,TAU);g.stroke()}

/* ================= Wesen ================= */
A.natur=(C)=>{
  const V0={x0:0,y0:0,x1:0,y1:0,z:1};
  const E={layers:['ground','air'],kind:'natur',t:0,list:[],cd:{},acc:0,dec:null,decN:-1,wat:new WeakMap(),watT:0};
  const view=()=>{try{return C.view()||V0}catch(e){return V0}};
  const inV=(x,y,m=40)=>{const v=view();return x>v.x0-m&&x<v.x1+m&&y>v.y0-m&&y<v.y1+m};
  const sea=()=>{try{return C.season()}catch(e){return{idx:1,w:{fruehling:0,sommer:1,herbst:0,winter:0}}}};
  const day=()=>{try{return C.dark()}catch(e){return 0}};
  const cnt=k=>E.list.reduce((n,e)=>n+(e.k===k),0);
  const wait=(k,a,b)=>{E.cd[k]=rnd(a,b)};
  const T=()=>{try{return C.trees()||[]}catch(e){return[]}},LK=()=>{try{return C.lakes()||[]}catch(e){return[]}},RV=()=>{try{return C.rivers()||[]}catch(e){return[]}},FD=()=>{try{return C.fields()||[]}catch(e){return[]}};
  const lakeAt=(l,u,v,m=0)=>{const c=l.c!=null?l.c:Math.cos(l.rot||0),s=l.s!=null?l.s:Math.sin(l.rot||0);return[l.x+(u*(l.rx+m))*c-(v*(l.ry+m))*s,l.y+(u*(l.rx+m))*s+(v*(l.ry+m))*c]};
  const vis=a=>{const v=view();return a.filter(o=>o.x>v.x0-20&&o.x<v.x1+20&&o.y>v.y0-20&&o.y<v.y1+20)};
  const fieldOK=f=>!f.weide&&f.poly;

  /* Zufallspunkt im Wasser im Ausschnitt */
  function waterSpot(){const v=view(),L=vis(LK().map(l=>({...l,x:l.x,y:l.y}))),R=RV();
    if(L.length&&(!R.length||Math.random()<.5)){const l=pick(L),a=rnd(0,TAU),r=Math.sqrt(Math.random())*.8;return{x:lakeAt(l,Math.cos(a)*r,Math.sin(a)*r)[0],y:lakeAt(l,Math.cos(a)*r,Math.sin(a)*r)[1],lake:l}}
    for(let k=0;k<8&&R.length;k++){const r=pick(R),s=Math.random()*r.cum[r.cum.length-1],q=at(r,r.cum,s);if(q[0]>v.x0&&q[0]<v.x1&&q[1]>v.y0&&q[1]<v.y1){const o=rnd(-.3,.3)*r.w;return{x:q[0]-q[3]*o,y:q[1]+q[2]*o,river:r,dx:q[2],dy:q[3]}}}
    return null}
  /* Uferpunkt (Land, frei) in der Nähe von Wasser im Ausschnitt */
  function shoreSpot(){for(let k=0;k<10;k++){const w=waterSpot();if(!w)return null;
      let sx,sy,ax,ay;
      if(w.lake){const a=rnd(0,TAU),p=lakeAt(w.lake,Math.cos(a),Math.sin(a),5);sx=p[0];sy=p[1];ax=w.lake.x-sx;ay=w.lake.y-sy}
      else{const n=Math.random()<.5?1:-1,o=n*(w.river.w/2+5);sx=w.x-w.dy*o;sy=w.y+w.dx*o;ax=w.x-sx;ay=w.y-sy}
      if(!inV(sx,sy,-10))continue;if(C.isWater(sx,sy,1))continue;if(!C.frei(sx,sy))continue;return{x:sx,y:sy,a:Math.atan2(ay,ax),lake:w.lake,river:w.river}}
    return null}
  function at(pts,cum,s){s=clamp(s,0,cum[cum.length-1]);let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}const L=cum[hi]-cum[lo]||1,f=(s-cum[lo])/L,a=pts[lo],b=pts[hi];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(b[0]-a[0])/L,(b[1]-a[1])/L]}
  function fieldSpot(f){for(let k=0;k<10;k++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*(f.rad||40)*.85,x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r;if(C.inField(f,x,y,-3))return[x,y]}return null}

  /* ---------- Entstehen ---------- */
  function spawn(){
    const v=view();if(v.z<.45)return;const S=sea(),dk=day(),wi=S.idx===3,warm=S.w.fruehling+S.w.sommer+S.w.herbst*.7,hell=dk<.35;
    const tr=vis(T()),fl=FD().filter(f=>f.x>v.x0-50&&f.x<v.x1+50&&f.y>v.y0-50&&f.y<v.y1+50);
    /* Eichhörnchen */
    if((E.cd.sq-=1.2)<=0&&hell&&tr.length>2&&cnt('sq')<2){wait('sq',wi?30:12,wi?60:28);
      const t0=pick(tr),near=tr.filter(o=>o!==t0&&hyp(o.x-t0.x,o.y-t0.y)>28&&hyp(o.x-t0.x,o.y-t0.y)<130);
      if(near.length&&Math.random()<(wi?.4:1)){const t1=pick(near),a0=Math.atan2(t1.y-t0.y,t1.x-t0.x),p0=[t0.x+Math.cos(a0)*(t0.r+2),t0.y+Math.sin(a0)*(t0.r+2)],p1=[t1.x-Math.cos(a0)*(t1.r+2),t1.y-Math.sin(a0)*(t1.r+2)];
        E.list.push({k:'sq',L:'ground',t:0,x:p0[0],y:p0[1],a:a0,p0,p1,ph:0,pt:0,sit:rnd(.3,.8),nut:Math.random()<.7,dir:0});}}
    /* Fuchs */
    if((E.cd.fx-=1.2)<=0&&tr.length>4&&cnt('fx')<1&&(hell||dk<.6)){wait('fx',45,110);
      const t0=pick(tr),a=rnd(0,TAU),x=t0.x+Math.cos(a)*(t0.r+8),y=t0.y+Math.sin(a)*(t0.r+8);
      if(C.frei(x,y)&&!C.isWater(x,y,6)){E.list.push({k:'fx',L:'ground',t:0,x,y,a:a+Math.PI/2*(Math.random()<.5?1:-1),st:'walk',pt:0,stops:(Math.random()*2|0)+1,nextStop:rnd(1.5,3),life:rnd(9,16),al:0,head:0})}}
    /* Specht */
    if((E.cd.sp-=1.2)<=0&&hell&&tr.length&&cnt('sp')<1&&S.idx!==3){wait('sp',35,80);const t0=pick(tr),a=rnd(0,TAU);
      E.list.push({k:'sp',L:'ground',t:0,x:t0.x+Math.cos(a)*(t0.r*.85),y:t0.y+Math.sin(a)*(t0.r*.85),a:a+Math.PI,life:rnd(7,12),rings:[],nx:rnd(.8,1.6),pk:0})}
    /* Vögel fliegen aus der Krone */
    if((E.cd.fl-=1.2)<=0&&hell&&tr.length){wait('fl',30,70);const t0=pick(tr),n=3+(Math.random()*2|0),a0=rnd(0,TAU);
      for(let i=0;i<n;i++)E.list.push({k:'fl',L:'air',t:0,x:t0.x,y:t0.y,a:a0+rnd(-.9,.9)+i*.5,v:rnd(20,34),seed:i+3,life:rnd(2.6,3.6),z:0})}
    /* Fischsprung */
    if((E.cd.fi-=1.2)<=0&&hell&&cnt('fi')<2){wait('fi',5,13);const w=waterSpot();if(w)E.list.push({k:'fi',L:'ground',t:0,x:w.x,y:w.y,a:rnd(-1.2,-.2),col:pick(['#d9893a','#9fb4c0','#c8a04a'])})}
    /* Libellen */
    if((E.cd.dr-=1.2)<=0&&hell&&warm>.4&&cnt('dr')<2){wait('dr',14,34);const w=shoreSpot();if(w)E.list.push({k:'dr',L:'air',t:0,x:w.x,y:w.y,tx:w.x,ty:w.y,a:rnd(0,TAU),life:rnd(22,34),home:{x:w.x,y:w.y},col:pick(['#3a8aa8','#4aa56a','#c85a4a']),hov:0})}
    /* Reiher */
    if((E.cd.he-=1.2)<=0&&hell&&S.idx!==3&&cnt('he')<1){wait('he',70,150);const w=shoreSpot();if(w){const a=w.a;E.list.push({k:'he',L:'ground',t:0,x:w.x,y:w.y,a,st:'in',sx:w.x-Math.cos(a+1.2)*150,sy:w.y-Math.sin(a+1.2)*150,life:rnd(26,48),strike:rnd(5,9),sk:0,neck:0,ix:w.x,iy:w.y,w})}}
    /* Krähen */
    if((E.cd.cr-=1.2)<=0&&fl.length&&cnt('cr')<1&&hell){wait('cr',wi?28:50,wi?60:110);const f=pick(fl.filter(fieldOK));if(f){const P=fieldSpot(f);if(P){const n=wi?5:3+(Math.random()*3|0),a0=rnd(0,TAU),c=[];
        for(let i=0;i<n;i++){const q=fieldSpot(f);if(q)c.push({x:q[0],y:q[1],sx:q[0]+Math.cos(a0)*rnd(170,230),sy:q[1]+Math.sin(a0)*rnd(170,230),ph:rnd(0,TAU),hd:rnd(0,TAU),pk:0,nx:rnd(.3,2)})}
        if(c.length)E.list.push({k:'cr',L:'ground',t:0,c,st:'in',life:rnd(14,26),f,out:a0+rnd(-.5,.5)})}}}
    /* Schmetterlinge */
    if((E.cd.bu-=1.2)<=0&&hell&&S.w.sommer+S.w.fruehling*.7>.4&&cnt('bu')<3&&fl.length){wait('bu',8,22);const f=pick(fl),P=fieldSpot(f);if(P)E.list.push({k:'bu',L:'air',t:0,x:P[0],y:P[1],a:rnd(0,TAU),life:rnd(22,40),c1:pick(['#f0a030','#7ab0e8','#f4f1ea','#e86a8a','#f2d24a']),c2:pick(['#d05a2a','#3a6aa8','#c8d0d8','#a8305a']),ph:rnd(0,9),sp:rnd(11,17)})}
  }

  /* ---------- Schritt ---------- */
  E.step=function(dt){
    if(A.reduced)dt=dt*.4;this.t+=dt;this.acc+=dt;const t=this.t;
    if(this.acc>=1.2){this.acc=0;for(const k of['sq','fx','sp','fl','fi','dr','he','cr','bu'])if(this.cd[k]==null)this.cd[k]=rnd(2,14);try{spawn()}catch(e){}}
    const L=this.list;
    for(let i=L.length;i--;){const e=L[i];e.t+=dt;let dead=false;
      if(e.k==='sq'){ // renne zur anderen Krone, sitze unterwegs kurz, klettere hoch
        const d=hyp(e.p1[0]-e.p0[0],e.p1[1]-e.p0[1]);
        if(e.ph===0){e.al=Math.min(1,e.t*2.5);e.pt+=dt*26/d*(e.sitting?0:1);
          if(!e.sat&&e.pt>e.sit){e.sitting=true;e.sat=true;e.sitT=rnd(1.4,2.6)}
          if(e.sitting){e.sitT-=dt;if(e.sitT<=0)e.sitting=false}
          if(e.pt>=1){e.ph=1;e.t1=0}
          e.x=lerp(e.p0[0],e.p1[0],Math.min(1,e.pt))+Math.sin(e.pt*18)*.6;e.y=lerp(e.p0[1],e.p1[1],Math.min(1,e.pt))+Math.cos(e.pt*18)*.6;e.a=Math.atan2(e.p1[1]-e.p0[1],e.p1[0]-e.p0[0])}
        else{e.t1+=dt;if(e.t1>.7)dead=true}}
      else if(e.k==='fx'){
        e.life-=dt;e.al=Math.min(1,e.t*1.5,e.life>0?1:Math.max(0,1+e.life));
        if(e.st==='walk'){e.nextStop-=dt;const v=15;e.a+=Math.sin(e.t*.9)*.35*dt;const nx=e.x+Math.cos(e.a)*v*dt,ny=e.y+Math.sin(e.a)*v*dt;
          if(!C.frei(nx,ny)||C.isWater(nx,ny,4)){e.life=Math.min(e.life,0)}else{e.x=nx;e.y=ny}
          if(e.nextStop<=0&&e.stops>0){e.st='sniff';e.pt=rnd(1.6,2.8);e.stops--}}
        else{e.pt-=dt;e.head=Math.sin(e.t*7)*.3+1;if(e.pt<=0){e.st='walk';e.head=0;e.nextStop=rnd(2,4)}}
        if(e.life<-1)dead=true}
      else if(e.k==='sp'){e.life-=dt;e.nx-=dt;if(e.nx<=0){e.nx=rnd(1.6,3);e.pk=.9;e.burst=3+(Math.random()*3|0)}
        if(e.burst>0){e.bt=(e.bt||0)+dt;if(e.bt>.13){e.bt=0;e.burst--;e.rings.push({t:0,x:e.x+Math.cos(e.a)*3,y:e.y+Math.sin(e.a)*3});e.hit=.09}}
        e.hit=Math.max(0,(e.hit||0)-dt);for(const r of e.rings)r.t+=dt;e.rings=e.rings.filter(r=>r.t<.9);
        e.al=Math.min(1,e.t*3,e.life>0?1:Math.max(0,1+e.life*2));if(e.life<-.5)dead=true}
      else if(e.k==='fl'){e.x+=Math.cos(e.a)*e.v*dt;e.y+=Math.sin(e.a)*e.v*dt;e.z=Math.min(1,e.t/e.life);if(e.t>e.life)dead=true}
      else if(e.k==='fi'){if(e.t>1.9)dead=true}
      else if(e.k==='dr'){e.life-=dt;e.hov-=dt;
        if(e.hov<=0){e.hov=rnd(.7,1.8);e.tx=e.home.x+rnd(-26,26);e.ty=e.home.y+rnd(-26,26)}
        const dx=e.tx-e.x,dy=e.ty-e.y,d=hyp(dx,dy);if(d>1.5){e.a=Math.atan2(dy,dx);const v=Math.min(70,d*3.6+8);e.x+=dx/d*v*dt;e.y+=dy/d*v*dt}
        e.al=Math.min(1,e.t*2,Math.max(0,e.life));if(e.life<=0)dead=true}
      else if(e.k==='he'){e.life-=dt;
        if(e.st==='in'){const u=Math.min(1,e.t/2.6);e.x=lerp(e.sx,e.ix,ease(u));e.y=lerp(e.sy,e.iy,ease(u));e.a=Math.atan2(e.iy-e.sy,e.ix-e.sx);if(u>=1){e.st='stand';e.a=e.w.a}}
        else if(e.st==='stand'){e.strike-=dt;if(e.strike<=0&&e.life>3){e.st='strike';e.sk=0}if(e.life<=0){e.st='out';e.ot=0}}
        else if(e.st==='strike'){e.sk+=dt;e.neck=Math.sin(Math.min(1,e.sk/.7)*Math.PI);if(e.sk>=.7){e.st='stand';e.neck=0;e.strike=rnd(6,11);e.fishy=1}}
        else if(e.st==='out'){e.ot+=dt;const u=e.ot/2.4;e.x+=Math.cos(e.a+1.2)*40*dt;e.y+=Math.sin(e.a+1.2)*40*dt;if(u>=1)dead=true}}
      else if(e.k==='cr'){e.life-=dt;
        if(e.st==='in'){const u=Math.min(1,e.t/2.2);for(const c of e.c){c.cx=lerp(c.sx,c.x,ease(u));c.cy=lerp(c.sy,c.y,ease(u));c.fa=Math.atan2(c.y-c.sy,c.x-c.sx)}if(u>=1)e.st='ground'}
        else if(e.st==='ground'){for(const c of e.c){c.nx-=dt;if(c.nx<=0){c.nx=rnd(.6,2);c.pk=1}c.pk=Math.max(0,c.pk-dt*3);c.hd+=Math.sin(e.t*2+c.ph)*dt*.3;c.cx=c.x;c.cy=c.y}
          if(e.life<=0){e.st='out';e.ot=0}}
        else{e.ot+=dt;for(const c of e.c){c.cx+=Math.cos(e.out)*(40+e.ot*30)*dt;c.cy+=Math.sin(e.out)*(40+e.ot*30)*dt;c.fa=e.out}if(e.ot>3)dead=true}}
      else if(e.k==='bu'){e.life-=dt;e.a+=Math.sin(e.t*3.1+e.ph)*3*dt+Math.sin(e.t*1.3)*dt;e.x+=Math.cos(e.a)*e.sp*dt;e.y+=Math.sin(e.a)*e.sp*dt;e.al=Math.min(1,e.t,Math.max(0,e.life));if(e.life<=0)dead=true}
      if(dead)L.splice(i,1)}
  }

  /* ---------- Dekor (fest, aber Jahreszeit + Wind) ---------- */
  function decorTrees(){const tr=T();if(E.decTr!==tr||E.decN!==tr.length){E.decTr=tr;E.decN=tr.length;E.dec=[];for(const q of tr){const h=hs((q.x*7.3+q.y*13.1)|0);if(h<.16)E.dec.push({x:q.x,y:q.y,r:q.r,h:h/.16,h2:hs((q.x*3.1+q.y*5.7)|0)})}}return E.dec}
  function waterDecor(o,isLake){ // Seerosen (Teich) und Schilf (Teich+Fluss), einmal berechnet, alle 20 s neu (Strassen könnten hinzukommen)
    let d=E.wat.get(o);if(d&&E.t-d.t0<20)return d;d={t0:E.t,pads:[],reeds:[]};
    const sd=((o.x!=null?o.x:o.cum[1])*11+(o.y!=null?o.y:o.cum[2])*5)|0;
    if(isLake){const n=3+(hs(sd)*3|0);for(let i=0;i<n;i++){const a=hs(sd+i*3)*TAU,r=.25+hs(sd+i*5)*.5,p=lakeAt(o,Math.cos(a)*r,Math.sin(a)*r);d.pads.push({x:p[0],y:p[1],r:3.4+hs(sd+i*9)*2.4,fl:hs(sd+i*7)<.55,a:hs(sd+i)*TAU})}
      for(let i=0;i<16;i++){const a=hs(sd+i*17)*TAU,p=lakeAt(o,Math.cos(a)*.98,Math.sin(a)*.98);if(hs(sd+i*31)<.55&&C.frei(p[0],p[1]))d.reeds.push({x:p[0],y:p[1],h:9+hs(sd+i)*6,ph:hs(sd+i*2)})}}
    else{const L=o.cum[o.cum.length-1];for(let s=30;s<L;s+=46){const h=hs(sd+s*3|0);if(h>.4)continue;const q=at(o,o.cum,s),n=h<.2?1:-1,off=n*(o.w/2+1),x=q[0]-q[3]*off,y=q[1]+q[2]*off;if(C.frei(x,y))for(let k=0;k<3;k++)d.reeds.push({x:x+(k-1)*5,y:y+hs(s+k)*3,h:8+hs(sd+s+k)*6,ph:hs(s*3+k)})}}
    E.wat.set(o,d);return d}

  /* ---------- Zeichnen ---------- */
  E.draw=function(g,layer){
    const v=view(),z=v.z,t=this.t,S=sea();if(z<.45)return;
    if(layer==='ground'){
      const warm=S.w.fruehling+S.w.sommer+S.w.herbst,wi=S.w.winter>.5;
      /* Wald-Boden: Pilze, Frühlingsblumen, Laub */
      if(z>=.9){for(const d of decorTrees()){if(d.x<v.x0-20||d.x>v.x1+20||d.y<v.y0-20||d.y>v.y1+20)continue;
        const a=d.h*TAU,rr=d.r+4.5+d.h2*3,x=d.x+Math.cos(a)*rr,y=d.y+Math.sin(a)*rr;if(d.ok==null||t-d.okT>25){d.ok=C.frei(x,y)&&!C.isWater(x,y,3);d.okT=t+hs(d.h*999|0)*10}if(!d.ok)continue;
        g.save();g.translate(x,y);
        if(S.w.herbst>.4){for(let i=0;i<4;i++){g.save();g.translate(Math.cos(i*2.1)*4,Math.sin(i*2.1)*3);leaf(g,['#d97a2a','#c8463a','#e0b040','#a85a2a'][i],i+d.h*7);g.restore()}g.save();g.translate(3,2);shroom(g,d.h2<.5?'#c8463a':'#c89a5a',1);g.restore();g.save();g.translate(5,3.4);shroom(g,d.h2<.5?'#c8463a':'#c89a5a',.7);g.restore()}
        else if(S.w.fruehling>.4){for(let i=0;i<4;i++){g.save();g.translate(Math.cos(i*1.7)*3.6,Math.sin(i*1.7)*2.6);anemone(g,1);g.restore()}}
        else if(S.w.sommer>.4){g.save();g.translate(2,2);shroom(g,d.h2<.5?'#c8463a':'#d9a44a',.85);g.restore();el(g,-2,0,1.2,.6,'#6a9a44');el(g,-3,1,1.2,.6,'#5a8a3a',.6)}
        g.restore()}}
      /* Wasser: Seerosen + Frosch, Schilf, Enten (nur Teiche) */
      for(const l of LK()){if(l.x<v.x0-l.rx-20||l.x>v.x1+l.rx+20||l.y<v.y0-l.rx-20||l.y>v.y1+l.rx+20)continue;
        const d=waterDecor(l,true);
        if(!wi)for(const p of d.pads){g.save();g.translate(p.x+Math.sin(t*.5+p.a)*.4,p.y);g.rotate(p.a);pad(g,p.r,p.fl&&S.w.winter<.5);g.restore()}
        if(!wi&&d.pads.length>1&&dayOK()){const n=d.pads.length,sd=(l.x*3|0),k=Math.floor(t/7+hs(sd)*9),u=(t/7+hs(sd)*9)%1,A0=d.pads[k%n],B0=d.pads[(k+1)%n],hp=u>.88?(u-.88)/.12:0,
            hx=lerp(A0.x,B0.x,hp),hy=lerp(A0.y,B0.y,hp),ha=Math.atan2(B0.y-A0.y,B0.x-A0.x);
          g.save();g.translate(hx,hy-(hp?Math.sin(hp*Math.PI)*3:0));g.rotate(hp?ha:hs(k*3+sd)*TAU);g.scale(K,K);frog(g,t,hp?Math.sin(hp*Math.PI):0);g.restore();
          if(hp>.9)ring(g,B0.x,B0.y,(hp-.9)*60,.6)}
        if(!wi)for(let i=0;i<2;i++){const sd=(l.x*5+i*31)|0,w=t*.16+hs(sd)*TAU,rx=.52+hs(sd+2)*.2,p=lakeAt(l,Math.cos(w*(i?-1:1))*rx,Math.sin(w*(i?-1:1))*rx),
            q=lakeAt(l,Math.cos(w*(i?-1:1)+.05)*rx,Math.sin(w*(i?-1:1)+.05)*rx),ha=Math.atan2(q[1]-p[1],q[0]-p[0]);
          g.save();g.translate(p[0],p[1]);g.rotate(ha);g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.7;g.beginPath();g.moveTo(-3,-1.6);g.lineTo(-12,-5);g.moveTo(-3,1.6);g.lineTo(-12,5);g.stroke();
          if(C.duck)C.duck(g,i,t);else if(ART.animal){g.scale(1.7*K,1.7*K);ART.animal(g,'duck',{seed:i+1+(sd&7),t:t,a:ha})}g.restore()}
        for(const r of d.reeds){g.save();g.translate(r.x,r.y);reed(g,r.h,r.ph,t);g.restore()}}
      for(const r of RV()){if(r.x1<v.x0||r.x0>v.x1||r.y1<v.y0||r.y0>v.y1)continue;const d=waterDecor(r,false);for(const q of d.reeds){if(q.x<v.x0-10||q.x>v.x1+10||q.y<v.y0-10||q.y>v.y1+10)continue;g.save();g.translate(q.x,q.y);reed(g,q.h,q.ph,t);g.restore()}}
      /* Felder */
      for(const f of FD()){if(!fieldOK(f)||f.x<v.x0-f.rad||f.x>v.x1+f.rad||f.y<v.y0-f.rad||f.y>v.y1+f.rad)continue;
        const sd=(f.x*3+f.y*7)|0,h=hs(sd);
        if(!wi&&z>=.9&&(f.rad||0)>28){ // Windwellen
          g.save();g.beginPath();f.poly.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();g.translate(f.x,f.y);g.rotate(.5);
          const R=f.rad||60,span=46;g.lineCap='round';
          for(let i=-Math.ceil(R/span);i<=Math.ceil(R/span);i++){const x=((t*7+i*span)%(span*4))-span*2+(i*span*0);
            const xx=i*span+((t*9)%span),al=.09+.05*Math.sin(t*.6+i);
            g.strokeStyle=`rgba(255,246,196,${al*1.9})`;g.lineWidth=6;g.beginPath();for(let y=-R;y<=R;y+=10)g.lineTo(xx+Math.sin(y/19+t*1.5)*5,y);g.stroke();
            g.strokeStyle=`rgba(90,70,20,${al*.8})`;g.lineWidth=2.4;g.beginPath();for(let y=-R;y<=R;y+=10)g.lineTo(xx+9+Math.sin(y/19+t*1.5)*5,y);g.stroke()}
          g.restore()}
        if(h<.32&&S.w.winter<.6&&z>=.6){const P=[f.x,f.y];if(C.inField(f,P[0],P[1],-8)){g.save();g.translate(P[0],P[1]);g.rotate(hs(sd+3)*.6-.3);g.scale(.75,.75);scarecrow(g,t+h*9,(t*.05+h*9|0)%3!==0);g.restore()}}
        if(h>.45&&h<.8&&S.w.herbst>.5&&z>=.6){for(let i=0;i<4;i++){const a=hs(sd+i*5)*TAU,r=(f.rad||40)*(.25+hs(sd+i)*.35),x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r;if(C.inField(f,x,y,-7)){g.save();g.translate(x,y);g.rotate(hs(sd+i*9)*.6-.3+(f.a||0));bale(g,i);g.restore()}}}}
    }
    /* bewegliche Wesen */
    for(const e of this.list){if(e.L!==layer)continue;
      if(e.k==='sq'){g.save();g.globalAlpha=Math.min(e.al||0,e.ph?Math.max(0,1-e.t1/.7):1);g.translate(e.x,e.y);g.rotate(e.a);g.scale(K*(e.ph?1-e.t1*.45:1),K*(e.ph?1-e.t1*.45:1));squirrel(g,t*1+e.t,e.sitting,e.nut);g.restore()}
      else if(e.k==='fx'){g.save();g.globalAlpha=e.al;g.translate(e.x,e.y);g.rotate(e.a);g.scale(.8*K,.8*K);fox(g,e.t,e.st==='walk'?1:0,e.head);g.restore()}
      else if(e.k==='sp'){for(const r of e.rings)ring(g,r.x,r.y,2+r.t*16,.75*(1-r.t/.9));g.save();g.globalAlpha=e.al;g.translate(e.x,e.y);g.rotate(e.a);g.scale(K,K);woodpecker(g,t,e.hit>0?1:0);g.restore()}
      else if(e.k==='fl'){const al=1-e.z*.8;g.save();g.globalAlpha=al;g.translate(e.x,e.y-e.z*14);g.rotate(e.a);g.scale(1.9*K,1.9*K);if(ART.animal)ART.animal(g,'bird',{a:e.a,t:t+e.seed*.3,seed:e.seed,alt:1});g.restore()}
      else if(e.k==='fi'){const u=e.t;
        if(u>.3){ring(g,e.x,e.y,(u-.3)*16,clamp(1-(u-.3)/1.4,0,.8));if(u>.45)ring(g,e.x,e.y,(u-.45)*12,clamp(1-(u-.45)/1.3,0,.6))}
        if(u<.75){const w=u/.75,h=Math.sin(w*Math.PI),px=e.x+Math.cos(e.a)*w*16,py=e.y+Math.sin(e.a)*w*16-h*9;
          el(g,px+1,py+2+h*9,4,1.5,WSH);g.save();g.translate(px,py);g.rotate(e.a-(w-.5)*2.4);g.scale(K*(1+h*.3),K*(1+h*.3));fish(g,e.col);g.restore();
          if(w>.85||w<.12){for(let i=0;i<5;i++){const a=i/5*TAU;el(g,e.x+Math.cos(a)*3,e.y+Math.sin(a)*2-1,.7,.7,'rgba(255,255,255,.8)')}}}
        else if(u>.75&&u<.95){for(let i=0;i<5;i++){const a=i/5*TAU,k=(u-.75)*20;el(g,px0(e)+Math.cos(a)*k,py0(e)+Math.sin(a)*k*.7-1,.6,.6,'rgba(255,255,255,.7)')}}}
      else if(e.k==='dr'){const h=2.5+Math.sin(e.t*3)*.8;g.save();g.globalAlpha=e.al;g.translate(e.x,e.y-h);g.rotate(e.a);g.scale(1.15*K,1.15*K);dragonfly(g,t+e.ph,e.col);g.restore()}
      else if(e.k==='he'){g.save();g.translate(e.x,e.y);
        if(e.st==='in'||e.st==='out'){const u=e.st==='in'?Math.min(1,e.t/2.6):1-Math.min(1,e.ot/2.4),lift=(e.st==='in'?1-u:e.ot/2.4)*8;g.globalAlpha=e.st==='out'?Math.max(0,1-e.ot/2.4):1;g.translate(0,-lift);g.rotate(e.a+(e.st==='out'?1.2:0));g.scale(K,K);heron(g,t,1,0)}
        else{g.rotate(e.a);g.scale(K,K);heron(g,t,0,e.neck)}g.restore()}
      else if(e.k==='cr'){for(const c of e.c){if(c.cx==null)continue;const fly=e.st!=='ground';g.save();g.translate(c.cx,c.cy-(fly?(e.st==='in'?(1-Math.min(1,e.t/2.2))*7:Math.min(8,e.ot*5)):0));g.rotate(fly?c.fa:c.hd);g.scale(K,K);
          if(fly)crow(g,t+c.ph,'fly');else crow(g,t,c.pk);g.restore()}}
      else if(e.k==='bu'){g.save();g.globalAlpha=e.al;g.translate(e.x,e.y-3-Math.sin(e.t*2+e.ph)*1.5);g.rotate(e.a);g.scale(1.3*K,1.3*K);butterfly(g,t+e.ph,e.c1,e.c2);g.restore()}
    }
  };
  const dayOK=()=>day()<.5;
  const px0=e=>e.x+Math.cos(e.a)*16,py0=e=>e.y+Math.sin(e.a)*16;
  return E};
})();
