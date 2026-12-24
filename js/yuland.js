/* ---------- Yunhai: the land close up ----------
   Fetched when you come near (js/lands.js). Banks beside the roads, the shores in fine squares, water, the sea of cloud, the stone peaks,
   the rice in its steps and the rows of tea, everything that grows, and what you hear. Roads, heights and sites are in js/am/yunhai.js.
     yuLater(fn)          something for the whole country, once you're near
     yuTile(M,x,z,v)      put v in a list by terrain tile, for a TILE_HOOK of your own
     yuStat(m,x,z,far)    add a mesh that's only drawn when it's nearer than far
     YUTICKS              what wants doing every frame: push (dt,live)=>{}
     YUPLANT              the plants' names and heights, for plantAll. A name with "bush" in it can be ridden through */
const yuLater=fn=>soon({land:'yunhai'},fn),YUTICKS=[],YUSTAT=[];
const yuTile=(M,x,z,v)=>{const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(v);};
function yuStat(m,x,z,far){m.updateMatrixWorld(true);m.traverse(o=>{o.matrixAutoUpdate=false;});scene.add(m);YUSTAT.push({m,x,z,far:far||1500});m.visible=Math.hypot(x-bodyX(),z-bodyZ())<(far||1500);return m;}

/* ---- 1. the ground beside the roads, finer than the tiles ---- */
const YUR_AT=new Map(),YU_E=[-.7,.35,1.3,2.1,3.1,5.4,9,14.5,22,31,34],YU_ET=[-.35,.4,1.2,2.2,3.6,6,10,16,24,31,34];
for(const r of YUROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];if(a.br||b.br||r.rope)continue;yuTile(YUR_AT,(a.x+b.x)/2,(a.z+b.z)/2,{P:r.pts,i,half:r.half,r});}
function yuReach(x,z,nx,nz,half,max){const past=e=>{const px=x+nx*(half+e),pz=z+nz*(half+e),L=YUG.get(yuKey(Math.floor(px/60),Math.floor(pz/60)));if(!L)return false;for(let k=0;k<L.length;k++){const s=L[k];if(s.br)continue;let t=((px-s.ax)*s.dx+(pz-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-px,ez=s.az+t*s.dz-pz;if(Math.sqrt(ex*ex+ez*ez)-s.half<e-.5)return true;}return yuCutAt(px,pz)<.3;};
  for(let e=.4;e<=max;e+=e<4?1.2:3)if(past(e)){let a=Math.max(-.7,e-3),b=e;for(let k=0;k<5;k++){const m=(a+b)/2;past(m)?b=m:a=m;}return a;}return max;}
const yuGeo=(pos,col,idx,fw)=>{const g=new THREE.BufferGeometry(),n=pos.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aF',fw?new THREE.Float32BufferAttribute(fw,1):new THREE.BufferAttribute(new Float32Array(n).fill(-.3),1));g.setIndex(idx);g.computeVertexNormals();return g;};
TILE_HOOKS.push({*build(ti,tj){const L=YUR_AT.get(ti+','+tj);if(!L)return null;const pos=[],col=[],idx=[],fw=[],ox=ti*TILE,oz=tj*TILE,N=YU_E.length,C=new THREE.Color(),V=new THREE.Color();
  const rows=new Map(),row=(q,i,s)=>{const k=i*2+(s>0?1:0);let M=rows.get(q.P);if(!M)rows.set(q.P,M=new Map());if(M.has(k))return M.get(k);const p=q.P[i],nx=-p.tz*s,nz=p.tx*s,R=yuReach(p.x,p.z,nx,nz,q.half,34),b=pos.length/3,E=q.r.cls==='yupath'?YU_ET:YU_E,small=q.r.cls==='yupath',st=q.r.cls==='yustone';let hp=p.y,ep=0,le=null,lh=0;
    for(let n=0;n<N;n++){const e=Math.min(E[n],R),x=p.x+nx*(q.half+e),z=p.z+nz*(q.half+e);let h=n===0?p.y-.05:e===le?lh:groundH(x,z);if(e>9&&yuTerr(x,z)!==null)h-=1.6;le=e;lh=h;if(n===N-1&&R>=32)h-=1.6;pos.push(x-ox,h,z-oz);fw.push(e>7?yuFw(x,z):-.3);
      yuColour(x,z,h,0,C);if(e<4){V.setRGB(...(st?[.40,.385,.35]:[.33,.29,.18]));C.lerp(V,smooth(small?2:st?6:2.6,st?2.2:.3,e)*(st?.96:.75));}hp=h;ep=e;col.push(C.r,C.g,C.b);}
    M.set(k,b);return b;};
  let c=0;for(const q of L)for(const s of[-1,1]){if(++c%20===0)yield;const a=row(q,q.i-1,s),b=row(q,q.i,s);for(let n=1;n<N;n++){const A=a+n-1,B=a+n,C=b+n-1,D=b+n;s>0?idx.push(A,B,C,B,D,C):idx.push(A,C,B,B,C,D);}}
  const m=new THREE.Mesh(yuGeo(pos,col,idx,fw),terrainMat);m.receiveShadow=true;m.userData.own=true;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.long=true;return G;}});

/* ---- 2. the banks and shores, in 5 m squares over the coarse ground ---- */
TILE_HOOKS.push({*build(ti,tj){const ox=ti*TILE,oz=tj*TILE;if(ox<61500||ox>73500||oz>-17500||oz<-40500)return null;const S=5,n=TILE/S,E=new Float32Array((n+1)*(n+1));let any=false;const ed=(x,z)=>{yuRaw(x,z);return Math.min(YUF.e,yuCutAt(x,z)-11);};
  {let hit=false;for(let j=0;j<=10&&!hit;j++)for(let i=0;i<=10;i++)if(ed(ox+i*50,oz+j*50)<72){hit=true;break;}if(!hit)return null;yield;}
  for(let j=0;j<=n;j++){if(j%12===11)yield;for(let i=0;i<=n;i++)if((E[j*(n+1)+i]=ed(ox+i*S,oz+j*S))<14)any=true;}if(!any)return null;
  const id=new Int32Array((n+1)*(n+1)).fill(-1),pos=[],col=[],idx=[],C=new THREE.Color(),lim=22;
  for(let j=0;j<=n;j++){if(j%5===4)yield;for(let i=0;i<=n;i++){let near=false;for(const[a,b]of[[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const u=i+a,v=j+b;if(u>=0&&v>=0&&u<=n&&v<=n&&E[v*(n+1)+u]<lim){near=true;break;}}if(!near)continue;
      const e=E[j*(n+1)+i],x=ox+i*S,z=oz+j*S,h=yuGround(x,z,3);yuColour(x,z,h,0,C);id[j*(n+1)+i]=pos.length/3;pos.push(x-ox,e>=lim?h-3.2:h,z-oz);col.push(C.r,C.g,C.b);}}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=id[j*(n+1)+i],b=id[j*(n+1)+i+1],c=id[(j+1)*(n+1)+i],d=id[(j+1)*(n+1)+i+1];if(a<0||b<0||c<0||d<0||Math.min(E[j*(n+1)+i],E[j*(n+1)+i+1],E[(j+1)*(n+1)+i],E[(j+1)*(n+1)+i+1])>=lim)continue;const A=pos[a*3+1],B=pos[b*3+1],Cc=pos[c*3+1],D=pos[d*3+1];Math.abs(A-D)<Math.abs(B-Cc)?idx.push(a,c,d,a,d,b):idx.push(a,c,b,b,c,d);}
  if(!idx.length)return null;yield;const m=new THREE.Mesh(yuGeo(pos,col,idx),terrainMat);m.receiveShadow=true;m.userData.own=true;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.long=true;return G;}});

/* ---- 3. the rice: every step of it flat, with a wall of earth and stone down to the next, cut out of the hillside along its own contours ---- */
const YUPADM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x8a9a94,shininess:70}),{key:'yupad',uniforms:{uSky:skyU.hor},vert:'attribute vec3 aP;varying vec3 vP;',vertMain:'vP=aP;',frag:'uniform vec3 uSky;varying vec3 vP;',
  color:`{vec2 w=vWP.xz;float px=length(fwidth(w)),nr=smoothstep(.35,.05,px),a=vn(w*.09),b=vn(w*.6+3.),d=vn(w*3.1);vec3 c;
   if(vP.x>.5){float v=vP.y;c=mix(vec3(.25,.205,.13),vec3(.36,.33,.24),vn(vec2((w.x+w.y)*1.1,vWP.y*5.))*.8+.2*d);c=mix(c,vec3(.20,.30,.085)*(.7+.6*d),smoothstep(.38,.72,b*.5+v*.55));}
   else{float h=vP.y;vec2 r=mat2(.8,-.6,.6,.8)*w;vec2 g=vec2(r.x/.32,r.y/.26);float gp=smoothstep(.42,.18,length((fract(g)-.5)*vec2(.8,1.)+(h21(floor(g))-.5)*.18)),gq=mix(.32,gp,nr);
     if(h<.40){vec3 V=normalize(cameraPosition-vWP);float fr=pow(1.-clamp(V.y,0.,1.),2.2),rp=vn(w*1.7+uTime*.25)*.6+vn(w*.5-uTime*.12)*.4;c=mix(vec3(.17,.20,.155),uSky*vec3(.93,.98,.97),.28+.62*fr)*(.90+.16*rp);c=mix(c,vec3(.22,.40,.08)*(.75+.5*d),gq*(.30+.55*h)*mix(.55,1.,nr));}
     else{c=h<.80?mix(vec3(.17,.33,.06),vec3(.33,.50,.11),b*.6+.4*d):mix(vec3(.47,.41,.12),vec3(.66,.56,.20),b*.6+.4*d);c*=.72+.5*gq*nr+.36*(1.-nr);c*=.92+.16*vn(w*.9+vec2(uTime*.5,0.));}}
   diffuseColor.rgb=c*(1.-uRain*.15)*(1.-uNight*.12);}`});
TILE_HOOKS.push({*build(ti,tj){const x0=ti*TILE,z0=tj*TILE;if(x0<61000||x0>63700||z0<-30500||z0>-25500)return null;const n=TILE/YUTS,pos=[],aP=[],nor=[],idx=[],I0=Math.round(x0/YUTS),J0=Math.round(z0/YUTS),cx=x0,cz=z0,S=YUTH;let any=false;
  const V=(x,y,z,nx,ny,nz,k,v)=>{pos.push(x-cx,y,z-cz);nor.push(nx,ny,nz);aP.push(k,v,0);return pos.length/3-1;};
  let cell=0;const tri=(A,B,C)=>{/* corners [x,h,z]: cut into bands of S by height */const T=[A,B,C].sort((p,q)=>p[1]-q[1]),k0=Math.floor(T[0][1]/S),k1=Math.floor(T[2][1]/S);
    for(let k=k0;k<=k1;k++){const lo=k*S,hi=lo+S;let P=[A,B,C];for(const[y,s]of[[lo,1],[hi,-1]]){const O=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],a=(p[1]-y)*s,b=(q[1]-y)*s;if(a>=0)O.push(p);if(a>=0!==b>=0){const t=a/(a-b);O.push([lerp(p[0],q[0],t),y,lerp(p[2],q[2],t)]);}}P=O;}
      if(P.length<3)continue;const h=hash2(k*7+3,cell),o=P.map(p=>V(p[0],lo+.06,p[2],0,1,0,0,h));for(let i=2;i<o.length;i++)idx.push(o[0],o[i-1],o[i]);
      /* the wall along its upper edge, up to the next step */
      const E=P.filter(p=>Math.abs(p[1]-hi)<1e-6);if(E.length===2&&k<k1){const[p,q]=E,dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz);if(l>.02){let nx=dz/l,nz=-dx/l;const mx=(A[0]+B[0]+C[0])/3-(p[0]+q[0])/2,mz=(A[2]+B[2]+C[2])/3-(p[2]+q[2])/2;/* faces down the slope */const gx=T[0][0]-T[2][0],gz=T[0][2]-T[2][2];if(nx*gx+nz*gz<0){nx=-nx;nz=-nz;}
          const up=.16,a=V(p[0]+nx*.10,lo,p[2]+nz*.10,nx,.2,nz,1,0),b=V(q[0]+nx*.10,lo,q[2]+nz*.10,nx,.2,nz,1,0),c=V(q[0],hi+up,q[2],nx,.3,nz,1,1),d=V(p[0],hi+up,p[2],nx,.3,nz,1,1),e=V(p[0]-nx*.34,hi+up,p[2]-nz*.34,0,1,0,1,1),f=V(q[0]-nx*.34,hi+up,q[2]-nz*.34,0,1,0,1,1),g=V(p[0]-nx*.42,hi,p[2]-nz*.42,-nx,.3,-nz,1,.9),i=V(q[0]-nx*.42,hi,q[2]-nz*.42,-nx,.3,-nz,1,.9);
          const F=(a,b,c,d)=>{const s=(pos[b*3]-pos[a*3])*nz-(pos[b*3+2]-pos[a*3+2])*nx;s>0?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c);};F(a,b,c,d);F(d,c,f,e);F(e,f,i,g);}}}};
  for(let j=0;j<n;j++){if(j%4===3)yield;for(let i=0;i<n;i++){const N=(a,b)=>{const h=yuTNode(I0+i+a,J0+j+b);return h<0?null:[(I0+i+a)*YUTS,h,(J0+j+b)*YUTS];},a=N(0,0),b=N(1,0),c=N(0,1),d=N(1,1);if(!b||!c)continue;cell=Math.floor((J0+j)/19+((I0+i)>>5)*.37);if(a){tri(a,c,b);any=true;}if(d){tri(b,c,d);any=true;}}}
  if(!any)return null;yield;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(aP,3));
  /* every triangle the right way up */
  for(let i=0;i<idx.length;i+=3){const[a,b,c]=[idx[i],idx[i+1],idx[i+2]],ux=pos[b*3]-pos[a*3],uy=pos[b*3+1]-pos[a*3+1],uz=pos[b*3+2]-pos[a*3+2],vx=pos[c*3]-pos[a*3],vy=pos[c*3+1]-pos[a*3+1],vz=pos[c*3+2]-pos[a*3+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*nor[a*3]+ny*nor[a*3+1]+nz*nor[a*3+2]<0){idx[i+1]=c;idx[i+2]=b;}}
  g.setIndex(idx);const m=new THREE.Mesh(g,YUPADM);m.receiveShadow=true;m.userData.own=true;const G=new THREE.Group();G.position.set(cx,0,cz);G.add(m);G.userData.long=true;return G;}});

