/* ================= Kunstmuseum (Entwurf 1.1.2027) =================
   ART.museum(g,stufe 1-3,seed,a,{t,dyn})  um Ursprung, Front (Eingang, Vorplatz) -y, Garten hinten +y.
   Masse: 64x56, 104x80, 144x104 (ART.museumSize). o.dyn===false = ohne bewegte Teile (Fahnen, Brunnen, Mobile, Glanz auf Glas).
   ART.museumDyn(g,stufe,seed,a,t) zeichnet nur die bewegten Teile (zum Backen des ruhenden Teils).
   ART.kunst(g,id,x,y,w,h,{rahmen}) Kunstwerk von vorn (Wandplatz im Kuratoren-Fenster), id 0-11 (ART.KUNST Namen). */
const MSZ=[[64,56],[104,80],[144,104]];
const KUNST=['Hügellandschaft','Porträt','Stillleben','Abstrakt','Teppichmuster','Meer','Stadtansicht','Sternennacht','Schaf auf der Weide','Kreise','Blumenfeld','Winterwald'];
function museumSize(st){return MSZ[Math.max(1,Math.min(3,st|0))-1]}
function mPlatte(g,w,h,col='#d6cdb6'){g.fillStyle=col;rr(g,-w/2,-h/2,w,h,5);g.fill();stitch(g,-w/2+1.6,-h/2+1.6,w-3.2,h-3.2,4,'rgba(255,250,235,.6)')}
let MREC=null;
function mGlas(g,x,y,w,h,t,dyn){if(MREC){MREC.push([x,y,w,h]);return}g.fillStyle='#3f5260';g.fillRect(x-.8,y-.8,w+1.6,h+1.6);
  const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,'#cfe6ef');gr.addColorStop(1,'#7fb0c8');g.fillStyle=gr;g.fillRect(x,y,w,h);
  g.strokeStyle='rgba(63,82,96,.7)';g.lineWidth=.6;const n=Math.max(1,Math.round(Math.max(w,h)/7));
  for(let k=1;k<n;k++){g.beginPath();if(w>=h){g.moveTo(x+w*k/n,y);g.lineTo(x+w*k/n,y+h)}else{g.moveTo(x,y+h*k/n);g.lineTo(x+w,y+h*k/n)}g.stroke()}
  if(dyn){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const p=((t*.25+x*.013+y*.009)%1)*(w+h+12)-6;g.fillStyle='rgba(255,255,255,.45)';
    g.beginPath();g.moveTo(x+p-4,y);g.lineTo(x+p,y);g.lineTo(x+p-h,y+h);g.lineTo(x+p-h-4,y+h);g.closePath();g.fill();g.restore()}
  else{g.fillStyle='rgba(255,255,255,.32)';g.fillRect(x,y,w,Math.min(1.2,h*.3))}}
