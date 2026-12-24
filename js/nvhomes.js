/* ---------- homes in Norvale: a mountain chalet, a cabin by a frozen lake, a miner's cottage and a flat behind a clock ----------
   The system is js/homes.js; this file is only what's Norvale's. Loaded before net.js, because two of them have lanes of their own:
     NVHOMES          joins the end of HOMES
     nvHomeLanes()    called by norvaleRoads(), after every other road has its height
     placeNvHomes()   called from towns.js once Norvale's shops and churches have their plots, before the rows of chalets
     NVPLANS          joins HPLANS: the insides and outsides
     updateNvHomes()  fires, chimney smoke and the clock */
const NVHOMES=[
  {k:'canary',b:'canary',lv:0,nv:1,name:'Canary Cottage',where:'Grubenau',price:2900,wall:0,about:'A miner\'s cottage with walls a yard thick, a range that never goes out and a tin bath in front of it'},
  {k:'clock',b:'clock',lv:0,nv:1,name:'The Clock Loft',where:'Varnholt',price:6400,wall:6,about:'Over the clockmaker\'s, behind the big clock. Handy for everything, and never late'},
  {k:'stillwater',b:'stillwater',lv:0,nv:1,name:'Stillwater Cabin',where:'Above Klarsee',price:8900,wall:0,about:'Logs, a stove and a jetty on a tarn of its own, at the end of a lane deep in the spruce. Not a roof or a lamp to be seen but yours'},
  {k:'abendrot',b:'abendrot',lv:0,nv:1,name:'Chalet Abendrot',where:'Above Edelfirn',price:19500,wall:0,about:'The big one. Out on its own shoulder of the mountain, 640 metres up, with an open fire, a hot tub for two and the whole valley below'}];
/* ---- 1. their lanes: [name, where it leaves the road, the way it goes] in map kilometres, how steep, which road, and how high it ends ---- */
const NVLANES=[['Abendrot Lane',[[23.955,27.44],[23.87,27.565],[23.76,27.665],[23.63,27.76],[23.49,27.80],[23.35,27.765],[23.2,27.735],[23.06,27.712],[22.94,27.70],[22.86,27.692],[22.79,27.677],[22.746,27.656],[22.7268,27.636]],.085,'N2',643],
  ['Stillwater Lane',[[17.084,27.135],[17.02,27.112],[16.965,27.06],[16.91,27.032],[16.855,27.043],[16.805,27.022],[16.772,26.975],[16.7375,26.9685],[16.7024,26.9981]],.06,'N3',150.8]];
/* Stillwater stood on Klarsee's own shore until Michael wanted it out of sight of the town. The wild animals chose their places while it did, so
   its old lane is kept as a ghost for them and nobody else (while SLOFF is on, as with the sled track): that way none of them has moved */
const STWAS={lane:['Stillwater Lane',[[17.25,25.37],[17.17,25.385],[17.08,25.41],[17.0,25.406],[16.95,25.414],[16.926,25.420]],.06,'N3',119.15],x:16908.5,z:-25440.5};
function nvHomeLanes(){const make=([name,l,g,from,up])=>{const W_=l.map(WP);
    /* leave the big road exactly where it runs */
    {let b=null,bd=1e12;for(const r of NVROADS)if(r.name===from&&!r.tunnel)for(const p of r.pts){const d=(p.x-W_[0][0])**2+(p.z-W_[0][1])**2;if(d<bd){bd=d;b=p;}}if(!b)return null;W_[0]=[b.x,b.z];}
    const cv=new THREE.CatmullRomCurve3(W_.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),n=Math.ceil(cv.getLength()/NVSTEP);
    const r={name,cls:'lane',half:2.7,pri:RC.lane.pri-.5,home:true,nv:true,land:'norvale',tunnel:false,pts:cv.getSpacedPoints(n).map(v=>({x:v.x,z:v.z,lim:30,ped:false,br:false,hp:false}))};remeasure(r);
    r.pts.forEach((p,i)=>{const a=r.pts[Math.max(0,i-3)],b=r.pts[Math.min(r.n-1,i+3)];p.k=Math.acos(clamp(a.tx*b.tx+a.tz*b.tz,-1,1))/Math.max(1,b.s-a.s);p.cv=Math.sign(a.tx*b.tz-a.tz*b.tx);p.t=nvRaw(p.x,p.z);});
    const m=heightOnDone(r.pts[0].x,r.pts[0].z,25),pins=m?[0,1,2].map(i=>({i,y:m.y})):[];for(let i=1;i<4;i++)pins.push({i:r.n-i,y:up});const h=nvProfile(r.pts,r.pts.map(()=>g),130,pins,r.len/(r.n-1));r.pts.forEach((p,i)=>p.y=h[i]);
    return r;};
  for(const L of NVLANES){const w=L[0]===STWAS.lane[0],o=w&&make(STWAS.lane),r=make(L);if(!r)continue;markDone(r);ROADS.push(r);NVROADS.push(r);const cut=(q,k)=>{for(let i=1;i<q.n;i++){nvCut(q.pts[i-1],q.pts[i],q.half,false,false);if(k)NVS[NVS.length-1][k]=true;}};cut(r,w?'sl':'');if(o){r.was=o;cut(o,'gh');}}}
/* ---- 2. their plots ---- */
function placeNvHomes(){const take=(k,s,w,pads,name)=>{HSITES[k]=s;for(const[u,v,r]of pads)addPad(s.x+s.oz*u+s.ox*v,s.z-s.ox*u+s.oz*v,r,s.y);YARDS.push({x:s.front.x,z:s.front.z,r:12,home:1},{x:s.x,z:s.z,r:w/2+4,home:1});SHELL_REQ.push({x:s.x,z:s.z,ox:s.ox,oz:s.oz,y:s.y,type:'home',home:k,name,drv:w/2});plotTake(s.x,s.z,w*.7);};
  /* the two with lanes: where the lane stops is the edge of the yard; c is the middle of the house, out which way the front looks */
  const own=(k,lane,c,out,up,w,pads,name,far)=>{const r=ROADS.find(r=>r.name===lane);if(!r)return;const[x,z]=WP(c),l=Math.hypot(...out),e=r.pts[r.n-1];take(k,{x,z,ox:out[0]/l,oz:-out[1]/l,y:e.y+up,p:e,pv:false,front:{x:e.x,z:e.z}},w,pads,name);const s=HSITES[k];
    /* nothing planted in the way of the view */
    for(let d=16;d<(far||150);d+=13)for(let q=-1;q<=1;q++)plotTake(s.x+s.ox*d+s.oz*q*d*.42,s.z+s.oz*d-s.ox*q*d*.42,9);};
  /* the cottage and the flat find themselves a level bit of street, as the houses in Aldmoor do */
  const plot=(place,cls,w,d,gap,pad,score)=>{const p=PLACES.find(p=>p.name===place&&p.land),c=[];if(!p)return null;for(const r of NVROADS){if(!cls.includes(r.cls)||r.tunnel||r.home)continue;for(let i=6;i<r.n-7;i++){const q=r.pts[i],D=Math.hypot(q.x-p.x,q.z-p.z);if(D<p.R*.9&&!q.br)c.push({r,i,d:score(D,q,r)});}}c.sort((a,b)=>a.d-b.d);
    for(const q of c)for(const e of[1,-1]){const s=homePlot([{...q,side:[e]}],w,d,gap,pad);if(s&&plotFree(s.x,s.z,w*.55)&&nvClear(s.x,s.z,w*.6)&&nvEdge(s.x+s.ox*-d*.5,s.z+s.oz*-d*.5)>2)return s;}return null;};
  {const s=plot('Grubenau',['street','b'],19,15,4,13,D=>Math.abs(D-190));if(s)take('canary',s,18,[[0,0,13],[0,8,9]],'Canary Cottage');}
  {const s=plot('Varnholt',['street'],17,15,2.6,12,D=>Math.abs(D-210));if(s)take('clock',s,16,[[0,0,12],[0,8,8]],'The Clock Loft');}
  {/* the old plot by Klarsee is left as a field: no chalet moves in, and so none moves along */const l=Math.hypot(.97,.22),ox=-.97/l,oz=-.22/l;plotTake(STWAS.x,STWAS.z,17*.7);for(let d=16;d<150;d+=13)for(let q=-1;q<=1;q++)plotTake(STWAS.x+ox*d+oz*q*d*.42,STWAS.z+oz*d-ox*q*d*.42,9);}
  {const n=PADS.length;own('stillwater','Stillwater Lane',[16.6955,27.0248],[-.76,.65],.12,17,[[0,-1,12],[11,0,9],[-3,5,7],[1.7,9.5,5.5],[1.7,12.5,4],[6,-7,6],[15,-13,7.5]],'Stillwater Cabin',45);for(let i=n;i<PADS.length;i++)PADS[i].sl=true;
    const s=HSITES.stillwater;if(s){s.lev=NVL.find(l=>l.name==='Stillwater').lev;NVFINE.push({x:s.x+s.oz*4+s.ox*5,z:s.z-s.ox*4+s.oz*5,r:70,core:40});}}
  own('abendrot','Abendrot Lane',[22.7035,27.6400],[-.47,-.88],0,24,[[0,-4,15],[11,-6,12],[18,0,12],[21,-8,8],[0,3,11]],'Chalet Abendrot');nvTrees();}
/* ---- 3. shapes they share ---- */
/* one face of a wall with a slanting top or bottom: from u0 to u1 along ax at p, looking towards s; a the heights at the bottom, t at the top */
function nvTrap(b,ax,p,s,u0,u1,a0,a1,t0,t1,c,fa,fb){t0=Math.max(t0,a0+.002);t1=Math.max(t1,a1+.002);const A=(u,y)=>ax==='x'?[u,y,p]:[p,y,u],fl=(ax==='x')===(s>0),q=fl?[[u0,a0],[u1,a1],[u1,t1],[u0,t0]]:[[u1,a1],[u0,a0],[u0,t0],[u1,t1]];b.quad(...q.map(k=>A(...k)),c,fa&&q.map(([u,y])=>[u+40,y+(fa[2]||0),fa[0],fa[1]]),fb||[60,99]);}
const NVH={tim:0x6b4529,tim2:0x5a3a26,beam:0x3c2718,trim:0x7a5230,stone:0x77726a,snow:new THREE.Color(.70,.745,.82)};
/* a broad low roof with a foot of snow on it, deep eaves, rafters showing and icicles. The ridge runs front to back, or along x with o.ax */
function nvRoof(p,o){const{w,H,rise}=o,ov=o.ov??1.2,yR=H+rise,X=w+ov,yE=H-rise*ov/w,T=o.T??.42,z0=o.z0,z1=o.z1,cx=o.cx||0,cz=o.cz||0,sn=NVH.snow,bm=NVH.beam,sd=o.seed||.4,L=z1-z0,M=o.ax==='x'?(q=>[cx+q[2],q[1],cz-q[0]]):(q=>[cx+q[0],q[1],cz+q[2]]),r=mulberry(sd*9999|0),Q=(f,a,c,e,g,col,fa)=>f?p.quad(M(a),M(c),M(e),M(g),col,fa):p.quad(M(c),M(a),M(g),M(e),col,fa),sf=[[0,0,8,sd],[X,0,8,sd],[X,L,8,sd],[0,L,8,sd]];
  for(const s of[-1,1]){const f=s>0;
    Q(f,[s*X,yE,z1],[s*X,yE,z0],[0,yR+.02,z0],[0,yR+.02,z1],bm);Q(f,[0,yR-.14,z1],[0,yR-.14,z0],[s*X,yE-.16,z0],[s*X,yE-.16,z1],0x6a482c);
    /* the snow: a fat rounded edge, then the slope */
    Q(f,[s*(X+.03),yE+.03,z1],[s*(X+.03),yE+.03,z0],[s*(X-.04),yE+T*.72,z0+.05],[s*(X-.04),yE+T*.72,z1-.05],sn);Q(f,[s*(X-.04),yE+T*.72,z1-.05],[s*(X-.04),yE+T*.72,z0+.05],[s*(X-.42),yE+T+.42*rise/w,z0+.14],[s*(X-.42),yE+T+.42*rise/w,z1-.14],sn);
    Q(f,[s*(X-.42),yE+T+.42*rise/w,z1-.14],[s*(X-.42),yE+T+.42*rise/w,z0+.14],[0,yR+T+.04,z0+.14],[0,yR+T+.04,z1-.14],sn,sf);
    for(const[z,k]of[[z1,1],[z0,-1]]){const g=s*k<0;Q(g,[s*X,yE-.16,z],[0,yR-.14,z],[0,yR+.05,z],[s*X,yE+.05,z],NVH.trim);
      Q(g,[s*X,yE+.03,z],[0,yR+.03,z],[0,yR+T*.7,z-k*.05],[s*(X-.04),yE+T*.72,z-k*.05],sn);Q(g,[s*(X-.04),yE+T*.72,z-k*.05],[0,yR+T*.7,z-k*.05],[0,yR+T+.04,z-k*.14],[s*(X-.42),yE+T+.42*rise/w,z-k*.14],sn);}
    /* rafter ends, and icicles off the gutterless edge */
    for(let z=z0+.35;z<z1-.2;z+=.95){const a=[s*(X-.05),yE-.16,z],c=[s*(w-.1),H-.16+rise*.1/w,z];p.tube(M(a),M(c),.07,.07,4,bm);}
    if(!o.plain)for(let z=z0+.2;z<z1-.2;z+=.16+r()*.42){const h=.10+r()*r()*.62;p.tube(M([s*(X-.01),yE-.02,z]),M([s*(X-.01),yE-.02-h,z]),.022+h*.02,.003,5,0xb4cbdc);}}
  /* purlins sticking out under the gable */
  for(const u of[-.62,0,.62])for(const[a,c]of[[z1-.12,z1-1.7],[z0+.12,z0+1.0]]){const y=yR-rise*Math.abs(u)-.28,m=M([u*w,y,(a+c)/2]),hx=o.ax==='x'?Math.abs(a-c)/2:.09,hz=o.ax==='x'?.09:Math.abs(a-c)/2;p.box(m[0]-hx,y-.11,m[2]-hz,m[0]+hx,y+.11,m[2]+hz,bm,true);}}
