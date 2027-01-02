/* ================= Waschstrasse (Entwurf 1.1.2027) =================
   ART.wash(g,stufe,seed,a,{t,mode})  um Ursprung, Strassenseite unten (+y), Autos fahren in +x durch.
     Stufe 1 Handwaschplatz 48x36 · 2 Waschstrasse 92x46 · 3 Waschcenter 124x84 (zwei Strassen, Saugerplätze, Café)
   mode 'static' = Boden, Hallen, Dächer (einmal backen) · 'dyn' = Autos, Bürsten, Schaum, Leute · sonst beides.
   t = Sekunden. Keine Schrift, nur Symbole (Tropfen, Schaum). */
const WSZ={1:[48,36],2:[92,46],3:[124,84]};
const washSize=s=>WSZ[s]||WSZ[1];
const WC={teal:'#3f9aa8',blue:'#4f7fb8',green:'#3d8f58',orange:'#e07a3a',white:'#f2efe6',yellow:'#e8c240',red:'#c8553d',beton:'#b9b4a6',beton2:'#a9a496',hall:'#4a5058',belt:'#2f3338'};
const WDIM={car:[12,7],van:[14,7.6],truck:[18,8],bus:[24,8]};
const wRamp=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
function wPad(g,x,y,w,h,a,col=WC.beton,seam=true){shadowRect(g,x,y,w,h,a,2,3);g.fillStyle=col;rr(g,x,y,w,h,3);g.fill();
  g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=1;rr(g,x+.5,y+.5,w-1,h-1,3);g.stroke();if(seam)stitch(g,x+2.5,y+2.5,w-5,h-5,2,'rgba(255,250,235,.4)')}
function wDrop(g,x,y,s,col=WC.blue){g.fillStyle=col;g.beginPath();g.moveTo(x,y-s*1.3);g.bezierCurveTo(x+s*.9,y-s*.2,x+s*.9,y+s*.9,x,y+s*.9);g.bezierCurveTo(x-s*.9,y+s*.9,x-s*.9,y-s*.2,x,y-s*1.3);g.fill();
  g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(x-s*.3,y+s*.15,s*.22,0,7);g.fill()}
function wBubbles(g,x,y,n,sp,k=1,seed=1){const R=rng(seed);for(let i=0;i<n;i++){const bx=x+(R()-.5)*sp,by=y+(R()-.5)*sp*.6,r=.7+R()*1.5*k;g.fillStyle=`rgba(255,255,255,${.55+R()*.35})`;g.beginPath();g.arc(bx,by,r,0,7);g.fill();g.strokeStyle='rgba(120,170,200,.45)';g.lineWidth=.4;g.stroke()}}
function wPerson(g,x,y,ang,col,arm=0,skin='#e2b48c'){g.save();g.translate(x,y);g.rotate(ang);g.fillStyle=PAL.shadow;g.beginPath();g.ellipse(1,1,2.6,3.4,0,0,7);g.fill();
  g.strokeStyle=skin;g.lineWidth=1.1;g.lineCap='round';g.beginPath();g.moveTo(0,-2.2);g.lineTo(3.4+arm,-3.4+arm*.5);g.moveTo(0,2.2);g.lineTo(3.4-arm,3.4-arm*.5);g.stroke();
  g.fillStyle=col;g.beginPath();g.ellipse(0,0,1.9,3.3,0,0,7);g.fill();g.fillStyle='#5a3d28';g.beginPath();g.arc(.4,0,1.7,0,7);g.fill();g.restore()}
function wUmbrella(g,x,y,r,col,a){shadowCirc(g,x,y,r,a,2.2);g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='rgba(255,255,255,.75)';
  for(let i=0;i<8;i+=2){g.beginPath();g.moveTo(x,y);g.arc(x,y,r,i*Math.PI/4,(i+1)*Math.PI/4);g.closePath();g.fill()}g.fillStyle=darken(col,.3);g.beginPath();g.arc(x,y,1,0,7);g.fill()}

