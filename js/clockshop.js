/* ---------- Tick & Son, clocks: the shop under the Clock Loft in Varnholt, and the two things you can buy there ----------
   The room is part of the Clock Loft's ground floor (NVPLANS.clock in nvhomes.js): its street door, walls and floor are there, this fills it.
     ckShop(b,g)      everything in the shop, called from that plan
     ckSet(g,list)    clocks that keep the game's time: dials, hands, pendulums and cuckoos, a handful of draw calls for any number of them
     CKHANG           where a cuckoo clock goes in each home: [level, x, y, z, which way it looks]
     CKOWN            what's yours, kept in this browser: {w: a pocket watch, c: the homes with your cuckoo clock in}. Your mate gets it as key CK
     ckTick(dt)       every frame, from updateNvHomes */
const CK={set:null,gears:[],wind:0,homes:new Map(),t:0,s:-1,said:-99,at:0,out:0};
const CKOWN={w:false,c:new Set()};
try{const o=JSON.parse(localStorage.getItem('lm-clocks')||'{}');CKOWN.w=o.w===1;if(Array.isArray(o.c))for(const h of HOMES)if(o.c.includes(h.k))CKOWN.c.add(h.k);}catch(_){}
const ckSave=()=>{try{localStorage.setItem('lm-clocks',JSON.stringify({w:CKOWN.w?1:0,c:[...CKOWN.c]}));}catch(_){}};
const CKHANG={selkie:[0,-2.70,1.75,-1.2,Math.PI/2],brannock:[0,-2.70,1.75,-1.0,Math.PI/2],kestrel:[0,-2.2,1.8,.5,Math.PI/2],farm:[0,-2.55,1.8,.6,-Math.PI/2],flat10:[1,-5.54,1.8,7.1,Math.PI/2],flat24:[2,-3.94,1.8,2.85,Math.PI/2],
  canary:[0,1.9,1.6,1.0,-Math.PI/2],clock:[1,1.19,1.75,1.15,-Math.PI/2],stillwater:[0,2.6,1.7,-1.3,-Math.PI/2],abendrot:[0,2.84,1.85,4.8,-Math.PI/2],dmflat:[1,3.72,1.75,.6,-Math.PI/2],dmtrullo:[0,.93,1.6,3.0,Math.PI],dmwhite:[0,4.5,1.75,1.5,-Math.PI/2],dmvilla:[0,-2.94,1.8,2,Math.PI/2]};

/* ---- faces, hands, pendulums, birds. An item: {x,y,z,rot, R: size of the dial, off: how far it stands out, st: 0 Roman 1 plain, pend:[y,out,length], bird:[y,out]} ---- */
let _ckG=null;function ckGeos(){if(_ckG)return _ckG;const G=_ckG={},hand=(l,w,z)=>{const q=new GB(),C=0x1b1917;q.quad([-w,-l*.2,z],[w,-l*.2,z],[w*.9,l*.72,z],[-w*.9,l*.72,z],C);q.tri([-w*1.9,l*.70,z],[w*1.9,l*.70,z],[0,l,z],C);q.tube([0,0,z-.004],[0,0,z+.02],.07,.06,10,0xa8843c,true);return q.build();};
  G.h=hand(.56,.042,.02);G.m=hand(.86,.028,.045);G.d=new THREE.CircleGeometry(1,36);{const q=new GB();q.box(-.012,-1,-.006,.012,0,.006,0xa8843c);q.tube([0,-1,-.012],[0,-1,.014],.13,.13,20,0xc49c48,true);q.tube([0,-1,.014],[0,-1,.018],.09,.02,16,0xd8b45a,true);G.p=q.build();}
  {const q=new GB();q.geo(new THREE.SphereGeometry(.020,10,8),0x3f6f86,new THREE.Matrix4().makeScale(.8,.9,1.25));q.geo(new THREE.SphereGeometry(.014,10,8),0x3f6f86,new THREE.Matrix4().setPosition(0,.016,.018));q.tube([0,.016,.030],[0,.014,.046],.005,.001,6,0xe0a030,true);for(const s of[-1,1])q.geo(new THREE.SphereGeometry(.0026,6,5),0x15130f,new THREE.Matrix4().setPosition(s*.009,.021,.027));q.box(-.004,-.012,-.10,.004,-.006,0,0x7a5a34,true);G.b=q.build();}
  const dial=k=>canTex(256,256,(q,w)=>{q.clearRect(0,0,w,w);q.fillStyle=k?'#f2efe6':'#f3e8cc';q.beginPath();q.arc(128,128,127,0,7);q.fill();q.strokeStyle='#2a2420';q.lineWidth=3;for(const r of[118,106]){q.beginPath();q.arc(128,128,r,0,7);q.stroke();}q.fillStyle='#2a2420';for(let i=0;i<60;i++){q.save();q.translate(128,128);q.rotate(i*Math.PI/30);q.fillRect(i%5?-1:-2.5,-118,i%5?2:5,12);q.restore();}
    q.textAlign='center';q.textBaseline='middle';q.font=k?'800 34px Rubik, sans-serif':'700 27px Georgia, serif';(k?[12,1,2,3,4,5,6,7,8,9,10,11]:['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']).forEach((n,i)=>{const a=i*Math.PI/6;q.save();q.translate(128+Math.sin(a)*84,128-Math.cos(a)*84);if(!k)q.rotate(a);q.fillText(n,0,2);q.restore();});if(!k){q.font='italic 600 13px Georgia, serif';q.fillText('Tick & Son',128,166);}});
  const bm=o=>{const m=new THREE.MeshBasicMaterial(o);m.onBeforeCompile=picSoft;return m;};G.dm=[0,1].map(k=>bm({map:dial(k),color:0xe8e2d6}));G.mt=new THREE.MeshBasicMaterial({vertexColors:true});return G;}
