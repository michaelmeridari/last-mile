/* ---------- a sheep and a Highland cow, close to ----------
   The flocks in wildlife.js are drawn hundreds at a time and look right from the road. These are the same animals made for
   standing next to: heads, eyelids, ears and legs that turn as solid pieces, and wool you could lose a hand in.
   petting.js puts one in the place of whichever animal you've walked up to, and shearing.js takes the wool off.
   Same axes as the flock: nose to -z, feet at y 0. */
const FL_NU=40,FL_NV=30,FL_A=2.36,FL_SH=13;   /* a fleece is a grid: so many cells round, so many along, out to this angle either side of the spine; and how many layers of wool */
/* a coat: the shape of a trunk, tail to shoulders, as [z, height of the middle, half width, half height], and the fleece that grows on it.
   Even steps along the back, so a stroke of the clippers goes at one speed */
function flCoat(T,o){const S=[0],n=T.length;for(let i=1;i<n;i++){const a=T[i-1],b=T[i];S.push(S[i-1]+Math.hypot(a[0]-b[0],a[1]+a[3]-b[1]-b[3]));}const len=S[n-1],P_=k=>T[clamp(k,0,n-1)],mid=T[Math.floor(n/2)][2]*1.15;
  const row=v=>{const s=clamp(v,0,1)*len;let i=1;while(i<n-1&&S[i]<s)i++;const f=(s-S[i-1])/(S[i]-S[i-1]),a=P_(i-2),b=P_(i-1),c=P_(i),d=P_(i+1);
    return[0,1,2,3].map(k=>{const m0=(c[k]-a[k])/2*(i>1?1:.6),m1=(d[k]-b[k])/2*(i<n-1?1:.6),q=f*f,r=q*f;return(2*r-3*q+1)*b[k]+(r-2*q+f)*m0+(3*q-2*r)*c[k]+(r-q)*m1;});};
  const bl=(x,m,s)=>Math.exp(-Math.pow((x-m)/s,2)),pt=(a,v,u)=>{const r=row(v);u=(u||0)+(o.bone||.017)*(bl(Math.abs(a),1.45,.55)*(bl(v,.27,.13)+.8*bl(v,.80,.11))+.4*bl(a,0,.16)*bl(v,.5,.3));return[Math.sin(a)*(r[2]+(u||0)),r[1]+Math.cos(a)*(r[3]+(u||0)),r[0]];};
  const norm=(a,v)=>{const e=.004,p=pt(a-e,v),q=pt(a+e,v),s=pt(a,Math.max(0,v-e*2)),t=pt(a,Math.min(1,v+e*2)),u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],w=[t[0]-s[0],t[1]-s[1],t[2]-s[2]],m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...m)||1,g=m[0]*Math.sin(a)+m[1]*Math.cos(a)<0?-1:1;return m.map(x=>x/l*g);};
  const N=(FL_NU+1)*(FL_NV+1),pos=new Float32Array(N*3),nor=new Float32Array(N*3),w=new Float32Array(N*3),I=[],D=o.deep;
  for(let j=0;j<=FL_NV;j++)for(let i=0;i<=FL_NU;i++){const k=j*(FL_NU+1)+i,u=i/FL_NU*2-1,v=.035+.965*j/FL_NV,a=u*FL_A;pos.set(pt(a,v),k*3);nor.set(norm(a,v),k*3);
    const th=D*(.80+.40*vnoise(i*.33+7,j*.33+3)+.22*vnoise(i*.9+1,j*.9))*smooth(-.03,.14,v)*lerp(1,.45,smooth(.72,1,Math.abs(u)))*lerp(1,.80,smooth(.85,1,v));w.set([a*mid,v*len,th],k*3);
    if(i&&j){const e=FL_NU+1;I.push(k-e-1,k-e,k-1,k-e,k,k-1);}}
  return{T,len,row,pt,norm,n:N,pos,nor,w,I,mid,u0:.035,A:null};}
const FL_SHEEP=flCoat([[.47,.69,.02,.02],[.455,.69,.105,.115],[.40,.68,.165,.180],[.28,.665,.192,.208],[.10,.655,.205,.220],[-.10,.652,.198,.224],[-.24,.665,.172,.212],[-.33,.690,.135,.172],[-.385,.715,.090,.120]],{deep:.100});

/* how bright the lamps are where they're standing: 1 in the shed */
const FLIT={value:.10},FBOX={value:new THREE.Vector4(1e9,1e9,1,0)};
/* and out of the sun, under its roof: x, z and which way round */
const FL_SHADE='uniform float uLit;uniform vec4 uBox;',FL_SHADED='{vec2 d=vWP.xz-uBox.xy,l=vec2(d.x*uBox.z-d.y*uBox.w,d.x*uBox.w+d.y*uBox.z);float in_=smoothstep(5.2,4.6,abs(l.x))*smoothstep(3.1,2.2,l.y)*step(-2.6,l.y);diffuseColor.rgb*=1.-.24*in_*(1.-uNight);}';
const FL_GLOW='totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.1,.86,.60)*uNight*uLit;';
/* ---- wool: the same skin drawn a dozen times, each a little further out and with more holes in it ----
   aW: where on the fleece (metres round, metres along) and how deep the wool is there; aC: 0 uncut to 1 cut.
   uK 0 draws what's still on the sheep, 2 what's been cut, 1 the lot. deep and tip: its colours at the roots and the ends */
