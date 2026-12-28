/* ---------- Isenhalm: everything that's alive ----------
   Fetched last of the country's scripts. The bodies are carved the way Tortanya's are (js/ttwild.js, which this country fetches as well); the coat and
   what moves are its own, because a bear stands up and a fox sits down.
     isFur, isWant  the coat with its joints, and the carving. TWK.isbear, iscub, iswalrus, isfox: used through twPut like any other
     ISBR           the bear: a round she walks by the shared clock (isBearAt(t)), and what she does about you on top of that. Never hurts anybody
     ISSEALS, ISWAL the edge of the ice, and the committee
     ISFOX          Thursday. Each rider has their own, and it's the same fox
     ISNAR, ISPET   narwhals off the shore, and white birds round the mountain
     ISBSEEN        what goes in the wildlife book, and only once you've been: localStorage 'lm-isb'
   Nose along -z, feet on y 0, metres. */
const ISBSEEN={isbear:['A polar bear and her cubs',340],iswalrus:['Walruses',150],isfox:['An arctic fox',75],isnarwhal:['Narwhals',380],isgull:['Ivory gulls',190]};
const isbT=()=>W.day*960+W.hour*40,isbH=(i,j)=>hash2(i*29+11,j*13+5);

/* ================= the coat, and the joints ================= */
/* as twFur, with: iE.y the whole front of it lifted about the hips (aL.y says how much of it goes), iE.z the front legs hanging back, iE.w the back legs folded up */
const ISPAT={
  bear:`float n=vn(vFO.zy*vec2(3.1,4.3)+vFO.x*2.);c=mix(vA.rgb,vB.rgb,clamp(vK.x*(.75+.5*n),0.,1.));c=mix(c,vec3(.93,.90,.82),clamp(vK.y*vB.w,0.,1.));
    float px=length(fwidth(vFO)),g=smoothstep(.030,.004,px*uHn.w);vec3 w=abs(vFN);w/=w.x+w.y+w.z;float q=uHn.w*13.,r=uHn.w*1.5;
    float s=w.x*vn(vec2((vFO.y+vFO.z*.55)*q,(vFO.z-vFO.y*.6)*r))+w.y*vn(vec2(vFO.x*q,vFO.z*r))+w.z*vn(vec2(vFO.x*q,vFO.y*r)),l=vn(vFO.zy*uHn.w*2.2+vFO.x*uHn.w*3.);
    c*=1.+uRf.x*((s-.5)*1.1*g+(l-.5)*.55*smoothstep(.12,.02,px*uHn.w));c=mix(c,c*vec3(1.04,.97,.86),smoothstep(.55,.8,n)*.5);`,
  walrus:`float an=atan(vFO.x,vFO.y-.55),px=length(fwidth(vFO)),g=smoothstep(.05,.008,px),n=vn(vFO.zy*3.+vFO.x*2.),m=vn(vFO.xz*7.+vFO.y*5.);vec2 u=vec2(vFO.z*15.+n*3.,an*3.1+m*1.6);
    float a=abs(vn(u)-.5)*2.,b=abs(vn(u*vec2(2.3,3.1)+9.)-.5)*2.;c=mix(vA.rgb,vB.rgb,clamp(vK.x*.8+(n-.45)*.7,0.,1.));c=mix(c,c*1.28+vec3(.02,.005,.0),smoothstep(.55,.85,m)*.5);
    c*=mix(1.,mix(.74,1.03,smoothstep(.0,.13,a)),(1.-vK.y)*mix(.35,1.,g)*smoothstep(.35,.6,m+.25));c*=mix(1.,mix(.80,1.04,smoothstep(.0,.30,b)),g);c=mix(c,vec3(.74,.55,.43)*(.8+.4*vn(vFO.xy*26.)),clamp(vK.y*vB.w,0.,1.));`};
const isFur=(key,o)=>{const U=new THREE.MeshPhongMaterial({vertexColors:true,specular:o.spec||0x14120f,shininess:o.gloss||14,side:THREE.DoubleSide}),v4=(a,b,c,d)=>({value:new THREE.Vector4(a||0,b||0,c||0,d||0)}),T=o.tail||[0,0,0,1],E=o.ear||[0,0,0,0],G=TWGAIT[o.gait||'walk'];
 return worldFX(U,{key:'isb'+o.pat,uniforms:{uPv:v4(o.py,o.pz,o.hip||.1,o.knee||.05),uLz:v4(o.fz,o.bz,T[0],T[1]),uTk:v4(o.rear[0],o.rear[1],E[0],E[1]),uMi:v4(o.eye,E[2],T[2],T[3]),uHn:v4(o.breath||.010,o.bh||.8,E[3],o.grain||60),uGt:v4(...G),uRf:v4(o.rough===undefined?.2:o.rough,0)},
  vert:'attribute vec4 aK,aM,aL,iA,iB,iC,iD,iE;uniform vec4 uPv,uLz,uTk,uMi,uHn,uGt;varying vec3 vCl,vFO,vFN;varying vec4 vK,vA,vB;\n#define TWR(p,n,py,pz,a) {float c_=cos(a),s_=sin(a);vec2 d_=vec2(p.y-(py),p.z-(pz));p.y=(py)+c_*d_.x-s_*d_.y;p.z=(pz)+s_*d_.x+c_*d_.y;d_=n.yz;n.y=c_*d_.x-s_*d_.y;n.z=s_*d_.x+c_*d_.y;}\n',
  vertMain:`{float ph=iA.x;vec3 nn=objectNormal;vFO=position;vFN=objectNormal;vCl=color;vK=aK;vA=iC;vB=iD;
   if(aK.w>.5)transformed.x-=sign(position.x)*uMi.x*2.4*iA.w;
   if(abs(aM.z)>.01){float s=sign(aM.z),a=(iB.z+uMi.y*step(.95,sin(uTime*.8+ph*5.+s))*sin(uTime*29.))*abs(aM.z),c=cos(a),q=sin(a)*s;vec2 d=transformed.xz-vec2(s*uTk.z,uTk.w);transformed.xz=vec2(s*uTk.z+d.x*c+d.y*q,uTk.w+d.y*c-d.x*q);nn.xz=vec2(nn.x*c+nn.z*q,nn.z*c-nn.x*q);}
   if(aM.w>.01){float i=aL.x,p=iB.y+(i<.5?uGt.x:i<1.5?uGt.y:i<2.5?uGt.z:uGt.w),z0=i<1.5?uLz.x:uLz.y,f=i<1.5?iE.z:0.,a=(iB.x*sin(p)-f)*aM.w,b=(-iB.x*1.75*max(0.,cos(p))-f*.35)*smoothstep(uPv.w+uPv.z*.07,uPv.w-uPv.z*.07,position.y)*aM.w,F=i<1.5?0.:iE.w;TWR(transformed,nn,uPv.w,z0,b);TWR(transformed,nn,uPv.z,z0,a);
     if(F>.001){float u=clamp((position.y/uPv.z-.17)/.83,0.,1.),w=smoothstep(0.,.6,aM.w);transformed.y+=F*(1.-u)*w;transformed.z-=F*(sin(u*3.1416)*.95+(1.-u)*.25)*w;transformed.x+=sign(position.x)*F*sin(u*3.1416)*.35*w;}}
   {float w=(1.-aM.w),q=sin(uTime*1.5+ph)*uHn.x*w*(1.-aM.x)*smoothstep(0.,uHn.y,position.y+.15);transformed.xy+=nn.xy*q;
     /* the roll in its walk */float r=sin(iB.y)*iB.x*.16*w*(1.-.55*aM.x),y0=uPv.z;vec2 d=vec2(transformed.x,transformed.y-y0);transformed.x=d.x-r*d.y+r*uPv.z*.10;transformed.y=y0+d.y+r*d.x;transformed.y+=(abs(sin(iB.y))-.5)*iB.x*uPv.z*.05;}
   if(aM.y>.01){float a=-iE.x*min(1.,aM.y*3.);TWR(transformed,nn,uLz.z,uLz.w,a);transformed.x+=aM.y*uMi.z*(sin(uTime*uMi.w+ph)+.6*sin(uTime*uMi.w*.43+ph*2.));}
   if(aM.x>.005){float a=-iA.z*aM.x,t=(iA.y+.05*sin(uTime*.33+ph))*aM.x,c=cos(t),q=sin(t);TWR(transformed,nn,uPv.x,uPv.y,a);float x=transformed.x,z=transformed.z-uPv.y;transformed.x=x*c+z*q;transformed.z=uPv.y-x*q+z*c;x=nn.x;z=nn.z;nn.x=x*c+z*q;nn.z=z*c-x*q;}
   if(aL.y>.002){float a=iE.y*aL.y;TWR(transformed,nn,uTk.x,uTk.y,a);}
   vNormal=normalize(normalMatrix*(mat3(instanceMatrix)*nn));}`,
  frag:'uniform vec4 uHn,uRf;varying vec3 vCl,vFO,vFN;varying vec4 vK,vA,vB;',
  color:`{vec3 c;if(vK.z>.5)c=vCl;else{${ISPAT[o.pat]}}diffuseColor.rgb=c;}`,noFlip:1,emissive:`totalEmissiveRadiance+=diffuseColor.rgb*${(o.lift||0).toFixed(2)}*pow(1.-uNight*.92,2.);`});};
/* fur that stands up off the skin: a blade a tuft, rooted at one of the skin's own corners, so it's the same colour and goes where that goes.
   fur(x,y,z,nx,ny,nz,h,l,t,o): o = [how long, how wide, dx, dy, dz, how much it stands up] */
