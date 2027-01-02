/* ================= Sondergebäude verschieben (kostenlos) =================
   Philipp 17.12.: Markt, Gemeindehaus, Kirche usw. lassen sich ohne Kosten umsetzen.
   Gebäude halten (Ring füllt sich), dann ziehen und loslassen. Kein Menüknopf mehr (Philipp 23.12.).
   Der Bahnhof hängt an den Schienen und bleibt, wo er ist. Baustellen lassen sich nicht verschieben. */
const MV_TYPES='MKEAGTPZD',MV_NAME={HF:'Holzfäller',SA:'Sägewerk',D:'Anlegestelle',F:'Bauernhof',M:'Dorfmarkt',K:'Kirche',E:'Schule',Z:'Zoo',MK:'Kunstmuseum',FP:'Flugplatz',FW:'Feuerwehr',PO:'Polizei',KH:'Krankenhaus',A:'Gemeindehaus',G:'Gebäude',T:'Gebäude',P:'Gebäude'};
Object.assign(MV_NAME,SP_N,{WA:'Waschstrasse'});   // Sportplätze und Stadien (13d-sport.js)
let mv=null; // {b, spot:{x,y,a,ok}}
const mvEl=$('vm');
const mvAble=b=>!!b&&(MV_TYPES.includes(b.t)||b.t==='FP'||b.t==='MK'||b.t==='F'||b.t==='HF'||b.t==='SA'||/^(FW|PO|KH)$/.test(b.t)||SP_ALL.includes(b.t)||b.t==='WA')&&!b.cons&&!b.dead;
function mvSize(b){return b.t==='M'?sz({t:'M',lv:b.lv,seed:b.seed}):sz(b)}
/* Platz am Weg: nächster Weg zum Zielpunkt, Gebäude daneben, Front zum Weg */
/* Anlegestelle: bleibt am Ufer (Abstand zum Fluss wie bisher) und muss an einem Weg liegen */
function mvSpotD(x,y,b){const [w,d]=mvSize(b),q=river&&nearestOn(river,river.cum,x,y);if(!q)return{x,y,a:b.a,w,d,ok:false};
  const d0=river.w/2+6,h=hyp(x-q.x,y-q.y)||1,ux=(x-q.x)/h,uy=(y-q.y)/h; // so nah am Wasser wie möglich
  for(let k=0;k<=44;k+=4){const nx=q.x+ux*(d0+k),ny=q.y+uy*(d0+k);if(fitsBox({x:nx,y:ny,w,d,rot:b.a+Math.PI/2},b)&&nearEdge(nx,ny,52))return{x:nx,y:ny,a:b.a,w,d,ok:true}}
  return{x:q.x+ux*d0,y:q.y+uy*d0,a:b.a,w,d,ok:false}}
/* Holzfäller brauchen Wald: genug Bäume ausserhalb der eigenen Fläche im Umkreis (FOREST_R) */
const MV_WALD=10;
function mvWald(x,y,b){const r=rad(b)+8;let n=0;for(const t of trees){const d=hyp(t.x-x,t.y-y);if(d>r&&d<FOREST_R)n++}return n}
function mvSpot(x,y,b){if(b.t==='HF'){const s=mvSpot0(x,y,b);if(s){s.trees=mvWald(s.x,s.y,b);if(s.ok&&s.trees<MV_WALD){s.ok=false;s.why='wald'}}return s}
  if(SP_ALL.includes(b.t)||b.t==='WA')return spSpot(x,y,b);if(b.t==='D')return mvSpotD(x,y,b);if(b.t!=='F')return mvSpot0(x,y,b);fbSkipFields=true;try{const r=mvSpot0(x,y,b);return r&&r.ok?r:mvHofFrei(x,y,b,r)}finally{fbSkipFields=false}}
