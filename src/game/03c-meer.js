/* ================= Meer: Küste an einem Kartenrand (G.sea, nur manche Karten) =================
   G.sea={s:Seite 0 oben/1 rechts/2 unten/3 links, b:Basistiefe, a1,a2,p1,p2}. Tiefe = Abstand vom Kartenrand. */
function genSea(){const s=ri(4),dim=s%2?WW:HH;return{s,b:Math.round(dim*rnd(.17,.23)),a1:Math.round(rnd(18,30)),a2:Math.round(rnd(6,11)),p1:rnd(0,6),p2:rnd(0,6)}}
function seaC(u){const S=G.sea;return S.b+Math.sin(u*.008+S.p1)*S.a1+Math.sin(u*.021+S.p2)*S.a2}
function seaD(x,y){const s=G.sea.s;return s===0?seaC(x)-y:s===1?seaC(y)-(WW-x):s===2?seaC(x)-(HH-y):seaC(y)-x} // >0 = im Meer
function seaP(s,u,d){return s===0?[u,d]:s===1?[WW-d,u]:s===2?[u,HH-d]:[d,u]}
function seaRiverEnds(){const S=G.sea,sd=S.s,s0=RNG()<.6?(sd+2)%4:(sd+1+2*ri(2))%4,t=rnd(.3,.7),u=t*(sd%2?HH:WW);
  return[edgePt(s0,rnd(.25,.75)),seaP(sd,u,seaC(u)+4)]}
function placeLH(){const S=G.sea,s=S.s,L=s%2?HH:WW,e=river[river.length-1],um=s%2?e[1]:e[0],u=um<L/2?L*rnd(.74,.86):L*rnd(.14,.26),p=seaP(s,u,seaC(u)+20);S.lh={x:Math.round(p[0]),y:Math.round(p[1])}}
const lhHit=(x,y,m)=>{const l=G.sea.lh;return l&&hyp(x-l.x,y-l.y)<26+m};
let SEAM={S:null,m:{}};
function seaPts(off){const S=G.sea;if(SEAM.S!==S)SEAM={S,m:{}};if(SEAM.m[off])return SEAM.m[off];const s=S.s,L=s%2?HH:WW,pts=[];
  pts.push(seaP(s,-50,-90));for(let u=-50;u<=L+50;u+=8)pts.push(seaP(s,u,seaC(u)+off));pts.push(seaP(s,L+50,-90));return SEAM.m[off]=pts}
function seaPath(g,off,close=true){const p=seaPts(off);g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let k=1;k<p.length;k++)g.lineTo(p[k][0],p[k][1]);if(close)g.closePath()}
function seaLine(g,off,wig=0,ph=0){const S=G.sea,s=S.s,L=s%2?HH:WW;g.beginPath();for(let u=-10;u<=L+10;u+=6){const d=seaC(u)+off+(wig?Math.sin(u*.04+ph)*wig*.6+Math.sin(u*.011+ph*.5)*wig:0),p=seaP(s,u,d);u<0?g.moveTo(p[0],p[1]):g.lineTo(p[0],p[1])}}
/* Sand (Landseite), wird vor den Ufern gezeichnet */
function seaSand(g){if(!G.sea)return;const sc=(A&&A.PAL&&A.PAL.sand)||'#d8c79a';
  seaPath(g,34);g.fillStyle=sc;g.fill();
  g.save();seaPath(g,34);g.clip();const r=mulberry(((G.seed||1)*7919)|0),S=G.sea,s=S.s,L=s%2?HH:WW;
  for(let u=0;u<L;u+=2.6){const d=seaC(u)+r()*36,p=seaP(s,u,d);g.fillStyle=r()<.5?'#c9b98a':'#e8dab3';g.beginPath();g.arc(p[0],p[1],.7+r()*1.4,0,7);g.fill()}
  seaPath(g,14);g.fillStyle='rgba(150,130,90,.26)';g.fill(); // nasser Sand
  g.strokeStyle='rgba(170,150,105,.42)';g.lineWidth=1.2;for(let k=0;k<7;k++){seaLine(g,8+k*3,1.5,k);g.stroke()}
  g.restore();
  let sn=0;try{sn=SEASON.get().snow||0}catch(e){}if(sn>.05){seaPath(g,34);g.fillStyle='rgba(250,252,255,'+Math.min(.85,sn*.9).toFixed(2)+')';g.fill()}}
