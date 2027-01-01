/* ---------- Altanuur: the wild north ----------
   Rose's. Everything behind the ridge north of the yurt, to the edge of the country, and over the border as far as the Hidden Peaks: mountains, lakes, forests and
   the Great White One, which is the highest there is on this side of the sea. Nobody lives there and nobody ever has. No posts, no steps, no signs, and nobody
   walking about in it: keep it that way. Only sums here; what's drawn is in js/alnorthland.js.
   Both countries ask anLand for their ground up here, so it's the same on either side of the border and there's no fence across it.
     anW(x,z)        how much of the ground is this file's, 0 to 1
     anLand(x,z,h)   the ground, given what it would have been
     ANL             the lakes: {x,z,rx,rz,y}. anLakeM(L,x,z): metres in from the shore
     anWater(x,z)    a lake's level, or null
     ANPEAK          the top of it. ANSPINE the long ridge you can walk up */
const ANPEAK={x:50400,z:-44400,y:3412};
/* valley floors: [how wide, how quickly the sides go up, [[east, north, height]..]], as in yupark.js */
const ANV=[
  /* the way through, from the grass to the Hidden Peaks */
  [75,.62,[[51.75,36.9,1300],[52.05,37.7,1352],[52.7,38.5,1420],[53.05,39.3,1478],[53.55,40.0,1528],[54.15,40.62,1546],[54.85,41.15,1560],[55.55,41.75,1592],[56.25,42.05,1560],[57.0,42.2,1482],[57.9,41.95,1392],[58.8,41.5,1312],[59.7,41.3,1262],[60.5,41.4,1290],[61.2,41.52,1322],[61.75,41.62,1282],[62.2,41.62,1225],[62.55,41.52,1160]]],
  /* round the lake on the side you come from, and along the far shore to the foot of the ridge */
  [34,.60,[[53.45,39.86,1516],[53.72,40.18,1540],[54.12,40.27,1548],[54.5,40.36,1548],[54.68,40.6,1548],[54.72,40.9,1550],[54.9,41.17,1562]]],
  [26,.62,[[54.9,41.17,1562],[54.5,41.1,1553],[54.2,41.1,1583],[54.02,41.2,1648]]],
  /* the lakes in the middle */
  [120,.55,[[45.2,40.3,1690],[46.3,41.0,1640],[47.4,41.55,1596],[48.4,41.0,1578],[49.5,40.5,1540],[50.6,39.7,1492],[51.6,38.9,1446],[52.5,38.4,1412]]],
  /* round the back of the mountain */
  [110,.70,[[44.2,43.5,1770],[46.0,44.6,1792],[47.2,45.5,1752],[48.6,46.3,1800],[50.2,46.9,1835],[51.9,46.6,1800],[53.5,45.9,1742],[54.7,44.9,1704],[55.4,43.8,1668],[55.9,42.6,1600],[56.25,42.05,1560]]],
  /* the far north west, that you see from nowhere but the top */
  [140,.55,[[30.5,42.9,1310],[33.0,43.5,1420],[36.0,43.3,1498],[38.8,43.8,1590],[41.5,43.1,1650],[44.2,43.5,1770]]],
  [70,.75,[[57.9,41.95,1392],[58.3,43.0,1480],[58.2,44.2,1600],[58.9,45.2,1700]]]];
/* mountains where they're wanted: [east, north, how far across, how high]. The long row at the back is what stands between the summit and the sea */
const ANM=[[44.2,41.9,1100,2480],[46.0,42.7,900,2380],[48.6,42.5,800,2360],[47.9,39.6,800,2120],[49.3,39.0,700,1980],[51.2,40.4,800,2210],[50.1,41.6,800,2420],[54.6,39.5,700,2080],[55.3,40.5,700,2230],[54.8,43.2,900,2560],[56.9,43.6,1000,2620],[56.9,40.9,700,2080],[58.3,40.5,800,2010],[59.9,42.8,900,2280],[59.6,44.5,900,2420],[60.4,40.3,700,1850],
  [45.2,46.6,1200,2700],[40,45.4,1300,2500],[35,45.6,1300,2350],[37.4,41.8,1000,2200],[34.2,41.9,1000,2050],[41.2,41.6,900,2380],
  ...[30,32.4,34.8,37.2,39.6,42].map((e,i)=>[e+.6*Math.sin(i*3.3),48.3+.6*Math.sin(i*2.1),1300+500*hash2(i,9),2350+70*i+160*Math.sin(i*5)]),
  ...[44,45.6,47.2,48.8,50.4,52,53.6,55.2,56.8,58.4,60,61.6].map((e,i)=>[e+.45*Math.sin(i*4.1),48.55+.55*Math.sin(i*1.9),1150+420*hash2(i,7),2760+230*Math.sin(i*2.7)])];
