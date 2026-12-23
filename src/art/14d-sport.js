/* ================= Sportplätze und Stadien (Entwurf 23.12.) =================
   ART.sport(g,typ,seed,a,{t,mode,open})  um Ursprung, Zuschauer-Eingang unten (+y). typ:
     BZ Bolzplatz 52x34, TE Tennisplatz 50x30, BB Basketballfeld 38x24, LB Sportplatz mit Laufbahn 104x66,
     FS Fussballstadion 156x120, AF American-Football-Stadion 150x112 (Hufeisen, Ostseite offen), DS Dachstadion 170x138 (Dach öffnet/schliesst)
   mode 'static' = Boden, Tribünen, Linien (einmal backen) · 'dyn' = Spieler, Ball, La-Ola, Fahnen, Anzeigetafel, Dachlamellen
   · 'light' = Nachtlicht (nach ART.nightTint) · sonst alles zusammen. open 0..1 = Dach offen (nur DS).
   Keine echten Vereine, keine Schrift ausser Spielstand-Ziffern. */
let SHX=1,SHY=1;   // Schattenrichtung im Spritekoordinatensystem: immer nach rechts unten in der Welt (a = Drehung des Sprites)
const SPW={BZ:[52,34],TE:[54,34],BB:[38,30],LB:[104,74],FS:[156,120],AF:[150,112],DS:[170,138]};
const SGROSS={FS:1.3,AF:1.3,DS:1.3};   // Stadien 30 % grösser als gezeichnet (Philipp 23.12.)
const SPP=32;   // Tiefe des Parkplatzes bei den Stadien (vor der Vergrösserung); er liegt auf der Seite, die zur Strasse zeigt (pk 0 unten, 1 oben, 2 links, 3 rechts)
/* Die Variante (pk) wird wie bei jedem ART-Gebäude aus dem seed gewürfelt; sportSeed sucht einen seed mit gewünschter Seite */
function sportPk(t,seed){return 0;const r=rng(seed*9973+17+t.charCodeAt(0));r();r();return(r()*4)|0}
function sportSeed(t,pk,from=1){for(let s=from;s<from+600;s++)if(sportPk(t,s)===pk)return s;return from}
const sportSize=(t,pk=0)=>{const w=SPW[t]||[40,30],k=SGROSS[t]||1;let W=w[0],H=w[1];if(SGROSS[t]){if(pk<2)H+=SPP;else W+=SPP}return[Math.round(W*k),Math.round(H*k)]};
function sParkplatz(g,W,H,pk,seed,a=0){const P=SPP,c=[[0,H/2],[0,-H/2],[-W/2,0],[W/2,0]][pk];g.save();g.translate(c[0],c[1]);if(pk>1)g.rotate(PI/2);const w=pk>1?H:W;parking(g,-w/2,-P/2,w,P,{seed:seed+5,fill:.62,trees:false,a});g.restore()}
const PI=Math.PI,FAHNEN=[-60,-47,-34,34,47,60];
const DIG=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
function sRRect(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,Math.max(.5,r))}
function sRing(g,W,H,R,ins,wd,col,dash,off){sRRect(g,-W/2+ins,-H/2+ins,W-2*ins,H-2*ins,R-ins);g.lineWidth=wd;g.strokeStyle=col;g.setLineDash(dash||[]);g.lineDashOffset=off||0;g.stroke();g.setLineDash([])}
function sPer(W,H,R,ins){const w=W-2*ins,h=H-2*ins,r=Math.min(Math.max(.5,R-ins),w/2,h/2);return 2*(w-2*r)+2*(h-2*r)+2*PI*r}
function sPt(W,H,R,ins,s){const w=W-2*ins,h=H-2*ins,r=Math.min(Math.max(.5,R-ins),h/2,w/2),a=w-2*r,b=h-2*r,q=r*PI/2,P=2*a+2*b+4*q;s=((s%P)+P)%P;let x,y,an;
  if(s<a){x=-w/2+r+s;y=-h/2;an=0}
  else if((s-=a)<q){const u=s/r;x=w/2-r+Math.sin(u)*r;y=-h/2+r-Math.cos(u)*r;an=u}
  else if((s-=q)<b){x=w/2;y=-h/2+r+s;an=PI/2}
  else if((s-=b)<q){const u=s/r;x=w/2-r+Math.cos(u)*r;y=h/2-r+Math.sin(u)*r;an=PI/2+u}
  else if((s-=q)<a){x=w/2-r-s;y=h/2;an=PI}
  else if((s-=a)<q){const u=s/r;x=-w/2+r-Math.sin(u)*r;y=h/2-r+Math.cos(u)*r;an=PI+u}
  else if((s-=q)<b){x=-w/2;y=h/2-r-s;an=-PI/2}
  else{s-=b;const u=s/r;x=-w/2+r-Math.cos(u)*r;y=-h/2+r-Math.sin(u)*r;an=-PI/2+u}
  return[x,y,an]}
const ease=p=>p<0?0:p>1?1:p*p*(3-2*p);
const sMix=(a,b,p)=>a+(b-a)*p;
function sDash(r,n,d){const p=[];for(let i=0;i<n;i++){const l=.8+r()*.9;p.push(l,l*(1/d-1)*(.45+r()*1.1))}return p}
function sSnow(){return (typeof SEASON!=='undefined'&&SEASON.snow)||0}

/* Zuschauerrang: Sitzreihen mit zufällig gesetzten bunten Köpfen, Gänge als Querstriche */
function sTier(g,W,H,R,ins,wd,th,seed){const rows=Math.max(2,Math.round(wd/2.2)),rw=wd/rows,r=rng(seed);
  for(let i=0;i<rows;i++){const c=ins+(i+.5)*rw;sRing(g,W,H,R,c,rw+.25,i%2?th.seat2:th.seat);
    th.crowd.forEach((col,k)=>sRing(g,W,H,R,c,rw-.55,col,sDash(r,10,[.24,.14,.1,.07,.05][k]||.05),r()*30));
    sRing(g,W,H,R,c-rw/2,.3,'rgba(0,0,0,.18)')}
  const cm=ins+wd/2,per=sPer(W,H,R,cm),N=Math.round(per/24);sRing(g,W,H,R,cm,wd,th.gang,[.9,per/N-.9],.4)}
function sDachRing(g,W,H,R,ins,wd,col,seed,snow){
  g.save();g.translate(2.4*SHX,2.4*SHY);sRing(g,W,H,R,ins+wd/2,wd,'rgba(30,40,20,.24)');g.restore();
  sRing(g,W,H,R,ins+wd/2,wd,col);
  const cm=ins+wd/2,per=sPer(W,H,R,cm),N=Math.round(per/7.5);
  sRing(g,W,H,R,cm,wd-1,darken(col,.13),[.7,per/N-.7],0);
  sRing(g,W,H,R,ins+.9,.7,'rgba(255,250,235,.75)',[2.6,2.1]);sRing(g,W,H,R,ins+wd-.9,.7,'rgba(255,250,235,.75)',[2.6,2.1]);
  sRing(g,W,H,R,ins+.2,.6,darken(col,.4));sRing(g,W,H,R,ins+wd-.2,.7,darken(col,.4));
  if(snow>.02)sRing(g,W,H,R,cm,wd,`rgba(246,250,252,${.8*snow})`)}

/* Mast: Fuss, langer Schatten, Lampenfeld zeigt zum Platz */
function sMast(g,x,y,tx,ty){g.save();g.translate(x,y);
  g.strokeStyle='rgba(30,40,20,.26)';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(13*SHX,13*SHY);g.stroke();
  circ(g,0,0,2.1,'#5d666e');circ(g,0,0,1.3,'#9aa4ab');
  g.rotate(Math.atan2(ty-y,tx-x));g.fillStyle='rgba(30,40,20,.3)';g.fillRect(.8,-3.1,2.6,7);
  g.fillStyle='#454d54';g.fillRect(-.2,-3.4,3.4,6.8);g.strokeStyle='#8d969e';g.lineWidth=.35;g.strokeRect(-.2,-3.4,3.4,6.8);
  g.fillStyle='#fff6c8';for(let i=0;i<3;i++)for(let j=0;j<2;j++){g.fillRect(.3+j*1.4,-3+i*2.1,.9,1.1)}g.restore()}
