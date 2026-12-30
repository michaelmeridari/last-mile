/* ---------- the other bikes: seven to buy, all built here ----------
   FLEET lists every bike, the starter first (its place in the list is its number, sent to your mate as key B, so only
   ever add to the end). makeFleetBike() gives back the same parts as makeCourierBike (mybike.js), plus where the rider
   sits. Each one is drawn once in bike space (nose along -z, wheels on y=0) and the geometry is shared by every copy;
   only the bits that bend (tank and tail) are copied. All the makers are made up.
   n: how it goes, against the starter's 1. pow pull, top flat out, brake, nim turning, quick to tip in, hold in the wet and
   off road, care (less is gentler on fragile parcels), use fuel a mile, tank in litres, gears, lean, snd: engine note */
const FLEET=[
  {id:'hack',mk:'Aldmoor Depot',n_:'Standard',yr:'',p:0,d:'The one that came with the job. Never let anybody down yet.',n:{},snd:{}},
  {id:'lapwing',mk:'Crake',n_:'Lapwing 350',yr:'1931',p:950,d:'Flat tank, girder forks, a hand change and a bulb horn. In no hurry and proud of it.',
    n:{pow:.40,top:.64,brake:.55,nim:1.04,quick:.92,hold:.86,care:1.10,use:.62,tank:11,gears:3},snd:{p:.62,cut:900,q:3,beat:5.2,deep:.62,vol:1.15}},
  {id:'pippin',mk:'Bramley',n_:'Pippin 125',yr:'1959',p:1150,d:'Leg shields, a round lamp and a floor for your feet. Turns on a sixpence and runs on fumes.',
    n:{pow:.86,top:.60,brake:.86,nim:1.30,quick:1.40,hold:.78,care:.92,use:.30,tank:8,gears:3,lean:.92},snd:{p:1.42,cut:2600,q:5,beat:34,deep:.30,vol:.72}},
  {id:'nightjar',mk:'Wray',n_:'Nightjar 500',yr:'1954',p:2400,d:'A teardrop tank, a proper twin and enough chrome to shave in. Sunday best, every day.',
    n:{pow:.72,top:.86,brake:.78,nim:1.02,quick:1,hold:.98,care:.88,use:.85,tank:15,gears:4},snd:{p:.80,cut:1700,q:2,beat:13,deep:.34,vol:1.05}},
  {id:'firecrest',mk:'Tansley',n_:'Firecrest 650',yr:'1964',p:3400,d:'Clip-ons, rear-sets and a hump. Built to get from one café to the next.',
    n:{pow:.98,top:1.07,brake:.94,nim:1.08,quick:1.22,hold:1.02,care:1.22,use:1.12,tank:18,gears:4,lean:1.08},snd:{p:.94,cut:3600,q:2.4,beat:21,deep:.24,vol:1.15}},
  {id:'packhorse',mk:'Fenwick',n_:'Packhorse & Chair',yr:'1938',p:2900,d:'A big single with a sidecar on the left. Parcels ride in the chair and arrive smiling.',
    n:{pow:.52,top:.66,brake:.70,nim:.80,quick:.72,hold:1.42,care:.45,use:1.15,tank:16,gears:4,lean:.05},snd:{p:.56,cut:1000,q:3,beat:6.4,deep:.55,vol:1.2}},
  {id:'wayfarer',mk:'Ockham',n_:'Wayfarer 1000',yr:'1949',p:4800,d:'A vee-twin armchair with a windscreen and panniers. Next stop, the other end of the map.',
    n:{pow:.88,top:.97,brake:.86,nim:.84,quick:.82,hold:1.20,care:.60,use:1.18,tank:26,gears:4,lean:.86},snd:{p:.66,cut:1300,q:2.6,beat:8.5,deep:.46,vol:1.25}},
  {id:'corvane',mk:'Corvane',n_:'S9',yr:'New',p:7500,d:'All elbows and angles. Goes like the clappers, stops like a wall, shakes a wedding cake to bits.',
    n:{pow:1.42,top:1.22,brake:1.34,nim:1.14,quick:1.45,hold:1.05,care:1.35,use:1.30,tank:17,gears:6,lean:1.12},snd:{p:1.18,cut:6500,q:1.2,beat:44,deep:.10,vol:1.1}},...NVFLEET,...DMFLEET,...NVFLEET2,...THFLEET,...YKFLEET];   /* Norvale's own: nvkit.js. Dalmalio's: dmkit.js */
/* how each one goes, with the starter's 1s filled in (tune.js) */
const FL0={pow:1,top:1,brake:1,nim:1,quick:1,hold:1,care:1,use:1,tank:15,gears:6,lean:1,climb:1,snow:1,cosy:1};
/* flat out, the big ones are all within about fifteen per cent of each other, so nobody's left behind on a straight, and none of them, tuned as far as it goes, does more than 120 mph. What's different is how they get there and how they go round corners. The little ones stay little */
const bigTop=n=>{if(n.top>=.86)n.top=1.0655-(1.22-n.top)*.378;return n;};
const bikeN=k=>{k=k===undefined?FLT.on:k;return k?FLEET[k].n_all||(FLEET[k].n_all=bigTop({...FL0,...FLEET[k].n})):FL0;};
/* which are yours, which you're on, and how you left the others: {t tuning, f fuel, d damage}. Checked, as it comes from outside */
const FLT={own:[0],on:0,b:{}};
try{const o=JSON.parse(localStorage.getItem('lm-bikes')||'null'),id=q=>FLEET.findIndex(B=>B.id===q);if(o){for(const q of Array.isArray(o.own)?o.own:[]){const k=id(q);if(k>0&&!FLT.own.includes(k))FLT.own.push(k);}const k=id(o.on);if(FLT.own.includes(k))FLT.on=k;for(const q in o.b||{}){const k=id(q),v=o.b[q];if(FLT.own.includes(k)&&v&&typeof v==='object')FLT.b[k]={t:Array.isArray(v.t)?v.t:[],f:+v.f,d:+v.d};}}}catch(_){}
function saveBikes(){if(FLT.on)FLT.b[FLT.on]={...FLT.b[FLT.on],t:TUNELV};const b={};for(const k in FLT.b)b[FLEET[k].id]=FLT.b[k];try{localStorage.setItem('lm-bikes',JSON.stringify({own:FLT.own.map(k=>FLEET[k].id),on:FLEET[FLT.on].id,b}));}catch(_){}}
/* any of them, by its place in the list */
const bikeOf=(k,o)=>k?makeFleetBike({...o,kind:k}):makeCourierBike(o);
const bikeName=k=>FLEET[k].mk+' '+FLEET[k].n_;

/* ---- paint and metal: one material does the lot. fA: how shiny (chrome 1), how glossy, 1 to keep its own colour, glow ---- */
/* a bike that's been brought indoors has the lamps to see by, like everything else in there (bikeGlow in stable.js) */
const BIKELIT={...SHINE.u,uBIn:{value:0},uBAt:{value:new THREE.Vector2()},uFill:LITFILL};
const FLX={photo:'own',photoL:1,uniforms:BIKELIT,vert:'attribute vec4 fA;varying vec4 vA;varying vec3 vFO;',vertMain:'vA=fA;vFO=position;',frag:SHINE_GL+'varying vec4 vA;varying vec3 vFO;uniform vec3 uFill;uniform float uFin,uBIn;uniform vec2 uBAt;',beam:false,
  color:'if(vA.z>.5){diffuseColor.rgb=vColor;if(uPhK>.01&&vA.x<.01){if(vA.y>.27&&vA.y<.37)phM(diffuseColor.rgb,phP(),13,1.15);else if(vA.y>.03&&vA.y<.115)phM(diffuseColor.rgb,phP(),8,.55);}}vec3 own=diffuseColor.rgb;diffuseColor.rgb*=1.-.70*vA.x;',
  emissive:`{vec3 rV=normalize(vViewPosition),rR=normalize((vec4(reflect(-rV,normal),0.)*viewMatrix).xyz);float q=rR.y;
   #ifdef INDOOR
   float am=.92;vec3 sky=mix(vec3(.62,.58,.52),vec3(.98,.95,.88),smoothstep(.35,.85,q+.10*sin(rR.x*9.)));totalEmissiveRadiance+=diffuseColor.rgb*(.10+.14*(normal.y*.5+.5)+uNight*(.26+.24*(normal.y*.5+.5)));
   #else
   float am=mix(1.,.13,uNight)*(1.-.35*uRain);vec3 sky=mix(vec3(.90,.90,.90),vec3(.40,.53,.72),smoothstep(.02,.85,q));
   #endif
   if(vA.z>.5&&vA.x<.01&&vA.y>.03&&vA.y<.07)specularStrength=.15;      /* rubber doesn't flash */
   if(uFin>.5&&vA.z<.5){float fr2=1.-abs(dot(rV,normal));if(uFin<1.5)diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.06,.90,1.02)+vec3(.02,.0,.05),smoothstep(.25,.8,fr2));
    else if(uFin<2.5){vec3 fq=floor(vFO*620.);float sp=h21(fq.xy+fq.z*7.),fd=smoothstep(1.3,.35,length(fwidth(vFO*620.)));totalEmissiveRadiance+=(own*.8+.06)*(step(.90,sp)*fd+.10*(1.-fd))*am*(.15+.85*pow(1.-fr2,2.))*.42;own=mix(own,own*1.25,1.-fr2);}
    else{vec3 al=mix(vec3(.05,.62,.38),mix(vec3(.10,.34,.70),vec3(.42,.12,.62),smoothstep(.45,.85,fr2)),smoothstep(.12,.5,fr2+.10*rR.x));diffuseColor.rgb=al;own=al;totalEmissiveRadiance+=al*.10*am;}}
   {float bi=uBIn*(1.-smoothstep(7.,9.,distance(vWP.xz,uBAt)));am=mix(am,.92,bi);sky=mix(sky,mix(vec3(.62,.58,.52),vec3(.98,.95,.88),smoothstep(.35,.85,q)),bi);totalEmissiveRadiance+=diffuseColor.rgb*bi*(.36+.38*(normal.y*.5+.5));}
   vec3 gr=mix(vec3(.34,.31,.28),vec3(.07,.07,.075),smoothstep(0.,-.55,q)),e=mix(gr,sky,smoothstep(-.05,.08,q))*am;
   #ifndef INDOOR
   e=mix(e,shEnv(rR,vA.x>.5?.3:1.),uShK*uShO*(1.-uBIn*(1.-smoothstep(7.,9.,distance(vWP.xz,uBAt)))));
   #endif
   float fr=pow(1.-clamp(dot(rV,normal),0.,1.),4.);
   totalEmissiveRadiance+=e*(own*vA.x*.86+vec3(.10*vA.x+(.045+.55*fr)*vA.y));totalEmissiveRadiance+=vColor*vA.w+own*uFill*(.72+.28*normal.y)*(1.-.4*vA.x);}`};
/* the finish that goes with a colour (BIKECOLS): none, pearl, flake or one that changes as you walk round it */
const paintFin=c=>typeof BIKECOLS==='undefined'?0:(BIKECOLS.find(q=>q[1]===c)||[])[2]||0;
function fleetMat(col,indoor){const m0={value:indoor?0:paintFin(col)},m1={value:0},m=worldFX(new THREE.MeshPhongMaterial({color:col,vertexColors:true,specular:0x333333,shininess:60,side:THREE.DoubleSide}),{...FLX,key:indoor?'fleetin':'fleet',defs:indoor?'#define INDOOR\n':'',uniforms:{...BIKELIT,uFin:m0,uSch:m1}});m.userData.fin=m0;m.userData.sch=m1;return m;}
/* colour, shine, gloss, glow */
const FPAL={body:null,dark:null,chr:[0xd2d5da,1,0],nic:[0xc6bda8,.85,0],alu:[0xa4a8ad,.42,.2],cast:[0x7c8085,.22,.1],iron:[0x2c2d30,.10,.2],blk:[0x121317,0,1],mat:[0x1b1c20,0,.12],rub:[0x18181b,0,.05],grip:[0x0f0f11,0,.1],
  lea:[0x3a2417,0,.35],tan:[0x7a4a26,0,.35],vin:[0x17171b,0,.3],pipe:[0xe9dfc8,0,.4],crm:[0xeadcb8,0,1],gold:[0xb98e3a,.55,.4],brs:[0xc29a4a,.8,0],red:[0x9c1c1a,0,1],wht:[0xe8e6de,0,.3],plate:[0xf2c230,0,.4],lens:[0xfff4d6,0,0,.8],tail:[0xb01414,0,.8,.35],amb:[0xa8641a,0,.8,.25],
  wood:[0x8a6238,0,.25],wik:[0xa67c48,0,.1],sil:[0xb9bfc6,.55,.5],ti:[0x6f7076,.5,.3],glass:[0x1d2b38,.25,1],blue:[0x2a4f8a,0,1]};
class BB extends GB{
  constructor(){super(true);this.M=null;this.ink('blk');}
  ink(k){const q=FPAL[k];if(k==='body'){this.C=new THREE.Color(1,1,1);this.fd=[0,1,0,0];}else if(k==='dark'){this.C=new THREE.Color(.62,.62,.62);this.fd=[0,1,0,0];}else{this.C=new THREE.Color(q[0]);this.fd=[q[1],q[2],1,q[3]||0];}return this;}
  /* everything drawn inside fn is moved by m first */
  in(m,fn){const o=this.M;this.M=o?o.clone().multiply(m):m;fn(this);this.M=o;return this;}
  pt(a){if(!this.M)return a;const v=new THREE.Vector3(...a).applyMatrix4(this.M);return[v.x,v.y,v.z];}
  mesh(g,mx){const M=mx?(this.M?this.M.clone().multiply(mx):mx):this.M;if(M)g.applyMatrix4(M);if(!g.attributes.normal)g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal,k=this.k;for(let i=0;i<P.count;i++)this.v(P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),this.C);
    if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(k+g.index.getX(i));else for(let i=0;i<P.count;i++)this.i.push(k+i);return this;}
  /* rows of points joined up smoothly. o.open: the rows don't close on themselves; o.hard: which rows have a crisp edge; o.cap */
  loft(R,o){o=o||{};const p=[],ix=[],n=R[0].length,cl=!o.open;let base=0;const row=r=>{for(const q of r)p.push(q[0],q[1],q[2]);};row(R[0]);
    for(let j=1;j<R.length;j++){row(R[j]);const a=base,b=base+n;for(let i=0;i<(cl?n:n-1);i++){const k=(i+1)%n;ix.push(a+i,a+k,b+k,a+i,b+k,b+i);}base+=n;if(o.hard&&j<R.length-1&&o.hard(j)){row(R[j]);base+=n;}}
    if(o.cap)for(const[r,f]of[[R[0],1],[R[R.length-1],0]]){const c=[0,0,0];r.forEach(q=>{c[0]+=q[0]/n;c[1]+=q[1]/n;c[2]+=q[2]/n;});const k=p.length/3;p.push(...c);row(r);for(let i=0;i<n;i++)f?ix.push(k,k+1+(i+1)%n,k+1+i):ix.push(k,k+1+i,k+1+(i+1)%n);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return this.mesh(g);}
  rod(a,b,r,r1,n){this.tube(this.pt(a),this.pt(b),r,r1===undefined?r:r1,n||8,this.C,true);return this;}
  ball(p,r,sy,sz,n){return this.mesh(new THREE.SphereGeometry(1,n||12,(n||12)*.7|0),new THREE.Matrix4().makeScale(r,r*(sy||1),r*(sz||1)).setPosition(...p));}
  cube(x,y,z,w,h,d,rx,ry,rz){return this.mesh(new THREE.BoxGeometry(w,h,d),new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)).setPosition(x,y,z));}
  /* a bent tube through some points; r a number or f(0..1); sq flattens it */
  pipe(P,r,n,m){const c=new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(...q)),false,'catmullrom',.5),k=m||Math.max(6,P.length*5),F=c.computeFrenetFrames(k,false),R=[],f=typeof r==='function'?r:()=>r;n=n||9;
    for(let j=0;j<=k;j++){const u=j/k,o=c.getPointAt(u),N=F.normals[j],B=F.binormals[j],q=f(u),l=[];for(let i=0;i<n;i++){const a=i/n*6.28319,A=Math.cos(a)*q,D=Math.sin(a)*q;l.push([o.x+N.x*A+B.x*D,o.y+N.y*A+B.y*D,o.z+N.z*A+B.z*D]);}R.push(l);}return this.loft(R,{cap:true});}
  /* turned on a lathe: L is [distance along the axis, radius] from p towards d */
  turn(p,d,L,n){n=n||20;const D=new THREE.Vector3(...d).normalize(),U=Math.abs(D.y)>.9?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0),A=new THREE.Vector3().crossVectors(U,D).normalize(),B=new THREE.Vector3().crossVectors(D,A),ang=j=>Math.atan2(L[j+1][1]-L[j][1],L[j+1][0]-L[j][0]);
    return this.loft(L.map(([t,r])=>{const l=[];for(let i=0;i<n;i++){const a=i/n*6.28319,c=Math.cos(a)*r,s=Math.sin(a)*r;l.push([p[0]+D.x*t+A.x*c+B.x*s,p[1]+D.y*t+A.y*c+B.y*s,p[2]+D.z*t+A.z*c+B.z*s]);}return l;}),{hard:j=>{let e=Math.abs(ang(j)-ang(j-1));if(e>Math.PI)e=6.28319-e;return e>.6;}});}
  /* a flat shape seen from the side, [z,y] points, given thickness from x0 to x1 with softened edges */
  slab(S,x0,x1,bev,sm){let Q=S;for(let k=0;k<(sm===undefined?2:sm);k++){const N=[];Q.forEach((a,i)=>{const b=Q[(i+1)%Q.length];N.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);});Q=N;}
    let cz=0,cy=0;Q.forEach(q=>{cz+=q[0]/Q.length;cy+=q[1]/Q.length;});const r=(x,e)=>Q.map(q=>{const l=Math.hypot(q[0]-cz,q[1]-cy)||1,f=Math.max(0,1-e/l);return[x,cy+(q[1]-cy)*f,cz+(q[0]-cz)*f];}),e=bev||.008,s=Math.sign(x1-x0);
    return this.loft([r(x0,e),r(x0+s*e,0),r(x1-s*e,0),r(x1,e)],{cap:true,hard:()=>true});}
  /* a coil spring */
  coil(a,b,r,w,T){const A=new THREE.Vector3(...a),D=new THREE.Vector3(...b).sub(A),U=Math.abs(D.y)>Math.abs(D.z)?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0),X=new THREE.Vector3().crossVectors(U,D).normalize(),Y=new THREE.Vector3().crossVectors(D,X).normalize(),n=T*9,R=[];
    const at=u=>{const t=u*T*6.28319;return A.clone().addScaledVector(D,u).addScaledVector(X,Math.cos(t)*r).addScaledVector(Y,Math.sin(t)*r);},ax=D.clone().normalize();
    for(let j=0;j<=n;j++){const o=at(j/n),c=A.clone().addScaledVector(D,j/n),out=o.clone().sub(c).normalize(),l=[];for(let i=0;i<5;i++){const t=i/5*6.28319;const q=o.clone().addScaledVector(out,Math.cos(t)*w).addScaledVector(ax,Math.sin(t)*w);l.push([q.x,q.y,q.z]);}R.push(l);}return this.loft(R);}
}
/* ---- shapes made of slices from front to back: tanks, seats, sidecars. Rows are [z, half width, middle, up, down, squareness] ---- */
const flMore=(L,k)=>{const o=[];for(let j=0;j<L.length-1;j++){const a=L[Math.max(0,j-1)],b=L[j],c=L[j+1],d=L[Math.min(L.length-1,j+2)];for(let i=0;i<k;i++){const t=i/k;o.push(b.map((_,q)=>{const m0=(c[q]-a[q])/(Math.max(1e-6,c[0]-a[0]))*(c[0]-b[0]),m1=(d[q]-b[q])/(Math.max(1e-6,d[0]-b[0]))*(c[0]-b[0]),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[q]+(t3-2*t2+t)*m0+(3*t2-2*t3)*c[q]+(t3-t2)*m1;}));}}o.push(L[L.length-1]);return o;};
const flRing=(r,n,x)=>{const l=[];for(let i=0;i<n;i++){const a=(i+.5)/n*6.28319,c=Math.cos(a),s=Math.sin(a),e=2/r[5];l.push([(x||0)+Math.sign(c)*Math.pow(Math.abs(c),e)*Math.max(.001,r[1]),r[2]+Math.sign(s)*Math.pow(Math.abs(s),e)*Math.max(.001,s>0?r[3]:r[4]),r[0]]);}return l;};
const flShape=(b,L,k,n,x)=>b.loft(flMore(L,k||4).map(r=>flRing(r,n||28,x)),{cap:true});
const flAt=(L,z)=>{L=L.fine||(L.fine=flMore(L,12));let i=1;while(i<L.length-1&&L[i][0]<z)i++;const a=L[i-1],b=L[i],t=clamp((z-a[0])/(b[0]-a[0]),0,1);return a.map((v,q)=>lerp(v,b[q],t));};
const flSide=(L,z,y)=>{const r=flAt(L,z),d=y-r[2],e=Math.min(.999,Math.abs(d)/(d>0?r[3]:r[4]));return r[1]*Math.pow(1-Math.pow(e,r[5]),1/r[5]);};
/* something laid on the side of one of those: fn(u,v) gives [z,y] */
const flPatch=(b,L,s,fn,nu,nv,off)=>{const R=[];for(let j=0;j<=nv;j++){const r=[];for(let i=0;i<=nu;i++){const[z,y]=fn(i/nu,j/nv);r.push([s*(flSide(L,z,y)+(typeof off==='function'?off(i/nu,j/nv):Math.max(off||0,.003))),y,z]);}R.push(r);}b.loft(R,{open:true});};
/* a painted line along [z,y] points */
const flLine=(b,L,s,P,w,off)=>{const c=new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(0,q[1],q[0])),false,'catmullrom',.5),n=P.length*7,G=[];for(let j=0;j<=n;j++){const o=c.getPoint(j/n),t=c.getTangent(j/n),l=Math.hypot(t.y,t.z)||1;G.push([[o.z-t.y/l*w,o.y+t.z/l*w],[o.z+t.y/l*w,o.y-t.z/l*w]].map(q=>[s*(flSide(L,q[0],q[1])+Math.max(off||0,.0036)+.0006),q[1],q[0]]));}b.loft(G,{open:true});};

