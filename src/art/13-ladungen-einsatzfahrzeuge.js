// ---------- Ressourcen: Ladungen ----------
const RES={food:'#e8c240',wood:'#c08a4a',stone:'#a9b3ba',goods:'#d0a060',money:'#f0c040',people:'#eef1f3'};
function logs(g,x,y,len,n,a,dir='x'){for(let i=0;i<n;i++){const yy=y+i*2.6;g.fillStyle=PAL.shadow;g.fillRect(x+1,yy+1.2,len,2.4);
  g.fillStyle=i%2?'#8a5a32':'#9a6a3e';rr(g,x,yy,len,2.4,1.2);g.fill();g.fillStyle='#e0c08a';g.beginPath();g.ellipse(x+len,yy+1.2,.8,1.2,0,0,7);g.fill();
  g.fillStyle='#c79a5c';g.beginPath();g.ellipse(x+len,yy+1.2,.35,.55,0,0,7);g.fill()}}
function cargo(g,kind,x,y,w,h,n,a){const r=rng(n*7+w);
  if(kind==='hay')for(let i=0;i<n;i++){const hx=x+2.8+(i%2)*(w-5.6),hy=y+(i<2?2.8:h-2.8);circ(g,hx,hy,2.5,'#e2c46e');g.strokeStyle='#b99a48';g.lineWidth=.6;g.beginPath();g.arc(hx,hy,1.2,0,7);g.stroke()}
  else if(kind==='grain')for(let i=0;i<n;i++){const sx=x+1+(i%3)*(w-2)/3,sy=y+1+((i/3)|0)*(h-2)/2;g.fillStyle='#e9dcb8';rr(g,sx,sy,(w-2)/3-.6,(h-2)/2-.6,1.2);g.fill();g.fillStyle='#b99a48';g.fillRect(sx+(w-2)/6-.9,sy+.3,1.2,.9)}
  else if(kind==='logs')logs(g,x+.5,y+.4,w-1.6,Math.min(n,Math.floor(h/2.6)),a);
  else if(kind==='planks')for(let i=0;i<n;i++){g.fillStyle=i%2?'#e3c79a':'#d9b880';g.fillRect(x+.5,y+.5+i*1.6,w-1,1.4)}
  else if(kind==='cattle')for(let i=0;i<n;i++){g.save();g.translate(x+3+(i%2)*(w-6),y+(i<2?2.5:h-2.5));g.scale(.7,.7);cow(g,i+3,a);g.restore()}
  else if(kind==='stone')for(let i=0;i<n;i++)box(g,x+.5+(i%3)*(w/3),y+.5+((i/3)|0)*(h/2),w/3-1,h/2-1,i%2?'#b7bcc0':'#a3a9ae',a,.8);
  else if(kind==='goods'){const cs=['#c8553d','#3d74c8','#e8c240','#4f9c8f'];for(let i=0;i<n;i++)box(g,x+.5+(i%3)*(w/3),y+.5+((i/3)|0)*(h/2),w/3-1,h/2-1,cs[i%4],a,.8)}
  else for(let i=0;i<n;i++)crate(g,x+(i%2)*6,y+((i/2)|0)*5,'#c89a5c',a)}
// ---------- Einsatzfahrzeuge (Polizei, Krankenwagen, Feuerwehr) ----------
// Blaulicht: o.t (Sekunden) lässt blinken, o.siren===false schaltet aus. Feuerwehr o.kind:'ladder' = Drehleiter, o.boom (rad, relativ) + o.reach (0..1) fährt die Leiter aus.
function beacon(g,x,y,r,on){circ(g,x,y,r+.35,'#1d2a44');circ(g,x,y,r,on?'#7fb6ff':'#2a4a8c');if(on){circ(g,x-r*.3,y-r*.3,r*.45,'#e6f1ff');
  g.save();g.globalCompositeOperation='lighter';blob(g,x,y,r*4.2,'#5aa0ff','f',.55);g.restore()}}
function lightbar(g,x,hw,ph,w=1.5){g.fillStyle='#22272c';rr(g,x-w/2,-hw,w,2*hw,.7);g.fill();g.fillStyle='#e8eaec';g.fillRect(x-w/2+.25,-.35,w-.5,.7);
  beacon(g,x,-hw+.85,.62,ph===0);beacon(g,x,hw-.85,.62,ph===1)}
