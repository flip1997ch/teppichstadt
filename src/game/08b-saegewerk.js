/* ================= Sägewerk (Meilenstein 'SA', Philipp 22.12.) =================
   Holzfäller liefern Stämme ins Stämme-Lager (b.logs). Das Sägewerk sägt laufend Bretter ins Bretter-Lager (b.store).
   Genau ein Lastwagen bringt die Bretter in Mengen zum Markt (b.farm-Rückfahrt wie beim Hof). Ohne Sägewerk sägt der Holzfäller langsam von Hand
   (Fuhre an den Markt, siehe arrive in 06-fahrzeuge.js). Ein Stamm gibt SA_PER Bretter. */
const SA_LOGCAP=18,SA_STORECAP=18,SA_T=4,SA_PER=3,SA_LOAD=6,SA_WAIT=10;
/* Ausbauten (Kauf, Klick mit Menü wie beim Hof): feste Reihenfolge, Preis nach Stufe. b.ups = gekaufte Ausbauten. Grafik: Stufe 2 ab 2, Stufe 3 ab 4 Ausbauten. */
const SA_UP=[{id:'gatter',n:'Zweites Sägegatter',w:'Sägt schneller: 3 s je Stamm statt 4 s'},
  {id:'schuppen',n:'Trockenschuppen',w:'Grössere Lager: 30 Stämme und 30 Bretter'},
  {id:'lkw',n:'Grosser Lastwagen',w:'Bringt 12 Bretter statt 6 pro Fahrt'},
  {id:'hobel',n:'Hobelwerk',w:'4 statt 3 Bretter aus jedem Stamm'},
  {id:'dampf',n:'Dampfsäge',w:'Sägt doppelt so schnell'}],SA_P=[400,700,1000,1500,2200];
const saHas=(b,id)=>(b.ups||[]).includes(id),saLvOf=b=>{const n=(b.ups||[]).length;return n>=4?3:n>=2?2:1};
const saT=b=>SA_T*(saHas(b,'gatter')?.75:1)*(saHas(b,'dampf')?.5:1),saPer=b=>saHas(b,'hobel')?4:SA_PER,saLoad=b=>saHas(b,'lkw')?12:SA_LOAD;
const saLogCap=b=>saHas(b,'schuppen')?30:SA_LOGCAP,saStoreCap=b=>saHas(b,'schuppen')?30:SA_STORECAP;
const saNext=b=>SA_UP[(b.ups||[]).length]||null,saPrice=b=>SA_P[Math.min((b.ups||[]).length,SA_P.length-1)];
const saFull=b=>(b.logs||0)>=saLogCap(b);
const saCar=b=>cars.find(c=>c.farm===b&&!c.dead);
function saSend(b){if(!linked(b)||!b.acc||(b.store||0)<1||saCar(b)||cars.length>240)return false;
  const dst=byId(G.market);if(!dst||!linked(dst)||!dst.acc)return false;
  const legs=plan({e:b.acc.e,s:b.acc.s},{e:dst.acc.e,s:dst.acc.s});if(!legs)return false;
  const L0=legs[0],kind='truck';if(!laneFree(L0.e,L0.dir,0,L0.p0,GAP[kind]+4))return false;
  let ideal=0;for(const L of legs)ideal+=(L.p1-L.p0)/SPEED[EM.get(L.e).lv];
  const load=Math.min(b.store,saLoad(b));b.store-=load;
  const c={mult:1,load,farm:b,cargo:'planks',legs,li:0,p:L0.p0,lane:0,kind,src:b,dst,col:CARC[ri(8)],wait:0,time:0,ideal:Math.max(.5,ideal),age:0,dx:b.acc.x,dy:b.acc.y,da:0,res:null};
  c.v='pritsche';placeCar(c,true);cars.push(c);return true}
let saAcc=0;
function saTick(dt){saAcc+=dt;if(saAcc<.5)return;const d=saAcc;saAcc=0;
  for(const b of blds){if(b.t!=='SA'||b.cons)continue;
    if((b.logs||0)>=1&&(b.store||0)+saPer(b)<=saStoreCap(b)){b.sawT=(b.sawT||0)+d;b.sawing=now;
      if(b.sawT>=saT(b)){b.sawT=0;b.logs--;b.store=(b.store||0)+saPer(b);snd('saege',{x:b.x,y:b.y})}}
    if(!saCar(b)&&linked(b)&&(b.store||0)>=1){if(b.rdy==null)b.rdy=now-SA_WAIT;
      if((b.store>=saLoad(b)||now-b.rdy>=SA_WAIT)&&now-b.rdy>=3)saSend(b)}}}

function saBuy(b){const u=saNext(b);if(!u)return;const pr=saPrice(b);
  if(money<pr){snd('fehler');toast(`Dafür fehlen noch ${fr(pr-money)}.`);return}
  money-=pr;(b.ups||(b.ups=[])).push(u.id);const lv0=b.lv;markB(b);b.lv=saLvOf(b);if(b.lv!==lv0){msGrowFit(b);dropHouses(boxOf(b),b)}markB(b);netDirty=true;poof(b.x,b.y,1);snd('upgrade',{x:b.x,y:b.y,spieler:true});
  toast(`${u.n} gebaut: ${u.w}.`,b);save();hmUpdate()}

