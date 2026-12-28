/* ---------- a horse, modelled in code ----------
   The body is one smooth surface: muscles and bones are rounded shapes (HP) that melt into each other, and the skin is
   drawn round the lot of them (hmSkin). Each shape belongs to a bone, so the skin knows by itself which bone to follow.
   The coat is painted by the shader from where each bit of skin sits on a horse standing square, so patches, socks and
   dapples have clean edges. Three builds: a riding horse, a hairy-legged cob and a stout Highland pony.
   And a camel (o.camel): the same bones by the same names, put somewhere else, with its own shapes, tack and way of going.
   Same axes as the bikes: -z forward, hooves at y 0, metres. js/horses.js decides what they do; horsePose() moves them. */
const HBONE=['body','chest','rump','neck1','neck2','neck3','head','jaw','earL','earR','lids',
  'scapL','armL','foreL','canL','hoofL','scapR','armR','foreR','canR','hoofR','thighL','gasL','hcanL','hhoofL','thighR','gasR','hcanR','hhoofR','tail1','tail2','tail3','tail4'];
const HBI={};HBONE.forEach((n,i)=>HBI[n]=i);
const HPAR={chest:'body',rump:'body',neck1:'chest',neck2:'neck1',neck3:'neck2',head:'neck3',jaw:'head',earL:'head',earR:'head',lids:'head',tail1:'rump',tail2:'tail1',tail3:'tail2',tail4:'tail3'};
for(const s of['L','R'])Object.assign(HPAR,{['scap'+s]:'chest',['arm'+s]:'scap'+s,['fore'+s]:'arm'+s,['can'+s]:'fore'+s,['hoof'+s]:'can'+s,['thigh'+s]:'rump',['gas'+s]:'thigh'+s,['hcan'+s]:'gas'+s,['hhoof'+s]:'hcan'+s});
/* where each joint is, standing square. Left is -x; legs are given for the right and mirrored */
const HJ_={body:[0,1.22,.08],chest:[0,1.26,-.20],rump:[0,1.30,.34],neck1:[0,1.33,-.54],neck2:[0,1.57,-.82],neck3:[0,1.77,-1.02],head:[0,1.925,-1.185],jaw:[.0,1.775,-1.225],ear:[.052,1.985,-1.205],lids:[.0,1.844,-1.318],
  scap:[.115,1.42,-.46],arm:[.165,1.13,-.69],fore:[.165,.935,-.455],can:[.155,.505,-.462],hoof:[.150,.172,-.455],thigh:[.13,1.24,.50],gas:[.185,.975,.335],hcan:[.152,.600,.705],hhoof:[.143,.176,.690],
  tail1:[0,1.455,.775],tail2:[0,1.375,.875],tail3:[0,1.23,.925],tail4:[0,1.05,.945]};
/* a camel's: long in the leg, and a neck that goes out before it goes up */
const HJC={body:[0,1.22,.08],chest:[0,1.24,-.20],rump:[0,1.28,.34],neck1:[0,1.30,-.56],neck2:[0,1.21,-.94],neck3:[0,1.45,-1.235],head:[0,1.89,-1.385],jaw:[0,1.82,-1.40],ear:[.056,1.955,-1.385],lids:[0,1.934,-1.515],
  scap:[.10,1.40,-.44],arm:[.135,1.12,-.64],fore:[.140,.935,-.455],can:[.132,.505,-.462],hoof:[.126,.172,-.458],thigh:[.105,1.22,.46],gas:[.145,.965,.37],hcan:[.128,.600,.685],hhoof:[.122,.176,.672],
  tail1:[0,1.31,.755],tail2:[0,1.22,.815],tail3:[0,1.06,.835],tail4:[0,.92,.835]};

/* ================= the shapes =================
   c(bone,a,b,ra,rb,sx,k): a tapering capsule, sx how wide it is for its depth, k how softly it melts in. e(...): an ellipsoid. n(...): one scooped out */
function horseShapes(o){const L=[],W=o.wide,LG=o.bone,
    c=(b,a,q,ra,rb,sx,k)=>L.push({t:0,b,a,q,ra,rb:rb??ra,sx:sx||1,k:k||.05}),e=(b,p,r,k,rx)=>L.push({t:1,b,a:p,r,k:k||.05,rx:rx||0}),n=(b,p,r,k,rx)=>L.push({t:2,b,a:p,r,k:k||.012,rx:rx||0});
  if(o.camel){camelShapes(o,c,e,n);return L;}
  /* trunk */
  e('chest',[0,1.175,-.26],[.255*W,.355,.42],.08);e('body',[0,1.165,.06],[.298*W,.345,.50],.10);e('body',[0,1.245,.33],[.246*W,.262,.32],.12);e('rump',[0,1.300,.50],[.236*W,.250,.315],.08);
  c('chest',[0,1.518,-.44],[0,1.445,-.10],.078,.080,.72,.08);c('body',[0,1.438,-.10],[0,1.440,.36],.092,.095,1.3,.08);c('rump',[0,1.436,.36],[0,1.415,.68],.105,.095,1.2,.08);
  e('chest',[.076,1.130,-.635],[.098*W,.150,.110],.12);c('chest',[.045,.985,-.52],[.050,.955,-.22],.075,.090,1,.08);
  /* shoulder and the top of the leg */
  c('scap',[.122*W,1.400,-.470],[.160*W,1.150,-.640],.092,.096,.78,.10);e('arm',[.182*W,1.060,-.535],[.074,.135,.155],.09,.35);c('arm',[.170*W,1.110,-.655],[.170*W,.960,-.500],.088,.080,.95,.06);
  /* foreleg */
  c('fore',[.166,.930,-.462],[.157,.700,-.460],.084*LG,.058*LG,.88,.045);c('fore',[.157,.720,-.458],[.155,.540,-.462],.058*LG,.042*LG,.95,.03);e('can',[.155,.508,-.468],[.045*LG,.060,.047*LG],.022);e('can',[.155,.496,-.430],[.022*LG,.030,.022*LG],.018);
  c('can',[.154,.460,-.462],[.151,.215,-.460],.0315*LG,.0290*LG,.92,.02);c('can',[.154,.455,-.428],[.151,.205,-.424],.0185*LG,.0185*LG,.85,.010);
  e('hoof',[.150,.172,-.452],[.0375*LG,.042,.0435*LG],.018);c('hoof',[.150,.158,-.468],[.150,.092,-.508],.0300*LG,.0360*LG,1.05,.02);c('hoof',[.150,.074,-.516],[.150,-.012,-.534],.0460*LG,.0640*LG,.98,.012);
  /* hindleg */
  e('thigh',[.128*W,1.170,.520],[.126*W,.270,.245],.16);e('rump',[.110*W,1.250,.640],[.112*W,.200,.150],.07);e('thigh',[.170*W,1.020,.385],[.080,.125,.120],.09);e('thigh',[.146*W,.990,.530],[.094*W,.215,.185],.11);c('thigh',[.138*W,1.130,.690],[.156,.860,.620],.095,.062,.88,.09);
  c('gas',[.178,.965,.390],[.164,.780,.545],.096*LG,.066*LG,.76,.06);c('gas',[.164,.780,.545],[.153,.640,.680],.066*LG,.044*LG,.80,.04);c('gas',[.158,.900,.665],[.152,.690,.752],.036*LG,.0190*LG,.80,.035);c('gas',[.157,.815,.620],[.153,.680,.715],.034*LG,.030*LG,.45,.05);
  e('hcan',[.152,.612,.700],[.0420*LG,.068,.056*LG],.028);c('hcan',[.152,.690,.752],[.152,.590,.742],.0200*LG,.0230*LG,.85,.022);
  c('hcan',[.151,.560,.700],[.144,.215,.694],.0355*LG,.0315*LG,.90,.022);c('hcan',[.151,.560,.738],[.144,.210,.730],.0190*LG,.0190*LG,.85,.010);
  e('hhoof',[.143,.176,.694],[.0385*LG,.043,.0445*LG],.018);c('hhoof',[.143,.160,.680],[.143,.092,.642],.0310*LG,.0360*LG,1.05,.02);c('hhoof',[.143,.074,.634],[.143,-.012,.616],.0450*LG,.0620*LG,.96,.012);
  /* neck: deep and flat, with a crest on top and the windpipe below */
  const nk=o.neck;c('neck1',[0,1.300,-.450],[0,1.515,-.790],.255*nk,.176*nk,.54*W,.13);c('neck1',[0,1.230,-.600],[0,1.430,-.850],.120,.090*nk,.80*W,.10);c('neck2',[0,1.525,-.800],[0,1.720,-.990],.168*nk,.134*nk,.56*W,.06);c('neck3',[0,1.720,-.990],[0,1.865,-1.130],.134*nk,.112*nk,.62,.05);
  c('neck1',[0,1.530,-.480],[0,1.735,-.770],.060,.046,.85,.06);c('neck2',[0,1.735,-.770],[0,1.885,-.960],.046*nk,.040*nk,.85,.05);c('neck3',[0,1.885,-.960],[0,1.985,-1.135],.040*nk,.036,.90,.045);
  c('neck2',[.022,1.340,-.830],[.018,1.640,-1.085],.058,.056,.9,.05);
  /* head */
  const h=o.head,Y=y=>1.925+(y-1.925)*h,Z=z=>-1.185+(z+1.185)*h;
  e('head',[0,Y(1.905),Z(-1.225)],[.076,.082,.105],.045);e('head',[.034,Y(1.760),Z(-1.232)],[.051,.120,.098],.055,-.35);c('neck3',[0,Y(1.825),Z(-1.090)],[0,Y(1.745),Z(-1.185)],.108*nk,.085*h,.66,.06);c('head',[.026,Y(1.780),Z(-1.300)],[.018,Y(1.600),Z(-1.455)],.056*h,.037*h,.95,.04);c('head',[0,Y(1.862),Z(-1.300)],[0,Y(1.610),Z(-1.505)],.077*h,.049*h,.86,.035);c('head',[.030,Y(1.850),Z(-1.312)],[.024,Y(1.640),Z(-1.490)],.050*h,.030*h,1,.03);
  c('jaw',[.026,Y(1.700),Z(-1.262)],[.015,Y(1.520),Z(-1.478)],.046*h,.027*h,.9,.035);e('head',[0,Y(1.548),Z(-1.556)],[.052*h,.058*h,.056*h],.035);e('head',[.031,Y(1.540),Z(-1.590)],[.024,.031,.026],.018);
  e('head',[0,Y(1.496),Z(-1.578)],[.041,.026,.036],.018);e('jaw',[0,Y(1.482),Z(-1.528)],[.031,.023,.034],.022);
  c('head',[.071,Y(1.852),Z(-1.300)],[.066,Y(1.846),Z(-1.355)],.0175,.0130,1,.022);c('head',[.066,Y(1.790),Z(-1.318)],[.046,Y(1.690),Z(-1.415)],.0130,.0085,1,.020);
  n('head',[.0500,Y(1.545),Z(-1.608)],[.0130,.0200,.0125],.010,.5);n('head',[.0840,Y(1.822),Z(-1.322)],[.0170,.0165,.0230],.010);
  /* tail bone */
  c('tail1',[0,1.445,.745],[0,1.375,.875],.050,.033,1,.04);c('tail2',[0,1.375,.875],[0,1.260,.918],.033,.022,1,.02);
  return L;}

