/* ================= Wegnetz ================= */
function addNode(x,y){const n={id:nid++,x,y};nodes.push(n);NM.set(n.id,n);return n}
function addEdge(a,b,pts,lv){const e={id:eid++,a:a.id,b:b.id,lv,pts,cum:cumOf(pts),jam:0};e.len=e.cum[e.cum.length-1];edges.push(e);EM.set(e.id,e);return e}
function delEdge(e){edges=edges.filter(x=>x!==e);EM.delete(e.id)}
function deg(n){let k=0;for(const e of edges)if(e.a===n.id||e.b===n.id)k++;return k}
function splitEdge(e,s){
  const A=NM.get(e.a),B=NM.get(e.b);
  if(s<10)return A;if(s>e.len-10)return B;
  const p=at(e.pts,e.cum,s),n=addNode(p[0],p[1]);
  const p1=[],p2=[[p[0],p[1]]];
  for(let k=0;k<e.pts.length;k++){if(e.cum[k]<s)p1.push(e.pts[k]);else if(e.cum[k]>s)p2.push(e.pts[k])}
  p1.push([p[0],p[1]]);
  delEdge(e);const e1=addEdge(A,n,p1,e.lv),e2=addEdge(n,B,p2,e.lv);
  return n;
}
/* Einrasten: Radius in Bildschirm-Pixeln (je Zoom gleich gross), Kreuzungen haben Vorrang,
   Abstand zu Strassen ab deren Rand gemessen, Anschluss nahe an einer Kreuzung nimmt die Kreuzung */
const snapR=()=>clamp((MOB?26:16)/cam.z,8,40);
function snapAt(x,y,r){
  let bn=null,bd=r+6;for(const n of nodes){const d=hyp(n.x-x,n.y-y);if(d<bd){bd=d;bn=n}}
  if(bn)return{node:bn};
  let be=null,bs=0;bd=r;for(const e of edges){const q=nearestOn(e.pts,e.cum,x,y),d=q.d-HW[e.lv]*.6;if(d<bd){bd=d;be=e;bs=q.s}}
  if(!be)return null;const m=HW[be.lv]+10;
  if(bs<m&&NM.get(be.a))return{node:NM.get(be.a)};if(bs>be.len-m&&NM.get(be.b))return{node:NM.get(be.b)};
  return{edge:be,s:bs};
}
const snapPt=sn=>sn.node?[sn.node.x,sn.node.y]:(()=>{const r=at(sn.edge.pts,sn.edge.cum,sn.s);return[r[0],r[1]]})();
/* Weicher Anschluss: die Verschiebung zum Einrastpunkt wird über die letzten ~40 px verteilt statt nur den Endpunkt zu versetzen */
function snapEnds(pts){const out=[null,null];if(pts.length<2)return out;const c=cumOf(pts),L=c[c.length-1],R=snapR();
  for(const which of[0,1]){const i0=which?pts.length-1:0,p=pts[i0],sn=snapAt(p[0],p[1],R);if(!sn)continue;out[which]=sn;const q=snapPt(sn),dx=q[0]-p[0],dy=q[1]-p[1],B=Math.min(40,L/3);
    for(let i=0;i<pts.length;i++){const d=which?L-c[i]:c[i];if(d>=B)continue;const f=1-d/B,w=f*f*(3-2*f);pts[i]=[pts[i][0]+dx*w,pts[i][1]+dy*w]}
    pts[i0]=[q[0],q[1]]}
  return out}
