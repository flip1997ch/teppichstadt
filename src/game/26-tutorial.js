/* ================= Tutorial (Schritt für Schritt, jederzeit überspringbar) =================
   Karte unten rechts. Schritte schalten selbst weiter, sobald das Ziel erreicht ist; Infoschritte mit «Weiter».
   Fortschritt in G.tut (Schrittnummer, -1 = fertig). Wurde das Tutorial einmal beendet oder übersprungen,
   startet es nie wieder von selbst (localStorage teppichstadt-tut), nur über Hilfe -> «Tutorial starten». */
var TUT_KEY='teppichstadt-tut',tutEl=$('tut');
var TUT=[
  {t:'Willkommen in Teppichstadt',x:()=>`Das ist dein Bauernhof. Dein Feld liefert Ware, und ein Boot an der Anlegestelle kauft sie dir ab. Dafür brauchst du einen Weg: Öffne unten den <b>Bauknopf</b>, wähle <b>Feldweg</b> und zieh ${MOB?'mit dem Finger':'mit gedrückter Maus'} ihn vom Hof zum Fluss.`,hi:'#bau',ok:(p,lf)=>lf>=1||G.firstDel},
  {t:'Wege verbessern',x:()=>`Du kannst jeden Weg <b>ausbauen</b>. ${MOB?'Ein Tipp':'Ein Klick'} auf eine Strasse öffnet ein Menü: Ausbauen, Rückbauen, <b>Begradigen</b> (mit Regler und Vorschau) und Löschen. Bessere Strassen tragen mehr Verkehr. ${MOB?'':'Mit Rechtsklick wählst du ein Werkzeug wieder ab.'}`,weiter:1,skip:(p,lf)=>lf>=3||!!G.civic},
  {t:'Der Traktor',x:()=>MOB?'Ist die Ernte bereit, zeigt der Hof ein rundes Abzeichen. <b>Tippen</b> schickt den Traktor los, sonst fährt er nach einer Weile von selbst. <b>Hof gedrückt halten</b> öffnet das Hof-Menü. Dort kaufst du den nächsten Ausbau (Silo, Scheune, Kuhstall …).':'Ist die Ernte bereit, zeigt der Hof ein rundes Abzeichen. Ein <b>Linksklick</b> auf den Hof schickt den Traktor los, sonst fährt er nach einer Weile von selbst. Ein <b>Rechtsklick</b> öffnet das Hof-Menü. Dort kaufst du den nächsten Ausbau (Silo, Scheune, Kuhstall …).',weiter:1,skip:(p,lf)=>lf>=3||!!G.civic},
  {t:'Höfe ausbauen',x:()=>`Jeder Hof lässt sich <b>ausbauen</b>: Silo, Scheune, Maschinenhalle, Kuhstall, Hofladen, Gewächshaus und Windrad. Jeder Ausbau macht den Hof ergiebiger, und Kühe gibt es erst mit dem Kuhstall. Gekauft wird im <b>Hof-Menü</b> (${MOB?'Hof gedrückt halten':'Rechtsklick auf den Hof'}). Es zeigt dir immer den nächsten Ausbau. Ab dem 3. Ausbau fährt der Traktor viel schneller von selbst los.`,weiter:1,skip:(p,lf)=>lf>=3||!!G.civic},
  {t:'Mehr Höfe kaufen',x:()=>'Neue Höfe kaufst du mit <b>«Hof kaufen»</b> im <b>Bauknopf</b> unten. Du wählst den Platz selbst. Ein Hof versorgt etwa 100 Einwohner, Ausbauten mehr. Verbinde jeden neuen Hof mit einem Weg. Sind <b>3 Höfe verbunden</b>, entsteht das Gemeindehaus.',hi:'#bau',ok:(p,lf)=>lf>=3||!!G.civic},
  {t:'Gemeindehaus und Steuern',x:()=>`Das Gemeindehaus kommt <b>zuerst</b>. Verbinde die Baustelle mit einer Strasse, damit Bretter geliefert werden. Ist es fertig, sammelst du ${MOB?'mit einem Tipp':'mit einem Klick'} die <b>Steuern</b> ein. Geld kommt aus den Steuern pro Einwohner und aus dem Export am Hafen. Ohne Einwohner gibt es keine Steuern.`,weiter:1},
  {t:'Dorfmarkt kaufen',x:()=>`Jetzt kannst du den <b>Dorfmarkt kaufen</b>: Die Schaltfläche steht unter dem Ziel oben links. Danach brauchen Häuser Nahrung von deinen Höfen. Der Markt verteilt sie.`,hi:'#mkBuy',ok:()=>!!(G.market||G.mBuy)},
  {t:'Häuser und Einwohner',x:()=>'Sobald der Markt steht, wächst dein Dorf von selbst. Häuser entstehen <b>an Strassen, die mit dem Markt verbunden sind</b>, im Umkreis um den Markt. Je näher am Markt, desto eher. Jedes neue Haus braucht <b>Nahrung</b> von deinen Höfen und <b>Bretter</b> für die Baustelle. Ist ein Haus fertig, ziehen Einwohner ein. Der Umkreis wächst mit dem Gemeindehaus und den Einwohnern. Fehlt Nahrung oder Holz, wartet das Wachstum.',weiter:1},
  {t:'Baumaterial und Holzfäller',x:()=>'Zum Bauen brauchst du <b>Bretter</b>. Am Anfang kommen sie von der Anlegestelle. Bei 20 Einwohnern entsteht am Waldrand ein <b>Holzfäller</b>. Verbinde ihn mit einem Weg an dein Wegnetz. Dann beliefert er die Baustellen mit Brettern. Mit einer Sägewerk liefert er mehr.',weiter:1},
  {t:'Export am Hafen',x:()=>`Was deine Höfe über den Bedarf hinaus liefern, lagert an der Anlegestelle. Etwa alle 2 Minuten kommt ein Boot und kauft den <b>Überschuss</b>. Im ${MOB?'Hof-Menü (Hof gedrückt halten)':'Hof-Menü (Rechtsklick auf den Hof)'} stellst du mit dem Regler ein, ab welchem Lager verkauft wird.`,weiter:1},
  {t:'Verschieben und Pause',x:()=>`Markt, Gemeindehaus, Kirche, Schule, Höfe und der Hafen lassen sich <b>kostenlos verschieben</b>: ${MOB?'Finger auf das Gebäude halten':'Gebäude mit der Maus halten'}, bis sich der Ring füllt, dann zum neuen Platz am Weg ziehen und loslassen. Das <b>Menü</b> (${MOB?'Knopf oben rechts':'Knopf oben rechts oder Esc'}) hält das Spiel an und bietet Ton, Verkehrsansicht und Hilfe.`,hi:'#mn',weiter:1,fertig:1}];
