/* ================= Touch (ein Finger: zeichnet nur mit Bau-Werkzeug, sonst verschieben; zwei Finger: zoomen/verschieben; lange drücken: Infos/Menü) ================= */
const TP=new Map();let tst=null,tipHide=0,dbgT=null,DBGT=/debug=touch/.test(location.search);try{if(localStorage.getItem('teppichstadt-debug')==='touch')DBGT=true}catch(e){}
function buzz(){try{if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(12)}catch(_){}}const TOFF=0; // kein Versatz: Strich direkt unter dem Finger (Philipp: Versatz irritiert)
const tEv=(x,y,id,off)=>({clientX:x,clientY:y-(off?TOFF:0),pointerId:id,button:0,type:'pointer'});
function tInfo(x,y,lang){const ev=tEv(x,y,0,false),[wx,wy]=worldAt(ev);if(mv&&mv.armed){mvHandle(wx,wy);return}if(taxHit(wx,wy)){taxCollect();return}if(ldClick(wx,wy))return;{const fb=pickB(wx,wy);if(fb&&fb.t==='MK'&&!fb.cons){mkOpen();return}if(fb&&fb.t==='R'&&!fb.cons&&!fb.merging&&openFam(fb,x,y))return;if(fb&&fb.t==='D'&&!fb.cons&&lang){openFarmMenu(fb,x,y);return}if(fb&&fb.t==='F'){if(lang)openFarmMenu(fb,x,y);else hofClick(fb);return}}if(!pickB(wx,wy)){const q=nearEdge(wx,wy,14);if(q){openRoadMenu(q.e,x,y);return}}
  const s=tipText(wx,wy);if(s){tip.innerHTML=s;tip.style.display='block';const w=Math.min(300,innerWidth-16);tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px';tip.style.top=Math.max(8,y-90)+'px';clearTimeout(tipHide);tipHide=setTimeout(()=>tip.style.display='none',3500)}else tip.style.display='none'}
function tPinch(){const [a,b]=[...TP.values()],r=cv.getBoundingClientRect(),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;return{d:Math.max(20,hyp(a.x-b.x,a.y-b.y)),fx:(mx-r.left)/r.width,fy:(my-r.top)/r.height}}
cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;e.preventDefault();e.stopImmediatePropagation();try{window.SND&&SND.start()}catch(_){}
  closePop();dbgT=[e.clientX,e.clientY];TP.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(TP.size===1){tst={mode:'pend',x0:e.clientX,y0:e.clientY,cx:cam.x,cy:cam.y,id:e.pointerId,lp:0};
    if(mv&&mv.armed){tst.mode='mvdrag';const [wx,wy]=worldAt(tEv(e.clientX,e.clientY,e.pointerId,false));mvHandle(wx,wy,true);return}
    if(tool>=1&&tool<=3&&isOpen(tool)){tst.mode='draw';primDown(tEv(e.clientX,e.clientY,e.pointerId,true));
      tst.lp=setTimeout(()=>{if(tst&&tst.mode==='draw'){if((tst.mv||0)<10){stroke=null;ptrC=null;tst.mode='done';tInfo(tst.x0,tst.y0,true);buzz()}}},480)}
    else{const fb=tool===4&&!mv?pickB(...(()=>{const w=worldAt(tEv(e.clientX,e.clientY,e.pointerId,false));return w})()):null;
      if(fb&&mvHoldTouch(fb,e.clientX,e.clientY,()=>{if(tst&&tst.mode==='pend'){tst.mode='mvpick';tst.b=fb;buzz()}}));  // Halten füllt den Ring, dann ziehen
      else tst.lp=setTimeout(()=>{if(tst&&tst.mode==='pend'&&!hofPlace){tst.mode='done';tInfo(tst.x0,tst.y0,true);buzz()}},480)}}
  else if(TP.size===2&&tst){clearTimeout(tst.lp);stroke=null;tip.style.display='none';const p=tPinch(),[wx,wy]=worldAt({clientX:cv.getBoundingClientRect().left+p.fx*cv.getBoundingClientRect().width,clientY:cv.getBoundingClientRect().top+p.fy*cv.getBoundingClientRect().height});
    tst.mode='pinch';tst.d0=p.d;tst.z0=cam.z;tst.wx=wx;tst.wy=wy}},{capture:true,passive:false});
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')return;e.preventDefault();e.stopImmediatePropagation();dbgT=[e.clientX,e.clientY];const P=TP.get(e.pointerId);if(!P||!tst)return;P.x=e.clientX;P.y=e.clientY;
  if(tst.mode==='pinch'&&TP.size>=2){const p=tPinch();cam.z=clamp(tst.z0*p.d/tst.d0,zMin(),ZMAX);cam.x=tst.wx-p.fx*VW/cam.z;cam.y=tst.wy-p.fy*VH/cam.z;camMoved();return}
  if(e.pointerId!==tst.id)return;
  if(tst.mode==='mvdrag'&&!(mv&&mv.drag)){if(mv&&mv.armed){const [wx,wy]=worldAt(tEv(e.clientX,e.clientY,e.pointerId,false));mvHandle(wx,wy,true)}return}
  if(tst.mode==='draw'){tst.mv=Math.max(tst.mv||0,hyp(e.clientX-tst.x0,e.clientY-tst.y0));primMove(tEv(e.clientX,e.clientY,e.pointerId,true));return}
  if(tst.mode==='mvpick'&&hyp(e.clientX-tst.x0,e.clientY-tst.y0)>10&&tst.b){const b=tst.b;mvPendEnd();mvDragBegin(b);tst.mode='mvdrag'}
  if(tst.mode==='mvdrag'&&mv&&mv.drag){const [wx,wy]=worldAt(tEv(e.clientX,e.clientY,e.pointerId,false));mvHandle(wx,wy,true);return}
  if(tst.mode==='pend'&&hyp(e.clientX-tst.x0,e.clientY-tst.y0)>10){clearTimeout(tst.lp);mvPendEnd();tst.mode='pan'}
  if(tst.mode==='pan'){const r=cv.getBoundingClientRect(),k=VW/r.width/cam.z;cam.x=tst.cx-(e.clientX-tst.x0)*k;cam.y=tst.cy-(e.clientY-tst.y0)*k;camMoved()}},{capture:true,passive:false});
