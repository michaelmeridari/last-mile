/* ================= baths and showers =================
   Every bath can be run, got into and let out; every shower turned on and stood under. What's on is one number that both riders
   share, like the doors and the curtains; how full a bath is follows from that. Placed by HF.bath and HF.shower in homes.js. */
const WASH=[],WSH={n:0,mask:0,at:0,snd:{}},washOn=w=>w.nh==='dm'?dmSwOn(2,w):w.nh?!!(NVIN.m[2]>>w.i&1):hBit(WSH.mask,w.i);
const tubMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uN:{value:0}},vertexShader:'varying vec2 vU;varying vec3 vE;void main(){vU=position.xz;vec4 e=modelViewMatrix*vec4(position,1.);vE=e.xyz;gl_Position=projectionMatrix*e;}',
  fragmentShader:`varying vec2 vU;varying vec3 vE;uniform float uT,uN;float h(vec2 p){return sin(p.x*17.+uT*1.7+sin(p.y*9.+uT))*.5+sin(p.y*21.-uT*1.3+sin(p.x*13.-uT*.8))*.5;}
  void main(){float e=.02,a=h(vU),dx=h(vU+vec2(e,0.))-a,dz=h(vU+vec2(0.,e))-a;vec3 n=normalize(vec3(-dx*.55,1.,-dz*.55));n=normalize((viewMatrix*vec4(n,0.)).xyz);vec3 v=normalize(-vE);float f=pow(1.-clamp(dot(n,v),0.,1.),3.);
    float c=pow(clamp(.5+.5*sin(a*3.2+vU.x*8.),0.,1.),6.);vec3 col=mix(vec3(.30,.60,.64),vec3(.80,.93,.95),f*.8+c*.22);float s=pow(clamp(dot(reflect(-v,n),normalize((viewMatrix*vec4(.3,1.,.2,0.)).xyz)),0.,1.),40.);col+=s*.7;gl_FragColor=vec4(col*mix(1.,.72,uN),.50+.35*f+s*.3);}`});
tubMat.uniforms.uT=FX.time;tubMat.uniforms.uN=FX.night;
/* falling water: a bundle of streaks that all come from one spot. aS: start x, z, phase, speed */
const fallMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:FX.time},vertexShader:'attribute vec4 aS;attribute float aE;uniform float uT;varying float vA;void main(){float q=fract(aS.z+uT*aS.w)+aE*.10,y=-position.y*q;float w=min(1.,q)*position.x;vec3 p=vec3(aS.x*(1.+w),y,aS.y*(1.+w));vA=(1.-aE)*step(q,1.02);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying float vA;void main(){gl_FragColor=vec4(.86,.94,.97,.55*vA);}'});
function fallGeo(n,r,drop,spread){const g=new THREE.BufferGeometry(),p=[],s=[],e=[],q=mulberry(n);for(let i=0;i<n;i++){const a=q()*6.28,d=Math.sqrt(q())*r,f=q(),v=1.9+q()*.7;for(const k of[0,1]){p.push(spread,drop,0);s.push(Math.cos(a)*d,Math.sin(a)*d,f,v);e.push(k);}}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(s,4));g.setAttribute('aE',new THREE.Float32BufferAttribute(e,1));return g;}
let _steamT=null;const steamTex=()=>_steamT||(_steamT=canTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.clearRect(0,0,w,h);g.fillStyle=r;g.fillRect(0,0,w,h);}));
/* the moving parts of one bath or shower, in a group that stands where it stands */
function plumb(B,li,o){const L=B.levels[li],g=new THREE.Group(),w={i:WASH.length,...o,B,lv:li,g,full:0,used:false};g.position.set(o.x,0,o.z);g.rotation.y=o.rot;L.inner.add(g);
  const at=(x,z)=>[o.x+x*Math.cos(o.rot)+z*Math.sin(o.rot),o.z-x*Math.sin(o.rot)+z*Math.cos(o.rot)];
  if(o.k==='bath'){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-.71,0,-.29,.71,0,-.29,.71,0,.29,-.71,0,.29],3));q.setIndex([0,2,1,0,3,2]);
    w.water=new THREE.Mesh(o.tub?new THREE.CircleGeometry(o.tub,28).rotateX(-Math.PI/2):o.tin?new THREE.CircleGeometry(1,24).scale(.76,.36,1).rotateX(-Math.PI/2):q,tubMat);w.water.position.set(0,o.f,.41);w.water.renderOrder=2;g.add(w.water);
    w.fall=new THREE.LineSegments(fallGeo(46,.013,1,.25),fallMat);w.fall.position.set(.625,o.y+.20,.41);g.add(w.fall);w.tap=at(.45,.41);w.tub=at(-.30,.41);w.seat=at(-.36,.41);w.top=o.y-.05;
    /* a hot tub (js/nvhomes.js) has a seat each, side by side with the view in front of you */
    if(o.tub){w.tap=at(.95,1.2);w.tub2=true;w.tub=at(0,1.0);w.seats=[at(-.42,.02),at(.42,.02)];w.fall.position.set(.55,o.y+.12,-.20);}}
  else{w.fall=new THREE.LineSegments(fallGeo(240,.085,1.90,1.6),fallMat);w.fall.position.set(0,1.94,.30);w.fall.frustumCulled=false;g.add(w.fall);w.tap=at(0,.42);}
  w.steam=[0,1,2,3].map(k=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:steamTex(),transparent:true,depthWrite:false,opacity:0}));s.userData.k=k;g.add(s);return s;});WASH.push(w);}