/* ---- 4. water, jade green, with the sky in it. aW: [across -1 to 1, metres along, how white] ---- */
const YUWM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x99aaa0,shininess:90,transparent:true,opacity:.96,side:THREE.DoubleSide}),{key:'yuwater',uniforms:{uSky:skyU.hor,uTop:skyU.top},vert:'attribute vec3 aW;varying vec3 vW;',vertMain:'vW=aW;',frag:'uniform vec3 uSky,uTop;varying vec3 vW;',
  color:`{vec2 w=vWP.xz;float px=length(fwidth(w)),nr=smoothstep(3.,.4,px),s=vW.y-uTime*(.55+vW.z*3.);float a=vn(vec2(w.x*.16+s*.05,w.y*.16-s*.03))+.6*vn(w*.45-uTime*.25)+.35*vn(w*1.7+uTime*.5)*nr;
    vec3 V=normalize(cameraPosition-vWP);float fr=pow(1.-clamp(abs(V.y),0.,1.),2.6);vec3 deep=mix(vec3(.055,.165,.135),vec3(.14,.27,.20),a*.45);vec3 c=mix(deep,mix(uSky,uTop,.25),.10+.62*fr);c*=.90+.12*a*nr;
    float gl=smoothstep(1.50,1.80,a+.25*vn(w*2.6-uTime*.7))*nr*.07*(1.-uNight*.8);c+=gl;float fo=smoothstep(1.35-vW.z*.95,1.6-vW.z*.75,a+(vn(w*3.1-uTime*.6)-.5)*.35*nr)*step(.01,vW.z);c=mix(c,vec3(.90,.94,.92)*(1.-uNight*.8),fo*(.5+.4*vW.z));
    diffuseColor.rgb=c*(1.-uNight*.30);diffuseColor.a=mix(.93,.99,fr);}`});
