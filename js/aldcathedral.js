/* ---------- Aldbury Cathedral ----------
   Pink sandstone on its own green (ALD.at.cathedral, js/am/aldcity.js): two square towers at the front that were going to have spires until somebody did the sums, a
   rose window between them, nave and aisles, transepts, and a round end to the chancel. From outside only: the doors are shut. The stone's made here for the castle too.
     aldStone(k,flood,o)   the material. fd [how open, how far round, what it is, 1 if it's round]: 0 dressed, 1 rubble, 2 blocks, 4 slates, 5 boards, 6 lead, 7 flags, 9 coloured glass, 10 plain glass
     aldFace(p,out,holes,D,dep)  a wall with holes right through its face: the outline and each hole are points, anticlockwise, D how far out the wall is, dep how deep the holes go
     aldArch(x,w,y0,ys,k)  the points of a pointed arch: ys where it starts to bend, k how sharp (1 is the usual)
     aldWin(p,x,w,y0,ys,D,o)  what goes in one: glass, and stone tracery in front of it
     cthBuild()  near by; cthFar()  the skyline
   Its own space: z out of the west doors towards Cathedral Road, y 0 the grass. */
function aldStone(key,flood,o){o=o||{};return worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0b0b0b,shininess:16,...(o.mat||{})}),{photo:'stone',key:'ald'+key,thaw:false,vert:'attribute vec4 fA;varying vec2 vS,vR;varying vec3 vLP,vLN;',vertMain:'vS=vec2(fA.x,fA.z);vR=vec2(fA.y,fA.w);vLP=position;vLN=normal;',frag:'varying vec2 vS,vR;varying vec3 vLP,vLN;',
  color:`float aS=floor(vS.y+.5),aG=0.;vec3 aN=normalize(vLN);{vec3 c=diffuseColor.rgb;vec2 t=normalize(vec2(aN.z,-aN.x)+1e-5);vec2 w=abs(aN.y)>.75?vLP.xz:vR.y>.5?vec2(vR.x,vLP.y):aS<.5?vec2((vLP.x+vLP.z)*.8,vLP.y):vec2(dot(vLP.xz,t),vLP.y);
   if(aS<3.){float big=vn(w*.23+vLP.z*.1),mid=vn(w*1.7),st=vn(vec2(w.x*2.6,w.y*.16+9.));
     if(aS==2.||aS==1.){vec2 z=aS==2.?vec2(.92,.40):vec2(.52,.27),q=w/z;q.x+=.5*mod(floor(q.y),2.)+(aS==1.?.35*h21(vec2(floor(q.y),3.)):0.);vec2 a=fwidth(q),e=abs(fract(q)-.5);float f=smoothstep(.95,.22,max(a.x,a.y)),h=h21(floor(q)),h2=h21(floor(q)+41.);
       c*=mix(1.,.88+.22*h,f*(aS==1.?1.5:1.));c=mix(c,c*vec3(1.10,.93,.86),step(.76,h2)*f*.7);c=mix(c,vec3(dot(c,vec3(.35)))*vec3(1.10,1.02,.95),step(h2,.18)*f*.5);
       float j=max(smoothstep(.482-a.x,.5,e.x),smoothstep(.462-a.y,.5,e.y));c*=1.-j*f*(aS==1.?.42:.32);if(aS==1.)c*=1.+f*.16*(vn(w*13.)-.5);}
     c*=(.80+.34*big)*(.92+.16*mid);c=mix(c,c*vec3(.50,.47,.46),smoothstep(.55,.86,st)*.50*(1.-abs(aN.y)));c=mix(c,c*vec3(.62,.70,.52),smoothstep(1.1,.0,vLP.y-uBase)*.55*(.5+mid));if(aN.y>.6)c=mix(c,c*vec3(.66,.68,.60),.5+.3*mid);}
   else if(aS==4.){vec2 q=vec2(w.x/.34,vLP.y/.17);q.x+=.5*mod(floor(q.y),2.);vec2 a=fwidth(q),e=abs(fract(q)-.5);float f=smoothstep(.9,.25,max(a.x,a.y));c*=.78+.34*mix(.5,h21(floor(q)),f)+.12*vn(w*.8);c*=1.-f*.36*max(smoothstep(.45,.5,e.x),smoothstep(.26,.0,fract(q.y)));c=mix(c,vec3(.30,.33,.22),smoothstep(.62,.9,vn(w*.5+4.))*.35);}
   else if(aS==5.){float r=w.x/.20,a=fwidth(r);c*=(.80+.36*h21(vec2(floor(r),3.)))*(.88+.24*vn(vec2(floor(r)*3.1,w.y*.9)));c*=1.-.5*smoothstep(.40,.5,abs(fract(r)-.5))*smoothstep(.6,.15,a);}
   else if(aS==6.)c*=.86+.2*vn(w*1.3);
   else if(aS==7.){vec2 q=w/vec2(.92,.64);q.x+=.5*mod(floor(q.y),2.);vec2 a=fwidth(q),e=abs(fract(q)-.5);float f=smoothstep(.8,.2,max(a.x,a.y));c*=.86+.22*h21(floor(q))*f+.10*vn(w*3.);c=mix(c,vec3(.24,.27,.14),max(smoothstep(.465-a.x,.5,e.x),smoothstep(.45-a.y,.5,e.y))*f*.7);}
   else if(aS==9.){/* lozenges of coloured glass: near black by day, and lit from inside after dark */vec2 q=vec2(w.x+w.y,w.x-w.y)*2.6,a=fwidth(q),e=abs(fract(q)-.5);float f=smoothstep(1.,.3,max(a.x,a.y)),h=mix(.5,h21(floor(q)+floor(vLP.z)),f);vec3 g=h<.30?vec3(.10,.22,.62):h<.52?vec3(.62,.10,.10):h<.70?vec3(.82,.58,.16):h<.86?vec3(.14,.44,.26):vec3(.80,.76,.62);g=mix(vec3(.42,.30,.30),g,f);g*=1.-f*.85*max(smoothstep(.42,.5,e.x),smoothstep(.42,.5,e.y));c=g*.17+.015;aG=1.;diffuseColor.a=1.;c=mix(c,g,uNight*.35);}
   else if(aS==10.){c=vec3(.07,.085,.11);aG=2.;}
   diffuseColor.rgb=c*mix(.45,1.,vS.x)*(1.-uRain*.22);}`,
  uniforms:{uBase:{value:o.base||0}},defs:'uniform float uBase;',
  emissive:`{if(aG>0.){vec3 vD=normalize(vViewPosition),rw=inverseTransformDirection(reflect(-vD,normal),viewMatrix);float fr=.10+.6*pow(1.-max(dot(vD,normal),0.),3.);
    #if NUM_HEMI_LIGHTS>0
     totalEmissiveRadiance+=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,smoothstep(-.1,.2,rw.y))*fr;
    #endif
    totalEmissiveRadiance+=(aG==1.?diffuseColor.rgb*1.5:vec3(1.,.74,.40)*vColor.r*.85)*uNight;}
   else if(uNight>.01){${flood}}}`});}