/* ================= Holzfäller-Ausbau (Kauf) ================= */
const HF_UP=[{id:'huette',n:'Waldhütte',w:'Grösseres Stämme-Lager: 15 statt 9'},
  {id:'winde',n:'Seilwinde',w:'+40 % Stämme, kürzere Pause zwischen den Fahrten'},
  {id:'anhaenger',n:'Grosser Anhänger',w:'Bis zu 15 Stämme pro Fahrt statt 9'}],HF_P=[250,450,750];
const hfHas=(b,id)=>(b.ups||[]).includes(id),hfRate=b=>.1*(hfHas(b,'winde')?1.4:1),hfStoreCap=b=>hfHas(b,'huette')?15:9,hfLoadMax=b=>hfHas(b,'anhaenger')?15:9,hfWait=b=>hfHas(b,'winde')?3:6;
const hfNext=b=>HF_UP[(b.ups||[]).length]||null,hfPrice=b=>HF_P[Math.min((b.ups||[]).length,HF_P.length-1)];
function hfBuy(b){const u=hfNext(b);if(!u)return;const pr=hfPrice(b);
  if(money<pr){snd('fehler');toast(`Dafür fehlen noch ${fr(pr-money)}.`);return}
  money-=pr;(b.ups||(b.ups=[])).push(u.id);poof(b.x,b.y,1);snd('upgrade',{x:b.x,y:b.y,spieler:true});toast(`${u.n} gebaut: ${u.w}.`,b);save();hmUpdate()}

/* Menü für Sägewerk und Holzfäller (nutzt das Hof-Menü #hm) */
function indMenu(b){const sa=b.t==='SA',L=$('hmL');L.dataset.d='';L.innerHTML='';
  const nx=sa?saNext(b):hfNext(b),pr=sa?saPrice(b):hfPrice(b),n=(b.ups||[]).length,c=sa?saCar(b):hfCar(b);
  $('hmT').textContent=sa?'Sägewerk · Stufe '+(n+1):(b.lv>=2?'Forsthaus':'Holzfäller')+' · Stufe '+(n+1);
  const st=!linked(b)?'Nicht mit dem Markt verbunden':c?(c.ret?'Lastwagen fährt zurück':'Lastwagen unterwegs'):sa?((b.logs||0)>=1?'Sägt Bretter':'Wartet auf Stämme'):'Fällt Bäume';
  $('hmI').innerHTML=hmStats(sa?[[(b.logs||0)+' / '+saLogCap(b),'Stämme'],[(b.store||0)+' / '+saStoreCap(b),'Bretter'],[saLoad(b),'pro Fahrt']]:[[Math.floor(b.store||0)+' / '+hfStoreCap(b),'Stämme'],[Math.round(forestF(b)*100)+' %','Wald'],[hfLoadMax(b),'pro Fahrt']])+`<div class="hmSt${!linked(b)?' bad':''}">${st}</div>`;
  if(!nx){const p=document.createElement('p');p.className='hmMax';p.textContent='Voll ausgebaut';L.appendChild(p)}
  else{const h=document.createElement('div');h.className='hmH2';h.textContent='Nächste Stufe';L.appendChild(h);
    const bt=document.createElement('button'),ok=money>=pr;bt.className='rmB hmUp'+(ok?' ok':'');
    bt.innerHTML=`<span><b>${nx.n}</b><small>${nx.w}</small></span><em>${fr(pr)}</em>`;bt.title=ok?'':`Es fehlen ${fr(pr-money)}`;bt.setAttribute('aria-disabled',ok?'false':'true');
    bt.onclick=()=>{if(money>=pr)(sa?saBuy:hfBuy)(b);else{snd('klick');toast(`Es fehlen noch ${fr(pr-money)}.`)}};L.appendChild(bt)}}

/* ================= Leben am Sägewerk und beim Holzfäller (Philipp 22.12.) =================
   Arbeiter laufen nur, solange wirklich gesägt wird (b.sawing) bzw. der Holzfäller keinen Lastwagen draussen hat. Gezeichnet im Weltraum, im Takt der Zeit. */
function indLocal(b,lx,ly){const rot=b.a+Math.PI/2,c=Math.cos(rot),s=Math.sin(rot);return[b.x+lx*c-ly*s,b.y+lx*s+ly*c]}
function indLife(){if(!A||!A.person)return;const V=cam.z;if(V<.9)return;
  for(const b of blds){if(b.cons||(b.t!=='SA'&&b.t!=='HF'))continue;if(!(b.x>cam.x-60&&b.x<cam.x+VW/cam.z+60&&b.y>cam.y-60&&b.y<cam.y+VH/cam.z+60))continue;
    const[w,d]=sz(b);
    if(b.t==='SA'){if(now-(b.sawing||-9)>3)continue;
      // Träger: pendelt zwischen Stämmelager (links) und Säge (Mitte), zweiter Arbeiter ab Stufe 2 zwischen Säge und Brettlager
      const k=(Math.sin(now*1.3+b.seed)+1)/2,[x,y]=indLocal(b,-w*.36+k*w*.34,d*.12);A.person(ctx,'#c94a35',x,y);
      if(b.lv>=2){const k2=(Math.sin(now*1.1+b.seed*2+1.7)+1)/2,[x2,y2]=indLocal(b,-w*.05+k2*w*.32,d*.2);A.person(ctx,'#3f7f43',x2,y2)}}
    else if(!hfCar(b)){const k=(Math.sin(now*.9+b.seed)+1)/2,[x,y]=indLocal(b,-w*.1+k*w*.2,d*.38);A.person(ctx,'#c94a35',x,y)}}}
