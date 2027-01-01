/* ================= Ziel-Anzeige: Karte zeigt nur den nächsten Meilenstein; Tipps und Mangel als kurze Meldungen ================= */
const GIC={pop:'<svg viewBox="0 0 12 12"><circle cx="6" cy="4" r="2"/><path d="M2.5 10.5a3.5 3.5 0 017 0"/></svg>',farm:'<svg viewBox="0 0 12 12"><path d="M2 10V5.5L6 2.5l4 3V10zM5 10V7.5h2V10"/></svg>',wood:'<svg viewBox="0 0 12 12"><path d="M2 8.5l8-5M2 5l5-3"/></svg>',time:'<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.2"/><path d="M6 3.6V6l1.6 1"/></svg>',ok:'<svg viewBox="0 0 12 12"><path d="M3 6.2l2 2 4-4.4"/></svg>',key:'<svg viewBox="0 0 12 12"><path d="M3.5 7.5l5-5M7 2.5h1.5V4"/></svg>',road:'<svg viewBox="0 0 12 12"><path d="M4 11l1-10M8 11L7 1M6 2.5v1.5M6 6v1.5M6 9.5V11"/></svg>'};
const MSUNL={M:'Strasse, Bäume, erste Häuser',K:'Kreisel und Ampeln',H2:'Boote bringen Nachschub',E:'Familienhäuser wachsen schneller',S1:'Hauptstrasse und Personenzüge',H3:'Frachtschiffe, mehr Nachschub',A:'Steuern: Geld aus dem Gemeindehaus',A2:'Mehr Steuern, grösseres Lager',A3:'Stadtblöcke, mehr Steuern',A4:'Mehr Steuern, grösseres Lager',A5:'Höchste Steuern',Z:'Giraffen, Elefanten, Löwen, Pinguine',FP:'Kleinflugzeuge starten und landen',FP2:'Jets starten und landen',S2:'Längere Züge, mehr Zuzug',S3:'Noch längere Züge'};
let msJust=null,gPicId='',gKey='';
function msArt(id){if(id==='Z')return['ZO',1];if(/^MK\d$/.test(id))return['MK',+id[2]];if(id==='FP')return['FP',1];if(id==='FP2')return['FP',2];const t=id[0],n=+(id.match(/\d/)||[1])[0];if(t==='S')return['S',[0,1,3,4][n]||1];if(t==='H')return['H',n];if(t==='A')return['A',n];return[t,1]}
function msPic(c,id){if(!A)return;const g=c.getContext('2d'),W=c.width,[t,l]=msArt(id);let w=60,h=60;try{[w,h]=A.size(t,l,3)}catch(e){}const s=Math.min(W*.82/w,W*.82/h,W/30);
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,W);try{A.ground(g,W,W,id.length*5)}catch(e){g.fillStyle='#93b866';g.fillRect(0,0,W,W)}if(t==='H'){g.fillStyle=(A.PAL&&A.PAL.water)||'#5aaee0';g.fillRect(0,W*.62,W,W)}
  g.save();g.translate(W/2,t==='H'?W*.62:W/2);g.scale(s,s);try{A.building(g,t,l,3,0)}catch(e){}g.restore()}
function goalSet(k,id,name,frac,meta,badge,chip,wood,ready){const key=[k,id,name,Math.round(frac*200),meta,badge,chip,wood,ready].join('|');if(key===gKey)return;gKey=key;
  $('gk').textContent=k;$('gn').textContent=name;$('gfill').style.width=Math.round(Math.max(0,Math.min(1,frac))*100)+'%';$('gbar').className='bar'+(wood?' wood':'');
  $('gm').innerHTML=meta;$('gbadge').innerHTML=GIC[badge]||'';const u=$('gu');u.hidden=!chip;if(chip)u.innerHTML=(ready?GIC.ok:GIC.key)+chip;$('goal').classList.toggle('ready',!!ready);
  $('gmn').textContent=name;$('gmv').textContent=$('gm').textContent.replace(' Einwohner','').replace(' Holz geliefert',' Holz').replace(/^Neu:$/,'');$('gmf').style.width=Math.round(Math.max(0,Math.min(1,frac))*100)+'%';$('gmf').className=wood?'wood':'';
  if(id&&id!==gPicId){gPicId=id;msPic($('gc'),id)}if($('gtl').classList.contains('on'))goalList()}
