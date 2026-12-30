/* ---------- the car park under Skylark House ----------
   A ramp down the left of the tower, a roller shutter at the bottom of it, and one level of bays with the lifts in the middle. Local metres are
   the tower's own (js/homes.js): +z is the street, y 0 the ground floor. How it hangs together:
     cpkPlan     the glass lift lobby down there: level 3 of the tower, so the lifts, their doors and walking about in it are homes.js's
     deckAt      says how high the ramp and the floor are. Above and below share the same x and z, so it goes by the height you're already at
     collideWorld  once you're well below ground nothing up top can touch you, only what's in CPK.sol
     GHOLE       (terrain.js) cuts the ramp and the lift shaft out of the ground as it's drawn
   Nothing is sent to the others: the shutter and the lights follow from where everybody is, so all of you work out the same thing. It opens for
   anyone whose crew has a flat here, for anyone coming out, and for anyone whose bike is inside, so nobody is ever shut in, or shut out from it. */
const CPK={B:null,F:-3.45,C:-.45,x0:-12.9,x1:11.9,z0:-28.5,z1:2,rx0:-20,rx1:-14.8,cz:-22.6,top:11.2,sol:[],k:0,on:false,LT:-1,off:99,down:false,bikeIn:false,buzz:0,seen:false,
  strips:[[-5.6,-1.5,1.2,0],[-5.6,-9,1.2,0],[-5.6,-16.6,1.2,0],[5.1,-1.5,1.2,0],[5.1,-9,1.2,0],[5.1,-16.6,1.2,0],[-.2,-.7,1.2,1],[-.2,-18.2,1.2,1],[-9,-25.4,1.2,1],[2.6,-25.4,1.2,1],[-17.4,-25.6,1.2,1]]};
const cpkIn=(u,v)=>v>CPK.z0&&(u>CPK.x0-.01&&u<CPK.x1&&v<CPK.z1||u>CPK.rx0&&u<=CPK.x0&&v<CPK.cz+.3),cpkOnRamp=(u,v)=>u>CPK.rx0-.3&&u<CPK.rx1+.3&&v>CPK.cz&&v<CPK.top+.35;
/* the ramp: 12% at the steepest, eased in and out over 3.8 m at each end */
function cpkRampY(v){const L=CPK.top+22,e=3.8,D=.05-CPK.F,m=D/(L-e),d=clamp(CPK.top-v,0,L),q=t=>t*t*m/(2*e);return .05-(d<e?q(d):d>L-e?D-q(L-d):m*(d-e/2));}
const cpkFloor=(u,v)=>cpkOnRamp(u,v)?cpkRampY(v):cpkIn(u,v)?CPK.F:null;
/* may this lot go in? Anybody in the crew with a flat upstairs will do */
const cpkMay=()=>HOMES.some(h=>h.b==='tower'&&homeOurs(h));
/* why a lift won't take you there, or '' if it will. Flats for sale are still shown from the lobby */
function cpkBar(here,li){if(li===3)return cpkMay()||CPK.bikeIn?'':'Residents only. The concierge can sell you a flat';if(here!==3||!li)return'';return HOMES.some(h=>h.b==='tower'&&h.lv===li&&homeOurs(h))?'':'That one\'s for sale. See round it from the lobby';}
/* your spot in your flat's bay: two abreast and two deep, facing out */
function cpkBay(B,h,n){const u=n>>1?-11.7:-9.7,v=(h.k==='flat24'?-5.85:-3.15)+(n%2?.62:-.62),[x,z]=toWorld(B,u,v);return{x,z,y:B.y+CPK.F,yaw:Math.atan2(-B.rx,-B.rz)};}
function cpkWay(){const B=CPK.B,[x,z]=toWorld(B,-17.4,B.edge+4),n='Skylark House car park';setWay({name:n,type:'home',x,z,y:B.y});note('GPS','Set for the car park. The ramp is on the left of the front door');}

/* ================= the lift lobby ================= */
const CPKLW=[{a:-3,b:-1.05,y0:.9,y1:2.25,k:'win'},{a:-.85,b:.85,y0:0,y1:2.25,k:'gap'},{a:1.05,b:3,y0:.9,y1:2.25,k:'win'}],CPKLS=[{a:-5.7,b:-3.7,y0:.9,y1:2.25,k:'win'}];
function cpkPlan(shaft,cars,solid){return{y:CPK.F,ch:2.6,amb:0x82888a,lampC:0xf2f4ea,trim:0x3e4f5a,rooms:[{x0:-3.3,x1:3.3,z0:-6.1,z1:-3.3,floor:[2,0x9aa0a2],wall:[5,0xdcdcd2],dado:[4,0x3e4f5a],ceil:0xe6e6e0}],
  walls:[...shaft,...[-3.36,3.36].map(at=>({ax:'z',at,t:.12,a:-6.1,b:-3.3,h:CPKLS})),{ax:'x',at:-3.3,t:.12,a:-3.36,b:3.36,h:CPKLW}],zones:[[-3.3,3.3,-6.1,-3.24],...cars],solid,lamps:[[-1.7,2.3,-4.6,1.1],[1.7,2.3,-4.6,1.1]],spots:[],
  furnish(b,g){for(const x of[-1.7,1.7]){b.st(6);b.box(x-.5,2.56,-4.7,x+.5,2.59,-4.5,0xf4f6ee,true);}b.st(3);b.box(-1,.031,-4.5,1,.04,-3.4,0x33363a,true);
    picMesh(g,cpkSign(256,160,(c,w,h)=>{c.font='900 120px Rubik, sans-serif';c.fillText('P',w/2,h/2+8);}),.62,.39,0,1.75,-6.07);
    picMesh(g,cpkSign(256,320,(c,w)=>{c.font='800 34px Rubik, sans-serif';c.fillText('SKYLARK HOUSE',w/2,44,230);c.font='700 27px Rubik, sans-serif';['24   The top flat','10   Flat 10A','L    Lobby','P    You are here'].forEach((s,i)=>c.fillText(s,w/2,112+i*52,236));}),.44,.55,2.62,1.7,-6.07);}};}
