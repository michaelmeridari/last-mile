/* ---------- the townspeople themselves: bodies, clothes, hair, and who gets which ----------
   people.js decides who's about, where they are and what they're doing. This file makes and draws them.
   - Clothes are tables of rings pushed out onto one shared surface in which trunk, arms and legs run into each other, so there are no seams.
     aW says how much of the arm's (x) or the leg's (y) turn each point follows. The poses are the shader's (PPL_VERT).
   - crowd(BODY[kind],mat,n) still gives one thing with a place for each person, and putPerson() still fills it, but that thing isn't drawn: folkPack()
     shares everybody out among a few instanced meshes hung on it. Near: one for each outfit, one for his hair and one for hers, and one for hats and
     masks and things in the hand when anybody has them. Further off everybody goes into a single mesh a fifth of the weight.
   - Who somebody is (outfit, face, build, hair) comes from what look() and variety() rolled for them, by a sum, so nobody's dice are disturbed and two
     riders see the same person. The same person in explicit clothes (a uniform, a named character) keeps to them.
   It's loaded before people.js, which has the modelling kit, so nothing here is made until somebody needs drawing. */
const FOLKS={G:{},K:null,sig:0,near:24,draws:0};
function folkKit(){if(FOLKS.K)return FOLKS.K;const PI2=Math.PI*2;
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},g2=v=>Math.exp(-v*v),{min,max,abs,hypot,sin,cos,PI,sign,pow,sqrt}=Math,mix=(a,b,t)=>a+(b-a)*t;
/* ---- the shared surface ---- */
/* a run of rings [y, half width, front, back, middle x, middle z], smoothed and looked up every millimetre */
function loft(T,e,side){const lo=T[0][0],hi=T[T.length-1][0],n=Math.ceil((hi-lo)*1000)+1,q=new Float32Array(n*5);
  for(let i=0;i<n;i++){const y=min(hi,lo+i/1000);let a=1;while(a<T.length-1&&T[a][0]<y)a++;const A=T[a-1],B=T[a],Z=T[max(0,a-2)],C=T[min(T.length-1,a+1)],h=B[0]-A[0]||1e-6,t=(y-A[0])/h;
    for(let k=1;k<6;k++){const v=r=>r[k]||0,d=(u,w)=>(v(w)-v(u))/((w[0]-u[0])||1e-6);let m0=d(Z,B),m1=d(A,C);const s=d(A,B);if(s===0)m0=m1=0;else{if(m0/s<0)m0=0;if(m1/s<0)m1=0;m0=sign(s)*min(abs(m0),3*abs(s));m1=sign(s)*min(abs(m1),3*abs(s));}
      const t2=t*t,t3=t2*t;q[i*5+k-1]=(2*t3-3*t2+1)*v(A)+(t3-2*t2+t)*h*m0+(3*t2-2*t3)*v(B)+(t3-t2)*h*m1;}}
  const L={T,lo,hi,e:e||1,side:side||0,at(k,y){const x=max(0,min(n-1.001,(y-lo)*1000)),i=x|0,f=x-i;return q[i*5+k]*(1-f)+q[(i+1)*5+k]*f;}};
  L.f=(x,y,z)=>{const Y=max(lo,min(hi,y)),w=max(1e-4,L.at(0,Y)),dx=x-L.at(3,Y),dz=z-L.at(4,Y),D=max(1e-4,L.at(dz<0?1:2,Y)),p=2/L.e,rho=pow(pow(abs(dx/w),p)+pow(abs(dz/D),p),1/p),r=hypot(dx,dz);
    const d=rho>1e-6?r-r/rho:-min(w,D),ey=abs(y-Y);return ey>0?(d>0?hypot(d,ey):max(d,ey)):d;};return L;}
const smin=(a,b,k)=>{if(k<=0)return min(a,b);const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
const grad=(F,x,y,z,e)=>{const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return[a/l,b/l,c/l];};
/* where the arm belongs to the arm, and where the leg belongs to the leg: one rule for every sheet, so they stay together */
const armB=y=>ss(1.235,1.325,y),armX=x=>ss(.090,.190,abs(x));
const hipY=y=>ss(.975,.80,y),hipX=x=>ss(0,.050,abs(x));
const W_TR=(x,y)=>[armB(y)*armX(x),hipY(y)*0],W_AR=(x,y)=>[mix(1,armX(x),armB(y)),0],W_LE=(x,y)=>[0,hipY(y)*mix(1,hipX(x),ss(.765,.845,y))],W_0=()=>[0,0];
class Folk extends Body{
  constructor(){super();this.w=[];this.wf=W_0;this.split=false;}
  v(x,y,z,nx,ny,nz){const p=this.part,w=this.wf(x,y,z);if(this.split)this.part=x<0?5:7;super.v(x,y,z,nx,ny,nz);this.part=p;this.w.push(w[0],w[1]);return this.k-1;}
  on(wf,split){this.wf=wf;this.split=!!split;return this;}
  build(){const g=super.build();g.setAttribute('aW',new THREE.Float32BufferAttribute(this.w,2));return g;}
}
/* push the rings of L at the heights ys out onto the surface F. Points that would be deep inside something else stay hidden */
function wrap(L,F,ys,n,o){o=o||{};const R=ys.map((yy,j)=>{const lip=Array.isArray(yy)?yy[1]:0,y=lip?yy[0]:yy,cx=L.at(3,y),cz=L.at(4,y),w=L.at(0,y),f=L.at(1,y),b=L.at(2,y),r=[];
    for(let i=0;i<=n;i++){let t=(i%n)/n*PI*2;if(o.gap){const k=i-n*.75,q=n*.25,g=pow(min(.95,o.gap(y)/w),1/L.e);if(abs(k)<q&&k)t=PI*1.5+sign(k)*mix(Math.asin(g),PI/2,(abs(k)-1)/(q-1));}const c=pkSe(cos(t),L.e),s=pkSe(sin(t),L.e),dx=w*c,dz=(s<0?f:b)*s,r0=hypot(dx,dz)||1e-5,ux=dx/r0,uz=dz/r0;let q=r0,d=F(cx+ux*q,y,cz+uz*q),k=0;const cap=typeof o.cap==='function'?o.cap(y):o.cap||.05;
      while(d<-1.5e-4&&k++<22&&q<r0+cap){q+=max(-d*.75,.0004);d=F(cx+ux*q,y,cz+uz*q);}const hid=q>=r0+cap;if(hid)q=r0*.96;if(o.push)q+=o.push(t,y,cx+ux*q,cz+uz*q);if(lip)q*=lip;
      const p=[cx+ux*q,y+(lip?(o.up===undefined?.010:o.up):0),cz+uz*q];r.push({p,n:lip?[-ux*.5,-.8,-uz*.5]:grad(F,cx+ux*q,max(y,L.lo+.004),cz+uz*q,.002),hid});}
    return r;});return R;}
/* paint: a tone, one for each gap, or a function (gap, column, middle of the cell) */
function skin(b,R,paint,flip){const M=new Map(),N=R[0].length;for(let j=0;j<R.length-1;j++)for(let i=0;i<N-1;i++){const c=[R[j][i],R[j+1][i],R[j+1][i+1],R[j][i+1]];if(c.every(q=>q.hid&&(q.p[1]>1.35||q.p[1]<1||q.cut)))continue;
    const m=[0,1,2].map(k=>(c[0].p[k]+c[2].p[k])/2),t=typeof paint==='function'?paint(j,i,m):Array.isArray(paint)?paint[j]:paint;if(t===-1)continue;
    const id=[[j,i],[j+1,i],[j+1,i+1],[j,i+1]].map(([a,q])=>{const k=(a*1000+q)+'/'+t;let v=M.get(k);if(v===undefined){b.tone(t);const P=R[a][q],s=flip?-1:1;v=b.v(P.p[0],P.p[1],P.p[2],P.n[0]*s,P.n[1]*s,P.n[2]*s);M.set(k,v);}return v;});
    const same=(a,q)=>hypot(a.p[0]-q.p[0],a.p[1]-q.p[1],a.p[2]-q.p[2])<1e-6;if(!same(c[1],c[2]))flip?b.i.push(id[0],id[2],id[1]):b.i.push(id[0],id[1],id[2]);if(!same(c[0],c[3]))flip?b.i.push(id[0],id[3],id[2]):b.i.push(id[0],id[2],id[3]);}}
const seq=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n));

