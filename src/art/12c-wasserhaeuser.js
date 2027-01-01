// ---------- Häuser am Wasser (Philipp 1.1.2027) ----------
// ART.waterHouse(g,kind,seed,a,o) um die Hausmitte, Front (Strasse) -y, Wasser hinten +y.
//   kind 'F' Fischerhaus, 'S' Speicherhaus, 'V' Uferhaus, 'B' Bootshaus, 'P' Pfahlhaus, 'G' Gasthaus am Wasser
//   o={shore:Abstand Hausmitte→Wasserlinie (px), t:Zeit für Schilf/Boot}. Der seed wählt Farbe, Seite (m), Boot, Steg und Beiwerk.
// ART.waterHouseSize(kind,seed) -> [breite,tiefe]
const WH_SIZE={F:[26,19],S:[46,24],V:[34,26],B:[30,22],P:[24,20],G:[42,26]};
function waterHouseSize(kind,seed=1){const s=WH_SIZE[kind]||WH_SIZE.F,r=rng(seed*131+7);return[Math.round(s[0]*(.94+r()*.14)),Math.round(s[1]*(.94+r()*.1))]}
function whPier(g,x,y0,len,w,a,t2){shadowRect(g,x-w/2,y0,w,len,a,2,.5);g.fillStyle=t2||'#b99467';g.fillRect(x-w/2,y0,w,len);
  g.strokeStyle='#8f6e47';g.lineWidth=.6;for(let k=y0+2.4;k<y0+len;k+=2.6){g.beginPath();g.moveTo(x-w/2,k);g.lineTo(x+w/2,k);g.stroke()}
  g.strokeStyle='#6f5436';g.lineWidth=.8;g.strokeRect(x-w/2+.4,y0+.4,w-.8,len-.8);
  for(let k=0;k<=len;k+=len/3){circ(g,x-w/2-.7,y0+k,1,'#5d4630');circ(g,x+w/2+.7,y0+k,1,'#5d4630')}}
// Boote: 0 Ruderboot, 1 Segelboot, 2 Kanu, 3 Motorboot. Bug zeigt +x, danach rot gedreht
function whBoat(g,x,y,rot,kind,col,t=0){g.save();g.translate(x,y+Math.sin(t*1.3+x)*.5);g.rotate(rot);
  const H=kind===2?[[-7,-1.3],[5,-1.3],[9,0],[5,1.3],[-7,1.3],[-9,0]]:kind===1?[[-7,-2.6],[4,-2.6],[9,0],[4,2.6],[-7,2.6]]:kind===3?[[-8,-3],[3,-3],[8,0],[3,3],[-8,3]]:[[-6.5,-2.7],[3,-2.7],[7.5,0],[3,2.7],[-6.5,2.7]];
  g.translate(1,1.4);poly(g,H);g.closePath();g.fillStyle='rgba(20,50,70,.28)';g.fill();g.translate(-1,-1.4);
  poly(g,H);g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=darken(col,.35);g.lineWidth=.8;g.stroke();
  if(kind===2){g.strokeStyle=lighten(col,.35);g.lineWidth=.6;g.beginPath();g.moveTo(-6,0);g.lineTo(7,0);g.stroke();g.strokeStyle='#6a4a30';g.lineWidth=.7;g.beginPath();g.moveTo(-2,-2.4);g.lineTo(2,2.4);g.stroke()}
  else if(kind===1){poly(g,[[-5,0],[5,-.2],[-4,-7]]);g.closePath();g.fillStyle='#f6f1e4';g.fill();g.strokeStyle='#b8b09a';g.lineWidth=.5;g.stroke();poly(g,[[-5,0],[4,.2],[-4,6]]);g.closePath();g.fillStyle='#ece5d2';g.fill();g.stroke();circ(g,-5,0,.8,'#4d4a48')}
  else if(kind===3){poly(g,[[-6,-2],[1,-2],[3,0],[1,2],[-6,2]]);g.closePath();g.fillStyle='#f0ead8';g.fill();circ(g,-1,0,1.1,'#7fb5c9');rr(g,-9.4,-1,2,2,.5);g.fillStyle='#3a3a3a';g.fill();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.8;g.beginPath();g.moveTo(-10,-1.5);g.quadraticCurveTo(-15,0,-20,-2);g.moveTo(-10,1.5);g.quadraticCurveTo(-15,0,-20,2);g.stroke()}
  else{poly(g,[[-5,-1.7],[2.6,-1.7],[5.2,0],[2.6,1.7],[-5,1.7]]);g.closePath();g.fillStyle='#d2ae7e';g.fill();g.strokeStyle='#8f6e47';g.lineWidth=.6;for(const k of[-2.5,0,2.5]){g.beginPath();g.moveTo(k,-1.6);g.lineTo(k,1.6);g.stroke()}}
  g.restore()}
