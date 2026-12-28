/* ---------- working dogs ----------
   Sled dogs and their cousins, modelled close up. Each is one skinned mesh: a smooth body carved out of soft shapes (dogNet),
   a skeleton under it, legs worked out from where the paws go, and a coat of short hairs in shells over the skin when
   you're near enough to see them.
     new Dog({breed,coat,eyes,seed})   d.g is what goes in the scene; d.at(x,y,z,yaw)
     d.want(name)         settle into a pose, one of DOGPOSE
     d.run(v)             how fast the ground's going by: walk, trot and gallop come from that
     d.show(distance)     true if it can be seen; then d.tick(dt) every frame
   Builds are in DOGBUILD, coats in DOGCOATS. sled.js says who's who. */

/* ---- builds. leg: how long, body: how long, girth: how stout, nose: how long a muzzle, ear: 1 pricked, 0 hanging, fur: how deep in metres, tail: curl, sabre or whip */
const DOGBUILD={
  husky:{size:1,leg:.97,body:1,girth:1,ruff:1.04,nose:.86,ear:1,fur:.030,tail:'curl',bush:1},
  collie:{size:.94,leg:1,body:1.02,girth:.92,ruff:1.12,nose:1.12,ear:.55,fur:.040,tail:'sabre',bush:1.1},
  lab:{size:1.02,leg:.98,body:1.03,girth:1.05,ruff:.92,nose:1,ear:0,fur:.009,tail:'sabre',bush:.62},
  lurcher:{size:1.10,leg:1.08,body:1.06,girth:.80,ruff:.70,nose:1.22,ear:.25,fur:.012,tail:'whip',bush:.42},
  terrier:{size:.70,leg:.88,body:.96,girth:.98,ruff:.98,nose:.92,ear:.45,fur:.030,tail:'curl',bush:.7},
  staffy:{size:.84,leg:.90,body:.98,girth:1.16,ruff:.92,nose:.74,ear:.30,fur:.005,tail:'whip',bush:.5},
  shepherd:{size:1.06,leg:1,body:1.05,girth:.98,ruff:1,nose:1.1,ear:1.12,fur:.022,tail:'sabre',bush:1},
  bankhar:{size:1.24,leg:.98,body:1.04,girth:1.20,ruff:1.34,nose:.94,ear:.45,earK:1.85,fur:.046,tail:'curl',bush:1.25}};
/* ---- coats. top: the saddle, mid: where it meets the pale, low: chest, legs and face. mask: how much of the face is dark (0 to 1) */
const DOGCOATS={
  black:{top:[.075,.075,.085],mid:[.24,.235,.24],low:[.80,.80,.79],mask:.62},
  old:{top:[.27,.265,.265],mid:[.46,.445,.43],low:[.80,.785,.76],mask:.42,grey:1},
  copper:{top:[.42,.185,.075],mid:[.60,.34,.17],low:[.84,.79,.71],mask:.55,nose:[.26,.13,.10]},
  silver:{top:[.34,.36,.39],mid:[.54,.555,.575],low:[.82,.83,.84],mask:.5},
  white:{top:[.76,.755,.745],mid:[.79,.785,.775],low:[.83,.83,.825],mask:.05},
  sable:{top:[.30,.205,.125],mid:[.56,.42,.27],low:[.83,.765,.65],mask:.7},
  collie:{top:[.055,.055,.06],mid:[.09,.085,.09],low:[.83,.83,.82],mask:.8,blaze:1,collar:1},
  choc:{top:[.205,.105,.055],mid:[.225,.118,.064],low:[.25,.135,.075],mask:1,nose:[.17,.09,.07]},
  brindle:{top:[.33,.24,.155],mid:[.36,.265,.175],low:[.42,.32,.22],mask:1,stripe:.55,bib:1},
  wire:{top:[.50,.36,.21],mid:[.58,.45,.29],low:[.70,.60,.45],mask:.6,rough:1},
  blue:{top:[.27,.285,.31],mid:[.28,.295,.32],low:[.32,.335,.355],mask:1,bib:1},
  tan:{top:[.09,.078,.07],mid:[.42,.265,.14],low:[.60,.42,.25],mask:.9,saddle:1},
  bankhar:{top:[.055,.05,.05],mid:[.085,.072,.065],low:[.56,.36,.19],mask:.86,bib:1}};
const DOGEYES={ice:[.42,.66,.86],brown:[.26,.13,.055],amber:[.62,.38,.10],green:[.42,.48,.26],dark:[.13,.07,.04]};

/* ================= the skeleton, stood square, nose along -z, paws at y=0 ================= */
const HS=1.16;
function dogJoints(B){const L=B.leg,h=y=>y*L,top=.44*L,b=y=>top+(y-.44),z=v=>v*B.body,J={
    root:[0,b(.50),z(.24)],spine:[0,b(.515),z(.03)],chest:[0,b(.505),z(-.17)],neck:[0,b(.560),z(-.30)],head:[0,b(.715),z(-.30)-.140]};
  /* the head's drawn at its own scale, HS, about its joint */
  const H=J.head,N=B.nose,at=(x,y,z_)=>[H[0]+x*HS,H[1]+y*HS,H[2]+z_*HS];Object.assign(J,{jaw:at(0,-.034,-.045),tongue:at(0,-.034,-.105-.02*N),earL:at(-.046,.070,-.006),earR:at(.046,.070,-.006),lidL:at(-.0345,.031,-.0915),lidR:at(.0345,.031,-.0915)});
  const T=[0,b(.565),z(.355)],C=B.tail==='curl'?[[0,.070,.085],[0,.180,.095],[0,.262,.015],[0,.235,-.105]]:B.tail==='sabre'?[[0,-.035,.10],[0,-.115,.165],[0,-.175,.225],[0,-.205,.32]]:[[0,-.06,.07],[0,-.15,.105],[0,-.235,.13],[0,-.30,.185]];J.tail0=T;C.forEach((c,i)=>J['tail'+(i+1)]=[0,T[1]+c[1],T[2]+c[2]]);
  for(const[s,k]of[[-1,'L'],[1,'R']]){J['sh'+k]=[s*.088*B.girth,h(.425),z(-.235)];J['el'+k]=[s*.094*B.girth,h(.295),z(-.175)];J['wr'+k]=[s*.086*B.girth,h(.095),z(-.205)];J['fp'+k]=[s*.086*B.girth,.018,z(-.205)-.028];
    J['hi'+k]=[s*.082*B.girth,h(.445),z(.265)];J['kn'+k]=[s*.098*B.girth,h(.300),z(.195)];J['ho'+k]=[s*.088*B.girth,h(.150),z(.365)];J['bp'+k]=[s*.088*B.girth,.018,z(.325)];}
  return J;}
const DOGPAR={root:null,spine:'root',chest:'spine',neck:'chest',head:'neck',jaw:'head',tongue:'jaw',earL:'head',earR:'head',lidL:'head',lidR:'head',tail0:'root',tail1:'tail0',tail2:'tail1',tail3:'tail2'};
for(const k of['L','R'])Object.assign(DOGPAR,{['sh'+k]:'chest',['el'+k]:'sh'+k,['wr'+k]:'el'+k,['hi'+k]:'root',['kn'+k]:'hi'+k,['ho'+k]:'kn'+k});
const DOGBONES=Object.keys(DOGPAR),dogBi=Object.fromEntries(DOGBONES.map((n,i)=>[n,i]));

