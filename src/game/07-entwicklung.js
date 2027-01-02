/* ================= Entwicklung ================= */
const HH_POP=[90,200,380],popOf=b=>b.t==='HH'?HH_POP[Math.min(2,Math.max(0,(b.lv||1)-1))]:b.t==='R'?Math.round(POP[b.lv]*(b.lv>=2?dnFam():1)):b.t==='X'?(b.pop||100)*(b.poly?[0,1,1.7,2.4][b.lv]:b.lv>1?2:1):0;
function popTotal(){let p=0;for(const b of blds)if(!isSite(b))p+=popOf(b);return p}
function boxOf(b){const [w,d]=sz(b);return{x:b.x,y:b.y,w,d,rot:b.a+Math.PI/2}}
function boxHit(A1,B1,m){
  const ax=[[Math.cos(A1.rot),Math.sin(A1.rot)],[-Math.sin(A1.rot),Math.cos(A1.rot)],[Math.cos(B1.rot),Math.sin(B1.rot)],[-Math.sin(B1.rot),Math.cos(B1.rot)]];
  const dx=B1.x-A1.x,dy=B1.y-A1.y;
  const pr=(R,u)=>Math.abs(Math.cos(R.rot)*u[0]+Math.sin(R.rot)*u[1])*R.w/2+Math.abs(-Math.sin(R.rot)*u[0]+Math.cos(R.rot)*u[1])*R.d/2;
  for(const u of ax)if(Math.abs(dx*u[0]+dy*u[1])>=pr(A1,u)+pr(B1,u)+m)return false;return true}
function corners(R){const c=Math.cos(R.rot),s=Math.sin(R.rot),o=[];for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1],[0,0]])o.push([R.x+u*R.w/2*c-v*R.d/2*s,R.y+u*R.w/2*s+v*R.d/2*c]);return o}
function famAt(x,y){const m=byId(G.market);if(!m)return 4;const d=hyp(x-m.x,y-m.y);if(d<140)return 0;return x<m.x?(y<m.y?1:3):(y<m.y?2:4)}
/* Liegt die Strasse e (mit Halbbreite lim) irgendwo in der gedrehten Box? Bisher wurden nur die Ecken geprüft: grosse Plätze wuchsen über Strassen */
function roadInBox(e,Bx,lim){const c=Math.cos(Bx.rot),s=Math.sin(Bx.rot),hw=Bx.w/2+lim,hd=Bx.d/2+lim,R=hyp(hw,hd);
  for(let k=1;k<e.pts.length;k++){const [ax,ay]=e.pts[k-1],[bx,by]=e.pts[k];if(Math.min(ax,bx)>Bx.x+R||Math.max(ax,bx)<Bx.x-R||Math.min(ay,by)>Bx.y+R||Math.max(ay,by)<Bx.y-R)continue;
    const L=hyp(bx-ax,by-ay),n=Math.max(1,Math.ceil(L/4));for(let j=0;j<=n;j++){const dx=ax+(bx-ax)*j/n-Bx.x,dy=ay+(by-ay)*j/n-Bx.y;if(Math.abs(dx*c+dy*s)<hw&&Math.abs(-dx*s+dy*c)<hd)return true}}
  return false}
let fbSkipFields=false; // Felder weichen aus (fieldsFix), darum beim Ausbau von Sondergebäuden nicht als Hindernis zählen
function fitsBox(Bx,self){
  if(typeof feHit==='function'&&feHit(Bx))return false; // Festplatz (13h-feste.js)
  const mk=byId(G.market),core=mk&&hyp(mk.x-Bx.x,mk.y-Bx.y)<170,gap=core?0:2.5,r=hyp(Bx.w,Bx.d)/2;
  if(Bx.x<r+6||Bx.y<r+6||Bx.x>WW-r-6||Bx.y>HH-r-6)return false;
  const cs=corners(Bx);
  if(self&&self.t==='D'){if(isWater(Bx.x,Bx.y,2))return false;for(const [px,py] of cs)if(isRock(px,py,3))return false}else // Anlegestelle steht am Ufer: Ecken dürfen ins Wasser ragen
  for(const [px,py] of cs)if(isWater(px,py,2)||isRock(px,py,3))return false;
  for(const b of blds){if(b===self)continue;if(b.kh&&polyBoxHit(b.kh,Bx,gap))return false;const o=boxOf(b);if(hyp(o.x-Bx.x,o.y-Bx.y)>r+hyp(o.w,o.d)/2+gap)continue;if(b.poly){if(polyBoxHit(b.poly,Bx,gap))return false;continue}if(boxHit(Bx,o,gap))return false}
  for(const e of edges){const lim=self&&self.t==='D'?-14:HW[e.lv]+(e.lv>=2?(swRG===null?SWGAP-1:swRG):1);if(roadInBox(e,Bx,lim))return false} // Anlegestelle darf an der Strasse enden, aber nicht auf der Fahrbahn stehen
  if(rails)for(const [px,py] of cs)if(nearestOn(rails.pts,rails.cum,px,py).d<11)return false;
  for(const n of nodes)if(n.k==='R'&&hyp(n.x-Bx.x,n.y-Bx.y)<r+RFOOT(n)+40){const R=RFOOT(n)+1;for(const [px,py] of cs)if(hyp(px-n.x,py-n.y)<R)return false;if(hyp(Bx.x-n.x,Bx.y-n.y)<R+4)return false}
  if(!fbSkipFields)for(const f of fields)if(hyp(f.x-Bx.x,f.y-Bx.y)<Math.max(f.w,f.h)*.5+r*.8)return false;
  if(!self||self.t!=='M'){const rp=mktReservePoly();if(rp&&hyp(Bx.x-rp[0][0],Bx.y-rp[0][1])<r+160&&polyBoxHit(rp,Bx,0))return false}
  if(!self||(self.t!=='M'&&self.t!=='S'))for(const rb of reserves())if(hyp(rb.x-Bx.x,rb.y-Bx.y)<r+hyp(rb.w,rb.d)/2&&boxHit(Bx,rb,0))return false;
  return true;
}
function fits(x,y,r,self){
  const mk=byId(G.market),gap=mk&&hyp(mk.x-x,mk.y-y)<130?1.5:4;
  if(x<r+6||y<r+6||x>WW-r-6||y>HH-r-6)return false;
  if(isWater(x,y,r)||isRock(x,y,r))return false;
  for(const b of blds)if(b!==self&&b.kh&&(pip(b.kh,x,y)||b.kh.some(p=>hyp(p[0]-x,p[1]-y)<r+gap)))return false;
  for(const b of blds)if(b!==self&&hyp(b.x-x,b.y-y)<r+rad(b)+gap&&(!b.poly||pip(b.poly,x,y)||b.poly.some(p=>hyp(p[0]-x,p[1]-y)<r+gap)))return false;
  for(const e of edges)if(nearestOn(e.pts,e.cum,x,y).d<HW[e.lv]+r-1)return false;
  if(rails&&nearestOn(rails.pts,rails.cum,x,y).d<12+r)return false;
  for(const f of fields)if(hyp(f.x-x,f.y-y)<Math.max(f.w,f.h)*.5+r)return false;
  return true;
}
function lot(e,s,side,r,extra=0){const p=at(e.pts,e.cum,s),off=HW[e.lv]+(e.lv>=2?SWGAP:2)+r+extra;return[p[0]-p[3]*off*side,p[1]+p[2]*off*side,p[0],p[1]]}
function hubEdges(){return edges.filter(e=>hub.has(compOf.get(e.a)))}
function findLot(t,HE,mkt){let bestL=null;
  for(let k=0;k<200;k++){const e=HE[ri(HE.length)];if(e.len<30)continue;const s=rnd(12,e.len-12),side=Math.random()<.5?1:-1,seed=Math.random()*1e4|0,r=rad({t,lv:1,seed});
    if(t==='T'&&e.lv<3)continue;const [bw,bd]=sz({t,lv:1,seed}),[x,y,ax,ay]=lot(e,s,side,bd/2,HW[3]+7-HW[e.lv]-(e.lv>=2?SWGAP:2)),dd=hyp(x-mkt.x,y-mkt.y);if(dd>(t==='T'?400:t==='SA'?400+msFail*30:t==='E'||t==='G'||t==='P'?260:t==='FW'||t==='PO'||t==='KH'?250+(G.dnFail||0)*35:t==='Z'?300+msFail*25:t==='MK'?320+msFail*30:t==='FP'?480+msFail*40:t==='A'?220+msFail*25:t==='K'?170+msFail*25:170)||(t==='SA'&&dd<140)||!fitsBox({x,y,w:bw,d:bd,rot:Math.atan2(ay-y,ax-x)+Math.PI/2}))continue;
    const sc=t==='SA'?dd+8*Math.min(14,treesNear({x,y})):-dd; // Sägewerk: am Rand, nahe am Wald
    if(!bestL||sc>bestL.sc)bestL={x,y,ax,ay,seed,r,dd,sc}}
  return bestL}
