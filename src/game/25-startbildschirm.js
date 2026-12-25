/* ================= Lade- und Startbildschirm ================= */
(()=>{const L=$('load'),S=$('start');if(!L||!S)return;document.body.classList.add('menu');
  const red=matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(A)for(const c of document.querySelectorAll('.lgc')){const g=c.getContext('2d');g.scale(2,2);g.fillStyle='rgba(242,239,230,.16)';g.beginPath();g.arc(22,22,21,0,7);g.fill();
    try{g.save();g.translate(22,23);g.scale(1.45,1.45);A.building(g,'R',1,3,0);g.restore();g.save();g.translate(8,33);A.tree(g,5.5,4,0);g.restore();g.save();g.translate(36,34);A.tree(g,4.5,9,0);g.restore()}catch(e){}}
  const bc=$('lbar'),bg=bc.getContext('2d'),STEPS=['Teppich ausrollen','Fluss einnähen','Bäume pflanzen','Häuser aufstellen','Autos auftanken'];
  function drawBar(p,t){const w=bc.clientWidth||400,h=56,D=Math.min(2,devicePixelRatio||1);if(bc.width!==Math.round(w*D)){bc.width=Math.round(w*D);bc.height=h*D}bg.setTransform(D,0,0,D,0,0);bg.clearRect(0,0,w,h);if(!A)return;
    bg.save();bg.beginPath();bg.roundRect(0,6,w,44,14);bg.clip();try{A.ground(bg,w,56,3)}catch(e){}
    const x1=8+(w-16)*p,pts=[];for(let x=-6;x<=x1;x+=4)pts.push([x,28+Math.sin(x*.035)*5]);if(pts.length>1)try{A.strokeRoads(bg,[{lv:2,pts}])}catch(e){}
    bg.setLineDash([3,4]);bg.strokeStyle='rgba(242,239,230,.55)';bg.lineWidth=1.4;bg.beginPath();for(let x=x1;x<=w+6;x+=4){const y=28+Math.sin(x*.035)*5;x===x1?bg.moveTo(x,y):bg.lineTo(x,y)}bg.stroke();bg.setLineDash([]);
    for(let i=0;i<6;i++){const hx=40+i*(w-80)/5;if(hx<x1-20){const s=Math.min(1,(x1-20-hx)/30);bg.save();bg.translate(hx,i%2?13:44);bg.scale(.5*s,.5*s);bg.rotate(i%2?0:Math.PI);try{A.building(bg,'R',1,i*7+3,i%2?0:Math.PI)}catch(e){}bg.restore()}}
    const cx=Math.max(0,x1-14);bg.save();bg.translate(cx,28+Math.sin(cx*.035)*5+4);bg.rotate(Math.atan(Math.cos(cx*.035)*.175));try{A.vehicle(bg,'car',{col:'#c8553d',a:0})}catch(e){}bg.restore();bg.restore();
    const ny=28+Math.sin(x1*.035)*5;bg.strokeStyle='#d8dde1';bg.lineWidth=1.6;bg.lineCap='round';bg.beginPath();bg.moveTo(x1+2,ny-16+Math.sin(t*12)*3);bg.lineTo(x1-1,ny+2+Math.sin(t*12)*3);bg.stroke()}
  const DUR=red?.4:1.3,t0=performance.now();
  (function step(ts){const t=(ts-t0)/1000,p=Math.min(1,t/DUR),e=1-Math.pow(1-p,2);drawBar(e,t);$('lstep').innerHTML='<b>'+STEPS[Math.min(STEPS.length-1,(e*STEPS.length)|0)]+'</b>';$('lpct').textContent=Math.round(e*100)+' %';L.setAttribute('aria-valuenow',Math.round(e*100));
    if(p<1)requestAnimationFrame(step);else setTimeout(showStart,250)})(t0);
  function showStart(){const pop=popTotal(),fresh=!G.firstDel&&pop===0;frischStart=fresh;cityTitle();$('stGoT').textContent=fresh?'Spielen':'Weiterspielen';
    $('stGoS').textContent=fresh?'Dein erster Hof wartet am Fluss':`${G.name?G.name+' · ':''}${EPN[epoch(pop,farms().filter(linked).length)]} · ${pop.toLocaleString('de-CH')} Einwohner`;
    $('stFoot').textContent=(typeof SEASON!=='undefined'?SEASON.get().label+' · ':'')+Math.floor(DAYC.h())+' Uhr'+(G.seed?` · Karte Nr. ${G.seed}`:'')+' · Version @BUILD@';
    L.classList.add('off');S.classList.add('on');setTimeout(()=>$('stGo').focus({preventScroll:true}),50)}
  function leave(jingle){try{window.SND&&SND.start();if(jingle)SND.play('start')}catch(e){}S.classList.remove('on');document.body.classList.remove('menu');setTimeout(layoutHud,30)}
  let frischStart=false;
  $('stGo').onclick=()=>{leave(true);if(frischStart)openNew(true)};
  $('stNew').onclick=()=>{leave(true);$('nw').onclick()};
  $('stHelp').onclick=()=>{leave(true);$('help').style.display='flex'};
  addEventListener('keydown',e=>{if(S.classList.contains('on')&&(e.key==='Enter'||e.key===' ')&&e.target===document.body){e.preventDefault();e.stopImmediatePropagation();$('stGo').onclick()}},true);
})();