/* the ridge: [east, north, height]. It's the one way up that isn't straight up */
const ANSPINE=[[50.4,44.4,3412],[50.93,44.28,3262],[51.48,43.96,3052],[52.1,43.92,2846],[52.66,43.56,2624],[52.96,43.0,2406],[52.92,42.4,2196],[53.25,41.9,1994],[53.75,41.6,1796],[54.02,41.2,1624],[54.28,41.095,1556]];
const ANL=[{x:54150,z:-40620,rx:400,rz:280,y:1546},{x:47400,z:-41550,rx:560,rz:330,y:1596},{x:47200,z:-45500,rx:420,rz:300,y:1752},{x:53500,z:-45900,rx:480,rz:280,y:1742},{x:36000,z:-43300,rx:640,rz:380,y:1498},{x:41500,z:-43100,rx:460,rz:300,y:1650},{x:53030,z:-38960,rx:110,rz:80,y:1448},{x:57040,z:-42280,rx:150,rz:90,y:1480}];
const ANG={x0:28000,z0:-51600,s:125,n:280,m:126,y:null,d:null,k:null},ANO={y:0,d:0,k:0};
function anGrid(){const G=ANG,L=[];G.y=new Float32Array(G.n*G.m);G.d=new Float32Array(G.n*G.m);G.k=new Float32Array(G.n*G.m);
  for(const[w,k,P]of ANV)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])*1000,n=Math.max(1,Math.round(l/130));for(let q=i>1?1:0;q<=n;q++)L.push([lerp(a[0],b[0],q/n)*1000,-lerp(a[1],b[1],q/n)*1000,lerp(a[2],b[2],q/n),w,k]);}
  /* a lake lies level, and so does the valley round it */for(const p of L)for(const q of ANL)p[2]=lerp(p[2],q.y+2.5,smooth(2.1,1.3,Math.hypot((p[0]-q.x)/Math.max(q.rx,q.rz),(p[1]-q.z)/Math.max(q.rx,q.rz))));
  for(let j=0;j<G.m;j++)for(let i=0;i<G.n;i++){const x=G.x0+i*G.s,z=G.z0+j*G.s;let sw=0,sy=0,sk=0,bd=1e9;for(const p of L){const dx=x-p[0],dz=z-p[1],d=Math.max(0,Math.sqrt(dx*dx+dz*dz)-p[3]);if(d<bd)bd=d;const q=1/(d*d+2500),w=q*q;sw+=w;sy+=w*p[2];sk+=w*p[4];}
    const o=j*G.n+i;G.y[o]=sy/sw;G.d[o]=bd;G.k[o]=sk/sw;}}
function anField(x,z){const G=ANG;if(!G.y)anGrid();const u=clamp((x-G.x0)/G.s+.5,1,G.n-1.001),v=clamp((z-G.z0)/G.s+.5,1,G.m-1.001),i=Math.min(G.n-2,Math.floor(u)),j=Math.min(G.m-2,Math.floor(v)),f=u-i,g=v-j,a0=.5*(1-f)*(1-f),a2=.5*f*f,a1=1-a0-a2,b0=.5*(1-g)*(1-g),b2=.5*g*g,b1=1-b0-b2,k=j*G.n+i,p=k-G.n,q=k+G.n;
  const S=C=>b0*(a0*C[p-1]+a1*C[p]+a2*C[p+1])+b1*(a0*C[k-1]+a1*C[k]+a2*C[k+1])+b2*(a0*C[q-1]+a1*C[q]+a2*C[q+1]);ANO.y=S(G.y);ANO.d=S(G.d);ANO.k=S(G.k);return ANO;}
