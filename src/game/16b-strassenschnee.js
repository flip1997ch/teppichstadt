/* ================= Schnee auf Strassen =================
   Liegender Schnee deckt die Fahrbahn zu; in der Mitte bleiben dunklere Fahrspuren, wo Autos fahren.
   Tiefe: SNOWD() 0..1 (heute: Winter-Gewicht, später wachsender Schnee). e.clr (0..1) = geräumter Anteil der Strasse. */
function SNOWD(){try{return SEASON.get().snow||0}catch(e){return 0}}
function roadSnow(g){const D=SNOWD();if(D<.05||!A||!A.ROAD)return;
  g.save();g.lineCap='round';g.lineJoin='round';
  for(const e of edges){if(e.pts.length<2)continue;const R=A.ROAD[e.lv],W=R.w+R.ew*2,k=D*(1-(e.clr||0)*.9);if(k<.05)continue;
    polyPath(g,e.pts);g.strokeStyle='rgba(240,245,249,'+(.9*k).toFixed(2)+')';g.lineWidth=W;g.stroke();
    if(e.lv>=2){g.lineCap='butt';const w=Math.max(2.2,R.w*.16);g.strokeStyle='rgba(98,104,112,'+(.42*k).toFixed(2)+')';
      const p=trimmed(e,e.lv>=2?10:0,e.lv>=2?10:0);if(p.length>1)for(const o of e.lv===3?[-R.w*.3,-R.w*.1,R.w*.1,R.w*.3]:[-R.w*.22,R.w*.22]){polyPath(g,A.offset(p,o));g.lineWidth=w;g.stroke()}g.lineCap='round'}
    }
  for(const n of nodes){if(n.k==='R')continue;const es=adj.get(n.id)||[];if(es.length<3)continue;let m=1;for(const e of es)m=Math.max(m,e.lv);
    const k=D*(1-(Math.min(...es.map(e=>e.clr||0)))*.9);g.fillStyle='rgba(240,245,249,'+(.9*k).toFixed(2)+')';g.beginPath();g.arc(n.x,n.y,HW[m]+4,0,7);g.fill()}   // Kreuzungen zudecken
  g.restore()}