/* ================= the body: soft shapes run together, and a skin laid over them ================= */
/* e: an egg [centre, half sizes, tilt about x]; c: a limb [a,b,ra,rb]. k: how softly it joins the rest */
function dogShapes(B,J,part){const G=B.girth,R=B.ruff,O=[],e=(c,r,k,rx)=>O.push({t:0,c,r,k:k||.045,co:Math.cos(rx||0),si:Math.sin(rx||0),m:Math.min(...r)}),c=(a,b,ra,rb,k)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];O.push({t:1,a,d,l:d[0]*d[0]+d[1]*d[1]+d[2]*d[2],ra,rb,k:k||.03});},P=(j,x,y,z)=>[J[j][0]+x,J[j][1]+y,J[j][2]+z];
  const y=(a,b,c_)=>P('head',a*HS,b*HS,c_*HS),r=(...v)=>v.map(q=>q*HS);
  if(part==='head'){const N=B.nose;
    e(y(0,.020,-.020),r(.077,.064,.082),.035);for(const s of[-1,1]){e(y(s*.046,-.012,-.016),r(.043,.048,.058),.035);e(y(s*.029,.042,-.074),r(.026,.017,.024),.024);}
    c(y(0,.003,-.080),y(0,-.003,-.082-.093*N),.043*HS,.0285*HS,.030);c(y(0,-.012,-.085),y(0,-.015,-.082-.082*N),.038*HS,.0265*HS,.02);e(y(0,.008,-.082-.095*N),r(.019,.016,.017),.016);
    c(y(0,-.01,.03),P('neck',0,.05,-.05),.074*HS,.088*R,.05);return O;}
  if(part==='jaw'){const N=B.nose;c(y(0,-.027,-.035),y(0,-.030,-.077-.088*N),.026*HS,.0165*HS,.012);e(y(0,-.034,-.075),r(.026,.014,.045),.02);return O;}
  /* the barrel, the hips, the ruff and the bib */
  e(P('chest',0,-.045,.005),[.128*G,.160*(.5+G*.5),.190],.06);e(P('spine',0,-.035,-.03),[.122*G,.136*G,.21],.06);e(P('spine',0,-.012,.135),[.100*G,.104*G,.16],.06);e(P('root',0,-.012,.035),[.108*G,.118,.125],.06);
  c(P('chest',0,.03,-.05),P('neck',0,.10,-.075),.118*R,.092*R,.06);e(P('chest',0,-.055,-.135),[.092*R*G,.115,.080],.06);if(R>.95)e(P('neck',0,.02,-.01),[.120*R,.120*R,.105*R],.06);
  for(const k of['L','R']){
    e([J['sh'+k][0]*.96,J['sh'+k][1]-.005,J['sh'+k][2]+.01],[.050,.105*B.leg,.072],.05,-.25);c(J['sh'+k],J['el'+k],.052,.038,.03);c(J['el'+k],J['wr'+k],.037,.0245,.022);c(J['wr'+k],[J['fp'+k][0],.034,J['fp'+k][2]+.012],.0245,.024,.02);
    e([J['fp'+k][0],.026,J['fp'+k][2]-.010],[.035,.026,.050],.016);
    e([J['hi'+k][0]*.98,J['hi'+k][1]-.055*B.leg,J['hi'+k][2]-.018],[.052,.128*B.leg,.092],.05,.30);c(J['hi'+k],J['kn'+k],.064,.044,.04);c(J['kn'+k],J['ho'+k],.041,.0235,.026);c(J['ho'+k],[J['bp'+k][0],.036,J['bp'+k][2]+.012],.0235,.0235,.02);
    e([J['bp'+k][0],.026,J['bp'+k][2]-.016],[.034,.026,.050],.016);}
  const U=B.bush,T=['tail0','tail1','tail2','tail3','tail4'],rr=[.034,.052,.064,.060,.022].map(r=>.010+(r-.010)*U);for(let i=0;i<4;i++)c(J[T[i]],J[T[i+1]],rr[i],rr[i+1],i?.018:.03);
  return O;}
function dogDist(O,x,y,z){let d=1e9;for(let i=0;i<O.length;i++){const o=O[i];let q;
    if(o.t){const px=x-o.a[0],py=y-o.a[1],pz=z-o.a[2],D=o.d;let t=(px*D[0]+py*D[1]+pz*D[2])/o.l;t=t<0?0:t>1?1:t;const ex=px-D[0]*t,ey=py-D[1]*t,ez=pz-D[2]*t;q=Math.sqrt(ex*ex+ey*ey+ez*ez)-(o.ra+(o.rb-o.ra)*t);}
    else{const X=x-o.c[0],Y0=y-o.c[1],Z0=z-o.c[2],Y=Y0*o.co+Z0*o.si,Z=Z0*o.co-Y0*o.si,a=X/o.r[0],b=Y/o.r[1],c=Z/o.r[2],l=Math.sqrt(a*a+b*b+c*c);if(l<.02)q=-o.m;else{const A=a/o.r[0],B=b/o.r[1],C=c/o.r[2];q=l*(l-1)/Math.sqrt(A*A+B*B+C*C);}}
    if(d>1e8){d=q;continue;}const k=o.k,h=k-Math.abs(d-q);d=(d<q?d:q)-(h>0?h*h/(4*k):0);}
  return d;}
/* the skin at spacing S: one corner in each cell the surface goes through, drawn in to it exactly */
function dogNet(O,bb,S){const[X,Y,Z]=[0,1,2].map(i=>Math.ceil((bb[i+3]-bb[i])/S)+1),V=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
  /* a block at a time: one that's well clear of the surface needs only its sign */
  for(let c=0;c<Z;c+=4)for(let b=0;b<Y;b+=4)for(let a=0;a<X;a+=4){const m=dogDist(O,bb[0]+(a+1.5)*S,bb[1]+(b+1.5)*S,bb[2]+(c+1.5)*S),far=Math.abs(m)>S*4.6+.012;
    for(let k=c;k<Math.min(Z,c+4);k++)for(let j=b;j<Math.min(Y,b+4);j++)for(let i=a;i<Math.min(X,a+4);i++)V[id(i,j,k)]=far?m:dogDist(O,bb[0]+i*S,bb[1]+j*S,bb[2]+k*S);}
  const C=new Int32Array(X*Y*Z).fill(-1),pos=[],idx=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const v=[];let m=0;for(let c=0;c<8;c++){const w=V[id(i+(c&1),j+(c>>1&1),k+(c>>2))];v.push(w);if(w<0)m++;}if(!m||m===8)continue;
      let x=0,y=0,z=0,q=0;for(const[a,b]of E)if(v[a]<0!==v[b]<0){const t=v[a]/(v[a]-v[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;q++;}
      C[id(i,j,k)]=pos.length/3;pos.push(bb[0]+(i+x/q)*S,bb[1]+(j+y/q)*S,bb[2]+(k+z/q)*S);}
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const a=V[id(i,j,k)]<0;for(const[di,dj,dk,u,w]of[[1,0,0,[0,1,0],[0,0,1]],[0,1,0,[0,0,1],[1,0,0]],[0,0,1,[1,0,0],[0,1,0]]]){const b=V[id(i+di,j+dj,k+dk)]<0;if(a===b)continue;
        const f=(p,q)=>C[id(i-u[0]*p-w[0]*q,j-u[1]*p-w[1]*q,k-u[2]*p-w[2]*q)],A=f(0,0),B=f(1,0),D=f(1,1),F=f(0,1);if(A<0||B<0||D<0||F<0)continue;a?idx.push(A,B,D,A,D,F):idx.push(A,D,B,A,F,D);}}
  const nor=[],e=.004;for(let i=0;i<pos.length;i+=3)for(let it=0;it<2;it++){const x=pos[i],y=pos[i+1],z=pos[i+2],d=dogDist(O,x,y,z);let a=dogDist(O,x+e,y,z)-dogDist(O,x-e,y,z),b=dogDist(O,x,y+e,z)-dogDist(O,x,y-e,z),c=dogDist(O,x,y,z+e)-dogDist(O,x,y,z-e);const l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;if(it<1){pos[i]-=a*d;pos[i+1]-=b*d;pos[i+2]-=c*d;}else nor.push(a,b,c);}
  return{pos,nor,idx};}

