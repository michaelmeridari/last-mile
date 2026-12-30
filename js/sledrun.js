/* ---------- sled dogs, part two: the track under your runners, the team, and driving it ----------
   Who's who, the sled and the yard are in sled.js; the dogs in husky.js; where the track runs in js/am/sledtrack.js.
     slTrail   the surface, the lanterns and the poles
     slIdle    what the dogs do when nobody's taken them out
     slHaul    the dogs on their lines, for you and for your mate
     slStep    the driving. How it feels is SLRUN in sled.js */

/* ================= the surface ================= */
/* aK: 1 on the track, below 0 trodden yard; then metres across; then lamplight */
const slSnowMat=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),{photo:'phM(diffuseColor.rgb,vPH.xz,1,.5);',key:'sledtrk',defs:'#define L_NV\n#define L_NOCLIFF\n',uniforms:{...BORE},vert:'attribute vec3 aK;varying vec3 vK,vNW;',vertMain:'vK=aK;vNW=normal;',frag:ALPINE+'varying vec3 vK;',
  color:`{vec2 w=vWP.xz;float px=max(length(dFdx(w)),length(dFdy(w)));vec3 c=alpine(w,vWP.y,normalize(vNW),0.,0.,px);float n=vn(w*.35),m=vn(w*2.1),f=smoothstep(.14,.02,px);
   vec3 s=mix(vec3(.500,.548,.640),vec3(.575,.615,.680),n*.6+.4*vn(w*.05));
   /* runners polish two grooves, a sled either side of the middle, and paws rough up what's between */
   float wob=(vn(vec2((w.x+w.y)*.07,3.))-.5)*.9,g=0.;for(int i=-1;i<2;i++){float o=float(i)*1.15+wob*(1.+.3*float(i));g=max(g,1.-smoothstep(.020,.055,abs(abs(vK.y-o)-.245)));}
   float paw=smoothstep(.60,.80,vn(w*7.3+3.)*.55+vn(w*15.)*.45)*smoothstep(1.9,.5,abs(vK.y-wob*.6));
   s*=1.-.16*g*f-.15*paw*f;s+=vec3(.03,.045,.06)*g*f;s*=.95+.09*m;
   float k=smoothstep(.30,.62,vK.x+(n-.5)*.35);c=mix(c,s,k);
   float y=smoothstep(.22,.55,-vK.x+(n-.5)*.4);if(y>0.){float h=smoothstep(.52,.72,vn(w*5.1)*.6+vn(w*11.)*.4);vec3 t=s*(.97-.20*h*f);float st=smoothstep(.72,.80,vn(vec2(w.x*3.+w.y*21.,w.y*3.-w.x*17.)))*smoothstep(.80,.98,-vK.x);t=mix(t,vec3(.60,.52,.36),st*f*.55);c=mix(c,t,y);}
   if(k<.02&&y<.02)discard;diffuseColor.rgb=c;}`,
  emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.10,.80,.46)*min(vK.z,1.)*uNight*.92;'});
function slSheet(S,pos,ak,idx){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(ak,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,S.mat||slSnowMat);m.receiveShadow=true;return nvBig(m);}
const slLit=(S,x,z)=>{let l=0;for(const q of S.glows){const a=x-q.x,b=z-q.z,d=a*a+b*b;if(d<260)l+=Math.exp(-d/34)*(q.r>1.8?.95:.5);}return Math.min(1.05,l);};
function slTrail(S){const T=S.T,F=S.F=new THREE.Group();F.visible=false;scene.add(F);const h=T.half,LA=[-(h+.55),-(h+.2),-2.2,-1.2,-.5,0,.5,1.2,2.2,h+.2,h+.55];
  /* lanterns: close together down the bends and through the start, now and then everywhere else. And poles, both sides in turn */
  const L=[],P_=[],lit=S.lit||[[1610,T.len-14],[16,74]];for(let s=30,k=0;s<T.len-20;k++){const on=lit.some(a=>s>=a[0]&&s<=a[1]),sd=k%2?1:-1,p=sledPt(T,s,sd*(h+.62));L.push({x:p.x,z:p.z,y:S.gy(p.x,p.z,s,sd*(h+.62)),rot:Math.atan2(p.tz*sd,-p.tx*sd)});s+=on?17:112;}
  for(let s=22,k=0;s<T.len-12;s+=19,k++){const sd=k%2?-1:1,p=sledPt(T,s,sd*(h+.70));if(L.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<3))continue;P_.push({x:p.x,z:p.z,y:S.gy(p.x,p.z,s,sd*(h+.70)),rot:s,rx:.04*Math.sin(s),rz:.05*Math.cos(s*1.3)});}
  {const g=new GB(),l=new GB();g.tube([0,-.8,0],[0,1.72,0],.045,.036,7,0x6b4529,true);g.tube([0,1.62,-.02],[0,1.62,.30],.016,.012,6,SLW.iron);slLantern(g,l,0,1.42,.29,1.2);if(S.cold)g.tube([0,1.72,0],[0,1.79,0],.062,.02,7,SNOWC,true);const im=(G,m,list)=>{const q=skInst(G,m,list);scene.remove(q);F.add(q);return q;};im(g.build(),slWood,L);im(l.build(),slLampM,L).castShadow=false;
   const p=new GB();p.tube([0,-.8,0],[0,1.02,0],.022,.018,6,S.cold?0x8a6a48:0x9a8a70);p.tube([0,1.02,0],[0,1.26,0],.0225,.020,6,S.cold?0xe2571e:0xf0c23a);p.tube([0,1.26,0],[0,1.40,0],.021,.016,6,S.cold?0x8a6a48:0x9a8a70,true);im(p.build(),slWood,P_);
   for(const q of L){addCirc(q.x,q.z,.10);S.glows.push({x:q.x+Math.sin(q.rot)*.29,y:q.y+1.42,z:q.z+Math.cos(q.rot)*.29,r:2.1,c:[.95,.62,.28]});}}
  /* the snow itself, in lengths of 120 m */
  const ds=3,n=Math.ceil(T.len/ds);for(let i0=0;i0<n;i0+=40){const i1=Math.min(n,i0+40),pos=[],ak=[],idx=[],W=LA.length;for(let i=i0;i<=i1;i++){const s=i*T.len/n;for(let j=0;j<W;j++){const l=LA[j],p=sledPt(T,s,l),e=j===0||j===W-1;pos.push(p.x,p.y+(e?-.20:slSurf(sledS(T,s),l)),p.z);ak.push(e?.55:1,l,slLit(S,p.x,p.z));if(i>i0&&j){const k=(i-i0)*W+j;idx.push(k-W-1,k-W,k-1,k-W,k,k-1);}}}slSheet(S,pos,ak,idx);}
  /* the yard, trodden flat: only where it is flat, not over the edge of the bank */
  {const st=.8,x0=-20,x1=22.5,z0=-12.5,z1=10.4,nx=Math.ceil((x1-x0)/st)+1,nz=Math.ceil((z1-z0)/st)+1,pos=[],ak=[],idx=[],ok=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=x0+i*st,b=z0+j*st,[x,z]=slYardW(S,a,b),q=slNear(T,x,z),on=q&&q.d<h+.6,e=Math.min(a-x0,x1-a,b-z0,z1-b),w=on?0:smooth(0,4.5,e)*(1-.55*smooth(-3,-8,b))*(S.cold?smooth(.45,.12,Math.abs(S.gy(x,z)-S.K.y)):1);pos.push(x,on&&q.d<h+.3?q.y-.10:S.gy(x,z)+.045,z);ak.push(-w*(b>2?1:.72),a,slLit(S,x,z)*smooth(0,.8,w)*.75);ok.push(!on||q.d>h-1);if(i&&j){const k=j*nx+i;if(ok[k]||ok[k-1]||ok[k-nx]||ok[k-nx-1])idx.push(k-nx-1,k-1,k-nx,k-nx,k-1,k);}}slSheet(S,pos,ak,idx);}
  S.glow=skGlows(S.glows);S.glow.visible=false;const b=T.bb;S.cx=(b[0]+b[1])/2;S.cz=(b[2]+b[3])/2;S.R=Math.hypot(b[1]-b[0],b[3]-b[2])/2;}
/* more trees where it's meant to be a wood: they come close to the track, and never near the view */
function slWoods(S){const r=mulberry(515),T=S.T;for(const[a,b,n]of[[78,720,2.1],[1500,T.len-70,1.7]])for(let s=a;s<b;s+=6)for(let k=0;k<n*2;k++){if(r()>.62)continue;const sd=r()<.5?-1:1,o=sd*(6.4+Math.pow(r(),1.4)*24),p=sledPt(T,s+r()*6,o),[lx,lz]=slYardL(S,p.x,p.z);if(lx>-24&&lx<28&&lz>-26&&lz<16)continue;const q=nvEdge(p.x,p.z);if(q<3.3||!nvClear(p.x,p.z,5)||PADS_NEAR(p.x,p.z,4)||!plotFree(p.x,p.z,2))continue;const h=groundH(p.x,p.z);if(Math.abs(groundH(p.x+3,p.z)-h)+Math.abs(groundH(p.x,p.z+3)-h)>4.2)continue;const u=r();
      NVTREES.push({kind:u<.12?'larch':'sspruce',x:p.x,z:p.z,y:0,rot:r()*6.28,v:Math.floor(r()*3),tint:(r()-.5)*.5,size:7.5+r()*8.5,sy:1+r()*.15});}}
for(const S of SLSITES)if(S.k==='nv'){S.gy=(x,z)=>groundH(x,z);slYard(S);slTrail(S);slWoods(S);for(let x=-18;x<=20;x+=7)for(const z of[-6,2,8]){const[a,b]=slYardW(S,x,z);plotTake(a,b,6);}}
/* a sign where you'd turn in from the lane */
{const S=SLSITES[0],r=ROADS.find(r=>r.name==='Abendrot Lane');if(r){let b=1,bd=1e9;r.pts.forEach((p,i)=>{const d=Math.hypot(p.x-(SLK.x+20),p.z-SLK.z);if(d<bd){bd=d;b=i;}});const p=r.pts[b],sd=((SLK.x-p.x)*-p.tz+(SLK.z-p.z)*p.tx)>0?1:-1,o=r.half+1.9;nvSign(p.x-p.tz*sd*o,p.z+p.tx*sd*o,Math.atan2(-p.tx,-p.tz)+Math.PI*0,nvBoard([['SLED DOGS','',.60],['Have a go. Ask the dogs','',.40]],1.9,.86),1.9,.86,1.15);S.way=[p.x,p.z,p.y];}}

/* ================= teams ================= */
/* in the wildlife book they go by what they're like, so a new name doesn't make a stranger of them */
const SLBOOK={aldo:'the old leader',juno:'the clever one',pocket:'the clown',fennel:'the quiet one',wolfgang:'the singer',biscuit:'the hungry one',scraps:'the small boss',bess:'the sheepdog',whisper:'the fast one',rhubarb:'the singer',tank:'the one who wags all over',mungo:'the tractor'};
const slBuilt={t:0};
function slTeams(S){if(S.teams)return S.teams;const mk=(L,guest)=>({guest,dogs:L.map((o,i)=>{const d=new Dog({breed:S.breed,...o});d.boots=S.boots?S.boots[i%S.boots.length]:0;Object.assign(d,{def:o,i,mode:'idle',lat:0,px:0,pz:0,tgt:null,pet:null,puff:i*.3});const p=guest?[0,0]:slSpot(S,i,0);d.x=p[0];d.z=p[1];d.y=surfaceH(d.x,d.z);d.yaw=i;return d;}),V:null,lines:null,who:null,st:null,ph:0});
  S.teams=[mk(S.dogs,false),mk(S.guests,true)];S.dogs.forEach((o,i)=>{const d=S.teams[0].dogs[i];petAdd({get name(){return sledDogName(o);},get verb(){return'Make a fuss of '+sledDogName(o);},book:(S.cold?'A sled dog: ':'A rig dog: ')+(SLBOOK[o.id]||o.n),r:1.6,len:4.2,gap:.50,at:()=>!P.inside&&!SLD.held&&d.g.visible&&!(S.teams[0].who&&S.teams[0].st&&S.teams[0].st.v>.3)?[d.x,d.y+.5*d.size,d.z]:null,busy:()=>!!d.pet,pat(q){slPet(S,d,q.n);},
    /* your hand goes from behind the ears down to the middle of the back, or the tummy if that's what's uppermost */
    touch(h,T,u){const a=_slV.setFromMatrixPosition(d.b.neck.matrixWorld).applyMatrix4(d.g.matrix),b=_slV2.setFromMatrixPosition(d.b.spine.matrixWorld).applyMatrix4(d.g.matrix);T.p.lerpVectors(a,b,.10+u*.85);T.p.y+=(d.pose==='belly'?.105:.125)*d.size*(d.B.girth||1)+.01;T.n.set(0,1,0);T.f=null;return true;},
    react(){if(d.pet)d.pet.t=Math.max(d.pet.t,.5);}});});return S.teams;}