/* Wasser hinter dem Haus: Wasserlinie liegt bei Hausmitte + Tiefe/2 + WH_SHORE (so lang ist der Steg in ART.waterHouse), direkt hinter dem Haus noch Land */
const WH_KINDS=['F','S','V','B','P','G'],WH_SHORE=22;
function wasserHinten(x,y,ax,ay,d){const L=hyp(x-ax,y-ay)||1,ux=(x-ax)/L,uy=(y-ay)/L;
  for(const s of[d/2+5,d/2+12])if(isWater(x+ux*s,y+uy*s,2))return false;
  return isWater(x+ux*(d/2+WH_SHORE+3),y+uy*(d/2+WH_SHORE+3),0)&&isWater(x+ux*(d/2+WH_SHORE+3)-uy*6,y+uy*(d/2+WH_SHORE+3)+ux*6,0)&&isWater(x+ux*(d/2+WH_SHORE+3)+uy*6,y+uy*(d/2+WH_SHORE+3)-ux*6,0)}
function waterLots(HE,mkt,R){const out=[];if(!A||!A.waterHouse)return out;
  for(let j=0;j<260&&out.length<3;j++){const e=HE[ri(HE.length)];if(e.len<24)continue;const s=rnd(10,e.len-10),side=Math.random()<.5?1:-1,kind=WH_KINDS[ri(WH_KINDS.length)],seed=Math.random()*1e4|0;
    const [bw,bd]=sz({t:'R',wh:kind,lv:1,seed}),p=at(e.pts,e.cum,s),ux=-p[3]*side,uy=p[2]*side,minOff=HW[e.lv]+(e.lv>=2?SWGAP:2)+bd/2;
    // vom Strassenrand Richtung Wasser suchen, das Haus steht WH_SHORE vor dem Ufer (höchstens 45 px von der Strasse abgesetzt)
    let D=0;for(let t=minOff+bd/2+WH_SHORE-2;t<minOff+bd/2+WH_SHORE+45;t+=2)if(isWater(p[0]+ux*t,p[1]+uy*t,0)){D=t;break}
    if(!D)continue;const off=D-bd/2-WH_SHORE,x=p[0]+ux*off,y=p[1]+uy*off,ax=p[0],ay=p[1],dd=hyp(x-mkt.x,y-mkt.y);if(off<minOff-1||dd>R||!wasserHinten(x,y,ax,ay,bd))continue;
    if(!fitsBox({x,y,w:bw,d:bd,rot:Math.atan2(ay-y,ax-x)+Math.PI/2}))continue;
    // nicht Wand an Wand mit dem nächsten Wasserhaus
    if(blds.some(o=>o.wh&&hyp(o.x-x,o.y-y)<bw+34))continue;
    out.push([[x,y,ax,ay,seed,0,kind],(1-dd/R)**2+.3])}
  return out}