function yuWaterMesh(pos,aw,idx,x,z,far){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(aw,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,YUWM);m.position.set(x,0,z);m.renderOrder=1;return yuStat(m,x,z,far);}
yuLater(function*(){const rib=(P,ex,far,foam)=>{const CH=30;for(let i0=0;i0<P.length-1;i0+=CH){const i1=Math.min(P.length-1,i0+CH),c=P[(i0+i1)>>1],pos=[],aw=[],idx=[];
      for(let i=i0;i<=i1;i++){const p=P[i],hw=p.hw+ex,sl=i?Math.max(0,(P[i-1].y-p.y)/Math.max(1,p.s-P[i-1].s)):0,f=foam?smooth(.02,.22,sl):0;for(let k=0;k<5;k++){const u=(k-2)/2;pos.push(p.x-p.tz*hw*u-c.x,p.y,p.z+p.tx*hw*u-c.z);aw.push(u,p.s,f);}if(i>i0)for(let k=0;k<4;k++){const a=(i-i0-1)*5+k,b=a+5;idx.push(a,b,a+1,b,b+1,a+1);}}
      let r=0;for(const p of P.slice(i0,i1+1))r=Math.max(r,Math.hypot(p.x-c.x,p.z-c.z));yuWaterMesh(pos,aw,idx,c.x,c.z,far+r);}};
  rib(YURIV,5,12000);yield;rib(YUGORGE,1.5,1500,true);yield;
  {const L=YULAKE,pos=[0,L.y,0],aw=[0,0,0],idx=[],n=72;for(let r=1;r<=5;r++)for(let k=0;k<n;k++){const a=k/n*6.2832,q=r/5*1.10;pos.push(Math.cos(a)*L.rx*q,L.y,Math.sin(a)*L.rz*q);aw.push(0,0,0);if(r===1)idx.push(0,1+(k+1)%n,1+k);else{const o=1+(r-2)*n,i=1+(r-1)*n,m=(k+1)%n;idx.push(o+k,o+m,i+k,o+m,i+m,i+k);}}yuWaterMesh(pos,aw,idx,L.x,L.z,14000);}
  for(const c of YUCUT){const x=(c.x0+c.x1)/2,z=(c.z0+c.z1)/2,w=(c.x1-c.x0)/2,d=(c.z1-c.z0)/2;yuWaterMesh([-w,c.y,-d,w,c.y,-d,w,c.y,d,-w,c.y,d],[0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,3,2],x,z,c.n==='moat'?3500:1200);}});