/* ================= from skin to dog: colours, joints and hair ================= */
const dogSeg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy+(p[2]-a[2])*dz)/(dx*dx+dy*dy+dz*dz||1);t=t<0?0:t>1?1:t;return Math.hypot(a[0]+dx*t-p[0],a[1]+dy*t-p[1],a[2]+dz*t-p[2]);};
/* what colour the coat is at a spot: where is 'body', 'head', 'ear', 'leg' or 'tail' */
function dogCoat(B,J,K,seed){const top=new THREE.Color(...K.top),mid=new THREE.Color(...K.mid),low=new THREE.Color(...K.low),H=J.head,C=new THREE.Color(),n3=(x,y,z,f)=>vnoise(x*f+seed*7+z*f*.7+90,y*f+z*f*.8+seed+90);
  return(where,x,y,z,nx,ny,nz)=>{const s=Math.abs(x),w=(n3(s,y,z,18)-.5),w2=n3(x,y,z,46)-.5;let q=0;      /* q: 0 pale, 1 the dark of the saddle */
    if(where==='body'){const v=(y-(J.spine[1]-.05-.02*B.girth)+w*.075)/.075;q=smooth(-.35,.85,v);if(z<J.chest[2]-.03&&nz<-.25)q*=1-smooth(-.25,-.72,nz)*smooth(J.neck[1]+.16,J.neck[1]+.03,y+w*.05);if(K.collar)q*=1-smooth(.10,.055,Math.abs(z-(J.neck[2]+.04)+(y-J.neck[1])*.35)+w*.03);if(K.saddle)q=smooth(-.1,.9,v)*smooth(J.chest[2]-.12,J.chest[2]+.02,z);if(K.mask===1)q=1;}
    if(where==='leg'){const hi=z>0?J.kn_y:J.el_y;q=smooth(hi-.02,hi+.16,y+w*.09)*(s>.06?1:.35);if(K.saddle)q*=.12;if(K.mask===1)q=1;}
    if(where==='tail'){q=smooth(-.55,.15,B.tail==='curl'?(z>J.tail1[2]-.01?nz:ny)+w:ny+.35+w);if(K.blaze&&z>J.tail3[2]+.03)q=0;if(K.mask===1)q=1;}
    if(where==='ear')q=1;
    if(where==='head'){const X=s/HS,Y=(y-H[1])/HS,Z=(z-H[2])/HS,M=K.mask;
      /* pale: muzzle, cheeks and a patch over each eye. dark: the crown, coming down between the eyes to a point */
      const crown=smooth(.018,.050,Y+w*.018+(-Z-.05)*.10-.006),cheek=smooth(-.045,.01,Z+w*.02)*smooth(-.02,.03,Y+w*.02),brow=smooth(.016,.008,Math.hypot((X-.025)*.8,(Y-.055))+w2*.004)*smooth(-.02,-.05,Z),bar=smooth(.015,.006,X+w2*.006)*smooth(-.115,-.07,Z)*smooth(-.01,.01,Y),face=smooth(-.055,-.10,Z);
      q=Math.max(crown*(1-face*.75),cheek*.9,bar*.9*smooth(.05,.3,M))*(1-brow);q=Math.max(q,smooth(.032,.020,Math.hypot(X-.036,(Y-.030)*1.1))*smooth(.45,.75,M));if(M<.1)q*=.6;
      if(K.blaze){q=1-smooth(.030,.012,X-.014*face-.012*smooth(0,-.05,Y)*face+w2*.006)*smooth(.06,.0,Z);if(Z<-.10&&Y<.02)q=Math.min(q,smooth(.022,.034,X));}
      if(K.saddle)q=Math.max(face*.95,q*.55);if(M===1)q=1;}
    C.copy(low);if(q>0)C.lerp(mid,smooth(0,.5,q)).lerp(top,smooth(.42,.95,q));
    if(K.stripe)C.multiplyScalar(1-K.stripe*smooth(.55,.85,Math.sin(z*46+y*22+n3(x,y,z,9)*9)*.5+.5)*(where==='leg'?.7:1));
    if(K.bib&&(where==='body'&&nz<-.35&&s<.07+w*.05&&y<J.neck[1]+.06||where==='leg'&&y<.075))C.setRGB(.80,.79,.77);
    if(K.grey&&where==='head')C.lerp(low,clamp(.55*smooth(-.03,-.09,z-H[2])+.25*(w2+.5),0,1));
    if(K.rough)C.multiplyScalar(.82+.36*n3(x,y,z,70));C.multiplyScalar(.93+.14*n3(x,y,z,34));
    return C;};}
