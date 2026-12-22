// ---------- Sägewerk Stufe 2 und 3, weitere Holzfäller-Varianten (Philipp 22.12.) ----------
// Stufe 2 (ab 2 Ausbauten): zweites Sägegatter, Stämme- und Brettlager. Stufe 3 (ab 4 Ausbauten): Hallen mit Trockenschuppen, Kran, Dampfschlot.
function slats(g,x,y,w,h,a,col='#d9b880'){shadowRect(g,x,y,w,h,a,2,0);g.fillStyle='#8f6e46';g.fillRect(x,y,w,h);for(let i=0;i*1.7<h-.5;i++){g.fillStyle=i%2?lighten(col,.12):col;g.fillRect(x+.4,y+.4+i*1.7,w-.8,1.4)}}
function crane(g,x,y,len,a){shadowRect(g,x-1,y-1,2,len,a,2,0);g.fillStyle='#e8c240';g.fillRect(x-1.2,y-1.2,2.4,2.4);g.fillStyle='#4a4f55';g.fillRect(x-.5,y,1,len);g.fillRect(x-4,y+len*.2,8,1);g.strokeStyle='#4a4f55';g.lineWidth=.5;g.beginPath();g.moveTo(x+3.5,y+len*.2+.5);g.lineTo(x+3.5,y+len*.5);g.stroke();logs(g,x+1.5,y+len*.5,4,1,a)}
Object.assign(VAR,{
 SA2:[
  r=>({w:52,h:40,chim:[[14,-12]],draw:(g,a)=>{g.fillStyle='#bfa877';rr(g,-26,-20,52,40,6);g.fill();stitch(g,-24.5,-18.5,49,37,5);
   gable(g,-23,-16,30,14,'#6b7a86',a,'x',4);g.fillStyle='#4a4f55';g.fillRect(-14,-1.5,18,2);
   gable(g,9,-16,15,12,'#7d6a5a',a,'x',3.5);chimneyDraw(g,14,-12,a);
   g.strokeStyle='#e8c240';g.lineWidth=1.3;g.beginPath();g.moveTo(-22,2);g.lineTo(22,2);g.stroke();box(g,-8,.4,4,3.2,'#e8c240',a,3);
   pile(g,-23,6,16,3,a);pile(g,-23,14,14,2,a);slats(g,-4,6,12,12,a);slats(g,10,6,10,8,a);sawdust(g,18,16,3);sawdust(g,13,-1,2)}}),
  r=>({w:52,h:40,chim:[[-14,-11]],draw:(g,a)=>{g.fillStyle='#bfa877';rr(g,-26,-20,52,40,6);g.fill();stitch(g,-24.5,-18.5,49,37,5);
   gable(g,-23,-16,16,13,'#7a5a4a',a,'x',3.5);chimneyDraw(g,-14,-11,a);gable(g,-5,-16,28,14,'#6b7a86',a,'x',4);g.fillStyle='#4a4f55';g.fillRect(-1,-1.5,20,2);
   g.strokeStyle='#e8c240';g.lineWidth=1.3;g.beginPath();g.moveTo(-21,3);g.lineTo(22,3);g.stroke();box(g,5,1.4,4,3.2,'#e8c240',a,3);
   slats(g,-23,7,11,11,a);slats(g,-10,7,11,8,a);pile(g,5,7,18,3,a);pile(g,5,15,15,2,a);sawdust(g,-20,-1,2.4)}})],
 SA3:[
  r=>({w:64,h:48,chim:[[22,-14]],draw:(g,a)=>{g.fillStyle='#bfa877';rr(g,-32,-24,64,48,7);g.fill();stitch(g,-30.5,-22.5,61,45,6);
   gable(g,-29,-20,36,17,'#6b7a86',a,'x',4.5);g.fillStyle='#4a4f55';g.fillRect(-24,-1.5,26,2.4);
   gable(g,9,-20,20,15,'#7a5a4a',a,'x',4);chimneyDraw(g,22,-14,a);chimneyDraw(g,22,-14,a);
   g.strokeStyle='#e8c240';g.lineWidth=1.4;g.beginPath();g.moveTo(-28,3);g.lineTo(28,3);g.stroke();box(g,-10,1.2,4.4,3.4,'#e8c240',a,3);box(g,8,1.2,4.4,3.4,'#e8c240',a,3);
   // Trockenschuppen: offene Seiten, Bretter darunter
   shadowRect(g,-29,8,28,14,a,3,2);g.fillStyle='#8d9196';rr(g,-29,8,28,14,2);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-28,8.6,26,.8);slats(g,-27,11,10,8,a);slats(g,-15,11,10,8,a);
   pile(g,4,8,16,3,a);pile(g,4,16,14,2,a);crane(g,26,7,16,a);
   g.save();g.translate(14,20);vehicle(g,'truck',{cargo:'logs',col:'#c94a35',a:0});g.restore();sawdust(g,-3,24,2.4)}})],
});
// weitere Holzfäller-Hütten für mehr Abwechslung
VAR.HF1.push(
  r=>({w:26,h:22,chim:[[4,-3]],draw:(g,a)=>{g.fillStyle='#bfa877';rr(g,-13,-11,26,22,5);g.fill();stitch(g,-11.5,-9.5,23,19,4);
   gable(g,-11,-8,14,11,'#7a4a3a',a,'y',3);chimneyDraw(g,4,-3,a);pile(g,-11,6,12,3,a);stump(g,8,-6,2.2);stump(g,9,6,1.8);cart(g,5,-1,'#8a5a32',a)}}),
  r=>({w:26,h:22,chim:[[-6,-4]],draw:(g,a)=>{g.fillStyle='#bfa877';rr(g,-13,-11,26,22,5);g.fill();stitch(g,-11.5,-9.5,23,19,4);
   hip(g,-11,-9,14,12,'#5f4a3a',a,3);chimneyDraw(g,-6,-4,a);pile(g,1,-9,11,3,a);pile(g,1,-1,10,2,a);stump(g,-8,8,1.6);stump(g,6,8,2);sawdust(g,10,6,2)}}));
