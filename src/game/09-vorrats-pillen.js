/* ================= Oberfläche v2: Vorrats-Pillen mit Ursachenkette ================= */
const TOOLTIP={1:'Feldweg · günstig, für Höfe',2:'Strasse · mehr Verkehr, grössere Häuser',3:'Hauptstrasse · viel Verkehr, unterquert die Bahn',5:'Bäume pflanzen · 3 Fr.',6:'Kreisel · Klick auf eine Kreuzung',7:'Ampel · Klick auf eine Kreuzung',0:'Abreissen'};
function lockWhy(t){if(t===2||t===5)return 'Kommt mit dem Dorfmarkt';if(t===6||t===7)return 'Kommt mit der Kirche (60 Einwohner)';if(t===3)return 'Kommt mit der Bahnhaltestelle (200 Einwohner)';return 'Noch gesperrt'}
function hudIcons(){for(const b of document.querySelectorAll('.pill'))iconInto(b.querySelector('canvas'),b.dataset.k,28);
  for(const c of document.querySelectorAll('canvas[data-ic]')){const d=Math.min(2,devicePixelRatio||1);c.width=48*d;c.height=30*d;const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);
    g.fillStyle='#93b866';g.fillRect(0,0,48,30);const t=c.dataset.ic;
    try{if(t==='1'||t==='2'||t==='3'){const lv=+t;g.lineCap='butt';A.strokeRoads?A.strokeRoads(g,[{lv,pts:[[-4,17],[52,13]]}]):0}
      else if(t==='5'){for(const [x,y,r,sd] of[[14,16,8,3],[30,13,9,7],[38,21,6,2]]){g.save();g.translate(x,y);A.tree(g,r,sd,0);g.restore()}}
      else if(t==='6'){g.save();A.strokeRoads(g,[{lv:2,pts:[[-4,15],[52,15]]},{lv:2,pts:[[24,-4],[24,34]]}]);g.restore();A.roundabout(g,24,15,2,12)}
      else if(t==='7'){A.strokeRoads(g,[{lv:2,pts:[[-4,15],[52,15]]},{lv:2,pts:[[24,-4],[24,34]]}]);g.save();g.translate(36,5);A.trafficLight(g,2,0);g.restore()}
      else if(t==='0'){g.fillStyle='#2a3036';g.fillRect(0,0,48,30);g.strokeStyle='#f0b429';g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(16,9);g.lineTo(32,23);g.moveTo(32,9);g.lineTo(16,23);g.stroke()}
      else if(t==='4'&&A.handIcon){A.handIcon(g)}
      else if(t==='4'){g.fillStyle='#2a3036';g.fillRect(0,0,48,30);g.strokeStyle='#e8ecef';g.fillStyle='#e8ecef';g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(24,6);g.lineTo(24,24);g.moveTo(13,15);g.lineTo(35,15);g.stroke();
        for(const [x,y,a] of[[24,4,0],[24,26,Math.PI],[11,15,-Math.PI/2],[37,15,Math.PI/2]]){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.lineTo(-3.5,4);g.lineTo(3.5,4);g.closePath();g.fill();g.restore()}}
      else if(t==='ov'){g.lineCap='round';for(const [c2,y] of[['#22c55e',8],['#facc15',15],['#ef4444',22]]){g.strokeStyle=c2;g.lineWidth=4;g.beginPath();g.moveTo(8,y);g.lineTo(40,y);g.stroke()}}}catch(e){}}}
let trendHist=[],popOpen=null,popTarget=null;
function trendOf(k,v){const h=trendHist.length?trendHist[0]:null;if(!h||h[k]==null)return '';const d=Math.round(v-h[k]);return d>0?'+'+d:d<0?String(d):''}
function hudPills(pop,lf,fs){
  const ts=performance.now()/1000;if(!trendHist.length||ts-trendHist[trendHist.length-1].t>3)trendHist.push({t:ts,people:pop,food:G.res.food,wood:G.res.wood,money});while(trendHist.length&&ts-trendHist[0].t>60)trendHist.shift();
  const hasR=!!G.market||!!G.mSite;$('pFood').hidden=!hasR;$('pWood').hidden=!hasR;
  $('sFood').textContent=Math.floor(G.res.food);$('sWood').textContent=Math.floor(G.res.wood);
  const set=(id,k,v,warn)=>{const el=$(id),tr=el.querySelector('.tr');el.classList.toggle('warn',!!warn);if(warn){tr.textContent='fehlt';tr.classList.remove('neg')}else{const t=trendOf(k,v);tr.textContent=t;tr.classList.toggle('neg',t.startsWith('-'))}};
  set('pPeople','people',pop,false);set('pMoney','money',money,false);
  set('pFood','food',G.res.food,now-(G.short.food||-99)<6);set('pWood','wood',G.res.wood,now-(G.short.wood||-99)<6||G.res.wood<4&&blds.some(b=>b.cons&&b.cons.sent<b.cons.need));
  hudEat();if(popOpen)fillPop(popOpen)}
