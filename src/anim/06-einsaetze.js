/* ANIM Paket 5 – Einsätze: harmlos, liebenswert, enden immer gut. Braucht ART, anim.js, anim-leben.js, anim-nacht.js.
 * Jeder Einsatz ist ein Wesen für ANIM.life() mit den Ebenen 'ground', 'over' und 'light'.
 * Routen (Pfade) liefert das Spiel aus seinem Routing, z. B. vom Depot/Ortsrand bis zum Einsatzort.
 * Während eines Einsatzes steht in ANIM.blocks ein Sperrpunkt {x,y,r}: Verkehr soll davor anhalten.
 *
 *  ANIM.sub(pfad,s0,s1) / ANIM.join(p1,p2,..)        Hilfen für Routen (Teilstück, auch rückwärts / aneinanderhängen)
 *  ANIM.einsatz.katze({route,tree,home})            Drehleiter holt Kätzchen vom Baum
 *  ANIM.einsatz.enten({route,cross:{x,y,a}})         Feuerwehr sperrt, Entenfamilie watschelt über die Strasse (a = Strassenrichtung)
 *  ANIM.einsatz.kuh({route,cow:{x,y},weide:{x,y}})   Polizei begleitet Kuh zurück auf die Weide
 *  ANIM.einsatz.panne({route,tow,lane})              Panne mit Warnblinker; Polizei sichert, Abschleppwagen (tow: Route von der anderen Seite) nimmt das Auto mit
 *  ANIM.einsatz.hund({route,dog:{x,y},homeRoute,home,onHome})  Polizei bringt verlaufenen Hund heim
 *  ANIM.einsatz.heli({from:{x,y},spot:{x,y},model,text})  Helikopter der Wache fliegt zum Ort, schwebt mit Suchscheinwerfer, fliegt zurück (model rescue|police|cargo)
 *  ANIM.einsatz.velo({route,spot:{x,y,a}})           Velosturz, Sanität klebt ein Pflaster, Person winkt und fährt weiter
 *  (dazu bestehend: ANIM.event.fire = Kamin raucht zu stark)
 */