const flLin=(x,T)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0])return lerp(T[i-1][1],T[i][1],(x-T[i-1][0])/(T[i][0]-T[i-1][0]));return T[T.length-1][1];};
/* ---- parts they share ---- */
/* a wheel about its own middle, axle along x */
function flWheel(R,tr,o){const b=new BB(),Rr=R-tr*1.75;b.ink('rub');const T=[];for(let i=0;i<=14;i++){const a=i/14*6.28319;T.push([Math.sin(a)*tr*(o.sq||.94),R-tr+Math.cos(a)*tr*(Math.cos(a)>0?1:.95)]);}b.turn([0,0,0],[1,0,0],T,36);
  /* tread: grooves round and across, drawn dark */
  if(o.wall)for(const s of[-1,1]){b.ink('wht');b.turn([0,0,0],[s,0,0],[[tr*.90,R-tr*1.55],[tr*1.005,R-tr*1.15],[tr*.93,R-tr*.72]],36);}
  b.ink(o.rim||'chr');b.turn([0,0,0],[1,0,0],[[-tr*.80,Rr+.012],[-tr*.78,Rr+.018],[-tr*.66,Rr-.004],[-tr*.36,Rr-.012],[tr*.36,Rr-.012],[tr*.66,Rr-.004],[tr*.78,Rr+.018],[tr*.80,Rr+.012]],36);
  const hr=o.hub||.045,hw=o.hw||.055;
  if(o.disc){/* a pressed-steel wheel, as on a scooter */b.ink(o.rim);b.turn([0,0,0],[1,0,0],[[-.030,.02],[-.034,.055],[-.012,Rr*.62],[-tr*.5,Rr]],28);b.turn([0,0,0],[1,0,0],[[.030,.02],[.034,.055],[.012,Rr*.62],[tr*.5,Rr]],28);b.ink('chr');for(const s of[-1,1]){b.turn([0,0,0],[s,0,0],[[.030,.045],[.052,.038],[.058,.02],[.058,0]],18);for(let k=0;k<5;k++){const a=k*1.2566;b.rod([s*.020,Math.cos(a)*.062,Math.sin(a)*.062],[s*.034,Math.cos(a)*.062,Math.sin(a)*.062],.007,.006,6);}}}
  else if(o.cast){/* five split spokes */b.ink(o.rim);for(let k=0;k<5;k++)for(const q of[-.16,.16]){const a=k*1.2566+q,c=k*1.2566+q*.55;b.loft([[.030,.040,a*0+k*1.2566+q*1.1,.018],[.020,Rr*.55,c,.012],[.026,Rr,a,.014]].map(([x,r,t,h])=>[[x,1],[x,-1],[-x,-1],[-x,1]].map(([X,e])=>[X,Math.cos(t)*r-Math.sin(t)*h*e,Math.sin(t)*r+Math.cos(t)*h*e])),{hard:()=>true});}b.turn([0,0,0],[1,0,0],[[-.05,0],[-.05,.045],[.05,.045],[.05,0]],18);}
  else{b.ink(o.spk||'chr');const n=o.n||18;for(const s of[-1,1])for(let k=0;k<n;k++){const a=(k+(s>0?.5:0))/n*6.28319,w=(k%2?1:-1)*.42;b.tube([s*hw,Math.cos(a+w)*(hr+.012),Math.sin(a+w)*(hr+.012)],[s*tr*.18,Math.cos(a)*(Rr-.010),Math.sin(a)*(Rr-.010)],.0032,.0032,3,b.C);}
    /* hub and brake drum */
    b.ink('alu');b.turn([0,0,0],[1,0,0],[[-hw-.006,.012],[-hw-.006,hr+.02],[-hw+.006,hr+.02],[-hw+.012,hr*.62],[hw-.012,hr*.62],[hw-.006,hr+.02],[hw+.006,hr+.02],[hw+.006,.012]],22);
    if(o.drum){const s=o.ds||1,D=o.drum;b.ink(o.dc||'cast');b.turn([0,0,0],[s,0,0],[[hw*.2,.02],[hw*.2,D],[hw*.35,D+.007],[hw*.5,D],[hw*.65,D+.007],[hw*.8,D],[hw+.004,D+.007],[hw+.012,D-.006],[hw+.016,D*.55],[hw+.024,D*.5],[hw+.024,0]],26);}}
  if(o.big){b.ink('ti');for(const s of[-1,1]){b.turn([0,0,0],[s,0,0],[[.066,.095],[.066,.150],[.073,.150],[.073,.095]],30);b.ink('chr');}}
  b.ink('nic');b.rod([-hw-.05,0,0],[hw+.05,0,0],.010,.010,8);return b;}
/* a mudguard over the wheel at (cy,cz): from angle a0 to a1, 0 forwards, pi/2 on top. val: how deep the sides come down */
function flGuard(b,cy,cz,R,w,a0,a1,o){o=o||{};const val=o.val||.018,cr=o.crown||.012,N=o.n||26,m=12,G=[];for(let j=0;j<=N;j++){const u=j/N,a=lerp(a0,a1,u),fl=o.flare?o.flare*Math.pow(Math.max(0,Math.abs(u*2-1)-.8)/.2,2):0,k=o.vf?o.vf(u):1,r=[];for(let i=0;i<=m;i++){const x=i/m*2-1,q=Math.abs(x),e=q>.62?Math.pow((q-.62)/.38,1.6):0,Q=R+cr*(1-x*x)+fl-val*k*e;r.push([Math.sign(x)*w*(q<.62?q/.62*.93:.93+.07*Math.sin(Math.min(1,(q-.62)/.2)*1.57)),cy+Math.sin(a)*Q,cz-Math.cos(a)*Q]);}G.push(r);}b.loft(G,{open:true});
  /* a rolled edge */
  if(o.edge){b.ink(o.edge);for(const i of[0,m])b.pipe(G.filter((_,j)=>j%2===0||j===N).map(r=>r[i]),.0035,5,N);}}
const flArc=(cy,cz,R,a)=>[0,cy+Math.sin(a)*R,cz-Math.cos(a)*R];
/* a finned barrel from a to b */
function flBarrel(B,a,b,n,wx,wz,o){o=o||{};const A=new THREE.Vector3(...a),D=new THREE.Vector3(...b).sub(A),L=D.length(),M=new THREE.Matrix4().compose(A,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.clone().normalize()),new THREE.Vector3(1,1,1));
  B.in(M,()=>{const rg=(y,x,z,p)=>{const l=[];for(let i=0;i<20;i++){const t=(i+.5)/20*6.28319,c=Math.cos(t),s=Math.sin(t),e=2/(p||3.2);l.push([Math.sign(c)*Math.pow(Math.abs(c),e)*x,y,Math.sign(s)*Math.pow(Math.abs(s),e)*z]);}return l;};
    B.ink(o.core||'iron');B.loft([rg(0,wx*.66,wz*.66),rg(L,wx*.66,wz*.66)]);const hd=o.head===undefined?.62:o.head;
    for(let k=0;k<n;k++){const u=(k+.5)/n,y=u*L,h=L/n*.24;B.ink(u>hd?(o.hc||'alu'):(o.bc||'iron'));const f=(o.tp?1-o.tp*Math.abs(u-.6):1)*(u>hd&&o.hw||1);B.loft([rg(y-h,wx*f,wz*f),rg(y+h,wx*f,wz*f)],{cap:true,hard:()=>true});}});return M;}
/* the lamp: a drum, a rim and a glass, pointing along -z from its middle. Returns the glass on its own */
function flLamp(b,r,d,col,o){o=o||{};b.ink(col);b.turn([0,0,d],[0,0,-1],[[0,.004],[.010,r*.42],[d*.35,r*.78],[d*.8,r*.98],[d*1.2,r]],24);b.ink(o.rim||'chr');b.turn([0,0,-d*.2],[0,0,-1],[[-.004,r*1.005],[.004,r*1.05],[.018,r*1.05],[.024,r*.96],[.022,r*.90]],26);
  if(o.peak){b.ink(o.peak);const G=[];for(let j=0;j<=1;j++){const l=[];for(let i=0;i<=12;i++){const a=lerp(.35,2.79,i/12),R=r*1.06;l.push([Math.cos(a)*R,Math.sin(a)*R+(j?.004:0),-d*.2-.012-j*(.012+.035*Math.sin((i/12)*Math.PI))]);}G.push(l);}b.loft(G,{open:true});}
  const g=new BB();g.ink('lens');const L=[];for(let i=0;i<=5;i++){const t=i/5;L.push([.022+.012*(1-t*t),r*.92*t]);}g.turn([0,0,-d*.2],[0,0,-1],L.reverse(),24);return g;}
const flTailLamp=(b,x,y,z,r)=>{b.turn([x,y,z],[0,0,1],[[0,r*.9],[.012,r],[.022,r*.8],[.028,r*.4],[.029,0]],14);};
/* leather or vinyl from slices, with piping round the edge */
const flPiping=(b,L,h,col,r)=>{b.ink(col);for(const s of[-1,1]){const P=[];for(let i=1;i<L.length-1;i+=1){const q=L[i],y=q[2]+h*(h>0?q[3]:q[4]);P.push([s*(flSide(L,q[0],y)+.001),y,q[0]]);}b.pipe(P,r||.0045,5,P.length*4);}};
/* round and rounded mirrors: a shell and a face, about their own middle and facing the rider (+z) */
function flMirror(w,h,p,col){const b=new BB();b.ink(col);const rg=(k,z)=>{const l=[];for(let i=0;i<22;i++){const a=i/22*6.28319,c=Math.cos(a),s=Math.sin(a),e=2/p;l.push([Math.sign(c)*Math.pow(Math.abs(c),e)*w*k,Math.sign(s)*Math.pow(Math.abs(s),e)*h*k,z]);}return l;};b.loft([rg(.15,-.030),rg(.62,-.024),rg(.95,-.008),rg(1,.004),rg(.93,.006)],{cap:false});return b;}
function flMirrorGlass(s,w,h,p){const n=26,q=[0,0,0],uv=[],ix=[],g=new THREE.BufferGeometry(),as=Math.min(1,w/h/1.333),U=x=>{const t=clamp(.5+x/w*.5*as,0,1);return s<0?lerp(1,.5,t):lerp(.5,0,t);};uv.push(U(0),.5);for(let i=0;i<=n;i++){const a=i/n*6.28319,c=Math.cos(a),k=Math.sin(a),e=2/p,x=Math.sign(c)*Math.pow(Math.abs(c),e)*w*.93,y=Math.sign(k)*Math.pow(Math.abs(k),e)*h*.93;q.push(x,y,0);uv.push(U(x),.5+y/h*.5*Math.min(1,1.333*h/w));if(i)ix.push(0,i,i+1);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
/* the hand and everything on the grip is drawn where the starter's grip is, then moved to this bike's */
const GRIP0=new THREE.Vector3(.385,.1045,.1285),GRIPD=new THREE.Vector3(.13,.013,.027).normalize();
function gripMat(s,at,dir,pitch){const m=v=>new THREE.Vector3(v.x*s,v.y,v.z),D=m(new THREE.Vector3(...dir).normalize()),q=new THREE.Quaternion().setFromUnitVectors(m(GRIPD),D).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),pitch||0)),g0=m(GRIP0);
  return new THREE.Matrix4().compose(new THREE.Vector3(at[0]*s,at[1],at[2]).sub(g0.clone().applyQuaternion(q)),q,new THREE.Vector3(1,1,1));}

/* ---- the bikes themselves. S has a builder for each part: B frame and engine, F what turns with the bars, T tank, A tail,
   G front mudguard, X silencers, H lamp, Y bars. Everything's in bike space ---- */
const flGrips=(S,o)=>{const b=S.Y;for(const s of[-1,1])b.in(gripMat(s,o.at,o.dir,o.pitch),()=>{const a=t=>[s*lerp(.315,.455,t),lerp(.0975,.1115,t),lerp(.114,.143,t)];
    b.ink(o.grip||'grip').rod(a(0),a(1),.0245,.0265,12);b.ink(o.end||'chr').rod(a(1),a(1.09),.027,.022,12);b.ink(o.lev||'chr');
    if(o.inv){b.rod(a(1.02),[s*.466,.105,.100],.012,.010,8);b.pipe([[s*.466,.105,.098],[s*.40,.103,.052],[s*.30,.095,.040],[s*.235,.088,.052]],.0075,7,14);}
    else{b.ink(o.clamp||'alu').cube(s*.272,.096,.092,.030,.034,.052,0,s*-.22,0);b.ink(o.lev||'chr').pipe([[s*.272,.097,.066],[s*.34,.102,.040],[s*.42,.108,.046],[s*.455,.110,.040]],.0085,7,14);b.ball([s*.458,.110,.040],.012);}
    b.ink('blk').cube(s*.292,.118,.108,.026,.020,.030);});};
/* bars from the clamp out to the grips */
const flBars=(S,o,mid,r)=>{const b=S.Y;S.bars=mid;b.ink(o.bar||'chr');for(const s of[-1,1]){const m=gripMat(s,o.at,o.dir,o.pitch),v=new THREE.Vector3(s*.315,.0975,.114).applyMatrix4(m),w=new THREE.Vector3(s*.40,.106,.131).applyMatrix4(m);b.pipe(mid.map(q=>[q[0]*s,q[1],q[2]]).concat([[v.x,v.y,v.z],[w.x,w.y,w.z]]),r||.0125,9,24);}};
const flInds=(S,o)=>{for(const s of[-1,1]){const q=S.I[s<0?0:1];const put=(p,far,b)=>{b.ink(o.stalk||'chr').rod([p[0]*s*(o.in||.55),p[1],p[2]],[p[0]*s,p[1],p[2]],.006,.006,6);b.ink(o.cup||'chr').turn([p[0]*s,p[1],p[2]+(far?-.018:.018)],[0,0,far?1:-1],[[0,.008],[.010,.022],[.020,.025]],12);return new THREE.SphereGeometry(.0225,10,7).applyMatrix4(new THREE.Matrix4().makeScale(1,1,.65).setPosition(p[0]*s,p[1],p[2]+(far?.002:-.002)));};
    q.f=put(o.f,false,S.F);q.r=put(o.r,true,S.B);}};
const flPlate=(S,y,z,rx)=>{S.B.ink('plate').cube(0,y,z,.18,.12,.012,rx||0);S.B.ink('blk').cube(0,y,z-.010,.195,.135,.010,rx||0);/* and a stay from it to the mudguard */S.B.rod([0,y+.02,z-.012],[0,y+.02,z-.075],.012);S.cfg.plate=[y,z+.0085,rx||0];};
/* a sprung saddle: L slices, springs under the back */
const flSaddle=(S,L,col,sp)=>{const b=S.B;b.ink(col);flShape(b,L,4,26);flPiping(b,L,-.55,col==='tan'?'lea':'blk',.0055);if(sp)for(const s of[-1,1]){b.ink('chr').coil([s*sp[0],sp[1],sp[2]],[s*sp[0],sp[3],sp[2]],.024,.0055,5);b.ink('blk').rod([s*sp[0],sp[1]-.012,sp[2]],[s*sp[0],sp[1],sp[2]],.030,.030,12);b.rod([s*sp[0],sp[3],sp[2]],[s*sp[0],sp[3]+.012,sp[2]],.030,.030,12);}};
/* footrests and pedals */
const flPegs=(S,x,y,z,w)=>{const b=S.B;for(const s of[-1,1]){b.ink('blk').rod([s*(x-w),y,z],[s*(x-w*.3),y,z],.011,.011,8);b.ink('rub').rod([s*(x-w*.45),y,z],[s*(x+w*.45),y,z],.018,.018,10);}};
/* a round timing chest or primary case on the side: circles joined up */
const flCase=(b,x0,x1,C,col)=>{b.ink(col);const Q=[];for(const[z,y,r]of C)for(let i=0;i<28;i++){const a=i/28*6.28319;Q.push([z+Math.cos(a)*r,y+Math.sin(a)*r]);}Q.sort((a,c)=>a[0]-c[0]||a[1]-c[1]);const X=(o,a,c)=>(a[0]-o[0])*(c[1]-o[1])-(a[1]-o[1])*(c[0]-o[0]),half=L=>{const h=[];for(const p of L){while(h.length>1&&X(h[h.length-2],h[h.length-1],p)<=1e-9)h.pop();h.push(p);}h.pop();return h;};b.slab(half(Q).concat(half(Q.slice().reverse())),x0,x1,.010,0);};
const flScrews=(b,x,s,L)=>{b.ink('chr');for(const[z,y]of L)b.rod([x,y,z],[x+s*.005,y,z],.006,.005,6);};