/* the order on the line: two in lead, two behind them, two by the sled. The one you like best goes in front */
function slOrder(S,fav){const o=[0,1,2,3,4,5];const i=S.dogs.findIndex(d=>d.id===fav);if(i>1){o[i]=1;o[1]=i;}return o;}
const SLPL=[[7.15,-.44],[7.15,.44],[5.25,-.46],[5.25,.46],[3.35,-.46],[3.35,.46]];   /* how far in front of the middle of the sled, and which side */

/* ---- at home: worked out from the shared clock, so you both see much the same ---- */
function slSpot(S,i,n){return slYardW(S,slKx(i)+(hash2(n*3+i,7)-.5)*1.5,SLYARD.kz-2.3-hash2(n+9,i*5+2)*1.7);}
function slIdle(S,tm,d,dt,me){const i=d.i,t=TT()+i*7.31,n=Math.floor(t/23),u=t-n*23,h=hash2(n*7+i,31+i*3),night=W.hour>21.6||W.hour<5.8,H=S.howl;let pose='stand',tx,tz,run=0,wag=0,lk=0,lp=0,pant=0,sp=1.25;
  [tx,tz]=slSpot(S,i,n);const D=Math.hypot(me[0]-d.x,me[1]-d.z);
  if(night)pose=h<.9?'curl':'rest';else if(h<.27)pose='curl';else if(h<.42)pose='rest';else if(h<.56)pose='lie';else if(h<.68)pose='sit';else if(h<.76)pose=u>13?'sit':u>7?'sniff':'stand';
  else if(h<.88){pose=u<8?'stretch':u<10.5?'strhind':u<17?'sniff':'proud';if(u>10.6&&u<10.6+dt*2)d.shake=.9;}
  else{/* off for a run round and round, stopping to ask somebody else to play */const a=(t*1.12)%6.283,[cx,cz]=slYardW(S,-7.2,-1.6);if(u<17){tx=cx+Math.cos(a)*3.1;tz=cz+Math.sin(a)*2.3;sp=4.2;run=1;pant=.5;}else{tx=d.x;tz=d.z;pose='bow';wag=1;}}
  let jaw=0;if(S.drink&&S.drink>TT()&&!d.pet&&!night){/* round the trough first */const a=i/6*6.283,[wx,wz]=S.trough,[ox,oz]=slYardW(S,wx+Math.sin(a)*(.30+.42*Math.abs(Math.cos(a))+.55),wz+Math.cos(a)*.86);tx=ox;tz=oz;sp=2.6;run=1;if(Math.hypot(tx-d.x,tz-d.z)<.5){pose='drink';wag=.35;jaw=.10+.10*Math.sin(t*19);const[cx,cz]=slYardW(S,wx,wz);d.yaw=turn_(d.yaw,Math.atan2(-(cx-d.x),-(cz-d.z)),Math.min(1,dt*5));}}
  if(d.pet){d.pet.t-=dt;pose=d.pet.p;wag=d.pet.w;lk=d.pet.l||0;lp=d.pet.lp||0;tx=d.x;tz=d.z;if(d.pet.yaw!==undefined)d.yaw=turn_(d.yaw,d.pet.yaw,Math.min(1,dt*4));if(d.pet.t<=0)d.pet=null;}
  else if(H&&H.t<9){const w=H.t-(H.o[i]??9)*.95;if(w>0&&w<4.6){pose=pose==='curl'||pose==='rest'||pose==='lie'||pose==='sit'?'howl':'howlup';tx=d.x;tz=d.z;if(!H.d[i]){H.d[i]=1;slSing(d);}}}
  else if(D<6&&!run){/* somebody's here */const a=Math.atan2(-(me[0]-d.x),-(me[1]-d.z));lk=clamp(Math.atan2(Math.sin(a-d.yaw),Math.cos(a-d.yaw)),-1.3,1.3);lp=.25;wag=pose==='curl'?0:D<3?.9:.45;if(pose==='curl'&&D<2.4)pose='rest';if(pose==='rest'&&D<3.4)pose='lie';if(pose==='curl'||pose==='rest'){lk=lp=0;}}
  const dx=tx-d.x,dz=tz-d.z,l=Math.hypot(dx,dz);let v=0;if(l>(d.v>.1?.12:.5)&&!d.pet){v=Math.min(sp*(d.goes||1),l*3);const a=Math.atan2(-dx,-dz);d.yaw=turn_(d.yaw,a,Math.min(1,dt*(sp>2?7:4)));const q=Math.min(1,v*dt/l);d.x+=dx*q;d.z+=dz*q;d.lie=0;if(pose!=='bow')pose='stand';}else d.goes=1;
  d.run(v);d.want(pose,pose==='curl'?2.2:4);d.lookY=lk;d.lookP=lp;d.wag=wag;d.pant=pant;d.bend=0;d.jaw=jaw;d.pitch=0;d.y=lerp(d.y,surfaceH(d.x,d.z),Math.min(1,dt*10));}
const slYip=(x,y,z)=>sfxAt(SFX['husky-yip']?'husky-yip':'dog-bark',.8,x,y,z,.4);
function slHowl(S,first){const o={};const a=first??4;[a,...[0,1,2,3,4,5].filter(i=>i!==a)].forEach((i,k)=>o[i]=k);S.howl={t:0,o,d:{}};}
/* until there's a recording: a voice sliding up to its note, wavering on it and letting go, through a throat-shaped filter. Each dog
   has their own note; the small ones sing higher */
function slSing(d){if(!audio||W.mute)return;if(SFX['husky-howl']){sfxAt('husky-howl',1.1,d.x,d.y+.7,d.z);return;}
  const ac=audio.ac,t=ac.currentTime+.02,L=2.3+hash2(d.i,17)*1.5,f=(330+hash2(d.i,5)*150)/Math.sqrt(d.size),out=ac.createGain(),pan=makePanner(),bp=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),vib=ac.createOscillator(),vg=ac.createGain();setPos(pan,d.x,d.y+.7,d.z);
  vib.frequency.setValueAtTime(3.6,t);vib.frequency.linearRampToValueAtTime(5.4,t+L);vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.018,t+L*.6);vib.connect(vg);bp.type='peaking';bp.frequency.setValueAtTime(620,t);bp.frequency.linearRampToValueAtTime(980,t+.5);bp.frequency.linearRampToValueAtTime(560,t+L);bp.Q.value=1.6;bp.gain.value=9;lp.type='lowpass';lp.frequency.value=1500;lp.Q.value=.3;
  for(const[type,k,g]of[['triangle',1,.55],['sawtooth',1.004,.10],['sine',2,.16]]){const o=ac.createOscillator(),q=ac.createGain(),F=o.frequency;o.type=type;q.gain.value=g;F.setValueAtTime(f*k*.62,t);F.exponentialRampToValueAtTime(f*k*1.04,t+.42);F.exponentialRampToValueAtTime(f*k,t+.7);F.setValueAtTime(f*k,t+L*.62);F.exponentialRampToValueAtTime(f*k*.70,t+L);vg.connect(F);o.connect(q);q.connect(bp);o.start(t);o.stop(t+L+.1);}
  vib.start(t);vib.stop(t+L+.1);const G=out.gain;G.setValueAtTime(0,t);G.linearRampToValueAtTime(.30,t+.30);G.linearRampToValueAtTime(.38,t+L*.5);G.setTargetAtTime(0,t+L*.72,L*.11);bp.connect(lp);lp.connect(out);
  /* the hill answers, faintly */
  const dl=ac.createDelay(1),dg=ac.createGain();dl.delayTime.value=.34;dg.gain.value=.22;out.connect(pan);out.connect(dl);dl.connect(dg);dg.connect(pan);pan.connect(audio.sfxBus);setTimeout(()=>{try{pan.disconnect();}catch(_){}},(L+1.2)*1000);}
/* a fuss: every one has their own idea of it */
const SLCHAR={leader:{p:'sit',w:.35,say:n=>[n+' shuts his eyes and leans his whole weight on your knee',n+' has decided you\'ll do','Grey muzzle, cold nose. '+n+' could stand here all day']},
  clever:{p:'beg',w:.7,say:n=>[n+' gives you a paw, and then the other one',n+' checks the lines behind you. All in order',n+' would like it known who was first out this morning']},
  clown:{p:'belly',w:1,say:n=>[n+' goes over like a felled tree. Tummy, please',n+' has your glove. '+n+' has always had your glove','All four feet in the air. No dignity at all']},
  shy:{p:'stand',w:.5,l:.8,say:n=>[n+' looks the other way, and leans on you anyway','You can feel '+n+'\'s tail going against your leg',n+' brings you one ear to scratch. It\'s an honour']},
  singer:{p:'howlup',w:.6,say:n=>[n+' tells you all about it. So does everybody else','That was '+n+'\'s good one. There\'s a longer one',n+' harmonises with your zip']},
  hungry:{p:'sniff',w:.9,say:n=>[n+' has been through both your pockets',n+' says nobody\'s fed '+n+' in years. Two bowls say otherwise','A very thorough search. '+n+' found the biscuit']},
  wag:{p:'stand',w:1,say:n=>['The back half of '+n+' is wagging the front half',n+' sits on your foot. That\'s you staying, then',n+' snorts with happiness']},
  tiny:{p:'stand',w:.9,say:n=>[n+' allows it. Briefly. There\'s work to do',n+' barks at your boots until they behave','The smallest dog here, and in charge of all of it']}};
function slPet(S,d,n){const q=SLCHAR[d.def.ch]||SLCHAR.shy,nm=sledDogName(d.def),a=Math.atan2(-(FT.x-d.x),-(FT.z-d.z)),on=d.mode!=='idle';d.pet={t:3.6,p:on&&q.p==='belly'?'bow':q.p,w:q.w,l:q.l||0,lp:.3,yaw:on?undefined:a+(q.p==='beg'?.7:1.2)};if(q.p==='sit')d.pet.lp=.5;P.warm=Math.min(100,P.warm+4);sfxAt('dog-pant',.8,d.x,d.y+.5,d.z,2);if(q.p==='howlup')slHowl(S,d.i);else if(q.p==='stand'&&q.w===1)d.shake=.7;toast(nm,q.say(nm)[(n-1)%q.say.length]);
  if(SLBEST.fav[S.k]===d.def.id&&n%4===0)toast(nm,'Your favourite, and knows it');}

