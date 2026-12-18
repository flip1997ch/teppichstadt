// ---------- Flughafen v2 ----------
function fence(g,pts,closed=false){g.save();g.lineJoin='round';polyline(g,pts);if(closed)g.closePath();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.6;g.stroke();
  g.strokeStyle='#7a8086';g.lineWidth=.7;g.stroke();g.setLineDash([.9,4.5]);g.strokeStyle='#4a4f55';g.lineWidth=1.8;g.stroke();g.restore()}
function helipad(g,R=13,lit_=true){g.save();circ(g,1.5,2,R,PAL.shadow);circ(g,0,0,R,'#8f9397');circ(g,0,0,R-1.6,'#6f7378');g.strokeStyle='#f2efe6';g.lineWidth=1.1;g.beginPath();g.arc(0,0,R*.72,0,7);g.stroke();
  g.fillStyle='#f2efe6';const h=R*.42;g.fillRect(-h*.6,-h,h*.32,2*h);g.fillRect(h*.28,-h,h*.32,2*h);g.fillRect(-h*.3,-h*.14,h*.6,h*.28);
  if(lit_)for(let k=0;k<12;k++){const an=k/12*6.283;circ(g,Math.cos(an)*(R-.8),Math.sin(an)*(R-.8),.55,k%2?'#3ddc72':'#fff6c8')}g.restore()}
function parking(g,x,y,w,h,o={}){const r=rng(o.seed||3),fill=o.fill??.7;g.save();g.fillStyle='#74787d';rr(g,x,y,w,h,3);g.fill();g.strokeStyle='#a39d8c';g.lineWidth=1.2;g.stroke();
  const bay=7,depth=10,aisle=8,row=depth*2+aisle+(o.trees===false?0:4);
  for(let ry=y+2;ry+depth*2+aisle<=y+h-1;ry+=row){
    for(const[by,face] of[[ry,1],[ry+depth+aisle,-1]]){for(let bx=x+3;bx+bay<=x+w-3;bx+=bay){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.6;g.beginPath();g.moveTo(bx,by);g.lineTo(bx,by+depth);g.stroke();
      if(r()<fill){g.save();g.translate(bx+bay/2,by+depth/2);g.rotate(face>0?Math.PI/2:-Math.PI/2);vehicle(g,r()<.12?'van':'car',{col:PAL.car[(r()*PAL.car.length)|0],a:(o.a||0)+(face>0?Math.PI/2:-Math.PI/2)});g.restore()}}}
    g.fillStyle='rgba(255,255,255,.55)';for(let ax=x+8;ax<x+w-8;ax+=24){g.beginPath();g.moveTo(ax+4,ry+depth+aisle/2);g.lineTo(ax,ry+depth+aisle/2-1.4);g.lineTo(ax,ry+depth+aisle/2+1.4);g.fill()}
    if(o.trees!==false&&ry+row<y+h){const iy=ry+depth*2+aisle+.5;g.fillStyle=lighten(PAL.grass,.05);rr(g,x+3,iy,w-6,3,1.5);g.fill();for(let tx=x+10;tx<x+w-6;tx+=22){g.save();g.translate(tx,iy+1.5);tree(g,3.6,(tx*7)|0,o.a||0);g.restore()}}}
  for(const[lx,ly] of[[x+2,y+2],[x+w-2,y+h-2]])circ(g,lx,ly,1,'#fff6c8');
  if(o.gate){g.fillStyle='#e8c240';g.fillRect(x+w-1,y+h/2-4,1.4,8);g.fillStyle='#d8453a';g.fillRect(x+w-1,y+h/2-4,1.4,2)}g.restore()}
function garage(g,x,y,w,h,a,o={}){longShadow(g,x,y,w,h,a,o.h||12,2);g.fillStyle='#9a9ea2';g.fillRect(x,y,w,h);parking(g,x+2,y+2,w-16,h-4,{fill:.6,trees:false,seed:o.seed||5,a});
  // Rampe und Treppenhäuser
  g.fillStyle='#85898e';g.fillRect(x+w-13,y+2,11,h-4);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.7;for(let k=y+4;k<y+h-3;k+=4){g.beginPath();g.moveTo(x+w-13,k);g.lineTo(x+w-2,k+2.4);g.stroke()}
  for(const[cx,cy] of[[x,y],[x+w-6,y+h-6]])box(g,cx,cy,6,6,'#c7c2b8',a,o.h?o.h+2:14);
  g.fillStyle='#d9d6cf';g.fillRect(x,y,w,1.6);g.fillRect(x,y+h-1.6,w,1.6);box(g,x+2,y-4,6,4,'#3d74c8',a,2);g.fillStyle='#fff';g.font='bold 3.4px sans-serif';g.fillText('P',x+3.8,y-1)}
