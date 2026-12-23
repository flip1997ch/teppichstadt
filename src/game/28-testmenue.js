/* ================= Testmenü =================
   Öffnen: 5x schnell auf «Version» im Hilfe-Fenster (auch auf dem Handy). Das schaltet das Menü auf diesem Gerät frei (localStorage teppichstadt-test), danach geht auch die Taste T. Mit ?dev=1 geht T sofort.
   Jahreszeit, Schnee, Uhrzeit und Wetter sind nur Überschreibungen im Speicher (nichts davon wird gespeichert).
   Zeitraffer und Geld ändern den Spielstand: Beim ersten Öffnen wird der Stand als KEY-vortest gesichert, «Stand vor dem Test laden» holt ihn zurück. */
const tmEl=$('tm'),TM_KEY=KEY+'-vortest';let tmSaved=false,tmPop=0;
const tmFrei=()=>{if(DEV)return true;try{return localStorage.getItem('teppichstadt-test')==='1'}catch(_){return false}};
function tmSync(){
  const on=(g,v)=>{for(const b of tmEl.querySelectorAll(`[data-g="${g}"] button`))b.classList.toggle('on',b.dataset.v===String(v))};
  on('sz',SEASON.fest()?SEASON.get().idx:'auto');on('h',DAYC.fest()?'x':'auto');
  $('tmFast').classList.toggle('on',DEV);
  const m=typeof msNext==='function'?msNext():null;$('tmMs').textContent=m?`Meilenstein: ${m.name}`:'Alle Meilensteine erreicht';
  $('tmInfo').textContent=`Einwohner ${popTotal()}`+(tmPop?` (davon ${tmPop} Test)`:'')}
function tmOpen(){
  try{localStorage.setItem('teppichstadt-test','1')}catch(_){}
  if(!tmSaved){tmSaved=true;try{save();const s=localStorage.getItem(KEY);if(s)localStorage.setItem(TM_KEY,s)}catch(_){}}
  $('help').style.display='none';tmEl.style.display='block';tmSync()}
function tmClose(){tmEl.style.display='none'}
function tmToggle(){tmEl.style.display==='block'?tmClose():tmOpen()}
$('tmX').onclick=tmClose;
/* Jahreszeit und Schnee */
tmEl.querySelector('[data-g="sz"]').onclick=e=>{const v=e.target.dataset&&e.target.dataset.v;if(v===undefined)return;
  if(v==='auto')SEASON.clear();else SEASON.set(+v,+v===3?$('tmSn').value/100:null);tmSync()};
$('tmSn').oninput=e=>{$('tmSnV').textContent=e.target.value+' %';if(SEASON.fest()&&SEASON.get().idx===3)SEASON.set(3,e.target.value/100)};
/* Uhrzeit */
const tmHtxt=h=>{const m=Math.round(h*60);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const tmH=h=>{if(h==='auto'){DAYC.clear();$('tmHV').textContent='Auto'}else{DAYC.set(+h);$('tmH').value=+h;$('tmHV').textContent=tmHtxt(+h)+' Uhr'}try{window.SND&&SND.setTageszeit&&SND.setTageszeit(DAYC.h())}catch(_){}tmSync()};
tmEl.querySelector('[data-g="h"]').onclick=e=>{const v=e.target.dataset&&e.target.dataset.v;if(v!==undefined)tmH(v)};
$('tmH').oninput=e=>tmH(e.target.value);
/* Wetter */
tmEl.querySelector('[data-g="w"]').onclick=e=>{const v=e.target.dataset&&e.target.dataset.v;if(v===undefined)return;WEATHER.set(v);
  for(const b of e.currentTarget.children)b.classList.toggle('on',b===e.target)};
/* Spiel */
$('tmFast').onclick=()=>{DEV=!DEV;document.body.classList.toggle('dev',DEV);if(!DEV){G.tempo='ruhig';if(fast){fast=false;ffB.classList.remove('on')}setTempo()}tmSync();toast(DEV?'Zeitraffer an: Tempo-Knöpfe und Vorlauf stehen in der Leiste.':'Zeitraffer aus.')};
$('tmGeld').onclick=()=>{money+=500;save();toast('500 Franken dazu.')};
$('tmBack').onclick=()=>{let s=null;try{s=localStorage.getItem(TM_KEY)}catch(_){}
  if(!s){toast('Es gibt noch keine Sicherung vor dem Test.');return}
  if(!confirm('Den Spielstand von vor dem Test laden? Alles seither Gebaute geht verloren.'))return;
  sichSperre=true;try{localStorage.setItem(KEY,s);localStorage.removeItem(TM_KEY)}catch(_){sichSperre=false;return}
  idbPut(s);setTimeout(()=>location.reload(),250)};
/* 5x schnell auf «Version» in der Hilfe */
{let taps=[];$('ver').addEventListener('pointerdown',()=>{const t=performance.now();taps=taps.filter(x=>t-x<2500);taps.push(t);if(taps.length>=5){taps=[];tmOpen()}})}
/* Einwohner: Test-Zuschlag nur im Speicher (popTotal wird umhüllt), damit Meilensteine, Wachen usw. ohne langes Warten anspringen */
{const orig=popTotal;popTotal=()=>orig()+tmPop;
$('tmEw').onclick=()=>{tmPop+=50;tmSync();toast(`Einwohner ${popTotal()} (Test).`)};
$('tmMs').onclick=()=>{const m=msNext();if(!m){toast('Alle Meilensteine sind erreicht.');return}
  if(m.id==='M'){toast('Der Dorfmarkt wird gekauft, nicht erreicht (Knopf am Gemeindehaus).');return}
  const echt=popTotal()-tmPop;tmPop=Math.max(tmPop,m.pop-echt);tmSync();toast(`${m.name}: Einwohnerschwelle ${m.pop} erreicht, die Baustelle startet gleich.`)}}
/* Einsatz auslösen (wie einTick, aber sofort); wirkt, sobald ein Markt und Strassen stehen */
$('tmEin').onclick=()=>{try{
  if(typeof einPick!=='function'||!life||!window.ANIM||!ANIM.einsatz){toast('Einsätze sind hier nicht verfügbar.');return}
  if(einE){toast('Ein Einsatz läuft schon.');return}
  const P=einPick();if(!P){toast('Kein Einsatz möglich: es braucht Markt, Strassen und Bäume oder Tiere in der Nähe.');return}
  einE=life.add(P.ent);einDone=P.done||null;einT=rnd(180,360);try{window.SND&&SND.play('einsatz',{art:P.art,x:P.x,y:P.y})}catch(e){}
  toast('Einsatz: '+P.kind)}catch(e){console.warn(e);toast('Einsatz fehlgeschlagen.')}};
