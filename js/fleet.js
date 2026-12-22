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
    n:{pow:.50,top:.60,brake:.80,nim:1.30,quick:1.40,hold:.78,care:.92,use:.42,tank:8,gears:3,lean:.92},snd:{p:1.42,cut:2600,q:5,beat:34,deep:.30,vol:.72}},
  {id:'nightjar',mk:'Wray',n_:'Nightjar 500',yr:'1954',p:2400,d:'A teardrop tank, a proper twin and enough chrome to shave in. Sunday best, every day.',
    n:{pow:.72,top:.86,brake:.78,nim:1.02,quick:1,hold:.98,care:.88,use:.85,tank:15,gears:4},snd:{p:.80,cut:1700,q:2,beat:13,deep:.34,vol:1.05}},
  {id:'firecrest',mk:'Tansley',n_:'Firecrest 650',yr:'1964',p:3400,d:'Clip-ons, rear-sets and a hump. Built to get from one café to the next.',
    n:{pow:.98,top:1.07,brake:.94,nim:1.08,quick:1.22,hold:1.02,care:1.22,use:1.12,tank:18,gears:4,lean:1.08},snd:{p:.94,cut:3600,q:2.4,beat:21,deep:.24,vol:1.15}},
  {id:'packhorse',mk:'Fenwick',n_:'Packhorse & Chair',yr:'1938',p:2900,d:'A big single with a sidecar on the left. Parcels ride in the chair and arrive smiling.',
    n:{pow:.52,top:.66,brake:.70,nim:.80,quick:.72,hold:1.42,care:.45,use:1.15,tank:16,gears:4,lean:.05},snd:{p:.56,cut:1000,q:3,beat:6.4,deep:.55,vol:1.2}},
  {id:'wayfarer',mk:'Ockham',n_:'Wayfarer 1000',yr:'1949',p:4800,d:'A vee-twin armchair with a windscreen and panniers. Next stop, the other end of the map.',
    n:{pow:.88,top:.98,brake:.86,nim:.84,quick:.82,hold:1.20,care:.60,use:1.18,tank:26,gears:4,lean:.86},snd:{p:.66,cut:1300,q:2.6,beat:8.5,deep:.46,vol:1.25}},
  {id:'corvane',mk:'Corvane',n_:'S9',yr:'New',p:7500,d:'All elbows and angles. Goes like the clappers, stops like a wall, shakes a wedding cake to bits.',
    n:{pow:1.42,top:1.22,brake:1.34,nim:1.14,quick:1.45,hold:1.05,care:1.35,use:1.30,tank:17,gears:6,lean:1.12},snd:{p:1.18,cut:6500,q:1.2,beat:44,deep:.10,vol:1.1}}];
const bikeName=k=>FLEET[k].mk+' '+FLEET[k].n_;

/* ---- paint and metal: one material does the lot. fA: how shiny (chrome 1), how glossy, 1 to keep its own colour, glow ---- */
const FLX={vert:'attribute vec4 fA;varying vec4 vA;',vertMain:'vA=fA;',frag:'varying vec4 vA;',beam:false,
  color:'if(vA.z>.5)diffuseColor.rgb=vColor;vec3 own=diffuseColor.rgb;diffuseColor.rgb*=1.-.70*vA.x;',
  emissive:`{vec3 rV=normalize(vViewPosition),rR=normalize((vec4(reflect(-rV,normal),0.)*viewMatrix).xyz);float q=rR.y;
   #ifdef INDOOR
   float am=.92;vec3 sky=mix(vec3(.62,.58,.52),vec3(.98,.95,.88),smoothstep(.35,.85,q+.10*sin(rR.x*9.)));totalEmissiveRadiance+=diffuseColor.rgb*(.34+.26*(normal.y*.5+.5));
   #else
   float am=mix(1.,.13,uNight)*(1.-.35*uRain);vec3 sky=mix(vec3(.90,.90,.90),vec3(.40,.53,.72),smoothstep(.02,.85,q));
   #endif
   vec3 gr=mix(vec3(.34,.31,.28),vec3(.07,.07,.075),smoothstep(0.,-.55,q)),e=mix(gr,sky,smoothstep(-.05,.08,q))*am;float fr=pow(1.-clamp(dot(rV,normal),0.,1.),4.);
   totalEmissiveRadiance+=e*(own*vA.x*.86+vec3(.10*vA.x+(.035+.42*fr)*vA.y));totalEmissiveRadiance+=vColor*vA.w;}`};
