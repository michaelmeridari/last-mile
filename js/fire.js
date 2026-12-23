/* ================= fire =================
   Every open fire in the game: three sheets of flame one behind another, a bed of embers, a few sparks, and the light it throws on the
   hearth and the chimney back. One small mesh each, all in the shader.
   fireAt(g,x,y,z,rot,w,h,{round,glow}): w and h are how wide and tall the flames go; round is a fire you can walk about (crossed sheets) */
const FIRES=[],FIRESND={t:0,l:null,v:0};let _fire=null;const fireMat=()=>_fire||(_fire=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{t:FX.time,uNight:FX.night},
  vertexShader:'attribute vec4 aF;varying vec2 u;varying vec4 f;void main(){u=uv;f=aF;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 u;varying vec4 f;uniform float t,uNight;'+GLSL_NOISE+`
  /* f: what it is (0 flame, 1 embers, 2 glow), its seed, width over height, how strong */
  vec3 ramp(float k){vec3 c=mix(vec3(.55,.05,.0),vec3(1.,.27,.03),smoothstep(0.,.28,k));c=mix(c,vec3(1.,.56,.10),smoothstep(.22,.55,k));c=mix(c,vec3(1.,.84,.38),smoothstep(.5,.82,k));return mix(c,vec3(1.,.96,.76),smoothstep(.82,1.1,k));}
  void main(){float s=f.y,flick=.86+.09*sin(t*11.+s*7.)+.08*sin(t*17.3+s*3.)+.10*(vn(vec2(t*3.1,s))-.5);
   if(f.x>1.5){float d=length((u-.5)*2.);float a=pow(max(0.,1.-d),1.7)*f.w*flick*(.55+.45*uNight);gl_FragColor=vec4(vec3(1.,.42,.12)*a,0.);return;}
   if(f.x>.5){vec2 q=(u-.5)*2.;float d=length(q*vec2(1.,1.05)),n=vn(u*vec2(9.*f.z,9.)+s),m=vn(u*vec2(21.*f.z,21.)-s);float br=.5+.5*sin(t*1.3+n*11.+s)*sin(t*.7+m*7.);float a=smoothstep(1.,.62,d+(n-.5)*.35);float k=clamp(n*.75+m*.4-.12+br*.22,0.,1.);
     vec3 c=mix(vec3(.05,.025,.02),ramp(k*.85),smoothstep(.34,.62,k));gl_FragColor=vec4(c*a,a);return;}
   float y=u.y,x=(u.x-.5)*2.,X=x*f.z*.5;
   /* the whole sheet sways more the higher it goes, and each tongue wanders by itself */
   X+=((vn(vec2(y*1.7-t*1.15,s*3.1))-.5)*.62+(vn(vec2(y*4.3-t*2.6,s*5.7))-.5)*.20)*y*y*1.1;
   float e=1.-pow(abs(x),2.6);
   float H=(.30+.92*vn(vec2(X*3.1+s*13.,t*.62+s)))*(.74+.38*vn(vec2(X*7.3-s*5.,t*1.5)))*e;
   float n=vn(vec2(X*5.2+s*7.,y*3.1-t*2.5))*.62+vn(vec2(X*11.+s*3.,y*6.8-t*4.4))*.38;
   float d=H-y+(n-.5)*(.16+.46*y);
   float a=smoothstep(.0,.15+.10*y,d)*smoothstep(0.,.05,y+.02)*smoothstep(1.,.86,abs(x))*smoothstep(1.,.88,y);
   float k=clamp(d/max(H,.12)*1.05+(n-.5)*.55-y*.12,0.,1.12);
   /* holes torn in it higher up */
   a*=mix(1.,smoothstep(.20,.46,n),smoothstep(.15,.75,y));
   vec3 c=ramp(k)*a*flick*f.w;
   for(int i=0;i<3;i++){float q=float(i)+s*4.,v=.32+.2*fract(q*7.13),yy=fract(t*v+q*.37),nn=floor(t*v+q*.37),xx=(h21(vec2(nn,q))-.5)*1.1+sin(yy*7.+q)*.07;float r=length(vec2((x-xx)*f.z*.5,y-yy*.98));c+=vec3(1.,.55,.16)*smoothstep(.013,.003,r)*(1.-yy)*1.3;}
   gl_FragColor=vec4(c,a*.78);}`}));
