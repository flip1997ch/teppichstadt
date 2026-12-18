/* ANIM Paket 2 – Leben in der Stadt. Braucht ART und anim.js.
 * Alles sind "Wesen" mit step(dt) -> false wenn fertig, und draw(g, ebene).
 * Ebenen: 'ground' (nach Wegen, vor Gebäuden), 'over' (nach Gebäuden), 'air' (ganz oben).
 *
 *  const life = ANIM.life();  life.add(wesen); life.step(dt); life.draw(g,'ground'|'over'|'air')
 *  ANIM.flock({W,H})                 Vogelschwarm, fliegt ab und zu quer drüber
 *  ANIM.ducks(flussPfad,{breite})    Entenmutter mit Küken, taucht manchmal
 *  ANIM.grazer(x,y,radius,seed)      Kuh, die gemächlich weidet
 *  ANIM.walker(pfad,{seite,dog})     Fussgänger auf dem Trottoir, optional mit Hund
 *  ANIM.smoke(x,y,{rate,dunkel})     Kaminrauch (ART.smoke)
 *  ANIM.glints(flussPfad,{breite})   Glitzern auf dem Wasser
 *  ANIM.mill(x,y,R)                  Mühlenflügel (ART.millBlades)
 *  ANIM.plane({W,H})                 Flugzeug hoch oben, grosser Schatten, Kondensstreifen
 *  ANIM.heli({von,nach,onLand})      Helikopter, landet, startet wieder
 *  ANIM.event.fest(x,y,r)            Marktfest: Wimpel, Leute, Konfetti
 *  ANIM.event.wedding(x,y,a)         Hochzeit vor dem Gebäude (Front -y gedreht um a)
 *  ANIM.event.fire(ziel,pfad,{onDone})  Feuerwehr ohne Schaden: Rauch, Einsatz, Rauch wird weiss, fertig
 *  ANIM.fair(x,y,a)                  Kirmes RR1: Riesenrad und Karussell drehen
 *  ANIM.lighthouse(x,y,{len})        Leuchtturm-Kegel, .night 0..1 vom Spiel setzen
 *  ANIM.dusk(g,W,H,n)                Abenddämmerung als Überzug
 *  ANIM.site(x,y,w,h,a,{dur,onDone}) Baustelle mit Kran, danach onDone
 */