/* ---- on the line ---- */
const _slP={},_slQ={},_slV=new THREE.Vector3(),_slV2=new THREE.Vector3(),_slV3=new THREE.Vector3(),_slM=new THREE.Matrix4(),_slMq=new THREE.Quaternion(),_slUp=new THREE.Vector3(0,1,0),_slS=new THREE.Vector3();
const slRopeG=new THREE.CylinderGeometry(1,1,1,5,1,true),slRopeM=new THREE.MeshLambertMaterial({color:0xffffff});
function slLine(im,a,b,r,c){const i=im.count++;_slV3.subVectors(b,a);const l=_slV3.length()||1e-3;_slMq.setFromUnitVectors(_slUp,_slV3.divideScalar(l));_slS.set(r,l,r);_slV3.addVectors(a,b).multiplyScalar(.5);_slV3.sub(im.position);_slM.compose(_slV3,_slMq,_slS);im.setMatrixAt(i,_slM);im.setColorAt(i,_gc.set(c));}
/* st: where the sled is. Dogs who aren't there yet run to their places first */
function slHaul(S,tm,st,dt,near){const T=S.T,ord=slOrder(S,tm.guest?null:st.fav),v=st.v,all=ord.map(k=>tm.dogs[k]);let there=0;st.still=v>.25?0:(st.still||0)+dt;
  all.forEach((d,j)=>{let[D,sd]=SLPL[j];D+=(j<2?.10:.05)*Math.sin(TT()*1.3+j*2.1)*Math.min(1,v/4)+(st.surge>0&&j<2?.18:0);const mid=lerp(st.lat,st.tl,smooth(0,6.5,D)),h=T.half-.35,want=clamp(mid,-h+.4,h-.4)+sd,p=sledPt(T,st.s+D,0,_slP);
    if(d.mode!=='on'){const q=sledPt(T,st.s+D,want,_slQ),dx=q.x-d.x,dz=q.z-d.z,l=Math.hypot(dx,dz);if(d.mode==='idle'){d.mode='come';d.wait=.2+(st.quick?0:hash2(d.i,3)*1.1);d.harness(true,S.har);d.pet=null;}if((d.wait-=dt)>0){d.want('stretch',7);d.run(0);d.wag=.8;d.y=surfaceH(d.x,d.z);return;}const sp=Math.min(8.2,1.2+l*1.7);if(l<.35||l>90){d.mode='on';d.lat=want;d.ls=D;}else{const a=Math.atan2(-dx,-dz);d.yaw=turn_(d.yaw,l<1?Math.atan2(-q.tx,-q.tz):a,Math.min(1,dt*8));const k=Math.min(1,sp*dt/l);d.x+=dx*k;d.z+=dz*k;d.run(sp*Math.min(1,l));d.want('stand');d.wag=.9;d.lookY=d.lookP=0;d.pant=.2;d.y=lerp(d.y,surfaceH(d.x,d.z),Math.min(1,dt*12));d.pitch=0;return;}}
    there++;const lw=d.lat;d.lat+=(want-d.lat)*(1-Math.exp(-dt*(3.5+v*.35)));const x=p.x-p.tz*d.lat,z=p.z+p.tx*d.lat,sl=(d.lat-lw)/Math.max(dt,.004);d.x=x;d.z=z;const y=p.y+slSurf(sledS(T,st.s+D),d.lat);d.y=y;const f=sledPt(T,st.s+D+.8,0,_slQ);d.pitch=clamp(Math.atan2(f.y-p.y,.8),-.3,.3);
    d.yaw=turn_(d.yaw,Math.atan2(-(p.tx-p.tz*0),-p.tz)-clamp(sl/Math.max(3,v),-.4,.4),Math.min(1,dt*9));d.bend=clamp(p.k*7,-.5,.5);d.run(v*(1+.02*Math.sin(j*4)));
    const idle=st.still||0,tired=1-st.stam;d.pant=clamp((v>3?.35:0)+tired*1.1+(idle&&idle<14?.35:0),0,1);d.wag=v>1?0:st.done>0?1:.55;d.lookY=0;d.lookP=0;d.jaw=0;
    let pose='stand';if(d.pet){d.pet.t-=dt;pose=d.pet.p;d.wag=d.pet.w;d.lookY=d.pet.l||0;if(d.pet.t<=0)d.pet=null;}else if(v<.25){if(st.tum>0){d.lookY=(j%2?-1:1)*1.25;d.lookP=.1;d.wag=j%3?.8:0;}
      else if(S.howl&&S.howl.t<9){const w=S.howl.t-(S.howl.o[d.i]??9)*.95;if(w>0&&w<4.2){pose='howlup';if(!S.howl.d[d.i]){S.howl.d[d.i]=1;slSing(d);}}}
      else if(st.done>0)pose=j%3===1?'howlup':'proud';else if(idle>7)pose=['stand','sit','lie','sit','lie','stand'][(j+Math.floor(TT()/19))%6];else if(idle<4||!st.hook){/* raring to go: up and down on the spot, and a word about it */d.hop=Math.max(0,Math.sin(TT()*7+j*1.9))*.05*(st.go?1:.4);d.jaw=Math.max(0,Math.sin(TT()*2.3+j*2.2)-.55)*.6;}
      if(st.back&&j<2)d.lookY=1.2*(j?-1:1);}
    if(v>=.25){d.hop=0;if(st.ears>0){d.lookY=(st.ex||0)*.7;d.lookP=.25;}else if(st.back&&j===1)d.lookY=1.35;}d.want(pose,5);});
  tm.here=there;return there;}
/* the ropes: down the middle, a tug to each harness, a neckline to each collar */
function slRopes(S,tm,st){let im=tm.lines;if(!im){im=tm.lines=new THREE.InstancedMesh(slRopeG,slRopeM,24);for(let i=0;i<24;i++)im.setColorAt(i,_gc.set(0xffffff));/* before count changes: three.js makes the list of colours only as long as count is then, and a graphics card won't draw past the end of it */im.frustumCulled=false;scene.add(im);}const V=tm.V,T=S.T,tight=clamp(st.v/2,0,1);im.position.copy(V.g.position);im.updateMatrixWorld();im.count=0;im.visible=true;V.tilt.updateMatrixWorld(true);
  const nodes=[_slV.set(...V.toe).applyMatrix4(V.tilt.matrixWorld).clone()],ord=slOrder(S,tm.guest?null:st.fav);
  for(const j of[4,2,0]){const a=tm.dogs[ord[j]],b=tm.dogs[ord[j+1]],on=a.mode==='on'&&b.mode==='on';const D=SLPL[j][0]-.92,p=sledPt(T,st.s+D,lerp(st.lat,(a.lat+b.lat)/2,on?smooth(0,5,D):0),_slP);nodes.push(new THREE.Vector3(p.x,p.y+lerp(.10,.36,on?tight:0),p.z));}
  for(let k=1;k<4;k++){slLine(im,nodes[k-1],nodes[k],.013,S.rope||SLW.rope);}
  [4,5,2,3,0,1].forEach((j,n)=>{const d=tm.dogs[ord[j]];if(d.mode!=='on'||!d.g.visible)return;const K=1+(n>>1),c=Math.cos(d.yaw),s=Math.sin(d.yaw),z=d.size;_slV.set(d.x+s*.40*z,d.y+.55*z,d.z+c*.40*z);slLine(im,nodes[K],_slV,.0095,0x5a94d8);
    if(K<3||j>1){const q=nodes[Math.min(3,K+1)];_slV2.lerpVectors(nodes[K],nodes[K+1]||nodes[K],K<3?.72:.5);_slV.set(d.x-s*.30*z,d.y+.50*z,d.z-c*.30*z);if(K<3)slLine(im,_slV2,_slV,.007,0xd8b070);}});
  {const a=tm.dogs[ord[0]],b=tm.dogs[ord[1]];if(a.mode==='on'&&b.mode==='on'){const f=d=>[d.x-Math.sin(d.yaw)*.30,d.y+.50*d.size,d.z-Math.cos(d.yaw)*.30];slLine(im,_slV.set(...f(a)),_slV2.set(...f(b)),.007,0xd8b070);}}
  /* reins: from the ends of the handlebar, over the front of the sled, to the harness of the pair nearest you */
  {const Q=SLSTAND[S.veh||'sled'].grip;for(const[j,s]of[[4,-1],[5,1]]){const d=tm.dogs[ord[j]];if(d.mode!=='on'||!d.g.visible)continue;const c=Math.cos(d.yaw),q=Math.sin(d.yaw),z=d.size,A=_slV.set(s*(Q[0]+.012),Q[1]-.012,Q[2]-.01).applyMatrix4(V.tilt.matrixWorld).clone(),B=new THREE.Vector3(d.x-q*.12*z,d.y+.62*z,d.z-c*.12*z),M=A.clone().lerp(B,.5);M.y-=lerp(.16,.05,tight);slLine(im,A,M,.0055,0x8a4a26);slLine(im,M,B,.0055,0x8a4a26);}}
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;}
/* back to the yard */
function slHome(S,tm){for(const d of tm.dogs){d.mode='idle';d.harness(false);d.hop=0;d.pet=null;d.goes=3.2;d.pitch=0;if(tm.guest){d.g.visible=false;}else{const[x,z]=slSpot(S,d.i,0);if(Math.hypot(x-d.x,z-d.z)>60){d.x=x;d.z=z;}}}tm.who=null;tm.st=null;tm.here=0;if(tm.lines)tm.lines.visible=false;if(tm.V){if(tm.guest)tm.V.g.visible=false;tm.V.pose({brk:0,hook:false,pas:0},1);}}
/* put the sled where its numbers say */
function slPlaceV(S,V,st,dt){V.g.visible=true;const T=st.tum>0?Math.sin(Math.PI*clamp((2.5-st.tum)/2.5*1.02,0,1)):0,y=st.y;V.g.position.set(st.x,y+T*.10,st.z);_seu.set(st.pitch,st.yaw,0);V.g.quaternion.setFromEuler(_seu);V.tilt.rotation.z=(st.roll||0)+(st.ts||1)*-1.42*T;V.tilt.position.set(0,0,0);V.pose(st,dt);V.g.updateMatrixWorld(true);}