const arm=(k,cuff)=>[[.902,.0345*cuff,.0375*cuff,.0370*cuff,.2140,0],[.93,.0355*mix(k,cuff,.6),.0395*mix(k,cuff,.6),.0385*mix(k,cuff,.6),.2136,0],[.985,.0385*k,.0435*k,.0425*k,.2120,0],[1.06,.0405*k,.0465*k,.0465*k,.2095,0],[1.125,.0405*k,.0455*k,.0485*k,.2060,.002],[1.18,.0425*k,.0490*k,.0500*k,.2030,.002],[1.25,.0450*k,.0545*k,.0535*k,.1975,.001],[1.30,.0465*k,.0570*k,.0555*k,.1900,0],[1.34,.0440*k,.0550*k,.0535*k,.1840,0],[1.368,.0385*k,.0490*k,.0480*k,.1770,0],[1.390,.0290,.0390,.0390,.1690,0],[1.402,.0170,.0250,.0250,.1620,0],[1.408,.001,.001,.001,.158,0]];
const leg=(k,hem)=>[[.040,.0470*hem,.0600*hem,.0560*hem,.0905,.004],[.066,.0480*hem,.0590*hem,.0555*hem,.0905,.006],[.105,.0465*hem,.0525*hem,.0560*hem,.0905,.010],[.16,.0465*k,.0500*k,.0565*k,.0905,.013],[.26,.0500*k,.0515*k,.0640*k,.0905,.013],[.36,.0530*k,.0535*k,.0690*k,.0905,.010],[.44,.0535*k,.0575*k,.0640*k,.0905,.003],[.50,.0555*k,.0640*k,.0615*k,.0905,-.001],[.56,.0590*k,.0680*k,.0650*k,.0905,-.002],[.66,.0665*k,.0790*k,.0750*k,.0905,-.002],[.76,.0745*k,.0890*k,.0890*k,.0905,0],[.84,.0790,.0945,.1040,.0895,.003],[.92,.0740,.0920,.1060,.0860,.004],[.98,.060,.078,.090,.080,.004],[1.0,.02,.03,.03,.075,.004]];
const PEL=[[.795,.030,.045,.050],[.815,.095,.080,.090],[.85,.145,.100,.118],[.90,.163,.108,.126],[.95,.158,.108,.116],[1.0,.146,.104,.100],[1.02,.140,.098,.096]];
/* trunks, from the bottom up: [height, half width, front, back] */
const TR={
    jacket:[[.835,.178,.146,.150],[.89,.184,.148,.150],[.97,.180,.144,.136],[1.05,.175,.140,.126],[1.13,.174,.138,.122],[1.21,.175,.135,.122],[1.28,.171,.129,.123],[1.335,.166,.117,.120],[1.375,.158,.101,.111],[1.402,.143,.087,.100],[1.425,.121,.076,.090],[1.450,.092,.067,.079],[1.485,.066,.060,.068]],
    knit:[[.858,.166,.134,.140],[.885,.182,.148,.150],[.93,.186,.150,.146],[1.00,.182,.147,.134],[1.08,.177,.142,.126],[1.16,.175,.138,.122],[1.24,.173,.133,.123],[1.30,.167,.124,.122],[1.335,.166,.116,.120],[1.375,.158,.101,.111],[1.402,.143,.087,.100],[1.425,.121,.076,.090],[1.450,.092,.067,.079],[1.485,.066,.060,.068]],
    coat:[[.52,.236,.196,.204],[.60,.231,.190,.198],[.72,.219,.179,.187],[.84,.205,.166,.174],[.94,.190,.152,.156],[1.03,.176,.141,.136],[1.12,.171,.135,.125],[1.20,.173,.133,.123],[1.28,.171,.128,.124],[1.335,.167,.118,.121],[1.375,.160,.102,.112],[1.402,.145,.088,.101],[1.425,.123,.077,.091],[1.450,.094,.068,.080],[1.485,.068,.061,.069]],
    skirt:[[.44,.222,.184,.196],[.55,.213,.175,.187],[.70,.199,.160,.172],[.82,.186,.146,.158],[.90,.174,.133,.143],[.97,.156,.121,.121],[1.03,.147,.114,.108]]
};
TR.tee=TR.knit.map(r=>r[0]<1.3?[r[0],r[1]*.965,r[2]*.95,r[3]*.96]:r);
/* ---- heads and hair ---- */
const el=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=hypot(a,b,d),k1=hypot(a/r[0],b/r[1],d/r[2]);return k1<1e-6?-min(...r):k0*(k0-1)/k1;};
const cap=(x,y,z,a,b,r0,r1)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],t=max(0,min(1,((x-a[0])*bx+(y-a[1])*by+(z-a[2])*bz)/(bx*bx+by*by+bz*bz)));return hypot(x-a[0]-bx*t,y-a[1]-by*t,z-a[2]-bz*t)-mix(r0,r1,t);};
/* a head: one long curve from the eye to the jaw. Centred between the eyes and the ears, before it's made FHS bigger */
const HEAD=(X,y,z)=>{const x=abs(X);let d=el(x,y,z,[0,.030,.006],[.0785,.0865,.0915]);d=smin(d,el(x,y,z,[0,-.036,-.022],[.0665,.0730,.0640]),.050);d=smin(d,el(x,y,z,[0,-.088,-.046],[.031,.023,.029]),.042);
  d=smin(d,el(x,y,z,[.024,-.034,-.040],[.036,.042,.0395]),.040);d=smin(d,el(x,y,z,[0,.032,-.0660],[.060,.018,.0200]),.036);d=smax(d,-el(x,y,z,[.0335,.004,-.1129],[.024,.021,.0225]),.028);
  d=smin(d,cap(x,y,z,[0,.004,-.0850],[0,-.024,-.1015],.0060,.0105),.018);d=smin(d,el(x,y,z,[0,-.0290,-.1050],[.0135,.0115,.0125]),.011);return smin(d,el(x,y,z,[0,-.062,-.0640],[.034,.026,.0220]),.036);};
const HC=[0,-.012,.004];
/* how far out the skin is, from o along a unit direction */
const ray=(F,o,d,r1)=>{let a=0,b=r1||.16;for(let i=0;i<9;i++){const m=(a+b)/2;F(o[0]+d[0]*m,o[1]+d[1]*m,o[2]+d[2]*m)<0?a=m:b=m;}for(let i=0;i<8;i++){const m=(a+b)/2;F(o[0]+d[0]*m,o[1]+d[1]*m,o[2]+d[2]*m)<0?a=m:b=m;}return(a+b)/2;};
const sph=(A,e)=>[sin(A)*cos(e),sin(e),-cos(A)*cos(e)];   /* A round from the front, + to the right */
const HAZ=[0,3.6,7.6,12.5,18.5,25.5,33.5,43,56,76,103,136,180],HEL=[-90,-66,-52,-43,-38.5,-34.8,-31.5,-29.6,-26.2,-21,-15,-9,-2,5,10.5,17,26,36,47,59,74,90];
const nz=(x,y)=>vnoise(x+31.7,y+17.3)-.5;
const lineM=A=>.0730+.0100*ss(.12,.52,A)-.0510*ss(.60,1.10,A)-.0440*ss(1.08,1.36,A)+.0080*ss(1.45,1.7,A)-.0540*ss(1.7,2.7,A),lineF=A=>.0790-.0110*ss(.10,.60,A)-.0320*ss(.50,1.0,A)-.0280*ss(.95,1.35,A)-.0080*ss(1.4,1.7,A)-.0560*ss(1.7,2.7,A);
function shell(b,o){const F=HEAD,na=o.na,R=[],O0=[0,.012,.006];
  const put=(O,e,a,v)=>{const A=abs(a),d=sph(a,e),rs=o.ys&&O[1]<-.112?.030:ray(F,O,d),P=[O[0]+d[0]*rs,O[1]+d[1]*rs,O[2]+d[2]*rs],t=o.t(A,P[1],sign(a),rs,P,a,v),q=rs+max(t,-.012);return{p:[O[0]+d[0]*q,O[1]+d[1]*q,O[2]+d[2]*q],n:[0,1,0],hid:t<=0,cut:1};};
  const az=i=>((i%na)/na*2-1)*PI;
  if(o.ys)for(const y of o.ys){const r=[];for(let i=0;i<=na;i++)r.push(put([0,y,.006],0,az(i),0));R.push(r);}
  else{/* rows that start on the hairline itself */
    const E=[];for(let i=0;i<=na;i++){const a=az(i),y=o.line(abs(a));let lo=-1.2,hi=1.5;for(let k=0;k<14;k++){const m=(lo+hi)/2,d=sph(a,m);O0[1]+d[1]*ray(F,O0,d)<y?lo=m:hi=m;}E.push(lo);}
    for(const v of o.vs){const r=[];for(let i=0;i<=na;i++)r.push(put(O0,mix(E[i],o.top===undefined?PI/2:o.top,v),az(i),v));R.push(r);}}
  if(o.ys)for(const e of seq(0,90,o.ne||6).slice(1)){const r=[];for(let i=0;i<=na;i++)r.push(put([0,o.ys[o.ys.length-1],.006],e*PI/180,az(i),1));R.push(r);}
  /* normals from the finished shape */
  R.forEach((r,j)=>r.forEach((q,i)=>{const a=R[j][i===na?1:i+1].p,c=R[j][i?i-1:na-1].p,u=R[min(R.length-1,j+1)][i].p,v=R[max(0,j-1)][i].p,s=[a[0]-c[0],a[1]-c[1],a[2]-c[2]],t=[u[0]-v[0],u[1]-v[1],u[2]-v[2]];let n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]];const l=hypot(...n);
    n=l<1e-9?[0,1,0]:n.map(v=>v/l);const w=[q.p[0],q.p[1]-.02,q.p[2]];if(n[0]*w[0]+n[1]*w[1]+n[2]*w[2]<0)n=n.map(v=>-v);q.n=n;}));if(o.ys||o.top===undefined)for(const q of R[R.length-1])q.n=[0,1,0];
  skin(b,R,o.tone||3);}
