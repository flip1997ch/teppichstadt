/* ANIM Wetter – Regen mit Pfützen und Schirmen (nur Stimmung, keine Spielwirkung).
 *
 *  life.add(ANIM.regen({wetter:()=>({art,staerke}), view:()=>({x,y,w,h,z}), leute:()=>[{x,y,alpha,hid}], pfuetzen:()=>[{x,y,r,a}]}))
 *  Zeichnet in Ebene 'over' (Pfützen, Ringe) und 'air' (Grauschleier, Tropfen, Schirme).
 *  Tropfen: Position nur aus Zeit und Index berechnet, keine Listen. Budget: max 260 Striche, ein Pfad.
 */
(()=>{
const A=ANIM,clamp=A.clamp||((v,a,b)=>Math.max(a,Math.min(b,v)));
const hash=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)};
const SCHIRM=['#d8574a','#3f7fbf','#e3b23c','#4fa07a','#8a62b8','#e8e3d6','#d9883a']; // Farbe je Person fest (p.sd), nicht von der Position abhängig (sonst Flackern)
A.regen=({wetter,view,leute,pfuetzen})=>{
  const e={layers:['ground','over','air'],kind:'regen',t:0,k:0,nass:0,ring:[],ringT:0,
    step(dt){this.t+=dt;const w=wetter(),ziel=w&&w.art==='regen'?w.staerke:0;
      this.k+=(ziel-this.k)*Math.min(1,dt*.6);                    // Regen setzt weich ein und aus
      this.nass+=(this.k>.05?(1-this.nass)*dt*.12:-this.nass*dt*.03); // Boden bleibt noch eine Weile nass
      if(this.k>.05){this.ringT-=dt;if(this.ringT<=0){this.ringT=.05/Math.max(.2,this.k);const v=view();
        this.ring.push({x:v.x+Math.random()*v.w,y:v.y+Math.random()*v.h,t:0});if(this.ring.length>60)this.ring.shift()}}
      for(const r of this.ring)r.t+=dt;this.ring=this.ring.filter(r=>r.t<.9)},
    draw(g,layer){
      if(this.nass<.02&&this.k<.02)return;const v=view();
      if(layer==='ground'||layer==='over'){
        if(layer==='ground'){const nk=this.nass;g.save();
        for(const p of pfuetzen()){if(p.x<v.x-8||p.y<v.y-8||p.x>v.x+v.w+8||p.y>v.y+v.h+8)continue;
          const a=clamp((nk-p.a)*3,0,1);if(a<=0)continue;const r=p.r*(.6+.4*a);
          g.globalAlpha=a*.9;g.fillStyle='rgba(60,72,84,.55)';g.beginPath();g.ellipse(p.x,p.y,r*1.1,r*.8,p.w||0,0,7);g.fill();     // nasser Rand
          g.fillStyle='rgba(150,176,198,.75)';g.beginPath();g.ellipse(p.x,p.y,r*.92,r*.65,p.w||0,0,7);g.fill();                   // Himmelsspiegelung
          g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(p.x-r*.25,p.y-r*.2,r*.3,r*.12,p.w||0,0,7);g.fill()}
        g.restore();return}   // Pfützen liegen am Boden, unter den Autos
        if(this.k>.05){g.save();g.lineWidth=.7/Math.max(.6,v.z);
          for(const r of this.ring){const f=r.t/.9;g.strokeStyle=`rgba(255,255,255,${.55*(1-f)})`;g.beginPath();g.ellipse(r.x,r.y,1+f*5,.7+f*3.5,0,0,7);g.stroke()}
          g.restore()}
        return}
      if(this.k<.02)return;
      const k=this.k;g.save();
      g.fillStyle=`rgba(72,88,108,${.3*k})`;g.fillRect(v.x,v.y,v.w,v.h);                 // Grauschleier
      const n=Math.round(260*k*Math.min(1,(v.w*v.h)/(900*600)*v.z*v.z+.35)),len=11/Math.max(.7,v.z),sl=len*.22;
      g.strokeStyle=`rgba(225,236,248,${.75*k+.15})`;g.lineWidth=1.4/Math.max(.7,v.z);g.beginPath();
      for(let i=0;i<n;i++){const sp=.9+hash(i*3.1)*.5,ph=(this.t*sp*1.4+hash(i)*7)%1;                 // 0..1 fällt von oben nach unten
        const x=v.x+((hash(i*1.7)+ph*.18)%1)*v.w,y=v.y+ph*(v.h+len)-len;g.moveTo(x,y);g.lineTo(x-sl,y+len)}
      g.stroke();
      if(v.z>=.9){const al=clamp((k-.15)*2,0,1);                                                     // Schirme über den Köpfen
        for(const p of leute()){if(p.alpha<.1||p.hid||p.x<v.x||p.y<v.y||p.x>v.x+v.w||p.y>v.y+v.h)continue;
          const r=3.3;
          g.globalAlpha=al*p.alpha;g.fillStyle='rgba(20,30,40,.22)';g.beginPath();g.arc(p.x+1.6,p.y+1.8,r,0,7);g.fill();
          g.fillStyle=SCHIRM[Math.abs((p.sd/7)|0)%SCHIRM.length];g.beginPath();g.arc(p.x,p.y-.8,r,0,7);g.fill();
          g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=.25;g.beginPath();
          for(let q=0;q<4;q++){const a=q*Math.PI/4;g.moveTo(p.x+Math.cos(a)*r,p.y-.8+Math.sin(a)*r);g.lineTo(p.x-Math.cos(a)*r,p.y-.8-Math.sin(a)*r)}g.stroke();
          g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(p.x,p.y-.8,.4,0,7);g.fill()}}
      g.restore()}};
  return e};
})();

