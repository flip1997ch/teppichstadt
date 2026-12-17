// ---------- Bäume v2 ----------
// tree(g,r,seed,a,{kind}) Arten nach seed: Laubbaum, Nadelbaum, Obstbaum, Birke (kind erzwingt: 'leaf'|'conifer'|'fruit'|'birch').
// Bleibt innerhalb r*1.35+6 (inkl. Schatten und Laub am Boden). Jahreszeiten über SEASON (bloom/sum/fall/snow).
const TREEC={
  leaf:{spring:['#4c8a3c','#72ad4c','#a6d46c'],summer:['#3a7236','#57934a','#86bb5c']},
  birch:{spring:['#6a9a44','#94c25a','#c6e27e'],summer:['#55893e','#7cae52','#aed074']},
  fruit:{spring:['#4f8c3e','#77b04f','#a9d26c'],summer:['#3f7838','#5e9a48','#8cc05e']},
  conifer:{spring:['#2c5638','#3f6e47','#5e8c5e'],summer:['#28503a','#386646','#56805a']},
  fall:[['#8a3422','#c4513a','#ea8a5c'],['#9a561c','#d6862c','#f2b65a'],['#94781e','#d4ae36','#f4da6c'],['#6a6a26','#9a9a36','#c8c050'],['#7a2a2a','#b23a32','#de6a4c']]};
const TRUNK='#6e5444',TRUNK2='#8f7260';
function tcol(kind,q){const S=SEASON,c=TREEC[kind],fa=kind==='conifer'?null:TREEC.fall[kind==='birch'?2:(q*TREEC.fall.length)|0];
  return[0,1,2].map(i=>{let x=mixC(c.summer[i],c.spring[i],S.bloom);if(fa)x=mixC(x,fa[i],Math.min(1,S.fall*1.15));else x=mixC(x,['#2a4a38','#3a5e48','#5a7a62'][i],S.snow*.5);return x})}
function branches(g,r,q,col,w0,n){g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';
  for(let i=0;i<n;i++){const an=i/n*6.283+q()*.7,L=r*(.7+q()*.25),bend=(q()-.5)*.6,mx=Math.cos(an)*L*.45,my=Math.sin(an)*L*.45,ex=Math.cos(an+bend)*L,ey=Math.sin(an+bend)*L;
    g.lineWidth=w0;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(mx,my,ex,ey);g.stroke();
    g.lineWidth=w0*.5;for(const s of[-1,1]){const t=.45+q()*.25,px=mx*(2*t*(1-t))/.5*.5+ex*t*t,py=my*(2*t*(1-t))/.5*.5+ey*t*t,b=an+bend*.5+s*(.55+q()*.35),L2=L*(.3+q()*.2);
      g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+Math.cos(b)*L2*.6,py+Math.sin(b)*L2*.6,px+Math.cos(b+s*.2)*L2,py+Math.sin(b+s*.2)*L2);g.stroke()}}}
