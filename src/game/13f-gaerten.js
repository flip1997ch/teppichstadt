/* ================= Gärten um Wohnhäuser (Philipp 31.12.2026) =================
   Jedes Wohnhaus (t 'R') ausserhalb des Zentrums bekommt einen Garten (Grafik: ART.gardenBase/Detail/Life, src/art/12b-gaerten.js).
   - Zentrum: bis GAR_NO Pixel Abstand zum Markt kein Garten (Land zu teuer, bleibt Pflaster), bis GAR_MID kleine Gärten (höchstens Stufe 2).
   - Stufe 1..3 nach Alter des Hauses (b.gb = Minuten-Zeitstempel, gespeichert) und Hausstufe. Alte Spielstände: Alter zufällig nach seed.
   - Die Strassenseite folgt der Strassenkante (Gehweg bei Strassen, Wegrand beim Feldweg). */
const GAR_NO=110,GAR_MID=200,GAR_T1=10,GAR_T2=30; // Pixel, Minuten
const garMin=()=>Date.now()/6e4;
function garStage(b,k){if(b.gb===undefined)b.gb=garMin()-(b.seed%30)*3;const age=garMin()-b.gb;let st=age<GAR_T1?1:age<GAR_T2?2:3;if(b.lv<2)st=Math.min(st,2);if(k<1)st=Math.min(st,2);return st}
// Garten zu Haus b oder null. Ergebnis wird je Zeichenlauf zwischengespeichert (nach Haus und Stufe), kein Zustand im Spielstand ausser b.gb
function gardenOf(b){
  if(!A||!A.gardenBase||b.t!=='R'||b.poly||b.sub||b.cons||b.wh)return null;
  const mk=byId(G.market),dc=mk?hyp(b.x-mk.x,b.y-mk.y):9999;if(dc<GAR_NO)return null;
  const k=dc<GAR_MID?.55:1,st=garStage(b,k),[w,d]=sz(b),la=b.a+Math.PI/2;
  const sig=b.x+','+b.y+','+b.a+','+st+','+lastSig+','+b.lv;if(b._gk===sig)return b._gv;
  let edge=null,f=10;
  const e=b.acc&&EM.get(b.acc.e);
  if(e&&e.pts&&e.pts.length>1){const q=nearestOn(e.pts,e.cum,b.x,b.y),p0=at(e.pts,e.cum,q.s),side=Math.sign((b.x-p0[0])*-p0[3]+(b.y-p0[1])*p0[2])||1,
      io=HW[e.lv]+(e.lv>=2?10:8),gap=q.d-d/2-io;
    if(gap>=-2&&gap<=40){const hw=w/2+16,s0=Math.max(0,q.s-hw),s1=Math.min(e.len,q.s+hw),n=Math.max(3,Math.ceil((s1-s0)/4)),P=[];
      for(let i=0;i<=n;i++){const p=at(e.pts,e.cum,s0+(s1-s0)*i/n);P.push([p[0]-p[3]*io*side,p[1]+p[2]*io*side])}
      edge=P;f=Math.max(3,gap+3)}}
  const m=k*(4+3*st);
  const L={x:b.x,y:b.y,a:la,w,d,l:m,r:m,f,b:k*(8+4*st),seed:b.seed,edge,nl:false,nr:false};
  // Nachbargärten: Seitenhecke entfällt, die Rasenfläche läuft durch
  const ca=Math.cos(-la),sa=Math.sin(-la);
  for(const o of blds){if(o===b||o.t!=='R'||o.poly||o.sub||o.cons)continue;const dx=o.x-b.x,dy=o.y-b.y;if(Math.abs(dx)>110||Math.abs(dy)>110)continue;
    const lx=dx*ca-dy*sa,ly=dx*sa+dy*ca,[ow]=sz(o);if(Math.abs(ly)>d*.9+8)continue;
    const gapx=Math.abs(lx)-w/2-ow/2;if(gapx<m*2+6){if(lx>0)L.nr=true;else L.nl=true}}
  b._gk=sig;b._gv={L,st};return b._gv}
// Pro Frame (billig): Stufenwechsel ans Zeichnen melden, damit der Garten neu gezeichnet wird
let garT=0;
function garTick(){if(!A||!A.gardenBase||now-garT<20)return;garT=now;
  for(const b of blds){if(b.t!=='R'||b.poly||b.sub||b.cons)continue;const g=gardenOf(b),st=g?g.st:0;if(b._gst!==undefined&&b._gst!==st)markB(b);b._gst=st}}
// Bewohner im Garten (dynamisch, nur bei Zoom ab 0.9 und im Bild)
function garLife(ctx){if(!A||!A.gardenLife||cam.z<.9)return;
  const x0=cam.x-30,y0=cam.y-30,x1=cam.x+VW/cam.z+30,y1=cam.y+VH/cam.z+30;
  for(const b of blds){if(b.t!=='R'||b.x<x0||b.x>x1||b.y<y0||b.y>y1||!b.drawn)continue;const g=gardenOf(b);if(!g)continue;
    try{A.gardenLife(ctx,g.L,{stage:g.st,t:now})}catch(e){}}}