const FLSPEC={
/* 1931: a tank like a shoebox slung between two rails, no springs at the back, girders at the front */
lapwing(S){const{B,F,T,A,G,X,Y}=S,R=.345,rz=.66,fz=-.76;Object.assign(S.cfg,{R,Rf:R,rz,fz,hp:[.98,-.445],rake:.44,hip:[.905,.40],lean:.10,fpl:-.03,foot:[.20,.385,.02],down:[-.36,.10,.12],grip:{at:[.385,1.12,-.30],dir:[.90,-.03,.42],inv:1},dash:[1.200,-.440],
    mir:{at:[.40,1.33,-.42],w:.062,h:.062,p:2,from:[.335,1.13,-.36]},lid:[0,.965,.36],box:[0,.865,.72],tilt:.11,rim:'blk'});
  S.WF=flWheel(R,.040,{rim:'blk',n:20,drum:.070,ds:-1,hub:.034,hw:.045});S.WR=flWheel(R,.043,{rim:'blk',n:20,drum:.080,ds:-1,hub:.036,hw:.05});
  /* frame: a bicycle that ate its greens */
  B.ink('blk');B.rod([0,1.0,-.43],[0,.885,.24],.015);B.rod([0,.80,-.40],[0,.715,.22],.015);B.rod([0,.74,-.40],[0,.315,-.30],.017);B.rod([0,.90,.25],[0,.31,.15],.016);B.ink('blk').turn([0,.72,-.455+.07],[0,.905,-.425],[[0,.024],[.006,.030],[.03,.024],[.27,.024],[.295,.030],[.302,.024]],14);
  for(const s of[-1,1]){B.rod([s*.045,.315,.13],[s*.075,R,rz],.012);B.rod([s*.035,.865,.26],[s*.075,R,rz],.011);B.rod([s*.045,.30,-.29],[s*.045,.29,.14],.013);B.ink('nic').rod([s*.055,R,rz],[s*.098,R,rz],.020,.016,8);B.ink('blk');}
  /* the tank */
  const L=[[-.412,.020,.895,.03,.03,4],[-.402,.052,.894,.070,.072,5],[-.38,.066,.891,.080,.080,5.5],[-.10,.072,.850,.080,.080,6],[.14,.068,.815,.078,.076,5.5],[.175,.052,.810,.068,.064,5],[.185,.02,.809,.03,.03,4]];
  T.ink('body');flShape(T,L,3,32);for(const s of[-1,1]){T.ink('crm');flPatch(T,L,s,(u,v)=>{const z=lerp(-.345,.115,u),m=lerp(.887,.820,u);return[z,m+(v-.5)*.096*(1-Math.pow(Math.abs(u*2-1),7))];},18,5);T.ink('gold');flLine(T,L,s,[[-.354,.889],[-.31,.934],[-.1,.903],[.09,.873],[.124,.819],[.09,.771],[-.1,.798],[-.31,.832],[-.354,.889]],.0022);}
  T.ink('brs');T.turn([.030,.952,-.30],[.02,1,.06],[[-.01,.032],[.012,.032],[.014,.028],[.022,.026],[.022,0]],16);T.turn([.030,.898,.06],[.02,1,.06],[[-.01,.022],[.012,.022],[.016,.012],[.016,0]],14);S.badge=[L,-.115,.853,.19,.066];
  /* gear lever in its gate */
  B.ink('nic').slab([[-.10,.80],[.03,.79],[.03,.74],[-.10,.75]],.082,.088,.004,1);B.ink('blk').rod([.090,.70,-.03],[.105,.965,-.085],.007,.006);B.ball([.106,.975,-.087],.017);B.rod([.090,.70,-.03],[.080,.40,-.02],.005,.005);
  /* engine: one tall iron pot, everything on show */
  flCase(B,-.085,.072,[[-.075,.375,.112],[-.075,.375,.112],[.02,.36,.09]],'cast');flBarrel(B,[0,.455,-.095],[0,.745,-.135],13,.080,.082,{head:.70,hc:'iron',core:'iron',hw:1.02,tp:.10});B.ink('nic').turn([0,.735,-.134],[0,1,-.13],[[0,.045],[.012,.045],[.014,.020],[.032,.018],[.032,0]],14);
  for(const z of[-.115,-.045]){B.ink('nic').rod([.088,.455,z],[.088,.70,z-.028],.0065);B.ink('chr').coil([.088,.70,z-.028],[.088,.745,z-.033],.012,.003,5);B.ink('nic').cube(.070,.758,z-.036,.075,.012,.014);}
  flCase(B,.072,.108,[[-.075,.375,.075],[-.225,.415,.035],[-.075,.44,.055],[.0,.40,.045]],'alu');flScrews(B,.108,1,[[-.14,.355],[-.215,.445],[-.05,.31],[-.02,.44],[-.115,.455]]);
  /* magneto, carburettor, oil pump */
  B.ink('blk').rod([-.045,.435,-.235],[.05,.435,-.235],.036,.036,14);B.ink('brs').cube(.0,.475,-.235,.030,.02,.03);B.ink('blk').pipe([[0,.482,-.235],[.02,.60,-.30],[.01,.76,-.215],[0,.772,-.155]],.0045,5,16);
  B.ink('brs').rod([.02,.635,-.045],[.02,.625,.06],.021,.021,12);B.rod([.02,.60,.035],[.02,.685,.035],.023,.020,12);B.ink('nic').turn([.02,.625,.06],[0,0,1],[[0,.022],[.02,.034],[.05,.036]],14);
  /* gearbox, primary and drive covers on the left */
  B.ink('cast').slab([[.02,.42],[.17,.42],[.19,.30],[.03,.27]],-.075,.065,.014);flCase(B,-.118,-.086,[[-.075,.365,.075],[.105,.345,.092]],'blk');B.ink('nic').turn([-.118,.345,.105],[-1,0,0],[[0,.042],[.010,.036],[.012,0]],18);B.ink('blk').slab([[.10,.445],[rz,.425],[rz+.06,.40],[rz,.39],[.10,.41]],-.102,-.070,.004,1);B.ink('iron').rod([-.086,.262,.13],[-.086,.292,rz-.02],.006);
  /* exhaust: down, back and out through a fishtail */
  B.ink('nic').turn([.018,.655,-.168],[.10,-.05,-1],[[0,.036],[.018,.036],[.022,.026]],12);B.ink('nic').pipe([[.018,.655,-.17],[.04,.60,-.29],[.085,.42,-.33],[.125,.275,-.22],[.135,.250,.02],[.135,.255,.20]],.0185,10,28);
  X.ink('nic').turn([.135,.256,.18],[0,.02,1],[[0,.019],[.03,.040],[.05,.043],[.33,.043],[.37,.036]],18);X.loft([[.545,.036,.034],[.60,.030,.046],[.69,.012,.078],[.70,.010,.080]].map(([z,w,h])=>{const l=[];for(let i=0;i<18;i++){const a=(i+.5)/18*6.28319;l.push([.135+Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.7)*w,.264+Math.sin(a)*h,z]);}return l;}));S.cfg.ex=[.135,.262,.45];
  B.ink('blk').rod([.10,.29,.44],[.075,.335,.62],.006);
  /* saddle, toolbox, footrests */
  flSaddle(S,[[.115,.010,.830,.006,.012,2],[.13,.036,.834,.014,.022,2.3],[.22,.052,.835,.018,.03,2.4],[.32,.098,.838,.022,.040,2.6],[.42,.142,.846,.028,.044,2.8],[.50,.148,.856,.030,.042,2.8],[.545,.120,.860,.024,.034,2.5],[.56,.05,.860,.010,.014,2]],'tan',[.082,.735,.485,.815]);B.ink('blk').rod([-.082,.725,.485],[.082,.725,.485],.010);B.rod([0,.80,.27],[0,.725,.485],.010);
  B.ink('body').cube(-.098,.56,.36,.062,.13,.17);B.ink('gold').cube(-.1305,.56,.36,.002,.10,.14);B.ink('body').cube(-.1315,.56,.36,.002,.094,.134);B.ink('nic').cube(-.132,.60,.36,.012,.018,.014);
  flPegs(S,.20,.262,-.02,.10);B.ink('blk').rod([-.10,.262,-.02],[.10,.262,-.02],.011);B.ink('nic').pipe([[.09,.29,-.02],[.15,.31,-.10],[.175,.335,-.15]],.007,7);B.cube(.185,.340,-.155,.05,.008,.03);
  /* mudguards on wire stays, and a carrier */
  A.ink('body');flGuard(A,R,rz,R+.028,.062,.62,3.42,{val:.028,crown:.010});S.cfg.tail=[0,.68,rz];B.ink('blk');for(const a of[1.35,2.35,3.05])for(const s of[-1,1]){const q=flArc(R,rz,R+.022,a);B.rod([s*.085,R,rz],[s*.058,q[1],q[2]],.0045,.0045,5);}
  for(const s of[-1,1]){B.rod([s*.13,.845,.56],[s*.13,.845,.94],.008);B.rod([s*.13,.84,.90],[s*.088,R+.02,rz+.01],.006);B.rod([s*.13,.84,.58],[s*.045,.77,.44],.006);}for(let k=0;k<6;k++)B.rod([-.13,.846,.57+k*.072],[.13,.846,.57+k*.072],.0065);
  G.ink('body');flGuard(G,R,fz,R+.026,.055,.30,3.10,{val:.020,crown:.010});F.ink('blk');for(const a of[.55,1.3,2.3,3.0])for(const s of[-1,1]){const q=flArc(R,fz,R+.02,a);F.rod([s*.066,R,fz],[s*.052,q[1],q[2]],.004,.004,5);}
  /* girders: two blades a side, a spring in the middle, links and dampers */
  for(const s of[-1,1]){F.ink('blk').pipe([[s*.074,R,fz],[s*.074,.60,-.63],[s*.072,.93,-.525]],.0125,8,14);F.rod([s*.074,R+.03,fz-.012],[s*.066,.955,-.565],.010);F.rod([s*.074,.60,-.63],[s*.072,.62,-.665],.008);F.ink('nic').rod([s*.074,.935,-.525],[s*.062,.955,-.43],.011);F.rod([s*.074,.755,-.590],[s*.062,.765,-.470],.011);for(const q of[[.935,-.525],[.755,-.590]])F.turn([s*.072,q[0],q[1]],[s,0,0],[[0,.022],[.010,.022],[.014,.012],[.014,0]],12);F.rod([s*.045,R,fz],[s*.095,R,fz],.018,.014);}
  F.ink('blk').rod([-.074,.935,-.525],[.074,.935,-.525],.010);F.rod([-.074,.66,-.61],[.074,.66,-.61],.012);F.ink('nic').coil([0,.70,-.600],[0,.935,-.545],.034,.0085,6);F.ink('blk').rod([0,.665,-.607],[0,.70,-.60],.040,.040,14);F.rod([0,.935,-.545],[0,.95,-.541],.040,.036,14);
  /* a lamp you could cook in, and a horn */
  S.H0=[0,.985,-.655];S.L=flLamp(S.H,.105,.11,'blk',{rim:'nic'});F.ink('blk');for(const s of[-1,1])F.pipe([[s*.066,.93,-.565],[s*.112,.945,-.60],[s*.108,.985,-.655]],.007,6,10);
  Y.ink('brs');Y.turn([.225,1.095,-.31],[.12,.05,-1],[[-.045,.012],[0,.010],[.06,.013],[.10,.024],[.125,.044],[.13,.048],[.127,.040]],16);Y.ink('rub').ball([.231,1.092,-.245],.034,.9,1.1);
  flBars(S,S.cfg.grip,[[0,1.075,-.45],[.055,1.078,-.452],[.16,1.115,-.445],[.27,1.135,-.385]],.0125);Y.ink('blk').rod([0,.97,-.445],[0,1.075,-.45],.018,.022,12);Y.ink('nic').rod([0,1.07,-.41],[0,1.095,-.405],.026,.020,14);
  flPlate(S,.50,1.034,.10);B.ink('blk').rod([0,.64,.90],[0,.64,.935],.018,.022,10);flTailLamp(B.ink('tail'),0,.64,.935,.026);flInds(S,{f:[.170,.985,-.62],r:[.135,.800,.935],in:.5,stalk:'blk',cup:'nic'});B.ink('blk').rod([-.10,.800,.935],[.10,.800,.935],.006);for(const s of[-1,1])B.rod([s*.10,.800,.935],[s*.10,.846,.930],.006);
  S.tune={ex:[[[.135,.257,.24],[.135,.262,.50],.0455]],spr:[[[0,.70,-.600],[0,.935,-.545],.041,'F']],fork:[[[.074,.56,-.655],[.074,.42,-.715],.0155],[[-.074,.56,-.655],[-.074,.42,-.715],.0155]],drum:[.075,.05,-1],scr:[.10,.075],pod:[.02,.625,.13,.038]};},

/* 1959: the scooter */
pippin(S){const{B,F,T,A,G,X,Y}=S,R=.228,rz=.56,fz=-.66;Object.assign(S.cfg,{R,Rf:R,rz,fz,hp:[.86,-.47],rake:.42,hip:[.855,.34],lean:.03,fpl:-.05,foot:[.13,.395,-.13],down:[-.37,.10,.08],grip:{at:[.345,1.085,-.36],dir:[.95,.0,.30]},dash:[1.225,-.440],
    mir:{at:[.40,1.31,-.44],w:.058,h:.058,p:2,from:[.27,1.09,-.42]},lid:[0,.905,.30],box:[0,.835,.76],tilt:.03,centre:1});
  S.WF=flWheel(R,.052,{rim:'crm',disc:1,wall:1,hw:.05});S.WR=flWheel(R,.052,{rim:'crm',disc:1,wall:1,hw:.05});
  /* floor, with runners */
  B.ink('body').loft([[-.41,.125,.300],[-.36,.175,.262],[-.20,.185,.255],[.10,.185,.255],[.20,.15,.262]].map(([z,w,y])=>[[-w,y+.018,z],[-w,y,z],[w,y,z],[w,y+.018,z],[w*.9,y+.026,z],[-w*.9,y+.026,z]]),{cap:true});B.ink('rub');for(const x of[-.145,-.105,-.065,.065,.105,.145])B.pipe([[x,.300,-.355],[x,.284,-.27],[x,.282,.10]],.0075,6,10);B.ink('chr');for(const s of[-1,1])B.pipe([[s*.130,.318,-.415],[s*.180,.276,-.36],[s*.190,.268,-.20],[s*.190,.268,.10]],.0065,6,16);
  B.ink('body').loft([[-.34,.050,.34],[-.20,.045,.315],[.02,.045,.32],[.12,.055,.36]].map(([z,w,h])=>[[-w,.27,z],[-w*.8,h,z],[w*.8,h,z],[w,.27,z]]),{});
  /* leg shields: one curved sheet with a raised spine and a bright edge */
  const sw=y=>flLin(y,[[.28,.135],[.34,.215],[.46,.248],[.62,.236],[.76,.185],[.86,.110],[.905,.060]]),sz=(y,u)=>lerp(-.405,-.462,smooth(.28,.86,y))-(1-u*u)*.062+Math.pow(Math.abs(u),3)*.030;
  A.ink('body');{const G2=[];for(let j=0;j<=20;j++){const y=lerp(.285,.905,j/20),l=[];for(let i=0;i<=20;i++){const u=i/10-1;l.push([u*sw(y),y,sz(y,u)]);}G2.push(l);}A.loft(G2,{open:true});}
  {const E=[];for(let j=0;j<=24;j++){const y=lerp(.285,.905,j/24);E.push([sw(y),y,sz(y,1)]);}B.ink('chr');for(const s of[-1,1])B.pipe(E.filter((_,i)=>i%2===0).map(q=>[q[0]*s,q[1],q[2]]),.0075,6,36);const top=[];for(let i=0;i<=6;i++){const u=i/3-1;top.push([u*sw(.905),.905+.012*(1-u*u),sz(.905,u)]);}B.pipe(top,.0075,6,12);}
  B.ink('body').loft([[.30,.052,.050],[.46,.050,.052],[.70,.044,.050],[.90,.040,.044]].map(([y,w,d])=>{const l=[];for(let i=0;i<=10;i++){const a=i/10*Math.PI;l.push([Math.cos(a)*w,y,sz(y,Math.cos(a)*w/sw(y))+.006-Math.sin(a)*d]);}return l;}),{open:true});
  /* horn, bright trim, and a glovebox behind */
  B.ink('chr');B.turn([0,.735,sz(.735,0)-.045],[0,.10,-1],[[0,.040],[.010,.040],[.014,.034]],18);B.ink('blk').turn([0,.735,sz(.735,0)-.052],[0,.10,-1],[[0,.032],[.002,0]],16);B.ink('chr');for(let k=-2;k<=2;k++)B.cube(0,.735+k*.0125,sz(.735,0)-.058,.058,.004,.006,-.1);
  B.ink('crm').cube(0,.665,-.395,.29,.20,.085,-.10);B.ink('chr').cube(0,.735,-.348,.03,.012,.012);B.ink('body').cube(0,.768,-.392,.296,.012,.092,-.10);
  /* the back end: a bonnet over the works, wider in the middle, tucked in at the tail */
  const L=[[.105,.070,.540,.06,.18,2.6],[.13,.110,.545,.105,.245,2.6],[.22,.145,.560,.130,.235,2.5],[.36,.195,.555,.145,.200,2.3],[.52,.212,.545,.148,.140,2.2],[.68,.190,.530,.140,.085,2.2],[.80,.140,.505,.125,.060,2.2],[.88,.080,.475,.090,.050,2.1],[.905,.02,.460,.02,.02,2]];
  A.ink('body');flShape(A,L,4,30);S.cfg.tail=[0,.55,.45];for(const s of[-1,1]){A.ink('crm');flPatch(A,L,s,(u,v)=>{const z=lerp(.20,.84,u),m=lerp(.565,.485,u*u);return[z,m+(v-.5)*lerp(.18,.05,u)*Math.pow(Math.sin(Math.min(1,u*5+.02)*1.57),.5)];},24,6,.003);A.ink('chr');flLine(A,L,s,[[.185,.565],[.24,.660],[.42,.652],[.64,.592],[.86,.505]],.004,.005);A.ink('chr');flLine(A,L,s,[[.185,.565],[.24,.472],[.42,.462],[.64,.452],[.86,.468]],.004,.005);
    A.ink('blk');for(let k=0;k<6;k++)flLine(A,L,s,[[.30+k*.038,.605-k*.002],[.285+k*.038,.560],[.30+k*.038,.515]],.0065,.006);}
  A.ink('chr');A.pipe([[-.05,.41,.90],[0,.412,.915],[.05,.41,.90]],.008,6,8);
  /* the seat: two-tone, piped */
  const Q=[[.085,.07,.745,.02,.03,3],[.10,.105,.750,.035,.045,3],[.20,.128,.752,.040,.050,3],[.36,.140,.752,.040,.055,3],[.44,.140,.760,.040,.060,3],[.58,.132,.768,.040,.055,3],[.655,.110,.768,.032,.045,3],[.67,.06,.766,.02,.02,3]];
  B.ink('crm');flShape(B,Q,3,26);flPiping(B,Q,.62,'red',.0048);B.ink('red');for(let k=0;k<5;k++)B.pipe([-.8,-.4,0,.4,.8].map(u=>[u*.13,.7945+(k>2?.008:0)-Math.pow(Math.abs(u),4)*.010,.20+k*.095]),.0035,5,10);B.ink('chr').rod([-.13,.70,.13],[.13,.70,.13],.006);
  /* carrier */
  B.ink('chr');for(const s of[-1,1]){B.pipe([[s*.10,.70,.64],[s*.115,.805,.66],[s*.115,.815,.76],[s*.115,.812,.93]],.0075,7,16);B.rod([s*.115,.812,.88],[s*.07,.60,.80],.006);}B.pipe([[-.115,.812,.93],[0,.812,.955],[.115,.812,.93]],.0075,7,12);for(let k=0;k<4;k++)B.rod([-.115,.813,.68+k*.075],[.115,.813,.68+k*.075],.006);
  /* under the skirts: engine, a little silencer, centre stand */
  B.ink('cast').slab([[.18,.36],[.50,.38],[.62,.26],[.58,.17],[.30,.16],[.16,.22]],-.075,-.125,.02);flBarrel(B,[.075,.27,.42],[.155,.29,.36],5,.05,.05,{head:.5});X.ink('iron').turn([.085,.175,.30],[.06,.0,1],[[0,.014],[.02,.045],[.26,.045],[.29,.018],[.30,.016],[.40,.014],[.40,.010]],14);S.cfg.ex=[.09,.175,.46];
  B.ink('chr').rod([.085,.25,.02],[.135,.29,-.02],.006);B.ink('rub').cube(.12,.293,-.03,.05,.014,.05,-.4);
  /* the front: a fat mudguard, trailing links, and lamp and dials in one pressing */
  G.ink('body');flGuard(G,R,fz,R+.050,.078,-.02,2.85,{val:.085,crown:.030,flare:.012,vf:u=>.35+.65*Math.sin(Math.min(1,u*1.25+.05)*Math.PI*.85)});G.ink('chr');G.pipe([.72,.95,1.2,1.45,1.65].map(a=>{const q=flArc(R,fz,R+.088,a);return[0,q[1]+.004,q[2]];}),t=>.012*Math.sin(Math.PI*(t*.9+.05))+.003,7,14);
  F.ink('body').turn([0,.50,-.600],[0,.40,.158],[[0,.030],[.02,.036],[.36,.032],[.40,.032]],14);for(const s of[-1,1]){F.ink('crm').slab([[fz-.02,R+.055],[fz+.03,R+.07],[-.575,.40],[-.565,.33],[-.60,.27],[fz,R-.035]],s*.062,s*.084,.008);F.ink('chr').turn([s*.084,R,fz],[s,0,0],[[0,.026],[.008,.022],[.010,0]],12);F.ink('chr').coil([s*.072,.30,-.585],[s*.072,.45,-.59],.018,.004,6);}
  F.ink('body').turn([0,.88,-.475],[0,.99,.02],[[0,.050],[.03,.044],[.10,.044],[.14,.060]],18);S.H0=[0,1.055,-.565];S.L=flLamp(S.H,.088,.10,'body',{rim:'chr',peak:'chr'});const N=[[-.60,.075,1.055,.075,.075,2],[-.54,.100,1.060,.085,.080,2.2],[-.46,.112,1.075,.070,.080,2.4],[-.38,.100,1.080,.045,.060,2.4],[-.345,.05,1.080,.02,.03,2.2]];Y.ink('body');flShape(Y,N,4,24);for(const s of[-1,1]){Y.ink('body').pipe([[s*.05,1.075,-.43],[s*.15,1.080,-.42],[s*.255,1.083,-.392]],t=>lerp(.042,.021,t),12,14);}
  Y.ink('chr').pipe([[0,1.142,-.60],[0,1.152,-.55],[0,1.150,-.50]],t=>.010*Math.sin(Math.PI*(.1+t*.8)),6,8);
  flPlate(S,.36,.930,-.10);B.ink('chr').turn([0,.475,.893],[0,-.1,1],[[-.02,.034],[.010,.036],[.012,.028]],16);flTailLamp(B.ink('tail'),0,.475,.900,.027);flInds(S,{f:[.170,.965,-.490],r:[.165,.49,.845],in:.3});B.ink('chr');
  S.badge=null;S.word=[.135,.60,-.03];S.script=[0,.835,sz(.80,.62)-.012,.10];
  S.tune={ex:[[[.103,.175,.36],[.115,.175,.52],.0475]],spr:[[[.072,.30,-.585],[.072,.45,-.59],.0215,'F'],[[-.072,.30,-.585],[-.072,.45,-.59],.0215,'F']],fork:[[[0,.52,-.592],[0,.64,-.545],.0375]],drum:[.10,.052,-1],scr:[.10,.090],pod:[-.128,.32,.40,.040]};},