function tree(g,r=9,seed=1,a=0,o={}){const q=rng(seed*17+3),sp=q(),S=SEASON;
  const kind=o.kind||(r<4.6?(sp<.75?'leaf':'conifer'):sp<.46?'leaf':sp<.7?'conifer':sp<.86?'fruit':'birch');
  const det=r>=6,[lx,ly]=sv(a,-1),[sx,sy]=sv(a,1);
  if(kind==='conifer'){const k=8+((q()*4)|0),rot=q()*6.28,C=tcol('conifer',q()),L=[[1,C[0]],[.78,C[1]],[.52,mixC(C[1],C[2],.5)],[.28,C[2]]];
    const star=(R,ox,oy,in_)=>{g.beginPath();for(let i=0;i<=2*k;i++){const an=rot+i/(2*k)*6.283,rr=i%2?R*in_:R;g.lineTo(ox+Math.cos(an)*rr,oy+Math.sin(an)*rr)}g.closePath()};
    g.fillStyle=PAL.shadow;star(r*1.02,sx*(r*.35+2),sy*(r*.35+2),.72);g.fill();
    for(const[f,c] of L){const ox=lx*r*(1-f)*.28,oy=ly*r*(1-f)*.28;g.fillStyle=c;star(r*f,ox,oy,.7);g.fill();if(det&&f<1){g.fillStyle='rgba(0,0,0,.10)';star(r*f,ox+sx*.8,oy+sy*.8,.7);g.fill();g.fillStyle=c;star(r*f*.94,ox,oy,.7);g.fill()}}
    if(S.bloom>.15&&det){g.globalAlpha=S.bloom;for(let i=0;i<k;i++){const an=rot+i/k*6.283;circ(g,Math.cos(an)*r*.84,Math.sin(an)*r*.84,.75,'#b4dc7a')}g.globalAlpha=1}
    circ(g,lx*r*.2,ly*r*.2,Math.max(.8,r*.08),mixC(C[2],'#ffffff',.25));
    if(S.snow>.05){g.globalAlpha=S.snow;const la=Math.atan2(ly,lx);for(const f of[1,.78,.52,.28])for(let i=0;i<k;i++){const an=rot+i/k*6.283,c=Math.cos(an-la);if(c<-.3)continue;const rr=r*f*(f===.28?.4:.78);circ(g,Math.cos(an)*rr+lx*r*(1-f)*.28,Math.sin(an)*rr+ly*r*(1-f)*.28,Math.max(.55,r*f*.13*(.6+.4*c)),'#f6f9fb')}circ(g,lx*r*.2,ly*r*.2,r*.11,'#ffffff');g.globalAlpha=1}
    return}
  // Laubbäume: Kronen aus Lappen
  const fr=kind==='fruit',bi=kind==='birch',R=fr?r*.9:r,n=bi?7+((q()*3)|0):fr?4+((q()*2)|0):5+((q()*3)|0),rot=q()*6.28,C=tcol(kind,q()),fallQ=q();
  const lobes=[[0,0,R*(bi?.5:.62)]];for(let i=0;i<n;i++){const an=rot+i/n*6.283+(q()-.5)*.5,d=R*(bi?.55:.46)*(.85+q()*.3);lobes.push([Math.cos(an)*d,Math.sin(an)*d,R*(bi?.34:.44)*(.8+q()*.35)])}
  const bare=S.snow,leafA=1-bare*(1-.0);
  // Laub am Boden (Herbst) und Schatten
  if(S.fall>.1&&det){g.globalAlpha=S.fall*.9;const fq=rng(seed*31);for(let i=0;i<(r*1.6)|0;i++){const an=fq()*6.28,d=R*(.85+fq()*.45);g.save();g.translate(Math.cos(an)*d+sx*2,Math.sin(an)*d+sy*2);g.rotate(fq()*6);g.fillStyle=C[(fq()*3)|0];g.beginPath();g.ellipse(0,0,1.1,.6,0,0,7);g.fill();g.restore()}g.globalAlpha=1}
  const sd=R*.32+2;
  if(bare<.99){g.globalAlpha=1-bare*.85;g.fillStyle=PAL.shadow;g.beginPath();for(const[x,y,s] of lobes){g.moveTo(x+sx*sd+s,y+sy*sd);g.arc(x+sx*sd,y+sy*sd,s,0,7)}g.fill();g.globalAlpha=1}
  // Winter: kahle Äste mit Schnee
  if(bare>.02){g.save();g.globalAlpha=bare;
    g.fillStyle='rgba(40,50,60,.16)';g.beginPath();for(const[x,y,s] of lobes){g.moveTo(x+sx*sd*.6+s*.9,y+sy*sd*.6);g.arc(x+sx*sd*.6,y+sy*sd*.6,s*.9,0,7)}g.fill();
    g.fillStyle=bi?'rgba(150,130,115,.30)':'rgba(120,92,72,.30)';g.beginPath();for(const[x,y,s] of lobes){g.moveTo(x+s*.92,y);g.arc(x,y,s*.92,0,7)}g.fill();
    const tw=Math.max(.7,R*.11),bc=bi?'#9a8a80':TRUNK;
    branches(g,R*.9,rng(seed*7+1),bc,tw,bi?7:6);
    g.translate(lx*.45,ly*.45);branches(g,R*.9,rng(seed*7+1),'#f4f7fa',Math.max(.3,tw*.38),bi?7:6);g.translate(-lx*.45,-ly*.45);
    circ(g,0,0,Math.max(1.1,R*.17),bi?'#efebe4':TRUNK);circ(g,lx*R*.05,ly*R*.05,Math.max(.6,R*.09),bi?'#ffffff':TRUNK2);
    if(bi){g.fillStyle='#3a3a3a';g.fillRect(-R*.08,-R*.02,R*.07,R*.04);g.fillRect(R*.02,R*.05,R*.06,R*.035)}g.restore()}
  if(bare>=.99)return;
  g.globalAlpha=1-bare;
  // Birke: Stamm scheint zwischen den Lappen durch
  if(bi){g.strokeStyle='#eeeae2';g.lineWidth=Math.max(.8,R*.1);g.lineCap='round';for(let i=0;i<3;i++){const an=rot+i*2.1;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(an)*R*.6,Math.sin(an)*R*.6);g.stroke()}}
  // Rand, Grundfarbe, Licht
  for(const[x,y,s] of lobes)circ(g,x,y,s+.7,C[0]);
  for(const[x,y,s] of lobes)circ(g,x,y,s,C[1]);
  for(const[x,y,s] of lobes)circ(g,x+sx*s*.25,y+sy*s*.25,s*.7,mixC(C[1],C[0],.35));
  for(const[x,y,s] of lobes)circ(g,x+lx*s*.22,y+ly*s*.22,s*.62,C[1]);
  for(const[x,y,s] of lobes)circ(g,x+lx*s*.36,y+ly*s*.36,s*.36,C[2]);
  // Blattbüschel: kleine dunkle Bögen und helle Tupfer
  if(det){const tq=rng(seed*13),dk=mixC(C[0],C[1],.35);
    for(const[x,y,s] of lobes){for(let i=0;i<2;i++){const an=Math.atan2(sy,sx)+(tq()-.5)*1.6,d=s*(.45+tq()*.3);circ(g,x+Math.cos(an)*d,y+Math.sin(an)*d,Math.max(.6,s*.16),dk)}
      circ(g,x+lx*s*.5+(tq()-.5),y+ly*s*.5+(tq()-.5),Math.max(.5,s*.11),mixC(C[2],'#ffffff',.3))}}
  // Obst und Blüten
  const blo=(fr?1:bi?0:fallQ<.3?.6:0)*S.bloom;
  if(blo>.1){const bq=rng(seed*19);g.globalAlpha=(1-bare)*blo;for(const[x,y,s] of lobes)for(let i=0;i<(fr?5:3);i++){const an=bq()*6.28,d=bq()*s*.85,bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d;circ(g,bx,by,fr?.95:.75,i%3?'#ffffff':'#f6b2c6');if(fr&&det)circ(g,bx,by,.3,'#f0d060')}}
  const fru=fr?Math.min(1,S.sum*.9+S.fall):0;
  if(fru>.1){const fq=rng(seed*23),fc=fallQ<.5?'#d8402e':'#e8c040';g.globalAlpha=(1-bare)*fru;for(const[x,y,s] of lobes)for(let i=0;i<3;i++){const an=fq()*6.28,d=fq()*s*.75,fx=x+Math.cos(an)*d,fy=y+Math.sin(an)*d;circ(g,fx+sx*.3,fy+sy*.3,1,'rgba(0,0,0,.2)');circ(g,fx,fy,1,fc);circ(g,fx-.3,fy-.3,.35,'#ffffff')}}
  g.globalAlpha=1}
