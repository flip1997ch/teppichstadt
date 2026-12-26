/* ================= Jahreszeiten (nur Optik und Klang) =================
   SEASON.get() -> {name, idx 0 Frühling..3 Winter, t 0..1 im Verlauf der Jahreszeit, next, blend 0..1 Übergang zur nächsten, w:{fruehling,sommer,herbst,winter}}
   Ein Jahr dauert eine Stunde Echtzeit. Taste J blättert zum Testen durch (auch ?saison=winter). Module können SEASON.on(fn) abonnieren. */
const SEASON=(()=>{const N=['fruehling','sommer','herbst','winter'],LBL=['Frühling','Sommer','Herbst','Winter'];
  let override=null,schneeQ=null;try{const sq=new URLSearchParams(location.search).get('schnee');if(sq!==null)schneeQ=+sq;const q=new URLSearchParams(location.search).get('saison');if(q&&N.includes(q))override=N.indexOf(q)}catch(e){}
  const subs=[];let last='';
  const YEAR=3600; // ein Jahr dauert eine Stunde Echtzeit (Philipp), läuft auch offline weiter
  function calc(){const ph=((Date.now()/1000)%YEAR)/YEAR*4;let idx=Math.floor(ph)%4,t=ph-Math.floor(ph);
    if(override!==null){idx=override;t=.5}
    const blend=override!==null?0:Math.max(0,(t-.85)/.15),w={fruehling:0,sommer:0,herbst:0,winter:0};w[N[idx]]=1-blend;w[N[(idx+1)%4]]+=blend;
    /* liegender Schnee 0..1: wächst im ersten Drittel des Winters an, bleibt liegen, taut im letzten Drittel (SNOWD in 16b) */
    const ss=x=>x<=0?0:x>=1?1:x*x*(3-2*x),snow=idx===3?Math.min(ss(t/.35),1-ss((t-.7)/.3)):0;
    if(snowH===null)snowH=snow*.5;   // Start: halber Jahreszeitenwert, danach baut nur Schneefall Schnee auf
    return{name:N[idx],label:LBL[idx],idx,t,next:N[(idx+1)%4],blend,w,snow:override!==null&&schneeQ!==null?schneeQ:snowH}}
  /* Liegender Schnee: wächst nur bei Schneefall (WEATHER, Stärke 0..1), nur im Winter; taut im Winter langsam, sonst schnell */
  let snowH=null;
  function snowTick(dt){const s0=calc();if(override!==null&&schneeQ!==null)return;
    let wa={art:'klar',staerke:0};try{wa=WEATHER.get()}catch(e){}
    if(s0.w.winter>.5&&wa.art==='schnee')snowH=Math.min(1,snowH+wa.staerke*dt/300);
    else snowH=Math.max(0,snowH-dt/(s0.w.winter>.5?1500:60))}
  function get(){return calc()}
  function tick(force){const s=calc(),k=s.name+':'+Math.round(s.blend*8)+':'+Math.round(s.snow*4);if(!force&&k===last)return;last=k;
    try{if(A&&A.setSeason)A.setSeason(s)}catch(e){}try{window.SND&&SND.setJahreszeit&&SND.setJahreszeit(s)}catch(e){}try{window.ANIM&&ANIM.setSeason&&ANIM.setSeason(s)}catch(e){}treeSpr.clear();treeSprS.clear();forestClear();
    for(const f of subs)try{f(s)}catch(e){}if(force)terrDirty=dirty=true;else seasonRebake()}
  function cycle(){override=override===null?(calc().idx+1)%4:(override+1)%4;tick(true);return calc()}
  function clear(){override=null;schneeQ=null;tick(true)}
  /* Testmenü: Jahreszeit festlegen (idx 0..3 oder null = Auto), Schneehöhe 0..1 oder null */
  function set(idx,sn){override=idx;schneeQ=(sn===undefined||sn===null)?null:+sn;tick(true);return calc()}
  return{get,tick,snowTick,cycle,clear,set,fest:()=>override!==null,on:f=>subs.push(f),NAMES:N}})();
window.SEASON=SEASON;
/* Leben und Jahreszeit-Effekte aus ANIM (Animations-Thread) */
