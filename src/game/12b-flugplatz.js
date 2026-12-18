/* ================= Flugplatz: Kleinflugzeuge landen und starten =================
   Piste liegt im Gebäude FP (lokal y=+16, 164 lang entlang x). Alle 40-70 s kommt ein Flugzeug: Anflug, Landung, kurze Pause, Start. */
let fpE=null,fpWait=20;
function fpPlane(b,dir){
  const rot=b.a+Math.PI/2,co=Math.cos(rot),si=Math.sin(rot),W=(lx,ly)=>[b.x+lx*co-ly*si,b.y+lx*si+ly*co];
  const e={layer:'air',kind:'flug',ph:'an',t:0,lx:-dir*140,alt:1,v:70,col:['#c8553d','#e8c240','#3d74c8'][ri(3)],
    step(dt){
      if(!blds.includes(b)||b.cons)return false;this.t+=dt;
      if(this.ph==='an'){this.lx+=dir*this.v*dt;this.alt=Math.max(0,Math.min(1,(-dir*this.lx-70)/70));if(this.alt<=0){this.ph='roll'}}
      else if(this.ph==='roll'){this.v=Math.max(0,this.v-dt*28);this.lx+=dir*this.v*dt;if(this.v<=0){this.ph='steh';this.t=0}}
      else if(this.ph==='steh'){if(this.t>7){this.ph='start';this.dir=-dir;this.v=0}}
      else if(this.ph==='start'){const d=this.dir;this.v=Math.min(80,this.v+dt*30);this.lx+=d*this.v*dt;if(this.v>=60)this.alt=Math.min(1,this.alt+dt*.4);if(this.alt>=1&&Math.abs(this.lx)>200)return false}
    },
    draw(g){const [x,y]=W(this.lx,16),d=this.ph==='start'?this.dir:dir;
      g.save();g.translate(x,y);g.rotate(rot+(d>0?0:Math.PI));g.scale(.8,.8);try{A.plane(g,'small',{col:this.col,alt:this.alt,a:rot+(d>0?0:Math.PI),t:now})}catch(e){}g.restore()}
  };return e}
function fpTick(dt){
  if(!life||fpE&&!life.ents.includes(fpE)&&(fpE=null,fpWait=rnd(40,70)))return;
  if(fpE)return;
  const b=blds.find(o=>o.t==='FP'&&!o.cons);if(!b){return}
  fpWait-=dt;if(fpWait>0)return;
  try{fpE=fpPlane(b,Math.random()<.5?1:-1);life.add(fpE)}catch(e){fpE=null;fpWait=60}}