/* a kitchen tap you can turn on and off. b.sinks: where they are, in the house's own metres. Only you see it running */
const SINKS=[];
function sinkAt(b,u,v,y,drop,m){const[x,z,c,s]=b.pl||[0,0,1,0];(b.sinks=b.sinks||[]).push({x:x+u*c+v*s,z:z-u*s+v*c,y,drop,m,fx:x+u*c+(v+.5)*s,fz:z-u*s+(v+.5)*c});}
function sinkUp(B,li,s){let m=s.m;if(!m){m=new THREE.LineSegments(fallGeo(34,.006,1,.15),fallMat);m.position.set(s.x,s.y,s.z);m.scale.y=s.drop;m.frustumCulled=false;B.levels[li].inner.add(m);}m.visible=false;SINKS.push({B,lv:li,m,x:s.fx,z:s.fz,on:false});}
/* what E would do, from where you're standing */
function washSee(B,see){for(const w of WASH){if(w.B!==B||w.lv!==HM.lv)continue;if(w.k==='shower'){see(B,'wash',...w.tap,1.35,{w,act:'tap'});continue;}
  if(washOn(w)&&w.full>.55)see(B,'wash',...w.tub,1.5,{w,act:'in'});see(B,'wash',...w.tap,washOn(w)&&w.full>.55?1.15:1.5,{w,act:'tap'});}}
const washPrompt=(w,a)=>w.tub2?a==='in'?'E: Get in the hot tub':washOn(w)?w.full>.97?'E: Let the hot tub out':'E: Turn it off and let it out':'E: Fill the hot tub':w.k==='shower'?washOn(w)?'E: Turn the shower off':'E: Turn the shower on':a==='in'?'E: Get in':washOn(w)?w.full>.97?'E: Let the water out':'E: Turn the tap off and let it out':'E: Run a bath';
function washUse(w,a){if(a==='in'){const L=w.B.levels[w.lv],S=(w.seats||[w.seat]).map(q=>toWorld(w.B,...q)),Q=S.find(q=>!satOn(...q));if(!Q){toast('It\'s taken',w.seats?'Both seats are':'There\'s only room for one');return;}const[x,z]=Q;if(P.job&&P.job.at==='hand'){toast('Not with a parcel in your arms');return;}
    const yaw=w.B.g.rotation.y+w.rot+(w.tub2?Math.PI:-Math.PI/2);CINE.sit={x,y:w.B.y+L.y+w.f-.075-.12,z,yaw,t:0,chair:true,lie:'bath',from:[FT.x,FT.z]};FT.x=x;FT.z=z;FT.yaw=yaw;FT.pitch=-.05;sfx('bath-splash',.7);return;}
  if(w.nh)w.nh==='dm'?dmFlip(2,w):nvFlip(2,w.i);else{WSH.n=Math.min(1e9,WSH.n+1);WSH.mask=hFlip(WSH.mask,w.i);}const[x,z]=toWorld(w.B,...w.tap);sfxAt('indicator-tick',.8,x,FT.y+1,z);}
