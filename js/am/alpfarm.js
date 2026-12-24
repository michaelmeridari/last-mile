/* ---------- the ground for Obertrab, the snow farm west of where the N2, N3 and N4 meet ----------
   Loaded before net.js. Only sums are here: the lane, the yard, the paddock, the path to the hot spring and the horses' forest track.
   alpLane() is called by net.js after every other road in every country, so none of them moves; everything it cuts or levels is
   marked .sl, like the sled track, so the wild animals choose their places as if it weren't there.
     AF        the farm in its own metres, as HY in horseland.js: W(u,v) to the world, L(x,z) back. u runs east, v south, down the valley
     AF.T      the track round by the spring: the same thing as HTK, with at(), near(), wide() and jumps
     AF.path   the trodden path from the yard to the spring; AF.P the pool
     farmWood  the spruce wood round it all, planted with the rest (alpItems in towns.js) from dice of its own
   js/alpfarm.js builds it, js/horses.js rides about it. */
const AF=(()=>{const l=Math.hypot(.342,.94),ox=.342/l,oz=.94/l,x=16880,z=-28078,rx=oz,rz=-ox;return{k:'alp',x,z,y:223.9,ox,oz,rx,rz,rot:Math.atan2(ox,oz),ok:false,
  W:(a,b)=>[x+a*rx+b*ox,z+a*rz+b*oz],L:(X,Z)=>{X-=x;Z-=z;return[X*rx+Z*rz,X*ox+Z*oz];},
  yard:[-26,24,-14,17],pad:[26,58,-24,12],barn:[0,19,-22,-14],house:[-16,-4.5],gate:[-6.2,-2.4],
  /* the alpacas' field, below the yard, in front of the view; the shearing shed at the top of it (its middle); a shelter; and Vroni's own little house */
  alp:[-6,23,23.7,40.5],shed:[9,20.8],shy:-.55,hut:[18.6,22.2,31,36.4],stock:[17.6,8.4],
  P:{x:16858,z:-28292,y:241.55,r:3.7},c:[16920,-28195],r:216};})();
/* its house is a home like any other (js/homes.js; the plan is in js/obhome.js). The very last in the list of them */
const OBHOME={k:'obertrab',b:'obertrab',lv:0,nv:1,name:'Obertrab',where:'West of the N3, Norvale',price:21500,wall:0,about:'A farmhouse chalet at the end of its own lane, with an open fire, a tiled stove, a bedroom looking down the valley, four Haflingers in the yard, eight alpacas and a hot spring in the wood. There is no Untertrab'};
const AFLANE=['Obertrab Lane',[[17.0975,27.754],[17.040,27.771],[16.965,27.776],[16.893,27.779],[16.830,27.790],[16.788,27.822],[16.774,27.868],[16.780,27.918],[16.793,27.965],[16.806,28.008],[16.828,28.040],[16.8565,28.0575]],.076];
/* a smooth line through some points of the world, one every st metres; round: it joins up with itself */
function afLine(P_,st,round){const cv=new THREE.CatmullRomCurve3(P_.map(p=>new THREE.Vector3(p[0],0,p[1])),!!round,'centripetal');cv.arcLengthDivisions=P_.length*40;const len=cv.getLength(),n=Math.round(len/st),L=cv.getSpacedPoints(n).map(v=>({x:v.x,z:v.z}));if(round)L.pop();L.forEach((p,i)=>{const m=L.length,a=L[round?(i+m-1)%m:Math.max(0,i-1)],b=L[round?(i+1)%m:Math.min(m-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z);p.s=i*len/n;p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;});return{L,len};}
/* a round for horses. Everything about it works the way HTK does (horseland.js) */
function horseRound(C,o){const{L,len}=afLine(C,1,true),N=L.length,D=len/N,T={pts:L,len,n:N,ds:D,half:o.half,G:new Map(),cross:[],jumps:[]};L.forEach((p,k)=>{const g=Math.floor(p.x/20)+','+Math.floor(p.z/20);let l=T.G.get(g);if(!l)T.G.set(g,l=[]);l.push(k);});
  T.at=(s,lat)=>{s=((s%len)+len)%len;const f=s/D,k=Math.floor(f)%N,a=L[k],b=L[(k+1)%N],u=f-Math.floor(f),x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u);let tx=lerp(a.tx,b.tx,u),tz=lerp(a.tz,b.tz,u);const l=Math.hypot(tx,tz);tx/=l;tz/=l;return{x:x+tz*(lat||0),z:z-tx*(lat||0),tx,tz};};
  T.near=(x,z)=>{const a=Math.floor(x/20),b=Math.floor(z/20);let bd=1e9,bk=-1;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const l=T.G.get(i+','+j);if(l)for(const k of l){const p=L[k],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;bk=k;}}}if(bk<0)return null;
    const p=L[bk],dx=x-p.x,dz=z-p.z,al=dx*p.tx+dz*p.tz,lat=dx*p.tz-dz*p.tx;return{s:((p.s+al)%len+len)%len,lat,d:Math.abs(lat)+Math.max(0,Math.abs(al)-1.2)};};
  o.jumps.forEach(([s,kind,h],k)=>{const sd=k%2?1:-1,lat=sd*1.6,p=T.at(s,lat);T.jumps.push({s,sd,lat,x:p.x,z:p.z,tx:p.tx,tz:p.tz,rot:Math.atan2(-p.tx,-p.tz),kind,h});});
  T.wide=s=>{let w=0;for(const j of T.jumps){const d=Math.abs(s-j.s);if(d<17)w=Math.max(w,smooth(17,7,d));}return T.half+w*1.05+1.2*smooth(24,8,Math.min(s,len-s));};return T;}