// Gepäckwagen-Anhänger (Ursprung Kupplung, liegt bei -x)
function bagCart(g,o={}){const a=o.a||0,r=rng(o.seed||1);g.fillStyle='#555';g.fillRect(-1.6,-.3,1.6,.6);shadowRect(g,-8,-2.6,6.4,5.2,a,1.2,.6);g.fillStyle='#9aa0a6';g.fillRect(-8,-2.6,6.4,5.2);
  const cs=['#c8553d','#3d74c8','#2b2f33','#e8c240','#4f9c8f','#8a6aa8'];for(let i=0;i<4;i++)if(r()<.85){g.fillStyle=cs[(r()*cs.length)|0];g.fillRect(-7.6+(i%2)*2.9,-2.2+((i/2)|0)*2.4,2.6,2)}}
Object.assign(VAR,{
 AT3:[r=>({w:160,h:170,chim:[],draw:(g,a)=>{
   // Vorfahrt (Kurbe) vorne, Halle, Pier mit Gates nach hinten (+y)
   g.fillStyle='#d6cdb9';g.fillRect(-70,-85,140,12);g.fillStyle='#a39d8c';g.fillRect(-70,-73.6,140,1.2);
   longShadow(g,-60,-84,120,5,a,4,1);g.fillStyle=lit('#eceae4',0,-1,a);g.fillRect(-60,-84,120,5);g.fillStyle='rgba(0,0,0,.08)';for(let k=-58;k<60;k+=6)g.fillRect(k,-84,.6,5);
   longShadow(g,-80,-73,160,36,a,9,3);g.fillStyle='#d9dbdc';g.fillRect(-80,-73,160,36);
   for(let i=0;i<8;i++){const t=(i+.5)/8*2-1;g.fillStyle=lit('#d9dbdc',0,t,a,1.2);g.fillRect(-80,-73+i*4.5,160,4.6)}
   g.fillStyle='#a9cde3';g.fillRect(-80,-73,160,3);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-80,-73,160,.8);
   g.fillStyle='rgba(169,205,227,.85)';for(let k=-74;k<76;k+=10)g.fillRect(k,-65,6,20);g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=.6;for(let k=-80;k<80;k+=10){g.beginPath();g.moveTo(k,-73);g.lineTo(k,-37);g.stroke()}
   box(g,-66,-60,10,8,'#b9bec2',a,2);box(g,56,-60,10,8,'#b9bec2',a,2);g.strokeStyle='#8d9196';g.lineWidth=1;g.strokeRect(-79.5,-72.5,159,35);
   // Pier
   longShadow(g,-15,-37,30,122,a,7,2);g.fillStyle='#d9dbdc';g.fillRect(-15,-37,30,122);for(let i=0;i<6;i++){g.fillStyle=lit('#d9dbdc',i<3?-1:1,0,a,1.2);g.fillRect(-15+i*5,-37,5,122)}
   g.fillStyle='rgba(169,205,227,.9)';g.fillRect(-15,-37,1.6,122);g.fillRect(13.4,-37,1.6,122);g.strokeStyle='#8d9196';g.lineWidth=1;g.strokeRect(-14.5,-36.5,29,121);
   g.fillStyle='#c7cacc';rr(g,-18,74,36,12,5);g.fill();g.fillStyle='rgba(169,205,227,.9)';g.fillRect(-18,83,36,1.6);
   // Fluggastbrücken je Gate, Gate-Nummern
   for(const gy of[-12,32,76])for(const s of[-1,1]){const bx=s*15;shadowRect(g,s>0?bx:bx-14,gy-1.4,14,2.8,a,3,1);g.fillStyle='#b9bec2';g.fillRect(s>0?bx:bx-14,gy-1.4,14,2.8);
     g.fillStyle='#9aa0a6';g.fillRect(s>0?bx+12:bx-15.5,gy-2.4,3.5,4.8);g.fillStyle='#4a4f55';g.fillRect(s>0?bx+2:bx-3,gy-2.6,1,5.2)}
   g.fillStyle='#3f4a55';g.font='bold 4px Inter,sans-serif';g.textAlign='center';g.textBaseline='middle';const fl=Math.cos(a)<0;[['A1',-8,-7],['A3',-8,37],['A5',-8,81],['A2',8,-7],['A4',8,37],['A6',8,81]].forEach(([n,x,y])=>{g.save();g.translate(x,y);if(fl)g.rotate(Math.PI);g.fillText(n,0,0);g.restore()});g.textBaseline='alphabetic';
   for(const x of[-40,0,40])box(g,x-5,-58,10,7,'#9aa0a6',a,2)}})],
 AH2:[
  r=>({w:68,h:62,chim:[],draw:(g,a)=>{g.fillStyle='#b9b6ae';g.fillRect(-34,-31,68,10);barrel(g,-32,-22,64,52,'#a9b0b5',a,false,10);
    g.fillStyle='#3f4448';g.fillRect(-28,-24,56,3);g.save();g.translate(0,-24);g.rotate(-Math.PI/2);g.beginPath();g.rect(-8,-30,20,60);g.clip();plane(g,'jet',{col:'#3d74c8',a:a-Math.PI/2,lights:false});g.restore();
    g.fillStyle='#e8c240';for(let k=-30;k<30;k+=6)g.fillRect(k,-30,3,1)}}),],
 AH1:[
  r=>({w:34,h:30,chim:[],draw:(g,a)=>{g.fillStyle='#b9b6ae';g.fillRect(-17,-15,34,7);barrel(g,-15,-9,30,22,'#b5aa92',a,false,6);g.fillStyle='#3f4448';g.fillRect(-12,-10,24,2);
    g.save();g.translate(0,-11);g.rotate(-Math.PI/2);plane(g,'small',{col:'#c8553d',a:a-Math.PI/2,lights:false});g.restore()}}),
 ],
 AF1:[r=>({w:62,h:46,chim:[],draw:(g,a)=>{g.fillStyle='#b9b6ae';rr(g,-31,-23,62,46,3);g.fill();g.strokeStyle='#9a958a';g.lineWidth=2;g.strokeRect(-28,-20,56,32);
   for(const[x,y] of[[-17,-9],[0,-9],[17,-9]]){shadowCirc(g,x,y,8.5,a,6);circ(g,x,y,8.5,'#eceeef');circ(g,x-1.4,y-1.4,5,'#f7f8f8');g.strokeStyle='#c8cbcd';g.lineWidth=.6;for(const rr2 of[8,5.5,3]){g.beginPath();g.arc(x,y,rr2,0,7);g.stroke()}circ(g,x,y,1,'#9aa0a6')}
   g.strokeStyle='#e0a63a';g.lineWidth=1.2;g.beginPath();g.moveTo(-17,2);g.lineTo(-17,8);g.lineTo(17,8);g.lineTo(17,2);g.moveTo(0,2);g.lineTo(0,17);g.stroke();
   g.fillStyle='#d6cdb9';g.fillRect(-26,15,52,7);g.save();g.translate(-10,18.5);vehicle(g,'fueltruck',{a});g.restore();box(g,16,15,8,6,'#c7c2b8',a,2)}})],
 FP1:[r=>({w:176,h:72,chim:[],draw:(g,a)=>{ // Flugplatz: vorne (-y) Klubhaus, Hangar und Vorfeld, dahinter die Graspiste entlang x (Piste y=+16, 164 lang)
   g.fillStyle=lighten(PAL.grass,.05);rr(g,-88,-36,176,72,6);g.fill();stitch(g,-86,-34,172,68,5);
   g.fillStyle='#b9b6ae';rr(g,-56,-33,112,20,3);g.fill();
   gable(g,-50,-32,24,12,'#c8553d',a,'x',3);bench(g,-42,-18,a);umbrella(g,-34,-17,'#3d74c8',a);windsock(g,-62,-26);
   barrel(g,26,-32,26,17,'#a9b0b5',a,false,5);g.fillStyle='#5a5f64';g.fillRect(29,-16,20,2);
   g.save();g.translate(-6,-22);plane(g,'small',{col:'#c8553d',a,lights:false});g.restore();g.save();g.translate(14,-20);g.scale(.9,.9);plane(g,'small',{col:'#e8c240',a,lights:false});g.restore();
   g.save();g.translate(0,16);runway(g,164,22,{grass:true});g.restore()}})],
 FP2:[r=>({w:240,h:124,chim:[],draw:(g,a)=>{ // Flughafen: Terminal, Tower, Hangar und Vorfeld vorne (-y), gepflasterte Piste y=+42 (220 lang)
   g.fillStyle=lighten(PAL.grass,.05);rr(g,-120,-62,240,124,6);g.fill();stitch(g,-118,-60,236,120,5);
   g.fillStyle='#b9b6ae';rr(g,-112,-58,224,64,3);g.fill();g.fillStyle='#aaa79f';g.fillRect(-112,8,224,5);
   tower(g,-48,-56,96,18,'#c7c2b8',a,6);g.fillStyle='#a9cde3';g.fillRect(-44,-40,88,3);
   shadowCirc(g,66,-48,7,a,16);circ(g,66,-48,7,'#d6d9dc');g.strokeStyle='#5e8fb0';g.lineWidth=2.6;g.beginPath();g.arc(66,-48,5.4,0,7);g.stroke();circ(g,66,-48,3,'#b9bec2');circ(g,66,-48,1,'#d8453a');
   barrel(g,-108,-52,46,30,'#a9b0b5',a,false,6);g.fillStyle='#5a5f64';g.fillRect(-104,-23,38,2);
   g.save();g.translate(-22,-18);g.rotate(-Math.PI/2);plane(g,'jet',{col:'#3d74c8',a:a-Math.PI/2,lights:false});g.restore();
   g.save();g.translate(22,-18);g.rotate(-Math.PI/2);plane(g,'jet',{col:'#e0a63a',a:a-Math.PI/2,lights:false});g.restore();
   g.save();g.translate(78,-16);g.scale(.9,.9);plane(g,'prop',{col:'#c8553d',a,lights:false});g.restore();
   g.fillStyle='#e8c240';g.fillRect(-112,13,224,1);
   g.save();g.translate(0,42);runway(g,220,24,{});g.restore()}})],
 HP1:[r=>({w:32,h:32,chim:[],draw:(g,a)=>{g.fillStyle='#b9b6ae';rr(g,-16,-16,32,32,4);g.fill();helipad(g,13);windsock(g,12,-12)}})],
});
ONE.add('HP');ONE.add('FP');
// ---------- Bahn v2: Strecke, Brücke, Übergang, Unterführung ----------
function walkPts(pts,step,start=step/2){const out=[];let acc=0,next=start;for(let i=1;i<pts.length;i++){const[x0,y0]=pts[i-1],[x1,y1]=pts[i];const L=Math.hypot(x1-x0,y1-y0);if(!L)continue;const an=Math.atan2(y1-y0,x1-x0);
  while(next<=acc+L){const f=(next-acc)/L;out.push([x0+(x1-x0)*f,y0+(y1-y0)*f,an]);next+=step}acc+=L}return out}
