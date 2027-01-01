/* ---------- Yunhai's far north: the lie of the land, its roads, water and level ground ----------
   Always loaded, sums and lists only, like js/am/yunhai.js, which asks this file about anything north of z -36000 (YVK). What you
   see of it is in js/yu/yupark*.js, fetched with the rest of the country.
     YVV            the bottoms of its valleys, and everywhere else people get to: [half width, how steeply it goes up from there, [[east, north, height], ...]]
     yvField(x,z)   how high the valley floors are thereabouts, how far to the nearest, and how steep; worked out on a 100 m grid the first time anybody asks
     YVL_           the lake; YVF_ the broad fall into it; YVS_ the streams
   The mountains start wherever nobody has to go, and go up at once. */
const YVV=[
  /* the gorge, with the Manhe in it */
  [72,1.35,[[67.2,35.6,500],[67.4,36.3,500],[67.55,37,500],[67.6,38,500],[67.62,38.6,500],[67.66,39.6,500],[67.7,40.6,500],[67.7,41.42,502]]],
  /* up out of it, in four long turns */
  [30,.95,[[67.42,38.7,513],[67.30,38.86,521],[66.72,38.97,566],[66.63,39.03,571],[66.72,39.09,577],[67.17,39.12,610],[67.25,39.18,615],[67.17,39.24,621],[66.72,39.25,654],[66.64,39.31,659],[66.72,39.37,665],[67.15,39.39,697],[67.23,39.45,702],[67.15,39.51,708],[66.76,39.53,736],[66.64,39.63,746],[66.62,39.85,760],[66.72,40.1,771],[66.86,40.4,778],[66.97,40.72,782],[67.0,41.1,780],[66.92,41.5,762],[66.78,41.9,738],[66.62,42.18,731]]],
  /* round the village, and on up the west side */
  [58,.85,[[66.62,42.18,731],[66.28,42.36,746],[66.02,42.7,775],[65.96,43.1,807],[66.2,43.42,838],[66.38,43.7,862],[66.18,43.98,890],[65.75,43.9,926],[65.35,43.65,964],[65.0,43.3,1002],[64.8,42.9,1040],[64.5,42.74,1070],[64.26,43.02,1100],[64.3,43.42,1130]]],
  [150,.75,[[64.55,43.75,1136],[64.66,43.95,1142]]],
  [52,.85,[[64.3,43.42,1130],[63.95,43.4,1160],[63.62,43.12,1200],[63.55,42.7,1238],[63.3,42.35,1278],[63.32,41.95,1312],[63.2,41.62,1330]]],
  /* the lake, and the shelf north of it that the water comes down from */
  [560,.95,[[67.3,42.62,712],[67.36,42.95,712]]],
  [230,.95,[[67.42,43.62,728],[67.5,44.0,746]]],
  [130,.9,[[66.52,42.55,734],[66.6,42.4,733]]],
  /* the valley to the east with nobody in it but you */
  [60,.8,[[66.9,41.6,753],[67.08,41.66,738],[67.32,41.76,719],[67.6,41.88,707],[67.75,41.9,710],[68.05,41.97,742],[68.3,42.2,796],[68.62,42.52,850],[68.98,42.42,888],[69.3,42.36,904]]],
  [140,.62,[[69.72,42.58,906],[70.1,42.5,896],[70.7,42.2,850],[71.3,41.7,790]]],
  /* and the high one in the north west */
  [70,.8,[[64.05,43.6,1162],[63.8,44.02,1200],[63.42,44.28,1238],[63.0,44.52,1272]]],
  /* where the temple's rock stands, and the drop beside it */
  [62,.7,[[63.2,41.62,1330],[63.24,41.34,1342],[63.25,41.05,1346]]],
  [90,1.0,[[62.62,41.35,1110],[62.66,40.85,1080],[62.95,40.4,1050],[63.5,40.2,1030],[64.1,40.3,1000]]],
  [130,.62,[[62.66,44.72,1290],[62.3,44.95,1276],[61.9,45.3,1220],[61.6,45.8,1150]]]];
/* mountains put where they're wanted: [east, north, how far across, how high the top is] */
const YVM=[[72.7,41.3,1000,2250],[72.0,43.0,800,2050],[71.9,40.1,800,1900],[67.15,46.0,1500,2720],[66.1,46.35,1100,2380],[68.3,45.85,1200,2460],[65.1,45.75,1000,2050],[69.5,45.5,1100,2150],[62.35,46.45,1150,2620],[61.2,46.3,900,2300],[63.6,46.2,900,2250],[70.6,44.2,1000,1900],
  [66.0,41.35,520,1330],[68.6,41.3,560,1280],[68.35,43.1,620,1500],[69.1,43.35,560,1560],[69.5,41.75,480,1330],[65.0,41.7,900,1650],[63.35,43.85,300,1470],[62.55,43.7,620,1720],[64.9,44.6,600,1640],[65.35,42.55,420,1330],[68.9,39.8,900,1500],[65.5,39.6,900,1450],[68.7,37.7,700,1150],[66.4,37.6,700,1150]];
