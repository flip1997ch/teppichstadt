/* ================= Fahrzeuge ================= */
function pickW(list){let s=0;for(const [,w] of list)s+=w;let r=Math.random()*s;for(const [b,w] of list){r-=w;if(r<=0)return b}return list.length?list[list.length-1][0]:null}
const VERKEHR=.6; /* Anteil des Alltagsverkehrs (Wohnen, Läden, Büros); Höfe, Holz und Industrie bleiben, sie liefern Waren */
function rate(b){return isSite(b)?0:b.t==='X'?popOf(b)*.012*VERKEHR:b.t==='HF'?hfRate(b):b.t==='F'?hofRate(b):b.t==='R'?POP[b.lv]*.02*VERKEHR:b.t==='HH'?popOf(b)*.02*VERKEHR:b.t==='C'?.07*b.lv*VERKEHR:b.t==='I'?.1*b.lv:b.t==='B'?.06*b.lv*VERKEHR:b.t==='WA'?waRate(b):spRate(b)+mkRate(b)}
function chooseTrip(b){
  const L=[],dock=byId(G.dock),mkt=byId(G.market),sta=byId(G.station);
  if(b.t==='HF'){for(const o of blds)if(o.t==='SA'&&linked(o)&&!isSite(o)&&!saFull(o))L.push([o,3]);if(!L.length&&linked(mkt))L.push([mkt,1]);return[pickW(L),'truck']}
  if(b.t==='F'){if(linked(dock))L.push([dock,1]);if(linked(mkt))L.push([mkt,1.5]);for(const o of blds)if(o.t==='C'&&(linked(o)&&!isSite(o)))L.push([o,o.sub?(o.sub==='supermarkt'?2:1.5):.3]);return[pickW(L),b.lv>=3?'truck':'tractor']}
  if(b.t==='I'){if(linked(sta))L.push([sta,2]);if(linked(dock))L.push([dock,1]);for(const o of blds)if(o.t==='C'&&(linked(o)&&!isSite(o)))L.push([o,.3]);return[pickW(L),'truck']}
  if(b.t==='C'||b.t==='B'){for(const o of blds)if((o.t==='R'||o.t==='X')&&(linked(o)&&!isSite(o)))L.push([o,o.t==='X'?5:o.lv]);return[pickW(L),b.t==='B'?'car':'van']}
  if(linked(sta)&&Math.random()<.12)return[sta,'bus'];
  if(linked(mkt))L.push([mkt,4]);if(linked(sta))L.push([sta,2]);
  for(const o of blds)if(o!==b&&(linked(o)&&!isSite(o))&&('CIFKEABTPGZ'.includes(o.t)||o.t==='FP'||o.t==='MK'))L.push([o,o.t==='F'?.5:('KEATPGZ'.includes(o.t)||o.t==='FP'||o.t==='MK')?1.5:o.t==='B'?o.lv*1.5:o.lv]);
  return[pickW(L),'car'];
}
const GAP={car:15,van:17,truck:22,tractor:26,bus:30,kompakt:13,limo:15,kombi:16,suv:16,pickup:18,oldtimer:15,kasten:20,pritsche:19,kuehl:20,kipper:21,sattel:36,taxi:15,postauto:18,muell:22,gelenkbus:34,mofa:9,velo:8};
const gapOf=c=>c.kind==='tractor'&&c.mult>=2?34:GAP[c.v||c.kind]; // grosser Anhänger ((7.5 + 25) x 0.72 + Front des Folgenden + Rand)
/* Fahrzeug-Variante (nur Optik und Länge): Pkw je nach Zufall, Lieferwagen und Lastwagen je nach Ziel; Sattelzug nur auf Strassen ab Stufe 2 */
function pickVar(kind,src,dst,cargo,legs){
  if(kind==='car'){let len=0;for(const L of legs)len+=L.p1-L.p0;const taxi=dst.t==='S'||src.t==='S'; // S = Bahnhof
    const kurz=len<320&&legs.every(L=>EM.get(L.e).lv<=2);
    return pickW([['kompakt',3],['limo',3],['kombi',2],['suv',1.5],['pickup',.7],['oldtimer',.4],['car',1.5],['taxi',taxi?3:.35],['mofa',kurz?.8:0],['velo',kurz?1.2:0]])}
  const kuehl=src.sub==='supermarkt'||dst.t==='M';
  if(kind==='van')return pickW([['kasten',2],['van',2],['kuehl',kuehl?3:.7],['postauto',dst.t==='M'||dst.t==='S'||src.t==='S'?3:.4]]);
  if(kind==='bus')return legs.every(L=>EM.get(L.e).lv>=2)?pickW([['bus',2],['gelenkbus',1]]):null;
  if(kind==='truck'&&(!cargo||cargo==='goods'||cargo==='planks')){
    if(cargo==='planks')return'pritsche';
    const gross=legs.every(L=>EM.get(L.e).lv>=2);
    return pickW([['kasten',2],['kuehl',kuehl?3:.5],['pritsche',1],['kipper',dst.t==='SA'||src.t==='I'?1.5:.3],['sattel',gross?2:0],['truck',1]])}
  return null}