const flWoolMat=(k,o)=>{o=o||{};return worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0,side:THREE.DoubleSide}),{key:'flw',emissive:FL_GLOW,uniforms:{uLit:FLIT,uBox:FBOX,uK:{value:k},uDp:{value:new THREE.Color(...(o.deep||[.44,.39,.31]))},uTp:{value:new THREE.Color(...(o.tip||[.74,.70,.61]))},uIn:{value:new THREE.Color(...(o.inn||[.98,.955,.88]))},uCr:{value:o.curl||1},uPa:{value:new THREE.Vector4(...(o.pat||[0,0,0]),o.pat?1:0)}},
  vert:'attribute vec3 aW;attribute float aC;varying vec3 vW;varying float vC,vH;',vertMain:`vH=float(gl_InstanceID)/${(FL_SH-1).toFixed(1)};vW=aW;vC=aC;transformed+=normal*aW.z*vH;`,
  frag:FL_SHADE+'uniform float uK,uCr;uniform vec3 uDp,uTp,uIn;uniform vec4 uPa;varying vec3 vW;varying float vC,vH;',
  color:`{vec2 p=vW.xy*uCr;float big=vn(p*24.),mid=vn(p*62.+big*2.5),fine=vn(p*210.+mid*4.),c=vC+(mid-.5)*.55;
    if(uK<.5?c>.5:uK>1.5&&c<.5)discard;
    float top=.42+.42*big+.26*mid;if(vH>.01&&(!gl_FrontFacing||vH>top||fine*.62+mid*.38<vH*.62))discard;
    float q=clamp(vH/top,0.,1.);vec3 o=mix(uDp,uTp,smoothstep(.0,.95,q));if(uPa.w>0.)o=mix(o,uPa.rgb*(.45+.75*q),smoothstep(.42,.62,sin(vW.x*7.+1.3+1.1*sin(vW.y*5.3))+sin(vW.y*8.1+.6+1.3*sin(vW.x*6.1))+(mid-.5)*.5));o*=(.80+.26*big)*(.90+.18*fine);
    if(vH<.01&&!gl_FrontFacing)o=uIn*(.86+.10*sin(p.y*420.+mid*5.)+.08*fine);
    diffuseColor.rgb*=o;}`+FL_SHADED});};
const flWoolSet=o=>[flWoolMat(0,o),flWoolMat(1,o),flWoolMat(2,o)];   /* on, all, off */
function flInst(g,m){const im=new THREE.InstancedMesh(g,m,FL_SH),I=new THREE.Matrix4();for(let i=0;i<FL_SH;i++)im.setMatrixAt(i,I);im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;return im;}
/* loose: its corners move about on their own, once it's off. Every animal has its own record (aC) of what's been cut */
function flWool(c,mat,loose){const S=c.A||(c.A={w:new THREE.BufferAttribute(c.w,3),i:new THREE.BufferAttribute(new Uint16Array(c.I),1),p:new THREE.BufferAttribute(c.pos,3),n:new THREE.BufferAttribute(c.nor,3)}),g=new THREE.BufferGeometry(),dy=a=>new THREE.BufferAttribute(a.slice(),3).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position',loose?dy(c.pos):S.p);g.setAttribute('normal',loose?dy(c.nor):S.n);g.setAttribute('aW',S.w);g.setAttribute('aC',new THREE.BufferAttribute(new Float32Array(c.n),1).setUsage(THREE.DynamicDrawUsage));g.setIndex(S.i);return flInst(g,mat);}

/* ---- skin and hair: painted corners, with the marks a comb leaves where aU says so ---- */
const flSkin=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x141210,shininess:22,side:THREE.DoubleSide}),{key:'flskin',emissive:FL_GLOW,uniforms:{uLit:FLIT,uBox:FBOX},vert:'attribute vec3 aU;varying vec3 vU;',vertMain:'vU=aU;',frag:FL_SHADE+'varying vec3 vU;',
  color:FL_SHADED+'if(vU.z>.5){float m=vn(vU.xy*vec2(90.,240.));diffuseColor.rgb*=.93+.055*sin(vU.x*330.+1.6*vn(vU.xy*9.))+.10*(m-.5);}'});
class Flesh extends GB{constructor(){super();this.u=[];this.q=[0,0,0];}
  sync(){while(this.u.length<this.k*3)this.u.push(...this.q);return this;}
  /* add another builder's work, moved by mx */
  put(o,mx){const k=this.k,v=new THREE.Vector3(),n=new THREE.Vector3(),N=new THREE.Matrix3().getNormalMatrix(mx),C=new THREE.Color();for(let i=0;i<o.k;i++){v.fromArray(o.p,i*3).applyMatrix4(mx);n.fromArray(o.n,i*3).applyMatrix3(N).normalize();this.v(v.x,v.y,v.z,n.x,n.y,n.z,C.fromArray(o.c,i*3));}const f=mx.determinant()<0;for(let i=0;i<o.i.length;i+=3)f?this.i.push(k+o.i[i+1],k+o.i[i],k+o.i[i+2]):this.i.push(k+o.i[i],k+o.i[i+1],k+o.i[i+2]);return this;}
  build(){this.sync();const g=super.build();g.setAttribute('aU',new THREE.Float32BufferAttribute(this.u,3));return g;}}
const _fkM=(x,y,z,rx,ry,rz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0,'YXZ')),new THREE.Vector3(1,1,1));
/* a lock of hair: from a, falling away along d and down */
function flLock(p,a,d,len,r,c,drop,n){n=n||3;let q=a;const D=d.slice();for(let k=0;k<n;k++){const e=[q[0]+D[0]*len/n,q[1]+D[1]*len/n,q[2]+D[2]*len/n];p.tube(q,e,r*(1-k/n*.75),r*(k===n-1?.05:1-(k+1)/n*.75),3,c);q=e;D[1]-=(drop||.35)/n*1.6;const l=Math.hypot(...D)||1;for(let i=0;i<3;i++)D[i]/=l;}}
const flGeo=f=>{let g=null;return()=>g||(g=f());};
const FL_K=new THREE.Color(.115,.105,.105),FL_PALE=new THREE.Color(.82,.755,.665),FL_PINK=new THREE.Color(.90,.72,.66);
/* the shorn trunk of any coat */
function flTrunkGeo(c,pale,tail){const p=new Flesh(),N=44,M=34,C=new THREE.Color();p.q=[0,0,1];const u=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2-Math.PI,v=j/M;C.copy(pale).multiplyScalar(.94+.08*vnoise(i*.4+3,j*.4)).lerp(FL_PINK,smooth(2.2,3.0,Math.abs(a))*.5+.10*vnoise(i*.2,j*.2+9));p.v(...c.pt(a,v),...c.norm(a,v),C);u.push(a*c.mid,v*c.len,1);if(i&&j){const o=j*(N+1)+i,e=N+1;p.i.push(o-e-1,o-e,o-1,o-e,o,o-1);}}
  p.u=u;p.q=[0,0,0];{const r=c.row(1);flBall(p,[0,r[1],r[0]+.01],[r[2]*1.02,r[3]*1.02,.045],pale);}if(tail)tail(p);return p.build();}