/* Hof auch abseits der Strassen platzieren (Philipp 26.12.): freies Land, Front zur nächsten Strasse; die Verbindung baut mvHofAnschluss beim Absetzen */
function mvHofNah(x,y){let best=null;for(const e of edges){const q=nearestOn(e.pts,e.cum,x,y);if(!best||q.d<best.d){const p=at(e.pts,e.cum,q.s);best={d:q.d,px:p[0],py:p[1]}}}return best}
function mvHofStrich(x,y,n){const L0=n.d,ex=x-(x-n.px)/L0*50,ey=y-(y-n.py)/L0*50,raw=[0,.33,.66,1].map(t=>[n.px+(ex-n.px)*t,n.py+(ey-n.py)*t]),pl=planStroke(raw,1);return pl&&pl.kind==='new'&&!pl.blocked?pl:null}
function mvHofFrei(x,y,b,alt){const [w,d]=mvSize(b),n=mvHofNah(x,y),a=n&&n.d<400?Math.atan2(n.py-y,n.px-x):b.a;
  const ok=!!n&&n.d>=30&&n.d<260&&fitsBox({x,y,w,d,rot:a+Math.PI/2},b)&&(!b.fu||mvHofOk(b,x,y,a))&&!!mvHofStrich(x,y,n);
  return ok?{x,y,a,w,d,ok:true}:(alt||{x,y,a,w,d,ok:false})}
/* Kostenloser Feldweg von der nächsten Strasse bis kurz vor die Hofmitte, falls der Hof nach dem Verschieben keinen Anschluss hat */
function mvHofAnschluss(b){if(b.acc&&linked(b))return;const n=mvHofNah(b.x,b.y);if(!n||n.d<30||n.d>280)return;
  const pl=mvHofStrich(b.x,b.y,n);if(!pl)return;const m0=money;snapCars();commitStroke(pl,1);money=m0;calcNet();remapSplits();rerouteAll()}
/* Hof: am Kandidatenplatz muss der ganze Hofplatz frei von Strasse, Schiene, Wasser und Gebäuden sein */
function mvHofOk(b,x,y,a){const ox=b.x,oy=b.y,oa=b.a;b.x=x;b.y=y;b.a=a;try{return farmRoom(b)&&hofRoadFree(b)}finally{b.x=ox;b.y=oy;b.a=oa}}
function mvSpot0(x,y,b){
  const q=nearEdge(x,y,130);if(!q){const [w,d]=mvSize(b);return{x,y,a:b.a,w,d,ok:false}}
  const [w,d]=mvSize(b),p=at(q.e.pts,q.e.cum,q.s),side=Math.sign((x-p[0])*-p[3]+(y-p[1])*p[2])||1;
  for(const ds of [0,-8,8,-16,16,-26,26,-38,38,-52,52])for(const ex of [0,5,10]){
    const s=q.s+ds;if(s<4||s>q.e.len-4)continue;
    const [nx,ny,ax,ay]=lot(q.e,s,side,d/2,ex),B={x:nx,y:ny,w,d,rot:Math.atan2(ay-ny,ax-nx)+Math.PI/2};
    if(fitsBox(B,b)&&(b.t!=='F'||!b.fu||mvHofOk(b,nx,ny,Math.atan2(ay-ny,ax-nx))))return{x:nx,y:ny,a:Math.atan2(ay-ny,ax-nx),w,d,ok:true}}
  const [nx,ny,ax,ay]=lot(q.e,q.s,side,d/2,0);
  return{x:nx,y:ny,a:Math.atan2(ay-ny,ax-nx),w,d,ok:false}}
function mvText(){if(!mv)return;const b=mv.b;
  $('vmT').textContent=(MV_NAME[b.t]||'Gebäude')+' verschieben';
  $('vmI').textContent=!mv.spot?(MOB?'Tippe':'Klicke')+' auf einen freien Platz an einem Weg. Das Verschieben kostet nichts.':mv.spot.ok?'Hier ist Platz. Das Verschieben kostet nichts.':'Hier ist kein Platz. Versuche eine andere Stelle.';
  $('vmGo').disabled=!(mv.spot&&mv.spot.ok)}
function closeVm(){mv=null;mvPend=null;cv.style.cursor='';mvEl.style.display='none'}
/* true = Eingabe wurde vom Verschieben verbraucht */
function mvHandle(wx,wy,quiet){
  if(mv&&mv.armed){const s=mvSpot(wx,wy,mv.b),was=mv.spot&&mv.spot.ok;mv.spot=s;mvText();if(!quiet){if(!s)snd('fehler');else snd('klick')}else if(s&&s.ok&&!was)snd('klick');return true}
  return false}
