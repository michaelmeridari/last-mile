/* ---------- Yunhai's far north, close up: what grows, the water, the rocks and the loose mist ----------
   Fetched with the rest of the country, after js/yuland.js and js/yutown.js. The sums (heights, lake, roads, sites) are in js/am/yupark.js. */

/* lamplight already drawn before this file's turn came */
const YVPL0={n:0};yuLater(()=>{YVPL0.n=YUPL.length;});
/* ---- 1. what grows: dark firs and golden larches on the slopes, broad trees gone red and orange low down, blossom by the water, bent pines on the crags, and snow on all of it higher up ---- */
{const cone=(K,sn)=>(r,lo)=>{const p=new Plant(),H=13,L=lo?2:6,S=lo?5:7,B=0x5a4636,A=new THREE.Color(),C=new THREE.Color(),W=new THREE.Color(.80,.84,.90);if(!lo)p.wood([0,-.8,0],[0,4,0],.20,.15,B,4);
    for(let k=0;k<L;k++){const u=k/L,y0=(lo?1.0:1.7)+(H-2.4)*u,y1=y0+(H/L)*(lo?1.12:1.62),R=(2.35*Math.pow(1-u,.85)+.28)*(lo?.92:1),tw=r()*6,t=p.k;A.set(K[k%K.length]);C.copy(A).multiplyScalar(1.18);if(sn)C.lerp(W,.55);p.v(0,Math.min(y1,H),0,0,1,0,C);
      const n=lo?S:S*2;for(let i=0;i<=n;i++){const a=tw+i/n*6.28319,odd=!lo&&i%2,q=R*(odd?.68:1.04)*(.92+.16*Math.sin(i*2.7+k)),yy=y0-(odd?0:.40);C.copy(A).multiplyScalar(odd?.62:.98);if(sn&&!odd)C.lerp(W,.62);p.v(Math.cos(a)*q,yy,Math.sin(a)*q,Math.cos(a)*.72,.64,Math.sin(a)*.72,C);if(i)p.i.push(t,t+i+1,t+i);}}
    p.mark(0);return p;};
  const broad=K=>(r,lo)=>{const p=new Plant(),B=0x54443a;p.wood([0,-.5,0],[.15,3.4,0],.24,.15,B,lo?3:6);const n=lo?2:8;for(let k=0;k<n;k++){const a=k*2.4+r(),t=k/n,q=lo?.5:.4+(1-t)*1.6;if(!lo&&k<5)p.wood([.1,2.8,0],[Math.cos(a)*q,4.4+t*2,Math.sin(a)*q],.08,.03,B,4);p.clump(Math.cos(a)*q,lo?4.6+k*1.7:3.9+t*3.6,Math.sin(a)*q,lo?2.1:1.45-t*.35,lo?1.7:1.05,lo?2.1:1.45-t*.35,K[Math.floor(r()*K.length)],lo?0:1,r,2.2,8);}return p;};
  /* the old pine of the pictures: one leaning trunk, and shelves of needles all held out to the same side */
  const old=sn=>(r,lo)=>{const p=new Plant(),B=0x4a382e,s=1;const T=[[0,-.6,0],[.25*s,2.2,.05],[.15*s,4.4,.1],[.7*s,6.4,0],[1.5*s,7.7,-.1]];for(let i=1;i<T.length;i++)p.wood(T[i-1],T[i],.38-.065*i,.33-.065*i,B,lo?4:7);
    const put=(x,y,z,a,h,b,k)=>{p.clump(x,y,z,a,h,b,k%2?0x2f5034:0x3f6440,lo?0:1,r,y-.5,y+.4);if(sn)p.clump(x,y+h*.52,z,a*.90,h*.50,b*.90,0xe4eaf2,lo?0:1,r,y-1.4,y+.2);};
    const S=lo?[[2.3,7.7,0,2.6,.42,1.7]]:[[1.7,8.1,0,2.1,.36,1.5],[3.4,7.5,.5,1.7,.30,1.2],[-.3,7.2,-.5,1.3,.28,1.1],[2.9,5.7,-.6,1.9,.30,1.15],[4.4,5.3,-.3,1.1,.22,.8],[-1.5,5.4,.4,1.5,.26,1.0],[2.4,3.7,.8,1.2,.24,.9]];
    S.forEach((q,k)=>{if(!lo){const t=clamp((q[1]-1.2)/7,0,.99)*4,j=Math.floor(t),f=t-j,A=[0,1,2].map(m=>lerp(T[j][m],T[j+1][m],f));p.wood(A,[q[0],q[1]-.12,q[2]],.13,.05,B,4);}put(...q,k);});return p;};
  Object.assign(TREE_MAKERS,{pkfir:cone([0x2c4a2e,0x35563a,0x2a4430]),pkgold:cone([0xb07f22,0xbf9230,0xa06c1c,0xae7a28]),pkred:broad([0xc0461f,0xd46a22,0xa8331c,0xdd8a2a]),pkamber:broad([0xe0a02c,0xd8882a,0xc9a83a,0xb99a34]),pkfirs:cone([0x3a5648,0x456254],true),pkpine:old(false),pkpines:old(true)});
  Object.assign(YUPLANT,{pkfir:13,pkgold:13,pkred:8.6,pkamber:8.6,pkfirs:13,pkpine:9,pkpines:9});Object.assign(TREE_H,YUPLANT);}
