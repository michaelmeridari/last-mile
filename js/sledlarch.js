/* ---------- rig dogs in Larchwood ----------
   The same sport without the snow, the way it's done in this country: a three-wheeled rig, a footplate, good brakes, and a team of
   whoever turned up. Six rescue dogs of six different shapes, beside Larchwood Lane at the quiet end of the wood.
   How the team works, the driving, the times and the races are all in sled.js and sledrun.js. This file is only what's different:
   the trail, the dogs, the rig, and Elspeth, who runs the place and thinks it's too warm. */
const SLLARCH=[
  {id:'scraps',n:'Scraps',breed:'terrier',coat:'wire',eyes:'dark',seed:21,ch:'tiny',about:'Found in a skip. Has been in charge ever since'},
  {id:'bess',n:'Bess',breed:'collie',coat:'collie',eyes:'brown/ice',seed:22,ch:'clever',about:'Too good at sheep. Was asked to stop'},
  {id:'whisper',n:'Whisper',breed:'lurcher',coat:'blue',eyes:'amber',seed:23,ch:'shy',about:'Fast asleep or just fast. Nothing in between'},
  {id:'rhubarb',n:'Rhubarb',breed:'shepherd',coat:'tan',eyes:'brown',seed:24,ch:'singer',about:'Sings when the harness comes out, and in the van'},
  {id:'tank',n:'Tank',breed:'staffy',coat:'brindle',eyes:'brown',seed:25,ch:'wag',about:'All shoulders. Afraid of umbrellas'},
  {id:'mungo',n:'Mungo',breed:'lab',coat:'choc',eyes:'amber',seed:26,ch:'hungry',about:'Pulls like a tractor, if there\'s a biscuit at the far end'}];
const SLLARCH2=[{id:'pip',n:'Pip',breed:'terrier',coat:'white',eyes:'dark',seed:31},{id:'nell',n:'Nell',breed:'collie',coat:'copper',eyes:'amber',seed:32},{id:'otis',n:'Otis',breed:'lurcher',coat:'brindle',eyes:'brown',seed:33},{id:'hector',n:'Hector',breed:'shepherd',coat:'sable',eyes:'brown',seed:34},{id:'mabel',n:'Mabel',breed:'staffy',coat:'blue',eyes:'amber',seed:35},{id:'fudge',n:'Fudge',breed:'lab',coat:'tan',eyes:'brown',seed:36}];
/* wheels roll easier than runners slide, stop better, and tip sooner */
const SLRIGRUN={...SLRUN,call:9.2,trot:4.7,pull:2.3,drag:.30,wind:.0108,push:1.0,foot:3.9,claw:6.4,grip:3.6,lean:2.6,wrong:1.3,swing:.56,gee:2.8,tire:.10,rest:.020,tip:7.4};
const SLRIGMED=[['Gold',266],['Silver',273],['Bronze',292]];

