/* ---------- traffic, all made here ----------
   A body is a set of cross-sections joined nose to tail, with glass, pillars, arches, lamps and
   plates added on. Every type is built once; each vehicle gets its own paint. Nose along -z. */
const carMats=new Map();
function paintMat(c){let m=carMats.get(c);if(!m){m=worldFX(new THREE.MeshPhongMaterial({color:c,vertexColors:true,specular:0x3a3a3a,shininess:45}),{key:'paint',vert:'varying vec3 vN2;',vertMain:'vN2=normal;',frag:SHINE_GL+'varying vec3 vN2;uniform vec3 uSky;',uniforms:{...SHINE.u,uSky:skyU.hor},
  /* dark parts (glass, rubber) keep their own colour; paint takes a little sky on its upper faces */
  color:'{float pt=smoothstep(.55,.8,max(vColor.r,max(vColor.g,vColor.b)));vec3 V=normalize(cameraPosition-vWP);if(pt<.5)diffuseColor.rgb=vColor;float gl=step(vColor.r+.02,vColor.b)*(1.-pt);diffuseColor.rgb=mix(diffuseColor.rgb,uSky*.75,gl*.14*smoothstep(-.2,.9,vN2.y)*(1.-uNight*.8));}',
  /* the sky and the hills in the paint, more in the glass, most in the chrome, and none in the tyres */
  emissive:'{float mx=max(vColor.r,max(vColor.g,vColor.b)),pt=smoothstep(.55,.8,mx),gl=step(vColor.r+.02,vColor.b)*step(mx,.3),cr=step(.4,mx)*(1.-pt);vec3 sV=normalize(vViewPosition);float fr=shF(sV,normal);totalEmissiveRadiance+=shEnv(shR(sV,normal),1.)*(pt*(.045+.50*fr)+gl*(.075+.80*fr)+cr*(.34+.4*fr));}'});carMats.set(c,m);}return m;}
const WHITE=new THREE.Color(1,1,1),GLASS=new THREE.Color(.07,.085,.11),BLACK=new THREE.Color(.055,.055,.06),TRIM=new THREE.Color(.13,.13,.14),CHROME=new THREE.Color(.5,.51,.52);
/* ---- number plates ----
   Yellow for Aldmoor, white with a maroon band down the left for Norvale, and nothing written on either. Two instanced meshes do
   every plate in sight. plateOn(object, body geometry, v): v.nv true for a Norvale one, v.on false while it's off the road */
