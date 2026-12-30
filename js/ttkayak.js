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
const TKS={st:[],best:{s:0,d:0},mate:{},runs:0,post:0,col:0,flip:1,far:0,cap:0,fish:0};
try{const q=JSON.parse(localStorage.getItem('lm-river')||'{}');if(Array.isArray(q.st))TKS.st=q.st.filter(v=>Number.isInteger(v)&&v>=0&&v<40);if(q.best)for(const k of['s','d'])TKS.best[k]=num(q.best[k],0,9999,0);for(const k of['runs','post','col','flip','far','cap','paid'])TKS[k]=num(q[k],0,1e6,k==='flip'?1:0);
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
const tkSp=s=>{let v=2.5;for(const r of TKRAP)v+=(.6+r.a*5.4)*smooth(r.s-40,r.s+10,s)*smooth(r.s+r.l+45,r.s+r.l,s);return v*smooth(12,85,s)*lerp(.18,1,smooth(TKL-15,TKL-170,s));};
/* TKW_GLSL has the same sum */
function tkWave(s,u,A,t){u=u*u;const e=Math.max(0,1-u*u);u=Math.sqrt(u);return e*(A*(.62*Math.sin(s*.80+.9*Math.sin(t*.5)+u*1.1)+.38*Math.sin(s*1.9-t*1.1+u*3))+.018*Math.sin(s*1.1-t*1.6+u*5)+.012*Math.sin(s*2.7+t*1.9));}
const TKW_GLSL='float tkw(float s,float u,float A,float t){u=abs(u);float e=max(0.,1.-u*u*u*u);return e*(A*(.62*sin(s*.80+.9*sin(t*.5)+u*1.1)+.38*sin(s*1.9-t*1.1+u*3.))+.018*sin(s*1.1-t*1.6+u*5.)+.012*sin(s*2.7+t*1.9));}\n';
const tkInCave=(x,z)=>Math.abs(x-TKCAVE.x)<60&&Math.abs(z-TKCAVE.z)<60?-tkCave(x,z):-99;
const tkLakey=(x,z)=>Math.abs(x-TTLAKE.x)<790&&Math.abs(z-TTLAKE.z)<680;
function tkRoom(x,z,h){const q=tkAt(x,z,h);let c=q.hw-.35-q.e;if(c<4){const k=tkInCave(x,z)-.35;if(k>c)c=k;}if(tkLakey(x,z)){ttRaw(x,z);if(TTF.lake-4.5>c)c=TTF.lake-4.5;}return c;}
function tkY(x,z,h){const q=tkAt(x,z,h),t=FX.time.value,u=q.d/(q.hw+2.2);if(q.e>q.hw+1.5){const c=tkInCave(x,z);if(c>-1)return TKCAVE.y+.012*Math.sin(x*1.3+t*1.4);return(tkLakey(x,z)?TTLAKE.y:q.y)+.03*Math.sin(x*.7+t*1.3)+.02*Math.sin(z*1.1-t);}
  if(q.i===1&&q.t===0){const P=TTRIV[0],al=(x-P.x)*q.tx+(z-P.z)*q.tz;return q.y+tkWave(al,Math.min(1,q.e/(q.hw+2.2)),tkChurn(al,q.d),t);}
  return q.y+tkWave(q.s,u,tkAmp(q.s),t)*(q.e>q.hw?.4:1);}

/* ---- rocks. Along the quick bits there's always a way through, winding from side to side ---- */
const TKROCK=[],TKRB=[];
function tkRock(x,z,r,h,o){const q=tkAt(x,z,o&&o.i),R=Object.assign({x,z,r,h,s:q.s,d:q.d,y:q.y},o);TKROCK.push(R);const i=_tk.i;(TKRB[i]=TKRB[i]||[]).push(R);return R;}
const tkWay=s=>{let c=0;for(let k=0;k<TKRAP.length;k++){const r=TKRAP[k];if(s>r.s-30&&s<r.s+r.l+30)c=[.30,.42,.50,.38][k]*Math.sin((s-r.s)/r.l*6.283*[.8,1.15,1.35,1.0][k]+[0,2.2,.6,3.4][k]);}return c;};
{const r=mulberry(4711);
  TKRAP.forEach((R,k)=>{const L=[];for(let n=0;n<R.l*3&&L.length<R.l*[.13,.17,.20,.16][k];n++){const s=R.s-6+r()*(R.l+16),q=tkSpot(s,0),d=(r()*2-1)*(q.hw+.2),w=.62+r()*r()*1.35;if(Math.abs(d-tkWay(s)*q.hw)<w+[2.7,2.2,1.95,2.2][k]||L.some(o=>Math.hypot(o.s-s,o.d-d)<o.r+w+(o.r+w>2?.9:.5)))continue;const p=tkSpot(s,d);L.push(tkRock(p.x,p.z,w,w*(.55+r()*.5),{q:1,i:p.i}));}});
  /* and one or two by the banks everywhere else, each with an eddy behind it to rest in */
  for(let s=150;s<TKL-190;s+=34+r()*46){if(TKRAP.some(R=>s>R.s-45&&s<R.s+R.l+25)||Math.abs(s-TKBEACH.s)<60||Math.abs(s-1560)<34||Math.abs(s-TKWALL.s)<30)continue;const q=tkSpot(s,0),e=r()<.5?-1:1,d=e*q.hw*(.62+.42*r()),w=.7+r()*1.2,p=tkSpot(s,d);tkRock(p.x,p.z,w,w*(.5+r()*.6),{i:p.i});}
  /* the boulders round the plunge pool are ttland.js's: the same dice, so a boat knows where they are */
  {const P=TTRIV[0],r=mulberry(99);for(let i=0;i<34;i++){const a=(r()*.94+.53)*Math.PI*2*(i%2?1:-1),d=30+r()*11,s=.8+r()*2.6;if(Math.cos(a)<-.55&&i%3)continue;r();if(Math.cos(a)<=.70)tkRock(P.x+Math.sin(a)*d,P.z+Math.cos(a)*d,s*1.12,s*.8,{old:1});}}}
/* the way the water's going. c: how much room there is, if you know */
let tkFlat=false;      /* no eddies for somebody who's been stuck in one */
function tkFlow(x,z,h,c){const q=tkAt(x,z,h),v0=tkSp(q.s),u=clamp(Math.abs(q.d)/q.hw,0,1);let v=v0*(1-.62*u*u),l=0;
  if(q.e>q.hw)v*=smooth(3.5,0,q.e-q.hw);
  if(!tkFlat)for(let i=q.i-1;i<=q.i+1;i++){const L=TKRB[i];if(L)for(const R of L){if(R.old)continue;const g=(q.s-R.s)/R.r,b=(q.d-R.d)/R.r;if(g>-3.2&&g<=.2){const k=smooth(-3.2,-.8,g)*smooth(1.9,.3,Math.abs(b));l+=(b>=0?1:-1)*v0*.62*k;v*=1-.3*k;}else if(g>.2&&g<7.5){const w=1.15+.10*g,k=smooth(7.5,2,g)*Math.max(0,1-(b/w)*(b/w));v=lerp(v,-.38*v0,k);if(Math.abs(b)<w*1.3)l-=b*.10*v0*k;}}}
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
const TKWM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x50584c,shininess:160,transparent:true,opacity:1,side:THREE.DoubleSide}),{key:'tkwater',noFlip:true,uniforms:{uSky:skyU.hor,uTop:skyU.top},vert:'attribute vec4 aS;attribute vec4 aT;varying vec4 vS;varying vec3 vN,vQ;'+TKW_GLSL,
  vertMain:'{float w0=tkw(aS.x,aS.y,aS.z,uTime),w1=tkw(aS.x+.35,aS.y,aS.z,uTime);transformed.y+=w0;float sl=(w1-w0)/.35;vN=normalize(vec3(-sl*aT.x,1.,-sl*aT.y));vNormal=normalize(normalMatrix*vN);vS=aS;vQ=vec3(aT.z,aT.w,w0/(aS.z+.04));}',
  frag:'uniform vec3 uSky,uTop;vec3 gSk;varying vec4 vS;varying vec3 vN,vQ;float tkn(vec2 q){return vn(q*vec2(.62,.26))*.62+vn(q*vec2(1.7,.8))*.38;}',
  /* the pattern is carried along in two copies, each starting again while the other's showing, so it never gets pulled out of shape */
  color:`{vec2 w=vWP.xz;float px=length(fwidth(w)),nr=smoothstep(1.6,.12,px),md=smoothstep(7.,.7,px),T=2.2,a=fract(uTime/T),b=fract(uTime/T+.5),m=abs(a*2.-1.),L=vQ.x*vS.y,S=vS.x,v=vS.w,u=abs(vS.y);
    vec2 q1=vec2(L,S-v*T*(a-.5)),q2=vec2(L+5.7,S-v*T*(b-.5)+17.);float n=mix(tkn(q1),tkn(q2),m),f1=mix(vn(q1*2.6),vn(q2*2.6),m),f2=mix(vn(q1*2.3+40.),vn(q2*2.3+40.),m),f3=mix(vn(q1*7.),vn(q2*7.),m);
    float ru=.10+.16*smoothstep(1.5,5.,v);vec3 N=normalize(vN+vec3(f1-.5+(f3-.5)*.5,0.,f2-.5)*ru*2.*nr),V=normalize(cameraPosition-vWP);float fr=.05+.95*pow(1.-clamp(dot(N,V),0.,1.),4.2);vec3 R=reflect(-V,N);
    vec3 wl=mix(vec3(.42,.20,.10)*(.75+.5*vn(vec2(vS.x*.05,R.y*9.))),vec3(.10,.17,.06),max(0.,vQ.y)),sk=mix(uSky,uTop,smoothstep(.25,.9,R.y)*.7),re=mix(wl,sk,smoothstep(.10,.50,R.y+.10*(vn(w*.06)-.5)));float cv=clamp(-vQ.y,0.,1.);re=mix(re,vec3(.012,.034,.036),cv);
    vec3 c=mix(vec3(.052,.150,.118),vec3(.27,.235,.125),smoothstep(.62,1.02,u+.10*(n-.5)));c=mix(c,vec3(.10,.27,.21),smoothstep(.3,1.,vQ.z)*smoothstep(.1,.3,vS.z)*.7);c*=(.86+.28*n*md)*(1.-cv*.75);c=mix(c,re,fr*mix(.70,.92,smoothstep(.1,.5,R.y)));
    float A=smoothstep(.06,.34,vS.z),fo=A*.60+.10*smoothstep(.92,.99,u)+.02*smoothstep(1.,2.2,v),cr=vQ.z*.18*A,e=n*.62+f1*.24+f3*.14*nr+cr,t=1.02-fo*.78,k=smoothstep(t-.05,t+.13,e)*(.35+.65*md)+A*.10;
    c=mix(c,vec3(.80,.84,.82)*(.80+.26*f1+.14*f3)*(1.-uNight*.72),clamp(k+A*A*(1.-md)*.45,0.,1.)*.92);diffuseColor.rgb=c*(1.-uNight*.30);diffuseColor.a=mix(.93,.985,A)*smoothstep(1.10,1.0,u)*(1.-cv*.62);gSk=sk*fr*smoothstep(.10,.50,R.y)*(1.-cv)*(1.-clamp(k,0.,1.));}`,emissive:'totalEmissiveRadiance+=gSk*(.06+.70*smoothstep(.02,.5,uNight));'});
/* how leafy it is there, for what the water reflects */
function*tkRiver(){const CH=15;yield*tkPool();for(let i0=0;i0<TTRIV.length-1;i0+=CH){const i1=Math.min(TTRIV.length-1,i0+CH),c=TTRIV[(i0+i1)>>1],geo=[];
    for(const lo of[0,1]){const pos=[],aS=[],aT=[],idx=[],M=lo?4:10;let rows=0,s=TTRIV[i0].s;const end=TTRIV[i1].s;
      for(;;){const A=tkAmp(s),p=tkSpot(s,0),a=TTRIV[p.i-1],b=TTRIV[p.i],t=clamp((s-a.s)/(b.s-a.s),0,1);let nx=-lerp(a.tz,b.tz,t),nz=lerp(a.tx,b.tx,t);const l=Math.hypot(nx,nz);nx/=l;nz/=l;const hw=p.hw+2.2,jl=ttWild(p.x,p.z)*smooth(1900,2300,s),v=tkSp(s);
        for(let k=0;k<=M;k++){const u=k/M*2-1;pos.push(p.x+nx*hw*u-c.x,p.y,p.z+nz*hw*u-c.z);aS.push(s,u,A*(lo?.0:1),v);aT.push(nz,-nx,hw,jl);}
        if(rows){const N=M+1,q=(rows-1)*N;for(let k=0;k<M;k++)idx.push(q+k,q+k+N,q+k+1,q+k+1,q+k+N,q+k+N+1);}rows++;if(rows%40===0)yield;if(s>=end-.01)break;s=Math.min(end,s+(lo?12:A>.05?1.0:2.6));}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(aS,4));g.setAttribute('aT',new THREE.Float32BufferAttribute(aT,4));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(pos.length).map((_,q)=>q%3===1?1:0),3));g.setIndex(idx);geo.push(g);yield;}
    const m=new THREE.Mesh(geo[1],TKWM);m.position.set(c.x,0,c.z);m.renderOrder=1;m.userData.g=geo;ttStat(m,c.x,c.z,2900);TKWAT.push({m,x:c.x,z:c.z,geo,lo:1});yield;}}
const TKWAT=[];ttLater(tkRiver);
/* the lake */
ttLater(function*(){const K=TTLAKE,rx=K.rx*1.12,rz=K.rz*1.14,pos=[],aS=[],aT=[],idx=[],nr=14,na=56;for(let j=0;j<=nr;j++){if(j%5===4)yield;for(let i=0;i<=na;i++){const a=i/na*6.28319,q=j/nr,x=Math.cos(a)*rx*q,z=Math.sin(a)*rz*q;pos.push(x,0,z);aS.push(x,z/(rz*1.7),.03,.25);aT.push(1,0,rz*1.7,.6);if(i&&j){const o=j*(na+1)+i;idx.push(o-na-2,o-na-1,o-1,o-na-1,o,o-1);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(aS,4));g.setAttribute('aT',new THREE.Float32BufferAttribute(aT,4));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(pos.length).map((_,q)=>q%3===1?1:0),3));g.setIndex(idx);const m=new THREE.Mesh(g,TKWM);m.position.set(K.x,K.y-.03,K.z);m.renderOrder=1;ttStat(m,K.x,K.z,4200);});
/* the top half of the plunge pool, churned up under the falls. along: metres downstream of its middle, r: from the middle */
const tkChurn=(along,d)=>.02+.30*smooth(30,7,Math.hypot((along+27)*1.1,d*.75));
function*tkPool(){const P=TTRIV[0],R=P.hw+2.2,pos=[],aS=[],aT=[],idx=[],nr=16,na=40;for(let j=0;j<=nr;j++){if(j%6===5)yield;for(let i=0;i<=na;i++){const r=R*j/nr,a=i/na*Math.PI,d=Math.cos(a)*r,al=-Math.sin(a)*r;pos.push(-P.tz*d+P.tx*al,0,P.tx*d+P.tz*al);aS.push(al,r/R*(d<0?-1:1),tkChurn(al,d),.6);aT.push(P.tx,P.tz,R,0);if(i&&j){const q=j*(na+1)+i;idx.push(q-na-2,q-1,q-na-1,q-na-1,q-1,q);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(aS,4));g.setAttribute('aT',new THREE.Float32BufferAttribute(aT,4));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(pos.length).map((_,q)=>q%3===1?1:0),3));g.setIndex(idx);const m=new THREE.Mesh(g,TKWM);m.position.set(P.x,P.y,P.z);m.renderOrder=1;ttStat(m,P.x,P.z,2900);}

/* rocks: three lumps, stamped, dark and shiny where they're wet */
const TKRM=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x161614,shininess:14}),{photo:'cliff',key:'tkrock',vert:'varying float vH;',vertMain:'vH=(modelMatrix*instanceMatrix*vec4(transformed,1.)).y-(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).y;',frag:'varying float vH;',
  color:'{float a=vn(vWP.xz*1.4+vWP.y*2.),b=vn(vWP.xz*6.+vWP.y*7.),c=vn(vec2(vWP.y*5.+a*2.,1.));diffuseColor.rgb*=(.62+.42*a+.22*b)*(.82+.26*c);float w=smoothstep(.34,.10,vH+a*.16);diffuseColor.rgb*=mix(1.,.36,w);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.24,.10),smoothstep(.62,.85,a)*smoothstep(.15,.4,vH)*.45);}'});
