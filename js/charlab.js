/* ---------- character samples: two directions to choose between ----------
   NOT loaded by the game. A test page adds this script by hand (see /tmp/kit/chars). LAB.crowd(list,'A') and LAB.courier(look,'A',o).
   How it works, so it can be rolled out:
   - every garment is a table of rings, as in people.js, but the rings are pushed out onto one shared surface in which trunk, arms and
     legs run into each other, so there's no seam to see. A second attribute, aW, says how much of the arm's or the leg's turn each
     point follows, which is what makes the shoulder and the hip bend instead of coming apart.
   - townspeople are still one InstancedMesh for each kind of outfit, with the same poses (PPL_VERT, patched, not copied). Two new
     per-person attributes hold twelve face dials and four body dials, worked out in the vertex shader.
   - eyes, brows, lips, stubble, wrinkles and the hairline are painted in the pixel shader, so they're sharp close up and cost no triangles.
   - the courier's clothes are one skinned mesh hung on the joints courier.js already works out, so all its poses still fit. */
const LAB=(()=>{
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
class LB extends Body{
  constructor(){super();this.w=[];this.wf=W_0;this.split=false;this.pal=null;}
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

/* ---- the two directions ----
   Tables run from the bottom up. x of the arm: shoulder .185, elbow .206, wrist .214, as the poses expect */
const arm=(k,cuff)=>[[.902,.0345*cuff,.0375*cuff,.0370*cuff,.2140,0],[.93,.0355*mix(k,cuff,.6),.0395*mix(k,cuff,.6),.0385*mix(k,cuff,.6),.2136,0],[.985,.0385*k,.0435*k,.0425*k,.2120,0],[1.06,.0405*k,.0465*k,.0465*k,.2095,0],[1.125,.0405*k,.0455*k,.0485*k,.2060,.002],[1.18,.0425*k,.0490*k,.0500*k,.2030,.002],[1.25,.0450*k,.0545*k,.0535*k,.1975,.001],[1.30,.0465*k,.0570*k,.0555*k,.1900,0],[1.34,.0440*k,.0550*k,.0535*k,.1840,0],[1.368,.0385*k,.0490*k,.0480*k,.1770,0],[1.390,.0290,.0390,.0390,.1690,0],[1.402,.0170,.0250,.0250,.1620,0],[1.408,.001,.001,.001,.158,0]];
const leg=(k,hem)=>[[.040,.0470*hem,.0600*hem,.0560*hem,.0905,.004],[.066,.0480*hem,.0590*hem,.0555*hem,.0905,.006],[.105,.0465*hem,.0525*hem,.0560*hem,.0905,.010],[.16,.0465*k,.0500*k,.0565*k,.0905,.013],[.26,.0500*k,.0515*k,.0640*k,.0905,.013],[.36,.0530*k,.0535*k,.0690*k,.0905,.010],[.44,.0535*k,.0575*k,.0640*k,.0905,.003],[.50,.0555*k,.0640*k,.0615*k,.0905,-.001],[.56,.0590*k,.0680*k,.0650*k,.0905,-.002],[.66,.0665*k,.0790*k,.0750*k,.0905,-.002],[.76,.0745*k,.0890*k,.0890*k,.0905,0],[.84,.0790,.0945,.1040,.0895,.003],[.92,.0740,.0920,.1060,.0860,.004],[.98,.060,.078,.090,.080,.004],[1.0,.02,.03,.03,.075,.004]];
const PEL=[[.795,.030,.045,.050],[.815,.095,.080,.090],[.85,.145,.100,.118],[.90,.163,.108,.126],[.95,.158,.108,.116],[1.0,.146,.104,.100],[1.02,.140,.098,.096]];
/* trunks: a shirt or thin jumper, a jacket, a coat with skirts to it, a skirt */
const TR={
  A:{
    jacket:[[.850,.174,.130,.139],[.90,.173,.128,.136],[.97,.162,.121,.119],[1.05,.155,.117,.106],[1.13,.158,.118,.105],[1.21,.166,.122,.112],[1.28,.170,.122,.119],[1.335,.171,.113,.120],[1.375,.165,.097,.111],[1.402,.150,.082,.099],[1.425,.124,.070,.087],[1.450,.088,.061,.075],[1.485,.060,.054,.063]],
    knit:[[.868,.166,.124,.134],[.90,.171,.127,.136],[.935,.171,.128,.133],[.98,.164,.124,.121],[1.05,.156,.118,.107],[1.13,.158,.118,.105],[1.21,.166,.121,.112],[1.28,.169,.121,.118],[1.335,.170,.112,.119],[1.375,.164,.096,.110],[1.402,.149,.081,.098],[1.425,.123,.069,.086],[1.450,.087,.060,.074],[1.485,.059,.053,.062]],
    coat:[[.50,.206,.156,.170],[.60,.200,.151,.164],[.72,.190,.144,.156],[.84,.180,.137,.148],[.93,.168,.129,.132],[1.02,.152,.118,.112],[1.07,.149,.115,.107],[1.13,.155,.119,.108],[1.21,.166,.125,.114],[1.28,.171,.125,.120],[1.335,.172,.115,.121],[1.375,.167,.099,.113],[1.402,.152,.084,.101],[1.425,.126,.072,.089],[1.450,.090,.063,.077],[1.485,.061,.055,.064]],
    skirt:[[.43,.180,.138,.152],[.55,.174,.133,.147],[.70,.168,.128,.142],[.82,.166,.124,.139],[.90,.162,.119,.133],[.97,.148,.111,.114],[1.03,.139,.106,.102]]},
  B:{
    jacket:[[.835,.178,.146,.150],[.89,.184,.148,.150],[.97,.180,.144,.136],[1.05,.175,.140,.126],[1.13,.174,.138,.122],[1.21,.175,.135,.122],[1.28,.171,.129,.123],[1.335,.166,.117,.120],[1.375,.158,.101,.111],[1.402,.143,.087,.100],[1.425,.121,.076,.090],[1.450,.092,.067,.079],[1.485,.066,.060,.068]],
    knit:[[.858,.166,.134,.140],[.885,.182,.148,.150],[.93,.186,.150,.146],[1.00,.182,.147,.134],[1.08,.177,.142,.126],[1.16,.175,.138,.122],[1.24,.173,.133,.123],[1.30,.167,.124,.122],[1.335,.166,.116,.120],[1.375,.158,.101,.111],[1.402,.143,.087,.100],[1.425,.121,.076,.090],[1.450,.092,.067,.079],[1.485,.066,.060,.068]],
    coat:[[.52,.236,.196,.204],[.60,.231,.190,.198],[.72,.219,.179,.187],[.84,.205,.166,.174],[.94,.190,.152,.156],[1.03,.176,.141,.136],[1.12,.171,.135,.125],[1.20,.173,.133,.123],[1.28,.171,.128,.124],[1.335,.167,.118,.121],[1.375,.160,.102,.112],[1.402,.145,.088,.101],[1.425,.123,.077,.091],[1.450,.094,.068,.080],[1.485,.068,.061,.069]],
    skirt:[[.44,.222,.184,.196],[.55,.213,.175,.187],[.70,.199,.160,.172],[.82,.186,.146,.158],[.90,.174,.133,.143],[.97,.156,.121,.121],[1.03,.147,.114,.108]]}};
const DIR={A:{k:'A',HS:1.065,HY:1.614,sl:1,cuff:1,lk:1,hem:1,hand:1.0,shoe:1.0,neck:1},B:{k:'B',HS:1.27,HY:1.642,sl:1.12,cuff:1.24,lk:1.07,hem:1.20,hand:1.16,shoe:1.19,neck:1.10}};
/* Storybook with the cheekbones smoothed out: B1 clearly softer, B2 almost entirely smooth */
DIR.A.h='A';DIR.B.h='B';DIR.B1={...DIR.B,h:'B1',soft:1};DIR.B2={...DIR.B,h:'B2',soft:2};

/* ---- heads ---- */
const el=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=hypot(a,b,d),k1=hypot(a/r[0],b/r[1],d/r[2]);return k1<1e-6?-min(...r):k0*(k0-1)/k1;};
const cap=(x,y,z,a,b,r0,r1)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],t=max(0,min(1,((x-a[0])*bx+(y-a[1])*by+(z-a[2])*bz)/(bx*bx+by*by+bz*bz)));return hypot(x-a[0]-bx*t,y-a[1]-by*t,z-a[2]-bz*t)-mix(r0,r1,t);};
const HEAD={
 A(X,y,z,fine){const x=abs(X);let d=el(x,y,z,[0,.032,.010],[.0745,.0845,.0935]);d=smin(d,el(x,y,z,[0,-.030,-.030],[.0590,.080,.0580]),.030);d=smin(d,el(x,y,z,[.030,-.070,-.024],[.026,.030,.042]),.030);
  d=smin(d,el(x,y,z,[0,-.099,-.066],[.021,.0155,.0170]),.022);d=smin(d,el(x,y,z,[.041,-.026,-.058],[.023,.021,.021]),.030);d=smin(d,el(x,y,z,[.024,.0245,-.0795],[.027,.0085,.0110]),.016);
  d=smax(d,-el(x,y,z,[.0325,.004,-.1050],[.0195,.0130,.0190]),.018);d=smin(d,hypot(x-.0315,y-.0035,z+.0735)-.0138,.004);
  d=smin(d,cap(x,y,z,[0,.016,-.0890],[0,-.030,-.1065],.0056,.0080),.012);d=smin(d,hypot(x,(y+.0335)*1.1,z+.1075)-.0102,.010);d=smin(d,el(x,y,z,[.0090,-.0368,-.0965],[.0066,.0066,.0100]),.009);
  d=smin(d,el(x,y,z,[0,-.063,-.0745],[.029,.021,.0185]),.016);d=smin(d,el(x,y,z,[0,-.0586,-.0905],[.0205,.0042,.0048]),.004);d=smin(d,el(x,y,z,[0,-.0672,-.0895],[.0170,.0048,.0055]),.004);
  if(fine)d=smax(d,-el(x,y,z,[0,-.0627,-.0975],[.021,.0010,.0045]),.0022);return smax(d,-el(x,y,z,[0,-.0790,-.0985],[.017,.0048,.0060]),.008);},
 B(X,y,z){const x=abs(X);let d=el(x,y,z,[0,.030,.006],[.0785,.0865,.0915]);d=smin(d,el(x,y,z,[0,-.038,-.022],[.0665,.072,.0640]),.036);d=smin(d,el(x,y,z,[0,-.090,-.050],[.030,.021,.026]),.034);d=smin(d,el(x,y,z,[.040,-.034,-.052],[.025,.022,.026]),.026);
  d=smin(d,el(x,y,z,[.026,.030,-.0745],[.028,.010,.012]),.022);d=smax(d,-el(x,y,z,[.0335,.003,-.1095],[.021,.018,.0225]),.020);
  d=smin(d,cap(x,y,z,[0,.004,-.0850],[0,-.024,-.1015],.0060,.0105),.016);d=smin(d,el(x,y,z,[0,-.0290,-.1050],[.0135,.0115,.0125]),.009);
  d=smin(d,el(x,y,z,[0,-.064,-.0710],[.027,.020,.0180]),.022);return d;}};
/* one long curve from the eye to the jaw. c: how much cheek is left, e: how deep the eyes sit */
const softHead=(c,e)=>(X,y,z)=>{const x=abs(X);let d=el(x,y,z,[0,.030,.006],[.0785,.0865,.0915]);d=smin(d,el(x,y,z,[0,-.036,-.022],[.0665,.0730,.0640]),.050);d=smin(d,el(x,y,z,[0,-.088,-.046],[.031,.023,.029]),.042);
  d=smin(d,c?el(x,y,z,[.034,-.038,-.045],[.029,.032,.031]):el(x,y,z,[.024,-.034,-.040],[.036,.042,.0395]),c?.026:.040);
  d=smin(d,el(x,y,z,[0,.032,-.0660],[.060,.018,.0200]),.036);d=smax(d,-el(x,y,z,[.0335,.004,-.1095-.004*(1-e)],[.024,.021,.0225]),.028);
  d=smin(d,cap(x,y,z,[0,.004,-.0850],[0,-.024,-.1015],.0060,.0105),.018);d=smin(d,el(x,y,z,[0,-.0290,-.1050],[.0135,.0115,.0125]),.011);
  return smin(d,el(x,y,z,[0,-.062,-.0640],[.034,.026,.0220]),.036);};