/* ================= somebody on the runners, and somebody in the seat ================= */
function slFists(c){let w=c.slf;const id=c.kit.look[3];if(w&&w.id!==id){for(const m of w.fi)c.g.remove(m);w=null;}if(!w){w=c.slf={id,po:[new THREE.Object3D(),new THREE.Object3D()],fi:[0,1].map(()=>{const m=new THREE.Mesh(skFist(id),courierMat);m.frustumCulled=false;c.g.add(m);return m;})};}for(const m of w.fi)m.visible=true;return w;}
function slOff(c){if(c.slf){for(const m of c.slf.fi)c.g.remove(m);c.slf=null;}const y=c.g.rotation.y;c.g.rotation.set(0,y,0);}
/* o: st lean, cr crouch, kick 0 to 1 and kp where in it, brk, v, wave, G: where to hold on and stand */
const SLSTAND={sled:{grip:[.150,1.035,.630],foot:[.245,.155,.84],brake:[.06,.185,.90],hip:[.95,.98]},rig:{grip:[.275,1.135,-.02],foot:[.12,.385,.46],brake:[.12,.385,.46],hip:[1.15,.56]}};
function slDriver(c,o,kind){const Q=SLSTAND[kind||'sled'],F=c.fp,cr=o.cr||0,st=o.st||0,tm=FX.time.value,kk=o.kick||0,kp=o.kp||0,b=(o.v>.5?.010:.003)*Math.sin(tm*(o.v>.5?17:1.4)+c.seed),P1=c.pole||(c.pole=_V(0,0,0));c.onFoot=true;c.tm=undefined;
  courierTrunk(c,st*(F?.08:.13),Q.hip[0]-.15*cr+b-kk*.03*Math.sin(kp),Q.hip[1]+(F?kind==='rig'?-.02:.13:.03)-.02*cr+(o.brk||0)*.06,(F?.14:.20)+cr*(F?.22:.36)-(o.brk||0)*.16+kk*.10,-st*.06,-st*(F?.12:.20),-st*.05,-st*.10);
  for(const i of[0,1]){const s=i?1:-1;let x=s*Q.foot[0],y=Q.foot[1],z=Q.foot[2],r=0;if(i&&o.brk>.05){const k=Math.min(1,o.brk*1.5);x=lerp(x,Q.brake[0],k);y=lerp(y,Q.brake[1]-.05*o.brk,k);z=lerp(z,Q.brake[2],k);}
    if(i&&kk>.02){const a=Math.sin(kp);x=lerp(x,s*(Q.foot[0]+.17),kk);z=lerp(z,Q.foot[2]+.10-a*.42*-1,kk);y=lerp(y,(kind==='rig'?.13:.13)+Math.max(0,Math.cos(kp))*.13,kk);r=-.35*a*kk;}
    c.an[i].set(x,y,z);c.boot[i].rotation.set(r,-s*.05,0,'YXZ');
    c.wr[i].set(s*Q.grip[0],Q.grip[1]+.02,Q.grip[2]+.085);if(o.wave&&i)c.wr[i].set(s*.46+.06*Math.sin(tm*9),1.86,Q.hip[1]-.25);P1.set(s*.75,-.6,.4);const e=bend(c.sho[i],c.wr[i],ARM[0]*(F?1.2:1.06),ARM[1]*(F?1.2:1.06),P1,c.j);const wv=o.wave&&i;c.mitt[i].visible=!!wv;const f=slFists(c).fi[i];f.visible=!wv;_sv1.subVectors(c.wr[i],e).normalize();courierArm(c,i,e);if(!wv)skHold(c.slf,i,c.wr[i],_sv1,_sv2.set(s*.92,-.32,.12).normalize());}
  courierLegs(c,.20);if(c.head){c.helmet.visible=false;c.face.visible=true;c.head.rotation.set(-.10-cr*.15,-st*.35+.1*Math.sin(tm*.5+c.seed),0);c.shut.visible=(tm*.23+c.seed*.37)%1>.968;}}
function slRider(c,v){const tm=FX.time.value,P1=c.pole||(c.pole=_V(0,0,0)),q=Math.sin(tm*.37+c.seed);c.onFoot=true;c.tm=undefined;courierTrunk(c,.004*Math.sin(tm*13)*Math.min(1,v/5),.445,.18,-.40,.03*q,0);
  for(const i of[0,1]){const s=i?1:-1;c.boot[i].rotation.set(.8,-s*.14,0,'YXZ');c.an[i].set(s*.09,.42,-.80);c.wr[i].set(s*.12,.615+.004*q,-.24);P1.set(s*.8,-.45,.35);const e=bend(c.sho[i],c.wr[i],ARM[0],ARM[1],P1,c.j);c.mitt[i].visible=true;courierArm(c,i,e);}
  courierLegs(c,.10);if(c.head){c.helmet.visible=false;c.face.visible=true;c.head.rotation.set(-.12+.04*q,.32*Math.sin(tm*.29+c.seed),0);c.shut.visible=(tm*.23+c.seed*.37)%1>.968;}}

/* ================= fetching them, and taking them home ================= */
const slMates=()=>[...COOP.mates.values()].filter(m=>awake(m.s)&&m.s.sd);
function slTake(S,run){const T=S.T,busy=slMates().some(m=>m.s.sd.mode&&m.s.sd.mode!==2&&m.s.sd.site===SLSITES.indexOf(S)&&m.s.sd.tm===0),k=busy?1:0,tm=slTeams(S)[k];
  if(P.job&&P.job.at==='hand'){toast('Put the parcel down first');return;}if(SK.on||SK.held)skiOff(true);if(typeof CINE!=='undefined')CINE.sit=null;
  const lane=run==='d'?((m=>m&&!skFirst(m.s)?1.45:-1.45)([...COOP.mates.values()][0])):0,p=sledPt(T,0,lane);
  Object.assign(SLD,{on:true,held:true,mode:1,S,tm:k,x:p.x,z:p.z,y:p.y+slSurf(0,lane),s:0,lat:lane,yaw:Math.atan2(-p.tx,-p.tz),v:0,vx:0,vz:0,st:0,tl:lane,lean:0,roll:0,pitch:0,tp:0,tum:0,hook:true,going:false,brk:0,kick:0,stam:1,surge:0,look:0,lookP:0,top:0,done:0,run:null,idea:30+Math.random()*25,off:0,prog:0,still:0,ears:0,back:0,got:false,fav:SLBEST.fav[S.k]||null,hare:0});
  FT.x=SLD.fx=SLD.x;FT.z=SLD.fz=SLD.z;FT.y=SLD.y;FT.hop=0;FT.yaw=SLD.sy=SLD.yaw;FT.pitch=SLD.sp=0;const t=slTeams(S)[k];t.who='me';t.st=SLD;slHowl(S,k?0:Math.max(0,S.dogs.findIndex(d=>d.ch==='singer'||d.ch==='tiny')));sfx('sled-clip',.8);if(!SFX['sled-clip'])sfx('ski-clip',.6);
  if(k)note(S.app,'Your mate has the usual team, so you\'ve the ones from over the way: '+S.guests.slice(0,2).map(sledDogName).join(' and ')+' in lead');
  if(run)SLD.run={kind:run,lane,stage:'set',t0:0,t:0,sp:[],beep:9,fin:0,flash:'',ft:0,ready:0,mate:(m=>m?m.name:'')([...COOP.mates.values()][0])};
  if(S.k==='nv'&&homeMine(homeOf('abendrot'))&&!told('sled-own'))note(S.app,'Neighbours\' rights: there\'s a flask of hot chocolate in the sled bag for whoever has the chalet. You won\'t get cold out there');
  if(S.greet&&told('sled-'+S.k))S.greet();
  if(!told('sled-'+S.k))tell('dispatch',S.msg||['Somebody\'s let you have the dogs? Good grief. {w} calls them on, and gives a push with your foot when it\'s slow. {a} and {d} to lean and steer, {s} for the foot brake.','Lean in on the bends and brake before them, not in them. When you stop, the hook goes in by itself. They know the way, so mostly just hang on.']);}
/* quietly: everybody goes home, whatever you were in the middle of */
function slAway(){const S=SLD.S;if(!S){SLD.held=SLD.on=false;SLD.mode=0;return;}if(SLD.mode===1||SLD.mode===3){const t=S.teams&&S.teams[SLD.tm];if(t&&t.who==='me')slHome(S,t);}SLD.on=SLD.held=false;SLD.mode=0;SLD.run=null;SLD.S=null;SLD.pas=null;SLD.v=0;if(MYSELF){slOff(MYSELF.walk);for(const m of[MYSELF.walk.torso,MYSELF.walk.pelvis,...MYSELF.walk.ua,...MYSELF.walk.fa,...MYSELF.walk.th])m.visible=true;}leanG.rotation.x=0;}
/* step down beside it. home: they're done for the day */
function slDown(home){const S=SLD.S,c=Math.cos(SLD.yaw),s=Math.sin(SLD.yaw);const sd=home&&S.sideHome||1;FT.x=SLD.x+c*.95*sd+s*.8;FT.z=SLD.z-s*.95*sd+c*.8;FT.y=undefined;FT.yaw=SLD.yaw+SLD.look;FT.pitch=0;SLD.fx=FT.x;SLD.fz=FT.z;SLD.held=false;SLD.on=false;SLD.mode=3;SLD.run=null;if(MYSELF)slOff(MYSELF.walk);leanG.rotation.x=0;sfx('step-grass',.8);
  if(home){const n=sledDogName(slTeams(S)[SLD.tm].dogs[slOrder(S,SLD.fav)[0]].def),far=SLD.gone>S.T.len*.8;if(S.trough&&SLD.gone>60)S.drink=TT()+17;slAway();slSave();if(far)note(S.app,S.thanks?S.thanks(n):[n+' didn\'t put a paw wrong, and would like that written down.','Biscuits all round. They\'ve earned it.','Six tails going at once. They\'d do it again now if you asked.'][Math.floor(Math.random()*3)]);SLD.gone=0;}}
function slMenu(S){const m=[...COOP.mates.values()][0],best=SLBEST.t[S.k],fav=S.dogs.find(d=>d.id===SLBEST.fav[S.k]);
  openMenu(S.name,[{label:'Just drive',sub:'No clock, no hurry. '+(S.T.len/1000).toFixed(1)+' km round'+(SLBEST.v[S.k]?'. Your fastest is '+Math.round(SLBEST.v[S.k])+' km/h':''),act:()=>{closeBoard();slTake(S);}},
    {label:'Timed run',sub:'Once round. Gold is '+slTime(S.med[0][1]).slice(0,-3)+(best?'. Your best is '+slTime(best):''),act:()=>{closeBoard();slTake(S,'t');}},
    {label:m?'Race '+m.name:'Race your mate',sub:m?'Two teams, side by side. First back wins. They\'ll need to pick it too':'You\'ll need somebody riding with you',off:!m,why:'Nobody\'s with you yet',act:()=>{closeBoard();slTake(S,'d');}},
    {label:'Who goes in lead?',sub:fav?sledDogName(fav)+' is your favourite, and runs up front with '+sledDogName(S.dogs[fav.id===S.dogs[0].id?1:0]):'Pick a favourite and they\'ll run up front',act:()=>slFavMenu(S)},
    ...(typeof askName==='function'?[{label:'Give a dog a new name',sub:'It goes on the kennel, and everywhere else',act:()=>slNameMenu(S)}]:[])]);}
function slFavMenu(S){openMenu('Who\'s your favourite?',[...S.dogs.map(d=>({label:sledDogName(d),sub:d.about,price:SLBEST.fav[S.k]===d.id?'Favourite':'',act:()=>{SLBEST.fav[S.k]=d.id;slSave();toast(sledDogName(d)+' is in lead','The others will hear about it');slMenu(S);}})),{label:'Back',sub:'',act:()=>slMenu(S)}]);}
function slNameMenu(S){openMenu('Who\'s getting a new name?',[...S.dogs.map(d=>({label:sledDogName(d),sub:(sledDogName(d)!==d.n?'Was '+d.n+'. ':'')+d.about,act:()=>slRename(d,()=>slNameMenu(S))})),{label:'Back',sub:'',act:()=>slMenu(S)}]);}
function slRename(d,then){if(typeof askName!=='function')return;askName('What should '+sledDogName(d)+' be called?',sledDogName(d),v=>{petRename('sled-'+d.id,v);toast(sledDogName(d),v?'Suits them':'Back to the old name');});}

