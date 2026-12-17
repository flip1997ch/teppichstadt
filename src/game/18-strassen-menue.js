/* ================= Strassen-Menü (Klick auf eine Strasse) ================= */
let rmSel=null;const rmEl=$('rm');
function edgeCost(e,lv){const w=waterLen(e.pts);return Math.ceil(((e.len-w)+w*3)*PXCOST[lv])}
function straightPts(e,f){const a=e.pts[0],b=e.pts[e.pts.length-1],out=[];for(let k=0;k<e.pts.length;k++){const t=e.cum[k]/e.len,p=e.pts[k];out.push([p[0]+(a[0]+(b[0]-a[0])*t-p[0])*f,p[1]+(a[1]+(b[1]-a[1])*t-p[1])*f])}
  const c=cumOf(out),L=c[c.length-1],n=Math.max(2,Math.round(L/8)),r=[];for(let k=0;k<=n;k++){const q=at(out,c,L*k/n);r.push([q[0],q[1]])}r[0]=a.slice();r[r.length-1]=b.slice();return r}
function checkStraight(e,pts){
  const c=cumOf(pts);
  for(const o of edges){if(o===e)continue;const sh=o.a===e.a||o.a===e.b||o.b===e.a||o.b===e.b;
    for(let i=1;i<pts.length;i++)for(let j=1;j<o.pts.length;j++){const x=segX(pts[i-1],pts[i],o.pts[j-1],o.pts[j]);if(!x)continue;if(sh&&(c[i]<14||c[i]>c[c.length-1]-14))continue;return 'Der begradigte Weg würde eine andere Strasse kreuzen.'}}
  for(const p of pts)if(isRock(p[0],p[1],HW[e.lv]-1))return 'Felsen liegen im Weg.';
  let run=0;for(let k=1;k<pts.length;k++){if(isWater(pts[k][0],pts[k][1]))run+=c[k]-c[k-1];else run=0;if(run>150)return 'Die Brücke würde zu lang.'}
  for(const b of blds)if(!'RCIBX'.includes(b.t)&&nearestOn(pts,c,b.x,b.y).d<HW[e.lv]+rad(b)*.55)return 'Ein Gebäude steht im Weg.';
  return null}
function openRoadMenu(e,cx,cy){rmSel={e,f:0,pts:null};$('rmF').value=0;rmUpdate();rmEl.style.display='block';
  const w=rmEl.offsetWidth,h=rmEl.offsetHeight;rmEl.style.left=Math.max(8,Math.min(innerWidth-w-8,cx+14))+'px';rmEl.style.top=Math.max(8,Math.min(innerHeight-h-8,cy+14))+'px';tip.style.display='none';snd('klick')}
function closeRoadMenu(){rmSel=null;rmEl.style.display='none'}
function rmUpdate(){if(!rmSel)return;const e=rmSel.e;if(!EM.get(e.id)){closeRoadMenu();return}
  $('rmT').textContent=`${NAMES[e.lv]} · ${Math.round(e.len/4)} m`;
  const up=$('rmUp'),dn=$('rmDn');
  if(e.lv<3&&isOpen(e.lv+1)){const c=edgeCost(e,e.lv+1)-edgeCost(e,e.lv);up.disabled=money<c;up.innerHTML=`Ausbauen zur ${NAMES[e.lv+1]}<em>${fr(c)}</em>`;up.style.display=''}else up.style.display='none';
  if(e.lv>1){const c=Math.floor((edgeCost(e,e.lv)-edgeCost(e,e.lv-1))*.5);dn.innerHTML=`Rückbauen zum ${NAMES[e.lv-1]}<em>+${fr(c)}</em>`;dn.style.display=''}else dn.style.display='none';
  $('rmDel').innerHTML=`Löschen<em>+${fr(Math.floor(edgeCost(e,e.lv)*.5))}</em>`;
  const f=+$('rmF').value/100;rmSel.f=f;rmSel.pts=f>0?straightPts(e,f):null;
  const ok=$('rmOk'),msg=$('rmMsg');
  if(rmSel.pts){const bl=checkStraight(e,rmSel.pts),cost=Math.ceil(edgeCost(e,e.lv)*.25*f),c=cumOf(rmSel.pts),hs=blds.filter(b=>'RCIBX'.includes(b.t)&&!b.sub&&nearestOn(rmSel.pts,c,b.x,b.y).d<HW[e.lv]+rad(b)*.6&&nearestOn(e.pts,e.cum,b.x,b.y).d>=HW[e.lv]+rad(b)*.6).length;
    rmSel.cost=cost;rmSel.bl=bl;ok.disabled=!!bl||money<cost;ok.textContent=`Begradigen · ${fr(cost)}`;msg.textContent=bl||(hs?`${hs===1?'Ein Haus weicht':hs+' Häuser weichen'} dem neuen Verlauf.`:'');}
  else{ok.disabled=true;ok.textContent='Begradigen';msg.textContent='Regler ziehen: Vorschau erscheint auf der Karte.'}}
