/* ================= a crossing as ferry crew =================
   Kestrel Bay to Selkie Isle and back, on the boats that go anyway (ferry.js). Nothing about the ferry changes for anybody
   who's just travelling: she leaves when she leaves, and the crew keep up with her.
   Everything goes by u, the seconds since our boat tied up at Kestrel Bay: FC_DO says which job falls due when, so both of you
   have the same list. A job on shift.js. In this file, in order: the list, the boat's own fittings, the hut on the quay, the cars,
   the benches (waving, ropes, the crew post), the lookout, the job itself.
   FC.D is what the two of you share: which boat, when, and where every car has got to. Only whoever's waving changes it. */
const FC={D:null,sh:mrFrame(0,0,0,0),cars:[],t:0,rope:0,ask:null,tone:null,pax:null,seen:0};
/* k what, at and till in seconds of u, n what it's called, leg which way we're going */
/* FC_L: how long one way takes, tied up and all. FERRY_T in ferry.js */
const FC_L=FERRY_T.cycle/2,FC_UP=FERRY_T.dock;
const FC_LEG=[{k:'load',at:.5,till:76,n:'Wave them aboard'},{k:'ramp',at:20,till:88,n:'Close the ramp'},{k:'call',at:90,till:150,n:'Make the announcement'},{k:'look',at:146,till:262,n:'Watch for orcas'},{k:'horn',at:180,till:226,n:'Greet the other boat'},{k:'moor',at:292,till:350,n:'Throw the line and make fast'},{k:'off',at:320.4,till:368,n:'Wave them off'}];
/* going home the five we brought have to get off before the next three get on, so the loading starts late */
const FC_DO=[{k:'tix',at:-999,till:.5,n:'Check the tickets in the queue',leg:0},...FC_LEG.map(q=>({...q,leg:0})),...FC_LEG.map(q=>({...q,leg:1,at:q.at+FC_L+(q.k==='load'?20:0),till:q.till+FC_L}))];
const FC_END=692,FC_Q=BOATS[0].A,FC_B=BOATS[0].B;
const fcOn=()=>SHF.on&&SHF.on.job.id==='ferry'?SHF.on:null;
function fcShift(){const S=fcOn();if(S)return S;const m=shiftMates(shiftJob('ferry'))[0];if(!m)return null;if(!FC.sp||FC.sp.key!==m.s.key)FC.sp={key:m.s.key,tk:[]};m.s.tk=FC.sp.tk;return m.s;}
const fcNow=()=>ferryNow(W.hour),fcU=D=>((fcNow()-D.u0+2880)%1920+1920)%1920-960;
/* the quay she's at, or on her way to; which end of the boat is the shore end there; and the way we're heading, all along z */
const fcLeg=u=>u<FC_L?0:1,fcAt=(u,D)=>u<200||u>=520?FC_Q:FC_B,fcEnd=q=>-q.dir,fcHead=leg=>leg?FC_B.dir:FC_Q.dir;
const fcQ=(q,lx,lz)=>[q.x+lx*(q.dir>0?1:-1),q.z0+lz*q.dir];
/* ---- who's coming with us ---- */
const FC_CARS=[['hatch',1],['saloon',1.3],['estate',1.5],['suv',1.9],['van',2.6],['pickup',2.2],['sports',.9]],FC_LINES=['"Is it rough out there? Tell me it isn\'t rough."','"Do I have to stay in the car? I\'d like to stay in the car."','"The dog has his own ticket. He insisted."','"I\'ve been up since four. For the view."','"Which side do the orcas sit?"','"We\'re moving house. This is the third trip. It\'s mostly lamps."','"I get seasick on a waterbed, just so you know."','"Is the café open? That\'s really the only question."','"Don\'t shut the boot too hard, there\'s a cello."','"My sister lives on the island. I haven\'t told her I\'m coming."'];
/* one car: its sort, where it has got to (0 in the queue, 1 on the way to its place or in it, 2 off or on the way off), its place (0 to 5), when, and whether its ticket's been seen */
const fcCar=(n)=>({n,st:0,pl:0,t:0,tk:0});
const FC_PLACE=[[-1,6.5],[-1,0],[-1,-6.5],[1,6.5],[1,0],[1,-6.5]];   /* side, and how far forward */
const fcPack=D=>c2(D.v)+c1(D.by)+c1(D.b)+c2(D.u0*4)+c2((D.s0+700)*4)+D.cars.map(c=>c1(c.n)+c1(c.st*10+c.pl)+c2((c.t+700)*4)+c1(c.tk)).join('');
function fcUnpack(s){if(typeof s!=='string'||s.length<8)return null;const D={v:d2(s,0),by:d1(s,2),b:d1(s,3)%2,u0:d2(s,4)/4,s0:d2(s,6)/4-700,cars:[]};for(let i=8;i+4<s.length&&D.cars.length<8;i+=5){const q=d1(s,i+1);D.cars.push({n:d1(s,i)%FC_CARS.length,st:Math.min(2,Math.floor(q/10)),pl:Math.min(5,q%10),t:d2(s,i+2)/4-700,tk:d1(s,i+4)?1:0});}return D;}
const fcTouch=()=>{const S=fcOn();if(!S||!FC.D)return;FC.D.v++;FC.D.by=S.slot;shiftDirty();};
/* which cars belong to which leg: five going out, three coming back */
const fcMine=(D,leg)=>D.cars.map((c,i)=>i).filter(i=>(i>=5?1:0)===leg);
function fcStart(){const now=fcNow();let b=0,w=1e9;for(const o of BOATS){const C=FERRY_T.cycle,T=((now+o.k*FC_L)%C+C)%C,q=C-T;if(q>=32&&q<w){w=q;b=o.k;}}const S=fcOn(),r=mulberry(shiftHash(S.key));FC.D={v:1,by:S.slot,b,u0:(now+w)%1920,s0:-w,cars:Array.from({length:8},()=>fcCar(Math.floor(r()*FC_CARS.length)))};shiftDirty();}

/* ================= the boat's own fittings ================= a cleat, a crew post and a coil at each end, on both boats */
const FCP={post:[-7.35,26.9],cleat:[-6.55,29.6],rope:[-5.95,28.55],mark:[-3.15,25.2],deck:.0};
{const g=new GB(),l=new GB(),NAVY=0x213f5e,ORG=0xe8812a,CR=0xefe8d6,DK=0x24282d,BR=0xc9a24a,Y=QUAY_H;
 for(const e of[-1,1]){const pz=e*FCP.post[1],px=FCP.post[0];
  /* the post: a slanted desk on a column. You stand on its inboard side and look out to sea over it */
  g.box(px-.16,Y,pz-.30,px+.10,Y+.82,pz+.30,NAVY);g.box(px-.165,Y+.10,pz-.305,px+.105,Y+.16,pz+.305,ORG,true);const T=(x,z,h)=>[px+x,Y+h,pz+z];g.quad(T(.20,.42,.86),T(.20,-.42,.86),T(-.22,-.42,1.04),T(-.22,.42,1.04),DK);g.quad(T(-.22,.42,1.04),T(-.22,-.42,1.04),T(-.22,-.42,.80),T(-.22,.42,.80),NAVY);g.quad(T(.20,-.42,.86),T(.20,.42,.86),T(.20,.42,.78),T(.20,-.42,.78),NAVY);for(const s of[-1,1]){const A=[T(.20,s*.42,.78),T(-.22,s*.42,.80),T(-.22,s*.42,1.04),T(.20,s*.42,.86)];s>0?g.quad(A[3],A[2],A[1],A[0],NAVY):g.quad(A[0],A[1],A[2],A[3],NAVY);}
  /* little brass plates and lamps on it */
  for(const z of[-.27,0,.27])g.cbox(px+.13,Y+.895,pz+z,.05,.012,.16,BR,true);for(let k=0;k<3;k++)l.cbox(px-.17,Y+1.025,pz-.08+k*.08,.03,.02,.03,k===1?new THREE.Color(.4,1,.6):new THREE.Color(1,.7,.35),true);
  /* the cleat, and the line coiled down beside it */
  {const[x,z0]=FCP.cleat,z=e*z0;g.box(x-.16,Y,z-.24,x+.16,Y+.05,z+.24,0x55596a,true);for(const s of[-1,1])g.tube([x,Y+.04,z+s*.09],[x,Y+.17,z+s*.09],.035,.03,8,0x8b9196);g.tube([x,Y+.19,z-.27],[x,Y+.19,z+.27],.030,.030,8,0x8b9196,true);for(let k=0;k<5;k++)g.geo(new THREE.TorusGeometry(.26-.012*k,.022,6,26),k%2?0xe6dcb8:0xd2c69c,new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x+.62,Y+.025+k*.034,z-e*.72));}}
 for(const b of BOATS){const m=new THREE.Mesh(g.build(),boatPaint);m.castShadow=true;b.g.add(m,new THREE.Mesh(l.build(),boatLamp));}}

