/* ---------- bears on the tank ----------
   An old mohair teddy, or the panda they sell at the zoo in Lanshu, sat on the tank behind the filler cap and held on with a leather strap round the handlebars. On a bike
   with no tank he has the front of the seat. Neither's for sale: the teddy's won at the stalls at Festamar, and somebody's left the panda by
   the glass at the zoo's panda enclosure (js/yu/yuzoo.js). The grey one's for winning a race at Wethercote (js/races.js), the black one's in the post to the
   lake camp (js/ttcamp.js), and the felt one's beside a cairn on a trail in Altanuur (js/altown.js). Yours for good once you have one: he goes from bike to bike, and faces the road or you.
     BEAR.own   the ones you have; BEAR.on: which, on which bike, facing which way
     bearNo()   the one on the bike you're riding, as a number for your mate (key TB): 1 more than its place in BEARS, and 8 more if he's facing you
     bearGive(k, say)   he's yours, and on this bike. False if you had him already */
const BEARS=[   /* only ever add to the end, and never more than 7: a mate hears which as three bits */
  {k:'teddy',n:'Old teddy bear',he:'the bear',s:'Growls if you tip him. One ear\'s been sewn back on, by somebody who minded'},
  {k:'panda',n:'Zoo panda',he:'the panda',s:'Stuffed with straw. Has brought his own lunch'},
  {k:'grey',n:'Grey racing bear',he:'the grey bear',s:'First place at Wethercote. He\'d like it known he was never worried'},
  {k:'black',n:'Black bear from the post',he:'the black bear',s:'The label says "To". Nobody ever finished it'},
  {k:'felt',n:'Felt bear in a hat',he:'the felt bear',s:'Made of felt, somewhere in Altanuur. The hat doesn\'t come off. People have tried'},
  {k:'gold',n:'Golden bear',he:'the golden bear',s:'For being good at rather a lot. Try to be normal about it'}];
const BEAR={own:new Set(),on:null,f:1};      /* on: {i, b: the bike's id, f: 1 facing you}; f: which way they like to sit, until you turn them */
try{const o=JSON.parse(localStorage.getItem('lm-bear')||'null');if(o&&Array.isArray(o.own)){for(const k of o.own)if(BEARS.some(b=>b.k===k))BEAR.own.add(k);const q=o.on;if(o.f===0)BEAR.f=0;if(q&&BEARS[q.i]&&BEAR.own.has(BEARS[q.i].k)&&FLEET.some(b=>b.id===q.b))BEAR.on={i:q.i,b:q.b,f:BEAR.f};}}catch(_){}
const bearKeep=()=>{try{localStorage.setItem('lm-bear',JSON.stringify({own:[...BEAR.own],on:BEAR.on,f:BEAR.f}));}catch(_){}},
  bearHere=()=>BEAR.on&&BEAR.on.b===FLEET[FLT.on].id?BEAR.on:null,bearNo=()=>{const o=bearHere();return o?o.i+1+8*o.f:0;};
function bearSit(i){BEAR.on=i<0?null:{i,b:FLEET[FLT.on].id,f:BEAR.f};bearKeep();sfx('gear-up',.5);}
function bearGive(k){if(BEAR.own.has(k))return false;BEAR.own.add(k);bearSit(BEARS.findIndex(b=>b.k===k));return true;}

