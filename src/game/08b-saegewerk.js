/* ================= Sägewerk (Meilenstein 'SA', Philipp 22.12.) =================
   Holzfäller liefern Stämme ins Stämme-Lager (b.logs). Das Sägewerk sägt laufend Bretter ins Bretter-Lager (b.store).
   Genau ein Lastwagen bringt die Bretter in Mengen zum Markt (b.farm-Rückfahrt wie beim Hof). Ohne Sägewerk sägt der Holzfäller langsam von Hand
   (Fuhre an den Markt, siehe arrive in 06-fahrzeuge.js). Ein Stamm gibt SA_PER Bretter. */
const SA_LOGCAP=18,SA_STORECAP=18,SA_T=4,SA_PER=3,SA_LOAD=6,SA_WAIT=10;
const saFull=b=>(b.logs||0)>=SA_LOGCAP;
const saCar=b=>cars.find(c=>c.farm===b&&!c.dead);
function saSend(b){if(!linked(b)||!b.acc||(b.store||0)<1||saCar(b)||cars.length>240)return false;
  const dst=byId(G.market);if(!dst||!linked(dst)||!dst.acc)return false;
  const legs=plan({e:b.acc.e,s:b.acc.s},{e:dst.acc.e,s:dst.acc.s});if(!legs)return false;
  const L0=legs[0],kind='truck';if(!laneFree(L0.e,L0.dir,0,L0.p0,GAP[kind]+4))return false;
  let ideal=0;for(const L of legs)ideal+=(L.p1-L.p0)/SPEED[EM.get(L.e).lv];
  const load=Math.min(b.store,SA_LOAD);b.store-=load;
  const c={mult:1,load,farm:b,cargo:'planks',legs,li:0,p:L0.p0,lane:0,kind,src:b,dst,col:CARC[ri(8)],wait:0,time:0,ideal:Math.max(.5,ideal),age:0,dx:b.acc.x,dy:b.acc.y,da:0,res:null};
  placeCar(c,true);cars.push(c);return true}
let saAcc=0;
function saTick(dt){saAcc+=dt;if(saAcc<.5)return;const d=saAcc;saAcc=0;
  for(const b of blds){if(b.t!=='SA'||b.cons)continue;
    if((b.logs||0)>=1&&(b.store||0)+SA_PER<=SA_STORECAP){b.sawT=(b.sawT||0)+d;b.sawing=now;
      if(b.sawT>=SA_T){b.sawT=0;b.logs--;b.store=(b.store||0)+SA_PER;snd('saege',{x:b.x,y:b.y})}}
    if(!saCar(b)&&linked(b)&&(b.store||0)>=1){if(b.rdy==null)b.rdy=now-SA_WAIT;
      if((b.store>=SA_LOAD||now-b.rdy>=SA_WAIT)&&now-b.rdy>=3)saSend(b)}}}