/* ================= the hut on the quay, and the bollards ================= */
const FCH={};
{const q=FC_Q;[FCH.x,FCH.z]=fcQ(q,13.2,q.len-13);FCH.y=QUAY_H;const s=q.dir>0?1:-1,g=new GB(),l=new GB(),yaw=q.dir>0?0:Math.PI,NAVY=0x213f5e,ORG=0xe8812a,CR=0xefe8d6;g.at(FCH.x,FCH.y,FCH.z,yaw);l.at(FCH.x,FCH.y,FCH.z,yaw);
 /* local: +z out to sea, the hatch looks along -x at the lanes */
 g.box(-1.7,0,-2.0,1.7,.12,2.0,0x8f8b80);for(const[a,b,c,d]of[[1.55,-1.9,1.7,1.9],[-1.6,-1.9,1.7,-1.76],[-1.6,1.76,1.7,1.9]])g.box(a,.12,b,c,2.5,d,CR);g.box(-1.6,.12,-1.9,-1.46,1.0,.6,CR);g.box(-1.6,2.1,-1.9,-1.46,2.5,1.9,CR);g.box(-1.6,.12,.6,-1.46,2.5,.72,CR);g.box(-1.72,1.0,-1.85,-1.30,1.06,.65,0x9a6a40,true);g.box(-1.63,.12,-1.93,1.73,.5,-1.88,NAVY);g.box(1.68,.12,-1.93,1.73,.5,1.93,NAVY);g.box(-1.63,.12,1.88,1.73,.5,1.93,NAVY);
 g.box(-2.2,2.5,-2.25,2.0,2.66,2.25,NAVY,true);g.box(-2.24,2.52,-2.29,2.04,2.58,2.29,ORG,true);
 g.box(.9,.12,-1.7,1.5,.95,1.6,0x9a6a40);g.tube([1.2,.95,-.9],[1.2,1.2,-.9],.12,.11,12,0xb9bec4,true);for(let k=0;k<4;k++)g.tube([1.1,.95,-.2+k*.22],[1.1,1.05,-.2+k*.22],.04,.045,8,[0xc8322a,CR,NAVY,ORG][k],true);for(let k=0;k<3;k++)g.geo(new THREE.TorusGeometry(.20,.05,6,16),k===1?CR:ORG,new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(1.52,1.8,-1.1+k*.55));for(let k=0;k<2;k++)g.box(1.36,1.1,1.0+k*.36,1.54,2.0,1.28+k*.36,k?0xe8b23a:0xe8812a,true);
 l.cbox(0,2.44,-.4,1.2,.05,.2,new THREE.Color(1,1,1),true);
 const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=m.receiveShadow=true;scene.add(m,new THREE.Mesh(l.build(),boatLamp));addRect(FCH.x,FCH.z,1.7,1.95,0);addRoof(FCH.x,FCH.z,2.1,2.25,0);
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.9,.42),new THREE.MeshLambertMaterial({map:signTex('FERRY CREW','#f6efdc','#213f5e'),emissive:0x222222}));{const a=-1.63*s;sg.position.set(FCH.x+a,FCH.y+2.30,FCH.z-.6*s*0);sg.rotation.y=-s*Math.PI/2;}scene.add(sg);FCH.sign=sg;
 FCH.L=(x,z)=>[(x-FCH.x)*s,(z-FCH.z)*s];FCH.W=(a,b)=>[FCH.x+a*s,FCH.z+b*s];
 /* Morag, outside, with a clipboard and an opinion */
 const M=FCH.crew=crowd(BODY.staff,pplMat,1);M.count=1;scene.add(M);{const[x,z]=FCH.W(-2.55,-.5);FCH.mx=x;FCH.mz=z;putPerson(M,0,{kind:'staff',top:0x213f5e,leg:0x1c2230,hair:0x9a3c1c,skin:.2,size:.98,phase:2.1,va:{x:4,y:0,z:1,w:1,s:.98}},x,QUAY_H,z,s*Math.PI/2,0,3);}
 /* a bollard for our line at each quay, and somebody to catch it */
 const p=new GB();for(const q of QUAYS){const z=q.z1-q.dir*1.45,x=q.x-7.2;p.tube([x,QUAY_H,z],[x,QUAY_H+1.15,z],.17,.15,12,0x2a2d31,true);p.tube([x-.32,QUAY_H+.98,z],[x+.32,QUAY_H+.98,z],.06,.06,8,0x2a2d31,true);p.tube([x,QUAY_H+1.12,z],[x,QUAY_H+1.17,z],.22,.20,12,0xe8b23a,true);addCirc(x,z,.22);}const pm=new THREE.Mesh(p.build(),furnMat);pm.castShadow=true;scene.add(pm);
 const D=FCH.dock=crowd(BODY.casual,pplMat,2);D.count=2;QUAYS.forEach((q,i)=>putPerson(D,i,{kind:'casual',top:0xe8822a,leg:0x23304a,hair:[0x4a3222,0x9a9690][i],skin:[.3,.1][i],size:1.03,phase:i},q.x-8.1,QUAY_H,q.z1-q.dir*1.6,q.dir>0?Math.PI:0,0,0));scene.add(D);
 FCH.way={name:'Ferry crew hut, Kestrel Bay',type:'harbour',x:FC_Q.x,z:FC_Q.z0,y:QUAY_H};}

/* ================= the cars ================= */
/* a point t metres along a line of points, and which way it's going there */
function fcAlong(P_,t){for(let i=1;i<P_.length;i++){const a=P_[i-1],b=P_[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(t<=l||i===P_.length-1){const k=l?clamp(t/l,0,1):1;return[lerp(a[0],b[0],k),lerp(a[1],b[1],k),(b[0]-a[0])/(l||1),(b[1]-a[1])/(l||1),i===P_.length-1&&t>=l];}t-=l;}}
const fcLen=P_=>P_.slice(1).reduce((q,p,i)=>q+Math.hypot(p[0]-P_[i][0],p[1]-P_[i][1]),0);
/* round the corners of a path, twice over */
const fcSmooth=P_=>{for(let n=0;n<2;n++){const o=[P_[0]];for(let i=1;i<P_.length-1;i++){const a=P_[i-1],b=P_[i],c=P_[i+1],f=(p,q,k)=>[lerp(p[0],q[0],k),lerp(p[1],q[1],k)],la=Math.hypot(b[0]-a[0],b[1]-a[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]);o.push(f(b,a,Math.min(.3,2.6/la)),f(b,c,Math.min(.3,2.6/lc)));}o.push(P_[P_.length-1]);P_=o;}return P_;};
const FC_V=5.2;
/* where car i is at u: {x,z,yaw,v,on: it's on the boat, gone} */
function fcWhere(D,i,u,o){const c=D.cars[i],leg=i>=5?1:0,q=leg?FC_B:FC_Q,to=leg?FC_Q:FC_B,k=leg?i-5:i,h=q.dir,b=BOATS[D.b],s=h>0?1:-1;o=o||{};o.gone=false;o.on=false;o.v=0;const qx=q.x+(k%2?6.75:2.25)*s,qz=q.z0+(q.len-17.5-(k>>1)*6.9)*h,bz=q.z1+h*(BOAT.L+BOAT.ramp),P1=FC_PLACE[c.pl],sx=P1[0]*5.15,sz=P1[1]*h;
  if(c.st===0){const t0=leg?FC_L+6:D.s0,t=(u-t0-k*1.1)*7,L=70,d=Math.min(L,Math.max(0,t));if(leg&&u<FC_L+6){o.gone=true;return o;}const e=L-d,f=e<8?e*e/16+e*.5:e;o.x=qx;o.z=qz-h*Math.max(0,f);o.yaw=h>0?Math.PI:0;o.v=d<L?5:0;if(o.z*h<q.z0*h-30)o.gone=true;return o;}
  if(c.st===1){const Q=fcSmooth([[qx,qz],[q.x,q.z1-h*5],[q.x,bz-h*20],[q.x+(sx)*.12,bz+sz-h*7.5],[q.x+sx,bz+sz-h*1.6],[q.x+sx,bz+sz]]),t=u-c.t,L=fcLen(Q),d=t*FC_V,e=L-d,a=fcAlong(Q,Math.min(L,e<6?L-Math.max(0,6-(d-(L-6)))*Math.max(0,6-(d-(L-6)))/12*(d<L+6?1:0):d));
    if(d>=L+6||u>FC_UP+11&&!leg||u>FC_L+FC_UP+11&&leg){o.x=b.x+sx;o.z=b.z+sz;o.yaw=h>0?Math.PI:0;o.on=true;return o;}o.x=a[0];o.z=a[1];o.yaw=Math.atan2(-a[2],-a[3]);o.v=FC_V;o.on=(o.z-q.z1)*h>5;return o;}
  /* off at the other side, along the quay on the coming-off side, and away */
  const bz2=to.z1+to.dir*(BOAT.L+BOAT.ramp),m=to.dir>0?1:-1,R=fcSmooth([[to.x+sx,bz2+sz],[to.x+sx*.9,bz2+sz+h*1.5],[to.x,bz2+sz+h*9],[to.x,to.z1-to.dir*5],[to.x-4.6*m,to.z1-to.dir*17],[to.x-4.6*m,to.z0+to.dir*4]]),d=Math.max(0,(u-c.t))*5.8,a=fcAlong(R,d*Math.min(1,.45+d*.04));o.x=a[0];o.z=a[1];o.yaw=Math.atan2(-a[2],-a[3]);o.v=5.8;o.on=(a[1]-to.z1)*to.dir>0;if(a[4])o.gone=true;return o;}
/* the last one that's still on the move between the queue and its place, or its place and the ramp */
const fcBusy=(D,u,off)=>D.cars.some(c=>c.st===(off?2:1)&&u-c.t<(off?2.5:3.1)&&u>=c.t);
const fcTilt=D=>{let m=0;D.cars.forEach((c,i)=>{if(c.st===1)m+=FC_PLACE[c.pl][0]*FC_CARS[c.n][1];});return m;};
const _fcw={};
function fcCarsDraw(D,u,dt){const near=Math.abs(bodyX()-FC_Q.x)<420;for(let i=0;i<D.cars.length;i++){const c=D.cars[i];let v=FC.cars[i];if(!v||v.n!==c.n){if(v)scene.remove(v.mesh);v=FC.cars[i]={mesh:new THREE.Group(),n:c.n,yaw:0};const s=seed;seed=4000+i*77+c.n;makeOwnCar(v,FC_CARS[c.n][0]);seed=s;scene.add(v.mesh);}
    const w=fcWhere(D,i,u,_fcw),m=v.mesh,d=Math.hypot(w.x-bodyX(),w.z-bodyZ());m.visible=near&&!w.gone&&d<260;if(!m.visible)continue;let e=w.yaw-v.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));v.yaw=Math.abs(e)>1.5?w.yaw:v.yaw+e*Math.min(1,dt*6);const b=BOATS[D.b];m.position.set(w.x,QUAY_H+.015+(w.on?b.y:0),w.z);m.rotation.y=v.yaw;v.v=lerp(v.v||0,w.v,Math.min(1,dt*3));for(const[a,r]of v.axles)a.rotation.x-=v.v*dt/r;v.pool.visible=FX.night.value>.08&&w.v>0;v.x=w.x;v.z=w.z;
    /* you can't walk through them */
    if(P.foot&&fcOn()&&!SHF.work&&d<4){const sy=Math.sin(m.rotation.y),cy=Math.cos(m.rotation.y),dx=FT.x-w.x,dz=FT.z-w.z,lx=dx*cy-dz*sy,lz=dx*sy+dz*cy,ex=1.15-Math.abs(lx),ez=(v.halfLen||2.2)+.25-Math.abs(lz);if(ex>0&&ez>0){const k=Math.sign(lx||1)*ex;FT.x+=cy*k;FT.z-=sy*k;}}}}