/* one shape in one coat: a ready-made geometry. lo: the rough copy for further off */
const _dogG=new Map(),_dogWts=new Map(),_dogN=new Map(),dogNetOf=(id,f)=>{let n=_dogN.get(id);if(!n)_dogN.set(id,n=f());return n;};   /* the skins are the same for every dog of a build */
function dogGeo(bk,ck,eyes,seed,lo){const id=[bk,ck,eyes,seed,lo?1:0].join();let g=_dogG.get(id);if(g)return g;const B=DOGBUILD[bk],J=dogSkeleton(bk).J,K=DOGCOATS[ck],S=lo?.036:.0165,Sh=lo?.024:.0095,paint=dogCoat(B,J,K,seed||0);
  const wk=bk+(lo?1:0),wc=_dogWts.get(wk)||[],wn=wc.length;let wi=0;if(!wn)_dogWts.set(wk,wc);
  const P_=[],N=[],C=[],I=[],Q=[],W=[],F=[],bone=(p,where)=>{if(wn)return wc[wi++];const b=boneOf(p,where);wc.push(b);return b;},boneOf=(p,where)=>{   /* the four nearest bones, softly */
      const L=[],/* a curled tail hangs over his back, but it isn't any of his back's business */off=where==='tail'?1.6*Math.max(0,Math.hypot(p[0]-J.tail0[0],p[1]-J.tail0[1],p[2]-J.tail0[2])-.055):0,seg=(n,a,b,r)=>L.push([dogBi[n],Math.max(0,dogSeg(p,a,b)-r)+(n[0]==='t'?0:off)]),k=p[0]<0?'L':'R';
      if(where!=='leg'){seg('root',J.root,J.spine,.09);seg('spine',J.spine,J.chest,.10);seg('chest',J.chest,J.neck,.10);seg('neck',J.neck,J.head,.08);seg('tail0',J.tail0,J.tail1,.02);if(where==='tail'){seg('tail1',J.tail1,J.tail2,.03);seg('tail2',J.tail2,J.tail3,.03);seg('tail3',J.tail3,J.tail4,.02);}}
      if(where!=='tail'){if(where==='leg'&&p[1]>J.el_y){seg('root',J.root,J.spine,.09);seg('chest',J.chest,J.neck,.10);}seg('sh'+k,J['sh'+k],J['el'+k],.045);seg('el'+k,J['el'+k],J['wr'+k],.03);seg('wr'+k,J['wr'+k],J['fp'+k],.03);seg('hi'+k,J['hi'+k],J['kn'+k],.055);seg('kn'+k,J['kn'+k],J['ho'+k],.03);seg('ho'+k,J['ho'+k],J['bp'+k],.03);}
      L.sort((a,b)=>a[1]-b[1]);const T=L.slice(0,4).map(l=>[l[0],1/Math.pow(.010+l[1],2.6)]),s=T.reduce((a,b)=>a+b[1],0);while(T.length<4)T.push([0,0]);return[T.map(t=>t[0]),T.map(t=>t[1]/s)];},
    put=(p,n,c,f,q,w)=>{P_.push(...p);N.push(...n);C.push(c.r,c.g,c.b);F.push(f);Q.push(...q);W.push(...w);return P_.length/3-1;},one=n=>[[dogBi[n],0,0,0],[1,0,0,0]];
  /* ---- the trunk, legs and tail */
  {const O=dogShapes(B,J,'body'),z1=Math.max(J.tail1[2],J.tail2[2],J.tail3[2],J.tail4[2])+.15,wd=.21*Math.max(1,B.girth),M=dogNetOf(bk+lo+'b',()=>dogNet(O,[-wd,-.02,J.neck[2]-.20,wd,Math.max(J.head[1]+.05,J.tail2[1]+.10,J.tail3[1]+.12),z1],S)),k0=P_.length/3;
   for(let i=0;i<M.pos.length;i+=3){const p=M.pos.slice(i,i+3),n=M.nor.slice(i,i+3),k=p[0]<0?'L':'R',dT=Math.min(dogSeg(p,J.tail0,J.tail1)+.012,dogSeg(p,J.tail1,J.tail2),dogSeg(p,J.tail2,J.tail3),dogSeg(p,J.tail3,J.tail4)),dl=Math.min(dogSeg(p,J['el'+k],J['wr'+k]),dogSeg(p,J['wr'+k],J['fp'+k]),dogSeg(p,J['kn'+k],J['ho'+k]),dogSeg(p,J['ho'+k],J['bp'+k]));
     const where=dT<.075&&p[2]>J.root[2]+.09&&(B.tail==='curl'?p[1]>J.tail0[1]:dT<.05)||B.tail==='curl'&&dT<.12&&p[1]>J.tail0[1]+.065?'tail':dl<.062&&p[1]<J.spine[1]-.10?'leg':'body',c=paint(where,...p,...n).clone();
     let f=where==='leg'?smooth(.05,J.el_y+.08,p[1])*.62+.12:where==='tail'?.55+1.05*B.bush*smooth(0,.06,Math.hypot(p[1]-J.tail0[1],p[2]-J.tail0[2])):.62+.55*smooth(J.chest[2]+.12,J.neck[2],p[2])*smooth(J.chest[1]-.12,J.chest[1]+.02,p[1])+.45*smooth(-.4,-.9,n[1])*smooth(J.root[2]+.1,J.spine[2],p[2]);
     if(where==='body'&&n[2]>.4&&p[1]<J.root[1])f+=.5;if(p[1]<.030&&n[1]<-.5){c.setRGB(.10,.085,.085);f=0;}
     put(p,n,c,Math.max(0,f),...bone(p,where));}
   for(const i of M.idx)I.push(k0+i);}
  /* ---- the head */
  {const O=dogShapes(B,J,'head'),H=J.head,b=.122,M=dogNetOf(bk+lo+'h',()=>dogNet(O,[-b,H[1]-.13,H[2]-.12-.135*B.nose,b,H[1]+.125,H[2]+.085],Sh)),k0=P_.length/3,mouth=new THREE.Color(.20,.055,.06),lip=new THREE.Color(.05,.04,.045);
   for(let i=0;i<M.pos.length;i+=3){const p=M.pos.slice(i,i+3),n=M.nor.slice(i,i+3),Y=(p[1]-H[1])/HS,Z=(p[2]-H[2])/HS,X=Math.abs(p[0])/HS,c=paint('head',...p,...n).clone();let f=.42+.75*smooth(-.05,.03,Z)+.35*smooth(0,-.05,Y)*smooth(-.07,-.02,Z);
     const eye=Math.hypot(X-.0345,Y-.031,(Z+.094)*.6);if(eye<.0165){c.lerp(lip,smooth(.0165,.0125,eye));f*=.15;}if(Z<-.075)f*=smooth(-.13*B.nose,-.05,Z)*.9+.10;
     if(n[1]<-.62&&Z<-.07&&X<.028){c.copy(n[1]<-.85?mouth:lip);f=0;}
     /* the neck end of the head goes with the neck, or it would tear when it turns */
     const w=smooth(.075,-.005,Z-Y*.6);put(p,n,c,f,[dogBi.head,dogBi.neck,0,0],[w,1-w,0,0]);}
   for(const i of M.idx)I.push(k0+i);}
  {const O=dogShapes(B,J,'jaw'),q=J.jaw,M=dogNetOf(bk+lo+'j',()=>dogNet(O,[-.055,q[1]-.045,q[2]-.075-.11*B.nose,.055,q[1]+.050,q[2]+.06],Sh*.85)),k0=P_.length/3;
   for(let i=0;i<M.pos.length;i+=3){const p=M.pos.slice(i,i+3),n=M.nor.slice(i,i+3),c=paint('head',p[0],p[1]-.02,p[2],...n).clone();let f=.22;if(n[1]>.25){c.setRGB(.24,.07,.075);f=0;}if(n[1]>.55&&Math.abs(p[0])<.010)c.setRGB(.60,.24,.26);put(p,n,c,f,...one('jaw'));}for(const i of M.idx)I.push(k0+i);}
  /* ---- small things that aren't furry: eyes, nose, teeth, lids */
  const solid=(geo,m,n,col,f)=>{geo=geo.index?geo.toNonIndexed():geo;geo.applyMatrix4(m);const a=geo.attributes.position,b=geo.attributes.normal,c=new THREE.Color();for(let i=0;i<a.count;i++){const p=[a.getX(i),a.getY(i),a.getZ(i)];typeof col==='function'?c.copy(col(p)):c.setRGB(...col);I.push(put(p,[b.getX(i),b.getY(i),b.getZ(i)],c,f||0,...one(n)));}},
    M4=(p,s,rx)=>new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,0,0)),new THREE.Vector3(...s)),sph=(a,b)=>new THREE.SphereGeometry(1,a,b),H=J.head,Nn=B.nose,nc=K.nose||[.035,.032,.036];
  for(const[s,k]of[[-1,'L'],[1,'R']]){const p=J['lid'+k],L=(eyes||'brown').split('/'),ec=DOGEYES[L[s>0?L.length-1:0]],D=new THREE.Vector3(s*.26,.03,-1).normalize(),t=new THREE.Color(),v=new THREE.Vector3();
    solid(sph(lo?8:18,lo?6:14),M4(p,[.0150,.0150,.0150]),'head',q=>{const a=v.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize().angleTo(D);return a<.40?t.setRGB(.012,.010,.012):a<.82?t.setRGB(...ec).multiplyScalar(a>.72?.38:.80+.35*smooth(.40,.7,a)):t.setRGB(.09,.075,.075);},-1);
    solid(sph(6,5),M4([p[0]+D.x*.0139+.0026,p[1]+D.y*.0139+.0054,p[2]+D.z*.0139],[.0025,.0025,.0016]),'head',[1.5,1.5,1.5],-1);
    solid(new THREE.SphereGeometry(1,lo?8:16,lo?4:8,0,Math.PI*2,0,Math.PI*.62),M4(p,[.0165,.0165,.0165]),'lid'+k,q=>paint('head',q[0],q[1]+.006,q[2],0,0,-1).multiplyScalar(q[1]<p[1]-.001?.22:.80),0);
    /* the ears: a cupped triangle with thickness, hair at the edges and a pale lining */
    const E=B.ear,e=J['ear'+k],hh=.102*(E>0?Math.max(.8,E):.95)*(B.earK||1),ww=.0440*(E>.9?1:E<.05?1.15:1)*(B.earK?1+(B.earK-1)*.55:1),NU=lo?4:8,NV=lo?3:7,lin=new THREE.Color(.62,.50,.46).multiply(new THREE.Color(K.low[0]+.15,K.low[1]+.15,K.low[2]+.15));
    const lay=o=>{const k0=P_.length/3;for(let v=0;v<=NV;v++)for(let u=0;u<=NU;u++){const a=v/NV,b=u/NU*2-1,wd=ww*Math.pow(1-a,.62)*(1+.35*a*(1-a)),fold=E>=.9?0:Math.max(0,a-(E>.4?.52:E>.1?.36:.10));
          let x=e[0]+b*wd+s*a*.010,y=e[1]-.014+a*hh,z=e[2]+.006+(b*b*.020-.010)*(1-a*.7)+a*.004;
          /* a tip, or a whole ear, that hangs forwards or down */
          if(fold>0){const f=fold*hh;y=e[1]-.014+(a-fold)*hh;if(E>.1){y+=f*.05-f*f*7;z-=f*.95+.004;x+=s*f*.10;}else{y-=f*.80;z-=f*.18;x+=s*f*.62;}}
          z+=o*.0062*(1-a*.55);const l=Math.hypot(.25,.15,.95),c=paint('ear',x,y,z,0,0,o).clone();if(o<0)c.lerp(lin,.62*(1-Math.abs(b)*.6)*(1-a*.5));
          put([x,y,z],[s*.25/l,.15/l,o*.95/l],c,o>0?.62*(1-.5*a):.30*(1-Math.abs(b)*.8),...one('ear'+k));}
        for(let v=0;v<NV;v++)for(let u=0;u<NU;u++){const a=k0+v*(NU+1)+u,b=a+1,c=a+NU+1,d=c+1;o>0?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d);}return k0;},A=lay(1),Z=lay(-1);
    const rim=[];for(let v=0;v<=NV;v++)rim.push(v*(NU+1));for(let v=NV;v>=0;v--)rim.push(v*(NU+1)+NU);for(let i=1;i<rim.length;i++){const a=A+rim[i-1],b=A+rim[i],c=Z+rim[i-1],d=Z+rim[i];I.push(a,c,b,b,c,d,a,b,c,b,d,c);}
    if(!lo){solid(new THREE.ConeGeometry(.0032,.013,6),M4([s*.0155,H[1]-.030,H[2]-(.075+.082*Nn)*HS],[1,1,1],Math.PI),'head',[.86,.84,.78],0);solid(new THREE.ConeGeometry(.0028,.011,6),M4([s*.0135,J.jaw[1]+.013,H[2]-(.073+.082*Nn)*HS],[1,1,1]),'jaw',[.86,.84,.78],0);}}
  {const t=new THREE.Color();solid(sph(lo?8:14,lo?6:10),M4([0,H[1]+.010,H[2]-(.088+.108*Nn)*HS],[.0195,.0150,.0140],-.25),'head',q=>{const X=Math.abs(q[0]),Y=q[1]-H[1]-.010;return t.setRGB(...nc).multiplyScalar(Y>.006?1.9:Math.hypot(X-.0088,Y+.001)<.0043?.25:1);},-1);}
  /* the tongue starts at its joint and hangs over the front of the jaw */
  {const q=J.tongue,k0=P_.length/3,NV=8,c=new THREE.Color();for(let v=0;v<=NV;v++)for(let u=0;u<=4;u++){const a=v/NV,b=u/2-1,wd=.0125*(1+.35*a)*Math.sqrt(Math.max(.05,1-Math.pow(a,5))),over=smooth(.30,.75,a),y=q[1]+.010+Math.abs(b)*.003-over*(a-.3)*.085,z=q[2]+.03-Math.min(a,.52)*.105*Nn;c.setRGB(.76,.30,.34).multiplyScalar(Math.abs(b)<.3?.82:1);put([b*wd,y,z],[0,.8,-.6],c,-1,...one('tongue'));if(v&&u){const d=k0+v*5+u;I.push(d-6,d-5,d-1,d-5,d,d-1,d-6,d-1,d-5,d-5,d-1,d);}}}
  g=new THREE.BufferGeometry();const A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));A('position',P_,3);A('normal',N,3);A('color',C,3);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(Q,4));A('skinWeight',W,4);A('aFu',F.map(f=>[f,0]).flat(),2);g.setIndex(I);
  g.userData.fur=()=>g.userData.f||(g.userData.f=dogFur(g,I));_dogG.set(id,g);return g;}
