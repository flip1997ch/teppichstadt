/* ================= Räumfahrzeug (Entwurf 23.12.) =================
   ART.plow(g,{a,t,k}) um den Ursprung, Front +x, ca. 24x9 Einheiten. a = Drehung (für Licht/Schatten), t = Zeit (Teller, Rundumlicht),
   k = 0..1 Nachtlicht (warmes Rundumlicht + Scheinwerferkegel). Gleicher Stil wie ART.vehicle (body, shadowRect, PAL.dark). */
function plow(g,o={}){const a=o.a||0,t=o.t||0,k=o.k||0;g.save();
  shadowRect(g,-13,-4.6,26,9.2,a,2,1.5);
  // Streuer hinten: grauer Kasten mit Salz, davor der Streuteller
  body(g,-11,-4.2,8.6,8.4,1.2,'#8b949c',a);g.fillStyle='#e9eef1';rr(g,-10,-3.2,6.6,6.4,.8);g.fill();g.fillStyle='rgba(120,130,140,.25)';g.fillRect(-10,-.2,6.6,.4);
  g.fillStyle='#4f565c';g.beginPath();g.arc(-12.4,0,2.8,0,7);g.fill();g.strokeStyle='#cfd5d9';g.lineWidth=.45;
  for(let i=0;i<3;i++){const w=t*13+i*2.094;g.beginPath();g.moveTo(-12.4,0);g.lineTo(-12.4+Math.cos(w)*2.6,Math.sin(w)*2.6);g.stroke()}
  // Fahrerhaus
  body(g,-2.4,-4.2,9,8.4,1.6,'#e8892a',a);g.fillStyle=PAL.dark;g.fillRect(2.6,-3.3,2.2,6.6);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(3,-2.8,1.2,5.6);
  g.fillStyle='rgba(0,0,0,.12)';g.fillRect(-1.8,-.3,3.6,.6);
  // Pflug: schräg gestellt, Schnee läuft nach rechts (+y)
  g.save();g.translate(6.4,0);g.rotate(.3);
  g.fillStyle='rgba(0,0,0,.22)';rr(g,.6,-6.3,3.6,12.6,1);g.fill();
  g.fillStyle='#f2c230';rr(g,0,-6.2,3.4,12.4,1);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(.3,-6,.9,12);
  g.fillStyle='#3f4448';g.fillRect(3.2,-6.2,.6,12.4);g.restore();
  g.fillStyle='#3f4448';g.fillRect(5.6,-1.4,1.6,2.8);
  // Lampen
  g.fillStyle='#fff6c8';g.fillRect(6.6,-3.9,.8,1.2);g.fillRect(6.6,2.7,.8,1.2);
  const ph=(Math.sin(t*9)+1)/2;
  g.fillStyle='#2b2f33';rr(g,-.8,-1,2,2,.5);g.fill();circ(g,.2,0,.9,'rgb(255,'+(150+ph*80|0)+',30)');
  if(k>.02){g.save();g.globalCompositeOperation='lighter';
    let gr=g.createRadialGradient(.2,0,0,.2,0,24);gr.addColorStop(0,'rgba(255,170,40,'+((.8*ph+.3)*k).toFixed(3)+')');gr.addColorStop(.35,'rgba(255,150,30,'+((.3*ph+.1)*k).toFixed(3)+')');gr.addColorStop(1,'rgba(255,165,40,0)');g.fillStyle=gr;g.fillRect(-24,-24,48,48);
    gr=g.createLinearGradient(7,0,36,0);gr.addColorStop(0,'rgba(255,240,190,'+(.4*k).toFixed(3)+')');gr.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=gr;g.beginPath();g.moveTo(7,-3);g.lineTo(36,-11);g.lineTo(36,11);g.lineTo(7,3);g.fill();g.restore()}
  g.restore()}
