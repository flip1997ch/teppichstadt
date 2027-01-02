/* ================= Dienste: Feuerwehr, Polizei, Krankenhaus (Philipp 23.12.2026) =================
   Bei bestimmten Einwohnerzahlen gibt es einen Dienstpunkt (nur über diese Schwellen, Philipp). Mit einem Punkt wählt man,
   welches der drei Gebäude als Nächstes gebaut oder ausgebaut wird (je 5 Stufen, alle drei kommen irgendwann).
   Gebaut wird wie ein Meilenstein (Baustelle, Bretter, Bauzeit). Spielstand: G.dnUsed = verbrauchte Punkte, G.dnAsk = Punkte, für die das Fenster schon aufging.
   Wirkung heute: Feuerwehr = Lager (Holz, Höfe) +10 % je Stufe, Polizei = Steuern +4 % je Stufe, Krankenhaus = mehr Wachstum (+5 % je Stufe).
   Noch nicht gebaut (steht als «Bald» im Fenster): Hochhäuser via Drehleiter St.3 (erst Entwurfsbild). */
const DN_POP=[100,150,220,300,400,520,650,800,1000,1200,1450,1700,2000,2300,2600];
const DN_WOOD=[30,50,80,120,180],DN_DUR=[60,90,120,180,240];
const DN={
  FW:{n:'Feuerwehr',tag:'Brandschutz',st:['Feuerschuppen','Feuerwache','Wache mit Drehleiter','Hauptwache','Feuerwehrzentrale'],
    eff:'Lager (Holz, Höfe) fassen {p} mehr',pc:.1,now:['','','Drehleiter: Hochhäuser im Zentrum (ab 500 Einwohnern)','Löschboot: Exportboot zahlt 15 % mehr, Versorgungsboot bringt 50 % mehr','Export +30 %, Versorgung doppelt, Löschhelikopter fliegt Einsätze'],soon:['','','','','']},
  PO:{n:'Polizei',tag:'Sicherheit',st:['Dorfposten','Polizeiposten','Revier','Hauptwache','Polizeizentrale'],
    eff:'Steuern {p} höher',pc:.04,now:['','','Verkehrskontrolle: Kreuzungen werden schneller','Leitstelle: Kreuzungen noch schneller, Einsatzfahrzeuge mit Sirene haben freie Fahrt','Verkehrsleitzentrale: Kreuzungen am schnellsten, Polizeihelikopter fliegt Einsätze'],soon:['','','','','']},
  KH:{n:'Krankenhaus',tag:'Gesundheit',st:['Dorfpraxis','Landspital','Spital','Kantonsspital','Zentrumsspital'],
    eff:'Neue Häuser wachsen {p} schneller',pc:.05,now:['','','Familienhäuser: Häuser ab Stufe 2 haben 20 % mehr Bewohner','Offline-Wachstum: Wartezeit ohne Spiel 20 % kürzer','Offline 35 % kürzer, Rettungshelikopter fliegt Einsätze'],soon:['','','','','']}};
