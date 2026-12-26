/* ================= Marktplatz als freie Form =================
   Philipp 16.12.: Der Markt ist kein festes Rechteck, sondern füllt die freie Fläche an seinen Strassen.
   Vom Mittelpunkt aus wird in 32 Richtungen abgetastet, bis Strasse, Gebäude, Wasser, Fels, Gleis, Feld
   oder Kartenrand kommen. Kleine Häuser (R/C/I/B) dürfen dem Platz weichen (höchstens 8).
   Reicht die Fläche nicht für die nächste Stufe, kommt eine Meldung statt Wachstum.
   Gespeichert: b.poly (Weltpunkte), b.pr (Innenradius), b.pw/b.pd (Ausdehnung in Blickrichtung). */
const MKT_R=[0,38,52,68],MKT_A=[0,2200,5000,9000],MKT_N=72,MKT_GAP=9,MKT_X=2; // MKT_X: bis zu dieser Reichweite (Filterradius mal Radius; Anfüge-Reichweite 1.6 x Grundform) fügt sich der Platz an eine Strasse an
function polyArea(P){let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j][0]+P[i][0])*(P[j][1]-P[i][1]);return Math.abs(a)/2}
function pip(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function inBoxPt(B,x,y,m){const c=Math.cos(B.rot),s=Math.sin(B.rot),dx=x-B.x,dy=y-B.y;return Math.abs(dx*c+dy*s)<B.w/2+m&&Math.abs(-dx*s+dy*c)<B.d/2+m}
/* Überlappen Polygon und gedrehte Box (mit Rand m)? */
function polyBoxHit(P,B,m){for(const [x,y] of P)if(inBoxPt(B,x,y,m))return true;
  const c=Math.cos(B.rot),s=Math.sin(B.rot),hw=B.w/2+m,hd=B.d/2+m;
  for(let u=-1;u<=1;u+=.25)for(const v of[-1,1]){if(pip(P,B.x+u*hw*c-v*hd*s,B.y+u*hw*s+v*hd*c))return true;if(pip(P,B.x+v*hw*c-u*hd*s,B.y+v*hw*s+u*hd*c))return true}
  return pip(P,B.x,B.y)}
/* Platzform für Stufe lv um (cx,cy). weich=true: kleine Häuser sind kein Hindernis (sie würden weichen) */
/* Fast gerade Punktfolgen zusammenfassen (Douglas-Peucker, geschlossen), damit lange gerade Seiten entstehen */
function mktSimplify(P,eps){const n=P.length;if(n<5)return P;let i0=0,dm=-1;for(let i=1;i<n;i++){const d=hyp(P[i][0]-P[0][0],P[i][1]-P[0][1]);if(d>dm){dm=d;i0=i}}
  const keep=new Uint8Array(n);keep[0]=keep[i0]=1;
  const dp=(a,b)=>{const L=b>a?b-a:b+n-a;if(L<2)return;const A=P[a],B=P[b%n],vx=B[0]-A[0],vy=B[1]-A[1],l=hyp(vx,vy)||1;let mx=-1,mi=-1;
    for(let k=1;k<L;k++){const q=P[(a+k)%n],d=Math.abs((q[0]-A[0])*vy-(q[1]-A[1])*vx)/l;if(d>mx){mx=d;mi=(a+k)%n}}if(mx>eps){keep[mi]=1;dp(a,mi);dp(mi,b)}};
  dp(0,i0);dp(i0,0);return P.filter((_,i)=>keep[i])}
/* Abgeschrägte Ecken (zwischen zwei langen Seiten) durch den Schnittpunkt der Seiten ersetzen, damit der Platz eckig anliegt */
function mktCorners(P){let Q=P.slice();for(let it=0;it<8;it++){let ch=false;const n=Q.length;if(n<5)break;
  for(let i=0;i<n;i++){const a=Q[(i+n-1)%n],b=Q[i],c=Q[(i+1)%n],d=Q[(i+2)%n];if(hyp(c[0]-b[0],c[1]-b[1])>16||hyp(b[0]-a[0],b[1]-a[1])<10||hyp(d[0]-c[0],d[1]-c[1])<10)continue;
    const x1=b[0]-a[0],y1=b[1]-a[1],x2=d[0]-c[0],y2=d[1]-c[1],den=x1*y2-y1*x2;if(Math.abs(den)<1e-6)continue;
    const t=((c[0]-a[0])*y2-(c[1]-a[1])*x2)/den,px=a[0]+x1*t,py=a[1]+y1*t,mx=(b[0]+c[0])/2,my=(b[1]+c[1])/2;if(hyp(px-mx,py-my)>14)continue;
    Q.splice(i,2,[px,py]);ch=true;break}
  if(!ch)break}return Q}
function mktPoly(cx,cy,lv,self,weich,R0ov){
  const R0=R0ov||MKT_R[lv],R=R0*MKT_X,E=edges.filter(e=>e.pts.some(p=>Math.abs(p[0]-cx)<R+60&&Math.abs(p[1]-cy)<R+60)),
    H=blds.filter(b=>b!==self&&hyp(b.x-cx,b.y-cy)<R+rad(b)/.85+4).map(b=>({b,B:boxOf(b),soft:weich&&'RCIB'.includes(b.t)&&!b.sub&&!b.cons})),
    F=fields.filter(f=>hyp(f.x-cx,f.y-cy)<R+Math.max(f.w,f.h)),RN=nodes.filter(n=>n.k==='R'&&hyp(n.x-cx,n.y-cy)<R+RFOOT(n)+10),
    rl=rails&&rails.pts.some(p=>Math.abs(p[0]-cx)<R+20&&Math.abs(p[1]-cy)<R+20);
  // Grenzrahmen je Strasse (um den Abstand erweitert): ausserhalb ist der Abstand sicher grösser, nearestOn entfällt (gleiches Ergebnis, schneller)
  const EB=E.map(e=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of e.pts){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}const m=HW[e.lv]+(e.lv>=2?MKT_GAP:3);return[x0-m,y0-m,x1+m,y1+m,m]});
  const roadAt=(x,y)=>{for(let i=0;i<E.length;i++){const q=EB[i];if(x<q[0]||x>q[2]||y<q[1]||y>q[3])continue;const e=E[i];if(nearPts(e.pts,x,y,q[4]))return true}return false};
  const blocked=(x,y)=>{if(x<6||y<6||x>WW-6||y>HH-6||isWater(x,y,3)||isRock(x,y,3))return true;
    if(roadAt(x,y))return true;
    for(const h of H)if(!h.soft&&inBoxPt(h.B,x,y,2))return true;
    for(const f of F)if(inField(f,x,y,2))return true
    for(const n of RN)if(hyp(x-n.x,y-n.y)<RFOOT(n)+1)return true;
    if(rl&&nearPts(rails.pts,x,y,12))return true;return false};
  if(blocked(cx,cy))return null;
  // Grundform ist ein zur Strasse ausgerichtetes Quadrat (gerade Seiten für Stände/Halle), Hindernisse schneiden es zu
  const rot=self&&self.a!=null?self.a+Math.PI/2:0,Rq=R0*.89;
  let r=[];for(let i=0;i<MKT_N;i++){const b0=i/MKT_N*Math.PI*2,a=b0+rot,c=Math.cos(a),s=Math.sin(a),lim=Rq/Math.max(Math.abs(Math.cos(b0)),Math.abs(Math.sin(b0)));let d=0;while(d<lim&&!blocked(cx+c*(d+2),cy+s*(d+2)))d+=2;d=Math.min(d,lim);
    // Weiter draussen liegt eine Strasse in Reichweite? Dann bis auf Randabstand heranwachsen (nur Strassen, kein anderes Hindernis davor)
    if(d>=lim-1){const L2=lim*1.6;let e2=lim;while(e2<L2){const x=cx+c*(e2+2),y=cy+s*(e2+2);if(blocked(x,y)){if(roadAt(x,y))d=e2;break}e2+=2}}
    r.push(d)}
  for(let k=0;k<2;k++)r=r.map((v,i)=>Math.min(v,(r[(i+MKT_N-1)%MKT_N]+r[(i+1)%MKT_N])/2+8)); // Spitzen glätten
  // Zungen kappen: ragt eine Gruppe Strahlen weit über den Schnitt der Umgebung (±5 Strahlen) hinaus, wird sie darauf begrenzt
  for(let k=0;k<3;k++){const q=r.slice();r=q.map((v,i)=>{let sm=0;for(let j=-5;j<=5;j++)sm+=q[(i+j+MKT_N)%MKT_N];return Math.min(v,sm/11*1.15)})}
  // Einkerbungen glätten (Philipp 25.12.: «komische Formen»): liegt ein Strahl deutlich hinter der Sehne seiner Nachbarn (Hindernis schneidet ein Loch), werden die Nachbarn zurückgenommen. Nur kürzer, nie länger, also keine neuen Hindernisse.
  {const ct=Math.cos(Math.PI*2/MKT_N);for(let it=0;it<60;it++){let ch=false;for(let i=0;i<MKT_N;i++){const a=(i+MKT_N-1)%MKT_N,b=(i+1)%MKT_N,chord=2*r[a]*r[b]*ct/(r[a]+r[b]);
    if(r[i]<chord*.92){const big=r[a]>=r[b]?a:b;r[big]=Math.max(4,r[big]*.94);ch=true}}if(!ch)break}}
  const P=mktCorners(mktSimplify(r.map((v,i)=>{const a=i/MKT_N*Math.PI*2+rot;return[cx+Math.cos(a)*Math.max(4,v),cy+Math.sin(a)*Math.max(4,v)]}),2.5));
  const soft=H.filter(h=>h.soft&&polyBoxHit(P,h.B,1)).map(h=>h.b);
  return{P,cx,cy,area:polyArea(P),pr:Math.min(...r),soft}}
