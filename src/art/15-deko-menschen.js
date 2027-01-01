// ---------- Deko ----------
function cow(g,seed=1,a=0){animal(g,'cow',{seed,a})}
// ---------- Menschen v2 ----------
// human(g,o) zeichnet eine Person von oben um den Ursprung, Blick nach +x (wie Fahrzeuge).
// o: {seed, age:'kid'|'teen'|'adult'|'senior', look (aus humanLook), pose:'walk'|'stand'|'wave'|'sit'|'carry'|'phone',
//     t (Sekunden, treibt Schritte/Winken), aid:'rollator'|'wheelchair'|'stroller'|'cane'|'umbrella'|null, a (Drehwinkel fürs Licht), season (0..3, sonst SEASON)}
// humanLook(seed,age) liefert ein festes Aussehen {skin,hair,hairStyle,top,bottom,shoes,hat,scarf,bag,...}; gleich bleibender seed = gleiche Person.
// HUMAN[age] = {s (Massstab), speed (px/s Vorschlag), stride}
const HUMAN={kid:{s:.58,speed:9,stride:.9},teen:{s:.74,speed:11,stride:1.1},adult:{s:.82,speed:10,stride:1.15},senior:{s:.79,speed:6.5,stride:.75}};
const AGEMAP={kind:'kid',teen:'teen',erw:'adult',senior:'senior',kid:'kid',adult:'adult'};
const SKIN=['#f6d7c3','#eec1a0','#d9a27a','#b97c56','#8d5a3b','#5e3b27'];
const HAIR={black:'#26201d',dark:'#4a3020',brown:'#7a4e2c',blond:'#d9b45c',red:'#b5532c',grey:'#a8a6a2',white:'#e6e4df',blue:'#4a7ad0',pink:'#e47aa8'};
const CLOTH=['#c8553d','#3d74c8','#e0a63a','#4f9c8f','#8a5a9c','#2f3a44','#e8e4da','#6f8f3f','#d97aa0','#3a7a6a','#b0453a','#5a6f9c'];
function humanLook(seed=1,age='adult'){const q=rng(seed*29+7),pk=a=>a[(q()*a.length)|0];
  const skin=pk(SKIN),sen=age==='senior',kid=age==='kid';
  const hairC=sen?pk(['grey','white','grey','dark']):kid?pk(['black','dark','brown','blond','blond','red']):pk(['black','black','dark','brown','brown','blond','red',...(age==='teen'?['blue','pink']:[])]);
  const styles=sen?['short','bald','bun','short','curly']:kid?['short','pony','pigtails','curly','short','long']:['short','long','pony','bun','curly','afro','buzz','long','short','braids','bald'];
  const top=pk(CLOTH);let bottom=pk(['#3a4a6a','#2f3a44','#5a4a3a','#6a7a8a','#2b2b2b','#7a5a3a']);if(q()<.25)bottom=top;
  return{skin,hair:HAIR[hairC],hairStyle:pk(styles),top,top2:mixC(top,'#000000',.22),bottom,shoes:pk(['#2b2b2b','#e8e4da','#7a4a2a','#c8553d']),
    bag:q()<.3?pk(['backpack','shoulder','tote']):null,glasses:sen?q()<.6:q()<.15,beard:!kid&&age!=='teen'&&q()<.18,hatPref:q(),coat:pk(['#5a4a3a','#2f3a44','#7a2a2a','#3a5a4a','#c8a46a','#4a5a7a']),scarf:pk(['#c8553d','#e0a63a','#4f9c8f','#d97aa0','#e8e4da']),
    headscarf:!kid&&q()<.07,cap:!sen&&q()<.14,capCol:pk(CLOTH),aid:sen?(q()<.35?'cane':q()<.25?'rollator':q()<.08?'wheelchair':null):age==='adult'?(q()<.08?'stroller':q()<.04?'wheelchair':null):null}}
// Spezifikation für den Animations-Thread: humanSpec(seed,alter) mit alter kind|teen|erw|senior
function humanSpec(seed=1,alter='erw'){const age=AGEMAP[alter]||'adult',L=humanLook(seed,age);
  const extra=L.aid==='cane'?'stock':L.aid==='rollator'?'rollator':L.aid==='stroller'?'kinderwagen':L.aid==='wheelchair'?'rollstuhl':L.headscarf?'kopftuch':L.cap?'kappe':L.bag==='backpack'?'rucksack':L.bag?'tasche':L.glasses?'brille':'';
  return{...L,alter,age,haut:L.skin,haar:L.hairStyle,haarFarbe:L.hair,oben:L.top,unten:L.bottom,extra}}