/* the coat: the same skin again a few times over, each a little further out. The shader leaves only hairs of it */
const DOGSHELLS=6;
function dogFur(g,I){const a=g.attributes,keep=[],map=new Map(),F=a.aFu.array,T=[];for(let i=0;i<I.length;i+=3){const q=[I[i],I[i+1],I[i+2]];if(q.some(k=>F[k*2]<=.04))continue;for(const k of q){if(!map.has(k)){map.set(k,keep.length);keep.push(k);}T.push(map.get(k));}}
  const n=keep.length,o=new THREE.BufferGeometry(),cp=(k,s,X)=>{const A=new X(n*DOGSHELLS*s),src=a[k].array;for(let l=0;l<DOGSHELLS;l++)for(let i=0;i<n;i++)for(let c=0;c<s;c++)A[(l*n+i)*s+c]=k==='aFu'&&c?(l+1)/DOGSHELLS:src[keep[i]*s+c];o.setAttribute(k,new THREE.BufferAttribute(A,s));};
  cp('position',3,Float32Array);cp('normal',3,Float32Array);cp('color',3,Float32Array);cp('skinIndex',4,Uint16Array);cp('skinWeight',4,Float32Array);cp('aFu',2,Float32Array);
  const X=new Uint32Array(T.length*DOGSHELLS);for(let l=0;l<DOGSHELLS;l++)for(let i=0;i<T.length;i++)X[l*T.length+i]=T[i]+l*n;o.setIndex(new THREE.BufferAttribute(X,1));return o;}

/* ---- the material: the skin, and the hairs. uFur: how deep the coat is ---- */
const dogMats=new Map();
function dogCoatMat(depth,hair){const k=depth+(hair?'h':'');let m=dogMats.get(k);if(m)return m;
  m=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:hair?0x000000:0x101010,shininess:30}),{key:'dog'+(hair?'h':''),beam:false,uniforms:{uFur:{value:depth}},
    vert:'attribute vec2 aFu;uniform float uFur;varying vec2 vFu;varying vec3 vRP;',
    vertMain:hair?'vFu=aFu;vRP=position;{float L=uFur*aFu.x,t=aFu.y;vec3 lie=vec3(0.,-.45,.85);lie-=normal*dot(lie,normal);transformed+=normal*L*t*(1.-.25*t)+lie*L*t*t*.75;}':'vFu=aFu;vRP=position;',
    frag:'varying vec2 vFu;varying vec3 vRP;float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}\n',
    color:hair?`{float px=max(length(dFdx(vRP)),length(dFdy(vRP))),fq=exp2(floor(log2(clamp(.95/px,110.,1100.))));vec3 q=vRP*fq;float h=h31(floor(q)+1007.),cl=vn(vRP.xz*62.+vRP.y*41.+40.),len=(.30+.70*h)*(.55+.6*cl);float t=vFu.y;if(t>len)discard;diffuseColor.rgb*=mix(.70,1.12,t)*(.94+.12*h);}`
      :`if(vFu.x>0.){float a=clamp(fwidth(vRP.z)*160.,0.,1.);float s=vn(vec2(vRP.x*210.+vRP.y*150.,vRP.z*36.+vRP.y*30.)+90.)*.6+vn(vec2(vRP.y*230.,vRP.z*60.+vRP.x*120.)+90.)*.4;diffuseColor.rgb*=mix(.78+.40*s,.97,a);}`,
    emissive:BEAM_SOFT+'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.05,.82,.58)*uNight*.26;if(vFu.x<-.5)totalEmissiveRadiance+=diffuseColor.rgb*(.10+.12*(1.-uNight));'});m.skinning=true;dogMats.set(k,m);return m;}