/* Sandufer der Flüsse im Mündungsbereich + Meer + Schaum + Details (vor dem Flusswasser) */
function seaWater(g){if(!G.sea)return;const S=G.sea,s=S.s,L=s%2?HH:WW,r=mulberry(((G.seed||1)*104729)|0),P=(A&&A.PAL)||{},water=P.water||'#5f9fc4',w2=P.water2||'#82b9d6';
  g.save();g.lineCap='round';g.lineJoin='round';
  seaPath(g,34);g.clip();for(const rv of rivers){polyPath(g,rv);g.strokeStyle='#c9b98a';g.lineWidth=rv.w+8;g.stroke()}g.restore();g.save();g.lineCap='round';g.lineJoin='round';
  // Meer: Flachwasser, dann Tiefenbänder
  seaPath(g,0);g.fillStyle='#79bfd0';g.fill();
  g.save();seaPath(g,0);g.clip();
  for(const [o,col] of [[-22,water],[-70,'#5a9abe'],[-130,'#5494b8'],[-200,'#4c88ab'],[-270,'#447e9f']]){seaPath(g,o);g.fillStyle=col;g.fill()}
  // Wellenlinien und Kämme
  g.lineWidth=1.7;for(let k=0;k<11;k++){g.strokeStyle=k%2?w2:'rgba(255,255,255,.35)';g.setLineDash([12+k%3*4,16]);g.lineDashOffset=k*9;seaLine(g,-36-k*28,6,k*2);g.stroke()}
  g.setLineDash([]);g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=1.5;
  for(let i=0;i<L/22;i++){const u=r()*L,d=seaC(u)-50-r()*240,p=seaP(s,u,d),q=s%2?[0,1]:[1,0];g.beginPath();g.moveTo(p[0]-9*q[0]-2*q[1],p[1]-9*q[1]-2*q[0]);g.quadraticCurveTo(p[0]-4*q[0],p[1]-4*q[1],p[0]+5*q[1]*0,p[1]);g.quadraticCurveTo(p[0]+4*q[0],p[1]+4*q[1],p[0]+9*q[0]-2*q[1],p[1]+9*q[1]-2*q[0]);g.stroke()}
  // Schatten von Felsen unter Wasser
  for(let i=0;i<Math.round(L/300);i++){const u=r()*L,d=seaC(u)-50-r()*100,p=seaP(s,u,d);g.fillStyle='rgba(40,90,120,.38)';g.beginPath();g.arc(p[0],p[1],11+r()*5,0,7);g.arc(p[0]+10,p[1]+5,7,0,7);g.fill()}
  g.restore();
  // Schaumsaum (gezackt), darüber Nähte am Sand
  const fo=(o,w,dash,a)=>{g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=w;g.setLineDash(dash);seaLine(g,-o,1.2,o);g.stroke();g.setLineDash([])};
  fo(2,3.2,[1,0],.9);fo(11,2.3,[10,6],.6);fo(21,1.7,[6,9],.4);
  for(let u=0;u<L;u+=6){const p=seaP(s,u+r()*4,seaC(u)-3-r()*8);g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(p[0],p[1],1+r()*1.5,0,7);g.fill()}
  g.setLineDash([4,3]);g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1.2;seaLine(g,30);g.stroke();g.setLineDash([]);
  // Dünengras, Felsen, Muscheln, Seesterne am Strand
  for(let u=6;u<L;u+=10+r()*13){const p=seaP(s,u,seaC(u)+34+r()*3),k=r()<.5?'#6f9a4a':'#8fb45c';g.strokeStyle=k;g.lineWidth=1.3;const dx=s%2?(s===1?-1:1):0,dy=s%2?0:(s===0?1:-1);
    for(let j=-2;j<=2;j++){g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[0]-dx*6+j*2*(dy?1:0)+j*2*(dx?0:0),p[1]-dy*6+j*2*(dx?1:0),p[0]-dx*12+j*4.5*(dy?1:0),p[1]-dy*12+j*4.5*(dx?1:0));g.stroke()}}
  for(let i=0;i<Math.max(3,Math.round(L/260));i++){const u=r()*L,p=seaP(s,u,seaC(u)+8+r()*12),q=7+r()*7;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.arc(p[0]+3,p[1]+3,q,0,7);g.fill();g.fillStyle='#8e8a82';g.beginPath();g.arc(p[0],p[1],q,0,7);g.fill();g.fillStyle='#a8a49a';g.beginPath();g.arc(p[0]-q*.2,p[1]-q*.25,q*.6,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.setLineDash([2,2]);g.beginPath();g.arc(p[0],p[1],q-1.5,0,7);g.stroke();g.setLineDash([])}
  for(let i=0;i<Math.round(L/70);i++){const u=r()*L,p=seaP(s,u,seaC(u)+6+r()*22),t=r();
    if(t<.55){g.fillStyle='#f0e3d0';g.beginPath();g.arc(p[0],p[1],3.2,0,7);g.fill();g.strokeStyle='#c9a98a';g.lineWidth=.8;g.stroke()}
    else if(t<.8){g.fillStyle='#e07a3a';for(let k=0;k<5;k++){const a=k*1.2566;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+Math.cos(a-.3)*3,p[1]+Math.sin(a-.3)*3);g.lineTo(p[0]+Math.cos(a)*7,p[1]+Math.sin(a)*7);g.lineTo(p[0]+Math.cos(a+.3)*3,p[1]+Math.sin(a+.3)*3);g.fill()}}
    else{g.strokeStyle='#8a6a48';g.lineWidth=4;g.beginPath();g.moveTo(p[0]-14,p[1]);g.lineTo(p[0]+14,p[1]+3);g.stroke();g.strokeStyle='#a8825a';g.lineWidth=1.6;g.stroke()}}
  if(S.lh){const l=S.lh;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.arc(l.x+3,l.y+3,24,0,7);g.fill();g.fillStyle='#8e8a82';g.beginPath();g.arc(l.x,l.y,24,0,7);g.fill();g.fillStyle='#a8a49a';g.beginPath();g.arc(l.x-5,l.y-5,16,0,7);g.fill();
    g.strokeStyle='rgba(255,255,255,.35)';g.setLineDash([3,3]);g.lineWidth=1.2;g.beginPath();g.arc(l.x,l.y,22,0,7);g.stroke();g.setLineDash([]);
    g.fillStyle='#f2efe6';g.beginPath();g.arc(l.x,l.y,13,0,7);g.fill();g.fillStyle='#c8553d';g.beginPath();g.arc(l.x,l.y,13,0,Math.PI);g.fill();g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=1;g.beginPath();g.arc(l.x,l.y,13,0,7);g.stroke();
    g.fillStyle='#d9b74a';g.beginPath();g.arc(l.x,l.y,6,0,7);g.fill();g.fillStyle='#fff6c8';g.beginPath();g.arc(l.x,l.y,3,0,7);g.fill()}
  seaFan(g);g.restore()}