function develop(){
  const fs=farms(),lf=fs.filter(linked).length,pop=popTotal();
  G.farmT++;
  const HE=hubEdges();
  const mkt=byId(G.market);
  if(mkt&&HE.length){
    const cv=byId(G.civic),R=[160,280,420,540,660][clamp((cv&&cv.lv)||1,1,5)-1]+Math.min(100,pop*.25); // Bauradius um den Markt hängt an der Gemeindehaus-Stufe (Philipp 18.12.), Einwohner geben noch bis +100
    const cnt=t=>blds.filter(b=>b.t===t).length,nR=cnt('R'),nC=cnt('C'),nI=cnt('I');
    const st=byId(G.station),tries0=msCap()&&Math.random()>1/3?0:(pop>120?2:1)+(st&&st.lv>=2?1:0),tries=tries0+(Math.random()<dnGrow()*tries0?1:0); // Krankenhaus: mehr Versuche, neue Häuser zu bauen
    for(let k=0;k<tries;k++){
      let lvT=1,t='R';if(dnLv('FW')>=3&&pop>=500&&cnt('HH')<Math.min(6,Math.floor((pop-500)/300)+1)&&Math.random()<.4){t='HH';lvT=pop>=1400&&Math.random()<.6?3:pop>=800&&Math.random()<.7?2:1} // Drehleiter (Feuerwehr St.3): Hochhäuser im Zentrum, höhere Türme brauchen mehr Einwohner
      else if(pop>=50&&nC<nR/5)t='C';else if(pop>=110&&nI<nR/7)t='I';else if(G.station&&cnt('B')<nR/6)t='B';
      const cand=[];
      for(let j=0;j<40;j++){const e=HE[ri(HE.length)];if(e.len<20)continue;const s=rnd(8,e.len-8),side=Math.random()<.5?1:-1;
        const seed=Math.random()*1e4|0,[bw,bd]=sz({t,lv:lvT,seed}),p0=at(e.pts,e.cum,s),dm=hyp(p0[0]-mkt.x,p0[1]-mkt.y),back=t==='R'&&dm<200&&Math.random()<.45?bd+(dm<170?0:4):0;
        const [x,y,ax,ay]=lot(e,s,side,bd/2+(t==='HH'?6:0),back),d=hyp(x-mkt.x,y-mkt.y);if(d>(t==='HH'?380:R))continue;
        const bx={x,y,w:bw+(t==='HH'?12:0),d:bd+(t==='HH'?12:0),rot:Math.atan2(ay-y,ax-x)+Math.PI/2};if(t==='HH'&&(rails&&[[-1,-1],[1,-1],[1,1],[-1,1]].some(([i,j])=>nearestOn(rails.pts,rails.cum,x+i*bw*.6,y+j*bd*.6).d<26)))continue;if(!fitsBox(bx))continue;
        if(back){let touch=false;for(const o of blds)if(hyp(o.x-x,o.y-y)<bd+hyp(...sz(o))/2+2){touch=true;break}if(!touch)continue}let w=t==='I'?Math.max(.2,d/R):t==='C'||t==='B'||t==='HH'?(1-d/R)**4+.02:(1-d/R)**2+.05;w*=1-e.jam*.7;if(trees.some(tr=>hyp(tr.x-x,tr.y-y)<50))w*=1.5;
        if(back)w*=1.3;cand.push([[x,y,ax,ay,seed,back],w])}
      // Häuser am Wasser (Philipp 1.1.2027): nur neue Wohnhäuser, Wasser gleich hinter dem Haus (Gartenseite)
      const wc=t==='R'?waterLots(HE,mkt,R):[];
      G.noLot=cand.length||wc.length?0:(G.noLot||0)+1;
      const c=wc.length&&Math.random()<.7?pickW(wc):pickW(cand);if(!c||Math.random()>.3)continue; // seltener als früher (Philipp 17.12.: Häuser nicht so schnell)
      if(sitesActive()>=maxSites())continue;
      if(t==='R'){if(G.res.food<FOOD_R){G.short.food=now;continue}G.res.food-=FOOD_R}
      const b=mkB(t,c[0],c[1]);b.lv=lvT;b.seed=c[4];b.back=c[5]||0;if(c[6])b.wh=c[6];b.fam=famAt(c[0],c[1]);b.a=Math.atan2(c[3]-c[1],c[2]-c[0]);b.cons={need:t==='R'?1:t==='HH'?4:2,sent:0,got:0,t0:now};blds.push(b);snd('baustelle',{x:b.x,y:b.y});clearTrees(b.x,b.y,rad(b)+4);poof(b.x,b.y,0);netDirty=true;
    }
  }
  if(mkt&&HE.length){const want=[].concat(G.station?[['G',280,'Ein Park ist entstanden.'],['T',320,'An der Hauptstrasse steht jetzt eine Tankstelle.'],['P',450,'Die Stadt baut ein Parkhaus.']]:[]);
    for(const [t,need,msg] of want){if(pop<need||blds.some(b=>b.t===t))continue;
      const L=findLot(t,HE,mkt);
      if(L){const b=mkB(t,L.x,L.y);b.seed=L.seed;b.a=Math.atan2(L.ay-L.y,L.ax-L.x);blds.push(b);clearTrees(L.x,L.y,L.r+4);poof(L.x,L.y,1);snd('gebaeude',{typ:t,x:L.x,y:L.y});toast(msg);netDirty=true;break}}}
  if(mkt&&pop>=60)for(const f of farms()){let n=0;for(const o of blds)if('RCIBX'.includes(o.t)&&hyp(o.x-f.x,o.y-f.y)<105)n++;
    if(n>=5&&now-(f.spT||-999)>90){f.spT=now;const nf=hofUmzug(f);if(!nf)continue; // ohne Platz für einen neuen Hof bleibt der Hof (Philipp 25.12.)
      const have=new Set(blds.filter(o=>o.sub).map(o=>o.sub));const sub=pop>=250&&!have.has('supermarkt')?'supermarkt':!have.has('baeckerei')?'baeckerei':!have.has('metzgerei')?'metzgerei':['baeckerei','metzgerei'][ri(2)];
      f.t='C';f.lv=sub==='supermarkt'?3:2;f.sub=sub;f.fam=famAt(f.x,f.y);fields=fields.filter(x=>x.f!==f.id);cows=cows.filter(c=>c.f!==f.id);f.born=now;poof(f.x,f.y,1);snd('upgrade',{x:f.x,y:f.y});
      toast(`Der Hof ist von der Stadt umgeben und wird zur ${SUBN[sub]}. Dein Hof mit allen Ausbauten zieht an den Stadtrand.`,nf);netDirty=true;break}}
  const list=blds.filter(b=>'RCIFBX'.includes(b.t)&&linked(b));
  const sch=G.ms&&G.ms.includes('E')?blds.find(o=>o.t==='E'&&!o.cons):null,nearS=b=>!!sch&&b.t==='R';
  const rList=sch?list.filter(b=>b.t==='R'):[];
  for(let k=0;k<(sch?12:4)&&list.length;k++){
    const b=k>=8&&rList.length?rList[ri(rList.length)]:list[ri(list.length)];
    if(b.sub||b.cons||b.merging)continue;
    if(b.t==='F'||b.t==='X'&&b.poly)continue; // Höfe wachsen nur noch durch gekaufte Ausbauten (18b-hof-ausbau)
    const e=EM.get(b.acc.e),cored=mkt?hyp(b.x-mkt.x,b.y-mkt.y):999,maxL=b.t==='X'?(G.station&&e.lv===3&&cored<260?2:1):b.t==='R'&&G.station&&e.lv===3&&cored<220?4:Math.min(3,e.lv+(nearS(b)?1:0));if(b.lv>=maxL)continue; // Schule: Häuser in ihrer Nähe wachsen eine Stufe über die Strasse hinaus
    if(b.t==='R'&&b.lv===2&&mkt&&hyp(b.x-mkt.x,b.y-mkt.y)>200&&!nearS(b))continue;
    const core=mkt?clamp(1.3-hyp(b.x-mkt.x,b.y-mkt.y)/220,.15,1):.5;
    {let ch=.25*core*(b.g<.4?.3:1);if(sch&&b.t==='R')ch=Math.max(.35,ch)*1.6;if(Math.random()>ch)continue} // Schule: Familienhäuser wachsen schneller (auch am Rand)
    if(sitesActive()>=maxSites())continue;
    b.lv++;const okU=!!upSpot(b,!!sch&&b.t==='R');b.lv--;if(okU){b.cons={up:true,need:b.lv,sent:0,got:0,t0:now};snd('klick')}
  }
  if(mkt&&pop>=20){const nHF=blds.filter(b=>b.t==='HF').length,maxHF=Math.min(3,1+Math.floor(pop/100));
    if(nHF<maxHF&&blds.filter(b=>b.t==='HF').every(linked))placeWoodcutter(mkt,nHF===0);}
  mktEnsure();mktRegrow();khTick();rocksFix();
  if(mkt&&!mkt.poly&&!mkt.cons&&mkt.lv>=2&&now-(mkt._rc||-99)>5){mkt._rc=now;const B=boxOf(mkt);if(edges.some(e=>e.id!==(mkt.acc&&mkt.acc.e)&&roadInBox(e,B,HW[e.lv]-2))){const nb=mktBox(mkt,mkt.lv);if(nb&&fitsBox(nb,mkt)){markB(mkt);mkt.x=nb.x;mkt.y=nb.y;markB(mkt)}else{markB(mkt);mkt.lv--;markB(mkt);toast('Der Marktplatz war über eine Strasse gewachsen und ist wieder kleiner. Mit mehr Platz wächst er erneut.')}dirty=true}}
  if(mkt&&!mkt.cons){const want=G.station&&pop>=400?3:pop>=120&&blds.some(b=>b.sub)?2:1;if(mkt.lv<want)growMarket(mkt)}
  if(A&&A.blockPoly)brSplit();
  if(mkt&&pop>=160&&G.ms&&G.ms.includes('A3')&&(A&&A.blockPoly?brTick(mkt,pop):Math.random()<(G.station?.35:.2)&&sitesActive()<maxSites()&&tryMerge(mkt)));
  supplySites();
  msTick(pop,lf,HE,mkt);dnTick(pop);spTick(pop,HE,mkt);waTick(pop,HE,mkt);pkTick(pop,HE,mkt);mkTick();bwTick(pop);forestTick();if(G.res.wood>woodCap())G.res.wood=woodCap();
}
/* Nachbarhäuser im Zentrum verschmelzen zu einem Stadtblock */
/* Platz für einen Ausbau (b.lv schon erhöht): erst normal, dann tiefer, dann ±12 px entlang der Strasse; mit Schule darf ein angrenzendes kleines Haus übernommen werden */
function upSpot(b,eat){const e=b.acc&&EM.get(b.acc.e);if(!e)return null;const [bw,bd]=sz(b),r=bd/2,q=nearestOn(e.pts,e.cum,b.x,b.y),base=HW[e.lv]+(e.lv>=2?SWGAP:2)+r+(b.back?Math.max(0,q.d-HW[e.lv]-(e.lv>=2?SWGAP:2)-r):0);
  const p0=at(e.pts,e.cum,q.s),side=Math.sign((b.x-p0[0])*-p0[3]+(b.y-p0[1])*p0[2])||1;
  const spot=(ds,db)=>{const p=at(e.pts,e.cum,clamp(q.s+ds,0,e.len)),off=base+db;return{x:p[0]-p[3]*off*side,y:p[1]+p[2]*off*side}};
  const box=o=>({x:o.x,y:o.y,w:bw,d:bd,rot:b.a+Math.PI/2});
  for(const [ds,db] of [[0,0],[0,10],[0,20],[12,0],[-12,0],[12,10],[-12,10]]){const o=spot(ds,db);if(fitsBox(box(o),b))return o}
  if(!eat)return null;const o=spot(0,0),B=box(o),vic=blds.filter(x=>x!==b&&x.t==='R'&&!x.wh&&x.lv===1&&!x.cons&&!x.merging&&!x.sub&&hyp(x.x-o.x,x.y-o.y)<hyp(bw,bd)&&boxHit(B,boxOf(x),1));
  if(!vic.length||vic.length>2)return null;const keep=blds;blds=blds.filter(x=>!vic.includes(x));let ok=false;try{ok=fitsBox(B,b)}finally{blds=keep}return ok?{x:o.x,y:o.y,eat:vic.map(v=>v.id)}:null}