/* Nahrungs-Abzeichen: 5 Häuschen = wie viel der Einwohner die Höfe versorgen (Philipp 23.12.), daneben die Bilanz pro Minute */
const HS_SVG=f=>`<svg viewBox="0 0 20 20" class="${f?'on':''}"><path d="M2 10 10 3l8 7v8H2z"/><rect x="8" y="12" width="4" height="6"/></svg>`;
function hudEat(){const h=$('hFood');if(!h)return;const need=foodNeed(),sup=foodSupply();
  if(need<=0){h.innerHTML='';return}
  const f=Math.max(0,Math.min(5,Math.round(5*Math.min(1,sup/need)))),d=Math.round(sup-need),k=f+'|'+d;if(h.dataset.k===k)return;h.dataset.k=k;
  h.innerHTML=[0,1,2,3,4].map(i=>HS_SVG(i<f)).join('')+`<b class="${d<0?'neg':''}">${d>0?'+'+d:d<0?'−'+(-d):'0'}</b>`}
function chainFor(k){const L=[];let fix='',tgt=null,sub='';const pop=popTotal();
  if(k==='wood'){const hf=blds.filter(b=>b.t==='HF'),sa=blds.filter(b=>b.t==='SA'),sites=blds.filter(b=>b.cons&&b.cons.sent<b.cons.need);
    const ff=hf.length?hf.reduce((a,b)=>a+forestF(b),0)/hf.length:0;
    L.push(hf.length?[ff>.6?'ok':'bad','Wald beim Holzfäller',ff>.6?'genug Bäume':`nur ${Math.round(ff*100)} %, wächst nach`]:['idle','Wald','noch kein Holzfäller']);
    const hfl=hf.filter(linked);L.push(!hf.length?['idle','Holzfäller',pop<20?'kommt bei 20 Einwohnern':'entsteht bald am Waldrand']:hfl.length?['ok','Holzfäller',`${hfl.length} verbunden`]:['bad','Holzfäller','keine Strasse zum Dorf']);
    if(hf.length&&!hfl.length){fix='Zieh einen Weg vom Holzfäller zu deinem Wegnetz.';tgt=hf[0]}
    L.push(!sa.length?['idle','Sägewerk',pop<150?'kommt bei 150 Einwohnern':'wird als Meilenstein gebaut']:sa.some(linked)?['ok','Sägewerk',`sägt Bretter, ${Math.floor(sa[0].logs||0)} Stämme im Lager`]:['bad','Sägewerk','nicht verbunden']);
    if(sa.length&&!sa.some(linked)&&!fix){fix='Verbinde das Sägewerk mit einer Strasse.';tgt=sa[0]}
    L.push(sites.length?[G.res.wood<4?'bad':'ok','Baustellen',`${sites.length} warten auf Bretter`]:['idle','Baustellen','keine offen']);
    L.push(['idle','Lager',`${Math.floor(G.res.wood)} von ${woodCap()}`]);
    if(!fix&&G.res.wood<4&&hfl.length){fix=ff<.6?'Der Wald ist ausgedünnt. Er wächst nach, ein Forsthaus pflanzt schneller nach.':'Holz ist unterwegs. Mehr Holzfäller kommen mit mehr Einwohnern.';tgt=hfl[0]}
    sub=sites.length?`${sites.length} Baustelle${sites.length>1?'n':''} warten. Sonst läuft alles weiter.`:'Holz brauchen Baustellen und grössere Häuser.'}
  else if(k==='food'){const mk=byId(G.market),shops=blds.filter(b=>b.sub);
    L.push([lcount(farms())>0?'ok':'bad','Höfe',`${lcount(farms())} von ${farms().length} verbunden`]);
    const un=farms().filter(f=>!linked(f));if(un.length){fix='Verbinde den wartenden Hof mit deinem Wegnetz.';tgt=un[0]}
    L.push(mk?[linked(mk)?'ok':'bad','Markt',linked(mk)?'nimmt Ernte an':'nicht verbunden']:['idle','Markt','noch keiner']);
    L.push(shops.length?['ok','Läden',`${shops.length} im Dorf`]:['idle','Läden','entstehen aus Höfen']);
    L.push([now-(G.short.food||-99)<6?'bad':'ok','Neue Häuser',now-(G.short.food||-99)<6?'warten auf Nahrung':'werden versorgt']);
    if(!fix&&now-(G.short.food||-99)<6){fix='Mehr verbundene Höfe bringen mehr Nahrung. Neue Höfe entstehen, sobald alle verbunden sind.'}
    sub='Jedes neue Haus braucht Nahrung von den Höfen.'}
  else if(k==='people'){const nm=msNext(),L2=msLabel();L.push(['ok','Einwohner',String(pop)]);if(L2){L.push(['bad','Baustelle',L2.t]);fix=L2.long;tgt=L2.b}else if(nm){L.push(['idle',`Nächster Meilenstein`,`${nm.name} bei ${nm.pop}`])}
    sub=msCap()?'Bis der Meilenstein fertig ist, wächst die Stadt langsamer.':'Die Stadt wächst entlang deiner Wege.'}
  else{L.push(['ok','Kasse',fr(money)]);L.push(['idle','Lieferungen',trips.toLocaleString('de-CH')]);if(civic()){L.push(['idle','Steuern',`${fr(Math.round(taxRate()*60))} / Min.`]);L.push(['idle','Im Gemeindehaus',fr(Math.floor(G.tax||0))]);sub='Klicke aufs Gemeindehaus, um die Steuern einzusammeln.'}else sub=G.civic?'Das Gemeindehaus wird ausgebaut.':'Geld bringt der Export: Das Boot kauft, was an der Anlegestelle lagert.'}
  return{L,fix,tgt,sub}}