AF.T=horseRound([[16915,-28138],[16965,-28136],[17012,-28158],[17032,-28205],[17020,-28260],[16992,-28312],[16950,-28345],[16906,-28338],[16887,-28308],[16894,-28268],[16930,-28240],[16958,-28212],[16948,-28183],[16908,-28181],[16881,-28168],[16886,-28145]],{half:2.3,jumps:[[72,'log',.46],[196,'boughs',.60],[322,'log',.52],[470,'log',.56],[556,'boughs',.62]]});
AF.path=afLine([AF.W(-5.5,-12),AF.W(-7.5,-28),[16853,-28148],[16856,-28200],[16866,-28244],[16861,-28276],[16859,-28284.5]],1).L;
AF.pathD=(x,z)=>{if(x<16838||x>16884||z<-28290||z>-28076)return 99;let b=1e9;for(let i=0;i<AF.path.length;i+=1){const p=AF.path[i],d=(p.x-x)**2+(p.z-z)**2;if(d<b)b=d;}return Math.sqrt(b);};
AF.inR=(x,z,r,m)=>{const[a,b]=AF.L(x,z);return a>r[0]-m&&a<r[1]+m&&b>r[2]-m&&b<r[3]+m;};
/* on the farm's own fine ground? */
AF.near=(x,z)=>AF.ok&&(x-AF.c[0])**2+(z-AF.c[1])**2<(AF.r-4)**2;
function alpLane(){const[name,l,g]=AFLANE,W_=l.map(WP);
  {let b=null,bd=1e12;for(const r of NVROADS)if(r.name==='N3'&&!r.tunnel)for(const p of r.pts){const d=(p.x-W_[0][0])**2+(p.z-W_[0][1])**2;if(d<bd){bd=d;b=p;}}if(!b||bd>900)return;W_[0]=[b.x,b.z];}
  const cv=new THREE.CatmullRomCurve3(W_.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),n=Math.ceil(cv.getLength()/NVSTEP),
    r={name,cls:'lane',half:2.6,pri:RC.lane.pri-.5,home:true,late:true,nv:true,land:'norvale',tunnel:false,pts:cv.getSpacedPoints(n).map(v=>({x:v.x,z:v.z,lim:30,ped:false,br:false,hp:false}))};remeasure(r);
  r.pts.forEach((p,i)=>{const a=r.pts[Math.max(0,i-3)],b=r.pts[Math.min(r.n-1,i+3)];p.k=Math.acos(clamp(a.tx*b.tx+a.tz*b.tz,-1,1))/Math.max(1,b.s-a.s);p.cv=Math.sign(a.tx*b.tz-a.tz*b.tx);p.t=nvRaw(p.x,p.z);});
  const m=heightOnDone(r.pts[0].x,r.pts[0].z,25),pins=m?[0,1,2].map(i=>({i,y:m.y})):[];for(let i=1;i<4;i++)pins.push({i:r.n-i,y:AF.y});let h=nvProfile(r.pts,r.pts.map(()=>g),130,pins,r.len/(r.n-1));h=boxSmooth(nvGrade(h,r.pts.map((p,i)=>i?p.s-r.pts[i-1].s:0),h.map(()=>g),pins),2);for(const p of pins)h[p.i]=p.y;r.pts.forEach((p,i)=>p.y=h[i]);
  markDone(r);ROADS.push(r);NVROADS.push(r);AF.lane=r;for(let i=1;i<r.n;i++){nvCut(r.pts[i-1],r.pts[i],r.half,false,false);NVS[NVS.length-1].sl=true;}
  const pad=(u,v,R)=>{const[x,z]=AF.W(u,v);addPad(x,z,R,AF.y);PADS[PADS.length-1].sl=true;};for(const q of[[-16,-3,12],[-12,8,12],[-1,1,13],[12,2,12],[9,-15,11],[14,-15,9],[17,9,7],[3,-16,10]])pad(...q);
  /* under the garage, and under the shearing shed, which is a step down from the yard */
  for(const[u,v,R,d]of[[-27,-8,9,0],[-27,2,8,0],[18,9,8,0],[10,20.6,8,AF.shy],[3,20.6,7,AF.shy]]){const[x,z]=AF.W(u,v);addPad(x,z,R,AF.y+d);PADS[PADS.length-1].sl=true;}
  addPad(AF.P.x,AF.P.z,11.5,AF.P.y);PADS[PADS.length-1].sl=true;addPad(AF.P.x+6,AF.P.z+4,9,AF.P.y);PADS[PADS.length-1].sl=true;AF.ok=true;}