/* Wolkenschatten: weiche dunkle Flecken ziehen langsam über die Karte (Stimmung, Tag und Nacht unauffällig).
 *  life.add(ANIM.wolken({W,H,wetter,view}))  – ohne Regen wenige, helle Flecken; bei Regen mehr und dunkler. */
(()=>{const A=ANIM,hash=n=>{n=Math.sin(n*91.7+17.3)*43758.5453;return n-Math.floor(n)};
A.wolken=({W,H,wetter,view,n=7})=>({layer:'air',kind:'wolken',t:0,k:.35,
  step(dt){this.t+=dt;const w=wetter(),z=w&&w.art!=='klar'?.55+.45*w.staerke:.3;this.k+=(z-this.k)*Math.min(1,dt*.3)},
  draw(g){const v=view(),sp=9,PW=W+900,PH=H+700;g.save();
    for(let i=0;i<n;i++){const r=260+hash(i)*220,x=((hash(i*2.3)*PW+this.t*sp*(.8+hash(i*5)*.5))%PW)-450,y=((hash(i*4.1)*PH+this.t*sp*.35)%PH)-350;
      if(x+r*1.3<v.x||x-r*1.3>v.x+v.w||y+r<v.y||y-r>v.y+v.h)continue;
      const a=.11*this.k*(.7+hash(i*7)*.5);
      for(let q=0;q<3;q++){g.fillStyle=`rgba(40,52,70,${a*(q===0?.5:q===1?.8:1)/1.2})`;g.beginPath();g.ellipse(x,y,r*(1-q*.3)*1.3,r*(1-q*.3)*.8,hash(i*9)*.8-.4,0,7);g.fill()}}
    g.restore()}});
})();

/* Morgennebel und Regenbogen (Stimmung). life.add(ANIM.nebelBogen({nebel:()=>0..1, bogen:()=>0..1, view}))
 *  Nebel: heller Schleier mit langsam treibenden Schwaden, Ferne wird milchig. Regenbogen: weicher Bogen über der Ansicht, nur kurz nach dem Schauer. */
(()=>{const A=ANIM,hash=n=>{n=Math.sin(n*53.9+7.1)*43758.5453;return n-Math.floor(n)};
const BAND=['#e5584f','#f0963f','#f2d24a','#7fc46a','#5aa6d6','#6a6fc4','#9a6bb8'];
A.nebelBogen=({nebel,bogen,view})=>({layer:'air',kind:'nebel',t:0,
  step(dt){this.t+=dt},
  draw(g){const n=nebel(),b=bogen();if(n<.02&&b<.02)return;const v=view();g.save();
    if(n>=.02){
      g.fillStyle=`rgba(224,230,234,${.4*n})`;g.fillRect(v.x,v.y,v.w,v.h);
      const R=Math.max(v.w,v.h)*.28;
      for(let i=0;i<9;i++){const x=v.x+((hash(i)+this.t*.004*(.6+hash(i*3)))%1)*v.w*1.4-v.w*.2,y=v.y+hash(i*7)*v.h;
        for(let q=0;q<3;q++){g.fillStyle=`rgba(240,244,246,${.1*n})`;g.beginPath();g.ellipse(x,y,R*(1.3-q*.3),R*(.5-q*.1),0,0,7);g.fill()}}}
    if(b>=.02){const cx=v.x+v.w*.62,cy=v.y+v.h*1.0,R=Math.min(v.w*.5,v.h*1.1)*.9,bw=R*.028;
      g.lineWidth=bw;for(let i=0;i<7;i++){g.strokeStyle=BAND[i];g.globalAlpha=.34*b;g.beginPath();g.arc(cx,cy,R-i*bw*.9,Math.PI*1.03,Math.PI*1.97);g.stroke()}
      g.globalAlpha=.1*b;g.strokeStyle='#fff';g.lineWidth=bw*8;g.beginPath();g.arc(cx,cy,R-bw*3,Math.PI*1.03,Math.PI*1.97);g.stroke()}
    g.restore()}});
})();
