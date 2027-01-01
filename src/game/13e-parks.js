/* ================= Parks (Philipp 25.12.2026) =================
   Sieben Park-Gebäude entstehen von selbst, sofort fertig, neben Wohnhäusern an einer Strasse (oder der Stadtpark am Ufer eines vorhandenen Teichs/Sees):
   Pocketpark, Spielplatz, Hundewiese, Picknickwiese, Rosengarten, Stadtpark (ART 14e-parks.js). Selten: erst ab Einwohnerschwellen (PK_RULES),
   höchstens ein Park je PK_PER Einwohner und nie kurz nach einem Sportplatz (Philipp 23.12.: schon 2 Bolzplätze bei 150 EW waren zu viel).
   Wirkung klein und positiv: +3 % Steuern je verschiedener Park-Art (höchstens +18 %), der Spielplatz lässt Wohnhäuser +3 % schneller wachsen.
   Bewegtes (Schaukel, Brunnen, Enten, Hunde, Drachen ...) und Lampenlicht zeichnet pkLife als Ebene, das ruhige Bild kommt aus ART.building. */
const PK_T=['PKS','PKR','PKH','PKP','PKM','PKT','PKU'];
const PK_N={PKS:'Spielplatz',PKR:'Rosengarten',PKH:'Hundewiese',PKP:'Pocketpark',PKM:'Picknickwiese',PKT:'Stadtpark',PKU:'Stadtpark am Teich'};
const PK_G={PKS:'S',PKR:'R',PKH:'H',PKP:'P',PKM:'M',PKT:'T',PKU:'T'};   // Park-Art für die Wirkung (Stadtpark mit und ohne Ufer zählt einmal)
const PK_I={PKS:'Schaukel, Rutsche und Karussell. Kinder spielen, Wohnhäuser wachsen etwas schneller.',PKR:'Rosenbeete rund um einen Springbrunnen.',PKH:'Eingezäunt, mit Hürden und Tunnel. Die Hunde jagen dem Ball nach.',
  PKP:'Ein kleiner Park an der Strasse: Baum mit Ringbank, Beet und Tauben.',PKM:'Decken, Drachen und Frisbee. Im Winter bauen Kinder Schneemänner.',PKT:'Weg rund um einen Festplatz mit Springbrunnen, Café und Pavillon.',PKU:'Am Wasser mit Steg, Café und Enten.'};
for(const T of PK_T)TYPEN[T]=[PK_N[T]];
/* [Typ, Einwohner fürs 1., 2. Mal, Nachricht] — der Stadtpark wählt selbst Ufer oder Festplatz */
const PK_RULES=[['PKP',[60,360],'Am Strassenrand ist ein kleiner Park entstanden.'],['PKS',[110,520],'Die Stadt hat einen Spielplatz angelegt.'],['PKH',[170,640],'Eine eingezäunte Hundewiese ist entstanden.'],
  ['PKM',[230],'Am Ortsrand lädt eine Picknickwiese zum Verweilen ein.'],['PKR',[330],'Ein Rosengarten blüht mitten im Ort.'],['PKT',[430],'Die Stadt hat einen Stadtpark eröffnet.']];