/* ---- a harness: webbing, the same few straps for every dog, wrapped round its own barrel ---- */
const _dogH=new Map();
function dogHarness(bk,col){const id=bk+col;let g=_dogH.get(id);if(g)return g;const S=dogSkeleton(bk),J=S.J,B=DOGBUILD[bk],O=dogShapes(B,J,'body').slice(0,-4),C=new THREE.Color(col),D=C.clone().multiplyScalar(.55),P_=[],N=[],K=[],Q=[],W=[],I=[];
  const lift=.012+B.fur*.86,hit=(o,d)=>{let t=.30;for(let i=0;i<26;i++){const q=dogDist(O,o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(Math.abs(q)<.001)break;t-=q*.8;if(t<0)break;}return[o[0]+d[0]*(t+lift),o[1]+d[1]*(t+lift),o[2]+d[2]*(t+lift)];};
  const wt=p=>{const L=[['root',J.root,J.spine,.09],['spine',J.spine,J.chest,.10],['chest',J.chest,J.neck,.10],['neck',J.neck,J.head,.08]].map(([n,a,b,r])=>[dogBi[n],1/Math.pow(.010+Math.max(0,dogSeg(p,a,b)-r),2.6)]),s=L.reduce((a,b)=>a+b[1],0);return[L.map(l=>l[0]),L.map(l=>l[1]/s)];};
  /* a strap through a run of points, w wide, lying flat */
  const strap=(L,out,w)=>{const k0=P_.length/3;L.forEach((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=out(p),s=[t[1]*n[2]-t[2]*n[1],t[2]*n[0]-t[0]*n[2],t[0]*n[1]-t[1]*n[0]],l=Math.hypot(...s)||1,[qi,qw]=wt(p);for(const u of[-1,-.55,.55,1]){for(let q=0;q<3;q++)P_.push(p[q]+s[q]/l*w*u-(Math.abs(u)>.9?n[q]*.006:0));N.push(...n);const c=Math.abs(u)>.9?D:C;K.push(c.r,c.g,c.b);Q.push(...qi);W.push(...qw);}if(i)for(let u=0;u<3;u++){const a=k0+i*4+u-4,b=a+1,c=a+4,d=c+1;I.push(a,c,b,b,c,d,a,b,c,b,d,c);}});};
  const ring=(c,ax)=>{const L=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI*2;L.push(hit(c,[Math.sin(a),Math.cos(a)*ax[0],Math.cos(a)*ax[1]]));}return L;},axis=y0=>p=>{const l=Math.hypot(p[0],p[1]-y0)||1;return[p[0]/l,(p[1]-y0)/l,0];};
  const nb=[0,J.neck[1]-.015,J.neck[2]+.045],cb=[0,J.chest[1]-.04,J.chest[2]+.10],tb=[0,J.root[1],J.root[2]+.02];
  strap(ring(nb,[.86,.51]),axis(nb[1]),.013);strap(ring(cb,[1,0]),axis(cb[1]),.012);
  for(const s of[-1,1]){const L=[],M=[];for(let i=0;i<=16;i++){const t=i/16,z=lerp(nb[2]+.02,tb[2]+.085,t),a=s*.62*Math.cos(t*Math.PI*1.5),b=s*lerp(1.95,.35,t*t);L.push(hit([0,lerp(nb[1],tb[1],t),z],[Math.sin(a),Math.cos(a),0]));M.push(hit([0,lerp(nb[1]-.03,tb[1],t),z],[Math.sin(b),Math.cos(b),0]));}const o=axis(lerp(nb[1],tb[1],.5));strap(L,o,.011);strap(M,o,.011);}
  g=new THREE.BufferGeometry();const A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));A('position',P_,3);A('normal',N,3);A('color',K,3);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(Q,4));A('skinWeight',W,4);g.setIndex(I);_dogH.set(id,g);return g;}
/* bootees, for a rough trail: a stitched bag on each paw, with a strap round the top */
const _dogB=new Map();
function dogBooties(bk,col){const id=bk+col;let g=_dogB.get(id);if(g)return g;const J=dogSkeleton(bk).J,p=new GB(),C=new THREE.Color(col),D=new THREE.Color(0x24262c),b=[];for(const f of[1,0])for(const k of['L','R']){const q=J[(f?'fp':'bp')+k],w=J[(f?'wr':'ho')+k],k0=p.k;blob(p,[q[0],.030,q[2]-.012],[.043,.034,.061],C);p.tube([q[0],.030,q[2]+.012],[lerp(q[0],w[0],.5),.088,lerp(q[2]+.01,w[2],.35)],.040,.034,12,C);p.tube([lerp(q[0],w[0],.45),.072,lerp(q[2]+.01,w[2],.28)],[lerp(q[0],w[0],.5),.090,lerp(q[2]+.01,w[2],.35)],.0385,.0365,12,D);for(let i=k0;i<p.k;i++)b.push(dogBi[(f?'wr':'ho')+k]);}
  g=p.build();g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(b.flatMap(i=>[i,0,0,0]),4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(b.flatMap(()=>[1,0,0,0]),4));_dogB.set(id,g);return g;}
let _harMat=null;const dogHarMat=()=>{if(!_harMat){_harMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x222222}),{key:'dogharn',beam:false,emissive:BEAM_SOFT});_harMat.skinning=true;}return _harMat;};

/* ================= a dog ================= */
const _dogS=new Map();
function dogSkeleton(bk){let s=_dogS.get(bk);if(s)return s;const B=DOGBUILD[bk],J=dogJoints(B);J.el_y=J.elL[1];J.kn_y=J.knL[1];const len=(a,b)=>Math.hypot(J[a][0]-J[b][0],J[a][1]-J[b][1],J[a][2]-J[b][2]);
  s={J,B,inv:DOGBONES.map(n=>new THREE.Matrix4().makeTranslation(-J[n][0],-J[n][1],-J[n][2])),off:DOGBONES.map(n=>{const p=DOGPAR[n]?J[DOGPAR[n]]:[0,0,0];return J[n].map((v,i)=>v-p[i]);}),leg:{f:[len('shL','elL'),len('elL','wrL')],h:[len('hiL','knL'),len('knL','hoL')]}};_dogS.set(bk,s);return s;}
/* ---- poses: how the whole dog's held.
   h height of the hips, hz along; rp pitch rr roll ry yaw of the hips; s* spine, c* chest, n* neck, d* head (p pitch, y yaw, r roll); jaw; tg tongue; ear 1 up -1 flat; lid 1 shut; t0 t1 t2 tail; ty tail to the side
   f: front left, front right, back left, back right: [out, up, back, heel lifted] from where they stand */
const DOGK=['h','hz','rp','rr','ry','sp','sy','cp','cy','np','ny','dp','dy','dr','jaw','tg','ear','lid','t0','t1','t2','ty','x','t3'],DOGKI=Object.fromEntries(DOGK.map((k,i)=>[k,i])),DOGN=DOGK.length+16;
const DOGPOSE={
  stand:{},
  proud:{np:.30,dp:-.10,t0:.10,ear:1},
  sniff:{h:-.02,rp:-.05,np:-1.05,dp:-.35,cp:-.12,t0:-.2,ear:.6,f:[[0,0,-.03,0],[0,0,.05,0],[0,0,0,0],[0,0,0,0]]},
  sit:{h:-.265,hz:.02,rp:.76,sp:.10,cp:-.06,np:-.18,dp:-.50,t0:-1.75,t1:-.70,t2:-.55,t3:-.90,ty:.45,f:[[0,0,.065,0],[0,0,.065,0],[.035,0,-.135,0],[.035,0,-.135,0]]},
  howl:{h:-.265,hz:.02,rp:.80,sp:.14,cp:.02,np:.62,dp:.42,jaw:.34,ear:-.75,lid:.75,t0:-1.75,t1:-.70,t2:-.55,t3:-.90,ty:.3,f:[[0,0,.07,0],[0,0,.07,0],[.035,0,-.135,0],[.035,0,-.135,0]]},
  howlup:{np:.85,dp:.50,jaw:.34,ear:-.75,lid:.7,cp:.10,t0:-.25},
  lie:{h:-.315,hz:.02,rp:.02,sp:.02,cp:.08,np:.16,dp:-.06,t0:-1.45,t1:-.70,t2:-.45,t3:-.80,ty:.55,f:[[.012,.005,-.155,0],[.012,.005,-.155,0],[.055,0,-.170,-.8],[.055,0,-.170,-.8]]},
  rest:{h:-.322,hz:.02,rr:.10,sp:-.02,cp:-.02,np:-.62,dp:.18,lid:.55,ear:.2,t0:-1.45,t1:-.70,t2:-.45,t3:-.80,ty:.8,f:[[.02,.003,-.165,0],[0,.003,-.150,0],[.055,0,-.170,-.8],[.055,0,-.170,-.8]]},
  curl:{h:-.330,hz:-.02,rr:.22,sp:-.10,sy:-.66,cy:-.80,ny:-.86,np:-.78,cp:-.16,dy:-.52,dp:-.10,dr:.20,lid:1,ear:-.15,t0:-1.45,t1:-.70,t2:-.45,t3:-.80,ty:1.35,f:[[-.02,.012,.06,0],[-.02,.012,.02,0],[.04,0,-.15,0],[0,.012,-.17,0]]},
  bow:{rp:-.50,sp:-.12,cp:.14,np:.52,dp:.30,jaw:.18,tg:.7,ear:.9,t0:.35,f:[[.03,0,-.17,0],[.03,0,-.17,0],[.02,0,.03,0],[.02,0,.03,0]]},
  stretch:{h:.012,rp:-.44,sp:-.12,cp:.06,np:.32,dp:.22,jaw:.30,ear:-.6,lid:.9,t0:.15,t1:.2,f:[[.01,0,-.185,0],[.01,0,-.185,0],[0,0,.03,0],[0,0,.03,0]]},
  drink:{h:-.03,rp:-.14,np:-.78,dp:-.22,cp:-.14,t0:-.1,ear:.55,f:[[.02,0,.02,0],[.02,0,.02,0],[0,0,0,0],[0,0,0,0]]},
  strhind:{h:-.02,hz:-.05,rp:.02,sp:.10,np:.18,ear:.2,lid:.4,t0:-.3,f:[[0,0,-.02,0],[0,0,-.02,0],[0,0,.05,0],[0,.03,.24,1]]},
  belly:{h:-.29,rr:2.75,sp:.12,sy:.20,cp:.12,np:.20,dp:-.10,dy:.25,jaw:.16,tg:.8,ear:-.8,lid:.25,t0:.1,ty:.4,air:1,f:[[.03,.30,.02,1.1],[.02,.26,.05,1.2],[.03,.24,-.10,-.7],[.03,.28,-.07,-.7]]},
  beg:{h:-.265,hz:.02,rp:.80,sp:.12,cp:.02,np:.02,dp:-.40,ear:1,t0:-.95,t1:-.35,ty:.2,dr:.30,f:[[0,0,.07,0],[0,.20,-.06,.9],[.035,0,-.135,0],[.035,0,-.135,0]]}};