const _ckA=new THREE.Matrix4(),_ckB=new THREE.Matrix4(),_ckC=new THREE.Matrix4();
function ckSet(g,L){const G=ckGeos(),S={L,sig:-1,g:new THREE.Group()},im=(q,m,n)=>{const o=new THREE.InstancedMesh(q,m,Math.max(1,n));o.count=n;o.frustumCulled=false;S.g.add(o);return o;};g.add(S.g);
  for(const o of L)o.m=new THREE.Matrix4().makeRotationY(o.rot||0).setPosition(o.x,o.y,o.z);for(const k of[0,1]){const D=L.filter(o=>(o.st||0)===k);if(!D.length)continue;const d=im(G.d,G.dm[k],D.length);D.forEach((o,i)=>d.setMatrixAt(i,_ckA.copy(o.m).multiply(_ckB.makeScale(o.R,o.R,1).setPosition(0,0,o.off))));}
  S.h=im(G.h,G.mt,L.length);S.k=im(G.m,G.mt,L.length);S.P=L.filter(o=>o.pend);S.B=L.filter(o=>o.bird);if(S.P.length)S.p=im(G.p,G.mt,S.P.length);if(S.B.length)S.b=im(G.b,G.mt,S.B.length);return S;}
function ckMove(S){const q=Math.floor(W.hour*240),t=FX.time.value;
  if(q!==S.sig){S.sig=q;const h=-W.hour%12/12*6.28319,m=-(W.hour%1)*6.28319;S.L.forEach((o,i)=>{for(const[M,a]of[[S.h,h],[S.k,m]])M.setMatrixAt(i,_ckA.copy(o.m).multiply(_ckB.makeTranslation(0,0,o.off)).multiply(_ckC.makeRotationZ(a)).multiply(_ckB.makeScale(o.R,o.R,.35)));});S.h.instanceMatrix.needsUpdate=S.k.instanceMatrix.needsUpdate=true;}
  if(S.p){S.P.forEach((o,i)=>{const[y,z,l]=o.pend;S.p.setMatrixAt(i,_ckA.copy(o.m).multiply(_ckB.makeTranslation(0,y,z)).multiply(_ckC.makeRotationZ(.11*Math.sin(t*Math.PI*(l<.3?2:1)+(o.ph||0)))).multiply(_ckB.makeScale(l<.3?l*1.0:l*.62,l,.5)));});S.p.instanceMatrix.needsUpdate=true;}
  /* on the hour, out it comes, for as long as the hour takes to strike */
  if(S.b){const u=(W.hour%1)*60,out=u<6?Math.abs(Math.sin(u*2.6)):0;if(out||S.o){S.o=out;}S.b.visible=out>.05;if(S.b.visible){S.B.forEach((o,i)=>{const[y,z]=o.bird;S.b.setMatrixAt(i,_ckA.copy(o.m).multiply(_ckB.makeTranslation(0,y,z-.03+.09*out)));});S.b.instanceMatrix.needsUpdate=true;}}}

/* ---- the cases ---- */
/* a carved cuckoo clock, weights and all. Gives back the item for ckSet */
function ckCuckoo(b,x,y,z,rot,c){b.at(x,y,z,rot);const W1=c||0x5a3822,W2=0x3f2616,LF=0x6b4a2a;b.st(7);b.box(-.145,-.17,0,.145,.17,.125,W1,true);b.tri([-.145,.17,.122],[.145,.17,.122],[0,.31,.122],W1);
  for(const s of[-1,1]){const a=[s*.235,.09,.17],e=[0,.335,.17],f=[0,.335,-.0],h=[s*.235,.09,0],n=.018,q=(A,B,C,D)=>s>0?b.quad(A,B,C,D,W2):b.quad(B,A,D,C,W2),u=v=>[v[0],v[1]+n,v[2]];q(u(a),u(h),u(f),u(e));q(e,f,h,a);q(a,u(a),u(e),e);b.box(Math.min(0,s*.19)-.0,-.215,.02,Math.max(0,s*.19),-.17,.115,W1,true);
    /* leaves up the sides and a pair of fir cones on chains */
    for(let k=0;k<4;k++){const Y=-.13+k*.085;b.tri([s*.12,Y,.135],[s*.205,Y+.035,.128],[s*.125,Y+.065,.135],LF);b.tri([s*.205,Y+.035,.128],[s*.12,Y,.135],[s*.125,Y+.065,.135],LF);}
    b.st(9);const L=s>0?.62:.50;b.tube([s*.06,-.21,.07],[s*.06,-L,.07],.004,.004,4,0xb8964a);b.st(7);b.tube([s*.06,-L,.07],[s*.06,-L-.06,.07],.013,.024,8,0x4a3420,true);b.tube([s*.06,-L-.06,.07],[s*.06,-L-.13,.07],.024,.010,8,0x4a3420,true);}
  b.box(-.055,.235,.17,.055,.30,.176,LF,true);b.st(7);b.tube([0,-.02,.12],[0,-.02,.138],.098,.098,20,W2,true);b.st(0);b.box(-.034,.115,.124,.034,.185,.127,0x1a120c,true);for(const s of[-1,1])b.box(s>0?.036:-.062,.115,.124,s>0?.062:-.036,.185,.134,0x9a3a2a,true);b.m=null;
  return{x,y:y-.02,z,rot,R:.086,off:.1395,st:0,pend:[-.17,.055,.24],bird:[.155,.13],ph:x*3+z*5};}