function fleetMat(col,indoor){const m=worldFX(new THREE.MeshPhongMaterial({color:col,vertexColors:true,specular:0x5a5a5a,shininess:60,side:THREE.DoubleSide}),{...FLX,key:indoor?'fleetin':'fleet',defs:indoor?'#define INDOOR\n':''});return m;}
/* colour, shine, gloss, glow */
const FPAL={body:null,dark:null,chr:[0xd2d5da,1,0],nic:[0xc6bda8,.85,0],alu:[0xa4a8ad,.42,.2],cast:[0x7c8085,.22,.1],iron:[0x2c2d30,.10,.2],blk:[0x121317,0,1],mat:[0x1b1c20,0,.12],rub:[0x18181b,0,.05],grip:[0x0f0f11,0,.1],
  lea:[0x3a2417,0,.35],tan:[0x7a4a26,0,.35],vin:[0x17171b,0,.3],pipe:[0xe9dfc8,0,.4],crm:[0xeadcb8,0,1],gold:[0xb98e3a,.55,.4],brs:[0xc29a4a,.8,0],red:[0x9c1c1a,0,1],wht:[0xe8e6de,0,.3],plate:[0xf2c230,0,.4],lens:[0xfff4d6,0,0,.8],tail:[0xb01414,0,.8,.35],amb:[0xa8641a,0,.8,.25],
  wood:[0x8a6238,0,.25],wik:[0xa67c48,0,.1],sil:[0xb9bfc6,.55,.5],ti:[0x6f7076,.5,.3],glass:[0x1d2b38,.25,1],blue:[0x2a4f8a,0,1]};
class BB extends GB{
  constructor(){super(true);this.M=null;this.c('blk');}
  c(k){const q=FPAL[k];if(k==='body'){this.C=new THREE.Color(1,1,1);this.fd=[0,1,0,0];}else if(k==='dark'){this.C=new THREE.Color(.62,.62,.62);this.fd=[0,1,0,0];}else{this.C=new THREE.Color(q[0]);this.fd=[q[1],q[2],1,q[3]||0];}return this;}
  /* everything drawn inside fn is moved by m first */
  in(m,fn){const o=this.M;this.M=o?o.clone().multiply(m):m;fn(this);this.M=o;return this;}
  pt(a){if(!this.M)return a;const v=new THREE.Vector3(...a).applyMatrix4(this.M);return[v.x,v.y,v.z];}
  mesh(g,mx){const M=mx?(this.M?this.M.clone().multiply(mx):mx):this.M;if(M)g.applyMatrix4(M);if(!g.attributes.normal)g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal,k=this.k;for(let i=0;i<P.count;i++)this.v(P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),this.C);
    if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(k+g.index.getX(i));else for(let i=0;i<P.count;i++)this.i.push(k+i);return this;}
  /* rows of points joined up smoothly. o.open: the rows don't close on themselves; o.hard: which rows have a crisp edge; o.cap */
  loft(R,o){o=o||{};const p=[],ix=[],n=R[0].length,cl=!o.open;let base=0;const row=r=>{for(const q of r)p.push(q[0],q[1],q[2]);};row(R[0]);
    for(let j=1;j<R.length;j++){row(R[j]);const a=base,b=base+n;for(let i=0;i<(cl?n:n-1);i++){const k=(i+1)%n;ix.push(a+i,a+k,b+k,a+i,b+k,b+i);}base+=n;if(o.hard&&o.hard(j)&&j<R.length-1){row(R[j]);base+=n;}}
    if(o.cap)for(const[r,f]of[[R[0],1],[R[R.length-1],0]]){const c=[0,0,0];r.forEach(q=>{c[0]+=q[0]/n;c[1]+=q[1]/n;c[2]+=q[2]/n;});const k=p.length/3;p.push(...c);row(r);for(let i=0;i<n;i++)f?ix.push(k,k+1+(i+1)%n,k+1+i):ix.push(k,k+1+i,k+1+(i+1)%n);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return this.mesh(g);}
  rod(a,b,r,r1,n){this.tube(this.pt(a),this.pt(b),r,r1===undefined?r:r1,n||8,this.C,true);return this;}
  ball(p,r,sy,sz,n){return this.mesh(new THREE.SphereGeometry(1,n||12,(n||12)*.7|0),new THREE.Matrix4().makeScale(r,r*(sy||1),r*(sz||1)).setPosition(...p));}
  box(...a){if(a.length>6)return super.box(...a);return this;}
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
const flAt=(L,z)=>{let i=1;while(i<L.length-1&&L[i][0]<z)i++;const a=L[i-1],b=L[i],t=clamp((z-a[0])/(b[0]-a[0]),0,1);return a.map((v,q)=>lerp(v,b[q],t));};
const flSide=(L,z,y)=>{const r=flAt(L,z),d=y-r[2],e=Math.min(.999,Math.abs(d)/(d>0?r[3]:r[4]));return r[1]*Math.pow(1-Math.pow(e,r[5]),1/r[5]);};
/* something laid on the side of one of those: fn(u,v) gives [z,y] */
const flPatch=(b,L,s,fn,nu,nv,off)=>{const R=[];for(let j=0;j<=nv;j++){const r=[];for(let i=0;i<=nu;i++){const[z,y]=fn(i/nu,j/nv);r.push([s*(flSide(L,z,y)+(typeof off==='function'?off(i/nu,j/nv):off||.0015)),y,z]);}R.push(r);}b.loft(R,{open:true});};
/* a painted line along [z,y] points */
const flLine=(b,L,s,P,w,off)=>{const c=new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(0,q[1],q[0])),false,'catmullrom',.5),n=P.length*7,G=[];for(let j=0;j<=n;j++){const o=c.getPoint(j/n),t=c.getTangent(j/n),l=Math.hypot(t.y,t.z)||1;G.push([[o.z-t.y/l*w,o.y+t.z/l*w],[o.z+t.y/l*w,o.y-t.z/l*w]].map(q=>[s*(flSide(L,q[0],q[1])+(off||.0022)),q[1],q[0]]));}b.loft(G,{open:true});};