/* ================= the trail ================= */
const SLLWAY=[[19930,-15628],[19985,-15622],[20045,-15630],[20105,-15662],[20160,-15715],[20235,-15738],[20310,-15722],[20380,-15722],[20420,-15730],[20436,-15754],[20424,-15782],[20404,-15806],[20412,-15836],[20440,-15854],[20452,-15884],[20430,-15914],[20355,-15952],[20300,-16005],[20262,-16078],[20190,-16108],[20112,-16078],[20072,-16005],[20005,-15958],[19930,-15978],[19866,-16010],[19830,-16000],[19816,-15972],[19834,-15946],[19842,-15916],[19822,-15893],[19804,-15868],[19816,-15838],[19872,-15788],[19858,-15728],[19812,-15694],[19806,-15650],[19842,-15629],[19885,-15628]];
const SLRT={pts:[],n:0,len:0,half:2.6,bb:null},SLLK={x:19896,z:-15610,y:0,yaw:0};
/* the ground as the near tiles draw it: flat triangles between corners 12.5 m apart */
const _slgn=new Map(),slgNode=(i,j)=>{const k=i*65536+j;let h=_slgn.get(k);if(h===undefined)_slgn.set(k,h=groundH(i*12.5,j*12.5));return h;};
function slDrawn(x,z){const u=x/12.5,v=z/12.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=slgNode(i+1,j),q=slgNode(i,j+1);if(a+b<1){const o=slgNode(i,j);return o+(p-o)*a+(q-o)*b;}const o=slgNode(i+1,j+1);return o+(q-o)*(1-a)+(p-o)*(1-b);}
{const{P_,n,len}=sledLine(SLLWAY);
 /* the yard's made level first, at the height the ground already is */
 let h=0,c=0;for(let x=-18;x<=21;x+=3)for(let z=-10;z<=8;z+=3){h+=groundH(SLLK.x+x,SLLK.z+z);c++;}SLLK.y=h/c;for(const a of[-13,-2,9,18])addPad(SLLK.x+a,SLLK.z-1,11,SLLK.y);
 /* high enough to clear the ground right across, and eased along; roots and hollows are put in by slSurf and a few rollers */
 const T=SLRT,at=i=>P_[(i%n+n)%n];let y=P_.map(p=>{let m=-1e9;for(const l of[-3.4,-1.7,0,1.7,3.4])m=Math.max(m,slDrawn(p.x-p.tz*l,p.z+p.tx*l));return m;});const lo=y.slice();for(let k=0;k<10;k++){y=y.map((v,i)=>(y[(i+n-1)%n]+2*v+y[(i+1)%n])/4);y=y.map((v,i)=>Math.max(v,lo[i]));}
 const HUMP=[[330,.42],[352,.42],[374,.38],[905,.5],[930,.45],[1290,.40],[1312,.42]];P_.forEach((p,i)=>{let e=0;for(const[s,a]of HUMP)e+=a*smooth(11,0,Math.abs(p.s-s))**2;p.y=y[i]+.05+e;});sledShut(T,P_,n,len);
 for(const p of P_)plotTake(p.x,p.z,5.0);for(let x=-20;x<=24;x+=7)for(let z=-9;z<=14;z+=7)plotTake(SLLK.x+x,SLLK.z+z,6.5);
 /* the way in from the lane, with no wall across it */
 for(let z=14;z<44;z+=4)for(const x of[9,14,19])plotTake(SLLK.x+x,SLLK.z+z,4.5);}

/* earth, needles and leaves, with wheel ruts */
const slDirtMat=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),{key:'rigtrk',vert:'attribute vec3 aK;varying vec3 vK;',vertMain:'vK=aK;',frag:'varying vec3 vK;',
  color:`{vec2 w=vWP.xz;float px=max(length(dFdx(w)),length(dFdy(w))),f=smoothstep(.14,.02,px),n=vn(w*.35),m=vn(w*2.1),h=vn(w*7.);
   vec3 e=mix(vec3(.205,.150,.105),vec3(.330,.250,.175),n*.55+m*.45)*(.84+.30*h*f+.16*(1.-f));
   float wob=(vn(vec2((w.x+w.y)*.07,3.))-.5)*.8,g=0.;for(int i=0;i<2;i++){float o=(float(i)-.5)*1.1+wob;g=max(g,1.-smoothstep(.05,.13,abs(abs(vK.y-o)-.42)));}
   e*=1.-.24*g;float c=smoothstep(.55,.8,vn(w*6.3+3.)*.55+vn(w*13.)*.45)*smoothstep(1.7,.4,abs(vK.y-wob*.6));e*=1.-.20*c*f;
   /* stones, needles and fallen leaves, more of them at the sides */
   float s=smoothstep(.80,.86,vn(w*17.+9.));e=mix(e,vec3(.42,.40,.37),s*f*.55);float a=abs(vK.y)/2.6;float l=smoothstep(.74,.80,vn(w*15.+30.)*.6+vn(w*37.)*.4+.10*a);vec3 lc=mix(vec3(.50,.27,.09),vec3(.60,.46,.16),vn(w*3.+70.));e=mix(e,lc,l*f*.75*step(0.,vK.x));
   e=mix(e,vec3(.16,.165,.085),smoothstep(.70,1.25,a+(m-.5)*.7)*step(0.,vK.x)*.75);
   float wet=uRain*(.35+.65*g);e*=1.-.42*wet;
   float k=smoothstep(.34,.60,vK.x+(n-.5)*.3+(m-.5)*.35),y=smoothstep(.25,.5,-vK.x+(n-.5)*.35+(m-.5)*.3);if(y>0.){float t=smoothstep(.70,.80,vn(vec2(w.x*3.+w.y*21.,w.y*3.-w.x*17.)))*smoothstep(.80,.98,-vK.x);e=mix(e*1.06,vec3(.52,.42,.24),t*f*.6);}
   if(max(k,y)<.5)discard;diffuseColor.rgb=e;}`,
  emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.10,.80,.46)*min(vK.z,1.)*uNight*1.3;'});