function trackTop(g,pts){ // Schwellen + Schienen
  for(const[x,y,an] of walkPts(pts,3.6,1)){g.save();g.translate(x,y);g.rotate(an);g.fillStyle=PAL.sleeper;g.fillRect(-.9,-6,1.8,12);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-.9,4.8,1.8,1.2);g.restore()}
  for(const o of[-3.5,3.5]){polyline(g,offset(pts,o+.5));g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.4;g.stroke();polyline(g,offset(pts,o));g.strokeStyle=PAL.rail;g.lineWidth=1.6;g.stroke();polyline(g,offset(pts,o-.45));g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=.6;g.stroke()}}
function mast(g,x,y,an,side,a){ // Fahrleitungsmast mit Ausleger zur Gleismitte
  g.save();g.translate(x,y);g.rotate(an);const my=side*10;const[sx,sy]=sv(a+an,5);
  g.strokeStyle=PAL.shadow;g.lineWidth=1.2;g.beginPath();g.moveTo(sx,my+sy);g.lineTo(sx,sy);g.stroke();
  box(g,-1.1,my-1.1,2.2,2.2,'#7d858b',a+an,3);g.strokeStyle='#5d656b';g.lineWidth=.9;g.beginPath();g.moveTo(0,my);g.lineTo(0,0);g.stroke();g.restore()}
