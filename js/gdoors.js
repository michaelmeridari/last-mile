/* ---------- garage doors: every home with somewhere dry for the bike can shut it ----------
   nvGarage and HX.shed (homes.js, nvhomes.js) leave HX.gdoor behind, and buildHomes hands it to gdMake:
     {x0,x1,z,h,c}            four boarded leaves that fold like a concertina, two to a side
     {x0,x1,z,h,c,slide:1}    the farm's barn: two big leaves on a rail
   E in front of them, on foot or from the saddle. They're solid where the leaves are, however far they've got, and they won't shut
   on a bike. GDR.mask has a bit for each building (set: shut), kept in this browser and sent along with your state (key GD);
   whoever touched one last is right, as with the doors indoors. */
const GDR={L:[],n:0,mask:0,near:null,show:false};
try{const a=JSON.parse(localStorage.getItem('lm-gdoors')||'null');if(Array.isArray(a)){GDR.n=Math.floor(num(a[0],0,1e9,0));GDR.mask=Math.floor(num(a[1],0,2**30,0));}}catch(_){}
const gdShut=d=>!!(GDR.mask>>d.i&1),gdKeep=()=>{try{localStorage.setItem('lm-gdoors',JSON.stringify([GDR.n,GDR.mask]));}catch(_){}};
const gdState=()=>GDR.n?[GDR.n,GDR.mask]:null;
function gdHeard(a){if(!Array.isArray(a))return;const n=Math.floor(num(a[0],0,1e9,0)),m=Math.floor(num(a[1],0,2**30,0));if(n>GDR.n||n===GDR.n&&m>GDR.mask){GDR.n=n;GDR.mask=m;gdKeep();}}
/* one leaf, its hinge at x 0, boarded, with a brace across the face that shows when it's shut (+z) */
function gdLeaf(W,H,col,grip){const p=new GB(),C=new THREE.Color(col),D=C.clone().multiplyScalar(.78),E=C.clone().multiplyScalar(1.14),n=Math.max(4,Math.round(W/.17));
  for(let k=0;k<n;k++)p.box(k*W/n+.004,.05,-.02,(k+1)*W/n-.004,H,.02,C.clone().multiplyScalar(.93+.14*hash2(k,7)),true);p.box(-.001,.06,-.014,W+.001,H-.01,.014,D,true);
  for(const y of[.16,H-.32])for(const s of[-1,1])p.box(.02,y,s*.028-.012,W-.02,y+.15,s*.028+.012,E,true);
  p.quad([.04,.31,.036],[.20,.31,.036],[W-.04,H-.32,.036],[W-.20,H-.32,.036],E);for(const y of[.20,H-.28])p.box(0,y,.036,Math.min(W*.6,.42),y+.05,.046,0x24262a,true);
  if(grip)for(const s of[-1,1]){const x=grip>0?W-.10:.10;p.box(x-.03,1.0,s*.045-.012,x+.03,1.26,s*.045+.012,0x24262a,true);p.box(x-.02,1.03,s*.075-.012,x+.02,1.23,s*.075+.012,0x24262a,true);}
  return p.build();}
function gdMake(B,o){if(!o)return;const g=new THREE.Group(),d={...o,B,i:HOMES.findIndex(h=>h.b===B.k),g,leaf:[]},w=o.x1-o.x0,mesh=(G,x,z)=>{const m=new THREE.Mesh(G,furnMat);m.castShadow=m.receiveShadow=true;m.position.set(x,0,z);return m;};
  if(o.slide){d.W=w/2+.06;for(const s of[-1,1]){const G=gdLeaf(d.W,o.h,o.c,1),m=mesh(G,0,o.z);if(s>0)m.scale.x=-1;g.add(m);d.leaf.push({m,s});}}
  else{d.W=w/4;for(const s of[-1,1]){const A=mesh(gdLeaf(d.W,o.h,o.c),0,0),C=mesh(gdLeaf(d.W,o.h,o.c,-s),0,0);g.add(A,C);d.leaf.push({A,C,s});}
    /* the rail they run along */const p=new GB();p.box(o.x0,o.h+.01,o.z-.05,o.x1,o.h+.05,o.z+.05,0x24262a,true);g.add(new THREE.Mesh(p.build(),furnMat));}
  d.k=gdShut(d)?1:0;gdPose(d);B.g.add(g);GDR.L.push(d);}
/* k: 0 open, 1 shut. Also works out what's solid: d.sol, boxes in the building's own metres */
function gdPose(d){const e=d.k*d.k*(3-2*d.k),W=d.W;d.sol=[];
  if(d.slide){for(const{m,s}of d.leaf){const m0=(d.x0+d.x1)/2,a=s<0?lerp(d.x0-W+.12,m0-W,e):lerp(d.x1+W-.12,m0+W,e);m.position.x=a;d.sol.push(s<0?[a,a+W,d.z-.06,d.z+.06]:[a-W,a,d.z-.06,d.z+.06]);}return;}
  const op=Math.acos(Math.min(.9,.10/W)),t=op*(1-e),c=Math.cos(t)*W,q=Math.sin(t)*W;d.out=q;
  for(const{A,C,s}of d.leaf){const x=s<0?d.x0:d.x1;
    /* the far side's two are the same leaves turned about, so the braces always face the yard */
    if(s<0){A.position.set(x,0,d.z);A.rotation.y=-t;C.position.set(x+c,0,d.z+q);C.rotation.y=t;}
    else{A.position.set(x-c,0,d.z+q);A.rotation.y=t;C.position.set(x-2*c,0,d.z);C.rotation.y=-t;}
    d.sol.push(s<0?[x-.02,x+2*c,d.z-.04,d.z+q+.03]:[x-2*c,x+.02,d.z-.04,d.z+q+.03]);}}
