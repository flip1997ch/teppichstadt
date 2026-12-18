// ---------- Kleinstadt ----------
function longShadow(g,x,y,w,h,a,d,r=1){const[ux,uy]=sv(a,1);g.fillStyle=PAL.shadow;g.beginPath();
  for(let k=0;k<=d;k+=1.2)g.roundRect(x+ux*k,y+uy*k,w,h,r);g.fill()}
function mansard(g,x,y,w,h,col,a,d=4){if(d)shadowRect(g,x,y,w,h,a,d);const i=Math.min(3,w/4,h/4);
  const F=[[[[x,y],[x+w,y],[x+w-i,y+i],[x+i,y+i]],0,-1],[[[x,y+h],[x+w,y+h],[x+w-i,y+h-i],[x+i,y+h-i]],0,1],[[[x,y],[x+i,y+i],[x+i,y+h-i],[x,y+h]],-1,0],[[[x+w,y],[x+w-i,y+i],[x+w-i,y+h-i],[x+w,y+h]],1,0]];
  for(const[p,nx,ny] of F){poly(g,p);g.closePath();g.fillStyle=lit(col,nx,ny,a,1.3);g.fill()}
  g.fillStyle=lighten(col,.12);g.fillRect(x+i,y+i,w-2*i,h-2*i);snowRoof(g,x,y,w,h,'f');g.strokeStyle=darken(col,.35);g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1)}
function solar(g,x,y,w,h){g.fillStyle='#2c4a72';g.fillRect(x,y,w,h);g.strokeStyle='rgba(160,200,240,.5)';g.lineWidth=.5;
  for(let k=x+2.5;k<x+w;k+=2.5){g.beginPath();g.moveTo(k,y);g.lineTo(k,y+h);g.stroke()}g.beginPath();g.moveTo(x,y+h/2);g.lineTo(x+w,y+h/2);g.stroke()}
function tower(g,x,y,w,h,col,a,ht,glass=true){longShadow(g,x,y,w,h,a,ht);g.fillStyle=col;g.fillRect(x,y,w,h);const b=2.4;
  g.fillStyle=glass?'#a9cde3':lit(col,0,-1,a,1.6);g.fillRect(x,y,w,b);g.fillStyle=glass?'#8fb8d0':lit(col,-1,0,a,1.6);g.fillRect(x,y,b,h);
  g.fillStyle=lit(col,0,1,a,1.6);g.fillRect(x,y+h-b,w,b);g.fillStyle=lit(col,1,0,a,1.6);g.fillRect(x+w-b,y,b,h);
  g.strokeStyle=darken(col,.4);g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1)}
// Stadthaus-Einheit: zufälliges Dach
function townUnit(g,x,y,w,h,r,a){const k=r(),c=rcol(r,PAL.roof);
  if(k<.45){gable(g,x,y,w,h,c,a,'x',0)}else if(k<.75){mansard(g,x,y,w,h,c,a,0)}else{flatRoof(g,x,y,w,h,rcol(r,PAL.flat),a,0)}
  if(r()<.6)chimneyDraw(g,x+w*.3+r()*w*.4,y+h*.3,a);if(k<.45&&r()<.5)dormer(g,x+w/2,y+h*.25,c,a)}
function townRow(g,x0,y0,len,depths,widths,r,a,vertical=false){let p=0;const pos=[];
  for(let i=0;i<widths.length;i++){const w=widths[i],h=depths[i];pos.push(vertical?[x0,y0+p,h,w]:[x0+p,y0,w,h]);p+=w}
  for(const[x,y,w,h] of pos)shadowRect(g,x,y,w,h,a,4.5,0);for(const[x,y,w,h] of pos)townUnit(g,x,y,w,h,r,a)}
function yard(g,x,y,w,h,r,a){g.fillStyle=lighten(PAL.grass,.06);rr(g,x,y,w,h,2);g.fill();
  for(let i=0;i<3;i++){const px=x+4+r()*(w-8),py=y+4+r()*(h-8);if(r()<.5){g.save();g.translate(px,py);tree(g,3.5+r()*2,(r()*99)|0,a);g.restore()}else box(g,px-2,py-2,4,3,r()<.5?PAL.wood:'#7f8a8e',a,1)}}