/* Anzeigetafel mit Ziffern. s1/s2 Spielstand, blink 0/1 */
function sAnzeige(g,x,y,w,h,s1,s2,on,uhr){g.save();g.translate(x,y);
  g.fillStyle=PAL.shadow;sRRect(g,1.6*SHX,1.6*SHY,w,h,1.2);g.fill();
  g.fillStyle='#454d54';sRRect(g,0,0,w,h,1.2);g.fill();g.strokeStyle='#8d969e';g.lineWidth=.4;sRRect(g,.2,.2,w-.4,h-.4,1.1);g.stroke();
  g.fillStyle='#10181f';g.fillRect(1,1,w-2,h-2);
  const u=Math.min(.95,(h-3)/5.6),dw=3*u;
  const dig=(n,px,col)=>{g.fillStyle=col;const d=DIG[n%10];for(let i=0;i<15;i++)if(d[i]==='1')g.fillRect(px+(i%3)*u,(h-5*u)/2+(i/3|0)*u,u*.9,u*.9)};
  const c=on?'#ffe27a':'#ffb32e',cx=w/2;
  dig(s1,cx-dw-3.2*u,c);g.fillStyle=c;g.fillRect(cx-.4*u,h/2-1.6*u,.9*u,.9*u);g.fillRect(cx-.4*u,h/2+.7*u,.9*u,.9*u);dig(s2,cx+2.2*u,c);
  if(uhr){g.fillStyle='#6fc07a';const L=Math.floor(uhr*(w-4));g.fillRect(2,h-1.6,L,.7)}
  g.restore()}

/* ===== Spielerfigur von oben ===== */
function sFig(g,x,y,rot,col,ph,mv,o={}){g.save();g.translate(x,y);
  g.fillStyle='rgba(25,45,15,.3)';g.beginPath();g.ellipse(.9,.9,1.2,1.8,0,0,7);g.fill();
  g.rotate(rot);const s=Math.sin(ph)*mv,k=o.k||1;g.scale(k,k);
  g.fillStyle=o.shorts||'#2f3340';g.fillRect(s*1.1-.55,-1.15,1.2,.8);g.fillRect(-s*1.1-.55,.35,1.2,.8);
  g.fillStyle=col;g.beginPath();g.ellipse(0,0,.95,1.7,0,0,7);g.fill();
  if(o.num){g.fillStyle=o.num;g.fillRect(-.25,-.3,.5,.6)}
  g.fillStyle=o.hair||'#4a3526';g.beginPath();g.arc(.2,0,.78,0,7);g.fill();
  if(o.helmet){g.fillStyle=o.helmet;g.beginPath();g.arc(.2,0,.95,0,7);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.fillRect(-.1,-.15,.9,.3)}
  g.restore()}
function sBall(g,x,y,alt,o={}){const r=o.r||.85;g.fillStyle='rgba(25,45,15,.3)';g.beginPath();g.ellipse(x+.7+alt*1.4,y+.8+alt*1.4,r,r*(o.egg||1),0,0,7);g.fill();
  g.save();g.translate(x,y-alt*1.6);g.rotate(o.rot||0);g.fillStyle=o.col||'#fbf8ee';g.beginPath();g.ellipse(0,0,r*(o.egg?1.35:1),r,0,0,7);g.fill();g.strokeStyle='rgba(30,30,40,.7)';g.lineWidth=.22;g.stroke();
  if(o.egg){g.strokeStyle='#fff';g.lineWidth=.2;g.beginPath();g.moveTo(-.4,0);g.lineTo(.4,0);g.stroke()}else{g.fillStyle='rgba(30,30,40,.75)';g.beginPath();g.arc(0,0,r*.38,0,7);g.fill()}
  g.restore()}
/* Figur aus Bahnfunktion f(t)->[x,y]: Blickrichtung und Beinschritt aus der Bewegung */
function sBahn(g,f,t,col,o={}){const p=f(t),q=f(t-.12),dx=p[0]-q[0],dy=p[1]-q[1],v=Math.hypot(dx,dy)/.12,rot=v>.6?Math.atan2(dy,dx):(o.face||0);
  sFig(g,p[0],p[1],rot,col,t*Math.min(14,2+v*2.4),Math.min(1,v/2.5),o);return p}

/* ===== Fussball ===== */
function sRasen(g,pw,ph,n,c1,c2,vert){const L=vert?ph:pw;for(let i=0;i<n;i++){g.fillStyle=i%2?c1:c2;if(vert)g.fillRect(-pw/2,-ph/2+i*ph/n,pw,ph/n+.3);else g.fillRect(-pw/2+i*pw/n,-ph/2,pw/n+.3,ph)}}
function sFussballLinien(g,pw,ph,al=.88){g.save();g.strokeStyle=`rgba(255,255,255,${al})`;g.lineWidth=.7;g.lineJoin='round';
  g.strokeRect(-pw/2,-ph/2,pw,ph);g.beginPath();g.moveTo(0,-ph/2);g.lineTo(0,ph/2);g.stroke();g.beginPath();g.arc(0,0,6.1,0,7);g.stroke();circ(g,0,0,.8,`rgba(255,255,255,${al})`);
  for(const s of[-1,1]){const x0=s>0?pw/2-11:-pw/2;g.strokeRect(x0,-13.4,11,26.8);g.strokeRect(s>0?pw/2-3.7:-pw/2,-6.1,3.7,12.2);
    circ(g,s*(pw/2-7.3),0,.6,`rgba(255,255,255,${al})`);g.beginPath();g.arc(s*(pw/2-7.3),0,6.1,s>0?PI-.93:-.93,s>0?PI+.93:.93);g.stroke();
    g.fillStyle='rgba(50,55,62,.35)';g.fillRect(s>0?pw/2:-pw/2-2.2,-2.6,2.2,5.2);g.strokeStyle='#f6f2e4';g.lineWidth=.55;g.strokeRect(s>0?pw/2:-pw/2-2.2,-2.6,2.2,5.2);g.strokeStyle=`rgba(255,255,255,${al})`;g.lineWidth=.7}
  for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.beginPath();g.arc(sx*pw/2,sy*ph/2,.9,0,7);g.stroke()}
  g.restore()}
/* Schiedsrichter wie Spieler, gelb */
const FUSS_TEAMS=[['#d9483a','#3a5fb0'],['#e8c240','#3f8f5f'],['#e8892a','#6a4a9a']];
const GRUND=[[-30,0],[-23,-14],[-23,-5],[-23,5],[-23,14],[-12,-14],[-14,-5],[-14,5],[-12,14],[-4,-6],[-4,6]];
function sFussballSpiel(t,pw,ph,seed){
  const cyc=26,tt=t%cyc,goal=tt>=22,gt=tt-22,ball=(()=>{return 0})(),players=[];
  const bx=Math.sin(t*.33+seed)*pw*.27,by=Math.sin(t*.21+1+seed)*ph*.28;
  const fn=(team,i)=>{const b=GRUND[i],dirx=team?-1:1;const ox=b[0]*dirx*(pw/70),oy=b[1]*(ph/45);
    return tm=>{const att=i===0?.04:.34;let x=ox+(Math.sin(tm*.4+i*1.7)*2.6+(bx-ox)*att*.9)*1,y=oy+Math.sin(tm*.5+i*2.3+team)*2.4+(by-oy)*att*.6;
      if(goal&&i>0&&i<9){const k=ease(gt/1.2);const tx=team?sMix(x,pw*.4+Math.cos(i*2)*3,k):sMix(x,pw*.4+Math.cos(i*2)*3.4,k*.8),ty=sMix(y,Math.sin(i*2.4)*4,k);x=tx;y=ty}
      return[x,y]}};
  const fs=[];for(let team=0;team<2;team++)for(let i=0;i<11;i++)fs.push({team,i,f:fn(team,i)});
  const ballf=tm=>{const c=tm%cyc;if(c>=22){const g0=c-22,s=fs[10+11*0+0]; // Stürmer des roten Teams schiesst ins rechte Tor
      const sp=fs[10].f(22+cyc*Math.floor(tm/cyc));const k=ease(g0/.9);return[sMix(sp[0],pw/2+.9,k),sMix(sp[1],0,k),Math.sin(k*PI)*.9,1]}
    const k=Math.floor(c/1.7),fr=(c/1.7)%1,idx=h=>Math.floor(((Math.sin(h*12.9898+seed)*43758.5453)%1+1)%1*22);
    const a=fs[idx(k)],b=fs[idx(k+1)],pa=a.f(tm),pb=b.f(tm),e=ease(fr);return[sMix(pa[0],pb[0],e)+.9,sMix(pa[1],pb[1],e),Math.sin(e*PI)*.5,0]};
  return{fs,ball:ballf,goal,gt,cyc}}
function sFussballZeichnen(g,t,pw,ph,seed,teams){const S=sFussballSpiel(t,pw,ph,seed),face=[0,PI];
  S.fs.forEach(p=>sBahn(g,p.f,t,teams[p.team],{face:face[p.team],hair:p.i%3?'#4a3526':'#d8b050',shorts:p.team?'#f2efe6':'#2f3340'}));
  const b=S.ball(t);sBall(g,b[0],b[1],b[2]);return S}