function mSockel(g,x,y,a,s=5){shadowRect(g,x-s/2,y-s/2,s,s,a,2,.8);g.fillStyle='#e8e2d2';rr(g,x-s/2,y-s/2,s,s,.8);g.fill();g.strokeStyle='#a89f8a';g.lineWidth=.5;g.stroke()}
// Skulpturen von oben: 0 Bronzefigur, 1 Marmorkugel, 2 Schleife (Edelstahl), 3 Mobile (bewegt), 4 Teppichrolle (Hausgag)
function mSkulptur(g,x,y,k,a,t,dyn){mSockel(g,x,y,a,k===4?7:5);g.save();g.translate(x,y);
  if(k===0){shadowCirc(g,0,-.4,1.6,a,2.2);circ(g,0,-.6,1.5,'#9a6a3f');circ(g,-.3,-.9,.6,'#c79560');circ(g,-1.5,.6,.9,'#8a5a32');circ(g,1.5,.6,.9,'#8a5a32')}
  else if(k===1){shadowCirc(g,0,0,1.9,a,2.2);circ(g,0,0,1.9,'#f2eee4');circ(g,-.6,-.6,.8,'#ffffff')}
  else if(k===2){g.strokeStyle='#b9c4cc';g.lineWidth=1.1;g.beginPath();g.ellipse(0,0,2.2,1.1,.6,0,7);g.stroke();g.strokeStyle='#e8eef2';g.lineWidth=.4;g.stroke();g.strokeStyle='#8f9ba4';g.beginPath();g.ellipse(0,0,1.2,2,-.5,0,7);g.stroke()}
  else if(k===3){g.strokeStyle='#4a4f55';g.lineWidth=.5;const r=dyn?t*.8:0;for(let i=0;i<3;i++){const an=r+i*2.1;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(an)*3.3,Math.sin(an)*3.3);g.stroke();circ(g,Math.cos(an)*3.3,Math.sin(an)*3.3,.9,['#d8453a','#e8c240','#3d74c8'][i])}circ(g,0,0,.6,'#4a4f55')}
  else{g.fillStyle='#c8553d';rr(g,-3,-1.6,6,3.2,1.6);g.fill();g.strokeStyle='#f2d9a0';g.lineWidth=.4;g.beginPath();g.arc(-3+1.6,0,1.1,0,7);g.stroke();g.beginPath();g.arc(-1,0,.5,0,7);g.stroke()}
  g.restore()}
function mFahne(g,x,y,col,a,t,dyn){shadowRect(g,x-.4,y-.4,.8,.8,a,1.6,.4);circ(g,x,y,1,'#8d969e');
  const N=5,top=[],bot=[];for(let k=0;k<=N;k++){const f=k/N,w=dyn?Math.sin(t*4.2-f*5)*(.3+1.4*f):0;top.push([x+f*8,y-2+w]);bot.push([x+f*8,y+2.4+w*.9])}
  g.fillStyle=col;poly(g,[...top,...bot.reverse()]);g.fill();g.strokeStyle=darken(col,.3);g.lineWidth=.35;g.stroke();
  g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x+2.2,y-.4,2.4,1.1)}   // weisser Pinselstrich als Zeichen