const CKW=[0x5a3822,0x8a5f3a,0x3a2418,0x7a4c2c];
/* round, in a turned rim */
function ckRound(b,x,y,z,rot,R,c,st,mt){b.at(x,y,z,rot);b.st(mt?9:7);b.tube([0,0,0],[0,0,.045],R*1.20,R*1.20,28,c,true);b.tube([0,0,.045],[0,0,.062],R*1.18,R*1.05,28,c,false);b.m=null;return{x,y,z,rot,R,off:.050,st};}
/* the schoolroom sort: eight sides and a little window for the pendulum */
function ckSchool(b,x,y,z,rot,R,c){b.at(x,y,z,rot);b.st(7);b.box(-R*.62,-R*2.35,0,R*.62,-R*.7,.085,c,true);b.tri([-R*.62,-R*2.35,.05],[R*.62,-R*2.35,.05],[0,-R*2.8,.05],c);b.tri([R*.62,-R*2.35,.05],[-R*.62,-R*2.35,.05],[0,-R*2.8,.05],c);b.tube([0,0,0],[0,0,.10],R*1.32,R*1.32,8,c,true);b.st(9);b.tube([0,0,.10],[0,0,.115],R*1.08,R*1.02,28,0xb08a4a);b.st(0);b.box(-R*.42,-R*2.1,.086,R*.42,-R*1.30,.089,0x1e1610,true);b.m=null;return{x,y,z,rot,R,off:.106,st:0,pend:[-R*.9,.098,R*.98],ph:x+z};}
/* a long case, as tall as a man, with its pendulum behind glass */
function ckLong(b,x,z,rot,c,h){b.at(x,0,z,rot);const D=new THREE.Color(c).multiplyScalar(.72).clone(),T=h||2.12;b.st(7);b.box(-.25,0,0,.25,.07,.27,D,true);b.box(-.235,.07,0,.235,.56,.255,c);b.box(-.165,.14,.255,.165,.49,.262,D,true);b.box(-.255,.56,0,.255,.60,.275,D,true);
  for(const s of[-1,1])b.box(s>0?.10:-.17,.60,0,s>0?.17:-.10,1.52,.21,c);b.box(-.17,.60,0,.17,1.52,.05,0x2a1c12);b.box(-.17,.60,.0,.17,.68,.21,c);b.box(-.17,1.44,.0,.17,1.52,.21,c);b.box(-.245,1.52,0,.245,1.57,.265,D,true);b.box(-.225,1.57,0,.225,T-.10,.24,c);b.box(-.265,T-.10,0,.265,T-.05,.28,D,true);
  b.tri([-.24,T-.05,.24],[.24,T-.05,.24],[0,T+.10,.24],c);b.quad([-.24,T-.05,0],[-.24,T-.05,.24],[0,T+.10,.24],[0,T+.10,0],D);b.quad([.24,T-.05,.24],[.24,T-.05,0],[0,T+.10,0],[0,T+.10,.24],D);b.st(9);b.ball(0,T+.12,.12,.028,0xc9a45a);b.tube([0,1.80,.24],[0,1.80,.252],.185,.180,30,0xb08a4a,true);for(const s of[-1,1]){b.tube([s*.045,1.44,.12],[s*.045,1.05-.10*s,.12],.003,.003,4,0xc9a45a);b.tube([s*.045,1.05-.10*s,.12],[s*.045,.88-.10*s,.12],.028,.028,12,0xc9a45a,true);}
  b.shade(0,.2,.9,.8,.5);b.m=null;HF.at(b,x,z,rot);HF.sol(b,-.26,.26,0,.28);HF.end(b);return{x,y:1.80,z,rot,R:.165,off:.2545,st:0,pend:[-.36,.155,.72],ph:x+z*2};}
/* for a mantelpiece: an arched case on feet */
function ckMantel(b,x,y,z,rot,c,k){b.at(x,y,z,rot);b.st(7);const s=k||1;b.box(-.13*s,0,-.05,.13*s,.03,.06,0x3a2418,true);b.box(-.105*s,.03,-.04,.105*s,.17*s,.05,c);{const n=10;for(let i=0;i<n;i++){const a=i/n*Math.PI,e=(i+1)/n*Math.PI,q=(t,Z)=>[Math.cos(t)*.105*s,.17*s+Math.sin(t)*.09*s,Z];b.tri([0,.17*s,.05],q(a,.05),q(e,.05),c);b.tri([0,.17*s,-.04],q(e,-.04),q(a,-.04),c);b.quad(q(a,.05),q(a,-.04),q(e,-.04),q(e,.05),c);}}b.st(9);b.tube([0,.155*s,.05],[0,.155*s,.056],.078*s,.074*s,22,0xc09a4a,true);b.m=null;return{x:x,y:y+.155*s,z,rot,R:.068*s,off:.0575,st:k?1:0};}
/* a pocket watch lying open or propped up; the dial faces out of its own z */
function ckWatchG(p){const A=0xc49c48,B=0xa8843c;p.tube([0,0,-.10],[0,0,.10],1.0,1.0,36,A,true);p.tube([0,0,.10],[0,0,.16],1.0,.90,36,A);p.tube([0,0,-.10],[0,0,-.18],1.0,.80,36,B,true);p.tube([0,1.0,0],[0,1.18,0],.13,.13,12,A,true);p.tube([0,1.18,0],[0,1.32,0],.18,.16,14,B,true);const n=16;for(let i=0;i<n;i++){const a=i/n*6.2832,e=(i+1)/n*6.2832;p.tube([Math.cos(a)*.26,1.44+Math.sin(a)*.26,0],[Math.cos(e)*.26,1.44+Math.sin(e)*.26,0],.045,.045,6,A);}}

