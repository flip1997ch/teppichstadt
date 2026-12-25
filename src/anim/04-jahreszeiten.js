/* ANIM Paket 3 – Jahreszeiten (nur Optik). Braucht ART, anim.js, anim-leben.js.
 *
 *  const sz = life.add(ANIM.season({W,H,trees:[[x,y],..]}));
 *  sz.set('spring'|'summer'|'autumn'|'winter')   // weicher Übergang (ca. 3 s), deutsche Namen gehen auch
 *  ANIM.setSeason(SEASON.get())   // vom Spiel: übernimmt name und, falls vorhanden, w (Überblendung) für alle season-Wesen
 *  ANIM.walker(pfad,{sled:true})  // Kind mit Schlitten (Winter)
 *  sz.w                       // Gewichte {spring,summer,autumn,winter} 0..1 für eigene Überblendungen
 *  sz.smokeFactor()           // Kaminrauch: Winter 2.2, Sommer 0.4 (mit Rauch-Rate multiplizieren)
 *  Farben von Boden, Bäumen, Dächern: ART.setSeason(SEASON.get()) (Visuals). ANIM.seasonTint nur noch als Notfall-Fallback.
 *  life.draw(g,'over') zeichnet liegendes Laub/Schnee am Boden, life.draw(g,'air') das Fallende.
 *
 * Budget: Schnee max 110, Laub 26, Blüten 30, Schmetterlinge 6, Zugvögel 1 Schwarm.
 */