/* the wood: close round the farm, the lane, the track and the spring, thinner towards the hill and the main road. The road itself keeps its view */
function farmWood(x0,z0,out){if(!AF.ok||x0+TILE<16700||x0>17190||z0+TILE<-28440||z0>-27730)return;const r=mulberry((x0*11+z0*17+4242)|0),G=new Set(),key=(x,z)=>Math.floor(x/3.4)+','+Math.floor(z/3.4);for(const t of out)G.add(key(t.x,t.z));
  const N3=NVROADS.filter(q=>q.name==='N3'&&!q.tunnel).flatMap(q=>q.pts).filter(p=>p.z>-28500&&p.z<-27650),L=AF.lane.pts,Tk=AF.T.pts,P_=AF.P;
  for(let k=0;k<11500;k++){const x=x0+r()*TILE,z=z0+r()*TILE,q=r(),u=r(),rot=r()*6.28,v=Math.floor(r()*3);if(x<16700||x>17185||z<-28430||z>-27735)continue;const K=key(x,z);if(G.has(K))continue;
    let rd=1e9;for(let i=0;i<N3.length;i+=2)rd=Math.min(rd,(N3[i].x-x)**2+(N3[i].z-z)**2);if(rd<(36+14*u)**2)continue;
    let d=1e9;for(let i=8;i<L.length;i+=2)d=Math.min(d,(L[i].x-x)**2+(L[i].z-z)**2);for(let i=0;i<Tk.length;i+=8)d=Math.min(d,(Tk[i].x-x)**2+(Tk[i].z-z)**2);d=Math.min(Math.sqrt(d),Math.hypot(x-P_.x,z-P_.z)-12,Math.hypot(x-AF.x,z-AF.z)-30);if(q>lerp(.95,.34,smooth(16,60,d)))continue;
    if(!afClear(x,z,u))continue;const h=nvRaw(x,z);if(NVI.ice||Math.abs(nvRaw(x+6,z)-h)+Math.abs(nvRaw(x,z+6)-h)>8.2)continue;G.add(K);
    out.push({kind:u<.45?'spruce':'sspruce',x,y:groundH(x,z)-.3,z,rot,v,tint:(u-.5)*.5,size:10.5+u*9,sy:1+.18*q});}}
/* is nothing of the farm's there? u: a little more room for the bigger ones */
function afClear(x,z,u){if(nvEdge(x,z)<3.6+u*1.6)return false;if(AF.inR(x,z,AF.yard,3.5)||AF.inR(x,z,AF.barn,4)||AF.inR(x,z,AF.pad,3))return false;
  /* the view: from the terrace out over the tops of the ones lower down */
  {const[a,b]=AF.L(x,z);if(b>12&&b<47&&a>-32&&a<30||b>-18&&b<20&&a>-37&&a<0)return false;if(a>18&&a<27&&b>-46&&b<-12)return false;}
  if(Math.hypot(x-AF.P.x,z-AF.P.z)<11.5+u*2||Math.hypot(x-AF.P.x-7,z-AF.P.z-5)<9+u*2||AF.pathD(x,z)<2+u*.8)return false;const n=AF.T.near(x,z);return!(n&&n.d<AF.T.wide(n.s)+2.5+u*1.2);}