function goalUI(pop,lf,ep){
  if(msJust&&now-msJust.t<8){const m=MSD[msJust.id]||{name:'Bau'};goalSet('Fertig',msJust.id,m.name+' ist eröffnet',1,'Neu:','ok',MSUNL[msJust.id]||'',0,1);return}
  const L=msLabel();
  if(L){const c=L.b.cons,m=MSD[c.ms]||{name:'Bau'};
    if(!L.b.acc)return goalSet('Baustelle',c.ms,m.name,0,'Strasse zur Baustelle fehlt','road',MSUNL[c.ms]||'',1,0);
    if(c.fin){const r=Math.max(0,c.dur-(now-c.fin));return goalSet('Baustelle',c.ms,m.name+' wird gebaut',Math.min(1,(now-c.fin)/c.dur),`noch <b>${fmtT(r)}</b> min`,'time',MSUNL[c.ms]||'',0,0)}
    return goalSet('Baustelle',c.ms,m.name+' wird gebaut',c.got/c.need,`<b>${c.got*c.per}</b> / ${c.need*c.per} Holz geliefert`,'wood',MSUNL[c.ms]||'',1,0)}
  const nm=msNext();
  if(!nm)return goalSet(EPN[ep],'FP2','Alle Meilensteine erreicht',1,`<b>${pop.toLocaleString('de-CH')}</b> Einwohner`,'ok','',0,0);
  if(nm.id==='A'&&!G.market)return goalSet('Nächstes Ziel','A',nm.name,Math.min(lf,3)/3,`<b>${Math.min(lf,3)}</b> / 3 Höfe`,'farm',MSUNL.A,0,0);
  if(nm.id==='M')return goalSet('Nächstes Ziel','M',nm.name+' kaufen',Math.min(1,money/MKT_PREIS),`<b>${fr(Math.floor(money))}</b> / ${fr(MKT_PREIS)}`,'farm',MSUNL.M,0,money>=MKT_PREIS);
  if(pop>=nm.pop&&(!nm.after||(G.ms||[]).includes(nm.after)))return goalSet('Nächstes Ziel',nm.id,nm.name,1,'Sucht einen Bauplatz','pop',MSUNL[nm.id]||nm.unl||'',0,0);
  goalSet('Nächstes Ziel',nm.id,nm.name,pop/nm.pop,`<b>${pop.toLocaleString('de-CH')}</b> / ${nm.pop} Einwohner`,'pop',MSUNL[nm.id]||nm.unl||'',0,0)}
function goalList(){const cur=msNext(),site=msSite(),cid=site?site.cons.ms:cur&&cur.id,pop=popTotal(),done=G.ms||[];
  $('tlist').innerHTML=MS.filter(m=>!m.soft).map(m=>{const d=done.includes(m.id),c=!d&&m.id===cid;
    const sub=d?'Gebaut':c?(site?'Wird gebaut':m.id==='A'&&!G.market?'Wenn 3 Höfe verbunden sind':m.id==='M'?`Kaufen für ${fr(MKT_PREIS)}`:`${pop} von ${m.pop} Einwohnern`):(m.id==='M'?`Kaufen für ${fr(MKT_PREIS)}`:m.id==='A'&&!G.market?'Bei 3 verbundenen Höfen':`ab ${m.pop} Einwohnern · ${m.wood} Holz`);
    return `<div class="st ${d?'done':c?'cur':'lock'}"><span class="dot"></span><canvas width="88" height="88" data-id="${m.id}"></canvas><span><b>${m.name}</b><small>${sub}${!d&&MSUNL[m.id]?` · <span class="un">${MSUNL[m.id]}</span>`:''}</small></span></div>`}).join('');
  for(const c of $('tlist').querySelectorAll('canvas'))msPic(c,c.dataset.id)}
function goalToggle(on){const t=$('gtl'),g=$('goal');if(on===undefined)on=!t.classList.contains('on');g.classList.toggle('big',on);if(on){const r=g.getBoundingClientRect();t.style.top=(r.bottom+8)+'px';t.style.left=r.left+'px';goalList();setTimeout(()=>{const c=t.querySelector('.st.cur');c&&c.scrollIntoView({block:'nearest'})},30)}
  t.classList.toggle('on',on);g.classList.toggle('big',on);g.setAttribute('aria-expanded',String(on))}