/* Beste Form aus einigen Mittelpunkten (aktueller Platz und weiter weg von der Zufahrt) */
function mktCands(m,lv){const cand=[[m.x,m.y]];const Bx=mktBox(m,lv);if(Bx)cand.push([Bx.x,Bx.y]);
  const e=m.acc&&EM.get(m.acc.e);if(e){const q=nearestOn(e.pts,e.cum,m.x,m.y),p=at(e.pts,e.cum,q.s),side=Math.sign((m.x-p[0])*-p[3]+(m.y-p[1])*p[2])||1;
    for(const off of[HW[e.lv]+MKT_R[lv]*.6,HW[e.lv]+MKT_R[lv]*.85])for(const ds of[0,-20,20])cand.push((()=>{const p2=at(e.pts,e.cum,clamp(q.s+ds,0,e.len));return[p2[0]-p2[3]*off*side,p2[1]+p2[2]*off*side]})())}
  return cand}
function mktScore(m,lv,[x,y],weich){const o=mktPoly(x,y,lv,m,weich);if(!o)return null;o.score=o.area-o.soft.length*400+(A.plazaFit&&o.area>=MKT_A[lv]&&A.plazaFit(o.P,lv).ok?1e6:0);return o}
function mktBest(m,lv,weich){let best=null;for(const c of mktCands(m,lv)){const o=mktScore(m,lv,c,weich);if(o&&(!best||o.score>best.score))best=o}return best}
function mktApply(m,o){markB(m);m.poly=o.P.map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10]);m.x=o.cx;m.y=o.cy;m.pr=o.pr;mktDims(m);markB(m);clearTrees(m.x,m.y,MKT_R[m.lv]);{const n0=trees.length,P=m.poly;trees=trees.filter(t=>{if(pip(P,t.x,t.y))return false;const m2=t.r*.6+2;for(let i=0,j=P.length-1;i<P.length;j=i++){const ax=P[j][0],ay=P[j][1],bx=P[i][0],by=P[i][1],dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1,u=clamp(((t.x-ax)*dx+(t.y-ay)*dy)/L,0,1);if(hyp(t.x-ax-dx*u,t.y-ay-dy*u)<m2)return false}return true});if(trees.length!==n0)markR(m.x,m.y,(m.pw||200)+20)}netDirty=true}
function mktDims(m){if(!m.poly)return;const c=Math.cos(m.a+Math.PI/2),s=Math.sin(m.a+Math.PI/2);let w=0,d=0;for(const [x,y] of m.poly){const dx=x-m.x,dy=y-m.y;w=Math.max(w,Math.abs(dx*c+dy*s));d=Math.max(d,Math.abs(-dx*s+dy*c))}m.pw=w*2;m.pd=d*2}
/* Altes Rechteck als Polygon (Rückfall für alte Spielstände ohne Platz) */
function mktRectPoly(m){const B=boxOf(m),c=Math.cos(B.rot),s=Math.sin(B.rot),P=[];for(const [u,v] of[[-1,-1],[1,-1],[1,1],[-1,1]])P.push([B.x+u*B.w/2*c-v*B.d/2*s,B.y+u*B.w/2*s+v*B.d/2*c]);return P}
/* Beim Laden und nach dem Dorfmarkt-Meilenstein: Form bestimmen, ohne Häuser zu verdrängen */
function mktEnsure(){const m=byId(G.market);if(!m||m.t!=='M'||m.poly||isSite(m))return;
  const o=mktPoly(m.x,m.y,m.lv,m,false);if(o&&o.area>=MKT_A[m.lv]*.6)mktApply(m,o);else{m.poly=mktRectPoly(m);m.pr=Math.min(...sz(m))/2;mktDims(m);netDirty=true}}
