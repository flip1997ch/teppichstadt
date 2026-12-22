/* ART – Zeichenbibliothek Spielwelt, Stil A "Filzteppich" (plastische Dächer)
 * Reiner Canvas-2D-Code, keine Bilder. Alle Masse in Weltpixeln.
 * Licht kommt fix von oben links. Wer ein Objekt dreht, gibt den Drehwinkel a mit,
 * damit Dachlicht und Schatten in der Welt richtig liegen.
 *
 *  ART.PAL                         Farben
 *  ART.ROAD[1..4]                  Vorgaben für Wege-Strokes {w,edge,ew,body,lines[],lanes}; 4 = Autobahn 46 px, lanes [8,16.5] je Richtung, Mittelleitplanke
 *  ART.gantry(g,x,y,an,lv=4,{a,exit}) Schilderbrücke über der Autobahn. Überführung: zweiter strokeRoads-Aufruf NACH der unteren Strasse mit {lv,pts,bridge:true}
 *  ART.vehicle boat 26x14 / freighter 64x16 ({load,cargo:'food'|'wood'|'stone'|'goods'|'crate',col,flag,t,wake:false = liegt still})
 *  ART.vehicle tow 18x8 Abschleppwagen ({carry:farbe} hängt Auto an, gelbe Rundumleuchte), bike 6x2.4 Velo mit Fahrer:in ({col,helmet,frame,basket,t})
 *  ART.vehicle police 13x7.2 / ambulance 17x8.2 / fire 21x8.4 ({kind:'ladder',boom,reach} Drehleiter), Blaulicht blinkt mit o.t, aus mit {siren:false}
 *  ART.strokeRoads(g,segs)         optional: alle Wege schichtweise, seg={lv,pts:[[x,y],..],bridge?}
 *  ART.zebra(g,x,y,a,lv)           Zebrastreifen quer zur Fahrtrichtung a
 *  ART.strokeRails(g,segs)         Schienen, seg={pts}
 *  ART.crossing(g,x,y,a,lv)        Bahnübergang, a = Richtung der Schiene
 *  ART.ground(g,w,h,seed)          Wiese mit Filzstruktur
 *  ART.river(g,pts,breite)         Fluss als Polylinie
 *  ART.pond(g,poly)                Teich als Polygon
 *  ART.field(g,poly,frucht,seed,a) Acker, frucht 0 Weizen,1 Raps,2 Mais,3 Kartoffel; a = Furchenrichtung
 *  ART.fieldRect(g,x,y,w,h,a,frucht,seed) Acker als gedrehtes Rechteck (Mitte x,y)
 *  ART.human(g,{seed,age,look,pose,t,aid,a,season}) Mensch von oben, Blick +x; ART.humanLook(seed,age), ART.HUMAN[age] {s,speed,stride}
 *  ART.tree(g,r,seed,a,{kind})     Baum um Ursprung: Laubbaum/Nadelbaum/Obstbaum/Birke nach seed, alle Jahreszeiten
 *  ART.building(g,typ,stufe,seed,a) um Ursprung, Front (Strassenseite) Richtung -y
 *    typ R/C/I (Stufe 1-3), F (1-2), D, M, S, K Kirche, E Schule, A Rathaus. Der seed wählt Form, Grösse und Farbe.
 *    Kleinstadt: R4 Stadthäuser mit Hinterhof, B1-3 Büro bis Hochhaus, P1 Parkhaus, T1 Tankstelle, G1 Park.
 *    Läden: BA Bäckerei, ME Metzgerei, HL Hofladen, UH umgebauter Hof (Scheune wird Laden/Hofmarkt). Stufe egal (1).
 *    Ressourcen: HF Holzfäller, SA Sägerei (2), HZ Holzlager, MU Mühle (Flügel separat: ART.millBlades(g,t) am Ursprung), SB Steinbruch, WK Warenwerkstatt.
 *  ART.forest(g,poly,seed,cut) ART.pasture(g,poly) ART.construction(g,w,h,progress,t,a,{seed,poly,lite}) Baustelle über Gebäudefläche
 *  ART.icon(g,kind,s) kind food|wood|stone|goods|money|people, ART.RES Farben, ART.need(g,kind,t,{progress 0..1}) Mangel-Abzeichen über Gebäude, ART.icon(g,kind,s,col,{flat,rich}) ab 14 px detailreich
 *  vehicle o.cargo: hay|grain|logs|planks|cattle|stone|goods (tractor, truck, wagon)
 *    Bahn: S1 Haltestelle (2), S2 Dorfbahnhof, S3 Stadtbahnhof 62x44, S4 Hauptbahnhof 84x60, GB Güterbahnhof 72x36. Gleise liegen hinter dem Gebäude (+y).
 *    Flug: AT1 Flugplatz-Klubhaus, AT2 Regionalterminal, AT3 Grossterminal 96x48 (Fluggastbrücken +y), AW Tower, AH Hangar (2), AF Tanklager.
 *    Flughafen v2: AT3 Terminal 160x170 (Vorfahrt vorne, Halle, Pier mit 6 Gates nach +y), AH Hangar (1: 34x30 Kleinflugzeug, 2: 68x62 für Jets), AF Tanklager 62x46, HP Helikopter-Landeplatz 32x32
 *  ART.fence(g,pts,closed) ART.helipad(g,R) ART.parking(g,x,y,w,h,{seed,fill,trees,gate}) ART.garage(g,x,y,w,h,a,{h}) Parkhaus
 *  vehicle tug {carts:n} Gepäckschlepper mit Wagen, fueltruck, pushback, followme; ART.bagCart(g,o) einzeln (hitch bagcart)
 *  ART.heli(g,{model:rescue|police|news|small|cargo,alt,a,t}) = ART.plane(g,'heli',o)
 *  ART.runway(g,len,w,{grass,num,num2}) Piste um Ursprung entlang x, ART.taxiway(g,pts,w), ART.apron(g,x,y,w,h,stands)
 *  ART.plane(g,small|prop|jet|jumbo|heli,{col,alt 0..1,a,t}) Nase +x; alt hebt Schatten ab
 *    Spezial: RR Kirmes mit Riesenrad 46x44, ST Stadion 92x70, LT Leuchtturm 20x20, SL Schloss mit Wassergraben 84x74, ZO Zoo 80x60, WT Wasserturm 22x22.
 *    Dynamisch: ART.fairWheel(g,t,a,R) ART.carousel(g,t,a,R) ART.beam(g,t,len) (Leuchtturm-Lichtkegel, nachts)
 *  ART.animal(g,kind,{a,t,seed,col,alt}) kind sheep|horse|pig|dog|cat|chicken|deer|duck|bird|giraffe|elephant|penguin|lion
 *  ART.roundabout(g,x,y,lv,R) ART.trafficLight(g,0 rot|1 gelb|2 grün,a) ART.stopLine(g,x,y,a,lv) ART.busStop(g,a)
 *  ART.building(...,a,fam)        fam 0-4 = Farbfamilie des Quartiers (ART.FAM), leer = frei gemischt
 *  ART.lots(g,[{x,y,w,h,a,kind,seed}]) Parzellen-Boden unter Gebäuden (kind 'town'|'village'), vor den Gebäuden zeichnen
 *  ART.sidewalks(g,segs)           Trottoirs unter Strassen (vor strokeRoads zeichnen)
 *  ART.building(g,typ,stufe,seed,a,fam,{dyn:false}) ohne drehende Teile; ART.DYN listet sie je Typ+Stufe (z.B. RR1)
 *  Markt M1 Dorfmarkt 72x60, M2 Marktplatz mit Brunnen 100x84, M3 Stadtplatz mit Markthalle und Arkaden 132x108
 *  ART.block(g,breite,tiefe,stufe,seed,a,fam) Stadtblock um Ursprung, Front -y: 1 Blockrand (Hof ab Tiefe 40), 2 Turm auf Sockel. Breite 60-140, Tiefe 30-46
 *  ART.blockPoly(g,poly,{lv 1..3,seed,fam,cham 0..1,tower:kante}) Blockrand auf beliebigem Polygon (Weltkoordinaten, Gehweg schon abgezogen, 4-8 Ecken), Randbebauung bündig mit Läden/Markisen, Hof mit Brunnen/Spielplatz/Garten, Ecken eckig oder abgeschrägt
 *  ART.blockPolyFit(poly,lv) -> {ok,fehlt,area,inner}; ART.blockPolyWindows(g,poly,o+{time}) Nachtfenster; ART.blockPolyInfo(poly,o) -> {yard,center,radius,kind,benches,trees,towerRect} für ANIM
 *  Bahn v2: ART.strokeRails(g,segs,{poles,bank,a}) seg={pts,bridge}; Brückensegmente werden als Fachwerkbrücke gezeichnet. ART.railBridge(g,pts,a), ART.railSignal(g,x,y,an,0 rot|1 gelb|2 grün,a)
 *  ART.crossing(g,x,y,a,lv,{closed 0..1,t}) a = Richtung der Schiene; ART.underpass(g,x,y,a,lv,{ramp}) a = Richtung der Schiene, Strasse taucht darunter durch
 *  Hafen H1 Anlegestelle 30x44, H2 Steg+Lagerhaus 56x54, H3 Hafen mit Kaimauer+Kranen 96x70 (Land -y, Ufer y≈0, Wasser +y); vehicle freighter {load 0..10}; wagon cargo tank|container|logs|planks
 *  Höfe v2: F1 9 Formen (Vierkanthof, Streckhof, Winkelhof, Obsthof, Weinbauer, Gemüsehof, Pferdehof, Milchhof, Hühner/Schafe) 46-64 breit; F2 3 Formen (Gutshof, Grossbetrieb, Gestüt) 76-80 breit
 *  ART.field Kulturen 0 Weizen,1 Raps,2 Mais,3 Kartoffel,4 Sonnenblumen,5 Gemüse,6 Reben,7 Obstwiese,8 Heuwiese,9 Kürbis,10 Lavendel; ART.fieldShape(rect|trap|L|wedge|strip|round,w,h,seed) -> Punkte um 0
 *  ART.animal: cow, goat, sheep, horse({saddle}), pig, dog, cat, chicken, goose, rabbit, deer, duck, bird, giraffe, elephant, penguin, lion; o.walk bewegt Beine mit o.t
 *  Jahreszeiten: ART.setSeason(t) 0 Frühling,1 Sommer,2 Herbst,3 Winter (Kommazahlen = Übergang, letzte 25 % jeder Jahreszeit blenden über). Danach statische Ebenen neu zeichnen. ART.SEASON {bloom,sum,fall,snow}
 *    Deko: ART.pumpkin(g,x,y,s,a), ART.snowman(g,a,{scarf}), ART.xmasTree(g,a,t), ART.fairyLights(g,pts,t), ART.flowers(g,w,h,seed,n)
 *  Tag/Nacht: ART.setTime(h 0..24) -> ART.DAY {h,dark,dusk,lightsOn}. Pro Frame: Welt zeichnen, ART.nightTint(g,x,y,w,h), dann Lichter: ART.windows(g,typ,stufe,seed,a,{time}) (gleiche Transformation wie building), ART.lamp(g,a,{reach,r}), ART.lampsAlong(g,seg,step,a), ART.carLights(g,typ,{brake,blue,t,beam}) im Fahrzeugsystem, ART.glow(g,x,y,r,col,k), ART.floodlight(g,x,y,tx,ty,{spread}), ART.moonGlint(g,x,y,len,t)
 *  ART.size(typ,stufe,seed)        [breite, tiefe] – hängt vom seed ab!
 *  ART.variants(typ,stufe)         Anzahl Formvarianten
 *  ART.chimney(typ,stufe,seed)          [[x,y],..] Kamine relativ zum Ursprung (lokal, vor Drehung)
 *  ART.pier(g,len,a)               Steg um Ursprung, vom Ufer (y=0) Richtung -y ins Wasser
 *  ART.vehicle(g,typ,o)            um Ursprung, vorwärts +x. typ car|van|truck|bus|fire|ambulance|police|tractor|loco|wagon|boat (Blaulicht blinkt mit o.t)
 *  ART.bunting(g,x1,y1,x2,y2,t) Wimpelgirlande, ART.confetti(g,t 0..1,n,R,seed), ART.heart(g,t 0..1,col)
 *                                  o={col,wait,load,a}
 *  ART.vehicle(g,'tractor',{trailer:false}) nur Zugmaschine; ART.trailer(g,'cart',{cargo,load,a}) Ursprung = Kupplung, liegt bei -x
 *  ART.hitch(typ) Kupplungsmasse {front,back} bzw. Anhänger {len,axle}
 *  ART.cow(g,seed,a) ART.person(g,col) ART.smoke(g,t)  Deko, t 0..1 Lebenszeit
 */
