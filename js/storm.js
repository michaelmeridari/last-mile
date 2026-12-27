/* ---------- thunderstorms ----------
   Now and then, instead of plain rain. W.rainT is exactly STORMR while one's about, so a mate gets it with the rest of the weather and nothing
   new is sent. Lightning goes by the shared clock and a coarse square of the map, so two riders near each other see the same bolt in the same
   place. Thunder comes along behind it at the speed of sound, and is made here: there are no recordings.
   Never in Norvale, where it snows. Flashes are few and soft on purpose, and softer still for anybody who's asked for less motion.
     STORM      k how much of a storm it is (0 to 1), fl the flash just now, bolts, thunder on its way
     stormTick  every frame, straight after applyTime (js/main.js) */
const STORMR=.99,STORM={k:0,fl:0,slot:null,last:-9,B:[],T:[],buf:[],gust:0,calm:matchMedia('(prefers-reduced-motion: reduce)').matches};
/* weather that's only where you are: right out at sea (js/dmyacht.js), k 0 to 1 */
const SEAK={k:0};
const stormy=()=>Math.abs(W.rainT-STORMR)<.004;
const stormMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});
const stormH=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
/* one bolt: a crooked line down from the cloud with a few that give up half way, drawn as ribbons turned to face you */
function stormBolt(x,z,seed){const c=camera.matrixWorld.elements,dx=x-c[12],dz=z-c[14],D=Math.hypot(dx,dz)||1,rx=-dz/D,rz=dx/D,g=groundH(x,z),top=g+Math.max(900,D*.62),r=mulberry(seed*7+11),P=[],C=[],I=[],H=top-g;
  const rib=(L,w,s)=>{for(const[k,b]of[[1,1],[5,.10]]){let p=null;for(const q of L){const W_=w*k*(1-.35*q[3]),n=P.length/3;P.push(q[0]-rx*W_,q[1],q[2]-rz*W_,q[0]+rx*W_,q[1],q[2]+rz*W_);const v=b*s*(1-.2*q[3])*smooth(top,top-H*.42,q[1]);for(let i=0;i<2;i++)C.push(v*.86,v*.90,v);if(p!==null)I.push(p,p+1,n,n,p+1,n+1);p=n;}}};
  const run=(u,y,n,step,lean,s,w)=>{const L=[];for(let i=0;i<=n;i++){L.push([x+rx*u,Math.max(g+20,y),z+rz*u,i/n]);if(i<n){u+=(r()-.5)*step*1.5+lean*step;y-=step*(.7+.6*r());}}rib(L,w,s);return L;};
  const n=36,L=[];let u=(r()-.5)*H*.35;const u0=u;for(let i=0;i<=n;i++){const t=i/n;L.push([x+rx*u,Math.max(g,top-H*t),z+rz*u,t]);u=lerp(u0,0,(i+1)/n)+(r()-.5)*H*.044*(1-t*.4);}
  const w=D*.0016;rib(L,w,1);for(let k=0;k<5;k++){const q=L[12+Math.floor(r()*16)],uu=(q[0]-x)*rx+(q[2]-z)*rz;run(uu,q[1],5+Math.floor(r()*6),H*.021,(r()<.5?-1:1)*(.5+r()*.6),.42,w*.5);}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(I);const m=new THREE.Mesh(G,stormMat.clone());m.frustumCulled=false;m.renderOrder=4;scene.add(m);return m;}
/* seven seconds of rumble, worked out once: deep brown noise in a handful of rolls, with a crack at the front for the near ones */
function stormRoll(ac,seed,crack){const R=22050,N=Math.floor(R*7),b=ac.createBuffer(1,N,R),d=b.getChannelData(0),r=mulberry(seed),E=[];for(let i=0;i<7;i++)E.push([i?.15+r()*3.6:.02,.25+r()*.9,(i?.45+r()*.5:1)*(1-i*.06)]);let a=0,q=0,mx=0;
  for(let i=0;i<N;i++){const t=i/R,n=r()*2-1;a=a*.971+n*.18;q=q*.55+n*.45;let e=0;if(!(i&15)){for(const[s,l,v]of E)if(t>s)e+=v*Math.min(1,(t-s)*18)*Math.exp(-(t-s)/l);stormRoll.e=e*Math.min(1,(7-t)/1.4);}e=stormRoll.e;const v=a*e+(crack&&t<.5?q*1.6*Math.exp(-t*9)*(r()<.7?1:.2):0);d[i]=v;if(v>mx)mx=v;else if(-v>mx)mx=-v;}
  for(let i=0;i<N;i++)d[i]*=.9/mx;return b;}
