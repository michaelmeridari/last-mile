/* ---------- Tortanya: down the river ----------
   The kayaks, the river they go down, and what there is to see on the way from the plunge pool to Lake Memequa. The camp at the other end,
   the hut at this one and everybody you talk to are in js/ttcamp.js. Where the river falls, the beach and the cave's hollow are worked out in
   js/am/tortanya.js (TKRAP, TKBEACH, TKCAVE), since the ground has to know.
     TKV.on       (sit.js) you, in a boat, on the rope or in the water: main.js leaves your feet alone while it's set. {k:'b'} a boat, 'w' the swing, 'j' in the air or swimming
     tkAt(x,z,i)  where that is on the river: _tk {i, s metres along, d metres to the right of the middle, hw, y, tx, tz, e}. i: a guess at the index, for speed
     tkRoom(x,z,i) metres of water a boat has round it there, minus on land. The river, the cave and the lake all count
     tkFlow(x,z)  which way the water's going, into _tkf {x,z}: slower at the sides, backwards behind a rock
     tkY(x,z)     the top of the water there, waves and all. The same sum is in the shader (TKW_GLSL)
     TKROCK       every rock a boat can hit: {x,z,r,h,s,d}. Push to it with tkRock()
     TKLAND       where you can get in and out: {k, n, x,z,yaw (the boat), fx,fz,fyaw (you)}
     TKSPOT       things to do on foot: {x,z,r,p (or a function),f,on}
     TKS, tkKeep  what's saved, all of it under lm-river
     tkOut, tkIn  the bit of the co-op message that says where your boat is (TK), 14 to 20 characters and only while you've one out */
const TKL=TTRIV[TTRIV.length-1].s,_tk={i:1,s:0,d:0,hw:8,y:96,tx:0,tz:1,e:0,t:0},_tkf={x:0,z:0,v:0};
const TKS={st:[],best:{s:0,d:0},mate:{},runs:0,post:0,col:0,flip:0,far:0,cap:0,fish:0};
try{const q=JSON.parse(localStorage.getItem('lm-river')||'{}');if(Array.isArray(q.st))TKS.st=q.st.filter(v=>Number.isInteger(v)&&v>=0&&v<40);if(q.best)for(const k of['s','d'])TKS.best[k]=num(q.best[k],0,9999,0);for(const k of['runs','post','col','flip','far','cap'])TKS[k]=num(q[k],0,1e6,0);
  if(q.mate&&typeof q.mate==='object')for(const n of Object.keys(q.mate).slice(0,8)){const m=cleanName(n),v=q.mate[n]||{};if(m)TKS.mate[m]={s:num(v.s,0,9999,0),d:num(v.d,0,9999,0)};}}catch(_){}
const tkKeep=()=>{try{localStorage.setItem('lm-river',JSON.stringify(TKS));}catch(_){}};

/* ================= the water, in sums ================= */
function tkAt(x,z,h){const P=TTRIV,n=P.length;let a=1,b=n-1,bd=1e18;if(h!==undefined){a=Math.max(1,h-3);b=Math.min(n-1,h+4);}
  for(let i=a;i<=b;i++){const p=P[i-1],q=P[i],dx=q.x-p.x,dz=q.z-p.z;let t=((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const ex=x-p.x-t*dx,ez=z-p.z-t*dz,e=ex*ex+ez*ez;if(e<bd){bd=e;_tk.i=i;_tk.t=t;}}
  if(h!==undefined&&bd>3600&&_tk.i!==1&&_tk.i!==n-1)return tkAt(x,z);
  const p=P[_tk.i-1],q=P[_tk.i],t=_tk.t,l=Math.hypot(q.x-p.x,q.z-p.z)||1;_tk.tx=(q.x-p.x)/l;_tk.tz=(q.z-p.z)/l;_tk.e=Math.sqrt(bd);_tk.d=-(x-p.x)*_tk.tz+(z-p.z)*_tk.tx;_tk.s=lerp(p.s,q.s,t);_tk.hw=lerp(p.hw,q.hw,t);_tk.y=lerp(p.y,q.y,t);return _tk;}
/* a spot d metres right of the middle, s along */
function tkSpot(s,d){const P=TTRIV;let i=clamp(Math.floor(s/20),1,P.length-1);while(i>1&&P[i-1].s>s)i--;while(i<P.length-1&&P[i].s<s)i++;const p=P[i-1],q=P[i],t=clamp((s-p.s)/(q.s-p.s),0,1),l=Math.hypot(q.x-p.x,q.z-p.z),tx=(q.x-p.x)/l,tz=(q.z-p.z)/l;return{x:lerp(p.x,q.x,t)-tz*d,z:lerp(p.z,q.z,t)+tx*d,y:lerp(p.y,q.y,t),hw:lerp(p.hw,q.hw,t),bk:lerp(p.bk,q.bk,t),tx,tz,i,s,d};}
const tkAmp=s=>{let a=.025;for(const r of TKRAP)a+=r.a*smooth(r.s-14,r.s+14,s)*smooth(r.s+r.l+42,r.s+r.l-4,s);return a;};
/* how fast the middle of it goes */
const tkSp=s=>{let v=2.3;for(const r of TKRAP)v+=(.6+r.a*5.4)*smooth(r.s-40,r.s+10,s)*smooth(r.s+r.l+45,r.s+r.l,s);return v*smooth(12,85,s)*lerp(.18,1,smooth(TKL-15,TKL-170,s));};
/* TKW_GLSL has the same sum */
function tkWave(s,u,A,t){u=u*u;const e=Math.max(0,1-u*u);u=Math.sqrt(u);return e*(A*(.62*Math.sin(s*.80+.9*Math.sin(t*.5)+u*1.1)+.38*Math.sin(s*1.9-t*1.1+u*3))+.018*Math.sin(s*1.1-t*1.6+u*5)+.012*Math.sin(s*2.7+t*1.9));}
const TKW_GLSL='float tkw(float s,float u,float A,float t){u=abs(u);float e=max(0.,1.-u*u*u*u);return e*(A*(.62*sin(s*.80+.9*sin(t*.5)+u*1.1)+.38*sin(s*1.9-t*1.1+u*3.))+.018*sin(s*1.1-t*1.6+u*5.)+.012*sin(s*2.7+t*1.9));}\n';
const tkInCave=(x,z)=>Math.abs(x-TKCAVE.x)<60&&Math.abs(z-TKCAVE.z)<60?-tkCave(x,z):-99;
const tkLakey=(x,z)=>Math.abs(x-TTLAKE.x)<790&&Math.abs(z-TTLAKE.z)<680;
function tkRoom(x,z,h){const q=tkAt(x,z,h);let c=q.hw-.35-q.e;if(c<4){const k=tkInCave(x,z)-.35;if(k>c)c=k;}if(tkLakey(x,z)){ttRaw(x,z);if(TTF.lake-4.5>c)c=TTF.lake-4.5;}return c;}
function tkY(x,z,h){const q=tkAt(x,z,h),t=FX.time.value,u=q.d/(q.hw+2.2);if(q.e>q.hw+1.5){const c=tkInCave(x,z);if(c>-1)return TKCAVE.y+.012*Math.sin(x*1.3+t*1.4);return(tkLakey(x,z)?TTLAKE.y:q.y)+.03*Math.sin(x*.7+t*1.3)+.02*Math.sin(z*1.1-t);}
  return q.y+tkWave(q.s,u,tkAmp(q.s),t)*(q.e>q.hw?.4:1);}

/* ---- rocks. Along the quick bits there's always a way through, winding from side to side ---- */
const TKROCK=[],TKRB=[];
function tkRock(x,z,r,h,o){const q=tkAt(x,z),R=Object.assign({x,z,r,h,s:q.s,d:q.d,y:q.y},o);TKROCK.push(R);const i=_tk.i;(TKRB[i]=TKRB[i]||[]).push(R);return R;}
const tkWay=s=>{let c=0;for(let k=0;k<TKRAP.length;k++){const r=TKRAP[k];if(s>r.s-30&&s<r.s+r.l+30)c=[.30,.42,.50,.38][k]*Math.sin((s-r.s)/r.l*6.283*[.8,1.15,1.35,1.0][k]+[0,2.2,.6,3.4][k]);}return c;};
{const r=mulberry(4711);
  TKRAP.forEach((R,k)=>{const L=[];for(let n=0;n<R.l*3&&L.length<R.l*[.13,.17,.20,.16][k];n++){const s=R.s-6+r()*(R.l+16),q=tkSpot(s,0),d=(r()*2-1)*(q.hw+.2),w=.62+r()*r()*1.35;if(Math.abs(d-tkWay(s)*q.hw)<w+[2.7,2.2,1.95,2.2][k]||L.some(o=>Math.hypot(o.s-s,o.d-d)<o.r+w+(o.r+w>2?.9:.5)))continue;const p=tkSpot(s,d);L.push(tkRock(p.x,p.z,w,w*(.55+r()*.5),{q:1}));}});
  /* and one or two by the banks everywhere else, each with an eddy behind it to rest in */
  for(let s=150;s<TKL-190;s+=34+r()*46){if(TKRAP.some(R=>s>R.s-45&&s<R.s+R.l+25)||Math.abs(s-TKBEACH.s)<60||Math.abs(s-1560)<34||Math.abs(s-TKWALL.s)<30)continue;const q=tkSpot(s,0),e=r()<.5?-1:1,d=e*q.hw*(.62+.42*r()),w=.7+r()*1.2,p=tkSpot(s,d);tkRock(p.x,p.z,w,w*(.5+r()*.6));}
  /* the boulders round the plunge pool are ttland.js's: the same dice, so a boat knows where they are */
  {const P=TTRIV[0],r=mulberry(99);for(let i=0;i<34;i++){const a=(r()*.94+.53)*Math.PI*2*(i%2?1:-1),d=30+r()*11,s=.8+r()*2.6;if(Math.cos(a)<-.55&&i%3)continue;r();tkRock(P.x+Math.sin(a)*d,P.z+Math.cos(a)*d,s*1.12,s*.8,{old:1});}}}
/* the way the water's going. c: how much room there is, if you know */
function tkFlow(x,z,h,c){const q=tkAt(x,z,h),v0=tkSp(q.s),u=clamp(Math.abs(q.d)/q.hw,0,1);let v=v0*(1-.62*u*u),l=0;
  if(q.e>q.hw)v*=smooth(3.5,0,q.e-q.hw);
  for(let i=q.i-1;i<=q.i+1;i++){const L=TKRB[i];if(L)for(const R of L){if(R.old)continue;const g=(q.s-R.s)/R.r,b=(q.d-R.d)/R.r;if(g>-3.2&&g<=.2){const k=smooth(-3.2,-.8,g)*smooth(1.9,.3,Math.abs(b));l+=(b>=0?1:-1)*v0*.62*k;v*=1-.3*k;}else if(g>.2&&g<7.5){const w=1.15+.10*g,k=smooth(7.5,2,g)*Math.max(0,1-(b/w)*(b/w));v=lerp(v,-.38*v0,k);if(Math.abs(b)<w*1.3)l-=b*.10*v0*k;}}}
  /* the outside of a bend pulls */
  {const P=TTRIV,a=P[Math.max(0,q.i-3)],b=P[Math.min(P.length-1,q.i+2)];l-=(a.tx*b.tz-a.tz*b.tx)*v*.30;}
  _tkf.x=q.tx*v-q.tz*l;_tkf.z=q.tz*v+q.tx*l;_tkf.v=v;
  /* out from under the big falls */
  if(q.s<60){const P=TTRIV[0],dx=x-P.x,dz=z-(P.z-30),d=Math.hypot(dx,dz)||1,k=1.9*smooth(34,8,d);_tkf.x+=dx/d*k;_tkf.z+=dz/d*k;}
  if(tkLakey(x,z)&&q.s>TKL-60){/* a breeze behind you across the lake */const T=TKLAND.takeout;if(T){const dx=T.x-x,dz=T.z-z,d=Math.hypot(dx,dz)||1,k=.55*smooth(12,60,d);_tkf.x+=dx/d*k;_tkf.z+=dz/d*k;}}
  return _tkf;}
const TKLAND={},TKSPOT=[],TKDECK=[];

/* ---- decks: jetties, the jumping rock. {x,z,rot,hw,hd,y} ---- */
function tkDeckAdd(x,z,rot,hw,hd,y,solid){TKDECK.push({x,z,co:Math.cos(rot),si:Math.sin(rot),hw,hd,y,r:Math.hypot(hw,hd)});if(solid)addRect(x,z,hw-.3,hd-.3,rot,y-6,y-.75);}
{const f=surfaceH;surfaceH=function(x,z,p){if(x<-9400&&x>-12000&&z<-7300&&z>-10400&&TKDECK.length){let b=null;for(const d of TKDECK){const dx=x-d.x,dz=z-d.z;if(dx>d.r||dx<-d.r||dz>d.r||dz<-d.r)continue;const u=dx*d.co-dz*d.si,v=dx*d.si+dz*d.co;if(Math.abs(u)<=d.hw&&Math.abs(v)<=d.hd&&(p===undefined||d.y<p+.8)&&(b===null||d.y>b))b=d.y;}if(b!==null){const g=f(x,z,p);return g>b?g:b;}}return f(x,z,p);};}

/* ================= the water, to look at ================= */
const TKWM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x99a898,shininess:110,transparent:true,opacity:1,side:THREE.DoubleSide}),{key:'tkwater',noFlip:true,uniforms:{uSky:skyU.hor,uTop:skyU.top},vert:'attribute vec4 aS;attribute vec4 aT;varying vec4 vS;varying vec3 vN,vQ;'+TKW_GLSL,
  vertMain:'{float w0=tkw(aS.x,aS.y,aS.z,uTime),w1=tkw(aS.x+.35,aS.y,aS.z,uTime);transformed.y+=w0;float sl=(w1-w0)/.35;vN=normalize(vec3(-sl*aT.x,1.,-sl*aT.y));vNormal=normalize(normalMatrix*vN);vS=aS;vQ=vec3(aT.z,aT.w,w0/(aS.z+.04));}',
  frag:'uniform vec3 uSky,uTop;varying vec4 vS;varying vec3 vN,vQ;float tkn(vec2 q){return vn(q*vec2(.62,.26))*.62+vn(q*vec2(1.7,.8))*.38;}',
  /* the pattern is carried along in two copies, each starting again while the other's showing, so it never gets pulled out of shape */
  color:`{vec2 w=vWP.xz;float px=length(fwidth(w)),nr=smoothstep(1.6,.12,px),md=smoothstep(7.,.7,px),T=2.2,a=fract(uTime/T),b=fract(uTime/T+.5),m=abs(a*2.-1.),L=vQ.x*vS.y,S=vS.x,v=vS.w,u=abs(vS.y);
    vec2 q1=vec2(L,S-v*T*(a-.5)),q2=vec2(L+5.7,S-v*T*(b-.5)+17.);float n=mix(tkn(q1),tkn(q2),m),f1=mix(vn(q1*2.6),vn(q2*2.6),m),f2=mix(vn(q1*2.3+40.),vn(q2*2.3+40.),m),f3=mix(vn(q1*7.),vn(q2*7.),m);
    float ru=.10+.16*smoothstep(1.5,5.,v);vec3 N=normalize(vN+vec3(f1-.5+(f3-.5)*.5,0.,f2-.5)*ru*2.*nr),V=normalize(cameraPosition-vWP);float fr=.05+.95*pow(1.-clamp(dot(N,V),0.,1.),4.2);vec3 R=reflect(-V,N);
    vec3 wl=mix(vec3(.42,.20,.10)*(.75+.5*vn(vec2(vS.x*.05,R.y*9.))),vec3(.10,.17,.06),vQ.y),sk=mix(uSky,uTop,smoothstep(.25,.9,R.y)*.7),re=mix(wl,sk,smoothstep(.10,.50,R.y+.10*(vn(w*.06)-.5)));
    vec3 c=mix(vec3(.052,.150,.118),vec3(.27,.235,.125),smoothstep(.62,1.02,u+.10*(n-.5)));c=mix(c,vec3(.10,.27,.21),smoothstep(.3,1.,vQ.z)*smoothstep(.1,.3,vS.z)*.7);c*=.86+.28*n*md;c=mix(c,re,fr*.92);
    float A=smoothstep(.06,.34,vS.z),fo=A*.60+.10*smoothstep(.92,.99,u)+.02*smoothstep(1.,2.2,v),cr=vQ.z*.18*A,e=n*.62+f1*.24+f3*.14*nr+cr,t=1.02-fo*.78,k=smoothstep(t-.05,t+.13,e)*(.35+.65*md)+A*.10;
    c=mix(c,vec3(.92,.95,.92)*(1.-uNight*.72),clamp(k,0.,1.)*.92);diffuseColor.rgb=c*(1.-uNight*.30);diffuseColor.a=mix(.93,.985,A)*smoothstep(1.10,1.0,u);}`});
