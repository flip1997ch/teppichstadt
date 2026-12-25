// ---------- Hafen v3 (H1-H3): Filzflächen mit Nähten, Wasserübergang, Details; Land -y, Wasser +y, Ufer bei y=0 ----------
// Statisch: VAR.H1-H3 (ART.building). Lebendig: ART.hafenAnim(g,stufe,seed,t) im selben Koordinatensystem danach zeichnen.
function feltPad(g,x,y,w,h,col,r,seed){ // Filzfläche: Fasern + gestrichelte Naht
  const rn=rng(seed|0);g.fillStyle=col;rr(g,x,y,w,h,r);g.fill();
  g.save();rr(g,x,y,w,h,r);g.clip();for(let i=0;i<w*h/16;i++){g.fillStyle=rn()<.5?'rgba(255,255,255,.14)':'rgba(70,50,20,.08)';g.save();g.translate(x+rn()*w,y+rn()*h);g.rotate(rn()*3.1);g.fillRect(0,0,1.8,.6);g.restore()}g.restore();
  stitch(g,x+2,y+2,w-4,h-4,Math.max(1,r-1.5),'rgba(255,248,225,.85)')}
function shoreBand(g,W,d){ // flaches Wasser: weiche Ellipse um die Uferlinie, läuft an den Seiten sanft aus
  g.save();g.beginPath();g.rect(-W,0,W*2,d*4);g.clip();const rx=W/2+14,ry=d+5;g.scale(1,ry/rx);
  const gr=g.createRadialGradient(0,0,rx*.15,0,0,rx);gr.addColorStop(0,'rgba(60,120,140,.4)');gr.addColorStop(.35,'rgba(150,210,222,.6)');gr.addColorStop(.75,'rgba(150,210,222,.25)');gr.addColorStop(1,'rgba(150,210,222,0)');
  g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,7);g.fill();g.restore()}
function bankBlend(g,W,H,col){ // Land-Übergang: weicher Fleck unter der Fläche, damit sie nicht wie ausgeschnitten wirkt
  g.save();g.beginPath();g.rect(-W,-H*3,W*2,H*3+1);g.clip();g.translate(0,-H*.45);const rx=W/2+11,ry=H*.55+10;g.scale(1,ry/rx);
  const gr=g.createRadialGradient(0,0,rx*.5,0,0,rx);gr.addColorStop(0,col);gr.addColorStop(.6,col);gr.addColorStop(1,'rgba(200,190,140,0)');
  g.globalAlpha=.75;g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,7);g.fill();g.restore()}
function bankDetail(g,W,H,seed,a,stones){ // Grasbüschel, Kiesel, Schilf und Steine an den Rändern
  const rn=rng(seed|0);
  for(let i=0;i<(stones?22:16);i++){const sd=rn()<.5?-1:1,x=sd*(W/2-1+rn()*9),y=-rn()*H*.9;
    if(rn()<.55){g.fillStyle=rn()<.5?'#6fa24c':'#5a9a4c';for(let k=0;k<3;k++){g.beginPath();g.ellipse(x+k*1.1-1,y+rn(),.7,1.5+rn(),(k-1)*.4,0,7);g.fill()}}
    else{shadowCirc(g,x,y,1.2,a,.8);circ(g,x,y,1.2,rn()<.5?'#a9a392':'#bdb6a2');circ(g,x-.3,y-.3,.5,'rgba(255,255,255,.4)')}}
  for(let i=0;i<8;i++){const sd=i%2?-1:1,x=sd*(W/2+1+rn()*10),y=rn()*1.6; // Schilf und Ufersteine direkt am Wasser
    if(i%3){g.strokeStyle='#6a8f3c';g.lineWidth=.6;for(let k=-1;k<=1;k++){g.beginPath();g.moveTo(x,y+.5);g.lineTo(x+k*1.2,y-3.2);g.stroke()}circ(g,x,y-3.3,.55,'#8a6a3a')}
    else{shadowCirc(g,x,y,1.7,a,1);circ(g,x,y,1.7,'#9a958a');circ(g,x-.5,y-.5,.7,'rgba(255,255,255,.35)')}}}