function whReeds(g,x0,x1,y,seed,t=0){const q=rng(seed*53+1);for(let x=x0;x<x1;x+=3.2+q()*3){const n=2+((q()*3)|0),h=5+q()*5;
  for(let i=0;i<n;i++){const bx=x+(i-n/2)*1.1,sw=Math.sin(t*1.1+bx*.7)*.7;g.strokeStyle=i%2?'#7f9a4e':'#6b8a45';g.lineWidth=.9;g.beginPath();g.moveTo(bx,y);g.quadraticCurveTo(bx+sw*.5,y-h*.5,bx+sw+(q()-.5)*1.6,y-h);g.stroke();
    if(q()<.45){g.fillStyle='#7a5a34';g.beginPath();g.ellipse(bx+sw,y-h-1,.8,1.9,0,0,7);g.fill()}}}}
function whBarrel(g,x,y,a){shadowCirc(g,x,y,2.1,a,1.2);circ(g,x,y,2.1,'#8a6238');g.strokeStyle='#4d4a48';g.lineWidth=.5;g.beginPath();g.arc(x,y,1.3,0,7);g.stroke()}
function whCrate(g,x,y,s,a){box(g,x-s/2,y-s/2,s,s,'#b58a55',a,1);g.strokeStyle='#7a5a34';g.lineWidth=.5;g.beginPath();g.moveTo(x-s/2,y-s/2);g.lineTo(x+s/2,y+s/2);g.moveTo(x+s/2,y-s/2);g.lineTo(x-s/2,y+s/2);g.stroke()}
function whGull(g,x,y,r){g.save();g.translate(x,y);g.rotate(r);g.fillStyle='rgba(30,40,40,.2)';g.beginPath();g.ellipse(1,1.4,2.2,1,0,0,7);g.fill();g.fillStyle='#f4f1ea';g.beginPath();g.ellipse(0,0,2.4,1.2,0,0,7);g.fill();circ(g,2.3,0,.9,'#f4f1ea');g.fillStyle='#e6a33a';g.fillRect(3,-.3,1,.6);g.strokeStyle='#c9c4b4';g.lineWidth=.5;g.beginPath();g.moveTo(-.5,0);g.lineTo(-1.6,2.6);g.moveTo(-.5,0);g.lineTo(-1.6,-2.6);g.stroke();g.restore()}
function whAngler(g,x,y,col){g.save();g.translate(x,y);circ(g,0,1.3,2.6,'rgba(30,40,30,.2)');g.fillStyle=col;g.beginPath();g.ellipse(0,0,1.6,2.6,0,0,7);g.fill();circ(g,.3,0,1.5,'#e3b98f');g.fillStyle='#c9a43a';g.beginPath();g.ellipse(.3,0,2.2,2.2,0,0,7);g.fill();g.strokeStyle='#5d4630';g.lineWidth=.5;g.beginPath();g.moveTo(1,1);g.lineTo(7,6);g.stroke();g.restore()}
function whLaundry(g,x0,y,x1,q){g.strokeStyle='#6a4a30';g.lineWidth=.9;for(const x of[x0,x1]){g.beginPath();g.moveTo(x,y-1);g.lineTo(x,y+1.5);g.stroke()}g.strokeStyle='rgba(60,50,40,.5)';g.lineWidth=.4;g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();
  const C=['#f0ead8','#c8553d','#4f7f8c','#e0c25a','#eee'];for(let x=x0+1.5;x<x1-2;x+=3.3){g.fillStyle=C[(q()*C.length)|0];g.fillRect(x,y-.4,2.4,2.6+q()*2)}}