const fcCarsHide=()=>{for(const v of FC.cars)if(v)v.mesh.visible=false;};

/* ================= what the crew hold and pull ================= */
const fcMesh=(f,m)=>{const g=new GB();f(g);const q=new THREE.Mesh(g.build(),m||boatPaint);q.frustumCulled=false;q.castShadow=true;return q;};
FC.wand=fcMesh(g=>{g.tube([0,-.07,0],[0,.05,0],.017,.017,8,0x23262c,true);g.tube([0,.05,0],[0,.40,0],.021,.019,10,0xff8a2a,true);g.tube([0,.40,0],[0,.42,0],.019,.008,10,0xffd08a,true);});FC.glow=fcMesh(g=>g.tube([0,.06,0],[0,.41,0],.026,.024,10,0xffffff,true),new THREE.MeshBasicMaterial({color:0xff7a20,transparent:true,opacity:.35,depthWrite:false}));FC.wand.add(FC.glow);
FC.coil=fcMesh(g=>{for(let k=0;k<4;k++)g.geo(new THREE.TorusGeometry(.13-.006*k,.014,6,22),k%2?0xe6dcb8:0xd2c69c,new THREE.Matrix4().makeRotationZ(.12*k).setPosition(0,-.12,.012*k-.02));g.tube([0,-.30,0],[0,-.38,0],.032,.032,8,0xe8812a,true);});
FC.lever=fcMesh(g=>{g.tube([0,0,0],[0,.30,0],.014,.012,8,0xb9bec4);g.geo(new THREE.SphereGeometry(.034,12,9),0xc4281e,new THREE.Matrix4().setPosition(0,.31,0));});
FC.mic=fcMesh(g=>{g.tube([0,0,0],[0,.015,0],.05,.045,14,0x23262c,true);g.tube([0,.015,0],[.05,.20,0],.008,.008,6,0x8b9196);g.tube([.05,.20,0],[.075,.245,0],.022,.026,10,0x2a2d31,true);});
FC.pull=fcMesh(g=>{g.tube([0,0,0],[0,.07,0],.012,.012,8,0xc9a24a);g.tube([0,.075,-.055],[0,.075,.055],.016,.016,8,0x9a6a40,true);g.tube([0,.0,0],[0,.012,0],.035,.03,12,0xc9a24a,true);});
FC.lamps=[0,1,2].map(()=>fcMesh(g=>g.tube([0,0,0],[0,.014,0],.016,.013,12,0xffffff,true),new THREE.MeshBasicMaterial({color:0x333333})));
FC.boardC=document.createElement('canvas');FC.boardC.width=FC.boardC.height=256;FC.clip=new THREE.Group();{const b=fcMesh(g=>{g.box(-.125,-.155,-.008,.125,.155,0,0x7a5230,true);g.box(-.045,.135,-.002,.045,.165,.012,0xb9bec4,true);}),t=new THREE.CanvasTexture(FC.boardC);t.anisotropy=4;FC.clipT=t;const p=new THREE.Mesh(new THREE.PlaneGeometry(.225,.27),new THREE.MeshBasicMaterial({map:t,color:0xe0dace}));p.position.z=.002;FC.clip.add(b,p);}
/* a rope between two points, with as much belly as there is slack */
FC.line=(()=>{const n=16,m=6,g=new THREE.BufferGeometry(),I=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*m*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array((n+1)*m*3),3));const c=new Float32Array((n+1)*m*3);for(let i=0;i<c.length;i+=3)c.set((i/3/m|0)%2?[.90,.86,.72]:[.80,.74,.58],i);g.setAttribute('color',new THREE.BufferAttribute(c,3));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m);}g.setIndex(I);const q=new THREE.Mesh(g,boatPaint);q.frustumCulled=false;
  q.put=(A,B,sag)=>{const P_=g.attributes.position,N=g.attributes.normal,dx=B[0]-A[0],dz=B[2]-A[2],l=Math.hypot(dx,dz)||1,ux=-dz/l,uz=dx/l;for(let i=0;i<=n;i++){const t=i/n,x=A[0]+dx*t,y=lerp(A[1],B[1],t)-sag*4*t*(1-t),z=A[2]+dz*t;for(let j=0;j<m;j++){const a=j/m*6.2832,c=Math.cos(a),s=Math.sin(a),k=i*m+j;P_.setXYZ(k,x+ux*c*.020,y+s*.020,z+uz*c*.020);N.setXYZ(k,ux*c,s,uz*c);}}P_.needsUpdate=N.needsUpdate=true;};return q;})();
FC.ringM=new THREE.Mesh(new THREE.RingGeometry(.06,.078,28),new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,depthTest:false,side:THREE.DoubleSide}));FC.ringM.renderOrder=6;
FC.things=[FC.wand,FC.coil,FC.lever,FC.mic,FC.pull,...FC.lamps,FC.clip,FC.line,FC.ringM];for(const m of FC.things){m.visible=false;scene.add(m);}
/* six passengers who come to the rail when there's something to see */
FC.pax=crowd(BODY.coat,pplMat,6);FC.pax.visible=false;scene.add(FC.pax);FC.paxT=0;{const r=mulberry(61);FC.paxL=Array.from({length:6},()=>look(r,{kind:'coat'}));}
/* the clipboard: her deck from above, who's on it, and which way she's leaning */
function fcClip(D){const m=fcTilt(D),sg=D.cars.map(c=>c.st+'/'+c.pl).join()+D.v;if(FC.clipS===sg)return;FC.clipS=sg;const g=FC.boardC.getContext('2d');g.fillStyle='#f6f0dc';g.fillRect(0,0,256,256);g.fillStyle='#213f5e';g.textAlign='center';g.textBaseline='middle';g.font='800 21px Rubik, sans-serif';g.fillText(BOATS[D.b].name,128,20);
  g.strokeStyle='#213f5e';g.lineWidth=4;g.beginPath();g.moveTo(70,60);g.quadraticCurveTo(128,26,186,60);g.lineTo(186,178);g.quadraticCurveTo(128,204,70,178);g.closePath();g.stroke();const W_=SHF.work,cy=W_&&Math.cos(W_.sh.g.rotation.y+W_.yaw)>0?1:-1;for(let k=0;k<6;k++){const p=FC_PLACE[k],i=D.cars.findIndex(c=>c.st===1&&c.pl===k),x=128+p[0]*cy*34,y=74+(k%3)*36;g.strokeStyle='#b8ae90';g.lineWidth=2;g.strokeRect(x-15,y-14,30,29);if(i>=0){const w=FC_CARS[D.cars[i].n][1];g.fillStyle=w>2?'#c4582a':w>1.4?'#e0a030':'#4a9a5a';g.fillRect(x-13,y-12,26,25);}}
  /* the level: a bar on a pivot */
  g.save();g.translate(128,226);g.rotate(clamp(m*cy*.075,-.34,.34));g.fillStyle=Math.abs(m)<1.2?'#3f8a4a':Math.abs(m)<3?'#d08a20':'#c4281e';g.fillRect(-78,-5,156,9);g.restore();g.fillStyle='#213f5e';g.beginPath();g.moveTo(128,226);g.lineTo(118,248);g.lineTo(138,248);g.fill();FC.clipT.needsUpdate=true;}