(()=>{
const A=ANIM,PAL=ART.PAL,clamp=A.clamp,TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0];
const wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
const SH='rgba(30,40,20,.22)';
const CLOTH=['#3a3f44','#c8553d','#4f7fb8','#d9b74a','#4f9c8f','#8a6aa8','#e07a3a','#efeae0'];
const red=f=>A.reduced?0:f; // bei reduzierter Bewegung: Wackeln aus

A.life=()=>{
  const ents=[];
  return{ents,
    add(e){ents.push(e);return e},
    step(dt){for(let i=ents.length;i--;)if(ents[i].step(dt)===false)ents.splice(i,1)},
    draw(g,layer){for(const e of ents)if(e.layers?e.layers.includes(layer):e.layer===layer)e.draw(g,layer)},
    busy(kind){return ents.some(e=>e.kind===kind)}
  };
};

/* ---------- Vögel ---------- */
A.flock=({W,H,n=6})=>{
  const e={layer:'air',kind:'flock',wait:rnd(2,6),t:0,on:false,x:0,y:0,a:0,
    start(){const fromL=Math.random()<.5;this.x=fromL?-40:W+40;this.y=rnd(H*.15,H*.85);
      const ty=rnd(H*.1,H*.9);this.a=Math.atan2(ty-this.y,(fromL?W+40:-40)-this.x);this.on=true},
    step(dt){this.t+=dt;
      if(!this.on){this.wait-=dt;if(this.wait<=0)this.start();return}
      this.a+=Math.sin(this.t*.7)*.08*dt;this.x+=Math.cos(this.a)*48*dt;this.y+=Math.sin(this.a)*48*dt;
      if(this.x<-80||this.x>W+80||this.y<-80||this.y>H+80){this.on=false;this.wait=rnd(10,22)}},
    draw(g){if(!this.on)return;const ca=Math.cos(this.a),sa=Math.sin(this.a);
      for(let i=0;i<n;i++){const k=Math.ceil(i/2),sd=i%2?1:-1,bx=-k*9,by=sd*k*7;
        const x=this.x+bx*ca-by*sa,y=this.y+bx*sa+by*ca,f=Math.sin(this.t*11+i*1.3);
        if(ART.animal){g.save();g.translate(x,y);g.rotate(this.a);ART.animal(g,'bird',{a:this.a,t:this.t+i*.3,alt:1});g.restore()}
        else{bird(g,x+14,y+18,this.a,f,SH);bird(g,x,y,this.a,f,'#2f3439')}}}
  };
  return e;
};
/* Wildtiere: Reh (Morgen/Abend) und Hase (tagsüber) zeigen sich am Waldrand, äsen kurz und verschwinden wieder.
 * ANIM.wild({spots:()=>[{x,y}],frei:(x,y)=>bool,stunde:()=>0..24}) */
A.wild=({spots,frei,stunde})=>{
  const e={layer:'ground',kind:'wild',wait:rnd(25,60),on:false,t:0,x:0,y:0,a:0,ph:'',pt:0,tx:0,ty:0,ox:0,oy:0,k:'deer',moving:false,fade:0,
    start(){const h=stunde?stunde():12;if(h<5||h>=22)return false;const S=spots();if(!S||!S.length)return false;
      for(let i=0;i<10;i++){const p=pick(S),w=rnd(0,6.28),d=rnd(26,46),x=p.x+Math.cos(w)*d,y=p.y+Math.sin(w)*d;
        if(frei&&!frei(x,y))continue;
        const dd=(h>=5&&h<10)||(h>=17&&h<22);this.k=dd&&Math.random()<.65?'deer':'rabbit';
        this.x=x;this.y=y;this.ox=p.x;this.oy=p.y;this.a=w+Math.PI;this.on=true;this.ph='graze';this.pt=rnd(14,30);this.moving=false;this.fade=0;this.t=0;this.tx=x;this.ty=y;return true}
      return false},
    step(dt){
      if(!this.on){this.wait-=dt;if(this.wait<=0){this.wait=this.start()?0:rnd(8,20)}return}
      this.t+=dt;this.fade=Math.min(1,this.fade+dt*.8);this.pt-=dt;
      const v=this.k==='deer'?9:15;
      if(this.ph==='graze'){
        if(this.moving){const dx=this.tx-this.x,dy=this.ty-this.y,d=Math.hypot(dx,dy);if(d<2)this.moving=false;else{this.a=Math.atan2(dy,dx);this.x+=dx/d*v*.6*dt;this.y+=dy/d*v*.6*dt}}
        else if(Math.random()<dt*.35){const w=rnd(0,6.28),d=rnd(6,14),x=this.x+Math.cos(w)*d,y=this.y+Math.sin(w)*d;if(!frei||frei(x,y)){this.tx=x;this.ty=y;this.moving=true}}
        if(this.pt<=0){this.ph='leave'}}
      else{const dx=this.ox-this.x,dy=this.oy-this.y,d=Math.hypot(dx,dy);this.moving=true;
        if(d<4){this.on=false;this.wait=rnd(60,150);return}this.a=Math.atan2(dy,dx);this.x+=dx/d*v*dt;this.y+=dy/d*v*dt}},
    draw(g){if(!this.on||!ART.animal)return;g.save();g.globalAlpha=this.fade;g.translate(this.x,this.y);g.rotate(this.a);ART.animal(g,this.k,{a:this.a,t:this.t,walk:this.moving,seed:3});g.restore()}
  };
  return e;
};
function bird(g,x,y,a,f,col){g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=col;g.lineWidth=1.3;g.lineCap='round';
  const s=4+f*1.2;g.beginPath();g.moveTo(-1.5,-s);g.quadraticCurveTo(0,-1,1.5,0);g.quadraticCurveTo(0,1,-1.5,s);g.stroke();g.restore()}

/* ---------- Enten ---------- */
A.ducks=(river,{breite=40}={})=>{
  const kids=3;
  const e={layer:'ground',kind:'ducks',s:rnd(.2,.8)*river.len,dir:Math.random()<.5?1:-1,v:8,off:rnd(-.25,.25)*breite,t:0,pause:0,dive:0,rip:[],
    step(dt){this.t+=dt;
      if(this.dive>0){this.dive-=dt;if(this.dive<=0)this.rip.push({t:0,s:this.s})}
      else if(this.pause>0)this.pause-=dt;
      else{this.s+=this.dir*this.v*dt;if(Math.random()<dt*.05)this.pause=rnd(1.5,4);
        if(Math.random()<dt*.02){this.dive=1.3;this.rip.push({t:0,s:this.s})}
        this.off+=Math.sin(this.t*.4)*dt*1.5;this.off=clamp(this.off,-breite*.3,breite*.3)}
      if(this.s<20||this.s>river.len-20){this.dir*=-1;this.s=clamp(this.s,20,river.len-20)}
      for(const r of this.rip)r.t+=dt;this.rip=this.rip.filter(r=>r.t<1.2)},
    draw(g){const moving=this.pause<=0&&this.dive<=0;
      for(const r of this.rip){const p=river.at(r.s,this.off);g.strokeStyle=`rgba(255,255,255,${.6*(1-r.t/1.2)})`;g.lineWidth=1;g.beginPath();g.arc(p.x,p.y,3+r.t*8,0,TAU);g.stroke()}
      for(let i=kids;i>=0;i--){if(i===0&&this.dive>0)continue;
        const s=this.s-this.dir*i*7,p=river.at(s,this.off+(i?Math.sin(this.t*2+i)*1.5:0)),a=p.a+(this.dir<0?Math.PI:0);
        const bob=red(Math.sin(this.t*3+i)*.3);
        g.save();g.translate(p.x,p.y+bob);g.rotate(a);
        if(moving){g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=.8;g.beginPath();g.moveTo(-4,-1.5);g.lineTo(-10,-4);g.moveTo(-4,1.5);g.lineTo(-10,4);g.stroke()}
        if(ART.animal){if(i)g.scale(.6,.6);ART.animal(g,'duck',{a,t:this.t,seed:i+1})}else duck(g,i===0?1:.6,i===0);g.restore()}}
  };
  return e;
};
function duck(g,s,mum){g.scale(s,s);g.fillStyle=SH;g.beginPath();g.ellipse(1,1,4.6,3,0,0,TAU);g.fill();
  g.fillStyle=mum?'#a07a52':'#e8c94a';g.beginPath();g.ellipse(0,0,4.6,3,0,0,TAU);g.fill();
  g.fillStyle=mum?'#3f7f53':'#efd65e';g.beginPath();g.arc(3.4,0,1.9,0,TAU);g.fill();
  g.fillStyle='#e0882e';g.fillRect(5,-.6,1.6,1.2)}

/* ---------- Kühe ---------- */
A.grazer=(cx,cy,r,seed=1)=>{
  const e={layer:'ground',kind:'cow',x:cx+rnd(-r,r)*.5,y:cy+rnd(-r,r)*.5,a:rnd(0,TAU),tx:cx,ty:cy,idle:rnd(0,3),t:0,
    step(dt){this.t+=dt;
      if(this.idle>0){this.idle-=dt;if(this.idle<=0){const q=rnd(0,TAU),d=rnd(0,r);this.tx=cx+Math.cos(q)*d;this.ty=cy+Math.sin(q)*d*.7}return}
      const dx=this.tx-this.x,dy=this.ty-this.y,d=Math.hypot(dx,dy);
      if(d<1){this.idle=rnd(3,9);return}
      this.a+=wrap(Math.atan2(dy,dx)-this.a)*Math.min(1,dt*2);
      const v=3.2*Math.max(0,Math.cos(wrap(Math.atan2(dy,dx)-this.a)));this.x+=Math.cos(this.a)*v*dt;this.y+=Math.sin(this.a)*v*dt},
    draw(g){g.save();g.translate(this.x,this.y);g.rotate(this.a+(this.idle>0?red(Math.sin(this.t*1.5)*.05):0));ART.cow(g,seed,this.a);g.restore()}
  };
  return e;
};

/* ---------- Fussgänger und Hund ---------- */
A.walker=(p,{seite=10,dog=false,sled=false,v=rnd(9,13),life=3}={})=>{
  const e={layer:'ground',kind:'walker',sled,p,s:rnd(0,p.len),dir:Math.random()<.5?1:-1,v,col:pick(CLOTH),t:0,pause:0,legs:life,
    dog:dog?{x:0,y:0,lag:rnd(5,9),z:0}:null,
    step(dt){this.t+=dt;
      if(this.pause>0)this.pause-=dt;else this.s+=this.dir*this.v*dt;
      if(this.s<=0||this.s>=this.p.len){this.s=clamp(this.s,0,this.p.len);this.dir*=-1;this.pause=rnd(1,3);if(--this.legs<0)return false}
      if(Math.random()<dt*.04)this.pause=rnd(1,2.5);
      if(this.dog){const d=this.dog,ds=this.s-this.dir*d.lag;d.z+=dt;
        if(Math.random()<dt*.15)d.lag=rnd(-6,10); // rennt mal vor, mal hinterher
        const q=this.p.at(clamp(ds,0,this.p.len),this.dir*seite+Math.sin(d.z*4)*2.5);d.x+=(q.x-d.x)*Math.min(1,dt*6);d.y+=(q.y-d.y)*Math.min(1,dt*6);d.a=Math.atan2(q.y-d.y,q.x-d.x)||d.a||0}},
    draw(g){const q=this.p.at(this.s,this.dir*seite),bob=this.pause>0?0:red(Math.abs(Math.sin(this.t*9))*.6);
      if(this.sled){const b=this.p.at(clamp(this.s-this.dir*5,0,this.p.len),this.dir*seite),an=Math.atan2(q.y-b.y,q.x-b.x);g.save();g.translate(b.x,b.y);g.rotate(an);g.fillStyle='rgba(30,40,20,.2)';g.fillRect(-2,-1.2,5,3);g.fillStyle='#b5662e';g.fillRect(-3,-1.6,5,3.2);g.fillStyle='#7a4a2a';g.fillRect(-3,-1.6,5,.6);g.fillRect(-3,1,5,.6);g.restore();g.strokeStyle='rgba(60,50,40,.6)';g.lineWidth=.5;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(q.x,q.y);g.stroke()}
      ART.person(g,this.col,q.x,q.y-bob);
      if(this.dog){const d=this.dog;g.save();g.translate(d.x,d.y);g.rotate(d.a);if(ART.animal)ART.animal(g,'dog',{a:d.a,t:this.t});else dogDraw(g,this.t);g.restore()}}
  };
  if(e.dog){const q=p.at(e.s,seite);e.dog.x=q.x;e.dog.y=q.y}
  return e;
};
function dogDraw(g,t){g.fillStyle=SH;g.beginPath();g.ellipse(.8,.8,2.6,1.5,0,0,TAU);g.fill();
  g.fillStyle='#8a5a32';g.beginPath();g.ellipse(0,0,2.6,1.5,0,0,TAU);g.fill();g.beginPath();g.arc(2.6,0,1.2,0,TAU);g.fill();
  g.strokeStyle='#8a5a32';g.lineWidth=.8;g.beginPath();g.moveTo(-2.4,0);g.lineTo(-4,red(Math.sin(t*18))*1.3);g.stroke()}

/* ---------- Rauch, Glitzern, Mühle ---------- */
A.smoke=(x,y,{rate=.7,dunkel=false,wind=6}={})=>{
  const e={layer:'over',kind:'smoke',x,y,rate,dunkel,acc:rnd(0,1),puffs:[],on:true,
    step(dt){if(this.on){this.acc+=dt*this.rate;while(this.acc>=1&&this.puffs.length<10){this.acc-=1;this.puffs.push({t:0,life:rnd(2.2,3)})}}
      for(const p of this.puffs)p.t+=dt/p.life;this.puffs=this.puffs.filter(p=>p.t<1);
      if(!this.on&&!this.puffs.length&&this.once)return false},
    draw(g){for(const p of this.puffs){g.save();g.translate(this.x+p.t*wind,this.y);
      if(this.dunkel){const r=2.5+p.t*8;g.fillStyle=`rgba(70,72,76,${.7*(1-p.t)})`;g.beginPath();g.arc(p.t*4,-p.t*14,r,0,TAU);g.fill()}
      else ART.smoke(g,p.t);g.restore()}}
  };
  return e;
};
A.glints=(river,{breite=40,n=8}={})=>{
  const e={layer:'ground',kind:'glints',list:[],acc:0,
    step(dt){this.acc+=dt;if(this.acc>.35&&this.list.length<n){this.acc=0;this.list.push({s:rnd(0,river.len),o:rnd(-.35,.35)*breite,t:0,w:rnd(3,6)})}
      for(const q of this.list)q.t+=dt/1.4;this.list=this.list.filter(q=>q.t<1)},
    draw(g){g.lineCap='round';g.lineWidth=1.3;for(const q of this.list){const p=river.at(q.s,q.o);
      g.strokeStyle=`rgba(255,255,255,${.75*Math.sin(Math.PI*q.t)})`;g.beginPath();
      g.moveTo(p.x-Math.cos(p.a)*q.w,p.y-Math.sin(p.a)*q.w);g.lineTo(p.x+Math.cos(p.a)*q.w,p.y+Math.sin(p.a)*q.w);g.stroke()}}
  };
  return e;
};
A.mill=(x,y,R=13)=>({layer:'over',kind:'mill',t:0,step(dt){this.t+=dt*(A.reduced?0:.07)},draw(g){g.save();g.translate(x,y);ART.millBlades(g,this.t,R);g.restore()}});

/* ---------- Flugzeug ---------- */
A.plane=({W,H,first=8})=>{
  const e={layer:'air',kind:'plane',wait:first,on:false,x:0,y:0,a:0,trail:[],
    step(dt){
      if(!this.on){this.wait-=dt;if(this.wait<=0){const L=Math.random()<.5;this.x=L?-60:W+60;this.y=rnd(H*.2,H*.8);this.a=(L?0:Math.PI)+rnd(-.25,.25);this.on=true;this.trail=[]}}
      else{this.x+=Math.cos(this.a)*75*dt;this.y+=Math.sin(this.a)*75*dt;
        if(this.x<-140||this.x>W+140){this.on=false;this.wait=rnd(25,45)}}
      for(const q of this.trail)q.t+=dt;
      if(this.on&&(!this.trail.length||Math.hypot(this.trail[this.trail.length-1].x-this.x,this.trail[this.trail.length-1].y-this.y)>6))this.trail.push({x:this.x,y:this.y,t:0});
      this.trail=this.trail.filter(q=>q.t<3.5)},
    draw(g){
      if(this.trail.length>1){g.lineCap='round';for(const o of[-6,6]){for(let i=1;i<this.trail.length;i++){const a=this.trail[i-1],b=this.trail[i],al=.45*(1-b.t/3.5);
        const nx=-Math.sin(this.a)*o,ny=Math.cos(this.a)*o;g.strokeStyle=`rgba(255,255,255,${al})`;g.lineWidth=1.6+b.t*1.2;g.beginPath();g.moveTo(a.x+nx-Math.cos(this.a)*12,a.y+ny-Math.sin(this.a)*12);g.lineTo(b.x+nx-Math.cos(this.a)*12,b.y+ny-Math.sin(this.a)*12);g.stroke()}}}
      if(!this.on)return;
      if(ART.plane){g.save();g.translate(this.x,this.y);g.rotate(this.a);ART.plane(g,'jet',{a:this.a,alt:1,t:this.t});g.restore();return}
      g.save();g.translate(this.x+46,this.y+58);g.rotate(this.a);g.scale(.9,.9);planeShape(g,'rgba(30,40,20,.14)',true);g.restore();
      g.save();g.translate(this.x,this.y);g.rotate(this.a);planeShape(g);g.restore()}
  };
  return e;
};
function planeShape(g,sh,only){
  const f=sh||'#f4f1ea';g.fillStyle=f;
  g.beginPath();g.moveTo(3,-1.5);g.lineTo(-5,-15);g.lineTo(-9,-15);g.lineTo(-5,-1.5);g.lineTo(-5,1.5);g.lineTo(-9,15);g.lineTo(-5,15);g.lineTo(3,1.5);g.fill();
  g.beginPath();g.moveTo(-15,-1);g.lineTo(-19,-6);g.lineTo(-21,-6);g.lineTo(-19,0);g.lineTo(-21,6);g.lineTo(-19,6);g.lineTo(-15,1);g.fill();
  g.beginPath();g.roundRect(-21,-2.3,32,4.6,2.3);g.fill();
  if(only)return;
  g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.moveTo(-5,1.5);g.lineTo(-9,15);g.lineTo(-5,15);g.lineTo(3,1.5);g.fill();
  g.fillStyle='#c8553d';g.fillRect(-21,-.6,8,1.2);g.fillStyle='#4f7fb8';g.fillRect(7,-1.3,2.4,2.6);
  g.fillStyle='#9aa3ab';g.fillRect(-4,-9,3,1.8);g.fillRect(-4,7.2,3,1.8);
}

/* ---------- Helikopter ---------- */
A.heli=({von,nach,onLand,stay=4})=>{
  const e={layer:'air',kind:'heli',x:von.x,y:von.y,alt:60,a:Math.atan2(nach.y-von.y,nach.x-von.x),ph:'fly',t:0,rot:0,rs:1,away:{x:2*nach.x-von.x,y:2*nach.y-von.y},
    step(dt){this.t+=dt;this.rot+=dt*this.rs*28;
      if(this.ph==='fly'||this.ph==='leave'){const tg=this.ph==='fly'?nach:this.away,dx=tg.x-this.x,dy=tg.y-this.y,d=Math.hypot(dx,dy);
        this.a+=wrap(Math.atan2(dy,dx)-this.a)*Math.min(1,dt*2);const v=Math.min(60,d*1.2+6);this.x+=Math.cos(this.a)*v*dt;this.y+=Math.sin(this.a)*v*dt;
        if(this.ph==='leave'){this.alt=Math.min(60,this.alt+dt*25);if(d<8)return false}
        else if(d<3){this.ph='down'}}
      else if(this.ph==='down'){this.alt-=dt*22;if(this.alt<=0){this.alt=0;this.ph='rest';this.tr=stay;onLand&&onLand()}}
      else if(this.ph==='rest'){this.tr-=dt;this.rs=Math.max(.15,this.rs-dt*.5);if(this.tr<=0)this.ph='up'}
      else if(this.ph==='up'){this.rs=Math.min(1,this.rs+dt);if(this.rs>=1){this.alt+=dt*22;if(this.alt>20)this.ph='leave'}}},
    draw(g){const s=1+this.alt*.006,o=2+this.alt*.6,hv=this.alt>0?red(Math.sin(this.t*3)*.6):0;
      if(ART.plane){g.save();g.translate(this.x,this.y+hv);g.rotate(this.a);g.scale(s,s);ART.plane(g,'heli',{a:this.a,alt:this.alt/60,t:this.rot/25,col:'#d8453a'});g.restore();return}
      g.save();g.translate(this.x+o,this.y+o);g.rotate(this.a);g.globalAlpha=Math.max(.35,1-this.alt/120);heliShape(g,SH,0,true);g.restore();
      g.save();g.translate(this.x,this.y+hv);g.rotate(this.a);g.scale(s,s);heliShape(g,null,this.rot,false,this.rs);g.restore()}
  };
  return e;
};
function heliShape(g,sh,rot,only,rs=1){
  g.fillStyle=sh||'#d8453a';g.beginPath();g.ellipse(0,0,6,4,0,0,TAU);g.fill();g.fillRect(-15,-1,11,2);g.fillRect(-16,-3.5,2,7);
  if(only)return;
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-1,-1.4,4,1.6,0,0,TAU);g.fill();
  g.fillStyle='#26323c';g.beginPath();g.ellipse(3,0,2.6,3,0,0,TAU);g.fill();
  g.fillStyle=`rgba(40,44,48,${.12*rs})`;g.beginPath();g.arc(0,0,12,0,TAU);g.fill();
  g.strokeStyle='#2f3439';g.lineWidth=1.4;g.lineCap='round';g.save();g.rotate(rot);g.beginPath();g.moveTo(-12,0);g.lineTo(12,0);g.moveTo(0,-12);g.lineTo(0,12);g.stroke();g.restore();
  g.fillStyle='#2f3439';g.beginPath();g.arc(0,0,1.4,0,TAU);g.fill();
  g.save();g.translate(-15,0);g.rotate(rot*1.6);g.lineWidth=1;g.beginPath();g.moveTo(-3.5,0);g.lineTo(3.5,0);g.stroke();g.restore();
}