/* a dromedary. Deep in front and drawn up behind, one hump, knees like doorknobs, and two toes on a cushion */
function camelShapes(o,c,e,n){const LG=o.bone;
  /* trunk */
  e('chest',[0,1.150,-.29],[.225,.345,.36],.09);e('body',[0,1.200,.02],[.250,.305,.44],.12);e('body',[0,1.275,.30],[.200,.205,.30],.13);e('rump',[0,1.285,.49],[.182,.190,.250],.09);
  c('chest',[0,1.440,-.46],[0,1.470,-.10],.070,.080,.9,.10);c('body',[0,1.470,-.10],[0,1.425,.34],.085,.080,1.1,.10);c('rump',[0,1.420,.34],[0,1.315,.68],.082,.075,1.15,.09);
  /* the hump */
  e('body',[0,1.470,-.050],[.172,.315,.350],.18);e('body',[0,1.610,-.060],[.150,.178,.225],.13);
  /* the pad it kneels on */
  e('chest',[0,.822,-.335],[.062,.040,.085],.05);
  /* shoulder and foreleg: straight as a table's */
  c('scap',[.100,1.380,-.440],[.140,1.130,-.600],.088,.090,.72,.10);e('arm',[.150,1.050,-.530],[.066,.130,.135],.09,.35);c('arm',[.145,1.090,-.610],[.143,.950,-.490],.078,.072,.90,.06);
  c('fore',[.141,.930,-.462],[.134,.690,-.462],.070*LG,.050*LG,.88,.045);c('fore',[.134,.700,-.460],[.132,.545,-.464],.050*LG,.040*LG,.95,.03);e('can',[.132,.506,-.470],[.049*LG,.056,.050*LG],.024);e('can',[.132,.500,-.430],[.024*LG,.030,.022*LG],.018);
  c('can',[.131,.460,-.462],[.127,.215,-.460],.0335*LG,.0300*LG,.94,.02);c('can',[.131,.450,-.434],[.127,.205,-.430],.0190*LG,.0185*LG,.85,.012);
  e('hoof',[.126,.172,-.458],[.040*LG,.040,.044*LG],.018);c('hoof',[.126,.150,-.470],[.126,.070,-.520],.0340*LG,.0440*LG,1.10,.03);
  e('hoof',[.126,.030,-.522],[.070,.036,.080],.03);for(const t of[-1,1])e('hoof',[.126+t*.034,.028,-.572],[.0335,.036,.066],.010);
  /* hindleg: all thigh to the stifle, and then hardly anything */
  e('thigh',[.108,1.160,.475],[.098,.235,.185],.14);e('rump',[.090,1.255,.590],[.090,.150,.130],.08);e('thigh',[.138,1.000,.415],[.066,.130,.110],.08);e('thigh',[.126,.980,.515],[.072,.170,.130],.09);c('thigh',[.112,1.110,.620],[.134,.860,.600],.074,.050,.88,.08);
  c('gas',[.146,.955,.420],[.137,.780,.545],.080*LG,.058*LG,.78,.06);c('gas',[.137,.780,.545],[.130,.640,.665],.058*LG,.042*LG,.82,.04);c('gas',[.134,.880,.630],[.129,.690,.724],.032*LG,.0190*LG,.80,.035);
  e('hcan',[.128,.612,.682],[.0430*LG,.066,.054*LG],.028);c('hcan',[.128,.690,.727],[.128,.590,.718],.0200*LG,.0230*LG,.85,.022);
  c('hcan',[.128,.560,.682],[.123,.215,.676],.0340*LG,.0300*LG,.92,.022);c('hcan',[.128,.560,.716],[.123,.210,.708],.0190*LG,.0185*LG,.85,.012);
  e('hhoof',[.122,.176,.674],[.0385*LG,.040,.043*LG],.018);c('hhoof',[.122,.152,.660],[.122,.070,.612],.0330*LG,.0420*LG,1.10,.03);
  e('hhoof',[.122,.030,.608],[.064,.035,.074],.03);for(const t of[-1,1])e('hhoof',[.122+t*.031,.028,.562],[.0305,.035,.060],.010);
  /* neck: low out of the chest, along, and up */
  c('neck1',[0,1.290,-.460],[0,1.215,-.760],.205,.140,.66,.13);c('neck1',[0,1.215,-.760],[0,1.205,-.930],.140,.122,.68,.07);c('neck2',[0,1.205,-.930],[0,1.285,-1.115],.122,.110,.70,.06);c('neck2',[0,1.285,-1.115],[0,1.450,-1.240],.110,.100,.72,.06);
  c('neck3',[0,1.450,-1.240],[0,1.640,-1.318],.100,.090,.74,.06);c('neck3',[0,1.640,-1.318],[0,1.840,-1.365],.090,.080,.78,.05);
  /* head: held level, so there's something to look along */
  e('head',[0,1.905,-1.420],[.072,.076,.112],.045);e('head',[.048,1.936,-1.500],[.032,.026,.050],.030);e('head',[.028,1.830,-1.440],[.044,.070,.090],.045);
  c('head',[0,1.898,-1.470],[0,1.842,-1.755],.066,.045,.80,.035);c('head',[.020,1.850,-1.500],[.016,1.815,-1.770],.046,.036,.95,.035);
  e('head',[0,1.826,-1.795],[.043,.046,.052],.030);e('head',[.0215,1.800,-1.838],[.0225,.040,.030],.010);
  c('jaw',[.022,1.805,-1.455],[.011,1.768,-1.745],.042,.026,.90,.032);e('jaw',[0,1.752,-1.785],[.029,.023,.038],.020);
  c('head',[.060,1.872,-1.500],[.044,1.848,-1.640],.0160,.0100,1,.025);
  n('head',[.0360,1.846,-1.828],[.0110,.0070,.0190],.010,.55);n('head',[.0760,1.908,-1.515],[.0140,.0150,.0230],.010);
  /* tail bone */
  c('tail1',[0,1.315,.725],[0,1.220,.805],.042,.026,1,.05);c('tail2',[0,1.220,.805],[0,1.060,.830],.026,.018,1,.02);c('tail3',[0,1.060,.830],[0,.920,.832],.018,.013,1,.02);}

/* how far a point is from the skin (negative inside), for one shape */
function hmD(s,x,y,z){
  if(s.t===0){const ax=s.a[0],ay=s.a[1],az=s.a[2],ux=(s.q[0]-ax),uy=s.q[1]-ay,uz=s.q[2]-az,px=x-ax,py=y-ay,pz=z-az;let t=(px*ux+py*uy+pz*uz)*s.il;t=t<0?0:t>1?1:t;
    const dx=(px-ux*t)*s.ix,dy=py-uy*t,dz=pz-uz*t,l=Math.sqrt(dx*dx+dy*dy+dz*dz);if(l<1e-6)return-s.ra*s.sx;const g=Math.sqrt(dx*dx*s.ix*s.ix+dy*dy+dz*dz)/l;return(l-(s.ra+(s.rb-s.ra)*t))/g;}
  let px=x-s.a[0],py=y-s.a[1],pz=z-s.a[2];if(s.rx){const b=py*s.co+pz*s.si;pz=-py*s.si+pz*s.co;py=b;}const a=px*s.i0,b=py*s.i1,c=pz*s.i2,l=Math.sqrt(a*a+b*b+c*c);if(l<1e-6)return-s.m;const g=Math.sqrt(a*a*s.i0*s.i0+b*b*s.i1*s.i1+c*c*s.i2*s.i2)/l;return(l-1)/g;}
const hmMin=(a,b,k)=>{const h=k-Math.abs(a-b);return h>0?Math.min(a,b)-h*h/(4*k):Math.min(a,b);};
/* the whole skin: x is folded over, so both sides come from the right-hand shapes */
function hmField(L,x,y,z){x=Math.abs(x);let d=9;for(let i=0;i<L.length;i++){const s=L[i];if(s.t===2)continue;d=hmMin(d,hmD(s,x,y,z),s.k);}
  for(let i=0;i<L.length;i++){const s=L[i];if(s.t===2)d=-hmMin(-d,hmD(s,x,y,z),s.k);}return d;}
function hmPrep(L,o){L.hz=o.camel?-1.30:-1.12;for(const s of L){/* the build: legs shortened from the elbow down, everything above comes down with them */
    const f=p=>[p[0]*1,hmY(p[1],o),p[2]*o.len];s.a=f(s.a);if(s.t===0){s.q=f(s.q);const ux=s.q[0]-s.a[0],uy=s.q[1]-s.a[1],uz=s.q[2]-s.a[2];s.il=1/(ux*ux+uy*uy+uz*uz);s.ix=1/s.sx;s.R=Math.max(s.ra,s.rb);s.lo=[0,1,2].map(i=>Math.min(s.a[i],s.q[i])-s.R);s.hi=[0,1,2].map(i=>Math.max(s.a[i],s.q[i])+s.R);}
    else{[s.i0,s.i1,s.i2]=s.r.map(v=>1/v);s.m=Math.min(...s.r);s.co=Math.cos(s.rx);s.si=Math.sin(s.rx);const R=s.rx?Math.max(s.r[1],s.r[2]):0;s.lo=[s.a[0]-s.r[0],s.a[1]-(R||s.r[1]),s.a[2]-(R||s.r[2])];s.hi=[s.a[0]+s.r[0],s.a[1]+(R||s.r[1]),s.a[2]+(R||s.r[2])];}}return L;}
const hmY=(y,o)=>{const E=.98;return y<E?y*o.leg:y-E+E*o.leg;};

/* ================= the skin =================
   A box of the shapes is sampled every h metres and a net is drawn where the surface crosses it, then each corner is pulled
   exactly onto the surface. keep(x,y,z): only this part, so heads and lower legs can be done finer than the barrel */
function*hmSkin(L,out,box,h,keep,bones){const[x1,y0,y1,z0,z1]=box,nx=Math.ceil(x1/h)+2,ny=Math.ceil((y1-y0)/h)+1,nz=Math.ceil((z1-z0)/h)+1,F=new Float32Array(nx*ny*nz).fill(9),B=6;
  const near=(cx,cy,cz,R)=>L.filter(s=>{let d=0;for(let i=0;i<3;i++){const v=[cx,cy,cz][i],a=s.lo[i]-v,b=v-s.hi[i],q=Math.max(a,b,0);d+=q*q;}return Math.sqrt(d)<R+.09;});
  const lists=new Map();let work=0;
  /* x is sampled at (i-.5)h, so the middle of the horse falls between two samples and the two halves match */
  for(let bk=0;bk<nz;bk+=B)for(let bj=0;bj<ny;bj+=B)for(let bi=0;bi<nx;bi+=B){const R=B*h*.87,cx=(bi+B/2-.5)*h,cy=y0+(bj+B/2)*h,cz=z0+(bk+B/2)*h,l=near(cx,cy,cz,R);if(!l.some(s=>s.t!==2))continue;const d=hmField(l,cx,cy,cz);if(d>R*1.7+.02||d<-R*1.9-.03)  {if(d<0)for(let k=bk;k<Math.min(nz,bk+B);k++)for(let j=bj;j<Math.min(ny,bj+B);j++)for(let i=bi;i<Math.min(nx,bi+B);i++)F[(k*ny+j)*nx+i]=-9;continue;}
    lists.set((bk/B|0)*4096+(bj/B|0)*64+(bi/B|0),l);for(let k=bk;k<Math.min(nz,bk+B);k++)for(let j=bj;j<Math.min(ny,bj+B);j++)for(let i=bi;i<Math.min(nx,bi+B);i++)F[(k*ny+j)*nx+i]=hmField(l,(i-.5)*h,y0+j*h,z0+k*h);if((work+=B*B*B*l.length)>9000){work=0;yield;}}
  const id=new Int32Array(nx*ny*nz).fill(-1),V=[],at=(i,j,k)=>(k*ny+j)*nx+i;
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,sx=0,sy=0,sz=0,neg=0;const c=[];for(let q=0;q<8;q++){const v=F[at(i+(q&1),j+(q>>1&1),k+(q>>2&1))];c.push(v);if(v<0)neg++;}if(!neg||neg===8)continue;
    for(const[a,b]of HM_E){if(c[a]<0===c[b]<0)continue;const t=clamp(c[a]/(c[a]-c[b]),.02,.98);sx+=(a&1)+((b&1)-(a&1))*t;sy+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;sz+=(a>>2&1)+((b>>2&1)-(a>>2&1))*t;n++;}
    id[at(i,j,k)]=V.length;V.push([(i+sx/n-.5)*h,y0+(j+sy/n)*h,z0+(k+sz/n)*h,i]);}
  /* onto the surface, with its slope, how tucked away it is, and which bones it follows */
  const P_=[];let cnt=0;for(const v of V){let[x,y,z,i]=v;if(i===0)x=0;const l=near(x,y,z,.10);let gx,gy,gz;for(let q=0;q<2;q++){const e=.0035,d=hmField(l,x,y,z);gx=i===0?0:hmField(l,x+e,y,z)-hmField(l,x-e,y,z);gy=hmField(l,x,y+e,z)-hmField(l,x,y-e,z);gz=hmField(l,x,y,z+e)-hmField(l,x,y,z-e);const g=Math.hypot(gx,gy,gz)||1;gx/=g;gy/=g;gz/=g;const m=clamp(d,-h,h);x-=gx*m;y-=gy*m;z-=gz*m;}
    if(y<0)y=0;const ao=(clamp(hmField(l,x+gx*.05,y+gy*.05,z+gz*.05)/.05,0,1)+clamp(hmField(near(x,y,z,.2),x+gx*.16,y+gy*.16,z+gz*.16)/.16,0,1))/2;
    const W=new Map(),s=(y>1.5&&z<L.hz?.022:lerp(.012,.052,smooth(.45,1.0,y)));let mn=9;const D=[];for(const q of l){if(q.t===2)continue;const d=hmD(q,x,y,z);D.push([q.b,d]);mn=Math.min(mn,d);}
    for(const[b,d]of D){const w=Math.exp(-(d-mn)/s);W.set(b,(W.get(b)||0)+w);}let T=[...W].sort((a,b)=>b[1]-a[1]).map(q=>[q[0],q[1],0]);
    /* near the middle, what follows the left leg and what follows the right one run into each other */
    const mid=.5*(1-smooth(0,.07,x));if(mid>.001){const sd=T.filter(q=>bones[q[0]]===undefined).slice(0,1),cn=T.filter(q=>bones[q[0]]!==undefined).slice(0,sd.length?2:4);T=cn.concat(sd.length?[[sd[0][0],sd[0][1]*(1-mid),0],[sd[0][0],sd[0][1]*mid,1]]:[]);}else T=T.slice(0,4);
    const sum=T.reduce((a,q)=>a+q[1],0);P_.push([x,y,z,gx,gy,gz,ao,T.map(q=>[q[0],q[1]/sum,q[2]])]);if(!(++cnt%60))yield;}
  /* corners shared by both halves, then the net itself, right side and left */
  for(const sd of[1,-1]){const base=out.p.length/3,sf=sd>0?'R':'L',map=new Int32Array(P_.length).fill(-1),put=q=>{if(map[q]>=0)return map[q];const v=P_[q];map[q]=out.p.length/3;out.p.push(v[0]*sd,v[1],v[2]);out.n.push(v[3]*sd,v[4],v[5]);out.k.push(0,v[6]);
      const I=[0,0,0,0],W=[0,0,0,0];v[7].forEach(([b,w,o],i)=>{I[i]=bones[b]??bones[b+(o?sf==='R'?'L':'R':sf)];W[i]=w;});out.si.push(...I);out.sw.push(...W);return map[q];};
    const face=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;const m=[0,1,2].map(i=>(P_[a][i]+P_[c][i])/2);if(keep&&!keep(m[0],m[1],m[2]))return;const q=[a,b,c,d].map(put);if(flip===sd<0)out.i.push(q[0],q[1],q[2],q[0],q[2],q[3]);else out.i.push(q[0],q[2],q[1],q[0],q[3],q[2]);};
    for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=F[at(i,j,k)]<0;
      if(a!==F[at(i+1,j,k)]<0&&i>0)face(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],!a);
      if(i>0){if(a!==F[at(i,j+1,k)]<0)face(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],!a);if(a!==F[at(i,j,k+1)]<0)face(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],!a);}}}
  yield;}