/* ================= runs and races ================= */
function slRunOver(msg){if(!SLD.run)return;const r=SLD.run;SLD.run=null;if(msg&&r.stage==='go')note(SLD.S.app,msg);}
const slRival=()=>slMates().find(m=>m.s.sd.d&&m.s.sd.site===SLSITES.indexOf(SLD.S));
function slRunTick(dt,ds){const r=SLD.run,S=SLD.S;if(!r)return;r.ft-=dt;const L=S.T.len;
  if(r.stage==='set'){const all=slTeams(S)[SLD.tm].here>=6;r.ready+=all?dt:0;
    if(r.kind==='t'){if(all&&!r.t0&&r.ready>1)r.t0=TT()+3.2;}else{const m=slRival(),d=m&&m.s.sd.d;if(d&&(d.st===1||d.t0)){if(!r.t0&&all&&skFirst(m.s))r.t0=TT()+5.2;if(!skFirst(m.s)&&d.t0&&Math.abs(d.t0-TT())<9)r.t0=d.t0;}}
    if(r.t0){const l=r.t0-TT();if(l>12||l<-6){r.t0=0;return;}const n=Math.ceil(l);if(n!==r.beep&&n<=3&&n>0){r.beep=n;sfx('race-beep',.7);}if(l<=0){r.stage='go';r.t=-l;sfx('ski-go',.7);SLD.hook=false;SLD.going=true;SLD.v=1.6;SLD.vx=-Math.sin(SLD.yaw)*1.6;SLD.vz=-Math.cos(SLD.yaw)*1.6;SLD.prog=0;}}return;}
  if(r.stage==='go'){r.t+=dt;const q0=SLD.prog-ds,q=SLD.prog;[.25,.5,.75].forEach((k,i)=>{if(q0<L*k&&q>=L*k&&r.sp[i]===undefined){r.sp[i]=r.t;const b=SLBEST.sp&&SLBEST.sp[S.k]?SLBEST.sp[S.k][i]:0;r.flash=b?(r.t<=b?'-':'+')+Math.abs(r.t-b).toFixed(1):slTime(r.t);r.good=b?r.t<=b:1;r.ft=3;}});
    if(q>=L){r.stage='done';r.fin=Math.round(r.t*100)/100;SLD.done=9;sfx('race-cheer',.6);const md=S.med.find(m=>r.fin<=m[1]),was=SLBEST.t[S.k],pb=!was||r.fin<was;r.medal=md?md[0]:'';if(pb){SLBEST.t[S.k]=r.fin;(SLBEST.sp=SLBEST.sp||{})[S.k]=r.sp.slice();slSave();}
      if(r.kind==='t'){r.result=md?md[0].toUpperCase():'HOME';note(S.app,'Round in '+slTime(r.fin)+'. '+(md?md[0]+' medal!':'Bronze is '+slTime(S.med[2][1]).slice(0,-3))+(pb&&was?' Your best yet':''));sportPrize('Sled run',r.medal,pb&&was);}}
    return;}
  r.end=(r.end||0)+dt;if(r.kind==='d'&&!r.told){const m=slRival(),d=m&&m.s.sd.d;if(d&&d.fin){r.told=1;const won=r.fin<=d.fin;r.result=won?'YOU WON':m.name.toUpperCase()+' WON';note(S.app,(won?'You beat '+m.name+' by ':m.name+' beat you by ')+Math.abs(r.fin-d.fin).toFixed(1)+' seconds');racePrize('Sled race',won);r.end=0;}else if(!m||r.end>90){r.told=1;r.result='HOME';r.end=0;}}
  else if(r.end>9)SLD.run=null;}

/* ================= driving ================= */
const SLOOPS=['Everybody all right? The dogs are. They think it\'s hilarious','You\'ve got snow in places snow shouldn\'t go','They waited. They won\'t always','Right side up again. Nobody saw. The dogs saw'];
function slSpill(S){if(SLD.tum>0)return;SLD.tum=2.5;SLD.tumn++;P.shake=.6;SLD.going=false;SLD.tp=0;sfx('ski-fall',.8);sfx('step-grass',1);slYip(SLD.x,SLD.y,SLD.z);for(let i=0;i<34;i++)slDust(S,SLD.x+(Math.random()-.5)*1.6,SLD.y+.15+Math.random()*.4,SLD.z+(Math.random()-.5)*1.6,SLD.vx*.3+(Math.random()-.5)*3.5,.8+Math.random()*2.2,SLD.vz*.3+(Math.random()-.5)*3.5,.12+Math.random()*.2,.6+Math.random()*.7);}
function slDust(S,x,y,z,a,b,c,s,l){if(S.cold)skPuff(x,y,z,a,b,c,s,l);else if(Math.random()<.35)skPuff(x,y,z,a*.6,b*.35,c*.6,s*.7,l*.7);}
function slStep(dt,live){const S=SLD.S,T=S.T,R=S.run,K=live&&!phoneOpen?keys:{},w=K['w']||K['arrowup']?1:0,sB=K['s']||K['arrowdown']?1:0,sp=K[' ']?1:0,inp=((K['d']||K['arrowright'])?1:0)-((K['a']||K['arrowleft'])?1:0),r=SLD.run;
  const q=sledAt(T,SLD.x,SLD.z,SLD.s);if(!q){slAway();return;}let ds=q.s-SLD.s;if(ds>T.len/2)ds-=T.len;if(ds<-T.len/2)ds+=T.len;SLD.s=q.s;SLD.lat=q.lat;if(Math.abs(ds)<30){SLD.prog+=ds;SLD.gone=(SLD.gone||0)+Math.max(0,ds);}
  const set=r&&r.stage==='set',here=slTeams(S)[SLD.tm].here||0,ready=here>=6;SLD.done=Math.max(0,SLD.done-dt);SLD.go=ready&&!SLD.going;
  if(SLD.tum>0){SLD.tum-=dt;if(SLD.tum<=0){SLD.tum=0;SLD.hook=true;toast(SLOOPS[(SLD.tumn-1)%SLOOPS.length]);}const f=Math.exp(-dt*3.2);SLD.vx*=f;SLD.vz*=f;}
  const fx=-Math.sin(SLD.yaw),fz=-Math.cos(SLD.yaw),rx=Math.cos(SLD.yaw),rz=-Math.sin(SLD.yaw);let vf=SLD.vx*fx+SLD.vz*fz,vr=SLD.vx*rx+SLD.vz*rz;const v=Math.max(0,vf),up=sledPt(T,SLD.s+1.5,0,_slP).y-sledPt(T,SLD.s-1.5,0,_slQ).y,gr=up/3;
  if(!ready&&w&&live&&SLD.v<.2&&!SLD.got&&!set){SLD.ask+=dt;}
  if(w&&ready&&!set&&!SLD.tum&&!SLD.going){SLD.going=true;SLD.hook=false;SLD.got=true;sfx('sled-hike',.8);slYip(SLD.x+fx*5,SLD.y+.5,SLD.z+fz*5);}
  SLD.st+=((SLD.tum>0||set?0:inp)-SLD.st)*Math.min(1,dt*6.5);SLD.brk+=((SLD.going||v>.2?Math.max(sB*.62,sp):0)-SLD.brk)*Math.min(1,dt*9);
  /* ideas of their own, when there's no clock running */
  if(!r&&SLD.going&&v>3&&!SLD.tum){if((SLD.idea-=dt)<0)slIdea(S);}SLD.surge=Math.max(0,SLD.surge-dt);SLD.ears=Math.max(0,SLD.ears-dt);SLD.back=Math.max(0,SLD.back-dt);
  /* how fast they'd like to go: as asked, a bit less when they're tired, a lot more when there's a hare */
  const tired=.70+.30*smooth(0,.45,SLD.stam),want=!SLD.going?0:(w?R.call*tired:R.trot)+(SLD.surge>0?2.6:0);
  let af=SLD.going&&!SLD.tum?clamp((want-vf)*1.15,0,R.pull+(SLD.surge>0?1.5:0))*(.60+.40*SLD.stam)*(1-Math.min(1,SLD.brk*1.6)):0;
  const kick=w&&SLD.going&&!SLD.tum&&(v<3.4||gr>.035&&v<6.8)?1:0;SLD.kick=lerp(SLD.kick,kick,Math.min(1,dt*5));if(kick||SLD.kick>.05){SLD.kp+=dt*5.4;af+=R.push*SLD.kick*Math.max(0,Math.sin(SLD.kp))*1.6;}
  const dr=R.drag+R.wind*v*v+(sB?R.foot+.08*v:0)+(sp?R.claw:0)+(SLD.going?0:2.2)+(Math.abs(q.lat)>T.half-.25?(2.4+.18*v)*smooth(.6,3.2,v):0)+Math.abs(vr)*.35;af-=9.81*gr*(SLD.hook&&v<.3?0:.86);af-=vf>0?Math.min(dr,vf/dt+Math.max(0,af)):0;
  SLD.stam=clamp(SLD.stam-dt*((w?.0016:0)*v*.4+Math.max(0,gr)*R.tire*(S.warm&&S.warm()?1.3:1)*v*.12)+dt*(v<.5?.05:gr<-.02?R.rest*1.4:w?0:R.rest),.0,1);
  vf=Math.max(0,vf+af*dt);
  /* the team goes over when you ask; the sled follows a point a few metres up the line, as well as its runners will let it */
  SLD.tl=clamp(SLD.tl+SLD.st*R.gee*dt*(.30+Math.min(1,v/7)),-(T.half-1.05),T.half-1.05);if(Math.abs(SLD.st)<.1&&v>.5){const own=r&&r.kind==='d'?r.lane:0;SLD.tl=own+(SLD.tl-own)*Math.exp(-dt*.30);}const p=sledPt(T,SLD.s+3.9,lerp(SLD.lat,SLD.tl,.74),_slP);let e=Math.atan2(-(p.x-SLD.x),-(p.z-SLD.z))-SLD.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));
  const om0=e*R.swing*(v+.35*Math.min(1,v)),turn=-Math.sign(om0),help=SLD.st*turn,grip=(R.grip+(help>0?R.lean*help:R.wrong*help))*(sp?.72:1),lim=grip/Math.max(1.2,v),om=clamp(om0,-lim,lim);if(!SLD.tum)SLD.yaw+=om*dt;const over=Math.max(0,Math.abs(om0)-lim)*v;
  vr=clamp(Math.abs(vr)-grip*dt*(SLD.tum?.4:1),0,99)*Math.sign(vr);
  SLD.vx=-Math.sin(SLD.yaw)*vf+Math.cos(SLD.yaw)*vr;SLD.vz=-Math.cos(SLD.yaw)*vf-Math.sin(SLD.yaw)*vr;SLD.x+=SLD.vx*dt;SLD.z+=SLD.vz*dt;
  /* the banks: they nudge you back, and if you meet one hard enough, over you go */
  {const a=sledAt(T,SLD.x,SLD.z,SLD.s);if(a){const E=T.half-.05,o=Math.abs(a.lat)-E;if(o>0){const sg=Math.sign(a.lat),out=(SLD.vx*-a.tz+SLD.vz*a.tx)*sg;if(out>0){const k=o>.55?1:o/.55;SLD.vx-=-a.tz*sg*out*k*1.25;SLD.vz-=a.tx*sg*out*k*1.25;if(out>1.0&&!SLD.tum){SLD.tp+=out*.16*(help<0?1.4:.8);SLD.vx*=1-.10*k;SLD.vz*=1-.10*k;for(let i=0;i<5;i++)slDust(S,SLD.x-a.tz*sg*.3,SLD.y+.1,SLD.z+a.tx*sg*.3,SLD.vx*.4-a.tz*sg*1.4+(Math.random()-.5),1+Math.random()*1.8,SLD.vz*.4+a.tx*sg*1.4+(Math.random()-.5),.10+Math.random()*.16,.5+Math.random()*.5);if(!(SLD.bump>0)){SLD.bump=.5;sfx('ski-land',clamp(out/4,.2,.8));P.shake=Math.max(P.shake,clamp(out/12,.05,.3));}}}
      if(o>1.0){const k=(o-1.0)*sg;SLD.x-=-a.tz*k;SLD.z-=a.tx*k;}const f=Math.atan2(-a.tx,-a.tz)-SLD.yaw;SLD.yaw+=Math.atan2(Math.sin(f),Math.cos(f))*Math.min(1,dt*2.2);}}}SLD.bump=Math.max(0,(SLD.bump||0)-dt);
  /* tipping: too fast, leaning the wrong way, for too long */
  const g=Math.abs(om)*v+over*.9;SLD.tp=clamp(SLD.tp+dt*((g-R.tip*(help>0?1.16:help<0?.80:1))*.55),0,1.2);if(g<R.tip*.7)SLD.tp*=Math.exp(-dt*2.2);if(SLD.tp>1&&!SLD.tum&&v>5){SLD.ts=turn;slSpill(S);}
  SLD.v=Math.hypot(SLD.vx,SLD.vz);SLD.top=Math.max(SLD.top,SLD.v*3.6);SLD.off=over;
  if(SLD.brk>.3&&SLD.v<.35&&SLD.going){SLD.going=false;SLD.hook=true;SLD.vx=SLD.vz=0;SLD.v=0;sfx('sled-clip',.6);if(!SFX['sled-clip'])sfx('ski-clip',.5);}
  if(!SLD.going&&SLD.v<.05)SLD.vx=SLD.vz=SLD.v=0;
  /* the tilt of things */
  const h=slHeight(S,SLD.x,SLD.z);SLD.y=lerp(SLD.y,h,Math.min(1,dt*18));const e1=.85,a1=slHeight(S,SLD.x+fx*e1,SLD.z+fz*e1),a2=slHeight(S,SLD.x-fx*e1,SLD.z-fz*e1),b1=slHeight(S,SLD.x+rx*.3,SLD.z+rz*.3),b2=slHeight(S,SLD.x-rx*.3,SLD.z-rz*.3);SLD.pitch=lerp(SLD.pitch,Math.atan2(a1-a2,2*e1),Math.min(1,dt*9));
  SLD.roll=lerp(SLD.roll,clamp(Math.atan2(b1-b2,.6)*.8-SLD.st*.055+turn*clamp(g*.010+SLD.tp*.34,0,.42),-.5,.5),Math.min(1,dt*8));
  slRunTick(dt,ds);}
