/* ---------- the railway: its line, its timetable, and the ground its stations stand on ----------
   The bed itself is levelled in norvale.js (RAIL). Everything here is sums; the track and stations are built in
   railway.js and the train in train.js.
   Along the line everything is measured by s, in metres from the buffers at Larch Cross. Local spaces, for a station or
   a carriage, have -z pointing up the line (towards Varnholt) and +x to the right of it, which is the platform side at
   both ends. So a yaw of 0 in there looks towards Varnholt.
   railP(s,off)      a point on the line: {x,y (top of the rail),z,tx,tz}, off metres to the right of the middle
   trainAt(k,t)      where train k (0 or 1) is at shared time t: {s,v,st (the station it's standing in, or -1),left,dir,leg,t}
   nextTrain(st,t)   seconds until the next one lets people on at station st (0: now), and until it leaves
   railSites()       called by net.js once every other road is down: the lane and level ground for each station
   There are two lines, each with two stations and two trains. The second (js/am/rail2.js) goes to Portamare; its s starts at RAIL2.base, so any s says which
   line it's on. Station st is on line st>>1, at its far end if st&1; train k is on line k>>1 */
const RAIL2={pts:[],len:0,half:4.5,tunnels:[],bb:null,base:1e5},RAILS=[RAIL,RAIL2];RAIL.base=0;
const railOf=s=>s>=5e4&&RAIL2.len?RAIL2:RAIL,railClamp=(l,s)=>clamp(s,RAILS[l].base,RAILS[l].base+RAILS[l].len);
const RAIL_TOP=.22,CAR_FLOOR=1.12;                 /* top of the rail above the bed; floors and platforms above the rail */
const TT_D=75;                                     /* how long a train stands at each end */
const RUN={C:0,H:0,s:null,v:null,dt:.25,meet:0,cant:null},RUN2={...RUN},RUNS=[RUN,RUN2],runOf=s=>s>=5e4&&RAIL2.len?RUN2:RUN;
const STNS=[{k:0,name:'Larch Cross',land:'aldmoor',s:75},{k:1,name:'Varnholt',land:'norvale',s:0},{k:2,name:'Larch Cross',land:'aldmoor',s:0},{k:3,name:'Portamare',land:'dalmalio',s:0}];
/* the station at the other end; the country it's in; and which of three ways a station's done up: 0 brick, 1 the alpine one, 2 plaster and tiles */
const stOther=k=>STNS[k^1],stLand=k=>({aldmoor:'Aldmoor',norvale:'Norvale',dalmalio:'Dalmalio'})[STNS[k].land],stLook=k=>k===1?1:k===3?2:0,stCol=k=>['#24443c','#7a2434','#2a5a8c'][stLook(k)];
/* which gate somebody has open, as one number: a station, and the hall's or the bikes' */
const gateNo=(k,n)=>k<2?k+2*n:k+2+2*n;
function railP(s,off){const R=railOf(s),L=R.pts;s-=R.base;let i=clamp(Math.floor(s/R.len*(L.length-1)),0,L.length-2);if(s<L[i].s&&i)i--;else if(s>L[i+1].s&&i<L.length-2)i++;
  const a=L[i],b=L[i+1],h=b.s-a.s,t=clamp((s-a.s)/h,0,1),t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=t3-2*t2+t,h2=3*t2-2*t3,h3=t3-t2,d0=6*t2-6*t,d1=3*t2-4*t+1,d3=3*t2-2*t,ya=(L[i+1].y-L[Math.max(0,i-1)].y)/(L[i+1].s-L[Math.max(0,i-1)].s),yb=(L[Math.min(L.length-1,i+2)].y-a.y)/(L[Math.min(L.length-1,i+2)].s-a.s);
  let x=h0*a.x+h1*h*a.tx+h2*b.x+h3*h*b.tx,z=h0*a.z+h1*h*a.tz+h2*b.z+h3*h*b.tz,tx=(d0*(a.x-b.x))/h+d1*a.tx+d3*b.tx,tz=(d0*(a.z-b.z))/h+d1*a.tz+d3*b.tz;const l=Math.hypot(tx,tz);tx/=l;tz/=l;
  if(off){x-=tz*off;z+=tx*off;}return{x,y:h0*a.y+h1*h*ya+h2*b.y+h3*h*yb+RAIL_TOP,z,tx,tz};}