function human(g,o={},P){
  if(P||o.alter){const sp=o;P=P||{};const age=AGEMAP[sp.alter]||sp.age||'adult';o={age,look:sp,a:P.a||0,t:P.t||0,aid:P.sit?null:(sp.aid||null),
    lite:P.lite,pose:P.sit?'sit':(P.swing??1)>0?'walk':'stand',_ph:(P.step||0)*6.283,_sw:P.swing??1,_wave:P.wave||0,_talk:P.talk||0,_hop:P.hop||0,_lean:P.lean}}
  const age=o.age||'adult',H=HUMAN[age]||HUMAN.adult,L=o.look||humanLook(o.seed||1,age),t=o.t||0,a=o.a||0,pose=o.pose||'walk';
  const sea=o.season!=null?{fruehling:0,sommer:0,herbst:0,winter:0,[['fruehling','sommer','herbst','winter'][o.season]]:1}:{fruehling:SEASON.bloom,sommer:SEASON.sum,herbst:SEASON.fall,winter:SEASON.snow};
  const win=sea.winter>.5,aut=sea.herbst>.5,sum=sea.sommer>.5;
  const[lx,ly]=sv(a,-1),[sx,sy]=sv(a,1);
  const spd=o._sw!=null?o._sw:pose==='walk'?1:0,step=(o.speed||H.speed)/(3.2*H.s),ph=o._ph!=null?o._ph:t*step*(spd?1:0),sw=Math.sin(ph);
  const hop=o._hop||0,wave=o._wave!=null?o._wave:pose==='wave'?1:0,talk=o._talk||0;
  g.save();if(hop){const[hx2,hy2]=sv(a,hop*1.6);g.fillStyle=PAL.shadow;g.beginPath();g.ellipse(hx2*.0+sv(a,1.3)[0],sv(a,1.3)[1],1.5*H.s,2*H.s,0,0,7);g.fill();g.translate(-hx2,-hy2)}
  g.scale(H.s*(1+hop*.12),H.s*(1+hop*.12));const sen=age==='senior',lean=(o._lean??sen)?.35:0;
  const aid=o.aid!==undefined?o.aid:L.aid;
  // Hilfsmittel unter/vor der Person
  if(aid==='wheelchair'){g.fillStyle=PAL.shadow;rr(g,-2.6+sx*1.4,-2.7+sy*1.4,5.4,5.4,1.2);g.fill();
    for(const s of[-1,1]){g.fillStyle='#2b2b2b';rr(g,-2.2,s*2.55-.45,3.6,.9,.45);g.fill();g.fillStyle='#9aa0a4';g.fillRect(-2,s*2.55-.12,3.2,.24)}
    g.fillStyle='#3d74c8';rr(g,-2.2,-1.9,3,3.8,.8);g.fill();g.fillStyle='#2f5fae';g.fillRect(-2.4,-1.9,.6,3.8);circ(g,2.3,-.7,.35,'#2b2b2b');circ(g,2.3,.7,.35,'#2b2b2b');
    g.strokeStyle='#9aa0a4';g.lineWidth=.3;g.beginPath();g.moveTo(.8,-1.6);g.lineTo(2.3,-.9);g.moveTo(.8,1.6);g.lineTo(2.3,.9);g.stroke()}
  if(aid==='rollator'){const ox=3.2;g.fillStyle=PAL.shadow;g.fillRect(ox-1.2+sx,-1.9+sy,2.8,3.8);g.strokeStyle='#c8553d';g.lineWidth=.45;g.beginPath();g.moveTo(1.6,-1.7);g.lineTo(ox+1.2,-1.6);g.moveTo(1.6,1.7);g.lineTo(ox+1.2,1.6);g.stroke();
    g.fillStyle='#4a4f54';g.fillRect(ox-.4,-1.2,1.4,2.4);g.fillStyle='#6a7076';g.fillRect(ox-.2,-1,1,.5);for(const[x,y] of[[ox+1.3,-1.6],[ox+1.3,1.6],[1.7,-1.8],[1.7,1.8]])circ(g,x,y,.38,'#2b2b2b');
    g.strokeStyle='#2b2b2b';g.lineWidth=.5;g.beginPath();g.moveTo(1.4,-1.8);g.lineTo(1.4,-1.1);g.moveTo(1.4,1.8);g.lineTo(1.4,1.1);g.stroke()}
  if(aid==='stroller'){const ox=4.2,sc=o.strollerCol||'#4f9c8f';g.fillStyle=PAL.shadow;rr(g,ox-2+sx,-1.6+sy,4.4,3.2,1);g.fill();
    g.strokeStyle='#3a3f44';g.lineWidth=.4;g.beginPath();g.moveTo(1.3,-1.3);g.lineTo(ox-1.9,-1.2);g.moveTo(1.3,1.3);g.lineTo(ox-1.9,1.2);g.moveTo(1.3,-1.3);g.lineTo(1.3,1.3);g.stroke();
    for(const[x,y] of[[ox-1.6,-1.65],[ox-1.6,1.65],[ox+1.6,-1.65],[ox+1.6,1.65]]){g.fillStyle='#2b2b2b';g.fillRect(x-.55,y-.22,1.1,.44)}
    g.fillStyle=sc;rr(g,ox-1.9,-1.45,4,2.9,1.2);g.fill();g.fillStyle=mixC(sc,'#ffffff',.35);rr(g,ox-1.7,-1.2,1.8,2.4,1);g.fill();
    g.fillStyle=mixC(sc,'#000000',.2);g.beginPath();g.ellipse(ox-1,0,1.1,1.45,0,-Math.PI/2,Math.PI/2);g.fill();circ(g,ox+.6,0,.55,L.skin);circ(g,ox+.8,0,.35,'#f4f1ea')}
  if(o.lite){// vereinfachte Stufe für kleinen Zoom: Schatten, Rumpf, Kopf, Haar oder Mütze
    const tc=win||aut?L.coat:L.top,hx=(sen?.5:.3);g.fillStyle=PAL.shadow;g.beginPath();g.ellipse(sx*.9,sy*.9,1.25,1.9,0,0,7);g.fill();
    if(spd&&!(pose==='sit'||aid==='wheelchair')){g.fillStyle=L.shoes;g.fillRect(sw*1.3-.4,-.95,.9,.6);g.fillRect(-sw*1.3-.4,.35,.9,.6)}
    g.fillStyle=tc;rr(g,-1,-1.9,2,3.8,.95);g.fill();const hr=age==='kid'?1.25:1.05;circ(g,hx,0,hr,L.skin);
    const hatOn=win?(L.hatPref<.7):sum?(L.hatPref<.18):false,hcol=L.headscarf?L.scarf:L.cap&&!win?L.capCol:hatOn?(win?L.scarf:'#e8d8a8'):L.hairStyle==='bald'?null:L.hair;
    if(hcol)circ(g,hx-.15,0,hr*(L.hairStyle==='afro'&&!hatOn?1.35:1),hcol);if(aid==='umbrella'||o.umbrella)circ(g,hx,0,3.2,o.umbrellaCol||L.scarf);
    g.restore();return}
  const sitting=pose==='sit'||aid==='wheelchair';
  // Schatten
  if(!hop){g.fillStyle=PAL.shadow;g.beginPath();g.ellipse(sx*.9+lean*.3,sy*.9,1.25,1.9,0,0,7);g.fill()}
  // Beine und Schuhe
  const pants=win?mixC(L.bottom,'#000000',.1):L.bottom,stride=H.stride*1.6*spd;
  if(sitting){for(const s of[-1,1]){g.fillStyle=pants;rr(g,0,s*.75-.45,1.8,.9,.4);g.fill();g.fillStyle=L.shoes;rr(g,1.6,s*.75-.42,.7,.84,.35);g.fill()}}
  else for(const s of[-1,1]){const fx=s*sw*stride*(aid==='rollator'?.6:1),fy=s*.62;g.fillStyle=L.shoes;rr(g,fx-.15,fy-.36,1.15,.72,.36);g.fill();g.fillStyle=pants;rr(g,fx*.45-.5,fy-.4,1.1,.8,.4);g.fill()}
  // Arme (hinter dem Rumpf beginnen)
  const sh=1.55,armC=win||aut?(L.coat):sum?L.skin:L.top;const sleeve=win||aut?L.coat:L.top;
  const arm=(s,hx,hy)=>{g.strokeStyle=sleeve;g.lineWidth=.78;g.lineCap='round';g.beginPath();g.moveTo(lean,s*sh);g.lineTo((lean+hx)/2,(s*sh+hy)/2);g.stroke();
    g.strokeStyle=sum&&!(win||aut)?L.skin:sleeve;g.beginPath();g.moveTo((lean+hx)/2,(s*sh+hy)/2);g.lineTo(hx,hy);g.stroke();circ(g,hx,hy,.36,win?mixC(L.coat,'#000000',.25):L.skin)};
  const hands=[];
  for(const s of[-1,1]){let hx=-s*sw*1.1*spd+lean,hy=s*(sh+.35);
    if(aid==='rollator'||aid==='stroller'){hx=1.4;hy=s*(aid==='stroller'?1.25:1.7)}
    else if(aid==='wheelchair'){hx=-.2+Math.max(0,Math.sin(t*3))*.6;hy=s*2.2}
    else if(pose==='carry'){hx=1.3;hy=s*.9}
    else if(pose==='phone'&&s<0){hx=1.2;hy=-.4}
    else if(wave>0&&s<0){const w=Math.sin(t*9)*.5;hx=hx*(1-wave)+(.4+w*.4)*wave;hy=hy*(1-wave)+(-sh-2.1+w*.2)*wave}
    else if(talk>0&&s>0){const w=Math.sin(t*5)*.35;hx=hx*(1-talk)+(1.5+w)*talk;hy=hy*(1-talk)+(.9+w*.3)*talk}
    else if(aid==='cane'&&s>0){hx=1.3+Math.max(0,sw)*.4;hy=sh+.5}
    else if(aid==='umbrella'&&s<0){hx=.6;hy=-.3}
    else if(sitting){hx=1;hy=s*1.1}
    hands.push([s,hx,hy])}
  for(const[s,hx,hy] of hands)arm(s,hx,hy);
  if(aid==='cane'){const[,hx,hy]=hands[1];g.strokeStyle='#6e5444';g.lineWidth=.35;g.beginPath();g.moveTo(hx,hy);g.lineTo(hx+.5,hy+.1);g.stroke();circ(g,hx+.5,hy+.1,.22,'#3a3f44')}
  if(pose==='carry'){box(g,1.2,-1.1,1.6,2.2,'#c89a5c',a,.6);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=.2;g.beginPath();g.moveTo(1.2,0);g.lineTo(2.8,0);g.stroke()}
  if(pose==='phone'){g.fillStyle='#2b2b2b';g.fillRect(1.2,-.75,.5,.8);g.fillStyle='#9ad0ff';g.fillRect(1.27,-.68,.36,.6)}
  // Tasche, Rucksack
  if(L.bag==='backpack'){g.fillStyle=mixC(L.top,'#3a3f44',.5);rr(g,lean-1.75,-1.1,1.1,2.2,.45);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(lean-1.6,-.9,.8,.4)}
  // Rumpf: Schultern als Oval, Mantel im Winter etwas länger
  const tc=win||aut?L.coat:L.top,body=win?2.05:1.9,dep=win?1.25:1.05;g.fillStyle=mixC(tc,'#000000',.28);rr(g,lean-dep,-body,2*dep,2*body,dep*.95);g.fill();
  g.fillStyle=tc;rr(g,lean-dep+.15,-body+.15,2*dep-.3,2*body-.3,dep*.85);g.fill();
  g.fillStyle=lit(tc,0,-1,a,1.25);rr(g,lean-dep*.55+lx*.2,-body*.75+ly*.4,dep*.9,body*1.1,dep*.45);g.fill();
  if(win){g.fillStyle=mixC(tc,'#000000',.3);for(const y of[-.6,.6])circ(g,lean+dep*.55,y*.5,.12,'#d8d0c0')}
  if(sum&&!(win||aut)&&L.hatPref<.25){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(lean-.15,-body+.4,.3,2*body-.8)}
  if(L.bag==='shoulder'||L.bag==='tote'){g.strokeStyle='#5a3a2a';g.lineWidth=.25;g.beginPath();g.moveTo(lean+.6,-1.4);g.lineTo(lean-.5,1.5);g.stroke();g.fillStyle=L.bag==='tote'?'#e8dcc0':'#7a4a2a';rr(g,lean-.9,1.6,1.4,.9,.3);g.fill()}
  if(win||(aut&&L.hatPref>.5)){g.fillStyle=L.scarf;rr(g,lean-.2,-1.15,1,2.3,.5);g.fill();g.fillRect(lean-1,.35,1.1,.45)}
  // Kopf
  const hx0=lean+(sen?.35:.15),hr=age==='kid'?1.25:1.05;
  g.fillStyle=PAL.shadow;g.beginPath();g.arc(hx0+sx*.5,sy*.5,hr,0,7);g.fill();
  circ(g,hx0,0,hr,L.skin);circ(g,hx0+hr*.92,-hr*.25,.18,mixC(L.skin,'#000000',.15));circ(g,hx0+hr*.92,hr*.25,.18,mixC(L.skin,'#000000',.15));
  const hc=L.hair,hcl=mixC(hc,'#ffffff',.22),st=L.hairStyle;
  const hatOn=win?(L.hatPref<.7):aut?(L.hatPref<.25):sum?(L.hatPref<.18):false;
  if(L.headscarf&&!(win&&hatOn)){const hs=L.scarf;g.fillStyle=mixC(hs,'#000000',.15);g.beginPath();g.ellipse(hx0-hr*.9,0,1.1,.7,0,0,7);g.fill();circ(g,hx0-.05,0,hr*1.1,hs);g.fillStyle=mixC(hs,'#ffffff',.25);g.beginPath();g.ellipse(hx0-.2+lx*.3,ly*.3,hr*.55,hr*.4,0,0,7);g.fill();g.strokeStyle=mixC(hs,'#000000',.2);g.lineWidth=.16;g.beginPath();g.arc(hx0-.05,0,hr*1.05,-Math.PI*.4,Math.PI*.4);g.stroke()}
  else if(L.cap&&!win){circ(g,hx0-.05,0,hr*1.03,L.capCol);g.fillStyle=mixC(L.capCol,'#000000',.2);g.beginPath();g.ellipse(hx0+hr*.95,0,.75,hr*.85,0,-Math.PI/2,Math.PI/2);g.fill();circ(g,hx0-.15+lx*.3,ly*.3,hr*.45,mixC(L.capCol,'#ffffff',.25));circ(g,hx0-.05,0,.18,mixC(L.capCol,'#000000',.3))}
  else if(hatOn){const hc2=win?L.scarf:sum?'#e8d8a8':L.coat;
    if(sum){circ(g,hx0,0,hr*1.55,mixC(hc2,'#000000',.12));circ(g,hx0,0,hr*1.45,hc2);circ(g,hx0-.1,0,hr*.85,mixC(hc2,'#000000',.08));g.fillStyle='#c8553d';g.fillRect(hx0-hr*.85,-.15,hr*1.7,.3)}
    else{circ(g,hx0-.1,0,hr*1.02,hc2);circ(g,hx0-.2+lx*.3,ly*.3,hr*.55,mixC(hc2,'#ffffff',.25));if(win)circ(g,hx0-.5,0,.45,'#f4f1ea');g.fillStyle=mixC(hc2,'#000000',.2);g.fillRect(hx0+hr*.55,-hr*.8,.28,hr*1.6)}}
  else if(st!=='bald'){
    if(st==='long'||st==='braids'){g.fillStyle=hc;rr(g,hx0-hr-1.1,-hr*.95,hr+.9,hr*1.9,.8);g.fill();if(st==='braids'){g.strokeStyle=mixC(hc,'#000000',.3);g.lineWidth=.18;for(let k=-.6;k<=.6;k+=.4){g.beginPath();g.moveTo(hx0-hr,k);g.lineTo(hx0-hr-1,k);g.stroke()}}}
    if(st==='pony'){g.fillStyle=hc;g.beginPath();g.ellipse(hx0-hr-.6+Math.sin(ph*2)*.12,Math.sin(ph)*.25,.8,.42,0,0,7);g.fill()}
    if(st==='pigtails'){circ(g,hx0-.2,-hr-.25,.45,hc);circ(g,hx0-.2,hr+.25,.45,hc)}
    const R=st==='afro'?hr*1.42:st==='curly'?hr*1.12:st==='buzz'?hr*.92:hr*1.02,cx=hx0-(st==='buzz'?.05:.18);
    if(st==='afro'||st==='curly'){for(let i=0;i<9;i++){const an=i/9*6.283;circ(g,cx+Math.cos(an)*R*.72,Math.sin(an)*R*.72,R*.4,hc)}circ(g,cx,0,R*.8,hc);for(let i=0;i<5;i++){const an=i*1.3;circ(g,cx+Math.cos(an)*R*.4+lx*.2,Math.sin(an)*R*.4+ly*.2,R*.16,hcl)}}
    else{g.fillStyle=hc;g.beginPath();g.arc(cx,0,R,Math.PI*.38,Math.PI*1.62+Math.PI*.0,false);g.arc(cx+R*.2,0,R*.82,-Math.PI*.38,Math.PI*.38,false);g.closePath();g.fill();
      g.fillStyle=hcl;g.beginPath();g.ellipse(cx-.1+lx*.3,ly*.35,R*.5,R*.32,0,0,7);g.fill();
      if(st!=='buzz'){g.strokeStyle=mixC(hc,'#000000',.25);g.lineWidth=.14;g.beginPath();g.moveTo(cx-R*.8,-R*.1);g.quadraticCurveTo(cx,-.05,cx+R*.85,-R*.25);g.stroke()}}
    if(st==='bun'){circ(g,hx0-hr*.9,0,.55,hc);circ(g,hx0-hr*.95+lx*.15,ly*.15,.25,hcl)}}
  else{g.fillStyle=mixC(L.skin,'#ffffff',.25);g.beginPath();g.ellipse(hx0-.1+lx*.3,ly*.3,hr*.45,hr*.3,0,0,7);g.fill();if(sen){g.fillStyle=HAIR.white;g.beginPath();g.arc(hx0-.1,0,hr,Math.PI*.55,Math.PI*1.45);g.arc(hx0-.1,0,hr*.6,Math.PI*1.45,Math.PI*.55,true);g.fill()}}
  if(L.beard&&!hatOn){g.fillStyle=L.hair;g.beginPath();g.arc(hx0+.2,0,hr*.95,-Math.PI*.38,Math.PI*.38);g.lineTo(hx0+hr*.4,0);g.closePath();g.fill()}
  if(L.glasses){g.strokeStyle='#2b2b2b';g.lineWidth=.16;g.beginPath();g.moveTo(hx0+hr*.95,-hr*.55);g.lineTo(hx0+hr*.95,hr*.55);g.stroke()}
  if(aid==='umbrella'||o.umbrella){const uc=o.umbrellaCol||L.scarf;g.fillStyle=PAL.shadow;g.beginPath();g.arc(hx0+sx*1.5,sy*1.5,3.2,0,7);g.fill();for(let i=0;i<8;i++){g.fillStyle=i%2?uc:mixC(uc,'#ffffff',.3);g.beginPath();g.moveTo(hx0,0);g.arc(hx0,0,3.3,i/8*6.283,(i+1)/8*6.283);g.closePath();g.fill()}circ(g,hx0,0,.3,'#3a3f44')}
  g.restore()}
