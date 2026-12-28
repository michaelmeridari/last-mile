/* ---------- Altanuur: the land close up ----------
   Fetched when you come near (js/lands.js). The ground beside the roads and the finer squares over the river, the canyon, the dunes and the lake's
   edge; water, and the salt lake that shows you the sky; whatever grows; telegraph poles; and the sights: the Listeners, the Keyhole, the Ribbon Pass,
   the springs, the Long Bench and the Wind Harp. Roads, heights and sites are in js/am/altanuur.js.
     alLater(fn)          something for the whole country, once you're near
     alStat(m,x,z,far)    add a mesh that's only drawn when it's nearer than far
     ALTICKS              what wants doing every frame: push (dt,live)=>{}
     ALSPOT               things E does on foot: {x,z,r,p (what it says),f} */
const alLater=fn=>soon({land:'altanuur'},fn),AL_=LANDS.altanuur,ALTICKS=[],ALSTAT=[],ALSPOT=[];
function alStat(m,x,z,far){m.updateMatrixWorld(true);m.traverse(o=>{o.matrixAutoUpdate=false;});scene.add(m);ALSTAT.push({m,x,z,far:far||1500});m.visible=Math.hypot(x-bodyX(),z-bodyZ())<(far||1500);return m;}
const alTile=(M,x,z,v)=>{const k=Math.floor(x/TILE)+','+Math.floor(z/TILE);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(v);};
const alGeo=(pos,col,aF,idx)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aF',new THREE.Float32BufferAttribute(aF,1));g.setIndex(idx);g.computeVertexNormals();return g;};

