/* ================= Sport: Sportplätze und Stadien (Philipp 23.12.2026) =================
   Sportplätze (Bolzplatz, Tennis, Basketball, Laufbahn) entstehen von selbst an Strassen, sofort fertig, ohne Wirkung.
   Die drei Stadien (Fussball, American Football, Dachstadion) wählt man an Einwohner-Schwellen (SP_POP) im selben Fenster wie die Dienste,
   je einmal. Sie drehen sich zur Strasse (b.a, fixedA; Schatten fallen dank ART.sport(…,a) trotzdem immer nach rechts unten) und werden wie Meilensteine gebaut.
   Spieltage (ohne gespeicherten Zustand): alle SP_CYC Sekunden SP_DUR Sekunden lang, je Stadion versetzt. Wirkung: Steuern +4 %, Wachstum +3 %
   je Stadion im Spiel, dazu fahren Besucher ans Stadion (rate). Das Dachstadion schliesst bei Regen/Schnee, Regen = Schirme im Publikum.
   Bewegte Teile (Spieler, Ball, Dach, Anzeige, Fahnen) und Flutlicht zeichnet spLife als Ebene, das ruhige Bild kommt aus ART.building. */
const SP_T=['FS','AF','DS'],SP_SMALL=['BZ','TE','BB','LB'],SP_ALL=SP_T.concat(SP_SMALL);
const SP_POP=[500,1000,1700],SP_CYC=260,SP_DUR=110;
const SP_N={FS:'Fussballstadion',AF:'Football-Stadion',DS:'Dachstadion',BZ:'Bolzplatz',TE:'Tennisplatz',BB:'Basketballfeld',LB:'Sportplatz mit Laufbahn'};
const SP_I={FS:{wood:220,dur:300,tag:'Rasen, Flutlicht und La-Ola',eff:'Spieltage: mehr Steuern und Wachstum, Besucher fahren an'},
  AF:{wood:220,dur:300,tag:'Hufeisen mit Spielzügen und Festplatz',eff:'Spieltage: mehr Steuern und Wachstum, Besucher fahren an'},
  DS:{wood:320,dur:420,tag:'Dach schliesst bei Regen und Schnee',eff:'Spieltage: mehr Steuern und Wachstum, Besucher fahren an, Dach schützt vor Wetter'}};
for(const T of SP_ALL)TYPEN[T]=[SP_N[T]];
for(const T of SP_T)MSD[T+'1']={id:T+'1',name:SP_N[T],wood:SP_I[T].wood,dur:SP_I[T].dur,unl:SP_I[T].eff};
/* need = Einwohner für das 1., 2. Feld dieser Art (Philipp 23.12.: bei 150 EW waren 2 Bolzplätze zu viel) */
const SP_FIELDS=[['BZ',[70,380],2,'Kinder haben einen Bolzplatz gebaut.'],['TE',[170,520],2,'Am Rand der Strasse entsteht ein Tennisplatz.'],['BB',[250,650],2,'Die Jugend hat ein Basketballfeld bekommen.'],['LB',[520],1,'Ein Sportplatz mit Laufbahn ist entstanden.']];
const spBuilt=()=>SP_T.filter(T=>blds.some(b=>b.t===T)).length;
const spEarned=pop=>{let n=0;for(const p of SP_POP)if(pop>=p)n++;return n};
const spPend=()=>Math.max(0,Math.min(spEarned(popTotal())-(G.spUsed||0),SP_T.length-spBuilt()));
/* Spieltag */
const spMatch=b=>SP_T.includes(b.t)&&!b.cons&&!b.dead&&((now+(b.seed||0)*.73)%SP_CYC)<SP_DUR;
let spMemo={t:-9,n:0};
const spN=()=>{if(now-spMemo.t>=1||now<spMemo.t){let n=0;for(const b of blds)if(spMatch(b))n++;spMemo={t:now,n}}return spMemo.n};
const spTaxB=()=>.04*spN(),spGrowB=()=>.03*spN(),spRate=b=>spMatch(b)?.25*VERKEHR:0;
/* Stadien haben einen Parkplatz; er liegt auf der Seite zur Strasse (Seite hängt am seed, siehe ART.sportPk) */
const spPk=(x,y,ax,ay)=>Math.abs(ay-y)>=Math.abs(ax-x)?(ay>y?0:1):(ax>x?3:2);
function spSeedFor(T,seed,x,y,ax,ay){if(!SP_T.includes(T))return seed;const pk=spPk(x,y,ax,ay);return ART.sportPk(T,seed)===pk?seed:ART.sportSeed(T,pk,seed+1)}
/* fitsBox prüft Gleise nur an den Ecken: Stadien dürfen auch mit der Kante nicht auf Gleis, Wasser oder Fels liegen */
function spClear(Bx){const nx=Math.max(2,Math.ceil(Bx.w/28)),ny=Math.max(2,Math.ceil(Bx.d/28));
  for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const ox=(i/nx-.5)*(Bx.w+8),oy=(j/ny-.5)*(Bx.d+8),cr=Math.cos(Bx.rot||0),sr=Math.sin(Bx.rot||0),px=Bx.x+ox*cr-oy*sr,py=Bx.y+ox*sr+oy*cr;if(isWater(px,py,2)||isRock(px,py,3))return false;if(rails&&nearestOn(rails.pts,rails.cum,px,py).d<16)return false}
  return true}