/* ---- what he's made of. Everything's in metres, sat at the origin and looking along -z; the head's apart, so that it can nod ---- */
const _bearG={};
function bearGeo(i){if(_bearG[i])return _bearG[i];const T0=!i,PD=i===1,GR=i===2,BK=i===3,FB=i===4,GD=i===5,M=[0x8a5732,0xf1ece0,0x8f969f,0x2e2c31,0xb98d5e,0xe2b23a][i],D=PD?0x26242a:FB?0xa67c50:M,FELT=[0xd8bd92,0x3a363c,0xd8d4cc,0x9a7c58,0xe6d6b8,0xfff0c0][i],SN=[0xb98c5c,M,0xc4c8cc,0xb58d5e,0xdcbf93,0xf6d884][i],NOSE=0x20160f,FU=FB?.42:1,C=new THREE.Color(),out={};
  const part=()=>({p:[],n:[],c:[],f:[],ix:[]}),add=(G,g,col,fur,wear)=>{const P_=g.attributes.position,N=g.attributes.normal,k=G.p.length/3;C.set(col);for(let q=0;q<P_.count;q++){const x=P_.getX(q),y=P_.getY(q),z=P_.getZ(q);G.p.push(x,y,z);G.n.push(N.getX(q),N.getY(q),N.getZ(q));const w=wear?wear(x,y,z):0;G.c.push(C.r*(1-w*.12),C.g*(1-w*.2),C.b*(1-w*.3));G.f.push((fur>0?fur*FU:fur)*(1-w*.85));}const I=g.index;for(let q=0;q<I.count;q++)G.ix.push(I.getX(q)+k);},
    ell=(G,x,y,z,a,b,c,col,fur,r,wear,hi)=>add(G,new THREE.SphereGeometry(1,hi||18,hi?10:13).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r||[0,0,0]))),new THREE.Vector3(a,b,c))),col,fur,wear),
    /* a thread, or a ribbon, through some points */
    thr=(G,L,r,col,n)=>add(G,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(...p))),n||12,r,5),col,0);
  /* the body: pear-shaped, with the hump they used to have. Loved bald down the front */
  const B=part(),bald=(x,y,z)=>!T0?0:smooth(.030,.012,Math.hypot(x-.014,y-.078,(z+.058)*.6));
  ell(B,0,.066,.002,.056,.066,.052,M,1,0,bald);ell(B,0,.104,.012,.041,.042,.040,PD?D:M,1);
  for(const s of[-1,1]){/* arms: long, a bit bent, paws up */ell(B,s*.054,.102,-.004,.019,.040,.020,D,1,[.75,0,s*.42]);ell(B,s*.062,.070,-.034,.016,.034,.016,D,1,[1.15,0,s*.10]);ell(B,s*.060,.058,-.062,.0125,.0135,.006,FELT,0,[-.35,0,0],0,12);
    /* legs straight out, and the big feet */ell(B,s*.043,.028,-.046,.025,.024,.052,D,1,[0,s*-.18,0]);ell(B,s*.053,.036,-.094,.021,.033,.016,D,1,[-.12,s*-.18,0]);ell(B,s*.055,.037,-.108,.0155,.026,.0045,FELT,0,[-.12,s*-.18,0],0,12);for(let k=-1;k<2;k++)thr(B,[[s*.055+k*.008,.062,-.108],[s*.056+k*.009,.052,-.1135]],.0009,NOSE,3);}
  /* a tail nobody asked about, the seam up his front, and a patch where he's been mended */
  ell(B,0,.040,.052,.012,.011,.010,PD?0xf1ece0:M,1,0,0,12);
  if(!PD){thr(B,[[0,.030,-.0475],[0,.060,-.0515],[0,.090,-.047]],.0008,[0x4a2c14,0,0x565c64,0x17161a,0x7a4a26,0x9a6a10][i],10);if(T0){const q=new THREE.PlaneGeometry(.026,.024,3,3),a=q.attributes.position;for(let k=0;k<a.count;k++){const x=a.getX(k)-.026,y=a.getY(k)+.056;a.setXYZ(k,x,y,-(.002+.0555*Math.sqrt(Math.max(0,1-(x/.056)**2-((y-.066)/.066)**2))));}q.index.array.reverse();q.computeVertexNormals();add(B,q,0x9c4a3a,0);
    for(const[x0,y0,x1,y1]of[[-.039,.068,-.013,.068],[-.013,.068,-.013,.044],[-.013,.044,-.039,.044],[-.039,.044,-.039,.068]])for(let k=0;k<4;k++){const t=(k+.5)/4,x=lerp(x0,x1,t),y=lerp(y0,y1,t),nx=(y1-y0)/.026*.003,ny=(x1-x0)/.026*.003,z=(X,Y)=>.001-.0572*Math.sqrt(Math.max(0,1-(X/.056)**2-((Y-.066)/.066)**2));thr(B,[[x-nx,y-ny,z(x-nx,y-ny)],[x+nx,y+ny,z(x+nx,y+ny)]],.0008,0xf2e4c4,2);}}}
  else{/* a sprig of bamboo under one arm */thr(B,[[.030,.040,-.066],[.052,.090,-.046],[.070,.158,-.036]],.0036,0x6f9a48,10);for(const[t,a]of[[.35,1],[.62,-1],[.9,1],[1,-.3]]){const y=lerp(.040,.158,t),x=lerp(.030,.070,t),g=new THREE.ConeGeometry(.0065,.050,4);g.scale(1,1,.25);g.rotateZ(-1.1*a);g.translate(x+.022*a,y+.010,lerp(-.066,-.036,t));add(B,g,0x5f8f3c,0);}}
  /* a ribbon, tied by somebody in a hurry */
  const box=(G,x,y,z,a,b,c,r,col)=>add(G,new THREE.BoxGeometry(a,b,c).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),new THREE.Vector3(1,1,1))),col,0);
  {const col=[0x3f5f8c,0x2f8a68,0,0x2a9088,0x3f8fd0,0x8a1f3a][i],y=.128,R=[];for(let k=0;k<=16;k++){const a=k/16*6.28319;R.push([Math.sin(a)*.0385,y+Math.cos(a)*.004,.004-Math.cos(a)*.0375]);}if(GR)/* a chequered scarf */for(let k=0;k<16;k++)[-.005,0,.005].forEach((d,q)=>thr(B,[R[k],R[k+1]].map(p=>[p[0],p[1]+d,p[2]]),.0032,(k+q)%2?0x16161a:0xf2f0ea,2));else for(const d of[-.004,0,.004])thr(B,R.map(p=>[p[0],p[1]+d,p[2]]),.0028,col,30);
    if(GR){/* and what he won */for(const s of[-1,1])thr(B,[[s*.024,.126,-.031],[s*.012,.110,-.046],[0,.094,-.0555]],.0030,0xb02a2a,8);add(B,new THREE.CylinderGeometry(.0135,.0135,.004,20).applyMatrix4(new THREE.Matrix4().makeRotationX(1.45).setPosition(0,.082,-.0585)),0xe0a928,0);add(B,new THREE.CylinderGeometry(.0092,.0092,.0052,16).applyMatrix4(new THREE.Matrix4().makeRotationX(1.45).setPosition(0,.082,-.0585)),0xf6cf5a,0);}
    if(BK){/* a pale V on his chest, and the label he came with */for(const s of[-1,1])ell(B,s*.013,.102,-.0355,.0175,.0062,.0095,0xead9b4,.8,[.25,s*-.3,s*.55],0,12);thr(B,[[.030,.127,-.026],[.040,.110,-.047],[.041,.099,-.0555]],.0010,0xc9b48a,8);box(B,.040,.086,-.0575,.030,.024,.0016,[-.15,-.35,-.22],0xe9d9b0);box(B,.0465,.0905,-.0565,.0085,.0090,.0024,[-.15,-.35,-.22],0xb8352c);for(const q of[0,1])box(B,.0355,.0835-q*.005,-.0598,.013,.0012,.0010,[-.15,-.35,-.22],0x4a4038);}
    if(FB)/* a long blue scarf, the ends hanging as they fell */for(const s of[-1,1])for(const e of[-.003,0,.003])thr(B,[[s*.006+e,y,-.043],[s*.016+e,y-.022,-.051],[s*.024+e,y-.050,-.0585],[s*.030+e,y-.074+s*.006,-.066]],.0030,e?col:0x63abe2,10);
    if(i<2||GD)for(const s of[-1,1]){ell(B,s*.017,y+.002,-.043,.0155,.0095,.0055,col,0,[0,s*.25,s*.25],0,10);thr(B,[[s*.002,y,-.045],[s*.010,y-.016,-.052],[s*.015,y-.034,-.054]],.0034,col,8);}if(!GR&&!BK)ell(B,0,y+.001,-.046,.0055,.006,.005,col,0,0,0,10);}
  /* the head, from the neck up: a long snout, small ears set wide, boot buttons */
  const H=part();ell(H,0,.040,-.004,.047,.044,.044,M,1);ell(H,0,.026,-.044,.0215,.0185,.026,SN,.55);
  for(const s of[-1,1]){const old=s<0&&T0;ell(H,s*.040,.076-(old?.004:0),.002,.0185,.0185,.0085,D,1,[0,s*-.25,s*(old?-.62:-.30)]);if(!PD)ell(H,s*.0405,.075-(old?.004:0),-.0055,.0125,.0125,.0035,SN,.3,[0,s*-.25,0],0,12);
    if(PD)ell(H,s*.0195,.046,-.0375,.0125,.0155,.0065,0x26242a,.6,[-.15,s*-.38,s*-.45],0,12);ell(H,s*.0185,.0455,FB?-.044:-.0468,.0056,.0056,.0036,0x0c0806,-1,0,0,12);}
  if(BK)for(const s of[-1,1])/* or you'd never see his eyes */ell(H,s*.0182,.0455,-.0450,.0074,.0074,.0036,0xd08a34,0,0,0,12);
  if(FB){/* the hat: felt, with a fur brim, and a knob on top for no reason he'll give */const y=.076,c=(r0,r1,h,Y,col,f)=>add(H,new THREE.CylinderGeometry(r1,r0,h,20,2).applyMatrix4(new THREE.Matrix4().makeRotationX(.10).setPosition(0,Y,.001)),col,f||0);c(.0315,.0205,.016,y+.012,0x2f5fa8);c(.0205,.0045,.026,y+.033,0x2f5fa8);const g=new THREE.TorusGeometry(.0300,.0068,8,24);g.rotateX(1.5708+.10);g.translate(0,y+.003,.001);add(H,g,0x4a3020,1);for(let k=0;k<4;k++){const a=k*1.5708+.785;thr(H,[[Math.sin(a)*.0300,y+.007,Math.cos(a)*.0300],[Math.sin(a)*.0212,y+.020,Math.cos(a)*.0212],[Math.sin(a)*.0055,y+.046,Math.cos(a)*.0055]],.0012,0xe0a928,8);}ell(H,0,y+.049,-.003,.0058,.0058,.0058,0xc0342a,0,0,0,10);}
  if(GD){/* a crown, a bit crooked */const g=(x,y,z,r,h,c)=>add(H,new THREE.ConeGeometry(r,h,5).applyMatrix4(new THREE.Matrix4().setPosition(x,y,z)),c,0),c=0xffd45a;add(H,new THREE.CylinderGeometry(.0275,.0255,.013,20,1,true).applyMatrix4(new THREE.Matrix4().makeRotationZ(-.12).setPosition(0,.088,.001)),c,0);add(H,new THREE.TorusGeometry(.0265,.0022,6,22).applyMatrix4(new THREE.Matrix4().makeRotationX(1.5708).setPosition(0,.0825,.001)),c,0);for(let k=0;k<7;k++){const a=k*.8976,x=Math.sin(a)*.0268,z=Math.cos(a)*.0268;g(x,.101-x*.12,z+.001,.0062,.015,c);ell(H,x,.1095-x*.12,z+.001,.0024,.0024,.0024,k%2?0xc0342a:0x2f6fb8,0,0,0,8);}}
  if(T0)for(let k=0;k<5;k++)thr(H,[[-.052+k*.006,.063+k*.0022,-.010],[-.050+k*.006,.069+k*.0022,-.012]],.0009,0x3a2414,2);
  ell(H,0,.034,-.0675,.0085,.0056,.0050,NOSE,0,0,0,12);for(let k=-3;k<=3;k++)thr(H,[[k*.0021,.038,-.0700],[k*.0019,.0305,-.0712]],.0011,NOSE,2);thr(H,[[0,.030,-.0705],[0,.021,-.0688]],.0010,NOSE,3);for(const s of[-1,1])thr(H,[[0,.021,-.0688],[s*.006,.0165,-.0662],[s*.0125,.018,-.0605]],.0010,NOSE,6);
  const mk=(G,sh)=>{const n=G.p.length/3,g=new THREE.BufferGeometry(),P_=[],N=[],K=[],F=[],X=[];let map=null;for(let l=0;l<=sh;l++){if(l===1){/* hairs only where there's a coat */map=new Map();for(let q=0;q<n;q++)if(G.f[q]>.04)map.set(q,map.size);}const o=P_.length/3;for(let q=0;q<n;q++){if(l&&!map.has(q))continue;P_.push(G.p[q*3],G.p[q*3+1],G.p[q*3+2]);N.push(G.n[q*3],G.n[q*3+1],G.n[q*3+2]);K.push(G.c[q*3],G.c[q*3+1],G.c[q*3+2]);F.push(G.f[q],l/Math.max(1,sh));}for(let q=0;q<G.ix.length;q+=3){const t=[G.ix[q],G.ix[q+1],G.ix[q+2]];if(l&&t.some(v=>!map.has(v)))continue;for(const v of t)X.push(o+(l?map.get(v):v));}}
    for(const[k,a,s]of[['position',P_,3],['normal',N,3],['color',K,3],['aB',F,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));g.setIndex(X);g.userData.keep=true;return g;};
  const sh=GFX.q>=2?8:GFX.q?6:4;return _bearG[i]={body:mk(B,sh),head:mk(H,sh)};}
