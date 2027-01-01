/* ================= Kunstmuseum (Philipp 1.1.2027) =================
   Meilensteine MK1 (1100 EW, Galerie), MK2 (1850, Kunstmuseum), MK3 (2800, Grosses Museum), Typ 'MK', b.lv = Stufe.
   12 gemeinfreie Meisterwerke (ART.KUNST_INFO, als gestickte Wandteppiche). Die Stadt findet alle paar Minuten ein neues Werk und hängt es, wenn Platz ist, von selbst auf.
   Der Spieler kuratiert: Klick aufs Museum öffnet das Fenster (#dm, dmMode 'mk'), Werke tauschen, abhängen, in andere Säle hängen.
   Spielstand G.mk = {f:[gefundene Werke], h:{A:[id|-1,..],N:[..],M:[..]}, tf:nächster Fund, au:Kaufangebot (Werk-id|-1), ta:nächstes Angebot}.
   Wirkung (je aufgehängtes Werk, Schlüssel e/v in ART.KUNST_INFO): lager, steuer, wachstum, export, ernte, park (Parks entstehen häufiger), parksteuer, besuch (Verkehr zum Museum).
   Jeder voll behängte Saal gibt +2 % Wachstum. Säle: A Alte Meister (ab Stufe 1), N Natur und Licht (ab 2), M Moderne (ab 3). */
const MK_SL={A:[3,5,5],N:[0,5,5],M:[0,0,4]},MK_S=['A','N','M'],MK_NAME=['Galerie','Kunstmuseum','Grosses Museum'];
SIZE.MK=[[64,56],[104,80],[144,104]];TYPEN.MK=MK_NAME;
const mkS=()=>{if(!G.mk)G.mk={f:[],h:{A:[],N:[],M:[]},tf:0};return G.mk};
const mkBld=()=>blds.find(b=>b.t==='MK'&&!b.dead);
const mkLv=()=>{const b=mkBld();return b&&!(b.cons&&!b.cons.up)?b.lv||1:0};
const mkSlots=s=>mkLv()?MK_SL[s][mkLv()-1]|0:0;
const mkInfo=id=>A.KUNST_INFO[id];
const MK_SRC={0:'f',1:'f',2:'f',5:'f',3:'b',7:'b',10:'b',11:'b',4:'k',6:'k',8:'k',9:'k'},MK_PREIS={4:1200,6:1800,8:3000,9:2200};
const MK_TXT={0:'Beim Einrichten des Museums fand man im Keller einen Früchtekorb von Caravaggio.',1:'Ein Weinbauer schenkt der Stadt den «Bacchus» von Caravaggio.',2:'Auf einem Dachboden lag die «Berufung des Matthäus» von Caravaggio. Ein Bauer bringt sie ins Museum.',
  5:'Eine Familie vermacht dem Museum das «Mädchen mit dem Perlenohrring» von Vermeer.',3:'Eine Reederei schenkt dem Museum Hokusais «Die grosse Welle», weil es jetzt einen richtigen Hafen gibt.',7:'Der Gartenverein schenkt dem Museum Monets «Seerosen», weil die Stadt einen Stadtpark hat.',
  10:'Ein Sammler schenkt Seurats «Sonntagnachmittag», weil die Stadt so viele Parks hat.',11:'Die Bauern schenken dem Museum Van Goghs «Sonnenblumen», weil ihre Höfe so gut laufen.'};
const MK_HINT={3:'Kommt als Geschenk, wenn der Hafen Stufe 2 hat.',7:'Kommt als Geschenk, wenn die Stadt einen Stadtpark hat.',10:'Kommt als Geschenk, wenn die Stadt 3 Parks hat.',11:'Kommt als Geschenk, wenn 4 Höfe verbunden sind.'};
const mkHint=id=>MK_SRC[id]==='b'?MK_HINT[id]:MK_SRC[id]==='k'?`Wird irgendwann zum Kauf angeboten (${fr(MK_PREIS[id])}).`:'Wird der Stadt irgendwann geschenkt oder gefunden.';
function mkCond(id){if(id===3){const d=byId(G.dock);return!!d&&!d.cons&&(d.lv||1)>=2}
  if(id===7)return blds.some(b=>(b.t==='PKT'||b.t==='PKU')&&!b.dead);if(id===10)return blds.filter(b=>PK_T.includes(b.t)&&!b.dead).length>=3;
  if(id===11)return farms().filter(linked).length>=4;return false}