function tryMerge(mkt){
  const cand=blds.filter(b=>b.t==='R'&&!b.cons&&!b.merging&&b.acc&&hyp(b.x-mkt.x,b.y-mkt.y)<240);if(!cand.length)return 'nocand';
  const b=cand[ri(cand.length)],e=EM.get(b.acc.e);if(!e||e.lv<2)return 'lv';
  const info=o=>{const q=nearestOn(e.pts,e.cum,o.x,o.y),p=at(e.pts,e.cum,q.s),side=Math.sign((o.x-p[0])*-p[3]+(o.y-p[1])*p[2])||1,[w,d]=sz(o);return{o,s:q.s,side,w,d,dist:q.d}};
  const me=info(b);const row=blds.filter(o=>o!==b&&o.t==='R'&&!o.cons&&!o.merging&&o.acc&&o.acc.e===e.id&&!o.back).map(info).filter(i=>i.side===me.side&&Math.abs(i.dist-me.dist)<26);
  row.push(me);row.sort((x,y)=>x.s-y.s);const k=row.indexOf(me);
  // zusammenhängende Kette um b (höchstens 3)
  let lo=k,hi=k;const touch=(a,c)=>c.s-a.s<(a.w+c.w)/2+20;
  while(hi-lo<2){if(hi+1<row.length&&touch(row[hi],row[hi+1]))hi++;else if(lo>0&&touch(row[lo-1],row[lo]))lo--;else break}
  if(hi===lo)return 'single'+row.length;const grp=row.slice(lo,hi+1);
  const s0=grp[0].s-grp[0].w/2,s1=grp[grp.length-1].s+grp[grp.length-1].w/2;if(s0<10||s1>e.len-10)return 'end';
  const W=Math.min(150,s1-s0-2),sm=(s0+s1)/2,p=at(e.pts,e.cum,sm),side=me.side,md=Math.max(...grp.map(i=>i.d));
  const ids=new Set(grp.map(i=>i.o.id)),keep=blds;blds=blds.filter(o=>!ids.has(o.id));let ok=false,x,y,rot,D;
  for(const dd of [md+2,md,Math.min(...grp.map(i=>i.d)),26]){D=clamp(dd,24,46);const off=HW[e.lv]+(e.lv>=2?SWGAP:2)+D/2;x=p[0]-p[3]*off*side;y=p[1]+p[2]*off*side;rot=Math.atan2(p[1]-y,p[0]-x)+Math.PI/2;
    if(fitsBox({x,y,w:W,d:D,rot})){ok=true;break}if(fitsBox({x,y,w:W-6,d:D,rot})){ok=true;break}}
  blds=keep;if(!ok)return 'fit';
  const pop=grp.reduce((a,i)=>a+POP[i.o.lv],0);
  const nb=mkB('X',x,y);nb.w=W;nb.d=D;nb.a=rot-Math.PI/2;nb.fixedA=true;nb.pop=Math.max(90,Math.round(pop*1.6/10)*10);nb.fam=b.fam??famAt(x,y);nb.cons={need:3+grp.length,sent:0,got:0,t0:now,merge:[...ids]};
  for(const i of grp)i.o.merging=true;blds.push(nb);snd('baustelle',{x:nb.x,y:nb.y});netDirty=true;return 'ok'
}
/* Der Markt wächst in Stufen: Dorfmarkt, Marktplatz, Stadtplatz */
function mktBox(m,lv){
  const e=m.acc&&EM.get(m.acc.e);if(!e)return null;const [w,d]=sz({t:'M',lv,seed:m.seed}),q=nearestOn(e.pts,e.cum,m.x,m.y),p=at(e.pts,e.cum,q.s),side=Math.sign((m.x-p[0])*-p[3]+(m.y-p[1])*p[2])||1;
  const off=HW[e.lv]+(e.lv>=2?SWGAP:2)+d/2;return {x:p[0]-p[3]*off*side,y:p[1]+p[2]*off*side,w,d,rot:m.a+Math.PI/2}}