(()=>{
const A=ANIM,clamp=A.clamp,TAU=Math.PI*2,lerp=(a,b,f)=>a+(b-a)*f;
const rnd=(a,b)=>a+Math.random()*(b-a);
const blocks=A.blocks=A.blocks||[],sirens=A.sirens=A.sirens||[];
const block=(x,y,r=30)=>{const b={x,y,r};blocks.push(b);return b};
const unblock=b=>{const i=blocks.indexOf(b);if(i>=0)blocks.splice(i,1)};

A.sub=(p,s0,s1)=>{const pts=[],d=s1>=s0?1:-1;for(let s=s0;d>0?s<s1:s>s1;s+=6*d){const q=p.pos(s);pts.push([q.x,q.y])}const e=p.pos(s1);pts.push([e.x,e.y]);return A.path(pts)};
A.join=(...ps)=>{const pts=[];for(const p of ps)for(const [i,q] of p.pts.entries()){if(i===0&&pts.length)continue;pts.push([q.x,q.y])}return A.path(pts)};

// Einsatzfahrzeug: fährt eine Route, parkt mit Blaulicht, fährt zurück
function Veh(typ,route,o={}){
  const v={typ,route,m:A.mover(route,{vmax:o.v||75,lane:A.lane(2)}),ph:'drive',siren:o.siren!==false,t:0,ex:{},
    step(dt){this.t+=dt;if(this.ph==='drive'||this.ph==='back'){this.m.step(dt);if(this.m.done)this.ph=this.ph==='drive'?'park':'gone'}
      const on=this.siren&&this.ph==='drive',i=sirens.indexOf(this.sq);if(on){if(i<0)sirens.push(this.sq={x:0,y:0});this.sq.x=this.m.x;this.sq.y=this.m.y;this.sq.a=this.m.ang}else if(i>=0)sirens.splice(i,1)},
    go(p,siren=false){this.m=A.mover(p,{vmax:siren?75:60,lane:A.lane(2)});this.ph='drive';this.siren=siren},
    back(){this.m=A.mover(this.route.reversed(),{vmax:60,lane:A.lane(2)});this.ph='back';this.siren=false},
    get parked(){return this.ph==='park'},get gone(){return this.ph==='gone'},
    pt(lx,ly){const c=Math.cos(this.m.ang),s=Math.sin(this.m.ang);return{x:this.m.x+lx*c-ly*s,y:this.m.y+lx*s+ly*c}},
    draw(g){if(this.gone)return;const m=this.m;g.save();g.translate(m.x,m.y);g.rotate(m.ang);
      ART.vehicle(g,this.typ,{a:m.ang,t:this.t,siren:(this.siren||this.beacon)?undefined:false,wait:m.bremst&&m.v>4,...this.ex});g.restore()},
    light(g){if(this.gone)return;A.carLights(g,this.m.x,this.m.y,this.m.ang,this.typ,{blue:this.siren&&!A.reduced,t:this.t,brake:this.m.bremst||this.parked,seed:3})}};
  return v;
}
function bubble(g,x,y,txt,al=1){g.save();g.globalAlpha=al;g.font='600 8px Inter,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  const w=g.measureText(txt).width+7;g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.roundRect(x-w/2,y-6,w,11,5);g.fill();
  g.beginPath();g.moveTo(x-2,y+5);g.lineTo(x,y+8);g.lineTo(x+2,y+5);g.fill();g.fillStyle='#26323c';g.fillText(txt,x,y);g.restore()}
function heartAt(g,x,y,u){if(ART.heart){g.save();g.translate(x,y);ART.heart(g,u,'#e8607a');g.restore()}}
function animal(g,k,x,y,a,t,walk){g.save();g.translate(x,y);g.rotate(a);ART.animal(g,k,{a,t,walk});g.restore()}
function person(g,c,x,y){ART.person(g,c,x,y)}
const towardsV=(p,q,v,dt)=>{const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d<.5){p.x=q.x;p.y=q.y;return true}const k=Math.min(1,v*dt/d);p.x+=dx*k;p.y+=dy*k;p.a=Math.atan2(dy,dx);return false};
function person_(g,x,y,t){person(g,'#e8a33c',x,y);g.strokeStyle='#e8a33c';g.lineWidth=.6;const w=Math.sin(t*8)*1.2;g.beginPath();g.moveTo(x,y-1);g.lineTo(x+2,y-4+w);g.stroke()}
function base(kind,extra){return Object.assign({layers:['ground','over','light'],kind:'event',tag:kind,t:0,ph:0,pt:0,hearts:[],
  next(){this.ph++;this.pt=0},
  tick(dt){this.t+=dt;this.pt+=dt;for(const h of this.hearts)h.t+=dt;this.hearts=this.hearts.filter(h=>h.t<2)},
  drawHearts(g){for(const h of this.hearts)heartAt(g,h.x,h.y,h.t/2)}},extra)}

A.einsatz={
  /* 7 Helikopter-Einsatz (Feuerwehr/Polizei/Krankenhaus Stufe 5): fliegt von der Wache zum Ort, schwebt mit Scheinwerfer, kehrt zurück */
  heli({from,spot,model='rescue',text='Hilfe aus der Luft'}){
    const h={x:from.x,y:from.y,a:Math.atan2(spot.y-from.y,spot.x-from.x),alt:0},person={x:spot.x,y:spot.y},sirR=1;let bk=null;
    const dist=Math.hypot(spot.x-from.x,spot.y-from.y),ALT=26;
    return base('heli',{
      step(dt){this.tick(dt);
        if(this.ph===0){const d=Math.hypot(spot.x-h.x,spot.y-h.y);h.alt=Math.min(1,h.alt+dt/1.6);if(d<4){this.next();bk=block(spot.x,spot.y,22)}else{h.a=Math.atan2(spot.y-h.y,spot.x-h.x);const v=Math.min(70,18+(dist-d)*4,d*2.2+6)*Math.min(1,.3+h.alt);h.x+=Math.cos(h.a)*v*dt;h.y+=Math.sin(h.a)*v*dt}}
        else if(this.ph===1){h.a+=dt*.5;h.x=spot.x+Math.cos(this.t*.6)*3;h.y=spot.y+Math.sin(this.t*.6)*3;if(this.pt>1&&!this.said){this.said=true;A.fx.float(spot.x,spot.y-14,text,false)}
          if(this.pt>7){unblock(bk);bk=null;this.hearts.push({x:spot.x,y:spot.y-4,t:0});this.next()}}
        else if(this.ph===2){const d=Math.hypot(from.x-h.x,from.y-h.y);if(d<5){this.next()}else{h.a=Math.atan2(from.y-h.y,from.x-h.x);const v=Math.min(70,10+d*1.5);h.x+=Math.cos(h.a)*v*dt;h.y+=Math.sin(h.a)*v*dt}}
        else if(this.ph===3){h.alt=Math.max(0,h.alt-dt/1.6);if(h.alt<=0)return false}},
      draw(g,l){
        if(l==='over'){if(this.ph===1){person_(g,spot.x,spot.y,this.t)}
          g.save();g.translate(h.x,h.y);if(ART.heli){try{ART.heli(g,{model,alt:h.alt,a:h.a,t:this.t*3})}catch(e){}}g.restore();this.drawHearts(g)}
        else if(l==='light'&&this.ph>=0&&this.ph<=2&&h.alt>.3){const tx=this.ph===1?spot.x:h.x+Math.cos(h.a)*28,ty=this.ph===1?spot.y:h.y+Math.sin(h.a)*28;
          const gr=g.createRadialGradient(tx,ty,0,tx,ty,20);gr.addColorStop(0,'rgba(255,250,220,.5)');gr.addColorStop(1,'rgba(255,250,220,0)');g.fillStyle=gr;g.beginPath();g.arc(tx,ty,20,0,TAU);g.fill()}}})
  },
  /* 1 Kätzchen auf dem Baum */
  katze({route,tree,home=null}){
    const tr=Veh('fire',route),cat={x:tree.x,y:tree.y,a:0};let bk=null,boom=0,reach=0,tb=0,tre=0;
    return base('katze',{
      step(dt){this.tick(dt);tr.step(dt);
        if(this.ph===0){if(tr.parked){bk=block(tr.m.x,tr.m.y);const p=tr.pt(-6.4,0),d=Math.hypot(tree.x-p.x,tree.y-p.y);
          tb=Math.atan2(Math.sin(Math.atan2(tree.y-p.y,tree.x-p.x)-tr.m.ang),Math.cos(Math.atan2(tree.y-p.y,tree.x-p.x)-tr.m.ang));tre=clamp((d-19)/30,0,1);this.next()}}
        else if(this.ph===1){const u=A.ease.outCubic(this.pt/1.6);boom=tb*u;reach=tre*u;if(this.pt>1.6)this.next()}
        else if(this.ph===2){const p=tr.pt(-6.4,0),u=clamp(this.pt/2.2,0,1);cat.x=lerp(tree.x,p.x,u);cat.y=lerp(tree.y,p.y,u);cat.a=Math.atan2(p.y-tree.y,p.x-tree.x);
          if(u>=1){this.next();this.from={x:cat.x,y:cat.y};this.to=tr.pt(-4,9)}}
        else if(this.ph===3){const q=A.arc(this.from,this.to,this.pt/.5,10);cat.x=q.x;cat.y=q.y-q.h*.3;
          if(this.pt>.5){this.hearts.push({x:cat.x,y:cat.y-4,t:0});A.fx.float(cat.x,cat.y-14,'Gerettet',false);this.next()}}
        else if(this.ph===4){const u=A.ease.outCubic(this.pt/1.2);boom=tb*(1-u);reach=tre*(1-u);
          if(home)towardsV(cat,home,14,dt);if(this.pt>1.4){this.next();tr.back();unblock(bk)}}
        else if(this.ph===5){if(home)towardsV(cat,home,14,dt);if(tr.gone)return false}
        tr.ex={kind:'ladder',boom,reach}},
      draw(g,l){
        if(l==='ground'){tr.draw(g);if(this.ph>=3)animal(g,'cat',cat.x,cat.y,cat.a||0,this.t,this.ph>=4)}
        else if(l==='over'){if(this.ph<3){animal(g,'cat',cat.x,cat.y,cat.a,this.t,this.ph===2);if(this.ph<2&&Math.sin(this.t*2)>.3)bubble(g,tree.x,tree.y-9,'Miau')}this.drawHearts(g)}
        else tr.light(g)}});
  },
  /* 3 Entenfamilie über die Strasse */
  enten({route,cross}){
    const tr=Veh('fire',route,{v:60});let bk=null;const nx=-Math.sin(cross.a),ny=Math.cos(cross.a);
    const fam=[0,1,2,3].map(i=>({i,off:-26-i*6}));
    return base('enten',{
      step(dt){this.tick(dt);tr.step(dt);
        if(this.ph===0){if(tr.parked){bk=block(cross.x,cross.y,34);this.next()}}
        else if(this.ph===1){for(const d of fam)d.off+=dt*7;if(fam[3].off>26){this.next();A.fx.float(cross.x,cross.y-12,'Quak',false)}}
        else if(this.ph===2){for(const d of fam)d.off+=dt*7;if(this.pt>1.2){unblock(bk);tr.back();this.next()}}
        else if(this.ph===3){for(const d of fam)d.off+=dt*7;if(tr.gone)return false}},
      draw(g,l){
        if(l==='ground'){tr.draw(g);if(this.ph>=1)for(const d of fam){if(d.off<-30||d.off>46)continue;const x=cross.x+nx*d.off,y=cross.y+ny*d.off,
          a=Math.atan2(ny,nx)+Math.sin(this.t*9+d.i)*.15;g.save();g.translate(x,y);g.rotate(a);if(d.i)g.scale(.6,.6);ART.animal(g,'duck',{a,t:this.t,walk:true});g.restore()}}
        else if(l==='light')tr.light(g)}});
  },
  /* 4 Kuh auf der Strasse */
  kuh({route,cow,weide}){
    const pc=Veh('police',route,{v:70}),c={x:cow.x,y:cow.y,a:0},cop={x:0,y:0};let bk=block(cow.x,cow.y,30);
    return base('kuh',{
      step(dt){this.tick(dt);pc.step(dt);
        if(this.ph===0){c.a=Math.sin(this.t*.5)*1.5;if(pc.parked){const p=pc.pt(0,8);cop.x=p.x;cop.y=p.y;this.next()}}
        else if(this.ph===1){if(towardsV(cop,{x:c.x+6,y:c.y+6},12,dt))this.next()}
        else if(this.ph===2){const a1=towardsV(c,weide,8,dt);towardsV(cop,{x:c.x+6,y:c.y+6},9,dt);if(a1){A.fx.float(c.x,c.y-10,'Muh',false);this.hearts.push({x:c.x,y:c.y-4,t:0});unblock(bk);this.next()}}
        else if(this.ph===3){const p=pc.pt(0,8);if(towardsV(cop,p,14,dt)){pc.back();this.next()}}
        else if(this.ph===4){if(pc.gone)return false}},
      draw(g,l){
        if(l==='ground'){pc.draw(g);g.save();g.translate(c.x,c.y);g.rotate(c.a);ART.cow(g,7,c.a);g.restore();if(this.ph>=1&&this.ph<4)person(g,'#2f5fae',cop.x,cop.y)}
        else if(l==='over'){if(this.ph===0&&Math.sin(this.t*1.6)>.5)bubble(g,c.x,c.y-9,'Muh?');this.drawHearts(g)}
        else pc.light(g)}});
  },
  /* 5 Panne: Warnblinker, Polizei sichert, Abschleppwagen nimmt mit */
  panne({route,tow,lane=A.lane(2)}){
    // route: Polizei kommt von hinten, endet hinter dem Pannenauto. tow: Abschlepper von vorn (Gegenrichtung), endet vor dem Auto.
    const car=route.at(route.len,lane+3),carA=route.at(route.len).a,col=ART.PAL.car[(Math.random()*4)|0];
    const pc=Veh('police',A.sub(route,0,Math.max(0,route.len-24)),{v:70}),tw=Veh('tow',tow,{v:55,siren:false});tw.beacon=true;
    const bq=route.at(Math.max(0,route.len-12));const bk=block(bq.x,bq.y,44);let tri=null,hooked=0,cx=car.x,cy=car.y,ca=carA;
    return base('panne',{
      step(dt){this.tick(dt);pc.step(dt);
        if(this.ph===0){if(pc.parked){const p=pc.pt(-14,0);tri={x:p.x,y:p.y,k:0};this.next()}}
        else if(this.ph===1){tri.k=Math.min(1,tri.k+dt*2);if(this.pt>1.5)this.next()}
        else if(this.ph===2){tw.step(dt);if(tw.parked){this.next()}}
        else if(this.ph===3){hooked=Math.min(1,this.pt/1.2);if(this.pt>1.4){tw.back();tw.beacon=true;tw.ex={carry:col};cx=-999;this.next()}}
        else if(this.ph===4){tw.step(dt);
          if(this.pt>2){tri=null;unblock(bk);if(pc.ph==='park')pc.back()}if(tw.gone&&pc.gone)return false;if(tw.gone&&this.pt>2)cx=-999}},
      draw(g,l){
        const blink=Math.floor(this.t*2.5)%2===0&&this.ph<4;
        if(l==='ground'){
          if(cx>-900){g.save();g.translate(cx,cy);g.rotate(ca);ART.vehicle(g,'car',{a:ca,col});if(blink)for(const[x,y]of[[-6,-3],[-6,3],[6,-3],[6,3]]){g.fillStyle='#ffb020';g.fillRect(x-.6,y-.6,1.2,1.2)}g.restore()}
          if(this.ph>=2)tw.draw(g);pc.draw(g);
          if(tri&&tri.k>0){g.save();g.translate(tri.x,tri.y);g.scale(tri.k,tri.k);g.fillStyle='#e0533d';g.beginPath();g.moveTo(0,-2.2);g.lineTo(2,1.4);g.lineTo(-2,1.4);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-.4,-.6,.8,1.4);g.restore()}
          if(hooked>0&&this.ph===3){const a=tw.pt(-9,0);g.strokeStyle='#3a3f44';g.lineWidth=.6;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(lerp(a.x,cx,hooked),lerp(a.y,cy,hooked));g.stroke()}}
        else if(l==='light'){pc.light(g);if(this.ph>=2)tw.light(g);
          if(blink&&ART.glow){const c=Math.cos(ca),s=Math.sin(ca);for(const[x,y]of[[-6,-3],[-6,3],[6,-3],[6,3]])ART.glow(g,cx+x*c-y*s,cy+x*s+y*c,6,'#ffb020',.9)}}}});
  },
  /* 6 Verlaufener Hund */
  hund({route,dog,homeRoute,home,onHome}){
    const pc=Veh('police',route,{v:70}),d={x:dog.x,y:dog.y,a:0,in:false};let from=null,to=null;
    return base('hund',{
      step(dt){this.tick(dt);pc.step(dt);
        if(this.ph===0){d.a+=Math.sin(this.t*1.3)*dt*2;d.x+=Math.cos(d.a)*dt*3;d.y+=Math.sin(d.a)*dt*3;if(pc.parked){from={x:d.x,y:d.y};this.next()}}
        else if(this.ph===1){to=pc.pt(-2,0);const q=A.arc(from,to,this.pt/.6,10);d.x=q.x;d.y=q.y-q.h*.3;if(this.pt>.6){d.in=true;pc.go(homeRoute,false);this.next()}}
        else if(this.ph===2){if(pc.parked){d.in=false;from=pc.pt(-2,0);d.x=from.x;d.y=from.y;this.next()}}
        else if(this.ph===3){if(towardsV(d,home,22,dt)){onHome&&onHome();this.hearts.push({x:home.x,y:home.y-6,t:0});A.fx.float(home.x,home.y-18,'Wieder daheim',false);pc.route=homeRoute;pc.back();this.next()}}
        else if(this.ph===4){if(pc.gone){pc.route=route;pc.back();this.next()}}
        else if(this.ph===5){if(pc.gone)return false}},
      draw(g,l){
        if(l==='ground'){pc.draw(g);if(!d.in&&this.ph<4)animal(g,'dog',d.x,d.y,d.a,this.t,true)}
        else if(l==='over'){if(this.ph===0&&Math.sin(this.t*1.4)>.4)bubble(g,d.x,d.y-8,'Wuff?');this.drawHearts(g)}
        else pc.light(g)}});
  },
  /* 7 Velosturz mit Pflaster */
  velo({route,spot}){
    const am=Veh('ambulance',route,{v:72}),bike={x:spot.x-Math.cos(spot.a)*30,y:spot.y-Math.sin(spot.a)*30,a:spot.a,fall:0},med={x:0,y:0};let bk=null;
    return base('velo',{
      step(dt){this.tick(dt);
        if(this.ph===0){if(towardsV(bike,spot,16,dt))this.next();bike.a=spot.a}
        else if(this.ph===1){bike.fall=Math.min(1,this.pt/.35);if(this.pt>.8){bk=block(spot.x,spot.y,26);this.next()}}
        else if(this.ph===2){am.step(dt);if(am.parked){const p=am.pt(-9,6);med.x=p.x;med.y=p.y;this.next()}}
        else if(this.ph===3){if(towardsV(med,{x:bike.x+4,y:bike.y+4},12,dt)){this.next();A.fx.float(bike.x,bike.y-12,'Pflaster drauf',false)}}
        else if(this.ph===4){if(this.pt>1.2){bike.fall=Math.max(0,1-(this.pt-1.2)/.4)}if(this.pt>2.2){this.hearts.push({x:bike.x,y:bike.y-4,t:0});this.next()}}
        else if(this.ph===5){const p=am.pt(-9,6);const back=towardsV(med,p,14,dt);bike.x+=Math.cos(spot.a)*dt*14;bike.y+=Math.sin(spot.a)*dt*14;
          if(back&&this.pt>1){unblock(bk);am.back();this.next()}}
        else if(this.ph===6){am.step(dt);bike.x+=Math.cos(spot.a)*dt*14;bike.y+=Math.sin(spot.a)*dt*14;if(am.gone)return false}},
      draw(g,l){
        if(l==='ground'){if(this.ph>=2)am.draw(g);
          g.save();g.translate(bike.x,bike.y);g.rotate(bike.a+bike.fall*1.3);g.globalAlpha=this.ph===6?Math.max(0,1-this.pt/3):1;
          if(ART.vehicle&&this.bikeArt!==false){try{ART.vehicle(g,'bike',{a:bike.a,col:'#4f9c8f',helmet:true,t:this.ph===0||this.ph>=5?this.t:0})}catch(e){this.bikeArt=false}}
          if(this.bikeArt===false){g.strokeStyle='#3a3f44';g.lineWidth=.6;g.beginPath();g.arc(-2.6,0,1.5,0,TAU);g.arc(2.6,0,1.5,0,TAU);g.stroke();person(g,'#4f9c8f',bike.fall*2,bike.fall*2.5)}
          g.restore();
          if(this.ph>=3&&this.ph<6)person(g,'#f4f1ea',med.x,med.y);
          if(this.ph===5){const w=Math.sin(this.t*12)*1.2;g.strokeStyle='#4f9c8f';g.lineWidth=.6;g.beginPath();g.moveTo(bike.x,bike.y);g.lineTo(bike.x+1.5,bike.y-3+w);g.stroke()}}
        else if(l==='over'){if(this.ph===2&&Math.sin(this.t*2)>.2)bubble(g,bike.x,bike.y-8,'Autsch');this.drawHearts(g)}
        else if(this.ph>=2)am.light(g)}});
  }
};
})();