/* ---- parts they share ---- */
/* a wheel about its own middle, axle along x */
function flWheel(R,tr,o){const b=new BB(),Rr=R-tr*1.75;b.c('rub');const T=[];for(let i=0;i<=14;i++){const a=i/14*6.28319;T.push([Math.sin(a)*tr*(o.sq||.94),R-tr+Math.cos(a)*tr*(Math.cos(a)>0?1:.95)]);}b.turn([0,0,0],[1,0,0],T,36);
  /* tread: grooves round and across, drawn dark */
  if(o.wall)for(const s of[-1,1]){b.c('wht');b.turn([0,0,0],[s,0,0],[[tr*.90,R-tr*1.55],[tr*1.005,R-tr*1.15],[tr*.93,R-tr*.72]],36);}
  b.c(o.rim||'chr');b.turn([0,0,0],[1,0,0],[[-tr*.80,Rr+.012],[-tr*.78,Rr+.018],[-tr*.66,Rr-.004],[-tr*.36,Rr-.012],[tr*.36,Rr-.012],[tr*.66,Rr-.004],[tr*.78,Rr+.018],[tr*.80,Rr+.012]],36);
  const hr=o.hub||.045,hw=o.hw||.055;
  if(o.disc){/* a pressed-steel wheel, as on a scooter */b.c(o.rim);b.turn([0,0,0],[1,0,0],[[-.030,.02],[-.034,.055],[-.012,Rr*.62],[-tr*.5,Rr]],28);b.turn([0,0,0],[1,0,0],[[.030,.02],[.034,.055],[.012,Rr*.62],[tr*.5,Rr]],28);b.c('chr');for(const s of[-1,1]){b.turn([0,0,0],[s,0,0],[[.030,.045],[.052,.038],[.058,.02],[.058,0]],18);for(let k=0;k<5;k++){const a=k*1.2566;b.rod([s*.020,Math.cos(a)*.062,Math.sin(a)*.062],[s*.034,Math.cos(a)*.062,Math.sin(a)*.062],.007,.006,6);}}}
  else if(o.cast){/* five split spokes */b.c(o.rim);for(let k=0;k<5;k++)for(const q of[-.16,.16]){const a=k*1.2566+q,c=k*1.2566+q*.55;b.loft([[.030,.040,a*0+k*1.2566+q*1.1,.018],[.020,Rr*.55,c,.012],[.026,Rr,a,.014]].map(([x,r,t,h])=>[[x,1],[x,-1],[-x,-1],[-x,1]].map(([X,e])=>[X,Math.cos(t)*r-Math.sin(t)*h*e,Math.sin(t)*r+Math.cos(t)*h*e])),{hard:()=>true});}b.turn([0,0,0],[1,0,0],[[-.05,0],[-.05,.045],[.05,.045],[.05,0]],18);}
  else{b.c(o.spk||'chr');const n=o.n||18;for(const s of[-1,1])for(let k=0;k<n;k++){const a=(k+(s>0?.5:0))/n*6.28319,w=(k%2?1:-1)*.42;b.tube([s*hw,Math.cos(a+w)*(hr+.012),Math.sin(a+w)*(hr+.012)],[s*tr*.18,Math.cos(a)*(Rr-.010),Math.sin(a)*(Rr-.010)],.0032,.0032,3,b.C);}
    /* hub and brake drum */
    b.c('alu');b.turn([0,0,0],[1,0,0],[[-hw-.006,.012],[-hw-.006,hr+.02],[-hw+.006,hr+.02],[-hw+.012,hr*.62],[hw-.012,hr*.62],[hw-.006,hr+.02],[hw+.006,hr+.02],[hw+.006,.012]],22);
    if(o.drum){const s=o.ds||1,D=o.drum;b.c(o.dc||'cast');b.turn([0,0,0],[s,0,0],[[hw*.2,.02],[hw*.2,D],[hw*.35,D+.007],[hw*.5,D],[hw*.65,D+.007],[hw*.8,D],[hw+.004,D+.007],[hw+.012,D-.006],[hw+.016,D*.55],[hw+.024,D*.5],[hw+.024,0]],26);}}
  if(o.big){b.c('ti');for(const s of[-1,1]){b.turn([0,0,0],[s,0,0],[[.066,.095],[.066,.150],[.073,.150],[.073,.095]],30);b.c('chr');}}
  b.c('nic');b.rod([-hw-.05,0,0],[hw+.05,0,0],.010,.010,8);return b;}