function anW(x,z){if(z>-36400||x<29000||x>62700)return 0;const n=420*gnoise(x/1300+9,z/1300+3),a=smooth(44900,47300,x+n)*smooth(-37000,-38700,z+n),b=smooth(-41000,-42800,z+n);return Math.max(a,b)*smooth(29200,31200,x)*(1-smooth(60500,61900,x-800*smooth(560,300,Math.abs(z+41550))/* it keeps to the way through for longer */));}
const anLakeM=(L,x,z)=>{const r=Math.hypot((x-L.x)/L.rx,(z-L.z)/L.rz);return r>2.6?-1e3:(1-r)*L.rz+L.rz*.10*gnoise(x/(L.rz*.45)+L.x,z/(L.rz*.45))+Math.min(9,L.rz*.04)*gnoise(x/46,z/46+L.x);};
/* how far to the ridge, and how high it is there */
const _ans={d:0,y:0,s:0};function anSpine(x,z){let bd=1e18;if(x<49000||x>55600||z<-45900||z>-39700){_ans.d=1e9;return _ans;}for(let i=1;i<ANSPINE.length;i++){const a=ANSPINE[i-1],b=ANSPINE[i],ax=a[0]*1000,az=-a[1]*1000,dx=b[0]*1000-ax,dz=-b[1]*1000-az;let t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const ex=x-ax-t*dx,ez=z-az-t*dz,q=ex*ex+ez*ez;if(q<bd){bd=q;_ans.y=lerp(a[2],b[2],t);_ans.s=i-1+t;}}_ans.d=Math.sqrt(bd);return _ans;}
function anLand(x,z,h){const w=anW(x,z);if(w<=0)return h;const F=anField(x,z),n1=gnoise(x/1500+71,z/1500+17),n2=gnoise(x/420+13,z/420+8),n3=gnoise(x/130+5,z/130+6),n4=gnoise(x/41+2,z/41+8);
  /* the tops: ridges running into one another, lower at the front, and the ones that have been put there */
  const wx=x+n1*280+n2*55,wz=z+gnoise(x/1500+90,z/1500)*280+n2*45,R=ridges(wx/2500+8.7,wz/2500+3.9),f=smooth(-37300,-40300,z);let M=lerp(1420,1760,f)+lerp(330,760,f)*R+130*n1;
  for(const[e,n,r,t]of ANM){const dx=wx-e*1000,dz=wz+n*1000;if(Math.abs(dx)>r*1.6||Math.abs(dz)>r*1.6)continue;const q=Math.sqrt(dx*dx+dz*dz)/r;if(q<1.6){const c=t*(1-.40*Math.pow(q,1.2))+((R-.5)*lerp(190,560,smooth(0,.6,q))+(ridges(x/900+e,z/900+n)-.45)*lerp(60,210,smooth(0,.5,q)))*(r/1000);if(c>M-70){const s=clamp((c-M+70)/140,0,1);M=lerp(M,Math.max(c,M),s);}}}
  /* the great one: three long shoulders, and nothing round */
  const px=x-ANPEAK.x,pz=z-ANPEAK.z,pd=Math.hypot(px,pz);let big=0;
  if(pd<4600){const q=pd/2500,a=Math.atan2(pz,px),sh=Math.sin(a*3+.7+1.5*gnoise(x/2600,z/2600))*.5+.35*Math.sin(a*5+2+2*n1);big=ANPEAK.y*(1-.405*Math.pow(q,.84))+smooth(.03,.55,q)*(210*sh+(R-.5)*470+(ridges(x/820+4,z/820+2)-.45)*170+45*n2);if(big>M-90){const s=clamp((big-M+90)/180,0,1);M=lerp(M,Math.max(big,M),s);}}
  M=Math.max(M,F.y+70);
  const sp=ridges(x/760+21,z/760+13),d=Math.max(0,F.d*(1+.30*n2)+32*n2+20*n1+9*n3),up=F.k*(.55+.95*sp)*(d<140?d*d/280:d-70),t=up/(M-F.y),q=1-Math.exp(-1.25*t-.9*t*t*t);
  let H=F.y+(M-F.y)*q+smooth(20,200,d)*(28*n2+13*n3+4*n4)+(2.6*n2+1.9*n3+.6*n4);
  if(big>H)H=lerp(H,big,smooth(900,500,pd)+smooth(500,900,pd)*smooth(0,260,big-H)*.8);
  {const S=anSpine(x,z);if(S.d<1400){const d=S.d,y=S.y+3*n3*smooth(0,1,S.s),low=y-(d<20?.12*d:2.4+(d-20)*lerp(.34,1.05,smooth(20,170,d)))+smooth(40,240,d)*(24*n2+16*n3+(ridges(x/260+3,z/260+1)-.5)*95),cap=y+Math.max(0,d-38+18*n3)*1.02+smooth(40,200,d)*(30*n2+18*n3+70*(ridges(x/240+9,z/240+5)-.4));H=Math.max(H,low);if(S.s>.6)H=Math.min(H,Math.max(low,cap));}}
  /* rock in steps, here and there */{const a=smooth(120,300,d)*smooth(2500,2100,H)*smooth(.36,.66,vnoise(x/640+12,z/640));if(a>0){const s=84+18*n1,u=(H+22*n2)/s,f=u-Math.floor(u);H+=a*s*.40*(smooth(.52,.82,f)-f);}}
  h=lerp(h,H,w);
  for(const L of ANL){if(Math.abs(x-L.x)>L.rx*2.6||Math.abs(z-L.z)>L.rz*2.6)continue;const m=anLakeM(L,x,z);if(m<-900)continue;h=m>0?L.y-Math.min(9,.05+.07*m):lerp(lerp(h,Math.max(h,L.y+Math.min(2.2,-.045*m)),smooth(-L.rz*.9,-L.rz*.25,m)),L.y+Math.min(5,-.045*m),smooth(-60-L.rz*.5,-14,m));if(m>ALF.tarn)ALF.tarn=m;alFine(-m-14,1);if(typeof yuFine==='function')yuFine(-m-14,1);}
  return h;}