/* ---- 5. the sea of cloud: three sheets of it, heaped up by the same sums, following you about. You're in it for a hundred metres of road, and then above it ---- */
const YUCU={uM:{value:0},uSunC:skyU.sunC,uHor:skyU.hor,uSunD:skyU.sunD};
const YUCM=[0,1,2].map(k=>new THREE.ShaderMaterial({uniforms:{...YUCU,uK:{value:k},uTime:FX.time,uNight:FX.night},transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,
  vertexShader:GLSL_NOISE+`uniform float uTime,uK;varying vec3 vW;varying float vH;float hp(vec2 w){float t=uTime;return vn(w*.00155+vec2(t*.0028,0.))*1.1+vn(w*.0046+vec2(t*.006,uK*3.))*.55+vn(w*.0125-vec2(t*.008,0.))*.26;}
   void main(){vec4 w=modelMatrix*vec4(position,1.);float h=hp(w.xz);vH=h;w.y+=(h-.95)*84.+uK*13.-13.;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GLSL_NOISE+`uniform float uM,uNight,uK,uTime;uniform vec3 uSunC,uHor,uSunD;varying vec3 vW;varying float vH;
   void main(){float d=distance(vW.xz,cameraPosition.xz),D=distance(vW,cameraPosition);vec2 w=vW.xz;float n=vn(w*.0125+uTime*.01)*.55+vn(w*.041+uK*5.)*.30+vn(w*.13-uTime*.03)*.15*smoothstep(900.,200.,D);
    vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(N.y<0.)N=-N;float l=clamp(dot(N,normalize(uSunD+vec3(0.,.25,0.)))*.55+.48,0.,1.);float cr=smoothstep(.55,1.45,vH+n*.35);
    vec3 c=mix(vec3(.60,.68,.76),vec3(1.0,.985,.96),clamp(cr*.65+l*.45,0.,1.));c=mix(c,c*uSunC*1.05,.45);c=mix(c,uHor,smoothstep(2500.,13000.,d)*.62);c=mix(c,mix(uHor,vec3(1.),.35)*mix(.80,1.06,l),.55*(1.-uNight*.4));c*=mix(1.,.20,smoothstep(.55,1.,uNight));
    float a=smoothstep(.12,.42,n+vH*.35-.12-uK*.10)*smoothstep(18.,190.,D)*mix(.90,.62,uK*.5)*smoothstep(15500.,12500.,d);
    /* it stops at the hills all round, not at the edge of a sheet of paper */
    a*=smoothstep(57600.,58600.,vW.x)*smoothstep(76500.,74500.,vW.x)*smoothstep(-39500.,-38000.,vW.z)*smoothstep(-18200.,-19600.,vW.z);
    gl_FragColor=vec4(min(c,vec3(.97)),a*uM);}`}));
const YUCS=[];
yuLater(()=>{const pos=[],idx=[],R=[0];for(let r=60;r<15800;r*=1.105)R.push(r);const n=96;R.forEach((r,j)=>{for(let k=0;k<=n;k++){const a=k/n*6.28319+(j%2)*.0327;pos.push(Math.cos(a)*r,0,Math.sin(a)*r);if(j&&k){const q=j*(n+1)+k;idx.push(q-n-2,q-1,q-n-1,q-n-1,q-1,q);}}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
  for(const m of YUCM){const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6+m.uniforms.uK.value;o.visible=false;scene.add(o);YUCS.push(o);}});
YUTICKS.push(()=>{const m=YUA.m,y=bodyY(),x=bodyX(),z=bodyZ(),on=m>.02&&y>YUCLOUD-70&&x>54000;YUCU.uM.value=m*smooth(YUCLOUD-60,YUCLOUD-10,y);for(const o of YUCS){o.visible=on;if(on)o.position.set(x,YUCLOUD,z);}});

/* ---- 6. the stone peaks: five shapes, near and far, stamped out ---- */
const YUPKM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1}),{key:'yupeak',vert:'attribute float aG;varying float vG;varying vec3 vN2;',vertMain:'vG=aG;\n#ifdef USE_INSTANCING\n{vec3 s=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));vN2=normalize(mat3(instanceMatrix)*(normal/s));}\n#endif',frag:'varying float vG;varying vec3 vN2;',
  color:`{vec3 N=normalize(vN2);vec2 q=vec2(abs(N.x)>abs(N.z)?vWP.z:vWP.x,vWP.y);float px=length(fwidth(q)),md=smoothstep(3.,.5,px),a=vn(q*vec2(.021,.012)),cr=vn(q*vec2(.21,.030)+a*4.),dk=vn(q*vec2(.42,.018)+11.),fi=vn(q*vec2(1.1,.65)),bd=vn(vec2(vWP.y*.11+a*3.,2.));
    vec3 r=mix(vec3(.46,.465,.44),vec3(.78,.765,.71),cr*.65+bd*.35)*(.82+.30*mix(.5,fi,md));r=mix(r,vec3(.14,.15,.145),smoothstep(.60,.84,dk)*.66);r=mix(r,vec3(.66,.49,.33),smoothstep(.68,.86,vn(q*vec2(.05,.035)+5.))*.55);
    float g=smoothstep(.40,.66,vG*.85+(vn(q*.09+3.)-.5)*.5+(vn(q*.45)-.5)*.35*md);vec3 gr=mix(vec3(.13,.22,.075),vec3(.29,.39,.14),vn(vWP.xz*.11)*.6+vn(vWP.xz*.6+vWP.y*.5)*.4*md+.2*(1.-md));diffuseColor.rgb=mix(r,gr*(.75+.5*mix(.5,vn(vWP.xz*1.9+vWP.y),md)),g)*mix(1.,diffuseColor.r,.75)*(1.-uRain*.18);}`});
/* one of them, a metre across the middle and a metre high: the scale does the rest */
function yuPeakG(v,lo){const A=lo?20:44,T=lo?9:30,r=mulberry(v*71+9),g=new GB(),sd=v*13.7,asp=2.9,P=[],G=[],L=[];const lean=(r()-.5)*.22,sq=.78+r()*.4,shp=[[1.12,.92,.88,.82,.70,.50,.0],[1.10,.90,.90,.90,.84,.62,.0],[1.14,.94,.82,.70,.60,.42,.0],[1.12,.86,.76,.74,.74,.60,.0],[1.10,.90,.94,.86,.66,.40,.0]][v];
  const rho=t=>{const u=t*6,i=Math.min(5,Math.floor(u)),f=u-i;return lerp(shp[i],shp[i+1],i===5?1-Math.sqrt(Math.max(0,1-f*f)):f*f*(3-2*f)*.5+f*.5);};
  for(let j=0;j<=T;j++){const t=Math.pow(j/T,.92);for(let k=0;k<A;k++){const a=k/A*6.28319,c=Math.cos(a),s=Math.sin(a),n=gnoise(c*1.7+sd,s*1.7+t*2.1)*.24+gnoise(c*4.1+sd,s*4.1+t*4.6+3)*.115+(lo?0:gnoise(c*9+sd,s*9+t*11)*.045+gnoise(c*6+sd+4,s*6)*.05),R=Math.max(0,rho(t)*(1+n*(1-t*.25)));P.push([R*c*sq+lean*t*t,t*(1+.05*gnoise(c*2+sd,s*2))-(j?0:.10),R*s/sq]);}}
  const K=g.k;for(const p of P)g.v(p[0],p[1],p[2],0,1,0,_gc.setRGB(1,1,1));for(let j=0;j<T;j++)for(let k=0;k<A;k++){const a=K+j*A+k,b=K+j*A+(k+1)%A,c=a+A,d=b+A;g.i.push(a,c,b,b,c,d);}
  /* normals, on the real proportions, and how green each corner is: ledges and the top */
  const N=P.map(()=>[0,0,0]);for(let i=0;i<g.i.length;i+=3){const[a,b,c]=[g.i[i],g.i[i+1],g.i[i+2]],Q=q=>[P[q][0],P[q][1]*asp,P[q][2]],A0=Q(a),B=Q(b),C=Q(c),u=B.map((v,m)=>v-A0[m]),w=C.map((v,m)=>v-A0[m]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const q of[a,b,c])for(let m=0;m<3;m++)N[q][m]+=n[m];}
  N.forEach((n,i)=>{const l=Math.hypot(...n)||1,ny=n[1]/l,t=P[i][1];/* stored for a shape that's asp times as high as this one */const m=[n[0]/l,n[1]/l*asp,n[2]/l],q=Math.hypot(...m)||1;g.n[i*3]=m[0]/q;g.n[i*3+1]=m[1]/q;g.n[i*3+2]=m[2]/q;G.push(clamp(smooth(.10,.62,ny)+smooth(.10,.0,t)*.9+smooth(.90,1,t)*.5,0,1));const sh=.68+.32*smooth(-.35,.4,ny)+.12*t;g.c[i*3]=g.c[i*3+1]=g.c[i*3+2]=Math.min(1,sh);});
  /* trees and bushes on whatever's flat enough to hold them */
  if(!lo){const C=new THREE.Color();let n=0;for(let k=0;k<900&&n<96;k++){const i=Math.floor(r()*P.length);if(G[i]<.52+r()*.3||P[i][1]<.05)continue;n++;const s=.030+r()*.040,b=_ico[r()<.4?1:0],Q=b.attributes.position,ix=b.index,k0=g.k,c0=.55+r()*.35;for(let q=0;q<Q.count;q++){const y=Q.getY(q);g.v(P[i][0]+Q.getX(q)*s*1.15,P[i][1]+.010+(y*.85+.35)*s*.62,P[i][2]+Q.getZ(q)*s*1.15,Q.getX(q),y*asp+.3,Q.getZ(q),C.setScalar(c0+.35*y));G.push(1.4);}
      if(ix)for(let q=0;q<ix.count;q++)g.i.push(k0+ix.getX(q));else for(let q=0;q<Q.count;q++)g.i.push(k0+q);}}
  const o=g.build();o.setAttribute('aG',new THREE.Float32BufferAttribute(G,1));return o;}
const YUPI={hi:[],lo:[],x:1e9,z:1e9,near:1900};
yuLater(function*(){for(let v=0;v<5;v++)for(const w of['hi','lo']){const l=YUPEAK.filter(p=>p.v===v);yield;const im=new THREE.InstancedMesh(yuPeakG(v,w==='lo'),YUPKM,Math.max(1,l.length));im.count=0;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;scene.add(im);YUPI[w].push({im,l});}YUPI.x=1e9;});
YUTICKS.push(()=>{const x=bodyX(),z=bodyZ(),Q=YUPI;if(Q.lo.length<5||Math.hypot(x-Q.x,z-Q.z)<70)return;Q.x=x;Q.z=z;for(const w of['hi','lo'])for(const{im,l}of Q[w]){let n=0;for(const p of l){const d=Math.hypot(p.x-x,p.z-z);if(d>13500||(w==='hi')!==d<Q.near)continue;_fo.position.set(p.x,p.y-3,p.z);_fo.rotation.set(0,p.rot,0);_fo.scale.set(p.r,p.h,p.r);_fo.updateMatrix();im.setMatrixAt(n++,_fo.matrix);}im.count=n;im.visible=n>0;im.instanceMatrix.needsUpdate=true;}});

/* ---- 7. what grows ---- */
/* a spray of bamboo leaf, drawn once: thin blades hanging off thin twigs */
const YUBAMT=canTex(256,256,(g,w,h)=>{const r=mulberry(31);g.clearRect(0,0,w,h);g.fillStyle='rgba(120,150,70,0)';g.lineCap='round';for(let t=0;t<9;t++){let x=w*(.5+(r()-.5)*.25),y=h*(.30+r()*.35),a=(t/9)*6.28+r()*.5;for(let k=0;k<9;k++){const nx=x+Math.cos(a)*15,ny=y+Math.sin(a)*8+2.2;g.strokeStyle='#6a7a3a';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny;for(const s of[-1,1]){const l=26+r()*20,b=a*.35+1.25+s*(.35+r()*.75),c=165+Math.floor(r()*80);g.fillStyle='rgb('+Math.floor(c*.86)+','+c+','+Math.floor(c*.62)+')';g.save();g.translate(x,y);g.rotate(b);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.35,-4.6,l,0);g.quadraticCurveTo(l*.35,4.6,0,0);g.fill();g.restore();}}}});
const YUBAMM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1,side:THREE.DoubleSide}),{key:'yubam',noFlip:true,uniforms:{uLeaf:{value:YUBAMT}},vert:'attribute vec2 aU;varying vec2 vU;',
  vertMain:`vU=aU;
  #ifdef USE_INSTANCING
   {vec3 o=instanceMatrix[3].xyz;float sw=sin(uTime*.9+o.x*.11+o.z*.15)+.5*sin(uTime*2.3+o.x*.7+position.x);transformed.xz+=vec2(.0050,.0036)*sw*position.y*position.y*(1.+uRain*1.4);}
  #endif`,frag:'uniform sampler2D uLeaf;varying vec2 vU;',
  color:`{if(vU.x<1.5){vec4 t=texture2D(uLeaf,vU);float d=distance(vWP,cameraPosition),k=mix(.42,.16,smoothstep(25.,190.,d));if(t.a<k)discard;diffuseColor.rgb*=t.rgb/max(t.a,.35)*1.25;diffuseColor.rgb*=.82+.36*vn(vWP.xz*.45+vWP.y*.3);}
   else{float j=fract(vWP.y/.38);diffuseColor.rgb*=(.80+.3*vn(vec2(vWP.y*2.,(vWP.x+vWP.z)*3.)))*(1.-.35*smoothstep(.06,.02,abs(j-.5)))*(1.+.35*smoothstep(.09,.05,abs(j-.58)));}}`,
  emissive:'if(vU.x<1.5)totalEmissiveRadiance+=diffuseColor.rgb*.07*(1.-uNight);'});
/* one long leaf, bent over */
function yuLeaf(p,x,y,z,a,l,w,up,d,m,c0,c1){const C=new THREE.Color(),A=new THREE.Color(c0),B=new THREE.Color(c1),ca=Math.cos(a),sa=Math.sin(a);let pr=null;for(let i=0;i<=m;i++){const t=i/m,q=l*t,Y=y+up*t-d*t*t,W=w*Math.sin(Math.PI*Math.min(1,.15+t*.85))+.004;C.copy(A).lerp(B,t);const b=p.k;p.v(x+ca*q-sa*W,Y,z+sa*q+ca*W,0,1,0,C);p.v(x+ca*q+sa*W,Y,z+sa*q-ca*W,0,1,0,C);if(pr!==null)p.i.push(pr,b,pr+1,pr+1,b,b+1);pr=b;}}
Object.assign(TREE_MAKERS,{
  /* a clump of tall bamboo: bare green canes with their joints, leaning out at the top. The leaf is on cards, cut out by a picture of it (YUBAMM) */
  yubamboo(r,lo){const p=new Plant(),U=[],n=lo?4:8,S=lo?2:3,uv=(u,v)=>{while(U.length<p.k*2)U.push(u,v);},C=new THREE.Color();for(let k=0;k<n;k++){const a=k*2.4+r()*.8,q=.25+Math.sqrt(k/n)*1.5,x=Math.cos(a)*q,z=Math.sin(a)*q,H=9.8+r()*3.6,L=.6+r()*1.7,b=a+(r()-.5)*1.2,rd=(.050+r()*.022)*(lo?1.5:1),at=t=>[x+Math.cos(b)*L*t*t*t,H*t-(t>.9?(t-.9)*3:0),z+Math.sin(b)*L*t*t*t],c=[0x64903a,0x769f44,0x8fa652,0x54823a][Math.floor(r()*4)];
      let u=at(0);u[1]=-.4;for(let i=1;i<=S;i++){const w=at(i/S);p.tube(u,w,rd*(1.12-.75*(i-1)/S),rd*(1.08-.8*i/S),lo?3:4,c);u=w;}uv(2,0);
      const m=lo?3:7;for(let i=0;i<m;i++){const t=lo?.62+i*.18:.40+i*.098,w=at(Math.min(1,t)),s=(lo?2.5:1.55)*(1-.25*Math.max(0,t-.6)),A=r()*6.28,dr=.35+r()*.5;for(let e=0;e<2;e++){const B=A+e*1.45,cx=Math.cos(B),sz=Math.sin(B),k0=p.k,sh=.72+.4*(i/m)+r()*.12;C.setRGB(.30*sh,.41*sh,.135*sh);
          const V=(s0,y,su,sv)=>{p.v(w[0]+cx*s0*s,w[1]+y*s-dr*Math.abs(s0)*s*.5,w[2]+sz*s0*s,cx*s0*.5,.85,sz*s0*.5,C);U.push(su,sv);};V(-.92,-.55,0,0);V(.92,-.55,1,0);V(.92,.55,1,1);V(-.92,.55,0,1);p.i.push(k0,k0+1,k0+2,k0,k0+2,k0+3);}}}
    p.mark(0);p.UV=U;return p;},
  /* a pine that's had weather: bent trunk, foliage in flat shelves */
  yupine(r,lo){const p=new Plant(),B=0x6a4a38,s=r()<.5?-1:1;const T=[[0,-.5,0],[.35*s,2.2,.1],[-.15*s,4.3,.25],[.75*s,6.2,.05],[1.25*s,7.7,-.1]];for(let i=1;i<T.length;i++)p.wood(T[i-1],T[i],.34-.06*i,.29-.06*i,B,lo?4:7);const L=lo?3:7;for(let k=0;k<L;k++){const t=k/(L-1),i=1+t*2.99,j=Math.floor(i),f=i-j,q=[0,1,2].map(m=>lerp(T[j][m],T[Math.min(4,j+1)][m],f)),a=k*2.5+r(),o=k===L-1?0:1.9-.7*t+r()*.5,x=q[0]+Math.cos(a)*o,z=q[2]+Math.sin(a)*o,y=q[1]+.35+(k===L-1?.4:0);if(!lo&&o)p.wood(q,[x,y-.12,z],.10,.04,B,4);p.clump(x,y,z,lo?2.4:1.75-.35*t,lo?.62:.42,lo?2.4:1.55-.3*t,k%2?0x3f6236:0x50733f,lo?0:1,r,y-.5,y+.5);}return p;},
  yublossom(r,lo){const p=new Plant(),B=0x5a4338,w=r();p.wood([0,-.4,0],[.15,1.7,0],.17,.12,B,lo?4:6);const n=lo?3:9;for(let k=0;k<n;k++){const a=k*2.4+r(),q=lo?.9:.6+r()*1.35,y=3.0+r()*1.4;if(!lo)p.wood([.12,1.5,0],[Math.cos(a)*q,y,Math.sin(a)*q],.07,.02,B,4);p.clump(Math.cos(a)*q,y+.1,Math.sin(a)*q,lo?1.35:.88,lo?.9:.6,lo?1.35:.88,w<.5?[0xf2b6c4,0xf8d0d8,0xeaa0b4][k%3]:[0xf6eee8,0xfbf6f0,0xf0dfe0][k%3],lo?0:1,r,.8,4.6);}return p;},
  yuwillow(r,lo){const p=new Plant(),B=0x5f5140;p.wood([0,-.5,0],[.3,3.4,0],.36,.24,B,lo?4:7);const n=lo?2:6;for(let k=0;k<n;k++){const a=k*1.05+r()*.4;if(!lo)p.wood([.28,3.1,0],[Math.cos(a)*1.9,5.6,Math.sin(a)*1.9],.13,.05,B,4);p.clump(Math.cos(a)*(lo?.8:1.7),5.8,Math.sin(a)*(lo?.8:1.7),lo?2.6:1.35,lo?1.5:.8,lo?2.6:1.35,0x86a04a,lo?0:1,r,4.2,6.8);}
    const m=lo?16:74;for(let k=0;k<m;k++){const a=k*2.4,q=1.1+Math.sqrt(k/m)*2.0,x=Math.cos(a)*q,z=Math.sin(a)*q,l=2.6+r()*2.2,b=p.k,w=lo?.34:.085,C=new THREE.Color(k%2?0x8dab4e:0x769a42),D=C.clone().multiplyScalar(.72);for(const[y,s,c]of[[5.9,1,C],[5.9-l*.5,1.05,C],[5.9-l,.35,D]]){const o=(5.9-y)*.05;p.v(x+Math.cos(a)*o-Math.sin(a)*w*s,y,z+Math.sin(a)*o+Math.cos(a)*w*s,Math.cos(a)*.5,.8,Math.sin(a)*.5,c);p.v(x+Math.cos(a)*o+Math.sin(a)*w*s,y,z+Math.sin(a)*o-Math.cos(a)*w*s,Math.cos(a)*.5,.8,Math.sin(a)*.5,c);}p.i.push(b,b+2,b+1,b+1,b+2,b+3,b+2,b+4,b+3,b+3,b+4,b+5);}p.mark(0);return p;},
  /* camphor: broad, round and dark, what stands behind villages */
  yucamphor(r,lo){const p=new Plant(),B=0x54483a;p.wood([0,-.5,0],[.1,3,0],.5,.36,B,lo?4:7);if(!lo)for(let k=0;k<5;k++){const a=k*1.26+r();p.wood([.1,2.6,0],[Math.cos(a)*2.6,5.2+r(),Math.sin(a)*2.6],.22,.08,B,5);}const n=lo?3:9;for(let k=0;k<n;k++){const a=k*2.4+r(),q=lo?k*1.1:k===0?0:2.0+r()*1.5;p.clump(Math.cos(a)*q,k===0?8.0:5.4+r()*1.9,Math.sin(a)*q,lo?3.5:2.5+r()*.6,lo?2.6:1.75+r()*.4,lo?3.5:2.5+r()*.6,[0x47682f,0x587a38,0x3c5c2c][k%3],lo?0:1,r,3.2,10);}return p;},
  yumaple(r,lo){const p=new Plant(),B=0x4e3d34;p.wood([0,-.4,0],[.1,1.9,0],.16,.11,B,lo?4:6);const n=lo?2:7;for(let k=0;k<n;k++){const a=k*2.4+r(),q=lo?.4:.5+r()*1.1,y=2.8+r()*1.7;if(!lo)p.wood([.1,1.7,0],[Math.cos(a)*q,y,Math.sin(a)*q],.06,.02,B,4);p.clump(Math.cos(a)*q,y+.15,Math.sin(a)*q,lo?1.5:.98,lo?1.0:.5,lo?1.5:.98,[0xb4452c,0xc8622e,0x9a3626][k%3],lo?0:1,r,1.6,5);}return p;},
  yubushaz(r,lo){const p=new Plant(),n=lo?1:4;for(let k=0;k<n;k++){const a=k*1.7+r();p.clump(Math.cos(a)*(n>1?.45:0),.55+r()*.2,Math.sin(a)*(n>1?.45:0),lo?1:.62,lo?.75:.5,lo?1:.62,k%3===1?0xd0597e:k%3?0x4c6f34:0x5b7f3c,lo?0:1,r,-.1,1.3);}return p;},
  yubushfern(r,lo){const p=new Plant(),n=lo?5:11;for(let k=0;k<n;k++)yuLeaf(p,0,0,0,k*2.4+r()*.4,.8+r()*.4,.11,.75,.62,lo?2:3,0x3f6b2c,0x86a848);p.mark(0);return p;},
  /* young bamboo and undergrowth between the big clumps */
  yubushcane(r,lo){const p=new Plant(),n=lo?3:9;for(let k=0;k<n;k++){const a=k*2.4+r(),q=.15+r()*.5,h=1.5+r()*1.6,x=Math.cos(a)*q,z=Math.sin(a)*q;p.wood([x,-.1,z],[x*1.5,h,z*1.5],.016,.008,0x7f9c48,3);if(!lo)for(let i=0;i<3;i++)yuLeaf(p,x*1.4,h*(.6+i*.2),z*1.4,a+i*2.1,.42,.035,.10,.28,2,0x7da044,0xa6bc62);}p.mark(0);return p;},
  yureed(r,lo){const p=new Plant(),n=lo?6:18;for(let k=0;k<n;k++){const a=k*2.4+r(),q=Math.sqrt(k/n)*.7;yuLeaf(p,Math.cos(a)*q,-.3,Math.sin(a)*q,a,.35+r()*.4,.022,1.8+r()*.9,.35,2,0x5d7c3a,0xb0ac66);}p.mark(0);return p;},
  yurock(r,lo){const p=TREE_MAKERS.rock(r,lo);for(let i=0;i<p.k*3;i++)p.c[i]=Math.min(1,p.c[i]*[1.0,1.02,.96][i%3]);return p;}});
const YUPLANT={yubamboo:12.6,yupine:8.4,yublossom:4.6,yuwillow:7,yucamphor:10,yumaple:5,yubushaz:1.2,yubushfern:1,yubushcane:2.6,yureed:2.4,yurock:1.5};
Object.assign(TREE_H,YUPLANT);
yuLater(function*(){for(const k in YUPLANT){TREES[k]=[];for(let v=0;v<3;v++){yield;const s=k.length*977+v*131+k.charCodeAt(3)*31;const mk=lo=>{const p=TREE_MAKERS[k](mulberry(s),lo),U=p.UV,g=p.build();if(U)g.setAttribute('aU',new THREE.Float32BufferAttribute(U,2));return g;};TREES[k].push({hi:mk(false),lo:mk(true),mat:k==='yubamboo'?YUBAMM:null});}}
  /* from 400 m off you can't see what's growing under the canes, so nothing's drawn of it */
  for(const k of['yubushfern','yubushcane','yubushaz']){const p=new Plant();p.wood([0,0,0],[0,.4,0],.01,.01,0x4a6228,3);const g=p.build();for(const t of TREES[k])t.lo=g;}});
/* is there room for something m metres across here? */
const yuClear=(x,z,m)=>yuEdge(x,z)>m&&plotFree(x,z,1)&&!PADS_NEAR(x,z,4)&&!yuSiteAt(x,z,3)&&yuCutAt(x,z)>6&&!yuBldAt(x,z).some(b=>dmInside(b,x,z,2));
LANDS.yunhai.items=function*(ti,tj){const rand=mulberry(ti*92821+tj*68917+7),x0=ti*TILE,z0=tj*TILE,out=[];if(x0<55900)return out;
  const mx=x0+250,mz=z0+250,bam=Math.max(yuBamboo(mx,mz),yuBamboo(x0+60,z0+60),yuBamboo(x0+440,z0+60),yuBamboo(x0+60,z0+440),yuBamboo(x0+440,z0+440)),N=bam>.03?1350:PLACES.some(p=>p.land==='yunhai'&&Math.hypot(p.x-mx,p.z-mz)<p.R+200)?640:360;
  const put=(x,z,kind,size,y,ti_)=>{const k=.82+rand()*.38;out.push({kind,x,y:y-.12,z,rot:rand()*6.28,v:Math.floor(rand()*3),tint:ti_===undefined?rand()*1.0-.5:ti_,size:size*k,sy:kind==='yurock'?.6+.7*rand():1,tilt:kind==='yurock'?rand()*.3:0});};
  for(let k=0;k<N;k++){if(k%50===49)yield;const x=x0+rand()*TILE,z=z0+rand()*TILE,q=rand(),u=rand();if(x<56012)continue;const b=yuBamboo(x,z),h=yuRaw(x,z);if(h>1150)continue;const wet=YUF.wet,lake=YUF.lake,go=YUF.gorge;if(lake>1.4||yuTerr(x,z)!==null)continue;
    if(b>.35){const e=yuEdge(x,z);if(q<.70){if(e>2.6&&yuClear(x,z,2.6))put(x,z,'yubamboo',12.6,groundH(x,z),(u-.5)*.7);}else if(yuClear(x,z,1.6))put(x,z,q<.86?'yubushcane':q<.96?'yubushfern':'yurock',q<.86?2.6:q<.96?1.1:1.2+u,groundH(x,z));continue;}
    if(yuTea(x,z)>.2||yuPeakAt(x,z)<-4||yuField(x,z,h)>.35)continue;const pk=yuPeakAt(x,z)<46;
    if(x<58500&&h>850){/* the plateau's edge: grass, stones, a few bent pines */if(q<.10&&yuClear(x,z,7))put(x,z,u<.6?'yurock':'yupine',u<.6?1+u*3:6.5,groundH(x,z));continue;}
    if(wet>.25){if(q<.55&&wet<.95&&yuClear(x,z,5)){const y=groundH(x,z);if(yuWater(x,z)===null)put(x,z,q<.2?'yuwillow':q<.45?'yureed':'yurock',q<.2?8:q<.45?2.3:1+u,y);}else if(q>.75&&wet>.9&&lake<0&&yuWater(x,z)===null)put(x,z,'yureed',2.4,groundH(x,z));continue;}
    const wood=smooth(.0,.34,gnoise(x/330+4,z/330+1)+(h>560?.22:0)+(go>.2||pk?.5:0)-(h>980?.25:0)),t=PLACES.find(p=>p.land==='yunhai'&&Math.hypot(p.x-x,p.z-z)<p.R*1.05);if(q>(t?.80:.10+.75*wood))continue;if(!yuClear(x,z,t?4:5.5))continue;const y=groundH(x,z);
    if(t){put(x,z,u<.34?'yublossom':u<.6?'yucamphor':u<.78?'yubamboo':u<.88?'yumaple':'yuwillow',u<.34?5:u<.6?8.5:u<.78?9:u<.88?5:7,y);continue;}
    const sl=Math.abs(yuLand(x+8,z)-yuLand(x-8,z))/16+Math.abs(yuLand(x,z+8)-yuLand(x,z-8))/16;
    if(sl>.75||h>800)put(x,z,u<.62?'yupine':u<.85?'yurock':'yubushaz',u<.62?8:u<.85?1+u*2:1.4,y);else put(x,z,u<.40?'yucamphor':u<.54?'yupine':u<.68?'yublossom':u<.76?'yumaple':u<.90?'yubushaz':'yurock',u<.40?9.5:u<.54?8:u<.68?5:u<.76?5:u<.90?1.3:1+u,y);}
  /* trees set along the roads on the plain: blossom by the Y1 and the lake, willow by the river */
  for(const q of YUAV.get(ti+','+tj)||[])out.push(q);
  return out;};
const YUAV=new Map();
yuLater(function*(){const r=mulberry(8128);/* the bamboo stands close along its lane, and meets overhead */for(const R of YUROADS){if(!['Bamboo Lane','Reserve Path','Reserve Walk','Terrace Lane'].includes(R.name))continue;for(let s=3;s<R.len;s+=4.4){const p=roadAlong(R,s);if(yuBamboo(p.x,p.z)<.4)continue;for(const e of[-1,1])for(const o0 of[1.5,4.6,8.4]){if(r()<(o0>8?.45:.12))continue;const o=R.half+o0+r()*2,x=p.x-p.tz*e*o+(r()-.5)*2,z=p.z+p.tx*e*o+(r()-.5)*2;if(yuEdge(x,z)<1.3||!yuClear(x,z,1.3))continue;yuTile(YUAV,x,z,{kind:'yubamboo',x,y:groundH(x,z)-.1,z,rot:r()*6.28,v:Math.floor(r()*3),tint:r()*.6-.3,size:12.6*(.86+.35*r())});}}yield;}});
yuLater(function*(){const r=mulberry(4711);for(const R of YUROADS){if(R.rope||!/^Y[124]$/.test(R.name))continue;yield;for(let s=20;s<R.len-20;s+=R.name==='Y2'?17:14){const p=roadAlong(R,s);if(p.y>540)continue;const t=PLACES.find(q=>q.land==='yunhai'&&Math.hypot(q.x-p.x,q.z-p.z)<q.R*.9);if(t||gnoise(s/210,R.len)<-.12)continue;for(const e of[-1,1]){const o=R.half+4.4+r(),x=p.x-p.tz*e*o,z=p.z+p.tx*e*o,k=r();if(yuEdge(x,z)<3.6||yuWater(x,z)!==null||yuSiteAt(x,z,2)||yuCutAt(x,z)<6||yuPeakAt(x,z)<3||PADS_NEAR(x,z,3))continue;const y=groundH(x,z);if(Math.abs(y-p.y)>2.2)continue;const kind=R.name==='Y2'?'yuwillow':'yublossom';yuTile(YUAV,x,z,{kind,x,y:y-.1,z,rot:k*6.28,v:Math.floor(k*3),tint:k*.6-.3,size:(kind==='yuwillow'?7.4:5)*(.85+.3*r())});}}}});
/* grass: long and soft on the plain, tawny on the plateau, none under the canes or in the paddies */
LANDS.yunhai.grass=(x,y,z,r,col)=>{const v=r(),b=yuBamboo(x,z);if(yuTerr(x,z)!==null||yuCutAt(x,z)<7||yuWater(x,z)!==null)return 0;yuRaw(x,z);{const f=yuField(x,z);if(f>.55){col.setRGB(.27,.42,.10).multiplyScalar(.75+v*.5);return v<.5?0:.24+.12*v;}if(f>.3)return 0;}yuRaw(x,z);if(YUF.lake>-1||yuTea(x,z)>.3&&v>.25||yuSiteAt(x,z,0)||b>.5&&v>.16||yuPeakAt(x,z)<0)return 0;if(yuBldAt(x,z).some(q=>dmInside(q,x,z,.3)))return 0;const t=Math.hypot(x-67000,z+28500);if(t<760&&v>.35)return 0;
  if(y>850&&x<58600)col.setRGB(.47,.42,.23);else if(YUF.wet>.4)col.setRGB(.36,.42,.18);else col.setRGB(.25,.38,.13);col.multiplyScalar(.75+v*.55);const f=r();if(f<.035&&y<850)col.setRGB(...[[.95,.90,.55],[.90,.88,.86],[.80,.45,.62]][Math.floor(f*85)%3]);return(y>850&&x<58600?.34:.40)+v*.34;};

/* ---- 8. tea, in rows along the contours, within reach of you. Further off the shader paints the same rows ---- */
const YUTEA={im:null,x:1e9,z:1e9,R:74,max:5200,c:new Map(),job:null};
/* the bushes in one 12 m square: wherever a line half a metre further up the hill crosses a fine grid */
function yuTeaCell(ci,cj){const k=ci+','+cj;let l=YUTEA.c.get(k);if(l)return l;l=[];const S=12,x0=ci*S,z0=cj*S,H=.62;if(yuTea(x0+S/2,z0+S/2)>.05){const n=10,h=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)h.push(yuGround0(x0+i*1.2,z0+j*1.2,2));
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=h[j*(n+1)+i],b=h[j*(n+1)+i+1],c=h[(j+1)*(n+1)+i],gx=(b-a)/1.2,gz=(c-a)/1.2,g=Math.hypot(gx,gz);if(g<.07||g>.8)continue;const kk=Math.round(a/H),d=(kk*H-a)/g;if(Math.abs(d)>.62||g>.52&&(kk&1))continue;const x=x0+i*1.2+gx/g*d,z=z0+j*1.2+gz/g*d;if(yuTea(x,z)<.45)continue;const q=hash2(Math.round(x*3),Math.round(z*3));l.push([x,kk*H,z,Math.atan2(-gx,-gz)+Math.PI/2,q]);}}
  if(YUTEA.c.size>700)YUTEA.c.clear();YUTEA.c.set(k,l);return l;}