// parkBench(g,a,{len}) Parkbank längs y, Sitzende blicken nach +x. Gibt Sitzpunkte [[x,y],..] zurück (lokal).
function parkBench(g,a=0,o={}){const len=o.len||8,h=len/2;shadowRect(g,-1.8,-h,3.2,len,a,1.6,.6);
  for(const y of[-h+.8,h-.8]){g.fillStyle='#3a3f44';g.fillRect(-1.6,y-.35,2.8,.7)}
  g.fillStyle=PAL.wood2;g.fillRect(-1.9,-h,.9,len);g.fillStyle=lit(PAL.wood,0,-1,a,1.1);g.fillRect(-1.85,-h+.1,.35,len-.2);
  for(let i=0;i<3;i++){g.fillStyle=i%2?PAL.wood:lighten(PAL.wood,.08);g.fillRect(-.7+i*.7,-h+.2,.62,len-.4)}
  const n=Math.max(1,Math.floor(len/3.2)),seats=[];for(let i=0;i<n;i++)seats.push([.1,-h+len*(i+.5)/n]);return seats}
// Philipp 1.1.: Festgäste, Hochzeit, Einsatzkräfte waren nur Punkte. Jetzt gestaltete Figur (Oberteil = col, Rest je Farbe fest); a = Blickrichtung
const _pSpec={};
function person(g,col='#3a3f44',x=0,y=0,a=0,st){let sp=_pSpec[col];if(!sp){let h=7;for(let i=0;i<col.length;i++)h=(h*31+col.charCodeAt(i))>>>0;sp=_pSpec[col]={...humanSpec(h%997+1,'erw'),oben:col,extra:''}}
  try{g.save();g.translate(x,y);g.rotate(a);human(g,sp,{a,swing:st&&st.swing||0,step:st&&st.step||0,wave:0,talk:0,t:0,lite:false});g.restore()}catch(e){g.restore();g.fillStyle=PAL.shadow;g.beginPath();g.arc(x+1,y+1,1.6,0,7);g.fill();circ(g,x,y,1.5,col)}}