/* aufgehängte Werke (nur gefundene, nur auf freigeschalteten Plätzen) */
function mkHung(){const S=mkS(),r=[];for(const s of MK_S){const n=mkSlots(s),h=S.h[s]||[];for(let i=0;i<n;i++){const id=h[i];if(id!=null&&id>=0&&S.f.includes(id))r.push(id)}}return r}
const mkFull=s=>{const n=mkSlots(s);if(!n)return false;const h=mkS().h[s]||[];for(let i=0;i<n;i++)if(!(h[i]>=0&&mkS().f.includes(h[i])))return false;return true};
let mkMemo={t:-9,n:-1,l:-1,v:{}};
function mkE(k){if(now-mkMemo.t>=1||mkMemo.n!==blds.length||mkMemo.l!==mkLv()||now<mkMemo.t){const v={};for(const id of mkHung()){const I=mkInfo(id);v[I.e]=(v[I.e]||0)+I.v}
    for(const s of MK_S)if(mkFull(s))v.wachstum=(v.wachstum||0)+.02;mkMemo={t:now,n:blds.length,l:mkLv(),v}}return mkMemo.v[k]||0}
const mkRate=b=>b.t==='MK'&&!b.cons?(.04+.05*mkE('besuch'))*VERKEHR:0;
/* Aufhängen: erst im Saal des Werks, sonst in einem anderen Saal mit freiem Platz */
function mkAuto(id){const S=mkS(),pref=mkInfo(id).saal,order=[pref].concat(MK_S.filter(s=>s!==pref));
  for(const s of order){const n=mkSlots(s);if(!S.h[s])S.h[s]=[];for(let i=0;i<n;i++)if(!(S.h[s][i]>=0&&S.f.includes(S.h[s][i]))){S.h[s][i]=id;return s}}return null}
const mkWhere=id=>{const S=mkS();for(const s of MK_S)for(let i=0;i<mkSlots(s);i++)if((S.h[s]||[])[i]===id)return[s,i];return null};
function mkAdd(id,txt){const S=mkS();if(S.f.includes(id))return;S.f.push(id);const I=mkInfo(id),sa=mkAuto(id),b=mkBld();mkMemo.t=-9;
  toast(`${txt||'Neues Werk im Museum: «'+I.n+'» von '+I.k+'.'}`+(sa?` Es hängt jetzt im Saal «${A.KUNST_SAAL[sa]}».`:' Im Museum ist kein Platz frei, tausche im Kurator-Fenster.'),b);snd('freischaltung');if(b)poof(b.x,b.y,1);save();
  if(dmEl.style.display==='block'&&dmMode==='mk')mkUpdate()}
const mkIds=q=>Object.keys(MK_SRC).map(Number).filter(i=>MK_SRC[i]===q&&!mkS().f.includes(i));
const mkFindTxt=id=>mkAdd(id,MK_TXT[id]);
function mkBuy(){const S=mkS(),id=S.au;if(id==null||id<0||S.f.includes(id))return;const p=MK_PREIS[id];
  if(money<p){snd('fehler');toast(`Dafür fehlen noch ${fr(p-money)}.`);return}
  money-=p;S.au=-1;S.ta=now+rnd(300,480);mkAdd(id,`Gekauft: «${mkInfo(id).n}» von ${mkInfo(id).k} für ${fr(p)}.`)}