const YVG={x0:59000,z0:-48500,s:100,n:180,m:132,y:null,d:null,k:null};
function yvGrid(){const G=YVG,L=[];G.y=new Float32Array(G.n*G.m);G.d=new Float32Array(G.n*G.m);G.k=new Float32Array(G.n*G.m);
  for(const[w,k,P]of YVV)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])*1000,n=Math.max(1,Math.round(l/90));for(let q=i>1?1:0;q<=n;q++)L.push([lerp(a[0],b[0],q/n)*1000,-lerp(a[1],b[1],q/n)*1000,lerp(a[2],b[2],q/n),w,k]);}
  for(let j=0;j<G.m;j++)for(let i=0;i<G.n;i++){const x=G.x0+i*G.s,z=G.z0+j*G.s;let sw=0,sy=0,sk=0,bd=1e9;for(const p of L){const dx=x-p[0],dz=z-p[1],d=Math.max(0,Math.sqrt(dx*dx+dz*dz)-p[3]);if(d<bd)bd=d;const q=1/(d*d+2500),w=q*q;sw+=w;sy+=w*p[2];sk+=w*p[4];}
    const o=j*G.n+i;G.y[o]=sy/sw;G.d[o]=bd;G.k[o]=sk/sw;}}
const YVO={y:0,d:0,k:0};
function yvField(x,z){const G=YVG;if(!G.y)yvGrid();const u=clamp((x-G.x0)/G.s+.5,1,G.n-1.001),v=clamp((z-G.z0)/G.s+.5,1,G.m-1.001),i=Math.min(G.n-2,Math.floor(u)),j=Math.min(G.m-2,Math.floor(v)),f=u-i,g=v-j,a0=.5*(1-f)*(1-f),a2=.5*f*f,a1=1-a0-a2,b0=.5*(1-g)*(1-g),b2=.5*g*g,b1=1-b0-b2,k=j*G.n+i,p=k-G.n,q=k+G.n;
  const S=C=>b0*(a0*C[p-1]+a1*C[p]+a2*C[p+1])+b1*(a0*C[k-1]+a1*C[k]+a2*C[k+1])+b2*(a0*C[q-1]+a1*C[q]+a2*C[q+1]);YVO.y=S(G.y);YVO.d=S(G.d);YVO.k=S(G.k);return YVO;}
/* how much of the country here is this file's: it comes in over a kilometre, further back where the stream in the gorge by Chayun starts */
const yvW=(x,z)=>{const s=-35950-1300*smooth(1500,500,Math.abs(x-65300))-900*clamp(.5+gnoise(x/1300+9,z/2600)*1.1,0,1)*smooth(500,1300,Math.abs(x-67250));return smooth(s,s-1500,z)*smooth(56600,59500,x);};
function yvLand(x,z,h){const w=yvW(x,z);if(w<=0)return h;const F=yvField(x,z),n1=gnoise(x/1500+31,z/1500+7),n2=gnoise(x/420+3,z/420+8),n3=gnoise(x/130+5,z/130),n4=gnoise(x/41,z/41+8);
  /* the tops: ridges running into one another, and the great ones where they've been put */
  const wx=x+n1*260+n2*50,wz=z+gnoise(x/1500+60,z/1500)*260+n2*40,R=ridges(wx/2300+4.7,wz/2300+1.9);let M=980+820*R+130*n1;
  for(const[e,n,r,t]of YVM){const dx=wx-e*1000,dz=wz+n*1000,q=Math.sqrt(dx*dx+dz*dz)/r;if(q<1.6){const c=t*(1-.42*Math.pow(q,1.25))+(R-.5)*lerp(120,340,smooth(0,.7,q))*(r/900);if(c>M-60){const s=clamp((c-M+60)/120,0,1);M=lerp(M,Math.max(c,M),s);}}}
  M=Math.max(M,F.y+60);
  /* and how the sides go up to them: gently at the foot, then not */
  const sp=ridges(x/760+11,z/760+3),low=smooth(170,430,Math.hypot(x-67620,z+41830)),/* level where the lake runs out */d=Math.max(0,F.d*(1+.30*n2)+(34*n2+22*n1+9*n3)*low-40*(1-low)),up=F.k*(.55+.95*sp)*(d<140?d*d/280:d-70),t=up/(M-F.y),q=1-Math.exp(-1.25*t-.9*t*t*t);
  let H=F.y+(M-F.y)*q+smooth(20,200,d)*(26*n2+12*n3+4*n4)+(2.6*n2+1.9*n3+.6*n4);H=lerp(Math.min(H,707+1.6*n3+Math.max(0,x-67720)*.10),H,low);
  /* limestone comes in steps */{const a=smooth(120,300,d)*smooth(1500,1250,H)*smooth(.30,.62,vnoise(x/600+2,z/600));if(a>0){const s=78+18*n1,u=(H+22*n2)/s,f=u-Math.floor(u);H+=a*s*.62*(smooth(.52,.82,f)-f);}}
  return lerp(h,H,w);}
YVK.land=yvLand;

/* ---- level ground: added to YUSITES. The fronts look south unless it says ---- */
for(const[k,e,n,hw,hd,b,y,yaw]of[['pkcars',66.62,42.334,30,17,26,732,YUN],['pkview',67.596,41.702,12,12,12,710,YUS],['pkvillage',66.60,42.50,78,92,46,733,YUS],['pkhigh',62.62,44.74,26,22,34,1290,YUN],['pkeast',69.78,42.60,26,22,34,906,YUEA],['pksprings',64.42,43.61,15,11,24,1132,YUN],['pktemple',63.2,41.6,27,20,30,1330,YUN]]){const[x,z]=yuP(e,n);YUSITES[k]={x,z,y,hw,hd,b,yaw,park:true};}