HEAD.B1=softHead(.6,.6);HEAD.B2=softHead(0,.15);
const HC=[0,-.012,.004];
/* how far out the skin is, from o along a unit direction */
const ray=(F,o,d,r1)=>{let a=0,b=r1||.16;for(let i=0;i<9;i++){const m=(a+b)/2;F(o[0]+d[0]*m,o[1]+d[1]*m,o[2]+d[2]*m)<0?a=m:b=m;}for(let i=0;i<8;i++){const m=(a+b)/2;F(o[0]+d[0]*m,o[1]+d[1]*m,o[2]+d[2]*m)<0?a=m:b=m;}return(a+b)/2;};
const sph=(A,e)=>[sin(A)*cos(e),sin(e),-cos(A)*cos(e)];   /* A round from the front, + to the right */
const HAZ=[0,3.6,7.6,12.5,18.5,25.5,33.5,43,56,76,103,136,180],HEL=[-90,-66,-52,-43,-38.5,-34.8,-31.5,-29.6,-26.2,-21,-15,-9,-2,5,10.5,17,26,36,47,59,74,90];
const dense=(a,k)=>{const r=[];a.forEach((v,i)=>{if(i)for(let j=1;j<k;j++)r.push(mix(a[i-1],v,j/k));r.push(v);});return r;};
function headSheet(b,D,fine){const F=(x,y,z)=>HEAD[D.h](x,y,z,fine),az=dense(HAZ,fine||1),ev=dense(HEL,fine||1),A=az.slice(1).reverse().map(v=>-v).concat(az).map(v=>v*PI/180),R=ev.map(e=>A.map(a=>{const d=sph(a,e*PI/180),r=ray(F,HC,d),p=[HC[0]+d[0]*r,HC[1]+d[1]*r,HC[2]+d[2]*r];return{p,n:grad(F,...p,D.soft?mix(fine?.0014:.0055,.011,ss(.018,.034,abs(p[0]))*ss(.030,-.005,p[1])*ss(.02,-.03,p[2])):fine?.0014:.0055)};}));
    skin(b,R,21);
  for(const s of[-1,1]){const B=D.k==='B',P=(u,v,o)=>{const a=v*PI*2,r=sqrt(u)*(B?1.0:1),y=-.006+cos(a)*r*(B?.0215:.0240),z=.011+sin(a)*r*(B?.0150:.0140)*(1+.18*cos(a))+(y+.006)*.25,out=(B?.0750:.0720)+.0065*(z-.0)/.02*.6+o*.72;return[s*(out+ .0),y,z];};
    const n=fine?16:8,rows=[[0,.0060],[.25,.0045],[.55,.0070],[.80,.0125],[1.0,.0095],[.96,.001],[.72,-.012]].filter((_,i)=>fine||i!==1&&i!==5),Q=rows.map(([u,o])=>{const r=[];for(let i=0;i<=n;i++)r.push(P(u,-s*(i%n)/n,o));return r;});b.tone(21);pkSheet(b,Q.reverse(),21);}}
/* ---- hair ----
   A shell round the head. t says how far off the skin it stands, by the angle from the front and the height. Below nothing it isn't there. */