const s0=r=>r*.28;

// ---------- Siedlungsboden ----------
// lots: [{x,y,w,h,a,kind:'town'|'village',seed}] – Parzellen um Gebäude; überlappende verschmelzen zu einer Fläche.
const GROUND={town:{pave:'#cdc3ad',pave2:'#c2b7a0',yard:'#a9c47c'},village:{pave:'#c9b27f',yard:'#a3c477'}};
function lots(g,list){g.save();
  const shape=(L,fb,bb,sb)=>{g.save();g.translate(L.x,L.y);g.rotate(L.a||0);g.beginPath();g.roundRect(-L.w/2-sb,-L.h/2-fb,L.w+2*sb,L.h+fb+bb,3);g.restore()};
  // 0) grauer Rand ringsum (vorn nur schmal, damit er am Gehweg endet); verschmilzt mit Nachbarparzellen
  g.fillStyle='#bab5a6';for(const L of list){if(L.wet)continue;shape(L,L.kind==='village'?2:3,L.kind==='village'?9:11,L.kind==='village'?6:4.5);g.fill()}
  // 1) Grundfläche (verschmilzt)
  g.fillStyle=GROUND.town.pave;for(const L of list)if(L.kind!=='village'){shape(L,2,L.wet?0:9,2.5);g.fill()}
  g.fillStyle=lighten(PAL.grass,.1);for(const L of list)if(L.kind==='village'){shape(L,1,L.wet?0:7,4);g.fill()}
  // 2) Hinterhöfe: Grün oder Kies im hinteren Teil
  for(const L of list){const r=rng((L.seed||1)*131);const k=r();g.save();g.translate(L.x,L.y);g.rotate(L.a||0);
    if(L.kind==='village'){g.fillStyle=GROUND.village.pave;g.fillRect(-2,-L.h/2-1,4,3)}
    else if(k<.55){g.fillStyle=GROUND.town.yard;g.beginPath();g.roundRect(-L.w/2+1,L.h/2+1.5,L.w-2,6.5,2);g.fill()}
    else{g.fillStyle=GROUND.town.pave2;g.fillRect(-L.w/2+1,L.h/2+1.5,L.w-2,6.5)}
    g.restore()}
  // 3) feine Fugen im Pflaster
  g.restore()}
