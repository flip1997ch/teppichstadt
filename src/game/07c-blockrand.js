/* ================= Blockrand auf freier Fläche zwischen Strassen =================
   Philipp 18.12.: Das Zentrum soll städtisch wirken. Statt kleiner Rechtecke entstehen Blockränder:
   Vom Mittelpunkt einer freien Stelle wird in BR_N Richtungen bis zur Strasse (mit Gehweg-Abstand) getastet.
   Kommt jede Richtung vor BR_MAX an ein Hindernis, ist die Fläche ringsum umschlossen und ergibt ein Polygon.
   Kleine Häuser darin weichen (Baustelle wie beim Markt). Der Block wächst später in Stufen 1..3 (Dichte).
   Gespeichert wie ein Stadtblock (t 'X') mit b.poly, b.w/b.d (Ausdehnung), b.bo = {c:Eckenform}. */
const BR_BAND=62,BR_TIP=[13,30],BR_N=72,BR_MAX=170,BR_BACK=62,BR_VMAX=22,BR={scan:null,next:0,upT:0,fail:{}};
window.__br=BR; // Konsole: __br.fail zeigt, woran die Blocksuche scheitert
const brF=k=>{BR.fail[k]=(BR.fail[k]||0)+1;return null}; // Zähler, warum eine Fläche scheitert (Diagnose: BR.fail)
function brGap(e){return HW[e.lv]+(e.lv>=2?SWGAP:4)}
function brPoly(cx,cy,self,lim){
  const R=BR_MAX+24,E=edges.filter(e=>e.pts.some(p=>Math.abs(p[0]-cx)<R+60&&Math.abs(p[1]-cy)<R+60)),
    H=blds.filter(b=>b!==self&&hyp(b.x-cx,b.y-cy)<R+rad(b)/.85+4).map(b=>({b,B:boxOf(b),soft:'RCIB'.includes(b.t)&&!b.sub&&!b.cons&&!b.merging})),
    F=fields.filter(f=>hyp(f.x-cx,f.y-cy)<R+Math.max(f.w,f.h)),RN=nodes.filter(n=>n.k==='R'&&hyp(n.x-cx,n.y-cy)<R+RFOOT(n)+10),
    rl=rails&&rails.pts.some(p=>Math.abs(p[0]-cx)<R+20&&Math.abs(p[1]-cy)<R+20);
  let roadHit=false;
  const blocked=(x,y)=>{if(lim&&!pip(lim,x,y)){roadHit=true;return true} // beim Teilen: Reste bleiben im alten Blockgebiet
    if(x<8||y<8||x>WW-8||y>HH-8||isWater(x,y,4)||isRock(x,y,3))return true;
    let near=1e9;for(const e of E){const dd=nearestOn(e.pts,e.cum,x,y).d-brGap(e);if(dd<0){roadHit=true;return true}if(dd<near)near=dd}
    if(!lim&&near>BR_BAND)return true; // Band: Block reicht höchstens BR_BAND hinter den Gehweg (Philipp 22.12.: keine riesige leere Mitte)
    for(const h of H){if(h.soft)continue;if(h.b.poly){if(pip(h.b.poly,x,y))return true}else if(inBoxPt(h.B,x,y,2))return true}
    for(const f of F)if(inField(f,x,y,2))return true;
    for(const n of RN)if(hyp(x-n.x,y-n.y)<RFOOT(n)+1)return true;
    if(rl&&nearestOn(rails.pts,rails.cum,x,y).d<14)return true;return false};
  if(blocked(cx,cy))return brF('mitteBlockiert');
  // Voll umschlossene Flächen sind in frei gezeichneten Netzen selten: offene Richtungen (Wiese hinter der Häuserreihe)
  // werden auf BR_BACK gekappt, der Block bekommt dort eine gerade Rückseite.
  const r=[],op=[];let open=0,road=0;
  for(let i=0;i<BR_N;i++){const a=i/BR_N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);let d=0;roadHit=false;const bk=(x,y)=>blocked(x,y)||(hyp(x-cx,y-cy)>BR_TIP[1]&&(blocked(x-s*BR_TIP[0],y+c*BR_TIP[0])||blocked(x+s*BR_TIP[0],y-c*BR_TIP[0]))); // schmale Spitzen kappen
    while(d<BR_MAX&&!bk(cx+c*(d+3),cy+s*(d+3)))d+=3;
    const o=d>=BR_MAX-3;if(!o){let lo=d,hi=d+3;for(let k=0;k<3;k++){const m=(lo+hi)/2;if(bk(cx+c*m,cy+s*m))hi=m;else lo=m}d=lo}/* genau bis zur Gehwegkante */if(!o){roadHit=false;blocked(cx+c*(d+2.5),cy+s*(d+2.5))}if(o)open++;else if(roadHit)road++;op.push(o);r.push(o?BR_BACK:d)}
  if(open>(lim?BR_N*.2:BR_N*BR.cfg.open))return brF('zuOffen');if(road<BR_N*(lim?.4:BR.cfg.road))return brF('wenigStrasse');
  const rmax=Math.max(...r);
  for(let k=0;k<2;k++)for(let i=0;i<BR_N;i++)r[i]=Math.min(r[i],(r[(i+BR_N-1)%BR_N]+r[(i+1)%BR_N])/2+12);
  let pts=r.map((v,i)=>{const a=i/BR_N*Math.PI*2;return[cx+Math.cos(a)*Math.max(4,v),cy+Math.sin(a)*Math.max(4,v)]});
  // Möglichst feine Vereinfachung, die die Grafik noch als Block akzeptiert (Lücke zum Gehweg höchstens eps px)
  let P=null;const clean=Q=>{const R=[];for(const p of Q)if(!R.length||hyp(p[0]-R[R.length-1][0],p[1]-R[R.length-1][1])>=9)R.push(p);while(R.length>3&&hyp(R[0][0]-R[R.length-1][0],R[0][1]-R[R.length-1][1])<9)R.pop();return R};
  for(const eps of[2.5,3.5,5,7,9,12,16]){const Q=clean(mktSimplify(pts,eps));if(Q.length<4||Q.length>BR_VMAX)continue;if(A.blockPolyFit(Q,1).ok){P=Q;break}}
  if(!P)return brF('keineForm');
  const soft=H.filter(h=>h.soft&&polyBoxHit(P,h.B,1)).map(h=>h.b);
  const ar=polyArea(P);if(ar<.14*Math.PI*rmax*rmax)return brF('unkompakt'); // keine schmale Zacken-Form
  return{P,lim:!!lim,area:ar,soft,F:pts.map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10])}}