const nvRoofY=(o,u)=>o.H+o.rise*(1-Math.abs(u)/o.w);
/* a stone chimney with a snowy cap; its top is where the smoke starts */
function nvChim(p,B,x,z,y,h,w){w=w||.45;boxB(p,x-w,z-w,x+w,z+w,y,h,new THREE.Color(0x8d8578),8,8,8,.31);p.box(x-w-.08,y+h,z-w-.08,x+w+.08,y+h+.14,z+w+.08,0x6d675d,true);for(const s of[-1,1])for(const t of[-1,1])p.box(x+s*w*.8-.06,y+h+.14,z+t*w*.8-.06,x+s*w*.8+.06,y+h+.42,z+t*w*.8+.06,0x6d675d);p.box(x-w-.02,y+h+.42,z-w-.02,x+w+.02,y+h+.5,z+w+.02,0x6d675d,true);p.box(x-w,y+h+.5,z-w,x+w,y+h+.68,z+w,NVH.snow);(B.smoke=B.smoke||[]).push([x,y+h+.35,z]);}
/* somewhere dry for the bike: open to the front, with its doors folded back, a bench and whatever ends up in garages. o.logs: built of plain boards */
function nvGarage(p,x0,x1,z0,z1,h,rise,o){const m=(x0+x1)/2,C=new THREE.Color(o.c||0x6b4529);for(const[a,c,d,e]of[[x0,x0+.2,z0,z1],[x1-.2,x1,z0,z1],[x0,x1,z0,z0+.2]]){if(o.wood){const f=[10.9,.14,3.4];for(const[q,k]of[[e,1],[d,-1]])nvTrap(p,'x',q,k,a,c,-1.4,-1.4,h,h,C,f);for(const[q,k]of[[c,1],[a,-1]])nvTrap(p,'z',q,k,d,e,-1.4,-1.4,h,h,C,f);}else boxB(p,a,d,c,e,-1.4,h+1.4,C,10.9,10.9,10.9,.14);p.box(a-.01,-1.4,d-.01,c+.01,.3,e+.01,NVH.stone);HX.solid.push([a,c,d,e]);}p.box(x0,h-.25,z1-.2,x1,h,z1,NVH.beam,true);for(const x of[x0,x1-.24])p.box(x-.015,0,z1-.24,x+.255,h,z1+.02,NVH.beam);
  nvRoof(p,{w:(x1-x0)/2,H:h,rise,z0:z0-.45,z1:z1+1.1,ov:.6,cx:m,seed:.5+x0*.013,T:.38});for(const[a,c,z]of[[x0,x1,z1],[x1,x0,z0]])p.tri([a,h,z],[c,h,z],[m,h+rise,z],0x7a5230);p.quad([x0,h-.02,z0],[x1,h-.02,z0],[x1,h-.02,z1],[x0,h-.02,z1],0x5a4632);
  HX.gdoor={x0:x0+.24,x1:x1-.24,z:z1+.03,h:h-.30,c:o.door||0x8a2a3a};p.box(x0+.3,.84,z0+.25,x1-.3,.90,z0+.85,0x8a6a48,true);for(const q of[x0+.4,x1-.4])p.box(q-.05,0,z0+.3,q+.05,.84,z0+.8,0x6a4a30);HX.solid.push([x0,x1,z0,z0+.9]);for(const y of[.10,.26])p.geo(new THREE.TorusGeometry(.25,.075,8,20),Q=>Q.set(0x1c1d20),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x1-.7,y,z0+1.35));p.box(x0+.6,.9,z0+.35,x0+1.1,1.15,z0+.65,0xb03a2a,true);
  if(o.sledge){for(const s of[-.22,.22]){p.tube([m-.7,1.55+s,z0+.26],[m+.75,1.55+s,z0+.26],.02,.02,5,0x9a7a52);p.tube([m+.75,1.55+s,z0+.26],[m+.95,1.55+s,z0+.48],.02,.02,5,0x9a7a52);}for(let k=0;k<6;k++)p.box(m-.6+k*.22,1.3,z0+.28,m-.5+k*.22,1.8,z0+.31,0xa8623a,true);}
  /* a snow shovel by the door */
  p.tube([x1-.5,.05,z1-.42],[x1-.42,1.35,z1-.30],.018,.018,5,0xa87c4e);p.box(x1-.72,.02,z1-.46,x1-.28,.42,z1-.42,0xc4322c,true);
  HX.lamps.push([m,h-.14,(z0+z1)/2]);HX.drive=[x0,x1,z0,z1];}
/* logs stacked under the eaves */
function nvLogs(p,x0,x1,z,h,c){boxB(p,x0,z,x1,z+.42,0,h,new THREE.Color(c||0x93704c),11.7,11.7,11.7,.37);p.box(x0-.05,h,z-.04,x1+.05,h+.12,z+.5,NVH.snow);HX.solid.push([x0,x1,z,z+.42]);}
/* a string of small warm lights: points to hang between. They come on with the street lamps */
const NVBULB=[];
function nvLights(B,pts,sag){const p=new GB();for(let k=1;k<pts.length;k++){const a=pts[k-1],c=pts[k],l=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),n=Math.max(2,Math.round(l/.42)),at=t=>[lerp(a[0],c[0],t),lerp(a[1],c[1],t)-Math.sin(t*Math.PI)*(sag??.12),lerp(a[2],c[2],t)];for(let i=0;i<n;i++){const u=at(i/n),v=at((i+1)/n);p.tube(u,v,.008,.008,3,0x222018);p.cbox(u[0],u[1]-.05,u[2],.055,.075,.055,0xffd9a0,true);}}
  const m=new THREE.Mesh(p.build(),nvBulbMat);B.g.add(m);}
const nvBulbMat=new THREE.MeshBasicMaterial({vertexColors:true,color:0x8a7a60});
/* fire you can watch (fire.js) */
const nvFire=(g,x,y,z,rot,w,h,o)=>fireAt(g,x,y,z,rot,w,h,o);
/* a low wall of dry stone with snow lying along it and a stouter pillar every few metres, through points [x,z] on the ground beside a house. Nobody goes over it.
   way runs with the drop on its left; what's solid is a block to each bay, going on 4 m beyond the wall that way, so a fast bike can't skip through between two frames */
function nvParapet(B,way){const cv=new THREE.CatmullRomCurve3(way.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),n=Math.max(3,Math.round(cv.getLength()/3.6))*3,P_=cv.getSpacedPoints(n),g=new GB(),W=.21,H=.74,c=new THREE.Color(),
    N=P_.map((_,i)=>{const a=P_[Math.max(0,i-1)],b=P_[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z);return[-(b.z-a.z)/l,(b.x-a.x)/l];}),at=(i,o,y)=>[P_[i].x+N[i][0]*o,y,P_[i].z+N[i][1]*o];
  for(let i=1;i<=n;i++){const Q=(o0,y0,o1,y1,col)=>g.quad(at(i-1,o0,y0),at(i,o0,y0),at(i,o1,y1),at(i-1,o1,y1),col);c.set(STONE).multiplyScalar(.93+.14*hash2(i,way.length));
    Q(W,-3.4,W,H,c);Q(-W,H,-W,-3.4,c);                                                                        /* both faces */
    Q(W+.06,H,W+.06,H+.09,STONE2);Q(-W-.06,H+.09,-W-.06,H,STONE2);Q(W,H,W+.06,H,STONE2);Q(-W-.06,H,-W,H,STONE2); /* flat stones along the top */
    const t=.13+.05*hash2(i>>1,7),u=.13+.05*hash2((i-1)>>1,7),q=[[W+.08,H+.07,0],[W-.02,H+.09,1],[-W+.02,H+.09,1],[-W-.08,H+.07,0]];for(let k=1;k<4;k++){const A=q[k-1],D=q[k];g.quad(at(i-1,A[0],A[1]+u*A[2]),at(i,A[0],A[1]+t*A[2]),at(i,D[0],D[1]+t*D[2]),at(i-1,D[0],D[1]+u*D[2]),SNOWC);}
    if(i%3===0){const a=P_[i-3],b=P_[i],D=2.1,l=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,o=D-.36,[x,z]=toWorld(B,(a.x+b.x)/2+uz*o,(a.z+b.z)/2-ux*o),[x0,z0]=toWorld(B,a.x,a.z),[x1,z1]=toWorld(B,b.x,b.z);addRect(x,z,D,l/2+.12,Math.atan2(x1-x0,z1-z0),B.y-4,B.y+4);}}
  for(let i=0;i<=n;i+=3){g.at(P_[i].x,0,P_[i].z,Math.atan2(N[i][0],N[i][1]));g.box(-.30,-3.4,-.30,.30,1.0,.30,STONE);g.box(-.36,1.0,-.36,.36,1.09,.36,STONE2,true);
    g.quad([-.35,1.09,.35],[.35,1.09,.35],[.22,1.27,.22],[-.22,1.27,.22],SNOWC);g.quad([.35,1.09,-.35],[-.35,1.09,-.35],[-.22,1.27,-.22],[.22,1.27,-.22],SNOWC);g.quad([.35,1.09,.35],[.35,1.09,-.35],[.22,1.27,-.22],[.22,1.27,.22],SNOWC);g.quad([-.35,1.09,-.35],[-.35,1.09,.35],[-.22,1.27,.22],[-.22,1.27,-.22],SNOWC);g.quad([-.22,1.27,.22],[.22,1.27,.22],[.22,1.27,-.22],[-.22,1.27,-.22],SNOWC);}
  const m=new THREE.Mesh(g.build(),stoneMat);m.castShadow=m.receiveShadow=true;B.g.add(m);}