/* how leafy it is there, for what the water reflects */
function*tkRiver(){const CH=15;for(let i0=0;i0<TTRIV.length-1;i0+=CH){const i1=Math.min(TTRIV.length-1,i0+CH),c=TTRIV[(i0+i1)>>1],geo=[];
    for(const lo of[0,1]){const pos=[],aS=[],aT=[],idx=[],M=lo?4:10;let rows=0,s=TTRIV[i0].s;const end=TTRIV[i1].s;
      for(;;){const A=tkAmp(s),p=tkSpot(s,0),a=TTRIV[p.i-1],b=TTRIV[p.i],t=clamp((s-a.s)/(b.s-a.s),0,1);let nx=-lerp(a.tz,b.tz,t),nz=lerp(a.tx,b.tx,t);const l=Math.hypot(nx,nz);nx/=l;nz/=l;const hw=p.hw+2.2,jl=ttWild(p.x,p.z)*smooth(1900,2300,s),v=tkSp(s);
        for(let k=0;k<=M;k++){const u=k/M*2-1;pos.push(p.x+nx*hw*u-c.x,p.y,p.z+nz*hw*u-c.z);aS.push(s,u,A*(lo?.0:1),v);aT.push(nz,-nx,hw,jl);}
        if(rows){const N=M+1,q=(rows-1)*N;for(let k=0;k<M;k++)idx.push(q+k,q+k+N,q+k+1,q+k+1,q+k+N,q+k+N+1);}rows++;if(rows%40===0)yield;if(s>=end-.01)break;s=Math.min(end,s+(lo?12:A>.05?1.0:2.6));}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(aS,4));g.setAttribute('aT',new THREE.Float32BufferAttribute(aT,4));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(pos.length).map((_,q)=>q%3===1?1:0),3));g.setIndex(idx);geo.push(g);yield;}
    const m=new THREE.Mesh(geo[1],TKWM);m.position.set(c.x,0,c.z);m.renderOrder=1;m.userData.g=geo;ttStat(m,c.x,c.z,2900);TKWAT.push({m,x:c.x,z:c.z,geo,lo:1});yield;}}
const TKWAT=[];ttLater(tkRiver);

/* rocks: three lumps, stamped, dark and shiny where they're wet */
const TKRM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x3a3a36,shininess:26}),{key:'tkrock',vert:'varying float vH;',vertMain:'vH=(modelMatrix*instanceMatrix*vec4(transformed,1.)).y-(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).y;',frag:'varying float vH;',
  color:'{float a=vn(vWP.xz*1.4+vWP.y*2.),b=vn(vWP.xz*6.+vWP.y*7.),c=vn(vec2(vWP.y*5.+a*2.,1.));diffuseColor.rgb*=(.62+.42*a+.22*b)*(.82+.26*c);float w=smoothstep(.34,.10,vH+a*.16);diffuseColor.rgb*=mix(1.,.36,w);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.24,.10),smoothstep(.62,.85,a)*smoothstep(.15,.4,vH)*.45);}'});
function tkLump(seed,flat){const g=new THREE.IcosahedronGeometry(1,3),P=g.attributes.position,N=g.attributes.normal,v=new THREE.Vector3(),f=(x,y,z)=>{let k=1+.30*gnoise(x*1.3+seed,z*1.3+y)+.14*gnoise(x*2.9+y*2+seed,z*2.9);let Y=y*k;if(flat&&Y>.40)Y=.40+(Y-.40)*.12;return v.set(x*k*1.0,Y,z*k*1.0);},A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),n=new THREE.Vector3(),t=new THREE.Vector3();
  for(let i=0;i<P.count;i++){n.set(P.getX(i),P.getY(i),P.getZ(i)).normalize();t.set(-n.z,0,n.x);if(t.lengthSq()<1e-4)t.set(1,0,0);t.normalize();const b=new THREE.Vector3().crossVectors(n,t),e=.05,at=(p,o)=>{const w=n.clone().addScaledVector(t,p).addScaledVector(b,o).normalize();return f(w.x,w.y,w.z);};A.copy(at(0,0));B.copy(at(e,0)).sub(A);C.copy(at(0,e)).sub(A);P.setXYZ(i,A.x,A.y,A.z);B.cross(C).normalize();if(B.dot(n)<0)B.negate();N.setXYZ(i,B.x,B.y,B.z);}return g;}