const PK_PER=48,PK_CD=140;
const pkCount=()=>blds.filter(b=>PK_T.includes(b.t)).length;
const pkKinds=()=>{const s=new Set();for(const b of blds)if(PK_T.includes(b.t)&&!b.dead)s.add(PK_G[b.t]);return s};
const pkTaxB=()=>Math.min(.18,.03*pkKinds().size)+(pkKinds().size?mkE('parksteuer'):0),pkGrowB=()=>pkKinds().has('S')?.03:0;
const pkHomes=(x,y,r)=>{let n=0;for(const b of blds)if((b.t==='R'||b.t==='HH'||b.t==='X')&&!b.dead&&hyp(b.x-x,b.y-y)<r)n++;return n};
/* Felder weichen aus (fieldsFix nach dem Bau), zählen darum nicht als Hindernis; sonst fänden grosse Parks kaum Platz */
function pkFits(Bx){fbSkipFields=true;try{return spFits(Bx)}finally{fbSkipFields=false}}
/* Platzsuche an einer Strasse im Ortskern: Park mit Rückseite zu Häusern, Vorderseite (+y) zur Strasse */
function pkLot(T){const HE=hubEdges(),mkt=byId(G.market);if(!mkt||!HE.length)return null;const fl=G.pkFail||0;let best=null;
  const lim=330+Math.max(...sz({t:T,lv:1,seed:1}))*.6+fl*50;
  for(let k=0;k<260;k++){const e=HE[ri(HE.length)];if(e.len<30)continue;const s=rnd(12,e.len-12),side=Math.random()<.5?1:-1,seed0=Math.random()*1e4|0;let seed=seed0,[bw,bd]=sz({t:T,lv:1,seed});
    const[x,y,ax,ay]=lot(e,s,side,bd/2,2),dd=hyp(x-mkt.x,y-mkt.y);if(dd>lim||dd<40)continue;
    const ang=Math.atan2(ay-y,ax-x)-Math.PI;if(!pkFits({x,y,w:bw+6,d:bd+6,rot:ang+Math.PI/2}))continue;
    const near=pkHomes(x,y,Math.max(bw,bd)*.7+60);if(near<2)continue;const sc=near*10-dd*.04+Math.random()*8;
    if(!best||sc>best.sc)best={x,y,ax,ay,a:ang,seed,r:hyp(bw,bd)/2*.85,sc}}
  return best||pkFree(T)}
/* Sonst freier Platz in Ortsnähe, dessen Vorderseite zur nächsten Strasse zeigt (auch an Nebenwegen; ein Park braucht keinen Anschluss) */
function pkFree(T){const mkt=byId(G.market);if(!mkt||!edges.length)return null;const fl=G.pkFail||0;let best=null;
  for(let k=0;k<900;k++){const an=Math.random()*6.283,rr=rnd(70,330+Math.max(...sz({t:T,lv:1,seed:1}))*.6+fl*50),x=mkt.x+Math.cos(an)*rr,y=mkt.y+Math.sin(an)*rr;if(x<80||y<80||x>WW-80||y>HH-80)continue;
    let bq=null;for(const e of edges){const q=nearestOn(e.pts,e.cum,x,y);if(!bq||q.d<bq.d){bq=q;bq.e=e}}
    const seed=Math.random()*1e4|0,[bw,bd]=sz({t:T,lv:1,seed});if(!bq||bq.d<bd*.5+8||bq.d>bd*.5+60)continue;
    const pt=at(bq.e.pts,bq.e.cum,bq.s),ang=Math.atan2(pt[1]-y,pt[0]-x)-Math.PI;if(!pkFits({x,y,w:bw+6,d:bd+6,rot:ang+Math.PI/2}))continue;
    const near=pkHomes(x,y,Math.max(bw,bd)*.7+70);if(near<1)continue;const sc=near*10-bq.d*.1-rr*.03+Math.random()*8;
    if(!best||sc>best.sc)best={x,y,ax:pt[0],ay:pt[1],a:ang,seed,r:hyp(bw,bd)/2*.85,sc}}
  return best}
