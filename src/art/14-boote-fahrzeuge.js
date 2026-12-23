// ---------- Boote v2 ----------
// Kielwasser/Bugwelle: o.wake (Standard an, false = liegt still), o.t animiert Wellen und Flagge.
function wakeFx(g,bow,stern,hw,t,k=1){g.save();g.lineCap='round';
  for(let i=0;i<3;i++){const f=((t*.8+i/3)%1),al=(1-f)*.7*k;g.strokeStyle=`rgba(255,255,255,${al.toFixed(3)})`;g.lineWidth=1.1-f*.5;const d=f*14;
    for(const s of[-1,1]){g.beginPath();g.moveTo(bow-2-d*.9,s*(hw*.8+d*.35));g.quadraticCurveTo(bow-6-d,s*(hw+d*.5),bow-10-d*1.4,s*(hw+1.5+d*.6));g.stroke()}}
  for(let i=0;i<6;i++){const f=((t*1.3+i/6)%1),x=stern-1-f*12,al=(1-f)*(1-f)*.45*k;g.fillStyle=`rgba(255,255,255,${al.toFixed(3)})`;const w=hw*.45+f*hw*.5;
    g.beginPath();g.ellipse(x,Math.sin(i*2.3+t*3)*.8,1.2+f*1.5,w,0,0,7);g.fill()}
  g.restore()}
function fender(g,x,y){circ(g,x,y,.95,'#2b2b2b');circ(g,x,y,.45,'#55595e')}
function rope(g,x,y,r=1.4){g.strokeStyle='#d8c08a';g.lineWidth=.45;g.beginPath();for(let k=0;k<2.6*6.283;k+=.3){const rr=r*k/(2.6*6.283);g.lineTo(x+Math.cos(k)*rr,y+Math.sin(k)*rr)}g.stroke()}
function flag(g,x,y,t,col='#d8302a',a=0,len=3.4){g.strokeStyle='#5a4a3a';g.lineWidth=.4;g.beginPath();g.moveTo(x,y);g.lineTo(x-.2,y);g.stroke();circ(g,x,y,.45,'#d9d4c8');
  g.fillStyle=col;g.beginPath();g.moveTo(x,y-.9);for(let i=0;i<=6;i++){const u=i/6;g.lineTo(x-u*len,y-.9+Math.sin(t*6-u*3)*.35*u)}for(let i=6;i>=0;i--){const u=i/6;g.lineTo(x-u*len,y+.9+Math.sin(t*6-u*3)*.35*u)}g.closePath();g.fill();
  if(col==='#d8302a'){g.fillStyle='#ffffff';g.fillRect(x-len*.62,y-.18,len*.36,.36);g.fillRect(x-len*.47,y-.55,.36*1,1.1)}}
function boatCargo(g,kind,n,x0,y0,w,h,a){if(n<=0)return;
  if(kind==='wood'||kind==='logs'){for(let i=0;i<Math.min(n,4);i++){const yy=y0+.5+i*(h-1)/4;g.fillStyle=PAL.shadow;g.fillRect(x0+.6,yy+.9,w-1,2);g.fillStyle=i%2?'#8a5a32':'#9a6a3e';rr(g,x0,yy,w-1,2,1);g.fill();g.fillStyle='#e0c08a';g.beginPath();g.ellipse(x0+w-1,yy+1,.7,1,0,0,7);g.fill()}
    g.fillStyle='#3a3f44';g.fillRect(x0+w*.3,y0,.5,h);g.fillRect(x0+w*.7,y0,.5,h)}
  else if(kind==='food'){const cs=['#e9dcb8','#dccb9c','#e9dcb8','#cfbf90'];for(let i=0;i<Math.min(n*2,8);i++){const sx=x0+.4+(i%4)*(w/4),sy=y0+.4+((i/4)|0)*(h/2);g.fillStyle=PAL.shadow;rr(g,sx+.5,sy+.6,w/4-.6,h/2-.6,1.2);g.fill();g.fillStyle=cs[i%4];rr(g,sx,sy,w/4-.6,h/2-.6,1.2);g.fill();g.fillStyle='#b99a48';g.fillRect(sx+w/8-.8,sy+.2,1,.7)}}
  else if(kind==='stone')for(let i=0;i<Math.min(n*2,6);i++)box(g,x0+.4+(i%3)*(w/3),y0+.4+((i/3)|0)*(h/2),w/3-.8,h/2-.8,i%2?'#b7bcc0':'#a3a9ae',a,.8);
  else if(kind==='goods'){const cs=['#c8553d','#3d74c8','#e8c240','#4f9c8f'];for(let i=0;i<Math.min(n*2,6);i++)box(g,x0+.4+(i%3)*(w/3),y0+.4+((i/3)|0)*(h/2),w/3-.8,h/2-.8,cs[i%4],a,.8)}
  else{for(let i=0;i<Math.min(n,4);i++){const cx=x0+(i%2)*(w/2),cy=y0+((i/2)|0)*(h/2);box(g,cx+.3,cy+.3,w/2-.8,h/2-.8,['#c89a5c','#b5854a','#d4a866','#c0905a'][i],a,1);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=.35;g.strokeRect(cx+.6,cy+.6,w/2-1.4,h/2-1.4);g.beginPath();g.moveTo(cx+.6,cy+.6);g.lineTo(cx+w/2-.8,cy+h/2-.8);g.stroke()}}}
