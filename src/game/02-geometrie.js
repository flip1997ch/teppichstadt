/* ================= Geometrie ================= */
function cumOf(pts){const c=[0];for(let k=1;k<pts.length;k++)c.push(c[k-1]+hyp(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]));return c}
function at(pts,cum,s){
  s=clamp(s,0,cum[cum.length-1]);let lo=0,hi=cum.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}
  const L=cum[hi]-cum[lo]||1,f=(s-cum[lo])/L,a=pts[lo],b=pts[hi];
  return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(b[0]-a[0])/L,(b[1]-a[1])/L];
}
function nearestOn(pts,cum,x,y){
  let best={d:1e9,s:0,x:0,y:0};
  for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;
    const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/L2,0,1),px=a[0]+dx*t,py=a[1]+dy*t,d=hyp(x-px,y-py);
    if(d<best.d)best={d,s:cum[k-1]+t*(cum[k]-cum[k-1]),x:px,y:py}}
  return best;
}
/* Liegt (x,y) näher als r an der Linie? Wie nearestOn(...).d<r, aber ohne Objekte und mit frühem Abbruch (für heisse Schleifen) */
function nearPts(pts,x,y,r){const r2=r*r;for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;
    let t=((x-a[0])*dx+(y-a[1])*dy)/L2;t=t<0?0:t>1?1:t;const ex=x-(a[0]+dx*t),ey=y-(a[1]+dy*t);if(ex*ex+ey*ey<r2)return true}return false}
function segX(a,b,c,d){
  const r1=b[0]-a[0],r2=b[1]-a[1],s1=d[0]-c[0],s2=d[1]-c[1],den=r1*s2-r2*s1;if(Math.abs(den)<1e-9)return null;
  const t=((c[0]-a[0])*s2-(c[1]-a[1])*s1)/den,u=((c[0]-a[0])*r2-(c[1]-a[1])*r1)/den;
  return t>=0&&t<=1&&u>=0&&u<=1?[t,u]:null;
}
function smooth(raw){
  let p=raw.slice();
  // gleichmässig abtasten und Handzittern herausmitteln (Enden bleiben fix)
  {const c0=cumOf(p),L0=c0[c0.length-1];if(L0>24){const n=Math.max(2,Math.round(L0/9)),q=[];for(let k=0;k<=n;k++){const r=at(p,c0,L0*k/n);q.push([r[0],r[1]])}p=q;
    for(let it=0;it<4;it++){const o=p.map(v=>v.slice());for(let k=1;k<p.length-1;k++){const R=Math.min(3,k,p.length-1-k);let sx=0,sy=0,sw=0;for(let j=-R;j<=R;j++){const w=R+1-Math.abs(j);sx+=p[k+j][0]*w;sy+=p[k+j][1]*w;sw+=w}o[k]=[sx/sw,sy/sw]}p=o}}}
  for(let it=0;it<3;it++){if(p.length<3)break;const q=[p[0]];
    for(let k=0;k<p.length-1;k++){const a=p[k],b=p[k+1];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}
    q.push(p[p.length-1]);p=q}
  const c=cumOf(p),L=c[c.length-1];if(L<1)return p;
  const n=Math.max(1,Math.round(L/8)),out=[];for(let k=0;k<=n;k++){const r=at(p,c,L*k/n);out.push([r[0],r[1]])}
  return out;
}