/* ---- the shop ---- */
function ckGear(R,n,w,c){const p=new GB(),q=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];for(let i=0;i<n;i++){const a=i/n*6.28319,s=6.28319/n;p.tube(q(a+s*.25,R*.94,-w/2),q(a+s*.25,R*.94,w/2),0,0,3,c);const T=[q(a+s*.08,R*.95,w/2),q(a+s*.42,R*.95,w/2),q(a+s*.34,R*1.07,w/2),q(a+s*.16,R*1.07,w/2)];p.quad(T[0],T[1],T[2],T[3],c);p.quad(...[T[1],T[0],T[3],T[2]].map(v=>[v[0],v[1],-w/2]),c);p.quad(T[1],[T[1][0],T[1][1],-w/2],[T[2][0],T[2][1],-w/2],T[2],c);p.quad([T[0][0],T[0][1],-w/2],T[0],T[3],[T[3][0],T[3][1],-w/2],c);p.quad([T[3][0],T[3][1],-w/2],T[3],T[2],[T[2][0],T[2][1],-w/2],c);
    for(const z of[1,-1]){const o=[q(a,R*.76,z*w/2),q(a,R*.96,z*w/2),q(a+s,R*.96,z*w/2),q(a+s,R*.76,z*w/2)];z>0?p.quad(...o,c):p.quad(o[1],o[0],o[3],o[2],c);}p.quad(q(a+s,R*.76,w/2),q(a,R*.76,w/2),q(a,R*.76,-w/2),q(a+s,R*.76,-w/2),c);p.quad(q(a,R*.96,w/2),q(a+s,R*.96,w/2),q(a+s,R*.96,-w/2),q(a,R*.96,-w/2),c);}
  for(let k=0;k<5;k++){const a=k*1.2566;p.tube(q(a,R*.08,0),q(a,R*.80,0),R*.055,R*.045,6,c);}p.tube([0,0,-w],[0,0,w*1.3],R*.15,R*.13,14,0x8a8f96,true);return p.build();}