/* ---- 1. the ground beside the roads, finer than the tiles. The same strips do for the ends of them in Norvale and Dalmalio ---- */
const ALR_AT=new Map(),AL_E=[-.7,.35,1.3,2.1,3.1,5.4,9,14.5,22,31,34],AL_EP=[-.3,.4,1.1,2.0,3.4,6,10,16,24,31,34];
for(const r of ALROADS)for(let i=1;i<r.n;i++){const a=r.pts[i-1],b=r.pts[i];if(a.br||b.br)continue;alTile(ALR_AT,(a.x+b.x)/2,(a.z+b.z)/2,{P:r.pts,i,half:r.half,r});}
function alReach(x,z,nx,nz,half,max){const nv=x<ALB.x0,dm=!nv&&z>ALB.z1,past=e=>{const px=x+nx*(half+e),pz=z+nz*(half+e),a=Math.floor(px/60),b=Math.floor(pz/60),L=nv?NVG.get(nvKey(a,b)):dm?DMG.get(dmKey(a,b)):ALG.get(alKey(a,b));if(!L)return false;for(let k=0;k<L.length;k++){const s=L[k];if(s.br||s.tun)continue;let t=((px-s.ax)*s.dx+(pz-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;if(looseEnd(s,t))continue;const ex=s.ax+t*s.dx-px,ez=s.az+t*s.dz-pz;if(Math.sqrt(ex*ex+ez*ez)-s.half<e-.5)return true;}return false;};
  for(let e=2;e<=max;e+=3)if(past(e)){let a=Math.max(-.7,e-3),b=e;for(let k=0;k<5;k++){const m=(a+b)/2;past(m)?b=m:a=m;}return a;}return max;}
TILE_HOOKS.push({*build(ti,tj){const L=ALR_AT.get(ti+','+tj);if(!L)return null;const pos=[],col=[],aF=[],idx=[],ox=ti*TILE,oz=tj*TILE,N=AL_E.length,C=new THREE.Color(),V=new THREE.Color();
  const rows=new Map(),row=(q,i,s)=>{const k=i*2+(s>0?1:0);let M=rows.get(q.P);if(!M)rows.set(q.P,M=new Map());if(M.has(k))return M.get(k);const p=q.P[i],nx=-p.tz*s,nz=p.tx*s,half=q.r.taper?lerp(q.r.taper[0],q.r.taper[1],p.s/q.r.len):q.half,R=alReach(p.x,p.z,nx,nz,half,34),b=pos.length/3,E=q.r.cls==='alpath'?AL_EP:AL_E;let hp=p.y,ep=0,le=null,lh=0;
    for(let n=0;n<N;n++){const e=Math.min(E[n],R),x=p.x+nx*(half+e),z=p.z+nz*(half+e);let h=n===0?p.y-.05:e===le?lh:groundH(x,z);le=e;lh=h;if(n===N-1&&R>=32)h-=1.6;if(alOnSalt(x,z))h-=.4;pos.push(x-ox,h,z-oz);
      if(x<ALB.x0){col.push(.7,.74,.8);aF.push(-1);}else{const c=colourAt(x,z,h,n>3?Math.abs(h-hp)/Math.max(1,e-ep):0);C.copy(c);if(e<3.4&&z<ALB.z1+400&&ALF.sand<.5&&ALF.salt<-5){V.setRGB(.55,.48,.35);C.lerp(V,smooth(3.4,.4,e)*.55);}col.push(C.r,C.g,C.b);aF.push(-.3);}hp=h;ep=e;}
    M.set(k,b);return b;};
  const fill=stripFill(pos,idx,[[col,3],[aF,1]],ox,oz,N,groundH);
  let c=0;for(const q of L)for(const s of[-1,1]){if(++c%22===0)yield;fill(row(q,q.i-1,s),row(q,q.i,s),s);}
  /* where a path simply begins, in the grass: the ground goes on round the end of it, or it's cut off square with a step */
  for(const q of L){if(q.i!==1||q.r.cls!=='alpath')continue;const p=q.P[0];if(onOtherRoad(p.x,p.z,p.y,q.r,2))continue;yield;const RR=[0,.5,1.05,1.6,2.4,3.6,6,10,16,24,34],M=12,B0=pos.length/3;
    for(let a=0;a<=M;a++){const t=Math.PI*a/M,c=Math.cos(t),s=Math.sin(t),dx=-p.tz*c-p.tx*s,dz=p.tx*c-p.tz*s,R=alReach(p.x,p.z,dx,dz,0,34);for(let n=0;n<RR.length;n++){const e=Math.min(RR[n],R),x=p.x+dx*e,z=p.z+dz*e;let h=groundH(x,z)+(n<3?.03:.02+.10*Math.sqrt(s)*smooth(34,12,e));if(n===RR.length-1&&R>=32)h-=1.6;pos.push(x-ox,h,z-oz);C.copy(colourAt(x,z,h,0));V.setRGB(.55,.48,.35);C.lerp(V,smooth(3.2,.2,e)*.7);col.push(C.r,C.g,C.b);aF.push(-.3);}}
    for(let a=0;a<M;a++)for(let n=0;n<RR.length-1;n++){const i=B0+a*RR.length+n,j=i+RR.length;idx.push(i,j,i+1,j,j+1,i+1);}}
  const m=new THREE.Mesh(alGeo(pos,col,aF,idx),terrainMat);m.receiveShadow=true;m.userData.own=true;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.long=true;return G;}});

/* ---- 1b. a low wall of field stone, wherever the ground falls away beside the long road and the two that come up to it (N5, S5) ----
   Worked out as each tile's laid, since some of those tiles are in Norvale and Dalmalio and may be there before this country is */
{const NEED=new Map(),memo=(r,s,i,k,f)=>{let M=NEED.get(r);if(!M)NEED.set(r,M=new Map());const q=i*4+(s>0?2:0)+k;let v=M.get(q);if(v===undefined)M.set(q,v=f());return v;},
  need=(r,s,i)=>{const p=r.pts[i];return!!p&&!p.br&&memo(r,s,i,0,()=>{const g=e=>p.y-groundH(p.x-p.tz*s*(r.half+e),p.z+p.tx*s*(r.half+e));return g(4.5)>2.2||g(7)>2.8||g(12)>5;});},
  open=(r,s,i)=>memo(r,s,i,1,()=>{const p=r.pts[i],x=p.x-p.tz*s*(r.half+1.4),z=p.z+p.tx*s*(r.half+1.4),q=roadAt(x,z,p.y);return!(q&&q.r!==r&&q.d<q.r.half+1.6&&Math.abs(q.y-p.y)<3)&&!alBldAt(x,z,.4)&&!POSTS.some(q=>Math.hypot(q.x-x,q.z-z)<9);}),
  on=(r,s,i)=>{const p=r.pts[i];if(!p||p.br||r.taper||POLBAY.some(B=>B.r===r&&B.e===s&&Math.abs(B.s-p.s)<PBL-.5))return false;for(let k=-2;k<=2;k++)if(need(r,s,i+k))return open(r,s,i);return false;};
 TILE_HOOKS.push({*build(ti,tj){const L=ALR_AT.get(ti+','+tj);if(!L)return null;const ox=ti*TILE,oz=tj*TILE,g=new GB();let c=0;
  for(const q of L){const r=q.r;if(r.cls!=='b'&&r.cls!=='a'&&r.cls!=='algrav')continue;if(++c%8===0)yield;for(const s of[-1,1]){if(!on(r,s,q.i-1)||!on(r,s,q.i))continue;
    const k=q.i,a=r.pts[k-1],b=r.pts[k],nv=a.x<ALB.x0,dm=!nv&&a.z>ALB.z1,C=nv?STONE:dm?0x968d77:0x928874,C2=nv?STONE2:dm?0x8a816c:0x7f7666,TOP=nv?SNOWC:dm?0xd8cdb0:0xa79d89,v=hash2(k,s+5)*.07,v2=hash2(k+1,s+5)*.07,I=.74,O=1.2,at=(p,o,y)=>[p.x-p.tz*s*(r.half+o)-ox,p.y+y,p.z+p.tx*s*(r.half+o)-oz],quad=(A,B,C,D,c)=>s>0?g.quad(A,B,C,D,c):g.quad(B,A,D,C,c);
    quad(at(b,I,-.5),at(a,I,-.5),at(a,I+.05,.74+v),at(b,I+.05,.74+v2),C);quad(at(a,O,-3),at(b,O,-3),at(b,O-.05,.74+v2),at(a,O-.05,.74+v),C);quad(at(b,I+.05,.74+v2),at(a,I+.05,.74+v),at(a,O-.05,.74+v),at(b,O-.05,.74+v2),TOP);
    if(nv){quad(at(b,I,.73+v2),at(a,I,.73+v),at(a,I+.1,.84+v),at(b,I+.1,.84+v2),TOP);quad(at(b,I+.1,.84+v2),at(a,I+.1,.84+v),at(a,O,.78+v),at(b,O,.78+v2),TOP);}
    if(!on(r,s,k-2))quad(at(a,I,-.5),at(a,O,-.5),at(a,O-.05,.74+v),at(a,I+.05,.74+v),C2);if(!on(r,s,k+1))quad(at(b,O,-.5),at(b,I,-.5),at(b,I+.05,.74+v2),at(b,O-.05,.74+v2),C2);
    const id=s>0?'wa':'wb';if(!q[id]){q[id]=1;const o=s*(r.half+.97),ax=a.x-a.tz*o,az=a.z+a.tx*o,bx=b.x-b.tz*o,bz=b.z+b.tx*o;addRect((ax+bx)/2,(az+bz)/2,.24,Math.hypot(bx-ax,bz-az)/2+.2,Math.atan2(bx-ax,bz-az),Math.min(a.y,b.y)-2.5,Math.max(a.y,b.y)+3);}}}
  if(!g.k)return null;const m=new THREE.Mesh(g.build(),stoneMat);m.userData.own=true;m.castShadow=GFX.q>=2;m.receiveShadow=true;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.long=true;return G;}});}

/* ---- 2. finer squares, 5 m, over the coarse ground: river, canyon, dunes, the edge of the lake ---- */
TILE_HOOKS.push({*build(ti,tj){const ox=ti*TILE,oz=tj*TILE;if(ox<38500||ox>=54500||oz<-37500||oz>=-24500)return null;const S=5,n=TILE/S,E=new Float32Array((n+1)*(n+1));let any=false;
  {let hit=false;for(let j=0;j<=10&&!hit;j++)for(let i=0;i<=10;i++){alRaw(ox+i*50,oz+j*50);if(ALF.e<72){hit=true;break;}}if(!hit)return null;yield;}
  for(let j=0;j<=n;j++){if(j%12===11)yield;for(let i=0;i<=n;i++){alRaw(ox+i*S,oz+j*S);if((E[j*(n+1)+i]=ALF.e)<14)any=true;}}if(!any)return null;
  const id=new Int32Array((n+1)*(n+1)).fill(-1),pos=[],col=[],aF=[],idx=[],C=new THREE.Color(),lim=22;
  for(let j=0;j<=n;j++){if(j%5===4)yield;for(let i=0;i<=n;i++){let near=false;for(const[a,b]of[[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const u=i+a,v=j+b;if(u>=0&&v>=0&&u<=n&&v<=n&&E[v*(n+1)+u]<lim){near=true;break;}}if(!near)continue;
      const e=E[j*(n+1)+i],x=ox+i*S,z=oz+j*S,h=alGround(x,z,3);alColour(x,z,h,0,C);id[j*(n+1)+i]=pos.length/3;pos.push(x-ox,e>=lim?h-3.2:h,z-oz);col.push(C.r,C.g,C.b);aF.push(-.3);}}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=id[j*(n+1)+i],b=id[j*(n+1)+i+1],c=id[(j+1)*(n+1)+i],d=id[(j+1)*(n+1)+i+1];if(a<0||b<0||c<0||d<0||Math.min(E[j*(n+1)+i],E[j*(n+1)+i+1],E[(j+1)*(n+1)+i],E[(j+1)*(n+1)+i+1])>=lim)continue;const A=pos[a*3+1],B=pos[b*3+1],Cc=pos[c*3+1],D=pos[d*3+1];Math.abs(A-D)<Math.abs(B-Cc)?idx.push(a,c,d,a,d,b):idx.push(a,c,b,b,c,d);}
  if(!idx.length)return null;yield;const m=new THREE.Mesh(alGeo(pos,col,aF,idx),terrainMat);m.receiveShadow=true;m.userData.own=true;const G=new THREE.Group();G.position.set(ox,0,oz);G.add(m);G.userData.long=true;return G;}});

/* ---- 3. water. aW: [across -1 to 1, metres along, how white] ---- */
const ALWM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x99a8b0,shininess:90,transparent:true,opacity:.95,side:THREE.DoubleSide}),{key:'alwater',uniforms:{uSky:skyU.hor},vert:'attribute vec3 aW;varying vec3 vW;',vertMain:'vW=aW;',frag:'uniform vec3 uSky;varying vec3 vW;',
  color:`{vec2 w=vWP.xz;float px=length(fwidth(w)),nr=smoothstep(3.,.4,px),s=vW.y-uTime*(1.+vW.z*2.),u=vW.x*7.;float a=vn(vec2(u*.7+vn(vec2(s*.05,3.))*3.,s*.24))+.6*vn(vec2(u*1.7,s*.7+4.))+.35*vn(w*2.1+uTime*.6);
    vec3 V=normalize(cameraPosition-vWP);float fr=pow(1.-clamp(abs(V.y),0.,1.),3.);vec3 c=mix(vec3(.13,.24,.27),vec3(.24,.36,.36),a*.5);c=mix(c,uSky,.06+.46*fr);c*=(.80+.18*a*nr);
    float ed=smoothstep(.72,1.,abs(vW.x)),fo=smoothstep(1.34-vW.z*.8,1.6-vW.z*.6,a);c=mix(c,vec3(.90,.94,.95)*(1.-uNight*.8),fo*(.35+.5*vW.z)*mix(.4,1.,nr));
    diffuseColor.rgb=c*(1.-uNight*.4);diffuseColor.a=mix(.92,.25,ed*ed);}`});
