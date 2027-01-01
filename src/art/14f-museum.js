/* ================= Kunstmuseum (Philipp 1.1.2027) =================
   ART.museum(g,stufe 1-3,seed,a,{t,dyn})  um Ursprung, Front (Eingang, Vorplatz) -y, Garten hinten +y.
   Masse: 64x56, 104x80, 144x104 (ART.museumSize). o.dyn===false = ruhiges Bild ohne bewegte Teile (Fahnentuch, Brunnenringe, Mobile, Glanz auf Glas, Kuppelglanz).
   ART.museumDyn(g,stufe,a,t) zeichnet nur die bewegten Teile (gleiche Transformation wie museum), ART.museumLicht(g,stufe,a,t) Nachtlicht aus den Oberlichtern.
   Im Spiel: ART.building(g,'MK',stufe,seed,a) = ruhiges Bild (VAR['MK1'..'MK3']).
   ART.kunst(g,id,x,y,w,h) gewebter Wandteppich (12 Meisterwerke, ART.KUNST_INFO: Werk, Künstler, Wirkung e/v, Saal). */
const MSZ=[[64,56],[104,80],[144,104]];
const MLAY=[[1,1],[1,1],[1,1]];
let MREC=null;const MDYN={};
function museumSize(st){return MSZ[Math.max(1,Math.min(3,st|0))-1]}
function mPlatte(g,w,h,col='#d6cdb6'){g.fillStyle=col;rr(g,-w/2,-h/2,w,h,5);g.fill();stitch(g,-w/2+1.6,-h/2+1.6,w-3.2,h-3.2,4,'rgba(255,250,235,.6)')}
function mGlint(g,x,y,w,h,t){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const p=((t*.25+x*.013+y*.009)%1)*(w+h+12)-6;g.fillStyle='rgba(255,255,255,.45)';
  g.beginPath();g.moveTo(x+p-4,y);g.lineTo(x+p,y);g.lineTo(x+p-h,y+h);g.lineTo(x+p-h-4,y+h);g.closePath();g.fill();g.restore()}
function mGlas(g,x,y,w,h,t,dyn){if(MREC)MREC.glas.push([x,y,w,h]);g.fillStyle='#3f5260';g.fillRect(x-.8,y-.8,w+1.6,h+1.6);
  const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,'#cfe6ef');gr.addColorStop(1,'#7fb0c8');g.fillStyle=gr;g.fillRect(x,y,w,h);
  g.strokeStyle='rgba(63,82,96,.7)';g.lineWidth=.6;const n=Math.max(1,Math.round(Math.max(w,h)/7));
  for(let k=1;k<n;k++){g.beginPath();if(w>=h){g.moveTo(x+w*k/n,y);g.lineTo(x+w*k/n,y+h)}else{g.moveTo(x,y+h*k/n);g.lineTo(x+w,y+h*k/n)}g.stroke()}
  g.fillStyle='rgba(255,255,255,.32)';g.fillRect(x,y,w,Math.min(1.2,h*.3));if(dyn!==false)mGlint(g,x,y,w,h,t)}
function mSockel(g,x,y,a,s=5){shadowRect(g,x-s/2,y-s/2,s,s,a,2,.8);g.fillStyle='#e8e2d2';rr(g,x-s/2,y-s/2,s,s,.8);g.fill();g.strokeStyle='#a89f8a';g.lineWidth=.5;g.stroke()}
const MOBC=['#d8453a','#e8c240','#3d74c8'];
function mMobile(g,t){g.strokeStyle='#4a4f55';g.lineWidth=.5;for(let i=0;i<3;i++){const an=t*.8+i*2.1,cx=Math.cos(an)*3.3,cy=Math.sin(an)*3.3;g.beginPath();g.moveTo(0,0);g.lineTo(cx,cy);g.stroke();circ(g,cx,cy,.9,MOBC[i])}circ(g,0,0,.6,'#4a4f55')}
// Skulpturen von oben: 0 Bronzefigur, 1 Marmorkugel, 2 Schleife (Edelstahl), 3 Mobile (bewegt), 4 Teppichrolle (Hausgag)
function mSkulptur(g,x,y,k,a,t,dyn){mSockel(g,x,y,a,k===4?7:5);g.save();g.translate(x,y);
  if(k===0){shadowCirc(g,0,-.4,1.6,a,2.2);circ(g,0,-.6,1.5,'#9a6a3f');circ(g,-.3,-.9,.6,'#c79560');circ(g,-1.5,.6,.9,'#8a5a32');circ(g,1.5,.6,.9,'#8a5a32')}
  else if(k===1){shadowCirc(g,0,0,1.9,a,2.2);circ(g,0,0,1.9,'#f2eee4');circ(g,-.6,-.6,.8,'#ffffff')}
  else if(k===2){g.strokeStyle='#b9c4cc';g.lineWidth=1.1;g.beginPath();g.ellipse(0,0,2.2,1.1,.6,0,7);g.stroke();g.strokeStyle='#e8eef2';g.lineWidth=.4;g.stroke();g.strokeStyle='#8f9ba4';g.beginPath();g.ellipse(0,0,1.2,2,-.5,0,7);g.stroke()}
  else if(k===3){if(MREC)MREC.mobile.push([x,y]);if(dyn!==false)mMobile(g,t);else circ(g,0,0,.6,'#4a4f55')}
  else{g.fillStyle='#c8553d';rr(g,-3,-1.6,6,3.2,1.6);g.fill();g.strokeStyle='#f2d9a0';g.lineWidth=.4;g.beginPath();g.arc(-3+1.6,0,1.1,0,7);g.stroke();g.beginPath();g.arc(-1,0,.5,0,7);g.stroke()}
  g.restore()}