function ckShop(b,g){const L=[],PI=Math.PI,r=mulberry(1874);
  /* the window: they look out at the street, as they always have, and a few alarm clocks look in */
  b.st(7);b.box(-4.0,0,2.35,-1.5,.5,3.2,0x4a3020);b.box(-4.05,.5,2.3,-1.45,.54,3.25,0x7c5232,true);b.solids.push([-4.05,-1.45,2.28,3.3]);for(let k=0;k<5;k++)L.push(ckMantel(b,-3.75+k*.46,.54,2.90,0,CKW[k%3],0));for(let k=0;k<4;k++)L.push(ckMantel(b,-3.55+k*.52,.54,2.44,PI,[0x8a2a3a,0x3a5470,0x2f5a4a,0xc48a35][k],.72));
  /* the long wall: schoolroom clocks above, then rounds and cuckoos. Not one of them agrees to be straight */
  for(let k=0;k<5;k++)L.push(k%2?ckRound(b,-4.24,2.12,1.7-k*.92,PI/2,.20,[0xb08a4a,0x8a2a3a][k>>1],k>>1,k===1):ckSchool(b,-4.24,2.12,1.7-k*.92,PI/2,.17,CKW[(k>>1)%3]));
  for(let k=0;k<5;k++)L.push(k%2?ckCuckoo(b,-4.24,1.52,1.24-k*.92+.46,PI/2,CKW[(k+1)%4]):ckRound(b,-4.24,1.30,1.24-k*.92+.46,PI/2,.13+.02*(k%3),[0x5a3822,0x2f5a4a,0xb08a4a][k>>1],1,k===4));
  for(let k=0;k<3;k++)L.push(ckCuckoo(b,-4.24,1.78,-3.05-k*.78,PI/2,CKW[k]));
  /* the back wall */
  for(let k=0;k<5;k++)L.push(k%2?ckSchool(b,-3.75+k*.9,2.05,-5.54,0,.19,CKW[k%4]):ckRound(b,-3.75+k*.9,2.08,-5.54,0,k===2?.30:.21,[0xb08a4a,0x3a2418,0x7a4c2c][k>>1],k===2?0:1,k===0));
  for(let k=0;k<4;k++)L.push(ckRound(b,-3.3+k*.9,1.34,-5.54,0,.14,CKW[k],k&1,0));
  /* the wall by the door: three long cases, a cuckoo and a round one */
  L.push(ckLong(b,.335,.55,-PI/2,0x6a3f24,2.12),ckLong(b,.335,-1.75,-PI/2,0x4a2f1f,2.22),ckLong(b,.335,-3.0,-PI/2,0x8a5f3a,2.02));L.push(ckRound(b,.335,1.75,-.6,-PI/2,.24,0x8a2a3a,0,0));L.push(ckCuckoo(b,.335,1.75,1.35,-PI/2,0x7a4c2c));L.push(ckRound(b,.335,1.75,-4.3,-PI/2,.18,0xb08a4a,1,1));
  /* his bench, which is also the counter. A green cloth, and half a watch on it */
  const Y=.95;b.st(4);b.box(-4.24,0,-.95,-1.55,Y-.05,-.30,0x5a3a26);b.st(7);b.box(-4.24,Y-.05,-1.02,-1.47,Y,-.22,0x7c5232,true);b.box(-4.24,.0,-.30,-1.55,.10,-.285,0x3a2418,true);b.solids.push([-4.3,-1.5,-1.0,-.24]);b.shade(-2.9,-.5,3.2,1.5,.55);b.st(3);b.box(-3.35,Y,-.92,-2.35,Y+.004,-.34,0x2f5a4a,true);
  /* the watch: its case, its dial, its works, its wheels, and one screw he'll be looking for on Monday */
  const w=(x,z,R)=>{b.st(9);b.tube([x,Y+.004,z],[x,Y+.022,z],R,R,26,0xc49c48,true);};w(-2.86,-.60,.062);b.tube([-2.86,Y+.022,-.60],[-2.86,Y+.024,-.60],.054,.054,26,0xd8c89a,true);for(const[dx,dz,R,c]of[[-.018,-.012,.022,0xb8903a],[.024,.006,.017,0x9aa0a6],[-.002,.030,.012,0xb8903a],[.018,-.030,.010,0xb0402c]]){b.tube([-2.86+dx,Y+.024,-.60+dz],[-2.86+dx,Y+.029,-.60+dz],R,R,14,c,true);b.tube([-2.86+dx,Y+.029,-.60+dz],[-2.86+dx,Y+.034,-.60+dz],.004,.003,6,0x55595e,true);}w(-2.86,-.735,.010);
  b.st(0);b.tube([-2.66,Y+.004,-.56],[-2.66,Y+.007,-.56],.055,.055,26,0xf3e8cc,true);b.box(-2.662,Y+.007,-.60,-2.658,Y+.008,-.56,0x1b1917,true);b.st(9);for(let k=0;k<11;k++){const a=k*2.4,q=.05+.018*k,R=.006+.010*r();b.tube([-3.08+Math.cos(a)*q*.8,Y+.004,-.60+Math.sin(a)*q*.7],[-3.08+Math.cos(a)*q*.8,Y+.008,-.60+Math.sin(a)*q*.7],R,R,12,k%3?0xb8903a:0x9aa0a6,true);}
  for(const s of[-1,1])b.tube([-2.50,Y+.008,-.78],[-2.47+s*.008,Y+.008,-.60],.004,.003,5,0xaeb4b8);for(let k=0;k<4;k++){b.tube([-3.28+k*.03,Y+.008,-.50],[-3.28+k*.03,Y+.008,-.40],.004,.002,5,0xaeb4b8);b.tube([-3.28+k*.03,Y+.010,-.60],[-3.28+k*.03,Y+.010,-.50],.007,.007,7,[0xc4372a,0x2f6fb0,0x2f5a4a,0xd8a23a][k],true);}
  /* eyeglass, a bench lamp bent over it, the till, three watches for sale on a velvet block */
  b.st(0);b.tube([-2.44,Y+.004,-.46],[-2.44,Y+.05,-.46],.022,.030,14,0x1c1d20,true);b.st(9);b.tube([-3.55,Y,-.74],[-3.55,Y+.02,-.74],.085,.08,16,0x2f5a4a,true);b.tube([-3.55,Y+.02,-.74],[-3.50,Y+.34,-.74],.010,.010,6,0xb08a4a);b.tube([-3.50,Y+.34,-.74],[-3.16,Y+.46,-.68],.010,.010,6,0xb08a4a);b.tube([-3.18,Y+.48,-.68],[-3.10,Y+.36,-.66],.03,.095,16,0x2f5a4a);b.st(6);b.quadDisc(-3.10,Y+.375,-.66,.075,0xffe0a4);
  b.at(-3.92,Y,-.60,PI);b.st(9);b.box(-.17,0,-.15,.17,.13,.15,0x8a6a34,true);b.box(-.18,.13,-.05,.18,.32,.15,0x9a7a3c,true);b.box(-.15,.32,.0,.15,.42,.10,0x8a6a34,true);b.st(0);b.box(-.12,.335,-.004,.12,.405,0,0xf3e8cc,true);for(let i=0;i<5;i++)for(let j=0;j<2;j++)b.tube([-.12+i*.06,.135+j*.0,-.12+j*.045],[-.12+i*.06,.155,-.12+j*.045],.018,.018,10,0xf0ece2,true);b.st(9);b.tube([.18,.2,.05],[.24,.2,.05],.009,.009,6,0xc9a45a);b.tube([.24,.2,.05],[.24,.30,.05],.009,.009,6,0xc9a45a);b.m=null;b.st(3);b.box(-2.12,Y,-.72,-1.66,Y+.05,-.42,0x5a2430,true);b.quad([-2.12,Y+.05,-.44],[-1.66,Y+.05,-.44],[-1.66,Y+.17,-.66],[-2.12,Y+.17,-.66],0x5a2430);b.quad([-1.66,Y+.05,-.67],[-2.12,Y+.05,-.67],[-2.12,Y+.17,-.66],[-1.66,Y+.17,-.66],0x5a2430);
  /* a chest of little drawers behind him, a stool, a rug, lamps */
  HF.at(b,-4.24,-1.95,PI/2);b.st(7);b.box(-.52,0,0,.52,1.02,.34,0x4a3020,true);for(let i=0;i<6;i++)for(let j=0;j<7;j++){b.st(7);b.box(-.49+i*.165,.06+j*.134,.34,-.345+i*.165,.175+j*.134,.352,(i*3+j)%4?0x7c5232:0x8a6242,true);b.st(9);b.ball(-.417+i*.165,.118+j*.134,.358,.009,0xc9a45a);}HF.sol(b,-.52,.52,0,.36);HF.end(b);L.push(ckMantel(b,-4.05,1.02,-1.75,PI/2,0x3a5470,.72));b.st(0);b.box(-4.16,1.02,-2.22,-3.96,1.16,-2.05,0x8a5a34,true);
  HF.rug(b,-1.25,.0,-.6,2.9,0x5a2430,0xc9a96a);for(const[x,z]of[[-2.7,1.2],[-.6,1.2],[-2.6,-2.6],[-.7,-3.6]])HF.lamp(b,x,z,2.15,2.7,0x2f5a4a);
  /* the works of a tower clock, on two oak bearers. The wheels turn (below), and you can wind it */
  {const x=-2.35,z=-4.1;b.at(x,0,z,0);const I=0x2f4a3c,BR=0x6a4a30;b.st(7);for(const s of[-.58,.58]){b.box(s-.07,.36,-.42,s+.07,.50,.42,BR,true);for(const q of[-.34,.34])b.box(s-.05,0,q-.05,s+.05,.36,q+.05,BR);}b.st(9);for(const q of[-.24,.24]){for(const s of[-.62,.62])b.box(s-.035,.50,q-.025,s+.035,1.42,q+.025,I,true);b.box(-.66,.50,q-.025,.66,.57,q+.025,I,true);b.box(-.66,1.36,q-.025,.66,1.43,q+.025,I,true);for(const s of[-.62,.62])b.ball(s,1.46,q,.038,0xc9a45a);}
   for(const s of[-.62,.62])for(const y of[.535,1.395])b.tube([s,y,-.24],[s,y,.24],.016,.016,7,I);
   for(const[X,y]of[[-.25,.98],[.26,1.12],[.05,1.27]])b.tube([X,y,-.26],[X,y,.27],.012,.012,8,0x8a8f96,true);b.tube([-.25,.98,-.18],[-.25,.98,.08],.115,.115,18,0x7a5636,true);for(let k=0;k<9;k++)b.tube([-.25,.98,-.165+k*.027],[-.25,.98,-.150+k*.027],.128,.128,16,0xb8a078,true);b.tube([-.13,.98,-.05],[-.13,.10,-.05],.009,.009,5,0xb8a078);b.tube([-.13,.30,-.05],[-.13,.10,-.05],.07,.07,14,0x3a3d42,true);
   b.shade(0,0,1.9,1.4,.55);b.m=null;b.solids.push([x-.72,x+.72,z-.46,z+.46]);const add=(G,X,y,Z)=>{const m=new THREE.Mesh(G,hLeafMat());m.position.set(x+X,y,z+Z);g.add(m);return m;};
   CK.gears=[[add(ckGear(.31,48,.04,0xb8903a),-.25,.98,.13),.10]];
   CK.gears.push([add(ckGear(.10,16,.035,0x9aa0a6),.16,1.06,.13),-.31],[add(ckGear(.20,30,.03,0xb8903a),.16,1.06,.185),-.31],[add(ckGear(.08,12,.03,0x9aa0a6),.42,1.18,.185),.775]);
   {const q=new GB();q.box(-.016,-.012,0,.016,.20,.022,0x3a3d42,true);q.tube([0,.185,.02],[0,.185,.13],.016,.018,10,0x7a4c2c,true);CK.crank=add(q.build(),-.25,.98,.28);}
   L.push({x:x+.42,y:1.24,z:z-.02,rot:0,R:.0001,off:0,st:0,pend:[0,-.06,1.02],ph:.4});L.push(ckRound(b,x-.30,1.62,z+.0,0,.13,0xb08a4a,0,1));b.st(9);b.tube([x-.30,1.43,z+.02],[x-.30,1.50,z+.02],.014,.014,8,0x8a8f96,true);}
  b.people.push(look(r,{kind:'staff',top:0x3a3f4a,leg:0x2a2a2e,hair:0xe0dcd2,skin:.12,size:.97,phase:.7,x:-2.75,z:-1.48,yaw:PI,pose:3}));
  picMesh(g,canTex(512,200,(c,W_,H_)=>{c.fillStyle='#2a1c14';c.fillRect(0,0,W_,H_);c.strokeStyle='#ffd98a';c.lineWidth=5;c.strokeRect(10,10,W_-20,H_-20);c.fillStyle='#ffd98a';c.textAlign='center';c.textBaseline='middle';c.font='700 46px Georgia, serif';c.fillText('Please do not ask',W_/2,72);c.fillText('him the time',W_/2,128);}),.62,.242,-1.0,1.5,-5.53,0);
  CK.set=ckSet(g,L);}