/* ===== Stadionschale ===== */
function sSchale(g,W,H,R,th,seed,o){
  g.fillStyle=PAL.shadow;sRRect(g,-W/2+3*SHX,-H/2+3*SHY,W,H,R);g.fill();
  g.fillStyle=th.wall;sRRect(g,-W/2,-H/2,W,H,R);g.fill();
  const up=o.up,lo=o.lo,i0=o.i0||1.6;
  sTier(g,W,H,R,i0,up,th,seed);sRing(g,W,H,R,i0+up+1,2,th.gang);
  sTier(g,W,H,R,i0+up+2,lo,th,seed+7);
  sRing(g,W,H,R,i0+up+2+lo+.5,1.2,th.rail);sRing(g,W,H,R,i0+up+2+lo+1.3,.5,'rgba(60,70,60,.45)');
  const ii=i0+up+2+lo+1.6;g.fillStyle=th.run;sRRect(g,-W/2+ii,-H/2+ii,W-2*ii,H-2*ii,R-ii);g.fill();
  stitch(g,-W/2+ii+1.2,-H/2+ii+1.2,W-2*ii-2.4,H-2*ii-2.4,Math.max(2,R-ii-1),'rgba(255,250,235,.28)');
  return ii}
function sTor(g,x,y,w,h){g.fillStyle='#8d969e';g.fillRect(x,y,w,h);g.fillStyle='#454d54';g.fillRect(x+.8,y+.8,w-1.6,h-1.6);g.fillStyle='#e8d9a8';g.fillRect(x+1.6,y+h-1.2,w-3.2,1.2)}
function sPlatte(g,w,h,r,col='#cbc3ae'){g.fillStyle=PAL.shadow;sRRect(g,-w/2+2*SHX,-h/2+2*SHY,w,h,r);g.fill();g.fillStyle=col;sRRect(g,-w/2,-h/2,w,h,r);g.fill();stitch(g,-w/2+1.6,-h/2+1.6,w-3.2,h-3.2,r-1.4)}
const TH_FS={seat:'#9a3f35',seat2:'#a84a3d',crowd:['#ece7da','#4f78b8','#e3c155','#3a4658','#d49048'],wall:'#b9b2a2',gang:'#7f786a',rail:'#f4f1e8',run:'#6f9a4f'};
const TH_AF={seat:'#2f5a96',seat2:'#3a68a8',crowd:['#ece7da','#e0b53a','#c8553d','#2f3f55','#8fb4d8'],wall:'#b9b2a2',gang:'#6f7684',rail:'#f4f1e8',run:'#6f9a4f'};
const TH_DS={seat:'#3a7f78',seat2:'#438a82',crowd:['#ece7da','#e8c240','#d98b3a','#8a6aa8','#2f3f55'],wall:'#c4bfb2',gang:'#6f7a76',rail:'#f4f1e8',run:'#6f9a4f'};
function sEingang(g,x,y,rot,col='#d8d2c0'){g.save();g.translate(x,y);g.rotate(rot);
  g.fillStyle=PAL.shadow;g.fillRect(-5+1.4*SHX,-3+1.4*SHY,10,5);g.fillStyle=col;sRRect(g,-5,-3,10,5,1);g.fill();g.fillStyle='#454d54';g.fillRect(-2.6,-1.2,5.2,2.2);
  g.strokeStyle=PAL.stitch;g.lineWidth=.4;g.setLineDash([1.5,1.2]);g.strokeRect(-4.4,-2.5,8.8,4);g.setLineDash([]);g.restore()}
function sMenge(g,cx,cy,n,seed,w,h){const r=rng(seed),cs=['#c8553d','#3d74c8','#e8c240','#f2efe6','#4f9c8f','#8a6aa8'];for(let i=0;i<n;i++){const x=cx+(r()-.5)*w,y=cy+(r()-.5)*h;circ(g,x+.4*SHX,y+.4*SHY,.8,PAL.shadow);circ(g,x,y,.8,cs[(r()*6)|0]);circ(g,x,y-.2,.5,'#4a3526')}}

/* ===== Fussballstadion FS ===== */
function sFS(g,seed,o){const W=148,H=112,R=30,t=o.t||0,mode=o.mode,sn=sSnow();
  if(mode!=='dyn'&&mode!=='light'){
    sPlatte(g,156,120,10);
    const ii=sSchale(g,W,H,R,TH_FS,seed,{up:12,lo:9});
    const pw=70,ph=45;g.save();sRasen(g,pw+10,ph+8,12,'#7fae55','#8bb95f',false);g.restore();
    g.save();g.fillStyle='rgba(0,0,0,.06)';g.fillRect(-pw/2-5,-ph/2-4,pw+10,ph+8);g.restore();
    sRasen(g,pw,ph,10,'#79a850','#86b45b',false);
    if(sn>.02){g.fillStyle=`rgba(246,250,252,${.82*sn})`;g.fillRect(-pw/2-5,-ph/2-4,pw+10,ph+8)}
    sFussballLinien(g,pw,ph,sn>.5?.5:.88);
    // Trainerbänke (Einbuchtung mit Dach) unten
    for(const sx of[-1,1]){const x=sx*17,y=ph/2+3.4;g.fillStyle=PAL.shadow;g.fillRect(x-7+1.2*SHX,y+1.2*SHY,14,3.4);g.fillStyle='#e8f0f2';g.fillStyle='rgba(180,215,230,.85)';g.fillRect(x-7,y,14,3.4);g.strokeStyle='#6f7a80';g.lineWidth=.4;g.strokeRect(x-7,y,14,3.4);
      for(let k=0;k<6;k++)circ(g,x-5.2+k*2.1,y+1.8,.75,k%3?'#d9483a':'#3a5fb0')}
    // Dach über dem Rand
    sDachRing(g,W,H,R,1.2,6.5,'#d9d4c6',seed,sn);
    // Eingänge
    sEingang(g,0,H/2+2,0);sEingang(g,-W/2-1.5,0,PI/2);sEingang(g,W/2+1.5,0,-PI/2);sEingang(g,0,-H/2-2,PI);
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sy])=>sMast(g,sx*(W/2+1.5),sy*(H/2+1.5),0,0));
    sMenge(g,0,H/2+9,9,seed,60,4);
    // Fahnenstangen
    for(const x of FAHNEN)fahnePfahl(g,x,-H/2+1,0)
    sAnzeige(g,-14,-H/2-0.2,28,7.4,0,0,0);   // Basis; bewegte Version überzeichnet
  }
  if(mode==='static')return;
  if(mode==='light'){sFlut(g,W,H,o);return}
  sFussballLive(g,W,H,R,t,seed,o,TH_FS,['#d9483a','#3a5fb0'],70,45,12,9,1.6)}