const lineM=A=>.0730+.0100*ss(.12,.52,A)-.0510*ss(.60,1.10,A)-.0440*ss(1.08,1.36,A)+.0080*ss(1.45,1.7,A)-.0540*ss(1.7,2.7,A),lineF=A=>.0790-.0110*ss(.10,.60,A)-.0320*ss(.50,1.0,A)-.0280*ss(.95,1.35,A)-.0080*ss(1.4,1.7,A)-.0560*ss(1.7,2.7,A);
const nz=(x,y)=>vnoise(x+31.7,y+17.3)-.5;
function shell(b,D,o){const F=HEAD[D.h],na=o.na,R=[],O0=[0,.012,.006];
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
/* v runs from the hairline (0) to the crown (1); vol(v): nothing at the roots, filling out quickly */
const VS=[0,.07,.17,.30,.46,.64,.82,1],vo=(v,k)=>.0009+ss(0,k||.30,v);
const HAIR={
 short:{vs:VS,t:B=>(A,y,s,rs,P,a,v)=>{const top=ss(.045,.105,y),fr=ss(1.1,.1,abs(a+.25))*ss(.05,.085,y)*ss(1,.35,v);return vo(v,.26)*(mix(.0070,B?.024:.0185,top)+fr*(B?.021:.0115)*(1+.35*sin(a*5+1))+(B?.0040:.0022)*sin(a*9+v*8)*ss(1,.7,v)*top);}},
 quiff:{vs:VS,t:B=>(A,y,s,rs,P,a,v)=>{const top=ss(.055,.105,y),fr=ss(1.25,.15,A)*ss(1,.30,v);return vo(v,.22)*(mix(.0045,B?.018:.012,top)+fr*(B?.036:.022)*(1+.15*sin(a*7))+.0018*sin(a*11+v*7)*top);}},
 coily:{vs:VS,t:B=>(A,y,s,rs,P,a,v)=>vo(v,.24)*((B?.024:.0125)+.012*ss(.03,.11,y)*(B?1.4:1)+(B?.007:.0032)*nz(a*5+7,y*85))},
 curls:{vs:VS,t:B=>(A,y,s,rs,P,a,v)=>vo(v,.28)*((B?.034:.024)+.010*ss(.04,.11,y)+(B?.022:.017)*nz(a*2.6+3,v*7+a)+.004*sin(a*7+v*9)*ss(1,.8,v))},
 set:{vs:VS,t:B=>(A,y,s,rs,P,a,v)=>vo(v,.30)*((B?.028:.019)+.010*ss(1.0,1.6,A)+(B?.0060:.0045)*sin(a*6+sin(v*9)*1.2)*cos(v*15+a)*ss(1,.75,v)+.005*ss(.05,.11,y))},
 bald:{vs:[0,.12,.30,.50,.70,.86,1],top:.72,t:B=>(A,y,s,rs,P,a,v)=>ss(.98,1.32,A)*ss(0,.25,v)*ss(1,.55,v)*(B?.017:.0095)-.0012},
 /* the long ones: over the ears, with the face left clear */
 bob:{ne:7,ys:[-.108,-.104,-.090,-.060,-.025,.008,.030],t:(B,l)=>(A,y,s,rs,P,a)=>{const R=.0985+(B?.016:.003)+.012*ss(1.0,2.6,A)-.030*ss(-.095,-.110,y)-.004*ss(-.02,.05,y),gap=1.02-.42*ss(-.01,.075,y)+.10*ss(-.03,-.10,y),hang=ss(gap,gap+.20,A),m=m_(y-l(A));if(y<.034)return max(hang*(R-rs)+(B?.004:.0018)*sin(a*12)*hang,m*.012)-.0025;return m*mix(.0135,B?.026:.0185,ss(.03,.10,y))+(B?.003:.0012)*sin(a*12)*m-.0025;}},
 back:{vs:VS,t:(B,l,o)=>(A,y,s,rs,P,a,v)=>vo(v,.30)*((o.plaits?-.0090*g2(a/.09)*ss(1.05,.9,v):0)+(B?.0125:.0085)+.006*ss(.05,.11,y)+(B?.0022:.0011)*sin(a*14)*ss(1,.7,v))}};
function m_(v){return ss(-.003,.015,v);}
function hairDo(b,D,name,fem,q,o){const H=HAIR[name],B=D.k==='B',l=fem?lineF:lineM;shell(b,D,{...H,...(o||{}),line:l,na:q>1?52:H.ys?18:22,ne:q>1?H.ne*2:H.ne,ys:H.ys&&q>1?dense(H.ys,2):H.ys,vs:H.vs&&q>1?dense(H.vs,3):H.vs,t:H.t(B,l,o||{})});}
/* a hanging hank or tail: rings [y, half width, depth, x, z] */
const hank=(b,T,n)=>pkSheet(b,T.map(([y,w,d,x,z])=>pkRing(n,y,w,d,d,x,z)),3);

/* ---- outfits for the townspeople ---- */
function setHead(b,D,dy){const v=LB.prototype.v;b.v=function(x,y,z,...n){return v.call(this,x*D.HS,y*D.HS+D.HY+(dy||0),z*D.HS,...n);};}
const unHead=b=>{delete b.v;};
const upper=(tr,ar)=>{const T=loft(tr,.92),L=loft(ar,1);return{T,L,ft:(x,y,z)=>{const k=armB(y);return smin(T.f(x,y,z),L.f(abs(x),y,z)+(1-k)*.09,.075*k+1e-4);},fa:s=>(x,y,z)=>{const k=armB(y);return smin(T.f(x,y,z)+(1-k)*.09,L.f(s*x,y,z),.075*k+1e-4);}};};
const lower=(lg)=>{const P=loft(PEL,.95),L=loft(lg,1),j=y=>ss(.74,.82,y),k=.030;return{P,L,f:(x,y,z)=>{const q=j(y);return smin(P.f(x,y,z)+(1-q)*.06,smin(L.f(abs(x),y,z),L.f(-abs(x),y,z)+(1-q)*.05,k*q+1e-4),k*q+1e-4);}};};
const mir=(L,s)=>s>0?L:{...L,at:(k,y)=>k===3?-L.at(3,y):L.at(k,y)};
/* a point on the front (or back) of the clothes, off metres out */
const front=(F,z0)=>(x,y,off,back)=>{const s=back?1:-1;let a=0,b=.32;for(let i=0;i<16;i++){const m=(a+b)/2;F(x,y,s*m)<0?a=m:b=m;}return[x,y,s*(a+(off||0))];};
function shoe(b,D,s,kind){const k=D.shoe,x=s*.0905,B=D.k==='B',o=s<0?5:7;b.s(o,4).on(()=>[0,1]);const up=kind==='boot'||kind==='low',T=kind==='flat'?[[0,.036,.128,.052,0],[.008,.039,.134,.055,0],[.014,.038,.132,.054,0],[.030,.036,.110,.052,0],[.044,.034,.040,.050,.004]]:up?[[0,.046,.140,.060,0],[.006,.049,.147,.064,0],[.030,.049,.146,.064,0],[.034,.046,.142,.060,0],[.060,.045,.128,.058,0],[.082,.043,.080,.056,0],[.115,.044,.050,.054,.004],[.170,.047,.052,.056,.008]].slice(0,kind==='low'?6:8):[[0,.041,.136,.055,0],[.006,.0445,.144,.059,0],[.024,.0445,.143,.059,0],[.028,.0415,.138,.056,0],[.050,.041,.114,.055,0],[.070,.039,.066,.053,0],[.092,.038,.042,.050,.006]];
  const N=B?.80:.88;pkSheet(b,T.map(([y,w,f,q,z])=>pkRing(10,y*(B?1.08:1),w*k,f*(B?1.03:1),q*(B?1.04:1),x,z,N).map(p=>{const u=p[2]<-.03?(-.03-p[2])/.11:0;return[p[0]+s*.010*u,p[1]+.006*u*u*(y<.01?1:.3),p[2]];})),kind==='flat'?[31,31,4,4]:up?[31,31,31,26,26,26,26]:[31,31,31,4,4,4]);}
function legs(b,D,o){const f=o.lower.f,q=o.q||1,ys=o.ys||[.13,.19,.27,.35,.42,.465,.50,.54,.60,.68,.765,.83,.90,.96];
  for(const s of[-1,1]){b.s(s<0?5:7,2).on(W_LE);const R=wrap(mir(o.lower.L,s),f,(o.bare?[]:[[o.hemY||.040,.80],o.hemY||.040]).concat(o.hemY?[]:o.bare?[.06,.085]:[.066,.095],ys.filter(y=>y>(o.hemY||0)+.01)),(o.n||10),{cap:.045,up:.006,push:o.tuck?(t,y)=>-.018*ss(o.tuck,o.tuck+.045,y):0});skin(b,R,o.tone||2);}
  b.s(5,2).on(W_LE,true);skin(b,wrap(o.lower.P,f,[.797,.812,.84,.88,.93,.985],o.n?20:14,{cap:.05,push:o.tuck?(t,y)=>-.018*ss(o.tuck,o.tuck+.045,y):0}),o.tone||2);}
const neck=(b,D,fem,n)=>{const k=D.neck*(fem?.90:1),B=D.k==='B';b.s(0,0).on(W_0);pkSheet(b,[[1.41,.072,.060,.076,0],[1.45,.0600,.054,.064,.004],[1.49,.0545,.049,.0575,.004],[1.535,.0530,.043,.0545,.006],[1.58,.0520,.036,.050,.012]].map(([y,w,f,r,z])=>pkRing(n||12,y,w*k,f*k,r*k,0,z)),[0,0,13,13]);};
function hands(b,D,fem){for(const s of[-1,1]){b.s(s<0?1:3,0).on(W_AR);pkHand(b,s,s*.214,.897,-.002,D.hand*(fem?.92:1),0);}}
/* collars. L: rings [y, half width, front, back] from inside the neck outwards */
const ring=(b,L,t,n,tip,z)=>pkSheet(b,L.map(([y,w,f,k])=>pkRing(n||16,y,w,f,k,0,z===undefined?.004:z,1,tip===undefined?-.12:tip)),t);
const KINDS={
 jacket:{wear:'jacket',arm:[1.0,1.0],leg:[1,1],hair:['short','quiff','coily','curls'],hats:'casual'},
 knit:{wear:'knit',arm:[1.03,.96],leg:[1,1],hair:['short','coily','curls','bald'],hats:'casual'},
 work:{wear:'knit',arm:[.93,1.0],leg:[1.10,1.12],hair:['short','bob','back'],hats:'casual'},
 coat:{wear:'coat',arm:[1.02,1.10],leg:[.92,.90],hair:['bob','coily','back','set'],hats:'coat',fem:true},
 skirt:{wear:'knit',arm:[.96,.92],leg:[.84,.84],hair:['set','bob','back'],hats:'coat',fem:true}};
const HOPT={short:1,quiff:2,curls:3,bob:4,back:6,bald:8,coily:9,set:5};
/* q: 1 for a crowd. Everything is laid out as in people.js, so the same poses work */
function townGeo(dir,kind){const D=DIR[dir],B=dir[0]==='B',K=KINDS[kind],b=new LB(),fem=!!K.fem,U=upper(TR[dir[0]][K.wear],arm(K.arm[0]*D.sl*(kind==='work'&&B?1.04:1),K.arm[1]*D.cuff)),Lw=lower(leg(K.leg[0]*D.lk,K.leg[1]*D.hem)),nT=20,nA=10;
  const T=U.T,on=front(U.ft),strip=(f,nu,nv,t,o,s)=>pkPatch(b,s<0?(u,v)=>f(-u,v):f,nu,nv,t,o);
  const tuck=max(.80,TR[dir[0]][K.wear][0][0]-.002);/* legs and shoes */
  if(kind==='skirt'){legs(b,D,{lower:Lw,tuck,tone:15,bare:true,ys:[.13,.19,.27,.35,.42,.465,.50,.54,.62,.72,.82]});}
  else legs(b,D,{lower:Lw,tuck,tone:kind==='work'?32:2,hemY:kind==='work'?.082:kind==='coat'?.10:undefined});
  for(const s of[-1,1])shoe(b,D,s,kind==='work'?'low':kind==='coat'?'boot':kind==='skirt'?'flat':'shoe');
  if(kind==='work')for(const s of[-1,1]){b.s(s<0?5:7,34).on(W_LE);const l=mir(Lw.L,s);skin(b,wrap(l,Lw.f,[.080,.082,.122,.125],10,{push:(t,y)=>y>.0815&&y<.123?.0060:.001}),34);}
  /* trunk */
  const open=kind==='jacket'?y=>mix(.036,.058,ss(.95,1.38,y)):null,top0=TR[dir[0]][K.wear][0][0],ys0={jacket:[top0,.875,.92,.97,1.02,1.07,1.13,1.19,1.245,1.285,1.32,1.35,1.376,1.398,1.415,1.435,1.457],coat:[top0,.60,.70,.80,.875,.94,1.0,1.05,1.10,1.17,1.235,1.285,1.32,1.35,1.376,1.398,1.415,1.435,1.457]};
  const ys=ys0[kind]||[top0,top0+.004,top0+.036,.94,.98,1.03,1.08,1.13,1.19,1.245,1.285,1.32,1.35,1.376,1.398,1.415,1.435,1.457];
  b.s(0,1).on(W_TR);let R=wrap(T,U.ft,[[top0,.93]].concat(ys),nT,{cap:y=>y>1.33?.09:.05,gap:open});const Y=j=>j?(ys[j-1]+ys[j])/2:0;
  const knitT=kind==='knit'?23:kind==='skirt'?23:1;
  skin(b,R,(j,i,m)=>open&&(i===nT*.75||i===nT*.75-1)?22:(kind==='knit'||kind==='skirt')&&m[1]<top0+.036?27:knitT);
  if(kind==='jacket'){/* open, over a shirt: the two edges stand off it, and turn into lapels */
    b.s(0,7).on(W_TR);for(const s of[-1,1]){strip((u,v)=>{const y=mix(top0-.002,1.425,v),k=ss(1.02,1.32,y)*ss(1.445,1.36,y),x=open(y)-.004+(u+1)*(.0065+.024*k);return on(s*x,y,.0085-.004*(u+1)*(1-k));},3,10,28,{},s);}
    b.s(0,22).on(W_TR);ring(b,[[1.425,.086,.070,.084],[1.468,.071,.060,.072],[1.476,.068,.058,.068],[1.462,.060,.052,.060]],22,14,-.10);
    b.s(0,7).on(W_0);ring(b,[[1.462,.070,.050,.072],[1.492,.076,.056,.079],[1.478,.092,.068,.094],[1.436,.117,.086,.110]],28,16,-.26);
    b.s(0,7).on(W_TR);for(const s of[-1,1])strip((u,v)=>on(s*(.108+.026*u),.965+.052*v-.010*u,.0055),2,1,35,{},s);
    for(const s of[-1,1])strip((u,v)=>on(s*(.090+.027*u),1.235+.022*v,.0055),2,1,35,{},s);}
  if(kind==='knit'){b.s(0,22).on(W_0);ring(b,[[1.440,.080,.064,.078],[1.484,.069,.059,.069],[1.478,.079,.068,.078],[1.448,.098,.084,.092]],22,16,-.16);b.s(0,27).on(W_0);ring(b,[[1.425,.106,.078,.098],[1.440,.106,.080,.098],[1.458,.092,.072,.086],[1.462,.080,.062,.075]],27,16,-.14);}
  if(kind==='coat'){b.s(0,1).on(W_0);ring(b,[[1.440,.070,.054,.070],[1.496,.077,.058,.080],[1.500,.084,.064,.087],[1.470,.103,.080,.104],[1.430,.122,.094,.116]],28,16,-.28);
    b.s(0,7).on(W_TR);for(const s of[-1,1]){strip((u,v)=>{const y=mix(1.135,1.435,v),w=.046*sin(min(1,v*1.12)*2.35)+.004;return on(s*(.006+.042*v+w*(u+1)/2),y,.009+.004*(u+1)/2);},3,6,28,{},s);strip((u,v)=>on(s*(.120+.030*u),.905+.030*v-.006*u,.007),2,1,28,{},s);}
    b.s(0,7).on(W_TR);strip((u,v)=>on(.022+u*.003,mix(top0+.004,1.13,v),.0035),1,8,7);
    b.s(0,28).on(W_TR);skin(b,wrap(T,U.ft,[1.040,1.042,1.078,1.080],nT,{push:(t,y)=>y>1.041&&y<1.079?.0065:.001}),35);{const c=on(.030,1.060,.012);pkBox(b,c[0]-.021,1.040,c[2]-.007,c[0]+.021,1.080,c[2]+.004,28);b.tone(28);for(const q of[-1,1])strip((u,v)=>on(.030+q*(.010+.022*(1-v))+u*.011,.905+.140*v-(q>0?.02:0)*(1-v),.012),2,3,28);}
    for(const y of[1.125,.985,.90])for(const s of[-1,1]){const c=on(s*.050+.010,y,.004);b.s(0,5);pkBall(b,c[0],c[1],c[2],.0095,.0095,.004,7,4,5);}}
  if(kind==='work'){/* bib and braces, and the shirt's sleeves rolled */
    b.s(0,22).on(W_0);ring(b,[[1.440,.080,.064,.078],[1.480,.070,.060,.070],[1.474,.082,.070,.080],[1.442,.104,.088,.096]],7,16,-.14);
    b.s(0,32).on(W_TR);const w=y=>y<1.06?1:mix(1,.56,ss(1.06,1.17,y));const P=wrap(T,U.ft,[top0-.003,top0+.004,top0+.036,.94,.98,1.03,1.05],nT,{push:()=>.0095});skin(b,[wrap(T,U.ft,[[top0-.003,.92]],nT)[0]].concat(P),32);
    strip((u,v)=>{const y=mix(1.040,1.295,v),q=.150*mix(1,.62,ss(1.055,1.15,y))*u;return on(q,y,.0115-(abs(u)>.99?.005:0));},8,6,32);strip((u,v)=>on(u*.052,mix(1.165,1.255,v),.0145),2,1,34);b.tone(5);{const c=on(.030,1.262,.0185);pkTube(b,[c[0],1.257,c[2]-.004],[c[0]+.004,1.300,c[2]-.004],.0042,.0042,5,33,true);}
    for(const s of[-1,1]){strip((u,v)=>on(s*(.074+.006*v)+u*.0165,mix(1.27,1.402,v),.0095),1,4,32);strip((u,v)=>{const a=v*PI*.98,y=1.402+.034*sin(a);return[s*mix(.080,.072,v)+u*.0165,y,mix(on(.08,1.402,.0085)[2],on(.08,1.385,.010,true)[2],(1-cos(a))/2)];},1,5,32);strip((u,v)=>on(s*.072*(1-v)-u*.0165,mix(1.10,1.39,1-v),.010,true),1,5,32,{flip:true});const c=on(s*.074,1.268,.013);pkBox(b,c[0]-.013,1.255,c[2]-.004,c[0]+.013,1.282,c[2]+.003,29);}
    strip((u,v)=>{const y=mix(1.03,1.12,v);return on(u*.10,y,.010,true);},4,2,32,{flip:true});}
  if(kind==='skirt'){const S=loft(TR[dir[0]].skirt,.96),sy=[S.lo,.55,.68,.80,.88,.93,.98];b.s(0,2).on(W_0);const n=24;skin(b,wrap(S,S.f,[[S.lo,.95]].concat(sy),n,{push:(t,y)=>(B?.011:.008)*cos(t*6)*ss(.93,.55,y)}),2);
    b.s(0,7).on(W_TR);strip((u,v)=>on(u*.0135,mix(top0+.002,1.31,v),.0035),2,7,27);for(let i=0;i<5;i++){const c=on(0,.90+i*.085,.006);pkBall(b,...c,.0085,.0085,.004,6,3,29);}
    b.s(0,22).on(W_TR);strip((u,v)=>on(u*.070*(1-v)*0+u*mix(.008,.070,v),mix(1.29,1.445,v),.0030),4,4,22);b.s(0,22).on(W_0);ring(b,[[1.440,.076,.062,.076],[1.482,.066,.057,.067],[1.480,.078,.069,.078],[1.446,.104,.092,.094]],22,16,-.16);
    b.s(0,27).on(W_TR);for(const s of[-1,1])strip((u,v)=>on(s*mix(.014,.082,v)+u*.0085,mix(1.29,1.408,v),.0065),1,5,27,{},s);}
  /* arms */
  const ay=[.906,.925,.955,1.0,1.045,1.085,1.115,1.145,1.19,1.24,1.285,1.32,1.345,1.366,1.386];
  for(const s of[-1,1]){b.s(s<0?1:3,1).on(W_AR);const L=mir(U.L,s),F=U.fa(s),roll=kind==='work';
    if(roll){skin(b,wrap(L,F,[1.085,1.115,1.150,1.19,1.24,1.285,1.32,1.345,1.366,1.386],nA,{cap:.06}),1);skin(b,wrap(L,F,[[1.080,.80],1.080,1.084,1.122,1.126],nA,{push:(t,y)=>y>1.083&&y<1.123?.0075:.001}),7);pkSheet(b,[[.892,.0225,.0275,.026],[.93,.0265,.0310,.030],[1.0,.0330,.0375,.036],[1.06,.0360,.0400,.039],[1.11,.036,.040,.040]].map(([y,w,f,k])=>pkRing(8,y,w*D.hand,f*D.hand,k*D.hand,s*pkLin(y,[[.89,.214],[1.0,.2115],[1.13,.206]]),0)),0);}
    else skin(b,wrap(L,F,[[.902,.72]].concat(.902,ay.slice(1)),nA,{cap:.06}),(j,i,m)=>m[1]<.955&&(kind==='knit'||kind==='skirt'||kind==='jacket'||kind==='coat')?(knitT===23?27:7):knitT);}
  hands(b,D,fem||kind==='work');neck(b,D,fem);
  /* head, hair and what goes on top */
  setHead(b,D);b.s(9,21).on(W_0);headSheet(b,D);
  for(const h of K.hair){b.s(9,3,HOPT[h]).on((x,y,z)=>[max(0,y),0]);if(h==='back'){hairDo(b,D,'back',true,1);b.s(9,3,6);const k=B?1.45:1.1;pkBall(b,0,-.012,.118,.036*k,.034*k,.030*k,10,7,3);}else hairDo(b,D,h,fem||h==='bob',1);}
  /* a fringe for the bob */
  if(K.hair.includes('bob')){b.s(9,3,4);const F=HEAD[DIR[dir].h];pkPatch(b,(u,v)=>{const a=u*.98,y=mix(.034+.010*abs(u)+.002*sin(u*8),.100,v),r=ray(F,[0,y,.006],sph(a,0));const o=mix(B?.012:.0085,B?.027:.0195,v)+.002*sin(u*9)*(1-v);return[sin(a)*(r+o),y,.006-cos(a)*(r+o)];},8,3,3);}
  if(!fem){b.s(9,3,21);const F=HEAD[DIR[dir].h];pkPatch(b,(u,v)=>{const a=u*1.42,y1=pkLin(abs(a),[[0,-.0745],[.22,-.0745],[.36,-.058],[.50,-.050],[.85,-.046],[1.15,-.028],[1.42,.004]]),e=v<.01?-.90:mix(-.72,0,v),y=mix(-.112,y1,v),r=ray(F,[0,y,-.010],sph(a,0)),o=v>.99?(D.soft?.0022:.0005):(B?.020:.0115)*(v<.01?.55:1)*(D.soft?mix(1,.38,ss(.65,1.35,abs(a))):1);return[sin(a)*(r+o),y-(v<.01?(B?.018:.010):0),-.010-cos(a)*(r+o)];},14,4,3);
    pkPatch(b,(u,v)=>{const x=u*(B?.031:.027),y=-.0520-.009*u*u+(v-.5)*(B?.0135:.0095)*(1-.65*u*u),r=ray((X,Y,Z)=>F(X,Y,Z),[0,y,-.010],sph(Math.asin(min(.6,abs(x)/.09))*sign(x),0));const a=Math.asin(min(.6,abs(x)/.09))*sign(x),o=v===.5?(B?.010:.0065):.0005;return[sin(a)*(r+o),y,-.010-cos(a)*(r+o)];},8,2,3);}
  unHead(b);
  /* hats, glasses, scarf, bag and what goes in the hand: straight from people.js, so they stay what they are */
  borrow(b,BODY[K.hats==='coat'?'coat':'casual'],D,kind==='coat'||kind==='skirt'?[11,12,13,14,15,16,20,25,27,28,29,30,31,32,33,40]:[11,12,13,14,15,16,20,28,29,30,31,32,33,40]);
  const g=b.build();g.userData={kind,dir};return g;}
function borrow(b,g,D,opts){const p=g.attributes.position,n=g.attributes.normal,a=g.attributes.aP,ix=g.index,M=new Map();b.on(W_AR);for(let i=0;i<ix.count;i+=3){if(!opts.includes(a.getZ(ix.getX(i))))continue;for(let q=0;q<3;q++){const v=ix.getX(i+q);let k=M.get(v);if(k===undefined){let x=p.getX(v),y=p.getY(v),z=p.getZ(v);const l=a.getX(v),o=a.getZ(v);if(l>8.5){if(D.soft&&abs(o-20)<.1)x+=sign(x)*.0100*ss(.045,.068,abs(x));const hat=o>10.5&&o<19.5?1.045:1.0;x*=D.HS*hat;z*=D.HS*hat;y=(y-1.635)*D.HS*(o>10.5&&o<19.5?1.04:1)+D.HY;}b.s(l,a.getY(v),o);b.on(l>.5&&l<4.5?()=>[1,0]:W_0);k=b.v(x,y,z,n.getX(v),n.getY(v),n.getZ(v));M.set(v,k);}b.i.push(k);}}}

/* ---- shaders ---- */
const DIALS='vec4 vD0,vD1,vD2';
const G_SHAPE=`
float dg(float v,float k){return mod(floor(v/exp2(k*6.)+.002),64.)/63.;}
void shape0(inout vec3 p,float part,vec4 B,float sx){float y=p.y,ax=abs(p.x),sg=p.x<0.?-1.:1.;
  if(part<.5||part>4.5){float g1=exp(-pow((y-1.035)/.165,2.)),h1=exp(-pow((y-.90)/.12,2.)),w1=exp(-pow((y-1.09)/.075,2.)),fr=smoothstep(.05,-.10,p.z);
    p.z-=B.x*.092*g1*fr*(1.-.45*min(1.,ax/.17));p.z-=B.w*.036*exp(-pow((y-1.262)/.055,2.))*exp(-pow((ax-.070)/.058,2.))*smoothstep(0.,-.06,p.z);p.z+=B.z*.016*h1*(1.-fr);
    p.x*=1.+B.x*.22*g1+B.z*(.10*h1-.09*w1);if(part<.5)p.x+=sg*sx*smoothstep(.04,.17,ax)*smoothstep(1.08,1.33,y);}
  else p.x+=sg*sx;}
void face0(inout vec3 q){float s=q.x<0.?-1.:1.,ax=abs(q.x),low=smoothstep(.005,-.085,q.y),fr=smoothstep(.03,-.05,q.z),age=vD2.y;
#ifdef SOFT
  q.x*=1.+(vD0.x-.5)*.36*smoothstep(.030,-.095,q.y);q.x*=1.+(vD0.z-.5)*(SOFT>1?.07:.10)*exp(-pow((q.y+.045)/.055,2.));age*=.25;
#else
  q.x*=1.+(vD0.x-.5)*.40*low;q.x+=s*(vD0.z-.5)*.017*exp(-pow((ax-.052)/.022,2.))*exp(-pow((q.y+.040)/.030,2.))*fr;q.z-=(vD0.z-.5)*.010*exp(-pow((ax-.040)/.022,2.))*exp(-pow((q.y+.035)/.026,2.))*fr;
#endif
  float n=exp(-pow(ax/.0165,2.))*smoothstep(-.052,-.034,q.y)*smoothstep(.022,-.028,q.y)*smoothstep(-.070,-.090,q.z);
  q.z-=(vD0.w-.45)*.022*n;q.y-=(vD0.w-.5)*.009*n;q.x*=1.+(vD1.x-.5)*.95*n;
  q.z-=(vD2.w-.5)*.012*exp(-pow((q.y-.026)/.012,2.))*exp(-pow(ax/.045,2.))*fr;
  q.y-=(vD0.y-.5)*.030*smoothstep(-.050,-.100,q.y);q.z-=(vD0.y-.5)*.010*smoothstep(-.075,-.100,q.y)*fr;
  q.x+=s*age*.006*exp(-pow((ax-.044)/.018,2.))*exp(-pow((q.y+.078)/.018,2.))*fr;}
#define BUMPN(FN,ARGS) {vec3 t_=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b_=cross(n,t_),p1_=p+t_*.004,p2_=p+b_*.004;FN ARGS(p);FN ARGS(p1_);FN ARGS(p2_);}
void shape(inout vec3 p,inout vec3 n,float l,vec4 B,float sx){vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(n,t),p1=p+t*.004,p2=p+b*.004;shape0(p,l,B,sx);shape0(p1,l,B,sx);shape0(p2,l,B,sx);n=normalize(cross(p1-p,p2-p));}
void faceM(inout vec3 p,inout vec3 n){vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(n,t),q=(p-vec3(0.,HY,0.))/HS,q1=q+t*.003,q2=q+b*.003;face0(q);face0(q1);face0(q2);n=normalize(cross(q1-q,q2-q));p=q*HS+vec3(0.,HY,0.);}
float cat(float t){return t>20.5&&t<21.5?1.:t>2.5&&t<3.5?2.:t>22.5&&t<23.5||t>26.5&&t<27.5?4.:(t>.5&&t<2.5)||(t>6.5&&t<7.5)||t>27.5&&t<28.5||t>21.5&&t<22.5||t>31.5&&t<32.5||t>99.5?3.:0.;}
`;
const VARY='varying vec3 vR;varying vec4 vK,vD0,vD1,vD2;varying vec3 vHr,vSk;varying float vMSm;';
/* the crowd's vertex shader: people.js's own, with the shoulders and hips let go soft and the new dials put in */
function crowdVert(D){let s=PPL_VERT;const sub=(a,c)=>{if(!s.includes(a))throw new Error('charlab: people.js has changed: '+a.slice(0,60));s=s.replace(a,()=>c);};
  sub('attribute vec3 aP;','#define HS '+D.HS.toFixed(4)+'\n#define HY '+D.HY.toFixed(4)+'\nattribute vec3 aP;attribute vec2 aW;attribute vec4 iFace,iBod;'+VARY);
  sub('void rx(',G_SHAPE+'void rx(');
  sub('p.xz*=mix(b,1.,l<.5?smoothstep(1.40,1.47,y0):0.);','p.xz*=mix(b,1.,l<4.5?smoothstep(1.40,1.47,y0):0.);');
  sub('if(l>.5&&l<4.5){float sd=l<2.5?-1.:1.,e=smoothstep(1.18,1.08,y0)',`float SX=(fract(iBod.y)-.5)*.044;if(l<8.5)shape(p,n,l,iBod,SX);
  if(l>8.5){if(abs(iVar.y)>.5&&aP.y>2.5&&aP.y<3.5&&o<9.5){vec3 q=(p-vec3(0.,HY+.02*HS,0.))/HS;float k=smoothstep(-.01,.05,q.y);q.xz*=mix(1.,.90,k);q.y*=mix(1.,.84,k);p=q*HS+vec3(0.,HY+.02*HS,0.);}if(o<10.5||abs(o-21.)<.1||abs(o-20.)<.1)faceM(p,n);}
  if(l>.5&&l<4.5||l<.5&&aW.x>.001){float sd=l<.5?(p.x<0.?-1.:1.):l<2.5?-1.:1.,e=l<.5?0.:smoothstep(1.18,1.08,y0)`);
  sub('el=.20+.13*A','el=.27+.10*A');sub('ou=.045+.02*A','ou=-.030+.06*A+iBod.x*.13+max(0.,iBod.z)*.035');
  sub('vec3 E=vec3(sd*.206*b,1.13,0.)','vec3 E=vec3(sd*(.206*b+SX),1.13,0.)');
  sub('vec3 S=vec3(sd*.185*b,1.385,0.);rx(p,n,S,sh);rz(p,n,S,sd*ou);','vec3 S=vec3(sd*(.185*b+SX),1.385,0.);rx(p,n,S,sh*aW.x);rz(p,n,S,sd*ou*aW.x);');
  sub('rx(p,n,vec3(sd*.09*b,.92,0.),hp);if(sit<.5)ry(p,n,vec3(sd*.09*b,0.,0.),-sd*tw);','rx(p,n,vec3(sd*.09*b,.92,0.),hp*aW.y);if(sit<.5)ry(p,n,vec3(sd*.09*b,0.,0.),-sd*tw*aW.y);');
  if(D.soft)sub('p.x*=1.+.10*k;','p.x*=1.+.10*k;float kz=min(-.475-p.z,.2);if(kz>0.){p.z+=kz*.92;p.y-=kz*.95;}{float q=max(0.,abs(p.x)-.135),m=k*smoothstep(.86,.78,y0);p.x-=(p.x<0.?-1.:1.)*q*.55*m;p.y+=(.044-.75*q)*m;}');else sub('p.y=mix(p.y,.845,k);p.z-=(.90-y0)*.9*k;','p.y=mix(p.y,1.014-1.3*p.x*p.x,k);p.z-=(.90-y0)*.95*k;');   /* a long coat or a skirt lies on top of the lap */
  return s;}
const TONE2=`vec3 tone2(float c){float k=floor(dg(iFace.w,1.)*63.+.5),i=floor(k/8.);if(c<20.5)return tone(c);if(c<21.5)return skinTone(iMisc.x);
  if(c<22.5)return i<.5?vec3(.86,.83,.76):i<1.5?vec3(.42,.52,.62):i<2.5?vec3(.62,.28,.22):i<3.5?vec3(.16,.18,.22):i<4.5?vec3(.74,.58,.24):vec3(.52,.60,.48);
  if(c<23.5)return iTop;if(c<24.5)return vec3(.75,.85,.12);if(c<25.5)return vec3(.75,.77,.78);if(c<26.5)return vec3(.27,.165,.095);if(c<27.5)return iTop*.80;if(c<28.5)return iTop*1.12+.012;if(c<29.5)return vec3(.62,.50,.28);if(c<30.5)return iLeg;
  if(c<31.5)return vec3(.13,.115,.10);if(c<32.5)return iLeg;if(c<33.5)return vec3(.85,.62,.16);if(c<34.5)return iLeg*1.35+.045;if(c<35.5)return iTop*.86;return vec3(.82,.42,.12);}`;
const crowdMain=`{vec3 nn=objectNormal;vec3 pp=transformed;vD0=vec4(dg(iFace.x,0.),dg(iFace.x,1.),dg(iFace.x,2.),dg(iFace.y,0.));vD1=vec4(dg(iFace.y,1.),dg(iFace.y,2.),dg(iFace.z,0.),dg(iFace.z,1.));vD2=vec4(dg(iFace.z,2.),dg(iFace.w,0.),mod(floor(dg(iFace.w,1.)*63.+.5),8.),dg(iFace.w,2.));
  vR=aP.x>8.5?(pp-vec3(0.,HY,0.))/HS:pp;float bl=fract(uTime*.23+iMisc.y*3.7)>.972?1.:0.;vK=vec4(cat(aP.y),aP.x,bl,iVar.x+(bit(14.)>.5?100.:0.)+(bit(15.)>.5?200.:0.));vHr=iHair;vSk=skinTone(iMisc.x);
  pose(transformed,nn);vNormal=normalize(normalMatrix*mat3(instanceMatrix)*nn);vWN=mat3(modelMatrix)*mat3(instanceMatrix)*nn;vPC=tone2(aP.y);}`;
/* ---- the pixel side: faces, folds, knitting ---- */
const G_PAINT=`
#ifdef STORY
#define RT .003
#else
#define RT .010
#endif
float sq(float x){return x*x;}
float bell(float x,float w){return exp(-sq(x/w));}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float hline(float A,float fem){return mix(.0730+.0100*smoothstep(.12,.52,A)-.0510*smoothstep(.60,1.10,A)-.0440*smoothstep(1.08,1.36,A)+.0080*smoothstep(1.45,1.7,A)-.0540*smoothstep(1.7,2.7,A),.0790-.0110*smoothstep(.10,.60,A)-.0320*smoothstep(.50,1.0,A)-.0280*smoothstep(.95,1.35,A)-.0080*smoothstep(1.4,1.7,A)-.0560*smoothstep(1.7,2.7,A),fem);}
vec3 eyeC(float k){return k<.5?vec3(.21,.115,.06):k<1.5?vec3(.10,.065,.05):k<2.5?vec3(.21,.36,.50):k<3.5?vec3(.20,.34,.20):k<4.5?vec3(.34,.39,.42):vec3(.36,.25,.10);}
vec3 facePaint(vec3 q,vec3 sk,vec3 hr,float wh){
  float s=abs(q.x),sg=q.x<0.?-1.:1.,y=q.y,aa=(fwidth(q.x)+fwidth(q.y))*.55+1e-5,fr=smoothstep(-.015,-.040,q.z),st=mod(wh,100.),lip=vD2.x,age=vD2.y,fem=step(.45,lip);vec3 c=sk,dk=sk*vec3(.20,.15,.14);
  float open=mix(.78,1.24,vD1.y),thick=vD1.w,bh=(vD1.z-.5);
  vec3 warm=sk*vec3(1.05,.74,.70);
#ifdef STORY
  #ifdef SOFT
  c=mix(c,sk*vec3(1.03,.83,.79),((SOFT>1?.42:.48)*bell(s-.046,.030)*bell(y+.031,.024)*smoothstep(.0,-.05,q.z)+.42*bell(q.x,.013)*bell(y+.028,.015)*smoothstep(-.080,-.100,q.z)));
#else
  c=mix(c,warm,(.62*bell(s-.049,.017)*bell(y+.026,.015)+.50*bell(q.x,.012)*bell(y+.028,.013)*step(q.z,-.09))*fr);
#endif
c=mix(c,warm,.55*smoothstep(.076,.083,s));
  c*=1.-.10*bell(s-.0325,.022)*bell(y-.004,.018)*fr;
  float wx=.0132,ex=(s-.0325)/wx,ey=y-.0030,k=pow(max(0.,1.-ex*ex),.5),top=.0128*open*k*(1.-vK.z)-age*.0016,bot=-.0098*mix(1.,open,.5)*k;
  float in_=smoothstep(-aa,aa,top-ey)*smoothstep(-aa,aa,ey-bot)*step(abs(ex),1.)*fr;vec3 w=vec3(.90,.88,.84)*(.78+.22*smoothstep(0.,.006,top-ey));
  float ix=q.x-sg*.0318,r=length(vec2(ix,(ey-.0008)*.92));vec3 ec=eyeC(vD2.z);vec3 ir=mix(ec*1.35+.02,ec*.45,smoothstep(.0052,.0088,r));w=mix(w,ir,smoothstep(aa,-aa,r-.0088));w=mix(w,vec3(.025),smoothstep(aa,-aa,r-.0050));
  w=mix(w,vec3(1.),smoothstep(aa,-aa,length(vec2(ix-.0030,ey-.0042))-.0024));w=mix(w,vec3(.85),.6*smoothstep(aa,-aa,length(vec2(ix+.0032,ey+.0036))-.0012));c=mix(c,w,in_);
  float lt=mix(.0012,.0030,fem)*(1.+.5*ex);float la=smoothstep(-aa,aa,ey-top)*smoothstep(aa,-aa,ey-top-lt)*step(abs(ex),1.02+.10*fem)*fr;c=mix(c,dk*.7,la);
  float cr=smoothstep(.0008+aa,0.,abs(ey-(.0128*open*k+.0050)))*step(abs(ex),.85)*fr;c*=1.-.28*cr;
  /* brows: one bold stroke */
  float u=(s-.0130)/.0400,yb=.0265+.0075*open*.6+bh*.012+.0065*sin(clamp(u,0.,1.)*2.3)-.0030*u+(vD2.w-.5)*(.5-u)*.012,th=mix(.0022,.0062,thick)*(1.-.50*u*u);float br=smoothstep(aa,-aa,abs(y-yb)-th)*smoothstep(-.02,.03,u)*smoothstep(1.02,.94,u)*fr;c=mix(c,hr*.74+.005,br*.94);
  /* mouth */
  float mw=mix(.0190,.0250,vD1.w*.3+(age>.5?.2:.5)),mx=q.x/mw,sm=(vD2.w*0.+lip*0.);float my=-.0600+(vMS-.42)*.017*(mx*mx-.35),in1=step(abs(mx),1.),t1=sqrt(max(0.,1.-mx*mx));
  if(lip>.45){float up=smoothstep(aa,-aa,y-my-.0050*lip*t1*(1.-.28*bell(mx,.22)))*smoothstep(-aa,aa,y-my+.0066*lip*t1)*in1*fr;c=mix(c,mix(sk*vec3(.86,.50,.46),vec3(.70,.23,.21)*(sk+.35),(lip-.45)*1.2),up*.85);}
  else c=mix(c,sk*vec3(.86,.62,.58),.6*bell(y-my+.0050,.0032)*bell(mx,.55)*fr);
  float ml=smoothstep(.0011+aa,.0011-aa,abs(y-my))*smoothstep(1.04,.98,abs(mx));c=mix(c,dk*1.25,ml*fr*.92);c*=1.-.22*bell(abs(mx)-1.06,.10)*bell(y-my,.003)*fr;
  float ag=smoothstep(.35,1.,age);
#ifdef SOFT
  ag*=.42;aa+=.0009;
#endif
  c*=1.-ag*.30*smoothstep(.0011+aa,0.,abs(seg(vec2(s,y),vec2(.0160,-.030),vec2(.0300,-.054))))*fr;for(int i=0;i<3;i++){float f=float(i)-1.;c*=1.-ag*.28*smoothstep(.0009+aa,0.,seg(vec2(s,y),vec2(.0500,.003+f*.0045),vec2(.0590,.003+f*.0095)))*fr;}
  c*=1.-ag*.16*smoothstep(.0010+aa,0.,abs(y-.0520-.0015*cos(q.x*90.)))*smoothstep(.034,.024,s)*fr;
#else
  float nn=vn(q.xy*620.);c*=.985+.025*nn;
  c=mix(c,warm,(.34*bell(s-.047,.016)*bell(y+.027,.016)+.30*bell(q.x,.011)*bell(y+.034,.010)*step(q.z,-.09))*fr);c=mix(c,warm,.45*smoothstep(.074,.080,s));
  c*=1.-.13*bell(s-.0185,.0075)*bell(y-.0075,.0095)*fr-.12*bell(y+.0060,.0040)*bell(s-.030,.011)*fr*age;
  float ex=(s-.0318)/.0155,ey=y-.0030-ex*.0010,k=pow(max(0.,1.-ex*ex),.62),top0=.0068*open*k,top=top0*(1.-vK.z)-bell(ex-.6,.5)*age*.0022,bot=-.0046*k;
  float in_=smoothstep(-aa,aa,top-ey)*smoothstep(-aa,aa,ey-bot)*step(abs(ex),1.)*fr;vec3 w=vec3(.80,.775,.74)*(.62+.38*smoothstep(0.,.0045,top-ey))*(1.-.22*smoothstep(.55,1.,abs(ex)));
  float ix=q.x-sg*.0312,r=length(vec2(ix,ey-.0006));vec3 ec=eyeC(vD2.z);w=mix(w,ec*mix(1.35,.55,smoothstep(.0032,.0067,r)),smoothstep(aa,-aa,r-.0066));w=mix(w,vec3(.018),smoothstep(aa,-aa,r-.0030));w=mix(w,vec3(.95),smoothstep(aa,-aa,length(vec2(ix-.0021,ey-.0025))-.0010));c=mix(c,w,in_);
  float lt=mix(.0009,.0019,fem)*(1.+.4*ex);c=mix(c,dk,.92*smoothstep(-aa,aa,ey-top)*smoothstep(aa,-aa,ey-top-lt)*step(abs(ex),1.+.06*fem)*fr);c*=1.-.35*smoothstep(.0007+aa,0.,abs(ey-bot))*step(abs(ex),.95)*fr;
  c*=1.-.34*smoothstep(.0009+aa,0.,abs(ey-top0-.0042-.0012*age))*step(abs(ex),.92)*fr;
  float u=(s-.0140)/.0365,yb=.0245+bh*.008+.0058*sin(clamp(u,0.,1.)*2.25)-.0042*u+(vD2.w-.5)*(.5-u)*.009,th=mix(.0014,.0040,thick)*(1.-.62*u*u);float hs=vn(vec2(q.x*900.+y*500.*sg,y*260.));
  float br=smoothstep(.0011+aa,-.0009,abs(y-yb)-th*(.75+.5*hs))*smoothstep(-.03,.10,u)*smoothstep(1.03,.85,u)*fr;c=mix(c,hr*.72+.004,br*(.62+.30*thick));
  float mw=mix(.0195,.0235,thick*.4+.3),mx=q.x/mw,my=-.0622+(vMS-.40)*.0150*(mx*mx-.30)+.0006*bell(mx,.2),in1=step(abs(mx),1.),t1=sqrt(max(0.,1.-mx*mx));
  float up=smoothstep(.0006+aa,-.0004,y-my-mix(.0028,.0050,lip)*t1*(1.-.30*bell(mx,.20)))*smoothstep(-.0004,.0010+aa,y-my+mix(.0042,.0066,lip)*t1)*in1*fr;c=mix(c,mix(sk*vec3(.90,.64,.60),sk*vec3(.86,.40,.40),lip),up*mix(.55,.85,lip));
  c=mix(c,dk*1.3,.88*smoothstep(.0006+aa,0.,abs(y-my))*smoothstep(1.03,.90,abs(mx))*fr);c*=1.-.25*bell(abs(mx)-1.05,.10)*bell(y-my,.0028)*fr;c*=1.-.16*bell(y+.0770,.0040)*bell(q.x,.013)*fr;
  c=mix(c,dk,.55*smoothstep(1.25,.5,length(vec2((s-.0062)/.0027,(y+.0428)/.0011)))*fr);
  float ag=smoothstep(.25,1.,age);c*=1.-(.08+ag*.34)*smoothstep(.0030,0.,seg(vec2(s,y),vec2(.0165,-.034),vec2(.0285,-.060)))*fr;for(int i=0;i<3;i++){float f=float(i)-1.;c*=1.-ag*.24*smoothstep(.0011+aa,0.,seg(vec2(s,y),vec2(.0490,.002+f*.0035),vec2(.0580,.001+f*.0085)))*fr;}
  for(int i=0;i<3;i++)c*=1.-ag*.18*smoothstep(.0014+aa,0.,abs(y-.0440-float(i)*.0085-.0016*cos(q.x*85.+float(i))))*smoothstep(.040,.026,s)*fr;c*=1.-ag*.20*smoothstep(.0016,0.,abs(y+.0108-.0025*sq((s-.031)/.012)))*step(abs(s-.031),.013)*fr;
#endif
  /* stubble, freckles */
  #ifdef SOFT
  float bd=smoothstep(-.022,-.068,
#else
  float bd=smoothstep(-.030,-.052,
#endif
  y+.030*smoothstep(.02,.07,s)-.012*smoothstep(.045,.070,s))*smoothstep(-.005,-.03,q.z+.0)+.7*bell(y+.050,.0055)*smoothstep(.028,.018,s)*fr;bd*=1.-bell(s,.016)*bell(y+.0635,.0080);
  #ifdef SOFT
  bd*=.62;
#endif
  if(wh>99.&&wh<199.)c=mix(c,mix(c,hr*.8,.75),min(1.,bd)*(.34+.30*vn(q.xy*1500.+q.z*900.)));
  if(wh>199.){float f=smoothstep(.76,.86,vn(q.xy*440.+7.))*bell(s-.028,.026)*bell(y+.016,.014)*step(q.y,.000);c=mix(c,sk*vec3(.80,.56,.42),.60*f*fr);}
  /* roots: the hair starts in wisps, not along an edge */
  if(st>.5){float A=atan(s,-q.z),L=hline(A,step(3.5,st)*step(st,7.5)),j=(vn(vec2(A*60.,q.y*30.+q.z*20.))-.5)*RT,m=smoothstep(-.006,.005,y-L+j);m*=1.-smoothstep(.0780,.0795,s)*step(q.y,.024);if(st>7.5&&st<8.5)m=m*smoothstep(1.02,1.26,A)*smoothstep(.066,.046,y+j);c=mix(c,hr*(.72+.4*vn(vec2(A*150.,y*20.))),m*(st>8.5?.92:.86));}
  return c;}
/* folds in cloth, stitches in wool: heights in metres from where the cloth was cut */
float rdg(float x){float s=.5+.5*sin(x);return s*s;}
float foldH(vec3 r,float ct,float part){float sg=r.x<0.?-1.:1.,ax=abs(r.x),h=0.,n=vn(r.xy*9.+r.z*7.)*3.+vn(vec2(r.z*11.,r.y*8.)+3.)*2.;
#ifdef STORY
  float am=1.15,fq=.62;
#else
  float am=1.,fq=1.;
#endif
  if(part>.5&&part<4.5){float X=(ax-.206);h+=.0032*am*rdg((r.y+X*.9-r.z*.45*sg)*120.*fq+n)*bell(r.y-1.120,.055)+.0022*am*rdg((r.y-X*.7)*105.*fq+n*1.3)*bell(r.y-.955,.040)+.0020*am*rdg((r.y+r.z*.8)*60.*fq+n)*bell(r.y-1.23,.06);}
  else if(part<.5){float a=atan(1.30-r.y,.17-ax);h+=.0034*am*rdg(a*7.*fq+n)*bell(length(vec2(ax-.150,r.y-1.265)),.095)*smoothstep(.030,.085,length(vec2(ax-.170,r.y-1.300)))+.0030*am*rdg((r.y+ax*.55*(r.z<0.?1.:-.6))*78.*fq+n*1.2)*bell(r.y-.985,.060)+.0016*am*rdg((r.y-ax*.8)*45.*fq+n)*bell(r.y-1.13,.07);if(r.y<.86)h+=.0020*rdg(atan(r.x,r.z)*7.+n*.6)*smoothstep(.88,.60,r.y);}
  else if(part<8.5){float X=ax-.0905;h+=.0034*am*rdg((r.y+X*.8*(r.z<0.?1.:.2)-r.z*.3)*100.*fq+n)*bell(r.y-.475,.055)*(r.z>0.?1.2:.6)+.0040*am*rdg((r.y+X*.5+r.z*.25)*92.*fq+n*1.4)*bell(r.y-.135,.050)+.0036*am*rdg(atan(r.y-.80,ax+.01)*6.*fq+n)*bell(length(vec2(ax-.03,r.y-.80)),.09);h+=.0016*rdg((r.x*.8+r.z)*60.+n)*bell(r.y-.65,.1);}
  if(ct>3.5){float a=part>.5&&part<4.5?atan(ax-.210,r.z)*.047:atan(r.x,r.z)*.150;
#ifdef STORY
    float w=a*430.,v=r.y*330.;h=h*.6+.0030*(abs(sin(w))*.75+.25*abs(sin(v+w*1.)))*smoothstep(1.3,.45,fwidth(w));
#else
    float w=a*560.,v=r.y*470.;h=h*.7+.0013*(abs(sin(w))*.7+.3*abs(sin(v+w)))*smoothstep(1.3,.45,fwidth(w));
#endif
  }
  return h;}
vec3 bumpN(vec3 N,float h,vec3 vv){vec3 vp=-vv,dx=dFdx(vp),dy=dFdy(vp),R1=cross(dy,N),R2=cross(N,dx);float det=dot(dx,R1);vec3 g=sign(det)*(dFdx(h)*R1+dFdy(h)*R2);vec3 v=abs(det)*N-g;return dot(v,v)<1e-20?N:normalize(v);}
`.replace(/vMS/g,'(vMSm)');
/* the mouth's own dial travels with the hair colour's spare room */
const CLOTH=`{float ct=vK.x;vec3 r=vR;
  if(ct>.5&&ct<1.5)diffuseColor.rgb=facePaint(r,vSk,vHr,vK.w);
  else if(ct>1.5&&ct<2.5){float a=atan(r.x,-r.z),t=smoothstep(.055,.10,r.y);
#ifdef STORY
    float k=mix(vn(vec2(a*16.,r.y*14.)),vn(vec2(r.x*150.,r.z*18.)),t);diffuseColor.rgb*=.80+.42*smoothstep(.25,.75,k);
#else
    float k=mix(vn(vec2(a*46.+r.y*30.,r.y*22.)),vn(vec2(r.x*420.+r.z*60.,r.z*30.)),t)*.6+.4*mix(vn(vec2(a*120.,r.y*40.)),vn(vec2(r.x*1100.,r.z*50.)),t);diffuseColor.rgb*=.66+.72*k;
#endif
    diffuseColor.rgb*=.80+.25*smoothstep(-.06,.07,r.y);float st=mod(vK.w,100.);if(vK.y>8.5&&vK.y<9.5&&abs(st-4.)>.5&&r.y>-.05){float d=r.y-hline(a<0.?-a:a,step(3.5,st)*step(st,7.5))+.004*vn(vec2(a*70.,3.));if(d<-.010)d=1.;
#ifdef STORY
      diffuseColor.rgb=mix(mix(vSk,vHr,.72),diffuseColor.rgb,smoothstep(.002,.010,d));
#else
      diffuseColor.rgb=mix(mix(vSk,vHr,.45),diffuseColor.rgb,smoothstep(.000,.017,d));
#endif
    }}
  else if(ct>2.5){diffuseColor.rgb*=.975+.045*vn(r.xy*160.+r.z*120.);}
}`;
const BUMP='{if(vK.x>2.5)normal=bumpN(normal,foldH(vR,vK.x,vK.y),vViewPosition);}';
const FRAG=VARY+'varying vec3 vPC,vWN;\n';
const _mats={};
function crowdMat(dir){if(_mats[dir])return _mats[dir];const D=DIR[dir],def=dir[0]==='B'?'#define STORY\n'+(DIR[dir].soft?'#define SOFT '+DIR[dir].soft+'\n':''):'';const v=crowdVert(D);const cut=v.indexOf('void rx(');
  return _mats[dir]=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0x0a0a0a,shininess:12}),{key:'lab'+dir,defs:def,vert:v+TONE2,vertMain:crowdMain.replace(/\}$/,'vMSm=floor(iBod.y)/63.;}'),noFlip:true,
    frag:FRAG+G_PAINT,color:'diffuseColor.rgb=vPC;'+CLOTH,emissive:BUMP+'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.78,.5)*uNight*.16;',beam:true});}