/* Stadtpark am Ufer: Rückseite weg vom Wasser, Steg zeigt ins Wasser. Der Park liegt knapp neben dem Teich (spClear verbietet Wasser in der Fläche) */
function pkShore(){const mkt=byId(G.market);if(!mkt||!lakes.length)return null;let best=null;const T='PKU',fl=G.pkFail||0;
  for(let k=0;k<300;k++){const l=lakes[ri(lakes.length)],p=l.poly[ri(l.poly.length)];if(!p)continue;const dx=p[0]-l.x,dy=p[1]-l.y,h=hyp(dx,dy)||1,nx=dx/h,ny=dy/h,seed=Math.random()*1e4|0,[bw,bd]=sz({t:T,lv:1,seed});
    const x=p[0]+nx*(bd/2+9),y=p[1]+ny*(bd/2+9),dd=hyp(x-mkt.x,y-mkt.y);if(dd>520+fl*60||dd<40)continue;
    const ang=Math.atan2(p[1]-y,p[0]-x)-Math.PI;if(!pkFits({x,y,w:bw+6,d:bd+6,rot:ang+Math.PI/2}))continue;
    const near=pkHomes(x,y,Math.max(bw,bd)*.7+60);if(near<2)continue;const sc=near*10-dd*.04+Math.random()*8;
    if(!best||sc>best.sc)best={x,y,ax:p[0],ay:p[1],a:ang,seed,r:hyp(bw,bd)/2*.85,sc,typ:T}}
  return best}
function pkPlace(T,L){const b=mkB(T,L.x,L.y);b.seed=L.seed;b.a=L.a;b.fixedA=true;blds.push(b);clearTrees(L.x,L.y,L.r+6);const B=boxOf(b);fieldsFix(f=>fieldHitBox(f,B,2),[B]);return b}
function pkTick(pop,HE,mkt){
  if(!mkt||!HE.length||msSite())return;
  if(now-(G.pkT||-999)<PK_CD/(1+.4*mkE('park'))||now-(G.spField||-999)<100||pkCount()>=Math.floor(pop/PK_PER))return;
  G.pkT=now;
  for(const[T,need,msg]of PK_RULES){const have=blds.filter(b=>PK_G[b.t]===PK_G[T]).length;if(have>=need.length||pop<need[have])continue;
    let L=null,typ=T;if(T==='PKT'){L=pkShore();if(L)typ='PKU'}if(!L)L=pkLot(T);
    if(!L){G.pkFail=(G.pkFail||0)+1;continue}
    G.pkFail=0;const b=pkPlace(typ,L);poof(L.x,L.y,1);snd('gebaeude',{typ,x:L.x,y:L.y});toast(typ==='PKU'?'Am Teich ist ein Stadtpark entstanden.':msg,b);netDirty=true;return}}
const pkInfo=b=>`<br>${PK_I[b.t]}<br>Ein Park bringt der Stadt etwas mehr Steuern, jede Art zählt einmal.`;
/* Bewegte Ebene + Lampenlicht (nach der Nachtabdunkelung, Ebene 'light') */
function pkLife(){
  const rect=()=>{const m=300;return[cam.x-m,cam.y-m,cam.x+innerWidth/cam.z+m,cam.y+innerHeight/cam.z+m]};
  const vis=(b,r)=>PK_T.includes(b.t)&&!b.dead&&b.x>r[0]&&b.x<r[2]&&b.y>r[1]&&b.y<r[3];
  life.add({layer:'over',kind:'park',t:0,
    step(dt){this.t+=dt*(ANIM.reduced?0:1)},
    draw(g){if(cam.z<.45)return;const r=rect();
      for(const b of blds){if(!vis(b,r))continue;g.save();g.translate(b.x,b.y);g.rotate((b.a||0)+Math.PI/2);try{A.park(g,b.t,A.parkSd(b.t,b.seed),(b.a||0)+Math.PI/2,{t:this.t+(b.seed||0)*.37,mode:'dyn'})}catch(e){}g.restore()}}});
  life.add({layer:'light',kind:'park-licht',t:0,step(){},
    draw(g){if(cam.z<.45||!A.DAY||A.DAY.lightsOn<.03)return;const r=rect();
      for(const b of blds){if(!vis(b,r))continue;g.save();g.translate(b.x,b.y);g.rotate((b.a||0)+Math.PI/2);try{A.park(g,b.t,A.parkSd(b.t,b.seed),(b.a||0)+Math.PI/2,{mode:'light'})}catch(e){}g.restore()}}})}
