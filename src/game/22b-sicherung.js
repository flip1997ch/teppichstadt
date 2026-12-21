/* ================= Sicherung: Dauerhafter Speicher, IndexedDB-Kopie, Export/Import ================= */
let sichSperre=false; // true, solange eine Wiederherstellung/ein Import läuft (nichts überschreiben)
const IDB_N='teppichstadt',IDB_S='stand';
function idbOpen(){return new Promise((ok,no)=>{try{const r=indexedDB.open(IDB_N,1);r.onupgradeneeded=()=>r.result.createObjectStore(IDB_S);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}})}
function idbPut(str){idbOpen().then(db=>{const t=db.transaction(IDB_S,'readwrite');t.objectStore(IDB_S).put(str,KEY);t.oncomplete=()=>db.close();t.onerror=()=>db.close()}).catch(()=>{})}
function idbGet(){return idbOpen().then(db=>new Promise(ok=>{const q=db.transaction(IDB_S).objectStore(IDB_S).get(KEY);q.onsuccess=()=>{db.close();ok(q.result||null)};q.onerror=()=>{db.close();ok(null)}})).catch(()=>null)}
/* Schreibt in localStorage (sofort) und als Kopie in IndexedDB (höchstens alle 5 s). */
let idbT=0,idbLast=null;
function sichern(str){let ok=true;try{localStorage.setItem(KEY,str)}catch(e){ok=false;console.warn('localStorage voll/gesperrt',e)}
  idbLast=str;if(!idbT)idbT=setTimeout(()=>{idbT=0;idbPut(idbLast)},ok?5000:0)}
addEventListener('pagehide',()=>{if(idbT){clearTimeout(idbT);idbT=0;if(!sichSperre)idbPut(idbLast)}});
/* Browser bitten, die Daten nicht von selbst zu löschen */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(_){}
/* Fehlt der Stand in localStorage (z. B. vom Browser geleert), aber die Kopie existiert: zurückholen */
{let leer=false;try{leer=!localStorage.getItem(KEY)}catch(_){}
  if(leer){sichSperre=true;idbGet().then(str=>{if(str){try{localStorage.setItem(KEY,str);location.reload();return}catch(_){}}sichSperre=false})}}

/* Export / Import (Menü) */
const sichMsg=s=>{try{toast(s)}catch(_){alert(s)}};
$('mnExp').onclick=()=>{save();let str=null;try{str=localStorage.getItem(KEY)}catch(_){}if(!str)str=idbLast;if(!str){sichMsg('Es gibt noch keinen Spielstand zum Sichern.');return}
  const d=new Date(),p=n=>String(n).padStart(2,'0'),name=`teppichstadt-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.json`;
  const file=new File([str],name,{type:'application/json'});
  const dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);sichMsg('Spielstand als Datei gespeichert.')};
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/Android|iPhone|iPad/i.test(navigator.userAgent))navigator.share({files:[file],title:'Teppichstadt'}).then(()=>sichMsg('Spielstand geteilt.')).catch(e=>{if(e&&e.name!=='AbortError')dl()});
  else dl()};
$('mnImp').onclick=()=>$('mnFile').click();
$('mnFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  let s;try{s=JSON.parse(await f.text())}catch(_){sichMsg('Diese Datei ist kein gültiger Spielstand.');return}
  if(!s||s.v!==3||!Array.isArray(s.nodes)||!Array.isArray(s.edges)||!Array.isArray(s.blds)||!s.G){sichMsg('Diese Datei ist kein Teppichstadt-Spielstand.');return}
  if(!confirm('Den aktuellen Spielstand durch diese Datei ersetzen? Der bisherige Stand geht dabei verloren.'))return;
  let alt=null;try{alt=localStorage.getItem(KEY)}catch(_){}
  sichSperre=true;const str=JSON.stringify(s);
  try{if(alt)localStorage.setItem(KEY+'-vorimport',alt)}catch(_){}
  try{localStorage.setItem(KEY,str)}catch(_){sichSperre=false;sichMsg('Der Spielstand ist zu gross für den Browserspeicher.');return}
  idbPut(str);setTimeout(()=>location.reload(),250)};
