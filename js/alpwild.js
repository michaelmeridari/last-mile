/* ---------- Norvale's wildlife ----------
   Ibex on the crags, red deer where the woods stop, marmots that whistle and go to ground, white hares, brown cows with bells
   in the valley, a golden eagle, choughs round Edelfirn, and Bruno, the mountain rescue dog, outside the Alpenglow Café.
   Where they live is worked out once from the land beside the roads. Each kind is one instanced mesh, filled with whoever's
   near enough to see; legs, grazing heads and Bruno's tail move in the shader. Aldmoor's own are in wildlife.js and birds.js. */
Object.assign(WILD_SEEN,{ibex:['Ibex',280],reddeer:['Red deer',240],marmot:['Marmots',75],whitehare:['A mountain hare',60],alpcow:['Alpine cows',110],eagle:['A golden eagle',420],chough:['Alpine choughs',95],bruno:['Bruno, the mountain rescue dog',35]});
/* the same as blob() in courier.js, with fewer corners: there can be a whole herd of them */
let awFine=1;   /* 2 while making the ones you can go right up to (petting.js) */
const awBlob=(p,c,r,col,rx,ry,rz)=>p.geo(new THREE.SphereGeometry(1,10*awFine,7*awFine),C=>C.copy(col),new THREE.Matrix4().compose(new THREE.Vector3(...c),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(...r)));
/* ---- modelling: a GB that remembers which leg, or how much of the neck, each corner belongs to ---- */
class Beast{constructor(){this.p=new GB();this.L=[];this.H=[];this.l=[0,0,0];this.h=0;}
  /* l: [which pair of legs swings it (1 or -1, 2 for a tail), the hip's height, the hip's z]; h: how much of the head's nod it takes, or a function of y and z */
  part(l,h){this.sync();this.l=l||[0,0,0];this.h=h||0;return this.p;}
  sync(){const P_=this.p.p;while(this.H.length<this.p.k){const k=this.H.length;this.L.push(...this.l);this.H.push(typeof this.h==='function'?this.h(P_[k*3+1],P_[k*3+2]):this.h);}}
  build(){this.sync();const g=this.p.build();g.setAttribute('aL',new THREE.Float32BufferAttribute(this.L,3));g.setAttribute('aH',new THREE.Float32BufferAttribute(this.H,1));return g;}}
/* four legs, a body, a neck and a head. h: hip height, len, w and d the body's half width and depth, neck: [y,z] base then [y,z] top */
function awBeast(o){const b=new Beast(),C=new THREE.Color(o.c),D=new THREE.Color(o.belly),K=new THREE.Color(o.sock),N=o.neck,h=o.h,L=o.len,r=mulberry(o.seed||3),fur=(C_,x,y,z,k)=>C_.multiplyScalar(.86+.26*vnoise(x*17+z*11+40,y*15+k));
  body(b.part(),L,[[0,.03,.03,h+o.d*.35],[.05,o.w*.55,o.d*.65,h+o.d*.30],[.22,o.w*.95,o.d*1.04,h+o.d*.08],[.5,o.w,o.d,h],[.78,o.w*.96,o.d*.95,h+o.d*.10],[.94,o.w*.62,o.d*.62,h+o.d*.20],[1,.03,.04,h+o.d*.28]],(C_,t,a,x,y)=>{C_.copy(C).lerp(D,smooth(.60,.86,a));if(o.paint)o.paint(C_,t,a,x);fur(C_,x,y,t*5,3);},16*awFine,20*awFine);
  const w=(y,z)=>clamp((N[0][1]-z)/(N[0][1]-N[1][1])*1.15-.05,0,1),p=b.part(null,w),m=[lerp(N[0][0],N[1][0],.5)+.02,lerp(N[0][1],N[1][1],.5)];
  {const n0=b.part(null,0);awBlob(n0,[0,N[0][0]-.05,N[0][1]+.05],[o.nk*1.22,o.nk*1.5,o.nk*1.75],C,-.5);b.part(null,w);}p.tube([0,N[0][0]-.05,N[0][1]+.10],[0,m[0],m[1]],o.nk*1.22,o.nk*1.0,14,C);p.tube([0,m[0],m[1]],[0,N[1][0],N[1][1]],o.nk*1.0,o.nk*.80,14,C);if(awFine>1)awBlob(p,[0,m[0],m[1]],[o.nk*1.03,o.nk*1.03,o.nk*1.03],C);
  const q=b.part(null,1),s=o.hs,sn=o.sn||1,y=N[1][0]+.05*s,z=N[1][1]-.10*s,F=new THREE.Color(o.face||o.c),M=new THREE.Color(o.muz||o.belly);
  awBlob(q,[0,N[1][0],N[1][1]+.01],[o.nk*.84,o.nk*.92,o.nk*1.05],C);awBlob(q,[0,y+.02*s,z+.02*s],[.088*s,.105*s,.14*s],F,-.32);awBlob(q,[0,y-.035*s,z-.15*s*sn],[.056*s,.064*s,.15*s*sn],F,-.32);awBlob(q,[0,y-.075*s,z-.26*s*sn],[.050*s,.048*s,.052*s],M);awBlob(q,[0,y-.060*s,z-.302*s*(sn*.95+.05)],[.024*s,.018*s,.012*s],new THREE.Color(.05,.045,.045));
  for(const e of[-1,1]){awBlob(q,[e*.077*s,y+.035*s,z-.055*s],[.013*s,.017*s,.017*s],new THREE.Color(.03,.03,.03));awBlob(q,[e*(.12+.02*(o.ear||0))*s,y+.095*s,z+.07*s],[.065*s,.03*s,.032*s],F,0,e*.4,e*(o.ear??.5));}
  if(o.head)o.head(q,y,z,s);
  for(const f of[-1,1])for(const e of[-1,1]){const zz=f<0?-L*.32:L*.36,g=b.part([f*e,h-.02,zz]),X=e*o.w*.60,k=o.lt;awBlob(g,[X*.74,h-.02,zz],[k*1.12,o.d*.80,k*(f>0?2.2:1.8)],C,f*.12);g.tube([X*.9,h-.02,zz],[X,h*.47,zz+(f>0?.05:-.01)*h],k*1.02,k*.64,8,C);awBlob(g,[X,h*.47,zz+(f>0?.05:-.01)*h],[k*.66,k*.8,k*.68],K);g.tube([X,h*.47,zz+(f>0?.05:-.01)*h],[X,.05*h,zz+(f>0?.01:0)],k*.62,k*.46,8,K);g.tube([X,.06*h,zz+(f>0?.01:0)],[X,0,zz-.01],k*.55,k*.66,8,0x1a1614,true);}
  if(o.tail)o.tail(b.part([2,h+.1,L*.48]),h,L);
  const g_=b.build();g_.o=o;return g_;}