/* ---- people ----
   face: twelve dials, 0 to 1: jaw (narrow to square), chin (short to long), cheeks (gaunt to full), nose (small to big), nw (its width), eyes, bh (brow height),
   bt (brow thickness), lips, age, tilt (worried to stern). eye: a colour, 0 to 5. inn: what's worn underneath, 0 to 5. smile. body: belly, shoulders, hips, bust */
const pack3=(a,b,c)=>[a,b,c].reduce((s,v,i)=>s+max(0,min(63,Math.round(v*63)))*(64**i),0);
const bold=(o,dir)=>{if(dir[0]!=='B'||!o)return o;const r={...o};for(const k of['jaw','chin','cheek','nose','nw','bh','tilt'])if(r[k]!==undefined)r[k]=max(0,min(1,.5+(r[k]-.5)*1.3));return r;};
const faceOf=f=>{f={jaw:.5,chin:.5,cheek:.5,nose:.5,nw:.5,eyes:.5,bh:.5,bt:.5,lips:.2,age:0,tilt:.5,eye:0,inn:0,smile:.6,...f};return[pack3(f.jaw,f.chin,f.cheek),pack3(f.nose,f.nw,f.eyes),pack3(f.bh,f.bt,f.lips),pack3(f.age,(f.eye+8*f.inn)/63,f.tilt)];};
const _geo={};
function crowdOf(list,dir){const G=new THREE.Group();for(const kind in KINDS){const l=list.filter(p=>p.wear===kind);if(!l.length)continue;const id=dir+kind,g=_geo[id]||(_geo[id]=townGeo(dir,kind)),m=crowd(g,crowdMat(dir),l.length),n=l.length;
    m.geometry.setAttribute('iFace',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));m.geometry.setAttribute('iBod',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));
    l.forEach((p,i)=>{const q={...p,kind:'casual',va:{x:HOPT[p.hair_]||0,y:p.hat||0,z:p.ex||0,w:(p.b||1)+(dir[0]==='B'?Math.round(((p.b||1)-1)*.25*37)/37:0),s:1}};putPerson(m,i,q,p.x,p.y||0,p.z,p.yaw||0,p.stride||0,p.pose||0);m.geometry.attributes.iFace.setXYZW(i,...faceOf(bold(p.face,dir)));const B=p.body||{};m.geometry.attributes.iBod.setXYZW(i,B.belly||0,min(.99,B.sh===undefined?.5:B.sh)+Math.round(63*((p.face||{}).smile===undefined?.6:p.face.smile)),B.hips||0,B.bust||0);});
    m.count=n;m.userData.tris=g.index.count/3;G.add(m);}return G;}