function roofPad(g,x,y){circ(g,x,y,5,'#3f4a55');g.strokeStyle='#e8c240';g.lineWidth=.8;g.beginPath();g.arc(x,y,4.2,0,7);g.stroke();g.fillStyle='#fff';g.fillRect(x-2,y-2.5,.9,5);g.fillRect(x+1.1,y-2.5,.9,5);g.fillRect(x-2,y-.4,4,.8)}

Object.assign(VAR,{
 R4:[ // Stadthäuser mit Hinterhof
  r=>{const n=4+(r()*3|0),ws=[...Array(n)].map(()=>8+(r()*5|0)),ds=ws.map(()=>15+(r()*6|0)),w=ws.reduce((s,v)=>s+v,0),h=31;
   return{w,h,chim:[],draw:(g,a)=>{yard(g,-w/2,-h/2+12,w,h-12,r,a);townRow(g,-w/2,-h/2,w,ds,ws,r,a)}}},
  r=>{const S=36,ws=[9,8,10,9],ds=[16,18,15,17],vs=[10,9,9],vd=[16,15,17];return{w:S,h:S,chim:[],draw:(g,a)=>{yard(g,-S/2,-S/2,S,S,r,a);
    townRow(g,-S/2,-S/2,S,ds,ws,r,a);townRow(g,-S/2,-S/2+18,S,vd,vs,r,a,true)}}},
  r=>{const S=46;return{w:S,h:S,chim:[],draw:(g,a)=>{yard(g,-S/2,-S/2,S,S,r,a);
    const top=[10,8,11,9,8],bot=[9,10,8,11,8],side=[9,10,7];
    townRow(g,-S/2,-S/2,S,top.map(()=>14+(r()*3|0)),top,r,a);townRow(g,-S/2,S/2-15,S,bot.map(()=>15),bot,r,a);
    townRow(g,-S/2,-S/2+15,S,side.map(()=>13),side,r,a,true);townRow(g,S/2-13,-S/2+15,S,side.map(()=>13),side,r,a,true)}}},
 ],
 B1:[
  r=>{const fc=rcol(r,PAL.flat);return{w:30,h:24,chim:[],draw:(g,a)=>{tower(g,-15,-12,30,24,fc,a,6,false);for(let k=-10;k<6;k+=6)solar(g,k,-8,5,12);box(g,8,3,5,5,'#9fa4a8',a)}}},
  r=>{const fc=rcol(r,['#c7c2b8','#b8bec4','#d0c4ae']);return{w:34,h:22,chim:[],draw:(g,a)=>{tower(g,-17,-11,34,22,fc,a,7);g.fillStyle=lighten(PAL.grass,.1);g.fillRect(-13,-7,14,14);
    for(let i=0;i<4;i++)circ(g,-11+i*3.5,-3+(i%2)*4,1.6,PAL.tree2);box(g,6,-6,7,6,'#9fa4a8',a)}}},
 ],
 B2:[
  r=>{const fc=rcol(r,['#b8bec4','#c7c2b8','#a9b3ba']);return{w:32,h:30,chim:[],draw:(g,a)=>{tower(g,-16,-15,32,30,fc,a,13);box(g,-10,-9,8,7,'#8d9196',a,2);box(g,3,3,8,6,'#8d9196',a,2);solar(g,-10,4,9,6)}}},
  r=>{const fc=rcol(r,['#b8bec4','#a9b3ba']);return{w:36,h:26,chim:[],draw:(g,a)=>{tower(g,-18,-13,22,26,fc,a,11);tower(g,4,-9,14,18,darken(fc,.08),a,6);box(g,-12,-6,7,6,'#8d9196',a,2)}}},
 ],
 B3:[
  r=>{const fc=rcol(r,['#a9b3ba','#b8bec4','#9aa5ad']);return{w:32,h:32,chim:[],draw:(g,a)=>{tower(g,-16,-16,32,32,fc,a,10);tower(g,-11,-11,22,22,lighten(fc,.05),a,10);tower(g,-7,-7,14,14,lighten(fc,.1),a,8);roofPad(g,0,0)}}},
  r=>{const fc=rcol(r,['#9aa5ad','#a9b3ba']);return{w:30,h:30,chim:[],draw:(g,a)=>{longShadow(g,-12,-12,24,24,a,26,12);g.fillStyle=fc;g.beginPath();g.arc(0,0,12,0,7);g.fill();
    g.strokeStyle='#a9cde3';g.lineWidth=2.4;g.beginPath();g.arc(0,0,10.8,Math.PI,1.5*Math.PI);g.stroke();g.strokeStyle=darken(fc,.25);g.beginPath();g.arc(0,0,10.8,0,.5*Math.PI);g.stroke();
    circ(g,0,0,6,lighten(fc,.1));box(g,-2.5,-2.5,5,5,'#8d9196',a,2)}}},
 ],
 P1:[
  r=>{return{w:40,h:30,chim:[],draw:(g,a)=>{tower(g,-20,-15,40,30,'#8f9397',a,7,false);parkLot(g,-18,-13,30,26,a,r,.7);
    g.fillStyle='#6d7176';g.fillRect(13,-13,5,26);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.8;for(let k=-11;k<12;k+=3){g.beginPath();g.moveTo(13,k);g.lineTo(18,k+2);g.stroke()}
    box(g,-20,-15,5,5,'#5a8fd0',a,3);g.fillStyle='#fff';g.font='bold 4px sans-serif';g.fillText('P',-18.8,-11)}}},
 ],
 T1:[
  r=>{return{w:40,h:30,chim:[],draw:(g,a)=>{g.fillStyle='#b8b2a6';rr(g,-20,-15,40,30,3);g.fill();
    for(const x of[-11,-1])g.fillStyle='#8f8a7c',g.fillRect(x,-6,4,8);
    for(const[x,y,c] of[[-15,-2,PAL.car[(r()*8)|0]],[5,-2,PAL.car[(r()*8)|0]]]){g.save();g.translate(x,y);g.rotate(Math.PI/2);vehicle(g,'car',{col:c,a:a+Math.PI/2});g.restore()}
    shadowRect(g,-17,-10,26,15,a,5,1);g.fillStyle=lit('#f4f2ec',0,-1,a);g.fillRect(-17,-10,26,15);g.fillStyle='#d8453a';g.fillRect(-17,-10,26,2);g.fillRect(-17,3,26,2);
    flatRoof(g,10,-4,9,16,'#c7bba2',a,3);g.fillStyle='#d8453a';box(g,15,-14,4,4,'#d8453a',a,4)}}},
 ],
 G1:[
  r=>{return{w:44,h:36,chim:[],draw:(g,a)=>{g.fillStyle=lighten(PAL.grass,.08);rr(g,-22,-18,44,36,8);g.fill();stitch(g,-19.5,-15.5,39,31,6);
    g.save();g.lineCap='round';g.strokeStyle=PAL.yard;g.lineWidth=3;g.beginPath();g.moveTo(-22,6);g.quadraticCurveTo(-4,4,0,0);g.quadraticCurveTo(6,-8,22,-10);g.moveTo(0,0);g.quadraticCurveTo(2,10,8,18);g.stroke();g.restore();
    circ(g,0,0,5,PAL.stone2);circ(g,0,0,3.4,PAL.water2);circ(g,0,0,1,'#fff');
    for(const[x,y,s] of[[-14,-9,6],[12,6,5],[-9,12,4.5],[15,-2,4],[-17,1,3.5]]){g.save();g.translate(x,y);tree(g,s,(r()*99)|0,a);g.restore()}
    for(const[x,y] of[[-6,-4],[6,4]])box(g,x-2,y-1,4,1.6,PAL.wood,a,1);for(let i=0;i<4;i++)person(g,['#c8553d','#3d74c8','#e8c240','#3a3f44'][i],-12+r()*24,-6+r()*14)}}},
  r=>{return{w:40,h:40,chim:[],draw:(g,a)=>{g.fillStyle=lighten(PAL.grass,.08);rr(g,-20,-20,40,40,8);g.fill();stitch(g,-17.5,-17.5,35,35,6);
    pond(g,[[-14,-12],[0,-15],[8,-8],[2,0],[-10,-2]]);g.fillStyle='#d8c79a';rr(g,3,5,13,11,3);g.fill();
    g.strokeStyle='#c8553d';g.lineWidth=1.2;g.beginPath();g.moveTo(5,8);g.lineTo(13,8);g.stroke();circ(g,9,12,1.6,'#3d74c8');box(g,12,11,2.5,3,'#e8c240',a,1);
    for(const[x,y,s] of[[12,-12,5],[-12,12,5.5],[15,-2,3.5]]){g.save();g.translate(x,y);tree(g,s,(r()*99)|0,a);g.restore()}for(let i=0;i<3;i++)person(g,['#c8553d','#3d74c8','#3a3f44'][i],-4+r()*8,6+r()*8)}}},
 ],
});
function ringWalk(g,x,y,lv=2,R=24,col='#d6cdb9'){const Rd=ROAD[lv],o=R+Rd.w/2+Rd.ew+7;g.save();circ(g,x,y,o+1,darken(col,.12));circ(g,x,y,o,col);g.restore()}
function roundabout(g,x,y,lv=2,R=24,arms){const Rd=ROAD[lv];g.save();
  g.strokeStyle=Rd.edge;g.lineWidth=Rd.w+Rd.ew*2;g.beginPath();g.arc(x,y,R,0,7);g.stroke();
  g.strokeStyle=Rd.body;g.lineWidth=Rd.w;g.beginPath();g.arc(x,y,R,0,7);g.stroke();
  g.setLineDash([5,6]);g.strokeStyle='rgba(242,239,230,.8)';g.lineWidth=1.1;g.beginPath();g.arc(x,y,R,0,7);g.stroke();g.setLineDash([]);
  const ir=R-Rd.w/2-1;circ(g,x,y,ir,PAL.curb);circ(g,x,y,ir-2,lighten(PAL.grass,.08));g.setLineDash([3,2.5]);g.strokeStyle=PAL.stitch;g.lineWidth=1;g.beginPath();g.arc(x,y,ir-4,0,7);g.stroke();g.setLineDash([]);
  const r=rng(x*13+y);for(let i=0;i<14;i++){const an=r()*6.28,d=r()*(ir-6);circ(g,x+Math.cos(an)*d,y+Math.sin(an)*d,1.1,['#e8c240','#c8553d','#f4f1ea','#8a6aa8'][i%4])}
  if(arms)for(const an of arms){g.save();g.translate(x,y);g.rotate(an);const d0=R+Rd.w/2-1,L=12+Rd.w*.2,hw=2.4+Rd.w*.07;
    g.beginPath();g.moveTo(d0,-hw);g.quadraticCurveTo(d0+L*.6,-hw*.9,d0+L,0);g.quadraticCurveTo(d0+L*.6,hw*.9,d0,hw);g.closePath();g.fillStyle=PAL.curb;g.fill();
    g.beginPath();g.moveTo(d0+1,-hw+1);g.quadraticCurveTo(d0+L*.6,-hw*.9+1,d0+L-2.5,0);g.quadraticCurveTo(d0+L*.6,hw*.9-1,d0+1,hw-1);g.closePath();g.fillStyle=lighten(PAL.grass,.08);g.fill();g.restore()}
  g.translate(x,y);tree(g,Math.min(7,ir*.5),5,0);g.restore()}