/* 1954: the twin everybody's uncle had */
nightjar(S){const{B,F,T,A,G,X,Y}=S,R=.335,rz=.69,fz=-.735;Object.assign(S.cfg,{R,Rf:R,rz,fz,hp:[.98,-.44],rake:.45,hip:[.93,.41],lean:.17,fpl:-.02,foot:[.215,.405,.09],down:[-.37,.10,.17],grip:{at:[.385,1.145,-.305],dir:[.93,.01,.34]},dash:[1.220,-.420],
    mir:{at:[.42,1.355,-.40],w:.066,h:.066,p:2,from:[.33,1.155,-.36]},lid:[0,1.0,.34],box:[0,.90,.76],tilt:.12});
  S.WF=flWheel(R,.050,{n:20,drum:.092,ds:-1,dc:'alu'});S.WR=flWheel(R,.054,{n:20,drum:.092,ds:-1});
  B.ink('blk');B.rod([0,.985,-.43],[0,.86,.18],.020);B.rod([0,.80,-.40],[0,.36,-.30],.019);B.rod([0,.86,.16],[0,.36,.17],.019);B.turn([0,.76,-.375],[0,.90,-.435],[[0,.030],[.21,.030]],14);
  for(const s of[-1,1]){B.rod([s*.075,.35,-.30],[s*.075,.30,.18],.015);B.rod([s*.06,.36,.17],[s*.105,R,rz],.019,.016);B.rod([s*.05,.85,.20],[s*.105,.82,.60],.014);B.rod([s*.075,.33,.18],[s*.10,.80,.52],.013);
    /* shocks in bright shrouds */
    B.ink('blk').rod([s*.125,.37,.665],[s*.120,.55,.60],.017,.017,12);B.ink('chr').coil([s*.125,.40,.655],[s*.120,.60,.585],.024,.005,7);B.ink('blk').turn([s*.120,.57,.592],[0,.25,-.075],[[0,.030],[.01,.032],[.215,.032],[.235,.020]],16);B.ink('nic').rod([s*.10,R,rz],[s*.145,R,rz],.020,.017,8);B.ink('blk');}
  B.rod([-.10,.80,.56],[.10,.80,.56],.013);
  /* the teardrop */
  const L=[[-.475,.015,.905,.02,.02,2],[-.462,.070,.905,.055,.060,2.2],[-.41,.122,.905,.092,.090,2.3],[-.31,.146,.900,.108,.098,2.45],[-.19,.143,.888,.104,.092,2.45],[-.07,.121,.872,.088,.078,2.35],[.05,.086,.852,.064,.056,2.2],[.13,.048,.838,.036,.034,2],[.155,.01,.834,.01,.01,2]];
  T.ink('body');flShape(T,L,4,34);S.cfg.tank=[0,.89,-.17];const lo=(u,v)=>{const z=lerp(-.425,.030,u),hi=.930-.070*u-.030*Math.sin(u*3.14),bt=.838-.018*u+.020*Math.pow(u*2-1,2);return[z,lerp(bt,hi,.5+(v-.5)*Math.pow(Math.max(0,1-Math.pow(Math.abs(u*2-1),3.2)),.5))];};
  for(const s of[-1,1]){T.ink('chr');flPatch(T,L,s,lo,26,8,.0016);T.ink('gold');const P=[];for(let i=0;i<=11;i++)P.push(lo(i/11,1));flLine(T,L,s,P,.0026,.0032);const P2=[];for(let i=0;i<=11;i++)P2.push(lo(i/11,0));flLine(T,L,s,P2,.0026,.0032);
    /* knee pad */
    T.ink('rub');flPatch(T,L,s,(u,v)=>{const a=u*6.28319;return[-.075+Math.cos(a)*.085*v,.872+Math.sin(a)*.040*v-.10*Math.cos(a)*.085*v];},22,4,(u,v)=>.0045+.010*(1-Math.pow(v,6)));}
  T.ink('chr');T.turn([0,.995,-.27],[0,1,-.08],[[-.02,.040],[.008,.040],[.014,.036],[.022,.030],[.024,0]],20);T.ink('chr');T.pipe([[0,1.004,-.40],[0,1.013,-.31]],.004,5,6);T.pipe([[0,1.000,-.21],[0,.972,-.08],[0,.922,.04]],.0045,5,10);S.badge=[L,-.265,.888,.165,.050];
  /* engine: two pots side by side, pushrod tube between, rocker boxes on top */
  flCase(B,-.105,.10,[[-.12,.375,.110],[-.12,.375,.110],[-.03,.39,.10]],'alu');flBarrel(B,[0,.475,-.105],[0,.655,-.120],8,.135,.085,{head:9,core:'iron',tp:.06});for(const s of[-1,1])flBarrel(B,[s*.068,.655,-.120],[s*.068,.735,-.127],4,.066,.082,{head:-1,hc:'alu',core:'alu'});
  B.ink('alu');for(const z of[-.165,-.085])B.slab([[z-.032,.74],[z+.032,.74],[z+.026,.785],[z-.026,.785]],-.125,.125,.010,1);B.ink('chr');for(const s of[-1,1])for(const z of[-.165,-.085])B.rod([s*.075,.780,z],[s*.075,.797,z],.013,.011,6);B.rod([0,.475,-.20],[0,.735,-.185],.014);
  flCase(B,.10,.135,[[-.12,.355,.070],[-.18,.43,.045],[-.02,.44,.055],[-.03,.36,.070]],'chr');flScrews(B,.135,1,[[-.165,.31],[-.21,.44],[.0,.47],[.02,.33],[-.10,.46]]);flCase(B,-.155,-.10,[[-.12,.365,.090],[.115,.345,.105]],'chr');flScrews(B,-.155,-1,[[-.19,.36],[-.12,.285],[.0,.27],[.11,.26],[.20,.35],[.0,.44]]);
  B.ink('alu').slab([[.02,.45],[.18,.45],[.20,.29],[.02,.27]],-.10,.10,.016);B.ink('chr').turn([.10,.375,.10],[1,0,0],[[0,.062],[.014,.055],[.018,.02],[.018,0]],20);B.ink('alu');for(const s of[-1,1]){B.rod([s*.05,.70,-.045],[s*.05,.695,.035],.021,.021,12);B.rod([s*.05,.665,.015],[s*.05,.725,.015],.024,.022,12);}B.ink('blk').slab([[.05,.755],[.13,.75],[.13,.62],[.05,.64]],-.09,.09,.012,1);
  /* two pipes, two cigars */
  for(const s of[-1,1]){B.ink('chr').turn([s*.075,.69,-.195],[s*.15,-.10,-1],[[0,.030],[.016,.030],[.020,.022]],12);B.ink('chr').pipe([[s*.075,.69,-.20],[s*.10,.62,-.31],[s*.125,.45,-.345],[s*.150,.315,-.24],[s*.155,.275,-.06],[s*.158,.275,.18],[s*.160,.285,.30]],.0195,10,30);X.ink('chr').turn([s*.160,.285,.28],[s*.01,.055,1],[[0,.020],[.04,.028],[.12,.045],[.40,.047],[.52,.038],[.58,.020],[.60,.018],[.60,.013],[.57,.010]],20);B.ink('blk').rod([s*.13,.33,.52],[s*.105,.40,.55],.007);}S.cfg.ex=[0,.31,.58];
  /* side panels and seat */
  for(const s of[-1,1]){B.ink('body').slab([[.17,.76],[.40,.77],[.47,.70],[.38,.50],[.22,.47]],s*.045,s*.112,.018);B.ink('gold').pipe([[s*.1125,.735,.22],[s*.1125,.735,.38],[s*.1125,.69,.42],[s*.1125,.54,.35],[s*.1125,.51,.24],[s*.1125,.735,.22]],.0022,4,30);B.ink('chr').turn([s*.112,.63,.30],[s,0,0],[[0,.014],[.006,.012],[.007,0]],12);}
  const Q=[[.11,.05,.828,.02,.02,3],[.125,.090,.832,.034,.035,3],[.25,.128,.830,.038,.046,3.2],[.42,.140,.834,.038,.050,3.2],[.50,.142,.846,.040,.056,3.2],[.68,.136,.852,.040,.052,3.2],[.80,.112,.850,.034,.044,3],[.82,.05,.848,.02,.02,3]];B.ink('vin');flShape(B,Q,3,26);flPiping(B,Q,.62,'pipe',.0045);B.ink('chr');for(const s of[-1,1])B.pipe(Q.slice(1,7).map(q=>[s*(q[1]+.002),q[2]-q[4]*.62,q[0]]),.0045,5,24);B.ink('vin').pipe([[-.136,.80,.455],[-.12,.872,.455],[0,.878,.455],[.12,.872,.455],[.136,.80,.455]],.006,6,18);
  flPegs(S,.195,.285,.085,.10);B.ink('chr').pipe([[.135,.33,.09],[.17,.325,.0],[.175,.33,-.05]],.007,7);B.pipe([[-.155,.29,.09],[-.17,.30,.0],[-.175,.31,-.05]],.007,7);B.ink('rub').rod([.155,.332,-.05],[.215,.332,-.05],.012);B.ink('chr').pipe([[.135,.40,.12],[.175,.42,.14],[.185,.60,.17]],.009,7);B.ink('rub').rod([.17,.60,.17],[.245,.60,.17],.013);
  /* mudguards, grab rail, carrier */
  A.ink('body');flGuard(A,R,rz,R+.034,.078,.95,3.20,{val:.040,crown:.018,flare:.010});A.ink('gold');for(const e of[-.022,.022])A.pipe([1.35,1.8,2.2,2.6,2.95].map(a=>{const q=flArc(R,rz,R+.0515,a);return[e,q[1],q[2]];}),.0024,4,20);S.cfg.tail=[0,.65,rz];B.ink('chr');for(const s of[-1,1]){B.pipe([[s*.105,.80,.58],[s*.118,.835,.72],[s*.118,.88,.80],[s*.118,.882,.96]],.0085,7,18);const q=flArc(R,rz,R+.03,2.55);B.rod([s*.075,q[1],q[2]],[s*.12,R,rz],.007);B.rod([s*.118,.88,.93],[s*.070,.70,.93],.007);}B.pipe([[-.118,.882,.96],[0,.882,.985],[.118,.882,.96]],.0085,7,12);for(let k=0;k<4;k++)B.rod([-.118,.883,.80+k*.05],[.118,.883,.80+k*.05],.006);
  G.ink('body');flGuard(G,R,fz,R+.030,.068,.55,2.95,{val:.034,crown:.016,flare:.010});G.ink('gold');for(const e of[-.018,.018])G.pipe([.7,1.2,1.7,2.2,2.8].map(a=>{const q=flArc(R,fz,R+.0445,a);return[e,q[1],q[2]];}),.0022,4,20);F.ink('chr');for(const a of[2.5])for(const s of[-1,1]){const q=flArc(R,fz,R+.026,a);F.rod([s*.085,R,fz],[s*.066,q[1],q[2]],.006);}
  /* forks: black shrouds, bright sliders */
  for(const s of[-1,1]){const at=t=>[s*.095,lerp(.955,R,t),lerp(-.485,fz,t)];F.ink('alu').rod(at(.60),at(1.0),.026,.028,14);F.ink('blk').turn(at(.08),[0,-.62,-.25],[[0,.034],[.30,.034],[.32,.030],[.335,.027]],16);F.ink('chr').turn(at(.52),[0,-.62,-.25],[[0,.0355],[.03,.0355]],16);F.ink('nic').rod([s*.08,R,fz],[s*.128,R,fz],.017,.014);}F.ink('blk').slab([[-.44,.815],[-.52,.79],[-.53,.755],[-.44,.775]],-.12,.12,.010);
  /* lamp faired into the top of the forks */
  F.ink('body');flShape(F,[[-.665,.104,1.02,.104,.104,2],[-.62,.112,1.02,.108,.110,2.1],[-.56,.122,1.015,.100,.115,2.3],[-.48,.128,.99,.080,.120,2.5],[-.41,.105,.975,.05,.09,2.3],[-.385,.05,.97,.02,.03,2]],4,26);S.H0=[0,1.02,-.655];S.L=flLamp(S.H,.104,.03,'chr',{rim:'chr'});
  flBars(S,S.cfg.grip,[[0,1.105,-.440],[.09,1.107,-.440],[.18,1.130,-.430],[.27,1.145,-.375]],.0125);Y.ink('blk').rod([0,1.03,-.45],[0,1.13,-.460],.030,.040,14);Y.ink('chr');for(const s of[-1,1])Y.rod([s*.045,1.045,-.445],[s*.045,1.11,-.440],.014);
  Y.ink('blk');for(const s of[-1,1])Y.pipe([[s*.28,1.13,-.42],[s*.20,1.09,-.52],[s*.10,.98,-.53]],.0045,5,12);
  flPlate(S,.555,1.048,.14);B.ink('chr').turn([0,.670,.935],[0,.06,1],[[-.06,.034],[.010,.038],[.012,.030]],16);flTailLamp(B.ink('tail'),0,.671,.946,.029);flInds(S,{f:[.185,.965,-.60],r:[.155,.670,.930],in:.55});B.ink('chr').rod([-.10,.670,.930],[.10,.670,.930],.006);
  S.tune={ex:[-1,1].map(s=>[[s*.1615,.292,.41],[s*.165,.306,.67],.050]),spr:[-1,1].map(s=>[[s*.120,.57,.592],[s*.1185,.78,.529],.0345]),fork:[-1,1].map(s=>[[s*.095,.563,-.638],[s*.095,.42,-.700],.0295]),drum:[.105,.055,-1],scr:[.16,.13],pod:[.05,.695,.10,.040],two:1};},