/* ================= the benches ================= */
/* x, z and the way you face in the boat's own space, for the end she's tied up at (e). They go along with her: FC.sh is moved each frame */
function fcSpot(id,e){if(id==='M'){return[-3.15,e*25.2,Math.atan2(-3.15,-e*10.8)];}if(id==='O')return[-3.15,e*25.2,Math.atan2(-3.15,e*15)];if(id==='L')return[-6.22,e*28.95,Math.atan2(.12,-e)];return[-7.08,e*26.9,Math.PI/2];}
const fcTask=k=>{const S=fcOn();if(!S)return null;return openTickets().find(T=>FC_DO[T.i]&&FC_DO[T.i].k===k)||null;};
const fcSay=l=>toast('Morag',l);
function fcGo(id){const D=FC.D,b=BOATS[D.b],u=fcU(D),q=id==='L'||id==='M'||id==='O'?fcAt(u,D):null,e=q?fcEnd(q):Math.sign(FT.z-b.z)||1,[x,z,yaw]=fcSpot(id,e);FC.e=e;fcFrame(b);
  return id==='L'?fcRope(x,z,yaw,e):id==='P'?fcPost(x,z,yaw,e):fcWave(x,z,yaw,id==='O');}
const fcFrame=b=>{FC.sh.x=b.x;FC.sh.z=b.z;FC.sh.y=QUAY_H+b.y;};
const fcOff=()=>{for(const m of FC.things)if(m!==FC.line)m.visible=false;};
const fcPut=(W,m,u,h,w,rx,ry,rz)=>{m.visible=true;m.position.set(...W.at(u,h,w));m.rotation.order='YXZ';m.rotation.set(rx||0,W.yaw+(ry||0),rz||0);};

/* ---- waving them on, or off: point to a side, and click for the next one ---- */
function fcWave(x,z,yaw,off){FC.early=0;return shiftWork({id:off?'O':'M',sh:FC.sh,x,z,yaw,y:0,back:.15,u:[-.85,.85],w:[.12,.62],cu:0,cw:.34,eye:[0,1.62,-.10],look:[0,1.40,3.2],fov:64,speed:1.25,wv:0,leave:fcOff,
   down(W){W.wv=.7;fcSend(W,off);},drag(dt){this.wv=Math.max(0,this.wv-dt);},
   hands(H){const W=SHF.work,u=W.cu,a=clamp(u*1.5,-1,1),k=W.wv>0?Math.sin(W.wv*16)*.09:0;H.r=[.24+a*.42,1.40+(W.cw-.34)*.5+k-.10*Math.abs(a),.50-.20*Math.abs(a)];const q=-a*1.25;H.rg={p:H.r,ax:[-Math.sin(q),Math.cos(q)*.939,Math.cos(q)*.343],r:.0175,hi:.9};fcPut(W,FC.wand,H.r[0],H.r[1],H.r[2],-.35,0,q);/* the clipboard, by its near corner */H.lg={k:'pinch',p:[-.262,1.235,.435]};H.l=H.lg.p;fcPut(W,FC.clip,-.16,1.32,.47,-.50,.12);fcClip(FC.D);}});}
function fcSend(W,off){const D=FC.D,u=fcU(D),b=BOATS[D.b],T=fcTask(off?'off':'load');if(!T){toast('Nobody to wave at just now');return;}const leg=FC_DO[T.i].leg;if(Math.abs(W.cu)<.16){toast('Point to a side first','Then click');return;}
  if(!b.open||b.left<2.6){toast('The ramp\'s not down');return;}const side=Math.cos(W.yaw)*W.cu>0?1:-1;
  if(fcBusy(D,u,off)||!off&&D.cars.some(c=>c.st===2&&u-c.t<7&&u>=c.t)){FC.early++;synTone(410,400,.22,.10,'square');toast('Steady!','Let that one get clear');return;}
  if(off){const L=fcMine(D,leg).filter(i=>D.cars[i].st===1).sort((p,q)=>D.cars[p].pl%3-D.cars[q].pl%3),i=L.find(i=>FC_PLACE[D.cars[i].pl][0]===side);if(i===undefined){toast(L.length?'That side\'s empty':'That\'s everybody');return;}Object.assign(D.cars[i],{st:2,t:u});}
  else{const i=fcMine(D,leg).find(i=>D.cars[i].st===0);if(i===undefined)return;const f=[0,1,2,3,4,5].find(k=>FC_PLACE[k][0]===side&&!D.cars.some(c=>c.st===1&&c.pl===k));if(f===undefined){toast('That side\'s full');return;}Object.assign(D.cars[i],{st:1,pl:f,t:u});}
  sfx('engine-start',.12);fcTouch();if(!fcMine(D,leg).some(i=>D.cars[i].st===(off?1:0))){fcDone(T.i);AMB.later.push([1.2,()=>{if(SHF.work===W)leaveWork();}]);}}
/* how level she could have been, with these cars */
function fcBestTilt(D,leg){const w=fcMine(D,leg).map(i=>FC_CARS[D.cars[i].n][1]);let b=1e9;for(let m=0;m<1<<w.length;m++){let s=0;w.forEach((v,i)=>s+=m>>i&1?v:-v);b=Math.min(b,Math.abs(s));}return b;}

/* ---- the line: swing it, throw it, haul in, and three turns round the cleat ---- */
function fcRope(x,z,yaw,e){const c=[FCP.cleat[0],e*FCP.cleat[1]],dx=c[0]-x,dz=c[1]-z,cu=Math.cos(yaw)*dx-Math.sin(yaw)*dz,cw=-Math.sin(yaw)*dx-Math.cos(yaw)*dz;let last=null;
  const W=shiftWork({id:'L',sh:FC.sh,x,z,yaw,y:0,back:.30,reach:1.2,u:[-.7,.8],w:[.05,1.0],cu:.2,cw:.4,eye:[0,1.60,-.12],look:[.05,.90,1.9],fov:66,g:0,ph:0,bad:0,sl:1,tn:0,t0:fcU(FC.D),fly:0,cl:[cu,cw],leave:fcOff,
   down(){},up(){if(W.g===0&&W.ph>1){if(!fcClose_()){toast('Not yet','Wait till she\'s nearly in');W.ph=0;return;}const k=Math.cos(W.ph%6.2832-.6);W.fly=.01;W.good=k>.55;if(!W.good)W.bad++;synNoise(900,1,.25,.25);}},
   drag(dt,du,dw){{const k=Math.min(1,dt*3.5),L=W.g===2?[W.cl[0]*.75,.30,W.cl[1]+.12]:W.g===1?[.05,1.0,2.0]:[.05,.90,1.9];for(let i=0;i<3;i++)W.look[i]=lerp(W.look[i],L[i],k);}if(W.g===0){if(W.fly>0){W.fly+=dt*1.5;if(W.fly>=1){W.fly=0;W.ph=0;if(W.good){W.g=1;W.sl=1;sfx('step-wood',.5);toast('Got it!','Now haul in the slack');}else{sfx('splash',.45);toast('Splash!','Let go as the coil comes up and forward');}}}else if(W.held)W.ph+=dt*5.2;else W.ph=0;return;}
     if(W.g===1){if(W.held&&dw<0){W.sl=Math.max(0,W.sl+dw*.52);if((W.hs=(W.hs||0)-dw)>.22){W.hs=0;sfx('curtain',.22);}}if(W.sl<=.02){W.g=2;last=null;sfx('step-wood',.4);}return;}
     if(W.g===2&&W.held){const a=Math.atan2(W.cw-W.cl[1],W.cu-W.cl[0]),d=Math.hypot(W.cw-W.cl[1],W.cu-W.cl[0]);if(d>.03&&d<.42){if(last!==null){const q=Math.atan2(Math.sin(a-last),Math.cos(a-last));W.tn+=Math.abs(q)<1.2?q:0;}last=a;}if(Math.floor(Math.abs(W.tn)/6.2832)>(W.tk||0)){W.tk=(W.tk||0)+1;sfx('curtain',.3);}if(Math.abs(W.tn)>18){const T=fcTask('moor');if(T){FC.rope=e;FC.rq=100-W.bad*18-Math.max(0,fcU(FC.D)-(FC_DO[T.i].leg?656:336))*1.2;fcDone(T.i);}leaveWork();}}},
   hands(H){const u=W.cu,w=W.cw;if(W.g===0){const a=W.ph,sw=W.held&&!W.fly,R=.26,cy=1.16+(sw?-Math.cos(a)*R:0),cz=.62+(sw?Math.sin(a)*R:0);H.r=[.36,cy-.012,cz+.01];H.rg={p:H.r,ax:[-1,0,0],r:.020,hi:.9};H.l=[-.12,1.10,.56];H.lt=.5;if(W.fly>0){H.rg=null;H.r=[.30,1.36,.62];H.rt=.1;const t=W.fly,B=fcBoll(),A=W.at(.30,1.4,.6),y=lerp(A[1],W.good?B[1]:.1,t)+Math.sin(t*Math.PI)*1.8;FC.coil.visible=true;FC.coil.position.set(lerp(A[0],B[0]+(W.good?0:1.6),t),y,lerp(A[2],B[2],W.good?t:t*.72));FC.coil.rotation.set(t*7,0,t*3);}else fcPut(W,FC.coil,.36,cy-.02,cz+.02,sw?Math.sin(a)*.5:0);
       FC.ringM.visible=sw&&W.ph>.6;if(sw){const ok=Math.cos(a%6.2832-.6)>.55;FC.ringM.material.color.setHex(ok?0x6af08a:0xffb347);fcPut(W,FC.ringM,.36,1.16-Math.cos(.6)*R-.14,.62+Math.sin(.6)*R);FC.ringM.scale.setScalar(ok?1.6:1.1);}}
     else if(W.g===1){H.r=[.01,1.122,clamp(w+.10,.42,.86)];H.l=[.01,1.122,clamp(1.05-w*.8,.42,.82)];if(Math.abs(H.r[2]-H.l[2])<.11)H.l[2]=H.r[2]>.6?H.r[2]-.11:H.r[2]+.11;/* hand over hand along the line */H.rg={p:H.r,ax:[0,0,1],r:.020,hi:.9};H.lg={p:H.l,ax:[0,0,1],r:.020,hi:.9};FC.ringM.visible=false;FC.coil.visible=false;}
     else{H.r=[u,.34,w];H.l=[W.cl[0]-.12,.36,W.cl[1]-.30];H.rt=.7;FC.ringM.visible=true;FC.ringM.material.color.setHex(0xffb347);fcPut(W,FC.ringM,W.cl[0],.26,W.cl[1],-Math.PI/2);FC.ringM.scale.setScalar(2.9);}}});
  return W;}
