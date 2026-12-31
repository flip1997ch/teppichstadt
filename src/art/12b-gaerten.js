// ---------- Gärten um Wohnhäuser (Entwurf, noch nicht im Spiel eingebaut) ----------
// Ein Garten gehört zu einem Haus (Ursprung = Hausmitte, Front = -y, Rückseite = +y).
// L = {x,y,a,w,d,l,r,f,b,seed}: Haus w×d, Ränder links/rechts/vorn/hinten (px), x,y,a = Lage und Drehung in der Welt.
// gardenBase(g,list)           Rasenflächen aller Gärten, benachbarte verschmelzen zu EINER Fläche (Naht nur am Aussenrand). Zuerst zeichnen.
// gardenDetail(g,L,o)          Einzelheiten je Garten, vor dem Haus zeichnen. o={stage:1..3, t, life, front:'weg'|'strasse'|'pflaster', season}
// gardenLife(g,L,o)            Bewohner (Haustier, Kinder, Wäsche) nach dem Haus zeichnen.
const GA={fill:'#a9cc7b',fill2:'#9fc472',edge:'rgba(70,105,45,.6)',stitch:'rgba(255,250,225,.5)'};
function gaBlob(g,L){const q=rng((L.seed||1)*977+5),x0=-L.w/2-L.l,x1=L.w/2+L.r,y0=-L.d/2-L.f,y1=L.d/2+L.b,P=[],N=5;
  const edge=(ax,ay,bx,by)=>{for(let i=0;i<N;i++){const t=i/N;P.push([ax+(bx-ax)*t+(q()-.5)*3,ay+(by-ay)*t+(q()-.5)*3])}};
  edge(x0+4,y0,x1-4,y0);edge(x1,y0+4,x1,y1-4);edge(x1-4,y1,x0+4,y1);edge(x0,y1-4,x0,y0+4);
  g.beginPath();const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];g.moveTo(...m(P[P.length-1],P[0]));
  for(let i=0;i<P.length;i++){const n=P[(i+1)%P.length],c=m(P[i],n);g.quadraticCurveTo(P[i][0],P[i][1],c[0],c[1])}g.closePath()}
// Strassenkante (Weltpunkte) in Gartenkoordinaten, nach x aufsteigend
function gaLocalEdge(L,edge){const ca=Math.cos(-(L.a||0)),sa=Math.sin(-(L.a||0)),r=edge.map(([X,Y])=>{const dx=X-(L.x||0),dy=Y-(L.y||0);return[dx*ca-dy*sa,dx*sa+dy*ca]});return r[0][0]>r[r.length-1][0]?r.reverse():r}
function gaClipEdge(g,E){g.beginPath();g.moveTo(E[0][0],E[0][1]);for(const p of E)g.lineTo(p[0],p[1]);g.lineTo(E[E.length-1][0],900);g.lineTo(E[0][0],900);g.closePath();g.clip()}
function gaSeasonCol(c){const S=SEASON;let x=c;if(S.fall>0)x=mixC(x,'#c4c26a',Math.min(.3,S.fall*.3));if(S.snow>0)x=mixC(x,'#eef3f4',Math.min(.9,S.snow*.9));return x}
function gardenBase(g,list){g.save();
  // L.edge: Strassenkante (Weltpunkte). Der Garten liegt dahinter, alles davor wird abgeschnitten, sein Rand folgt der Kante.
  const each=(f)=>{for(const L of list){g.save();g.translate(L.x,L.y);g.rotate(L.a||0);if(L.edge&&L.edge.length>1)gaClipEdge(g,gaLocalEdge(L,L.edge));gaBlob(g,L);f(L);g.restore()}};
  each(()=>{g.lineJoin='round';g.strokeStyle=gaSeasonCol(GA.edge);g.lineWidth=3.2;g.stroke()});
  each(L=>{g.fillStyle=gaSeasonCol(((L.seed||1)%3)?GA.fill:GA.fill2);g.fill()});
  each(L=>{g.fillStyle=gaSeasonCol(GA.fill);g.globalAlpha=.55;g.fill();g.globalAlpha=1});
  each(L=>{g.save();g.clip();gaBlob(g,L);g.strokeStyle=GA.stitch;g.lineWidth=1.6;g.setLineDash([3,2.6]);g.stroke();g.restore()});
  g.restore()}