function strokeRails(g,segs,o={}){const a=o.a||0;g.save();g.lineJoin='round';g.lineCap='round';
  if(o.bank!==false)for(const s of segs)if(!s.bridge){polyline(g,s.pts);g.strokeStyle='rgba(60,80,40,.22)';g.lineWidth=26;g.stroke();polyline(g,s.pts);g.strokeStyle=darken(PAL.grass,.06);g.lineWidth=22;g.stroke()}
  g.lineCap='butt';
  for(const s of segs)if(!s.bridge){polyline(g,s.pts);g.strokeStyle=darken(PAL.ballast,.12);g.lineWidth=17;g.stroke();polyline(g,s.pts);g.strokeStyle=PAL.ballast;g.lineWidth=15;g.stroke();
    g.setLineDash([1,2.2]);polyline(g,offset(s.pts,-5.5));g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1;g.stroke();polyline(g,offset(s.pts,5.5));g.strokeStyle='rgba(0,0,0,.12)';g.stroke();g.setLineDash([])}
  for(const s of segs)if(!s.bridge)trackTop(g,s.pts);
  for(const s of segs)if(s.bridge)railBridge(g,s.pts,a);
  if(o.poles){const st=o.poles===true?46:o.poles;for(const s of segs)walkPts(s.pts,st,st*.4).forEach(([x,y,an],i)=>mast(g,x,y,an,i%2?1:-1,a));
    for(const s of segs){polyline(g,s.pts);g.strokeStyle='rgba(40,40,40,.35)';g.lineWidth=.5;g.stroke()}}
  g.restore()}