const flBall=(p,at,r,c,rx)=>p.geo(new THREE.SphereGeometry(1,12,9),c,_fkM(...at,rx).multiply(new THREE.Matrix4().makeScale(...r)));
const FLG={
  trunk:flGeo(()=>flTrunkGeo(FL_SHEEP,FL_PALE,p=>flBall(p,[0,.70,.485],[.035,.085,.030],FL_PALE,-.35))),
  /* skull, nose to -z from the poll at the origin; faces down a little by itself */
  head:flGeo(()=>{const p=new Flesh(),b=new GB(),K=FL_K,mz=new THREE.Color(.20,.17,.165),mx=_fkM(0,0,-.085,-.42);body(b,.300,[[0,.004,.004,-.024],[.02,.024,.024,-.024],[.07,.038,.042,-.022],[.18,.043,.052,-.018],[.36,.052,.064,-.012],[.55,.065,.076,-.004],[.72,.072,.081,.002],[.86,.066,.074,.002],[1,.030,.034,0]],(C,t,a)=>{C.copy(K).lerp(mz,smooth(.16,.02,t));C.multiplyScalar(1+.35*smooth(.35,.0,a)*smooth(.75,.3,t));},24,28);
    p.put(b,mx);const at=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(mx).toArray();
    for(const s of[-1,1]){blob(p,at(s*.0555,.024,-.004),[.0120,.0125,.0150],new THREE.Color(.40,.27,.10));blob(p,at(s*.0640,.024,-.004),[.0048,.0052,.0105],new THREE.Color(.01,.01,.01));blob(p,at(s*.0675,.0285,-.0080),[.0015,.0015,.0015],new THREE.Color(1,1,1));blob(p,at(s*.0590,.010,-.004),[.0125,.0060,.0180],K);blob(p,at(s*.0180,-.008,-.1385),[.0062,.0045,.0070],new THREE.Color(.03,.02,.02),0,s*.6,s*.5);}
    for(const s of[-1,1])p.tube(at(s*.024,-.045,-.132),at(0,-.040,-.1475),.0018,.0018,4,new THREE.Color(.05,.04,.04));return p.build();}),
  /* both upper lids in one, hung from the top of the eye so they close by growing */
  lids:flGeo(()=>{const p=new Flesh();for(const s of[-1,1]){p.geo(new THREE.SphereGeometry(1,14,10),C=>C.copy(FL_K).multiplyScalar(.85),new THREE.Matrix4().makeScale(.0150,.0160,.0180).setPosition(s*.0565,-.0165,0));p.tube([s*.0710,-.0275,-.010],[s*.0710,-.0275,.010],.0016,.0016,4,new THREE.Color(.03,.03,.03));}return p.build();}),
  ear:flGeo(()=>flEarGeo([[0,.010,.008],[.022,.022,.012],[.055,.030,.011],[.090,.024,.008],[.118,.010,.004],[.124,.002,.001]],FL_K,new THREE.Color(.34,.24,.23),1.6)),
  thigh:flGeo(()=>{const p=new Flesh();p.tube([0,.05,0],[0,-.10,.0],.054,.038,10,FL_K);p.tube([0,-.10,0],[0,-.25,0],.038,.026,10,FL_K);blob(p,[0,-.25,0],[.027,.030,.029],FL_K);return p.build();}),
  shin:flGeo(()=>{const p=new Flesh(),H=new THREE.Color(.055,.05,.05);p.tube([0,0,0],[0,-.205,0],.0255,.0185,9,FL_K);blob(p,[0,-.208,-.003],[.0215,.018,.024],FL_K);for(const s of[-1,1])p.tube([s*.010,-.215,-.004],[s*.012,-.274,-.012],.0135,.0170,8,H,true);return p.build();}),
  neck:flGeo(()=>{const p=new Flesh();const c=FL_PALE.clone().lerp(FL_PINK,.15);[[-.25,.128],[.05,.116],[.35,.094],[.7,.078],[1.05,.066]].forEach(([y,r],i,a)=>{if(i)p.tube([0,a[i-1][0],0],[0,y,0],a[i-1][1],r,18,c);});return p.build();})};