function brDims(b){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of b.poly){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
  b.x=(x0+x1)/2;b.y=(y0+y1)/2;b.w=x1-x0;b.d=y1-y0;b.pw=b.w;b.pd=b.d;b.a=-Math.PI/2;b.fixedA=true}
const brOpt=b=>({lv:b.lv,seed:b.seed,fam:b.fam??undefined,cham:b.bo?b.bo.c:.5,free:b.bo&&b.bo.free});
/* Kanten ohne Strasse davor (Mitte, Viertel, Dreiviertel am Gehweg-Abstand): dort entstehen keine Häuser */
function brFree(P){const E=edges.filter(e=>e.pts.some(p=>P.some(q=>hyp(p[0]-q[0],p[1]-q[1])<260))),F=[];
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];let hit=0;for(const t of[.25,.5,.75]){const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(E.some(e=>nearestOn(e.pts,e.cum,x,y).d<brGap(e)+16)||nodes.some(n=>n.k==='R'&&hyp(x-n.x,y-n.y)<RFOOT(n)+8))hit++}
    if(hit<2)F.push([(a[0]+b[0])/2,(a[1]+b[1])/2])}return F}
/* Wunsch-Stufe nach Einwohnern und Lage (variabel: im Zentrum früher dicht) */
function brWant(b,pop,mkt){const d=mkt?hyp(b.x-mkt.x,b.y-mkt.y):300,core=clamp(1.25-d/330,.2,1);return pop>=520*(1.6-core)&&core>.45?3:pop>=250*(1.5-core)?2:1}
function brMake(o){
  const nb=mkB('X',0,0);nb.poly=o.P.map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10]);brDims(nb);
  nb.bo={c:[0,.45,1][ri(3)],free:brFree(nb.poly).map(m=>[Math.round(m[0]*10)/10,Math.round(m[1]*10)/10])};nb.fp=o.F; // fp: genaue Fläche bis zur Gehwegkante (Pflaster, Clip)
  nb.fam=famAt(nb.x,nb.y);nb.pop=Math.max(60,Math.round(o.area/60/10)*10);
  nb.cons={need:clamp(3+o.soft.length,4,9),sent:0,got:0,t0:now,merge:o.soft.map(b=>b.id)};
  for(const b of o.soft)b.merging=true;blds.push(nb);{const P=nb.poly;trees=trees.filter(t=>!pip(P,t.x,t.y))}return nb}
