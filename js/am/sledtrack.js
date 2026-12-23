/* ---------- the sled track above Edelfirn: where it runs ----------
   A loop of about two kilometres from the kennels beside Abendrot Lane, out through the trees, up round the shoulder of the
   mountain and home down the bends. Only the land is here; the snow on it, the lanterns, the dogs and the sled are in sled.js.
     sledBed()        called by norvaleRoads() after every road has its height. It isn't a road: nothing in ROADS changes
     sledPt(T,s,lat)    a point s metres round, lat metres to the right of the middle: {x,y,z,tx,tz,k}
     sledAt(T,x,z,hint) where a spot is against the track: {s,lat,d,y,tx,tz,k}, or null when it's well away */
const SLWAY=[[22862,-27720],[22895,-27716],[22930,-27720],[22985,-27744],[23043,-27772],[23131,-27808],[23221,-27840],[23314,-27866],[23405,-27897],[23490,-27943],[23548,-28000],[23602,-28056],[23628,-28082],[23640,-28104],[23630,-28122],[23608,-28126],[23578,-28121],[23535,-28111],[23485,-28086],[23440,-28042],[23392,-28008],[23345,-27997],[23300,-27980],[23262,-27946],[23222,-27913],[23180,-27899],[23120,-27880],[23060,-27868],[23010,-27863],[22978,-27861],[22960,-27851],[22962,-27835],[22978,-27827],[23002,-27826],[23020,-27819],[23023,-27804],[23010,-27793],[22988,-27791],[22960,-27791],[22934,-27790],[22912,-27795],[22893,-27801],[22878,-27796],[22871,-27784],[22858,-27770],[22841,-27762],[22825,-27753],[22819,-27738],[22827,-27725],[22842,-27721]];
const SLT={pts:[],n:0,len:0,half:3,bb:null};
const SLK={x:22838,z:-27706,y:640};      /* the kennel yard, on a natural shelf between the lane and the track */
/* a smooth closed line through some points, one corner every 4 m: {x,z,s,tx,tz,k} */
function sledLine(way){const cv=new THREE.CatmullRomCurve3(way.map(p=>new THREE.Vector3(p[0],0,p[1])),true,'centripetal');cv.arcLengthDivisions=1600;
  const n=Math.round(cv.getLength()/4),P_=cv.getSpacedPoints(n).slice(0,n).map(v=>({x:v.x,z:v.z})),at=i=>P_[(i%n+n)%n];let s=0;
  P_.forEach((p,i)=>{p.s=s;const q=at(i+1);s+=Math.hypot(q.x-p.x,q.z-p.z);});const len=s;
  P_.forEach((p,i)=>{const a=at(i-1),b=at(i+1),l=Math.hypot(b.x-a.x,b.z-a.z);p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;});
  P_.forEach((p,i)=>{const a=at(i-2),b=at(i+2);p.k0=Math.atan2(a.tx*b.tz-a.tz*b.tx,a.tx*b.tx+a.tz*b.tz)/((((b.s-a.s)%len)+len)%len);});P_.forEach((p,i)=>p.k=(at(i-1).k0+2*p.k0+at(i+1).k0)/4);for(const p of P_)delete p.k0;return{P_,n,len};}
/* close it, and say how big it is */
function sledShut(T,P_,n,len){P_.push({...P_[0],s:len});const X=P_.map(p=>p.x),Z=P_.map(p=>p.z);return Object.assign(T,{pts:P_,n:n+1,len,bb:[Math.min(...X)-60,Math.max(...X)+60,Math.min(...Z)-60,Math.max(...Z)+60]});}
function sledBed(){const{P_,n,len}=sledLine(SLWAY),g=.105;for(const p of P_)p.t=nvRaw(p.x,p.z);
  /* level past the kennels, and never steeper than g anywhere: half way between the highest and the lowest line that manages it */
  const lvl=p=>p.s<14||p.s>len-34,gap=(a,b)=>{const d=Math.abs(a-b);return Math.min(d,len-d);};for(const p of P_)if(lvl(p))p.t=SLK.y;
  let h=P_.map(p=>{let u=1e9,l=-1e9,m=0;for(const q of P_){const d=gap(p.s,q.s)*g;if(q.t+d<u)u=q.t+d;if(q.t-d>l)l=q.t-d;}return(u+l)/2;});
  /* and that has to come through the kennels as well */
  h=h.map((v,i)=>{const s_=P_[i].s,d=s_<14||s_>len-34?0:Math.min(s_-14,len-34-s_);return clamp(v,SLK.y-d*g,SLK.y+d*g);});
  for(let k=0;k<12;k++)h=h.map((v,i)=>lvl(P_[i])?SLK.y:(h[(i+n-1)%n]+2*v+h[(i+1)%n])/4);
  P_.forEach((p,i)=>p.y=h[i]);sledShut(SLT,P_,n,len);
  for(let i=1;i<=n;i++){nvCut(P_[i-1],P_[i],SLT.half);NVS[NVS.length-1].sl=true;}
  for(const[a,b,r]of[[-12,1,10],[1,0,11],[14,1,10]]){addPad(SLK.x+a,SLK.z+b,r,SLK.y);PADS[PADS.length-1].sl=true;}}
/* T: which track, SLT here or the one in Larchwood */
/* the wild animals chose their places before there was a track. While this is true the land's as it was, so they all stay put
   (alpwild.js); the few who'd be standing on it are moved on by sled.js */
let SLOFF=false;
const sledS=(T,s)=>((s%T.len)+T.len)%T.len;
function sledPt(T,s,lat,o){o=o||{};s=sledS(T,s);const P_=T.pts;let lo=1,hi=P_.length-1;while(lo<hi){const m=(lo+hi)>>1;P_[m].s<s?lo=m+1:hi=m;}const a=P_[lo-1],b=P_[lo],t=(s-a.s)/(b.s-a.s||1);let tx=lerp(a.tx,b.tx,t),tz=lerp(a.tz,b.tz,t);const l=Math.hypot(tx,tz);tx/=l;tz/=l;lat=lat||0;
  o.x=lerp(a.x,b.x,t)-tz*lat;o.z=lerp(a.z,b.z,t)+tx*lat;o.y=lerp(a.y,b.y,t);o.tx=tx;o.tz=tz;o.k=lerp(a.k,b.k,t);return o;}
/* hint: roughly how far round, when you know, which keeps it cheap and on the right leg of the bends */
function sledAt(T,x,z,hint){const b=T.bb;if(!b||x<b[0]||x>b[1]||z<b[2]||z>b[3])return null;const P_=T.pts,m=P_.length-1;let bd=1e12,bi=0,bt=0,i0=1,i1=m;if(hint!==undefined){const c=Math.floor(sledS(T,hint)/T.len*m);i0=c-7;i1=c+8;}
  for(let j=i0;j<=i1;j++){const i=((j-1)%m+m)%m+1,p=P_[i-1],q=P_[i],dx=q.x-p.x,dz=q.z-p.z;let t=((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const ex=p.x+t*dx-x,ez=p.z+t*dz-z,d=ex*ex+ez*ez;if(d<bd){bd=d;bi=i;bt=t;}}
  if(bd>3600)return null;const p=P_[bi-1],q=P_[bi],l=q.s-p.s,tx=(q.x-p.x)/l,tz=(q.z-p.z)/l;return{s:lerp(p.s,q.s,bt),lat:-(x-p.x)*tz+(z-p.z)*tx,d:Math.sqrt(bd),y:lerp(p.y,q.y,bt),tx,tz,k:lerp(p.k,q.k,bt)};}
