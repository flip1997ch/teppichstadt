// ---------- Stadtblock (Blockrand / Turm) ----------
function blockRow(g,x0,y0,len,dep,r,a,vert,front){ // Reihe von Häusern mit Fassadenachsen
  const ws=[];let s=0;while(s<len){let w=14+r()*9;if(len-s-w<12)w=len-s;ws.push(w);s+=w}
  let p=0;const parts=[];
  for(const w of ws){const kind=r();const col=kind<.55?rcol(r,PAL.roof):rcol(r,['#c7c2b8','#b8b2a6','#cfc6b4','#a9a49a']);
    const ht=6+r()*3,dd=dep-(r()<.3?2:0);parts.push({p,w,col,kind,ht,dd});p+=w}
  for(const q of parts){const [x,y,w,h]=vert?[x0,y0+q.p,q.dd,q.w]:[x0+q.p,y0,q.w,q.dd];longShadow(g,x,y,w,h,a,q.ht,0)}
  for(const q of parts){const [x,y,w,h]=vert?[x0,y0+q.p,q.dd,q.w]:[x0+q.p,y0,q.w,q.dd];
    if(q.kind<.55){mansard(g,x,y,w,h,q.col,a,0);
      g.fillStyle='rgba(40,30,25,.45)';const n=Math.max(2,Math.round((vert?h:w)/5));
      for(let i=0;i<n;i++){const t=(i+.5)/n;if(vert){const xx=front<0?x+1:x+w-2.4;g.fillRect(xx,y+t*h-.9,1.4,1.8)}else{const yy=front<0?y+1:y+h-2.4;g.fillRect(x+t*w-.9,yy,1.8,1.4)}}}
    else{flatRoof(g,x,y,w,h,q.col,a,0);if(r()<.5)box(g,x+w*.3,y+h*.3,4,4,'#8d9196',a,1.5);if(r()<.4)solar(g,x+3,y+3,Math.min(8,w-6),4)}
    g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.8;g.beginPath();if(vert){g.moveTo(x,y);g.lineTo(x+w,y)}else{g.moveTo(x,y);g.lineTo(x,y+h)}g.stroke()}
  return parts}
function block(g,w,d,l=1,seed=1,a=0,fam=null){curFam=fam===null||fam===undefined?null:FAM[fam%FAM.length];
  const r=rng(seed*7919+l*31);r();g.save();g.lineJoin='round';const X=-w/2,Y=-d/2;
  if(l<2){
    if(d>=40){const fd=15,bd=13,sw=13;
      g.fillStyle=lighten(PAL.grass,.08);g.fillRect(X+sw,Y+fd,w-2*sw,d-fd-bd);
      g.fillStyle='#d6cdb9';g.fillRect(X+sw+2,Y+fd+(d-fd-bd)/2-1,w-2*sw-4,2);
      for(let i=0;i<Math.max(1,(w-2*sw)/22|0);i++){g.save();g.translate(X+sw+10+i*22+r()*4,Y+fd+5+r()*(d-fd-bd-10));tree(g,4+r()*2,seed+i,a);g.restore()}
      blockRow(g,X+sw,Y+d-bd,w-2*sw,bd,r,a,false,1);
      blockRow(g,X,Y,d,sw,r,a,true,-1);blockRow(g,X+w-sw,Y,d,sw,r,a,true,1);
      blockRow(g,X+sw,Y,w-2*sw,fd,r,a,false,-1)}
    else blockRow(g,X,Y,w,d,r,a,false,-1);
    // Läden im Erdgeschoss: Markisen an der Front
    const aw=['#c8553d','#3f7d6b','#2f5d8a','#d9a43a'];for(let x=X+4;x<X+w-14;x+=18+r()*16)if(r()<.6)awning(g,x,Y-2.6,10,2.6,aw[(r()*4)|0],a);
  }else{
    const pc=rcol(r,['#c7c2b8','#b8bec4','#cfc6b4']);
    longShadow(g,X,Y,w,d,a,6,0);flatRoof(g,X,Y,w,d,pc,a,0);
    g.fillStyle='#a9cde3';g.fillRect(X,Y-1.6,w,1.6);g.fillStyle='rgba(0,0,0,.15)';for(let x=X+4;x<X+w;x+=6)g.fillRect(x,Y-1.6,.6,1.6);
    const tw=Math.min(44,Math.max(24,w*.42)),td=Math.min(d-10,34),tx=X+6+r()*(w-tw-12),ty=Y+(d-td)/2+2;
    // Dachterrasse/Grün auf dem Sockel
    const gx=tx>X+w/2-tw/2?X+4:tx+tw+4,gw=Math.max(0,(tx>X+w/2-tw/2?tx-4:X+w-4)-gx);
    if(gw>10){g.fillStyle=lighten(PAL.grass,.05);rr(g,gx,Y+5,gw,d-10,2);g.fill();for(let i=0;i<gw/10-1;i++)circ(g,gx+6+i*10,Y+9+(i%2)*(d-18),2.4,PAL.tree2||'#4f8a4a')}
    const tc=rcol(r,['#a9b3ba','#9aa5ad','#b8bec4']);tower(g,tx,ty,tw,td,tc,a,22+r()*10);
    g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=.7;for(let x=tx+5;x<tx+tw-3;x+=4.5){g.beginPath();g.moveTo(x,ty+3);g.lineTo(x,ty+td-3);g.stroke()}
    box(g,tx+tw*.2,ty+td*.3,8,7,'#8d9196',a,2.5);box(g,tx+tw*.6,ty+td*.55,6,5,'#8d9196',a,2);
  }
  g.restore();curFam=null}
