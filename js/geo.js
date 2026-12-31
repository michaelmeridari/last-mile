/* ---------- shared tools for everything built by hand ----------
   GB     a little geometry builder: quads, boxes, tubes and blobs with a colour per corner,
          merged into one mesh so a whole street costs one draw call
   FX     values every hand-made material can see: time, night, and where the headlight points
   worldFX(mat,opts)  teaches a stock three.js material about world position and the headlight */
const FX={thaw:{value:0},time:{value:0},night:{value:0},rain:{value:0},hlP:{value:new THREE.Vector3()},hlD:{value:new THREE.Vector3(0,0,-1)},hlI:{value:0},hlL:{value:42}};
const GLSL_NOISE=`
float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float band(float x,float c,float w,float aa){return smoothstep(w+aa,max(w-aa,0.),abs(x-c))*min(1.,2.*w/max(aa,1e-4));}
`;
/* Varnholt in summer: how far the snow's gone at a place, 0 to 1. The town and the fields round it only; the mountains, the villages higher up and the ski slopes keep
   theirs. FX.thaw goes by the real date (js/seasons.js). THAWED: for things painted a corner at a time: what was painted snow is turf, and what was ice isn't there. o.thaw: true, 'gone' for no turf either, or a condition, for things that are indoors as well */
const GLSL_THAW='uniform float uThaw;float thawAt(vec2 w){return uThaw<.001?0.:uThaw*smoothstep(1450.,950.,min(distance(w,vec2(21300.,-25050.)),distance(w,vec2(20075.,-25410.))));}\n';
const THAWED='{float th=thawAt(vWP.xz);if(th>0.){vec3 v=vColor;float d=v.b-v.r;if(v.r>.55&&v.g>=v.r-.01&&v.b>=v.g&&d>(v.r>.9?.035:.05)&&d<.2){if(d>.142&&th>.4)discard;float q=vn(vWP.xz*1.7+vWP.y),e=vn(vWP.xz*9.+vWP.y*7.);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.25,.29,.13),vec3(.38,.37,.19),q)*(.78+.4*e),smoothstep(0.,.35,th*1.35-q*.35));}}}';
/* light thrown on the ground by the bike's headlamp, worked out per pixel so it follows hills and bends */
const GLSL_BEAM=`
float beam(vec3 w){vec3 d=w-uHlP;float f=dot(d.xz,uHlD.xz),s=dot(d.xz,vec2(-uHlD.z,uHlD.x));if(f<.5)return 0.;
 float wd=1.1+f*mix(.24,.17,step(80.,uHlL)),core=exp(-s*s/(wd*wd));float len=smoothstep(1.,7.,f)*exp(-f/uHlL);
 float up=smoothstep(9.,0.,abs(d.y+.6-f*uHlD.y));return core*len*up*uHlI;}
`;
/* opts: {vert, vertMain, frag, color, emissive, uniforms, beam(default true)} — GLSL snippets dropped into a Phong/Lambert shader */
/* how much lamplight falls on the riders and their bikes: worked out in js/wear.js */
const LITFILL={value:new THREE.Vector3()};
function worldFX(mat,o){
  o=o||{};const ph=o.photo?photoFX(mat,o):null;const key=(ph?'ph'+(o.photoL?'l':'')+(o.photo.length<12?o.photo:o.photo.length):'')+(o.key||'')+(o.frag||'').length+'_'+(o.color||'').length+'_'+(o.emissive||'').length+'_'+(o.vertMain||'').length+(o.last?'z'+o.last.length:'');
  mat.customProgramCacheKey=()=>'fx'+key+(o.defs||'');
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uThaw:FX.thaw,uTime:FX.time,uNight:FX.night,uRain:FX.rain,uHlP:FX.hlP,uHlD:FX.hlD,uHlI:FX.hlI,uHlL:FX.hlL},ph?ph.u:{},o.uniforms||{});
    const decl=(o.defs||'')+'\nvarying vec3 vWP,vWR;uniform float uTime,uNight,uRain,uHlI,uHlL;uniform vec3 uHlP,uHlD;\n';
    sh.vertexShader=decl+(ph?ph.vert:'')+(o.vert||'')+'\n'+sh.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(ph?ph.vertMain:'')+(o.vertMain||''))
      .replace('#include <project_vertex>',`#include <project_vertex>
      { vec4 wp_=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wp_=instanceMatrix*wp_;
      #endif
        vWP=(modelMatrix*wp_).xyz;vWR=vWP-cameraPosition; }\n`+(ph?ph.vertEnd:'')+(o.vertEnd||''));
    sh.fragmentShader=decl+GLSL_NOISE+GLSL_THAW+GLSL_BEAM+(ph?ph.frag:'')+(o.frag||'')+'\n'+sh.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(o.color||'')+(ph?ph.color:'')+(o.thaw==='gone'?THAWED.replace('d>.142&&th>.4','th>.4'):o.thaw?(typeof o.thaw==='string'?'if('+o.thaw+')':'')+THAWED:''))
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n'+(o.noFlip?'normal=normalize(vNormal);\n':''))
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(ph?ph.emissive:'')+(o.emissive||'')+(o.beam===false?'':'\n{float gy=abs(normalize(cross(dFdx(vWR),dFdy(vWR))+vec3(1e-9)).y);vec3 bl=diffuseColor.rgb*vec3(1.,.93,.8)*beam(vWP)*mix(.16,1.5,smoothstep(.25,.8,gy));totalEmissiveRadiance+=bl/(1.+max(0.,max(bl.r,max(bl.g,bl.b))-.55)*1.25);}\n'));
    if(o.last)sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>\n'+o.last);
    if(ph)sh.fragmentShader=phLean(sh.fragmentShader);
  };
  return mat;
}

