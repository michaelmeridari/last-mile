/* ---------- the pyramid's own workshop ----------
   Everything the pyramid is made with: its stone and the light on it, the carved signs, the feet you jump with in there, and the few
   characters two riders send each other about it. Outside: js/ttpyramid.js. Halls and passages: js/ttpyrin.js. Puzzles: js/ttpuzzles.js.
   Always there, for the notebook, the rewards and the saves: js/ttpyrbook.js and js/ttpyrgear.js.

     TY            where it stands. Everything inside is worked out in metres from the middle of its floor (tyG is a group standing there)
     tyFrame       a direction out of the central hall. Each chamber is built in its own: z 0 is its door, -z is further in, x to the right
     TYR           the rooms: {k,f,bb,S,D,U,L,...}. S: solid things that stay put, D: ones that move, U: things to use, L: lamps
     tySol, tyDyn  something solid. on(): is it there at the moment. safe: a ledge you come back to. top(x,z): a sloping one
     TYM           you, inside: tyMove() is the whole of walking and jumping in there. main.js's own feet are left out of it while TYM.in
     TYQ           the run: which lights are home, how every puzzle stands. tyPut(field,value) changes it for both of you
     tyT()         the clock everything moves by: seconds, the same for both of you */
const TY={X:TTSITES.pyramid.x,Z:TTSITES.pyramid.z,Y:TTSITES.pyramid.y+.06,CZ:77.2,built:false,near:false,g:null};
const TYC={st:0xb9a27c,st2:0xa58e6a,dk:0x7d6a50,pale:0xd2bf98,teal:0x2f9a8e,red:0xa8432c,gold:0xd8a63c,wood:0x7a5636,leaf:0x4c7a34,leaf2:0x6f9a40,root:0x6b5238,glow:0x8ff0d0,warm:0xffc46a};
const tyT=()=>clockS();
const tyH=(a,b)=>{const v=Math.sin(a*127.1+(b||0)*311.7+17.3)*43758.5453;return v-Math.floor(v);};

/* ================= the signs ================= */
/* sixteen of them, by number. The first four are the ones on the canyon wall too (TKGLYPH in ttkayak.js) */
const TYSIGN=['sun','heron','wave','hand','frog','leaf','moon','star','fish','snail','rain','hill','cat','two','ring','eye'],tySg=k=>TYSIGN.indexOf(k);
function tyDrawSign(g,k,x,y,s,w){g.save();g.translate(x,y);g.scale(s,s);g.lineWidth=w||9;g.lineCap=g.lineJoin='round';const L=(...a)=>{g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke();},O=(x,y,r,f)=>{g.beginPath();g.arc(x,y,r,0,7);f?g.fill():g.stroke();},E=(x,y,a,b,r)=>{g.beginPath();g.ellipse(x,y,a,b,r||0,0,7);g.stroke();},Q=(...a)=>{g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=4)g.quadraticCurveTo(a[i],a[i+1],a[i+2],a[i+3]);g.stroke();};
  ({sun(){O(0,0,20);for(let j=0;j<8;j++){const a=j*.785;L(Math.cos(a)*31,Math.sin(a)*31,Math.cos(a)*46,Math.sin(a)*46);}},
    heron(){L(-10,48,-10,16);L(6,48,6,16);E(-2,4,27,13,-.3);L(20,-5,9,-24,21,-41,44,-32);},
    wave(){for(const o of[-26,2,30]){g.beginPath();for(let j=0;j<=20;j++){const X=-44+j*4.4,Y=o+Math.sin(j*.63)*10;j?g.lineTo(X,Y):g.moveTo(X,Y);}g.stroke();}},
    hand(){L(-18,47,-20,5,-38,-13);for(let j=0;j<4;j++)L(-13+j*12,5,-16+j*14,-40+Math.abs(j-1.4)*5);L(25,47,27,5);L(-13,47,22,47);},
    frog(){E(0,10,30,23);O(-19,-20,11);O(19,-20,11);O(-19,-20,2,1);O(19,-20,2,1);Q(-16,10,0,24,16,10);L(-29,18,-46,2,-46,30);L(29,18,46,2,46,30);L(-18,31,-30,46);L(18,31,30,46);},
    leaf(){Q(0,-46,36,-10,0,30);Q(0,-46,-36,-10,0,30);L(0,-30,0,46);for(const y of[-14,2]){L(0,y+10,14,y-3);L(0,y+10,-14,y-3);}},
    moon(){g.beginPath();g.arc(4,0,40,.75,5.53);g.stroke();g.beginPath();g.arc(22,0,31,1.28,5.0);g.stroke();},
    star(){g.beginPath();for(let j=0;j<=10;j++){const a=j*.6283-1.5708,r=j%2?18:46;j?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r);}g.stroke();},
    fish(){Q(-22,0,8,-36,42,0);Q(-22,0,8,36,42,0);L(-22,0,-46,-20,-46,20,-22,0);O(22,-5,3,1);Q(4,-13,-6,0,4,13);},
    snail(){g.beginPath();for(let j=0;j<=44;j++){const a=j*.31,r=27-j*.55,X=-4+Math.cos(a)*r,Y=-4+Math.sin(a)*r;j?g.lineTo(X,Y):g.moveTo(X,Y);}g.stroke();L(-42,32,34,32);Q(23,4,26,30,44,4);L(42,4,34,-14);L(46,4,50,-14);},
    rain(){for(const[a,b]of[[-24,-14],[24,-14],[0,20]]){Q(a,b-28,a+22,b+16,a,b+18);Q(a,b-28,a-22,b+16,a,b+18);}},
    hill(){L(-48,40,-48,18,-32,18,-32,-4,-16,-4,-16,-26,16,-26,16,-4,32,-4,32,18,48,18,48,40,-48,40);O(0,-44,5,1);},
    cat(){O(0,6,34);L(-32,-6,-32,-42,-10,-26);L(32,-6,32,-42,10,-26);L(-18,2,-8,2);L(8,2,18,2);Q(-12,20,-5,28,0,20,5,28,12,20);O(0,13,3,1);},
    two(){for(const s of[-1,1]){O(s*20,-26,11);L(s*20,-12,s*20,20);L(s*20,20,s*30,46);L(s*20,20,s*11,46);L(s*20,0,s*38,14);}L(-20,2,0,12,20,2);},
    ring(){O(0,0,42);O(0,0,26);O(0,0,9,1);},
    eye(){Q(-46,0,0,-40,46,0);Q(-46,0,0,40,46,0);O(0,0,13);O(0,0,4,1);}})[k]();g.restore();}
let _tySg=null;const tySignTex=()=>_tySg||(_tySg=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);TYSIGN.forEach((k,i)=>{const x=(i%4+.5)*256,y=((i>>2)+.5)*256;for(const[w,v]of[[17,60],[13,140],[9,255]]){g.strokeStyle=g.fillStyle=`rgb(${v},${v},${v})`;tyDrawSign(g,k,x,y,1.9,w);}});const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.generateMipmaps=true;return t;})());

/* ================= stone, and the light on it =================
   One shader for everything in there. Each corner says what it's made of (mq.x): 0 laid blocks, 1 one smooth stone, 2 wood, 3 leaf, 4 gold,
   5 something that shines by itself, 6 inlay, 7 plain, 8 a carved sign, 9 trodden earth. The tenths are which switch it's on: TYU.uG, 0 always
   on at full. Lamps are a short list for each room, worked out for every dot on the screen, so nothing is ever baked in and any of them can move. */
