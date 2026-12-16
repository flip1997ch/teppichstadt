/* ================= Schleife ================= */
NM=new Map;EM=new Map;
if(!load()){NM=new Map;EM=new Map;newMap();setTimeout(()=>toast('Willkommen. Verbinde den Hof mit der Anlegestelle am Fluss.'),600)}
calcNet();for(const n of nodes)if(n.k==='R')ringClear(n,true);calcNet();resolveOverlaps();for(const b of blds)b.born=-9;
let prevT=performance.now(),devAcc=0,saveAcc=0,uiAcc=0,ambAcc=0;
function frame(ts){
  const dt=Math.min(.05,(ts-prevT)/1000);prevT=ts;
  if(netDirty)calcNet();
  edgeScroll(dt);
  if(camT>0)camT-=Math.max(dt,.001);
  if(!paused)finishSites();
  if(A&&A.setTime)try{A.setTime(DAYC.h())}catch(e){}
  if(!paused&&life)try{life.step(dt*(fast?3:1));lampsTick();einTick(dt*(fast?3:1));window.ANIM&&ANIM.fx&&ANIM.fx.step(dt*(fast?3:1))}catch(e){console.warn('life',e);life=null}
  if(!paused){
    for(let s=0;s<(fast?3:1);s++){
      now+=dt;
      for(const b of blds){const r=rate(b);if(r){b.rt+=r*dt;if(b.rt>=1){b.rt-=1;spawnFrom(b)}}}
      stepCars(dt);
      money+=dt*.3;
      stepLife(dt);
      devAcc+=dt;if(devAcc>(G.tempo==='zuegig'?1:3)){devAcc=0;develop();if(netDirty){calcNet();rerouteAll()}}
    }
    saveAcc+=dt;if(saveAcc>8){saveAcc=0;save()}
  }
  uiAcc+=dt;if(uiAcc>.25){uiAcc=0;ui()}
  ambAcc+=dt;if(ambAcc>.5){ambAcc=0;ambience()}
  render();if(DBGT&&dbgT)dbgDraw();requestAnimationFrame(frame);
}