function boatV2(g,o,a){const t=o.t||0,hull=o.col||'#2f6f8f',ld=o.load??2,moving=o.wake!==false;
  // Schatten im Wasser
  g.fillStyle='rgba(20,40,60,.32)';const[sx,sy]=sv(a,2.4);g.beginPath();g.moveTo(-14+sx,-6.6+sy);g.lineTo(4+sx,-6.6+sy);g.quadraticCurveTo(14+sx,0+sy,4+sx,6.6+sy);g.lineTo(-14+sx,6.6+sy);g.closePath();g.fill();
  if(moving)wakeFx(g,11,-14,6.5,t,1);
  const hp=()=>{g.beginPath();g.moveTo(-14,-6.6);g.lineTo(4,-6.6);g.quadraticCurveTo(13.5,-4,12.5,0);g.quadraticCurveTo(13.5,4,4,6.6);g.lineTo(-14,6.6);g.quadraticCurveTo(-15,0,-14,-6.6);g.closePath()};
  // Rumpf (Bordwand), Scheuerleiste
  g.fillStyle=mixC(hull,'#000000',.3);hp();g.fill();g.save();g.translate(0,0);g.scale(.96,.9);g.fillStyle=hull;hp();g.fill();g.restore();
  g.fillStyle=lit(hull,0,-1,a,1.3);g.fillRect(-13.5,-6.3,17,.8);
  // Deck mit Planken
  g.save();g.scale(.84,.74);g.fillStyle='#c79a62';hp();g.fill();g.clip();g.fillStyle='rgba(90,60,30,.22)';for(let y=-7;y<7;y+=1.4)g.fillRect(-16,y,30,.25);g.fillStyle='rgba(90,60,30,.15)';for(let x=-14;x<14;x+=5.5)for(let y=-7;y<7;y+=2.8)g.fillRect(x+(y*3%5),y,.25,1.4);g.restore();
  // Reling (Punkte) und Poller
  g.fillStyle='#e8e4da';for(let x=-12.5;x<5;x+=2){circ(g,x,-5.6,.3,'#e8e4da');circ(g,x,5.6,.3,'#e8e4da')}
  g.strokeStyle='rgba(232,228,218,.8)';g.lineWidth=.3;g.beginPath();g.moveTo(-12.5,-5.6);g.lineTo(4.5,-5.6);g.quadraticCurveTo(11,-3.2,11,0);g.quadraticCurveTo(11,3.2,4.5,5.6);g.lineTo(-12.5,5.6);g.stroke();
  for(const[x,y] of[[9.2,-1.6],[9.2,1.6],[-12.6,-4],[-12.6,4]]){circ(g,x,y,.5,'#3a3f44')}
  // Fender an der Bordwand
  for(const x of[-9,-3,3])for(const s of[-1,1])fender(g,x,s*6.9);
  // Bug: Tauwerk und Anker
  rope(g,8,1.8,1.2);g.strokeStyle='#4a4f54';g.lineWidth=.5;g.beginPath();g.moveTo(9.5,-2.4);g.lineTo(9.5,-.6);g.moveTo(8.8,-1);g.lineTo(10.2,-1);g.stroke();
  // Ladung mittschiffs
  boatCargo(g,o.cargo||'crate',ld,-5.5,-4.4,12,8.8,a);
  // Steuerhaus achtern: Dach, Fenster nach vorn, Kamin
  const cx=-12.6,cw=6.4;shadowRect(g,cx,-3.8,cw,7.6,a,1.8,1);g.fillStyle='#efeae0';rr(g,cx,-3.8,cw,7.6,1);g.fill();
  g.fillStyle='#2a3640';g.fillRect(cx+cw-1.1,-3.1,.9,6.2);g.fillStyle='rgba(160,210,240,.55)';g.fillRect(cx+cw-1,-2.9,.5,2.4);g.fillRect(cx+cw-1,.5,.5,2.4);
  g.fillStyle=mixC(hull,'#000000',.1);rr(g,cx+.4,-3.4,cw-1.9,6.8,.8);g.fill();g.fillStyle=lit(mixC(hull,'#000000',.1),0,-1,a,1.25);g.fillRect(cx+.6,-3.2,cw-2.3,1.6);
  circ(g,cx+1.4,1.8,.75,'#3a3f44');circ(g,cx+1.4,1.8,.4,'#1f2428');if(moving){g.save();g.translate(cx+1,1.8);g.scale(.45,.45);g.globalAlpha=.55;smoke(g,(t*.35)%1);g.restore()}
  // Rettungsring und Flagge am Heck
  g.strokeStyle='#e8502e';g.lineWidth=.55;g.beginPath();g.arc(cx+3.8,-2.2,.75,0,7);g.stroke();g.strokeStyle='#ffffff';g.setLineDash([.5,.6]);g.beginPath();g.arc(cx+3.8,-2.2,.75,0,7);g.stroke();g.setLineDash([]);
  flag(g,-14,0,t,o.flag||'#d8302a',a,3)}