/* Hof-Grösse (Philipp 22.12.: Blöcke zu gross, Hof in der Mitte zu leer; Häuser nur mit Strasse davor).
   Eine Fläche mit zu grossem Hof wird nicht als Block bebaut (normale Häuser, oder der Spieler baut eine Strasse durch, dann teilt brSplit sie).
   Eine Gasse statt Strasse zum Teilen gibt es bewusst nicht. */
const BR_HOFMAX=40,BR_STRASSE=.85;BR.cfg={open:.35,road:.4}; // vorläufig mild; streng (open 0, road BR_STRASSE) ergab in Test-Spielständen 0 Blöcke
function brParts(o){const f=A.blockPolyFit(o.P,1);if(!f.ok||f.inner+14>BR_HOFMAX)return[];
  return o.lim||o.P.length-brFree(o.P).length>=2?[o]:[]} // Strasse auf mindestens zwei Seiten (Philipp 22.12.)
function brMakeAll(o){const L=brParts(o),seen=new Set(),made=[];
  for(const q of L){const ids=q.soft.filter(b=>!seen.has(b.id));q.soft.forEach(b=>seen.add(b.id));q.soft=ids;made.push(brMake(q))}return made}
/* Strasse durch einen Block gebaut (Philipp 18.12.): der Block wird entfernt und die Teilflächen schliessen sich als neue Blöcke.
   Zu kleine Reste bekommen keinen Block und werden wieder normal bebaut. */
function brCut(b){const P=b.poly;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
  for(let x=x0+6;x<x1;x+=10)for(let y=y0+6;y<y1;y+=10){if(!pip(P,x,y))continue;for(const e of edges){if(nearestOn(e.pts,e.cum,x,y).d<brGap(e)-3)return true}for(const n of nodes)if(n.k==='R'&&hyp(x-n.x,y-n.y)<RR(n)+3)return true}return false}
function brSplit(){
  for(const b of blds){if(b.t!=='X'||!b.poly)continue;if(b._bk===lastSig)continue;b._bk=lastSig;if(!brCut(b))continue;
    const P=b.poly,ids=b.cons&&b.cons.merge;if(ids){const set=new Set(ids);for(const o of blds)if(set.has(o.id))o.merging=false}
    markB(b);poof(b.x,b.y,0);blds=blds.filter(o=>o!==b);cars=cars.filter(o=>o.src!==b&&o.dst!==b);netDirty=true;
    // Teilflächen suchen: Raster im alten Polygon, jede gefundene Fläche zählt einmal
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
    const seen=[];let made=0;
    for(let x=x0+6;x<x1&&made<3;x+=12)for(let y=y0+6;y<y1&&made<3;y+=12){if(!pip(P,x,y)||seen.some(Q=>pip(Q,x,y)))continue;
      const o=brPoly(x,y,null,P);if(!o)continue;seen.push(o.P);if(o.area<600||!A.blockPolyFit(o.P,1).ok||o.soft.some(h=>h.t==='X'))continue;
      brMakeAll(o).length&&made++}
    toast(made?'Der Häuserblock wurde durch die neue Strasse geteilt und schliesst sich an beiden Seiten neu.':'Der Häuserblock musste der neuen Strasse weichen.');
    return}}
/* Häuserzeilen (Philipp 22.12.): statt eines frei geformten Polygons ein Rechteck fester Tiefe Wand an Wand an einem geraden Stück Strassenkante.
   Das Rechteck trägt die Blockgrafik (Reihe): Häuser nur an der Strassenseite, dahinter Garten (bo.free). Kurven beenden die Zeile. */