/* the white water round each of them: a cushion in front, two lines trailing off behind, and a quiet patch between */
const TKFM=worldFX(new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-30}),{key:'tkfoam',vert:'attribute vec4 aS;attribute vec3 aL;varying vec3 vL;'+TKW_GLSL,vertMain:'transformed.y+=tkw(aS.x,aS.y,aS.z,uTime)+.02+.02*uTime*0.;vL=aL;',frag:'varying vec3 vL;',
  color:`{float x=abs(vL.x),g=vL.y,s=vL.z,c=1.02+.12*g,w=.14+.085*g,t=vn(vec2(vL.x*3.1,g*2.4-uTime*1.7*s))*.6+vn(vec2(vL.x*8.,g*6.-uTime*3.6*s))*.4,p=smoothstep(.42,.05,abs(length(vec2(vL.x,g*1.05))-1.12))*smoothstep(.5,-.2,g),a=smoothstep(w,w*.2,abs(x-c))*smoothstep(-.35,.5,g)*smoothstep(6.3,1.2,g),q=smoothstep(1.1,.2,x)*smoothstep(.5,1.3,g)*smoothstep(3.6,1.4,g)*.42;
    float k=smoothstep(.34,.74,(p*1.1+a+q)*(.45+.85*t));diffuseColor.rgb=vec3(.93,.96,.94)*(1.-uNight*.7);diffuseColor.a=k*.88*clamp(s*.9,0.,1.)*smoothstep(2.4,1.9,x);}`});
function*tkRocks(){const LG=[tkLump(3),tkLump(17),tkLump(41),tkLump(8,true)];yield;const ch=new Map();for(const R of TKROCK){if(R.old)continue;const k=Math.floor(R.s/300);let l=ch.get(k);if(!l)ch.set(k,l=[]);l.push(R);}
  for(const l of ch.values()){yield;const cx=l[0].x,cz=l[0].z,by=[[],[],[],[]];l.forEach((R,i)=>by[R.flat?3:i%3].push(R));
    by.forEach((L,v)=>{if(!L.length)return;const im=new THREE.InstancedMesh(LG[v],TKRM,L.length);L.forEach((R,i)=>{_fo.position.set(R.x-cx,R.y,R.z-cz);_fo.rotation.set(0,R.x*3.7%6.28,0);_fo.scale.set(R.r*1.02,R.flat?R.h/.42:R.h,R.r*1.02);_fo.updateMatrix();im.setMatrixAt(i,_fo.matrix);const j=ttWild(R.x,R.z);im.setColorAt(i,_fc.setRGB(lerp(.56,.36,j),lerp(.33,.33,j),lerp(.23,.27,j)));});im.position.set(cx,0,cz);im.frustumCulled=false;im.castShadow=GFX.q>=2;im.receiveShadow=true;ttStat(im,cx,cz,1200);});
    const pos=[],aS=[],aL=[],nm=[],idx=[];for(const R of l){const v=tkSp(R.s)*(R.q?1:.62);if(v<1)continue;const str=clamp((v-.7)/2.6,0,1.1),k0=pos.length/3;for(let j=0;j<=8;j++)for(let i=0;i<=6;i++){const a=(i/6*2-1)*2.4,b=lerp(-1.7,6.5,j/8),s=R.s+b*R.r,d=R.d+a*R.r,p=tkSpot(clamp(s,0,TKL),d);pos.push(p.x-cx,p.y,p.z-cz);aS.push(s,d/(p.hw+2.2),tkAmp(s),v);aL.push(a,b,str);nm.push(0,1,0);if(i&&j){const q=k0+j*7+i;idx.push(q-8,q-1,q-7,q-7,q-1,q);}}}
    if(!idx.length)continue;const g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',pos,3],['aS',aS,4],['aL',aL,3],['normal',nm,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));g.setIndex(idx);const m=new THREE.Mesh(g,TKFM);m.position.set(cx,0,cz);m.renderOrder=2;m.frustumCulled=false;ttStat(m,cx,cz,420);}}

/* ================= boats ================= */
const TKBM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x555550,shininess:46,side:THREE.DoubleSide}),{key:'tkboat',color:'diffuseColor.rgb*=.93+.10*vn(vWP.xz*3.+vWP.y*5.);'});
const TKPAINT_=[[0xf0a020,0xf6ecd4],[0x1f8f8a,0xf6ecd4],[0xc8402a,0xf6ecd4],[0x3f56a8,0xf0c04a],[0xe8c040,0x2a2622]],TKCOLN=['Marigold','Teal','Chilli','Evening','The painted one'];
/* hl: half its length. The deck's crown, the sides, the bottom: a ring at each station, bow at -z, the water at 0 */
const tkHullAt=(t,hw)=>{const a=Math.abs(t),w=hw*Math.pow(Math.max(0,1-Math.pow(a,2.3)),.72)*(t>0?1.02:1);return{w:Math.max(.006,w),sh:.17+.15*Math.pow(a,2.6),bt:-.115+.235*Math.pow(a,3.2),cr:(.075+(t<0?.03:0))*Math.pow(Math.max(0,1-a*a),.8)};};
function tkHull(b,hl,hw,ci,seats){const[C0,C1]=TKPAINT_[ci],D=new THREE.Color(C0),U=new THREE.Color(C1),K=new THREE.Color(0x1d2022),N=40,M=22,C=new THREE.Color();let pr=null;const painted=ci===4;
  for(let j=0;j<=N;j++){const t=-Math.cos(j/N*Math.PI),q=tkHullAt(t,hw),z=t*hl,r=[];for(let i=0;i<=M;i++){const a=i/M*6.28319,x=Math.sin(a),y=Math.cos(a);let X=x*q.w,Y,s=0;if(y>=0)Y=q.sh+q.cr*Math.pow(y,.8);else{Y=lerp(q.sh,q.bt,Math.pow(-y,.62));s=-y;}
      C.copy(s>.30?U:D);if(s>.02&&s<=.30)C.copy(K);if(painted&&y>.02){const k=Math.floor((z*4.2+Math.abs(x)*2.2))%3;C.setHex([0xe8c040,0x1f7f7c,0xc8452c][(k+3)%3]);}const nl=Math.hypot(x/q.w,y/.2)||1;r.push(b.v(X,Y,z,x/q.w/nl,y>=0?1/nl*.9+.2:y/.2/nl,t*.35,C));}
    if(pr)for(let i=1;i<=M;i++)b.i.push(pr[i-1],r[i-1],pr[i],pr[i],r[i-1],r[i]);pr=r;}
  const top=z=>{const q=tkHullAt(z/hl,hw);return q.sh+q.cr;};
  for(const z of seats){/* the rim round you, and the spray deck: a black skirt up to your ribs */
    const E=(r,y,a)=>[Math.sin(a)*r[0],y,z+Math.cos(a)*r[1]],n=22,Q=[[.235,.40,.0,K],[.245,.41,.045,K],[.225,.385,.05,K]],S=[[.225,.385,.045],[.20,.30,.075],[.185,.17,.17],[.175,.14,.27]];
    for(let k=0;k<n;k++){const a=k/n*6.28319,e=(k+1)/n*6.28319,y0=top(z)-.03;for(let i=1;i<Q.length;i++)b.quad(E(Q[i-1],y0+Q[i-1][2],a),E(Q[i-1],y0+Q[i-1][2],e),E(Q[i],y0+Q[i][2],e),E(Q[i],y0+Q[i][2],a),K);}
    b.sk=(b.sk||[]);b.sk.push({z,S,y0:top(z)-.03});}
  /* deck lines, grab loops, a rubbing strip */
  const L=(a,c,r,h)=>b.tube(a,c,r||.006,r||.006,5,h||0xe8e0c8);for(const e of[-1,1]){const z=e*(hl-.12),y=top(z);b.tube([-.03,y,z],[0,y+.05,z-e*.01],.011,.011,6,0x222426);b.tube([0,y+.05,z-e*.01],[.03,y,z],.011,.011,6,0x222426);}
  const F=seats[0]-.55,Y=z=>top(z)+.008,X=z=>tkHullAt(z/hl,hw).w*.72;for(let k=0;k<3;k++){const a=F-.16*k,c=F-.16*(k+1);L([-X(a)*.8,Y(a)-.02,a],[X(c)*.8,Y(c)-.02,c]);L([X(a)*.8,Y(a)-.02,a],[-X(c)*.8,Y(c)-.02,c]);}
  for(const s of[-1,1]){let p=null;for(let k=0;k<=8;k++){const z=lerp(-hl*.86,F-.55,k/8),q=[s*X(z),Y(z)-.028,z];if(p)L(p,q,.0055);p=q;}}
  b.cbox(0,top(seats[seats.length-1]+.62)+.004,seats[seats.length-1]+.62,.17,.02,.17,0x23262a,true);}