/* ---- furniture that only Norvale has, in the manner of HF ---- */
const HFN={
  /* a fleece: a ragged oval in two layers, y how high it lies */
  skin(b,x,z,rot,y,l,w,c){HF.at(b,x,z,rot);b.st(3);const C=new THREE.Color(c||0xf1ece0),D=C.clone().multiplyScalar(.86),N=26,ring=(k,Y,col)=>{const pt=i=>{const a=i/N*Math.PI*2,r=(1+.10*Math.sin(a*3+1)+.07*Math.sin(a*7)+.05*(i%2))*k;return[Math.sin(a)*w*r,Y,Math.cos(a)*l*r*(1+.08*Math.cos(a*2))];};for(let i=0;i<N;i++)b.tri([0,Y+.012,0],pt(i),pt(i+1),col);};ring(1,y+.012,D);ring(.84,y+.03,C);ring(.5,y+.042,C);HF.end(b);},
  /* the big open fire: a chimney breast of stone as wide as a car, going up through the house. h: how high it's built in here */
  hearth(b,g,x,z,rot,h,o){o=o||{};HF.at(b,x,z,rot);const S=0x9c9484,W=o.w||1.7,m=.86;b.st(10);b.box(-W,0,0,-m,1.45,.85,S);b.box(m,0,0,W,1.45,.85,S);b.box(-W,1.45,0,W,h,.85,S);b.st(0);b.box(-m,0,0,m,1.45,.05,0x1e1815);for(const s of[-1,1])b.quad(...(s>0?[[m-.01,0,.85],[m-.01,0,.05],[m-.01,1.45,.05],[m-.01,1.45,.85]]:[[-m+.01,0,.05],[-m+.01,0,.85],[-m+.01,1.45,.85],[-m+.01,1.45,.05]]),0x2a221d);b.quad([-m,1.44,.05],[m,1.44,.05],[m,1.44,.85],[-m,1.44,.85],0x1e1815);
    b.st(10);b.box(-W,0,.85,W,.30,1.45,0x8a8375,true);b.st(2);b.box(-W-.05,.30,.0,W+.05,.35,1.5,0x4a4d50,true);b.st(7);b.box(-W-.12,1.42,-.0,W+.12,1.62,1.02,0x4a2f1f,true);
    /* logs and a grate */
    b.st(9);for(const s of[-.42,.42]){b.tube([s,.35,.62],[s,.62,.62],.018,.018,6,0x22242a);b.tube([s,.44,.2],[s,.44,.62],.016,.016,6,0x22242a);}b.st(7);for(let k=0;k<5;k++)b.tube([-.5+k*.03,.50+(k>2?.13:0),.24+(k%3)*.13],[.5-k*.04,.50+(k>2?.13:0),.28+(k%3)*.12],.065,.06,8,k%2?0x3a2418:0x5a3a24,true);b.st(6);b.box(-.45,.37,.2,.45,.42,.56,0xff7a2a,true);
    HF.sol(b,-W,W,0,1.45);HF.end(b);const c=Math.cos(rot),s=Math.sin(rot);nvFire(g,x+.40*s,.42,z+.40*c,rot,1.15,.95,{floor:.36});if(b.seat)for(const q of[-W+.35,W-.35]){b.at(x,0,z,rot);b.seat(q,1.2,Math.PI,.37);b.m=null;}},
  /* a stack of split logs in a niche or against a wall */
  logs(b,x,z,rot,w,h){HF.at(b,x,z,rot);b.st(7);const r=mulberry(Math.abs(x*977+z*31)|0);for(let y=.07;y<h;y+=.125)for(let q=-w+.07;q<w;q+=.13)b.tube([q+(Math.round(y/.125)%2)*.06,y,.03],[q+(Math.round(y/.125)%2)*.06,y,.40+r()*.04],.062,.06,6,_gc.set(0x9a7450).multiplyScalar(.7+r()*.5).clone(),true);HF.sol(b,-w,w,0,.44);HF.end(b);},
  /* a corner bench in pine with a table: two sides against walls */
  stamm(b,x,z,w,d,c){b.st(7);const C=0xa87c4e;b.box(x,0,z,x+w,.44,z+.42,C);b.box(x,.44,z,x+w,.50,z+.44,c,true);b.box(x,.50,z,x+w,1.05,z+.07,C,true);b.box(x,0,z+.42,x+.42,.44,z+d,C);b.box(x,.44,z+.44,x+.44,.50,z+d,c,true);b.box(x,.50,z,x+.07,1.05,z+d,C,true);
    b.st(3);for(const[X,Z,k]of[[x+.75,z+.12,0],[x+w-.35,z+.12,1],[x+.12,z+.95,2]])b.ball(X,.68,Z+.06,.17,[0xa83a30,0xf0ece2,0xa83a30][k],.16);
    for(let q=x+.95;q<x+w-.1;q+=.62)b.seat(q,z+.26,Math.PI,.5);for(let q=z+.95;q<z+d-.1;q+=.62)b.seat(x+.26,q,-Math.PI/2,.5);b.solids.push([x,x+w,z,z+.42],[x,x+.42,z,z+d]);},
  /* two crossed pairs of old skis with their poles, on a wall */
  skis(b,x,y,z,rot,c){b.at(x,y,z,rot);b.st(7);for(const s of[-1,1]){const dx=.42*s,q=(a,e,u,C)=>{b.quad([a[0]-u,a[1],.03+(s>0?.03:0)],[a[0]+u,a[1],.03+(s>0?.03:0)],[e[0]+u,e[1],.03+(s>0?.03:0)],[e[0]-u,e[1],.03+(s>0?.03:0)],C);};q([-dx,-.85],[dx,.85],.045,c||0x9a5a34);q([dx,.85],[dx*1.16,1.02],.045,c||0x9a5a34);b.st(9);b.box(-.05+dx*.02,-.06,.03,.05+dx*.02,.06,.09,0x2b2b2e,true);b.st(7);b.tube([-dx*1.5,-.8,.05],[dx*1.5,.72,.05],.012,.012,5,0xc9a878);b.tube([-dx*1.42,-.70,.03],[-dx*1.42,-.70,.06],.07,.07,10,0x6a4a30,true);}b.m=null;},
  /* a cuckoo clock */
  cuckoo(b,x,y,z,rot){b.at(x,y,z,rot);b.st(7);b.box(-.15,-.16,.0,.15,.16,.13,0x5a3822,true);for(const s of[-1,1]){const a=[s*.24,.10,.18],c=[0,.32,.18],e=[0,.32,0],f=[s*.24,.10,0];s>0?b.quad(a,f,e,c,0x3f2616):b.quad(f,a,c,e,0x3f2616);}b.tri([-.18,.14,.14],[.18,.14,.14],[0,.29,.14],0x6b4529);b.st(0);b.tube([0,-.02,.13],[0,-.02,.145],.09,.09,16,0xf0e6cc,true);b.box(-.045,.14,.142,.045,.23,.146,0xc8a24a,true);b.st(9);b.box(-.006,-.02,.147,.006,.05,.15,0x1a1a1a);b.box(-.006,-.026,.147,.045,-.014,.15,0x1a1a1a);for(const s of[-.06,.06]){b.tube([s,-.16,.07],[s,-.55-s,.07],.004,.004,3,0xc9b26a);b.tube([s,-.55-s,.07],[s,-.68-s,.07],.022,.016,7,0x4a3420,true);}b.tube([0,-.16,.05],[0,-.42,.05],.005,.005,3,0x5a3822);b.tube([0,-.42,.04],[0,-.42,.055],.04,.04,12,0xc9a45a,true);b.m=null;},
  /* a wheel of candle bulbs on a chain, for a room with a high roof. ch: where the chain goes up to */
  wheel(b,x,y,z,R,ch){b.st(9);const I=0x24221f,N=10;for(let i=0;i<24;i++){const a=i/24*6.2832,c=(i+1)/24*6.2832;b.tube([x+Math.cos(a)*R,y,z+Math.sin(a)*R],[x+Math.cos(c)*R,y,z+Math.sin(c)*R],.035,.035,6,I);}for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;b.tube([x,y,z],[x+Math.cos(a)*R,y,z+Math.sin(a)*R],.022,.022,5,I);b.tube([x+Math.cos(a)*R,y,z+Math.sin(a)*R],[x,y+.9,z],.008,.008,4,I);}b.tube([x,y+.9,z],[x,ch,z],.014,.014,5,I);
    for(let k=0;k<N;k++){const a=k/N*6.2832,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R;b.st(0);b.tube([X,y+.02,Z],[X,y+.16,Z],.03,.03,8,0xf2ead6);b.st(6);b.tube([X,y+.16,Z],[X,y+.26,Z],.026,.004,7,0xffd890,true);}},
  antlers(b,x,y,z,rot){b.at(x,y,z,rot);b.st(7);b.box(-.12,-.2,0,.12,.16,.03,0x5a3822,true);b.st(0);const C=0xcdbb98;b.ball(0,.02,.05,.05,0xe6dcc4,.07);for(const s of[-1,1]){const P_=[[0,.08,.05],[.12,.2,.12],[.26,.42,.16],[.24,.66,.12]];for(let k=1;k<4;k++)b.tube([s*P_[k-1][0],P_[k-1][1],P_[k-1][2]],[s*P_[k][0],P_[k][1],P_[k][2]],.022-.004*k,.02-.004*k,6,C);for(const[k,a,c]of[[1,.16,.30],[2,.42,.50],[2,.18,.56]])b.tube([s*P_[k][0],P_[k][1],P_[k][2]],[s*a,c+.08,P_[k][2]+.1],.013,.004,5,C);}b.m=null;},
  /* a row of cowbells on a rail, big to small */
  bells(b,x,y,z,rot,n){b.at(x,y,z,rot);b.st(7);b.box(-n*.13-.06,.0,0,n*.13+.06,.06,.05,0x5a3822,true);for(let k=0;k<n;k++){const q=-n*.13+.13+k*.26,s=1-k*.10;b.st(3);b.box(q-.035*s,-.12*s,.03,q+.035*s,.02,.05,[0xa83a30,0x2c4a68,0x2f5a4a][k%3]);b.st(9);b.tube([q,-.12*s,.075],[q,-.30*s,.075],.05*s,.095*s,10,0xc09a48);b.ball(q,-.31*s,.075,.022*s,0x8a6a2a);}b.m=null;},
  /* a tub in the snow for two, with its own little stove. Lives on a terrace, so it's built into the outside (e); the water is baths.js's */
  tub(b,e,x,z,rot){const R=1.08,n=26,co=Math.cos(rot),si=Math.sin(rot);e.at(x,0,z,rot);for(let i=0;i<n;i++){const a=i/n*6.2832,c=(i+1)/n*6.2832,C=_gc.set(0x9a6a40).multiplyScalar(.82+.3*hash2(i,4)).clone(),p=(t,r,y)=>[Math.cos(t)*r,y,.41+Math.sin(t)*r];
        e.quad(p(c,R,0),p(a,R,0),p(a,R+.02,.94),p(c,R+.02,.94),C);e.quad(p(a,R-.10,.2),p(c,R-.10,.2),p(c,R-.09,.94),p(a,R-.09,.94),0x7a5232);e.quad(p(c,R+.10,.94),p(a,R+.10,.94),p(a,R-.12,.94),p(c,R-.12,.94),0x8a5c36);e.quad(p(c,R+.10,.88),p(a,R+.10,.88),p(a,R+.10,.94),p(c,R+.10,.94),0x6a4528);e.quad(p(a,.0,.21),p(c,.0,.21),p(c,R-.1,.21),p(a,R-.1,.21),0x8a6040);
        for(const y of[.22,.68])e.quad(p(c,R+.022,y),p(a,R+.022,y),p(a,R+.024,y+.05),p(c,R+.024,y+.05),0x3a3d42);}
    /* the stove at the back, with a chimney that smokes; steps up at the side; towels */
    e.box(-1.0,0,-1.15,-.35,.75,-.75,0x26282c,true);e.tube([-.68,.75,-.95],[-.68,2.5,-.95],.07,.07,9,0x26282c);e.tube([-.68,2.5,-.95],[-.68,2.58,-.95],.13,.03,9,0x26282c,true);e.box(1.15,0,.1,1.6,.28,.75,0x8a6040,true);e.box(1.1,.28,.1,1.36,.56,.75,0x8a6040,true);
    e.box(.55,.94,-.72,.95,.99,-.42,0xc4523e,true);e.box(.58,.99,-.70,.92,1.03,-.44,0xf0ece2,true);e.m=null;
    const S=(a,c,d,f)=>{const A=[a*co+d*si+x,-a*si+d*co+z],B_=[c*co+f*si+x,-c*si+f*co+z];b.solids.push([Math.min(A[0],B_[0]),Math.max(A[0],B_[0]),Math.min(A[1],B_[1]),Math.max(A[1],B_[1])]);};S(-.85,.85,-.44,1.26);S(-1.02,1.02,-.1,.92);S(-1.0,-.35,-1.15,-.75);
    (b.wash=b.wash||[]).push({k:'bath',tub:R-.1,x,z,rot,y:.90,f:.42});},
  /* the miners' tin bath, in front of the range */
  tin(b,x,z,rot){HF.at(b,x,z,rot);b.st(9);const T=0xb4bcc0,U=0x8d969b,y=.46,N=22,p=(i,k,Y)=>{const a=i/N*6.2832;return[Math.cos(a)*.80*k,Y,.41+Math.sin(a)*.40*k];};for(let i=0;i<N;i++){b.quad(p(i+1,.88,.03),p(i,.88,.03),p(i,1,y),p(i+1,1,y),U);b.quad(p(i,.86,.05),p(i+1,.86,.05),p(i+1,.97,y),p(i,.97,y),T);b.tri([0,.055,.41],p(i+1,.87,.055),p(i,.87,.055),T);b.tube(p(i,1,y),p(i+1,1,y),.018,.018,5,T);}
    for(const s of[-1,1]){b.tube([s*.80,y-.06,.31],[s*.90,y-.04,.35],.012,.012,5,U);b.tube([s*.90,y-.04,.35],[s*.90,y-.04,.47],.012,.012,5,U);b.tube([s*.90,y-.04,.47],[s*.80,y-.06,.51],.012,.012,5,U);}
    /* no taps: a spout from the copper on the range */
    b.tube([.62,y+.32,.0],[.62,y+.30,.41],.022,.018,7,0xb8733a);b.tube([.62,y+.30,.41],[.62,y+.24,.41],.018,.016,7,0xb8733a);b.shade(0,.41,2.0,1.2,.5);HF.sol(b,-.8,.8,.02,.80);HF.end(b);(b.wash=b.wash||[]).push({k:'bath',tin:1,x,z,rot,y:y+.05,f:.075});},
  lampM(b,x,y,z){b.st(9);b.tube([x,y,z],[x,y+.05,z],.045,.045,10,0xb08a4a,true);b.st(6);b.tube([x,y+.05,z],[x,y+.13,z],.034,.034,10,0xffcf7a);b.st(9);b.tube([x,y+.13,z],[x,y+.19,z],.045,.03,10,0xb08a4a,true);b.tube([x-.03,y+.19,z],[x,y+.25,z],.005,.005,4,0xb08a4a);b.tube([x+.03,y+.19,z],[x,y+.25,z],.005,.005,4,0xb08a4a);},
  /* skates hung up by their laces */
  skates(b,x,y,z,rot){b.at(x,y,z,rot);for(const s of[-.07,.08]){b.st(3);b.tube([0,.1,.02],[s,-.12,.05],.004,.004,3,0xe6dcc0);b.box(s-.05,-.34,.02,s+.05,-.10,.12,s>0?0x7a3a2a:0x8a4a34,true);b.box(s-.05,-.34,.02,s+.05,-.24,.24,s>0?0x7a3a2a:0x8a4a34,true);b.st(9);b.box(s-.006,-.40,.0,s+.006,-.36,.28,0xc4ccd2,true);b.box(s-.006,-.36,.04,s+.006,-.34,.06,0xc4ccd2);b.box(s-.006,-.36,.18,s+.006,-.34,.2,0xc4ccd2);}b.m=null;}
};
/* ---- 4. the plans ---- */
const NVPLANS={
  /* the big chalet: a hall open to the ridge with the fire in it, the kitchen tucked under a gallery, and a wall of glass to the valley */
  abendrot(){const W=[11,0],BD=[4,0xb08a5c],SL=[2,0x6d6f70],T=[8,0xdfe6e4],PT=[5,0xe9e2d0],OAK=[1,0xa87a4c],RF={w:8.3,H:5.7,rise:3.25},ry=u=>nvRoofY(RF,u);
    return{seed:.14,wallC:0x6b4529,wallS:10.9,stairs:{x0:1.92,x1:2.84,z0:2.5,z1:-1.6,ya:.12,yb:3.12,open:1},levels:[{y:.12,fy:.12,ch:2.8,trim:0x8a6440,amb:0x6a5c4a,lampC:0xffd49c,bal:5.82,
    rooms:[{x0:-8,x1:2.9,z0:-1.6,z1:5.5,floor:OAK,wall:W,open:3.0},{x0:-8,x1:2.9,z0:-5.5,z1:-1.6,floor:SL,wall:PT,ceil:0xb28c60},{x0:2.9,x1:8,z0:-5.5,z1:-1.9,floor:SL,wall:BD,ceil:0xe6dcc4},{x0:2.9,x1:8,z0:-1.9,z1:.6,floor:[2,0x9aa6a8],wall:T,ceil:0xf0ece2},{x0:2.9,x1:8,z0:.6,z1:5.5,floor:OAK,wall:W,dado:[4,0x8a6440],ceil:0xe6dcc4}],
    walls:[{ax:'x',at:5.65,a:-8,b:8,ea:.3,eb:.3,out:1,y0:-1.4,top:3,h:[hDoor(-2.35,-1.25,{hi:'a',s:-1,c:0x4a3020,n:'the terrace door',glass:1},{y1:2.45,k:'glass'}),hWin(-7.6,-5.2,.18,2.6,{bar:false,n:1}),hWin(-4.95,-2.6,.18,2.6,{bar:false,n:1}),hWin(-1.0,1.35,.18,2.6,{bar:false,n:1}),hWin(3.4,7.4,.45,2.5,{bar:false,n:2})]},
      {ax:'x',at:-5.65,a:-8,b:8,ea:.3,eb:.3,out:-1,y0:-1.4,top:3,h:[hWin(-4.3,-2.2,1.08,2.2,{n:2}),hWin(-7.3,-5.9,.95,2.2)]},
      {ax:'z',at:-8.15,a:-5.5,b:5.5,out:-1,y0:-1.4,top:3,h:[hWin(-4.9,-3.1,.95,2.2)]},{ax:'z',at:8.15,a:-5.5,b:5.5,out:1,y0:-1.4,top:3,h:[hDoor(-3.75,-2.75,{hi:'a',s:-1,c:0x8a2a3a,n:'the front door',k:'front',top:1}),hWin(1.6,3.6,.8,2.2)]},
      {ax:'z',at:2.9,a:-5.5,b:5.5,h:[hDoor(-4.75,-3.85,{hi:'a',s:-1,c:0x8a6440,n:'the boot room door'}),hDoor(3.3,4.2,{hi:'a',s:1,c:0x8a6440,n:'the den door'})]},{ax:'x',at:-1.9,a:2.9,b:8,h:[hDoor(6.7,7.55,{hi:'b',s:1,c:0x8a6440,n:'the shower room door'})]},{ax:'x',at:.6,a:2.9,b:8}],
    zones:[[-8,8,-5.5,5.85],[7.9,8.55,-3.75,-2.75],[-8.2,8.3,5.8,10.15]],solid:[[1.84,1.92,-1.6,2.3],[1.84,2.9,-1.68,-1.6],[-8.5,8.5,10.15,10.4],[-8.5,-8.2,5.85,10.3],[8.2,8.5,8.6,10.3],[8.2,8.5,5.85,6.5]],
    lamps:[[-7,1.1,1.9,1.5],[-3.4,4.2,2.0,1.5],[-3.2,2.1,-3.3,1.1],[-6.6,1.9,-3.4,1.0],[1.2,1.8,-4.4,.6],[5.4,2.2,-3.8,1.0],[5.2,2.3,-.7,1.0],[7.2,1.6,1.4,.9],[4.4,2.1,3.6,.9],[.6,1.6,4.6,.7]],
    spots:[{k:'kettle',x:-2.0,z:-4.95,r:1.35},{k:'keys',x:7.0,z:-5.0,r:1.35}],
    furnish(b,g,e,r){
      HFN.hearth(b,g,-8,1.9,Math.PI/2,3.02);HFN.antlers(b,-7.13,2.35,1.9,Math.PI/2);b.st(0);HFN.lampM(b,-7.35,1.62,.65);HFN.lampM(b,-7.35,1.62,3.15);b.st(9);b.tube([-7.4,1.62,2.5],[-7.4,1.86,2.5],.07,.05,9,0xb08a4a,true);HFN.logs(b,-7.98,4.35,Math.PI/2,.55,1.5);
      /* two deep sofas and a chair round the fire, fleeces on everything */
      HF.sofa(b,-3.1,1.9,-Math.PI/2,0x8a8478,1.35);HF.sofa(b,-5.55,-.95,0,0x7a4a38,1.0);HFN.skin(b,-3.45,2.65,Math.PI/2,.52,.42,.34);HFN.skin(b,-5.0,-.55,0,.52,.40,.34,0xd8cbb4);HF.rug(b,-6.35,-3.9,.1,3.7,0x8a3b32,0xd9c9a0);HFN.skin(b,-5.7,3.0,.5,.05,.85,.55);HF.low(b,-4.95,1.75,.5,0x5a3822);b.st(0);b.box(-5.15,.43,1.6,-4.9,.45,1.95,0x2c4a68,true);foodAt(g,'mug',-4.8,.43,1.55,.12);foodAt(g,'mug',-4.72,.43,1.95,.12);
      /* a long table by the glass, for eating at and looking out of */
      HF.table(b,-.05,4.15,1.0,.45,0x8a5f3a,[[-.55,.75,0],[.55,.75,0],[-.55,-.75,Math.PI],[.55,-.75,Math.PI]]);foodAt(g,'pie',-.35,.77,4.15,.28);foodAt(g,'bread',.25,.77,4.1,.3);for(const q of[-.8,.8])HFN.lampM(b,q,.77,4.15);HF.floorlamp(b,-7.55,5.05);b.plant(1.55,5.0,1.4,r);b.solids.push([1.35,1.75,4.8,5.2]);
      /* kitchen */
      HF.kitchen(b,-2.7,-5.5,0,1.9,{c:0x3f5548,sink:-.55,hob:1.1,kettle:.35,up:false,gap:[-1.65,.6],tile:0xe6dcc4,top:0x8a5c36,fr:1,frc:0xc9ccd0});HF.island(b,-2.6,-3.35,1.25,.42,0x3f5548,0x8a5c36);foodAt(g,'cake',-3.2,.93,-3.35,.28);foodAt(g,'mug',-2.1,.93,-3.2,.12);for(const x of[-3.3,-1.9])HF.lamp(b,x,-3.3,1.85,2.8,0xb08a4a);HFN.stamm(b,-7.98,-5.48,2.5,3.1,0xa83a30);HF.table(b,-6.35,-3.75,.62,.95,0xa87c4e);hSet(g,-6.35,.80,-3.9);HF.lamp(b,-6.35,-3.75,1.75,2.8,0xa83a30);b.chair(-5.45,-3.55,Math.PI/2,0x8a5f3a);b.solids.push([-5.65,-5.25,-3.75,-3.35]);HFN.cuckoo(b,-.6,1.85,-5.49,0);HFN.bells(b,1.0,2.3,-5.49,0,5);
      HF.shelf(b,1.35,-1.95,0,.42,.9,r);b.solids.push([.9,1.8,-2.0,-1.6]);
      /* the beam under the gallery, with posts */
      b.st(7);b.box(-8,2.52,-1.72,2.9,2.80,-1.48,0x4a2f1f,true);for(const x of[-7.88,-2.2,1.78])b.box(x-.11,0,-1.71,x+.11,2.55,-1.49,0x4a2f1f);b.solids.push([-2.31,-2.09,-1.71,-1.49]);for(const x of[-6.4,-4.8,-.6,1])b.box(x-.08,2.6,-5.5,x+.08,2.8,-1.6,0x5a3a26,true);
      /* boot room */
      for(const[z,c]of[[-5.48,0x2c4a68],[-5.48,0xc4523e]])HF.pegs(b,z===-5.48&&c===0x2c4a68?6.95:5.6,z,0,c);b.st(7);b.box(3.3,0,-5.48,4.8,.42,-5.05,0x8a6440);b.box(3.26,.42,-5.5,4.84,.46,-5.0,0x7c5232,true);for(const q of[3.65,4.4])b.seat(q,-5.2,Math.PI,.48);b.solids.push([3.28,4.82,-5.5,-5.02]);b.st(0);for(let k=0;k<4;k++){const x=3.5+k*.32;b.box(x-.05,.02,-5.02,x+.05,.30,-4.86,[0x1c1d20,0x7a3a2a,0x1c1d20,0xd8d0bc][k]);b.box(x-.05,.02,-4.98,x+.05,.12,-4.70,[0x1c1d20,0x7a3a2a,0x1c1d20,0xd8d0bc][k]);}HF.rug(b,5.2,7.7,-3.9,-2.6,0x5a2430,0xc9a96a);
      b.st(7);for(let k=0;k<4;k++){const x=7.3-k*.17+.4;const C=[0xc4322c,0xc4322c,0x2f66b8,0x2f66b8][k];b.quad([x-.04,0,-2.06],[x+.04,0,-2.06],[x+.04,1.7,-1.99],[x-.04,1.7,-1.99],C);b.quad([x-.04,1.7,-1.99],[x+.04,1.7,-1.99],[x+.02,1.85,-2.08],[x-.02,1.85,-2.08],C);}
      HF.helmet(b,3.15,1.13,-2.5,0xe8812a);b.st(7);b.box(2.98,1.08,-3.1,3.3,1.13,-2.1,0x7c5232,true);HF.helmet(b,3.15,1.13,-2.85,0xe6dcc0);HF.lamp(b,5.4,-3.7,2.15,2.8,0x2b2b2e);
      /* shower room */
      HF.shower(b,3.5,-1.84,0);HF.basin(b,5.0,-1.84,0,0x5a4a3a);HF.loo(b,5.9,-1.84,0);HF.lamp(b,5.2,-.7,2.2,2.8,0xb8bcc2);b.plant(7.6,.2,.8,r);b.st(9);b.box(4.4,1.2,.50,5.6,1.24,.54,0xb8bcc0,true);b.st(3);b.box(4.5,.7,.47,5.0,1.24,.50,0xf0ece2,true);b.box(5.1,.75,.47,5.5,1.24,.50,0xa83a30,true);
      /* the den */
      HF.sofa(b,5.7,.74,0,0x3a5a54,1.15);HF.tv(b,7.98,4.3,-Math.PI/2,.62,0x5a4028);HF.shelf(b,4.0,.72,0,.55,2.2,r);HF.rug(b,4.4,7.0,1.7,4.2,0x2c4a68,0xd9c9a0);HF.low(b,5.7,2.6,.42,0x6a4529);HFN.skin(b,5.3,1.1,0,.52,.36,.3);HF.floorlamp(b,7.6,1.0);HF.lamp(b,4.4,3.6,2.05,2.8,0xb03a2a);
      HF.curtain(b,'x',5.48,3.4,7.4,.3,2.6,-1,0x8a2a3a);HF.curtain(b,'z',7.98,1.6,3.6,.65,2.3,-1,0x8a2a3a);
      HF.pic(b,g,racePic(2),.8,3.02,1.7,2.1,Math.PI/2);
      hStair(b,g,2.8);b.st(4);nvTrap(b,'z',1.915,-1,-1.6,2.5,0,0,3.0,0,0x8a6440);nvTrap(b,'x',-1.605,-1,1.84,2.9,0,0,2.6,2.6,0x8a6440);
      /* ---- the terrace: larch boards, a glass rail so nothing's in the way, the tub, a table */
      for(let x=-8.45;x<8.4;x+=.30)e.box(x,-.05,5.8,Math.min(x+.285,8.45),.0,10.3,(Math.round(x/.3)%2)?0x7a5c40:0x84664a,true);const rail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.7));for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);e.box(x-.04,0,z-.04,x+.04,1.02,z+.04,0x4a3020);}e.box(Math.min(x0,x1)-.05,1.0,Math.min(z0,z1)-.05,Math.max(x0,x1)+.05,1.06,Math.max(z0,z1)+.05,0x5a3a26,true);b.gl.push([x0,z0,Math.atan2(-(z1-z0),x1-x0),0,L,.08,.98,0]);};
      rail(-8.35,10.25,8.35,10.25);rail(-8.35,5.9,-8.35,10.25);rail(8.35,8.6,8.35,10.25);
      HFN.tub(b,e,-5.6,7.6,0);HX.bistro(e,3.6,8.4,b);HX.lounger(e,-1.2,8.6,b);{const k=b.solids.length;HX.lounger(e,.9,8.6,b);}
      /* a brazier, and snow left lying in the corners */
      e.tube([6.6,.0,9.2],[6.6,.42,9.2],.30,.40,12,0x26282c);e.tube([6.6,.40,9.2],[6.6,.41,9.2],.36,.36,12,0x3a1a10,true);nvFire(g,6.6,.40,9.2,0,.62,.62,{round:4});b.solids.push([6.25,6.95,8.85,9.55]);for(const q of[-8.05,8.0])e.box(q-.25,0,9.6,q+.3,.16,10.15,NVH.snow);}},
   {y:3.12,fy:3.12,ch:2.45,trim:0x8a6440,amb:0x6e604c,lampC:0xffd6a0,bal:5.82,
    rooms:[{x0:-8,x1:2.9,z0:-1.6,z1:5.5,void:1,wall:W},{x0:-2.2,x1:2.9,z0:-5.5,z1:-1.6,floor:OAK,wall:W,open:2.45},{x0:-8,x1:-2.2,z0:-5.5,z1:-1.6,floor:OAK,wall:W,ceil:0xc9a678},{x0:2.9,x1:8,z0:-5.5,z1:-2.9,floor:[2,0x8f9ca0],wall:T,ceil:0xf0ece2},{x0:2.9,x1:8,z0:-2.9,z1:5.5,floor:OAK,wall:W,ceil:0xc9a678}],
    walls:[{ax:'x',at:5.65,a:-8,b:8,ea:.3,eb:.3,out:1,top:2.6,h:[hWin(-7.4,-5.2,.35,2.2,{bar:false,n:1}),hWin(-4.95,-2.6,.35,2.25,{bar:false,n:1}),hWin(-2.35,-.12,.35,2.25,{bar:false,n:1}),hWin(.12,2.35,.35,2.25,{bar:false,n:1}),hWin(3.4,5.8,.3,2.2,{bar:false,n:1}),hDoor(6.2,7.3,{hi:'b',s:-1,c:0x4a3020,n:'the balcony door',glass:1},{y1:2.15,k:'glass'})]},
      {ax:'x',at:-5.65,a:-8,b:8,ea:.3,eb:.3,out:-1,top:2.6,h:[hWin(-5.8,-4.4,.9,2.05),hWin(-.4,1.2,.9,2.1),hWin(4.6,5.6,1.15,2.1)]},{ax:'z',at:-8.15,a:-5.5,b:5.5,out:-1,top:2.6,h:[hWin(-4.4,-2.9,.9,2.05)]},{ax:'z',at:8.15,a:-5.5,b:5.5,out:1,top:2.6,h:[hWin(-.4,1.6,.8,2.05),hWin(-4.8,-3.8,1.1,2.05)]},
      {ax:'x',at:-1.6,a:-8,b:-2.2},{ax:'z',at:-2.2,a:-5.5,b:-1.6,h:[hDoor(-3.5,-2.6,{hi:'a',s:-1,c:0x8a6440,n:'the spare room door'})]},{ax:'z',at:2.9,a:-5.5,b:5.5,h:[hDoor(-4.8,-3.95,{hi:'a',s:1,c:0x8a6440,n:'the bathroom door'}),hDoor(-2.72,-1.82,{hi:'a',s:1,c:0x8a6440,n:'the bedroom door'})]},{ax:'x',at:-2.9,a:2.9,b:8}],
    zones:[[-8,8,-5.5,-1.6],[2.9,8,-3,5.85],[-8.2,8.2,5.8,7.32]],solid:[[-2.2,1.92,-1.66,-1.52],[-8.4,8.4,7.32,7.5],[-8.5,-8.15,5.8,7.5],[8.15,8.5,5.8,7.5]],
    lamps:[[5.4,2.0,1.6,1.2],[4.1,.95,-2.4,.8],[7.6,.95,-2.4,.8],[5.4,2.1,-4.2,1.2],[-5.1,2.0,-3.5,1.1],[.4,2.2,-3.6,1.1],[-3.4,1.6,2.0,1.6],[-6.8,3.2,1.9,.6],[-.2,4.6,2.6,.5]],
    spots:[{k:'bed',x:5.9,z:-1.4,r:1.95},{k:'bed',x:-6.9,z:-4.2,r:1.5},{k:'wardrobe',x:3.6,z:1.6,r:1.3}],start:[4.7,1.0,Math.PI-.35],
    furnish(b,g,e,r){const wood=0xb28c60,h0=2.45,top=u=>ry(u)-3.12-.27;
      /* the walls above the rooms' own height, up to the slope */
      const up=(ax,p,s,u0,u1,f,c)=>{b.st(f||11);if(ax==='z')nvTrap(b,'z',p,s,u0,u1,h0,h0,top(p),top(p),c||0);else{const cuts=[u0,...(u0<0&&u1>0?[0]:[]),u1];for(let i=1;i<cuts.length;i++)nvTrap(b,'x',p,s,cuts[i-1],cuts[i],h0,h0,top(cuts[i-1]),top(cuts[i]),c||0);}};
      up('z',-8,1,-1.6,5.5);up('z',2.9,-1,-5.5,5.5);up('x',-5.5,1,-2.2,2.9,4,wood);up('x',-1.6,1,-8,-2.2);up('z',-2.2,1,-5.5,-1.6);
      /* the glazed gable: two tall panes either side of the king post */
      const GP=[[-2.35,-.12],[.12,2.35]],y0=2.75;const col=(q,p,s,u0,u1,a,c,fa)=>{if(u1-u0>.001)nvTrap(q,'x',p,s,u0,u1,a[0],a[1],c[0],c[1],q===b?wood:new THREE.Color(0x6b4529),fa);};
      for(const[q,p,s,x0,x1,bot,T_,fa]of[[b,5.5,-1,-8,2.9,h0,top,null],[e,5.8,1,-8.3,8.3,2.55,u=>ry(u)-3.12,[10.9,.14,3.12]]]){if(q===b)b.st(4);const pt=u=>T_(u);let last=x0;for(const[a,c]of GP){for(const z of(last<0&&a>0?[[last,0],[0,a]]:[[last,a]]))col(q,p,s,z[0],z[1],[bot,bot],[pt(z[0]),pt(z[1])],fa);col(q,p,s,a,c,[bot,bot],[y0,y0],fa);col(q,p,s,a,c,[top(a)-.35,top(c)-.35],[pt(a),pt(c)],fa);last=c;}col(q,p,s,last,x1,[bot,bot],[pt(last),pt(x1)],fa);}
      nvTrap(e,'x',-5.8,-1,-8.3,0,2.55,2.55,ry(8.3)-3.12,ry(0)-3.12,new THREE.Color(0x6b4529),[10.9,.14,3.12]);nvTrap(e,'x',-5.8,-1,0,8.3,2.55,2.55,ry(0)-3.12,ry(8.3)-3.12,new THREE.Color(0x6b4529),[10.9,.14,3.12]);
      for(const[a,c]of GP){for(const[q,z0,z1,cc]of[[b,5.46,5.62,0x5a3a26],[e,5.68,5.84,0x5a3a26]]){if(q===b)b.st(7);for(const u of[a,c])q.box(u-.05,y0,z0,u+.05,top(u)-.33,z1,cc);q.box(a-.05,y0-.06,z0,c+.05,y0+.03,z1,cc,true);q.tube([a,top(a)-.35,(z0+z1)/2],[c,top(c)-.35,(z0+z1)/2],.06,.06,4,cc);}
        /* the glass itself: a tall pane as high as the lower side, and the slanting bit above */
        const lo=Math.min(top(a),top(c))-.35;b.gl.push([a,5.65,0,0,c-a,y0,lo,0]);}
      /* the underside of the roof, boarded, with rafters and a ridge beam */
      b.st(1);const sl=(x0,x1,z0,z1)=>b.quad([x0,top(x0),z0],[x1,top(x1),z0],[x1,top(x1),z1],[x0,top(x0),z1],wood);sl(-8,0,-1.6,5.5);sl(-2.2,0,-5.5,-1.6);sl(0,2.9,-5.5,5.5);b.st(7);b.box(-.14,top(0)-.34,-5.5,.14,top(0)-.02,5.5,0x4a2f1f,true);
      for(const z of[-5.3,-3.4,-1.5,.55,2.6,4.65]){if(z>-1.6)b.tube([-7.98,top(8)-.10,z],[0,top(0)-.14,z],.10,.10,4,0x5a3a26);else b.tube([-2.2,top(2.2)-.10,z],[0,top(0)-.14,z],.10,.10,4,0x5a3a26);b.tube([0,top(0)-.14,z],[2.9,top(2.9)-.10,z],.10,.10,4,0x5a3a26);}
      /* tie beams right across the hall, and the wheel hanging between them */
      for(const z of[.55,4.65])b.box(-8,h0+.18,z-.12,2.9,h0+.44,z+.12,0x4a2f1f,true);b.box(-3.52,h0+.44,.45,-3.32,h0+.5,4.75,0x4a2f1f,true);b.tube([-3.42,h0+.5,2.4],[-3.42,h0+.2,2.4],.03,.03,6,0x24221f);HFN.wheel(b,-3.42,.95,2.4,.85,h0+.3);
      /* the chimney breast going on up through the roof */
      b.st(10);{const z0=.55,z1=3.25,y=top(7.15)+.1;b.box(-8,-.12,z0,-7.15,y,z1,0x9c9484);}
      /* something to look at on the tall walls: a woven hanging, old skis, a painting of the view */
      b.st(3);for(let k=0;k<9;k++){const y=.55+k*.24,C=[0x8a2a3a,0xf0d9a0,0x2c4a68,0x8a2a3a,0xe6dcc6,0x8a2a3a,0x2c4a68,0xf0d9a0,0x8a2a3a][k];b.box(2.80,y,1.2,2.835,y+.24,3.0,C,true);for(let q=0;q<9;q++){const z=1.3+q*.2;b.quad([2.795,y+.12,z-.07],[2.795,y+.04,z],[2.795,y+.12,z+.07],[2.795,y+.20,z],k%2?0x8a2a3a:0xe6dcc6);}}b.st(7);b.tube([2.80,2.75,1.05],[2.80,2.75,3.15],.025,.025,6,0x4a2f1f);HFN.skis(b,-5.2,1.35,-1.53,0,0x9a5a34);HFN.antlers(b,-3.2,1.55,-1.53,0);
      /* the edge of the gallery */
      b.st(7);b.box(-8,-.14,-1.62,2.9,.10,-1.46,0x4a2f1f,true);const R0=-2.14,R1=1.90;b.box(R0,.98,-1.62,R1,1.06,-1.52,0x5a3a26,true);b.box(R0,.14,-1.60,R1,.18,-1.54,0x5a3a26,true);for(let x=R0+.12;x<R1;x+=.17){const f=k=>.055+.02*Math.sin(k);b.box(x-.05,.18,-1.585,x+.05,.98,-1.555,0x9a7048);}for(const x of[R0+.05,R1-.04])b.box(x-.06,.0,-1.63,x+.06,1.12,-1.51,0x4a2f1f,true);
      /* the gallery: books, a chair, a brass telescope looking over the hall and out through the glass */
      HF.shelf(b,-1.5,-5.48,0,.6,2.1,r);HF.shelf(b,2.1,-5.48,0,.6,2.1,r);HF.sofa(b,.32,-5.46,0,0x3a5a54,.52);HFN.skin(b,.32,-5.05,0,.52,.34,.3);HF.rug(b,-1.2,1.2,-4.6,-2.3,0x8a3b32,0xd9c9a0);b.st(9);b.tube([.55,1.18,-1.75],[.55,1.30,-2.45],.045,.03,10,0xb8903a,true);b.tube([.55,1.17,-1.68],[.55,1.18,-1.75],.055,.05,10,0xb8903a);b.st(7);for(const a of[0,2.1,4.2])b.tube([.55,1.18,-2.0],[.55+Math.cos(a)*.28,0,-2.05+Math.sin(a)*.2],.018,.018,5,0x5a3822);HF.lamp(b,.4,-3.6,2.1,top(.4),0xb08a4a);
      /* spare room: bunks for whoever's come skiing */
      HF.bed(b,-7.0,-5.46,0,0x2f5a4a,{w:.62,sides:[1],wood:0x8a6440});HF.bed(b,-4.0,-5.46,0,0x8a3b32,{w:.62,sides:[-1],wood:0x8a6440});HF.rug(b,-6.3,-4.7,-4.6,-2.6,0xe6dcc6,0x2f5a4a);HF.wardrobe(b,-7.2,-1.68,Math.PI,0x8a6440,.6);HF.lamp(b,-5.1,-3.5,1.95,2.45,0xa83a30);HFN.skis(b,-4.6,1.35,-1.67,Math.PI,0x8a4a34);HF.curtain(b,'x',-5.48,-5.8,-4.4,.75,2.15,1,0x2f5a4a);
      /* the best bedroom, with the bed facing the valley */
      HF.bed(b,5.9,-2.82,0,0x8a2a3a,{w:1.0,wood:0x5a3822});b.st(3);b.box(4.88,.62,-1.35,6.92,.66,-.72,0xd8cbb4,true);HFN.skin(b,5.9,-.95,Math.PI/2,.645,.75,.32);HFN.skin(b,4.4,-.2,.3,.045,.7,.45);HF.wardrobe(b,2.98,1.6,Math.PI/2,0x8a6440,.85);HF.sofa(b,4.2,4.5,-Math.PI*.75-.2,0xb8ab94,.5);HF.rug(b,4.4,7.2,.5,3.4,0xe6dcc6,0x8a2a3a);HF.lamp(b,5.7,1.6,1.95,2.45,0xe6dfce);HF.pic(b,g,3,1.2,5.9,1.75,-2.83,0);b.st(7);for(const x of[4.2,5.9,7.6])b.box(x-.08,2.3,-2.9,x+.08,2.45,5.5,0x5a3a26,true);
      HF.curtain(b,'x',5.48,3.4,5.8,.1,2.3,-1,0x8a2a3a);HF.curtain(b,'z',7.98,-.4,1.6,.65,2.15,-1,0x8a2a3a);
      /* its bathroom, with a deep tub under the window */
      HF.bath(b,7.98,-4.2,-Math.PI/2,true);HF.basin(b,3.75,-5.48,0,0x5a4a3a);HF.basin(b,4.65-.1,-5.48,0,0x5a4a3a);HF.loo(b,5.9,-2.98,Math.PI);HF.lamp(b,5.4,-4.2,1.95,2.45,0xb8bcc2);b.plant(7.6,-3.2+.0,.7,r);HFN.skin(b,6.3,-4.2,0,.05,.5,.34);
      /* the long balcony */
      for(let x=-8.35;x<8.3;x+=.30)e.box(x,-.06,5.8,Math.min(x+.285,8.35),.0,7.48,(Math.round(x/.3)%2)?0x7a5c40:0x84664a,true);e.box(-8.4,-.30,7.2,8.4,-.06,7.45,0x4a3020,true);for(let x=-7.6;x<8;x+=1.9)e.box(x-.08,-.28,5.8,x+.08,-.06,7.4,0x4a3020,true);
      for(let i=0;i<=10;i++){const x=lerp(-8.3,8.3,i/10);e.box(x-.04,0,7.36,x+.04,1.02,7.44,0x4a3020);if(i)b.gl.push([lerp(-8.3,8.3,(i-1)/10)+.05,7.40,0,0,1.56,.08,.96,0]);}e.box(-8.4,1.0,7.33,8.4,1.07,7.47,0x5a3a26,true);for(const x of[-8.36,8.36])e.box(x-.04,1.0,5.8,x+.04,1.07,7.44,0x5a3a26,true);
      for(let k=0;k<4;k++){const x=[-6.6,-2.4,1.4,4.9][k];e.box(x-.55,.02,7.02,x+.55,.24,7.28,0x5a3a26);for(let j=0;j<9;j++)e.geo(new THREE.SphereGeometry(.085,6,5),C=>C.set([0x4a6a3a,0xb03a34,0x4a6a3a,0xf0ece2][(j+k)%4]),new THREE.Matrix4().setPosition(x-.45+j*.112,.30+(j%3)*.03,7.15));}
      HX.bistro(e,-4.4,6.5,b);}}],
    outside(p,B){const o={...RF,z0:-6.9,z1:8.2,ov:1.25,seed:.2,T:.5};nvRoof(p,o);const f=2.2;
      /* down into the ground all round, and the terrace on a stone wall */
      p.box(-8.36,-f,-5.86,8.36,.10,5.86,NVH.stone);boxB(p,-8.5,5.8,8.5,10.45,-4.5,4.42,new THREE.Color(0x8d8578),8,8,8,.31);
      for(const x of[-8.2,-4.1,0,4.1,8.2])p.box(x-.11,0,7.18,x+.11,2.85,7.4,NVH.beam);for(const x of[-8.2,8.2]){p.box(x-.11,2.85,7.18,x+.11,RF.H-.1,7.4,NVH.beam);p.tube([x,RF.H-1.1,7.29],[x*.86,RF.H+.15,7.29],.07,.07,4,NVH.beam);}
      nvChim(p,B,-7.55,1.9,5.6,3.6,.62);nvChim(p,B,-2.0,-4.4,7.6,1.9,.42);
      /* carved boards and shutters */
      for(const s of[-1,1])for(const[z0,z1,y0,y1]of[[-.4,1.6,3.92,5.17]])if(s>0)for(const z of[z0-.62,z1+.08])p.box(8.3,y0,z,8.36,y1,z+.54,0x8a2a3a);for(const x of[-6.45,-4.35+.0])p.box(x,4.02,-5.86,x+.5,5.17,-5.8,0x8a2a3a);
      /* the garage, set back beside the front door, open to the yard */
      nvGarage(p,8.7,13.9,-9.4,-4.5,2.75,1,{sledge:1});
      /* the front door: a little roof, a lantern each side, a step, logs */
      p.box(8.3,2.42,-4.15,9.7,2.52,-2.35,NVH.beam,true);p.box(8.3,2.52,-4.2,9.75,2.78,-2.3,NVH.snow);for(const z of[-4.05,-2.45])p.box(9.5,0,z-.06,9.62,2.42,z+.06,NVH.beam);p.box(8.3,-.5,-3.85,9.3,.10,-2.65,0x8a857b);for(const z of[-3.95,-2.55]){p.box(8.3,1.95,z-.05,8.42,2.0,z+.05,0x22252a,true);p.box(8.34,1.72,z-.07,8.48,1.95,z+.07,0x22252a);HX.lamps.push([8.41,1.83,z]);}
      boxB(p,8.34,-1.9,8.78,.9,0,1.25,new THREE.Color(0x93704c),11.7,11.7,11.7,.37);p.box(8.32,1.25,-1.95,8.84,1.42,.95,NVH.snow);HX.solid.push([8.34,8.78,-1.9,.9]);
      /* steps from the terrace to the yard */
      p.box(8.45,-.5,6.5,9.3,-.02,8.6,0x8a857b);
      HX.yard=[[8.7,24,-4.5,5.2],[14.6,25.5,-5.3,-4.5]];HX.sale=[17.8,4.4,-.5];HX.plate=[9.56,1.75,-2.36,0];HX.lamps.push([-8.0,2.6,5.95],[-1.8,2.62,5.95],[2.6,2.62,5.95],[8.0,2.6,5.95]);
      nvLights(B,[[-9.3,5.35,8.1],[-4.7,7.1,8.1],[0,8.95,8.1],[4.7,7.1,8.1],[9.3,5.35,8.1]],.0);nvLights(B,[[9.4,2.4,-4.55],[13.4,2.4,-4.55]],.05);
      /* a wall along every edge with a drop beyond it, two little firs with lights in, a pair of skis stuck in the snow */
      /* from the end of the lane's own wall right round the edge to the corner of the terrace, and from its other corner back to where the hill rises */
      soon({land:'norvale'},()=>{nvParapet(B,[[26.0,-7.2],[27.0,-5.4],[28.2,-3.2],[28.8,0],[28.4,3.2],[27.1,6.2],[24.9,8.7],[21.8,10.3],[18,10.8],[13.6,10.6],[10.6,10.35],[8.62,10.2]]);
        nvParapet(B,[[-8.62,7.4],[-9.8,4.9],[-11.7,2.2],[-13.2,-1.2],[-13.6,-5.2],[-12.6,-8.6],[-11.7,-11],[-12.0,-13.4],[-14.4,-15.8],[-17.2,-17.6],[-19.6,-19.6]]);});
      for(const[x,z]of[[10.0,4.4],[23.2,4.4]]){for(let k=0;k<4;k++)p.tube([x,.25+k*.55,z],[x,1.15+k*.55,z],.72-k*.16,.06,9,k%2?0x2f4a36:0x36543c);p.tube([x,0,z],[x,.4,z],.08,.08,6,0x4a3020);p.tube([x,2.55,z],[x,2.8,z],.10,.02,7,NVH.snow);const L=[];for(let k=0;k<=22;k++){const a=k*1.1,y=.45+k*.10,R=.74-k*.03;L.push([x+Math.cos(a)*R,y,z+Math.sin(a)*R]);}nvLights(B,L,.0);HX.solid.push([x-.3,x+.3,z-.3,z+.3]);}
      for(const s of[0,.16])p.quad([10.9+s,-.2,-4.75],[10.98+s,-.2,-4.75],[11.05+s,1.7,-4.95],[10.97+s,1.7,-4.95],0xc4322c);}};},
  /* a log cabin with its porch to the ice */
  stillwater(){const W=[11,0],LG=[13,0xb08452],T=[8,0xe2e8e2],FL=[1,0x9a7048],RF={w:4.8,H:2.62,rise:2.15,cx:-1.9},ry=u=>nvRoofY(RF,u+1.9);
    return{seed:.52,wallC:0x7a5232,wallS:10.9,levels:[{y:.12,fy:2.95,ch:2.42,trim:0x7a5636,amb:0x6e5e48,lampC:0xffd29a,bal:3.06,
    rooms:[{x0:-2.2,x1:2.6,z0:-3.4,z1:2.8,floor:FL,wall:LG,open:2.42},{x0:-6.4,x1:-2.2,z0:-.6,z1:2.8,floor:FL,wall:W,ceil:0xc9a678},{x0:-6.4,x1:-2.2,z0:-3.4,z1:-.6,floor:[2,0x7f8c8c],wall:T,ceil:0xd9c9a8}],
    walls:[{ax:'x',at:2.95,a:-6.4,b:2.6,ea:.3,eb:.3,out:1,y0:-1.2,top:2.5,h:[hDoor(1.5,2.4,{hi:'b',s:-1,c:0x2f5a4a,n:'the front door',k:'front',top:1}),hWin(-1.95,1.05,.55,2.2,{bar:false,n:2}),hWin(-5.8,-2.9,.55,2.2,{bar:false,n:2})]},{ax:'x',at:-3.55,a:-6.4,b:2.6,ea:.3,eb:.3,out:-1,y0:-1.2,top:2.5,h:[hWin(-1.2,.4,1.1,2.1),hWin(-3.4,-2.7,1.3,2.1)]},
      {ax:'z',at:-6.55,a:-3.4,b:2.8,out:-1,y0:-1.2,top:2.5,h:[hWin(-2.6,-1.3,.95,2.1),hWin(.6,1.8,.85,2.1)]},{ax:'z',at:2.75,a:-3.4,b:2.8,out:1,y0:-1.2,top:2.5,h:[hWin(-1.1,.7,.8,2.1)]},
      {ax:'z',at:-2.2,a:-3.4,b:2.8,h:[hDoor(.92,1.8,{hi:'b',s:-1,c:0x8a6440,n:'the bedroom door'}),hDoor(-1.75,-.9,{hi:'a',s:-1,c:0x8a6440,n:'the bathroom door'})]},{ax:'x',at:-.6,a:-6.4,b:-2.2}],
    zones:[[-6.4,2.6,-3.4,3.12],[-6.7,2.9,3.05,5.55]],solid:[[-6.8,.95,5.45,5.65],[2.45,3.0,5.45,5.65],[-6.95,-6.7,3.1,5.6],[2.85,3.05,3.1,5.6]],
    lamps:[[-.3,1.9,-2.1,1.1],[.4,2.2,1.0,1.2],[2.0,.9,-2.2,.9],[-1.6,1.7,2.3,.6],[-5.9,.95,2.3,.8],[-4.2,1.9,1.0,.9],[-4.3,2.0,-2.0,1.1]],
    spots:[{k:'bed',x:-5.2,z:1.15,r:1.75},{k:'kettle',x:-1.25,z:-2.9,r:1.3},{k:'keys',x:2.2,z:1.05,r:1.0},{k:'wardrobe',x:-3.3,z:-.2,r:1.1}],start:[-3.3,1.1,Math.PI-.5],
    furnish(b,g,e,r){const top=u=>ry(u)-.12-.27,h0=2.42;
      b.st(13);nvTrap(b,'z',-2.2,1,-3.4,2.8,h0,h0,top(-2.2),top(-2.2),0xb08452);for(const[z,s]of[[-3.4,1],[2.8,-1]])for(const[a,c]of[[-2.2,-1.9],[-1.9,2.6]])nvTrap(b,'x',z,s,a,c,h0,h0,top(a),top(c),0xb08452);b.st(1);b.quad([-1.9,top(-1.9),-3.4],[2.6,top(2.6),-3.4],[2.6,top(2.6),2.8],[-1.9,top(-1.9),2.8],0xc09a68);b.quad([-2.2,top(-2.2),-3.4],[-1.9,top(-1.9),-3.4],[-1.9,top(-1.9),2.8],[-2.2,top(-2.2),2.8],0xc09a68);
      b.st(7);for(const z of[-1.8,.0,1.8]){b.tube([-2.1,h0-.05,z],[2.58,h0-.05,z],.10,.10,8,0x7a5636);b.tube([-1.9,top(-1.9)-.1,z],[2.6,top(2.6)-.08,z],.07,.07,6,0x7a5636);}b.tube([-1.95,top(-1.9)-.12,-3.4],[-1.95,top(-1.9)-.12,2.8],.11,.11,8,0x7a5636);
      /* kitchen end */
      HF.kitchen(b,-.4,-3.4,0,1.45,{c:0x9a4a3a,sink:.05,hob:.95,kettle:-.85,up:false,gap:[-.86,.86],tile:0xe9e2cc,top:0xb08450,fr:1,frc:0xd8d2be});HFN.bells(b,-1.65,1.62,-3.38,0,3);
      HF.stove(b,2.58,-1.75,-Math.PI/2,3.4);
      /* the window seat, long enough to lie on, looking at the lake */
      b.st(7);b.box(-1.95,0,2.18,1.05,.42,2.8,0x9a7048);for(const x of[-1.2,-.45,.3])b.box(x-.3,.08,2.165,x+.3,.36,2.18,0x8a6038,true);b.st(3);b.box(-1.93,.42,2.18,1.03,.52,2.78,0x3f6f86,true);b.ball(-1.65,.68,2.55,.19,0xc4523e,.17);b.ball(.75,.68,2.55,.19,0xf0ece2,.17);b.ball(.45,.66,2.6,.16,0xd8b45a,.15);for(const x of[-1.35,-.45,.35])b.seat(x,2.42,0,.52,true);b.solids.push([-1.95,1.05,2.2,2.8]);
      HF.sofa(b,-1.2,-.85,Math.PI/2*0+0,0x6a7a5a,.8);HFN.skin(b,-.95,-.45,0,.52,.36,.3);HF.rug(b,-1.75,1.5,-.2,1.7,0x9a3f34,0xe0d2ac);HF.low(b,-.4,.75,.40,0x7a5636);hSet(g,-.4,.46,.72);
      HF.table(b,2.12,-.25,.42,.55,0xa87c4e,[[-.05,.92,0]]);HFN.lampM(b,2.2,.77,-.3);foodAt(g,'mug',1.95,.77,-.05,.12);HF.pegs(b,2.6,1.05,-Math.PI/2,0x2f5a4a);HF.lamp(b,.4,.9,1.95,top(.4),0x9a3f34);HF.lamp(b,-.4,-2.2,1.95,top(-.4),0x9a3f34);HF.curtain(b,'x',2.78,-1.95,1.05,.45,2.28,-1,0x9a3f34);
      HFN.skis(b,-2.13,2.9,-.4,Math.PI/2,0x9a5a34);HFN.antlers(b,-2.13,2.0,.2,Math.PI/2);HFN.skates(b,-2.13,1.85,2.3,Math.PI/2);HFN.cuckoo(b,-2.12,1.7,-2.35,Math.PI/2);
      /* bedroom, with the lake at the foot of the bed */
      HF.bed(b,-6.38,1.15,Math.PI/2,0xa83a30,{w:.78,wood:0xa87c4e});HFN.skin(b,-4.75,1.15,0,.64,.6,.34);HF.wardrobe(b,-3.4,-.52,0,0xa87c4e,.6);HF.rug(b,-4.2,-2.6,.2,2.2,0xe6dcc6,0x3f6f86);HF.curtain(b,'x',2.78,-5.8,-2.9,.45,2.28,-1,0x3f6f86);HF.curtain(b,'z',-6.38,.6,1.8,.7,2.2,1,0x3f6f86);HF.lamp(b,-4.2,1.1,1.85,2.42,0xe6dcc6);HF.pic(b,g,1,.6,-2.27,1.55,.4,-Math.PI/2);
      /* bathroom: a claw-foot bath under the window */
      HF.bath(b,-6.38,-1.95,Math.PI/2,true);HF.basin(b,-4.5,-3.38,0,0x7a5636);HF.loo(b,-3.05,-3.38,0);HF.lamp(b,-4.3,-2.0,1.85,2.42,0xb8bcc2);HFN.skin(b,-5.0,-1.95,0,.05,.5,.34);
      /* the porch: boards, peeled rails, a rocking chair or two and a bench */
      for(let x=-6.85;x<2.95;x+=.28)e.box(x,-.06,3.1,Math.min(x+.265,3.0),.0,5.62,(Math.round(x/.28)%2)?0x7a5c40:0x86684a,true);e.box(-6.9,-.22,5.5,3.05,-.06,5.62,NVH.beam,true);
      const rail=(x0,z0,x1,z1)=>{for(const y of[.42,.92])e.tube([x0,y,z0],[x1,y,z1],.05,.05,7,0x9a7a54);const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/.42);for(let i=1;i<n;i++)e.tube([lerp(x0,x1,i/n),.0,lerp(z0,z1,i/n)],[lerp(x0,x1,i/n),.92,lerp(z0,z1,i/n)],.026,.026,6,0x9a7a54);};rail(-6.8,5.52,.95,5.52);rail(-6.8,3.15,-6.8,5.52);rail(2.95,3.15,2.95,5.52);
      for(const[x,z,a]of[[-4.9,4.45,.12],[-3.6,4.5,-.12]]){e.at(x,0,z,Math.PI+a);const C=0x8a5f3a;for(const s of[-.26,.26]){for(let k=0;k<6;k++){const u=k/5*2-1,v=(k+1)/5*2-1;if(k<5)e.tube([s,.03+.06*u*u,u*.42],[s,.03+.06*v*v,v*.42],.02,.02,5,C);}e.tube([s,.05,-.2],[s,.62,-.24],.018,.018,5,C);e.tube([s,.05,.22],[s,1.15,.36],.018,.018,5,C);e.box(s-.035,.60,-.3,s+.035,.63,.28,C,true);}e.box(-.26,.42,-.25,.26,.45,.24,C,true);for(let k=0;k<5;k++)e.box(-.22+k*.10,.5,.25+.0,-.17+k*.10,1.12,.29,C,true);e.box(-.27,1.06,.31,.27,1.18,.35,C,true);e.seat(0,0,0,.47,true);e.m=null;b.solids.push([x-.3,x+.3,z-.3,z+.3]);}
      e.box(-1.7,.42,3.2,.4,.47,3.62,0x8a6a48,true);for(const q of[-1.6,.3])e.box(q-.04,0,3.22,q+.04,.42,3.6,0x6a4a30);for(const q of[-1.3,-.65,0])e.seat(q,3.42,Math.PI,.47);b.solids.push([-1.7,.4,3.15,3.62]);e.box(-6.4,0,3.2,-5.6,.9,3.62,0x93704c);b.solids.push([-6.4,-5.6,3.15,3.62]);}}],
    outside(p,B){const ice=B.lev-B.y;nvRoof(p,{...RF,z0:-4.5,z1:6.25,ov:.85,seed:.52,T:.42});p.box(-6.76,-1.4,-3.76,2.96,.06,3.16,NVH.stone);
      /* gables of logs, and the porch posts */
      const col=new THREE.Color(0x7a5232);for(const[z,s]of[[3.10,1],[-3.70,-1]])for(const[a,c]of[[-6.7,-1.9],[-1.9,2.9]])nvTrap(p,'x',z,s,a,c,2.6,2.6,ry(a),ry(c),col,[10.9,.52,3.07]);
      for(const x of[-6.75,-3.4,.95,2.95]){p.tube([x,-.4,5.55],[x,ry(x)-.1,5.55],.10,.09,8,0x8a6a48);}p.tube([-6.9,2.45,5.55],[3.1,2.45,5.55],.10,.10,8,0x8a6a48);
      /* the ends of the logs, crossed at the corners */
      for(const x of[-6.72,2.92])for(const z of[-3.72,3.12])for(let k=0;k<11;k++){const y=.10+k*.235;p.tube([x-.30,y,z],[x+.30,y,z],.10,.10,7,k%2?0x8a6038:0x7a5232,true);p.tube([x,y+.117,z-.30],[x,y+.117,z+.30],.10,.10,7,k%2?0x7a5232:0x8a6038,true);}
      nvChim(p,B,2.05,-1.75,3.0,1.9,.34);
      for(const[a,c]of[[-5.8,-2.9],[-1.95,1.05]])for(const[x0,x1]of[[a-.50,a-.08],[c+.08,c+.50]])if(x1<1.4&&!(x0>-3&&x0<-2))p.box(x0,.55,3.1,x1,2.3,3.16,0x2f5a4a);
      HX.lantern(p,1.32,1.95,3.12);HX.lantern(p,2.95,2.2,5.62);nvLogs(p,3.0,3.42,-3.2,1.2);
      nvGarage(p,5.0,8.7,-6.8,-2.6,2.5,1.2,{c:0x7a5232,door:0x2f5a4a,wood:1});HX.yc=0x8d8674;HX.yard=[[4.6,12.6,-2.6,3.6],[12.6,18.4,-23,3.6]];HX.sale=[11.5,4.6,-.5];HX.plate=[.7,1.62,3.13];
      /* stones down to the water, the jetty, its lamps, a boat drawn up, and somebody's hole in the ice */
      for(let z=6.1;z<16.6;z+=.72)p.box(1.15+Math.sin(z)*.10,-.35,z,2.25+Math.sin(z)*.10,.05,z+.56,((z*7)|0)%2?0x8f959c:0x9ba1a8);
      for(let z=16.6;z<35.2;z+=.27)p.box(.95,-.06,z,2.45,.06,z+.255,Math.round(z/.27)%2?0x86684a:0x7a5c40,true);for(const x of[1.05,2.35])p.box(x-.06,-.2,16.6,x+.06,-.06,35.2,0x4a3020,true);for(let z=17.2;z<35.2;z+=2.95)for(const x of[.92,2.48]){const t=z>34||Math.round((z-17.2)/2.95)%2===0?1.1:.35;p.tube([x,ice-1.6,z],[x,t,z],.085,.08,8,0x6a4a30,true);p.tube([x,t,z],[x,t+.05,z],.09,.06,8,NVH.snow,true);if(t>1){HX.lamps.length<9&&x>2&&HX.lamps.push([x,t-.15,z-.18]);}}HX.deck=[[1.0,2.4,5.6,16.3],[.9,2.5,16.2,35.3]];
      /* from the ice you can't walk in under the boards and come up through them: there are steps at the end */
      for(const[x0,x1,z0,z1]of[[.98,2.42,16.9,35.2]]){const[a,b]=toWorld(B,(x0+x1)/2,(z0+z1)/2);addRect(a,b,(x1-x0)/2,(z1-z0)/2,Math.atan2(B.ox,B.oz),B.y-5,B.y-.45);}
      for(let k=0;k<5;k++){const y=.06+(ice-.06)*(k+.5)/5,z=35.25+k*.36;p.box(1.0,y-.05,z,2.4,y,z+.34,k%2?0x86684a:0x7a5c40,true);}for(const x of[1.0,2.34])p.tube([x+.03,.0,35.2],[x+.03,ice,37.05],.045,.045,6,0x4a3020);B.steps=[.95,2.45,35.3,37.1,.06,ice+.02];
      nvLights(B,[[2.48,1.05,17.2],[2.48,1.05,23.1],[2.48,1.05,29.0],[2.48,1.05,34.9]],.22);
      {const x=-3.2,z=18,y=groundH(...toWorld(B,-3.2,18))-B.y+.03;p.at(x,y,z,.5);const C=0x8a2a3a,n=10;for(let i=0;i<n;i++){const a=-1.8+i*3.6/n,c=a+3.6/n,w=q=>.68*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(q)/1.95,2.6))),l=q=>.50+.16*Math.pow(Math.abs(q)/1.8,2);for(const s of[-1,1]){const A=[a,l(a),s*w(a)],D=[c,l(c),s*w(c)],E=[c,0,s*w(c)*.5],F=[a,0,s*w(a)*.5];s>0?(p.quad(F,E,D,A,C),p.quad(E,F,A,D,0xb08a5a)):(p.quad(E,F,A,D,C),p.quad(F,E,D,A,0xb08a5a));p.tube(A,D,.03,.03,5,0xe6e2d4);}p.quad([a,.03,w(a)*.5],[c,.03,w(c)*.5],[c,.03,-w(c)*.5],[a,.03,-w(a)*.5],NVH.snow);}for(const u of[-.7,.4])p.box(u-.12,.30,-.6,u+.12,.34,.6,0x9a7a52,true);p.tube([-1.2,.48,.2],[1.1,.52,.3],.022,.022,5,0xc9a878);p.m=null;HX.solid.push([x-1.6,x+1.6,z-1,z+1]);}
      {const x=-1.6,z=38,y=ice;p.tube([x,y+.01,z],[x,y+.03,z],.42,.42,18,0x1c3038,true);for(let k=0;k<12;k++){const a=k*.52;p.box(x+Math.cos(a)*.52-.09,y,z+Math.sin(a)*.52-.09,x+Math.cos(a)*.52+.09,y+.08+.05*(k%3),z+Math.sin(a)*.52+.09,NVH.snow);}p.tube([x+1.15,y,z],[x+1.15,y+.42,z],.17,.17,10,0x7a5636,true);p.box(x+.9,y+.42,z-.24,x+1.4,y+.47,z+.24,0x9a3f34,true);p.tube([x+.85,y,z+.1],[x+.1,y+.72,z],.012,.007,5,0x3a2418);p.tube([x+.1,y+.72,z],[x,y,z],.003,.003,3,0xd8d8d0);p.box(x+1.0,y,z+.55,x+1.4,y+.34,z+.85,0x3f7686);}}};},
  /* stone, low and warm: one of the first houses in Grubenau */
  canary(){const W=[11,0],LM=[5,0xe6dcc6],RF={w:3.55,H:2.46,rise:2.05,cz:-.2,ax:'x'};
    return{seed:.36,wallC:0x8d8578,wallS:10.9,levels:[{y:.12,fy:-.2,ch:2.3,trim:0x5a4632,amb:0x6a5842,lampC:0xffce94,
    rooms:[{x0:-2.5,x1:1.9,z0:-3.2,z1:2.7,floor:[2,0x8a7a66],wall:LM,ceil:0xcdb894},{x0:-6.3,x1:-2.5,z0:-.7,z1:2.7,floor:[1,0x7a5636],wall:W,ceil:0xcdb894},{x0:-6.3,x1:-2.5,z0:-3.2,z1:-.7,floor:[2,0x9aa0a0],wall:[8,0xd8ddd6],ceil:0xe6dcc4}],
    walls:[{ax:'x',at:2.95,t:.5,a:-6.3,b:1.9,ea:.5,eb:.5,out:1,y0:-1.2,top:2.4,h:[hDoor(-2.1,-1.2,{hi:'a',s:-1,c:0xd8a23a,n:'the front door',k:'front',top:1}),hWin(-.3,1.2,.85,1.95),hWin(-5.2,-3.8,.85,1.95)]},{ax:'x',at:-3.45,t:.5,a:-6.3,b:1.9,ea:.5,eb:.5,out:-1,y0:-1.2,top:2.4,h:[hWin(-1.3,-.2,1.12,1.95),hWin(-4.7,-4.0,1.25,1.95)]},{ax:'z',at:-6.55,t:.5,a:-3.2,b:2.7,out:-1,y0:-1.2,top:2.4,h:[hWin(.5,1.5,.85,1.95)]},{ax:'z',at:2.15,t:.5,a:-3.2,b:2.7,out:1,y0:-1.2,top:2.4},
      {ax:'z',at:-2.5,t:.2,a:-3.2,b:2.7,h:[hDoor(1.3,2.15,{hi:'b',s:-1,c:0x6a4a30,n:'the bedroom door'}),hDoor(-2.4,-1.6,{hi:'a',s:-1,c:0x6a4a30,n:'the washroom door'})]},{ax:'x',at:-.7,a:-6.3,b:-2.5}],
    zones:[[-6.3,1.9,-3.4,3.2]],lamps:[[.9,1.0,-.6,1.4],[-.6,1.8,-2.2,.9],[-.3,1.8,1.5,.9],[-5.8,.95,1.5,.8],[-4.2,1.8,1.0,.8],[-4.4,1.8,-2.0,1.0]],
    spots:[{k:'bed',x:-5.3,z:1.0,r:1.7},{k:'kettle',x:-1.55,z:-2.7,r:1.2},{k:'keys',x:-2.2,z:.85,r:1.0},{k:'wardrobe',x:-3.4,z:-.2,r:1.1}],start:[-3.6,1.0,-Math.PI/2-.5],
    furnish(b,g,e,r){
      HF.kitchen(b,-1.05,-3.2,0,1.2,{c:0x4a5f6a,sink:.1,kettle:-.55,up:false,gap:[-.36,.92],tile:0xe6dcc0,top:0x8a5c36,fr:1,frc:0xe6dcc0});
      /* the range takes up most of one wall, with the tin bath pulled up to it */
      HF.hearth(b,1.9,-.75,-Math.PI/2,2.3,true);nvFire(g,1.9-.70,.26,-.75-.34,-Math.PI/2,.34,.22,{glow:0,noEmbers:true});b.st(6);b.box(1.9-.668,.26,-.75-.56,1.9-.655,.52,-.75-.12,0xff7a2a,true);HFN.tin(b,.62,-.75,-Math.PI/2);HFN.lampM(b,1.62,1.54,-1.5);HFN.lampM(b,1.62,1.54,.0);
      b.st(7);for(let x=-2.1;x<1.9;x+=1.0)b.box(x-.10,2.08,-3.2,x+.10,2.3,2.7,0x4a3424,true);for(const x of[-5.6,-4.4,-3.2])b.box(x-.10,2.08,-.7,x+.10,2.3,2.7,0x4a3424,true);
      HF.sofa(b,-1.72,.0,0,0x7a4a38,.62);HF.rug(b,-1.9,.0,.95,2.4,0x6a2c38,0xc9a96a);HF.table(b,1.15,1.95,.55,.40,0x8a5f3a,[[-.75,0,-Math.PI/2],[0,-.68,Math.PI]]);hSet(g,1.15,.80,1.95);HF.pegs(b,-2.4,.75,Math.PI/2,0x2a2c30);HF.curtain(b,'x',2.68,-.3,1.2,.7,2.05,-1,0xd8a23a);HF.curtain(b,'x',2.68,-5.2,-3.8,.7,2.05,-1,0xd8a23a);
      /* what the house was built on: picks, helmets with lamps, a lump of what they were after, and the canary */
      b.at(1.88,1.6,1.35,-Math.PI/2);for(const s of[-1,1]){b.st(7);b.tube([-.36*s,-.42,.04],[.30*s,.34,.04],.018,.016,6,0x9a7048);b.st(9);b.tube([.30*s-.24,.34-.20*s*0+.12,.05],[.30*s,.38,.05],.008,.022,5,0x4a5056);b.tube([.30*s,.38,.05],[.30*s+.24,.30,.05],.022,.008,5,0x4a5056);}b.m=null;
      b.st(7);b.box(-2.42,1.55,-.55,-2.2,1.59,.25,0x5a4028,true);for(const[z,c]of[[-.35,0xd8a23a],[.02,0xb03a2a]]){b.st(0);b.ball(-2.27,1.60,z,.12,c,.12);b.tube([-2.27,1.60,z],[-2.27,1.615,z],.155,.155,14,c,true);b.st(6);b.ball(-2.15,1.68,z,.028,0xfff0c0);}
      b.st(9);for(let k=0;k<7;k++){const a=k*.9;b.tube([1.55+Math.cos(a)*.05,1.54,-.75+Math.sin(a)*.07],[1.55+Math.cos(a)*.11,1.54+.10+.05*(k%3),-.75+Math.sin(a)*.14],.028,.004,6,[0x9a7ac4,0xb89ad8,0x7a5aa8][k%3]);}
      {const x=-.05,y=1.62,z=2.15;b.st(9);for(let k=0;k<14;k++){const a=k/14*6.2832;b.tube([x+Math.cos(a)*.15,y,z+Math.sin(a)*.15],[x+Math.cos(a)*.15,y+.26,z+Math.sin(a)*.15],.004,.004,3,0xc9a45a);b.tube([x+Math.cos(a)*.15,y+.26,z+Math.sin(a)*.15],[x,y+.38,z],.004,.004,3,0xc9a45a);}b.tube([x,y-.02,z],[x,y,z],.16,.16,14,0xb08a4a,true);b.tube([x,y+.38,z],[x,2.3,z],.006,.006,3,0xb08a4a);b.st(7);b.tube([x-.13,y+.11,z],[x+.13,y+.11,z],.007,.007,4,0x8a5f3a);b.st(0);b.ball(x+.02,y+.165,z,.034,0xffd84a,.045);b.ball(x+.04,y+.215,z,.025,0xffd84a);b.tube([x+.062,y+.215,z],[x+.082,y+.212,z],.008,.001,4,0xe8812a);b.tube([x,y+.15,z],[x-.075,y+.11,z],.016,.006,4,0xe8c040);}
      HF.bed(b,-6.28,1.0,Math.PI/2,0x4a5f6a,{w:.72,wood:0x5a3822});HF.wardrobe(b,-3.45,-.62,0,0x5a3822,.5);HF.rug(b,-4.1,-2.8,.3,2.0,0xc9b89a,0x4a5f6a);HF.lamp(b,-4.1,1.0,1.75,2.3,0xd8a23a);HF.lamp(b,-.7,1.6,1.7,2.3,0x2b2b2e);HF.pic(b,g,2,.6,-2.61,1.5,.4,-Math.PI/2);
      HF.shower(b,-5.75,-3.18,0);HF.basin(b,-4.35,-3.18,0,0x5a4632);HF.loo(b,-3.0,-.78,Math.PI);HF.lamp(b,-4.4,-2.0,1.8,2.3,0xb8bcc2);}}],
    outside(p,B){nvRoof(p,{...RF,cx:-2.2,z0:-5.35,z1:5.35,ov:.6,seed:.36,T:.40});const st=new THREE.Color(0x8d8578);p.box(-6.85,-1.4,-3.76,2.45,.0,3.26,0x6d675d);
      /* stone gables; slits for the loft */
      for(const[x,s]of[[2.40,1],[-6.80,-1]]){for(const[a,c]of[[-3.70,-.2],[-.2,3.20]])nvTrap(p,'z',x,s,a,c,2.5,2.5,RF.H+RF.rise*(1-Math.abs(a+.2)/RF.w),RF.H+RF.rise*(1-Math.abs(c+.2)/RF.w),st,[10.9,.36,-2.4]);p.box(x-.03,3.0,-.5,x+.03,3.7,.1,0x2c3440);}
      nvChim(p,B,2.05,-.75,3.9,1.7,.5);p.box(-2.2,-.5,3.2,-1.1,.10,3.95,0x8a857b);p.box(-2.55,2.12,3.2,-.75,2.24,4.15,NVH.beam,true);p.box(-2.6,2.24,3.2,-.70,2.5,4.2,NVH.snow);for(const x of[-2.45,-.85])p.tube([x,2.15,4.05],[x,1.55,3.22],.045,.045,4,NVH.beam);
      for(const[a,c]of[[-5.2,-3.8],[-.3,1.2]]){for(const[x0,x1]of[[a-.46,a-.07],[c+.07,c+.46]])p.box(x0,.85,3.2,x1,2.02,3.26,0xd8a23a);p.box(a-.1,.74,3.2,c+.1,.86,3.36,0xb8b0a0,true);p.box(a-.1,.86,3.22,c+.1,.94,3.36,NVH.snow);}
      HX.lantern(p,-.98,1.95,3.22);HX.bench(p,-4.4,3.35);nvGarage(p,3.4,7.3,-6.4,-2.3,2.35,1.1,{c:0x5f4a38,door:0xd8a23a});nvLogs(p,2.5,3.3,-3.4,1.1);
      /* an ore tub on a bit of rail, full of snow and geraniums' stalks; a low wall */
      {const x=.2,z=4.9;for(const s of[-.3,.3])p.box(x-1.3,.0,z+s-.03,x+1.3,.07,z+s+.03,0x5a4a40,true);for(let k=0;k<4;k++)p.box(x-1.2+k*.7,-.04,z-.5,x-1.0+k*.7,.03,z+.5,0x4a3a2c);p.box(x-.62,.26,z-.40,x+.62,.86,z+.40,0x6a4638);p.box(x-.66,.80,z-.44,x+.66,.88,z+.44,0x4a4038,true);p.box(x-.56,.86,z-.36,x+.56,.98,z+.36,NVH.snow);for(const a of[-.4,.4])for(const s of[-.33,.33])p.geo(new THREE.CylinderGeometry(.17,.17,.06,14),C=>C.set(0x3a3a3e),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x+a,.20,z+s));HX.solid.push([x-.7,x+.7,z-.45,z+.45]);}
      HX.wall(p,-6.8,3,2.6,.7,0x8d8578,[-2.2,-1.1]);nvLights(B,[[-6.9,2.28,3.85],[-2.6,2.28,3.85]],.10);nvLights(B,[[-.7,2.28,3.85],[2.5,2.28,3.85]],.10);}};},
  /* the flat behind the town clock: you live with its back to you, and tell the time in a mirror */
  clock(){const W=[11,0],HB=[4,0x5a6a72],OAK=[1,0x8a6242],RF={w:3.75,H:5.72,rise:3.3,cx:-1.0},ry=u=>nvRoofY(RF,u+1.0);
    return{seed:.31,wallC:0x5a3a26,wallS:10.9,stairs:{x0:1.32,x1:2.24,z0:2.2,z1:-1.6,ya:.12,yb:3.12,open:0},levels:[{y:.12,fy:.12,ch:2.7,trim:0xd8cdb4,amb:0x7a6c56,
    rooms:[{x0:.4,x1:2.3,z0:-5.6,z1:3.3,floor:[2,0xa89a84],wall:[5,0xe6dcc6],dado:HB},{x0:-4.3,x1:.4,z0:-5.6,z1:3.3,floor:OAK,wall:[5,0xd8c8a4],dado:[4,0x5a3a26]}],
    walls:[{ax:'x',at:3.45,a:-4.3,b:2.3,ea:.3,eb:.3,out:1,y0:-1,top:2.95,h:[hDoor(.5,1.3,{hi:'a',s:-1,c:0x3a5470,n:'the front door',k:'front',top:1}),hWin(-3.9,-1.5,.6,2.4,{bar:false,n:2}),{a:-1.1,b:-.15,y0:.02,y1:2.4,k:'glass',fc:0x3a2418}]},{ax:'x',at:-5.75,a:-4.3,b:2.3,ea:.3,eb:.3,out:-1,y0:-1,top:2.95,h:[hWin(.8,1.6,1.1,2.1)]},{ax:'z',at:-4.45,a:-5.6,b:3.3,out:-1,y0:-1,top:2.95},{ax:'z',at:2.45,a:-5.6,b:3.3,out:1,y0:-1,top:2.95},{ax:'z',at:.4,a:-5.6,b:3.3},{ax:'z',at:1.26,t:.1,a:-1.6,b:1.9,fin:[4,0xd8ccb0],ghost:1}],
    solid:[[1.21,1.31,-1.7,1.9],[1.21,2.3,-1.75,-1.65]],zones:[[.4,2.3,-5.6,3.6]],lamps:[[.9,2.2,1.6,1.0],[1.2,2.2,-3.6,.9],[-2.0,2.2,1.6,1.3],[-2.6,2.2,-1.6,1.1],[-3.2,1.6,2.6,.7]],
    spots:[],
    furnish(b,g,e,r){hStair(b,g,2.7);HF.pegs(b,.47,-2.6,Math.PI/2,0x3a5470);HF.rug(b,.55,1.2,-.9,2.9,0x5a2430,0xc9a96a);HF.lamp(b,.85,1.0,2.1,2.7,0xb08a4a);HF.lamp(b,1.2,-3.6,2.1,2.7,0xb08a4a);b.st(7);b.box(.46,0,-5.55,2.24,.42,-5.1,0x6a4a34);for(let k=0;k<3;k++)HF.helmet(b,.8+k*.5,.42,-5.3,[0xe8812a,0x2f66b8,0xe6dcc0][k]);b.solids.push([.4,2.3,-5.6,-5.08]);
      /* the clockmaker's, shut for the day: every sort of clock, and none of them agree */
      b.st(7);b.box(-4.0,0,2.35,-1.4,.5,3.2,0x4a3020);b.box(-4.05,.5,2.3,-1.35,.54,3.25,0x7c5232,true);const face=(x,y,z,R,ry_,k)=>{b.at(x,y,z,ry_);b.st(9);b.tube([0,0,0],[0,0,.05],R*1.15,R*1.15,18,[0xb08a4a,0x5a3822,0x8a2a3a,0x2b2b2e][k%4],true);b.st(0);b.tube([0,0,.05],[0,0,.055],R,R,18,0xf4eedc,true);const a=k*1.7,c=k*2.9;for(const[t,l,w]of[[a,.5,.05],[c,.8,.035]]){const X=Math.sin(t)*R*l,Y=Math.cos(t)*R*l,nx=Y/l*w,ny=-X/l*w;b.quad([-nx,-ny,.058],[nx,ny,.058],[X+nx*.4,Y+ny*.4,.058],[X-nx*.4,Y-ny*.4,.058],0x22242a);b.quad([nx,ny,.058],[-nx,-ny,.058],[X-nx*.4,Y-ny*.4,.058],[X+nx*.4,Y+ny*.4,.058],0x22242a);}b.m=null;};
      for(let k=0;k<5;k++){const x=-3.75+k*.52;b.st(7);b.box(x-.13,.54,2.62,x+.13,.60,2.90,0x3a2418,true);b.box(x-.10,.60,2.66,x+.10,.84,2.86,[0x5a3822,0x8a5f3a,0x3a2418][k%3]);face(x,.74,2.86,.075,0,k);}for(let k=0;k<12;k++)face(-4.24,1.25+(k%3)*.45,1.4-Math.floor(k/3)*.75,.13+.05*(k*7%4)/3,Math.PI/2,k+3);for(let k=0;k<9;k++)face(-3.6+(k%5)*.8,k>4?1.35:1.95,-5.54,.16+.05*(k%3),0,k+5);
      for(const[x,z,k]of[[.13,-1.2,1],[.13,-2.6,2]]){b.at(x,0,z,-Math.PI/2);b.st(7);b.box(-.24,0,-.12,.24,.5,.2,0x4a2f1f);b.box(-.18,.5,-.08,.18,1.5,.16,0x4a2f1f);b.box(-.25,1.5,-.12,.25,2.05,.2,0x4a2f1f);b.st(6);b.box(-.12,.6,.161,.12,1.42,.165,0x3a3428,true);b.st(9);b.tube([0,1.4,.168],[0,.78,.168],.007,.007,4,0xd8b45a);b.tube([.02,.76,.166],[.02,.76,.18],.07,.07,14,0xd8b45a,true);b.m=null;face(x-.21,1.78,z,.17,-Math.PI/2,k);}
      b.st(4);b.box(-3.6,0,-.9,-.9,.95,-.3,0x5a3a26);b.st(7);b.box(-3.7,.95,-1.0,-.8,1.0,-.2,0x7c5232,true);b.st(9);b.tube([-1.4,1.0,-.6],[-1.4,1.3,-.6],.01,.01,5,0xb08a4a);b.st(6);b.tube([-1.4,1.3,-.6],[-1.4,1.42,-.6],.14,.07,12,0xffe0a4);for(const x of[-2.7,-1.2])HF.lamp(b,x,1.4,2.05,2.7,0x2f5a4a);}},
   {y:3.12,fy:3.12,ch:2.5,trim:0xd8cdb4,amb:0x70624e,lampC:0xffdcae,
    rooms:[{x0:-4.3,x1:1.24,z0:-1.6,z1:3.3,floor:OAK,wall:W,open:2.5},{x0:1.24,x1:2.3,z0:-1.6,z1:3.3,floor:OAK,wall:[5,0xe6dcc6]},{x0:-.3,x1:2.3,z0:-2.9,z1:-1.6,floor:OAK,wall:[5,0xe6dcc6],dado:HB},{x0:-.3,x1:2.3,z0:-5.6,z1:-2.9,floor:[2,0x5f7480],wall:[8,0xe2e8e6]},{x0:-4.3,x1:-.3,z0:-5.6,z1:-1.6,floor:OAK,wall:W}],
    walls:[{ax:'x',at:3.45,a:-4.3,b:2.3,ea:.3,eb:.3,out:1,top:2.6,h:[hWin(-3.8,-1.35,.45,2.15,{bar:false,n:2}),hWin(-.75,.75,.45,2.15,{bar:false,n:2})]},{ax:'x',at:-5.75,a:-4.3,b:2.3,ea:.3,eb:.3,out:-1,top:2.6,h:[hWin(-3.0,-1.5,.85,2.1),hWin(.6,1.4,1.2,2.1)]},{ax:'z',at:-4.45,a:-5.6,b:3.3,out:-1,top:2.6,h:[hWin(.4,1.8,.85,2.1),hWin(-4.4,-3.2,.85,2.1)]},{ax:'z',at:2.45,a:-5.6,b:3.3,out:1,top:2.6,h:[hWin(-.6,.6,1.2,2.2)]},
      {ax:'z',at:1.24,t:.1,a:-1.6,b:3.3},{ax:'x',at:-1.6,a:-4.3,b:1.24,h:[hGap(.15,1.1)]},{ax:'z',at:-.3,a:-5.6,b:-1.6,h:[hDoor(-2.7,-1.85,{hi:'a',s:-1,c:0x3a5470,n:'the bedroom door'})]},{ax:'x',at:-2.9,a:-.3,b:2.3,h:[hDoor(.35,1.15,{hi:'a',s:-1,c:0x3a5470,n:'the bathroom door'})]}],
    zones:[[-4.3,1.24,-1.62,3.3],[-.3,2.3,-2.95,-1.55],[-.3,2.3,-5.6,-2.85],[-4.35,-.25,-5.6,-1.6]],
    lamps:[[-3.2,2.0,-.7,1.0],[-1.8,2.3,1.4,1.2],[-1.0,3.7,2.7,.9],[1.7,2.1,-2.2,.7],[-3.8,.95,-4.8,.7],[-2.2,2.0,-3.4,1.0],[1.0,2.1,-4.2,1.1]],
    spots:[{k:'bed',x:-3.1,z:-3.6,r:1.7},{k:'kettle',x:-3.55,z:-.9,r:1.35},{k:'keys',x:1.0,z:-.7,r:1.05},{k:'wardrobe',x:-1.0,z:-5.0,r:1.2}],start:[-1.3,-3.3,2.4],
    furnish(b,g,e,r){const top=u=>ry(u)-3.12-.27,h0=2.5,X=-1.0,wd=0xb8905c;
      b.st(11);nvTrap(b,'z',-4.3,1,-1.6,3.3,h0,h0,top(-4.3),top(-4.3),0);nvTrap(b,'z',1.24,-1,-1.6,3.3,h0,h0,top(1.24),top(1.24),0);for(const[z,s]of[[-1.6,1],[3.3,-1]]){b.st(s<0?4:11);for(const[a,c]of[[-4.3,X],[X,1.24]])nvTrap(b,'x',z,s,a,c,h0,h0,top(a),top(c),s<0?0x7a5636:0);}
      b.st(1);b.quad([-4.3,top(-4.3),-1.6],[X,top(X),-1.6],[X,top(X),3.3],[-4.3,top(-4.3),3.3],wd);b.quad([X,top(X),-1.6],[1.24,top(1.24),-1.6],[1.24,top(1.24),3.3],[X,top(X),3.3],wd);b.st(7);b.box(X-.11,top(X)-.32,-1.6,X+.11,top(X)-.02,3.3,0x4a2f1f,true);for(const z of[-.6,.7,2.0]){b.tube([-4.28,top(-4.3)-.1,z],[X,top(X)-.14,z],.08,.08,4,0x5a3a26);b.tube([X,top(X)-.14,z],[1.24,top(1.24)-.1,z],.08,.08,4,0x5a3a26);}b.box(-4.3,h0+.1,.62,1.24,h0+.32,.80,0x4a2f1f,true);
      HF.kitchen(b,-3.05,-1.6,0,1.2,{c:0x3a5470,sink:.1,hob:.85,kettle:-.55,up:false,gap:[-.36,.84],tile:0xe9e2cc,top:0xb08450,fr:1,frc:0xc9ccd0});HF.table(b,-3.5,1.15,.45,.62,0x8a5f3a,[[.72,-.25,Math.PI/2],[.72,.35,Math.PI/2]]);hSet(g,-3.5,.80,1.1);HF.pegs(b,1.18,-.75,-Math.PI/2,0x7a3a2a);
      HF.sofa(b,-.55,.9,Math.PI*0,0xb5543a,.85);HF.rug(b,-1.7,1.0,1.2,3.0,0x3a5470,0xd9cdb4);HF.low(b,-.4,2.25,.36,0x6a4529);HF.shelf(b,1.18,2.3,-Math.PI/2,.55,1.8,r);HF.lamp(b,-3.3,1.0,1.9,top(-3.3),0xb08a4a);b.plant(-4.0,2.95,1.0,r);b.solids.push([-4.2,-3.8,2.75,3.15]);HF.curtain(b,'x',3.28,-3.8,-1.35,.3,2.28,-1,0xc48a35);HF.curtain(b,'x',3.28,-.75,.75,.3,2.28,-1,0xc48a35);HFN.skates(b,1.17,1.9,.4,-Math.PI/2);
      HF.bed(b,-4.28,-3.6,Math.PI/2,0x3a5470,{w:.78,wood:0x6a4529});HF.wardrobe(b,-1.0,-5.58,0,0x6a4529,.6);HF.rug(b,-2.0,-.7,-4.6,-2.2,0xc9b89a,0xb5543a);HF.lamp(b,-2.2,-3.4,1.95,2.5,0xe6dfce);HF.curtain(b,'x',-5.58,-3.0,-1.5,.7,2.25,1,0xc48a35);HF.curtain(b,'z',-4.28,-4.4,-3.2,.7,2.25,1,0xc48a35);HF.pic(b,g,0,.7,-.37,1.6,-4.0,-Math.PI/2);
      HF.bath(b,2.28,-4.35,-Math.PI/2);HF.basin(b,.25,-5.58,0,0x3a5470);HF.loo(b,-.0,-2.98,Math.PI);HF.lamp(b,1.0,-4.2,2.0,2.5,0xb8bcc2);}}],
    outside(p,B){nvRoof(p,{...RF,z0:-6.9,z1:5.0,ov:.95,seed:.31,T:.46});const c=new THREE.Color(0x5a3a26);p.box(-4.66,-1.4,-5.96,2.66,.06,3.66,NVH.stone);for(const[z,s]of[[3.6,1],[-5.9,-1]])for(const[a,k]of[[-4.6,-1],[-1,2.6]])nvTrap(p,'x',z,s,a,k,5.7,5.7,ry(a),ry(k),c,[10.9,.31,0]);
      nvChim(p,B,-3.2,-2.2,7.0,1.9,.42);p.box(-4.75,2.98,3.6,2.75,3.14,3.86,NVH.beam,true);p.box(-4.75,3.14,3.6,2.75,3.24,3.88,NVH.snow);
      for(const[a,d]of[[-3.8,-1.35],[-.75,.75]])for(const[x0,x1]of[[a-.48,a-.07],[d+.07,d+.48]])if(!(x0>-1.4&&x1<-.7))p.box(x0,3.57,3.6,x1,5.3,3.66,0x3a5470);
      /* the clock: a stone ring, and the shop's sign under the window */
      p.at(-1.0,7.15,3.6,0);for(let i=0;i<28;i++){const a=i/28*6.2832,k=(i+1)/28*6.2832,q=(t,R,z)=>[Math.cos(t)*R,Math.sin(t)*R,z];p.quad(q(a,.92,.16),q(a,1.12,.16),q(k,1.12,.16),q(k,.92,.16),0xb8a070);p.quad(q(a,1.12,.16),q(a,1.12,0),q(k,1.12,0),q(k,1.12,.16),0x8a7448);p.quad(q(k,.92,.16),q(k,.92,.04),q(a,.92,.04),q(a,.92,.16),0x8a7448);}p.m=null;p.box(-1.9,8.24,3.6,-.1,8.36,4.0,NVH.snow);p.box(-2.0,8.14,3.6,0,8.24,4.05,NVH.beam,true);
      const sg=signBoard('TICK & SON  CLOCKS','#ffd98a','#2a1c14',3.1,.42,0,[]);sg.position.set(-2.2,2.62,3.72);B.g.add(sg);HX.lamps.push([-2.7,2.55,3.95]);
      {const T=canTex(512,512,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='#f6eed8';q.beginPath();q.arc(256,256,254,0,7);q.fill();q.strokeStyle='#2a2420';q.lineWidth=6;q.beginPath();q.arc(256,256,236,0,7);q.stroke();q.fillStyle='#2a2420';q.textAlign='center';q.textBaseline='middle';q.font='700 58px Georgia, serif';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>{const a=i*Math.PI/6;q.save();q.translate(256+Math.sin(a)*184,256-Math.cos(a)*184);q.rotate(a);q.fillText(n,0,0);q.restore();});for(let i=0;i<60;i++){const a=i*Math.PI/30;q.save();q.translate(256,256);q.rotate(a);q.fillRect(-2,-232,4,i%5?10:18);q.restore();}});
        const M=new THREE.MeshBasicMaterial({map:T,side:THREE.DoubleSide}),H_=(l,w)=>{const q=new GB();q.box(-w,-l*.18,0,w,l,.02,0x1e1a18,true);return q.build();},K=[];for(const z of[3.66,3.275]){const d=new THREE.Mesh(new THREE.CircleGeometry(.90,40),M);d.position.set(-1.0,z===3.66?7.15:7.15,z);B.g.add(d);const s=z>3.5?1:-1,h=new THREE.Mesh(H_(.46,.034),furnMat),m=new THREE.Mesh(H_(.74,.022),furnMat);h.position.set(-1.0,7.15,z+s*.03);m.position.set(-1.0,7.15,z+s*.055);B.g.add(h,m);K.push([h,m]);}
        /* and the pendulum, hanging in the room under it */
        const q=new GB();q.box(-.012,-1.5,-.012,.012,0,.012,0xc9a45a);q.tube([0,-1.5,-.02],[0,-1.5,.02],.13,.13,18,0xd8b45a,true);q.tube([0,-1.5,.02],[0,-1.5,-.02],.13,.13,18,0xd8b45a,true);const pd=new THREE.Mesh(q.build(),furnMat);pd.position.set(-1.0,6.2,3.12);B.g.add(pd);B.tick={K,M,pd};}
      HX.lantern(p,1.55,2.15,3.62);nvGarage(p,3.4,7.0,-6.0,-1.9,2.45,1.1,{c:0x5a3a26,door:0x3a5470,wood:1});nvLogs(p,2.75,3.3,-1.7,1.0);HX.yc=0x8f8d88;HX.wall(p,-5.2,3,2.9,.6,0x8d8578,[.3,1.5]);HX.plate=[.9,2.35,3.63];nvLights(B,[[-4.6,5.35,3.95],[-1.0,5.35,3.95],[2.6,5.35,3.95]],.16);}};}
};
/* trees they'd like by them, planted with the rest of the wood (alpItems in towns.js): [home, across, in front, size] */
const NVTREES=[];function nvTrees(){for(const[k,L]of[['stillwater',[[-11,-8,13],[-14,-3,10],[-10.5,-13,15],[-5,-15,12],[1,-13,14],[8,-12,11],[-16,-11,16],[-13.5,5,9],[22,-6,12],[25,2,15],[24,-14,13]]],['abendrot',[[-13,-12,13],[-17,-7,11],[-9,-17,15],[2,-16,12],[-19,-15,16]]]]){const s=HSITES[k];if(s)for(const[u,v,size]of L){const x=s.x+s.oz*u+s.ox*v,z=s.z-s.ox*u+s.oz*v;NVTREES.push({kind:s.y<200?'spruce':'sspruce',x,z,y:0,rot:u*3.1+v,v:Math.abs(u+v|0)%3,tint:(u%3)*.12,size,sy:1.05});}}}
/* the wood round the Stillwater: thick between it and everybody else, from its own dice so nothing else that grows moves. Called by alpItems */
function stillWood(x0,z0,out){const l=NVL.find(l=>l.name==='Stillwater'),s=HSITES.stillwater;if(!l||!s||x0+TILE<l.bb[0]-60||x0>l.bb[1]+60||z0+TILE<l.bb[2]-60||z0>l.bb[3]+60)return;
  const r=mulberry((x0*7+z0*13+771)|0),G=new Map(),key=(x,z)=>Math.floor(x/4)+','+Math.floor(z/4);for(const t of out)G.set(key(t.x,t.z),1);
  for(let k=0;k<13000;k++){const x=x0+r()*TILE,z=z0+r()*TILE,q=r(),u=r(),rot=r()*6.28,v=Math.floor(r()*3);if(x<l.bb[0]-60||x>l.bb[1]+60||z<l.bb[2]-60||z>l.bb[3]+60)continue;
    const d=-polySD(x,z,l.P);if(d<4+3*u||d>150||q>smooth(150,60,d)*.9)continue;const K=key(x,z);if(G.has(K))continue;
    /* the house, its yard and the way in stay clear, and the bank out in front of the porch */
    const dx=x-s.x,dz=z-s.z,a=dx*s.oz-dz*s.ox,b=dx*s.ox+dz*s.oz;if(a>-12.5&&a<22.5&&b>-11.5&&b<30||a>10&&a<22.5&&b>-28&&b<0)continue;
    if(nvEdge(x,z)<4.6)continue;const h=nvRaw(x,z);if(NVI.ice)continue;if(Math.abs(nvRaw(x+6,z)-h)+Math.abs(nvRaw(x,z+6)-h)>8)continue;G.set(K,1);
    out.push({kind:u<.5?'spruce':'sspruce',x,y:groundH(x,z)-.3,z,rot,v,tint:(u-.5)*.5,size:11+u*8.5,sy:1+.18*q});}}