const PLATES=[],plateSpot=(z,y,back)=>new THREE.Matrix4().makeRotationY(back?0:Math.PI).setPosition(0,y,z+(back?.034:-.034));
const plateOn=(o,geo,v)=>{const pl=geo.pl;if(pl&&pl.length)PLATES.push({o,pl,v:v||{}});};
const plateGeo=nv=>{const p=new GB(),w=nv?0xf6f6f2:0xf2c230;p.cbox(0,0,0,.52,.115,.012,w,true);if(nv)p.box(-.26,-.0575,.006,-.17,.0575,.0075,0x8a2a3a);p.box(-.25,-.0505,.006,.25,-.0475,.0074,0x4a4438);p.box(-.25,.0475,.006,.25,.0505,.0074,0x4a4438);return p.build();};
/* a country to come (js/lands.js) can have plates of its own: plate:[the plate's colour, a band down the left or null]. v.nv is then 2 or more */
const plateOf=([c,band])=>{const p=new GB();p.cbox(0,0,0,.52,.115,.012,c,true);if(band!=null)p.box(-.26,-.0575,.006,-.17,.0575,.0075,band);p.box(-.25,-.0505,.006,.25,-.0475,.0074,0x4a4438);p.box(-.25,.0475,.006,.25,.0505,.0074,0x4a4438);return p.build();};
const PLATEM=[false,true,...LANDX].map(nv=>{const m=new THREE.InstancedMesh(nv.k?plateOf(nv.plate||[0xf6f6f2]):plateGeo(nv),worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x1a1a1a}),{key:'plate',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*(.18-.04*uNight);'}),150);m.frustumCulled=false;m.count=0;scene.add(m);return m;});
/* who's about: mostly locals, and a few visitors from over the border */
const plateHome=(x,z)=>LANDX.length&&landX(x,z)?Math.random()<.9&&2+LANDX.indexOf(landX(x,z)):landOpen()&&(inNorvale(x,z)?Math.random()<.88:Math.random()<(Math.hypot(x-23500,z+20000)<3500?.22:.06));
const _plM=new THREE.Matrix4(),_plC=new THREE.Vector3();
function platesTick(){const c=camera.getWorldPosition(_plC),n=PLATEM.map(()=>0);
  for(const{o,pl,v}of PLATES){if(v.on===false||!o.visible)continue;if(!o.parent||o.parent===scene){if(Math.abs(o.position.x-c.x)>190||Math.abs(o.position.z-c.z)>190)continue;}
    o.updateWorldMatrix(true,false);const e=o.matrixWorld.elements;if(Math.abs(e[12]-c.x)>190||Math.abs(e[14]-c.z)>190)continue;const k=+v.nv||0;
    for(const q of pl)if(n[k]<150)PLATEM[k].setMatrixAt(n[k]++,_plM.multiplyMatrices(o.matrixWorld,q));}
  PLATEM.forEach((m,k)=>{m.count=n[k];m.visible=n[k]>0;m.instanceMatrix.needsUpdate=true;});}
class Car extends GB{
  /* rows: [z, half width, bottom, top, shoulder width share at the top] nose to tail */
  hull(rows,col,crown){const N=11;const ring=(q)=>{const[z,w,y0,y1,s]=q,h=y1-y0,cr=crown===undefined?.03:crown;
      return[[-w*.86,y0,z],[-w*.98,y0+h*.12,z],[-w,y0+h*.42,z],[-w*.985,y0+h*.74,z],[-w*(s||.9),y1-h*.03,z],[0,y1+cr,z],[w*(s||.9),y1-h*.03,z],[w*.985,y0+h*.74,z],[w,y0+h*.42,z],[w*.98,y0+h*.12,z],[w*.86,y0,z]];};
    const R=rows.map(ring);
    /* smooth normals along the length, creased round the section */
    for(let i=1;i<R.length;i++)for(let k=0;k<N-1;k++){const a=R[i-1][k],b=R[i][k],c=R[i][k+1],d=R[i-1][k+1];this.quad(a,b,c,d,k===0||k===N-2?TRIM:col);}
    const cap=(r,f)=>{const m=[0,(r[0][1]+r[5][1])/2,r[0][2]];for(let k=0;k<N;k++){const a=r[k],b=r[(k+1)%N];f?this.tri(m,b,a,col):this.tri(m,a,b,col);}};cap(R[0],false);cap(R[R.length-1],true);}
  /* greenhouse: base rectangle at y0, roof rectangle at y1; glass all round with painted pillars and roof */
  cabin(z0,z1,r0,r1,w0,w1,y0,y1,col,o){o=o||{};const G=GLASS,q=(a,b,c,d,c0)=>this.quad(a,b,c,d,c0);
    const A=[-w0,y0,z0],B=[w0,y0,z0],C=[w0,y0,z1],D=[-w0,y0,z1],a=[-w1,y1,r0],b=[w1,y1,r0],c=[w1,y1,r1],d=[-w1,y1,r1];
    q(B,A,a,b,G);q(D,C,c,d,o.vanBack?col:G);q(A,D,d,a,G);q(C,B,b,c,G);
    /* roof, slightly crowned */
    const m0=[0,y1+.035,r0+.06],m1=[0,y1+.035,r1-.06];this.quad(d,m1,m0,a,col);this.quad(m1,c,b,m0,col);this.tri(a,m0,b,col);this.tri(c,m1,d,col);
    const P=(p,q_,t)=>this.tube(p,q_,t||.035,t||.035,4,col);for(const s of[-1,1]){P([s*w0,y0,z0],[s*w1,y1,r0]);P([s*w0,y0,z1],[s*w1,y1,r1],.05);P([s*w1,y1,r0],[s*w1,y1,r1],.03);
      for(const t of o.pillars||[.5]){const zb=lerp(z0,z1,t),zt=lerp(r0,r1,t);P([s*w0*1.003,y0,zb],[s*w1*1.003,y1,zt],.03);}
      if(o.solidRear){const t=o.solidRear,zb=lerp(z0,z1,t),zt=lerp(r0,r1,t);const X=[s*(w0+.006),y0,zb],Y=[s*(w0+.006),y0,z1],Z=[s*(w1+.006),y1,r1],W=[s*(w1+.006),y1,zt];s<0?q(X,Y,Z,W,col):q(Y,X,W,Z,col);}}
  }
  arch(x,y,z,r,s){const k=this.k,n=14;this.v(x,y,z,s,0,0,BLACK);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;this.v(x,Math.max(y*.62,y+Math.sin(a)*r),z+Math.cos(a)*r,s,0,0,BLACK);if(i)s>0?this.i.push(k,k+i+1,k+i):this.i.push(k,k+i,k+i+1);}}
  arches(w,zs,r,R){for(const z of zs)for(const s of[-1,1])this.arch(s*(w+.018),r,z,R||r+.075,s);}
  mirrors(w,y,z,col){for(const s of[-1,1]){this.cbox(s*(w+.1),y,z,.18,.13,.1,col);}}
  /* only the dark surround is part of the body: the plates themselves are stamped on every frame, see PLATES */
  plate(z,y,back){(this.pl=this.pl||[]).push(plateSpot(z,y,back));this.cbox(0,y,z+(back?.012:-.012),.57,.16,.03,BLACK,true);}
  build(){const g=super.build();g.pl=this.pl||[];return g;}
}
/* lamps are separate so they can shine: head (white) and tail (red) */
/* the first of each has an amber one tucked in under it: see carLamp */
const AMBER=new THREE.Color(.66,.39,.10);
function lampSet(front,back){const mk=l=>{const p=new GB();l.forEach(([x,y,z,w,h,d],i)=>{for(const s of[-1,1]){p.cbox(s*x,y,z,w,h,d||.05,WHITE,true);if(!i&&w>.02)p.cbox(s*x,y-h/2-.035,z,w*.9,.06,(d||.05)*.94,AMBER,true);}});return p.build();};return{hg:mk(front),tg:mk(back)};}
/* lamps on the move: one mesh at each end, as ever, that gets one of a few materials. Anything amber in it flashes on the side it's turning to
   (g: 1 left, -1 right) and tail lamps come up when it brakes */
const _lampM={};
function carLamp(tail,br,g){const k=(tail?'t':'h')+br+g;let m=_lampM[k];if(m)return m;m=_lampM[k]=new THREE.MeshBasicMaterial({color:tail?0xff3030:0xfff6dc});m.lampK=tail?2:1;const U={uT:FX.time,uG:{value:g},uB:{value:tail?(br?1.12:.62):1},uW:{value:br?.16:0}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec3 color;varying vec2 vLk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLk=vec2(color.g>.28*color.r&&color.b<.35*color.r?1.:0.,position.x);');
    s.fragmentShader='uniform float uT,uG,uB,uW;varying vec2 vLk;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(vLk.x>.5)diffuseColor.rgb=uG*vLk.y<0.&&fract(uT*1.45)<.55?vec3(1.,.58,.08):vec3(.36,.18,.045);else diffuseColor.rgb=diffuseColor.rgb*uB+uW;');};m.customProgramCacheKey=()=>'carlamp';return m;}
