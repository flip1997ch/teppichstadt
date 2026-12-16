// ---------- Bahn und Flug ----------
function barrel(g,x,y,w,h,col,a,glass=false,d=5){if(d)longShadow(g,x,y,w,h,a,d,2);const n=10;
  for(let i=0;i<n;i++){const t=(i+.5)/n*2-1;g.fillStyle=lit(col,0,t,a,1.5);g.fillRect(x,y+i*h/n,w,h/n+.3)}
  g.strokeStyle=glass?'rgba(60,70,80,.55)':'rgba(0,0,0,.15)';g.lineWidth=glass?.9:.6;for(let k=x+4;k<x+w-1;k+=glass?5:3){g.beginPath();g.moveTo(k,y);g.lineTo(k,y+h);g.stroke()}
  if(glass){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,y+h*.25,w,1)}g.strokeStyle=darken(col,.4);g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1)}
function platform(g,x,y,w,h,a){g.fillStyle='#a7a9ab';g.fillRect(x,y,w,h);g.fillStyle='#e8c240';g.fillRect(x,y,w,.9);g.fillRect(x,y+h-.9,w,.9)}
function canopy(g,x,y,w,h,a){gable(g,x,y,w,h,'#8d9196',a,'x',2.5)}
function clock(g,x,y,a){box(g,x-3.5,y-3.5,7,7,'#d9b74a',a,4);circ(g,x,y,2.2,'#fff');g.strokeStyle='#333';g.lineWidth=.5;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-1.6);g.moveTo(x,y);g.lineTo(x+1.2,y);g.stroke()}
function containers(g,x,y,cols,rows,a,r){const cs=['#c8553d','#3d74c8','#4f9c8f','#e0a63a','#8a6aa8','#6b7a86'];for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){if(r()<.15)continue;
  const c=cs[(r()*cs.length)|0],cx=x+i*13,cy=y+j*5.4;box(g,cx,cy,12,5,c,a,r()<.4?3:1.5);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.4;for(let k=1.5;k<12;k+=1.5){g.beginPath();g.moveTo(cx+k,cy);g.lineTo(cx+k,cy+5);g.stroke()}}}