let tutHi=null,tutHeld=false;
function tutDone(){try{localStorage.setItem(TUT_KEY,'1')}catch(_){}G.tut=-1;tutShow(false);try{save()}catch(_){}}
function tutStart(){G.tut=0;tutShow(true)}
function tutShow(on){if(!on&&tutHeld){paused=false;tutHeld=false}tutEl.classList.toggle('on',on);if(tutHi){tutHi.classList.remove('tutHi');tutHi=null}if(!on)return;tutRender()}
function tutRender(){const s=TUT[G.tut];if(!s)return;
  tutEl.classList.toggle('mid',!!s.weiter);if(s.weiter&&!paused){paused=true;tutHeld=true}else if(!s.weiter&&tutHeld){paused=false;tutHeld=false}$('tutN').textContent=`Schritt ${G.tut+1} von ${TUT.length}`;$('tutT').textContent=s.t;$('tutX').innerHTML=s.x();
  $('tutNext').hidden=!s.weiter;$('tutNext').textContent=s.fertig?'Fertig':'Weiter';
  if(tutHi){tutHi.classList.remove('tutHi');tutHi=null}if(s.hi){tutHi=document.querySelector(s.hi);if(tutHi)tutHi.classList.add('tutHi')}}
function tutStep(n){G.tut=n;if(n>=TUT.length){tutDone();return}tutRender();snd('klick')}
/* Einmaliger Hinweis, wenn das Sägewerk fertig ist (G.hintSA: 1 = wartet, 2 = gezeigt). Erscheint auch nach dem Tutorial, nie über anderen Fenstern. */
var tutInfoOn=false;
function tutInfoShow(){tutInfoOn=true;G.hintSA=2;paused=true;tutHeld=true;tutEl.classList.add('on','mid');
  $('tutN').textContent='Neu im Dorf';$('tutT').textContent='Das Sägewerk';
  $('tutX').innerHTML='Die Holzfäller liefern ihre Stämme jetzt hierher. Das Sägewerk sägt daraus <b>mehr Bretter</b> und fährt sie zum Markt. Es lässt sich <b>ausbauen</b>: '+(MOB?'Gebäude gedrückt halten':'Rechtsklick auf das Sägewerk')+' öffnet das Menü mit den Ausbauten (Gatter, Schuppen, Lkw …). Auch die Holzfäller haben Ausbauten.';
  $('tutSkip').hidden=true;$('tutNext').hidden=false;$('tutNext').textContent='Verstanden';snd('klick')}
function tutInfoEnd(){tutInfoOn=false;tutEl.classList.remove('on','mid');$('tutSkip').hidden=false;if(tutHeld){paused=false;tutHeld=false}try{save()}catch(_){}}
function tutInfoFrei(){if(document.body.classList.contains('menu')||$('start').classList.contains('on')||$('load')?.classList.contains('on'))return false;
  return !['aw','menu','help','dlg','rm','hm','vm','bm'].some(i=>{const e=$(i);return e&&getComputedStyle(e).display!=='none'&&e.offsetParent!==null})}
function tutUI(pop,lf){
  if(!TUT||!tutEl)return;
  if(tutInfoOn)return;
  if(G.hintSA===1&&G.tut<0&&tutInfoFrei()){tutInfoShow();return}
  if(G.tut===undefined){let seen=0;try{seen=+localStorage.getItem(TUT_KEY)||0}catch(_){}
    if(seen||G.firstDel||pop>0){G.tut=-1;return}G.tut=0}
  if(G.tut<0){if(tutEl.classList.contains('on'))tutShow(false);return}
  if(document.body.classList.contains('menu'))return;
  if(!tutEl.classList.contains('on'))tutShow(true);
  let s=TUT[G.tut];
  while(s&&(s.skip&&s.skip(pop,lf)||s.ok&&s.ok(pop,lf))){const n=G.tut+1;if(n>=TUT.length){tutDone();return}G.tut=n;s=TUT[n];tutRender();if(!(s.skip&&s.skip(pop,lf)||s.ok&&s.ok(pop,lf)))snd('klick')}}
$('tutNext').onclick=()=>{if(tutInfoOn){tutInfoEnd();return}tutStep(G.tut+1)};
$('tutSkip').onclick=tutDone;
$('tutHelp').onclick=()=>{$('help').style.display='none';tutStart()};