/* Reservefläche für den künftigen Stadtplatz: Häuser bauen dort nicht */
function mktReserve(){const m=byId(G.market);if(!m||m.lv>=3||!m.acc)return null;const k=m.acc.e+':'+Math.round(m.acc.s)+':'+m.lv;if(m._rk!==k){m._rk=k;m._rb=mktBox(m,3)}return m._rb}
function growMarket(m){if(m.lv>=3)return;
  if(m.poly||A&&A.plaza){// Formsuche verteilt: pro Tick ein Kandidat (~5 ms); neu nur bei Änderungen in der Nähe oder nach 120 s
    if(G.res.wood<WOOD_DEL)return; // ohne Holz keine Baustelle beginnen
    const lv=m.lv+1,R0=MKT_R[lv]+80;let gk='';for(const e of edges)if(e.pts.some(p=>Math.abs(p[0]-m.x)<R0&&Math.abs(p[1]-m.y)<R0))gk+=e.id+':'+e.lv+':'+Math.round(e.len)+',';
    gk+='|';for(const b of blds)if(b!==m&&Math.abs(b.x-m.x)<R0&&Math.abs(b.y-m.y)<R0)gk+=b.id+b.t+b.lv+(b.cons?'c':'')+(b.merging?'m':'')+',';
    let S=m._ms;
    if(!S){if(m._mk===gk&&now-m._mt<120)return;S=m._ms={k:gk,c:mktCands(m,lv),i:0,best:null}}
    if(S.k!==gk){m._ms=null;return}
    if(S.i<S.c.length){const o=mktScore(m,lv,S.c[S.i++],true);if(o&&(!S.best||o.score>S.best.score))S.best=o;return}
    m._ms=null;m._mk=gk;m._mt=now;const o=S.best;
    if(!o||o.area<MKT_A[lv]){mktNoRoom(lv,o?'erst '+Math.round(o.area/MKT_A[lv]*100)+' % der nötigen Fläche':'');return}
    const f=A.plazaFit?A.plazaFit(o.P,lv):{ok:true};if(!f.ok){mktNoRoom(lv,lv===3&&/halle/i.test(f.fehlt)?'die Markthalle braucht eine lange gerade Seite':'die Fläche ist zu schmal');return}
    if(o.soft.length>8||o.soft.some(b=>b.t==='X'||b.cons||b.merging)){mktNoRoom(lv,'zu viele Häuser im Weg');return}
    for(const b of o.soft)b.merging=true;m.npoly={P:o.P,cx:o.cx,cy:o.cy,pr:o.pr};
    m.cons={up:true,need:m.lv===1?4:6,sent:0,got:0,t0:now,merge:o.soft.map(b=>b.id),mk:1};snd('baustelle',{x:m.x,y:m.y});
    toast(m.lv===1?'Der Dorfmarkt wird zum Marktplatz ausgebaut.':'Der Marktplatz wird zum Stadtplatz ausgebaut.');netDirty=true;return}
  const Bx=mktBox(m,m.lv+1);if(!Bx)return;
  // kleine Häuser dürfen dem neuen Platz weichen (Ersatz entsteht anderswo)
  const clear=blds.filter(o=>o!==m&&'RCIBX'.includes(o.t)&&!o.sub&&boxHit(Bx,boxOf(o),1));
  if(clear.length>8||clear.some(o=>o.t==='X'||o.cons))return;
  const keep=blds;blds=blds.filter(o=>o===m||!clear.includes(o));const ok=fitsBox(Bx,m);blds=keep;if(!ok)return;
  for(const o of clear)o.merging=true;
  m.cons={up:true,need:m.lv===1?4:6,sent:0,got:0,t0:now,merge:clear.map(o=>o.id),mk:1};snd('baustelle',{x:m.x,y:m.y});
  toast(m.lv===1?'Der Dorfmarkt wird zum Marktplatz ausgebaut.':'Der Marktplatz wird zum Stadtplatz ausgebaut.');netDirty=true;
}
function placeWoodcutter(mkt,first){
  let best=null;
  for(let k=0;k<120;k++){const t=trees[ri(trees.length)];if(!t)break;let cx=0,cy=0,n=0;for(const o of trees)if(hyp(o.x-t.x,o.y-t.y)<60){cx+=o.x;cy+=o.y;n++}if(n<7)continue;cx/=n;cy/=n;
    const dm=hyp(cx-mkt.x,cy-mkt.y);if(dm<160||dm>560)continue;const a=Math.atan2(mkt.y-cy,mkt.x-cx);
    for(const off of[48,62,76]){const x=cx+Math.cos(a)*off,y=cy+Math.sin(a)*off;if(!fits(x,y,17)||isWater(x,y,24)||blds.some(b=>b.t==='HF'&&hyp(b.x-x,b.y-y)<200))continue;
      const sc=n-dm/60;if(!best||sc>best.sc)best={x,y,a,sc};break}}
  if(!best)return;
  const b=mkB('HF',best.x,best.y);b.a=best.a;b.fixedA=true;blds.push(b);clearTrees(b.x,b.y,18);poof(b.x,b.y,1);snd('gebaeude',{typ:'HF',x:b.x,y:b.y});netDirty=true;
  toast(first?'Am Waldrand steht ein Holzfäller. Verbinde ihn mit dem Dorf: Grössere Häuser brauchen Holz.':'Ein weiterer Holzfäller ist entstanden. Verbinde ihn mit deinem Wegnetz.',b);
}
const FOOD_R=3,WOOD_UP=2,WOOD_DEL=2;
const isSite=b=>!!(b&&b.cons&&!b.cons.up);
const sitesActive=()=>blds.filter(b=>b.cons&&b.acc).length,maxSites=()=>3+Math.floor(popTotal()/50);
function spawnTo(src,dst,kind,cargo){
  if(!src.acc||!dst.acc||cars.length>260)return false;
  const legs=plan({e:src.acc.e,s:src.acc.s},{e:dst.acc.e,s:dst.acc.s});if(!legs)return false;
  const L0=legs[0];if(!laneFree(L0.e,L0.dir,0,L0.p0,GAP[kind]+4))return false;
  let ideal=0;for(const L of legs)ideal+=(L.p1-L.p0)/SPEED[EM.get(L.e).lv];
  const c={cargo,legs,li:0,p:L0.p0,lane:0,kind,src,dst,col:CARC[ri(8)],wait:0,time:0,ideal:Math.max(.5,ideal),age:0,dx:src.acc.x,dy:src.acc.y,da:0,res:null,site:true};
  placeCar(c,true);cars.push(c);return true}
