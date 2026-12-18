/* ================= Felder als Flächen =================
   Ein Feld wächst vom Mittelpunkt (x,y) in FN Richtungen, bis es auf Strasse, Wasser, Fels, Gleis, Gebäude,
   Bäume oder ein anderes Feld trifft. Es schmiegt sich so an die Umgebung an. Ergebnis: f.poly (absolute Punkte),
   f.rad (grösster Radius), f.w/f.h (Ausdehnung entlang/quer zu f.a, für ältere Prüfungen).
   f.tw/f.th = Wunschgrösse, f.sd = Zufall für leichte Unregelmässigkeit. Alte Spielstände: Felder ohne poly
   bleiben Rechtecke, bis eine Strasse/Gleis/ein Ausbau sie berührt (dann werden sie umgeformt). */
const FN=40;
function ptInPoly(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
/* Punkt im Feld (m = Rand-Zuschlag) */
function inField(f,x,y,m=0){
  if(f.poly){if(hyp(x-f.x,y-f.y)>f.rad+m)return false;if(ptInPoly(f.poly,x,y))return true;
    if(m>0)for(const p of f.poly)if(hyp(p[0]-x,p[1]-y)<m)return true;return false}
  const c=Math.cos(-f.a),s=Math.sin(-f.a),dx=x-f.x,dy=y-f.y;return Math.abs(dx*c-dy*s)<f.w/2+m&&Math.abs(dx*s+dy*c)<f.h/2+m}
/* Feld und gedrehte Box B berühren sich */
function fieldHitBox(f,B,m){
  if(!f.poly)return boxHit(B,{x:f.x,y:f.y,w:f.w,d:f.h,rot:f.a},m);
  if(hyp(f.x-B.x,f.y-B.y)>f.rad+hyp(B.w,B.d)/2+m)return false;
  for(const p of f.poly)if(inBoxPt(B,p[0],p[1],m))return true;
  const c=Math.cos(B.rot),s=Math.sin(B.rot);
  for(let u=-B.w/2;u<=B.w/2+.1;u+=8)for(let v=-B.d/2;v<=B.d/2+.1;v+=8)if(ptInPoly(f.poly,B.x+u*c-v*s,B.y+u*s+v*c))return true;
  return false}
/* Prüffunktion "Punkt ist für Feld f gesperrt" (Strasse, Gleis, Wasser, Fels, Gebäude, Boxen, Bäume, andere Felder) */
function fieldBlocker(f,R,extra){
  const E=edges.filter(e=>e.pts.some(p=>hyp(p[0]-f.x,p[1]-f.y)<R+e.len+20)),
    Bd=blds.filter(b=>hyp(b.x-f.x,b.y-f.y)<R+rad(b)+8),
    T=trees.filter(t=>hyp(t.x-f.x,t.y-f.y)<R+t.r),
    O=fields.filter(o=>o!==f&&hyp(o.x-f.x,o.y-f.y)<R+(o.rad||Math.max(o.w,o.h))+10),
    X=extra||[];
  return(x,y)=>{if(x<4||y<4||x>WW-4||y>HH-4||isWater(x,y,3)||isRock(x,y,4))return true;
    for(const e of E)if(nearestOn(e.pts,e.cum,x,y).d<HW[e.lv]+4)return true;
    if(rails&&nearestOn(rails.pts,rails.cum,x,y).d<14)return true;
    for(const b of Bd)if(hyp(b.x-x,b.y-y)<rad(b)+4)return true;
    for(const B of X)if(inBoxPt(B,x,y,3))return true;
    for(const t of T)if(hyp(t.x-x,t.y-y)<t.r*.6+1)return true;
    for(const o of O)if(inField(o,x,y,2))return true;return false}}
/* Feld f (Mittelpunkt, Winkel, Wunschgrösse) neu wachsen lassen. extra = zusätzliche Hindernis-Boxen. false = kein Platz */
function growField(f,extra,minArea=.25){
  const tw=f.tw||f.w,th=f.th||f.h,R=hyp(tw,th)/2+10,sd=f.sd||(f.sd=Math.random()*100);
  const old=f.poly,ox=f.x,oy=f.y,blocked=fieldBlocker(f,R,extra);
  if(blocked(f.x,f.y)){ // Mittelpunkt verdrängt: neuen Mittelpunkt aus dem alten Umriss suchen
    let ok=false;if(old)for(let i=0;i<old.length&&!ok;i+=4){const px=old[i][0]+(ox-old[i][0])*.3,py=old[i][1]+(oy-old[i][1])*.3;if(!blocked(px,py)){f.x=px;f.y=py;ok=true}}
    if(!ok){f.x=ox;f.y=oy;return false}}
  const cx=f.x,cy=f.y,r=[];
  for(let i=0;i<FN;i++){const th0=i/FN*Math.PI*2,lc=Math.cos(th0),ls=Math.sin(th0),
      lim=Math.min(tw/2/Math.max(.001,Math.abs(lc)),th/2/Math.max(.001,Math.abs(ls)))*(1+.07*Math.sin(i*2.3+sd)),
      a=th0+f.a,c=Math.cos(a),s=Math.sin(a);let d=0;while(d<lim&&!blocked(cx+c*(d+2),cy+s*(d+2)))d+=2;r.push(Math.max(2,Math.min(d,lim)-1))}
  for(let k=0;k<7;k++)for(let i=0;i<FN;i++)r[i]=Math.min(r[i],(r[(i+FN-1)%FN]+r[(i+1)%FN])/2+2); // Spitzen und schmale Zungen abtragen (zwischen Hindernissen)
  const P=r.map((v,i)=>{const a=i/FN*Math.PI*2+f.a;return[Math.round((cx+Math.cos(a)*v)*10)/10,Math.round((cy+Math.sin(a)*v)*10)/10]});
  let A2=0;for(let i=0;i<FN;i++){const p=P[i],q=P[(i+1)%FN];A2+=(p[0]-cx)*(q[1]-cy)-(q[0]-cx)*(p[1]-cy)}
  if(Math.abs(A2)/2<tw*th*minArea){f.x=ox;f.y=oy;return false}
  const c0=Math.cos(f.a),s0=Math.sin(f.a);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
  for(const p of P){const u=(p[0]-cx)*c0+(p[1]-cy)*s0,v=-(p[0]-cx)*s0+(p[1]-cy)*c0;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
  f.tw=tw;f.th=th;f.poly=P;f.rad=Math.max(...r)+2;f.w=u1-u0;f.h=v1-v0;return true}
/* Felder, die pred erfüllen, neu formen; wo kein Platz bleibt, verschwindet das Feld */
function fieldsFix(pred,extra){let gone=false;
  for(const f of fields.slice()){if(!pred(f))continue;const r0=(f.rad||Math.max(f.w,f.h)/2)+12,x0=f.x,y0=f.y;
    if(!growField(f,extra)){fields=fields.filter(o=>o!==f);gone=true}
    markR(x0,y0,r0);markR(f.x,f.y,(f.rad||0)+12)}
  if(gone){cows=cows.filter(c=>fields.includes(c.fl));for(const b of blds)if(b.t==='F')hofWeide(b)}}
/* Feld nahe an einer Linie (Strasse/Gleis, Halbbreite m) */
function fieldNear(f,pts,cum,m){const r=f.rad||Math.max(f.w,f.h)/2;if(nearestOn(pts,cum,f.x,f.y).d>r+m)return false;
  return f.poly?(nearestOn(pts,cum,f.x,f.y).d<m||f.poly.some(p=>nearestOn(pts,cum,p[0],p[1]).d<m)):true}

/* Dauerprüfung: ein Feld pro Aufruf prüfen (Umriss und Inneres im 6-px-Raster). Hat sich die Umgebung verändert
   (Strasse ausgebaut/begradigt, Gebäude, Hof ...), wird das Feld neu geformt oder entfernt. */
let fieldChk=0,fieldAcc=0;
function fieldValid(f){if(!f.poly)return false; // alte Rechteck-Felder werden dabei zu Flächen umgeformt
  const bl=fieldBlocker(f,(f.rad||60)+10);
  for(const p of f.poly)if(bl(p[0],p[1]))return false;
  for(let u=-f.rad;u<=f.rad;u+=6)for(let v=-f.rad;v<=f.rad;v+=6){const x=f.x+u,y=f.y+v;if(ptInPoly(f.poly,x,y)&&bl(x,y))return false}
  return true}
function fieldCheck(){if(!fields.length)return;const f=fields[fieldChk++%fields.length];if(!fieldValid(f))fieldsFix(o=>o===f)}

/* Zeichen-Umriss: ART.field rundet mit arcTo (Radius 7). Liegen Punkte dicht beieinander oder bilden spitze Ecken,
   schiesst arcTo weit über die Kante hinaus (gestreifte Strahlen). Darum: Ecken abschneiden (Chaikin), gleichmässig
   alle 14 px neu abtasten und Punkte mit spitzem Winkel (unter 100 Grad) weglassen. Ergebnis wird je Umriss gemerkt. */
const fdCache=new WeakMap();
function chaikin(P){const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}return o}
function resamplePoly(P,S){const n=P.length,L=[0];for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];L.push(L[i]+hyp(b[0]-a[0],b[1]-a[1]))}
  const tot=L[n],m=Math.max(5,Math.round(tot/S)),o=[];let j=0;
  for(let k=0;k<m;k++){const d=tot*k/m;while(L[j+1]<d)j++;const a=P[j],b=P[(j+1)%n],t=(d-L[j])/((L[j+1]-L[j])||1);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}return o}
function dropSharp(P,minDeg){let o=P;for(let it=0;it<8&&o.length>6;it++){const n=o.length,keep=[];let cut=0;
    for(let i=0;i<n;i++){const a=o[(i+n-1)%n],b=o[i],c=o[(i+1)%n],u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],
      ang=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/((hyp(u[0],u[1])*hyp(v[0],v[1]))||1))))*180/Math.PI;
      if(ang<minDeg&&n-cut>6){cut++;i++;if(i<n)keep.push(o[i])}else keep.push(b)}
    if(!cut)break;o=keep}return o}
function fieldDrawPoly(f){let d=fdCache.get(f.poly);if(!d){d=dropSharp(resamplePoly(chaikin(chaikin(f.poly)),14),100);fdCache.set(f.poly,d)}return d}
