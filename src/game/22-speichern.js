/* ================= Speichern ================= */
const KEY='teppichstadt-v3';
function save(){if(sichSperre)return;try{sichern(JSON.stringify({v:3,savedAt:Date.now(),nodes:nodes.map(n=>({id:n.id,x:n.x,y:n.y,k:n.k||null,rr:n.rr||0})),edges:edges.map(e=>({id:e.id,a:e.a,b:e.b,lv:e.lv,pts:e.pts.map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10])})),
  blds:blds.map(b=>({cg:b.cargo||undefined,id:b.id,t:b.t,lv:b.lv,x:b.x,y:b.y,a:b.a,col:b.col,del:b.del,seed:b.seed,ra:b.ra,fixedA:b.fixedA,ups:b.ups||undefined,gb:b.gb,wh:b.wh||undefined,shop:b.shop||undefined,store:b.store||undefined,fu:b.fu||undefined,back:b.back||0,fam:b.fam??null,sub:b.sub||null,rs:b.rs,side:b.side,w:b.w,d:b.d,poly:b.poly||undefined,kh:b.kh||undefined,bo:b.bo||undefined,fp:b.fp||undefined,pr:b.pr,pw:b.pw,pd:b.pd,npoly:b.npoly||undefined,pop:b.pop,cons:b.cons?{up:!!b.cons.up,need:b.cons.need,got:b.cons.got,sent:b.cons.got,t0:0,fin:b.cons.got>=b.cons.need?-99:0,merge:b.cons.merge||null,ms:b.cons.ms||null,per:b.cons.per||0,dur:b.cons.dur||0,el:b.cons.fin?Math.min(now-b.cons.fin,1e6):0,to:b.cons.to||null}:null,merging:b.merging||false})),trees,fields,rails:rails&&rails.pts,money,trips,G,nid,eid,bid}))}catch(e){console.warn('save',e)}}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(!s||s.v!==3)return false;
  G=s.G;sizeWorld(G.W||1280,G.H||832);nodes=s.nodes;NM=new Map;for(const n of nodes)NM.set(n.id,n);edges=[];EM=new Map;
  for(const e of s.edges){const o={...e,cum:cumOf(e.pts),jam:0};o.len=o.cum[o.cum.length-1];edges.push(o);EM.set(o.id,o)}
  blds=s.blds.map(b=>({...mkB(b.t,b.x,b.y),...b,born:-9,rt:Math.random(),cargo:b.cg||0,g:.7}));for(const b of blds)if(b.cons){if(b.cons.got>=b.cons.need)b.cons.fin=now-(b.cons.el||99)-1e-3;else b.cons.fin=0;if(!b.cons.ms){delete b.cons.ms;delete b.cons.per;delete b.cons.dur}}
  {const m=blds.find(b=>b.id===G.market&&b.t==='M');if(m){const B=boxOf(m);blds=blds.filter(o=>o===m||!'RCIBX'.includes(o.t)||o.sub||!boxHit(B,boxOf(o),-2))}}
  trees=s.trees;fields=s.fields;rails=s.rails?{pts:s.rails,cum:cumOf(s.rails)}:null;if(rails)rails.len=rails.cum[rails.cum.length-1];
  money=s.money;trips=s.trips;nid=s.nid;eid=s.eid;bid=s.bid;awayMs=s.savedAt?Date.now()-s.savedAt:0;
  buildWater();loadRails();if(!G.fv){for(const b of blds)if(b.t==='F'&&b.lv>2)b.lv=2;G.fv=1}if(!G.hofv){for(const b of blds)if(b.t==='F'){const lv0=b.lv;hofMigrate(b);if(lv0>=2)b._fitLater=1}G.hofv=1}if(!G.civicV){G.civicV=1;const ah=blds.find(b=>b.t==='A');if(!G.ms)G.ms=[];if(ah&&!G.civic){G.civic=ah.id;G.tax=0;if(!ah.cons){for(const i of['A','A2','A3'])if(!G.ms.includes(i))G.ms.push(i);ah.lv=Math.max(ah.lv,3)}}else if(!ah)G.ms=G.ms.filter(i=>!/^A\d?$/.test(i))}if(!G.res)G.res={food:G.market?20:0,wood:G.market?20:0};G.short={};
  cows=[];for(const b of blds)if(b.t==='F')hofWeide(b);
  makeNoise();resetDyn();dirty=netDirty=true;return true}catch(e){console.warn(e);return false}}