/* a mate's copy has only its speed and its steering to go by, and that is enough. v.ac: how hard it's slowing or gathering speed */
function lampsOf(v,dt){const s=v.speed||0;
  if(v.net){v.nt=(v.nt||0)+dt;if(v.nw!==v.net){if(v.nt>.02)v.ac=(s-(v.ps??s))/Math.max(.05,v.nt);v.nw=v.net;v.nt=0;v.ps=s;}v.sig=v.net.sg!==undefined?v.net.sg:Math.abs(v.st||0)>(v.sig?.05:.13)&&s>.5?Math.sign(v.st):0;}
  else{v.ac=lerp(v.ac||0,(s-(v.ps??s))/Math.max(.005,dt),Math.min(1,dt*7));v.ps=s;}
  v.brk=s<.25||v.ac<(v.brk?-.25:-1)?1:0;const k=v.brk*3+(v.sig||0)+1;if(v.lA!==v.axles){v.lA=v.axles;v.lk=-1;v.lm=[];v.mesh.traverse(o=>{const m=o.material,q=m&&(m.lampK||(m===headM?1:m===tailM?2:0));if(q)v.lm.push([o,q]);});}
  if(v.lk!==k){v.lk=k;for(const[o,q]of v.lm)o.material=carLamp(q===2,q===2?v.brk:0,v.sig||0);}}
function wheelGeo(r,w,dual){const p=new GB(),sd=22;for(const s of dual?[-1]:[-1]){
    p.tube([-w/2,0,0],[w/2,0,0],r,r,sd,BLACK);}
  for(const s of[-1,1]){const x=s*w/2;const D=(rad,dx,col)=>{const k=p.k;p.v(x+s*dx,0,0,s,0,0,col);for(let i=0;i<=sd;i++){const a=i/sd*6.2832;p.v(x+s*dx,Math.sin(a)*rad,Math.cos(a)*rad,s,0,0,col);if(i)s>0?p.i.push(k,k+i+1,k+i):p.i.push(k,k+i,k+i+1);}};
    D(r,0,BLACK);D(r*.66,.004,new THREE.Color(.33,.335,.35));for(let q=0;q<5;q++){const a=q*1.2566,c=Math.cos(a),n=Math.sin(a),h=r*.075;const P=(u,v)=>[x+s*.012,c*u-n*v,n*u+c*v];const f=[P(r*.08,-h),P(r*.62,-h*.8),P(r*.62,h*.8),P(r*.08,h)];s>0?p.quad(f[0],f[1],f[2],f[3],new THREE.Color(.66,.67,.69)):p.quad(f[3],f[2],f[1],f[0],new THREE.Color(.66,.67,.69));}
    D(r*.16,.02,new THREE.Color(.5,.5,.52));}
  return p.build();}
