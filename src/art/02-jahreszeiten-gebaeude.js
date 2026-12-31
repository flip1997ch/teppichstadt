// ---------- Jahreszeiten ----------
// ART.setSeason(t): t 0 Frühling, 1 Sommer, 2 Herbst, 3 Winter (Kommazahlen = Übergang, 4 = wieder Frühling).
// Danach statische Ebenen neu zeichnen. Ändert PAL-Farben, Schnee auf Dächern/Feldern, Eis am Ufer, Blüten und Laub an Bäumen.
const mixC=(a,b,f)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*f).toString(16).padStart(2,'0')).join('')};
const PAL0={...PAL,crop:PAL.crop.map(c=>c.slice())};
const SPAL=[
 {grass:'#9cc46c',grass2:'#8fb860',speck:'#c4e09a',tree:'#4f9a4a',tree2:'#7dbb5a',tree3:'#357a3c',bank:'#86a65a'},
 {},
 {grass:'#a9ad68',grass2:'#9da05c',speck:'#c9b866',tree:'#a8742e',tree2:'#d9a03a',tree3:'#7a4a22',bank:'#8f9256'},
 {grass:'#e2e8e5',grass2:'#d3dcd8',speck:'#ffffff',tree:'#3f6a4a',tree2:'#5f8a66',tree3:'#2f5038',bank:'#c3ccc8',water:'#6e9cb6',water2:'#b9d3e0',waterDeep:'#5f8ca6'}];
const SEASON={t:1,bloom:0,sum:1,fall:0,snow:0};
function setSeason(t){let W=[0,0,0,0];
  if(t&&typeof t==='object'){const w=t.w||{};W=[w.fruehling||0,w.sommer||0,w.herbst||0,w.winter||0];if(!W.some(Boolean))W[t.idx??1]=1;SEASON.t=(t.idx??1)+(t.t??0)}
  else{t=((+t%4)+4)%4;const i=Math.floor(t),f0=t-i,f=f0<.75?0:(f0-.75)/.25,s=f*f*(3-2*f);W[i]+=1-s;W[(i+1)%4]+=s;SEASON.t=t}
  if(t&&typeof t==='object'&&typeof t.snow==='number'&&(t.idx??1)===3){const sn=t.snow;W=[0,0,0,0];W[(t.t??.5)<.5?2:0]=1-sn;W[3]=sn}   // Winter: Schnee wächst und taut, darunter Herbst bzw. Frühling
  const sum=W.reduce((a,b)=>a+b,0)||1;W=W.map(v=>v/sum);SEASON.bloom=W[0];SEASON.sum=W[1];SEASON.fall=W[2];SEASON.snow=W[3];
  for(const k of['grass','grass2','speck','tree','tree2','tree3','bank','water','water2','waterDeep']){const c=hex(PAL0[k]).map(()=>0);for(let i=0;i<4;i++){const h=hex(SPAL[i][k]||PAL0[k]);for(let j=0;j<3;j++)c[j]+=h[j]*W[i]}PAL[k]='#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')}
  return{...SEASON}}
// Dynamisches pro Frame in Weltkoordinaten: Schneefall, fallendes Laub, Blütenblätter. view={x0,y0,x1,y1}
function snowRoof(g,x,y,w,h,ridge){const s=SEASON.snow;if(s<.05)return;g.save();g.globalAlpha=Math.min(1,s*1.1);
  g.fillStyle='#f6f9fb';g.fillRect(x+.6,y+.6,w-1.2,h-1.2);g.fillStyle='rgba(150,175,195,.35)';
  if(ridge==='x')g.fillRect(x+.6,y+h/2,w-1.2,h/2-.6);else if(ridge==='y')g.fillRect(x+w/2,y+.6,w/2-.6,h-1.2);else{g.fillRect(x+w-2,y+.6,1.4,h-1.2);g.fillRect(x+.6,y+h-2,w-1.2,1.4)}
  g.fillStyle='rgba(255,255,255,.9)';if(ridge==='x')g.fillRect(x+1,y+h/2-.6,w-2,1.2);else if(ridge==='y')g.fillRect(x+w/2-.6,y+1,1.2,h-2);
  g.restore()}