/* ---- the courier ----
   One skinned mesh for the clothes and one for the head, hung on the joints that courier.js works out for every pose */
const shapeJS=(p,l,B,sx)=>{const y=p[1],ax=abs(p[0]),sg=p[0]<0?-1:1;let[x,,z]=p;if(l<.5||l>4.5){const g1=g2((y-1.035)/.165),h1=g2((y-.90)/.12),w1=g2((y-1.09)/.075),fr=ss(.05,-.10,z);z-=(B.belly||0)*.092*g1*fr*(1-.45*min(1,ax/.17));z-=(B.bust||0)*.036*g2((y-1.262)/.055)*g2((ax-.070)/.058)*ss(0,-.06,z);z+=(B.hips||0)*.016*h1*(1-fr);x*=1+(B.belly||0)*.22*g1+(B.hips||0)*(.10*h1-.09*w1);if(l<.5)x+=sg*sx*ss(.04,.17,ax)*ss(1.08,1.33,y);}else x+=sg*sx;return[x,y,z];};
const faceJS=(p,f,soft)=>{let[x,y,z]=p;const s=x<0?-1:1,ax=abs(x),low=ss(.005,-.085,y),fr=ss(.03,-.05,z);if(soft){x*=1+(f.jaw-.5)*.36*ss(.030,-.095,y);x*=1+(f.cheek-.5)*(soft>1?.07:.10)*g2((y+.045)/.055);}else{x*=1+(f.jaw-.5)*.40*low;x+=s*(f.cheek-.5)*.017*g2((ax-.052)/.022)*g2((y+.040)/.030)*fr;z-=(f.cheek-.5)*.010*g2((ax-.040)/.022)*g2((y+.035)/.026)*fr;}
  const n=g2(ax/.0165)*ss(-.052,-.034,y)*ss(.022,-.028,y)*ss(-.070,-.090,z);z-=(f.nose-.45)*.022*n;y-=(f.nose-.5)*.009*n;x*=1+(f.nw-.5)*.95*n;z-=(f.tilt-.5)*.012*g2((y-.026)/.012)*g2(ax/.045)*fr;y-=(f.chin-.5)*.030*ss(-.050,-.100,y);z-=(f.chin-.5)*.010*ss(-.075,-.100,y)*fr;x+=s*f.age*(soft?.0015:.006)*g2((ax-.044)/.018)*g2((y+.078)/.018)*fr;return[x,y,z];};