function alWaterMesh(pos,aw,idx,x,z,far){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(aw,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,ALWM);m.position.set(x,0,z);m.renderOrder=1;return alStat(m,x,z,far);}
const alDisc=(x,z,y,rx,rz,far,mat)=>{const pos=[0,y,0],aw=[0,0,0],idx=[],n=48;for(let r=1;r<=4;r++)for(let k=0;k<n;k++){const a=k/n*6.2832,q=r/4;pos.push(Math.cos(a)*rx*q,y,Math.sin(a)*rz*q);aw.push(q*.98,Math.sin(a)*q*rz*.15+Math.cos(a)*q*rx*.1,0);if(r===1)idx.push(0,1+(k+1)%n,1+k);else{const o=1+(r-2)*n,i=1+(r-1)*n,m=(k+1)%n;idx.push(o+k,o+m,i+k,o+m,i+m,i+k);}}const m=alWaterMesh(pos,aw,idx,x,z,far);if(mat)m.material=mat;return m;};
alLater(function*(){for(const P of ALTHREAD){const CH=30;for(let i0=0;i0<P.length-1;i0+=CH){const i1=Math.min(P.length-1,i0+CH),c=P[(i0+i1)>>1],pos=[],aw=[],idx=[];
      for(let i=i0;i<=i1;i++){const p=P[i],hw=p.hw+1.5,sl=i?Math.max(0,(P[i-1].y-p.y)/Math.max(1,p.s-P[i-1].s)):0,f=smooth(.006,.03,sl);for(let k=0;k<5;k++){const u=(k-2)/2;pos.push(p.x-p.tz*hw*u-c.x,p.y,p.z+p.tx*hw*u-c.z);aw.push(u,p.s,f);}if(i>i0)for(let k=0;k<4;k++){const a=(i-i0-1)*5+k,b=a+5;idx.push(a,b,a+1,b,b+1,a+1);}}
      alWaterMesh(pos,aw,idx,c.x,c.z,3300);}yield;}
  alDisc(ALTARN.x,ALTARN.z,ALTARN.y,ALTARN.rx*1.12,ALTARN.rz*1.14,4200);});