function railBridge(g,pts,a=0){g.save();g.lineJoin='round';g.lineCap='butt';const[sx,sy]=sv(a,7);
  polyline(g,pts.map(([x,y])=>[x+sx,y+sy]));g.strokeStyle='rgba(20,40,60,.28)';g.lineWidth=20;g.stroke(); // Schatten aufs Wasser
  for(const[x,y,an] of walkPts(pts,34,6)){g.save();g.translate(x,y);g.rotate(an);shadowRect(g,-3,-11,6,22,a+an,4,2);g.fillStyle='#a8a294';rr(g,-3,-11,6,22,2);g.fill();g.restore()}
  polyline(g,pts);g.strokeStyle='#6d6a66';g.lineWidth=18;g.stroke();polyline(g,pts);g.strokeStyle='#8a867e';g.lineWidth=15;g.stroke();
  trackTop(g,pts);
  // Fachwerk: Obergurte + Diagonalen
  const L=offset(pts,-8.5),R=offset(pts,8.5);for(const P of[L,R]){polyline(g,P);g.strokeStyle='#3f5a6b';g.lineWidth=2;g.stroke()}
  g.strokeStyle='rgba(63,90,107,.85)';g.lineWidth=.9;const wl=walkPts(L,9,0),wr=walkPts(R,9,0);
  for(let i=0;i<Math.min(wl.length,wr.length);i++){g.beginPath();g.moveTo(wl[i][0],wl[i][1]);const j=Math.min(i+1,wl.length-1,wr.length-1);g.lineTo(wr[j][0],wr[j][1]);g.moveTo(wr[i][0],wr[i][1]);g.lineTo(wl[j][0],wl[j][1]);g.stroke()}
  for(const P of[L,R]){polyline(g,offset(P,-.6));g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=.6;g.stroke()}
  g.restore()}
function railSignal(g,x,y,an,state=2,a=0){g.save();g.translate(x,y);g.rotate(an);shadowRect(g,-1,-1,2,2,a+an,6,1);g.fillStyle='#3f4448';g.fillRect(-.8,-.8,1.6,1.6);
  box(g,-1.6,-3.6,3.2,2.4,'#2a2e32',a+an,3);circ(g,0,-2.4,.8,state===0?'#ff4d3d':state===1?'#ffd23d':'#5dff7a');g.restore()}