function freighterV2(g,o,a){const t=o.t||0,c=o.col||'#2f5d8a',L=31,ld=o.load??8,moving=o.wake!==false;
  const[sx,sy]=sv(a,3);const hp=(k=1)=>{g.beginPath();g.moveTo(-L,-8*k);g.lineTo(L-12,-8*k);g.quadraticCurveTo(L+2,-6*k,L+2,0);g.quadraticCurveTo(L+2,6*k,L-12,8*k);g.lineTo(-L,8*k);g.quadraticCurveTo(-L-1.2,0,-L,-8*k);g.closePath()};
  g.save();g.translate(sx,sy);g.fillStyle='rgba(20,40,60,.32)';hp();g.fill();g.restore();
  if(moving)wakeFx(g,L+1,-L,8,t,1.2);
  // Rumpf mit rotem Unterwasserstreifen (sichtbar als Rand) und weisser Linie
  g.fillStyle='#a8382c';hp();g.fill();g.save();g.scale(.985,.9);g.fillStyle=c;hp();g.fill();g.restore();
  g.fillStyle=lit(c,0,-1,a,1.4);g.fillRect(-L+1,-7.2,L*2-14,.9);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(-L+1,-6.15,L*2-14,.3);g.fillRect(-L+1,5.85,L*2-14,.3);
  // Deck
  g.save();g.scale(.95,.76);g.fillStyle='#8a867e';hp();g.fill();g.clip();g.fillStyle='rgba(0,0,0,.08)';for(let x=-L;x<L;x+=3)g.fillRect(x,-9,.25,18);g.restore();
  // Reling
  g.fillStyle='#e8e4da';for(let x=-L+2;x<L-10;x+=1.6){g.fillRect(x,-6.25,.25,.25);g.fillRect(x,6,.25,.25)}
  // Bug: Ankerwinden, Ketten, Mast mit Licht
  for(const s of[-1,1]){circ(g,L-8,s*2.2,1,'#3a3f44');circ(g,L-8,s*2.2,.5,'#6a7076');g.strokeStyle='#55595e';g.lineWidth=.4;g.setLineDash([.4,.3]);g.beginPath();g.moveTo(L-8,s*2.2);g.lineTo(L-2.5,s*4.6);g.stroke();g.setLineDash([])}
  box(g,L-5,-.8,1.6,1.6,'#e8e4da',a,2.5);circ(g,L-4.2,0,.45,Math.floor(t*1.5)%2?'#ffffff':'#ffd98a');
  // Ladung: Container in 5x2 Reihen oder Lukendeckel
  const cs=['#c8553d','#3d74c8','#4f9c8f','#e0a63a','#8a6aa8','#6d7d8a'];let n=0;
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){const x=-L+14+i*8.4,y=-5.9+j*6.1;if(n++<ld)container(g,x,y,7.6,5.6,cs[(i*3+j*5)%6],a,1.5);else{g.fillStyle='#6a6e72';g.fillRect(x+.2,y+.2,7.2,5.2);g.fillStyle='rgba(255,255,255,.12)';for(let k=1;k<4;k++)g.fillRect(x+.2+k*1.8,y+.2,.25,5.2)}}
  // Brücke achtern: Aufbau mit Fensterband, Brückennocken, Kamin, Rettungsboot
  const bx=-L+2;box(g,bx,-5.6,10.4,11.2,'#f1ece2',a,5);g.fillStyle=lit('#f1ece2',0,-1,a,1.2);g.fillRect(bx+.4,-5.2,9.6,2.2);
  g.fillStyle='#2a3640';g.fillRect(bx+9.2,-5.2,1,10.4);g.fillStyle='rgba(160,210,240,.6)';for(let y=-4.8;y<4.6;y+=1.6)g.fillRect(bx+9.3,y,.6,1.1);
  for(const s of[-1,1]){g.fillStyle='#e6e1d6';g.fillRect(bx+7.6,s*5.6-(s<0?1.6:0),2.4,1.6)}
  box(g,bx+2,-2.2,3.6,4.4,'#c8553d',a,4.5);g.fillStyle='#1d2226';rr(g,bx+2.6,-1.4,2.4,2.8,.6);g.fill();g.fillStyle='#ffffff';g.fillRect(bx+2,-.35,3.6,.7);
  if(moving){g.save();g.translate(bx+3.8,0);g.scale(.7,.7);g.globalAlpha=.7;smoke(g,(t*.3)%1);g.restore()}
  for(const s of[-1,1]){g.fillStyle='#f08a2a';rr(g,bx+1.2,s*7.2-(s<0?1.4:0),5,1.4,.7);g.fill();g.fillStyle='#ffffff';g.fillRect(bx+1.6,s*7.2-(s<0?.95:-.45),4.2,.5)}
  flag(g,-L-.5,0,t,o.flag||'#d8302a',a,3.4);
  g.fillStyle='#ffffff';g.font='bold 2.4px sans-serif';g.save();g.translate(L-10,0);g.restore()}
