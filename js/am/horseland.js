/* ---------- the ground for Hawthorn Farm's stables ----------
   Loaded straight after towns.js, when every building has its plot and before a tree is planted: it says where the yard,
   the paddock and the sandy track go, and keeps trees and stone walls off them. Nothing that already stands is moved, and
   the land isn't reshaped: it's flat enough here to follow. Everything is in the farm's own metres, as in homes.js:
   x runs down the lane, z away from the house and over the lane. js/horseyard.js builds it, js/horses.js uses it. */
const HY=(()=>{const s=HSITES.farm;if(!s)return null;const rx=s.oz,rz=-s.ox,o={x:s.x,z:s.z,y:s.y,ox:s.ox,oz:s.oz,rx,rz,rot:Math.atan2(s.ox,s.oz),
    W:(a,b)=>[s.x+a*rx+b*s.ox,s.z+a*rz+b*s.oz],L:(x,z)=>{x-=s.x;z-=s.z;return[x*rx+z*rz,x*s.ox+z*s.oz];},
    yard:[-17,14,22.4,43.6],way:[-3.4,4.2,16.6,22.4],block:[-15.5,9.5,43.6,49.2],pad:[-60,-19.5,21.5,58],hay:[9.7,14,44.2,49]};
  return o;})();
/* the track: a closed curve through these, one point a metre. s along it, lat to the left of the way round */
const HTK={pts:[],len:0,half:2.5,G:new Map()};
if(HY){const C=[[43,80],[93,64],[134,58],[156,40],[166,-5],[152,-78],[120,-148],[62,-203],[-14,-180],[-84,-214],[-150,-168],[-166,-86],[-116,-20],[-134,48],[-110,100],[-54,124],[2,106]],n=C.length,P_=[];
  for(let i=0;i<n;i++)for(let k=0;k<40;k++){const t=k/40,[a,b,c,d]=[-1,0,1,2].map(q=>C[(i+q+n)%n]),f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);P_.push(HY.W(f(0),f(1)));}
  const cum=[0];for(let i=1;i<=P_.length;i++){const a=P_[i-1],b=P_[i%P_.length];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
  const len=HTK.len=cum[P_.length],N=HTK.n=Math.round(len),D=HTK.ds=len/N;let i=1;for(let k=0;k<N;k++){const s=k*D;while(cum[i]<s)i++;const a=P_[i-1],b=P_[i%P_.length],u=(s-cum[i-1])/(cum[i]-cum[i-1]);HTK.pts.push({x:lerp(a[0],b[0],u),z:lerp(a[1],b[1],u),s});}
  HTK.pts.forEach((p,k)=>{const a=HTK.pts[(k+N-1)%N],b=HTK.pts[(k+1)%N],l=Math.hypot(b.x-a.x,b.z-a.z);p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;const g=Math.floor(p.x/20)+','+Math.floor(p.z/20);let L=HTK.G.get(g);if(!L)HTK.G.set(g,L=[]);L.push(k);});
  HTK.at=(s,lat)=>{s=((s%len)+len)%len;const f=s/D,k=Math.floor(f)%N,a=HTK.pts[k],b=HTK.pts[(k+1)%N],u=f-Math.floor(f),x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u);let tx=lerp(a.tx,b.tx,u),tz=lerp(a.tz,b.tz,u);const l=Math.hypot(tx,tz);tx/=l;tz/=l;return{x:x+tz*(lat||0),z:z-tx*(lat||0),tx,tz};};
  /* nearest bit of track: {s,lat,d}, or null if there's none within about 20 m */
  HTK.near=(x,z)=>{const a=Math.floor(x/20),b=Math.floor(z/20);let bd=1e9,bk=-1;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const L=HTK.G.get(i+','+j);if(L)for(const k of L){const p=HTK.pts[k],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;bk=k;}}}if(bk<0)return null;
    const p=HTK.pts[bk],dx=x-p.x,dz=z-p.z,al=dx*p.tx+dz*p.tz,lat=dx*p.tz-dz*p.tx;return{s:((p.s+al)%len+len)%len,lat,d:Math.abs(lat)+Math.max(0,Math.abs(al)-1.2)};};
  /* where it crosses the lane */
  HTK.cross=[];for(let k=0;k<N;k++){const p=HTK.pts[k],r=roadAt(p.x,p.z);if(r&&r.d<r.r.half+.3){const q=HTK.cross[HTK.cross.length-1];if(q&&p.s-q[1]<4)q[1]=p.s;else HTK.cross.push([p.s,p.s]);}}
  /* small jumps, each over one half of the track, so there's always a way round. Kept off bends and well clear of the lane */
  const kinds=['log','rails','straw','brush','barrels'];HTK.jumps=[];const bendy=s=>{const a=HTK.at(s-14),b=HTK.at(s+10);return Math.abs(a.tx*b.tz-a.tz*b.tx);};
  for(let s=62,k=0;s<len-55;s+=5){if(bendy(s)>.24||HTK.cross.some(c=>Math.abs(s-c[0])<34||Math.abs(s-c[1])<34))continue;const sd=k%2?1:-1,p=HTK.at(s,sd*1.72);HTK.jumps.push({s,sd,lat:sd*1.72,x:p.x,z:p.z,tx:p.tx,tz:p.tz,rot:Math.atan2(-p.tx,-p.tz),kind:kinds[k%5],h:[.46,.58,.62,.66,.60][k%5]});k++;s+=len/11;}
  /* it's wider where there's a jump, so that you can go round one */
  HTK.wide=s=>{let w=0;for(const j of HTK.jumps){const d=Math.abs(s-j.s);if(d<17)w=Math.max(w,smooth(17,7,d));}const g=Math.min(s,len-s);return HTK.half+w*1.05+1.3*smooth(24,8,g);};
  /* the way down to it from the yard */
  HY.path=[[13.6,36],[22,38],[31,50],[37,66],[40,79]].map(p=>HY.W(...p));
  const take=(a,b,r)=>{const[x,z]=HY.W(a,b);plotTake(x,z,r);};
  for(let k=0;k<N;k+=3){const p=HTK.pts[k];plotTake(p.x,p.z,3.1+HTK.wide(p.s)*.9);}
  for(let k=1;k<HY.path.length;k++)for(let u=0;u<1;u+=.25)plotTake(lerp(HY.path[k-1][0],HY.path[k][0],u),lerp(HY.path[k-1][1],HY.path[k][1],u),4);
  for(const[x0,x1,z0,z1]of[HY.yard,HY.block,HY.pad,HY.way])for(let x=x0;x<x1+3;x+=6)for(let z=z0+(z0<20?1:3);z<z1+4;z+=6)take(Math.min(x,x1),Math.min(z,z1),5);
  /* grass in the paddock and round the yard, and none on the sand */
  turfAt=(x,z)=>{const[a,b]=HY.L(x,z);if(a<-90||a>45||b<5||b>90)return 1;const p=HY.pad,dx=Math.max(p[0]-a,a-14,0),dz=Math.max(p[2]-b,b-p[3],0);return .12+.88*smooth(2,24,Math.hypot(dx,dz));};
  bareAt=(x,z)=>{const[a,b]=HY.L(x,z);if(Math.abs(a)>240||Math.abs(b)>250)return false;for(const q of[HY.yard,HY.way,HY.block,HY.hay])if(a>q[0]-.2&&a<q[1]+.2&&b>q[2]-.2&&b<q[3]+.4)return true;
    if(a>12&&a<43&&b>33&&b<82)for(let k=1;k<HY.path.length;k++){const p=HY.path[k-1],q=HY.path[k],dx=q[0]-p[0],dz=q[1]-p[1],t=clamp(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz),0,1);if(Math.hypot(p[0]+dx*t-x,p[1]+dz*t-z)<1.5)return true;}
    const n=HTK.near(x,z);return!!n&&n.d<HTK.wide(n.s)+.1;};}