function tkLump(seed,flat){const g=new THREE.IcosahedronGeometry(1,3),P=g.attributes.position,N=g.attributes.normal,v=new THREE.Vector3(),f=(x,y,z)=>{let k=1+.30*gnoise(x*1.3+seed,z*1.3+y)+.14*gnoise(x*2.9+y*2+seed,z*2.9);let Y=y*k;if(flat&&Y>.40)Y=.40+(Y-.40)*.12;return v.set(x*k*1.0,Y,z*k*1.0);},A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),n=new THREE.Vector3(),t=new THREE.Vector3();
  for(let i=0;i<P.count;i++){n.set(P.getX(i),P.getY(i),P.getZ(i)).normalize();t.set(-n.z,0,n.x);if(t.lengthSq()<1e-4)t.set(1,0,0);t.normalize();const b=new THREE.Vector3().crossVectors(n,t),e=.05,at=(p,o)=>{const w=n.clone().addScaledVector(t,p).addScaledVector(b,o).normalize();return f(w.x,w.y,w.z);};A.copy(at(0,0));B.copy(at(e,0)).sub(A);C.copy(at(0,e)).sub(A);P.setXYZ(i,A.x,A.y,A.z);B.cross(C).normalize();if(B.dot(n)<0)B.negate();N.setXYZ(i,B.x,B.y,B.z);}return g;}
/* the white water round each of them: a cushion in front, two lines trailing off behind, and a quiet patch between */
const TKFM=worldFX(new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-30}),{key:'tkfoam',vert:'attribute vec4 aS;attribute vec3 aL;varying vec3 vL;'+TKW_GLSL,vertMain:'transformed.y+=tkw(aS.x,aS.y,aS.z,uTime)+.02+.02*uTime*0.;vL=aL;',frag:'varying vec3 vL;',
  color:`{float x=abs(vL.x),g=vL.y,s=vL.z,c=1.02+.12*g,w=.14+.085*g,t=vn(vec2(vL.x*3.1,g*2.4-uTime*1.7*s))*.6+vn(vec2(vL.x*8.,g*6.-uTime*3.6*s))*.4,p=smoothstep(.42,.05,abs(length(vec2(vL.x,g*1.05))-1.12))*smoothstep(.5,-.2,g),a=smoothstep(w,w*.2,abs(x-c))*smoothstep(-.35,.5,g)*smoothstep(6.3,1.2,g),q=smoothstep(1.1,.2,x)*smoothstep(.5,1.3,g)*smoothstep(3.6,1.4,g)*.42;
    float k=smoothstep(.34,.74,(p*1.1+a+q)*(.45+.85*t));diffuseColor.rgb=vec3(.93,.96,.94)*(1.-uNight*.7);diffuseColor.a=k*.88*clamp(s*.9,0.,1.)*smoothstep(2.4,1.9,x);}`});
function*tkRocks(){const LG=[];for(const[a,b]of[[3],[17],[41],[8,true]]){LG.push(tkLump(a,b));yield;}const ch=new Map();for(const R of TKROCK){if(R.old)continue;const k=Math.floor(R.s/300);let l=ch.get(k);if(!l)ch.set(k,l=[]);l.push(R);}
  for(const l of ch.values()){yield;const cx=l[0].x,cz=l[0].z,by=[[],[],[],[]];l.forEach((R,i)=>by[R.flat?3:i%3].push(R));
    by.forEach((L,v)=>{if(!L.length)return;const im=new THREE.InstancedMesh(LG[v],TKRM,L.length);L.forEach((R,i)=>{_fo.position.set(R.x-cx,R.y,R.z-cz);_fo.rotation.set(0,R.x*3.7%6.28,0);_fo.scale.set(R.r*1.02,R.flat?R.h/.42:R.h,R.r*1.02);_fo.updateMatrix();im.setMatrixAt(i,_fo.matrix);const j=ttWild(R.x,R.z);im.setColorAt(i,_fc.setRGB(lerp(.56,.36,j),lerp(.33,.33,j),lerp(.23,.27,j)));});im.position.set(cx,0,cz);im.frustumCulled=false;im.castShadow=GFX.q>=2;im.receiveShadow=true;ttStat(im,cx,cz,1200);});
    const pos=[],aS=[],aL=[],nm=[],idx=[];for(const R of l){const v=tkSp(R.s)*(R.q?1:.62);if(v<1)continue;const str=clamp((v-.7)/2.6,0,1.1),k0=pos.length/3;for(let j=0;j<=8;j++)for(let i=0;i<=6;i++){const a=(i/6*2-1)*2.4,b=lerp(-1.7,6.5,j/8),s=R.s+b*R.r,d=R.d+a*R.r,p=tkSpot(clamp(s,0,TKL),d);pos.push(p.x-cx,p.y,p.z-cz);aS.push(s,d/(p.hw+2.2),tkAmp(s),v);aL.push(a,b,str);nm.push(0,1,0);if(i&&j){const q=k0+j*7+i;idx.push(q-8,q-1,q-7,q-7,q-1,q);}}}
    if(!idx.length)continue;const g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',pos,3],['aS',aS,4],['aL',aL,3],['normal',nm,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));g.setIndex(idx);const m=new THREE.Mesh(g,TKFM);m.position.set(cx,0,cz);m.renderOrder=2;m.frustumCulled=false;ttStat(m,cx,cz,420);}}
ttLater(tkRocks);

/* ================= boats ================= */
const TKBM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x555550,shininess:46,side:THREE.DoubleSide}),{key:'tkboat',color:'diffuseColor.rgb*=.93+.10*vn(vWP.xz*3.+vWP.y*5.);'});
const TKPAINT_=[[0xd07a14,0xd8d0b8],[0x17706c,0xd8d0b8],[0xb03420,0xd8d0b8],[0x3f56a8,0xf0c04a],[0xe8c040,0x2a2622]],TKCOLN=['Marigold','Teal','Chilli','Evening','The painted one'];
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
  const F=seats[0]-.55,Y=(z,x)=>{const q=tkHullAt(z/hl,hw),e=Math.sqrt(Math.max(0,1-(x/q.w)**2));return q.sh+q.cr*Math.pow(e,.8)+.010;},X=z=>tkHullAt(z/hl,hw).w*.72;for(let k=0;k<3;k++){const a=F-.16*k,c=F-.16*(k+1);for(const e of[-1,1]){let p=null;for(let i=0;i<=6;i++){const t=i/6,x=e*lerp(-1,1,t)*lerp(X(a),X(c),t)*.95,z=lerp(a,c,t),q=[x,Y(z,x),z];if(p)L(p,q);p=q;}}}
  for(const s of[-1,1]){let p=null;for(let k=0;k<=8;k++){const z=lerp(-hl*.86,F-.55,k/8),q=[s*X(z),Y(z,X(z)),z];if(p)L(p,q,.0055);p=q;}}
  b.cbox(0,top(seats[seats.length-1]+.62)+.004,seats[seats.length-1]+.62,.17,.02,.17,0x23262a,true);}
function tkSkirt(b){for(const{z,S,y0}of b.sk){const n=20,E=(r,a)=>[Math.sin(a)*r[0],y0+r[2],z+Math.cos(a)*r[1]];for(let i=1;i<S.length;i++)for(let k=0;k<n;k++){const a=k/n*6.28319,e=(k+1)/n*6.28319;b.quad(E(S[i-1],a),E(S[i-1],e),E(S[i],e),E(S[i],a),i===2?0x24282c:0x1b1e22);}}}
const TKSEAT=[[.10],[.72,-.62]],_tkG={};
/* geometry for a boat: two:0 or 1, in colour ci. in: with the spray decks on */
function tkBoatG(two,ci,sk){const k=two+'|'+ci+'|'+sk;if(_tkG[k])return _tkG[k];const b=new GB();tkHull(b,two?2.35:1.78,two?.355:.315,ci,TKSEAT[two]);if(sk)tkSkirt(b);else for(const z of TKSEAT[two]){const q=tkHullAt(0,.3);b.geo(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2),0x0c0d0e,new THREE.Matrix4().makeScale(.225,1,.385).setPosition(0,q.sh+q.cr-.012,z));b.cbox(0,q.sh+.06,z+.30,.28,.16,.03,0x3a3e44,true);}delete b.sk;return _tkG[k]=b.build();}
let _tkPG=null;
function tkPadG(){if(_tkPG)return _tkPG;const b=new GB();b.tube([-.74,0,0],[.74,0,0],.0155,.0155,9,0x24272a);for(const s of[-1,1]){b.tube([s*.18,0,0],[s*.52,0,0],.0175,.0175,9,0x3a3e42);b.geo(new THREE.SphereGeometry(1,16,12),(C,x,y,z)=>C.setHex(Math.abs(x)>.97?0xf6ecd4:0xe86a20).multiplyScalar(.9+.1*Math.sign(z)),new THREE.Matrix4().makeScale(.235,.092,.011).setPosition(s*.90,-.012,0));b.tube([s*.70,0,0],[s*1.02,-.006,0],.014,.006,7,0x24272a);b.tube([s*.62,0,0],[s*.635,0,0],.026,.026,10,0x15171a,true);}return _tkPG=b.build();}
/* somebody's post for the camp, in its dry bag, under the front bungees */
let _tkBG=null;function tkBagG(){if(_tkBG)return _tkBG;const b=new GB(),R=[[-.21,0],[-.20,.085],[-.10,.10],[.08,.10],[.17,.085],[.215,.05],[.245,.012]];for(let i=1;i<R.length;i++)for(let k=0;k<22;k++){const a=k/22*6.28319,e=(k+1)/22*6.28319,E=(r,q)=>[Math.cos(q)*r[1],Math.sin(q)*r[1]*(i>4?.35:.8)+.075,r[0]];b.quad(E(R[i-1],a),E(R[i-1],e),E(R[i],e),E(R[i],a),i===3?0xa8a290:0x234a80);}b.cbox(0,.08,.25,.19,.022,.05,0x1d2022,true);b.tube([-.10,.10,-.02],[.10,.10,-.02],.008,.008,5,0x1d2022);return _tkBG=b.build();}
/* what you're lent: a red and black buoyancy aid, and a helmet with holes in */
let _tkVG=[],_tkHG=null;
function tkVestG(f){if(_tkVG[f])return _tkVG[f];const p=new Tint(),T=BUILDS[f].T,A=new THREE.Color(.80,.20,.10),B=new THREE.Color(.10,.11,.12),Y=new THREE.Color(.93,.78,.18),R=[[.055,.024],[.065,.040],[.15,.044],[.215,.044],[.225,.030],[.235,.044],[.30,.044],[.35,.038],[.392,.018]].map(([y,o])=>{const k=y>.32?smooth(.42,.32,y):1;return pkRing(26,y,(pkCol(T,1,y)+o*.7)*(y>.32?lerp(.74,1,k):1),pkCol(T,2,y)+o,pkCol(T,3,y)+o*.9,0,0,.9);});
  pkSheet(p,R,[B,A,A,B,B,A,A,B]);for(const y of[.10,.225])pkSheet(p,[y-.010,y+.010].map(q=>pkRing(26,q,pkCol(T,1,q)+.036,pkCol(T,2,q)+.049,pkCol(T,3,q)+.044,0,0,.9)),B);for(const s of[-1,1])pkPatch(p,(u,v)=>[s*(.105+u*.024),lerp(.36,.44,v),lerp(-pkCol(T,2,.37)-.03,.03,v)],1,4,B);
  const z=-pkCol(T,2,.12)-.052;p.box(-.020,.09,z-.008,.020,.112,z+.004,Y,true);p.tone(Y);p.box(-.020,.215,-pkCol(T,2,.22)-.058,.020,.237,-pkCol(T,2,.22)-.046,Y,true);p.tone(B);p.box(.045,.27,-pkCol(T,2,.29)-.062,.115,.33,-pkCol(T,2,.29)-.040,B,true);return _tkVG[f]=cbWear(p.build(),f);}
function tkHelmG(){if(_tkHG)return _tkHG;const p=new GB(),A=new THREE.Color(.90,.78,.20),B=new THREE.Color(.13,.14,.15),n=28,m=10,pr=[];let q=null;for(let j=0;j<=m;j++){const r=[];for(let i=0;i<=n;i++){const a=i/n*6.28319,lo=.38-.30*Math.pow(Math.max(0,Math.sin(a*1)),2)*.0-.42*smooth(.2,.9,Math.abs(Math.cos(a)))*.5-(Math.sin(a)>.3?.34:0),e=lerp(lo,1.5708,j/m),c=Math.cos(e);r.push([Math.cos(a)*c*.112,.012+Math.sin(e)*.132,.006+Math.sin(a)*c*.128]);}if(q)for(let i=1;i<=n;i++)p.quad(q[i],q[i-1],r[i-1],r[i],j===1?B:(i%7===0&&j>2&&j<8)?B:A);q=r;}
  for(const s of[-1,1]){p.tube([s*.104,.03,-.01],[s*.070,-.095,-.030],.005,.005,5,B);p.tube([s*.070,-.095,-.030],[0,-.118,-.055],.005,.005,5,B);}return _tkHG=p.build();}
/* put it on, or take it off again */
function tkGear(c,on){if(!!c.tkOnn===on){if(on&&c.tkF!==c.kit.look[0]){c.tkF=c.kit.look[0];c.tkVest.geometry=tkVestG(c.tkF);}return;}c.tkOnn=on;
  if(on&&!c.tkVest){c.tkF=c.kit.look[0];c.tkVest=new THREE.Mesh(tkVestG(c.tkF),courierMat);c.tkVest.frustumCulled=false;c.torso.add(c.tkVest);if(c.head){c.tkLid=new THREE.Mesh(tkHelmG(),helmMat);c.tkLid.scale.setScalar(1.26);c.head.add(c.tkLid);}}
  /* whatever cap you came in stays in the van: the same hair as goes under an open helmet */if(c.head){const G=c.kit.G,m=c.face.children[1],w=on?G.wetHead||(G.wetHead=headGeo(c.kit.look,c.kit.capC,'lid')):G.face;if(m.geometry!==w)m.geometry=w;}
  c.tkVest.visible=on;if(c.tkLid)c.tkLid.visible=on;if(c.bag)c.bag.visible=!on&&!packOf(c.kit.look).none;for(const L of[c.th,c.sh,c.boot])for(const m of L)m.visible=!on;c.pelvis.visible=!on;if(!on&&c.tkFs)for(const m of c.tkFs)m.visible=false;if(c.skirt&&c.skirt.m)c.skirt.m.visible=!on;}

/* ---- how a paddle is held. st: {th, ps, y} eased towards where the stroke wants it ---- */
const _tkA=new THREE.Vector3(),_tkB=new THREE.Vector3(),_tkQ=new THREE.Quaternion(),_tkE=new THREE.Euler(0,0,0,'YXZ'),_tkO={p:new THREE.Vector3(),q:new THREE.Quaternion()};
const tkPd=()=>({k:0,p:1,q:0,th:.06,ps:0,y:.44,z:-.44,rev:0,dip:false,dur:.92,wx:0,wy:0,wz:0});
function tkPadTick(o,dt,brace){let th=.05*Math.sin(FX.time.value*.9),ps=.10,y=.47,z=-.55;if(o.k&&o.p<1){const p=o.rev?1-o.p:o.p,w=smooth(.04,.22,p)*smooth(.92,.74,p);ps=-o.k*lerp(.76,-.62,smooth(.05,.95,p));th=-o.k*(.14+.72*w);y=lerp(.52,.55,w);z=-.60;}else if(brace){th=.42*(brace);ps=-.1;y=.36;z=-.46;}
  const e=1-Math.exp(-dt*17);o.th+=(th-o.th)*e;o.ps+=(ps-o.ps)*e;o.y+=(y-o.y)*e;o.z+=(z-o.z)*e;}