function isTuft(g,N,fur){const A=g.attributes,n0=A.position.count,out={},I=Array.from(g.index.array),r=mulberry(77),o=[0,0,0,0,0,0],F={},p=A.position.array,q=A.normal.array,K=A.aK.array,M=A.aM.array;let k=n0;for(const a in A){F[a]=Array.from(A[a].array);}
  for(let c=0;c<N;c++){const i=Math.floor(r()*n0);if(K[i*4+2]>.5)continue;const x=p[i*3],y=p[i*3+1],z=p[i*3+2],nx=q[i*3],ny=q[i*3+1],nz=q[i*3+2];o[0]=0;fur(x,y,z,nx,ny,nz,M[i*4],M[i*4+3],M[i*4+1],o);if(o[0]<=0)continue;
    let dx=o[2]+(r()-.5)*.5,dy=o[3]+(r()-.5)*.4,dz=o[4]+(r()-.5)*.4;const u=dx*nx+dy*ny+dz*nz;dx+=nx*(o[5]-u);dy+=ny*(o[5]-u);dz+=nz*(o[5]-u);const l=Math.hypot(dx,dy,dz)||1,L=o[0]*(.7+.6*r())/l,sx=ny*dz-nz*dy,sy=nz*dx-nx*dz,sz=nx*dy-ny*dx,sl=(Math.hypot(sx,sy,sz)||1)/o[1],e=.25*o[1];
    const P_=[[x-nx*e+sx/sl,y-ny*e+sy/sl,z-nz*e+sz/sl],[x-nx*e-sx/sl,y-ny*e-sy/sl,z-nz*e-sz/sl],[x+dx*L,y+dy*L,z+dz*L]],j=(r()-.5)*.16;
    for(const v of P_){for(const a in A){if(a==='position')F.position.push(...v);else{const s=A[a].itemSize,B=A[a].array;for(let w=0;w<s;w++)F[a].push(a==='aK'&&!w?Math.max(0,B[i*s]+j):B[i*s+w]);}}}I.push(k,k+1,k+2);k+=3;}
  for(const a in A)out[a]=[new Float32Array(F[a]),A[a].itemSize];return twGeo(out,I);}
/* carved a slice at a time, when one's first wanted, like the others */
function isWant(k){const K=TWK[k];if(K.im||K.it)return K.im;K.it=(function*(){const D=K.mk();yield;let g=yield*twSkin(D.s,D.S,D.paint);const L=g.attributes.aL.array,M=g.attributes.aM.array,p=g.attributes.position.array;for(let i=0;i<L.length/4;i++)L[i*4+1]=D.k(p[i*3],p[i*3+1],p[i*3+2],M[i*4+3],L[i*4],M[i*4]);yield;
  const m=yield*twLess(g,D.S*(D.l1||2.1)),f=yield*twLess(g,D.S*4.6),mat=isFur(k,D.o);yield;if(D.fur){g=isTuft(g,D.fn,D.fur);yield;}K.tri=[g,m,f].map(g=>g.index.count/3);K.im=[g,m,f].map((g,i)=>twInst(g,mat,K.n[i],i<2));K.it=null;})();TWQ.push(K);return null;}
{const f=twWant;twWant=k=>TWK[k].is?isWant(k):f(k);}

/* ================= shapes ================= */
/* out to where the skin is, sideways from the middle, so that an eye's never left inside */
const isOut=(s,c,d)=>{const e=Math.sign(c[0])||1;let x=.6;while(x>.002&&dogDist(s.O,x*e,c[1],c[2])>(d||0))x-=.002;return[x*e,c[1],c[2]];};
/* the bear. cub: the same, with everything important left out and the ears left in */
function isBear(cub){const s=new TwSoft(),H=cub?.72:.86,K=cub?.36:.42,q=cub?.93:1;
  s.on({}).egg([0,.99,-.40],[.385,.42,.47],.18).egg([0,.93,.12],[.440*(cub?1.02:1),.45,.62],.24).egg([0,1.02,.58],[.400,.420,.45],.20).egg([0,1.22,-.38],[.260,.225,.36],.20).egg([0,1.17,.10],[.27,.22,.50],.2);
  if(cub)s.egg([0,.80,.10],[.36,.34,.52],.2);
  twLegs(s,{H,K,x:.225,f:-.50,b:.68,r:cub?.118:.120,ank:1.0,th:2.05,sh:2.0,ft:.095,hock:.07,back:.03,paw:1});
  for(const f of[0,1])for(const e of[-1,1]){const leg=f*2+(e>0?1:0),x=e*.225,z=f?.68+.026:-.50;s.on({l:1,leg}).egg([x,.062,z-.105],[.132,.066,.170],.05);
    s.bit({l:1,leg},p=>{for(let i=-2;i<=2;i++){const u=i*.046,b=z-.245+Math.abs(i)*.013;p.tube([x+u,.052,b],[x+u*1.12,.014,b-.052],.013,.003,5,0x1c1815,true);}});}
  /* the neck: a long way to go before there's a face */
  const ny=cub?1.10:1.10,hz=cub?-1.13:-1.44,hy=cub?1.27:1.215;
  s.on({h:.30}).limb([0,ny,-.62],[0,lerp(ny,hy,.5),lerp(-.62,hz,.55)],.325*q,.232,.18);s.on({h:.75}).limb([0,lerp(ny,hy,.5),lerp(-.62,hz,.55)],[0,hy-.01,hz+.10],.228,.166,.12);
  const h=cub?1.10:1,E=(x,y,z)=>[x*h,hy+y*h,hz+z*h],R=(a,b,c)=>[a*h,b*h,c*h];
  s.on({h:1}).egg(E(0,.0,0),R(.150,.138,.205),.08).egg(E(0,.052,-.07),R(.110,.085,.160),.07).limb(E(0,-.018,-.13),E(0,-.062,cub?-.300:-.372),.108*h,.073*h,.06).egg(E(0,-.040,cub?-.315:-.392),R(.058,.052,.055),.03);
  s.on({h:1}).limb(E(0,-.085,-.08),E(0,-.112,cub?-.255:-.325),.074*h,.043*h,.03);for(const e of[-1,1])s.on({h:1}).egg(E(e*.092,-.035,.0),R(.070,.085,.115),.06);
  for(const e of[-1,1]){const w=cub?1.22:1;s.on({h:1,e:e*.6}).egg(E(e*.118,.118,.075),R(.062*w,.066*w,.034),.022);s.on({h:1,e:e*.6,d:1}).egg(E(e*.121,.118,.050),R(.036*w,.040*w,.013),.008);
    {const q=isOut(s,E(e*.09,.040,-.165),-.008);s.bit({h:1},p=>{twE(p,q,[.0165*h,.021*h,.024*h],0x0b0706);twE(p,[q[0]+e*.0135*h,q[1]+.008*h,q[2]-.010*h],[.0045*h,.005*h,.005*h],0xffffff);},{lid:1});}
    s.bit({h:1},p=>{/* the lips: one dark line, and a corner to it */const L=cub?[[.0,-.098,-.362],[.034,-.100,-.330],[.058,-.092,-.250],[.078,-.080,-.175]]:[[.0,-.098,-.440],[.036,-.102,-.405],[.060,-.096,-.300],[.082,-.082,-.200]];const Q=L.map((q,i)=>i?isOut(s,E(e*q[0],q[1]+.012,q[2]),.001):E(...q));for(let i=1;i<4;i++)p.tube(Q[i-1],Q[i],.0055*h,(i===3?.0025:.0055)*h,5,0x17120f);
      const z=cub?-.372:-.448;twE(p,E(e*.020,-.030,z-.010),R(.0085,.0095,.010),0x000000);});}
  s.bit({h:1},p=>{const z=cub?-.362:-.440;twE(p,E(0,-.026,z),R(.041,.031,.026),0x0e0c0c);twE(p,E(0,-.013,z+.012),R(.036,.022,.030),0x161313);twE(p,E(-.010,-.012,z-.020),R(.010,.006,.006),0x4a4a50);p.tube(E(0,-.050,z-.008),E(0,-.092,z+.004),.006*h,.005*h,5,0x17120f);});
  s.on({t:.8}).limb([0,1.13,1.00],[0,1.02,1.085],.085,.050,.05);
  return{s,S:cub?.060:.048,l1:1.9,fn:cub?1700:3000,o:{pat:'bear',py:1.12,pz:-.66,hip:H,knee:K,fz:-.50,bz:.68,rear:[.80,.66],tail:[1.12,1.0,.02,1.3],ear:[.10*h,hz+.09,.5,0],eye:.018*h,grain:9,rough:.62,lift:.20,breath:.012,bh:.9},
   fur(x,y,z,nx,ny,nz,h,l,t,o){const face=h>.95?smooth(hz-.02,hz+.14,z):1;let L=.095*lerp(.12,1,face);if(y<.17)L=.03;else if(l>.5)L=.075;if(ny<-.3&&l<.4)L*=1.55;if(h>.55&&y>hy+.06&&z<hz+.22)L=.022;if(h>.95&&z<hz-.18)L=0;o[0]=L;o[1]=L*.34;o[2]=nx*.2;o[3]=-.75;o[4]=.75;o[5]=.30;},
   k:(x,y,z,l,leg)=>l>.05&&leg>1.5?0:lerp(smooth(.95,.10,z),1,l>.5&&leg<1.5?1:0),
   paint(x,y,z,nx,ny,nz,m,out){const under=smooth(.10,-.75,ny),muz=m.h>.9?smooth(hz-.12*h,hz-.34*h,z):0;let d=.10+under*.60+(m.l>.5?.18*smooth(.6,.1,y)+(nx*x<0?.30:0):0)+(m.h>.3&&m.h<.9?.12:0);d+=muz*.30+m.d*.95;if(m.h>.95){const ex=Math.hypot((Math.abs(x)-.088*h)*1.0,y-hy-.034*h,z-hz+.158*h);d+=.75*smooth(.050*h,.018*h,ex);}out[0]=clamp(d,0,1.3);out[1]=smooth(.35,.95,ny)*.55*(1-muz);}};}