const fcClose_=()=>{const D=FC.D,b=BOATS[D.b],q=fcAt(fcU(D),D);return Math.abs(b.z-(q.z1+q.dir*(BOAT.L+BOAT.ramp)))<13;};
const fcBoll=()=>{const q=fcAt(fcU(FC.D),FC.D);return[q.x-7.2,QUAY_H+1.0,q.z1-q.dir*1.45];};

/* ---- the post: the ramp's lever, the microphone and the horn ---- */
const FC_AT={lv:-.27,mic:0,hn:.27};
function fcPost(x,z,yaw,e){return shiftWork({id:'P',sh:FC.sh,x,z,yaw,y:.88,back:.42,u:[-.42,.42],w:[.0,.46],cu:0,cw:.2,eye:[0,.72,-.36],look:[0,.06,.75],fov:62,lv:0,e,hn:0,toots:[],leave(){fcOff();fcHorn(false);},
   down(W){const n=(a,r)=>Math.hypot(W.cu-a,W.cw-.24)<(r||.12);W.on=null;if(n(FC_AT.lv)){if(fcTask('ramp'))W.on='lv';else toast('The ramp can stay as it is');}else if(n(FC_AT.mic)){const T=fcTask('call');if(T)fcAskCall(T);else toast('Nothing to announce','Tempting, though');}
     else if(n(FC_AT.hn)){W.on='hn';W.hn=0;fcHorn(true);}},
   up(W){if(W.on==='hn'){fcHorn(false);const T=fcTask('horn');if(T){const want=W.toots.length<2?0:1,ok=want?W.hn>.95:W.hn<.60;W.toots.push(ok);if(!ok)toast(want?'Longer, that one':'Shorter!');if(W.toots.length>=3){const g=W.toots.filter(v=>v).length;FC.hq=[30,55,78,100][g];W.toots=[];fcDone(T.i);const o=BOATS[1-FC.D.b];[[1.6,.5],[2.4,.5],[3.2,1]].forEach(([t,v])=>AMB.later.push([t,()=>sfxAt('ferry-horn',2.2*v,o.x,16,o.z)]));}}}W.on=null;},
   drag(dt,du,dw){const W=SHF.work;if(W.on==='hn'){W.hn+=dt;}if(W.on==='lv'){W.lv=clamp(W.lv-dw*4.2,0,1);if(W.lv>=1){W.on=null;fcLever();}}else if(W.lv<1)W.lv=Math.max(0,W.lv-dt*1.5);},
   hands(H){const W=SHF.work,u=W.cu,w=W.cw;H.r=[u,.17,w];H.l=[-.34,.03,.02];H.rt=.6;const th=lerp(.55,-.75,W.lv);fcPut(W,FC.lever,FC_AT.lv,.02,.24,-th);fcPut(W,FC.mic,FC_AT.mic,.02,.26);fcPut(W,FC.pull,FC_AT.hn,W.on==='hn'?-.02:.02,.24);
     if(W.on==='lv'){H.r=[FC_AT.lv,.02+Math.cos(th)*.285,.24+Math.sin(th)*.285];H.rg={p:H.r,ax:[0,Math.cos(th),Math.sin(th)],r:.026,hi:.9};}else if(W.on==='hn'){H.r=[FC_AT.hn,.08,.24];H.rt=.55;}
     FC.lamps.forEach((m,i)=>{fcPut(W,m,FC_AT.hn-.06+i*.06,.05,.36);const t=W.toots[i];m.material.color.setHex(t===undefined?i===W.toots.length&&W.on==='hn'?0xffd27a:0x5a4a30:t?0x6af08a:0xe05a3a);});
     const k=fcTask('ramp')?'lv':FC.ask?0:fcTask('call')?'mic':fcTask('horn')?'hn':0;FC.ringM.visible=!!k&&!W.on;if(k){FC.ringM.material.color.setHex(0xffb347);fcPut(W,FC.ringM,FC_AT[k],k==='lv'?.34:k==='mic'?.28:.13,k==='lv'?.40:.26,-.9);FC.ringM.scale.setScalar(1+.08*Math.sin(FX.time.value*5));}}});}
/* the lever: just before she goes is right. Too soon and somebody's still walking on; too late and it's the captain's problem */
function fcLever(){const T=fcTask('ramp');if(!T)return;const D=FC.D,u=fcU(D),g=(FC_DO[T.i].leg?FC_L:0)+FC_UP-u,mv=D.cars.some(c=>c.st===1&&u-c.t<7&&u>=c.t);FC.lq=g<-3?45:g<0?74:g>7?70:100;if(mv&&g>1.5){FC.lq=Math.min(FC.lq,50);toast('There\'s a car on it!','They wave. Not cheerfully');}sfx('ferry-ramp',.8);FC.rope=0;fcDone(T.i);}
/* a deep note for as long as you hold it */
function fcHorn(on){if(on){if(FC.tone||!audio||W.mute||!audio.ac)return;const ac=audio.ac,g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=620;g.gain.value=0;g.gain.setTargetAtTime(.42,ac.currentTime,.05);const L=[92,138.6,185].map((h,i)=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=h;o.detune.value=i*5-5;o.connect(f);o.start();return o;});f.connect(g);g.connect(audio.sfxBus);FC.tone={g,L,f};}
  else if(FC.tone){const q=FC.tone,t=audio.ac.currentTime;FC.tone=null;q.g.gain.setTargetAtTime(0,t,.07);for(const o of q.L)o.stop(t+.5);setTimeout(()=>{q.g.disconnect();q.f.disconnect();},700);}}

/* ---- saying things to the passengers: three ways to put it, 1, 2 or 3 ---- */
const fcMix=(r,a)=>{const L=a.map((s,i)=>({s,i}));for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]];}return L;};
function fcAskCall(T){const D=FC.D,leg=FC_DO[T.i].leg,b=BOATS[D.b],o=BOATS[1-D.b],to=(leg?FC_Q:FC_B).name,fr=(leg?FC_B:FC_Q).name,r=mulberry(shiftHash(fcOn().key)+T.i),nm=n=>n.name.replace('MV ','').toLowerCase().replace(/^./,c=>c.toUpperCase());if(SFX['ferry-chime'])sfx('ferry-chime',.6);else{synTone(660,660,.35,.10,'sine');synTone(528,528,.5,.10,'sine',null,.32);}
  /* the first of each is right, the second's wrong, the third's a joke: people like a joke */
  FC.ask={T,k:'call',n:0,q:0,L:[fcMix(r,['"Welcome aboard the '+nm(b)+'."','"Welcome aboard the '+nm(o)+'."','"Welcome aboard the '+(leg?'Titan... the '+nm(b)+'.':'biggest boat I\'m allowed on.')+'"']),fcMix(r,['"We\'ll be in '+to+' in about four minutes."','"We\'ll be in '+fr+' in about four minutes."','"We\'ll be there when we get there. It\'s an island. It waits."']),leg?fcMix(r,['"Please go back to your cars when you see the harbour."','"Please drive off whenever you feel ready."','"Please check under the seats for children and sandwiches."']):fcMix(r,['"The café is up the stairs, and it\'s open."','"The café is through the door marked Engine room."','"The café has cake. I counted two. Then one."'])]};}
