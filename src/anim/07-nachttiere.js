/* ANIM Paket 7 – Nachttiere (Philipp 22.12.): Eulen, Glühwürmchen, Fledermäuse. Kein Zustand im Spielstand, alles nur Optik.
 *  ANIM.nachttiere({spots:()=>[{x,y,r}], jahr:()=>({w:{fruehling,sommer,herbst,winter}})})  ein Wesen für alle drei
 *  Eulen sitzen auf Bäumen (Augen leuchten in Ebene 'light'), fliegen ab und zu zum nächsten Baum.
 *  Glühwürmchen: nur Frühling bis Herbst, ziehen Schleifen um Baumgruppen (Ebene 'light').
 *  Fledermäuse: nur Frühling bis Herbst, flattern Kreise in der Luft (Ebene 'air').
 *  Alles blendet mit der Dunkelheit ein und aus (ART.DAY.dark). Gesamtaufwand klein: wenige Sprites, kein Wettbewerb um Neuzeichnen. */
(()=>{
const A=ANIM,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
let glowSpr=null;
function glow(){if(glowSpr)return glowSpr;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),q=g.createRadialGradient(16,16,0,16,16,16);
  q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,32,32);return glowSpr=c}
const tintSpr={};
function tint(col){if(tintSpr[col])return tintSpr[col];const s=glow(),c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');
  g.drawImage(s,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,32,32);return tintSpr[col]=c}
const dunkel=()=>{const D=typeof ART!=='undefined'&&ART.DAY;return D?clamp((D.dark-.12)/.4,0,1):0};

/* Eule im Filz-Stil, von schräg oben: runder Körper, Federohren, grosse Augen. s = Grösse, blink 0..1, kopf = Kopfdrehung -1..1 */
function eule(g,s,blink,kopf){g.save();g.scale(s,s);
  g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(1.5,2.2,6.5,7.5,0,0,TAU);g.fill();
  g.fillStyle='#7a5c3e';g.beginPath();g.ellipse(0,0,6,7.2,0,0,TAU);g.fill();
  g.fillStyle='#a98558';g.beginPath();g.ellipse(0,1.8,3.7,4.6,0,0,TAU);g.fill();
  g.strokeStyle='#7a5c3e';g.lineWidth=.7;for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(i*1.8-.5,.8);g.lineTo(i*1.8,2.2);g.stroke()}
  g.fillStyle='#5f452d';g.beginPath();g.moveTo(-5,-5.6);g.lineTo(-2.6,-4.2);g.lineTo(-4.6,-2.6);g.fill();g.beginPath();g.moveTo(5,-5.6);g.lineTo(2.6,-4.2);g.lineTo(4.6,-2.6);g.fill();
  const ox=kopf*.9;g.fillStyle='#efe2b4';[-2.6,2.6].forEach(e=>{g.beginPath();g.ellipse(e+ox,-2.6,2.3,2.5*(1-.85*blink),0,0,TAU);g.fill()});
  if(blink<.6){g.fillStyle='#1d1a16';[-2.6,2.6].forEach(e=>{g.beginPath();g.arc(e+ox*1.3,-2.5,1.05,0,TAU);g.fill()})}
  g.fillStyle='#d4a03c';g.beginPath();g.moveTo(-.8+ox,-1.1);g.lineTo(.8+ox,-1.1);g.lineTo(ox,.6);g.fill();g.restore()}
function eulenFlug(g,s,t){g.save();g.scale(s,s);const fl=Math.sin(t*9)*.5+.5;
  g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(2,5,6,4,0,0,TAU);g.fill();
  g.fillStyle='#8a6a48';[-1,1].forEach(d=>{g.save();g.scale(d,1);g.beginPath();g.moveTo(2,-1);g.quadraticCurveTo(10+fl*3,-5-fl*4,15,-1+fl*5);g.quadraticCurveTo(10,3,2,3);g.fill();g.restore()});
  g.fillStyle='#7a5c3e';g.beginPath();g.ellipse(0,0,4,6,0,0,TAU);g.fill();g.fillStyle='#a98558';g.beginPath();g.ellipse(0,1.5,2.4,3.4,0,0,TAU);g.fill();g.restore()}