function mHecke(g,x,y,w,h,a){shadowRect(g,x,y,w,h,a,1.6,h/2);g.fillStyle='#4f8a46';rr(g,x,y,w,h,h/2);g.fill();g.fillStyle='rgba(255,255,255,.14)';rr(g,x+1,y+.5,w-2,h*.35,h/4);g.fill();stitch(g,x+1,y+1,w-2,h-2,h/2-1,'rgba(255,250,235,.35)')}
function mSchirm(g,x,y,col,a){shadowCirc(g,x,y,3,a,2);circ(g,x,y,3,col);for(let i=0;i<6;i++){const an=i*Math.PI/3;g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(an)*3,y+Math.sin(an)*3);g.stroke()}circ(g,x,y,.5,'#f2efe6')}
function mBeet(g,x,y,w,h,seed){const r=rng(seed);g.fillStyle='#6b4a32';rr(g,x,y,w,h,1.4);g.fill();const cs=['#f2b6c8','#f6d24a','#ffffff','#e8742a','#b8a8e8'];for(let i=0;i<w*h/6;i++)circ(g,x+1+r()*(w-2),y+1+r()*(h-2),.55,cs[(r()*5)|0])}
function mWeg(g,pts,w=4){g.save();g.lineCap='round';g.lineJoin='round';poly(g,pts);g.strokeStyle='#cdbf9c';g.lineWidth=w;g.stroke();g.strokeStyle='rgba(255,250,235,.55)';g.lineWidth=.6;g.setLineDash([2.5,2]);g.lineWidth=.5;g.translate(0,0);g.stroke();g.restore()}
function mBaum(g,x,y,r,seed,a){g.save();g.translate(x,y);tree(g,r,seed,a);g.restore()}
function mStufen(g,x,y,w,n,a){for(let i=0;i<n;i++){g.fillStyle=i%2?'#ddd5c0':'#ece6d6';g.fillRect(x,y-i*2.2-2.2,w,2.2);g.fillStyle='rgba(60,50,30,.18)';g.fillRect(x,y-i*2.2-.6,w,.6)}}
// Kuppel von oben: 16 Keile, Rippen, Laterne
function mKuppel(g,cx,cy,R,a,t,dyn){shadowCirc(g,cx,cy,R,a,4.5);const base='#6f9c95',N=16;
  for(let i=0;i<N;i++){const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2,m=(a0+a1)/2;g.fillStyle=lit(base,Math.cos(m),Math.sin(m),a,1.5);g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,a0,a1);g.closePath();g.fill()}
  g.strokeStyle='rgba(30,55,50,.35)';g.lineWidth=.5;for(let i=0;i<N;i++){const an=i/N*Math.PI*2;g.beginPath();g.moveTo(cx+Math.cos(an)*R*.3,cy+Math.sin(an)*R*.3);g.lineTo(cx+Math.cos(an)*R,cy+Math.sin(an)*R);g.stroke()}
  g.strokeStyle='rgba(255,245,225,.45)';g.lineWidth=.8;g.setLineDash([2.5,2]);g.beginPath();g.arc(cx,cy,R*.68,0,7);g.stroke();g.setLineDash([]);
  g.strokeStyle=darken(base,.4);g.lineWidth=1;g.beginPath();g.arc(cx,cy,R-.5,0,7);g.stroke();
  circ(g,cx,cy,R*.3,'#3f5260');const gr=g.createRadialGradient(cx-1,cy-1,0,cx,cy,R*.27);gr.addColorStop(0,'#eaf6fa');gr.addColorStop(1,'#7fb0c8');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,R*.26,0,7);g.fill();
  if(dyn){const p=Math.sin(t*1.3);g.fillStyle='rgba(255,255,255,.55)';circ(g,cx+p*R*.1-R*.07,cy-R*.09,R*.06,'rgba(255,255,255,.6)')}
  circ(g,cx,cy,1.1,'#d9b74a')}
function mBrunnen(g,x,y,R,a,t,dyn){shadowCirc(g,x,y,R,a,2);circ(g,x,y,R,'#cfc5b0');circ(g,x,y,R-1.4,'#82b9d6');circ(g,x,y,R-1.4,'rgba(95,159,196,.5)');
  if(dyn)for(let k=0;k<3;k++){const p=(t*.5+k/3)%1;g.strokeStyle=`rgba(255,255,255,${.8*(1-p)})`;g.lineWidth=.5;g.beginPath();g.arc(x,y,1.5+p*(R-3),0,7);g.stroke()}
  circ(g,x,y,2,'#e8e2d2');circ(g,x,y,1.1,'#cfe6ef');g.strokeStyle='#a89f8a';g.lineWidth=.6;g.beginPath();g.arc(x,y,R-.3,0,7);g.stroke()}