function stormSound(D,pan){if(!audio||W.mute||!STORM.buf.length)return;const ac=audio.ac,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),far=clamp((D-300)/4700,0,1),L=STORM.buf.filter(b=>b[1]===(D<1500));s.buffer=(L.length?L:STORM.buf)[Math.floor(Math.random()*(L.length||STORM.buf.length))][0];s.playbackRate.value=lerp(1.02,.72,far)*(.94+Math.random()*.12);
  f.type='lowpass';f.frequency.value=(P.inside?.3:1)*lerp(5200,240,Math.pow(far,.45));g.gain.value=lerp(1.0,.26,Math.sqrt(far))*(P.inside?.45:1)*(P.foot?1:.85);s.connect(f);f.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(pan*.6,-.6,.6);g.connect(p);p.connect(audio.master);}else g.connect(audio.master);s.start();}
function stormTick(dt,live){const S=STORM,x=bodyX(),z=bodyZ(),nv=landOf(x,z)==='norvale',want=Math.max(stormy()&&!nv?smooth(.5,.92,W.rain):0,SEAK.k);S.k+=clamp(want-S.k,-dt*(want<.05&&!stormy()?.25:.045),dt*(SEAK.k>.05?.4:.07));
  const under=P.road&&P.road.on&&P.road.r.tunnel&&!P.foot?0:1;
  if(S.k<=.002&&!S.B.length&&!S.T.length){S.k=0;S.fl=0;skyU.zap.value.w=0;S.gust=0;return;}
  const now=FX.time.value;S.gust=S.k*(.55+.45*Math.sin(now*.41)*Math.sin(now*.173+2)+.25*Math.sin(now*1.3)*Math.sin(now*.29));
  /* the light goes first */
  const dk=S.k*(1-FX.night.value*.6);hemi.intensity*=1-.22*dk;sun.intensity*=1-.55*dk;for(const c of[skyU.top.value,skyU.hor.value]){c.multiplyScalar(1-.30*dk);}scene.fog.color.copy(skyU.hor.value);
  if(audio&&S.buf.length<3&&dt>0&&(S.wait=(S.wait||0)+dt)>.6){S.wait=0;const i=S.buf.length;S.buf.push([stormRoll(audio.ac,41+i*17,i===0),i===0]);}
  /* is there one now? A slot is nine seconds of the shared clock */
  if(live&&dt>0){const T=(W.day%200*24+W.hour)/.025,i=Math.floor(T/9),h=n=>stormH(i%9973,n);if(S.slot!==i&&T/9-i>h(1)*.7){const first=S.slot===null;S.slot=i;if(!first&&h(2)<.20+.55*S.k&&S.k>.12&&now-S.last>2.5){S.last=now;
      /* mostly a way off; close ones are rare, and never on top of anybody */const a=h(3)*6.2832,D0=600+4200*Math.pow(h(4),.7),X=Math.round(x/2500)*2500+Math.cos(a)*D0,Z=Math.round(z/2500)*2500+Math.sin(a)*D0;let dx=X-x,dz=Z-z,D=Math.hypot(dx,dz)||1;const k=D<350?350/D:1;dx*=k;dz*=k;D*=k;
      const bolt=h(5)<.62;S.B.push({t:0,m:bolt?stormBolt(x+dx,z+dz,i%9973):null,D,dx:dx/D,dz:dz/D,s:bolt?lerp(1,.45,clamp((D-400)/4500,0,1)):.42,two:h(6)<.5});
      const e=camera.matrixWorld.elements;S.T.push({t:D/340,D,pan:(dx*e[0]+dz*e[2])/D});}}}
  let f=0,best=null;for(let i=S.B.length-1;i>=0;i--){const b=S.B[i];b.t+=dt||0;const pulse=t=>t<0?0:Math.min(1,t/.045)*Math.exp(-Math.max(0,t-.045)/.13),v=(S.calm?.45*Math.exp(-Math.pow((b.t-.35)/.22,2)):pulse(b.t)+(b.two?.75*pulse(b.t-.42):0))*b.s;
    if(b.m){b.m.material.opacity=Math.min(1,S.calm?v*2:v*1.5+(b.t<.5?.18:0));b.m.visible=b.t<.95;}if(v>f){f=v;best=b;}if(b.t>1.5){if(b.m){scene.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();}S.B.splice(i,1);}}
  S.fl=f;if(best)skyU.zap.value.set(best.dx*.94,.34,best.dz*.94,f);else skyU.zap.value.w=0;
  if(f>.01){const q=f*under*(P.inside?.35:1);hemi.intensity+=q*1.5;scene.fog.color.lerp(_stC.setRGB(.62,.68,.86),q*.34);}
  for(let i=S.T.length-1;i>=0;i--){const t=S.T[i];t.t-=dt||0;if(t.t<=0){S.T.splice(i,1);stormSound(t.D,t.pan);if(t.D<520&&live&&!P.inside)P.shake=Math.max(P.shake||0,.18);}}
  if(live&&S.k>.45&&!told('storm'))tell('dispatch',['That was thunder! Count from the flash: three seconds is a kilometre.','If it gets close, find a roof. A real one, not a tree. The parcel can wait, and so can whoever ordered it.']);}
const _stC=new THREE.Color();
