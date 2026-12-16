/* ================= Routen ================= */
function plan(src,dst){ // src/dst: {e,s, dir?}
  const E1=EM.get(src.e),E2=EM.get(dst.e);if(!E1||!E2)return null;
  if(compOf.get(E1.a)!==compOf.get(E2.a))return null;
  const cost=e=>e.len/SPEED[e.lv]*(1+e.jam*2);
  const dist=new Map,prev=new Map,h=[];
  const push=(d,n)=>{h.push([d,n]);let k=h.length-1;while(k){const p=(k-1)>>1;if(h[p][0]<=h[k][0])break;[h[p],h[k]]=[h[k],h[p]];k=p}};
  const pop=()=>{const top=h[0],last=h.pop();if(h.length){h[0]=last;let k=0;for(;;){let l=2*k+1,r=l+1,m=k;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===k)break;[h[m],h[k]]=[h[k],h[m]];k=m}}return top};
  const rel=(n,d,p)=>{if(d<(dist.get(n)??1e9)){dist.set(n,d);prev.set(n,p);push(d,n)}};
  const sp=E1.len/SPEED[E1.lv]*(1+E1.jam*2);
  if(src.dir!==-1)rel(E1.b,(E1.len-src.s)/E1.len*sp,{start:1,dir:1});
  if(src.dir!==1)rel(E1.a,src.s/E1.len*sp,{start:1,dir:-1});
  while(h.length){const [d,u]=pop();if(d>(dist.get(u)??1e9))continue;
    const nk=NM.get(u),pen=nk&&nk.k?.3:0;for(const e of adj.get(u)||[]){const v=e.a===u?e.b:e.a;rel(v,d+cost(e)+pen,{e:e.id,from:u})}}
  const sp2=E2.len/SPEED[E2.lv]*(1+E2.jam*2);
  let best=null,bc=1e9;
  const ca=(dist.get(E2.a)??1e9)+dst.s/E2.len*sp2,cb=(dist.get(E2.b)??1e9)+(E2.len-dst.s)/E2.len*sp2;
  if(ca<bc){bc=ca;best={via:E2.a,dir:1}}if(cb<bc){bc=cb;best={via:E2.b,dir:-1}}
  if(E1===E2){const dd=dst.s-src.s,dir=dd>=0?1:-1;if((src.dir||dir)===dir){const c=Math.abs(dd)/E1.len*sp;if(c<=bc)return[{e:E1.id,dir,p0:dir>0?src.s:E1.len-src.s,p1:dir>0?dst.s:E1.len-dst.s}]}}
  if(!best)return null;
  const legs=[];
  legs.push({e:E2.id,dir:best.dir,p0:0,p1:best.dir>0?dst.s:E2.len-dst.s});
  let u=best.via;
  for(let guard=0;guard<500;guard++){const p=prev.get(u);if(!p)return null;
    if(p.start){legs.push({e:E1.id,dir:p.dir,p0:p.dir>0?src.s:E1.len-src.s,p1:E1.len});break}
    const e=EM.get(p.e);legs.push({e:e.id,dir:e.a===p.from?1:-1,p0:0,p1:e.len});u=p.from}
  return legs.reverse();
}

