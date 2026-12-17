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