/* the paddle's own turn, in the boat's space: +x of it is the right blade */
const tkPadQ=o=>_tkQ.setFromEuler(_tkE.set(.10,-o.ps,o.th,'YXZ'));
const _tkX=new THREE.Vector3(),_tkY=new THREE.Vector3(),_tkZ=new THREE.Vector3(),_tkM4=new THREE.Matrix4();
function tkFist(c){const id=c.kit.look[3];let h=c.tkFs;if(!h||h.id!==id){if(h)for(const m of h)c.g.remove(m);h=c.tkFs=[0,1].map(()=>{const m=new THREE.Mesh(skFist(id),courierMat);m.frustumCulled=false;c.g.add(m);return m;});h.id=id;}return h;}
/* hand i shut round something at p that runs along ax (which way your thumb points), all in the body's own space */
const _tkP=new THREE.Vector3();
function tkHold(c,i,p,ax){const s=i?1:-1,f=tkFist(c)[i],P1=c.pole||(c.pole=_V(0,0,0));_tkY.subVectors(c.sho[i],p);_tkY.y-=.22;_tkY.addScaledVector(ax,-_tkY.dot(ax)).normalize();_tkZ.crossVectors(ax,_tkY);f.quaternion.setFromRotationMatrix(_tkM4.makeBasis(_tkZ,ax,_tkY));f.scale.set(s,1,1);f.visible=true;c.wr[i].copy(p).addScaledVector(_tkY,.105);c.mitt[i].visible=false;P1.set(s*.75,-.75,.15);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0]*(c.fp?1.16:1.08),ARM[1]*(c.fp?1.16:1.08),P1,c.j));f.position.copy(c.wr[i]).addScaledVector(_tkY,-.105);}
function tkPose(c,o,lean){c.onFoot=true;c.tm=undefined;courierTrunk(c,0,.10,.10,.10+.05*Math.cos(o.ps*2),-o.ps*.34,lean*.3);tkPadQ(o);for(const i of[0,1]){const s=i?1:-1;_tkP.set(s*.36,0,0).applyQuaternion(_tkQ);_tkP.y+=o.y;_tkP.z+=o.z;tkHold(c,i,_tkP,_tkX.set(-s,0,0).applyQuaternion(_tkQ));}
  if(c.head){c.helmet.visible=false;c.face.visible=true;c.head.rotation.set(-.04,-o.ps*.10,-lean*.4);c.shut.visible=(FX.time.value*.23+c.seed*.37)%1>.968;}}
/* one boat you can see: hull, paddles, whatever's on deck */
function tkBoat(two,ci){const g=new THREE.Group(),h=new THREE.Mesh(tkBoatG(two,ci,1),TKBM);h.castShadow=GFX.q>=2;h.receiveShadow=true;g.add(h);const pads=TKSEAT[two].map(()=>{const m=new THREE.Mesh(tkPadG(),TKBM);m.frustumCulled=false;m.castShadow=GFX.q>=2;g.add(m);return m;}),bag=new THREE.Mesh(tkBagG(),TKBM);bag.position.set(0,.285,TKSEAT[two][two]-.83);bag.visible=false;g.add(bag);g.visible=false;scene.add(g);
  return{g,h,pads,bag,two,ci,x:0,z:0,y:0,yaw:0,roll:0,pit:0,i:1,vx:0,vz:0,w:0,rv:0,pd:[tkPd(),tkPd()],ash:null,cap:0,post:false};}
const tkDrop=b=>{if(b)scene.remove(b.g);};
function tkLook(b,two,ci){if(b.two===two&&b.ci===ci)return;b.ci=ci;b.sk=undefined;b.h.geometry=tkBoatG(two,ci,1);}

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
function tkDrops(x,y,z,n,k){const D=TKD;if(!D.im){const im=D.im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.015,0),new THREE.MeshLambertMaterial({color:0xe4efec,emissive:0x3a4846}),150);im.frustumCulled=false;im.count=0;scene.add(im);}for(let i=0;i<n&&D.L.length<150;i++){const a=Math.random()*6.28,q=(.25+Math.random()*.8)*k;D.L.push([x,y,z,Math.cos(a)*q,(.7+Math.random()*1.5)*k,Math.sin(a)*q,0,.6+Math.random()*.9]);}}
function tkDropsTick(dt){const D=TKD;if(!D.im||!D.L.length&&!D.im.count)return;let n=0,w=0;for(const q of D.L){q[6]+=dt;q[4]-=9.8*dt;q[0]+=q[3]*dt;q[1]+=q[4]*dt;q[2]+=q[5]*dt;if(q[6]>.85)continue;D.L[w++]=q;_fo.position.set(q[0],q[1],q[2]);_fo.rotation.set(0,0,0);_fo.scale.setScalar(q[7]);_fo.updateMatrix();D.im.setMatrixAt(n++,_fo.matrix);}D.L.length=w;D.im.count=n;D.im.instanceMatrix.needsUpdate=true;}