/* ---------- Ereignisse ---------- */
function confetti(list,x,y,n,cols,spread=40){if(ART.confetti){if(n)list.push({x,y,t:0,life:1.6,seed:(Math.random()*999)|0,burst:1,n:Math.max(12,n),R:spread*.5});return}for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(10,spread);list.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-8,r:rnd(0,TAU),c:pick(cols),t:0,life:rnd(1,1.8)})}}
function stepConf(list,dt){for(const c of list){c.t+=dt;if(c.burst)continue;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=1-dt*2.5;c.vy*=1-dt*2.5;c.vy+=dt*6;c.r+=dt*8}return list.filter(c=>c.t<c.life)}
function drawConf(g,list){for(const c of list){if(c.burst){g.save();g.translate(c.x,c.y);ART.confetti(g,c.t/c.life,c.n,c.R,c.seed);g.restore();continue}g.save();g.globalAlpha=1-c.t/c.life;g.translate(c.x,c.y);g.rotate(c.r);g.fillStyle=c.c;g.fillRect(-1.5,-.8,3,1.6);g.restore()}}
function heart(g,x,y,s,al){g.save();g.globalAlpha=al;g.translate(x,y);g.scale(s,s);g.fillStyle='#e8607a';g.beginPath();g.moveTo(0,2.5);g.bezierCurveTo(-4,-.5,-2.5,-3.5,0,-1.5);g.bezierCurveTo(2.5,-3.5,4,-.5,0,2.5);g.fill();g.restore()}
function crowd(n,cx,cy,r0,r1){const l=[];for(let i=0;i<n;i++){const a=rnd(0,TAU),r=rnd(r0,r1);l.push({x:cx+Math.cos(a)*(r1+30),y:cy+Math.sin(a)*(r1+30),hx:cx+Math.cos(a)*r,hy:cy+Math.sin(a)*r,c:pick(CLOTH),ph:rnd(0,TAU)})}return l}
function moveCrowd(l,dt,t,leave,cx,cy){for(const p of l){let tx=p.hx+Math.sin(t*.8+p.ph)*2,ty=p.hy+Math.cos(t*.6+p.ph)*2;
  if(leave){tx=cx+(p.hx-cx)*4;ty=cy+(p.hy-cy)*4}p.x+=(tx-p.x)*Math.min(1,dt*1.6);p.y+=(ty-p.y)*Math.min(1,dt*1.6)}}

