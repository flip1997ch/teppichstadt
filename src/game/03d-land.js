/* ================= Land dazukaufen (G.land, ab 2.1.2027) =================
   Neue Karten sind 1,5-mal so breit und hoch wie die gewählte Grösse. Die gewählte Grösse liegt offen in der Mitte (G.land.o = [x0,y0,x1,y1]),
   ringsum liegen acht Sektoren unter Filz (N, NO, O, SO, S, SW, W, NW). Gekauft wird ein Sektor, der an offenes Land grenzt (G.land.b[id]=1).
   Alte Spielstände haben kein G.land: dort ist alles offen und nichts ändert sich.
   Gesperrtes Land wirkt wie Felsen (isRock → lockedAt): keine Strassen, Häuser, Höfe, Wald. Gezeichnet wird es als Filzdecke (landDraw). */
const LAND_N={NW:'Nordwest',N:'Nord',NO:'Nordost',W:'West',O:'Ost',SW:'Südwest',S:'Süd',SO:'Südost'};
const LAND_C={NW:[0,0],N:[1,0],NO:[2,0],W:[0,1],O:[2,1],SW:[0,2],S:[1,2],SO:[2,2]};   // Spalte, Zeile im 3x3-Raster
const LAND_PRICE=[400,700,1100,1600,2300,3200,4400,6000];   // Preis je gekauftem Sektor (Platzhalter, wird mit Philipp abgestimmt)
const LAND_POP=[60,150,280,420,600,800,1050,1350];          // Einwohner, ab denen der n-te Sektor zu haben ist
let LR={L:null,n:-1,a:[]},LANIM=null,LSEL='N',LFP=null,LHINT=0;
function landRect(id){const L=G.land,c=LAND_C[id],xs=[0,L.o[0],L.o[2],WW],ys=[0,L.o[1],L.o[3],HH];return{id,x0:xs[c[0]],y0:ys[c[1]],x1:xs[c[0]+1],y1:ys[c[1]+1]}}
const landBought=id=>!!(G.land&&G.land.b[id]);
function landBuild(){const L=G.land;LR={L,n:L.n||0,a:[]};for(const id in LAND_C)if(!L.b[id])LR.a.push(landRect(id))}
/* Ist der Kreis (x,y,m) auf Land, das noch nicht gekauft ist? Heisser Pfad (isRock): ohne G.land sofort false. */
function lockedAt(x,y,m=0){const L=G&&G.land;if(!L||L.gen)return false;if(LR.L!==L||LR.n!==(L.n||0))landBuild();
  for(const r of LR.a)if(x>r.x0-m&&x<r.x1+m&&y>r.y0-m&&y<r.y1+m)return true;return false}
/* Nur für die Kartenerzeugung: liegt der Punkt (mit Rand m) im offenen Kern? */
function inCore(x,y,m){const L=G&&G.land;return!L||(x>L.o[0]+m&&x<L.o[2]-m&&y>L.o[1]+m&&y<L.o[3]-m)}
function landAt(x,y){const L=G&&G.land;if(!L||L.gen)return null;if(LR.L!==L||LR.n!==(L.n||0))landBuild();for(const r of LR.a)if(x>=r.x0&&x<r.x1&&y>=r.y0&&y<r.y1)return r.id;return null}
const landCount=()=>G.land?(G.land.n||0):0;   // nur gekaufte Sektoren zählen für den Preis
/* Sektoren, die fast nur aus Meer bestehen, sind von Anfang an offen (nichts zu kaufen, nichts zu bauen). Aufruf am Ende der Kartenerzeugung. */
/* Schnittstelle für Gebiete (Berge, Wüste, Burg ...): Funktionen fn(id,rect) in LAND_HOOK.gen (bei der Kartenerzeugung, je Sektor, G.land.gen noch gesetzt,
   dort darf man Bäume/Felsen/Gelände erzeugen) und LAND_HOOK.open (beim Aufdecken, G.land.b[id] schon gesetzt) einhängen. rect={id,x0,y0,x1,y1}. */
