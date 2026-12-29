/* ---------- Tortanya's animals: where they are, and when ----------
   Every herd has a round: stops, and a walk between them, that comes back to where it began after one or two of the game's days. Each animal's
   part in it is worked out once, as a list of moments (when, where, doing what), and after that it's only looked up by the shared clock, so
   both riders see the same zebra under the same tree. What they do about you (step aside for a loud bike, come and look at somebody who's
   standing still, a cross elephant) is a few metres on top of that, worked out on each rider's own computer from where both of you are.
     TTHERD        the rounds: {k, n, v (m/s), days, at:[stop, hour it gets there], stops:[[where, share of the resting time, what they do], ...]}
                   where: a site's name (just outside it), 'pan0' to 'pan2' (a waterhole's edge), [km east, km north], or a spot o metres off a trail
     thAt(a,t)     where animal a is at time t (twT()), whether or not it's drawn: TWN.x, .z, .yaw, .mv, .act, .d
     thNear(x,z,r,t)  what's within r of a spot: [{h, a, d}], nearest first, one a herd
     TWH.solid     false: they don't stop you */
const twT=()=>clockS();
const TWACT={walk:0,graze:1,drink:2,lie:3,browse:4,stand:5,soak:6,wade:7};
const TWH={on:false,L:[],near:[],t:0,sc:0,R:[],trees:new Map(),still:0,lx:0,lz:0,call:9,charge:null,mate:new Map(),ms:0,solid:true};
const TWPAN=['The Big Puddle','The Ladle','Breakfast','The Bath'];
const twBy=(r,at,side,o)=>({r,at,side,o});
const TTHERD=[
  {k:'elephant',n:7,calf:2,v:2.0,days:3,at:[0,6.5],name:'the Big Puddle herd',stops:[['pan0',1.3,'drink'],['huts3',.9,'browse'],[[-6.95,4.02],.6,'browse'],['huts2',.8,'browse']]},
  {k:'elephant',n:5,calf:2,v:2.0,days:3,at:[0,17],name:'the Breakfast herd',stops:[['pan2',1.3,'drink'],['huts1',1,'browse'],[twBy('Rangers\' Cut',.36,-1,36),1.3,'browse'],[twBy('Kiroto Loop',.945,1,36),1.1,'browse']]},
  {k:'giraffe',n:5,v:1.9,days:2,at:[0,7],stops:[['huts2',1,'browse'],[twBy('Rangers\' Cut',.17,1,38),1.3,'browse'],[twBy('Kiroto Loop',.085,-1,40),1.2,'browse']]},
  {k:'giraffe',n:4,v:1.9,days:3,at:[1,6.5],stops:[['huts6',1.2,'browse'],['pan1',.7,'drink'],[[-5.35,3.45],1,'browse']]},
  {k:'zebra',n:12,v:1.8,days:2,at:[0,7.5],stops:[['pan0',1,'drink'],['huts4',1.3,'graze'],[[-6.42,3.12],1,'graze']]},
  {k:'zebra',n:10,v:1.8,days:2,at:[0,6.5],stops:[['pan2',.8,'drink'],['station',1,'graze'],[twBy('Rangers\' Cut',.70,1,34),1.8,'graze']]},
  {k:'zebra',n:8,v:1.8,days:2,at:[0,17.5],stops:[['pan1',.8,'drink'],['huts5',1.2,'graze'],[[-5.42,3.2],1.2,'graze']]},
  {k:'antelope',n:14,v:1.8,days:3,at:[0,17],stops:[['pan1',.7,'drink'],[[-4.42,3.05],1,'graze'],['huts6',1.2,'graze']]},
  {k:'antelope',n:12,v:1.8,days:2,at:[0,8],stops:[['pan2',.6,'drink'],[twBy('Kiroto Loop',.05,1,30),1.4,'graze'],['huts1',1.2,'graze']]},
  {k:'antelope',n:10,v:1.8,days:3,at:[0,6],stops:[['pan0',.7,'drink'],['huts3',2.4,'graze'],[twBy('Rangers\' Cut',.08,-1,30),1.3,'graze']]},
  {k:'warthog',n:4,v:2.6,days:1,at:[0,7],stops:[['huts5',1,'graze'],[[-5.66,2.12],1,'graze']]},
  {k:'warthog',n:5,v:2.6,days:1,at:[0,9],stops:[['station',1,'graze'],['pan2',.7,'drink'],[twBy('Kiroto Loop',.965,-1,20),1.3,'graze']]},
  {k:'warthog',n:4,v:2.6,days:1,at:[0,17],stops:[['huts2',1,'graze'],[twBy('Kiroto Loop',.175,1,18),1.4,'graze']]},
  {k:'ostrich',n:4,v:2.0,days:2,at:[0,8],stops:[['huts4',1,'graze'],[[-5.95,3.05],1,'graze'],[[-6.3,2.75],.7,'graze']]},
  {k:'ostrich',n:3,v:2.0,days:2,at:[0,16],stops:[[twBy('Kiroto Loop',.905,-1,28),1.4,'graze'],[[-4.95,4.55],.6,'graze'],[twBy('Rangers\' Cut',.92,-1,28),1.4,'graze']]},
  /* the prides: flat out in the shade all day, up at dusk for a walk nobody else enjoys */
  {k:'pride',n:9,v:1.5,days:1,at:[0,4.6],stops:[[twBy('Rangers\' Cut',.46,1,27),3.6,'lie'],[[-5.96,3.74],.25,'stand'],[[-6.10,3.62],.3,'stand']]},
  {k:'pride',n:6,v:1.5,days:1,at:[0,4.2],stops:[[[-6.74,2.96],3.2,'lie'],['pan0',.5,'drink'],[[-6.70,2.82],.3,'stand']]},
  {k:'hippo',n:6,v:.8,days:1,at:[1,20.5],pan:0,stops:[['in0',3.2,'soak'],['by0',1,'graze']]},
  {k:'hippo',n:4,v:.8,days:1,at:[1,20],pan:1,stops:[['in1',3.2,'soak'],['by1',1,'graze']]},
  {k:'hippo',n:2,v:.8,days:1,at:[1,21],pan:2,stops:[['in2',3.6,'soak'],['by2',1,'graze']]},
  {k:'flamingo',n:16,v:.22,days:1,at:[0,0],pan:1,stops:[['wade1',1,'wade']]},
  {k:'flamingo',n:9,v:.22,days:1,at:[0,0],pan:0,stops:[['wade0',1,'wade']]},
  {k:'stork',n:3,v:.4,days:1,at:[0,0],pan:0,stops:[['wade0',1,'wade']]},{k:'stork',n:2,v:.4,days:1,at:[0,0],pan:2,stops:[['wade2',1,'wade']]}];