function tEnd(e,cancel){if(e.pointerType!=='touch')return;e.preventDefault();e.stopImmediatePropagation();TP.delete(e.pointerId);if(!tst)return;
  if(e.pointerId===tst.id||tst.mode==='pinch'){clearTimeout(tst.lp);
    if(tst.mode==='mvdrag'&&mv&&mv.drag){if(cancel){mv=null;cv.style.cursor=''}else mvRelease(e);tst.mode='done'}
    else if(tst.mode==='mvpick'){mvPendEnd();if(!cancel)tInfo(tst.x0,tst.y0,true);tst.mode='done'}
    else if(tst.mode==='draw'){ptrC=null;if(cancel)stroke=null;else endStroke()}
    else if(tst.mode==='pend'&&!cancel){mvPendEnd();if(tool===4&&!hofPlace)tInfo(tst.x0,tst.y0);else primDown(tEv(tst.x0,tst.y0,e.pointerId,false))}
    if(tst.mode==='pinch'||tst.mode==='draw'||tst.mode==='pend'||tst.mode==='mvdrag')tst.mode='done'}
  if(!TP.size){tst=null;hoverP=null}}
cv.addEventListener('pointerup',e=>tEnd(e,false),{capture:true,passive:false});
cv.addEventListener('pointercancel',e=>tEnd(e,true),{capture:true,passive:false});
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='touch')e.stopImmediatePropagation()},{capture:true});
function dbgDraw(){const r=cv.getBoundingClientRect(),[wx,wy]=worldAt({clientX:dbgT[0],clientY:dbgT[1]}),sx=(wx-cam.x)*cam.z*dpr,sy=(wy-cam.y)*cam.z*dpr,
    px=(dbgT[0]-r.left)/r.width*cv.width,py=(dbgT[1]-r.top)/r.height*cv.height;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineWidth=2*dpr;
  ctx.strokeStyle='#ef4444';ctx.beginPath();ctx.moveTo(sx-20*dpr,sy);ctx.lineTo(sx+20*dpr,sy);ctx.moveTo(sx,sy-20*dpr);ctx.lineTo(sx,sy+20*dpr);ctx.stroke();
  ctx.strokeStyle='#22c55e';ctx.beginPath();ctx.arc(px,py,12*dpr,0,7);ctx.stroke();
  const bw=430*dpr,bx=(cv.width-bw)/2,by=cv.height-96*dpr;ctx.fillStyle='#000b';ctx.fillRect(bx,by,bw,20*dpr);ctx.fillStyle='#fff';ctx.font=`${12*dpr}px Inter,sans-serif`;
  const vv=window.visualViewport;ctx.fillText(`VW ${VW} VH ${VH} | cv ${cv.clientWidth}x${cv.clientHeight} | inner ${innerWidth}x${innerHeight} | vv ${vv?Math.round(vv.width)+'x'+Math.round(vv.height)+' o'+Math.round(vv.offsetTop):'-'} | dpr ${dpr}`,bx+6*dpr,by+14*dpr);ctx.restore()}