/* ================= the rig: nose along -z, wheels on y=0 ================= */
const SLRG={green:0x2f6a46,steel:0x9aa2aa,black:0x1b1c20,ply:0xb08a58};
function slWheelGeo(R){const p=new GB(),K=SLRG,N=26;p.geo(new THREE.TorusGeometry(R-.026,.026,8,N),C=>C.set(K.black),new THREE.Matrix4().makeRotationY(Math.PI/2));for(let i=0;i<N;i++){const a=i/N*6.2832;p.m=null;for(const s of[-1,1]){const y=Math.cos(a)*(R-.002),z=Math.sin(a)*(R-.002);p.cbox(s*.013,y,z,.012,.014,.014,0x101114,true);}}
  p.geo(new THREE.TorusGeometry(R-.055,.010,6,N),C=>C.set(K.steel),new THREE.Matrix4().makeRotationY(Math.PI/2));p.tube([-.042,0,0],[.042,0,0],.020,.020,9,K.steel,true);for(let i=0;i<18;i++){const a=i/18*6.2832,b=a+(i%2?.35:-.35),s=i%2?1:-1;p.tube([s*.030,Math.cos(b)*.018,Math.sin(b)*.018],[0,Math.cos(a)*(R-.058),Math.sin(a)*(R-.058)],.0017,.0017,3,0xb9c0c6);}
  /* a disc for the brake */
  for(let i=0;i<20;i++){const a=i/20*6.2832,c=(i+1)/20*6.2832,q=(t,r,x)=>[x,Math.cos(t)*r,Math.sin(t)*r];for(const x of[.036,.0385]){const L=[q(a,.045,x),q(c,.045,x),q(c,.075,x),q(a,.075,x)];p.quad(...L,0x8b9299);p.quad(...L.reverse(),0x8b9299);}}return p.build();}
function slRigGeo(){const g=new GB(),K=SLRG,G=K.green,T=(L,r,c)=>slPipe(g,L,r,c||G,9);
  /* two rails from the head tube round the footplate to the back axle */
  for(const s of[-1,1]){T([[s*.03,.50,-.60],[s*.10,.36,-.42],[s*.20,.255,-.16],[s*.235,.245,.10],[s*.235,.245,.78]],.0165);T([[s*.235,.245,.62],[s*.36,.25,.66]],.015);T([[s*.10,.36,-.42],[s*.03,.62,-.545]],.012);g.cbox(s*.375,.25,.66,.05,.07,.10,K.steel,true);g.box(s*.405-.012,.23,.60,s*.405+.012,.33,.70,K.black,true);
    /* mudguard over the back wheel */
    const R=.285;for(let i=0;i<8;i++){const a=-.9+i*.30,b=a+.30,q=(t,x)=>[s*.455+x,.25+Math.cos(t)*R,.66+Math.sin(t)*R],L=[q(a,-.045),q(a,.045),q(b,.045),q(b,-.045)];g.quad(...L,K.black);g.quad(...L.slice().reverse(),K.black);}g.tube([s*.40,.27,.60],[s*.425,.53,.62],.007,.007,5,K.steel);}
  for(const z of[.12,.44,.78])T([[-.235,.245,z],[.235,.245,z]],.014);T([[0,.38,-.60],[0,.665,-.505]],.030);
  /* the footplate, with sandpaper strips on it */
  g.box(-.215,.262,.14,.215,.280,.80,K.ply,true);for(let k=0;k<5;k++)g.box(-.19,.280,.20+k*.12,.19,.2825,.27+k*.12,0x3a3b3e,true);
  /* a bag on the front rails: water, bootees, a spare line */
  g.box(-.13,.345,-.36,.13,.53,-.13,0x8a5a2c);g.box(-.134,.53,-.364,.134,.552,-.126,0x6b4421);for(const x of[-.07,.07])g.box(x-.012,.37,-.129,x+.012,.552,-.121,0x2a1c14);g.tube([.165,.36,-.24],[.165,.56,-.24],.036,.036,10,0x3f74b4,true);g.tube([.165,.56,-.24],[.165,.59,-.24],.018,.016,8,K.black,true);
  /* where the line fixes on, with the stretchy bit that saves everybody's shoulders */
  g.tube([0,.40,-.60],[0,.40,-.70],.012,.012,6,K.steel,true);return g.build();}