const HM_E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];

/* ================= the bits that go on it ================= */
/* pull a point onto the skin (or off units above it) */
function hmOn(L,p,off){let[x,y,z]=p;for(let q=0;q<16;q++){const e=.004,d=hmField(L,x,y,z)-off;let gx=hmField(L,x+e,y,z)-hmField(L,x-e,y,z),gy=hmField(L,x,y+e,z)-hmField(L,x,y-e,z),gz=hmField(L,x,y,z+e)-hmField(L,x,y,z-e);const g=Math.hypot(gx,gy,gz)||1;gx/=g;gy/=g;gz/=g;x-=gx*d;y-=gy*d;z-=gz*d;if(Math.abs(d)<.0008)return[x,y,z,gx,gy,gz];if(q===15)return[x,y,z,gx,gy,gz];}}
/* from the middle outwards until the skin's gone past: for straps and cloths */
function hmRay(L,c,d,off,R,N){let t=R||.6;for(let q=0;q<(N||14);q++){const f=hmField(L,c[0]+d[0]*t,c[1]+d[1]*t,c[2]+d[2]*t)-off;t-=f*.9;if(Math.abs(f)<.001)break;}return[c[0]+d[0]*t,c[1]+d[1]*t,c[2]+d[2]*t];}
class HGeo{constructor(){this.p=[];this.n=[];this.k=[];this.si=[];this.sw=[];this.i=[];this.c=null;}
  v(p,n,k,w,c){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.k.push(...k);const I=[0,0,0,0],W=[0,0,0,0];w.slice(0,4).forEach(([b,q],i)=>{I[i]=b;W[i]=q;});this.si.push(...I);this.sw.push(...W);if(c){this.c=this.c||[];this.c.push(c.r,c.g,c.b);}return this.p.length/3-1;}
  /* a sheet from a grid of points, with its normals worked out from its own shape */
  sheet(R,k,w,c,flip){const m=R.length,n=R[0].length,b=this.p.length/3,sub=(a,c)=>[a[0]-c[0],a[1]-c[1],a[2]-c[2]];for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=sub(R[j][Math.min(n-1,i+1)],R[j][Math.max(0,i-1)]),e=sub(R[Math.min(m-1,j+1)][i],R[Math.max(0,j-1)][i]);let N=[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]];const l=(Math.hypot(...N)||1)*(flip?-1:1);N=N.map(v=>v/l);
      this.v(R[j][i],N,typeof k==='function'?k(i/(n-1),j/(m-1)):k,typeof w==='function'?w(R[j][i],i/(n-1),j/(m-1)):w,typeof c==='function'?c(i/(n-1),j/(m-1)):c);if(i&&j){const o=b+j*n+i;flip?this.i.push(o-n-1,o-1,o-n,o-n,o-1,o):this.i.push(o-n-1,o-n,o-1,o-n,o,o-1);}}}
  build(ks){const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));A('position',this.p,3);A('normal',this.n,3);A(ks===2?'aK':'aH',this.k,ks);if(this.c)A('color',this.c,3);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.si,4));A('skinWeight',this.sw,4);g.setIndex(this.p.length>196600?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));return g;}}

/* ears, eyes and eyelids go in with the skin. aK.x says what a bit is: 0 coat, 1 eye, 2 inside an ear, 3 eyelid */
function hmFace(G,o,J,S){const h=o.head,CM=o.camel,H=[[HBI.head,1]],hy=p=>[p[0]*h,J.head[1]+(p[1]-1.925)*h,J.head[2]+(p[2]+1.185)*h*o.len];
  for(const s of[1,-1]){const ear=[[HBI[s>0?'earR':'earL'],1]],b=CM?[J.ear[0]*s,J.ear[1]+.004,J.ear[2]]:hy([.046*s,1.972,-1.192]);
    for(const inn of[0,1]){const R=[];for(let j=0;j<=9;j++){const t=j/9,r=(.0185+.0195*Math.sin(Math.min(1,t*1.25)*Math.PI*.62))*Math.pow(Math.max(0,1-Math.pow(t,CM?4.5:3.2)),CM?.55:.75)*h*(inn?.86:1)*(CM?.86:1),row=[];for(let i=0;i<=12;i++){const a=(i/12*2-1)*lerp(2.9,1.75,smooth(0,.45,t)),lean=t*t*.012;
          /* open to the front and a little outwards */
          const px=Math.sin(a)*r,pz=Math.cos(a)*r*.80,q=.45*s,x=px*Math.cos(q)+pz*Math.sin(q),z=-px*Math.sin(q)+pz*Math.cos(q);row.push([b[0]+s*(.012*t-(CM?0:.030)*t*t*t)+x,b[1]+t*.142*h*o.ear,b[2]-.012*t-lean+z]);}R.push(row);}
      G.sheet(R,inn?[2,.75]:[0,1],ear,null,!!inn);}
    /* the eye, and a lid that comes down over it */
    const E=CM?[s*(hmRay(S,[0,J.lids[1]-.026,J.lids[2]],[1,0,0],0,.2,30)[0]-.0085),J.lids[1]-.026,J.lids[2]]:hy([.0745*s,1.822,-1.323]),ball=(r,kind,w,part,dx)=>{const R=[];for(let j=0;j<=8;j++){const v=part?lerp(-.62,1.45,j/8):lerp(-1.45,1.45,j/8),row=[];for(let i=0;i<=12;i++){const u=(i/12*2-1)*1.5;row.push([E[0]+s*(Math.cos(v)*Math.cos(u)*r+(dx||0)),E[1]+Math.sin(v)*r,E[2]+Math.sin(u)*Math.cos(v)*r*1.12]);}R.push(row);}G.sheet(R,[kind,1],w,null,s>0);};
    ball(.0215*h,1,H);ball(.0238*h,3,[[HBI.lids,1]],true);}}

/* ---- hair: narrow ribbons with ragged ends. aH: across, along, a number of its own, how far it swings ---- */
function hmHair(L,o,J){const G=new HGeo(),r=mulberry(o.seed||11),B=(b,q)=>[[HBI[b],q]];
  const lock=(P_,w,W,sw,seed,out,tan)=>{const n=P_.length,b=G.p.length/3;for(let j=0;j<n;j++){const t=j/(n-1),a=P_[Math.max(0,j-1)],c=P_[Math.min(n-1,j+1)];let d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];const l=Math.hypot(...d)||1;d=d.map(v=>v/l);const N=out(P_[j],t);let s=[d[1]*N[2]-d[2]*N[1],d[2]*N[0]-d[0]*N[2],d[0]*N[1]-d[1]*N[0]];const sl=Math.hypot(...s)||1;const hw=w*(.30+.95*Math.sin(Math.min(1,t*1.5+.02)*Math.PI*.6))*(1-.72*Math.pow(t,2.2));s=s.map(v=>v/sl);if(tan&&j<3){const q=[1,1,.5][j],sg=s[0]*tan[0]+s[1]*tan[1]+s[2]*tan[2]<0?-1:1;s=s.map((v,i)=>lerp(v,tan[i]*sg,q));}s=s.map(v=>v*hw);
      for(const e of[-1,0,1]){const k=e?0:.35*hw,q=[P_[j][0]+s[0]*e+N[0]*k,P_[j][1]+s[1]*e+N[1]*k,P_[j][2]+s[2]*e+N[2]*k],nn=[N[0]+s[0]/hw*e*.55,N[1]+s[1]/hw*e*.55,N[2]+s[2]/hw*e*.55],nl=Math.hypot(...nn);G.v(q,nn.map(v=>v/nl),[e,t,seed,sw*t*t],W(P_[j],t));}
      if(j)for(const e of[0,1]){const k=b+j*3+e;G.i.push(k-3,k-2,k,k-2,k+1,k);}}};
  /* the same bones as the skin it grows from */
  const skinW=p=>{let mn=9;const D=[];for(const q of L){if(q.t===2||HBI[q.b]===undefined)continue;const d=hmD(q,Math.abs(p[0]),p[1],p[2]);D.push([HBI[q.b],d]);mn=Math.min(mn,d);}const M=new Map(),s=p[1]>1.5*0+hmY(1.5,o)&&p[2]<L.hz?.022:.052;for(const[b,d]of D){const w=Math.exp(-(d-mn)/s);if(w>.01)M.set(b,(M.get(b)||0)+w);}const T=[...M].sort((a,b)=>b[1]-a[1]).slice(0,4),t=T.reduce((a,q)=>a+q[1],0);return T.map(q=>[q[0],q[1]/t]);};
  const top=z=>{let y=hmY(2.05,o);for(let k=0;k<30;k++){const d=hmField(L,0,y,z);if(d<.001)break;y-=Math.max(.0015,d*.8);}return y;};
  if(o.camel){/* a beard down the front of the neck, a little wool on the shoulders of the hump, and a tail that's mostly string */
    const C=[[1.78,-1.47],[1.62,-1.45],[1.44,-1.39],[1.27,-1.28],[1.14,-1.12],[1.06,-.95],[1.04,-.80]];for(let k=0;k<o.mane.n;k++){const f=Math.pow((k+r())/o.mane.n,.9)*(C.length-1.001),i=Math.floor(f),u=f-i,x=(r()*2-1)*.050,q=hmOn(L,[x,hmY(lerp(C[i][0],C[i+1][0],u),o),lerp(C[i][1],C[i+1][1],u)],-.004),w=skinW(q),ln=o.mane.len*(.55+.6*r())*(.55+.45*Math.sin(Math.min(1,k/o.mane.n*1.3)*3.1)),P_=[];
      let p=q.slice(0,3);for(let j=0;j<6;j++){P_.push(p);const d=[p[0]*1.02,p[1]-ln/5,p[2]-ln/5*(j?.02:.35)*Math.max(0,-q[5])],on=hmOn(L,d,.006);p=hmField(L,...d)<.006?on.slice(0,3):d;}lock(P_,.013+.007*r(),()=>w,.03,r(),()=>[q[3]+x*6,.1,q[5]-.35]);}
    {const y0=J.tail3[1]+.02,y1=J.tail4[1]-.30,tz=J.tail4[2],tw=p=>{const a=smooth(J.tail4[1]+.07,J.tail4[1]-.05,p[1]);return[[HBI.tail3,1-a],[HBI.tail4,a]];};for(let k=0;k<o.tail.n;k++){const a=r()*6.283,t0=Math.pow(r(),1.3)*.55,t1=Math.min(1,t0+.45+.3*r()),P_=[];for(let j=0;j<8;j++){const t=lerp(t0,t1,j/7),w=.010+.030*Math.sin(Math.min(1,t*1.08)*Math.PI)*o.tail.fat;P_.push([Math.cos(a)*w,lerp(y0,y1,t),tz+Math.sin(a)*w]);}lock(P_,.013,tw,.07,r(),()=>[Math.cos(a),.15,Math.sin(a)]);}}
    return G.build(4);}
  const z0=J.head[2]+.035,z1=J.neck1[2]+.13,N=o.mane.n;
  for(let lay=0;lay<3;lay++)for(let k=0;k<N;k++){const u=(k+r()*.9)/N,z=lerp(z0,z1,u),y=top(z),ln=(lay===2?.45:1)*o.mane.len*(.62+.38*Math.sin(Math.min(1,u*1.5+.12)*Math.PI*.62))*(.82+.3*r()),n=8,P_=[],sd=o.mane.side,dz=(r()-.40)*.16;let p=hmOn(L,[-sd*(.014+.012*r()),y-.012,z],.001).slice(0,3);P_.push(p);
    const ct=[0,top(z-.03)-top(z+.03),-.06],cl=Math.hypot(ct[1],ct[2]);ct[1]/=cl;ct[2]/=cl;const st=ln/(n-1);p=[sd*(.006+.004*lay),y+.012+.007*lay+.004*r(),z+.004];P_.push(p);for(let j=2;j<n;j++){const q=[p[0]+sd*st*(j===2?.85:.25),p[1]-st*(j===2?.25:1),p[2]+dz*st*1.5+(r()-.5)*.006],on=hmOn(L,q,.009+.006*lay+.004*r());p=hmField(L,...q)<.012?on.slice(0,3):q;P_.push(p);}
    const rw=skinW([0,y-.01,z]);lock(P_,.017+.009*r(),()=>rw,.05+.05*r(),r(),(q,t)=>[sd*(.35+.65*t),.75*(1-t)+.12,(r()-.5)*.3],ct);}
  /* forelock, down between the eyes */
  {const h=o.head,yy=v=>J.head[1]+(v-1.925)*h,zz=v=>J.head[2]+(v+1.185)*h*o.len;for(let k=0;k<o.mane.fore;k++){const x=((k+.5)/o.mane.fore*2-1)*.026,P_=[[x*.5,yy(1.985),zz(-1.200)],[x,yy(1.992),zz(-1.245)]];let p=P_[1];const n=7,ln=o.mane.flen*(.7+.45*r());for(let j=2;j<n;j++){const q=hmOn(L,[p[0]*1.10+x*.16,p[1]-ln/n*.86,p[2]-ln/n*.52],.008+.006*r());p=q.slice(0,3);P_.push(p);}lock(P_,.013,()=>B('head',1),.03,r(),(q,t)=>[x*9,.5,-.85]);}}
  /* tail: gathered along the dock and falling from it */
  {const C=[[1.462,.770],[1.395,.885],[1.250,.950],[1.050,.972],[.82,.965],[.60,.95],[.40,.935]].map(([y,z])=>[hmY(y,o),z*o.len]),ty=[J.tail1[1],J.tail2[1],J.tail3[1],J.tail4[1]],tw=p=>{const y=p[1],a=smooth(ty[1]+.05,ty[1]-.05,y),b=smooth(ty[2]+.06,ty[2]-.06,y),c=smooth(ty[3]+.07,ty[3]-.07,y);return[[HBI.tail1,1-a],[HBI.tail2,a-b],[HBI.tail3,b-c],[HBI.tail4,c]].map(q=>[q[0],Math.max(0,q[1])]);};
   const at=f=>{f=clamp(f,0,1)*(C.length-1);const i=Math.min(C.length-2,Math.floor(f)),u=f-i;return[lerp(C[i][0],C[i+1][0],u),lerp(C[i][1],C[i+1][1],u)];};
   for(let k=0;k<o.tail.n;k++){const a=r()*6.283,q=Math.sqrt(.25+.75*r()),f0=.07+.27*Math.pow(r(),1.6),f1=Math.min(1,o.tail.len*(.74+.30*r())),n=10,P_=[],R=o.tail.fat;for(let j=0;j<n;j++){const t=j/(n-1),[y,z]=at(lerp(f0,f1,t)),w=R*(.018+.052*Math.sin(Math.min(1,(t+.08)*1.15)*Math.PI*.80))*q;P_.push([Math.cos(a)*w,y+Math.sin(a)*w*.12*(1-t),z+Math.sin(a)*w*.80]);}
     lock(P_,.017+.011*r(),tw,.10+.10*r(),r(),()=>[Math.cos(a),.15,Math.sin(a)]);}}
  /* feather round the feet */
  if(o.feather)for(const f of['can','hcan'])for(const s of[1,-1])for(let k=0;k<o.feather;k++){const j=J[f==='can'?'hoof':'hhoof'],a=r()*6.283,back=Math.max(0,Math.sin(a)),y0=lerp(.13,.30*(.55+.45*back),r()),R=.030*o.bone,P_=[],n=5,ln=y0*(.72+.2*r())-.01;let p=[j[0]+Math.cos(a)*R,y0,j[2]+(f==='can'?.006:.004)+Math.sin(a)*R*1.2];for(let i=0;i<n;i++){const t=i/(n-1);P_.push([p[0]+Math.cos(a)*.026*Math.sin(t*2.2)*o.bone,p[1]-ln*t,p[2]+Math.sin(a)*.034*Math.sin(t*2.2)*o.bone-(1-back)*0-t*(f==='can'?.040:.030)]);}
      P_.forEach(q=>q[0]*=s);const c=HBI[f+(s>0?'R':'L')],hh=HBI[(f==='can'?'hoof':'hhoof')+(s>0?'R':'L')];lock(P_,.016,q=>{const w=smooth(j[1]+.05,j[1]-.04,q[1]);return[[c,1-w],[hh,w]];},.015,r()+2,()=>[Math.cos(a)*s,.25,Math.sin(a)]);}
  return G.build(4);}