function windsock(g,x,y){g.save();g.translate(x,y);circ(g,0,0,.9,'#555');for(let i=0;i<4;i++){g.fillStyle=i%2?'#fff':'#e07a3a';g.fillRect(1+i*2,-1.2+i*.15,2,2.4-i*.3)}g.restore()}
Object.assign(VAR,{
 S1:[
  r=>({w:34,h:14,chim:[],draw:(g,a)=>{platform(g,-17,-1,34,6,a);shadowRect(g,-5,-6,10,4,a,2,1);g.fillStyle='rgba(160,205,235,.85)';g.fillRect(-5,-6,10,4);g.fillStyle='#3f4a55';g.fillRect(-5,-6,10,1);bench(g,8,-5,a);circ(g,-11,-4,1.6,'#3d74c8');person(g,'#c8553d',2,1);person(g,'#3a3f44',-8,2)}}),
  r=>({w:30,h:16,chim:[[-6,-3]],draw:(g,a)=>{platform(g,-15,1,30,6,a);gable(g,-12,-8,14,9,'#7a5230',a,'x',3);chimneyDraw(g,-6,-4,a);bench(g,5,-5,a)}}),
 ],
 S2:[r=>({w:36,h:26,chim:[],draw:(g,a)=>legacy(g,'S',1,1,a)})],
 S3:[r=>({w:62,h:44,chim:[],draw:(g,a)=>{g.fillStyle=PAL.stone;g.fillRect(-31,-22,62,10);g.save();g.strokeStyle=PAL.stone2;g.lineWidth=.6;for(let k=-27;k<31;k+=4){g.beginPath();g.moveTo(k,-22);g.lineTo(k,-12);g.stroke()}g.restore();
   for(const x of[-24,16])g.save(),g.translate(x,-17),g.rotate(Math.PI/2),vehicle(g,'car',{col:'#e8c240',a:a+Math.PI/2}),g.restore();
   gable(g,-28,-14,56,13,'#7a5a4a',a,'x',4);clock(g,0,-7.5,a);for(const x of[-18,18])dormer(g,x,-10,'#7a5a4a',a);
   platform(g,-31,3,62,5,a);platform(g,-31,15,62,5,a);canopy(g,-26,3.5,52,4,a);canopy(g,-26,15.5,52,4,a)}})],
 S4:[r=>({w:84,h:60,chim:[],draw:(g,a)=>{g.fillStyle=PAL.stone;g.fillRect(-42,-30,84,10);
   for(const x of[-30,-22,22,30])g.save(),g.translate(x,-25),g.rotate(Math.PI/2),vehicle(g,'car',{col:x<0?'#e8c240':'#efeae0',a:a+Math.PI/2}),g.restore();
   barrel(g,-40,-6,80,36,'#9fc4d8',a,true,7);
   hip(g,-38,-22,76,17,'#6b7a86',a,6);shadowRect(g,-6,-25,12,12,a,12);hip(g,-6,-25,12,12,'#4f9c8f',a,0);clock(g,0,-15,a);for(const x of[-28,-16,16,28])dormer(g,x,-17,'#6b7a86',a)}})],
 GB1:[r=>({w:72,h:36,chim:[],draw:(g,a)=>{g.fillStyle='#b9b6ae';rr(g,-36,-18,72,36,3);g.fill();containers(g,-33,-15,4,3,a,r);containers(g,-33,2,4,2,a,r);
   flatRoof(g,22,-15,12,10,'#c7bba2',a,3);g.fillStyle='#e8c240';g.fillRect(-35,-17,1.6,34);g.fillRect(18,-17,1.6,34);shadowRect(g,-35,-2,55,3,a,10,0);box(g,-35,-2,55,3,'#e8c240',a,0);box(g,-6,-3,6,5,'#3f4a55',a,0)}})],
 AT1:[r=>({w:28,h:22,chim:[],draw:(g,a)=>{g.fillStyle=lighten(PAL.grass,.08);rr(g,-14,-11,28,22,4);g.fill();stitch(g,-12.5,-9.5,25,19,3);gable(g,-11,-7,15,10,'#c8553d',a,'x',3);
   bench(g,-9,5,a);umbrella(g,0,6,'#3d74c8',a);windsock(g,8,-6);box(g,6,2,6,6,'#e0a63a',a,1)}})],
 AT2:[r=>({w:56,h:26,chim:[],draw:(g,a)=>{tower(g,-28,-13,56,20,'#c7c2b8',a,6);g.fillStyle='#a9cde3';g.beginPath();g.moveTo(-28,-13);g.quadraticCurveTo(0,-19,28,-13);g.lineTo(28,-10);g.quadraticCurveTo(0,-15,-28,-10);g.fill();
   solar(g,-22,-6,12,7);solar(g,-6,-6,12,7);box(g,12,-6,8,6,'#9fa4a8',a);for(const x of[-14,10]){box(g,x,7,4,8,'#9aa0a6',a,2);circ(g,x+2,15,2.6,'#8d9196')}}})],
 AT3:[r=>({w:96,h:48,chim:[],draw:(g,a)=>{longShadow(g,-46,-20,92,26,a,8,12);
   g.save();g.beginPath();g.ellipse(0,-7,46,13,0,0,7);g.clip();for(let i=0;i<12;i++){const t=(i+.5)/12*2-1;g.fillStyle=lit('#d6d9dc',0,t,a,1.4);g.fillRect(-46,-20+i*26/12,92,26/12+.3)}
   g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=.7;for(let k=-44;k<46;k+=4){g.beginPath();g.moveTo(k,-20);g.lineTo(k,6);g.stroke()}g.fillStyle='rgba(169,205,227,.8)';g.fillRect(-46,-9,92,3);g.restore();
   g.strokeStyle='#8d9196';g.lineWidth=1;g.beginPath();g.ellipse(0,-7,46,13,0,0,7);g.stroke();
   for(const x of[-30,-10,10,30]){shadowRect(g,x-2,4,4,14,a,4,1);g.fillStyle='#b9bec2';g.fillRect(x-2,4,4,14);g.fillStyle='#9aa0a6';g.fillRect(x-2,4,4,1.2);circ(g,x,18,3,'#8d9196');circ(g,x,18,1.6,'#b9bec2')}}})],
 AW1:[r=>({w:16,h:16,chim:[],draw:(g,a)=>{longShadow(g,-5,-5,10,10,a,20,5);circ(g,0,0,7,'#d6d9dc');g.strokeStyle='#5e8fb0';g.lineWidth=2.6;g.beginPath();g.arc(0,0,5.6,0,7);g.stroke();
   g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.8;g.beginPath();g.arc(0,0,5.6,Math.PI,1.5*Math.PI);g.stroke();circ(g,0,0,3.4,'#b9bec2');circ(g,0,0,1,'#d8453a')}})],
 AH1:[
  r=>({w:44,h:34,chim:[],draw:(g,a)=>{barrel(g,-22,-17,44,30,'#a9b0b5',a,false,7);g.fillStyle='#5a5f64';g.fillRect(-18,13,36,2.4)}}),
  r=>({w:28,h:22,chim:[],draw:(g,a)=>{barrel(g,-14,-11,28,19,'#b5aa92',a,false,5);g.fillStyle='#5a5f64';g.fillRect(-10,8,20,2)}}),
 ],
 AF1:[r=>({w:30,h:22,chim:[],draw:(g,a)=>{g.fillStyle='#b9b6ae';rr(g,-15,-11,30,22,3);g.fill();for(const[x,y,rr2] of[[-7,-2,6],[7,-2,6],[0,7,3.5]]){shadowCirc(g,x,y,rr2,a,4);circ(g,x,y,rr2,'#eceeef');circ(g,x-1,y-1,rr2*.55,'#f7f8f8');g.strokeStyle='#c8cbcd';g.lineWidth=.6;g.beginPath();g.arc(x,y,rr2-.4,0,7);g.stroke()}}})],
});
['GB','AW','AF'].forEach(k=>ONE.add(k));
// Piste: Mitte am Ursprung, entlang x. o={grass,num}
function runway(g,len,w=26,o={}){g.save();const x=-len/2,y=-w/2;
  if(o.grass){g.fillStyle=lighten(PAL.grass,.1);rr(g,x,y,len,w,4);g.fill();g.strokeStyle=lighten(PAL.grass,.16);g.lineWidth=3;for(let k=y+3;k<y+w;k+=6){g.beginPath();g.moveTo(x+2,k);g.lineTo(x+len-2,k);g.stroke()}
    g.fillStyle='#fff';for(let k=x+6;k<x+len;k+=24)for(const s of[y+1,y+w-3])g.fillRect(k,s,6,2);g.restore();return}
  g.fillStyle=darken(PAL.main,.05);g.fillRect(x,y,len,w);g.fillStyle='rgba(255,255,255,.04)';for(let k=x;k<x+len;k+=20)g.fillRect(k,y,10,w);
  g.fillStyle='#f2efe6';g.fillRect(x,y+1,len,1);g.fillRect(x,y+w-2,len,1);
  for(const sd of[1,-1]){const ex=sd>0?x+3:x+len-3;for(let k=y+3;k<y+w-3;k+=2.6)g.fillRect(sd>0?ex:ex-9,k,9,1.5);
    g.save();g.translate(sd>0?x+20:x+len-20,0);g.rotate(sd>0?Math.PI/2:-Math.PI/2);g.font='bold 7px Inter,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(sd>0?(o.num||'09'):(o.num2||'27'),0,0);g.restore();
    for(const dd of[34,48])g.fillRect(sd>0?x+dd:x+len-dd-8,y+4,8,2.4),g.fillRect(sd>0?x+dd:x+len-dd-8,y+w-6.4,8,2.4)}
  for(let k=x+30;k<x+len-36;k+=14)g.fillRect(k,-.6,7,1.2);
  g.fillStyle='#fff6c8';for(let k=x+2;k<x+len;k+=10){circ(g,k,y-.8,.6,'#fff6c8');circ(g,k,y+w+.8,.6,'#fff6c8')}
  g.restore()}