let _bearM=null;const bearMat=()=>_bearM||(_bearM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0a0806,shininess:20}),{key:'tbear',
  vert:'attribute vec2 aB;varying vec2 vB;varying vec3 vP;',vertMain:'vB=aB;vP=position;if(aB.y>0.){float L=.0068*aB.x*aB.y;vec3 lie=vec3(sin(position.y*90.+position.x*40.),-.55,cos(position.x*70.+position.y*30.));lie-=normal*dot(lie,normal);transformed+=normal*L+lie*L*aB.y*.55;}',
  frag:'varying vec2 vB;varying vec3 vP;float h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}\n',
  color:'if(vB.y>0.){float px=max(length(dFdx(vP)),length(dFdy(vP))),fq=exp2(floor(log2(clamp(.9/px,160.,1300.))));float h=h33(floor(vP*fq)+977.),tu=vn(vP.xz*170.+vP.y*130.+30.),len=(.35+.65*h)*(.45+.75*tu);if(vB.y>len)discard;diffuseColor.rgb*=mix(.66,1.16,vB.y)*(.90+.2*tu);}else if(vB.x>.04)diffuseColor.rgb*=.66;else if(vB.x>=0.)diffuseColor.rgb*=.90+.2*vn(vP.xy*420.+vP.z*300.);else diffuseColor.rgb+=.0;'}));

