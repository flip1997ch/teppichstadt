// ---------- Fahrzeug-Varianten (mehr Arten auf der Strasse) ----------
// vehicleVar(g,typ,o) zeichnet um den Ursprung, vorwärts +x. Gibt true zurück, wenn typ bekannt ist.
// Pkw: kompakt limo kombi suv pickup oldtimer taxi | Liefer: kasten pritsche kuehl sattel kipper | Sonder: postauto muell gelenkbus | Zweirad: mofa
const VAR_CARS={ // [Länge, Breite, Radius]
  kompakt:[10,6.2,2.8],limo:[13,6.8,2.6],kombi:[13.6,7,2.2],suv:[13.2,8,2],pickup:[15.4,7.6,1.8],oldtimer:[12.4,6.6,3.2],taxi:[13,6.8,2.6]};
function varCar(g,t,o,a,sh){const[L,B,R]=VAR_CARS[t],x0=-L/2,y0=-B/2;
  const col=o.col||(t==='taxi'?'#e8c240':t==='oldtimer'?'#7a2230':PAL.car[0]),dk=PAL.dark,gl='rgba(255,255,255,.45)';
  sh(x0,y0,L,B,R);
  if(t==='kompakt'){body(g,x0,y0,L,B,R,col,a);g.fillStyle=dk;g.fillRect(.6,-2.4,2.2,4.8);g.fillRect(-4,-2.4,1.4,4.8);g.fillStyle=gl;g.fillRect(-2.4,-2.4,2.8,4.8);
    g.fillStyle='#fff6c8';g.fillRect(4.2,-2.7,.9,1.2);g.fillRect(4.2,1.5,.9,1.2)}
  else if(t==='limo'||t==='taxi'){body(g,x0,y0,L,B,R,col,a);g.fillStyle=dk;g.fillRect(1.6,-2.7,2.4,5.4);g.fillRect(-5,-2.7,1.5,5.4);g.fillStyle=gl;g.fillRect(-3,-2.7,4.4,5.4);
    g.fillStyle='rgba(0,0,0,.12)';g.fillRect(-6.4,-2.2,1.2,4.4); // Kofferraum-Kante
    g.fillStyle='#fff6c8';g.fillRect(5.6,-3,1,1.4);g.fillRect(5.6,1.6,1,1.4);
    if(t==='taxi'){g.fillStyle='#2b2b2b';g.fillRect(-.6,-1,2,2);g.fillStyle='#fff';g.fillRect(-.2,-.6,1.2,1.2);
      g.fillStyle='#2b2b2b';for(let k=-5;k<-1;k+=1.6){g.fillRect(k,-3.4,.8,.8);g.fillRect(k+.8,2.6,.8,.8)}}}
  else if(t==='kombi'){body(g,x0,y0,L,B,R,col,a);g.fillStyle=dk;g.fillRect(2.4,-2.7,2.2,5.4);g.fillRect(-6.4,-2.5,1,5);g.fillStyle=gl;g.fillRect(-5.2,-2.7,7.4,5.4);
    g.fillStyle='rgba(60,60,60,.55)';g.fillRect(-5,-3.2,7,.55);g.fillRect(-5,2.65,7,.55); // Dachreling
    g.fillStyle='#fff6c8';g.fillRect(6,-3,.9,1.4);g.fillRect(6,1.6,.9,1.4)}
  else if(t==='suv'){body(g,x0,y0,L,B,R,col,a);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x0+.6,y0+.6,2,B-1.2);g.fillRect(L/2-2.6,y0+.6,2,B-1.2); // Stossfänger
    g.fillStyle=dk;g.fillRect(2.2,-3,2.4,6);g.fillRect(-5.4,-2.8,1.3,5.6);g.fillStyle=gl;g.fillRect(-3.4,-3,5,6);
    g.fillStyle='rgba(40,40,40,.7)';g.fillRect(-3.2,-3.6,4.6,.6);g.fillRect(-3.2,3,4.6,.6);
    g.fillStyle='#fff6c8';g.fillRect(5.6,-3.4,1,1.6);g.fillRect(5.6,1.8,1,1.6)}
  else if(t==='pickup'){ // Führerhaus vorn, offene Ladefläche hinten
    g.fillStyle='#4a4f54';rr(g,x0,y0,L*.5,B,1.2);g.fill();g.fillStyle='#3a3f44';g.fillRect(x0+.8,y0+.8,L*.5-1.6,B-1.6);g.fillStyle='rgba(0,0,0,.25)';for(let k=x0+2;k<x0+L*.5-1;k+=1.8)g.fillRect(k,y0+.8,.4,B-1.6);
    if(o.cargo)g.fillStyle=o.cargo==='hay'?'#d6b85a':'#8a6a44',g.fillRect(x0+1,y0+1.2,L*.5-2.4,B-2.4);
    body(g,x0+L*.46,y0,L*.54,B,R,col,a);g.fillStyle=dk;g.fillRect(2.6,-2.9,2.4,5.8);g.fillRect(-.8,-2.8,1.1,5.6);g.fillStyle=gl;g.fillRect(.2,-2.9,2,5.8);
    g.fillStyle='#fff6c8';g.fillRect(6.6,-3.2,1,1.5);g.fillRect(6.6,1.7,1,1.5)}
  else if(t==='oldtimer'){ // Kotflügel getrennt, Rundscheinwerfer, Stoffdach
    g.fillStyle=lit(col,0,0,a,.8);for(const s of[-1,1])for(const f of[-1,1]){rr(g,f*L*.27-2.2,s*(B/2-.4)-(s>0?1.6:.6),4.4,2,1);g.fill()}
    body(g,x0+1.2,y0+.8,L-2.4,B-1.6,R,col,a);g.fillStyle='#e9e1c8';rr(g,-3.8,-2.4,5.6,4.8,1.4);g.fill();g.fillStyle=lit('#e9e1c8',0,-1,a,1.2);g.fillRect(-3.4,-2.2,4.8,1.2);
    g.fillStyle=dk;g.fillRect(2.4,-2.6,.9,5.2);g.fillStyle='#b8b9b4';g.fillRect(L/2-1.2,-1.2,.9,2.4);circ(g,L/2-.6,-2.5,.85,'#fff6c8');circ(g,L/2-.6,2.5,.85,'#fff6c8')}
  return true}