/* a walrus: a sleeping bag with a chairman in it */
function isWalrus(){const s=new TwSoft(),r=mulberry(61);
  s.on({}).egg([0,.54,.20],[.76,.57,1.05],.22).egg([0,.66,-.48],[.72,.66,.66],.24).limb([0,.46,.95],[0,.25,1.66],.48,.21,.2);
  s.on({h:.22}).limb([0,.80,-.66],[0,1.06,-1.00],.55,.44,.2);s.on({h:.7}).limb([0,1.02,-.96],[0,1.22,-1.18],.42,.32,.16);
  /* rolls, round the neck and under the chin */
  s.on({h:.16}).egg([0,.70,-.92],[.52,.20,.26],.09,.5);s.on({h:.45}).egg([0,.95,-1.17],[.38,.13,.19],.06,.5);s.on({h:.3}).egg([0,1.31,-.80],[.36,.10,.12],.07,.7);s.on({h:.6}).egg([0,1.42,-1.02],[.27,.08,.10],.06,.7);
  s.on({h:1}).egg([0,1.33,-1.28],[.235,.215,.27],.10).egg([0,1.36,-1.40],[.185,.150,.17],.08);
  for(const e of[-1,1]){s.on({h:1,w:1.3}).egg([e*.105,1.225,-1.545],[.142,.128,.132],.035);s.on({h:1}).egg([e*.165,1.375,-1.40],[.060,.045,.070],.04);{const q=isOut(s,[e*.2,1.385,-1.43],-.010);s.on({h:1,d:.6}).egg([q[0]-e*.012,q[1]+.034,q[2]+.01],[.030,.020,.050],.02).egg([q[0]-e*.012,q[1]-.036,q[2]+.01],[.028,.016,.046],.02);s.bit({h:1},p=>{twE(p,q,[.022,.026,.029],0x120907);twE(p,[q[0]+e*.017,q[1]+.010,q[2]-.012],[.006,.007,.007],0xffffff);},{lid:1});}
    s.bit({h:1},p=>{twE(p,[e*.038,1.345,-1.572],[.017,.011,.012],0x140b08,.5,0,e*.5);
      const T=[[.092,1.16,-1.575],[.112,.98,-1.625],[.124,.80,-1.620],[.118,.61,-1.565]],R=[.042,.039,.031,.012],I=new THREE.Color(1.55,1.47,1.24),Y=new THREE.Color(1.15,.98,.68);const C=dmSoftCurve(T,R,3);for(let i=1;i<C.length;i++)p.tube([e*C[i-1][0][0],C[i-1][0][1]+.012,C[i-1][0][2]],[e*C[i][0][0],C[i][0][1]-(i<C.length-1?.004:0),C[i][0][2]],C[i-1][1],C[i][1],9,Y.clone().lerp(I,Math.min(1,i/4)),i===C.length-1);
      /* whiskers: four hundred of them on a real one */for(let i=0;i<62;i++){const a=r()*2.5-1.25,b=r()*1.9-1.05,n=[e*.10*0+Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b)],q=[e*.105+n[0]*.138,1.225+n[1]*.124,-1.545+n[2]*.128],l=.06+.06*r();if(n[2]>-.2||b>.5)continue;p.tube(q,[q[0]+n[0]*l*.45+e*.01,q[1]+n[1]*l*.2-l*.95,q[2]+n[2]*l*.45],.0042,.0016,3,i%4?0xf0e4c4:0xc8ac78);}});
    /* what it steers with */s.on({d:.55}).limb([e*.52,.42,-.50],[e*.84,.13,-.58],.23,.135,.14).egg([e*1.02,.062,-.64],[.27,.058,.215],.07,0);s.on({d:.6}).limb([e*.10,.20,1.55],[e*.28,.08,1.90],.13,.07,.08).egg([e*.36,.050,2.08],[.150,.042,.22],.05);
    s.bit({},p=>{for(let i=0;i<4;i++)twE(p,[e*(1.21+.02*Math.min(i,2)),.080,-.78+.075*i],[.022,.008,.012],0x2a1d16);});}
  return{s,S:.068,l1:1.75,o:{pat:'walrus',py:1.0,pz:-.84,hip:.5,rear:[.30,.25],tail:[0,0,0,1],ear:[0,0,0,0],eye:.020,grain:20,rough:.2,gloss:26,lift:.10,spec:0x2a2420,breath:.022,bh:.7},
   k:(x,y,z,l,leg,h)=>Math.abs(x)>.68&&y<.45?0:Math.max(smooth(.45,-.62,z)*smooth(.02,.40,y+Math.max(0,-z-.7)),smooth(.02,.2,h)),
   paint(x,y,z,nx,ny,nz,m,out){out[0]=clamp(m.d+.55*smooth(.1,-.7,ny)+.5*smooth(.25,.05,y),0,1.2);out[1]=m.w;}};}
/* Thursday */
function isFoxG(){const s=new TwSoft(),H=.205;
  s.on({}).limb([0,.262,-.115],[0,.268,.125],.098,.098,.06).egg([0,.248,.01],[.094,.098,.17],.05).egg([0,.272,.13],[.103,.108,.10],.05).egg([0,.265,-.155],[.092,.110,.085],.05);
  twLegs(s,{H,K:.105,x:.050,f:-.135,b:.150,r:.0225,ank:.92,th:2.7,sh:2.2,ft:.021,hock:.06,back:.03,paw:1});
  s.on({h:.35}).limb([0,.300,-.185],[0,.350,-.250],.094,.078,.05);s.on({h:.8}).egg([0,.325,-.270],[.072,.068,.052],.04);
  const E=(x,y,z)=>[x,.392+y,-.300+z];s.on({h:1}).egg(E(0,0,0),[.066,.058,.066],.03).egg(E(0,.012,-.030),[.047,.040,.050],.025).limb(E(0,-.012,-.045),E(0,-.026,-.114),.0315,.0165,.022).limb(E(0,-.030,-.045),E(0,-.038,-.095),.022,.0115,.012);
  for(const e of[-1,1]){s.on({h:1}).egg(E(e*.045,-.018,.004),[.038,.040,.042],.022);s.on({h:1,e:e*.8}).chain([E(e*.038,.036,.006),E(e*.048,.064,.008),E(e*.052,.086,.010)],[.023,.019,.008],.012);s.on({h:1,e:e*.8,d:.2}).chain([E(e*.041,.042,-.008),E(e*.049,.068,-.004)],[.012,.008],.004);
    twEye(s,E(e*.0285,.014,-.064),.0088,0x1c0f06,e,.55);}
  s.bit({h:1},p=>{twE(p,E(0,-.018,-.131),[.0115,.0095,.0095],0x0c0a0a);twE(p,E(-.003,-.013,-.138),[.003,.002,.002],0x55555c);for(const e of[-1,1]){p.tube(E(0,-.036,-.124),E(e*.016,-.037,-.098),.0022,.0022,4,0x2a2220);p.tube(E(e*.016,-.037,-.098),E(e*.027,-.030,-.070),.0022,.0012,4,0x2a2220);}});
  s.on({t:.25}).limb([0,.280,.215],[0,.225,.305],.045,.066,.04);s.on({t:.7}).limb([0,.225,.305],[0,.155,.425],.068,.076,.04);s.on({t:1}).limb([0,.155,.425],[0,.120,.535],.074,.034,.04);
  return{s,S:.0150,l1:1.75,fn:3000,o:{pat:'bear',gait:'trot',py:.300,pz:-.185,hip:H,knee:.105,fz:-.135,bz:.150,rear:[.185,.150],tail:[.275,.20,.012,1.6],ear:[.045,-.292,.7,0],eye:.0085,grain:30,rough:.40,lift:.25,breath:.0035,bh:.25,gloss:10},
   fur(x,y,z,nx,ny,nz,h,l,t,o){let L=.040;if(t>.1)L=.062;else if(l>.5)L=y<.05?.010:.022;else if(h>.95)L=z<-.335?0:y>.425?.012:.034;else if(ny<-.2)L=.046;o[0]=L;o[1]=L*.30;o[2]=nx*.3;o[3]=t>.1?-.25:-.5;o[4]=.85;o[5]=t>.1?.42:.34;},
   k:(x,y,z,l,leg)=>z>.21?0:l>.05&&leg>1.5?0:lerp(smooth(.21,-.02,z),1,l>.5&&leg<1.5?1:0),
   paint(x,y,z,nx,ny,nz,m,out){out[0]=clamp(m.d+.05+smooth(.0,-.8,ny)*.50+(m.l>.6?.12+(nx*x<0?.2:0):0)+(m.h>.9?.35*smooth(-.36,-.41,z):0),0,1);out[1]=smooth(.2,.9,ny)*.7;}};}