function laneFree(e,dir,lane,p,gap){for(const c of cars){if(c.rb)continue;const L=c.legs[c.li];if(L.e===e&&L.dir===dir&&c.lane===lane&&Math.abs(c.p-p)<(c.p>p?Math.max(gap,gapOf(c)+2):gap))return false}return true} // vor einem grossen Anhänger dessen Länge abwarten
function spawnFrom(b){if(b.t==='F'){hofTick(b);return}if(b.t==='HF'){b.store=Math.min(hfStoreCap(b),(b.store||0)+1);return}
  if(!linked(b)||cars.length>240)return;
  {const ae=EM.get(b.acc.e);if(ae&&ae.jam>.55&&Math.random()<.8)return}
  let [dst,kind]=chooseTrip(b),muell=false;
  if((b.t==='R'||b.t==='X')&&Math.random()<.025){const I=blds.filter(o=>o.t==='I'&&linked(o)&&!isSite(o));if(I.length){dst=I[ri(I.length)];kind='truck';muell=true}}
  if(!dst||dst===b||!dst.acc)return;
  const legs=plan({e:b.acc.e,s:b.acc.s},{e:dst.acc.e,s:dst.acc.s});if(!legs)return;
  const L0=legs[0],e=EM.get(L0.e);
  if(!laneFree(L0.e,L0.dir,0,L0.p0,GAP[kind]+4))return;
  let ideal=0;for(const L of legs)ideal+=(L.p1-L.p0)/SPEED[EM.get(L.e).lv];
  const cargo=muell?null:b.t==='HF'?'logs':b.t==='F'?(b.seed%3?'grain':b.lv>=3?'cattle':'hay'):kind==='truck'?(dst.t==='D'||dst.t==='S'?'goods':'planks'):null;
  const c={mult:b.t==='F'?[1,1,2,4][Math.min(3,b.lv)]:1,cargo,legs,li:0,p:L0.p0,lane:0,kind,src:b,dst,col:CARC[ri(8)],wait:0,time:0,ideal:Math.max(.5,ideal),age:0,dx:b.acc.x,dy:b.acc.y,da:0,res:null};
  c.v=muell?'muell':pickVar(kind,b,dst,cargo,legs);placeCar(c,true);cars.push(c);
}
/* Verschwindet ein Fahrzeug unterwegs (Stau über 14 s, Strasse gelöscht), bekommt der Absender seine Ladung zurück (Holz-Verlust, Philipp 22.12.) */
function carLost(c){if(c.done||c.ret||c.lost)return;c.lost=1;const n=c.load||1;
  if(c.cargo==='planks'&&c.dst&&c.dst.cons){G.res.wood=Math.min(woodCap(),G.res.wood+(c.dst.cons.per||WOOD_DEL)*n)}
  else if(c.cargo==='planks'&&c.src.t==='SA')c.src.store=(c.src.store||0)+n;
  else if(c.cargo==='logs'&&c.src.t==='HF')c.src.store=(c.src.store||0)+n}