function mTuch(g,x,y,col,t){const N=5,top=[],bot=[];for(let k=0;k<=N;k++){const f=k/N,w=Math.sin(t*4.2-f*5)*(.3+1.4*f);top.push([x+f*8,y-2+w]);bot.push([x+f*8,y+2.4+w*.9])}
  g.fillStyle=col;poly(g,[...top,...bot.reverse()]);g.fill();g.strokeStyle=darken(col,.3);g.lineWidth=.35;g.stroke();g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x+2.2,y-.4+Math.sin(t*4.2-.5)*.6,2.4,1.1)}
function mFahne(g,x,y,col,a,t,dyn,ph=0){shadowRect(g,x-.4,y-.4,.8,.8,a,1.6,.4);circ(g,x,y,1,'#8d969e');if(MREC)MREC.fahne.push([x,y,col,ph]);if(dyn!==false)mTuch(g,x,y,col,t+ph)}
function mHecke(g,x,y,w,h,a){shadowRect(g,x,y,w,h,a,1.6,h/2);g.fillStyle='#4f8a46';rr(g,x,y,w,h,h/2);g.fill();g.fillStyle='rgba(255,255,255,.14)';rr(g,x+1,y+.5,w-2,h*.35,h/4);g.fill();stitch(g,x+1,y+1,w-2,h-2,h/2-1,'rgba(255,250,235,.35)')}
function mSchirm(g,x,y,col,a){shadowCirc(g,x,y,3,a,2);circ(g,x,y,3,col);for(let i=0;i<6;i++){const an=i*Math.PI/3;g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(an)*3,y+Math.sin(an)*3);g.stroke()}circ(g,x,y,.5,'#f2efe6')}
function mBeet(g,x,y,w,h,seed){const r=rng(seed);g.fillStyle='#6b4a32';rr(g,x,y,w,h,1.4);g.fill();const cs=['#f2b6c8','#f6d24a','#ffffff','#e8742a','#b8a8e8'];for(let i=0;i<w*h/6;i++)circ(g,x+1+r()*(w-2),y+1+r()*(h-2),.55,cs[(r()*5)|0])}
function mWeg(g,pts,w=4){g.save();g.lineCap='round';g.lineJoin='round';poly(g,pts);g.strokeStyle='#cdbf9c';g.lineWidth=w;g.stroke();g.strokeStyle='rgba(255,250,235,.55)';g.setLineDash([2.5,2]);g.lineWidth=.5;g.stroke();g.restore()}
function mBaum(g,x,y,r,seed,a){g.save();g.translate(x,y);tree(g,r,seed,a);g.restore()}
function mStufen(g,x,y,w,n,a){for(let i=0;i<n;i++){g.fillStyle=i%2?'#ddd5c0':'#ece6d6';g.fillRect(x,y-i*2.2-2.2,w,2.2);g.fillStyle='rgba(60,50,30,.18)';g.fillRect(x,y-i*2.2-.6,w,.6)}}
function mKuppelGlanz(g,cx,cy,R,t){const p=Math.sin(t*1.3);circ(g,cx+p*R*.1-R*.07,cy-R*.09,R*.06,'rgba(255,255,255,.6)')}
function mKuppel(g,cx,cy,R,a,t,dyn){if(MREC)MREC.kuppel.push([cx,cy,R]);shadowCirc(g,cx,cy,R,a,4.5);const base='#6f9c95',N=16;
  for(let i=0;i<N;i++){const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2,m=(a0+a1)/2;g.fillStyle=lit(base,Math.cos(m),Math.sin(m),a,1.5);g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,a0,a1);g.closePath();g.fill()}
  g.strokeStyle='rgba(30,55,50,.35)';g.lineWidth=.5;for(let i=0;i<N;i++){const an=i/N*Math.PI*2;g.beginPath();g.moveTo(cx+Math.cos(an)*R*.3,cy+Math.sin(an)*R*.3);g.lineTo(cx+Math.cos(an)*R,cy+Math.sin(an)*R);g.stroke()}
  g.strokeStyle='rgba(255,245,225,.45)';g.lineWidth=.8;g.setLineDash([2.5,2]);g.beginPath();g.arc(cx,cy,R*.68,0,7);g.stroke();g.setLineDash([]);
  g.strokeStyle=darken(base,.4);g.lineWidth=1;g.beginPath();g.arc(cx,cy,R-.5,0,7);g.stroke();
  circ(g,cx,cy,R*.3,'#3f5260');const gr=g.createRadialGradient(cx-1,cy-1,0,cx,cy,R*.27);gr.addColorStop(0,'#eaf6fa');gr.addColorStop(1,'#7fb0c8');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,R*.26,0,7);g.fill();
  if(dyn!==false)mKuppelGlanz(g,cx,cy,R,t);circ(g,cx,cy,1.1,'#d9b74a')}