/* Bewegung: Wellenlinien wandern, Schaum pulsiert (pro Frame, Weltkoordinaten) */
function seaAnim(ctx,t){if(!G.sea)return;const S=G.sea;ctx.save();ctx.lineCap='round';
  for(let k=0;k<4;k++){ctx.strokeStyle='rgba(255,255,255,'+(.22+.1*Math.sin(t*.8+k)).toFixed(2)+')';ctx.lineWidth=1.6;ctx.setLineDash([9,18]);ctx.lineDashOffset=-t*(10+k*3)*(k%2?1:-1);seaLine(ctx,-46-k*46,6,k*2.3);ctx.stroke()}
  ctx.setLineDash([]);const b=(Math.sin(t*1.1)+1)/2;ctx.strokeStyle='rgba(255,255,255,'+(.25+.3*b).toFixed(2)+')';ctx.lineWidth=2.4;seaLine(ctx,-4+b*8,1.2,t*.2);ctx.stroke();ctx.restore()}

/* Flusswasser endet an der Küste (leicht ins Flachwasser), Sedimentfahne davor */
function seaClipOut(g,off){if(!G.sea)return;const p=seaPts(off);g.save();g.beginPath();g.rect(-300,-300,WW+600,HH+600);g.moveTo(p[0][0],p[0][1]);for(let k=1;k<p.length;k++)g.lineTo(p[k][0],p[k][1]);g.closePath();g.clip('evenodd')}
function seaFan(g){if(!G.sea||!river)return;const e=river[river.length-1];g.save();seaPath(g,0);g.clip();
  const gr=g.createRadialGradient(e[0],e[1],4,e[0],e[1],Math.max(90,river.w*1.6));gr.addColorStop(0,'rgba(190,220,205,.65)');gr.addColorStop(1,'rgba(190,220,205,0)');g.fillStyle=gr;g.fillRect(e[0]-200,e[1]-200,400,400);g.restore()}