function arrive(c){if(c.ret){if(c.farm)hofHome(c.farm);return}
  trips++;let len=0;for(const L of c.legs)len+=L.p1-L.p0;
  const fm=c.src.t==='F';const pay=0; // Philipp 18.12.: Geld kommt nur noch aus Export (Anlegestelle) und Steuern
  const d=c.dst;if(pay)floats.push({x:d.x,y:d.y-14,s:'+'+pay,t:0});if(now-(window.__lfT||-9)>.8){window.__lfT=now;snd('lieferung',{x:d.x,y:d.y})}
  if(fm){c.src.del+=c.load??(c.mult||1);if(d.t==='D')d.cargo+=c.load??(c.mult||1);if(c.farm)hofReturn(c);if(!G.firstDel){G.firstDel=true;toast('Erste Lieferung! Im Lager an der Anlegestelle wartet sie auf das nächste Boot.')}}
  else if(c.kind==='truck'&&d.t==='D')d.cargo++;
  if(c.cargo==='planks'&&d.cons){d.cons.got+=c.load||1;if(d.cons.got>=d.cons.need&&!d.cons.fin)d.cons.fin=now}
  if(G.market&&G.res){let gain=null;
    if(fm&&(d.t==='M'||d.sub)){const n=c.load??2*(c.mult||1);G.res.food+=n;gain=['food',n]}
    else if(c.src.t==='HF'&&c.cargo==='logs'){const ld=c.load||1,sw=d.t==='SA',n=Math.max(1,Math.round(ld*(sw?1:2)*forestF(c.src)));if(sw)d.logs=Math.min(saLogCap(d),(d.logs||0)+n);else{G.res.wood+=n;gain=['wood',n]}for(let k=0;k<Math.min(ld,3);k++)fellTree(c.src);snd(d.t==='SA'?'saege':'holzfaellen',{x:d.t==='SA'?d.x:c.src.x,y:d.t==='SA'?d.y:c.src.y})}
    else if(c.src.t==='SA'&&c.cargo==='planks'&&d.t==='M'){const n=c.load||1;G.res.wood+=n;gain=['wood',n]}
    if(gain)floats.push({x:d.x+16,y:d.y-4,s:'+'+gain[1],t:0,res:gain[0]})}
  if(c.farm&&(c.src.t==='HF'||c.src.t==='SA'))hofReturn(c);
  const q=clamp(1.8-c.time/c.ideal*.8,0,1);for(const b of [c.src,d])b.g=b.g*.8+.2*q;
  if(d.t==='M'&&peds.length<50)for(let k=0;k<2;k++)peds.push({m:d,x:d.acc?d.acc.x:d.x,y:d.acc?d.acc.y:d.y,tx:d.x,ty:d.y,t:0,c:CARC[ri(8)],life:0});
}
const ringLv=n=>{let m=2;for(const e of adj.get(n.id)||[])m=Math.max(m,e.lv);return m};
const RR=n=>n.rr||(()=>{let m=1;for(const e of adj.get(n.id)||[])m=Math.max(m,e.lv);return m===3?30:m===2?24:20})();
/* Kreisel-Fläche: Mittellinie RR, Fahrbahn-Aussenrand RR+HW, dazu Gehweg RING_SW. Alle Systeme (Häuser, Markt, Blockrand, Felder) fragen RFOOT ab. */
const RING_SW=11,RFOOT=n=>RR(n)+HW[ringLv(n)]+RING_SW;
const trimAt=(n,e)=>n.k==='R'?RR(n)+2:n.k==='L'?Math.min(14,e.len/3):Math.min(9,e.len/3);
function edgeAng(n,e){const s=e.a===n.id?Math.min(14,e.len/2):e.len-Math.min(14,e.len/2),r=at(e.pts,e.cum,s);return Math.atan2(r[1]-n.y,r[0]-n.x)}
function lightState(n,e){const g=n.grp&&n.grp.get(e.id)||0,ph=n.ph||0;return g!==ph?0:n.yel>0?1:2}
function legEnd(c){const L=c.legs[c.li],e=EM.get(L.e),last=c.li===c.legs.length-1;if(last)return L.p1;const n=NM.get(L.dir>0?e.b:e.a);return adj.get(n.id).length>=3||n.k==='R'?L.p1-trimAt(n,e):L.p1}
function xShutNear(N){const e=EM.get(N.e);if(!e||!e.xs||!e.xs.length)return false;const ls=legStart(N);for(const x of e.xs){if(!x.shut||x.lv>=3)continue;const sN=N.dir>0?x.s:e.len-x.s;if(sN-HW[3]-7<ls+.5&&sN+HW[3]+7>ls)return true}return false}
function legStart(L){const e=EM.get(L.e),n=NM.get(L.dir>0?e.a:e.b);return n&&(adj.get(n.id).length>=3||n.k==='R')?Math.max(L.p0,trimAt(n,e)):L.p0}
function snapCars(){for(const c of cars){const L=c.legs[c.li],e=EM.get(L.e);if(!e){c.snap=null;continue}const sAbs=L.dir>0?c.p:e.len-c.p,r=at(e.pts,e.cum,sAbs);c.snap={x:r[0],y:r[1],tx:r[2]*L.dir,ty:r[3]*L.dir}}}
function remapSplits(){
  for(const c of cars){const L=c.legs[c.li];if(EM.get(L.e)&&c.legs.every(K=>EM.get(K.e)))continue;
    if(!c.snap||!c.dst.acc){c.dead=true;continue}
    const q=nearEdge(c.snap.x,c.snap.y,4);if(!q){c.dead=true;continue}
    const r=at(q.e.pts,q.e.cum,q.s),dir=(r[2]*c.snap.tx+r[3]*c.snap.ty)>=0?1:-1;
    const legs=plan({e:q.e.id,s:q.s,dir},{e:c.dst.acc.e,s:c.dst.acc.s});
    if(legs){c.legs=legs;c.li=0;c.p=legs[0].p0}else c.dead=true}
  cars=cars.filter(c=>{if(c.dead){carLost(c);poof(c.dx,c.dy,0);return false}return true});
}
function rerouteAll(){
  for(const c of cars){const L=c.legs[c.li],e=L&&EM.get(L.e);if(!e||!c.dst.acc||!EM.get(c.dst.acc.e)){c.dead=true;continue}
    const s=L.dir>0?c.p:e.len-c.p,legs=plan({e:e.id,s,dir:L.dir},{e:c.dst.acc.e,s:c.dst.acc.s});
    if(legs){c.legs=legs;c.li=0;c.p=legs[0].p0}else c.dead=true}
  cars=cars.filter(c=>{if(c.dead){carLost(c);poof(c.dx,c.dy,0);return false}return true});
}
function stepCars(dt){
  const poL=dnLv('PO'),sir=poL>=4&&window.ANIM&&ANIM.sirens&&ANIM.sirens.length?ANIM.sirens:null; // Polizei: St.3 Kreuzungen schneller, St.4-5 weniger Stau, Einsatzfahrzeuge mit Sirene haben freie Fahrt
  for(const n of nodes)if(n.k==='L'){n.t=(n.t||0)+dt;n.dem=[0,0]}
  for(const c of cars){if(c.rb)continue;const L=c.legs[c.li],e=EM.get(L.e);if(!e||c.li===c.legs.length-1)continue;const n=NM.get(L.dir>0?e.b:e.a);if(!n||n.k!=='L'||!n.grp)continue;if(L.p1-c.p<80)n.dem[n.grp.get(e.id)||0]++}
  /* Bedarfsampel: Grün bleibt, solange nur eine Richtung Verkehr hat; Wechsel nach min. 2.5 s, spätestens nach 8 s */
  for(const n of nodes){if(n.k!=='L')continue;n.ph=n.ph||0;n.gt=(n.gt||0)+dt;
    if(n.yel>0){n.yel=Math.min(n.yel,.4);n.yel-=dt;if(n.yel<=0){n.yel=0;n.ph=1-n.ph;n.gt=0}continue}
    const mine=n.dem[n.ph],other=n.dem[1-n.ph];
    if(other>0&&(n.gt>=8&&mine>0||mine===0))n.yel=.4}
  const buckets=new Map;
  for(const c of cars){const L=c.legs[c.li],k=L.e*8+(L.dir>0?0:4)+c.lane;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(c)}
  for(const arr of buckets.values())arr.sort((a,b)=>b.p-a.p);
  const ahead=new Map;for(const arr of buckets.values())for(let k=1;k<arr.length;k++)ahead.set(arr[k],arr[k-1]);
  const done=[];
  for(const c of cars){
    c.time+=dt;c.age+=dt;
    const L=c.legs[c.li],e=EM.get(L.e);if(!e||!c.legs.every(K=>EM.get(K.e))){c.dead=true;continue}
    const v=SPEED[e.lv]*(c.kind==='tractor'?.72:c.kind==='truck'||c.kind==='bus'?.85:c.v==='velo'?.6:1)*snowSlow(e);
    const A=ahead.get(c),lim=A&&A.legs[A.li]===L?Infinity:A?A.p-gapOf(A):Infinity;
    const lim2=A?A.p-gapOf(A):Infinity;
    if(c.tn&&(c.tn.li!==c.li||c.p>=c.tn.pe))c.tn=null;
    if(c.rb){const rb=c.rb,step=Math.max(v,90)*dt/rb.r;
      if(rb.rem>0){rb.th-=step;rb.rem-=step;continue}
      {const n=rb.n,th=rb.th,ps=legStart(L);try{c.tn=mkTurn([n.x+Math.cos(th)*rb.r,n.y+Math.sin(th)*rb.r,Math.sin(th),-Math.cos(th)],L,ps,c.lane,c.li)}catch(_){c.tn=null}
      c.rb=null;c.p=ps;continue}}
    let want=c.p+v*dt;const end=legEnd(c);if(c.xw){c.xw=false;c.red=false}
    if(sir&&!c.rb)for(const q of sir){const ux=c.dx-q.x,uy=c.dy-q.y,fw=ux*Math.cos(q.a)+uy*Math.sin(q.a),sd=Math.abs(-ux*Math.sin(q.a)+uy*Math.cos(q.a));if(fw<4||fw>46||sd>9)continue;want=c.p;c.red=true;c.xw=true;break}
    {const BK=window.ANIM&&ANIM.blocks;if(BK&&BK.length&&!c.rb){const ax=c.dx+Math.cos(c.da)*16,ay=c.dy+Math.sin(c.da)*16;for(const b of BK)if(hyp(ax-b.x,ay-b.y)<b.r){want=c.p;c.red=true;c.xw=true;break}}}
    if(end-c.p<40&&c.wait>.5&&c.li+1<c.legs.length){const nn=NM.get(L.dir>0?e.b:e.a);if(nn&&!nn.k)(nn.ap||(nn.ap={}))[e.id]=now}
    if(e.xs&&e.xs.length)for(const x of e.xs){if(!x.shut||x.lv>=3)continue;const pc=(L.dir>0?x.s:e.len-x.s)-HW[3]-7;if(c.p<=pc+.5&&want>pc&&pc<end){want=Math.max(c.p,pc);c.red=true;c.xw=true}}
    if(c.p<=legStart(L)+.5&&want>c.p&&xShutNear(L)){want=c.p;c.red=true;c.xw=true} /* Start direkt an der Schranke (z. B. Sackgasse) */
    if(c.res&&c.p>legStart(L)+8)c.res=null;
    if(want>=end&&c.li+1<c.legs.length&&xShutNear(c.legs[c.li+1])){want=Math.max(c.p,end-.01);c.red=true;c.xw=true} // Schranke direkt nach dem Knoten: vor dem Knoten halten
    if(want>=end){
      if(c.li===c.legs.length-1){if(lim2>=end){done.push(c);continue}want=Math.min(end,lim2)}
      else{
        const N=c.legs[c.li+1],ne=EM.get(N.e),node=NM.get(L.dir>0?e.b:e.a),big=adj.get(node.id).length>=3;
        const lanes=LANE[ne.lv].length;let lane=0;
        if(lanes>1)lane=laneFree(N.e,N.dir,0,legStart(N),gapOf(c)+6)?0:1;
        if(node.k==='R'){if(lim2>=end-.5){
          const r=RR(node)*.72,thIn=edgeAng(node,e),thOut=edgeAng(node,ne);
          const ringE=!cars.some(o=>o.rb&&o.rb.n===node);let ok=laneFree(N.e,N.dir,lane,legStart(N),gapOf(c)+2);
          if(ok&&!ringE)for(const o of cars){if(!o.rb||o.rb.n!==node)continue;const up=((o.rb.th-thIn)%(2*Math.PI)+2*Math.PI)%(2*Math.PI),dn=((thIn-o.rb.th)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);if(up*r<10||dn*r<4){ok=false;break}}
          if(ok){let rem=((thIn-thOut)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);if(rem<.4)rem+=2*Math.PI;
            c.rb={n:node,th:thIn,rem,r};c.li++;c.lane=lane;c.p=legStart(N);c.wait=0;c.red=false;continue}}
          want=Math.min(end,lim2);
        }else{
        const light=node.k==='L',myG=light&&node.grp?(node.grp.get(e.id)||0):0,green=!light||lightState(node,e)===2||!(node.by||[]).some(x=>!x.dead&&x.res===node&&x!==c);
        const ncap=light?6:adj.get(node.id).some(x=>x.lv===3)?2:1,held=(node.by||[]).filter(x=>x!==c&&!x.dead&&x.res===node);node.by=held;
        const gk=light?'g'+(node.grp&&node.grp.get(e.id)||0)+e.id:'u',hw0=(light?.3:[0,.45,.35,.28][Math.max(...adj.get(node.id).map(x=>x.lv))])*[1,1,1,.75,.65,.55][poL];if(!node.lastIn)node.lastIn={};
        let nAp=0;if(!light&&node.ap)for(const k in node.ap)if(now-node.ap[k]<.3)nAp++;const hw=hw0*(1+.35*Math.max(0,nAp-1)); // ungeregelt: Andrang aus mehreren Richtungen bremst (Rechts-vor-links)
        const free=green&&laneFree(N.e,N.dir,lane,legStart(N),gapOf(c)+2)&&(!big||held.length<ncap&&now-(node.lastIn[gk]||-9)>=hw);
        c.red=light&&!green;
        if(free&&lim2>=end-.5){if(c.res){c.res=null}const ps=legStart(N);if(big)try{c.tn=turnOf(c,L,end,N,ps,lane)}catch(_){c.tn=null}c.li++;c.lane=lane;c.p=ps;c.wait=0;c.red=false;if(big){node.by.push(c);c.res=node;c.lg=myG;node.lastIn[gk]=now}continue}
        want=Math.min(end,lim2);}
        want=Math.min(end,lim2);
      }
    }else want=Math.min(want,lim2);
    if(want<=c.p+.01){c.wait+=dt;if(c.red&&c.xw)c.wait=Math.min(c.wait,6);if(c.wait>14){c.dead=true;c.res=null;poof(c.dx,c.dy,0)}}else{c.wait=Math.max(0,c.wait-dt*2);c.p=want}
  }
  for(const c of done){c.dead=true;c.done=1;arrive(c);c.res=null}
  cars=cars.filter(c=>{if(c.dead)carLost(c);return !c.dead});
  for(const e of edges){let w=0;for(const c of cars){const L=c.legs[c.li];if(L.e===e.id&&c.wait>.5)w++}e.jam+=(Math.min(1,w/Math.max(1,e.len/18))-e.jam)*Math.min(1,dt*.5)}
}
function poseAt(L,p,lane){const e=EM.get(L.e);const s=L.dir>0?p:e.len-p,r=at(e.pts,e.cum,s),tx=r[2]*L.dir,ty=r[3]*L.dir,off=LANE[e.lv][Math.min(lane,LANE[e.lv].length-1)];return[r[0]-ty*off,r[1]+tx*off,tx,ty]}
function mkTurn(A,N,ps,lane,li){ // Abbiegekurve nur als Darstellung: über die ersten D px der neuen Kante gelegt, Simulation fährt normal weiter
  const pe0=poseAt(N,ps,lane),d=hyp(pe0[0]-A[0],pe0[1]-A[1]);if(d<1.5)return null;const D=Math.min(2*d+8,(N.p1-ps)*.6);if(D<4)return null;
  const B=poseAt(N,ps+D,lane),dd=hyp(B[0]-A[0],B[1]-A[1]),k=dd*.4;
  return{P:[A[0],A[1],A[0]+A[2]*k,A[1]+A[3]*k,B[0]-B[2]*k,B[1]-B[3]*k,B[0],B[1]],ps,pe:ps+D,li}}
