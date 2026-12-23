/* ================= Grundlagen ================= */
const MOB=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
let VW=Math.max(MOB?320:640,innerWidth||1280),VH=Math.max(MOB?240:400,innerHeight||832);let WW=1280,HH=832;
const HW=[0,6,10,14];               // halbe Wegbreite je Stufe
const SWGAP=13;                       // Abstand Strassenmitte-Rand zu Hausvorderkante: hinter dem Gehweg samt Rand (reicht bis ~HW+11)
const SPEED=[0,42,72,96];           // px/s
const PXCOST=[0,.18,.5,1];          // Fr. pro px
const LANE=[[0],[3],[5],[4,11]];    // Spurversatz rechts
const SIZE={HH:[[34,34],[28,46],[44,44]],FW:[[44,38],[62,46],[80,56],[100,70],[124,92]],PO:[[40,34],[56,40],[100,50],[92,62],[116,84]],KH:[[44,38],[64,48],[84,58],[104,72],[128,94]],HF:[[26,22]],SA:[[40,32],[52,40],[64,48]],R:[[16,14],[22,18],[26,26]],C:[[18,16],[24,20],[30,26]],I:[[20,18],[28,22],[34,28]],F:[[30,26],[34,30]],D:[[26,20]],M:[[72,60],[100,84],[132,108]],S:[[44,26]],K:[[24,40]],E:[[42,32]],A:[[32,24]],B:[[24,20],[30,24],[30,30]],T:[[40,30]],P:[[40,30]],G:[[44,36]],Z:[[80,60]],FP:[[176,72],[240,124]],BZ:[[52,34]],TE:[[54,34]],BB:[[38,30]],LB:[[104,74]],FS:[[203,156]],AF:[[195,146]],DS:[[221,179]]};
SIZE.R.push([40,30]);
const POP=[0,4,12,30,50];
const ROOF=['#d9573f','#e8923a','#3f7fd9','#e3c13c','#a660c0','#45ad9f'];
const CARC=['#e04a3a','#2f6fe0','#f2c230','#2fae5a','#ff8a2a','#f4f4f4','#8f5ad6','#22aec2'];
const CROP=['#e2c15b','#97c45a','#cbd65c','#d9a54a'];
const SUBN={baeckerei:'Bäckerei',metzgerei:'Metzgerei',supermarkt:'Supermarkt'};
const NAMES={1:'Feldweg',2:'Strasse',3:'Hauptstrasse'};
const TYPEN={HH:['Wohnturm','Hochhaus','Hochhaus'],X:['Stadtblock','Hochhaus'],HF:['Holzfäller'],SA:['Sägewerk','Sägewerk','Grosses Sägewerk'],R:['Einfamilienhaus','Doppelhaus','Wohnblock','Stadthaus'],B:['Büro','Bürohaus','Hochhaus'],T:['Tankstelle'],P:['Parkhaus'],G:['Park'],C:['Laden','Geschäftshaus','Einkaufszentrum'],I:['Werkstatt','Fabrik','Industriepark'],F:['Bauernhof','Grosser Bauernhof','Grosshof'],D:['Anlegestelle'],M:['Marktplatz'],S:['Bahnhof'],K:['Kirche'],E:['Schule'],Z:['Zoo'],FP:['Flugplatz','Flughafen'],A:['Gemeindehaus','Gemeindehaus','Rathaus','Rathaus mit Turm','Stadthaus']};
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let st=document.createElement('canvas'),sx=st.getContext('2d');
let tc=document.createElement('canvas'),tx=tc.getContext('2d');let terrDirty=true;
let st2=document.createElement('canvas'),sx2=st2.getContext('2d'),tc2=document.createElement('canvas'),tx2=tc2.getContext('2d'),sJob=null,fadeT=-1;
/* DPR0 = volle Auflösung; dpr = aktuelle Zeichen-Auflösung (wird bei Ruckeln automatisch gesenkt, siehe 23-schleife) */
const DPR0=Math.min(MOB?1.5:2,window.devicePixelRatio||1);let dpr=DPR0;
cv.width=VW*dpr;cv.height=VH*dpr;const sv=document.createElement('canvas'),svx=sv.getContext('2d');sv.width=cv.width;sv.height=cv.height;let SS=2,TS=1,svOK=false,stAge=0;
function sizeWorld(w,h){WW=w;HH=h;SS=Math.min(DPR0*2,Math.sqrt((MOB?4e6:8e6)/(WW*HH)));TS=Math.min(SS,Math.sqrt((MOB?2e6:4e6)/(WW*HH)));st.width=Math.ceil(WW*SS);st.height=Math.ceil(HH*SS);tc.width=Math.ceil(WW*TS);tc.height=Math.ceil(HH*TS);terrDirty=true;svOK=false;cam.z=zMin();camClamp()}
ctx.setTransform(dpr,0,0,dpr,0,0);sx.setTransform(dpr,0,0,dpr,0,0);tx.setTransform(dpr,0,0,dpr,0,0);
const cam={z:1,x:0,y:0},camR={z:1,x:0,y:0};let camT=0;
const ZMAX=3;
const zMin=()=>Math.max(VW/WW,VH/HH);
/* Rand oben/unten darf unter der Oberfläche hervorgeschoben werden, damit Objekte am Kartenrand erreichbar bleiben (Ziel-Anzeige oben, Dock unten) */
function camClamp(){cam.z=clamp(cam.z,zMin(),ZMAX);const pt=(VH<520?64:96)/cam.z,pb=(VH<520?60:84)/cam.z;cam.x=clamp(cam.x,0,Math.max(0,WW-VW/cam.z));cam.y=clamp(cam.y,-pt,Math.max(0,HH-VH/cam.z)+pb)}
function camMoved(){camClamp();camT=.25;const tp=document.getElementById('tip');if(tp)tp.style.display='none'}
const camXf=(c,o)=>c.setTransform(dpr*o.z,0,0,dpr*o.z,-o.x*o.z*dpr,-o.y*o.z*dpr);
/* statische Ebene (gerendert mit camR) in die aktuelle Kamera einblenden */
let sharpOn=false,sharpT=0; // scharfe Ebene weich einblenden statt hart umschalten (Flackern beim Zoomen)
function blitStatic(c){c.save();camXf(c,cam);const dn=cam.z*dpr<SS*.7&&camT<=0;if(dn){c.imageSmoothingQuality='high'}
  // nur den sichtbaren Ausschnitt der Weltkarte kopieren (grosse Texturen sind auf schwachen Grafikchips teuer)
  {const x0=Math.max(0,Math.floor(cam.x-2)),y0=Math.max(0,Math.floor(cam.y-2)),x1=Math.min(WW,Math.ceil(cam.x+VW/cam.z+2)),y1=Math.min(HH,Math.ceil(cam.y+VH/cam.z+2)),K=st.width/WW;
   if(x1>x0&&y1>y0&&!(sharpOn&&performance.now()-sharpT>200&&c===ctx))c.drawImage(st,x0*K,y0*K,(x1-x0)*K,(y1-y0)*K,x0,y0,x1-x0,y1-y0)}if(dn)c.imageSmoothingQuality='low';if(fadeT>=0){const k=(performance.now()-fadeT)/700;if(k<1&&!sJob&&st2.width===st.width){c.globalAlpha=1-k;c.drawImage(st2,0,0,WW,HH);c.globalAlpha=1}else fadeT=-1}if(sharpOn){const k=Math.min(1,(performance.now()-sharpT)/180);c.setTransform(1,0,0,1,0,0);c.globalAlpha=k;c.drawImage(sv,0,0);c.globalAlpha=1}c.restore()}
(()=>{const P=CanvasRenderingContext2D.prototype,o=P.arc;if(!o.__cl){P.arc=function(x,y,r,a,b,cc){return o.call(this,x,y,r>0?r:0,a,b,cc)};P.arc.__cl=1}
  const oe=P.ellipse;if(oe&&!oe.__cl){P.ellipse=function(x,y,rx,ry,...q){return oe.call(this,x,y,rx>0?rx:0,ry>0?ry:0,...q)};P.ellipse.__cl=1}})();
const $=id=>document.getElementById(id);
const A=typeof ART!=='undefined'?ART:null;
let RNG=Math.random;
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rnd=(a,b)=>a+RNG()*(b-a),ri=n=>RNG()*n|0;
const hyp=Math.hypot,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fr=n=>'Fr. '+Math.floor(n).toLocaleString('de-CH');
const snd=(n,o)=>{try{window.SND&&SND.play(n,o)}catch(e){}};