/* what each kind does with itself. nod: head down to eat, to drink; shy: how far off a loud bike is too near (times), run: how fast it leaves; nosy: comes to look; gap: between them on the move; R: how widely they spread; step: from one mouthful to the next */
const TWB={elephant:{nod:.22,sip:.30,shy:0,run:5,nosy:.5,gap:3.6,lat:.7,R:20,step:9,len:2.6},giraffe:{nod:-.16,sip:1.75,shy:.7,run:6,nosy:.5,gap:3.2,lat:3,R:26,step:11,len:1.9},zebra:{nod:1.38,sip:1.42,shy:1,run:8,nosy:.35,gap:1.5,lat:2.6,R:19,step:6,len:1.25},
  antelope:{nod:1.5,sip:1.52,shy:1.35,run:10,nosy:.12,gap:1.0,lat:2.8,R:18,step:5,len:.85},warthog:{nod:.42,sip:.5,shy:1.1,run:7,nosy:.4,gap:1.0,lat:.25,R:9,step:3.5,len:.95},ostrich:{nod:2.35,sip:2.3,shy:1.2,run:11,nosy:.5,gap:1.8,lat:2,R:15,step:7,len:.6},
  pride:{nod:0,sip:.62,shy:0,run:3,nosy:0,gap:1.9,lat:.8,R:6.5,step:3,len:1.1},hippo:{nod:.36,sip:.3,shy:0,run:2.5,nosy:0,gap:2.2,lat:1,R:11,step:5,len:1.9},flamingo:{nod:0,sip:0,shy:.5,run:1.2,nosy:0,gap:1,lat:1,R:8,step:2,len:.3},stork:{nod:1.5,sip:1.5,shy:.8,run:1.5,nosy:0,gap:1,lat:1,R:9,step:5,len:.3}};

/* ---- trees and rocks they walk round. The same sums that plant them (ttland.js), so it's the same for everybody ---- */
const TWTR={ttacacia:.95,ttbottle:1.9,tttermite:1.15,ttbushthorn:1.25,ttrock:1.5};
const twTk=(x,z)=>(Math.floor(x/16)+1200)*4096+Math.floor(z/16)+1200;
function twTree(x,z,r){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=twTk(x+i*16,z+j*16);let l=TWH.trees.get(k);if(!l)TWH.trees.set(k,l=[]);l.push(x,z,r);}}
/* round whatever's there: never through it, and no jump at the edge of it */
const _twp=[0,0];function twRound(x,z,m){const l=TWH.trees.get(twTk(x,z));if(l)for(let i=0;i<l.length;i+=3){const R=l[i+2]+m,dx=x-l[i],dz=z-l[i+1],d2=dx*dx+dz*dz;if(d2<4*R*R){const d=Math.sqrt(d2)||.01,k=(R+d/2)/d;x=l[i]+dx*k;z=l[i+1]+dz*k;}}_twp[0]=x;_twp[1]=z;return _twp;}

/* ---- working the rounds out ---- */
const twH=(i,j)=>hash2(i*31+7,j*17+3),twHoleR=(w,a,y)=>{/* how far out from the middle the ground comes up to y above the water */const c=Math.cos(a),s=Math.sin(a);let r=Math.min(w.rx,w.rz)*.5;for(;r<60;r+=.5)if(groundH(w.x+c*r,w.z+s*r)>w.y+y)break;return r;};
const twDry=(x,z,m)=>TTHOLES.every(w=>Math.hypot((x-w.x)/(w.rx+m),(z-w.z)/(w.rz+m))>1);
const twOpen=(x,z,m)=>ttEdge(x,z)>m&&!ttSiteAt(x,z,3)&&twDry(x,z,3);
/* just outside a site, on the side that's furthest from the trail, but near enough to be looked at over breakfast */
function twBeside(k){const s=TTSITES[k];let b=null,bs=-1e9;for(let i=0;i<24;i++){const a=i/24*6.2832,c=Math.cos(a),q=Math.sin(a),r=1/Math.max(Math.abs(c)/(s.hw+17),Math.abs(q)/(s.hd+17)),x=s.x+c*r,z=s.z+q*r;if(!twDry(x,z,12))continue;const v=Math.min(26,ttEdge(x,z))-Math.abs(groundH(x,z)-s.y)*3;if(v>bs){bs=v;b=[x,z];}}return b;}
function twStop(q,h){if(q.r){const R=TTJ[q.r],p=roadAlong(R,q.at*R.len);return{x:p.x-p.tz*q.side*q.o,z:p.z+p.tx*q.side*q.o,by:.62};}if(Array.isArray(q))return{x:q[0]*1000,z:-q[1]*1000};if(TTSITES[q]){const[x,z]=twBeside(q);return{x,z};}
  const i=+q.slice(-1),w=TTHOLES[i],y=TTHOLES.length;if(q[0]==='w'||q[0]==='i')return{x:w.x,z:w.z,pan:w};const a=twH(TTHERD.indexOf(h),i)*6.283;const r=twHoleR(w,a,.4)+(q[0]==='b'?9:5);return{x:w.x+Math.cos(a)*r,z:w.z+Math.sin(a)*r,pan:w,a};}