function pileHead(g,x,y,a,r=1.7){shadowCirc(g,x,y,r,a,1.5);circ(g,x,y,r,PAL.wood2);circ(g,x-.3,y-.3,r*.55,'#9a6b3f');g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=.4;g.beginPath();g.arc(x,y,r*.55,0,7);g.stroke()}
function planks(g,x,y,w,h,a,horiz,sh=2.5){ // Holzplanken mit Fugen und Nagelköpfen
  shadowRect(g,x,y,w,h,a,sh,0);g.fillStyle=PAL.wood;g.fillRect(x,y,w,h);g.fillStyle='rgba(255,230,180,.14)';
  if(horiz){for(let k=y+1;k<y+h;k+=3.4)g.fillRect(x,k,w,1.1);g.fillStyle=PAL.wood2;for(let k=y+3.4;k<y+h-1;k+=3.4)g.fillRect(x,k-.5,w,.6)}
  else{for(let k=x+1;k<x+w;k+=3.4)g.fillRect(k,y,1.1,h);g.fillStyle=PAL.wood2;for(let k=x+3.4;k<x+w-1;k+=3.4)g.fillRect(k-.5,y,.6,h)}
  g.strokeStyle='rgba(255,245,215,.8)';g.lineWidth=.6;g.setLineDash([2,1.6]);g.strokeRect(x+.9,y+.9,w-1.8,h-1.8);g.setLineDash([])}
function lampPost(g,x,y,a){shadowCirc(g,x,y,1.4,a,2.5);circ(g,x,y,1.4,'#3f4448');circ(g,x,y,.7,'#ffe9a8')}
function lifebuoy(g,x,y){circ(g,x,y,2.1,'#f2efe6');circ(g,x,y,1.1,'#7d6a4a');g.strokeStyle='#d8453a';g.lineWidth=.9;for(const q of[0,1.57,3.14,4.71]){g.beginPath();g.arc(x,y,1.6,q-.3,q+.3);g.stroke()}}
function barrel2(g,x,y,col,a){shadowCirc(g,x,y,2.1,a,1.5);circ(g,x,y,2.1,col);g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=.5;g.beginPath();g.arc(x,y,1.2,0,7);g.stroke();circ(g,x-.6,y-.6,.5,'rgba(255,255,255,.4)')}
function sacks(g,x,y,a){for(const[dx,dy,c]of[[0,0,'#e4d6b0'],[4.6,.4,'#d8c89c'],[2.3,3.8,'#e8dcc0']]){shadowRect(g,x+dx,y+dy,5,3.4,a,1,1.4);g.fillStyle=c;rr(g,x+dx,y+dy,5,3.4,1.4);g.fill();g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=.4;g.stroke()}}
function netFrame(g,x,y,w,h,a){shadowRect(g,x,y,w,h,a,1.5,0);g.fillStyle='rgba(120,160,150,.55)';g.fillRect(x,y,w,h);g.strokeStyle='rgba(60,80,70,.45)';g.lineWidth=.4;for(let k=x;k<=x+w;k+=1.8){g.beginPath();g.moveTo(k,y);g.lineTo(k,y+h);g.stroke()}for(let k=y;k<=y+h;k+=1.8){g.beginPath();g.moveTo(x,k);g.lineTo(x+w,k);g.stroke()}
  g.fillStyle=PAL.wood2;g.fillRect(x-.6,y-.6,1.2,h+1.2);g.fillRect(x+w-.6,y-.6,1.2,h+1.2)}
function stoneQuay(g,x,w,h,a){ // Kaimauer aus Steinblöcken mit Fender-Reifen
  g.fillStyle='rgba(15,40,60,.32)';g.fillRect(x,0,w,3.2);
  g.fillStyle='#9a9484';g.fillRect(x,-3.4,w,3.4);g.fillStyle='#c4bca6';g.fillRect(x,-3.4,w,1.1);
  g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=.5;for(let k=x+6;k<x+w;k+=6){g.beginPath();g.moveTo(k,-3.4);g.lineTo(k,0);g.stroke()}
  g.strokeStyle='rgba(255,248,225,.7)';g.lineWidth=.6;g.setLineDash([2.5,2]);g.beginPath();g.moveTo(x+1,-4.6);g.lineTo(x+w-1,-4.6);g.stroke();g.setLineDash([])
  for(let k=x+10;k<x+w-4;k+=20){circ(g,k,1.3,1.5,'#2f3438');circ(g,k,1.3,.6,'#6d757b')}
  for(let k=x+6;k<x+w-2;k+=20)bollard(g,k,-6.2,a)}