let mktMsgT={};
function mktNoRoom(lv,why){const k=lv;if(now-(mktMsgT[k]??-1e9)<600)return;mktMsgT[k]=now;
  toast(`Für den ${lv===2?'Marktplatz':'Stadtplatz'} ist am Markt zu wenig Platz${why?' ('+why+')':''}. Halte die Fläche neben dem Markt frei oder verlege eine Strasse.`)}
/* Vorbehalt für die grösste Stufe: dort bauen keine neuen Häuser (wird bei Wegänderungen neu berechnet) */
function mktReservePoly(){const m=byId(G.market);if(!m||m.lv>=3||!m.acc||isSite(m))return null;const k=lastSig+':'+m.lv+':'+edges.length;if(m._rpk!==k){m._rpk=k;const o=mktBest(m,3,true);m._rp=o&&o.area>=MKT_A[3]*.8?o.P:null}return m._rp}

/* Philipp 18.12.: Der Markt fügt sich an neue Strassen in Reichweite an und weicht breiteren Strassen (keine Häuser weichen) */
function mktRegrow(){const m=byId(G.market);if(!m||m.t!=='M'||!m.poly||isSite(m)||m.cons||m.npoly)return;
  let lk=0;for(const e of edges)lk+=e.lv*(e.id%997+1);const k=lastSig+':'+edges.length+':'+lk+':'+blds.length+':'+trees.length+':'+m.lv;if(m._gk===k)return;m._gk=k;
  const o=mktPoly(m.x,m.y,m.lv,m,false);if(!o||o.area<MKT_A[m.lv]*.6)return;
  const a0=polyArea(m.poly);if(o.area>a0*1.03||o.area<a0*.97){const ox=m.x,oy=m.y;mktApply(m,{P:o.P,cx:ox,cy:oy,pr:o.pr})}}