function trafficLight(g,state=2,a=0){shadowRect(g,-1.5,-4,3,8,a,3,1);g.fillStyle='#2b2f33';rr(g,-1.5,-4,3,8,1);g.fill();
  ['#ff3b2a','#ffc83d','#3ddc72'].forEach((c,i)=>{circ(g,0,-2.5+i*2.5,.95,i===state?c:'#4a4f55');if(i===state){g.fillStyle=c+'44';g.beginPath();g.arc(0,-2.5+i*2.5,2.4,0,7);g.fill()}})}
function stopLine(g,x,y,a,lv=2){const w=ROAD[lv].w/2-1;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=PAL.line;g.fillRect(-1,0.5,2,w);g.restore()}
function busStop(g,a=0){shadowRect(g,-6,-2,12,4,a,2.5,1);g.fillStyle='rgba(160,205,235,.85)';g.fillRect(-6,-2,12,4);g.fillStyle='#3f4a55';g.fillRect(-6,-2,12,1);
  circ(g,8,0,1.8,'#e8c240');g.fillStyle='#3f4a55';g.font='bold 2.6px sans-serif';g.fillText('H',7.1,1)}

// ---------- Läden aus Höfen ----------
function pretzel(g,x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#a8692e';g.lineWidth=1.3;g.lineCap='round';
  g.beginPath();g.arc(-1.4,-.4,1.6,Math.PI*.2,Math.PI*1.9);g.stroke();g.beginPath();g.arc(1.4,-.4,1.6,Math.PI*1.1,Math.PI*.8);g.stroke();
  g.beginPath();g.moveTo(-1.6,1.2);g.lineTo(1.6,-1.2);g.moveTo(1.6,1.2);g.lineTo(-1.6,-1.2);g.stroke();g.restore()}
