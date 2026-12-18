/* ANIM Paket 6 – Menschen. Braucht ART, anim.js. Nutzt ART.human/ART.humanSpec, falls vorhanden, sonst einen Platzhalter.
 *
 *  const crowd = life.add(ANIM.crowd({wege:[{path,seite}], baenke:[{x,y,a}], plaetze:[{x,y,r,kinder?,innen?}], n:30}));
 *  Zeichnung: ART.human(g,{age,look,pose,t,aid,a,speed}) aus dem Visuals-Thread; Hilfsmittel cane, rollator, wheelchair, stroller.
 *  crowd.detail = true             // immer gestaltete Figuren (bei kleinem Zoom lite + crowd.k grösser)
 *  crowd.setWege(wege)            // nach Strassenänderung: Wege tauschen, Leute laufen weiter
 *  ANIM.crowd({..., frei:(x,y)=>bool})  // false in Gebäuden und auf der Fahrbahn ausser an Knoten.
 *                                 // Wege zu Bänken/Plätzen gehen dann über Ankerpunkte, nie Luftlinie durch Häuser/über die Strasse.
 *                                 // Wo ein Weg selbst durch ein Gebäude führt, blendet die Person kurz aus (p.alpha < .03 = unsichtbar).
 *  crowd.setFrei(f)               // nach Gebäudeänderungen: Anker neu berechnen
 *  crowd.lite   = zoom < 2.5       // mittlerer Zoom: vereinfachte Figuren (ART pose.lite, ca. 1/3 der Kosten)
 *  crowd.max = 30                  // Obergrenze, z. B. mit Einwohnerzahl wachsen lassen
 *
 *  Verhalten: Gehen mit Armschwung, Tempo je Alter (Kind rennt und hüpft, Senior langsam mit Pausen),
 *  Winken beim Begegnen, Plaudergruppen auf Plätzen, Hund an der Leine (schnüffelt), Sitzen auf Bänken,
 *  Kinder spielen Fangen, Kinderwagen.
 *
 *  ANIM.drawHuman(g, spec, pose)   Platzhalter-Zeichnung nach derselben Schnittstelle wie ART.human
 *  ANIM.humanSpec(seed, alter)     Platzhalter-Generator (divers), falls ART.humanSpec fehlt
 *  pose = {a, step 0..1, swing 0..1, hop 0..1, wave 0..1, talk 0..1, sit, lean}
 */
