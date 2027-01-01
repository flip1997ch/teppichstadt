/* ================= Meldungs-Übersicht: Glocke mit «Aktuell» (was gerade fehlt) und «Verlauf» (letzte Meldungen) ================= */
const bmEl=$('bm');let bmTab='p',bmT0=-9;
function bmProblems(){const L=[],fs=farms(),food=now-(G.short.food||-99)<6,wood=now-(G.short.wood||-99)<6;
  if(G.market){if(food)L.push(['food','Nahrung fehlt','Neue Häuser warten. Verbinde mehr Höfe mit dem Markt.']);
    if(wood)L.push(['wood','Holz fehlt','Mehr Holzfäller oder eine Sägewerk helfen.'])}
  const un=fs.filter(b=>!b.cons&&!linked(b)).length;if(un&&G.firstDel)L.push(['info',un===1?'Ein Hof ist nicht verbunden':un+' Höfe sind nicht verbunden','Zieh eine Strasse zum Markt oder zur Anlegestelle.']);
  const hf=blds.filter(b=>b.t==='HF'&&!b.cons&&!b.dead&&!linked(b));if(hf.length)L.push(['wood',hf.length===1?'Ein Holzfäller ist nicht verbunden':hf.length+' Holzfäller sind nicht verbunden','Zieh eine Strasse zum Markt, damit das Holz ankommt. Ein Klick springt hin.',hf[0]]);
  const sp=blds.filter(b=>SP_T.includes(b.t)&&!b.cons&&!b.dead&&!linked(b));if(sp.length)L.push(['info',sp.length===1?'Ein Stadion ist nicht verbunden':sp.length+' Stadien sind nicht verbunden','Zieh eine Strasse zum Parkplatz, damit die Besucher anreisen. Ein Klick springt hin.',sp[0]]);
  const st=msSite();if(st&&!st.acc)L.push(['info','Baustelle ohne Strasse','Verbinde '+(st.cons.ms||'die Baustelle')+' mit einer Strasse, damit Bretter geliefert werden.']);
  if(G.civic&&civic()){const cp=taxCap();if(cp>0&&(G.tax||0)>=cp*.98)L.push(['money','Gemeindehaus ist voll','Klick aufs Gemeindehaus sammelt die Steuern.']);else if((G.tax||0)>=40)L.push(['money','Steuern liegen bereit','Klick aufs Gemeindehaus sammelt sie ein.'])}
  if(G.noLot>6)L.push(['people','Kein Platz für neue Häuser','Zeichne neue Wege beim Ort.']);
  return L}
function bmRow(kind,t,sub,at){const d=document.createElement('div');d.className='bmI';d.innerHTML='<canvas></canvas><div><b></b><small></small></div>';d.querySelector('b').textContent=t;d.querySelector('small').textContent=sub;iconInto(d.querySelector('canvas'),kind,28);if(at&&blds.includes(at)){d.classList.add('hasAt');d.title='Klicken: zum Ort springen';d.onclick=()=>jumpTo(at.x,at.y)}return d}
function bmRender(){const box=$('bmL');box.textContent='';
  if(bmTab==='p'){const L=bmProblems();if(!L.length)box.innerHTML='<div class="bmE">Alles in Ordnung. Im Moment gibt es nichts zu tun.</div>';for(const[k,t,s,at]of L)box.appendChild(bmRow(k,t,s,at))}
  else if(bmTab==='v'){if(!msgLog.length)box.innerHTML='<div class="bmE">Noch keine Meldungen.</div>';const hh=d=>new Date(d).toLocaleTimeString('de-CH',{hour:'2-digit',minute:'2-digit'});
    for(let i=msgLog.length-1;i>=0;i--){const e=msgLog[i],m=e.s.match(/^(.+?[.!:])\s+(.+)$/);box.appendChild(bmRow(toastKind(e.s),m?m[1]:e.s,hh(e.t)+(m?' · '+m[2]:''),e.at))}}
  else bwRender(box,bmTab)
  for(const b of $('bmT').children)b.classList.toggle('on',b.dataset.t===bmTab)}
function bmBadge(){const n=bmProblems().length,el=$('blN');el.hidden=!n;el.textContent=n}
function bmTick(){if(now-bmT0<1)return;bmT0=now;bmBadge();if(bmEl.style.display==='block')bmRender()}
$('bl').onclick=()=>{if(bmEl.style.display==='block'){bmEl.style.display='none';return}bmEl.style.display='block';bmRender()};
$('bmX').onclick=()=>{bmEl.style.display='none'};
for(const b of $('bmT').children)b.onclick=()=>{bmTab=b.dataset.t;bmRender()};