function taxiway(g,pts,w=12){g.save();g.lineCap='round';g.lineJoin='round';polyline(g,pts);g.strokeStyle=darken(PAL.road,.1);g.lineWidth=w+2;g.stroke();polyline(g,pts);g.strokeStyle=PAL.road;g.lineWidth=w;g.stroke();
  polyline(g,pts);g.strokeStyle='#e8c240';g.lineWidth=.9;g.stroke();g.restore()}
function apron(g,x,y,w,h,stands=0){g.fillStyle='#b9b6ae';g.fillRect(x,y,w,h);g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=.6;for(let k=x+8;k<x+w;k+=8){g.beginPath();g.moveTo(k,y);g.lineTo(k,y+h);g.stroke()}for(let k=y+8;k<y+h;k+=8){g.beginPath();g.moveTo(x,k);g.lineTo(x+w,k);g.stroke()}
  g.strokeStyle='#e8c240';g.lineWidth=.9;for(let i=0;i<stands;i++){const sx=x+w*(i+.5)/stands;g.beginPath();g.moveTo(sx,y);g.lineTo(sx,y+h-4);g.moveTo(sx-4,y+h-10);g.lineTo(sx+4,y+h-10);g.stroke()}}
// Flugzeuge: Ursprung Mitte, Nase +x. o={col,alt 0..1,a,t,model}
// Triebwerke hängen UNTER den Flügeln: von oben sieht man die Gondel vor der Flügelvorderkante herausragen.
const PLANES={
 small:{L:16,body:2.6,nose:.5,wing:[[2.2,1],[2.2,11],[-1.2,11],[-1.2,1]],tail:[[-6,1],[-6,4],[-7.6,4],[-7.6,1]],eng:[],prop:[8.2,0,3.4]},
 prop:{L:34,body:4,nose:.6,wing:[[4,2],[4,17],[0,17],[0,2]],tail:[[-13,1.5],[-13,6.5],[-16,6.5],[-16,1.5]],eng:[[7.4,6.5,7,2.8]],prop:[7.6,6.5,4.6],prop2:true},
 jet:{L:46,body:5.4,nose:.75,wing:[[6,2.5],[-6,22],[-10,22],[-5,2.5]],tail:[[-16,2],[-22,9.5],[-24.4,9.5],[-21,2]],eng:[[7.6,8.6,8,3.2]]},
 jumbo:{L:64,body:7.6,nose:.8,wing:[[10,3.6],[-8,31],[-13,31],[-6,3.6]],tail:[[-22,3],[-30,13],[-33,13],[-29,3]],eng:[[11.4,10.5,9,3.8],[3.6,20,8.4,3.4]]},
};
function fuselage(g,L,b,nose){g.beginPath();g.moveTo(L/2,0);g.bezierCurveTo(L/2,-b*nose,L/2-b*1.2,-b/2,L/2-b*1.6,-b/2);g.lineTo(-L/2+b*1.4,-b/2);
  g.bezierCurveTo(-L/2+b*.4,-b/2,-L/2,-b*.15,-L/2,0);g.bezierCurveTo(-L/2,b*.15,-L/2+b*.4,b/2,-L/2+b*1.4,b/2);g.lineTo(L/2-b*1.6,b/2);g.bezierCurveTo(L/2-b*1.2,b/2,L/2,b*nose,L/2,0);g.closePath()}
