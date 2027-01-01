/* ================= Meilensteine =================
   Einwohnerschwelle -> Baustelle -> Holz -> Timer (ab letzter Lieferung) -> fertig.
   Solange ein Meilenstein ansteht, entstehen neue Häuser nur mit 1/3 Tempo (Ausbauten laufen normal). */
const MS=[
  {id:'A',pop:20,wood:20,dur:60,name:'Gemeindehaus',unl:'Steuern, Dorfmarkt kaufen',info:'Klicke aufs Gemeindehaus, um Steuern einzusammeln. Jetzt kannst du den Dorfmarkt kaufen.'},
  {id:'M',pop:0,wood:8,dur:60,name:'Dorfmarkt',buy:true},
  {id:'K',pop:60,wood:40,dur:120,name:'Kirche',unl:'Kreisel und Ampeln'},
  {id:'H2',pop:100,wood:30,dur:90,name:'Steg mit Lagerhaus',info:'Wird Holz oder Nahrung knapp, bringen Boote Nachschub.'},
  {id:'A2',pop:80,wood:40,dur:90,name:'Grösseres Gemeindehaus',after:'A',unl:'Mehr Steuern, grösseres Lager'},
  {id:'E',pop:120,wood:60,dur:180,name:'Schule',unl:'Familienhäuser wachsen schneller'},
  {id:'SA',pop:150,wood:70,dur:150,name:'Sägewerk',unl:'Stämme werden zu mehr Brettern, eigenes Lager',info:'Holzfäller liefern ihre Stämme jetzt dem Sägewerk. Es sägt daraus Bretter und fährt sie zum Markt.'},
  {id:'S1',pop:200,wood:100,dur:240,name:'Bahnhaltestelle',unl:'Hauptstrasse',info:'Personenzüge halten hier, es ziehen mehr Leute zu.'},
  {id:'K2',pop:250,wood:80,dur:150,name:'Dorfkirche',after:'K',unl:'Kirchturm mit Spitze und grosser Kirchhof',info:'Die Kirche bekommt einen Turm, der Kirchhof wächst bis zu den Strassen.'},
  {id:'H3',pop:300,wood:80,dur:180,name:'Hafen',info:'Frachtschiffe bringen mehr Nachschub.'},
  {id:'A3',pop:350,wood:150,dur:300,name:'Rathaus',after:'A2',unl:'Stadtblöcke, mehr Steuern',info:'Nachbarhäuser im Zentrum verschmelzen zu Stadtblöcken.'},
  {id:'S2',pop:450,wood:140,dur:240,name:'Bahnhof',after:'S1',info:'Längere Personenzüge, mehr Zuzug.'},
  {id:'S1b',pop:550,wood:80,dur:180,name:'zweite Haltestelle',soft:true,after:'S2'},
  {id:'A4',pop:600,wood:180,dur:300,name:'Rathaus mit Turm',after:'A3',unl:'Mehr Steuern, grösseres Lager'},
  {id:'K3',pop:700,wood:200,dur:300,name:'Stadtkirche',after:'K2',unl:'Zwillingstürme, Vorplatz und Kirchgarten',info:'Aus der Dorfkirche wird ein Münster mit Vorplatz.'},
  {id:'S3',pop:750,wood:240,dur:360,name:'Hauptbahnhof',after:'S2'},
  {id:'A5',pop:900,wood:240,dur:360,name:'Stadthaus',after:'A4',unl:'Höchste Steuern, grösstes Lager'},
  {id:'MK1',pop:1100,wood:160,dur:260,name:'Galerie',after:'A5',unl:'Kunstmuseum: Meisterwerke finden und aufhängen',info:'Klicke aufs Museum, um Meisterwerke aufzuhängen. Die Stadt findet mit der Zeit neue Werke.'},
  {id:'Z',pop:1200,wood:300,dur:420,name:'Zoo',after:'A5',unl:'Giraffen, Elefanten, Löwen und Pinguine',info:'Die Leute fahren gern in den Zoo.'},
  {id:'FP',pop:1500,wood:400,dur:480,name:'Flugplatz',after:'Z',unl:'Kleinflugzeuge starten und landen',info:'Auf der Wiese neben der Piste landen kleine Flugzeuge.'},
  {id:'MK2',pop:1850,wood:300,dur:420,name:'Kunstmuseum',after:'MK1',unl:'Zweiter Saal «Natur und Licht», mehr Wandplätze',info:'Das Museum wird grösser, es gibt mehr Platz für Meisterwerke.'},
  {id:'FP2',pop:2500,wood:700,dur:600,name:'Flughafen',after:'FP',unl:'Jets starten und landen',info:'Mit Terminal, Tower und gepflasterter Piste.'},
  {id:'MK3',pop:2800,wood:520,dur:600,name:'Grosses Museum',after:'MK2',unl:'Dritter Saal «Moderne», Kuppel, Café-Garten',info:'Mit Kuppel, Glashalle, Brunnen und Café-Garten.'},
];
/* Philipp 17.12.: Zuerst entsteht das Gemeindehaus (bei 3 verbundenen Höfen), den Dorfmarkt kauft man danach (Preis MKT_PREIS, Vorschlag). */
const MKT_PREIS=200;
const MSD=Object.fromEntries(MS.map(m=>[m.id,m]));
const msSite=()=>blds.find(b=>b.cons&&b.cons.ms);
const msNext=()=>MS.find(m=>!m.soft&&!(G.ms||[]).includes(m.id));
function msCap(){const m=msNext();return !!m&&m.id!=='M'&&!(m.id==='A'&&!G.market)&&popTotal()>=m.pop}
/* Dorfmarkt kaufen */
function mktBuy(){if(G.market||G.mBuy||msSite()||!(G.ms||[]).includes('A'))return;
  if(money<MKT_PREIS){snd('fehler');toast(`Dafür fehlen noch ${fr(MKT_PREIS-money)}.`);return}
  money-=MKT_PREIS;G.mBuy=1;snd('upgrade');toast('Der Dorfmarkt wird gekauft. Gleich beginnt der Bau.');save()}