yuLater(()=>{const p=new Plant(),r=mulberry(77);p.clump(0,.42,0,.98,.44,.52,0x4c7a2a,1,r,-.05,.95);p.clump(.1,.62,.02,.74,.26,.40,0x7ea63c,1,r,.2,.95);const im=YUTEA.im=new THREE.InstancedMesh(p.build(),floraMat,YUTEA.max);for(let k=0;k<YUTEA.max;k++)im.setColorAt(k,_fc.setScalar(1));im.count=0;im.frustumCulled=false;im.receiveShadow=true;scene.add(im);});
function*yuTeaFill(x,z){const T=YUTEA,S=12,R=T.R,L=[];for(let i=Math.floor((x-R)/S);i<=Math.floor((x+R)/S);i++){for(let j=Math.floor((z-R)/S);j<=Math.floor((z+R)/S);j++)for(const q of yuTeaCell(i,j)){const d=Math.hypot(q[0]-x,q[2]-z);if(d<R)L.push([d,q]);}yield;}L.sort((a,b)=>a[0]-b[0]);yield;let n=0;for(const[d,q]of L){if(n>=T.max)break;const s=(.86+q[4]*.3)*smooth(R+4,R-14,d);_fo.position.set(q[0],q[1]-.05,q[2]);_fo.rotation.set(0,q[3],0);_fo.scale.set(s*1.02,s*(.85+q[4]*.4),s);_fo.updateMatrix();T.im.setMatrixAt(n,_fo.matrix);T.im.setColorAt(n++,_fc.setRGB(.88+q[4]*.24,.92+q[4]*.14,.9));if(n%1200===0)yield;}T.im.count=n;T.im.visible=n>0;T.im.instanceMatrix.needsUpdate=true;T.im.instanceColor.needsUpdate=true;}
YUTICKS.push(()=>{const T=YUTEA,x=bodyX(),z=bodyZ();if(!T.im)return;if(T.job){if(T.job.next().done)T.job=null;return;}if(Math.hypot(x-T.x,z-T.z)<9)return;T.x=x;T.z=z;if(yuTea0(x-90,z)+yuTea0(x+90,z)+yuTea0(x,z-90)+yuTea0(x,z+90)+yuTea0(x,z)<=0){T.im.visible=false;return;}T.job=yuTeaFill(x,z);});