/* ---- 5. every frame ---- */
const _nvSm=[];
function updateNvHomes(dt){const n=FX.night.value,t=FX.time.value;nvBulbMat.color.setHex(0xffffff).multiplyScalar(lerp(.42,1.25,n));
  const x=bodyX(),z=bodyZ();for(const B of HBLD){if(!B.smoke)continue;const near=Math.hypot(B.x-x,B.z-z)<420;
    if(!B.puffs){if(!near)continue;B.puffs=[];for(const s of B.smoke)for(let k=0;k<5;k++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:steamTex(),transparent:true,depthWrite:false,opacity:0}));q.userData={s,k};B.g.add(q);B.puffs.push(q);}}
    for(const q of B.puffs){q.visible=near;if(!near)continue;const{s,k}=q.userData,u=(t*.10+k*.2)%1;q.position.set(s[0]+u*1.6+Math.sin(t*.4+k)*.12*u,s[1]+u*3.6,s[2]+Math.sin(t*.3+k*2)*.3*u);q.scale.setScalar(.45+u*1.9);q.material.opacity=.5*Math.sin(Math.min(1,u*5)*1.57)*(1-u);q.material.color.setScalar(lerp(.86,.30,n));}
    if(B.tick&&near){const h=W.hour%12,m=(W.hour%1)*Math.PI*2;for(const[a,b]of B.tick.K){a.rotation.z=-h/12*Math.PI*2;b.rotation.z=-m;}B.tick.M.color.setScalar(lerp(.92,.98,n));B.tick.pd.rotation.z=Math.sin(t*Math.PI)*.13;if(HM.cur===B&&HM.lv){const s=Math.floor(t);if(s!==B.tick.s){B.tick.s=s;sfx('clock-tick',.18);}}}}}