function consFor(m){const per=Math.max(4,Math.round(m.wood/10)),need=Math.max(1,Math.ceil(m.wood/per));return{ms:m.id,need,per,sent:0,got:0,t0:now,dur:m.dur,fin:0}}
const fmtT=r=>`${Math.floor(r/60)}:${String(Math.floor(r%60)).padStart(2,'0')}`;
let msFail=0;
/* Liegt eine Strasse über einer Meilenstein-Baustelle (alter Spielstand), wird die Baustelle auf ein freies Grundstück verschoben, nie gelöscht */
function msRescue(b,HE,mkt){
  if(!/^(FP|SA|FW|PO|KH|FS|AF|DS|MK|[KEZ])$|^A$/.test(b.t)||b.poly||b.cons.up||!mkt||!HE.length)return;
  const Bx=boxOf(b);if(!edges.some(e=>roadInBox(e,Bx,HW[e.lv]-1)))return;
  const L=findLot(b.t,HE,mkt);if(!L)return;
  b.x=L.x;b.y=L.y;b.seed=L.seed;b.a=Math.atan2(L.ay-L.y,L.ax-L.x);b.acc=null;b.cons.noAcc=0;
  clearTrees(L.x,L.y,L.r+4);poof(b.x,b.y,0);toast('Die Baustelle lag auf einer Strasse und wurde auf ein freies Grundstück verschoben.',b);netDirty=true}