/* ---- saddle and bridle, cut to fit by feeling for the skin underneath. aK.x: 0 leather, 1 the cloth, 2 metal ---- */
function hmTack(L,o,J){const G=new HGeo(),LE=new THREE.Color(.19,.095,.045),LD=new THREE.Color(.105,.055,.032),CL=new THREE.Color(1,1,1),ME=new THREE.Color(.62,.64,.68),
    bw=p=>{const c=smooth(-.02,-.26,p[2]);return[[HBI.chest,c],[HBI.body,1-c]];},H=[[HBI.head,1]],h=o.head,hp=p=>o.camel?[p[0],J.head[1]+p[1]-HJC.head[1],J.head[2]+p[2]-HJC.head[2]]:[p[0]*h,J.head[1]+(p[1]-1.925)*h,J.head[2]+(p[2]+1.185)*h*o.len];
  const cy=hmY(1.15,o),out=(z,a,off)=>hmRay(L,[0,cy,z],[Math.sin(a),Math.cos(a),0],off,o.camel?.95:.62,o.camel?40:14);
  const tube=(P_,r,k,c,w,n)=>{n=n||6;const R=P_.map((p,j)=>{const a=P_[Math.max(0,j-1)],b=P_[Math.min(P_.length-1,j+1)];let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const l=Math.hypot(...d)||1;d=d.map(v=>v/l);const h=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let u=[h[1]*d[2]-h[2]*d[1],h[2]*d[0]-h[0]*d[2],h[0]*d[1]-h[1]*d[0]];const ul=Math.hypot(...u);u=u.map(v=>v/ul);const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];return Array.from({length:n+1},(_,i)=>{const t=i/n*6.2832;return[0,1,2].map(q=>p[q]+(u[q]*Math.cos(t)+v[q]*Math.sin(t))*r);});});G.sheet(R,[k,1],w,c);};
  const strap=(pts,w,ax,c)=>{for(const s of[1,-1]){const P_=pts.map(hp),n=(P_.length-1)*4,cen=[];for(let i=0;i<=n;i++){const f=i/4,k=Math.min(P_.length-2,Math.floor(f)),u=f-k,p=[0,1,2].map(q=>lerp(P_[k][q],P_[k+1][q],u));cen.push(p);}
      const R=cen.map((p,i)=>{const a=cen[Math.max(0,i-1)],b=cen[Math.min(n,i+1)],q=hmOn(L,p,.005);let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const N=[q[3],q[4],q[5]];let v=[d[1]*N[2]-d[2]*N[1],d[2]*N[0]-d[0]*N[2],d[0]*N[1]-d[1]*N[0]];const l=Math.hypot(...v)||1;v=v.map(k=>k/l*w/2);return[-1,-.7,.7,1].map(e=>{const o=Math.abs(e)<.9?.0015:-.004;return[(q[0]+v[0]*e+N[0]*o)*s,q[1]+v[1]*e+N[1]*o,q[2]+v[2]*e+N[2]*o];});});G.sheet(R,[0,1],H,c||LD,s<0);}};
  if(o.camel){camelTack(G,L,o,J,{tube,strap,bw,hp,out,H,LE,LD,CL,ME});return G.build(2);}
  /* the cloth */
  {const R=[];for(let j=0;j<=16;j++){const row=[];for(let i=0;i<=30;i++){const u=i/30*2-1,a=u*1.62,z=lerp(-.435+.05*Math.pow(Math.abs(u),2)*.6,.205-.05*Math.abs(u),j/16)-.03*Math.abs(u);row.push(out(z,a,.009+.004*(1-Math.abs(u))));}R.push(row);}
   G.sheet(R,(i,j)=>[1,Math.min(i,1-i)*30<1.2||Math.min(j,1-j)*16<1?0:1],bw,CL,true);}
  /* flaps and panels */
  for(const s of[1,-1]){const R=[],zf=a=>-.335-.085*smooth(.35,1.05,a)+.075*smooth(1.15,1.6,a),zb=a=>.10-.13*smooth(.25,.75,a)-.02*smooth(.8,1.55,a);for(let j=0;j<=14;j++){const a=lerp(.16,1.52,j/14),row=[];for(let i=0;i<=10;i++){const t=i/10,z=lerp(zf(a),zb(a),t),e=Math.min(t,1-t)*10<.9||j===14?.010:.024;row.push(out(z,a*s,e));}R.push(row);}
    G.sheet(R,[0,1],bw,(i,j)=>j>.93||i<.06||i>.94?LD:LE,s<0);}
  /* the seat */
  const top=z=>out(z,0,0)[1],seatH=t=>.052+.036*Math.pow(1-t,3)+.092*Math.pow(Math.max(0,(t-.42)/.58),2.1)-(t>.95?.018:0);
  {const R=[];for(let j=0;j<=16;j++){const t=j/16,z=lerp(-.335,.150,t),w=(.060+.100*smooth(.05,.62,t)-.010*smooth(.75,1,t))*(t>.9?1-.25*(t-.9)*10*(t-.9)*10:1)*(t<.08?.75+.25*t/.08:1),y=top(z)+seatH(t),row=[];for(let i=0;i<=12;i++){const u=i/12*2-1,x=u*w,dr=.030*u*u+.055*Math.pow(Math.abs(u),5)*(1-.55*smooth(.6,1,t));row.push([x*(1+.12*u*u),y-dr,z]);}R.push(row);}
   G.sheet(R,[0,1],bw,(i,j)=>Math.min(i,1-i)<.05?LD:LE,true);
   for(const e of[0,12]){const K=R.map(row=>{const p=row[e],s=e?1:-1;return[p,[p[0]*1.02,p[1]-.030,p[2]],out(p[2],s*Math.atan2(Math.abs(p[0])*1.02,p[1]-.05-cy),.012)];});G.sheet(K,[0,1],bw,LD,!e);}
   const back=R[16],K=[back,back.map(p=>[p[0]*.94,top(p[2])+.015,p[2]+.012])];G.sheet(K,[0,1],bw,LD,true);const fr=R[0];G.sheet([fr,fr.map(p=>[p[0]*1.1,top(p[2])+.012,p[2]-.008])],[0,1],bw,LD);}
  /* girth, leathers and irons */
  {const R=[];for(let j=0;j<=3;j++){const row=[];for(let i=0;i<=26;i++){const a=lerp(1.36,6.283-1.36,i/26);row.push(out(-.285+(j/3-.5)*.088,a,j%3?.014:.007));}R.push(row);}G.sheet(R,[0,1],bw,LD,true);}
  const ST=o.stirrup=hmY(.985,o)-.155;for(const s of[1,-1]){const x=s*(o.wide*.298+.052),z=-.150,p0=out(z,s*.92,.030),R=[];for(let j=0;j<=8;j++){const t=j/8,y=lerp(p0[1],ST+.150,t),q=hmRay(L,[0,y,z],[s,0,0],.034,.6),xx=s>0?Math.max(q[0],lerp(p0[0],x,smooth(0,.7,t))):Math.min(q[0],lerp(p0[0],x,smooth(0,.7,t)));R.push([[xx,y,z-.014],[xx,y,z+.014]]);}
    /* two sides, so it can be seen from under the belly as well */
    G.sheet(R,[0,1],bw,LD,s>0);G.sheet(R.map(q=>q.map(p=>[p[0]-s*.004,p[1],p[2]])),[0,1],bw,LD,s<0);const X=R[8][0][0];
    tube([[X-.055,ST,z],[X-.058,ST+.05,z],[X-.045,ST+.105,z],[X-.018,ST+.145,z],[X+.018,ST+.145,z],[X+.045,ST+.105,z],[X+.058,ST+.05,z],[X+.055,ST,z]],.0065,2,ME,bw);for(const d of[-.018,.018])tube([[X-.055,ST,z+d],[X+.055,ST,z+d]],.007,2,ME,bw);o.iron=Math.abs(X);}
  /* bridle: straps that follow the head through a few points */
  strap([[0,1.995,-1.160],[.050,1.965,-1.165],[.082,1.880,-1.215],[.080,1.770,-1.330],[.062,1.655,-1.425],[.056,1.565,-1.500]],.017);   /* over the poll and down the cheeks */
  strap([[0,1.905,-1.335],[.050,1.905,-1.310],[.082,1.900,-1.225]],.019,0,LE);                                                         /* browband */
  strap([[0,1.745,-1.510],[.050,1.722,-1.480],[.078,1.665,-1.375],[.050,1.605,-1.290],[0,1.590,-1.275]],.024,0,LE);                      /* noseband */
  strap([[.082,1.885,-1.205],[.070,1.760,-1.120],[0,1.690,-1.085]],.012);                                                               /* throatlash */
  const bit=o.bit=hp([.060,1.532,-1.512]);for(const s of[1,-1]){const P_=[];for(let i=0;i<=14;i++){const a=i/14*6.2832;P_.push([s*(bit[0]+.006),bit[1]+Math.cos(a)*.030,bit[2]+Math.sin(a)*.030]);}tube(P_,.0042,2,ME,H,5);}
  /* a red strap round the neck with brass bells on it */
  if(o.bells){const a=[0,hmY(1.40,o),-.665*o.len],d=[0,.62,-.78],W=[[HBI.neck1,1]],RD=new THREE.Color(.50,.07,.08),BR=new THREE.Color(.78,.56,.20),N=26,ring=q=>Array.from({length:N+1},(_,i)=>{const t=i/N*6.2832,c=Math.cos(t),n=Math.sin(t);return hmRay(L,[0,a[1]+d[1]*q,a[2]+d[2]*q],[n,-c*.78,-c*.62],.010,.42);});
    G.sheet([ring(-.026),ring(-.022),ring(.022),ring(.026)],[0,1],W,RD,true);for(let i=0;i<7;i++){const t=(i-3)*.40,p=hmRay(L,a,[Math.sin(t),-Math.cos(t)*.78,-Math.cos(t)*.62],.022,.42),y=p[1]-.010;tube([[p[0],y+.012,p[2]],[p[0],y+.006,p[2]]],.009,2,BR,W);tube([[p[0],y+.006,p[2]],[p[0],y-.004,p[2]],[p[0],y-.014,p[2]]],.0165,2,BR,W);tube([[p[0],y-.014,p[2]],[p[0],y-.021,p[2]]],.010,2,BR,W);}}
  return G.build(2);}