const PAINTS=[0xb9bcc0,0xdcdcd8,0x2a2c30,0x4a4e54,0x7c1f22,0x1f3a5f,0x35597a,0x8a8f94,0xc7c2b2,0x23423a,0x9a3a22,0x5a2438,0xd9b13a,0x3d6e8c,0x101114,0xe9e9e6];
const VANP=[0xe9e9e6,0xe9e9e6,0xdcdcd8,0x2d4b6e,0x8a8f94,0xb03a2a,0x2a2c30];
/* each type: len, wid, wheel radius, axle positions, build(p) */
const CAR_TYPES={
  hatch:{len:4.05,wid:1.76,r:.31,ax:[-1.28,1.26],w:3,b(p){const w=.88;p.hull([[-2.02,w*.72,.32,.62,.8],[-1.96,w*.88,.24,.72,.82],[-1.7,w*.97,.2,.80,.84],[-1.0,w,.2,.93,.88],[-.6,w,.2,.97,.9],[1.2,w,.2,1.0,.9],[1.75,w*.97,.22,.99,.88],[1.98,w*.9,.27,.93,.86],[2.03,w*.8,.32,.8,.84]],WHITE);
      p.cabin(-.86,1.86,-.1,1.42,w*.84,w*.66,.94,1.46,WHITE,{pillars:[.36,.74],solidRear:.86});p.arches(w,this.ax,this.r);p.mirrors(w,1.0,-.56,WHITE);p.cbox(0,.5,-2.03,.95,.12,.03,TRIM);p.cbox(0,.34,2.03,1.3,.16,.04,TRIM);p.plate(-2.03,.42);p.plate(2.03,.6,true);},
    L:()=>lampSet([[.53,.60,-1.985,.26,.11,.1]],[[.60,.72,2.0,.18,.18,.08]])},
  saloon:{len:4.65,wid:1.82,r:.325,ax:[-1.42,1.38],w:3,b(p){const w=.91;p.hull([[-2.32,w*.72,.33,.60,.8],[-2.26,w*.88,.24,.70,.82],[-1.95,w*.97,.19,.78,.84],[-1.1,w,.19,.91,.88],[-.75,w,.19,.94,.9],[1.2,w,.19,.98,.9],[1.7,w*.99,.2,.98,.88],[2.2,w*.94,.25,.95,.86],[2.32,w*.84,.32,.84,.82]],WHITE);
      p.cabin(-.98,1.62,-.18,.92,w*.84,w*.62,.92,1.42,WHITE,{pillars:[.42,.82]});p.arches(w,this.ax,this.r);p.mirrors(w,.99,-.68,WHITE);p.cbox(0,.52,-2.325,.9,.14,.03,CHROME);p.cbox(0,.5,-2.335,.84,.1,.03,BLACK);p.plate(-2.32,.38);p.plate(2.32,.64,true);},
    L:()=>lampSet([[.57,.60,-2.285,.28,.09,.1]],[[.60,.76,2.30,.28,.11,.08]])},
  estate:{len:4.7,wid:1.84,r:.33,ax:[-1.42,1.4],w:2,b(p){const w=.92;p.hull([[-2.34,w*.72,.33,.62,.8],[-2.28,w*.88,.24,.72,.82],[-1.95,w*.97,.2,.80,.84],[-1.1,w,.2,.93,.88],[-.75,w,.2,.96,.9],[1.7,w,.2,1.0,.9],[2.2,w*.96,.24,1.0,.88],[2.35,w*.88,.3,.92,.86]],WHITE);
      p.cabin(-.98,2.24,-.16,1.86,w*.84,w*.67,.94,1.48,WHITE,{pillars:[.32,.62,.9]});p.arches(w,this.ax,this.r);p.mirrors(w,1.0,-.68,WHITE);for(const s of[-1,1])p.tube([s*.55,1.55,.0],[s*.55,1.55,1.75],.02,.02,4,CHROME);p.cbox(0,.52,-2.345,.95,.14,.03,BLACK);p.plate(-2.34,.38);p.plate(2.35,.62,true);},
    L:()=>lampSet([[.57,.61,-2.305,.28,.10,.1]],[[.71,.78,2.32,.14,.24,.09]])},
  suv:{len:4.6,wid:1.92,r:.37,ax:[-1.4,1.38],w:3,b(p){const w=.96;p.hull([[-2.28,w*.78,.42,.82,.84],[-2.22,w*.92,.32,.95,.86],[-1.9,w*.98,.27,1.02,.88],[-1.1,w,.27,1.1,.9],[1.7,w,.27,1.14,.91],[2.15,w*.97,.3,1.13,.9],[2.29,w*.9,.38,1.05,.88]],WHITE);
      p.cabin(-1.06,2.14,-.36,1.8,w*.86,w*.72,1.08,1.72,WHITE,{pillars:[.34,.68]});p.arches(w,this.ax,this.r,.47);p.mirrors(w,1.2,-.78,BLACK);p.cbox(0,.74,-2.3,1.0,.24,.03,BLACK);for(const s of[-1,1]){p.cbox(s*(w+.005),.36,0,.03,.14,2.0,TRIM);p.tube([s*.62,1.8,-.2],[s*.62,1.8,1.65],.022,.022,4,CHROME);}p.cbox(0,.4,2.31,1.5,.2,.05,TRIM);p.plate(-2.3,.5);p.plate(2.3,.78,true);},
    L:()=>lampSet([[.65,.82,-2.25,.26,.13,.1]],[[.76,.90,2.26,.15,.26,.1]])},
  sports:{len:4.3,wid:1.88,r:.33,ax:[-1.32,1.3],w:1,b(p){const w=.94;p.hull([[-2.14,w*.6,.24,.44,.8],[-2.05,w*.86,.17,.55,.8],[-1.7,w*.98,.14,.68,.8],[-1.1,w,.14,.78,.84],[-.5,w*.98,.14,.80,.88],[.7,w,.14,.84,.9],[1.4,w*1.01,.16,.90,.86],[2.0,w*.95,.22,.88,.84],[2.14,w*.84,.3,.74,.82]],WHITE);
      p.cabin(-.72,1.56,.1,.62,w*.8,w*.56,.79,1.2,WHITE,{pillars:[.52]});p.arches(w,this.ax,this.r,.37);p.mirrors(w,.88,-.42,WHITE);p.cbox(0,.31,-2.135,1.0,.10,.04,BLACK);p.cbox(0,1.02,1.98,1.56,.04,.28,WHITE);for(const s of[-1,1])p.cbox(s*.62,.94,1.98,.05,.16,.18,BLACK);p.plate(-2.14,.34);p.plate(2.14,.48,true);},
    L:()=>lampSet([[.60,.53,-2.0,.26,.07,.16]],[[.56,.72,2.13,.5,.07,.05]])},
  cab:{len:4.6,wid:1.8,r:.33,ax:[-1.42,1.38],w:1,paint:[0x101114,0x101114,0x1c1d22],b(p){const w=.9;p.hull([[-2.28,w*.76,.34,.78,.8],[-2.2,w*.86,.26,.9,.78],[-1.2,w*.94,.22,1.0,.8],[-.9,w,.22,1.02,.9],[1.5,w,.22,1.05,.9],[2.1,w*.94,.25,1.0,.86],[2.28,w*.84,.34,.86,.82]],WHITE);
      p.cabin(-1.0,1.86,-.5,1.4,w*.88,w*.74,1.0,1.78,WHITE,{pillars:[.36,.72]});p.arches(w,this.ax,this.r);p.mirrors(w,1.1,-.8,WHITE);p.cbox(0,.66,-2.3,.6,.4,.04,CHROME);p.plate(-2.3,.4);p.plate(2.28,.6,true);},
    L(){const l=lampSet([[.56,.72,-2.265,.2,.17,.08],[.0,1.88,-.3,.32,.1,.16]],[[.66,.78,2.27,.14,.22,.09]]);return l;}},
  van:{len:5.4,wid:2.02,r:.35,ax:[-1.75,1.55],w:3,paint:VANP,b(p){const w=1.01;p.hull([[-2.68,w*.8,.4,.86,.84],[-2.6,w*.93,.3,1.0,.86],[-2.2,w*.99,.26,1.12,.9],[-1.75,w,.26,1.2,.93],[2.55,w,.28,1.2,.95],[2.7,w*.97,.34,1.2,.95]],WHITE);
      p.cabin(-1.98,-.45,-1.05,-.45,w*.93,w*.82,1.16,2.1,WHITE,{pillars:[.96],vanBack:true});p.box(-w*.95,1.16,-.5,w*.95,2.12,2.68,WHITE);p.box(-w*.84,2.1,-1.05,w*.84,2.2,2.6,WHITE);
      for(const s of[-1,1]){p.cbox(s*(w*.955),.95,1.1,.02,.03,2.6,TRIM);p.cbox(s*(w*.955),1.65,.55,.02,.95,.02,TRIM);}p.cbox(0,1.7,2.69,.03,.9,.02,TRIM);for(const s of[-1,1])p.cbox(s*.45,1.78,2.69,.6,.42,.02,GLASS);
      p.arches(w,this.ax,this.r);p.mirrors(w,1.35,-1.62,BLACK);p.cbox(0,.75,-2.69,1.2,.26,.03,BLACK);p.cbox(0,.4,2.72,1.7,.18,.08,TRIM);p.plate(-2.7,.46);p.plate(2.72,.62,true);},
    L:()=>lampSet([[.70,.88,-2.63,.24,.18,.12]],[[.92,1.25,2.69,.1,.5,.05]])},
  pickup:{len:5.2,wid:1.92,r:.38,ax:[-1.6,1.55],w:1,b(p){const w=.96;p.hull([[-2.58,w*.8,.46,.9,.86],[-2.5,w*.94,.36,1.02,.88],[-1.4,w,.3,1.14,.9],[.7,w,.3,1.16,.92]],WHITE);p.hull([[.7,w,.3,.78,.95],[2.5,w,.34,.78,.95],[2.58,w*.97,.4,.78,.95]],WHITE);
      p.cabin(-1.3,.72,-.62,.42,w*.87,w*.73,1.12,1.76,WHITE,{pillars:[.5]});for(const s of[-1,1])p.box(s*w-.05*(s>0?1:0),.76,.72,s*w+.05*(s>0?0:1),1.16,2.56,WHITE);p.box(-w,.76,2.5,w,1.16,2.58,WHITE);p.cbox(0,.8,1.6,1.7,.03,1.7,BLACK);p.arches(w,this.ax,this.r,.48);p.mirrors(w,1.24,-1.0,BLACK);p.cbox(0,.78,-2.6,1.1,.3,.03,BLACK);p.plate(-2.6,.52);p.plate(2.6,.6,true);},
    L:()=>lampSet([[.70,.88,-2.53,.24,.15,.12]],[[.88,.98,2.57,.12,.32,.05]])},
  tractor:{len:4.2,wid:2.1,r:.5,ax:[-1.35],rear:{r:.86,z:.95,w:.5},w:0,paint:[0x2e6b34,0xa82c22,0x2a5f9a],b(p){p.box(-.4,.75,-2.0,.4,1.5,-.2,WHITE);p.box(-.42,.8,-2.06,.42,1.42,-1.98,BLACK);p.box(-.3,.45,-1.8,.3,.8,1.2,TRIM);p.box(-.84,.42,-1.43,.84,.58,-1.27,TRIM);p.box(-.36,.78,-.3,.36,1.02,1.25,TRIM);p.box(-.62,1.0,-.2,.62,1.42,1.35,WHITE);
      p.cabin(-.25,1.3,-.1,1.25,.64,.6,1.42,2.55,WHITE,{pillars:[.5]});p.tube([.3,1.5,-1.1],[.3,2.4,-1.1],.05,.05,6,TRIM);for(const s of[-1,1])p.box(s>0?.62:-1.05,1.72,.35,s>0?1.05:-.62,1.8,1.6,WHITE);p.plate(-2.06,.62);p.plate(1.36,1.2,true);},
    L:()=>lampSet([[.24,1.2,-2.07,.16,.14,.06]],[[.8,1.665,1.585,.14,.12,.05]])}
};
const LIVERY=[[0xe9e9e6,0x2c5f8a,'NORTHWAY'],[0xb03a2a,0xefe8d8,'HOLLIN FREIGHT'],[0x24506b,0xe8a23a,'TIDEWAY'],[0x2f5f48,0xf0e8d0,'GREENCART'],[0xe8b23a,0x2a2c30,'EDGE HAULAGE'],[0xe9e9e6,0xa03050,'BRANNOCK DAIRIES'],[0x3a3c42,0xdfe3e6,'KESTREL LOGISTICS']];
const _livT=new Map();
function liveryMat(L){let m=_livT.get(L);if(m)return m;const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d'),hx=n=>'#'+n.toString(16).padStart(6,'0');
  g.fillStyle=hx(L[0]);g.fillRect(0,0,1024,256);g.fillStyle=hx(L[1]);g.fillRect(0,200,1024,56);g.beginPath();g.moveTo(0,200);g.lineTo(0,60);g.lineTo(180,200);g.fill();g.textAlign='center';g.textBaseline='middle';let s=110;g.font='italic 900 '+s+'px Rubik, sans-serif';while(g.measureText(L[2]).width>720){s-=4;g.font='italic 900 '+s+'px Rubik, sans-serif';}g.fillText(L[2],560,104);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;m=worldFX(new THREE.MeshPhongMaterial({map:t,specular:0x111111}),{key:'liv'});_livT.set(L,m);return m;}