let mkCT=0;
function mkTick(){if(!mkLv())return;const S=mkS();
  // Funde und Schenkungen mit Geschichte
  const fs=mkIds('f');if(fs.length){if(!S.tf)S.tf=now+rnd(100,170);else if(now>=S.tf){S.tf=now+rnd(300,480);mkFindTxt(fs[ri(fs.length)])}}
  // Bedingungen in der Stadt
  if(now>=mkCT){mkCT=now+5;for(const i of mkIds('b'))if(mkCond(i)){mkFindTxt(i);break}}
  // Angebot zum Kauf
  if(S.au==null||S.au<0){const ks=mkIds('k');
    if(ks.length){if(!S.ta)S.ta=now+rnd(150,240);else if(now>=S.ta){S.au=ks[ri(ks.length)];S.ta=0;toast(`Angebot fürs Museum: «${mkInfo(S.au).n}» von ${mkInfo(S.au).k} für ${fr(MK_PREIS[S.au])}. Klicke aufs Museum.`,mkBld());snd('freischaltung');if(dmEl.style.display==='block'&&dmMode==='mk')mkUpdate()}}}}
function mkDone(b,c){mkMemo.t=-9;if(c.ms==='MK1'){b.lv=1;mkS();mkFindTxt(0);return}b.lv=+c.ms[2];msGrowFit(b);dropHouses(boxOf(b),b);
  const S=mkS();for(const id of S.f)if(!mkWhere(id))mkAuto(id)}
/* ---------- Fenster (nutzt #dm) ---------- */
let mkSel={s:'A',i:-1};
function mkOpen(){if(!mkLv())return;dmMode='mk';if(!mkSlots(mkSel.s))mkSel={s:'A',i:-1};openDn()}
function mkCan(cv,id,w,h){cv.width=w*2;cv.height=h*2;const g=cv.getContext('2d');g.scale(2,2);try{A.kunst(g,id,0,0,w,h)}catch(e){}}
function mkPut(s,i,id){const S=mkS();if(!S.h[s])S.h[s]=[];const w=mkWhere(id),old=S.h[s][i];
  if(w){S.h[w[0]][w[1]]=(old>=0&&S.f.includes(old))?old:-1}   // Tausch: das verdrängte Werk nimmt den alten Platz
  S.h[s][i]=id;mkMemo.t=-9;snd('klick');save()}