/* ---- where he sits: [height, how far back] on the ones without a proper tank; found by feeling for it on the rest ---- */
const BEARAT={pippin:[.800,.170],cicala:[.828,.170],formica:[.818,.170],errand:[.828,.250],porter110:[.822,.225]},_bearS=new Map();
function bearSpot(bk){const k=bk.kind||0;let S=_bearS.get(k);if(S)return S;const id=FLEET[k].id,A=BEARAT[id],M=bk.soft[A?'tail':'tank'],rc=new THREE.Raycaster(),V=new THREE.Vector3(),off=M.position,m=new THREE.Mesh(M.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),drop=(x,z)=>{rc.set(V.set(x-off.x,1.6-off.y,z-off.z),new THREE.Vector3(0,-1,0));const h=rc.intersectObject(m)[0];return h?h.point.y+off.y:null;};if(!M.geometry.boundingSphere)M.geometry.computeBoundingSphere();
  const z=A?A[1]:-.090,y=A?A[0]:Math.max(drop(.0,z)??.95,drop(.03,z)??0),a=A?null:drop(0,z-.05),b=A?null:drop(0,z+.05),tilt=a&&b?clamp(Math.atan2(a-b,.10),-.05,.35):0;
  S={y,z,tilt,id};_bearS.set(k,S);return S;}