const nrm=(fn,p,n,e)=>{const h=abs(n[1])<.9?[0,1,0]:[1,0,0],X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],N=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},t=N(X(n,h)),b=X(n,t),p0=fn(p),a=fn(p.map((v,i)=>v+t[i]*e)),c=fn(p.map((v,i)=>v+b[i]*e));return[p0,N(X(a.map((v,i)=>v-p0[i]),c.map((v,i)=>v-p0[i])))];};
const cMats={};
function courierLabMat(dir){const def=dir[0]==='B'?'#define STORY\n'+(DIR[dir].soft?'#define SOFT '+DIR[dir].soft+'\n':''):'';return worldFX(new THREE.MeshPhongMaterial({vertexColors:true,skinning:true,specular:0x161616,shininess:16}),{key:'labc'+dir,defs:def,beam:false,noFlip:true,
  vert:VARY+'attribute vec3 aR;attribute vec2 aC;uniform vec4 uF0,uF1,uF2,uF3;uniform vec3 uHr,uSk;',vertMain:'vD0=uF0;vD1=uF1;vD2=uF2;vMSm=uF3.x;vK=vec4(aC.x,aC.y,uF3.y,uF3.z);vHr=uHr;vSk=uSk;vR=aR;',frag:VARY+ROOM_DECL+G_PAINT,color:CLOTH,emissive:BUMP+BEAM_SOFT+ROOM_SOFT});}