// ---------- Fahrzeuge ----------
function body(g,x,y,w,h,r,c,a){g.fillStyle=c;rr(g,x,y,w,h,r);g.fill();
  g.fillStyle=lit(c,0,-1,a,1.2);rr(g,x+.6,y+.6,w-1.2,h*.38,r*.6);g.fill()}
function vehicle(g,t,o={}){const a=o.a||0,col=o.col||PAL.car[0];g.save();
  const sh=(x,y,w,h,r=2)=>shadowRect(g,x,y,w,h,a,2,r);
  if(vehicleVar(g,t,o,a,sh)){}
  else if(t==='car'){sh(-6,-3.5,12,7,2.5);body(g,-6,-3.5,12,7,2.5,col,a);
    g.fillStyle=PAL.dark;g.fillRect(1.4,-2.6,2.4,5.2);g.fillRect(-4.6,-2.6,1.6,5.2);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(-2.6,-2.6,3.6,5.2);
    g.fillStyle='#fff6c8';g.fillRect(5.2,-3,1,1.4);g.fillRect(5.2,1.6,1,1.4)}
  else if(t==='van'){sh(-7,-3.8,14,7.6,1.8);body(g,-7,-3.8,14,7.6,1.8,o.col||'#efeae0',a);
    g.fillStyle=PAL.dark;g.fillRect(3.6,-3,2.4,6);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(-6,-.4,9,.8)}
  else if(t==='truck'){sh(-9,-4,18,8,1.5);
    if(o.cargo){g.fillStyle='#5a5f64';rr(g,-9,-4,12.4,8,1);g.fill();g.fillStyle='#3f4448';g.fillRect(-9,-4,12.4,.8);g.fillRect(-9,3.2,12.4,.8);
      if(o.cargo==='logs'){g.fillStyle='#3f4448';for(const k of[-7,-1.5])g.fillRect(k,-4.6,.9,9.2)}cargo(g,o.cargo,-8.6,-3.4,11.6,6.8,o.load??3,a)}
    else{g.fillStyle='#d9d6cf';rr(g,-9,-4,12,8,1);g.fill();g.fillStyle=lit('#d9d6cf',0,-1,a);g.fillRect(-8.5,-3.5,11,3);
    g.fillStyle='rgba(0,0,0,.15)';for(let k=-7;k<2;k+=3)g.fillRect(k,-4,.8,8)}body(g,3.6,-4,5.4,8,1.5,col,a);g.fillStyle=PAL.dark;g.fillRect(6.6,-3.2,1.6,6.4)}
  else if(t==='tractor'){if(o.trailer!==false){g.save();g.translate(-7.5,0);trailer(g,'cart',{...o});g.restore()}
    sh(-6,-4,14,8,1);g.fillStyle='#333';g.fillRect(-7.5,-.6,2,1.2);
    g.fillStyle='#2b2b2b';g.fillRect(-6,-5.4,5,2.2);g.fillRect(-6,3.2,5,2.2);g.fillRect(3,-4.6,3,1.4);g.fillRect(3,3.2,3,1.4);
    body(g,-4.5,-3.4,11.5,6.8,1.4,o.col||PAL.tractor,a);g.fillStyle=PAL.dark;g.fillRect(-4.5,-2.8,4.6,5.6);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-3.8,-2.1,3.2,4.2);g.fillStyle='#555';g.fillRect(4,-.8,1.5,1.6)}
  else if(t==='tug'){sh(-3,-2.4,6,4.8,1);body(g,-3,-2.4,6,4.8,1,o.col||'#e0a63a',a);g.fillStyle=PAL.dark;g.fillRect(-1.4,-1.6,2.2,3.2);
    if(o.carts){for(let i=0;i<o.carts;i++){g.save();g.translate(-3.8-i*8,0);bagCart(g,{a,seed:i+3});g.restore()}}}
  else if(t==='fueltruck'){sh(-10,-3.8,20,7.6,1.5);g.fillStyle='#e7e4dc';rr(g,-10,-3.6,14,7.2,3.4);g.fill();for(let i=0;i<5;i++){g.fillStyle=lit('#e7e4dc',0,(i-2)/2,a,1.3);g.fillRect(-9.4,-3.4+i*1.36,12.8,1.4)}
    g.fillStyle='#d8453a';g.fillRect(-10,-.5,14,1);body(g,4.6,-3.6,5.4,7.2,1.2,o.col||'#3f4a55',a);g.fillStyle=PAL.dark;g.fillRect(7.6,-2.8,1.6,5.6)}
  else if(t==='pushback'){sh(-5,-3.4,10,6.8,1);body(g,-5,-3.4,10,6.8,1.2,'#e8c240',a);g.fillStyle='#2b2b2b';g.fillRect(-2,-2.4,4,4.8);g.fillStyle='#3f4448';g.fillRect(5,-.7,3,1.4)}
  else if(t==='followme'){sh(-6,-3.5,12,7,2.5);body(g,-6,-3.5,12,7,2.5,'#e8c240',a);for(let k=-5;k<5;k+=2){g.fillStyle=(k+5)/2%2?'#2b2b2b':'#e8c240';g.fillRect(k,-.9,2,1.8)}g.fillStyle=PAL.dark;g.fillRect(1.4,-2.6,2.4,5.2);circ(g,-1,0,.9,'#ff9a3a')}
  else if(t==='fire'||t==='ambulance'||t==='police')emergency(g,t,o,a,sh);
  else if(t==='tow'){// Abschleppwagen 18x8: Fahrerhaus vorn, Kranarm mit Haken hinten. o.carry = Farbe des angehängten Autos (hinten, vorne angehoben)
    if(o.carry){g.save();g.translate(-14.5,0);const cs=(x,y,w,h,r)=>shadowRect(g,x,y,w,h,a,3,r);cs(-6,-3.5,12,7,2.5);body(g,-6,-3.5,12,7,2.5,o.carry,a);g.fillStyle=PAL.dark;g.fillRect(1.4,-2.6,2.4,5.2);g.fillRect(-4.6,-2.6,1.6,5.2);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(-2.6,-2.6,3.6,5.2);g.restore()}
    sh(-9,-3.9,18,7.8,1.5);g.fillStyle='#3a3f44';rr(g,-9,-3.6,12.6,7.2,1);g.fill();g.fillStyle='#565b60';g.fillRect(-8.4,-3,11.4,6);
    checks(g,-9,3.6,-3.9,.8,'#f2b632','#2b2b2b',1.4);checks(g,-9,3.6,3.1,.8,'#2b2b2b','#f2b632',1.4);
    // Kranarm: Säule, Ausleger nach hinten, Seil und Haken
    box(g,-1.6,-1.6,3.2,3.2,'#f2b632',a,1.2);g.fillStyle='#e0a020';g.fillRect(-9.8,-.9,9,1.8);g.fillStyle=lit('#f2b632',0,-1,a,1.4);g.fillRect(-9.8,-.9,9,.6);
    g.strokeStyle='#2b2b2b';g.lineWidth=.45;g.beginPath();g.moveTo(-9.6,0);g.lineTo(-10.6,0);g.stroke();g.strokeStyle='#cfd3d6';g.lineWidth=.7;g.beginPath();g.arc(-11.1,0,.7,-.5*Math.PI,.9*Math.PI);g.stroke();
    body(g,3.6,-3.9,5.4,7.8,1.6,o.col||'#f2b632',a);g.fillStyle=PAL.dark;g.fillRect(6.4,-3.1,1.6,6.2);g.fillStyle='#fff6c8';g.fillRect(8.4,-3.4,.6,1.3);g.fillRect(8.4,2.1,.6,1.3);
    const on=o.siren===false?-1:Math.floor((o.t||0)*5)%2;g.fillStyle='#22272c';rr(g,4.2,-3,1.2,6,.5);g.fill();circ(g,4.8,-2.2,.6,on===0?'#ffb02e':'#8a5a10');circ(g,4.8,2.2,.6,on===1?'#ffb02e':'#8a5a10');
    if(on>=0){g.save();g.globalCompositeOperation='lighter';blob(g,4.8,on?2.2:-2.2,3.2,'#ffb02e','f',.5);g.restore()}}
  else if(t==='bike'){// Velo 6x2.4 mit Fahrer:in (von oben), o.col = Oberteil, o.t tritt in die Pedale, o.basket Korb vorn
    const ph=Math.sin((o.t||0)*9)*.9;g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-2.6,-.2,6.4,1.4);
    g.strokeStyle='#2b2b2b';g.lineWidth=.8;g.lineCap='round';g.beginPath();g.moveTo(-3,0);g.lineTo(-1.2,0);g.moveTo(1.6,0);g.lineTo(3.2,0);g.stroke();
    g.strokeStyle=o.frame||'#3d74c8';g.lineWidth=.55;g.beginPath();g.moveTo(-2,0);g.lineTo(2.2,0);g.stroke();g.strokeStyle='#4a4f54';g.beginPath();g.moveTo(2,-1.1);g.lineTo(2,1.1);g.stroke();
    if(o.basket){g.fillStyle='#b08850';g.fillRect(2.6,-.8,1.3,1.6)}
    g.fillStyle='#3a3f44';g.fillRect(-.2+ph,-.95,1.3,.5);g.fillRect(-.2-ph,.45,1.3,.5);
    g.fillStyle=o.col||'#c8553d';rr(g,-1.4,-1.2,2,2.4,1);g.fill();g.fillStyle=lit(o.col||'#c8553d',0,-1,a,1.2);g.fillRect(-1.2,-1.1,1.6,.7);
    g.strokeStyle=o.col||'#c8553d';g.lineWidth=.55;g.beginPath();g.moveTo(.2,-1);g.lineTo(1.9,-1);g.moveTo(.2,1);g.lineTo(1.9,1);g.stroke();
    circ(g,-.2,0,.85,o.helmet||'#e8c240');g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-.9,-.12,1.3,.24)}
  else if(t==='bus'){sh(-12,-4.5,24,9,2);body(g,-12,-4.5,24,9,2,o.col||'#e0a63a',a);
    g.fillStyle='rgba(255,255,255,.88)';g.fillRect(-10,-1,19,2);g.fillStyle=PAL.dark;g.fillRect(9.5,-3.6,2,7.2);
    box(g,-6,-2.6,5,5.2,lighten(o.col||'#e0a63a',.2),a,.6);g.fillStyle='#fff6c8';g.fillRect(11.4,-4,.8,1.6);g.fillRect(11.4,2.4,.8,1.6)}
  else if(t==='loco'){sh(-13,-6,26,12,2);body(g,-13,-6,26,12,2,o.col||PAL.loco,a);
    g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-9,-4,14,8);g.fillStyle=lighten(o.col||PAL.loco,.15);g.fillRect(-8,-3,4,6);g.fillRect(-2,-3,4,6);
    g.fillStyle=PAL.dark;g.fillRect(7,-4.5,4,9);g.fillStyle='#e8c240';g.fillRect(-13,-6,26,1.2);g.fillStyle='#fff6c8';g.fillRect(12.2,-4,.8,2);g.fillRect(12.2,2,.8,2)}
  else if(t==='wagon'&&o.cargo==='tank'){const c=o.col||'#3f4448';sh(-13,-5.5,26,11,1.5);g.fillStyle='#2a2e32';g.fillRect(-13,-4,26,8);
    g.fillStyle=c;rr(g,-12.5,-5,25,10,5);g.fill();g.fillStyle=lighten(c,.25);rr(g,-11.5,-4,23,3,1.5);g.fill();g.fillStyle=darken(c,.25);g.fillRect(-11,2.6,22,1.6);
    circ(g,0,0,2.2,darken(c,.15));circ(g,-.5,-.5,1.1,lighten(c,.2));g.fillStyle='#e8c240';g.fillRect(-9,-.6,4,1.2)}
  else if(t==='wagon'&&(o.cargo==='container'||o.cargo==='logs'||o.cargo==='planks')){sh(-13,-5,26,10,1.2);g.fillStyle='#4a4f55';g.fillRect(-13,-5,26,10);g.fillStyle='#5d636a';g.fillRect(-13,-5,26,1);
    const ld=o.load??2;
    if(o.cargo==='container'){const cs=['#c8553d','#3d74c8','#4f9c8f','#e0a63a','#8a6aa8'];if(ld>=2){container(g,-12.5,-4.5,12,9,cs[(o.seed||0)%5],a,1.8);container(g,.5,-4.5,12,9,cs[((o.seed||0)+2)%5],a,1.8)}else if(ld>0)container(g,-12.5,-4.5,25,9,cs[(o.seed||0)%5],a,1.8)}
    else{for(const k of[-12,-4,4,11.5])box(g,k,-5.8,1.2,1.2,'#2a2e32',a,1),box(g,k,4.6,1.2,1.2,'#2a2e32',a,1);if(ld)cargo(g,o.cargo,-12,-4.4,24,8.8,o.cargo==='logs'?Math.min(3,ld*2):ld*2,a)}}
  else if(t==='wagon'){const c=o.col||PAL.wagon[0];sh(-13,-6,26,12,1.5);body(g,-13,-6,26,12,1.5,c,a);
    g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=.8;for(let k=-10;k<13;k+=4){g.beginPath();g.moveTo(k,-6);g.lineTo(k,6);g.stroke()}
    const ld=o.load??0;if(o.cargo&&ld)cargo(g,o.cargo,-12,-5,24,10,o.cargo==='logs'?ld*2:ld,a);else for(let i=0;i<ld;i++)crate(g,-11+i*6,-3,'#c89a5c',a)}
  else if(t==='freighter')freighterV2(g,o,a);
  else if(t==='boat')boatV2(g,o,a);
  if(o.wait&&t!=='boat'){const[L]={car:[6],van:[7],truck:[9],tractor:[7],loco:[13],wagon:[13],bus:[12],fire:[10],ambulance:[7.5],police:[7.5]}[t]||[6];g.fillStyle='#ff2a1a';
    const hw=t==='truck'||t==='tractor'?4:3.5;g.fillRect(-L-.8,-hw,1.6,1.8);g.fillRect(-L-.8,hw-1.8,1.6,1.8)}
  g.restore()}