/* the light from lamps in the grass, thrown up the walls: strongest low down, in pools */
const ALDFLOOD=(k,y)=>`float side=1.-.75*abs(aN.y),up=max(-aN.y,0.);vec2 w2=vec2(dot(vLP.xz,normalize(vec2(aN.z,-aN.x)+1e-5)),0.);float pool=.72+.28*cos(w2.x*.78);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.76,.54)*uNight*${k.toFixed(2)}*(side*(pool*exp(-max(vLP.y,0.)*${(1/y).toFixed(4)})+.16)+up*.5)*(aS==4.?.30:1.)*mix(.4,1.,vS.x);`;
class StoneGB extends GB{constructor(){super(true);this.fd=[1,0,0,0];}st(n,ao){this.fd=[ao??1,0,n,0];return this;}
  bx(x0,x1,y0,y1,z0,z1,c){this.box(Math.min(x0,x1),y0,Math.min(z0,z1),Math.max(x0,x1),y1,Math.max(z0,z1),c,true);return this;}
  /* something round standing up: L [[height, radius]..], from the bottom. The stones go round it */
  drum(x,z,L,n,c){const C=c.isColor?c:new THREE.Color(c),f=this.fd;for(let j=1;j<L.length;j++){const[a,q]=L[j-1],[b,r]=L[j],l=Math.hypot(b-a,r-q)||1,k=this.k,m=Math.max(q,r);for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,S=Math.sin(t),O=Math.cos(t),fa=[f[0],t*m,f[2],1];this.v(x+S*q,a,z+O*q,S*(b-a)/l,(q-r)/l,O*(b-a)/l,C,fa);this.v(x+S*r,b,z+O*r,S*(b-a)/l,(q-r)/l,O*(b-a)/l,C,fa);if(i){const e=k+i*2;this.i.push(e-2,e,e+1,e-2,e+1,e-1);}}}return this;}
  /* a line of stone, pt to pt */
  run(P,r,c,n){for(let i=1;i<P.length;i++)this.tube(P[i-1],P[i],r,r,n||6,c);return this;}}
const aldV2=P=>P.map(p=>new THREE.Vector2(p[0],p[1]));
function aldFace(p,out,holes,D,dep,c,cj){const s=new THREE.Shape(aldV2(out));for(const h of holes)s.holes.push(new THREE.Path(aldV2(h)));p.geo(new THREE.ShapeGeometry(s),c,new THREE.Matrix4().makeTranslation(0,0,D));const fd=p.fd;p.fd=[.8,0,0,0];
  for(const h of holes)for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length];p.quad([a[0],a[1],D],[b[0],b[1],D],[b[0],b[1],D-dep],[a[0],a[1],D-dep],cj||c);}p.fd=fd;return p;}
function aldPane(p,P,D,c){p.geo(new THREE.ShapeGeometry(new THREE.Shape(aldV2(P))),c,new THREE.Matrix4().makeTranslation(0,0,D));}
function aldArch(x,w,y0,ys,k,n){k=k||1;n=n||6;const R=w*k,h=w/2,am=Math.acos((R-h)/R),P=[[x-h,y0],[x+h,y0]];for(let i=0;i<=n;i++){const a=am*i/n;P.push([x+h-R+R*Math.cos(a),ys+R*Math.sin(a)]);}for(let i=n-1;i>=0;i--){const a=am*i/n;P.push([x-h+R-R*Math.cos(a),ys+R*Math.sin(a)]);}return P;}
const aldRound=(x,y,r,n)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}return P;};
const aldZ=(P,z)=>P.map(q=>[q[0],q[1],z]);
/* o: {k sharpness, dep, c the stone, n how many lights, g the glass, hood, louvre} */
function aldWin(p,x,w,y0,ys,D,o){o=o||{};const dep=o.dep||.5,k=o.k||1,c=o.c||0xcaa08c,z=D-dep+.13,A=aldArch(x,w,y0,ys,k,o.q||6),fd=p.fd,ht=w*k*Math.sin(Math.acos((w*k-w/2)/(w*k)));
  if(o.louvre){p.st(6,.35);aldPane(p,A,D-dep,0x2a2624);p.st(5,.8);const n=Math.floor((ys+ht*.7-y0)/.42);for(let i=0;i<n;i++){const y=y0+.16+i*.42,h=y<ys?w/2:w/2*Math.sqrt(Math.max(0,1-((y-ys)/ht)**2))*.92;p.quad([x-h,y,D-.10],[x+h,y,D-.10],[x+h,y+.30,D-dep+.02],[x-h,y+.30,D-dep+.02],0x5e564e);p.quad([x+h,y-.03,D-.10],[x-h,y-.03,D-.10],[x-h,y+.27,D-dep+.02],[x+h,y+.27,D-dep+.02],0x39332e);}}
  else{p.st(o.g||9);aldPane(p,A,D-dep+.02,0xffffff);p.st(0,.9);const n=o.n??(w<1.25?1:w<2.3?2:w<3.2?3:4),r=o.r||Math.max(.05,Math.min(.10,w*.034)),l=w/n;if(n>1){for(let i=1;i<n;i++)p.tube([x-w/2+i*l,y0,z],[x-w/2+i*l,ys+.02,z],r,r,6,c);for(let i=0;i<n;i++)p.run(aldZ(aldArch(x-w/2+(i+.5)*l,l*.97,ys-.02,ys,.9,4).slice(2),z),r*.85,c,5);
       const R=w*(n===2?.20:.235),cy=ys+ht*(n===2?.52:.50);p.run(aldZ([...aldRound(x,cy,R,16),[x+R,cy]],z),r*.9,c,5);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;p.run(aldZ([...aldRound(x+Math.cos(a)*R*.45,cy+Math.sin(a)*R*.45,R*.42,8),[x+Math.cos(a)*R*.45+R*.42,cy+Math.sin(a)*R*.45]],z),r*.55,c,4);}}
       for(let y=y0+1.1;y<ys-.4;y+=1.1){p.st(6);p.bx(x-w/2,x+w/2,y-.015,y+.015,z-.05,z-.02,0x2a2a2c);p.st(0,.9);}}
  p.st(0);if(o.hood!==false){const H=aldArch(x,w+.36,ys-.35,ys,(w*k+.18)/(w+.36),o.q||6);p.run(aldZ([H[1],...H.slice(2),H[0]],D+.03),.085,c,6);for(const s of[-1,1])p.cbox(x+s*(w/2+.18),ys-.40,D+.05,.24,.20,.22,c,true);}
  if(!o.nosill)p.quad([x-w/2-.14,y0-.02,D+.12],[x+w/2+.14,y0-.02,D+.12],[x+w/2+.14,y0+.16,D-dep+.05],[x-w/2-.14,y0+.16,D-dep+.05],c),p.bx(x-w/2-.14,x+w/2+.14,y0-.20,y0-.02,D-.05,D+.12,c);p.fd=fd;return A;}