/* 1964: long, low and in a rush */
firecrest(S){const{B,F,T,A,G,X,Y}=S,R=.330,rz=.70,fz=-.715;Object.assign(S.cfg,{R,Rf:R,rz,fz,hp:[.93,-.455],rake:.42,hip:[.905,.50],lean:.62,fpl:.33,foot:[.205,.475,.36],down:[-.36,.10,.30],grip:{at:[.335,1.040,-.475],dir:[.93,-.10,.28],pitch:-.06},dash:[1.125,-.520],
    mir:{at:[.41,1.265,-.555],w:.060,h:.060,p:2,from:[.30,1.045,-.50]},lid:[0,.965,.42],box:[0,.955,.80],tilt:.12});
  S.WF=flWheel(R,.050,{n:20,rim:'sil',drum:.112,ds:-1,dc:'alu'});S.WR=flWheel(R,.055,{n:20,rim:'sil',drum:.092,ds:-1,dc:'alu'});
  /* featherweight frame: two loops */
  B.ink('blk');for(const s of[-1,1]){B.pipe([[s*.03,.945,-.43],[s*.085,.80,-.30],[s*.095,.755,.0],[s*.10,.745,.22],[s*.10,.62,.31],[s*.095,.38,.28],[s*.085,.30,.10],[s*.085,.305,-.20],[s*.07,.45,-.36],[s*.03,.76,-.40]],.0165,8,46);B.rod([s*.10,.745,.20],[s*.105,.795,.80],.012);B.rod([s*.10,.37,.27],[s*.105,R,rz],.018,.016);B.rod([s*.10,.55,.31],[s*.105,.77,.58],.011);
    B.ink('blk').rod([s*.128,.37,.67],[s*.122,.74,.56],.013);B.ink('chr').coil([s*.128,.42,.655],[s*.123,.70,.572],.027,.0062,9);B.ink('nic').rod([s*.10,R,rz],[s*.14,R,rz],.020,.016,6);B.ink('blk');}B.turn([0,.72,-.375],[0,.90,-.40],[[0,.030],[.23,.030]],14);
  /* long tank with elbows and knees cut out of it, a strap down the middle */
  const L=[[-.445,.02,.865,.02,.02,3],[-.43,.105,.865,.072,.060,3],[-.38,.142,.868,.092,.078,3.2],[-.27,.152,.868,.098,.084,3.2],[-.15,.146,.862,.096,.080,3],[-.04,.118,.854,.088,.070,2.8],[.08,.098,.844,.076,.060,2.7],[.17,.090,.836,.064,.052,2.8],[.195,.04,.832,.03,.03,3]];
  T.ink('body');flShape(T,L,4,34);S.cfg.tank=[0,.86,-.12];T.ink('sil');for(const s of[-1,1])flPatch(T,L,s,(u,v)=>{const z=lerp(-.40,.175,u);return[z,lerp(.800,.848-.024*u+.020*Math.sin(u*3),v)];},24,3,.0018);T.ink('crm');for(const s of[-1,1])flLine(T,L,s,[[-.40,.852],[-.25,.866],[-.05,.850],[.175,.828]],.0040,.0028);
  T.ink('blk');T.pipe([[0,.918,-.435],[0,.964,-.36],[0,.970,-.25],[0,.955,-.10],[0,.928,.06],[0,.902,.17]],.0085,6,24);T.ink('chr');T.turn([0,.962,-.255],[0,1,-.02],[[-.01,.046],[.012,.046],[.016,.040],[.026,.036],[.028,0]],20);T.rod([-.030,.990,-.255],[.030,.990,-.255],.006);T.cube(0,.972,-.13,.022,.010,.030);S.badge=[L,-.255,.905,.155,.044];
  /* engine */
  flCase(B,-.105,.10,[[-.115,.385,.115],[-.115,.385,.115],[-.02,.40,.10]],'alu');flBarrel(B,[0,.49,-.10],[0,.655,-.125],9,.142,.092,{head:-1,hc:'alu',core:'cast'});for(const s of[-1,1])flBarrel(B,[s*.072,.655,-.125],[s*.072,.735,-.135],4,.070,.090,{head:-1,hc:'alu',core:'alu'});B.ink('chr');for(const z of[-.180,-.092])B.slab([[z-.034,.738],[z+.034,.738],[z+.026,.780],[z-.026,.780]],-.128,.128,.012,1);
  flCase(B,.10,.140,[[-.115,.365,.072],[-.19,.45,.050],[.0,.455,.060],[.0,.37,.070]],'chr');flScrews(B,.14,1,[[-.165,.32],[-.225,.46],[.035,.49],[.045,.35],[-.09,.485]]);flCase(B,-.155,-.10,[[-.115,.375,.092],[.125,.355,.105]],'chr');flScrews(B,-.155,-1,[[-.19,.37],[-.11,.295],[.02,.275],[.12,.265],[.21,.36],[.0,.45]]);B.ink('alu').slab([[.03,.46],[.19,.46],[.21,.30],[.03,.28]],-.10,.10,.016);
  for(const s of[-1,1]){B.ink('alu').rod([s*.062,.71,-.04],[s*.062,.705,.045],.023,.023,12);B.rod([s*.062,.665,.02],[s*.062,.74,.02],.026,.024,12);B.ink('chr').turn([s*.062,.705,.05],[0,0,1],[[0,.022],[.02,.024],[.075,.040],[.080,.042],[.074,.034]],18);}
  B.ink('alu').slab([[.13,.70],[.28,.70],[.28,.50],[.15,.50]],-.075,.075,.014);B.ink('blk').turn([0,.60,.205],[1,0,0],[[-.095,.0],[-.095,.05],[.095,.05],[.095,0]],16);
  /* swept-back pipes into megaphones */
  for(const s of[-1,1]){B.ink('chr').turn([s*.075,.685,-.215],[s*.10,-.05,-1],[[0,.034],[.018,.034],[.022,.024]],12);B.ink('chr').pipe([[s*.075,.685,-.22],[s*.10,.63,-.325],[s*.140,.50,-.325],[s*.165,.40,-.20],[s*.170,.335,-.02],[s*.172,.315,.16],[s*.172,.325,.30]],.0215,10,30);X.ink('blk').turn([s*.172,.325,.28],[s*.02,.09,1],[[0,.022],[.03,.028],[.44,.052],[.46,.054],[.46,.046],[.40,.040]],20);X.ink('chr').turn([s*.1725,.327,.30],[s*.02,.09,1],[[0,.029],[.018,.031]],16);B.ink('blk').rod([s*.17,.36,.56],[s*.115,.47,.45],.007);}S.cfg.ex=[0,.345,.50];
  /* single seat with a hump, race plate on the side */
  B.ink('vin');flShape(B,[[.17,.06,.826,.015,.02,3],[.185,.095,.828,.024,.035,3],[.32,.128,.824,.026,.040,3.2],[.50,.140,.826,.030,.044,3.2],[.585,.138,.846,.048,.052,3],[.605,.10,.86,.05,.05,3]],3,26);B.ink('red');for(let k=0;k<6;k++)B.pipe([-1,-.5,0,.5,1].map(u=>[u*.108,.8545-Math.pow(Math.abs(u),4)*.008+(k>4?.010:0),.235+k*.052]),.0030,5,10);
  const M=[[.565,.05,.850,.03,.03,3],[.58,.128,.850,.075,.045,3],[.66,.128,.862,.088,.050,2.8],[.76,.112,.866,.074,.048,2.6],[.86,.080,.862,.046,.034,2.4],[.895,.03,.860,.015,.012,2]];A.ink('body');flShape(A,M,4,28);S.cfg.tail=[0,.86,.72];for(const s of[-1,1]){A.ink('crm');flPatch(A,M,s,(u,v)=>{const a=u*6.28319;return[.70+Math.cos(a)*.052*v,.868+Math.sin(a)*.044*v];},20,3,.003);}
  /* rear-sets */
  for(const s of[-1,1]){B.ink('alu').slab([[.28,.40],[.38,.42],[.41,.36],[.30,.33]],s*.108,s*.122,.004,1);B.ink('blk').rod([s*.12,.355,.37],[s*.15,.355,.37],.011);B.ink('rub').rod([s*.148,.355,.37],[s*.245,.355,.37],.016);B.ink('alu').pipe([[s*.13,.37,.34],[s*.165,.385,.25],[s*.17,.39,.20]],.007,7);B.ink('rub').rod([s*.150,.39,.20],[s*.205,.39,.20],.011);}
  /* short alloy guards and a spindly carrier on the hump */
  A.ink('body');flGuard(A,R,rz,R+.030,.070,1.05,2.62,{val:.022,crown:.012});B.ink('chr');for(const s of[-1,1]){const q=flArc(R,rz,R+.026,2.45);B.rod([s*.068,q[1],q[2]],[s*.12,R,rz],.006);B.pipe([[s*.105,.80,.60],[s*.135,.88,.62],[s*.120,.938,.66],[s*.115,.940,.94]],.0070,6,16);B.rod([s*.115,.940,.92],[s*.10,.80,.82],.006);}for(let k=0;k<5;k++)B.rod([-.115,.940,.67+k*.067],[.115,.940,.67+k*.067],.0055);
  G.ink('body');flGuard(G,R,fz,R+.026,.062,.85,2.60,{val:.020,crown:.012});F.ink('chr');for(const a of[1.0,2.5])for(const s of[-1,1]){const q=flArc(R,fz,R+.022,a);F.rod([s*.078,R+.05,fz+.022],[s*.060,q[1],q[2]],.005);}
  for(const s of[-1,1]){const at=t=>[s*.098,lerp(.985,R,t),lerp(-.480,fz,t)];F.ink('chr').rod(at(0),at(.62),.0185,.0185,12);F.ink('alu').rod(at(.56),at(1),.027,.029,14);F.ink('blk').turn(at(.46),[0,-.655,-.235],[[0,.024],[.012,.029],[.020,.023],[.032,.029],[.040,.023],[.052,.030],[.062,.024],[.075,.031]],14);F.ink('nic').rod([s*.08,R,fz],[s*.132,R,fz],.018,.014);}F.ink('alu').slab([[-.43,.805],[-.545,.79],[-.555,.760],[-.44,.770]],-.125,.125,.010);F.slab([[-.44,.955],[-.505,.945],[-.510,.925],[-.44,.935]],-.125,.125,.008);
  F.ink('alu').slab([[fz+.01,R+.10],[fz+.05,R+.02],[-.655,R+.16],[-.655,R+.20]],-.092,-.082,.003,1);
  S.H0=[0,.985,-.650];S.L=flLamp(S.H,.098,.13,'body',{rim:'chr'});F.ink('blk');for(const s of[-1,1])F.pipe([[s*.10,.90,-.53],[s*.108,.93,-.58],[s*.100,.985,-.65]],.008,6,10);
  /* clip-ons: each bar grows straight out of a fork leg */
  Y.ink('blk');for(const s of[-1,1]){Y.turn([s*.098,1.000,-.476],[0,.94,.36],[[0,.032],[.028,.032]],14);Y.ink('chr');const m=gripMat(s,S.cfg.grip.at,S.cfg.grip.dir,-.06),v=new THREE.Vector3(s*.40,.106,.131).applyMatrix4(m);Y.pipe([[s*.105,1.015,-.505],[s*.20,1.050,-.515],[v.x,v.y,v.z]],.0125,9,14);Y.ink('blk');}Y.ink('alu').slab([[-.44,1.012],[-.52,.998],[-.545,1.03],[-.46,1.042]],-.12,.12,.006,1);Y.ink('chr').rod([0,1.02,-.45],[0,1.045,-.44],.020,.016,12);
  flPlate(S,.62,1.007,.32);B.ink('blk').rod([0,.80,.86],[0,.62,.965],.012);flTailLamp(B.ink('tail'),0,.725,.935,.027);flInds(S,{f:[.180,.955,-.60],r:[.145,.765,.895],in:.55});B.ink('chr').rod([-.08,.765,.895],[.08,.765,.895],.006);
  S.tune={ex:[-1,1].map(s=>[[s*.1745,.340,.44],[s*.180,.362,.70],.053]),spr:[-1,1].map(s=>[[s*.1275,.46,.645],[s*.1235,.68,.578],.0335]),fork:[-1,1].map(s=>[[s*.098,.60,-.618],[s*.098,.44,-.677],.0305]),drum:[.122,.055,-1],scr:[.12,.095],pod:[.062,.705,.135,.044],two:1};},