function mkUpdate(){dmEl.classList.toggle('mkw',dmMode==='mk');const S=mkS(),lv=mkLv(),L=$('dmL');L.innerHTML='';
  $('dmT').textContent=`Kunstmuseum · ${MK_NAME[Math.max(0,lv-1)]}`;
  $('dmI').textContent=`Hänge Werke in die Säle. Jedes Werk wirkt auf die Stadt, solange es hängt. ${S.f.length} von 12 Werken gefunden.`;
  const tabs=document.createElement('div');tabs.className='mkTabs';
  for(const s of MK_S){const n=mkSlots(s),bt=document.createElement('button');bt.className=(s===mkSel.s?'on':'')+(n?'':' lock');bt.textContent=A.KUNST_SAAL[s]+(n?'':' · ab Stufe '+(1+MK_SL[s].findIndex(x=>x>0)));
    bt.onclick=()=>{if(!n){snd('klick');return}mkSel={s,i:-1};mkUpdate()};tabs.appendChild(bt)}
  L.appendChild(tabs);
  const s=mkSel.s,n=mkSlots(s),wall=document.createElement('div');wall.className='mkWall';if(!S.h[s])S.h[s]=[];
  for(let i=0;i<n;i++){const id=S.h[s][i],has=id>=0&&S.f.includes(id),d=document.createElement('div');d.className='mkSl'+(mkSel.i===i?' sel':'');
    if(has){const cv=document.createElement('canvas');mkCan(cv,id,72,90);d.appendChild(cv);const I=mkInfo(id);d.insertAdjacentHTML('beforeend',`<b>${I.n.length>16?I.n.slice(0,15)+'…':I.n}</b><small>${I.k}</small>`)}
    else d.innerHTML='<div class="mkEmpty">+</div><small>frei</small>';
    d.onclick=()=>{mkSel.i=mkSel.i===i?-1:i;snd('klick');mkUpdate()};wall.appendChild(d)}
  L.appendChild(wall);
  if(mkSel.i>=0&&S.h[s][mkSel.i]>=0&&S.f.includes(S.h[s][mkSel.i])){const bt=document.createElement('button');bt.className='rmB mkOff';bt.textContent='Abhängen';bt.onclick=()=>{S.h[s][mkSel.i]=-1;mkMemo.t=-9;snd('klick');save();mkUpdate()};L.appendChild(bt)}
  else if(mkSel.i>=0){const p=document.createElement('p');p.className='mkHint';p.textContent='Wähle unten ein Werk für diesen Platz.';L.appendChild(p)}
  // Angebot zum Kauf
  if(S.au!=null&&S.au>=0&&!S.f.includes(S.au)){const id=S.au,o=document.createElement('div');o.className='mkOffer';const cv=document.createElement('canvas');mkCan(cv,id,46,58);o.appendChild(cv);
    const I=mkInfo(id),sp=document.createElement('span');sp.innerHTML=`<b>Angebot: ${I.n}</b><small>${I.k}, ${I.j}. ${I.w}.</small>`;o.appendChild(sp);
    const bt=document.createElement('button');bt.className='rmB pri';bt.textContent='Kaufen · '+fr(MK_PREIS[id]);bt.disabled=money<MK_PREIS[id];bt.onclick=()=>{mkBuy();mkUpdate()};o.appendChild(bt);L.appendChild(o)}
  // Wirkung
  const ef=document.createElement('div');ef.className='mkEf';const hung=mkHung(),pc=k=>Math.round(mkE(k)*100);
  const LB=[['lager',()=>`Lager fassen ${pc('lager')} % mehr`],['steuer',()=>`Steuern ${pc('steuer')} % höher`],['wachstum',()=>`Neue Häuser wachsen ${pc('wachstum')} % schneller`],['export',()=>`Exportboot zahlt ${pc('export')} % mehr`],
    ['ernte',()=>`Höfe ernten ${pc('ernte')} % mehr`],['park',()=>'Parks entstehen häufiger'],['parksteuer',()=>`Parks bringen ${pc('parksteuer')} % mehr Steuern`],['besuch',()=>'Besucher fahren zum Museum']];
  if(!hung.length)ef.innerHTML='<small>Noch nichts aufgehängt. Aufgehängte Werke wirken auf die Stadt.</small>';
  else{ef.insertAdjacentHTML('beforeend','<h4>Wirkung auf die Stadt</h4>');for(const[k,f]of LB)if(mkE(k)>0)ef.insertAdjacentHTML('beforeend',`<div>${f()}</div>`)}
  const fu=MK_S.filter(mkFull);if(fu.length)ef.insertAdjacentHTML('beforeend',`<small>${fu.length===1?'Ein Saal ist':'Säle sind'} voll behängt: je +2 % Wachstum (im Wert oben).</small>`);
  L.appendChild(ef);
  // Sammlung
  const col=document.createElement('div');col.className='mkCol';col.insertAdjacentHTML('beforeend',`<h4>Sammlung</h4>`);const row=document.createElement('div');row.className='mkRow';
  for(let id=0;id<12;id++){const got=S.f.includes(id),d=document.createElement('div');d.className='mkW'+(got?'':' no');
    if(got){const cv=document.createElement('canvas');mkCan(cv,id,46,58);d.appendChild(cv);const w=mkWhere(id);if(w)d.insertAdjacentHTML('beforeend','<i title="hängt">●</i>');d.title=`${mkInfo(id).n}, ${mkInfo(id).k} (${mkInfo(id).j}): ${mkInfo(id).w}`;
      d.onclick=()=>{let i=mkSel.i;if(i<0){const h=S.h[s];for(let k=0;k<n;k++)if(!(h[k]>=0&&S.f.includes(h[k]))){i=k;break}}
        if(i<0){snd('fehler');toast('Im Saal ist kein Platz frei. Wähle einen Platz zum Tauschen.');return}mkPut(s,i,id);mkSel.i=-1;mkUpdate()}}
    else{d.innerHTML='<div class="q">?</div>';d.title=mkHint(id);d.onclick=()=>{snd('klick');toast(mkHint(id))}}row.appendChild(d)}
  col.appendChild(row);L.appendChild(col)}