/* ---- the water ---- */
/* the lake: m, metres in from its shore. The islet the pavilion stands on, and the spit the bridge goes from */
const YVL_={x:67330,z:-42630,rx:450,rz:575,y:700},YVISLE=[[67128,-42700,27,2.6],[66985,-42688,34,2.4],[67560,-42480,17,3],[67200,-43010,13,2.2]];
const YVF_={x:67370,z:-43205,hw:78,y:722.2};      /* the broad fall: the middle of its lip, half its length, and the water above it */
const YVLIP={x:67690,z:-41690,y:698.6};      /* where the lake goes over the edge into the gorge */
/* the streams, 12 m apart: into the shelf above the fall, and out of the lake to the lip */
const YVS_=[yuSpaced([[67.72,44.95],[67.62,44.6],[67.5,44.25],[67.46,43.9],[67.40,43.52]],12),yuSpaced([[67.52,42.14],[67.57,41.98],[67.64,41.85],[67.69,41.692]],12)];
YVS_[0].forEach((p,i,L)=>{const u=i/(L.length-1);p.y=lerp(822,YVF_.y+.05,1-Math.pow(1-u,1.7));p.hw=3.2+1.6*u;});YVS_[1].forEach((p,i,L)=>{const u=i/(L.length-1);p.y=lerp(YVL_.y,YVLIP.y,u*u);p.hw=lerp(13,8.5,smooth(0,.6,u));});
for(const L of YVS_)yuLine('beck',90,L);
/* the temple's rock: its middle, the shelf it stands on, and how high its two tops are */
const YVTEM={x:63250,z:-41018,y0:1398,y1:1566,c:27};
/* the pools at the hot springs: [x, z, across, the level of the water] */
const YVOOL=[[64560,-43760,17,1136.2],[64603,-43800,13,1137.6],[64640,-43842,20,1139.2],[64588,-43868,9,1140.4],[64680,-43905,12,1141.8],[64632,-43925,7,1142.6]];
const yvPoolR=(p,x,z)=>p[2]*(1+.16*Math.sin(Math.atan2(z-p[1],x-p[0])*2+p[0])+.09*Math.sin(Math.atan2(z-p[1],x-p[0])*3+p[1]));
function yvLakeM(x,z){const L=YVL_,dx=x-L.x,dz=z-L.z,r=Math.hypot(dx/L.rx,dz/L.rz);if(r>1.7)return-1e3;return(1-r)*L.rx+40*gnoise(x/260+2,z/260)+13*gnoise(x/85,z/85)+4*gnoise(x/28,z/28);}
/* Rose's bamboo: thick on both sides of the way in, up the mountains as far as it'll go, and halfway along the straight after the bends it gives way to the trees. 0 to 1.
   What's in it is in js/yu/yubamwood.js */