const ART=(()=>{
'use strict';
const PAL={
  grass:'#93b866',grass2:'#88ad5c',speck:'#a6c97a',weave:'rgba(255,255,255,.035)',
  water:'#5f9fc4',water2:'#82b9d6',waterDeep:'#548fb2',bank:'#7a9a52',sand:'#d8c79a',
  crop:[['#e0c46a','#cfae54'],['#dcd24c','#c6bd3c'],['#b6c75a','#9fb348'],['#a8865a','#7fa651'],['#7f9a48','#f0c43a'],['#8f6e46','#6aa24c'],['#b09468','#5a8a3c'],['#9fc070','#6aa24c'],['#b4c878','#cad88e'],['#6f9a48','#e07a3a'],['#8f9a6a','#8a6aa8']],
  path:'#d2b07a',path2:'#b8945c',road:'#6f7378',main:'#4f5358',curb:'#a39d8c',line:'#f2efe6',
  roof:['#c8553d','#d98b3a','#4f7fb8','#d9b74a','#8a6aa8','#4f9c8f','#b5654a','#a8483a','#7d6a5a','#6b7a86','#c98a5a'],
  flat:['#bdb6a6','#a9acaf','#c7bba2','#b0a596'],
  tree:'#3f7f43',tree2:'#5a9a4c',tree3:'#2f6634',
  wood:'#9a6b3f',wood2:'#7a5230',stone:'#cfc5b0',stone2:'#bdb29a',yard:'#c9b27f',
  rail:'#6d6a66',sleeper:'#7a5a3e',ballast:'#a8a294',
  shadow:'rgba(30,40,20,.24)',stitch:'rgba(255,250,235,.55)',dark:'#26323c',
  car:['#d8453a','#3d74c8','#e8c240','#4f9c8f','#efeae0','#8a6aa8','#e07a3a','#3f4a55'],
  tractor:'#c94a35',loco:'#2f5d47',wagon:['#8a4a32','#5a6b7a','#7a6a3a'],
  ui:{bg:'#111417',pan:'#1a1e22',line:'#2a3036',ink:'#eef1f3',mute:'#8d969e',acc:'#4ade80',warn:'#facc15',bad:'#f87171'}
};
const ROAD={
  1:{name:'Feldweg',w:12,edge:PAL.path2,ew:2,body:PAL.path,lines:[{off:0,lw:2.6,col:'rgba(136,173,92,.8)',dash:null}],lanes:[3]},
  2:{name:'Strasse',w:20,edge:PAL.curb,ew:3,body:PAL.road,lines:[{off:0,lw:1.4,col:PAL.line,dash:[6,6]}],lanes:[5]},
  3:{name:'Hauptstrasse',w:28,edge:PAL.curb,ew:3,body:PAL.main,lines:[
     {off:-1.6,lw:1.1,col:PAL.line,dash:null},{off:1.6,lw:1.1,col:PAL.line,dash:null},
     {off:-7.5,lw:1.1,col:'rgba(242,239,230,.75)',dash:[5,7]},{off:7.5,lw:1.1,col:'rgba(242,239,230,.75)',dash:[5,7]}],lanes:[4,11]},
  4:{name:'Autobahn',w:46,edge:'#9aa391',ew:4,body:'#55595e',lines:[
     {off:0,lw:4.2,col:'#7d8f5a',dash:null},{off:0,lw:1.8,col:'#b8bdc1',dash:null},{off:-.5,lw:.5,col:'#e3e6e8',dash:null},
     {off:-3.3,lw:1,col:PAL.line,dash:null},{off:3.3,lw:1,col:PAL.line,dash:null},
     {off:-12.3,lw:1,col:'rgba(242,239,230,.85)',dash:[9,9]},{off:12.3,lw:1,col:'rgba(242,239,230,.85)',dash:[9,9]},
     {off:-20.6,lw:1.1,col:PAL.line,dash:null},{off:20.6,lw:1.1,col:PAL.line,dash:null},
     {off:-24.6,lw:.9,col:'#d4d8da',dash:null},{off:24.6,lw:.9,col:'#d4d8da',dash:null},
     {off:-24.6,lw:1.6,col:'#7a7f84',dash:[.8,5]},{off:24.6,lw:1.6,col:'#7a7f84',dash:[.8,5]}],lanes:[8,16.5]}
};
// ---------- Helfer ----------
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=c=>{if(c[0]!=='#'){return c.match(/\d+/g).slice(0,3).map(Number)}const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mix=(c,t,f)=>'#'+hex(c).map(v=>Math.round(v+(t-v)*f).toString(16).padStart(2,'0')).join('');
const lighten=(c,f)=>mix(c,255,f),darken=(c,f)=>mix(c,0,f);
const LX=-Math.SQRT1_2,LY=-Math.SQRT1_2; // Licht von oben links
// Farbe einer Fläche mit lokaler Normalen (nx,ny) bei Drehung a
function lit(c,nx,ny,a,k=1){const ca=Math.cos(a),sa=Math.sin(a),wx=nx*ca-ny*sa,wy=nx*sa+ny*ca;const d=wx*LX+wy*LY;
  return d>=0?lighten(c,.2*d*k):darken(c,.26*-d*k)}
// Schattenversatz (Welt +d,+d) in lokale Koordinaten
function sv(a,d){const ca=Math.cos(-a),sa=Math.sin(-a);return[d*ca-d*sa,d*sa+d*ca]}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
function shadowRect(g,x,y,w,h,a,d,r=1.5){const[sx,sy]=sv(a,d);g.fillStyle=PAL.shadow;rr(g,x+sx,y+sy,w,h,r);g.fill()}
function shadowCirc(g,x,y,r,a,d){const[sx,sy]=sv(a,d);g.fillStyle=PAL.shadow;g.beginPath();g.arc(x+sx,y+sy,r,0,7);g.fill()}
function stitch(g,x,y,w,h,r=2,col=PAL.stitch){g.save();g.setLineDash([3,2.5]);g.strokeStyle=col;g.lineWidth=1;rr(g,x,y,w,h,r);g.stroke();g.restore()}
function poly(g,pts){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
function circ(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}