function mRinge(g,x,y,R,t){for(let k=0;k<3;k++){const p=(t*.5+k/3)%1;g.strokeStyle=`rgba(255,255,255,${.8*(1-p)})`;g.lineWidth=.5;g.beginPath();g.arc(x,y,1.5+p*(R-3),0,7);g.stroke()}}
function mBrunnen(g,x,y,R,a,t,dyn){if(MREC)MREC.brunnen.push([x,y,R]);shadowCirc(g,x,y,R,a,2);circ(g,x,y,R,'#cfc5b0');circ(g,x,y,R-1.4,'#82b9d6');circ(g,x,y,R-1.4,'rgba(95,159,196,.5)');
  if(dyn!==false)mRinge(g,x,y,R,t);circ(g,x,y,2,'#e8e2d2');circ(g,x,y,1.1,'#cfe6ef');g.strokeStyle='#a89f8a';g.lineWidth=.6;g.beginPath();g.arc(x,y,R-.3,0,7);g.stroke()}
function museum(g,st,seed,a,o={}){st=Math.max(1,Math.min(3,st|0));const t=o.t||0,dyn=o.dyn!==false,[W,H]=MSZ[st-1];
  const wall='#efe6d2',slate=['#7a8fa6','#8a7f9c','#6f8f8a'][(seed|0)%3],stone='#d9d0bd',flag=['#c8453a','#3d74c8','#e8a83a'];
  if(st===1){mPlatte(g,W,H);
    mHecke(g,-28,17,13,3,a);mHecke(g,15,17,13,3,a);mBeet(g,-10,18,20,5,seed);
    mSkulptur(g,-18,22,0,a,t,dyn);mSkulptur(g,18,22,3,a,t,dyn);
    mBaum(g,-26,14,9,seed+1,a);
    g.fillStyle=wall;rr(g,-21,-13,42,28,2);g.fill();gable(g,-22,-14,44,30,slate,a,'x',4);
    mGlas(g,-14,-1.2,28,3.4,t,dyn);
    shadowRect(g,-6,-21,12,8,a,3,.6);g.fillStyle=wall;rr(g,-6,-21,12,8,1);g.fill();gable(g,-6,-21,12,8,darken(slate,.08),a,'y',0);
    mStufen(g,-7,-21,14,3,a);
    mFahne(g,-27,-20,flag[0],a,t,dyn);
    g.fillStyle='#8a6a4a';g.fillRect(12,-25,7,2);g.fillStyle='#f2efe6';g.fillRect(12.6,-24.7,5.8,1.2);
    return}
  if(st===2){mPlatte(g,W,H);
    g.fillStyle='#93b866';rr(g,-44,14,88,22,4);g.fill();stitch(g,-42.5,15.5,85,19,3,'rgba(255,250,235,.4)');
    mWeg(g,[[0,14],[0,35]],4);mWeg(g,[[-36,25],[36,25]],3.2);
    mSkulptur(g,-22,22,0,a,t,dyn);mSkulptur(g,22,22,1,a,t,dyn);mSkulptur(g,-22,32,2,a,t,dyn);mSkulptur(g,22,32,3,a,t,dyn);
    mBeet(g,-9,29,7,4,seed);mBeet(g,2,29,7,4,seed+2);mBaum(g,-38,24,8,seed+3,a);mBaum(g,38,26,9,seed+4,a);
    [-1,1].forEach(s=>{const x=s<0?-50:28;g.fillStyle=wall;rr(g,x,-16,22,30,1.5);g.fill();gable(g,x-.5,-16.5,23,31,slate,a,'y',4);mGlas(g,x+9,-10,3.4,18,t,dyn)});
    shadowRect(g,-30,-20,60,36,a,5,1);g.fillStyle=stone;g.fillRect(-30,-20,60,36);flatRoof(g,-30,-20,60,36,'#cfc6b2',a,0);
    mGlas(g,-24,-10,14,18,t,dyn);mGlas(g,-7,-10,14,18,t,dyn);mGlas(g,10,-10,14,18,t,dyn);
    shadowRect(g,-15,-32,30,12,a,3,.6);g.fillStyle=wall;rr(g,-15,-32,30,12,1);g.fill();gable(g,-16,-32,32,13,darken(stone,.06),a,'x',0);
    circ(g,0,-26,2,'#b8442e');circ(g,0,-26,1.1,'#efe6d2');
    mStufen(g,-14,-32,28,4,a);
    mFahne(g,-36,-34,flag[1],a,t,dyn);mFahne(g,30,-34,flag[0],a,t,dyn,.7);
    mBaum(g,-44,-26,7,seed+5,a);mBaum(g,44,-28,8,seed+6,a);
    return}
  mPlatte(g,W,H);
  g.fillStyle='#93b866';rr(g,-64,22,128,26,5);g.fill();stitch(g,-62.5,23.5,125,23,4,'rgba(255,250,235,.4)');
  mWeg(g,[[-56,35],[56,35]],3.4);mWeg(g,[[0,22],[0,48]],3.4);
  mSkulptur(g,-44,30,0,a,t,dyn);mSkulptur(g,-22,42,1,a,t,dyn);mSkulptur(g,22,30,2,a,t,dyn);mSkulptur(g,44,42,3,a,t,dyn);mSkulptur(g,0,41,4,a,t,dyn);
  [[-8,30,'#d8453a'],[9,40,'#e8a83a'],[-12,43,'#3d74c8']].forEach(([x,y,c])=>mSchirm(g,x,y,c,a));
  mBaum(g,-58,30,9,seed+1,a);mBaum(g,58,32,9,seed+2,a);mBaum(g,-60,44,7,seed+3,a);
  g.fillStyle=wall;rr(g,-70,-18,34,36,1.5);g.fill();gable(g,-70.5,-18.5,35,37,slate,a,'y',4);mGlas(g,-54,-12,3.6,24,t,dyn);
  shadowRect(g,36,-18,34,36,a,5,1);g.fillStyle='#8aa8b6';g.fillRect(36,-18,34,36);mGlas(g,38,-16,30,32,t,dyn);
  shadowRect(g,-36,-22,72,42,a,5,1);g.fillStyle=stone;g.fillRect(-36,-22,72,42);flatRoof(g,-36,-22,72,42,'#cfc6b2',a,0);
  mGlas(g,-31,-14,14,26,t,dyn);mGlas(g,17,-14,14,26,t,dyn);
  shadowRect(g,-19,-21,38,38,a,4,2);g.fillStyle='#e8e0cc';rr(g,-19,-21,38,38,2);g.fill();stitch(g,-17.5,-19.5,35,35,1.5,'rgba(120,100,70,.4)');
  mKuppel(g,0,-2,15.5,a,t,dyn);
  shadowRect(g,-18,-36,36,15,a,3,.6);g.fillStyle=wall;rr(g,-18,-36,36,15,1);g.fill();gable(g,-19,-36,38,16,darken(stone,.06),a,'x',0);
  circ(g,0,-29,2.4,'#b8442e');circ(g,0,-29,1.3,'#efe6d2');
  mStufen(g,-16,-36,32,5,a);
  mBrunnen(g,0,-41,7,a,t,dyn);
  mSockel(g,-34,-44,a,7);g.save();g.translate(-34,-44);shadowCirc(g,0,0,2.4,a,2.4);circ(g,0,0,2.4,'#9a6a3f');circ(g,-.6,-.8,1,'#c79560');g.restore();
  mSockel(g,34,-44,a,7);g.save();g.translate(34,-44);shadowCirc(g,0,0,2.4,a,2.4);circ(g,0,0,2.4,'#f2eee4');circ(g,-.7,-.7,1,'#fff');g.restore();
  [-52,-40,40,52].forEach((x,i)=>mFahne(g,x-4,-38,flag[i%3],a,t,dyn,i*.5))}