/* somewhere to put your feet near a stop, the n-th place for the i-th animal */
function twSpot(S,h,B,i,n,act){for(let k=0;k<9;k++){const u=twH(i*13+n*7+k*131,h.id*5+S.i),v=twH(n*11+k*37+i,h.id*9+S.i+50);
    if(act===TWACT.soak){const a=u*6.283,r=Math.sqrt(v)*.52;return[S.x+Math.cos(a)*S.pan.rx*r,S.z+Math.sin(a)*S.pan.rz*r];}
    if(act===TWACT.wade){const w=S.pan,a=(h.id*1.7+(u-.5)*1.5+i*.02)%6.283,r=twHoleR(w,a,-.10-.32*v);return[w.x+Math.cos(a)*r,w.z+Math.sin(a)*r];}
    if(act===TWACT.drink&&S.pan&&n%2===0){const a=S.a+(i-h.m/2)*Math.min(.30,2.6/h.m)+(u-.5)*(h.k==='elephant'?.03:.10),r=twHoleR(S.pan,a,.02)+B.len*.92+.15;return[S.pan.x+Math.cos(a)*r,S.pan.z+Math.sin(a)*r,Math.atan2(Math.cos(a),Math.sin(a))];}
    /* a drink over, an elephant backs off behind its own place, or it would be through its neighbour */
    if(act===TWACT.drink&&S.pan&&h.k==='elephant'){const a=S.a+(i-h.m/2)*Math.min(.30,2.6/h.m),r=twHoleR(S.pan,a,.02)+B.len*.92+4+v*7;return[S.pan.x+Math.cos(a)*r,S.pan.z+Math.sin(a)*r,Math.atan2(Math.cos(a),Math.sin(a))];}
    const a=u*6.283,r=Math.sqrt(v)*B.R*(S.by||1),x=S.x+Math.cos(a)*r,z=S.z+Math.sin(a)*r;if(twOpen(x,z,act===TWACT.lie?9:6))return[x,z];}return[S.x,S.z];}
function*twRoundOf(h){const B=TWB[h.k],T=h.days*DAYS,S=h.stops.map(([q,w,act],i)=>({...twStop(q,h),w,act:TWACT[act],i})),n=S.length;h.m=h.n;h.T=T;h.S=S;yield;
  /* the walk from each to the next, in short pieces, bent round water and people's yards */
  for(let i=0;i<n;i++){const a=S[i],b=S[(i+1)%n],L=Math.hypot(b.x-a.x,b.z-a.z),m=n>1?Math.max(1,Math.round(L/22)):0;a.way=[];let px=a.x,pz=a.z;a.len=0;const nx=(b.z-a.z)/(L||1),nz=-(b.x-a.x)/(L||1),bow=(twH(h.id,i+70)-.5)*L*.22;
    for(let k=1;k<=m;k++){const t=k/m;let x=lerp(a.x,b.x,t)+nx*bow*Math.sin(t*Math.PI),z=lerp(a.z,b.z,t)+nz*bow*Math.sin(t*Math.PI);if(k<m&&h.pan===undefined)for(let q=0;q<3;q++){for(const w of TTHOLES){const e=Math.hypot((x-w.x)/(w.rx+9),(z-w.z)/(w.rz+9));if(e<1){x=w.x+(x-w.x)/(e||.1);z=w.z+(z-w.z)/(e||.1);}}for(const s in TTSITES){const o=TTSITES[s],dx=x-o.x,dz=z-o.z,ex=o.hw+12-Math.abs(dx),ez=o.hd+12-Math.abs(dz);if(ex>0&&ez>0){if(ex<ez)x+=Math.sign(dx||1)*ex;else z+=Math.sign(dz||1)*ez;}}}
      a.len+=Math.hypot(x-px,z-pz);a.way.push([x,z]);px=x;pz=z;}yield;}
  const walk=S.reduce((q,s)=>q+s.len,0)/h.v,rest=T-walk-B.gap*h.n/h.v,W_=S.reduce((q,s)=>q+s.w,0);h.busy=walk/T;let t=0;for(const s of S){s.t0=t;s.t1=t+Math.max(25,rest*s.w/W_);t=s.t1+s.len/h.v;}
  const off=secOf(h.at[1])-S[h.at[0]].t0;h.off=off;h.A=[];
  for(let i=0;i<h.n;i++){const calf=h.calf&&i>=h.n-h.calf,kind=h.k==='pride'?i===0||i===4?'lion':'lioness':calf?'calf':h.k,q=twH(i,h.id*3+1),a={h,i,k:kind,q,ph:q*6.283,c:twCoat(kind,twH(i,h.id+40)),s:h.k==='pride'&&i>=h.n-(h.n>7?3:1)?.52:calf?.92+.2*q:kind==='elephant'?i===0?1.06:.86+.14*q:.93+.13*q,bare:h.k==='antelope'&&i%3?1:0,ox:0,oz:0,vx:0,vz:0,cur:0,turn:0,nod:0,amp:0,wp:0,lie:0,flare:0,curl:0,tup:0,lid:0,splay:0};a.cub=h.k==='pride'&&a.s<.6;
    const K=[],lag=calf||a.cub?(i-h.n+(h.calf||3)+.55)*B.gap/h.v:i*B.gap/h.v,lat=(calf?1.5:(twH(i,h.id+9)-.5)*2)*B.lat;let x,z,n=0,d=0;const put=(t,X,Z,act,f)=>{if(K.length){d+=Math.hypot(X-x,Z-z);}K.push(t,X,Z,act,d,f===undefined?9:f);x=X;z=Z;};
    for(const s of S){const act=s.act,te=s.t1+lag;let tm=s.t0+lag;
      if(act===TWACT.lie||act===TWACT.stand){const p=twSpot(s,h,B,i,0,act),w=K.length?Math.hypot(p[0]-x,p[1]-z)/h.v:0;if(K.length)put(tm,x,z,0);put(tm+w,p[0],p[1],act,a.ph);}
      else{/* a mouthful here, a mouthful there */let p=twSpot(s,h,B,i,n++,act);if(!K.length)put(tm,p[0],p[1],act,p[2]);else{put(tm,x,z,0);tm+=Math.hypot(p[0]-x,p[1]-z)/h.v;put(tm,p[0],p[1],act,p[2]);}
        for(let g=0;g<400;g++){const e=twH(n+i*3,h.id+21),stay=(act===TWACT.drink?14:act===TWACT.wade?16:act===TWACT.soak?40:9)+e*(act===TWACT.soak?70:22);let P_=twSpot(s,h,B,i,n++,act);/* no further than a few steps at a time */const l=Math.hypot(P_[0]-x,P_[1]-z),mx=B.step*(.5+e);if(act!==TWACT.drink&&l>mx)P_=[x+(P_[0]-x)*mx/l,z+(P_[1]-z)*mx/l];if(!twOpen(P_[0],P_[1],4)&&act<TWACT.soak&&act!==TWACT.drink)continue;const w=Math.min(l,act===TWACT.drink?l:mx)/(h.v*.55);if(tm+stay+w>te-4)break;tm+=stay;put(tm,x,z,0);tm+=w;put(tm,P_[0],P_[1],act,P_[2]);}}
      if(s.len){put(Math.max(te,K[K.length-6]+.1),x,z,0);let l=0,qx=s.x,qz=s.z;for(let k=0;k<s.way.length;k++){const[X,Z]=s.way[k],e=Math.hypot(X-qx,Z-qz)||1;l+=e;const w=k===s.way.length-1?0:lat;/* joining the line takes as long as it takes */const tt=te+l/h.v,XX=X+(Z-qz)/e*w,ZZ=Z-(X-qx)/e*w;put(Math.max(tt,K[K.length-6]+Math.hypot(XX-x,ZZ-z)/(h.v*1.7)),XX,ZZ,0);qx=X;qz=Z;}}
      if(K.length%96===0)yield;}
    /* and home to where it started */const x0=K[1],z0=K[2],end=T+K[0];if(K[K.length-6]<end-.2){const w=Math.hypot(x0-x,z0-z)/h.v;if(end-w>K[K.length-6]+.2)put(end-w,x,z,0);put(end,x0,z0,K[3],K[5]);}else{K[K.length-5]=x0;K[K.length-4]=z0;K[K.length-6]=end;}
    a.K=Float32Array.from(K);a.N=K.length/6;a.D=d;h.A.push(a);yield;}}