/* Baustellen beliefern: Bretter von der Sägewerk, sonst aus dem Lager am Markt */
function supplySites(){
  const mkt=byId(G.market),dock=byId(G.dock);
  const hfOn=blds.some(o=>o.t==='HF'&&linked(o)&&!isSite(o)&&o.acc); // Holzfäller bringt die Bretter selbst (Philipp 18.12.)
  const srcs=hfOn?[]:blds.filter(o=>o.t==='SA'&&linked(o));if(!srcs.length&&mkt&&linked(mkt))srcs.push(mkt);if(!srcs.length&&dock&&linked(dock))srcs.push(dock);if(!srcs.length&&!hfOn)return;
  let sent=0;const list=blds.filter(b=>b.cons).sort((a,b)=>(b.cons.ms?1:0)-(a.cons.ms?1:0));
  // unterwegs = lebende Bretter-Fahrzeuge; verschwundene Fahrzeuge (Stau, Neuladen, Umbau) werden so automatisch neu geschickt
  const fly=new Map;for(const c of cars)if(c.cargo==='planks'&&c.dst&&c.dst.cons)fly.set(c.dst.id,(fly.get(c.dst.id)||0)+(c.load||1));
  for(const b of list)if(b.cons)b.cons.sent=Math.min(b.cons.need,b.cons.got+(fly.get(b.id)||0));
  for(const b of list){if(!b.cons||b.cons.sent>=b.cons.need||!linked(b)||srcs.includes(b))continue;if(sent>=3)break;const per=b.cons.per||WOOD_DEL;
    if(G.res.wood<per){G.short.wood=now;b.needW=now;continue}
    if(hfOn)continue;
    let s=srcs[0],bd=1e9;for(const o of srcs){const d=hyp(o.x-b.x,o.y-b.y);if(d<bd){bd=d;s=o}}
    if(spawnTo(s,b,'truck','planks')){G.res.wood-=per;b.cons.sent++;b.needW=0;sent++}}
}
function finishSites(){
  for(const b of blds){const c=b.cons;if(c&&!c.up&&!c.got&&!b.acc&&!c.ms){c.noAcc=(c.noAcc||now);if(now-c.noAcc>30){b.dead=true;if(c.merge){const ids=new Set(c.merge);for(const o of blds)if(ids.has(o.id))o.merging=false}}}else if(c)c.noAcc=0}
  if(blds.some(b=>b.dead)){blds=blds.filter(b=>!b.dead);netDirty=true}
  for(const b of blds){const c=b.cons;if(c&&c.up&&!b.acc&&!c.got&&!c.ms){if(c.merge){const ids=new Set(c.merge);for(const o of blds)if(ids.has(o.id))o.merging=false}b.cons=null;continue}if(!c||!c.fin||now-c.fin<(c.dur||2.2))continue;
    if(c.ms){msDone(b,c);continue}
    if(c.merge){const ids=new Set(c.merge);for(const o of blds)if(ids.has(o.id)){poof(o.x,o.y,0);markB(o)}blds=blds.filter(o=>!ids.has(o.id));cars=cars.filter(o=>!ids.has(o.src.id)&&!ids.has(o.dst.id));clearTrees(b.x,b.y,rad(b));if(b.t==='X')toast(b.poly?'Ein Häuserblock ist fertig.':b.lv>1?'Ein Hochhaus ist fertig.':'Aus mehreren Häusern ist ein Stadtblock geworden.')}
    markB(b);
    if(c.up&&b.t==='M'&&b.npoly){b.lv++;const o=b.npoly;b.npoly=null;mktApply(b,{P:o.P,cx:o.cx,cy:o.cy,pr:o.pr})}
    else if(c.up&&b.t==='X'&&b.poly){b.lv++;toast('Ein Häuserblock wurde höher ausgebaut.')}
    else if(c.up){const e=b.acc&&EM.get(b.acc.e);b.lv++;let ok=false;
      if(e){const o=upSpot(b,b.t==='R'&&G.ms&&G.ms.includes('E'));if(o){if(o.eat){const ids=new Set(o.eat);for(const v of blds)if(ids.has(v.id)){v.dead=true;poof(v.x,v.y,0);markB(v)}cars=cars.filter(c=>!ids.has(c.src.id)&&!ids.has(c.dst.id))}
          markB(b);b.x=o.x;b.y=o.y;ok=true;clearTrees(o.x,o.y,sz(b)[1]/2+3)}}
      if(!ok)b.lv--}
    b.cons=null;b.born=now;b._mk=0;b.needW=0;poof(b.x,b.y,1);snd(c.up?'upgrade':'gebaeude',{typ:b.t,x:b.x,y:b.y});markB(b);netDirty=true}
}
function placeStation(){
  const mkt=byId(G.market),HE=hubEdges();let best=null;
  for(let k=0;k<200;k++){const e=HE[ri(HE.length)];if(e.len<40)continue;const s=rnd(20,e.len-20),side=Math.random()<.5?1:-1,r=22;
    const [x,y,ax,ay]=lot(e,s,side,r),d=hyp(x-mkt.x,y-mkt.y);if(d<110||d>340||!fits(x,y,r))continue;
    const ang=Math.atan2(y-ay,x-ax);
    for(const da of [0,-.5,.5,-1,1]){const a=ang+da,dx=Math.cos(a),dy=Math.sin(a);const pts=[];let ok=true,px=x+dx*24,py=y+dy*24;
      while(px>-30&&py>-30&&px<WW+30&&py<HH+30){if(isWater(px,py,8)||isRock(px,py,8)){ok=false;break}
        for(const b of blds)if(hyp(b.x-px,b.y-py)<rad(b)+12){ok=false;break}if(!ok)break;pts.push([px,py]);px+=dx*8;py+=dy*8}
      pts.push([px,py]);
      if(ok&&pts.length>3&&(!best||pts.length<best.pts.length))best={x,y,a:Math.atan2(ay-y,ax-x),ra:a,pts}}}
  if(!best)return;
  const s=mkB('S',best.x,best.y);s.a=best.a;s.ra=best.ra;s.fixedA=true;blds.push(s);G.station=s.id;
  rails={pts:best.pts,cum:cumOf(best.pts)};rails.len=rails.cum[rails.cum.length-1];
  trees=trees.filter(t=>nearestOn(rails.pts,rails.cum,t.x,t.y).d>12+t.r*.4);
  fieldsFix(f=>fieldNear(f,rails.pts,rails.cum,16));
  poof(s.x,s.y,1);netDirty=true;toast('Die Eisenbahn ist da. Neu: Hauptstrasse');snd('freischaltung');snd('gebaeude',{typ:'S'});
}

