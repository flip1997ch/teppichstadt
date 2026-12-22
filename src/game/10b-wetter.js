/* ================= Wetter (nur Stimmung, keine Spielwirkung) =================
   WEATHER.get() -> {art:'klar'|'regen'|'schnee', staerke 0..1 (blendet weich ein und aus)}
   Wechsel zufällig, Wahrscheinlichkeit je Jahreszeit (SEASON.w): Frühling/Herbst oft Regen, Sommer selten, Winter Schnee statt Regen.
   Der Winter-Thread liest art==='schnee' und staerke (Schneehöhe am Boden). Test: ?wetter=regen|schnee|klar, Taste W blättert durch. */
const WEATHER=(()=>{
  let art='klar',ziel='klar',st=0,left=rnd(25,70),over=null;
  try{const q=new URLSearchParams(location.search).get('wetter');if(q&&['regen','schnee','klar'].includes(q)){over=q;art=ziel=q;st=q==='klar'?0:.8}}catch(e){}
  function pick(){const w=(window.SEASON?SEASON.get().w:{sommer:1});
    const regen=.38*w.fruehling+.12*w.sommer+.42*w.herbst,schnee=.4*w.winter;
    const r=Math.random();return r<schnee?'schnee':r<schnee+regen?'regen':'klar'}
  function tick(dt){if(!dt)return;
    if(over===null){left-=dt;if(left<=0){const n=pick();
      if(n==='klar'){ziel='klar';left=rnd(120,300)}else{ziel=n;art=n;st=Math.max(st,.01);ziel=n;left=rnd(70,180);target=rnd(.5,1)}}}
    const want=(ziel==='klar')?0:(over?.8:target);
    sndT-=dt;if(sndT<=0){sndT=.5;try{window.SND&&SND.setWetter&&SND.setWetter({art,staerke:st})}catch(e){}}
    st+=(want-st)*Math.min(1,dt*.25);if(ziel==='klar'&&st<.01){st=0;art='klar'}}
  let target=.8,sndT=0;
  function cycle(){const o=['klar','regen','schnee'];over=o[(o.indexOf(over===null?art:over)+1)%3];ziel=over;art=over==='klar'?art:over;target=.8}
  return{tick,cycle,get:()=>({art:st>.01?art:'klar',staerke:st}),clear(){over=null}}})();
window.WEATHER=WEATHER;
/* Pfützen: feste Plätze an den Strassenrändern, erst bei längerem Regen sichtbar (a = Schwelle der Nässe) */
let pfuSig='',pfuL=[];
function pfuetzen(){let tl=0;for(const e of edges)tl+=e.len|0;const sig=edges.length+':'+tl;
  if(sig!==pfuSig){pfuSig=sig;pfuL=[];
    for(const e of edges){if(!e.pts||e.pts.length<2)continue;const hw=HW[e.lv]||12;
      for(let s=40+(e.id*37)%50;s<e.len-30;s+=55+(e.id*13+((s*7)|0))%45){const q=at(e.pts,e.cum,s),side=((e.id+((s/10)|0))%2)?1:-1,o=hw*(.45+((s*3)%7)/20);
        pfuL.push({x:q[0]-q[3]*o*side,y:q[1]+q[2]*o*side,r:3.4+((s*5)%9)/2.2,a:((s*11)%10)/12,w:Math.atan2(q[3],q[2])})}}}
  return pfuL}