/* a buttress on the wall at D, in steps: L [[top, how far out]..] from the bottom, sloped where it goes in */
function aldButt(p,x,w,D,L,c,c2,y0){let y=y0??-1.2;for(let i=0;i<L.length;i++){const[t,d]=L[i],e=L[i+1]?L[i+1][1]:0,sl=(d-e)*1.25;p.st(2);p.bx(x-w/2,x+w/2,y,t,D-.1,D+d,c);p.st(0);p.quad([x-w/2-.05,t,D+d+.05],[x+w/2+.05,t,D+d+.05],[x+w/2+.05,t+sl,D+e],[x-w/2-.05,t+sl,D+e],c2);p.bx(x-w/2-.05,x+w/2+.05,t-.10,t,D-.1,D+d+.05,c2);for(const s of[-1,1]){const X=x+s*(w/2),A=[X,t,D+d],B=[X,t+sl,D+e],C=[X,t,D+e];s>0?p.tri(A,C,B,c):p.tri(C,A,B,c);}y=t;}}
/* a pitched roof along z between z0 and z1: half width, eaves, ridge */
function aldPitch(p,x0,hw,y0,y1,z0,z1,c,cr){p.st(4);p.quad([x0+hw,y0,z1],[x0+hw,y0,z0],[x0,y1,z0],[x0,y1,z1],c);p.quad([x0-hw,y0,z0],[x0-hw,y0,z1],[x0,y1,z1],[x0,y1,z0],c);p.st(0,.6);p.quad([x0-hw,y0-.02,z1],[x0-hw,y0-.02,z0],[x0+hw,y0-.02,z0],[x0+hw,y0-.02,z1],0x5a4a42);p.st(0);p.bx(x0-.13,x0+.13,y1-.10,y1+.10,z0,z1,cr||0x7a5a50);}

/* ================= the building ================= */
const CTH={hw:5.6,aw:11,ey:15.8,ry:22.6,n:6,bz:5,z0:24.4,tz:[-14,-5.6],tx:14.6,cy:14.2,cz:-26,TX:9.6,TZ:28.2,TH:3.8,TT:35,
  C:0xd9ad99,C2:0xe6c8b6,C3:0xc09682,SL:0x4c525a};