/* ---- one material for each sort, since each has its own neck to bend ---- */
const awMat=(k,y0,z0,gr,wag)=>worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0}),{key:'aw'+k,vert:'attribute vec3 aL;attribute float aH;attribute vec4 iA;',vertMain:`{float amp=iA.x,ph=iA.y,gz=iA.z;
   if(aL.x!=0.&&aL.x<1.5){float a=sin(ph+(aL.x>0.?0.:3.1416))*amp*.62,l=max(0.,aL.y-transformed.y);vec2 d=vec2(transformed.y-aL.y,transformed.z-aL.z);transformed.y=aL.y+d.x*cos(a)-d.y*sin(a)+max(0.,cos(ph+(aL.x>0.?0.:3.1416)))*amp*l*.10;transformed.z=aL.z+d.x*sin(a)+d.y*cos(a);}
   else if(aL.x>1.5){float s=sin(uTime*${wag?'10.':'1.7'}+ph)*${wag?'.55':'.25'}*max(0.,transformed.z-aL.z);transformed.x+=s;}
   if(aH>0.){float q=instanceMatrix[3].x*1.7+instanceMatrix[3].z,g=gz<0.?smoothstep(-.25,.35,sin(uTime*.15+q)):gz,a=aH*(g*(${gr.toFixed(2)}+.05*sin(uTime*2.4+q))),t=aH*iA.w*(1.-g);vec2 d=vec2(position.y-${y0.toFixed(2)},position.z-(${z0.toFixed(2)}));transformed.y=${y0.toFixed(2)}+d.x*cos(a)+d.y*sin(a);transformed.z=${z0.toFixed(2)}+d.y*cos(a)-d.x*sin(a);transformed.xz=vec2(transformed.x*cos(t)+(transformed.z-(${z0.toFixed(2)}))*sin(t),${z0.toFixed(2)}-transformed.x*sin(t)+(transformed.z-(${z0.toFixed(2)}))*cos(t));}
   transformed.y+=abs(sin(ph))*amp*.05;}`});
const awInst=(g,m,n)=>{const i=new THREE.InstancedMesh(g,m,n);i.geometry.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));i.frustumCulled=false;i.count=0;i.visible=false;scene.add(i);return i;};
/* ---- the beasts ---- */
const _horn=(q,P_,r0,r1,c)=>{for(let k=1;k<P_.length;k++)q.tube(P_[k-1],P_[k],lerp(r0,r1,(k-1)/(P_.length-1)),lerp(r0,r1,k/(P_.length-1)),6*awFine+1,c,k===P_.length-1);};
const ibexG=awBeast({c:0x7a6350,belly:0xcfc4b0,sock:0x3a2c24,h:.66,len:1.16,w:.21,d:.25,lt:.062,nk:.115,neck:[[.82,-.42],[1.05,-.66]],hs:.86,ear:.3,face:0x6a5442,muz:0xb8a890,paint:(C,t,a)=>{if(a>.44&&a<.60)C.multiplyScalar(.62);},
  head(q,y,z,s){for(const e of[-1,1]){const P_=[];for(let k=0;k<=9;k++){const a=k/9*2.25;P_.push([e*(.045+.11*k/9),y+.08+Math.sin(a)*.46,z+.06+(1-Math.cos(a))*.40]);}_horn(q,P_,.046,.012,0x5a4a3a);for(let k=1;k<8;k++)awBlob(q,P_[k],[.050-.003*k,.018,.050-.003*k],new THREE.Color(0x463828),-k*.25);}q.tube([0,y-.10,z-.17],[0,y-.24,z-.13],.028,.006,6,0x4a3a2c,true);},
  tail(p,h,L){awBlob(p,[0,h+.10,L*.52],[.03,.06,.04],new THREE.Color(0x2f241c));}});