function smoke(g,t){const r=2+t*6;g.fillStyle=`rgba(235,235,230,${.75*(1-t)})`;g.beginPath();g.arc(t*4,-t*10,r,0,7);g.fill();
  g.strokeStyle=`rgba(255,255,255,${.4*(1-t)})`;g.setLineDash([2,2]);g.lineWidth=.8;g.beginPath();g.arc(t*4,-t*10,r*.7,0,7);g.stroke();g.setLineDash([])}

<<<<<<< HEAD
return{wash,washSize,museum,museumSize,museumDyn,museumLicht,kunst,KUNST_INFO,KUNST_SAAL,park,parkSize,parkSd,sport,sportSize,sportSeed,sportPk,plow,filz,filzUrl,wache,wacheDyn,wacheAnim,ringWalk,churchYard,farmUp,farmBuild,farmAnimals,windBlades,farmWind,farmBase,farmBaseChimney,FARM_ADD,farmChimney,FARM_UP,plaza,plazaFit,human,humanSpec,parkBench,humanLook,HUMAN,SKIN,HAIR,handIcon,gantry,beacon,lightbar,block,blockPoly,blockPolyFit,blockPolyWindows,blockPolyInfo,setTime,DAY,nightTint,glow,windows,lamp,lampsAlong,carLights,floodlight,moonGlint,setSeason,SEASON,pumpkin,snowman,xmasTree,fairyLights,flowers,fieldShape,paddock,orchard,vines,greenhouse,railBridge,railSignal,underpass,portCrane,container,bollard,DYN,fence,helipad,parking,garage,bagCart,heli,HELI,bunting,confetti,heart,trailer,hitch,PAL,ROAD,rng,lighten,darken,size,chimney,building,variants,animal,fairWheel,carousel,beam,cone,runway,taxiway,apron,plane,PLANES,barrel,RES,cargo,forest,pasture,construction,millBlades,icon,need,FAM,lots,gardenBase,gardenDetail,gardenLife,sidewalks,roundabout,trafficLight,stopLine,busStop,ground,river,pond,field,fieldRect,tree,strokeRoads,roadside,roadwear,offset,zebra,strokeRails,crossing,pier,vehicle,cow,person,smoke,hafenAnim};
=======
return{waterHouse,waterHouseSize,museum,museumSize,museumDyn,museumLicht,kunst,KUNST_INFO,KUNST_SAAL,park,parkSize,parkSd,sport,sportSize,sportSeed,sportPk,plow,filz,filzUrl,wache,wacheDyn,wacheAnim,ringWalk,churchYard,farmUp,farmBuild,farmAnimals,windBlades,farmWind,farmBase,farmBaseChimney,FARM_ADD,farmChimney,FARM_UP,plaza,plazaFit,human,humanSpec,parkBench,humanLook,HUMAN,SKIN,HAIR,handIcon,gantry,beacon,lightbar,block,blockPoly,blockPolyFit,blockPolyWindows,blockPolyInfo,setTime,DAY,nightTint,glow,windows,lamp,lampsAlong,carLights,floodlight,moonGlint,setSeason,SEASON,pumpkin,snowman,xmasTree,fairyLights,flowers,fieldShape,paddock,orchard,vines,greenhouse,railBridge,railSignal,underpass,portCrane,container,bollard,DYN,fence,helipad,parking,garage,bagCart,heli,HELI,bunting,confetti,heart,trailer,hitch,PAL,ROAD,rng,lighten,darken,size,chimney,building,variants,animal,fairWheel,carousel,beam,cone,runway,taxiway,apron,plane,PLANES,barrel,RES,cargo,forest,pasture,construction,millBlades,icon,need,FAM,lots,gardenBase,gardenDetail,gardenLife,sidewalks,roundabout,trafficLight,stopLine,busStop,ground,river,pond,field,fieldRect,tree,strokeRoads,roadside,roadwear,offset,zebra,strokeRails,crossing,pier,vehicle,cow,person,smoke,hafenAnim};
>>>>>>> origin/main
})();
if(typeof module!=='undefined')module.exports=ART;