const LAND_HOOK={gen:[],open:[]};
function landRun(kind,id){const r=landRect(id);for(const fn of LAND_HOOK[kind])try{fn(id,r)}catch(e){console.error(e)}}
function landGen(){for(const id in LAND_C)landRun('gen',id)}
function landSeaOpen(){const L=G.land;if(!L||!G.sea)return;for(const id in LAND_C){const r=landRect(id);let n=0;for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(seaD(r.x0+(r.x1-r.x0)*(i+.5)/5,r.y0+(r.y1-r.y0)*(j+.5)/5)>0)n++;if(n>=22)L.b[id]=1}}
/* Grenzt der Sektor an offenes Land (Kern oder gekaufter Sektor)? */
function landNear(id){const c=LAND_C[id];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=c[0]+dx,y=c[1]+dy;if(x<0||y<0||x>2||y>2)continue;if(x===1&&y===1)return true;const o=Object.keys(LAND_C).find(k=>LAND_C[k][0]===x&&LAND_C[k][1]===y);if(o&&G.land.b[o])return true}return false}
const landPrice=()=>LAND_PRICE[Math.min(landCount(),LAND_PRICE.length-1)],landNeed=()=>LAND_POP[Math.min(landCount(),LAND_POP.length-1)];
/* Was liegt unter dem Filz? Kurzer Hinweis für das Kaufkärtchen. */
function landPeek(id){const r=landRect(id),inR=(x,y)=>x>=r.x0&&x<r.x1&&y>=r.y0&&y<r.y1,out=[];
  let nt=0;for(const t of trees)if(inR(t.x,t.y))nt++;const area=(r.x1-r.x0)*(r.y1-r.y0)/1e4;
  if(nt>area*1.6)out.push('dichter Wald');else if(nt>area*.6)out.push('Wald');else if(nt>area*.2)out.push('Baumgruppen');
  if(G.sea){const cs=[[r.x0,r.y0],[r.x1,r.y0],[r.x0,r.y1],[r.x1,r.y1],[(r.x0+r.x1)/2,(r.y0+r.y1)/2]];if(cs.some(q=>seaD(q[0],q[1])>0))out.push('Meer')}
  if(rivers.some(rv=>{for(let k=0;k<rv.length;k+=2)if(inR(rv[k][0],rv[k][1]))return true;return false}))out.push('Fluss');
  const lk=lakes.filter(l=>inR(l.x,l.y));if(lk.length)out.push(lk.some(l=>l.rx>70)?'See':'Teich');
  if(rocks.filter(k=>inR(k.x,k.y)).length>=3)out.push('Felsen');
  if(rails&&rails.pts&&rails.pts.some(p=>inR(p[0],p[1])))out.push('Bahnlinie');
  const f=fields.filter(q=>inR(q.x,q.y)).length;if(f)out.push('Felder');
  return out.length?out.slice(0,3).join(', '):'offene Wiese'}
function landBuy(id){const L=G.land;if(!L||L.b[id])return false;
  if(!landNear(id)){snd('fehler');toast('Decke zuerst ein Nachbargebiet auf, das an dein Land grenzt.');return false}
  if(popTotal()<landNeed()){snd('fehler');toast(`Dieses Land gibt es ab ${landNeed()} Einwohnern.`);return false}
  const p=landPrice();if(money<p){snd('fehler');toast(`Es fehlen noch Fr. ${p-Math.floor(money)}.`);return false}
  money-=p;L.b[id]=1;L.n=(L.n||0)+1;LANIM={id,t0:performance.now()/1000};snd('freischaltung');landRun('open',id);
  toast(`${LAND_N[id]} ist aufgedeckt: ${landPeek(id)}.`);save();return true}