function pumpkin(g,x=0,y=0,s=2.2,a=0){shadowCirc(g,x,y,s,a,1);for(const k of[-.5,.5,0]){g.fillStyle=k?'#d9762a':'#e8903a';g.beginPath();g.ellipse(x+k*s*.7,y,s*.55,s*.85,0,0,7);g.fill()}
  g.fillStyle='rgba(255,220,160,.5)';g.beginPath();g.ellipse(x-s*.3,y-s*.35,s*.25,s*.18,0,0,7);g.fill();g.fillStyle='#5a7a3a';g.fillRect(x-.3,y-s*.9-.6,.7,1)}
function snowman(g,a=0,o={}){shadowCirc(g,0,0,3,a,1.6);circ(g,0,0,3,'#f4f8fa');circ(g,-.8,-.8,1.4,'#ffffff');circ(g,.6,-.2,2,'#eef3f6');circ(g,.4,-.4,.9,'#fff');
  g.fillStyle='#e8803a';g.beginPath();g.moveTo(.9,-.6);g.lineTo(2.6,-.2);g.lineTo(.9,.1);g.fill();g.fillStyle=o.scarf||'#c8553d';g.fillRect(-1.6,1,3.2,.9);circ(g,.2,-.6,.25,'#222')}
function xmasTree(g,a=0,t=0){shadowCirc(g,0,0,5.5,a,4);for(const[r,c] of[[5.5,'#2f5a3a'],[4,'#3a6a44'],[2.4,'#4a7a50']]){g.fillStyle=c;g.beginPath();for(let i=0;i<16;i++){const an=i/16*6.283,rr2=i%2?r*.78:r;g.lineTo(Math.cos(an)*rr2,Math.sin(an)*rr2)}g.closePath();g.fill()}
  const cs=['#ffd84a','#ff6a5a','#7ac8ff','#ffffff'];for(let i=0;i<14;i++){const an=i*2.4,rr2=1+(i%5)*.9,on=(Math.floor(t*2)+i)%3!==0;circ(g,Math.cos(an)*rr2,Math.sin(an)*rr2,.45,on?cs[i%4]:'rgba(0,0,0,.25)')}
  g.fillStyle='#ffd84a';g.save();g.beginPath();for(let i=0;i<10;i++){const r=i%2?.5:1.3,an=-Math.PI/2+i*Math.PI/5;g.lineTo(Math.cos(an)*r,Math.sin(an)*r)}g.closePath();g.fill();g.restore()}
function fairyLights(g,pts,t=0){g.save();polyline(g,pts);g.strokeStyle='rgba(40,40,40,.5)';g.lineWidth=.4;g.stroke();const cs=['#ffd84a','#ff8a5a','#9ad8ff','#fff3c0'];
  walkPts(pts,3,1).forEach(([x,y],i)=>{const on=.55+.45*Math.sin(t*3+i*1.7);g.globalAlpha=.25*on;circ(g,x,y,1.6,cs[i%4]);g.globalAlpha=1;circ(g,x,y,.55,cs[i%4])});g.restore()}