function fcAskPick(i){const A=FC.ask;if(!A)return;const L=A.L[A.n],p=L[i];if(!p)return;synNoise(1500,.8,.12,.05);
  if(A.k==='call'){A.q+=[100,25,82][p.i];if(p.i===1)toast(pick(['A long silence on deck','Forty people look at each other','Somebody checks their ticket']));else if(p.i===2){toast(pick(['Laughter from the saloon','Somebody claps, once']));sfx('race-cheer',.10);}else sfx('phone-pop',.3);if(++A.n>=3){FC.ask=null;FC.cq=A.q/3;fcDone(A.T.i);}return;}
  /* which side they're on */
  FC.ask=null;const ok=p.i===A.side;FC.oq=(ok?100:48)-Math.max(0,A.late)*.5;FC.paxS=ok?A.wx:-A.wx;FC.paxT=26;toast(ok?'Everybody rushes to the rail':'Everybody rushes to the wrong rail',ok?'"Look! LOOK!"':'Nice view of nothing, mind');sfx('race-cheer',ok?.28:.10);fcDone(A.T.i);}
addEventListener('keydown',e=>{if(!FC.ask||e.repeat||!started||paused||boardOpen||phoneOpen||!/^[1-3]$/.test(e.key))return;e.stopImmediatePropagation();e.preventDefault();fcAskPick(+e.key-1);},true);
const fcAskText=()=>{const A=FC.ask;return(A.k==='call'?'Say, with 1, 2 or 3:\n':'Where? 1, 2 or 3:\n')+A.L[A.n].map((p,i)=>(i+1)+': '+p.s).join('\n');};

/* the orcas keep their own hours (wildlife.js) and are often miles off, so on a crossing with crew aboard three more come by to
   have a look at the boat: down one side of her, then under and away. The same three for both of you */
FC.pod=[];
function fcPod(D,u,live){const leg=fcLeg(u),t=u-leg*FC_L,on=t>144&&t<262;if(!on){for(const p of FC.pod)p.m.visible=false;return;}if(!FC.pod.length)for(const s of SWIM.filter(s=>s.kind==='orca').slice(0,3)){const m=s.m.clone();scene.add(m);FC.pod.push({m,kind:'orca',lc:0});}
  const b=BOATS[D.b],h=fcHead(leg),sd=(Math.floor(D.u0*4)+leg*3)%2?1:-1;FC.pod.forEach((p,i)=>{const e=smooth(144,158,t)*smooth(262,246,t),C0=9.5,f=(t+i*1.6)/C0,n=Math.floor(f),c=f-n,br=i===0&&n===19,k=br?bump(c,.30,.52):bump(c,.16,.64),x=b.x+sd*(50+i*12+(1-e)*160),z=b.z+h*(52-(t-144)*.75-i*11),y=br?-3.2+6.4*k:-2.3+2.35*k*p.m.scale.x-(1-e)*1.5;p.m.visible=y>-2.9;p.m.position.set(x,y,z);p.m.rotation.order='YXZ';p.m.rotation.set(br?(c<.30?0:c<.52?lerp(1.05,-.75,(c-.30)/.22):0):c>.16&&c<.64?Math.cos((c-.16)/.48*Math.PI)*.26:0,Math.atan2(0,-h)+0,br?k*1.2:0);
    if(live){if(!br&&p.lc<.26&&c>=.26){blowAt(x,.8,z+h*2.3,1.9);sfxAt('whale-blow',1,x,1,z,.8);}if(br&&p.lc<.5&&c>=.5){splashAt(x,z+h*3,5);sfxAt('splash',1.6,x,1,z);}}p.lc=c;if(live&&y>-.9)sighting('orca',x,Math.max(.4,y),z,.016);});}

/* ---- the lookout: anything alive, near the middle of what you're looking at ---- */
const FC_BEAST={orca:'orcas',whale:'a whale',dolphin:'dolphins'},_fcv=new THREE.Vector3();
function fcSpy(){let b=null,bs=.30;for(const s of FC.pod.concat(SWIM)){const m=s.m;if(!m.visible||!FC_BEAST[s.kind])continue;const d=Math.hypot(m.position.x-FT.x,m.position.z-FT.z);if(d>(s.kind==='dolphin'?300:850))continue;_fcv.set(m.position.x,1,m.position.z).project(camera);if(_fcv.z>1)continue;const q=Math.hypot(_fcv.x*.9,_fcv.y*.6)+(s.kind==='dolphin'?.05:0);if(q<bs){bs=q;b={k:s.kind,x:m.position.x,z:m.position.z,d};}}return b;}
function fcFound(T,s){const D=FC.D,u=fcU(D),leg=FC_DO[T.i].leg,h=fcHead(leg),b=BOATS[D.b],dx=s.x-b.x,dz=(s.z-b.z)*h,wx=Math.sign(dx)||1;
  /* going +z, port (left) is +x; going -z it's -x */
  const port=wx*h>0,ahead=Math.abs(dx)<dz*.42;synTone(660,660,.3,.08);FC.ask={T,k:'look',n:0,side:ahead?2:port?0:1,wx,late:u-FC_DO[T.i].at-90,L:[[{s:'To port, that\'s left',i:0},{s:'To starboard, that\'s right',i:1},{s:'Dead ahead',i:2}]]};sfx('phone-pop',.2);toast(s.k==='orca'?'Orcas!':s.k==='whale'?'A whale!':'Dolphins!','Now, which side do you tell them?');}

/* ================= how each of them went ================= */
function fcDone(i,late){const S=fcOn(),D=FC.D;if(!S||S.res.has(i))return;const Q=FC_DO[i],u=fcU(D);let q=0,say='';
  if(Q.k==='tix'){const n=fcMine(D,0).filter(i=>D.cars[i].tk).length;q=n*20;say=n>=5?'"All present, all paid. Lovely."':'"We\'ll trust the rest of them."';}
  else if(Q.k==='load'){const L=fcMine(D,Q.leg),mis=L.filter(i=>D.cars[i].st===0),m=Math.abs(fcTilt(D)),b=fcBestTilt(D,Q.leg);q=mis.length===L.length?0:100-Math.max(0,m-b-.35)*17-(FC.early||0)*8-mis.length*22;for(const i of mis){D.cars[i].st=2;D.cars[i].t=-290;}if(mis.length)fcTouch();say=mis.length?'"'+mis.length+(mis.length===1?' has':' have')+' got to wait for the next one. They\'re not thrilled."':q>=85?'"Level as a billiard table. Nice."':m-b>2.5?'"She\'s got a lean on. Mind the soup."':'"All aboard."';}
  else if(Q.k==='off'){const L=fcMine(D,Q.leg).filter(i=>D.cars[i].st===1);q=100-(FC.early||0)*10-L.length*17;L.forEach((i,k)=>Object.assign(D.cars[i],{st:2,t:u+k*2.4}));if(L.length)fcTouch();say=L.length?'"Right, the rest of you, off you go!"':q>=90?'"Smooth as you like."':'"That\'s them away."';}
  else if(Q.k==='ramp'){q=late?25:FC.lq;say=late?'"Captain did the ramp. Captain wasn\'t happy."':q>=95?'"Ramp\'s up. Bang on time."':'"Ramp\'s up."';}
  else if(Q.k==='call'){q=late?0:FC.cq;say=late?'"Nobody knows where we\'re going. It\'s quite peaceful."':q>=88?'"Very nice. You could do trains."':q>=60?'"They enjoyed that."':'"Bit confusing, but heartfelt."';}
  else if(Q.k==='look'){q=late?FC.seen?20:62:FC.oq;say=late?FC.seen?'"There were orcas. Never mind."':'"Nothing but sea today. It happens."':'"That\'s made their holiday, that has."';}
  else if(Q.k==='horn'){q=late?0:FC.hq;say=late?'"She waved. We didn\'t. Awkward."':q>=95?'"Short, short, long. Perfect manners."':'"They\'ll know what you meant."';}
  else if(Q.k==='moor'){q=late?20:FC.rq;say=late?'"I\'ve tied her up myself. Don\'t mention it."':q>=85?'"First throw! Look at you."':'"She\'s fast. Bit damp, but fast."';}
  q=clamp(q,0,100);shiftDone(i,q,q<15?0:4+q*.14,q>=92?6:q>=76?3:0,q<15);toast(q<15?'Morag':starTxt(q)+'  Morag',say);if(q>=15)sfx('delivery-done',.25);FC.early=0;}