function museum(g,st,seed,a,o={}){st=Math.max(1,Math.min(3,st|0));const t=o.t||0,dyn=o.dyn!==false,[W,H]=MSZ[st-1],r=rng((seed|0)*31+7);
  const wall='#efe6d2',slate=['#7a8fa6','#8a7f9c','#6f8f8a'][(seed|0)%3],stone='#d9d0bd',flag=['#c8453a','#3d74c8','#e8a83a'];
  if(st===1){mPlatte(g,W,H);
    // Garten hinten: Hecken, Beet, 2 Skulpturen, Baum, Bank
    mHecke(g,-28,17,13,3,a);mHecke(g,15,17,13,3,a);mBeet(g,-10,18,20,5,seed);
    mSkulptur(g,-18,9+13,0,a,t,dyn);mSkulptur(g,18,9+13,dyn?3:1,a,t,dyn);
    mBaum(g,-26,14,9,seed+1,a);
    // Haus
    g.fillStyle=wall;rr(g,-21,-13,42,28,2);g.fill();gable(g,-22,-14,44,30,slate,a,'x',4);
    mGlas(g,-14,-1.2,28,3.4,t,dyn);                            // Oberlichtband auf dem First
    // Vorbau mit Eingangsdach
    shadowRect(g,-6,-21,12,8,a,3,.6);g.fillStyle=wall;rr(g,-6,-21,12,8,1);g.fill();gable(g,-6,-21,12,8,darken(slate,.08),a,'y',0);
    mStufen(g,-7,-21,14,3,a);
    mFahne(g,-27,-20,flag[0],a,t,dyn);
    // Vorplatz: Schild und Bank
    g.fillStyle='#8a6a4a';g.fillRect(12,-25,7,2);g.fillStyle='#f2efe6';g.fillRect(12.6,-24.7,5.8,1.2);
    return}
  if(st===2){mPlatte(g,W,H);
    // Skulpturengarten hinten
    g.fillStyle='#93b866';rr(g,-44,14,88,22,4);g.fill();stitch(g,-42.5,15.5,85,19,3,'rgba(255,250,235,.4)');
    mWeg(g,[[0,14],[0,35]],4);mWeg(g,[[-36,25],[36,25]],3.2);
    mSkulptur(g,-22,22,0,a,t,dyn);mSkulptur(g,22,22,1,a,t,dyn);mSkulptur(g,-22,33-1,2,a,t,dyn);mSkulptur(g,22,32,dyn?3:2,a,t,dyn);
    mBeet(g,-9,29,7,4,seed);mBeet(g,2,29,7,4,seed+2);mBaum(g,-38,24,8,seed+3,a);mBaum(g,38,26,9,seed+4,a);
    // Seitenflügel
    [-1,1].forEach(s=>{const x=s<0?-50:28;g.fillStyle=wall;rr(g,x,-16,22,30,1.5);g.fill();gable(g,x-.5,-16.5,23,31,slate,a,'y',4);mGlas(g,x+9,-10,3.4,18,t,dyn)});
    // Haupttrakt mit Flachdach und drei Oberlichtern
    shadowRect(g,-30,-20,60,36,a,5,1);g.fillStyle=stone;g.fillRect(-30,-20,60,36);flatRoof(g,-30,-20,60,36,'#cfc6b2',a,0);
    mGlas(g,-24,-10,14,18,t,dyn);mGlas(g,-7,-10,14,18,t,dyn);mGlas(g,10,-10,14,18,t,dyn);
    // Portikus mit Giebel
    shadowRect(g,-15,-32,30,12,a,3,.6);g.fillStyle=wall;rr(g,-15,-32,30,12,1);g.fill();gable(g,-16,-32,32,13,darken(stone,.06),a,'x',0);
    g.fillStyle='#b8442e';circ(g,0,-26,2,'#b8442e');circ(g,0,-26,1.1,'#efe6d2');   // Rosette im Giebel (von oben: Dachzier)
    mStufen(g,-14,-32,28,4,a);
    mFahne(g,-36,-34,flag[1],a,t,dyn);mFahne(g,30,-34,flag[0],a,t+.7,dyn);
    mBaum(g,-44,-26,7,seed+5,a);mBaum(g,44,-28,8,seed+6,a);
    return}
  // Stufe 3
  mPlatte(g,W,H);
  // Café-Garten und Skulpturen hinten
  g.fillStyle='#93b866';rr(g,-64,22,128,26,5);g.fill();stitch(g,-62.5,23.5,125,23,4,'rgba(255,250,235,.4)');
  mWeg(g,[[-56,35],[56,35]],3.4);mWeg(g,[[0,22],[0,48]],3.4);
  mSkulptur(g,-44,30,0,a,t,dyn);mSkulptur(g,-22,42,1,a,t,dyn);mSkulptur(g,22,30,2,a,t,dyn);mSkulptur(g,44,42,dyn?3:1,a,t,dyn);mSkulptur(g,0,41,4,a,t,dyn);
  [[-8,30,'#d8453a'],[9,40,'#e8a83a'],[-12,43,'#3d74c8']].forEach(([x,y,c])=>{mSchirm(g,x+(x<0?-22:22)*0,y,c,a)});
  mBaum(g,-58,30,9,seed+1,a);mBaum(g,58,32,9,seed+2,a);mBaum(g,-60,44,7,seed+3,a);
  // Flügel mit Glasanbau (links Ausstellung, rechts Glashalle)
  g.fillStyle=wall;rr(g,-70,-18,34,36,1.5);g.fill();gable(g,-70.5,-18.5,35,37,slate,a,'y',4);mGlas(g,-54,-12,3.6,24,t,dyn);
  shadowRect(g,36,-18,34,36,a,5,1);g.fillStyle='#8aa8b6';g.fillRect(36,-18,34,36);mGlas(g,38,-16,30,32,t,dyn);
  // Haupttrakt + Trommel + Kuppel
  shadowRect(g,-36,-22,72,42,a,5,1);g.fillStyle=stone;g.fillRect(-36,-22,72,42);flatRoof(g,-36,-22,72,42,'#cfc6b2',a,0);
  mGlas(g,-31,-14,14,26,t,dyn);mGlas(g,17,-14,14,26,t,dyn);
  shadowRect(g,-19,-21,38,38,a,4,2);g.fillStyle='#e8e0cc';rr(g,-19,-21,38,38,2);g.fill();stitch(g,-17.5,-19.5,35,35,1.5,'rgba(120,100,70,.4)');
  mKuppel(g,0,-2,15.5,a,t,dyn);
  // Portikus-Vorbau
  shadowRect(g,-18,-36,36,15,a,3,.6);g.fillStyle=wall;rr(g,-18,-36,36,15,1);g.fill();gable(g,-19,-36,38,16,darken(stone,.06),a,'x',0);
  circ(g,0,-29,2.4,'#b8442e');circ(g,0,-29,1.3,'#efe6d2');
  mStufen(g,-16,-36,32,5,a);
  // Vorplatz: Brunnen, Grossskulptur, Fahnen
  mBrunnen(g,0,-41,7,a,t,dyn);
  mSockel(g,-34,-44,a,7);g.save();g.translate(-34,-44);shadowCirc(g,0,0,2.4,a,2.4);circ(g,0,0,2.4,'#9a6a3f');circ(g,-.6,-.8,1,'#c79560');g.restore();
  mSockel(g,34,-44,a,7);g.save();g.translate(34,-44);shadowCirc(g,0,0,2.4,a,2.4);circ(g,0,0,2.4,'#f2eee4');circ(g,-.7,-.7,1,'#fff');g.restore();
  [-52,-40,40,52].forEach((x,i)=>mFahne(g,x-4,-38,flag[i%3],a,t+i*.5,dyn));
  }