function varBox(g,L,B,col,a){g.fillStyle=col;rr(g,-L/2,-B/2,L,B,1.2);g.fill();g.fillStyle=lit(col,0,-1,a,1.2);g.fillRect(-L/2+.4,-B/2+.4,L-.8,B*.3)}
function cab(g,x,w,B,col,a,o={}){body(g,x,-B/2,w,B,1.6,col,a);g.fillStyle=PAL.dark;g.fillRect(x+w*.5,-B/2+.8,w*.38,B-1.6);g.fillStyle='#fff6c8';g.fillRect(x+w-.6,-B/2+.4,.6,1.3);g.fillRect(x+w-.6,B/2-1.7,.6,1.3)}
function vehicleVar(g,t,o,a,sh){
  if(t==='gelenkbus'||t==='sattel'){g.save();g.translate(t==='sattel'?11:3.4,0);const r=vehicleVar2(g,t,o,a,sh);g.restore();return r}
  return vehicleVar2(g,t,o,a,sh)}
function vehicleVar2(g,t,o,a,sh){
  const col=o.col||PAL.car[0];
  if(VAR_CARS[t])return varCar(g,t,o,a,sh);
  if(t==='kasten'||t==='kuehl'){const L=17,B=8,bc=o.box||(t==='kuehl'?'#e4eef2':'#efeae0');sh(-L/2,-B/2,L,B,1.5);
    g.save();g.translate(-1.6,0);varBox(g,L-5.2,B,bc,a);g.fillStyle='rgba(0,0,0,.14)';for(let k=-L/2+1.5;k<L/2-6;k+=3)g.fillRect(k,-B/2,.5,B);
    if(t==='kuehl'){g.fillStyle='#3d74c8';g.fillRect(-L/2+.4,-.6,L-5.2,1.2);g.fillStyle='#9fb4bf';rr(g,(L-5.2)/2-3.2,-2.2,2.6,4.4,.6);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.fillRect((L-5.2)/2-2.6,-1.6,.5,3.2);g.fillRect((L-5.2)/2-1.6,-1.6,.5,3.2)}
    else{g.fillStyle=col;g.fillRect(-L/2+.4,2.2,L-5.2,1.2)}g.restore();cab(g,L/2-5,5,B,col,a);return true}
  if(t==='pritsche'){const L=16,B=7.6;sh(-L/2,-B/2,L,B,1.4);g.fillStyle='#4a4f54';rr(g,-L/2,-B/2,L-5.2,B,1);g.fill();g.fillStyle='#6b4f32';g.fillRect(-L/2+.7,-B/2+.7,L-6.6,B-1.4);
    g.fillStyle='rgba(0,0,0,.2)';for(let k=-L/2+2;k<L/2-6;k+=1.7)g.fillRect(k,-B/2+.7,.35,B-1.4);
    if(o.cargo==='planks'||o.cargo==='logs'){cargo(g,o.cargo,-L/2+.8,-B/2+.8,L-7,B-1.6,o.load??3,a)}
    else{g.fillStyle='#c9a45c';rr(g,-6.4,-2.8,3.6,3.2,.5);g.fill();rr(g,-6.2,.8,3.4,2.6,.5);g.fill();g.fillStyle='#d8b86c';rr(g,-2.2,-1.6,3.2,3.4,.5);g.fill()}
    cab(g,L/2-5,5,B,col,a);return true}
  if(t==='sattel'){const B=8,TL=22;sh(-TL-2,-B/2,TL+14,B,1.5); // Zugmaschine (Ursprung) + Auflieger bei -x
    g.save();g.translate(-TL/2-5.2,0);varBox(g,TL,B-.4,o.box||'#d9d6cf',a);g.fillStyle='rgba(0,0,0,.14)';for(let k=-TL/2+2;k<TL/2-1;k+=3)g.fillRect(k,-B/2+.2,.5,B-.4);
    g.fillStyle=col;g.fillRect(-TL/2+.4,-.7,TL-.8,1.4);g.restore();
    g.fillStyle='#2f3438';g.fillRect(-5.2,-2.6,3.4,5.2);g.fillStyle='#555a5f';g.beginPath();g.arc(-3,0,1.5,0,7);g.fill();body(g,-3,-B/2,8,B,1.6,col,a);g.fillStyle=PAL.dark;g.fillRect(2.2,-3.2,1.8,6.4);g.fillStyle=lit(col,0,-1,a,1.3);g.fillRect(-1.8,-B/2+.4,3,1);
    g.fillStyle='#fff6c8';g.fillRect(4.6,-3.4,.6,1.3);g.fillRect(4.6,2.1,.6,1.3);return true}
  if(t==='kipper'){const L=18,B=8;sh(-L/2,-B/2,L,B,1.5);g.fillStyle='#5a5f64';rr(g,-L/2,-B/2,L-5.4,B,1.2);g.fill();g.fillStyle='#43484d';g.fillRect(-L/2+.6,-B/2+.6,L-6.6,B-1.2);
    g.fillStyle='#8a7048';rr(g,-L/2+1,-B/2+1.2,L-8.4,B-2.4,1);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(-L/2+1.6,-B/2+1.5,L-9.6,1.1);g.fillStyle='#e0a020';g.fillRect(-L/2,-B/2,.9,B);
    cab(g,L/2-5.4,5.4,B,o.col||'#d8742a',a);return true}
  if(t==='postauto'){sh(-8,-3.9,16,7.8,1.8);body(g,-8,-3.9,16,7.8,1.8,'#f2c230',a);g.fillStyle='#c8302a';g.fillRect(-7.4,-.5,12.4,1);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(-7.4,-3.5,2.6,7);
    g.fillStyle=PAL.dark;g.fillRect(4.4,-3.1,2.4,6.2);g.fillStyle='#fff6c8';g.fillRect(7.4,-3.4,.7,1.4);g.fillRect(7.4,2,.7,1.4);
    g.fillStyle='#fff';rr(g,-3,-2.8,2.6,1.6,.4);g.fill();g.fillStyle='#c8302a';g.fillRect(-2.7,-2.5,2,1);return true}
  if(t==='muell'){const L=19,B=8.2;sh(-L/2,-B/2,L,B,1.5);g.fillStyle='#8c9296';rr(g,-L/2,-B/2,L-5.4,B,2);g.fill();g.fillStyle=lit('#8c9296',0,-1,a,1.3);g.fillRect(-L/2+.6,-B/2+.5,L-6.6,2.2);
    g.fillStyle='#3a3f44';g.fillRect(-L/2,-B/2+.4,1.4,B-.8);g.fillStyle='#e0a020';g.fillRect(-L/2+1.6,-B/2,.8,B);g.fillRect(-L/2+1.6,B/2-.8,.8,.8);
    g.fillStyle='rgba(0,0,0,.2)';for(let k=-L/2+3.6;k<L/2-6;k+=2.4)g.fillRect(k,-B/2+.6,.35,B-1.2);
    cab(g,L/2-5.4,5.4,B,'#e0742a',a);return true}
  if(t==='gelenkbus'){const B=8.6,bc=o.col||'#e0a63a',F=[-2.4,12.6],R=[-19.4,-6.4]; // Front- und Heckteil, dazwischen Faltenbalg
    sh(R[0],-B/2,F[1]-R[0],B,2);
    g.fillStyle='#2f3438';rr(g,R[1]-.6,-B/2+1,F[0]-R[1]+1.2,B-2,1.4);g.fill(); // Balg
    g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=.35;for(let k=R[1]+.4;k<F[0]-.2;k+=.9){g.beginPath();g.moveTo(k,-B/2+1.4);g.lineTo(k,B/2-1.4);g.stroke()}
    for(const[x0,x1]of[R,F]){body(g,x0,-B/2,x1-x0,B,2,bc,a);g.fillStyle='rgba(255,255,255,.88)';g.fillRect(x0+1,-1,x1-x0-2,2)}
    for(const k of[-17.2,-12.6,-.6,4.6]){box(g,k,-2.6,3.4,5.2,lighten(bc,.2),a,.6)}
    g.fillStyle='#555a5f';g.beginPath();g.arc((R[1]+F[0])/2,0,2.1,0,7);g.fill();g.fillStyle='#8a8f94';g.beginPath();g.arc((R[1]+F[0])/2,0,1.3,0,7);g.fill(); // Drehscheibe
    g.fillStyle=PAL.dark;g.fillRect(F[1]-3,-B/2+.8,2.2,B-1.6);g.fillStyle='#fff6c8';g.fillRect(F[1]-.6,-B/2+.2,.7,1.5);g.fillRect(F[1]-.6,B/2-1.7,.7,1.5);return true}
  if(t==='mofa'){ // Mofa 6x2.6 mit Fahrer:in von oben
    g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-2.8,-.2,6.6,1.5);g.strokeStyle='#2b2b2b';g.lineWidth=.9;g.lineCap='round';g.beginPath();g.moveTo(-3.2,0);g.lineTo(-1.6,0);g.moveTo(2,0);g.lineTo(3.4,0);g.stroke();
    g.fillStyle=o.frame||'#c94a35';rr(g,-2.4,-.9,4.6,1.8,.9);g.fill();g.fillStyle=lit(o.frame||'#c94a35',0,-1,a,1.2);g.fillRect(-2,-.8,3.6,.5);
    g.strokeStyle='#4a4f54';g.lineWidth=.55;g.beginPath();g.moveTo(1.8,-1.3);g.lineTo(1.8,1.3);g.stroke();
    g.fillStyle=col;rr(g,-1.8,-1.3,2.2,2.6,1);g.fill();circ(g,-.2,0,.9,o.helmet||'#e8c240');g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-.9,-.12,1.3,.24);return true}
  return false}