function flowers(g,w,h,seed=1,n){const r=rng(seed);n=n??w*h/160;const cs=['#ffffff','#f6d24a','#f6b6c8','#b8a8e8'];for(let i=0;i<n;i++){const x=r()*w,y=r()*h,c=cs[(r()*4)|0];circ(g,x,y,.7,c);circ(g,x,y,.25,'#f0b43a')}}
// Satteldach: First entlang x (ridge 'x') oder y. Front = -y.
function gable(g,x,y,w,h,col,a,ridge='x',d=3.5){
  if(d)shadowRect(g,x,y,w,h,a,d);
  if(ridge==='x'){
    g.fillStyle=lit(col,0,-1,a);g.fillRect(x,y,w,h/2);
    g.fillStyle=lit(col,0,1,a);g.fillRect(x,y+h/2,w,h/2);
    g.strokeStyle='rgba(0,0,0,.10)';g.lineWidth=.8;
    for(let k=3;k<w-1;k+=3.5){g.beginPath();g.moveTo(x+k,y+1);g.lineTo(x+k,y+h-1);g.stroke()}
    g.fillStyle=lighten(col,.45);g.fillRect(x+1,y+h/2-.7,w-2,1.4);
  }else{
    g.fillStyle=lit(col,-1,0,a);g.fillRect(x,y,w/2,h);
    g.fillStyle=lit(col,1,0,a);g.fillRect(x+w/2,y,w/2,h);
    g.strokeStyle='rgba(0,0,0,.10)';g.lineWidth=.8;
    for(let k=3;k<h-1;k+=3.5){g.beginPath();g.moveTo(x+1,y+k);g.lineTo(x+w-1,y+k);g.stroke()}
    g.fillStyle=lighten(col,.45);g.fillRect(x+w/2-.7,y+1,1.4,h-2);
  }
  g.strokeStyle=darken(col,.35);g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);
  snowRoof(g,x,y,w,h,ridge);if(w>9&&h>9)stitch(g,x+2.5,y+2.5,w-5,h-5,1,'rgba(255,245,225,.35)');
}
// Flachdach mit Attika (Kanten je nach Licht)
function flatRoof(g,x,y,w,h,col,a,d=5){
  if(d)shadowRect(g,x,y,w,h,a,d);
  g.fillStyle=col;g.fillRect(x,y,w,h);
  const b=2.2;
  g.fillStyle=lit(col,0,-1,a,1.6);g.fillRect(x,y,w,b);
  g.fillStyle=lit(col,0,1,a,1.6);g.fillRect(x,y+h-b,w,b);
  g.fillStyle=lit(col,-1,0,a,1.6);g.fillRect(x,y,b,h);
  g.fillStyle=lit(col,1,0,a,1.6);g.fillRect(x+w-b,y,b,h);
  g.fillStyle='rgba(0,0,0,.06)';g.fillRect(x+b,y+b,w-2*b,h-2*b);
  flatRoofDetail(g,x,y,w,h,col,a,b);
  snowRoof(g,x+1.5,y+1.5,w-3,h-3,'f');g.strokeStyle=darken(col,.35);g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);
}
// Teppich-Look und Kleinkram für Flachdächer: Steppnaht, Dachbahnen, Oberlicht, Lüfter, Klimagerät, Dachgarten (deterministisch nach Lage und Grösse)
function flatRoofDetail(g,x,y,w,h,col,a,b){if(w<8||h<8)return;
  const ix=x+b+1.2,iy=y+b+1.2,iw=w-2*(b+1.2),ih=h-2*(b+1.2);
  g.save();g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=.6;const lg=w>=h;
  if(lg)for(let k=iy+4.5;k<iy+ih-1;k+=4.5){g.beginPath();g.moveTo(ix,k);g.lineTo(ix+iw,k);g.stroke()}else for(let k=ix+4.5;k<ix+iw-1;k+=4.5){g.beginPath();g.moveTo(k,iy);g.lineTo(k,iy+ih);g.stroke()}
  g.restore();
  if(iw>6&&ih>6)stitch(g,ix+.3,iy+.3,iw-.6,ih-.6,1,'rgba(255,245,225,.45)');
  if(iw*ih<150)return;
  const r=rng(((x*7+y*13+w*31+h*17)|0)+1),n=Math.min(3,Math.floor(iw*ih/170)),spots=[];
  for(let i=0;i<n;i++){const k=r(),sw=k<.3?5:k<.55?4:k<.8?6:Math.min(10,iw*.4),sh=k<.3?4:k<.55?4:k<.8?5:Math.min(7,ih*.4);
    if(iw<sw+4||ih<sh+4)continue;const px=ix+2+r()*(iw-sw-4),py=iy+2+r()*(ih-sh-4);
    if(spots.some(s=>Math.abs(s[0]-px)<s[2]+sw&&Math.abs(s[1]-py)<s[3]+sh))continue;spots.push([px,py,sw,sh]);
    if(k<.3){box(g,px,py,sw,sh,'#9fc4d8',a,1.2);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.5;g.beginPath();g.moveTo(px+sw/2,py);g.lineTo(px+sw/2,py+sh);g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(px+.8,py+.8,1.4,1)} // Oberlicht
    else if(k<.55){shadowCirc(g,px+sw/2,py+sw/2,sw/2,a,1.2);circ(g,px+sw/2,py+sw/2,sw/2,'#cfd3d6');circ(g,px+sw/2,py+sw/2,sw/2*.55,'#8d949a');circ(g,px+sw/2-.6,py+sw/2-.6,sw/2*.25,'#eef0f1')} // Lüfter
    else if(k<.8){box(g,px,py,sw,sh,'#b4b9bd',a,1.5);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=.4;for(let j=1;j<sh;j+=1.3){g.beginPath();g.moveTo(px+.8,py+j);g.lineTo(px+sw-.8,py+j);g.stroke()} // Klimagerät
    }else{g.fillStyle='#8aa86a';g.fillRect(px,py,sw,sh);g.strokeStyle='#b49468';g.lineWidth=.9;g.strokeRect(px+.45,py+.45,sw-.9,sh-.9);for(let j=0;j<sw*sh/6;j++)circ(g,px+1+r()*(sw-2),py+1+r()*(sh-2),.7,['#4f8f48','#f6b6c8','#f6d24a','#6aa24c'][j%4])} // Dachgarten
  }}