const DN_T=['FW','PO','KH'];
// Baustellen-Einträge für das Meilenstein-System (Name, Holz, Bauzeit, «Neu:»-Text)
for(const T of DN_T)for(let l=1;l<=5;l++)MSD[T+l]={id:T+l,name:DN[T].st[l-1],wood:DN_WOOD[l-1],dur:DN_DUR[l-1],unl:DN[T].eff.replace('{p}',Math.round(DN[T].pc*l*100)+' %')};
let dnMemo={t:-9,n:-1,v:{FW:0,PO:0,KH:0}};
function dnLv(T){if(now-dnMemo.t>=1||dnMemo.n!==blds.length||now<dnMemo.t){const v={FW:0,PO:0,KH:0};for(const b of blds)if(v[b.t]!==undefined&&!b.cons&&!b.dead)v[b.t]=Math.max(v[b.t],b.lv||1);dnMemo={t:now,n:blds.length,v}}return dnMemo.v[T]}
/* Wirkungen ab Stufe 3-5 (Zahlen sind Vorschläge): Familienhäuser, Offline-Wachstum, Hafenboot */
const dnFam=()=>dnLv('KH')>=3?1.2:1,dnOffSlow=s=>{const l=dnLv('KH');return l>=5?s*.65:l>=4?s*.8:s},dnBoat=sup=>{const l=dnLv('FW');return sup?1+(l>=4?.5:0)+(l>=5?.5:0):1+(l>=4?.15:0)+(l>=5?.15:0)};
const dnEarned=pop=>{let n=0;for(const p of DN_POP)if(pop>=p)n++;return n};
const dnPend=()=>Math.max(0,dnEarned(popTotal())-(G.dnUsed||0));
/* Wirkungen */
const dnPct=T=>DN[T].pc*dnLv(T);
const dnStore=()=>1+dnPct('FW')+mkE('lager'),dnTax=()=>1+dnPct('PO')+spTaxB()+pkTaxB()+mkE('steuer'),dnGrow=()=>dnPct('KH')+spGrowB()+pkGrowB()+mkE('wachstum');
/* Platzsuche: freier Platz an einer Strasse im Ortskern. Ist dichtes Gebiet voll, darf ein Platz gewählt werden, auf dem wenige Wohnhäuser weichen müssen
   (hit = diese Häuser, der Spieler bestätigt das im Fenster). */
function dnPlan(T){const HE=hubEdges(),mkt=byId(G.market);if(!mkt||!HE.length)return null;let best=null;
  for(let k=0;k<300;k++){const e=HE[ri(HE.length)];if(e.len<30)continue;const s=rnd(12,e.len-12),side=Math.random()<.5?1:-1,seed=Math.random()*1e4|0;
    const [bw,bd]=sz({t:T,lv:1,seed}),[x,y,ax,ay]=lot(e,s,side,bd/2,HW[3]+7-HW[e.lv]-(e.lv>=2?SWGAP:2)),dd=hyp(x-mkt.x,y-mkt.y);if(dd>650)continue;
    const Bx={x,y,w:bw,d:bd,rot:Math.atan2(ay-y,ax-x)+Math.PI/2},hit=blds.filter(o=>'RCIB'.includes(o.t)&&!o.sub&&!o.cons&&!o.poly&&boxHit(Bx,boxOf(o),0));
    if(hit.length>6)continue;const keep=blds;if(hit.length)blds=blds.filter(o=>!hit.includes(o));const ok=fitsBox(Bx);blds=keep;if(!ok)continue;
    const sc=hit.length*80+dd;if(!best||sc<best.sc)best={x,y,ax,ay,seed,r:hyp(bw,bd)/2*.85,hit,sc,Bx}}
  return best||dnFree(T)}
/* Dichte Stadt: ein freier Platz in der Nähe einer Strasse, die Baustelle wird danach mit einer Strasse verbunden (wie beim Bahnhof) */
function dnFree(T){const mkt=byId(G.market);if(!mkt||!edges.length)return null;let best=null;
  for(let k=0;k<500;k++){const an=Math.random()*6.283,rr=rnd(90,600),x=mkt.x+Math.cos(an)*rr,y=mkt.y+Math.sin(an)*rr;if(x<80||y<80||x>WW-80||y>HH-80)continue;
    let bq=null;for(const e of edges){const q=nearestOn(e.pts,e.cum,x,y);if(!bq||q.d<bq.d){bq=q;bq.e=e}}if(!bq||bq.d<34||bq.d>150)continue;
    const pt=at(bq.e.pts,bq.e.cum,bq.s),seed=Math.random()*1e4|0,[bw,bd]=sz({t:T,lv:1,seed}),Bx={x,y,w:bw,d:bd,rot:Math.atan2(pt[1]-y,pt[0]-x)+Math.PI/2};
    if(!fitsBox(Bx))continue;const sc=bq.d+rr*.25;if(!best||sc<best.sc)best={x,y,ax:pt[0],ay:pt[1],seed,r:hyp(bw,bd)/2*.85,hit:[],sc,Bx,free:1}}
  return best}