/* what turns with the bars: the fork, the long stem and the levers */
function slForkGeo(){const g=new GB(),K=SLRG;for(const s of[-1,1])slPipe(g,[[s*.055,-.30,-.095],[s*.055,-.02,-.035],[s*.03,.05,-.01]],.0125,K.steel,8);g.tube([0,.02,-.01],[0,.36,.115],.0215,.0205,10,K.steel);slPipe(g,[[0,.34,.108],[0,.50,.34],[0,.565,.50]],.0185,K.steel,9);
  slPipe(g,[[-.33,.60,.58],[-.24,.60,.54],[-.12,.57,.50],[.12,.57,.50],[.24,.60,.54],[.33,.60,.58]],.0125,K.black,8);for(const s of[-1,1]){slPipe(g,[[s*.215,.60,.535],[s*.335,.60,.583]],.0185,0x26262a,10);slPipe(g,[[s*.19,.585,.50],[s*.22,.575,.48],[s*.31,.575,.515]],.0065,K.steel,6);slPipe(g,[[s*.18,.585,.51],[s*.08,.45,.30],[0,.20,.10],[s*.03,-.05,-.05]],.0045,K.black,5);}
  g.tube([-.30,.615,.57],[-.30,.645,.57],.03,.026,10,0xb8923e,true);return g.build();}
function slRig(){const S=SLRIG,g=new THREE.Group(),tilt=new THREE.Group();g.add(tilt);const M=(G,p,m)=>{const q=new THREE.Mesh(G,m||S.met);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;(p||tilt).add(q);return q;},G=S.gm||(S.gm={b:slRigGeo(),f:slForkGeo(),w:slWheelGeo(.25)});M(G.b);const fork=new THREE.Group();fork.position.set(0,.55,-.555);tilt.add(fork);M(G.f,fork);const wh=[M(G.w,fork),M(G.w),M(G.w)];wh[0].position.set(0,-.30,-.095);wh[1].position.set(-.455,.25,.66);wh[2].position.set(.455,.25,.66);wh[1].rotation.y=0;
  const V={g,tilt,toe:[0,.40,-.70],sp:0};g.visible=false;scene.add(g);V.pose=(o,dt)=>{V.sp-=(o.v||0)*dt/.25;for(const w of wh)w.rotation.x=V.sp;fork.rotation.y=lerp(fork.rotation.y,-clamp((o.st||0)*.24,-.5,.5),Math.min(1,dt*9));};return V;}

/* ================= the place ================= */
const SLRIG={k:'lw',T:SLRT,K:SLLK,name:'Larchwood Rig Dogs',app:'Larchwood kennels',dogs:SLLARCH,guests:SLLARCH2,breed:'lab',har:0x2c5fa8,cold:false,boots:[0xe2571e,0xf0c23a,0x3f9a5a,0xc4322c],med:SLRIGMED,veh:'rig',run:SLRIGRUN,mat:slDirtMat,mkVeh:()=>slRig(),rope:0xc4322c,trough:[4.4,-3.2],lit:[[14,60],[1560,9999]],
  met:worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x3a3a3a,shininess:40}),{key:'slrig',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.1,.80,.50)*uNight*.35;'}),gy:(x,z)=>slDrawn(x,z),
  words:{fetch:'Hitch up the rig',on:'on the footplate',done:'Water, and unhitch',hud:'RIGGING'},
  /* she'd rather you came back when there's a frost */
  warm:()=>W.hour>10.5&&W.hour<18&&W.rain<.25,
  msg:['Elspeth at Larchwood says you\'re out with her dogs. It\'s a rig, so three wheels and proper brakes. {w} calls them on and pushes with your foot, {a} and {d} lean and steer, {s} brakes, and Space is both brakes at once.','They wear bootees because the trail\'s stony. Don\'t laugh, they can tell. And give them a drink when you\'re back.'],
  greet(){const w=SLRIG.warm(),L=w?['Elspeth: It\'s warm for it. Ten degrees is my limit and I\'m being generous. Off you go, but let them walk the hill','Elspeth: Bit mild for running, this. I\'ll have the water ready, and you\'ll take it steady','Elspeth: Too warm, if you ask me. You didn\'t ask me. Fine']:W.rain>.4?['Elspeth: Lovely and cool, this. The dogs think so. You\'ll get muddy','Elspeth: Proper rig weather. Mind the brakes in the wet']:['Elspeth: Now that\'s more like it. Cold nose, warm dogs','Elspeth: Good and cool. They\'ve been awake since five, waiting'];const i=Math.floor(TT()/61)%L.length;note('Larchwood kennels',L[i]);},
  thanks:n=>[n+' has had a drink, a biscuit and a lie down. Elspeth says the same goes for you','Elspeth\'s been round every paw. All present, no thorns','Six bowls, no arguments. That\'s a good run, that is'][Math.floor(TT()/47)%3]};