/* the strap: round him, and forward on both sides to a loop round the handlebars. f: he's facing you, so it goes over his tummy and not round his back.
   The belt stays put; the two free ends are one straight piece of strap each, pulled out to wherever the bars have got to */
const _bearStrap=new Map(),BSX=.080;
const strapRow=(p,n,w)=>{/* p: where, n: which way its face looks, w: which way it's wide. All of length 1 */const q=(o,s)=>[0,1,2].map(k=>p[k]+n[k]*o+w[k]*s*.0095);return[q(0,-1),q(.003,-.86),q(.003,.86),q(0,1),q(-.001,.8),q(-.001,-.8)];};
function bearBelt(f){const k='b'+f;let g=_bearStrap.get(k);if(g)return g;const b=new BB(),L=[];b.ink('tan');
  for(let i=0;i<=20;i++){const a=i/20*Math.PI,c=Math.cos(a),s=Math.sin(a),y=f?lerp(.052,.071,smooth(0,.7,s)):.054;L.push(strapRow([-c*BSX*lerp(1,.86,s),y,-.030+s*(f?.094:.090)],[-c,0,s],[0,1,0]));}
  b.loft([...[-.052,-.041].map(z=>strapRow([-BSX,f?.052:.054,z],[-1,0,0],[0,1,0])),...L,...[-.041,-.052].map(z=>strapRow([BSX,f?.052:.054,z],[1,0,0],[0,1,0]))]);
  g=b.build();g.userData.keep=true;_bearStrap.set(k,g);return g;}