const anWater=(x,z)=>{if(z>-38000||x<30000||x>62700)return null;for(const L of ANL)if(Math.abs(x-L.x)<L.rx*1.3&&Math.abs(z-L.z)<L.rz*1.3&&anLakeM(L,x,z)>0)return L.y;return null;};
/* how much higher everything grows here than in the Hidden Peaks (js/am/yupark.js): trees to about 1750 m, and it comes down to theirs as you get there. The shader has the same sum (anwild, terrain.js) */
const anLift=x=>440*smooth(60600,57200,x);
/* forest: 0 to 1. Thick on the slopes, in bunches on the valley floors, gone where it gets high */
function anWood(x,z,h){const d=anField(x,z).d,n=gnoise(x/430+4,z/430+9),m=gnoise(x/118+8,z/118),Y=h-anLift(x)+80*m+50*n;return smooth(1345,1235,Y)*smooth(d<70?.60:.30,d<70?.78:.52,.5+.55*n+.32*m+.10*smooth(40,200,d));}
const _anc=new THREE.Color();
/* the ground's paint. The shader works it over, and takes anything dark for forest */
function anColour(x,z,h,C){const w=anW(x,z);if(w<=0)return;const n=vnoise(x/95,z/95),q=vnoise(x/31+9,z/31),Y=h-anLift(x),t=ALF.tarn;
  _anc.setRGB(lerp(.43,.50,n),lerp(.40,.415,n),lerp(.165,.20,q));if(Y>1180){const k=smooth(1180,1420,Y);_anc.r=lerp(_anc.r,.41,k);_anc.g=lerp(_anc.g,.38,k);_anc.b=lerp(_anc.b,.27,k);}
  const k=anWood(x,z,h);if(k>0&&t<-4){_anc.r=lerp(_anc.r,.10,k);_anc.g=lerp(_anc.g,.14,k);_anc.b=lerp(_anc.b,.07,k);}
  if(t>-16){const s=smooth(-16,-3,t);_anc.r=lerp(_anc.r,.47,s);_anc.g=lerp(_anc.g,.455,s);_anc.b=lerp(_anc.b,.42,s);if(t>0){const s=smooth(0,14,t);_anc.r=lerp(_anc.r,.36,s);_anc.g=lerp(_anc.g,.39,s);_anc.b=lerp(_anc.b,.33,s);}}
  C.lerp(_anc,smooth(0,.55,w));}