const gaShadow=(g,x,y,rx,ry)=>{g.fillStyle='rgba(30,40,20,.2)';g.beginPath();g.ellipse(x+1,y+1.4,rx,ry,0,0,7);g.fill()};
function gaHedge(g,x0,y0,x1,y1,q,gap){const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/3.4)),c=['#3f7f43','#4c8e4a','#5a9a4c'];
  for(let i=0;i<=n;i++){if(gap&&Math.abs(i/n-gap)<.09)continue;const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,r=1.9+q()*.7;circ(g,x+1,y+1.2,r,'rgba(30,50,20,.22)');circ(g,x,y,r,c[(q()*3)|0]);circ(g,x-.5,y-.6,r*.45,'#78b062')}}
function gaFence(g,x0,y0,x1,y1,q,gap){const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/3.6));g.lineCap='round';
  for(let i=0;i<n;i++){const t=i/n,t2=(i+1)/n;if(gap&&Math.abs((t+t2)/2-gap)<.1)continue;if(q()<.1)continue;
    g.strokeStyle='rgba(60,50,30,.18)';g.lineWidth=1.8;g.beginPath();g.moveTo(x0+(x1-x0)*t+.8,y0+(y1-y0)*t+1);g.lineTo(x0+(x1-x0)*t2+.8,y0+(y1-y0)*t2+1);g.stroke();
    g.strokeStyle='#efe4cb';g.lineWidth=1.2;g.beginPath();g.moveTo(x0+(x1-x0)*t,y0+(y1-y0)*t);g.lineTo(x0+(x1-x0)*t2,y0+(y1-y0)*t2);g.stroke();
    g.fillStyle='#cdbf9c';g.fillRect(x0+(x1-x0)*t-.6,y0+(y1-y0)*t-.6,1.2,1.2)}}
function gaFlowerBed(g,x,y,w,h,q,cols){g.fillStyle='#7a5a3c';g.beginPath();g.roundRect(x,y,w,h,1.6);g.fill();g.fillStyle='#8c6a48';g.beginPath();g.roundRect(x+.6,y+.5,w-1.2,h*.5,1.2);g.fill();
  const n=Math.round(w*h/5);for(let i=0;i<n;i++){const fx=x+1+q()*(w-2),fy=y+1+q()*(h-2);circ(g,fx,fy,.85,cols[(q()*cols.length)|0]);circ(g,fx-.2,fy-.2,.3,'#fff8')}}
function gaVeg(g,x,y,w,h,q){g.fillStyle='#7a5a3c';g.fillRect(x,y,w,h);const rows=Math.max(2,Math.floor(h/3.2));
  for(let r=0;r<rows;r++){const yy=y+1.6+r*(h-2.4)/Math.max(1,rows-1),c=['#5f9a45','#79ac4c','#b8c24a','#8aa83e'][r%4];g.fillStyle='#6a4c32';g.fillRect(x+.8,yy-.8,w-1.6,1.6);
    for(let i=0;i<w/2.6;i++)circ(g,x+1.6+i*2.6+q(),yy,1+q()*.4,c)}}
function gaLine(g,x0,y0,x1,y1,q,t){ // Wäscheleine mit Wäsche
  g.fillStyle='#8a6a48';g.fillRect(x0-.6,y0-.6,1.2,1.2);g.fillRect(x1-.6,y1-.6,1.2,1.2);
  g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.5;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
  const n=4+((q()*2)|0),cs=['#f6f2e8','#e9a0a0','#8fb4dc','#f0d68a','#b9d8b0','#d9c0e8'],an=Math.atan2(y1-y0,x1-x0);
  for(let i=0;i<n;i++){const u=(i+.6)/(n+.3),x=x0+(x1-x0)*u,y=y0+(y1-y0)*u,k=q(),c=cs[(q()*cs.length)|0],sw=Math.sin(t*1.6+i*1.3)*.25;
    g.save();g.translate(x,y);g.rotate(an+Math.PI/2*0+0);
    // hängt senkrecht zur Leine: Schatten, Stoff, dunklere Unterkante, zwei Klammern
    const w=k<.35?4.2:2.8,h=k<.35?2.4:3.4+sw;g.fillStyle='rgba(30,40,20,.2)';g.fillRect(-w/2+.6,.8,w,h);
    g.fillStyle=c;g.fillRect(-w/2,0,w,h);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(-w/2,h-.7,w,.7);
    if(k>=.35&&k<.7){g.fillStyle=c;g.fillRect(-w/2-.9,0,.9,1.4);g.fillRect(w/2,0,.9,1.4)} // Hemd mit Ärmeln
    g.fillStyle='#8a6a48';g.fillRect(-w/2+.3,-.3,.5,.8);g.fillRect(w/2-.8,-.3,.5,.8);g.restore()}}
