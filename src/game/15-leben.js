/* ================= Leben ================= */
function poof(x,y,k){parts.push({x,y,t:0,k})}
function stepLife(dt){
  for(const p of parts)p.t+=dt*1.3;parts=parts.filter(p=>p.t<1);
  for(const f of floats)f.t+=dt*.8;floats=floats.filter(f=>f.t<1);
  for(const c of cows){c.t-=dt;if(c.t<=0){c.a+=rnd(-1.5,1.5);c.t=rnd(1,4)}
    const nx=c.x+Math.cos(c.a)*dt*3,ny=c.y+Math.sin(c.a)*dt*3,f=c.fl;
    const lx=(nx-f.x)*Math.cos(-f.a)-(ny-f.y)*Math.sin(-f.a),ly=(nx-f.x)*Math.sin(-f.a)+(ny-f.y)*Math.cos(-f.a);
    if(f.poly?!inField(f,nx,ny,-4)&&!ptInPoly(f.poly,nx,ny):(Math.abs(lx)>f.w/2-4||Math.abs(ly)>f.h/2-4))c.a=Math.atan2(f.y-c.y,f.x-c.x)+rnd(-.5,.5);else{c.x=nx;c.y=ny}}
  for(const p of peds){p.t-=dt;if(p.t<=0){const m=p.m;p.tx=m.x+rnd(-15,15);p.ty=m.y+rnd(-15,15);p.t=rnd(1.5,4);p.life++;if(p.life>6)p.dead=1}
    p.x+=(p.tx-p.x)*dt*.8;p.y+=(p.ty-p.y)*dt*.8}
  peds=peds.filter(p=>!p.dead&&blds.includes(p.m));
  const dock=byId(G.dock);
  if(!boat&&dock&&now>=expT&&expAvail(dock)>0){boat={s:0,stop:0,done:false,big:dock.lv>=3};snd('boot',{x:dock.x,y:dock.y})}
  if(!boat&&dock&&dock.lv>=2&&G.market&&linked(dock)&&now>supT){const sw=now-(G.short.wood||-99)<20,sf=now-(G.short.food||-99)<20;if(sw||sf){boat={s:0,stop:0,done:false,sup:sw?'wood':'food',big:dock.lv>=3};supT=now+(dock.lv>=3?30:50);snd('boot',{x:dock.x,y:dock.y})}}
  if(boat){const ds=Math.max(30,nearestOn(river,river.cum,dock.x,dock.y).s-(boat.big?44:26)); // neben dem Steg anlegen, nicht darauf
    if(boat.stop>0){boat.stop-=dt;if(boat.stop<=0)boat.done=true}
    else{boat.s+=dt*40;if(!boat.done&&boat.s>=ds){boat.s=ds;boat.stop=2.5;if(boat.sup){const n=Math.round((boat.big?16:8)*dnBoat(true));G.res[boat.sup]+=n;floats.push({x:dock.x+16,y:dock.y-4,s:'+'+n,t:0,res:boat.sup});boat.load=boat.big?8:4}else{boat.load=Math.min(4,dock.cargo+1);expSell(dock);expT=now+EXP_T}}}
    if(boat.s>river.cum[river.cum.length-1])boat=null}
  stepTrain(dt);
}

