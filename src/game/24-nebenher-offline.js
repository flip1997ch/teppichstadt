/* ================= Nebenher: Nachrechnen nach Abwesenheit ================= */
const OFF_MAX=8*3600,OFF_SLOW=3;
function fmtAway(s){const h=Math.floor(s/3600),m=Math.round(s%3600/60);return h?`${h} Std.${m?' '+m+' Min.':''}`:`${Math.max(1,m)} Min.`}
function catchUp(sec){
  if(sec<90)return;const eff=Math.min(sec,OFF_MAX)/dnOffSlow(OFF_SLOW),interval=DEV&&G.tempo==='zuegig'?1:3,steps=Math.min(360,Math.floor(eff/interval));if(steps<1)return;
  calcNet();const pop0=popTotal(),n0=blds.length,m0=money,tax0=G.tax||0,types0=new Set(blds.map(b=>b.t));quiet=[];
  const T0=performance.now();let idle=0,lastSig='';
  for(let k=0;k<steps;k++){const st=interval;now+=st;
    if(performance.now()-T0>350)break;
    const lf=farms().filter(linked).length,shops=G.market&&linked(byId(G.market));
    if(G.market&&shops){G.res.food+=lf*.14*st*.6*2;const hf=blds.filter(b=>b.t==='HF'&&linked(b)).length,sa=blds.some(b=>b.t==='SA'&&linked(b));let ff=0;for(const h of blds)if(h.t==='HF'&&linked(h))ff+=forestF(h);G.res.wood+=ff*.1*st*(sa?3:2)}
    taxStep(st);{const dk=byId(G.dock);if(dk&&linked(dk))money+=st*lf*.14*EXP_PREIS*.5}if(lf&&!G.firstDel)G.firstDel=true;
    {const cap=80+popTotal()*.6;G.res.food=Math.min(G.res.food,cap);G.res.wood=Math.min(G.res.wood,cap)}
    develop();if(netDirty)calcNet();
    for(const b of blds){const c=b.cons;if(!c||c.fin)continue;const need=c.need-c.got;if(G.res.wood>=need*WOOD_DEL){G.res.wood-=need*WOOD_DEL;c.got=c.need;c.sent=c.need;c.fin=now-10}}
    finishSites();if(netDirty)calcNet();
    const sig=blds.length+':'+popTotal()+':'+blds.filter(b=>b.cons).length;if(sig===lastSig){if(++idle>25)break}else{idle=0;lastSig=sig}}
  const msgs=quiet;quiet=null;cars=[];for(const b of blds)b.born=-9;dirty=netDirty=true;calcNet();save();
  const dp=popTotal()-pop0,nb=blds.length-n0,dm=Math.floor(money-m0),dtx=Math.floor((G.tax||0)-tax0),newT=[...new Set(blds.map(b=>b.t))].filter(t=>!types0.has(t)).map(t=>TYPEN[t]?TYPEN[t][0]:t);
  const lines=[];if(dp>0)lines.push(`<b>+${dp}</b> Einwohner`);if(nb>0)lines.push(`<b>${nb}</b> neue Gebäude`);if(dm>0)lines.push(`<b>+${fr(dm)}</b> in der Kasse`);if(dtx>0)lines.push(`<b>${fr(dtx)}</b> Steuern warten im Gemeindehaus`);
  if(newT.length)lines.push('Neu: '+newT.join(', '));
  const hint=msgs.filter(s=>/Verbinde|fehlt|kein Platz/i.test(s)).slice(-1)[0];
  $('awT').textContent=`Während du weg warst · ${fmtAway(sec)}`+(sec>OFF_MAX?' (gezählt: 8 Std.)':'');
  $('awL').innerHTML=lines.length?lines.map(l=>`<li>${l}</li>`).join(''):'<li>Es war ruhig. Die Stadt wartet auf neue Wege.</li>';
  $('awH').textContent=hint||'';$('aw').style.display='flex';
}
$('awOk').onclick=()=>{$('aw').style.display='none'};
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();save()}else if(hiddenAt){const s=(Date.now()-hiddenAt)/1000;hiddenAt=0;if(!paused)catchUp(s)}});
const setTempo=()=>{$('tpZ').classList.toggle('on',G.tempo==='zuegig');$('tpR').classList.toggle('on',G.tempo!=='zuegig')};
const pickTempo=t=>{if(G.tempo===t)return;G.tempo=t;setTempo();save();toast(t==='zuegig'?'Tempo zügig. Die Stadt wächst dreimal so schnell.':'Tempo ruhig. Die Stadt wächst gemächlich und läuft gut nebenher.')};
$('tpR').onclick=()=>pickTempo('ruhig');$('tpZ').onclick=()=>pickTempo('zuegig');setTempo();
let hlTaps=[];$('hl').onclick=()=>{$('help').style.display='flex'};
/* 5x schnell auf «?» (Position, auch wenn die Hilfe schon offen ist) schaltet die Touch-Prüfung um */
document.addEventListener('pointerdown',e=>{const r=$('hl').getBoundingClientRect();if(!r.width||e.clientX<r.left-4||e.clientX>r.right+4||e.clientY<r.top-4||e.clientY>r.bottom+4)return;
  const t=performance.now();hlTaps=hlTaps.filter(x=>t-x<2000);hlTaps.push(t);
  if(hlTaps.length>=5){hlTaps=[];DBGT=!DBGT;try{localStorage.setItem('teppichstadt-debug',DBGT?'touch':'')}catch(_){}setTimeout(()=>{$('help').style.display='none'},50);toast(DBGT?'Touch-Prüfung an: rotes Kreuz zeigt, wo das Spiel den Finger sieht.':'Touch-Prüfung aus.')}},true);$('helpX').onclick=()=>{$('help').style.display='none'};$('help').onclick=e=>{if(e.target.id==='help')$('help').style.display='none'};