/* what a courier's body is made of, in the crowd's own measurements */
function courierBody(dir,look){const D=DIR[dir],B=dir[0]==='B',fem=look[0]===1,b=new LB(),J=jktOf(look),Q=TROUSERS[look[2]],pal=[],tn=c=>{let i=pal.findIndex(q=>q.equals(c));if(i<0){pal.push(c.clone());i=pal.length-1;}return 100+i;};b.pal=pal;
  const SY=1.0235+BUILDS[look[0]].shy,W=BUILDS[look[0]].sho,sx=W-.185,k=.2993/.255,ymap=y=>y>=1.25?SY+(y-1.385)*(y>1.385?.94:k):y>=.92?mix(.9885,SY-.135*k,(y-.92)/.33):y>=.50?mix(.5385,.9885,(y-.50)/.42):y>=.085?mix(.10,.5385,(y-.085)/.415):y*.10/.085,amap=y=>SY+(y-1.385)*(y>1.385?.94:k),
    inv=(f,v)=>{let a=0,c=1.6;for(let i=0;i<24;i++){const m=(a+c)/2;f(m)<v?a=m:c=m;}return(a+c)/2;};
  const TT=TR[dir[0]].jacket.map(r=>r.slice()).filter(r=>r[0]>.86);TT.unshift([.893,B?.170:.168,B?.139:.124,B?.143:.133],[.905,B?.182:.173,B?.148:.129,B?.150:.138]);TT.splice(2,1);
  const ch=D.soft?1:0;if(ch)for(const r of TT){const q=ss(1.42,1.30,r[0]);r[1]*=1+.045*q;r[2]*=1+.09*q;r[3]*=1+.07*q;}const U=upper(TT,arm((fem?.90:1)*D.sl*(1+.09*ch),(fem?.92:1)*D.cuff*(1.04+.08*ch))),Lw=lower(leg((fem?.93:.98)*D.lk*(1+.11*ch),.92*(B?1.08:1)*(1+.10*ch))),on=front(U.ft),q=26,strip=(f,nu,nv,t,o,s)=>pkPatch(b,s<0?(u,v)=>f(-u,v):f,nu,nv,t,o);
  const base=tn(J.b),dk=tn(J.k),met=tn(J.m),lea=tn(C_LEA),lea2=tn(C_LEA2),A=(x,z)=>Math.atan2(x,-z);
  /* trousers, then boot tops from half way down the shin */
  const lys=[.60,.68,.75,.80,.85,.90,.95],bt=.305,cl=(t,x,z,a)=>tn((Q.f&&Q.f(t,x,z,a))||Q.b);
  for(const s of[-1,1]){b.s(s<0?5:7,2).on(W_LE);const L=mir(Lw.L,s);skin(b,wrap(L,Lw.f,[bt-.01,.325,.36,.40,.435,.465,.485,.505,.53,.56].concat(lys),18,{cap:.045}),(j,i,m)=>cl(.9885-ymap(m[1]),m[0]-s*.09,m[2],A(m[0]-s*.09,m[2])));
    const w=B?1.12:1.03;skin(b,wrap(L,Lw.f,[[bt,.86],bt-.001,bt-.004,bt-.030,bt-.034,.235,.19,.15,.11,.08,.055],18,{push:(t,y)=>(y>bt-.031?.0115:y>.14?.0065*w:mix(-.002,.0065,ss(.05,.14,y)))}).reverse(),(j,i,m)=>m[1]>bt-.032?lea2:lea);
    if(Q.knee)pkSheet(b,[[.432,.022,.002],[.446,.038,.010],[.480,.044,.015],[.515,.041,.013],[.535,.026,.003]].map(([y,w,d])=>[-1,-.6,0,.6,1].map(u=>{let a=0,r=.12;for(let i=0;i<14;i++){const m=(a+r)/2;Lw.f(s*.0905+u*w,y,-m)<0?a=m:r=m;}return[s*.0905+u*w,y,-a-d*(1-u*u*.9)];})),tn(Q.knee),{open:true});
    b.tone(met);pkBox(b,s*.0905+s*.052-.005,.185,-.006,s*.0905+s*.052+.007,.208,.022,met);skin(b,wrap(L,Lw.f,[.188,.190,.203,.205],18,{push:(t,y)=>.0095}),lea2);}
  b.s(5,2).on(W_LE,true);skin(b,wrap(Lw.P,Lw.f,[.797,.812,.84,.88,.93,.985],24,{cap:.05}),(j,i,m)=>cl(.9885-ymap(m[1]),m[0],m[2],A(m[0],m[2])));
  /* jacket */
  const ty=(J.ty||[]).map(t=>inv(ymap,1.0235+t)),near=(l,y)=>!ty.some(t=>abs(t-y)<.007);
  const ys=[.893,.897,.906,.922,.924].concat([.95,.985,1.02,1.055,1.09,1.125,1.16,1.195,1.225,1.25,1.275,1.30,1.32,1.34,1.36,1.378,1.395,1.41,1.425,1.44,1.457].filter(y=>near(0,y)),ty).sort((a,b)=>a-b);
  b.s(0,base).on(W_TR);skin(b,wrap(U.T,U.ft,[[.893,.93]].concat(ys),32,{cap:y=>y>1.33?.09:.05,push:(t,y)=>y>.9 &&y<.923?.0025:0}),(j,i,m)=>{if(m[1]<.923)return tn(J.hem||J.k);const yl=ymap(m[1])-1.0235;return tn(J.t(m[0],yl,m[2],A(m[0],m[2]))||J.b);});
  const tsy=(J.ts||[]).map(t=>inv(amap,SY-t*.9977)),nr=y=>!tsy.some(t=>abs(t-y)<.007);
  const ay=[.902,.906,.926,.930].concat([.955,.985,1.015,1.045,1.07,1.09,1.11,1.13,1.15,1.17,1.195,1.22,1.245,1.27,1.295,1.32,1.34,1.362,1.386].filter(nr),tsy).sort((a,b)=>a-b);
  for(const s of[-1,1]){b.s(s<0?1:3,base).on(W_AR);skin(b,wrap(mir(U.L,s),U.fa(s),[[.902,.80]].concat(ay),16,{cap:.06,push:(t,y)=>y>.9&&y<.929?.0022:0}),(j,i,m)=>{if(m[1]<.928)return dk;const t=(SY-amap(m[1]))/.9977;return tn(J.s(t,m[0]-s*.2,m[2],A(m[0]-s*.2,m[2]))||J.b);});}
  /* collar: up at the back and open at the throat, with the lining showing */
  b.s(0,dk).on(W_0);const cr=(L,t,tip)=>ring(b,L,t,24,tip);cr(B?[[1.434,.116,.088,.110],[1.456,.107,.084,.105],[1.496,.094,.076,.093],[1.505,.088,.071,.087],[1.496,.081,.064,.080],[1.46,.076,.058,.074]]:[[1.434,.106,.078,.100],[1.456,.092,.070,.088],[1.496,.080,.061,.078],[1.503,.076,.057,.074],[1.496,.070,.052,.068],[1.46,.066,.050,.065]],[tn(J.c[0]),tn(J.c[0]),tn(J.c[0]),tn(J.c[1]),tn(J.c[1])],-.24);
  const line=(x0,x1,y0,y1,o,t,w,nv)=>strip((u,v)=>on(mix(x0,x1,v)+u*w,mix(y0,y1,v),o),1,nv||4,t);b.s(0,dk).on(W_TR);
  if(J.z==='zip'){line(0,0,.896,1.462,fem?.0075:.0045,tn(J.pl||J.k),B?.0185:.0150,28);line(0,0,.898,1.462,fem?.0105:.0072,met,B?.0050:.0036,28);{const c=on(0,1.435,.007);pkBox(b,-.006,c[1]-.020,c[2]-.004,.006,c[1]+.004,c[2]+.002,tn(J.c[1]));}}
  if(J.pk==='slant')for(const s of[-1,1]){strip((u,v)=>on(s*mix(.128,.096,v)+u*(B?.0125:.0095),mix(.955,1.060,v),.0040),1,4,dk);strip((u,v)=>on(s*mix(.128,.096,v)+u*.0022,mix(.960,1.055,v),.0060),1,4,met);}
  if(J.yoke)for(const bk of[0,1])for(const s of[-1,1])pkPatch(b,(u,v)=>{const U_=(s<0?-u:u)*(bk?-1:1),q_=(U_+1)/2;return on(s*(.017+.125*q_),1.322-.014*q_+v*.005,.0028,!!bk);},8,1,tn(J.yoke));
  if(J.badge){strip((u,v)=>on(-.082+u*(B?.031:.026),1.272+v*(B?.043:.035),.0060),2,1,tn(J.badge[0]));strip((u,v)=>on(-.082+u*.017,1.287+v*.007,.0078),2,1,tn(J.badge[1]));}
  /* a padded elbow */
  if(J.elbow)for(const s of[-1,1]){b.s(s<0?1:3,0).on(W_AR);const c=y=>s*.206,F=U.fa(s);pkPatch(b,(u,v)=>{const y=mix(1.070,1.180,v),e=sqrt(max(0,1-sq2(v*2-1)*.96)),x=c(y)-u*.030*e;let a=0,r=.12;for(let i=0;i<14;i++){const m=(a+r)/2;F(x,y,m)<0?a=m:r=m;}return[x,y,a+(abs(u)>.99||v<.01||v>.99?.0005:.0055)];},4,6,tn(J.elbow));}
  neck(b,D,fem,20);b.meta={flat:[met,lea,lea2],ymap,amap,SY,W,sx,fem};return b;}
const sq2=v=>v*v;
const braidPath=(P)=>v=>{const n=P.length-1,t=max(0,min(n-1e-6,v*n)),i=t|0,f=t-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)];return[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f));};
function courierHead(dir,look,o){const D=DIR[dir],B=dir[0]==='B',fem=look[0]===1,b=new LB();b.s(9,21).on(W_0);headSheet(b,D,2);b.s(9,3);hairDo(b,D,o.hair,fem,2,{plaits:o.plaits});
  if(D.soft&&o.hair==='short'){const F=HEAD[D.h];for(const[a0,w,lo,h,sw]of[[.50,.26,.062,.017,-.30],[-.66,.24,.057,.016,-.22],[.22,.30,.055,.020,-.34],[-.40,.28,.053,.020,-.28],[-.10,.32,.050,.023,-.34]])pkPatch(b,(u,v)=>{const wd=w*pow(sin(PI*(.02+.62*v)),.75),A=a0+sw*(1-v)*(1-v)+u*wd,y=mix(lo,.106,v),r=ray(F,[0,y,.006],sph(A,0)),q=mix(.0045,h,ss(0,.7,v))*(1-.62*u*u)-.012*ss(.78,1,v)+.0012*sin(u*7+a0*9)*v;return[sin(A)*(r+q),y+.012*sin(PI*v),.006-cos(A)*(r+q)];},10,12,3);}
  if(o.plaits)for(const s of[-1,1]){const P=(B?[[.074,.000,.030],[.096,-.055,.020],[.108,-.120,-.022],[.100,-.185,-.082],[.088,-.255,-.112],[.080,-.320,-.112]]:[[.074,-.006,.030],[.086,-.060,.024],[.098,-.125,-.004],[.098,-.195,-.070],[.088,-.275,-.116],[.080,-.365,-.122]]).map(p=>[s*p[0],p[1],p[2]]),at=braidPath(P);
    b.s(10,3);nsBraid(b,at,B?17:31,v=>(B?.0315:.0205)*(1-.30*v),3,3);const e=at(1);b.tone(36);pkTube(b,at(.965),[e[0],e[1]-.006,e[2]],B?.0185:.0118,B?.0185:.0118,10,36);pkSheet(b,[[-.060,.002],[-.036,B?.021:.0135],[-.014,B?.020:.0130],[0,.010]].map(([y,w])=>pkRing(10,e[1]+y,w,w,w,e[0],e[2])),3);}
  return b;}