/* Liste der bewegten Teile je Stufe (einmal aufgezeichnet) */
function mList(st){if(MDYN[st])return MDYN[st];const c=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(8,8):document.createElement('canvas');
  MREC={glas:[],fahne:[],brunnen:[],mobile:[],kuppel:[]};try{museum(c.getContext('2d'),st,1,0,{dyn:false})}finally{const r=MREC;MREC=null;MDYN[st]=r}return MDYN[st]}
function museumDyn(g,st,a,t){const L=mList(st);
  L.glas.forEach(([x,y,w,h])=>mGlint(g,x,y,w,h,t));L.fahne.forEach(([x,y,col,ph])=>mTuch(g,x,y,col,t+ph));
  L.brunnen.forEach(([x,y,R])=>mRinge(g,x,y,R,t));L.mobile.forEach(([x,y])=>{g.save();g.translate(x,y);mMobile(g,t);g.restore()});L.kuppel.forEach(([cx,cy,R])=>mKuppelGlanz(g,cx,cy,R,t))}
// Nachtlicht: warmes Licht aus den Oberlichtern (nach ART.nightTint zeichnen, gleiche Transformation wie museum)
function museumLicht(g,st,a,t=0){mList(st).glas.forEach(([x,y,w,h])=>{const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,'#fff3c0');gr.addColorStop(1,'#f2c46a');g.fillStyle='#3f5260';g.fillRect(x-.8,y-.8,w+1.6,h+1.6);g.fillStyle=gr;g.fillRect(x,y,w,h);
    g.strokeStyle='rgba(120,80,30,.5)';g.lineWidth=.6;const n=Math.max(1,Math.round(Math.max(w,h)/7));for(let k=1;k<n;k++){g.beginPath();if(w>=h){g.moveTo(x+w*k/n,y);g.lineTo(x+w*k/n,y+h)}else{g.moveTo(x,y+h*k/n);g.lineTo(x+w,y+h*k/n)}g.stroke()}
    glow(g,x+w/2,y+h/2,Math.max(w,h)*.9,'#ffd98a',.6)})}