function checks(g,x0,x1,y,h,c1,c2,s=1.3){for(let k=x0,i=0;k<x1-.01;k+=s,i++){g.fillStyle=i%2?c2:c1;g.fillRect(k,y,Math.min(s,x1-k),h)}}
function chevrons(g,x,hw,w,c1,c2){g.save();g.beginPath();g.rect(x,-hw,w,2*hw);g.clip();g.fillStyle=c1;g.fillRect(x,-hw,w,2*hw);g.strokeStyle=c2;g.lineWidth=.9;
  for(let k=-hw-2;k<hw+2;k+=2.2){g.beginPath();g.moveTo(x,k);g.lineTo(x+w,k+w*1.2);g.stroke()}g.restore()}
function emergency(g,t,o,a,sh){const ph=o.siren===false?-1:Math.floor((o.t||0)*7)%2,dk=PAL.dark;
  if(t==='police'){const L=6.6,B=3.6;sh(-L,-B,2*L,2*B,2.6);
    // Karosserie weiss, Motorhaube und Kofferraum leicht abgesetzt, Seiten mit blau-gelbem Schachbrett
    body(g,-L,-B,2*L,2*B,2.6,'#f4f3ef',a);
    g.fillStyle='#2f5fae';rr(g,3.6,-B+.5,L-3.9,2*B-1,1.6);g.fill();g.fillStyle=lit('#2f5fae',0,-1,a,1.2);g.fillRect(3.8,-B+.7,L-4.4,1.2);
    checks(g,-L+1.6,L-1.6,-B,.9,'#2f5fae','#f2d43a');checks(g,-L+1.6,L-1.6,B-.9,.9,'#f2d43a','#2f5fae');
    g.fillStyle=dk;rr(g,1.5,-B+.9,2,2*B-1.8,.6);g.fill();rr(g,-5.2,-B+1,1.3,2*B-2,.5);g.fill();
    g.fillStyle='rgba(255,255,255,.35)';g.fillRect(2.2,-B+1.2,.5,2*B-2.4);
    // Dach mit Kennung und Lichtbalken
    g.fillStyle='#2f5fae';g.fillRect(-3,-.55,2.2,1.1);lightbar(g,.6,B-.9,ph);
    g.fillStyle='#e6e8ea';g.fillRect(-L+.2,-1.8,.6,3.6);g.fillStyle='#fff6c8';g.fillRect(L-.9,-B+.7,.9,1.3);g.fillRect(L-.9,B-2,.9,1.3);
    g.fillStyle='#c33';g.fillRect(-L,-B+.8,.6,1.1);g.fillRect(-L,B-1.9,.6,1.1);
    g.fillStyle='#f4f3ef';g.fillRect(1.6,-B-.7,.9,.8);g.fillRect(1.6,B-.1,.9,.8)}
  else if(t==='ambulance'){const L=8.6,B=4.1;sh(-L,-B,2*L,2*B,1.6);
    // Kofferaufbau hinten, Fahrerhaus vorn schmaler
    body(g,3.2,-3.5,L-3.2,7,1.8,'#f4f3ef',a);g.fillStyle=dk;rr(g,5.4,-2.9,1.8,5.8,.6);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(6,-2.6,.5,5.2);
    g.fillStyle='#fff6c8';g.fillRect(L-.8,-3,.8,1.3);g.fillRect(L-.8,1.7,.8,1.3);g.fillStyle='#f4f3ef';g.fillRect(5.6,-4.3,.9,.8);g.fillRect(5.6,3.5,.9,.8);
    body(g,-L,-B,11.9,2*B,1.2,'#f6f4ee',a);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(3.1,-B,.5,2*B);
    checks(g,-L+1.4,3.2,-B,1,'#e6e33a','#d8302a',1.5);checks(g,-L+1.4,3.2,B-1,1,'#d8302a','#e6e33a',1.5);
    chevrons(g,-L,B-.2,1.3,'#e6e33a','#d8302a');
    // Dach: Klimagerät, Dachluke, rotes Kreuz im weissen Kreis
    box(g,-6.6,-1.6,2.2,3.2,'#d9dcde',a,.7);g.fillStyle='#b8bdc1';for(let k=-1.2;k<1.5;k+=.8)g.fillRect(-6.3,k,1.6,.35);
    circ(g,.3,0,2.2,'#ffffff');g.fillStyle='#d8302a';g.fillRect(-.25,-1.6,1.1,3.2);g.fillRect(-1.3,-.55,3.2,1.1);
    lightbar(g,2.4,B-.6,ph,1.3);beacon(g,-L+1,-B+1,.55,ph===1);beacon(g,-L+1,B-1,.55,ph===0)}
  else{const L=10.6,B=4.2,lad=o.kind==='ladder',red='#d32f27';sh(-L,-B,2*L,2*B,1.4);
    // Fahrerhaus mit Lichtbalken
    body(g,5,-B+.2,L-5,2*B-.4,1.8,red,a);g.fillStyle=dk;rr(g,7.9,-B+.9,1.9,2*B-1.8,.6);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(8.5,-B+1.2,.5,2*B-2.4);
    g.fillStyle='#fff6c8';g.fillRect(L-.8,-B+.8,.8,1.3);g.fillRect(L-.8,B-2.1,.8,1.3);g.fillStyle='#e8e4dc';g.fillRect(L-.5,-1.4,.5,2.8);
    lightbar(g,6.1,B-.7,ph,1.4);
    // Aufbau: Geräteräume (Rollläden), weisser Reflexstreifen
    body(g,-L,-B,15.4,2*B,1.2,red,a);g.fillStyle='rgba(0,0,0,.18)';for(let k=-L+3.2;k<4;k+=3.4){g.fillRect(k,-B,.45,1.1);g.fillRect(k,B-1.1,.45,1.1)}
    g.fillStyle='#f4f1ea';g.fillRect(-L+1.2,-B+.15,14,.55);g.fillRect(-L+1.2,B-.7,14,.55);
    chevrons(g,-L,B-.2,1.2,'#f4f1ea','#d32f27');beacon(g,-L+.9,-B+1.1,.55,ph===1);beacon(g,-L+.9,B-1.1,.55,ph===0);
    if(!lad){// Löschfahrzeug: Dachlaufsteg, Steckleiter, Schlauchhaspel, Saugrohre
      g.fillStyle='#8d9196';g.fillRect(-L+1.3,-B+1.3,13,2*B-2.6);g.fillStyle='#a7abaf';for(let k=-L+1.6;k<2.4;k+=1)g.fillRect(k,-B+1.3,.45,2*B-2.6);
      g.fillStyle='#d9dcde';g.fillRect(-L+2,-3,11.4,.6);g.fillRect(-L+2,-1.2,11.4,.6);for(let k=-L+2.4;k<1.4;k+=1.5)g.fillRect(k,-3,.4,2.4);
      g.fillStyle='#3a3f44';rr(g,-L+2,.6,5.6,.9,.45);g.fill();rr(g,-L+2,1.8,5.6,.9,.45);g.fill();
      circ(g,-.5,1.6,1.6,'#4a4f54');circ(g,-.5,1.6,1.1,'#c8b25a');circ(g,-.5,1.6,.4,'#4a4f54');
      box(g,1.8,.6,2,2,'#e0a63a',a,.6)}
    else{// Drehleiter: Drehkranz hinten, Leiterpark nach vorn über das Fahrerhaus
      const bm=o.boom||0,re=Math.max(0,Math.min(1,o.reach??0)),len=19+re*30,ext=bm!==0||re>0;
      if(ext){g.fillStyle='#6a6f74';for(const s of[-1,1]){g.fillRect(-7.2,s*B-.4*(s<0),1.2,s*2.2);g.fillRect(2.4,s*B-.4*(s<0),1.2,s*2.2);g.fillRect(-7.6,s*(B+2)-.6,2,1.2);g.fillRect(2,s*(B+2)-.6,2,1.2)}}
      g.fillStyle='#8d9196';g.fillRect(-L+1.2,-B+1.2,14.6,2*B-2.4);
      g.save();g.translate(-6.4,0);g.rotate(bm);const[sx,sy]=sv(a+bm,ext?2.4+re*2:1.6);
      g.fillStyle=PAL.shadow;g.fillRect(sx-1,sy-1.6,len,3.2);
      g.fillStyle='#c9cdd0';g.fillRect(-1,-1.6,len,3.2);g.fillStyle='#e8eaec';g.fillRect(-1,-1.6,len,.7);g.fillRect(-1,.9,len,.7);
      g.fillStyle='#8d9196';for(let k=.2;k<len-1;k+=1.3)g.fillRect(k,-.9,.4,1.8);
      g.fillStyle='rgba(0,0,0,.12)';g.fillRect(-1,-.1,len*.55,.2);
      box(g,len-1.2,-1.9,2.6,3.8,red,a+bm,.6);g.fillStyle='#e8eaec';g.fillRect(len-.9,-1.6,2,.5);g.restore();
      circ(g,-6.4,0,2.6,'#4a4f54');circ(g,-6.4,0,2,lit(red,0,-1,a,1.1));circ(g,-6.4,0,.8,'#3a3f44')}}}