function crossing(g,x,y,a,lv=2,o={}){const R=ROAD[lv],cl=Math.max(0,Math.min(1,o.closed||0)),t=o.t||0;g.save();g.translate(x,y);g.rotate(a-Math.PI/2);a-=Math.PI/2;
  g.fillStyle='#55595e';g.fillRect(-8,-R.w/2,16,R.w);g.fillStyle='rgba(255,255,255,.12)';for(let k=-R.w/2;k<R.w/2;k+=3)g.fillRect(-8,k,16,.6);
  for(const ox of[-3.5,3.5]){g.fillStyle=PAL.rail;g.fillRect(ox-.8,-R.w/2,1.6,R.w);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(ox-.8,-R.w/2,.5,R.w)}
  const blink=cl>0&&Math.floor(t*2.5)%2===0;
  for(const s of[-1,1]){const px=s*13,py=-s*(R.w/2+3);
    // Andreaskreuz + Blinklicht
    g.save();g.translate(s*13,s*(R.w/2+4));shadowCirc(g,0,0,1,a,4);g.strokeStyle='#fff';g.lineWidth=1.6;g.beginPath();g.moveTo(-2.4,-2.4);g.lineTo(2.4,2.4);g.moveTo(2.4,-2.4);g.lineTo(-2.4,2.4);g.stroke();
    g.strokeStyle='#d8453a';g.lineWidth=.6;g.stroke();circ(g,0,0,1.2,blink?'#ff4d3d':'#5a2a26');if(blink){g.fillStyle='rgba(255,80,60,.25)';g.beginPath();g.arc(0,0,4,0,7);g.fill()}g.restore();
    // Schranke: Drehpunkt am Strassenrand, Baum über die halbe Fahrbahn
    const len=R.w/2+1,vis=len*Math.sin(cl*Math.PI/2)+1.5;
    box(g,px-1.6,py-1.6,3.2,3.2,'#9aa0a6',a,2);
    g.save();g.translate(px,py);const[bx,by]=sv(a,2+3*(1-cl));g.fillStyle=PAL.shadow;g.fillRect(-.8+bx,0+by,1.6,s*vis);
    for(let k=0;k<vis;k+=2.5){g.fillStyle=(k/2.5|0)%2?'#fff':'#d8453a';g.fillRect(-.8,s*k,1.6,s*Math.min(2.5,vis-k))}g.restore()}
  g.restore()}
function underpass(g,x,y,a,lv=3,o={}){const R=ROAD[lv],rl=o.ramp||38;a-=Math.PI/2;const a2=a;g.save();g.translate(x,y);g.rotate(a);
  // Rampe: Fahrbahn wird zur Mitte hin dunkler (Tiefe), Stützmauern an den Rändern
  for(const s of[-1,1]){const gr=g.createLinearGradient(s*rl,0,0,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=gr;g.fillRect(s>0?0:-rl,-R.w/2,rl,R.w)}
  for(const s of[-1,1])for(const e of[-1,1]){const yy=e*(R.w/2+1.5);g.fillStyle='#b9b4a8';g.beginPath();g.moveTo(-rl,yy-e*.2);g.lineTo(rl,yy-e*.2);g.lineTo(rl*.9,yy+e*1);g.lineTo(-rl*.9,yy+e*1);g.closePath();
    g.fillStyle=e<0?'#c9c3b5':'#a39d8c';g.fill();g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-rl*.7,yy+(e<0?.4:-1.2),rl*1.4,.8)}
  g.fillStyle='#d9d3c3';for(const e of[-1,1])g.fillRect(-rl,e*(R.w/2+2.5)-.6,rl*2,1.2);
  // Brückenplatte der Bahn quer über der Strasse
  const H=R.w/2+8;g.fillStyle='rgba(20,25,30,.45)';const[sx,sy]=sv(a2,6);g.fillRect(-10+sx,-H+sy,20,2*H);
  g.fillStyle='#9a958a';g.fillRect(-10,-H,20,2*H);g.fillStyle='#b8b2a4';g.fillRect(-10,-H,20,1.5);g.fillRect(-10,H-1.5,20,1.5);
  g.fillStyle=lit('#a8a294',-1,0,a2,1.5);g.fillRect(-10,-H,1.5,2*H);g.fillStyle=lit('#a8a294',1,0,a2,1.5);g.fillRect(8.5,-H,1.5,2*H);
  trackTop(g,[[0,-H],[0,H]]);g.restore()}