const cpkSign=(w,h,f,bg,fg)=>canTex(w,h,(c,W_,H_)=>{c.fillStyle=bg||'#3e4f5a';c.fillRect(0,0,W_,H_);c.fillStyle=fg||'#ffd98a';c.textAlign='center';c.textBaseline='middle';f(c,W_,H_);});
/* walking in through its doorway puts you on level 3 */
function cpkEnter(x,z){const B=CPK.B;if(!B||HM.cur||FT.y===undefined||Math.abs(FT.y-B.y-CPK.F)>.8)return;const[u,v]=toLocal(B,x,z);if(B.levels[3].ok(u,v))Object.assign(HM,{cur:B,lv:3,st:0,car:-1,bal:false,y:B.y+CPK.F});}

/* ================= light: strips that can flicker, the bike's headlamp, and the day coming in when the shutter's up ================= */
const cpkU={uS:{value:CPK.strips.map(s=>new THREE.Vector4(...s))},uK:{value:CPK.strips.map(()=>0)},uOpen:{value:0},uInv:{value:new THREE.Matrix4()}};
let _cpkM=null;
const cpkMat=()=>_cpkM||(_cpkM=new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,uniforms:{...cpkU,uNight:FX.night,uTime:FX.time,uHlP:FX.hlP,uHlD:FX.hlD,uHlI:FX.hlI,uHlL:FX.hlL},
  vertexShader:'attribute vec4 fA;varying vec3 vP,vN,vC,vWP;varying float vS;void main(){vP=position;vN=normal;vC=color;vS=fA.z;vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`#define NS ${CPK.strips.length}
uniform vec4 uS[NS];uniform float uK[NS];uniform float uOpen,uNight,uTime,uHlI,uHlL;uniform vec3 uHlP,uHlD;varying vec3 vP,vN,vC,vWP;varying float vS;${GLSL_NOISE}${GLSL_BEAM}
void main(){vec3 c=vC,p=vP,n=normalize(vN);if(!gl_FrontFacing)n=-n;float s=floor(vS+.5),sp=0.;
 if(s>=20.){int k=int(s-19.5);float a=0.;for(int i=0;i<NS;i++)if(i==k)a=uK[i];gl_FragColor=vec4(mix(vec3(.10,.105,.11),c,a),1.);return;}
 if(s==1.){vec2 w=p.xz;float px=max(length(fwidth(w)),.0005);c*=.84+.16*vn(w*.7)+.10*vn(w*5.)*smoothstep(.2,.02,px)+.07*(vn(w*31.)-.5)*smoothstep(.05,.01,px);
   vec2 e=abs(fract(w/5.4+vec2(.13,.33))-.5)*5.4;c*=1.-.30*smoothstep(.012+px*.8,.0,min(2.7-e.x,2.7-e.y));
   /* where the tyres go, and what they've dropped */
   float t=smoothstep(.55,.0,abs(abs(w.x+5.7)-.75))*step(-23.,w.y)+smoothstep(.55,.0,abs(abs(w.y+25.4)-.75));c*=1.-.13*min(t,1.)*(.5+vn(w*vec2(.6,.5)));
   ${[[-10.3,-11.6,.62],[-10.6,-14.2,.42],[9.3,-5.9,.55],[9.6,-19.2,.75],[-9.4,-.7,.45],[1.4,-11.2,.36],[-4.7,-20.4,.4]].map(q=>`{float d=length((w-vec2(${q[0].toFixed(2)},${q[1].toFixed(2)}))*vec2(1.,.8))+(vn(w*3.1)-.5)*.35;float k=smoothstep(${q[2].toFixed(2)},${(q[2]*.4).toFixed(2)},d);c*=1.-.42*k;sp+=.25*k;}`).join('')}
   {float d=length((w-vec2(-5.9,-13.4))*vec2(1.,.55))+(vn(w*1.6)-.5)*.7;float k=smoothstep(.95,.82,d);c=mix(c*(1.-.25*smoothstep(1.35,.8,d)),vec3(.20,.225,.24),k*.75);sp+=2.2*k;}}
 else if(s==2.){vec2 w=vec2(abs(n.x)>abs(n.z)?p.z:p.x,p.y);float a=fwidth(w.x)+.004;c*=.86+.14*vn(w*1.1)+.09*vn(w*7.);c*=1.-.22*smoothstep(a+.012,.0,abs(mod(w.x+40.,2.4)-1.2));float y=p.y+3.45;c*=1.-.22*smoothstep(.55,.0,y)*(.6+.6*vn(vec2(w.x*2.,1.)));c*=1.-.16*smoothstep(.55,.8,vn(vec2(w.x*1.7,w.y*.18)));}
 else if(s==3.){c*=.85+.15*vn(p.xz*1.3);float a=fwidth(p.x)+.004;c*=1.-.2*smoothstep(a+.01,.0,abs(mod(p.x+40.,1.2)-.6));}
 else if(s==4.)sp=.5;
 vec3 V=normalize(cameraPosition-vWP),L=vec3(.050,.056,.062);float sum=0.;
 for(int i=0;i<NS;i++){if(uK[i]<=.0)continue;vec3 a=vec3(uS[i].x,-.62,uS[i].y);float h=uS[i].z;if(uS[i].w>.5)a.x+=clamp(p.x-a.x,-h,h);else a.z+=clamp(p.z-a.z,-h,h);
   vec3 d=a-p;float r2=dot(d,d),r=sqrt(r2);sum+=uK[i]/(1.+r2*.05);float nl=clamp(dot(n,d/r)*.85+.15,0.,1.);L+=vec3(.94,1.,.95)*uK[i]*1.85*nl/(1.+r2*.15);
   if(sp>0.&&n.y>.6){vec2 q=(a.xz-p.xz);vec3 R=reflect(-V,n);vec3 m=p+R*((a.y-p.y)/max(R.y,.05));vec2 z=uS[i].w>.5?vec2(max(abs(m.x-uS[i].x)-h,0.),m.z-uS[i].y):vec2(m.x-uS[i].x,max(abs(m.z-uS[i].y)-h,0.));L+=vec3(.9,1.,.95)*sp*uK[i]*exp(-dot(z,z)*(s==1.?9.:2.))*(s==1.?3.:.7);}}
 L+=vec3(.90,1.,.95)*.055*sum;
 {vec3 d=vec3(-17.4,-2.1,-22.4)-p;float r2=dot(d,d);L+=vec3(.9,.95,1.)*uOpen*(1.-uNight*.94)*1.5*clamp(dot(n,normalize(d))*.8+.2,0.,1.)/(1.+r2*.11);}
 vec3 o=c*L;o+=c*vec3(1.,.93,.8)*min(beam(vWP),.8)*mix(3.2,.55,uNight)*(abs(n.y)>.6?.8:.5);
 o=mix(o,1.-exp(-o*1.25),smoothstep(.45,1.1,max(o.r,max(o.g,o.b))));gl_FragColor=vec4(o,1.);}`}));
/* the walls and floor of the ramp are out of doors, with lamps every seven metres of their own after dark */
let _cpkR=null;const cpkRampMat=()=>{if(_cpkR)return _cpkR;const B=CPK.B,f=v=>v.toFixed(3);return _cpkR=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{photo:'concrete',key:'cpkramp',
  color:'diffuseColor.rgb*=.88+.14*vn(vWP.xz*.9+vWP.y*2.)+.08*vn(vWP.xz*6.);',emissive:`{float u=dot(vWP.xz-vec2(${f(B.x)},${f(B.z)}),vec2(${f(B.rx)},${f(B.rz)})),v=dot(vWP.xz-vec2(${f(B.x)},${f(B.z)}),vec2(${f(B.ox)},${f(B.oz)})),q=mod(v+24.,7.)-3.5;if(v<4.5&&v>-23.&&u>-20.05&&u<-14.75)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.90,.70)*uNight*(.16+.75*exp(-q*q*.22))*smoothstep(4.5,1.,v);}`});};

/* ================= putting it up ================= */
function cpkMake(){const B=HBLD.find(b=>b.k==='tower');if(!B||!B.levels[3])return;CPK.B=B;if(B.rx===undefined){B.rx=B.oz;B.rz=-B.ox;}
  const F=CPK.F,S=CPK.sol,rot=B.g.rotation.y,R=(x0,x1,z0,z1)=>{const[x,z]=toWorld(B,(x0+x1)/2,(z0+z1)/2);addRect(x,z,(x1-x0)/2,(z1-z0)/2,rot,B.y-1.7,B.y+1.02);};
  /* the hole in the ground: the ramp, and the shaft the lifts come up */
  [[-17.4,-5.55,2.75,17.0],[0,-7.3,2.75,1.2]].forEach(([u,v,a,b],i)=>{const[x,z]=toWorld(B,u,v);GHOLE.uHoleA.value[i].set(x,z,B.ox,B.oz);GHOLE.uHoleB.value[i].set(a,b);});
  /* what's solid: the parapets for those up top, everything else for those down here */
  R(-20.3,-20,-22.6,9.5);R(-14.8,-14.5,-22.6,9.5);R(-20.3,-14.5,-22.6,-22.3);
  S.push([-24,-20,-33,12],[-14.8,-12.9,-22.6,12],[-24,16,-33,-28.5],[11.9,16,-33,6],[-13,12,2,6],[-3.42,3.42,-8.8,-6.1],[-3.42,-3.30,-6.2,-3.24],[3.30,3.42,-6.2,-3.24],[-3.42,-.85,-3.36,-3.24],[.85,3.42,-3.36,-3.24]);
  CPK.pil=[-7.7,6.7].flatMap(x=>[-4.5,-9.9,-15.3,-20.7].map(z=>[x,z])).concat([[-3.2,-14.6],[3.2,-14.6]]);for(const[x,z]of CPK.pil)S.push([x-.25,x+.25,z-.25,z+.25]);
  CPK.cars=[['saloon',-10.35,-11.25,1,0x35597a],['hatch',-10.5,-16.65,-1,0xc7c2b2],['suv',9.45,-3.15,1,0x2a2c30],['estate',9.4,-5.85,-1,0x7c1f22],['sports',9.6,-11.25,-1,0xd9b13a],['van',9.1,-16.65,1,0xe9e9e6]];
  for(const[n,x,z]of CPK.cars){const T=CAR_TYPES[n];S.push([x-T.len/2,x+T.len/2,z-T.wid/2,z+T.wid/2]);}
  S.push([-2.7,1.9,1.35,2],[4.0,6.9,1.2,2]);      /* bicycles, bins */
  {const[x,z]=toWorld(B,-17.4,-25);soon({x,z,r:900,must:70},cpkRaise);}}
function*cpkRaise(){const B=CPK.B,F=CPK.F,C=CPK.C,out=CPK.out=new THREE.Group(),inn=CPK.inn=new THREE.Group();inn.visible=false;
  /* ---- 1. the ramp, in the open ---- */
  {const p=new GB(),K=0x9a978d,K2=0x65635d,cap=0xb9b4a6,W=0xe6e4dc;for(let v=-22.6;v<11.2;v+=.7){const w=Math.min(11.2,v+.7),a=cpkRampY(v),b=cpkRampY(w);p.quad([-20,b,w],[-14.8,b,w],[-14.8,a,v],[-20,a,v],K2);if(v>-20&&v<8)p.quad([-20,b+.012,w-.42],[-14.8,b+.012,w-.42],[-14.8,a+.012,v+.18],[-20,a+.012,v+.18],0x5b5953);}
    p.box(-20.3,-.4,11.0,-14.5,.05,11.62,K2);
    for(const[a,b]of[[-20.3,-20],[-14.8,-14.5]]){p.box(a,F-.3,-22.6,b,1.0,9.5,K);p.box(a-.05,1.0,-22.65,b+.05,1.08,9.56,cap,true);p.box(a,-.4,9.5,b,.17,11.3,cap);}
    p.box(-20.3,F+2.62,-22.6,-14.5,1.0,-22.3,K);p.box(-20.35,1.0,-22.65,-14.45,1.08,-22.25,cap,true);
    /* a yellow line along each wall, and a white one to stop at */
    for(const[x,s]of[[-19.99,1],[-14.81,-1]])for(let v=-22;v<4;v+=2){const a=cpkRampY(v)+.75,b=cpkRampY(v+2)+.75,q=[[x,a,v],[x,b,v+2],[x,b+.14,v+2],[x,a+.14,v]];s<0?p.quad(...q,0xd9b13a):p.quad(q[1],q[0],q[3],q[2],0xd9b13a);}
    {const v=-20.2;p.box(-19.8,cpkRampY(v)+.004,v-.12,-15,cpkRampY(v)+.02,v+.12,W);}
    const m=new THREE.Mesh(p.build(),cpkRampMat());m.castShadow=m.receiveShadow=true;out.add(m);}
  yield;
  {const p=new GB(),l=new GB(),D=0x24262a;
    /* the height bar */
    for(const x of[-20.15,-14.65])p.box(x-.07,1.0,6.43,x+.07,3.95,6.57,D);p.box(-20.22,2.72,6.44,-14.58,2.84,6.56,D,true);const hb=cpkRampY(6.5)+2.3;for(let k=0;k<10;k++)p.tube([-19.9+k*.5,hb,6.5],[-19.4+k*.5,hb,6.5],.065,.065,10,k%2?0xe9e6dc:0xc4322c,true);for(const x of[-19.3,-15.5])p.tube([x,hb,6.5],[x,2.74,6.5],.012,.012,5,0x8a8e94);
    /* lamps down the walls, and one each side of the shutter */
    for(const v of[-20.5,-13.5,-6.5])for(const[x,s]of[[-20,1],[-14.8,-1]]){const y=cpkRampY(v)+2.0;p.box(Math.min(x,x+s*.03),y-.09,v-.17,Math.max(x,x+s*.03),y+.09,v+.17,D,true);l.box(Math.min(x+s*.03,x+s*.12),y-.06,v-.14,Math.max(x+s*.03,x+s*.12),y+.06,v+.14,0xffffff,true);}
    /* signal heads: one by the street, one over the shutter */
    p.tube([-14.2,-.3,10.2],[-14.2,2.05,10.2],.045,.045,8,D);p.box(-14.35,2.0,10.08,-14.05,2.62,10.3,D,true);p.box(-15.6,F+2.72,-22.3,-15.0,F+3.02,-22.18,D,true);
    /* the buzzer */
    p.tube([-19.75,F+.3,-20.2],[-19.75,F+1.15,-20.2],.04,.04,8,D);p.box(-19.87,F+1.1,-20.27,-19.63,F+1.5,-20.13,0x8a8e94,true);p.box(-19.8,F+1.32,-20.13,-19.7,F+1.42,-20.12,0xc9a45a,true);
    const m=new THREE.Mesh(p.build(),furnMat);m.castShadow=true;out.add(m,new THREE.Mesh(l.build(),lampHeadMat));CPK.sol.push([-19.95,-19.55,-20.35,-20.05]);
    CPK.go=new THREE.MeshBasicMaterial({color:0x123a1e});CPK.stop=new THREE.MeshBasicMaterial({color:0xff3a2a});const q=new THREE.CircleGeometry(.09,16);for(const[x,y,z,s]of[[-14.2,2.46,10.31,1],[-15.45,F+2.87,-22.17,1]]){const a=new THREE.Mesh(q,CPK.stop),b=new THREE.Mesh(q,CPK.go);a.position.set(x,y,z);b.position.set(y>0?x:x+.3,y>0?y-.27:y,z);out.add(a,b);}
    const sg=signTexCPK(),mt=new THREE.MeshLambertMaterial({map:sg,emissive:0xffffff,emissiveMap:sg,emissiveIntensity:.35}),b=new THREE.Mesh(new THREE.PlaneGeometry(5.36,1.08),mt);b.position.set(-17.4,3.40,6.58);out.add(b);const k=new THREE.Mesh(new THREE.PlaneGeometry(5.36,1.08),new THREE.MeshLambertMaterial({color:0x24262a}));k.position.set(-17.4,3.40,6.42);k.rotation.y=Math.PI;out.add(k);}
  /* the shutter: slats that go up one behind another into the drum */
  {const g=new GB(),n=CPK.nsl=18;g.box(-2.6,.006,-.02,2.6,.152,.02,0x5f676b,true);g.box(-2.6,.06,.02,2.6,.10,.03,0x737b7f,true);g.box(-2.6,.06,-.03,2.6,.10,-.02,0x737b7f,true);const m=CPK.slat=new THREE.InstancedMesh(g.build(),hLeafMat(),n);m.frustumCulled=false;m.position.set(-17.4,F,-22.71);out.add(m);CPK.kd=-1;cpkSlats();}
  B.g.add(out);yield;
  /* ---- 2. inside: floor, ceiling, walls ---- */
  const b=new Room(),H=[-3.42,3.42,-8.8,-3.24],up=(x0,x1,z0,z1,y,c)=>b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],c),dn=(x0,x1,z0,z1,y,c)=>b.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c);
  for(const[a,c,d,e]of[[-20,CPK.x0,CPK.z0,CPK.cz],[CPK.x0,H[0],CPK.z0,CPK.z1],[H[1],CPK.x1,CPK.z0,CPK.z1],[H[0],H[1],CPK.z0,H[2]],[H[0],H[1],H[3],CPK.z1]]){b.st(1);up(a,c,d,e,F,0x8d8c86);b.st(3);dn(a,c,d,e,C,0xa9aaa6);}
  const wall=(ax,at,s,a,e,h,c)=>{for(const[u0,u1,y0,y1]of hCut(a,e,F,C,(h||[]).map(q=>({...q,y0:q.y0+F,y1:q.y1+F}))))for(const[d0,d1,col]of c||[[F,F+1.05,0x6f8a86],[F+1.05,F+1.17,0xe8812a],[F+1.17,C,0xb9b8b0]])if(Math.min(y1,d1)>Math.max(y0,d0)){b.st(2);hFace(b,ax,at,s,u0,u1,Math.max(y0,d0),Math.min(y1,d1),col);}};
  wall('x',CPK.z0,1,-20,CPK.x1);wall('x',CPK.z1,-1,CPK.x0,CPK.x1);wall('z',CPK.x1,-1,CPK.z0,CPK.z1);wall('z',CPK.x0,1,CPK.cz,CPK.z1);wall('z',-20,1,CPK.z0,CPK.cz);wall('x',CPK.cz-.01,-1,-14.8,CPK.x0);b.st(2);hFace(b,'x',CPK.cz-.01,-1,-20,-14.8,F+2.62,C,0xb9b8b0);
  {const c=[[F,C,0xd9d6c8]];wall('x',H[3],1,H[0],H[1],CPKLW,c);wall('z',H[0],-1,H[2],H[3],CPKLS,c);wall('z',H[1],1,H[2],H[3],CPKLS,c);wall('x',H[2],-1,H[0],H[1],null,c);
    b.st(4);for(const[ax,at,l]of[['x',H[3],CPKLW],['z',H[0]-.03,CPKLS],['z',H[1],CPKLS]])for(const h of l)for(const[u0,u1,y0,y1]of[[h.a-.07,h.a,h.y0,h.y1+.07],[h.b,h.b+.07,h.y0,h.y1+.07],[h.a,h.b,h.y1,h.y1+.07],...(h.k==='win'?[[h.a-.07,h.b+.07,h.y0-.07,h.y0]]:[])])hBox(b,ax,at,at+.03,u0,u1,y0+F,y1+F,0x3e4f5a);}
  yield;
  /* the drum, pillars with their bands, beams between them */
  b.st(2);b.box(-20,F+2.62,-23.05,-14.8,C,CPK.cz-.02,0x9a9a94,true);for(const[x,z]of CPK.pil){b.st(2);b.box(x-.25,F,z-.25,x+.25,C,z+.25,0xb9b8b0);b.st(0);b.box(x-.256,F+.75,z-.256,x+.256,F+1.55,z+.256,z<-12?0x2f8f8a:0xe8812a);b.st(0);b.box(x-.26,F,z-.26,x+.26,F+.14,z+.26,0x3a3b3c);}
  for(const x of[-7.7,6.7]){b.st(2);b.box(x-.2,C-.32,CPK.z0,x+.2,C,CPK.z1,0xa9a8a0,true);}
  /* bays: white lines, and each home's filled in */
  b.st(0);const Y=F+.006,ln=(x0,x1,z0,z1,c)=>up(Math.min(x0,x1),Math.max(x0,x1),z0,z1,Y+(c===undefined?.004:0),c??0xdedcd2);
  ln(-12.8,-7.95,-4.45,-1.85,0x4c6f6a);ln(-12.8,-7.95,-7.15,-4.55,0x7a4a38);
  for(let i=0;i<=8;i++){const z=.9-2.7*i;ln(CPK.x0,-7.9,z-.05,z+.05);ln(6.9,CPK.x1,z-.05,z+.05);}
  for(let i=0;i<=5;i++)ln(-3+i*1.2-.04,-3+i*1.2+.04,-11.6,-9);ln(-3.04,3.04,-11.68,-11.6);
  /* arrows on the way round */
  for(const[x,z,a]of[[-14.5,-25.4,-Math.PI/2],[-5.7,-19.6,Math.PI],[5.1,-13,0],[-2,-25.4,Math.PI/2]]){b.at(x,Y,z,a);b.quad([-.09,.004,.9],[.09,.004,.9],[.09,.004,-.3],[-.09,.004,-.3],0xdedcd2);b.tri([-.32,.004,-.3],[.32,.004,-.3],[0,.004,-1],0xdedcd2);b.m=null;}
  /* the strips (each its own style, so it can go on and off by itself), pipes, a duct */
  CPK.strips.forEach(([x,z,h,ax],i)=>{const q=(w,e,y0,y1,c)=>ax?b.box(x-e,y0,z-w,x+e,y1,z+w,c,true):b.box(x-w,y0,z-e,x+w,y1,z+e,c,true);b.st(0);q(.10,h+.08,C-.12,C,0xc9ccca);b.st(20+i);q(.045,h,C-.17,C-.12,0xf6fff6);});
  b.st(4);for(const[x,r,c]of[[-4.3,.07,0xa83a2a],[-4.55,.05,0xb8bcc0],[4.0,.09,0x7f8890]])b.tube([x,C-.22,CPK.z0],[x,C-.22,CPK.z1],r,r,8,c);for(let z=-27;z<2;z+=3.6)for(const x of[-4.3,-4.55,4.0])b.box(x-.015,C-.22,z-.02,x+.015,C,z+.02,0x55585c);
  b.tube([-4.3,C-.22,-22],[11.9,C-.22,-22],.07,.07,8,0xa83a2a);b.tube([11.75,C,-9],[11.75,F,-9],.08,.08,8,0x7f8890);b.tube([-12.75,C,-20.2],[-12.75,F,-20.2],.08,.08,8,0x7f8890);
  b.st(0);b.box(8.2,C-.42,CPK.z0,9.0,C-.06,CPK.z1,0x9aa0a4,true);for(let z=-26;z<2;z+=4){b.box(8.18,C-.44,z-.03,9.02,C-.04,z+.03,0x7d8388,true);}
  yield;
  /* bicycles on a rack, and the bins */
  {b.st(4);for(let i=0;i<5;i++){const x=-2.3+i*.9;b.tube([x,F,1.9],[x,F+.75,1.9],.025,.025,6,0xb8bcc0);b.tube([x,F+.75,1.9],[x,F+.75,1.4],.025,.025,6,0xb8bcc0);b.tube([x,F+.75,1.4],[x,F,1.4],.025,.025,6,0xb8bcc0);}
   const T=new THREE.TorusGeometry(.32,.022,6,22),yb=F+.34;for(const[x,c,l]of[[-2.2,0x2f8f8a,.09],[-1.3,0xc4322c,-.07],[.5,0x2b2d33,.1]]){const M=z=>new THREE.Matrix4().makeRotationZ(l).multiply(new THREE.Matrix4().makeRotationY(Math.PI/2)).setPosition(x,yb,z);b.st(0);b.geo(T,0x1c1d20,M(1.55));b.geo(T,0x1c1d20,M(.52));b.st(4);const J=(y,z)=>[x-l*(y-.34),F+y,z];for(const[p,q,r]of[[J(.34,1.55),J(.78,1.38),.016],[J(.78,1.38),J(.74,.86),.018],[J(.34,1.03),J(.72,1.36),.018],[J(.34,1.03),J(.84,.80),.016],[J(.34,.52),J(.34,1.03),.012],[J(.34,.52),J(.74,.86),.012],[J(.78,1.38),J(.96,1.33),.016]])b.tube(p,q,r,r,6,c);b.box(x-.07-l*.52,F+.84,.68,x+.07-l*.52,F+.88,.92,0x22252a,true);b.tube([x-.24-l*.62,F+.96,1.33],[x+.24-l*.62,F+.96,1.33],.014,.014,6,0x22252a);}
   for(const[x,c]of[[4.4,0x3b5a3c],[5.15,0x3f4347],[5.9,0x2f5f8a],[6.55,0x3f4347]]){b.st(0);b.box(x-.28,F+.08,1.28,x+.28,F+1.0,1.88,c);b.box(x-.31,F+1.0,1.22,x+.31,F+1.07,1.92,c,true);b.tube([x-.25,F+.09,1.82],[x+.25,F+.09,1.82],.09,.09,10,0x1a1b1d,true);}
   /* a fire extinguisher by the lobby, and wheel stops */
   b.st(4);b.tube([3.0,F+.55,-3.12],[3.0,F+1.0,-3.12],.075,.07,10,0xc4322c,true);b.st(0);for(let i=0;i<8;i++){const z=-.45-2.7*i;if(i!==1&&i!==2)b.box(-12.55,F,z-.8,-12.4,F+.11,z+.8,0xb8b6ae);b.box(11.4,F,z-.8,11.55,F+.11,z+.8,0xb8b6ae);}}
  yield;
  /* the cars: bodies from cars.js, painted here so they take the same light as everything else */
  for(const[n,x,z,s,c]of CPK.cars){const G=carParts(n),T=CAR_TYPES[n],P=new THREE.Color(c),M=new THREE.Matrix4().makeRotationY(s*Math.PI/2).setPosition(x,F,z);
    const put=(g,mx,st,f)=>{b.st(st);const q=g.index?g.toNonIndexed():g,A=q.attributes.color;b.geo(q,(C,X,Y_,Z,i)=>{C.setRGB(A.getX(i),A.getY(i),A.getZ(i));f&&f(C);},mx);};
    put(G.body,M,4,C=>{if(Math.max(C.r,C.g,C.b)>.68)C.copy(P);});yield;put(G.hg,M,4,C=>C.setRGB(.8,.82,.8));put(G.tg,M,4,C=>C.setRGB(.45,.05,.04));
    for(const az of T.ax)put(axle(T.r,T.wid/2-.075,.22).geometry,M.clone().multiply(new THREE.Matrix4().setPosition(0,T.r,az)),0);yield;}
  {const m=CPK.mesh=new THREE.Mesh(b.build(),cpkMat());inn.add(m);}
  yield;
  /* ---- 3. what's written on things: it goes dark with the lights ---- */
  CPK.ink=[];const ink=(tex,w,h,x,y,z,ry,flat)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:!!flat,depthWrite:!flat}));m.position.set(x,y,z);if(flat){m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,ry,0);m.renderOrder=1;}else m.rotation.y=ry;inn.add(m);CPK.ink.push(m.material);};
  const row=(l,flip)=>canTex(2048,64,(c,w,h)=>{c.fillStyle='#b9b8b0';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';l.forEach((s,i)=>{const x=(flip?7.5-i:i+.5)*w/8;c.fillStyle='#2c3a42';const W_=s.length>3?226:80;c.fillRect(x-W_/2,4,W_,56);c.fillStyle='#ffd98a';c.font=(s.length>3?'800 34px':'900 46px')+' Rubik, sans-serif';c.fillText(s,x,35,W_-14);});});
  ink(row(['1','FLAT 10A','TOP FLAT 24','4','5','6','7','8']),21.6,.675,CPK.x0+.012,F+2.0,-9.9,Math.PI/2);ink(row(['9','10','11','12','13','14','15','16'],true),21.6,.675,CPK.x1-.012,F+2.0,-9.9,-Math.PI/2);
  const paint=(s,w,h,x,z,ry)=>ink(canTex(512,Math.round(512*h/w),(c,W_,H_)=>{c.clearRect(0,0,W_,H_);c.fillStyle='rgba(236,233,220,.92)';c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.round(H_*.8)+'px Rubik, sans-serif';c.fillText(s,W_/2,H_*.54,W_-10);}),w,h,x,F+.016,z,ry,true);
  paint('10A',1.9,.8,-8.55,-3.15,Math.PI/2);paint('24',1.5,.8,-8.55,-5.85,Math.PI/2);
  ink(cpkSign(1024,120,(c,w,h)=>{c.font='900 62px Rubik, sans-serif';c.fillText('VISITORS · MOTORCYCLES ONLY',w/2,h/2+4,w-40);}),4.4,.52,0,F+2.05,H[2]-.012,Math.PI);
  ink(cpkSign(640,150,(c,w,h)=>{c.font='900 74px Rubik, sans-serif';c.fillText('LIFTS  10  24',w/2,h/2+6,w-30);}),2.1,.36,0,F+2.62,H[3]+.012,0);
  ink(cpkSign(640,150,(c,w,h)=>{c.font='900 74px Rubik, sans-serif';c.fillText('WAY OUT',w/2,h/2+6);},'#1f6a44','#f2f6ea'),1.6,.36,-17.4,F+2.82,-23.07,Math.PI);
  ink(cpkSign(640,300,(c,w,h)=>{c.font='800 46px Rubik, sans-serif';c.fillText('IF YOU CAN READ THIS',w/2,88,w-40);c.fillText('YOU HAVE STOPPED IN TIME',w/2,150,w-40);c.font='600 34px Rubik, sans-serif';c.fillText('The Management',w/2,232);},'#e6e1d0','#3a3630'),1.5,.70,-17.4,F+1.75,CPK.z0+.012,0);
  {const p=new GB();for(const[ax,at,l]of[['x',-3.3,CPKLW],['z',-3.36,CPKLS],['z',3.36,CPKLS]])for(const h of l)if(h.k==='win')hFace(p,ax,at,1,h.a,h.b,h.y0+F,h.y1+F,0xffffff);const m=new THREE.Mesh(p.build(),paneMat);m.renderOrder=3;inn.add(m);}
  B.g.add(inn);CPK.up=true;}
const signTexCPK=()=>canTex(1024,206,(c,w,h)=>{c.fillStyle='#22343e';c.fillRect(0,0,w,h);c.strokeStyle='#ffd98a';c.lineWidth=6;c.strokeRect(9,9,w-18,h-18);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd98a';c.font='900 64px Rubik, sans-serif';c.fillText('SKYLARK HOUSE CAR PARK',w/2,62,w-60);c.fillStyle='#f2efe2';c.font='700 34px Rubik, sans-serif';c.fillText('Residents and their guests. Headroom 2.3 m',w/2,117,w-60);c.font='600 30px Rubik, sans-serif';c.fillText('The van that didn\'t read this is still down there',w/2,163,w-60);});
function cpkSlats(){if(!CPK.slat||CPK.kd===CPK.k)return;CPK.kd=CPK.k;const n=CPK.nsl,l=CPK.k*2.7;for(let i=0;i<n;i++){const y=i*.15+l;_o.position.set(0,Math.min(y,2.66),0);_o.rotation.set(0,0,0);_o.scale.setScalar(y>2.7&&i<n-1&&CPK.k>.99?.0001:1);_o.updateMatrix();CPK.slat.setMatrixAt(i,_o.matrix);}CPK.slat.instanceMatrix.needsUpdate=true;}

/* ================= standing, bumping, sounding ================= */
{const b0=buildHomes;buildHomes=function(){b0();cpkMake();
  const near=(x,z)=>CPK.B&&Math.abs(x-CPK.B.x)<36&&Math.abs(z-CPK.B.z)<36;
  {const d0=deckAt;deckAt=(x,z,y)=>{if(near(x,z)){const B=CPK.B,[u,v]=toLocal(B,x,z);if(cpkOnRamp(u,v))return B.y+cpkRampY(v);if(y!==undefined&&y<B.y-1.4&&cpkIn(u,v))return B.y+CPK.F;}return d0?d0(x,z,y):null;};}
  {const f=collideWorld;collideWorld=(x,z,R,y)=>{if(y===undefined||!near(x,z)||y>CPK.B.y-1.4)return f(x,z,R,y);const B=CPK.B,[u,v]=toLocal(B,x,z);if(cpkFloor(u,v)===null&&!cpkIn(clamp(u,-19.9,11.8),clamp(v,-28.4,1.9)))return f(x,z,R,y);
    const l=CPK.sol.slice();if(CPK.k<.86)l.push([-20,-14.8,-22.8,-22.62]);if(R>=.5)l.push([-.9,.9,-3.36,-3.24]);const[a,b]=hPush(l,u,v,R),d=Math.hypot(a-u,b-v);if(d<1e-6)return{x,z,hit:null};
    const[X,Z]=toWorld(B,a,b),p=(a-u)/d,q=(b-v)/d;return{x:X,z:Z,hit:{nx:p*B.rx+q*B.ox,nz:p*B.rz+q*B.oz}};};}};}
{const u0=underRoof;underRoof=(x,z)=>CPK.down&&Math.hypot(x-CPK.B.x,z-CPK.B.z)<60||u0(x,z);}
{const n0=nearPad;nearPad=(x,z,r)=>r===30&&CPK.B&&Math.abs(x-CPK.B.x)<36&&Math.abs(z-CPK.B.z)<36&&cpkFloor(...toLocal(CPK.B,x,z))!==null||n0(x,z,r);}
{const f0=footing;footing=()=>CPK.B&&P.foot&&FT.y<CPK.B.y-.1&&Math.hypot(FT.x-CPK.B.x,FT.z-CPK.B.z)<36?['step-pave',.42]:f0();}
/* the engine comes back off the walls: one short delay fed back on itself */
function cpkEcho(){if(!audio||!audio.L)return;const t=audio.ac.currentTime;if(!CPK.wet){if(!CPK.down)return;const ac=audio.ac,d=ac.createDelay(.5),f=ac.createBiquadFilter(),fb=ac.createGain(),w=CPK.wet=ac.createGain();d.delayTime.value=.085;f.type='lowpass';f.frequency.value=1500;fb.gain.value=.46;w.gain.value=0;d.connect(f);f.connect(fb);fb.connect(d);f.connect(w);w.connect(audio.sfxBus);for(const n of['engine-idle','engine-low','engine-mid','engine-high'])if(audio.L[n])audio.L[n].g.connect(d);}
  const v=CPK.down&&!P.foot?.6:0;if(v!==CPK.wv){CPK.wv=v;CPK.wet.gain.setTargetAtTime(v,t,.2);}}

/* ================= every frame ================= */
{const u0=updateHomes;updateHomes=function(dt,live){u0(dt,live);cpkTick(dt,live);};}
function cpkTick(dt,live){const B=CPK.B;if(!B)return;const bx=bodyX(),bz=bodyZ(),D=Math.hypot(bx-B.x,bz-B.z);
  if(D>420){CPK.down=CPK.bikeIn=false;if(CPK.out)CPK.out.visible=D<1100;if(CPK.inn)CPK.inn.visible=false;return;}
  const deep=y=>y<B.y-1.4,by=P.foot?FT.y??P.pos.y:P.pos.y,at=(x,z)=>toLocal(B,x,z),[u,v]=at(bx,bz),[pu,pv]=at(P.pos.x,P.pos.z);
  CPK.bikeIn=AB.bike<0&&deep(P.pos.y)&&cpkIn(pu,pv);CPK.down=deep(by)&&cpkIn(u,v);
  /* who's about, and does the shutter want to be up for any of them? */
  const may=cpkMay(),L=[[u,v,by,may||CPK.bikeIn]],K=[[pu,pv,P.pos.y]];let some=CPK.down;
  for(const m of COOP.mates.values()){const p=at(m.x,m.z),q=m.s.foot?at(m.fx,m.fz):p,y=m.s.foot?m.fy:m.y,In=deep(m.y)&&cpkIn(p[0],p[1]);L.push([q[0],q[1],y,may||In]);K.push([p[0],p[1],m.y]);if(deep(y)&&cpkIn(q[0],q[1]))some=true;}
  const want=L.some(([a,b,y,ok])=>deep(y)&&(b<CPK.cz?a<-8:cpkOnRamp(a,b)&&(CPK.k>0&&b<-21.2||ok&&b<-9)))||CPK.k>0&&K.some(([a,b,y])=>deep(y)&&a<-14.6&&a>-20.2&&Math.abs(b+22.7)<1.7);
  const k0=CPK.k;CPK.k=clamp(CPK.k+(want?dt/1.7:-dt/2.4),0,1);
  if(CPK.k!==k0&&live&&D<60&&(want?k0===0:k0===1)){const[x,z]=toWorld(B,-17.4,-22.6);sfxAt('train-door',1.3,x,B.y-1,z);}
  if(CPK.k!==k0&&live&&D<60&&(CPK.rat=(CPK.rat||0)-dt)<0){CPK.rat=.16;if(!SFX['shed-shutter']){const[x,z]=toWorld(B,-17.4,-22.6);sfxAt('part-click',.5,x,B.y-1,z);}}
  if(SFX['shed-shutter']&&D<60&&CPK.k!==k0)wkHold('shed-shutter',live?.55*(1-D/60):0,want?1.1:.95);else wkHush();
  cpkSlats();
  if((CPK.buzz-=dt)<0&&live&&deep(by)&&!want&&cpkOnRamp(u,v)&&v<-13){CPK.buzz=16;sfx('phone-buzz',.5);toast('The buzzer','"Residents only down here, my love. The concierge has flats for sale, and there\'s room to turn round."');}
  /* the first time somebody with a flat here is home */
  if(live&&D<70&&P.foot&&HOMES.some(h=>h.b==='tower'&&homeMine(h))&&!told('carpark'))tell('dispatch',['You\'ve a parking space under Skylark House, did they say? The ramp\'s on the left of the front door, and the shutter knows you.','Your bay has the flat\'s name on it. The lift goes from down there to the lobby and your floor.']);
  if(!CPK.out)return;
  CPK.out.visible=true;CPK.go.color.setHex(CPK.k>.9?0x38ff6a:0x123a1e);CPK.stop.color.setHex(CPK.k>.9?0x3a1210:0xff3a2a);
  /* the lights: on for anyone going in, off a while after the last one's gone */
  const lit=some||want;if(lit){CPK.off=0;if(CPK.LT<0)CPK.LT=0;}else if((CPK.off+=dt)>14)CPK.LT=-1;if(CPK.LT>=0&&CPK.LT<20)CPK.LT+=dt;
  const seen=CPK.k>0||CPK.down||deep(by)&&HM.cur===B;let sum=0;
  if(CPK.up)CPK.inn.visible=seen;const L3=B.levels[3];L3.g.visible=L3.inner.visible=seen;if(!CPK.up)return;
  if(!seen)return;
  if(CPK.down){const l=B.levels[0];l.inner.visible=false;if(l.glass)l.glass.visible=false;}
  for(const c of LIFTS)if(liftLv(c)===3&&!HM.cur)c.g.visible=true;
  CPK.strips.forEach((s,i)=>{const t=CPK.LT-.12*(Math.hypot(s[0]+17.4,s[1]+23)*.38)-hash2(i,5)*.5;let a=0;if(CPK.LT>=0&&t>0){if(t>1.15)a=i===5&&Math.sin(FX.time.value*.7)>.93?.35+.65*(Math.sin(FX.time.value*61)>.2):1;else a=hash2(Math.floor(t*17),i+3)>.62-t*.35?.25+.6*Math.min(1,t):.03;}cpkU.uK.value[i]=a;sum+=a;});
  cpkU.uOpen.value=CPK.k;const g=.10+.72*sum/CPK.strips.length;for(const m of CPK.ink)m.color.setScalar(g);cpkEcho();
}
