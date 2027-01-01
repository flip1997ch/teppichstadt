/* ================= Bewohner mit Namen und Stadtchronik (Philipp 1.1.2027) =================
   Jedes Wohnhaus (t='R') bekommt eine Familie: G.fam[Haus-Id]={n:Nachname,a:[Erwachsene],k:[Kinder],pet,job,y:Jahr}.
   Die Chronik G.chr ist eine Liste {y:Jahr,s:Jahreszeit 0..3,k:Symbolart,t:Text,h:Haus-Id}, höchstens BW_MAX Einträge (älteste fallen weg).
   Von aussen: chronAdd(kind,text,houseId) – die Feste tragen sich damit ein. Anzeige: Meldungs-Fenster (#bm), Reiter Chronik/Familien; Haus-Tipp in tipText. */
const BW_MAX=150,BW_NAMEN=['Keller','Meier','Brunner','Baumann','Widmer','Huber','Steiner','Frei','Gerber','Fischer','Weber','Zimmermann','Moser','Schmid','Schneider','Graf','Roth','Suter','Hofer','Bühler','Lüthi','Egli','Vogel','Berger','Amstutz','Kunz','Ammann','Wyss','Studer','Marti','Wenger','Bachmann','Gasser','Locher','Rutz'],
  BW_M=['Hans','Peter','Urs','Markus','Thomas','Daniel','Beat','Ruedi','Felix','Jonas','Fritz','Martin','Andreas','Walter','Stefan'],
  BW_F=['Anna','Maria','Ursula','Heidi','Eva','Rosa','Nora','Greta','Elsa','Barbara','Monika','Verena','Sabine','Margrit','Claudia'],
  BW_K=['Lena','Noah','Luca','Mia','Elias','Lea','Tim','Sofia','Jan','Nina','Finn','Lara','Leon','Emma','Ben'],
  BW_H=['Bello','Rex','Struppi','Luna','Max','Bruno','Wolke'],BW_KZ=['Minka','Mohrli','Felix','Schnurri','Tiger','Pünktli'],
  BW_JM=['Fischer','Lehrer','Schreiner','Gärtner','Briefträger','Tierarzt','Musiker','Imker','Mechaniker','Koch','Maler','Bäcker'],BW_JF=['Fischerin','Lehrerin','Schreinerin','Gärtnerin','Briefträgerin','Tierärztin','Musikerin','Imkerin','Mechanikerin','Köchin','Malerin','Bäckerin'],
  BW_S=['Frühling','Sommer','Herbst','Winter'],BW_ART={R:['ins Einfamilienhaus','ins Doppelhaus','in den Wohnblock','ins Stadthaus']},
  bwPick=a=>a[Math.random()*a.length|0],bwYear=()=>Math.floor((Date.now()-(G.cb||Date.now()))/3.6e6)+1;
let bwT=0,bwEvT=0;
function bwInit(){if(G.cb)return;G.cb=Date.now();G.fam={};G.chr=[];G.chMs=(G.ms||[]).slice();G.chPop=0;G.bwBase=1}
function chronAdd(kind,text,h){bwInit();G.chr.push({y:bwYear(),s:SEASON.get().idx,k:kind||'info',t:text,h:h||0});while(G.chr.length>BW_MAX)G.chr.shift()}
function bwNew(b){const n=bwPick(BW_NAMEN),a=[bwPick(BW_M),bwPick(BW_F)],k=[],r=Math.random();if(r<.5)k.push(bwPick(BW_K));if(r<.2)k.push(bwPick(BW_K));
  const f={n,a,k,y:bwYear()};if(Math.random()<.35){f.pet=Math.random()<.5?bwPick(BW_H):bwPick(BW_KZ);f.pt=BW_H.includes(f.pet)?'Hund':'Katze'}return f}
function bwHouseName(b){return(BW_ART.R[Math.min(b.lv||1,4)-1]||'ins Haus')}
/* Zufallsereignisse: Text und Wirkung auf die Familie (nur Stimmung, keine Spielwirkung) */
function bwEvent(f,b){const s=SEASON.get().idx,ai=Math.random()<.5?0:1,ad=f.a[ai],k=f.k.length?bwPick(f.k):null,E=[];
  if(f.k.length<3)E.push(()=>{const nm=bwPick(BW_K);f.k.push(nm);return['people',`Bei Familie ${f.n} ist ein Baby angekommen: ${nm}.`]});
  if(f.k.length&&!f.w&&bwYear()-f.y>=1)E.push(()=>{f.w=1;return['people',`Hochzeit: ${f.k[0]} ${f.n} feiert ${s===1?'im Garten':'mit den Nachbarn'}.`]});
  E.push(()=>['info',`${ad} ${f.n} feiert Geburtstag. Die Nachbarn bringen Kuchen.`]);
  E.push(()=>['info',`${ad} ${f.n} arbeitet jetzt als ${bwPick(ai?BW_JF:BW_JM)}.`]);
  if(!f.pet)E.push(()=>{f.pet=Math.random()<.5?bwPick(BW_H):bwPick(BW_KZ);f.pt=BW_H.includes(f.pet)?'Hund':'Katze';return['people',`Familie ${f.n} hat ${f.pt==='Hund'?'einen Hund':'eine Katze'} aufgenommen: ${f.pet}.`]});
  if(k)E.push(()=>['info',`${k} ${f.n} hat am Wasser den ersten Fisch gefangen.`]);
  if(farms().some(h=>hofHas(h,'hofladen')))E.push(()=>['food',`Familie ${f.n} lobt den Hofladen: Das Brot und die Eier sind frisch.`]);
  if(s===0)E.push(()=>['info',`Familie ${f.n} pflanzt Blumen vor dem Haus.`]);
  if(s===1)E.push(()=>['info',`Familie ${f.n} grilliert am Abend im Garten.`],()=>['info',`${k||ad} ${f.n} geht im Fluss baden.`]);
  if(s===2)E.push(()=>['info',`Familie ${f.n} schnitzt Kürbisse vor der Haustür.`]);
  if(s===3&&k)E.push(()=>['info',`${k} ${f.n} baut einen Schneemann vor dem Haus.`]);
  if(s===3)E.push(()=>['info',`Familie ${f.n} backt Weihnachtsguetzli.`]);
  return bwPick(E)()}