function msTick(pop,lf,HE,mkt){
  if(!G.ms)G.ms=[];
  if(!G.ms.includes('SA')&&blds.some(b=>b.t==='SA'&&!b.cons))G.ms.push('SA'); // alter Spielstand: Sägewerk stand schon
  {const sb=msSite();if(sb){msRescue(sb,HE,mkt);return}}
  if(msRetry(pop,HE,mkt))return;
  const m=msNext(),okAfter=q=>!q.after||G.ms.includes(q.after);
  const sm=MS.find(q=>q.soft&&!G.ms.includes(q.id)&&pop>=q.pop&&okAfter(q));
  if(sm&&(!m||pop<m.pop||m.id==='M')&&msStart(sm,mkt,HE))return;
  if(!m)return;
  const ready=m.id==='M'?!!G.mBuy&&HE.length>0:m.id==='A'&&!mkt?lf>=3&&HE.length>0:pop>=m.pop&&okAfter(m)&&!!mkt;
  if(!ready)return;
  if(msStart(m,mkt,HE)){msFail=0;return}
  // findet sich dauerhaft kein Platz, blockiert der Meilenstein das Wachstum nicht ewig
  if(/^[SH]/.test(m.id)){if(++msFail%40===1&&msFail>1)toast(/^S[23]$/.test(m.id)?`Für den ${m.name} fehlt an der Bahn Platz: Strassen liegen zu nah an den Gleisen. Verlege oder lösche eine Strasse neben der Haltestelle, dann wird weitergebaut.`:`Für ${m.name==='Hafen'||m.name.startsWith('Steg')?'den '+m.name:'die '+m.name} fehlt gerade Platz. Räume Wege in der Nähe frei, dann geht es weiter.`);return}
  if(++msFail>25){msFail=0;G.ms.push(m.id);msSkipAdd(m.id);toast(`Für ${m.name} fand sich kein Platz. Das Dorf wächst vorerst ohne weiter, der Bau wird später nochmals versucht.`)}
}
/* Sicherung: Übersprungene Meilensteine (kein Platz, Vorgänger fehlte, alter Spielstand) werden gemerkt (G.msSkip) und alle ~60 s nochmals versucht,
   sobald keine Baustelle läuft und die Einwohnerzahl reicht. Gelingt der Start, zählt der Meilenstein wieder als offen, bis er wirklich fertig ist. */
function msSkipAdd(id){if(!G.msSkip)G.msSkip=[];if(!G.msSkip.includes(id))G.msSkip.push(id)}
let msRetryT=0;
function msRetry(pop,HE,mkt){
  if(!G.ms||!mkt||!HE.length||msSite()||now<msRetryT)return false;
  msRetryT=now+60;
  // Gesundheitscheck: Grundgebäude als fertig vermerkt, aber weder Gebäude noch Baustelle vorhanden
  for(const id of['K','E','Z','FP','SA'])if(G.ms.includes(id)&&!blds.some(b=>b.t===id)&&(G.msSkip||[]).indexOf(id)<0)msSkipAdd(id);
  if(!G.msSkip||!G.msSkip.length)return false;
  for(const id of G.msSkip.slice()){const m=MSD[id];if(!m){G.msSkip=G.msSkip.filter(i=>i!==id);continue}
    if(pop<m.pop||(m.after&&!G.ms.includes(m.after)))continue;
    // schon vorhanden? Dann nur noch aus der Liste nehmen
    const T=/^(K|E|Z|FP|SA)$/.test(id)?id:id==='FP2'?'FP':/^MK/.test(id)?'MK':id[0]==='H'?(byId(G.dock)||{}).t:id[0],lv=/^(K|E|Z|FP|SA)$/.test(id)?0:id==='FP2'?2:+id.slice(-1);
    const have=!!T&&/^(K|E|Z|FP|SA|K[23]|A[2-5]|FP2|H[23]|S[23]|MK[123])$/.test(id)&&blds.some(b=>b.t===T&&!b.cons&&(b.lv||1)>=Math.max(lv,1));
    if(have){G.msSkip=G.msSkip.filter(i=>i!==id);continue}
    if(msStart(m,mkt,HE)){G.msSkip=G.msSkip.filter(i=>i!==id);toast(`Nachgeholt: ${m.name} wird jetzt gebaut.`);return true}}
  return false}

function dropHouses(B,self){const gone=blds.filter(o=>o!==self&&'RCIBX'.includes(o.t)&&!o.sub&&!o.cons&&boxHit(B,boxOf(o),0));if(!gone.length)return;
  const ids=new Set(gone.map(o=>o.id));for(const o of gone)poof(o.x,o.y,0);blds=blds.filter(o=>!ids.has(o.id));cars=cars.filter(c=>!ids.has(c.src.id)&&!ids.has(c.dst.id));netDirty=true}