/* ---- the two ways through it. Nobody made them: they're where things have walked. They aren't on any map, nobody signposts them, and no wheels (anNoWheels).
   Both countries have half of the long one. Called by net.js after every other road there is, so that none of them moves (as alYurtLane is) ---- */
const ANWAY=[[51.5,36.25],[51.62,36.62],[51.80,36.95],[51.98,37.35],[52.03,37.75],[52.30,38.08],[52.62,38.40],[52.80,38.72],[52.83,39.0],[53.02,39.28],[53.18,39.55],[53.45,39.86],[53.72,40.17],[54.12,40.265],[54.5,40.35],[54.69,40.6],[54.73,40.9],[54.9,41.17],[55.2,41.43],[55.58,41.74],[55.95,41.99],[56.3,42.06],[56.72,42.08],[57.02,42.11],[57.36,42.1],[57.75,42.0],[58.15,41.86],[58.5,41.64],[58.9,41.47],[59.35,41.38],[59.8,41.3],[60.2,41.37],[60.6,41.4],[60.95,41.5],[61.3,41.53],[61.62,41.62],[61.95,41.62],[62.2,41.66],[62.42,41.63],[62.57,41.5],[62.66,41.34],[62.68,41.18],[62.70,41.02]];
const ANUP=[[54.9,41.17],[54.72,41.125],[54.45,41.09],[54.2,41.1],[54.06,41.17],[54.0,41.24],[53.88,41.42],[53.74,41.6],[53.5,41.72],[53.24,41.91],[53.1,42.15],[52.92,42.4],[52.95,42.7],[52.96,43.0],[52.83,43.28],[52.66,43.56],[52.38,43.76],[52.1,43.92],[51.8,43.92],[51.48,43.96],[51.2,44.14],[50.93,44.28],[50.66,44.34],[50.43,44.395]];
const ANROADS=[];
function anWays(){RC.wild={half:.6,lim:10,pri:1.2,win:20,grade:.34};
  const go=(line,k)=>{const P=dmCurve(line,3);/* nothing that's only been walked runs straight */P.forEach((p,i)=>{p.ox=p.x;p.oz=p.z;});P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b.ox-a.ox,b.oz-a.oz)||1,o=smooth(0,14,Math.min(i,P.length-1-i))*(k*gnoise(i/22,k)+k*.35*gnoise(i/8,k+5));p.x=p.ox-(b.oz-a.oz)/l*o;p.z=p.oz+(b.ox-a.ox)/l*o;});return P.map(p=>({x:p.x,z:p.z}));};
  const make=(P,cut)=>{const r=alMake('Not on the map','alpath',P,{wild:true,mat:'wild',half:RC.wild.half,pri:1.2,noTraffic:true,noride:true,quiet:true,late:true,still:true});alBends(r,10);ALBARE=true;const b=YUBARE;YUBARE=true;for(const p of r.pts)p.t=(p.t0=rawH(p.x,p.z))+.12;ALBARE=false;YUBARE=b;
    const h=nvProfile(r.pts,r.pts.map(()=>.34),14,cut||[],r.len/(r.n-1));r.pts.forEach((p,i)=>p.y=h[i]);return r;};
  const A=go(ANWAY,9),x=56000;for(const p of A)p.t=0;const all=make(A);let c=0;while(all.pts[c+1].x<x)c++;const a=all.pts[c],b=all.pts[c+1],t=(x-a.x)/(b.x-a.x),m={...a,x,z:lerp(a.z,b.z,t),y:lerp(a.y,b.y,t)};
  const part=(pts,o)=>{const r=Object.assign({},all,{pts:pts.map(p=>({...p}))},o);remeasure(r);return r;},w=part([...all.pts.slice(0,c+1),m]),e=part([m,...all.pts.slice(c+1)],{cls:'yupath',land:'yunhai',al:undefined});ANGAP.z=m.z;ANGAP.y=m.y;
  alAdd(w);yuAdd(e);const near=w.pts.reduce((q,p,i)=>Math.hypot(p.x-54900,p.z+41170)<q[0]?[Math.hypot(p.x-54900,p.z+41170),p]:q,[1e9,null])[1],U=go(ANUP,7);U[0]={x:near.x,z:near.z};const u=make(U,[{i:0,y:near.y}]);alAdd(u);ANROADS.push(w,e,u);
  for(const r of[w,u]){alLean(r);for(let i=1;i<r.n;i++)alCut(r.pts[i-1],r.pts[i],r.half,false,true);}yuLean(e);for(let i=1;i<e.n;i++)yuCutRoad(e.pts[i-1],e.pts[i],e.half,false,false);for(const p of[e.pts[0],e.pts[e.n-1]])yuEndPut(p,e.half);}