/* Anklick auf ein Sondergebäude (ohne laufenden Verschiebevorgang) öffnet das Menü */
/* Hof: Traktor zurück ins Lager (Ladung nicht verlieren), eigene Felder und Kühe weg; am neuen Platz wachsen neue Felder */
function mvHofLeave(b){const n=fields.filter(f=>f.f===b.id).length;
  for(const c of cars)if(c.farm===b){if(!c.ret)b.store=(b.store||0)+(c.load||0);c.dead=true}
  cars=cars.filter(c=>c.farm!==b);
  for(const f of fields)if(f.f===b.id)markR(f.x,f.y,(f.rad||Math.max(f.w,f.h)/2)+14);
  fields=fields.filter(f=>f.f!==b.id);cows=cows.filter(c=>c.f!==b.id);return Math.max(2,Math.min(4,n))}
function mvHofArrive(b,n){const B=farmBox(b);if(b.fu)fieldsFix(f=>fieldHitBox(f,B,6),[B]);clearTrees(b.x,b.y,Math.max(B.w,B.d)/2+10);farmFields(b,n,6);hofWeide(b);markB(b);netDirty=true}
/* Gebäude an den gewählten Platz setzen (Menü «Hier hin» und Ziehen) */
function mvCommit(b,s){
  const nF=b.t==='F'?mvHofLeave(b):0;
  markB(b);if(b.t==='M'){b.poly=null;b.pw=b.pd=null;b.pr=null}if(b.t==='K'){b.kh=null;b._gk=null}
  if(s.seed!=null)b.seed=s.seed;b.x=s.x;b.y=s.y;b.a=s.a;b.fixedA=true;b.acc=null;b.born=now;
  const B=boxOf(b);fieldsFix(f=>fieldHitBox(f,B,2),[B]);clearTrees(b.x,b.y,rad(b)+8);markB(b);poof(b.x,b.y,1);
  if(b.t==='M'){const o=mktPoly(b.x,b.y,b.lv,b,false);if(o&&o.area>=MKT_A[b.lv]*.6)mktApply(b,o);else{b.poly=mktRectPoly(b);b.pr=Math.min(...sz(b))/2;mktDims(b)}}
  if(b.t==='K')khTick();dirty=netDirty=true;calcNet();rerouteAll();snd('upgrade',{spieler:true});toast(`${MV_NAME[b.t]||'Gebäude'} steht an neuem Platz.`,b);if(b.t==='F'){mvHofAnschluss(b);mvHofArrive(b,nF)}save();closeVm();mvEl.style.transform='';mvEl.style.bottom='auto'}
$('vmX').onclick=closeVm;
$('vmGo').onclick=()=>{if(!mv)return;
  if(!mv.armed){mv.armed=true;mv.spot=null;$('vmGo').textContent='Hier hin';mvEl.style.left='50%';mvEl.style.top='auto';mvEl.style.bottom='84px';mvEl.style.transform='translateX(-50%)';mvText();return}
  const s=mv.spot,b=mv.b;if(!s||!s.ok||!blds.includes(b)){snd('fehler');return}
  mvCommit(b,s)};
/* Vorschau: das echte Gebäude halbtransparent am gewählten Platz, darunter Grundfläche grün/rot */
function mvDraw(){if(mvPend&&!mvPend.gone&&!mv){const b=mvPend.b,el=performance.now()-mvPend.t0;
    if(el>100){const k=Math.min(1,(el-100)/(MV_HOLD-100)),r=rad(b)+6+(k>=1?Math.sin(performance.now()/90)*1.2:0);ctx.save();ctx.lineCap='round';
      ctx.strokeStyle='#ffffff55';ctx.lineWidth=2.5;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(b.x,b.y,r,0,7);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle='#fff';ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(b.x,b.y,r,-Math.PI/2,-Math.PI/2+k*Math.PI*2);ctx.stroke();ctx.restore()}} // Ring füllt sich: voll = aufgenommen
  if(!mv||!mv.armed)return;const s=mv.spot;if(!s)return;const b=mv.b;
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a+Math.PI/2);ctx.fillStyle=s.ok?'#7ddc8a55':'#ef444455';ctx.strokeStyle=s.ok?'#c8f7d0':'#ef4444';ctx.lineWidth=2;ctx.setLineDash([6,4]);
  ctx.beginPath();ctx.rect(-s.w/2,-s.d/2,s.w,s.d);ctx.fill();ctx.stroke();ctx.restore();
  try{const g={...b,seed:s.seed!=null?s.seed:b.seed,x:s.x,y:s.y,a:s.a,poly:null,kh:null,cons:null,_pl:null};ctx.save();ctx.globalAlpha=s.ok?.78:.4;drawB(ctx,g,1);ctx.restore()}catch(e){}
  if(b.t==='HF'&&s.trees!=null){ctx.save();ctx.strokeStyle=s.trees>=MV_WALD?'#7ddc8acc':'#ef4444cc';ctx.lineWidth=2;ctx.setLineDash([3,6]);ctx.beginPath();ctx.arc(s.x,s.y,FOREST_R,0,7);ctx.stroke();ctx.setLineDash([]);
    const t=`Bäume: ${s.trees} / ${MV_WALD}`;ctx.font='bold 12px Inter,sans-serif';ctx.textAlign='center';const w=ctx.measureText(t).width+14;ctx.fillStyle='#000a';ctx.beginPath();ctx.roundRect(s.x-w/2,s.y-s.d/2-30,w,20,8);ctx.fill();ctx.fillStyle=s.trees>=MV_WALD?'#bff3c9':'#ffb4b4';ctx.fillText(t,s.x,s.y-s.d/2-16);ctx.restore()}
  ctx.save();ctx.strokeStyle='#ffffffbb';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(b.x,b.y,rad(b)+4,0,7);ctx.stroke();ctx.restore()}