/* ================= every frame ================= */
const _fcAx=new THREE.Vector3(),_fcY=new THREE.Vector3(0,1,0);
function fcTick(dt,live){if(!!FC.ask!==!!FC.askW){FC.askW=!!FC.ask;$('prompt').style.whiteSpace=FC.askW?'pre-line':'';}const S=fcShift(),me=fcOn();for(const m of COOP.mates.values()){const t=m.walk.fcWand;if(t&&t.visible&&t.fcAt!==FC.t){t.visible=false;dmrdLetGo(m.walk);m.walk.mitt[1].visible=true;}}FC.t+=dt;const h=Math.hypot(FCH.mx-bodyX(),FCH.mz-bodyZ());FCH.crew.visible=h<220;FCH.dock.visible=true;
  if(!S||!FC.D){if(!S)FC.D=null;fcCarsHide();FC.line.visible=FC.pax.visible=false;for(const p of FC.pod)p.m.visible=false;return;}
  const D=FC.D,u=fcU(D),b=BOATS[D.b];fcFrame(b);fcCarsDraw(D,u,dt);
  if(FC.paxT>0){FC.paxT-=dt;const m=FC.pax;m.visible=true;FC.paxL.forEach((p,i)=>{const z=[-22,-16.5,-13.5,13.5,16.2,21][i],s=FC.paxS||1;p.phase=FX.time.value*2+i;putPerson(m,i,p,b.x+s*(boatHW(z)-.95),QUAY_H+b.y,b.z+z,s>0?-Math.PI/2:Math.PI/2,0,i%2?2:FC.paxT%6<3?2:0);});m.count=6;m.instanceMatrix.needsUpdate=true;for(const n of['iTop','iLeg','iHair','iMisc','iVar'])m.geometry.attributes[n].needsUpdate=true;}else FC.pax.visible=false;
  fcLine(D,u,b);fcPod(D,u,live);
  if(!me||!live)return;
  FC.spy=fcTask('look')&&P.foot&&aboard()===D.b?fcSpy():null;if(FC.spy)FC.seen=1;
  if(!iLead())return;
  /* whatever's run out of time, and home again */
  for(const T of openTickets()){const Q=FC_DO[T.i];if(Q&&u>Q.till&&!(FC.ask&&FC.ask.T===T)&&!(SHF.work&&SHF.work.id==='L'&&Q.k==='moor'&&u<Q.till+14)){fcDone(T.i,true);if(FC.ask&&FC.ask.T===T)FC.ask=null;}}
  if(S.res.size>=FC_DO.length&&u>FC_END)clockOff('done');}
/* the line itself: from your hands or the cleat to the bollard. It belongs to whoever threw it, so only they see it */
function fcLine(D,u,b){const W=SHF.work,L=FC.line,q=fcAt(u,D),B=fcBoll();if(W&&W.id==='L'&&(W.g>0||W.fly>0&&W.good)){L.visible=true;const A=W.g===2?[b.x+FCP.cleat[0],QUAY_H+b.y+.2,b.z+W.sh.z*0+(b.open||1?FC.e*FCP.cleat[1]:0)]:W.at(.01,1.13,.40),T=W.fly>0?[FC.coil.position.x,FC.coil.position.y,FC.coil.position.z]:B;L.put(A,T,W.g===1?.15+W.sl*1.1:W.g===2?.12:.2);return;}
  if(FC.rope&&b.open===q){L.visible=true;L.put([b.x+FCP.cleat[0],QUAY_H+b.y+.2,b.z+FC.rope*FCP.cleat[1]],B,.14);}else{L.visible=false;if(!b.open)FC.rope=0;}}

/* ================= what E does ================= */
function fcTop(){const S=fcOn(),W=SHF.work;if(!P.foot||P.inside)return FC.ask?[fcAskText(),()=>{}]:null;const desk=!W&&Math.hypot(FCH.mx-FT.x,FCH.mz-FT.z)<2.6?['E: '+(S?'A word with Morag':'Talk to Morag'),fcMenu]:null;if(!S||!FC.D)return desk;const D=FC.D,u=fcU(D),b=BOATS[D.b];
  if(FC.ask)return[fcAskText(),()=>{}];
  if(W&&W.sh===FC.sh)return[fcHint(W),()=>{if(W.t>.25)leaveWork();}];
  /* tickets, along the queue */
  if(fcTask('tix')){let n=-1,nd=2.7;for(const i of fcMine(D,0)){const v=FC.cars[i];if(!v||D.cars[i].tk||!v.mesh.visible)continue;const d=Math.hypot(v.x-FT.x,v.z-FT.z)-.6;if(d<nd){nd=d;n=i;}}if(n>=0)return['E: Check the ticket',()=>{D.cars[n].tk=1;sfx('ticket-clip',.8);toast('Driver',FC_LINES[(shiftHash(S.key)+n*3)%FC_LINES.length]);fcTouch();if(fcMine(D,0).every(i=>D.cars[i].tk))fcDone(0);}];}
  const on=aboard()===D.b,lx=FT.x-b.x,lz=FT.z-b.z,q=fcAt(u,D),e=fcEnd(q),near=(id,E,r)=>{const[x,z]=fcSpot(id,E);return Math.hypot(lx-x,lz-z)<r&&(FT.y||0)<QUAY_H+1;},busy=id=>myCrew().find(m=>m.s.hands&&m.s.hands.id===id),off=(id,t)=>{const m=busy(id);return m?[m.name+' has got this one',()=>{}]:[t,()=>fcGo(id)];};
  if(on){if(fcTask('moor')&&near('L',e,1.9))return off('L','E: Take the line');if(fcTask('off')&&near('O',e,2.3))return off('O','E: Wave them off');if(fcTask('load')&&near('M',e,2.3))return off('M','E: Wave them aboard');
    for(const E of fcTask('ramp')?[e]:[1,-1])if(near('P',E,1.5)&&(fcTask('ramp')||fcTask('call')||fcTask('horn')))return off('P',fcTask('ramp')?'E: To the ramp lever':fcTask('call')?'E: Pick up the microphone':'E: To the horn');
    if(fcTask('look')){const T=fcTask('look');if(FC.spy)return['E: '+(FC.spy.k==='orca'?'Orcas!':FC.spy.k==='whale'?'A whale!':'Dolphins!'),()=>fcFound(T,FC.spy)];}}
  if(desk)return desk;
  /* and if there's something to do that you're nowhere near, where it is */
  if(on&&(CINE.sit||seatNear()))return null;   /* a bench comes before being told where to go */
  const L=['moor','ramp','load','off','horn','call','look','tix'].map(fcTask).filter(Boolean)[0];if(L){const k=FC_DO[L.i].k,end='the '+(e*lz>0||!on?'near':'far')+' end';if(k!=='look'&&k!=='tix'&&!on)return u>0&&u<FC_UP||b.open?['All aboard: up the ramp, on the '+(e>0?'left':'right'),()=>{}]:null;
    return[{tix:'Tickets, please: along the queue',load:'Wave them aboard: just inside the ramp',off:'Wave them off: by the ramp',ramp:'The ramp: the crew post at '+end,moor:'The line: at the bow, by the coil',call:'An announcement: either crew post',horn:'Greet the other boat: either crew post',look:'Watch the water, both sides. Right mouse looks closer'}[k],()=>{}];}
  return null;}
function fcHint(W){const D=FC.D,u=fcU(D),up='  ·  E: Step back';if(W.id==='M'||W.id==='O'){const off=W.id==='O',T=fcTask(off?'off':'load');if(!T)return'That\'s the lot'+up;const n=fcMine(D,FC_DO[T.i].leg).filter(i=>D.cars[i].st===(off?1:0)).length;return(off?'Point to a side and click: off they go. ':'Point left or right and click. Keep her level. ')+n+' to go'+up;}
  if(W.id==='L')return W.g===0?W.fly>0?'...':fcClose_()?W.held?'Let go on the green':'Hold to swing the line':'Nearly there. Have the line ready'+up:W.g===1?'Hold and pull it towards you, again and again':'Hold, and go round and round the cleat';
  if(fcTask('ramp')){const g=(FC_DO[fcTask('ramp').i].leg?FC_L:0)+FC_UP-u;return g>4?'Wait for it: she goes in '+Math.ceil(g):'Now! Hold the red lever and pull';}
  if(fcTask('call'))return'Click the microphone'+up;if(fcTask('horn'))return'Hold the horn: short, short, long'+up;return'All quiet'+up;}