/* Flutlicht: weicher warmer Schein über dem Platz, vier Lampenköpfe leuchten (nicht blendend, damit Spieler sichtbar bleiben) */
function sGlow(g,x,y,r,al,col='255,236,190'){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col},${al})`);q.addColorStop(.55,`rgba(${col},${al*.45})`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function sFlutAlle(g,W,H,mx,my,pw,ph,x0=0,y0=0){const k=DAY.lightsOn;if(k<.03)return;g.save();g.globalCompositeOperation='lighter';
  sGlow(g,x0,y0,Math.max(pw,ph)*1.1,.6*k);
  for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const x=sx*mx,y=sy*my;sGlow(g,x,y,5.5,.7*k,'255,250,220');sGlow(g,x*.55+x0*.45,y*.55+y0*.45,pw*.5,.12*k)}
  g.restore()}
function sFlut(g,W,H,o){sFlutAlle(g,W,H,W/2+1.5,H/2+1.5,70,45)}
function sFussballLive(g,W,H,R,t,seed,o,th,teams,pw,ph,up,lo,i0){
  const S=sFussballZeichnen(g,t,pw,ph,seed,teams);
  sWelle(g,W,H,R,t,up,lo,i0,S.goal);sSchirme(g,W,H,R,t,i0,up,lo,o.rain);
  const sc=[Math.floor(t/26)%4,Math.floor(t/37)%3];
  sAnzeige(g,-14,-H/2-.2,28,7.4,sc[0]+(S.goal&&S.gt>1?1:0),sc[1],S.goal&&Math.floor(S.gt*4)%2?1:0,(t%90)/90);
  FAHNEN.forEach((x,k)=>{g.save();g.translate(x,-H/2+1);g.scale(.72,.72);fahneTuch(g,0,0,['#d9483a','#e8c240','#3a5fb0','#f2efe6','#3f8f5f','#e8892a'][k],t+k*.37);g.restore()})
  if(S.goal&&S.gt>.5){g.save();g.translate(30,0);confetti(g,Math.min(1,(S.gt-.5)/2.4),26,30,Math.floor(t/26)+1);g.restore()}}
/* Regen: Zuschauer spannen bunte Schirme auf (Punkte auf den Reihen, dichter je stärker es regnet) */
function sSchirme(g,W,H,R,t,i0,up,lo,rain){if(!(rain>.05))return;const cols=['#d9483a','#3d74c8','#e8c240','#4f9c8f','#f2efe6','#8a6aa8'],r=rng(11);g.save();g.lineCap='round';
  [[i0+up*.72,up*.16],[i0+up+2+lo*.32,lo*.2],[i0+up+2+lo*.72,lo*.2]].forEach(([ins,wd],i)=>{const P=sPer(W,H,R,ins);cols.forEach((c,k)=>{const d=[];for(let j=0;j<Math.round(P/9);j++)d.push(.05,(14+r()*40)/Math.max(.3,rain));
      sRing(g,W,H,R,ins,Math.min(2.3,wd+1),c,d,r()*40)})});g.restore()}
/* La-Ola: helle Welle läuft rund durch beide Ränge; bei Toren blitzt der ganze Rand */
function sWelle(g,W,H,R,t,up,lo,i0,jubel){
  const cm1=i0+up/2+1.8,cm2=i0+up+2+lo/2,p1=sPer(W,H,R,cm1),p2=sPer(W,H,R,cm2);
  const ph=((t*.075)%1+1)%1,wl=36;
  for(let s=0;s<3;s++){const al=[.22,.4,.22][s];
    sRing(g,W,H,R,cm1+1.6,up-3.6,`rgba(255,255,235,${al})`,[wl/3,p1-wl/3],-(ph*p1+s*wl/3-wl/3));
    sRing(g,W,H,R,cm2,lo-.6,`rgba(255,255,235,${al})`,[wl/3,p2-wl/3],-(ph*p2*1.0+s*wl/3-wl/3+p2*.0))}
  if(jubel){const a=.14+.14*Math.sin(t*22);sRing(g,W,H,R,cm1+1.6,up-3.6,`rgba(255,255,235,${a})`,[1.1,1.7],t*5);sRing(g,W,H,R,cm2,lo-.6,`rgba(255,240,200,${a})`,[1.3,1.4],-t*5)}}

const ART_TREE=(g,r,seed)=>tree(g,r,seed,0);
function sport(g,typ,seed=1,a=0,o={}){SHX=Math.cos(a)+Math.sin(a);SHY=Math.cos(a)-Math.sin(a);g.save();const kk=SGROSS[typ]||1;if(kk!==1)g.scale(kk,kk);
  if(SGROSS[typ]){const pk=o.pk!=null?o.pk:sportPk(typ,seed),[W0,H0]=SPW[typ],off=[[0,-SPP/2],[0,SPP/2],[SPP/2,0],[-SPP/2,0]][pk];if(o.mode!=='dyn'&&o.mode!=='light')sParkplatz(g,W0,H0,pk,seed,a);g.translate(off[0],off[1])}
  switch(typ){case'FS':sFS(g,seed,o);break;case'AF':sAF(g,seed,o);break;case'DS':sDS(g,seed,o);break;
    case'BZ':sBZ(g,seed,o);break;case'TE':sTE(g,seed,o);break;case'BB':sBB(g,seed,o);break;case'LB':sLB(g,seed,o);break}
  g.restore()}


/* ===== American Football AF ===== */
const AFU=88/120;
function sAFFeld(g,sn){const pw=88,ph=40,u=AFU;
  sRasen(g,pw+10,ph+8,13,'#79a850','#86b45b',false);
  sRasen(g,pw,ph,12,'#76a64e','#84b259',false);
  for(const[sx,col]of[[-1,'#3f62a8'],[1,'#b84f33']]){const x0=sx<0?-pw/2:pw/2-10*u;g.fillStyle=col;g.fillRect(x0,-ph/2,10*u,ph);
    g.save();g.beginPath();g.rect(x0,-ph/2,10*u,ph);g.clip();g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=.9;for(let k=-ph;k<10*u+ph;k+=3){g.beginPath();g.moveTo(x0+k,-ph/2);g.lineTo(x0+k-ph,ph/2);g.stroke()}g.restore();
    g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=.5;g.setLineDash([1.4,1.1]);g.strokeRect(x0+.9,-ph/2+.9,10*u-1.8,ph-1.8);g.setLineDash([])}
  if(sn>.02){g.fillStyle=`rgba(246,250,252,${.82*sn})`;g.fillRect(-pw/2-5,-ph/2-4,pw+10,ph+8)}
  const al=sn>.5?.5:.9;g.strokeStyle=`rgba(255,255,255,${al})`;g.lineWidth=.5;g.strokeRect(-pw/2,-ph/2,pw,ph);
  g.beginPath();for(let yd=-50;yd<=50;yd+=5){const x=yd*u;g.moveTo(x,-ph/2);g.lineTo(x,ph/2)}g.stroke();
  g.lineWidth=.9;g.beginPath();for(const x of[-50*u,50*u,0]){g.moveTo(x,-ph/2);g.lineTo(x,ph/2)}g.stroke();
  g.lineWidth=.3;g.beginPath();for(let yd=-49;yd<=49;yd++){if(yd%5===0)continue;const x=yd*u;for(const y of[-8.6,8.6]){g.moveTo(x,y-.5);g.lineTo(x,y+.5)}g.moveTo(x,-ph/2);g.lineTo(x,-ph/2+.9);g.moveTo(x,ph/2);g.lineTo(x,ph/2-.9)}g.stroke();
  const ux=.9;g.fillStyle=`rgba(255,255,255,${al})`;
  for(const yd of[-40,-30,-20,-10,10,20,30,40]){const n=50-Math.abs(yd),ds=String(n).padStart(2,'0');
    for(const side of[-1,1]){g.save();g.translate(yd*u,side*(ph/2-5.6));if(side<0)g.rotate(PI);g.translate(-2.2,-1.5);
      for(let d=0;d<2;d++){const dg=DIG[+ds[d]];for(let i=0;i<15;i++)if(dg[i]==='1')g.fillRect(d*2.5+(i%3)*.6,(i/3|0)*.6,.6,.6)}g.restore()}}
  g.beginPath();g.arc(0,0,4.6,0,7);g.fillStyle='rgba(30,60,30,.28)';g.fill();g.strokeStyle='rgba(255,255,255,.55)';g.setLineDash([1.2,1]);g.lineWidth=.45;g.stroke();g.setLineDash([]);
  g.fillStyle='rgba(255,255,255,.7)';g.save();g.rotate(-PI/2);g.beginPath();for(let i=0;i<10;i++){const r=i%2?1.2:2.8,an=i*PI/5;g.lineTo(Math.cos(an)*r,Math.sin(an)*r)}g.fill();g.restore();
  for(const sx of[-1,1]){const x=sx*pw/2;g.strokeStyle='rgba(30,40,20,.3)';g.lineWidth=.7;g.beginPath();g.moveTo(x+sx*.5+.5*SHX,.5*SHY);g.lineTo(x+sx*2.4+.5*SHX,.5*SHY);g.moveTo(x+sx*.6+.6*SHX,-2.1+.6*SHY);g.lineTo(x+sx*.6+.6*SHX,2.1+.6*SHY);g.stroke();
    g.strokeStyle='#e8c240';g.lineWidth=.7;g.beginPath();g.moveTo(x,0);g.lineTo(x+sx*2.4,0);g.moveTo(x+sx*.6,-2.1);g.lineTo(x+sx*.6,2.1);g.stroke();circ(g,x+sx*.6,-2.1,.65,'#f1d56a');circ(g,x+sx*.6,2.1,.65,'#f1d56a')}}
const AF_LOS=[-14,2,-6,10,-2,14,-10];
const AF_ROL=[['OL',0],['OL',1],['OL',2],['OL',3],['OL',4],['QB',0],['RB',0],['TE',0],['WR',0],['WR',1],['WR',2]];
const AF_DEF=[['DL',0],['DL',1],['DL',2],['DL',3],['LB',0],['LB',1],['LB',2],['CB',0],['CB',1],['S',0],['S',1]];
function afBase(off,k,L){const[r,n]=(off?AF_ROL:AF_DEF)[k];
  if(off){switch(r){case'OL':return[L-1.4,-4+n*2];case'QB':return[L-4.6,0];case'RB':return[L-8,2.2];case'TE':return[L-1.4,6.8];case'WR':return[[L-1.2,L-1.2,L-2.2][n],[-16,16,-10.5][n]]}}
  switch(r){case'DL':return[L+1.5,-4.5+n*3];case'LB':return[L+5.2,-7+n*7];case'CB':return[L+6,n?16:-16];case'S':return[L+11.5,n?5.5:-5.5]}}
function afEnd(off,k,L,R,idx){const[r,n]=(off?AF_ROL:AF_DEF)[k],b=afBase(off,k,L);
  if(off){switch(r){case'OL':return[b[0]+2.6,b[1]*.9];case'QB':return[L-6.2,-.4];case'RB':return R;case'TE':return[L+6.5,b[1]-1.5];case'WR':return[L+[12,13,9.5][n],b[1]*.82]}}
  switch(r){case'DL':return[b[0]+.2,b[1]*.8];case'LB':return[R[0]+1.3,R[1]+(n-1)*2.6];case'CB':return[R[0]+4.2,R[1]+(n?4.6:-4.6)];case'S':return[R[0]+2.6,R[1]+(n?-3.4:3.4)]}}
function afPlay(idx){const L=AF_LOS[((idx%7)+7)%7],G=5+((idx*3)%5)*1.7,yR=(((idx*37)%11)-5)*1.4;return{L,R:[L+G,yR]}}
function afPos(off,k,t){const T=9,idx=Math.floor(t/T),tp=t-idx*T,P=afPlay(idx),Q=afPlay(idx-1);
  const B=afBase(off,k,P.L),E=afEnd(off,k,P.L,P.R,idx),E0=afEnd(off,k,Q.L,Q.R,idx-1);
  if(tp<2.4){const e=ease(tp/2.4);return[sMix(E0[0],B[0],e),sMix(E0[1],B[1],e)]}
  if(tp<3.2)return B;
  if(tp>=6.8)return E;
  const p=(tp-3.2)/3.6,r=AF_ROL[k][0],isRB=off&&r==='RB';
  if(isRB){const M=[P.L-5.2,1.4];if(p<.36){const e=ease(p/.36);return[sMix(B[0],M[0],e),sMix(B[1],M[1],e)]}const e=ease((p-.36)/.64);return[sMix(M[0],E[0],e),sMix(M[1],E[1],e)+Math.sin(e*6)*.7]}
  let e=ease(Math.min(1,p*1.15));if(!off&&['DL'].includes(r))e=ease(p)*.9+Math.sin(p*30+k)*.04;
  return[sMix(B[0],E[0],e)+(r==='OL'||r==='DL'?Math.sin(p*38+k)*.18:0),sMix(B[1],E[1],e)+(r==='WR'?Math.sin(p*9+k)*1.4*(1-p):0)]}
function afBall(t){const T=9,idx=Math.floor(t/T),tp=t-idx*T,P=afPlay(idx),Q=afPlay(idx-1);
  if(tp<2.4){const e=ease(tp/2.4);return{x:sMix(Q.R[0],P.L,e)-.4,y:sMix(Q.R[1],0,e),alt:0,carried:true,rot:0}}
  if(tp<3.2)return{x:P.L,y:0,alt:0,rot:0};
  if(tp>=6.8)return{x:P.R[0]+.8,y:P.R[1],alt:0,rot:0};
  const p=(tp-3.2)/3.6,qb=afPos(true,5,t),rb=afPos(true,6,t);
  if(p<.12)return{x:P.L,y:0,alt:0,rot:0};
  if(p<.3){const e=ease((p-.12)/.18);return{x:sMix(P.L,qb[0],e),y:sMix(0,qb[1],e),alt:Math.sin(e*PI)*.5,rot:e*6}}
  if(p<.4){const e=ease((p-.3)/.1);return{x:sMix(qb[0],rb[0],e)+.3,y:sMix(qb[1],rb[1],e),alt:0,rot:0}}
  return{x:rb[0]+.9,y:rb[1],alt:0,rot:0}}
function sAFLive(g,t,W,H,sn){
  const col=['#3f62a8','#c0502f'],hel=['#e8d9a8','#e8d9a8'];
  for(let off=1;off>=0;off--)for(let k=0;k<11;k++){const f=tm=>afPos(!!off,k,tm);sBahn(g,f,t,col[off?0:1],{face:off?0:PI,helmet:off?'#e0b53a':'#e8e4da',hair:'#4a3526',shorts:'#f2efe6'})}
  const b=afBall(t);sBall(g,b.x,b.y,b.alt,{egg:true,col:'#9a5a32',rot:b.rot,r:.75});
  // Linie des Angriffs und erster Versuch (gelb/blau)
  const idx=Math.floor(t/9),P=afPlay(idx);g.strokeStyle='rgba(70,130,210,.75)';g.lineWidth=.6;g.beginPath();g.moveTo(P.L,-20);g.lineTo(P.L,20);g.stroke();
  g.strokeStyle='rgba(240,200,50,.85)';g.beginPath();g.moveTo(P.L+7,-20);g.lineTo(P.L+7,20);g.stroke()}
function sAF(g,seed,o){const W=140,H=104,R=18,XC=W/2-22,t=o.t||0,mode=o.mode,sn=sSnow(),ii0=1.6+11+2+8+1.6;
  const px=5;  // Bowl um 5 nach links, damit die offene Seite Platz hat
  if(mode!=='dyn'&&mode!=='light'){
    sPlatte(g,150,112,10);g.save();g.translate(-4,0);
    g.save();g.beginPath();g.rect(-W/2-6,-H/2-6,XC+W/2+6,H+12);g.clip();sSchale(g,W,H,R,TH_AF,seed,{up:11,lo:8});g.restore();
    // offene Seite: Rasen und Schnitt der Ränge
    const ii=ii0;g.fillStyle=TH_AF.run;g.fillRect(XC-28,-H/2+ii,W/2-(XC-28)-1.5,H-2*ii);
    g.fillStyle=TH_AF.wall;g.fillRect(XC,-H/2,2.2,ii-1.6);g.fillRect(XC,H/2-ii+1.6,2.2,ii-1.6);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(XC+2.2,-H/2,.8,ii-1.6);g.fillRect(XC+2.2,H/2-ii+1.6,.8,ii-1.6);
    // Böschung mit Bäumchen hinter dem Endfeld
    g.fillStyle='#86b05a';sRRect(g,XC+5,-H/2+ii+2,W/2-XC-9,H-2*ii-4,4);g.fill();stitch(g,XC+6.5,-H/2+ii+3.5,W/2-XC-12,H-2*ii-7,3,'rgba(255,250,235,.35)');
    g.save();g.translate(0,0);sAFFeld(g,sn);g.restore();
    // Spielerbänke unten, Kameras oben
    for(const sx of[-1,1]){const x=sx*15,y=24.2;g.fillStyle=PAL.shadow;g.fillRect(x-9+1.2*SHX,y+1.2*SHY,18,3.6);g.fillStyle='rgba(190,218,232,.9)';g.fillRect(x-9,y,18,3.6);g.strokeStyle='#6f7a80';g.lineWidth=.4;g.strokeRect(x-9,y,18,3.6);
      for(let k=0;k<9;k++)circ(g,x-7.4+k*1.85,y+1.8,.7,sx<0?'#3f62a8':'#c0502f')}
    for(const x of[-28,24]){g.fillStyle=PAL.shadow;g.fillRect(x+.9*SHX,-23.6+.9*SHY,3,2);g.fillStyle='#454d54';g.fillRect(x,-23.6,3,2);g.fillStyle='#9ad0ff';g.fillRect(x+.4,-23.2,.8,.8)}
    // Dach nur über der Haupttribüne unten (Pressebox)
    g.fillStyle=PAL.shadow;sRRect(g,-32+2.2*SHX,H/2-9+2.2*SHY,64,7,1.6);g.fill();g.fillStyle='#d9d4c6';sRRect(g,-32,H/2-9,64,7,1.6);g.fill();stitch(g,-31,H/2-8,62,5,1,'rgba(255,255,255,.6)');
    for(let k=-30;k<=30;k+=6){g.fillStyle='rgba(0,0,0,.1)';g.fillRect(k,H/2-9,.5,7)}
    g.fillStyle='#7bb3cf';sRRect(g,-20,H/2-7.6,40,2,.6);g.fill();
    if(sn>.02){g.fillStyle=`rgba(246,250,252,${.8*sn})`;sRRect(g,-32,H/2-9,64,7,1.6);g.fill()}
    g.restore();
    // Festplatz an der offenen Seite: Imbissbuden mit Markisen, Bäume, Fangruppe
    for(const[x,y,c1]of[[67,-31,'#c8553d'],[67,31,'#3d74c8'],[67,-17,'#e8c240']]){g.fillStyle=PAL.shadow;g.fillRect(x-4+1.2*SHX,y-2.6+1.2*SHY,8,5.2);g.fillStyle='#e8e4da';g.fillRect(x-4,y-2.6,8,5.2);
      for(let k=0;k<4;k++){g.fillStyle=k%2?c1:'#f6f2e4';g.fillRect(x-4+k*2,y-2.6,2,2.8)}stitch(g,x-3.4,y-2,6.8,4,.4,'rgba(80,60,40,.35)')}
    g.save();g.translate(62,10);ART_TREE(g,4.5,seed+4);g.restore();g.save();g.translate(62,-6);ART_TREE(g,4,seed+9);g.restore();
    sMenge(g,67,0,8,seed+2,6,16);sMenge(g,63,-25,5,seed+5,6,4);
    sEingang(g,-4,H/2+2,0);sEingang(g,-W/2-5.5,0,PI/2);sEingang(g,-4,-H/2-2,PI);
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sy])=>sMast(g,sx*66+(sx>0?4:-4)*0,sy*(H/2+1.5),0,0));
    sMenge(g,-4,H/2+9,8,seed,50,4);
    for(const x of[-52,-40,-28,28,40]){fahnePfahl(g,x-4,-H/2+1,0)}
  }
  if(mode==='static')return;
  if(mode==='light'){g.save();g.translate(-4,0);sFlutAlle(g,W,H,66,H/2+1.5,88,40);g.restore();return}
  g.save();g.translate(-4,0);
  sAFLive(g,t,W,H,sn);
  sWelle(g,W,H,R,t,11,8,1.6,false);sSchirme(g,W,H,R,t,1.6,11,8,o.rain);
  [-52,-40,-28,28,40].forEach((x,k)=>{g.save();g.translate(x-4+4,-H/2+1);g.scale(.72,.72);fahneTuch(g,0,0,['#3f62a8','#e0b53a','#f2efe6','#c0502f','#e0b53a'][k],t+k*.41);g.restore()});
  // Videowand an der offenen Seite (hochkant)
  g.save();g.translate(W/2-9,-15);g.rotate(PI/2);sAnzeige(g,0,0,30,7.4,Math.floor(t/18)%3,Math.floor(t/31)%2,0,(t%60)/60);g.restore();
  g.restore()}

/* ===== Dachstadion DS: Dach aus Lamellen, die sich nach links und rechts über den festen Dachring schieben ===== */
function sDS(g,seed,o){const W=162,H=130,R=34,t=o.t||0,mode=o.mode,sn=sSnow(),open=o.open==null?1:o.open;
  const ROOF=16.5,Ox=1.2+ROOF,Wo=W-2*Ox,Ho=H-2*Ox,N=5;
  if(mode!=='dyn'&&mode!=='light'){
    sPlatte(g,170,138,12);
    sSchale(g,W,H,R,TH_DS,seed,{up:8,lo:6,i0:14});
    const pw=70,ph=45;sRasen(g,pw+10,ph+8,12,'#7fae55','#8bb95f',false);sRasen(g,pw,ph,10,'#79a850','#86b45b',false);
    sFussballLinien(g,pw,ph,.88);
    for(const sx of[-1,1]){const x=sx*17,y=ph/2+3.4;g.fillStyle=PAL.shadow;g.fillRect(x-7+1.2*SHX,y+1.2*SHY,14,3.2);g.fillStyle='rgba(190,218,232,.9)';g.fillRect(x-7,y,14,3.2);g.strokeStyle='#6f7a80';g.lineWidth=.4;g.strokeRect(x-7,y,14,3.2)}
    sDachRing(g,W,H,R,1.2,ROOF,'#e6e0d2',seed,sn);
    // Rinnen/Stege auf dem festen Dach: zwei Schienen für die Lamellen
    for(const sy of[-1,1]){g.fillStyle='#8d969e';g.fillRect(-Wo/2-6,sy*(H/2-1.2-ROOF/2)-.5,Wo+12,1);}
    g.strokeStyle='rgba(255,250,235,.7)';g.lineWidth=.5;g.setLineDash([2,1.6]);sRRect(g,-Wo/2,-Ho/2,Wo,Ho,14);g.stroke();g.setLineDash([]);
    sEingang(g,0,H/2+2.5,0);sEingang(g,-W/2-2,0,PI/2);sEingang(g,W/2+2,0,-PI/2);sEingang(g,0,-H/2-2.5,PI);
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sy])=>sMast(g,sx*(W/2+1),sy*(H/2+1),0,0));
    sMenge(g,0,H/2+10,10,seed,64,4);
  }
  if(mode==='static')return;
  if(mode==='light'){const k=DAY.lightsOn;
    if(open>.5)sFlutAlle(g,W,H,W/2+1,H/2+1,70,45);
    else if(k>.03){g.save();g.globalCompositeOperation='lighter';const q=g.createRadialGradient(0,0,0,0,0,Wo*.62);q.addColorStop(0,`rgba(255,226,160,${.34*k*(1-open)})`);q.addColorStop(1,'rgba(255,226,160,0)');g.fillStyle=q;sRRect(g,-Wo/2-14,-Ho/2-14,Wo+28,Ho+28,24);g.fill();g.restore()}
    return}
  // --- bewegtes ---
  const vis=open>.04;
  if(vis){const S=sFussballZeichnen(g,t,70,45,seed,['#e8c240','#3f8f5f']);sWelle(g,W,H,R,t,6,6,20,S.goal)}
  const e=ease(1-open);
  const slat=(sy,i,col)=>{const hc=Ho/2/N+1.3,yc=sy*(i+.5)*(Ho/2/N),ho=5.6,yo=sy*(Ho/2+2.4+(N-1-i)*2.7);
    const h=sMix(ho,hc,e),y=sMix(yo,yc,e);
    const ix=Math.abs(y)<Ho/2;
    g.fillStyle='rgba(30,40,20,.26)';sRRect(g,-Wo/2-2+1.8*SHX,y-h/2+1.8*SHY,Wo+4,h,1.2);g.fill();
    g.fillStyle=col;sRRect(g,-Wo/2-2,y-h/2,Wo+4,h,1.2);g.fill();
    const gr=g.createLinearGradient(0,y-h/2,0,y+h/2);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(60,60,50,.16)');g.fillStyle=gr;sRRect(g,-Wo/2-2,y-h/2,Wo+4,h,1.2);g.fill();
    g.strokeStyle='rgba(120,110,90,.35)';g.lineWidth=.4;g.beginPath();for(let x=-Wo/2+6;x<Wo/2;x+=11){g.moveTo(x,y-h/2+.5);g.lineTo(x,y+h/2-.5)}g.stroke();
    g.strokeStyle='#e8c870';g.lineWidth=.45;g.setLineDash([2,1.5]);sRRect(g,-Wo/2-1,y-h/2+.7,Wo+2,h-1.4,.8);g.stroke();g.setLineDash([]);
    g.fillStyle='#6f7a76';g.fillRect(-Wo/2-2.4,y-h/2+.4,1.8,h-.8);g.fillRect(Wo/2+.6,y-h/2+.4,1.8,h-.8)};
  for(let i=N-1;i>=0;i--){slat(-1,i,'#f0ebde');slat(1,i,'#f0ebde')}
  if(e>.02&&e<.98&&Math.floor(t*3)%2===0)for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]])circ(g,sx*(Wo/2+3),sy*(H/2-3.2),.9,'#ff8a3a');
  if(e>.95){ // geschlossen: Dachfläche mit leiser Naht in der Mitte
    g.strokeStyle='rgba(120,110,90,.4)';g.lineWidth=.5;g.beginPath();g.moveTo(-Wo/2,0);g.lineTo(Wo/2,0);g.stroke();
    if(sn>.02){g.fillStyle=`rgba(246,250,252,${.78*sn})`;sRRect(g,-Wo/2-2,-Ho/2,Wo+4,Ho,6);g.fill()}}}

/* ===== kleine Zäune/Sockel ===== */
function sZaun(g,x,y,w,h,r,gap){g.save();g.lineJoin='round';
  g.strokeStyle='rgba(30,40,20,.22)';g.lineWidth=1.1;sRRect(g,x+.9*SHX,y+.9*SHY,w,h,r);g.stroke();
  g.strokeStyle='rgba(236,240,240,.8)';g.lineWidth=.8;sRRect(g,x,y,w,h,r);g.stroke();
  g.strokeStyle='rgba(120,130,135,.55)';g.lineWidth=.3;g.setLineDash([.6,.9]);sRRect(g,x+.2,y+.2,w-.4,h-.4,r);g.stroke();g.setLineDash([]);
  const per=2*(w+h);for(let s=0;s<per;s+=7){let px,py;if(s<w){px=x+s;py=y}else if(s<w+h){px=x+w;py=y+s-w}else if(s<2*w+h){px=x+w-(s-w-h);py=y+h}else{px=x;py=y+h-(s-2*w-h)}circ(g,px,py,.55,'#8d969e')}
  g.restore()}
function sSchnee(g,x,y,w,h,r,sn,k=.8){if(sn>.02){g.fillStyle=`rgba(246,250,252,${k*sn})`;sRRect(g,x,y,w,h,r);g.fill()}}
function sBank(g,x,y,w,a=0){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=PAL.shadow;g.fillRect(-w/2+.8*SHX,-.9+.8*SHY,w,1.8);g.fillStyle='#b98a5a';g.fillRect(-w/2,-.9,w,1.8);g.fillStyle='#d4a574';g.fillRect(-w/2,-.9,w,.7);g.restore()}

/* ===== Bolzplatz BZ 52x34 ===== */
function sBZ(g,seed,o){const t=o.t||0,mode=o.mode,sn=sSnow();
  if(mode!=='dyn'&&mode!=='light'){
    sPlatte(g,52,34,7,'#a9c27a');
    g.fillStyle='#98b866';sRRect(g,-21,-12.5,42,25,4);g.fill();
    const r=rng(seed+3);g.fillStyle='rgba(176,150,96,.5)';for(let i=0;i<5;i++){g.beginPath();g.ellipse((r()-.5)*28,(r()-.5)*14,3+r()*3,1.6+r()*1.5,r()*3,0,7);g.fill()}
    g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<14;i++)g.fillRect(-20+i*3,-12,1.5,24);
    sSchnee(g,-21,-12.5,42,25,4,sn);
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.5;g.strokeRect(-19,-11,38,22);g.beginPath();g.moveTo(0,-11);g.lineTo(0,11);g.stroke();g.beginPath();g.arc(0,0,4,0,7);g.stroke();
    for(const s of[-1,1]){g.strokeRect(s>0?13:-19,-5,6,10);// Tore
      g.fillStyle='rgba(30,40,20,.3)';g.fillRect(s*19.5-(s>0?0:2.2)+.7*SHX,-3+.7*SHY,2.2,6);g.strokeStyle='#f6f2e4';g.lineWidth=.6;g.strokeRect(s*19.5-(s>0?0:2.2),-3,2.2,6);g.fillStyle='rgba(220,225,230,.45)';g.fillRect(s*19.5-(s>0?0:2.2),-3,2.2,6)}
    sZaun(g,-22,-13.5,44,27,4);
    sBank(g,-9,16.2,7);sBank(g,10,-16.2,7);
    g.fillStyle='#c8553d';g.fillRect(14,15.3,2.6,1.8);g.fillStyle='#3d74c8';g.fillRect(16.8,15.5,2.2,1.6);  // Rucksäcke
  }
  if(mode==='static'||mode==='light')return;
  const cs=['#d9483a','#e8c240','#3d74c8'],cs2=['#4f9c8f','#f2efe6','#d98b3a'];
  const P=(k,tm)=>{const sx=k<3?-1:1;return[sx*(5+Math.sin(tm*.9+k*2.1)*9)+Math.sin(tm*.4+k)*3,Math.sin(tm*1.1+k*1.7)*7.2]};
  for(let k=0;k<6;k++)sBahn(g,tm=>P(k,tm),t,(k<3?cs:cs2)[k%3],{face:k<3?0:PI,k:.95,hair:['#4a3526','#d8b050','#2b2420'][k%3]});
  const c=Math.floor(t/1.3),fr=(t/1.3)%1,a=P(c%6,t),b=P((c+2)%6,t),e=ease(fr);sBall(g,sMix(a[0],b[0],e)+.8,sMix(a[1],b[1],e),Math.sin(e*PI)*.5,{r:.9})}

/* ===== Tennisplatz TE 50x30 ===== */
function sTE(g,seed,o){const t=o.t||0,mode=o.mode,sn=sSnow(),L=18;
  if(mode!=='dyn'&&mode!=='light'){
    sPlatte(g,54,34,7,'#a9c27a');
    g.fillStyle='#b95b3b';sRRect(g,-21,-12,42,24,3);g.fill();g.fillStyle='#cf6f47';g.fillRect(-18,-8.9,36,17.8);
    g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<9;i++)g.fillRect(-18,-8.9+i*2,36,1);
    sSchnee(g,-21,-12,42,24,3,sn,.85);
    g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=.45;g.strokeRect(-18,-8.9,36,17.8);g.strokeRect(-18,-6.6,36,13.2);
    g.beginPath();g.moveTo(-9.4,-6.6);g.lineTo(-9.4,6.6);g.moveTo(9.4,-6.6);g.lineTo(9.4,6.6);g.moveTo(-9.4,0);g.lineTo(9.4,0);g.moveTo(-18,-.01);g.lineTo(-17.2,0);g.moveTo(18,0);g.lineTo(17.2,0);g.stroke();
    // Netz in der Mitte (x=0), Pfosten, Schatten
    g.fillStyle='rgba(30,40,20,.3)';g.fillRect(.6*SHX,-9.4+.6*SHY,1,18.8);g.fillStyle='#eef1f0';g.fillRect(-.4,-9,.8,18);g.strokeStyle='rgba(60,70,75,.6)';g.lineWidth=.3;g.setLineDash([.5,.5]);g.beginPath();g.moveTo(0,-9);g.lineTo(0,9);g.stroke();g.setLineDash([]);
    circ(g,0,-9.5,.8,'#454d54');circ(g,0,9.5,.8,'#454d54');
    // Schiedsrichterstuhl, Schirm mit Bank
    g.fillStyle=PAL.shadow;g.fillRect(-1.6+SHX,-11.8+SHY,3,3.2);g.fillStyle='#e8e4da';g.fillRect(-1.6,-11.8,3,3.2);g.strokeStyle='#8d969e';g.lineWidth=.35;g.strokeRect(-1.6,-11.8,3,3.2);
    sZaun(g,-22,-13,44,26,3);
    sBank(g,-5,15.4,6);g.fillStyle=PAL.shadow;g.beginPath();g.arc(-16+.6*SHX,14.4+.6*SHY,2.5,0,7);g.fill();circ(g,-16,14.4,2.5,'#e8c240');
    for(let k=0;k<6;k++){g.fillStyle=k%2?'#e8c240':'#f2efe6';g.beginPath();g.moveTo(-16,14.4);g.arc(-16,14.4,2.5,k*PI/3,(k+1)*PI/3);g.fill()}circ(g,-16,14.4,.4,'#8d969e');
  }
  if(mode==='static'||mode==='light')return;
  const cyc=1.6,n=Math.floor(t/cyc),fr=(t%cyc)/cyc,dir=n%2?-1:1;
  const ay=n=>Math.sin(n*2.7+seed)*5,pa=(tm)=>{const m=Math.floor(tm/cyc),f=(tm%cyc)/cyc;const aim=ay(m);return[ -dir*0,0]};
  const ballY=(m)=>Math.sin(m*2.7+seed)*5.2;
  const from=n%2?[L,ballY(n-1)]:[-L,ballY(n-1)],to=n%2?[-L,ballY(n)]:[L,ballY(n)];
  const bx=sMix(from[0],to[0],fr),by=sMix(from[1],to[1],fr),alt=Math.sin(fr*PI)*1.1;
  // Spieler: folgt Schlagpunkt
  const pl=(side)=>{const tm=t;const m=Math.floor(tm/cyc),f=(tm%cyc)/cyc;const my=m%2?(side>0?ballY(m):ballY(m-1)):(side>0?ballY(m-1):ballY(m));
    return[side*(L+1.5)-side*Math.sin(f*PI)*.6,my*.9+Math.sin(tm*2+side)*.3]};
  sFig(g,...pl(-1),0,'#f2efe6',t*5,.5,{hair:'#d8b050',shorts:'#3d74c8'});sFig(g,...pl(1),PI,'#e8892a',t*5,.5,{hair:'#2b2420',shorts:'#f2efe6'});
  sBall(g,bx,by,alt,{r:.75,col:'#e4f06a'});
  sFig(g,0,-13.6,PI/2,'#3d74c8',0,0,{k:.9})}

/* ===== Basketballfeld BB 38x24 ===== */
function sBB(g,seed,o){const t=o.t||0,mode=o.mode,sn=sSnow();
  if(mode!=='dyn'&&mode!=='light'){
    sPlatte(g,38,30,6,'#8b9097');
    g.fillStyle='#4e8f86';sRRect(g,-16,-8.8,32,17.6,2);g.fill();
    g.fillStyle='#d9774a';g.fillRect(-16,-3.2,8.4,6.4);g.fillRect(7.6,-3.2,8.4,6.4);
    g.strokeStyle='rgba(255,255,255,.92)';g.lineWidth=.45;g.strokeRect(-14.5,-7.6,29,15.2);g.beginPath();g.moveTo(0,-7.6);g.lineTo(0,7.6);g.stroke();g.beginPath();g.arc(0,0,2.2,0,7);g.stroke();
    for(const s of[-1,1]){g.strokeRect(s>0?6.4:-14.5,-2.9,8.1,5.8);g.beginPath();g.arc(s*8.1,0,2.4,s>0?PI/2:-PI/2,s>0?PI*1.5:PI/2,s<0?false:false);g.stroke();
      g.beginPath();g.arc(s*12.6,0,6.4,s>0?PI-1.15:-1.15+.0,s>0?PI+1.15:1.15);g.stroke();
      g.fillStyle='rgba(30,40,20,.3)';g.fillRect(s*13.4+.7*SHX-(s>0?0:.8),-1.6+.7*SHY,.8,3.2);g.fillStyle='#f6f2e4';g.fillRect(s*13.4-(s>0?0:.8),-1.6,.8,3.2);
      g.strokeStyle='#e8742a';g.lineWidth=.45;g.beginPath();g.arc(s*12.2,0,.95,0,7);g.stroke();g.lineWidth=.45;g.strokeStyle='rgba(255,255,255,.92)'}
    sSchnee(g,-16,-8.8,32,17.6,2,sn,.85);
    sZaun(g,-18,-10.4,36,20.8,2.5);
    // zweistufige Bank
    g.fillStyle=PAL.shadow;g.fillRect(-7+.9*SHX,10.9+.9*SHY,14,2.6);g.fillStyle='#b98a5a';g.fillRect(-7,10.9,14,1.1);g.fillStyle='#d4a574';g.fillRect(-7,12.2,14,1.1);
    for(let k=0;k<4;k++)sMenge(g,-5+k*3.3,11.5,1,seed+k,.4,.4);
  }
  if(mode==='static'||mode==='light')return;
  const Q=(k,tm)=>{const sx=k<3?-1:1,ph=tm*.8+k*2.1;return[sx*(5+Math.sin(ph)*7.5)+Math.sin(tm*.6+k)*2.4,Math.sin(tm*1.15+k*1.9)*5.6]};
  for(let k=0;k<6;k++)sBahn(g,tm=>Q(k,tm),t,k<3?'#e8c240':'#f2efe6',{face:k<3?0:PI,k:.95,shorts:'#2f3340',hair:k%2?'#2b2420':'#7a4a2a'});
  const c=Math.floor(t/1.2),fr=(t/1.2)%1,a=Q(c%6,t),b=Q((c+3)%6,t),e=ease(fr);
  const dr=(fr<.5);sBall(g,sMix(a[0],b[0],e)+.8,sMix(a[1],b[1],e),Math.abs(Math.sin(t*9))*.55+Math.sin(e*PI)*.5,{r:.9,col:'#e8742a'})}

/* ===== Sportplatz mit Laufbahn LB 104x66 ===== */
function sLB(g,seed,o){const t=o.t||0,mode=o.mode,sn=sSnow(),TW=96,TH=54,TR=27,lw=1.7;
  if(mode!=='dyn'&&mode!=='light'){
    sPlatte(g,104,74,12,'#a9c27a');
    g.fillStyle='#c4624a';sRRect(g,-TW/2,-TH/2,TW,TH,TR);g.fill();
    const iw=TW-10*lw*.85,ih=TH-10*lw*.85;
    g.fillStyle='#86b05a';sRRect(g,-TW/2+5*lw,-TH/2+5*lw,TW-10*lw,TH-10*lw,TR-5*lw);g.fill();
    for(let i=0;i<8;i++){g.fillStyle=i%2?'rgba(255,255,255,.04)':'rgba(0,0,0,.035)';g.fillRect(-TW/2+5*lw+i*8.8,-TH/2+5*lw,8.8,TH-10*lw)}
    for(let k=0;k<=5;k++)sRing(g,TW,TH,TR,k*lw,k%5===0?.5:.35,'rgba(255,255,255,.85)');
    // Zielstrich (Schachbrett) auf der unteren Geraden rechts
    for(let k=0;k<5;k++)for(let m=0;m<2;m++){g.fillStyle=(k+m)%2?'#2f3340':'#f6f2e4';g.fillRect(14+m*.9,TH/2-(k+1)*lw,.9,lw)}
    // Mittelfeld: Fussball-Linien klein, Weitsprunggrube, Hochsprung
    g.save();g.translate(0,0);g.scale(.72,.72);sFussballLinien(g,70,38,.55);g.restore();
    g.fillStyle='#e8d6a4';g.fillRect(-35,-14.5,10,3.2);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.3;g.strokeRect(-35,-14.5,10,3.2);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(-46,-14,11,.5);
    g.fillStyle='#c4624a';g.beginPath();g.arc(29,-12,3.6,PI,PI*2);g.fill();g.fillStyle='#4f7fb8';g.fillRect(26,-12.6,6,2.6);
    sSchnee(g,-TW/2+5*lw,-TH/2+5*lw,TW-10*lw,TH-10*lw,TR-5*lw,sn,.7);
    // Tribüne unten
    g.fillStyle=PAL.shadow;g.fillRect(-26+1.6*SHX,TH/2+2.6+1.6*SHY,52,6);g.fillStyle='#a8483a';g.fillRect(-26,TH/2+2.6,52,6);
    for(let i=0;i<3;i++){g.fillStyle=i%2?'#b5564a':'#9a3f35';g.fillRect(-26,TH/2+2.6+i*2,52,2)}
    const r=rng(seed);for(let i=0;i<46;i++){circ(g,-25+i*1.1,TH/2+3.6+(r()*3|0)*1.9,.55,['#ece7da','#4f78b8','#e3c155'][(r()*3)|0])}
    g.fillStyle='#d9d4c6';sRRect(g,-27,TH/2-.5+1.4,54,2.1,.8);g.fill();stitch(g,-26.5,TH/2+1.2,53,1.5,.4);
    if(sn>.02){g.fillStyle=`rgba(246,250,252,${.8*sn})`;g.fillRect(-27,TH/2+.9,54,2.2)}
    // Vereinshaus
    g.fillStyle=PAL.shadow;g.fillRect(40+1.6*SHX,TH/2-4+1.6*SHY,10,6.6);g.fillStyle='#c98a5a';g.fillRect(40,TH/2-4,10,6.6);g.fillStyle='#a8483a';g.fillRect(40,TH/2-4,10,3.3);g.fillStyle='#d98a7a';g.fillRect(40,TH/2-4,10,1);stitch(g,40.8,TH/2-3.3,8.4,5.2,.4);
    if(sn>.02){g.fillStyle=`rgba(246,250,252,${.8*sn})`;g.fillRect(40,TH/2-4,10,3.3)}
    [[-1,-1],[1,-1]].forEach(([sx,sy])=>sMast(g,sx*(TW/2-4),sy*(TH/2+4.5),0,0));
  }
  if(mode==='light'){const k=DAY.lightsOn;if(k>.03){g.save();g.globalCompositeOperation='lighter';sGlow(g,0,0,56,.26*k);for(const sx of[-1,1])sGlow(g,sx*(TW/2-4),-(TH/2+4.5),4.5,.7*k,'255,250,220');g.restore()}return}
  if(mode==='static')return;
  const lane=[0,1,2,3,4],cols=['#e8c240','#f2efe6','#3d74c8','#4f9c8f','#8a6aa8'];
  lane.forEach(k=>{const ins=(k+.5)*lw,P=sPer(TW,TH,TR,ins),v=24+k*1.1+(k%2)*1.6,s0=P*[.62,.55,.5,.4,.33][k]+t*v;
    const f=tm=>{const q=sPt(TW,TH,TR,ins,P*[.62,.55,.5,.4,.33][k]+tm*v);return[q[0],q[1]]};
    sBahn(g,f,t,cols[k],{face:0,k:.95,shorts:'#2f3340',hair:k%2?'#2b2420':'#7a4a2a'})});
  // zwei Trainer am Rand, einer im Sand
  const w=(Math.floor(t/3.4)%2),p=(t%3.4)/3.4;
  const jump=tm=>{const c=((tm%5)/5),x=-52+Math.min(1,c/.7)*17+(c>.7?(c-.7)/.3*5:0);return[x,-12.9+(c>.7?Math.sin((c-.7)/.3*PI)*0:0)]};
  sBahn(g,jump,t,'#d9483a',{face:0,k:.95});sFig(g,34,-7,PI/2,'#f2efe6',0,0,{k:.9,hair:'#8a8a8a'});sFig(g,-34,-17.5,0,'#e8892a',0,0,{k:.9})}

/* Eintrag für ART.building/size: Typ BZ/TE/BB/LB/FS/AF/DS, Stufe 1. Gebaut wird nur der ruhende Teil (mode 'static'); Spieler, Ball, Dach, Anzeige zeichnet das Spiel als bewegte Ebene. Immer ungedreht (Schatten!). */
for(const T of Object.keys(SPW))VAR[T+'1']=[0].map(k=>r=>{const sd=Math.floor(r()*9000)+1,[w,h]=sportSize(T,k);return{w,h,chim:[],draw:(g,a)=>sport(g,T,sd,a,{mode:'static',pk:k})}});
