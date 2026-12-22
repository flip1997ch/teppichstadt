/* ================= App installieren (Android/Chrome/Edge) =================
   Chrome meldet mit «beforeinstallprompt», dass die Seite installierbar ist (Manifest + Icons reichen, kein Service Worker).
   Wir merken uns das Ereignis und zeigen einen eigenen Hinweis; erst der Tipp auf «Installieren» ruft prompt() auf (braucht Nutzeraktion).
   Hinweis sofort, sobald Chrome die Installation anbietet. Kein Hinweis: läuft schon als App, bereits installiert/angenommen, weggetippt vor weniger als 7 Tagen, Startbildschirm,
   Tutorial, Rückkehr-Fenster, Menü oder ein anderes Fenster offen. localStorage teppichstadt-inst: 'ok' = nie wieder, sonst Zeit des Wegtippens. */
{const INST_KEY='teppichstadt-inst',INST_PAUSE=7*864e5,el=$('inst');let ev=null,shown=false;
  const lsGet=()=>{try{return localStorage.getItem(INST_KEY)}catch(_){return null}},lsSet=v=>{try{localStorage.setItem(INST_KEY,v)}catch(_){}};
  const alsApp=()=>['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(m=>matchMedia&&matchMedia(`(display-mode:${m})`).matches)||navigator.standalone===true;
  const hide=()=>{shown=false;el.style.display='none'};
  const later=()=>{lsSet(String(Date.now()));hide()};
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});
  window.addEventListener('appinstalled',()=>{lsSet('ok');ev=null;hide()});
  $('instGo').onclick=async()=>{const e=ev;if(!e)return hide();ev=null;hide();try{e.prompt();const r=await e.userChoice;r&&r.outcome==='accepted'?lsSet('ok'):lsSet(String(Date.now()))}catch(_){lsSet(String(Date.now()))}};
  $('instNo').onclick=later;$('instX').onclick=later;
  const frei=()=>{const v=id=>{const n=$(id);return n&&(n.style.display==='flex'||n.style.display==='block')};
    return !document.body.classList.contains('menu')&&!$('start').classList.contains('on')&&!$('load')?.classList.contains('on')&&!tutEl.classList.contains('on')&&!v('aw')&&!v('menu')&&!v('help')&&!v('dlg')&&!v('rm')&&!v('hm')&&!v('vm')&&!v('bm')};
  setInterval(()=>{if(shown||!ev||document.visibilityState!=='visible')return;
    const s=lsGet();if(s==='ok'||(s&&Date.now()-(+s||0)<INST_PAUSE))return;
    if(alsApp()){lsSet('ok');ev=null;return}
    if(!frei())return;
    shown=true;el.style.display='block'},5000);
}
