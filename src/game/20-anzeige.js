/* ================= Anzeige ================= */
let toastT=0;const msgLog=[];
let quiet=null,awayMs=0;
function toastKind(s){return /Holz|Säger|Holzfäll|Forst|Bretter/.test(s)?'wood':/Nahrung|Bäckerei|Metzgerei|Supermarkt|Ernte/.test(s)?'food':/Fr\.|Geld|fehlen noch/.test(s)?'money':/Einwohner|Stadt|Dorf|Weiler/.test(s)?'people':'info'}
const icCache={};
function iconInto(c,kind,px){const d=Math.min(2,devicePixelRatio||1);c.width=c.height=px*d;const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,px,px);
  if(kind==='info'){const r=px*.42;x.fillStyle='rgba(74,222,128,.16)';x.beginPath();x.arc(px/2,px/2,r,0,7);x.fill();x.fillStyle='#4ade80';x.beginPath();x.arc(px/2,px*.31,px*.055,0,7);x.fill();x.fillRect(px*.455,px*.42,px*.09,px*.3);return}
  if(!A||!A.icon)return;try{A.icon(x,kind,px)}catch(e){}}
function toast(s,at){if(quiet){quiet.push(s);return}msgLog.push({t:Date.now(),s,at});if(msgLog.length>40)msgLog.shift();const box=$('toasts');if(!box)return;
  const m=s.match(/^(.+?[.!:])\s+(.+)$/),t=m?m[1]:s,sub=m?m[2]:'';
  for(const o of box.children)if(o.dataset.s===s){o.remove()}
  const el=document.createElement('div');el.className='glass toast2';el.dataset.s=s;el.innerHTML='<canvas></canvas><div><b></b><small></small></div>';el.querySelector('b').textContent=t;el.querySelector('small').textContent=sub;
  if(at){el.classList.add('hasAt');el.title='Klicken: zum Ort springen';el.onclick=()=>{if(blds.includes(at)){jumpTo(at.x,at.y);el.remove()}}}
  iconInto(el.querySelector('canvas'),toastKind(s),32);box.appendChild(el);while(box.children.length>3)box.firstChild.remove();
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),450)},6000)}
function epoch(pop,lf){return pop>=600?4:G.station?3:G.market?2:lf>=2?1:0}
const EPN=['Einzelhof','Weiler','Dorf','Kleinstadt','Stadt'];
let lastEp=-1;