/* E, for homeSpot() in homes.js: only from the shop's side of the wall */
const ckIn=()=>{const B=HM.cur;if(!B||B.k!=='clock'||HM.lv||HM.st)return false;return toLocal(B,FT.x,FT.z)[0]<.4;};
const CKSPOTS=[{x:-2.75,z:-.6,r:1.75,on:ckIn,p:'E: Talk to Mr Tick',f:()=>ckMenu()},{x:-2.35,z:-3.7,r:1.5,on:ckIn,p:()=>CK.wind>0?'':'E: Wind the tower clock',f(){if(CK.wind>0)return;CK.wind=3.4;toast('Mr Tick','"'+pick(['Eleven turns. Not twelve. We had a twelve once','It drives nothing. It just likes to be asked','Gently. It\'s older than the church'])+'"');}}];
const CKSAY=['"The son? I am the son. I\'m seventy-four."','"People ask if I have the time. I have two hundred and six of it."','"A cuckoo clock is a clock that wants attention. I respect it."','"The big one outside is right. It\'s the town that\'s late."','"That watch has been on the bench since my father. No, he\'s not in a hurry either."','"You sleep behind the big clock? Then you know why I live in Grubenau."','"Twice a year they put the hour back. Nobody ever says where."'];
let _ckN=0;
const CKP={w:45,c:140};
function ckMenu(){const mine=HOMES.filter(h=>HOWN.own.has(h.k)&&CKHANG[h.k]),free=mine.filter(h=>!CKOWN.c.has(h.k)),short=c=>'You\'re £'+Math.ceil(c-P.cash)+' short',pay=(c,w)=>{P.cash-=c;ledger(w,-c);note('Bank','£'+c+' · '+w);sfx('delivery-done',.5);};
  const hang=h=>{closeBoard();if(P.cash<CKP.c||CKOWN.c.has(h.k))return;pay(CKP.c,'Cuckoo clock');CKOWN.c.add(h.k);ckSave();toast('Mr Tick','"It\'ll be up by the time you\'re home. I know a man with a ladder."');};
  openMenu('Tick & Son',[{label:'A pocket watch',sub:CKOWN.w?'You\'ve got one. It\'s in your pocket, which was rather the idea':'Brass, wound by hand. On foot, with nothing else to do, E gets it out',price:CKOWN.w?'Yours':'£'+CKP.w,off:CKOWN.w||P.cash<CKP.w,why:CKOWN.w?'One pocket, one watch':short(CKP.w),act:()=>{closeBoard();pay(CKP.w,'Pocket watch');CKOWN.w=true;ckSave();toast('Mr Tick','"Wind it when you clean your teeth. Morning is enough."');}},
    {label:'A cuckoo clock for your home',sub:!mine.length?'He\'d want a wall to put it on. Come back when you\'ve bought a place':!free.length?'Every home you own has one. He\'s impressed, and slightly worried':'Hung for you, in a spot he\'ll choose. It comes out on the hour',price:'£'+CKP.c,off:!free.length||P.cash<CKP.c,why:!mine.length?'You haven\'t got a home to hang it in yet':!free.length?'There\'s one in every home you own':short(CKP.c),act:()=>free.length===1?hang(free[0]):openMenu('Which home?',[...free.map(h=>({label:h.name,sub:h.where,price:'£'+CKP.c,act:()=>hang(h)})),{label:'Not today',sub:'',act:closeBoard}])},
    {label:'Pass the time of day',sub:'He has plenty',act:()=>{closeBoard();toast('Mr Tick',CKSAY[_ckN++%CKSAY.length]);}},{label:'Just listening, thanks',sub:'',act:closeBoard}]);}