for(let st=1;st<=3;st++)VAR['MK'+st]=[r=>{const sd=Math.floor(r()*9000)+1,[w,h]=MSZ[st-1];return{w,h,chim:[],draw:(g,a)=>museum(g,st,sd,a,{dyn:false})}}];

// ---------- Kunstwerke = gewebte Wandteppiche (Stil: Kreuzstich aus Filzfeldern) ----------
// Jedes Werk hat eine eigene Wirkung auf die Stadt; Saal-Thema: N Natur, H Handwerk, S Stadt.
const KUNST_INFO=[
 {n:'Früchtekorb',k:'Caravaggio',j:'um 1599',tod:1610,saal:'A',w:'Lager fassen 10 % mehr',e:'lager',v:0.1},
 {n:'Bacchus',k:'Caravaggio',j:'um 1596',tod:1610,saal:'A',w:'Steuern 2 % höher',e:'steuer',v:0.02},
 {n:'Berufung des Matthäus',k:'Caravaggio',j:'1600',tod:1610,saal:'A',w:'Neue Häuser wachsen 3 % schneller',e:'wachstum',v:0.03},
 {n:'Die grosse Welle',k:'Hokusai',j:'um 1831',tod:1849,saal:'N',w:'Exportboot zahlt 10 % mehr',e:'export',v:0.1},
 {n:'Sternennacht',k:'Van Gogh',j:'1889',tod:1890,saal:'N',w:'Steuern 2 % höher',e:'steuer',v:0.02},
 {n:'Mädchen mit dem Perlenohrring',k:'Vermeer',j:'um 1665',tod:1675,saal:'A',w:'Mehr Besucher fahren zum Museum',e:'besuch',v:1},
 {n:'Der Kuss',k:'Klimt',j:'1908',tod:1918,saal:'M',w:'Neue Häuser wachsen 2 % schneller',e:'wachstum',v:0.02},
 {n:'Seerosen',k:'Monet',j:'1906',tod:1926,saal:'N',w:'Parks entstehen häufiger',e:'park',v:1},
 {n:'Mona Lisa',k:'Leonardo da Vinci',j:'um 1503',tod:1519,saal:'A',w:'Viele Besucher fahren zum Museum',e:'besuch',v:2},
 {n:'Der Schrei',k:'Munch',j:'1893',tod:1944,saal:'M',w:'Lager fassen 5 % mehr',e:'lager',v:0.05},
 {n:'Sonntagnachmittag auf der Grande Jatte',k:'Seurat',j:'1884',tod:1891,saal:'N',w:'Parks bringen 3 % mehr Steuern',e:'parksteuer',v:0.03},
 {n:'Sonnenblumen',k:'Van Gogh',j:'1888',tod:1890,saal:'N',w:'Höfe ernten 5 % mehr',e:'ernte',v:0.05}];