// handIcon(g) Werkzeug-Symbol «Ansehen» für 48x30 (Hand mit Verschiebe-Pfeilen, dunkles Feld)
function handIcon(g){g.fillStyle='#2a3036';g.fillRect(0,0,48,30);
  // Bewegungsbögen links und rechts
  g.strokeStyle='rgba(232,236,239,.55)';g.lineWidth=1.6;g.lineCap='round';
  for(const s of[-1,1]){const x=24+s*14.5;g.beginPath();g.moveTo(x-s*2.6,12);g.lineTo(x,16);g.lineTo(x-s*2.6,20);g.stroke()}
  g.save();g.translate(24,16);g.rotate(-.12);
  // Schatten
  g.fillStyle='rgba(0,0,0,.35)';g.save();g.translate(1,1.2);handPath(g);g.fill();g.restore();
  g.fillStyle='#eef1f3';handPath(g);g.fill();
  g.strokeStyle='#b9c0c6';g.lineWidth=.8;for(const x of[-2.1,.9,3.9]){g.beginPath();g.moveTo(x,-5.5);g.lineTo(x,-1.2);g.stroke()}
  g.strokeStyle='#cfd5da';g.beginPath();g.moveTo(-3.5,3.5);g.quadraticCurveTo(0,5,3.5,3.4);g.stroke();
  g.restore()}