function box(g,x,y,w,h,col,a,d=1.5){shadowRect(g,x,y,w,h,a,d,1);g.fillStyle=col;g.fillRect(x,y,w,h);g.fillStyle=lit(col,0,-1,a,2);g.fillRect(x,y,w,1.2);g.fillStyle=lit(col,-1,0,a,2);g.fillRect(x,y,1.2,h)}
function chimneyDraw(g,x,y,a){box(g,x-2,y-2,4,4,'#7a4a3a',a,2);g.fillStyle='#3a2a24';g.fillRect(x-1,y-1,2,2)}
function awning(g,x,y,w,h,col,a){shadowRect(g,x,y,w,h,a,1.5,0);for(let k=0,i=0;k<w;k+=3,i++){g.fillStyle=i%2?'#f6f1e6':col;g.fillRect(x+k,y,Math.min(3,w-k),h)}
  g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x,y+h-1,w,1)}
function silo(g,x,y,r,a){shadowCirc(g,x,y,r,a,4);circ(g,x,y,r,'#c4c9cb');
  const[lx,ly]=sv(a+Math.PI,1);circ(g,x+lx*-.9,y+ly*-.9,r*.75,'#d8dcdd');circ(g,x,y,r*.35,'#9fa5a8');
  g.strokeStyle='#8f9597';g.lineWidth=1;g.beginPath();g.arc(x,y,r-.5,0,7);g.stroke()}
function hay(g,x,y,a){shadowCirc(g,x,y,3.2,a,1.5);circ(g,x,y,3.2,'#e2c46e');g.strokeStyle='#b99a48';g.lineWidth=.8;g.beginPath();g.arc(x,y,1.6,0,7);g.stroke()}
function crate(g,x,y,c,a){box(g,x,y,6,6,c,a,1.5);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=.8;g.strokeRect(x+.4,y+.4,5.2,5.2);g.beginPath();g.moveTo(x,y);g.lineTo(x+6,y+6);g.stroke()}
function bush(g,x,y,r,a){shadowCirc(g,x,y,r,a,1.5);circ(g,x,y,r,PAL.tree);circ(g,x-r*.3,y-r*.3,r*.45,PAL.tree2)}

// ---------- Gebäude ----------
const SIZE={R:[[20,18],[28,18],[26,24]],C:[[20,20],[26,22],[30,26]],I:[[24,20],[30,24],[34,28]],
  F:[[32,28],[36,32]],D:[[24,22]],M:[[32,32]],S:[[36,26]]};
const sizeL=(t,l)=>{const s=SIZE[t];return s[Math.min(l,s.length)-1].slice()};
const CHIM={R:[[[5,-3]],[[-8,-3],[8,-3]],[]],C:[[],[],[]],I:[[[8,4]],[[10,-5]],[[-10,-6],[-4,-6]]],F:[[],[]],D:[[]],M:[[]],S:[[]]};
const chimL=(t,l)=>{const c=CHIM[t];return(c[Math.min(l,c.length)-1]||[]).map(p=>p.slice())};

