/* ================= Feste im Jahreslauf (Philipp 1.1.2027, Entwurf v4: /mnt/project-files/feste/) =================
   Weihnachtsmarkt (Winter), Erntedank (Herbst), Sommerfest (Sommer). Rein Stimmung, keine Wirkung auf Steuern oder Wachstum.
   Ab FE_POP Einwohnern, in einem Fenster der Jahreszeit (t zwischen a und b, ca. 6 Min bei 1 h/Jahr). Das Fest belegt eine Fläche FE_R (104x84, ungedreht)
   an einer Strasse im Ortskern: Weihnachtsmarkt und Erntedank nahe Markt bzw. Hof, Sommerfest nahe Park. Ohne freien Platz fällt es aus.
   Bäume auf der Fläche verschwinden wie bei Gebäuden (clearTrees). Die Fläche ist für andere Bauten gesperrt (feHit); baut der Spieler trotzdem (Strasse), bricht das Fest ab (erst im nächsten Jahr wieder). Nicht gespeichert, ausser G.feC (Jahr+Jahreszeit, damit nach Neuladen
   keine zweite Meldung kommt). Grafik: src/art/14f-feste.js (ART.fest: ruhiges Bild einmal gebacken, bewegte Teile und Nachtlicht je Bild). */
const FE_POP=100,FE_R=[104,84];
const FE_D={
  3:{k:'winter',n:'Weihnachtsmarkt',a:.3,b:.7,msg:'Der Weihnachtsmarkt öffnet: Buden, Tannenbaum und eine kleine Eisbahn.',chr:'Der Weihnachtsmarkt hat geöffnet. Der Nikolaus war auch da.'},
  2:{k:'herbst',n:'Erntedank',a:.3,b:.7,msg:'Erntedank: Kürbisse, lange Tafel und Drachen am Himmel.',chr:'Die Stadt feiert Erntedank mit einer langen Tafel.'},
  1:{k:'sommer',n:'Sommerfest',a:.3,b:.7,msg:'Sommerfest: Bühne, Lampions und Eiswagen.',chr:'Sommerfest mit Musik, Lampions und Eiswagen.'}};
let feS=null,feTry=-1e9,feDone='',feChk=0;
const feKey=i=>i+':'+Math.floor(Date.now()/3.6e6);
let feBusy=false;
const feFits=(x,y)=>{feBusy=true;try{return spFits({x,y,w:FE_R[0]+10,d:FE_R[1]+10,rot:0})}finally{feBusy=false}};
/* Während ein Fest läuft, bleibt seine Fläche für alle anderen Bauplätze gesperrt (fitsBox in 07-entwicklung.js fragt das ab) */
function feHit(Bx){if(!feS||feBusy)return false;const R=hyp(Bx.w,Bx.d)/2*.85;return Math.abs(Bx.x-feS.x)<R+FE_R[0]/2&&Math.abs(Bx.y-feS.y)<R+FE_R[1]/2}
function feSpot(idx){const mkt=byId(G.market),HE=hubEdges();if(!mkt||!HE.length)return null;let ref=[mkt.x,mkt.y],lim=420;
  if(idx===2){const f=blds.filter(b=>b.t==='F'&&!b.cons&&b.fu>=2);if(f.length){const h=f[ri(f.length)];ref=[h.x,h.y];lim=320}}
  if(idx===1){const p=blds.filter(b=>PK_T.includes(b.t)&&!b.cons);if(p.length){const h=p[ri(p.length)];ref=[h.x,h.y];lim=320}}
  let best=null;
  for(let k=0;k<240;k++){const e=HE[ri(HE.length)];if(e.len<30)continue;const s=rnd(10,e.len-10),side=Math.random()<.5?1:-1,[x,y]=lot(e,s,side,74,4),dd=hyp(x-ref[0],y-ref[1]);
    if(dd>lim||dd<55||!feFits(x,y))continue;if(!best||dd<best.dd)best={x,y,dd}}
  return best}
function feEnd(mark){if(mark&&feS)feDone=feKey(feS.idx);feS=null}
function feStart(idx){const F=FE_D[idx],L=feSpot(idx);if(!L)return false;
  clearTrees(L.x,L.y,60);feS={idx,k:F.k,x:L.x,y:L.y,cv:A.fest.bake(F.k,idx),t0:now};const key=feKey(idx);
  if(G.feC!==key){G.feC=key;toast(F.msg,{x:L.x,y:L.y});if(typeof chronAdd==='function')chronAdd('fest',F.chr,0)}
  return true}
/* Einblenden/Ausblenden am Rand des Fensters (je ca. 35 s) */
function feFade(s){const F=FE_D[s.idx];return F?clamp(Math.min((s.t-F.a)/.04,(F.b-s.t)/.04),0,1):0}
function feUpdate(dt){const s=SEASON.get(),F=FE_D[s.idx],on=F&&s.t>=F.a&&s.t<F.b&&popTotal()>=FE_POP&&!(G.tut>=0);
  if(feS&&(!on||feS.idx!==s.idx)){feEnd(!on&&F&&s.t>=F.b);return}
  if(!feS&&on&&feDone!==feKey(s.idx)&&now-feTry>20){feTry=now;feStart(s.idx);return}
  if(feS&&now-feChk>5){feChk=now;if(!feFits(feS.x,feS.y)){toast(FE_D[feS.idx].n+' muss ausfallen: Auf dem Festplatz wurde gebaut.');feEnd(true)}}}
function feLife(){
  const vis=()=>feS&&cam.x-80<feS.x&&feS.x<cam.x+innerWidth/cam.z+80&&cam.y-80<feS.y&&feS.y<cam.y+innerHeight/cam.z+80;
  life.add({layer:'ground',kind:'fest',t:0,
    step(dt){this.t+=dt*(ANIM.reduced?0:1);try{feUpdate(dt)}catch(e){feS=null}},
    draw(g){if(!vis()||cam.z<.3)return;const f=feFade(SEASON.get()),cv=feS.cv,S=A.fest.S,M=A.fest.M;g.save();g.translate(feS.x,feS.y);g.globalAlpha=f;const sc=.94+.06*f;g.scale(sc,sc);
      g.drawImage(cv,-A.fest.size[0]/2-M,-A.fest.size[1]/2-M,cv.width/S,cv.height/S);if(cam.z>=.5)A.fest.dyn(g,feS.k,this.t);g.restore()}});
  life.add({layer:'light',kind:'fest-licht',t:0,step(){},
    draw(g){if(!vis()||cam.z<.3||!A.DAY||A.DAY.lightsOn<.03)return;g.save();g.translate(feS.x,feS.y);A.fest.light(g,feS.k,A.DAY.lightsOn*feFade(SEASON.get()));g.restore()}})}