SLSITES.push(SLRIG);slGrid(SLRT);slYard(SLRIG);slTrail(SLRIG);
{const S=SLRIG,st=1,pos=[],ak=[],idx=[],x0=7,x1=21,z0=7,z1=48,nx=x1-x0+1,nz=z1-z0+1;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=x0+i,b=z0+j,[x,z]=slYardW(S,a,b),r=roadAt(x,z),e=r?r.d-r.r.half:9,w=smooth(0,2.6,Math.min(a-x0,x1-a))*smooth(-.2,.7,e)*smooth(0,3,b-z0);pos.push(x,slDrawn(x,z)+.045,z);ak.push(-w*.62,(a-14)*.5,0);if(i&&j){const k=j*nx+i;if(e>-.8)idx.push(k-nx-1,k-1,k-nx,k-nx,k-1,k);}}slSheet(S,pos,ak,idx);}
/* the trough, and Elspeth */
{const S=SLRIG,g=new GB(),K=S.K,Y=K.y+.05,[x,z]=S.trough;g.at(K.x,Y,K.z,K.yaw);g.box(x-.62,.0,z-.22,x+.62,.30,z+.22,0x8b8f92);g.box(x-.57,.30,z-.17,x+.57,.302,z+.17,0x31424c);for(const s of[-1,1]){g.box(x-.62,.30,z+s*.195-.025,x+.62,.33,z+s*.195+.025,0xa2a6a8,true);g.box(x+s*.595-.025,.30,z-.22,x+s*.595+.025,.33,z+.22,0xa2a6a8,true);}
 g.tube([x+.78,-.3,z],[x+.78,.86,z],.030,.030,7,0x6b4529,true);slPipe(g,[[x+.78,.78,z],[x+.60,.80,z],[x+.52,.72,z]],.014,0xb08a4a,7);const m=new THREE.Mesh(g.build(),slWood);m.castShadow=m.receiveShadow=true;S.G.add(m);addRect(...slYardW(S,x,z),.62,.22,K.yaw,Y-1,Y+1.4);
 const[a,b]=slYardW(S,5.2,2.6),G=new THREE.Group();standing([look(mulberry(77),{kind:'coat',x:a,y:Y,z:b,yaw:K.yaw+.35,pose:3,top:0x3f5a3a})],G,false);S.G.add(G);addCirc(a,b,.28);S.elspeth=[a,b];}
/* a painted board by the lane, facing whoever's coming along it */
{const S=SLRIG,r=ROADS.find(r=>r.name==='Larchwood Lane');if(r){let b=1,bd=1e9;r.pts.forEach((p,i)=>{const d=Math.hypot(p.x-(SLLK.x+14),p.z-SLLK.z);if(d<bd){bd=d;b=i;}});const p=r.pts[b],sd=((SLLK.x+14-p.x)*-p.tz+(SLLK.z-p.z)*p.tx)>0?1:-1,o=r.half+2.3,x=p.x-p.tz*sd*o,z=p.z+p.tx*sd*o,y=groundH(x,z),yw=Math.atan2(-p.tz*sd,p.tx*sd)+Math.PI,g=new GB();g.at(x,y,z,yw);for(const s of[-1,1])g.box(s*.95-.05,-.6,-.05,s*.95+.05,1.72,.05,0x6b4529,true);g.box(-1.05,.92,-.035,1.05,1.62,.035,0x523420,true);const m=new THREE.Mesh(g.build(),slWood);m.castShadow=true;S.G.add(m);
   for(const f of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(2.0,.62),slBoardMat(canTex(640,198,(c,w,h)=>{c.fillStyle='#2f4a3a';c.fillRect(0,0,w,h);c.fillStyle='#f3e7c8';c.textAlign='center';c.font='italic 900 74px Rubik, sans-serif';c.fillText('RIG DOGS',w/2,86);c.font='800 38px Rubik, sans-serif';c.fillText('Visitors welcome. Bring biscuits',w/2,150);}),.12));q.position.set(x+Math.sin(yw)*.04*f,y+1.27,z+Math.cos(yw)*.04*f);q.rotation.y=yw+(f>0?0:Math.PI);S.G.add(q);}addCirc(x,z,.4);S.way=[p.x,p.z,p.y];}}