/* ---------- Zeichnen ---------- */
function feltPat(c){if(!LFP){const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d');g.fillStyle='#b8ad96';g.fillRect(0,0,128,128);
    let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
    for(let i=0;i<1100;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.11)':'rgba(70,55,30,.11)';g.fillRect(r()*128,r()*128,1+r()*2.2,1+r()*2.2)}
    g.strokeStyle='rgba(255,255,255,.09)';g.lineWidth=3;for(let i=-128;i<256;i+=16){g.beginPath();g.moveTo(i,128);g.lineTo(i+128,0);g.stroke()}
    LFP=c.createPattern(k,'repeat')}return LFP}
function feltRect(c,x0,y0,x1,y1,tint){if(x1<=x0||y1<=y0)return;
  c.save();c.shadowColor='rgba(40,30,10,.4)';c.shadowBlur=14;c.shadowOffsetY=3;c.fillStyle='#b8ad96';c.fillRect(x0,y0,x1-x0,y1-y0);c.restore();
  c.fillStyle=feltPat(c);c.fillRect(x0,y0,x1-x0,y1-y0);
  if(tint){c.fillStyle=tint;c.fillRect(x0,y0,x1-x0,y1-y0)}
  c.save();c.strokeStyle='rgba(246,238,214,.92)';c.lineWidth=3;c.setLineDash([12,9]);c.lineCap='round';
  const i=Math.min(8,(x1-x0)/4,(y1-y0)/4);c.strokeRect(x0+i,y0+i,x1-x0-2*i,y1-y0-2*i);c.restore()}
/* Aufgerollter Rand: Streifen mit Zylinder-Verlauf an der Kante, die sich nach aussen bewegt */
function feltRoll(c,x,y,w,h,vert){const g=vert?c.createLinearGradient(x,0,x+w,0):c.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,'#8f846e');g.addColorStop(.35,'#d8cfba');g.addColorStop(.6,'#cfc5ae');g.addColorStop(1,'#7f7560');c.fillStyle=g;c.fillRect(x,y,w,h)}
function landChip(c,r,id,vx0,vy0,vx1,vy1){
  const wx=Math.max(r.x0,vx0),wy=Math.max(r.y0,vy0),ex=Math.min(r.x1,vx1),ey=Math.min(r.y1,vy1);if((ex-wx)*cam.z<190||(ey-wy)*cam.z<80)return;
  const k=1/cam.z,near=landNear(id),pop=popTotal0(),need=landNeed(),ok=near&&pop>=need;
  c.save();c.translate((wx+ex)/2,(wy+ey)/2);c.scale(k,k);
  c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=6;c.shadowOffsetY=2;c.fillStyle='#f7efdc';c.beginPath();c.roundRect(-92,-30,184,60,18);c.fill();c.shadowColor='transparent';
  c.strokeStyle='#9c8a62';c.lineWidth=2;c.setLineDash([6,4]);c.beginPath();c.roundRect(-87,-25,174,50,14);c.stroke();c.setLineDash([]);
  c.textAlign='center';c.fillStyle='#3c3222';c.font='bold 16px Inter,Arial,sans-serif';c.fillText(LAND_N[id],0,-6);
  c.font='13px Inter,Arial,sans-serif';c.fillStyle=ok?'#2f7d4a':'#7a6d54';
  c.fillText(!near?'Nachbarland zuerst':pop<need?`ab ${need} Einwohnern`:`Fr. ${landPrice().toLocaleString('de-CH')} · antippen`,0,14);c.restore()}