function whLogs(g,x,y,a){shadowRect(g,x-4,y-2.6,8,5.2,a,1,1);for(let r=0;r<2;r++)for(let i=0;i<4-r;i++){circ(g,x-3+i*2+r,y-1.2+r*2.2,1.1,r?'#c29a62':'#a9804f');circ(g,x-3+i*2+r,y-1.2+r*2.2,.4,'#e2c48f')}}
// Beiwerk am Ufer: wählt je seed 2-3 Dinge, m = Seite (±1). x0 = Rand des Hauses auf dieser Seite, y = Ufer-Bezug
function whExtras(g,o){const{q,m,hx,hy,shore,a,t,seed,skip}=o,all=['laundry','logs','angler','gull','sail','canoe','lamp','crates'].filter(k=>!(skip||[]).includes(k)&&(k!=='angler'||o.pier)),pick=[];
  while(pick.length<2+((q()*1.6)|0)&&all.length)pick.push(all.splice((q()*all.length)|0,1)[0]);
  const bx=m*(hx+9);
  for(const k of pick){
    if(k==='laundry')whLaundry(g,m*(hx+3),hy-8,m*(hx+17),q);
    else if(k==='logs')whLogs(g,m*(hx+8),hy-5,a);
    else if(k==='crates'){whCrate(g,m*(hx+6),hy-9,4,a);whCrate(g,m*(hx+10),hy-6,3.4,a)}
    else if(k==='lamp'){shadowCirc(g,m*(hx+3),hy-3,1.3,a,1);circ(g,m*(hx+3),hy-3,1,'#4d4a48');circ(g,m*(hx+3),hy-3,.6,'#ffe9a8')}
    else if(k==='gull'){whGull(g,m*(hx+12),shore-4,.4*m);whGull(g,m*(hx+17),shore-2,Math.PI-.3*m)}
    else if(k==='angler'&&o.pier)whAngler(g,o.pier[0],o.pier[1]-3,['#4f7f8c','#c8553d','#7b8f7a'][seed%3])
    else if(k==='sail')whBoat(g,m*(hx+17),shore+16,Math.PI/2*.92,1,'#e9e2cf',t);
    else if(k==='canoe'){whBoat(g,m*(hx+12),shore-3,Math.PI/2+.25*m,2,['#c8553d','#e0c25a','#4f7f8c'][seed%3],t)}}}