const TYN=12;
const TYU={uT:FX.time,uS:{get value(){return tySignTex();}}};
const TY_LIGHT=`uniform vec4 uL[${TYN}];uniform vec3 uC[${TYN}];uniform vec3 uA,uAg,uF,uCam;uniform float uFd,uT;`;
const TY_FRAG=PHOTO_GL+GLSL_NOISE+TY_LIGHT+`uniform float uG[10],uMoss,uWet;uniform sampler2D uS;varying vec3 vP,vNo,vN,vW,vC,vM;varying float vI;
void main(){vec3 n=normalize(vN),no=normalize(vNo);if(!gl_FrontFacing){n=-n;no=-no;}
 float code=floor(vM.x+.01);int gi=int(floor(fract(vM.x+.001)*10.+.5));float gl=gi==0?1.:uG[gi];vec3 a=vC,V=-vW;float D=length(V);V/=D;
 float fl=step(.7,abs(no.y)),sp=.05,sh=14.,h=0.,tr=0.;vec3 em=vec3(0.);
 vec2 q=fl>.5?vP.xz:vec2(dot(vP.xz,vec2(-no.z,no.x)/max(.01,length(no.xz))),vP.y);if(code>.5&&code<1.5&&fl<.5)q=abs(no.x)>abs(no.z)?vP.zy:vP.xy;float px=max(length(dFdx(q)),length(dFdy(q))),far=smoothstep(.10,.02,px);
 float n1=vn(q*2.3+vI*17.),n2=mix(.5,vn(q*9.7+3.),far);
 if(code<.5){vec2 sz=fl>.5?vec2(1.55,1.55):vec2(1.62,.81);float row=floor(q.y/sz.y);vec2 b=vec2(q.x/sz.x+.5*mod(row,2.)+.21*sin(row*3.7),q.y/sz.y),id=floor(b),f=fract(b);float r=h21(id+vI*7.);vec2 e=min(f,1.-f)*sz;
   float d=min(e.x,e.y)-.008-.030*n2,j=smoothstep(-.5*px,.05+px,d);h=j*.055+n2*.016+n1*.02;a*=mix(.52,1.,j)*(.80+.34*r)*(.78+.34*n1+.12*n2);sp=.05+.05*r;}
 else if(code<1.5){h=n1*.012+n2*.012;a*=.80+.24*n1+.12*n2;sp=.09;}
 else if(code<2.5){float g=vn(vec2(q.x*2.,q.y*26.)+vI*9.);h=g*.006;a*=.72+.42*g;}
 else if(code<3.5){a*=.8+.3*n1;tr=.55;sp=.10;sh=22.;}
 else if(code<4.5){a*=.85+.2*n1;sp=.9;sh=30.;h=n2*.006;}
 else if(code<5.5){float pu=.90+.10*sin(uT*1.7+vP.x*2.+vP.z);em=a*gl*pu*1.15;a*=.25+.35*gl;}
 else if(code<6.5){vec2 b=fract(q*7.);float j=smoothstep(.03,.10,min(min(b.x,1.-b.x),min(b.y,1.-b.y)));a*=mix(1.,mix(.55,1.,j)*(.75+.5*h21(floor(q*7.))),far);h=j*.004;sp=.5;sh=40.;}
 else if(code<7.5){a*=.9+.14*n1;}
 else if(code<8.5){float t=texture2D(uS,vM.yz).r;h=n1*.014+n2*.012-t*.050;a*=(.82+.22*n1+.12*n2)*(1.-.62*t);if(gi>0)em=vec3(.38,1.,.80)*t*gl;sp=.08;}
 else{h=n1*.05+n2*.03;a*=.65+.55*n1;}
 /* the grain of the real thing: cut stone, boards, trodden earth */
 if(uPhK>.01){vec2 k=q+vI*3.7;if(code<1.5||code>7.5&&code<8.5)phM(a,k,3,code<.5?1.5:1.25);else if(code<2.5)phM(a,k.yx,2,1.);else if(code>8.5)phM(a,k,5,1.);h+=gBp*uPhK*1.6;}
 if(uMoss>0.&&code!=5.&&code!=3.&&code!=4.&&code!=6.){float m=smoothstep(.62,.86,vn(vP.xz*.55+vP.y*.31)+.22*no.y+.30*vn(q*3.7)-.12)*uMoss*(code==8.?.35:1.);a=mix(a,vec3(.17,.25,.085)*(.7+.7*n2),m*.85);h+=m*.02;}
 if(uWet>-50.){float w=smoothstep(.9,.0,vW.y+uCam.y-uWet);a*=1.-.45*w;sp+=.35*w;}
 if(far>.02){vec3 dx=dFdx(vW),dy=dFdy(vW),r1=cross(dy,n),r2=cross(n,dx);float dt=dot(dx,r1);if(abs(dt)>1e-13){vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2)/abs(dt);float gm=length(g);n=normalize(n-g*far*1.6*mix(.30,1.,smoothstep(.0012,.007,px))*min(1.,1.1/max(gm,.001)));}}
 vec3 c=a*mix(uAg,uA,.5+.5*n.y);
 for(int i=0;i<${TYN};i++){vec4 l=uL[i];if(l.w<=0.)continue;vec3 d=l.xyz-vW;float m=length(d);if(m>l.w)continue;d/=m;float k=1.-m/l.w;k=k*k/(1.+m*m*.045);float nl=dot(n,d);float df=max(nl*.82+.18,0.)+tr*max(-nl,0.);
   c+=uC[i]*k*(a*df+sp*pow(max(dot(n,normalize(d+V)),0.),sh)*step(0.,nl));}
 c+=em;c=mix(c,uF,1.-exp(-D*D*uFd));c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-.8)*.8);gl_FragColor=vec4(c,1.);}`;
const TY_VERT=`varying vec3 vPH;varying float vPL;attribute vec3 mq;varying vec3 vP,vNo,vN,vW,vC,vM;varying float vI;uniform vec3 uO;
void main(){vec4 p=vec4(position,1.);vec3 m=normal;vP=position;vPH=position;vPL=1.;vNo=normal;vC=color;vM=mq;vI=0.;
#ifdef USE_INSTANCING
 vI=fract(dot(instanceMatrix[3].xyz,vec3(.137,.371,.219)));p=instanceMatrix*p;m=mat3(instanceMatrix)*m;
#endif
 gl_Position=projectionMatrix*modelViewMatrix*p;p=modelMatrix*p;vW=p.xyz-cameraPosition;vN=mat3(modelMatrix)*m;}`;