const spFits=(Bx,self)=>fitsBox(Bx,self)&&spClear(Bx);
/* Alles Sportliche dreht sich zur Strasse: Eingang und Parkplatz (+y) zeigen zum Weg, kein Raster */
const spAng=(T,x,y,ax,ay)=>Math.atan2(ay-y,ax-x)-Math.PI;
/* Platzsuche: ungedrehte Box an einer Strasse im Ortskern, sonst freier Platz nahe einer Strasse (dann muss der Spieler sie verbinden) */
function spLot(T){const HE=hubEdges(),mkt=byId(G.market);if(!mkt||!HE.length)return null;const small=SP_SMALL.includes(T),fl=G.spFail||0;let best=null;
  const lim=small?280+fl*30:560+fl*50;
  for(let k=0;k<(small?160:320);k++){const e=HE[ri(HE.length)];if(e.len<30)continue;const s=rnd(12,e.len-12),side=Math.random()<.5?1:-1,seed0=Math.random()*1e4|0;let seed=seed0,[bw,bd]=sz({t:T,lv:1,seed});const
    [x,y,ax,ay]=lot(e,s,side,hyp(bw,bd)/2*.9,4),dd=hyp(x-mkt.x,y-mkt.y);if(dd>lim||dd<(small?50:140))continue;
    seed=spSeedFor(T,seed0,x,y,ax,ay);[bw,bd]=sz({t:T,lv:1,seed});
    const ang=spAng(T,x,y,ax,ay);if(!spFits({x,y,w:bw+6,d:bd+6,rot:ang+Math.PI/2}))continue;const sc=small?-dd:dd;if(!best||sc>best.sc)best={x,y,ax,ay,a:ang,seed,r:hyp(bw,bd)/2*.85,sc}}
  return best||spFree(T)}
function spFree(T){const mkt=byId(G.market);if(!mkt||!edges.length)return null;const small=SP_SMALL.includes(T);let best=null;
  for(let k=0;k<(small?200:600);k++){const an=Math.random()*6.283,rr=rnd(100,small?420:760),x=mkt.x+Math.cos(an)*rr,y=mkt.y+Math.sin(an)*rr;if(x<80||y<80||x>WW-80||y>HH-80)continue;
    let bq=null;for(const e of edges){const q=nearestOn(e.pts,e.cum,x,y);if(!bq||q.d<bq.d){bq=q;bq.e=e}}
    const seed0=Math.random()*1e4|0,[bw0,bd0]=sz({t:T,lv:1,seed:seed0}),R=hyp(bw0,bd0)/2;if(!bq||bq.d<R*.6+10||bq.d>R+small*0+170)continue;
    const pt=at(bq.e.pts,bq.e.cum,bq.s),seed=spSeedFor(T,seed0,x,y,pt[0],pt[1]),[bw,bd]=sz({t:T,lv:1,seed});
    const ang=spAng(T,x,y,pt[0],pt[1]);if(!spFits({x,y,w:bw+6,d:bd+6,rot:ang+Math.PI/2}))continue;const sc=-bq.d-rr*.1;if(!best||sc>best.sc)best={x,y,ax:pt[0],ay:pt[1],a:ang,seed,r:R*.85,sc,free:1}}
  return best}