/* v runs from the hairline (0) to the crown (1); vo(v): nothing at the roots, filling out quickly */
const VS=[0,.06,.14,.25,.38,.53,.69,.85,1],vo=(v,k)=>.0009+ss(0,k||.30,v),m_=v=>ss(-.003,.015,v);
const HAIR={
 short:{vs:VS,t:(A,y,s,rs,P,a,v)=>{const top=ss(.045,.105,y),fr=ss(1.1,.1,abs(a+.25))*ss(.05,.085,y)*ss(1,.35,v);return vo(v,.26)*(mix(.0070,.022,top)+fr*.017*(1+.45*sin(a*5+1))+.0055*sin(a*7+v*9)*ss(1,.7,v)*top);}},
 quiff:{vs:VS,t:(A,y,s,rs,P,a,v)=>{const top=ss(.055,.105,y),fr=ss(1.25,.15,A)*ss(1,.30,v);return vo(v,.22)*(mix(.0045,.018,top)+fr*.036*(1+.15*sin(a*7))+.003*sin(a*9+v*7)*top);}},
 coily:{vs:VS,t:(A,y,s,rs,P,a,v)=>vo(v,.24)*(.024+.017*ss(.03,.11,y)+.010*nz(a*4.1+7,v*8+a))},
 curls:{vs:VS,t:(A,y,s,rs,P,a,v)=>vo(v,.28)*(.034+.010*ss(.04,.11,y)+.024*nz(a*2.6+3,v*7+a)+.004*sin(a*7+v*9)*ss(1,.8,v))},
 set:{vs:VS,t:(A,y,s,rs,P,a,v)=>vo(v,.30)*(.028+.010*ss(1.0,1.6,A)+.0072*sin(a*6+sin(v*9)*1.2)*cos(v*15+a)*ss(1,.75,v)+.005*ss(.05,.11,y))},
 bald:{vs:[0,.12,.30,.50,.70,.86,1],top:.72,t:(A,y,s,rs,P,a,v)=>ss(.98,1.32,A)*ss(0,.25,v)*ss(1,.55,v)*.017-.0012},
 /* swept back from the face and tied: a parting to one side, and the comb's marks */
 back:{vs:VS,t:(A,y,s,rs,P,a,v)=>vo(v,.34)*(.0125+.009*ss(.05,.11,y)*(1-.75*g2((a-.42)/.10)*ss(1,.75,v))+.0032*sin(a*11+v*2)*ss(1,.7,v))},
 /* the long ones: over the ears, with the face left clear */
 bob:{ys:[-.108,-.104,-.090,-.060,-.025,.008,.030],t:(A,y,s,rs,P,a)=>{const R=.1145+.012*ss(1.0,2.6,A)-.030*ss(-.095,-.110,y)-.004*ss(-.02,.05,y),gap=1.02-.42*ss(-.01,.075,y)+.10*ss(-.03,-.10,y),hang=ss(gap,gap+.20,A),m=m_(y-lineF(A));if(y<.034)return max(hang*(R-rs)+.004*sin(a*9)*hang,m*.012)-.0025;return m*mix(.0135,.026,ss(.03,.10,y))+.003*sin(a*9)*m-.0025;}},
 /* the bob's forehead and crown, with everything else drawn back behind the ears, ready to be plaited */
 plaited:{ys:[-.108,-.104,-.090,-.060,-.025,.008,.030],t:(A,y,s,rs,P,a)=>{const m=m_(y-lineF(A));if(y<.034)return m*mix(.0120,.0135,ss(0,.034,y))+.0016*sin(a*11)*m*ss(1.3,1.9,A)-.0025;return m*mix(.0135,.026,ss(.03,.10,y))+.003*sin(a*9)*m-.0025;}},
 long:{ys:[-.225,-.218,-.180,-.125,-.075,-.025,.008,.030],t:(A,y,s,rs,P,a)=>{const R=.1130+.010*ss(1.0,2.6,A)-.040*ss(-.150,-.225,y)+.004*sin(y*60+a*2),gap=1.10-.50*ss(-.01,.075,y)+.55*ss(-.06,-.20,y),hang=ss(gap,gap+.20,A),m=m_(y-lineF(A));if(y<.034)return max(hang*(R-rs)+.0045*sin(a*8)*hang,m*.012)-.0025;return m*mix(.0135,.024,ss(.03,.10,y))*(1-.45*g2((a-.25)/.12)*ss(.06,.10,y))+.003*sin(a*8)*m-.0025;}}};
const hairDo=(b,name,fem)=>{const H=HAIR[name];shell(b,{...H,line:fem?lineF:lineM,na:H.ys?20:24,ne:7});};
/* a lock laid over the forehead: from its tip back towards the crown */
const lock=(b,a0,w,lo,h,sw)=>pkPatch(b,(u,v)=>{const wd=w*pow(sin(PI*(.02+.62*v)),.75),A=a0+sw*(1-v)*(1-v)+u*wd,y=mix(lo,.106,v),r=ray(HEAD,[0,y,.006],sph(A,0)),q=mix(.0045,h,ss(0,.7,v))*(1-.62*u*u)-.012*ss(.78,1,v);return[sin(A)*(r+q),y+.012*sin(PI*v),.006-cos(A)*(r+q)];},4,4,3);
/* everything after this is in the head's own space */
const setHead=b=>{const v=Folk.prototype.v;b.v=function(x,y,z,...n){return v.call(this,x*FHS,y*FHS+FHY,z*FHS,...n);};},unHead=b=>{delete b.v;};
function headSheet(b){const A=HAZ.slice(1).reverse().map(v=>-v).concat(HAZ).map(v=>v*PI/180),R=HEL.map(e=>A.map(a=>{const d=sph(a,e*PI/180),r=ray(HEAD,HC,d),p=[HC[0]+d[0]*r,HC[1]+d[1]*r,HC[2]+d[2]*r];return{p,n:grad(HEAD,...p,mix(.0055,.011,ss(.018,.034,abs(p[0]))*ss(.030,-.005,p[1])*ss(.02,-.03,p[2])))};}));skin(b,R,21);
  for(const s of[-1,1]){const P=(u,v,o)=>{const a=v*PI2,r=sqrt(u),y=-.006+cos(a)*r*.0215,z=.011+sin(a)*r*.0150*(1+.18*cos(a))+(y+.006)*.25;return[s*(.0750+.195*z+o*.72),y,z];};
    pkSheet(b,[[0,.0060],[.55,.0070],[.80,.0125],[1.0,.0095],[.72,-.012]].map(([u,o])=>{const r=[];for(let i=0;i<=8;i++)r.push(P(u,-s*(i%8)/8,o));return r;}).reverse(),21);}}

/* ---- clothes ---- */
const upper=(t,ar)=>{const T=loft(t,.92),L=loft(ar,1);return{T,L,ft:(x,y,z)=>{const k=armB(y);return smin(T.f(x,y,z),L.f(abs(x),y,z)+(1-k)*.09,.075*k+1e-4);},fa:s=>(x,y,z)=>{const k=armB(y);return smin(T.f(x,y,z)+(1-k)*.09,L.f(s*x,y,z),.075*k+1e-4);}};};
const lower=lg=>{const P=loft(PEL,.95),L=loft(lg,1),k=.030;return{P,L,f:(x,y,z)=>{const q=ss(.74,.82,y);return smin(P.f(x,y,z)+(1-q)*.06,smin(L.f(abs(x),y,z),L.f(-abs(x),y,z)+(1-q)*.05,k*q+1e-4),k*q+1e-4);}};};
const mir=(L,s)=>s>0?L:{...L,at:(k,y)=>k===3?-L.at(3,y):L.at(k,y)};
/* a point on the front (or back) of the clothes, off metres out */
const front=F=>(x,y,off,back)=>{const s=back?1:-1;let a=0,b=.32;for(let i=0;i<16;i++){const m=(a+b)/2;F(x,y,s*m)<0?a=m:b=m;}return[x,y,s*(a+(off||0))];};
const SHOES={flat:[[0,.036,.128,.052,0],[.008,.039,.134,.055,0],[.014,.038,.132,.054,0],[.030,.036,.110,.052,0],[.044,.034,.040,.050,.004]],boot:[[0,.046,.140,.060,0],[.006,.049,.147,.064,0],[.030,.049,.146,.064,0],[.034,.046,.142,.060,0],[.060,.045,.128,.058,0],[.082,.043,.080,.056,0],[.115,.044,.050,.054,.004],[.170,.047,.052,.056,.008]],shoe:[[0,.041,.136,.055,0],[.006,.0445,.144,.059,0],[.024,.0445,.143,.059,0],[.028,.0415,.138,.056,0],[.050,.041,.114,.055,0],[.070,.039,.066,.053,0],[.092,.038,.042,.050,.006]]};
const shoe=(b,s,kind,t)=>{const x=s*.0905,T=kind==='low'?SHOES.boot.slice(0,7):SHOES[kind];b.s(s<0?5:7,4).on(()=>[0,1]);t=t||(kind==='boot'||kind==='low'?26:4);
  pkSheet(b,T.map(([y,w,f,q,z])=>pkRing(10,y*1.08,w*1.19,f*1.03,q*1.04,x,z,.80).map(p=>{const u=p[2]<-.03?(-.03-p[2])/.11:0;return[p[0]+s*.010*u,p[1]+.006*u*u*(y<.01?1:.3),p[2]];})),T.slice(1).map((_,i)=>i<(kind==='flat'?2:3)?31:t));};