const _deer=stag=>awBeast({c:stag?0x7e4f30:0x8f6038,belly:0xc9b08a,sock:0x6a4a34,h:stag?.94:.86,len:stag?1.5:1.36,w:.22,d:.26,lt:.06,nk:stag?.15:.105,neck:[[stag?1.12:1.02,-.55],[stag?1.52:1.40,-.86]],hs:1.02,ear:.25,face:stag?0x6a4128:0x7e5434,muz:0x4a3426,paint:(C,t,a)=>{if(t>.90&&a>.15)C.lerp(new THREE.Color(0xe6d2a8),.8);if(stag&&t<.2)C.multiplyScalar(.78);},
  head(q,y,z){if(!stag)return;for(const e of[-1,1]){const M=[[e*.05,y+.09,z+.05],[e*.17,y+.30,z+.17],[e*.32,y+.55,z+.22],[e*.35,y+.82,z+.12],[e*.28,y+1.0,z+.02]];_horn(q,M,.032,.014,0xa88a62);for(const[k,a]of[[0,[e*.13,y+.20,z-.20]],[1,[e*.25,y+.42,z-.12]],[2,[e*.44,y+.72,z-.02]],[3,[e*.50,y+1.0,z+.14]],[3,[e*.40,y+1.08,z+.24]]])_horn(q,[M[k],[lerp(M[k][0],a[0],.6),lerp(M[k][1],a[1],.35),lerp(M[k][2],a[2],.75)],a],.020,.007,0xcdb48a);}},
  tail(p,h,L){awBlob(p,[0,h+.10,L*.50],[.035,.08,.03],new THREE.Color(0xd8bd8a));}});
const stagG=_deer(true),hindG=_deer(false);
const alpCowG=awBeast({c:0x8a7058,belly:0xb8a288,sock:0xa08a72,h:1.02,len:2.0,w:.36,d:.41,lt:.10,nk:.19,neck:[[1.26,-.74],[1.36,-1.10]],hs:1.5,ear:.05,face:0x6e5744,muz:0xe9e0d0,paint:(C,t,a)=>{if(t<.3)C.multiplyScalar(lerp(.72,1,t/.3));},
  head(q,y,z,s){for(const e of[-1,1]){_horn(q,[[e*.10,y+.16,z+.10],[e*.24,y+.21,z+.07],[e*.31,y+.31,z-.01],[e*.29,y+.39,z-.05]],.030,.009,0xe0d6bc);}awBlob(q,[0,y+.17,z+.02],[.11,.07,.10],new THREE.Color(0x9a806a));
    /* a wide embroidered strap and a bell as big as your head */
    const yy=y-.10,zz=z+.42;for(let i=0;i<14;i++){const a=i/14*6.2832,c=(i+1)/14*6.2832,P_=t=>[Math.sin(t)*.215,yy+Math.cos(t)*.235,zz+Math.cos(t)*.05];q.tube(P_(a),P_(c),.030,.030,4,i%2?0xa83a30:0xe6c45a);}q.tube([0,yy-.24,zz-.05],[0,yy-.46,zz-.05],.075,.125,12,0xc49a42);q.tube([0,yy-.235,zz-.05],[0,yy-.24,zz-.05],.02,.075,12,0xc49a42);awBlob(q,[0,yy-.47,zz-.05],[.03,.03,.03],new THREE.Color(0x6a4a20));},
  tail(p,h,L){p.tube([0,h+.22,L*.49],[0,h-.45,L*.53],.03,.018,6,0x7a604a);awBlob(p,[0,h-.52,L*.53],[.05,.12,.05],new THREE.Color(0x3a2c22));}});
const brunoG=awBeast({c:0xf0ebe0,belly:0xf6f2ea,sock:0xf2eee4,h:.52,len:1.02,w:.20,d:.225,lt:.068,nk:.135,neck:[[.68,-.36],[.84,-.54]],hs:1.12,sn:.66,ear:-1.0,face:0xf2ede2,muz:0xf6f2ea,paint:(C,t,a,x)=>{if(a<.62&&vnoise(t*4.2+8,a*2.4+(x>0?3:0))>.44)C.set(0x8a4a24);},
  head(q,y,z,s){const R=new THREE.Color(0x7a3e1e);for(const e of[-1,1]){awBlob(q,[e*.062,y+.055,z-.01],[.052,.075,.115],R);awBlob(q,[e*.108,y+.01,z+.055],[.022,.085,.055],new THREE.Color(0x5a2c16),0,0,e*.15);awBlob(q,[e*.038,y-.085,z-.125],[.034,.052,.070],new THREE.Color(0xf4efe4));}
    q.tube([0,y-.115,z-.168],[0,y-.156,z-.180],.018,.015,7,0xd86a72,true);
    /* the little barrel, with a red cross on it */
    const Y=y-.25,Z=z+.06;q.tube([-.095,Y,Z],[0,Y,Z],.050,.068,12,0x9a6a3a);q.tube([0,Y,Z],[.095,Y,Z],.068,.050,12,0x9a6a3a,true);q.tube([-.094,Y,Z],[-.096,Y,Z],.050,.050,12,0x9a6a3a,true);for(const x of[-.06,.06])q.tube([x-.006,Y,Z],[x+.006,Y,Z],.063,.063,12,0x3a3a3e);q.box(-.012,Y-.032,Z-.073,.012,Y+.032,Z-.066,0xc4281e,true);q.box(-.032,Y-.012,Z-.073,.032,Y+.012,Z-.066,0xc4281e,true);for(let i=0;i<18;i++){const f=t=>[Math.sin(t)*.142,.795+Math.cos(t)*.142*.747,-.49+Math.cos(t)*.142*.664],a=i/18*6.2832;q.tube(f(a),f(a+.36),.015,.015,5,0xb02a2a);}},
  tail(p,h,L){p.tube([0,h+.09,L*.47],[0,h+.06,L*.62],.045,.040,8,0x8a4a24);p.tube([0,h+.06,L*.62],[0,h+.17,L*.80],.040,.022,8,0xf0ebe0,true);}});