function legacy(g,t,l,seed=1,a=0){
  const r=rng(seed*7919+l*31+t.charCodeAt(0));const[w,h]=size(t,l);const x=-w/2,y=-h/2;
  const roof=rcol(r,PAL.roof);
  g.save();g.lineJoin='round';
  if(t==='R'){
    if(l===1){gable(g,x+1,y+2,w-2,h-4,roof,a);chimneyDraw(g,5,-3,a);bush(g,x-1,y+h-2,2.6,a)}
    else if(l===2){gable(g,x,y+1,w,h-2,roof,a);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-.5,y+1,1,h-2);
      chimneyDraw(g,-8,-3,a);chimneyDraw(g,8,-3,a)}
    else{const fc=PAL.flat[(r()*PAL.flat.length)|0];flatRoof(g,x,y,w,h,fc,a);
      box(g,x+4,y+h-9,7,5,darken(fc,.12),a);box(g,x+w-10,y+4,6,6,'#9fa4a8',a);
      g.fillStyle='rgba(255,255,255,.55)';for(let k=x+3;k<x+w-3;k+=5)g.fillRect(k,y-1.4,3,1.4); // Balkone vorne
      box(g,-3,y-3,6,2.5,'#8a8f94',a,1)}
  }else if(t==='C'){
    const ac=['#c8553d','#3d74c8','#4f9c8f','#d98b3a'][(r()*4)|0];
    if(l===1){gable(g,x+1,y+5,w-2,h-6,roof,a);awning(g,x+2,y,w-4,5,ac,a)}
    else{const fc=PAL.flat[(r()*PAL.flat.length)|0];flatRoof(g,x,y+5,w,h-5,fc,a,l===3?5:4);awning(g,x+1,y,w-2,5,ac,a);
      if(l===2)box(g,x+w-9,y+10,5,5,'#9fa4a8',a);
      else{g.fillStyle='#9fd3f0';g.fillRect(x+5,y+11,w-10,4);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x+5,y+11,w-10,1.2);
        box(g,x+5,y+h-7,5,4,'#9fa4a8',a);box(g,x+w-11,y+h-7,6,4,'#9fa4a8',a)}}
  }else if(t==='I'){
    const gc='#8d9196';
    if(l===1){gable(g,x,y+3,w,h-3,gc,a);g.fillStyle='#4a4f55';g.fillRect(-6,y+1.5,12,2.5);
      circ(g,x+w-3,y+h+1,2.2,'#3f6f9a');circ(g,x+w-7,y+h+1.5,2.2,'#a84a3a');chimneyDraw(g,8,4,a)}
    else if(l===2){shadowRect(g,x,y,w,h,a,5);
      for(let k=0,i=0;k<h;k+=5,i++){g.fillStyle=lit(gc,0,i%2?1:-1,a,1.5);g.fillRect(x,y+k,w,Math.min(5,h-k))}
      g.fillStyle='rgba(159,211,240,.7)';for(let k=2.5;k<h;k+=10)g.fillRect(x+1,y+k,w-2,1.2);
      g.strokeStyle=darken(gc,.4);g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);
      shadowCirc(g,10,-5,3.5,a,6);circ(g,10,-5,3.5,'#9a5a46');circ(g,10,-5,2,'#3a2a24')}
    else{flatRoof(g,x,y,w,h-9,'#a9acaf',a);
      for(const cx of[x+7,x+17]){shadowCirc(g,cx,y+h-4,4.2,a,3);circ(g,cx,y+h-4,4.2,'#dfe2e3');circ(g,cx-1,y+h-5,2.4,'#f2f3f4')}
      for(const cx of[-10,-4]){shadowCirc(g,cx,-6,3,a,7);circ(g,cx,-6,3,'#9a5a46');circ(g,cx,-6,1.7,'#3a2a24')}
      box(g,x+w-12,y+5,8,6,'#8d9196',a)}
  }else if(t==='F'){
    g.fillStyle=PAL.yard;rr(g,x,y,w,h,7);g.fill();stitch(g,x+2.5,y+2.5,w-5,h-5,5);
    if(l===1){gable(g,x+3,y+3,15,h-7,'#a04a32',a,'y');silo(g,x+w-7,y+8,4.6,a);hay(g,x+w-9,y+h-7,a);hay(g,x+w-5,y+h-4,a)}
    else{gable(g,x+3,y+3,15,h-6,'#a04a32',a,'y');gable(g,x+20,y+h-14,13,11,roof,a);chimneyDraw(g,x+30,y+h-11,a);
      silo(g,x+w-8,y+8,5,a);silo(g,x+w-17,y+6,3.6,a);hay(g,x+21,y+h-1.5,a)}
  }else if(t==='D'){
    g.fillStyle=PAL.wood;rr(g,x,y,w,h,2);g.fill();g.fillStyle=PAL.wood2;for(let k=x+3;k<x+w;k+=4)g.fillRect(k,y,1,h);
    gable(g,x+2,y+6,14,11,'#6b4a33',a,'x',3);
    crate(g,x+w-7,y+4,'#c89a5c',a);crate(g,x+w-7,y+11,'#b5854a',a);crate(g,x+w-13,y+h-6,'#d4a866',a);
  }else if(t==='M'){
    g.fillStyle=PAL.stone;rr(g,x,y,w,h,6);g.fill();
    g.save();rr(g,x,y,w,h,6);g.clip();g.strokeStyle=PAL.stone2;g.lineWidth=.8;
    for(let k=4;k<w;k+=4){g.beginPath();g.moveTo(x+k,y);g.lineTo(x+k,y+h);g.stroke();g.beginPath();g.moveTo(x,y+k);g.lineTo(x+w,y+k);g.stroke()}g.restore();
    stitch(g,x+2.5,y+2.5,w-5,h-5,4);
    shadowCirc(g,0,0,6,a,1.5);circ(g,0,0,6,PAL.stone2);circ(g,0,0,4.2,PAL.water2);circ(g,0,0,1.2,'#fff');
    const st=(sx,sy,c)=>{shadowRect(g,sx,sy,10,7,a,2,0);for(let k=0;k<10;k+=2.5){g.fillStyle=(k/2.5)%2?'#f6f1e6':c;g.fillRect(sx+k,sy,2.5,7)}
      g.fillStyle=lit('#ffffff',0,-1,a)==='#ffffff'?'rgba(255,255,255,.22)':'rgba(0,0,0,.12)';g.fillRect(sx,sy,10,3.5)};
    st(x+3,y+3,'#c8553d');st(x+w-13,y+3,'#3d74c8');st(x+3,y+h-10,'#4f9c8f');st(x+w-13,y+h-10,'#d9b74a');
    for(const[px,py,c] of[[-2,-9,'#3a3f44'],[-10,1,'#c8553d'],[9,3,'#3d74c8'],[1,10,'#3a3f44']])person(g,c,px,py);
  }else if(t==='S'){
    g.fillStyle=PAL.stone;g.fillRect(x,y,w,9);g.save();g.strokeStyle=PAL.stone2;g.lineWidth=.8;for(let k=x+4;k<x+w;k+=4){g.beginPath();g.moveTo(k,y);g.lineTo(k,y+9);g.stroke()}g.restore();
    gable(g,x+2,y+8,w-4,12,'#7a5a4a',a);
    box(g,-3.5,y+10.5,7,7,'#d9b74a',a,3);circ(g,0,y+14,2,'#fff');g.strokeStyle='#333';g.lineWidth=.6;g.beginPath();g.moveTo(0,y+14);g.lineTo(0,y+12.6);g.moveTo(0,y+14);g.lineTo(1,y+14);g.stroke();
    g.fillStyle='#9aa0a6';g.fillRect(x,y+h-5,w,5);g.fillStyle='#e8c240';g.fillRect(x,y+h-1.4,w,1.4);
    shadowRect(g,x+6,y+h-5,w-12,4,a,1.5,0);g.fillStyle=lit('#c8cdd1',0,-1,a);g.fillRect(x+6,y+h-5,w-12,4);
  }
  g.restore();
}