function tkSkirt(b){for(const{z,S,y0}of b.sk){const n=20,E=(r,a)=>[Math.sin(a)*r[0],y0+r[2],z+Math.cos(a)*r[1]];for(let i=1;i<S.length;i++)for(let k=0;k<n;k++){const a=k/n*6.28319,e=(k+1)/n*6.28319;b.quad(E(S[i-1],a),E(S[i-1],e),E(S[i],e),E(S[i],a),i===2?0x24282c:0x1b1e22);}}}
const TKSEAT=[[.10],[.72,-.62]],_tkG={};
/* geometry for a boat: two:0 or 1, in colour ci. in: with the spray decks on */
function tkBoatG(two,ci,sk){const k=two+'|'+ci+'|'+sk;if(_tkG[k])return _tkG[k];const b=new GB();tkHull(b,two?2.35:1.78,two?.355:.315,ci,TKSEAT[two]);if(sk)tkSkirt(b);else for(const z of TKSEAT[two]){const q=tkHullAt(0,.3);b.geo(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2),0x0c0d0e,new THREE.Matrix4().makeScale(.225,1,.385).setPosition(0,q.sh+q.cr-.012,z));b.cbox(0,q.sh+.06,z+.30,.28,.16,.03,0x3a3e44,true);}delete b.sk;return _tkG[k]=b.build();}
let _tkPG=null;
function tkPadG(){if(_tkPG)return _tkPG;const b=new GB();b.tube([-.74,0,0],[.74,0,0],.0155,.0155,9,0x24272a);for(const s of[-1,1]){b.tube([s*.18,0,0],[s*.52,0,0],.0175,.0175,9,0x3a3e42);b.geo(new THREE.SphereGeometry(1,16,12),(C,x,y,z)=>C.setHex(Math.abs(x)>.97?0xf6ecd4:0xe86a20).multiplyScalar(.9+.1*Math.sign(z)),new THREE.Matrix4().makeScale(.235,.092,.011).setPosition(s*.90,-.012,0));b.tube([s*.70,0,0],[s*1.02,-.006,0],.014,.006,7,0x24272a);b.tube([s*.62,0,0],[s*.635,0,0],.026,.026,10,0x15171a,true);}return _tkPG=b.build();}
/* somebody's post for the camp, in its dry bag, under the front bungees */
let _tkBG=null;function tkBagG(){if(_tkBG)return _tkBG;const b=new GB(),R=[[-.21,0],[-.20,.085],[-.10,.10],[.08,.10],[.17,.085],[.215,.05],[.245,.012]];for(let i=1;i<R.length;i++)for(let k=0;k<14;k++){const a=k/14*6.28319,e=(k+1)/14*6.28319,E=(r,q)=>[Math.cos(q)*r[1],Math.sin(q)*r[1]*(i>4?.35:.8)+.075,r[0]];b.quad(E(R[i-1],a),E(R[i-1],e),E(R[i],e),E(R[i],a),i===3?0xf6ecd4:0x2f66b8);}b.cbox(0,.08,.25,.19,.022,.05,0x1d2022,true);b.tube([-.10,.10,-.02],[.10,.10,-.02],.008,.008,5,0x1d2022);return _tkBG=b.build();}
/* what you're lent: a red and black buoyancy aid, and a helmet with holes in */
let _tkVG=[],_tkHG=null;
function tkVestG(f){if(_tkVG[f])return _tkVG[f];const p=new Tint(),T=BUILDS[f].T,A=new THREE.Color(.80,.20,.10),B=new THREE.Color(.10,.11,.12),Y=new THREE.Color(.93,.78,.18),R=[[.055,.024],[.065,.040],[.15,.044],[.215,.044],[.225,.030],[.235,.044],[.30,.044],[.35,.038],[.392,.018]].map(([y,o])=>{const k=y>.32?smooth(.42,.32,y):1;return pkRing(26,y,(pkCol(T,1,y)+o*.7)*(y>.32?lerp(.74,1,k):1),pkCol(T,2,y)+o,pkCol(T,3,y)+o*.9,0,0,.9);});
  pkSheet(p,R,[B,A,A,B,B,A,A,B]);for(const y of[.10,.225])pkSheet(p,[y-.010,y+.010].map(q=>pkRing(26,q,pkCol(T,1,q)+.036,pkCol(T,2,q)+.049,pkCol(T,3,q)+.044,0,0,.9)),B);for(const s of[-1,1])pkPatch(p,(u,v)=>[s*(.105+u*.024),lerp(.36,.44,v),lerp(-pkCol(T,2,.37)-.03,.03,v)],1,4,B);
  const z=-pkCol(T,2,.12)-.052;p.box(-.020,.09,z-.008,.020,.112,z+.004,Y,true);p.tone(Y);p.box(-.020,.215,-pkCol(T,2,.22)-.058,.020,.237,-pkCol(T,2,.22)-.046,Y,true);p.tone(B);p.box(.045,.27,-pkCol(T,2,.29)-.062,.115,.33,-pkCol(T,2,.29)-.040,B,true);return _tkVG[f]=p.build();}
function tkHelmG(){if(_tkHG)return _tkHG;const p=new GB(),A=new THREE.Color(.90,.78,.20),B=new THREE.Color(.13,.14,.15),n=28,m=10,pr=[];let q=null;for(let j=0;j<=m;j++){const r=[];for(let i=0;i<=n;i++){const a=i/n*6.28319,lo=.38-.30*Math.pow(Math.max(0,Math.sin(a*1)),2)*.0-.42*smooth(.2,.9,Math.abs(Math.cos(a)))*.5-(Math.sin(a)>.3?.34:0),e=lerp(lo,1.5708,j/m),c=Math.cos(e);r.push([Math.cos(a)*c*.112,.012+Math.sin(e)*.132,.006+Math.sin(a)*c*.128]);}if(q)for(let i=1;i<=n;i++)p.quad(q[i],q[i-1],r[i-1],r[i],j===1?B:(i%7===0&&j>2&&j<8)?B:A);q=r;}
  for(const s of[-1,1]){p.tube([s*.104,.03,-.01],[s*.070,-.095,-.030],.005,.005,5,B);p.tube([s*.070,-.095,-.030],[0,-.118,-.055],.005,.005,5,B);}return _tkHG=p.build();}
/* put it on, or take it off again */
function tkGear(c,on){if(!!c.tkOnn===on){if(on&&c.tkF!==c.kit.look[0]){c.tkF=c.kit.look[0];c.tkVest.geometry=tkVestG(c.tkF);}return;}c.tkOnn=on;
  if(on&&!c.tkVest){c.tkF=c.kit.look[0];c.tkVest=new THREE.Mesh(tkVestG(c.tkF),courierMat);c.tkVest.frustumCulled=false;c.torso.add(c.tkVest);if(c.head){c.tkLid=new THREE.Mesh(tkHelmG(),helmMat);c.head.add(c.tkLid);}}
  c.tkVest.visible=on;if(c.tkLid)c.tkLid.visible=on;if(c.bag)c.bag.visible=!on&&!packOf(c.kit.look).none;for(const L of[c.th,c.sh,c.boot])for(const m of L)m.visible=!on;c.pelvis.visible=!on;if(c.skirt&&c.skirt.g)c.skirt.g.visible=!on;}

/* ---- how a paddle is held. st: {th, ps, y} eased towards where the stroke wants it ---- */
const _tkA=new THREE.Vector3(),_tkB=new THREE.Vector3(),_tkQ=new THREE.Quaternion(),_tkE=new THREE.Euler(0,0,0,'YXZ'),_tkO={p:new THREE.Vector3(),q:new THREE.Quaternion()};
const tkPd=()=>({k:0,p:1,q:0,th:.06,ps:0,y:.44,z:-.44,rev:0,dip:false,dur:.92,wx:0,wy:0,wz:0});
function tkPadTick(o,dt,brace){let th=.05*Math.sin(FX.time.value*.9),ps=.10,y=.43,z=-.42;if(o.k&&o.p<1){const p=o.rev?1-o.p:o.p,w=smooth(.04,.22,p)*smooth(.92,.74,p);ps=-o.k*lerp(.92,-.62,smooth(.05,.95,p));th=-o.k*(.16+.80*w);y=lerp(.52,.60,w);z=-.47;}else if(brace){th=.62*(brace);ps=-.1;y=.40;z=-.38;}
  const e=1-Math.exp(-dt*17);o.th+=(th-o.th)*e;o.ps+=(ps-o.ps)*e;o.y+=(y-o.y)*e;o.z+=(z-o.z)*e;}
/* the paddle's own turn, in the boat's space: +x of it is the right blade */
const tkPadQ=o=>_tkQ.setFromEuler(_tkE.set(.10,-o.ps,o.th,'YXZ'));
function tkPose(c,o,lean){c.onFoot=true;c.tm=undefined;courierTrunk(c,0,.10,.10,.10+.05*Math.cos(o.ps*2),-o.ps*.34,lean*.3);tkPadQ(o);const P1=c.pole||(c.pole=_V(0,0,0));for(const i of[0,1]){const s=i?1:-1;c.wr[i].set(s*.37,0,.0).applyQuaternion(_tkQ);c.wr[i].x+=0;c.wr[i].y+=o.y+.012;c.wr[i].z+=o.z+.045;c.mitt[i].visible=true;P1.set(s*.75,-.75,.15);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0]*(c.fp?1.18:1.08),ARM[1]*(c.fp?1.18:1.08),P1,c.j));}
  if(c.head){c.helmet.visible=false;c.face.visible=true;c.head.rotation.set(-.04,-o.ps*.10,-lean*.4);c.shut.visible=(FX.time.value*.23+c.seed*.37)%1>.968;}}
/* one boat you can see: hull, paddles, whatever's on deck */
function tkBoat(two,ci){const g=new THREE.Group(),h=new THREE.Mesh(tkBoatG(two,ci,1),TKBM);h.castShadow=GFX.q>=2;h.receiveShadow=true;g.add(h);const pads=TKSEAT[two].map(()=>{const m=new THREE.Mesh(tkPadG(),TKBM);m.frustumCulled=false;m.castShadow=GFX.q>=2;g.add(m);return m;}),bag=new THREE.Mesh(tkBagG(),TKBM);bag.position.set(0,.285,TKSEAT[two][two]-.83);bag.visible=false;g.add(bag);g.visible=false;scene.add(g);
  return{g,h,pads,bag,two,ci,x:0,z:0,y:0,yaw:0,roll:0,pit:0,i:1,vx:0,vz:0,w:0,rv:0,pd:[tkPd(),tkPd()],ash:null,cap:0,post:false};}
const tkDrop=b=>{if(b)scene.remove(b.g);};
function tkLook(b,two,ci){if(b.two===two&&b.ci===ci)return;b.ci=ci;b.h.geometry=tkBoatG(two,ci,1);}

/* ================= you, in one =================
   TKB: your boat, wherever it is, or null. TKV.on.seat 0: whoever steers (the back seat of a double), 1: the front of somebody else's.
   A tap of A is one stroke of the left blade and D one of the right, as in the real thing, so A turns you right; W paddles by itself, and then
   A and D lean on whichever side takes you that way. S is backwards. Shift with A or D leans you over; space holds the paddle flat on the water. */
let TKB=null;
const TKM=new Map(),TKR={on:false,t:0,far:0,k:'s',say:0,fin:null};      /* mates' boats; the run you're on */
const tkMine=()=>TKV.on&&TKV.on.k==='b'?TKV.on:null;
/* the double a mate has out that you're in, or could be: {m, b} */
function tkDouble(r,x,z){let q=null,bd=r;for(const[id,b]of TKM){if(!b.two||!b.s||b.s.k==='c')continue;const m=COOP.mates.get(id);if(!m)continue;const d=Math.hypot(b.x-x,b.z-z);if(d<bd){bd=d;q={m,b,id};}}return q;}
const tkFull=id=>{for(const[k,m]of COOP.mates)if(k!==id&&m.s.tk&&m.s.tk.k==='c'&&tkRode(k)===id)return true;return false;};
/* which double a mate in a front seat is in: the nearest */
function tkRode(k){const m=COOP.mates.get(k);if(!m)return null;let q=null,bd=9;for(const[id,b]of TKM)if(id!==k&&b.two&&b.s&&b.s.k!=='c'){const d=Math.hypot(b.x-m.s.fx,b.z-m.s.fz);if(d<bd){bd=d;q=id;}}if(TKB&&TKB.two){const d=Math.hypot(TKB.x-m.s.fx,TKB.z-m.s.fz);if(d<bd)q='me';}return q;}
/* whoever's in the front of yours: a mate, or null */
const tkFront=()=>{if(!TKB||!TKB.two)return null;for(const[k,m]of COOP.mates)if(m.s.tk&&m.s.tk.k==='c'&&tkRode(k)==='me')return m;return null;};