/* ---- the boat in the water ---- */
function tkStep(b,o,dt,live){const can=tkCan(live)&&!b.cap,K=o.pd,two=b.two,hl=two?2.35:1.78;
  const A=tkKey('a')||tkKey('arrowleft'),D=tkKey('d')||tkKey('arrowright'),W_=tkKey('w')||tkKey('arrowup'),S=tkKey('s')||tkKey('arrowdown'),SH=tkKey('shift'),BR=can&&tkKey(' ');
  const fl=TKS.flip?-1:1,lean=can&&SH?(D?1:0)-(A?1:0):0,st=can&&!SH&&(W_||S)?(D?1:0)-(A?1:0):0;o.brace=lerp(o.brace||0,BR?1:0,Math.min(1,dt*9));
  const P0=b.pd[0],f=tkStroke(P0,can&&!BR?{w:W_,s:S&&!W_,l:!SH&&!W_&&!S&&(fl>0?A:D),r:!SH&&!W_&&!S&&(fl>0?D:A)}:{},dt);
  /* the one in front, if there is one: their strokes come over the line, and in time is better than hard */
  let F=f*3.6,T=-P0.k*f*(P0.rev?-1:1)*(P0.rev?-1.75:1.75);if(two){F*=.80;T*=.8;const m=tkFront();if(m){const v=m.s.tk,q=b.pd[1];tkEcho(q,v,m.s.at,dt);const g=q.k?Math.max(0,Math.sin(Math.PI*clamp((q.p-.14)/.68,0,1)))*(q.rev?-1:1):0;
      if(P0.k&&P0.p>.45&&P0.new){P0.new=false;const e=q.k===P0.k?Math.abs(q.p-P0.p):1;o.sync=clamp(o.sync+(q.k&&e<.30?.22:-.30),0,1);}const s=1+.30*smooth(.35,.8,o.sync);F=(F+g*3.0)*s;T+=-q.k*g*1.0;}}
  /* the water under it */
  tkFlat=b.lift>0;
  const c0=tkRoom(b.x,b.z,b.i);b.i=_tk.i;const sNow=_tk.s;const w=tkFlow(b.x,b.z,b.i),wx=w.x,wz=w.z,wv=w.v;b.s=sNow;b.room=c0;const hx=-Math.sin(b.yaw),hz=-Math.cos(b.yaw),rx=Math.cos(b.yaw),rz=-Math.sin(b.yaw);
  let rvx=b.vx-wx,rvz=b.vz-wz,uf=rvx*hx+rvz*hz,us=rvx*rx+rvz*rz;const edge=clamp(Math.abs(b.roll)/.4,0,1);
  uf+=(F-uf*Math.abs(uf)*(two?.105:.125)-uf*.13-(BR?uf*.9:0))*dt;us-=us*(1.75-.5*edge)*dt;
  b.vx=wx+uf*hx+us*rx;b.vz=wz+uf*hz+us*rz;
  /* the bow and the stern may be in different water: that's what an eddy does to you */
  {const a=tkFlow(b.x+hx*hl*.8,b.z+hz*hl*.8,b.i),ax=a.x*rx+a.z*rz,e=tkFlow(b.x-hx*hl*.8,b.z-hz*hl*.8,b.i),ex=e.x*rx+e.z*rz;b.shear=ax-ex;b.w+=-(ax-ex)*.42*dt*(two?.7:1);}
  tkFlat=false;b.w+=(-T*(two?.60:.74)-st*(S&&!W_?-1:1)*(1.25+.22*Math.abs(uf))*(two?.74:1)-lean*.42*smooth(.3,2,uf))*dt;b.w-=b.w*(1.75-.35*edge)*dt;b.yaw+=b.w*dt;
  b.x+=b.vx*dt;b.z+=b.vz*dt;
  /* banks: the nose, the middle and the tail each want water under them */
  for(const k of[.86,-.86,0]){const X=b.x+hx*hl*k,Z=b.z+hz*hl*k,c=tkRoom(X,Z,b.i);if(c<.12){const e=.5,gx=tkRoom(X+e,Z,b.i)-tkRoom(X-e,Z,b.i),gz=tkRoom(X,Z+e,b.i)-tkRoom(X,Z-e,b.i),l=Math.hypot(gx,gz)||1,nx=gx/l,nz=gz/l,p=Math.min(.12-c,2.5);b.x+=nx*p*Math.min(1,dt*14);b.z+=nz*p*Math.min(1,dt*14);
      const vn_=b.vx*nx+b.vz*nz;if(vn_<0){b.vx-=nx*vn_*1.12;b.vz-=nz*vn_*1.12;b.w+=k*(hz*nx-hx*nz)*-vn_*.9*(1);if(vn_<-1.1&&(b.bt||0)<=0){b.bt=.7;b.rv+=(rx*nx+rz*nz)*-vn_*.5;sfx(SFX['kayak-scrape']?'kayak-scrape':'step-grass',clamp(-vn_*.2,.1,.5));}}}}
  b.bt=(b.bt||0)-dt;if(tkRoom(b.x,b.z,b.i)>.4)b.ok=[b.x,b.z];else if(b.ok&&tkRoom(b.x,b.z,b.i)<-1.5){[b.x,b.z]=b.ok;b.vx*=.2;b.vz*=.2;}
  /* rocks. Wedged against one, or going round and round behind it, the river lets you go after a bit */
  if(b.jm===undefined||Math.abs(sNow-b.jm)>2||sNow>TKL-120||sNow<70||tkInCave(b.x,b.z)>-1||tkLanding(b)){b.jm=sNow;b.jt=0;}else b.jt+=dt;b.tch=(b.tch||0)-dt;
  if(b.jt>(b.tch>0?3.5:W_?7:25)){b.jt=0;b.lift=3;}b.lift=(b.lift||0)-dt;
  if(b.lift<=0)for(let i=b.i-1;i<=b.i+1;i++){const L=TKRB[i];if(L)for(const R of L){const dx=R.x-b.x,dz=R.z-b.z;if(dx*dx+dz*dz>16)continue;const al=clamp(dx*hx+dz*hz,-hl*.92,hl*.92),px=b.x+hx*al,pz=b.z+hz*al;let nx=px-R.x,nz=pz-R.z;const d=Math.hypot(nx,nz)||1e-3,gap=d-R.r*.93-.27*(1-.6*Math.abs(al/hl));if(gap>=0)continue;b.tch=1;nx/=d;nz/=d;b.x-=nx*gap;b.z-=nz*gap;const v=b.vx*nx+b.vz*nz;if(v<0){b.vx-=nx*v*1.28;b.vz-=nz*v*1.28;b.w+=al*(hz*nx-hx*nz)*-v*.55;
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
let _tkEl=null;function tkWet(k,drip){if(!_tkEl){if(!k&&!drip)return;_tkEl=document.createElement('div');_tkEl.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 20%,rgba(120,190,160,.55),rgba(18,66,60,.86) 60%,rgba(6,28,30,.95))';const s=document.body;s.insertBefore(_tkEl,s.firstChild&&s.querySelector('canvas')?s.querySelector('canvas').nextSibling:null);}if(_tkEl._k!==k){_tkEl._k=k;_tkEl.style.opacity=k.toFixed(2);}}
function tkCapTick(b,o,dt,live,mine){b.cap+=dt;const c=b.cap;b.roll=c<.5?b.cs*lerp(.8,3.1,smooth(0,.5,c)):c<2.5?b.cs*3.14159:b.cs*lerp(3.14159,0,smooth(2.5,3.0,c));if(c>3.0)b.roll=.12*Math.sin((c-3)*7)*smooth(4.4,3,c);
  if(mine){if(c>1.65&&!b.told){b.told=true;sfx('splash',.5);TKS.cap++;tkKeep();const p=pick(TKCAPS);toast(TKS.cap===1?'You\'re in':['In again','And in','Swimming','Refreshing'][TKS.cap%4],p);const q=tkSide(b);tkDrops(q.x,b.y+.3,q.z,26,1.7);tkRing(q.x,b.y,q.z,2.2,2);P.warm=Math.max(20,P.warm-12);if(b.post)tkDamp(.34);}
    if(c>1.65&&c<1.9)P.shake=.3;}
  if(c>=4.4){b.cap=0;b.roll=b.rv=0;o.gr=2.6;}}
/* where you come up: beside it, on the side with room */
const tkSide=b=>{const c=Math.cos(b.yaw),s=Math.sin(b.yaw),e=b.cs||1;return{x:b.x+c*e*1.25,z:b.z-s*e*1.25};};
/* the post gets wetter; it's all in a dry bag, but nothing's that dry */
function tkDamp(k){const b=tkMine()&&tkMine().b||TKB;if(!TKV.job)return;TKV.job.dry=Math.max(0,TKV.job.dry-k);}
/* put a boat where its numbers say, on the waves */
const _tkF=new THREE.Vector3(),_tkU=new THREE.Vector3(),_tkR=new THREE.Vector3();
function tkFloat(b,dt){/* no spraydeck standing up by itself in an empty one */const sk=b.ash?0:1;if(b.sk!==sk){b.sk=sk;b.h.geometry=tkBoatG(b.two,b.ci,sk);}
 const L=b.ash&&TKLAND[b.ash],hl=(b.two?2.35:1.78)*.62,hx=-Math.sin(b.yaw),hz=-Math.cos(b.yaw);let y,p,r=0;const a=tkY(b.x+hx*hl,b.z+hz*hl,b.i),c=tkY(b.x-hx*hl,b.z-hz*hl,b.i),m=tkY(b.x,b.z,b.i);b.i=_tk.i;const rr=tkY(b.x-hz*.3,b.z+hx*.3,b.i)-tkY(b.x+hz*.3,b.z-hx*.3,b.i);y=(a+c+m)/3+.012;p=Math.atan2(a-c,hl*2);r=clamp(-rr/.6,-.3,.3);
  const k=b.set?1-Math.exp(-dt*11):1;b.set=true;b.y=Math.abs(y-b.y)>3?y:lerp(b.y,y,k);b.pit=lerp(b.pit,p+(b.uf||0)*.008,k);b.wr=lerp(b.wr||0,r,k);
  b.g.position.set(b.x,b.y,b.z);b.g.rotation.set(b.pit*Math.cos(b.roll),b.yaw,-(b.roll+b.wr*.6),'YXZ');b.g.updateMatrixWorld();
  b.pads.forEach((m,i)=>{const o=b.pd[i],Z=TKSEAT[b.two][i];if(b.ash&&(i===0||!b.fr)){m.position.set(0,.36,Z-.2);m.rotation.set(0,1.45,.04);return;}if(i===1&&!b.fr){m.visible=false;return;}m.visible=true;tkPadQ(o);m.quaternion.copy(_tkQ);m.position.set(0,o.y,o.z+Z);});b.bag.visible=!!b.post;}
/* seat i of a boat, in the world */
function tkSeat(b,i,o){o.q.copy(b.g.quaternion);o.p.set(0,0,TKSEAT[b.two][i]).applyQuaternion(o.q).add(b.g.position);return o;}

/* ---- your eyes and your body, wherever TKV.on has put them ---- */
function tkCarry(o,dt,live){const b=o.b,w=MYSELF&&MYSELF.walk;o.t+=dt;o.age+=dt;{const T3=V3.mt;o.look=T3?Math.atan2(Math.sin(o.look+FT.yaw-o.sy),Math.cos(o.look+FT.yaw-o.sy)):clamp(o.look+FT.yaw-o.sy,-1.72,1.72);o.lookP=clamp(o.lookP+FT.pitch-o.sp,T3?-1.0:lerp(-1.1,-.5,smooth(.7,1.5,Math.abs(o.look))),1.0);}
  if(performance.now()-tkLast>1100&&Math.abs(o.look)>.01&&Math.hypot(b.vx,b.vz)>1)o.look*=Math.exp(-dt*1.8);
  tkSeat(b,o.seat,_tkO);const E=_tkA.set(0,.835,-.07);if(o.k==='b'){const q=b.pd[o.seat];E.x=-q.ps*.012;}E.applyQuaternion(_tkO.q).add(_tkO.p);
  let yaw=b.yaw,pitch=b.pit*VIEWK.k,roll=-(b.roll*(W.horizon?.15:.62)+b.wr*.5)*VIEWK.k,wet=0;const c=b.cap;
  if(c){/* down, a look at the fishes, up beside it, and a scramble */const s=tkSide(b),up=smooth(1.45,1.75,c),back=smooth(3.35,4.3,c),dn=smooth(.05,.45,c);_tkB.set(lerp(b.x,s.x,.5+.5*up),b.y+lerp(lerp(.8,-.55,dn),.30+.05*Math.sin(c*6),up),lerp(b.z,s.z,.5+.5*up));if(back>0){const e=1-back;_tkB.lerp(E,back);_tkB.y+=.35*Math.sin(back*3.1416)*e;}else if(dn<1)_tkB.lerp(E,1-dn);E.copy(_tkB);const surf=tkY(E.x,E.z,b.i);wet=E.y<surf+.02?1:0;roll=c<1.5?-b.cs*lerp(0,2.4,dn)*(1-up)*VIEWK.k:0;roll*=1-up;pitch=lerp(pitch,lerp(.35,0,up),dn)*(1-back);yaw=b.yaw+b.cs*.9*up*(1-back);}
  else if(E.y<tkY(E.x,E.z,b.i))wet=.8;
  const k=smooth(0,.9,o.t),f=o.from;if(k<1)E.set(lerp(f[0],E.x,k),lerp(f[1],E.y,k)+.15*Math.sin(k*Math.PI),lerp(f[2],E.z,k));
  rig.position.copy(E);if(P.shake>0)rig.position.y+=VIEWK.k*P.shake*.05*Math.sin(performance.now()*.09);rig.rotation.y=k<1?turn_(f[3],yaw,k):yaw;leanG.rotation.x=pitch*k;leanG.rotation.z=roll*k;head.rotation.set(o.lookP+(k<1?f[4]*(1-k):0),o.look,0);rig.updateMatrixWorld();tkWet(wet);
  if(w){tkGear(w,true);w.sit=w.lie=0;if(w===V3.me)w.g.scale.setScalar(1);w.g.visible=k>.55&&!c;tkPose(w,b.pd[o.seat],b.roll);w.g.position.copy(_tkO.p);w.g.quaternion.copy(_tkO.q);}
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
  if(u&&u.seat===1){const b=u.b;b.s2=tkAt(b.x,b.z,b.i).s;tkRun({s:b.s2},dt,live);/* the front seat: your own strokes, somebody else's boat */const can=tkCan(live)&&!b.cap,W_=tkKey('w')||tkKey('arrowup'),S=tkKey('s')||tkKey('arrowdown'),A=tkKey('a')||tkKey('arrowleft'),D=tkKey('d')||tkKey('arrowright'),q=b.pd[1],lead=b.pd[0];
    /* held down, you keep time with whoever's behind you */if(can&&W_&&lead.k&&q.k&&q.k===lead.k)q.p+=clamp(lead.p-q.p,-.4,.4)*dt*1.6;if(can&&W_&&!q.k&&lead.k)q.last=-lead.k;
    tkStroke(q,can?{w:W_,s:S&&!W_,l:!W_&&!S&&(TKS.flip?D:A),r:!W_&&!S&&(TKS.flip?A:D)}:{},dt);if(q.new&&q.p>.45){q.new=false;const e=lead.k===q.k?Math.abs(lead.p-q.p):1;u.sync=clamp(u.sync+(lead.k&&e<.3?.22:-.3),0,1);}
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
function tkOut(){if(!tkNear())return null;const o=TKV.on,R=TKR;let s=null;if(o&&o.k==='b'&&o.seat===1)s='c'+tkSk(o.b.pd[1])+c1(o.b.pd[1].rev?1:0);else if(TKB){const b=TKB,i=o&&o.k==='b';s=(i?'ab':'AB')[b.two]+tkc3((b.x+12500)*100)+tkc3((b.z+10800)*100)+tkYaw(b.yaw)+c1(b.roll*28+45)+tkSk(b.pd[0])+c1((b.pd[0].rev?1:0)+(b.post?2:0)+b.ci*4)+c1(b.cap?1+b.cap*18:0)+(b.post&&TKV.job?c1(TKV.job.dry*80):'');}   /* last, how dry the post is: whoever's in front is paid by it too */
  if(o&&o.k!=='b'&&o.out)s=o.out(o);if(R.fin&&performance.now()-R.fin.at<25000)s=(s||'-')+'!'+R.fin.k+c2(R.fin.t*4);return s;}
function tkIn(s,name){if(typeof s!=='string'||s.length>24)return null;const e=s.indexOf('!'),r={k:'-'};if(e>=0&&s.length>=e+4){const k=s[e+1]==='d'?'d':'s',t=d2(s,e+2)/4;if(t>240&&t<2070)tkHeard(name,k,t);}const b=e>=0?s.slice(0,e):s;
  if(/^[abAB]/.test(b)&&b.length>=13){const f=d1(b,11);Object.assign(r,{k:b[0],x:tkd3(b,1)/100-12500,z:tkd3(b,4)/100-10800,yaw:d2(b,7)/1300,roll:(d1(b,9)-45)/28,rev:!!(f&1),post:!!(f&2),ci:Math.min(4,f>>2),cap:d1(b,12)?(d1(b,12)-1)/18+.001:0,dry:b.length>13?Math.min(1,d1(b,13)/80):-1});const q=d1(b,10);r.sk=q>=90?0:q<45?-1:1;r.p=(q%45)/44;}
  else if(b[0]==='c'&&b.length>=3){r.k='c';const q=d1(b,1);r.sk=q>=90?0:q<45?-1:1;r.p=(q%45)/44;r.rev=!!(d1(b,2)&1);}else if(b[0]==='w'&&b.length>=2){r.k='w';r.a=(d1(b,1)-45)/40;}return r;}
function tkHeard(name,k,t){const n=cleanName(name);if(!n||n==='Rider')return;const m=TKS.mate[n]||(Object.keys(TKS.mate).length<8?TKS.mate[n]={s:0,d:0}:null);if(!m||m[k]&&m[k]<=t+.3)return;m[k]=t;tkKeep();}
function tkMates(dt){const now=performance.now()/1000;for(const[id,m]of COOP.mates){const v=m.s.foot&&m.s.tk;let b=TKM.get(id);if(!v||!/[abAB]/.test(v.k)){if(b){b.s=null;b.gone=true;const u=tkMine();if(!(u&&u.b===b)){tkDrop(b);TKM.delete(id);}}continue;}
    const two=v.k.toLowerCase()==='b'?1:0;if(!b||b.two!==two){if(b)tkDrop(b);b=tkBoat(two,v.ci);TKM.set(id,b);b.x=v.x;b.z=v.z;b.yaw=v.yaw;}b.gone=false;tkLook(b,two,v.ci);b.ash=v.k<'a'?'mate':null;b.post=v.post;
    if(b.at!==m.s.at){const e=m.s.at-(b.at||0);if(b.s&&e>.01&&e<1){const k=.45;b.vx=lerp(b.vx,(v.x-b.lx)/e,k);b.vz=lerp(b.vz,(v.z-b.lz)/e,k);if(Math.hypot(b.vx,b.vz)>9)b.vx=b.vz=0;}else b.vx=b.vz=0;b.lx=v.x;b.lz=v.z;b.at=m.s.at;}b.s=v;
    const age=clamp(now-m.s.at,0,.4),X=v.x+b.vx*age,Z=v.z+b.vz*age,k=1-Math.exp(-dt*8);if(Math.hypot(X-b.x,Z-b.z)>12){b.x=X;b.z=Z;}else{b.x+=b.vx*dt+(X-b.x-b.vx*dt)*k;b.z+=b.vz*dt+(Z-b.z-b.vz*dt)*k;}b.yaw=turn_(b.yaw,v.yaw,k);b.roll+=(v.roll-b.roll)*k;
    b.cs=Math.sign(b.roll)||1;b.cap=v.cap?(b.cap&&Math.abs(b.cap-v.cap)<.5?b.cap+dt:v.cap):0;if(b.cap){const c=b.cap;b.roll=c<.5?b.cs*lerp(.8,3.1,smooth(0,.5,c)):c<2.5?b.cs*3.14159:c<3?b.cs*lerp(3.14159,0,smooth(2.5,3,c)):0;}
    tkEcho(b.pd[0],v,m.s.at,dt);const u=tkMine();b.fr=u&&u.b===b?MYSELF:null;if(b.fr&&v.dry>=0&&TKV.job&&TKV.job.share)TKV.job.dry=v.dry;if(!b.fr&&two)for(const[k2,n]of COOP.mates)if(n.s.tk&&n.s.tk.k==='c'&&tkRode(k2)===id){b.fr=n;tkEcho(b.pd[1],n.s.tk,n.s.at,dt);}
    tkPadTick(b.pd[0],dt,0);tkPadTick(b.pd[1],dt,0);const vis=Math.hypot(b.x-bodyX(),b.z-bodyZ())<900;b.g.visible=vis;if(vis){tkFloat(b,dt);tkSplish(b,0,b.pd[0]);if(b.fr)tkSplish(b,1,b.pd[1],u&&u.b===b);}}
  for(const id of TKM.keys())if(!COOP.mates.has(id)){const b=TKM.get(id),u=tkMine();b.gone=true;if(!(u&&u.b===b)){tkDrop(b);TKM.delete(id);}}}
/* mates' bodies, in whichever boat they're in */
function tkBodies(dt){for(const[id,m]of COOP.mates){const v=m.s.foot&&m.s.tk;let b=null,i=0;if(v){if(v.k==='a'||v.k==='b')b=TKM.get(id);else if(v.k==='c'){i=1;const r=tkRode(id);b=r==='me'?TKB:r&&TKM.get(r);}}
    const c=m.walk;if(v&&v.k==='w'){/* on the rope: hands up, legs trailing */m.tkW=true;_tkX.set(0,1,0);for(const i of[0,1])tkHold(c,i,_tkP.set(0,1.46+(i?.15:0),-.42),_tkX);for(const i of[0,1])c.an[i].set(i?.07:-.07,.16+(i?.05:0),.10+(v.a||0)*-.3);courierLegs(c,.12);continue;}if(m.tkW){m.tkW=false;if(c.tkFs)for(const q of c.tkFs)q.visible=false;}
    if(!b){if(m.tkIn){m.tkIn=false;tkGear(c,false);c.g.rotation.set(0,m.fyaw,0);}continue;}m.tkIn=true;tkGear(c,true);if(c.bag)c.bag.visible=false;tkSeat(b,i,_tkO);if(b.cap>.3&&b.cap<4){/* in the water, looking surprised */const s=tkSide(b),k=smooth(1.4,1.75,b.cap);c.g.visible=b.cap>1.4;_tkO.p.set(s.x+(i?.6:0),b.y-lerp(1.3,.62,k),s.z+(i?.9:0));_tkO.q.setFromAxisAngle(_pY,b.yaw+b.cs*.9);}tkPose(c,b.pd[i],b.roll);if(m.wv>0){c.wr[0].set(-.42+.08*Math.sin(FX.time.value*9),1.05,-.12);courierArm(c,0,bend(c.sho[0],c.wr[0],ARM[0],ARM[1],c.pole.set(-.9,-.3,.2),c.j));}
    c.g.position.copy(_tkO.p);c.g.quaternion.copy(_tkO.q);m.fx=_tkO.p.x;m.fy=_tkO.p.y;m.fz=_tkO.p.z;m.fyaw=b.yaw;}}

/* ---- E, B, and the line at the bottom ---- */
const tkAdd=o=>{TKSPOT.push(o);return o;};let _tkSp=null;
function tkSpots(live){_tkSp=null;if(!live||!P.foot||P.inside||TKV.on||CINE.sit||SHF.work||FT.hop>0)return;const x=FT.x,z=FT.z;let bd=1e9;
  if(TKB&&TKB.ash){const L=TKLAND[TKB.ash];if(L&&Math.hypot(L.fx-x,L.fz-z)<3.6){_tkSp={p:'E: Get back in',f:()=>{tkGetIn(0);if(TKR.on&&L.k==='takeout')TKR.on=false;}};bd=1;}}
  {const d=tkDouble(4.6,x,z);if(d&&!tkFull(d.id)&&(!TKB||!_tkSp)){_tkSp={p:'E: Get in with '+d.m.name,f:()=>{if(TKB){tkDrop(TKB);TKB=null;}tkGetIn(1,d.b);TKV.on.id=d.id;Object.assign(TKR,{on:tkAt(d.b.x,d.b.z).s<60,t:0,go:false,far:0,k:'d',fin:null});if(d.b.post&&!TKV.job)TKV.job={dry:1,share:1};}};return;}}
  if(_tkSp)return;for(const s of TKSPOT){const dx=s.x-x,dz=s.z-z,d=dx*dx+dz*dz;if(d<s.r*s.r&&d<bd&&(s.y===undefined||Math.abs(s.y-(FT.y||0))<1.6)&&(!s.on||s.on())){bd=d;_tkSp=s;}}}
function tkSay(o){const b=o.b;if(b.cap)return'';if(o.hold>.25)return'Keep holding: back to the hut';const L=tkLanding(b),slow=Math.hypot(b.vx,b.vz)<2.2||L&&L.easy;if(L&&(o.age>7||L.k!=='putin'))return slow?'E: Get out'+(L.n?' at '+L.n:''):'Slow down to land';
  if(TKR.fin)return'';if(o.age<9)return keyText('W: Paddle')+'  ·  '+(TKS.flip?keyText('A: Left')+'  ·  '+keyText('D: Right'):keyText('A: Left blade')+'  ·  '+keyText('D: Right blade'));if(o.age<15)return'While you\'re holding '+keyLabel('w').toUpperCase()+', they steer';if(o.age<21&&o.seat===0)return'Shift: Lean  ·  Space: Steady yourself';if(o.age<26&&o.seat===0)return'Hold E: Back to the hut';if((o.seat===1||b.fr)&&o.sync>.85)return'In time';return'';}
{const p=sledPrompt,u=sledUse,h=updateHorses,t=toggleFoot;
  sledPrompt=function(pr,live){const o=TKV.on;if(o)return!live?'':o.k==='b'?tkSay(o):o.say?o.say(o):'';pr=p(pr,live);if(live&&_tkSp&&!(P.job&&P.job.at==='hand')){const s=typeof _tkSp.p==='function'?_tkSp.p():_tkSp.p;if(s)return(pr.startsWith('B:')?pr.split('  ·  ')[0]+'  ·  ':'')+s;}return pr;};
  sledUse=function(){const o=TKV.on;if(o){if(o.k==='b'){const L=!o.b.cap&&o.t>.8&&tkLanding(o.b);if(L&&(Math.hypot(o.b.vx,o.b.vz)<2.2||L.easy))tkOutAt(L);}else if(o.use)o.use(o);return true;}if(_tkSp&&!(P.job&&P.job.at==='hand')){const s=_tkSp;_tkSp=null;s.f(s);return true;}return u();};
  updateHorses=function(dt,live){h(dt,live);tkTick(dt,live);};
  toggleFoot=function(){const o=TKV.on;if(o){if(started&&!paused&&!boardOpen){if(o.k==='b'){const L=!o.b.cap&&tkLanding(o.b);if(L)tkOutAt(L);else toast('Not in the middle of a river');}}return;}t();};}
/* the river itself is heard from ttland.js; the quick bits want more of it, from where you're sitting */
let _tkN=null;function tkSound(live){if(!audio||!audio.ac||!TTA.n)return;if(!_tkN){_tkN=[];for(const k of['roar','hiss']){const g=audio.ac.createGain();g.gain.value=0;_tkN.push(g);}const ac=audio.ac,N=ac.sampleRate*3|0,B=ac.createBuffer(1,N,ac.sampleRate),d=B.getChannelData(0);let l=0;for(let i=0;i<N;i++){l=l*.8+(Math.random()*2-1)*.5;d[i]=l;}_tkN.forEach((g,i)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=B;s.loop=true;f.type=i?'bandpass':'lowpass';f.frequency.value=i?1700:520;f.Q.value=.5;s.connect(f);f.connect(g);g.connect(audio.sfxBus);s.start(0,i*1.3);});}
  const o=tkMine(),t=audio.ac.currentTime,x=bodyX(),z=bodyZ();let r=0,h=0;if(live&&!W.mute&&tkNear()){tkAt(x,z);const q=smooth(60,8,_tk.e-_tk.hw),A=tkAmp(_tk.s);let n=0;for(const R of TKRAP)n=Math.max(n,smooth(170,0,Math.max(R.s-_tk.s,_tk.s-R.s-R.l,0))*R.a);r=q*n*1.5;h=q*n*.95+(o?.035*clamp(Math.abs(o.b.uf||0)/3,0,1):0);const v=tkInCave(x,z);if(v>-1){r*=.15;h*=.2;}}
  _tkN[0].gain.setTargetAtTime(r,t,.25);_tkN[1].gain.setTargetAtTime(h,t,.25);}

/* ================= what there is to see ================= */
const tkMesh=(b,x,y,z,ry,far,mat)=>{const m=new THREE.Mesh(b.build(),mat||furnMat);m.position.set(x,y,z);m.rotation.y=ry||0;m.castShadow=GFX.q>=2;m.receiveShadow=true;return ttStat(m,x,z,far||500);};
const tkSay1=(k,a,b)=>{if(!told('tk'+k)){toast(a,b);return true;}return false;};
/* the places to get in and out. Worked out from the lie of the land, so they're the same for everybody */
{const P0=TTRIV[0],S=TTSITES.putin,old=TKROCK.filter(r=>r.old);let best=null,bs=-1;
  for(let a=0;a<6.283;a+=.03){const c=Math.cos(a),s=Math.sin(a),x=P0.x+c*34.4,z=P0.z+s*34.4,fx=P0.x+c*37.6,fz=P0.z+s*37.6;if(Math.abs(fx-S.x)>S.hw-1.5||Math.abs(fz-S.z)>S.hd-2)continue;let m=9;for(let k=20;k<=38;k+=2)for(const r of old)m=Math.min(m,Math.hypot(P0.x+c*k-r.x,P0.z+s*k-r.z)-r.r);if(m>bs){bs=m;best=[x,z,Math.atan2(c,s),fx,fz];}}
  const q=best;TKLAND.putin={k:'putin',n:'',x:q[0],z:q[1],yaw:q[2],fx:P0.x+(q[3]-P0.x)*1.035,fz:P0.z+(q[4]-P0.z)*1.035,fyaw:q[2]+3.14,fy:99,r:6};
  const b=tkSpot(TKBEACH.s,0),e=1,L=tkSpot(TKBEACH.s,e*(b.hw-1.5)),F=tkSpot(TKBEACH.s,e*(b.hw+2.4));TKLAND.beach={k:'beach',n:'the beach',x:L.x,z:L.z,yaw:Math.atan2(-b.tx,-b.tz),fx:F.x,fz:F.z,fyaw:Math.atan2(-b.tz*-1,-b.tx),fy:b.y+3,r:9,easy:true};
  const T=TTSITES.takeout;let z=T.z;for(;z<T.z+90;z+=.5){ttRaw(T.x,z);if(TTF.lake-4.5>1.1)break;}let f=z;for(;f>T.z-20;f-=.25)if(groundH(T.x,f)>TTLAKE.y-.12)break;TKLAND.takeout={k:'takeout',n:'the camp',x:T.x,z,yaw:0,fx:T.x,fz:f-.8,fyaw:0,fy:85,r:14,easy:true};}

/* ---- the beach: a rope from a tree that leans out, and a rock to jump off ---- */
const TKSW={L:6.9,a:0,g:null,mate:0,best:0},TKJR={};
{const B=TKBEACH,e=1,q=tkSpot(B.s+13,0),A=tkSpot(B.s+13,e*(q.hw-4.7)),b=tkSpot(B.s+13,e*(q.hw+1.0));Object.assign(TKSW,{x:A.x,z:A.z,y:q.y+9.3,sx:b.x,sz:b.z,sy:q.y+2.5,ox:-q.tz*e,oz:q.tx*e,wy:q.y,s:q.s});tkDeckAdd(b.x,b.z,Math.atan2(q.tx,q.tz)+Math.PI/2,1.5,1.35,TKSW.sy,true);
  for(let k=0;k<3;k++){const c=tkSpot(B.s+13-1.9-k*.85,e*(q.hw+1.5));tkDeckAdd(c.x,c.z,Math.atan2(q.tx,q.tz)+Math.PI/2,.95,.50,TKSW.sy-.62*(k+1));}
  const j=tkSpot(B.s-17,0),t=tkSpot(B.s-17,e*(j.hw+.7));Object.assign(TKJR,{x:t.x,z:t.z,y:j.y+4.7,ox:-j.tz*e,oz:j.tx*e,tx:j.tx,tz:j.tz,wy:j.y});tkDeckAdd(t.x,t.z,Math.atan2(j.tx,j.tz)+Math.PI/2,1.9,1.7,TKJR.y,true);
  for(let k=0;k<6;k++){const c=tkSpot(B.s-17+2.1+k*.80,e*(j.hw+1.3));tkDeckAdd(c.x,c.z,Math.atan2(j.tx,j.tz)+Math.PI/2,1.0,.48,TKJR.y-.66*(k+1));}
  TKROCK.push();for(const[s,d,r]of[[B.s+13,q.hw+.9,1.5],[B.s-17,j.hw+.6,2.0]]){const p=tkSpot(s,e*d);tkRock(p.x,p.z,r,1,{old:1});}}
/* a boulder the river has had a go at: flat on top for standing, round at the shoulders, bulging and hollowed lower down, in bands. w, l: half its size at the top */
function tkBoulder(b,w,l,y0,y1,sd,col){const H=y1-y0,N=34,T=[0,.25,.48,.70,.88,1,1.18,1.40,1.65,1.95,2.3,2.8,3.4,4.2,5.2,6.4,7.8].filter(t=>t<1.5||t-1<H/.62),M=T.length,C=new THREE.Color(col),q=new THREE.Color(),X=sd*7.3,
  at=(i,t)=>{const a=i/N*6.28319,c=Math.cos(a),s=Math.sin(a),R=1/Math.pow(Math.pow(Math.abs(c),3.6)+Math.pow(Math.abs(s),3.6),1/3.6);let k,y;if(t<=1){k=t*.93;y=y1-.05*t*t;}else{const d=(t-1)*.62,e=Math.min(1,d/.40);k=.93+.11*Math.sqrt(e*(2-e));y=y1-.05-d;}
    const n=t<1?0:Math.min(1,(t-1)*1.6),dn=(y1-y)/H,f=vnoise(c*1.5+X,s*1.5+y*.8+X)-.5,g=vnoise(c*3.7+X*2,s*3.7+y*2.2)-.5;k*=1+n*(f*.26+g*.10+.13*dn-.05*Math.exp(-Math.pow((y-y0-H*.35)/(H*.12),2)));return[c*R*w*k,Math.max(y0,y)+(t<=1?.05*g*t*t:0),s*R*l*k];},
  k0=b.k;for(let j=0;j<M;j++)for(let i=0;i<=N;i++){const t=T[j],p=at(i,t),A=at(i+.35,Math.max(.02,t)),B=at(i-.35,Math.max(.02,t)),D=at(i,t+.12),E=at(i,Math.max(0,t-.12)),u=[A[0]-B[0],A[1]-B[1],A[2]-B[2]],v=[D[0]-E[0],D[1]-E[1],D[2]-E[2]];let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];if(j===0){nx=nz=0;ny=1;}const L=Math.hypot(nx,ny,nz)||1,s=(t<.5?ny<0:nx*p[0]+nz*p[2]+ny*.4<0)?-1:1;
    /* bands of it, paler where feet have been, dark where it's wet */
    const h=p[1]+.25*vnoise(p[0]*.7+X,p[2]*.7),z=.80+.26*vnoise(h*3.1+X,2)+.14*(vnoise(p[0]*4+X,p[2]*4+p[1]*5)-.5);q.copy(C).multiplyScalar(z*(t<.9?1.10:1)*lerp(.72,1,smooth(y0+.8,y0+1.9,p[1])));b.v(p[0],p[1],p[2],nx/L*s,ny/L*s,nz/L*s,q);
    if(j&&i){const c=k0+j*(N+1)+i,e=c-N-1;b.i.push(e-1,e,c,e-1,c,c-1);}}}
ttLater(function*(){const B=TKBEACH,q=tkSpot(B.s+13,0),b=new GB(),W=(s,d,y)=>{const p=tkSpot(s,d);return[p.x-q.x,y,p.z-q.z];},C=0x9a6a4a,rk=(s,d,y0,y1,w,l,sd)=>{const p=tkSpot(s,d);b.at(p.x-q.x,0,p.z-q.z,Math.atan2(p.tx,p.tz)+Math.PI/2);tkBoulder(b,w,l,y0,y1+.17,sd,C);b.m=null;};
  rk(B.s+13,q.hw+1.3,-1.6,2.30,1.75,1.8,3);for(let k=0;k<3;k++)rk(B.s+13-1.9-k*.85,q.hw+1.7,-1.2,2.32-.62*(k+1),1.05,.75,7+k);yield;
  const j=tkSpot(B.s-17,0),dy=j.y-q.y;rk(B.s-17,j.hw+1.1,-2.2+dy,4.45+dy,2.2,2.15,21);rk(B.s-19.6,j.hw+2.2,-1.5+dy,2.6+dy,1.9,1.6,25);for(let k=0;k<6;k++)rk(B.s-17+2.1+k*.80,j.hw+1.6,-1.4+dy,4.52-.66*(k+1)+dy,1.15,.72,31+k);
  const sm=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1}),{photo:'cliff',key:'tkrock',color:'{float y=vWP.y+.5*vn(vWP.xz*.5),b=vn(vec2(y*2.4,3.)),e=vn(vec2(y*7.5,9.)),d=vn(vWP.xz*3.+vWP.y*2.),f=vn(vec2(vWP.x*11.+vWP.z*8.,vWP.y*12.));vec3 c=mix(diffuseColor.rgb*vec3(.74,.46,.36),diffuseColor.rgb*vec3(1.10,1.02,.90),smoothstep(.28,.60,b));diffuseColor.rgb=c*(.78+.30*e)*(.80+.22*d+.16*f);}'});const m=new THREE.Mesh(b.build(),sm);m.position.set(q.x,q.y,q.z);m.castShadow=m.receiveShadow=true;ttStat(m,q.x,q.z,900);yield;
  /* the tree: a great grey thing that's been about to fall in for two hundred years */
  const p=new Plant(),r=mulberry(88),K=0x7e705c,T=[[q.hw+7.6,-1.2,.85],[q.hw+5.6,2.2,.72],[q.hw+2.6,5.6,.60],[q.hw-1.4,8.3,.46],[q.hw-5.4,9.7,.30],[q.hw-9.4,11.4,.13]];const at=(i,o)=>W(B.s+17.5-i*.9,T[i][0],T[i][1]);for(let i=1;i<T.length;i++)p.wood(at(i-1),at(i),T[i-1][2],T[i][2],K,11);
  for(let k=0;k<6;k++){const a=k*1.05,o=at(0);p.wood([o[0]+Math.cos(a)*.3,1.2,o[2]+Math.sin(a)*.3],[o[0]+Math.cos(a)*2.3,-1,o[2]+Math.sin(a)*2.3],.34,.12,K,6);}yield;
  for(const[i,dx,dy_,dz]of[[2,2.4,4.4,1.2],[3,-1.8,4.2,-2.6],[3,1.4,3.8,2.8],[4,-2.2,2.6,2.0],[4,.6,3.4,-2.6],[5,-1.4,1.4,.4]]){const o=at(i),e=[o[0]+dx,o[1]+dy_,o[2]+dz];p.wood(o,e,.19,.07,K,5);for(let k=0;k<3;k++)p.clump(e[0]+(r()-.5)*3,e[1]+r()*1.1,e[2]+(r()-.5)*3,2.2+r()*.7,1.15+r()*.35,2.2+r()*.7,k%2?0x3f6428:0x52762f,0,r,8,16);}
  for(let k=0;k<7;k++){const o=at(3+k%3);_ttVine(p,r,o[0]+(r()-.5)*4,o[1]+2,o[2]+(r()-.5)*4,3+r()*3.5);}const t=new THREE.Mesh(p.build(),floraMat);t.position.set(q.x,q.y,q.z);t.castShadow=GFX.q>=2;ttStat(t,q.x,q.z,1300);yield;
  /* its rope, knotted, hung from a branch on the straight, and swung in tkSwing */
  const R=new GB();R.tube([0,0,0],[0,-TKSW.L-.5,0],.026,.026,7,0xc8ae7c);for(const y of[-TKSW.L+.65,-TKSW.L+.15,-TKSW.L-.35])R.tube([0,y-.05,0],[0,y+.05,0],.052,.052,8,0xb89a66,true);R.tube([-.05,.05,0],[.05,.05,0],.09,.09,8,0xb89a66);const g=TKSW.g=new THREE.Mesh(R.build(),furnMat);g.castShadow=true;g.position.set(TKSW.x,TKSW.y,TKSW.z);g.rotation.order='YXZ';g.rotation.y=Math.atan2(TKSW.ox,TKSW.oz);g.userData.free=true;scene.add(g);TTSTAT.push({m:g,x:q.x,z:q.z,far:500});
  tkAdd({x:TKSW.sx,z:TKSW.sz,y:TKSW.sy,r:1.7,p:'E: Grab the rope',on:()=>!TKSW.mate,f:tkSwing});tkAdd({x:TKJR.x,z:TKJR.z,y:TKJR.y,r:1.9,p:'E: Jump in',f:tkJump});
  /* a ring of stones for a fire, and a log to sit on */
  const h=new GB(),f=tkSpot(B.s-2,q.hw+8),y=groundH(f.x,f.z);for(let k=0;k<9;k++){const a=k*.698,I=new THREE.IcosahedronGeometry(.17+.05*(k%3),1);I.scale(1.2,.7,1);h.geo(I,(c,x,Y,z)=>c.set(0x8a6a54).multiplyScalar(.7+.4*vnoise(x*4,z*4+k)),new THREE.Matrix4().setPosition(Math.cos(a)*.62,.05,Math.sin(a)*.62));}for(let k=0;k<4;k++)h.tube([Math.cos(k*1.6)*.4,.03,Math.sin(k*1.6)*.4],[Math.cos(k*1.6+3)*.2,.16,Math.sin(k*1.6+3)*.2],.05,.04,6,0x2a221c,true);h.tube([-1.1,.22,1.7],[1.2,.20,1.9],.21,.19,9,0x8a7458,true);tkMesh(h,f.x,y,f.z,Math.atan2(q.tx,q.tz)+Math.PI/2,260);});
/* on the rope: out, back a bit, and out again until you let go */
function tkSwing(){if(P.job&&P.job.at==='hand')return;const a0=.80;TKV.on={k:'w',t:0,a:a0,w:0,sy:FT.yaw,held:!!keys[' '],say:o=>o.fly?'':o.t<.7?'':'E or Space: Let go',use:o=>{if(o.t>.5)tkLet(o);},tick:tkSwTick,out:o=>o.fly?null:'w'+c1(o.a*40+45)};FT.yaw=Math.atan2(TKSW.ox,TKSW.oz);FT.pitch=0;for(const q in keys)keys[q]=false;sfx('fleece',.5);}
function tkLet(o){if(o.fly)return;if(MYSELF&&MYSELF.walk.tkFs)for(const m of MYSELF.walk.tkFs)m.visible=false;const S=TKSW,v=o.w*S.L;o.fly=true;o.x0=FT.x;o.z0=FT.z;o.vx=S.ox*v*Math.cos(o.a);o.vz=S.oz*v*Math.cos(o.a);o.vy=v*Math.sin(o.a)+1.1;o.free=S.a;TKSW.fw=o.w;}
function tkSwTick(o,dt,live){const S=TKSW;o.t+=dt;if(!P.foot||P.inside||CINE.sit){TKV.on=null;tkWet(0);return;}
  if(!o.fly){const n=4;for(let i=0;i<n;i++){o.w-=9.8/S.L*Math.sin(o.a)*dt/n;o.a+=o.w*dt/n;}o.w*=1-.05*dt;S.a=o.a;const L=S.L+1.35;FT.x=S.x+S.ox*L*Math.sin(o.a);FT.z=S.z+S.oz*L*Math.sin(o.a);FT.y=S.y-L*Math.cos(o.a);if(keys[' ']&&!o.held&&o.t>.4&&live)tkLet(o);if(!keys[' '])o.held=false;if(o.t>6.5)tkLet(o);
    rig.position.set(FT.x+S.ox*.36,FT.y+1.62,FT.z+S.oz*.36);rig.rotation.y=FT.yaw;leanG.rotation.x=-o.a*.35*VIEWK.k;head.rotation.set(FT.pitch,0,0);if(MYSELF){const w=MYSELF.walk;w.g.position.set(FT.x+S.ox*.55,FT.y-.02,FT.z+S.oz*.55);w.g.rotation.y=Math.atan2(S.ox,S.oz);_tkX.set(0,1,0);for(const i of[0,1]){const e=1.44+(i?.15:0);_tkP.set(0,e,-.55);tkHold(w,i,_tkP,_tkX);}}}
  else tkFly(o,dt,live);}
function tkJump(){const S=TKJR,v=3.3;TKV.on={k:'j',t:0,fly:true,tick:tkFlyTick,x0:FT.x,z0:FT.z,vx:-S.ox*v,vz:-S.oz*v,vy:3.4,wy:S.wy,rock:true};FT.yaw=Math.atan2(S.ox,S.oz);sfx('step-wood',.4);}
function tkFlyTick(o,dt,live){o.t+=dt;if(!P.foot||P.inside||CINE.sit){TKV.on=null;tkWet(0);return;}tkFly(o,dt,live);}
/* in the air, then in the water, then back to the beach under your own steam */
function tkFly(o,dt,live){const y0=TKSW.wy;leanG.rotation.x*=Math.exp(-dt*6);
  if(!o.wet){o.vy-=9.8*dt;FT.x+=o.vx*dt;FT.z+=o.vz*dt;FT.y+=o.vy*dt;tkAt(FT.x,FT.z);/* not into the far bank */if(_tk.e>_tk.hw-1.2){o.vx*=Math.exp(-dt*9);o.vz*=Math.exp(-dt*9);}o.wy=_tk.y;if(FT.y<o.wy-.35){o.wet=.001;sfx('splash',.9);tkDrops(FT.x,o.wy+.1,FT.z,44,2.2);tkRing(FT.x,o.wy,FT.z,3,2.4);puff(FT.x,o.wy+.3,FT.z,1.1,2.4,.8,1.2,1.2);P.warm=Math.max(20,P.warm-8);
      if(o.k==='w'){const d=Math.abs((FT.x-TKSW.sx)*TKSW.ox+(FT.z-TKSW.sz)*TKSW.oz),b=d>(TKS.far||0)+.05;if(b){TKS.far=Math.round(d*10)/10;tkKeep();}o.msg=[d.toFixed(1)+' metres',b&&TKS.far>0?'Your furthest yet':d>8.5?'The heron gives it an eight':d>6?'The heron gives it a six':d>4?'The heron looks away':'That was more of a fall'];}else o.msg=[pick(['Kersplosh','Lovely form','Ow','In you go']),pick(['Nobody was marking, but if they had been','You remembered to hold your nose. Nearly','It\'s deeper than it looks. It\'s always deeper than it looks'])];tkStoneGet(11);}}
  else{o.wet+=dt;const w=o.wet,T=TKLAND.beach,dn=smooth(0,.45,w)*(1-smooth(.75,1.5,w));let dx=T.fx-FT.x,dz=T.fz-FT.z;const d=Math.hypot(dx,dz)||1;if(o.msg&&w>1.45){toast(...o.msg);o.msg=null;}if(w>1.3){const v=2.7*smooth(1.2,2.0,w)*dt;FT.x+=dx/d*Math.min(v,d);FT.z+=dz/d*Math.min(v,d);if(d>2)FT.yaw=turn_(FT.yaw,Math.atan2(-dx,-dz),Math.min(1,dt*1.6));}
    const g=groundH(FT.x,FT.z);FT.y=Math.max(o.wy-1.30-1.35*dn,g);if(w>1.3&&Math.random()<dt*3){tkRing(FT.x,o.wy,FT.z,.9,1.3);sfx('bath-splash',.12,.5);}
    if(d<.35||w>14){FT.y=surfaceH(FT.x,FT.z,g+.5);TKV.on=null;tkWet(0);leanG.rotation.set(0,0,0);return;}}
  const ey=FT.y+1.55+(o.wet>1.4?.05*Math.sin(o.wet*3.6):0);rig.position.set(FT.x,ey,FT.z);rig.rotation.y=FT.yaw;leanG.rotation.z=0;head.rotation.set(FT.pitch,0,0);tkWet(o.wet&&ey<o.wy+.03?1:0);if(MYSELF){MYSELF.walk.g.position.set(FT.x+Math.sin(FT.yaw)*.17,FT.y,FT.z+Math.cos(FT.yaw)*.17);MYSELF.walk.g.visible=!o.wet;}}
TKT.push((dt,live,x,z)=>{const S=TKSW,g=S.g;if(!g)return;if(Math.abs(x-S.x)>420||Math.abs(z-S.z)>420)return;S.mate=0;const o=TKV.on;if(!(o&&o.k==='w'&&!o.fly)){for(const m of COOP.mates.values())if(m.s.tk&&m.s.tk.k==='w'){S.mate=1;S.a+=(m.s.tk.a-S.a)*Math.min(1,dt*9);S.fw=0;}if(!S.mate){S.fw=(S.fw||0)-9.8/S.L*Math.sin(S.a-.02*Math.sin(FX.time.value*.7))*dt;S.fw*=Math.exp(-dt*.55);S.a+=S.fw*dt;}}
  g.rotation.x=-S.a;});

/* ---- the cave: a crack in the canyon wall you'd miss if you were hurrying ---- */
const tkNat=(x,z)=>{TKCAVE.off=true;const h=ttRaw(x,z);TKCAVE.off=false;return h;};
const TKCV={o0:14,pts:null,seen:false};
ttLater(function*(){const C=TKCAVE,W=C.W,Y=C.y,AC=[[0,-7],[4,-7],[15,-3],[25,0],[34,3],[60,3]],ac=o=>{let i=1;while(i<AC.length-1&&AC[i][0]<o)i++;const a=AC[i-1],b=AC[i];return lerp(a[1],b[1],clamp((o-a[0])/(b[0]-a[0]),0,1));};
  let o0=C.p.hw+3;for(;o0<30;o0+=.5){let ok=true;for(const e of[-2,0,2]){const[x,z]=W(o0,ac(o0)+e);if(tkNat(x,z)<Y+5.4)ok=false;}if(ok)break;}TKCV.o0=o0;yield;
  const hw=o=>{const c=Math.abs(o-45)<10.5?Math.sqrt(110.25-(o-45)**2):0;return o>54?Math.max(.25,c):Math.max(4.35-.5*smooth(o0,o0+6,o),c);},ce=o=>(o>45?Math.max(.06,Math.sqrt(Math.max(0,1-((o-45)/10.5)**2))):1)*lerp(4.3,3.3,smooth(o0,o0+7,o))+5.2*Math.pow(Math.max(0,1-((o-45)/10.6)**2),.55)*smooth(33,37,o);
  /* inside: one skin of rock, floor and all. aG: daylight from the mouth, light from what lives there */
  const p=[],c=[],G=[],ix=[],N=26,O=[];for(let o=o0-.3;o<55.4;o+=o<33?1.1:.8)O.push(o);O.push(55.45);const cx=C.L[2][0],cz=C.L[2][1],glow=[];
  O.forEach((o,j)=>{for(let i=0;i<=N;i++){const a=i/N*6.28319,H=hw(o),T=ce(o),co=Math.cos(a),si=Math.sin(a),n=1+.16*gnoise(o*.33+co*1.7,si*1.9+3)+.07*gnoise(o*.9,a*2.2),l=co*H*(si>0?Math.pow(Math.abs(co),.0)*n:n),y=si>=0?Math.pow(si,.85)*T*n:-Math.pow(-si,.85)*lerp(1.5,T,smooth(35,38,o))*n;const sh=j===O.length-1?0:1,[x,z]=W(o,ac(o)+l*sh);p.push(x-cx,y*sh,z-cz);const k=.7+.5*vnoise(o*1.3+co*3,y*1.7);c.push(.30*k,.19*k,.13*k);const dy=Math.exp(-(o-o0)/6.5);G.push(dy,smooth(32,40,o)*(Math.abs(y)>1?.55+.45*smooth(3,8,Math.abs(y)):.35));if(i&&j){const q=j*(N+1)+i;ix.push(q-N-2,q-1,q-N-1,q-N-1,q-1,q);}}});yield;
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('aG',new THREE.Float32BufferAttribute(G,2));g.setIndex(ix);g.computeVertexNormals();
    const M=worldFX(new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),{key:'tkcave',beam:false,vert:'attribute vec2 aG;varying vec2 vG;varying vec3 vNn;',vertMain:'vG=aG;vNn=normal;',frag:'varying vec2 vG;varying vec3 vNn;',color:'{float a=vn(vWP.xz*1.7+vWP.y*2.3),b=vn(vWP.xz*6.+vWP.yy*5.);vec3 r=diffuseColor.rgb*(.55+.6*a+.3*b);float w=.75+.25*sin(uTime*.5+vWP.x*.3);diffuseColor.rgb=r*(vG.x*1.5*(1.-uNight*.93)+.045)+r*vec3(.35,1.5,1.45)*vG.y*(.55+.10*w)+vec3(.0,.05,.055)*vG.y*a;}'});
    const m=new THREE.Mesh(g,M);m.position.set(cx,Y,cz);ttStat(m,C.x,C.z,420);}yield;
  /* the hill put back over it, and the wall round its mouth, in the ground's own paint */
  {const pos=[],col=[],idx=[],K=new THREE.Color(),S=1.7,no=Math.ceil((74-o0)/S),A0=-25,na=Math.ceil(56/S),H=[];for(let j=0;j<=no;j++){yield;for(let i=0;i<=na;i++){const o=o0+j*S,a=A0+i*S,[x,z]=W(o,a),e=Math.abs(a-ac(o))-hw(o);let h=tkNat(x,z)+.18;const roof=Y+ce(o)+1.0;if(e<1.6&&h<roof)h=roof;TKCAVE.off=true;ttColour(x,z,h,0,K);TKCAVE.off=false;if(j===0)H.push(h);const ed=j===no||i===0||i===na;pos.push(x-cx,(ed?h-2.5:h)-Y,z-cz);col.push(K.r,K.g,K.b);if(i&&j){const q=j*(na+1)+i;idx.push(q-na-2,q-na-1,q-1,q-na-1,q,q-1);}}}
    const k0=pos.length/3,V=7;for(let i=0;i<=na;i++){const a=A0+i*S,l=a-ac(o0),h=hw(o0),b=Math.abs(l)<h?ce(o0)*Math.pow(1-(l/h)**2,.42):-2;for(let v=0;v<=V;v++){const y=lerp(Math.min(b,H[i]-Y-.1),H[i]-Y,v/V),o=o0-(v<V?.25+.7*gnoise(a*.45,y*.5)+(v===0?0:.25):0),[x,z]=W(o,a);TKCAVE.off=true;ttColour(x,z,y+Y,1,K);TKCAVE.off=false;pos.push(x-cx,y,z-cz);col.push(K.r*.95,K.g*.95,K.b*.95);if(i&&v){const q=k0+i*(V+1)+v;idx.push(q-V-2,q-V-1,q-1,q-V-1,q,q-1);}}}
    const g=ttGeo(pos,col,idx),n=g.attributes.normal;const m=new THREE.Mesh(g,terrainMat);m.position.set(cx,Y,cz);m.receiveShadow=true;ttStat(m,C.x,C.z,2600);
    /* boulders at its feet, and one long one across the top */const b=new GB(),r=mulberry(5),h0=hw(o0);for(const[l,y,q]of[[-1.12,-.1,1.35],[-1.5,.5,1.7],[-1.22,1.7,.9],[1.15,-.2,1.5],[1.55,.6,1.9],[1.30,1.9,1.0],[-.98,3.1,.75],[1.02,3.3,.8]]){const[x,z]=W(o0-.35-r()*.5,ac(o0)+l*h0),I=new THREE.IcosahedronGeometry(q,2);I.scale(1.15,.8,1.05);b.geo(I,(c,X,Y_,Z)=>c.set(0x9a5434).multiplyScalar(.62+.5*vnoise(X*1.3+l,Z+Y_)),new THREE.Matrix4().makeRotationY(r()*6).setPosition(x-cx,y,z-cz));}{const[x,z]=W(o0-.4,ac(o0));b.at(x-cx,ce(o0)-.15,z-cz,Math.atan2(C.p.tx,C.p.tz)+Math.PI/2);ttSlab(b,-h0-1.2,h0+1.4,0,1.5,-1.1,.8,0x9a5434,12,9,3,4);b.m=null;}const e=new THREE.Mesh(b.build(),TTROCKM);e.position.set(cx,Y,cz);e.castShadow=true;ttStat(e,C.x,C.z,900);}yield;
  /* its water: the river's, standing still */
  {const pos=[],aS=[],aT=[],idx=[];let j=0;for(let o=C.p.hw-.6;o<55.4;o+=1.4,j++){const h=o<o0?5.6:hw(o)+.5;for(let k=0;k<=4;k++){const u=k/2-1,[x,z]=W(o,ac(o)+u*h);pos.push(x-cx,(o<o0-2?-.012:.012),z-cz);aS.push(o,u*(o<o0?.9:.55),.0,.12);aT.push(1,0,h,-smooth(o0-1.5,o0+5,o));if(k&&j){const q=j*5+k;idx.push(q-6,q-1,q-5,q-5,q-1,q);}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(aS,4));g.setAttribute('aT',new THREE.Float32BufferAttribute(aT,4));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(pos.length).map((_,q)=>q%3===1?1:0),3));g.setIndex(idx);const m=new THREE.Mesh(g,TKWM);m.position.set(cx,Y,cz);m.renderOrder=2;ttStat(m,C.x,C.z,700);}yield;
  /* the glow worms: a sky of them, each on its thread, and every one again in the water */
  {const r=mulberry(2024),pos=[],aP=[],lp=[],lc=[];for(let k=0;k<620;k++){const cl=Math.floor(r()*17),ca=cl*2.4,cr=9*Math.sqrt((cl+.5)/17),q=k%3?r()*2.6:r()*9.4,b=r()*6.283,l=k%3?Math.cos(ca)*cr+Math.cos(b)*q:Math.cos(b)*q,oo=45+(k%3?Math.sin(ca)*cr+Math.sin(b)*q:Math.sin(b)*q);let o=oo,L=l;if(k>560){o=o0+12+r()*14;L=(r()-.5)*5;}const h=hw(o);if(Math.abs(L)>h*.93||o>54.6)continue;const y=Math.pow(Math.max(0,1-(L/h)**2),.44)*ce(o)*.93-.12,[x,z]=W(o,ac(o)+L);if(y<1.3)continue;const br=.35+r()*.75;
      for(const s of[1,-1]){pos.push(x-cx,s*y,z-cz);aP.push(br*(s>0?1:1.15),r()*6.28);}if(k%3===0){const t=.25+r()*.8;lp.push(x-cx,y,z-cz,x-cx,y-t,z-cz);lc.push(.30,.62,.60,.02,.08,.08);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(aP,2));const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:FX.time,h:{value:1}},vertexShader:'attribute vec2 aP;uniform float t;varying float a;void main(){vec4 q=modelViewMatrix*vec4(position,1.);a=aP.x*(.72+.28*sin(t*(.6+aP.x)+aP.y));gl_PointSize=clamp(95.*aP.x/-q.z,2.,26.);gl_Position=projectionMatrix*q;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(0.,1.-d),2.6);float c=smoothstep(.32,.0,d);gl_FragColor=vec4(vec3(.10,.85,.80)*k*a+vec3(.75,1.,.95)*c*a*.8,1.);}'}));m.position.set(cx,Y,cz);m.frustumCulled=false;ttStat(m,C.x,C.z,95);
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(lc,3));const ln=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.55}));ln.position.set(cx,Y,cz);ttStat(ln,C.x,C.z,70);}yield;
  /* and crystals round the edge, for whoever comes in the daytime and says it's only maggots */
  {const b=new GB(),r=mulberry(77),q=new THREE.Color();for(const[a,n]of[[.25,7],[1.3,5],[2.5,8],[3.7,6],[5.35,7]])for(let k=0;k<n;k++){const e=a+(r()-.5)*.42,R=9.1+r()*.9,[x,z]=W(45+Math.sin(e)*R,3+Math.cos(e)*R),h=.5+r()*1.7*(k?1:1.4),w=.09+r()*.11,tx=(r()-.5)*.7-Math.cos(e)*.0,tz=(r()-.5)*.7,hu=r();const A=[x-cx,-.4,z-cz],B=[x-cx+tx*h,h*.86,z-cz+tz*h],T=[x-cx+tx*h*1.16,h*1.05,z-cz+tz*h*1.16];q.setRGB(lerp(.42,.20,hu),lerp(.26,.62,hu),.85).multiplyScalar(.75);b.tube(A,B,w,w*.92,6,q);b.tube(B,T,w*.92,.004,6,q.clone().multiplyScalar(1.5));}
    const m=new THREE.Mesh(b.build(),worldFX(new THREE.MeshBasicMaterial({vertexColors:true}),{key:'tkcryst',beam:false,vert:'varying vec3 vNn;',vertMain:'vNn=normal;',frag:'varying vec3 vNn;',color:'{vec3 V=normalize(cameraPosition-vWP);float f=abs(dot(normalize(vNn),V));diffuseColor.rgb*=.22+.75*pow(f,2.)+.45*pow(1.-f,3.)+.10*sin(uTime*.7+vWP.x*2.);}'}));m.position.set(cx,Y,cz);ttStat(m,C.x,C.z,120);}
  addRoof(...W(45,3),12,12,0);});
