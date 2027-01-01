/* ================= Waschstrasse (Philipp 1.1.2027) =================
   Entsteht von selbst an einer Strasse im Ortskern (ab WA_POP[0] Einwohnern), wächst in 3 Stufen mit den Einwohnern
   (Handwaschplatz, Waschstrasse, Waschcenter). Ohne Wirkung auf Steuern und Wachstum (Philipp: «Kein Effekt»).
   Autos im Verkehr werden nicht schmutzig; nur eigene Kunden fahren zum Waschen hin und wieder weg (rate → waRate).
   Grafik: ART.wash (src/art/14g-waschstrasse.js), ruhiges Bild über VAR['WA1..3'], bewegte Teile in waLife als Ebene. */
const WA_POP=[350,850,1300],WA_NAMEN=['Handwaschplatz','Waschstrasse','Waschcenter'];
TYPEN.WA=WA_NAMEN;
const waWant=pop=>{let n=0;for(const p of WA_POP)if(pop>=p)n++;return n};
const waRate=b=>(.04+.05*(b.lv||1))*VERKEHR;
/* Platz: ungedrehte Box an einer Strasse im Ortskern; sie dreht sich zur Strasse (+y der Grafik zeigt zum Weg) */
function waLot(lv){const HE=hubEdges(),mkt=byId(G.market);if(!mkt||!HE.length)return null;const fl=G.waFail||0;let best=null;
  for(let k=0;k<320;k++){const e=HE[ri(HE.length)];if(e.len<36)continue;const[bw,bd]=sz({t:'WA',lv,seed:1}),s=rnd(14,e.len-14),side=Math.random()<.5?1:-1,
      [x,y,ax,ay]=lot(e,s,side,hyp(bw,bd)/2*(.9+Math.random()*.8),4),dd=hyp(x-mkt.x,y-mkt.y);if(dd>300+Math.min(fl,10)*40||dd<90)continue;
    const a=spAng('WA',x,y,ax,ay);if(!spFits({x,y,w:bw+6,d:bd+6,rot:a+Math.PI/2}))continue;const sc=-Math.abs(dd-200)+Math.random()*60;if(!best||sc>best.sc)best={x,y,a,seed:Math.random()*1e4|0,r:hyp(bw,bd)/2*.85,sc}}
  return best}
function waPlace(lv,L){const b=mkB('WA',L.x,L.y);b.lv=lv;b.seed=L.seed;b.a=L.a;b.fixedA=true;blds.push(b);clearTrees(L.x,L.y,L.r+6);return b}
/* Stufe höher: die Strassenkante bleibt, die Anlage wächst nach hinten. Passt das nicht, zieht sie nach mehreren Versuchen um. */
function waUp(b,lv){const[w0,d0]=sz(b),[w1,d1]=sz({t:'WA',lv,seed:b.seed}),k=(d1-d0)/2,x=b.x+Math.cos(b.a)*k,y=b.y+Math.sin(b.a)*k;
  if(spFits({x,y,w:w1+6,d:d1+6,rot:b.a+Math.PI/2},b)){markB(b);b.x=x;b.y=y;b.lv=lv;markB(b);netDirty=true;return true}
  if(b.x===x&&b.y===y)return false;
  if(spFits({x:b.x,y:b.y,w:w1+6,d:d1+6,rot:b.a+Math.PI/2},b)){markB(b);b.lv=lv;markB(b);netDirty=true;return true}
  return false}
function waTick(pop,HE,mkt){
  const want=waWant(pop);if(!want||!mkt||!HE.length||now-(G.waT||-999)<40||msSite())return;G.waT=now;
  const b=blds.find(o=>o.t==='WA'&&!o.dead);
  if(!b){const L=waLot(want);if(!L){G.waFail=(G.waFail||0)+1;return}G.waFail=0;const nb=waPlace(want,L);poof(L.x,L.y,1);snd('gebaeude',{typ:'WA',x:L.x,y:L.y});
    toast(want>1?`Eine ${WA_NAMEN[want-1]} ist entstanden.`:'Am Rand der Strasse entsteht ein Handwaschplatz.',nb);netDirty=true;return}
  if(b.lv<want){const lv=b.lv+1;
    if(waUp(b,lv)){b._uf=0;poof(b.x,b.y,1);snd('upgrade',{x:b.x,y:b.y});toast(`Aus dem Waschplatz wird eine ${WA_NAMEN[lv-1]}.`,b);return}
    b._uf=(b._uf||0)+1;
    if(b._uf>=3){const L=waLot(lv);if(!L)G.waFail=(G.waFail||0)+1;else{b.dead=true;poof(b.x,b.y,0);const nb=waPlace(lv,L);poof(L.x,L.y,1);snd('gebaeude',{typ:'WA',x:L.x,y:L.y});toast(`Die ${WA_NAMEN[lv-1]} ist an einen grösseren Platz gezogen.`,nb);netDirty=true}}}}
/* Bewegte Ebene: Autos, Bürsten, Schaum, Leute; bei Nacht Licht */
function waLife(){
  const rect=()=>{const m=200;return[cam.x-m,cam.y-m,cam.x+innerWidth/cam.z+m,cam.y+innerHeight/cam.z+m]};
  const vis=(b,r)=>b.t==='WA'&&!b.cons&&!b.dead&&b.x>r[0]&&b.x<r[2]&&b.y>r[1]&&b.y<r[3];
  life.add({layer:'over',kind:'wasch',t:0,step(dt){this.t+=dt*(ANIM.reduced?0:1)},
    draw(g){if(cam.z<.45)return;const r=rect();
      for(const b of blds){if(!vis(b,r))continue;g.save();g.translate(b.x,b.y);g.rotate((b.a||0)+Math.PI/2);try{A.wash(g,b.lv||1,b.seed,(b.a||0)+Math.PI/2,{t:this.t+(b.seed||0)*.37,mode:'dyn'})}catch(e){}g.restore()}}});
  life.add({layer:'light',kind:'wasch-licht',t:0,step(){},
    draw(g){if(cam.z<.45||!A.DAY||A.DAY.lightsOn<.03)return;const r=rect();
      for(const b of blds){if(!vis(b,r))continue;g.save();g.translate(b.x,b.y);g.rotate((b.a||0)+Math.PI/2);try{A.wash(g,b.lv||1,b.seed,(b.a||0)+Math.PI/2,{mode:'light'})}catch(e){}g.restore()}}})}
function waInfo(b){return`<br>${b.lv>=3?'Zwei Strassen für Pkw und Lastwagen, Saugerplätze und ein Café':b.lv===2?'Autos laufen durch Vorwäsche, Bürsten, Spülen und Trockner':'Hier waschen Leute ihr Auto von Hand'}.<br>Kunden fahren nur zum Waschen hin und wieder weg. Sie bringt nichts und kostet nichts.<br>Halten und ziehen zum Verschieben.`}