/* one free end, a metre long down -z, flat side out where it leaves him and lying flat where it goes over the bar */
function bearEnd(s){const k='e'+s;let g=_bearStrap.get(k);if(g)return g;const b=new BB(),L=[];b.ink('tan');for(let i=0;i<=18;i++){const t=i/18,a=smooth(.35,.95,t)*1.45,n=[s*Math.cos(a),Math.sin(a),0],w=[-s*Math.sin(a),Math.cos(a),0];L.push(strapRow([0,-.010*Math.sin(t*Math.PI),-t],n,w));}b.loft(L);g=b.build();g.userData.keep=true;_bearStrap.set(k,g);return g;}
function bearLoop(s){const k='l'+s;let g=_bearStrap.get(k);if(g)return g;const b=new BB(),L=[];b.ink('tan');for(let i=0;i<=16;i++){const a=i/16*6.28319;L.push(strapRow([0,Math.cos(a)*.0175,Math.sin(a)*.0175],[0,Math.cos(a),Math.sin(a)],[1,0,0]));}b.loft(L);b.ink('brs').ball([0,.0175,.0085],.0045);g=b.build();g.userData.keep=true;_bearStrap.set(k,g);return g;}
/* the buckle, on the left, a bit along from him */
function bearBuckle(){let g=_bearStrap.get('k');if(g)return g;const b=new BB(),q=(u,v,o)=>[-o,v,u];b.ink('brs').pipe([q(-.010,-.014,.005),q(.010,-.014,.005),q(.010,.014,.005),q(-.010,.014,.005),q(-.010,-.014,.005)],.0016,6,28);b.rod(q(-.010,0,.0058),q(.011,0,.0058),.0012,.0010,6);g=b.build();g.userData.keep=true;_bearStrap.set('k',g);return g;}
const _bsA=new THREE.Vector3(),_bsB=new THREE.Vector3(),_bsM=new THREE.Matrix4();
function bearStraps(bk,q){const S=q.S,G=q.st=new THREE.Group(),mk=(g,p)=>{const m=new THREE.Mesh(g,nvMat());m.castShadow=GFX.q>=2;p.add(m);return m;};q.belt=mk(bearBelt(0),G);q.belt.position.set(0,S.y-.004,S.z);q.end=[-1,1].map(s=>mk(bearEnd(s),G));q.bk=mk(bearBuckle(),G);q.g.add(G);
  /* where the bar is, inside the end of the grip: every bike's grips are the first one's, moved */q.bar=[-1,1].map((s,i)=>{const v=new THREE.Vector3(s*.300,.0962,.1110);return bk.gripM&&bk.gripM[i]?v.applyMatrix4(bk.gripM[i]):v;});q.out=[-1,1].map((s,i)=>{const v=new THREE.Vector3(s*.40,.106,.131);return(bk.gripM&&bk.gripM[i]?v.applyMatrix4(bk.gripM[i]):v).sub(q.bar[i]).normalize();});
  q.loop=[-1,1].map((s,i)=>{const m=mk(bearLoop(s),bk.yoke);m.position.copy(q.bar[i]);m.quaternion.setFromUnitVectors(new THREE.Vector3(s,0,0),q.out[i]);return m;});q.sa=9;}