function yvBam(x,z){if(z>-35850||z<-41100||x<65000||x>69700)return 0;const n=-z+150*gnoise(x/170+3,z/170);return smooth(35950,36350,n)*smooth(40960,40480,n)*smooth(65000,65700,x)*smooth(69700,69000,x);}
/* two level places in it that nothing leads to: [x, z, how big, y] the hut, and the clearing. They aren't on YUSITES, because every rock up here is thrown down by the same dice and one more site would move them all */
const YVTUB=[];      /* hot tubs: here, because js/yu/yupark2.js asks before the houses are up */
const YVPAD=[[67325,-38500,8,565.4,9],[66545,-40210,15,786.6,16]];
let yvRaw=function(x,z,h){if(x<63000||x>69500)return h;
  for(const p of YVPAD){const d=Math.hypot(x-p[0],z-p[1]);if(d<p[2]+p[4]){h=lerp(h,p[3],smooth(p[2]+p[4],p[2],d));yuFine(d-p[2]-p[4]-4,1.4);YUF.lean*=smooth(0,14,d-p[2]);return h;}}
  /* the lake */
  {let m=yvLakeM(x,z),is=0;if(m>-160){
      /* the fall comes down on a straight front */{const F=YVF_,a=Math.abs(x-F.x),k=smooth(F.hw+60,F.hw+8,a),f=z-F.z;if(k>0&&f<260)m=lerp(m,f>0?Math.max(m,Math.min(f*1.4,30)):Math.min(-3,f),k);}
      for(const i of YVISLE){const q=i[2]-Math.hypot(x-i[0],z-i[1])*(1+.16*gnoise(x/24,z/24));if(q>-50&&m>-20){if(m>0||q>0)m=Math.min(Math.max(m,-20),-q);if(q>0)is=Math.max(is,i[3]*smooth(0,i[2]*.55,q));}}
      YUF.lake=Math.max(YUF.lake,m);
      h=m>0?YVL_.y-Math.min(9,.08+.12*m):is?YVL_.y+.5+is:lerp(YVL_.y+.12-.10*m,Math.max(h,YVL_.y+1.6),smooth(-6,-95,m));if(m>-26&&m<34)yuFine(-1-Math.min(m+26,24)*.55,1.2);else if(m<0&&m>-52)yuFine(-27-m,1.2);if(m>-6)YUF.lean=0;YUF.wet=Math.max(YUF.wet,smooth(-22,-3,m));}}
  /* the shelf behind the broad fall: a shallow pool with a straight stone edge */
  {const F=YVF_,a=Math.abs(x-F.x),b=F.z-z;if(b>-1&&b<230&&a<190){const e=Math.max((a-F.hw-14*smooth(0,40,b))/60,(b-120)/90),n=gnoise(x/22,z/22);const pool=F.y-.55-.5*n*smooth(3,14,b),t=smooth(-.05,.55,e+.12*n);h=lerp(pool,Math.max(h,F.y+1.2),t);yuFine(b<150&&a<150?-1:12,1.4);YUF.lean=Math.min(YUF.lean,t);YUF.wet=Math.max(YUF.wet,1-t);}}
  /* the end of the gorge: a wall of rock with the lake behind it */
  {const L=YVLIP,dx=x-L.x,dz=z-L.z,d=Math.hypot(dx,dz*.9);if(d<430&&dz>-190){const e=dz+16*gnoise(x/60,3.3)-.0016*dx*dx,k=smooth(430,300,d)*smooth(-190,-148,dz);
      if(e<=0){const top=L.y+4+.05*Math.max(0,Math.abs(dx)-20)+4*gnoise(x/33,z/33)*smooth(20,50,Math.abs(dx)),q=lerp(top,Math.max(h,top),smooth(-60,-190,e));h=lerp(h,Math.max(q,Math.min(h,top+30*smooth(130,220,Math.abs(dx)))),k);}
      else{const c=L.y+2-205*smooth(0,34,e)+18*gnoise(x/26,z/26)*smooth(5,20,e)+Math.max(0,Math.abs(dx)-46)*.62,q=Math.max(496.4,lerp(Math.min(h,c),Math.max(h,c),smooth(120,215,Math.abs(dx))));h=lerp(h,q,k*smooth(430,60,e));}
      yuFine(e<=-30?-31-e:e>=70?e-71:-1,lerp(2.2,34,smooth(-26,-8,e)*smooth(66,34,e)*smooth(330,200,d)));}}
  const l=YULG.get(yuLk(x,z));if(l)for(const e of l){if(e.L.k!=='beck')continue;const q=yuNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i],d=q.d,y=lerp(a.y,b.y,q.t),hw=lerp(a.hw,b.hw,q.t),W=clamp(Math.abs(h-y)*1.5,10,60),ok=z<YVLIP.z+3&&!(e.L.pts===YVS_[0]&&z>YVF_.z-60);if(ok&&d<hw+40)yuFine(d-hw-14,clamp(1.5*(h-y),1.4,15));if(d<hw+W&&ok){const t=d<hw?y-.7:lerp(y+.35,h,smooth(hw,hw+W,d));h=d<hw?t:d<hw+1.5?lerp(y-.7,t,(d-hw)/1.5):t;YUF.lean=Math.min(YUF.lean,smooth(hw+1,hw+12,d));YUF.wet=Math.max(YUF.wet,smooth(hw+10,hw+1,d));}}
  /* the green cone the temple's rock stands on, flat on top */
  if(x<63450){const T=YVTEM,dx=x-T.x,dz=z-T.z,d=Math.hypot(dx*.86,dz);if(d<170){const c=T.y0-Math.max(0,d-64)*.70+3*gnoise(x/30,z/30)*smooth(66,90,d);h=lerp(h,Math.max(h,c),smooth(170,150,d));if(d<64)h=lerp(h,T.y0,smooth(70,60,d));yuFine(d-128,1.6);}}
  if(x<64900&&x>64400&&z>-44100&&z<-43600)for(const p of YVOOL){const q=Math.hypot(x-p[0],z-p[1])-yvPoolR(p,x,z);if(q<26){h=q<0?p[3]-.12-.95*smooth(0,-3.2,q):lerp(p[3]+.16,h,smooth(1,26,q));yuFine(q-8,1.3);YUF.lean=0;YUF.wet=Math.max(YUF.wet,smooth(5,0,q));}}
  return h;};
/* the little dale from the road to the hot springs, cut through what was a hill fifty metres high: [x, z, height of its floor]. It only takes away, so whatever's lower stays as it was */
const YVDALE=[[64300,-43338,1127],[64338,-43408,1129.6],[64378,-43490,1131.2],[64418,-43590,1132.4],[64462,-43668,1134.6],[64508,-43724,1136],[64560,-43760,1136.6]];
{const f=yvRaw;yvRaw=function(x,z,h){h=f(x,z,h);if(x>64190&&x<64640&&z<-43240&&z>-43850){let bd=1e9,y=0;for(let i=1;i<YVDALE.length;i++){const a=YVDALE[i-1],b=YVDALE[i],q=segDist(x,z,a,b);if(q.d<bd){bd=q.d;y=lerp(a[2],b[2],q.t);}}
   const d=Math.max(0,bd-9-3*gnoise(x/31,z/31)),q=y+(d<15?d*d*.030:.9*d-6.75)+.25*gnoise(x/9,z/9)*smooth(0,6,d)+3.2*gnoise(x/26,z/26)*smooth(6,34,d);if(q<h){h=q;YUF.lean*=smooth(0,14,d);}yuFine(bd-48,2);}return h;};}