/* Steine unter Strassen entfernen (kostenlos, Philipp 18.12.) */
function rocksFix(){const k=lastSig+':'+edges.length+':'+rocks.length;if(rocksFix.k===k)return;rocksFix.k=k;
  const gone=rocks.filter(r=>edges.some(e=>nearestOn(e.pts,e.cum,r.x,r.y).d<HW[e.lv]+r.r*.9+2));
  if(gone.length){rocks=rocks.filter(r=>!gone.includes(r));G.rocks=rocks;for(const r of gone){poof(r.x,r.y,0);terrLocal(r.x,r.y,r.r+12)}}rocksFix.k=lastSig+':'+edges.length+':'+rocks.length}

/* Kirchhof als freie Form (Philipp 18.12.): wie der Markt füllt er die freie Fläche um die Kirche bis zu Strassen, Häusern, Wasser und Feldern.
   Gespeichert: b.kh (Weltpunkte). Häuser und Strassen dürfen später dazukommen, dann passt sich der Kirchhof an (khTick). */
function khCalc(b){const [bw,bd]=sz(b),o=mktPoly(b.x,b.y,Math.min(3,b.lv),b,false,hyp(bw,bd)/2+26),rot=b.a+Math.PI/2,c=Math.cos(rot),s=Math.sin(rot),box=m=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.x+u*(bw/2+m)*c-v*(bd/2+m)*s,b.y+u*(bw/2+m)*s+v*(bd/2+m)*c]);
  if(!o||box(1.5).some(p=>!pip(o.P,p[0],p[1])))return box(3);return o.P}
function khApply(b,P){const R=hyp(...sz(b))/2+60;markR(b.x,b.y,R);b.kh=P.map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10]);markR(b.x,b.y,R);
  const n0=trees.length;trees=trees.filter(t=>!pip(P,t.x,t.y));if(trees.length!==n0)markR(b.x,b.y,R);netDirty=true}
function khTick(){let lk=0;for(const e of edges)lk+=e.lv*(e.id%997+1);
  for(const b of blds){if(b.t!=='K'||b.cons)continue;const k=lastSig+':'+edges.length+':'+lk+':'+blds.length+':'+fields.length+':'+b.lv+':'+Math.round(b.x)+','+Math.round(b.y);if(b._gk===k)continue;b._gk=k;
    const P=khCalc(b);if(!b.kh||Math.abs(polyArea(P)-polyArea(b.kh))>polyArea(b.kh)*.03)khApply(b,P)}}
