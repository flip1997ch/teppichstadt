/* ================= Sondergebäude verschieben (kostenlos) =================
   Philipp 17.12.: Markt, Gemeindehaus, Kirche usw. lassen sich ohne Kosten umsetzen.
   Antippen/Anklicken des Gebäudes -> Menü «Verschieben» -> Platz an einem Weg wählen -> «Hier hin».
   Der Bahnhof hängt an den Schienen und bleibt, wo er ist. Baustellen lassen sich nicht verschieben. */
const MV_TYPES='MKEAGTPZ',MV_NAME={M:'Dorfmarkt',K:'Kirche',E:'Schule',Z:'Zoo',FP:'Flugplatz',A:'Gemeindehaus',G:'Gebäude',T:'Gebäude',P:'Gebäude'};
let mv=null; // {b, spot:{x,y,a,ok}}
const mvEl=$('vm');
const mvAble=b=>!!b&&(MV_TYPES.includes(b.t)||b.t==='FP')&&!b.cons&&!b.dead;
function mvSize(b){return b.t==='M'?sz({t:'M',lv:b.lv,seed:b.seed}):sz(b)}
/* Platz am Weg: nächster Weg zum Zielpunkt, Gebäude daneben, Front zum Weg */
function mvSpot(x,y,b){
  const q=nearEdge(x,y,130);if(!q)return null;
  const [w,d]=mvSize(b),p=at(q.e.pts,q.e.cum,q.s),side=Math.sign((x-p[0])*-p[3]+(y-p[1])*p[2])||1;
  for(const ds of [0,-8,8,-16,16,-26,26,-38,38,-52,52])for(const ex of [0,5,10]){
    const s=q.s+ds;if(s<4||s>q.e.len-4)continue;
    const [nx,ny,ax,ay]=lot(q.e,s,side,d/2,ex),B={x:nx,y:ny,w,d,rot:Math.atan2(ay-ny,ax-nx)+Math.PI/2};
    if(fitsBox(B,b))return{x:nx,y:ny,a:Math.atan2(ay-ny,ax-nx),w,d,ok:true}}
  const [nx,ny,ax,ay]=lot(q.e,q.s,side,d/2,0);
  return{x:nx,y:ny,a:Math.atan2(ay-ny,ax-nx),w,d,ok:false}}
function mvText(){if(!mv)return;const b=mv.b;
  $('vmT').textContent=(MV_NAME[b.t]||'Gebäude')+' verschieben';
  $('vmI').textContent=!mv.spot?(MOB?'Tippe':'Klicke')+' auf einen freien Platz an einem Weg. Das Verschieben kostet nichts.':mv.spot.ok?'Hier ist Platz. Das Verschieben kostet nichts.':'Hier ist kein Platz. Versuche eine andere Stelle.';
  $('vmGo').disabled=!(mv.spot&&mv.spot.ok)}
function mvOpenMenu(b){mv={b,spot:null,armed:false};mvEl.style.display='block';$('vmGo').textContent='Verschieben';$('vmGo').disabled=false;
  $('vmT').textContent=(MV_NAME[b.t]||'Gebäude');$('vmI').textContent='Das Verschieben kostet nichts. Danach wählst du einen neuen Platz.';tip.style.display='none';snd('klick')}
function closeVm(){mv=null;mvEl.style.display='none'}
/* true = Eingabe wurde vom Verschieben verbraucht */
function mvHandle(wx,wy){
  if(mv&&mv.armed){const s=mvSpot(wx,wy,mv.b);mv.spot=s;mvText();if(!s)snd('fehler');else snd('klick');return true}
  return false}
/* Anklick auf ein Sondergebäude (ohne laufenden Verschiebevorgang) öffnet das Menü */
function mvTryOpen(wx,wy,cx,cy){if(mv)return false;const b=pickB(wx,wy);if(!mvAble(b))return false;
  if(b.t==='A'&&taxHit(wx,wy)&&Math.floor(G.tax||0)>=1)return false; // Steuern einsammeln hat Vorrang
  mvOpenMenu(b);const w=mvEl.offsetWidth,h=mvEl.offsetHeight;mvEl.style.left=Math.max(8,Math.min(innerWidth-w-8,cx+14))+'px';mvEl.style.top=Math.max(8,Math.min(innerHeight-h-8,cy+14))+'px';return true}
$('vmX').onclick=closeVm;
$('vmGo').onclick=()=>{if(!mv)return;
  if(!mv.armed){mv.armed=true;mv.spot=null;$('vmGo').textContent='Hier hin';mvEl.style.left='50%';mvEl.style.top='auto';mvEl.style.bottom='84px';mvEl.style.transform='translateX(-50%)';mvText();return}
  const s=mv.spot,b=mv.b;if(!s||!s.ok||!blds.includes(b)){snd('fehler');return}
  markB(b);if(b.t==='M'){b.poly=null;b.pw=b.pd=null;b.pr=null}if(b.t==='K'){b.kh=null;b._gk=null}
  b.x=s.x;b.y=s.y;b.a=s.a;b.fixedA=true;b.acc=null;b.born=now;
  const B=boxOf(b);fieldsFix(f=>fieldHitBox(f,B,2),[B]);clearTrees(b.x,b.y,rad(b)+8);markB(b);poof(b.x,b.y,1);
  if(b.t==='M'){const o=mktPoly(b.x,b.y,b.lv,b,false);if(o&&o.area>=MKT_A[b.lv]*.6)mktApply(b,o);else{b.poly=mktRectPoly(b);b.pr=Math.min(...sz(b))/2;mktDims(b)}}
  if(b.t==='K')khTick();dirty=netDirty=true;calcNet();rerouteAll();snd('upgrade',{spieler:true});toast(`${MV_NAME[b.t]||'Gebäude'} steht an neuem Platz.`,b);save();closeVm();mvEl.style.transform='';mvEl.style.bottom='auto'};
/* Vorschau: Umriss am gewählten Platz */
function mvDraw(){if(!mv||!mv.armed)return;const s=mv.spot;if(!s)return;
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a+Math.PI/2);ctx.fillStyle=s.ok?'#7ddc8a55':'#ef444455';ctx.strokeStyle=s.ok?'#c8f7d0':'#ef4444';ctx.lineWidth=2;ctx.setLineDash([6,4]);
  ctx.beginPath();ctx.rect(-s.w/2,-s.d/2,s.w,s.d);ctx.fill();ctx.stroke();ctx.restore();
  const b=mv.b;ctx.save();ctx.strokeStyle='#ffffffbb';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(b.x,b.y,rad(b)+4,0,7);ctx.stroke();ctx.restore()}