function sign(g,x,y,bg,a,fn){shadowCirc(g,x,y,3.4,a,1.5);circ(g,x,y,3.4,bg);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=.6;g.beginPath();g.arc(x,y,2.9,0,7);g.stroke();fn(x,y)}
function sausage(g,x,y){g.save();g.strokeStyle='#f6f1e6';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.arc(x,y+2.2,2.6,Math.PI*1.2,Math.PI*1.8);g.stroke();g.restore()}
function veg(g,x,y,a,r){box(g,x,y,6,4,PAL.wood,a,1);const cs=['#d8453a','#e07a3a','#5a9a4c','#e8c240','#8a6aa8'];for(let i=0;i<5;i++)circ(g,x+1+r()*4,y+1+r()*2,.9,cs[(r()*5)|0])}
function bench(g,x,y,a){box(g,x,y,6,1.6,PAL.wood,a,1)}
Object.assign(VAR,{
 BA1:[ // Bäckerei
  r=>{const c=rcol(r,PAL.roof);return{w:22,h:24,chim:[[6,4]],draw:(g,a)=>{gable(g,-10,-4,20,15,c,a);chimneyDraw(g,6,4,a);awning(g,-9,-9,18,5,'#a8692e',a);
    sign(g,-7,-12.5,'#f6e7c8',a,(x,y)=>pretzel(g,x,y,.8));bench(g,2,-12,a);box(g,6,-12.5,3,2.5,'#d4a866',a,1)}}},
  r=>{const c=rcol(r,PAL.roof),uc=['#a8692e','#c8553d','#f6e7c8'];return{w:24,h:28,chim:[[-5,7]],draw:(g,a)=>{hip(g,-11,-1,22,15,c,a);chimneyDraw(g,-5,7,a);awning(g,-10,-6,20,5,'#a8692e',a);
    for(const[x,y] of[[-6,-11],[1,-12],[7,-10]])umbrella(g,x,y,uc[(r()*3)|0],a);sign(g,8,3,'#f6e7c8',a,(x,y)=>pretzel(g,x,y,.8))}}},
 ],
 ME1:[ // Metzgerei
  r=>{const c=rcol(r,PAL.roof);return{w:22,h:22,chim:[],draw:(g,a)=>{gable(g,-10,-3,20,14,c,a);box(g,2,2,5,5,'#cfd3d6',a,1.5);g.fillStyle='#9aa0a6';g.fillRect(3,3,3,3);
    awning(g,-9,-8,18,5,'#c8302a',a);sign(g,-7,-11.5,'#c8302a',a,(x,y)=>sausage(g,x,y))}}},
  r=>{const fc=rcol(r,PAL.flat);return{w:26,h:22,chim:[],draw:(g,a)=>{flatRoof(g,-13,-5,26,16,fc,a,4);box(g,4,0,6,5,'#cfd3d6',a,1.5);awning(g,-12,-10,24,5,'#c8302a',a);
    sign(g,9,-13,'#c8302a',a,(x,y)=>sausage(g,x,y));g.save();g.translate(-6,-15);g.rotate(Math.PI);vehicle(g,'van',{col:'#f4f1ea',a:a+Math.PI});g.restore()}}},
 ],
 HL1:[ // Hofladen
  r=>{return{w:22,h:20,chim:[],draw:(g,a)=>{g.fillStyle=PAL.yard;rr(g,-11,-10,22,20,3);g.fill();gable(g,-8,-2,16,11,PAL.wood2,a);awning(g,-7,-6,14,4,'#4f9c8f',a);
    veg(g,-10,-10.5,a,r);veg(g,4,-10.5,a,r);box(g,-2,-10.5,3.4,3,'#2b2f33',a,1)}}},
 ],
 UH1:[ // umgebauter Hof (Scheune bleibt, wird Laden)
  r=>{const ac=['#a8692e','#c8302a','#4f9c8f'][(r()*3)|0],kind=ac==='#a8692e'?0:ac==='#c8302a'?1:2;return{w:36,h:32,chim:[[-6,4]],draw:(g,a)=>{
    g.fillStyle=GROUND.town.pave;rr(g,-18,-16,36,32,5);g.fill();stitch(g,-16.5,-14.5,33,29,4);
    gable(g,-15,-8,16,22,'#a04a32',a,'y');awning(g,-15,-13,16,5,ac,a);
    sign(g,-7,-14.5,kind===1?'#c8302a':'#f6e7c8',a,(x,y)=>kind===1?sausage(g,x,y):kind===0?pretzel(g,x,y,.8):veg(g,x-3,y-2,a,r));
    circ(g,10,6,5.2,'#b8ad96');circ(g,10,6,3.6,PAL.stone2);g.save();g.translate(10,6);tree(g,3.2,9,a);g.restore(); // alter Silo-Sockel als Pflanzbeet
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.8;for(let x=3;x<18;x+=6){g.beginPath();g.moveTo(x,-14);g.lineTo(x,-6);g.stroke()}
    g.save();g.translate(9,-10);g.rotate(Math.PI/2);vehicle(g,'car',{col:PAL.car[(r()*8)|0],a:a+Math.PI/2});g.restore();bench(g,2,12,a)}}},
  r=>{return{w:40,h:36,chim:[],draw:(g,a)=>{g.fillStyle=GROUND.town.pave;rr(g,-20,-18,40,36,5);g.fill();parkLot(g,-18,-17,36,13,a,r,.6);
    gable(g,-18,-2,36,18,'#a04a32',a,'x');awning(g,-16,-4,32,4,'#d8453a',a);solar(g,-14,8,10,6);solar(g,4,8,10,6);
    g.fillStyle='#d8453a';box(g,15,-3,4,4,'#d8453a',a,4)}}},
 ],
});