/* the salt lake: a skin of water on it, and all of the sky upside down in that. aE: metres in from the edge */
const ALMIR=new THREE.ShaderMaterial({uniforms:{top:skyU.top,hor:skyU.hor,sunC:skyU.sunC,sunD:skyU.sunD,moonD:skyU.moonD,night:FX.night,rain:FX.rain,time:FX.time,fogC:{value:scene.fog.color},fogF:{value:20000}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-8,
  vertexShader:'attribute float aE;varying vec3 vP;varying float vE;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vE=aE;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 top,hor,sunC,sunD,moonD,fogC;uniform float night,rain,time,fogF;varying vec3 vP;varying float vE;
  float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int k=0;k<4;k++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
  void main(){vec3 v=vP-cameraPosition;float dist=length(v);vec3 d=v/dist;float nr=smoothstep(160.,8.,dist);
    /* a breath of wind on it here and there */
    float rf=smoothstep(.55,.8,n2(vP.xz*.006+time*.02));vec2 rp=(vec2(n2(vP.xz*2.3+time*1.4),n2(vP.xz*2.3+9.-time*1.2))-.5)*(.004+.030*rf)*mix(.3,1.,nr);
    d=normalize(vec3(d.x+rp.x,max(-d.y,.0015)+abs(rp.y)*.6,d.z+rp.y));float h=d.y;
    vec3 c=mix(hor,top,pow(clamp(h*1.5,0.,1.),.62));float sd=max(dot(d,sunD),0.),clear=1.-rain,low=1.-clamp(sunD.y*2.2,0.,1.),up=smoothstep(-.12,.02,sunD.y);
    c+=sunC*up*clear*(pow(sd,6.)*.16*(.4+low*.5)+pow(sd,60.)*mix(.3,.10,low)+pow(sd,900.)*.8);c=mix(c,vec3(1.,.95,.84),smoothstep(.9994,.9998,sd)*up*clear);
    if(night>.05){vec3 g=d*210.,i=floor(g);float r=h3(i);c+=vec3(.92,.95,1.)*step(.9965,r)*smoothstep(.36,.0,length(fract(g)-.5))*(.35+.65*fract(r*713.))*night*clear*smoothstep(0.,.15,h);float md=max(dot(d,moonD),0.);c+=vec3(.5,.6,.85)*(pow(md,700.)*.6+pow(md,40.)*.08)*night*clear;}
    vec2 uv=d.xz/(h+.09);float t=time*.0035,q=fb(uv*1.05+vec2(t,t*.4)),q2=fb(uv*1.05+vec2(t,t*.4)+sunD.xz*.16),cov=mix(.47,.24,rain),de=smoothstep(cov,cov+.24,q),lit=clamp(.62+(q-q2)*2.6,0.,1.);
    vec3 day=mix(mix(hor,vec3(1.),.35)*.82,mix(vec3(1.),sunC,.25+low*.5),lit),cc=mix(day,mix(top,hor,.5)*1.25,night)*(1.-rain*.35);c=mix(c,cc,de*smoothstep(.015,.16,h));
    /* the hills on the far side, upside down */
    float az=atan(d.x,-d.z),hl=.010+.022*n2(vec2(az*5.,3.))+.010*n2(vec2(az*17.,8.))+.034*smoothstep(.75,.15,abs(az))*n2(vec2(az*9.,1.));vec3 hc=mix(vec3(.42,.38,.24)*(1.-night*.88),hor,.42);c=mix(c,hc,smoothstep(hl+.004,hl-.002,h)*.92);
    /* straight down you see the salt through it, in its plates */
    vec2 g=vP.xz/3.1+n2(vP.xz*.35)*.7,i2=floor(g),p=fract(g);float m1=9.,m2=9.;if(nr>.0)for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 k=vec2(float(a),float(b));float z=length(k+vec2(h2(i2+k),h2(i2+k+7.3))-p);if(z<m1){m2=m1;m1=z;}else if(z<m2)m2=z;}
    float cr=nr>.0?smoothstep(.09,.02,m2-m1)*nr:0.;vec3 salt=vec3(.80,.81,.81)*(.94+.06*n2(vP.xz*.8))*mix(1.,.12,night)*mix(vec3(1.),sunC,.25)+cr*.06*(1.-night);float fr=mix(.30,1.,pow(1.-clamp(-v.y/dist,0.,1.),2.2));c=mix(salt,c,fr);c+=cr*.035*(1.-night)*fr;
    c=mix(c,fogC,clamp((dist-700.)/fogF,0.,1.)*.9);float al=smoothstep(0.,16.,vE+(n2(vP.xz*.13)-.5)*14.);gl_FragColor=vec4(c,al*mix(.94,1.,fr));}`});
alLater(()=>{const L=ALLAKE,n=96,pos=[0,0,0],e=[500],idx=[],R=[];for(let k=0;k<n;k++){const a=k/n*6.2832,c=Math.cos(a),s=Math.sin(a);let r=.6;for(;r<1.3;r+=.006){alRaw(L.x+c*L.rx*r,L.z+s*L.rz*r);if(ALF.salt<0)break;}R.push(r);}
  const F=[.35,.7,.88,.95,.98,1];F.forEach((f,j)=>{for(let k=0;k<n;k++){const a=k/n*6.2832,x=Math.cos(a)*L.rx*R[k]*f,z=Math.sin(a)*L.rz*R[k]*f;pos.push(x,0,z);e.push((1-f)*L.rz*R[k]);const m=(k+1)%n;if(!j)idx.push(0,1+m,1+k);else{const o=1+(j-1)*n,i=1+j*n;idx.push(o+k,o+m,i+k,o+m,i+m,i+k);}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aE',new THREE.Float32BufferAttribute(e,1));g.setIndex(idx);const m=new THREE.Mesh(g,ALMIR);m.position.set(L.x,L.y+.02,L.z);m.renderOrder=1;alStat(m,L.x,L.z,16000);});

/* ---- 4. what grows. A name with "bush" in it can be ridden through ---- */
Object.assign(TREE_MAKERS,{
  /* larch in its autumn gold: soft, thin, and a bit see-through */
  allarch(r,lo){const p=new Plant(),H=13,B=0x5e4838,K=[0xc8a240,0xb8963a,0xaaa244,0xd0aa48];p.wood([0,-.6,0],[.1,H-.6,0],.22,.04,B,lo?4:6);if(lo){for(let k=0;k<4;k++){const t=k/3;p.clump(0,lerp(3.8,H-1.6,t),0,lerp(1.75,.55,t),lerp(2.1,1.9,t),lerp(1.75,.55,t),K[k],0,r,2.0,13);}return p;}
    for(let k=0;k<30;k++){const t=k/29,a=k*2.4+r()*.5,q=(1-t)*(1.05+r()*.55)+.06,R=lerp(.98,.34,t)*(.85+.3*r());p.clump(Math.cos(a)*q,lerp(2.7,H-.5,t)-q*.22,Math.sin(a)*q,R,R*.62,R,K[k%4],0,r,2.0,13);if(k%3===0&&k<22)p.wood([0,lerp(2.9,H-1,t),0],[Math.cos(a)*q,lerp(2.7,H-.5,t)-q*.2,Math.sin(a)*q],.05,.02,B,3);}return p;},
  alrock(r,lo){const p=TREE_MAKERS.rock(r,lo);for(let i=0;i<p.k;i++){p.c[i*3]*=.98;p.c[i*3+1]*=.93;p.c[i*3+2]*=.84;}return p;},
  alredrock(r,lo){const p=TREE_MAKERS.rock(r,lo);for(let i=0;i<p.k*3;i++)p.c[i]=Math.min(1,p.c[i]*[1.40,.74,.50][i%3]);return p;},
  /* feather grass: a fountain of it, pale at the tips */
  albushgrass(r,lo){const p=new Plant(),n=lo?6:18,A=new THREE.Color(0x8f7f3c),C=new THREE.Color(0xf0e4bc);for(let k=0;k<n;k++){const a=k*2.4+r(),l=.55+r()*.35,h=.95+r()*.35,ca=Math.cos(a),sa=Math.sin(a),w=lo?.05:.022,b=p.k;p.v(-sa*w,-.05,ca*w,0,1,0,A);p.v(sa*w,-.05,-ca*w,0,1,0,A);p.v(ca*l*.45-sa*w,h*.8,sa*l*.45+ca*w,0,1,0,C);p.v(ca*l*.45+sa*w,h*.8,sa*l*.45-ca*w,0,1,0,C);p.v(ca*l,h*.92,sa*l,0,1,0,C);p.i.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4);}p.mark(0);return p;},
  albushlow(r,lo){const p=new Plant(),n=lo?1:4;for(let k=0;k<n;k++){const a=k*1.9+r();p.clump(Math.cos(a)*(n>1?.45:0),.38+r()*.12,Math.sin(a)*(n>1?.45:0),lo?.95:.6,.42,lo?.95:.6,k%2?0x5c6236:0x6b683c,lo?0:1,r,-.1,.9);}return p;},
  alreedbush(r,lo){const p=new Plant(),n=lo?7:22,A=new THREE.Color(0x5f7236),B=new THREE.Color(0xa89a58);for(let k=0;k<n;k++){const a=r()*6.28,q=Math.sqrt(r())*.7,x=Math.cos(a)*q,z=Math.sin(a)*q,h=1.3+r()*.7,w=lo?.05:.02,b=p.k,t=r()*6.28,lx=Math.cos(t)*.18,lz=Math.sin(t)*.18;p.v(x-w,-.3,z,0,1,0,A);p.v(x+w,-.3,z,0,1,0,A);p.v(x+lx,h,z+lz,0,1,0,B);p.i.push(b,b+1,b+2);if(!lo&&k%4===0)p.wood([x+lx*.9,h*.86,z+lz*.9],[x+lx,h*1.02,z+lz],.028,.026,0x6a4426,5);}p.mark(0);return p;}});
const ALPLANT={allarch:13,alrock:1.5,alredrock:1.5,albushgrass:1.2,albushlow:.9,alreedbush:2};Object.assign(TREE_H,ALPLANT);
alLater(function*(){for(const k in ALPLANT){TREES[k]=[];for(let v=0;v<3;v++){yield;const s=k.length*977+v*131+k.charCodeAt(4)*31;TREES[k].push({hi:TREE_MAKERS[k](mulberry(s),false).build(),lo:TREE_MAKERS[k](mulberry(s),true).build()});}}});
AL_.items=function*(ti,tj){const rand=mulberry(ti*92821+tj*68917+7),x0=ti*TILE,z0=tj*TILE,out=[],mx=x0+250,mz=z0+250,wood=ALWOODS.some(w=>Math.abs(mx-w.x)<w.a*1.4+350&&Math.abs(mz-w.z)<w.b*1.4+350),N=wood?640:230;
  const put=(x,z,kind,size,y,st)=>{const k=.8+rand()*.42;/* a rock on a slope sits into it, or its downhill side hangs in the air */out.push({kind,x,y:y-.1-(/rock/.test(kind)?size*k*(.16+.95*Math.min(1.3,st||0)):0),z,rot:rand()*6.28,v:Math.floor(rand()*3),tint:rand()*1.2-.6,size:size*k,sy:/rock/.test(kind)?.6+.6*rand():1,tilt:/rock/.test(kind)?rand()*.3:0});};
  for(let k=0;k<N;k++){if(k%40===39)yield;const x=x0+rand()*TILE,z=z0+rand()*TILE,q=rand(),u=rand();if(x<30010||x>55990||z>-22010)continue;const h=alRaw(x,z),F=ALF,rk=F.rk,cut=F.cut,gr=F.gr,sand=F.sand,salt=F.salt,tarn=F.tarn,W_=wood?alWoodK(x,z):0;if(h>1900||z>-23300&&h<700||salt>-6)continue;
    const e=alEdge(x,z);if(e<2.4||alBldAt(x,z,2)||PADS_NEAR(x,z,3)||!plotFree(x,z,1)||alWaterD(x,z)<1.5)continue;if(tarn>-18){if(tarn<4&&q<.9)put(x,z,'alreedbush',2,alGround(x,z));continue;}
    if(Math.hypot(x-ALSTONES.x,z-ALSTONES.z)<ALSTONES.R*1.1&&q>.6||Object.values(ALSITES).some(s=>Math.abs(x-s.x)<s.hw+3&&Math.abs(z-s.z)<s.hd+3))continue;const y=groundH(x,z),sl=Math.hypot(groundH(x+3,z)-y,groundH(x,z+3)-y)/3;
    if(W_>0&&rand()<W_*1.3){if(sl<.8&&e>5&&q<.82)put(x,z,'allarch',11.5+u*5,y);else if(q<.95)put(x,z,'albushlow',1,y);continue;}
    if(cut<.03){if(q<.2&&e>3.5)put(x,z,'alredrock',.6+u*u*2.2,y,sl);else if(q<.42)put(x,z,'albushgrass',1.1,y);continue;}
    if(rk>.4){if(q<.14&&e>4)put(x,z,'alredrock',.8+u*u*3,y,sl);else if(q<.5)put(x,z,'albushlow',1,y);else if(q<.75)put(x,z,'albushgrass',1.1,y);continue;}
    if(sand>.35){if(q<.09&&sand<.9)put(x,z,'albushgrass',1.2,y);continue;}if(gr>.3){if(q<.35)put(x,z,'alrock',.3+u*u*.9,y,sl);else if(q<.5)put(x,z,'albushlow',.8,y);continue;}
    if(h>1300||sl>.4){if(q<.25&&e>4)put(x,z,'alrock',.8+u*u*3,y,sl);continue;}
    if(q<.022&&e>5)put(x,z,'alrock',.6+u*u*1.6,y,sl);else if(q<.55)put(x,z,'albushgrass',1.05+u*.35,y);else if(q<.70)put(x,z,'albushlow',.8+u*.3,y);}
  return out;};
/* grass: up to your knees and gold, or shorter and green, and flowers in it here and there */
AL_.grass=(x,y,z,r,col)=>{if(x<30300||x>55998||z>-22400)return 0;const e=alEdge(x,z);if(e<.6)return 0;const h=alRaw(x,z),F=ALF;if(F.salt>-14||F.gr>.45||F.sand>.45||F.cut<1.02||F.tarn>-4||h>1500)return 0;const sand=F.sand,rk=F.rk;if(e<30||F.e<14){const a=groundH(x+1.2,z),b=groundH(x,z+1.2);if(Math.hypot(a-y,b-y)>.85)return 0;}
  if(alBldAt(x,z,.5)||alWaterD(x,z)<1||Math.abs(x-ALSPRING.x)<26&&Math.abs(z-ALSPRING.z)<20)return 0;const q=r(),g=alGreen(x,z),t=gnoise(x/19,z/19)+.5*gnoise(x/7,z/7);let d=.80;for(const T of ALTOWNS){const D=Math.hypot(x-T.x,z-T.z);if(D<T.R)d=lerp(.14,d,smooth(90,T.R*.8,D));}d*=(1-rk*.55)*(1-sand)*smooth(1500,1250,h)*(x<32000?smooth(30300,32000,x):1);if(q>(t>-.15?d:d*.35))return 0;
  col.setRGB(lerp(.70,.42,g),lerp(.585,.485,g),lerp(.31,.20,g)).multiplyScalar(.74+r()*.42);const f=r();if(f<.035*g+.008)col.setRGB(...[[.95,.93,.86],[.92,.78,.22],[.58,.42,.80],[.90,.45,.50]][Math.floor(r()*4)]);return(lerp(.62,.36,g)+r()*.30)*(e<4?.35+.16*e:1);};

/* ---- 5. telegraph poles beside the long road, all the way ---- */
alLater(function*(){const g=new GB();g.tube([0,-1,0],[0,6.6,0],.11,.075,7,0x6e5a44,true);for(const y of[6.0,5.45])g.box(-.62,y-.05,-.05,.62,y+.05,.05,0x5e4c3a,true);for(const y of[6.0,5.45])for(const x of[-.52,.52])g.tube([x,y+.05,0],[x,y+.2,0],.04,.03,6,0xe8e4d8,true);const G=g.build(),V=[];
  const all=[...ALJ.K1.flatMap(r=>r.pts)];let s=0,next=40,side=1;for(let i=1;i<all.length;i++){const a=all[i-1],p=all[i];s+=Math.hypot(p.x-a.x,p.z-a.z);if(s<next)continue;next+=54;if(p.x>45150-700&&p.x<46100||p.x>53600&&p.x<55300)continue;const x=p.x-p.tz*side*13,z=p.z+p.tx*side*13,T=ALTOWNS.find(t=>Math.hypot(t.x-x,t.z-z)<t.R*.85),q=roadAt(x,z),y=groundH(x,z);if(T||q&&q.d<q.r.half+2||Math.abs(y-p.y)>7||alWaterD(x,z)<2||alOnSalt(x,z)){V.push(null);continue;}V.push([x,y,z,Math.atan2(p.tx,p.tz)]);addCirc(x,z,.16);}
  yield;for(let i0=0;i0<V.length;i0+=24){const L=V.slice(i0,i0+25),P_=L.filter((v,i)=>v&&i<24);if(!P_.length)continue;const cx=P_[0][0],cz=P_[0][2],im=new THREE.InstancedMesh(G,furnMat,P_.length);P_.forEach((v,i)=>{_fo.position.set(v[0]-cx,v[1],v[2]-cz);_fo.rotation.set(.015*Math.sin(v[0]),v[3],.02*Math.sin(v[2]));_fo.scale.setScalar(1);_fo.updateMatrix();im.setMatrixAt(i,_fo.matrix);});im.frustumCulled=false;im.position.set(cx,0,cz);alStat(im,cx,cz,2600);
    const w=new GB();for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(!a||!b)continue;const at=(v,u,y)=>[v[0]-cx+Math.cos(v[3])*u,v[1]+y,v[2]-cz-Math.sin(v[3])*u];for(const[u,y]of[[-.52,6.2],[.52,6.2],[-.52,5.65]]){let q=at(a,u,y);const A=q,B=at(b,u,y);for(let k=1;k<=5;k++){const t=k/5,e=[lerp(A[0],B[0],t),lerp(A[1],B[1],t)-1.1*4*t*(1-t),lerp(A[2],B[2],t)];w.tube(q,e,.016,.016,3,0x3a3a3c);q=e;}}}
    if(w.k){const m=new THREE.Mesh(w.build(),furnMat);m.position.set(cx,0,cz);alStat(m,cx,cz,900);}yield;}});

/* ---- 6. rock you can walk round: painted by its own height, red in the canyon, grey and gold among the Listeners ---- */
const alRockM=(key,c0,c1)=>worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1}),{key,color:`{float b=vn(vec2(vWP.y*.9+vn(vWP.xz*.22)*2.6,2.)),l=vn(vec2(vWP.y*3.1+vn(vWP.xz*.5),7.)),d=vn(vec2(vWP.x*1.7+vWP.z,vWP.y*2.4)),e=vn(vec2(vWP.x*7.+vWP.y*3.,vWP.z*7.));vec3 c=mix(vec3(${c0}),vec3(${c1}),b);diffuseColor.rgb=c*diffuseColor.rgb*(.72+.28*l)*(.80+.25*d+.12*e);}`});
const ALROCKR=alRockM('alrockr','.62,.27,.14','.88,.50,.27'),ALROCKG=alRockM('alrockg','.50,.44,.34','.80,.71,.54');
/* a lump of it: G a three.js shape already moved to where it stands. seed; amp: how rough */
function alLump(g,G,seed,amp,sc){const P_=G.attributes.position,k=sc||1;for(let i=0;i<P_.count;i++){const x=P_.getX(i),y=P_.getY(i),z=P_.getZ(i),n=gnoise(x*.42*k+seed,z*.42*k+y*.35*k)+.5*gnoise(x*1.1*k+seed,z*1.1*k+y*.9*k),b=.35*Math.sin(y*2.1*k+gnoise(x*.3,z*.3)*2);P_.setXYZ(i,x+(n+b)*amp,y+n*amp*.4,z+(gnoise(z*.5*k+seed,x*.4*k+y*.4*k)+b)*amp);}G.computeVertexNormals();g.geo(G,(c,x,y,z)=>c.setScalar(.9+.2*vnoise(x*.8+seed,z*.8+y)));}
alLater(function*(){const S=ALSTONES,r=mulberry(4177),L=[];for(let k=0;k<400&&L.length<52;k++){const a=r()*6.283,q=Math.sqrt(r())*S.R,x=S.x+Math.cos(a)*q,z=S.z+Math.sin(a)*q*.8,e=alEdge(x,z);if(e<7||q<26||L.some(o=>Math.hypot(o.x-x,o.z-z)<11+o.h))continue;L.push({x,z,h:3.2+r()*r()*8.5,w:1.15+r()*1.1,s:r()*50,a:Math.atan2(S.x-x,S.z-z)});}
  const cells=[[],[],[],[]];for(const o of L)cells[(o.x>S.x?1:0)+(o.z>S.z?2:0)].push(o);
  for(const C of cells){if(!C.length)continue;const cx=C[0].x,cz=C[0].z,g=new GB();for(const o of C){const y=groundH(o.x,o.z),G=new THREE.IcosahedronGeometry(1,3),P_=G.attributes.position,lean=.10+.10*Math.sin(o.s);for(let i=0;i<P_.count;i++){const X=P_.getX(i),Y=P_.getY(i),Z=P_.getZ(i),t=(Y+1)/2,w=o.w*(.78+.55*smooth(.35,.75,t)+.35*smooth(.25,.0,t)-.25*smooth(.85,1,t))*(1+.10*o.h);const yy=t*(o.h+.8)-.8;P_.setXYZ(i,X*w+Math.sin(o.a)*lean*Math.max(0,yy),yy,Z*w*.8+Math.cos(o.a)*lean*Math.max(0,yy));}
      const T=new THREE.Matrix4().setPosition(o.x-cx,y,o.z-cz);G.applyMatrix4(T);alLump(g,G,o.s,.20+.03*o.h,1);addCirc(o.x,o.z,o.w*(1+.10*o.h)*.95);yield;}
    const m=new THREE.Mesh(g.build(),ALROCKG);m.castShadow=GFX.q>=1;m.receiveShadow=true;m.position.set(cx,0,cz);alStat(m,cx,cz,3600);yield;}});
/* the Keyhole: you come up the side canyon and there's a hole in the sky */
alLater(function*(){const S=ALSITES.arch,g=new GB(),R=8.6,G=new THREE.TorusGeometry(R,2.5,12,46,Math.PI*1.16),P_=G.attributes.position;for(let i=0;i<P_.count;i++){const x=P_.getX(i),y=P_.getY(i),z=P_.getZ(i),a=Math.atan2(y,x),k=1+.55*smooth(5,-1,y);P_.setXYZ(i,x*(1+.10*Math.sin(a*3)),y*.98,z*k);}G.applyMatrix4(new THREE.Matrix4().makeRotationZ(-Math.PI*.08));alLump(g,G,3.7,.75,.5);yield;
  for(const[x,z,h,w]of[[-9.6,1,4.5,3.6],[9.8,-1,5.2,3.8],[-12.5,-3,2.4,2.6],[13,2.5,2.2,2.8]]){const q=new THREE.IcosahedronGeometry(1,3);q.scale(w,h,w*.9);q.translate(x,h*.35,z);alLump(g,q,x,.6,.6);yield;}
  const m=new THREE.Mesh(g.build(),ALROCKR);m.castShadow=GFX.q>=1;m.receiveShadow=true;const yaw=Math.atan2(45600-S.x,-28560-S.z)+.3;m.position.set(S.x,S.y-.4,S.z);m.rotation.y=yaw;alStat(m,S.x,S.z,3800);const c=Math.cos(yaw),s=Math.sin(yaw);for(const[u,v,r]of[[-9.2,.6,3.4],[9.2,-.6,3.6],[-12.5,-3,2.3],[13,2.5,2.4]])addCirc(S.x+u*c+v*s,S.z-u*s+v*c,r);
  ALAX.arch=[S.x,S.y+4,S.z];});
const ALAX={arch:null,harp:null,pass:null};      /* where things that sound are */

/* ---- 7. cloth in the wind. aC: [how far along it from the pole, 0 to 1, its own number, how long] ---- */
const ALCLOTH=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1,side:THREE.DoubleSide}),{key:'alcloth',vert:'attribute vec3 aC;varying vec3 vC2;',
  vertMain:'{vC2=aC;float u=aC.x,t=uTime*(5.2+aC.y*.9)+aC.y*17.,g=.75+.25*sin(uTime*.7+aC.y*3.);transformed.x+=u*aC.z*.10*sin(t*.31);transformed.y+=u*aC.z*(.13*sin(t-u*5.5)-.20*(1.-g)*u);transformed.z+=u*aC.z*(.16*sin(t*.83-u*4.6+1.));}',frag:'varying vec3 vC2;',
  color:'diffuseColor.rgb*=(.80+.25*vn(vWP.xy*3.+vC2.y))*(.86+.22*sin(vC2.x*5.5-uTime*5.2-vC2.y*17.));',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*.12*(1.-uNight);'});
const ALCOL=[0x2f4fa8,0xd9a441,0xf2ead6,0xc8452c,0x3f8f86,0x8a4a7a];
/* streamers off a pole: they blow the way (dx,dz) points. L: [x,y,z, length, width, colour, number] */
function alStreamers(L,dx,dz,x0,y0,z0,far){const pos=[],col=[],ac=[],nor=[],idx=[],C=new THREE.Color(),N=7;for(const[x,y,z,l,w,c,k]of L){C.set(c);const b=pos.length/3;for(let i=0;i<=N;i++){const u=i/N,W=w*(1-.35*u)*(i===N?.7:1);for(const e of[-1,1]){pos.push(x+dx*l*u,y+e*W/2-l*.10*u*u,z+dz*l*u);col.push(C.r,C.g,C.b);ac.push(u,k,l);nor.push(-dz,.2,dx);}if(i)idx.push(b+i*2-2,b+i*2-1,b+i*2,b+i*2-1,b+i*2+1,b+i*2);}}
  const g=new THREE.BufferGeometry();for(const[n,A,s]of[['position',pos,3],['color',col,3],['aC',ac,3],['normal',nor,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(A,s));g.setIndex(idx);const m=new THREE.Mesh(g,ALCLOTH);m.frustumCulled=false;m.position.set(x0,y0,z0);return alStat(m,x0,z0,far||2600);}
/* the Ribbon Pass: a wall of poles along the ridge, and a gap in it the width of the road */
alLater(function*(){let r0=null,q=null,bd=1e12;for(const r of ALJ.K1)r.pts.forEach(p=>{const d=(p.x-ALPASS.x)**2+(p.z-ALPASS.z)**2;if(d<bd){bd=d;q=p;r0=r;}});const r=mulberry(909),g=new GB(),L=[],wx=.86,wz=.51;ALAX.pass=[q.x,q.y+3,q.z];
  for(const row of[-3.6,0,3.6])for(const s of[-1,1])for(let k=0;k<19;k++){const o=r0.half+2.4+k*2.7+r()*.9+Math.abs(row)*.2,u=row+(r()-.5)*1.6,x=q.x-q.tz*s*o+q.tx*u,z=q.z+q.tx*s*o+q.tz*u,y=groundH(x,z),h=(k<2?6.8:4.2+r()*2.6)*(1-.012*k),tx=(r()-.5)*.35,tz=(r()-.5)*.35,X=x-q.x,Z=z-q.z,Y=y-q.y;g.tube([X,Y-.8,Z],[X+tx,Y+h,Z+tz],.075,.05,6,[0x6e5a44,0x7d6850,0x5e4c3a][k%3],true);addCirc(x,z,.14);
      const n=k<2?5:2+Math.floor(r()*2);for(let j=0;j<n;j++)L.push([X+tx*(1-j*.13),Y+h-.25-j*.72,Z+tz*(1-j*.13),1.6+r()*1.9,.30+r()*.18,ALCOL[Math.floor(r()*6)],r()]);}
  yield;/* and a line of little ones over the road, from the tallest pole to the tallest */
  for(const u of[-2.4,2.4]){const A=[-q.tz*(r0.half+2.6)+q.tx*u,6.5,q.tx*(r0.half+2.6)+q.tz*u],B=[q.tz*(r0.half+2.6)+q.tx*u,6.5,-q.tx*(r0.half+2.6)+q.tz*u];let p=A;for(let k=1;k<=12;k++){const t=k/12,e=[lerp(A[0],B[0],t),6.5-.55*4*t*(1-t),lerp(A[2],B[2],t)];g.tube(p,e,.012,.012,3,0x4a3c2c);if(k<12)L.push([e[0],e[1]-.05,e[2],.75,.26,ALCOL[k%6],r()]);p=e;}}
  const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=GFX.q>=2;m.position.set(q.x,q.y,q.z);alStat(m,q.x,q.z,2600);yield;alStreamers(L,wx,wz,q.x,q.y,q.z,2600);});

/* ---- 8. the springs above Merrukh: four pools, one hotter than the next ---- */
const ALPOOL=[[-15,-5,5.6],[1,3,6.8],[16,-3,5.2],[4,-14,4.2]],ALSTEAM=[];
const ALPOOLM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0xaab4b8,shininess:80,transparent:true,opacity:.94}),{key:'alpool',uniforms:{uSky:skyU.hor},frag:'uniform vec3 uSky;',color:'{vec2 w=vWP.xz;float a=vn(w*1.3+uTime*.25)+.6*vn(w*2.9-uTime*.4),b=smoothstep(.80,.95,vn(w*3.+vec2(uTime*.9,-uTime*.7)));vec3 V=normalize(cameraPosition-vWP);float fr=pow(1.-clamp(abs(V.y),0.,1.),3.);vec3 c=mix(vec3(.23,.58,.60),vec3(.56,.82,.78),a*.55);c=mix(c,uSky,.08+.5*fr)+b*.12;diffuseColor.rgb=c*(1.-uNight*.72);}'});
function alSteam(n,x,y,z,sx,sz,h,size,op){const t=canTex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.8)');q.addColorStop(.4,'rgba(255,255,255,.32)');q.addColorStop(1,'rgba(255,255,255,0)');g.clearRect(0,0,64,64);g.fillStyle=q;g.fillRect(0,0,64,64);}),g=new THREE.BufferGeometry(),p=new Float32Array(n*3),r=mulberry(n*7+3),S=[];for(let i=0;i<n;i++)S.push([r(),r()*2-1,r()*2-1,.5+r()]);g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:t,size,transparent:true,opacity:op,depthWrite:false,color:0xffffff}));m.position.set(x,y,z);m.frustumCulled=false;m.renderOrder=4;m.visible=false;scene.add(m);ALSTEAM.push({m,p,S,x,z,sx,sz,h,op});}
ALTICKS.push(dt=>{for(const q of ALSTEAM){const d=Math.hypot(q.x-bodyX(),q.z-bodyZ());q.m.visible=d<1500;if(!q.m.visible)continue;q.m.material.color.setScalar(lerp(.96,.20,FX.night.value));q.m.material.opacity=q.op*lerp(1,1.7,smooth(9,6,W.hour)+smooth(18,21,W.hour));for(let i=0;i<q.S.length;i++){const s=q.S[i];s[0]+=dt*.075*s[3];if(s[0]>1)s[0]-=1;const t=s[0];q.p[i*3]=s[1]*q.sx*(.8+.5*t)+t*t*q.h*.6;q.p[i*3+1]=q.h*t;q.p[i*3+2]=s[2]*q.sz*(.8+.5*t)+t*t*q.h*.35;}q.m.geometry.attributes.position.needsUpdate=true;}});
alLater(function*(){const S=ALSITES.spring,g=new GB(),r=mulberry(66),stone=(x,z,s,y)=>{const q=new THREE.IcosahedronGeometry(s,1);q.scale(1.25,.7,1);const v=.42+.18*r();g.geo(q,(c,X,Y,Z)=>c.setRGB(v*1.05,v*.99,v*.88).multiplyScalar(.8+.4*vnoise(X*2,Z*2+Y)),new THREE.Matrix4().makeRotationY(r()*6).setPosition(x,y||0,z));};
  for(const[x,z,R]of ALPOOL){const n=Math.round(R*4.2);for(let k=0;k<n;k++){const a=(k+r()*.5)/n*6.283;stone(x+Math.cos(a)*(R+.25),z+Math.sin(a)*(R+.25),.42+r()*.26,.12);if(k%3===0)stone(x+Math.cos(a)*(R+1.1),z+Math.sin(a)*(R+1.1),.22+r()*.25,.02);}addCirc(S.x+x,S.z+z,R-.1);
    const m=new THREE.Mesh(new THREE.CircleGeometry(R+.1,40),ALPOOLM);m.rotation.x=-Math.PI/2;m.position.set(S.x+x,S.y+.30,S.z+z);m.renderOrder=1;alStat(m,S.x,S.z,1500);alSteam(16,S.x+x,S.y+.4,S.z+z,R*.8,R*.8,4.6,3.6,.16);yield;
    ALSPOT.push({x:S.x+x,z:S.z+z,r:R+1.5,p:'E: Sit on the edge and put your feet in',f:alSoak});}
  /* two benches, a rail to hang things on, a sign that's given up */
  for(const[x,z,ro]of[[-6,13,.1],[9,13,-.1]]){g.at(x,0,z,ro);g.box(-1.1,.40,-.2,1.1,.47,.2,0x8a6640,true);for(const u of[-.8,.8])g.box(u-.12,-.3,-.16,u+.12,.40,.16,0x7a7468);g.m=null;const c=Math.cos(ro),s=Math.sin(ro);for(const u of[-.5,.5])SEATS.push({x:S.x+x+u*c,y:S.y-.02,z:S.z+z-u*s,yaw:ro});addRect(S.x+x,S.z+z,1.1,.22,ro);}
  for(const x of[-20,-16.5])g.tube([x,-.5,8],[x,1.5,8],.06,.05,6,0x6e5a44,true);g.tube([-20.3,1.42,8],[-16.2,1.42,8],.04,.04,6,0x7d6850,true);for(const[x,c]of[[-19.4,0xc8452c],[-18.3,0xf2ead6],[-17.3,0x2f4fa8]])g.box(x-.3,.62,7.97,x+.3,1.45,8.03,c);
  const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=GFX.q>=2;m.receiveShadow=true;m.position.set(S.x,S.y,S.z);alStat(m,S.x,S.z,1300);});
const ALSOAK=['Oh. Oh, that\'s good','You can feel the road coming out of your ankles','Somebody on the far side nods. You nod back. That\'s the whole conversation','It smells of eggs. After a minute you stop minding','You count to a hundred. Then you count to it again'];let _alsk=0;
function alSoak(){P.warm=100;sfx('bath-splash',.25);toast('Boots off, feet in',ALSOAK[_alsk++%ALSOAK.length]);if(!told('alsoak'))note('You','Warm all the way up');}

/* ---- 9. the Long Bench: forty four metres of it, looking west ---- */
alLater(function*(){const S=ALSITES.bench,g=new GB(),n=11,yaw=Math.PI-.13,c=Math.cos(yaw),s=Math.sin(yaw);for(let i=0;i<n;i++){const u=(i-(n-1)/2)*4,sag=.03*Math.sin(i*2.7);g.box(u-1.96,.42+sag,-.26,u+1.96,.50+sag,.26,[0x8f7350,0x7d6446,0x9a8060][i%3],true);g.box(u-1.96,.86+sag,.24,u+1.96,1.04+sag,.30,[0x7d6446,0x8f7350][i%2],true);for(const q of[-1.7,1.7])g.box(u+q-.05,.46,.24,u+q+.05,1.0,.32,0x5e4c3a);}for(let i=0;i<=n;i++){const u=(i-n/2)*4;const G=new THREE.IcosahedronGeometry(.42,1);G.scale(.8,.75,.95);g.geo(G,(C,x,y,z)=>C.setRGB(.50,.47,.40).multiplyScalar(.8+.35*vnoise(x*3,z*3+i)),new THREE.Matrix4().setPosition(u,.12,0));}
  const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=true;m.position.set(S.x,S.y,S.z);m.rotation.y=yaw;alStat(m,S.x,S.z,1600);
  /* somebody may be sitting at eight places along it; you can sit anywhere */for(let i=0;i<60;i++){const u=-21.24+i*.72;SEATS.push({x:S.x+u*c,y:S.y-.02,z:S.z-u*s,yaw,tk:i%8!==4});}for(let i=0;i<n;i++){const u=(i-(n-1)/2)*4;addRect(S.x+u*c,S.z-u*s,2,.3,yaw,S.y-2,S.y+1.4);}
  /* the last of the climb is stepped: a log across the path wherever it's steep */{const r=ALROADS.find(r=>r.name==='Bench Trail');if(r){const b=new GB();for(let q=r.len-170;q<r.len-6;q+=1.25){const p=roadAlong(r,q),o=roadAlong(r,q+1),g=o.y-p.y;if(g<.13)continue;b.at(p.x-S.x,p.y-S.y,p.z-S.z,Math.atan2(p.tx,p.tz));const w=.92+.08*Math.sin(q*7),C=[0x7d6446,0x8f7350,0x6f5a40][Math.floor(q)%3];b.tube([-w,.035,0],[w,.035,0],.085,.080,8,C,true);for(const u of[-w+.1,w-.1])b.tube([u,-.3,-.09],[u,.13,-.09],.022,.022,6,0x5e4c3a,true);}b.m=null;if(b.k){const m=new THREE.Mesh(b.build(),furnMat);m.castShadow=true;m.position.set(S.x,S.y,S.z);alStat(m,S.x,S.z,500);}}}
  ALSPOT.push({x:S.x+18*c,z:S.z-18*s,r:3,p:'E: Read what\'s carved on the end',f:()=>toast('"One plank a year"',pick(['"Father started it. I\'ve carried on. Nobody\'s said stop"','"Sit where you like. The view\'s the same length all along"','"For anybody who needs to look at something a long way off"']))});});
/* ---- 10. the Wind Harp, above the pass: whatever fell off things on the way up, strung on poles ---- */
alLater(function*(){const S=ALSITES.harp,g=new GB(),r=mulberry(31);for(let i=0;i<9;i++){const a=i/9*6.283,x=Math.cos(a)*4.4,z=Math.sin(a)*4.4,h=3.4+.9*Math.sin(i*2.1);g.tube([x,-.7,z],[x*1.06,h,z*1.06],.08,.06,7,0x6e5a44,true);addCirc(S.x+x,S.z+z,.15);const b=(i+1)/9*6.283,X=Math.cos(b)*4.4,Z=Math.sin(b)*4.4;if(i===2)continue;for(let k=0;k<5;k++)g.tube([x*1.02,.7+k*.55,z*1.02],[X*1.02,.7+k*.55+.1*Math.sin(i+k),Z*1.02],.008,.008,3,0xb8bcc0);
      const t=.3+r()*.4,y=1.6+r()*1.1,cx=lerp(x,X,t)*1.02,cz=lerp(z,Z,t)*1.02,G=new THREE.CylinderGeometry(.22,.22,.05,18);G.rotateX(Math.PI/2);G.rotateY(-(a+b)/2+Math.PI/2);g.geo(G,C=>C.set(i%2?0xc4c8cc:0x9aa0a6),new THREE.Matrix4().setPosition(cx,y,cz));}
  const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=true;m.position.set(S.x,S.y,S.z);alStat(m,S.x,S.z,1300);ALAX.harp=[S.x,S.y+2,S.z];yield;alStreamers([[Math.cos(0)*4.6,4.1,0,2.4,.4,ALCOL[1],.3],[Math.cos(4.2)*4.6,3.9,Math.sin(4.2)*4.6,2.2,.4,ALCOL[0],.7]],.86,.51,S.x,S.y,S.z,900);});

/* ---- every frame ---- */
const ALA={n:null,t:0,vis:0,ok:null,okf:null,said:0,ford:false};
function alNoises(){const ac=audio.ac,N=ac.sampleRate*4,b=ac.createBuffer(1,N,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<N;i++){l=l*.86+(Math.random()*2-1)*.5;d[i]=l;}
  const play=F=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;let q=s;for(const[t,f,Q]of F){const e=ac.createBiquadFilter();e.type=t;e.frequency.value=f;e.Q.value=Q||.7;q.connect(e);q=e;}g.gain.value=0;q.connect(g);g.connect(audio.sfxBus);s.start();return g;};
  /* the harp and the Keyhole: a few notes that swell when the wind does */
  const hum=L=>{const g=ac.createGain();g.gain.value=0;g.connect(audio.sfxBus);for(const[f,a,w]of L){const o=ac.createOscillator(),q=ac.createGain(),v=ac.createOscillator(),k=ac.createGain();o.type='sine';o.frequency.value=f;q.gain.value=a*.5;v.frequency.value=w;k.gain.value=a*.5;v.connect(k);k.connect(q.gain);o.connect(q);q.connect(g);o.start();v.start();}return g;};
  ALA.n={wind:play([['lowpass',420],['highpass',60]]),whis:play([['bandpass',900,1.8]]),water:play([['bandpass',1500,.5]]),flap:play([['bandpass',240,.8]]),harp:hum([[196,.5,.11],[294,.35,.17],[392,.25,.07],[494,.16,.23]]),key:hum([[147,.6,.09],[220,.25,.13]])};}
/* too steep to stand on: you stop at the edge instead of finding out (as in ttland.js) */
function alSteady(dt){const T=ALA;for(const who of['ok','okf']){const ft=who==='okf';if(ft!==P.foot||P.inside){T[who]=null;continue;}const x=ft?FT.x:P.pos.x,z=ft?FT.z:P.pos.z,y=ft?FT.y??P.pos.y:P.pos.y,r=roadAt(x,z,y);let ok=!!(r&&r.on);
    if(!ok){const gx=(groundH(x+1.1,z)-groundH(x-1.1,z))/2.2,gz=(groundH(x,z+1.1)-groundH(x,z-1.1))/2.2;ok=Math.hypot(gx,gz)<(ft?1.7:1.2);}
    const o=T[who];if(ok||!o||Math.hypot(o[0]-x,o[1]-z)>14){T[who]=ok?[x,z]:null;continue;}if(ft){FT.x=o[0];FT.z=o[1];}else{P.pos.x=o[0];P.pos.z=o[1];P.v*=.25;}
    if(performance.now()-T.said>9000){T.said=performance.now();toast(groundH(x,z)<groundH(o[0],o[1])?'That\'s an edge':'Too steep','The goats are watching, and they\'re not impressed either way');}}}
DMRD.near.push(()=>{const x=FT.x,z=FT.z;if(x<ALB.x0||z>ALB.z1)return null;for(const s of ALSPOT)if(Math.abs(x-s.x)<9&&Math.abs(z-s.z)<9&&Math.hypot(x-s.x,z-s.z)<s.r&&(!s.on||s.on()))return[typeof s.p==='function'?s.p():s.p,s.f];return null;});
function updateAltanuur(dt,live){const x=bodyX(),z=bodyZ(),T=ALA;if(x<22000||z>-13000){if(T.n&&T.on){T.on=false;for(const k in T.n)T.n[k].gain.setTargetAtTime(0,audio.ac.currentTime,.4);}return;}for(const f of ALTICKS)f(dt,live);
  if((T.vis=(T.vis+1)%20)===0||Math.hypot(x-(T.vx||0),z-(T.vz||0))>60)for(const s of ALSTAT){s.m.visible=Math.hypot(s.x-x,s.z-z)<s.far;T.vx=x;T.vz=z;}
  const here=landOf(x,z)==='altanuur';if(here&&live){alSteady(dt);if(!P.foot){const w=x<42000?alWater(x,z):null,on=w!==null&&w>P.pos.y&&P.v>1.5||alOnSalt(x,z)&&P.v>4&&!T.ford;if(on&&!T.ford)sfx('splash',.2+Math.min(.25,P.v*.015));T.ford=on||alOnSalt(x,z);}}
  if((T.t-=dt)>0)return;T.t=.4;const y=bodyY(),k=FX.al||0,nb=here?(q=>q>.75?3:q>.42?2:q>.12?1:0)(alAir(x,z)):3;if(T.net!==nb&&(here||T.net!==undefined)){T.net=nb;$('phNet').textContent=nb?'Aldmoor Mobile '+'▮▮▮'.slice(0,nb)+'▯▯▯'.slice(nb):'No signal';}
  if(audio&&audio.ac&&audio.sfxBus&&(k>0||T.n)){if(!T.n)alNoises();T.on=k>0;const t=audio.ac.currentTime,q=(live&&!W.mute?1:0)*(P.inside?.10:1)*(P.foot?1:.75*(1-.6*clamp(P.v/24,0,1)))*k,S=(n,v)=>T.n[n].gain.setTargetAtTime(v*q,t,.5),D=a=>a?Math.hypot(a[0]-x,a[2]-z,(a[1]-y)*.5):1e9,gu=.6+.4*Math.sin(t*.23)*Math.sin(t*.091+1),pass=smooth(700,60,D(ALAX.pass)),hi=smooth(1080,1330,y);
    S('wind',(.16+.16*hi+.18*pass)*gu*1.3);S('whis',(.020+.05*pass+.03*hi)*gu);S('water',x<42500?.13*smooth(50,3,alWaterD(x,z)):0);S('flap',.30*Math.pow(smooth(120,8,D(ALAX.pass)),1.6));S('harp',.075*Math.pow(smooth(170,8,D(ALAX.harp)),1.7)*(.5+.5*gu));S('key',.07*Math.pow(smooth(190,10,D(ALAX.arch)),1.6)*gu);}
  if(live&&here&&!P.foot&&radio.freq>=OFF_BELOW&&alAir(x,z)<.04&&!told('alstatic'))toast('The radio gives up','It comes back near the towns. A bit of it does');}