/* 1938: the big single with a chair on the left */
packhorse(S){const{B,F,T,A,G,X,Y}=S,R=.340,rz=.69,fz=-.755;Object.assign(S.cfg,{R,Rf:R,rz,fz,hp:[.97,-.45],rake:.42,hip:[.915,.40],lean:.12,fpl:-.02,foot:[.21,.395,.05],down:null,grip:{at:[.395,1.140,-.300],dir:[.92,-.01,.38]},dash:[1.205,-.440],
    mir:{at:[.42,1.345,-.41],w:.064,h:.064,p:2,from:[.33,1.15,-.36]},lid:[0,.975,.36],box:[-.90,.595,.30],tilt:0,chair:1});
  S.WF=flWheel(R,.050,{rim:'blk',n:20,drum:.085,ds:-1});S.WR=flWheel(R,.054,{rim:'blk',n:20,drum:.092,ds:-1});
  B.ink('blk');B.rod([0,.98,-.43],[0,.83,.24],.020);B.rod([0,.78,-.40],[0,.33,-.31],.019);B.rod([0,.84,.23],[0,.33,.16],.018);B.turn([0,.74,-.375],[0,.90,-.43],[[0,.030],[.23,.030]],14);
  for(const s of[-1,1]){B.rod([s*.06,.325,-.30],[s*.06,.295,.17],.015);B.rod([s*.055,.33,.15],[s*.095,R,rz],.014);B.rod([s*.045,.82,.25],[s*.095,R+.02,rz],.013);B.ink('nic').rod([s*.09,R,rz],[s*.135,R,rz],.020,.016,8);B.ink('blk');}
  /* saddle tank: deep, square-shouldered, with cream flashes */
  const L=[[-.435,.02,.880,.02,.02,2.6],[-.42,.085,.880,.062,.070,2.8],[-.36,.128,.880,.088,.095,3],[-.24,.140,.870,.096,.102,3.1],[-.10,.132,.855,.092,.096,3],[.04,.108,.838,.076,.080,2.8],[.15,.070,.820,.050,.050,2.5],[.18,.02,.812,.015,.015,2]];
  T.ink('body');flShape(T,L,4,34);S.cfg.tank=[0,.86,-.14];for(const s of[-1,1]){T.ink('crm');flPatch(T,L,s,(u,v)=>{const z=lerp(-.395,.10,u),m=lerp(.880,.832,u),w=.080*Math.pow(1-u,.8)+.010;return[z,m+(v-.5)*w*Math.pow(Math.min(1,u*6+.05),.5)];},24,5,.0018);T.ink('gold');flLine(T,L,s,[[-.395,.880],[-.36,.922],[-.2,.910],[.0,.868],[.105,.832],[.0,.828],[-.2,.828],[-.36,.838],[-.395,.880]],.0022,.003);}
  T.ink('chr');T.turn([0,.962,-.27],[0,1,-.03],[[-.01,.036],[.012,.036],[.018,.030],[.024,0]],18);T.turn([0,.925,-.02],[0,1,.10],[[-.01,.022],[.014,.022],[.018,0]],14);S.badge=[L,-.205,.872,.19,.052];
  /* a proper lump of a single */
  flCase(B,-.095,.080,[[-.09,.375,.125],[-.09,.375,.125],[.02,.37,.10]],'cast');flBarrel(B,[0,.47,-.105],[0,.735,-.14],12,.098,.100,{head:.66,hc:'alu',core:'iron',hw:1.10,tp:.06});B.ink('alu').slab([[-.215,.735],[-.060,.750],[-.075,.785],[-.195,.772]],-.055,.075,.014,1);
  B.ink('chr');for(const z of[-.125,-.055])B.rod([.092,.46,z],[.070,.735,z-.030],.0105,.0105,10);flCase(B,.080,.120,[[-.09,.375,.080],[-.24,.42,.040],[-.10,.465,.050],[.0,.40,.050]],'alu');flScrews(B,.120,1,[[-.15,.345],[-.245,.45],[-.05,.30],[-.01,.44],[-.13,.475]]);
  B.ink('blk').rod([-.05,.445,-.255],[.055,.445,-.255],.040,.040,14);B.ink('brs').rod([.0,.66,-.045],[.0,.65,.07],.024,.024,12);B.rod([.0,.61,.04],[.0,.705,.04],.028,.024,12);B.ink('nic').turn([0,.65,.07],[0,0,1],[[0,.026],[.02,.038],[.045,.038],[.047,0]],14);
  B.ink('cast').slab([[.02,.44],[.18,.44],[.20,.30],[.02,.27]],-.080,.080,.015);flCase(B,-.135,-.092,[[-.09,.365,.085],[.11,.345,.100]],'blk');flScrews(B,-.135,-1,[[-.155,.37],[-.09,.295],[.02,.270],[.11,.262],[.19,.35],[.02,.435]]);B.ink('blk').slab([[.10,.455],[rz,.435],[rz+.07,.40],[rz,.385],[.10,.41]],-.115,-.075,.004,1);
  B.ink('chr').turn([.03,.695,-.20],[.12,-.06,-1],[[0,.040],[.020,.040],[.024,.028]],12);B.pipe([[.03,.695,-.205],[.06,.62,-.33],[.110,.43,-.345],[.150,.285,-.22],[.155,.262,.0],[.155,.268,.22]],.0215,10,28);X.ink('chr').turn([.155,.268,.20],[0,.03,1],[[0,.022],[.05,.046],[.09,.050],[.42,.050],[.50,.030],[.56,.022],[.56,.016]],20);S.cfg.ex=[.155,.278,.46];B.ink('blk').rod([.115,.30,.48],[.10,.335,.62],.007);
  flSaddle(S,[[.115,.010,.840,.006,.012,2],[.13,.040,.844,.016,.026,2.3],[.23,.060,.845,.020,.034,2.4],[.33,.108,.848,.024,.044,2.6],[.43,.150,.857,.030,.046,2.8],[.51,.154,.866,.032,.044,2.8],[.555,.124,.870,.026,.034,2.5],[.57,.05,.870,.01,.014,2]],'lea',[.088,.735,.495,.822]);B.ink('blk').rod([-.088,.725,.495],[.088,.725,.495],.011);B.rod([0,.80,.27],[0,.725,.495],.011);
  /* pillion pad and grab */
  B.ink('lea');flShape(B,[[.62,.05,.795,.015,.02,3],[.635,.095,.798,.025,.03,3],[.75,.105,.800,.028,.032,3],[.86,.095,.798,.025,.03,3],[.875,.05,.795,.015,.02,3]],3,22);B.ink('blk').cube(0,.763,.75,.16,.012,.22);
  B.ink('body').slab([[.27,.66],[.44,.66],[.44,.48],[.27,.50]],.055,.118,.014,1);B.ink('nic').cube(.121,.60,.355,.008,.022,.018);flPegs(S,.20,.272,.045,.11);B.ink('nic').pipe([[.125,.33,.05],[.17,.32,-.03],[.178,.33,-.08]],.007,7);B.ink('rub').rod([.158,.332,-.08],[.215,.332,-.08],.012);B.ink('nic').pipe([[.10,.40,.13],[.155,.42,.15],[.165,.60,.19]],.009,7);B.ink('rub').rod([.15,.60,.19],[.225,.60,.19],.013);
  A.ink('body');flGuard(A,R,rz,R+.034,.080,.70,3.30,{val:.045,crown:.016});S.cfg.tail=[0,.66,rz];A.ink('crm');for(const e of[-.026,.026])A.pipe([1.0,1.5,2.0,2.5,3.1].map(a=>{const q=flArc(R,rz,R+.0495,a);return[e,q[1],q[2]];}),.0026,4,20);B.ink('blk');for(const a of[2.3,3.0])for(const s of[-1,1]){const q=flArc(R,rz,R+.026,a);B.rod([s*.10,R,rz],[s*.078,q[1],q[2]],.006);}
  G.ink('body');flGuard(G,R,fz,R+.032,.074,.45,3.12,{val:.040,crown:.016});G.ink('crm');for(const e of[-.024,.024])G.pipe([.6,1.2,1.8,2.4,3.0].map(a=>{const q=flArc(R,fz,R+.0475,a);return[e,q[1],q[2]];}),.0024,4,20);
  /* links and a pair of fat springs; blades in black */
  for(const s of[-1,1]){F.ink('blk').pipe([[s*.080,.96,-.475],[s*.086,.70,-.585],[s*.090,.42,-.655],[s*.092,.325,-.655]],.0175,9,18);F.ink('nic').slab([[-.665,.350],[-.640,.315],[fz-.01,R-.025],[fz-.01,R+.025]],s*.086,s*.104,.004,1);F.ink('chr').coil([s*.098,R+.02,fz+.030],[s*.092,.62,-.640],.024,.0065,8);F.ink('blk').turn([s*.092,.61,-.642],[0,.95,.35],[[0,.030],[.012,.032],[.10,.030],[.11,.018]],14);F.ink('nic').rod([s*.08,R,fz],[s*.128,R,fz],.018,.014);}F.ink('blk').slab([[-.44,.80],[-.55,.775],[-.555,.745],[-.44,.765]],-.105,.105,.010);F.slab([[-.43,.965],[-.505,.955],[-.505,.935],[-.43,.94]],-.105,.105,.008);
  S.H0=[0,.995,-.645];S.L=flLamp(S.H,.110,.13,'blk',{rim:'chr'});F.ink('blk');for(const s of[-1,1])F.pipe([[s*.082,.92,-.50],[s*.116,.945,-.57],[s*.112,.995,-.645]],.0085,6,10);
  flBars(S,S.cfg.grip,[[0,1.075,-.440],[.07,1.078,-.440],[.17,1.120,-.440],[.27,1.142,-.385]],.0125);for(const s of[-1,1])Y.ink('nic').rod([s*.05,.965,-.455],[s*.05,1.082,-.440],.013);Y.ink('nic').rod([0,1.0,-.42],[0,1.045,-.41],.028,.020,14);
  /* ---- the chair: a boat on its own wheel ---- */
  const cx=-.90,C=[[-.80,.02,.46,.02,.02,2],[-.77,.10,.46,.09,.10,2.1],[-.68,.17,.465,.135,.165,2.3],[-.50,.225,.475,.155,.205,2.6],[-.25,.245,.485,.155,.215,2.9],[.05,.250,.495,.155,.215,3],[.35,.245,.505,.170,.215,3],[.60,.225,.520,.190,.200,2.8],[.78,.175,.530,.170,.170,2.5],[.90,.10,.535,.11,.11,2.2],[.935,.02,.535,.02,.02,2]];
  const M=flMore(C,4),arc=(r,a)=>{const c=Math.cos(a),s=Math.sin(a),e=2/r[5];return[cx+Math.sign(c)*Math.pow(Math.abs(c),e)*r[1],r[2]+Math.sign(s)*Math.pow(Math.abs(s),e)*(s>0?r[3]:r[4]),r[0]];},span=(r,a0,a1,n)=>{const l=[];for(let i=0;i<=n;i++)l.push(arc(r,lerp(a0,a1,i/n)));return l;};
  /* hull, decks fore and aft, and sides rising to the cockpit edge */
  const E=.95,K0=M.filter(r=>r[0]<=-.12),K1=M.filter(r=>r[0]>=.52),mid=M.filter(r=>r[0]>=K0[K0.length-1][0]&&r[0]<=K1[0][0]);
  B.ink('body');B.loft(M.map(r=>span(r,Math.PI,Math.PI*2,30)),{open:true});for(const K of[K0,K1])B.loft(K.map(r=>span(r,0,Math.PI,24)),{open:true});B.loft(mid.map(r=>span(r,0,E,6)),{open:true});B.loft(mid.map(r=>span(r,Math.PI-E,Math.PI,6)),{open:true});
  {const top=r=>arc(r,Math.PI/2),few=l=>l.filter((_,i)=>i%3===0||i===l.length-1),a0=K0[K0.length-1],a1=K1[0];B.ink('lea');for(const s of[0,1])B.pipe(few(mid.map(r=>arc(r,s?Math.PI-E:E))),.0125,8,40);for(const r of[a0,a1])B.pipe([E,1.25,1.57,1.89,Math.PI-E].map(a=>arc(r,a)),.0125,8,20);}
  B.ink('mat').loft(mid.map(r=>[[cx-r[1]*.9,.375,r[0]],[cx+r[1]*.9,.375,r[0]]]),{open:true});B.ink('tan');flShape(B,[[.02,.06,.40,.02,.02,3],[.04,.185,.405,.045,.04,3.5],[.30,.195,.40,.045,.04,3.5],[.44,.19,.42,.05,.05,3.5],[.46,.06,.42,.02,.02,3]],2,22,cx);B.loft([[.43,.41],[.47,.58],[.495,.665],[.53,.675]].map(([z,y])=>[-1,-.5,0,.5,1].map(u=>[cx+u*.20,y,z+.02*u*u])),{open:true});
  const side={loft:(G,o)=>B.loft(G.map(r=>r.map(q=>[cx+q[0],q[1],q[2]])),o)};for(const s of[-1,1]){B.ink('chr');flLine(side,C,s,[[-.72,.475],[-.45,.492],[0,.512],[.45,.528],[.84,.548]],.0045,.003);B.ink('crm');flLine(side,C,s,[[-.70,.455],[-.45,.470],[0,.490],[.45,.506],[.82,.526]],.0035,.003);}
  /* its screen, lamp, wheel and guard, and the tubes that hold on to the bike */
  B.ink('chr').pipe([[cx-.205,.62,-.135],[cx-.185,.80,-.075],[cx-.10,.835,-.085],[cx,.842,-.09],[cx+.10,.835,-.085],[cx+.185,.80,-.075],[cx+.205,.62,-.135]],.0075,6,30);S.panes.push([[cx-.195,.63,-.133],[cx+.195,.63,-.133],[cx+.18,.80,-.078],[cx,.838,-.09],[cx-.18,.80,-.078]]);
  B.ink('chr').turn([cx-.20,.66,-.44],[0,0,-1],[[-.05,.004],[-.035,.026],[0,.040],[.008,.043],[.012,.038]],18);B.ink('lens').turn([cx-.20,.66,-.44],[0,0,-1],[[.010,.037],[.016,.02],[.018,0]],16);B.ink('blk').rod([cx-.20,.59,-.42],[cx-.20,.63,-.43],.008);
  B.in(new THREE.Matrix4().setPosition(-1.255,.32,.20),()=>B.weld(flWheel(.32,.048,{rim:'blk',n:18})));B.ink('body').in(new THREE.Matrix4().setPosition(-1.255,0,0),()=>flGuard(B,.32,.20,.355,.085,.10,3.04,{val:.055,crown:.016}));
  B.ink('blk');B.rod([-1.255,.32,.20],[-1.12,.32,.20],.020);for(const z of[-.42,.42])B.rod([-1.14,.245,z],[-.06,.28,z>0?.16:-.28],.017);B.rod([-1.14,.245,-.42],[-1.14,.245,.62],.017);B.rod([-.655,.245,-.42],[-.655,.245,.62],.017);B.rod([-.655,.25,-.38],[-.02,.74,-.385],.013);B.rod([-.655,.25,.55],[-.05,.70,.42],.013);B.rod([-1.14,.245,.62],[-.655,.245,.62],.017);for(const z of[-.36,.52])for(const x of[-1.10,-.70])B.ink('nic').coil([x,.250,z],[x,.315,z],.026,.006,3);
  B.ink('tail').turn([-1.255,.50,.545],[0,.1,1],[[0,.020],[.014,.022],[.022,.012],[.024,0]],12);B.ink('blk').cube(-1.255,.50,.535,.05,.05,.02);
  flPlate(S,.53,1.062,.12);B.ink('nic').turn([0,.650,.960],[0,.06,1],[[-.05,.030],[.008,.034],[.010,.026]],14);flTailLamp(B.ink('tail'),0,.650,.968,.026);flInds(S,{f:[.180,.985,-.61],r:[.145,.650,.950],in:.5,stalk:'blk',cup:'nic'});B.ink('blk').rod([-.09,.650,.950],[.09,.650,.950],.006);
  S.tune={ex:[[[.155,.273,.32],[.155,.281,.58],.053]],spr:[-1,1].map(s=>[[s*.097,.40,-.710],[s*.093,.60,-.645],.0305,'F']),fork:[-1,1].map(s=>[[s*.086,.70,-.585],[s*.0885,.55,-.624],.0205]),drum:[.095,.055,-1],scr:[.12,.085],pod:[0,.65,.12,.044]};},

/* 1949: the armchair */
wayfarer(S){const{B,F,T,A,G,X,Y}=S,R=.340,rz=.80,fz=-.83;Object.assign(S.cfg,{R,Rf:R,rz,fz,hp:[.98,-.47],rake:.50,hip:[.900,.45],lean:.02,fpl:-.06,foot:[.27,.355,-.16],down:[-.40,.10,.10],grip:{at:[.425,1.155,-.245],dir:[.86,-.04,.50]},dash:[1.195,-.400],
    mir:{at:[.45,1.345,-.36],w:.072,h:.060,p:2.4,from:[.36,1.165,-.33]},lid:[0,.955,.42],box:[0,.905,.90],tilt:.11});
  S.WF=flWheel(R,.062,{n:20,wall:1,drum:.105,ds:-1,dc:'blk'});S.WR=flWheel(R,.066,{n:20,wall:1,drum:.105,ds:-1,dc:'blk'});
  B.ink('blk');B.rod([0,.98,-.45],[0,.80,.26],.022);for(const s of[-1,1]){B.pipe([[s*.02,.80,-.42],[s*.07,.55,-.40],[s*.085,.27,-.30],[s*.09,.235,.0],[s*.095,.26,.28],[s*.11,R,rz]],.018,8,30);B.rod([s*.04,.80,.26],[s*.11,R+.03,rz],.016);B.ink('nic').rod([s*.10,R,rz],[s*.155,R,rz],.022,.018,8);B.ink('blk');B.turn([s*.125,.46,rz-.03],[0,1,-.10],[[0,.034],[.01,.038],[.22,.038],[.24,.026]],16);B.ink('chr');B.rod([s*.125,.36,rz-.02],[s*.125,.50,rz-.035],.020,.020,12);B.ink('blk');}B.rod([0,.80,.25],[0,.30,.20],.018);B.turn([0,.74,-.375],[0,.90,-.45],[[0,.033],[.25,.033]],14);
  /* wide tank in two halves, bright strip down the seam */
  const L=[[-.485,.02,.885,.02,.02,2.2],[-.47,.085,.885,.060,.065,2.3],[-.41,.145,.888,.092,.092,2.4],[-.29,.178,.886,.106,.102,2.5],[-.14,.180,.874,.102,.100,2.5],[.0,.158,.856,.086,.088,2.4],[.12,.115,.834,.060,.064,2.2],[.20,.060,.816,.032,.034,2],[.225,.01,.812,.01,.01,2]];
  T.ink('body');flShape(T,L,4,36);S.cfg.tank=[0,.87,-.13];for(const s of[-1,1]){T.ink('crm');flPatch(T,L,s,(u,v)=>{const z=lerp(-.435,.145,u),m=lerp(.905,.836,u);return[z,m+(v-.42)*lerp(.085,.030,u)*Math.pow(Math.min(1,u*5+.03),.5)];},26,5,.0018);T.ink('chr');flLine(T,L,s,[[-.435,.872],[-.30,.868],[-.12,.858],[.04,.838],[.15,.822]],.0065,.005);T.ink('chr').turn([s*.075,.985,-.24],[s*.25,1,-.03],[[-.02,.034],[.012,.034],[.018,.028],[.022,0]],18);}T.ink('chr');T.loft(flMore(L,3).filter(r=>r[0]>-.44&&r[0]<.16).map(r=>[-1,-.5,.5,1].map(u=>[u*.024,r[2]+r[3]+.004-(Math.abs(u)>.9?.006:0),r[0]])),{open:true});S.badge=[L,-.225,.842,.19,.046];
  /* the vee: two finned pots leaning apart, timing chest, air cleaner */
  flCase(B,-.10,.085,[[-.09,.35,.130],[-.09,.35,.130],[.05,.34,.11]],'cast');for(const[z0,z1,y1]of[[-.150,-.265,.735],[-.030,.090,.735]]){flBarrel(B,[0,.445,z0],[0,y1,z1],12,.082,.086,{head:.68,hc:'alu',core:'iron',hw:1.08,tp:.05});B.ink('chr');const d=Math.sign(z1-z0);B.rod([.092,.42,z0+d*.005],[.080,.715,z1-d*.012],.0095,.0095,10);B.rod([.092,.42,z0+d*.040],[.080,.715,z1+d*.026],.0095,.0095,10);B.ink('alu');B.in(new THREE.Matrix4().makeRotationX(d*.38).setPosition(0,y1+.018,z1+d*.008),()=>{B.slab([[-.07,-.02],[.07,-.02],[.055,.022],[-.055,.022]],-.065,.075,.012,1);});}
  flCase(B,.085,.128,[[-.09,.345,.095],[-.26,.385,.050],[-.10,.43,.060],[.06,.40,.055],[.05,.34,.060]],'chr');flScrews(B,.128,1,[[-.27,.42],[-.17,.29],[-.09,.262],[.03,.30],[.07,.43],[-.10,.475]]);B.ink('chr').turn([.095,.625,-.090],[1,0,0],[[-.06,.030],[.0,.040],[.002,.062],[.028,.064],[.038,.055],[.042,.020],[.042,0]],22);B.ink('body').turn([.137,.625,-.090],[1,0,0],[[0,.030],[.002,0]],18);
  flCase(B,-.160,-.10,[[-.09,.345,.105],[.17,.325,.115]],'chr');flScrews(B,-.160,-1,[[-.18,.35],[-.09,.255],[.05,.235],[.17,.225],[.27,.33],[.04,.435]]);B.ink('cast').slab([[.05,.44],[.24,.44],[.27,.27],[.05,.24]],-.095,.095,.016);B.ink('blk').cube(0,.60,.24,.16,.17,.11);
  /* two pipes on the right, one above the other, ending in fishtails */
  for(const[P,y,x]of[[[[.05,.655,-.335],[.10,.60,-.415],[.150,.40,-.40],[.175,.255,-.26],[.175,.240,.0],[.175,.245,.30]],.245,.175],[[[.05,.655,.155],[.13,.62,.20],[.165,.50,.20],[.178,.39,.24],[.178,.370,.33]],.370,.178]]){B.ink('chr').turn(P[0],[P[1][0]-P[0][0],P[1][1]-P[0][1],P[1][2]-P[0][2]],[[-.012,.038],[.010,.038],[.014,.026]],12);B.pipe(P,.0225,10,30);X.ink('chr').turn([x,y,.28],[0,.0,1],[[0,.024],[.05,.044],[.09,.047],[.24,.047],[.27,.040]],20);X.loft([[.545,.040,.038],[.60,.030,.052],[.68,.013,.076],[.69,.011,.078]].map(([z,w,h])=>{const l=[];for(let i=0;i<18;i++){const a=(i+.5)/18*6.28319;l.push([x+Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.7)*w,y+Math.sin(a)*h*.75,z]);}return l;}));}S.cfg.ex=[.176,.31,.45];
  /* big sprung saddle, pillion pad */
  flSaddle(S,[[.13,.012,.820,.008,.014,2],[.15,.050,.826,.020,.030,2.3],[.27,.078,.826,.022,.040,2.4],[.38,.140,.830,.028,.052,2.6],[.48,.180,.842,.034,.056,2.8],[.57,.182,.856,.038,.052,2.8],[.625,.145,.864,.032,.040,2.5],[.64,.05,.864,.01,.014,2]],'tan',[.105,.715,.545,.805]);B.ink('blk').rod([-.105,.705,.545],[.105,.705,.545],.012);B.rod([0,.78,.28],[0,.705,.545],.012);
  /* footboards, crash bars, pedals */
  for(const s of[-1,1]){B.ink('blk').loft([[-.33,.052,.262],[-.27,.056,.240],[.0,.056,.236],[.04,.040,.236]].map(([z,w,y])=>[[s*.255-w,y,z],[s*.255-w,y+.012,z],[s*.255+w,y+.012,z],[s*.255+w,y,z]]),{cap:true,hard:()=>true});B.ink('rub');for(let k=0;k<5;k++)B.cube(s*.255,.252,-.235+k*.055,.09,.008,.022);B.ink('blk').rod([s*.10,.245,-.12],[s*.22,.238,-.12],.012);B.ink('chr').pipe([[s*.05,.62,-.43],[s*.20,.60,-.45],[s*.285,.50,-.445],[s*.285,.36,-.43],[s*.20,.27,-.38],[s*.08,.26,-.31]],.0125,8,28);}B.ink('chr').pipe([[.20,.255,-.30],[.255,.30,-.33],[.262,.335,-.345]],.007,7);B.cube(.262,.340,-.350,.055,.010,.04,.5);B.pipe([[-.20,.255,-.24],[-.25,.30,-.30],[-.255,.325,-.335]],.007,7);B.ink('rub').rod([-.23,.326,-.335],[-.285,.326,-.335],.013);
  /* deep skirts on both wheels */
  A.ink('body');flGuard(A,R,rz,R+.045,.105,.55,3.26,{val:.150,crown:.026,flare:.006,vf:u=>.40+.60*Math.sin(Math.PI*clamp(u*1.05,0,1)),n:34});S.cfg.tail=[0,.66,rz];A.ink('chr');A.pipe([1.75,2.1,2.5,2.9,3.2].map(a=>{const q=flArc(R,rz,R+.074,a);return[0,q[1],q[2]];}),.006,6,18);
  G.ink('body');flGuard(G,R,fz,R+.045,.098,.12,3.06,{val:.165,crown:.026,flare:.006,vf:u=>.30+.70*Math.sin(Math.PI*clamp(.06+u*.94,0,1)),n:34});G.ink('chr');G.pipe([.50,.9,1.3,1.7].map(a=>{const q=flArc(R,fz,R+.074,a);return[0,q[1],q[2]];}),.006,6,18);
  /* panniers: painted steel, rounded, with straps */
  for(const s of[-1,1]){A.in(new THREE.Matrix4().setPosition(s*.265,.535,.94),()=>{A.ink('body');flShape(A,[[-.215,.04,.0,.08,.08,4],[-.205,.075,.0,.125,.140,4],[-.12,.092,.0,.140,.165,4.2],[.08,.092,.0,.140,.165,4.2],[.17,.075,.0,.130,.145,4],[.185,.04,.0,.08,.08,4]],3,28);A.ink('chr');A.pipe([[s*.080,.062,-.206],[s*.0935,.062,-.12],[s*.0935,.062,.08],[s*.078,.062,.172]],.005,5,20);for(const z of[-.10,.065]){A.ink('tan').pipe([[0,.146,z],[s*.070,.138,z],[s*.0955,.08,z],[s*.0965,.0,z],[s*.0955,-.06,z]],.0085,6,18);A.ink('brs').cube(s*.100,.018,z,.010,.026,.028);}});B.ink('blk').rod([s*.12,.56,.86],[s*.20,.56,.86],.012);B.rod([s*.12,.50,1.02],[s*.20,.50,1.02],.012);}
  /* carrier */
  B.ink('chr');for(const s of[-1,1]){B.pipe([[s*.10,.80,.70],[s*.140,.875,.74],[s*.140,.888,.82],[s*.140,.888,1.09]],.009,7,18);B.rod([s*.140,.888,1.05],[s*.075,.76,1.04],.008);}B.pipe([[-.140,.888,1.09],[0,.888,1.12],[.140,.888,1.09]],.009,7,12);for(let k=0;k<5;k++)B.rod([-.14,.889,.80+k*.066],[.14,.889,.80+k*.066],.0065);
  /* fat forks */
  for(const s of[-1,1]){const at=t=>[s*.115,lerp(.965,R,t),lerp(-.495,fz,t)];F.ink('chr').rod(at(.62),at(1),.031,.034,14);F.ink('body').turn(at(.05),[0,-.625,-.335],[[0,.040],[.40,.042],[.42,.037],[.43,.031]],18);F.ink('nic').rod([s*.10,R,fz],[s*.150,R,fz],.020,.016);}F.ink('body').slab([[-.45,.84],[-.56,.80],[-.57,.755],[-.46,.785]],-.14,.14,.012);
  /* three lamps and a horn in the middle */
  S.H0=[0,.985,-.690];S.L=flLamp(S.H,.118,.14,'body',{rim:'chr',peak:'chr'});F.ink('chr').rod([-.215,.905,-.655],[.215,.905,-.655],.009);F.rod([0,.90,-.62],[0,.965,-.68],.014);const sp=S.L2=new BB();for(const s of[-1,1]){F.ink('chr').turn([s*.205,.945,-.665],[0,0,-1],[[-.06,.004],[-.045,.030],[0,.052],[.010,.056],[.016,.050]],20);sp.ink('lens').turn([s*.205,.945,-.665],[0,0,-1],[[.012,.049],[.022,.025],[.024,0]],18);}F.ink('chr').turn([0,.785,-.605],[0,.0,-1],[[0,.03],[.02,.046],[.04,.048],[.046,.036],[.046,0]],18);
  flBars(S,S.cfg.grip,[[0,1.085,-.450],[.07,1.088,-.450],[.17,1.155,-.455],[.30,1.185,-.400]],.0135);for(const s of[-1,1])Y.ink('chr').rod([s*.055,.975,-.475],[s*.055,1.092,-.450],.015);
  /* the windscreen, its frame and stays */
  const wy=[[1.02,-.600,.155],[1.14,-.575,.245],[1.28,-.535,.275],[1.42,-.495,.265],[1.525,-.462,.205],[1.565,-.450,.110]];Y.ink('chr');Y.pipe([...wy.map(([y,z,w])=>[-w,y,z+w*.32]),[0,1.578,-.447],...wy.slice().reverse().map(([y,z,w])=>[w,y,z+w*.32])],.0085,7,60);Y.pipe([[-.155,1.02,-.55],[0,1.0,-.605],[.155,1.02,-.55]],.0085,7,14);for(const s of[-1,1]){Y.rod([s*.10,1.10,-.45],[s*.235,1.14,-.500],.007);Y.rod([s*.10,.99,-.50],[s*.14,1.03,-.555],.007);}
  S.pane=wy.map(([y,z,w])=>{const l=[];for(let i=0;i<=10;i++){const u=i/5-1;l.push([u*w,y+(y>1.5?.013*(1-u*u):0),z-.02*(1-u*u)+u*u*w*.32]);}return l;});
  flPlate(S,.555,1.193,.12);B.ink('chr').turn([0,.690,1.075],[0,.06,1],[[-.06,.036],[.010,.042],[.012,.034]],18);flTailLamp(B.ink('tail'),0,.690,1.086,.034);flInds(S,{f:[.265,.985,-.60],r:[.175,.735,1.055],in:.65});B.ink('chr').rod([-.13,.735,1.055],[.13,.735,1.055],.007);
  S.tune={ex:[[[.176,.245,.37],[.176,.245,.52],.050],[[.178,.370,.37],[.178,.370,.52],.050]],spr:[-1,1].map(s=>[[s*.125,.49,rz-.033],[s*.125,.67,rz-.051],.0405]),fork:[-1,1].map(s=>[[s*.115,.57,-.707],[s*.115,.42,-.787],.0365]),drum:[.115,.060,-1],pod:[.137,.625,-.09,.056,1],top:1};},