function spPlace(T,L){const b=mkB(T,L.x,L.y);b.seed=L.seed;b.a=L.a!=null?L.a:-Math.PI/2;b.fixedA=true;blds.push(b);clearTrees(L.x,L.y,L.r+6);return b}
function spStart(T){
  if(msSite()){toast('Es läuft schon ein Bau. Danach geht es weiter.');return false}
  if(spPend()<=0||blds.some(b=>b.t===T))return false;
  const L=spLot(T);if(!L){G.spFail=(G.spFail||0)+1;toast(`Für das ${SP_N[T]} fand sich noch kein Platz. Der Punkt bleibt dir erhalten. Zieh am Stadtrand eine Strasse in freies Land und versuche es nochmals.`);if(dnOpenQ()&&dmMode==='sp')spUpdate();return false}
  const m=MSD[T+'1'],b=spPlace(T,L);b.cons=consFor(m);G.spUsed=(G.spUsed||0)+1;G.spFail=0;
  snd('baustelle',{x:b.x,y:b.y});poof(b.x,b.y,0);
  toast(L.free?`${m.name}: Die Baustelle steht etwas abseits. Verbinde sie mit einer Strasse, dann kommen die Bretter.`:`${m.name} wird gebaut. Die Bretter kommen vom Markt.`,b);netDirty=true;save();return true}
function spDone(b,c){b.lv=1;spMemo.t=-9}
/* Verschieben (18c-verschieben.js): ungedreht, der Spieler wählt den Platz selbst. Passt die Box an die Zeigerstelle und ist ein Weg in der Nähe, gilt sie;
   sonst wird ein Platz direkt an der nächsten Strasse gesucht. */
function spSpot(x,y,b){const A0=-Math.PI/2,q=nearEdge(x,y,SP_T.includes(b.t)?260:150);let[w,d]=sz(b);const no={x,y,a:A0,w,d,ok:false};if(!q)return no;
  /* Seed (und damit Parkplatzseite) je Position neu wählen: Parkplatz zeigt zur nächsten Strasse */
  const mk=(px,py)=>{const pt=at(q.e.pts,q.e.cum,nearestOn(q.e.pts,q.e.cum,px,py).s),seed=spSeedFor(b.t,b.seed||1,px,py,pt[0],pt[1]),[ww,dd]=sz({t:b.t,lv:b.lv||1,seed});return{seed,w:ww,d:dd,ax:pt[0],ay:pt[1]}};
  const fit=(px,py)=>{const m=mk(px,py);m.a=spAng(b.t,px,py,m.ax,m.ay);return spFits({x:px,y:py,w:m.w+6,d:m.d+6,rot:m.a+Math.PI/2},b)?m:null};
  let m=fit(x,y);if(m)return{x,y,a:m.a,w:m.w,d:m.d,seed:m.seed,ok:true};
  const R=hyp(w,d)/2*.9;
  for(const ds of [0,-10,10,-20,20,-34,34,-50,50,-70,70])for(const side of [1,-1]){const s=q.s+ds;if(s<4||s>q.e.len-4)continue;const[nx,ny]=lot(q.e,s,side,R,4);m=fit(nx,ny);if(m)return{x:nx,y:ny,a:m.a,w:m.w,d:m.d,seed:m.seed,ok:true}}
  return no}
/* Fenster (dasselbe wie die Dienste) */
function spUpdate(){const L=$('dmL'),n=spPend(),site=msSite();L.innerHTML='';$('dmT').textContent='Neues Stadion';
  const nx=SP_POP.find(p=>p>popTotal());
  $('dmI').textContent=n>0?(n>1?`Du hast ${n} Stadion-Punkte. Ein Punkt baut ein Stadion, die anderen bleiben dir erhalten.`:'Du hast einen Stadion-Punkt. Er baut ein Stadion.'):(spBuilt()>=SP_T.length?'Alle drei Stadien stehen.':'Gerade ist kein Punkt frei.'+(nx?` Der nächste kommt bei ${nx} Einwohnern.`:''));
  if(n>0&&(G.spFail||0)>0)$('dmI').textContent+=' Zuletzt fand sich kein Platz für ein Stadion: Zieh am Stadtrand eine Strasse in freies Land oder verschiebe ein Gebäude, dann klappt es. Der Punkt bleibt erhalten.';
  for(const T of SP_T){const built=blds.find(b=>b.t===T),ok=!built&&n>0&&!site,bt=document.createElement('button');bt.className='rmB dmC'+(ok?' ok':'');
    const cv=document.createElement('canvas');cv.width=96;cv.height=72;bt.appendChild(cv);
    const sp=document.createElement('span');sp.innerHTML=`<b>${SP_N[T]}</b><small>${SP_I[T].tag}</small><small class="ef">${built?(built.cons?'Wird gebaut':'Steht schon'):SP_I[T].eff}</small>`;bt.appendChild(sp);
    if(!built){const em=document.createElement('em');em.textContent=`${SP_I[T].wood} Holz`;bt.appendChild(em)}
    const g=cv.getContext('2d');try{const[w,h]=A.size(T,1,1),s=Math.min(90/w,66/h);g.translate(48,36);g.scale(s,s);A.building(g,T,1,1,0)}catch(e){}
    bt.onclick=()=>{if(!ok){snd('klick');toast(site?'Es läuft schon ein Bau.':built?'Dieses Stadion steht schon.':'Kein Stadion-Punkt frei.');return}if(spStart(T))closeDn()};
    L.appendChild(bt)}}