tool=4;document.body.dataset.tool=4;
if(MOB)try{for(const p of document.querySelectorAll('#help p')){p.innerHTML=p.innerHTML.replace('Mit gedrückter Maus frei Wege zeichnen.','Wähle ein Weg-Werkzeug und zeichne mit dem Finger frei Wege.')
  .replace(/Mausrad zoomt, rechte Maustaste verschiebt\./,'Mit zwei Fingern zoomen, mit einem Finger im Werkzeug «Ansehen» verschieben. Lange drücken zeigt Infos.')}}catch(e){}
const toolBtns=[...document.querySelectorAll('#tools [data-t]')];
function setTool(t){if(!isOpen(t))return;if(t===tool&&t!==4)t=4;tool=t;hofPlaceOff();document.body.dataset.tool=t;stroke=null;toolBtns.forEach(b=>b.classList.toggle('on',+b.dataset.t===t));bauUpdate();snd('klick')}
toolBtns.forEach(b=>b.addEventListener('click',()=>setTool(+b.dataset.t)));
toolBtns.forEach(b=>b.classList.toggle('on',+b.dataset.t===tool));
const ovB=$('ov'),spB=$('sp'),ffB=$('ff'),dlg=$('dlg');
ovB.onclick=()=>{overlay=!overlay;ovB.classList.toggle('on',overlay)};
spB.onclick=()=>{paused=!paused;spB.classList.toggle('on',paused);spB.title=paused?'Weiter (Leertaste)':'Pause (Leertaste)';try{window.SND&&SND.setPause(paused)}catch(e){}};
ffB.onclick=()=>{if(!DEV)return;fast=!fast;ffB.classList.toggle('on',fast)};
const sndB=$('snd');let muted=false;try{muted=localStorage.getItem('teppichstadt-ton')==='aus'}catch(e){}
const setMute=m=>{muted=m;sndB.classList.toggle('on',!m);sndB.title=m?'Ton ist aus':'Ton ist an';$('sndw').style.display=m?'none':'';try{window.SND&&SND.setStumm(m)}catch(e){}try{localStorage.setItem('teppichstadt-ton',m?'aus':'an')}catch(e){}};
sndB.onclick=()=>{try{window.SND&&SND.start()}catch(e){}setMute(!muted)};setMute(muted);
function cityTitle(){document.title=G.name?`${G.name} – Teppichstadt`:'Teppichstadt'}
let erstStart=false;
function openNew(first){erstStart=!!first;dlg.style.display='flex';$('dSeed').value='';$('dName').value=first?'':(G.name||'');
  $('dTxt').textContent=first?'Wie soll deine Stadt heissen, und wie gross darf die Karte sein?':'Neue Karte beginnen? Deine jetzige Stadt wird dabei ersetzt.';
  $('dYes').textContent=first?'Los geht\'s':'Ja, neue Karte';$('dNo').style.display=first?'none':'';
  $('dCur').textContent=!first&&G.seed?`Aktuelle Karte: Nr. ${G.seed}`:'';$('dName').focus()}
