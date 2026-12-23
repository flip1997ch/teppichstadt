/* ================= Schleife ================= */
NM=new Map;EM=new Map;
if(!load()){NM=new Map;EM=new Map;newMap();setTimeout(()=>toast('Willkommen. Verbinde den Hof mit der Anlegestelle am Fluss.'),600)}
calcNet();calcNet();resolveOverlaps();for(const b of blds)b.born=-9;
let prevT=performance.now(),devAcc=0,saveAcc=0,uiAcc=0,ambAcc=0;
/* Leistung: Bildzeiten messen, bei Ruckeln Auflösung stufenweise senken, Taste F zeigt Messwerte */
let pfL=0,pfF=[],pfR=[],pfAcc=0,pfShow=false,pfMsg=false,pfGpu=null;const DPRMIN=Math.max(.75,DPR0*.5);
function setDpr(v){v=Math.round(v*100)/100;if(v===dpr)return;dpr=v;onResize()}
function perfTick(ts,rms){const d=pfL?ts-pfL:16;pfL=ts;if(document.hidden||d>250)return;pfF.push(d);pfR.push(rms);if(pfF.length>150){pfF.shift();pfR.shift()}
  pfAcc+=d;if(pfAcc<2000)return;pfAcc=0;const f=pfF.slice().sort((a,b)=>a-b),med=f[f.length>>1];
  if(f.length>=60&&med>26&&dpr>DPRMIN+.01&&!sJob){setDpr(Math.max(DPRMIN,dpr-.25));pfF=[];pfR=[];
    if(!pfMsg){pfMsg=true;toast('Die Auflösung wurde etwas gesenkt, damit das Spiel flüssig bleibt. Taste F zeigt die Leistungswerte.')}}
  if(pfShow)perfShow(med)}
function perfShow(med){let el=$('perfBox');if(!pfShow){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='perfBox';el.style.cssText='position:fixed;left:8px;bottom:96px;z-index:99;background:#111417e6;color:#e5e7eb;font:12px/1.45 Inter,system-ui,sans-serif;padding:8px 10px;border-radius:8px;white-space:pre;pointer-events:none';document.body.appendChild(el)}
  if(pfGpu===null){pfGpu='?';try{const gl=document.createElement('canvas').getContext('webgl'),x=gl&&gl.getExtension('WEBGL_debug_renderer_info');if(x)pfGpu=String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)).slice(0,70)}catch(e){}}
  const f=pfF.slice().sort((a,b)=>a-b),r=pfR.slice().sort((a,b)=>a-b),q=(a,k)=>a.length?a[Math.min(a.length-1,Math.floor(a.length*k))].toFixed(1):'-',mp=(w,h)=>(w*h/1e6).toFixed(1)+' MP';
  el.textContent=`Bild: ${f.length?(1000/(med||16.7)).toFixed(0):'-'} fps  (Median ${q(f,.5)} ms, 95 % ${q(f,.95)} ms)
Zeichnen JS: ${q(r,.5)} ms, 95 % ${q(r,.95)} ms
Auflösung: ${dpr.toFixed(2)} von ${DPR0.toFixed(2)}  Bild ${cv.width}x${cv.height}
Weltbild ${mp(st.width,st.height)}  Gelände ${mp(tc.width,tc.height)}  Karte ${WW}x${HH}
Zoom ${cam.z.toFixed(2)}  Nacht ${A&&A.DAY?A.DAY.dark.toFixed(2):'-'}  EW ${popTotal()}
Grafik: ${pfGpu}`}
function frame(ts){
  const dt=Math.min(.05,(ts-prevT)/1000);prevT=ts;
  if(netDirty)calcNet();
  edgeScroll(dt);
  if(camT>0)camT-=Math.max(dt,.001);
  if(!paused)finishSites();
  if(A&&A.setTime)try{A.setTime(DAYC.h())}catch(e){}
  if(!paused&&life)try{life.step(dt*(fast?3:1));WEATHER.tick(dt*(fast?3:1));lampsTick();einTick(dt*(fast?3:1));fpTick(dt*(fast?3:1));window.ANIM&&ANIM.fx&&ANIM.fx.step(dt*(fast?3:1))}catch(e){console.warn('life',e);life=null}
  if(!paused){
    for(let s=0;s<(fast?3:1);s++){
      now+=dt;
      const nact=nightAct();for(const b of blds){let r=rate(b);if(r&&(b.t==='R'||b.t==='X'))r*=nact;if(r){b.rt+=r*dt;if(b.rt>=1){b.rt-=1;spawnFrom(b)}}}
      stepCars(dt);
      try{plowTick(dt);skateTick(dt)}catch(e){}
      taxStep(dt);eatStep(dt);hofAutoTick(dt);hfAutoTick(dt);saTick(dt);
      stepLife(dt);
      fieldAcc+=dt;if(fieldAcc>.8){fieldAcc=0;fieldCheck()}
      devAcc+=dt;if(devAcc>(DEV&&G.tempo==='zuegig'?1:3)){devAcc=0;develop();if(netDirty){calcNet();rerouteAll()}}
    }
    saveAcc+=dt;if(saveAcc>8){saveAcc=0;save()}
  }
  uiAcc+=dt;if(uiAcc>.25){uiAcc=0;ui();hmUpdate();for(const b of blds)if(b._fitLater&&!netDirty){delete b._fitLater;hofFit(b)}if(G.swv!==4&&!netDirty&&edges.length){G.swv=4;swNudge()}}
  ambAcc+=dt;if(ambAcc>.5){ambAcc=0;ambience()}
  {const t0=performance.now();render();perfTick(ts,performance.now()-t0)}if(DBGT&&dbgT)dbgDraw();requestAnimationFrame(frame);
}