function tkTake(two,at){const L=TKLAND[at||'putin'];if(P.job&&P.job.at==='hand'){toast('Put the parcel down first');return;}if(TKB)tkDrop(TKB);TKB=tkBoat(two,TKS.col);Object.assign(TKB,{x:L.x,z:L.z,yaw:L.yaw,i:tkAt(L.x,L.z).i,ash:L.k});TKB.g.visible=true;tkGetIn(0);if((at||'putin')==='putin')Object.assign(TKR,{on:true,t:0,far:0,k:two?'d':'s',go:false,fin:null,skip:false});}
function tkGetIn(seat,b){const c=camera.getWorldPosition(_tkA);CINE.sit=null;if(SHF.work)leaveWork();b=b||TKB;TKV.on={k:'b',seat,b,t:0,age:0,look:0,lookP:-.10,sy:FT.yaw,sp:FT.pitch,from:[c.x,c.y,c.z,FT.yaw,FT.pitch],hold:0,sync:0,tap:0};if(seat===0){b.ash=null;b.vx=b.vz=b.w=b.rv=0;}FT.hop=0;for(const q in keys)keys[q]=false;sfx('step-wood',.4);if(b.post&&seat===0)TKV.on.post=1;
  if(!told('kayak'))tell('dispatch',['Maud here, on a card, since there\'s no signal where you\'re going. Yema\'s written it down for you.','{w} paddles for you, and {a} and {d} steer. Let go of {w} and {a} is your left blade and {d} your right, one stroke each. {s} goes backwards.','Shift with {a} or {d} leans you over. Space lays the paddle flat on the water, which is what to do when it all gets lively. If you tip over, nobody saw.']);}
/* let go of everything. Where your feet are is up to whoever calls it */
function tkFree(){const o=TKV.on;if(!o)return;TKV.on=null;rig.rotation.x=rig.rotation.z=0;leanG.rotation.set(0,0,0);tkWet(0);if(MYSELF){tkGear(MYSELF.walk,false);MYSELF.walk.g.rotation.set(0,FT.yaw,0);}}
/* out, at a landing */
function tkOutAt(L){const o=tkMine();if(!o)return;const p=rig.position.clone(),a=rig.rotation.y+head.rotation.y,s=o.seat;if(s===0){const b=o.b;b.ash=L.k;b.vx=b.vz=b.w=b.roll=b.rv=0;b.x=L.x;b.z=L.z;b.yaw=L.yaw;}tkFree();FT.x=L.fx+s*1.1;FT.z=L.fz;FT.yaw=L.fyaw;FT.pitch=0;FT.y=surfaceH(FT.x,FT.z,L.fy||120);TKV.land={p,a,t:0};sfx('step-wood',.4);if(L.done)L.done(o);}
/* the nearest place to get out, if you've slowed down for it */
function tkLanding(b){let q=null,bd=9;for(const k in TKLAND){const L=TKLAND[k],d=Math.hypot(L.x-b.x,L.z-b.z);if(d<(L.r||9)&&d<bd+9&&(!q||d<bd)){bd=d;q=L;}}return q;}
/* had enough: carried back up to Yema, dry */
function tkGiveUp(){blackout(()=>{const o=tkMine();if(!o)return;const L=TKLAND.putin;tkFree();if(TKB){tkDrop(TKB);TKB=null;}TKR.on=false;FT.x=L.fx-2;FT.z=L.fz;FT.y=surfaceH(FT.x,FT.z,120);FT.yaw=L.fyaw+2;toast('Yema','"I had a cousin walk you back up. No, don\'t thank him, he likes it."');});}

/* ---- paddling ---- */
const tkKey=k=>!!keys[k],tkCan=live=>live&&!phoneOpen&&!SHF.work&&!boardOpen;
/* one paddler's strokes. in_: {w,s,l,r}: paddling by itself, backwards, left blade, right blade. Gives back how hard, -1 to 1, and which side */
function tkStroke(o,in_,dt){const was=o.p;let f=0;
  const on=in_.w||in_.s,want=in_.l&&!in_.r?-1:in_.r&&!in_.l?1:0;
  if(o.k){o.p+=dt/o.dur;const p=o.p;f=Math.sin(Math.PI*clamp((p-.14)/.68,0,1));f=f>0?f:0;}
  /* taps are remembered for a moment, so a quick left, right, left all get done */
  if(!on){if(want&&want!==o.held&&o.k&&o.p<.98)o.q=want;}o.held=want;
  if(!o.k||o.p>=1){const k0=o.k;o.k=0;o.p=1;if(on){o.k=k0?-k0:o.last?-o.last:-1;o.dur=.92;}else if(o.q||want){o.k=o.q||want;o.q=0;o.dur=o.k===k0?.86:.70;}if(o.k){o.p=0;o.rev=!!in_.s;o.last=o.k;o.dip=false;o.new=true;}}
  if(o.k&&!o.dip&&o.p>.17){o.dip=true;o.splash=1;}if(o.k&&was<.80&&o.p>=.80)o.splash=2;return o.k?f*(o.rev?-1:1):0;}
/* where a blade is in the world */
function tkBlade(b,seat,o,out){const s=o.k||1;tkPadQ(o);out.set(s*.92,0,0).applyQuaternion(_tkQ);out.y+=o.y;out.z+=o.z+TKSEAT[b.two][seat];return out.applyQuaternion(b.g.quaternion).add(b.g.position);}
const TKRING=[];function tkRing(x,y,z,size,life){ring(x,z,size,life);FOAM[_fi].m.position.y=y+.03;}
function tkSplish(b,seat,o,mine){if(!o.splash)return;const w=o.splash;o.splash=0;if(Math.hypot(b.x-bodyX(),b.z-bodyZ())>60)return;const q=tkBlade(b,seat,o,_tkB),y=tkY(q.x,q.z,b.i);if(w===1){tkDrops(q.x,y,q.z,8,1.25);tkRing(q.x,y,q.z,.8,1.5);if(SFX['paddle-dip'])sfxAt('paddle-dip',mine?.55:.4,q.x,y,q.z);else sfxAt('bath-splash',mine?.13:.10,q.x,y,q.z);}else{tkDrops(q.x,y+.25,q.z,5,.5);tkRing(q.x,y,q.z,.5,1.1);}}
/* drops of water */
const TKD={im:null,L:[]};
function tkDrops(x,y,z,n,k){const D=TKD;if(!D.im){const im=D.im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.026,0),new THREE.MeshLambertMaterial({color:0xe4efec,emissive:0x3a4846}),150);im.frustumCulled=false;im.count=0;scene.add(im);}for(let i=0;i<n&&D.L.length<150;i++){const a=Math.random()*6.28,q=(.25+Math.random()*.8)*k;D.L.push([x,y,z,Math.cos(a)*q,(.7+Math.random()*1.5)*k,Math.sin(a)*q,0,.6+Math.random()*.9]);}}
function tkDropsTick(dt){const D=TKD;if(!D.im||!D.L.length&&!D.im.count)return;let n=0,w=0;for(const q of D.L){q[6]+=dt;q[4]-=9.8*dt;q[0]+=q[3]*dt;q[1]+=q[4]*dt;q[2]+=q[5]*dt;if(q[6]>.85)continue;D.L[w++]=q;_fo.position.set(q[0],q[1],q[2]);_fo.rotation.set(0,0,0);_fo.scale.setScalar(q[7]);_fo.updateMatrix();D.im.setMatrixAt(n++,_fo.matrix);}D.L.length=w;D.im.count=n;D.im.instanceMatrix.needsUpdate=true;}