Object.assign(TWK,{
  isbear:{is:1,mk:()=>isBear(),size:1.10,n:[1,1,1],at:[34,120,1500],r:.8,D:1.75,amp:.36,col:[[.90,.81,.63,1,.56,.45,.29,.6]]},
  iscub:{is:1,mk:()=>isBear(true),size:.52,n:[2,2,2],at:[26,80,800],r:.4,D:.95,amp:.40,col:[[.93,.87,.73,1,.58,.49,.35,.6]]},
  iswalrus:{is:1,mk:()=>isWalrus(),size:1.02,n:[3,9,9],at:[17,80,1300],r:1.1,D:1,amp:0,col:[[.48,.34,.25,1,.255,.170,.125,.9],[.54,.40,.31,1,.32,.22,.165,.9],[.42,.295,.215,1,.23,.155,.115,.9],[.60,.43,.34,1,.31,.20,.155,.85]]},
  isfox:{is:1,mk:()=>isFoxG(),size:1.22,n:[1,1,1],at:[16,40,190],r:.2,D:.62,amp:.52,col:[[.875,.85,.785,1,.52,.50,.49,.6]]}});

/* ================= one animal, moved ================= */
/* a goes to x, z facing yaw; G: what its joints would like to be doing. How fast it's going is worked out from where it was */
const ISG={nod:0,turn:0,curl:0,sway:0,bare:0,tup:0,lid:0,rate:3,yr:2.4,face:0};
const isGo=o=>Object.assign(ISG,{nod:0,turn:0,curl:0,sway:0,bare:0,tup:0,lid:0,rate:3,yr:2.4},o);
function isPose(k,a,dt,x,z,yaw,G){const K=TWK[k],s=K.size*(a.s||1),st=a.gx===undefined?9:Math.hypot(x-a.gx,z-a.gz);if(dt>0){const v=a.x===undefined?0:Math.hypot(x-a.x,z-a.z)/dt;a.v=lerp(a.v||0,v>14?0:v,Math.min(1,dt*7));}
  if(a.y0===undefined||st>.45+.5*s||(a.gt=(a.gt||0)-dt)<0){a.gt=1.5;const y=groundH(x,z);if(st>.3)a.sl=st<4?clamp((y-a.ty)/st,-.5,.5):0;a.ty=y;a.gx=x;a.gz=z;if(a.y0===undefined||st>8)a.y0=y;}
  a.x=x;a.z=z;a.y0+=(a.ty-a.y0)*Math.min(1,dt*(2.5+(a.v||0)*1.6));if(a.yaw===undefined)a.yaw=yaw;else a.yaw+=angTo(a.yaw,yaw)*Math.min(1,dt*G.yr);
  const v=a.v||0,amp=v>.07?K.amp*clamp(.45+.5*v/(K.D*.75),.45,1.4):0,q=dt?Math.min(1,dt*G.rate):1;a.amp=(a.amp||0)+(amp-(a.amp||0))*Math.min(1,dt*6);a.wp=((a.wp||0)+dt*v/(K.D*(a.s||1)*(v>2.4*s?1.35:1))*6.2832)%6.2832;
  for(const j of['nod','turn','curl','sway','bare','tup'])a[j]=(a[j]||0)+(G[j]-(a[j]||0))*q;const pi=v>.2?Math.atan(a.sl||0)*.8:0;a.pitch=(a.pitch||0)+(pi-(a.pitch||0))*Math.min(1,dt*4);
  if((a.bl=(a.bl??(a.ph||1))-dt)<0)a.bl=2.2+(a.wp*7.7+(a.ph||0)*5)%4;a.lid=(a.lid||0)+((a.bl<.13?1:G.lid)-(a.lid||0))*Math.min(1,dt*28+(dt?0:1));a.y=a.y0-a.bare*s+(a.hop||0);}
/* one recording, at another speed: what an elephant sounds like if it's a bear */
function isHuff(n,vol,rate,x,y,z){if(!audio||!audio.ac||W.mute||!SFX[n]||P.inside)return;clipPlay(n,.5,src=>{src.playbackRate.value=rate;const g=audio.ac.createGain();g.gain.value=vol;const pan=makePanner();setPos(pan,x,y,z);src.connect(g);g.connect(pan);pan.connect(audio.sfxBus);});}
/* how far down the map you go at e kilometres east before there's only m metres of shore left */
const isShoreZ=(e,m)=>{const[x]=isP(e,0);for(let z=isP(0,11.4)[1];z<ISB.z1-300;z+=2){isRaw(x,z);if(ISF.shore<m)return z;}return ISB.z1-900;};

/* ================= the bear ================= */
const ISBR={K:null,T:1,L:1,X:null,Z:null,ox:0,oz:0,lag:0,st:'walk',t:0,m:{ph:1.3,c:TWK.isbear.col[0]},cubs:[0,1].map(i=>({i,ph:2+i*2.1,s:i?.94:1.04,c:TWK.iscub.col[0]})),say:-99,near:1e9,calm:0},_isb={x:0,z:0,yaw:0,s:0,act:0,S:0};
soon({land:'isenhalm'},function*(){const B=ISBR,P_=[[4.4,11.0],[4.8,-170],[5.7,-150],[6.7,-85],[7.8,-70],[8.9,-80],[9.6,-130],[9.95,11.45],[9.55,10.65],[8.75,10.85],[8.05,10.78],[7.35,10.95],[6.6,10.55],[5.7,10.75],[4.9,10.45]].map(([e,s])=>{const[x,z]=isP(e,s);return new THREE.Vector3(x,0,s<0?isShoreZ(e,-s):z);});yield;
  const C=new THREE.CatmullRomCurve3(P_,true,'centripetal'),L=C.getLength(),n=Math.round(L/4),q=C.getSpacedPoints(n);B.L=L;B.n=n;B.X=Float32Array.from(q,p=>p.x);B.Z=Float32Array.from(q,p=>p.z);yield;
  /* she stops when she feels like it: 1 a sniff, 2 a sit down, 3 a look round */const K=[[0,0,0]];let t=0,s=0;for(let i=0;s<L;i++){const d=Math.min(L-s,90+130*isbH(i,1));t+=d/1.2;s+=d;const h=isbH(i,2),l=h<.5?9+14*isbH(i,3):h<.8?26+34*isbH(i,3):8+8*isbH(i,3);K.push([t,s,h<.5?1:h<.8?2:3]);if(s<L){t+=l;K.push([t,s,0]);}}K[K.length-1][2]=0;B.T=t;B.K=K;});