/* where the long one crosses the border: on foot or on a horse you can go over there, and nobody stops you, because nobody's there */
const ANGAP={x:56000,z:-41990,y:1592,w:420};
const anGap=(x,z)=>Math.abs(x-ANGAP.x)<80&&Math.abs(z-ANGAP.z)<ANGAP.w;
const anNoWheels=(x,z)=>z<-36900&&x>44000&&x<62400&&anW(x,z)>.45;
const ANWH={x:null,z:0,t:-1e5};
function anWheels(){const x=P.pos.x,z=P.pos.z;if(!anNoWheels(x,z)){if(z<-35500&&x>43000){ANWH.x=x;ANWH.z=z;}else ANWH.x=null;return;}
  if(ANWH.x===null||Math.hypot(ANWH.x-x,ANWH.z-z)>60)return;P.pos.x=ANWH.x;P.pos.z=ANWH.z;P.v*=.3;if(performance.now()-ANWH.t>9000){ANWH.t=performance.now();toast('The bike won\'t','It looks at the hills, and then at you. From here on it\'s feet, or hooves');}}
/* what grows: the same dice on both sides of the border. raw and edge are that country's own, gold and rock what it has for larches and stones */
function*anItems(ti,tj,out,raw,edge,gold,rock){const rand=mulberry(ti*7919+tj*104729+31),x0=ti*TILE,z0=tj*TILE,cx=x0+250,cz=z0+250,vk={};const Y_=x0>=56000;
  {let any=false;for(const[a,b]of[[250,250],[20,20],[480,20],[20,480],[480,480]])if(anW(x0+a,z0+b)>.3)any=true;if(!any)return out;}
  const put=(x,z,kind,size,y,st)=>{const k=.78+rand()*.46,r=/rock/.test(kind),v=vk[kind]===undefined?vk[kind]=Math.floor(rand()*3):vk[kind];out.push({kind,x,y:y-.15-(r?size*k*(.16+.95*Math.min(1.3,st||0)):0),z,rot:rand()*6.28,v:r?Math.floor(rand()*3):v,tint:rand()*1.1-.55,size:size*k,sy:r?.55+.65*rand():.9+.25*rand(),tilt:r?rand()*.3:0});};
  for(let k=0;k<1500;k++){if(k%40===39)yield;const x=x0+rand()*TILE,z=z0+rand()*TILE,q=rand(),u=rand();if(Y_?x<56005:x>55995)continue;if(anW(x,z)<.4)continue;const y=raw(x,z),t=ALF.tarn,Y=y-anLift(x);if(t>-3||Y>1560)continue;
    const w=anWood(x,z,y),e=edge(x,z);if(e<2.2)continue;const sl=Math.hypot(raw(x+4,z)-y,raw(x,z+4)-y)/4;
    /* stone: by the water, under the cliffs, and here and there */
    if(u>.955||t>-13&&u>.72||sl>.55&&u>.86){if(q<.55&&sl<1.3)put(x,z,Y>1230?'srock':rock,(t>-13?.5:.9)+Math.pow(rand(),3)*3.6,y,sl);continue;}
    if(q>w*1.05||sl>.95||e<3.4)continue;const g=vnoise(x/190+2,z/190)*.52+vnoise(x/59+9,z/59)*.30+u*.18,G=groundH(x,z);
    if(Y>1140+u*120)put(x,z,g<.60?'sspruce':Y_?'sspruce':'allarsno',lerp(12.5,6.5,smooth(1150,1330,Y)),G);else put(x,z,g<.55?'spruce':gold,12.5+4*rand(),G);}
  return out;}