YVK.raw=(x,z,h)=>yvRaw(x,z,h);
YVK.water=(x,z)=>{if(x<64400||x>68100)return null;if(x<64900){for(const p of YVOOL)if(Math.hypot(x-p[0],z-p[1])<yvPoolR(p,x,z)+.3)return p[3];return null;}
  /* the pool behind the fall is a good bit wider than the fall is */if(Math.abs(x-YVF_.x)<188&&z<YVF_.z&&z>YVF_.z-226&&yuRaw(x,z)<YVF_.y)return YVF_.y;
  const l=YULG.get(yuLk(x,z));if(l)for(const e of l)if(e.L.k==='beck'&&z<YVLIP.z){const q=yuNear(e,x,z),P=e.L.pts,a=P[q.i-1],b=P[q.i];if(q.d<lerp(a.hw,b.hw,q.t)+.6)return lerp(a.y,b.y,q.t);}
  if(Math.abs(x-YVL_.x)<720&&Math.abs(z-YVL_.z)<760){yuRaw(x,z);if(YUF.lake>0)return YVL_.y;}return null;};
/* ==ROADS== */

/* ---- the roads. They go on the end of Yunhai's, so nobody else's moves. No traffic: whoever's here came on purpose ---- */
const YVR=new Set(['Y5','Lip Lane','Snowfoot Lane','Lakeside Walk','Pilgrims\' Path','Gate Lane','Lookout Path']);
YULINESR.push(
  ['Y5','b',[[66.90,33.885],[67.0,33.98],[67.15,34.16],[67.25,34.4],[67.24,34.72],[67.13,35.05],[67.045,35.4],[67.09,35.75],[67.24,36.12],[67.36,36.55],[67.42,37.0],[67.46,37.5],[67.48,38.0],[67.46,38.40],[67.42,38.66],[67.29,38.84],[67.05,38.915],[66.78,38.96],[66.675,38.985],[66.640,39.03],[66.680,39.075],[66.80,39.095],[67.0,39.11],[67.18,39.13],[67.228,39.178],[67.18,39.226],[67.0,39.236],[66.80,39.244],[66.690,39.262],[66.652,39.31],[66.692,39.358],[66.80,39.374],[67.0,39.384],[67.165,39.40],[67.212,39.448],[67.165,39.496],[67.0,39.51],[66.80,39.525],[66.675,39.585],[66.622,39.72],[66.635,39.92],[66.73,40.13],[66.86,40.4],[66.96,40.68],[67.0,40.97],[66.98,41.25],[66.9,41.56],[66.77,41.9],[66.62,42.18],[66.32,42.34],[66.08,42.62],[65.97,42.95],[66.02,43.24],[66.24,43.46],[66.38,43.70],[66.30,43.92],[66.05,43.99],[65.74,43.9],[65.38,43.66],[65.04,43.33],[64.86,43.0],[64.64,42.80],[64.40,42.82],[64.25,43.04],[64.28,43.34],[64.17,43.52],[63.92,43.42],[63.66,43.16],[63.55,42.76],[63.34,42.40],[63.32,42.0],[63.22,41.75],[63.2,41.62]],50,'q'],
  ['Lip Lane','lane',[[66.885,41.615],[67.08,41.66],[67.32,41.76],[67.50,41.875],[67.62,41.89],[67.76,41.90],[68.0,41.96],[68.28,42.18],[68.5,42.44],[68.72,42.52],[68.98,42.43],[69.28,42.36],[69.55,42.47],[69.70,42.555],[69.742,42.586],[69.760,42.5975],[69.7725,42.5985]]/* round the tree by the gate, not into it */,30,'q'],
  ['Snowfoot Lane','lane',[[64.16,43.525],[64.0,43.72],[63.82,44.0],[63.52,44.2],[63.2,44.40],[62.9,44.6],[62.71,44.70],[62.676,44.717],[62.655,44.7255]],30,'q'],
  ['Gate Lane','lane',[[66.5925,42.2035],[66.604,42.25],[66.616,42.30],[66.62,42.3185]],20,'q'],
  ['Lookout Path','yupath',[[67.5448,41.8835],[67.556,41.84],[67.582,41.78],[67.596,41.716]],10,'q'],
  ['Lakeside Walk','yupath',[[66.6785,42.492],[66.684,42.4925],[66.73,42.512],[66.78,42.56],[66.838,42.616],[66.857,42.638],[66.856,42.664],[66.84,42.70],[66.80,42.80],[66.82,43.0],[66.95,43.18],[67.10,43.29],[67.205,43.30]],10,'q'],
  ['Pilgrims\' Path','yupath',[[63.196,41.5795],[63.165,41.47],[63.235,41.34],[63.205,41.235],[63.225,41.165],[63.295,41.148],[63.325,41.128],[63.295,41.117],[63.21,41.127],[63.172,41.108],[63.19,41.093],[63.235,41.092],[63.262,41.086]],10,'q']);