/* Auto mit Schmutz, Schaum, Glanz. dirt/foam/shine 0..1 */
function wCar(g,x,y,typ,col,a,dirt,foam,shine,seed,ang=0){const[w,h]=WDIM[typ]||WDIM.car;g.save();g.translate(x,y);g.rotate(ang);
  vehicle(g,typ,{col,a:a+ang});
  if(dirt>0){g.fillStyle=`rgba(112,84,52,${.42*dirt})`;rr(g,-w/2,-h/2,w,h,2);g.fill();g.fillStyle=`rgba(80,60,40,${.3*dirt})`;g.fillRect(-w/2,h/2-1.6,w,1.6)}
  if(foam>0){const R=rng(seed*7+3),n=Math.round(10+w*.8);for(let i=0;i<n;i++){g.fillStyle=`rgba(255,255,255,${(.5+R()*.4)*foam})`;g.beginPath();g.arc((R()-.5)*(w-1),(R()-.5)*(h-1),(.8+R()*1.4)*(.5+foam*.5),0,7);g.fill()}}
  if(shine>0){g.strokeStyle=`rgba(255,255,255,${.7*shine})`;g.lineWidth=.9;g.beginPath();g.moveTo(-w*.35,-h*.3);g.lineTo(-w*.05,-h*.3);g.stroke()}
  g.restore()}

/* Halle (Tunnel): Boden, Band, Dach in zwei Hälften mit Glasstreifen in der Mitte, Tor mit Streifen */
function wHallS(g,x0,cy,L,hw,roof,a,long){shadowRect(g,x0,cy-hw,L,2*hw,a,3.2,2);
  g.fillStyle=WC.hall;rr(g,x0,cy-hw,L,2*hw,2);g.fill();
  g.fillStyle=WC.belt;g.fillRect(x0,cy-4.4,L,8.8);g.fillStyle='rgba(255,255,255,.1)';for(let x=x0+2;x<x0+L;x+=3.2)g.fillRect(x,cy-4.4,1,8.8);
  g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x0,cy-4.4,L,.8);g.fillRect(x0,cy+3.6,L,.8);
  for(const s of[-1,1]){const y0=s<0?cy-hw:cy+5,hh=hw-5,c=lit(roof,0,s,a,1.1);
    g.fillStyle=c;rr(g,x0-1,y0,L+2,hh,1.5);g.fill();
    g.fillStyle=lit(roof,0,s,a,1.6);g.fillRect(x0-1,s<0?y0:y0+hh-1.4,L+2,1.4);   // Traufkante
    g.strokeStyle=darken(c,.2);g.lineWidth=.7;for(let x=x0+6;x<x0+L-3;x+=8){g.beginPath();g.moveTo(x,y0+.5);g.lineTo(x,y0+hh-.5);g.stroke()}
    stitch(g,x0+1.5,y0+1.5,L-3,hh-3,1.5,'rgba(255,250,235,.38)')}
  g.strokeStyle='rgba(230,240,245,.8)';g.lineWidth=.9;g.beginPath();g.moveTo(x0,cy-5);g.lineTo(x0+L,cy-5);g.moveTo(x0,cy+5);g.lineTo(x0+L,cy+5);g.stroke();
  for(const ex of[x0-1.5,x0+L-1.5]){for(let i=0;i<7;i++){g.fillStyle=i%2?WC.red:WC.white;g.fillRect(ex,cy-hw-1+i*(2*hw+2)/7,3,(2*hw+2)/7)}}
  g.fillStyle=darken(roof,.25);g.beginPath();g.arc(x0+L*.5,cy-hw-1.5,0,0,7);g.fill()}
function wSchild(g,x,y,col){g.fillStyle='#e9e4d6';rr(g,x-4.5,y-3,9,6,2);g.fill();g.strokeStyle=darken(col,.2);g.lineWidth=.8;g.stroke();wDrop(g,x,y-.2,1.6,col)}