let POPC={t:0,v:0};const popTotal0=()=>{const t=performance.now();if(t-POPC.t>1500){POPC={t,v:popTotal()}}return POPC.v};
function landDraw(c){const L=G&&G.land;if(!L||L.gen)return;
  const vx0=cam.x,vy0=cam.y,vx1=cam.x+VW/cam.z,vy1=cam.y+VH/cam.z,tn=performance.now()/1000;
  if(LR.L!==L||LR.n!==(L.n||0))landBuild();
  const tint=id=>{const h=(id.charCodeAt(0)+id.length*3)%3;return h===0?'rgba(255,240,200,.07)':h===1?'rgba(90,70,40,.05)':null};
  for(const r of LR.a){if(r.x1<vx0||r.x0>vx1||r.y1<vy0||r.y0>vy1)continue;feltRect(c,r.x0,r.y0,r.x1,r.y1,tint(r.id))}
  if(LANIM){const p=Math.min(1,(tn-LANIM.t0)/1.7),r=landRect(LANIM.id),cc=LAND_C[LANIM.id],dx=cc[0]-1,dy=cc[1]-1,e=p*p*(3-2*p),w=r.x1-r.x0,h=r.y1-r.y0;
    let x0=r.x0,x1=r.x1,y0=r.y0,y1=r.y1;if(dx>0)x0+=e*w;else if(dx<0)x1-=e*w;if(dy>0)y0+=e*h;else if(dy<0)y1-=e*h;
    if(p>=1)LANIM=null;else{feltRect(c,x0,y0,x1,y1,tint(r.id));
      if(dx>0)feltRoll(c,x0,y0,Math.min(26,x1-x0),y1-y0,true);else if(dx<0)feltRoll(c,x1-Math.min(26,x1-x0),y0,Math.min(26,x1-x0),y1-y0,true);
      if(dy>0)feltRoll(c,x0,y0,x1-x0,Math.min(26,y1-y0),false);else if(dy<0)feltRoll(c,x0,y1-Math.min(26,y1-y0),x1-x0,Math.min(26,y1-y0),false)}}
  for(const r of LR.a)landChip(c,r,r.id,vx0,vy0,vx1,vy1);
  if(!L.hint&&!LHINT&&popTotal0()>=LAND_POP[0]&&!(typeof quiet!=='undefined'&&quiet)){LHINT=1;L.hint=1;toast('Rund um deine Karte liegt Land unter Filz. Tippe auf ein Stück, um es aufzudecken.')}}
/* ---------- Klick und Fenster (#dm, dmMode 'ld') ---------- */
function ldClick(x,y){const id=landAt(x,y);if(!id)return false;LSEL=id;dmMode='ld';openDn();return true}
function ldUpdate(){const id=LSEL,L=$('dmL');L.innerHTML='';$('dmT').textContent='Land dazukaufen';
  const near=landNear(id),pop=popTotal(),need=landNeed(),p=landPrice(),ok=near&&pop>=need&&money>=p;
  $('dmI').textContent=`${LAND_N[id]}: ${landPeek(id)}.`+(!near?' Decke zuerst ein Nachbargebiet auf.':pop<need?` Dieses Land gibt es ab ${need} Einwohnern.`:'');
  const bt=document.createElement('button');bt.className='rmB dmC'+(ok?' ok':'');
  const cv=document.createElement('canvas');cv.width=96;cv.height=72;bt.appendChild(cv);
  const r=landRect(id),g=cv.getContext('2d');
  try{g.drawImage(st,r.x0*SS,r.y0*SS,(r.x1-r.x0)*SS,(r.y1-r.y0)*SS,0,0,96,72);g.fillStyle='rgba(184,173,150,.62)';g.fillRect(0,0,96,72);g.strokeStyle='rgba(246,238,214,.9)';g.setLineDash([5,4]);g.lineWidth=2;g.strokeRect(3,3,90,66)}catch(e){}
  const sp=document.createElement('span');sp.innerHTML=`<b>${LAND_N[id]} aufdecken</b><small>Dahinter: ${landPeek(id)}</small><small class="ef">Das Land wird rund um deine Stadt nutzbar.</small>`;bt.appendChild(sp);
  const em=document.createElement('em');em.textContent=`Fr. ${p.toLocaleString('de-CH')}`;bt.appendChild(em);
  bt.onclick=()=>{if(landBuy(id))closeDn();else snd('klick')};
  L.appendChild(bt)}