function sidewalks(g,segs,col='#d6cdb9'){g.save();g.lineCap='round';g.lineJoin='round';
  for(const s of segs){const R=ROAD[s.lv];polyline(g,s.pts);g.strokeStyle=darken(col,.12);g.lineWidth=R.w+R.ew*2+14;g.stroke()}
  for(const s of segs){const R=ROAD[s.lv];polyline(g,s.pts);g.strokeStyle=col;g.lineWidth=R.w+R.ew*2+12;g.stroke()}
  g.lineCap='butt';for(const s of segs){const R=ROAD[s.lv];for(const o of[-(R.w/2+R.ew+3.5),R.w/2+R.ew+3.5]){polyline(g,offset(s.pts,o));g.setLineDash([.8,5]);g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=5;g.stroke()}}
  g.restore()}
// ---------- Strassenrand-Details ----------
// roadside(g,segs,skip) segs=[{lv,pts,id}], skip(x,y)->true wenn Platz belegt. Rein dekorativ, deterministisch (id+Position), einmal ins Netz-Bild gezeichnet.
function roadside(g,segs,skip){g.save();g.lineCap='butt';g.lineJoin='round';
  // 1) Steppnaht (Teppich-Look) beidseits der Strasse
  for(const s of segs){if(s.lv<2||s.pts.length<2)continue;const R=ROAD[s.lv],o=R.w/2+R.ew+1.8;
    for(const sd of[-1,1]){polyline(g,offset(s.pts,o*sd));g.setLineDash([3.2,2.4]);g.strokeStyle=s.lv===3?'rgba(250,240,200,.55)':'rgba(250,244,220,.4)';g.lineWidth=1;g.stroke()}}
  g.setLineDash([]);
  // 2) Randstreifen mit Kleinkram
  for(const s of segs){const L=lens0(s.pts),tot=L[L.length-1];if(tot<24)continue;const R=ROAD[s.lv],hw=R.w/2+R.ew,q=rng(((s.id|0)+1)*9301+s.lv*77);
    for(let d=10+q()*14;d<tot-10;d+=22+q()*30){const[px,py,an]=at0(s.pts,L,d),sd=q()<.5?-1:1,k=q(),nx=-Math.sin(an)*sd,ny=Math.cos(an)*sd;
      const o=hw+(s.lv===1?2+q()*3:s.lv===2?7+q()*3:8+q()*3),x=px+nx*o,y=py+ny*o;if(skip&&skip(x,y))continue;
      g.save();g.translate(x,y);
      if(s.lv===1){ // Feldweg: Grasbüschel, Steine, Blümchen
        if(k<.5){g.strokeStyle=darken(PAL.grass,.2);g.lineWidth=1;g.lineCap='round';for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*1.2,1.5);g.lineTo(i*1.7,-2.5-q()*2);g.stroke()}}
        else if(k<.8){circ(g,0,0,1.4+q(),'#a39d8c');circ(g,-.4,-.4,.7,'#c4beac')}
        else{for(let i=0;i<3;i++)circ(g,(q()-.5)*5,(q()-.5)*4,1.1,['#fff','#f6d24a','#f6b6c8'][i])}
      }else if(s.lv===2){
        if(k<.4){g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.ellipse(1,1.6,4.2,2.6,0,0,7);g.fill();circ(g,0,0,3.6,darken(PAL.grass,.3));circ(g,-.7,-.8,2.6,darken(PAL.grass,.12));circ(g,-1.2,-1.3,1.2,PAL.speck)}
        else if(k<.62){ // Briefkasten
          g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-1.2,.2,3.4,2);g.fillStyle='#7a5a3c';g.fillRect(-.5,-1,1,2.4);g.fillStyle='#d9534a';g.fillRect(-2,-3.2,4,2.6);g.fillStyle='#f4a39c';g.fillRect(-2,-3.2,4,.8)}
        else if(k<.82){ // Zaunstück
          g.rotate(an);g.strokeStyle='#e9dfc8';g.lineWidth=1.1;g.lineCap='round';g.beginPath();g.moveTo(-7,0);g.lineTo(7,0);g.stroke();
          g.fillStyle='#cdbf9c';for(let i=-7;i<=7;i+=3.5)g.fillRect(i-.6,-1.6,1.2,3.2)}
        else{circ(g,0,0,2,'#b6b0a0');circ(g,-.5,-.6,1,'#dad4c4')} // Poller/Stein
      }else{ // Hauptstrasse: Alleebaum, Strauch
        if(k<.45&&tot>60){g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(1.5,2,5,3,0,0,7);g.fill();tree(g,4.2,((s.id|0)*31+(d|0)),0,{kind:'leaf'})}
        else if(k<.75){circ(g,0,0,3,darken(PAL.grass,.28));circ(g,-.6,-.7,2.1,darken(PAL.grass,.1));circ(g,-1,-1,.9,PAL.speck)}
        else{ // Blumenbeet
          g.fillStyle=darken(PAL.grass,.18);g.beginPath();g.ellipse(0,0,4.5,2.6,an,0,7);g.fill();for(let i=0;i<5;i++)circ(g,(q()-.5)*7,(q()-.5)*3.6,.9,['#fff','#f6d24a','#f6b6c8','#b8a8e8'][i%4])}
      }
      g.restore()}}
  g.restore()}