/* light coming down between the canes, in slants, by day and dry: a few dozen soft sheets either side of the lane */
const YUSH={im:null,m:null};
yuLater(()=>{const t=canTex(64,128,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'rgba(255,244,205,0)');a.addColorStop(.25,'rgba(255,244,205,.9)');a.addColorStop(1,'rgba(255,244,205,0)');g.fillStyle=a;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';const b=g.createLinearGradient(0,0,w,0);b.addColorStop(0,'rgba(0,0,0,0)');b.addColorStop(.35,'rgba(0,0,0,.8)');b.addColorStop(.5,'rgba(0,0,0,1)');b.addColorStop(.7,'rgba(0,0,0,.5)');b.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=b;g.fillRect(0,0,w,h);}),r=mulberry(55),V=[];for(const R of YUROADS){if(!['Bamboo Lane','Reserve Walk'].includes(R.name))continue;for(let s=6;s<R.len;s+=6+r()*13){const p=roadAlong(R,s);if(yuBamboo(p.x,p.z)<.5)continue;const o=(r()-.5)*15;V.push([p.x-p.tz*o,p.y,p.z+p.tx*o,r()]);}}
  const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);YUSH.m=new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false,opacity:0});const im=YUSH.im=new THREE.InstancedMesh(g,YUSH.m,V.length*2);let i=0;for(const v of V)for(const a of[0,1]){_fo.position.set(v[0],v[1]-.5,v[2]);_fo.rotation.set(.34,a*1.57+.5,.30,'YXZ');_fo.scale.set(.9+v[3]*1.6,10.5,1);_fo.updateMatrix();im.setMatrixAt(i++,_fo.matrix);}_fo.rotation.order='XYZ';im.frustumCulled=false;im.renderOrder=5;scene.add(im);});