$('nw').onclick=()=>openNew(false);
document.querySelectorAll('#dSize button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#dSize button').forEach(o=>o.classList.toggle('on',o===b))});
$('dSeed').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,5)};
$('dName').onkeydown=e=>{if(e.key==='Enter')$('dYes').onclick()};
$('dSeed').onkeydown=e=>{if(e.key==='Enter')$('dYes').onclick()};
$('dNo').onclick=()=>dlg.style.display='none';
$('dYes').onclick=()=>{dlg.style.display='none';const v=parseInt($('dSeed').value,10);NM=new Map;EM=new Map;const sz0=(document.querySelector('#dSize .on')||{}).dataset?.s||'mittel';newMap(v>0?v:0,sz0);G.name=$('dName').value.trim().slice(0,24);cityTitle();calcNet();setTool(4);save();toast(G.name?`Willkommen in ${G.name}. Verbinde den Hof mit der Anlegestelle.`:`Karte Nr. ${G.seed}. Verbinde den Hof mit der Anlegestelle.`)};
addEventListener('keydown',e=>{try{window.SND&&SND.start()}catch(_){}
  if(dlg.style.display==='flex'){if(e.key==='Escape')dlg.style.display='none';return}
  if(e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;
  const k=e.key.toLowerCase();
  if(k==='escape'&&$('menu').style.display==='flex'){$('mnX').click();return}
  if(k==='escape'){const hadP=stroke||$('help').style.display==='block';stroke=null;if(!hadP&&tool!==4)setTool(4);closeVm();closeRoadMenu();closePop();$('help').style.display='none'}
  else if(k==='1')setTool(1);else if(k==='2')setTool(2);else if(k==='3')setTool(3);else if(k==='4')setTool(6);else if(k==='5')setTool(7);else if(k==='x')setTool(0);
  else if(k==='v')ovB.onclick();
  else if(k==='t'){if(tmFrei())tmToggle()}
  else if(k==='f'){pfShow=!pfShow;perfShow(0)}
  else if(k==='n'){const h=DAYC.skip();try{window.SND&&SND.setTageszeit&&SND.setTageszeit(h)}catch(_){}toast(`Tageszeit zum Testen: ${Math.floor(h)} Uhr. Taste N springt 3 Stunden weiter.`)}
  else if(k==='w'){WEATHER.cycle();toast('Wetter zum Testen: '+WEATHER.get().art+'. Taste W blättert weiter.')}
  else if(k==='j'){const q=SEASON.cycle();toast(`Jahreszeit zum Testen: ${q.label}. Taste J blättert weiter.`)}
  else if(k==='+'||k==='=')zoomBy(1.25);else if(k==='-')zoomBy(.8);else if(k==='0'){cam.z=zMin();camMoved()}
  else if(k.startsWith('arrow')){const s=90/cam.z;if(k==='arrowleft')cam.x-=s;if(k==='arrowright')cam.x+=s;if(k==='arrowup')cam.y-=s;if(k==='arrowdown')cam.y+=s;e.preventDefault();camMoved()}else if(k===' '){e.preventDefault();spB.onclick()}});