function fleder(g,s,t){g.save();g.scale(s,s);const f=Math.sin(t*22),w=4+Math.abs(f)*4;
  g.fillStyle='rgba(22,16,30,.9)';[-1,1].forEach(d=>{g.save();g.scale(d,1);g.beginPath();g.moveTo(1,0);g.quadraticCurveTo(w*.8,-3-f*2,w*1.5,.5+f*2);g.quadraticCurveTo(w*.9,-.2,w*.6,1.8);g.quadraticCurveTo(w*.3,.4,1,2.2);g.fill();g.restore()});
  g.beginPath();g.ellipse(0,.8,1.5,3,0,0,TAU);g.fill();g.beginPath();g.moveTo(-1.2,-2);g.lineTo(-.6,-3.6);g.lineTo(0,-2.2);g.lineTo(.6,-3.6);g.lineTo(1.2,-2);g.fill();g.restore()}

A.nachttiere=({spots,jahr,sicht}={})=>{
  const NE=1,NG=2,NF=1,E=[],GW=[],FM=[];let chk=0,t=0;
  const sp=()=>{try{return spots()||[]}catch(e){return[]}};
  const saison=()=>{try{const w=jahr().w;return clamp(w.fruehling*.8+w.sommer+w.herbst*.55,0,1)}catch(e){return .6}};
  let V=null; // sichtbarer Ausschnitt (Welt), damit die Tiere dort sind, wo der Spieler hinschaut
  const imBild=q=>!V||(q.x>V.x0&&q.x<V.x1&&q.y>V.y0&&q.y<V.y1);
  const pickTree=(S,not)=>{const Z=V?S.filter(imBild):S;if(!Z.length)return null;for(let i=0;i<8;i++){const q=Z[Math.floor(Math.random()*Z.length)];if(q&&q!==not)return q}return null};
  const refill=()=>{const S=sp();if(S.length<3)return;try{const v=sicht&&sicht();V=v?{x0:v.x0-60,y0:v.y0-60,x1:v.x1+60,y1:v.y1+60}:null}catch(e){V=null}
    for(let i=0;i<NE;i++){const o=E[i]||(E[i]={tree:null,blink:0,nb:rnd(2,6),kopf:0,kz:0,fly:null,wait:rnd(150,300),sc:rnd(.6,.8)});
      if(o.fly)continue;if(!o.tree||!S.includes(o.tree)||!imBild(o.tree)){for(let k=0;k<6;k++){const q=pickTree(S);if(q&&!E.some(x=>x!==o&&x.tree&&Math.hypot(x.tree.x-q.x,x.tree.y-q.y)<150)){o.tree=q;break}}}}
    for(let i=0;i<NG;i++){const c=GW[i]||(GW[i]={tree:null,f:Array.from({length:3},()=>({ph:rnd(0,TAU),sp:rnd(.5,1.2),rx:rnd(14,34),ry:rnd(10,26),fl:rnd(0,TAU),fs:rnd(1.2,3)}))});
      if(!c.tree||!S.includes(c.tree)||!imBild(c.tree))c.tree=pickTree(S)}
    for(let i=0;i<NF;i++){const b=FM[i]||(FM[i]={tree:null,ph:rnd(0,TAU),sp:rnd(.7,1.1),r:rnd(40,80),dir:i%2?1:-1});
      if(!b.tree||!S.includes(b.tree)||!imBild(b.tree))b.tree=pickTree(S)}};
  const e={layers:['over','air','light'],kind:'nachttiere',
    step(dt){t+=dt*(A.reduced?.3:1);chk-=dt;if(chk<=0){chk=A.reduced?10:4;refill()}
      const k=dunkel();if(k<=.01)return;
      for(const o of E){if(!o.tree&&!o.fly)continue;o.nb-=dt;if(o.nb<=0){o.blink=1;o.nb=rnd(2.5,7)}if(o.blink>0)o.blink=Math.max(0,o.blink-dt*5);
        o.kz-=dt;if(o.kz<=0){o.kz=rnd(2,6);o.kopf=Math.random()<.4?0:rnd(-1,1)}
        if(o.fly){const f=o.fly;f.t+=dt;if(f.t>=f.dur){o.tree=f.to;o.fly=null;o.wait=rnd(180,360)}}
        else if(!A.reduced&&k>.6){o.wait-=dt;if(o.wait<=0){const S=sp(),to=S.filter(q=>{const d=Math.hypot(q.x-o.tree.x,q.y-o.tree.y);return d>110&&d<320});
          if(to.length){const q=to[Math.floor(Math.random()*to.length)];o.fly={from:o.tree,to:q,t:0,dur:Math.hypot(q.x-o.tree.x,q.y-o.tree.y)/45}}else o.wait=30}}}},
    draw(g,layer){const k=dunkel();if(k<=.01)return;
      if(layer==='over'){g.save();g.globalAlpha=k;
        for(const o of E){if(o.fly){const f=o.fly,u=clamp(f.t/f.dur,0,1),s=u*u*(3-2*u),x=f.from.x+(f.to.x-f.from.x)*s,y=f.from.y+(f.to.y-f.from.y)*s-Math.sin(u*Math.PI)*14;
            g.save();g.translate(x,y);g.rotate(Math.atan2(f.to.y-f.from.y,f.to.x-f.from.x)+Math.PI/2);eulenFlug(g,o.sc,t+o.sc*7);g.restore()}
          else if(o.tree){g.save();g.translate(o.tree.x+2,o.tree.y-(o.tree.r||12)*.25);eule(g,o.sc,o.blink,o.kopf);g.restore()}}
        g.restore()}
      else if(layer==='air'){const s=saison()*k;if(s<=.05)return;g.save();g.globalAlpha=Math.min(1,s*1.2);
        for(const b of FM){if(!b.tree||!imBild(b.tree))continue;const a=t*b.sp*b.dir+b.ph,x=b.tree.x+Math.cos(a)*b.r+Math.sin(a*2.3)*10,y=b.tree.y+Math.sin(a*1.3)*b.r*.6+Math.cos(a*1.7)*8,
            vx=-Math.sin(a)*b.r*b.dir,vy=Math.cos(a*1.3)*b.r*.78*1.3*b.dir;g.save();g.translate(x,y);g.rotate(Math.atan2(vy,vx)+Math.PI/2);fleder(g,.8,t+b.ph);g.restore()}
        g.restore()}
      else if(layer==='light'){g.save();g.globalCompositeOperation='lighter';
        const eyes=tint('#ffe58a'),fly=tint('#dfff7a');
        g.globalAlpha=.3*k;for(const o of E){if(o.fly||!o.tree)continue;g.save();g.translate(o.tree.x+2,o.tree.y-(o.tree.r||12)*.25);eule(g,o.sc,o.blink,o.kopf);g.restore()} // Mondlicht auf dem Gefieder
        for(const o of E){if(o.fly||!o.tree||o.blink>.5)continue;const x=o.tree.x+2+o.kopf*.9*o.sc,y=o.tree.y-(o.tree.r||12)*.25-2.6*o.sc;g.globalAlpha=.55*k;
          for(const dx of[-2.6,2.6])g.drawImage(eyes,x+dx*o.sc-2.5,y-2.5,5,5)}
        const s=saison()*k;if(s>.05){for(const c of GW){if(!c.tree||!imBild(c.tree))continue;for(const f of c.f){const a=t*f.sp+f.ph,fx=c.tree.x+Math.cos(a)*f.rx+Math.sin(a*.7+f.ph)*8,fy=c.tree.y+Math.sin(a*1.2)*f.ry+Math.cos(a*.5)*6,
            b=Math.max(0,Math.sin(t*f.fs+f.fl));g.globalAlpha=s*(.3+.7*b);g.drawImage(fly,fx-6,fy-6,12,12);g.fillStyle='#f4ffc0';g.fillRect(fx-.8,fy-.8,1.6,1.6)}}}
        g.restore()}}};
  refill();return e};
})();