/* where she'd be at time t if nobody had interrupted. (A shared answer: read it before you ask again) */
function isBearAt(t){const B=ISBR,K=B.K,O=_isb,lap=Math.floor(t/B.T),u=t-lap*B.T;let a=0,b=K.length-1;while(a<b-1){const m=(a+b)>>1;if(K[m][0]<=u)a=m;else b=m;}const p=K[a],q=K[b],s=lerp(p[1],q[1],clamp((u-p[0])/(q[0]-p[0]||1),0,1));O.s=s;O.S=lap*B.L+s;O.act=p[2];return isBearOn(s,O);}
function isBearOn(s,O){const B=ISBR,f=((s/B.L)%1+1)%1*B.n,i=Math.floor(f)%B.n,k=f-Math.floor(f),j=(i+1)%B.n;O.x=lerp(B.X[i],B.X[j],k);O.z=lerp(B.Z[i],B.Z[j],k);const u=(i+B.n-1)%B.n,v=(i+2)%B.n;O.yaw=Math.atan2(-(B.X[v]-B.X[u]),-(B.Z[v]-B.Z[u]));return O;}
function isSay(a,b,gap){const n=FX.time.value,B=ISBR;if(n-B.say<(gap||9))return false;B.say=n;toast(a,b);HINT.t=4.5;return true;}
const ISBLOOK=['Has looked at you, and has had a think','Has stopped. Everybody\'s stopped','Has smelled you. She smelled you yesterday, probably'],ISBUP=['Is a good deal taller than she was','Has stood up, so that you can both see how that goes','Would like you to notice how far up she goes'],ISBCOME=['Is coming over. Slowly. It\'s you that\'s expected to move','Says that\'s near enough, thank you','Has all day. Backwards is the way to go'],ISBOFF=['Is satisfied. So are you, probably','Has gone back to what she was doing. You were never here','Lets it go. This time you\'re both counting it as manners'];
function isBear_(dt,live,t,T,cx,cz,zoom,R){const B=ISBR,M=B.m;if(!B.K)return;const O=isBearAt(t-B.lag),ox=O.x,oz=O.z,act=O.act,oyaw=O.yaw,far=Math.hypot(ox+B.ox-cx,oz+B.oz-cz);B.far=far;
  if(far>1500){B.ox=B.oz=B.lag=0;B.st='walk';M.x=M.y0=M.gx=undefined;for(const c of B.cubs)c.x=c.y0=c.gx=undefined;if(B.im)B.im.visible=false;return;}
  let x=ox+B.ox,z=oz+B.oz,look=R[0],d=1e9;for(const r of R){const q=Math.hypot(r[0]-x,r[1]-z);if(q<d){d=q;look=r;}}const mine=look===R[0]&&live&&!P.inside&&!(typeof plAboard==='function'&&plAboard()),was=B.st;B.d=d;B.t+=dt;
  if(dt>0){B.bored=Math.max(0,(B.bored||0)-dt);
    if(B.st==='walk'){if(d<14||d<30&&!B.bored)B.st='look';}
    else if(B.st==='look'){if(d<14&&B.t>1.2)B.st='up';else if(d>36&&B.t>3||B.t>26&&d>14){B.st='walk';B.bored=40;}}
    else if(B.st==='up'){if(d<9&&B.t>4)B.st='come';else if(d>17&&B.t>3)B.st='look';}
    else if(d>14.5||Math.hypot(B.ox,B.oz)>40)B.st='look';
    if(B.st!==was){B.t=0;if(B.st==='up'||B.st==='come')isHuff('elephant-rumble',.55,B.st==='up'?1.9:1.6,x,(M.y||0)+2,z);
      if(mine){if(B.st==='up')isSay('The bear',pick(ISBUP),4);else if(B.st==='come')isSay('The bear',pick(ISBCOME),3);else if(was==='come')isSay('The bear',pick(ISBOFF),3);else if(was==='walk')isSay('The bear',pick(ISBLOOK),30);}}
    if(B.st==='come'){const dx=look[0]-x,dz=look[1]-z,v=.85*smooth(3.3,4.6,d)*smooth(.2,1.6,B.t)*dt/(d||1);B.ox+=dx*v;B.oz+=dz*v;if((B.huff=(B.huff||0)-dt)<0){B.huff=4.5;isHuff('elephant-rumble',.4,2.1,x,(M.y||0)+1.4,z);if(mine&&B.t>8)isSay('The bear',pick(ISBCOME),14);}}
    if(B.st==='walk'){B.lag=Math.max(0,B.lag-dt*(far>700?4:.30));const o=Math.hypot(B.ox,B.oz);if(o>0){const q=Math.min(o,dt*(far>700?9:.9));B.ox-=B.ox/o*q;B.oz-=B.oz/o*q;}}else B.lag+=dt;x=ox+B.ox;z=oz+B.oz;}
  const w=look?Math.atan2(-(look[0]-x),-(look[1]-z)):0,held=B.st!=='walk',G=isGo(),off=Math.hypot(B.ox,B.oz)>.6;let yaw=oyaw;
  if(held){yaw=w;G.yr=B.st==='come'?3:1.7;G.turn=clamp(angTo(M.yaw??w,w),-.9,.9);if(B.st==='up'){G.curl=1.17+.03*Math.sin(T*1.1);G.sway=.95+.15*Math.sin(T*1.3);G.nod=1.30+.12*Math.sin(T*2.1);G.rate=2.1;}else if(B.st==='come'){G.nod=.32+.06*Math.sin(T*2);G.rate=2.6;}else G.nod=-.06+.05*Math.sin(T*2.6);}
  else if(act===1&&!off){G.nod=.62+.10*Math.sin(T*2.3);G.turn=.35*Math.sin(T*.6);}else if(act===2&&!off){G.curl=.60;G.sway=.60;G.bare=.40;G.nod=.48+.10*Math.sin(T*.4);G.turn=.65*Math.sin(T*.23);G.rate=1.5;}else if(act===3&&!off){G.curl=.12;G.nod=-.02;G.turn=.8*Math.sin(T*.5);}
  else{if(act&&off)yaw=Math.atan2(B.ox,B.oz);G.nod=.20+.05*Math.sin((M.wp||0)*2);G.turn=.16*Math.sin(M.wp||0);}
  isPose('isbear',M,dt,x,z,yaw,G);twPut('isbear',M,far*zoom);if(live)sighting('isbear',M.x,M.y+1.0,M.z,dt);
  /* ---- the cubs ---- behind her if she's walking, all over the place if she isn't, and behind her again if it's you */
  if(far>820)return;const u=t%26,sd=Math.floor(t/26)%2?1:-1,bx=M.x+Math.sin(oyaw)*3.4+Math.cos(oyaw)*3.2*sd,bz=M.z+Math.cos(oyaw)*3.4-Math.sin(oyaw)*3.2*sd,play=act&&!held&&!off;
  for(const c of B.cubs){const i=c.i,e=i?1:-1,G=isGo({yr:5,rate:4});let X,Z,face=null,roll=0,top=3.6;
    if(held){const k=d<16?2.3:3.0;X=M.x+Math.sin(w)*k+Math.cos(w)*e*(d<16?.75:1.5);Z=M.z+Math.cos(w)*k-Math.sin(w)*e*(d<16?.75:1.5);face=w;/* one of them would like to see, and stands up exactly as she does */if(B.st==='up'&&i&&B.t>1.3){G.curl=1.15;G.sway=.9;G.nod=1.25;}else if(B.st!=='come'){G.curl=.55;G.sway=.55;G.bare=.33;G.nod=.42;}}
    else if(play){const a=t*1.12*sd+i*1.25;if(u<11){X=bx+Math.cos(a)*(2.3+.5*Math.sin(t*.9));Z=bz+Math.sin(a)*2.3;}
      else if(u<18){const h=Math.sin(t*2.1+i*3.1416);X=bx+e*.47;Z=bz;face=Math.atan2(e,0);G.curl=1.0*Math.max(0,h);G.sway=.25*Math.max(0,h)+.5*Math.max(0,Math.sin(t*7));G.nod=.3*Math.max(0,h)-.25*Math.max(0,-h);G.turn=.5*Math.sin(t*3.3+i*2);G.rate=7;}
      else if(u<21.5&&i){const f=smooth(18.4,21.2,u);X=bx+e*(.47+1.4*f);Z=bz;face=Math.PI;roll=-f*6.2832;G.bare=.12*Math.sin(f*3.14);G.sway=.5*Math.sin(f*3.14);}
      else{X=bx+e*(i?1.87:.47);Z=bz;G.curl=.58;G.sway=.58;G.bare=.33;G.nod=.45;face=i?w:Math.atan2(-1.2,.1);G.turn=.6*Math.sin(T*.7+i);}}
    else{const l=t-B.lag-(3.6+i*2.0)-1.5*Math.sin(t*.19+i*2.4);isBearAt(l);const y=O.yaw,k=e*(.8+.7*Math.sin(t*.27+i));X=O.x+B.ox+Math.cos(y)*k;Z=O.z+B.oz-Math.sin(y)*k;G.nod=.12;}
    if(c.x===undefined||Math.hypot(X-c.x,Z-c.z)>45){c.cx=X;c.cz=Z;c.y0=undefined;}const dx=X-c.cx,dz=Z-c.cz,l=Math.hypot(dx,dz),v=roll?9:Math.min(top,l*2.2)*dt;if(l>.04&&dt>0){const q=Math.min(1,v/l);c.cx+=dx*q;c.cz+=dz*q;}
    const mv=l>.35&&!roll;if(mv){G.curl*=.2;G.bare*=.2;G.sway*=.2;}isPose('iscub',c,dt,c.cx,c.cz,mv||face===null?(l>.12?Math.atan2(-dx,-dz):c.yaw??0):face,G);if(mv&&c.v>2.4)c.y+=.07*Math.abs(Math.sin(c.wp));
    /* over and over: about its middle, not its feet */const sx=c.x,sz=c.z,sy=c.y;c.roll=0;if(roll){const h=.50*c.s;c.roll=roll;c.yaw=face;c.x+=h*Math.sin(roll)*Math.cos(c.yaw);c.z-=h*Math.sin(roll)*Math.sin(c.yaw);c.y=c.y0+lerp(h,.25*c.s,Math.sqrt(Math.abs(Math.sin(roll/2))))-h*Math.cos(roll);}twPut('iscub',c,Math.hypot(c.x-cx,c.z-cz)*zoom);c.x=sx;c.z=sz;c.y=sy;}
  if(live&&play&&far<70&&u>18&&B.lag<1&&!told('iscubs'))isSay('The cubs','Are teaching each other to be bears. Neither of them knows how',4);}
/* where she's been: four hundred metres of paw prints, so that a white bear in the snow's something you can go looking for */
function isPrints(live){const B=ISBR,N=420,g=.98;if(!B.K||B.far>900||GFX.q<0){if(B.im)B.im.visible=false;return;}if(!B.im){const t=canTex(64,64,(c,w)=>{c.clearRect(0,0,w,w);const q=(x,y,a,b,r)=>{const G=c.createRadialGradient(0,0,0,0,0,1);G.addColorStop(0,'rgba(40,62,110,.80)');G.addColorStop(.65,'rgba(48,72,120,.62)');G.addColorStop(1,'rgba(60,84,130,0)');c.save();c.translate(x,y);c.rotate(r||0);c.scale(a,b);c.fillStyle=G;c.fillRect(-1,-1,2,2);c.restore();};q(32,40,19,17);q(32,33,14,10);for(let i=-2;i<=2;i++)q(32+i*9.4,17+Math.abs(i)*3.2,5.4,6.4,i*.2);}),G=new THREE.PlaneGeometry(.44,.46);G.rotateX(-Math.PI/2);
    B.im=new THREE.InstancedMesh(G,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,fog:true}),N);B.im.frustumCulled=false;B.im.renderOrder=1;B.im.count=N;const z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<N;i++)B.im.setMatrixAt(i,z);B.J=new Float64Array(N).fill(-1);B.PX=new Float32Array(N*2);scene.add(B.im);B.j0=-1;B.fill=0;}
  const O=isBearAt(isbT()-B.lag),j=Math.floor(O.S/g),S0=O.S-O.s;B.im.visible=true;if(j!==B.j0){B.j0=j;B.fill=0;}let done=0,k=B.fill;
  for(;k<N&&done<14;k++){const q=j-1-k,i=((q%N)+N)%N;if(B.J[i]===q)continue;B.J[i]=q;done++;isBearOn(q*g-S0,O);const e=q%2?1:-1,X=O.x+Math.cos(O.yaw)*e*.25,Z=O.z-Math.sin(O.yaw)*e*.25,y=groundH(X,Z),gx=groundH(X+.5,Z)-y,gz=groundH(X,Z+.5)-y;_gp.set(X,y+.03,Z);_ge.set(Math.atan(gz*2),O.yaw+e*.10,-Math.atan(gx*2));_gm.compose(_gp,_gq.setFromEuler(_ge),_gs.setScalar(1));B.im.setMatrixAt(i,_gm);B.PX[i*2]=X-ISB.x0;B.PX[i*2+1]=Z-ISB.z0;}B.fill=k;if(done)B.im.instanceMatrix.needsUpdate=true;
  if(live&&P.foot&&B.d>70&&!MSG.told.isprints&&(B.pt=(B.pt||0)-1)<0){B.pt=40;const x=FT.x-ISB.x0,z=FT.z-ISB.z0;for(let i=0;i<N;i++)if(B.J[i]>=0&&Math.abs(B.PX[i*2]-x)<2.2&&Math.abs(B.PX[i*2+1]-z)<2.2){told('isprints');isSay('Paw prints','As wide as a dinner plate, and some small ones having a much longer walk',2);break;}}}