function planeSil(g,P){fuselage(g,P.L,P.body,P.nose);
  for(const s of[1,-1]){for(const p of[P.wing,P.tail]){const w=p.map(([x,y])=>[x,y*s]);g.moveTo(w[0][0],w[0][1]);for(const q of w.slice(1))g.lineTo(q[0],q[1]);g.closePath()}
    for(const[ex,ey,ew,eh] of P.eng)g.rect(ex-ew,ey*s-eh/2,ew,eh)}}
const HELI={
 rescue:{col:'#d8302a',col2:'#f4f1ea',L:15,b:6,R:12,mark:'cross'},
 police:{col:'#2f5fb0',col2:'#f4f1ea',L:15,b:6,R:12,mark:'stripe'},
 news:{col:'#f4f1ea',col2:'#e0a63a',L:13,b:5.2,R:10.5,mark:'stripe'},
 small:{col:'#e8c240',col2:'#3f4a55',L:9,b:5.4,R:8,mark:'bubble'},
 cargo:{col:'#5e6b4a',col2:'#3f4a3a',L:30,b:7,R:12,mark:'tandem'},
};
function heli(g,o={}){const M=HELI[o.model||'rescue'],a=o.a||0,alt=o.alt||0,t=o.t||0,col=o.col||M.col;g.save();
  const body=(gg,fill)=>{gg.fillStyle=fill;if(M.mark==='tandem'){rr(gg,-M.L/2,-M.b/2,M.L,M.b,3);gg.fill()}else{gg.beginPath();gg.ellipse(0,0,M.L/2,M.b/2,0,0,7);gg.fill();
    gg.beginPath();gg.moveTo(-M.L*.35,-1);gg.lineTo(-M.L*1.15,-.6);gg.lineTo(-M.L*1.15,.6);gg.lineTo(-M.L*.35,1);gg.closePath();gg.fill();gg.fillRect(-M.L*1.12,-2.6,1.4,5.2)}};
  const[sx,sy]=sv(a,1.5+alt*26);g.save();g.translate(sx,sy);body(g,PAL.shadow);g.globalAlpha=.5;g.beginPath();g.arc(M.mark==='tandem'?M.L/2-2:0,0,M.R,0,7);g.fill();if(M.mark==='tandem'){g.beginPath();g.arc(-M.L/2+2,0,M.R,0,7);g.fill()}g.restore();
  // Kufen
  if(M.mark!=='tandem'){g.strokeStyle='#4a4f55';g.lineWidth=.7;for(const s of[-1,1]){g.beginPath();g.moveTo(-M.L*.35,s*(M.b/2+.9));g.lineTo(M.L*.38,s*(M.b/2+.9));g.stroke()}}
  body(g,col);g.fillStyle=lit(col,0,-1,a,1.2);if(M.mark!=='tandem'){g.beginPath();g.ellipse(-.5,-M.b*.12,M.L*.42,M.b*.22,0,0,7);g.fill()}
  // Markierung
  if(M.mark==='cross'){g.fillStyle=M.col2;g.fillRect(-M.L*.8,-.6,M.L*.45,1.2);g.fillRect(-2.6,-1.8,3.6,3.6);g.fillStyle=col;g.fillRect(-1.6,-.4,1.6,.8);g.fillRect(-1.2,-.8,.8,1.6)}
  else if(M.mark==='stripe'){g.fillStyle=M.col2;g.fillRect(-M.L*1.1,-.35,M.L*1.3,.7)}
  else if(M.mark==='tandem'){g.fillStyle=M.col2;g.fillRect(-M.L/2+1,-M.b/2+1,M.L-2,1.2);g.fillStyle='rgba(0,0,0,.25)';for(let k=-M.L/2+4;k<M.L/2-6;k+=3)g.fillRect(k,-M.b/2+2.6,1.6,M.b-5.2)}
  // Cockpitglas über die ganze Breite der Nase
  g.fillStyle='rgba(150,200,230,.95)';if(M.mark==='bubble'){g.beginPath();g.ellipse(1,0,M.L*.42,M.b*.46,0,0,7);g.fill()}
  else{g.save();if(M.mark==='tandem'){rr(g,-M.L/2,-M.b/2,M.L,M.b,3)}else{g.beginPath();g.ellipse(0,0,M.L/2,M.b/2,0,0,7)}g.clip();g.fillRect(M.L/2-(M.mark==='tandem'?4:4.6),-M.b,6,2*M.b);g.restore()}
  g.fillStyle='rgba(255,255,255,.5)';g.fillRect(M.L/2-3.6,-M.b*.3,.7,M.b*.25);
  // Rotoren
  const rot=(x,R,n,ph)=>{g.fillStyle='rgba(40,40,40,.10)';g.beginPath();g.arc(x,0,R,0,7);g.fill();g.save();g.translate(x,0);g.rotate(t*24+ph);g.fillStyle='rgba(35,35,35,.65)';
    for(let k=0;k<n;k++){g.rotate(Math.PI*2/n);g.fillRect(0,-.55,R,1.1)}g.restore();circ(g,x,0,1.1,'#3a3f44')};
  if(M.mark==='tandem'){rot(M.L/2-2,M.R,3,0);rot(-M.L/2+2,M.R,3,.5)}else{rot(0,M.R,M.mark==='bubble'?2:4,0);
    g.save();g.translate(-M.L*1.08,M.b*.5+1);g.fillStyle='rgba(40,40,40,.35)';g.fillRect(-1.8,-.35,3.6,.7);g.restore()}
  g.restore()}