/* ---- the stone peaks up here, in the gorge and round the lake: more of the same five shapes (YUPEAK) ---- */
YVK.peaks=()=>{for(let i=YUPEAK.length-1;i>=0;i--){const p=YUPEAK[i];if(p.z<-33000&&yuEdge(p.x,p.z)<p.r+14)YUPEAK.splice(i,1);}
  const r=mulberry(41141),sees=(x,z,R)=>{for(let a=0;a<10;a++){const X=x+Math.cos(a*.628)*(R+22),Z=z+Math.sin(a*.628)*(R+22);if(yuEdge(X,Z)<18||yuWater(X,Z)!==null)return false;}if(yuEdge(x,z)<R+20||yuWater(x,z)!==null||yuSiteAt(x,z,R+34))return false;return YUPEAK.every(p=>Math.hypot(p.x-x,p.z-z)>(p.r+R)*.66);};
  const put=(x,z,R,h)=>{const y=Math.min(...[0,1,2,3].map(b=>yuRaw(x+Math.cos(b*1.57)*R*.8,z+Math.sin(b*1.57)*R*.8)));YUPEAK.push({x,z,y,r:R,h,v:Math.floor(r()*5),rot:r()*6.2832,pk:true});yuFoot(YUPEAK[YUPEAK.length-1]);};
  /* [line, how many, how near, how far] */
  for(const[k,n,a,b,R0,R1]of[[0,46,70,520,34,70],[1,20,90,420,28,56],[2,14,110,420,26,54],[5,16,520,1000,34,66],[8,10,120,420,26,52],[9,10,130,460,28,56],[11,14,190,520,24,40],[12,22,60,420,32,64]]){const V=YVV[k];if(!V)continue;let c=0;for(let t=0;t<900&&c<n;t++){const P=V[2],i=1+Math.floor(r()*(P.length-1)),u=r(),e=lerp(P[i-1][0],P[i][0],u)*1000,z=-lerp(P[i-1][1],P[i][1],u)*1000,q=r()*6.2832,d=a+(b-a)*Math.pow(r(),1.4),x=e+Math.cos(q)*d,zz=z+Math.sin(q)*d,R=R0+(R1-R0)*r()*r();const F=yvField(x,zz);if(zz>-36500||F.d>640||Math.hypot(x-YVTEM.x,zz-YVTEM.z)<R+175||Math.abs(x-63230)<R+95&&zz<-41000&&zz>-41700||!sees(x,zz,R))continue;put(x,zz,R,R*(2.6+r()*2.3)+30);c++;}}
  /* now the rocks are down, the springs can have their car park where it's wanted: beside the road. (While they were being thrown it was where it used to be, or every one of them would have landed somewhere else) */
  Object.assign(YUSITES.pksprings,{x:64303,z:-43330,y:1127.1,hw:13,hd:9,b:15});};

/* mist in the valleys comes and goes all day here: a slow sum of the shared clock, thick for a few minutes, then gone for a few. 0 to 1 */
const YVMF={v:null};      /* a number here holds it still, for pictures */
const yvMist=(x,z)=>{if(YVMF.v!==null)return YVMF.v;const t=clockS();return smooth(-37200,-39000,z)*.86*smooth(.12,.62,.5*Math.sin(t/171+x/9000)+.34*Math.sin(t/67+1.3)+.2*Math.sin(t/431+4));};
/* The sky goes on the screen before the far hills do. It went on after them, and it's a ball 3200 m across the middle, so it covered everything further off than that, in every country */


/* ---- have you been? Until you have, every map has nothing but mist up there, and nobody lists what's for sale in it. Once is enough: lm-ygone, which the launcher reads too ---- */
const YVSEEN={on:false};try{YVSEEN.on=localStorage.getItem('lm-ygone')==='1';}catch(_){}
const ypSeen=()=>YVSEEN.on;
/* names that are only ever said inside the game: tools/launcher/wiki.py leaves out whatever has one of them in it */
const YPWORDS=/Hidden Peaks|Soranae|Two Minds|One Mind|Faces Away|Snow at the Door|Seven Kettles|Nine Curtains|Grandmothers|Kingfisher Lake|Echo Gorge|Lip Lane|Snowfoot/;
const yvHid=h=>!!h.pk&&!YVSEEN.on,yvHush=(x,z)=>!YVSEEN.on&&z<-36250&&x>56000&&x<76100;