function gaPatio(g,x,y,w,h,q){g.fillStyle='rgba(30,40,20,.2)';g.fillRect(x+.8,y+.8,w,h);g.fillStyle='#cdc3ad';g.fillRect(x,y,w,h);g.strokeStyle='rgba(0,0,0,.1)';g.lineWidth=.4;
  for(let i=1;i<w/3;i++){g.beginPath();g.moveTo(x+i*3,y);g.lineTo(x+i*3,y+h);g.stroke()}for(let j=1;j<h/3;j++){g.beginPath();g.moveTo(x,y+j*3);g.lineTo(x+w,y+j*3);g.stroke()}}
function gaShed(g,x,y,w,h,col){g.fillStyle='rgba(30,40,20,.24)';g.fillRect(x+1.2,y+1.6,w,h);g.fillStyle=col;g.fillRect(x,y,w,h);g.fillStyle=darken(col,.16);g.fillRect(x+w/2,y,w/2,h);g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.5;g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);g.stroke()}
function gardenDetail(g,L,o={}){const st=o.stage||1,q=rng((L.seed||1)*313+st),t=o.t||0,w=L.w,d=L.d;
  g.save();g.translate(L.x||0,L.y||0);g.rotate(L.a||0);g.lineJoin='round';
  const x0=-w/2-L.l,x1=w/2+L.r,y0=-d/2-L.f,y1=d/2+L.b,by=d/2+L.b-2.5;
  // Strassenkante in Gartenkoordinaten (dicht abgetastet), ey(x) = Höhe der Kante bei x
  const edgeW=o.edge||L.edge,FE=!!edgeW&&o.front!=='pflaster';
  const E=FE?(()=>{const r=gaLocalEdge(L,edgeW),out=[r[0]];for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let k=1;k<=n;k++)out.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return out})():null;
  const ey=x=>{let b=E[0];for(const p of E)if(Math.abs(p[0]-x)<Math.abs(b[0]-x))b=p;return b[1]};
  const sub=(xa,xb,inset)=>E.filter(p=>p[0]>=xa&&p[0]<=xb).map(p=>[p[0],p[1]+inset]);
  const fy=FE?ey(0)+2.5:-d/2-L.f+2.5;
  if(FE)gaClipEdge(g,E); // nichts über der Strassenkante
  const sideR=q()<.5?1:-1;
  // 0) Rasenmuster (Stufe 3: gemähte Streifen)
  if(st>=3){g.save();gaBlob(g,L);g.clip();g.fillStyle='rgba(255,255,255,.07)';for(let x=x0;x<x1;x+=6)g.fillRect(x,y0,3,y1-y0);g.restore()}
  // 1) Weg von der Haustür zur Strasse (Trampelpfad -> Steinplatten -> Plattenweg)
  const px=((q()-.5)*w*.4)|0;const gy=FE?ey(px)+1:y0+.6,fyp=FE?ey(px)+2.5:fy,FD=-d/2-fyp;
  if(o.front==='pflaster'){}
  else if(st===1){g.strokeStyle='rgba(185,150,95,.55)';g.lineCap='round';g.lineWidth=3;g.beginPath();g.moveTo(px,-d/2);g.bezierCurveTo(px+3,-d/2-FD*.4,px-3,-d/2-FD*.7,px+1,fyp);g.stroke();
    g.strokeStyle='rgba(215,185,135,.55)';g.lineWidth=1.6;g.stroke()}
  else{for(let y=-d/2-1.2;y>fyp;y-=3.4){g.fillStyle='rgba(30,40,20,.16)';g.fillRect(px-1.6+.5,y+.6,3.4,2.4);g.fillStyle=st>=3?'#d6cdb9':'#c9b78f';g.fillRect(px-1.7,y-1.2,3.4,2.4)}}
  // 2) Rand: Zaun (Stufe 1, mit Lücken), Hecke (ab 2, ab 3 geschlossen mit Tor)
  const frontLine=(kind)=>{if(!FE){const yy=y0+1.5;if(kind==='hedge'){gaHedge(g,x0+3,yy,px-3.5,yy,q);gaHedge(g,px+3.5,yy,x1-3,yy,q)}else{gaFence(g,x0+3,yy,px-3.5,yy,q,0);gaFence(g,px+3.5,yy,x1-3,yy,q,0)}return}
    for(const[a,b]of[[x0+3,px-3.5],[px+3.5,x1-3]]){const P=sub(a,b,2.2);
      if(kind==='hedge'){const cc=['#3f7f43','#4c8e4a','#5a9a4c'];for(let i=0;i<P.length;i+=1){const r=1.9+q()*.6;circ(g,P[i][0]+1,P[i][1]+1.2,r,'rgba(30,50,20,.22)')}for(let i=0;i<P.length;i+=1){const r=1.9+q()*.6;circ(g,P[i][0],P[i][1],r,cc[(q()*3)|0]);circ(g,P[i][0]-.5,P[i][1]-.6,r*.45,'#78b062')}}
      else{for(let i=0;i<P.length-1;i++){if(q()<.1)continue;g.lineCap='round';g.strokeStyle='rgba(60,50,30,.18)';g.lineWidth=1.8;g.beginPath();g.moveTo(P[i][0]+.8,P[i][1]+1);g.lineTo(P[i+1][0]+.8,P[i+1][1]+1);g.stroke();g.strokeStyle='#efe4cb';g.lineWidth=1.2;g.beginPath();g.moveTo(...P[i]);g.lineTo(...P[i+1]);g.stroke()}}}};
  const hx=[[x0+3,y1-1,x1-3,y1-1]];const sy=(x)=>FE?ey(x)+4:y0+3;if(!L.nl)hx.push([x0+1,sy(x0+1),x0+1,y1-3]);if(!L.nr)hx.push([x1-1,sy(x1-1),x1-1,y1-3]);
  // Grenze zum Nachbargarten: nur einzelne Büsche/Pfosten, die Rasenfläche läuft durch
  const nb=(x)=>{const n=3+((q()*2)|0);for(let i=0;i<n;i++){const ys=FE?ey(x)+6:y0+8,yy=ys+(y1-ys-8)*(i+q()*.6)/n;circ(g,x+1,yy+1.2,1.7,'rgba(30,50,20,.2)');circ(g,x,yy,1.7,'#4c8e4a');circ(g,x-.5,yy-.5,.8,'#78b062')}};
  if(L.nr&&st>=2)nb(x1-1);
  if(o.front==='pflaster'&&st===1){hx.length=0;hx.push([x0+3,y1-1,x1-3,y1-1])}
  if(st===1){for(const e of hx)gaFence(g,...e,q,0)}
  else{for(const e of hx)gaHedge(g,...e,q,0);if(o.front==='pflaster'){}else if(st>=3){frontLine('hedge');
      g.fillStyle='#e9dfc8';g.fillRect(px-3.6,gy,1.1,2);g.fillRect(px+2.5,gy,1.1,2)}
    else frontLine('fence')}
  if(st===1&&o.front!=='pflaster'){frontLine('fence');g.fillStyle='#cdbf9c';g.fillRect(px-3.6,gy,1.1,2);g.fillRect(px+2.5,gy,1.1,2)}
  // 3) Inhalt nach Stufe
  const side=sideR>0?1:-1,bx=side>0?w/2+2:-w/2-L.l+2.5;
  if(st===1){ // Wiese: Baum, Holzstapel, Blümchen
    g.save();g.translate(side>0?x1-9:x0+9,by-9);tree(g,5+q()*2.5,(L.seed||1)*7,0,{kind:q()<.5?'fruit':'leaf'});g.restore();
    g.fillStyle='#8a6a48';for(let i=0;i<3;i++)g.fillRect(side>0?w/2+3:-w/2-6,d/2-6+i*1.5,3.6,1.2);
    for(let i=0;i<7;i++)circ(g,x0+4+q()*(x1-x0-8),y0+6+q()*(y1-y0-12),.8,['#fff','#f6d24a','#f6b6c8'][i%3]);
  }else if(st===2){ // Gemüsebeet, Wäscheleine, Obstbaum, Regentonne
    gaVeg(g,side>0?x0+4:x1-4-Math.min(14,w*.45),by-8,Math.min(14,w*.45),7,q);
    gaLine(g,side>0?w/2+3:-w/2-3,d/2-1,side>0?x1-4:x0+4,d/2+L.b*.5,q,t);
    g.save();g.translate(side>0?x1-7:x0+7,by-4);tree(g,4.5,(L.seed||1)*11,0,{kind:'fruit'});g.restore();
    circ(g,side>0?w/2+3.5:-w/2-3.5,-d/2+4,1.5,'#6a7a86');circ(g,side>0?w/2+3.5:-w/2-3.5,-d/2+4,1,'#4a8cb0');
    for(let i=0;i<4;i++)circ(g,x0+4+q()*(x1-x0-8),y0+6+q()*(y1-y0-12),.8,['#fff','#f6d24a','#f6b6c8'][i%3]);
  }else{ // gepflegt: Beete vorn, Terrasse mit Tisch+Schirm, Gartenhaus, Baum
    const cs=[['#f6b6c8','#fff','#d8453a'],['#f6d24a','#fff','#b8a8e8']][(L.seed||1)%2];
    if(FE){for(const[a,b]of[[x0+5,px-5],[px+5,x1-5]]){const P=sub(a,b,7);if(P.length<2)continue;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#7a5a3c';g.lineWidth=4;g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();for(let i=0;i<P.length;i++){circ(g,P[i][0]+(q()-.5)*1.5,P[i][1]+(q()-.5)*3,.85,cs[(q()*cs.length)|0])}}}else if(o.front!=='pflaster'){gaFlowerBed(g,x0+3,y0+4,Math.max(5,px-3-x0-4),4.2,q,cs);gaFlowerBed(g,px+4.5,y0+4,Math.max(5,x1-px-9),4.2,q,cs)}
    const tx=side>0?w/2+1.5:-w/2-L.l+1.5,tw=Math.max(7,L.l>6||L.r>6?(side>0?L.r:L.l)-3:7);
    gaPatio(g,side>0?w/2:-w/2-tw,d/2-9,tw,9,q);
    g.fillStyle='#6a4c32';circ(g,(side>0?w/2:-w/2-tw)+tw/2,d/2-4.5,1.8,'#b08a5a');
    circ(g,(side>0?w/2:-w/2-tw)+tw/2-1.4,d/2-3,.9,'#e8dcc0');circ(g,(side>0?w/2:-w/2-tw)+tw/2+1.4,d/2-6,.9,'#e8dcc0');
    const ux=(side>0?w/2:-w/2-tw)+tw/2+.6,uy=d/2-5;g.fillStyle='rgba(30,40,20,.2)';g.beginPath();g.arc(ux+1,uy+1.2,4.4,0,7);g.fill();
    const uc=['#d8453a','#e8c240','#3d74c8'][(L.seed||1)%3];for(let i=0;i<8;i++){g.fillStyle=i%2?uc:'#f4efe2';g.beginPath();g.moveTo(ux,uy);g.arc(ux,uy,4.2,i*Math.PI/4,(i+1)*Math.PI/4);g.fill()}circ(g,ux,uy,.5,'#6a4c32');
    gaShed(g,side>0?x0+3:x1-3-5,by-6.5,5,5.5,['#a8693e','#8aa07a','#b89a6a'][(L.seed||1)%3]);
    g.save();g.translate(side>0?x1-8:x0+8,by-12);tree(g,5.5,(L.seed||1)*13,0,{kind:q()<.5?'birch':'fruit'});g.restore();
    gaVeg(g,side>0?x0+10:x1-10-8,by-5,8,4,q);
  }
  g.restore()}
// Bewohner: Haustier, Kinder, Gartenarbeit (nur Stufe 2-3, Stufe 1 höchstens ein Haustier)
function gardenLife(g,L,o={}){const st=o.stage||1,q=rng((L.seed||1)*701+3),t=o.t||0,w=L.w,d=L.d;g.save();g.translate(L.x||0,L.y||0);g.rotate(L.a||0);
  const x0=-w/2-L.l,x1=w/2+L.r,y1=d/2+L.b,k=q(),sx=(q()<.5?-1:1),cx=sx>0?(w/2+x1)/2:(-w/2+x0)/2;
  const who=(kind,x,y,dir,ex)=>{g.save();g.translate(x,y);g.rotate(dir);if(kind==='dog'||kind==='cat')animal(g,kind,{a:0,t,seed:(L.seed||1),...ex});else human(g,{seed:(L.seed||1)*3+ex.i,age:ex.age,pose:ex.pose,t,a:0});g.restore()};
  if(k<.45)who(q()<.6?'dog':'cat',cx+Math.sin(t*.5)*2,y1-9,sx>0?0:Math.PI,{});
  if(st>=2&&k>.3){ // Kinder mit Ball
    who('h',cx-3,y1-14,0,{i:1,age:'kid',pose:'walk'});who('h',cx+4,y1-12,Math.PI,{i:2,age:'kid',pose:'stand'});
    const bp=(Math.sin(t*2.2)+1)/2;circ(g,cx-1+bp*4,y1-13+Math.sin(t*3)*.4,.9,'#fff');circ(g,cx-1+bp*4,y1-13,.9,'#e8453a');g.fillStyle='#fff';g.fillRect(cx-1+bp*4-.9,y1-13.2,1.8,.5)}
  if(st>=3&&k<.7)who('h',(sx>0?x0+12:x1-12),y1-18,0,{i:3,age:'adult',pose:'stand'});
  g.restore()}