// Nachtlicht: warmes Licht aus den Oberlichtern (nach ART.nightTint zeichnen, gleiche Transformation wie museum)
function museumLicht(g,st,seed,a,t=0){const rec=MREC=[];try{museum(g,st,seed,a,{t,dyn:false})}finally{MREC=null}
  rec.forEach(([x,y,w,h])=>{const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,'#fff3c0');gr.addColorStop(1,'#f2c46a');g.fillStyle='#3f5260';g.fillRect(x-.8,y-.8,w+1.6,h+1.6);g.fillStyle=gr;g.fillRect(x,y,w,h);
    g.strokeStyle='rgba(120,80,30,.5)';g.lineWidth=.6;const n=Math.max(1,Math.round(Math.max(w,h)/7));for(let k=1;k<n;k++){g.beginPath();if(w>=h){g.moveTo(x+w*k/n,y);g.lineTo(x+w*k/n,y+h)}else{g.moveTo(x,y+h*k/n);g.lineTo(x+w,y+h*k/n)}g.stroke()}
    glow(g,x+w/2,y+h/2,Math.max(w,h)*.9,'#ffd98a',.6)})}
function museumDyn(g,st,seed,a,t){museum(g,st,seed,a,{t,dyn:true})}

// ---------- Kunstwerke von vorn (für Wandplätze) ----------
function kunst(g,id,x,y,w,h,o={}){id=((id%12)+12)%12;const r=rng(id*97+5);g.save();
  if(o.rahmen!==false){g.fillStyle='rgba(30,30,20,.28)';g.fillRect(x+1.4,y+1.6,w,h)}
  const fr=['#c9a04a','#8a5a32','#2f3a40','#d8d0bc'][id%4],fw=Math.max(1.4,Math.min(w,h)*.07);
  if(o.rahmen!==false){g.fillStyle=fr;g.fillRect(x,y,w,h);g.fillStyle=lighten(fr,.3);g.fillRect(x,y,w,.8);g.fillRect(x,y,.8,h);x+=fw;y+=fw;w-=fw*2;h-=fw*2;g.fillStyle='#f2ecd8';g.fillRect(x-.6,y-.6,w+1.2,h+1.2)}
  g.beginPath();g.rect(x,y,w,h);g.clip();const c=(px,py,pr,col)=>{g.fillStyle=col;g.beginPath();g.arc(x+px*w,y+py*h,pr*Math.min(w,h),0,7);g.fill()};
  const P=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([px,py],i)=>i?g.lineTo(x+px*w,y+py*h):g.moveTo(x+px*w,y+py*h));g.closePath();g.fill()};
  const R=(px,py,pw,ph,col)=>{g.fillStyle=col;g.fillRect(x+px*w,y+py*h,pw*w,ph*h)};
  if(id===0){R(0,0,1,1,'#bfe0ee');c(.78,.22,.13,'#f8dc6a');P([[0,.62],[.3,.38],[.55,.6],[.8,.42],[1,.6],[1,1],[0,1]],'#7fa651');P([[0,.78],[.4,.62],[1,.8],[1,1],[0,1]],'#5f8f46');R(.42,.7,.1,.09,'#c8553d')}
  else if(id===1){R(0,0,1,1,'#3f4a55');P([[.18,1],[.22,.72],[.5,.62],[.78,.72],[.82,1]],'#b5654a');c(.5,.42,.2,'#f0cfae');P([[.3,.36],[.34,.16],[.5,.08],[.66,.16],[.7,.36],[.62,.24],[.38,.24]],'#5a3a28');c(.43,.42,.025,'#3a2a22');c(.57,.42,.025,'#3a2a22');R(.44,.54,.12,.02,'#a8483a')}
  else if(id===2){R(0,0,1,1,'#d8c79a');R(0,.7,1,.3,'#8a6a4a');P([[.4,.72],[.44,.38],[.56,.38],[.6,.72]],'#4f7fb8');for(let i=0;i<5;i++)c(.5+(r()-.5)*.3,.26+(r()-.5)*.16,.07,['#e0584a','#f6d24a','#ffffff','#e8742a','#b8a8e8'][i]);c(.2,.72,.09,'#d8453a');c(.3,.74,.08,'#e8c240');c(.78,.74,.09,'#8fb04a')}
  else if(id===3){R(0,0,1,1,'#f2efe6');R(.05,.06,.42,.5,'#d8453a');R(.6,.1,.35,.2,'#3d74c8');R(.5,.66,.45,.28,'#f2c43a');g.fillStyle='#26323c';g.fillRect(x+.5*w-.5,y,1.2,h);g.fillRect(x,y+.6*h,w,1.2);g.fillRect(x+.07*w,y+.62*h,1.1,.36*h)}
  else if(id===4){const cs=['#c8553d','#e8c240','#4f9c8f','#3d74c8','#efe6d2'];for(let i=0;i<8;i++)R(0,i/8,1,1/8,cs[i%5]);g.strokeStyle='rgba(255,250,235,.7)';g.lineWidth=.5;g.setLineDash([2,1.5]);for(let i=1;i<8;i++){g.beginPath();g.moveTo(x,y+h*i/8);g.lineTo(x+w,y+h*i/8);g.stroke()}g.setLineDash([]);g.strokeStyle='rgba(0,0,0,.18)';for(let i=0;i<6;i++){g.beginPath();g.moveTo(x+w*i/6,y);g.lineTo(x+w*i/6,y+h);g.stroke()}}
  else if(id===5){R(0,0,1,.4,'#cfe6ef');R(0,.4,1,.6,'#4f8fb8');g.strokeStyle='#cfe6ef';g.lineWidth=.6;for(let i=0;i<5;i++){g.beginPath();for(let k=0;k<=12;k++){const px=x+w*k/12,py=y+h*(.5+i*.1)+Math.sin(k*1.4+i)*h*.02;k?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()}P([[.3,.52],[.7,.52],[.6,.62],[.4,.62]],'#c8553d');R(.49,.3,.02,.22,'#4a4f55');P([[.51,.3],[.51,.5],[.68,.5]],'#f2efe6');c(.2,.15,.08,'#f8dc6a')}
  else if(id===6){R(0,0,1,1,'#26323c');c(.8,.2,.08,'#f2efe6');for(let i=0;i<6;i++){const bx=i/6,bh=.3+r()*.4;R(bx,1-bh,1/6-.01,bh,['#4a5866','#56657a','#3f4a55'][i%3]);for(let k=0;k<4;k++)if(r()>.4)R(bx+.03,1-bh+.05+k*.12,.04,.05,'#f6d24a')}}
  else if(id===7){R(0,0,1,1,'#26305e');for(let i=0;i<10;i++)c(r(),r()*.6,.012,'#f6e9a0');c(.3,.3,.12,'#f8dc6a');c(.36,.27,.1,'#26305e');P([[0,.82],[.3,.7],[.6,.78],[1,.66],[1,1],[0,1]],'#1a2040');for(let i=0;i<3;i++)R(.15+i*.3,.8,.06,.06,'#f6d24a')}
  else if(id===8){R(0,0,1,1,'#a6d07a');R(0,0,1,.3,'#bfe0ee');c(.45,.62,.2,'#f4f1e6');c(.8,.6,.09,'#3a3a3a');c(.48,.55,.12,'#ffffff');R(.3,.8,.03,.15,'#3a3a3a');R(.6,.8,.03,.15,'#3a3a3a');c(.3,.4,.02,'#f6d24a')}
  else if(id===9){R(0,0,1,1,'#efe6d2');const cs=['#d8453a','#e8a83a','#4f9c8f','#3d74c8','#8a6aa8'];for(let i=0;i<5;i++)c(.5,.5,.46-i*.09,cs[i])}
  else if(id===10){R(0,0,1,1,'#7fa651');for(let i=0;i<40;i++)c(r(),r(),.025,['#f6d24a','#ffffff','#f6b6c8','#e8742a','#b8a8e8'][i%5]);R(0,0,1,.18,'#bfe0ee')}
  else{R(0,0,1,1,'#dfeaf2');P([[0,.7],[.4,.55],[.7,.66],[1,.5],[1,1],[0,1]],'#ffffff');for(let i=0;i<5;i++){const tx=.12+i*.19,ty=.62+(i%2)*.14;P([[tx,ty-.3],[tx-.07,ty],[tx+.07,ty]],'#3f7f55');P([[tx,ty-.3],[tx-.04,ty-.16],[tx+.04,ty-.16]],'#f4f8fa')}}
  g.restore()}