const yvHidR=r=>!!r.still&&!YVSEEN.on;
const yvNames=()=>YVSEEN.on?[['Kingfisher Lake',67330,-42500],['The Grandmothers',67200,-45700],['The Nine Curtains',67900,-43250],['Echo Gorge',68350,-39300],['The Seven Kettles',64900,-44000]]:[];
/* soft white, heaped up, over everything north of the last valley. Drawn over the ground and the water and under whatever roads there are */
function yvMapMist(g,T,sc){if(YVSEEN.on)return;const r=mulberry(1212);g.save();for(let k=0;k<3;k++)for(let i=0;i<64;i++){const u=r()*6.283,w0=Math.sqrt(r()),x=66300+Math.cos(u)*w0*6900,z=-42300+Math.sin(u)*w0*4700,R=(1500+r()*1500)*(1-k*.18),[a,b]=T(x,z-R*.1),q=Math.max(2,R/sc),e=smooth(-36600,-38600,z+R*.55)*(k===2?.55:.8);if(e<.03)continue;const c=g.createRadialGradient(a,b,0,a,b,q),w=k===2?'255,255,255':k?'240,243,242':'226,232,232';c.addColorStop(0,'rgba('+w+','+e+')');c.addColorStop(.55,'rgba('+w+','+e*.75+')');c.addColorStop(1,'rgba('+w+',0)');g.fillStyle=c;g.beginPath();g.arc(a,b,q,0,7);g.fill();}
  /* but there's no missing where the road goes in: the first few kilometres, thinning out */const Y=ROADS.find(r=>r.name==='Y5');if(Y){const L=Y.pts.filter(p=>p.s<4200);g.lineCap='round';for(const[c,w]of[['#5a4632',6],['#f6e7b8',3.4]]){g.strokeStyle=c;g.lineWidth=w;for(let i=2;i<L.length;i+=2){g.globalAlpha=1-smooth(1800,4200,L[i].s);const[a,b]=T(L[i-2].x,L[i-2].z),[u,v]=T(L[i].x,L[i].z);g.beginPath();g.moveTo(a,b);g.lineTo(u,v);g.stroke();}}g.globalAlpha=1;}g.restore();}
{const f=yuMapWater;yuMapWater=function(g,T,sc){f(g,T,sc);if(YVSEEN.on){g.fillStyle='#3fb5b8';const l=YVL_,[a,b]=T(l.x,l.z);g.beginPath();g.ellipse(a,b,l.rx*.95/sc,l.rz*.95/sc,0,0,7);g.fill();if(sc<20){g.strokeStyle='#3fb5b8';for(const L of YVS_){g.lineWidth=Math.max(1,16/sc);g.beginPath();L.forEach((p,i)=>{const[u,v]=T(p.x,p.z);i?g.lineTo(u,v):g.moveTo(u,v);});g.stroke();}for(const p of YVOOL){const[u,v]=T(p[0],p[1]);g.beginPath();g.arc(u,v,Math.max(1,p[2]/sc),0,7);g.fill();}g.fillStyle='rgba(120,116,106,.9)';const[u,v]=T(YVTEM.x,YVTEM.z);g.beginPath();g.ellipse(u,v,48/sc,24/sc,0,0,7);g.fill();}}yvMapMist(g,T,sc);};}
/* somewhere to go, once you know it's there */
{const f=yuPlaces;yuPlaces=function(add,way){f(add,way);if(!YVSEEN.on)return;for(const[k,n,x,z,y]of[['pkcars','Soranae, the old village'],['pktemple','The Temple of Two Minds'],['pksprings','The Seven Kettles (hot springs)'],['pkview','Echo Gorge lookout'],['','The Nine Curtains and Kingfisher Lake',66620,-42334,732],['','The Hidden Peaks, the way in',67240,-36120,505]]){const s=k?YUSITES[k]:{x,z,y};add('trail',n,s.x,s.z,way(n,'trail',s.x,s.z,s.y));}};}
/* the first time you ride in */
function yvSeen(){if(YVSEEN.on)return;YVSEEN.on=true;try{localStorage.setItem('lm-ygone','1');}catch(_){}for(const r of ROADS)if(r.bb0){r.bb=r.bb0;r.bb0=null;}_plc=null;homesChanged();if(typeof FM!=='undefined'){FM.bk='';FM.dirty=true;}if(typeof PAP!=='undefined')PAP.key='';
  toast('The Hidden Peaks','The mist on your map has lifted. It does that, for people who come and look');HINT.t=7;note('Maps','The Hidden Peaks are on your map now');}

/* ---- two houses and a room, at the very end of HOMES (js/homes.js) and of DMLK. The rooms are in js/yu/yupark5.js ---- */
const YVHOMES=[
  {k:'pkeast',b:'pkeast',lv:0,land:'yunhai',pk:1,name:'The House That Faces Away',where:'Lip Lane, the Hidden Peaks',price:21000,wall:0,about:'Over the bridge, through a gap and into a valley with nobody else in it. Golden woods, a stream, a hot bath under the maples, and not one other roof, however hard you look'},
  {k:'pkhigh',b:'pkhigh',lv:0,land:'yunhai',pk:1,name:'Snow at the Door',where:'Snowfoot Lane, the Hidden Peaks',price:26500,wall:3,about:'As high as the road goes, and then a bit. A hearth, a deep tub of hot water out in the snow, and the Grandmothers filling every window. All of it timber, with three horses next door. The post comes in spring'},
  {k:'pkcell',b:'pkcell',lv:0,land:'yunhai',pk:1,name:'A Room of One Mind',where:'The Temple of Two Minds',price:4800,wall:0,about:'A room, a lamp, a quilt and a kettle, on top of a rock you have to walk up. Bring less than you think. Then take half of that back down'}];