/* ---- Leben an der Küste (pro Frame): Strandleben im Sommer, Möwen, Leuchtturm-Strahl bei Nacht ---- */
let SEAL={S:null};
function seaInfo(t){if(SEAL.T!==undefined&&t-SEAL.T<.4)return SEAL;let sm=0,w='klar',ws=0;try{sm=SEASON.get().w.sommer||0}catch(e){}try{const x=WEATHER.get();w=x.art;ws=x.staerke}catch(e){}
  const h=DAYC.h(),night=h>=21||h<5?1:h>=20?h-20:h<6?6-h:0;SEAL.T=t;SEAL.sm=sm;SEAL.wet=(w==='regen'||w==='schnee')&&ws>.15;SEAL.night=night;SEAL.h=h;return SEAL}
function seaDecor(){const S=G.sea;if(SEAL.S===S&&SEAL.items)return SEAL.items;SEAL.S=S;const r=mulberry(((G.seed||1)*15485863)|0),s=S.s,L=s%2?HH:WW,e=river[river.length-1],um=s%2?e[1]:e[0],items=[],cols=['#c8553d','#4f9c8f','#4f7fb8','#d9b74a','#8a6a48'];
  const okU=u=>Math.abs(u-um)>110&&(!S.lh||Math.abs(u-(s%2?S.lh.y:S.lh.x))>90);
  for(let k=0;k<Math.max(2,Math.round(L/360));k++)for(let tr=0;tr<20;tr++){const u=L*(.08+.84*r());if(!okU(u)||items.some(o=>o.k==='beach'&&Math.abs(o.u-u)<150))continue;
    items.push({k:'beach',u,c:cols[(r()*5)|0],c2:cols[(r()*5)|0],castle:r()<.5,ph:r()*6,n:1+((r()*2)|0)});break}
  for(let k=0;k<Math.round(L/300);k++){const u=r()*L;if(okU(u))items.push({k:'gull',u,ph:r()*6})}
  for(let k=0;k<3;k++)items.push({k:'fly',u:r()*L,ph:r()*6,v:18+r()*14,d:40+r()*150});
  return SEAL.items=items}