function plane(g,kind='jet',o={}){if(kind==='heli')return heli(g,o);const P=PLANES[kind],a=o.a||0,alt=o.alt||0,col=o.col||'#3d74c8',t=o.t||0;g.save();
  const sc=1+alt*.18;const[sx,sy]=sv(a,2+alt*34);
  g.save();g.translate(sx,sy);g.scale(sc*.96,sc*.96);g.fillStyle=PAL.shadow;planeSil(g,P);g.fill();g.restore();
  g.scale(sc,sc);
  for(const s of[1,-1]){
    // Triebwerke (unter dem Flügel, ragen nach vorne heraus)
    for(const[ex,ey,ew,eh] of P.eng){const y=ey*s;g.fillStyle='#8d9196';rr(g,ex-ew,y-eh/2,ew,eh,eh/2);g.fill();g.fillStyle=lit('#b9bec2',0,-1,a,1.2);rr(g,ex-ew+.4,y-eh/2+.3,ew-.8,eh*.45,eh/3);g.fill();
      g.fillStyle='#3f4448';g.fillRect(ex-.9,y-eh/2+.5,.9,eh-1);g.fillStyle='#6b7075';g.fillRect(ex-ew-.6,y-eh*.3,.8,eh*.6)}
    const w=P.wing.map(([x,y])=>[x,y*s]);poly(g,w);g.closePath();g.fillStyle=lit('#dfe2e5',0,s,a,.7);g.fill();g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=.45;g.stroke();
    g.strokeStyle='rgba(0,0,0,.12)';g.beginPath();const m1=[(w[0][0]*.3+w[3][0]*.7),(w[0][1])],m2=[(w[1][0]*.3+w[2][0]*.7),w[1][1]];g.moveTo(m1[0],m1[1]);g.lineTo(m2[0],m2[1]);g.stroke();
    if(kind==='jet'||kind==='jumbo'){g.fillStyle='#dfe2e5';const tip=w[1],tip2=w[2];g.beginPath();g.moveTo(tip[0],tip[1]);g.lineTo(tip2[0],tip2[1]);g.lineTo(tip2[0]-1.4,tip2[1]+s*1);g.closePath();g.fill()}
    const tl=P.tail.map(([x,y])=>[x,y*s]);poly(g,tl);g.closePath();g.fillStyle='#dfe2e5';g.fill();g.strokeStyle='rgba(0,0,0,.2)';g.stroke()}
  const L=P.L,b=P.body;fuselage(g,L,b,P.nose);g.fillStyle='#f6f3ec';g.fill();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=.5;g.stroke();
  g.save();fuselage(g,L,b,P.nose);g.clip();g.fillStyle=lit('#f6f3ec',0,-1,a,1.2);g.fillRect(-L/2,-b/2,L,b*.35);
  // Livree: Rumpfband und Heckflosse (von oben als Linie auf dem Rücken)
  g.fillStyle=col;g.fillRect(-L/2,-.5,L*.8,1);g.fillRect(-L/2,-b*.18,L*.2,b*.36);
  // Cockpit: Scheibenband über die ganze Rumpfbreite, knapp hinter der Nase
  g.fillStyle='#26323c';const cx=L/2-b*.95;g.beginPath();g.moveTo(cx+b*.55,-b/2);g.quadraticCurveTo(cx+b*.15,0,cx+b*.55,b/2);g.lineTo(cx+b*.25,b/2);g.quadraticCurveTo(cx-b*.1,0,cx+b*.25,-b/2);g.closePath();g.fill();
  g.fillStyle='rgba(255,255,255,.35)';g.fillRect(cx+b*.3,-b*.35,.5,b*.2);g.restore();
  if(P.prop){const pr=(x,y,r)=>{g.fillStyle='rgba(40,40,40,.16)';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.save();g.translate(x,y);g.rotate(t*30);g.fillStyle='rgba(40,40,40,.55)';g.fillRect(-.5,-r,1,2*r);g.restore();circ(g,x,y,.7,'#3a3f44')};
    if(P.prop2){pr(P.prop[0],P.prop[1],P.prop[2]);pr(P.prop[0],-P.prop[1],P.prop[2])}else pr(P.prop[0],0,P.prop[2])}
  if(o.lights!==false){circ(g,P.wing[1][0]-1,P.wing[1][1],.8,'#3ddc72');circ(g,P.wing[1][0]-1,-P.wing[1][1],.8,'#ff3b2a')}
  g.restore()}