/* ---- the boat in the water ---- */
function tkStep(b,o,dt,live){const can=tkCan(live)&&!b.cap,K=o.pd,two=b.two,hl=two?2.35:1.78;
  const A=tkKey('a')||tkKey('arrowleft'),D=tkKey('d')||tkKey('arrowright'),W_=tkKey('w')||tkKey('arrowup'),S=tkKey('s')||tkKey('arrowdown'),SH=tkKey('shift'),BR=can&&tkKey(' ');
  const fl=TKS.flip?-1:1,lean=can&&SH?(D?1:0)-(A?1:0):0,st=can&&!SH&&(W_||S)?(D?1:0)-(A?1:0):0;o.brace=lerp(o.brace||0,BR?1:0,Math.min(1,dt*9));
  const P0=b.pd[0],f=tkStroke(P0,can&&!BR?{w:W_,s:S&&!W_,l:!SH&&!W_&&!S&&(fl>0?A:D),r:!SH&&!W_&&!S&&(fl>0?D:A)}:{},dt);
  /* the one in front, if there is one: their strokes come over the line, and in time is better than hard */
  let F=f*3.6,T=-P0.k*f*(P0.rev?-1:1)*(P0.rev?-1.75:1.75);if(two){F*=.80;T*=.8;const m=tkFront();if(m){const v=m.s.tk,q=b.pd[1];tkEcho(q,v,m.s.at,dt);const g=q.k?Math.max(0,Math.sin(Math.PI*clamp((q.p-.14)/.68,0,1)))*(q.rev?-1:1):0;
      if(P0.new){P0.new=false;const e=q.k===P0.k?Math.abs(q.p-P0.p):1;o.sync=clamp(o.sync+(q.k&&e<.30?.22:-.30),0,1);}const s=1+.30*smooth(.35,.8,o.sync);F=(F+g*3.0)*s;T+=-q.k*g*1.0;}}
  /* the water under it */
  const c0=tkRoom(b.x,b.z,b.i);b.i=_tk.i;const sNow=_tk.s;const w=tkFlow(b.x,b.z,b.i),wx=w.x,wz=w.z,wv=w.v;b.s=sNow;b.room=c0;const hx=-Math.sin(b.yaw),hz=-Math.cos(b.yaw),rx=Math.cos(b.yaw),rz=-Math.sin(b.yaw);
  let rvx=b.vx-wx,rvz=b.vz-wz,uf=rvx*hx+rvz*hz,us=rvx*rx+rvz*rz;const edge=clamp(Math.abs(b.roll)/.4,0,1);
  uf+=(F-uf*Math.abs(uf)*(two?.105:.125)-uf*.13-(BR?uf*.9:0))*dt;us-=us*(1.75-.5*edge)*dt;
  b.vx=wx+uf*hx+us*rx;b.vz=wz+uf*hz+us*rz;
  /* the bow and the stern may be in different water: that's what an eddy does to you */
  {const a=tkFlow(b.x+hx*hl*.8,b.z+hz*hl*.8,b.i),ax=a.x*rx+a.z*rz,e=tkFlow(b.x-hx*hl*.8,b.z-hz*hl*.8,b.i),ex=e.x*rx+e.z*rz;b.shear=ax-ex;b.w+=-(ax-ex)*.42*dt*(two?.7:1);}
  b.w+=(-T*(two?.60:.74)-st*(S&&!W_?-1:1)*(1.25+.22*Math.abs(uf))*(two?.74:1)-lean*.42*smooth(.3,2,uf))*dt;b.w-=b.w*(1.75-.35*edge)*dt;b.yaw+=b.w*dt;
  b.x+=b.vx*dt;b.z+=b.vz*dt;
  /* banks: the nose, the middle and the tail each want water under them */
  for(const k of[.86,-.86,0]){const X=b.x+hx*hl*k,Z=b.z+hz*hl*k,c=tkRoom(X,Z,b.i);if(c<.12){const e=.5,gx=tkRoom(X+e,Z,b.i)-tkRoom(X-e,Z,b.i),gz=tkRoom(X,Z+e,b.i)-tkRoom(X,Z-e,b.i),l=Math.hypot(gx,gz)||1,nx=gx/l,nz=gz/l,p=Math.min(.12-c,2.5);b.x+=nx*p*Math.min(1,dt*14);b.z+=nz*p*Math.min(1,dt*14);
      const vn_=b.vx*nx+b.vz*nz;if(vn_<0){b.vx-=nx*vn_*1.12;b.vz-=nz*vn_*1.12;b.w+=k*(hz*nx-hx*nz)*-vn_*.9*(1);if(vn_<-1.1&&(b.bt||0)<=0){b.bt=.7;b.rv+=(rx*nx+rz*nz)*-vn_*.5;sfx(SFX['kayak-scrape']?'kayak-scrape':'step-grass',clamp(-vn_*.2,.1,.5));}}}}
  b.bt=(b.bt||0)-dt;if(tkRoom(b.x,b.z,b.i)>.4)b.ok=[b.x,b.z];else if(b.ok&&tkRoom(b.x,b.z,b.i)<-1.5){[b.x,b.z]=b.ok;b.vx*=.2;b.vz*=.2;}
  /* rocks */
  for(let i=b.i-1;i<=b.i+1;i++){const L=TKRB[i];if(L)for(const R of L){const dx=R.x-b.x,dz=R.z-b.z;if(dx*dx+dz*dz>16)continue;const al=clamp(dx*hx+dz*hz,-hl*.92,hl*.92),px=b.x+hx*al,pz=b.z+hz*al;let nx=px-R.x,nz=pz-R.z;const d=Math.hypot(nx,nz)||1e-3,gap=d-R.r*.93-.27*(1-.6*Math.abs(al/hl));if(gap>=0)continue;nx/=d;nz/=d;b.x-=nx*gap;b.z-=nz*gap;const v=b.vx*nx+b.vz*nz;if(v<0){b.vx-=nx*v*1.28;b.vz-=nz*v*1.28;b.w+=al*(hz*nx-hx*nz)*-v*.55;
        if(v<-.7&&(b.hit||0)<=0){b.hit=.5;const side=rx*nx+rz*nz,h=-v;b.rv+=side*h*1.15*(1-.65*o.brace)*(o.gr>0?.1:1);sfx(SFX['kayak-bump']?'kayak-bump':'step-wood',clamp(h*.25,.2,.8));wkTick(80,.16,clamp(h*.08,.05,.25),'sine',48);P.shake=Math.max(P.shake,clamp(h*.10,0,.4));tkDrops((px+R.x)/2,b.y+.2,(pz+R.z)/2,10,1.3);if(live&&h>1.6&&b.post)tkDamp(.05);}}}}
  b.hit=(b.hit||0)-dt;
  /* over she goes, or not */
  const am=tkAmp(b.s),spd=Math.hypot(b.vx,b.vz),t=FX.time.value,al=spd>.4?Math.abs(b.vx*rx+b.vz*rz)/spd:0,rough=am*(1+2.1*al);b.rv+=(-b.roll*(11+7*o.brace)-b.rv*(3.2+6*o.brace)+lean*3.4+st*.9*smooth(.5,2,Math.abs(uf))+rough*(Math.sin(t*2.7+b.s*.4)+.8*Math.sin(t*4.1+b.s*.23))*5.5+clamp(b.shear||0,-3,3)*.40*(1-.6*o.brace))*dt*(two?.8:1);b.roll+=b.rv*dt;
  o.gr=(o.gr||0)-dt;if(Math.abs(b.roll)>.80&&!b.cap&&o.gr<=0){b.cap=.001;b.cs=Math.sign(b.roll);b.told=false;sfx('splash',.8);}
  if(o.gr>0)b.roll=clamp(b.roll,-.55,.55);b.uf=uf;b.wv=wv;}
/* a mate's strokes: they say which side and how far through, and in between it carries on by itself */
function tkEcho(q,v,at,dt){if(q.at!==at){q.at=at;const s=v.sk;q.rev=v.rev;if(!s){if(q.p>.9)q.k=0;}else{const e=v.p-q.p;if(q.k!==s||e<-.5||Math.abs(e)>.35){if(q.k!==s||v.p<.5&&q.p>.7)q.dip=false;q.k=s;q.p=v.p;}else q.p+=e*.3;}}if(q.k){q.p+=dt/.9;if(!q.dip&&q.p>.17){q.dip=true;q.splash=1;}if(q.p>=1){q.p=1;q.k=0;q.dip=false;}}}

/* ---- a ducking. 0 to .5 over, to 1.7 under, up beside it, and back in by 4.4 ---- */
const TKCAPS=['"Cold. Very cold. Wide awake, though"','The river has seen worse. Not this week','You\'ve still got the paddle. That\'s the main thing','A fish looked at you. It looked disappointed','Your left ear is full of Tortanya','Nobody saw. The heron saw','That was on purpose. You were checking the bottom','Still there, the bottom. Good to know'];
let _tkEl=null;function tkWet(k,drip){if(!_tkEl){if(!k&&!drip)return;_tkEl=document.createElement('div');_tkEl.style.cssText='position:fixed;inset:0;z-index:1;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 20%,rgba(120,190,160,.55),rgba(18,66,60,.86) 60%,rgba(6,28,30,.95))';const s=document.body;s.insertBefore(_tkEl,s.firstChild&&s.querySelector('canvas')?s.querySelector('canvas').nextSibling:null);}if(_tkEl._k!==k){_tkEl._k=k;_tkEl.style.opacity=k.toFixed(2);}}
function tkCapTick(b,o,dt,live,mine){b.cap+=dt;const c=b.cap;b.roll=c<.5?b.cs*lerp(.8,3.1,smooth(0,.5,c)):c<2.5?b.cs*3.14159:b.cs*lerp(3.14159,0,smooth(2.5,3.0,c));if(c>3.0)b.roll=.12*Math.sin((c-3)*7)*smooth(4.4,3,c);
  if(mine){if(c>1.65&&!b.told){b.told=true;sfx('splash',.5);TKS.cap++;tkKeep();const p=pick(TKCAPS);toast(TKS.cap===1?'You\'re in':['In again','And in','Swimming','Refreshing'][TKS.cap%4],p);const q=tkSide(b);tkDrops(q.x,b.y+.3,q.z,26,1.7);tkRing(q.x,b.y,q.z,2.2,2);P.warm=Math.max(20,P.warm-12);if(b.post)tkDamp(.34);}
    if(c>1.65&&c<1.9)P.shake=.3;}
  if(c>=4.4){b.cap=0;b.roll=b.rv=0;o.gr=2.6;}}
/* where you come up: beside it, on the side with room */
const tkSide=b=>{const c=Math.cos(b.yaw),s=Math.sin(b.yaw),e=b.cs||1;return{x:b.x+c*e*1.25,z:b.z-s*e*1.25};};
/* the post gets wetter; it's all in a dry bag, but nothing's that dry */
function tkDamp(k){const b=tkMine()&&tkMine().b||TKB;if(!TKV.job)return;TKV.job.dry=Math.max(0,TKV.job.dry-k);}
/* put a boat where its numbers say, on the waves */
const _tkF=new THREE.Vector3(),_tkU=new THREE.Vector3(),_tkM4=new THREE.Matrix4(),_tkR=new THREE.Vector3();
function tkFloat(b,dt){const L=b.ash&&TKLAND[b.ash],hl=(b.two?2.35:1.78)*.62,hx=-Math.sin(b.yaw),hz=-Math.cos(b.yaw);let y,p,r=0;const a=tkY(b.x+hx*hl,b.z+hz*hl,b.i),c=tkY(b.x-hx*hl,b.z-hz*hl,b.i),m=tkY(b.x,b.z,b.i);b.i=_tk.i;const rr=tkY(b.x-hz*.3,b.z+hx*.3,b.i)-tkY(b.x+hz*.3,b.z-hx*.3,b.i);y=(a+c+m)/3+.012;p=Math.atan2(a-c,hl*2);r=clamp(-rr/.6,-.3,.3);
  const k=b.set?1-Math.exp(-dt*11):1;b.set=true;b.y=Math.abs(y-b.y)>3?y:lerp(b.y,y,k);b.pit=lerp(b.pit,p+(b.uf||0)*.008,k);b.wr=lerp(b.wr||0,r,k);
  b.g.position.set(b.x,b.y,b.z);b.g.rotation.set(b.pit*Math.cos(b.roll),b.yaw,-(b.roll+b.wr*.6),'YXZ');b.g.updateMatrixWorld();
  b.pads.forEach((m,i)=>{const o=b.pd[i],Z=TKSEAT[b.two][i];if(b.ash&&(i===0||!b.fr)){m.position.set(0,.36,Z-.2);m.rotation.set(0,1.45,.04);return;}if(i===1&&!b.fr){m.visible=false;return;}m.visible=true;tkPadQ(o);m.quaternion.copy(_tkQ);m.position.set(0,o.y,o.z+Z);});b.bag.visible=!!b.post;}
/* seat i of a boat, in the world */
function tkSeat(b,i,o){o.q.copy(b.g.quaternion);o.p.set(0,0,TKSEAT[b.two][i]).applyQuaternion(o.q).add(b.g.position);return o;}