function*cthBuild(){const p=new StoneGB(),K=CTH,{C,C2,C3,SL}=K,sides=f=>{for(const s of[-1,1]){p.at(0,0,0,s*Math.PI/2);f(s,z=>-s*z);p.m=null;}},SK=(K.ry-K.ey)/(K.hw+.55);
  /* ---- aisles, clerestory, and what holds them up ---- */
  const zc=i=>K.z0-K.bz*(i+.5),zb=i=>K.z0-K.bz*i,ze=K.z0-K.bz*K.n;
  sides((s,X)=>{const a=Math.min(X(K.z0+.2),X(ze)),b=Math.max(X(K.z0+.2),X(ze)),H=[],H2=[],r=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
    for(let i=0;i<K.n;i++){const x=X(zc(i));H.push(i===K.n-1&&s>0?aldArch(x,1.5,0,2.3,1):aldArch(x,2.1,2.4,4.7));for(const e of[-.95,.95])H2.push(aldArch(x+e,1.15,11.6,13.6,.95));}
    p.st(2);aldFace(p,r(a,b,-1.2,7.7),H,K.aw,.55,C,C2);aldFace(p,r(a,b,10.3,K.ey),H2,K.hw,.45,C,C2);
    for(let i=0;i<K.n;i++){const x=X(zc(i));if(i===K.n-1&&s>0){/* the side door */p.st(5);aldPane(p,H[i],K.aw-.42,0x5a3626);p.st(0);p.run(aldZ([...aldArch(x,1.9,0,2.3,1).slice(1),[x-.95,0]],K.aw+.04),.13,C2,7);p.bx(x-1.5,x+1.5,-.6,.05,K.aw-.5,K.aw+.9,C2);p.st(6);for(const y of[.7,1.8])p.bx(x-.66,x+.66,y,y+.07,K.aw-.42,K.aw-.39,0x26241f);}
      else aldWin(p,x,2.1,2.4,4.7,K.aw,{c:C2,dep:.55});for(const e of[-.95,.95])aldWin(p,x+e,1.15,11.6,13.6,K.hw,{c:C2,k:.95,dep:.45,n:1});}
    /* strings, plinth, parapet, corbels */p.st(0);p.bx(a,b,-1.2,.55,K.aw,K.aw+.22,C3);p.quad([a,.55,K.aw+.22],[b,.55,K.aw+.22],[b,.72,K.aw],[a,.72,K.aw],C2);p.bx(a,b,1.95,2.10,K.aw,K.aw+.10,C2);p.bx(a,b,7.45,7.7,K.aw-.1,K.aw+.24,C2);p.st(2);p.bx(a,b,7.7,8.35,K.aw-.32,K.aw+.10,C);p.st(0);p.bx(a,b,8.35,8.5,K.aw-.42,K.aw+.20,C2);
    p.bx(a,b,K.ey-.28,K.ey,K.hw-.1,K.hw+.40,C2);for(let x=a+.4;x<b;x+=.8)p.cbox(x,K.ey-.42,K.hw+.18,.26,.30,.36,C2,true);p.bx(a,b,11.25,11.4,K.hw,K.hw+.10,C2);
    for(let x=a+.4;x<b;x+=.7)p.cbox(x,7.32,K.aw+.1,.22,.22,.22,C2,true);
    /* aisle roof */p.st(4);p.quad([a,7.9,K.aw-.3],[b,7.9,K.aw-.3],[b,10.7,K.hw],[a,10.7,K.hw],SL);p.st(6);p.bx(a,b,10.62,10.8,K.hw,K.hw+.14,0x7b8288);
    for(let i=1;i<=K.n;i++){const x=X(i===K.n?ze+.5:zb(i));aldButt(p,x,.95,K.aw,[[3.6,1.35],[7.0,.85]],C,C2);
      /* a pinnacle on top, and an arch from it across to the high wall */p.st(2);p.bx(x-.40,x+.40,7.0,9.3,K.aw-.35,K.aw+.45,C);p.st(0);p.bx(x-.48,x+.48,9.3,9.46,K.aw-.43,K.aw+.53,C2);const q=[[x-.40,9.46,K.aw+.45],[x+.40,9.46,K.aw+.45],[x+.40,9.46,K.aw-.35],[x-.40,9.46,K.aw-.35]],t=[x,11.6,K.aw+.05];for(let k=0;k<4;k++)p.tri(q[k],q[(k+1)%4],t,C2);p.tube([x,11.5,K.aw+.05],[x,11.85,K.aw+.05],.10,.13,6,C2,true);
      const n=7,at=u=>{const z=lerp(K.aw-.3,K.hw-.05,u);return[z,lerp(8.7,13.9,u),lerp(7.9,12.9,u)-.0+Math.sin(u*Math.PI*.5)*.0-(1-Math.pow(1-u,2))*-.25-.9*Math.sin(u*Math.PI)*-.55];};p.st(2);for(let k=0;k<n;k++){const A=at(k/n),B=at((k+1)/n);for(const e of[-1,1]){const E=x+e*.24,P=[[E,A[2],A[0]],[E,B[2],B[0]],[E,B[1],B[0]],[E,A[1],A[0]]];e>0?p.quad(...P,C):p.quad(P[1],P[0],P[3],P[2],C);}p.st(0);p.quad([x-.3,A[1],A[0]],[x+.3,A[1],A[0]],[x+.3,B[1],B[0]],[x-.3,B[1],B[0]],C2);p.quad([x+.24,A[2],A[0]],[x-.24,A[2],A[0]],[x-.24,B[2],B[0]],[x+.24,B[2],B[0]],C3);p.st(2);}}
    /* the back of the aisle, where it stops at the transept */});yield;
  aldPitch(p,0,K.hw+.55,K.ey,K.ry,-13.7,31,SL);{const z=-14.05,h=K.hw+.3;p.st(2);p.quad([h,K.cy,z],[-h,K.cy,z],[-h,K.ey,z],[h,K.ey,z],C);p.tri([h,K.ey,z],[-h,K.ey,z],[0,K.ry-.1,z],C);p.st(0);for(const e of[-1,1]){const u=K.hw+.6,Q=(a,b,c,d)=>e>0?p.quad(b,a,d,c,C2):p.quad(a,b,c,d,C2);Q([e*u,K.ey-.2,z-.12],[e*u,K.ey+.3,z-.12],[0,K.ry+.35,z-.12],[0,K.ry-.2,z-.12]);Q([e*u,K.ey+.3,z+.45],[0,K.ry+.35,z+.45],[0,K.ry+.35,z-.12],[e*u,K.ey+.3,z-.12]);}}
  p.st(0);for(let z=-13;z<24;z+=.62)p.cbox(0,K.ry+.24,z,.05,.30,.22,0x5a4a44,true);yield;
  /* ---- transepts ---- */
  {const[z0,z1]=K.tz,zm=(z0+z1)/2,h=(z1-z0)/2,rr=K.ey+(h+.45)*SK;sides((s,X)=>{const m=X(zm),out=[[m-h,-1.2],[m+h,-1.2],[m+h,K.ey],[m,K.ey+h*SK],[m-h,K.ey]],A=aldArch(m,3.7,4.6,9.6);p.st(2);aldFace(p,out,[A,aldRound(m,17.2,.85,20)],K.tx,.7,C,C2);aldWin(p,m,3.7,4.6,9.6,K.tx,{c:C2,dep:.7,n:3,r:.10});p.st(9);aldPane(p,aldRound(m,17.2,.85,20),K.tx-.6,0xffffff);p.st(0);p.run(aldZ([...aldRound(m,17.2,1.0,20),[m+1,17.2]],K.tx+.03),.12,C2,6);for(let i=0;i<3;i++){const a=i*Math.PI/3;p.tube([m+Math.cos(a)*.85,17.2+Math.sin(a)*.85,K.tx-.45],[m-Math.cos(a)*.85,17.2-Math.sin(a)*.85,K.tx-.45],.06,.06,5,C2);}
     /* the gable's coping, and its cross */for(const e of[-1,1]){const P=(u,v,z)=>[m+e*u,v,z],Q=(a,b,c,d,k)=>e>0?p.quad(a,b,c,d,k):p.quad(b,a,d,c,k),y0=K.ey-.25,y1=K.ey+h*SK+.42,u0=h+.45;Q(P(u0,y0,K.tx+.18),P(u0,y0+.4,K.tx+.18),P(0,y1,K.tx+.18),P(0,y1-.42,K.tx+.18),C2);Q(P(u0,y0+.4,K.tx+.18),P(u0,y0+.4,K.tx-.42),P(0,y1,K.tx-.42),P(0,y1,K.tx+.18),C2);Q(P(u0,y0+.4,K.tx-.42),P(u0,y0,K.tx-.42),P(0,y1-.42,K.tx-.42),P(0,y1,K.tx-.42),C2);p.cbox(m+e*(h+.2),y0,K.tx-.12,.6,.6,.66,C2,true);aldButt(p,m+e*(h-.45),1.0,K.tx,[[5,1.2],[10.5,.7]],C,C2);}
     cthCross(p,m,K.ey+h*SK+.4,K.tx-.12,C2,1);
     p.bx(m-h,m+h,-1.2,.55,K.tx,K.tx+.22,C3);p.bx(m-h,m+h,3.9,4.1,K.tx,K.tx+.12,C2);p.bx(m-h,m+h,14.9,15.1,K.tx,K.tx+.12,C2);
     /* its roof, back to the middle */p.st(4);for(const e of[-1,1]){const u=h+.45,z=K.tx-.4;e>0?p.quad([m+u,K.ey-.1,z],[m+u,K.ey-.1,0],[m,rr,0],[m,rr,z],SL):p.quad([m-u,K.ey-.1,0],[m-u,K.ey-.1,z],[m,rr,z],[m,rr,0],SL);}p.st(0);p.bx(m-.13,m+.13,rr-.1,rr+.1,0,K.tx-.4,0x7a5a50);});
   /* the side walls of the arms */for(const e of[-1,1]){p.at(0,0,zm,e>0?0:Math.PI);for(const s of[-1,1]){const x=s*(K.aw+(K.tx-K.aw)/2-(e<0?2.4:0)),w0=5.2,x0=s>0?w0:-K.tx,x1=s>0?K.tx:-w0,wh=e<0?x:s*12.95;p.st(2);aldFace(p,[[x0,-1.2],[x1,-1.2],[x1,K.ey],[x0,K.ey]],[aldArch(wh,1.3,5,10)],h,.5,C,C2);aldWin(p,wh,1.3,5,10,h,{c:C2,n:1});p.st(0);p.bx(x0,x1,K.ey-.28,K.ey-.02,h-.1,h+.38,C2);p.bx(x0,x1,-1.2,.55,h,h+.2,C3);}p.m=null;}}
  yield;
  /* ---- the chancel, and its round end ---- */
  {const z1=K.tz[0],z0=K.cz,hw=5.4,Y=K.cy,rr=Y+(hw+.5)*SK;sides((s,X)=>{const a=Math.min(X(z0),X(z1)),b=Math.max(X(z0),X(z1)),l=(b-a)/3,H=[];for(let i=0;i<3;i++)H.push(aldArch(a+(i+.5)*l,1.8,3.6,9.2));p.st(2);aldFace(p,[[a,-1.2],[b,-1.2],[b,Y],[a,Y]],H,hw,.55,C,C2);for(let i=0;i<3;i++)aldWin(p,a+(i+.5)*l,1.8,3.6,9.2,hw,{c:C2,dep:.55});p.st(0);p.bx(a,b,-1.2,.55,hw,hw+.22,C3);p.bx(a,b,3.0,3.18,hw,hw+.12,C2);p.bx(a,b,Y-.28,Y,hw-.1,hw+.4,C2);for(let x=a+.4;x<b;x+=.8)p.cbox(x,Y-.42,hw+.18,.26,.3,.34,C2,true);for(let i=0;i<=2;i++)aldButt(p,X(z1-(i+1)*4),.85,hw,[[4.2,1.2],[10.4,.75]],C,C2);});
   aldPitch(p,0,hw+.5,Y,rr,z0,z1+1,SL);const ap=hw*Math.cos(Math.PI/10),w=2*hw*Math.sin(Math.PI/10),R=hw+.5;
   for(let i=0;i<5;i++){const t=(18+36*i)*Math.PI/180,rot=Math.atan2(Math.cos(t),-Math.sin(t));p.at(0,0,z0,rot);p.st(2);aldFace(p,[[-w/2,-1.2],[w/2,-1.2],[w/2,Y],[-w/2,Y]],[aldArch(0,1.6,3.6,9.4)],ap,.55,C,C2);aldWin(p,0,1.6,3.6,9.4,ap,{c:C2,dep:.55});p.st(0);p.bx(-w/2-.05,w/2+.05,-1.2,.55,ap,ap+.22,C3);p.bx(-w/2,w/2,3.0,3.18,ap,ap+.12,C2);p.bx(-w/2-.1,w/2+.1,Y-.28,Y,ap-.1,ap+.4,C2);p.m=null;
     const t0=36*i*Math.PI/180,t1=t0+Math.PI/5,q=a=>[Math.cos(a)*R,Y,z0-Math.sin(a)*R];p.st(4);p.tri(q(t0),q(t1),[0,rr,z0],SL);p.st(0,.6);p.tri(q(t1),q(t0),[0,Y,z0],0x5a4a42);if(i){p.at(0,0,z0,Math.atan2(Math.cos(t0),-Math.sin(t0)));aldButt(p,0,.8,hw-.05,[[4.2,1.15],[10.4,.7]],C,C2);p.m=null;}}
   cthCross(p,0,rr+.1,z0,C2,.8);}
  yield;
  /* ---- the west front ---- */
  {const D=31.1,h=5.9,yg=17,ap=24.4,rs=3.05,ry=12.9,door=aldArch(0,4.9,-.1,3.3,.95,8);
   p.st(2);const G=[];for(let i=0;i<7;i++)G.push(aldArch(-4.35+i*1.45,.98,7.35,8.55,1,4));aldFace(p,[[-h,-1.2],[h,-1.2],[h,yg],[0,ap],[-h,yg]],[door,...G,aldRound(0,ry,rs,40),aldArch(0,1.0,18.6,19.9,1)],D,.8,C,C2);
   /* the doors: orders of arches, each a little further in, with shafts to stand on */
   for(let k=0;k<4;k++){const w=4.55-k*.62,z=D-.30-k*.42,A=aldArch(0,w,0,3.3,.95,8);p.st(0,1-k*.08);p.run(aldZ(A.slice(2),z),.17,k%2?C:C2,8);if(k%2===0)for(let i=3;i<A.length-1;i++){const a=A[i],b=A[i+1];p.cbox((a[0]+b[0])/2*1.055,3.3+((a[1]+b[1])/2-3.3)*1.055,z+.10,.16,.16,.14,C2,true);}for(const s of[-1,1]){const x=s*w/2;p.tube([x,.42,z],[x,3.05,z],.115,.115,10,k%2?0x8c5a4c:C2);p.tube([x,.0,z],[x,.30,z],.21,.21,8,C2,true);p.tube([x,.30,z],[x,.42,z],.19,.12,10,C2);p.tube([x,3.02,z],[x,3.28,z],.12,.22,10,C2);p.cbox(x,3.34,z,.48,.12,.46,C2,true);p.bx(x,x+s*.34,0,3.3,z-.34,z-.02,C);}
     /* the step of wall between one order and the next */const B=aldArch(0,w+.1,0,3.3,.95,8),E=aldArch(0,w-.62,0,3.3,.95,8);p.st(2,.85-k*.1);for(let i=1;i<A.length;i++){const j=(i+1)%A.length;if(j===0)continue;p.quad([E[i][0],E[i][1],z-.2],[B[i][0],B[i][1],z-.2],[B[j][0],B[j][1],z-.2],[E[j][0],E[j][1],z-.2],C);p.quad([E[i][0],E[i][1],z-.2],[E[j][0],E[j][1],z-.2],[E[j][0],E[j][1],z-.62],[E[i][0],E[i][1],z-.62],C3);}
     {const j=A.length-1;p.quad([E[j][0],E[j][1],z-.2],[B[j][0],B[j][1],z-.2],[B[0][0],B[0][1],z-.2],[E[0][0],E[0][1],z-.2],C);p.quad([E[j][0],E[j][1],z-.2],[E[0][0],E[0][1],z-.2],[E[0][0],E[0][1],z-.62],[E[j][0],E[j][1],z-.62],C3);}}
   /* two oak leaves with iron on them, and over them a carving. It's a whale, or the mason's idea of one */
   const Z=D-2.05;p.st(5,.8);for(const s of[-1,1])p.bx(s*.02,s*1.32,.05,3.12,Z-.1,Z,0x5e3a28);p.st(0);p.bx(-.09,.09,.05,3.12,Z-.05,Z+.10,C2);p.bx(-1.5,1.5,3.10,3.34,Z-.1,Z+.12,C2);p.st(6);for(const s of[-1,1]){for(const y of[.75,1.65,2.55]){p.bx(s*.22,s*1.30,y,y+.075,Z,Z+.03,0x24221f);for(const e of[-1,1])p.tube([s*.32,y+.04,Z+.02],[s*.16,y+.04+e*.20,Z+.02],.025,.012,4,0x24221f);}p.tube([s*.24,1.32,Z+.03],[s*.24,1.32,Z+.09],.03,.03,6,0x24221f,true);const R=aldZ([...aldRound(s*.24,1.22,.10,12),[s*.24+.10,1.22]],Z+.08);p.run(R,.016,0x24221f,5);}
   {p.st(0,.85);const T=aldArch(0,2.62,3.34,3.34,.95,8);aldPane(p,T.slice(1),Z,C);const o=(x,y,rx,ry,r,c)=>p.geo(new THREE.SphereGeometry(1,14,10),c||C2,new THREE.Matrix4().compose(new THREE.Vector3(x,y,Z+.01),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),r),new THREE.Vector3(rx,ry,.10)));o(-.02,4.12,.56,.21,.22);o(-.42,4.03,.26,.17,.1);o(.52,4.30,.20,.055,.75);o(.62,4.18,.18,.05,-.35);o(.06,4.40,.07,.20,-.35);o(-.18,3.93,.20,.06,-.7);p.tube([-.55,4.08,Z+.10],[-.55,4.08,Z+.115],.022,.022,6,C3,true);for(let k=0;k<3;k++){const P=[];for(let i=0;i<=14;i++)P.push([-1.02+i*.145+(k===2?.0:0),3.50+k*.13+Math.sin(i*1.25+k*1.4)*.045,Z+.03]);p.run(P.filter(q=>Math.abs(q[0])<1.10-k*.06),.028,C2,4);}}
   p.st(7);p.bx(-2.6,2.6,-.6,.05,Z-.2,D+.05,0xbda79a);
   /* seven in a row over the door. Nobody's sure who they are, but one of them has a parcel */
   for(let i=0;i<7;i++){const x=-4.35+i*1.45;p.st(2,.6);aldPane(p,G[i],D-.55,C3);p.st(0);p.bx(x-.55,x+.55,7.12,7.35,D-.5,D+.14,C2);const h=1.12+.10*Math.sin(i*2.3),z=D-.18;p.tube([x,7.35,z],[x,7.35+h*.55,z],.21,.15,9,C2);p.tube([x,7.35+h*.55,z],[x,7.35+h*.80,z],.17,.09,9,C2);p.geo(new THREE.SphereGeometry(.115,10,8),C2,new THREE.Matrix4().setPosition(x+.02*Math.sin(i*4),7.35+h*.92,z));p.tube([x-.15,7.35+h*.7,z],[x-.10,7.35+h*.45,z+.16],.05,.045,6,C2);p.tube([x+.15,7.35+h*.7,z],[x+.10,7.35+h*.45,z+.16],.05,.045,6,C2);if(i===4)p.cbox(x,7.35+h*.5,z+.2,.26,.22,.18,C2,true);p.run(aldZ(aldArch(x,1.16,7.35,8.55,1,4).slice(1),D+.03),.07,C2,5);p.tube([x+.725,7.35,D+.05],[x+.725,8.5,D+.05],.07,.07,7,C2);}
   p.bx(-h,h,6.85,7.05,D-.05,D+.2,C2);p.bx(-h,h,9.55,9.75,D-.05,D+.2,C2);p.bx(-h,h,16.5,16.72,D-.05,D+.2,C2);p.st(5,.7);aldPane(p,aldArch(0,1.0,18.6,19.9,1),D-.4,0x4a4038);p.st(0);p.run(aldZ(aldArch(0,1.25,18.5,19.9,1).slice(1),D+.03),.08,C2,6);
   /* the rose: twelve petals round one, and small ones between their tips */
   {const z=D-.42,o=(x,y,r,q,n)=>p.run(aldZ([...aldRound(x,y,r,n||20),[x+r,y]],z),q,C2,6);p.st(9);aldPane(p,aldRound(0,ry,rs,40),D-.62,0xffffff);p.st(0);o(0,ry,.62,.10);o(0,ry,2.12,.055,36);for(let i=0;i<12;i++){const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a),b=a+Math.PI/12;p.tube([c*.62,ry+s*.62,z],[c*2.18,ry+s*2.18,z],.075,.06,6,C2);o(Math.cos(b)*1.72,ry+Math.sin(b)*1.72,.40,.045,12);o(Math.cos(a)*2.58,ry+Math.sin(a)*2.58,.42,.055,12);}for(let i=0;i<6;i++){const a=i*Math.PI/3;o(Math.cos(a)*.33,ry+Math.sin(a)*.33,.20,.04,10);}for(const[r,q,d]of[[rs+.02,.15,.0],[rs+.30,.11,.08]])p.run(aldZ([...aldRound(0,ry,r,40),[r,ry]],D+d),q,C2,7);}
   for(const e of[-1,1]){const P=(u,v,z)=>[e*u,v,z],Q=(a,b,c,d,k)=>e>0?p.quad(a,b,c,d,k):p.quad(b,a,d,c,k),y0=yg-.1,y1=ap+.5;Q(P(h,y0,D+.2),P(h,y0+.45,D+.2),P(0,y1,D+.2),P(0,y1-.5,D+.2),C2);Q(P(h,y0+.45,D+.2),P(h,y0+.45,D-.5),P(0,y1,D-.5),P(0,y1,D+.2),C2);p.st(2);Q(P(0,ap,D-.5),P(0,yg,D-.5),P(h,yg,D-.5),P(h,yg,D-.5),C);p.tri(...(e>0?[P(h,yg,D-.5),P(0,yg,D-.5),P(0,ap,D-.5)]:[P(0,yg,D-.5),P(h,yg,D-.5),P(0,ap,D-.5)]),C);p.st(0);}
   cthCross(p,0,ap+.45,D-.12,C2,1.2);}
  yield;
  /* ---- the towers ---- */
  for(const s of[-1,1]){const h=K.TH,T=K.TT;for(let f=0;f<4;f++){p.at(s*K.TX,0,K.TZ,f*Math.PI/2);const low=f===0||f===(s>0?1:3),H=[],wn=[];
      if(low){H.push(aldArch(0,2.0,2.6,5.6));wn.push([0,2.0,2.6,5.6,{}]);for(const e of[-1,1]){H.push(aldArch(e*1.15,1.0,11.2,15.6,1));wn.push([e*1.15,1.0,11.2,15.6,{n:1}]);}}
      for(const e of[-1,1]){H.push(aldArch(e*1.28,1.62,22.6,30.6,.95));wn.push([e*1.28,1.62,22.6,30.6,{louvre:1,k:.95,dep:.6}]);}
      p.st(2);aldFace(p,[[-h,-1.2],[h,-1.2],[h,T],[-h,T]],H,h,.6,C,C2);for(const[x,w,a,b,o]of wn)aldWin(p,x,w,a,b,h,{c:C2,dep:.6,...o});
      p.st(0);p.tube([0,22.5,h+.02],[0,30.6,h+.02],.12,.12,8,C2);p.bx(-h-.1,h+.1,-1.2,.6,h,h+.26,C3);p.quad([-h-.1,.6,h+.26],[h+.1,.6,h+.26],[h+.1,.8,h],[-h-.1,.8,h],C2);
      for(const[y,d]of[[9.55,.2],[18.7,.24],[34.1,.22]]){p.bx(-h-.1,h+.1,y,y+.22,h-.05,h+d,C2);p.quad([-h-.1,y+.22,h+d],[h+.1,y+.22,h+d],[h+.1,y+.36,h],[-h-.1,y+.36,h],C2);}
      for(let x=-h+.95;x<h-.6;x+=.62)p.cbox(x,33.88,h+.10,.26,.36,.26,C2,true);
      /* a row of blind arches half way up */if(low)for(let i=0;i<6;i++){const x=-2.2+i*.88;p.run(aldZ(aldArch(x,.80,16.9,17.7,1,3).slice(1),h+.02),.055,C2,5);p.tube([x+.44,16.9,h+.04],[x+.44,17.7,h+.04],.055,.055,6,C2);}
      /* the parapet, pierced with quatrefoils, and its coping */{const R=[];for(let i=0;i<5;i++)R.push(aldRound(-2.4+i*1.2,35.65,.36,10));p.st(2);aldFace(p,[[-h,T-.02],[h,T-.02],[h,36.3],[-h,36.3]],R,h+.02,.34,C,C2);p.st(0,.5);p.quad([h-.4,T,h-.33],[-h+.4,T,h-.33],[-h+.4,36.3,h-.33],[h-.4,36.3,h-.33],C3);p.st(0);p.bx(-h-.1,h+.1,36.3,36.5,h-.44,h+.16,C2);for(const r of R)p.run(aldZ([...r,r[0]],h-.02),.05,C2,4);}p.m=null;}
    /* square corners standing a little proud, with a stub on top of each: that's as near as it got to a spire */
    for(const a of[-1,1])for(const b of[-1,1]){const x=s*K.TX+a*(h-.42),z=K.TZ+b*(h-.42),q=(y0,y1,r)=>{p.st(2);p.bx(x-r,x+r,y0,y1,z-r,z+r,C);p.st(0);const e=r-.10,Y=y1+.34;for(let k=0;k<4;k++){const u=[[-1,1],[1,1],[1,-1],[-1,-1]],A=u[k],B=u[(k+1)%4];p.quad([x+A[0]*(r+.05),y1,z+A[1]*(r+.05)],[x+B[0]*(r+.05),y1,z+B[1]*(r+.05)],[x+B[0]*e,Y,z+B[1]*e],[x+A[0]*e,Y,z+A[1]*e],C2);}};q(-1.2,9.2,.92);q(9.2,18.4,.80);q(18.4,33.9,.68);q(33.9,36.9,.60);p.st(0);p.bx(x-.70,x+.70,36.9,37.12,z-.70,z+.70,C2);const t=[x,38.5,z],u=[[-.6,.6],[.6,.6],[.6,-.6],[-.6,-.6]];for(let k=0;k<4;k++){const A=u[k],B=u[(k+1)%4];p.tri([x+A[0],37.12,z+A[1]],[x+B[0],37.12,z+B[1]],t,C2);}p.tube([x,38.3,z],[x,38.75,z],.10,.14,6,C2,true);}
    p.st(6);{const x=s*K.TX,z=K.TZ,q=[[x-h+.3,T+.1,z+h-.3],[x+h-.3,T+.1,z+h-.3],[x+h-.3,T+.1,z-h+.3],[x-h+.3,T+.1,z-h+.3]],t=[x,T+1.25,z];for(let k=0;k<4;k++)p.tri(q[k],q[(k+1)%4],t,0x747b82);}yield;}
  return p;}