/* tone: one, or by height. tuck: from here up they're under something and keep well inside it */
function legs(b,Lw,o){const wf=o.lap?(x,y)=>[1,W_LE(x,y)[1]]:W_LE,f=Lw.f,ys=o.ys||[.13,.19,.27,.35,.42,.465,.50,.54,.60,.68,.765,.83,.90,.96],push=o.tuck?(t,y)=>-.018*ss(o.tuck,o.tuck+.045,y):0,t=o.tone||2,T=typeof t==='function'?(j,i,m)=>t(m[1]):t;
  for(const s of[-1,1]){b.s(s<0?5:7,2).on(wf);skin(b,wrap(mir(Lw.L,s),f,(o.bare?[]:[[o.hem||.040,.80],o.hem||.040]).concat(o.hem?[]:o.bare?[.06,.085]:[.066,.095],ys.filter(y=>y>(o.hem||0)+.01)),10,{cap:.045,up:.006,push}),T);}
  b.s(5,2).on(wf,true);skin(b,wrap(Lw.P,f,[.797,.812,.84,.88,.93,.985],14,{cap:.05,push}),T);}
const neck=(b,fem)=>{const k=1.10*(fem?.90:1);b.s(0,0).on(W_0);pkSheet(b,[[1.41,.072,.060,.076,0],[1.45,.0600,.054,.064,.004],[1.49,.0545,.049,.0575,.004],[1.535,.0530,.043,.0545,.006],[1.58,.0520,.036,.050,.012]].map(([y,w,f,r,z])=>pkRing(12,y,w*k,f*k,r*k,0,z)),[0,0,13,13]);};
/* collars: rings [y, half width, front, back] from inside the neck outwards */
const ring=(b,L,t,n,tip,z)=>pkSheet(b,L.map(([y,w,f,k])=>pkRing(n||16,y,w,f,k,0,z===undefined?.004:z,1,tip===undefined?-.12:tip)),t);
const FORE=[[.892,.0225,.0275,.026],[.93,.0265,.0310,.030],[1.0,.0330,.0375,.036],[1.06,.0360,.0400,.039],[1.13,.0375,.0415,.0415],[1.20,.0390,.0440,.0430],[1.26,.040,.045,.044]],armAt=y=>pkLin(y,[[.89,.214],[1.0,.2115],[1.13,.206],[1.26,.196]]);
/* t: which trunk, a: sleeve and cuff, l: leg and hem, f: cut for her */
const CUT={jacket:{t:'jacket',a:[1,1],l:[1,1]},knit:{t:'knit',a:[1.03,.96],l:[1,1]},tee:{t:'tee',a:[1.0,1],l:[1,1]},work:{t:'knit',a:[.97,1],l:[1.1,1.12]},coat:{t:'coat',a:[1.02,1.1],l:[.92,.9],f:1},skirt:{t:'knit',a:[.96,.92],l:[.84,.84],f:1},
  hood:{t:'knit',a:[1.06,1.02],l:[1.02,1]},staff:{t:'tee',a:[.98,.92],l:[.98,.98]},staffr:{t:'tee',a:[.98,.92],l:[.98,.98]},police:{t:'jacket',a:[1.06,1.06],l:[1.02,1]},rider:{t:'jacket',a:[1.03,1.02],l:[1.0,.96]}};