/* the loop, up on the viaduct, where the two trains pass, each keeping left: how far over the track is */
const LOOP_OFF=2.25,LOOP_L=130;
const loopOff=(s,dir)=>{const d=Math.abs(s-runOf(s).meet);return d>LOOP_L+110?0:-dir*LOOP_OFF*smooth(LOOP_L+110,LOOP_L,d);};
/* how far the track leans into a bend, in radians */
const railCant=s=>{const R=railOf(s),c=runOf(s).cant,q=clamp((s-R.base)/R.len,0,1)*(c.length-1),i=Math.min(c.length-2,Math.floor(q));return lerp(c[i],c[i+1],q-i);};
function railTimes(l){l=l||0;const RAIL=RAILS[l],RUN=RUNS[l],S0=l?75:STNS[0].s,S1=RAIL.len-75;STNS[l*2].s=RAIL.base+S0;STNS[l*2+1].s=RAIL.base+S1;const T=RAIL.tunnels[0]||[RAIL.len*.5,RAIL.len*.9],dt=RUN.dt;
  /* steady over the fields so there's time to look, quicker through the long tunnel, gently out into the snow */
  const vc=l?s=>lerp(40,s>14000?70:86,smooth(500,2600,s)*smooth(RAIL.len-300,RAIL.len-2200,s)):s=>s<T[0]+60?52:s<T[1]-1200?lerp(52,125,smooth(T[0]+60,T[0]+900,s)):lerp(125,42,smooth(T[1]-1300,T[1]-100,s));
  let s=S0,v=0,V=[0];while(s<S1-.4&&V.length<4000){v=Math.min(v+1.2*dt,vc(s),Math.sqrt(2*.85*Math.max(.02,S1-s)));s+=v*dt;V.push(v);}
  const pad=12;V=[...new Array(pad).fill(0),...V,...new Array(pad).fill(0)];for(let q=0;q<2;q++)V=V.map((_,i)=>{let a=0,n=0;for(let k=i-10;k<=i+10;k++){a+=V[k]||0;n++;}return a/n;});V[0]=V[V.length-1]=0;
  let L=0;const D=[0];for(let i=1;i<V.length;i++)D.push(L+=(V[i]+V[i-1])/2*dt);const f=(S1-S0)/L;RUN.v=V.map(v=>v*f);RUN.s=D.map(d=>RAIL.base+S0+d*f);RUN.C=(V.length-1)*dt;RUN.H=RUN.C+TT_D;RUN.meet=runAt(RUN.C/2,l)[0];
  /* curvature either side of each point, smoothed, and none in the stations */
  const n=RAIL.pts.length,k=RAIL.pts.map((p,i)=>{const a=RAIL.pts[Math.max(0,i-4)],b=RAIL.pts[Math.min(n-1,i+4)];return Math.asin(clamp(a.tx*b.tz-a.tz*b.tx,-1,1))/(b.s-a.s);});
  let c=k.map((q,i)=>clamp(q*110,-.07,.07)*smooth(150,420,RAIL.pts[i].s)*smooth(150,420,RAIL.len-RAIL.pts[i].s));for(let q=0;q<2;q++)c=c.map((_,i)=>{let a=0,m=0;for(let j=Math.max(0,i-6);j<=Math.min(n-1,i+6);j++){a+=c[j];m++;}return a/m;});RUN.cant=c;}