/* ---------- Bewegte Ebene + Nachtlicht + Besucher ---------- */
function mkLife(){
  const rect=()=>{const m=300;return[cam.x-m,cam.y-m,cam.x+innerWidth/cam.z+m,cam.y+innerHeight/cam.z+m]};
  const vis=(b,r)=>b.t==='MK'&&!b.dead&&(!b.cons||b.cons.up)&&b.x>r[0]&&b.x<r[2]&&b.y>r[1]&&b.y<r[3];
  const man=(g,x,y,dir,seed,age,pose,t,rot)=>{g.save();g.translate(x,y);g.rotate(dir);try{A.human(g,{seed,age,pose,t,a:dir+rot})}catch(e){}g.restore()};
  life.add({layer:'over',kind:'museum',t:0,step(dt){this.t+=dt*(ANIM.reduced?0:1)},
    draw(g){if(cam.z<.45)return;const r=rect();
      for(const b of blds){if(!vis(b,r))continue;const lv=b.lv||1,rot=(b.a||0)+Math.PI/2,t=this.t+(b.seed||0)*.37;g.save();g.translate(b.x,b.y);g.rotate(rot);
        try{A.museumDyn(g,lv,rot,t)}catch(e){}
        if(cam.z>=.8){const sd=b.seed||1,loop=(w,h,k)=>{const p=((t*.012*k+sd*.13)%1)*2*Math.PI;return[Math.cos(p)*w,Math.sin(p)*h,p+Math.PI/2]};
          if(lv===1){const[x,y,d]=loop(13,3,1);man(g,x,24+y,d>Math.PI?0:Math.PI,sd+1,'adult','walk',t,rot);man(g,x-3,24+y,d>Math.PI?0:Math.PI,sd+2,'senior','walk',t,rot)}
          if(lv===2){{const[x,y,d]=loop(28,5,1);man(g,x,26+y,Math.sin(d)>0?0:Math.PI,sd+3,'adult','walk',t,rot);man(g,x+3,26+y,Math.sin(d)>0?0:Math.PI,sd+4,'teen','walk',t,rot)}
            g.fillStyle='rgba(30,40,20,.24)';g.fillRect(-35.4,30.6,3.4,2.4);g.strokeStyle='#8a5a32';g.lineWidth=.5;g.beginPath();g.moveTo(-36,29);g.lineTo(-37.4,33.4);g.moveTo(-34.2,29);g.lineTo(-34.2,34);g.moveTo(-32.6,29);g.lineTo(-31.2,33.4);g.stroke();
            man(g,-34,36,-.4,sd+5,'senior','stand',t,rot)}
          if(lv===3){for(let k=0;k<5;k++){const x=-30+((t*3+k*6)%60),y=-52;man(g,x,y,0,sd+10+k,k<4?'kid':'adult','walk',t+k,rot)}
            {const[x,y,d]=loop(40,5,1);man(g,x,38+y,Math.sin(d)>0?0:Math.PI,sd+20,'adult','walk',t,rot);man(g,x+3,38+y,Math.sin(d)>0?0:Math.PI,sd+21,'senior','walk',t,rot)}}}
        g.restore()}}});
  life.add({layer:'light',kind:'museum-licht',t:0,step(){},
    draw(g){if(cam.z<.45||!A.DAY||A.DAY.lightsOn<.03)return;const r=rect();
      for(const b of blds){if(!vis(b,r))continue;const rot=(b.a||0)+Math.PI/2;g.save();g.translate(b.x,b.y);g.rotate(rot);g.globalAlpha=Math.min(1,A.DAY.lightsOn);try{A.museumLicht(g,b.lv||1,rot,0)}catch(e){}g.restore()}}})}