function msStart(m,mkt,HE){
  const c=consFor(m);let b=null,msg='';
  if(m.id==='M'){b=placeMarketSite(HE,farms());if(!b)return false;G.res.wood=Math.max(G.res.wood,c.need*c.per);msg='Wo die Wege zusammenlaufen, entsteht ein Dorfmarkt. Die Bretter kommen von der Anlegestelle.'}
  else if(m.id==='A'&&!mkt){b=placeMarketSite(HE,farms(),'A');if(!b)return false;G.civic=b.id;G.res.wood=Math.max(G.res.wood,c.need*c.per);msg='Wo die Wege zusammenlaufen, entsteht das Gemeindehaus. Die Bretter kommen von der Anlegestelle.'}
  else if(/^A\d$/.test(m.id)){b=byId(G.civic);if(!b||!growOk(b,+m.id[1]))return false;c.up=true;msg=`Das Gemeindehaus wird ausgebaut: ${m.name}.`}
  else if(m.id==='K'||m.id==='E'||m.id==='Z'||m.id==='FP'||m.id==='SA'||m.id==='A'||m.id==='MK1'){const T=m.id==='MK1'?'MK':m.id;let L=findLot(T,HE,mkt);if(!L&&T==='MK'&&msFail>5)L=dnFree(T);if(!L)return false;b=mkB(T,L.x,L.y);b.seed=L.seed;b.a=Math.atan2(L.ay-L.y,L.ax-L.x);blds.push(b);clearTrees(L.x,L.y,L.r+4);msg=`Bei ${m.pop} Einwohnern beginnt der Bau: ${m.name}.`}
  else if(/^MK[23]$/.test(m.id)){b=blds.find(o=>o.t==='MK'&&!o.cons&&!o.dead);if(!b||!growOk(b,+m.id[2]))return false;c.up=true;msg=`Das Museum wird ausgebaut: ${m.name}.`}
  else if(/^K[23]$/.test(m.id)){b=blds.find(o=>o.t==='K'&&!o.cons);if(!b||!growOk(b,+m.id[1]))return false;c.up=true;msg=`Die Kirche wird ausgebaut: ${m.name}.`}
  else if(m.id==='FP2'){b=blds.find(o=>o.t==='FP'&&!o.cons);if(!b||!growOk(b,2))return false;c.up=true;msg=`Der Flugplatz wird ausgebaut: ${m.name}.`}
  else if(m.id[0]==='H'){b=byId(G.dock);if(!b)return false;c.up=true;msg=`Am Fluss wird gebaut: ${m.name}.`}
  else if(m.id==='S1'||m.id==='S1b'){
    if(!rails&&m.id==='S1'){rails=genRails(blds);if(rails){G.railV=2;railsAdopt()}}
    if(!rails){if(m.id==='S1'){placeStation();if(G.station){G.ms.push('S1');return true}}return false}
    let f=stationSpot(m.id==='S1b');if(!f)return false;{const r=flattenRails(f.rs);if(r!=null)f=stationFit(r,f.side,1)}dropHouses(f.box,null);
    b=mkB('S',f.x,f.y);b.a=f.a;b.fixedA=true;b.rs=f.rs;b.side=f.side;b.seed=1;blds.push(b);clearTrees(f.x,f.y,Math.max(f.w,f.d)/2+4);
    msg=m.id==='S1'?'An der Bahnlinie entsteht eine Haltestelle. Verbinde die Baustelle mit einer Strasse.':'Ein zweiter Halt an der Bahnlinie wird gebaut. Verbinde die Baustelle mit einer Strasse.'}
  else if(/^S[23]$/.test(m.id)){b=byId(G.station);if(!b||b.rs==null||!rails)return false;const lv=+m.id[1];let to=null;
    // erst nahe beim alten Halt, dann weiter entlang der Bahn suchen (bis 240 px), damit Strassen den Ausbau nicht dauerhaft blockieren
    for(let k=0;k<=30&&!to;k++){const ds=(k%2?1:-1)*Math.ceil(k/2)*16,rs=clamp(b.rs+ds,30,rails.len-30),f=stationFit(rs,b.side,lv);if(stationOk(f,b)&&stationDev(rs)<=26)to={x:f.x,y:f.y,rs}}
    if(!to)return false;c.up=true;c.to=to;msg=`Der Bahnhof wird ausgebaut: ${m.name}.`}
  if(!b)return false;
  b.cons=c;snd('baustelle',{x:b.x,y:b.y});poof(b.x,b.y,0);toast(msg,b);netDirty=true;return true}