/* ================= the edge of the ice ================= */
const ISSEALS=[],ISWAL=[],ISSM={};
const isSeaward=(x,z)=>{const f=(X,Z)=>(isRaw(X,Z),ISF.shore),dx=f(x-7,z)-f(x+7,z),dz=f(x,z-7)-f(x,z+7),l=Math.hypot(dx,dz)||1;return[dx/l,dz/l];};
soon({land:'isenhalm'},function*(){const r=mulberry(77);for(let k=0;k<14;k++){const e=5.6+(k-6.5)*.0125+(k>6?.012:-.012)+(r()-.5)*.009,[x]=isP(e,0),z=isShoreZ(e,13+r()*17),[dx,dz]=isSeaward(x,z);isRaw(x,z);ISSEALS.push({x,z,dx,dz,D:ISF.shore,yaw:Math.atan2(-dx,-dz)+(r()-.5)*3.4,s:k%5===3?.68:.98+r()*.26,ph:r()*9,off:0,go:0,w:0,call:r()*30,r:0});yield;}
  /* the committee. [along the shore, up the beach, which way it's facing, size]. The first one's in the chair */
  const e=10.6,[x0]=isP(e,0),z0=isShoreZ(e,19),[dx,dz]=isSeaward(x0,z0),ax=dz,az=-dx,Y=Math.atan2(-dx,-dz);
  [[0,.4,.05,1.22],[2.7,1.0,.30,.96],[-2.6,.8,-.25,1.0],[5.2,-.3,.75,.88],[-5.1,1.7,-.7,.93],[1.5,5.3,2.7,.92],[-1.7,5.6,3.5,1.03],[-7.6,-.6,.25,.84],[7.6,3.4,1.9,.78]].forEach(([u,v,a,s],i)=>{const x=x0+ax*u-dx*v,z=z0+az*u-dz*v;ISWAL.push({i,x,z,yaw:Y+a,s,ph:i*1.7+.6,c:twCoat('iswalrus',isbH(i,9)),al:0,amp:0,wp:0,call:6+i*5,q:isbH(i,4)});});yield;
  for(const a of ISWAL)for(const[o,r]of[[-.75,.72],[.75,1.05]])addCirc(a.x-Math.sin(a.yaw)*o*a.s,a.z-Math.cos(a.yaw)*o*a.s,r*a.s,-1,3);
  const C=ISWAL[0];C.name='The Chairman';TMSPOT.push({x:C.x-Math.sin(C.yaw)*3.6,z:C.z-Math.cos(C.yaw)*3.6,r:1.9,p:'E: Good morning, Chairman',f(){C.up=9;C.n=(C.n||0)+1;isHuff('elephant-rumble',.8,1.25,C.x,C.y+1.4,C.z);toast('The Chairman',C.n===1?'Has noted your presence. It will be in the minutes':pick(['Asks if there\'s any other business. There isn\'t','Has moved that everybody goes back to sleep. Carried','Breathes out. It\'s fish, and it\'s a great deal of it','Would like it known that he was here first','Has looked at your boots, and found them small','Seconds it. Nobody had said anything','Closes one eye. The other one\'s chairing']));HINT.t=4.5;}});yield;
  /* the seals from Selkie Isle, and the same with fewer corners for a way off */
  const f=(()=>{const g=new THREE.BufferGeometry();for(const k in sealG.attributes)g.setAttribute(k,sealG.attributes[k]);const n=sealG.attributes.position.count;g.setAttribute('aK',new THREE.BufferAttribute(new Float32Array(n*4),4));g.setIndex(sealG.index);return g;})(),lo=yield*twLess(f,.085);lo.deleteAttribute('aK');
  ISSM.a=[sealG,lo].map((g,i)=>{const m=new THREE.InstancedMesh(g,sealMat,14);m.frustumCulled=false;m.count=0;m.visible=false;m.castShadow=!i&&GFX.q>=2;m.receiveShadow=true;scene.add(m);return m;});ISSM.tri=[sealG,lo].map(g=>g.index.count/3);});
function isSeals_(dt,live,cx,cz,zoom){const M=ISSM.a;if(!M)return;M[0].count=M[1].count=0;const S0=ISSEALS[6];if(Math.hypot(S0.x-cx,S0.z-cz)<1100){const px=bodyX(),pz=bodyZ(),t=FX.time.value;
  for(const s of ISSEALS){const d=Math.hypot(s.x-px,s.z-pz);if(d<(P.foot?7:16)&&!s.go){s.go=1;s.w=0;if(live&&SFX.seal)sfxAt('seal',.8,s.x,1,s.z,3);if(live&&P.foot&&!told('isseals'))isSay('The seals','Have remembered they were just going',2);}else if(s.go&&(s.w=d>20?s.w+dt:Math.min(s.w,45))>60)s.go=0;
    const E=s.D+26,want=s.go?E:0,sp=(s.off<s.D?1.9:3.6)*dt,o0=s.off;s.off+=clamp(want-s.off,-sp*.6,sp);const mv=Math.abs(want-s.off)>.05,x=s.x+s.dx*s.off,z=s.z+s.dz*s.off,wet=s.off>s.D+3;if(live&&(o0>s.D+3)!==wet&&d<260){splashAt(x,z,wet?1.6:.8);if(wet&&d<120)sfxAt('splash',.5,x,.4,z,1);}
    if(s.off>E-2&&s.go)continue;/* under */if(s.g===undefined||Math.abs(s.off-(s.go_??-9))>.8){s.go_=s.off;s.g=groundH(x,z);}const wob=mv&&!wet?Math.abs(Math.sin(t*7+s.ph))*.10:0,y=Math.max(s.g+.21*s.s,-.30-(s.off>E-8?(s.off-E+8)*.12:0))+wob,yaw=s.off>.1?Math.atan2(-s.dx,-s.dz)+(want<s.off?Math.PI:0):s.yaw;
    s.y_=s.y_===undefined?y:lerp(s.y_,y,Math.min(1,dt*7));s.r=s.r_===undefined?(s.r_=1,yaw):s.r+angTo(s.r,yaw)*Math.min(1,dt*3);const c=Math.hypot(x-cx,z-cz)*zoom,I=M[c<30&&M[0].count<8?0:1],up=!mv&&d<24?.10+.05*Math.sin(t*.8+s.ph):0;_gp.set(x,s.y_,z);_ge.set(wet&&!mv?.6:.05*Math.sin(t*.5+s.ph)+up+(mv&&!wet?.10*Math.sin(t*7+s.ph):0),s.r,!mv&&Math.sin(s.ph*5)>.5&&d>=24?.5:0);_gm.compose(_gp,_gq.setFromEuler(_ge),_gs.setScalar(s.s));I.setMatrixAt(I.count++,_gm);
    if(live&&d<70)sighting('seal',x,y,z,dt);if(live&&d<130&&(s.call-=dt)<0){s.call=20+Math.random()*50;if(SFX.seal)sfxAt('seal',.8,x,y+.4,z,5);}}}
  for(const m of M){m.visible=m.count>0;if(m.count)m.instanceMatrix.needsUpdate=true;}}