function dnStart(T,plan){
  if(msSite()){toast('Es läuft schon ein Bau. Danach geht es weiter.');return false}
  if(dnPend()<=0)return false;
  const cur=dnLv(T),nx=cur+1;if(nx>5||!byId(G.market))return false;
  const m=MSD[T+nx],c=consFor(m);let b=null;
  if(cur===0){const L=plan||dnPlan(T);if(!L){toast(`Für die ${DN[T].n} fand sich kein Platz an deinen Strassen. Baue am Rand der Stadt eine Strasse und versuche es nochmals.`);return false}
    if(L.hit.length){const ids=new Set(L.hit.map(o=>o.id));for(const o of L.hit)poof(o.x,o.y,0);blds=blds.filter(o=>!ids.has(o.id));cars=cars.filter(o=>!ids.has(o.src.id)&&!ids.has(o.dst.id))}
    b=mkB(T,L.x,L.y);b.seed=L.seed;b.a=Math.atan2(L.ay-L.y,L.ax-L.x);blds.push(b);clearTrees(L.x,L.y,L.r+4)}
  else{b=blds.find(o=>o.t===T&&!o.cons&&!o.dead);if(!b)return false;c.up=true}
  b.cons=c;G.dnUsed=(G.dnUsed||0)+1;snd('baustelle',{x:b.x,y:b.y});poof(b.x,b.y,0);
  toast(cur===0?(plan&&plan.free?`${m.name}: Die Baustelle steht etwas abseits. Verbinde sie mit einer Strasse, dann kommen die Bretter.`:`${m.name} wird gebaut. Die Bretter kommen vom Markt.`):`Die ${DN[T].n} wird ausgebaut: ${m.name}.`,b);netDirty=true;save();return true}
function dnDone(b,c){dnMemo.t=-9;b.lv=+c.ms[2];if(c.up){msGrowFit(b);dropHouses(boxOf(b),b)}}
/* Fenster: drei Karten mit Bild, Stufe, Wirkung */
const dmEl=$('dm');let dmMode='dn';   // 'dn' = Dienste, 'sp' = Stadien (13d-sport.js), dasselbe Fenster
const dnOpenQ=()=>dmEl.style.display==='block';
function closeDn(){dmEl.style.display='none'}
function openDn(){if(!blds.length)return;dnUpdate();dmEl.style.display='block';
  const w=dmEl.offsetWidth,h=dmEl.offsetHeight;dmEl.style.left=Math.max(8,(innerWidth-w)/2)+'px';dmEl.style.top=Math.max(8,(innerHeight-h)/2)+'px';snd('klick')}