const slHeight=(S,x,z)=>slTrackY(S.T,x,z)??S.gy(x,z);
/* something catches their eye */
function slIdea(S){SLD.idea=38+Math.random()*46;const k=Math.random();if(k<.55){SLD.hareT=0;SLD.hare=Math.random()<.5?1:-1;SLD.hs=SLD.s+30;SLD.surge=3.4;SLD.ears=3.4;SLD.ex=-SLD.hare;slYip(SLD.x-Math.sin(SLD.yaw)*6,SLD.y+.5,SLD.z-Math.cos(SLD.yaw)*6);}else if(k<.8){SLD.back=2.2;}else{SLD.tl=clamp(SLD.tl+(Math.random()<.5?-1:1)*1.3,-1.9,1.9);SLD.ears=1.6;SLD.ex=Math.sign(SLD.tl);}}
/* a white hare, straight across in front. Yours only: it's gone before anybody else could look */
let _slHare=null;function slHareTick(dt){if(!SLD.hare){if(_slHare)_slHare.visible=false;return;}if(!_slHare){_slHare=awInst(hareG.clone(),AWK.whitehare.m,1);const c=_slHare.geometry.attributes.color=hareG.attributes.color.clone();if(!SLD.S.cold)for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*.50,c.getY(i)*.36,c.getZ(i)*.22);_slHare.cold=SLD.S.cold;}else if(_slHare.cold!==SLD.S.cold&&SLD.S){scene.remove(_slHare);_slHare=null;return;}SLD.hareT+=dt;const S=SLD.S,t=SLD.hareT;if(!S||t>2.6){SLD.hare=0;_slHare.visible=false;return;}const l=SLD.hare*(9.5-t*8.4),p=sledPt(S.T,SLD.hs,l),y=slHeight(S,p.x,p.z),hop=Math.abs(Math.sin(t*11));_slHare.count=1;_slHare.visible=true;_gp.set(p.x,y+hop*.30,p.z);_ge.set(Math.cos(t*11)*(Math.sin(t*11)>0?.45:-.45),Math.atan2(-(-p.tz)*-SLD.hare,-(p.tx)*-SLD.hare),0);_gq.setFromEuler(_ge);_gm.compose(_gp,_gq,_gs.setScalar(1.15));_slHare.setMatrixAt(0,_gm);_slHare.instanceMatrix.needsUpdate=true;}

/* ================= what the others see ================= */
/* SD: [what you're at: 0 nothing 1 driving 2 being driven 3 stepped off, best here, best there, site, team, x, z, yaw, speed, lean, where the team's gone, stamina, what's on (bits), roll, who's in lead, crouch, race stage, race start, how far, finish, whose sled] */
function sledState(){const r1=(v,k)=>Math.round(v*k)/k,b=[SLBEST.t.nv||0,SLBEST.t.lw||0],S=SLD.S;if(!SLD.mode||!S)return b[0]||b[1]?[0,...b]:null;const R=SLD.run,i=SLSITES.indexOf(S);if(SLD.mode===2)return[2,...b,i,0,r1(SLD.x,100),r1(SLD.z,100),0,0,0,0,0,0,0,0,0,0,0,0,0,SLD.pt0];
  const fl=(SLD.hook?1:0)|(SLD.brk>.3?2:0)|(SLD.kick>.4?4:0)|(SLD.tum>0?8:0)|(SLD.ts>0?16:0)|(SLD.surge>0?32:0)|(SLD.done>0?64:0)|(SLD.going?128:0);
  return[SLD.mode,...b,i,SLD.tm,r1(SLD.x,100),r1(SLD.z,100),r1(SLD.yaw%6.28319,1000),r1(SLD.v,10),r1(SLD.st,10),r1(SLD.tl,10),r1(SLD.stam,100),fl,r1(SLD.roll,100),S.dogs.findIndex(d=>d.id===SLD.fav),r1(SLD.v/11,10),R&&R.kind==='d'?R.stage==='set'?1:R.stage==='go'?2:3:0,R?r1(R.t0,100):0,Math.round(SLD.prog),R?R.fin||0:0];}
function sledHeard(a,name){if(!Array.isArray(a)||a.length>30)return null;const n=(i,lo,hi,d)=>num(a[i],lo,hi,d||0),o={mode:Math.round(n(0,0,3)),b:[n(1,0,9999),n(2,0,9999)]};{const k=cleanRival(name),ok=v=>v>=60&&v<9999?v:0;if(k&&(ok(o.b[0])||ok(o.b[1]))){const m=SLRIV[k]||(Object.keys(SLRIV).length<12?SLRIV[k]={nv:0,lw:0}:null);if(m){let ch=0;['nv','lw'].forEach((q,i)=>{const v=ok(o.b[i]);if(v&&(!m[q]||v<m[q]-.004)){const me=SLBEST.t[q];if(m[q]&&me&&v<me&&m[q]>=me)note('Kennels',k+' has beaten your time with the dogs: '+slTime(v));m[q]=v;ch=1;}});if(ch){try{localStorage.setItem('lm-sled-rivals',JSON.stringify(SLRIV));}catch(_){}for(const S of SLSITES)slBoardDraw(S);}}}}
  o.site=Math.round(n(3,0,SLSITES.length-1));o.tm=n(4,0,1)>.5?1:0;o.x=n(5,WW.x0-900,WW.x1+900);o.z=n(6,FAR_Z-900,WW.z1+900);if(o.mode===2){o.pt0=num(a[20],0,1e15,0);return o;}
  Object.assign(o,{yaw:n(7,-7,7),v:n(8,0,20),st:n(9,-1,1),tl:n(10,-3,3),stam:n(11,0,1),roll:n(13,-1,1),cr:n(15,0,1.3)});const f=Math.round(n(12,0,255)),fv=Math.round(n(14,-1,5,-1)),S=SLSITES[o.site];o.fl=f;o.fav=S.dogs[fv]?S.dogs[fv].id:null;const st=Math.round(n(16,0,3));o.d=st?{st,t0:n(17,0,1e10),s:n(18,-99,9999),fin:n(19,0,9999)}:null;return o;}
function slOthers(dt,live){const now=performance.now()/1000;
  for(const[id,m]of COOP.mates){const q=m.s.sd,c=m.walk,on=q&&q.mode&&awake(m.s)&&m.s.foot;if(m.slp&&!(on&&q.mode===2)){m.slp=0;slOff(c);}if(!on||q.mode===2){if(m.sl){const S=SLSITES[m.sl.site],t=S.teams&&S.teams[m.sl.k];if(t&&t.who===id)slHome(S,t);m.sl=null;slOff(c);}continue;}
    const S=SLSITES[q.site];const tms=slTeams(S);let k=q.tm;
    /* both of you took the same team at once: whoever was here first keeps them */
    if(SLD.S===S&&(SLD.mode===1||SLD.mode===3)&&SLD.tm===k){if(skFirst(m.s)){slHome(S,tms[SLD.tm]);SLD.tm=1-SLD.tm;tms[SLD.tm].who='me';tms[SLD.tm].st=SLD;}else k=1-k;}
    if(m.sl&&(m.sl.k!==k||m.sl.site!==q.site)){const o=SLSITES[m.sl.site].teams[m.sl.k];if(o.who===id)slHome(SLSITES[m.sl.site],o);m.sl=null;}
    const tm=tms[k];if(tm.who&&tm.who!==id&&tm.who!=='me'){continue;}
    let L=m.sl;if(!L){L=m.sl={site:q.site,k,x:q.x,z:q.z,yaw:q.yaw,v:0,y:slHeight(S,q.x,q.z),st:0,tl:q.tl,roll:0,pitch:0,cr:0,kp:0,kick:0,brk:0,tum:0,s:undefined,lat:0,stam:1,quick:true};}
    tm.who=id;tm.st=L;const age=clamp(now-m.s.at,0,.6),e=1-Math.exp(-dt*10),fx=-Math.sin(q.yaw)*q.v,fz=-Math.cos(q.yaw)*q.v,tx=q.x+fx*(age+.04),tz=q.z+fz*(age+.04);if(Math.hypot(tx-L.x,tz-L.z)>20){L.x=tx;L.z=tz;L.s=undefined;}L.x+=fx*dt;L.z+=fz*dt;L.x+=(tx-L.x)*e;L.z+=(tz-L.z)*e;L.yaw=turn_(L.yaw,q.yaw,e);for(const f of['v','st','tl','roll','cr'])L[f]+=(q[f]-L[f])*e;L.stam=q.stam;L.fav=q.fav;L.hook=!!(q.fl&1);L.brk=lerp(L.brk,q.fl&2?.8:0,e);L.kick=lerp(L.kick,q.fl&4?1:0,e);L.kp+=dt*5.4;L.ts=q.fl&16?1:-1;L.surge=q.fl&32?1:0;L.ears=L.surge;L.done=q.fl&64?1:0;L.go=!(q.fl&128);L.tum=q.fl&8?Math.max(.05,(L.tum||2.5)-dt):0;
    const a=sledAt(S.T,L.x,L.z,L.s);if(a){L.s=a.s;L.lat=a.lat;}else if(L.s===undefined)L.s=0;const h=slHeight(S,L.x,L.z);L.y=lerp(L.y,h,Math.min(1,dt*16));const nx=-Math.sin(L.yaw)*.85,nz=-Math.cos(L.yaw)*.85;L.pitch=lerp(L.pitch,Math.atan2(slHeight(S,L.x+nx,L.z+nz)-slHeight(S,L.x-nx,L.z-nz),1.7),e);
    L.pas=SLD.mode===2&&SLD.pas===id||slMates().some(o=>o!==m&&o.s.sd.mode===2&&o.s.sd.pt0===m.s.t0)?1:0;
    if(!tm.V)tm.V=slVehicle(S);slPlaceV(S,tm.V,L,dt);
    if(q.mode===1){slDriver(c,{st:L.st,cr:L.cr*.8,kick:L.kick,kp:L.kp,brk:L.brk,v:L.v,wave:m.wv>0},S.veh);slSeat(c,tm.V,L);m.fx=L.x;m.fz=L.z;m.fy=L.y;m.fyaw=L.yaw;}else slOff(c);}
  /* and anybody being driven, by you or by somebody else */
  for(const[id,m]of COOP.mates){const q=m.s.sd;if(!q||q.mode!==2||!awake(m.s))continue;const mine=SLD.mode===1&&q.pt0===COOP.t0,o=mine?SLD:[...COOP.mates.values()].find(a=>a!==m&&a.s.t0===q.pt0&&a.sl),st=mine?SLD:o&&o.sl;if(!st)continue;const S=mine?SLD.S:SLSITES[st.site],V=S.teams[mine?SLD.tm:st.k].V;if(!V)continue;m.slp=1;if(m.walk.slf)slOff(m.walk);slRider(m.walk,st.v);slSeat(m.walk,V,st);m.fx=st.x;m.fz=st.z;m.fy=st.y;m.fyaw=st.yaw;}
  if(SLD.mode===1)SLD.pas=[...COOP.mates.values()].some(m=>m.s.sd&&m.s.sd.mode===2&&m.s.sd.pt0===COOP.t0&&awake(m.s))?1:0;}