/* walruses: asleep, on the whole. The heads come up one at a time, and his comes up last */
function isWal_(dt,live,T,cx,cz,zoom){const C=ISWAL[0];if(!C)return;const D=Math.hypot(C.x-cx,C.z-cz);if(D>1300)return;const px=bodyX(),pz=bodyZ();/* only the three nearest get all their whiskers */for(const a of ISWAL)a.far=Math.hypot(a.x-cx,a.z-cz);const third=ISWAL.map(a=>a.far).sort((a,b)=>a-b)[2];
  for(const a of ISWAL){if(a.y===undefined||(a.gt=(a.gt||0)-dt)<0){a.gt=2.5;a.y=groundH(a.x,a.z)-.03;}const d=Math.hypot(a.x-px,a.z-pz),w=angTo(a.yaw,Math.atan2(-(px-a.x),-(pz-a.z)));a.up=Math.max(0,(a.up||0)-dt);const on=a.up>0||d<(a.i?24-9*a.q:9)+(a.al>.5?5:0)||Math.sin(T*.05+a.ph*2.3)>.86;a.al+=clamp((on?1:0)-a.al,-dt*.35,dt*(a.i?.7:.35));
    const k=smooth(0,1,a.al),z=1-k,tn=on&&d<40?clamp(w,-.95,.95):.35*Math.sin(T*.1+a.ph);a.turn=(a.turn||0)+(tn*(.25+.75*k)-(a.turn||0))*Math.min(1,dt*1.3);a.nod=lerp(.50+.035*Math.sin(T*1.5+a.ph),.10+.05*Math.sin(T*.9+a.ph),k);a.curl=lerp(.0,a.i?.17:.24,k)+.014*Math.sin(T*1.5+a.ph);a.lid=Math.sin(T*.7+a.ph*9)>.985?1:.92*smooth(.3,.9,z);
    twPut('iswalrus',a,Math.max(a.far*zoom,a.far>third?18:0));if(live&&d<120&&(a.call-=dt)<0){a.call=16+Math.random()*34;isHuff('elephant-rumble',a.al>.5?.65:.35,(1.25+.5*a.q)/Math.sqrt(a.s),a.x,a.y+1,a.z);if(a.al<.3)a.up=2.5;}}
  if(live){sighting('iswalrus',C.x,C.y+1,C.z,dt);if(P.foot&&Math.hypot(C.x-px,C.z-pz)<16&&!told('iswal'))isSay('A committee','Nine of them, in session. The big one\'s in the chair',2);}}

/* ================= narwhals ================= */
const ISNAR=[],isNarG=()=>{const p=new GB(),D=new THREE.Color(.20,.22,.25),G=new THREE.Color(.50,.53,.55),W_=new THREE.Color(.84,.84,.80),L=4.4;
  body(p,L,[[0,.05,.05,-.02],[.02,.17,.17,0],[.06,.27,.28,.03],[.12,.34,.36,.03],[.20,.42,.42,0],[.36,.52,.50,0],[.52,.47,.46,0],[.68,.31,.33,.02],[.82,.16,.20,.03],[.94,.07,.10,.03],[1,.03,.04,.03]],(C,t,a,x)=>{C.copy(D).lerp(G,smooth(.12,.5,a)).lerp(W_,smooth(.5,.78,a));const h=hash2(Math.floor(t*70),Math.floor((x+1)*9+a*17));if(a<.7&&h<.34)C.lerp(h<.16?W_:D,.55);if(t<.07)C.lerp(D,.6);},22,58);
  const F=(C)=>C.copy(D);for(const s of[-1,1]){fin(p,finR([[0,.20],[.28,.14],[.44,-.10],[.38,-.22],[.16,-.20],[0,-.14]]),.045,F,FLAT(s*.36,-.22,-1.30,s,.45));fin(p,scaleP(FLUKE,.68,.66),.035,F,FLAT(0,.04,L*.468,s,0));blob(p,[s*.285,.07,-1.93],[.022,.028,.030],new THREE.Color(.02,.02,.02));}
  /* two metres and a bit of tooth, with a twist in it */const I=new THREE.Color(.95,.90,.76),J=new THREE.Color(.66,.58,.42),z0=-L/2+.10,H=2.25;p.tube([.05,.02,z0],[.05,.10,z0-H],.036,.008,10,I,true);for(let i=0;i<150;i++){const f=q=>{const u=q/150,r=lerp(.038,.009,u),a=q*.42;return[.05+Math.cos(a)*r,.02+.08*u+Math.sin(a)*r,z0-u*H];};p.tube(f(i),f(i+1),.0065*(1-.6*i/150),.0065*(1-.6*i/150),3,J);}return p.build();};
soon({land:'isenhalm'},function*(){const g=isNarG(),m=wildMatFor(4.4,2.6),[x]=isP(8.5,0),z=isShoreZ(8.5,0)+215;yield;ISNAR.R={x,z,rx:240,rz:62,T:640};for(let i=0;i<3;i++){const n=new THREE.Mesh(g,m);n.rotation.order='YXZ';n.visible=false;n.scale.setScalar([1.12,1,.92][i]);scene.add(n);ISNAR.push({m:n,i,lag:i*2.7,side:[0,4.2,-3.6][i]});}ISNAR.tri=g.index.count/3;});
function isNar_(dt,live,t,cx,cz){const R=ISNAR.R;if(!R)return;const on=Math.hypot(R.x-cx,R.z-cz)<1500&&(FX.isbliz||0)<.7;for(const s of ISNAR){if(!on){s.m.visible=false;continue;}const q=onRing(R,t-s.lag,s.side),C0=17,f=(t-s.lag*.5)/C0,n=Math.floor(f),c=f-n,k=s.m.scale.x;let y=-2.6,pi=0;
    /* up it comes, tooth first; along a little; and down */const u=bump(c,.16,.62);if(u){const w=(c-.16)/.46;y=-2.6+2.52*Math.pow(u,.75);pi=lerp(.52,-.30,smooth(.05,.80,w))+(isbH(n,s.i)<.3?.42*bump(w,.12,.62):0);}
    const m=s.m;m.visible=y>-2.4;if(live){const d=Math.hypot(q.x-cx,q.z-cz);if(d<700){if(s.lc<.30&&c>=.30){blowAt(q.x+q.dx*1.7*k,.5,q.z+q.dz*1.7*k,1.3);ring(q.x,q.z,3.4,3);if(d<340)isHuff('whale-blow',.55,1.5,q.x,.6,q.z);}if(s.lc<.19&&c>=.19)ring(q.x+q.dx*3,q.z+q.dz*3,1.6,2);}if(y>-1.1)sighting('isnarwhal',q.x,.4,q.z,dt);}s.lc=c;if(m.visible){m.position.set(q.x,y,q.z);m.rotation.set(pi,Math.atan2(-q.dx,-q.dz),.06*Math.sin(t*.7+s.i));}}}

/* ================= white birds, round the mountain ================= */
const isGullG=(()=>{const g=gullG.clone(),C=g.attributes.color.array,p=g.attributes.position.array;for(let i=0;i<C.length/3;i++){const b=p[i*3+2]<-.245&&Math.abs(p[i*3])<.03,l=(C[i*3]+C[i*3+1]+C[i*3+2])/3;if(b){C[i*3]=.36;C[i*3+1]=.40;C[i*3+2]=.42;}else C[i*3]=C[i*3+1]=C[i*3+2]=l<.8?1.45:1.6;}return g;})();
const ISPET=inst(isGullG,birdMat('isgul',6.2,.34,.52,.13),5),ISPL=[930,1050,1150,1230,1300].map((h,i)=>{const i1=ISUP.findIndex((p,j)=>j&&p.y>=h&&p.s>1500),b=ISUP[i1],dx=b.x-ISTOP.x,dz=b.z-ISTOP.z,l=Math.hypot(dx,dz)||1;return{x:b.x+dx/l*46,z:b.z+dz/l*46,y:Math.max(900,b.y+11+i*3),r:32+i*5,w:(i%2?-1:1)*(.21-.012*i),ph:i*2.3};});
function isGulls_(dt,live,T,cx,cz){const I=ISPET;I.count=0;const h=W.hour;if((FX.isbliz||0)<.5&&h>4.5&&h<21&&bodyY()>250)for(const q of ISPL){if(Math.hypot(q.x-cx,q.z-cz)>1100)continue;const a=T*q.w+q.ph,s=Math.sign(q.w),R=q.r*(1+.18*Math.sin(T*.13+q.ph)),x=q.x+Math.cos(a)*R,z=q.z+Math.sin(a)*R,y=q.y+7*Math.sin(T*.17+q.ph*2);pose1(I,x,y,z,Math.atan2(Math.sin(a)*s,-Math.cos(a)*s),0,s*-.32,1.8);if(live){sighting('isgull',x,y,z,dt);if((q.call=(q.call??q.ph*4)-dt)<0){q.call=14+Math.random()*30;if(Math.hypot(x-cx,z-cz)<150)isHuff('gull',.35,1.25,x,y,z);}}}
  I.visible=I.count>0;if(I.count)I.instanceMatrix.needsUpdate=true;}