/* a stone cross on a foot */
function cthCross(p,x,y,z,c,k){p.st(0);const m=p.m;p.bx(x-.22*k,x+.22*k,y-.1,y+.28*k,z-.22*k,z+.22*k,c);p.bx(x-.09*k,x+.09*k,y+.2*k,y+1.5*k,z-.09*k,z+.09*k,c);p.bx(x-.45*k,x+.45*k,y+.92*k,y+1.10*k,z-.085*k,z+.085*k,c);p.run([...Array(13)].map((_,i)=>[x+Math.cos(i*Math.PI/6)*.27*k,y+1.01*k+Math.sin(i*Math.PI/6)*.27*k,z]),.045*k,c,5);p.m=m;}
/* from across the city: the same shape, with its windows painted on */
function cthFar(){const p=new StoneGB(),K=CTH,{C,C2,SL}=K,W=(x,w,y0,y1,D,g)=>{p.st(g||9);p.quad([x-w/2,y0,D],[x+w/2,y0,D],[x+w/2,y1,D],[x-w/2,y1,D],0xffffff);};p.st(2);p.bx(-K.aw,K.aw,-1.2,8.4,-5.6,28,C);p.bx(-K.hw,K.hw,0,K.ey,-22,30,C);aldPitch(p,0,K.hw+.55,K.ey,K.ry,-22,31,SL);p.st(4);for(const s of[-1,1]){const a=[s*K.aw,8.3],b=[s*K.hw,10.8];s>0?p.quad([a[0],a[1],28],[a[0],a[1],-5.6],[b[0],b[1],-5.6],[b[0],b[1],28],SL):p.quad([a[0],a[1],-5.6],[a[0],a[1],28],[b[0],b[1],28],[b[0],b[1],-5.6],SL);}
  p.st(2);p.bx(-K.tx,K.tx,-1.2,K.ey,-14,-5.6,C);p.tri([-5.9,17,31.1],[5.9,17,31.1],[0,24.4,31.1],C);p.bx(-5.9,5.9,0,17,30,31.1,C);p.bx(-5.4,5.4,-1.2,K.cy,-28,-14,C);p.bx(-3.4,3.4,-1.2,K.cy,-31.2,-28,C);aldPitch(p,0,5.9,K.cy,20.7,-27,-13,SL);p.st(4);p.tri([-5.9,K.cy,-27],[0,20.7,-27],[-3,K.cy,-31.6],SL);p.tri([3,K.cy,-31.6],[0,20.7,-27],[5.9,K.cy,-27],SL);p.tri([-3,K.cy,-31.6],[0,20.7,-27],[3,K.cy,-31.6],SL);
  for(const s of[-1,1]){p.at(0,0,0,s*Math.PI/2);const m=s*9.8,h=4.2,r=K.ey+4.65*1.105;p.st(2);p.tri([m-h,K.ey,K.tx],[m+h,K.ey,K.tx],[m,K.ey+4.65,K.tx],C);p.st(4);p.quad([m+4.65,K.ey-.1,K.tx],[m+4.65,K.ey-.1,0],[m,r,0],[m,r,K.tx],SL);p.quad([m-4.65,K.ey-.1,0],[m-4.65,K.ey-.1,K.tx],[m,r,K.tx],[m,r,0],SL);W(m,3.4,4.6,12,K.tx+.03);for(let i=0;i<K.n;i++){const x=-s*(K.z0-K.bz*(i+.5));W(x,1.8,2.4,6.2,K.aw+.03);W(x,2.8,11.6,14.4,K.hw+.03);}p.m=null;}
  p.st(9);p.geo(new THREE.CircleGeometry(3,20),0xffffff,new THREE.Matrix4().setPosition(0,12.9,31.14));p.st(5);p.quad([-1.8,0,31.14],[1.8,0,31.14],[1.4,5.6,31.14],[-1.4,5.6,31.14],0x4a3026);
  for(const s of[-1,1]){const x=s*K.TX,h=K.TH;p.st(2);p.bx(x-h,x+h,-1.2,36.5,K.TZ-h,K.TZ+h,C);for(const a of[-1,1])for(const b of[-1,1]){const X=x+a*3.4,Z=K.TZ+b*3.4;p.bx(X-.65,X+.65,0,37.1,Z-.65,Z+.65,C2);p.st(0);p.tube([X,37.1,Z],[X,38.7,Z],.8,.05,4,C2);p.st(2);}for(let f=0;f<4;f++){p.at(x,0,K.TZ,f*Math.PI/2);for(const e of[-1,1]){p.st(6);p.quad([e*1.28-.75,22.6,h+.06],[e*1.28+.75,22.6,h+.06],[e*1.28+.75,32,h+.06],[e*1.28-.75,32,h+.06],0x2c2624);W(e*1.15,.9,11.2,16.2,h+.06);}p.st(0);p.bx(-h-.1,h+.1,18.7,19,h,h+.2,C2);p.bx(-h-.1,h+.1,9.5,9.8,h,h+.2,C2);p.m=null;}}
  return p;}