/* ---- cuckoo clocks on people's walls: yours and your mate's ---- */
{const m0=myState;myState=function(){const s=m0();let q=0;HOMES.forEach((h,i)=>{if(CKOWN.c.has(h.k))q+=2**i;});s.CK=q||null;return s;};}
const ckHas=h=>CKOWN.c.has(h.k)||[...COOP.peers.values()].some(s=>s.raw&&typeof s.raw.CK==='number'&&hBit(num(s.raw.CK,0,2**40,0),HOMES.indexOf(h)));
function ckHomes(){for(const h of HOMES){const c=CKHANG[h.k],B=c&&hbOf(h),L=B&&B.levels[c[0]];if(!L||!L.inner||!L.mat)continue;const on=ckHas(h);let q=CK.homes.get(h.k);if(on&&!q){const b=new Room(),g=new THREE.Group(),it=ckCuckoo(b,...c.slice(1));g.add(new THREE.Mesh(b.build(),L.mat));L.inner.add(g);q={g,L,B,S:ckSet(g,[it])};CK.homes.set(h.k,q);}if(q)q.g.visible=on;}}

/* ---- every frame ---- */
function ckTick(dt){if((CK.t-=dt)<0){CK.t=.6;ckHomes();}
  for(const q of CK.homes.values())if(q.g.visible&&q.L.inner.visible)ckMove(q.S);ckWatch(dt);
  const B=CK.B||(CK.B=HBLD.find(b=>b.k==='clock'));if(!B||!CK.set)return;const L=B.levels[0];if(!L.inner.visible)return;ckMove(CK.set);const inn=ckIn(),t=FX.time.value;
  /* it goes a tooth at a time, as they do; faster while it's wound */
  const s=Math.floor(t*2)+Math.min(1,(t*2%1)*5);if(CK.wind>0){CK.wind-=dt;CK.a=(CK.a||0)+dt*5.5;if(CK.crank)CK.crank.rotation.z=-CK.a;const n=Math.floor(CK.a*1.6);if(n!==CK.wn){CK.wn=n;if(inn)sfx('clock-tick',.5);}}for(const[m,k]of CK.gears)m.rotation.z=(s*.22+(CK.a||0)*.8)*k;
  if(!inn){CK.at=0;return;}CK.at+=dt;const q=Math.floor(t*2);if(q!==CK.s){CK.s=q;sfx('clock-tick',q%2?.10:.17);AMB.later.push([.17,()=>sfx('clock-tick',.05)]);}
  if(CK.at>.8&&t-CK.said>90){CK.said=t;toast('Mr Tick',pick(['"Mind the pendulums."','"Ah. A customer. Or lost?"','"Touch anything you like. They all need setting anyway."']));}else if(CK.said>t)CK.said=-99;}