function fcMenu(){const S=fcOn(),v=fcShift(),b=shiftBoard('ferry'),R=[],C=(label,sub,act,price)=>R.push({label,sub,price,act:()=>{closeBoard();act&&act();}});const w=Math.min(...BOATS.map(b=>{const C=FERRY_T.cycle,T=((fcNow()+b.k*FC_L)%C+C)%C,q=C-T;return q<32?q+C:q;}));
  if(!S)C(v?'Sign on with them':'Sign on for a crossing',v?'There\'s always another rope':'There and back, about '+Math.round((w+FC_END)/60)+' minutes. She\'s in '+mmss(w)+' from now',()=>clockOn('ferry'),shiftJob('ferry').pay);
  else{C('How are we doing?',S.res.size+' jobs done of '+FC_DO.length,null,'£'+shiftSum(S).pay);C('Sign off early','You\'re paid for what you\'ve done',()=>clockOff('off'));}
  if(b.length)C('Best crossings',b.slice(0,4).map(r=>r[0]+' £'+r[1]).join(' · '));C(S?'Back to it':'Just looking at the sea','It\'s the big wet thing');openMenu('Ferry crew',R);}

/* ================= the job ================= */
PLK.ferrycrew={name:'Ferry crew',near:'Ferry crew',col:'#213f5e',fg:'#ffcf8a',pri:3.3};PLG.ferrycrew={f:'M3 13.500h18l-2.600 5.500H5.600zM7 8.500h9v4H7zM12.500 4.500h2.500v3h-2.500z',s:'M2.500 21.300c1.600-1.200 3.200-1.200 4.800 0s3.200 1.200 4.700 0s3.200-1.200 4.800 0s3.200 1.200 4.700 0'};NEAR_ORDER.push('ferrycrew');
PALS.morag={name:'Morag',sub:'Selkie Ferry',col:'#213f5e',i:'M',opts:()=>[['Where are you?',()=>{setWay(FCH.way);tell('morag',['Kestrel Bay harbour, out along the quay. Wee hut by the gate, on the right. It\'s on your GPS.']);}],['How does it work?',()=>tell('morag',['Tickets, then wave the cars on, half to each side so she sits level. Then the ramp, the microphone, and the horn when we pass our sister.','When we come in, swing the line and let go on the up. Then haul, and round the cleat.','I\'ll tell you what\'s next as it comes. Two of you is easier: she doesn\'t wait.'])]]};
MSG.th.morag=[];MSG.opt.morag=[];MSG.q.morag=[];MSG.un.morag=0;
let _fcI=11;
function fcInvite(){if(MSG.told.ferrycrew||MSG.step!==9||!P.done||P.job||SHF.on||MSG.q.dispatch.length||landOf(bodyX(),bodyZ())!=='aldmoor'||Math.hypot(FCH.x-bodyX(),FCH.z-bodyZ())>2300)return;told('ferrycrew');tell('morag',['Hello there. Morag, mate on the Selkie ferry. I\'m two hands short, and Maud says you\'ve got two.','There and back. Wave the cars on, see to the ropes, sound the horn. You\'d be surprised how many people cry at the horn.'],[['On my way',()=>{setWay(FCH.way);tell('morag',['Grand. I\'m the one by the hut with the clipboard.']);},'fc'],['Maybe later',()=>tell('morag',['We go every couple of minutes. We\'ve never once managed not to.']),'fc']]);}
addJob({},{id:'ferry',who:'Morag',name:'Ferry crew at Kestrel Bay',what:'Kestrel Bay. Cars, ropes, the horn, and orcas if they\'re in',pay:'£1,300 to £3,400',apron:false,flour:false,len:1120,more:60,
  at:()=>FCH,way:()=>FCH.way,ticket(i){return{wait:1e5,k:FC_DO[Math.min(i,FC_DO.length-1)].k};},gap:()=>1e9,due(i){return i<FC_DO.length&&!!FC.D&&fcU(FC.D)>=FC_DO[i].at;},
  near(){if((_fcI-=.016)<0){_fcI=5;fcInvite();}return SHF.on&&SHF.on.job===this||Math.abs(bodyX()-FC_Q.x)<420&&bodyZ()>Math.min(FC_Q.z0,FC_B.z0)-260&&bodyZ()<Math.max(FC_Q.z0,FC_B.z0)+260;},
  far(){fcCarsHide();for(const p of FC.pod)p.m.visible=false;for(const m of FC.things)m.visible=false;FC.pax.visible=false;FCH.crew.visible=false;FC.D=null;},
  tick:fcTick,top:fcTop,prompt:()=>undefined,use:()=>false,
  home(){const D=FC.D;if(!D)return true;const on=aboard()===D.b,u=fcU(D);if(on)return true;if(P.inside||aboard()>=0)return false;return[FC_Q,FC_B].some(q=>Math.hypot(q.x-bodyX(),(q.z0+q.z1)/2-bodyZ())<190)&&!(u>FC_UP+4&&u<FC_L-16||u>FC_L+FC_UP+4&&u<2*FC_L-16);},
  start(joined){FC.D=null;FC.ask=null;FC.early=0;FC.rope=0;FC.seen=0;FC.paxT=0;if(!joined){fcStart();fcSay('"Tickets first, down the queue. She\'s in '+mmss(-FC.D.s0)+' from now."');}else{FC.D=fcUnpack(FC.sent)||FC.D;fcSay('"Two of you! Port and starboard. I\'ll let you argue which."');}
    if(!told('fcfirst'))tell('morag',['Your left as she sails is port, your right is starboard. If you forget, port and left have both got four letters.']);},
  stop(why,R){FC.ask=null;fcHorn(false);fcOff();if(why==='left'){note('Selkie Ferry','Morag has signed you off. The boat didn\'t wait');return;}const bits=[{label:starTxt(R.q)+'  '+(R.q>=88?'Shipshape':R.q>=72?'Very good':R.q>=55?'Decent':'We got there'),sub:pick(R.q>=60?['"You can stay. Well, you can\'t. But you could."','"I\'d put you on the poster, if we had a poster."']:['"Everybody\'s on dry land. That\'s the main thing."','"The sea forgives. I\'m thinking about it."']),act:closeBoard},{label:R.n+' jobs done',sub:R.lost?R.lost+' that I did myself':'And not one that I had to do',act:closeBoard},{label:R.best?'Your best crossing yet':'Takings',sub:'£'+(R.pay-R.tip)+' and £'+R.tip+' in the tips jar',price:'£'+R.pay,act:closeBoard}];
    if(why==='done'&&!phoneOpen&&P.foot)openMenu('That\'s us tied up',bits);else note('Selkie Ferry','Signed off: '+starTxt(R.q)+', £'+R.pay);},
  quit(){return{q:0,pay:0};},hold:()=>true,
  fresh(T){const Q=FC_DO[T.i];if(!Q)return;if(!SHF.work&&!FC.ask&&T.i)sfx('phone-pop',.35);if(Q.k==='look')FC.seen=0;if(Q.k==='horn'&&!FC.ask)fcSay('"Here comes our sister. Give her a toot."');else if(Q.k==='look'&&!FC.ask)fcSay('"Eyes on the water. They were off the '+(Math.random()<.5?'point':'light')+' this morning."');},
  mateDid(T,r,name){const Q=FC_DO[T.i];if(!Q||r.lost)return;note('Selkie Ferry',name+': '+Q.n.toLowerCase()+', '+starTxt(r.q));if(FC.ask&&FC.ask.T.i===T.i)FC.ask=null;},
  out(){return FC.D?fcPack(FC.D):0;},heard(s,str){if(!str)return;FC.sent=str;const o=fcUnpack(str),D=FC.D;if(!o)return;if(D&&fcOn()&&SHF.on.key!==s.key)return;if(!D||o.v>D.v||o.v===D.v&&o.by<D.by)FC.D=o;},
  mateHands(m,s){const D=FC.D;if(!D||!'MOLP'.includes(s.hands.id))return null;const b=BOATS[D.b],e=Math.sign(m.fz-b.z)||1,[x,z,yaw]=fcSpot(s.hands.id,e),c=Math.cos(yaw),n=Math.sin(yaw),p=(u,h,w)=>{const dx=b.x+x+c*u-n*w-m.fx,dz=b.z+z-n*u-c*w-m.fz,q=m.fyaw;return[dx*Math.cos(q)-dz*Math.sin(q),h,dx*Math.sin(q)+dz*Math.cos(q)];},u=s.hands.u,w=s.hands.w;return s.hands.id==='P'?[p(-.3,.95,.05),p(u,1.02,w)]:s.hands.id==='L'?[p(-.05,1.05,clamp(1-w,.2,.6)),p(.1,1.02,w)]:(H=>{/* with the wand */const g=m.walk.g;let t=m.walk.fcWand;if(!t){t=m.walk.fcWand=new THREE.Mesh(FC.wand.geometry,FC.wand.material);t.frustumCulled=false;g.add(t);}t.visible=true;t.fcAt=FC.t;const q=-clamp(u*1.5,-1,1)*1.1;t.position.set(...H);_fcAx.set(-Math.sin(q),Math.cos(q)*.939,-Math.cos(q)*.343).normalize();t.quaternion.setFromUnitVectors(_fcY,_fcAx);dmrdHold(m.walk,1,t.position,_fcAx);return[p(-.14,1.12,.34),null];})(p(.24+u*.5,1.42-.1*Math.abs(u),.45));},
  place(add,way){add('ferrycrew','Ferry crew hut, Kestrel Bay',FCH.x,FCH.z,FCH.way);}});