YUTICKS.push(()=>{const S=YUSH;if(!S.im)return;const b=yuBamboo(bodyX(),bodyZ()),h=W.hour,o=b*smooth(6.2,8.5,h)*smooth(18.2,16,h)*(1-W.rain);S.im.visible=o>.02;S.m.opacity=.115*o*(1+.6*YUA.m);});

/* ---- 9. every frame ---- */
const YUT={n:null,t:0,vis:0,ok:null,okf:null,said:0};
/* too steep to stand on: you stop at the edge instead of finding out (as ttSteady does) */
function yuSteady(){const T=YUT;for(const who of['ok','okf']){const ft=who==='okf';if(ft!==P.foot||P.inside||ft&&TKV.on||!ft&&AB.bike>=0){T[who]=null;continue;}const x=ft?FT.x:P.pos.x,z=ft?FT.z:P.pos.z,y=ft?FT.y??P.pos.y:P.pos.y,r=roadAt(x,z,y);let ok=!!(r&&r.on)||yuTerr(x,z)!==null;
    if(!ok){const gx=(groundH(x+1.1,z)-groundH(x-1.1,z))/2.2,gz=(groundH(x,z+1.1)-groundH(x,z-1.1))/2.2;ok=Math.hypot(gx,gz)<(ft?1.9:1.45);}
    const o=T[who];if(ok||!o||Math.hypot(o[0]-x,o[1]-z)>14){T[who]=ok?[x,z]:null;continue;}
    if(ft){FT.x=o[0];FT.z=o[1];}else{P.pos.x=o[0];P.pos.z=o[1];P.v*=.25;}
    if(performance.now()-T.said>9000){T.said=performance.now();const down=groundH(x,z)<groundH(o[0],o[1]);toast(down?'That\'s an edge':'Too steep',down?'The view is very good from here, though':'The goats go round by the path');}}}