/* a room's own copy: same program, its own lamps */
function tyMats(o){o=o||{};const A=new THREE.Color(o.a===undefined?0x3a3a3c:o.a).multiplyScalar(o.dim||1.45),G=new THREE.Color(o.ag===undefined?0x2a2420:o.ag).multiplyScalar(o.dim||1.45),F=new THREE.Color(o.f===undefined?0x0c0f12:o.f);
  const u={...PHOTO.u,uL:{value:Array.from({length:TYN},()=>new THREE.Vector4(0,0,0,0))},uC:{value:Array.from({length:TYN},()=>new THREE.Vector3())},uA:{value:new THREE.Vector3(A.r,A.g,A.b)},uAg:{value:new THREE.Vector3(G.r,G.g,G.b)},uF:{value:new THREE.Vector3(F.r,F.g,F.b)},uCam:{value:new THREE.Vector3()},uFd:{value:o.fd||.00035},uT:FX.time,uG:{value:new Float32Array(10).fill(0)},uMoss:{value:o.moss===undefined?.7:o.moss},uWet:{value:-99},uS:{value:tySignTex()}};
  const m=new THREE.ShaderMaterial({uniforms:u,vertexColors:true,vertexShader:TY_VERT,fragmentShader:phLean(TY_FRAG),side:THREE.DoubleSide});m.extensions.derivatives=true;
  const w=new THREE.ShaderMaterial({uniforms:Object.assign({uW:{value:new THREE.Vector3(...(o.water||[.03,.13,.13]))},uO1:{value:o.clear===undefined?.80:o.clear}},u),transparent:true,depthWrite:false,vertexShader:'varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:GLSL_NOISE+TY_LIGHT+`uniform vec3 uW;uniform float uO1;varying vec3 vW;float w1(vec2 p){return vn(p*1.3+vec2(uT*.31,uT*.17))*.6+vn(p*3.1-vec2(uT*.4,-uT*.23))*.4;}
    void main(){vec2 p=vW.xz+uCam.xz;float e=.06,h=w1(p);vec3 V=-vW;float D=length(V);V/=D;vec3 n=normalize(vec3((h-w1(p+vec2(e,0.)))*1.1,1.,(h-w1(p+vec2(0.,e)))*1.1));if(V.y<0.)n=-n;float fr=pow(1.-max(dot(n,V),0.),4.);vec3 c=uW*(uA+uAg*.4)*3.;vec3 R=reflect(-V,n);
    for(int i=0;i<${TYN};i++){vec4 l=uL[i];if(l.w<=0.)continue;vec3 d=l.xyz-vW;float m=length(d);d/=m;float k=max(0.,1.-m/(l.w*1.5));k*=k;c+=uC[i]*k*(uW*.9*max(d.y,0.)+pow(max(dot(R,d),0.),60.)*1.6+pow(max(dot(R,d),0.),8.)*.10*(.3+fr));}
    c+=uA*fr*.8;c=mix(c,uF,1.-exp(-D*D*uFd));gl_FragColor=vec4(c,mix(uO1,1.,fr*.7));}`});w.extensions.derivatives=true;
  return{u,m,w};}
/* the builder: GB with a few more shapes (TyG, ttpyrgear.js), and each corner knows what it's made of */
class TyB extends TyG{constructor(){super();this.q=[];this.mt=0;this.uv=null;}
  v(x,y,z,nx,ny,nz,c,fa,fb){const u=this.uv;u?this.q.push(this.mt,u[this.ui%4][0],u[this.ui++%4][1]):this.q.push(this.mt,0,0);return super.v(x,y,z,nx,ny,nz,c,fa,fb);}
  st(m){this.mt=m;return this;}
  build(){const g=super.build();g.setAttribute('mq',new THREE.Float32BufferAttribute(this.q,3));this.q=null;return g;}
  /* a block with its edges knocked off. e: how much */
  blk(x0,y0,z0,x1,y1,z1,c,e,bot){e=e===undefined?.05:e;const w=Math.min(x1-x0,z1-z0,y1-y0)*.4;e=Math.min(e,w);const R=(i)=>[[x0+i+e,z1-i],[x1-i-e,z1-i],[x1-i,z1-i-e],[x1-i,z0+i+e],[x1-i-e,z0+i],[x0+i+e,z0+i],[x0+i,z0+i+e],[x0+i,z1-i-e]],A=R(0),B=R(e),q=(P,a,Q,b)=>{for(let i=0;i<8;i++){const j=(i+1)%8;this.quad([P[i][0],a,P[i][1]],[P[j][0],a,P[j][1]],[Q[j][0],b,Q[j][1]],[Q[i][0],b,Q[i][1]],c);}},cap=(P,y,up)=>{const l=up?P:P.slice().reverse();this.quad([l[7][0],y,l[7][1]],[l[0][0],y,l[0][1]],[l[5][0],y,l[5][1]],[l[6][0],y,l[6][1]],c);this.quad([l[0][0],y,l[0][1]],[l[1][0],y,l[1][1]],[l[4][0],y,l[4][1]],[l[5][0],y,l[5][1]],c);this.quad([l[1][0],y,l[1][1]],[l[2][0],y,l[2][1]],[l[3][0],y,l[3][1]],[l[4][0],y,l[4][1]],c);};
    if(bot){q(B,y0,A,y0+e);cap(B,y0,false);q(A,y0+e,A,y1-e);}else q(A,y0,A,y1-e);q(A,y1-e,B,y1);cap(B,y1,true);return this;}
  /* a carved sign: middle, size, which way it faces (yaw 0: +z; or up: flat on the ground), which switch lights it. In its own frame of stone */
  sign(k,x,y,z,s,ry,c,o){o=o||{};const i=typeof k==='number'?k:tySg(k),u=(i%4)/4,v=1-(i>>2)/4,h=s/2,co=Math.cos(ry||0),si=Math.sin(ry||0),d=o.d===undefined?.06:o.d,e=.003,m=this.mt,F=o.up?(a,b,q)=>[x+a*co-b*si,y+q,z-a*si-b*co]:(a,b,q)=>[x+a*co+q*si,y+b,z-a*si+q*co];const U=[[u+e,v-.25+e],[u+.25-e,v-.25+e],[u+.25-e,v-e],[u+e,v-e]];const g=o.g||0,f=o.f===undefined?.09:o.f,H=h+f;c=c===undefined?TYC.pale:c;
    if(f>0){this.mt=1;this.quad(F(-H,-H,0),F(H,-H,0),F(h,-h,d),F(-h,-h,d),c);this.quad(F(H,-H,0),F(H,H,0),F(h,h,d),F(h,-h,d),c);this.quad(F(H,H,0),F(-H,H,0),F(-h,h,d),F(h,h,d),c);this.quad(F(-H,H,0),F(-H,-H,0),F(-h,-h,d),F(-h,h,d),c);}
    this.mt=8+g/10;this.uv=U;this.ui=0;this.quad(F(-h,-h,d),F(h,-h,d),F(h,h,d),F(-h,h,d),c);this.uv=null;this.mt=m;return this;}}
/* a hanging or creeping root: through these points, r thick */
function tyRoot(b,L,r,c,o){o=o||{};const cv=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(...p))),n=o.n||L.length*3,P_=cv.getPoints(n),m=b.mt;b.st(o.mt===undefined?7:o.mt);for(let i=1;i<=n;i++){const t0=(i-1)/n,t1=i/n,R=t=>r*(1-(o.taper===undefined?.6:o.taper)*t)*(1+.12*Math.sin(t*19+r*40)),a=P_[i-1],e=P_[i];b.tube([a.x,a.y,a.z],[e.x,e.y,e.z],R(t0),R(t1),o.s||7,c||TYC.root);}b.st(m);}
/* a spray of leaves */
function tyLeaves(b,x,y,z,s,n,r,o){o=o||{};const m=b.mt;b.st(3);for(let k=0;k<n;k++){const a=o.a!==undefined?o.a+(r()-.5)*2.4:r()*6.283,l=s*(.6+r()*.6),w=l*.20,u=(o.up||0)+.25+r()*.5,d=o.drop||.9,C=r()<.5?TYC.leaf:TYC.leaf2,ca=Math.cos(a),sa=Math.sin(a);let p=null;for(let i=0;i<=3;i++){const t=i/3,q=l*t,Y=y+l*(u*t-d*t*t),W=w*Math.sin(Math.PI*Math.min(1,.12+t*.88));const A=[x+ca*q-sa*W,Y-W*.3,z+sa*q+ca*W],M=[x+ca*q,Y,z+sa*q],B=[x+ca*q+sa*W,Y-W*.3,z+sa*q-ca*W];if(p){b.quad(p[0],A,M,p[1],C);b.quad(p[1],M,B,p[2],C);}p=[A,M,B];}}b.st(m);}

/* ================= rooms ================= */
const TYR=[],TYB={};      /* the rooms in order; the same by name */
/* out of the hall by angle a, its door d metres from the middle, floor at y */
function tyFrame(a,d,y){const co=Math.cos(a),si=Math.sin(a);return{a,co,si,x:-si*d,z:-co*d,y:y||0,
  L(p,o){const u=p.x-this.x,v=p.z-this.z;o.x=u*this.co-v*this.si;o.z=u*this.si+v*this.co;o.y=p.y-this.y;return o;},W(p,o){const x=p.x*this.co+p.z*this.si+this.x,z=-p.x*this.si+p.z*this.co+this.z;o.x=x;o.z=z;o.y=p.y+this.y;return o;}};}
function tyRoom(k,f,bb,o){const R=Object.assign({k,f,bb,S:[],D:[],U:[],L:[],g:new THREE.Group(),n:TYR.length,water:null,start:[0,0,-2,0],ready:false},o);R.mt=tyMats(R.look);R.g.position.set(f.x,f.y,f.z);R.g.rotation.y=f.a;R.g.visible=false;TYR.push(R);TYB[k]=R;return R;}
const tySol=(R,x0,x1,z0,z1,y0,y1,o)=>{const s=Object.assign({x:(x0+x1)/2,z:(z0+z1)/2,hx:Math.abs(x1-x0)/2,hz:Math.abs(z1-z0)/2,y0,y1,R},o);R.S.push(s);return s;};
const tyCyl=(R,x,z,r,y0,y1,o)=>{const s=Object.assign({x,z,r,hx:r,hz:r,y0,y1,R},o);R.S.push(s);return s;};
/* one that moves: it has x, y1 (the top) and z changed every frame by its room. h: how thick */
function tyDyn(R,x,z,hx,hz,y1,h,o){const s=Object.assign({x,z,hx,hz,y1,y0:y1-h,h,px:x,py:y1,pz:z,vx:0,vy:0,vz:0,dyn:true,R},o);R.D.push(s);return s;}
/* a mesh in a room: g a builder or a geometry. w: it's water */
function tyMesh(R,g,o){o=o||{};const m=new THREE.Mesh(g.isBufferGeometry?g:g.build(),o.mat||(o.w?R.mt.w:R.mt.m));if(!o.mv)m.matrixAutoUpdate=false;if(o.w)m.renderOrder=2;(o.p||R.g).add(m);if(o.at){m.position.set(...o.at);}if(!o.mv)m.updateMatrix();return m;}
const tyInst=(R,g,n)=>{const m=new THREE.InstancedMesh(g.isBufferGeometry?g:g.build(),R.mt.m,n);m.frustumCulled=false;m.count=n;R.g.add(m);return m;};
/* flat water over a rectangle, at y */
function tyPool(R,x0,x1,z0,z1,y){const g=new THREE.PlaneGeometry(x1-x0,z1-z0,1,1);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,R.mt.w);m.position.set((x0+x1)/2,y,(z0+z1)/2);m.renderOrder=2;R.g.add(m);return m;}
/* a lamp: where (in the room's own frame), colour, how far it reaches, how bright, how much it flickers */
function tyLamp(R,x,y,z,c,r,k,fl){const l={x,y,z,c:new THREE.Color(c),r,k,fl:fl||0,on:1,p:R.L.length*2.7+R.n};R.L.push(l);return l;}
const _tyo={x:0,y:0,z:0},_tyLs=[];
/* the twelve that matter most from where you are, written into the room's shader every frame */
function tyLight(R,ex,ey,ez){const u=R.mt.u,t=FX.time.value;u.uCam.value.set(ex-TY.X,ey-TY.Y,ez-TY.Z);_tyLs.length=0;for(const l of R.L){if(l.on<=.004)continue;R.f.W(l,_tyo);l.wx=_tyo.x+TY.X;l.wy=_tyo.y+TY.Y;l.wz=_tyo.z+TY.Z;l.d=Math.hypot(l.wx-ex,l.wy-ey,l.wz-ez)-l.r*.6;_tyLs.push(l);}
  if(_tyLs.length>TYN)_tyLs.sort((a,b)=>a.d-b.d);for(let i=0;i<TYN;i++){const l=_tyLs[i],v=u.uL.value[i];if(!l){v.w=0;continue;}/* the furthest fade rather than pop */const k=l.k*l.on*(l.fl?1-l.fl*(.5+.5*Math.sin(t*11.3+l.p)*Math.sin(t*7.1+l.p*2)+.25*Math.sin(t*23+l.p)):1)*(i>=TYN-3&&_tyLs.length>TYN?clamp((_tyLs[Math.min(_tyLs.length-1,TYN)].d-l.d)/4,0,1):1);v.set(l.wx-ex,l.wy-ey,l.wz-ez,l.r);u.uC.value[i].set(l.c.r*k,l.c.g*k,l.c.b*k);}}

/* ---- walls ----
   o: {x0,x1,z0,z1,y0,y1, doors:[[side,at,half width,height]], c, no:'nsew' sides left out, fr: signs round the top, step: metres between pilasters}. Side n is z0, s is z1.
   Solid walls half a metre thick or more, a foot, pilasters, a carved band, and a ceiling that steps in as it goes up (ceil: how many steps; 0 none) */
function tyShell(R,b,o){const{x0,x1,z0,z1,y0,y1}=o,c=o.c||TYC.st,D=o.doors||[],T=o.t||.8,no=o.no||'',ci=o.ceil===undefined?3:o.ceil,si=o.si||.55,sh=o.sh||.7,wy=y1-ci*sh,fr=o.fr===undefined?1:o.fr;
  const side=(k,a0,a1,P,n)=>{if(no.includes(k))return;const L=D.filter(d=>d[0]===k).sort((p,q)=>p[1]-q[1]);let a=a0;const face=(u,v,s,t)=>{if(v-u<.01||t-s<.01)return;const A=P(u,0),B=P(v,0);n>0?b.quad([A[0],s,A[1]],[B[0],s,B[1]],[B[0],t,B[1]],[A[0],t,A[1]],c):b.quad([B[0],s,B[1]],[A[0],s,A[1]],[A[0],t,A[1]],[B[0],t,B[1]],c);},
      sol=(u,v)=>{if(v-u<.02)return;const A=P(u,0),B=P(v,-T);tySol(R,Math.min(A[0],B[0]),Math.max(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[1],B[1]),y0-6,y1+2);},
      bk=(u,v,s,t,d,e,col)=>{const A=P(u,-.05),B=P(v,d);b.blk(Math.min(A[0],B[0]),s,Math.min(A[1],B[1]),Math.max(A[0],B[0]),t,Math.max(A[1],B[1]),col||TYC.st2,e===undefined?.05:e,true);};
    b.st(0);const parts=[];for(const d of L){const u=d[1]-d[2],v=d[1]+d[2];face(a,u,y0,wy);sol(a,u);parts.push([a,u]);face(u,v,y0+d[3],wy);{const A=P(u,0),B=P(v,-T);R.S.push({x:(A[0]+B[0])/2,z:(A[1]+B[1])/2,hx:Math.abs(A[0]-B[0])/2,hz:Math.abs(A[1]-B[1])/2,y0:y0+d[3],y1:y1+2,R});}a=v;
      /* the way through: its sides, its top, and big stones round it */
      b.st(0);const q=(A,B,s,t)=>b.quad([A[0],s,A[1]],[B[0],s,B[1]],[B[0],t,B[1]],[A[0],t,A[1]],c);q(P(u,0),P(u,-T),y0,y0+d[3]);q(P(v,-T),P(v,0),y0,y0+d[3]);{const A=P(u,0),B=P(v,0),C=P(v,-T),E=P(u,-T);b.quad([A[0],y0+d[3],A[1]],[B[0],y0+d[3],B[1]],[C[0],y0+d[3],C[1]],[E[0],y0+d[3],E[1]],c);}
      b.st(1);for(const e of[-1,1]){let y=y0;for(let k=0;k<3;k++){const h=d[3]/3,w=.42+(k%2)*.16,E=e<0?[u-w,u-.02]:[v+.02,v+w];bk(E[0],E[1],y+.01,y+h-.01,.17,.05,k%2?TYC.st2:TYC.pale);y+=h;}}bk(u-.75,v+.75,y0+d[3]+.02,y0+d[3]+.62,.24,.08,TYC.pale);bk(u-.3,v+.3,y0+d[3]+.64,y0+d[3]+.9,.16,.06,TYC.st2);if(d[4]!==undefined&&d[4]!==null){const A=P((u+v)/2,.25);b.sign(d[4],A[0],y0+d[3]+.32,A[1],.46,k==='n'?0:k==='s'?Math.PI:k==='e'?-Math.PI/2:Math.PI/2,TYC.pale,{f:.03,d:.02,g:d[5]||0});}}
    face(a,a1,y0,wy);sol(a,a1);parts.push([a,a1]);b.st(1);
    for(const[u,v]of parts){if(v-u<.7)continue;bk(u,v,y0,y0+.42,.16,.07,TYC.dk);bk(u,v,y0+.44,y0+.60,.09,.04,TYC.st2);const n_=Math.max(1,Math.round((v-u)/(o.step||3.8)));for(let i=0;i<=n_;i++){const m=lerp(u+.30,v-.30,i/n_);if(n_===1&&v-u<1.6&&i)break;bk(m-.28,m+.28,y0+.6,wy-1.12,.20,.07,TYC.st2);bk(m-.38,m+.38,wy-1.12,wy-.86,.30,.07,TYC.pale);}
      }if(fr){bk(a0,a1,wy-.86,wy-.74,.22,.03,TYC.pale);bk(a0,a1,wy-.12,wy,.30,.04,TYC.pale);const N=Math.max(1,Math.round((a1-a0)/.95)),S=o.signs||[2,4,2,14];for(let i=0;i<N;i++){const m=a0+(i+.5)*(a1-a0)/N,A=P(m,.03);b.sign(S[i%S.length],A[0],wy-.43,A[1],.46,k==='n'?0:k==='s'?Math.PI:k==='e'?-Math.PI/2:Math.PI/2,i%2?TYC.st:TYC.pale,{d:.05,f:.05,g:o.fg||0});}}};
  side('n',x0,x1,(a,d)=>[a,z0+d],1);side('s',x0,x1,(a,d)=>[a,z1-d],-1);side('w',z0,z1,(a,d)=>[x0+d,a],-1);side('e',z0,z1,(a,d)=>[x1-d,a],1);
  /* the ceiling: rings of big stones, each reaching in over the last */
  if(ci){b.st(0);let i=0;for(let k=0;k<ci;k++){const y=wy+k*sh,e=k*si,f=(k+1)*si,X0=x0+e,X1=x1-e,Z0=z0+e,Z1=z1-e,U0=x0+f,U1=x1-f,V0=z0+f,V1=z1-f;/* underside of the next, then its face */
      b.quad([X0,y,Z0],[X1,y,Z0],[U1,y,V0],[U0,y,V0],TYC.st2);b.quad([X1,y,Z1],[X0,y,Z1],[U0,y,V1],[U1,y,V1],TYC.st2);b.quad([X0,y,Z1],[X0,y,Z0],[U0,y,V0],[U0,y,V1],TYC.st2);b.quad([X1,y,Z0],[X1,y,Z1],[U1,y,V1],[U1,y,V0],TYC.st2);
      b.quad([U0,y,V0],[U1,y,V0],[U1,y+sh,V0],[U0,y+sh,V0],c);b.quad([U1,y,V1],[U0,y,V1],[U0,y+sh,V1],[U1,y+sh,V1],c);b.quad([U0,y,V1],[U0,y,V0],[U0,y+sh,V0],[U0,y+sh,V1],c);b.quad([U1,y,V0],[U1,y,V1],[U1,y+sh,V1],[U1,y+sh,V0],c);}
    const f=ci*si,H=o.holes||[];/* and a lid, with a slot or two for the light to come down */{const U0=x0+f,U1=x1-f,V0=z0+f,V1=z1-f,xs=[U0,U1],zs=[V0,V1];for(const h of H){xs.push(h[0],h[1]);zs.push(h[2],h[3]);}xs.sort((p,q)=>p-q);zs.sort((p,q)=>p-q);for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){const mx=(xs[i]+xs[i-1])/2,mz=(zs[j]+zs[j-1])/2;if(xs[i]-xs[i-1]<.01||zs[j]-zs[j-1]<.01||H.some(h=>mx>h[0]&&mx<h[1]&&mz>h[2]&&mz<h[3]))continue;b.quad([xs[i-1],y1,zs[j-1]],[xs[i],y1,zs[j-1]],[xs[i],y1,zs[j]],[xs[i-1],y1,zs[j]],c);}
      for(const h of H){const t=y1+1.6;b.quad([h[0],y1,h[3]],[h[1],y1,h[3]],[h[1],t,h[3]],[h[0],t,h[3]],TYC.pale);b.quad([h[1],y1,h[2]],[h[0],y1,h[2]],[h[0],t,h[2]],[h[1],t,h[2]],TYC.pale);b.quad([h[0],y1,h[2]],[h[0],y1,h[3]],[h[0],t,h[3]],[h[0],t,h[2]],TYC.pale);b.quad([h[1],y1,h[3]],[h[1],y1,h[2]],[h[1],t,h[2]],[h[1],t,h[3]],TYC.pale);b.st(5.9);b.quad([h[0],t,h[2]],[h[1],t,h[2]],[h[1],t,h[3]],[h[0],t,h[3]],0xffffff);b.st(0);(R.shafts=R.shafts||[]).push([(h[0]+h[1])/2,y1+1.4,(h[2]+h[3])/2,(h[1]-h[0])/2,(h[3]-h[2])/2]);}}}}
/* a floor, or a ledge, with a kerb: solid from y down to yb */
function tyLedge(R,b,x0,x1,z0,z1,y,yb,o){o=o||{};b.st(o.mt||0);const c=o.c||TYC.st;b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],c);const F=(A,B)=>b.quad([A[0],yb,A[1]],[B[0],yb,B[1]],[B[0],y,B[1]],[A[0],y,A[1]],c);if(yb<y-.02){F([x0,z1],[x1,z1]);F([x1,z0],[x0,z0]);F([x1,z1],[x1,z0]);F([x0,z0],[x0,z1]);}
  /* the edge: a lip of paler stone all round, so that you can see where it ends */
  if(o.lip!==0&&yb<y-.3){b.st(o.g?5+o.g/10:1);const L=(X0,X1,Z0,Z1)=>b.blk(X0,y-.16,Z0,X1,y+.025,Z1,o.lc||TYC.pale,.03,true),w=.26,s=o.lip||'nsew';if(s.includes('s'))L(x0,x1,z1-w,z1+.05);if(s.includes('n'))L(x0,x1,z0-.05,z0+w);if(s.includes('e'))L(x1-w,x1+.05,z0+w,z1-w);if(s.includes('w'))L(x0-.05,x0+w,z0+w,z1-w);}
  return tySol(R,x0,x1,z0,z1,yb,y,o.s);}
/* stairs from z=a (y0) to z=b (y1), solid down to yb */
function tyStairs(R,b,x0,x1,a,e,y0,y1,yb,ax){const n=Math.max(1,Math.round(Math.abs(y1-y0)/.26));b.st(1);for(let i=0;i<n;i++){const p=lerp(a,e,i/n),q=lerp(a,e,(i+1)/n),y=lerp(y0,y1,(i+1)/n),A=Math.min(p,q),B=Math.max(p,q);if(ax==='x'){b.blk(A,Math.min(yb,y-.3),x0,B+.03,y,x1,i%2?TYC.st:TYC.st2,.03);tySol(R,A,B,x0,x1,yb,y);}else{b.blk(x0,Math.min(yb,y-.3),A,x1,y,B+.03,i%2?TYC.st:TYC.st2,.03);tySol(R,x0,x1,A,B,yb,y);}}}

/* ================= flames, shafts of light, motes ================= */
const TYFLM=new THREE.ShaderMaterial({uniforms:{uT:FX.time},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'varying vec2 u;varying float s;void main(){u=uv;vec4 p=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);s=fract(dot(p.xyz,vec3(.31,.77,.53)))*40.;float k=length(instanceMatrix[1].xyz);vec3 d=cameraPosition-p.xyz;vec2 r=normalize(vec2(d.z,-d.x));p.xyz+=vec3(r.x,0.,r.y)*position.x*k+vec3(0.,1.,0.)*position.y*k;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:GLSL_NOISE+'varying vec2 u;varying float s;uniform float uT;void main(){float t=uT*1.6+s;vec2 p=vec2(u.x*2.-1.,u.y);p.x+=(vn(vec2(p.y*3.-t*2.,s))-.5)*.75*p.y;float n=vn(vec2(p.x*3.+s,p.y*3.2-t*2.6))*.6+vn(vec2(p.x*7.,p.y*7.-t*4.))*.4;float w=mix(.52,.06,pow(p.y,.8));float a=smoothstep(w,w*.25,abs(p.x))*smoothstep(1.,.35,p.y+.35*n)*smoothstep(0.,.10,p.y);vec3 c=mix(vec3(1.,.30,.05),vec3(1.,.86,.45),smoothstep(.25,.95,a*(1.2-p.y)));gl_FragColor=vec4(c*a*1.15,1.);}'});
const TYFLG=new THREE.PlaneGeometry(.62,1);TYFLG.translate(0,.5,0);
/* torches: [x,y,z] where the flame starts, yaw the bracket looks. Each is a lamp too */
function tyTorches(R,b,L,o){o=o||{};if(!L.length)return;const im=new THREE.InstancedMesh(TYFLG,TYFLM,L.length),m=new THREE.Matrix4();im.frustumCulled=false;im.renderOrder=4;L.forEach(([x,y,z,a,k],i)=>{k=k||1;const s=.52*k;m.makeScale(s,s,s).setPosition(x,y-.06,z);im.setMatrixAt(i,m);const lamp=tyLamp(R,x+Math.sin(a||0)*.12,y+.28,z+Math.cos(a||0)*.12,o.c||0xffa24e,(o.r||10)*1.22*Math.sqrt(k),(o.k||1.35)*1.25*k,.22);lamp.fi=[im,i];
    if(a!==undefined&&a!==null){const sn=Math.sin(a),cs=Math.cos(a);b.st(4);b.tube([x-sn*.42,y-.42,z-cs*.42],[x-sn*.02,y-.26,z-cs*.02],.035,.028,7,0x5a4426);b.tube([x-sn*.42,y-.10,z-cs*.42],[x-sn*.05,y-.20,z-cs*.05],.022,.02,6,0x5a4426);b.turn(x,z,[[.02,y-.34],[.10,y-.24],[.13,y-.10],[.15,y-.02],[.12,y-.02],[.08,y-.08]],10,0x8a6a34);b.st(1);b.blk(x-sn*.46-.16*Math.abs(cs)-.05*Math.abs(sn),y-.62,z-cs*.46-.16*Math.abs(sn)-.05*Math.abs(cs),x-sn*.46+.16*Math.abs(cs)+.05*Math.abs(sn),y+.05,z-cs*.46+.16*Math.abs(sn)+.05*Math.abs(cs),TYC.dk,.03,true);}
    else{b.st(1);b.turn(x,z,[[.30*k,y-.95*k],[.22*k,y-.85*k],[.13*k,y-.5*k],[.20*k,y-.28*k],[.36*k,y-.12*k],[.38*k,y],[.31*k,y],[.24*k,y-.10*k],[0,y-.10*k]],10,TYC.dk);}});R.g.add(im);R.fl=(R.fl||[]).concat(im);return im;}
/* light coming down through a slot: k 0 to 1 is set by the time of day */
const TYSHU={k:{value:1},c:{value:new THREE.Vector3(1,.9,.7)},uT:FX.time};
const TYSHM=new THREE.ShaderMaterial({uniforms:TYSHU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying vec2 u;varying vec3 w,nn;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;nn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:GLSL_NOISE+'uniform float k,uT;uniform vec3 c;varying vec2 u;varying vec3 w,nn;void main(){vec3 V=normalize(cameraPosition-w);float f=pow(abs(dot(V,normalize(nn))),1.6);float d=vn(vec2(w.x+w.z,w.y)*.7+uT*.05)*.5+.5;gl_FragColor=vec4(c*k*f*d*.17*smoothstep(0.,.35,u.y),1.);}'});
function tyShaft(R,x,y,z,hx,hz,yb,lx,lz){const g=new THREE.BufferGeometry(),p=[],n=[],uv=[],ix=[],N=14,e=1.35;for(let i=0;i<=N;i++){const a=i/N*6.28319,s=Math.sin(a),c=Math.cos(a),q=Math.pow(Math.pow(Math.abs(s),4)+Math.pow(Math.abs(c),4),-.25);p.push(x+s*q*hx,y,z+c*q*hz,x+(lx||0)+s*q*hx*e,yb,z+(lz||0)+c*q*hz*e);n.push(s,0,c,s,0,c);uv.push(i/N,1,i/N,0);if(i){const k=i*2;ix.push(k-2,k-1,k,k,k-1,k+1);}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);const m=new THREE.Mesh(g,TYSHM);m.renderOrder=5;R.g.add(m);const l=tyLamp(R,x+(lx||0)*.5,(y*.35+yb*.65),z+(lz||0)*.5,0xffffff,Math.max(9,(y-yb)*1.15),.9);l.sky=1;return l;}
/* specks in the air: n of them in a box, warm or green */
const TYMOT=new THREE.ShaderMaterial({uniforms:{uT:FX.time,uPx:{value:900}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute vec4 s;uniform float uT,uPx;varying float a;varying vec3 c;void main(){vec3 p=position;float t=uT*.14*s.x+s.y*40.;p+=vec3(sin(t*1.3+s.y*9.),sin(t+s.z*7.)*.6,cos(t*1.1+s.z*5.))*s.w;vec4 q=modelViewMatrix*vec4(p,1.);a=(.35+.65*pow(max(0.,sin(uT*(.6+s.x*.7)+s.y*60.)),3.))*smoothstep(.6,2.2,-q.z)*step(.0,1.);c=s.z>.5?vec3(1.,.82,.45):vec3(.55,1.,.62);gl_PointSize=clamp(uPx*(.018+.022*s.x)/-q.z,1.,14.);gl_Position=projectionMatrix*q;}',
  fragmentShader:'varying float a;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,0.,d);gl_FragColor=vec4(c*k*k*a*.85,1.);}'});
function tyMotes(R,x0,x1,y0,y1,z0,z1,n,g){const p=[],s=[];for(let i=0;i<n;i++){p.push(lerp(x0,x1,tyH(i,R.n)),lerp(y0,y1,tyH(i,R.n+9)),lerp(z0,z1,tyH(i,R.n+21)));s.push(tyH(i,3),tyH(i,4),tyH(i,5)<(g===undefined?.5:g)?.2:.8,.4+1.1*tyH(i,6));}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('s',new THREE.Float32BufferAttribute(s,4));const m=new THREE.Points(q,TYMOT);m.frustumCulled=false;m.renderOrder=6;R.g.add(m);return m;}
/* a soft ball of light: the thing you're all collecting */
let _tyGl=null;const tyGlowTex=()=>_tyGl||(_tyGl=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,63);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.12,'rgba(255,255,255,.85)');q.addColorStop(.3,'rgba(255,255,255,.28)');q.addColorStop(.6,'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})());
function tyGlow(p,c,s){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tyGlowTex(),color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.scale.setScalar(s||1);m.renderOrder=7;(p.isObject3D?p:p.g).add(m);return m;}

/* ================= sound: recordings when they've come, and something made up until then ================= */
const TYSN={rev:null,out:null,hum:null,t:{}};
function tyBus(){const ac=audio.ac;if(TYSN.out)return TYSN.out;const g=ac.createGain(),c=ac.createConvolver(),w=ac.createGain(),N=Math.floor(ac.sampleRate*2.6),b=ac.createBuffer(2,N,ac.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let l=0;for(let i=0;i<N;i++){l=l*.55+(Math.random()*2-1)*.45;d[i]=l*Math.pow(1-i/N,2.6);}}c.buffer=b;w.gain.value=.55;g.connect(audio.sfxBus);g.connect(c);c.connect(w);w.connect(audio.sfxBus);return TYSN.out=g;}
const TY_KEYS={grind:'ty-door',turn:'ty-turn',croak:'ty-frog',sink:'ty-sink',crumble:'ty-crumble',thunk:'ty-thunk',bell:'ty-bell',pour:'ty-pour'};
/* k: grind, turn, croak, sink, crumble, thunk, pour, or note (n: semitones over a low D) */
function tySnd(k,v,o){if(!audio||!audio.ac||W.mute||!audio.sfxBus)return;o=o||{};v=v===undefined?1:v;const ac=audio.ac,t=ac.currentTime+(o.late||0)+.01,key=TY_KEYS[k];if(o.cool&&TYSN.t[k]&&t-TYSN.t[k]<o.cool)return;TYSN.t[k]=t;if(key&&SFX[key]){sfx(key,v);return;}
  const out=ac.createGain();out.gain.value=v;out.connect(tyBus());
  const noise=(len,f0,f1,a,q,type)=>{const N=Math.floor(ac.sampleRate*len),b=ac.createBuffer(1,N,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<N;i++){const r=Math.random()*2-1;l=l*.7+r*.3;d[i]=l*(o.grit?(.4+.6*Math.abs(Math.sin(i*.0021+Math.sin(i*.0007)*3))):1);}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type=type||'lowpass';f.Q.value=q||.7;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+Math.min(.08,len*.2));g.gain.setValueAtTime(a,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);s.connect(f);f.connect(g);g.connect(out);s.start(t);},
    tone=(f0,f1,len,a,type,at)=>{const q=ac.createOscillator(),g=ac.createGain(),T=t+(at||0);q.type=type||'sine';q.frequency.setValueAtTime(f0,T);q.frequency.exponentialRampToValueAtTime(f1,T+len);g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(a,T+.012);g.gain.exponentialRampToValueAtTime(.0008,T+len);q.connect(g);g.connect(out);q.start(T);q.stop(T+len+.05);};
  if(k==='grind'){o.grit=1;noise(o.len||2.2,300,170,.9);tone(46,38,o.len||2.2,.35,'triangle');}
  else if(k==='turn'){o.grit=1;noise(.55,520,260,.6);tone(70,58,.4,.25,'triangle');}
  else if(k==='thunk'){noise(.18,420,90,.9);tone(92,48,.35,.7);}
  else if(k==='sink'){noise(.5,380,120,.4);tone(120,70,.5,.18);}
  else if(k==='crumble'){o.grit=1;noise(.8,1300,300,.5);}
  else if(k==='pour'){noise(1.5,900,1700,.35,.5,'bandpass');}
  else if(k==='croak'){for(const at of[0,.26]){const c=ac.createOscillator(),m=ac.createOscillator(),mg=ac.createGain(),g=ac.createGain(),f=ac.createBiquadFilter(),T=t+at,p=o.p||1;c.type='sawtooth';c.frequency.setValueAtTime(150*p,T);c.frequency.linearRampToValueAtTime(at?235*p:185*p,T+.18);m.frequency.value=38;mg.gain.value=.5;f.type='bandpass';f.frequency.value=620*p;f.Q.value=2;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.5,T+.03);g.gain.linearRampToValueAtTime(0,T+.21);const am=ac.createGain();am.gain.value=.5;m.connect(mg);mg.connect(am.gain);c.connect(f);f.connect(am);am.connect(g);g.connect(out);c.start(T);m.start(T);c.stop(T+.25);m.stop(T+.25);}}
  else if(k==='note'){const f=146.83*Math.pow(2,(o.n||0)/12),L=o.len||2.6;tone(f,f,L,.30);tone(f*2.003,f*2.003,L*.7,.10);tone(f*3.01,f*3.01,L*.35,.05);if(o.soft)tone(f*.5,f*.5,L*1.2,.16,'triangle');}}
const TYSCALE=[0,2,4,7,9,12,14,16,19,21,24,26,28,31];      /* five notes, up and up */
const tyChime=(l,v,g)=>l.forEach((n,i)=>tySnd('note',v||.5,{n:TYSCALE[n],late:i*(g||.14)}));
/* the hum of the place, and water dripping somewhere */
function tyHum(on,dt,wet){if(!audio||!audio.ac||!audio.sfxBus)return;const ac=audio.ac;let H=TYSN.hum;if(!H){if(!on)return;const N=ac.sampleRate*4,b=ac.createBuffer(1,N,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<N;i++){l=l*.985+(Math.random()*2-1)*.015;d[i]=l*6*(.8+.2*Math.sin(i/N*6.283));}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=260;g.gain.value=0;s.connect(f);f.connect(g);g.connect(audio.sfxBus);s.start();H=TYSN.hum={g,d:3};}
  H.g.gain.setTargetAtTime(on&&!W.mute?.16:0,ac.currentTime,.6);if(on&&(H.d-=dt)<0){H.d=1.5+Math.random()*5;if(wet)tySnd('note',.05+Math.random()*.05,{n:30+Math.floor(Math.random()*9),len:.18});}}

/* ================= the run, and what two riders tell each other about it =================
   TYQ.b: bits, once set they stay set (TYBIT). TYQ.v: a number for each puzzle that can change back and forth, each with its own count of changes:
   whoever has changed it more often is right, and if that's a draw the bigger number is, so two riders always end up agreeing. TYQ.id: which run
   this is. It also decides which way round some of the puzzles are (tyDice). Meet somebody inside who's on another run, and whichever is further along
   becomes both of yours. */
const TYBIT={frogs:1,beam:2,swing:4,water:8,scales:16,dial:32,quiet:64,crown:128,pair:256,note:512};
const TYF=['beam','sluice','stones','dial','booth','lift'],TYFM=[753570,8280,8280,8280,90,90];
const tyFresh=id=>({id:id===undefined?1+Math.floor(Math.random()*8000):id,b:0,s:0,v:[0,72,0,0,0,0],n:[0,0,0,0,0,0],fin:0});
let TYQ=tyFresh();try{const q=JSON.parse(localStorage.getItem('lm-typyr')||'null');if(q&&q.run&&Number.isInteger(q.run.id)&&Array.isArray(q.run.v)&&q.run.v.length===6&&!(q.run.b&128)){const n=(v,m)=>clamp(Math.floor(+v||0),0,m);TYQ={id:n(q.run.id,8280),b:n(q.run.b,1023),s:n(q.run.s,16000),v:q.run.v.map((v,i)=>n(v,TYFM[i])),n:[0,0,0,0,0,0],fin:0};TYQ.v[2]=tyStonesHome(TYQ.v[2]);}}catch(_){}
/* anything that was in somebody's hands when the game was shut goes back to its plinth */
function tyStonesHome(v){let o=0,m=1;for(let i=0;i<6;i++){const q=v%3;v=Math.floor(v/3);o+=(q===2?0:q)*m;m*=3;}return o;}
const tyHas=k=>!!(TYQ.b&TYBIT[k]),tyDice=k=>mulberry(TYQ.id*31+k*977+5);
const tyLights=()=>['frogs','beam','swing','water','scales'].filter(tyHas).length;
function tyBit(k){if(tyHas(k))return false;TYQ.b|=TYBIT[k];tyKeepRun();return true;}
function tyPut(k,v){const i=TYF.indexOf(k);TYQ.v[i]=v;TYQ.n[i]=(TYQ.n[i]+1)%89;TYQ.lt=i;TYQ.at=performance.now();tyKeepRun();}
const tyV=k=>TYQ.v[TYF.indexOf(k)];
let _tyKR=0;function tyKeepRun(){_tyKR=1;}
function tyKeepNow(){_tyKR=0;try{const q=JSON.parse(localStorage.getItem('lm-typyr')||'null')||{};q.run={id:TYQ.id,b:TYQ.b,s:Math.floor(TYQ.s),v:TYQ.v};localStorage.setItem('lm-typyr',JSON.stringify(q));}catch(_){}}
function tyReset(id){TYQ=tyFresh(id);TYQ.new=performance.now();tyKeepRun();for(const R of TYR)if(R.reset)R.reset();}
/* what goes out: run, bits, time, what I'm holding down, then the puzzle just touched or the next in turn */
const TYNET={hold:0,q:0,with:0,heard:0};
function tyNetOut(){if(!TYM.in&&!TYNET.show)return null;if(!TYM.in)return'!'+c2(clamp(TYNET.show[0],0,8280));const i=TYQ.lt!==undefined&&performance.now()-TYQ.at<1200?TYQ.lt:(TYNET.q=(TYNET.q+1)%6);return c2(TYQ.id)+c2(TYQ.b)+c2(Math.min(8280,TYQ.s/2))+c1(TYNET.hold)+c1(i)+c1(TYQ.n[i])+c3(TYQ.v[i])+(TYQ.fin?c3(TYQ.fin%753570):'');}
function tyHeard(s){if(typeof s!=='string'||s.length>20)return null;if(s[0]==='!'&&s.length===3)return{best:d2(s,1)};if(s.length<12)return null;const it=(v,m)=>Number.isFinite(v)?clamp(Math.floor(v),0,m):0,o={id:it(d2(s,0),8280),b:it(d2(s,2),1023),s:it(d2(s,4),8280)*2,hold:it(d1(s,6),90),i:it(d1(s,7),5),n:it(d1(s,8),88),v:0,fin:s.length>=15?it(d3(s,12),753569):0};o.v=it(d3(s,9),TYFM[o.i]);return o;}
DMRD.more.q={out:tyNetOut,heard:tyHeard};
/* mates who are in there: [{m,q}] */
const _tyMt=[];function tyMates(){_tyMt.length=0;for(const m of COOP.mates.values())if(m.s.foot&&m.s.dm&&m.s.dm._q&&m.s.dm._q.id!==undefined&&awake(m.s))_tyMt.push(m);return _tyMt;}
const tyPop=b=>{let n=0;while(b){n+=b&1;b>>=1;}return n;};
function tyMerge(){for(const m of COOP.mates.values()){const q=m.s.dm&&m.s.dm._q;if(!q||m.tyRaw===m.s.raw)continue;m.tyRaw=m.s.raw;if(q.best!==undefined){if(typeof tyBoardHeard==='function')tyBoardHeard(m.name,q.best*2);continue;}if(!TYM.in)continue;
    if(q.id!==TYQ.id){/* we were together, and they've started again; or we've only just met */const was=m.tyId===TYQ.id;m.tyId=q.id;const mine=tyPop(TYQ.b&255),his=tyPop(q.b&255);if(TYQ.new&&performance.now()-TYQ.new<4000&&!(his>mine))continue;if(was||his>mine||his===mine&&q.id<TYQ.id){TYQ=tyFresh(q.id);TYQ.b=q.b;TYQ.s=q.s;TYQ.n.fill(-1);tyKeepRun();for(const R of TYR)if(R.reset)R.reset();}else continue;}
    m.tyId=q.id;const nb=q.b&~TYQ.b;if(nb){TYQ.b|=nb;tyKeepRun();}if(q.s>TYQ.s)TYQ.s=q.s;if(q.fin&&(!TYQ.fin||q.fin<TYQ.fin))TYQ.fin=q.fin;
    const a=TYQ.n[q.i],d=a<0?1:(q.n-a+89)%89;if(d>0&&d<45||d===0&&q.v>TYQ.v[q.i]){if(q.v!==TYQ.v[q.i]){TYQ.v[q.i]=q.v;TYQ.ch=q.i;}TYQ.n[q.i]=q.n;tyKeepRun();}}}

/* ================= your feet ================= */
const TYM={in:false,x:0,y:0,z:0,ys:0,vx:0,vy:0,vz:0,on:null,air:0,buf:0,held:false,safe:null,sp:null,R:null,wx:0,wz:0,up:0,fell:0};
const TYJ={v:5.15,g:13.6,R:.30,foot:.27,step:.46};
TY.room={type:'home',name:'The pyramid',x:TY.X+900,z:TY.Z,ox:0,oz:1,rx:1,rz:0,g:new THREE.Group(),get y(){return TY.Y+TYM.ys;}};
const _tl={x:0,y:0,z:0},_tw={x:0,y:0,z:0};
const tyInBB=(R,l,m)=>l.x>R.bb[0]-m&&l.x<R.bb[1]+m&&l.z>R.bb[2]-m&&l.z<R.bb[3]+m&&l.y>R.bb[4]-m&&l.y<R.bb[5]+m;
/* which room a spot is in (metres from the middle of the pyramid's floor) */
function tyRoomAt(p){let b=null;for(const R of TYR){R.f.L(p,_tyo);if((R.has?R.has(_tyo):tyInBB(R,_tyo,0))&&(!b||(R.pri||0)>(b.pri||0)))b=R;}return b;}
/* go and stand somewhere: x,y,z,yaw in room R's own frame */
function tyStand(R,x,y,z,yaw){_tl.x=x;_tl.y=y;_tl.z=z;R.f.W(_tl,_tw);TYM.x=_tw.x;TYM.y=TYM.ys=_tw.y+.02;TYM.z=_tw.z;TYM.vx=TYM.vy=TYM.vz=0;TYM.on=null;TYM.sp=null;TYM.in=true;TYM.R=R;if(yaw!==undefined&&yaw!==null)FT.yaw=yaw+R.f.a;TYM.safe={R,x,y,z};tyFeet();TYM.fresh=1;if(!TYSC.on)tyShow(true);}
function tyFeet(){FT.x=TYM.wx=TY.X+TYM.x;FT.z=TYM.wz=TY.Z+TYM.z;FT.y=TY.Y+TYM.ys;FT.hop=0;}
function tySolids(R,f){const l=R.S,d=R.D;for(let i=0;i<l.length;i++)f(l[i]);for(let i=0;i<d.length;i++)f(d[i]);}
/* the pushing: out of anything too tall to step on */
let _ps_=null;const _tyStep=[0];
function _tyPush(s){const p=_ps_;if(s.on&&!s.on())return;const dy=p.y-s.y1;if(dy>-_tyStep[0]||p.y+1.62<s.y0||s.floor)return;const ax=p.x-s.x,az=p.z-s.z,R=TYJ.R;if(s.r){const d=Math.hypot(ax,az);if(d<s.r+R&&d>1e-5){p.x=s.x+ax/d*(s.r+R);p.z=s.z+az/d*(s.r+R);p.hit=s;}return;}
  if(Math.abs(ax)>s.hx+R||Math.abs(az)>s.hz+R)return;const qx=clamp(ax,-s.hx,s.hx),qz=clamp(az,-s.hz,s.hz),ex=ax-qx,ez=az-qz,d=Math.hypot(ex,ez);if(d>=R)return;if(d>1e-6){p.x=s.x+qx+ex/d*R;p.z=s.z+qz+ez/d*R;}else{const a=s.hx-Math.abs(ax),b=s.hz-Math.abs(az);if(a<b)p.x=s.x+Math.sign(ax||1)*(s.hx+R);else p.z=s.z+Math.sign(az||1)*(s.hz+R);}p.hit=s;}
let _tyGb=-1e9,_tyGs=null;
function _tyGround(s){const p=_ps_;if(s.on&&!s.on())return;const ax=p.x-s.x,az=p.z-s.z,F=TYJ.foot;if(s.r){if(Math.hypot(ax,az)>s.r+F*.8)return;}else{const ex=Math.max(0,Math.abs(ax)-s.hx),ez=Math.max(0,Math.abs(az)-s.hz);if(ex*ex+ez*ez>F*F)return;}
  const t=s.top?s.top(clamp(p.x,s.x-s.hx,s.x+s.hx),clamp(p.z,s.z-s.hz,s.z+s.hz)):s.y1;if(t===null||t>p.y+_tyStep[0])return;if(t>_tyGb){_tyGb=t;_tyGs=s;}}
/* ground under a spot in room frame R, from height y: [height, what] */
const _tyq={x:0,y:0,z:0};
function tyGroundAt(R,l,step){_ps_=l;_tyStep[0]=step;_tyGb=-1e9;_tyGs=null;for(const Q of R.near||[R]){if(!Q.ready)continue;if(Q!==R){R.f.W(l,_tw);Q.f.L(_tw,_tyq);if(!tyInBB(Q,_tyq,2.5))continue;const k=_ps_;_ps_=_tyq;const b=_tyGb;_tyGb=b-Q.f.y+R.f.y;tySolids(Q,_tyGround);_tyGb+=Q.f.y-R.f.y;_ps_=k;}else tySolids(R,_tyGround);}return _tyGb;}
function tyMove(dt,live){const M=TYM;let R=M.R||TYR[0];
  if(M.sp){tySplashTick(dt);return;}
  const k=live&&!boardOpen&&!snek.on&&!TYM.lock,f=k?(keys['w']||keys['arrowup']?1:0)-(keys['s']||keys['arrowdown']?1:0):0,sd=k?(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0):0,mg=Math.hypot(f,sd)||1,go=f||sd;
  let sp=keys['shift']?5:2.35;if(M.carry)sp=Math.min(sp,3.4);const c=Math.cos(FT.yaw),s=Math.sin(FT.yaw),wx=(-s*f+c*sd)/mg,wz=(-c*f-s*sd)/mg,gr=M.air<=0;
  if(!gr&&go)sp=Math.max(sp,3.7);      /* a jump always carries you a good stride, whether you were running or not */
  const a=gr?17:8.5,g=1-Math.exp(-dt*a);if(gr||go){M.vx+=(wx*(go?sp:0)-M.vx)*g;M.vz+=(wz*(go?sp:0)-M.vz)*g;}else{M.vx*=Math.exp(-dt*1.2);M.vz*=Math.exp(-dt*1.2);}
  /* what you're standing on takes you with it */
  let dx=M.vx*dt,dz=M.vz*dt;if(gr&&M.on&&M.on.dyn){const o=M.on,q=o.R.f,u=o.x-o.px,v=o.z-o.pz;if(Math.abs(u)+Math.abs(v)+Math.abs(o.y1-o.py)<2){dx+=u*q.co+v*q.si;dz+=-u*q.si+v*q.co;}}
  if(gr&&M.on&&M.on.slip){const v=M.on.slip();if(v){const q=M.on.R.f;M.vx=v*q.si;M.vz=v*q.co;dx=M.vx*dt;dz=M.vz*dt;}}
  M.x+=dx;M.z+=dz;
  /* jump: a moment's grace after an edge, and a press just before landing counts */
  const sk=k&&keys[' ']&&!phoneOpen;if(sk&&!M.held){M.buf=.16;M.held=true;}if(!sk)M.held=false;M.buf-=dt;
  if(M.buf>0&&(gr||M.air<.13)&&M.vy<=.01+(M.on&&M.on.dyn?2:0)){M.vy=TYJ.v+(M.on&&M.on.dyn?clamp((M.on.y1-M.on.py)/Math.max(dt,.004),0,1.2):0);M.air=.2;M.buf=0;M.on=null;tySnd('sink',.10);if(!gr||dt>0){/* a running start */const v=Math.hypot(M.vx,M.vz);if(go&&v<3.7){M.vx=wx*3.7;M.vz=wz*3.7;}}}
  const Rn=M.R=tyRoomAt(M)||R;R=Rn;const st=M.air>0?.24:TYJ.step;
  /* out of the walls, twice so that corners hold */
  for(let k2=0;k2<2;k2++)for(const Q of R.near||[R]){if(!Q.ready)continue;Q.f.L(M,_tl);if(Q!==R&&!tyInBB(Q,_tl,2.5))continue;_tl.hit=null;_ps_=_tl;_tyStep[0]=st;tySolids(Q,_tyPush);if(_tl.hit){Q.f.W(_tl,_tw);M.x=_tw.x;M.z=_tw.z;}}
  /* and the ground */
  let ny=M.y;if(M.air>0){M.vy-=TYJ.g*dt;ny=M.y+M.vy*dt;}
  R.f.L(M,_tl);_tl.y=(M.air>0?Math.max(M.y,ny):M.y)-R.f.y;const G=tyGroundAt(R,_tl,st)+R.f.y,o=_tyGs;
  if(M.air>0){if(M.vy<=0&&ny<=G+.001){M.y=G;const h=M.vy;M.vy=0;M.air=0;M.on=o;if(h<-3)tySnd('thunk',.10);}else{M.y=ny;M.air+=dt;}}
  else if(G>M.y-TYJ.step){M.y=G;M.on=o;M.vy=0;}else{M.air=dt;M.vy=0;M.on=null;}
  if(M.on)M.on.st=.12;
  /* eyes go up and down steps smoothly, but never lag behind a jump */
  const e=M.y-M.ys;M.ys=M.air>0||Math.abs(e)>.8?M.y:M.ys+e*(1-Math.exp(-dt*17));if(M.air>0&&M.ys<M.y)M.ys=M.y;
  /* somewhere to come back to */
  if(M.on&&M.on.safe&&M.air<=0){const q=M.on.R;q.f.L(M,_tl);const s2=M.on;if(Math.abs(_tl.x-s2.x)<Math.max(.05,s2.hx-.4)&&Math.abs(_tl.z-s2.z)<Math.max(.05,s2.hz-.4))M.safe={R:q,x:_tl.x,y:_tl.y,z:_tl.z};}
  /* in the water */
  R.f.L(M,_tl);const w=R.water?R.water(_tl.x,_tl.z,_tl.y):null;if(w!==null&&_tl.y<w-.75||M.y<-40)tySplash(w===null?_tl.y:w);
  else if(R.catch&&M.air>0&&M.safe&&M.safe.R===R&&M.y<M.safe.y+R.f.y-R.catch){/* a long way down and no water: something green has you by the ankle, and puts you back */M.safe.R.f.W(M.safe,_tw);M.sp={t:.30,x:M.x,z:M.z,w:M.y+1.42,to:{x:_tw.x,y:_tw.y,z:_tw.z}};M.vx=M.vz=M.vy=0;M.on=null;M.air=0;M.fell++;tySnd('crumble',.4);if(!told('tycatch'))toast('A creeper\'s got you','It seems to have done this before');}
  tyFeet();}
/* a splash, and out again: up past the edge and down on the last good ledge, in a bit over a second */
function tySplash(w){const M=TYM,S=M.safe||{R:M.R,x:M.R.start[0],y:M.R.start[1],z:M.R.start[2]};S.R.f.W(S,_tw);M.sp={t:0,x:M.x,z:M.z,w:w+M.R.f.y,to:{x:_tw.x,y:_tw.y,z:_tw.z}};M.vx=M.vz=M.vy=0;M.on=null;M.air=0;M.fell++;sfx('splash',.55);tySnd('pour',.25);if(M.R.fell)M.R.fell();if(M.drop)M.drop();}
function tySplashTick(dt){const M=TYM,S=M.sp;S.t+=dt;const a=smooth(.30,1.25,S.t),b=S.w-1.42;if(S.t<.30){M.y=lerp(S.w-.9,b,S.t/.30);M.x=S.x;M.z=S.z;}else{M.x=lerp(S.x,S.to.x,a);M.z=lerp(S.z,S.to.z,a);M.y=lerp(b,S.to.y,smooth(0,.75,a))+Math.sin(a*Math.PI)*.9;}if(S.t>=1.25){M.x=S.to.x;M.z=S.to.z;M.y=S.to.y+.02;M.sp=null;M.held=true;}M.ys=M.y;M.R=tyRoomAt(M)||M.R;tyFeet();}

/* ---- in and out ---- */
function tyEnter(p){if(!TY.built||TYM.in)return false;if(P.job&&P.job.at==='hand'){if(!TY.nag||performance.now()-TY.nag>3000){TY.nag=performance.now();toast('Not with a parcel','It\'d never be seen again');}return false;}
  TYM.in=true;TYM.fresh=1;TYM.sp=null;TYM.air=0;TYM.vy=TYM.vx=TYM.vz=0;TYM.x=FT.x-TY.X;TYM.z=FT.z-TY.Z;TYM.y=TYM.ys=p||0;TYM.held=true;TYM.fell=0;TYM.R=tyRoomAt(TYM)||TYR[0];const R=TYM.R;R.f.L(TYM,_tl);TYM.safe={R,x:_tl.x,y:_tl.y,z:_tl.z};if(TYQ.b&128)tyReset();for(const m of COOP.mates.values())m.tyRaw=null;tyFeet();tyShow(true);return true;}
function tyLeave(x,z,y,yaw){const M=TYM;if(!M.in)return;M.in=false;if(M.drop)M.drop();TYNET.hold=0;M.lock=false;tyShow(false);tyKeepNow();if(x!==undefined){FT.x=x;FT.z=z;FT.y=y;if(yaw!==undefined)FT.yaw=yaw;}FT.hop=0;FT.held=true;HM.wx=FT.x;HM.wz=FT.z;P.inside=null;}
/* the front of it, in the daylight */
const tyFront=()=>[TY.X,TY.Z+90.5,TY.Y,Math.PI];
{const f=homeWalk;homeWalk=(x,z,px,pz)=>{if(TYM.in){if(Math.hypot(px-TYM.wx,pz-TYM.wz)>1.5){tyLeave();return f(x,z,px,pz);}FT.hop=0;return{x:TYM.wx,z:TYM.wz};}return f(x,z,px,pz);};}
{const f=homeAt;homeAt=()=>{if(TYM.in){if(!P.foot||Math.hypot(FT.x-TYM.wx,FT.z-TYM.wz)>1.5){tyLeave();return f();}return TY.room;}return f();};}
{const f=footing;footing=()=>TYM.in?['step-pave',TYM.air>0?0:.36]:f();}

/* ---- what E does ----
   One entry in the list of things to stroke (pets.js) stands wherever you are, and says whatever's in reach: R.U holds {x,y,z,r,say,act,see}. say() may give null.
   see false: any way round will do, otherwise you've to be looking at it */
const _tyU={s:null,w:'',t:0};
function tySpot(){const M=TYM;if(!M.in||M.sp||M.lock)return null;let b=null,bs=1e9;const fx=-Math.sin(FT.yaw),fz=-Math.cos(FT.yaw);for(const R of(M.R.near||[M.R])){if(!R.U.length)continue;for(const u of R.U){R.f.W(u,_tw);const dx=_tw.x-M.x,dz=_tw.z-M.z,d=Math.hypot(dx,dz);if(d>(u.r||1.9)||Math.abs(_tw.y-M.y)>2.4)continue;const q=d>.4?(dx*fx+dz*fz)/d:1;if(u.see!==false&&q<.35)continue;const s=d-q*.9;if(s>=bs)continue;const w=u.say();if(!w)continue;bs=s;b=u;_tyU.w=w;}}return b;}
TY.pet=petAdd({name:'it',get verb(){return _tyU.w.replace(/^E: /,'');},r:9,over:()=>false,at(){if(!TYM.in)return null;const f=_frameN;if(_tyU.t!==f){_tyU.t=f;_tyU.s=tySpot();}return _tyU.s?[FT.x,FT.y+1,FT.z]:null;},use(){PET.t=.12;const s=_tyU.s;if(s)s.act(s);}});

/* ================= only what's in there with you is drawn =================
   While you're inside, the scene the renderer sees is a short list: the pyramid's own rooms, you and your mates, and the lights. The jungle's still there,
   it's just not asked. Everything lit the ordinary way (people, hands) gets its light from the nearest lamps by moving the sun about. */
const TYSC={on:false,kids:[],n:0,L:new THREE.Vector3(),c:new THREE.Color(),amb:.5};
function tyShow(v){TYSC.on=v;if(TY.g)TY.g.visible=v;TYSC.n=0;}
function tyKids(){const l=TYSC.kids;l.length=0;l.push(hemi,sun,sun.target,rig,TY.g);if(MYSELF)l.push(MYSELF.walk.g);for(const m of COOP.mates.values())if(m.s.foot&&m.s.inside)l.push(m.walk.g);return l;}
{const f=renderFrame;renderFrame=n=>{if(!TYSC.on){f(n);return;}const k=scene.children,far=camera.far;camera.far=260;camera.updateProjectionMatrix();scene.children=tyKids();const b=scene.fog.far,q=scene.fog.near,c=scene.fog.color.getHex(),u=(TYM.R||TYR[0]).mt.u.uF.value;scene.fog.far=160;scene.fog.near=30;scene.fog.color.setRGB(u.x,u.y,u.z);try{f(.62);}finally{scene.children=k;camera.far=far;camera.updateProjectionMatrix();scene.fog.far=b;scene.fog.near=q;scene.fog.color.setHex(c);}};}
/* light for people: the strongest lamp is where the sun stands */
{const f=applyTime;applyTime=(h,r)=>{const n=f(h,r);if(!TYM.in||!TYM.R)return n;const R=TYM.R,ex=FT.x,ey=(FT.y||0)+1.3,ez=FT.z,L=TYSC.L;L.set(0,.25,0);let cr=0,cg=0,cb=0,sm=0;for(const l of R.L){if(l.wx===undefined||l.on<.01)continue;const dx=l.wx-ex,dy=l.wy-ey,dz=l.wz-ez,m=Math.hypot(dx,dy,dz)+.3;if(m>l.r*1.2)continue;let k=Math.max(0,1-m/(l.r*1.2));k=k*k/(1+m*m*.045)*l.k*l.on;L.x+=dx/m*k;L.y+=dy/m*k;L.z+=dz/m*k;cr+=l.c.r*k;cg+=l.c.g*k;cb+=l.c.b*k;sm+=k;}
  const l=L.length()||1,u=R.mt.u;TYSC.amb=lerp(TYSC.amb,Math.min(.62,.32+sm*.33),.08);hemi.intensity=TYSC.amb+.24;hemi.color.setRGB(.55+u.uA.value.x,.55+u.uA.value.y,.55+u.uA.value.z);hemi.groundColor.setRGB(.34,.30,.27);sun.intensity=Math.min(.85,sm*.75);const mx=Math.max(cr,cg,cb,.001);TYSC.c.setRGB(cr/mx,cg/mx,cb/mx);sun.color.copy(TYSC.c);sun.position.set(ex+L.x/l*60,ey+L.y/l*60,ez+L.z/l*60);sun.target.position.set(ex,ey,ez);FX.night.value=.55;return n;};}
/* nothing out there counts as spotted from in here */
{const f=sighting;sighting=function(...a){if(!TYM.in)f(...a);};}