/* sitting up on its haunches, paws folded */
const marmotG=(()=>{const b=new Beast(),p=b.part(),B=new THREE.Color(0x8f7048),D=new THREE.Color(0xc09a62),K=new THREE.Color(0x3a2e26);awBlob(p,[0,.17,.02],[.115,.17,.125],B);awBlob(p,[0,.19,-.045],[.085,.145,.085],D);awBlob(p,[0,.31,.0],[.085,.11,.085],B);for(const e of[-1,1]){awBlob(p,[e*.075,.07,-.05],[.05,.06,.085],B);awBlob(p,[e*.06,.018,-.11],[.026,.018,.055],K);p.tube([e*.075,.31,-.03],[e*.035,.255,-.115],.024,.016,6,B);awBlob(p,[e*.032,.25,-.12],[.016,.018,.014],K);}p.tube([0,.05,.12],[0,.03,.30],.038,.018,7,K,true);
  const q=b.part(null,1);awBlob(q,[0,.445,-.012],[.068,.066,.085],B);awBlob(q,[0,.425,-.082],[.040,.036,.040],new THREE.Color(0xb8a48a));awBlob(q,[0,.440,-.118],[.013,.010,.008],new THREE.Color(.05,.04,.04));q.box(-.012,.392,-.110,.012,.412,-.102,0xf0d890,true);for(const e of[-1,1]){awBlob(q,[e*.050,.462,-.055],[.010,.012,.011],new THREE.Color(.03,.03,.03));awBlob(q,[e*.055,.497,.015],[.018,.020,.012],K);}return b.build();})();
/* crouched, with its black ear tips up */
const hareG=(()=>{const b=new Beast(),p=b.part(),W=new THREE.Color(0xeef1f6),G=new THREE.Color(0xd2d6de),K=new THREE.Color(0x1c1a1c);awBlob(p,[0,.15,.06],[.095,.125,.165],W);awBlob(p,[0,.14,-.08],[.075,.095,.10],W);for(const e of[-1,1]){awBlob(p,[e*.075,.10,.11],[.045,.085,.095],W);awBlob(p,[e*.070,.018,.06],[.024,.018,.095],G);p.tube([e*.035,.10,-.12],[e*.035,.0,-.135],.020,.016,6,W);}awBlob(p,[0,.155,.225],[.036,.036,.034],W);
  const q=b.part(null,1);awBlob(q,[0,.255,-.155],[.052,.055,.075],W);awBlob(q,[0,.240,-.215],[.030,.028,.034],W);awBlob(q,[0,.246,-.247],[.009,.007,.006],new THREE.Color(0x6a4a4a));for(const e of[-1,1]){awBlob(q,[e*.045,.270,-.185],[.009,.012,.012],new THREE.Color(.04,.03,.02));awBlob(q,[e*.026,.375,-.115],[.018,.090,.012],W,.25,0,e*-.14);awBlob(q,[e*.038,.450,-.095],[.012,.028,.010],K,.25,0,e*-.14);}return b.build();})();
const burrowG=(()=>{const p=new GB(),N=14;for(let i=0;i<N;i++){const a=i/N*6.2832,c=(i+1)/N*6.2832,q=(t,r,y)=>[Math.cos(t)*r*(1+.12*Math.sin(t*3)),y,Math.sin(t)*r*(1+.12*Math.sin(t*3))];p.quad(q(c,.62,-.10),q(a,.62,-.10),q(a,.30,.11),q(c,.30,.11),i%3?0x7a6a58:0x9a8a74);p.quad(q(c,.30,.11),q(a,.30,.11),q(a,.17,.03),q(c,.17,.03),0x4a3c30);p.tri([0,.02,0],q(c,.17,.03),q(a,.17,.03),0x120e0c);}return p.build();})();
/* ---- the sorts: how many can be seen, from how far, how shy they are (on foot, on the bike), how fast and how far they go ---- */
const AWK={ibex:{g:ibexG,m:awMat('i',.82,-.42,1.15),n:30,far:620,shy:[17,24],v:5.2,run:46,up:1,size:1.12},
  stag:{g:stagG,m:awMat('s',1.12,-.55,1.30),n:8,far:560,shy:[30,34],v:8.5,run:80,size:1.05,as:'reddeer'},reddeer:{g:hindG,m:awMat('d',1.02,-.55,1.28),n:26,far:560,shy:[30,34],v:8.5,run:80,size:1},
  alpcow:{g:alpCowG,m:awMat('c',1.26,-.74,1.06),n:44,far:620,shy:[0,0],size:1},
  marmot:{g:marmotG,m:awMat('m',.40,0,0),n:22,far:170,shy:[11,19],size:1.12},
  whitehare:{g:hareG,m:awMat('h',.20,-.1,.45),n:8,far:150,shy:[9,17],v:9.5,run:42,size:1.15}};