function flEarGeo(R,out,inn,dr){const p=new Flesh(),N=12;R.forEach(([x,w,t],j)=>{for(let i=0;i<=N;i++){const a=i/N*6.2832,c=Math.cos(a),s=Math.sin(a);p.v(x,s*t*(s<0&&Math.abs(c)<.75?.5:1)-x*x*dr,c*w,.15,s,c*.6,s<-.2&&Math.abs(c)<.7?inn:out);if(i&&j){const o=j*(N+1)+i,e=N+1;p.i.push(o-e-1,o-e,o-1,o-e,o,o-1);}}});return p.build();}
/* wool for the neck (a sleeve, one unit long) and a cap on the poll */
const flSmall=(P_,nu,nv)=>{const n=(nu+1)*(nv+1),pos=[],nor=[],w=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const[p,m,th,uv]=P_(i/nu,j/nv);pos.push(...p);nor.push(...m);w.push(uv[0],uv[1],th);if(i&&j){const o=j*(nu+1)+i,e=nu+1,A=(o-e-1)*3,B=(o-e)*3,C=(o-1)*3,u=[0,1,2].map(k=>pos[B+k]-pos[A+k]),v=[0,1,2].map(k=>pos[C+k]-pos[A+k]),d=(u[1]*v[2]-u[2]*v[1])*m[0]+(u[2]*v[0]-u[0]*v[2])*m[1]+(u[0]*v[1]-u[1]*v[0])*m[2];d>=0?I.push(o-e-1,o-e,o-1,o-e,o,o-1):I.push(o-e-1,o-1,o-e,o-e,o-1,o);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(w,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(new Float32Array(n),1));g.setIndex(I);return g;};
const flSleeve=(r0,r1,th)=>flSmall((u,v)=>{const a=u*6.2832,r=lerp(r0,r1,v);return[[Math.sin(a)*r,v*1.10-.08,Math.cos(a)*r],[Math.sin(a),0,Math.cos(a)],th*lerp(1,.8,v)*(.8+.4*vnoise(u*9,v*4)),[a*(r0+r1)*.6,v*.26]];},26,8);
const flCap=(x,y,z,yo,zo,th)=>flSmall((u,v)=>{const a=u*6.2832,b=.02+v*1.75,X=Math.sin(b)*Math.sin(a),Y=Math.cos(b),Z=Math.sin(b)*Math.cos(a);return[[X*x,Y*y+yo,Z*z+zo],[X,Y,Z],th*(1-v*.55),[a*.05,v*.12]];},20,8);
/* what makes a sheep a sheep. Anything else with a fleece fills in the same list (shearing.js) */
const FL_KINDS={sheep:{coat:FL_SHEEP,G:FLG,wool:flWoolSet(),neckW:flGeo(()=>flSleeve(.112,.080,.072)),capW:flGeo(()=>flCap(.066,.040,.070,.052,.010,.045)),
  na:[0,.700,-.315],hd:[.74,-.33],skull:[0,.165,-.185],lid:[0,.0410,-.004],mx:_fkM(0,0,-.085,-.42),lidR:-.42,ear:[.052,.040,-.020],legs:[[.118,.525,-.235],[.122,.525,.285]],knee:.25,drop:.44}};
/* and the same sheep for a whole flock at once (wildlife.js draws them): one piece, coarser, with five layers of wool, or just the one from further off */
function flFar(LY){const p=new GB(),F=[],W=new THREE.Color(1,1,1),K=FL_K,D=FL_KINDS.sheep,S=FL_SHEEP;const pad=()=>{while(F.length<p.k*4)F.push(0,0,0,0);};
  /* wool: (u,v) to [place, outwards, depth, where on the fleece]; nk: neck and poll go down with the head, which the shader knows by a normal twice as long */
  const wool=(P_,nu,nv,nk)=>{pad();for(let l=0;l<LY;l++){const h=l/Math.max(1,LY-1),o0=p.k;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const[a,m,th,uv]=P_(i,j);p.v(a[0],a[1],a[2],m[0]*nk,m[1]*nk,m[2]*nk,W);F.push(uv[0],uv[1],Math.max(th,.002),h);if(i&&j){const o=o0+j*(nu+1)+i,e=nu+1,q=k=>p.p.slice(k*3,k*3+3),A=q(o-e-1),B=q(o-e),C=q(o-1),x=[0,1,2].map(k=>B[k]-A[k]),y=[0,1,2].map(k=>C[k]-A[k]),d=(x[1]*y[2]-x[2]*y[1])*m[0]+(x[2]*y[0]-x[0]*y[2])*m[1]+(x[0]*y[1]-x[1]*y[0])*m[2];d>=0?p.i.push(o-e-1,o-e,o-1,o-e,o,o-1):p.i.push(o-e-1,o-1,o-e,o-e,o-1,o);}}}};
  wool((i,j)=>{const k=(j*2)*(FL_NU+1)+i*2,g=(a,n)=>[a[k*n],a[k*n+1],a[k*n+2]],w=g(S.w,3);return[g(S.pos,3),g(S.nor,3),w[2],w];},FL_NU/2,FL_NV/2,1);
  const old=(G,mx,nu,nv)=>{const a=G.attributes,N=new THREE.Matrix3().getNormalMatrix(mx),v=new THREE.Vector3(),b=k=>a.position.array.subarray?k:k;wool((i,j)=>{const k=Math.round(j*nv[0]/nv[1])*(nu[0]+1)+Math.round(i*nu[0]/nu[1]);return[v.fromArray(a.position.array,k*3).applyMatrix4(mx).toArray(),v.fromArray(a.normal.array,k*3).applyMatrix3(N).normalize().toArray(),a.aW.array[k*3+2],[a.aW.array[k*3],a.aW.array[k*3+1]]];},nu[1],nv[1],2);};
  const sk=[0,D.hd[0]+D.skull[1],D.hd[1]+D.skull[2]],A=new THREE.Vector3(...D.na),B=new THREE.Vector3(...sk),dir=B.clone().sub(A),l=dir.length();
  old(D.neckW(),new THREE.Matrix4().compose(A,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()),new THREE.Vector3(1,l*1.02,1)),[26,13],[8,4]);old(D.capW(),new THREE.Matrix4().setPosition(...sk),[20,10],[8,4]);
  /* bare: belly and legs, then the head and ears */
  const plain=(G,mx,nk)=>{pad();const a=G.attributes,k0=p.k,N=new THREE.Matrix3().getNormalMatrix(mx),v=new THREE.Vector3(),n=new THREE.Vector3(),c=new THREE.Color(),fl=mx.determinant()<0;for(let i=0;i<a.position.count;i++){v.fromArray(a.position.array,i*3).applyMatrix4(mx);n.fromArray(a.normal.array,i*3).applyMatrix3(N).normalize().multiplyScalar(nk);p.v(v.x,v.y,v.z,n.x,n.y,n.z,c.fromArray(a.color.array,i*3));}const I=G.index.array;for(let i=0;i<I.length;i+=3)fl?p.i.push(k0+I[i+1],k0+I[i],k0+I[i+2]):p.i.push(k0+I[i],k0+I[i+1],k0+I[i+2]);pad();};
  {const k0=p.k,n=12,m=8;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2-Math.PI;p.v(...S.pt(a,j/m,-.004),...S.norm(a,j/m),FL_PALE);if(i&&j){const o=k0+j*(n+1)+i,e=n+1;p.i.push(o-e-1,o-e,o-1,o-e,o,o-1);}}}
  for(const s of[-1,1])for(const q of D.legs){p.tube([s*q[0],q[1]+.03,q[2]],[s*q[0],.27,q[2]],.050,.026,8,K);p.tube([s*q[0],.27,q[2]],[s*q[0],.055,q[2]],.026,.019,8,K);p.tube([s*q[0],.06,q[2]-.004],[s*q[0],0,q[2]-.012],.024,.030,8,K,true);}
  const at=new THREE.Matrix4().setPosition(...sk);{const q=new Flesh(),b=new GB(),mx=D.mx;body(b,.300,[[0,.004,.004,-.024],[.02,.024,.024,-.024],[.07,.038,.042,-.022],[.18,.043,.052,-.018],[.36,.052,.064,-.012],[.55,.065,.076,-.004],[.72,.072,.081,.002],[.86,.066,.074,.002],[1,.030,.034,0]],C=>C.copy(K),9,10);q.put(b,mx);
    for(const s of[-1,1])q.geo(new THREE.SphereGeometry(1,6,4),C=>C.setRGB(.40,.27,.10),_fkM(...new THREE.Vector3(s*.0555,.024,-.004).applyMatrix4(mx).toArray()).multiply(new THREE.Matrix4().makeScale(.0135,.0130,.0155)));plain(q.build(),at,2);}
  p.geo(new THREE.SphereGeometry(1,8,6),C=>C.copy(FL_PALE).multiplyScalar(.80),_fkM(0,.68,.475,-.30).multiply(new THREE.Matrix4().makeScale(.055,.125,.055)));pad();for(const s of[-1,1])plain(D.G.ear(),at.clone().multiply(new THREE.Matrix4().makeTranslation(s*D.ear[0],D.ear[1],D.ear[2])).multiply(new THREE.Matrix4().makeScale(s,1,1)),2);
  pad();const g=p.build();g.setAttribute('aF',new THREE.Float32BufferAttribute(F,4));return g;}
