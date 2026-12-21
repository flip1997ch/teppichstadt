/* ================= Steuern (Philipp 17.12.) =================
   Geld kommt nur noch aus dem Gemeindehaus (Typ A, Stufen 1-5, siehe MS 'A'..'A5'). Es sammelt Steuern in G.tax bis zu einem Lager
   (je höher die Stufe, desto grösser) und wird mit Klick/Tippen aufs Gemeindehaus oder die Münzen darüber eingesammelt.
   Zweite Einnahme (Philipp 18.12.): Export. Lieferungen an die Anlegestelle lagern dort (dock.cargo); alle EXP_T s kommt ein Boot und kauft
   alles Gelagerte (EXP_PREIS je Einheit) sowie Nahrung aus dem Dorflager über G.keep (Regler im Menü der Anlegestelle). Preise/Takt sind Vorschläge. */
const EXP_PREIS=6,EXP_FOOD=4,EXP_T=120;let expT=0;
const expKeep=()=>G.keep==null?60:G.keep,expFood=()=>G.market&&G.res?Math.max(0,Math.floor(G.res.food-expKeep())):0;
const expAvail=d=>(d.cargo||0)+(expKeep()>=200?0:expFood());
function expSell(d){const c=Math.floor(d.cargo||0),f=expKeep()>=200?0:expFood(),n=c*EXP_PREIS+f*EXP_FOOD;d.cargo=0;if(f)G.res.food-=f;
  if(n>0){money+=n;G.expSum=(G.expSum||0)+n;floats.push({x:d.x,y:d.y-14,s:'+'+n,t:0});snd('lieferung',{x:d.x,y:d.y});toast(`Boot beladen: ${fr(n)} Exporterlös.`)}}
const TAX_MIN=[10,15,25,40,60]; // Lager reicht für so viele Minuten Einnahmen
/* Sicherung: Zeigt G.civic ins Leere (Gebäude ersetzt/neu angelegt, alter Spielstand), wird das vorhandene fertige Gemeindehaus neu eingetragen. */
const civic=()=>{let b=G.civic&&byId(G.civic);if(!b||b.dead||b.t!=='A'){const a=blds.find(o=>o.t==='A'&&!o.dead&&!o.cons);if(a){G.civic=a.id;b=a}else b=null}return b&&!b.cons?b:null};
function taxRate(){const b=civic();if(!b)return 0;let k=1+.3*(b.lv-1);for(const h of blds)if(h.t==='F'&&hofHas(h,'hofladen'))k+=.1;return popTotal()*.015*k}// Philipp 18.12.: Steuern nur von Einwohnern (0 EW = 0), je EW etwas mehr als vorher
const taxCap=()=>{const b=civic();return b?taxRate()*60*TAX_MIN[Math.min(4,b.lv-1)]:0};
function taxStep(dt){if(!civic())return;const t=G.tax||0;G.tax=Math.max(t,Math.min(taxCap(),t+taxRate()*dt))}
function taxHit(x,y){const b=civic();if(!b)return null;if(pickB(x,y)===b)return b;
  if((G.tax||0)>=1){const p=taxPos(b);if(hyp(x-p[0],y-p[1])<18/Math.max(.55,cam.z))return b}return null}
const taxPos=b=>{const[w,d]=sz(b);return[b.x,b.y-Math.max(w,d)/2-12/Math.max(.55,cam.z)]};
function taxCollect(){const b=civic();if(!b)return false;const n=Math.floor(G.tax||0);
  if(n<1){toast('Im Gemeindehaus liegen noch keine Steuern.');return true}
  G.tax-=n;money+=n;floats.push({x:b.x,y:b.y-24,s:'+'+n,t:0});poof(b.x,b.y-8,1);snd('lieferung',{x:b.x,y:b.y});toast(`Steuern eingesammelt: ${fr(n)}.`);save();return true}
function taxDraw(){const b=civic(),n=Math.floor(G.tax||0);if(!b||n<1)return;
  const cap=taxCap(),f=cap>0?Math.min(1,n/cap):0,k=1/Math.max(.55,cam.z),[w,d]=sz(b),pul=f>.5?1+.06*Math.sin(now*4):1;
  const t=fr(n),y=b.y-Math.max(w,d)/2-12*k;
  ctx.save();ctx.translate(b.x,y);ctx.scale(k*pul,k*pul);ctx.font='600 11px Inter,system-ui,sans-serif';const tw=ctx.measureText(t).width+30;
  /* Klickbar = helle Pille (Hierarchie: dunkle Schilder = Info/Fortschritt, gelbes rundes Abzeichen = Problem, helle Pille = anklicken) */
  ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=6;ctx.fillStyle='#f6f1e4';ctx.beginPath();ctx.roundRect(-tw/2,-11,tw,22,11);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle=f>=.98?'#2f9e5b':'#d9962a';ctx.beginPath();ctx.arc(-tw/2+11,0,6,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillRect(-tw/2+10,-3,2,6);
  ctx.fillStyle='#2a2418';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t,-tw/2+22,0);ctx.restore()}

/* Boots-Fortschritt (Philipp 21.12.): Kleines Schild auf dem Fluss am unteren Rand des sichtbaren Ausschnitts. Der Balken füllt sich bis zum nächsten Exportboot. */
function boatDraw(){const dk=byId(G.dock);if(!dk||!river||boat||!G.market&&!(dk.cargo>0))return;
  const k=1/Math.max(.55,cam.z),x0=cam.x+40*k,x1=cam.x+VW/cam.z-40*k,y1=cam.y+(VH-160)/cam.z,y0=cam.y+20*k;let best=null;
  for(let s=0;s<=river.cum[river.cum.length-1];s+=12){const p=at(river,river.cum,s);if(p[0]>x0&&p[0]<x1&&p[1]>y0&&p[1]<y1&&(!best||p[1]>best[1]))best=p}
  if(!best)return;const wait=expAvail(dk)<=0,left=Math.max(0,expT-now),f=wait?0:Math.min(1,1-left/EXP_T),t=wait?'wartet auf Ware':left>0?`Boot in ${Math.floor(left/60)}:${String(Math.ceil(left%60)%60).padStart(2,'0')}`:'Boot kommt';
  ctx.save();ctx.translate(best[0],best[1]);ctx.scale(k,k);ctx.font='600 11px Inter,system-ui,sans-serif';const tw=ctx.measureText(t).width+34;
  ctx.fillStyle='rgba(13,16,18,.86)';ctx.beginPath();ctx.roundRect(-tw/2,-11,tw,22,11);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(-tw/2+8,7,tw-16,2);ctx.fillStyle=f>=.98?'#4ade80':'#6fb6e8';ctx.fillRect(-tw/2+8,7,(tw-16)*f,2);
  ctx.fillStyle='#6fb6e8';ctx.beginPath();ctx.moveTo(-tw/2+7,-1);ctx.lineTo(-tw/2+19,-1);ctx.lineTo(-tw/2+16,4);ctx.lineTo(-tw/2+10,4);ctx.closePath();ctx.fill();ctx.fillRect(-tw/2+12.5,-6,1.2,5);
  ctx.fillStyle=wait?'#9aa3a8':'#f2f0ea';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t,-tw/2+24,-1);ctx.restore()}