/* where one of them is at a time. (A shared answer: read it before you ask again) */
const TWN={x:0,z:0,yaw:0,mv:0,act:0,d:0,still:0};
function thAt(a,t){const h=a.h,K=a.K,n=a.N,T=h.T;let u=(t-h.off-K[0])%T;if(u<0)u+=T;u+=K[0];let i=a.cur;if(i>=n-1||K[i*6]>u||u-K[i*6]>90){let lo=0,hi=n-1;while(lo<hi-1){const m=(lo+hi)>>1;if(K[m*6]<=u)lo=m;else hi=m;}i=lo;}else while(i<n-2&&K[(i+1)*6]<=u)i++;a.cur=i;
  const p=i*6,q=p+6,L=K[q]-K[p],f=L>0?clamp((u-K[p])/L,0,1):0,dx=K[q+1]-K[p+1],dz=K[q+2]-K[p+2],O=TWN;O.x=K[p+1]+dx*f;O.z=K[p+2]+dz*f;O.d=lerp(K[p+4],K[q+4],f);O.mv=dx*dx+dz*dz>.02?1:0;O.v=O.mv?Math.hypot(dx,dz)/L:0;O.act=O.mv?0:K[p+3];O.yaw=O.mv?Math.atan2(-dx,-dz):9;O.f=K[p+5];O.left=K[q]-u;if(h.trees!==false){const r=twRound(O.x,O.z,TWK[a.k].r*.8);O.x=r[0];O.z=r[1];}return O;}
function thNear(x,z,r,t){const o=[];for(const h of TWH.L){if(!h.A)continue;let b=null,bd=r;const n=h.A.length;for(let i=0;i<n;i+=n>6?3:2){thAt(h.A[i],t);const d=Math.hypot(TWN.x-x,TWN.z-z);if(d<bd){bd=d;b=h.A[i];}}if(b)o.push({h,a:b,d:bd});}return o.sort((a,b)=>a.d-b.d);}
soon({land:'tortanya',x:-6000,z:-3700,r:4600,must:1},function*(){TTHERD.forEach((h,i)=>h.id=i);
  for(let ti=-16;ti<-8;ti++)for(let tj=-12;tj<-3;tj++){const G=TTL_.items(ti,tj);let r;while(!(r=G.next()).done)yield;for(const q of r.value)if(TWTR[q.kind])twTree(q.x,q.z,q.kind==='ttrock'?Math.min(2.6,q.size*.75):TWTR[q.kind]);yield;}
  for(const h of TTHERD){if(h.pan!==undefined&&h.k!=='hippo')h.trees=false;yield*twRoundOf(h);TWH.L.push(h);yield;}TWH.on=TWH.full=true;});