function office(g,x,y,w,h,col,a){flatRoof(g,x,y,w,h,col,a,4);g.fillStyle='#a9cde3';g.fillRect(x+2,y+h-4,w-4,1.8);g.fillStyle='#e0a63a';g.fillRect(x,y+h-1.2,w,1.2);stitch(g,x+1.6,y+1.6,w-3.2,h-5,1.5,'rgba(255,248,225,.7)');
  g.fillStyle='#6d7d8a';g.fillRect(x+w-7,y+2.5,4,3);}
Object.assign(VAR,{
 H1:[r=>({w:38,h:46,chim:[],draw:(g,a)=>{
   shoreBand(g,38,7);bankBlend(g,38,26,'#d8c79a');
   feltPad(g,-19,-26,38,26,PAL.sand,8,31);bankDetail(g,38,26,5,a);
   g.fillStyle=PAL.path;rr(g,-5,-26,10,24,2);g.fill();stitch(g,-3.8,-24.8,7.6,21.6,1.5,'rgba(255,248,225,.7)');
   planks(g,-4.5,0,9,22,a,false);for(const px of[-5.6,5.6])for(const py of[1.5,11,20.5])pileHead(g,px,py,a);
   bollard(g,-3,21.4,a);bollard(g,3,21.4,a);lampPost(g,5.4,.5,a);
   // Fischerhütte mit Netzgestell
   gable(g,-17,-23,16,11,rcol(r,['#a8483a','#4f7fb8','#d98b3a']),a,'x',3);g.fillStyle='#5a3a28';g.fillRect(-12.5,-12.4,4,1.2);
   netFrame(g,-16,-8.5,9,5,a);
   crate(g,8,-21,'#c89a5c',a);crate(g,13,-21,'#b5854a',a);crate(g,10.5,-15,'#d4a866',a);barrel2(g,12.5,-6,'#6f8aa8',a);barrel2(g,8,-5,'#8a5a32',a);
   lifebuoy(g,-8,3.6)}})],
 H2:[r=>({w:62,h:56,chim:[],draw:(g,a)=>{
   shoreBand(g,62,8);bankBlend(g,62,28,'#c9b27f');
   feltPad(g,-31,-28,62,28,PAL.yard,9,41);bankDetail(g,62,28,6,a);
   // T-Steg
   planks(g,-4.5,0,9,22,a,false);planks(g,-23,20,46,8.5,a,true);
   for(const px of[-5.6,5.6])pileHead(g,px,5,a);for(const px of[-23.5,-12,0,12,23.5])for(const py of[20.2,28.3])pileHead(g,px,py,a);
   for(const px of[-16,0,16])bollard(g,px,21.6,a);lampPost(g,-22,19.6,a);lampPost(g,22,19.6,a);lifebuoy(g,6.4,12);
   // Lagerhaus mit Ladeluke und Schild
   const c=rcol(r,['#8a4a32','#7d6a5a','#a8483a']);gable(g,-29,-26,31,18,c,a,'x');g.fillStyle='#5a3a28';g.fillRect(-18,-8.6,9,1.8);g.fillStyle=lighten(c,.3);g.fillRect(-28,-17.4,29,.8);
   g.fillStyle='#f6f1e4';g.fillRect(-26,-16.5,.0,0);rr(g,-15,-11.6,5,2.6,.8);g.fillStyle='#f6f1e4';g.fill();g.fillStyle='#4f7fb8';g.fillRect(-14.2,-10.8,3.4,.9);
   // Handkran (Sockel) + Ladegut
   box(g,8,-5,5,5,'#7d858b',a,4);circ(g,10.5,-2.5,1.2,'#3f4448');
   crate(g,8,-23,'#c89a5c',a);crate(g,15,-23,'#d4a866',a);crate(g,15,-16,'#b5854a',a);sacks(g,22,-25,a);logs(g,19,-11,10,2,a);barrel2(g,25.5,-4.5,'#8a5a32',a);barrel2(g,21.4,-4,'#6f8aa8',a)}})],
 H3:[r=>({w:100,h:72,chim:[],draw:(g,a)=>{const W=100;
   shoreBand(g,W,10);bankBlend(g,W,38,'#bdb6a6');
   feltPad(g,-W/2,-38,W,38,'#c4bcaa',9,51);bankDetail(g,W,38,7,a,true);
   g.strokeStyle='rgba(0,0,0,.09)';g.lineWidth=.6;for(let k=-W/2+8;k<W/2-4;k+=8){g.beginPath();g.moveTo(k,-34);g.lineTo(k,-6);g.stroke()}
   g.fillStyle=PAL.rail;g.fillRect(-W/2+3,-14.5,W-6,1);g.fillRect(-W/2+3,-6.5,W-6,1);
   stoneQuay(g,-W/2,W,0,a);
   const hc=rcol(r,['#b8bec4','#c7c2b8']);
   flatRoof(g,-47,-36,30,16,hc,a,5);stitch(g,-45.5,-34.5,27,13,2,'rgba(255,248,225,.7)');g.fillStyle='#a9cde3';for(let k=-42;k<-20;k+=5)g.fillRect(k,-31,2.6,7);
   flatRoof(g,-14,-36,22,13,darken(hc,.06),a,5);g.fillStyle='#e0a63a';g.fillRect(-12,-23.6,18,1.2);stitch(g,-12.5,-34.5,19,9,2,'rgba(255,248,225,.7)');
   office(g,-47,-17,13,9,'#cfc7b4',a);
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)container(g,14+i*7.5,-36+j*9.5,6.5,9,CCOL[(r()*CCOL.length)|0],a,j?2.5:1.5);
   container(g,14,-16.5,14,5.5,CCOL[(r()*7)|0],a);container(g,30,-16.5,6,5.5,CCOL[(r()*7)|0],a);
   for(const px of[-30,34])portCrane(g,px,-10.5,a,0,3);
   lampPost(g,-34,-9,a);lampPost(g,2,-9,a);lampPost(g,40,-9,a);lifebuoy(g,-12,-7);barrel2(g,-8,-12,'#d8453a',a);barrel2(g,-4.6,-12.4,'#d8453a',a);sacks(g,38,-33,a)}})],
});
// Lebendige Ebene (Wellen, Schaum, Pfahlringe, Kran, Möwen, Arbeiter, Dingi). t in Sekunden.
function hafenAnim(g,lv,seed,t){
  const rn=rng((seed|0)+9),W=[38,62,100][lv-1]||62;
  // Schaum folgt dem weichen Rand und verläuft an den Seiten
  const d0=[7,8,10][lv-1]||8,rx=W/2+12,ry=d0+3;g.lineCap='round';
  for(let th=.05;th<3.1;th+=.09){const ph=Math.sin(th*14+t*1.6),fade=Math.sin(th),x=Math.cos(th)*rx,y=1.8+Math.sin(th)*ry*.55+ph*.9;
    g.strokeStyle=`rgba(255,255,255,${(.2+.3*ph*.5+.2)*fade})`;g.lineWidth=.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+1.8,y+.3*ph);g.stroke()}
  g.lineCap='butt';
  const ring=(x,y)=>{const p=((t*.45+x*.17+y*.11)%1+1)%1;g.strokeStyle=`rgba(255,255,255,${.55*(1-p)})`;g.lineWidth=.7;g.beginPath();g.arc(x,y,1.8+p*4.2,0,7);g.stroke()};
  if(lv===1){for(const py of[1.5,11,20.5]){ring(-5.6,py);ring(5.6,py)}
    // Dingi am Steg, schaukelt
    g.save();g.translate(11.5,12+Math.sin(t*1.3)*.7);g.rotate(Math.sin(t*1.1)*.05+.1);shadowRect(g,-3,-6,6,12,0,1.6,3);g.fillStyle='#d9b74a';rr(g,-3,-6,6,12,3);g.fill();g.fillStyle='#7a5230';rr(g,-2,-4.5,4,9,2);g.fill();g.strokeStyle='#e8dcc0';g.lineWidth=.5;g.beginPath();g.moveTo(-3,0);g.lineTo(-5,.6);g.moveTo(3,0);g.lineTo(5,-.6);g.stroke();g.restore();
    g.strokeStyle='#cbbf9a';g.lineWidth=.5;g.beginPath();g.moveTo(5,10);g.lineTo(8.8,10.8);g.stroke();
    walker(g,-3,-18,3,-3,.55,t,'#4f7fb8',0)}
  if(lv===2){for(const px of[-23.5,-12,0,12,23.5])for(const py of[20.2,28.3])ring(px,py);
    // Handkran schwenkt, Kiste am Haken
    const sw=Math.sin(t*.7)*.9-.2,cx=10.5,cy=-2.5,L=14,ex=cx+Math.sin(sw)*L,ey=cy+Math.cos(sw)*L;
    g.strokeStyle='rgba(20,30,40,.25)';g.lineWidth=1.8;g.beginPath();g.moveTo(cx+1,cy+1);g.lineTo(ex+1.5,ey+1.5);g.stroke();
    g.strokeStyle='#5d656b';g.lineWidth=1.5;g.beginPath();g.moveTo(cx,cy);g.lineTo(ex,ey);g.stroke();
    if(sw>-.2)crate(g,ex-2.4,ey-.4,'#c89a5c',0);else box(g,ex-1,ey-1,2,2,'#3f4448',0,1);
    walker(g,-20,-6,19,-6,.5,t,'#c8553d',1)}
  if(lv===3){
    for(const px of[-30,34]){const m=Math.sin(t*.5+px)*.5+.5,ey=-5.5+16*(.55+.4*m);
      g.strokeStyle='#e0b03a';g.lineWidth=2.4;g.beginPath();g.moveTo(px,-5.5);g.lineTo(px,-5.5+16);g.stroke();
      g.strokeStyle='#333';g.lineWidth=.4;g.beginPath();g.moveTo(px,ey-3);g.lineTo(px,ey);g.stroke();container(g,px-3,ey,6,3,CCOL[(px+t|0)%7<0?0:3],0,1.2)}
    // Gabelstapler fährt mit Kiste
    const fp=(t*.12)%1,fx=-40+fp*70,dir=fp<.5?1:-1;const fxx=-40+(fp<.5?fp*2:2-fp*2)*70;
    g.save();g.translate(fxx,-10);if(fp>=.5)g.scale(-1,1);shadowRect(g,-3,-2,7,4,0,1,1);g.fillStyle='#e0b03a';rr(g,-3,-2,5,4,1);g.fill();g.fillStyle='#3f4448';g.fillRect(2,-2,2.5,.9);g.fillRect(2,1.1,2.5,.9);box(g,-1,-.9,3,1.8,'#a9cde3',0,.5);if(fp<.5)crate(g,4.5,-2.5,'#d4a866',0);g.restore();
    for(let i=0;i<5;i++)ring(-45+i*20,3);
    walker(g,-36,-21,-31,-21,.7,t,'#e0a63a',2)}
  // Möwen: kreisen über dem Wasser, Schatten
  for(let i=0;i<2;i++){const R=14+i*9,ph=t*(.35+.1*i)+i*2.1+rn()*6,gx=Math.cos(ph)*(R+W*.25),gy=14+W*.2+Math.sin(ph*1.3)*R*.5,ang=ph+1.57,fl=Math.sin(t*9+i)*.5+.5;
    g.save();g.translate(gx+4,gy+5);g.rotate(ang);g.fillStyle='rgba(20,40,60,.18)';g.beginPath();g.ellipse(0,0,4,1,0,0,7);g.fill();g.restore();
    g.save();g.translate(gx,gy);g.rotate(ang);g.fillStyle='#f6f4ee';g.beginPath();g.ellipse(0,0,1.8,.8,0,0,7);g.fill();g.beginPath();g.moveTo(-.2,0);g.lineTo(-.6,-4.2*fl-1);g.lineTo(.9,-.2);g.moveTo(-.2,0);g.lineTo(-.6,4.2*fl+1);g.lineTo(.9,.2);g.fill();circ(g,1.8,0,.7,'#e8a63a');g.restore()}
}
function walker(g,x0,y0,x1,y1,sp,t,col,k){ // kleiner Arbeiter pendelt zwischen zwei Punkten, trägt auf dem Hinweg eine Kiste
  const p=((t*sp*.1+k*.37)%1),q=p<.5?p*2:2-p*2,x=x0+(x1-x0)*q,y=y0+(y1-y0)*q,s=Math.sin(t*8+k)*.5;
  g.fillStyle='rgba(20,30,20,.22)';g.beginPath();g.ellipse(x+1,y+1,2.1,1.5,0,0,7);g.fill();
  g.fillStyle='#2b2b2b';g.fillRect(x-1.3+s,y-1.8,1,1.6);g.fillRect(x+.3-s,y-1.8,1,1.6);
  circ(g,x,y,1.9,col);circ(g,x,y-.2,1.1,'#e8b894');circ(g,x,y-.6,1.15,'#e0a63a');if(p<.5)box(g,x-1.6,y-3.4,3.2,2.4,'#c89a5c',0,.5)}