const WHC=['#c8553d','#4f7f8c','#e0c25a','#7b8f7a','#eee'];
function waterHouse(g,kind,seed=1,a=0,o={}){const[w,d]=waterHouseSize(kind,seed),q=rng(seed*997+3),t=o.t||0,shore=o.shore||d/2+22,hx=w/2,hy=d/2,m=seed%2?1:-1,bc=WHC[seed%WHC.length],bk=seed%4;
  g.save();g.lineJoin='round';
  let PE=null;const ex=(skip)=>whExtras(g,{q:rng(seed*71+9),m,hx,hy,shore,a,t,seed,skip,pier:PE});
  if(kind==='F'){const roof=['#4f7f8c','#5a8a7a','#6a7f9a','#8a5a4a','#a9746a'][seed%5];
    box(g,m*(hx-2)-(m>0?0:9),-hy+5,9,9,'#a9805a',a,1.2);gable(g,m*(hx-2.5)-(m>0?0:10),-hy+4.5,10,10,lighten('#8a6a4a',.05),a,'y',1.2);
    const nx=-m*(hx+10);g.strokeStyle='#6a4a30';g.lineWidth=.9;g.beginPath();g.moveTo(nx,hy-2);g.lineTo(nx,hy-12);g.moveTo(nx+m*8,hy-2);g.lineTo(nx+m*8,hy-12);g.moveTo(nx,hy-11);g.lineTo(nx+m*8,hy-11);g.stroke();
    g.strokeStyle='rgba(235,230,210,.85)';g.lineWidth=.5;for(let k=1;k<8;k+=1.4){g.beginPath();g.moveTo(nx+m*k,hy-11);g.lineTo(nx+m*k+.4,hy-5+((k*7)%2));g.stroke()}
    gable(g,-hx,-hy,w,d,roof,a,seed%3?'x':'y',3.5);
    g.save();g.translate(-m*(hx+6),-hy+6);g.rotate(-.35*m);shadowRect(g,-6,-2.6,12,5.2,a,1.4,2.5);rr(g,-6,-2.6,12,5.2,2.6);g.fillStyle='#7d5a3c';g.fill();g.strokeStyle='#4d3826';g.lineWidth=.6;g.stroke();g.beginPath();g.moveTo(-5,0);g.lineTo(5,0);g.stroke();g.restore();
    whBarrel(g,m*(hx+6),hy-3,a);const px=-m*hx*.35;whPier(g,px,hy+2,shore-hy+10,5.5,a);whBoat(g,px+7,shore+5,Math.PI/2+.1,bk,bc,t);circ(g,px+3.2,hy+4,.9,'#ffe9a8');PE=[px,shore+12];
    whReeds(g,hx+4,hx+26,shore-1,seed,t);whReeds(g,-hx-26,-hx-12,shore-1,seed+1,t);ex(['laundry'])}
  else if(kind==='S'){const roof=['#8c6a4a','#7a5a3e','#9a7350','#6f7a80'][seed%4];
    gable(g,-hx,-hy,w,d,roof,a,'x',3.5);g.strokeStyle='rgba(60,40,24,.4)';g.lineWidth=.6;for(let k=-hx+3;k<hx-1;k+=3.4){g.beginPath();g.moveTo(k,-hy+1);g.lineTo(k,hy-1);g.stroke()}
    gable(g,m*hx*.35-4.5,hy-8,9,9,lighten(roof,.08),a,'y',1.4);
    const cx=-m*hx*.4,cv=seed%3;
    if(cv===0){g.strokeStyle='#4d4a48';g.lineWidth=1.6;g.beginPath();g.moveTo(cx,hy-1);g.lineTo(cx,hy+13);g.stroke();g.strokeStyle='#8a7a6a';g.lineWidth=.6;g.beginPath();g.moveTo(cx,hy+13);g.lineTo(cx,hy+19);g.stroke();whCrate(g,cx,hy+21,4.4,a)}
    else if(cv===1){const hxp=m*hx*.35;g.strokeStyle='#5d4630';g.lineWidth=1.3;g.beginPath();g.moveTo(hxp,hy);g.lineTo(hxp,hy+9);g.stroke();circ(g,hxp,hy+9,1.1,'#4d4a48');g.strokeStyle='#8a7a6a';g.lineWidth=.5;g.beginPath();g.moveTo(hxp,hy+9);g.lineTo(hxp,hy+14);g.stroke();whCrate(g,hxp,hy+16,3.6,a)}
    else{for(let i=0;i<3;i++){shadowRect(g,cx-5+i*4.6,hy+3,4,6,a,1,1);g.fillStyle=['#e6dcc0','#d8cfb0','#efe6cc'][i];rr(g,cx-5+i*4.6,hy+3,4,6,1.5);g.fill();g.strokeStyle='#a8a088';g.lineWidth=.4;g.stroke()}}
    const px=m*hx*.55;whPier(g,px,hy+1,shore-hy+8,9,a);whCrate(g,px-1.5,hy+6,4,a);whCrate(g,px+2.5,hy+10,3.6,a);whBarrel(g,px+2.6,hy+5,a);
    whBoat(g,px+11*m,shore+4,Math.PI/2-.08,3,bk%2?'#4f7f8c':'#c8553d',t);PE=[px,shore+hy+6];
    whCrate(g,-m*(hx+4),-hy+5,4,a);whBarrel(g,-m*(hx+4),-hy+11,a);
    whReeds(g,-hx-18,-hx+4,shore-1,seed,t);whReeds(g,hx+10,hx+28,shore-1,seed+2,t);ex(['crates'])}
  else if(kind==='V'){const roof=['#8a9aa6','#a9746a','#7b8f7a','#b0a48c','#6a7f9a'][seed%5];
    const tw=w*.8,ty=hy-4,th=10;shadowRect(g,-tw/2,ty,tw,th,a,1.6,1);g.fillStyle='#c7a476';rr(g,-tw/2,ty,tw,th,1.2);g.fill();g.strokeStyle='#9a7a52';g.lineWidth=.5;for(let k=-tw/2+2.6;k<tw/2;k+=2.6){g.beginPath();g.moveTo(k,ty);g.lineTo(k,ty+th);g.stroke()}
    g.strokeStyle='#ede6d4';g.lineWidth=1;g.beginPath();g.moveTo(-tw/2,ty+th-.4);g.lineTo(tw/2,ty+th-.4);g.moveTo(-tw/2,ty);g.lineTo(-tw/2,ty+th);g.moveTo(tw/2,ty);g.lineTo(tw/2,ty+th);g.stroke();
    const sh=hx*.55;hip(g,-hx,-hy,w,d*.78,roof,a,3.5);gable(g,-m*hx*.4-3.5,-hy+2,7,7,lighten(roof,.1),a,'y',1.3);box(g,m*hx*.45-1.5,-hy+d*.3,3,3,'#8a7a6a',a,1);
    umbrella(g,-m*tw/4,ty+4.6,['#e7d3a0','#c8553d','#eee'][seed%3],a);
    for(const dx of[3,9]){rr(g,m*(tw/4+dx)-1.4,ty+2,2.8,6,1);g.fillStyle='#f0ead8';g.fill();g.strokeStyle='#b8b09a';g.lineWidth=.4;g.stroke()}
    const px=m*(tw/2-3);whPier(g,px,ty+th,shore-ty-th+11,4.4,a);whBoat(g,px,shore+11,Math.PI/2,bk,bc,t);PE=[px+m*2.6,shore+9];
    whReeds(g,-hx-22,-hx-4,shore-1,seed,t);whReeds(g,hx+4,hx+22,shore-1,seed+3,t);ex(['laundry','logs'])}
  else if(kind==='B'){const roof=['#7a4a3a','#4f6a56','#6a6f7a','#8c6a4a'][seed%4];
    // Bootshaus: Giebel quer, offene Slip-Rampe zum Wasser mit Boot
    const sw=w*.36,rx=m*w*.05,ry=hy-3,rl=shore-ry+9;
    shadowRect(g,rx-sw/2,ry,sw,rl,a,1.6,.5);g.fillStyle='#a88458';g.fillRect(rx-sw/2,ry,sw,rl);g.strokeStyle='#7a5a38';g.lineWidth=.6;for(let k=ry+2.2;k<ry+rl;k+=2.2){g.beginPath();g.moveTo(rx-sw/2,k);g.lineTo(rx+sw/2,k);g.stroke()}
    g.strokeStyle='#5d4630';g.lineWidth=1.3;for(const s2 of[-.32,.32]){g.beginPath();g.moveTo(rx+s2*sw,ry);g.lineTo(rx+s2*sw,ry+rl);g.stroke()}
    gable(g,-hx,-hy,w,d*.85,roof,a,'x',3.5);g.fillStyle='rgba(20,30,30,.32)';g.fillRect(rx-sw/2+.5,hy*.62,sw-1,hy*.38);
    whBoat(g,rx,shore+1,Math.PI/2,bk,bc,t);
    g.save();g.translate(-m*(hx+9),shore-2);g.rotate(.5*m);whBoat(g,0,0,0,2,WHC[(seed+2)%5],0);g.restore();
    whReeds(g,hx+8,hx+26,shore-1,seed,t);whReeds(g,-hx-24,-hx-10,shore-1,seed+1,t);ex(['canoe','sail'])}
  else if(kind==='P'){const roof=['#b0a48c','#8a6a4a','#5a8a7a','#a9746a'][seed%4];
    // Pfahlhaus: Deck ragt übers Wasser, Pfähle mit Schaumring
    const dy=hy-2,dh=16;shadowRect(g,-hx-3,dy,w+6,dh,a,2,1);
    for(const[px,py]of[[-hx-1,dy+dh],[hx+1,dy+dh],[-hx-1,dy+dh-6],[hx+1,dy+dh-6],[0,dy+dh]]){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.6;g.beginPath();g.arc(px,py,2.4,0,7);g.stroke();circ(g,px,py,1.3,'#4d3826')}
    g.fillStyle='#b99467';rr(g,-hx-3,dy,w+6,dh,1);g.fill();g.strokeStyle='#8f6e47';g.lineWidth=.5;for(let k=-hx+.4;k<hx+3;k+=2.6){g.beginPath();g.moveTo(k,dy);g.lineTo(k,dy+dh);g.stroke()}g.strokeStyle='#6f5436';g.lineWidth=.8;g.strokeRect(-hx-2.6,dy+.4,w+5.2,dh-.8);
    gable(g,-hx,-hy,w,d*.85,roof,a,'y',3.5);
    whLaundry(g,-hx+1,dy+dh-3,hx-1,q);whBoat(g,m*(hx+2),dy+dh+9,Math.PI/2+.3*m,seed%2?2:0,bc,t);
    whGull(g,m*(hx-1),dy+dh-.5,.8);
    whReeds(g,-hx-22,-hx-6,shore-1,seed,t);whReeds(g,hx+6,hx+24,shore-1,seed+1,t)}
  else{const roof=['#a9463a','#4f6a7a','#7b5a3c','#8a6a4a'][seed%4];
    const tw=w*.92,ty=hy-3,th=14;shadowRect(g,-tw/2,ty,tw,th,a,1.6,1);g.fillStyle='#d2b88c';rr(g,-tw/2,ty,tw,th,1.2);g.fill();g.strokeStyle='#a98a5e';g.lineWidth=.5;for(let k=-tw/2+3;k<tw/2;k+=3){g.beginPath();g.moveTo(k,ty);g.lineTo(k,ty+th);g.stroke()}
    hip(g,-hx,-hy,w,d*.8,roof,a,3.5);g.fillStyle='#fff6d8';for(let i=0;i<9;i++){const x=-tw/2+1+i*(tw-2)/8;circ(g,x,ty+th-.6,.7,i%2?'#ffe9a8':'#ffc98a')}
    g.strokeStyle='rgba(60,50,40,.35)';g.lineWidth=.4;g.beginPath();g.moveTo(-tw/2+1,ty+th-.6);g.lineTo(tw/2-1,ty+th-.6);g.stroke();
    const U=['#c8553d','#e7d3a0','#4f7f8c','#eee'];for(let i=0;i<3;i++){const x=-tw/3+i*tw/3,y=ty+6;umbrella(g,x,y,U[(seed+i)%4],a)}
    rr(g,m*(hx-5)-3,-hy-3,6,2.4,.6);g.fillStyle='#f0ead8';g.fill();g.strokeStyle='#4d3826';g.lineWidth=.5;g.stroke();
    const px=-m*(tw/2-5);whPier(g,px,ty+th,shore-ty-th+10,5,a);whBoat(g,px+7,shore+9,Math.PI/2,bk,bc,t);PE=[px-m*1.2,shore+8];
    whReeds(g,-hx-18,-hx-4,shore-1,seed,t);whReeds(g,hx+4,hx+20,shore-1,seed+2,t);ex(['laundry','logs'])}
  g.restore()}
// Eintrag für ART.building/size/windows: Typ 'W'+Art ('WF','WS','WV','WB','WP','WG'), Stufe egal. Der Steg endet bei Hausmitte+d/2+22 (Wasserlinie dort, siehe wasserHinten in 07-entwicklung.js)
for(const K of['F','S','V','B','P','G'])VAR['W'+K+'1']=[0].map(k=>r=>{const sd=Math.floor(r()*9000)+1,[w,h]=waterHouseSize(K,sd);return{w,h,chim:[],draw:(g,a)=>waterHouse(g,K,sd,a,{t:0})}});