// roadwear(g,segs): Pfützen (Feldweg, Strasse) und Löcher im Grasstreifen des Feldwegs. Nach den Fahrbahnlinien zeichnen.
function roadwear(g,segs){g.save();
  const blob=(w,h,q,n=14)=>{const ph=[q()*6.3,q()*6.3],am=[.16+q()*.1,.08+q()*.08];g.beginPath();
    for(let i=0;i<=n;i++){const t=i/n*6.2832,r=1+am[0]*Math.sin(t*2+ph[0])+am[1]*Math.sin(t*3+ph[1]),x=Math.cos(t)*w*r,y=Math.sin(t)*h*r;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()};
  for(const s of segs){if(s.lv!==1||s.pts.length<2)continue;const L=lens0(s.pts),tot=L[L.length-1];if(tot<30)continue;const R=ROAD[1],q=rng(((s.id|0)+5)*7919+13);
    for(let d=14+q()*20;d<tot-14;d+=34+q()*50){const k=q(),sd=q()<.5?-1:1,[px,py,an]=at0(s.pts,L,d);
      const hole=k<.4,o=hole?0:sd*(q()*R.w*.2+2.2);
      const x=px-Math.sin(an)*o,y=py+Math.cos(an)*o;g.save();g.translate(x,y);g.rotate(an);
      if(hole){ // Loch im Gras: dunkle Mulde mit Erdrand
        g.fillStyle=PAL.path2;g.beginPath();g.ellipse(0,0,3.4,2.1,0,0,7);g.fill();g.fillStyle='#5e4a36';g.beginPath();g.ellipse(.3,.3,2.5,1.4,0,0,7);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(.6,.6,1.5,.8,0,0,7);g.fill()}
      else{ // Pfütze: nasser Rand, lehmig-brauner Grund, Himmelsspiegelung, Glanzlicht, Wellenring
        const w=3.6+q()*3.4,h=w*(.42+q()*.12);
        g.fillStyle='rgba(90,64,38,.5)';blob(w+1.6,h+1.2,q);g.fill();
        const gr=g.createLinearGradient(0,-h,0,h);gr.addColorStop(0,'#a9cbdc');gr.addColorStop(.55,'#86aabd');gr.addColorStop(1,'#7a8f8c');
        g.fillStyle=gr;blob(w,h,q);g.fill();
        g.save();blob(w,h,q);g.clip();g.fillStyle='rgba(120,92,60,.28)';g.beginPath();g.ellipse(w*.35,h*.55,w*.7,h*.45,0,0,7);g.fill();
        g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(-w*.3,-h*.4,w*.4,h*.2,-.1,0,7);g.fill();g.restore();
        g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.5;g.beginPath();g.ellipse(w*.2,h*.1,w*.28,h*.22,0,0,7);g.stroke()}
      g.restore()}}
  g.restore()}
// ---------- Wege ----------
function strokeRoads(g,segs){g.save();g.lineCap='round';g.lineJoin='round';
  const by=l=>segs.filter(s=>s.lv===l);
  for(const s of segs)if(s.bridge){const R=ROAD[s.lv],W=R.w+12;g.lineCap='butt';
    // Schatten auf dem Wasser, Pfeiler, Deck, Brüstungen
    g.save();g.translate(4,5);polyline(g,s.pts);g.strokeStyle='rgba(20,40,60,.35)';g.lineWidth=W;g.stroke();g.restore();
    const L=lens0(s.pts),tot=L[L.length-1];
    for(let d=tot*.33;d<tot*.9;d+=tot*.33){const[px,py,an]=at0(s.pts,L,d);g.save();g.translate(px+3,py+4);g.rotate(an);g.fillStyle='rgba(20,40,60,.35)';g.fillRect(-3,-W/2-2,6,W+4);g.restore()}
    polyline(g,s.pts);g.strokeStyle=darken(PAL.stone2,.25);g.lineWidth=W+2;g.stroke();
    polyline(g,s.pts);g.strokeStyle=PAL.stone2;g.lineWidth=W;g.stroke();
    for(const o of[-(W/2-2),W/2-2]){polyline(g,offset(s.pts,o));g.strokeStyle=PAL.stone;g.lineWidth=3.2;g.stroke();
      polyline(g,offset(s.pts,o));g.setLineDash([1.5,3]);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=3.2;g.stroke();g.setLineDash([])}
    // Widerlager an beiden Enden
    for(const d of[0,tot]){const[px,py,an]=at0(s.pts,L,d);g.save();g.translate(px,py);g.rotate(an);g.fillStyle=PAL.stone;g.fillRect(-3,-W/2-3,6,W+6);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-3,-W/2-3,6,1.2);g.restore()}
    g.lineCap='round'}
  for(const l of[1,2,3,4])for(const s of by(l)){const R=ROAD[l];g.lineCap=s.bridge?'butt':'round';polyline(g,s.pts);g.strokeStyle=R.edge;g.lineWidth=R.w+R.ew*2;g.stroke()}
  for(const l of[1,2,3,4])for(const s of by(l)){const R=ROAD[l];g.lineCap=s.bridge?'butt':'round';polyline(g,s.pts);g.strokeStyle=R.body;g.lineWidth=R.w;g.stroke()}
  g.lineCap='butt';
  for(const s of segs){for(const ln of ROAD[s.lv].lines){polyline(g,offset(s.pts,ln.off));g.setLineDash(ln.dash||[]);g.strokeStyle=ln.col;g.lineWidth=ln.lw;g.stroke()}}
  g.restore()}