A.event={
  fest(cx,cy,r=30,dur=16){
    const cols=['#c8553d','#e8c240','#4f7fb8','#efeae0','#4f9c8f'];
    const e={layers:['ground','over'],kind:'event',t:0,conf:[],ppl:crowd(12,cx,cy,r*.75,r*1.25),next:1,
      step(dt){this.t+=dt;moveCrowd(this.ppl,dt,this.t,this.t>dur-2.5,cx,cy);
        this.next-=dt;if(this.next<=0&&this.t<dur-2.5){this.next=rnd(1.2,2.2);confetti(this.conf,cx+rnd(-r,r),cy+rnd(-r,r),A.reduced?0:16,cols)}
        this.conf=stepConf(this.conf,dt);if(!this.said){this.said=1;A.fx.float(cx,cy-r-6,'Marktfest',false)}return this.t<dur},
      draw(g,layer){
        if(layer==='ground'){const al=clamp(Math.min(this.t,dur-this.t),0,1);g.save();g.globalAlpha=al;for(const p of this.ppl)ART.person(g,p.c,p.x,p.y);g.restore();return}
        const k=A.ease.outBack(Math.min(1,this.t/.7))*clamp((dur-this.t)/1,0,1);if(k<=0)return;
        const C=[[cx-r,cy-r],[cx+r,cy+r],[cx+r,cy-r],[cx-r,cy+r]];
        for(let j=0;j<2;j++){const[a,b]=[C[j*2],C[j*2+1]];if(ART.bunting){g.save();g.globalAlpha=clamp(k,0,1);ART.bunting(g,a[0],a[1],b[0],b[1],A.reduced?0:this.t);g.restore()}else bunting(g,a,b,this.t,k,cols)}
        for(const[x,y]of C){g.fillStyle=SH;g.fillRect(x,y,2.4,2.4);g.fillStyle='#7a5230';g.fillRect(x-1.2,y-1.2,2.4,2.4)}
        drawConf(g,this.conf)}
    };
    return e;
  },
  wedding(x,y,a=0,dur=14){
    const fx=Math.sin(a),fy=-Math.cos(a); // Front-Richtung
    const px=x+fx*24,py=y+fy*24,qx=-fy,qy=fx; // quer
    const guests=[];for(let i=0;i<8;i++){const side=i%2?1:-1,row=(i>>1);guests.push({hx:px+fx*(8+row*6)+qx*side*7,hy:py+fy*(8+row*6)+qy*side*7,c:pick(CLOTH),ph:rnd(0,TAU)})}
    for(const p of guests){p.x=p.hx+fx*40;p.y=p.hy+fy*40}
    const e={layers:['ground','over'],kind:'event',t:0,conf:[],hearts:[],next:2,
      step(dt){this.t+=dt;const leave=this.t>dur-2.5;
        for(const p of guests){const tx=leave?p.hx+fx*45:p.hx,ty=leave?p.hy+fy*45:p.hy;p.x+=(tx-p.x)*Math.min(1,dt*1.4);p.y+=(ty-p.y)*Math.min(1,dt*1.4)}
        this.next-=dt;if(this.next<=0&&!leave){this.next=rnd(1.5,2.5);confetti(this.conf,px+fx*4,py+fy*4,A.reduced?0:14,['#ffffff','#f6d6de','#e8b7a8'],26);this.hearts.push({t:0,o:rnd(-4,4)})}
        this.conf=stepConf(this.conf,dt);for(const h of this.hearts)h.t+=dt;this.hearts=this.hearts.filter(h=>h.t<2);
        if(!this.said){this.said=1;A.fx.float(px,py-14,'Hochzeit',false)}return this.t<dur},
      draw(g,layer){const al=clamp(Math.min(this.t*1.5,dur-this.t),0,1);
        if(layer==='ground'){g.save();g.globalAlpha=al;for(const p of guests)ART.person(g,p.c,p.x,p.y);
          const sw=red(Math.sin(this.t*2)*.5);ART.person(g,'#ffffff',px+qx*2+sw,py+qy*2);ART.person(g,'#2b2b2b',px-qx*2-sw,py-qy*2);g.restore();return}
        drawConf(g,this.conf);for(const h of this.hearts){if(ART.heart){g.save();g.translate(px+h.o,py-6);ART.heart(g,h.t/2,'#e8607a');g.restore()}else heart(g,px+h.o+Math.sin(h.t*3)*2,py-6-h.t*14,1.5+h.t*.3,1-h.t/2)}}
    };
    return e;
  },
  fire(ziel,p,{onDone}={}){
    // p: Pfad vom Depot zum Ziel (Ende = beim Gebäude)
    const sm=A.smoke(ziel.x+rnd(-4,4),ziel.y-2,{rate:2.2,dunkel:true,wind:8});sm.once=true;
    const e={layers:['ground','over','light'],kind:'event',t:0,ph:'alarm',m:A.mover(p,{vmax:80,lane:A.lane(2)}),drops:[],crew:0,
      step(dt){this.t+=dt;sm.step(dt);
        if(this.ph==='alarm'){if(this.t>1.2)this.ph='drive'}
        else if(this.ph==='drive'){this.m.step(dt);if(this.m.done){this.ph='spray';this.ts=0}}
        else if(this.ph==='spray'){this.ts+=dt;this.crew=Math.min(1,this.crew+dt*2);
          if(this.ts<4.5&&!A.reduced)for(let k=0;k<3;k++)this.drops.push({u:0,o:rnd(-3,3),sp:rnd(1.4,1.8)});
          if(this.ts>1.2){sm.dunkel=false;sm.rate=Math.max(0,2.2-(this.ts-1.2)*.7)}
          if(this.ts>4.5){sm.on=false;this.ph='happy';this.th=0;onDone&&onDone();A.fx.float(ziel.x,ziel.y-18,'Alles gut',false)}}
        else if(this.ph==='happy'){this.th+=dt;this.crew=Math.max(0,this.crew-dt*2);if(this.th>1.5){this.ph='back';this.m=A.mover(p.reversed(),{vmax:70,lane:A.lane(2)})}}
        else if(this.ph==='back'){this.m.step(dt);if(this.m.done)return false}
        for(const d of this.drops)d.u+=dt*d.sp;this.drops=this.drops.filter(d=>d.u<1)},
      draw(g,layer){const m=this.m;
        if(layer==='light'){if(A.carLights)A.carLights(g,m.x,m.y,m.ang,'fire',{blue:this.ph!=='happy'&&this.ph!=='back',t:this.t,brake:m.bremst,seed:5});return}
        if(layer==='ground'){
          const blink=this.ph!=='happy'&&this.ph!=='back';g.save();g.translate(m.x,m.y);g.rotate(m.ang);if(ART.vehicle&&ART.bunting)ART.vehicle(g,'fire',{a:m.ang,t:blink&&!A.reduced?this.t:0,wait:m.bremst&&m.v>4});else fireTruck(g,this.t,blink);g.restore();
          if(this.crew>0){g.save();g.globalAlpha=this.crew;const nx=-Math.sin(m.ang),ny=Math.cos(m.ang);
            ART.person(g,'#e8c240',m.x-nx*9,m.y-ny*9);ART.person(g,'#e8c240',m.x-nx*9-Math.cos(m.ang)*6,m.y-ny*9-Math.sin(m.ang)*6);g.restore()}
          return}
        sm.draw(g);
        const sx=m.x,sy=m.y;for(const d of this.drops){const q=A.arc({x:sx,y:sy},{x:ziel.x+d.o,y:ziel.y+d.o},d.u,16);
          g.fillStyle=`rgba(200,228,245,${.9*(1-d.u*.5)})`;g.beginPath();g.arc(q.x,q.y-q.h*.4,1.3,0,TAU);g.fill()}}
    };
    return e;
  }
};
function bunting(g,a,b,t,k,cols){
  const n=9,sag=6*k;g.strokeStyle='rgba(60,50,40,.7)';g.lineWidth=.8;g.beginPath();
  const P=i=>{const u=i/n;return[a[0]+(b[0]-a[0])*u+sag*.3*Math.sin(Math.PI*u),a[1]+(b[1]-a[1])*u+sag*Math.sin(Math.PI*u)]};
  for(let i=0;i<=n;i++){const[x,y]=P(i);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  for(let i=1;i<n;i++){const[x,y]=P(i),fl=red(Math.sin(t*5+i)*.25);g.save();g.translate(x,y);g.rotate(fl);g.scale(k,k);g.fillStyle=cols[i%cols.length];
    g.beginPath();g.moveTo(-2.2,0);g.lineTo(2.2,0);g.lineTo(0,4.2);g.closePath();g.fill();g.restore()}
}
function fireTruck(g,t,blink){
  g.fillStyle=SH;g.beginPath();g.roundRect(-10,-4.2,22,8.4,1.5);g.fill();
  g.fillStyle='#d23a2e';g.beginPath();g.roundRect(-12,-4.5,22,9,1.5);g.fill();
  g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-11.4,-3.9,21,3);
  g.strokeStyle='#c9ced2';g.lineWidth=.9;g.beginPath();g.moveTo(-11,-1.6);g.lineTo(3,-1.6);g.moveTo(-11,1.6);g.lineTo(3,1.6);g.stroke();
  for(let k=-10;k<3;k+=2.5){g.beginPath();g.moveTo(k,-1.6);g.lineTo(k,1.6);g.stroke()}
  g.fillStyle='#26323c';g.fillRect(6,-3.6,2.6,7.2);
  const on=blink&&!A.reduced?(Math.floor(t*6)%2):0;
  g.fillStyle=on?'#6ab8ff':'#2d5d8a';g.fillRect(4,-4,1.8,2.4);g.fillStyle=on?'#2d5d8a':'#6ab8ff';if(!blink)g.fillStyle='#2d5d8a';g.fillRect(4,1.6,1.8,2.4);
  if(on){g.fillStyle='rgba(106,184,255,.25)';g.beginPath();g.arc(5,-2.8,5,0,TAU);g.fill()}
}