/* one 500 m square of it. A kind has one shape to a square, not three: each shape is a drawing of its own */
function*yvItems(ti,tj){const rand=mulberry(ti*7919+tj*104729+11),x0=ti*TILE,z0=tj*TILE,out=[],vk={};
  const put=(x,z,kind,size,tn)=>{const k=.78+rand()*.46,v=vk[kind]===undefined?vk[kind]=Math.floor(rand()*3):vk[kind];out.push({kind,x,y:groundH(x,z)-.15,z,rot:rand()*6.28,v,tint:tn===undefined?rand()*1.1-.55:tn,size:size*k,sy:kind==='yurock'||kind==='srock'?.55+.7*rand():.9+.25*rand(),tilt:kind==='yurock'||kind==='srock'?rand()*.3:0});};
  if(ypFieldMax(x0,z0)>1900)return out;
  for(let k=0;k<1750;k++){if(k%40===39)yield;const x=x0+rand()*TILE,z=z0+rand()*TILE,q=rand(),u=rand();if(yvW(x,z)<.35)continue;const F=yvField(x,z),d=F.d;if(d>900&&q>.35)continue;
    const y=yuRaw(x,z),wet=YUF.wet,lake=YUF.lake;if(y>1520||lake>-3)continue;const sl=Math.hypot(yvLand(x+7,z,0)-yvLand(x-7,z,0),yvLand(x,z+7,0)-yvLand(x,z-7,0))/14;
    if(wet>.4&&lake<=-3&&YUF.e<14&&d<60&&q>.4)continue;const e=yuEdge(x,z);if(e<4.5)continue;
    const near=d<75,open=near?smooth(.34,.56,vnoise(x/85+5,z/85)):1;if(q>(near?.34+.62*open:.97))continue;
    if(sl>1.05){if(u<.22&&yuClear(x,z,6))put(x,z,y>1210?'pkpines':'pkpine',6.5);else if(u>.93&&yuClear(x,z,6))put(x,z,y>1230?'srock':'yurock',1.5+u*2);continue;}
    if(yuPeakAt(x,z)<1||!yuClear(x,z,5.2)||yvKeep(x,z))continue;if(yuWater(x,z)!==null)continue;
    if(y>1300){if(q<.34)put(x,z,u<.62?'pkfirs':u<.78?'pkpines':'srock',u<.62?9:u<.78?7:1.6+u*2);continue;}
    if(y>1150){const s=smooth(1150,1290,y);put(x,z,u<.12?'srock':u<.12+.62*s?'pkfirs':u<.80?'pkgold':u<.94?'pkfir':'pkpines',u<.12?1.4+u*9:u<.94?10.5:8);continue;}
    /* which of them, in drifts */const g=vnoise(x/190+2,z/190)*.52+vnoise(x/59+9,z/59)*.30+u*.18+.12*smooth(690,1010,y);
    if(lake>-75&&lake<-3&&y<712&&u<.42){put(x,z,'yublossom',5.6);continue;}
    if(d<34&&u<.10){put(x,z,'yurock',1.2+u*14);continue;}
    if(g<.47)put(x,z,u<.86?'pkfir':'yucamphor',u<.86?12.5:9);else if(y>880||g<.58)put(x,z,u<.80?'pkgold':'pkfir',12);else put(x,z,u<.5?'pkamber':u<.86?'pkred':'yumaple',u<.86?8.2:5.5);}
  for(const q of YVSET.get(ti+','+tj)||[])out.push(q);
  /* the bamboo, with dice of its own, so that every tree beyond it stands where it always did */
  if([[0,0],[500,0],[0,500],[500,500],[250,250]].some(q=>yvBam(x0+q[0],z0+q[1])>0))yield*yvBamItems(ti,tj,out);return out;}