for(const k in AWK){const a=AWK[k];a.k=a.as||k;a.im=awInst(a.g,a.m,a.n);}
const burrows=awInst(burrowG,furnMat,22);
/* ---- where they live ---- */
const AWS=[];nvWas(true);
{const r=mulberry(9081),ok=(x,z,m)=>nvEdge(x,z)>m&&nvClear(x,z,m+24)&&!PADS_NEAR(x,z,14)&&plotFree(x,z,7),slope=(x,z,h)=>Math.hypot(nvRaw(x+7,z)-h,nvRaw(x,z+7)-h)/7,home=(x,z)=>!HBLD.some(b=>Math.hypot(b.x-x,b.z-z)<60),shop=(x,z)=>!SHELL_REQ.some(b=>Math.hypot(b.x-x,b.z-z)<45);
  /* o: how far from the road (from, to), between which heights, how steep, how wooded, how far apart the groups are, how many groups, how many in one, how spread out */
  const find=(k,o)=>{const L=[],c=[];for(const q0 of NVROADS){const q=q0.was||q0;if(q0.late||q.tunnel||q.cls==='street'||q.cls==='dual')continue;for(let i=10;i<q.n-10;i+=9){const p=q.pts[i];if(p.br||p.y<o.h[0]-90||p.y>o.h[1])continue;for(const s of[-1,1])c.push([q,p,s,r()]);}}c.sort((a,b)=>a[3]-b[3]);
    for(const[q,p,s]of c){if(L.length>=o.max)break;const e=q.half+lerp(o.d[0],o.d[1],r()),x=p.x-p.tz*s*e,z=p.z+p.tx*s*e;if(L.some(l=>Math.hypot(l.x-x,l.z-z)<o.apart))continue;const h=nvRaw(x,z);if(NVI.ice||h<o.h[0]||h>o.h[1])continue;const sl=slope(x,z,h);nvRaw(x,z);const w=nvTree(x,z,h,sl);
      if(sl<o.sl[0]||sl>o.sl[1]||w<o.w[0]||w>o.w[1]||!ok(x,z,Math.min(12,o.d[0]*.7))||!home(x,z)||!shop(x,z))continue;const pl=placeOf(x,z);if(pl.land&&Math.hypot(x-pl.x,z-pl.z)<pl.R*(o.town??1.05))continue;
      /* from the road it has to be in plain view: nothing standing up in between */
      const y0=p.y+1.4,y1=groundH(x,z)+1;let seen=true;for(let t=.2;t<.95;t+=.15)if(groundH(lerp(p.x,x,t),lerp(p.z,z,t))>lerp(y0,y1,t)+.3){seen=false;break;}if(!seen)continue;
      const S={k,x,z,px:p.x,pz:p.z,a:[],calm:0,call:r()*20};for(let i=0,n=o.n[0]+Math.floor(r()*(o.n[1]-o.n[0]+1));i<n;i++)for(let t=0;t<6;t++){const d=Math.sqrt(r())*o.r,a=r()*6.283,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(!ok(X,Z,5)||S.a.some(b=>Math.hypot(b.hx-X,b.hz-Z)<o.gap))continue;S.a.push({k:k==='reddeer'&&!i?'stag':k,hx:X,hz:Z,x:X,z:Z,yaw:r()*6.283,y:0,yt:0,v:0,ph:r()*6.28,s:.88+r()*.24,q:r(),up:1,t:r()*9});break;}
      if(S.a.length>=Math.min(2,o.n[0])){L.push(S);AWS.push(S);}}return L.length;};
  find('ibex',{d:[24,150],h:[380,900],sl:[.30,1.2],w:[0,.42],apart:620,max:8,n:[5,8],r:15,gap:2.2});
  find('reddeer',{d:[34,90],h:[90,520],sl:[0,.42],w:[.14,.72],apart:900,max:8,n:[4,6],r:13,gap:2.4});
  find('alpcow',{d:[12,42],h:[60,128],sl:[0,.16],w:[0,.12],apart:520,max:7,n:[6,9],r:21,gap:3.6,town:.98});
  find('marmot',{d:[9,24],h:[380,820],sl:[.02,.52],w:[0,.30],apart:620,max:9,n:[4,6],r:9,gap:2.0});
  find('whitehare',{d:[7,20],h:[230,820],sl:[0,.45],w:[0,.55],apart:430,max:16,n:[1,2],r:5,gap:1.4});
  for(const S of AWS)if(S.k==='alpcow')for(const a of S.a)addCirc(a.x,a.z,.72);}