function yuNoise(){const ac=audio.ac,mk=(len,fill)=>{const N=Math.floor(ac.sampleRate*len),b=ac.createBuffer(1,N,ac.sampleRate);fill(b.getChannelData(0),N,ac.sampleRate);return b;},play=(buf,F)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.loop=true;let q=s;for(const[t,f,Q]of F){const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=Q||.7;q.connect(b);q=b;}g.gain.value=0;q.connect(g);g.connect(audio.sfxBus);s.start();return g;};
  const nz=mk(4,(d,N)=>{let l=0;for(let i=0;i<N;i++){l=l*.86+(Math.random()*2-1)*.5;d[i]=l*Math.min(1,i/4000,(N-i)/4000);}}),bug=mk(5,(d,N,sr)=>{for(let i=0;i<N;i++){const t=i/sr;let v=0;for(const[r,ph,sw,a]of[[23,0,2.5,1],[44,.3,1.25,.6],[17,.6,5,.8]]){const e=Math.pow(Math.max(0,Math.sin(t*r*6.2832)),6),w=.2+.8*Math.pow(Math.sin(Math.PI*((t/sw+ph)%1)),2);v+=(Math.random()*2-1)*e*w*a;}d[i]=v*.4;}}),
    frog=mk(6,(d,N,sr)=>{for(const[t0,f,n,a]of[[.2,410,3,.5],[1.5,350,2,.4],[2.6,470,4,.4],[4.1,380,3,.45]])for(let k=0;k<n;k++)for(let i=0;i<sr*.11;i++){const t=i/sr,q=Math.floor((t0+k*.19)*sr)+i;if(q<N)d[q]+=Math.sin(6.2832*f*t*(1+.8*t))*Math.sin(Math.PI*t/.11)*a*(.6+.4*Math.sin(t*300));}});
  /* the canes: knocking together, now and then, somewhere up there */
  const cane=mk(9,(d,N,sr)=>{for(const[t0,f,a]of[[.4,520,.6],[.55,610,.35],[2.2,430,.5],[3.9,560,.4],[4.0,480,.5],[6.3,640,.35],[7.4,450,.55]])for(let i=0;i<sr*.18;i++){const t=i/sr,q=Math.floor(t0*sr)+i;if(q<N)d[q]+=(Math.sin(6.2832*f*t)+.4*Math.sin(6.2832*f*2.7*t))*Math.exp(-t*34)*a;}});
  YUT.n={leaf:play(nz,[['bandpass',3100,.4]]),water:play(nz,[['lowpass',760],['highpass',70]]),bug:play(bug,[['bandpass',4600,1.8],['highpass',2400]]),frog:play(frog,[['lowpass',1600]]),cane:play(cane,[['lowpass',2200]])};}
function updateYunhai(dt,live){const x=bodyX(),z=bodyZ(),T=YUT;if(x<54000){if(T.n&&T.on){T.on=false;for(const k in T.n)T.n[k].gain.setTargetAtTime(0,audio.ac.currentTime,.5);}for(const o of YUCS)o.visible=false;T.ok=T.okf=null;if(x<50000){if(!T.gone){T.gone=true;for(const s of YUSTAT)s.m.visible=false;for(const w of['hi','lo'])for(const q of YUPI[w])q.im.visible=false;YUPI.x=1e9;if(YUTEA.im)YUTEA.im.visible=false;}return;}}T.gone=false;
  for(const f of YUTICKS)f(dt,live);
  if((T.vis=(T.vis+1)%20)===0||Math.hypot(x-(T.vx||0),z-(T.vz||0))>60)for(const s of YUSTAT){s.m.visible=Math.hypot(s.x-x,s.z-z)<s.far;T.vx=x;T.vz=z;}
  if(x<YUB.x0)return;if(live)yuSteady();
  if((T.t-=dt)>0)return;T.t=.4;if(!(audio&&audio.ac&&audio.sfxBus))return;if(!T.n)yuNoise();T.on=true;
  const y=bodyY(),h=W.hour,b=yuBamboo(x,z),t=audio.ac.currentTime,q=(live&&!W.mute?1:0)*(P.inside?.12:1)*(P.foot?1:.8*(1-.55*clamp(P.v/24,0,1))),day=smooth(5,7,h)*smooth(20,18.5,h),S=(k,v)=>T.n[k].gain.setTargetAtTime(v*q,t,.4);let w=0;const l=YULG.get(yuLk(x,z));if(l)for(const e of l){const n=yuNear(e,x,z),p=e.L.pts[n.i],g=e.L.k==='gorge';w=Math.max(w,smooth(g?70:60,4,Math.hypot(Math.max(0,n.d-p.hw),(y-p.y)*.6))*(g?.34:.10));}
  yuRaw(x,z);if(YUF.lake>-40)w=Math.max(w,.05);const rice=yuRice0(x,z);S('leaf',.05+.16*b+.04*smooth(700,1000,y));S('water',w);S('bug',(.03+.05*b+.05*rice)*(.35+.65*(1-day))*(1-W.rain*.8)*smooth(900,700,y));S('frog',(rice*.10+w*.12+.05*smooth(200,80,Math.abs(yuCutAt(x,z))))*(1-day)*(1-YUA.m*.3));S('cane',.17*b);}