// Anhänger: Ursprung = Kupplung (Deichselspitze), Anhänger liegt bei -x. kind 'cart' (Traktor-Anhänger)
function trailer(g,kind='cart',o={}){const a=o.a||0;g.save();
  if(kind==='big'){g.fillStyle='#333';g.fillRect(-3.4,-.6,3.4,1.2);shadowRect(g,-25,-5.5,21,11,a,2.2,1);g.fillStyle='#2b2b2b';for(const x of[-19.5,-14.5])g.fillRect(x,-6.4,3.4,1.2),g.fillRect(x,5.2,3.4,1.2);
    const c=o.col||'#c94a35';g.fillStyle=darken(c,.25);g.fillRect(-25,-5.5,21,11);g.fillStyle=c;g.fillRect(-24.4,-4.9,19.8,9.8);g.fillStyle=lit(c,0,-1,a,1.4);g.fillRect(-25,-5.5,21,1);g.fillStyle=lighten(c,.2);g.fillRect(-25,-5.5,1,11);
    const ld=o.load??3,kd=o.cargo||'grain';if(ld)cargo(g,kd,-23.8,-4.3,18.6,8.6,kd==='logs'?Math.ceil(ld*2):kd==='grain'?Math.min(9,ld*2+1):Math.min(8,ld*2),a);g.restore();return}g.fillStyle='#333';g.fillRect(-2.6,-.5,2.6,1);
  shadowRect(g,-14.5,-4.5,12,9,a,2,1);g.fillStyle='#2b2b2b';g.fillRect(-10.5,-5.3,3,1);g.fillRect(-10.5,4.3,3,1);
  g.fillStyle=PAL.wood;g.fillRect(-14.5,-4.5,12,9);g.fillStyle=PAL.wood2;g.fillRect(-14.5,-4.5,12,1);g.fillRect(-14.5,3.5,12,1);
  const ld=o.load??2,kd=o.cargo||'hay';if(ld)cargo(g,kd,-14,-4,11,8,kd==='logs'?Math.ceil(ld*1.5):kd==='grain'?Math.min(6,ld+2):ld,a);g.restore()}