TKT.push((dt,live,x,z)=>{if(SFX['cave-drips']&&audio&&audio.L){const v=live&&!W.mute&&tkInCave(x,z)>-2?.5:0;if(v&&!TKCV.snd)TKCV.snd=ambLoop('cave-drips');if(TKCV.snd)TKCV.snd.g.gain.setTargetAtTime(v,audio.ac.currentTime,.6);}if(!tkMine())return;const c=tkInCave(x,z);if(c>0&&TKCAVE.at>3.55&&!TKCV.seen){TKCV.seen=true;if(!tkSay1('cave','Glow worms','Thousands of them. Neither of you says anything for a bit'))toast('Glow worms','Still here. Still glowing');}else if(c<-20)TKCV.seen=false;});

/* ---- the wall with the pictures on it. TKGLYPH, left to right, is what whoever builds the pyramid can ask for ---- */
const TKGLYPH=['sun','heron','wave','hand'];
ttLater(function*(){const q=tkSpot(TKWALL.s,0),e=1,p=tkSpot(TKWALL.s,e*(q.hw+.5)),b=new GB(),ry=Math.atan2(q.tz*e*.85-q.tx*.5,-q.tx*e*.85-q.tz*.5);{const g=new THREE.BoxGeometry(20,13,9,20,12,6),P_=g.attributes.position;for(let i=0;i<P_.count;i++){const x=P_.getX(i),y=P_.getY(i)+3.4,z=P_.getZ(i)-4.5,ed=smooth(7.2,10,Math.abs(x)),tp=smooth(7.6,9.9,y),n=gnoise(x/2.6+5,y/2.2),m=gnoise(x/1.1,y/.9+z);const f=z>-.1;P_.setXYZ(i,x+(f?0:.5*n),y+tp*1.4*gnoise(x/3,2.5)+(f?0:.4*m),z-(ed*ed*3.4+tp*tp*2.6)+(f?.10*n+.05*m:0));}g.computeVertexNormals();b.geo(g,(c,x,y,z)=>c.set(0xc07a4c).multiplyScalar(.80+.18*vnoise(x*.6,y*2.2+z)));}yield;const m=new THREE.Mesh(b.build(),TTROCKM);m.position.set(p.x,q.y,p.z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;ttStat(m,p.x,p.z,900);yield;
  const t=canTex(1024,512,(g,w,h)=>{g.clearRect(0,0,w,h);const cut=f=>{for(const[dx,dy,c,l]of[[2.5,3,'rgba(255,214,160,.55)',9],[0,0,'rgba(52,20,10,.86)',8]]){g.save();g.translate(dx,dy);g.strokeStyle=g.fillStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';f();g.restore();}},L=(...a)=>{g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke();},O=(x,y,r,f)=>{g.beginPath();g.arc(x,y,r,0,7);f?g.fill():g.stroke();};
    /* the river, a boat with two in it, and then people hopping from stone to stone up to a hill made of steps */
    cut(()=>{for(const y of[452,476]){g.beginPath();for(let x=30;x<996;x+=6)x===30?g.moveTo(x,y+Math.sin(x*.05)*7):g.lineTo(x,y+Math.sin(x*.05)*7);g.stroke();}
      L(60,412,86,434,190,434,216,412);for(const x of[112,162]){O(x,376,11);L(x,388,x,428);L(x-30,424,x+26,384);}
      for(const[x,y,u]of[[290,420,0],[362,396,1],[434,372,0],[506,348,1]]){L(x-26,y+10,x+26,y+10);L(x-26,y+10,x-22,y+20,x+22,y+20,x+26,y+10);if(u){const Y=y-34;O(x,Y-38,9);L(x,Y-28,x,Y);L(x,Y,x-14,Y+16);L(x,Y,x+17,Y+8);L(x-19,Y-34,x,Y-18,x+19,Y-34);}}
      for(let k=0;k<6;k++){const W=214-k*34,y=430-k*44;L(790-W,y,790-W,y-44,790+W,y-44,790+W,y);}L(764,430,764,384,816,384,816,430);O(790,104,30);for(let k=0;k<12;k++){const a=k*.5236;L(790+Math.cos(a)*42,104+Math.sin(a)*42,790+Math.cos(a)*(k%2?56:66),104+Math.sin(a)*(k%2?56:66));}});
    /* the four signs, each in its frame */
    TKGLYPH.forEach((k,i)=>{const x=96+i*132,y=150;cut(()=>{L(x-50,y-56,x+50,y-56,x+50,y+56,x-50,y+56,x-50,y-56);if(k==='sun'){O(x,y,18);for(let j=0;j<8;j++){const a=j*.785;L(x+Math.cos(a)*27,y+Math.sin(a)*27,x+Math.cos(a)*38,y+Math.sin(a)*38);}}
      else if(k==='heron'){L(x-10,y+44,x-10,y+14);L(x+4,y+44,x+4,y+14);g.beginPath();g.ellipse(x,y+4,24,12,-.3,0,7);g.stroke();L(x+18,y-4,x+8,y-22,x+20,y-38,x+40,y-30);}
      else if(k==='wave'){for(const o of[-22,2,26]){g.beginPath();for(let j=0;j<=20;j++){const X=x-38+j*3.8,Y=y+o+Math.sin(j*.63)*9;j?g.lineTo(X,Y):g.moveTo(X,Y);}g.stroke();}}
      else{L(x-16,y+42,x-18,y+4,x-34,y-12);for(let j=0;j<4;j++)L(x-12+j*11,y+4,x-15+j*13,y-36+Math.abs(j-1.4)*5);L(x+22,y+42,x+24,y+4);L(x-12,y+42,x+20,y+42);}});});});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(13.6,6.8,1,1),new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-200}));f.position.set(p.x,q.y+4.5,p.z);f.rotation.y=ry;f.translateZ(.30);f.renderOrder=1;ttStat(f,p.x,p.z,420);for(let u=-9;u<=9;u+=1.8)tkRock(p.x+u*Math.cos(ry)-1.35*Math.sin(ry),p.z-u*Math.sin(ry)-1.35*Math.cos(ry),1.4,1,{old:1});TKWALL.x=p.x;TKWALL.z=p.z;});
