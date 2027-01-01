/* Menü: ein Knopf (#mn) öffnet es und hält das Spiel an. Ton, Lautstärke, Verkehrsansicht, Hilfe, Neue Karte. */
const mnEl=$('menu');let mnPausiert=false;
const mnOpen=()=>{mnEl.style.display='flex';mnPausiert=!paused;if(mnPausiert)spB.onclick()};
const mnClose=()=>{if(mnEl.style.display!=='flex')return;mnEl.style.display='none';if(mnPausiert&&paused)spB.onclick();mnPausiert=false};
$('mn').onclick=()=>mnEl.style.display==='flex'?mnClose():mnOpen();
$('mnX').onclick=mnClose;mnEl.onclick=e=>{if(e.target===mnEl)mnClose()};
/* Hilfe und Neue Karte schliessen das Menü (Pause bleibt, bis der Dialog zu ist) */
for(const id of['hl','nw'])$(id).addEventListener('click',()=>{mnEl.style.display='none'; if(mnPausiert&&paused)spB.onclick();mnPausiert=false});
const volEl=$('vol');
try{const v=window.SND&&SND.status&&SND.status();if(v&&typeof v.master==='number')volEl.value=Math.round(v.master*100)}catch(e){}
volEl.oninput=()=>{try{window.SND&&(SND.start(),SND.setLautstaerke({master:volEl.value/100}))}catch(e){}};

/* ===== Nur ein UI-Fenster gleichzeitig; Klick daneben schliesst (Philipp 18.12.) ===== */
{const WIN={
  rm:{el:rmEl,open:()=>rmEl.style.display==='block',close:()=>closeRoadMenu()},
  hm:{el:hmEl,open:()=>hmEl.style.display==='block',close:()=>closeFarmMenu()},
  dm:{el:dmEl,open:()=>dmEl.style.display==='block',close:()=>closeDn()},
  vm:{el:mvEl,open:()=>mvEl.style.display==='block',close:()=>closeVm(),keep:()=>!!(mv&&mv.armed)}, // «Hier hin»-Wahl braucht die Karte
  help:{el:$('help'),open:()=>$('help').style.display==='flex',close:()=>{$('help').style.display='none'}},
  dlg:{el:dlg,open:()=>dlg.style.display==='flex',close:()=>{dlg.style.display='none'}},
  tm:{el:$('tm'),open:()=>$('tm').style.display==='block',close:()=>tmClose(),keep:()=>true}, // Testmenü bleibt offen, solange man die Karte bedient
  menu:{el:mnEl,open:()=>mnEl.style.display==='flex',close:()=>mnClose()},
  fk:{el:$('fk'),open:()=>$('fk').style.display==='block',close:()=>closeFam()},
  pop:{el:$('pop'),open:()=>!$('pop').hidden,close:()=>closePop()}};
  const closeAll=(except)=>{for(const k in WIN){const w=WIN[k];if(k!==except&&w.open()&&!(w.keep&&w.keep()))w.close()}};
  // Öffnet sich ein Fenster, schliessen die anderen
  const obs=new MutationObserver(ms=>{for(const m of ms){const k=Object.keys(WIN).find(k=>WIN[k].el===m.target);if(k&&WIN[k].open()){closeAll(k);break}}});
  for(const k in WIN)obs.observe(WIN[k].el,{attributes:true,attributeFilter:['style','hidden']});
  // Klick daneben: nur schliessen, keine Aktion auf der Karte
  document.addEventListener('pointerdown',e=>{
    const t=e.target;if(t.closest&&t.closest('#rm,#hm,#dm,#dnBuy,#vm,#pop,#fk,#help>div,#dlg>div,#menu>div,#tm'))return;
    if(t!==cv&&t!==$('help')&&t!==dlg)return;
    let any=false;for(const k in WIN){const w=WIN[k];if(w.open()&&!(w.keep&&w.keep())){any=true;w.close()}}
    if(any&&t===cv){e.preventDefault();e.stopImmediatePropagation()}},true);
}