/* a mudguard over the wheel at (cy,cz): from angle a0 to a1, 0 forwards, pi/2 on top. val: how deep the sides come down */
function flGuard(b,cy,cz,R,w,a0,a1,o){o=o||{};const val=o.val||.018,cr=o.crown||.012,N=o.n||26,m=12,G=[];for(let j=0;j<=N;j++){const u=j/N,a=lerp(a0,a1,u),fl=o.flare?o.flare*Math.pow(Math.max(0,Math.abs(u*2-1)-.8)/.2,2):0,k=o.vf?o.vf(u):1,r=[];for(let i=0;i<=m;i++){const x=i/m*2-1,q=Math.abs(x),e=q>.62?Math.pow((q-.62)/.38,1.6):0,Q=R+cr*(1-x*x)+fl-val*k*e;r.push([Math.sign(x)*w*(q<.62?q/.62*.93:.93+.07*Math.sin(Math.min(1,(q-.62)/.2)*1.57)),cy+Math.sin(a)*Q,cz-Math.cos(a)*Q]);}G.push(r);}b.loft(G,{open:true});
  /* a rolled edge */
  if(o.edge){b.c(o.edge);for(const i of[0,m])b.pipe(G.filter((_,j)=>j%2===0||j===N).map(r=>r[i]),.0035,5,N);}}
const flArc=(cy,cz,R,a)=>[0,cy+Math.sin(a)*R,cz-Math.cos(a)*R];
/* a finned barrel from a to b */
function flBarrel(B,a,b,n,wx,wz,o){o=o||{};const A=new THREE.Vector3(...a),D=new THREE.Vector3(...b).sub(A),L=D.length(),M=new THREE.Matrix4().compose(A,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.clone().normalize()),new THREE.Vector3(1,1,1));
  B.in(M,()=>{const rg=(y,x,z,p)=>{const l=[];for(let i=0;i<20;i++){const t=(i+.5)/20*6.28319,c=Math.cos(t),s=Math.sin(t),e=2/(p||3.2);l.push([Math.sign(c)*Math.pow(Math.abs(c),e)*x,y,Math.sign(s)*Math.pow(Math.abs(s),e)*z]);}return l;};
    B.c(o.core||'iron');B.loft([rg(0,wx*.66,wz*.66),rg(L,wx*.66,wz*.66)]);const hd=o.head===undefined?.62:o.head;
    for(let k=0;k<n;k++){const u=(k+.5)/n,y=u*L,h=L/n*.24;B.c(u>hd?(o.hc||'alu'):(o.bc||'iron'));const f=(o.tp?1-o.tp*Math.abs(u-.6):1)*(u>hd&&o.hw||1);B.loft([rg(y-h,wx*f,wz*f),rg(y+h,wx*f,wz*f)],{cap:true,hard:()=>true});}});return M;}