function layoutHud(){return;const dk=$('tools'),tm=document.querySelector('.h-time');if(!dk||!tm)return;dk.classList.remove('compact');dk.style.left='';dk.style.transform='';
  let a=dk.getBoundingClientRect(),b=tm.getBoundingClientRect();if(a.right+12<=b.left)return;
  const nl=Math.max(16,b.left-12-a.width);if(nl+a.width+12<=b.left&&nl>=16){dk.style.left=nl+'px';dk.style.transform='none';return}
  dk.classList.add('compact');a=dk.getBoundingClientRect();b=tm.getBoundingClientRect();if(a.right+12>b.left){dk.style.left=Math.max(16,b.left-12-a.width)+'px';dk.style.transform='none'}}
setTimeout(layoutHud,50);if(document.fonts)document.fonts.ready.then(layoutHud);
function onResize(){scrollTo(0,0);layoutHud();VW=Math.max(MOB?320:640,cv.clientWidth||innerWidth);VH=Math.max(MOB?240:400,cv.clientHeight||innerHeight);cv.width=VW*dpr;cv.height=VH*dpr;sv.width=cv.width;sv.height=cv.height;svOK=false;camClamp()}
addEventListener('resize',onResize);if(window.visualViewport){visualViewport.addEventListener('resize',onResize);visualViewport.addEventListener('scroll',()=>{if(scrollY||scrollX)scrollTo(0,0)})}
addEventListener('orientationchange',()=>setTimeout(onResize,250));setTimeout(onResize,0);
if(awayMs>0)setTimeout(()=>catchUp(awayMs/1000),400);
initLife();SEASON.tick(true);setInterval(()=>{SEASON.tick(false);sledTick();crowdTick();try{window.SND&&SND.setTageszeit&&SND.setTageszeit(DAYC.h())}catch(e){}},5000);try{window.SND&&SND.setTageszeit&&SND.setTageszeit(DAYC.h())}catch(e){}
ui();requestAnimationFrame(frame);
addEventListener('beforeunload',save);