/* Stationen in der Halle: 0 Vorwäsche (Schaum), 1 Bürsten, 2 Spülen, 3 Trockner */
const WST=[.18,.38,.6,.8],WSC=['#4f7fb8','#3d8f58','#3f9aa8','#e07a3a'];
function wHallD(g,x0,cy,L,hw,t,ph,seed,a,typs,P){const cyc=Math.floor((t+ph)/P),u=((t+ph)/P)-cyc,typ=typs[(cyc+seed)%typs.length],[cw]=WDIM[typ]||WDIM.car,
  x=x0-cw/2-3+(L+cw+6)*u,xs=WST.map(f=>x0+L*f),col=PAL.car[(cyc*3+seed)%PAL.car.length];
  const dirt=1-wRamp(x,xs[1]-4,xs[2]+6),foam=wRamp(x,xs[0]-3,xs[0]+8)*(1-wRamp(x,xs[2]-2,xs[2]+10)),shine=wRamp(x,xs[3],xs[3]+12);
  wCar(g,x,cy,typ,col,a,dirt,foam,shine,cyc+seed);
  // Stationen
  for(let i=0;i<4;i++){const sx=xs[i],near=Math.max(0,1-Math.abs(x-sx)/(cw*.9)),c=WSC[i];
    g.fillStyle=c;g.fillRect(sx-1.2,cy-hw+.5,2.4,2*hw-1);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(sx-1.2,cy-hw+.5,.8,2*hw-1);
    g.fillStyle=darken(c,.3);g.fillRect(sx-1.2,cy-hw+.5,2.4,1);g.fillRect(sx-1.2,cy+hw-1.5,2.4,1);
    if(i===0){for(const k of[-3,0,3]){const n=near?5:2;for(let j=0;j<n;j++){g.fillStyle=`rgba(255,255,255,${.9-j*.15})`;g.beginPath();g.arc(sx+2.2+j*1.4+Math.sin(t*9+j+k)*.4,cy+k+Math.cos(t*7+j)*.3,1+j*.18,0,7);g.fill()}}}
    if(i===1){for(const s of[-1,1]){const by=cy+s*5.4,rot=t*7*s*(near?1:.4);g.save();g.translate(sx+2.6,by);g.rotate(rot);g.fillStyle='#2f7a46';g.beginPath();g.arc(0,0,3.6,0,7);g.fill();
        g.strokeStyle='#6fc27f';g.lineWidth=.9;for(let k=0;k<12;k++){const an=k*Math.PI/6;g.beginPath();g.moveTo(Math.cos(an)*1.6,Math.sin(an)*1.6);g.lineTo(Math.cos(an)*4.4,Math.sin(an)*4.4);g.stroke()}
        g.fillStyle='#1f4d2d';g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}
      g.save();g.translate(sx+2.6,cy);g.rotate(t*5);g.strokeStyle='#6fc27f';g.lineWidth=1.3;g.beginPath();g.moveTo(0,-4);g.lineTo(0,4);g.stroke();g.restore()}
    if(i===2){g.strokeStyle='rgba(190,230,250,.85)';g.lineWidth=.7;for(let k=-2;k<=2;k++){const off=((t*26+k*3)%6);g.beginPath();g.moveTo(sx+1.5+off*.5,cy+k*2.2);g.lineTo(sx+3+off*.5,cy+k*2.2);g.stroke()}
      g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(sx+3,cy,5+Math.sin(t*6)*.6,0,7);g.fill()}
    if(i===3){g.strokeStyle=`rgba(255,255,255,${.35+near*.45})`;g.lineWidth=.7;g.lineCap='round';for(let k=-1;k<=1;k++)for(let j=0;j<2;j++){const f=((t*1.6+j*.5+k*.2)%1);g.beginPath();g.moveTo(sx+2+f*8,cy+k*2.6);g.bezierCurveTo(sx+4+f*8,cy+k*2.6-1.2,sx+6+f*8,cy+k*2.6+1.2,sx+8+f*8,cy+k*2.6);g.stroke()}
      g.save();g.translate(sx,cy);g.rotate(t*12);g.fillStyle='#b05a25';for(let k=0;k<3;k++){g.rotate(Math.PI*2/3);g.fillRect(0,-.5,2.6,1)}g.restore()}}
  // Schaum und Glitzern am Ausgang
  const ex=x0+L;for(let i=0;i<5;i++){const f=((t*.5+i*.2)%1);g.fillStyle=`rgba(255,255,255,${.7*(1-f)})`;g.beginPath();g.arc(ex+2+f*9,cy+Math.sin(i*2+t*2)*5,.8+(1-f)*1.2,0,7);g.fill()}
  if(shine>.3&&x>ex-6){const sp=(t*3)%1;g.strokeStyle=`rgba(255,255,255,${1-sp})`;g.lineWidth=.6;const px=x+cw*.3,py=cy-2;g.beginPath();g.moveTo(px-2.5*sp-1,py);g.lineTo(px+2.5*sp+1,py);g.moveTo(px,py-2.5*sp-1);g.lineTo(px,py+2.5*sp+1);g.stroke()}
  // Ampel am Tor: rot solange ein Auto in der ersten Station ist
  const rot=x>x0-cw&&x<xs[0]+2;g.fillStyle='#22262a';rr(g,x0-5,cy-hw-4,3,5,1);g.fill();g.fillStyle=rot?'#ff4a3a':'#3ad27a';g.beginPath();g.arc(x0-3.5,cy-hw-1.8,.9,0,7);g.fill()}