function bearPull(bk,q){const a=bk.steer.rotation.y+bk.steer.rotation.z*3;if(Math.abs(a-q.sa)<.002)return;q.sa=a;bk.yoke.updateWorldMatrix(true,false);bk.g.updateWorldMatrix(true,false);_bsM.copy(bk.g.matrixWorld).invert().multiply(bk.yoke.matrixWorld);
  q.end.forEach((m,i)=>{const s=i?1:-1;_bsA.set(s*BSX,q.belt.position.y+(q.n&8?.052:.054),q.S.z-.050);_bsB.copy(q.bar[i]).applyMatrix4(_bsM);_bsB.y+=.012;_bsB.sub(_bsA);const l=_bsB.length();m.position.copy(_bsA);m.scale.set(1,1,l);m.rotation.set(Math.asin(_bsB.y/l),Math.atan2(-_bsB.x,-_bsB.z),0,'YXZ');if(!i){q.bk.position.copy(_bsA).addScaledVector(_bsB,.24);q.bk.position.y-=.007;q.bk.rotation.copy(m.rotation);}});}

/* ---- on a bike: n is bearNo() ---- */
const f0=n=>n&8?1:0;
function bearOn(bk,n,dt,v,lean){if(!bk||!bk.soft)return;let q=bk.bear;if(!n){if(q&&q.n){q.g.visible=false;for(const m of q.loop)m.visible=false;q.n=0;}return;}const i=(n&7)-1;if(!BEARS[i]){if(q)q.g.visible=false;return;}
  if(!q){q=bk.bear={n:0,g:new THREE.Group(),sit:new THREE.Group(),a:0,b:0,va:0,vb:0,v:v||0};const G=bearGeo(i),mk=g=>{const m=new THREE.Mesh(g,bearMat());m.castShadow=GFX.q>=2;return m;},S=bearSpot(bk);q.body=mk(G.body);q.head=mk(G.head);q.head.position.set(0,.128,-.004);q.sit.add(q.body,q.head);q.sit.position.set(0,S.y-.004,S.z);q.S=S;q.g.add(q.sit);bearStraps(bk,q);bk.g.add(q.g);}
  if(q.n!==n){q.n=n;q.g.visible=true;for(const m of q.loop)m.visible=true;q.sa=9;q.belt.geometry=bearBelt(f0(n));const G=bearGeo(i),f=n&8;q.body.geometry=G.body;q.head.geometry=G.head;q.sit.rotation.set(f?q.S.tilt*.5:-q.S.tilt*.5,f?Math.PI:0,0,'YXZ');q.sit.position.z=q.S.z;}
  bearPull(bk,q);
  /* his head's on a wooden joint that's been loose for years */
  if(dt>0){const acc=clamp((v-q.v)/dt,-14,14);q.v=v;const e=Math.min(dt,.04),s=n&8?-1:1,jig=Math.min(1,Math.abs(v)/20)*(vnoise(FX.time.value*7.1,i+3)-.5)*9;q.va+=((-acc*.016*s-q.a)*120-q.va*7+jig)*e;q.vb+=((-(lean||0)*.35*s-q.b)*90-q.vb*7+jig*.6)*e;q.a=clamp(q.a+q.va*e,-.3,.3);q.b=clamp(q.b+q.vb*e,-.4,.4);q.head.rotation.set(-.05+q.a,0,q.b);}}
{const f=dmFitTick;dmFitTick=(dt,live)=>{f(dt,live);const n=bearNo();if(OWNBIKE)for(const b of[OWNBIKE.pk,OWNBIKE.fp])bearOn(b,n,dt,P.foot?0:P.v,P.foot?0:P.lean);for(const q of COOP.mates.values())bearOn(q.bk,Math.floor(num(q.s.raw&&q.s.raw.TB,0,15,0)),dt,q.s.foot?0:q.s.v||0,0);};}