/* new: the odd one out */
corvane(S){const{B,F,T,A,G,X,Y}=S,R=.315,Rf=.31,rz=.70,fz=-.72;Object.assign(S.cfg,{R,Rf,rz,fz,hp:[.97,-.43],rake:.40,hip:[.965,.44],lean:.50,fpl:.24,foot:[.205,.485,.31],down:[-.38,.10,.24],grip:{at:[.360,1.155,-.405],dir:[.95,-.03,.26],end:'blk',lev:'blk',clamp:'blk',pitch:-.03},dash:[1.195,-.495],
    mir:{at:[.445,1.365,-.52],w:.092,h:.050,p:3.2,from:[.30,1.150,-.43],col:'mat'},lid:[0,1.040,.34],box:[0,1.045,.76],tilt:.13});
  S.WF=flWheel(Rf,.060,{cast:1,rim:'mat',big:1,hw:.05,sq:.98});S.WR=flWheel(R,.080,{cast:1,rim:'mat',hw:.07,sq:1.12});S.WR.ink('ti').turn([.085,0,0],[1,0,0],[[0,.075],[0,.110],[.006,.110],[.006,.075]],26);
  /* a flat-sided panel from [x,y,z] corners */
  const fold=(b,s,Q,col)=>{b.ink(col);const q=Q.map(p=>[p[0]*s,p[1],p[2]]);for(let i=1;i<q.length-1;i++)s>0?b.tri(q[0],q[i],q[i+1],b.C):b.tri(q[0],q[i+1],q[i],b.C);};
  /* frame, swingarm, one fat spring */
  for(const s of[-1,1]){B.ink('mat');B.loft([[-.40,.900,.055,.060],[-.10,.760,.135,.055],[.18,.600,.130,.060],[.24,.400,.110,.075]].map(([z,y,x,h])=>[[s*(x-.018),y-h,z],[s*(x+.018),y-h*.8,z],[s*(x+.018),y+h*.8,z],[s*(x-.018),y+h,z]]),{cap:true,hard:()=>true});B.loft([[.18,.46,.105,.045],[.42,.46,.130,.055],[rz+.05,R+.01,.140,.030]].map(([z,y,x,h])=>[[s*(x-.018),y-h,z],[s*(x+.018),y-h,z],[s*(x+.018),y+h,z],[s*(x-.018),y+h,z]]),{cap:true,hard:()=>true});B.ink('ti').rod([s*.11,R,rz],[s*.165,R,rz],.024,.020,10);}
  B.ink('gold').rod([0,.40,.30],[0,.72,.20],.018);B.ink('red').coil([0,.44,.288],[0,.68,.212],.038,.009,6);
  B.ink('ti').slab([[-.26,.42],[-.20,.62],[.14,.62],[.20,.44],[.12,.26],[-.20,.26]],-.135,.135,.02,1);B.ink('mat').slab([[-.18,.60],[.02,.62],[.0,.74],[-.20,.72]],-.115,.115,.012,1);for(const s of[-1,1])B.ink('mat').turn([s*.135,.40,.03],[s,0,0],[[0,.095],[.020,.090],[.028,.070],[.028,0]],20);B.ink('mat').cube(0,.52,-.335,.27,.24,.03,-.15);B.ink('ti');for(let k=0;k<6;k++)B.cube(0,.42+k*.04,-.352-k*.006,.26,.006,.03,-.15);
  /* tank: a wedge with shoulders */
  for(const s of[-1,1]){const P=[[.0,1.005,-.30],[.105,.985,-.27],[.165,.930,-.23],[.150,.850,-.30],[.0,.985,-.06],[.095,.965,-.05],[.135,.890,-.02],[.115,.810,-.04],[.0,.895,.165],[.055,.885,.165],[.085,.850,.17],[.090,.800,.16],[.0,.960,-.42],[.06,.940,-.42],[.10,.89,-.42],[.10,.84,-.42]],q=(a,b,c,d,col)=>fold(T,s,[P[a],P[b],P[c],P[d]],col);
    q(0,4,5,1,'body');q(1,5,6,2,'body');q(2,6,7,3,'body');q(4,8,9,5,'body');q(5,9,10,6,'body');q(6,10,11,7,'mat');q(12,0,1,13,'body');q(13,1,2,14,'body');q(14,2,3,15,'mat');}
  T.ink('mat').turn([0,.997,-.19],[0,1,.10],[[-.01,.045],[.010,.045],[.014,.038],[.014,0]],18);S.cfg.tank=[0,.90,-.12];
  /* fairing: beak, cheeks and a belly pan, all folded. It stays put while the bars turn */
  for(const s of[-1,1]){const c=[[.0,1.055,-.835],[.075,1.045,-.80],[.180,1.085,-.60],[.165,1.150,-.56],[.0,1.150,-.665],[.0,.930,-.830],[.085,.930,-.785],[.215,.900,-.555],[.240,.760,-.33],[.205,.560,-.40],[.175,.920,-.36],[.215,.610,-.12],[.195,.420,-.30],[.185,.330,-.05],[.165,.300,.12],[.190,.430,.08]],f=(b,col,...I)=>fold(b,s,I.map(i=>c[i]),col);
    f(B,'body',0,1,3,4);f(B,'body',1,2,3);f(B,'mat',5,6,1,0);f(B,'mat',6,7,2,1);f(B,'body',7,10,2);f(B,'body',7,8,10);f(B,'body',7,9,8);f(B,'body',9,11,8);f(B,'crm',9,12,11);f(B,'body',12,13,15,11);f(B,'mat',13,14,15);fold(B,s,[[.0,.280,-.24],[.0,.275,.12],[.165,.300,.12],[.185,.330,-.05],[.195,.420,-.30]],'mat');}
  S.H0=[0,.985,-.80];S.still=1;S.L=new BB();for(const s of[-1,1])for(const Q of[[[.022,1.025,-.8335],[.078,1.022,-.806],[.140,1.040,-.690],[.022,1.006,-.8335]],[[.022,.990,-.8325],[.080,.990,-.802],[.080,.968,-.800],[.022,.960,-.8315]]])fold(S.L,s,Q.map(p=>[p[0]+.004,p[1],p[2]-.006]),'lens');S.L.ink('lens');S.H.ink('mat').cube(0,.95,-.815,.03,.02,.02);
  S.pane=[[1.145,-.665,.160,-.565],[1.235,-.590,.135,-.515],[1.300,-.520,.085,-.475]].map(([y,z,w,z1])=>{const l=[];for(let i=0;i<=8;i++){const u=i/4-1;l.push([u*w,y-.010*u*u,lerp(z,z1,u*u)]);}return l;});
  /* tail: thin and tipped up */
  for(const s of[-1,1]){const c=[[.0,.925,.44],[.085,.915,.44],[.120,.850,.42],[.060,.790,.44],[.0,1.010,.86],[.060,1.000,.85],[.075,.955,.84],[.030,.930,.86],[.0,1.010,.935],[.025,.985,.925]],f=(col,...I)=>fold(A,s,I.map(i=>c[i]),col);f('body',0,4,5,1);f('body',1,5,6,2);f('mat',2,6,7,3);f('body',4,8,9,5);f('body',5,9,6);f('tail',6,9,8,7);fold(A,s,[[.0,.80,.44],c[3],c[7],[0,.93,.86]],'mat');}S.cfg.tail=[0,.90,.62];
  B.ink('vin');flShape(B,[[.14,.05,.868,.015,.02,3],[.16,.088,.872,.022,.04,3.2],[.30,.125,.872,.026,.05,3.4],[.44,.130,.884,.028,.055,3.4],[.50,.105,.905,.03,.05,3],[.51,.05,.905,.015,.02,3]],3,24);flShape(B,[[.53,.04,.944,.01,.012,3],[.545,.082,.950,.018,.02,3.2],[.72,.066,.985,.018,.02,3.2],[.735,.03,.985,.01,.01,3]],3,20);B.ink('mat');for(const s of[-1,1])B.rod([s*.07,.70,.16],[s*.085,.86,.46],.014);
  /* stubby silencer, pipes, rests */
  B.ink('ti');for(const x of[-.075,-.025,.025,.075])B.pipe([[x,.66,-.20],[x,.60,-.29],[x*.9,.42,-.31],[x*.5+.02,.27,-.20],[.05,.25,.02],[.12,.29,.18]],.017,8,24);X.ink('ti').slab([[.18,.30],[.24,.40],[.50,.47],[.54,.42],[.48,.33],[.26,.26]],.125,.215,.018,1);X.ink('mat').turn([.17,.435,.505],[0,.25,1],[[0,.034],[.03,.030],[.03,.022],[.0,.018]],14);S.cfg.ex=[.17,.365,.36];
  for(const s of[-1,1]){B.ink('mat').slab([[.24,.46],[.36,.45],[.37,.37],[.29,.34]],s*.135,s*.148,.004,1);B.rod([s*.145,.375,.34],[s*.235,.375,.34],.013);B.ink('alu').rod([s*.15,.38,.18],[s*.20,.38,.18],.009);B.pipe([[s*.145,.385,.32],[s*.155,.385,.25],[s*.155,.38,.18]],.006,6);}
  B.ink('mat');for(const s of[-1,1])B.pipe([[s*.075,.93,.60],[s*.115,1.022,.64],[s*.110,1.030,.90]],.008,6,12);for(let k=0;k<4;k++)B.rod([-.112,1.030,.67+k*.07],[.112,1.030,.67+k*.07],.0065);
  B.ink('mat').loft([[.88,.93,.03],[.98,.74,.022],[1.02,.60,.022]].map(([z,y,w])=>[[-w,y,z],[w,y,z],[w,y-.01,z+.012],[-w,y-.01,z+.012]]),{cap:true});A.ink('mat');flGuard(A,R,rz,R+.030,.090,1.0,2.05,{val:.010,crown:.004});
  G.ink('body');flGuard(G,Rf,fz,Rf+.024,.072,.85,2.35,{val:.030,crown:.004});
  for(const s of[-1,1]){const at=t=>[s*.102,lerp(1.02,Rf,t),lerp(-.435,fz+.012,t)];F.ink('gold').rod(at(0),at(.60),.030,.030,14);F.ink('ti').rod(at(.58),at(1),.020,.020,12);F.ink('mat').rod(at(.94),at(1.05),.032,.030,12);F.ink('blk').slab([[fz+.10,Rf+.03],[fz+.155,Rf+.06],[fz+.135,Rf+.15],[fz+.085,Rf+.12]],s*.062,s*.100,.008,1);F.ink('ti').rod([s*.08,Rf,fz],[s*.128,Rf,fz],.016,.014);}F.ink('mat').slab([[-.41,.85],[-.52,.83],[-.52,.80],[-.42,.81]],-.135,.135,.010,1);Y.ink('mat').slab([[-.40,1.045],[-.475,1.035],[-.475,1.015],[-.40,1.02]],-.135,.135,.006,1);
  Y.ink('mat');for(const s of[-1,1]){const m=gripMat(s,S.cfg.grip.at,S.cfg.grip.dir,-.03),v=new THREE.Vector3(s*.40,.106,.131).applyMatrix4(m);Y.pipe([[s*.10,1.045,-.430],[s*.17,1.120,-.460],[v.x,v.y,v.z]],.0130,9,14);}Y.ink('red').rod([-.02,1.06,-.42],[.02,1.06,-.42],.009);
  flPlate(S,.60,1.040,.24);for(const s of[-1,1]){const q=S.I[s<0?0:1],g=(x,y,z,r)=>new THREE.BoxGeometry(.075,.014,.022).applyMatrix4(new THREE.Matrix4().makeRotationY(s*r).setPosition(s*x,y,z));q.f=g(.192,.985,-.625,-1.0);q.r=g(.095,.735,.985,.15);B.ink('mat').rod([0,.735,.978],[s*.10,.735,.975],.006);}
  S.tune={ex:[[[.17,.345,.29],[.17,.415,.43],.066]],spr:[[[0,.45,.284],[0,.67,.216],.049]],fork:[-1,1].map(s=>[[s*.102,.72,-.555],[s*.102,.61,-.600],.0325]),disc:[.066,.160],pod:[0,.74,-.06,.05],top:1};}
};

/* ---------- putting one together ---------- */
BB.prototype.weld=function(W){const k=this.k,C=new THREE.Color();for(let i=0;i<W.k;i++){C.setRGB(W.c[i*3],W.c[i*3+1],W.c[i*3+2]);const q=this.pt([W.p[i*3],W.p[i*3+1],W.p[i*3+2]]);this.v(q[0],q[1],q[2],W.n[i*3],W.n[i*3+1],W.n[i*3+2],C,W.f.slice(i*4,i*4+4));}for(const i of W.i)this.i.push(k+i);};
const _fgeo=[];
/* everything a bike needs, drawn once and kept */
function fleetGeo(k){if(_fgeo[k])return _fgeo[k];const S={cfg:{},I:[{},{}],panes:[]};for(const n of['B','F','T','A','G','X','H','Y'])S[n]=new BB();FLSPEC[FLEET[k].id](S);const c=S.cfg,m=c.mir;
  /* the bars hang from here: the dash sits on them where it does on the starter's */
  c.Y0=[0,c.dash[0]-.17,c.dash[1]-.12];c.bars=S.bars;flGrips(S,c.grip);
  S.Y.ink(m.col||'chr');for(const s of[-1,1])S.Y.pipe([[m.from[0]*s,m.from[1],m.from[2]],[lerp(m.from[0],m.at[0],.62)*s,lerp(m.from[1],m.at[1],.45),lerp(m.from[2],m.at[2],.8)],[m.at[0]*s,m.at[1],m.at[2]-.022]],.0052,6,10);
  const off=(b,p)=>{const g=b.build();g.translate(-p[0],-p[1],-p[2]);g.computeBoundingSphere();return g;},O=[0,0,0],glass=f=>{const b=new BB();b.ink('glass');f(b);return b.build();};c.tank=c.tank||[0,.80,-.11];
  const G=_fgeo[k]={c,tune:S.tune,still:S.still,I:S.I,frame:off(S.B,O),front:off(S.F,O),tank:off(S.T,c.tank),tail:off(S.A,c.tail),mg:off(S.G,[0,c.Rf,c.fz]),ex:off(S.X,c.ex),lamp:off(S.H,O),lens:off(S.L,O),lens2:S.L2&&off(S.L2,O),yoke:off(S.Y,c.Y0),wf:off(S.WF,O),wr:off(S.WR,O),mir:off(flMirror(m.w,m.h,m.p,m.col||'chr'),O),pane:S.pane&&glass(b=>b.loft(S.pane,{open:true})),pane2:S.panes.length&&glass(b=>{for(const P of S.panes)for(let i=1;i<P.length-1;i++)b.tri(P[0],P[i],P[i+1],b.C);})};
  /* the maker's name on the tank, wrapped round it */
  if(S.badge){const[L,z,y,w,h]=S.badge,p=[],uv=[],ix=[],n=10;for(const s of[-1,1]){const b=p.length/3;for(let j=0;j<=2;j++)for(let i=0;i<=n;i++){const u=i/n-.5,v=j/2-.5,Z=z-s*u*w,Y=y+v*h-(Z-z)*.10;p.push(s*(flSide(L,Z,Y)+.0042),Y-c.tank[1],Z-c.tank[2]);uv.push(i/n,j/2);}for(let j=0;j<2;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i;ix.push(a,a+1,a+n+2,a,a+n+2,a+n+1);}}
    const g=G.badge=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();}
  for(const n in G)if(G[n]&&G[n].isBufferGeometry)G[n].userData.keep=true;for(const q of S.I)for(const n in q)q[n].userData.keep=true;return G;}