/* ---- the pocket watch: E on foot, when there's nothing else E could do ---- */
const CKH={on:false,t:0,g:null};
const ckWords=()=>{const m=Math.floor(W.hour*60+.001)%1440,h=Math.floor(m/60),q=m%60,N=['twelve','one','two','three','four','five','six','seven','eight','nine','ten','eleven'],r=Math.round(q/5)*5,H=N[(h+(r>30?1:0))%12],T={5:'five',10:'ten',15:'quarter',20:'twenty',25:'twenty-five',30:'half'};return r===0||r===60?'Just about '+H+(H==='twelve'?'':' o\'clock'):r===30?'Half past '+H:r<30?T[r]+' past '+H:T[60-r]+' to '+H;};
function ckShow(){const G=ckGeos(),o=CKH;if(!o.g){o.g=new THREE.Group();const p=new GB();ckWatchG(p);const add=(q,m,n)=>{const e=new THREE.Mesh(q,m);e.renderOrder=60+n;e.frustumCulled=false;o.g.add(e);return e;};const cm=warmMat({gl:.5});add(p.build(),cm,0);const d=add(G.d,G.dm[0],1);d.scale.setScalar(.88);d.position.z=.162;o.h=add(G.h,G.mt,2);o.m=add(G.m,G.mt,3);for(const e of[o.h,o.m]){e.scale.set(.88,.88,.5);e.position.z=.168;}
    /* the chain, down over your fingers and back to the pocket */{const q=new GB();let a=[0,1.70,0];for(let i=1;i<26;i++){const u=i/25,e=[Math.sin(u*1.7)*2.0,1.70+Math.sin(u*3.0)*.32-u*u*3.9,-.35-u*.55];q.tube(a,e,i%2?.05:.035,i%2?.05:.035,6,i%2?0xc49c48:0x9a7636);a=e;}add(q.build(),cm,0);}
    o.hand=new THREE.Mesh(meGripGeo('pinch',true),handMat());o.hand.frustumCulled=false;o.g.add(o.hand);o.hand.scale.setScalar(1/.036);o.hand.position.set(1.02,-.35,-.12);o.hand.rotation.set(-1.25,-.35,.55,'YXZ');camera.add(o.g);o.g.scale.setScalar(.036);}
  o.on=true;o.t=0;sfx('clock-tick',.5);const s=ckWords();toast(s[0].toUpperCase()+s.slice(1),'by your pocket watch');}
function ckWatch(dt){const o=CKH;if(!o.g)return;if(!o.on){o.g.visible=false;return;}o.t+=dt;const k=smooth(0,.35,o.t)*(1-smooth(2.9,3.3,o.t));if(o.t>3.3||!P.foot||phoneOpen||boardOpen||SHF.work)o.on=false;o.g.visible=o.on;o.g.position.set(.085-.02*(1-k),-.075-.22*(1-k),-.34);o.g.rotation.set(-.18-.5*(1-k),-.12,.04*Math.sin(FX.time.value*1.3));o.h.rotation.z=-W.hour%12/12*6.28319;o.m.rotation.z=-(W.hour%1)*6.28319;}
{const i0=interact;interact=function(){if(CKOWN.w&&P.foot&&!(P.job&&P.job.at==='hand')&&!SHF.on&&!CINE.sit&&!CKH.on&&!boardOpen&&!phoneOpen&&$('prompt').style.display==='none'){ckShow();return;}i0();};}

/* ---- on the map ---- */
PLK.clocks={name:'Clockmaker',near:'Clockmaker',col:'#5a3822',fg:'#ffd98a',pri:4.3};PLG.clocks={f:'M12 3a9 9 0 1 1 0 18a9 9 0 0 1 0-18z',c:'M11.200 6.500h1.600v5l3.600 2.200-.9 1.400-4.300-2.700z'};
{const p0=homePlaces;homePlaces=function(add,way){p0(add,way);const B=HBLD.find(b=>b.k==='clock');if(B){const n='Tick & Son, Varnholt';add('clocks',n,B.x,B.z,way(n,'clocks',B.front.x,B.front.z,B.y));}};}