nvWas(false);
/* and the few who'd now be standing on the new road up to Edelfirn, or in its cuttings, have moved on */
if(NVWAS.length)for(let i=AWS.length-1;i>=0;i--){const S=AWS[i];if(S.x<22600||S.x>24400||S.z>-26000||S.z<-27650)continue;S.a=S.a.filter(a=>nvEdge(a.hx,a.hz)>6);if(!S.a.length)AWS.splice(i,1);}
/* the ground as it's drawn: fine strips beside the roads, the big tiles beyond them */
const awY=(x,z)=>{const g=groundH(x,z);if(nvEdge(x,z)<33)return g;return meshH(x,z)??g;};
const _awRiders=()=>{const l=[[bodyX(),bodyZ(),P.foot?0:1,P.foot?0:P.v]];for(const m of COOP.mates.values())l.push([m.s.foot?m.fx:m.x,m.s.foot?m.fz:m.z,m.s.foot?0:1,Math.abs(m.s.v)]);return l;};
function awPut(K,a,amp,gz,turn,dy,pitch){const im=a.fine||K.im,i=im.count;if(i>=(a.fine?2:K.n))return;_gp.set(a.x,a.y+(dy||0),a.z);_ge.set(pitch||0,a.yaw,a.roll||0);_gq.setFromEuler(_ge);_gm.compose(_gp,_gq,_gs.setScalar(a.s*K.size));im.setMatrixAt(i,_gm);im.geometry.attributes.iA.setXYZW(i,amp,a.ph,gz,turn);im.count++;}
let _awX=0,_awZ=0,_awOn=false,_awNear=[],_awT=0;
function updateAlps(dt,live){const px=bodyX(),pz=bodyZ(),on=pz<NV_Z+400;if(!on){if(_awOn){_awOn=false;for(const k in AWK){AWK[k].im.count=0;AWK[k].im.visible=false;}burrows.count=0;burrows.visible=false;eagles.count=0;eagles.visible=false;choughs.hide();BRUNO.im.visible=false;}return;}
  _awOn=true;const T=FX.time.value,h=W.hour,day=h>5.2&&h<20.8,R=_awRiders();for(const k in AWK)AWK[k].im.count=0;burrows.count=0;beastFine();
  if((_awT-=dt)<0||dt===0||Math.abs(px-_awX)+Math.abs(pz-_awZ)>60){_awX=px;_awZ=pz;_awT=.5;_awNear=AWS.filter(S=>Math.hypot(S.x-px,S.z-pz)<AWK[S.k].far);}
  for(const S of _awNear){const K0=AWK[S.k],D=Math.hypot(S.x-px,S.z-pz);
    /* how close is anybody? */
    let nd=1e9,nx=0,nz=0;if(D<220)for(const[x,z,b,v]of R){for(const a of S.a){const d=Math.hypot(a.x-x,a.z-z)/(b?v>1?1:.7:1)*(K0.shy[0]/(b?K0.shy[1]:K0.shy[0])||1);if(d<nd){nd=d;nx=x;nz=z;}}}
    if(S.tame)nd/=1-S.tame;   /* petting.js: they've had a good look at you */
    const fear=K0.shy[0]>0&&nd<K0.shy[0];if(fear){if(!(S.calm>0)&&live){if(S.k==='marmot')sfxAt('marmot-whistle',1.1,S.x,S.a[0].y+.4,S.z,2);else if(S.k==='reddeer')sfxAt('deer-bark',1.2,S.x,S.a[0].y+1,S.z,4);}S.calm=S.k==='marmot'?9:16;S.fx=nx;S.fz=nz;}else if(S.calm>0)S.calm-=dt;
    const out=S.calm>0;let seen=null,moved=false;
    for(const a of S.a){const K=AWK[a.k];if((a.yt-=dt)<0){a.yt=.8+a.q*.6;a.y=awY(a.x,a.z);if(S.k==='marmot'||a.y===undefined)a.gy=a.y;}
      if(a.pet&&S.k!=='marmot'){awPut(K,a,a.pet.amp||0,a.pet.gz||0,a.pet.turn||0,0,a.pet.pitch||0);seen=a;}
      else if(S.k==='alpcow'){awPut(K,a,0,-1,Math.sin(T*.21+a.ph)*.5);}
      else if(S.k==='marmot'){/* up, looking about; down the hole and out again one at a time */
        const w=out||!day||Math.sin(T*.07+a.ph)>.86?0:1;a.up=clamp(a.up+(w?dt*(.35+a.q*.25)*(S.calm>0?0:1):-dt*(3.2+a.q*2)),0,1);if(burrows.count<22){_gp.set(a.x,a.y-.02,a.z);_ge.set(0,a.q*6,0);_gq.setFromEuler(_ge);_gm.compose(_gp,_gq,_gs.setScalar(1));burrows.setMatrixAt(burrows.count++,_gm);}
        if(a.up>.01){awPut(K,a,0,0,Math.sin(T*.6+a.ph)*Math.sin(T*.23+a.q*9)*1.1,-(1-a.up)*.62);if(a.up>.7)seen=a;}continue;}
      else{ /* off away from you, uphill if that's their way, and back to where they were when it's quiet */
        let tx=a.hx,tz=a.hz,v=.9;if(out){let dx=a.hx-S.fx,dz=a.hz-S.fz,l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const j=(a.q-.5)*.9,c=Math.cos(j),s=Math.sin(j);tx=a.hx+(dx*c-dz*s)*K.run*(.6+a.q*.5);tz=a.hz+(dx*s+dz*c)*K.run*(.6+a.q*.5);v=K.v*(.85+a.q*.3);}
        else if((a.t-=dt)<0){a.t=7+a.q*14+Math.random()*9;a.wx=a.hx+(Math.random()-.5)*7;a.wz=a.hz+(Math.random()-.5)*7;}
        if(!out&&a.wx!==undefined&&Math.hypot(a.x-a.hx,a.z-a.hz)<9){tx=a.wx;tz=a.wz;v=.7;}
        const dx=tx-a.x,dz=tz-a.z,l=Math.hypot(dx,dz);let sp=l>.6?v:0;if(sp&&dt>0){const X=a.x+dx/l*sp*dt,Z=a.z+dz/l*sp*dt;if(nvEdge(X,Z)<2.5||NVI.ice)sp=0;else{const o=a.y;a.x=X;a.z=Z;if(D<260||a.yt<.1){a.y=lerp(a.y,awY(X,Z),Math.min(1,dt*9));}moved=true;}}
        a.v+=(sp-a.v)*Math.min(1,dt*4);if(sp){const w=Math.atan2(-dx,-dz);a.yaw+=Math.atan2(Math.sin(w-a.yaw),Math.cos(w-a.yaw))*Math.min(1,dt*5);}a.ph+=dt*(a.v>3?a.v*1.25+3:a.v*4.6);
        if(S.k==='whitehare'){const hop=a.v>1?Math.abs(Math.sin(a.ph*.55)):0;awPut(K,a,0,out?0:-1,out?0:Math.sin(T*.4+a.ph)*.6,hop*.32,hop?Math.cos(a.ph*.55)*(Math.sin(a.ph*.55)>0?.45:-.45):0);}
        else{/* heads up when somebody's getting close, all looking the same way */const wary=out||nd<K0.shy[0]*2.2;let tn=0;if(wary&&!out){const w=Math.atan2(-(nx-a.x),-(nz-a.z));tn=clamp(Math.atan2(Math.sin(w-a.yaw),Math.cos(w-a.yaw)),-1.2,1.2);}a.tn=lerp(a.tn||0,tn,Math.min(1,dt*3));a.gz=lerp(a.gz??0,wary||a.v>.3?0:Math.sin(T*.15+a.ph*.0+a.q*20)>-.2?1:0,Math.min(1,dt*2.2));awPut(K,a,clamp(a.v/1.6,0,a.v>3?1.25:.8),a.gz,a.tn);}}
      seen=a;}
    if(live&&seen&&D<WILD_SEEN[S.k][1]*1.2)sighting(S.k,seen.x,seen.y+.6,seen.z,dt);
    if(live&&S.k==='alpcow'&&D<110&&(S.call-=dt)<0){S.call=2.5+Math.random()*6;const a=S.a[Math.floor(Math.random()*S.a.length)];sfxAt('cow-bell',.8,a.x,a.y+1,a.z,1.2);if(Math.random()<.12)sfxAt('cow',1.0,a.x,a.y+1,a.z,14);}
    if(live&&S.k==='marmot'&&!out&&day&&D<130&&(S.call-=dt)<0){S.call=14+Math.random()*30;sfxAt('marmot-whistle',.6,S.x,S.a[0].y+.4,S.z,5);}}
  for(const k in AWK){const im=AWK[k].im;im.visible=im.count>0;if(im.count){im.instanceMatrix.needsUpdate=true;im.geometry.attributes.iA.needsUpdate=true;}}burrows.visible=burrows.count>0;if(burrows.count)burrows.instanceMatrix.needsUpdate=true;
  updateEagles(dt,live,px,pz,T,day);
  if(day&&W.rain<.7&&Math.hypot(px-CHOUGH_AT[0],pz-CHOUGH_AT[1])<430){if(choughs.x===undefined)choughs.settle(CHOUGH_AT[0],CHOUGH_AT[1],5);choughs.update(dt,live,px,pz);}else if(choughs.x!==undefined)choughs.hide();
  updateBruno(dt,live,R,px,pz);}