/* ---- who's about: [x, z, 0 on foot, 1 on a bike, 2 in the truck, how fast, how long they've stood still, which way they're going] ---- */
function twRiders(dt){const R=TWH.R;R.length=0;const x=bodyX(),z=bodyZ(),put=(id,x,z,k,v)=>{let m=TWH.mate.get(id);if(!m)TWH.mate.set(id,m={x,z,s:0,vx:0,vz:0,v:0});if(dt>0){const l=Math.hypot(x-m.x,z-m.z),w=l>12?0:l/dt;m.v=lerp(m.v,w,Math.min(1,dt*4));if(l>.0004){m.vx=(x-m.x)/l;m.vz=(z-m.z)/l;}m.s=m.v<.25&&k===0?m.s+dt:0;m.x=x;m.z=z;}R.push([x,z,k,m.v,m.s,m.vx,m.vz]);};
  put('me',x,z,DMR.on&&'wz'.includes(DMR.on.k)?2:P.foot?0:1);for(const[id,m]of COOP.mates)put(id,m.s.foot?m.fx:m.x,m.s.foot?m.fz:m.z,m.s.dm&&m.s.dm.v&&'wz'.includes(m.s.dm.v.k)?2:m.s.foot?0:1);if(TWH.mate.size>R.length+2)TWH.mate.clear();}

