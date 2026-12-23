/* ================= Filz-Stil: Abzeichen auf der Karte und Symbole in den Fenstern (23.12.2026) =================
   Entwürfe: /mnt/project-files/popups/. Symbole: ART.filz(name) (Canvas) bzw. ART.filzUrl(name) (Bild-Adresse). */
/* Rundes Abzeichen (Ursprung = Mitte, schon mit k skaliert): Scheibe mit Spitze nach unten, Ring = Fortschritt f (0..1), Symbol, optional Zahl n */
function filzBadge(g,o){const r=o.r||30,col=o.col||'#2f9e5b',bg=o.off?'#e4dfd2':'#f6f1e4';g.save();
  g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=8;g.shadowOffsetY=3;g.fillStyle=bg;g.beginPath();g.arc(0,0,r,0,7);g.fill();
  g.beginPath();g.moveTo(-7,r-3);g.lineTo(0,r+8);g.lineTo(7,r-3);g.closePath();g.fill();g.shadowColor='transparent';
  g.lineWidth=4;g.strokeStyle='rgba(42,36,24,.14)';g.beginPath();g.arc(0,0,r-3,0,7);g.stroke();
  if(o.f>0){g.strokeStyle=col;g.lineCap='round';g.beginPath();g.arc(0,0,r-3,-Math.PI/2,-Math.PI/2+Math.min(1,o.f)*6.283);g.stroke()}
  const cv=A&&A.filz?A.filz(o.icon):null;if(cv){if(o.off)g.globalAlpha=.55;g.drawImage(cv,-r*.62,-r*.62,r*1.24,r*1.24);g.globalAlpha=1}
  if(o.n!=null&&o.n>0){const x=r*.74,y=-r*.74,t=String(o.n);g.font='700 12px Inter,system-ui,sans-serif';const w=Math.max(22,g.measureText(t).width+12);
    g.fillStyle=col;g.strokeStyle=bg;g.lineWidth=2.5;g.beginPath();g.roundRect(x-w/2,y-11,w,22,11);g.fill();g.stroke();
    g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+.5)}
  g.restore()}
/* Beschriftung unter einem Abzeichen: helle Pille mit Text */
function filzLabel(g,t,y){g.save();g.font='700 12px Inter,system-ui,sans-serif';const w=g.measureText(t).width+18;
  g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=5;g.shadowOffsetY=2;g.fillStyle='#f6f1e4';g.beginPath();g.roundRect(-w/2,y-11,w,22,11);g.fill();g.shadowColor='transparent';
  g.fillStyle='#2a2418';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,y+.5);g.restore()}

/* Symbole in den Fenstern: runde Scheibe mit grünem Rand vor der Überschrift */
const FILZ_FENSTER={rm:'strasse',inst:'app',dm:'stern',vm:'strasse'};
function filzKopf(id,name){const h=document.querySelector('#'+id+' .rmH');if(!h||!A||!A.filzUrl)return;let d=h.querySelector('.fdisc');
  if(!d){d=document.createElement('span');d.className='fdisc';d.innerHTML='<img alt="">';h.insertBefore(d,h.firstChild)}
  const i=d.firstChild,u=A.filzUrl(name);if(i.getAttribute('src')!==u)i.src=u}
function filzKoepfe(){for(const k in FILZ_FENSTER)filzKopf(k,FILZ_FENSTER[k])}
/* Hof-Menü: Symbol nach Gebäudeart (Hof = Korb, Anlegestelle = Boot, Holz = Stämme) */
function hmIcon(b){filzKopf('hm',b.t==='D'?'boot':b.t==='SA'||b.t==='HF'?'holz':'korb')}
filzKoepfe();

/* ===== Bauknopf (Philipp 23.12., Variante B): unten ein runder Knopf, Antippen öffnet die Werkzeuge (Feldweg, Ampel, Kreisel, Abreissen, Hof kaufen) =====
   Strasse und Hauptstrasse sind keine Werkzeuge mehr, Ausbauen läuft über das Strassen-Menü. «Hof kaufen» ist ein ganz normales Werkzeug-Element (#farmBuy) und lässt sich einfach entfernen. */
var bauEl=$('bau'),bauI=$('bauI'),bauTools=$('tools');
const BAU_IC={1:'feldweg',7:'ampel',6:'kreisel',0:'abreissen'};
function bauOpen(o){if(!bauEl)return;bauTools.classList.toggle('open',o);bauEl.setAttribute('aria-expanded',o?'true':'false')}
function bauUpdate(){if(!bauEl||!A||!A.filzUrl)return;const f=BAU_IC[tool]||'feldweg';const u=A.filzUrl(f);if(bauI.getAttribute('src')!==u)bauI.src=u;bauEl.classList.toggle('act',tool!==4&&tool in BAU_IC)}
if(bauEl){
  document.querySelectorAll('[data-f]').forEach(i=>{i.src=A.filzUrl(i.dataset.f)});
  bauEl.addEventListener('click',e=>{e.stopPropagation();bauOpen(!bauTools.classList.contains('open'));snd('klick')});
  bauTools.addEventListener('click',e=>{if(e.target.closest('.tool:not(.lock)'))setTimeout(()=>{bauOpen(false);bauUpdate()},0)});
  document.addEventListener('pointerdown',e=>{if(bauTools.classList.contains('open')&&!bauTools.contains(e.target)&&!bauEl.contains(e.target))bauOpen(false)},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')bauOpen(false)});
  bauUpdate()}