const AY=[.906,.925,.955,1.0,1.045,1.085,1.115,1.145,1.19,1.24,1.285,1.32,1.345,1.366,1.386],TY=[1.19,1.245,1.285,1.32,1.35,1.376,1.398,1.415,1.435,1.457];
function dressed(k){const C=CUT[k],b=new Folk(),fem=!!C.f,U=upper(TR[C.t],arm(C.a[0]*1.12,C.a[1]*1.24)),Lw=lower(leg(C.l[0]*1.07,C.l[1]*1.20)),n=20,T=U.T,on=front(U.ft),top0=TR[C.t][0][0],tuck=max(.80,top0-.002),rolled=k==='work'||k==='staffr',tee=k==='tee',wool=k==='knit'||k==='skirt',staff=k==='staff'||k==='staffr',closed=k==='police'||k==='rider';
  /* s: the side it's on, so that u runs the same way on both */
  const strip=(f,nu,nv,t,s,o)=>pkPatch(b,s<0?(u,v)=>f(-u,v):f,nu,nv,t,o),two=f=>{f(-1);f(1);};
  const casual=k==='jacket'||wool&&!fem||tee||k==='hood';
  if(k==='skirt')legs(b,Lw,{tuck,lap:1,tone:36,bare:true,ys:[.13,.19,.27,.35,.42,.465,.50,.54,.62,.72,.82]});
  else legs(b,Lw,{tuck,lap:k==='coat',tone:k==='work'?32:k==='coat'||casual?y=>y<.50?15:2:2,hem:k==='work'?.082:k==='coat'?.10:closed?.115:undefined});
  two(s=>shoe(b,s,k==='work'?'low':k==='coat'||closed?'boot':k==='skirt'?'flat':'shoe',closed?5:0));
  if(k==='work')two(s=>{b.s(s<0?5:7,34).on(W_LE);skin(b,wrap(mir(Lw.L,s),Lw.f,[.080,.082,.122,.125],10,{push:(t,y)=>y>.0815&&y<.123?.006:.001}),34);});
  if(casual)two(s=>{b.s(s<0?5:7,2,23).on(W_LE);skin(b,wrap(mir(Lw.L,s),Lw.f,[[.468,.86],.468,.50,.56],10,{push:(t,y)=>y<.53?.012:.002}),2);});   /* shorts */
  /* trunk */
  const open=k==='jacket'?y=>mix(.036,.058,ss(.95,1.38,y)):null,ys=(k==='jacket'?[top0,.875,.92,.97,1.02,1.07,1.13]:k==='coat'?[top0,.60,.70,.80,.875,.94,1.0,1.05,1.10]:closed?[top0,.875,.94,.985,1.020,1.08,1.13,1.165,1.205]:[top0,top0+.004,top0+.036,.94,.98,1.03,1.08,1.13]).concat(closed?TY.slice(1):TY);
  const TP=wool||k==='hood'&&0?23:1;b.s(0,1).on(W_TR);
  const band=y=>y>.98&&y<1.13||y>1.19&&y<1.285;   /* stripes, for those who have them */
  skin(b,wrap(T,U.ft,[[top0,.93]].concat(ys),n,{cap:y=>y>1.33?.09:.05,gap:open}),(j,i,m)=>open&&(i===n*.75||i===n*.75-1)?22:k==='police'&&(m[1]>.985&&m[1]<1.02||m[1]>1.165&&m[1]<1.205)?25:k==='rider'&&m[1]>1.165&&m[1]<1.205?6:closed&&m[1]<.875?5:(wool||k==='hood'||tee)&&m[1]<top0+.036?(tee?1:wool?27:7):(k==='knit'||tee)&&band(m[1])?(j%2?16:TP):TP);
  if(k==='jacket'){/* open, over a shirt: the two edges stand off it, and turn into lapels */
    two(s=>{b.s(0,7).on(W_TR);strip((u,v)=>{const y=mix(top0-.002,1.425,v),k=ss(1.02,1.32,y)*ss(1.445,1.36,y),x=open(y)-.004+(u+1)*(.0065+.024*k);return on(s*x,y,.0085-.004*(u+1)*(1-k));},3,10,28,s);strip((u,v)=>on(s*(.108+.026*u),.965+.052*v-.010*u,.0055),2,1,35,s);strip((u,v)=>on(s*(.090+.027*u),1.235+.022*v,.0055),2,1,35,s);});
    b.s(0,22).on(W_TR);ring(b,[[1.425,.086,.070,.084],[1.468,.071,.060,.072],[1.476,.068,.058,.068],[1.462,.060,.052,.060]],22,14,-.10);b.s(0,7).on(W_0);ring(b,[[1.462,.070,.050,.072],[1.492,.076,.056,.079],[1.478,.092,.068,.094],[1.436,.117,.086,.110]],28,16,-.26);}
  if(k==='knit'){b.s(0,22).on(W_0);ring(b,[[1.440,.080,.064,.078],[1.484,.069,.059,.069],[1.478,.079,.068,.078],[1.448,.098,.084,.092]],22,16,-.16);b.s(0,27);ring(b,[[1.425,.106,.078,.098],[1.440,.106,.080,.098],[1.458,.092,.072,.086],[1.462,.080,.062,.075]],27,16,-.14);}
  if(tee){b.s(0,7).on(W_0);ring(b,[[1.425,.104,.076,.096],[1.440,.103,.078,.095],[1.455,.088,.069,.083],[1.456,.074,.058,.072]],7,16,-.16);}
  if(k==='hood'){/* the hood down the back, a pouch, two cords */
    b.s(0,7).on(W_0);ring(b,[[1.352,.128,.070,.150],[1.405,.137,.084,.192],[1.462,.127,.088,.186],[1.508,.108,.080,.146],[1.492,.086,.066,.100],[1.445,.070,.060,.080]],7,16,-.02);
    b.s(0,28).on(W_TR);pkPatch(b,(u,v)=>on(u*mix(.118,.078,v),mix(.925,1.070,v),.010-(abs(u)>.99||v>.99?.006:0)),6,3,28);b.s(0,6);two(s=>pkTube(b,on(s*.034,1.425,.012),on(s*.038,1.300,.008),.0046,.0046,4,6,true));}
  if(k==='coat'){b.s(0,1).on(W_0);ring(b,[[1.440,.070,.054,.070],[1.496,.077,.058,.080],[1.500,.084,.064,.087],[1.470,.103,.080,.104],[1.430,.122,.094,.116]],28,16,-.28);
    two(s=>{b.s(0,7).on(W_TR);strip((u,v)=>{const y=mix(1.135,1.435,v),w=.046*sin(min(1,v*1.12)*2.35)+.004;return on(s*(.006+.042*v+w*(u+1)/2),y,.009+.004*(u+1)/2);},3,6,28,s);strip((u,v)=>on(s*(.120+.030*u),.905+.030*v-.006*u,.007),2,1,28,s);});
    b.s(0,7).on(W_TR);strip((u,v)=>on(.022+u*.003,mix(top0+.004,1.13,v),.0035),1,8,7);skin(b,wrap(T,U.ft,[1.040,1.042,1.078,1.080],n,{push:(t,y)=>y>1.041&&y<1.079?.0065:.001}),35);
    {const c=on(.030,1.060,.012);pkBox(b,c[0]-.021,1.040,c[2]-.007,c[0]+.021,1.080,c[2]+.004,28);for(const q of[-1,1])strip((u,v)=>on(.030+q*(.010+.022*(1-v))+u*.011,.905+.140*v-(q>0?.02:0)*(1-v),.012),2,3,28);}
    for(const y of[1.125,.985,.90])two(s=>{const c=on(s*.050+.010,y,.004);b.s(0,5);pkBall(b,c[0],c[1],c[2],.0095,.0095,.004,7,4,5);});}
  if(k==='work'){/* bib and braces, and the shirt's sleeves rolled */
    b.s(0,22).on(W_0);ring(b,[[1.440,.080,.064,.078],[1.480,.070,.060,.070],[1.474,.082,.070,.080],[1.442,.104,.088,.096]],7,16,-.14);
    b.s(0,32).on(W_TR);skin(b,wrap(T,U.ft,[[top0-.003,.92],top0-.003,top0+.004,top0+.036,.94,.98,1.03,1.05],n,{push:()=>.0095}),32);
    strip((u,v)=>{const y=mix(1.040,1.295,v),q=.150*mix(1,.62,ss(1.055,1.15,y))*u;return on(q,y,.0115-(abs(u)>.99?.005:0));},8,6,32);strip((u,v)=>on(u*.052,mix(1.165,1.250,v),.0145),4,3,34);
    two(s=>{strip((u,v)=>on(s*(.074+.006*v)+u*.0165,mix(1.27,1.402,v),.0095),1,4,32);strip((u,v)=>{const a=v*PI*.98,y=1.402+.034*sin(a);return[s*mix(.080,.072,v)+u*.0165,y,mix(on(.08,1.402,.0085)[2],on(.08,1.385,.010,true)[2],(1-cos(a))/2)];},1,5,32);strip((u,v)=>on(s*.072*(1-v)-u*.0165,mix(1.10,1.39,1-v),.010,true),1,5,32,1,{flip:true});const c=on(s*.074,1.268,.013);pkBox(b,c[0]-.013,1.255,c[2]-.004,c[0]+.013,1.282,c[2]+.003,29);});
    strip((u,v)=>on(u*.10,mix(1.03,1.12,v),.010,true),4,2,32,1,{flip:true});}
  if(k==='skirt'){const S=loft(TR.skirt,.96);b.s(0,2).on(W_0);skin(b,wrap(S,S.f,[[S.lo,.95],S.lo,.55,.68,.80,.88,.93,.98],24,{push:(t,y)=>.011*cos(t*6)*ss(.93,.55,y)}),2);
    b.s(0,7).on(W_TR);strip((u,v)=>on(u*.0135,mix(top0+.002,1.31,v),.0035),2,7,27);for(let i=0;i<5;i++)pkBall(b,...on(0,.90+i*.085,.006),.0085,.0085,.004,6,3,29);
    strip((u,v)=>on(u*mix(.010,.066,v),mix(1.292,1.432,v),.0066),6,9,22);b.on(W_0);ring(b,[[1.440,.076,.062,.076],[1.482,.066,.057,.067],[1.480,.078,.069,.078],[1.446,.104,.092,.094]],22,16,-.16);
    two(s=>{b.s(0,27).on(W_TR);strip((u,v)=>on(s*mix(.012,.078,v)+u*.0095,mix(1.282,1.430,v),.0100),1,9,27,s);});}
  if(staff){/* a shirt, an apron over it tied at the back, and a name on it */
    b.s(0,6).on(W_0);ring(b,[[1.440,.080,.064,.078],[1.484,.069,.059,.069],[1.478,.081,.070,.080],[1.442,.106,.090,.098]],6,16,-.14);
    const AP=[[.55,.208,.186,.1],[.80,.204,.178,.1],[.90,.200,.168,.1],[1.00,.192,.162,.1],[1.08,.186,.157,.1],[1.16,.183,.153,.1],[1.26,.182,.147,.1]];b.s(0,2).on(W_TR);
    for(const flip of[false,true])pkPatch(b,(u,v)=>{const y=mix(.55,1.255,v),w=y<1.04?.90:mix(.90,.56,ss(1.04,1.15,y));return pkOn(AP,pkCol(AP,1,y)*w*u,y,flip?-.003:.001);},8,8,2,{flip});
    skin(b,wrap(T,U.ft,[1.004,1.006,1.036,1.038],n,{push:(t,y)=>y>1.005&&y<1.037?.013:.004}),34);two(s=>{strip((u,v)=>on(s*mix(.098,.076,v)+u*.010,mix(1.24,1.432,v),.0085),1,4,2);strip((u,v)=>on(s*(.012+.030*(1-v))+u*.010,.86+.145*v,.016,true),1,2,34,1,{flip:true});});
    strip((u,v)=>on(u*.056,.915+.075*v,.026-(abs(u)>.99||v<.01?.006:0)),4,2,34);strip((u,v)=>on(.072+u*.024,1.180+.022*v,.022),1,1,6);}
  if(closed){b.s(0,17).on(W_0);const ct=k==='police'?17:7;ring(b,[[1.430,.112,.084,.104],[1.462,.098,.076,.092],[1.494,.086,.068,.084],[1.488,.076,.060,.074],[1.455,.070,.056,.068]],ct,16,-.18);
    b.s(0,5).on(W_TR);strip((u,v)=>on(u*.007,mix(top0+.004,1.452,v),.0045),1,14,k==='police'?5:12);
    if(k==='police'){for(const bk of[0,1])two(s=>strip((u,v)=>on(s*mix(.108,.092,v)+u*.020,mix(1.205,1.410,v),.0045,bk),1,4,25,1,{flip:!!bk}));
      strip((u,v)=>on(u*.080,mix(1.235,1.310,v),.0085,1),4,2,17,1,{flip:true});for(let i=0;i<10;i++)for(let j=0;j<2;j++)if((i+j)%2)strip((u,v)=>on(-.075+(i+.5+u*.5)*.015,1.282+(j+v)*.011,.0115,1),1,1,18,1,{flip:true});
      strip((u,v)=>on(.066+u*.026,1.250+.036*v,.0085),1,1,17);strip((u,v)=>on(.066+u*.020,1.261+.013*v,.0105),1,1,18);
      const r=on(-.105,1.30,0);pkBox(b,-.128,1.262,r[2]-.040,-.080,1.352,r[2]-.004,5);pkBox(b,-.120,1.318,r[2]-.042,-.088,1.342,r[2]-.039,12);pkTube(b,[-.118,1.35,r[2]-.020],[-.120,1.425,r[2]-.014],.006,.004,5,5,true);pkTube(b,[-.090,1.265,r[2]-.030],on(-.075,1.16,.006),.005,.005,4,5);pkTube(b,on(-.075,1.16,.006),on(-.100,1.03,.006),.005,.005,4,5);}
    else two(s=>strip((u,v)=>on(s*mix(.128,.096,v)+u*.010,mix(.955,1.060,v),.004),1,4,7));}
  /* arms */
  two(s=>{b.s(s<0?1:3,1).on(W_AR);const L=mir(U.L,s),F=U.fa(s),cuff=wool?27:k==='hood'?7:k==='rider'?5:staff?28:35;
    if(rolled||tee){const y0=tee?1.205:1.085,A=AY.filter(y=>y>y0+.012);skin(b,wrap(L,F,[[y0,.80],y0].concat(A),10,{cap:.06,push:tee?(t,y)=>.007*ss(1.27,1.205,y):0}),(j,i,m)=>tee&&m[1]>1.245&&m[1]<1.285?16:1);
      if(rolled)skin(b,wrap(L,F,[[1.080,.80],1.080,1.084,1.122,1.126],10,{push:(t,y)=>y>1.083&&y<1.123?.0075:.001}),28);b.s(s<0?1:3,0);pkSheet(b,FORE.slice(0,tee?7:5).map(([y,w,f,k])=>pkRing(8,y,w*1.19,f*1.19,k*1.19,s*armAt(y),0)),0);}
    else skin(b,wrap(L,F,[[.902,.72],.902].concat(AY.slice(1)),10,{cap:.06}),(j,i,m)=>m[1]<.955?cuff:k==='police'&&m[1]>1.045&&m[1]<1.085?25:k==='rider'&&m[1]>1.19&&m[1]<1.24?6:k==='knit'&&(m[1]>1.045&&m[1]<1.115||m[1]>1.19&&m[1]<1.24)?16:TP);
    b.s(s<0?1:3,0).on(W_AR);pkHand(b,s,s*.214,.897,-.002,1.22*(fem?.92:1),k==='rider'?5:0);});
  neck(b,fem);
  if(k==='rider'){const v=Folk.prototype.v;b.v=function(x,y,z,...q){return v.call(this,x*1.13,y*1.10+FHY+.012,z*1.10,...q);};b.s(9,3).on(W_0);pkHelmet(b,20,3,6,5,5);unHead(b);}
  else{setHead(b);b.s(9,21).on(W_0);headSheet(b);unHead(b);}
  if(k==='coat'||k==='skirt')bits(b,'coat',[25,27,40,41]);else if(k==='hood')bits(b,'hood',[25,40,41]);else if(k==='police')bits(b,'police',[0,40,41]);else if(k!=='rider')bits(b,'casual',[40,41]);
  return b.build();}
