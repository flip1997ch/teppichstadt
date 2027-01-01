/* ================= Meer: Küste an einem Kartenrand (G.sea, nur manche Karten) =================
   G.sea={s:Seite 0 oben/1 rechts/2 unten/3 links, b:Basistiefe, a1,a2,p1,p2}. Tiefe = Abstand vom Kartenrand. */
function genSea(){const s=ri(4),dim=s%2?WW:HH;return{s,b:Math.round(dim*rnd(.17,.23)),a1:Math.round(rnd(18,30)),a2:Math.round(rnd(6,11)),p1:rnd(0,6),p2:rnd(0,6)}}
function seaC(u){const S=G.sea;return S.b+Math.sin(u*.008+S.p1)*S.a1+Math.sin(u*.021+S.p2)*S.a2}
function seaD(x,y){const s=G.sea.s;return s===0?seaC(x)-y:s===1?seaC(y)-(WW-x):s===2?seaC(x)-(HH-y):seaC(y)-x} // >0 = im Meer
function seaP(s,u,d){return s===0?[u,d]:s===1?[WW-d,u]:s===2?[u,HH-d]:[d,u]}
function seaRiverEnds(){const S=G.sea,sd=S.s,s0=RNG()<.6?(sd+2)%4:(sd+1+2*ri(2))%4,t=rnd(.3,.7),u=t*(sd%2?HH:WW);
  return[edgePt(s0,rnd(.25,.75)),seaP(sd,u,seaC(u)+4)]}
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
  g.restore()}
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
  seaFan(g);g.restore()}
/* Bewegung: Wellenlinien wandern, Schaum pulsiert (pro Frame, Weltkoordinaten) */
function seaAnim(ctx,t){if(!G.sea)return;const S=G.sea;ctx.save();ctx.lineCap='round';
  for(let k=0;k<4;k++){ctx.strokeStyle='rgba(255,255,255,'+(.22+.1*Math.sin(t*.8+k)).toFixed(2)+')';ctx.lineWidth=1.6;ctx.setLineDash([9,18]);ctx.lineDashOffset=-t*(10+k*3)*(k%2?1:-1);seaLine(ctx,-46-k*46,6,k*2.3);ctx.stroke()}
  ctx.setLineDash([]);const b=(Math.sin(t*1.1)+1)/2;ctx.strokeStyle='rgba(255,255,255,'+(.25+.3*b).toFixed(2)+')';ctx.lineWidth=2.4;seaLine(ctx,-4+b*8,1.2,t*.2);ctx.stroke();ctx.restore()}

/* Flusswasser endet an der Küste (leicht ins Flachwasser), Sedimentfahne davor */
function seaClipOut(g,off){if(!G.sea)return;const p=seaPts(off);g.save();g.beginPath();g.rect(-300,-300,WW+600,HH+600);g.moveTo(p[0][0],p[0][1]);for(let k=1;k<p.length;k++)g.lineTo(p[k][0],p[k][1]);g.closePath();g.clip('evenodd')}
function seaFan(g){if(!G.sea||!river)return;const e=river[river.length-1];g.save();seaPath(g,0);g.clip();
  const gr=g.createRadialGradient(e[0],e[1],4,e[0],e[1],Math.max(90,river.w*1.6));gr.addColorStop(0,'rgba(190,220,205,.65)');gr.addColorStop(1,'rgba(190,220,205,0)');g.fillStyle=gr;g.fillRect(e[0]-200,e[1]-200,400,400);g.restore()}