const BR_TIEFE=50,BR_ZMIN=66,BR_ZMAX=150;
function brRowOk(P,self){ // Rechteck P (4 Ecken) frei? Weiche Häuser (Wohnen/Gewerbe) dürfen darin stehen und weichen später.
  const x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1])),R=hyp(x1-x0,y1-y0)/2+30,cx=(x0+x1)/2,cy=(y0+y1)/2;
  const E=edges.filter(e=>e.pts.some(p=>hyp(p[0]-cx,p[1]-cy)<R+260)),
    H=blds.filter(b=>b!==self&&hyp(b.x-cx,b.y-cy)<R+rad(b)/.85+4&&!('RCIB'.includes(b.t)&&!b.sub&&!b.cons&&!b.merging)).map(b=>({b,B:boxOf(b)})),
    F=fields.filter(f=>hyp(f.x-cx,f.y-cy)<R+Math.max(f.w,f.h)),RN=nodes.filter(n=>n.k==='R'&&hyp(n.x-cx,n.y-cy)<R+RFOOT(n)+10),
    rl=rails&&rails.pts.some(p=>hyp(p[0]-cx,p[1]-cy)<R+20);
  const bad=(x,y)=>{if(x<8||y<8||x>WW-8||y>HH-8||isWater(x,y,4)||isRock(x,y,3))return true;
    for(const e of E)if(nearestOn(e.pts,e.cum,x,y).d<brGap(e)-1.5)return true;
    for(const h of H){if(h.b.poly){if(pip(h.b.poly,x,y))return true}else if(inBoxPt(h.B,x,y,2))return true}
    for(const f of F)if(inField(f,x,y,2))return true;
    for(const n of RN)if(hyp(x-n.x,y-n.y)<RFOOT(n)+1)return true;
    if(rl&&nearestOn(rails.pts,rails.cum,x,y).d<14)return true;return false};
  if(P.length>4){for(let x=x0;x<=x1;x+=7)for(let y=y0;y<=y1;y+=7)if(pip(P,x,y)&&bad(x,y))return false;return true}
  const[a,b,c,d]=P;for(let i=0;i<=10;i++)for(let j=0;j<=4;j++){const u=i/10,v=j/4,t0=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],t1=[d[0]+(c[0]-d[0])*u,d[1]+(c[1]-d[1])*u];
    if(bad(t0[0]+(t1[0]-t0[0])*v,t0[1]+(t1[1]-t0[1])*v))return false}
  return true}
/* Eckblöcke (L-Form) an Kreuzungen: zwei gerade Strassenstücke, die an einem Knoten zusammenkommen, spannen eine Ecke auf (Winkel 60..125 Grad).
   Der Winkel K liegt je Strasse im Gehwegabstand, zwei Arme (Tiefe BR_TIEFE) laufen an den Strassen entlang. Strasse auf zwei Seiten. */
function brStraight(e,atA){const P=atA?e.pts:e.pts.slice().reverse();let m=1;const h0=Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]);
  while(m<P.length-1){const h=Math.atan2(P[m+1][1]-P[m][1],P[m+1][0]-P[m][0]);let dh=Math.abs(h-h0);if(dh>Math.PI)dh=2*Math.PI-dh;if(dh>.1)break;m++}
  const L=hyp(P[m][0]-P[0][0],P[m][1]-P[0][1]);return{u:[(P[m][0]-P[0][0])/L,(P[m][1]-P[0][1])/L],len:L,o:P[0]}}