sheepG.copy(flFar(5));const sheepLo=flFar(1);
/* a whole animal, as a set of joints */
function flWoolly(kind){const D=FL_KINDS[kind],G=D.G,g=new THREE.Group(),M=(q,par)=>{const m=new THREE.Mesh(q,flSkin);m.castShadow=true;m.receiveShadow=true;par.add(m);return m;},r={g,kind,D,legs:[],ears:[],na:new THREE.Vector3(...D.na)};g.rotation.order='YXZ';
  r.trunk=new THREE.Group();r.trunk.rotation.order='YXZ';g.add(r.trunk);r.core=M(G.trunk(),r.trunk);r.wool=flWool(D.coat,D.wool[0]);r.trunk.add(r.wool);r.cut=r.wool.geometry.attributes.aC;
  r.head=new THREE.Group();r.head.rotation.order='YXZ';g.add(r.head);r.skull=new THREE.Group();r.skull.position.set(...D.skull);r.head.add(r.skull);M(G.head(),r.skull);if(D.capW){r.cap=flInst(D.capW(),D.wool[1]);r.skull.add(r.cap);}
  r.lids=M(G.lids(),r.skull);r.lids.position.set(...D.lid).applyMatrix4(D.mx);r.lids.rotation.x=D.lidR;
  for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*D.ear[0],D.ear[1],D.ear[2]);e.scale.x=s;r.skull.add(e);r.ears.push(M(G.ear(),e));}
  r.neck=M(G.neck(),g);r.neckW=flInst(D.neckW(),D.wool[1]);g.add(r.neckW);
  for(const q of D.legs)for(const s of[-1,1]){const h=new THREE.Group();h.rotation.order='YXZ';h.position.set(s*q[0],q[1],q[2]);g.add(h);M(G.thigh(),h);const n=new THREE.Group();n.position.y=-D.knee;h.add(n);M(G.shin(),n);r.legs.push({h,n,x:s*q[0],y:q[1],z:q[2]});}
  flShorn(r,0);flLids(r,0);return r;}
const flSheep=()=>flWoolly('sheep');
/* how much of the fleece is gone: 0, 1, or a list from the shed */
function flShorn(r,k){const a=r.cut.array;if(typeof k==='number')a.fill(k);else a.set(k);r.cut.needsUpdate=true;let n=0;for(const v of a)n+=v;r.bare=n/a.length;r.wool.visible=r.bare<.999;r.neckW.visible=r.bare<.45||!!r.D.keep;}
const flLids=(r,k)=>{r.lids.visible=k>.03;r.lids.scale.set(1,Math.max(.02,k),1);r.lid=k;};
/* the neck goes from the shoulders to wherever the head has got to */
const _fl1=new THREE.Vector3(),_fl2=new THREE.Vector3(),_flY=new THREE.Vector3(0,1,0);
function flNeck(r){r.skull.updateMatrix();r.head.updateMatrix();_fl1.set(0,-.004,0).applyMatrix4(r.skull.matrix).applyMatrix4(r.head.matrix);r.trunk.updateMatrix();_fl2.copy(r.na).applyMatrix4(r.trunk.matrix);const l=_fl1.distanceTo(_fl2);_fl1.sub(_fl2).normalize();for(const m of[r.neck,r.neckW]){if(!m)continue;m.position.copy(_fl2);m.quaternion.setFromUnitVectors(_flY,_fl1);m.scale.set(1,l*1.02,1);}}
/* on its feet. o: gz grazing 0 to 1, turn and nod of the head, ph and amp of its walk, lean towards +x, ear 0 pricked to 1 flat */
function flStand(r,o){const c=r.kind==='cow',D=r.D,hd=D?D.hd:[1.18,-.52],g=o.gz||0,n=Math.sin(FX.time.value*2.2+(o.seed||0))*.05*g;r.head.position.set(0,hd[0]-(D?D.drop:.42)*g-(o.dip||0),hd[1]);r.head.rotation.set(-(D&&D.graze||.95)*g-n+(o.nod||0),o.turn||0,o.tilt||0);
  const a=o.amp||0,p=o.ph||0,L=o.lean||0;r.legs.forEach((q,i)=>{const t=p+(i===0||i===3?0:Math.PI),s=Math.sin(t),k=Math.max(0,Math.cos(t))*a;q.h.position.set(q.x,q.y-(o.dip||0),q.z);q.h.rotation.set(s*.42*a+(i<2?1:-.6)*k*.35,0,-L*.7);q.n.rotation.set((i<2?-1:.8)*k*.75,0,0);});
  r.trunk.position.set(L*.20,Math.abs(Math.sin(p))*a*.012-(o.dip||0),0);r.trunk.rotation.set(0,(o.bend||0)*.10,-L*.42);r.head.position.x+=L*.30;
  const f=o.flick||0;r.ears.forEach((e,i)=>{const w=f&&i===(f>0?1:0)?Math.abs(f):0,k=o.ear||0;e.rotation.set(k*-.5+w*.8,-.35+k*.55,-.10-k*.42+w*.5);});if(r.tail)r.tail.rotation.set(0,0,o.wag||0);flNeck(r);}