/* a box body with the livery down both sides */
function boxBody(w,h,z0,z1,y0,L){const g=new THREE.Group(),p=new GB(),cA=new THREE.Color(L[0]);p.box(-w/2,y0,z0,w/2,y0+h,z1,WHITE,true);for(const s of[-1,1])p.cbox(s*w*.24,y0+h/2,z1+.01,w*.46,h*.94,.02,new THREE.Color(.8,.8,.8));p.cbox(0,y0+h/2,z1+.02,.03,h*.94,.03,TRIM);
  for(const s of[-1,1])for(const y of[y0+.02,y0+h-.02])p.tube([s*w/2,y,z0],[s*w/2,y,z1],.035,.035,4,new THREE.Color(.72,.72,.72));
  const m=new THREE.Mesh(p.build(),paintMat(L[0]));g.add(m);const len=z1-z0;for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(len*.985,h*.95),liveryMat(L));q.position.set(s*(w/2+.012),y0+h/2,(z0+z1)/2);q.rotation.y=s*Math.PI/2;g.add(q);}return g;}
function cabUnit(p,z,w,hi){ /* cab-over lorry cab, front face at z */
  const x=w/2,H=hi?3.35:2.75;p.hull([[z,x*.93,.42,1.55,.97],[z+.1,x,.36,1.6,.98],[z+2.05,x,.4,1.6,.98]],WHITE,0);p.box(-x*.985,1.55,z+1.55,x*.985,H,z+2.05,WHITE);
  p.cabin(z+.05,z+1.6,z+.3,z+1.6,x*.985,x*.94,1.58,2.62,WHITE,{pillars:[.98],vanBack:true});p.box(-x*.94,2.6,z+.3,x*.94,H-.12,z+1.6,WHITE);if(hi)p.quad([x*.94,H-.12,z+.35],[-x*.94,H-.12,z+.35],[-x*.9,H+.2,z+1.6],[x*.9,H+.2,z+1.6],WHITE);
  p.cbox(0,1.12,z-.01,w*.7,.7,.03,BLACK);for(const y of[.9,1.06,1.22,1.38])p.cbox(0,y,z-.03,w*.66,.05,.03,TRIM);p.cbox(0,.52,z-.03,w*.9,.26,.08,TRIM);p.cbox(0,hi?2.72:2.62,z+.2,w*.86,.07,.34,BLACK);
  for(const s of[-1,1]){p.cbox(s*(x+.16),2.05,z+.12,.14,.66,.2,BLACK);p.cbox(s*(x+.02),.62,z+.95,.04,.5,.55,TRIM);}p.plate(z-.06,.5);}