/* Stufe 1: zwei offene Boxen mit Markise, Schlauch, Eimer, Leute */
function wS1(g,a,roof,seed,dyn,t){
  if(!dyn){wPad(g,-24,-18,48,36,a);
    for(const bx of[-11.5,11.5]){g.fillStyle='rgba(0,0,0,.1)';rr(g,bx-9,-15,18,22,2);g.fill();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=.7;g.setLineDash([2,1.5]);rr(g,bx-8.5,-14.5,17,21,2);g.stroke();g.setLineDash([]);
      g.fillStyle='#6f7378';g.fillRect(bx-1.5,0,3,.8);g.fillRect(bx-1.5,2.5,3,.8)}   // Rinnen
    g.fillStyle=darken(WC.beton,.1);g.fillRect(-24,8,48,10);g.fillStyle='rgba(255,255,255,.4)';for(let x=-20;x<20;x+=8)g.fillRect(x,12.5,4,.8);
    // Markise hinten (Rückwand mit gestreiftem Dach)
    shadowRect(g,-23,-18,46,8,a,2.4,1.5);for(let i=0;i<10;i++){g.fillStyle=i%2?WC.white:roof;g.fillRect(-23+i*4.6,-18,4.6,8)}
    g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-23,-18,46,1.2);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-23,-10.6,46,.8);
    for(let i=0;i<10;i++){g.fillStyle=i%2?WC.white:roof;g.beginPath();g.arc(-20.7+i*4.6,-9.8,2.3,0,Math.PI);g.fill()}
    wSchild(g,0,-14,WC.blue);
    // Schlauchrolle, Eimer, Saugerpfahl
    g.fillStyle=darken(roof,.1);g.beginPath();g.arc(-21,6,2.4,0,7);g.fill();g.strokeStyle='#263a44';g.lineWidth=.9;g.beginPath();g.arc(-21,6,1.5,0,7);g.stroke();
    g.fillStyle='#e8c240';g.beginPath();g.arc(21,8.5,1.7,0,7);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(21,8.5,1,0,7);g.fill();
    g.fillStyle='#8a9097';rr(g,0,14.5,3,3,1);g.fill()}
  else{const P=16;for(let b=0;b<2;b++){const T=(t+b*7)%P,cyc=Math.floor((t+b*7)/P),col=PAL.car[(cyc*3+seed+b*2)%8],bx=b?11.5:-11.5,f=T/P;
      // Phasen: 0-.12 einfahren, .12-.35 einschäumen, .35-.6 schrubben, .6-.78 spülen, .78-.92 abledern, dann Ausfahrt
      const inn=wRamp(f,0,.12),out=wRamp(f,.93,1),cy=(-3)+(1-inn)*26-out*26,dirt=1-wRamp(f,.5,.72),foam=wRamp(f,.15,.4)*(1-wRamp(f,.6,.76)),shine=wRamp(f,.8,.93);
      wCar(g,bx,cy,'car',col,a,dirt,foam,shine,cyc+b,-Math.PI/2);
      const ph=f;let ang=0,px=bx-8,py=cy,arm=0;
      if(f>.12&&f<.93){arm=Math.sin(t*7+b)*1.3;
        if(f<.35){px=bx-8;py=cy-2+Math.sin(t*1.5)*2;ang=0}else if(f<.6){px=bx-8;py=cy+Math.sin(t*1.2)*3.5;ang=0}else if(f<.78){px=bx+8;py=cy+Math.sin(t*1.5)*3;ang=Math.PI}else{px=bx-8;py=cy+Math.sin(t*1)*3.5;ang=0}
        wPerson(g,px,py,ang,[b?WC.red:WC.blue,WC.orange][b],arm);
        if(f>.6&&f<.78){g.strokeStyle='rgba(170,215,240,.9)';g.lineWidth=.7;for(let k=0;k<7;k++){const s=((t*3+k*.14)%1);g.beginPath();g.arc(px-3*Math.cos(ang)*(1),py,0,0,0);g.moveTo(px-3+s*9+0,py+(s-.5)*-3);g.lineTo(px-3+s*9+1.2,py+(s-.5)*-3);g.stroke()}}
        if(f<.6&&f>.15)wBubbles(g,bx,cy-1,3,9,.6,cyc*9+b+Math.floor(t*2))}
      // Markisenschatten-freie Eimer: Blasen steigen
      if(foam>.3)for(let i=0;i<3;i++){const s=((t*.7+i*.33+b*.2)%1);g.fillStyle=`rgba(255,255,255,${.7*(1-s)})`;g.beginPath();g.arc(bx-6+i*6,cy-6-s*8,1+s,0,7);g.fill()}}}}