function dnUpdate(){dmEl.classList.toggle('mkw',dmMode==='mk');if(dmMode==='mk')return mkUpdate();if(dmMode==='sp')return spUpdate();if(dmMode==='ld')return ldUpdate();$('dmT').textContent='Neuer Dienst';const L=$('dmL'),n=dnPend(),site=msSite();L.innerHTML='';
  $('dmI').textContent=n>0?(n>1?`Du hast ${n} Dienstpunkte. Ein Punkt baut oder erweitert ein Gebäude, die anderen bleiben dir erhalten.`:'Du hast einen Dienstpunkt. Er baut oder erweitert ein Gebäude.'):'Gerade ist kein Dienstpunkt frei. Der nächste kommt bei '+(DN_POP.find(p=>p>popTotal())||'-')+' Einwohnern.';
  for(const T of DN_T){const cur=dnLv(T),nx=cur+1,full=nx>5;
    const bt=document.createElement('button'),ok=!full&&n>0&&!site;bt.className='rmB dmC'+(ok?' ok':'');
    const cv=document.createElement('canvas');cv.width=96;cv.height=72;bt.appendChild(cv);
    const sp=document.createElement('span');
    if(full)sp.innerHTML=`<b>${DN[T].n}</b><small>Voll ausgebaut: ${DN[T].st[4]}</small>`;
    else{const soon=DN[T].soon[nx-1],nw=DN[T].now&&DN[T].now[nx-1];
      sp.innerHTML=`<b>${DN[T].n} · ${cur?'Stufe '+nx:'neu'}</b><small>${DN[T].st[nx-1]}</small><small class="ef">${DN[T].eff.replace('{p}',Math.round(DN[T].pc*nx*100)+' %')}</small>`+(nw?`<small class="ef">${nw}</small>`:'')+(soon?`<small class="sn">Bald: ${soon}</small>`:'')}
    bt.appendChild(sp);
    {const w=document.createElement('img');w.className='dmW';w.alt='';w.src=A.filzUrl({FW:'feuerwehr',PO:'polizei',KH:'krankenhaus'}[T]);bt.appendChild(w)}
    if(!full){const em=document.createElement('em');em.textContent=`${DN_WOOD[nx-1]} Holz`;bt.appendChild(em)}
    const g=cv.getContext('2d');try{const l=Math.min(5,full?5:nx),[w,h]=A.size(T,l,1),s=Math.min(90/w,66/h);g.translate(48,36);g.scale(s,s);A.building(g,T,l,1,0)}catch(e){}
    bt.onclick=()=>{if(!ok){snd('klick');toast(site?'Es läuft schon ein Bau.':n<=0?'Kein Dienstpunkt frei.':'');return}
      if(cur===0){const pl=bt._pl||dnPlan(T);
        if(!pl){snd('fehler');toast(`Für die ${DN[T].n} fand sich kein Platz an deinen Strassen. Baue am Rand der Stadt eine Strasse und versuche es nochmals.`);return}
        if(pl.hit.length&&!bt._pl){bt._pl=pl;snd('klick');const q=bt.querySelector('.ef');if(q){q.style.color='#fbbf24';q.textContent=`Dafür ${pl.hit.length===1?'weicht 1 Haus':'weichen '+pl.hit.length+' Häuser'}. Nochmals tippen zum Bestätigen.`}return}
        if(dnStart(T,pl))closeDn();return}
      if(dnStart(T))closeDn()};
    L.appendChild(bt)}}
$('dmX').onclick=closeDn;
/* Knopf auf dem Bildschirm und Fenster einmal pro neuem Punkt */
function dnUi(){const bt=$('dnBuy');if(!bt)return;const n=dnPend(),show=n>0&&!!G.market&&!msSite()&&(G.ms||[]).includes('A');bt.hidden=!show;if(show)bt.textContent=n>1?`Dienst wählen · ${n} Punkte`:'Dienst wählen · 1 Punkt';
  if(dnOpenQ())dnUpdate()}
$('dnBuy').addEventListener('click',e=>{e.stopPropagation();dnOpenQ()&&dmMode==='dn'?closeDn():(dmMode='dn',openDn())});
function dnTick(pop){
  const e=dnEarned(pop);if(e<=0||!G.market)return;
  if((G.dnAsk||0)>=e)return;
  // neuer Punkt: Fenster einmal von selbst öffnen, wenn ruhig; sonst bleibt der Knopf
  if(msSite()||dnPend()<=0)return;
  const v=id=>{const n=$(id);return n&&(n.style.display==='flex'||n.style.display==='block')};
  const frei=!document.body.classList.contains('menu')&&!$('start').classList.contains('on')&&!tutEl.classList.contains('on')&&!v('aw')&&!v('menu')&&!v('help')&&!v('dlg')&&!v('rm')&&!v('hm')&&!v('vm')&&!v('bm')&&!v('dm');
  if(!frei)return;
  G.dnAsk=e;dmMode='dn';openDn();toast(dnPend()>1?'Neue Dienstpunkte: Wähle, welches Gebäude als Nächstes entstehen soll.':'Ein Dienstpunkt ist frei: Wähle ein Gebäude.')}