function fireAt(g,x,y,z,rot,w,h,o){o=o||{};const P_=[],U=[],F=[],I=[],r=w/h,sd=hash2(Math.round(x*17),Math.round(z*13))*9;
  const quad=(a,b,c,d,k,s,ra,st)=>{const i=P_.length/3;P_.push(...a,...b,...c,...d);U.push(0,0,1,0,1,1,0,1);for(let j=0;j<4;j++)F.push(k,s,ra,st);I.push(i,i+1,i+2,i,i+2,i+3);},gl=o.glow??1,W=w/2;
  if(o.round){quad([-w*1.9,.012,w*1.9],[w*1.9,.012,w*1.9],[w*1.9,.012,-w*1.9],[-w*1.9,.012,-w*1.9],2,sd,1,.30*gl);
    quad([-W*.95,.03,W*.95],[W*.95,.03,W*.95],[W*.95,.03,-W*.95],[-W*.95,.03,-W*.95],1,sd,1,1);
    const n=o.round;for(let i=0;i<n;i++){const a=i/n*Math.PI+.3,k=.78+.22*((i*7)%3)/2,X=Math.cos(a)*W*k,Z=Math.sin(a)*W*k;quad([-X,0,-Z],[X,0,Z],[X,h*k,Z],[-X,h*k,-Z],0,sd+i*1.7,r,.62);}}
  else{const D=Math.min(.16,w*.18);
    /* light on the chimney back, and out across the hearth */
    quad([-w*.86,-h*.25,-D*1.25],[w*.86,-h*.25,-D*1.25],[w*.86,h*1.25,-D*1.25],[-w*.86,h*1.25,-D*1.25],2,sd,1,.34*gl);
    if(gl)quad([-w*1.25,-y+(o.floor??.062),w*1.75],[w*1.25,-y+(o.floor??.062),w*1.75],[w*1.25,-y+(o.floor??.062),-w*.1],[-w*1.25,-y+(o.floor??.062),-w*.1],2,sd+2,1,.42*gl);
    if(!o.noEmbers)quad([-W*.92,.012,D*1.3],[W*.92,.012,D*1.3],[W*.92,.012,-D*1.1],[-W*.92,.012,-D*1.1],1,sd,w/(D*2.4),1);
    quad([-W*.92,0,-D*.7],[W*.92,0,-D*.7],[W*.92,h,-D*.7],[-W*.92,h,-D*.7],0,sd+1.3,r,.80);quad([-W,0,0],[W,0,0],[W,h*.92,0],[-W,h*.92,0],0,sd+4.1,r,.86);quad([-W*.72,0,D*.8],[W*.72,0,D*.8],[W*.72,h*.52,D*.8],[-W*.72,h*.52,D*.8],0,sd+7.9,r*1.4,.80);}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('aF',new THREE.Float32BufferAttribute(F,4));G.setIndex(I);
  const m=new THREE.Mesh(G,fireMat());m.position.set(x,y,z);m.rotation.y=rot||0;m.renderOrder=3;g.add(m);m.userData.loud=clamp(w*.75,.25,1);FIRES.push(m);return m;}
/* the same, standing in a piece of furniture that's being built: b.at's own space, into the room's group */
function fireIn(b,x,y,z,w,h,o){const g=b.fg;if(!g)return false;const m=b.m;if(m)fireAt(g,x*m.co+z*m.si+m.x,y+m.y,-x*m.si+z*m.co+m.z,Math.atan2(m.si,m.co),w,h,o);else fireAt(g,x,y,z,0,w,h,o);return true;}
/* the crackle of the nearest one, when you're on foot near it */
const _fireP=new THREE.Vector3();
function fireTick(dt){const S=FIRESND;if((S.t-=dt)>0)return;S.t=.4;let v=0;if(P.foot)for(const m of FIRES){let o=m;while(o&&o.visible)o=o.parent;if(o)continue;m.getWorldPosition(_fireP);if(Math.abs(_fireP.y-(FT.y||0))>2.6)continue;const d=Math.hypot(_fireP.x-FT.x,_fireP.z-FT.z);v=Math.max(v,m.userData.loud*clamp(1.1-d/6.5,0,1));}
  if(!v&&!S.v||!audio||!audio.L)return;if(!S.l){if(!SFX['stove-loop'])return;S.l=loopLayer('stove-loop');if(!S.l)return;}S.v=v;S.l.g.gain.setTargetAtTime(W.mute?0:v*.5,audio.ac.currentTime,.3);}