/* ---- one animal, one frame ---- */
const _twO={};
function twBeast(a,dt,t,T,cx,cz,zoom){const h=a.h,B=TWB[h.k];thAt(a,t);const N=TWN;let x=N.x,z=N.z;const far=Math.hypot(x+a.ox-cx,z+a.oz-cz);a.far=far;if(far>TWK[a.k].at[2]+40&&!a.ch){a.y=undefined;a.ox=a.oz=0;a.amp=0;return;}
  let act=N.act,mv=N.mv,v=N.v,yaw=mv?N.yaw:N.f<8?N.f:a.yaw??a.ph,look=null,ld=1e9,flee=0,fx=0,fz=0,nose=0,rush=0;const X=x+a.ox,Z=z+a.oz;
  if(far<130){for(const r of TWH.R){const dx=X-r[0],dz=Z-r[1],d=Math.hypot(dx,dz)||.1;if(d<ld){ld=d;look=r;}
      if(r[2]===1&&r[3]>4.5&&B.shy){const R=(9+Math.min(28,r[3]*1.35))*B.shy;if(d<R){const ah=dx*r[5]+dz*r[6];if(ah>-4){flee=Math.max(flee,1-d/R*.5);const s=Math.sign(dx*-r[6]+dz*r[5])||1;fx+=dx/d*.45-r[6]*s;fz+=dz/d*.45+r[5]*s;}}}
      else if(r[2]!==2&&r[3]>2.4&&d<7*B.shy){flee=Math.max(flee,.45);fx+=dx/d;fz+=dz/d;}
      if(r[2]===2&&d<5+TWK[a.k].r&&r[3]>.4){flee=Math.max(flee,.35);fx+=dx/d;fz+=dz/d;}
      if(r[2]===0&&r[4]>5&&a.q<B.nosy&&d<34&&act&&act!==TWACT.lie)nose=r;}
    /* somebody small, or large, right in front of it: it waits for them */}
  /* a cross elephant: it turns, it shouts, it comes, it stops well short, it goes back to its breakfast */
  if(a.k==='elephant'&&!TWH.charge&&dt>0&&look&&(a.sulk=(a.sulk||0)-dt)<0&&(look[2]===1&&look[3]>6&&ld<24||look[2]===0&&ld<4.5)&&a.i<3){TWH.charge=a;a.ch={t:0,r:look,x:X,z:Z};twVoice('trumpet',X,a.y+2.4,Z,1);}
  if(a.ch){const C=a.ch,q=C.t+=dt,r=look||C.r,dx=r[0]-X,dz=r[1]-Z,d=Math.hypot(dx,dz)||1;yaw=Math.atan2(-dx,-dz);act=5;mv=0;if(q>1.1&&q<3.6&&d>7.5&&d<48){const s=Math.min(6.5,(d-7)*1.6)*smooth(1.1,1.7,q);a.ox+=dx/d*s*dt;a.oz+=dz/d*s*dt;rush=s;}if(q>7||q>1&&d>60){a.ch=null;a.sulk=70+a.q*40;TWH.charge=null;}flee=0;}
  else if(flee>0){const l=Math.hypot(fx,fz)||1,s=B.run*flee;a.ox+=fx/l*s*dt;a.oz+=fz/l*s*dt;const o=Math.hypot(a.ox,a.oz);if(o>26){a.ox*=26/o;a.oz*=26/o;}a.calm=3+a.q*3;yaw=Math.atan2(-fx,-fz);rush=o>25.9?v:s;act=0;}
  else if(nose&&!mv){/* come to see who it is that's standing so still */const dx=nose[0]-X,dz=nose[1]-Z,d=Math.hypot(dx,dz)||1,want=3.6+B.len+a.q*5;yaw=Math.atan2(-dx,-dz);if(d>want+.4&&Math.hypot(a.ox,a.oz)<14){a.ox+=dx/d*.7*dt;a.oz+=dz/d*.7*dt;rush=.7;}act=5;a.calm=5;}
  else{const o=Math.hypot(a.ox,a.oz);if(o>.02){if((a.calm=(a.calm||0)-dt)<0){const s=Math.min(o,(1.1+o*.06)*dt);a.ox-=a.ox/o*s;a.oz-=a.oz/o*s;if(!mv&&o>.4){yaw=Math.atan2(a.ox,a.oz);rush=1.1;act=0;}}else act=act||5;}}
  /* nobody gets walked through: room is made, sideways */
  if(ld<TWK[a.k].r+1.5&&look&&look[2]===0&&!a.ch){const dx=X-look[0],dz=Z-look[1],d=ld||.1,p=(TWK[a.k].r+1.5-d)*Math.min(1,dt*3);a.ox+=dx/d*p;a.oz+=dz/d*p;a.calm=2;}
  a.x=x+a.ox;a.z=z+a.oz;
  /* how high the ground is: asked for a stride ahead, not every frame */
  const step=a.px===undefined?9:Math.hypot(a.x-a.px,a.z-a.pz);if(a.y===undefined||step>1.3){const g=(X,Z)=>act===TWACT.soak||act===TWACT.wade||ttEdge(X,Z)<34?groundH(X,Z):(ttRaw(X,Z),TTF.e<14)?groundH(X,Z):Math.max(meshH(X,Z)??-1e9,groundH(X,Z)-.5);const y=g(a.x,a.z);a.slope=step<4&&step>.3?clamp((y-a.ty)/step,-.5,.5):a.slope||0;a.ty=y;a.px=a.x;a.pz=a.z;if(a.y===undefined||step>6)a.y=y;}
  a.y+=(a.ty-a.y)*Math.min(1,dt*(1.5+Math.max(v,rush)*1.1));let Y=0;
  if(a.yaw===undefined)a.yaw=yaw;else a.yaw+=angTo(a.yaw,yaw)*Math.min(1,dt*(rush>2||a.ch?5:h.k==='hippo'||a.k==='elephant'?1.4:2.4)*(mv||rush?1:.8));
  const go=mv&&!a.ch?v:0,sp=Math.max(go,rush),K=TWK[a.k];const amp=sp>.05?(K.amp||.3)*clamp(.45+.55*sp/h.v,.4,sp>4?1.35:1):0;a.amp+=(amp-a.amp)*Math.min(1,dt*6);a.wp=(a.wp+dt*sp/((K.D||1)*(a.s||1)*(sp>4?1.5:1))*6.2832)%6.2832;
  /* the head: eating, drinking, or up to see what you are */
  let nod=0,turn=.35*Math.sin(T*.21+a.ph*2)*Math.sin(T*.13+a.ph),curl=0,splay=0,pitch=mv||rush?Math.atan(a.slope)*.8:(a.pitch||0),flare=0,tup=0,lid=0;const up=ld<42&&look&&Math.sin(T*.16+a.ph*4)>(ld<16?-.35:.45),w=look?angTo(a.yaw,Math.atan2(-(look[0]-a.x),-(look[1]-a.z))):0;
  if(act===TWACT.graze)nod=B.nod*smooth(-.75,-.45,Math.sin(T*.19+a.ph*5))+.05*Math.sin(T*2.3+a.ph);else if(act===TWACT.drink&&N.f<8){nod=B.sip*smooth(-.8,-.5,Math.sin(T*.23+a.ph*5));if(a.k==='giraffe'){splay=.30*nod/B.sip;pitch=-.13*nod/B.sip;}}else if(act===TWACT.browse){nod=B.nod+.08*Math.sin(T*.5+a.ph);}
  if(up&&Math.abs(w)<2.3&&!mv){nod*=.12;turn=clamp(w,-1.05,1.05);splay*=.2;if(a.k==='giraffe'&&pitch<0)pitch*=.2;}
  if(h.k==='elephant'){const q=T*.32+a.ph*3;curl=act===TWACT.browse?-1.15*smooth(.1,.8,Math.sin(q))+.55*smooth(.2,.9,-Math.sin(q)):act===TWACT.drink&&N.f<8?-1.2*smooth(.2,.7,Math.sin(q*1.4))+.12:0;if(a.k==='calf')curl+=.35*Math.sin(T*2.1+a.ph)*smooth(.3,.8,Math.sin(T*.3+a.ph));flare=.10+.16*Math.sin(T*.9+a.ph);if(up)flare+=.25;if(a.ch){const q=a.ch.t;flare=.98;curl=q<1.4?2.2*smooth(0,.4,q):.9;turn=q>3.4?.5*Math.sin(q*7)*smooth(6,4,q):0;nod=-.12;}tup=rush>3?1.4:0;}
  if(a.k==='warthog')tup=(mv||rush)?2.75:.3;if(a.k==='giraffe'&&act===TWACT.browse)nod=-.16+.12*Math.sin(T*.4+a.ph);if(h.k==='pride'){if(up){turn=clamp(w,-1.1,1.1);}lid=act===TWACT.lie&&!up?smooth(.0,.5,Math.sin(T*.07+a.ph*3)):0;nod=act===TWACT.drink?nod:act===TWACT.lie?.10*lid:0;}
  if((a.bl=(a.bl??a.q*5)-dt)<0)a.bl=2.5+((a.wp*7.7+T*3.1)%4);if(a.bl<.13)lid=1;
  let k=a.k;if(act===TWACT.soak){/* up to the ears, and now and then all the way under */Y=-.10-.62*smooth(.55,.85,Math.sin(t*.09+a.ph*3));nod=-.10;const gy=TTHOLES[h.pan].y-1.18;if(a.y+Y<gy)Y=gy-a.y;}
  if(h.k==='pride'){const want=act===TWACT.lie&&!a.ox?1:0;a.lie=clamp(a.lie+Math.sign(want-a.lie)*dt/.9,0,1);if(a.lay===undefined){a.lay=1;a.lie=want;}if(a.lie>.97)k=a.k==='lion'?'lionlie':'lionesslie';else Y-=.36*a.lie*a.s;}
  if(h.k==='flamingo'&&!mv&&twH(a.i,a.cur+h.id)<.45)k='feeding';
  const e=Math.min(1,dt*(a.ch?6:2.3)+(dt?0:1));a.nod+=(nod-a.nod)*e;a.turn+=(turn-a.turn)*e;a.curl+=(curl-a.curl)*e;a.flare+=(flare-a.flare)*Math.min(1,e*1.6);a.tup+=(tup-a.tup)*Math.min(1,e*2);a.splay+=(splay-a.splay)*e;a.lid+=(lid-a.lid)*Math.min(1,dt*(a.bl<.13?40:6)+(dt?0:1));a.pitch=(a.pitch||0)+(pitch-(a.pitch||0))*Math.min(1,dt*2.5+(dt?0:1));
  /* lying down: the legs fold under it as the body comes down (splay below nothing, in the coat's shader) */
  if(h.k==='pride'){a.splay=k===a.k?-.36*a.lie/K.size:0;if(k===a.k&&a.lie>.05)a.tup=Math.max(a.tup,.7*a.lie);}
  const y0=a.y;a.y=y0+Y;const o=twPut(k,a,far*zoom);a.y=y0;a.Y=Y;a.seen=o;}