const KUNST_SAAL={A:'Alte Meister',N:'Natur und Licht',M:'Moderne'};
const KUNSTCACHE=new Map();
function kunstBild(g,id,x,y,w,h){const r=rng(id*97+5);g.save();
  g.beginPath();g.rect(x,y,w,h);g.clip();const c=(px,py,pr,col)=>{g.fillStyle=col;g.beginPath();g.arc(x+px*w,y+py*h,pr*Math.min(w,h),0,7);g.fill()};
  const P=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([px,py],i)=>i?g.lineTo(x+px*w,y+py*h):g.moveTo(x+px*w,y+py*h));g.closePath();g.fill()};
  const R=(px,py,pw,ph,col)=>{g.fillStyle=col;g.fillRect(x+px*w,y+py*h,pw*w,ph*h)};
  const E=(px,py,rx,ry,col,rot=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x+px*w,y+py*h,rx*w,ry*h,rot,0,7);g.fill()};
  const W=(cols,amp,fr,y0,hh)=>{for(let k=0;k<cols.length;k++){g.fillStyle=cols[k];g.beginPath();g.moveTo(x,y+(y0+hh*(k+1)/cols.length)*h);for(let i=0;i<=20;i++)g.lineTo(x+i/20*w,y+(y0+hh*k/cols.length+Math.sin(i*fr+k)*amp)*h);g.lineTo(x+w,y+(y0+hh*(k+1)/cols.length)*h);g.closePath();g.fill()}};
  if(id===0){R(0,0,1,1,'#dcc88e');R(0,.78,1,.22,'#6b4a2a');E(.5,.66,.34,.15,'#8a5a32');R(.18,.5,.64,.16,'#a8743e');for(let i=0;i<8;i++)R(.2+i*.075,.5,.012,.16,'#7a5028');E(.38,.44,.1,.1,'#c8382c');E(.5,.4,.09,.09,'#d8523a');E(.62,.45,.09,.09,'#b8302a');E(.3,.5,.08,.07,'#e0a83a');E(.72,.5,.07,.08,'#a8b84a');for(let i=0;i<7;i++)c(.46+(i%3)*.05,.36+(i/3|0)*.04,.025,'#5a2a5a');P([[.14,.42],[.24,.3],[.28,.44]],'#6f8f3a');P([[.86,.36],[.74,.26],[.7,.42]],'#8aa040');P([[.2,.34],[.3,.2],[.34,.36]],'#a8a040')}
  else if(id===1){R(0,0,1,1,'#4a3220');P([[.2,1],[.24,.72],[.5,.62],[.78,.7],[.86,1]],'#f2ecdc');P([[.3,1],[.5,.74],[.7,1]],'#d8d0bc');E(.5,.4,.16,.19,'#e8b890');E(.5,.24,.2,.13,'#2a1a10');for(let i=0;i<9;i++)c(.3+i*.05,.2+(i%2)*.04,.04,'#3f6a2f');c(.44,.4,.02,'#2a1a10');c(.56,.4,.02,'#2a1a10');R(.46,.5,.08,.015,'#a8483a');E(.82,.68,.07,.06,'#7a1a20');R(.78,.6,.02,.1,'#d8e8f0');E(.22,.86,.08,.07,'#8a2a30');E(.34,.9,.07,.06,'#d8a83a');E(.08,.5,.08,.4,'#7a2a28')}
  else if(id===2){R(0,0,1,1,'#2a1f16');P([[.62,0],[1,0],[1,.7],[.86,.7]],'#6a5030');P([[.7,0],[.95,0],[.9,.6]],'#c8a060');R(.12,.62,.6,.05,'#5a3a22');R(.14,.67,.56,.3,'#3a2a1c');[[.2,'#b8302a'],[.34,'#3f6a8a'],[.48,'#d8a83a'],[.6,'#4f7a3a']].forEach(([px,col],i)=>{E(px,.56,.06,.08,col);E(px,.42,.05,.07,'#d8a888');P([[px-.07,.36],[px,.27],[px+.07,.36]],i%2?'#2a2a2a':'#7a2a28')});P([[.74,.92],[.76,.4],[.92,.4],[.96,.92]],'#4a4a54');E(.84,.3,.06,.08,'#d8a888');c(.84,.22,.08,'rgba(230,200,120,.7)');R(.62,.44,.16,.02,'#d8a888')}
  else if(id===3){R(0,0,1,1,'#efe2c0');R(0,0,1,.14,'#e0b890');W(['#3f6a9a','#2a4f80','#1f3a5f'],.03,1.2,.55,.45);P([[.04,.66],[.14,.3],[.4,.12],[.62,.2],[.52,.26],[.42,.24],[.3,.34],[.32,.5],[.36,.68]],'#1f3a5f');P([[.22,.2],[.42,.1],[.6,.2],[.56,.16],[.46,.14],[.3,.24]],'#f4f1e8');for(let i=0;i<8;i++)c(.4+i*.04,.16+(i%3)*.025,.018,'#f4f1e8');P([[.6,.6],[.74,.46],[.88,.6]],'#5a7fae');P([[.68,.5],[.74,.46],[.8,.5],[.74,.52]],'#f4f1e8');R(.7,.78,.16,.03,'#8a6a4a');R(.1,.84,.14,.03,'#8a6a4a')}
  else if(id===4){R(0,0,1,1,'#1f3a7a');W(['#3f5fa8','#2f4f98'],.02,1.6,.06,.4);for(let k=0;k<3;k++){g.strokeStyle=['#7aa8e0','#e8d868','#5f88c8'][k];g.lineWidth=h*.03;g.beginPath();g.arc(x+(.4+k*.12)*w,y+.3*h,(.1+k*.03)*h*1.4,k,k+4.5);g.stroke()}c(.82,.18,.08,'#f2d858');c(.85,.16,.07,'#1f3a7a');[[.22,.14],[.6,.1],[.7,.3],[.48,.44],[.12,.4]].forEach(([px,py])=>{c(px,py,.05,'rgba(240,220,100,.45)');c(px,py,.022,'#f8e878')});P([[.12,.95],[.14,.4],[.18,.95]],'#1a3a2a');P([[.08,.95],[.14,.5],[.2,.95]],'#1f4a30');R(0,.82,1,.18,'#2a3a60');for(let i=0;i<6;i++){R(.3+i*.1,.84+(i%2)*.03,.06,.07,'#4a4a6a');R(.32+i*.1,.86+(i%2)*.03,.02,.025,'#f8e060')}P([[.55,.85],[.6,.7],[.64,.85]],'#3a4a7a')}
  else if(id===5){R(0,0,1,1,'#1a1a22');E(.5,.62,.3,.28,'#a8804a');E(.5,.52,.17,.24,'#e8b898');P([[.3,.34],[.42,.1],[.62,.1],[.72,.3],[.5,.36]],'#3a6ab0');P([[.62,.12],[.84,.3],[.88,.6],[.74,.5],[.68,.3]],'#e8c04a');E(.42,.5,.022,.012,'#2a1a1a');E(.58,.5,.022,.012,'#2a1a1a');E(.5,.66,.05,.02,'#c8503a');E(.68,.62,.04,.05,'#f4f1e8');c(.67,.6,.012,'#ffffff');R(.42,.96,.16,.04,'#eee')}
  else if(id===6){R(0,0,1,1,'#3a2e18');for(let i=0;i<30;i++)c(r(),r()*.85,.012,'#d8b040');P([[.22,1],[.26,.5],[.5,.3],[.74,.5],[.78,1]],'#d8a838');for(let i=0;i<10;i++){R(.3+(i%5)*.08,.55+(i/5|0)*.08,.04,.05,i%2?'#1a1a1a':'#f0e6c8')}E(.5,.27,.15,.17,'#e8c0a0');E(.5,.18,.16,.13,'#3a2010');for(let i=0;i<6;i++)c(.4+i*.04,.1,.03,['#f2a8c0','#e8523a','#ffffff'][i%3]);R(.38,.3,.12,.02,'#a06040');R(0,.88,1,.12,'#4f8a46');for(let i=0;i<12;i++)c(r(),.93,.015,['#f6d24a','#ffffff','#f2a8c0','#8a6aa8'][i%4])}
  else if(id===7){R(0,0,1,1,'#5f9fb0');W(['#6fb0b8','#4f9a9a','#3f8a8a'],.02,1.8,.0,1);for(let i=0;i<9;i++){const px=.1+(i%3)*.32+((i/3|0)%2)*.08,py=.14+(i/3|0)*.3;E(px+.08,py+.06,.13,.07,'#4f8a3a');E(px+.08,py+.05,.11,.055,'#6fa84a');P([[px+.08,py+.05],[px+.18,py+.03],[px+.18,py+.08]],'#5f9fb0')}for(let i=0;i<6;i++)c(.2+(i*.13)%.7,.25+(i*.17)%.6,.03,i%2?'#f2a8c0':'#ffffff');E(.5,.9,.4,.04,'rgba(240,230,160,.35)')}
  else if(id===8){R(0,0,1,1,'#8a9a6a');W(['#9fb8a0','#7a9a7a'],.02,1.3,.2,.35);P([[.5,.6],[.44,.5],[.52,.4],[.46,.3]],'#c8b890');R(0,.56,.2,.04,'#6a8a9a');R(.8,.5,.2,.04,'#6a8a9a');P([[.14,1],[.16,.62],[.3,.5],[.5,.44],[.7,.5],[.84,.62],[.88,1]],'#3a2a1a');P([[.26,.5],[.3,.18],[.7,.18],[.74,.5],[.62,.34],[.38,.34]],'#2a1a10');E(.5,.34,.15,.17,'#d8b890');P([[.38,.56],[.5,.5],[.62,.56],[.6,.66],[.4,.66]],'#b89a60');E(.5,.78,.16,.08,'#d8b890');c(.44,.34,.015,'#2a1a10');c(.56,.34,.015,'#2a1a10');R(.46,.42,.08,.012,'#a06050');R(.2,.66,.6,.04,'#7a5a30')}
  else if(id===9){R(0,0,1,1,'#3f6a8a');for(let k=0;k<6;k++){g.strokeStyle=['#e8742a','#d8483a','#f2b84a','#e8742a','#c8382a','#f2a83a'][k];g.lineWidth=h*.06;g.beginPath();for(let i=0;i<=20;i++){const px=x+i/20*w,py=y+(.04+k*.07+Math.sin(i*.9+k)*.03)*h;i?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()}P([[0,.62],[.6,.4],[1,.44],[1,.56],[.5,.7],[0,1]],'#8a6a3a');R(0,.7,.5,.3,'#2a3a5a');W(['#2a4a7a'],.02,1,.62,.38);P([[.34,1],[.4,.58],[.52,.58],[.6,1]],'#1a1a3a');E(.46,.44,.1,.14,'#e8e0b0');E(.43,.42,.02,.03,'#1a1a1a');E(.5,.42,.02,.03,'#1a1a1a');E(.46,.52,.025,.04,'#1a1a1a');R(.36,.6,.03,.14,'#e8e0b0');R(.55,.6,.03,.14,'#e8e0b0')}
  else if(id===10){R(0,0,1,1,'#7fa651');R(0,0,1,.18,'#6fa0c8');for(let i=0;i<70;i++)c(r(),.05+r()*.95,.012,['#5f9a46','#a6c97a','#3f7a3a','#d8d070'][i%4]);for(let k=0;k<3;k++)P([[.0,.68+k*.1],[1,.64+k*.1],[1,.7+k*.1],[0,.74+k*.1]],'rgba(40,80,60,.4)');[[.2,.55,'#d8453a'],[.42,.6,'#3d74c8'],[.66,.52,'#f2efe6'],[.82,.62,'#e8c240']].forEach(([px,py,col])=>{E(px,py+.1,.06,.16,col);E(px,py-.1,.03,.05,'#d8b080');E(px,py-.16,.08,.03,col==='#f2efe6'?'#d8453a':col)});E(.62,.92,.05,.04,'#3a2a20');R(.6,.82,.08,.02,'#2a2a2a')}
  else{R(0,0,1,1,'#c8b048');R(0,.78,1,.22,'#a8883a');P([[.38,1],[.4,.7],[.6,.7],[.62,1]],'#c8882a');for(let i=0;i<7;i++){const px=.16+i*.11,py=.2+Math.abs(i-3)*.06+(i%2)*.08;g.strokeStyle='#5a7a2a';g.lineWidth=h*.02;g.beginPath();g.moveTo(x+.5*w,y+.7*h);g.lineTo(x+px*w,y+py*h);g.stroke();for(let k=0;k<10;k++){const an=k/10*6.283;E(px+Math.cos(an)*.065,py+Math.sin(an)*.09,.028,.04,'#f2c42a',an)}c(px,py,.04,'#6a3a18')}}
  g.restore()}