// ---------- Tiere ----------
function animal(g,kind,o={}){const a=o.a||0,t=o.t||0,sd=o.seed||1,r=rng(sd),ph=t*6+sd;g.save();g.lineJoin='round';g.lineCap='round';
  const L=sv(a,-1),lx=L[0]*.5,ly=L[1]*.5; // Richtung zum Licht (lokal)
  const sh=(w,h,d=1.5,x=0)=>{const[sx,sy]=sv(a,d);g.fillStyle=PAL.shadow;g.beginPath();g.ellipse(x+sx,sy,w,h,0,0,7);g.fill()};
  const el=(x,y,rx,ry,c,rot=0,hl=.22,rim=.32)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill();
    if(hl){g.fillStyle=lighten(c,hl);g.beginPath();g.ellipse(x+lx*rx*.5,y+ly*ry*.5,rx*.55,ry*.5,rot,0,7);g.fill()}
    if(rim){g.strokeStyle=darken(c,rim);g.lineWidth=.3;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.stroke()}};
  const eye=(x,y,s=.32)=>{circ(g,x,y,s,'#1e1e1e');circ(g,x+.1,y-.1,s*.4,'#fff')};
  const legs=(xs,yy,c,len=.9)=>{for(const[i,x] of xs.entries()){const w=Math.sin(ph+i*Math.PI)*.5*(o.walk?1:0);for(const s of[-1,1]){g.fillStyle=c;g.beginPath();g.ellipse(x+w*s,s*yy,len*.6,.45,0,0,7);g.fill()}}};
  const tail=(x,y,len,c,w=.5,tuft)=>{const sw=Math.sin(t*3+sd)*.6;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-len*.6,y+sw,x-len,y+sw*1.6);g.stroke();if(tuft)circ(g,x-len,y+sw*1.6,tuft,c)};
  if(kind==='sheep'){const c=o.col||'#f4f1ea';sh(3.4,2.6);legs([-1.6,1.6],2.2,'#3a3634');
    for(const[x,y,rr2] of[[-1.8,-1,1.5],[0,-1.3,1.5],[1.6,-1,1.4],[-1.8,1,1.5],[0,1.3,1.5],[1.6,1,1.4],[-2.6,0,1.3],[0,0,1.7]])el(x,y,rr2,rr2,c,0,.12,.14);
    el(3.4,0,1.25,1,'#3a3634',0,.25,0);for(const s of[-1,1])el(2.9,s*1.25,.85,.38,'#3a3634',s*.5,.15,0);eye(3.9,-.45,.24);eye(3.9,.45,.24);circ(g,2.5,0,.7,lighten(c,.05))}
  else if(kind==='cow'||kind==='goat'){const goat=kind==='goat',c=o.col||(goat?'#efe9dc':'#f4f1ea'),pc=goat?'#8a6a4a':(r()<.5?'#3a3634':'#8a4a2a');const bw=goat?3.2:4.6,bh=goat?1.7:2.6;
    sh(bw+.5,bh+.3);legs([-bw*.6,bw*.55],bh-.1,'#4a403a');tail(-bw+.2,0,goat?1:2.4,darken(c,.2),.45,goat?0:.5);
    el(0,0,bw,bh,c,0,.12,.25);g.save();g.beginPath();g.ellipse(0,0,bw-.2,bh-.2,0,0,7);g.clip();if(!goat||r()<.6)for(let i=0;i<3;i++){g.fillStyle=pc;g.beginPath();g.ellipse(-bw+r()*bw*2,-bh+r()*bh*2,.8+r()*1.3,.6+r()*1,r()*3,0,7);g.fill()}g.restore();
    const hx=bw+.9;el(hx,0,goat?1.1:1.5,goat?.85:1.25,goat?c:(r()<.4?pc:c),0,.2,.25);el(hx+(goat?1:1.2),0,goat?.5:.75,goat?.55:.9,goat?'#d9b8a8':'#e8a9a0',0,.15,0);
    for(const s of[-1,1]){el(hx-.4,s*(goat?1.05:1.5),goat?.7:.8,.35,darken(c,.12),s*.6,.1,0);g.strokeStyle=goat?'#8a7a66':'#e8dfc8';g.lineWidth=.45;g.beginPath();g.moveTo(hx-.4,s*.5);g.lineTo(hx-(goat?1.4:.9),s*(goat?1.0:1.5));g.stroke()}
    eye(hx+.3,-.55,.26);eye(hx+.3,.55,.26);if(goat){g.strokeStyle='#cfc4b0';g.lineWidth=.5;g.beginPath();g.moveTo(hx+1.3,0);g.lineTo(hx+1.9,.2);g.stroke()}
    else if(o.bell!==false){circ(g,hx-.9,0,.45,'#e8c240')}}
  else if(kind==='horse'){const c=o.col||['#7a4a2a','#3a2a22','#b07a4a','#e8e0d0'][sd%4],m=darken(c,.45);sh(5.4,2,2);legs([-3,2.6],1.6,darken(c,.35),1.1);
    tail(-4.6,0,2.6,m,.9);el(0,0,4.8,1.9,c,0,.18,.3);el(4.8,0,1.6,1,c,0,.15,.3);el(7,0,1.6,.75,c,0,.18,.3);circ(g,8.3,0,.55,lighten(c,.15));
    g.strokeStyle=m;g.lineWidth=.8;g.beginPath();g.moveTo(3.4,0);g.lineTo(6.2,0);g.stroke();for(const s of[-1,1])el(5.9,s*.75,.45,.25,c,0,0,.3);
    eye(6.8,-.55,.22);eye(6.8,.55,.22);if(sd%3===0){g.fillStyle='#fff';g.fillRect(7.6,-.15,1,.3)}
    if(o.saddle){el(-.3,0,1.4,1.7,'#5a2a1a',0,.2,.2)}}
  else if(kind==='pig'){const c='#efb0a6';sh(3.6,2.3);legs([-1.8,1.6],2,'#d08a80',.8);
    g.strokeStyle='#d08a80';g.lineWidth=.4;g.beginPath();const tw=Math.sin(t*4)*.3;g.arc(-3.9,tw,.55,0,5.5);g.stroke();
    el(0,0,3.5,2.3,c,0,.18,.25);el(3,0,1.4,1.5,c,0,.15,.2);for(const s of[-1,1]){g.fillStyle='#e8958c';g.beginPath();g.moveTo(2.6,s*.7);g.lineTo(2.2,s*2.1);g.lineTo(3.5,s*1.3);g.closePath();g.fill()}
    el(4.3,0,.65,.85,'#f4c2ba',0,.1,.25);circ(g,4.5,-.3,.17,'#a8605a');circ(g,4.5,.3,.17,'#a8605a');eye(3.4,-.6,.22);eye(3.4,.6,.22);
    if(o.mud!==false&&sd%2){g.fillStyle='rgba(120,85,55,.5)';g.beginPath();g.ellipse(-1.2,.8,1.2,.7,.4,0,7);g.fill()}}
  else if(kind==='dog'){const c=o.col||['#a8692e','#3a3634','#e8d8b8','#d0a050'][sd%4];sh(2.8,1.3,1);legs([-1.4,1.3],1,darken(c,.25),.7);
    const wag=Math.sin(t*14)*.8;g.strokeStyle=c;g.lineWidth=.55;g.beginPath();g.moveTo(-2.2,0);g.quadraticCurveTo(-3,wag*.5,-3.6,wag);g.stroke();
    el(0,0,2.4,1.15,c,0,.18,.3);el(2.7,0,1.1,1,c,0,.18,.3);el(3.7,0,.55,.45,lighten(c,.15),0,0,.3);circ(g,4.15,0,.22,'#1e1e1e');for(const s of[-1,1])el(2.3,s*1,.75,.38,darken(c,.3),s*.5,0,0);eye(3,-.4,.2);eye(3,.4,.2)}
  else if(kind==='cat'){const c=o.col||['#3a3f44','#d98b3a','#9aa0a6','#f4f1ea'][sd%4];sh(1.9,1,1);
    const sw=Math.sin(t*2+sd)*1.2;g.strokeStyle=c;g.lineWidth=.5;g.beginPath();g.moveTo(-1.6,0);g.quadraticCurveTo(-2.8,sw*.4,-3,1.2+sw*.4);g.stroke();
    el(0,0,1.7,.9,c,0,.2,.3);if(c==='#d98b3a'){g.strokeStyle='rgba(120,60,20,.6)';g.lineWidth=.25;for(const x of[-.9,-.2,.5]){g.beginPath();g.moveTo(x,-.8);g.lineTo(x,.8);g.stroke()}}
    el(1.9,0,.85,.8,c,0,.2,.3);for(const s of[-1,1]){g.fillStyle=darken(c,.15);g.beginPath();g.moveTo(1.6,s*.4);g.lineTo(1.5,s*1.1);g.lineTo(2.1,s*.7);g.closePath();g.fill()}circ(g,2.65,0,.12,'#e8958c')}
  else if(kind==='chicken'||kind==='goose'){const go=kind==='goose',c=o.col||(go?'#f6f3ec':['#f6f1e6','#a8692e','#3a3634'][sd%3]);const s=go?1.5:1;
    circ(g,.4,.4,1.1*s,PAL.shadow);g.fillStyle=darken(c,.15);g.beginPath();g.moveTo(-1*s,0);g.lineTo(-1.8*s,-.6*s);g.lineTo(-1.7*s,.6*s);g.closePath();g.fill();
    el(0,0,1.15*s,.85*s,c,0,.15,.25);if(go){g.strokeStyle=c;g.lineWidth=.9;g.beginPath();g.moveTo(.8,0);g.lineTo(2.2,Math.sin(t*2)*.3);g.stroke();el(2.4,Math.sin(t*2)*.3,.6,.5,c,0,.1,.25);g.fillStyle='#e8a33a';g.fillRect(2.9,Math.sin(t*2)*.3-.2,.7,.4)}
    else{el(.95,0,.5,.45,c,0,.1,.25);g.fillStyle='#d8453a';g.fillRect(.8,-.12,.6,.24);g.fillStyle='#e8a33a';g.beginPath();g.moveTo(1.4,-.15);g.lineTo(1.85,0);g.lineTo(1.4,.15);g.fill()}}
  else if(kind==='rabbit'){const c=o.col||['#b8a48a','#9aa0a6','#f4f1ea'][sd%3];circ(g,.4,.4,1,PAL.shadow);el(0,0,1.1,.8,c,0,.18,.25);el(1.1,0,.55,.5,c,0,.15,.25);
    for(const s of[-1,1])el(.6,s*.45,.75,.2,darken(c,.08),s*.25,0,.25);circ(g,-1.1,0,.38,'#fff')}
  else if(kind==='deer'){const c='#a8743e';sh(3.8,1.5);legs([-2,2],1.2,darken(c,.3),.9);el(0,0,3.4,1.4,c,0,.18,.3);g.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<5;i++)circ(g,-2+i*1,(i%2?.4:-.4),.22,'rgba(255,255,255,.6)');
    circ(g,-3.3,0,.6,'#f4f1ea');el(3.7,0,1.1,.75,c,0,.15,.3);el(4.7,0,.5,.4,darken(c,.2),0,0,0);for(const s of[-1,1])el(3.4,s*.95,.6,.3,c,s*.6,0,.3);
    g.strokeStyle='#6a4a32';g.lineWidth=.35;for(const s of[-1,1]){g.beginPath();g.moveTo(3.4,s*.4);g.lineTo(2.8,s*2);g.lineTo(2.2,s*2.6);g.moveTo(3,s*1.5);g.lineTo(3.8,s*2.2);g.moveTo(2.8,s*2);g.lineTo(3,s*2.8);g.stroke()}eye(4,-.45,.2);eye(4,.45,.2)}
  else if(kind==='duck'){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.5;g.beginPath();g.moveTo(-2,-1.4);g.lineTo(-5,-2.6);g.moveTo(-2,1.4);g.lineTo(-5,2.6);g.stroke();
    const c=o.col||'#a8865a';g.fillStyle=darken(c,.2);g.beginPath();g.moveTo(-1.8,0);g.lineTo(-2.7,-.5);g.lineTo(-2.6,.5);g.fill();el(0,0,2.1,1.35,c,0,.2,.25);g.strokeStyle=darken(c,.3);g.lineWidth=.25;g.beginPath();g.moveTo(-1.2,-.6);g.quadraticCurveTo(.4,-.9,1,-.3);g.moveTo(-1.2,.6);g.quadraticCurveTo(.4,.9,1,.3);g.stroke();
    const hc=o.col?'#f4f1ea':'#2f7a4a';if(!o.col)circ(g,1.3,0,.75,'#f4f1ea');el(1.8,0,.8,.72,hc,0,.25,.2);g.fillStyle='#e8a33a';rr(g,2.4,-.3,1,.6,.3);g.fill();eye(2,-.4,.16);eye(2,.4,.16)}
  else if(kind==='bird'){const f=Math.sin(t*14+sd)*.9,al=o.alt??1;const[sx,sy]=sv(a,3+al*22);const c=o.col||'#3a3f44';
    for(const[cc,dx,dy] of[[PAL.shadow,sx,sy],[c,0,0]]){g.fillStyle=cc;g.beginPath();g.moveTo(dx+1.2,dy);g.quadraticCurveTo(dx-.4,dy-3.4*f-.6,dx-1.6,dy-3.4*f-1.2);g.quadraticCurveTo(dx-.6,dy-.6,dx-1.4,dy);g.quadraticCurveTo(dx-.6,dy+.6,dx-1.6,dy+3.4*f+1.2);g.quadraticCurveTo(dx-.4,dy+3.4*f+.6,dx+1.2,dy);g.fill()}
    circ(g,.9,0,.45,lighten(c,.2))}
  else if(kind==='giraffe'){const c='#e6b24e',p='#a8692e',nk=Math.sin(t*.8+sd)*.3;sh(3.4,2.2,6);legs([-2,2],1.5,'#c89a3e',1);tail(-3,0,2,p,.35,.35);
    el(0,0,3.2,1.7,c,0,.15,.3);g.fillStyle=p;for(const[x,y,w] of[[-2,-.6,.8],[-.6,.5,.9],[.8,-.4,.8],[2,.6,.6],[-1.3,1,.5],[.2,-1.1,.5]]){g.beginPath();g.ellipse(x,y,w,w*.7,x,0,7);g.fill()}g.save();g.rotate(nk);g.fillStyle=c;g.beginPath();g.moveTo(1.8,-.8);g.lineTo(8,-.5);g.lineTo(8,.5);g.lineTo(1.8,.8);g.closePath();g.fill();g.strokeStyle=p;g.lineWidth=.45;g.beginPath();g.moveTo(2,0);g.lineTo(7.6,0);g.stroke();
    el(8.8,0,1.3,.8,c,0,.15,.3);for(const s of[-1,1]){circ(g,8.3,s*.6,.3,p);el(8.1,s*1.1,.5,.25,c,s*.6,0,.3)}eye(9.2,-.5,.18);eye(9.2,.5,.18);g.fillStyle=p;for(const[x,y] of[[3.4,.25],[4.8,-.25],[6.2,.25]]){g.beginPath();g.ellipse(x,y,.45,.3,0,0,7);g.fill()}g.restore();}
  else if(kind==='elephant'){const c='#9aa0a6',fl=Math.sin(t*1.6+sd)*.35;sh(5,4,2.5);legs([-2.4,2],3.1,darken(c,.25),1.2);tail(-4,0,1.4,darken(c,.2),.35,.3);
    el(0,0,4.2,3.4,c,0,.15,.3);for(const s of[-1,1]){g.fillStyle=darken(c,.08);g.beginPath();g.ellipse(3.2,s*(2.6+fl),1.6,2.4,s*(.5+fl*.4),0,7);g.fill();g.fillStyle='#d9a8a0';g.beginPath();g.ellipse(3.2,s*(2.6+fl),.9,1.5,s*(.5+fl*.4),0,7);g.fill()}
    el(4.3,0,1.9,1.7,c,0,.18,.3);g.strokeStyle=darken(c,.05);g.lineWidth=1;const tk=Math.sin(t*1.2+sd)*.8;g.beginPath();g.moveTo(5.6,0);g.quadraticCurveTo(7.2,tk,7.6,tk+1);g.stroke();
    g.strokeStyle='#f4f1ea';g.lineWidth=.4;for(const s of[-1,1]){g.beginPath();g.moveTo(5.4,s*.7);g.lineTo(6.4,s*1);g.stroke()}eye(4.9,-.9,.24);eye(4.9,.9,.24)}
  else if(kind==='penguin'){circ(g,.5,.5,1.2,PAL.shadow);const w=Math.sin(t*8+sd)*.2;el(0,0,1.25,1,'#2b2b2b',0,.25,0);el(.45,0,.75,.65,'#f4f1ea',0,.05,0);for(const s of[-1,1])el(-.1,s*(1+w),.7,.25,'#2b2b2b',s*.3,0,0);el(1,0,.45,.45,'#2b2b2b',0,.2,0);
    g.fillStyle='#e8a33a';g.beginPath();g.moveTo(1.4,-.15);g.lineTo(1.95,0);g.lineTo(1.4,.15);g.fill();circ(g,1.1,-.25,.12,'#fff');circ(g,1.1,.25,.12,'#fff')}
  else if(kind==='lion'){const c='#d6a656',m='#9a5a26';sh(3.8,2);legs([-2,1.8],1.4,darken(c,.2),.9);tail(-3.2,0,2.4,c,.45,.4);g.fillStyle=m;g.beginPath();g.arc(-5.6-0,Math.sin(t*3+sd)*1,0,0,0);g.fill();
    el(0,0,3.3,1.5,c,0,.18,.3);for(let i=0;i<10;i++){const an=i/10*6.283;el(3.2+Math.cos(an)*1.3,Math.sin(an)*1.5,.75,.75,i%2?m:darken(m,.12),0,.1,0)}
    el(3.6,0,1.1,1,c,0,.2,.3);el(4.4,0,.5,.5,lighten(c,.25),0,0,0);circ(g,4.75,0,.2,'#4a2a1a');eye(3.9,-.45,.2);eye(3.9,.45,.2)}
  g.restore()}