function brCorners(mkt,RB){const out=[];
  for(const n of nodes){if(n.k==='R'||hyp(n.x-mkt.x,n.y-mkt.y)>RB)continue;
    const I=[];for(const e of edges){if(e.lv<1||e.pts.length<2)continue;if(e.a===n.id)I.push({e,...brStraight(e,true)});else if(e.b===n.id)I.push({e,...brStraight(e,false)})}
    for(let i=0;i<I.length;i++)for(let j=i+1;j<I.length;j++){const a=I[i],b=I[j];
      const cr=a.u[0]*b.u[1]-a.u[1]*b.u[0],dt=a.u[0]*b.u[0]+a.u[1]*b.u[1],ang=Math.atan2(Math.abs(cr),dt);if(ang<1.05||ang>2.2)continue;
      // Normalen in die Ecke hinein: n1 steht senkrecht auf u1 und zeigt zu u2
      const sg=cr>0?1:-1,n1=[-a.u[1]*sg,a.u[0]*sg],n2=[b.u[1]*sg,-b.u[0]*sg],g1=brGap(a.e)+.5,g2=brGap(b.e)+.5;
      // K: Abstand g1 von Gerade 1 (Richtung n1) und g2 von Gerade 2 (Richtung n2)
      const det=n1[0]*n2[1]-n1[1]*n2[0];if(Math.abs(det)<.2)continue;
      const kx=(g1*n2[1]-g2*n1[1])/det,ky=(n1[0]*g2-n2[0]*g1)/det,K=[n.x+kx,n.y+ky];
      const A1=Math.min(110,a.len-hyp(K[0]-a.o[0],K[1]-a.o[1])*0-6),A2=Math.min(110,b.len-6);if(A1<48||A2<48)continue;
      const D=BR_TIEFE,c1=[K[0]+a.u[0]*A1,K[1]+a.u[1]*A1],c2=[K[0]+b.u[0]*A2,K[1]+b.u[1]*A2],
        // innere Ecke: K + n1*D + t*u1 = K + n2*D + s*u2
        dx=(n2[0]-n1[0])*D,dy=(n2[1]-n1[1])*D,dd=a.u[0]*(-b.u[1])-a.u[1]*(-b.u[0]);if(Math.abs(dd)<.1)continue;
      const t=(dx*(-b.u[1])-dy*(-b.u[0]))/dd,Kin=[K[0]+n1[0]*D+a.u[0]*t,K[1]+n1[1]*D+a.u[1]*t];
      if(t<8||t>A1-4)continue;
      const P=[K,c1,[c1[0]+n1[0]*D,c1[1]+n1[1]*D],Kin,[c2[0]+n2[0]*D,c2[1]+n2[1]*D],c2];
      out.push({P,d:hyp(K[0]-mkt.x,K[1]-mkt.y)-60,len:A1+A2,ecke:true})}}
  return out}
function brRows(mkt,RB){const out=[];
  for(const e of edges){if(e.lv<1||e.pts.length<2)continue;const g=brGap(e)+.5;
    // gerade Stücke: aufeinanderfolgende Segmente, deren Richtung höchstens 0.1 rad von der des ersten abweicht
    let k=0;while(k<e.pts.length-1){const h0=Math.atan2(e.pts[k+1][1]-e.pts[k][1],e.pts[k+1][0]-e.pts[k][0]);let m=k+1;
      while(m<e.pts.length-1){const h=Math.atan2(e.pts[m+1][1]-e.pts[m][1],e.pts[m+1][0]-e.pts[m][0]);let dh=Math.abs(h-h0);if(dh>Math.PI)dh=2*Math.PI-dh;if(dh>.1)break;m++}
      const A0=e.pts[k],B0=e.pts[m],L=hyp(B0[0]-A0[0],B0[1]-A0[1]);
      if(L>=BR_ZMIN+12){const ux=(B0[0]-A0[0])/L,uy=(B0[1]-A0[1])/L,n=Math.ceil((L-12)/BR_ZMAX),len=(L-12)/n;
        for(let q=0;q<n;q++)for(const sd of[-1,1]){const t0=6+q*len,t1=t0+len,nx=-uy*sd,ny=ux*sd;if(len<BR_ZMIN)continue;
          const P=[[A0[0]+ux*t0+nx*g,A0[1]+uy*t0+ny*g],[A0[0]+ux*t1+nx*g,A0[1]+uy*t1+ny*g],[A0[0]+ux*t1+nx*(g+BR_TIEFE),A0[1]+uy*t1+ny*(g+BR_TIEFE)],[A0[0]+ux*t0+nx*(g+BR_TIEFE),A0[1]+uy*t0+ny*(g+BR_TIEFE)]],
            mx=(P[0][0]+P[2][0])/2,my=(P[0][1]+P[2][1])/2,d=hyp(mx-mkt.x,my-mkt.y);if(d>RB)continue;out.push({P,d,len})}}
      k=m}}
  for(const c of brCorners(mkt,RB))out.push(c);
  out.sort((a,b)=>a.d-b.d);return out}