/* what a camel wears: a great striped cloth over the hump, a wooden saddle with a post before and behind, tassels, and a rope halter.
   aK.x 3 is the striped cloth, aK.y how far along it */
function camelTack(G,L,o,J,T){const{tube,strap,bw,hp,out,H,LE,LD,ME}=T,col=(r,g,b)=>new THREE.Color(r,g,b),RED=col(.52,.055,.05),OCH=col(.78,.44,.09),TEA=col(.05,.27,.28),CRM=col(.80,.70,.52),WD=col(.30,.155,.062),WL=col(.42,.24,.10),W=col(1,1,1),FR=[RED,OCH,TEA,CRM];
  const za=-.455,zb=.415,am=1.72,hem=(z,s)=>out(z,s*am,.020);
  /* the big cloth, and a plain one on top of it */
  {const R=[];for(let j=0;j<=26;j++){const row=[];for(let i=0;i<=48;i++){const u=i/48*2-1;row.push(out(lerp(za,zb,j/26),u*am,.012+.008*Math.pow(Math.abs(u),4)));}R.push(row);}G.sheet(R,(i,j)=>[3,j],bw,W,true);}
  {const R=[];for(let j=0;j<=16;j++){const row=[];for(let i=0;i<=34;i++){const u=i/34*2-1;row.push(out(lerp(-.345,.255,j/16),u*.98,Math.abs(u)>.97||j%16===0?.013:.026));}R.push(row);}G.sheet(R,(i,j)=>[1,Math.min(i,1-i)*34<1.3||Math.min(j,1-j)*16<1.1?0:1],bw,W,true);}
  /* tassels: a cord, a knot and a skirt of wool */
  const tas=(p,ln,c,r)=>{tube([p,[p[0],p[1]-ln*.42,p[2]]],.0035,0,CRM,bw,4);const y=p[1]-ln*.42;tube([[p[0],y+.004,p[2]],[p[0],y-.012,p[2]],[p[0],y-.022,p[2]],[p[0],y-.028,p[2]]].map((q,i)=>q),r*.62,0,c,bw,6);skirt([p[0],y-.018,p[2]],ln*.58,r,c);};
  const skirt=(p,ln,r,c)=>{const R=[];for(const[t,w]of[[0,.35],[.18,.72],[.6,.95],[1,1.1],[1,0]]){const row=[];for(let i=0;i<=8;i++){const a=i/8*6.2832;row.push([p[0]+Math.sin(a)*r*w,p[1]-ln*t,p[2]+Math.cos(a)*r*w]);}R.push(row);}G.sheet(R,[0,1],bw,c,true);};
  for(const s of[1,-1]){for(let k=0;k<13;k++){const z=lerp(za+.02,zb-.02,k/12),p=hem(z,s);p[1]+=.008;tas(p,.115+(k&1?.035:0),FR[k%4],.0135);}
    /* two long ones from the front post and two from the back, that swing about where your legs aren't */
    for(const[z,a,ln,c]of[[-.385,.86,.40,RED],[-.425,1.06,.30,OCH],[.300,.86,.40,TEA],[.345,1.06,.30,RED]]){const p=out(z,s*a,.034),q=out(z,s*(a+.42),.040);tube([out(z,s*(a-.55),.030),out(z,s*(a-.28),.032),p,q],.0055,0,c,bw,5);tas(q,ln*.62,c,.0225);}}
  /* the saddle: two bows, two boards, a seat slung between them, and a post at each end */
  const top=z=>out(z,0,0)[1],Y=top(-.07)+.008,zf=-.335,zr=.190;
  {const R=[];for(let j=0;j<=14;j++){const t=j/14,z=lerp(zf+.01,zr-.01,t),y=Y+.026+.050*Math.pow(1-t,3)+.060*Math.pow(t,3),w=.092+.045*Math.sin(Math.PI*clamp(t*.9+.05,0,1)),row=[];for(let i=0;i<=12;i++){const u=i/12*2-1;row.push([u*w,y-.030*u*u-.055*Math.pow(Math.abs(u),5),z]);}R.push(row);}
    G.sheet(R,[0,1],bw,(i,j)=>Math.min(i,1-i)<.05||Math.min(j,1-j)<.04?LD:RED,true);G.sheet(R.map(r=>r.map(p=>[p[0]*.97,p[1]-.022,p[2]])),[0,1],bw,LD);
    for(const e of[0,12])G.sheet(R.map(row=>{const p=row[e],s=e?1:-1,q=out(p[2],s*.40,.030);return[p,[lerp(p[0],q[0],.5)+s*.006,lerp(p[1],q[1],.5),p[2]],q];}),[1,1],bw,W,!e);}
  for(const[z,h,lean]of[[zf,.195,-.035],[zr,.150,.045]]){for(const s of[1,-1])tube([out(z,s*.98,.036),out(z,s*.72,.036),out(z,s*.48,.040),[s*.055,Y+.060,z],[0,Y+.088,z]],.0165,0,WD,bw,7);
    tube([[0,Y+.03,z],[0,Y+h*.55,z+lean*.4],[0,Y+h,z+lean]],.0175,0,WD,bw,8);const p=[0,Y+h,z+lean];tube([[p[0],p[1]-.005,p[2]],[p[0],p[1]+.006,p[2]]],.0245,2,col(.62,.42,.14),bw,8);{const R=[];for(let j=0;j<=6;j++){const v=j/6*3.1416,row=[];for(let i=0;i<=10;i++){const a=i/10*6.2832;row.push([p[0]+Math.sin(a)*Math.sin(v)*.029,p[1]+.026+Math.cos(v)*.030,p[2]+Math.cos(a)*Math.sin(v)*.029]);}R.push(row);}G.sheet(R,[0,1],bw,WL,true);}}
  for(const s of[1,-1])tube([-.40,-.2,0,.25].map(z=>out(z,s*.98,.038)),.0165,0,WD,bw,7);
  /* girth, and rope loops for your feet */
  {const R=[];for(let j=0;j<=3;j++){const row=[];for(let i=0;i<=30;i++){const a=lerp(1.55,6.283-1.55,i/30);row.push(out(-.215+(j/3-.5)*.075,a,j%3?.016:.010));}R.push(row);}G.sheet(R,[0,1],bw,WL,true);}
  const ST=o.stirrup=Y+.050-.800;for(const s of[1,-1]){const z=-.150*o.len,q=out(z,s*1.45,.050),X=Math.abs(q[0])+.030,p0=out(z,s*.98,.046);tube([p0,[s*X*.97,lerp(p0[1],ST+.13,.5),z],[s*X,ST+.13,z]],.0085,0,CRM,bw,5);const R=[];for(let i=0;i<=14;i++){const a=i/14*6.2832;R.push([s*X+Math.sin(a)*.055,ST+.060+Math.cos(a)*.070,z]);}tube(R,.0085,0,CRM,bw,5);tube([[s*X-.040,ST+.004,z],[s*X+.040,ST+.004,z]],.014,0,LE,bw,6);o.iron=X;}
  /* the halter: red wool rope, a pompom each side and one on the brow */
  strap([[0,1.893,-1.655],[.040,1.858,-1.655],[.046,1.800,-1.640],[0,1.745,-1.625]],.018,0,RED);strap([[.046,1.825,-1.645],[.058,1.850,-1.560],[.066,1.866,-1.450],[.066,1.925,-1.385],[0,1.985,-1.375]],.015,0,RED);strap([[.066,1.866,-1.450],[.050,1.790,-1.400],[0,1.760,-1.380]],.013,0,RED);strap([[0,1.962,-1.470],[.050,1.945,-1.440],[.070,1.900,-1.410]],.015,0,OCH);
  const pom=(p,r,c)=>{const R=[];for(let j=0;j<=5;j++){const v=j/5*3.1416,row=[];for(let i=0;i<=8;i++){const a=i/8*6.2832;row.push([p[0]+Math.sin(a)*Math.sin(v)*r,p[1]+Math.cos(v)*r,p[2]+Math.cos(a)*Math.sin(v)*r]);}R.push(row);}G.sheet(R,[0,1],H,c,true);};
  for(const s of[1,-1]){const q=hmOn(L,hp([.066,1.900,-1.405]),.014);pom([q[0]*s,q[1],q[2]],.020,TEA);pom([q[0]*s,q[1]-.030,q[2]],.017,OCH);pom([q[0]*s,q[1]-.056,q[2]],.014,RED);}{const q=hmOn(L,hp([0,1.966,-1.470]),.010);pom(q,.018,RED);}
  o.bit=hp([.020,1.762,-1.630]);
  /* a band low on the neck, with a fringe */
  {const a=[0,hmY(1.205,o),-.84],W1=[[HBI.neck1,1]],N=30,ring=(q,f)=>Array.from({length:N+1},(_,i)=>{const t=i/N*6.2832;return hmRay(L,[0,a[1],a[2]+q],[Math.sin(t),-Math.cos(t),0],f,.45,30);});G.sheet([ring(-.022,.006),ring(-.018,.012),ring(.018,.012),ring(.022,.006)],[0,1],W1,TEA,true);
    for(let i=-4;i<=4;i++){const t=i*.30,p=hmRay(L,a,[Math.sin(t),-Math.cos(t),0],.012,.45,30),c=FR[(i+8)%4],R=[];for(const[y,w]of[[0,.004],[.012,.011],[.055,.014],[.056,0]]){const row=[];for(let k=0;k<=6;k++){const b=k/6*6.2832;row.push([p[0]+Math.sin(b)*w,p[1]-y,p[2]+Math.cos(b)*w]);}R.push(row);}G.sheet(R,[0,1],W1,c,true);}}}

/* ================= putting one together ================= */
const HBUILD={
  horse:{wide:1,bone:1.04,leg:1,len:.96,neck:1,head:1,ear:1,seed:11,mane:{n:58,len:.32,side:1,fore:10,flen:.19},tail:{n:64,len:.97,fat:1}},
  cob:{wide:1.12,bone:1.24,leg:.935,len:1,neck:1.13,head:1.05,ear:.95,seed:23,feather:44,mane:{n:60,len:.38,side:1,fore:15,flen:.27},tail:{n:78,len:1,fat:1.25}},
  pony:{wide:1.19,bone:1.08,leg:.80,len:.90,neck:1.08,head:.97,ear:.88,seed:37,feather:26,mane:{n:60,len:.36,side:-1,fore:17,flen:.27},tail:{n:78,len:1,fat:1.2}},
  /* a Haflinger: between the two, square, short in the leg, and more mane than it can see through */
  haf:{wide:1.20,bone:1.14,leg:.81,len:.90,neck:1.14,head:.96,ear:.92,seed:51,feather:20,bells:1,mane:{n:66,len:.44,side:1,fore:22,flen:.33},tail:{n:86,len:1,fat:1.3}},
  /* mane.n is how many tufts in the beard. zf, zh: where the feet stand; wide is only for the stirrups */
  camel:{camel:1,wide:.95,bone:1,leg:1.20,len:1,neck:1,head:1,ear:.43,seed:67,zf:-.545,zh:.590,mane:{n:110,len:.15,side:1,fore:0,flen:0},tail:{n:34,len:1,fat:1}}};
