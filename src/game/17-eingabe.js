/* ================= Eingabe ================= */
const tip=$('tip');
const isOpen=t=>t===4||t===1||t===0||((t===2||t===5)&&!!G.market)||((t===6||t===7)&&!!G.market&&(G.ms||[]).includes('K'))||(t===3&&!!G.station);
const CTRL={6:['R',120,'Kreisel'],7:['L',60,'Ampel']};
function pickNode(x,y,r){let best=null,bd=r;for(const n of nodes){const d=hyp(n.x-x,n.y-y);if(d<bd&&(n.k||(adj.get(n.id)||[]).length>=3)){bd=d;best=n}}return best}
function pickB(x,y){let best=null,bd=1e9;for(const b of blds){const d=hyp(b.x-x,b.y-y);if(d<rad(b)+3&&d<bd){bd=d;best=b}}return best}
function worldAt(e){const r=cv.getBoundingClientRect();return[cam.x+(e.clientX-r.left)/r.width*VW/cam.z,cam.y+(e.clientY-r.top)/r.height*VH/cam.z]}
function tipText(x,y){
  if(stroke&&stroke.plan){const pl=stroke.plan,lack=money<pl.cost?`<br>Es fehlen noch ${fr(pl.cost-money)}. Lieferungen bringen mehr.`:'';
    if(pl.kind==='up')return pl.list.length?`Ausbauen zu ${NAMES[tool]} · ${fr(pl.cost)}${lack}`:`Schon ${NAMES[tool]} oder besser`;
    if(pl.blocked)return pl.blocked;const L=cumOf(pl.pts).slice(-1)[0],w=waterLen(pl.pts);return `${w>4?'Weg mit Brücke':NAMES[tool]} · ${Math.round(L/4)} m · ${fr(pl.cost)}${lack}`+(pl.houses?`<br>${pl.houses===1?'Ein Gebäude weicht':pl.houses+' Gebäude weichen'} dem Weg.`:'')}
  const b=pickB(x,y);
  if(b){let s=`<b>${b.sub?SUBN[b.sub]:TYPEN[b.t][Math.min(b.lv,TYPEN[b.t].length)-1]}</b>`;
    if(b.sub)s+='<br>War früher ein Bauernhof. Höfe liefern hierher Nahrung.';
    if(b.t==='HF')s+=linked(b)?(blds.some(o=>o.t==='SA'&&linked(o))?'<br>Liefert Stämme ans Sägewerk, das daraus mehr Bretter sägt.':'<br>Sägt von Hand und liefert Bretter an den Markt (bis +2 pro Fuhre). Ein Sägewerk bringt mehr, es kommt bei 150 Einwohnern.')+`<br>Wald in der Nähe: ${Math.round(forestF(b)*100)} %. Je kleiner der Wald, desto weniger Holz.`+(b.lv>=2?'<br>Forsthaus: pflanzt junge Bäume nach.':'<br>Gefällte Bäume wachsen langsam nach. Ab 150 Einwohnern wird daraus ein Forsthaus, das nachpflanzt.'):'<br>Noch nicht verbunden. Zieh einen Weg bis zum Holzfäller.';
    if(b.t==='SA')s+=`<br>Sägt die Stämme der Holzfäller zu Brettern.<br>Stämme im Lager: ${b.logs||0} / ${saLogCap(b)}<br>Bretter im Lager: ${b.store||0} / ${saStoreCap(b)}`;
    if(b.t==='M')s+=`<br>Nahrungslager: ${Math.floor(G.res.food)} · Jedes neue Haus braucht ${FOOD_R}.`;
    if(b.t==='R'||b.t==='X')s+=` · ${popOf(b)} Einwohner`;
    if(b.t==='R'&&!b.cons)s+=bwTip(b);
    if(b.merging)s+='<br>Wird mit den Nachbarhäusern zu einem Stadtblock umgebaut.';
    if(b.t==='X'&&b.lv<2)s+=G.station?'<br>An einer Hauptstrasse nahe dem Zentrum wird daraus ein Hochhaus.':'<br>Mit der Eisenbahn kann daraus ein Hochhaus werden.';
    if(b.cons)s+=`<br>${b.cons.up?'Wird ausgebaut':'Baustelle'}: ${b.cons.got} von ${b.cons.need} Brett-Lieferungen.`+(b.needW&&now-b.needW<6?' Es fehlt Holz.':'')+(linked(b)?'':' Nicht mit dem Markt verbunden.');
    if(b.t==='F')s+=linked(b)?`<br>Versorgt ${hofEW(b)} Einwohner · ${hofUps(b).length} von ${HOF_UP.length} Ausbauten.<br>${MOB?'Antippen':'Klicken'} für Ausbauten.`:'<br>Verbinde den Hof mit einem Weg zum Markt.';
    if(b.t==='A'&&civic()===b)s+=`<br>Steuern: ${fr(Math.floor(G.tax||0))} von ${fr(Math.floor(taxCap()))} · ${fr(Math.round(taxRate()*60))} pro Minute<br>${MOB?'Antippen':'Klicken'} zum Einsammeln.`;
    if(b.t==='D')s+=b.acc?'<br>Schiffe holen hier die Ernte ab.':'<br>Zieh einen Weg bis nah an die Anlegestelle.';
    if(b.t==='M')s+='<br>Das Herz des Dorfes. Rundherum wachsen Häuser.';
    if(b.t==='S')s+='<br>Hier kommen Züge an. Werkstätten liefern hierher.';
    if(b.t==='FP')s+=`<br>${b.lv>=2?'Jets und kleine Flugzeuge':'Kleine Flugzeuge'} starten und landen. Die Leute schauen gern zu.`;else if(b.t==='Z')s+='<br>Giraffen, Elefanten, Löwen und Pinguine. Die Leute fahren gern hierher.';else if('KEAGTP'.includes(b.t))s+='<br>Gehört zum Ortskern. Die Leute fahren gern hierher.';
    if(b.t==='FW'||b.t==='PO'||b.t==='KH'){const T=b.t;s+=`<br>${DN[T].st[Math.min(4,(b.lv||1)-1)]} · Stufe ${b.lv||1}`+(b.cons?'':`<br>${DN[T].eff.replace('{p}',Math.round(DN[T].pc*(b.lv||1)*100)+' %')}`)}
    if(SP_ALL.includes(b.t)&&!b.cons){const st=SP_T.includes(b.t);s+=st?`<br>${SP_I[b.t].tag}.<br>`+(spMatch(b)?'Spieltag läuft: mehr Steuern und Wachstum, Besucher fahren an.':`Nächster Spieltag in ${fmtT(SP_CYC-((now+(b.seed||0)*.73)%SP_CYC))}.`):'<br>Ein Platz für Sport und Spiel. Er kostet nichts und bringt nichts, er gehört zur Stadt.';s+=`<br>Halten und ziehen zum Verschieben.`}
    if(b.t==='WA'&&!b.cons)s+=waInfo(b);
    if(PK_T.includes(b.t)&&!b.cons)s+=pkInfo(b);
    if(b.t==='MK'&&!b.cons)s+=`<br>${MK_NAME[(b.lv||1)-1]}: ${mkS().f.length} von 12 Meisterwerken gefunden, ${mkHung().length} hängen.<br>${MOB?'Antippen':'Klicken'} zum Kuratieren.`;
    if(b.t==='B')s+=` · ${[0,10,25,60][b.lv]} Arbeitsplätze`;
    if('RCIBX'.includes(b.t)&&b.acc){const e=EM.get(b.acc.e);if(e&&b.lv<3&&b.lv>=e.lv)s+=`<br>Wächst weiter, sobald davor eine ${NAMES[b.lv+1]} liegt.`;else if(b.t==='R'&&b.lv===3&&G.station&&e.lv<3)s+='<br>An einer Hauptstrasse im Zentrum wird daraus ein Stadthaus.';else if(b.g<.4)s+='<br>Viel Stau in der Nähe, wächst langsamer.'}
    if(tool===0)s+='RCIBX'.includes(b.t)?(MOB?'<br>Antippen zum Abreissen.':'<br>Klicken zum Abreissen.'):'<br>Kann nicht abgerissen werden.';
    return s}
  const q=nearEdge(x,y,10);
  if(tool===0){if(q){const w=waterLen(q.e.pts);return `${NAMES[q.e.lv]} abreissen · +${fr(((q.e.len-w)+w*3)*PXCOST[q.e.lv]*.5)}`}if(trees.some(t=>hyp(t.x-x,t.y-y)<t.r+4))return 'Baum fällen';const k=rockAt(x,y);return k?`Stein entfernen · ${fr(rockCost(k))}`:''}
  if(tool===4)return q?`${NAMES[q.e.lv]} · ${MOB?'antippen':'anklicken'} für das Menü`:'';
  if(!isOpen(tool))return tool===3?'Die Hauptstrasse kommt mit der Eisenbahn.':'Kommt mit dem ersten Marktplatz.';
  if(CTRL[tool]){const [k,c,nm]=CTRL[tool],n=pickNode(x,y,24);if(n)return n.k===k?`${nm} entfernen · +${fr(c/2)}`:`${nm} setzen · ${fr(c)}`+(n.k?`<br>Ersetzt ${n.k==='R'?'den Kreisel':'die Ampel'}.`:'');
    if(nodes.some(q=>hyp(q.x-x,q.y-y)<26)||nearEdge(x,y,HW[3]+8))return 'Hier treffen nur zwei Wege zusammen.';
    {const lv=G.station?3:2;return `Fertige Kreuzung mit ${nm} · ${fr(Math.ceil(2*141*PXCOST[lv])+c)}<br>Klick auf freie Wiese, oder auf eine Kreuzung, um sie umzubauen.`}}
  if(q&&q.e.lv<tool)return `Zieh entlang des ${NAMES[q.e.lv]}s, um ihn zur ${NAMES[tool]} auszubauen.`;
  return '';
}
function showTip(e,x,y){const s=tipText(x,y);if(s){tip.innerHTML=s;tip.style.display='block';tip.style.left=Math.min(innerWidth-300,e.clientX+16)+'px';tip.style.top=Math.min(innerHeight-90,e.clientY+18)+'px'}else tip.style.display='none'}
let pan=null;
cv.addEventListener('pointerdown',e=>{closePop();if(e.button===1||e.button===2){e.preventDefault();pan={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,id:e.pointerId};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';stroke=null;tip.style.display='none'}});
cv.addEventListener('pointermove',e=>{if(!pan)return;const r=cv.getBoundingClientRect(),k=VW/r.width/cam.z;cam.x=pan.cx-(e.clientX-pan.x)*k;cam.y=pan.cy-(e.clientY-pan.y)*k;camMoved()});
/* Rechtsklick ohne Ziehen auf einen Hof öffnet das Hof-Menü (Philipp 17.12.) */
const endPan=e=>{if(pan&&e.button===2&&e.type==='pointerup'&&hyp(e.clientX-pan.x,e.clientY-pan.y)<6){const[wx,wy]=worldAt(e),fb=pickB(wx,wy);if(tool===4&&fb&&(fb.t==='F'||(fb.t==='D'||fb.t==='SA'||fb.t==='HF')&&!fb.cons))openFarmMenu(fb,e.clientX,e.clientY);
    /* Rechtsklick auf nichts wählt das Werkzeug ab (Philipp 21.12.) */
    else if(tool!==4&&!fb)setTool(4)}
  if(pan&&(e.button===1||e.button===2||e.type!=='pointerup')){pan=null;cv.style.cursor=''}};
cv.addEventListener('pointerup',endPan);cv.addEventListener('pointercancel',endPan);
cv.addEventListener('wheel',e=>{e.preventDefault();const [wx,wy]=worldAt(e),r=cv.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height;
  const d=e.deltaMode===1?e.deltaY*33:e.deltaY;cam.z=clamp(cam.z*Math.exp(-d*.0015),zMin(),ZMAX);cam.x=wx-fx*VW/cam.z;cam.y=wy-fy*VH/cam.z;camMoved();if(hoverP)hoverP=worldAt(e)},{passive:false});
function zoomBy(f){const cx=cam.x+VW/cam.z/2,cy=cam.y+VH/cam.z/2;cam.z=clamp(cam.z*f,zMin(),ZMAX);cam.x=cx-VW/cam.z/2;cam.y=cy-VH/cam.z/2;camMoved()}
let lastPtr=[0,0];
function primDown(e){lastPtr=[e.clientX,e.clientY];if(e.button!==0||pan)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}ptrC=[e.clientX,e.clientY];try{window.SND&&SND.start()}catch(_){}
  const [x,y]=worldAt(e);if(mv&&mv.armed){mvHandle(x,y);return}if(hofPlace){hofPlaceClick(e,x,y);return}if(ldClick(x,y))return;if(tool===4){if(e.pointerType==='mouse'){if(mvPressMouse(e,x,y))return;tInfo(e.clientX,e.clientY)}return}
  if(tool===0){const n=pickNode(x,y,14);if(n&&n.k){money+=CTRL[n.k==='R'?6:7][1]/2;n.k=null;poof(n.x,n.y,0);snd('abriss');dirty=netDirty=true;save();return}demolishAt(x,y);save();return}
  if(CTRL[tool]){if(!isOpen(tool))return;placeCtrl(x,y);save();return}
  if(!isOpen(tool)){snd('fehler');return}
  const sn=snapAt(x,y,snapR()),p=sn?snapPt(sn):[x,y];
  stroke={raw:[p],plan:null};showTip(e,x,y)}
cv.addEventListener('pointerdown',primDown);
let ptrC=null;
function edgeScroll(dt){if(!stroke||!ptrC||pan)return;const r=cv.getBoundingClientRect(),M=70,px=ptrC[0]-r.left,py=ptrC[1]-r.top;
  const f=d=>d<M?Math.pow(1-Math.max(0,d)/M,2):0,vx=f(r.width-px)-f(px),vy=f(r.height-py)-f(py);if(!vx&&!vy)return;
  const sp=700*dt/cam.z,ox=cam.x,oy=cam.y;cam.x+=vx*sp;cam.y+=vy*sp;camMoved();if(cam.x===ox&&cam.y===oy)return;
  const [x,y]=worldAt({clientX:ptrC[0],clientY:ptrC[1]});hoverP=[x,y];const l=stroke.raw[stroke.raw.length-1];if(hyp(x-l[0],y-l[1])>5){stroke.raw.push([x,y]);stroke.plan=planStroke(stroke.raw,tool)}}
cv.addEventListener('pointermove',primMove);
function primMove(e){ptrC=[e.clientX,e.clientY];if(pan)return;const [x,y]=worldAt(e);hoverP=[x,y];if(e.pointerType==='mouse'&&mvDragMove(e,x,y))return;if(e.pointerType==='mouse'&&tool===4&&!stroke&&!mv){const pb=pickB(x,y);cv.style.cursor=mvAble(pb)?'grab':'';cv.dataset.z=pb&&pb.t==='F'&&hofReady(pb)?'ernte':''}else if(cv.dataset.z)cv.dataset.z='';
  if(stroke){const l=stroke.raw[stroke.raw.length-1];if(hyp(x-l[0],y-l[1])>5){stroke.raw.push([x,y]);stroke.plan=planStroke(stroke.raw,tool);if(Math.random()<.25)snd('zeichnen')}}
  showTip(e,x,y)}