/* ---- your eyes and your body, wherever TKV.on has put them ---- */
function tkCarry(o,dt,live){const b=o.b,w=MYSELF&&MYSELF.walk;o.t+=dt;o.age+=dt;o.look=clamp(o.look+FT.yaw-o.sy,-2.6,2.6);o.lookP=clamp(o.lookP+FT.pitch-o.sp,-1.15,1.0);
  if(performance.now()-tkLast>1100&&Math.abs(o.look)>.01&&Math.hypot(b.vx,b.vz)>1)o.look*=Math.exp(-dt*1.8);
  tkSeat(b,o.seat,_tkO);const E=_tkA.set(0,.835,-.07);if(o.k==='b'){const q=b.pd[o.seat];E.x=-q.ps*.012;}E.applyQuaternion(_tkO.q).add(_tkO.p);
  let yaw=b.yaw,pitch=b.pit*VIEWK.k,roll=-(b.roll*(W.horizon?.15:.62)+b.wr*.5)*VIEWK.k,wet=0;const c=b.cap;
  if(c){/* down, a look at the fishes, up beside it, and a scramble */const s=tkSide(b),up=smooth(1.45,1.75,c),back=smooth(3.35,4.3,c),dn=smooth(.05,.45,c);_tkB.set(lerp(b.x,s.x,.5+.5*up),b.y+lerp(lerp(.8,-.55,dn),.30+.05*Math.sin(c*6),up),lerp(b.z,s.z,.5+.5*up));if(back>0){const e=1-back;_tkB.lerp(E,back);_tkB.y+=.35*Math.sin(back*3.1416)*e;}else if(dn<1)_tkB.lerp(E,1-dn);E.copy(_tkB);const surf=tkY(E.x,E.z,b.i);wet=E.y<surf+.02?1:0;roll=c<1.5?-b.cs*lerp(0,2.4,dn)*(1-up)*VIEWK.k:0;roll*=1-up;pitch=lerp(pitch,lerp(.35,0,up),dn)*(1-back);yaw=b.yaw+b.cs*.9*up*(1-back);}
  else if(E.y<tkY(E.x,E.z,b.i))wet=.8;
  const k=smooth(0,.9,o.t),f=o.from;if(k<1)E.set(lerp(f[0],E.x,k),lerp(f[1],E.y,k)+.15*Math.sin(k*Math.PI),lerp(f[2],E.z,k));
  rig.position.copy(E);if(P.shake>0)rig.position.y+=VIEWK.k*P.shake*.05*Math.sin(performance.now()*.09);rig.rotation.y=k<1?turn_(f[3],yaw,k):yaw;leanG.rotation.x=pitch*k;leanG.rotation.z=roll*k;head.rotation.set(o.lookP+(k<1?f[4]*(1-k):0),o.look,0);rig.updateMatrixWorld();tkWet(wet);
  if(w){tkGear(w,true);w.sit=w.lie=0;w.g.visible=k>.55&&!c;tkPose(w,b.pd[o.seat],b.roll);w.g.position.copy(_tkO.p);w.g.quaternion.copy(_tkO.q);}
  FT.x=o.fx=_tkO.p.x;FT.z=o.fz=_tkO.p.z;FT.y=_tkO.p.y;FT.yaw=o.sy=yaw+o.look;FT.pitch=o.sp=o.lookP;FT.hop=0;FT.held=!!keys[' '];}
let tkLast=0;addEventListener('mousemove',()=>{tkLast=performance.now();});
/* cast adrift by something else: on a bike, indoors, sat in the cinema, whisked off to a mate */
const tkGone=o=>!P.foot||P.inside||SK.held||SLD.held||CINE.sit||HM.cur||HO.me>=0||DMR.on||o.fx!==undefined&&Math.hypot(FT.x-o.fx,FT.z-o.fz)>7;

/* ================= every frame ================= */
const TKT=[];      /* what else wants doing while you're on this part of the map: (dt,live,x,z) */
function tkNear(){const x=bodyX(),z=bodyZ();return x<-9200&&x>-12400&&z<-6400&&z>-10700;}
function tkTick(dt,live){const x=bodyX(),z=bodyZ(),near=tkNear();let o=TKV.on;
  if(o&&tkGone(o)){tkFree();o=null;}
  if(!near){if(TKB&&!o){tkDrop(TKB);TKB=null;TKR.on=false;}for(const[id,b]of TKM){tkDrop(b);TKM.delete(id);}if(TKV.was)for(const m of COOP.mates.values())if(m.tkIn){m.tkIn=false;tkGear(m.walk,false);m.walk.g.rotation.set(0,m.fyaw,0);}TKV.was=false;return;}TKV.was=true;
  for(const q of TKWAT){const lo=Math.hypot(q.x-x,q.z-z)>620?1:0;if(lo!==q.lo){q.lo=lo;q.m.geometry=q.geo[lo];}}
  tkMates(dt,live);const u=tkMine();
  if(u&&u.seat===0){const b=u.b;u.pd=b.pd;b.fr=tkFront();if(b.cap)tkCapTick(b,u,dt,live,true);let q=dt;while(q>1e-5){const e=Math.min(q,.02);tkStep(b,u,e,live);q-=e;}if(b.cap)b.roll=b.cs*Math.max(.8,Math.abs(b.roll));tkRun(b,dt,live);
    if(b.cap){/* what the ducking said, not what the water did */const c=b.cap;b.rv=0;b.roll=c<.5?b.cs*lerp(.8,3.1,smooth(0,.5,c)):c<2.5?b.cs*3.14159:c<3?b.cs*lerp(3.14159,0,smooth(2.5,3,c)):.12*Math.sin((c-3)*7)*smooth(4.4,3,c);}
    const far=!tkLanding(b);u.hold=live&&keys['e']&&far?u.hold+dt:0;if(u.hold>1.6){u.hold=-99;keys['e']=false;tkGiveUp();}}
  else if(TKB&&!u){TKB.fr=null;if(Math.hypot(TKB.x-x,TKB.z-z)>900){tkDrop(TKB);TKB=null;TKR.on=false;}else if(!TKB.ash){/* left in the middle by something odd */tkDrop(TKB);TKB=null;}}
  if(u&&u.seat===1){const b=u.b;/* the front seat: your own strokes, somebody else's boat */const can=tkCan(live)&&!b.cap,W_=tkKey('w')||tkKey('arrowup'),S=tkKey('s')||tkKey('arrowdown'),A=tkKey('a')||tkKey('arrowleft'),D=tkKey('d')||tkKey('arrowright'),q=b.pd[1],lead=b.pd[0];
    /* held down, you keep time with whoever's behind you */if(can&&W_&&lead.k&&q.k&&q.k===lead.k)q.p+=clamp(lead.p-q.p,-.4,.4)*dt*1.6;if(can&&W_&&!q.k&&lead.k)q.last=-lead.k;
    tkStroke(q,can?{w:W_,s:S&&!W_,l:!W_&&!S&&(TKS.flip?D:A),r:!W_&&!S&&(TKS.flip?A:D)}:{},dt);if(q.new){q.new=false;const e=lead.k===q.k?Math.abs(lead.p-q.p):1;u.sync=clamp(u.sync+(lead.k&&e<.3?.22:-.3),0,1);}
    if(!b.s||b.gone||!TKM.has(u.id)||b.ash){/* they've landed, or gone */const L=b.ash&&TKLAND[b.ash]||tkLanding(b);if(L)tkOutAt(L);else{/* it's yours now */const n=tkBoat(1,b.ci);Object.assign(n,{x:b.x,z:b.z,y:b.y,yaw:b.yaw,i:b.i});TKB=n;const q=u.look;TKV.on=null;tkGetIn(0,n);TKV.on.t=1;TKV.on.look=q;toast('You have the boat','It steers from the back. You\'ve moved');}}}
  if(TKB){tkPadTick(TKB.pd[0],dt,u&&u.seat===0?u.brace*(TKB.pd[0].k?0:1):0);tkPadTick(TKB.pd[1],dt,0);tkFloat(TKB,dt);TKB.g.visible=true;tkSplish(TKB,0,TKB.pd[0],true);if(TKB.fr)tkSplish(TKB,1,TKB.pd[1]);}
  tkBodies(dt);o=TKV.on;if(o&&o.k==='b')tkCarry(o,dt,live);else if(o)o.tick(o,dt,live);else if(TKV.land){const L=TKV.land,k=smooth(0,.7,L.t+=dt);if(k<1&&P.foot&&Math.hypot(L.p.x-FT.x,L.p.z-FT.z)<14){rig.position.lerpVectors(L.p,_tkA.copy(rig.position),k);rig.rotation.y=turn_(L.a,FT.yaw,k);}else TKV.land=null;}
  tkDropsTick(dt);tkSpots(live);tkSound(live);for(const f of TKT)f(dt,live,x,z);}
/* the clock on the run: from the first pull out of the pool to stepping out at the lake */
function tkRun(b,dt,live){const R=TKR;if(!R.on)return;if(!R.go&&b.s>42)R.go=true;if(R.go)R.t+=dt;R.far=Math.max(R.far,b.s||0);}

/* ---- the others ---- */
const tkc3=v=>{v=clamp(Math.round(v)||0,0,753570);return C91[Math.floor(v/8281)]+c2(v%8281);},tkd3=(s,i)=>d1(s,i)*8281+d2(s,i+1);
const tkSk=o=>c1(!o.k||o.p>=1?90:(o.k<0?0:45)+o.p*44),tkYaw=y=>c2(((y%6.28319)+6.28319)%6.28319*1300);
/* k: a single, b double, c in front of somebody's; upper case: pulled up. w on the rope, j in the air */
function tkOut(){if(!tkNear())return null;const o=TKV.on,R=TKR;let s=null;if(o&&o.k==='b'&&o.seat===1)s='c'+tkSk(o.b.pd[1])+c1(o.b.pd[1].rev?1:0);else if(TKB){const b=TKB,i=o&&o.k==='b';s=(i?'ab':'AB')[b.two]+tkc3((b.x+12500)*100)+tkc3((b.z+10800)*100)+tkYaw(b.yaw)+c1(b.roll*28+45)+tkSk(b.pd[0])+c1((b.pd[0].rev?1:0)+(b.post?2:0)+b.ci*4)+c1(b.cap?1+b.cap*18:0);}
  if(o&&o.k!=='b'&&o.out)s=o.out(o);if(R.fin&&performance.now()-R.fin.at<25000)s=(s||'-')+'!'+R.fin.k+c2(R.fin.t*4);return s;}
function tkIn(s,name){if(typeof s!=='string'||s.length>24)return null;const e=s.indexOf('!'),r={k:'-'};if(e>=0&&s.length>=e+4){const k=s[e+1]==='d'?'d':'s',t=d2(s,e+2)/4;if(t>240&&t<2070)tkHeard(name,k,t);}const b=e>=0?s.slice(0,e):s;
  if(/^[abAB]/.test(b)&&b.length>=13){const f=d1(b,11);Object.assign(r,{k:b[0],x:tkd3(b,1)/100-12500,z:tkd3(b,4)/100-10800,yaw:d2(b,7)/1300,roll:(d1(b,9)-45)/28,rev:!!(f&1),post:!!(f&2),ci:Math.min(4,f>>2),cap:d1(b,12)?(d1(b,12)-1)/18+.001:0});const q=d1(b,10);r.sk=q>=90?0:q<45?-1:1;r.p=(q%45)/44;}
  else if(b[0]==='c'&&b.length>=3){r.k='c';const q=d1(b,1);r.sk=q>=90?0:q<45?-1:1;r.p=(q%45)/44;r.rev=!!(d1(b,2)&1);}else if(b[0]==='w'&&b.length>=2){r.k='w';r.a=(d1(b,1)-45)/40;}return r;}