function placeMarketSite(HE,fs,typ='M'){
    let best=null,bs=-1;
    const [mw,md]=sz({t:typ,lv:1,seed:1});
    const fl0=fields;fields=[];
    for(let k=0;k<300;k++){const e=HE[ri(HE.length)];if(e.len<30)continue;const s=e.len<mw?e.len/2:rnd(mw/2,e.len-mw/2),side=Math.random()<.5?1:-1,r=19;
      const [x,y,ax,ay]=lot(e,s,side,md/2);if(!fitsBox({x,y,w:mw,d:md,rot:Math.atan2(ay-y,ax-x)+Math.PI/2}))continue;
      if(blds.some(b=>b.t==='F'&&hyp(b.x-x,b.y-y)<mw*.5+30))continue;
      let sc=Math.random()*.5;for(const n of nodes){const d=hyp(n.x-x,n.y-y);if(d<140)sc+=(adj.get(n.id).length>=3?3:.5)}
      for(const f of fs)if(linked(f))sc+=200/(hyp(f.x-x,f.y-y)+100);
      if(sc>bs){bs=sc;best=[x,y,ax,ay]}}
    fields=fl0;
    if(best){const m=mkB(typ,best[0],best[1]);m.seed=1;m.a=Math.atan2(best[3]-best[1],best[2]-best[0]);m.fixedA=true;blds.push(m);{const B=boxOf(m);fieldsFix(f=>fieldHitBox(f,B,2),[B])}if(typ==='M')G.mSite=m.id;clearTrees(m.x,m.y,52);poof(m.x,m.y,1);netDirty=true;return m}
    return null
  }