/* vultures: round and round over anything that might get interesting */
const twVulG=flyer({len:.78,fat:.80,span:2.35,chord:.50,tail:.17,fingers:.30,taper:3.2,col:(C,t,a)=>C.setRGB(.17,.125,.09).lerp(_Wh,t<.14?.55:t<.22?.75:0),wing:a=>new THREE.Color(.15,.11,.08).lerp(_Wh,a>.15&&a<.35?.22:0)}),twVulM=inst(twVulG,birdMat('twvul',1.6,.22,.75,.12),18);
const TWSKY=[[-6150,-3860,62,70,5],[-6760,-2900,55,85,4],[-5000,-700,70,60,4],[-7300,-4900,60,95,3]];
function twVultures(T,h,live,dt,cx,cz){twVulM.count=0;if(h>7.5&&h<18.6&&W.rain<.6)for(const[x,z,r,y,n]of TWSKY){if(Math.hypot(x-cx,z-cz)>2200)continue;const g=groundH(x,z);for(let k=0;k<n;k++){const w=(.105+.012*(k%3))*(k%2?1:1),a=T*w+k*2.1,R=r*(.55+.22*k),X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R,Y=g+y+k*7+5*Math.sin(T*.11+k*2);pose1(twVulM,X,Y,Z,Math.atan2(Math.sin(a),-Math.cos(a)),0,-.30,1.15);if(live&&!k)sighting('vulture',X,Y,Z,dt);}}
  twVulM.visible=twVulM.count>0;if(twVulM.count)twVulM.instanceMatrix.needsUpdate=true;}

/* ---- noises. Proper recordings by name if there are any, or something made up on the spot ---- */
const TWVC={trumpet:'elephant-trumpet',rumble:'elephant-rumble',roar:'lion-roar',grunt:'hippo-grunt',bark:'zebra-bark',monkey:'monkey-chatter',parrot:'macaw-squawk',tick:'jaguar-saw'},TWVV={trumpet:.5,monkey:.8,parrot:.8,rumble:1.4},_twVt={};   /* TWVV: how loud each recording should be */
function twVoice(k,x,y,z,vol){if(!audio||!audio.ac||W.mute||P.inside)return;const n=TWVC[k];if(SFX[n]){sfxAt(n,vol*(TWVV[k]||1),x,y,z,4);return;}const ac=audio.ac,t=ac.currentTime+.02;if(_twVt[k]&&t-_twVt[k]<2.5)return;_twVt[k]=t;
  const g=ac.createGain(),pan=makePanner(),F=ac.createBiquadFilter();setPos(pan,x,y,z);g.connect(pan);pan.connect(audio.sfxBus);F.connect(g);g.gain.value=0;const osc=(type,f,dur,a)=>{const o=ac.createOscillator();o.type=type;f.forEach(([u,q],i)=>i?o.frequency.exponentialRampToValueAtTime(q,t+u):o.frequency.setValueAtTime(q,t));const G=ac.createGain();G.gain.value=a;o.connect(G);G.connect(F);o.start(t);o.stop(t+dur+.1);return o;},env=L=>L.forEach(([u,q],i)=>i?g.gain.linearRampToValueAtTime(q*vol,t+u):g.gain.setValueAtTime(q*vol,t));
  if(k==='trumpet'){F.type='bandpass';F.frequency.value=900;F.Q.value=.8;osc('sawtooth',[[0,240],[.12,460],[.5,640],[1.0,560],[1.35,300]],1.4,.5);osc('sawtooth',[[0,243],[.12,470],[.5,655],[1.0,548],[1.35,280]],1.4,.4);env([[0,0],[.08,.35],[.5,.5],[1.05,.4],[1.4,0]]);}
  else if(k==='rumble'){F.type='lowpass';F.frequency.value=160;osc('sawtooth',[[0,31],[.8,36],[2.1,28]],2.2,.9);env([[0,0],[.4,.6],[1.5,.5],[2.2,0]]);}
  else if(k==='roar'){F.type='lowpass';F.frequency.value=420;osc('sawtooth',[[0,70],[.5,120],[1.4,85],[2.4,52]],2.5,.7);osc('sawtooth',[[0,73],[.5,131],[1.4,80],[2.4,50]],2.5,.6);env([[0,0],[.35,.5],[1.2,.45],[1.5,.12],[1.8,.35],[2.5,0]]);}
  else if(k==='grunt'){F.type='lowpass';F.frequency.value=300;osc('square',[[0,92],[.2,64]],1.6,.5);env([[0,0],[.05,.5],[.28,.05],[.45,.42],[.6,.04],[.75,.34],[.9,.03],[1.05,.25],[1.3,0]]);}
  else if(k==='bark'){F.type='bandpass';F.frequency.value=1100;F.Q.value=2;osc('sawtooth',[[0,520],[.10,900],[.2,430],[.4,520],[.5,860],[.62,400]],.7,.6);env([[0,0],[.05,.4],[.2,.05],[.42,.05],[.48,.35],[.64,0]]);}
  else if(k==='monkey'){F.type='bandpass';F.frequency.value=1700;F.Q.value=1.4;osc('triangle',[[0,700],[.09,1250],[.16,650],[.25,1300],[.33,700],[.42,1420],[.55,600]],.6,.9);env([[0,0],[.06,.4],[.15,.06],[.22,.4],[.32,.05],[.40,.42],[.58,0]]);}
  else if(k==='parrot'){F.type='bandpass';F.frequency.value=2100;F.Q.value=1.6;osc('sawtooth',[[0,900],[.10,1350],[.34,820]],.4,.5);osc('square',[[0,450],[.10,690],[.34,400]],.4,.3);env([[0,0],[.04,.34],[.22,.25],[.38,0]]);}
  else{F.type='bandpass';F.frequency.value=420;F.Q.value=1;osc('sawtooth',[[0,58],[1.8,50]],1.9,1);env([[0,0],[.1,.5],[.25,.05],[.45,.5],[.6,.05],[.8,.45],[.95,.05],[1.15,.4],[1.3,.04],[1.5,.3],[1.8,0]]);}}