/* ---- the Highland cow ---- */
const FC_R=new THREE.Color(.42,.19,.07),FC_R2=new THREE.Color(.60,.32,.12),FC_K=new THREE.Color(.10,.07,.06),FC_H=new THREE.Color(.86,.80,.66);
const fcCoat=(C,x,y,z)=>C.copy(FC_R).lerp(FC_R2,vnoise(x*9+20,y*5+z*7)).multiplyScalar(.74+.40*vnoise(x*26+3,z*26+y*6)),fcHair=(r,k)=>FC_R.clone().lerp(FC_R2,r()).multiplyScalar((k||.72)+.45*r());
const FCG={
  trunk:flGeo(()=>{const p=new Flesh(),b=new GB(),r=mulberry(77),L=1.98,st=[[0,.03,.03,1.10],[.05,.17,.22,1.10],[.16,.31,.37,1.09],[.32,.375,.425,1.06],[.52,.405,.445,1.02],[.72,.39,.43,1.03],[.88,.30,.34,1.07],[.97,.15,.18,1.10],[1,.02,.02,1.10]];body(b,L,st,(C,t,a,x,y)=>fcCoat(C,x,y+t*3,t*2),26,30);p.put(b,new THREE.Matrix4().makeTranslation(0,0,.12));
    const at=t=>{let i=1;while(i<st.length-1&&st[i][0]<t)i++;const a=st[i-1],q=st[i],u=clamp((t-a[0])/(q[0]-a[0]),0,1),e=u*u*(3-2*u);return[1,2,3].map(k=>lerp(a[k],q[k],e));};
    for(let i=0;i<1100;i++){const t=.05+.91*r(),a=(r()+r()-1)*2.25,[rx,ry,cy]=at(t),lo=smooth(.7,1.9,Math.abs(a));flLock(p,[Math.sin(a)*rx*.98,cy+Math.cos(a)*ry*.98,(t-.5)*L+.12],[Math.sin(a)*(.55+.3*lo),Math.cos(a)*.35-.25,.42+(r()-.5)*.5],.17+.18*lo+.11*r(),.0095,fcHair(r),.75+lo*.6,4);}
    return p.build();}),
  head:flGeo(()=>{const p=new Flesh(),b=new GB(),r=mulberry(12),PK=new THREE.Color(.74,.53,.44),D=new THREE.Color(.05,.03,.03),mx=_fkM(0,0,-.16,-.62),at=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(mx).toArray();
    body(b,.62,[[0,.03,.03,-.030],[.03,.085,.075,-.030],[.12,.112,.098,-.026],[.24,.104,.100,-.018],[.42,.116,.122,-.006],[.62,.150,.150,.004],[.80,.160,.158,.006],[.93,.110,.115,.0],[1,.03,.03,0]],(C,t,a,x,y)=>{fcCoat(C,x,y,t*6);C.lerp(PK,smooth(.20,.12,t));},28,34);p.put(b,mx);
    for(const s of[-1,1]){blob(p,at(s*.056,.000,-.288),[.018,.015,.016],D,0,s*.7,s*.4);blob(p,at(s*.136,.050,-.020),[.018,.024,.027],new THREE.Color(.10,.05,.03));blob(p,at(s*.150,.058,-.028),[.005,.005,.005],new THREE.Color(1,1,1));
      p.tube([s*.10,.10,-.02],[s*.36,.12,-.04],.046,.036,12,FC_H);p.tube([s*.36,.12,-.04],[s*.52,.22,-.12],.036,.025,12,FC_H);p.tube([s*.52,.22,-.12],[s*.57,.33,-.155],.025,.014,12,FC_H.clone().lerp(FC_K,.45));p.tube([s*.57,.33,-.155],[s*.585,.41,-.175],.014,.003,10,FC_K,true);for(const q of[[s*.36,.12,-.04,.036],[s*.52,.22,-.12,.025]])blob(p,q.slice(0,3),[q[3],q[3],q[3]],FC_H);
      /* ears, with a proper fringe of their own */
      blob(p,[s*.215,.010,-.005],[.115,.040,.052],FC_R2,0,0,s*-.30);for(let i=0;i<40;i++){const x=.12+.19*r();flLock(p,[s*x,.022-(x-.12)*.30,-.005+(r()-.5)*.07],[s*.45,-.55,(r()-.5)*.5],.12+.08*r(),.0085,FC_R2.clone().multiplyScalar(.75+.45*r()),.9);}}
    for(const s of[-1,1])p.tube(at(s*.075,-.088,-.225),at(s*.020,-.095,-.285),.003,.003,4,D);
    for(let i=0;i<100;i++){const a=r()*6.28,z=-.02+.22*r();flLock(p,[Math.sin(a)*.13,-.02+Math.cos(a)*.10,z],[Math.sin(a)*.4,-.4,.3],.14+.08*r(),.010,fcHair(r),.8);}return p.build();}),
  /* the fringe is on its own, so it can be pushed about */
  fringe:flGeo(()=>{const p=new Flesh(),r=mulberry(31);for(let i=0;i<260;i++){const a=(r()+r()-1)*2.2;const z=.15-.22*r();flLock(p,[Math.sin(a)*.125,.02+.180*Math.cos(a*.6)*Math.sqrt(Math.max(.2,1-((z-.0)/.24)**2)),z],[Math.sin(a)*.8,.05,-Math.cos(a)*.8],.17+.08*r(),.0085,FC_R2.clone().lerp(new THREE.Color(.78,.48,.20),r()*.5).multiplyScalar(.70+.42*r()),.8,4);}for(let i=0;i<260;i++){const a=(r()+r()-1)*1.5,q=r(),k=Math.cos(a);flLock(p,[Math.sin(a)*(.10+.05*q),.150-.030*q-.05*(1-k),-.02-.13*q*k],[Math.sin(a)*.62+(r()-.5)*.16,.02-.30*q,-k*.95-.1],.25+.13*r(),.0085,FC_R2.clone().lerp(new THREE.Color(.78,.48,.20),r()*.6).multiplyScalar(.72+.42*r()),.62,5);}return p.build();}),
  lids:flGeo(()=>{const p=new Flesh();for(const s of[-1,1])blob(p,[s*.1365,-.027,0],[.0215,.029,.031],FC_R.clone().multiplyScalar(1.05));return p.build();}),
  thigh:flGeo(()=>{const p=new Flesh(),r=mulberry(4);p.tube([0,.10,0],[0,-.36,0],.115,.078,12,FC_R);for(let i=0;i<50;i++){const a=r()*6.28,y=.05-.34*r();flLock(p,[Math.sin(a)*.09,y,Math.cos(a)*.09],[Math.sin(a)*.4,-.8,Math.cos(a)*.4],.16+.08*r(),.010,fcHair(r),.6);}return p.build();}),
  shin:flGeo(()=>{const p=new Flesh(),r=mulberry(5);p.tube([0,0,0],[0,-.29,0],.076,.056,12,FC_R);for(let i=0;i<36;i++){const a=r()*6.28,y=-.02-.20*r();flLock(p,[Math.sin(a)*.062,y,Math.cos(a)*.062],[Math.sin(a)*.35,-.9,Math.cos(a)*.35],.11+.04*r(),.009,fcHair(r,.6),.3);}p.tube([0,-.285,-.005],[0,-.36,-.012],.062,.078,12,FC_K,true);return p.build();}),
  tail:flGeo(()=>{const p=new Flesh(),r=mulberry(6);p.tube([0,0,0],[0,-.60,.06],.032,.020,8,FC_R);for(let i=0;i<44;i++)flLock(p,[(r()-.5)*.03,-.50-.10*r(),.055+(r()-.5)*.03],[(r()-.5)*.4,-1,(r()-.5)*.4],.18+.10*r(),.009,FC_R.clone().multiplyScalar(.45+.5*r()),.2);return p.build();}),
  neck:flGeo(()=>{const p=new Flesh(),r=mulberry(8);p.tube([0,-.2,0],[0,1,0],.285,.150,18,FC_R);for(let i=0;i<240;i++){const a=r()*6.28,v=r(),R=lerp(.25,.15,v);flLock(p,[Math.sin(a)*R,v,Math.cos(a)*R],[Math.sin(a)*.6,-.5,Math.cos(a)*.6],.22+.12*r(),.0090,fcHair(r),.8,4);}return p.build();})};