/* ---- a golden eagle, over the pass, over Klarsee's cliffs and out in front of the chalet. One at each, and a pair at the pass ---- */
const eagleG=flyer({len:.92,fat:.56,span:2.12,chord:.50,tail:.19,taper:3.2,sweep:.05,fingers:.30,col:(C,t,a)=>{C.setRGB(.24,.16,.10);if(t<.055)C.setRGB(.86,.68,.22);else if(t<.26&&a<.6)C.setRGB(.62,.42,.18);else if(t>.80)C.setRGB(.17,.12,.09);},wing:a=>new THREE.Color(.25,.17,.11).lerp(new THREE.Color(.46,.33,.20),a>.2&&a<.6?.55:0)});
const eagles=inst(eagleG,birdMat('e',2.1,.20,.93,.13),6);
const EAGLES=[[21.05,30.74,95,2],[22.62,27.50,75,1],[17.42,26.75,90,1],[24.22,28.98,100,1],[19.55,30.2,80,1]].map(([x,y,R,n])=>{const[X,Z]=WP([x,y]);let h=0;for(let a=0;a<6.28;a+=.5)for(const q of[.5,1])h=Math.max(h,nvRaw(X+Math.cos(a)*R*q,Z+Math.sin(a)*R*q));return{x:X,z:Z,R,n,y:h+26};});
let _eagT=8;function updateEagles(dt,live,px,pz,T,day){eagles.count=0;_eagT-=dt;if(day&&W.rain<.55)for(const E of EAGLES){if(Math.hypot(E.x-px,E.z-pz)>1500)continue;for(let k=0;k<E.n;k++){const w=.155,A=T*w+k*2.9+E.x,r=E.R*(.72+.2*k+.12*Math.sin(T*.05+E.x)),x=E.x+Math.cos(A)*r+Math.sin(T*.021+E.z)*40,z=E.z+Math.sin(A)*r,y=E.y+k*15+Math.sin(T*.09+k*2)*8;pose1(eagles,x,y,z,Math.atan2(Math.sin(A),-Math.cos(A)),0,-.32,1.5);if(live){sighting('eagle',x,y,z,dt);if(_eagT<0&&Math.hypot(x-px,z-pz)<340){_eagT=24+Math.random()*36;sfxAt('eagle',4,x,y,z);}}}}
  eagles.visible=eagles.count>0;if(eagles.count)eagles.instanceMatrix.needsUpdate=true;}