/* ---- moving him, turning him round ---- */
function bearMenu(back,msg){const o=bearHere(),L=[];BEARS.forEach((b,i)=>{if(!BEAR.own.has(b.k))return;const on=o&&o.i===i;
    L.push({label:b.n,sub:!on&&BEAR.on&&BEAR.on.i===i?'On your '+bikeName(FLEET.findIndex(F=>F.id===BEAR.on.b))+' at the moment':b.s,price:on?'Take off':'Strap on',act:()=>{bearSit(on?-1:i);bearMenu(back,on?'He\'ll wait for you':'Strapped down');}});});
  if(o)L.push({label:o.f?'Turn him to face the road':'Turn him to face you',sub:o.f?'He\'d like to see where he\'s going':'So you\'ve somebody to talk to',price:'Free',act:()=>{BEAR.f=o.f=o.f?0:1;bearKeep();bearMenu(back,o.f?'He\'s looking at you':'Eyes on the road');}});
  L.push({label:'Back',sub:'',act:()=>back()});openMenu(msg||'On the tank',L);}
const bearRow=back=>{const o=bearHere();return BEAR.own.size?[{label:o?BEARS[o.i].n:'Somebody for the tank',sub:o?'Sat on the tank, strapped in':'Take somebody along',price:'Change',act:()=>bearMenu(back)}]:[];};

/* ---- one that's been left somewhere: he sits there until you take him. Call the function it gives back now and then with how far off you are ---- */
function bearLeft(k,x,y,z,yaw,verb,take){const i=BEARS.findIndex(b=>b.k===k);let g=null;petAdd({name:'',r:2.2,verb,at:()=>!P.inside&&g&&g.visible?[x,y+.5,z]:null,use(){if(bearGive(k))take();}});
  return d=>{const on=d<160&&!BEAR.own.has(k);if(on&&!g){const G=bearGeo(i),h=new THREE.Mesh(G.head,bearMat());g=new THREE.Group();h.position.set(0,.128,-.004);h.rotation.set(.04,.25,-.10);g.add(new THREE.Mesh(G.body,bearMat()),h);g.scale.setScalar(1.25);g.position.set(x,y,z);g.rotation.y=yaw;scene.add(g);}if(g)g.visible=on;};}