const PJ=['pelvis','torso','ua0','ua1','fa0','fa1','th0','th1','sh0','sh1','head'];
/* o: {face, hair, plaits, seed}. Gives back the ordinary courier (courierWalk, courierSit and the rest all work on it) dressed the new way */
function courierNew(look,dir,o){skinTo(look[12]);const col=o.col===undefined?BIKECOLS[1][1]:o.col,kit=courierKit(look,col);skinTo(look[12]);const D=DIR[dir],B=dir[0]==='B',c=makeCourier({kit,seed:o.seed||0,bag:false}),b=courierBody(dir,look),h=courierHead(dir,look,o),M=b.meta,fem=M.fem,f={jaw:.5,chin:.5,cheek:.5,nose:.5,nw:.5,eyes:.5,bh:.5,bt:.5,lips:.2,age:0,tilt:.5,eye:0,smile:.6,...bold(o.face,dir)},body=o.body||{};
  const SK=C_SKIN.clone(),HR=new THREE.Color(HUES[look[6]].c),tone=t=>t>=100?b.pal[t-100]:t===3?HR:t===36?C_ORG:t===13?SK.clone().multiply(new THREE.Color(.84,.74,.70)):SK;
  /* the joints as they stand when nobody's doing anything */
  const P=(x,y,z)=>new THREE.Vector3(x,y,z),J={},mk=k=>J[k]=new THREE.Object3D(),HP=P(0,1.6555,0);for(const k of PJ)mk(k);J.pelvis.position.set(0,1.0035,0);J.torso.position.set(0,1.0235,0);J.head.position.copy(HP);
  for(const i of[0,1]){const s=i?1:-1,S=P(s*M.W,M.SY,.002),E=P(s*(M.W+.021),M.SY-.2993,.002),Wr=P(s*(M.W+.029),M.SY-.2993-.2619,0),H=P(s*.088,.9885,0),K=P(s*.0895,.5385,-.002),An=P(s*.0905,.10,.004);layLimb(J['ua'+i],S,E,ARM[0],FWD);layLimb(J['fa'+i],E,Wr,ARM[1],FWD);layLimb(J['th'+i],H,K,LEG[0],FWD);layLimb(J['sh'+i],K,An,LEG[1],FWD);J['th'+i].scale.x=J['sh'+i].scale.x=s;}
  const inv=PJ.map(k=>{J[k].updateMatrix();return J[k].matrix.clone().invert();});
  const make=(b,isH)=>{const g=new THREE.BufferGeometry(),n=b.k,p=new Float32Array(n*3),N=new Float32Array(n*3),R=new Float32Array(n*3),C=new Float32Array(n*3),K=new Float32Array(n*2),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
    for(let v=0;v<n;v++){const q=[b.p[v*3],b.p[v*3+1],b.p[v*3+2]],nn=[b.n[v*3],b.n[v*3+1],b.n[v*3+2]],l=b.a[v*3],t=b.a[v*3+1];R.set(q,v*3);let r,W_=[];
      if(isH){r=nrm(z=>faceJS(z,f,D.soft),q,nn,.002);r[0]=[r[0][0]*D.HS,r[0][1]*D.HS+(D.HY-1.635)+HP.y,r[0][2]*D.HS];const pl=o.plaits&&t!==21&&q[1]<-.07&&q[2]<.10?ss(-.07,-.19,q[1])*.92:0;W_=[[10,1-pl],[1,pl]];}
      else{const ar=l>.5&&l<4.5,sg=q[0]<0?0:1;r=nrm(z=>{const w=shapeJS(z,l,body,M.sx);return[w[0],ar?M.amap(w[1]):M.ymap(w[1]),w[2]];},q,nn,.003);const y=q[1],aw=b.w[v*2],hw=b.w[v*2+1];
        if(ar){const e=ss(1.185,1.075,y);W_=[[4+sg,e],[2+sg,(1-e)*aw],[1,(1-e)*(1-aw)]];}else if(l<.5){const nk=t===0||t===13?ss(1.46,1.55,y):0;W_=[[2+sg,aw],[1,(1-aw)*(1-nk)],[10,nk]];}
        else{const e=ss(.565,.435,y);W_=[[8+sg,e],[6+sg,(1-e)*hw],[0,(1-e)*(1-hw)]];}}
      p.set(r[0],v*3);N.set(r[1],v*3);const cc=tone(t);C.set([cc.r,cc.g,cc.b],v*3);K.set([t>=100?(M.flat.includes(t)?0:3):t===21?1:t===3?2:0,l],v*2);W_.forEach((w,i)=>{si[v*4+i]=w[0];sw[v*4+i]=w[1];});}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('aR',new THREE.BufferAttribute(R,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('aC',new THREE.BufferAttribute(K,2));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setIndex(b.i);return g;};
  const mat=courierLabMat(dir),obc=mat.onBeforeCompile,V4=(...a)=>new THREE.Vector4(...a),st=o.hair==='bald'?8:o.hair==='coily'?9:fem?6:1,U={uF0:{value:V4(f.jaw,f.chin,f.cheek,f.nose)},uF1:{value:V4(f.nw,f.eyes,f.bh,f.bt)},uF2:{value:V4(f.lips,f.age,f.eye,f.tilt)},uF3:{value:V4(f.smile,0,st+(o.stubble?100:0)+(o.freckles?200:0),0)},uHr:{value:HR},uSk:{value:SK}};mat.onBeforeCompile=q=>{obc(q);Object.assign(q.uniforms,U,ROOMLIT);};
  const fa=[new THREE.Object3D(),new THREE.Object3D()];c.g.add(...fa);const bones=[c.pelvis,c.torso,c.ua[0],c.ua[1],fa[0],fa[1],c.th[0],c.th[1],c.sh[0],c.sh[1],c.head],mesh=g=>{const m=new THREE.SkinnedMesh(g,mat);m.frustumCulled=false;c.g.add(m);m.bind(new THREE.Skeleton(bones,inv),new THREE.Matrix4());return m;};
  c.newBody=mesh(make(b,false));c.newHead=mesh(make(h,true));
  for(const m of[c.torso,c.pelvis,...c.ua,...c.fa,...c.th,...c.sh])m.geometry=NOG;c.neck.visible=false;c.face.children.forEach(m=>m.geometry=NOG);
  for(const m of c.boot)m.geometry=B?(o['_b'+dir]||(o['_b'+dir]=kit.G.boot.clone().scale(D.soft?1.27:1.17,1,D.soft?1.11:1.08))):kit.G.boot;for(const m of c.mitt)m.geometry=B?(o['_m'+dir]||(o['_m'+dir]=kit.G.mitt.clone().scale(D.soft?1.22:1.14,1.05,D.soft?1.22:1.14))):kit.G.mitt;
  const q=new THREE.Quaternion(),d0=new THREE.Vector3(),d1=new THREE.Vector3(),fr=new THREE.Vector3();
  /* the forearm turns with the elbow and never twists: call it after any pose */
  c.sync=()=>{for(const i of[0,1]){const u=c.ua[i];d0.set(0,-1,0).applyQuaternion(u.quaternion);d1.set(0,-1,0).applyQuaternion(c.fa[i].quaternion);fr.set(0,0,-1).applyQuaternion(u.quaternion).applyQuaternion(q.setFromUnitVectors(d0,d1));_ce.copy(c.fa[i].position);d0.copy(d1).multiplyScalar(ARM[1]*c.fa[i].scale.y).add(_ce);layLimb(fa[i],_ce,d0,ARM[1],fr);}
    c.newHead.visible=c.face.visible||c.kit.open;U.uF3.value.y=c.shut.visible&&!c.awake?1:0;return c;};
  c.tris=(b.i.length+h.i.length)/3+2*(kit.G.boot.index.count+kit.G.mitt.index.count)/3;skinTo(LOOK[12]);return c;}
const NOG=new THREE.BufferGeometry();NOG.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0],3));NOG.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0],3));NOG.setAttribute('color',new THREE.Float32BufferAttribute([0,0,0],3));NOG.setIndex([0,0,0]);
/* standing about: the arms hang, rather than being held away from the body */
function idle(c){for(const i of[0,1]){const s=i?1:-1,S=c.sho[i],e=c.el[i];e.set(s*.050,-1,-.045).normalize().multiplyScalar(ARM[0]).add(S);c.wr[i].set(s*-.020,-1,-.30).normalize().multiplyScalar(ARM[1]).add(e);courierArm(c,i,e);}return c;}
/* ---- the samples ---- */
const CAST=[
 {n:'retired teacher',wear:'skirt',hair_:'set',hair:0xdcd8d0,top:0x8a4a5c,leg:0x4a5064,skin:.10,size:.925,b:.98,phase:1.1,ex:1+64,face:{jaw:.45,chin:.42,cheek:.62,nose:.55,nw:.55,eyes:.42,bh:.55,bt:.18,lips:.62,age:1,eye:2,inn:0,tilt:.42,smile:.80},body:{belly:.22,sh:.18,hips:.6,bust:.7}},
 {n:'stout publican',wear:'knit',hair_:'bald',hair:0x6a4a34,top:0x3f5f4c,leg:0x5a4c3c,skin:.22,size:.975,b:1.10,phase:2.6,ex:2,face:{jaw:.85,chin:.45,cheek:.95,nose:.72,nw:.80,eyes:.38,bh:.55,bt:.75,lips:.15,age:.55,eye:0,inn:0,tilt:.40,smile:.85},body:{belly:1.0,sh:.62}},
 {n:'tall thin student',wear:'jacket',hair_:'curls',hair:0x2a1c16,top:0x2f4358,leg:0x2b2d33,skin:.40,size:1.085,b:.86,phase:4.0,ex:0,face:{jaw:.30,chin:.72,cheek:.20,nose:.85,nw:.30,eyes:.62,bh:.60,bt:.62,lips:.25,age:0,eye:0,inn:4,tilt:.30,smile:.55},body:{belly:0,sh:.34}},
 {n:'joiner',wear:'work',hair_:'back',hair:0x9a4a22,top:0xb04a38,leg:0x35506e,skin:.03,size:.975,b:1.0,phase:5.2,ex:1<<15,face:{jaw:.58,chin:.45,cheek:.55,nose:.35,nw:.45,eyes:.66,bh:.52,bt:.45,lips:.55,age:.12,eye:3,inn:0,tilt:.55,smile:.78},body:{belly:.06,sh:.52,hips:.7,bust:.6}},
 {n:'smart commuter',wear:'coat',hair_:'coily',hair:0x17110f,top:0xb98a3a,leg:0x23232b,skin:.80,size:.985,b:.95,phase:.4,ex:0,face:{jaw:.35,chin:.52,cheek:.62,nose:.40,nw:.72,eyes:.70,bh:.62,bt:.40,lips:.95,age:.15,eye:1,inn:0,tilt:.52,smile:.66},body:{belly:0,sh:.30,hips:.6,bust:.65}},
 {n:'fisherman',wear:'jacket',hair_:'short',hair:0x8d8a86,top:0x5b6650,leg:0x39424e,skin:.30,size:1.02,b:1.07,phase:3.3,ex:2,hat:1,face:{jaw:.80,chin:.55,cheek:.45,nose:.66,nw:.60,eyes:.34,bh:.35,bt:.90,lips:.10,age:.72,eye:4,inn:3,tilt:.66,smile:.58},body:{belly:.32,sh:.85}}];
/* the two riders in the samples: sex, jacket ... as in style.js */
const RIDERS=[{look:(l=>{l[0]=0;l[6]=0;l[9]=0;return l;}),o:{hair:'short',stubble:true,seed:1,face:{jaw:.66,chin:.55,cheek:.42,nose:.52,nw:.50,eyes:.52,bh:.45,bt:.62,lips:.22,age:.18,eye:0,tilt:.48,smile:.84}}},
 {look:(l=>{l[0]=1;l[6]=3;l[9]=1;l[5]=CUTS.findIndex(c=>c.k==='longplaits');return l;}),o:{hair:'back',plaits:true,seed:2,body:{hips:.75,bust:.7},freckles:true,face:{jaw:.26,chin:.40,cheek:.66,nose:.32,nw:.36,eyes:.76,bh:.62,bt:.36,lips:.70,age:0,eye:2,tilt:.36,smile:.92}}}];
const riders=dir=>RIDERS.map(r=>courierNew(r.look(oldLook(0)),dir,r.o));
return{CAST,RIDERS,riders,courierNew,idle,ss,loft,wrap,skin,seq,dense,smin,LB,arm,leg,TR,DIR,HEAD,HAIR,hairDo,headSheet,upper,lower,mir,front,setHead,unHead,neck,ray,sph,pkc:pack3,faceOf,G_SHAPE,G_PAINT,VARY,FRAG,CLOTH,BUMP,W_TR,W_AR,W_LE,W_0,armB,armX,hipY,townGeo,crowdOf,crowdMat,KINDS,HOPT,DIALS,ring,hank,legs};
})();