(()=>{
const A=ANIM,TAU=Math.PI*2,clamp=A.clamp;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0];
const NAMES=['spring','summer','autumn','winter'];
const LEAF=['#d9883a','#c8553d','#e3b23c','#b5662e','#e07a3a'];
const PETAL=['#f6d6de','#ffffff','#f2b8c6'];
const WING=[['#e8c240','#2f3439'],['#ffffff','#9aa3ab'],['#e07a3a','#2f3439'],['#7fb3e0','#2f3439']];

const DE={fruehling:'spring',sommer:'summer',herbst:'autumn',winter:'winter'};
const REG=[];
// Brücke zum Spiel: ANIM.setSeason(SEASON.get()) -> {name fruehling|sommer|herbst|winter, w:{...}} oder ein englischer Name
A.setSeason=s=>{const name=typeof s==='string'?(DE[s]||s):(DE[s.name]||s.name);
  let ext=null;if(s&&s.w){ext={};for(const k in s.w)ext[DE[k]||k]=s.w[k]}
  for(const e of REG){e.set(name);e.ext=ext}};
A.season=({W,H,trees=[]})=>{
  const e={layers:['over','air'],kind:'season',name:'summer',w:{spring:0,summer:1,autumn:0,winter:0},
    t:0,wind:{x:8,y:3},fall:[],ground:[],flies:[],mig:null,migWait:rnd(8,15),acc:{snow:0,leaf:0,petal:0},
    set(n){n=DE[n]||n;if(NAMES.includes(n))this.name=n},
    smokeFactor(){const w=this.w;return .4*w.summer+1*w.spring+1.4*w.autumn+2.2*w.winter},
    step(dt){
      this.t+=dt;const w=this.w;
      if(this.ext)for(const n of NAMES)w[n]=this.ext[n]||0;
      else for(const n of NAMES){const tg=n===this.name?1:0;w[n]+=clamp(tg-w[n],-dt/3,dt/3)}
      this.wind.x=8+Math.sin(this.t*.13)*6;this.wind.y=3+Math.sin(this.t*.09)*3;
      const red=A.reduced?.3:1;
      // Schnee
      const wsn=(()=>{try{const x=window.WEATHER.get();return x.art==='schnee'?x.staerke:0}catch(e){return w.winter}})();this.acc.snow+=dt*(15+150*wsn)*Math.min(1,w.winter+wsn)*red;
      while(this.acc.snow>=1){this.acc.snow--;if(this.count('snow')<40+260*wsn)this.fall.push({k:'snow',x:rnd(-40,W),y:rnd(-30,H),h:1,v:rnd(.18,.3),ph:rnd(0,TAU)})}
      // Laub und Blüten fallen von Bäumen (sonst irgendwo)
      this.acc.leaf+=dt*5*w.autumn*red;
      while(this.acc.leaf>=1){this.acc.leaf--;if(this.count('leaf')<26)this.fall.push(this.fromTree('leaf',pick(LEAF)))}
      this.acc.petal+=dt*6*w.spring*red;
      while(this.acc.petal>=1){this.acc.petal--;if(this.count('petal')<30)this.fall.push(this.fromTree('petal',pick(PETAL)))}
      for(const p of this.fall){
        p.h-=dt*p.v;p.ph+=dt*(p.k==='snow'?1.5:4);
        const sway=p.k==='snow'?4:p.k==='leaf'?10:14;
        p.x+=(this.wind.x*(p.k==='petal'?1.6:1)+Math.cos(p.ph)*sway)*dt;p.y+=(this.wind.y+Math.sin(p.ph*.7)*sway*.4)*dt;
        if(p.h<=0&&p.k!=='petal')this.ground.push({k:p.k,x:p.x,y:p.y,c:p.c,r:p.ph,t:0,life:p.k==='snow'?1.2:rnd(3,6)});
      }
      this.fall=this.fall.filter(p=>p.h>0&&p.x<W+40&&p.y<H+40);
      for(const g of this.ground)g.t+=dt;this.ground=this.ground.filter(g=>g.t<g.life);
      if(this.ground.length>160)this.ground.splice(0,this.ground.length-160);
      // Schmetterlinge im Sommer (etwas im Frühling)
      const D=typeof ART!=='undefined'&&ART.DAY,tag=D?Math.max(0,Math.min(1,1-(D.dark-.12)/.3)):1; // nachts schlafen die Schmetterlinge
      const want=Math.round((6*w.summer+2*w.spring)*tag);
      if(this.flies.length<want&&Math.random()<dt)this.flies.push({x:rnd(40,W-40),y:rnd(40,H-40),a:rnd(0,TAU),t:rnd(0,9),c:pick(WING),rest:0,out:false});
      if(this.flies.length>want)for(const f of this.flies)f.out=true;
      for(const f of this.flies){f.t+=dt;
        if(f.rest>0){f.rest-=dt;continue}
        if(Math.random()<dt*.08)f.rest=rnd(1.5,3.5);
        f.a+=(Math.sin(f.t*1.7)+Math.sin(f.t*.6))*dt*1.4;const v=f.out?40:14;
        f.x+=Math.cos(f.a)*v*dt;f.y+=Math.sin(f.a)*v*dt;
        if(!f.out){if(f.x<20||f.x>W-20)f.a=Math.PI-f.a;if(f.y<20||f.y>H-20)f.a=-f.a;f.x=clamp(f.x,20,W-20);f.y=clamp(f.y,20,H-20)}}
      this.flies=this.flies.filter(f=>!(f.out&&(f.x<-20||f.x>W+20||f.y<-20||f.y>H+20)));
      if(this.flies.length>want){const f=this.flies.find(f=>f.out);if(!f)this.flies.pop()}
      // Zugvögel: grosser V-Schwarm, Frühling nach Norden, Herbst nach Süden
      const mw=Math.max(w.spring,w.autumn);
      if(!this.mig&&mw>.5){this.migWait-=dt;if(this.migWait<=0){const south=w.autumn>w.spring;
        this.mig={x:rnd(W*.2,W*.8),y:south?-60:H+60,a:south?Math.PI/2+rnd(-.3,.3):-Math.PI/2+rnd(-.3,.3),t:0}}}
      if(this.mig){const m=this.mig;m.t+=dt;m.x+=Math.cos(m.a)*42*dt;m.y+=Math.sin(m.a)*42*dt;
        if(m.y<-120||m.y>H+120||m.x<-120||m.x>W+120){this.mig=null;this.migWait=rnd(30,50)}}
    },
    count(k){let n=0;for(const p of this.fall)if(p.k===k)n++;return n},
    fromTree(k,c){if(trees.length){const[tx,ty]=pick(trees);return{k,c,x:tx+rnd(-8,8),y:ty+rnd(-8,8),h:rnd(.5,.8),v:rnd(.12,.22),ph:rnd(0,TAU)}}
      return{k,c,x:rnd(0,W),y:rnd(0,H),h:1,v:rnd(.12,.2),ph:rnd(0,TAU)}},
    draw(g,layer){
      if(layer==='over'){ // liegt am Boden
        for(const p of this.ground){const al=1-p.t/p.life;
          if(p.k==='snow'){g.fillStyle=`rgba(255,255,255,${.8*al})`;g.fillRect(p.x-.7,p.y-.7,1.4,1.4)}
          else{g.save();g.globalAlpha=al;g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.beginPath();g.ellipse(0,0,2.2,1.2,0,0,TAU);g.fill();g.restore()}}
        return}
      for(const p of this.fall){const h=p.h,o=h*(p.k==='snow'?7:5);
        if(p.k==='snow'){const r=.7+h*1.3;g.fillStyle='rgba(40,60,80,.12)';g.beginPath();g.arc(p.x+o,p.y+o,r,0,TAU);g.fill();
          g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.arc(p.x,p.y,r,0,TAU);g.fill();continue}
        const s=1+h*.5,fl=Math.cos(p.ph); // Flattern: Blatt kippt
        g.fillStyle='rgba(30,40,20,.14)';g.beginPath();g.ellipse(p.x+o,p.y+o,2.2*s,Math.max(.3,Math.abs(fl))*1.2*s,p.ph*.3,0,TAU);g.fill();
        g.fillStyle=p.c;g.beginPath();g.ellipse(p.x,p.y,(p.k==='leaf'?2.4:1.7)*s,Math.max(.3,Math.abs(fl))*(p.k==='leaf'?1.3:1.1)*s,p.ph*.3,0,TAU);g.fill()}
      for(const f of this.flies){const fl=f.rest>0?.35:Math.abs(Math.sin(f.t*(A.reduced?4:16)));
        g.save();g.translate(f.x,f.y);g.rotate(f.a+Math.PI/2);
        g.fillStyle='rgba(30,40,20,.14)';g.fillRect(3,4,1,1);
        for(const sd of[-1,1]){g.fillStyle=f.c[0];g.beginPath();g.ellipse(sd*1.8*fl,-.5,1.9*fl+.3,1.6,0,0,TAU);g.fill();
          g.beginPath();g.ellipse(sd*1.3*fl,1.4,1.2*fl+.2,1,0,0,TAU);g.fill()}
        g.fillStyle=f.c[1];g.fillRect(-.35,-1.6,.7,3.4);g.restore()}
      if(this.mig){const m=this.mig,ca=Math.cos(m.a),sa=Math.sin(m.a);
        for(let i=0;i<11;i++){const k=Math.ceil(i/2),sd=i%2?1:-1,bx=-k*10,by=sd*k*8,x=m.x+bx*ca-by*sa,y=m.y+bx*sa+by*ca;
          g.save();g.translate(x,y);g.rotate(m.a);ART.animal(g,'bird',{a:m.a,t:m.t+i*.25,alt:1});g.restore()}}
    }
  };
  REG.push(e);return e;
};

A.seasonTint=(g,W,H,w)=>{
  const L=[[w.winter,'rgba(236,242,248,.42)'],[w.autumn,'rgba(196,120,48,.14)'],[w.spring,'rgba(255,228,236,.07)']];
  g.save();for(const[k,c]of L)if(k>.01){g.globalAlpha=k;g.fillStyle=c;g.fillRect(0,0,W,H)}g.restore();
};
})();