const ONE=new Set(['K','E','A','BA','ME','HL','UH']);
const vkey=(t,l)=>VAR[t+l]?t+l:t+(ONE.has(t)?1:l);
function spec(t,l,seed){const key=vkey(t,l);const list=VAR[key];
  if(!list){const[w,h]=sizeL(t,l);return{w,h,chim:chimL(t,l),draw:(g,a)=>legacy(g,t,l,seed,a)}}
  const r=rng(seed*9973+l*17+t.charCodeAt(0));r();r();const v=(r()*list.length)|0;
  if(!list[v]){const[w,h]=sizeL(t,l);return{w,h,chim:chimL(t,l),draw:(g,a)=>legacy(g,t,l,seed,a)}}
  // r fortsetzbar machen: jede Zeichnung startet beim selben Zustand (kein Flackern bei Neuzeichnen)
  let st=(seed*9973+l*17+t.charCodeAt(0))|0;for(let i=0;i<3;i++)st=st+0x6D2B79F5|0;const r2=()=>{st|=0;st=st+0x6D2B79F5|0;let q=Math.imul(st^st>>>15,1|st);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296};
  const res=list[v](r2),st0=st,d0=res.draw;res.draw=(g,a)=>{const keep=st;st=st0;d0(g,a);st=keep};return res}
const variantOf=(t,l,seed)=>{const list=VAR[vkey(t,l)];if(!list)return 0;const r=rng(seed*9973+l*17+t.charCodeAt(0));r();r();return(r()*list.length)|0};
const variants=(t,l)=>(VAR[vkey(t,l)]||[0]).length;
const size=(t,l,seed=1)=>{const s=spec(t,l,seed);return[s.w,s.h]};
const chimney=(t,l,seed=1)=>spec(t,l,seed).chim.map(p=>p.slice());
function building(g,t,l,seed=1,a=0,fam=null,opt={}){curDyn=opt.dyn!==false;curFam=fam===null||fam===undefined?null:FAM[fam%FAM.length];const s=spec(t,l,seed);g.save();g.lineJoin='round';s.draw(g,a);g.restore();curFam=null;curDyn=true}