/* ==== in the world ==== */
const ALDC={near:null,far:null,g:null};
/* a site's own space, and back again */
const aldAt=k=>{const s=ALD.at[k];return{...s,W:(x,z)=>[s.x+x*s.oz+z*s.ox,s.z-x*s.ox+z*s.oz],L:(X,Z)=>{const a=X-s.x,b=Z-s.z;return[a*s.oz-b*s.ox,a*s.ox+b*s.oz];}};};
/* a path of flags lying on the grass. L: [[x,z,half its width]..] in the site's own space */
function aldPath(p,A,L,up){p.st(7);const Y=(x,z)=>{const[a,b]=A.W(x,z);return groundH(a,b)-A.y+(up||.05);};let pv=null;for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;L[i].n=[nx,nz];}
  for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.5));for(let k=i>1?1:0;k<=n;k++){const t=k/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),w=lerp(a[2],b[2],t),nx=lerp(a.n[0],b.n[0],t),nz=lerp(a.n[1],b.n[1],t),r=[-1,0,1].map(e=>[x+nx*w*e,Y(x+nx*w*e,z+nz*w*e),z+nz*w*e]);if(pv)for(let j=0;j<2;j++)p.quad(pv[j],r[j],r[j+1],pv[j+1],0x8b7f75);pv=r;}}}