/* built geometry per type, made the first time it's needed */
const _carGeo={};
function carParts(n){let c=_carGeo[n];if(c)return c;const T=CAR_TYPES[n],p=new Car();T.b(p);const l=T.L(),wh=wheelGeo(T.r,.22);
  c=_carGeo[n]={body:p.build(),...l,wheel:wh};if(T.rear)c.rear=wheelGeo(T.rear.r,T.rear.w);return c;}
/* a pair of wheels as one mesh, so an axle spins together */
const _axG=new Map();
function axle(r,tr,w){const k=r+'|'+tr+'|'+w;let g=_axG.get(k);if(!g){const a=wheelGeo(r,w),P=[];const m=new GB();for(const s of[-1,1]){const b=m.k,A=a.attributes;for(let i=0;i<A.position.count;i++)m.v(A.position.getX(i)+s*tr,A.position.getY(i),A.position.getZ(i),A.normal.getX(i),A.normal.getY(i),A.normal.getZ(i),{r:A.color.getX(i),g:A.color.getY(i),b:A.color.getZ(i)});for(let i=0;i<a.index.count;i++)m.i.push(b+a.index.getX(i));}g=m.build();_axG.set(k,g);}
  return new THREE.Mesh(g,wheelMat);}
const wheelMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x222222}),{key:'wheel'});
/* headlight glow on the road ahead */
const hpT=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d'),d=g.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const f=1-y/127,s=(x-31.5)/31.5,w=.22+f*.72,v=Math.exp(-(s*s)/(w*w)*2.6)*Math.min(1,f*9)*Math.pow(1-f,1.35);const i=(y*64+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=v*255;}g.putImageData(d,0,0);return new THREE.CanvasTexture(c);})();
const hpMat=new THREE.MeshBasicMaterial({map:hpT,color:0xfff0d0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-40});
const hpG=new THREE.PlaneGeometry(9,24);hpG.rotateX(-Math.PI/2);hpG.translate(0,.12,-12);
function finish(v,g,front,halfL,halfW){const hp=new THREE.Mesh(hpG,hpMat);hp.position.z=front;hp.renderOrder=2;g.add(hp);v.pool=hp;
  while(v.mesh.children.length)v.mesh.remove(v.mesh.children[0]);v.mesh.add(g);v.halfLen=halfL;v.halfWid=halfW;}