// Kupplungsmasse: back = Kupplungspunkt hinten (x relativ zum Ursprung), front = vorne; len = Länge des Anhängers ab Kupplung, axle = Achse (x) für die Kurvenführung
const HITCH={bagcart:{len:8,axle:-4.8},tug:{back:-3.8,front:3},fueltruck:{front:10,back:-10},tractor:{back:-7.5,front:7},cart:{len:14.5,axle:-9},big:{len:25,axle:-15},loco:{front:13,back:-13.5},wagon:{front:13.5,back:-13.5,axle:0},truck:{front:9,back:-9.5},car:{front:6,back:-6}};
const hitch=t=>({...HITCH[t]});
// Feste: Wimpelgirlande zwischen zwei Punkten, Konfetti, Herz (t = Zeit)
function bunting(g,x1,y1,x2,y2,t=0){const n=Math.max(3,Math.hypot(x2-x1,y2-y1)/4|0),cs=['#c8553d','#3d74c8','#e8c240','#4f9c8f','#f4f1ea'];g.save();
  g.strokeStyle='rgba(60,60,60,.6)';g.lineWidth=.4;g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+3,x2,y2);g.stroke();
  for(let i=1;i<n;i++){const f=i/n,x=x1+(x2-x1)*f,y=y1+(y2-y1)*f+Math.sin(f*Math.PI)*2.2,w=Math.sin(t*4+i)*.5;g.fillStyle=cs[i%cs.length];g.beginPath();g.moveTo(x-1.2,y);g.lineTo(x+1.2,y);g.lineTo(x+w,y+2.6);g.closePath();g.fill()}g.restore()}
function confetti(g,t=0,n=24,R=14,seed=1){const r=rng(seed),cs=['#c8553d','#3d74c8','#e8c240','#4f9c8f','#8a6aa8','#f4f1ea'];for(let i=0;i<n;i++){const an=r()*6.28,sp=(.4+r()*.6)*R*Math.min(1,t*2),x=Math.cos(an)*sp,y=Math.sin(an)*sp+t*t*6;
  g.save();g.globalAlpha=Math.max(0,1-t);g.translate(x,y);g.rotate(t*8+i);g.fillStyle=cs[i%cs.length];g.fillRect(-.8,-.4,1.6,.8);g.restore()}}
function heart(g,t=0,col='#e0533d'){const s=.8+Math.sin(t*6)*.08;g.save();g.translate(0,-t*12);g.globalAlpha=Math.max(0,1-t);g.scale(s,s);g.fillStyle=col;g.beginPath();g.moveTo(0,2.2);
  g.bezierCurveTo(-3.4,-.2,-2.2,-3.2,0,-1.4);g.bezierCurveTo(2.2,-3.2,3.4,-.2,0,2.2);g.fill();g.restore()}