const ypFieldMax=(x,z)=>{let m=1e9;for(const[a,b]of[[250,250],[20,20],[480,20],[20,480],[480,480]])m=Math.min(m,yvField(x+a,z+b).d);return m;};
/* trees set by hand: YVSET by square. yvTree(kind,x,z,size,rot) */
const YVSET=new Map(),yvTree=(kind,x,z,size,rot,v)=>yuTile(YVSET,x,z,{kind,x,y:groundH(x,z)-.12,z,rot:rot===undefined?hash2(x|0,z|0)*6.28:rot,v:v||0,tint:hash2(z|0,x|0)*.6-.3,size});
/* and where none may grow: circles [x, z, r], in the way of a view or a building */
const YVKEEP=[[62634,-44760,21],[66985,-42688,60],[67128,-42700,60],[67370,-43215,120],[66620,-42380,42],[63250,-41030,78],[67600,-41712,52],[64610,-43840,62],...[0,1,2,3,4,5].flatMap(i=>[0,.34,.67].map(t=>[lerp(YVDALE[i][0],YVDALE[i+1][0],t),lerp(YVDALE[i][1],YVDALE[i+1][1],t),13])),[64285,-43330,22]],yvKeep=(x,z)=>{for(const k of YVKEEP)if((x-k[0])**2+(z-k[1])**2<k[2]*k[2])return true;for(const k of['pkeast','pkhigh']){const s=DMHOUSE[k],dx=x-s.x,dz=z-s.z,v=dx*s.ox+dz*s.oz,u=dx*s.rx+dz*s.rz;if(v>0&&v<260&&Math.abs(u)<16+v*.55)return true;}return false;};
{const was=LANDS.yunhai.items,wg=LANDS.yunhai.grass;LANDS.yunhai.items=function*(ti,tj){const S=tj*TILE>=-36500,L0=S?yield*was(ti,tj):yield*yvItems(ti,tj),wild=!S&&ti*TILE<62700,L=wild?L0.filter(q=>anW(q.x,q.z)<.4):L0;yield;if(wild)yield*anItems(ti,tj,L,yuRaw,yuEdge,'pkgold','yurock');if(S&&tj*TILE<-35400&&[[0,0],[500,0],[0,500],[500,500],[250,250]].some(q=>yvBam(ti*TILE+q[0],tj*TILE+q[1])>0))yield*yvBamItems(ti,tj,L);yield;return L.filter(q=>YUFLAT_.test(q.kind)&&q.size<2.2||!yuInSight(q.x,q.z,.5+(q.kind==='pkfir'||q.kind==='pkgold'||q.kind==='pkfirs'?.17:q.kind==='yubamboo'||q.kind==='yubamfar'?.14:.30)*q.size));};
  LANDS.yunhai.grass=(x,y,z,r,col)=>{/* not on a wall of rock */const e=meshH(x+4,z),f_=meshH(x,z+4),e0=meshH(x-4,z),f0=meshH(x,z-4);if(e!==null&&e0!==null&&f_!==null&&f0!==null&&Math.hypot(e-e0,f_-f0)>8.4)return 0;if(z<-38490&&z>-38510&&Math.abs(x-YVHUT.x)<9){const u=x-YVHUT.x,v=z-YVHUT.z,c=Math.cos(YVHUT.yaw),q=Math.sin(YVHUT.yaw);if(Math.abs(u*c-v*q)<3.3&&Math.abs(u*q+v*c-.4)<3.2)return 0;}if(z>-36600)return wg(x,y,z,r,col);const v=r(),f=r();if(y>1240||yuWater(x,z)!==null||yuSiteAt(x,z,0)||yuPeakAt(x,z)<0)return 0;yuRaw(x,z);if(YUF.lake>-1.5)return 0;const n=vnoise(x/24,z/24);if(n<.30&&v>.3)return 0;
    const bm=yvBam(x,z);if(bm>.3&&n<.62)return 0;if(bm>.3)col.setRGB(.20,.34,.10);else if(n>.52&&y>690)col.setRGB(.50,.40,.13);else if(y>1000)col.setRGB(.46,.38,.17);else col.setRGB(.27,.38,.13);col.multiplyScalar(.72+v*.5);if(f<.04)col.setRGB(...[[.93,.88,.93],[.78,.52,.80],[.95,.80,.42]][Math.floor(f*75)%3]);return(.26+v*.34)*smooth(1240,1130,y);};}