/* Einmalig für ältere Spielstände: Häuser, die in den Gehweg ragen, von der Strasse wegrücken; stehen dahinter Häuser im Weg, rücken diese mit (bis 3 Reihen) */
const SWT='RCIBKEATPG';let swRG=null; // swRG: gelockerter Strassenabstand (Gehweg-Rand+0.5) für das Nachrücken an Kreuzungen
function swMove(b,dx,dy,depth,log){
  const bx=boxOf(b),nb={x:b.x+dx,y:b.y+dy,w:bx.w,d:bx.d,rot:bx.rot};
  if(fitsBox(nb,b)){log.push([b,b.x,b.y]);b.x=nb.x;b.y=nb.y;return true}
  if(depth<=0)return false;
  const blk=blds.filter(o=>o!==b&&SWT.includes(o.t)&&!o.cons&&!o.poly&&!o.merging&&hyp(o.x-nb.x,o.y-nb.y)<60&&boxHit(nb,boxOf(o),2));
  if(!blk.length||blk.length>3)return false;
  const mark=log.length;
  for(const o of blk)if(!swMove(o,dx,dy,depth-1,log)){while(log.length>mark){const [q,x,y]=log.pop();q.x=x;q.y=y}return false}
  if(fitsBox(nb,b)){log.push([b,b.x,b.y]);b.x=nb.x;b.y=nb.y;return true}
  while(log.length>mark){const [q,x,y]=log.pop();q.x=x;q.y=y}return false}
/* Wie weit ragt das Haus (Ecken und Kantenmitten) über den Gehweg-Rand + 1 px hinaus? */
function swDef(b,e){const bx=boxOf(b),c=Math.cos(bx.rot),s=Math.sin(bx.rot);let m=1e9;
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1],[0,-1],[0,1],[-1,0],[1,0]]){const x=bx.x+u*bx.w/2*c-v*bx.d/2*s,y=bx.y+u*bx.w/2*s+v*bx.d/2*c;m=Math.min(m,nearestOn(e.pts,e.cum,x,y).d)}
  return HW[e.lv]+12.5-m}
function swNudge(){let n=0;const todo=[];
  for(const b of blds){if(!SWT.includes(b.t)||b.cons||b.poly||b.merging||!b.acc)continue;const e=EM.get(b.acc.e);if(!e||e.lv<2)continue;
    const q=nearestOn(e.pts,e.cum,b.x,b.y),def=swDef(b,e);if(def<.8||def>22)continue;todo.push([q.d,b,e,q,def])}
  todo.sort((a,c)=>a[0]-c[0]);
  for(const [,b,e,q,def] of todo){const p=at(e.pts,e.cum,q.s),side=Math.sign((b.x-p[0])*-p[3]+(b.y-p[1])*p[2])||1,sd=Math.sign(q.d)||1;
    const d2=swDef(b,e);if(d2<.8)continue;
    let ok=false;
    for(const rg of [null,10]){swRG=rg;const dd=rg===null?d2:d2-2;if(dd<.8)break;
      for(const k of [1,.8,.6,.4,.25,.12]){const log=[];if(swMove(b,-p[3]*dd*k*side,p[2]*dd*k*side,3,log)){for(const [o] of log){markB(o);n++}ok=true;break}}if(ok)break}
    swRG=null}
  if(n)netDirty=true}

/* Philipp 18.12.: Sondergebäude (Gemeindehaus-Stufen, Hafen, Bahnhof) wachsen nie über Strassen: Gebäude (lv schon erhöht) rückt
   von der Strasse weg nach hinten bzw. seitlich, Felder passen sich an. Ohne freien Platz bleibt es am alten Ort. */
function growSpot(b){const e=b.acc&&EM.get(b.acc.e);const [bw,bd]=sz(b),r=bd/2,q=e&&nearestOn(e.pts,e.cum,b.x,b.y),p0=e&&at(e.pts,e.cum,q.s),
    side=e?Math.sign((b.x-p0[0])*-p0[3]+(b.y-p0[1])*p0[2])||1:1,base=e?HW[e.lv]+(e.lv>=2?SWGAP:2)+r:0;
  const box=(x,y)=>({x,y,w:bw,d:bd,rot:b.a+Math.PI/2});
  // Anlegestelle: bleibt am Ufer (gleicher Abstand zum Fluss wie vorher) und an der Strasse angeschlossen
  const d0=b.t==='D'&&river?nearestOn(river,river.cum,b.x,b.y).d:0,okD=(x,y)=>b.t!=='D'||!river||(Math.abs(nearestOn(river,river.cum,x,y).d-d0)<=10&&!!nearEdge(x,y,52));const okRe=(x,y)=>b.t==='D'||!b.acc||!!nearEdge(x,y,'MSKEAGTPSAHF'.includes(b.t)?bigReach(b):rad(b)+18+(b.back||0)+SWGAP-2); // Platz ringsum nur mit Strassenanschluss
  let pick=null;fbSkipFields=true;
  try{if(fitsBox(box(b.x,b.y),b)&&okD(b.x,b.y)&&(!e||q.d>=base-3))pick={x:b.x,y:b.y};
    if(e)for(const db of[0,8,16,26,38,52])for(const ds of[0,14,-14,28,-28,45,-45]){if(pick)break;const p=at(e.pts,e.cum,clamp(q.s+ds,0,e.len)),x=p[0]-p[3]*(base+db)*side,y=p[1]+p[2]*(base+db)*side;if(fitsBox(box(x,y),b)&&okD(x,y))pick={x,y}}
    for(let R=8;R<=150&&!pick;R+=8)for(let k=0;k<20&&!pick;k++){const an=k*Math.PI/10,x=b.x+Math.cos(an)*R,y=b.y+Math.sin(an)*R;if(fitsBox(box(x,y),b)&&okD(x,y)&&okRe(x,y))pick={x,y}}} // Fallback: Gebäude ohne Zufahrt (z. B. Gemeindehaus an der Kreuzung) ringsum suchen
  finally{fbSkipFields=false}
  return pick}
/* Vorab-Prüfung für Ausbau: Gibt es für die nächste Stufe einen freien, angeschlossenen Platz? */
function growOk(b,lvNew){const l0=b.lv;b.lv=lvNew;try{return!!growSpot(b)}finally{b.lv=l0}}
function msGrowFit(b){const [bw,bd]=sz(b),pick=growSpot(b);
  if(!pick)return;if(pick.x!==b.x||pick.y!==b.y){markB(b);b.x=pick.x;b.y=pick.y;markB(b)}clearTrees(b.x,b.y,Math.max(bw,bd)/2+3);
  fieldsFix(f=>hyp(f.x-b.x,f.y-b.y)<Math.max(f.w,f.h)*.5+Math.max(bw,bd)/2+20);netDirty=true}
