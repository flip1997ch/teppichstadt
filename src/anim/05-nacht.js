/* ANIM Paket 4 – Nacht. Braucht ART (setTime, nightTint, lamp, carLights, windows), anim.js, anim-leben.js.
 * Neue Ebene 'light': nach ART.nightTint zeichnen, additiv (Lichter, Kegel, Blaulicht).
 *
 *  Pro Frame: ART.setTime(h) -> Welt zeichnen -> ART.nightTint(g,0,0,W,H) -> Fenster (ART.windows) -> life.draw(g,'light')
 *  ANIM.lamps(wege,{step,origin})   Laternen entlang der Wege; gehen abends nacheinander an (Welle ab origin, mit kurzem Flackern),
 *                                   morgens in zufälliger Reihenfolge aus. wege=[{lv,path}] (path von ANIM.path/makePath)
 *  ANIM.lightK(seed)                0..1: wann ein einzelnes Fahrzeug/Fenster sein Licht einschaltet (gestaffelt statt alle gleichzeitig)
 *  ANIM.carLights(g,x,y,ang,typ,{brake,blue,t,seed})  Scheinwerfer, Rücklichter, Bremslicht, Blaulicht über ART.carLights
 *  ANIM.traffic(pfad,{n,typ,lane})  ein paar Autos im Kreis auf einem Weg, mit Licht (für Demos; das Spiel hat eigenen Verkehr)
 */
(()=>{
const A=ANIM,clamp=A.clamp,TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a);
const hash=s=>{const x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x)};

// Schaltzeitpunkt pro Objekt: früh (0) bis spät (1) innerhalb der Dämmerung
A.lightK=(seed=0,on=ART.DAY?ART.DAY.lightsOn:0)=>{const d=hash(seed+1)*.55;return clamp((on-d)/.3,0,1)};

A.lamps=(wege,{step=48,origin=null}={})=>{
  const L=[];
  for(const w of wege){const p=w.path,hw=ART.ROAD[w.lv||2].w/2+2;let i=0;
    for(let s=step*.3;s<p.len;s+=step,i++){const q=p.at(s),side=i%2?1:-1;
      const x=q.x-Math.sin(q.a)*hw*side,y=q.y+Math.cos(q.a)*hw*side,an=q.a+(side>0?Math.PI:0);
      L.push({x,y,an,on:0,fl:0,seed:L.length*7.3+1})}}
  if(origin)for(const l of L)l.d=Math.hypot(l.x-origin.x,l.y-origin.y);
  const maxD=Math.max(1,...L.map(l=>l.d||0));
  const e={layers:['over','light'],kind:'lamps',list:L,t:0,
    step(dt){this.t+=dt;const k=ART.DAY?ART.DAY.lightsOn:0,rising=ART.DAY&&ART.DAY.h<12;
      for(const l of L){
        // Abend: Welle von der Mitte nach aussen. Morgen: zufällig aus.
        const thr=rising?hash(l.seed)*.6+.2:(origin?(l.d/maxD)*.6:hash(l.seed)*.6)+.05;
        const want=k>thr?1:0;
        if(want&&l.on<1){if(l.fl<=0&&l.on===0)l.fl=A.reduced?0:rnd(.25,.6);l.fl-=dt;if(l.fl<=0)l.on=Math.min(1,l.on+dt*4)}
        else if(!want&&l.on>0){l.on=Math.max(0,l.on-dt*2);l.fl=0}}},
    draw(g,layer){
      for(const l of L){g.save();g.translate(l.x,l.y);g.rotate(l.an);
        let on=l.on;if(l.fl>0&&!A.reduced)on=(Math.sin(this.t*60+l.seed)>.2?.8:0); // Flackern beim Zünden
        if(layer==='over')ART.lamp(g,l.an,{reach:5,part:'pole',on});
        else ART.lamp(g,l.an,{reach:5,part:'light',on,r:20});
        g.restore()}}
  };
  return e;
};

A.carLights=(g,x,y,ang,typ='car',{brake=false,blue=false,t=0,seed=0}={})=>{
  const k=A.lightK(seed);if(k<=.01&&!blue)return;
  g.save();g.translate(x,y);g.rotate(ang);
  // force wirkt wie lightsOn für dieses Fahrzeug; Blaulicht auch am Tag
  ART.carLights(g,typ,{brake,blue,t,force:k,beam:26});
  g.restore();
};

A.traffic=(p,{n=3,typ='car',lane=5,v=55}={})=>{
  const cars=[];for(let i=0;i<n;i++)cars.push({s:i*p.len/n+rnd(0,20),dir:i%2?-1:1,v:v*rnd(.8,1.1),col:ART.PAL.car[(i*3)%ART.PAL.car.length],seed:i*11+3,brake:0,ang:null});
  const e={layers:['ground','light'],kind:'traffic',t:0,
    step(dt){this.t+=dt;for(const c of cars){
      const prev=c.vv??c.v;let vt=c.v;const dEnd=c.dir>0?p.len-c.s:c.s;if(dEnd<40)vt=c.v*Math.max(.15,dEnd/40);
      if(c.ang!=null&&A.blocks)for(const b of A.blocks){const ax=c.x+Math.cos(c.ang)*16,ay=c.y+Math.sin(c.ang)*16;if(Math.hypot(ax-b.x,ay-b.y)<b.r)vt=0}
      c.vv=Math.max(0,prev+clamp(vt-prev,-60*dt,30*dt));if(c.vv===0&&vt===0){continue}c.brake=c.vv<prev-.2;c.s+=c.dir*c.vv*dt;
      if(c.s>=p.len||c.s<=0){c.s=clamp(c.s,0,p.len);c.dir*=-1;c.vv=0;c.ang=null}
      const q=p.at(c.s,lane);const a=q.a+(c.dir<0?Math.PI:0);
      if(c.ang==null)c.ang=a;else c.ang+=Math.atan2(Math.sin(a-c.ang),Math.cos(a-c.ang))*Math.min(1,dt*9);c.x=q.x;c.y=q.y;
      if(c.dir<0){const r=p.at(c.s,-lane);c.x=r.x;c.y=r.y}}},
    draw(g,layer){for(const c of cars){
      if(layer==='ground'){g.save();g.translate(c.x,c.y);g.rotate(c.ang);ART.vehicle(g,typ,{a:c.ang,col:c.col,wait:c.brake});g.restore()}
      else A.carLights(g,c.x,c.y,c.ang,typ,{brake:c.brake,seed:c.seed})}}
  };
  return e;
};
})();