/* worked out a little at a time, so nothing stutters: call hmBuild(k,ms) until it says true */
const HGEO={};
function hmJoints(o){const J={},HJ0=o.camel?HJC:HJ_;for(const k in HJ0)J[k]=[HJ0[k][0]*(k==='lids'||k==='ear'?o.head:1),hmY(HJ0[k][1],o),HJ0[k][2]*o.len];for(const k of['jaw','lids','ear']){J[k][1]=J.head[1]+(HJ0[k][1]-HJ0.head[1])*o.head;J[k][2]=J.head[2]+(HJ0[k][2]-HJ0.head[2])*o.head*o.len;}return J;}
function*hmMake(k){const o=HBUILD[k],J=hmJoints(o),S=hmPrep(horseShapes(o),o),out={J,o,S};yield;
  /* the head comes away from the body along a plane across the top of the neck */
  const HP=J.head,isH=(x,y,z,m)=>HP[2]+.075*o.len-z>m&&y>HP[1]-.62*o.head,top=hmY(2.03,o),zf=o.camel?-1.95:-1.70*o.len-.03,z0=o.camel?-1.56:-1.20*o.len,leg=hmY(.70,o);
  for(const[n,h]of[['hi',1],['lo',2.1]]){const G=new HGeo();
    yield*hmSkin(S,G,[.44,leg-.05,hmY(1.98,o),z0,.98*o.len],.0265*h,(x,y,z)=>y>leg-.013*h&&!isH(x,y,z,.028*h),HBI);
    yield*hmSkin(S,G,[.17,HP[1]-.62*o.head,top+.03,zf,HP[2]+.16],.0125*h,(x,y,z)=>isH(x,y,z,0),HBI);
    yield*hmSkin(S,G,[.27,-.03,leg+.04,-.72*o.len,-.33*o.len],.0135*h,(x,y,z)=>y<=leg+.006*h&&z<0,HBI);yield*hmSkin(S,G,[.27,-.03,leg+.04,.48*o.len,.85*o.len],.0135*h,(x,y,z)=>y<=leg+.006*h&&z>0,HBI);
    hmFace(G,o,J,S);out[n]=G.build(2);yield;}
  out.hair=hmHair(S,o,J);yield;out.tack=hmTack(S,o,J);HGEO[k]=out;}
const _hmj={};
function hmBuild(k,ms){if(HGEO[k])return true;const g=_hmj[k]||(_hmj[k]=hmMake(k)),t=performance.now();do{if(g.next().done){delete _hmj[k];return true;}}while(performance.now()-t<ms);return false;}

/* ================= coats ================= */
const HCOAT_F=`uniform vec3 uC,uC2,uPt,uMane,uMane2;uniform vec4 uSock,uMk,uPat;varying vec3 vRP,vRN;
 /* where the white goes on a piebald: big continents, different on each side */
 float patchy(vec3 p){float s=p.x<0.?19.3:4.1;vec2 q=p.zy*uPat.y+vec2(s+uPat.w,uPat.w*1.7);q+=.35*vec2(vn(q*2.1),vn(q*2.1+7.));float n=vn(q)*.72+vn(q*2.3+3.)*.28;n=mix(n,vn(vec2(p.z*uPat.y*1.3+uPat.w,3.))*.72+.14,smoothstep(.10,.0,abs(p.x)));n+=smoothstep(.95,.55,p.y)*.35+smoothstep(-.9,-1.15,p.z)*-.30;return smoothstep(-.012,.012,n-uPat.x+(vn(p.zy*130.)-.5)*.013);}
`;
const HCOAT_C=`{vec3 p=vRP;float kd=floor(vK.x+.5),fb=vn(vec2(p.z*46.,p.y*150.))*.6+vn(vec2(p.x*160.,p.y*60.+p.z*50.))*.4,near=smoothstep(.02,.002,fwidth(p.y)+fwidth(p.z)),n1=vn(p.zy*7.+p.x*5.+uPat.w),n2=vn(p.zy*23.+p.x*11.);
  vec3 c=mix(uC,uC2,clamp(smoothstep(uMk.w+.16,uMk.w-.22,p.y)*.9+(n1-.5)*.35,0.,1.));
  vec2 hq=p.yz-uHd.xy;float al=-(hq.x*.748+hq.y*.664)/uHd.z,pf=(hq.x*.664-hq.y*.748)/uHd.z;bool hd=p.y>uHd.x-.62*uHd.z&&p.z<uHd.y+.05;
  /* dapples: pale coins with dark round them, over the quarters and barrel */
  if(uMk.z>0.){vec2 g=p.zy*17.+p.x*4.;vec2 i=floor(g),f=fract(g);float d=9.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(a,b),r=o+.5+.42*(vec2(h21(i+o),h21(i+o+31.))-.5)*2.-f;d=min(d,length(r));}float w=uMk.z*smoothstep(.75,1.05,p.y)*smoothstep(-1.05,-.55,p.z)*(.55+.45*n1);c=mix(c,mix(uC2,uC*1.14,smoothstep(.62,.26,d)),w*.72);c=mix(c,uPt,smoothstep(.80,.42,p.y+n1*.12)*.62);}
  /* black points */
  float pt=smoothstep(.66,.44,p.y+(n1-.5)*.16)*uMk.y;c=mix(c,uPt,pt);
  /* a dun's stripe down the back, and a few bars on the legs */
  if(uPat.z>.5){c=mix(c,uPt,smoothstep(.030,.018,abs(p.x)+(n2-.5)*.012)*smoothstep(.55,.85,vRN.y)*step(-1.1,p.z)*.85);float br=sin(p.y*78.+n1*5.+p.z*9.);c=mix(c,uPt,smoothstep(.35,.75,br)*smoothstep(.80,.66,p.y)*smoothstep(.32,.44,p.y)*(smoothstep(.17,.10,abs(p.z+.42))+smoothstep(.42,.50,p.z))*.55);}
  if(uPat.x>0.){float w=patchy(p);c=mix(uC,vec3(.80,.775,.73)*(.95+.08*n1),w);c=mix(c,vec3(.80,.775,.73),smoothstep(.62,.50,p.y+(n1-.5)*.1));}
  /* a camel (uPat.z below nought): wool on the hump, under the neck and on the shoulder, worn pads on the knees, and a face of its own */
  if(uPat.z<-.5){float wl=smoothstep(1.74,2.00,p.y+(n1-.5)*.16)*step(-.75,p.z)+smoothstep(.15,-.55,vRN.y+vRN.z*.9)*smoothstep(-.62,-.85,p.z)*smoothstep(uHd.x-.02,uHd.x-.22,p.y)*.75;c=mix(c,uMane,clamp(wl,0.,1.)*(.55+.45*n2));
    c=mix(c,uC2*1.08,smoothstep(1.25,1.02,p.y)*smoothstep(.80,1.0,p.y)*.5);float kn=smoothstep(.060,.030,length(vec2(p.y-.600,(p.z+.52)*.9)))+smoothstep(.030,.0,abs(p.x))*smoothstep(.985,.945,p.y)*step(p.z,-.2);c=mix(c,uPt*1.6+.04,clamp(kn,0.,1.)*.55);
    if(hd){float q=uHd.y-p.z,mz=smoothstep(.27,.44,q+(n2-.5)*.03);c=mix(c,mix(uC2,uPt,.42),mz*uMz.x);float e=length(vec2(p.y-uEy.x+.002,(p.z-uEy.y)*.72));c=mix(c,uPt*.55,smoothstep(.034,.020,e)*.92);
      vec2 nq=vec2((p.y-uEy.z-.068)-(p.z-uEy.w)*-.55,p.z-uEy.w-.012);c*=1.-.85*smoothstep(1.2,.5,length(nq/vec2(.0085,.020)))*step(.012,abs(p.x));c*=1.-.62*smoothstep(.0042,.0014,abs(p.y-uEy.z-(p.z-uEy.w)*.10))*step(p.z,uEy.w+.20);c*=1.-.55*smoothstep(.0035,.001,abs(p.x))*step(p.z,uEy.w+.004)*step(uEy.z,p.y)*step(p.y,uEy.z+.052);}}
  /* muzzle, and the thin skin round the eye */
  else if(hd){float mz=smoothstep(.40,.565,al+(n2-.5)*.03);vec3 mc=mix(uPt,vec3(.085,.078,.078),.45);c=mix(c,mc,mz*uMz.x);{vec2 nq=vec2(p.y-uEy.z-.055*uHd.z,p.z-uEy.w+.008);c*=1.-.8*smoothstep(1.25,.55,length(nq/vec2(.021,.0145)))*step(.035,abs(p.x));}
    float w=0.,ab=abs(p.x+(n2-.5)*.006);if(uMk.x>.5&&uMk.x<1.5)w=smoothstep(1.06,.92,length(vec2(ab/.021,(al-.135)/.034))+(vn(vec2(p.x*70.+uPat.w,al*60.))-.5)*.75)*step(.0,pf);
    if(uMk.x>1.5)w=smoothstep(.003,-.003,ab-uMz.y*(.75+.5*vn(vec2(al*9.,uPat.w)))*mix(1.,.62,smoothstep(.12,.42,al)))*smoothstep(.03,.07,al)*smoothstep(uMz.z,uMz.z-.03,al)*smoothstep(-.02,.02,pf);
    vec3 wh=mix(vec3(.70,.675,.64),vec3(.72,.50,.46),smoothstep(.50,.56,al)*.75);c=mix(c,wh,w);
    float e=length(vec2(p.y-uEy.x,(p.z-uEy.y)*.8))/uHd.z;c=mix(c,uPt*.8,smoothstep(.032,.021,e)*uMz.x*.85);
    /* the line of the mouth */
    c*=1.-.6*smoothstep(.0045,.0015,abs(p.y-uEy.z-(p.z-uEy.w)*-.35))*step(p.z,uEy.w+.02);}
  /* socks and hooves */
  {float so=p.z<0.?(p.x<0.?uSock.x:uSock.y):(p.x<0.?uSock.z:uSock.w),s=smoothstep(.012,-.012,p.y-so-(n2-.5)*.035);if(so>0.)c=mix(c,vec3(.80,.775,.73),s);
   float hf=smoothstep(.004,-.004,p.y-.070+(p.z<0.?p.z+uHf.x:p.z-uHf.y)*.30);float lt=max(s*step(.01,so),uPat.x>0.?.85:0.);vec3 hn=mix(vec3(.105,.092,.082),vec3(.47,.40,.31),lt)*(.82+.22*sin(p.y*330.+n1*4.)*near+.2*n2);if(uPat.z<-.5){float q=p.z<0.?p.z+uHf.x:p.z-uHf.y;hf=smoothstep(-.074,-.082,q)*smoothstep(.062,.052,p.y)*smoothstep(.016,.022,p.y);hn=uPt*1.1;c*=1.-.25*smoothstep(.10,.02,p.y);}c=mix(c,hn,hf);if(p.y<.012)c*=.7;hoofy=hf;}
  c*=1.+(fb-.5)*.20*near;c*=.95+.10*n1;
  if(kd==1.){vec2 q=vec2(p.z-uEy.y,p.y-uEy.x)/uHd.z;float pu=smoothstep(1.05,.85,length(q/vec2(.0105,.0060)));c=mix((uPat.z<-.5?vec3(.085,.042,.020):vec3(.25,.115,.042))*(1.25-length(q)*22.),vec3(.006),pu);hoofy=2.;}
  else if(kd==2.)c=mix(uPt*.8,uC*.55,.35)*(.75+.4*n2);else if(kd==3.)c=mix(uPt,uC,uPat.z<-.5?.62:.22);
  c*=mix(.36,1.,smoothstep(.0,.92,vK.y));diffuseColor.rgb=c*(1.-uRain*.18);}`;
/* a wet highlight on the eye, and a sheen on the coat where the sky catches it */
const HCOAT_E=`{vec3 V=normalize(cameraPosition-vWP),n=normalize((vec4(normal,0.)*viewMatrix).xyz);float day=1.-uNight*.88;
  if(hoofy>1.5){vec3 r=reflect(-V,n),hv=normalize(V+normalize(vec3(.35,.75,.2)));totalEmissiveRadiance+=(vec3(.80,.86,.95)*smoothstep(.976,.992,dot(n,hv))+vec3(.09,.11,.14)*smoothstep(-.1,.8,r.y))*day;}
  else{float fr=pow(1.-clamp(dot(n,V),0.,1.),3.);totalEmissiveRadiance+=(diffuseColor.rgb*.55+.035)*fr*smoothstep(-.3,.8,n.y)*day*uShine;}}`;