const _gc=new THREE.Color();
class GB{
  constructor(facade){this.p=[];this.n=[];this.c=[];this.i=[];this.f=facade?[]:null;this.g=facade?[]:null;this.ce=null;this.xs=facade?[]:null;this.k=0;this.m=null;}
  /* m: optional {x,y,z,co,si} placing local coordinates into the world, turned about y */
  at(x,y,z,rot){this.m={x,y,z,co:Math.cos(rot||0),si:Math.sin(rot||0)};return this;}
  v(x,y,z,nx,ny,nz,c,fa,fb){
    const m=this.m;if(m){const X=x*m.co+z*m.si+m.x,Z=-x*m.si+z*m.co+m.z;x=X;z=Z;y+=m.y;const A=nx*m.co+nz*m.si,B=-nx*m.si+nz*m.co;nx=A;nz=B;}
    this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(c.r,c.g,c.b);
    if(this.f){fa=fa||this.fd||GB.Z4;fb=fb||GB.Z2;this.f.push(fa[0],fa[1],fa[2],fa[3]);this.g.push(fb[0],fb[1]);if(this.ce)this.xs.push(this.ce[0],this.ce[1]);}
    return this.k++;}
  /* which way the grain of wood would run on a face: along its longer side (dx,dy,dz). Kept in how long the normal is, which nothing else looks at (photo.js) */
  way(dx,dy,dz,ny){const m=this.m;if(m){const X=dx*m.co+dz*m.si;dz=-dx*m.si+dz*m.co;dx=X;}if(Math.abs(ny)>.72){let a=Math.atan2(dx,dz);if(a<0)a+=Math.PI;return .94+.04*Math.min(1,a/Math.PI);}return Math.abs(dy)>Math.hypot(dx,dz)?.90:.92;}
  /* four corners anticlockwise seen from outside; fa per corner optional */
  quad(a,b,c,d,col,fa,fb){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;{const U=ux*ux+uy*uy+uz*uz,V=vx*vx+vy*vy+vz*vz,w=U>=V?this.way(ux,uy,uz,ny):this.way(vx,vy,vz,ny);nx*=w;ny*=w;nz*=w;}
    const C=col.isColor?col:_gc.set(col),k=this.k;
    [a,b,c,d].forEach((q,i)=>this.v(q[0],q[1],q[2],nx,ny,nz,C,fa&&fa[i],fb));
    this.i.push(k,k+1,k+2,k,k+2,k+3);}
  tri(a,b,c,col,fa,fb){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;const C=col.isColor?col:_gc.set(col),k=this.k;
    [a,b,c].forEach((q,i)=>this.v(q[0],q[1],q[2],nx/l,ny/l,nz/l,C,fa&&fa[i],fb));this.i.push(k,k+1,k+2);}
  /* a box from (x0,y0,z0) to (x1,y1,z1); skip bottom unless asked */
  box(x0,y0,z0,x1,y1,z1,col,bottom){
    this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col);
    this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col);this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col);
    this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],col);if(bottom)this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col);}
  cbox(x,y,z,w,h,d,col,bottom){this.box(x-w/2,y-h/2,z-d/2,x+w/2,y+h/2,z+d/2,col,bottom);}
  /* tapering tube between two points */
  tube(a,b,r0,r1,seg,col,cap){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1,d=[dx/l,dy/l,dz/l];
    const h=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let u=[h[1]*d[2]-h[2]*d[1],h[2]*d[0]-h[0]*d[2],h[0]*d[1]-h[1]*d[0]];const ul=Math.hypot(...u);u=u.map(q=>q/ul);
    const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],C=(col.isColor?col:new THREE.Color(col)),k=this.k;
    for(let i=0;i<=seg;i++){const t=i/seg*Math.PI*2,c=Math.cos(t),s=Math.sin(t),nx=u[0]*c+w[0]*s,ny=u[1]*c+w[1]*s,nz=u[2]*c+w[2]*s,W=this.way(dx,dy,dz,ny);
      this.v(a[0]+nx*r0,a[1]+ny*r0,a[2]+nz*r0,nx*W,ny*W,nz*W,C);this.v(b[0]+nx*r1,b[1]+ny*r1,b[2]+nz*r1,nx*W,ny*W,nz*W,C);
      if(i){const q=k+i*2;this.i.push(q-2,q,q-1,q-1,q,q+1);}}
    if(cap){const e=this.k;this.v(b[0],b[1],b[2],d[0],d[1],d[2],C);for(let i=0;i<=seg;i++){const t=i/seg*Math.PI*2,c=Math.cos(t),s=Math.sin(t);this.v(b[0]+(u[0]*c+w[0]*s)*r1,b[1]+(u[1]*c+w[1]*s)*r1,b[2]+(u[2]*c+w[2]*s)*r1,d[0],d[1],d[2],C);if(i)this.i.push(e,e+i,e+i+1);}}}
  /* a rounded thing built up in rings, from the bottom up the outside (and down the inside, for a bowl or a bath): each ring is [y,x0,x1,z0,z1,corner radius].
     The same ring twice makes a hard edge there. q: points to a corner. cap: how far the middle of the last ring stands above it, null to leave it open */
  shell(R,col,cap,q){q=q||3;const C=col.isColor?col:new THREE.Color(col),n=q*4,P=R.map(([y,x0,x1,z0,z1,r])=>{const o=[];r=Math.max(.0005,Math.min(r,(x1-x0)/2,(z1-z0)/2));for(let i=0;i<n;i++){const k=Math.floor(i/q),a=(k+(q>1?(i%q)/(q-1):.5))*Math.PI/2,X=k===0||k===3?x1-r:x0+r,Z=k<2?z1-r:z0+r,c=Math.cos(a),s=Math.sin(a);o.push([X+c*r,y,Z+s*r,c,s]);}return o;});
    const k0=this.k,m=R.length;
    for(let j=0;j<m;j++){const A=P[j&&!R[j].every((v,i)=>v===R[j-1][i])?j-1:j],B=P[j<m-1&&!R[j].every((v,i)=>v===R[j+1][i])?j+1:j];for(let i=0;i<=n;i++){const e=i%n,p=P[j][e],dy=B[e][1]-A[e][1],d=(B[e][0]-A[e][0])*p[3]+(B[e][2]-A[e][2])*p[4],l=Math.hypot(dy,d)||1;this.v(p[0],p[1],p[2],dy/l*p[3],-d/l,dy/l*p[4],C);
      if(j&&i){const t=k0+j*(n+1)+i,b=t-n-1;this.i.push(b,b-1,t-1,b,t-1,t);}}}
    if(cap!==null&&cap!==undefined){const g=R[m-1],e=this.k,o=k0+(m-1)*(n+1);this.v((g[1]+g[2])/2,g[0]+cap,(g[3]+g[4])/2,0,1,0,C);for(let i=1;i<=n;i++)this.i.push(e,o+i,o+i-1);}
    return this;}
  /* a box with its edges taken off, for cushions and mattresses: r how round, puff how far it's plumped up in the middle, rc its corners seen from above */
  soft(x0,y0,z0,x1,y1,z1,col,r,puff,rc,q){r=r||.04;rc=rc||r*1.4;const g=(y,k)=>[y,x0+k,x1-k,z0+k,z1-k,Math.max(.004,rc-k*.5)],u=Math.min(r*.6,(y1-y0)*.3);return this.shell([g(y0,u),g(y0+u,0),g(y1-r,0),g(y1-r*.3,r*.3),g(y1,r)],col,puff||0,q);}
  /* a filled cushion standing on edge, w wide, h high, t thick, its corners drawn out; rx tips it back (-1.57 lays it flat), ry turns it */
  pillow(x,y,z,w,h,t,rx,ry,col){const C=col.isColor?col:new THREE.Color(col),n=6,cx=Math.cos(rx||0),sx=Math.sin(rx||0),cy=Math.cos(ry||0),sy=Math.sin(ry||0),at=(u,v,s)=>[u*w/2*(1-.09*(1-v*v)),v*h/2*(1-.09*(1-u*u)),s*t/2*Math.pow(Math.max(0,(1-u*u)*(1-v*v)),.42)],
      rot=(a,b,c)=>{const Y=b*cx-c*sx,Z=b*sx+c*cx;return[a*cy+Z*sy,Y,-a*sy+Z*cy];};
    for(const s of[1,-1]){const k=this.k;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const U=i/n*2-1,V=j/n*2-1,u=Math.sin(U*1.5708),v=Math.sin(V*1.5708),e=.04,p=at(u,v,s),a=at(clamp(u-e,-1,1),v,s),b=at(clamp(u+e,-1,1),v,s),c=at(u,clamp(v-e,-1,1),s),d=at(u,clamp(v+e,-1,1),s);let N=[-(b[2]-a[2])/(b[0]-a[0]||1),-(d[2]-c[2])/(d[1]-c[1]||1),1];if(s<0)N=[-N[0],-N[1],-1];const l=Math.hypot(...N),q=rot(...p),m=rot(N[0]/l,N[1]/l,N[2]/l);
        this.v(x+q[0],y+q[1],z+q[2],m[0],m[1],m[2],C);if(i&&j){const o=k+j*(n+1)+i,A=o-n-2,B=o-n-1,D=o-1;s>0?this.i.push(A,B,o,A,o,D):this.i.push(A,o,B,A,D,o);}}}
    return this;}
  /* merge a three geometry in, with a colour (or colour function of position) */
  geo(g,col,mx){g=g.index?g.toNonIndexed():g;if(mx)g=g.clone().applyMatrix4(mx);const P=g.attributes.position,N=g.attributes.normal,C=new THREE.Color();const k=this.k;
    for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(typeof col==='function')col(C,x,y,z,i);else C.set(col);this.v(x,y,z,N.getX(i),N.getY(i),N.getZ(i),C);this.i.push(k+i);}}
  /* somewhere to sit (sit.js): x,z and the way you face (yaw 0 is -z), and how high the seat is, all in the piece's own space. open: you can get at it from behind too */
  seat(x,z,yaw,h,open){const m=this.m;(this.seats=this.seats||[]).push(m?[x*m.co+z*m.si+m.x,(h||.475)+m.y,-x*m.si+z*m.co+m.z,(yaw||0)+Math.atan2(m.si,m.co),open,h]:[x,h||.475,z,yaw||0,open,h]);return this;}
  build(){const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));
    A('position',this.p,3);A('normal',this.n,3);A('color',this.c,3);if(this.f){A('fA',this.f,4);A('fB',this.g,2);if(this.ce)A('fC',this.xs,2);}
    g.setIndex(this.k>65535?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));if(this.seats)g.seats=this.seats.filter(s=>!(this.people||[]).some(p=>p.pose>=10&&Math.hypot(p.x-s[0],p.z-s[2])<.5));
    if(this.mirs)g.mirs=this.mirs;   /* mirrors: mirrors.js */
    if(this.laps)g.laps=this.laps;   /* tables a laptop can stand on: ltdesk.js */
    /* from here on the builder shares the finished lists, so anything that remembers it doesn't keep the long ones too */
    const T=g.attributes;this.p=T.position.array;this.n=T.normal.array;this.c=T.color.array;this.i=g.index.array;if(this.f){this.f=T.fA.array;this.g=T.fB.array;if(T.fC)this.xs=T.fC.array;}
    return g;}
}
GB.Z4=[0,0,0,0];GB.Z2=[1,1];