/* [s, speed], t seconds after leaving Larch Cross. The way back is the same thing in reverse */
function runAt(t,l){const RUN=RUNS[l||0],q=clamp(t/RUN.dt,0,RUN.s.length-1),i=Math.min(RUN.s.length-2,Math.floor(q)),f=q-i,a=RUN.v[i],b=RUN.v[i+1];return[RUN.s[i]+(a*f+(b-a)*f*f/2)*RUN.dt,a+(b-a)*f];}
function trainAt(k,t){const l=k>>1,RUN=RUNS[l],H=RUN.H,q=t+(k&1)*H,leg=Math.floor(q/H),u=q-leg*H,dir=leg%2?-1:1,S=STNS[l*2+(dir>0?0:1)];
  if(u<TT_D)return{s:S.s,v:0,st:S.k,left:TT_D-u,dir,leg,t:u-TT_D};
  const r=u-TT_D,[s,v]=runAt(dir>0?r:RUN.C-r,l);return{s,v:v*dir,st:-1,left:RUN.C-r,dir,leg,t:r};}
const TRAIN_SHUT=5;                                /* the doors close this long before it goes */
function nextTrain(st,t){const l=st>>1,H=RUNS[l].H,k=l*2+(((Math.floor(t/H)%2)+2)%2===(st&1)?0:1),a=trainAt(k,t);   /* the one standing at st, or on its way there */
  if(a.st===st&&a.left>TRAIN_SHUT)return{k,board:0,go:a.left};const w=H-(t-Math.floor(t/H)*H);return{k:k^1,board:w,go:w+TT_D};}

/* ---- station ground ---- */
const YARD_={x0:15,x1:39,z0:-38,z1:27},PLAT={x0:1.62,x1:8.6,z0:-40,z1:40};
const stW=(S,x,z)=>[S.x-S.tz*x-S.tx*z,S.z+S.tx*x-S.tz*z],stL=(S,x,z)=>{const dx=x-S.x,dz=z-S.z;return[-dx*S.tz+dz*S.tx,-dx*S.tx-dz*S.tz];};
function railSites(){if(!RAIL.pts.length)return;railTimes();
  for(const S of STNS.slice(0,2)){const p=railP(S.s);Object.assign(S,{x:p.x,z:p.z,ry:p.y,y:p.y+CAR_FLOOR,tx:p.tx,tz:p.tz,rot:Math.atan2(-p.tx,-p.tz)});
    for(const z of[-24,-5,13]){const[x,q]=stW(S,27,z);addPad(x,q,21,S.y-.1);}{const[x,q]=stW(S,13,-14);addPad(x,q,9,S.y-.1);}
    /* a short lane from the nearest road */
    const e=S.k?[27,YARD_.z0]:[27,YARD_.z1],d=S.k?-1:1,E=stW(S,...e),want=S.k?E:[S.x+30,S.z+290],pick_=ROADS.filter(r=>S.k?r.name==='N3':r.name==='Larchwood Lane');let b=null,bd=1e12,br=null;for(const r of pick_)for(const q of r.pts){const l=(q.x-want[0])**2+(q.z-want[1])**2;if(l<bd){bd=l;b=q;br=r;}}
    if(!b)continue;const L=[[b.x,b.z],stW(S,27,e[1]+d*34),E,stW(S,27,e[1]-d*7)],cv=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),n=Math.ceil(cv.getLength()/4);
    const r={name:'Station Road',cls:'lane',half:2.9,pri:RC.lane.pri-.5,stn:true,pts:cv.getSpacedPoints(n).map(v=>({x:v.x,z:v.z,lim:30,ped:false,br:false,hp:false,k:0,cv:0}))};if(S.k){r.nv=true;r.land='norvale';}remeasure(r);
    const m=heightOnDone(b.x,b.z,20),y0=m?m.y:b.y,pins=[];for(let i=0;i<2;i++)pins.push({i,y:y0});for(let i=0;i<5;i++)pins.push({i:n-i,y:S.y});const h=easeProfile(gradeLimit(r.pts.map(p=>rawH(p.x,p.z)),4,.08),90,pins);r.pts.forEach((p,i)=>p.y=h[i]);
    markDone(r);ROADS.push(r);S.road=r;if(S.k){NVROADS.push(r);for(let i=1;i<r.n;i++)nvCut(r.pts[i-1],r.pts[i],r.half);}}}