(()=>{
const A=ANIM,TAU=Math.PI*2,clamp=A.clamp;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0];
const wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
const SKIN=['#f3d2b8','#ecc19c','#d9a27a','#b97d55','#8f5a38','#6b4128','#4e2f1d'];
const HAIR=['#2b2118','#4a3020','#6b4a2a','#a8783e','#d2b06a','#1a1a1a','#8a3a22'];
const CLOTH=['#c8553d','#3d74c8','#e8c240','#4f9c8f','#8a6aa8','#e07a3a','#efeae0','#3a3f44','#6fae4a','#d98ba0','#2f5d7a'];
const PANTS=['#3a3f44','#2f4a6a','#5a4a3a','#6b6f75','#26323c','#7a5a3a'];
const AGE={kind:{s:.72,v:[16,24]},teen:{s:.88,v:[12,15]},erw:{s:1,v:[10,13]},senior:{s:.96,v:[5.5,7.5]}};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

A.humanSpec=(seed=1,alter)=>{
  if(ART.humanSpec)return ART.humanSpec(seed,alter);
  const r=rng(seed*977+13),pk=a=>a[(r()*a.length)|0];
  alter=alter||pk(['kind','kind','teen','erw','erw','erw','senior','senior']);
  const ex=alter==='senior'?pk(['','stock','brille','tasche','kappe']):alter==='erw'?pk(['','','rucksack','tasche','kopftuch','kappe','brille']):alter==='teen'?pk(['','rucksack','kappe']):pk(['','','kappe']);
  return{alter,haut:pk(SKIN),haar:pk(['kurz','lang','zopf','glatze','locken']),haarFarbe:alter==='senior'?pk(['#d8d4cc','#bdb8ae','#9a958c']):pk(HAIR),
    oben:pk(CLOTH),unten:pk(PANTS),extra:ex};
};

// Platzhalter: Draufsicht, Blick +x
A.drawHuman=(g,sp,po={})=>{
  const S=AGE[sp.alter]?.s||1,st=Math.sin((po.step||0)*TAU),sw=(po.swing??1)*(po.sit?0:1),hop=po.hop||0;
  g.save();g.scale(S,S);
  // Schatten (hüpft weg vom Körper)
  g.fillStyle='rgba(30,40,20,.22)';g.beginPath();g.ellipse(.9+hop*2,.9+hop*2,1.7,2,0,0,TAU);g.fill();
  if(hop)g.scale(1+hop*.12,1+hop*.12);
  if(sp.extra==='kinderwagen'){g.fillStyle='rgba(30,40,20,.2)';g.fillRect(3.4,-1.2,4,3);g.fillStyle='#3f4a55';g.fillRect(2.4,-.15,1.2,.3);
    g.fillStyle='#5a7fa8';g.beginPath();g.roundRect(3.2,-1.6,3.8,3.2,1);g.fill();g.fillStyle='#46668a';g.beginPath();g.roundRect(5,-1.6,2,3.2,[0,1,1,0]);g.fill()}
  // Beine
  const lg=po.sit?1.5:st*1.1*sw;g.fillStyle=sp.unten;
  g.beginPath();g.ellipse(lg,-.65,.75,.45,0,0,TAU);g.fill();g.beginPath();g.ellipse(po.sit?1.5:-lg,.65,.75,.45,0,0,TAU);g.fill();
  // Rucksack
  if(sp.extra==='rucksack'){g.fillStyle='#7a5a3a';g.beginPath();g.roundRect(-2,-1,1.2,2,.4);g.fill()}
  // Körper
  g.fillStyle=sp.oben;g.beginPath();g.ellipse(0,0,1.05,1.65,0,0,TAU);g.fill();
  g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.ellipse(-.2,-.5,.6,.9,0,0,TAU);g.fill();
  // Arme (gegengleich zu den Beinen), rechter Arm winkt
  const arm=-st*.9*sw,dk=sp.oben;
  const wv=po.wave||0,tk=po.talk||0;
  g.fillStyle=dk;g.beginPath();g.ellipse(arm+tk*.6*Math.sin((po.t||0)*9),-1.75,.55,.42,0,0,TAU);g.fill();
  if(wv>0){const ww=Math.sin((po.t||0)*14)*.7;g.strokeStyle=dk;g.lineWidth=.8;g.lineCap='round';g.beginPath();g.moveTo(0,1.6);g.lineTo(.4+ww*.4,2.6+wv*.8);g.stroke();
    g.fillStyle=sp.haut;g.beginPath();g.arc(.4+ww*.5,2.8+wv*.9,.42,0,TAU);g.fill()}
  else{g.fillStyle=dk;g.beginPath();g.ellipse(-arm,1.75,.55,.42,0,0,TAU);g.fill();g.fillStyle=sp.haut;g.beginPath();g.arc(-arm+.35,1.85,.3,0,TAU);g.fill()}
  if(sp.extra==='tasche'){g.fillStyle='#8a5a32';g.fillRect(-arm-.6,2.1,1.2,.9)}
  if(sp.extra==='stock'){g.strokeStyle='#6a4a32';g.lineWidth=.35;g.beginPath();g.moveTo(.2,1.9);g.lineTo(1.4+(po.lean||0)*.4,2.3);g.stroke()}
  // Kopf
  const hx=.15;g.fillStyle=sp.haut;g.beginPath();g.arc(hx,0,1.02,0,TAU);g.fill();
  if(sp.extra==='kopftuch'){g.fillStyle=sp.oben==='#efeae0'?'#8a6aa8':sp.oben;g.beginPath();g.arc(hx-.08,0,1.1,Math.PI*.35,Math.PI*1.65);g.closePath();g.fill();g.beginPath();g.arc(hx-.08,0,1.08,Math.PI*1.4,Math.PI*.6,true);g.fill()}
  else if(sp.haar!=='glatze'){g.fillStyle=sp.haarFarbe;g.beginPath();g.arc(hx-.1,0,1.06,Math.PI*.45,Math.PI*1.55);g.closePath();g.fill();
    g.beginPath();g.ellipse(hx-.15,0,.75,.95,0,0,TAU);g.fill();
    if(sp.haar==='lang'){g.beginPath();g.ellipse(hx-1,0,.55,.9,0,0,TAU);g.fill()}
    if(sp.haar==='zopf'){g.beginPath();g.arc(hx-1.3,0,.42,0,TAU);g.fill()}
    if(sp.haar==='locken'){for(const[dx,dy]of[[-.6,-.7],[-.7,.6],[-.2,-.95],[-.25,.95]]){g.beginPath();g.arc(hx+dx,dy,.35,0,TAU);g.fill()}}}
  else{g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.arc(hx-.2,-.25,.4,0,TAU);g.fill()}
  if(sp.extra==='kappe'){g.fillStyle=sp.oben;g.beginPath();g.arc(hx-.05,0,.95,0,TAU);g.fill();g.fillRect(hx+.6,-.55,.65,1.1)}
  if(sp.extra==='brille'){g.fillStyle='rgba(30,30,30,.7)';g.fillRect(hx+.75,-.55,.22,1.1)}
  g.restore();
};

/* ---------- Menge ---------- */
A.crowd=({wege=[],baenke=[],plaetze=[],n=24,hunde=.18,frei=null})=>{
  const dummy=document.createElement('canvas').getContext('2d');
  const ppl=[],benches=baenke.map(b=>{const a=b.a||0;
    if(ART.parkBench){const th=a-Math.PI/2,c=Math.cos(th),s=Math.sin(th),loc=ART.parkBench(dummy,th,{})||[[0,-2],[0,2]];
      return{...b,face:th,seats:loc.map(([x,y])=>({x:b.x+x*c-y*s,y:b.y+x*s+y*c,used:null}))}}
    const c=Math.cos(a),s=Math.sin(a);return{...b,face:a+Math.PI/2,seats:[-2.6,2.6].map(o=>({x:b.x+c*o-s*.4,y:b.y+s*o+c*.4,used:null}))}});
  let seed=1;const kidPl=plaetze.filter(q=>q.kinder),chatPl=plaetze.filter(q=>!q.kinder);
  // Ziele (Bänke, Plätze) mit Ankerpunkten: Stelle auf einem Weg, von der aus das Ziel in gerader Linie frei erreichbar ist.
  // Niemand geht mehr Luftlinie durch Häuser oder quer über die Fahrbahn: erst den Weg entlang bis zum Anker, nur die letzten Meter frei.
  const R=70,ziele=[...benches.map(b=>(b.z={b,x:b.x,y:b.y,anc:[]})),...plaetze.map(pl=>(pl.z={pl,x:pl.x,y:pl.y,anc:[]}))];
  const F=(x,y)=>!e.frei||e.frei(x,y);
  function clear(x1,y1,x2,y2){if(!e.frei)return true;const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/1.5);
    for(let i=0;i<=n;i++){const k=i/n;if(!e.frei(x1+(x2-x1)*k,y1+(y2-y1)*k))return false}return true}
  const at=(w,s,dir)=>w.path.at(s,dir*w.seite);
  function anker(){for(const z of ziele){z.anc=[];
    for(const w of wege){const L=w.path.len,n=Math.max(2,Math.ceil(L/6));
      for(const d of[1,-1]){let best=null,bd=R*R;
        for(let i=0;i<=n;i++){const s=L*i/n,q=at(w,s,d),dd=(q.x-z.x)**2+(q.y-z.y)**2;
          if(dd<bd&&F(q.x,q.y)&&clear(q.x,q.y,z.x,z.y)){bd=dd;best={w,s,dir:d}}}
        if(best)z.anc.push(best)}}}}
  function out(p){if(p.seat){p.seat.used=null;p.seat=null}dropGrp(p);p.st='out'}
  function walkOn(p,w,s,dir){p.st='walk';p.w=w;p.s=s;p.dir=dir;p.goal=Math.random()<.5?pickGoal(p):null;p.hid=blocked(p);p.hc=.05}
  // Liegt der Weg hier oder kurz voraus in einem Gebäude? (dann ausblenden, bevor die Person hineingeht)
  function blocked(p,sp=p.v){const w=p.w;if(!e.frei)return false;for(const k of[0,2,3+sp*.25]){const q=at(w,clamp(p.s+p.dir*k,0,w.path.len),p.dir);if(!F(q.x,q.y))return true}return false}
  function wants(p,z){if(z.b)return p.aid!=='wheelchair'&&p.aid!=='stroller'&&z.b.seats.some(s=>!s.used);
    return z.pl.kinder?p.age==='kid':p.age!=='kid'&&!p.dog&&!p.aid}
  function pickGoal(p){const c=[];for(const z of ziele)if(wants(p,z))for(const a of z.anc)if(a.w===p.w&&a.dir===p.dir&&(a.s-p.s)*p.dir>2)c.push({z,a});return c.length?pick(c):null}
  function onPath(p){if(!wege.length){p.st='gone';return}
    for(let i=0;i<8;i++){const w=pick(wege),dir=Math.random()<.5?1:-1,s=rnd(0,w.path.len),q=at(w,s,dir);
      if(F(q.x,q.y)){p.x=q.x;p.y=q.y;p.a=q.a+(dir<0?Math.PI:0);walkOn(p,w,s,dir);return}}
    p.st='gone'}
  const MAPA={kid:'kind',teen:'teen',adult:'erw',senior:'senior'};
  function make(age){
    age=age||pick(['kid','kid','teen','adult','adult','adult','adult','senior','senior']);
    const sd=seed++*7+3,H=(ART.HUMAN&&ART.HUMAN[age])||{speed:AGE[MAPA[age]].v[0]};
    let aid=null;const r=Math.random();
    if(age==='senior')aid=r<.25?'cane':r<.37?'rollator':r<.42?'wheelchair':null;
    else if(age==='adult')aid=r<.09?'stroller':r<.12?'wheelchair':null;
    const sp=A.humanSpec(sd,MAPA[age]),look=null;
    sp.extra=aid==='stroller'?'kinderwagen':aid==='cane'?'stock':aid==='rollator'?'rollator':aid==='wheelchair'?'rollstuhl':(sp.extra==='stock'||sp.extra==='rollator'||sp.extra==='rollstuhl'||sp.extra==='kinderwagen')?'':sp.extra;
    const v=H.speed*rnd(.9,1.15)*(aid==='wheelchair'?1.1:aid==='rollator'?.8:1);
    const p={age,sd,look,sp,aid,v,st:'walk',t:rnd(0,9),wt:rnd(0,9),ph:rnd(0,1),x:0,y:0,a:0,wave:0,talk:0,hop:0,waved:0,timer:0,life:rnd(40,120),alpha:0,hc:0,hid:false,
      phone:age==='teen'&&Math.random()<.4};
    if(age==='adult'&&!aid&&Math.random()<hunde)p.dog={x:0,y:0,a:0,sniff:0,t:rnd(0,9)};
    if(age==='kid'&&Math.random()<.35)p.hopper=true;
    return p}
  function goTo(p,x,y,then){p.st='goto';p.tx=x;p.ty=y;p.then=then}
  // Plaudergruppe: Platz in einer Gruppe reservieren (Position gx,gy), false wenn kein freier Fleck
  function joinGrp(p,pl){if(!pl.groups)pl.groups=[];let grp=pl.groups.find(g=>g.m.length<4);
    if(!grp){for(let i=0;i<6&&!grp;i++){const an=rnd(0,TAU),d=rnd(pl.innen||0,Math.max((pl.innen||0)+1,pl.r*.7)),x=pl.x+Math.cos(an)*d,y=pl.y+Math.sin(an)*d;
        if(F(x,y))grp={x,y,m:[]}}
      if(!grp)return false;pl.groups.push(grp)}
    grp.m.push(p);const an=grp.m.length*2.1;p.gx=grp.x+Math.cos(an)*3.4;p.gy=grp.y+Math.sin(an)*3.4;p.grp=grp;p.pl=pl;p.timer=rnd(10,25);return true}
  function dropGrp(p){const g=p.grp;if(!g)return;g.m.splice(g.m.indexOf(p),1);if(!g.m.length&&p.pl.groups)p.pl.groups.splice(p.pl.groups.indexOf(g),1);p.grp=null}
  function chatNow(p){p.st='chat';p.a=Math.atan2(p.grp.y-p.y,p.grp.x-p.x)}
  function sit(p,b,seat){p.st='sit';p.seat=seat;p.bench=b;seat.used=p;p.x=seat.x;p.y=seat.y;p.a=b.face;p.timer=rnd(12,30)}
  // Am Anker angekommen: die letzten Meter frei zum Ziel (nur wenn die Linie frei ist)
  function enter(p,z){
    if(z.b){const seat=z.b.seats.find(s=>!s.used);if(seat&&clear(p.x,p.y,seat.x,seat.y)){seat.used=p;p.seat=seat;goTo(p,seat.x,seat.y,()=>sit(p,z.b,seat))}return}
    const pl=z.pl;
    if(pl.kinder){for(let i=0;i<4;i++){const tx=pl.x+rnd(-pl.r,pl.r)*.5,ty=pl.y+rnd(-pl.r,pl.r)*.5;if(clear(p.x,p.y,tx,ty)){goTo(p,tx,ty,()=>{p.st='play';p.pl=pl;p.timer=rnd(20,45)});return}}return}
    if(joinGrp(p,pl)){if(clear(p.x,p.y,p.gx,p.gy))goTo(p,p.gx,p.gy,()=>chatNow(p));else dropGrp(p)}}
  // Ziel verlassen: zurück zu einem Anker, von dem aus die Linie frei ist, sonst ausblenden
  function leave(p,z){const c=(z?z.anc:[]).filter(a=>!a.w.dead).map(a=>({a,q:at(a.w,a.s,a.dir)})).filter(o=>clear(p.x,p.y,o.q.x,o.q.y));
    if(!c.length||p.life<0){out(p);return}
    const {a,q}=pick(c);goTo(p,q.x,q.y,()=>{walkOn(p,a.w,a.s,a.dir);p.goal=null})}
  // Weg weg (Strasse geändert): zum nächsten frei erreichbaren Wegpunkt, sonst ausblenden
  function reroute(p){let best=null,bd=90*90;
    for(const w of wege){const L=w.path.len,n=Math.max(2,Math.ceil(L/12));for(const d of[1,-1])for(let i=0;i<=n;i++){const s=L*i/n,q=at(w,s,d),dd=(q.x-p.x)**2+(q.y-p.y)**2;
      if(dd<bd&&F(q.x,q.y)&&clear(p.x,p.y,q.x,q.y)){bd=dd;best={w,s,d,q}}}}
    if(!best){out(p);return}
    const {w,s,d,q}=best;goTo(p,q.x,q.y,()=>walkOn(p,w,s,d))}
  // Startbelegung: Gruppen auf Plätzen, Leute auf Bänken, Kinder beim Spielen, der Rest geht
  function fill(first){
    while(ppl.length<e.max){const p=make(),r=Math.random();
      if(first&&r<.22&&chatPl.length&&p.age!=='kid'&&!p.aid&&!p.dog&&joinGrp(p,pick(chatPl))){p.x=p.gx;p.y=p.gy;chatNow(p)}
      else if(first&&r<.5&&kidPl.length&&p.age==='kid'){const pl=pick(kidPl);p.st='play';p.pl=pl;p.timer=rnd(20,45);p.x=pl.x+rnd(-pl.r,pl.r)*.5;p.y=pl.y+rnd(-pl.r,pl.r)*.5;p.a=rnd(0,TAU)}
      else if(first&&r<.44&&benches.length&&p.aid!=='wheelchair'&&p.aid!=='stroller'){const b=pick(benches),seat=b.seats.find(s=>!s.used);if(seat)sit(p,b,seat);else onPath(p)}
      else onPath(p);
      if(p.st==='gone')break;
      if(p.dog){p.dog.x=p.x-Math.cos(p.a)*3;p.dog.y=p.y-Math.sin(p.a)*3}
      ppl.push(p)}}
  const e={layer:'ground',kind:'crowd',ppl,max:n,detail:true,lite:false,frei,t:0,chk:0,
    // Wege austauschen, ohne die Menge neu aufzubauen. Wer auf einem entfernten Weg geht, sucht sich den nächsten Weg (max. 90 px), sonst blendet er aus.
    setWege(neu){const keep=new Set(neu);for(const w of wege)if(!keep.has(w))w.dead=true;for(const w of neu)w.dead=false;wege.length=0;wege.push(...neu);anker()},
    // Prüffunktion tauschen (z. B. nach neuen Gebäuden): Anker werden neu berechnet
    setFrei(f){this.frei=f;anker()},
    step(dt){this.t+=dt;if(ppl.length<this.max&&Math.random()<dt*.8)fill(false);
      for(const p of ppl){p.t+=dt;p.life-=dt;p.wave=Math.max(0,p.wave-dt);p.waved-=dt;
        if(p.st==='out'){p.alpha-=dt*2;if(p.alpha<=0)p.st='gone';continue}
        p.alpha=clamp(p.alpha+(p.hid?-dt*8:dt*1.5),0,1);
        let moving=false,sp=p.v;
        if(p.st==='walk'&&p.w&&p.w.dead)reroute(p);
        if(p.st==='walk'){const w=p.w;
          if(p.pause>0){p.pause-=dt}else{
            if(p.age==='senior'&&Math.random()<dt*.05)p.pause=rnd(1,2.5);
            if(p.hopper)sp*=1.7;
            if(p.dog&&p.dog.sniff>0)sp*=.15;if(p.wave>0)sp*=.5;
            p.s+=p.dir*sp*dt;moving=true}
          // Ziel erreicht: am Anker vom Weg abbiegen
          if(p.goal&&(p.s-p.goal.a.s)*p.dir>=0){const g=p.goal;p.goal=null;p.s=g.a.s;const q=at(w,p.s,p.dir);p.x=q.x;p.y=q.y;enter(p,g.z)}
          // Wegende (Knoten): dort auf die andere Seite queren und zurückgehen
          else if(p.s<=0||p.s>=w.path.len){p.s=clamp(p.s,0,w.path.len);
            if(p.life<0)out(p);
            else{const q=at(w,p.s,-p.dir),s=p.s,d=-p.dir;
              if(clear(p.x,p.y,q.x,q.y)){p.pause=rnd(.3,1.2);goTo(p,q.x,q.y,()=>walkOn(p,w,s,d))}else out(p)}}
          if(p.st==='walk'){const q=at(w,p.s,p.dir),na=q.a+(p.dir<0?Math.PI:0);p.x=q.x;p.y=q.y;p.a+=wrap(na-p.a)*Math.min(1,dt*8);
            // Weg führt durch ein Gebäude: dort kurz ausblenden
            p.hc-=dt;if(p.hc<=0){p.hc=.05;p.hid=blocked(p,sp)}}
          else p.hid=false}
        else if(p.st==='goto'){if(p.pause>0){p.pause-=dt}else{const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);
          if(d<.6){p.x=p.tx;p.y=p.ty;const f=p.then;p.then=null;f&&f()}
          else{const k=Math.min(1,sp*dt/d);p.x+=dx*k;p.y+=dy*k;p.a+=wrap(Math.atan2(dy,dx)-p.a)*Math.min(1,dt*8);moving=true}}}
        else if(p.st==='chat'){p.timer-=dt;const g=p.grp;p.a+=wrap(Math.atan2(g.y-p.y,g.x-p.x)-p.a)*Math.min(1,dt*4);
          // Reihum reden: wer dran ist, gestikuliert
          const k=g.m.indexOf(p),turn=Math.floor((this.t+g.x*.1)/2.6)%Math.max(1,g.m.length);p.talk+=((k===turn?1:0)-p.talk)*Math.min(1,dt*4);
          if(p.timer<=0){const pl=p.pl;dropGrp(p);p.talk=0;leave(p,pl.z)}}
        else if(p.st==='sit'){p.timer-=dt;p.talk=0;
          if(Math.random()<dt*.15)p.gaze=rnd(-.6,.6);p.lookA=(p.lookA||0)+((p.gaze||0)-(p.lookA||0))*Math.min(1,dt*3);
          if(p.timer<=0){p.seat.used=null;p.seat=null;p.lookA=0;leave(p,p.bench.z)}}
        else if(p.st==='play'){const pl=p.pl,kids=ppl.filter(o=>o.st==='play'&&o.pl===pl);
          if(!pl.it||!kids.includes(pl.it))pl.it=p;
          let tx,ty;
          if(pl.it===p){let best=null,bd=1e9;for(const o of kids)if(o!==p&&!(o.safe>0)){const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd){bd=d;best=o}}
            if(best){tx=best.x;ty=best.y;if(bd<2.5){pl.it=best;best.safe=0;p.safe=1.5;A.fx&&A.fx.dust(p.x,p.y,2,2)}}else{tx=pl.x;ty=pl.y}}
          else{const it=pl.it,dx=p.x-it.x,dy=p.y-it.y,d=Math.hypot(dx,dy)||1;tx=p.x+dx/d*10;ty=p.y+dy/d*10;
            const dc=Math.hypot(tx-pl.x,ty-pl.y);if(dc>pl.r){tx=pl.x+(tx-pl.x)*pl.r/dc*.7;ty=pl.y+(ty-pl.y)*pl.r/dc*.7}}
          p.safe=(p.safe||0)-dt;
          const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);const v=(pl.it===p?1.05:1)*sp*1.9;
          if(d>.5){p.a+=wrap(Math.atan2(dy,dx)-p.a)*Math.min(1,dt*6);const nx=p.x+Math.cos(p.a)*v*dt,ny=p.y+Math.sin(p.a)*v*dt;if(F(nx,ny)){p.x=nx;p.y=ny;moving=true}}
          p.timer-=dt;if(p.timer<=0&&pl.it!==p){if(pl.it===p)pl.it=null;leave(p,pl.z)}}
        // Schrittphase, Hüpfen bei rennenden Kindern
        const spd=moving?sp*(p.st==='play'?1.9:p.hopper?1.7:1):0;p.ph+=dt*spd/(p.age==='kid'?5:6.5);if(moving)p.wt+=dt*spd/Math.max(1,p.v);
        p.hop=p.age==='kid'&&moving&&(p.st==='play'||p.hopper)?Math.abs(Math.sin(p.ph*Math.PI)):0;
        p.moving=moving;
        // Hund an der Leine: läuft vorne seitlich, bleibt zum Schnüffeln stehen
        if(p.dog){const d=p.dog;d.t+=dt;if(d.sniff>0)d.sniff-=dt;else if(moving&&Math.random()<dt*.12)d.sniff=rnd(1,2.5);
          const ax=p.x+Math.cos(p.a)*5-Math.sin(p.a)*2.5+Math.sin(d.t*2)*1.2,ay=p.y+Math.sin(p.a)*5+Math.cos(p.a)*2.5;
          if(d.sniff<=0){const k=Math.min(1,dt*3);d.x+=(ax-d.x)*k;d.y+=(ay-d.y)*k;d.a+=wrap(Math.atan2(ay-d.y,ax-d.x)-d.a)*Math.min(1,dt*6)}
          const L=Math.hypot(d.x-p.x,d.y-p.y);if(L>8){d.x=p.x+(d.x-p.x)*8/L;d.y=p.y+(d.y-p.y)*8/L}}}
      // Begegnungen: wer sich kreuzt, winkt (4x pro Sekunde geprüft)
      this.chk-=dt;if(this.chk<=0){this.chk=.25;const w=ppl.filter(p=>p.st==='walk'&&p.waved<=0&&p.alpha>.8);
        for(let i=0;i<w.length;i++)for(let j=i+1;j<w.length;j++){const a=w[i],b=w[j];if(a.dir===b.dir&&a.w===b.w)continue;
          if(Math.abs(a.x-b.x)<14&&Math.abs(a.y-b.y)<14&&Math.random()<.5){a.wave=b.wave=1.4;a.waved=b.waved=25}}}
      for(let i=ppl.length;i--;)if(ppl[i].st==='gone'){const p=ppl[i];if(p.seat)p.seat.used=null;dropGrp(p);ppl.splice(i,1)}},
    draw(g){
      for(const p of ppl){if(p.alpha<.03)continue;
        if(!this.detail){g.globalAlpha=p.alpha;ART.person(g,p.sp.oben,p.x,p.y);g.globalAlpha=1;continue}
        g.save();g.globalAlpha=p.alpha;
        if(p.dog){const d=p.dog,hx=p.x+Math.cos(p.a)*.8-Math.sin(p.a)*1.4,hy=p.y+Math.sin(p.a)*.8+Math.cos(p.a)*1.4;
          g.strokeStyle='rgba(60,45,35,.75)';g.lineWidth=.3;g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo((hx+d.x)/2+1,(hy+d.y)/2+1.5,d.x,d.y);g.stroke();
          g.save();g.translate(d.x,d.y);g.rotate(d.a);g.scale(.6,.6);ART.animal(g,'dog',{a:d.a,t:d.t,walk:d.sniff<=0&&p.moving});g.restore()}
        g.translate(p.x,p.y-(p.hop*1.2));g.rotate(p.a+(p.st==='sit'?(p.lookA||0):0)+(p.st==='chat'&&p.talk<.2?Math.sin(p.t*.7)*.1:0));
        if(this.k>1)g.scale(this.k,this.k);
        if(p.hop)g.scale(1+p.hop*.1,1+p.hop*.1);
        const pose={a:p.a,step:p.ph,swing:p.moving?(p.age==='senior'?.6:1):0,hop:p.hop,wave:p.wave>0?Math.min(1,p.wave):0,talk:p.talk,sit:p.st==='sit',lean:p.aid==='cane'||p.aid==='rollator'?1:0,t:p.t,lite:this.lite};
        if(ART.human&&ART.humanSpec)ART.human(g,p.sp,pose);
        else A.drawHuman(g,p.sp,{a:p.a,step:p.ph,swing:p.moving?(p.age==='senior'?.5:1):0,hop:p.hop,wave:p.wave>0?Math.min(1,p.wave):0,talk:p.talk,sit:p.st==='sit',lean:p.aid==='cane'?1:0,t:p.t});
        g.restore()}}
  };
  anker();
  fill(true);
  return e;
};

// Parkbank (Platzhalter, falls ART.bench fehlt): Sitzfläche entlang a, Lehne hinten
A.bench=(g,x,y,a=0)=>{if(ART.parkBench){const th=a-Math.PI/2;g.save();g.translate(x,y);g.rotate(th);ART.parkBench(g,th,{});g.restore();return}
  g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(30,40,20,.22)';g.fillRect(-5,-1,11,3.4);
  g.fillStyle='#7a5230';g.fillRect(-5.5,-1.8,11,1);g.fillStyle='#9a6b3f';g.fillRect(-5.5,-.6,11,2.2);g.fillStyle='#3f4448';g.fillRect(-5,1.4,.8,.6);g.fillRect(4.2,1.4,.8,.6);g.restore()};
})();