const seaV=(x,y,r)=>x+r>cam.x&&x-r<cam.x+VW/cam.z&&y+r>cam.y&&y-r<cam.y+VH/cam.z;
function seaLife(ctx,t){if(!G.sea)return;const S=G.sea,s=S.s,I=seaInfo(t),L=s%2?HH:WW;
  // Leuchtturm: Licht und Strahl bei Nacht
  if(S.lh&&I.night>.02&&seaV(S.lh.x,S.lh.y,300)){const l=S.lh,a=t*.9,k=I.night;ctx.save();ctx.translate(l.x,l.y);
    let gr=ctx.createRadialGradient(0,0,2,0,0,46);gr.addColorStop(0,'rgba(255,240,170,'+(.6*k).toFixed(2)+')');gr.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,46,0,7);ctx.fill();
    ctx.rotate(a);gr=ctx.createLinearGradient(0,0,300,0);gr.addColorStop(0,'rgba(255,244,190,'+(.5*k).toFixed(2)+')');gr.addColorStop(1,'rgba(255,244,190,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(300,-34);ctx.lineTo(300,34);ctx.closePath();ctx.fill();ctx.restore()}
  const items=seaDecor(),day=I.night<.3&&I.h>7&&I.h<19.5,warm=I.sm>.55&&!I.wet&&day;
  if(!SEAL.chk||t-SEAL.chk>1.5){SEAL.chk=t;for(const o of items){if(o.k==='fly')continue;const p=seaP(s,o.u,seaC(o.u)+20);o.free=!blds.some(b=>hyp(b.x-p[0],b.y-p[1])<rad(b)+26)}}
  ctx.save();ctx.lineCap='round';
  for(const o of items){
    if(o.k==='beach'){if(!o.free||!warm)continue;const q=seaP(s,o.u,seaC(o.u)+18);if(!seaV(q[0],q[1],80))continue;
      const nx=s===1?-1:s===3?1:0,ny=s===0?1:s===2?-1:0,tx=ny,ty=nx; // nx,ny zeigt vom Meer landeinwärts... Meer liegt in Richtung -n
      const P=(a,b)=>[q[0]+tx*a+nx*b,q[1]+ty*a+ny*b]; // a entlang der Küste, b landeinwärts
      const [ux,uy]=P(0,2),[tx0,ty0]=P(-4,-8);
      ctx.fillStyle='rgba(0,0,0,.12)';ctx.beginPath();ctx.ellipse(ux+3,uy+3,19,13,0,0,7);ctx.fill();
      ctx.fillStyle=o.c2;ctx.save();ctx.translate(tx0,ty0);ctx.rotate(Math.atan2(ty,tx));ctx.fillRect(-13,-7,26,14);ctx.fillStyle='#f2efe6';for(let j=-9;j<11;j+=9)ctx.fillRect(j-2,-7,4,14);ctx.restore();
      for(let j=0;j<6;j++){ctx.fillStyle=j%2?'#f2efe6':o.c;ctx.beginPath();ctx.moveTo(ux,uy);ctx.arc(ux,uy,18,j*1.047,(j+1)*1.047);ctx.fill()}ctx.fillStyle='#8a6a48';ctx.beginPath();ctx.arc(ux,uy,2,0,7);ctx.fill();
      const [px,py]=P(16,-6);ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(px+2,py+2,5,3.6,0,0,7);ctx.fill();ctx.fillStyle=o.c;ctx.beginPath();ctx.arc(px,py,4.2,0,7);ctx.fill();ctx.fillStyle='#e6b48a';ctx.beginPath();ctx.arc(px,py-1,2.6,0,7);ctx.fill();
      if(o.castle){const [cx,cy]=P(-24,-12);ctx.fillStyle='#e0cc98';ctx.beginPath();ctx.arc(cx,cy,7,0,7);ctx.fill();ctx.fillStyle='#ccb67e';ctx.beginPath();ctx.arc(cx,cy,3.5,0,7);ctx.fill();ctx.fillStyle='#c8553d';ctx.fillRect(cx-1,cy-1,3,3)}
      // Badende in Ufernähe
      for(let j=0;j<o.n;j++){const a=Math.sin(t*.6+o.ph+j*2)*14+j*30-20,b=-16-j*9+Math.sin(t*1.3+j+o.ph)*2,[bx,by]=P(a+36,b);ctx.strokeStyle='rgba(255,255,255,.65)';ctx.lineWidth=1.4;const rr=8+Math.sin(t*2+j)*1.5;ctx.beginPath();ctx.ellipse(bx,by+3,rr,3.4,0,0,7);ctx.stroke();ctx.fillStyle=j?'#d98b3a':'#4f7fb8';ctx.beginPath();ctx.arc(bx,by,4.2,0,7);ctx.fill();ctx.fillStyle='#e6b48a';ctx.beginPath();ctx.arc(bx,by-1,2.6,0,7);ctx.fill()}}
    else if(o.k==='gull'){if(!o.free||I.night>.5)continue;const q=seaP(s,o.u,seaC(o.u)+14+Math.sin(o.ph)*8);if(!seaV(q[0],q[1],30))continue;const hd=Math.sin(t*.5+o.ph)>.7?.5:0;
      ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.ellipse(q[0]+2,q[1]+2,5,3.4,0,0,7);ctx.fill();ctx.fillStyle='#f2efe6';ctx.beginPath();ctx.ellipse(q[0],q[1],5,3.4,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(q[0]+4,q[1]-2+hd,2.2,0,7);ctx.fill();ctx.fillStyle='#e0a03a';ctx.fillRect(q[0]+6,q[1]-2.6+hd,2.4,1.3);ctx.fillStyle='#8e8a82';ctx.fillRect(q[0]-4,q[1]-2,6,2)}
    else if(o.k==='fly'){if(I.night>.5||I.wet)continue;const u=((o.u+t*o.v)%(L+160))-80,d=seaC(u)-o.d+Math.sin(t*.35+o.ph)*26,q=seaP(s,u,d);if(!seaV(q[0],q[1],30))continue;const f=Math.sin(t*7+o.ph)*4;
      ctx.fillStyle='rgba(0,0,0,.1)';ctx.beginPath();ctx.ellipse(q[0]+8,q[1]+18,6,2.2,0,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(q[0]-9,q[1]+f*.4);ctx.quadraticCurveTo(q[0]-4,q[1]-f,q[0],q[1]);ctx.quadraticCurveTo(q[0]+4,q[1]-f,q[0]+9,q[1]+f*.4);ctx.stroke()}}
  ctx.restore()}