const HDEC=`uniform vec4 uEy;uniform vec3 uHd,uMz;uniform vec2 uHf;uniform float uShine;varying vec2 vK;float hoofy=0.;\n`;
const hcU=o=>{const u={};for(const k in o)u[k]={value:Array.isArray(o[k])?o[k].length===2?new THREE.Vector2(...o[k]):o[k].length===3?new THREE.Vector3(...o[k]):new THREE.Vector4(...o[k]):o[k]};return u;};
/* C: c, c2 (belly and shading), pt (points and muzzle), mane, mane2, sock [left fore, right fore, left hind, right hind], face 0 none 1 star 2 blaze, fw its width, fl how far down */
function horseMats(C,B){const J=B.J,h=B.o.head,CM=B.o.camel,ey=CM?J.lids[1]-.026:J.head[1]+(1.822-1.925)*h,ez=CM?J.lids[2]:J.head[2]+(-1.323+1.185)*h*B.o.len,U=hcU({uC:C.c,uC2:C.c2,uPt:C.pt,uMane:C.mane,uMane2:C.mane2||C.mane,uSock:C.sock||[0,0,0,0],uMk:[C.face||0,C.points||0,C.dapple||0,hmY(C.low||1.02,B.o)],uPat:[C.patch||0,C.ps||2.1,CM?-1:C.dun?1:0,C.seed||0],uHd:[J.head[1],J.head[2],h],uEy:CM?[ey,ez,J.head[1]-.114,J.head[2]-.455]:[ey,ez,J.head[1]+(1.490-1.925)*h,J.head[2]+(-1.60+1.185)*h*B.o.len],uMz:[C.muz??1,C.fw||.02,C.fl||.5],uHf:CM?[-B.o.zf,B.o.zh]:[.53*B.o.len,.63*B.o.len],uShine:C.shine??1});
  const coat=worldFX(new THREE.MeshPhongMaterial({specular:new THREE.Color(.072,.067,.060).multiplyScalar(C.shine??1),shininess:24,skinning:true}),{key:'hcoat',beam:false,uniforms:U,vert:'attribute vec2 aK;varying vec2 vK;varying vec3 vRP,vRN;',vertMain:'vRP=position;vRN=normal;vK=aK;',frag:HDEC+HCOAT_F,color:HCOAT_C,emissive:HCOAT_E+BEAM_SOFT});
  const Hu={uHr:{value:new THREE.Vector4()},uMane:U.uMane,uMane2:U.uMane2,uPat:U.uPat,uSock:U.uSock,uC:U.uC,uC2:U.uC2,uPt:U.uPt,uMk:U.uMk};
  const hair=worldFX(new THREE.MeshPhongMaterial({specular:new THREE.Color(.075,.07,.066),shininess:22,skinning:true,side:THREE.DoubleSide}),{key:'hhair',beam:false,uniforms:Hu,vert:'attribute vec4 aH;varying vec4 vH;varying vec3 vRP,vRN;uniform vec4 uHr;',
    vertMain:'vRP=position;vRN=normal;vH=aH;{float t=aH.y,w=aH.w,f=aH.z*6.28;transformed+=w*vec3(uHr.x+.55*sin(uTime*2.1+f+position.z*5.)*(.35+uHr.w)+.25*sin(uTime*5.3+f*3.)*uHr.w,uHr.y+.5*uHr.w*sin(uTime*7.+f)*.4,uHr.z*(.8+.4*sin(f*5.+uTime*6.)));}',
    frag:'varying vec4 vH;'+HCOAT_F,color:`{float t=vH.y,s=vH.z*61.,u=vH.x*.5+.5;float st=vn(vec2(u*9.+s,t*2.2+s)),fn=vn(vec2(u*26.+s*3.,t*3.)),e=abs(vH.x);if(st*.62+fn*.38<smoothstep(.38,1.03,t)*.80+smoothstep(.72,1.,e)*(.18+.3*t))discard;
     vec3 a=uMane,b=uMane2;if(uPat.x>0.){float w=vH.z>2.?1.:vRP.z>.6?smoothstep(.35,.6,t):patchy(vec3(0.,1.7,vRP.z));a=mix(uC*1.1,vec3(.78,.75,.69),w);b=a*.8;}else if(vH.z>2.){a=mix(uPt,uC,.25);b=a*.8;}
     vec3 c=mix(b,a,clamp(fn*1.1+(vH.z-.5)*.5,0.,1.))*(.62+.55*st)*mix(.72,1.08,smoothstep(0.,.35,t));diffuseColor.rgb=c*(1.-uRain*.25);}`,emissive:BEAM_SOFT});
  return{coat,hair,hr:Hu.uHr.value,U};}
const hTackMats=new Map();
/* le: a tint for the leather, no: no blanket, pt: its pattern. key: all of that together (js/horsewear.js) */
function horseTackMat(pad,key,le,no,pt){key=key||pad;let m=hTackMats.get(key);if(!m){const u={uPad:{value:new THREE.Color(pad)},uLe:{value:new THREE.Vector3(...(le?[le.r,le.g,le.b]:[1,1,1]))},uPt:{value:new THREE.Vector2(pt||0,no?1:0)}};m=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x1e1a16,shininess:30,skinning:true,side:THREE.DoubleSide}),{key:'htack',beam:false,uniforms:u,vert:'attribute vec2 aK;varying vec2 vK;varying vec3 vRP;',vertMain:'vK=aK;vRP=position;',frag:'varying vec2 vK;varying vec3 vRP;uniform vec3 uPad,uLe;uniform vec2 uPt;',
    color:'if(vK.x>.5&&vK.x<1.5){if(uPt.y>.5)discard;float lu=dot(uPad,vec3(.3,.59,.11));vec3 pb=uPad,pc=lu>.33?uPad*.38:mix(uPad,vec3(.92,.88,.78),.86);float dn=1.15-vRP.y;if(uPt.x>.5&&uPt.x<1.5)pb=mix(pb,pc,step(abs(abs(dn-.02)-.05),.016)*step(.06,abs(vRP.x)));else if(uPt.x>1.5&&uPt.x<2.5){float w=vRP.z*17.+.18*sin(vRP.y*60.),f=fract(w),i=mod(floor(w),4.);pb=i<1.?uPad:i<2.?pc:i<3.?uPad*.55:mix(uPad,pc,step(abs(f-.5),.5*abs(fract(vRP.y*13.)-.5)*2.));}else if(uPt.x>2.5&&uPt.x<3.5){vec2 g=step(.5,fract(vec2(vRP.z,vRP.y)*13.));pb=mix(uPad,pc,.5*(g.x+g.y));}else if(uPt.x>3.5){vec2 g=vec2(vRP.z,vRP.y)*15.,c=fract(g+vec2(.5*mod(floor(g.y),2.),0.))-.5;float a=atan(c.y,c.x),r=length(c);pb=mix(pb,pc,smoothstep(.03,-.01,r-.17-.085*cos(a*5.+1.57)));}diffuseColor.rgb=mix(lu>.33?uPad*.45:uPad*.45+.02,pb,smoothstep(.35,.6,vK.y));vec2 q=vec2(vRP.z*22.+vRP.y*22.,vRP.y*22.-vRP.z*22.);vec2 e=abs(fract(q)-.5);diffuseColor.rgb*=.82+.20*smoothstep(.5,.40,max(e.x,e.y))*smoothstep(.4,.05,fwidth(q.x));}else if(vK.x>2.5){float zz=abs(fract(vRP.y*11.)-.5),y=vK.y*13.+(zz-.25)*.8*step(3.,mod(vK.y*13.,6.)),i=mod(floor(y),6.),f=fract(y);vec3 cr=vec3(.76,.66,.48),dk=vec3(.085,.05,.045),oc=vec3(.72,.38,.075);vec3 a=i<1.?uPad:i<2.?cr:i<3.?dk:i<4.?oc:i<5.?uPad*.8:cr;a=mix(a,cr,smoothstep(.10,.06,min(f,1.-f))*.8);diffuseColor.rgb=a*(.84+.22*vn(vec2(vRP.z*260.,vRP.y*40.)));}else if(vK.x<.5)diffuseColor.rgb*=uLe*(.80+.40*vn(vRP.zy*38.+vRP.x*20.));diffuseColor.rgb*=1.-uRain*.2;',emissive:'if(vK.x>1.5&&vK.x<2.5)totalEmissiveRadiance+=vec3(.10,.11,.13)*(1.-uNight*.85);'+BEAM_SOFT});hTackMats.set(key,m);}return m;}
/* one horse, ready to stand up: g goes in the scene */
function makeHorse(kind,C,pad){const B=HGEO[kind],J=B.J,g=new THREE.Group(),b={},list=[];g.rotation.order='YXZ';
  const jt=n=>{const s=/[LR]$/.test(n)?n.slice(-1):'',k=s?n.slice(0,-1):n,p=J[k];return s?[p[0]*(s==='L'?-1:1),p[1],p[2]]:p;};
  for(const n of HBONE){const q=b[n]=new THREE.Bone(),p=jt(n),par=HPAR[n],a=par?jt(par):[0,0,0];q.position.set(p[0]-a[0],p[1]-a[1],p[2]-a[2]);q.rotation.order='YXZ';q.userData.r=q.position.clone();if(par)b[par].add(q);else g.add(q);list.push(q);}
  g.updateMatrixWorld(true);const sk=new THREE.Skeleton(list),M=horseMats(C,B),I=new THREE.Matrix4(),mk=(G,m,sh)=>{const s=new THREE.SkinnedMesh(G,m);s.frustumCulled=false;s.castShadow=sh;g.add(s);s.updateMatrixWorld(true);s.bind(sk,I);nearSkel(s,sk);return s;};
  const H={g,b,B,J,M,skin:mk(B.hi,M.coat,true),hair:mk(B.hair,M.hair,false),tack:mk(B.tack,horseTackMat(pad),true),scale:C.size||1,sk,fk:kind==='pony'?1.20:kind==='haf'?1.10:1};H.seat=hmRay(B.S,[0,hmY(1.15,B.o),-.09],[0,1,0],0,B.o.camel?.95:.62,B.o.camel?40:14)[1]+.058;H.tack.visible=false;/* the bones go by the skin, which is always there: cull.js lets things that can't be seen, like a saddle in the tack room, fall a few frames behind */nearSkel(H.skin,sk);g.scale.setScalar(H.scale);horseRig(H);return H;}

/* ================= how they go =================
   Each gait says when every hoof lands (as a share of the stride), how long it stays down and how the body rides over it.
   In between gaits everything is blended, so the footfalls slide from one pattern into the next. Legs are worked out from
   the hoof up: it's planted on the ground while the body passes over, so nothing skates. Order: left fore, right fore, left hind, right hind */
const HGAIT=[
  /*            v m/s  strides a second  share down   landing times               hoof lift, knee      bob: once a stride [size, when highest], twice a stride   pitch            nod            crouch */
  {n:'halt',    v:0,   f:.85,D:.66,off:[.25,.75,0,.5],    lift:.06,kn:.55,hl:.045,b1:[0,0],     b2:[.000,0],   p1:[0,0],      nd:[0,0,0],      low:0,neck:0,   head:0},
  {n:'walk',    v:1.65,f:.94,D:.62,off:[.25,.75,0,.5],    lift:.09,kn:.75,hl:.07, b1:[0,0],     b2:[.012,.12], p1:[0,0],      nd:[0,.050,.10], low:.012,neck:-.20,head:.10},
  {n:'trot',    v:3.7, f:1.42,D:.42,off:[.5,1,0,.5],      lift:.15,kn:1.25,hl:.13,b1:[0,0],     b2:[.030,.46], p1:[0,0],      nd:[0,.012,.4],  low:.025,neck:-.06,head:-.02},
  {n:'canter',  v:6.4, f:1.68,D:.35,off:[.25,1,0,.70],    lift:.20,kn:1.30,hl:.16,b1:[.045,.68],b2:[0,0],      p1:[.060,.88], nd:[.075,0,.30], low:.045,neck:-.12,head:.02},
  {n:'gallop',  v:11.6,f:2.16,D:.235,off:[.26,1.12,-.10,.75],lift:.24,kn:1.45,hl:.20,b1:[.040,.62],b2:[0,0],   p1:[.045,.82], nd:[.085,0,.34], low:.075,neck:-.36,head:.26}];
/* a camel paces: the two on one side, then the two on the other, and everything on top goes from side to side. Its gallop is an argument.
   sw: how far it rolls */
const HGAITC=[
  {n:'halt',    v:0,   f:.70,D:.68,off:[.18,.68,0,.5],    lift:.06,kn:.45,hl:.045,b1:[0,0],     b2:[.000,0],   p1:[0,0],      nd:[0,0,0],      low:0,neck:0,   head:0,    sw:0},
  {n:'walk',    v:2.0, f:.86,D:.64,off:[.17,.67,0,.5],    lift:.10,kn:.65,hl:.08, b1:[0,0],     b2:[.018,.10], p1:[.012,.3],  nd:[0,.085,.10], low:.015,neck:-.10,head:.05,  sw:.036},
  {n:'trot',    v:7.8, f:1.62,D:.32,off:[.03,.53,0,.5],   lift:.17,kn:1.05,hl:.14,b1:[0,0],     b2:[.034,.38], p1:[.010,.2],  nd:[0,.035,.35], low:.045,neck:-.12,head:.04,  sw:.060},
  {n:'canter',  v:12,  f:1.98,D:.24,off:[.30,1.02,0,.66], lift:.22,kn:1.20,hl:.17,b1:[.060,.66],b2:[0,0],      p1:[.085,.88], nd:[.130,.02,.36],low:.070,neck:-.16,head:.06, sw:.030},
  {n:'gallop',  v:14.5,f:2.25,D:.215,off:[.34,1.10,-.08,.70],lift:.27,kn:1.35,hl:.21,b1:[.066,.62],b2:[0,0],   p1:[.090,.84], nd:[.150,.03,.38],low:.095,neck:-.34,head:.20, sw:.034}];