/* Stufe 2: Waschstrasse (Halle 68 lang) mit Vorplatz, Kassenhäuschen, Schild */
function wS2(g,a,roof,seed,dyn,t){const L=68,x0=-34,cy=-5,hw=13;
  if(!dyn){wPad(g,-46,-23,92,46,a);g.fillStyle=darken(WC.beton,.08);g.fillRect(-46,13,92,8);g.fillStyle='rgba(255,255,255,.4)';for(let x=-42;x<40;x+=10)g.fillRect(x,16.6,5,.8);
    wHallS(g,x0,cy,L,hw,roof,a);
    // Zufahrt links / Abfahrt rechts
    g.fillStyle=PAL.road;g.fillRect(-46,cy-4.6,12,9.2);g.fillRect(34,cy-4.6,12,9.2);
    // Kassenhäuschen, Sauger, Pflanzen
    shadowRect(g,-46+2,-22,9,7,a,2.2,1.5);g.fillStyle=lit('#e9e4d6',0,-1,a);rr(g,-44,-22,9,7,1.5);g.fill();g.fillStyle=lit(roof,0,-1,a);g.fillRect(-44.6,-22.6,10.2,2.4);wDrop(g,-39.5,-17.4,1.2,WC.blue);
    shadowRect(g,36,-23,9,7,a,2.2,1.5);g.fillStyle=lit('#e9e4d6',0,-1,a);rr(g,37,-22,8,6,1.5);g.fill();g.fillStyle=lit(roof,0,-1,a);g.fillRect(36.6,-22.6,9,2.2);
    for(let i=0;i<3;i++){const x=-14+i*14;g.fillStyle='#8a9097';rr(g,x,17.5,3,2.6,.8);g.fill();g.fillStyle=roof;g.fillRect(x+.6,16.8,1.8,1)}
    for(const [x,y] of[[-42,9],[42,9],[42,-19]]){g.fillStyle=PAL.tree3;g.beginPath();g.arc(x,y,2.8,0,7);g.fill();g.fillStyle=PAL.tree2;g.beginPath();g.arc(x-.6,y-.6,1.8,0,7);g.fill()}
    // Dachschild auf der Halle
    g.save();g.translate(0,cy-hw-3);wSchild(g,0,0,WC.blue);g.restore()}
  else wHallD(g,x0,cy,L,hw,t,0,seed,a,['car','car','van','car'],13)}