function spOpen(){dmMode='sp';openDn()}
function spUi(){const bt=$('spBuy');if(!bt)return;const n=spPend(),show=n>0&&!!G.market&&!msSite()&&(G.ms||[]).includes('A');bt.hidden=!show;if(show)bt.textContent=n>1?`Stadion wählen · ${n} Punkte`:'Stadion wählen · 1 Punkt';
  if(dnOpenQ()&&dmMode==='sp')spUpdate()}
$('spBuy').addEventListener('click',e=>{e.stopPropagation();dnOpenQ()&&dmMode==='sp'?closeDn():spOpen()});
function spTick(pop,HE,mkt){
  if(!mkt||!HE.length)return;
  // Spieltag beginnt: einmal melden
  for(const b of blds)if(SP_T.includes(b.t)){const m=spMatch(b);if(m&&!b._m)toast(`Spieltag im ${SP_N[b.t]}! Besucher fahren an, die Steuern steigen leicht.`,b);b._m=m?1:0}
  // Sportplätze entstehen von selbst
  if(now-(G.spField||-999)>75&&!msSite()){for(const[T,need,max,msg]of SP_FIELDS){const have=blds.filter(b=>b.t===T).length;if(have>=max||pop<need[have])continue;
      const L=spLot(T);G.spField=now;if(L){const b=spPlace(T,L);poof(L.x,L.y,1);snd('gebaeude',{typ:T,x:L.x,y:L.y});toast(msg,b);netDirty=true}break}}
  // neuer Stadion-Punkt: Fenster einmal von selbst öffnen, wenn ruhig
  const e=Math.min(spEarned(pop),SP_T.length);if(e<=0||(G.spAsk||0)>=e||msSite()||spPend()<=0)return;
  const v=id=>{const n=$(id);return n&&(n.style.display==='flex'||n.style.display==='block')};
  const frei=!document.body.classList.contains('menu')&&!$('start').classList.contains('on')&&!tutEl.classList.contains('on')&&!v('aw')&&!v('menu')&&!v('help')&&!v('dlg')&&!v('rm')&&!v('hm')&&!v('vm')&&!v('bm')&&!v('dm');
  if(!frei)return;G.spAsk=e;spOpen();toast('Ein Stadion-Punkt ist frei: Wähle ein Stadion.')}
/* Bewegte Ebene + Flutlicht (nach der Nachtabdunkelung, Ebene 'light') */
function spLife(){
  const rect=()=>{const m=300;return[cam.x-m,cam.y-m,cam.x+innerWidth/cam.z+m,cam.y+innerHeight/cam.z+m]};
  const vis=(b,r)=>SP_ALL.includes(b.t)&&!b.cons&&!b.dead&&b.x>r[0]&&b.x<r[2]&&b.y>r[1]&&b.y<r[3];
  life.add({layer:'over',kind:'sport',t:0,
    step(dt){this.t+=dt*(ANIM.reduced?0:1);const w=WEATHER.get(),want=w.art==='klar'||w.staerke<.25?1:0;for(const b of blds)if(b.t==='DS'){const o=b.open==null?1:b.open;b.open=o+Math.max(-1,Math.min(1,want-o))*Math.min(1,dt*.12)}},
    draw(g){if(cam.z<.45)return;const r=rect(),w=WEATHER.get(),rain=w.art==='regen'?w.staerke:0;
      for(const b of blds){if(!vis(b,r))continue;g.save();g.translate(b.x,b.y);g.rotate((b.a||0)+Math.PI/2);try{A.sport(g,b.t,b.seed,(b.a||0)+Math.PI/2,{t:this.t+(b.seed||0)*.37,mode:'dyn',open:b.open==null?1:b.open,rain})}catch(e){}g.restore()}}});
  life.add({layer:'light',kind:'sport-licht',t:0,step(){},
    draw(g){if(cam.z<.45||!A.DAY||A.DAY.lightsOn<.03)return;const r=rect();
      for(const b of blds){if(!vis(b,r))continue;g.save();g.translate(b.x,b.y);g.rotate((b.a||0)+Math.PI/2);try{A.sport(g,b.t,b.seed,(b.a||0)+Math.PI/2,{mode:'light',open:b.open==null?1:b.open})}catch(e){}g.restore()}}})}