for(const g of HGAITC)g.offR=g.off.slice();HGAITC[3].offR=[.52,.80,.16,.5];HGAITC[4].offR=[.60,.84,.42,.20];
/* the other lead: left and right swapped, half a stride on, so the trot runs into either */
for(const g of HGAIT)g.offR=g.off.slice();HGAIT[3].offR=[.5,.75,.20,.5];HGAIT[4].offR=[.62,.76,.40,.25];
const _r2=(a,v)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c];},_ang=(a,b)=>Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1]),_ln=v=>Math.hypot(v[0],v[1]);
/* two bones p then q reaching from a joint to t: the angles to turn each by. sg: which way the joint between them bends */
const _hsv={A:0,B:0,ok:1};
function hSolve(p,q,t,sg){const a=_ln(p),b=_ln(q);let d=_ln(t);const mx=(a+b)*.9985,mn=Math.abs(a-b)*1.02+.01;_hsv.ok=1;if(d>mx){_hsv.ok=mx/d;d=mx;}else if(d<mn)d=mn;
  const ca=clamp((d*d+a*a-b*b)/(2*d*a),-1,1),cb=clamp((d*d+b*b-a*a)/(2*d*b),-1,1),T=Math.atan2(t[1],t[0]);const pa=T+sg*Math.acos(ca),qa=T-sg*Math.acos(cb);_hsv.A=pa-Math.atan2(p[1],p[0]);_hsv.B=qa-Math.atan2(q[1],q[0]);_hsv.A=Math.atan2(Math.sin(_hsv.A),Math.cos(_hsv.A));_hsv.B=Math.atan2(Math.sin(_hsv.B),Math.cos(_hsv.B));}
function horseRig(H){const J=H.J,d=(a,b)=>[J[b][1]-J[a][1],J[b][2]-J[a][2]];const R=H.rig={bc:d('body','chest'),br:d('body','rump'),cs:d('chest','scap'),sa:d('scap','arm'),af:d('arm','fore'),fc:d('fore','can'),ch:d('can','hoof'),rt:d('rump','thigh'),tg:d('thigh','gas'),gh:d('gas','hcan'),hh:d('hcan','hhoof')};
  /* the toe, from the fetlock */
  const O=H.B.o,len=O.len;R.cam=!!O.camel;R.zf=R.cam?O.zf:-.592*len;R.zh=R.cam?O.zh:.556*len;R.tf=[-J.hoof[1],R.zf-J.hoof[2]];R.th=[-J.hhoof[1],R.zh-J.hhoof[2]];
  const s=(p,q)=>Math.sign(_ang([p[0]+q[0],p[1]+q[1]],p))||1;R.fs=s(R.af,[R.fc[0]+R.ch[0],R.fc[1]+R.ch[1]]);R.tc=[R.tg[0]+R.hh[0],R.tg[1]+R.hh[1]];R.hs=s(R.tc,R.gh);
  /* what a pose is made from; js/horses.js fills it in */
  H.o={ph:0,v:0,g:0,lead:0,pitch:0,roll:0,gy:[0,0,0,0],neck:0,neckY:0,neckT:0,head:0,headY:0,headT:0,jaw:0,ear:[0,0],earY:[0,0],blink:0,tail:0,tailX:0,rest:0,jw:0,jt:0,graze:0,gz1:1.2,step:0,sit:0,bend:0};H.gait=R.cam?HGAITC:HGAIT;H.off=H.gait[1].off.slice();H.land=[0,0,0,0];H.gs={};
  /* how far down the neck has to go for this one to reach the grass */
  {const o=H.o,J=H.J,v=new THREE.Vector3();H.b.body.position.copy(H.b.body.userData.r);o.graze=1;let a=.4,c=1.35;for(let k=0;k<14;k++){o.gz1=(a+c)/2;horsePose(H);H.g.updateMatrixWorld(true);v.set(0,-.455*H.B.o.head,-.40*H.B.o.head*H.B.o.len);H.b.head.localToWorld(v);v.y/H.g.scale.y>.05?a=o.gz1:c=o.gz1;}o.graze=0;}}
/* the gait at g: 0 standing, 1 walk, 2 trot, 3 canter, 4 gallop and anything in between */
const _wv2=(a,k)=>[a[0]*Math.cos(6.28319*a[1]*k),a[0]*Math.sin(6.28319*a[1]*k)];
function horseGait(H,g,lead){const i=clamp(Math.floor(g),0,3),u=smooth(0,1,g-i),T=H.gait,a=T[i],b=T[i+1],s=H.gs,L=lerp;for(const k of['v','f','D','lift','kn','hl','low','neck','head'])s[k]=L(a[k],b[k],u);s.sw=a.sw===undefined?0:L(a.sw,b.sw,u);
  const V=(k,m)=>{const p=_wv2(a[k],m),q=_wv2(b[k],m);return[L(p[0],q[0],u),L(p[1],q[1],u)];};s.b1=V('b1',1);s.b2=V('b2',2);s.p1=V('p1',1);const n=x=>_wv2([x.nd[0],x.nd[2]],1).concat(_wv2([x.nd[1],x.nd[2]],2)),p=n(a),q=n(b);s.nd=p.map((v,k)=>L(v,q[k],u));
  s.off=[0,1,2,3].map(k=>{const f=x=>L(x.off[k],x.offR[k],lead);return L(f(a),f(b),u);});return s;}
/* strides a second: a slow trot is a shorter one, not a slower one, up to a point */
function horseFreq(H){const s=H.gs;return s.f*(H.fk||1)*clamp(.55+.45*Math.abs(H.o.v)/Math.max(.6,s.v),.55,1.25);}
/* put every bone where it goes. o.ph is how far through the stride, o.v the speed over the ground in the horse's own size */
function horsePose(H){const o=H.o,b=H.b,R=H.rig,J=H.J,s=horseGait(H,o.g,o.lead),TAU=6.28319,c1=Math.cos(o.ph*TAU),s1=Math.sin(o.ph*TAU),c2=Math.cos(o.ph*TAU*2),s2=Math.sin(o.ph*TAU*2),mv=clamp(Math.max(Math.abs(o.v)/.7,o.step),0,1),jw=o.jw;
  const bob=(s.b1[0]*c1+s.b1[1]*s1+s.b2[0]*c2+s.b2[1]*s2)*mv*(1-jw),pit=(s.p1[0]*c1+s.p1[1]*s1)*mv*(1-jw)+o.pitch,gal=clamp(o.g-2,0,1)*mv,flex=(s.p1[0]*c1+s.p1[1]*s1)*1.1*gal*(1-jw);
  H.bob=bob;H.pit=pit;const by=J.body[1]+bob-s.low*mv-o.sit;b.body.position.set(0,by,J.body[2]);/* rolling over whichever side is on the ground */const sway=H.sway=s.sw*Math.cos((o.ph-.17)*TAU)*mv*(1-jw);b.body.rotation.set(pit,0,o.roll+sway);b.chest.rotation.set(flex*.55,o.bend*.10,0);b.rump.rotation.set(-flex*.9,-o.bend*.10,0);
  const C0=_r2(pit,R.bc),cy=by+C0[0],cz=J.body[2]+C0[1],Pc=pit+flex*.55,U0=_r2(pit,R.br),ry=by+U0[0],rz=J.body[2]+U0[1],Pr=pit-flex*.9,S=o.v/horseFreq(H)*s.D;
  for(let i=0;i<4;i++){const fore=i<2,sd=i&1?'R':'L',D=s.D;let p=((o.ph-s.off[i])%1+1)%1,ty,tz,th=0,K=0,w=0,st=p<D;const z0=(fore?R.zf-.03*gal:R.zh+.05*gal),toe=fore?R.tf:R.th;
    if(st){const u=p/D;tz=z0+S*(u-.5);ty=0;th=-.85*smooth(.70,1,u)*mv*Math.min(1,.45+Math.abs(o.v)*.2);}
    else{w=(p-D)/(1-D);const m=S/D*(1-D)*.62,w2=w*w,w3=w2*w;tz=z0+(2*w3-3*w2+1)*S*.5+(w3-2*w2+w)*m+(-2*w3+3*w2)*-S*.5+(w3-w2)*m;
      ty=(fore?s.lift:s.hl)*Math.sin(Math.PI*Math.pow(w,.85))*mv;const k0=Math.min(1,.45+Math.abs(o.v)*.2);th=(-.85*k0*(1-smooth(0,.30,w))-(fore?1.15:.75)*(.5+.5*Math.min(1,s.kn))*Math.sin(Math.PI*clamp(w/.78,0,1))+.16*Math.sin(Math.PI*clamp((w-.72)/.28,0,1)))*mv;K=-s.kn*Math.sin(Math.PI*clamp(w*1.12,0,1))*mv;}
    /* a hind foot rested on its toe */
    if(!fore&&o.rest&&(o.rest>0)===(i===3)){const r=Math.abs(o.rest)*(1-mv);tz-=.10*r;th-=.62*r;ty+=.012*r;}
    ty+=o.gy[i];if(R.cam&&!jw){/* and on the face of a dune, up or down it as far as the foot reaches */const k=(o.gy[0]-o.gy[2])/1.15;ty-=(tz-z0)*k;th+=Math.atan(k);}
    if(jw>0){/* over a fence: forelegs folded up, hind legs pushing off and then tucked in after */
      const t=o.jt,tk=Math.sin(Math.PI*clamp(t*1.15+.10,0,1)),hk=smooth(.30,.62,t)*smooth(1.12,.86,t),jy=fore?lerp(.10,.62,tk):lerp(.02,.50,hk),jz=fore?z0-lerp(.25,.02,tk):z0+lerp(.42*smooth(.0,.12,t),-.02,smooth(.3,.7,t))-.20*smooth(.8,1,t);
      ty=lerp(ty,jy,jw);tz=lerp(tz,jz,jw);th=lerp(th,fore?-1.5*tk:-1.0*smooth(0,.15,t)*(1-smooth(.75,1,t)),jw);K=lerp(K,-1.9*tk,jw);}
    const f=_r2(th,toe),fy=ty-f[0],fz=tz-f[1];
    if(fore){const sa=clamp((z0-tz)*.42,-.24,.30)+(jw?.25*jw*Math.sin(Math.PI*o.jt):0),q=_r2(Pc,R.cs),a=_r2(Pc+sa,R.sa),ay=cy+q[0]+a[0],az=cz+q[1]+a[1],k=_r2(K,R.ch);hSolve(R.af,[R.fc[0]+k[0],R.fc[1]+k[1]],[fy-ay,fz-az],R.fs);
      b['scap'+sd].rotation.x=sa;if(R.cam)b['scap'+sd].rotation.z=-sway;b['arm'+sd].rotation.x=_hsv.A-Pc-sa;b['fore'+sd].rotation.x=_hsv.B-_hsv.A;b['can'+sd].rotation.x=K;b['hoof'+sd].rotation.x=th-_hsv.B-K;}
    else{const q=_r2(Pr,R.rt);hSolve(R.tc,R.gh,[fy-ry-q[0],fz-rz-q[1]],R.hs);b['thigh'+sd].rotation.x=_hsv.A-Pr;if(R.cam)b['thigh'+sd].rotation.z=-sway;b['gas'+sd].rotation.x=_hsv.B-_hsv.A;b['hcan'+sd].rotation.x=_hsv.A-_hsv.B;b['hhoof'+sd].rotation.x=th-_hsv.A;}
    H.land[i]=st&&mv>.2?1:0;}
  /* neck and head: they give back some of the body's tipping, and nod in time */
  const nod=(s.nd[0]*c1+s.nd[1]*s1+s.nd[2]*c2+s.nd[3]*s2)*mv*(1-jw),nk=o.neck+s.neck*mv+nod-pit*.55-jw*.35*Math.sin(Math.PI*o.jt),hd=o.head+s.head*mv-nod*.55+jw*.25*Math.sin(Math.PI*o.jt);
  const gz=o.graze||0;b.neck1.rotation.set(nk*.46-gz*o.gz1,o.neckY*.34+o.bend*.16,o.neckT*.3);b.neck2.rotation.set(nk*.32-gz*.46,o.neckY*.33+o.bend*.12,o.neckT*.3);b.neck3.rotation.set(nk*.22-gz*.30,o.neckY*.33+o.bend*.08,o.neckT*.4);b.head.rotation.set(hd-nk*.18+gz*(o.gz1-.26),o.headY,o.headT);b.jaw.rotation.x=o.jaw;if(R.cam){b.jaw.rotation.y=o.jy||0;b.neck1.rotation.z-=sway*.5;b.head.rotation.z-=sway*.35;}
  for(const e of[0,1]){const q=b[e?'earR':'earL'],g=o.ear[e];q.rotation.set(-.12+g*.95,(e?-1:1)*(g*1.9-.1)+o.earY[e],(e?-1:1)*(.10+g*.25));}
  b.lids.scale.y=lerp(R.cam?.52:.30,1,o.blink);
  const tu=o.tail;b.tail1.rotation.set(-tu*.75,0,o.tailX*.35);b.tail2.rotation.set(-tu*.35+pit*.4,0,o.tailX*.45);b.tail3.rotation.set(tu*.10,0,o.tailX*.55);b.tail4.rotation.set(tu*.25,0,o.tailX*.5);}