/* Stufe 3: zwei Strassen (Pkw / Lkw+Bus), Saugerplätze mit Leuten, Café mit Schirmen, Poliertunnel */
function wS3(g,a,roof,seed,dyn,t){const x0A=-48,LA=84,yA=-28,x0B=-56,LB=104,yB=-4,hw=10;
  if(!dyn){wPad(g,-62,-42,124,84,a);g.fillStyle=darken(WC.beton,.08);g.fillRect(-62,14,124,12);
    g.fillStyle='rgba(255,255,255,.4)';for(let x=-58;x<56;x+=10)g.fillRect(x,19.6,5,.8);
    g.fillStyle=PAL.road;g.fillRect(-62,yA-4.6,14,9.2);g.fillRect(36,yA-4.6,26,9.2);g.fillRect(-62,yB-4.6,6,9.2);g.fillRect(48,yB-4.6,14,9.2);
    wHallS(g,x0A,yA,LA,hw,roof,a);wHallS(g,x0B,yB,LB,hw,darken(roof,.08),a,true);
    g.save();g.translate(-8,yA-hw-3);wSchild(g,0,0,WC.blue);g.restore();g.save();g.translate(-8,yB-hw+14);g.restore();
    // Saugerplätze (5 Boxen unten links)
    for(let i=0;i<4;i++){const bx=-52+i*14;g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.8;g.beginPath();g.moveTo(bx-6,24);g.lineTo(bx-6,34);g.moveTo(bx+6,24);g.lineTo(bx+6,34);g.stroke();
      g.fillStyle='#8a9097';rr(g,bx+4.5,31,3,3,.8);g.fill();g.fillStyle=WC.yellow;g.fillRect(bx+5,30.2,2,1.1)}
    // Kiosk / Büro mit Tropfenzeichen (unten rechts)
    shadowRect(g,18,18,22,16,a,2.6,2);g.fillStyle=lit('#e9e4d6',0,-1,a);rr(g,18,18,22,16,2);g.fill();
    g.fillStyle=lit(roof,0,-1,a);rr(g,16,17,26,9,2);g.fill();g.fillStyle=lit(roof,0,1,a);rr(g,16,26,26,8,2);g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.8;g.beginPath();g.moveTo(16,26);g.lineTo(42,26);g.stroke();
    stitch(g,17.5,18.5,23,14,1.5,'rgba(255,250,235,.4)');wDrop(g,29,26,3,WC.white);g.fillStyle=WC.blue;g.beginPath();g.arc(29,25.6,0,0,7);g.fill();
    // Café: Schirme und Tische
    for(const [x,y,c] of[[46,22,WC.red],[54,30,WC.yellow],[46,38,WC.teal]]){g.fillStyle='#8a6a48';g.beginPath();g.arc(x,y,3.6,0,7);g.fill();wUmbrella(g,x,y,5.2,c,a)}
    for(const [x,y] of[[-62+6,40],[60-4,-36]]){g.fillStyle=PAL.tree3;g.beginPath();g.arc(x,y,3,0,7);g.fill();g.fillStyle=PAL.tree2;g.beginPath();g.arc(x-.7,y-.7,1.9,0,7);g.fill()}
    // Fahnen
    for(const x of[-58,58]){g.fillStyle='#8a9097';g.fillRect(x-.3,-40,.6,6);g.fillStyle=WC.red;g.beginPath();g.moveTo(x+.3,-40);g.lineTo(x+4,-38.6);g.lineTo(x+.3,-37.2);g.fill()}}
  else{wHallD(g,x0A,yA,LA,hw,t,0,seed,a,['car','car','van','car','car'],13);wHallD(g,x0B,yB,LB,hw,t,5,seed+1,a,['truck','bus','van','truck'],18);
    // Saugerleute: Auto in Box, Person mit Schlauch (Arm pendelt)
    for(let i=0;i<4;i++){const bx=-52+i*14;if((i+seed)%3===0)continue;wCar(g,bx,29.5,'car',PAL.car[(i*3+seed)%8],a,0,0,.4,seed+i,Math.PI/2);
      const sw=Math.sin(t*3+i*1.7);wPerson(g,bx+6.6,29+sw*2.4,0,[WC.blue,WC.red,WC.teal,WC.orange][i],sw*1.2);
      g.strokeStyle='#30363b';g.lineWidth=.6;g.beginPath();g.moveTo(bx+6,31.6);g.quadraticCurveTo(bx+3.5,29+sw*3,bx+3.6,29);g.stroke()}
    // Café: zwei Gäste am Tisch, Dampf
    for(const [x,y] of[[46,22],[54,30]]){const s=(t*.5+x)%1;g.fillStyle=`rgba(255,255,255,${.5*(1-s)})`;g.beginPath();g.arc(x+1.2,y-.5-s*3,.7+s*.5,0,7);g.fill()}
    // Ausfahrt Lkw-Strasse: Poliertunnel-Schaumwolken
    for(let i=0;i<4;i++){const f=((t*.35+i*.25)%1);g.fillStyle=`rgba(255,255,255,${.6*(1-f)})`;g.beginPath();g.arc(48+f*10,yB+Math.sin(i*3)*3,1.2+(1-f)*1.3,0,7);g.fill()}}}