function flCow(){const g=new THREE.Group(),M=(q,par)=>{const m=new THREE.Mesh(q,flSkin);m.castShadow=true;m.receiveShadow=true;par.add(m);return m;},r={g,kind:'cow',legs:[],ears:[],na:new THREE.Vector3(0,1.13,-.56)};g.rotation.order='YXZ';
  r.trunk=new THREE.Group();r.trunk.rotation.order='YXZ';g.add(r.trunk);M(FCG.trunk(),r.trunk);r.head=new THREE.Group();r.head.rotation.order='YXZ';g.add(r.head);r.skull=new THREE.Group();r.skull.position.set(0,.14,-.30);r.head.add(r.skull);M(FCG.head(),r.skull);r.fringe=M(FCG.fringe(),r.skull);
  r.lids=M(FCG.lids(),r.skull);r.lids.position.set(0,.077,-.020).applyMatrix4(_fkM(0,0,-.16,-.62));r.lids.rotation.x=-.62;
  r.neck=M(FCG.neck(),g);for(const z of[-.42,.62])for(const s of[-1,1]){const h=new THREE.Group();h.rotation.order='YXZ';h.position.set(s*.22,.72,z);g.add(h);M(FCG.thigh(),h);const n=new THREE.Group();n.position.y=-.36;h.add(n);M(FCG.shin(),n);r.legs.push({h,n,x:s*.22,y:.72,z});}
  r.tail=new THREE.Group();r.tail.position.set(0,1.22,1.05);r.trunk.add(r.tail);M(FCG.tail(),r.tail);flLids(r,0);return r;}

/* ---- an alpaca: a small camel's idea of a sheep. Everything it has is in the same list as the sheep's ---- */
const FA_C=new THREE.Color(.50,.33,.20),FA_F=new THREE.Color(.66,.47,.31),FA_D=new THREE.Color(.16,.11,.085),FA_P=new THREE.Color(.70,.54,.40);
const FL_ALP=flCoat([[.44,.99,.02,.02],[.425,.99,.090,.100],[.37,.97,.140,.160],[.25,.95,.165,.190],[.08,.94,.175,.200],[-.10,.94,.172,.205],[-.23,.955,.150,.195],[-.31,.985,.115,.160],[-.36,1.01,.075,.110]],{deep:.128,bone:.020});
const FAG={
  trunk:flGeo(()=>flTrunkGeo(FL_ALP,FA_P,p=>{flBall(p,[0,1.00,.46],[.035,.095,.035],FA_P,-.5);})),
  head:flGeo(()=>{const p=new Flesh(),b=new GB(),mx=_fkM(0,0,-.070,-.20),mz=new THREE.Color(.24,.16,.12);body(b,.250,[[0,.004,.004,-.020],[.02,.022,.022,-.020],[.08,.034,.036,-.018],[.20,.038,.042,-.014],[.38,.046,.054,-.006],[.58,.060,.070,.002],[.76,.066,.074,.004],[.90,.056,.062,.002],[1,.02,.02,0]],(C,t,a,x,y)=>{C.copy(FA_F).lerp(mz,smooth(.24,.05,t)).multiplyScalar(.9+.2*vnoise(x*40+9,t*20+y*30));},24,28);p.put(b,mx);const at=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(mx).toArray(),K=new THREE.Color(.015,.012,.012);
    for(const s of[-1,1]){blob(p,at(s*.0505,.018,-.010),[.0150,.0185,.0205],K);blob(p,at(s*.0635,.0255,-.0165),[.0030,.0030,.0030],new THREE.Color(1,1,1));blob(p,at(s*.0605,.012,-.0010),[.0016,.0016,.0016],new THREE.Color(.8,.8,.8));blob(p,at(s*.0165,.002,-.1180),[.0055,.0040,.0065],K,0,s*.6,s*.5);/* lashes for days */for(let k=0;k<7;k++)p.tube(at(s*.0600,.0330-.0012*Math.abs(k-3),-.024+k*.0045),at(s*.0790,.0360+.002*(3-Math.abs(k-3)),-.030+k*.0065),.0010,.0004,3,K);}
    p.tube(at(0,-.004,-.1245),at(0,-.022,-.1240),.0016,.0016,4,K);for(const s of[-1,1])p.tube(at(0,-.022,-.1240),at(s*.026,-.030,-.092),.0016,.0014,4,K);return p.build();}),
  lids:flGeo(()=>{const p=new Flesh();for(const s of[-1,1])p.geo(new THREE.SphereGeometry(1,14,10),C=>C.copy(FA_F).multiplyScalar(.86),new THREE.Matrix4().makeScale(.0175,.0205,.0225).setPosition(s*.0508,-.0195,0));return p.build();}),
  /* bananas */
  ear:flGeo(()=>{const p=new Flesh();blob(p,[.024,.072,-.006],[.021,.080,.013],FA_F,-.12,0,-.16);blob(p,[.026,.074,-.0135],[.0125,.060,.010],FA_D,-.12,0,-.16);return p.build();}),
  thigh:flGeo(()=>{const p=new Flesh();p.tube([0,.06,0],[0,-.14,0],.062,.040,10,FA_P);p.tube([0,-.14,0],[0,-.38,0],.040,.026,10,FA_F);blob(p,[0,-.38,0],[.028,.032,.030],FA_F);return p.build();}),
  shin:flGeo(()=>{const p=new Flesh();p.tube([0,0,0],[0,-.37,0],.026,.019,9,FA_F);blob(p,[0,-.375,-.003],[.022,.018,.026],FA_F);for(const s of[-1,1])p.tube([s*.011,-.380,-.006],[s*.013,-.435,-.018],.0145,.0165,8,FA_D,true);for(let i=0;i<26;i++){const a=i*2.4,y=-.03-.24*(i*.618%1);flLock(p,[Math.sin(a)*.022,y,Math.cos(a)*.022],[Math.sin(a)*.5,-.8,Math.cos(a)*.5],.085,.0085,FA_C.clone().lerp(FA_F,i*.37%1),.3,2);}return p.build();}),
  neck:flGeo(()=>{const p=new Flesh();[[-.18,.115],[.05,.092],[.30,.066],[.65,.054],[1.03,.050]].forEach(([y,r],i,a)=>{if(i)p.tube([0,a[i-1][0],0],[0,y,0],a[i-1][1],r,18,FA_P);});return p.build();})};