/* ---- choughs: black, yellow bills, red feet, up and round and down again by Edelfirn's church ---- */
const choughG=flyer({len:.40,fat:.40,span:.80,chord:.20,tail:.085,fingers:.09,col:(C,t)=>C.copy(t<.085?new THREE.Color(.95,.78,.18):_K),wing:()=>_K});
const choughSitG=(()=>{const p=new GB(),R=0xd8402a;awBlob(p,[0,.20,.02],[.062,.070,.13],_K,.35);awBlob(p,[0,.275,-.085],[.044,.044,.052],_K);p.tube([0,.273,-.128],[0,.262,-.180],.012,.003,6,0xf2c838);p.tube([0,.19,.12],[0,.145,.25],.030,.022,5,_K,true);for(const e of[-1,1]){p.tube([e*.030,.145,.02],[e*.034,.01,.0],.009,.008,5,R);p.cbox(e*.034,.007,-.022,.030,.010,.055,R);awBlob(p,[e*.038,.284,-.105],[.004,.006,.006],new THREE.Color(.5,.45,.4));}return p.build();})();
const choughs=new Flock('chough',choughSitG,choughG,birdMat('ch',6.5,.40,.55,.12),15,{spread:8,shy:7,ring:21,high:13,size:1.2,snd:'choughs'});
const CHOUGH_AT=(()=>{const c=YARD_BITS.find(b=>b.name==='church'&&Math.hypot(b.x-24942,b.z+28370)<200)||{x:24942,z:-28370};for(const r of[24,32,42,55,70])for(let a=0;a<6.28;a+=.4){const x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(nvEdge(x,z)>9&&nvClear(x,z,30)&&plotFree(x,z,8)&&!PADS_NEAR(x,z,4)&&!SHELL_REQ.some(s=>Math.hypot(s.x-x,s.z-z)<24))return[x,z];}return[c.x+30,c.z];})();
/* ---- Bruno: sits by the café door in Edelfirn, gets up to meet whoever's on foot, and walks along with them a little way ---- */
const BRUNO={im:awInst(brunoG,awMat('b',.68,-.36,.75,true),1),ph:0,s:1,yaw:0,pat:0,pats:0,wt:0};
{const s=SHELLS.find(s=>s.type==='cafe'&&s.z<NV_Z&&placeOf(s.x,s.z).name==='Edelfirn');if(s){const a=toWorld(s,3.3,9.0);BRUNO.hx=a[0];BRUNO.hz=a[1];BRUNO.hy=Math.atan2(-s.ox,-s.oz);BRUNO.x=a[0];BRUNO.z=a[1];BRUNO.yaw=BRUNO.hy;}}
function updateBruno(dt,live,R,px,pz){const b=BRUNO,on=b.hx!==undefined&&Math.hypot(b.hx-px,b.hz-pz)<240;b.im.visible=on;if(b.duty&&b.duty(dt,live)||!on)return;
  let t=null,td=22;for(const[x,z,k]of R){const d=Math.hypot(x-b.hx,z-b.hz);if(!k&&d<td&&!(P.inside&&x===px)){td=d;t=[x,z];}}
  let tx=b.hx,tz=b.hz,stop=.3;if(t){tx=t[0];tz=t[1];stop=1.35;}const dx=tx-b.x,dz=tz-b.z,l=Math.hypot(dx,dz);let sp=l>stop+(b.v>.1?0:.5)?Math.min(3.4,1.2+(l-stop)*.7):0;
  if(sp&&dt>0){const X=b.x+dx/l*sp*dt,Z=b.z+dz/l*sp*dt,c=collideWorld(X,Z,.42,b.y);b.x=c.x;b.z=c.z;}b.v=lerp(b.v||0,sp,Math.min(1,dt*5));
  const w=l>.5?Math.atan2(-dx,-dz):t?b.yaw:b.hy;b.yaw+=Math.atan2(Math.sin(w-b.yaw),Math.cos(w-b.yaw))*Math.min(1,dt*4);b.ph+=dt*(b.v*5.2+.001);b.y=lerp(b.y??surfaceH(b.x,b.z,99),surfaceH(b.x,b.z,b.y??99),Math.min(1,(dt||1)*10));b.pat=Math.max(0,b.pat-dt);
  b.im.count=0;awPut({im:b.im,n:1,size:1.12},b,clamp(b.v/2.4,0,.95),b.pat>0?.05+.05*Math.sin(FX.time.value*7):b.v<.1&&!t?.34:0,Math.sin(FX.time.value*.5)*.3*(t?0:1),0);b.im.instanceMatrix.needsUpdate=true;b.im.geometry.attributes.iA.needsUpdate=true;
  if(live&&Math.hypot(b.x-px,b.z-pz)<30)sighting('bruno',b.x,b.y+.7,b.z,dt);if(live&&t&&!b.met&&td<16){b.met=true;sfxAt('dog-bark',.9,b.x,b.y+.6,b.z,6);}if(!t)b.met=false;}
petAdd({name:'Bruno',verb:'Say hello to Bruno',r:1.9,at:()=>!P.inside&&BRUNO.im.visible?[BRUNO.x,BRUNO.y,BRUNO.z]:null,busy:()=>BRUNO.pat>0,pat(o){BRUNO.pat=2.6;P.warm=Math.min(100,P.warm+4);sfxAt('dog-pant',.8,BRUNO.x,BRUNO.y+.6,BRUNO.z,2);
  toast('Bruno',['Mountain rescue, off duty. He leans on your leg','His tail nearly has you over','That\'s hot chocolate in the barrel, in case you wondered','Best dog in Norvale. Ask anyone'][(o.n-1)%4]);}});