function handPath(g){g.beginPath();
  const F=[[-5.1,-9.2],[-2.1,-11],[.9,-10.6],[3.9,-8.6]];// Fingerspitzen x, y
  g.moveTo(-6.6,0);
  for(const[x,y] of F){g.lineTo(x-1.45,y+1.4);g.arc(x,y+1.4,1.45,Math.PI,0);g.lineTo(x+1.45,-3)}
  g.lineTo(5.4,1.5);g.quadraticCurveTo(5.4,7.5,0,8);g.quadraticCurveTo(-4.5,8,-6,4.5);
  // Daumen
  g.lineTo(-9.6,-.4);g.arc(-8.5,-1.4,1.5,Math.PI*.75,Math.PI*1.85);g.lineTo(-5.8,.6);g.closePath()}
// ---------- Autobahn: Schilderbrücke ----------
// gantry(g,x,y,an,lv=4,{a,exit}) Schilderbrücke quer über die Fahrbahn, an = Fahrbahnrichtung. Grüne Wegweiser über jeder Richtung.
function gantry(g,x,y,an,lv=4,o={}){const R=ROAD[lv],hw=R.w/2+3,a=o.a||0;g.save();g.translate(x,y);g.rotate(an);const[sx,sy]=sv(an+a,6);
  g.fillStyle=PAL.shadow;g.fillRect(sx-1,-hw+sy,2,2*hw);g.fillRect(sx-1.6,-hw+sy-2+hw*.15,3.2,hw*.6);g.fillRect(sx-1.6,sy+hw*.25,3.2,hw*.6);
  for(const s of[-1,1]){box(g,-1.4,s*hw-1.4,2.8,2.8,'#9aa0a4',an+a,1)}
  g.fillStyle='#b8bdc1';g.fillRect(-.8,-hw,1.6,2*hw);g.fillStyle='#d9dcde';g.fillRect(-.8,-hw,.5,2*hw);
  for(const[y0,y1,ex] of[[-hw*.85,-hw*.2,0],[hw*.2,hw*.85,o.exit?1:0]]){g.fillStyle='#1f6b3a';rr(g,.4,y0,2.4,y1-y0,.4);g.fill();g.strokeStyle='#f4f3ef';g.lineWidth=.35;rr(g,.7,y0+.3,1.8,y1-y0-.6,.3);g.stroke();
    g.fillStyle='#f4f3ef';for(let k=y0+1.4;k<y1-1.2;k+=2.4)g.fillRect(1.2,k,.8,1.4);if(ex){g.fillStyle='#f2d43a';g.fillRect(.7,y1-2.2,1.8,1.6)}}
  g.restore()}