function nearEdge(x,y,r){let be=null,bd=r,bs=0;for(const e of edges){const q=nearestOn(e.pts,e.cum,x,y);if(q.d<bd){bd=q.d;be=e;bs=q.s}}return be?{e:be,s:bs,d:bd}:null}
function waterLen(pts){let w=0;for(let k=1;k<pts.length;k++){const mx=(pts[k][0]+pts[k-1][0])/2,my=(pts[k][1]+pts[k-1][1])/2;if(isWater(mx,my))w+=hyp(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1])}return w}
function strokeCost(pts,lv){const c=cumOf(pts),L=c[c.length-1],w=waterLen(pts);return Math.ceil((L-w)*PXCOST[lv]+w*PXCOST[lv]*3)}
/* Prüft, ob ein Strich einem bestehenden Weg folgt (dann: Ausbau) */
function upgradeTargets(raw,lv){
  const span=new Map;let on=0;
  for(const p of raw){const q=nearEdge(p[0],p[1],9);if(q){on++;const o=span.get(q.e.id)||{e:q.e,lo:1e9,hi:-1};o.lo=Math.min(o.lo,q.s);o.hi=Math.max(o.hi,q.s);span.set(q.e.id,o)}}
  if(!(on>=raw.length*.9&&raw.length>2))return null;
  return [...span.values()].filter(o=>o.e.lv<lv&&o.hi-o.lo>=Math.min(o.e.len*.5,30)).map(o=>o.e);
}
function upgradeCost(list,lv){let c=0;for(const e of list){const w=waterLen(e.pts);c+=Math.ceil(((e.len-w)+w*3)*(PXCOST[lv]-PXCOST[e.lv]))}return c}
function planStroke(raw,lv){
  if(raw.length<2)return null;
  const up=upgradeTargets(raw,lv);
  if(up){const out={kind:'up',list:up,cost:upgradeCost(up,lv)},ids=new Set(up.map(e=>e.id));
    for(const b of blds){if(!b.acc||!ids.has(b.acc.e)||'RCIBFD'.includes(b.t)&&!b.sub||b.t==='M'&&b.poly)continue;const e=EM.get(b.acc.e),q=nearestOn(e.pts,e.cum,b.x,b.y);
      if(q.d<HW[lv]+rad(b)-1){if(b.t!=='S'){const p=at(e.pts,e.cum,q.s),side=Math.sign((b.x-p[0])*-p[3]+(b.y-p[1])*p[2])||1,off=HW[lv]+5+rad(b),nx=p[0]-p[3]*off*side,ny=p[1]+p[2]*off*side;if(fits(nx,ny,rad(b)*.8,b))continue}out.blocked=`Für die breitere Strasse fehlt hier der Platz neben ${b.t==='S'?'dem Bahnhof':b.t==='M'?'dem Marktplatz':b.t==='K'?'der Kirche':b.t==='E'?'der Schule':b.t==='A'?'dem Gemeindehaus':'diesem Gebäude'}.`;break}}
    return out}
  let pts=smooth(raw.map(p=>[clamp(p[0],6,WW-6),clamp(p[1],6,HH-6)]));const snap=snapEnds(pts);
  const c=cumOf(pts);if(c[c.length-1]<14)return null;
  const out={kind:'new',pts,snap,cost:strokeCost(pts,lv)};
  for(const b of blds)if(!'RCIBX'.includes(b.t)&&(b.t==='M'&&b.poly?pts.some(p=>hyp(p[0]-b.x,p[1]-b.y)<MKT_R[b.lv]*.55):b.poly?pts.some(p=>pip(b.poly,p[0],p[1])||b.poly.some(q=>hyp(q[0]-p[0],q[1]-p[1])<HW[lv]+2)):nearestOn(pts,c,b.x,b.y).d<HW[lv]+rad(b)*.55)){out.blocked=`Der Weg kann nicht durch ${b.t==='M'?'den Marktplatz':b.t==='F'?'den Bauernhof':'dieses Gebäude'} führen.`;break}
  // Meilenstein-Baustellen (Kirche, Schule ...) dürfen nie überbaut werden, sonst hängt der Meilenstein
  if(!out.blocked)for(const b of blds)if(b.cons&&b.cons.ms&&!b.poly){const Bx=boxOf(b),cs=Math.cos(Bx.rot),sn=Math.sin(Bx.rot),mg=HW[lv]+2;
    if(pts.some(p=>{const dx=p[0]-Bx.x,dy=p[1]-Bx.y;return Math.abs(dx*cs+dy*sn)<Bx.w/2+mg&&Math.abs(-dx*sn+dy*cs)<Bx.d/2+mg})){out.blocked='Der Weg kann nicht über die Baustelle führen. Führe ihn daran vorbei.';break}}
  let run=0,maxRun=0;for(let k=1;k<pts.length;k++){if(isWater(pts[k][0],pts[k][1]))run+=c[k]-c[k-1];else run=0;maxRun=Math.max(maxRun,run)}
  for(const p of pts)if(isRock(p[0],p[1],HW[lv]-1)){out.blocked=lockedAt(p[0],p[1],HW[lv]-1)?'Dieses Land gehört dir noch nicht. Tippe auf den Filz, um es aufzudecken.':'Hier liegen Felsen im Weg. Führe den Weg daran vorbei oder entferne sie mit Abreissen.';break}
  if(maxRun>150)out.blocked='So lange Brücken gehen nicht. Überquere den Fluss auf kürzerem Weg.';
  out.houses=blds.filter(b=>'RCIBX'.includes(b.t)&&nearestOn(pts,c,b.x,b.y).d<HW[lv]+rad(b)*.6).length;
  return out;
}
function commitStroke(plan,lv){
  if(plan.kind==='up'){for(const e of plan.list)e.lv=lv;fieldsFix(f=>plan.list.some(e=>fieldNear(f,e.pts,e.cum,HW[lv]+3)));
    const ids=new Set(plan.list.map(e=>e.id));
    for(const b of blds){if(!b.acc||!ids.has(b.acc.e)||b.t==='F'||b.t==='D'||b.t==='M'&&b.poly||b.t==='X'&&b.poly)continue;const e=EM.get(b.acc.e),r=rad(b),q=nearestOn(e.pts,e.cum,b.x,b.y);
      if(q.d>=HW[lv]+r-1)continue;const p=at(e.pts,e.cum,q.s),side=Math.sign((b.x-p[0])*-p[3]+(b.y-p[1])*p[2])||1,off=HW[lv]+(lv>=2?SWGAP:5)+r;
      const nx=p[0]-p[3]*off*side,ny=p[1]+p[2]*off*side;if(fits(nx,ny,r*.8,b)){b.x=nx;b.y=ny;b.acc=null}else if('RCIBX'.includes(b.t)&&!b.sub){blds=blds.filter(o=>o!==b);poof(b.x,b.y,0)}}money-=plan.cost;snd('upgrade',{spieler:true});for(const e of plan.list){const m=at(e.pts,e.cum,e.len/2);poof(m[0],m[1],1)}netDirty=true;return}
  let pts=plan.pts;
  // Anfang und Ende andocken
  const ends=[];
  for(const which of [0,1]){
    const p=which?pts[pts.length-1]:pts[0],sn=snapAt(p[0],p[1],3);let n;
    if(sn&&sn.node)n=sn.node;else if(sn&&sn.edge)n=splitEdge(sn.edge,sn.s);else n=addNode(p[0],p[1]);
    if(which)pts[pts.length-1]=[n.x,n.y];else pts[0]=[n.x,n.y];ends.push(n);
  }
  if(ends[0]===ends[1]&&cumOf(pts).slice(-1)[0]<60)return;
  // Kreuzungen mit bestehenden Wegen
  const cuts=[];
  for(let k=1;k<pts.length;k++)for(const e of edges){
    if(e.a===ends[0].id&&k<4||e.b===ends[0].id&&k<4)continue;
    for(let j=1;j<e.pts.length;j++){const r=segX(pts[k-1],pts[k],e.pts[j-1],e.pts[j]);if(!r)continue;
      const x=pts[k-1][0]+(pts[k][0]-pts[k-1][0])*r[0],y=pts[k-1][1]+(pts[k][1]-pts[k-1][1])*r[0];
      cuts.push({k,t:r[0],x,y})}}
  const c0=cumOf(pts),Ltot=c0[c0.length-1];
  const cutList=[];
  for(const cu of cuts){const s=c0[cu.k-1]+cu.t*(c0[cu.k]-c0[cu.k-1]);if(s<14||s>Ltot-14)continue;if(cutList.some(o=>Math.abs(o.s-s)<14))continue;cutList.push({s,x:cu.x,y:cu.y})}
  cutList.sort((a,b)=>a.s-b.s);
  const junc=[{s:0,n:ends[0]}];
  for(const cu of cutList){const sn=snapAt(cu.x,cu.y,3);let n;
    if(sn&&sn.node)n=sn.node;else if(sn&&sn.edge)n=splitEdge(sn.edge,sn.s);else continue;
    if(junc[junc.length-1].n===n)continue;junc.push({s:cu.s,n})}
  junc.push({s:Ltot,n:ends[1]});
  if(junc.length===2&&junc[0].n===junc[1].n){const m=at(pts,c0,Ltot/2);junc.splice(1,0,{s:Ltot/2,n:addNode(m[0],m[1])})}
  let added=0;
  for(let k=1;k<junc.length;k++){
    const A=junc[k-1],B=junc[k];if(A.n===B.n)continue;
    const seg=[[A.n.x,A.n.y]];for(let j=0;j<pts.length;j++)if(c0[j]>A.s+3&&c0[j]<B.s-3)seg.push(pts[j]);seg.push([B.n.x,B.n.y]);
    if(cumOf(seg).slice(-1)[0]<6)continue;
    {const sm=seg[seg.length>>1];if(edges.some(e=>(e.a===A.n.id&&e.b===B.n.id||e.a===B.n.id&&e.b===A.n.id)&&nearestOn(e.pts,e.cum,sm[0],sm[1]).d<8))continue;}
    addEdge(A.n,B.n,seg,lv);added++;
  }
  for(const n of nodes.slice())if(!edges.some(e=>e.a===n.id||e.b===n.id)){nodes=nodes.filter(o=>o!==n);NM.delete(n.id)}
  if(!added){netDirty=true;return}
  money-=plan.cost;
  for(const b of blds.slice())if('RCIBX'.includes(b.t)&&!(b.t==='X'&&b.poly)&&nearestOn(pts,c0,b.x,b.y).d<HW[lv]+rad(b)*.6){blds=blds.filter(o=>o!==b);cars=cars.filter(c=>c.src!==b&&c.dst!==b);poof(b.x,b.y,0)}
  // Bäume und Felder weichen
  const hw=HW[lv];
  trees=trees.filter(t=>nearestOn(pts,c0,t.x,t.y).d>hw+t.r*.4);
  fieldsFix(f=>fieldNear(f,pts,c0,hw+3)); // Felder schmiegen sich an die neue Strasse an
  for(let k=0;k<pts.length;k+=4)if(Math.random()<.5)parts.push({x:pts[k][0],y:pts[k][1],t:-k*.004,k:2});
  snd('weg',{stufe:lv,laenge:Ltot});
  netDirty=true;
}
/* Kreisel planen: grösster Radius, der in den freien Platz passt (Fläche RFOOT). Häuser (R/C/I/B) dürfen weichen, alles andere nicht. */
let ringPrev=null; // {n,pl}: Vorschau wartet auf Bestätigung durch den Spieler
function ringPlan(n){
  const lv=ringLv(n),opts=lv===3?[30,25,21]:[24,20,17],hw=HW[lv];let best=null,why='';
  for(const rr of opts){
    const foot=rr+hw+RING_SW;let bad=null;const hits=[];
    for(const o of nodes){if(o===n)continue;const d=hyp(o.x-n.x,o.y-n.y),deg=(adj.get(o.id)||[]).length;
      const need=o.k==='R'?foot+RFOOT(o)+4:deg>=3?foot+HW[Math.max(...adj.get(o.id).map(e=>e.lv))]+6:deg===1?foot+4:0;
      if(d<need){bad='Zu nah an der nächsten Kreuzung für einen Kreisel.';break}}
    if(!bad&&(isWater(n.x,n.y,foot)||isRock(n.x,n.y,foot)))bad='Am Wasser oder bei Felsen ist kein Platz für einen Kreisel.';
    if(!bad&&rails&&nearestOn(rails.pts,rails.cum,n.x,n.y).d<foot+8)bad='Zu nah an den Gleisen für einen Kreisel.';
    if(!bad)for(const e of edges){if(e.a===n.id||e.b===n.id)continue;if(nearestOn(e.pts,e.cum,n.x,n.y).d<foot+HW[e.lv]){bad='Eine andere Strasse liegt im Weg. Der Kreisel braucht mehr Platz.';break}}
    if(!bad)for(const b of blds){if(b.t==='D'||b.dead)continue;
      let hit;if(b.poly)hit=pip(b.poly,n.x,n.y)||b.poly.some(q=>hyp(q[0]-n.x,q[1]-n.y)<foot)||(b.pw&&hyp(b.x-n.x,b.y-n.y)<foot+b.pw*.5&&Array.from({length:16},(_,i)=>pip(b.poly,n.x+Math.cos(i*.3927)*foot,n.y+Math.sin(i*.3927)*foot)).some(Boolean));
      else hit=hyp(b.x-n.x,b.y-n.y)<foot+rad(b)*.85;
      if(!hit)continue;
      if('RCIB'.includes(b.t)&&!b.sub&&!b.cons&&!b.poly&&!b.merging)hits.push(b);
      else{bad=`Für den Kreisel müsste ${TYPEN[b.t]?TYPEN[b.t][0]:'ein Gebäude'} weichen. Setze ihn an eine andere Kreuzung.`;break}}
    if(bad){why=bad;continue}
    if(!best||hits.length<best.hits.length)best={rr,foot,hits};
    if(!hits.length)break}
  return best?best:{bad:why||'Hier ist kein Platz für einen Kreisel.'}}