/* the lamp: a drum, a rim and a glass, pointing along -z from its middle. Returns the glass on its own */
function flLamp(b,r,d,col,o){o=o||{};b.c(col);b.turn([0,0,d],[0,0,-1],[[0,.004],[.010,r*.42],[d*.35,r*.78],[d*.8,r*.98],[d*1.2,r]],24);b.c(o.rim||'chr');b.turn([0,0,-d*.2],[0,0,-1],[[-.004,r*1.005],[.004,r*1.05],[.018,r*1.05],[.024,r*.96],[.022,r*.90]],26);
  if(o.peak){b.c(o.peak);const G=[];for(let j=0;j<=1;j++){const l=[];for(let i=0;i<=12;i++){const a=lerp(.35,2.79,i/12),R=r*1.06;l.push([Math.cos(a)*R,Math.sin(a)*R+(j?.004:0),-d*.2-.012-j*(.012+.035*Math.sin((i/12)*Math.PI))]);}G.push(l);}b.loft(G,{open:true});}
  const g=new BB();g.c('lens');const L=[];for(let i=0;i<=5;i++){const t=i/5;L.push([.022+.012*(1-t*t),r*.92*t]);}g.turn([0,0,-d*.2],[0,0,-1],L.reverse(),24);return g;}
const flTailLamp=(b,x,y,z,r)=>{b.turn([x,y,z],[0,0,1],[[0,r*.9],[.012,r],[.022,r*.8],[.028,r*.4],[.029,0]],14);};
/* leather or vinyl from slices, with piping round the edge */
const flPiping=(b,L,h,col,r)=>{b.c(col);for(const s of[-1,1]){const P=[];for(let i=1;i<L.length-1;i+=1){const q=L[i],y=q[2]+h*(h>0?q[3]:q[4]);P.push([s*(flSide(L,q[0],y)+.001),y,q[0]]);}b.pipe(P,r||.0045,5,P.length*4);}};
/* round and rounded mirrors: a shell and a face, about their own middle and facing the rider (+z) */
function flMirror(w,h,p,col){const b=new BB();b.c(col);const rg=(k,z)=>{const l=[];for(let i=0;i<22;i++){const a=i/22*6.28319,c=Math.cos(a),s=Math.sin(a),e=2/p;l.push([Math.sign(c)*Math.pow(Math.abs(c),e)*w*k,Math.sign(s)*Math.pow(Math.abs(s),e)*h*k,z]);}return l;};b.loft([rg(.15,-.030),rg(.62,-.024),rg(.95,-.008),rg(1,.004),rg(.93,.006)],{cap:false});return b;}
function flMirrorGlass(s,w,h,p){const n=26,q=[0,0,0],uv=[],ix=[],g=new THREE.BufferGeometry(),as=Math.min(1,w/h/1.333),U=x=>{const t=clamp(.5+x/w*.5*as,0,1);return s<0?lerp(1,.5,t):lerp(.5,0,t);};uv.push(U(0),.5);for(let i=0;i<=n;i++){const a=i/n*6.28319,c=Math.cos(a),k=Math.sin(a),e=2/p,x=Math.sign(c)*Math.pow(Math.abs(c),e)*w*.93,y=Math.sign(k)*Math.pow(Math.abs(k),e)*h*.93;q.push(x,y,0);uv.push(U(x),.5+y/h*.5*Math.min(1,1.333*h/w));if(i)ix.push(0,i,i+1);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
/* the hand and everything on the grip is drawn where the starter's grip is, then moved to this bike's */
const GRIP0=new THREE.Vector3(.385,.1045,.1285),GRIPD=new THREE.Vector3(.13,.013,.027).normalize();
function gripMat(s,at,dir,pitch){const m=v=>new THREE.Vector3(v.x*s,v.y,v.z),D=m(new THREE.Vector3(...dir).normalize()),q=new THREE.Quaternion().setFromUnitVectors(m(GRIPD),D).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),pitch||0)),g0=m(GRIP0);
  return new THREE.Matrix4().compose(new THREE.Vector3(at[0]*s,at[1],at[2]).sub(g0.clone().applyQuaternion(q)),q,new THREE.Vector3(1,1,1));}