/* Nachtlicht (nach ART.nightTint): warme Lichtpfützen in Boxen, Hallen und am Kiosk */
function wLight(g,s){g.save();g.globalCompositeOperation='lighter';
  const pool=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  const hall=(x0,cy,L)=>{for(let x=x0+8;x<x0+L;x+=14)pool(x,cy,13,'rgba(150,230,235,.38)')};
  if(s===1){pool(-11.5,-4,16,'rgba(255,230,170,.42)');pool(11.5,-4,16,'rgba(255,230,170,.42)')}
  else if(s===2)hall(-34,-5,68);
  else{hall(-48,-28,84);hall(-56,-4,104);pool(29,26,15,'rgba(255,225,160,.4)');for(let i=0;i<4;i++)pool(-52+i*14,29,9,'rgba(255,240,200,.3)')}
  g.restore()}
function wash(g,s,seed=1,a=0,o={}){const mode=o.mode||'all',t=o.t||0,roof=PAL.roof[[2,5,0,1][Math.abs(seed|0)%4]];
  if(mode==='light'){wLight(g,s>=3?3:s===2?2:1);return}
  g.save();g.lineCap='butt';const F=s>=3?wS3:s===2?wS2:wS1;
  if(mode!=='dyn')F(g,a,roof,seed,false,t);
  if(mode!=='static')F(g,a,roof,seed,true,t);
  g.restore()}
for(const L of[1,2,3])VAR['WA'+L]=[0].map(k=>r=>{const sd=Math.floor(r()*9000)+1,[w,h]=washSize(L);return{w,h,chim:[],draw:(g,a)=>wash(g,L,sd,a,{mode:'static'})}});