/* ===== Direktes Ziehen (Maus, Werkzeug «Ansehen»): Gebäude festhalten, ziehen, loslassen =====
   Ohne Ziehen bleibt es beim Klick (Menü). Kein Platz beim Loslassen: Gebäude bleibt, wo es war. Esc bricht ab. */
let mvPend=null;const MV_HOLD=400; // ms Halten, bis ein Gebäude greifbar ist (Philipp 23.12.)
/* Touch: Halten füllt den Ring; danach gilt «aufgenommen» (onReady), ziehen verschiebt */
function mvHoldTouch(b,x,y,onReady){if(mv||!mvAble(b))return false;const pd=mvPend={b,x,y,ready:false,gone:false,t0:performance.now()};
  pd.tm=setTimeout(()=>{if(mvPend===pd&&!pd.gone){pd.ready=true;onReady()}},MV_HOLD);return true}
function mvPendEnd(){if(mvPend&&mvPend.tm)clearTimeout(mvPend.tm);mvPend=null;if(!mv)cv.style.cursor=''}
function mvDragBegin(b){mv={b,spot:null,armed:true,drag:true};tip.style.display='none';cv.style.cursor='grabbing'}
function mvPressMouse(e,wx,wy){const b=pickB(wx,wy);if(mv||!mvAble(b))return false;mvPend={b,x:e.clientX,y:e.clientY,wx,wy,ready:false,gone:false,t0:performance.now()};const pd=mvPend;pd.tm=setTimeout(()=>{if(mvPend===pd&&!pd.gone){pd.ready=true;cv.style.cursor='grab';snd('klick')}},MV_HOLD);return true}
function mvDragMove(e,wx,wy){
  if(mvPend&&!mv&&hyp(e.clientX-mvPend.x,e.clientY-mvPend.y)>6){if(mvPend.ready)mvDragBegin(mvPend.b);else mvPend.gone=true} // zu früh gezogen: nichts verschieben
  if(mvPend&&mvPend.gone)return true
  if(mv&&mv.drag){mvHandle(wx,wy,true);return true}
  if(mv&&mv.armed&&e.pointerType==='mouse'){mvHandle(wx,wy,true);return true}
  return false}
function mvRelease(e){
  if(mv&&mv.drag){const s=mv.spot,b=mv.b;cv.style.cursor='';
    if(s&&s.ok&&blds.includes(b)){mvCommit(b,s)}else{snd('fehler');toast(s&&s.why==='wald'?`Hier ist zu wenig Wald: Ein Holzfäller braucht mindestens ${MV_WALD} Bäume in der Nähe. Er bleibt stehen.`:'Hier ist kein Platz, das Gebäude bleibt stehen.')}
    mv=null;mvPendEnd();return}
  if(mvPend){const p=mvPend,gone=p.gone;mvPendEnd();if(!gone)tInfo(p.x,p.y)}}
cv.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&e.button===0)mvRelease(e)});
cv.addEventListener('pointercancel',()=>{if(mv&&mv.drag){mv=null;cv.style.cursor=''}mvPendEnd()});