function afterEdgeChange(e,oldLen){const k=e.len/oldLen;for(const c of cars)for(const L of c.legs)if(L.e===e.id){L.p0*=k;L.p1*=k;if(c.legs[c.li]===L)c.p*=k}
  for(const b of blds)if(b.acc&&b.acc.e===e.id)b.acc=null;dirty=netDirty=true;calcNet();rerouteAll();save()}
$('rmUp').onclick=()=>{const e=rmSel.e,c=edgeCost(e,e.lv+1)-edgeCost(e,e.lv);if(money<c)return;snapCars();commitStroke({kind:'up',list:[e],cost:c},e.lv+1);calcNet();remapSplits();rerouteAll();save();rmUpdate()};
$('rmDn').onclick=()=>{const e=rmSel.e;money+=Math.floor((edgeCost(e,e.lv)-edgeCost(e,e.lv-1))*.5);e.lv--;snd('abriss');const m=at(e.pts,e.cum,e.len/2);poof(m[0],m[1],0);dirty=netDirty=true;calcNet();rerouteAll();save();rmUpdate()};
$('rmDel').onclick=()=>{const e=rmSel.e,m=at(e.pts,e.cum,e.len/2);closeRoadMenu();demolishAt(m[0],m[1]);save()};
$('rmF').oninput=()=>rmUpdate();
$('rmOk').onclick=()=>{const s=rmSel;if(!s||!s.pts||s.bl||money<s.cost)return;const e=s.e,old=e.len,c=cumOf(s.pts);
  blds=blds.filter(b=>{if(!'RCIBX'.includes(b.t)||b.sub)return true;if(nearestOn(s.pts,c,b.x,b.y).d<HW[e.lv]+rad(b)*.6){poof(b.x,b.y,0);cars=cars.filter(o=>o.dst!==b&&o.src!==b);return false}return true});
  const near=blds.filter(b=>b.acc&&b.acc.e===e.id&&!['D','S','F'].includes(b.t));
  e.pts=s.pts;e.cum=c;e.len=c[c.length-1];money-=s.cost;fieldsFix(f=>fieldNear(f,e.pts,e.cum,HW[e.lv]+3));
  for(const b of near){const q=nearestOn(e.pts,e.cum,b.x,b.y),[bw,bd]=sz(b),r=bd/2,want=HW[e.lv]+(e.lv>=2?7:2)+r+(b.back||0);if(q.d<=want+8)continue;
    const p=at(e.pts,e.cum,q.s),side=Math.sign((b.x-p[0])*-p[3]+(b.y-p[1])*p[2])||1,nx=p[0]-p[3]*want*side,ny=p[1]+p[2]*want*side,na=Math.atan2(p[1]-ny,p[0]-nx);
    if(fitsBox({x:nx,y:ny,w:bw,d:bd,rot:(b.fixedA?b.a:na)+Math.PI/2},b)){b.x=nx;b.y=ny;if(!b.fixedA)b.a=na;clearTrees(nx,ny,r+3)}
    else if('RCIBX'.includes(b.t)&&!b.sub){b.dead=true;poof(b.x,b.y,0)}}
  if(blds.some(b=>b.dead)){blds=blds.filter(b=>!b.dead);cars=cars.filter(o=>!o.src.dead&&!o.dst.dead)}snd('upgrade',{spieler:true});for(let k=0;k<e.pts.length;k+=4)parts.push({x:e.pts[k][0],y:e.pts[k][1],t:-k*.003,k:1});
  afterEdgeChange(e,old);$('rmF').value=0;rmUpdate()};
$('rmX').onclick=closeRoadMenu;
function endStroke(){if(!stroke)return;const pl=stroke.plan;
  {const r=stroke.raw,a=r[0],b=r[r.length-1];let span=0;for(const p of r)span=Math.max(span,hyp(p[0]-a[0],p[1]-a[1]));
   if(span<6){if(mvTryOpen(a[0],a[1],lastPtr[0],lastPtr[1])){stroke=null;return}if(taxHit(a[0],a[1])){stroke=null;taxCollect();return}const fb=pickB(a[0],a[1]);if(fb&&fb.t==='F'){stroke=null;openFarmMenu(fb,lastPtr[0],lastPtr[1]);return}const q=nearEdge(a[0],a[1],12);stroke=null;if(q&&stroke===null){openRoadMenu(q.e,lastPtr[0],lastPtr[1]);return}closeRoadMenu();return}}
  if(pl&&(pl.kind==='new'||pl.list.length)){if(pl.blocked){snd('fehler');toast(pl.blocked)}else if(money>=pl.cost){snapCars();commitStroke(pl,tool);if(netDirty)calcNet();remapSplits();rerouteAll();save()}else{snd('fehler');toast(`Dafür fehlen noch ${fr(pl.cost-money)}.`)}}
  stroke=null;tip.style.display='none'}
cv.addEventListener('pointerup',e=>{if(e.button===0)endStroke()});
cv.addEventListener('pointercancel',()=>{stroke=null});
cv.addEventListener('pointerleave',()=>{hoverP=null;if(!stroke)tip.style.display='none'});
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(tst)return;stroke=null;tip.style.display='none'});