// Wandteppich: Stange oben mit Schnüren, Webkante, Kreuzstich-Raster, Fransen unten. Ursprung links oben, Mass w x h inklusive Stange und Fransen.
function kunst(g,id,x,y,w,h,o={}){id=((id%12)+12)%12;const bar=Math.max(2,h*.045),fr=Math.max(2.5,h*.07),bd=Math.max(2,Math.min(w,h)*.06);
  const ix=x+bd,iy=y+bar+bd,iw=w-bd*2,ih=h-bar-fr-bd*2,cell=2.2,cw=Math.max(10,Math.round(iw/cell)),ch=Math.max(10,Math.round(ih/cell));
  const k=id+'|'+cw+'|'+ch;let im=KUNSTCACHE.get(k);
  if(!im){im=document.createElement('canvas');im.width=cw;im.height=ch;kunstBild(im.getContext('2d'),id,0,0,cw,ch);KUNSTCACHE.set(k,im)}
  const border=['#c8553d','#3f6f9a','#4f8a46','#d9a03a'][id%4],rim=['#efe0b8','#efe0b8','#f2ecd8','#3a3a3a'][id%4];
  g.save();
  g.fillStyle='rgba(30,25,15,.28)';g.fillRect(x+1.6,y+bar+1.8,w,h-bar-fr+.5);
  // Fransen
  g.strokeStyle='#e9dcc0';g.lineWidth=.7;const fh=h-fr;for(let i=0;i<=w/1.6;i++){const fx=x+.6+i*1.6;g.beginPath();g.moveTo(fx,y+fh);g.lineTo(fx+Math.sin(i*1.3)*.5,y+h);g.stroke()}
  // Webkante
  g.fillStyle=border;g.fillRect(x,y+bar,w,h-bar-fr);g.fillStyle=rim;g.fillRect(x+bd*.42,y+bar+bd*.42,w-bd*.84,h-bar-fr-bd*.84);g.fillStyle=border;g.fillRect(x+bd*.72,y+bar+bd*.72,w-bd*1.44,h-bar-fr-bd*1.44);
  g.save();g.setLineDash([2,1.6]);g.strokeStyle='rgba(255,248,230,.75)';g.lineWidth=.6;g.strokeRect(x+bd*.58,y+bar+bd*.58,w-bd*1.16,h-bar-fr-bd*1.16);g.restore();
  // Bild als Stickraster
  g.imageSmoothingEnabled=false;g.drawImage(im,ix,iy,iw,ih);
  g.strokeStyle='rgba(40,30,20,.13)';g.lineWidth=.3;for(let i=1;i<cw;i++){const gx=ix+iw*i/cw;g.beginPath();g.moveTo(gx,iy);g.lineTo(gx,iy+ih);g.stroke()}for(let j=1;j<ch;j++){const gy=iy+ih*j/ch;g.beginPath();g.moveTo(ix,gy);g.lineTo(ix+iw,gy);g.stroke()}
  g.fillStyle='rgba(255,255,255,.07)';for(let j=0;j<ch;j+=2)g.fillRect(ix,iy+ih*j/ch,iw,ih/ch);
  // Stange
  g.fillStyle='rgba(30,25,15,.3)';g.fillRect(x-1.2,y+1,w+2.4,bar);g.fillStyle='#8a5a32';g.fillRect(x-1.5,y,w+3,bar);g.fillStyle='#b98a55';g.fillRect(x-1.5,y,w+3,bar*.4);circ(g,x-1.5,y+bar/2,bar*.7,'#6b4424');circ(g,x+w+1.5,y+bar/2,bar*.7,'#6b4424');
  g.strokeStyle='rgba(60,50,40,.6)';g.lineWidth=.5;g.beginPath();g.moveTo(x+w*.2,y);g.lineTo(x+w*.5,y-bar*1.5);g.lineTo(x+w*.8,y);g.stroke();
  g.restore()}