if(ALD.at.cathedral){const A=ALDC.A=aldAt('cathedral');const box=(x,z,w,d,h)=>{const[X,Z]=A.W(x,z);addRect(X,Z,w,d,A.rot,A.y-2,A.y+(h||20));};
  box(0,9.6,11.5,15.3);box(0,28,13.5,3.1);for(const s of[-1,1])box(s*8.2,28.1,5.5,4.1);box(0,-9.8,14.9,4.4);box(0,-20,6.2,6.4);{const[X,Z]=A.W(0,-26);addCirc(X,Z,5.9,A.y-2,A.y+20);}for(const s of[-1,1])for(let i=1;i<=6;i++)box(s*12.0,i===6?-5.1:24.4-5*i,.5,.5,8);
  /* nobody's tree on the path, or in the doorway */for(let z=36;z<206;z+=7){const[x,q]=A.W(0,z);plotTake(x,q,6.5);}for(const[x,z]of[[-17,30],[17,30],[-18,15],[18,15],[-18,0],[18,0],[-18,-16],[18,-16],[-13,-34],[13,-34],[0,-40],[0,34],[0,14],[0,-8],[0,-24],[32,-20],[32,0],[32,18]]){const[a,b]=A.W(x,z);plotTake(a,b,x===32?8:12);}
  const put=(p,m)=>{const o=new THREE.Mesh(p.build(),m);o.receiveShadow=true;ALDC.g.add(o);return o;},group=()=>{if(ALDC.g)return;const g=ALDC.g=new THREE.Group();g.position.set(A.x,A.y,A.z);g.rotation.y=A.rot;scene.add(g);ALDC.mat=aldStone('cth',ALDFLOOD(.85,17));};
  soon({x:A.x,z:A.z,r:4200,must:900},()=>{group();ALDC.far=put(cthFar(),ALDC.mat);});
  soon({x:A.x,z:A.z,r:1000,must:220},function*(){group();const it=cthBuild();let r;while(!(r=it.next()).done)yield;yield;const N=ALDC.near=new THREE.Group();const m=put(r.value,ALDC.mat);m.castShadow=GFX.q>=1;N.add(m);yield;
    /* paths: from the doors to the road, and round the outside */
    const q=new StoneGB();aldPath(q,A,[[0,206.4,2.6],[0,203,1.9],[0,120,1.9],[0,44,1.9],[0,40.5,3.2],[0,39,7.5],[0,31.0,7.5]]);for(const s of[-1,1])aldPath(q,A,[[s*7,36.6,1.1],[s*16,36.6,1.1],[s*18.2,34.6,1.1],[s*18.2,-17,1.1],[s*15,-29,1.1],[s*9,-35.5,1.1],[0,-37.5,1.1]],.045);aldPath(q,A,[[17.6,-3.1,1.0],[11.2,-3.1,1.0]],.055);
    const pm=aldStone('cthp','',{mat:{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-16},base:-99});N.add(put(q,pm));yield;
    /* the churchyard, on the side that gets the sun */
    const h=new StoneGB(),R=mulberry(1889),gy=(x,z)=>{const[a,b]=A.W(x,z);return groundH(a,b)-A.y;};for(let i=0;i<7;i++)for(let j=0;j<11;j++){if(R()<.20)continue;const x=23.5+i*3.4+R()*.7,z=-27+j*5+R()*1.2,y=gy(x,z),c=[0x9a948a,0xb08c7c,0x7f7f80,0xa39c90,0x8a7468][Math.floor(R()*5)],k=R(),w=.32+R()*.14,H=.62+R()*.62;h.at(x,y,z,Math.PI/2+(R()-.5)*.16);h.st(0);
      if(k<.62){/* round shouldered, or square, or pointed */const T=k<.3?aldArch(0,w*2,-.3,H,.62,5):k<.46?[[-w,-.3],[w,-.3],[w,H],[-w,H]]:aldArch(0,w*2,-.3,H-.2,1,4);aldFace(h,T,[],.075,0,c);h.at(x,y,z,-Math.PI/2+(R()-.5)*.02);aldFace(h,T,[],.075,0,c);h.at(x,y,z,Math.PI/2);for(let u=0;u<T.length;u++){const a=T[u],b=T[(u+1)%T.length];h.quad([b[0],b[1],.08],[a[0],a[1],.08],[a[0],a[1],-.08],[b[0],b[1],-.08],c);}}
      else if(k<.80){h.m=null;h.at(x,y,z,Math.PI/2);h.bx(-.42,.42,-.3,.22,-.30,.30,c);h.bx(-.30,.30,.22,.42,-.2,.2,c);cthCross(h,0,.42,0,c,.78);}
      else if(k<.92){h.bx(-.5,.5,-.3,.62,-.95,.95,c);h.bx(-.58,.58,.62,.74,-1.05,1.05,c);}
      else{h.bx(-.4,.4,-.3,.35,-.4,.4,c);h.tube([0,.35,0],[0,2.3+H,0],.26,.17,4,c);h.tube([0,2.3+H,0],[0,2.62+H,0],.17,.01,4,c);}
      h.m=null;{const[X,Z]=A.W(x,z);k<.92&&k>=.80?addRect(X,Z,.6,1.05,A.rot+Math.PI/2,A.y-1,A.y+1):addCirc(X,Z,.34,A.y-1,A.y+1.4);}if(j%4===3)yield;}
    const hm=put(h,ALDC.mat);hm.castShadow=GFX.q>=1;N.add(hm);yield;
    /* lamps down the path, a bench or two, and lights in the grass */
    const S={k:'ald',x:A.x,z:A.z,th:A.rot,Y:A.y,pools:[]},b=new GB(),l=new GB();for(let i=0;i<6;i++)sqPost(b,l,S,(i%2?1:-1)*2.9,48+i*17);sqBench(b,S,-3.4,57,.12,0);sqBench(b,S,3.4,74,-.10,1);sqBench(b,S,19.9,6,Math.PI/2,2);
    b.m=l.m=null;for(const[x,z,r]of[[-9.6,36,0],[9.6,36,0],[-20.5,18,1],[-20.5,4,1],[20.5,20,1],[20.5,-9,1],[-20.5,-10,1],[0,-40.5,0]]){const y=gy(x,z);b.box(x-.26,y-.1,z-.2,x+.26,y+.16,z+.2,0x2a2c2e);l.box(x-.2,y+.16,z-.14,x+.2,y+.175,z+.14,0xffe2b0);}
    const bm=new THREE.Mesh(b.build(),sqMat);bm.castShadow=GFX.q>=1;bm.receiveShadow=true;N.add(bm,new THREE.Mesh(l.build(),sqGlow));sqPools(N,S.pools);ALDC.g.add(N);});
  ALDSEE.push({name:'Aldbury Cathedral',x:A.x,z:A.z,wx:A.W(0,204)[0],wz:A.W(0,204)[1]});
  /* the bell: the hour, by the city's own clock, and never very loud */
  const dong=()=>{if(!audio||!audio.ac||W.mute||P.inside)return;const v=.5/(1+Math.hypot(A.x-bodyX(),A.z-bodyZ())/70);if(v>.03&&SFX['tower-bell'])sfx('tower-bell',v,0,3);};
  let t=0,hr=null,left=0,nx=0;const f=updateTrails;updateTrails=function(dt,live){f(dt,live);const H=Math.floor(W.hour);if(hr!==H){if(hr!==null&&(H-hr+24)%24===1&&H>6&&H<23){left=(H+11)%12+1;nx=.2;}hr=H;}if(left&&(nx-=dt)<=0){nx=3.1;left--;dong();}
    if((t-=dt)>0)return;t=.4;if(!ALDC.g)return;const d=Math.hypot(A.x-bodyX(),A.z-bodyZ()),n=!!ALDC.near&&!!ALDC.near.parent&&d<(ALDC.near.visible?760:700);if(ALDC.near)ALDC.near.visible=n;if(ALDC.far)ALDC.far.visible=!n&&d<6000;};}