DMLK.push('pkeast','pkhigh','pkcell');
/* the stable beside Snow at the Door, in its own metres: u along the front of it (the house is at the + end), v out from the front, where the paddock is. js/horses.js has the horses (HSITE.snow), js/yu/yusnow.js puts it up */
const SNF=(()=>{const a=195*Math.PI/180,ox=Math.sin(a),oz=Math.cos(a),rx=oz,rz=-ox,hx=62620,hz=-44740,U=-19,V=6.4,x=hx+U*rx+V*ox,z=hz+U*rz+V*oz;return{x,z,ox,oz,rx,rz,rot:a,R:6,U,V,y:1290.02,W:(u,v)=>[x+u*rx+v*ox,z+u*rz+v*oz],L:(X,Z)=>[(X-x)*rx+(Z-z)*rz,(X-x)*ox+(Z-z)*oz],T:null};})();
/* as in YUHOUSE_: name, middle, height, which way the front looks (0 south, 90 east, 180 north), where the bike goes, half sizes, the spot the GPS goes to, ridden up to from behind */
const YVHOUSE=[['pkeast',69790,-42600,906,60,[-13.4,-9.4,-8.4,-2.6],17,13,[-11.4,-12.5],1],['pkhigh',62620,-44740,1290,195,[-13.4,-9.4,-8.4,-2.6],17,13,[-11.4,-12.5],1],['pkcell',YVTEM.x-YVTEM.c-11.2,YVTEM.z-4.6,YVTEM.y1,90,null,5,5,[0,6]]];
{const was=yuLifePlots;yuLifePlots=function(){was();for(const[k,x,z,y,deg,shed,hw,hd,f,rear]of YVHOUSE){const a=deg*Math.PI/180,ox=Math.sin(a),oz=Math.cos(a),name=YVHOMES.find(h=>h.k===k).name,s=DMHOUSE[k]={k,name,x,z,ox,oz,rx:oz,rz:-ox,y:y+.02,shed,hw,hd,levels:[],dm:true,yu:true,by:rear?Math.atan2(ox,oz):undefined,front:{x:0,z:0}};
  s.front.x=x+f[0]*s.rx+f[1]*s.ox;s.front.z=z+f[0]*s.rz+f[1]*s.oz;if(!shed)continue;SHELL_REQ.push({x,z,ox,oz,y:s.y,type:'home',home:k,name,drv:4});YARDS.push({x,z,r:Math.max(hw,hd)+2,home:1},{x:s.front.x,z:s.front.z,r:7,home:1});plotTake(x,z,Math.max(hw,hd)+1);}};}

/* trodden earth inside the village wall and where people park */
YVK.colour=(x,z,h,C)=>{const bm=yvBam(x,z);/* from across the valley you see the tops of it, not what's lying underneath */if(bm>0){/* under them moss, with last year's leaves on it */const d=yvField(x,z).d;const n=smooth(.42,.66,vnoise(x/11+5,z/11));_yuc.setRGB(lerp(.17,.33,n),lerp(.245,.29,n),lerp(.085,.135,n));C.lerp(_yuc,bm*.86*smooth(1240,1100,h));_yuc.setRGB(.235,.315,.095).multiplyScalar(.82+.36*vnoise(x/38,z/38));C.lerp(_yuc,bm*.92*smooth(70,230,d)*smooth(1240,1100,h));}if(h>1240){_yuc.setRGB(1.15,1.2,1.28);C.lerp(_yuc,smooth(1240,1560,h+70*gnoise(x/210,z/210)));}
  for(const[k,m]of[['pkvillage',4],['pkcars',3],['pksprings',2],['pkview',2]]){const q=YUSITES[k],d=Math.max(Math.abs(x-q.x)-q.hw,Math.abs(z-q.z)-q.hd);if(d<m+6){_yuc.setRGB(.455,.365,.245).multiplyScalar(.86+.28*vnoise(x/9,z/9));C.lerp(_yuc,smooth(m+6,m-2,d)*(k==='pkvillage'?.62+.38*smooth(.62,.45,vnoise(x/17+3,z/17)):1));}}};

/* ---- the hut in the bamboo: somewhere to wake up that isn't a hotel and isn't for sale. Its inside is all one side open to the trees (js/yu/yubamwood.js) ---- */
const YVHUT={x:67325,z:-38500,yaw:1.25,y:565.4};
const yvHutW=(u,v)=>{const c=Math.cos(YVHUT.yaw),s=Math.sin(YVHUT.yaw);return[YVHUT.x+u*c+v*s,YVHUT.z-u*s+v*c];};
/* no way in for a bike, so it waits on the verge */
function yvHutBay(){const R=ROADS.find(r=>r.name==='Y5');let b=null,bd=1e9;for(let s=0;s<R.len;s+=10){const p=roadAlong(R,s),d=Math.hypot(p.x-YVHUT.x,p.z-YVHUT.z)+(p.z<-38560?200:0);if(d<bd){bd=d;b=p;}}const o=R.half*.55;return{x:b.x-b.tz*o,z:b.z+b.tx*o,y:b.y,yaw:Math.atan2(-b.tx,-b.tz)};}
function yvHutIn(){const b=yvHutBay();MSG.later=null;P.room=0;if(P.job&&P.job.at==='hand')P.job.at=P.job.going?'bike':'bay';AB.bike=AB.foot=-1;P.v=P.rev=P.revHold=P.steer=P.lean=0;P.limiter=0;P.idx=-1;P.shake=P.crashT=0;P.fuel=Math.max(P.fuel,25);P.dmg=Math.min(P.dmg||0,88);
  P.pos.set(b.x,surfaceH(b.x,b.z,b.y),b.z);P.yaw=b.yaw;Object.assign(DRY,{x:b.x,z:b.z,yaw:b.yaw,nx:b.x,nz:b.z,nyaw:b.yaw,t:.7});P.foot=true;P.inside=null;[FT.x,FT.z]=yvHutW(.5,.1);FT.y=surfaceH(FT.x,FT.z);FT.yaw=YVHUT.yaw+Math.PI;FT.pitch=-.03;FT.stair=FT.lx=FT.lz=undefined;lookYaw=lookPitch=0;trafficFill=true;P.warm=100;return true;}
