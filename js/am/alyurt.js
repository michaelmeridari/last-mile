/* ---------- the yurt by the Plaits: where it stands, and the way to it ----------
   Rose's idea. A round tent for sale on a shelf of grass near the top of the river, on the side the sun gets to last, with wild horses that
   come and go as they please, one large dog, and no garage. Only sums here; js/alyurt.js puts it up when you come near, js/horses.js has the
   horses (HSITE.yurt), and its line in the list of homes is ALHOMES in js/ttlife.js.
     AY            the place in its own metres: W(u,v) to the world, L(x,z) back. u east, v south, which is where the door looks
     alYurtLane()  the track, called by net.js after every other road there is, so none of them moves
     alYurtPlot()  its plot, called by towns.js after every other plot, for the same reason */
const AY={x:41450,z:-34380,ox:0,oz:1,rx:1,rz:0,rot:0,R:4.5,W:(u,v)=>[41450+u,-34380+v],L:(x,z)=>[x-41450,z+34380],
  /* from the Old Way, up the east side of the valley, and it gives up a good way short: the rest is grass. Two bikes have been up it. It shows, a bit */
  line:[[40.60,30.84],[40.66,31.2],[40.72,31.6],[40.73,32.0],[40.80,32.35],[40.92,32.65],[41.01,32.95],[41.06,33.3],[41.17,33.65],[41.26,33.95],[41.325,34.13]]};
/* the round the horses do, for whoever's on one (HRC.yurt in js/horserun.js) */
AY.T=horseRound([[41480,-34356],[41560,-34342],[41636,-34372],[41655,-34440],[41600,-34498],[41500,-34520],[41400,-34556],[41290,-34596],[41195,-34560],[41160,-34470],[41205,-34386],[41290,-34330],[41372,-34314],[41430,-34330]],{half:2.4,jumps:[[120,'log',.46],[330,'boughs',.58],[560,'log',.52],[800,'boughs',.60],[1010,'log',.54]]});
function alYurtLane(){const O=ALJ['The Old Way'];if(!O)return;const L=AY.line.map(p=>p.slice()),[x0,z0]=alP(...L[1]);let b=null,bd=1e12;const[px,pz]=alP(...L[0]);for(const p of O.pts){const d=(p.x-px)**2+(p.z-pz)**2;if(d<bd){bd=d;b=p;}}
  /* it starts at the edge of the other one, not in the middle */
  const l=Math.hypot(x0-b.x,z0-b.z);L[0]=[(b.x+(x0-b.x)/l*(O.half-.4))/KM,-(b.z+(z0-b.z)/l*(O.half-.4))/KM];
  const r=alMake('Quiet Way','algrass',dmCurve(L,5));r.noTraffic=true;r.quiet=true;r.home=true;r.late=true;alBends(r,40);const S=ALSITES.yurt,fix=[{i:0,y:b.y}];alHeights(r,.12,90,fix);r.pts[0].y=b.y;
  alAdd(r);AY.lane=ALJ.quiet=r;for(let i=1;i<r.n;i++)alCut(r.pts[i-1],r.pts[i],r.half,false,false);}
function alYurtPlot(){const y=ALSITES.yurt.y;AY.y=y+.02;const s=DMHOUSE.alyurt={k:'alyurt',name:'The Long Quiet',x:AY.x,z:AY.z,ox:0,oz:1,rx:1,rz:0,y:AY.y,shed:null,hw:8,hd:9,levels:[],dm:true,al:true,front:{x:AY.x-4.6,z:AY.z+11.5}};
  SHELL_REQ.push({x:s.x,z:s.z,ox:0,oz:1,y:s.y,type:'home',home:'alyurt',name:s.name,drv:4});YARDS.push({x:s.x,z:s.z+3,r:13,home:1});plotTake(s.x,s.z,9);}