TKT.push((dt,live,x,z)=>{const w=TKWALL;if(w.x===undefined||!P.foot)return;const d=Math.hypot(x-w.x,z-w.z);if(d<19&&!w.said){w.said=true;toast('Old carvings','Sun, heron, wave, hand. And a hill made of steps, with somebody jumping up to it');}else if(d>200)w.said=false;});

/* ---- stones: fourteen of them, painted by nobody anybody can name. Pass close by, on foot or afloat, and it's yours ---- */
const TKSTONE=[['The Loud One','Hums, if you hold it to your ear. So does everything, down here'],['Plank Six Hundred and Forty-One','Fell off the bridge, or was never on it'],['Upside-down Tuesday','It looks the same the other way up. That\'s the point'],['Small Sunset','Red, gold, red. Warm on one side'],['The Left Hand','Fits a left hand. Yours, as it happens'],['Night Sky, Slightly Chipped','It glows a bit. Don\'t ask it why'],['The Doorstep','You\'d know it anywhere. You\'ve just been over it'],['Grandfather\'s Missing Tooth','He\'s been looking everywhere'],['Somebody\'s Best Skimmer','Flat as a plate. Nobody had the heart'],['The Last Word','From the middle of the Argument'],['Clean Sock','Washing Day gives one back at last'],['The One at the Bottom','You found it with your foot'],['Otter\'s Lunch Table','There are marks where the lunches were'],['Memequa','The same blue as the lake at six in the evening']];
const TKSC=[[0xc8452c,0xf0e6d0],[0x7a5a3a,0xe2a22e],[0x1f7f7c,0xf0e6d0],[0xd9632c,0xf0c04a],[0x9a4a6a,0xf0e6d0],[0x24305e,0x9adcd8],[0x5a6a4a,0xe2a22e],[0xe9dcc0,0x8f4327],[0x6e7f8a,0x24305e],[0xb8322a,0x1d2022],[0xe8c8d4,0x1f8f8a],[0x2c3f8f,0xe9dcc0],[0x8a6a44,0xc8452c],[0x2a62a8,0xbfe4ee]];
const TKSTN={m:[],at:[],gl:null};
/* where they are: s along, d across as a share of the half width; or a spot worked out by hand */
{const mk=(s,d,r)=>{const q=tkSpot(s,0),p=tkSpot(s,d*q.hw);tkRock(p.x,p.z,r||.55,.30,{flat:1});return[p.x,p.y+.30,p.z];},A=TKSTN.at,cv=(o,a)=>{const[x,z]=TKCAVE.W(o,a);tkRock(x,z,.5,.30,{flat:1});return[x,TKCAVE.y+.30,z];};
  A[0]=mk(96,-.45);A[2]=mk(560,.55);A[1]=mk(905,.05);A[3]=mk(1205,-.60);A[4]=cv(38.5,6.2);A[5]=cv(49.5,.6);A[6]=mk(1852,.42);A[7]=mk(2222,-.48);A[9]=mk(2801,.50);A[10]=mk(3166,-.35);A[12]=mk(3420,.55);
  {const j=TKJR;A[8]=[j.x+j.ox*1.35+j.tx*-1.2,j.y+.02,j.z+j.oz*1.35+j.tz*-1.2];}{const L=TKLAND.takeout;A[13]=[L.x-5.6,TTLAKE.y+.72,L.z+5.2];}A[11]=null;}