/* ---- every frame ---- */
const twEyeX=()=>camera.matrixWorld.elements[12],twEyeZ=()=>camera.matrixWorld.elements[14],twZoom=()=>Math.tan(camera.fov*Math.PI/360)/.7265;      /* binoculars make far things near: they ask for finer bodies too */
const TWSEE={pride:'lion',flamingo:'ttflamingo'};
const TWDRAW=[];      /* others who put animals in the picture: fn(dt,live,t,T,cx,cz,zoom), called between the counting and the drawing */
function twTick(dt,live){const cx=twEyeX(),cz=twEyeZ(),x=bodyX(),z=bodyZ();if(x>-800||x<-15500){if(TWH.any){TWH.any=0;twClear();twSend();twVulM.visible=false;}return;}TWH.any=1;const p0=performance.now(),t=twT(),T=FX.time.value,zoom=twZoom();twClear();twCarve(LWT.on||!started?25:2.2);twRiders(dt);
  if(TWH.on){if((TWH.sc-=dt)<0||dt===0){TWH.sc=.5;TWH.near.length=0;for(const h of TWH.L){thAt(h.A[0],t);h.d=Math.hypot(TWN.x-cx,TWN.z-cz);if(h.d<TWK[h.A[0].k].at[2]+160)TWH.near.push(h);}TWH.near.sort((a,b)=>a.d-b.d);}
    let hit=null,hd=9;for(const h of TWH.near){let b=null,bd=1e9;for(const a of h.A){twBeast(a,dt,t,T,cx,cz,zoom);if(a.seen){if(a.far<bd&&a.k===h.A[0].k){bd=a.far;b=a;}const d=Math.hypot(a.x-x,a.z-z);if(d<hd&&d<TWK[a.k].r+4){hd=d;hit=a;}}}
      if(live&&b){const k=TWSEE[h.k]||h.k;sighting(k,b.x,b.y+(b.Y||0)+TWB[h.k].len*.5+.3,b.z,dt);}}
    if(hit&&TWH.solid&&live)twBump(hit,dt);
    if(live&&(TWH.call-=dt)<0){TWH.call=6+Math.random()*12;const h=TWH.near[Math.floor(Math.random()*Math.min(5,TWH.near.length))];if(h&&h.A[0].x!==undefined){const a=h.A[Math.floor(Math.random()*h.A.length)],nt=W.hour<6||W.hour>18.5,k={elephant:'rumble',hippo:'grunt',zebra:'bark',pride:nt?'roar':null}[h.k];if(k&&a.x!==undefined&&a.far<(k==='roar'?600:120))twVoice(k,a.x,a.y+1.2,a.z,k==='roar'?1.6:.7);}}
    twVultures(T,W.hour,live,dt,cx,cz);}
  for(const f of TWDRAW)f(dt,live,t,T,cx,cz,zoom);twSend();TWH.ms=lerp(TWH.ms,performance.now()-p0,.05);}
/* you can't ride through one. You don't fall off either: you just stop, and it looks at you */
function twBump(a,dt){if(DMR.on||P.inside||SHF.work)return;const K=TWK[a.k],r=K.r*(a.s||1)+(P.foot?.35:.75),ft=P.foot,O=ft?FT:P.pos,L=twLong(a);/* a long body: the nearest point along it */
  const fx=-Math.sin(a.yaw),fz=-Math.cos(a.yaw),u=clamp((O.x-a.x)*fx+(O.z-a.z)*fz,-L,L),dx=O.x-a.x-fx*u,dz=O.z-a.z-fz*u,d=Math.hypot(dx,dz)||.01;if(!ft){const vx=-Math.sin(P.yaw)*P.v,vz=-Math.cos(P.yaw)*P.v,in_=-(vx*dx+vz*dz)/d;if(in_>0&&d<r+7){const cap=Math.max(.0,(d-r)*2.6);if(in_>cap)P.v*=Math.max(0,1-(1-cap/in_)*Math.min(1,dt*9));}}
  if(d<r){O.x+=dx/d*(r-d);O.z+=dz/d*(r-d);if(!ft&&!(a.said>twNow()-20)){a.said=twNow();toast('You stop. '+(a.k==='elephant'?'It was always going to be you':'It doesn\'t'),'');}}}
const twLong=a=>Math.max(0,TWB[a.h?a.h.k:'zebra'].len-TWK[a.k].r)*(a.s||1),twNow=()=>FX.time.value;
TTTICKS.push(twTick);