/* up here the ground's drawn in squares and can stand a bit prouder than the sums say: your feet go by whichever's higher, or you wade about in the hill */
{const f=surfaceH;surfaceH=function(x,z,y){const h=f(x,z,y);if(z>-36000||x<56000||x>76000)return h;const m=meshH(x,z);return m!==null&&m>h&&m<h+4&&yuEdge(x,z)>1?m:h;};}
/* and snow falls on the heights, by itself, in the same way */
LSNOW.yunhai=(x,y,z)=>z>-37000?0:smooth(1085,1116,y);/* rain or snow, and hardly anywhere both: at the springs it's always snow */LSNOWB.yunhai=(x,y,z)=>z>-37000?0:smooth(1130,1290,y)*(.10+.34*smooth(-.3,.8,Math.sin(clockS()/113)));

/* ---- 2. the lake: turquoise over pale stone, blue where it's deep, with the mountains in it. What's reflected is a picture taken from the middle of it, a side at a time, and bent to fit where you stand ---- */
const YVC={rt:null,t:0,f:0,n:0,on:{value:0},cube:{value:null},C:{value:new THREE.Vector3(YVL_.x,YVL_.y+1.5,YVL_.z)}};
const YVWM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x8fa6a2,shininess:110,transparent:true,side:THREE.DoubleSide}),{key:'yvwater',beam:false,uniforms:{uSky:skyU.hor,uTop:skyU.top,uCb:YVC.cube,uCo:YVC.on,uCc:YVC.C},vert:'attribute vec3 aW;varying vec3 vW;',vertMain:'vW=aW;',frag:'uniform vec3 uSky,uTop,uCc;uniform samplerCube uCb;uniform float uCo;varying vec3 vW;vec3 yvE;',
  /* aW: how deep, how white, and 1 for the lake itself, 0 for a pool */
  color:`{vec2 w=vWP.xz;float px=length(fwidth(w)),nr=smoothstep(2.2,.25,px),D=max(0.,vW.x),t=uTime;vec3 V=normalize(cameraPosition-vWP);
    float a=vn(w*.35+vec2(t*.10,t*.05)),b=vn(w*1.3-vec2(t*.22,-t*.15)),c2=vn(w*3.7+vec2(-t*.4,t*.3));
    vec2 rp=(vec2(vn(w*.11+vec2(t*.05,0.)),vn(w*.11+vec2(9.,t*.05)))-.5)*.030+(vec2(vn(w*.9+vec2(t*.3,1.)),vn(w*.9+vec2(5.,-t*.3)))-.5)*.05*smoothstep(5.,.5,px)+(vec2(b,c2)-.5)*.035*nr;
    vec3 N=normalize(vec3(rp.x,1.,rp.y)),R=reflect(-V,N);R.y=abs(R.y)+.004;
    float bt=vn(w*.12+3.)*.6+vn(w*.5)*.4;vec3 c=mix(vec3(.50,.80,.70),vec3(.13,.62,.60),smoothstep(.1,1.5,D));c=mix(c,vec3(.035,.40,.47),smoothstep(1.2,4.4,D+(bt-.5)*1.6));c=mix(c,vec3(.016,.20,.36),smoothstep(3.6,8.6,D+(bt-.5)*2.4));
    /* what lies on the bottom, and light moving over it */c*=1.-.30*smoothstep(.50,.72,vn(w*.23+11.)*.6+vn(w*.9+2.)*.4)*smoothstep(6.5,1.,D);float ca=1.-abs(2.*vn(w*1.1+vec2(t*.35,-t*.2)+(a-.5)*2.)-1.);c+=vec3(.16,.20,.15)*pow(ca,7.)*nr*smoothstep(3.6,.4,D)*(1.-uNight);
    c*=mix(1.,.16,uNight)*(1.-uRain*.25);
    vec3 rf=mix(uSky,uTop,smoothstep(.02,.6,R.y));
    if(uCo>.01&&vW.z>.5){vec3 o=vWP-uCc;float B=dot(o,R),Cq=dot(o,o)-1700.*1700.;vec3 h=o+R*(-B+sqrt(max(0.,B*B-Cq)));rf=mix(rf,textureCube(uCb,h).rgb,uCo);}
    float fr=.05+.95*pow(1.-clamp(dot(V,N),0.,1.),3.1);fr=mix(fr,fr*.55,step(vW.z,.5));fr=clamp(fr,0.,.94);yvE=rf*fr*(1.-uNight*.25);c*=(1.-fr)*.82;
    float fo=vW.y*smoothstep(.62-vW.y*.45,.80-vW.y*.3,vn(w*.8+vec2(0.,-t*.9))*.55+vn(w*2.3+vec2(t*.5,-t*1.1))*.45);fo=max(fo,smoothstep(.16,.02,D)*.45*step(.5,b+.2));fo=clamp(fo,0.,1.);c=mix(c,vec3(.80,.84,.85)*(1.-uNight*.6),fo);yvE*=1.-fo;
    diffuseColor.rgb=c;diffuseColor.a=mix(.62,.985,smoothstep(.0,1.3,D));diffuseColor.a=max(diffuseColor.a,max(fr,fo));}`,
  emissive:'totalEmissiveRadiance+=yvE+diffuseColor.rgb*.16*(1.-uNight);specularStrength*=.28;normal=normalize((viewMatrix*vec4((vn(vWP.xz*1.3+uTime*.3)-.5)*.16,1.,(vn(vWP.xz*1.3+7.-uTime*.3)-.5)*.16,0.)).xyz);'});