/* ---------- Spezialgebäude und Baustelle ---------- */
// Kirmes: dreht Riesenrad und Karussell. Positionen lokal im Gebäude (ART RR1), gedreht um a.
const DYN_RR=[{k:'wheel',x:-4,y:0,R:15},{k:'carousel',x:12,y:-10,R:7}];
A.fair=(x,y,a=0)=>({layer:'over',kind:'fair',t:0,
  step(dt){this.t+=A.reduced?0:dt},
  draw(g){const parts=(ART.DYN&&ART.DYN.RR1)||DYN_RR;
    for(const p of parts){g.save();g.translate(x,y);g.rotate(a);g.translate(p.x,p.y);
      if(p.k==='wheel')ART.fairWheel(g,this.t*.35,a,p.R);else ART.carousel(g,this.t*1.4,a,p.R);g.restore()}}});
// Leuchtturm: Lichtkegel dreht, sichtbar je nach night (0 Tag .. 1 Nacht), vom Spiel setzen
A.lighthouse=(x,y,{len=110}={})=>({layer:'air',kind:'lighthouse',t:0,night:0,
  step(dt){this.t+=dt*(A.reduced?.3:1)},
  draw(g){if(this.night<=.02)return;g.save();g.globalAlpha=this.night;g.globalCompositeOperation='lighter';g.translate(x,y);
    ART.beam(g,this.t*.9,len);ART.beam(g,this.t*.9+Math.PI,len);g.restore()}});
// Abenddämmerung über alles, n 0..1
A.dusk=(g,W,H,n)=>{if(n<=0)return;g.save();g.fillStyle=`rgba(18,28,60,${.5*n})`;g.fillRect(0,0,W,H);g.restore()};
// Baustelle: Fortschritt 0..1 über dur, Kran dreht (ART), Staub; am Ende onDone (z. B. Gebäude mit ANIM.pop zeigen)
A.site=(x,y,w,h,a=0,{dur=8,onDone}={})=>{
  const e={layer:'over',kind:'site',t:0,dust:1,
    step(dt){this.t+=dt;this.dust-=dt;if(this.dust<=0){this.dust=rnd(.8,1.6);A.fx.dust(x+rnd(-w/3,w/3),y+rnd(-h/3,h/3),3,4)}
      if(this.t>=dur){A.fx.dust(x,y,10,16);onDone&&onDone();return false}},
    draw(g){g.save();g.translate(x,y);g.rotate(a);ART.construction(g,w,h,this.t/dur,this.t,a);g.restore()}};
  return e;
};
})();