function lens0(p){const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return L}
function at0(p,L,d){d=Math.max(0,Math.min(L[L.length-1],d));let i=1;while(i<L.length-1&&L[i]<d)i++;const f=(d-L[i-1])/((L[i]-L[i-1])||1);
  return[p[i-1][0]+(p[i][0]-p[i-1][0])*f,p[i-1][1]+(p[i][1]-p[i-1][1])*f,Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0])]}
function offset(pts,o){if(!o)return pts;const q=[];for(let i=0;i<pts.length;i++){const p=pts[Math.max(0,i-1)],n=pts[Math.min(pts.length-1,i+1)];const dx=n[0]-p[0],dy=n[1]-p[1],L=Math.hypot(dx,dy)||1;q.push([pts[i][0]-dy/L*o,pts[i][1]+dx/L*o])}return q}
function zebra(g,x,y,a,lv=2){const w=ROAD[lv].w-4;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=PAL.line;for(let k=-w/2;k<w/2-1;k+=4)g.fillRect(-3,k,6,2.2);g.restore()}
function pier(g,len=26,a=0){const w=10;shadowRect(g,-w/2,-len,w,len,a,2.5,0);g.fillStyle=PAL.wood;g.fillRect(-w/2,-len,w,len);
  g.fillStyle=PAL.wood2;for(let k=-len+2;k<0;k+=4)g.fillRect(-w/2,k,w,1);
  for(const[px,py] of[[-w/2-1,-len+2],[w/2+1,-len+2],[-w/2-1,-len/2],[w/2+1,-len/2]])circ(g,px,py,2,PAL.wood2)}