function tkStoneG(i){const g=new THREE.IcosahedronGeometry(1,3),b=new GB(),[a,c]=TKSC[i],A=new THREE.Color(a),C=new THREE.Color(c),k=i%5;b.geo(g,(q,x,y,z)=>{let on=false;const r=Math.hypot(x,z),t=Math.atan2(z,x);if(k===0)on=Math.abs(((y*3.2+4)%1)-.5)<.22;else if(k===1)on=Math.floor((t+3.2)*2.2)%2===0&&r>.35;else if(k===2)on=((r*3.4+t*.5)%1+1)%1<.42;else if(k===3)on=((x*2.4+Math.abs(((z*2+4)%1)-.5)*1.4+6)%1)<.45;else on=((Math.floor(x*3+9)+Math.floor(z*3+9))&1)===0&&r<.85;q.copy(on&&y>-.4?C:A).multiplyScalar(.86+.2*vnoise(x*5+i,z*5+y*4));},new THREE.Matrix4().makeScale(.15,.085,.115));return b.build();}
function tkStoneGet(i){if(TKS.st.includes(i))return;TKS.st.push(i);tkKeep();const n=TKS.st.length;sfx('order-bell',.35);toast(TKSTONE[i][0],TKSTONE[i][1]);setTimeout(()=>note('River stones',n>=TKSTONE.length?'That\'s all '+n+' of them. Show Issamay at the lake camp':n+' of '+TKSTONE.length),2600);if(TKSTN.m[i])TKSTN.m[i].visible=false;}
ttLater(function*(){const gt=canTex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,30);q.addColorStop(0,'rgba(255,240,200,1)');q.addColorStop(.25,'rgba(255,220,150,.35)');q.addColorStop(1,'rgba(255,220,150,0)');g.clearRect(0,0,64,64);g.fillStyle=q;g.fillRect(0,0,64,64);g.fillStyle='rgba(255,250,230,.9)';g.fillRect(31,6,2,52);g.fillRect(6,31,52,2);});for(let i=0;i<TKSTONE.length;i++){const a=TKSTN.at[i];if(!a)continue;yield;const m=new THREE.Mesh(tkStoneG(i),TKBM);m.position.set(a[0],a[1]+.07,a[2]);m.rotation.y=i*1.7;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6}));s.scale.setScalar(.55);s.position.y=.16;m.add(s);m.visible=false;scene.add(m);TKSTN.m[i]=m;}});
let _tkST=0;TKT.push((dt,live,x,z)=>{const t=FX.time.value;for(let i=0;i<TKSTN.at.length;i++){const a=TKSTN.at[i],m=TKSTN.m[i];if(!a||!m)continue;const d=Math.hypot(a[0]-x,a[2]-z),v=d<170&&!TKS.st.includes(i);if(m.visible!==v)m.visible=v;if(!v)continue;m.children[0].material.opacity=.25+.5*Math.pow(Math.max(0,Math.sin(t*1.7+i*2)),6);m.children[0].material.rotation=t*.2+i;if(live&&d<(tkMine()?3.1:1.5)&&Math.abs((FT.y||0)-a[1])<1.6)tkStoneGet(i);}});