function yvWaterGeo(pos,aw,idx){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(aw,3));g.setIndex(idx);g.computeVertexNormals();return g;}
/* one mesh of squares over a box, wherever the ground's under the level y (or nearly) */
function*yvSheet(x0,x1,z0,z1,S,y,deep,white,lake){const nx=Math.round((x1-x0)/S),nz=Math.round((z1-z0)/S),D=[],id=[],pos=[],aw=[],idx=[],cx=(x0+x1)/2,cz=(z0+z1)/2;for(let j=0;j<=nz;j++){if(j%6===5)yield;for(let i=0;i<=nx;i++)D.push(deep(x0+i*S,z0+j*S));}
  const W=nx+1;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let any=false;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=i+a,v=j+b;if(u>=0&&v>=0&&u<=nx&&v<=nz&&D[v*W+u]>0)any=true;}id.push(any?pos.length/3:-1);if(any){const x=x0+i*S,z=z0+j*S;pos.push(x-cx,y,z-cz);aw.push(D[j*W+i],white(x,z),lake?1:0);}}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=id[j*W+i],b=id[j*W+i+1],c=id[(j+1)*W+i],d=id[(j+1)*W+i+1];if(a<0||b<0||c<0||d<0)continue;idx.push(a,c,b,b,c,d);}
  const m=new THREE.Mesh(yvWaterGeo(pos,aw,idx),YVWM);m.position.set(cx,0,cz);m.renderOrder=1;return m;}