function makeOwnCar(v,n){const T=CAR_TYPES[n],c=carParts(n),g=new THREE.Group();v.axles=[];v.model=n;
  g.add(new THREE.Mesh(c.body,paintMat(pick(T.paint||PAINTS))),new THREE.Mesh(c.hg,headM),new THREE.Mesh(c.tg,tailM));
  for(const z of T.ax){const a=axle(T.r,T.wid/2-(T.rear?.13:.075),.22);a.position.set(0,T.r,z);g.add(a);v.axles.push([a,T.r]);}
  if(T.rear){const a=axle(T.rear.r,T.wid/2-.28,T.rear.w);a.position.set(0,T.rear.r,T.rear.z);g.add(a);v.axles.push([a,T.rear.r]);}
  plateOn(v.mesh,c.body,v);finish(v,g,-T.len/2,T.len/2,T.wid/2);}
const _once={};
function onceGeo(k,f){return _once[k]||(_once[k]=f());}
function makeBig(v,n){const g=new THREE.Group(),L=pick(LIVERY),lampG=(k,f,b)=>onceGeo(k+'L',()=>lampSet(f,b));v.axles=[];v.model=n;const ax=(par,z,r,tr,w)=>{const a=axle(r,tr,w);a.position.set(0,r,z);par.add(a);v.axles.push([a,r]);};
  if(n==='artic'){const Z=-7.6;const cb=onceGeo('artic',()=>{const p=new Car();cabUnit(p,Z,2.5,true);p.box(-.5,.75,Z+2,.5,1.02,Z+5.9,TRIM);p.box(-1.2,.45,Z+2.5,-.6,.95,Z+3.7,CHROME);p.box(.6,.45,Z+2.5,1.2,.95,Z+3.7,CHROME);p.box(-.6,1.02,Z+3.9,.6,1.15,Z+5.0,BLACK);p.arches(1.25,[Z+1.35],.5,.6);return p.build();});
    const l=lampG('artic',[[.92,.78,Z-.03,.34,.2,.06]],[[.9,.85,Z+5.92,.2,.14,.05]]);plateOn(v.mesh,cb,v);g.add(new THREE.Mesh(cb,paintMat(L[0])),new THREE.Mesh(l.hg,headM));
    ax(g,Z+1.35,.5,1.12,.32);ax(g,Z+4.6,.5,1.0,.5);
    const tr=new THREE.Group();tr.position.set(0,0,Z+4.3);const bb=boxBody(2.55,2.75,-1.3,12.2,1.2,L);tr.add(bb);
    const ch=onceGeo('artCh',()=>{const p=new GB();p.box(-.45,.85,-.8,.45,1.2,12,TRIM,true);for(const s of[-1,1]){p.cbox(s*1.22,.78,5.2,.04,.5,4.6,new THREE.Color(.6,.6,.6));p.box(s*.8-.06,.05,2.2,s*.8+.06,1.0,2.35,TRIM);}p.cbox(0,.62,12.15,2.3,.14,.1,TRIM);p.cbox(0,.86,12.26,.57,.16,.03,BLACK,true);for(let k=0;k<8;k++)p.cbox(-1.05+k*.3,1.12,12.22,.15,.1,.02,k%2?new THREE.Color(.9,.1,.08):new THREE.Color(.95,.85,.15));const q=p.build();q.pl=[plateSpot(12.25,.86,true)];return q;});tr.add(new THREE.Mesh(ch,wheelMat));plateOn(tr,ch,v);
    const tl=onceGeo('artT',()=>lampSet([[0,0,0,.001,.001]],[[.95,.86,12.24,.42,.14,.06],[1.2,3.9,12.22,.08,.08,.04]]));tr.add(new THREE.Mesh(tl.tg,tailM));
    for(const z of[8.1,9.4,10.7])ax(tr,z,.5,1.02,.36);g.add(tr);v.trailer=tr;v.trailLen=9.4;v.trYaw=null;finish(v,g,Z,8.6,1.28);}
  else if(n==='box'){const Z=-4.2,cb=onceGeo('box',()=>{const p=new Car();cabUnit(p,Z,2.3,false);p.box(-.5,.7,Z+2,.5,.95,4.1,TRIM);p.arches(1.15,[Z+1.3],.44,.54);p.cbox(0,.64,4.13,2.1,.14,.1,TRIM);p.plate(4.2,.8,true);return p.build();}),l=lampG('box',[[.85,.76,Z-.03,.3,.18,.06]],[[.9,.8,4.2,.34,.14,.06]]);
    plateOn(v.mesh,cb,v);g.add(new THREE.Mesh(cb,paintMat(L[0])),new THREE.Mesh(l.hg,headM),new THREE.Mesh(l.tg,tailM),boxBody(2.4,2.35,Z+2.2,4.2,1.0,L));ax(g,Z+1.3,.44,1.04,.28);ax(g,2.5,.44,.95,.46);finish(v,g,Z,4.25,1.2);}
  else{ /* coach or town bus */
    const L2=5.6,cb=onceGeo('bus',()=>{const p=new Car(),w=1.25;p.hull([[-L2,w*.9,.4,1.25,.98],[-L2+.18,w,.32,1.3,.99],[L2-.1,w,.34,1.3,.99],[L2,w*.97,.4,1.3,.99]],WHITE,0);p.cabin(-L2+.05,L2-.02,-L2+.3,L2-.08,w*.985,w*.95,1.28,2.75,WHITE,{pillars:[.09,.2,.31,.42,.53,.64,.75,.86,.97]});p.box(-w*.95,2.73,-L2+.32,w*.95,3.0,L2-.1,WHITE);p.cbox(0,3.1,1,1.8,.24,2.4,CHROME);for(const s of[-1,1]){p.cbox(s*(w+.18),2.3,-L2+.02,.14,.5,.18,BLACK);p.cbox(s*(w+.004),.95,0,.02,.12,10.8,TRIM);}p.cbox(-w-.004,1.55,-L2+1.35,.03,2.2,1.0,BLACK);p.arches(w,[-3.1,2.9],.47,.58);p.plate(-L2,.5);p.plate(L2,.6,true);return p.build();}),
      l=lampG('bus',[[.9,.72,-L2-.02,.34,.16,.06]],[[1.02,1.0,L2,.18,.42,.05]]);plateOn(v.mesh,cb,v);g.add(new THREE.Mesh(cb,paintMat(pick([0xb0302a,0x2f6a5a,0x24506b,0xe0a93a]))),new THREE.Mesh(l.hg,headM),new THREE.Mesh(l.tg,tailM));
    const sg=signTexPlain(pick(['1  MARKET SQUARE','7  MOORGATE','12  HARBOUR','X4  FENMOOR','20  LARCH CROSS']));const q=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.26),sg);q.position.set(0,2.86,-L2+.3);q.rotation.y=Math.PI;g.add(q);
    ax(g,-3.1,.47,1.14,.28);ax(g,2.9,.47,1.03,.5);finish(v,g,-L2,L2,1.25);}
}
const _spt=new Map();
function signTexPlain(t){let m=_spt.get(t);if(m)return m;const c=document.createElement('canvas');c.width=512;c.height=78;const g=c.getContext('2d');g.fillStyle='#0c0c0c';g.fillRect(0,0,512,78);g.fillStyle='#ffb52a';g.font='800 50px Rubik, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,42);m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)});_spt.set(t,m);return m;}
/* give every vehicle in the pool its body */
{const bag=[];for(const n in CAR_TYPES)for(let k=0;k<CAR_TYPES[n].w;k++)bag.push(n);
 for(const v of traffic){if(v.truck)makeBig(v,pick(['artic','artic','box','box','bus']));else if(v.rural)makeOwnCar(v,'tractor');else makeOwnCar(v,pick(bag));}}
/* turn an axle by da, and point its wheels st to the left. Both wheels are one mesh, so each is slanted where it stands instead of the whole axle being swung round */
function rollAxle(a,da,st){a.rotation.x-=da;if(!st&&a.matrixAutoUpdate)return;const w=a.rotation.x,c=Math.cos(w),n=Math.sin(w),S=Math.sin(st),C=Math.cos(st),e=a.matrix.elements,p=a.position;a.matrixAutoUpdate=st===0;
  e[0]=1;e[1]=e[2]=0;e[4]=n*S;e[5]=c;e[6]=n*C;e[8]=c*S;e[9]=-n;e[10]=c*C;e[12]=p.x;e[13]=p.y;e[14]=p.z;a.matrixWorldNeedsUpdate=true;}
/* how far round the front wheels are, from how quickly it's turning: q remembers {st, yw0}, wb is from axle to axle */
function wheelTurn(q,yaw,v,wb,dt){let d=yaw-(q.yw0??yaw);q.yw0=yaw;d=Math.atan2(Math.sin(d),Math.cos(d))/Math.max(.01,dt);return lerp(q.st||0,v<.3?0:clamp(Math.atan(d*wb/Math.max(2.5,v)),-.6,.6),Math.min(1,dt*6));}
/* every frame: roll the wheels, let trailers follow through bends, fade headlight pools with daylight */
let _hpN=-1;
function spinWheels(dt){
  const n=FX.night.value;hpMat.opacity=n*.42;const lit=n>.08;
  for(const v of traffic){if(!v.on)continue;v.pool.visible=lit;const c=camera.matrixWorld.elements,near=Math.abs(v.mesh.position.x-c[12])<130&&Math.abs(v.mesh.position.z-c[14])<130;
    if(v.net)v.st=wheelTurn(v,v.yaw,v.speed||0,v.halfLen*1.2,dt);
    v.axles.forEach(([a,r],i)=>rollAxle(a,(v.speed||0)*dt/r,!i&&near&&a.position.z<0?v.st||0:0));if(dt)lampsOf(v,dt);
    /* a trailer goes where its pin pulls it: the wheels at the back only ever roll the way they point */
    if(v.trailer){const m=v.mesh.position,kx=m.x-Math.sin(v.yaw)*3.3,kz=m.z-Math.cos(v.yaw)*3.3;let dx=kx-v.tx,dz=kz-v.tz,l=Math.hypot(dx,dz);if(v.trYaw==null||!(l>4&&l<v.trailLen+4)){dx=-Math.sin(v.yaw);dz=-Math.cos(v.yaw);l=1;}
      v.trYaw=Math.atan2(-dx,-dz);const e=v.trYaw-v.yaw,c=clamp(Math.atan2(Math.sin(e),Math.cos(e)),-1.2,1.2);v.trYaw=v.yaw+c;v.tx=kx+Math.sin(v.trYaw)*v.trailLen;v.tz=kz+Math.cos(v.trYaw)*v.trailLen;v.trailer.rotation.y=c;}}
}
{const sw=spinWheels;spinWheels=dt=>{sw(dt);platesTick();};}
window.spinWheels=spinWheels;