/* a body goes wherever the sled goes, tilt and all */
function slSeat(c,V){V.tilt.updateMatrixWorld(true);V.tilt.matrixWorld.decompose(c.g.position,c.g.quaternion,_slS);}

/* ================= standing about: what E would do ================= */
function slSpotE(){if(!P.foot||P.inside||AB.foot>=0||HO.me>=0)return'';if(SLD.held){if(SLD.mode===2){const m=COOP.mates.get(SLD.pas);return m&&m.sl&&m.sl.v<1?'out':'';}const r=SLD.run;if(r&&r.stage==='set')return r.t0?'':'quit';if(SLD.v>.15||SLD.tum||r&&r.stage==='go')return'';const T=SLD.S.T,d=Math.min(SLD.s,T.len-SLD.s);return d<46?'home':'down';}
  for(const S of SLSITES){const b=S.T.bb;if(FT.x<b[0]-80||FT.x>b[1]+80||FT.z<b[2]-80||FT.z>b[3]+80)continue;
    for(const[id,m]of COOP.mates)if(m.sl&&m.s.sd&&m.s.sd.mode===1&&SLSITES[m.sl.site]===S&&S.veh==='sled'&&m.sl.v<1.2&&Math.hypot(m.sl.x-FT.x,m.sl.z-FT.z)<2.3&&!m.sl.pas){SLD.near=id;return'ride';}
    if(SLD.mode===3&&SLD.S===S){if(Math.hypot(SLD.x-FT.x,SLD.z-FT.z)<2.0)return'back';}
    const[x,z]=slYardL(S,FT.x,FT.z);if(x<-22||x>26||z<-14||z>12)continue;SLD.near=S;const[a,c]=SLYARD.rail,[e,f]=SLYARD.board,[g,h]=SLYARD.park;
    if(SLD.mode!==3&&(Math.abs(x-a)<2.1&&Math.abs(z-c+.9)<1.6||Math.abs(x-e)<1.6&&Math.abs(z-f+1.1)<1.4||Math.hypot(x-g,z-h)<2.1))return'menu';
    if(typeof askName==='function')for(let i=0;i<S.dogs.length;i++)if(Math.abs(x-slKx(i))<.75&&z>SLYARD.kz-2.5&&z<SLYARD.kz-.8){SLD.nd=S.dogs[i];return'name';}}
  return'';}
function sledPrompt(pr,live){if(!live||!P.foot||P.inside)return pr;const s=slSpotE();if(SLD.held){const S=SLD.S,r=SLD.run;if(SLD.mode===2)return s==='out'?'E: Climb out':'';if(r&&r.stage==='set')return r.t0?'':r.kind==='d'?'E: Stop waiting':(slTeams(S)[SLD.tm].here<6?'They\'re coming':'');if(!SLD.going&&!SLD.tum&&SLD.v<.1){const h=slTeams(S)[SLD.tm].here<6;return(h?'They\'re coming  \u00b7  ':'W: '+(SLD.got?'Off again':'Call them on')+'  \u00b7  ')+(s==='home'?'E: '+(S.words.done||'Unhitch the team'):'E: Step off');}return'';}
  if(s==='name')return/E: /.test(pr)?pr:(pr.startsWith('B:')?pr.split('  \u00b7  ')[0]+'  \u00b7  ':'')+'E: Rename '+sledDogName(SLD.nd);
  const q={menu:()=>'E: '+SLD.near.words.fetch,back:()=>'E: Back '+SLD.S.words.on,ride:()=>'E: Ride in '+(COOP.mates.get(SLD.near)||{}).name+'\'s sled'}[s];return q&&!(s==='menu'&&PET.show)?q():pr;}
/* called first by interact(): true if E was for us */
function sledUse(){if(!P.foot||P.inside)return false;const s=slSpotE();if(SLD.held){if(s==='home')slDown(true);else if(s==='down')slDown(false);else if(s==='quit'){slDown(true);}else if(s==='out'){const m=COOP.mates.get(SLD.pas),c=Math.cos(SLD.yaw),n=Math.sin(SLD.yaw);slAway();FT.x+=c*1.0;FT.z-=n*1.0;FT.y=undefined;}return true;}
  if(PET.show&&s!=='back'&&s!=='ride')return false;
  if(s==='menu'){slMenu(SLD.near);return true;}if(s==='name'&&$('prompt').textContent.includes('Rename')){slRename(SLD.nd);return true;}
  if(s==='back'){Object.assign(SLD,{on:true,held:true,mode:1,v:0,vx:0,vz:0,going:false,hook:true,look:0,lookP:0});FT.x=SLD.fx=SLD.x;FT.z=SLD.fz=SLD.z;FT.yaw=SLD.sy=SLD.yaw;FT.pitch=SLD.sp=0;return true;}
  if(s==='ride'){const m=COOP.mates.get(SLD.near);if(!m||!m.sl)return false;if(P.job&&P.job.at==='hand'){toast('Put the parcel down first');return true;}if(SLD.mode===3)slAway();if(SK.on)skiOff(true);Object.assign(SLD,{on:false,held:true,mode:2,S:SLSITES[m.sl.site],pas:SLD.near,pt0:m.s.t0,look:0,lookP:0,run:null,lost:0,x:m.sl.x,z:m.sl.z,y:m.sl.y,fx:FT.x,fz:FT.z,sy:FT.yaw,sp:FT.pitch});sfx('step-grass',.6);toast('Tucked in','There\'s a blanket. Hold on to your hat');return true;}
  return false;}
/* the symbols on the phone's map: called by placeList() */
function sledPlaces(add,way){for(const S of SLSITES){const[x,z]=slYardW(S,4,0),w=S.way||[x,z,S.K.y];add('sled',S.name,x,z,{name:S.name,type:'sled',x:w[0],z:w[1],y:w[2]});}}

/* ================= the little screen, and the noises ================= */
{const st=document.createElement('style');st.textContent='#sledHud{right:16px;top:16px;width:180px;height:180px;border-radius:22px;border:5px solid #23202f;background:#0c0a1d;display:none}body.sledding #sledHud{display:block}body.sledding #gpsHud{display:none!important}';document.head.appendChild(st);const c=document.createElement('canvas');c.id='sledHud';c.className='hud';c.width=c.height=256;document.body.appendChild(c);SLD.hud=c;}
function slHud(dt){const show=SLD.held&&SLD.mode===1&&!phoneOpen&&started&&W.gps!==false;if(document.body.classList.contains('sledding')!==show)document.body.classList.toggle('sledding',show);if(!show||(SLD.hudT=(SLD.hudT||0)-dt)>0)return;SLD.hudT=.09;const g=SLD.hud.getContext('2d'),r=SLD.run,S=SLD.S,F=(s,y,c,z)=>{g.fillStyle=c;g.font='italic 900 '+z+'px Rubik, sans-serif';g.fillText(s,128,y);},kmh=Math.round(SLD.v*3.6);g.fillStyle='#0c0a1d';g.fillRect(0,0,256,256);g.textAlign='center';
  /* how the team are: a bar of six paws, fewer as they tire */
  const bar=y=>{for(let k=0;k<6;k++){const on=SLD.stam>k/6-.001+(k?.02:0),x=48+k*32;g.fillStyle=on?SLD.stam<.3?'#ff8a7a':'#7cf2a0':'#2c2942';g.beginPath();g.ellipse(x,y+4,7,6,0,0,7);g.fill();for(const[a,b]of[[-7,-4],[-2.5,-8],[2.5,-8],[7,-4]]){g.beginPath();g.arc(x+a,y+b,2.7,0,7);g.fill();}}};
  if(!r){F(S.words.hud||'MUSHING',42,'#5fe3ff',26);F(kmh,130,'#fff',84);F('km/h',158,'#c9c6ff',22);bar(192);F(SLD.stam>.75?'Raring to go':SLD.stam>.4?'Going well':SLD.stam>.15?'Puffing a bit':'Ready for a rest',236,'#ffb347',21);return;}
  const N=r.kind==='t'?'TIMED RUN':'RACE';if(r.stage==='set'){F(N,46,'#5fe3ff',26);if(r.t0){const l=Math.ceil(r.t0-TT());F(l>3?'READY':Math.max(1,l),l>3?148:170,'#ffb347',l>3?52:120);}else{F(r.kind==='d'?'Waiting for':'Hitching up',124,'#fff',30);if(r.kind==='d')F(r.mate||'your mate',162,'#ffb347',30);}return;}
  F(r.stage==='done'?r.result||'HOME':N,42,r.medal==='Gold'?'#ffd84a':r.medal==='Silver'?'#dfe6ee':r.medal==='Bronze'?'#e0935a':'#5fe3ff',r.stage==='done'?30:26);F(slTime(r.fin||r.t),100,'#fff',50);
  if(r.kind==='t')r.ft>0&&r.stage==='go'?F(r.flash,146,r.good?'#7cf2a0':'#ff8a7a',36):F(Math.max(0,Math.round((S.T.len-SLD.prog)/10)*10)+' m TO GO',144,'#ffb347',25);else{const m=slRival(),d=m&&m.s.sd.d;if(d){const f=Math.round(SLD.prog-(d.fin?S.T.len:d.s));F(d.fin&&!r.fin?m.name+' is home':f>=0?f+' m AHEAD':-f+' m BEHIND',146,f>=0?'#7cf2a0':'#ff8a7a',d.fin?22:29);}}bar(182);F(SLBEST.t[S.k]?'BEST '+slTime(SLBEST.t[S.k]):kmh+' km/h',234,'#c9c6ff',22);}
function slSound(live){if(!audio||!audio.L)return;const t=audio.ac.currentTime,on=live&&!W.mute&&SLD.held;if(!SLD.held){if(SLD.snd)for(const k in SLD.snd)SLD.snd[k].g.gain.setTargetAtTime(0,t,.15);return;}const S=SLD.S,rig=S.veh==='rig',key=rig?'r':'s';
  if(!SLD.snd||SLD.sk!==key){if(SLD.snd)for(const k in SLD.snd)try{SLD.snd[k].src.stop();}catch(_){}SLD.sk=key;const nz=(a,b,c)=>skNoise(a,b,c);SLD.snd={run:ambLoop(rig?'rig-wheels-loop':'sled-glide-loop')||(rig?null:ambLoop('ski-glide-loop'))||nz('bandpass',rig?240:560,.5),brk:(rig?null:ambLoop('ski-carve-loop'))||nz('bandpass',rig?900:1900,.7),paw:ambLoop('sled-paws-loop')||nz('lowpass',300,.8),wind:ambLoop('wind-loop')||nz('lowpass',500,.4)};}
  const st=SLD.mode===2?(COOP.mates.get(SLD.pas)||{}).sl||SLD:SLD,v=st.v,set=(k,g,r)=>{const l=SLD.snd[k];l.g.gain.setTargetAtTime(on?g:0,t,.09);if(r&&!l.syn)l.src.playbackRate.setTargetAtTime(r,t,.1);},pw=SLD.snd.paw.syn?.35+.65*Math.max(0,Math.sin(FX.time.value*24)):1;
  set('run',.17*clamp(v/9,0,1),.75+v/28);set('brk',clamp(.40*(st.brk||0)*Math.min(1,v/4)+(SLD.off||0)*.05,0,.45),.8);set('paw',.16*clamp(v/7,0,1)*pw,.7+v/20);set('wind',.42*Math.pow(clamp(v/15,0,1),1.5));}