function msDone(b,c){const m=MSD[c.ms]||{name:'Bau'};msJust={id:c.ms,t:now};if(!G.ms.includes(c.ms))G.ms.push(c.ms);b.cons=null;b.born=now;b.needW=0;let msg=`${m.name} ist fertig.`;
  if(c.ms==='M'){G.market=b.id;G.mSite=0;G.mBuy=0;G.res.food=Math.max(G.res.food,20);G.res.wood=Math.max(G.res.wood,20);msg='Der Dorfmarkt ist fertig. Neu: Strasse und Bäume. Häuser brauchen ab jetzt Nahrung von den Höfen.'}
  else if(c.ms==='A'){G.civic=b.id;G.tax=0;if(!G.market)msg=`${m.name} ist fertig. Klicke darauf, um Steuern einzusammeln. Neu: Dorfmarkt kaufen (${MKT_PREIS}).`}
  else if(/^(FW|PO|KH)\d$/.test(c.ms))dnDone(b,c);
  else if(/^MK\d$/.test(c.ms))mkDone(b,c);
  else if(/^(FS|AF|DS)1$/.test(c.ms))spDone(b,c);
  else if(/^A\d$/.test(c.ms)){b.lv=+c.ms[1];msGrowFit(b);dropHouses(boxOf(b),b)}
  else if(/^K[23]$/.test(c.ms)){b.lv=+c.ms[1];msGrowFit(b);dropHouses(boxOf(b),b);b._gk=null}
  else if(c.ms==='FP2'){b.lv=2;msGrowFit(b);dropHouses(boxOf(b),b)}
  else if(c.ms[0]==='H'){b.lv=+c.ms[1];msGrowFit(b);dropHouses(boxOf(b),b)}
  else if(c.ms==='SA'){if(!G.hintSA)G.hintSA=1}
  else if(c.ms==='S1'){G.station=b.id;msg='Die Bahnhaltestelle ist fertig.'}
  else if(c.ms==='S1b'){G.station2=b.id}
  else if(/^S[23]$/.test(c.ms)){if(c.to){const r=flattenRails(c.to.rs),rs=r!=null?r:c.to.rs,f=stationFit(rs,b.side,+c.ms[1]);b.x=f.x;b.y=f.y;b.a=f.a;b.rs=rs}b.lv=+c.ms[1];dropHouses(boxOf(b),b)}
  if(c.ms==='A'&&!G.market){}else{if(m.unl)msg+=` Neu: ${m.unl}.`;if(m.info)msg+=' '+m.info}
  toast(msg,b);poof(b.x,b.y,1);snd('freischaltung');snd('gebaeude',{typ:b.t,x:b.x,y:b.y});dirty=netDirty=true}
function msDraw(){const L=msLabel();if(!L)return;const b=L.b,[w,d]=sz(b),k=1/Math.max(.55,cam.z);
  ctx.save();ctx.translate(b.x,b.y-Math.max(w,d)/2-10);ctx.scale(k,k);ctx.font='600 11px Inter,system-ui,sans-serif';const tw=ctx.measureText(L.t).width+16;
  ctx.fillStyle='rgba(13,16,18,.86)';ctx.beginPath();ctx.roundRect(-tw/2,-11,tw,22,11);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(-tw/2+8,7,tw-16,2);ctx.fillStyle=L.done?'#4ade80':'#e0a63a';ctx.fillRect(-tw/2+8,7,(tw-16)*Math.min(1,L.p),2);
  ctx.fillStyle=b.acc?'#f2f0ea':'#fca5a5';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(L.t,0,-1);ctx.restore()}
function msLabel(){const b=msSite();if(!b)return null;const c=b.cons,m=MSD[c.ms]||{name:'Bau'};
  if(!b.acc)return{b,t:'Strasse fehlt',long:`Verbinde die Baustelle (${m.name}) mit einer Strasse.`,p:0};
  if(c.fin){const r=Math.max(0,c.dur-(now-c.fin));return{b,t:fmtT(r),long:`${m.name}: fertig in ${fmtT(r)}.`,p:.5+.5*Math.min(1,(now-c.fin)/c.dur),done:1}}
  return{b,t:`${c.got*c.per} / ${c.need*c.per} Holz`,long:`${m.name} im Bau: ${c.got*c.per} von ${c.need*c.per} Holz geliefert.`,p:.5*c.got/c.need}}