const _fbad=[];
const fleetBadge=k=>_fbad[k]||(_fbad[k]=(()=>{const c=document.createElement('canvas');c.width=512;c.height=140;const t=new THREE.CanvasTexture(c);t.anisotropy=4;const d=()=>{const g=c.getContext('2d'),n=FLEET[k].mk;g.clearRect(0,0,512,140);g.textAlign='center';g.textBaseline='middle';g.font='italic 700 104px Georgia, "Times New Roman", serif';while(g.measureText(n).width>470)g.font=g.font.replace(/\d+px/,q=>parseInt(q)-4+'px');g.lineJoin='round';g.lineWidth=13;g.strokeStyle='#17120c';g.strokeText(n,256,74);g.fillStyle='#e9c874';g.fillText(n,256,74);t.needsUpdate=true;};d();
  return new THREE.MeshLambertMaterial({map:t,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});})());
const flPaneM=new THREE.MeshPhongMaterial({color:0xd4e4ec,specular:0xffffff,shininess:90,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false});

/* same options and same parts back as makeCourierBike. opts.kind is the place in FLEET */
function makeFleetBike(opts){const k=opts.kind,G=fleetGeo(k),c=G.c,g=new THREE.Group(),mat=fleetMat(opts.col||BIKE_COL),soft={mirs:[],spr:[],fork:[],exY:c.ex[1],mgY:0};
  const add=(par,geo,m,x,y,z)=>{const q=new THREE.Mesh(geo,m||mat);q.position.set(x||0,y||0,z||0);par.add(q);return q;};
  add(g,G.frame);soft.tank=add(g,G.tank.clone(),mat,...c.tank);soft.tail=add(g,G.tail.clone(),mat,...c.tail);soft.ex=add(g,G.ex,mat,...c.ex);const rear=new THREE.Group();rear.position.set(0,c.R,c.rz);add(rear,G.wr);g.add(rear);
  if(G.badge)soft.tank.add(new THREE.Mesh(G.badge,fleetBadge(k)));
  const rake=new THREE.Group();rake.position.set(0,...c.hp);rake.rotation.x=c.rake;g.add(rake);const steer=new THREE.Group();rake.add(steer);
  /* from bike space into the turned front end */
  const inv=new THREE.Matrix4().compose(rake.position,rake.quaternion,new THREE.Vector3(1,1,1)).invert(),hang=(o,p)=>{o.position.set(...p).applyMatrix4(inv);o.rotation.x=-c.rake;steer.add(o);return o;};
  const fs=hang(new THREE.Group(),[0,0,0]),yoke=hang(new THREE.Group(),c.Y0),fh=new THREE.Group(),front=new THREE.Group();add(fs,G.front);soft.mg=add(fs,G.mg,mat,0,c.Rf,c.fz);fh.position.set(0,c.Rf,c.fz);fs.add(fh);fh.add(front);add(front,G.wf);add(yoke,G.yoke);
  const hl=new THREE.Group(),H0=[0,0,0],lensM=opts.head||new THREE.MeshLambertMaterial({color:0xfff6dc});soft.hl=hl;
  if(G.still)g.add(hl);else{fs.add(hl);hl.position.set(...fleetH0(k));}add(hl,G.lamp);add(hl,G.lens,lensM);if(G.lens2)add(fs,G.lens2,lensM);
  if(G.pane)add(G.still?g:yoke,G.pane,flPaneM,...(G.still?[0,0,0]:c.Y0.map(v=>-v))).renderOrder=3;if(G.pane2)add(g,G.pane2,flPaneM).renderOrder=3;
  const ind=[0,1].map(i=>{const m=new THREE.MeshBasicMaterial({color:0xa8641a});add(G.still?g:fs,G.I[i].f,m);add(g,G.I[i].r,m);return m;}),hands=[],gripM=[];
  for(const s of[-1,1]){const M=gripMat(s,c.grip.at,c.grip.dir,c.grip.pitch);M.premultiply(new THREE.Matrix4().setPosition(-c.Y0[0],-c.Y0[1],-c.Y0[2]));gripM.push(M);
    if(opts.gloves){const h=riderHand(s);M.decompose(h.position,h.quaternion,h.scale);hands.push(h);yoke.add(h);}
    const m=c.mir,q=add(yoke,G.mir,mat,m.at[0]*s,m.at[1]-c.Y0[1],m.at[2]-c.Y0[2]);q.rotation.y=s*-.16;soft.mirs.push(q);const gl=new THREE.Mesh(flMirrorGlass(s,m.w,m.h,m.p),opts.mirrorGlass?mirMat:flMirF);gl.position.z=.0065;q.add(gl);}
  /* the same bracket as the starter, and whatever gauges are fitted (gauges.js) */
  let dg=null;if(opts.dash){const a=new THREE.Vector3(0,.05,.05),b=new THREE.Vector3(0,.14,.11),st=add(yoke,new THREE.CylinderGeometry(.016,.016,a.distanceTo(b),8),new THREE.MeshLambertMaterial({color:0x1b1c22}));st.position.copy(a).add(b).multiplyScalar(.5);st.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());
    dg=makeDash({dash:opts.dash,grey:new THREE.MeshLambertMaterial({color:0x55596a})});dg.position.set(0,.17,.12);dg.rotation.x=-.45;yoke.add(dg);}
  /* the parcel: a wicker hamper with straps on the carrier, or down in the chair */
  const box=new THREE.Group();box.position.set(...c.box);g.add(box);const crate=add(box,c.chair?flHamper(.36,.30,.34):flHamper(.40,.31,.36)),labelC=document.createElement('canvas');labelC.width=256;labelC.height=128;const labelT=new THREE.CanvasTexture(labelC),dm=new THREE.MeshLambertMaterial({map:labelT}),bw=c.chair?.36:.40,bd=c.chair?.34:.36;
  for(const s of[-1,1]){const q=add(box,flLabelG,dm,s*(bw/2+.006),.165,0);q.rotation.y=s*Math.PI/2;}add(box,flLabelG,dm,0,.165,bd/2+.006);box.visible=false;
  let standMesh=null;if(opts.stand&&!c.chair){const b=new BB();b.ink('blk');if(c.centre)for(const s of[-1,1])b.rod([s*.06,.20,.22],[s*.14,.006,.10],.011);else{b.rod([-.10,.30,.10],[-.27,.030,.17],.012);b.cube(-.275,.026,.172,.05,.008,.03);}standMesh=add(g,b.build());}
  g.userData.lid=c.lid;
  return{g,kind:k,soft,fh,ind,hands,gripM,bodyMat:mat,standMesh,steer,front,rear,R:c.R,crate,yoke,rake,fs,dash:dg,box,labelC,labelT,cargo:null,tilt:c.tilt,plate:c.plate,ride:{hip:c.hip,lean:c.lean,fpl:c.fpl,foot:c.foot,down:c.down},tunePts:G.tune};}
const flMirF=new THREE.MeshBasicMaterial({color:0x8fa3b8}),flLabelG=new THREE.PlaneGeometry(.26,.13);flLabelG.userData.keep=true;
const fleetH0=k=>({lapwing:[0,.985,-.655],pippin:[0,1.055,-.565],nightjar:[0,1.02,-.655],firecrest:[0,.985,-.650],packhorse:[0,.995,-.645],wayfarer:[0,.985,-.690],...NVLAMP})[FLEET[k].id];
const _fham=new Map();
function flHamper(w,h,d){const id=w+'_'+h+'_'+d;let g=_fham.get(id);if(g)return g;const b=new BB(),n=9;for(let j=0;j<n;j++){const y=j/n*h*.86,H=h*.86/n;b.ink('wik');b.C.multiplyScalar(j%2?.92:1.05);b.cube(0,y+H/2,0,w-(j%2?.006:0),H,d-(j%2?.006:0));}b.ink('wik');b.C.multiplyScalar(.80);b.cube(0,h*.90,0,w+.014,h*.10,d+.014);b.cube(0,h*.97,0,w-.03,h*.06,d-.03);for(const x of[-1,1])for(const z of[-1,1])b.rod([x*w*.5,0,z*d*.5],[x*w*.5,h*.86,z*d*.5],.008);
  for(const x of[-w*.27,w*.27]){b.ink('lea').cube(x,h*.505,0,.026,h*1.02,d+.030);b.ink('brs').cube(x,h*.60,d/2+.017,.034,.030,.006);}g=b.build();g.userData.keep=true;_fham.set(id,g);return g;}
/* give the card its memory back: anything this copy made for itself. Shared shapes and other people's materials stay */
function dropBike(bk){if(bk.g.parent)bk.g.parent.remove(bk.g);bk.g.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();});bk.labelT.dispose();bk.bodyMat.dispose();for(const m of bk.ind)m.dispose();}
/* one bike as a single shape, for standing about in the shop. Looks lit by the shop's own lamps */
const _fstill=new Map();
function stillBike(k,col){const bk=k?makeFleetBike({kind:k,col,stand:true}):makeCourierBike({col,stand:true}),b=new BB(),C=new THREE.Color();bk.box.visible=false;bk.g.updateMatrixWorld(true);const N=new THREE.Matrix3(),v=new THREE.Vector3(),out=new THREE.Group(),extra=[];
  bk.g.traverseVisible(o=>{if(!o.isMesh)return;for(let p=o;p;p=p.parent)if(p===bk.box)return;if(o.material.transparent){extra.push(o);return;}const G=o.geometry,P=G.attributes.position,Q=G.attributes.normal,A=G.attributes.color,F=G.attributes.fA,base=b.k,mc=o.material.color;N.getNormalMatrix(o.matrixWorld);
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);const x=v.x,y=v.y,z=v.z;v.fromBufferAttribute(Q,i).applyMatrix3(N).normalize();const f=F?[F.getX(i),F.getY(i),1,F.getW(i)]:[0,.3,1,o.material.isMeshBasicMaterial?.3:0];if(A){C.setRGB(A.getX(i),A.getY(i),A.getZ(i));if(F&&F.getZ(i)<.5)C.multiply(mc);}else C.copy(mc);b.v(x,y,z,v.x,v.y,v.z,C,f);}
    if(G.index)for(let i=0;i<G.index.count;i++)b.i.push(base+G.index.getX(i));else for(let i=0;i<P.count;i++)b.i.push(base+i);});
  const m=new THREE.Mesh(b.build(),stillMat());out.add(m);for(const o of extra){const q=new THREE.Mesh(o.geometry,o.material);q.applyMatrix4(o.matrixWorld);q.renderOrder=o.renderOrder;out.add(q);}dropBikeLite(bk);return out;}
/* glass and badges in the still copy are the shared ones, so only the copies go */
function dropBikeLite(bk){for(const o of[bk.soft.tank,bk.soft.tail])if(!o.geometry.userData.keep)o.geometry.dispose();bk.labelT.dispose();bk.bodyMat.dispose();}
let _stm=null;const stillMat=()=>_stm||(_stm=fleetMat(0xffffff,true));

/* ---- what tuning looks like on these: same five things, in keeping. Bigger brakes, a band and tip on the silencers, a flyscreen,
   red springs and gold forks, a braced bar with weights ---- */
function fitFleetTune(bk,lv){const key=lv.join('');if(bk.tuneQ===key||bk.tuneQ===undefined&&key==='00000')return;bk.tuneQ=key;const T=bk.tunePts,c=fleetGeo(bk.kind).c,[a,s,b,h,u]=lv,hot=FLEET[bk.kind].id==='corvane'||FLEET[bk.kind].disc;
  for(const m of bk.tuneM||[]){m.parent&&m.parent.remove(m);m.geometry.dispose();}bk.tuneM=[];
  const put=(par,f,p)=>{const q=new BB();f(q);if(!q.k)return;const g=q.build();if(p)g.translate(-p[0],-p[1],-p[2]);const m=new THREE.Mesh(g,bk.bodyMat);par.add(m);bk.tuneM.push(m);return m;},mid=(A,B,t)=>A.map((v,i)=>lerp(v,B[i],t));
  /* pull: a trumpet, then an orange band, then blued tips */
  if(a){const p=T.pod;put(bk.g,q=>{const n=T.two?[-1,1]:[1];for(const k of n){const d=p[4]?[1,0,0]:[0,0,1];q.ink(a>2?'chr':'alu').turn([p[0]*k,p[1],p[2]],d,[[0,p[3]*.55],[.02,p[3]*.6],[.05+.008*a,p[3]*1.1],[.056+.008*a,p[3]*1.12],[.05+.008*a,p[3]*.95]],18);if(a>2){q.ink('gold').turn([p[0]*k,p[1],p[2]],d,[[.012,p[3]*.68],[.024,p[3]*.70]],18);}}});}
  if(a>1)put(bk.soft.ex,q=>{for(const[A,B,r]of T.ex){const D=B.map((v,i)=>v-A[i]),L=Math.hypot(...D);q.ink(hot?'red':'brs').turn(mid(A,B,.10),D,[[0,r],[.004,r*1.05],[L*.12,r*1.05],[L*.12+.004,r]],22);if(a>3)q.turn(mid(A,B,.36),D,[[0,r],[.004,r*1.05],[L*.05,r*1.05],[L*.05+.004,r]],22);if(a>4)q.ink(hot?'blue':'blk').turn(mid(A,B,.80),D,[[0,r],[.004,r*1.04],[L*.16,r*1.04],[L*.16+.004,r]],22);}},c.ex);
  /* flat out: a screen on the lamp, taller at 4 */
  if(s){const f=[0,.8,1,1,1.45,1.45][s];if(T.scr){const[w,H]=T.scr,H0=fleetH0(bk.kind),R=[];for(let j=0;j<=5;j++){const v=j/5,l=[];for(let i=0;i<=12;i++){const x=i/6-1;l.push([x*w*(1-.35*v*v),.085+H*f*v*(1-.18*x*x),-.02+.055*v+x*x*.055]);}R.push(l);}
      const q=new BB();q.ink('glass').loft(R,{open:true});const m=new THREE.Mesh(q.build(),flPaneM);m.renderOrder=3;bk.soft.hl.add(m);bk.tuneM.push(m);put(bk.soft.hl,q=>{q.ink('chr').pipe([...R.map(r=>r[0]),...R[5].slice(3,10,3),...R.slice().reverse().map(r=>r[12])],.0045,5,40);for(const x of[-1,1])q.rod([x*w*.75,.10,.01],[x*w*.55,.02,.02],.005);});}
    /* the ones with a screen of their own keep it as it is */}
  /* brakes: a bigger finned drum with an air scoop, or bigger discs and red calipers */
  if(b){if(T.disc)put(bk.front,q=>{for(const x of[-1,1]){const r=T.disc[1]+.006*b;q.ink('sil').turn([0,0,0],[x,0,0],[[T.disc[0]-.001,r*.62],[T.disc[0]-.001,r],[T.disc[0]+.009,r],[T.disc[0]+.009,r*.62]],32);}}),b>2&&put(bk.fs,q=>{for(const x of[-1,1])q.ink('red').slab([[c.fz+.095,c.Rf+.03],[c.fz+.160,c.Rf+.06],[c.fz+.140,c.Rf+.155],[c.fz+.080,c.Rf+.125]],x*.060,x*.106,.008,1);});
    else{const[r0,w,s1]=T.drum,r=r0+.006*b;put(bk.front,q=>{for(const x of b>1?[-1,1]:[s1]){q.ink(b>2?'sil':'alu').turn([0,0,0],[x,0,0],[[w*.15,.02],[w*.15,r],[w*.32,r+.009],[w*.48,r],[w*.64,r+.009],[w*.80,r],[w*.98,r+.009],[w+.010,r-.004],[w+.018,r*.5],[w+.018,0]],28);}});if(b>2)put(bk.fs,q=>{for(const x of[-1,1]){q.ink('sil').slab([[c.fz-r*.95,c.Rf+.01],[c.fz-r*.95,c.Rf+.055],[c.fz-r*.35,c.Rf+.060],[c.fz-r*.30,c.Rf+.015]],x*(w+.012),x*(w+.032),.005,1);}});}}
  /* handling */
  const over=(L,col,on)=>{if(!on)return;for(const F of[0,1])put(F?bk.fs:bk.g,q=>{for(const[A,B,r,w]of L)if(!!(w==='F'||L===T.fork)===!!F){const D=B.map((v,i)=>v-A[i]),n=Math.hypot(...D);q.ink(col);if(L===T.fork)q.turn(A,D,[[0,r*.98],[.004,r*1.03],[n-.004,r*1.03],[n,r*.98]],16);else q.coil(A,B,r,.0055,Math.max(4,Math.round(n/.028)));}});};over(T.spr,FLEET[bk.kind].id==='postillion690'?'blk':'red',h>0);over(T.fork,'gold',h>2);
  /* turning */
  if(u)put(bk.yoke,q=>{const g=c.grip,m=[-1,1].map(x=>new THREE.Vector3(x*.26,.105,.100).applyMatrix4(gripMat(x,g.at,g.dir,g.pitch)));/* where the bars have a rise in them it goes across there, ahead of the clocks, and you see it over the top of them if at all */if(c.bars){const P=c.bars,p=P[P.length-2],r=P[P.length-1];for(const i of[0,1])m[i].set((i?1:-1)*lerp(p[0],r[0],.2),lerp(p[1],r[1],.2)-.002,lerp(p[2],r[2],.2));}else for(const i of[0,1]){m[i].y=Math.min(m[i].y,c.dash[0]-.105);}q.ink(hot?'red':'chr').rod([m[0].x,m[0].y+.01,m[0].z],[m[1].x,m[1].y+.01,m[1].z],.009,.009,8);q.ink('alu').rod([-.035,m[0].y+.01,m[0].z],[.035,m[0].y+.01,m[0].z],.013,.013,10);if(u>1)for(const x of[-1,1]){const M=gripMat(x,g.at,g.dir,g.pitch),A=new THREE.Vector3(x*.460,.1118,.1445).applyMatrix4(M),B=new THREE.Vector3(x*.496,.1155,.1520).applyMatrix4(M);q.ink(u>3?hot?'red':'brs':'sil').rod([A.x,A.y,A.z],[B.x,B.y,B.z],.027,.030,14);}},c.Y0);
  if(GFX.q>=2)for(const m of bk.tuneM)m.castShadow=true;}