function tkHeard(name,k,t){const n=cleanName(name);if(!n||n==='Rider')return;const m=TKS.mate[n]||(Object.keys(TKS.mate).length<8?TKS.mate[n]={s:0,d:0}:null);if(!m||m[k]&&m[k]<=t+.3)return;m[k]=t;tkKeep();}
function tkMates(dt){const now=performance.now()/1000;for(const[id,m]of COOP.mates){const v=m.s.foot&&m.s.tk;let b=TKM.get(id);if(!v||!/[abAB]/.test(v.k)){if(b){b.s=null;b.gone=true;const u=tkMine();if(!(u&&u.b===b)){tkDrop(b);TKM.delete(id);}}continue;}
    const two=v.k.toLowerCase()==='b'?1:0;if(!b||b.two!==two){if(b)tkDrop(b);b=tkBoat(two,v.ci);TKM.set(id,b);b.x=v.x;b.z=v.z;b.yaw=v.yaw;}b.gone=false;tkLook(b,two,v.ci);b.ash=v.k<'a'?'mate':null;b.post=v.post;
    if(b.at!==m.s.at){const e=m.s.at-(b.at||0);if(b.s&&e>.01&&e<1){const k=.45;b.vx=lerp(b.vx,(v.x-b.lx)/e,k);b.vz=lerp(b.vz,(v.z-b.lz)/e,k);if(Math.hypot(b.vx,b.vz)>9)b.vx=b.vz=0;}else b.vx=b.vz=0;b.lx=v.x;b.lz=v.z;b.at=m.s.at;}b.s=v;
    const age=clamp(now-m.s.at,0,.4),X=v.x+b.vx*age,Z=v.z+b.vz*age,k=1-Math.exp(-dt*8);if(Math.hypot(X-b.x,Z-b.z)>12){b.x=X;b.z=Z;}else{b.x+=b.vx*dt+(X-b.x-b.vx*dt)*k;b.z+=b.vz*dt+(Z-b.z-b.vz*dt)*k;}b.yaw=turn_(b.yaw,v.yaw,k);b.roll+=(v.roll-b.roll)*k;
    b.cs=Math.sign(b.roll)||1;b.cap=v.cap?(b.cap&&Math.abs(b.cap-v.cap)<.5?b.cap+dt:v.cap):0;if(b.cap){const c=b.cap;b.roll=c<.5?b.cs*lerp(.8,3.1,smooth(0,.5,c)):c<2.5?b.cs*3.14159:c<3?b.cs*lerp(3.14159,0,smooth(2.5,3,c)):0;}
    tkEcho(b.pd[0],v,m.s.at,dt);const u=tkMine();b.fr=u&&u.b===b?MYSELF:null;if(!b.fr&&two)for(const[k2,n]of COOP.mates)if(n.s.tk&&n.s.tk.k==='c'&&tkRode(k2)===id){b.fr=n;tkEcho(b.pd[1],n.s.tk,n.s.at,dt);}
    tkPadTick(b.pd[0],dt,0);tkPadTick(b.pd[1],dt,0);const vis=Math.hypot(b.x-bodyX(),b.z-bodyZ())<900;b.g.visible=vis;if(vis){tkFloat(b,dt);tkSplish(b,0,b.pd[0]);if(b.fr)tkSplish(b,1,b.pd[1],u&&u.b===b);}}
  for(const id of TKM.keys())if(!COOP.mates.has(id)){const b=TKM.get(id),u=tkMine();b.gone=true;if(!(u&&u.b===b)){tkDrop(b);TKM.delete(id);}}}
/* mates' bodies, in whichever boat they're in */
function tkBodies(dt){for(const[id,m]of COOP.mates){const v=m.s.foot&&m.s.tk;let b=null,i=0;if(v){if(v.k==='a'||v.k==='b')b=TKM.get(id);else if(v.k==='c'){i=1;const r=tkRode(id);b=r==='me'?TKB:r&&TKM.get(r);}}
    const c=m.walk;if(!b){if(m.tkIn){m.tkIn=false;tkGear(c,false);c.g.rotation.set(0,m.fyaw,0);}continue;}m.tkIn=true;tkGear(c,true);tkSeat(b,i,_tkO);if(b.cap>.3&&b.cap<4){/* in the water, looking surprised */const s=tkSide(b),k=smooth(1.4,1.75,b.cap);c.g.visible=b.cap>1.4;_tkO.p.set(s.x+(i?.6:0),b.y-lerp(1.3,.62,k),s.z+(i?.9:0));_tkO.q.setFromAxisAngle(_pY,b.yaw+b.cs*.9);}tkPose(c,b.pd[i],b.roll);if(m.wv>0){c.wr[0].set(-.42+.08*Math.sin(FX.time.value*9),1.05,-.12);courierArm(c,0,bend(c.sho[0],c.wr[0],ARM[0],ARM[1],c.pole.set(-.9,-.3,.2),c.j));}
    c.g.position.copy(_tkO.p);c.g.quaternion.copy(_tkO.q);m.fx=_tkO.p.x;m.fy=_tkO.p.y;m.fz=_tkO.p.z;m.fyaw=b.yaw;}}

/* ---- E, B, and the line at the bottom ---- */
const tkAdd=o=>{TKSPOT.push(o);return o;};let _tkSp=null;
function tkSpots(live){_tkSp=null;if(!live||!P.foot||P.inside||TKV.on||CINE.sit||SHF.work||FT.hop>0)return;const x=FT.x,z=FT.z;let bd=1e9;
  if(TKB&&TKB.ash){const L=TKLAND[TKB.ash];if(L&&Math.hypot(L.fx-x,L.fz-z)<3.6){_tkSp={p:'E: Get back in',f:()=>{tkGetIn(0);if(TKR.on&&L.k==='takeout')TKR.on=false;}};bd=1;}}
  {const d=tkDouble(4.6,x,z);if(d&&!tkFull(d.id)&&(!TKB||!_tkSp)){_tkSp={p:'E: Get in with '+d.m.name,f:()=>{if(TKB){tkDrop(TKB);TKB=null;}tkGetIn(1,d.b);TKV.on.id=d.id;Object.assign(TKR,{on:tkAt(d.b.x,d.b.z).s<60,t:0,go:false,far:0,k:'d',fin:null});if(d.b.post&&!TKV.job)TKV.job={dry:1,share:1};}};return;}}
  if(_tkSp)return;for(const s of TKSPOT){const dx=s.x-x,dz=s.z-z,d=dx*dx+dz*dz;if(d<s.r*s.r&&d<bd&&(s.y===undefined||Math.abs(s.y-(FT.y||0))<1.6)&&(!s.on||s.on())){bd=d;_tkSp=s;}}}
function tkSay(o){const b=o.b;if(b.cap)return'';if(o.hold>.25)return'Keep holding: back to the hut';const L=tkLanding(b),slow=Math.hypot(b.vx,b.vz)<2.2||L&&L.easy;if(L&&(o.age>7||L.k!=='putin'))return slow?'E: Get out'+(L.n?' at '+L.n:''):'Slow down to land';
  if(TKR.fin)return'';if(o.age<9)return keyText('W: Paddle')+'  ·  '+keyText('A')+' '+keyText('D')+': '+(TKS.flip?'Steer, or one stroke that way':'Steer, or one stroke that side');if(o.age<16&&o.seat===0)return'Shift: Lean  ·  Space: Steady yourself';if(o.age<21&&o.seat===0)return'Hold E: Back to the hut';if((o.seat===1||b.fr)&&o.sync>.85)return'In time';return'';}
{const p=sledPrompt,u=sledUse,h=updateHorses,t=toggleFoot;
  sledPrompt=function(pr,live){const o=TKV.on;if(o)return!live?'':o.k==='b'?tkSay(o):o.say?o.say(o):'';pr=p(pr,live);if(live&&_tkSp&&!(P.job&&P.job.at==='hand')){const s=typeof _tkSp.p==='function'?_tkSp.p():_tkSp.p;if(s)return(pr.startsWith('B:')?pr.split('  ·  ')[0]+'  ·  ':'')+s;}return pr;};
  sledUse=function(){const o=TKV.on;if(o){if(o.k==='b'){const L=!o.b.cap&&o.t>.8&&tkLanding(o.b);if(L&&(Math.hypot(o.b.vx,o.b.vz)<2.2||L.easy))tkOutAt(L);}else if(o.use)o.use(o);return true;}if(_tkSp&&!(P.job&&P.job.at==='hand')){const s=_tkSp;_tkSp=null;s.f(s);return true;}return u();};
  updateHorses=function(dt,live){h(dt,live);tkTick(dt,live);};
  toggleFoot=function(){const o=TKV.on;if(o){if(started&&!paused&&!boardOpen){if(o.k==='b'){const L=!o.b.cap&&tkLanding(o.b);if(L)tkOutAt(L);else toast('Not in the middle of a river');}}return;}t();};}
/* the river itself is heard from ttland.js; the quick bits want more of it, from where you're sitting */
let _tkN=null;function tkSound(live){if(!audio||!audio.ac||!TTA.n)return;if(!_tkN){_tkN=[];for(const k of['roar','hiss']){const g=audio.ac.createGain();g.gain.value=0;_tkN.push(g);}const ac=audio.ac,N=ac.sampleRate*3|0,B=ac.createBuffer(1,N,ac.sampleRate),d=B.getChannelData(0);let l=0;for(let i=0;i<N;i++){l=l*.8+(Math.random()*2-1)*.5;d[i]=l;}_tkN.forEach((g,i)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=B;s.loop=true;f.type=i?'bandpass':'lowpass';f.frequency.value=i?1700:520;f.Q.value=.5;s.connect(f);f.connect(g);g.connect(audio.sfxBus);s.start(0,i*1.3);});}
  const o=tkMine(),t=audio.ac.currentTime,x=bodyX(),z=bodyZ();let r=0,h=0;if(live&&!W.mute&&tkNear()){tkAt(x,z);const q=smooth(60,8,_tk.e-_tk.hw),A=tkAmp(_tk.s);let n=0;for(const R of TKRAP)n=Math.max(n,smooth(170,0,Math.max(R.s-_tk.s,_tk.s-R.s-R.l,0))*R.a);r=q*n*1.5;h=q*n*.95+(o?.035*clamp(Math.abs(o.b.uf||0)/3,0,1):0);const v=tkInCave(x,z);if(v>-1){r*=.15;h*=.2;}}
  _tkN[0].gain.setTargetAtTime(r,t,.25);_tkN[1].gain.setTargetAtTime(h,t,.25);}