/* the odds and ends modelled in people.js, moved to fit: hats and masks grow with the head */
const _bits={};
function bits(b,kind,opts){const g=_bits[kind]||(_bits[kind]=folkBits(kind)),p=g.attributes.position,n=g.attributes.normal,a=g.attributes.aP,ix=g.index,M=new Map();
  for(let i=0;i<ix.count;i+=3){const o=a.getZ(ix.getX(i));if(!opts.includes(o))continue;const hat=o>10&&o<20||kind==='police'&&o===0;for(let q=0;q<3;q++){const v=ix.getX(i+q);let k=M.get(v);
    if(k===undefined){let x=p.getX(v),y=p.getY(v),z=p.getZ(v);const l=a.getX(v);
      if(l>8.5){if(o===20)x+=sign(x)*.0100*ss(.045,.068,abs(x));const s=hat?1.045:o===32||o===33?1.03:1,zf=o===32||o===33?(z<0?1.08:1):1;x*=FHS*s;z*=FHS*s*zf;y=(y-1.635)*FHS*(hat?1.04:1)+FHY;}
      else if(o===27){x*=1.13;z=z<0?z*1.20-.004:z*1.13;y=1.425+(y-1.425)*.95;}
      else if(o===40)z+=.010;      /* the phone lies in a rather bigger hand */
      else if(kind==='hood'&&o===25){x*=1.06;z=z>0?z*1.06+.030:z*1.22;}
      b.s(l,a.getY(v),o).on(l>.5&&l<4.5?()=>[1,0]:W_0);k=b.v(x,y,z,n.getX(v),n.getY(v),n.getZ(v));M.set(v,k);}b.i.push(k);}}}
/* what's on his head, and hers. The numbers are the shader's: see folkDress */
function hairHim(){const b=new Folk();setHead(b);for(const[o,h]of[[1,'short'],[2,'quiff'],[3,'curls'],[8,'bald'],[9,'coily']]){b.s(9,3,o).on(W_0);hairDo(b,h,false);}
  b.s(9,3,1);for(const q of[[.50,.26,.064,.017,-.30],[.16,.30,.058,.020,-.34],[-.18,.32,.054,.022,-.32],[-.50,.28,.058,.018,-.24]])lock(b,...q);
  b.s(9,3,21);pkPatch(b,(u,v)=>{const a=u*1.42,y1=pkLin(abs(a),[[0,-.0745],[.22,-.0745],[.36,-.058],[.50,-.050],[.85,-.046],[1.15,-.028],[1.42,.004]]),e=v<.01?-.90:mix(-.72,0,v),y=mix(-.112,y1,v),r=ray(HEAD,[0,y,-.010],sph(a,0)),o=v>.99?.0022:.020*(v<.01?.55:1)*mix(1,.38,ss(.65,1.35,abs(a)));return[sin(a)*(r+o),y-(v<.01?.018:0),-.010-cos(a)*(r+o)];},14,4,3);
  pkPatch(b,(u,v)=>{const x=u*.031,y=-.0520-.009*u*u+(v-.5)*.0135*(1-.65*u*u),a=Math.asin(min(.6,abs(x)/.09))*sign(x),r=ray(HEAD,[0,y,-.010],sph(a,0)),o=v===.5?.010:.0005;return[sin(a)*(r+o),y,-.010-cos(a)*(r+o)];},8,2,3);
  unHead(b);bits(b,'casual',[11,12,20]);return b.build();}
function hairHer(){const b=new Folk(),K=1.45;setHead(b);for(const[o,h]of[[1,'set'],[2,'coily'],[3,'curls'],[4,'bob'],[5,'long'],[6.5,'back']]){b.s(9,3,o).on(W_0);hairDo(b,h,true);}
  b.s(9,3,4);pkPatch(b,(u,v)=>{const a=u*.98,y=mix(.034+.010*abs(u)+.003*sin(u*8),.100,v),r=ray(HEAD,[0,y,.006],sph(a,0)),o=mix(.012,.027,v)+.002*sin(u*9)*(1-v);return[sin(a)*(r+o),y,.006-cos(a)*(r+o)];},8,3,3);
  b.s(9,3,5);for(const s of[-1,1])lock(b,s*.62+.10,.34,.030,.021,s*.30);
  b.s(9,3,6.5);for(const s of[-1,1])pkPatch(b,(u,v)=>{const y=mix(-.052,.022,v),a=s*(1.16+.05*sin(v*5))+u*.075*sin(PI*(.06+.8*v)),r=ray(HEAD,[0,y,.006],sph(a,0))+.004+.004*(1-u*u);return[sin(a)*r,y,.006-cos(a)*r];},2,4,3);   /* a wisp that's got away */
  b.s(9,3,6);pkSheet(b,[[-.185,.004,.004,.128],[-.150,.020,.017,.136],[-.085,.030,.026,.146],[-.015,.029,.026,.144],[.030,.021,.020,.126],[.050,.008,.008,.106]].map(([y,w,d,z],j)=>pkRing(9,y,w*1.1,d*1.1,d*1.1,.004*sin(j*1.9),z)),3);
  b.s(9,3,7);pkBall(b,0,.050,.108,.034*K,.034*K,.030*K,11,8,3);
  unHead(b);bits(b,'coat',[11,12,20]);return b.build();}
/* seldom needed, and not small: 1 other hats, 2 things in the hand, 3 masks */
const props=n=>{const b=new Folk();bits(b,'casual',n===1?[13,14,15,16]:n===2?[28,29,30,31]:[32,33]);return b.build();};
/* ---- everybody, from across the street ----
   One body for all of them, with a coat's tails, a skirt, an apron or a helmet if they've got one. Its colours are a hundred up, which tells
   the shader there's no face to paint and no cloth to fold. */