/* Aufruf aus develop() alle 3 s */
function bwTick(pop){bwInit();const quiet0=typeof quiet!=='undefined'&&quiet,houses=blds.filter(b=>b.t==='R'&&!b.cons&&!b.dead),ids=new Set(houses.map(b=>b.id));
  for(const id in G.fam)if(!ids.has(+id))delete G.fam[id];
  let fresh=0;for(const b of houses)if(!G.fam[b.id]){const f=G.fam[b.id]=bwNew(b);
    if(G.bwBase){continue}  // erster Lauf (alter Spielstand): stille Zuteilung
    if(!quiet0&&fresh<1&&now-bwT>12){fresh++;bwT=now;chronAdd('people',`Familie ${f.n} zieht ${bwHouseName(b)}.`,b.id)}}
  if(G.bwBase)for(const t of[50,100,200,300,500,750,1000,1500,2000,3000])if(pop>=t)G.chPop=t;
  G.bwBase=0;if(quiet0)return;
  const mn=G.name||'Die Stadt';for(const t of[50,100,200,300,500,750,1000,1500,2000,3000])if(pop>=t&&G.chPop<t){G.chPop=t;chronAdd('people',`${mn} hat ${t} Einwohner erreicht.`)}
  for(const id of G.ms||[])if(!G.chMs.includes(id)){G.chMs.push(id);const m=MSD[id];if(m&&m.name)chronAdd('info',`${m.name} wurde gebaut.`)}
  if(now-bwEvT>150&&houses.length>2&&Math.random()<.12){bwEvT=now;const b=bwPick(houses.filter(o=>G.fam[o.id])),f=b&&G.fam[b.id];if(f){const e=bwEvent(f,b);chronAdd(e[0],e[1],b.id)}}}
/* Anzeige im Meldungs-Fenster */
function bwRender(box,tab){
  if(tab==='c'){const L=G.chr||[];if(!L.length){box.innerHTML='<div class="bmE">Noch keine Geschichten. Die Stadt erzählt sie mit der Zeit.</div>';return}
    let last='';for(let i=L.length-1;i>=0;i--){const e=L[i],h=BW_S[e.s]+' · Jahr '+e.y;if(h!==last){last=h;const d=document.createElement('div');d.className='bmY';d.textContent=h;box.appendChild(d)}
      box.appendChild(bmRow(e.k,e.t,'',e.h?byId(e.h):null))}}
  else{const H=blds.filter(b=>G.fam&&G.fam[b.id]);if(!H.length){box.innerHTML='<div class="bmE">Noch keine Familien.</div>';return}
    for(const b of H){const f=G.fam[b.id];box.appendChild(bmRow('people','Familie '+f.n,f.a.join(' und ')+(f.k.length?' · Kinder '+f.k.join(', '):'')+(f.pet?' · '+f.pt+' '+f.pet:'')+'',b))}}}
/* Kurztext fürs Haus (tipText) */
function bwTip(b){const f=G.fam&&G.fam[b.id];if(!f)return'';return`<br>Familie ${f.n}: ${f.a.join(' und ')}`+(f.k.length?`, Kinder ${f.k.join(' und ')}`:'')+(f.pet?`, ${f.pt} ${f.pet}`:'')}

/* Familien-Karte: Klick oder Antippen eines Wohnhauses (aus tInfo in 19-touch.js); Fenster #fk */
const fkEl=$('fk');
function closeFam(){fkEl.style.display='none'}
function openFam(b,x,y){const f=G.fam&&G.fam[b.id];if(!f)return false;
  $('fkT').textContent='Familie '+f.n;
  $('fkB').innerHTML='<b>'+f.a.join(' und ')+'</b>'+(f.k.length?'<br>Kinder: '+f.k.join(', '):'')+(f.pet?'<br>'+f.pt+' '+f.pet:'')+'<br><small>Wohnt im '+(TYPEN.R[Math.min(b.lv||1,4)-1]||'Haus')+' · seit Jahr '+f.y+' · '+popOf(b)+' Einwohner im Haus</small>';
  let last=null;for(let i=(G.chr||[]).length-1;i>=0;i--)if(G.chr[i].h===b.id){last=G.chr[i];break}
  $('fkS').textContent=last?'«'+last.t+'»':'';
  fkEl.style.display='block';const w=fkEl.offsetWidth,h=fkEl.offsetHeight;
  fkEl.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px';fkEl.style.top=Math.max(8,Math.min(innerHeight-h-8,y-h-24))+'px';
  tip.style.display='none';return true}
$('fkX').onclick=closeFam;
$('fkC').onclick=()=>{closeFam();bmEl.style.display='block';bmTab='c';bmRender()};