/* is there a bike, or somebody's toes, where they'd shut? */
function gdBlock(d){const lap=(x,z,r)=>{const[a,b]=toLocal(d.B,x,z);return a>d.x0-.2&&a<d.x1+.2&&b>d.z-r&&b<d.z+(d.slide?.3:d.W*.75)+r;},bike=(x,z,yaw)=>[-1.05,-.5,0,.5,1.05].some(q=>lap(x-Math.sin(yaw)*q,z-Math.cos(yaw)*q,.32));
  if(AB.bike<0&&bike(P.pos.x,P.pos.z,P.yaw))return P.foot?'Your bike\'s in the way':'You\'re in the way';
  for(const m of COOP.mates.values()){if(bike(m.s.x,m.s.z,m.s.yaw))return m.name+'\'s bike is in the way';if(m.s.foot){const[a,b]=toLocal(d.B,m.fx,m.fz);if(a>d.x0&&a<d.x1&&Math.abs(b-d.z)<.45)return m.name+' is in the way';}}
  if(P.foot){const[a,b]=toLocal(d.B,FT.x,FT.z);if(a>d.x0&&a<d.x1&&Math.abs(b-d.z)<.40)return'You\'re stood in the doorway';}return'';}
function gdNear(){if(!GDR.L.length||HM.cur||CINE.sit||AB.bike>=0&&!P.foot||P.job&&P.job.at==='hand')return null;const x=bodyX(),z=bodyZ();
  for(const d of GDR.L){if(Math.abs(d.B.x-x)>40||Math.abs(d.B.z-z)>40||Math.abs((P.foot?FT.y??d.B.y:P.pos.y)-d.B.y)>2)continue;const[a,b]=toLocal(d.B,x,z),qx=clamp(a,d.x0,d.x1)-a,qz=d.z-b,D=Math.hypot(qx,qz);
    if(!P.foot){if(D<6&&P.v<(gdShut(d)?4:.6))return d;continue;}
    if(D>(d.slide?2.6:2.2))continue;const fx=-Math.sin(FT.yaw),fz=-Math.cos(FT.yaw),u=fx*d.B.rx+fz*d.B.rz,v=fx*d.B.ox+fz*d.B.oz;if(D<.5||(qx*u+qz*v)/D>.45)return d;}
  return null;}
const gdWord=d=>'E: '+(gdShut(d)?'Open':'Shut')+' the '+(d.slide?'barn':d.B.nv||d.B.k in NVPLANS?'garage':'shed')+' doors';
function gdPrompt(pr,live){GDR.near=live?gdNear():null;GDR.show=!!GDR.near&&!/E: |Hold /.test(pr);return GDR.show?(pr.startsWith('B:')?pr.split('  \u00b7  ')[0]+'  \u00b7  ':'')+gdWord(GDR.near):pr;}
function gdUse(){const d=GDR.near;if(!d||!GDR.show||gdNear()!==d)return false;if(!gdShut(d)){const w=gdBlock(d);if(w){toast(w,'They won\'t shut on it');return true;}}
  GDR.n=Math.min(1e9,GDR.n+1);GDR.mask^=1<<d.i;gdKeep();const[x,z]=toWorld(d.B,(d.x0+d.x1)/2,d.z);sfxAt('step-wood',1.3,x,d.B.y+1.2,z);d.say=1;return true;}
/* every frame. Called by updateHomes */
function gdTick(dt){for(const d of GDR.L){const t=gdShut(d)?1:0;if(d.k===t)continue;const far=Math.hypot(d.B.x-bodyX(),d.B.z-bodyZ())>120;d.k=far?t:t>d.k?Math.min(1,d.k+dt/1.25):Math.max(0,d.k-dt/1.25);gdPose(d);
    if(d.k===t&&!far){const[x,z]=toWorld(d.B,(d.x0+d.x1)/2,d.z);sfxAt('step-wood',.9,x,d.B.y+1.2,z);}}}
{const f=collideWorld;collideWorld=(x,z,R,y)=>{const c=f(x,z,R,y);for(const d of GDR.L){const B=d.B;if(Math.abs(B.x-c.x)>32||Math.abs(B.z-c.z)>32||y!==undefined&&(y<B.y-1||y>B.y+3))continue;
    const[a,b]=toLocal(B,c.x,c.z),[p,q]=hPush(d.sol,a,b,R),l=Math.hypot(p-a,q-b);if(l<1e-6)continue;[c.x,c.z]=toWorld(B,p,q);const u=(p-a)/l,v=(q-b)/l;c.hit={nx:u*B.rx+v*B.ox,nz:u*B.rz+v*B.oz};}return c;};}