function afar(){const b=new Folk(),U=upper(TR.jacket,arm(1.12,1.2)),Lw=lower(leg(1.07,1.15)),q=100,G=(rows,n,t)=>pkSheet(b,rows.map(([y,w,f,k])=>pkRing(n,y,w,f,k)),t);
  b.s(0,q+1).on(W_TR);skin(b,wrap(U.T,U.ft,[.85,.99,1.13,1.27,1.345,1.40,1.455],9,{cap:y=>y>1.33?.09:.05}),q+1);G([[1.42,.104,.080,.098],[1.485,.080,.062,.080],[1.44,.05,.05,.05]],8,q+7);
  for(const s of[-1,1]){b.s(s<0?1:3,q+1).on(W_AR);skin(b,wrap(mir(U.L,s),U.fa(s),[.902,1.0,1.13,1.27,1.38],5,{cap:.06}),(j,i,m)=>m[1]<1.13?q+14:q+1);b.s(s<0?1:3,q);pkBall(b,s*.208,.850,-.010,.020,.058,.036,5,4,q);
    b.s(s<0?5:7,q+2).on(W_LE);skin(b,wrap(mir(Lw.L,s),Lw.f,[.045,.24,.50,.68,.82,.93],6,{cap:.045,push:(t,y)=>-.018*ss(.86,.90,y)}),(j,i,m)=>m[1]<.5?q+15:q+2);b.on(()=>[0,1]);pkSheet(b,[[0,.050,.146,.062],[.040,.050,.140,.062],[.10,.036,.040,.045]].map(([y,w,f,k])=>pkRing(6,y,w,f,k,s*.0905,0,.85)),q+4);}
  b.s(5,q+2).on(W_LE,true);skin(b,wrap(Lw.P,Lw.f,[.80,.85,.92],8,{cap:.05}),q+2);
  b.s(0,q).on(W_0);G([[1.43,.062,.056,.066],[1.56,.055,.045,.055]],6,q);
  setHead(b);b.s(9,q).on(W_0);const row=(e,n,o)=>{const r=[];for(let i=0;i<=n;i++){const d=sph((i%n)/n*PI2-PI,e),R=ray(HEAD,HC,d)+(o||0);const p=[d[0]*R,HC[1]+d[1]*R,HC[2]+d[2]*R];r.push({p,n:grad(HEAD,...p,.012)});}return r;};skin(b,[-1.40,-.70,-.32,.05,.55,1.05].map(e=>row(e,9)),q);
  for(const s of[-1,1]){b.s(9,q+5);const c=[s*.0325,.004,0],z=x=>-ray((X,Y,Z)=>HEAD(X,Y,Z),[x,.004,0],[0,0,-1])-.004;pkPatch(b,(u,v)=>{const x=c[0]+u*.0095;return[x,-.008+.024*v,z(x)];},1,1,q+5);b.tone(q);pkBall(b,s*.080,-.006,.012,.008,.022,.015,5,3,q);}
  pkPatch(b,(u,v)=>{const x=u*.013;return[x,-.063+.006*v,-ray(HEAD,[x,-.06,0],[0,0,-1])-.003];},2,1,q+8);
  b.s(9,q+3,10);shell(b,{na:9,vs:[0,.28,.64,1],line:lineM,tone:q+3,t:(A,y,s,rs,P,a,v)=>.001+.024*ss(0,.25,v)});
  b.s(9,q+3,4);shell(b,{na:9,ne:2,ys:[-.115,-.03,.03],tone:q+3,t:HAIR.bob.t});b.s(9,q+3,7);pkBall(b,0,.03,.118,.044,.044,.040,6,5,q+3);
  b.s(9,q+3,21);pkPatch(b,(u,v)=>{const a=u*1.3,y=mix(-.118,mix(-.060,-.020,u*u),v),r=ray(HEAD,[0,max(y,-.108),-.010],sph(a,0))+(v>.9?.003:.014);return[sin(a)*r,y,-.010-cos(a)*r];},6,2,q+3);
  b.s(9,q+11,11);skin(b,[-.0,.45,1.0,1.56].map((e,i)=>row(.30+e*.8,10,.034-.006*i)),q+11);b.s(9,q+7,11);skin(b,[.18,.34].map(e=>row(e,10,.040)),q+7);
  b.s(9,q+11,12);skin(b,[.30,.75,1.56].map((e,i)=>row(e,10,.034-.004*i)),q+11);pkPatch(b,(u,v)=>[u*.070,.062-.010*v,-(.108+.055*v*(1-u*u*.6))],4,1,q+5,{flip:true});
  b.s(9,q+17,17);skin(b,[.32,.52].map(e=>row(e,10,.020)),q+18);skin(b,[.52,.62,1.0,1.56].map((e,i)=>row(e,10,[.020,.050,.030,.028][i])),q+17);
  unHead(b);
  b.s(9,q+3,39).on(W_0);{const c=FHY+.012;pkBall(b,0,c+.004,0,.140,.165,.165,8,6,q+3);pkPatch(b,(u,v)=>[sin(u*1.2)*.146,c+mix(-.055,.070,v),-cos(u*1.2)*.170],6,2,q+5);}
  const sk=(T,o,t)=>{b.s(0,t,o).on(W_0);const L=loft(T,.95);skin(b,wrap(L,L.f,[L.lo,mix(L.lo,.90,.5),.92],9,{}),t);};sk(TR.coat,36,q+1);sk(TR.skirt,37,q+2);
  b.s(0,q+2,38).on(W_TR);for(const flip of[false,true])pkPatch(b,(u,v)=>{const y=mix(.56,1.24,v),w=mix(.180,.105,ss(1.0,1.2,y)),x=u*w;return[x,y,-(.176-.030*ss(.9,1.2,y))*sqrt(max(.05,1-(x/.215)**2))];},4,3,q+2,{flip});
  b.s(1,q+11,25).on(()=>[1,0]);pkBox(b,-.262,.42,-.135,-.182,.68,.135,q+11);b.s(0,q+11,35).on(W_0);pkBox(b,-.125,1.0,.13,.125,1.40,.26,q+11);
  return b.build();}
const MAKE={him:hairHim,her:hairHer,hats:()=>props(1),held:()=>props(2),mask:()=>props(3),far:afar};
return FOLKS.K={geo(k){return FOLKS.G[k]||(FOLKS.G[k]=(MAKE[k]||(()=>dressed(k)))());},names:Object.keys(CUT).concat(Object.keys(MAKE)),
  /* the tools, for the couriers' bodies (cbody.js) */
  T:{ss,g2,mix,loft,upper,lower,arm,leg,mir,TR,PEL,HEAD,HC,ray,sph,skin,grad,HAZ,HEL,shell,HAIR,lineM,lineF,VS,armB,armX,hipY,hipX,Folk}};}

/* made one a frame while the loading screen is up (main.js), since some of them take long enough to be felt. True while there's still one to make */
let _fkW=0;function folkWarm(){const K=folkKit(),n=K.names[_fkW];if(!n)return false;K.geo(n);return++_fkW<K.names.length;}

/* ---- who's who ----
   q: this person's place in a crowd. Worked out once, when somebody new takes it or changes what they've got on. Leaves q.f:
   out (which outfit), hair (his or hers, or nothing under a helmet), var and far (what the shader's told, close to and far off), face, body, prop */
/* p.her (1 or 0) settles it for somebody the game has called she or he. Without it, a coat is hers and so is long hair. This is for guests who come with a name */
const folkHer=n=>/^(Dilys|Priya|Nesta|Bea|Ada|Marguerite|Liesl|Greta|Hanna|Vroni|Klara|Frau|Resi|Ida|Old Wenna|Miss|Grandmother)\b/.test(n)?1:/^(Mr|Old Terry|Hamish|Kofi|Gwyn|Callum|Ravi|Sid|Big Alan|Not So Big|Herr|Old Anton|Sepp|Matthias|Little Jakob|Emil|Benno|The Broom Man|Somebody's Uncle|A lost Aldmoor man|The Cormorant Man)\b/.test(n)?0:undefined;
const FK_COOL=new Set([0x1b1512,0x33231a]);
const fkPack=(a,b,c)=>[a,b,c].reduce((s,v,i)=>s+Math.max(0,Math.min(63,Math.round(v*63)))*64**i,0);
function folkDress(q,p,kind){const va=p.va,z=va.z|0;q.sig=++FOLKS.sig;
  let k=0;const sd=(p.size||1)*317.3+(p.skin||0)*131.7+((p.leg||0)%997)*.37,H=()=>{const v=Math.sin(sd+(++k)*12.9898)*43758.5453;return v-Math.floor(v);};
  const f=q.f=p.fk&&p.fk.va===va&&p.fk.top===p.top&&p.fk.leg===p.leg?p.fk:null;if(f)return;
  const own=!TOPS.includes(p.top),old=z&64?1:0,grey=GREYS.includes(p.hair)||p.hair===0xe6e2d8,uni=kind==='police'||kind==='rider',fem=!uni&&(p.her===undefined?kind==='coat'||va.x>=4:!!p.her),R=(a,b)=>a+(b-a)*H(),o=H(),dark=(p.skin||0)>.5;
  /* own: somebody whose clothes were chosen for them. They get the plain version of what they asked for */
  const out=kind==='casual'?(z&4?'tee':p.top===p.leg?'work':z&16?'knit':o<.44?'jacket':o<.86||own||p.cold?'knit':'work'):kind==='coat'?(!own&&!p.cold&&(o<.36||z&8&&o<.7)?'skirt':'coat'):kind==='staff'?(z&4?'staffr':'staff'):kind;
  /* hair: what variety() gave them, with more ways of having it */
  const h=H();let x=va.x;if(p.her===0&&x>3)x=1;if(p.her&&x<4)x=(grey?[4,7,6,4]:[4,5,6,7])[Math.floor(h*4)];else if(fem)x=va.x===4?(old&&h<.65?1:dark&&h<.5?2:4):va.x===5?(dark&&h<.4?3:5):va.x>5?va.x:kind==='coat'?6:va.x;else if(!uni)x=va.x===0?(grey||h<.4?8:.3):va.x===1?(dark&&FK_COOL.has(p.hair)&&h<.75?9:grey&&h<.35&&!va.y?8:1):va.x;else x=1;if(p.shv)x=0;/* shaved */
  const age=old?R(.8,1):grey?R(.5,.85):R(0,.42),w=va.w||1,stout=Math.max(0,w-1.04),thin=Math.max(0,.97-w);
  const face=[fkPack(fem?R(.12,.62):R(.36,.92),R(.22,.78),Math.max(0,Math.min(1,R(.25,.75)+stout*2.5-thin*2.5))),fkPack(fem?R(.12,.62):R(.30,.90),R(.18,.80)+(dark?.12:0),fem?R(.48,.95):R(.30,.80)),fkPack(R(.30,.72),fem?R(.18,.52):R(.42,.95),fem?R(.52,.98):R(.05,.34)),0];
  const inn=kind==='casual'&&own?0:Math.floor(H()*6),eye=dark?Math.floor(H()*1.9):Math.floor(H()*6);face[3]=fkPack(age,(eye+8*inn)/63,R(.30,.66));
  const smile=Math.round(63*(kind==='police'?R(.45,.7):R(.52,.95))),body=[Math.max(0,Math.min(1,stout*7+(old&&!fem?.18:0)+R(-.05,.16))),smile+Math.min(.99,Math.max(0,(fem?R(.12,.40):R(.42,.80))+(w-1)*1.2)),fem?R(.35,.85):0,fem?R(.35,.85):0];
  const zz=(z&~(1<<14|1<<15))|(!fem&&!uni&&!(z&2)&&H()<.38?1<<14:0)|(!grey&&(p.skin||0)<.2&&H()<.22?1<<15:0),hat=va.y||0;
  const e={va,top:p.top,leg:p.leg,out,hair:kind==='rider'||p.shv?null:fem?'her':'him',var:[x,uni?(kind==='police'?50:0):hat,zz,w],face,body,prop:(hat>2&&hat<7?1:0)|(zz>>8&15?2:0)|(zz>>12&3?4:0),
    far:[kind==='rider'||x===8||x<.5?0:fem?(x>3.5&&x<5.5||x===3?4:x>5?7:1):1,kind==='police'?7:hat,(z&(2|4|8|16|32|64))&~(kind==='hood'?32:0)|(kind==='hood'&&z&32?1<<15:0)|(out==='coat'?1<<16:0)|(out==='skirt'?1<<17:0)|(kind==='staff'?1<<18:0)|(kind==='rider'?1<<19:0),w]};
  p.fk=q.f=e;}
/* ---- sharing them out ---- */
function folkCrowd(m,kind){m.folk={kind,rev:0,done:-1,iv:-1,n:-1,t:Math.floor(Math.random()*16),P:{},on:false,cx:1e9,cz:0};m.layers.mask=0;   /* it's never drawn itself */
  const up=THREE.Object3D.prototype.updateMatrixWorld;m.updateMatrixWorld=function(f){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||f){if(this.parent)this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);else this.matrixWorld.copy(this.matrix);this.matrixWorldNeedsUpdate=false;for(const k in this.folk.P)this.folk.P[k].matrixWorld.copy(this.matrixWorld);}folkPack(this);
    for(const c of this.children)if(!c.folkPart)up.call(c,f);};
  m.geometry.addEventListener('dispose',()=>{const P=m.folk.P;for(const k in P){P[k].geometry.dispose();m.remove(P[k]);}m.folk.P={};m.folk.done=-1;});}