/* ================= Thursday ================= */
/* st: about (trotting along with you), sit, come (you've been still a while), by (near enough to stroke), off (gone) */
const ISFOX={on:false,st:'off',gap:12,a:{ph:2.2,c:TWK.isfox.col[0]},still:0,sv:0,ang:0,t:0,hop:9,v:0};
const isFoxOK=(x,z)=>{if(!isIn(x,z)||isWater(x,z)!==null)return false;isRaw(x,z);if(ISF.shore<14||ISF.cr>.2)return false;for(const k in ISSITES){const q=ISSITES[k];if(k!=='strip'&&Math.abs(x-q.x)<q.hw*.55&&Math.abs(z-q.z)<q.hd*.55)return false;}return true;};
function isFox_(dt,live,T,cx,cz,zoom){const F=ISFOX,a=F.a,px=FT.x,pz=FT.z,abroad=P.foot&&!P.inside&&!(typeof plAboard==='function'&&plAboard())&&!(typeof SK!=='undefined'&&SK.on),blow=FX.isbliz||0,ok=abroad&&bodyY()<700&&blow<.2&&isIn(px,pz);
  if(dt>0){const l=F.lx===undefined?0:Math.hypot(px-F.lx,pz-F.lz)/dt;F.sv=lerp(F.sv,l>20?0:l,Math.min(1,dt*4));if(F.sv>.3&&l<20){F.mx=(px-F.lx)/(l*dt||1);F.mz=(pz-F.lz)/(l*dt||1);}F.lx=px;F.lz=pz;F.still=F.sv<.25?F.still+dt:0;}
  const pet=PACT.o&&PACT.h===a;if(pet)F.still=Math.max(F.still,40);
  if(!F.on){if((F.gap-=dt)>0||!ok||dt<=0)return;/* from somewhere you weren't looking */const w=FT.yaw+(Math.random()<.5?1:-1)*(1.0+Math.random()*1.5),r=52+Math.random()*10,x=px-Math.sin(w)*r,z=pz-Math.cos(w)*r;F.gap=1;if(!isFoxOK(x,z)||Math.abs(groundH(x,z)-groundH(px,pz))>20||ISBR.far<60)return;
    F.on=true;F.st='about';F.x=x;F.z=z;F.t=170+Math.random()*200;F.ang=Math.atan2(x-px,z-pz);F.v=0;F.R=30;F.sd=Math.random()<.5?1:-1;a.x=a.y0=a.gx=undefined;}
  let dx=F.x-px,dz=F.z-pz,d=Math.hypot(dx,dz)||1;F.t-=dt;if(blow>.6||d>170||!isIn(px,pz)){F.on=false;F.gap=20;return;}
  if((!ok||F.t<0&&F.st!=='by'&&F.still<8)&&F.st!=='off')F.st='off';
  if(F.st==='off'){if(d>95){F.on=false;F.gap=25+Math.random()*50;return;}}
  else if(F.sv>.7&&d<(F.sv>2.4?16:8)&&!pet){F.st='about';F.run=2.2;F.ang=Math.atan2(dx,dz);F.R=26+8*Math.random();}
  else if(F.still>2.5&&F.st==='about'&&d>18&&d<62)F.st='sit';else if(F.still<=0&&(F.st==='sit'||F.st==='come'))F.st='about';else if(F.still>15&&F.st==='sit')F.st='come';else if(F.still>34&&F.st==='come'&&d<6.6)F.st='by';else if(F.st==='by'&&F.still<=0&&d>3)F.st='about';
  F.run=Math.max(0,(F.run||0)-dt);let tx=F.x,tz=F.z,top=0,G=isGo({yr:5,rate:4}),want=null;
  if(F.st==='off'){tx=F.x+dx/d*20;tz=F.z+dz/d*20;top=4.6;}
  else if(F.st==='about'){/* keeps level with you, off to one side, and never quite where you'd look */if(F.sv>.5&&!F.run){const w=Math.atan2(F.mx||0,F.mz||0)+F.sd*1.15;F.ang+=clamp(angTo(F.ang,w),-1,1)*dt*.35;}else F.ang+=F.sd*dt*.03;F.R+=(28+4*Math.sin(T*.07)-F.R)*Math.min(1,dt*.3);tx=px+Math.sin(F.ang)*F.R;tz=pz+Math.cos(F.ang)*F.R;top=F.run?5.6:Math.max(1.9,F.sv*1.25+.8);if(!F.run&&F.sv<.4)top=1.7;}
  else if(F.st==='come'||F.st==='by'){const r=F.st==='by'?1.15:6;if(d>r+.25){tx=px+dx/d*r;tz=pz+dz/d*r;top=F.st==='by'?.75:1.3;/* in stages, with a sit down between them to think about it */if(!F.think)F.think=0;F.think+=dt;if(F.think%(F.st==='by'?4:7)>(F.st==='by'?2.6:4.6))top=0;}}
  if(pet)top=0;const ex=tx-F.x,ez=tz-F.z,l=Math.hypot(ex,ez),v=top&&l>.3?Math.min(top,.4+l*.8):0;F.v+=clamp(v-F.v,-7*dt,5*dt);
  if(F.v>.03&&l>.05){const nx=F.x+ex/l*F.v*dt,nz=F.z+ez/l*F.v*dt;if(isFoxOK(nx,nz)||F.st==='off'){F.x=nx;F.z=nz;want=Math.atan2(-ex,-ez);}else{F.v=0;F.sd=-F.sd;F.ang+=F.sd*.5;if((F.stuck=(F.stuck||0)+dt)>4){F.st='off';F.stuck=0;}}}
  dx=F.x-px;dz=F.z-pz;d=Math.hypot(dx,dz)||1;const at=Math.atan2(dx,dz),w=a.yaw===undefined?0:angTo(a.yaw,at);
  /* listening to the snow, and then in it, nose first */
  a.hop=0;let dive=0;if(F.jump>0||F.v<.15&&F.st==='sit'&&F.still<13&&(F.hop-=dt)<0){if(!(F.jump>0)){F.jump=1.5;F.hop=14+Math.random()*20;}F.jump-=dt;const u=clamp((1.5-F.jump-.55)/.62,0,1);if(F.jump>.95){G.nod=.35;G.curl=-.06;}else if(u<1){a.hop=.62*Math.sin(u*Math.PI);dive=lerp(.55,-1.0,smooth(.1,.8,u));const s=1.3*dt;F.x-=Math.sin(a.yaw)*s;F.z-=Math.cos(a.yaw)*s;}else{G.nod=1.0;G.rate=9;}G.tup=.5;}
  else if(F.v<.12){if(want===null)want=at;const s=1;G.curl=.74*s;G.sway=.74*s;G.bare=.10*s;G.nod=.50+(pet?.10*Math.sin(T*3):.04*Math.sin(T*.8));G.turn=clamp(w,-.8,.8)*(pet?.5:1)+(F.st==='sit'?.3*Math.sin(T*.37):0);G.lid=pet?.85*PACT.k:0;G.yr=3;G.tup=-.5;}
  else{G.nod=F.st==='come'||F.st==='by'?.22:.04;G.tup=.35;G.turn=F.st==='about'?clamp(angTo(a.yaw||0,at),-.7,.7)*Math.max(0,Math.sin(T*.5)):0;}
  isPose('isfox',a,dt,F.x,F.z,want??(a.yaw||0),G);if(dive)a.pitch=dive;F.d=d;const seen=twPut('isfox',a,Math.hypot(a.x-cx,a.z-cz)*zoom);if(live&&seen&&F.st!=='off')sighting('isfox',a.x,a.y+.3,a.z,dt);
  if(live&&F.st==='come'&&d<7&&F.v<.1&&!MSG.told.isfox){told('isfox');isSay('Somebody small','Has come to see what\'s keeping you. Stay as you are',2);}if(live&&F.st==='by'&&d<1.6&&F.v<.1&&!MSG.told.isfoxby){told('isfoxby');isSay('Thursday','That\'s the name you\'ve just given it, because of the day. It might not even be Thursday',2);}}
petAdd({name:'Thursday',book:'Thursday, an arctic fox',verb:'Stroke Thursday',shy:1,r:1.75,gap:.52,len:6,stoop:.75,ok:()=>true,at(){const F=ISFOX,a=F.a;return F.on&&a.y!==undefined&&(PACT.o===this||F.st==='by'&&F.d<1.8&&F.v<.12)?[a.x-Math.sin(a.yaw)*.01,a.y+.63,a.z-Math.cos(a.yaw)*.01]:null;},pick:(x,z,mate)=>mate?null:ISFOX.on?ISFOX.a:null,
  side:(a,x,z)=>a&&a.x!==undefined&&angTo(a.yaw,Math.atan2(-(x-a.x),-(z-a.z)))<0?1:-1,done(){const F=ISFOX;if(F.t<0)F.t=8;F.still=20;},
  lines:['Warm, all the way down, and there\'s a long way down','It shuts its eyes. You didn\'t think it would','Weighs about the same as a loaf. Nearly all of it\'s coat','It leans on your hand, a gram at a time','A very small noise, like a door in another house','It smells of cold, and faintly of somebody\'s sandwiches']});

/* ================= every frame ================= */
const ISBS={any:0,ms:0};
function isbKnown(){try{if(localStorage.getItem('lm-isb'))Object.assign(WILD_SEEN,ISBSEEN);}catch(_){}}isbKnown();
function isbTick(dt,live){const S=ISBS;if(!isIn(bodyX(),bodyZ())){if(S.any){S.any=0;twClear();twSend();ISPET.visible=false;if(ISBR.im)ISBR.im.visible=false;for(const s of ISNAR)s.m.visible=false;if(ISSM.a)for(const m of ISSM.a)m.visible=false;ISFOX.on=false;}return;}
  if(!S.any){S.any=1;try{localStorage.setItem('lm-isb','1');}catch(_){}Object.assign(WILD_SEEN,ISBSEEN);}
  const p0=performance.now(),t=isbT(),T=FX.time.value,cx=camera.matrixWorld.elements[12],cz=camera.matrixWorld.elements[14],zoom=Math.tan(camera.fov*Math.PI/360)/.7265;twClear();twCarve(LWT.on||!started?25:2.2);const p1=performance.now();
  isBear_(dt,live,t,T,cx,cz,zoom,_awRiders());isPrints(live);isSeals_(dt,live,cx,cz,zoom);isWal_(dt,live,T,cx,cz,zoom);isNar_(dt,live,t,cx,cz);isGulls_(dt,live,T,cx,cz);isFox_(dt,live,T,cx,cz,zoom);
  twSend();S.ms=lerp(S.ms,performance.now()-p1,.05);}
TMTICKS.push(isbTick);