/* filling, emptying, steaming */
function runWater(B,dt){const T=FX.time.value;for(const w of WASH){if(w.B!==B)continue;const on=washOn(w);w.full=clamp(w.full+(on?dt/16:-dt/9),0,1);let hot=0;
    if(w.k==='bath'){const y=lerp(w.f,w.top,Math.pow(w.full,.9)),v=w.full>.004;w.water.visible=v;w.water.position.y=y;w.fall.visible=on&&w.full<1;w.fall.scale.y=w.o_=Math.max(.05,w.g.position.y+w.fall.position.y-y);hot=w.full;}
    else{w.fall.visible=on;hot=on?1:0;}
    for(const s of w.steam){const k=s.userData.k,p=(T*.11+k*.25)%1,x=w.k==='bath'?(k-1.5)*.32:(k%2-.5)*.3;s.visible=hot>.3;s.position.set(x+Math.sin(T*.5+k)*.05,(w.k==='bath'?w.y:.5)+p*(w.k==='bath'?.9:1.6),w.k==='bath'?.41:.42);s.scale.setScalar(.35+p*.8);s.material.opacity=.20*hot*Math.sin(p*3.14);}
    if(HM.cur===B&&HM.lv===w.lv){const[a,b]=toWorld(B,...w.tap),d=Math.hypot(a-FT.x,b-FT.z);if(w.k==='shower'&&on&&d<.55||CINE.sit&&CINE.sit.lie==='bath'&&w.full>.4)P.warm=Math.min(100,P.warm+dt*6);}}}
/* is there anything between two spots on a floor of a house? 1 nothing, .3 a doorway that's open, 0 a wall or a shut door. What's running in a room belongs to that room */
function wallHush(B,li,x0,z0,x1,z1){let k=1;for(const w of B.levels[li].walls||[]){if(w.ghost)continue;const X=w.ax==='x',p0=X?z0:x0,p1=X?z1:x1;if((p0-w.at)*(p1-w.at)>=0)continue;const t=(w.at-p0)/(p1-p0),u=X?lerp(x0,x1,t):lerp(z0,z1,t);if(u<w.a||u>w.b)continue;const h=(w.h||[]).find(h=>u>h.a&&u<h.b&&(h.y0||0)<.2&&h.k!=='win');if(!h)return 0;if(h.leaf){const d=HDRS.find(d=>d.B===B&&d.lv===li&&d.ax===w.ax&&Math.abs(d.at-w.at)<.02&&Math.abs(d.a-h.a)<.02);if(d&&doorShut(d))return 0;}k*=.3;}return k;}
/* the sound of whichever's nearest */
function washSound(){if(!audio||!audio.L)return;const best={};for(const w of WASH){if(!washOn(w)||w.k==='bath'&&w.full>=1||HM.cur!==w.B||HM.lv!==w.lv)continue;const[a,b]=toWorld(w.B,...w.tap),d=Math.hypot(a-FT.x,b-FT.z);const me=toLocal(w.B,FT.x,FT.z),q=wallHush(w.B,w.lv,...w.tap,...me);if(q)best[w.k]=Math.max(best[w.k]||0,q*clamp(1.15-d/7,.05,1));}
  for(const s of SINKS){if(!s.on||HM.cur!==s.B||HM.lv!==s.lv)continue;const[a,b]=toWorld(s.B,s.x,s.z),q=wallHush(s.B,s.lv,s.x,s.z,...toLocal(s.B,FT.x,FT.z));if(q)best.sink=Math.max(best.sink||0,.55*q*clamp(1.1-Math.hypot(a-FT.x,b-FT.z)/5,.05,1));}
  for(const[k,n]of[['sink','bath-tap'],['bath','bath-tap'],['shower','shower-loop']]){let l=WSH.snd[k];if(!l){if(!best[k]||!SFX[n])continue;l=WSH.snd[k]=loopLayer(n);if(!l)continue;}l.g.gain.setTargetAtTime(W.mute?0:(best[k]||0)*.55,audio.ac.currentTime,.12);}}