$('goal').addEventListener('click',e=>{e.stopPropagation();try{window.SND&&SND.start()}catch(_){}goalToggle();snd('klick')});
document.addEventListener('pointerdown',e=>{if(!$('gtl').classList.contains('on'))return;if(e.target.closest&&(e.target.closest('#gtl')||e.target.closest('#goal')))return;goalToggle(false)},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('gtl').classList.contains('on'))goalToggle(false)});
/* Tipps: als Meldung, wiederholt sich, solange der Schritt offen ist */
const tipLast={},tipN={},TIPGAP=[0,180,600];
/* jeder Tipp höchstens 3x pro Sitzung, Abstand wächst (erster Abstand = every, dann 3 und 10 min) */
function tipOnce(k,txt,every){if(now<1.5)return;const n=tipN[k]||0;if(n>=3)return;const t=tipLast[k];if(t!==undefined&&now-t<(n===1?(every||45):TIPGAP[n]))return;tipLast[k]=now;tipN[k]=n+1;toast(txt)}
function tipsUI(pop,lf){
  if(G.tut>=0&&tutEl&&tutEl.classList.contains('on'))return;
  if(!G.firstDel){if(!lf)tipOnce('first',(MOB?'Tippe unten auf «Feldweg» und zieh mit dem Finger':'Zieh mit gedrückter Maus')+' einen Feldweg vom Bauernhof zur Anlegestelle am Fluss. Lieferungen lagern an der Anlegestelle, das Boot kauft sie.',45);return}
  if(!G.market&&!G.civic&&!msSite()&&lf<3)tipOnce('farms',`Verbinde weitere Höfe. Bei 3 verbundenen Höfen entsteht das Gemeindehaus (${Math.min(lf,3)} von 3).`,90);
  if(G.civic&&!G.market&&!G.mBuy&&!msSite()&&(G.ms||[]).includes('A'))tipOnce('mbuy',`Das Gemeindehaus steht. Kaufe jetzt den Dorfmarkt (${MKT_PREIS}): Tippe auf die Schaltfläche unter dem Ziel. Steuern sammelst du mit einem Klick aufs Gemeindehaus.`,120);
  {const b=msSite();if(b&&!b.acc)tipOnce('siteRoad','Verbinde die Baustelle mit einer Strasse, damit Bretter geliefert werden.',60)}
  if(G.civic&&civic()){const cp=taxCap();if(cp>0&&(G.tax||0)>=cp*.98)tipOnce('taxfull','Das Gemeindehaus ist voll. Klicke darauf, um die Steuern einzusammeln.',120);else if((G.tax||0)>=40)tipOnce('tax','Im Gemeindehaus liegen Steuern bereit. Ein Klick sammelt sie ein.',180)}
  if(G.noLot>6)tipOnce('nolot','Rund um den Ort ist kein Platz mehr für neue Häuser. Zeichne neue Wege beim Ort.',120);
  if(G.market){const sf=now-(G.short.food||-99)<5,sw=now-(G.short.wood||-99)<5,hf=blds.filter(b=>b.t==='HF');
    if(sf)tipOnce('food','Es fehlt Nahrung für neue Häuser. Verbinde mehr Höfe mit dem Markt oder den Läden.',90);
    if(sw)tipOnce('wood',hf.length&&!hf.some(linked)?'Es fehlt Holz. Verbinde den Holzfäller am Waldrand.':'Es fehlt Holz.',90)}}
$('mkBuy').addEventListener('click',e=>{e.stopPropagation();mktBuy()});
function ui(){
  bmTick();
  const pop=popTotal(),fs=farms(),lf=fs.filter(linked).length,ep=epoch(pop,lf);
  $('sMon').textContent=fr(money);$('sPop').textContent=pop.toLocaleString('de-CH');
  hudPills(pop,lf,fs);
  if(ep!==lastEp){if(lastEp>=0&&ep>lastEp&&ep===1)toast('Aus dem Einzelhof wird ein Weiler.');if(lastEp>=0&&ep===4)toast('Dein Ort ist jetzt eine Stadt.');lastEp=ep;try{window.SND&&SND.setEpoche(ep)}catch(e){}}
  goalUI(pop,lf,ep);tutUI(pop,lf);tipsUI(pop,lf);
  {const mb=$('mkBuy'),show=!G.market&&!G.mBuy&&!msSite()&&(G.ms||[]).includes('A');mb.hidden=!show;if(show){mb.textContent=`Dorfmarkt kaufen · ${fr(MKT_PREIS)}`;mb.disabled=money<MKT_PREIS}}
  dnUi();spUi();
  toolBtns.forEach(b=>{const t=+b.dataset.t,o=isOpen(t);b.classList.toggle('lock',!o);b.setAttribute('aria-disabled',String(!o));const tx=b.querySelector('.tipx');if(tx)tx.textContent=o?TOOLTIP[t]:lockWhy(t)});
  if(A&&!window.__icDone){window.__icDone=1;hudIcons()}
}
function ambience(){
  if(!window.SND)return;const zoomed=cam.z>zMin()*1.05;if(!zoomed&&!hoverP)return;let land=0,dorf=0,wasser=0;const [x,y]=zoomed?[cam.x+VW/cam.z/2,cam.y+VH/cam.z/2]:hoverP;
  for(let k=0;k<24;k++){let px,py;if(zoomed){px=cam.x+((k%6)+.5)/6*VW/cam.z;py=cam.y+(((k/6)|0)+.5)/4*VH/cam.z}else{const a=k*.26,r=40+(k%4)*45;px=x+Math.cos(a*3)*r;py=y+Math.sin(a*3)*r}
    if(isWater(px,py))wasser++;else{const b=pickB(px,py)||blds.find(o=>hyp(o.x-px,o.y-py)<40);if(b&&'RCIMS'.includes(b.t))dorf++;else if(nearEdge(px,py,14)&&!b)dorf+=.5;else land++}}
  const s=land+dorf+wasser||1;try{SND.setFokus&&SND.setFokus(x,y)}catch(e){}try{SND.setUmgebung({land:land/s,dorf:dorf/s,wasser:wasser/s})}catch(e){}
}