const _dogPV=new Map();
function dogPoseV(name){let v=_dogPV.get(name);if(v)return v;v=new Float32Array(DOGN);const p=DOGPOSE[name]||{};v[DOGKI.ear]=.8;for(const k in p)if(k in DOGKI)v[DOGKI[k]]=p[k];(p.f||[]).forEach((f,i)=>v.set(f,DOGK.length+i*4));_dogPV.set(name,v);return v;}
const _dq=new THREE.Quaternion(),_dq2=new THREE.Quaternion(),_dq3=new THREE.Quaternion(),_de=new THREE.Euler(0,0,0,'YXZ'),_dv=new THREE.Vector3(),_dv2=new THREE.Vector3(),_dv3=new THREE.Vector3(),_dv4=new THREE.Vector3(),_dv5=new THREE.Vector3(),_dgF=new THREE.Matrix4(),_dgB=new THREE.Matrix4(),_dqF=new THREE.Quaternion(),_dqB=new THREE.Quaternion();
class Dog{
  constructor(o){this.o=o;const S=this.S=dogSkeleton(o.breed),B=this.B=S.B;this.size=B.size*(o.size||1);this.seed=(o.seed||1)*1.7;this.g=new THREE.Group();this.g.visible=false;
    this.bones=DOGBONES.map((n,i)=>{const b=new THREE.Bone();b.position.set(...S.off[i]);b.rotation.order='YXZ';return b;});this.b={};DOGBONES.forEach((n,i)=>{this.b[n]=this.bones[i];if(DOGPAR[n])this.bones[dogBi[DOGPAR[n]]].add(this.bones[i]);});
    /* the bones stay near the middle of their own space, and the mesh carries them out into the world: nothing shivers 28 km from the origin */
    this.skel=new THREE.Skeleton(this.bones,S.inv);this.I=new THREE.Matrix4();
    this.cur=dogPoseV('stand').slice();this.to=dogPoseV('stand');this.pose='stand';this.k=5;Object.assign(this,{v:0,vs:0,ph:this.seed,gal:0,x:0,y:0,z:0,yaw:0,pitch:0,lookY:0,lookP:0,ly:0,lp:0,wag:0,wg:0,pant:0,pn:0,bend:0,bd:0,shake:0,jaw:0,jw:0,hop:0,blink:0,t:this.seed*7});}
  mesh(g,m){const q=new THREE.SkinnedMesh(g,m);q.bindMode='detached';q.bind(this.skel,this.I);q.frustumCulled=false;q.receiveShadow=true;this.g.add(q);return q;}
  /* built the first time it's needed */
  make(){const o=this.o;this.hi=dogGeo(o.breed,o.coat,o.eyes,o.seed,false);this.lo=dogGeo(o.breed,o.coat,o.eyes,o.seed,true);this.m=this.mesh(this.lo,dogCoatMat(this.B.fur,false));this.m.castShadow=true;this.g.scale.setScalar(this.size);if(!this.g.parent)scene.add(this.g);}
  harness(on,col){this.hon=on?col||0xc4281e:0;if(!this.m)return;if(on&&!this.har)this.har=this.mesh(dogHarness(this.o.breed,this.hon),dogHarMat());if(this.har)this.har.visible=!!on;if(this.boots){if(on&&!this.bt)this.bt=this.mesh(dogBooties(this.o.breed,this.boots),dogHarMat());if(this.bt)this.bt.visible=!!on;}}
  at(x,y,z,yaw){this.x=x;this.y=y;this.z=z;this.yaw=yaw;}
  want(n,k){if(this.pose!==n){this.pose=n;this.to=dogPoseV(n);}this.k=k||5;return this;}
  run(v){this.v=v;}
  /* d: how far from your eyes. Close to, the good skin and the hairs; far off, neither */
  show(d){const on=d<240;if(this.g.visible!==on)this.g.visible=on;if(!on)return false;if(!this.m){this.make();if(this.hon)this.harness(true,this.hon);}const near=d<(this.near?20:17);if(near!==this.near){this.near=near;this.m.geometry=near?this.hi:this.lo;}
    const f=d<(this.fr?9.5:8)&&this.B.fur>.004&&GFX.q>0;if(f!==!!this.fr){this.fr=f;if(f&&!this.fur)this.fur=this.mesh(this.hi.userData.fur(),dogCoatMat(this.B.fur,true));if(this.fur)this.fur.visible=f;}return true;}
  /* the nose in the world, for breath */
  nose(o){return o.set(0,0,-.20*this.B.nose).applyMatrix4(this.b.head.matrixWorld).applyMatrix4(this.g.matrix);}
  tick(dt){const c=this.cur,B=this.b,S=this.S,J=S.J,K=DOGKI,tm=this.t+=dt,e=1-Math.exp(-dt*this.k);for(let i=0;i<DOGN;i++)c[i]+=(this.to[i]-c[i])*e;
    this.vs+=(this.v-this.vs)*Math.min(1,dt*6);const v=this.vs,mv=smooth(.12,.7,v),L=S.B.leg*this.size;this.gal+=((v>5?1:0)-this.gal)*Math.min(1,dt*4);const G=this.gal,trot=1-G;
    /* the stride gets longer before it gets quicker */
    const cyc=v<.02?0:lerp(clamp(1+v*.42,1,2.9),clamp(2.05+v*.105,2.4,3.4),G)/Math.sqrt(L);this.ph+=dt*cyc*6.2832;const ph=this.ph;
    const go=(a,b,k)=>{this[a]+=((this[b]||0)-this[a])*Math.min(1,dt*k);};go('ly','lookY',6);go('lp','lookP',6);go('wg','wag',5);go('pn','pant',2.5);go('bd','bend',7);go('jw','jaw',14);
    const br=Math.sin(tm*(1.6+this.pn*13)),bob=mv*(trot*Math.abs(Math.sin(ph))*.018+G*Math.sin(ph-.6)*.038),pitch=mv*G*Math.sin(ph+.55)*.105,flex=mv*G*Math.sin(ph+2.1)*.20,sh=this.shake>0?Math.sin(tm*44)*.30*Math.min(1,this.shake*3):0;this.shake=Math.max(0,this.shake-dt);
    B.root.position.set(c[K.x],J.root[1]+c[K.h]*S.B.leg-mv*(.020+.028*G)+bob,J.root[2]+c[K.hz]);B.root.rotation.set(c[K.rp]+pitch+flex*.5,c[K.ry]-this.bd*.16,c[K.rr]+sh*.5);
    B.spine.rotation.set(c[K.sp]-flex*.7,c[K.sy]-this.bd*.22,sh*.4);B.chest.rotation.set(c[K.cp]-flex*.45+.006*br,c[K.cy]-this.bd*.22,-sh*.7);
    const nd=mv*(trot*Math.sin(ph*2)*.03-G*Math.sin(ph+.55)*.12),low=-.34*mv*(.35+.65*G);B.neck.rotation.set(c[K.np]+low+nd+this.lp*.45,c[K.ny]+this.ly*.55-this.bd*.12,sh*.6);B.head.rotation.set(c[K.dp]-low*.72-nd*.6+this.lp*.5,c[K.dy]+this.ly*.5,c[K.dr]+sh*1.2);
    B.jaw.rotation.x=-Math.max(c[K.jaw],this.pn*(.20+.045*Math.sin(tm*21)),this.jw);const tg=clamp(Math.max(c[K.tg],this.pn),0,1);B.tongue.scale.set(1,.35+.65*tg,.30+.70*tg);B.tongue.rotation.x=-.10*this.pn*Math.sin(tm*21);
    /* ears: pricked and turning about, laid back at a run, flopping when they're the sort that hang */
    const er=c[K.ear]*(1-.55*mv*G)-this.pn*.05,fl=mv*(1-S.B.ear)*Math.sin(ph*2)*.30,ec=clamp(er,0,1);for(const s of[-1,1]){const tw=.6*Math.max(0,Math.sin(tm*.9+s*1.7+this.seed)-.72);(s<0?B.earL:B.earR).rotation.set(lerp(.95,-.04,clamp(er,-.2,1.05))+fl,s*(-.12+.55*clamp(.5-er,0,1)+tw*.6),s*lerp(-.55,.02,ec));}
    this.blink-=dt;if(this.blink<-.13)this.blink=1.5+(Math.sin(tm*7.7+this.seed)+1)*2.4;const lid=Math.max(.30,c[K.lid],this.blink<0?1:0);for(const l of[B.lidL,B.lidR]){l.scale.setScalar(.96+.04*lid);l.rotation.x=lerp(1.15,0,lid);}
    /* tail: up and over, wagging from the root, streaming a bit at speed */
    const wg=this.wg*Math.sin(tm*(9+3*this.wg))*.55+mv*Math.sin(ph)*.07,curl=S.B.tail==='curl',st=mv*G*(curl?-.30:.45);B.tail0.rotation.set(-c[K.t0]*(curl?1:.42)-st-this.wg*(curl?.05:.45),c[K.ty]*.5+wg,0);B.tail1.rotation.set(-c[K.t1]*(curl?1:.5)-(curl?0:st*.3),c[K.ty]*.4+wg*.8,0);B.tail2.rotation.set(-c[K.t2]*(curl?1:.6)+(curl?mv*Math.sin(ph*2)*.07:0),c[K.ty]*.3+wg*.7,0);B.tail3.rotation.set(curl?-c[K.t3]:0,c[K.ty]*(curl&&c[K.t3]?.5:0)+wg*.6,0);
    for(const b of[B.root,B.spine,B.chest]){b.updateMatrix();if(b===B.root)b.matrixWorld.copy(b.matrix);else b.matrixWorld.multiplyMatrices(b.parent.matrixWorld,b.matrix);}_dgF.copy(B.chest.matrixWorld).invert();_dgB.copy(B.root.matrixWorld).invert();_dqF.setFromRotationMatrix(_dgF);_dqB.setFromRotationMatrix(_dgB);const air=DOGPOSE[this.pose]&&DOGPOSE[this.pose].air;
    for(let i=0;i<4;i++){const f=i<2,s=i%2?1:-1,k=i%2?'R':'L',A=B[(f?'sh':'hi')+k],E=B[(f?'el':'kn')+k],Wb=B[(f?'wr':'ho')+k],w=J[(f?'wr':'ho')+k],p=J[(f?'fp':'bp')+k],q=DOGK.length+i*4,len=S.leg[f?'f':'h'];
      /* on his back, his left is where his right was: or every leg reaches across to the other side */const sd=Math.cos(c[K.rr]);let x=(p[0]+s*c[q])*(sd<.9?sd:1),y=c[q+1],z=p[2]+c[q+2],a=c[q+3];
      if(mv>.001){/* where in its step this paw is: a trot goes in opposite pairs, a gallop back pair then front pair */
        const o=lerp(f===(s>0)?0:.5,f?(s>0?.52:.42):(s>0?.10:0),G),u=((ph/6.2832+o)%1+1)%1,D=lerp(.55,.34,G),amp=Math.min(lerp(.155,f?.205:.225,G)*S.B.leg,v/Math.max(.3,cyc)*D*.5/this.size);let sz,sy=0,sa;
        if(u<D){const t=u/D;sz=lerp(-amp,amp,t);sa=smooth(.72,1,t)*.55;}else{const t=(u-D)/(1-D),b=t*t*(3-2*t);sz=lerp(amp,-amp,b);sy=Math.sin(Math.PI*Math.pow(t,.85))*lerp(.055,f?.115:.10,G);sa=(1-t)*(f?1.15:.85)*Math.sin(Math.PI*clamp(t*1.15,0,1))+.55*(1-smooth(0,.25,t));}
        x=lerp(x,p[0]*(1-.25*G),mv);z=lerp(z,p[2]+sz-(f?.012:-.012),mv);y=lerp(y,sy,mv);a=lerp(a,sa,mv);}
      /* the wrist or hock is over the paw, brought forward as the heel lifts */
      const oy=w[1],oz=w[2]-p[2]+.030,ca=Math.cos(a),sa=Math.sin(a);_dv.set(x+w[0]-p[0],y+oy*ca+oz*sa,z-.030-oy*sa+oz*ca);
      const l1=len[0],l2=len[1];_dv.applyMatrix4(f?_dgF:_dgB).sub(A.position);let d=_dv.length();const mx=(l1+l2)*.995,mn=Math.abs(l1-l2)+.02;if(d>mx){_dv.multiplyScalar(mx/d);d=mx;}else if(d<mn){_dv.multiplyScalar(mn/(d||1e-4));d=mn;}
      _dv2.copy(_dv).divideScalar(d);const along=(d*d+l1*l1-l2*l2)/(2*d),side=Math.sqrt(Math.max(0,l1*l1-along*along));_dv3.set(s*.25*(air?sd:1),air?-.2:0,f?1:-1);_dv3.addScaledVector(_dv2,-_dv3.dot(_dv2)).normalize();
      _dv4.copy(_dv2).multiplyScalar(along).addScaledVector(_dv3,side);   /* the elbow or knee */
      A.quaternion.setFromUnitVectors(_dv5.copy(E.position).normalize(),_dv3.copy(_dv4).normalize());_dq2.setFromUnitVectors(_dv5.copy(Wb.position).normalize(),_dv3.copy(_dv).sub(_dv4).normalize());E.quaternion.copy(A.quaternion).invert().multiply(_dq2);
      /* and the paw flat, whatever the leg's doing */
      if(air)Wb.rotation.set(f?-.9:.5,0,0);else{_dq.copy(f?_dqF:_dqB);_de.set(-a,0,0);_dq.multiply(_dq3.setFromEuler(_de));Wb.quaternion.copy(_dq2).invert().multiply(_dq);}}
    B.root.updateMatrixWorld(true);
    const g=this.g;g.position.set(this.x,this.y+this.hop,this.z);_de.set(this.pitch,this.yaw,0);g.quaternion.setFromEuler(_de);g.updateMatrix();}
}
