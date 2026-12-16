/* ================= Wald: fällen, nachwachsen, nachpflanzen ================= */
const FOREST_R=95;
function treesNear(b){let n=0;for(const t of trees)if(hyp(t.x-b.x,t.y-b.y)<FOREST_R)n++;return n}
function forestF(b){return clamp(treesNear(b)/14,.2,1)}
function fellTree(h){const near=trees.filter(t=>{const d=hyp(t.x-h.x,t.y-h.y);return d>22&&d<FOREST_R});if(near.length<3)return;const t=near[ri(near.length)];
  trees=trees.filter(o=>o!==t);markR(t.x,t.y,t.r+8);if(!G.stumps)G.stumps=[];const fo=h.lv>=2;G.stumps.push({x:t.x,y:t.y,r:t.r,n:t.n,left:fo?rnd(100,180):rnd(300,540),keep:fo||Math.random()<.65})}
let lastForest=0;
function forestTick(){const dt=Math.max(0,Math.min(600,now-(lastForest||now)));lastForest=now;if(!G.stumps)G.stumps=[];let ch=false;
  for(const s of G.stumps){s.left-=dt;if(s.left<=0){s.dead=1;if(s.keep&&!blds.some(b=>hyp(b.x-s.x,b.y-s.y)<rad(b)+6)&&!nearEdge(s.x,s.y,10)){trees.push({x:s.x,y:s.y,n:s.n,r:s.r*.8});markR(s.x,s.y,s.r+8)}}}
  G.stumps=G.stumps.filter(s=>!s.dead);
  const pop=popTotal();
  for(const h of blds){if(h.t!=='HF')continue;
    if(h.lv<2&&pop>=150&&linked(h)){h.lv=2;poof(h.x,h.y,1);snd('upgrade',{x:h.x,y:h.y});toast('Der Holzfäller ist jetzt ein Forsthaus und pflanzt junge Bäume nach.');markB(h)}
    if(h.lv>=2&&treesNear(h)<16&&Math.random()<.35){for(let k=0;k<8;k++){const a=rnd(0,6.28),r=rnd(30,FOREST_R-6),x=h.x+Math.cos(a)*r,y=h.y+Math.sin(a)*r;
      if(isWater(x,y,10)||isRock(x,y,8)||nearEdge(x,y,12)||blds.some(b=>hyp(b.x-x,b.y-y)<rad(b)+8)||fields.some(f=>hyp(f.x-x,f.y-y)<Math.max(f.w,f.h)/2+6)||(rails&&nearestOn(rails.pts,rails.cum,x,y).d<16)||G.stumps.some(s=>hyp(s.x-x,s.y-y)<10))continue;
      G.stumps.push({x,y,r:rnd(9,12),n:1+ri(3),left:rnd(60,120),keep:true,young:1});break}}}
  if(ch)dirty=true}
function woodCap(){const dock=byId(G.dock);return 150+100*blds.filter(b=>b.t==='SA').length+50*Math.max(0,(dock?dock.lv:1)-1)}
/* Alte Spielstände: grössere Grafiken können Häuser überdecken. Häuser rücken an derselben Strasse zur Seite, nur ohne Platz weichen sie. */
function resolveOverlaps(){let moved=0,gone=0;
  const big=blds.filter(b=>!'RCIB'.includes(b.t)||b.sub);
  for(const h of blds.filter(b=>'RCIB'.includes(b.t)&&!b.sub&&!b.cons)){
    const B=boxOf(h);if(!big.some(o=>o!==h&&boxHit(B,boxOf(o),0)))continue;
    const e=h.acc&&EM.get(h.acc.e);let ok=false;
    if(e){const [w,d]=sz(h),q=nearestOn(e.pts,e.cum,h.x,h.y),p0=at(e.pts,e.cum,q.s),side=Math.sign((h.x-p0[0])*-p0[3]+(h.y-p0[1])*p0[2])||1;
      outer:for(const back of[0,10,20,30,40])for(const sd of[side,-side])for(const ds of[0,8,-8,16,-16,24,-24,32,-32,40,-40,56,-56,72,-72,90,-90,110,-110]){const s=q.s+ds;if(s<8||s>e.len-8)continue;const [x,y,ax,ay]=lot(e,s,sd,d/2,back),rot=Math.atan2(ay-y,ax-x)+Math.PI/2;
        if(fitsBox({x,y,w,d,rot},h)){h.x=x;h.y=y;h.a=rot-Math.PI/2;h.back=back;ok=true;moved++;break outer}}}
    if(!ok){for(const r of[16,24,32,40])for(let k=0;k<12&&!ok;k++){const an=k/12*6.283,x=h.x+Math.cos(an)*r,y=h.y+Math.sin(an)*r,[w,d]=sz(h);if(fitsBox({x,y,w,d,rot:h.a+Math.PI/2},h)){h.x=x;h.y=y;ok=true;moved++}}}
    if(!ok&&h.lv>1){const lv0=h.lv;for(let lv=lv0-1;lv>=1&&!ok;lv--){h.lv=lv;const [w,d]=sz(h);if(fitsBox({x:h.x,y:h.y,w,d,rot:h.a+Math.PI/2},h)){ok=true;moved++}}if(!ok)h.lv=lv0}
    if(!ok){h.dead=1;gone++}}
  if(gone)blds=blds.filter(b=>!b.dead);if(moved||gone){calcNet();dirty=true}return[moved,gone]}