yuLater(function*(){const L=YVL_,F=YVF_;
  const lake=yield*yvSheet(L.x-600,L.x+600,L.z-640,L.z+600,20,L.y,(x,z)=>{if(z<F.z+.5)return z>F.z-19&&Math.abs(x-F.x)<F.hw+12?1:-1;yuRaw(x,z);return YUF.lake>0?Math.min(9,.08+.12*YUF.lake):YUF.lake*.12;},(x,z)=>Math.abs(x-F.x)<F.hw+16?.95*smooth(52,4,z-F.z):0,true);yuStat(lake,L.x,L.z,6500);
  yield;yuStat(yield*yvSheet(F.x-190,F.x+190,F.z-230,F.z,10,F.y,(x,z)=>F.y-yuRaw(x,z),(x,z)=>.5*smooth(-26,0,z-F.z),false),F.x,F.z-70,1800);
  /* the becks */
  for(const P of YVS_){yield;const c=P[P.length>>1],pos=[],aw=[],idx=[];P.forEach((p,i)=>{const sl=i?Math.max(0,(P[i-1].y-p.y)/12):0;for(let k=0;k<5;k++){const u=(k-2)/2;pos.push(p.x-p.tz*(p.hw+1.2)*u-c.x,p.y,p.z+p.tx*(p.hw+1.2)*u-c.z);aw.push(1.1*(1-u*u)+.02,smooth(.03,.16,sl)*.9,P===YVS_[1]?1:0);if(i&&k<4){const a=(i-1)*5+k,b=a+5;idx.push(a,b,a+1,b,b+1,a+1);}}});const m=new THREE.Mesh(yvWaterGeo(pos,aw,idx),YVWM);m.position.set(c.x,0,c.z);m.renderOrder=1;yuStat(m,c.x,c.z,2200);}
  /* the hot pools */
  for(const p of YVOOL){const pos=[p[0]*0,p[3],0],aw=[1.0,0,0],idx=[],n=36;for(const q of[.7,1.02])for(let k=0;k<n;k++){const a=k/n*6.2832,x=Math.cos(a),z=Math.sin(a),R=yvPoolR(p,p[0]+x,p[1]+z)*q+(q>1?.35:0);pos.push(x*R,p[3],z*R);aw.push(q<1?.95:.04,0,0);const o=q<1?0:1+n;if(q<1)idx.push(0,1+(k+1)%n,1+k);else idx.push(1+k,1+(k+1)%n,o+k,1+(k+1)%n,o+(k+1)%n,o+k);}
    const m=new THREE.Mesh(yvWaterGeo(pos,aw,idx),YVWM);m.position.set(p[0],0,p[1]);m.renderOrder=1;yuStat(m,p[0],p[1],1300);}});
/* the picture of what's round the lake. One of its sides every second and a half, while you're near enough to see it in the water; none of it on the lowest graphics */
YUTICKS.push(dt=>{const Q=YVC,x=bodyX(),z=bodyZ(),near=GFX.q>=1&&Math.hypot(x-YVL_.x,z-YVL_.z)<1500&&!P.inside;Q.on.value=clamp(Q.on.value+(near&&Q.n>=5?1:-1)*dt*.8,0,1);if(!near){if(Q.on.value===0)Q.n=0;return;}
  if(!Q.rt){Q.rt=new THREE.WebGLCubeRenderTarget(GFX.q>=2?512:320,{generateMipmaps:false});Q.cube.value=Q.rt.texture;Q.cams=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map((d,i)=>{const c=new THREE.PerspectiveCamera(90,1,4,60000);c.up.set(0,i===2||i===3?0:1,i===2?-1:i===3?1:0);c.up.multiplyScalar(-1);if(i===2)c.up.set(0,0,1);if(i===3)c.up.set(0,0,-1);c.position.copy(Q.C.value);c.lookAt(Q.C.value.x+d[0],Q.C.value.y+d[1],Q.C.value.z+d[2]);c.updateMatrixWorld(true);return c;});}
  if((Q.t-=dt)<=0){Q.want=true;Q.t=Q.n<5?.12:1.5;}});
beforeDraw.push(()=>{const Q=YVC;if(!Q.want||!Q.rt)return;Q.want=false;const f=[0,1,2,4,5][Q.f++%5];Q.n++;const a=renderer.shadowMap.autoUpdate,r=rainL.visible,s=SNOWF.visible,t=renderer.getRenderTarget(),hid=[];rainL.visible=SNOWF.visible=false;renderer.shadowMap.autoUpdate=false;
  for(const m of[YVWM,YUWM])if(m.visible){m.visible=false;hid.push(m);}const sp=sky.position.clone(),fn=FARN.value;sky.position.copy(Q.C.value);
  renderer.setRenderTarget(Q.rt,f);renderer.clear();renderer.render(scene,Q.cams[f]);renderer.setRenderTarget(t);sky.position.copy(sp);for(const m of hid)m.visible=true;renderer.shadowMap.autoUpdate=a;rainL.visible=r;SNOWF.visible=s;});

/* you're in: past the arch, or up there by any other way */
YUTICKS.push((dt,live)=>{if(!YVSEEN.on&&live&&bodyZ()<-36150&&yvW(bodyX(),bodyZ()-900)>.2)yvSeen();});