function brTick(mkt,pop){
  if(!A||!A.blockPoly||!A.blockPolyFit)return false;
  // Stufen-Ausbau bestehender Blöcke
  if(now-BR.upT>12){BR.upT=now;
    for(const b of blds){if(b.t!=='X'||!b.poly||b.cons||b.merging||!b.acc)continue;const w=brWant(b,pop,mkt);
      if(b.lv<w&&b.lv<3&&sitesActive()<maxSites()&&A.blockPolyFit(b.poly,b.lv+1).ok){b.cons={up:true,need:b.lv===1?4:6,sent:0,got:0,t0:now};snd('klick');break}}}
  if(now<BR.next||sitesActive()>=maxSites())return false;
  const cv=byId(G.civic),RB=Math.min(330,[160,280,420,540,660][clamp((cv&&cv.lv)||1,1,5)-1]+Math.min(100,pop*.25)); // Zeilen bleiben im Bauradius (Gemeindehaus-Stufe)
  let n=0,best=null;for(const r of brRows(mkt,RB)){if(n++>40)break;if(!brRowOk(r.P,null)){brF('zeileBelegt');continue}
    const f=A.blockPolyFit(r.P,1);if(!f.ok){brF('zeileForm');continue}
    const ar=polyArea(r.P),H=blds.filter(b=>'RCIB'.includes(b.t)&&!b.sub&&!b.cons&&!b.merging&&polyBoxHit(r.P,boxOf(b),1));if(H.length>10){brF('zuVieleHaeuser');continue}
    best={P:r.P,area:ar,soft:H,F:[],lim:true};break}
  BR.next=now+(best?90:240);if(!best)return false;
  const L=brMakeAll(best);if(!L.length){brF('hofGross');return false}const nb=L[0];
  brF('blockGestartet');snd('baustelle',{x:nb.x,y:nb.y});toast('Im Zentrum entsteht eine Häuserzeile.');netDirty=true;return true}

function brDraw(g,b){
  const F=b.fp;if(!F||F.length<6){A.blockPoly(g,b.poly,brOpt(b));return}
  const n=F.length,cx=b.x,cy=b.y,sn=(window.SEASON&&SEASON.snow)||0;
  const F2=F.map((p,i)=>{const a=F[(i+n-1)%n],c=F[(i+1)%n],tx=c[0]-a[0],ty=c[1]-a[1],l=hyp(tx,ty)||1;let nx=ty/l,ny=-tx/l;if(nx*(p[0]-cx)+ny*(p[1]-cy)<0){nx=-nx;ny=-ny}return[p[0]+nx*5,p[1]+ny*5]});
  const k=Math.min(1,sn*.7),col='rgb('+Math.round(214+(241-214)*k)+','+Math.round(205+(244-205)*k)+','+Math.round(185+(247-185)*k)+')';
  g.save();
  if(b.bo&&b.bo.free&&b.bo.free.length){ // Seiten ohne Strasse: Pflaster nur als Band entlang der Strassenseiten, Hof bleibt Rasen
    if(!b._pv){const E=edges.filter(e=>e.pts.some(p=>hyp(p[0]-b.x,p[1]-b.y)<400));b._pv=F2.map(p=>E.some(e=>nearestOn(e.pts,e.cum,p[0],p[1]).d<brGap(e)+18))}
    g.lineCap="round";g.lineJoin="round";g.lineWidth=14;g.strokeStyle=col;
    for(let i=0;i<n;i++){const j=(i+1)%n;if(b._pv[i]&&b._pv[j]){g.beginPath();g.moveTo(F2[i][0],F2[i][1]);g.lineTo(F2[j][0],F2[j][1]);g.stroke()}}
  }else{g.beginPath();F2.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=col;g.fill()}
  g.beginPath();F.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();
  A.blockPoly(g,b.poly,brOpt(b));g.restore()}
