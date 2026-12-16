/* ANIM – Animationshelfer Teppichstadt. Braucht ART (visuals/art.js). Reiner Canvas-2D-Code. */
/* ================= ANIM-Modul ================= */
var ANIM=(()=>{
  const clamp=(x,a,b)=>x<a?a:x>b?b:x;
  const ease={
    outCubic:t=>1-(1-clamp(t,0,1))**3,
    outBack:t=>{t=clamp(t,0,1);const k=1.7;return 1+(k+1)*(t-1)**3+k*(t-1)**2},
    spring:(t,f=1.5,d=6)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(f*2*Math.PI*t)
  };
  const A={reduced:false,ease,clamp};

  // --- Pfade ---
  function simplify(raw,d=7){
    const o=[raw[0]];
    for(const p of raw){const l=o[o.length-1];if(Math.hypot(p.x-l.x,p.y-l.y)>=d)o.push(p)}
    const e=raw[raw.length-1],l=o[o.length-1];
    if(l!==e){if(o.length>1&&Math.hypot(e.x-l.x,e.y-l.y)<d*.5)o[o.length-1]=e;else o.push(e)}
    return o;
  }
  function chaikin(p,n){
    for(let k=0;k<n;k++){
      if(p.length<3)return p;
      const q=[p[0]];
      for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];
        q.push({x:a.x*.75+b.x*.25,y:a.y*.75+b.y*.25},{x:a.x*.25+b.x*.75,y:a.y*.25+b.y*.75})}
      q.push(p[p.length-1]);p=q;
    }
    return p;
  }
  function path(pts){
    const cum=[0];
    for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
    const len=cum[cum.length-1];
    function pos(s){
      s=clamp(s,0,len);let lo=0,hi=pts.length-1;
      while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}
      const a=pts[lo],b=pts[hi],f=(s-cum[lo])/((cum[hi]-cum[lo])||1);
      return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
    }
    // off > 0 = rechts in Fahrtrichtung (Rechtsverkehr)
    function at(s,off=0,look=8){
      const p=pos(s),p1=pos(s-look),p2=pos(s+look),a=Math.atan2(p2.y-p1.y,p2.x-p1.x);
      return{x:p.x-Math.sin(a)*off,y:p.y+Math.cos(a)*off,a};
    }
    return{pts,cum,len,pos,at,reversed:()=>path(pts.slice().reverse())};
  }
  A.makePath=raw=>path(chaikin(simplify(raw),3));
  A.path=pts=>path(pts.map(p=>Array.isArray(p)?{x:p[0],y:p[1]}:p));

  // --- Wege zeichnen (Look kommt aus ART.ROAD / ART.strokeRoads) ---
  const SPEED={1:46,2:70,3:85};
  A.speed=lv=>SPEED[lv];
  A.lane=lv=>ART.ROAD[lv].lanes[0];
  A.revealTime=p=>A.reduced?0:clamp(p.len/420,.35,1.2);
  A.drawRoad=(g,p,lv,prog=1)=>{
    const L=p.len*ease.outCubic(prog);if(L<1)return;
    const pts=[];for(let s=0;s<L;s+=4){const q=p.pos(s);pts.push([q.x,q.y])}const e=p.pos(L);pts.push([e.x,e.y]);
    ART.strokeRoads(g,[{lv,pts}]);
    if(prog<1){ // Nadel mit Faden an der Spitze
      const bob=Math.sin(prog*60)*2;g.save();g.lineCap='round';
      g.translate(e.x,e.y-6+bob);g.rotate(-.7);
      g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2.4;g.beginPath();g.moveTo(3,5);g.lineTo(3,-13);g.stroke();
      g.strokeStyle='#e8ecef';g.lineWidth=2;g.beginPath();g.moveTo(0,4);g.lineTo(0,-14);g.stroke();
      g.strokeStyle='#c8553d';g.lineWidth=1.2;g.beginPath();g.moveTo(0,-12);g.quadraticCurveTo(8,-18,10,-6);g.stroke();
      g.restore();
    }
  };
  A.drawPreview=(g,raw,t,stage,snapA,snapB)=>{
    if(raw.length<2)return;
    const q=chaikin(simplify(raw,6),2),st=ART.ROAD[stage];
    g.save();g.lineCap='round';g.lineJoin='round';
    g.beginPath();q.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));
    g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=st.w;g.stroke();
    g.setLineDash([6,5]);g.lineDashOffset=-t*30;g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1.6;g.stroke();
    g.setLineDash([]);
    const e=q[q.length-1];
    if(!snapB){g.fillStyle='#fff';g.beginPath();g.arc(e.x,e.y,3.5+Math.sin(t*8)*.8,0,7);g.fill()}
    g.restore();
    if(snapA)A.snapRing(g,snapA.x,snapA.y,t);
    if(snapB)A.snapRing(g,snapB.x,snapB.y,t);
  };
  A.snapRing=(g,x,y,t)=>{
    g.save();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;g.setLineDash([4,4]);g.lineDashOffset=t*20;
    g.beginPath();g.arc(x,y,24+Math.sin(t*6)*2,0,7);g.stroke();g.restore();
  };

  // --- Gebäude ---
  A.pop=age=>{
    if(A.reduced||age>2)return{sx:1,sy:1,lift:0};
    const s=Math.max(0,ease.spring(age,1.5,6)),w=Math.sin(age*20)*Math.exp(-7*age)*.14;
    return{sx:s*(1+w),sy:s*(1-w),lift:9*Math.exp(-5*age)*Math.max(0,Math.sin(Math.min(age*7,Math.PI)))};
  };
  A.upgrade=age=>{
    if(A.reduced||age>1.5)return{sx:1,sy:1,lift:0,switched:true,landed:true};
    const up=.36,u=clamp(age/up,0,1),air=Math.sin(Math.PI*u);
    const after=Math.max(0,age-up),sq=Math.sin(after*22)*Math.exp(-8*after)*.12;
    return{sx:1+air*.08+sq,sy:1+air*.08-sq,lift:air*12,switched:u>.5,landed:age>=up};
  };
  A.hop=age=>{
    if(A.reduced||age>.6||age<0)return 0;
    return Math.sin(Math.PI*clamp(age/.32,0,1))*5+(age>.32?Math.sin((age-.32)/.28*Math.PI)*1.5:0);
  };

  // --- Fahrzeuge ---
  A.mover=(p,o={})=>{
    const m={path:p,s:0,v:0,vmax:o.vmax||50,acc:o.acc||38,dec:o.dec||45,lane:o.lane??4,ang:null,x:0,y:0,bremst:false,done:false,
      step(dt){
        const rem=this.path.len-this.s,vt=Math.min(this.vmax,Math.sqrt(2*this.dec*Math.max(rem,0))+4);
        const dv=clamp(vt-this.v,-this.dec*dt,this.acc*dt);this.bremst=dv<-.01;
        this.v+=dv;this.s=Math.min(this.path.len,this.s+this.v*dt);this.done=this.s>=this.path.len;
        const q=this.path.at(this.s,this.lane,10);
        if(this.ang==null)this.ang=q.a;else{const d=Math.atan2(Math.sin(q.a-this.ang),Math.cos(q.a-this.ang));this.ang+=d*Math.min(1,dt*9)}
        this.x=q.x;this.y=q.y;return this;
      }};
    return m.step(0);
  };
  A.arc=(a,b,u,h=18)=>{u=clamp(u,0,1);const e=ease.outCubic(u)*.4+u*.6;return{x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,h:Math.sin(Math.PI*u)*h}};

  // --- Effekte (Staub, aufsteigende Beträge) ---
  const parts=[],floats=[],MAX=240;
  A.fx={
    dust(x,y,n=8,spread=14){
      if(A.reduced)return;
      for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=18+Math.random()*28;
        parts.push({x:x+Math.cos(a)*spread*.6,y:y+Math.sin(a)*spread*.6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:2+Math.random()*2.5,t:0,life:.5+Math.random()*.35})}
      if(parts.length>MAX)parts.splice(0,parts.length-MAX);
    },
    float(x,y,txt,coin=true){floats.push({x,y,txt,t:0,coin})},
    step(dt){
      for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*4;p.vy*=1-dt*4}
      for(let i=parts.length;i--;)if(parts[i].t>parts[i].life)parts.splice(i,1);
      for(const f of floats)f.t+=dt;
      for(let i=floats.length;i--;)if(floats[i].t>1.3)floats.splice(i,1);
    },
    draw(g){
      for(const p of parts){const k=p.t/p.life;g.fillStyle=`rgba(245,236,214,${.75*(1-k)})`;g.beginPath();g.arc(p.x,p.y,p.r*(1+k*1.4),0,7);g.fill()}
      for(const f of floats){
        const u=f.t/1.3,y=f.y-30*ease.outCubic(u)-6,x=f.x+Math.sin(u*5)*3,s=ease.outBack(Math.min(1,f.t/.25)),al=u>.7?1-(u-.7)/.3:1;
        g.save();g.font='600 13px Inter,system-ui,sans-serif';g.textBaseline='middle';
        const w=g.measureText(f.txt).width+(f.coin?28:20),tx=f.coin?-w/2+20:-w/2+10;
        g.globalAlpha=al;g.translate(x,y);g.scale(s,s);
        g.fillStyle='rgba(17,20,23,.9)';g.beginPath();g.roundRect(-w/2,-11,w,22,11);g.fill();
        if(f.coin){g.fillStyle='#e8c240';g.beginPath();g.arc(-w/2+11,0,5,0,7);g.fill();g.fillStyle='#b8901f';g.fillRect(-w/2+10,-2.5,2,5)}
        g.fillStyle='#eef1f3';g.fillText(f.txt,tx,.5);
        g.restore();
      }
    },
    clear(){parts.length=0;floats.length=0}
  };
  return A;
})();