function turnOf(c,L,pe,N,ps,lane){return mkTurn(poseAt(L,pe,c.lane),N,ps,lane,c.li+1)}
function bez3(P,t){const u=1-t,a=u*u*u,b=3*u*u*t,cc=3*u*t*t,d=t*t*t;
  return[a*P[0]+b*P[2]+cc*P[4]+d*P[6],a*P[1]+b*P[3]+cc*P[5]+d*P[7],3*u*u*(P[2]-P[0])+6*u*t*(P[4]-P[2])+3*t*t*(P[6]-P[4]),3*u*u*(P[3]-P[1])+6*u*t*(P[5]-P[3])+3*t*t*(P[7]-P[5])]}
function placeCar(c,snap){
  if(c.rb){const n=c.rb.n,x=n.x+Math.cos(c.rb.th)*c.rb.r,y=n.y+Math.sin(c.rb.th)*c.rb.r,a=c.rb.th-Math.PI/2;
    c.dx+=(x-c.dx)*.35;c.dy+=(y-c.dy)*.35;let da=a-c.da;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;c.da+=da*.3;return}
  if(c.tn){const q=bez3(c.tn.P,clamp((c.p-c.tn.ps)/(c.tn.pe-c.tn.ps),0,1)),a=Math.atan2(q[3],q[2]);if(snap){c.dx=q[0];c.dy=q[1];c.da=a;return}
    c.dx+=(q[0]-c.dx)*.5;c.dy+=(q[1]-c.dy)*.5;let da=a-c.da;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;c.da+=da*.35;return}
  const L=c.legs[c.li],e=EM.get(L.e);if(!e)return;
  const s=L.dir>0?c.p:e.len-c.p,r=at(e.pts,e.cum,s),tx=r[2]*L.dir,ty=r[3]*L.dir,off=LANE[e.lv][Math.min(c.lane,LANE[e.lv].length-1)];
  const x=r[0]-ty*off,y=r[1]+tx*off,a=Math.atan2(ty,tx);
  if(snap){c.dx=x;c.dy=y;c.da=a;return}
  const k=Math.min(1,.2*60*(1/60));c.dx+=(x-c.dx)*.25;c.dy+=(y-c.dy)*.25;
  let da=a-c.da;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;c.da+=da*.25;
}

