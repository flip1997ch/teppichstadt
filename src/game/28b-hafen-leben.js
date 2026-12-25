/* Hafen lebt (25.12.): Wellenschaum, Pfahlringe, Möwen, Kran, Arbeiter, Stapler. Gebäude selbst ist statisch (ART.building 'H'),
   hier nur die bewegte Ebene (ART.hafenAnim) im gleichen Koordinatensystem wie in drawB. */
function hafenLeben(){
  if(!A||!A.hafenAnim||!river)return;
  const t=(typeof now==='number'?now:performance.now()/1000);
  for(const b of blds){
    if(b.t!=='D'||b.cons||b.lv<1)continue;
    const q=nearestOn(river,river.cum,b.x,b.y),pa=Math.atan2(q.y-b.y,q.x-b.x),k=Math.max(0,q.d-river.w/2),bx=b.x+Math.cos(pa)*k,by=b.y+Math.sin(pa)*k;
    if(!inView(bx,by,90))continue;
    ctx.save();ctx.translate(bx,by);ctx.rotate(pa-Math.PI/2);
    try{A.hafenAnim(ctx,Math.min(3,b.lv),b.seed,t)}catch(e){}
    ctx.restore()}
}