/* ================= every frame, from main.js, straight after the skis ================= */
const _slC=new THREE.Vector3();
function sledSiteTick(S,dt,live,cx,cz){const d=Math.hypot(cx-S.cx,cz-S.cz)-S.R,K=Math.hypot(cx-S.K.x,cz-S.K.z),near=d<420;if(S.G.visible!==K<1500)S.G.visible=K<1500;if(S.F.visible!==d<900)S.F.visible=d<900;const n=FX.night.value,gl=n>.04&&d<3600;if(S.glow.visible!==gl)S.glow.visible=gl;if(gl)skGlowMat.uniforms.px.value=renderer.domElement.height*.5;
  if(!near){if(S.teams&&S.awake){S.awake=false;for(const t of S.teams){for(const q of t.dogs)q.g.visible=false;if(t.lines)t.lines.visible=false;if(t.V)t.V.g.visible=false;}}return;}S.awake=true;slLampM.color.setRGB(1,.84,.60).multiplyScalar(.55+.65*n);
  const ts=slTeams(S),nv=typeof PETNAME!=='undefined'?PETNAME.v||0:0;if(S.nv!==nv){S.nv=nv;for(const t of S.names){const c=t.image,g=c.getContext('2d'),i=S.names.indexOf(t);g.fillStyle=S.k==='nv'?'#8a2a3a':'#2f4a3a';g.fillRect(0,0,c.width,c.height);let q=c.height*.66;const s=sledDogName(S.dogs[i]);do{g.font='italic 900 '+q+'px Rubik, sans-serif';q-=2;}while(g.measureText(s).width>c.width*.9&&q>10);g.fillStyle='#f3e7c8';g.textAlign='center';g.textBaseline='middle';g.fillText(s,c.width/2,c.height*.54);t.needsUpdate=true;}}
  if(S.howl){S.howl.t+=dt;if(S.howl.t>10)S.howl=null;}else if(live&&K<160){const k=Math.floor(TT()/311);if(S.hk===undefined)S.hk=k;if(k!==S.hk){S.hk=k;if(!ts[0].who)slHowl(S);}}
  /* the sled waits by the rail when it isn't out */
  const t0=ts[0];if(!t0.V)t0.V=slVehicle(S);if(!t0.who){const V=t0.V,[x,z]=slYardW(S,...SLYARD.park);V.g.visible=K<900;V.g.position.set(x,surfaceH(x,z)+.05,z);V.g.rotation.set(0,S.K.yaw-Math.PI/2+.12,0);V.tilt.rotation.z=0;}
  for(const h of S.rack)h.visible=!t0.who;
  const me=[bodyX(),bodyZ()];for(const m of COOP.mates.values())if(m.s.foot&&!m.sl&&Math.hypot(m.fx-S.K.x,m.fz-S.K.z)<Math.hypot(me[0]-S.K.x,me[1]-S.K.z)){me[0]=m.fx;me[1]=m.fz;}
  S.fr=(S.fr||0)+1;for(const t of ts){if(!t.who&&t.guest)continue;const st=t.st;if(t.who)slHaul(S,t,st,dt);
    for(const q of t.dogs){if(!t.who&&K<420)slIdle(S,t,q,dt,me);const e=Math.hypot(q.x-cx,q.z-cz);if(!q.m&&e<240){if(S.fr<slBuilt.t)continue;slBuilt.t=S.fr+(slBuilt.b===q.o.breed?4:14);slBuilt.b=q.o.breed;}
      if(!q.show(e))continue;q.acc=(q.acc||0)+dt;if(e<7||e<60&&(S.fr+q.i)%2===0||(S.fr+q.i)%4===0){q.tick(q.acc);q.acc=0;}
      /* breath, and snow off their feet */
      if(live&&e<26&&(S.cold||W.hour<8.5||W.hour>20.5)&&(q.puff-=dt)<0){q.puff=q.pn>.3?.42:1.5+q.i*.13;q.nose(_slV);const f=q.vs*.75;skPuff(_slV.x,_slV.y,_slV.z,-Math.sin(q.yaw)*(f+.35)+(Math.random()-.5)*.1,.22,-Math.cos(q.yaw)*(f+.35)+(Math.random()-.5)*.1,.045,.55);}
      if(live&&q.vs>3.5&&e<40&&Math.random()<dt*q.vs*.9)slDust(S,q.x+(Math.random()-.5)*.25,q.y+.04,q.z+(Math.random()-.5)*.25,Math.sin(q.yaw)*1.2+(Math.random()-.5),.5+Math.random()*1.2,Math.cos(q.yaw)*1.2+(Math.random()-.5),.05+Math.random()*.07,.35+Math.random()*.3);}
    if(t.who&&t.V&&st){if(Math.hypot(st.x-cx,st.z-cz)<140)slRopes(S,t,st);else if(t.lines)t.lines.visible=false;
      if(live&&st.v>1.2&&Math.hypot(st.x-cx,st.z-cz)<60){const c=Math.cos(st.yaw),s=Math.sin(st.yaw),k=(st.brk||0)*2.2+Math.min(1.4,Math.abs(st.st)*v3(st.v))+.18;let m=k*st.v*2.4*dt;m=Math.floor(m)+(Math.random()<m%1?1:0);for(let i=0;i<m;i++){const sd=st.brk>.3?(Math.random()-.5)*.36:(Math.random()<.5?-1:1)*.245;slDust(S,st.x+c*sd+s*1.1,st.y+.04,st.z-s*sd+c*1.1,-s*st.v*.30+(Math.random()-.5)*1.3,.5+Math.random()*(1+(st.brk||0)*1.6),-c*st.v*.30+(Math.random()-.5)*1.3,.06+Math.random()*.12,.4+Math.random()*.5);}}}}}
const v3=v=>smooth(4,10,v);
function updateSled(dt,live){const c=camera.getWorldPosition(_slC),cx=c.x,cz=c.z;
  /* you've been put somewhere else, got on the bike or gone indoors: everybody goes home */
  if(SLD.held){if(!P.foot||P.inside||SK.held||CINE.sit||Math.hypot(FT.x-SLD.fx,FT.z-SLD.fz)>2.5)slAway();}else if(SLD.mode===3&&(!P.foot||P.inside||SK.held||CINE.sit||Math.hypot(FT.x-SLD.x,FT.z-SLD.z)>140)){const S=SLD.S;slAway();note(S.app,'The team got bored waiting and have taken themselves home');}
  if(!SLD.mode&&!COOP.mates.size){let any=false;for(const S of SLSITES)if(S.awake||Math.abs(cx-S.cx)<4600&&Math.abs(cz-S.cz)<4600){any=true;break;}if(!any){if(SLD.snd)slSound(live);if(document.body.classList.contains('sledding'))document.body.classList.remove('sledding');return;}}
  slOthers(dt,live);
  if(SLD.held&&MYSELF&&P.foot){const dy=FT.yaw-SLD.sy,dp=FT.pitch-SLD.sp;if(dy||dp){SLD.look=clamp(SLD.look+dy,-1.72,1.72);SLD.lookP=clamp(SLD.lookP+dp,-.8,.8);SLD.lookT=1;}if(!W.lookLock&&(SLD.lookT-=dt)<0&&SLD.mode===1&&SLD.v>1){const f=Math.exp(-dt*3);SLD.look*=f;SLD.lookP*=f;}
    const w=MYSELF.walk,S=SLD.S,G=[w.torso,w.pelvis,...w.ua,...w.fa,...w.th];w.sit=w.lie=0;let V=null,st=SLD;
    if(SLD.mode===1){if(live&&dt>0){const n=Math.max(1,Math.ceil(dt/.018));for(let i=0;i<n&&SLD.held;i++)slStep(dt/n,live);}if(SLD.held){const t=slTeams(S)[SLD.tm];V=t.V||(t.V=slVehicle(S));slPlaceV(S,V,SLD,dt);slHareTick(dt);if(homeOurs&&S.k==='nv'&&homeMine(homeOf('abendrot')))P.warm=Math.min(100,P.warm+dt*.8);}}
    else{const m=COOP.mates.get(SLD.pas);if(!m||!m.sl||!m.s.sd||m.s.sd.mode!==1){if((SLD.lost=(SLD.lost||0)+dt)>1.5){slAway();}}else{SLD.lost=0;st=m.sl;V=SLSITES[st.site].teams[st.k].V;Object.assign(SLD,{x:st.x,z:st.z,y:st.y,yaw:st.yaw,v:st.v,roll:st.roll});P.warm=Math.min(100,P.warm+dt*.5);}}
    if(SLD.held&&V){const T=st.tum>0?Math.sin(Math.PI*clamp((2.5-st.tum)/2.5*1.02,0,1)):0,pas=SLD.mode===2;if(pas)slRider(w,st.v);else slDriver(w,{st:SLD.st,cr:clamp(SLD.v/11,0,1)*.8,kick:SLD.kick,kp:SLD.kp,brk:SLD.brk,v:SLD.v,wave:COOP.waveT>0},S.veh);if(pas&&w.slf)for(const f of w.slf.fi)f.visible=false;slSeat(w,V);for(const m of G)m.visible=!(T>.15);
      w.g.updateMatrix();_sv1.set(0,.615,pas?-.05:-.04).applyMatrix4(w.torso.matrix).applyMatrix4(w.g.matrix);if(T>0)_sv1.y=Math.max(_sv1.y,st.y+.35);const vb=VIEWK.k*Math.min(1,st.v/10)*.010;rig.position.copy(_sv1);rig.position.y+=Math.sin(FX.time.value*29)*vb*.5+Math.sin(FX.time.value*43)*vb*.5+VIEWK.k*P.shake*Math.sin(performance.now()*.09)*.05;
      rig.rotation.y=st.yaw;leanG.rotation.x=(st.pitch||0)*.8;leanG.rotation.z=(st.roll||0)*.55-(pas?0:SLD.st*.045)+(st.ts||1)*-1.05*T;head.rotation.set(clamp((pas?-.05:-.25)+SLD.lookP,-1.35,1.1),SLD.look,0);camera.fov+=clamp((st.v-6)/8,0,1)*9;camera.updateProjectionMatrix();
      FT.x=SLD.x;FT.z=SLD.z;FT.y=SLD.y;FT.yaw=SLD.sy=SLD.yaw;FT.pitch=SLD.sp=0;FT.hop=0;SLD.fx=FT.x;SLD.fz=FT.z;if(SLD.mode===1){SLBEST.v[S.k]=Math.max(SLBEST.v[S.k]||0,SLD.v*3.6);}
      /* a lamp on your forehead after dark */
      const n=FX.night.value;if(n>.05&&!pas){hl.intensity=.34*n;hl.distance=70;hl.angle=.42;hl.position.set(0,.12,0);hlT.position.set(0,-2.6,-14);SK.lamp=true;hl.updateWorldMatrix(true,false);hlT.updateWorldMatrix(true,false);hl.getWorldPosition(FX.hlP.value);hlT.getWorldPosition(FX.hlD.value).sub(FX.hlP.value).normalize();FX.hlI.value=.42*n;if(SKSP.live>0)SKSP.m.material.uniforms.col.value.setRGB(lerp(.86,.62,n),lerp(.89,.60,n),lerp(.95,.60,n));}}}
  else if(SLD.mode===3){const t=SLD.S.teams[SLD.tm];slPlaceV(SLD.S,t.V,SLD,dt);}
  for(const S of SLSITES)sledSiteTick(S,dt,live,cx,cz);
  slSound(live);slHud(Math.max(dt,.016));}