/* ---- who lives here. Where they are is a sum of the clock, so you both see the same fish ---- */
const TKAM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x1c1c1a,shininess:22,side:THREE.DoubleSide}),{key:'tkfur',color:'diffuseColor.rgb*=.88+.20*vn(vWP.xz*21.+vWP.y*33.);'});
const tkClock=()=>clockS();      /* seconds, near enough */
const TKW={tur:[],her:[],ott:[],fish:null};
const tkNearest=(x,z)=>{let d=Math.hypot(bodyX()-x,bodyZ()-z);for(const m of COOP.mates.values())d=Math.min(d,Math.hypot((m.s.foot?m.fx:m.x)-x,(m.s.foot?m.fz:m.z)-z));return d;};
const tkE=(b,x,y,z,a,c,e,col,ry,rx)=>b.geo(new THREE.SphereGeometry(1,14,10),typeof col==='function'?col:(C,X,Y)=>C.set(col).multiplyScalar(.80+.30*smooth(y-c,y+c,Y)),new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx||0,ry||0,0,'YXZ')).multiply(new THREE.Matrix4().makeScale(a,c,e)).setPosition(x,y,z));
ttLater(function*(){
  /* turtles, on a log in the sun, piled up as they like it */
  {const b=new GB();tkE(b,0,.075,0,.125,.085,.155,(C,x,y,z)=>{const u=Math.abs(((x*9+4)%1)-.5)<.07||Math.abs(((z*8+4)%1)-.5)<.07;C.set(y<.055?0xc8a850:u?0x2e2f1c:0x5a5c30).multiplyScalar(.8+.4*smooth(.02,.15,y));});tkE(b,0,.095,-.185,.034,.032,.050,0x6a6e38);for(const s of[-1,1]){tkE(b,s*.022,.110,-.205,.008,.008,.008,0x0c0c08);tkE(b,s*.030,.092,-.200,.012,.010,.024,0xd8b040);tkE(b,s*.115,.035,-.085,.055,.018,.030,0x5a5e34,s*.5);tkE(b,s*.105,.035,.095,.045,.018,.030,0x5a5e34,-s*.6);}b.tube([0,.05,-.13],[0,.09,-.17],.030,.026,8,0x6a6e38);b.tube([0,.04,.14],[0,.03,.20],.014,.003,5,0x5a5e34);const G=b.build();yield;
   const lg=new GB(),r=mulberry(9);lg.tube([-3.6,.95,0],[-1.2,.30,.05],.23,.20,9,0x6e5a44);lg.tube([-1.2,.30,.05],[2.6,.02,-.05],.20,.13,9,0x7a6650,true);lg.tube([.2,.2,0],[.7,.95,.3],.07,.025,6,0x6e5a44);lg.tube([1.4,.1,0],[1.7,.6,-.45],.055,.02,6,0x6e5a44);lg.tube([-2.2,.5,0],[-2.0,-.7,.3],.10,.05,6,0x5e4c3a);const LG=lg.build();
   for(const[s,e]of[[430,-1],[1010,1],[2965,-1],[3300,1],[3705,-1]]){yield;const q=tkSpot(s,0),d=e*(q.hw-1.4),p=tkSpot(s,d),ry=Math.atan2(-(-q.tz*-e),(q.tx*-e)*1),m=new THREE.Mesh(LG,furnMat);const X=-q.tz*-e,Z=q.tx*-e;m.rotation.y=Math.atan2(-Z,X);m.position.set(p.x,q.y,p.z);m.castShadow=GFX.q>=2;ttStat(m,p.x,p.z,420);for(const k of[-.6,.8,2.2]){tkRock(p.x+X*k,p.z+Z*k,.26,.2,{old:1});}
     const L={x:p.x,z:p.z,y:q.y,t:0,n:[],ry:m.rotation.y};const im=new THREE.InstancedMesh(G,TKAM,5);im.frustumCulled=false;im.castShadow=GFX.q>=2;scene.add(im);im.visible=false;L.im=im;const co=Math.cos(m.rotation.y),si=Math.sin(m.rotation.y);for(let k=0;k<(s===3300?5:4);k++){const u=-1.0+k*.78+r()*.2,h=u<-1.2?.4:lerp(.49,.16,clamp((u+1.2)/3.8,0,1));L.n.push({u,x:p.x+co*u,z:p.z-si*u,y:q.y+h+(k===2?.0:0),a:m.rotation.y+(r()<.5?0:3.14)+(r()-.5)*.9,s:.8+r()*.6,off:0});}TKW.tur.push(L);}}yield;
  /* herons: slate blue, one leg, no comment */
  yield;const hg=()=>{const b=new GB(),K=0x5f7482,D=0x2a3440,Wt=0xe6e2d8,L=0xb08a4a;tkE(b,0,.98,.02,.115,.125,.24,K,0,-.35);tkE(b,0,.925,.17,.065,.06,.15,D,0,-.55);b.tube([0,1.04,-.15],[0,1.22,-.25],.055,.035,8,Wt);b.tube([0,1.22,-.25],[0,1.42,-.17],.035,.026,8,Wt);b.tube([0,1.42,-.17],[0,1.58,-.20],.026,.026,8,Wt);tkE(b,0,1.61,-.225,.034,.034,.060,Wt);b.tube([0,1.605,-.27],[0,1.575,-.45],.016,.003,7,0xd8a83a);b.tube([0,1.64,-.20],[0,1.62,-.04],.012,.002,5,D);for(const s of[-1,1]){tkE(b,s*.030,1.62,-.245,.006,.006,.006,0x100c08);tkE(b,s*.10,.98,.05,.035,.10,.24,0x6f8694,0,-.42);}
    b.tube([.03,.88,.04],[.035,.42,.02],.012,.010,5,L);b.tube([.035,.42,.02],[.03,-.5,.04],.010,.008,5,L);b.tube([-.03,.88,.04],[-.04,.52,-.10],.012,.010,5,L);b.tube([-.04,.52,-.10],[-.02,.55,.10],.010,.007,5,L);return b.build();},
   fg=()=>{const b=new GB(),K=0x5f7482,Wt=0xe6e2d8,L=0xb08a4a;tkE(b,0,0,0,.10,.10,.28,K);b.tube([0,.02,-.22],[0,-.06,-.36],.06,.05,8,Wt);b.tube([0,-.06,-.36],[0,.06,-.42],.05,.03,8,Wt);tkE(b,0,.09,-.46,.034,.034,.060,Wt);b.tube([0,.09,-.50],[0,.075,-.68],.016,.003,7,0xd8a83a);for(const s of[-1,1])b.tube([s*.03,-.02,.24],[s*.02,-.04,.86],.011,.007,5,L);return b.build();},
   wg=()=>{const b=new GB(),pr=[[0,-.16,.18],[.30,-.20,.22],[.62,-.16,.24],[.92,-.02,.22],[1.10,.14,.20]];for(let i=1;i<pr.length;i++){const a=pr[i-1],c=pr[i],h=i>2?0x2a3440:0x6f8694;b.quad([a[0],0,a[1]],[a[0],0,a[2]],[c[0],0,c[2]],[c[0],0,c[1]],h);b.quad([a[0],-.012,a[2]],[a[0],-.012,a[1]],[c[0],-.012,c[1]],[c[0],-.012,c[2]],0x9aabb4);}return b.build();};
  const HG=hg();yield;const FG=fg(),WG_=wg();
  for(const[s,e]of[[240,1],[690,-1],[1395,1],[2010,-1],[2560,-1],[3190,1],[3560,-1],[3890,1]]){yield;const q=tkSpot(s,e*(tkSpot(s,0).hw+.15)),g=new THREE.Group(),st=new THREE.Mesh(HG,TKAM),fl=new THREE.Group(),w=[];fl.add(new THREE.Mesh(FG,TKAM));for(const k of[-1,1]){const m=new THREE.Mesh(WG_,TKAM);m.scale.x=k;m.position.set(k*.06,.05,-.05);fl.add(m);w.push(m);}g.add(st,fl);fl.visible=false;g.visible=false;st.castShadow=GFX.q>=2;scene.add(g);TKW.her.push({x:q.x,z:q.z,y:q.y,s,e,g,st,fl,w,t:-1,a:Math.atan2(q.tz*e*-1*-1,-q.tx*e*-1*-1)+e*.6});}yield;
  /* otters, on their backs, holding something */
  {const b=new GB(),F=0x5c4230,B=0xa88a68;tkE(b,0,.02,.05,.115,.085,.30,(C,x,y)=>C.set(y>.045?B:F).multiplyScalar(.85+.2*vnoise(x*30,y*30)));tkE(b,0,.075,-.31,.075,.070,.085,F);tkE(b,0,.085,-.375,.042,.034,.040,B);tkE(b,0,.105,-.405,.016,.012,.010,0x1c1412);for(const s of[-1,1]){tkE(b,s*.034,.120,-.360,.010,.010,.010,0x100c0a);tkE(b,s*.068,.095,-.29,.018,.018,.012,F);b.tube([s*.09,.05,-.12],[s*.035,.13,-.10],.026,.020,7,F,true);tkE(b,s*.075,.075,.37,.035,.018,.060,F,s*.3);}b.tube([0,.02,.33],[0,.0,.72],.048,.012,8,F,true);tkE(b,0,.150,-.10,.035,.014,.045,0xb8bcc0);const G=b.build();
   for(let i=0;i<3;i++){const m=new THREE.Mesh(G,TKAM);m.rotation.order='YXZ';m.visible=false;m.scale.setScalar(i===2?.72:1.05);scene.add(m);TKW.ott.push({m,i,dn:0});}}yield;
  /* fish: silver, briefly */
  {const b=new GB();tkE(b,0,0,0,.045,.075,.21,(C,x,y)=>C.set(y>.02?0x5a7a78:0xdfe6e4));for(const s of[-1,1])b.tri([0,0,.18],[0,s*.10,.31],[0,0,.27],0x8aa4a0);b.tri([0,.06,-.02],[0,.12,.06],[0,.05,.08],0x5a7a78);const im=TKW.fish=new THREE.InstancedMesh(b.build(),TKAM,10);im.count=0;im.frustumCulled=false;scene.add(im);}});
const _tkFm=new THREE.Matrix4();
TKT.push((dt,live,x,z)=>{const t=tkClock(),T=FX.time.value;
  for(const L of TKW.tur){const d=Math.hypot(L.x-x,L.z-z),v=d<170;L.im.visible=v;if(!v)continue;const sun=smooth(7,9,W.hour)*smooth(19,17.5,W.hour)*(1-W.rain),near=tkNearest(L.x,L.z);if(near<10)L.t+=dt;else if(near>38)L.t=Math.max(0,L.t-dt*.25);let n=0;L.n.forEach((q,i)=>{const go=L.t>.5+i*.55||sun<.3;q.off=clamp(q.off+(go?dt*1.9:-dt*.4),0,1);const u=q.off;if(live&&go&&u>.7&&!q.spl&&sun>.3){q.spl=true;tkRing(q.x+Math.sin(L.ry)*.8,L.y,q.z+Math.cos(L.ry)*.8,.9,1.4);sfxAt('bath-splash',.22,q.x,L.y,q.z);tkDrops(q.x+Math.sin(L.ry)*.8,L.y,q.z+Math.cos(L.ry)*.8,6,1);}if(!go)q.spl=false;if(u>=1)return;_fo.position.set(q.x+Math.sin(L.ry)*u*.9,q.y+.35*u-1.5*u*u,q.z+Math.cos(L.ry)*u*.9);_fo.rotation.set(-u*1.0,q.a,u*.5,'YXZ');_fo.scale.setScalar(q.s*1.15);_fo.updateMatrix();L.im.setMatrixAt(n++,_fo.matrix);});L.im.count=n;L.im.instanceMatrix.needsUpdate=true;}
  for(const h of TKW.her){const d=Math.hypot(h.x-x,h.z-z);if(h.t<0){h.g.visible=d<260&&W.hour>5&&W.hour<20.5;if(!h.g.visible)continue;h.st.visible=true;h.fl.visible=false;h.g.position.set(h.x,h.y-.12,h.z);h.g.rotation.set(0,h.a+.25*Math.sin(t*.05+h.s),0);if(d<60&&tkNearest(h.x,h.z)<15){h.t=0;sfxAt('gull',.18,h.x,h.y+1,h.z);}continue;}
    h.t+=dt;const u=h.t;if(u>75&&d>90){h.t=-1;continue;}h.g.visible=u<16;if(!h.g.visible)continue;h.st.visible=false;h.fl.visible=true;const s=clamp(h.s+Math.max(0,u*7.5-4+4*Math.exp(-u)),0,TKL),q=tkSpot(s,h.e*lerp(tkSpot(s,0).hw+.15,2,smooth(0,3,u))),y=h.y+1+2.6*smooth(0,2,u)+u*.75,k=1-Math.exp(-dt*3);h.px=u<=dt*1.5?h.x:lerp(h.px,q.x,k);h.pz=u<=dt*1.5?h.z:lerp(h.pz,q.z,k);const dx=q.x-h.px,dz=q.z-h.pz;h.g.position.set(h.px,y,h.pz);h.ya=u<=dt*1.5?Math.atan2(-q.tx,-q.tz):turn_(h.ya,Math.atan2(-dx,-dz),k);h.g.rotation.set(.12,h.ya,0,'YXZ');const f=Math.sin(u*7.5);h.w[0].rotation.z=-(-.15+f*.62);h.w[1].rotation.z=-.15+f*.62;h.w[0].rotation.y=h.w[1].rotation.y=0;}
  for(const o of TKW.ott){const c=t*.018+o.i*.33+(o.i===2?.03:0),s=3440+60*Math.sin(c*1.3)+(o.i===2?1.1:o.i*2.4),q=tkSpot(s,2.6*Math.sin(c*2.1+o.i)+(o.i===2?.7:0)),d=Math.hypot(q.x-x,q.z-z);o.m.visible=d<170;if(!o.m.visible)continue;const n=tkNearest(q.x,q.z);o.dn=clamp(o.dn+(n<5.5?dt*1.6:-dt*.5),0,1);if(o.dn>.4&&!o.sp&&live){o.sp=true;tkRing(q.x,q.y,q.z,1.1,1.6);sfxAt('bath-splash',.2,q.x,q.y,q.z);}if(o.dn<.1)o.sp=false;if(o.dn>=1){o.m.visible=false;continue;}o.m.position.set(q.x,tkY(q.x,q.z,q.i)-.03-o.dn*.6,q.z);o.m.rotation.set(-.08-o.dn*.8,Math.sin(c*2)*2+o.i*2.1+T*.05,.10*Math.sin(T*1.1+o.i)+(o.i===1?Math.max(0,Math.sin(t*.12)-.93)*90:0));}
  /* every stretch of 45 m has a go every so often */
  const F=TKW.fish;if(F){let n=0;if(tkAt(x,z).e<_tk.hw+30&&_tk.s>60){const k0=Math.floor(_tk.s/45);for(let k=k0-1;k<=k0+2&&n<9;k++){const P_=4.7+(k%3)*1.1,sl=Math.floor(t/P_),u=t/P_-sl;if(hash2(k*7+3,sl%4099)>.42)continue;const dur=.85/P_;if(u>dur)continue;const s=(k+hash2(sl%997,k))*45,a=u/dur,q=tkSpot(clamp(s,30,TKL-5),0),e=(hash2(sl%911,k+50)*2-1)*q.hw*.6,p=tkSpot(clamp(s+a*1.3,30,TKL-3),e),h=.75*Math.sin(a*3.1416);_fo.position.set(p.x,p.y+h-.06,p.z);_fo.rotation.set((1-2*a)*1.05,Math.atan2(-p.tx,-p.tz),0,'YXZ');_fo.scale.setScalar(1.2);_fo.updateMatrix();F.setMatrixAt(n++,_fo.matrix);const w=a<.12?1:a>.9?2:0,K=k+':'+sl+':'+w;if(w&&F.last!==K&&live){F.last=K;tkRing(p.x,p.y,p.z,.6,1.3);tkDrops(p.x,p.y,p.z,4,.8);sfxAt('bath-splash',.10,p.x,p.y,p.z);}}}F.count=n;F.instanceMatrix.needsUpdate=n>0;}});

/* ---- what grows along the banks: reeds and thorn in the canyon, then the jungle leaning in ---- */
TREE_MAKERS.tkbushreed=(r,lo)=>{const p=new Plant(),n=lo?6:18;for(let k=0;k<n;k++){const a=k*2.4+r(),q=.10+r()*.35;ttLeaf(p,Math.cos(a)*q,-.15,Math.sin(a)*q,a+r(),.30+r()*.35,.026,1.3+r()*.8,.18,lo?1:3,0x5a7434,0xa8b058);}if(!lo)for(let k=0;k<5;k++){const a=k*1.3+r(),x=Math.cos(a)*.25,z=Math.sin(a)*.25;p.wood([x,0,z],[x*1.3,1.75+r()*.4,z*1.3],.010,.008,0x7a8a48,3);p.wood([x*1.3,1.75,z*1.3],[x*1.35,2.02,z*1.35],.028,.024,0x6a4426,5);}p.mark(0);return p;};
TREE_H.tkbushreed=2;
ttLater(function*(){TREES.tkbushreed=[];for(let v=0;v<3;v++){TREES.tkbushreed.push({hi:TREE_MAKERS.tkbushreed(mulberry(900+v),false).build(),lo:TREE_MAKERS.tkbushreed(mulberry(900+v),true).build()});yield;}});
{const f=TTL_.items,by=new Map();TTRIV.forEach((p,i)=>{if(i<4)return;ttTile(by,p.x,p.z,i);});
  TTL_.items=function*(ti,tj){const out=yield*f(ti,tj),L=by.get(ti+','+tj);if(!L)return out;for(const i of L){const p=TTRIV[i],r=mulberry(i*7919+13),j=Math.max(ttWild(p.x,p.z),.75*smooth(2050,2700,p.s));if(i%6===0)yield;if(Math.abs(p.s-TKBEACH.s)<44||Math.abs(p.s-TKWALL.s)<24||p.s>TKL-25)continue;
      for(const e of[-1,1]){if(e>0&&Math.abs(p.s-1560)<30)continue;const n=3+Math.round(j*9);for(let k=0;k<n;k++){const a=(r()-.5)*20,u=r(),q=r(),d=e*(p.hw+(k<3?-.25+u*1.2:1.2+u*u*13)),x=p.x-p.tz*d+p.tx*a,z=p.z+p.tx*d+p.tz*a,sz=r(),ro=r()*6.28,tn=r()*1.2-.6;let kind,size;if(k<3){if(q>.62)continue;kind='tkbushreed';size=1.5+sz*.9;}else if(j<.2)continue;else if(q<.16&&u>.25){kind='ttjung';size=11+sz*4;}else if(q<.34){kind='ttpalm';size=7+sz*3;}else if(q<.52){kind='ttbushtfern';size=2.8+sz;}else if(q<.74){kind='ttbushbanana';size=2.5+sz;}else if(q<.94||u<.4){kind=q>.84?'ttbushtfern':'ttbushbanana';size=2+sz;}else{kind='ttbushlow';size=1.2+sz*.8;}
        const y=groundH(x,z);if(y>p.y+16||k>2&&y<p.y-.05)continue;/* palms lean out over the water */const lean=kind==='ttpalm'&&Math.abs(d)<p.hw+5;out.push({kind,x,y:y-.1,z,rot:ro,v:Math.floor(sz*(/bush/.test(kind)&&kind!=='tkbushreed'?2:3)),tint:tn,size,sy:1,tilt:lean?(.24+.25*u)*-e*p.tx:0});}}}
    return out;};}