/* the shadow of somebody sitting is sitting: only used where a crowd casts one, on high graphics */
let _fkD=null;function folkDepth(){if(_fkD)return _fkD;_fkD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});_fkD.customProgramCacheKey=()=>'folkdepth';
  _fkD.onBeforeCompile=sh=>{sh.uniforms.uTime=FX.time;sh.vertexShader='uniform float uTime;\n'+PPL_VERT+'\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 nn=normal;pose(transformed,nn);}');};return _fkD;}
const FK_AT=[['iTop',3],['iLeg',3],['iHair',3],['iMisc',4],['iVar',4],['iFace',4],['iBod',4]];
function folkPart(m,k,n){const old=m.folk.P[k];if(old&&old.userData.cap>=n)return old;const cap=Math.min(m.instanceMatrix.count,Math.max(n,old?old.userData.cap*2:n)),src=folkKit().geo(k),g=new THREE.BufferGeometry();if(old){old.geometry.dispose();m.remove(old);}
  for(const a in src.attributes)g.setAttribute(a,src.attributes[a]);g.setIndex(src.index);for(const[a,s]of FK_AT){const b=new THREE.InstancedBufferAttribute(new Float32Array(cap*s),s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(a,b);}
  const o=new THREE.InstancedMesh(g,m.material,cap);o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.frustumCulled=false;o.matrixAutoUpdate=false;o.count=0;o.folkPart=k;o.userData={cap,sig:new Int32Array(cap),k:0,st:false};o.customDepthMaterial=folkDepth();o.castShadow=m.castShadow;o.receiveShadow=m.receiveShadow;o.renderOrder=m.renderOrder;o.matrixWorld.copy(m.matrixWorld);m.add(o);m.folk.P[k]=o;return o;}
const _fkN={},_fkC=new THREE.Vector3();
function folkPack(m){const F=m.folk,n=m.count,iv=m.instanceMatrix.version;F.t++;if(!m.visible)return;const same=F.rev===F.done&&iv===F.iv&&n===F.n,ce=camera.matrixWorld.elements;if(same&&(F.t&15)&&Math.abs(ce[12]-F.cx)<3&&Math.abs(ce[14]-F.cz)<3)return;F.cx=ce[12];F.cz=ce[14];
  const W_=m.who,P=F.P;if(!n||!W_){if(F.on){for(const k in P)P[k].count=0;F.on=false;}F.done=F.rev;F.iv=iv;F.n=n;return;}
  const M=m.matrixWorld.elements,A=m.instanceMatrix.array,cam=_fkC.setFromMatrixPosition(camera.matrixWorld),near=FOLKS.near*(GFX.q<1?.6:1)/Math.max(.25,Math.tan(camera.fov*.00872665)/.70);
  /* who's close enough to be seen properly, and is any of it different from last time? */
  let chg=!same;for(let i=0;i<n;i++){const q=W_[i];if(!q||!q.f)continue;const e=i*16+12,x=A[e],y=A[e+1],z=A[e+2],X=M[0]*x+M[4]*y+M[8]*z+M[12]-cam.x,Y=M[1]*x+M[5]*y+M[9]*z+M[13]-cam.y,Z=M[2]*x+M[6]*y+M[10]*z+M[14]-cam.z,d=X*X+Y*Y+Z*Z,l=d>FOLK_GONE?2:d>near*near*(q.l===1?.85:1.15)?1:0;if(l!==q.l){q.l=l;chg=true;}}
  if(!chg)return;for(const k in _fkN)_fkN[k]=0;const add=k=>_fkN[k]=(_fkN[k]||0)+1;
  for(let i=0;i<n;i++){const q=W_[i],f=q&&q.f;if(!f||q.l>1)continue;if(q.l)add('far');else{add(f.out);if(f.hair)add(f.hair);}if(f.prop){if(f.prop&1)add('hats');if(f.prop&2)add('held');if(f.prop&4)add('mask');}}
  for(const k in _fkN)if(_fkN[k]){const o=folkPart(m,k,_fkN[k]);o.userData.k=0;o.userData.st=false;}
  for(let i=0;i<n;i++){const q=W_[i],f=q&&q.f;if(!f||q.l>1)continue;if(q.l)folkPut(P.far,m,i,q,f.far);else{folkPut(P[f.out],m,i,q,f.var);if(f.hair)folkPut(P[f.hair],m,i,q,f.var);}if(f.prop){if(f.prop&1)folkPut(P.hats,m,i,q,f.var);if(f.prop&2)folkPut(P.held,m,i,q,f.var);if(f.prop&4)folkPut(P.mask,m,i,q,f.var);}}
  for(const k in P){const o=P[k],c=o.count=_fkN[k]||0;if(!c)continue;const a=o.geometry.attributes,up=(b,s)=>{b.updateRange.offset=0;b.updateRange.count=c*s;b.needsUpdate=true;};up(o.instanceMatrix,16);up(a.iMisc,4);if(o.userData.st)for(const[t,s]of FK_AT)if(t!=='iMisc')up(a[t],s);o.castShadow=m.castShadow;o.receiveShadow=m.receiveShadow;}
  F.on=true;F.done=F.rev;F.iv=iv;F.n=n;}
const FOLK_GONE=460*460;
function folkPut(o,m,i,q,v){const U=o.userData,j=U.k++,a=o.geometry.attributes,b=m.geometry.attributes,D=o.instanceMatrix.array,S=m.instanceMatrix.array,d=j*16,s=i*16;for(let k=0;k<16;k++)D[d+k]=S[s+k];
  {const D=a.iMisc.array,S=b.iMisc.array;for(let k=0;k<4;k++)D[j*4+k]=S[i*4+k];}
  if(U.sig[j]===q.sig&&U.l!==undefined)return;U.l=1;U.sig[j]=q.sig;U.st=true;const f=q.f;for(const t of['iTop','iLeg','iHair']){const D=a[t].array,S=b[t].array;for(let k=0;k<3;k++)D[j*3+k]=S[i*3+k];}
  a.iVar.array.set(v,j*4);a.iFace.array.set(f.face,j*4);a.iBod.array.set(f.body,j*4);}