FL_KINDS.alpaca={coat:FL_ALP,G:FAG,wool:flWoolSet({deep:[.30,.19,.115],tip:[.68,.475,.30],inn:[.90,.78,.62],curl:.72}),neckW:flGeo(()=>flSleeve(.098,.060,.080)),capW:flGeo(()=>flCap(.050,.040,.055,.058,.012,.080)),
  na:[0,1.02,-.29],hd:[1.03,-.27],skull:[0,.52,-.17],lid:[0,.0375,-.010],mx:_fkM(0,0,-.070,-.20),lidR:-.20,ear:[.028,.062,.004],legs:[[.095,.815,-.22],[.10,.815,.26]],knee:.38,drop:.05,graze:1.85};
/* the same animal in another coat (js/alpacas.js): o.f its face and legs, o.m its muzzle, o.p its skin under the wool, o.tip, deep and inn the wool, o.pat the colour
   of its patches if it has any. flSpots says where they are, 0 to 1: the same sum as in the wool, on the same metres round and along */
const flSpots=(x,y)=>smooth(.42,.62,Math.sin(x*7+1.3+1.1*Math.sin(y*5.3))+Math.sin(y*8.1+.6+1.3*Math.sin(x*6.1)));
function flAlpKind(o){const F=o.f,M=o.m,P_=o.p,rec=(f,K)=>flGeo(()=>{const g=f().clone(),c=g.attributes.color=g.attributes.color.clone(),q=g.attributes.position;for(let i=0;i<c.count;i++){const r=c.getX(i),b=c.getZ(i);if(r<.16||r<b*1.15)continue;const a=smooth(.17,.23,r),d=smooth(.27,.42,r),t=r/(K===P_?.70:.66),pt=o.pat&&o.spot?o.spot(q.getX(i),q.getY(i),q.getZ(i),K):0;const v=[0,1,2].map(k=>lerp(lerp([r,c.getY(i),b][k],M[k],a),(pt?lerp(K[k],o.pat[k],pt):K[k])*t,d));c.setXYZ(i,...v);}return g;}),B=FL_KINDS.alpaca,G=B.G;
  /* keep: the clippers stop at the shoulders, and the neck stays fluffy like the head and the socks */
  return{...B,keep:1,G:{trunk:flGeo(()=>{const C=new THREE.Color(...P_),g=flTrunkGeo(FL_ALP,C,p=>flBall(p,[0,1.00,.46],[.035,.095,.035],C,-.5));if(o.pat){const u=g.attributes.aU,c=g.attributes.color;for(let i=0;i<c.count;i++){const k=u.getZ(i)?flSpots(u.getX(i),u.getY(i))*.85:0;c.setXYZ(i,lerp(c.getX(i),o.pat[0]*1.15,k),lerp(c.getY(i),o.pat[1]*1.15,k),lerp(c.getZ(i),o.pat[2]*1.15,k));}}return g;}),
    head:rec(G.head,F),lids:rec(G.lids,F),ear:rec(G.ear,F),thigh:rec(G.thigh,F),shin:rec(G.shin,F),neck:rec(G.neck,P_)},wool:flWoolSet({deep:o.deep,tip:o.tip,inn:o.inn,curl:.72,pat:o.pat})};}
/* and one for a distance, with its wool or without: the sheep's trick of marking what turns with the head */
function flAlpLo(bare){const C=FL_ALP,p=new GB(),r=mulberry(6),n=12,m=12,wool=(c,x,y,z)=>c.copy(bare?FA_P:FA_F).multiplyScalar(.82+.26*vnoise(x*13+40,z*13+y*9));const k0=p.k,c0=new THREE.Color();
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2-Math.PI,q=C.pt(a,j/m,bare?0:.075*Math.sin(Math.PI*Math.min(1,j/m+.12)));wool(c0,...q);p.v(...q,...C.norm(a,j/m),c0);if(i&&j){const o=k0+j*(n+1)+i,e=n+1;p.i.push(o-e-1,o-e,o-1,o-e,o,o-1);}}
  if(!bare)for(let i=0;i<20;i++){const a=(r()-.5)*4,v=.1+.8*r();p.geo(new THREE.SphereGeometry(.085,8,5),wool,new THREE.Matrix4().setPosition(...C.pt(a,v,.005)));}
  const h0=p.k,N0=[0,1.02,-.29],N1=[0,1.52,-.43];for(let i=0;i<5;i++){const q=t=>[0,lerp(N0[1]-.05,N1[1],t),lerp(N0[2]+.06,N1[2],t)],w=t=>bare?lerp(.090,.052,Math.min(1,t*1.6)):lerp(.150,.098,t);p.tube(q(i/5),q((i+1)/5),w(i/5),w((i+1)/5),9,bare?FA_P:FA_F);}
  blob(p,[0,1.545,-.515],[.062,.070,.105],FA_F,.2);blob(p,[0,1.505,-.60],[.036,.038,.045],new THREE.Color(.24,.16,.12));blob(p,[0,1.625,-.455],bare?[.075,.060,.080]:[.085,.075,.090],FA_C);for(const s of[-1,1]){blob(p,[s*.040,1.68,-.43],[.018,.070,.018],FA_F,.1,0,s*-.15);blob(p,[s*.054,1.56,-.535],[.012,.015,.016],FA_D);}const h1=p.k;
  for(const s of[-1,1])for(const z of[-.22,.26])p.tube([s*.098,.86,z],[s*.098,0,z],bare?.046:.066,.026,7,bare?FA_F:FA_C);const G=p.build(),N=G.attributes.normal.array;for(let i=h0*3;i<h1*3;i++)N[i]*=2;return G;}
const alpLoG=flGeo(()=>flAlpLo(false)),alpLoBareG=flGeo(()=>flAlpLo(true)),alpLoMat=grazer('grazeA',1.03,-.27,-.36,1.85,.05,true);