const lcount=a=>a.filter(linked).length;
const POPN={people:'Einwohner',food:'Nahrung',wood:'Holz',money:'Geld'};
function fillPop(k){const c=chainFor(k),warn=$(k==='people'?'pPeople':k==='money'?'pMoney':k==='food'?'pFood':'pWood').classList.contains('warn');
  $('popT').textContent=POPN[k]+(warn?' fehlt':'');$('popS').textContent=c.sub;
  $('popC').innerHTML='';for(const [st,n,info] of c.L){const li=document.createElement('li');li.className=st;li.innerHTML='<i></i><b style="font-weight:500"></b><span></span>';li.querySelector('b').textContent=n;li.querySelector('span').textContent=info;$('popC').appendChild(li)}
  $('popF').innerHTML='';if(c.fix){const b=document.createElement('b');b.textContent='Nächster Schritt: ';$('popF').append(b,c.fix)}
  popTarget=c.tgt;const go=$('popGo');go.hidden=!c.tgt;go.classList.toggle('calm',!warn);if(c.tgt)go.textContent=`Zur Stelle springen`}
function openPop(k,btn){if(popOpen===k){closePop();return}popOpen=k;const p=$('pop');p.hidden=false;iconInto(p.querySelector('.ph canvas'),k,44);
  const br=btn.getBoundingClientRect(),pr=$('pop').parentElement.getBoundingClientRect();p.style.left=(br.left+br.width/2-pr.left)+'px';fillPop(k)}
function closePop(){popOpen=null;const p=$('pop');if(p)p.hidden=true}
function jumpTo(x,y){cam.z=Math.max(cam.z,Math.min(ZMAX,1.4));cam.x=x-VW/cam.z/2;cam.y=y-VH/cam.z/2;camMoved()}
for(const b of document.querySelectorAll('.pill'))b.addEventListener('click',e=>{e.stopPropagation();openPop(b.dataset.k,b)});
$('popX').onclick=closePop;$('popGo').onclick=()=>{if(popTarget){jumpTo(popTarget.x,popTarget.y);closePop()}};
function farmBox(b){const [w,d]=A&&A.FARM_UP?(b.fu>=2&&A.FARM_ADD?[A.FARM_ADD.w,A.FARM_ADD.h]:[A.FARM_UP.w,A.FARM_UP.h]):A&&A.size?A.size('F',3,b.seed):[100,74];return{x:b.x,y:b.y,w,d,rot:b.a+Math.PI/2}}
/* Stichstrassen, die im Hofplatz enden (Anschluss des Hofs): sie dürfen unter dem Hof enden, der Platz zählt trotzdem als frei */
function farmStubs(B){const deg=new Map;for(const e of edges){deg.set(e.a,(deg.get(e.a)||0)+1);deg.set(e.b,(deg.get(e.b)||0)+1)}
  const c=Math.cos(-B.rot),s=Math.sin(-B.rot),S=new Set;
  for(const e of edges)for(const id of[e.a,e.b]){if(deg.get(id)!==1)continue;const n=NM.get(id);if(!n)continue;const u=(n.x-B.x)*c-(n.y-B.y)*s,v=(n.x-B.x)*s+(n.y-B.y)*c;if(Math.abs(u)<B.w/2+8&&Math.abs(v)<B.d/2+8)S.add(e.id)}
  return S}
function farmRoom(b){const B=farmBox(b),cs=corners(B),st=farmStubs(B);for(const [px,py] of cs){if(px<4||py<4||px>WW-4||py>HH-4||isWater(px,py,2)||isRock(px,py,3))return false;for(const e of edges)if(!st.has(e.id)&&nearestOn(e.pts,e.cum,px,py).d<HW[e.lv]+1)return false;if(rails&&nearestOn(rails.pts,rails.cum,px,py).d<12)return false}
  for(const o of blds)if(o!==b&&hyp(o.x-b.x,o.y-b.y)<rad(o)+hyp(B.w,B.d)/2&&boxHit(B,boxOf(o),2))return false;return true}
