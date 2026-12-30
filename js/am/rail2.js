/* ---------- the line to Portamare ----------
   The second railway: from a platform across the yard from the Marmot Line's at Larch Cross, over the village on arches, along the fields north of the M1,
   up beside the S1 past Castelvento, over the motorway on an iron bridge, and down the west side of the valley to the top of Portamare.
   It keeps to the lie of the land: no tunnels, a viaduct only where a road or a dip wants one. The sums are in rail.js, the track and trains in railway.js,
   train.js and railway2.js.
     rail2Bed()     called by net.js when every road is down
     rail2Plots()   called by towns.js once everything has a plot: level ground for the two stations */
const R2_LINE=[[22175,-15140],[22175,-15100],[22175,-15040],[22175,-14985],[22225,-14865],[22345,-14785],[22510,-14760],[23200,-14760],[24500,-14720],[26500,-14650],[28500,-14560],[30500,-14560],[32000,-14480],[33300,-14330],[34300,-14270],[35200,-13850],[35980,-13380],[36470,-12880],[36640,-12380],[36650,-11900],[36800,-11370],[37150,-10880],[37510,-10350],[37790,-9750],[37890,-9150],[37945,-8720],[38080,-8450],[38260,-8357],[38330,-8355],[38400,-8355],[38450,-8355]];
const R2X=[];      /* what it goes over: {r,s (local),y,hw: half how much of the line is above it} */
function rail2Bed(){if(!RAIL.pts.length||!LANDS.dalmalio||STNS[0].ry===undefined)return;const R=RAIL2,cv=new THREE.CatmullRomCurve3(R2_LINE.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');cv.arcLengthDivisions=1200;
  const r={pts:cv.getSpacedPoints(Math.ceil(cv.getLength()/10)).map(v=>({x:v.x,z:v.z}))};remeasure(r);const P_=r.pts,n=P_.length-1,len=r.len,st=len/n;
  /* every road it meets on the way */
  const near=new Map(),key=(x,z)=>Math.floor(x/120)+','+Math.floor(z/120);P_.forEach((p,i)=>{for(const a of[-1,0,1])for(const b of[-1,0,1]){const k=key(p.x+a*120,p.z+b*120);let l=near.get(k);if(!l)near.set(k,l=[]);if(l[l.length-1]!==i)l.push(i);}});
  for(const o of ROADS){if(o.tunnel)continue;for(let j=1;j<o.n;j++){const a=o.pts[j-1],b=o.pts[j],l=near.get(key(a.x,a.z));if(l)for(const i of l){if(!i)continue;const p=P_[i-1],q=P_[i],den=(q.x-p.x)*(b.z-a.z)-(q.z-p.z)*(b.x-a.x);if(Math.abs(den)<1e-6)continue;const u=((a.x-p.x)*(b.z-a.z)-(a.z-p.z)*(b.x-a.x))/den,v=((a.x-p.x)*(q.z-p.z)-(a.z-p.z)*(q.x-p.x))/den;
      if(u<0||u>=1||v<0||v>=1)continue;const sin=Math.abs(p.tx*a.tz-p.tz*a.tx)||.2,cos=Math.sqrt(1-sin*sin);R2X.push({r:o,s:lerp(p.s,q.s,u),y:lerp(a.y,b.y,v),hw:(halfAt(o,j,.5)+1.6+cos*5)/sin});}}}
  /* close to the ground, smoothed, never steeper than a train likes, and well clear of every road */
  const raw=P_.map(p=>rawH(p.x,p.z)),G=.021,y0=STNS[0].ry-RAIL_TOP,y1=raw[n-8]+.5,sm=(h,w)=>h.map((_,i)=>{let a=0,m=0;for(let j=Math.max(0,i-3*w);j<=Math.min(n,i+3*w);j+=Math.max(1,w>>2)){const g=Math.exp(-(((j-i)/w)**2)/2);a+=h[j]*g;m+=g;}return a/m;});
  let h=sm(raw,28);const pin=()=>{for(let i=0;i<=n;i++){for(const[y,d]of[[y0,P_[i].s-150],[y1,len-P_[i].s-150]]){const e=Math.max(0,d)*G;h[i]=clamp(h[i],y-e,y+e);}for(const x of R2X)h[i]=Math.max(h[i],x.y+7.4-G*Math.max(0,Math.abs(P_[i].s-x.s)-x.hw-14));}};
  pin();for(let q=0;q<3;q++){h=sm(h,7);pin();}h=sm(h,5);for(let i=0;i<=n;i++)h[i]=lerp(P_[i].s<len/2?y0:y1,h[i],smooth(125,210,Math.min(P_[i].s,len-P_[i].s)));P_.forEach((p,i)=>{p.y=h[i];p.tun=false;p.br=false;});
  /* off the ground on arches wherever there's a road beneath or it would want a high bank */
  const up=i=>P_[i].y-raw[i];for(let i=0;i<=n;i++){if(P_[i].br||!(up(i)>6.5||R2X.some(x=>Math.abs(x.s-P_[i].s)<x.hw+16)))continue;let a=i,b=i;while(a>0&&up(a-1)>=3.6)a--;while(b<n&&up(b+1)>=3.6)b++;for(let k=a;k<=b;k++)P_[k].br=true;}
  R.pts=P_;R.len=len;const X=P_.map(p=>p.x),Z=P_.map(p=>p.z);R.bb=[Math.min(...X)-60,Math.max(...X)+60,Math.min(...Z)-60,Math.max(...Z)+60];
  for(let i=1;i<=n;i++){const a=P_[i-1],b=P_[i],br=a.br&&b.br;if(b.x<WB.x1+70)nvCut(a,b,R.half,false,br);if(b.x>WB.x1-70)dmCut(a,b,R.half,false,br);}
  railTimes(1);
  for(const S of STNS.slice(2)){const p=railP(S.s);Object.assign(S,{x:p.x,z:p.z,ry:p.y,y:p.y+CAR_FLOOR,tx:p.tx,tz:p.tz,rot:Math.atan2(-p.tx,-p.tz)});}
  /* a lane from the S4 into the yard at Portamare. At Larch Cross the yard's already there */
  {const S=STNS[3],E=stW(S,27,YARD_.z0);let b=null,bd=1e12;for(const o of ROADS)if(o.name==='S4')for(const q of o.pts){const l=(q.x-E[0]-60)**2+(q.z-E[1])**2;if(l<bd){bd=l;b=q;}}
    if(b){const L=[[b.x,b.z],stW(S,27,YARD_.z0-34),E,stW(S,27,YARD_.z0+7)],c=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),m=Math.ceil(c.getLength()/4),q={name:'Via della Stazione',cls:'lane',half:2.9,pri:RC.lane.pri-.5,stn:true,land:'dalmalio',noTraffic:true,pts:c.getSpacedPoints(m).map(v=>({x:v.x,z:v.z,lim:30,ped:false,br:false,hp:false,k:0,cv:0}))};remeasure(q);
      const pins=[];for(let i=0;i<2;i++)pins.push({i,y:b.y});for(let i=0;i<5;i++)pins.push({i:m-i,y:S.y});const f=easeProfile(gradeLimit(q.pts.map(p=>rawH(p.x,p.z)),4,.08),60,pins);q.pts.forEach((p,i)=>p.y=f[i]);markDone(q);ROADS.push(q);DMROADS.push(q);S.road=q;for(let i=1;i<q.n;i++)dmCut(q.pts[i-1],q.pts[i],q.half);}}
}
function rail2Plots(){if(!RAIL2.len)return;for(const S of STNS.slice(2)){for(const z of[-24,-5,13]){const[x,q]=stW(S,27,z);addPad(x,q,21,S.y-.1);}{const[x,q]=stW(S,13,-14);addPad(x,q,9,S.y-.1);}}
  /* and nothing planted or built on the line */for(let i=0;i<RAIL2.pts.length;i+=1){const p=RAIL2.pts[i];plotTake(p.x,p.z,9);}}
