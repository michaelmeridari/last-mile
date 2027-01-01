/* ---------- the Gathering: where it stands, and the way to it ----------
   Rose's idea. Out on the flat grass north of the long road, a good way east of the yurt: a few round tents, a line of horses, a round to race them on, and next to it
   somebody with a pair of clippers and more yaks than afternoons. Only sums here. js/algather.js puts it up and runs the racing, js/horses.js has its horses
   (HSITE.gath), js/horserun.js the clock (HRC.gath).
     GA              the place in its own metres: W(u,v) to the world, L(x,z) back. u east, v south
     GA.T            the round (horseRound in alpfarm.js)
     alGatherRoads() the track to it and the round itself, called by net.js after every other road there is */
const GA={x:49700,z:-32250,ox:0,oz:1,rx:1,rz:0,rot:0,W:(u,v)=>[49700+u,-32250+v],L:(x,z)=>[x-49700,z+32250],
  line:[[50.437,30.19],[50.40,30.42],[50.25,30.72],[50.16,31.05],[50.15,31.35],[50.02,31.62],[49.86,31.88],[49.74,32.06],[49.712,32.178]],
  /* the tents: [u, v, across, which way the door looks] */
  tents:[[-9,8,9.2,Math.PI],[-31,11,6.4,2.9],[-47,2,5.8,2.5],[20,16,6.6,3.4],[38,10,5.8,3.7],[-20,33,6.0,1.2]],
  yak:[-62,44,.42],ovoo:[62,36]};
GA.T=horseRound([[20,-36],[-60,-35],[-140,-50],[-200,-98],[-206,-160],[-140,-206],[-50,-192],[40,-212],[130,-206],[200,-160],[212,-98],[160,-52],[90,-37]].map(p=>GA.W(...p)),{half:3.4,jumps:[]});
/* is that in the camp, where no grass stands? 0: on trodden ground, 1: not ours */
const gaBare=(x,z)=>{const u=x-GA.x,v=z-GA.z;if(u<-240||u>240||v<-245||v>110)return 1;let k=smooth(0,16,Math.max(Math.abs(u+2)-62,Math.abs(v-4)-34));{const n=GA.T.near(x,z);if(n)k=Math.min(k,smooth(GA.T.half-.6,GA.T.half+1.4,n.d));}{const[a,b,r]=GA.yak,c=Math.cos(r),s=Math.sin(r),p=(u-a)*c-(v-b)*s,q=(u-a)*s+(v-b)*c;k=Math.min(k,smooth(0,5,Math.max(Math.abs(p-2)-8,Math.abs(q+1)-7)));}return k;};
function alGatherRoads(){RC.gallop={half:3.4,lim:30,pri:1.3,win:40,grade:.12};
  {const L=GA.line.map(p=>p.slice()),all=ALJ.K1all,[x0,z0]=alP(...L[1]),[px,pz]=alP(...L[0]);let b=null,bd=1e12;for(const p of all.pts){const d=(p.x-px)**2+(p.z-pz)**2;if(d<bd){bd=d;b=p;}}const l=Math.hypot(x0-b.x,z0-b.z),h=RC.b.half-.4;L[0]=[(b.x+(x0-b.x)/l*h)/KM,-(b.z+(z0-b.z)/l*h)/KM];
   const r=alMake('Gathering Track','altrk',dmCurve(L,6));Object.assign(r,{noTraffic:true,quiet:true,late:true});alBends(r,50);alHeights(r,ALRC.altrk.grade,110,[{i:0,y:b.y}]);r.pts[0].y=b.y;alAdd(r);GA.lane=ALJ.gath=r;for(let i=1;i<r.n;i++)alCut(r.pts[i-1],r.pts[i],r.half,false,true);}
  {const T=GA.T,P=[];/* it runs on a few metres over its own beginning, or there'd be a crack across it */const N=Math.round(T.len/5),D=T.len/N,X=4;for(let i=0;i<=N+X;i++)P.push(T.at(i*D,0));const r=alMake('The Round','algrass',P.map(p=>({x:p.x,z:p.z})),{wild:true,mat:'gallop',half:T.half,pri:1.3,noTraffic:true,quiet:true,late:true,still:true,fade:[0,0]});alBends(r,30);alHeights(r,.10,60,[]);
   /* the two ends of it are the same place */const a=r.pts[0].y,c=r.pts[N].y,m=(a+c)/2;r.pts.forEach((p,i)=>{p.y+=(m-a)*smooth(12,0,i)+(m-c)*smooth(12,0,N-i);});for(let i=0;i<=X;i++)r.pts[N+i].y=r.pts[i].y;alAdd(r);GA.round=r;for(let i=1;i<r.n;i++)alCut(r.pts[i-1],r.pts[i],r.half,false,true);}}
function alGatherPlot(){GA.y=groundH(GA.x,GA.z);for(const[u,v,w]of GA.tents){const[x,z]=GA.W(u,v);plotTake(x,z,w/2+1.5);}{const[u,v]=GA.yak,[x,z]=GA.W(u,v);plotTake(x,z,13);}{const[x,z]=GA.W(4,82);YARDS.push({x,z,r:19});}}