function ringApply(n,pl){
  n.rr=pl.rr;
  for(const b of pl.hits){b.dead=true;poof(b.x,b.y,0)}
  if(pl.hits.length){blds=blds.filter(b=>!b.dead);cars=cars.filter(o=>!o.src.dead&&!o.dst.dead)}
  clearTrees(n.x,n.y,pl.foot);
  fieldsFix(f=>hyp(f.x-n.x,f.y-n.y)<pl.foot+Math.max(f.w,f.h)*.6);
  dirty=netDirty=true}
function placeCtrl(x,y){
  const [k,c,nm]=CTRL[tool];let n=pickNode(x,y,24);
  if(n){if(n.k===k){money+=c/2;n.k=null;n.rr=0;poof(n.x,n.y,0);snd('abriss');ringPrev=null}else{
      if(money<c){snd('fehler');toast(`Dafür fehlen noch ${fr(c-money)}.`);return}
      const old=n.k;
      if(k==='R'){const pl=ringPlan(n);if(pl.bad){snd('fehler');toast(pl.bad);ringPrev=null;return}
        if(pl.hits.length&&!(ringPrev&&ringPrev.n===n)){ringPrev={n,pl};snd('fehler');toast(`Für den Kreisel ${pl.hits.length===1?'muss 1 Haus':'müssen '+pl.hits.length+' Häuser'} weichen (rot markiert). Klicke nochmals auf die Kreuzung zum Bestätigen.`);dirty=true;return}
        ringPrev=null;n.k='R';ringApply(n,pl)}else n.k=k;
      money-=c;n.t=0;poof(n.x,n.y,1);snd('upgrade',{spieler:true,x:n.x,y:n.y})}
    dirty=netDirty=true;calcNet();rerouteAll();return}
  ringPrev=null;
  if(nodes.some(q=>hyp(q.x-x,q.y-y)<26)||nearEdge(x,y,HW[3]+8)){snd('fehler');toast('Hier treffen nur zwei Wege zusammen. Kreisel und Ampel gehören auf eine Kreuzung oder auf freie Wiese.');return}
  if(x<80||y<80||x>WW-80||y>HH-80){snd('fehler');toast('Zu nah am Kartenrand für eine fertige Kreuzung.');return}
  if(isWater(x,y,24)){snd('fehler');toast('Eine Kreuzung im Wasser geht nicht. Setze sie ans Ufer.');return}
  if(isRock(x,y,24)){snd('fehler');toast(lockedAt(x,y,24)?'Dieses Land gehört dir noch nicht.':'Hier liegen Felsen. Setze die Kreuzung daneben.');return}
  const lv=G.station?3:2,L=70,s1=[],s2=[];for(let t=-L;t<=L;t+=6){s1.push([x+t,y]);s2.push([x,y+t])}
  const p1=planStroke(s1,lv),p2=planStroke(s2,lv);
  if(!p1||!p2||p1.kind!=='new'||p2.kind!=='new'){snd('fehler');toast('Hier passt keine fertige Kreuzung hin.');return}
  if(p1.blocked||p2.blocked){snd('fehler');toast(p1.blocked||p2.blocked);return}
  const total=p1.cost+p2.cost+c;if(money<total){snd('fehler');toast(`Dafür fehlen noch ${fr(total-money)}.`);return}
  snapCars();commitStroke(p1,lv);calcNet();remapSplits();const p2b=planStroke(s2,lv);if(p2b&&p2b.kind==='new'){commitStroke(p2b,lv)}calcNet();remapSplits();
  n=pickNode(x,y,8);
  if(n){money-=c;n.t=0;poof(n.x,n.y,1);
    if(k==='R'){const pl=ringPlan(n);if(pl.bad||pl.hits.length){money+=c;toast(pl.bad?`Kreuzung gebaut. ${pl.bad}`:'Kreuzung gebaut. Für den Kreisel müssten Häuser weichen: klicke auf die Kreuzung, dann siehst du die Vorschau.')}else{n.k='R';ringApply(n,pl)}}else n.k=k}
  else toast('Die Kreuzung ist gebaut, das Element passte aber nicht. Klicke nochmals auf die Kreuzung.');calcNet();rerouteAll();dirty=true;
}
function demolishAt(x,y){
  const b=pickB(x,y);if(b&&'RCIBX'.includes(b.t)&&!b.sub){if(b.cons&&b.cons.merge){const ids=new Set(b.cons.merge);for(const o of blds)if(ids.has(o.id))o.merging=false}blds=blds.filter(o=>o!==b);cars=cars.filter(c=>c.dst!==b&&c.src!==b);poof(b.x,b.y,0);snd('abriss');netDirty=true;return true}
  const q=nearEdge(x,y,12);
  if(q){const e=q.e,w=waterLen(e.pts);money+=Math.floor(((e.len-w)+w*3)*PXCOST[e.lv]*.5);
    delEdge(e);cars=cars.filter(c=>{if(c.legs.some(L=>L.e===e.id)){poof(c.dx,c.dy,0);return false}return true});
    for(const id of [e.a,e.b]){const n=NM.get(id);if(n&&deg(n)===0){nodes=nodes.filter(o=>o!==n);NM.delete(id)}}
    for(let k=0;k<e.pts.length;k+=3)parts.push({x:e.pts[k][0],y:e.pts[k][1],t:-k*.003,k:0});
    mergeDeg2();snd('abriss');netDirty=true;return true}
  const hit=trees.filter(t=>hyp(t.x-x,t.y-y)<t.r+4);if(hit.length){const hs=new Set(hit);trees=trees.filter(o=>!hs.has(o));for(const t of hit)poof(t.x,t.y,0);snd('abriss');markR(x,y,52);return true} // im Wald überlappen Bäume: alle unter dem Klick fällen
  const k=rockAt(x,y);if(k){const c=rockCost(k);if(money<c){snd('fehler');toast(`Für diesen Stein fehlen noch ${fr(c-money)}.`);return true}
    money-=c;rocks.splice(rocks.indexOf(k),1);poof(k.x,k.y,0);snd('abriss');floats.push({x:k.x,y:k.y-8,s:'-'+c,t:0});terrLocal(k.x,k.y,k.r+12);return true}
  return false;
}
function mergeDeg2(){
  for(const n of nodes.slice()){
    const es=edges.filter(e=>e.a===n.id||e.b===n.id);if(n.k||es.length!==2||es[0].lv!==es[1].lv||es[0]===es[1])continue;
    if(cars.some(c=>c.legs.some(L=>L.e===es[0].id||L.e===es[1].id)))continue;
    const [e1,e2]=es;const p1=e1.b===n.id?e1.pts:e1.pts.slice().reverse(),p2=e2.a===n.id?e2.pts:e2.pts.slice().reverse();
    const o1=e1.b===n.id?e1.a:e1.b,o2=e2.a===n.id?e2.b:e2.a;if(o1===o2)continue;
    delEdge(e1);delEdge(e2);addEdge(NM.get(o1),NM.get(o2),p1.concat(p2.slice(1)),e1.lv);
    nodes=nodes.filter(o=>o!==n);NM.delete(n.id);
  }
}
/* Zugänge, Netzteile, Knotenlisten */
let adj=new Map,compOf=new Map,hub=new Set;
function bigReach(b){const [w,d]=sz(b);return Math.max(d/2,rad(b))+HW[3]+15}
function calcNet(){
  const oldAcc=new Map(blds.map(b=>[b.id,b.acc?b.acc.x+','+b.acc.y:'']));
  adj=new Map;for(const n of nodes)adj.set(n.id,[]);
  for(const e of edges){adj.get(e.a).push(e);adj.get(e.b).push(e)}
  for(const n of nodes)if(n.k&&adj.get(n.id).length<3){money+=(n.k==='R'?120:60)/2;n.k=null;dirty=true}
  compOf=new Map;let id=0;
  for(const n of nodes){if(compOf.has(n.id))continue;const s=[n.id];compOf.set(n.id,id);
    while(s.length){const u=s.pop();for(const e of adj.get(u)){const v=e.a===u?e.b:e.a;if(!compOf.has(v)){compOf.set(v,id);s.push(v)}}}id++}
  for(const b of blds){
    const reach=b.t==='F'?(b.fu?Math.max(58,farmBox(b).d/2+HW[3]+15):58):b.t==='D'?52:'MSKEAGTPSAHF'.includes(b.t)&&b.t!=='H'?bigReach(b):rad(b)+18+(b.back||0)+SWGAP-2; // +SWGAP-2: an Strassen ab Stufe 2 liegt das Haus wegen des Gehwegs weiter weg; sonst fand die Baustelle keinen Anschluss und verschwand nach 30 s
    
    const q=nearEdge(b.x,b.y,reach);
    if(q){const p=at(q.e.pts,q.e.cum,q.s);b.acc={e:q.e.id,s:q.s,x:p[0],y:p[1]};
      if('RCI'.includes(b.t)&&!b.fixedA)b.a=Math.atan2(p[1]-b.y,p[0]-b.x)}else b.acc=null;
  }
  for(const n of nodes){const es=adj.get(n.id);if(es.length<3&&n.k==='L')n.k=null;if(es.length<2&&n.k==='R')n.k=null;
    if(n.k==='L'){n.grp=new Map;const a0=edgeAng(n,es[0]);for(const e of es)n.grp.set(e.id,Math.abs(Math.sin(edgeAng(n,e)-a0))<.5?0:1)}}
  hub=new Set;for(const k of ['dock','market','station','station2','mSite','civic']){const b=byId(G[k]);if(b&&b.acc)hub.add(compOf.get(EM.get(b.acc.e).a))}
  calcXings();netDirty=false;
  const sig=edges.map(e=>e.id+':'+e.lv+':'+e.pts.length).join()+'|'+nodes.map(n=>n.k||'').join('')+'|'+(rails?rails.len|0:0);
  if(sig!==lastSig)lastSig=sig;if(!netLocal())dirty=true;
  for(const b of blds){const k=b.acc?b.acc.x+','+b.acc.y:'';if(oldAcc.get(b.id)!==k){markB(b);if(oldAcc.get(b.id)){const [ox,oy]=oldAcc.get(b.id).split(',').map(Number);markR(ox,oy,10)}}}
}
/* Nach Wegänderungen nur die betroffenen Bereiche neu zeichnen statt der ganzen Karte (Ruckler beim Fertigbauen) */
let netSnap=null;
function netLocal(){const cur=new Map,ns=new Map;for(const e of edges)cur.set(e.id,e.lv+':'+e.pts.length+':'+Math.round(e.len)+':'+Math.round(e.pts[0][0])+','+Math.round(e.pts[0][1]));
  for(const n of nodes)ns.set(n.id,(n.k||'')+':'+(adj.get(n.id)||[]).length);
  const bs=new Map,bb=new Map;for(const b of blds){bs.set(b.id,b.t+b.lv+(b.sub||'')+':'+Math.round(b.x)+','+Math.round(b.y)+':'+(b.poly?b.poly.length:0)+(b.cons?'c':'')+(b.merging?'m':''));bb.set(b.id,bbox(b))}
  const old=netSnap;netSnap={cur,ns,bs,bb,box:new Map(edges.map(e=>[e.id,ebox(e)])),np:new Map(nodes.map(n=>[n.id,[n.x,n.y]]))};
  if(!old||dirty||terrDirty)return false;const R=[];
  for(const [id,k] of cur)if(old.cur.get(id)!==k){R.push(netSnap.box.get(id));const b=old.box.get(id);if(b)R.push(b)}
  for(const [id] of old.cur)if(!cur.has(id))R.push(old.box.get(id));
  for(const [id,k] of ns)if(old.ns.get(id)!==k){const [x,y]=netSnap.np.get(id);R.push([x-70,y-70,x+70,y+70])}
  for(const [id] of old.ns)if(!ns.has(id)){const [x,y]=old.np.get(id);R.push([x-70,y-70,x+70,y+70])}
  for(const [id,k] of bs)if(old.bs.get(id)!==k){R.push(bb.get(id));const o=old.bb.get(id);if(o)R.push(o);
    // Markt: Parzellen im Umkreis von 200 px hängen von seiner Lage ab
    if(id===G.market){for(const q of[bb.get(id),o])if(q){const cx=(q[0]+q[2])/2,cy=(q[1]+q[3])/2;R.push([cx-240,cy-240,cx+240,cy+240])}}}
  for(const [id] of old.bs)if(!bs.has(id))R.push(old.bb.get(id));
  if(!R.length)return true;
  // zusammenfassen, damit es wenige Rechtecke bleiben
  const M=[];for(const r of R){let m=M.find(q=>q[0]<r[2]+40&&r[0]<q[2]+40&&q[1]<r[3]+40&&r[1]<q[3]+40);if(m){m[0]=Math.min(m[0],r[0]);m[1]=Math.min(m[1],r[1]);m[2]=Math.max(m[2],r[2]);m[3]=Math.max(m[3],r[3])}else M.push(r.slice())}
  let area=0;for(const m of M)area+=(m[2]-m[0])*(m[3]-m[1]);if(M.length>12||area>WW*HH*.35)return false;
  for(const m of M)dRects.push({x0:m[0],y0:m[1],x1:m[2],y1:m[3]});return true}
function bbox(b){let r;if(b.poly||b.kh){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of b.poly||b.kh){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}return[x0-14,y0-14,x1+14,y1+14]}const [w,d]=sz(b);r=hyp(w,d)/2+(b.t==='D'?river.w/2+20:14);return[b.x-r,b.y-r,b.x+r,b.y+r]}
function ebox(e){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of e.pts){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}const m=HW[3]+34;return[x0-m,y0-m,x1+m,y1+m]}
const byId=id=>id?blds.find(b=>b.id===id):null;
const linked=b=>!!(b&&b.acc&&EM.get(b.acc.e)&&hub.has(compOf.get(EM.get(b.acc.e).a)));
const farms=()=>blds.filter(b=>b.t==='F');

