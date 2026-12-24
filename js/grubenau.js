/* ---------- Grubenau: the old silver and coal town at the head of the N4 ----------
   Rose thought Canary Cottage looked lost among the ski chalets, so the town now shares its architecture: rows of dark stone
   miners' cottages, a chapel, a square, the manager's house, and at the top of the main street the mine itself.
     grubTown()       called from towns.js once the rows of chalets are down: takes up the ones in Grubenau and lays the town out.
                      Sums and short lists only, with dice of its own, so nothing anywhere else moves and both riders get the same town
     MAKE.mcot etc.   the buildings, drawn a tile at a time with everybody else's (blocks.js)
   What's at the mine and in the streets (wheels, rails, lamps, smoke, the bell) is js/grubmine.js.
   GR holds where things are: GR.M the mine yard, GR.Q the square, each {x,z,ox,oz,rx,rz,y}, local z towards the town, x to its left hand side */
const GR={P:null,M:null,Q:null,L:[],smoke:[],lamps:[],paths:[],glow:[],seats:[]};
const grFrame=(x,z,ox,oz,y)=>{const l=Math.hypot(ox,oz);ox/=l;oz/=l;return{x,z,ox,oz,rx:oz,rz:-ox,y,rot:Math.atan2(ox,oz),W(u,v){return[x+oz*u+ox*v,z-ox*u+oz*v];}};};
const GRC={shut:[0xd8a23a,0x7a2c2a,0x4f6a44,0x3f5f7a,0xd8a23a,0x8a4a2a,0x5a7f86,0xb9ae94],stone:[0x67635b,0x6d675d,0x605c56,0x736b5e,0x5c5a57],trim:0x9a9284,plinth:0x57534c,wood:0x4a3626,iron:0x24262a,snow:0xcfd8e6};
/* do two turned rectangles touch? {x,z,hw,hd,rot} */
function grHit(a,b,m){const ax=[[Math.cos(a.rot),-Math.sin(a.rot)],[Math.sin(a.rot),Math.cos(a.rot)],[Math.cos(b.rot),-Math.sin(b.rot)],[Math.sin(b.rot),Math.cos(b.rot)]],dx=b.x-a.x,dz=b.z-a.z;
  for(const[u,v]of ax){const r=q=>q.hw*Math.abs(u*Math.cos(q.rot)-v*Math.sin(q.rot))+q.hd*Math.abs(u*Math.sin(q.rot)+v*Math.cos(q.rot));if(Math.abs(dx*u+dz*v)>r(a)+r(b)+m)return false;}return true;}
function grubTown(){const P=PLACES.find(p=>p.name==='Grubenau'&&p.land);if(!P)return;GR.P=P;
  /* ---- up with the chalets, and the old winding gear by the cottage ---- */
  const gone=new Set(),key=b=>b.x+','+b.z,far=(x,z)=>Math.hypot(x-P.x,z-P.z)>P.R*1.2;
  for(let i=BLDS.length-1;i>=0;i--){const b=BLDS[i];if(b.kind==='chalet'&&!far(b.x,b.z)&&placeOf(b.x,b.z)===P){gone.add(key(b));BLDS.splice(i,1);}}
  for(const G of[CG,RG])for(const l of G.values())for(let i=l.length-1;i>=0;i--)if(gone.has(key(l[i])))l.splice(i,1);
  {const i=YARD_BITS.findIndex(b=>b.name==='minehead');if(i>=0)gone.add(key(YARD_BITS.splice(i,1)[0]));}
  for(const l of BGRID.values())for(let i=l.length-1;i>=0;i--)if(gone.has(key(l[i])))l.splice(i,1);

  const R=mulberry(1824),rr_=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
  const N4=NVROADS.filter(r=>r.name==='N4').pop(),ST=NVROADS.find(r=>r.town==='Grubenau')||NVROADS.find(r=>r.cls==='street'&&Math.hypot(r.pts[r.n-1].x-N4.pts[N4.n-1].x,r.pts[r.n-1].z-N4.pts[N4.n-1].z)<9);if(!N4||!ST)return;
  const e=N4.pts[N4.n-1],at=(r,s)=>{let i=1;while(i<r.n-1&&r.pts[i].s<s)i++;const a=r.pts[i-1],b=r.pts[i],t=clamp((s-a.s)/((b.s-a.s)||1),0,1);return{x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t)};};
  /* ---- the mine: straight on where the main street stops, against the foot of the hill ---- */
  const M=GR.M=grFrame(e.x+e.tx*75,e.z+e.tz*75,-e.tx,-e.tz,0);M.y=nvRaw(M.x,M.z)+.12;
  {const[a,b]=M.W(0,-38.5);addPad(a,b,6,M.y+5.6);}      /* the ground over the tunnel, so that it goes in under something */
  addPad(M.x,M.z,30,M.y);{const[a,b]=M.W(43,-9);addPad(a,b,15,M.y-.1);}
  /* ---- what's taken: rectangles nothing else may touch ---- */
  const T=GR.taken=[];const take=(f,u,v,hw,hd)=>{const[x,z]=f.W(u,v);T.push({x,z,hw,hd,rot:f.rot});};
  for(const s of SHELL_REQ){if(far(s.x,s.z))continue;const f=grFrame(s.x,s.z,s.ox,s.oz);if(s.type==='home')take(f,.9,1,9.4,9.2);else take(f,0,1.5,11,9.6);}
  for(const c of COURTS)if(!far(c.cx,c.cz))T.push({x:c.cx,z:c.cz,hw:8,hd:8,rot:Math.atan2(c.s.ox,c.s.oz)});
  take(M,4,-2,40,42);take(M,43,-6,18,22);take(M,-36,-14,24,26);
  /* the square: on the cottage side, about half way between the café and the cottage */
  const cafe=SHELL_REQ.find(s=>s.type==='cafe'&&!far(s.x,s.z)),home=HSITES.canary;
  {let k=0,bd=1e9;N4.pts.forEach((p,i)=>{const d=Math.abs(Math.hypot(p.x-cafe.x,p.z-cafe.z)-Math.hypot(p.x-home.x,p.z-home.z))+(p.x-cafe.x)*(p.x-home.x>0?0:0);if(Math.hypot(p.x-cafe.x,p.z-cafe.z)<90&&d<bd){bd=d;k=i;}});
    const p=N4.pts[k],nx=-p.tz,nz=p.tx,d=N4.half+21;GR.Q=grFrame(p.x+nx*d,p.z+nz*d,-nx,-nz,0);GR.Q.y=groundH(GR.Q.x,GR.Q.z)+.02;addPad(GR.Q.x,GR.Q.z,17,GR.Q.y);}
  const Q=GR.Q;
  /* the sign as you come in, on your left: where it stands, so that nobody's house does */
  {let k=0;while(k<N4.n-1&&Math.hypot(N4.pts[k].x-P.x,N4.pts[k].z-P.z)>P.R*.83)k++;GR.sign=k;const p=N4.pts[k],o=N4.half+4.6,x=p.x+p.tz*o,z=p.z-p.tx*o;T.push({x,z,hw:4.5,hd:4.5,rot:Math.atan2(p.tx,p.tz)});plotTake(x,z,5);}
  /* ---- one building. f: its frame, w across, d deep. o.u: the cottages in it, if it's a row ---- */
  const put=(kind,f,w,d,h,o)=>{o=o||{};let fr=-1e9,hi=-1e9,lo=1e9;const n=o.u?o.u.length:1,uw=w/n,fy=[];
    for(let k=0;k<n;k++){let a=-1e9,c=-1e9;for(const u of[0,.5,1])for(const v of[-.5,0,.5]){const[x,z]=f.W(-w/2+(k+u)*uw,v*d),g=groundH(x,z);if(v>0)a=Math.max(a,g);c=Math.max(c,g);lo=Math.min(lo,g);}fy.push(Math.max(a+.12,c-.30));fr=Math.max(fr,a);hi=Math.max(hi,c);}
    if(o.test&&(lo<1.3||hi-lo>4))return null;const y=fy[0],b=building(f.x,f.z,w,d,h,f.rot,false,y-.2,kind);b.fd=y-lo+1.6;Object.assign(b,o.b||{});if(o.u){b.u=o.u;let was=0;o.u.forEach((q,k)=>{const s=fy[k]-y;q.dy=Math.abs(s-was)<.16?was:s;was=q.dy;});}
    plotTake(f.x,f.z,Math.hypot(w,d)/2);T.push({x:f.x,z:f.z,hw:w/2,hd:d/2,rot:f.rot});GR.L.push(b);b.f=f;return b;};
  const free=(f,w,d,m,road)=>{const q={x:f.x,z:f.z,hw:w/2,hd:d/2,rot:f.rot};if(T.some(t=>grHit(q,t,m)))return false;for(let u=-w/2;u<=w/2+.01;u+=w/6)for(const v of[-d/2,0,d/2]){const[x,z]=f.W(u,v);if(nearRoad(x,z,road))return false;}return true;};
  /* a cottage's own dice: which side the door is, how tall, its colours, what it has behind */
  let tint=0;const cot=(k,n,o)=>{const c=pick(GRC.shut);return{door:k%2?1:-1,two:o.two?R()<o.two:false,dorm:R()<.42,c,d:R()<.72?c:pick(GRC.shut),por:R()<.68?1:0,st:GRC.stone[(tint+(R()<.3?1:0))%5],ch:k%2===0||k===n-1,smoke:R()<.62,shed:R()<.45,sd:R(),log:R()<.3,bench:R()<.22,lamp:R()<.45};};
  const row=(f,n,uw,o)=>{tint++;const two=o.two&&R()<o.two;const u=[];for(let k=0;k<n;k++)u.push(cot(k,n,{two:two?.85:.06}));const b=put('mcot',f,n*uw,7.2,two?7.2:5,{u});b.gar=o.gar||0;
    /* what sticks out of it: porches in front, coal sheds behind */
    const y=b.y+.2;u.forEach((q,k)=>{const x=-n*uw/2+(k+.5)*uw+q.door*(uw/2-1.25),h=q.two?4.75:2.5;if(q.por){const[a,c]=f.W(x,4.05);addRect(a,c,.85,.45,f.rot);}if(q.shed){const[a,c]=f.W(-n*uw/2+(k+.5)*uw-q.door*(uw/2-1.5),-4.35);addRect(a,c,1.15,.75,f.rot);}
      if(q.ch&&q.smoke){const s=k===n-1?1:-1,[a,c]=f.W(-n*uw/2+(k+.5)*uw+s*(uw/2-.55),0);GR.smoke.push([a,y+q.dy+h+(q.two?1.9:2.05)+1.75,c]);}});
    if(b.gar)for(const s of[-1,1]){const[a,c]=f.W(s*(n*uw/2-.1),3.6+b.gar/2);addRect(a,c,.16,b.gar/2,f.rot);}
    return b;};
  /* all along one side of a road. o: set (from its edge to the front wall), gap [from,to], n (how many together), two (how often a tall row), skip */
  const along=(r,side,s0,s1,o)=>{let s=s0;while(s<s1){if(o.skip&&R()<o.skip){s+=rr_(8,16);continue;}let n=pick(o.n),uw=rr_(6.1,6.9),done=false;
      for(;n>=1&&!done;n--){const w=n*uw+(n===1?1.6:0),m=s+w/2;if(m+w/2>s1+3)continue;const p=at(r,m),a=at(r,Math.max(0,m-w/2)),c=at(r,Math.min(r.len-.1,m+w/2));let tx=c.x-a.x,tz=c.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const nx=-tz*side,nz=tx*side;
        /* on the inside of a bend the ends would be nearer the road than the middle: back a bit */
        for(let k=0;k<5&&!done;k++){const D=r.half+o.set+3.6+k*.9,f=grFrame(p.x+nx*D,p.z+nz*D,-nx,-nz);if(!free(f,w,7.2,1.6,o.set-.7)||!nvClear(f.x,f.z,9))continue;let lo=1e9,hi=-1e9;for(const u of[-w/2,0,w/2])for(const v of[-3.6,3.6]){const g=groundH(...f.W(u,v));lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>4)break;
          row(f,n,w/n,o);s+=w+rr_(...o.gap);done=true;}}
      if(!done)s+=2.5;}};
  /* ---- the square first, then the big houses, then the streets, then the rows behind ---- */
  {const c=(k,u,v,w,d,h,turn,b)=>{const[x,z]=Q.W(u,v),f=turn?grFrame(x,z,Q.rx*turn,Q.rz*turn):grFrame(x,z,Q.ox,Q.oz);return put(k,f,w,d,h,{b});};
    GR.chapel=c('mchap',0,-22,8.4,15,10,0);
    /* a row down each side of it, looking in */
    for(const t of[1,-1]){const[x,z]=Q.W(-t*20.2,-4.2),f=grFrame(x,z,Q.rx*t,Q.rz*t);row(f,3,6.4,{two:t>0?1:0});}
    take(Q,0,0,16,20);
    GR.lamps.push(...[[-12,-11],[12,-11],[-12,12],[12,12]].map(([u,v])=>{const[x,z]=Q.W(u,v);return{x,z,y:groundH(x,z),rot:Math.atan2(Q.x-x,Q.z-z)};}));}
  {const p=N4.pts[N4.n-1],nx=-p.tz,nz=p.tx,f=grFrame(p.x+nx*23-p.tx*5,p.z+nz*23-p.tz*5,-nx,-nz);GR.manor=put('mman',f,13,9,9,{});for(const s of[-1,1]){const[a,c]=f.W(s*7.6,9);addRect(a,c,.2,6.4,f.rot);}take(f,0,8,8.6,9);const[a,c]=f.W(-5.1,-.4);GR.smoke.push([a,GR.manor.y+.2+10.6,c]);}
  along(N4,-1,N4.len-392,N4.len-9,{set:4,gap:[2.2,5],n:[3,4,5,4,3],two:.30});
  along(N4,1,N4.len-392,N4.len-9,{set:4,gap:[2.2,5],n:[3,4,4,2],two:.30});
  along(N4,-1,N4.len-560,N4.len-396,{set:4.6,gap:[7,14],n:[2,3,1,2],two:.4,skip:.1});
  along(N4,1,N4.len-560,N4.len-396,{set:4.6,gap:[8,16],n:[1,2,3,2],two:.4,skip:.1});
  along(ST,-1,ST.len*.52,ST.len-6,{set:5.6,gap:[3,7],n:[3,4,5,2],two:.16,gar:2.4});
  along(ST,1,ST.len*.52,ST.len-6,{set:4.4,gap:[3,7],n:[3,4,3],two:.16});
  along(ST,-1,20,ST.len*.52,{set:6.2,gap:[10,22],n:[2,3,1,2],two:.4,gar:3,skip:.2});
  along(ST,1,20,ST.len*.52,{set:5.4,gap:[9,20],n:[2,3,2,1],two:.3,gar:2.2,skip:.18});
  /* two rows face to face on a lane of their own, behind the main street on the side away from the cottage */
  {const p=N4.pts[N4.n-34],nx=p.tz,nz=-p.tx,tx=p.tx,tz=p.tz;for(const[off,t]of[[44,-1],[63,1]])for(const k of[-2.1,-1.05,0,1.35]){const D=N4.half+off,x=p.x+nx*D+tx*k*30,z=p.z+nz*D+tz*k*30,f=grFrame(x,z,nx*-t,nz*-t);for(const n of[4,3])if(free(f,n*6.5,7.2,2.2,9)){row(f,n,6.5,{two:.12});GR.lane=GR.lane||[];if(t<0)GR.lane.push([p.x+nx*(D+9.5)+tx*k*30,p.z+nz*(D+9.5)+tz*k*30]);break;}}}
  /* ---- the mine's own buildings ---- */
  {const c=(k,u,v,w,d,h,turn,b)=>{const[x,z]=M.W(u,v),a=turn||0,f=grFrame(x,z,M.ox*Math.cos(a)+M.rx*Math.sin(a),M.oz*Math.cos(a)+M.rz*Math.sin(a));return put(k,f,w,d,h,{b});};
    GR.engine=c('meng',45,-9,8.6,12.5,11,-Math.PI/2);GR.lampr=c('mlamp',-15,17,8,5.4,4,Math.PI/2);
    {const[a,b]=M.W(50.4,-17.4);GR.stack=[a,b,groundH(a,b)];addCirc(a,b,1.6);GR.smoke.push([a,GR.stack[2]+18.4,b,2]);}}
  /* nothing planted on the two signs */
  plotTake(e.x+e.tx*9+e.tz*9.5,e.z+e.tz*9-e.tx*9.5,6);
  for(const l of[-20,0,20])for(const v of[-30,-10,10])plotTake(...M.W(l,v),11);plotTake(...M.W(43,-9),20);plotTake(...M.W(-38,-14),22);
}
/* how far the coarse ground tiles are held down under the mine's own finer ground (norvale.js): the cutting and the tunnel are too small for them */
const GRPATCH={u0:-42,u1:42,v0:-63,v1:21};
function grubSink(x,z){const M=GR.M;if(!M)return 0;const dx=x-M.x,dz=z-M.z;if(dx*dx+dz*dz>5800)return 0;const u=dx*M.rx+dz*M.rz,v=dx*M.ox+dz*M.oz,G=GRPATCH,q=Math.min(u-G.u0,G.u1-u,v-G.v0,G.v1-v);return q<13.5?0:Math.min(9,(q-13.5)*1.1);}      /* a tile's corners are 12.5 m apart, so it starts that far in */

/* ================= the buildings =================
   b.quad(...,fa,fb): fa is [across, up, kind of wall, seed] at each corner, for the shader in blocks.js: 12 is a small pane window (somebody's in,
   some nights), 13 is dark coursed rubble in whatever colour it's given, 8 is snow */
/* something stuck on a wall: its front, top and two ends (and underneath, if it's worth it). Never the back */
function grB(b,ax,p,s,u0,y0,d0,u1,y1,d1,c,un){const P=ax==='x'?(u,y,d)=>[u,y,p+s*d]:(u,y,d)=>[p+s*d,y,u],f=(ax==='x')===(s>0),Q=(a,e,g,h)=>f?b.quad(a,e,g,h,C):b.quad(e,a,h,g,C),C=c.isColor?c:_gc.set(c).clone();
  Q(P(u0,y0,d1),P(u1,y0,d1),P(u1,y1,d1),P(u0,y1,d1));Q(P(u1,y0,d1),P(u1,y0,d0),P(u1,y1,d0),P(u1,y1,d1));Q(P(u0,y0,d0),P(u0,y0,d1),P(u0,y1,d1),P(u0,y1,d0));if(un!==0)Q(P(u0,y1,d1),P(u1,y1,d1),P(u1,y1,d0),P(u0,y1,d0));if(un)Q(P(u0,y0,d0),P(u1,y0,d0),P(u1,y0,d1),P(u0,y0,d1));}
const grF=(b,ax,p,s,u0,y0,u1,y1,c)=>grW(b,ax,p,s,u0,u1,y0,y1,c);
const grW=(b,ax,p,s,u0,u1,y0,y1,c,fa,sd)=>{const w=u1-u0,h=y1-y0,q=ax==='x'?s>0?[[u0,y0,p],[u1,y0,p],[u1,y1,p],[u0,y1,p]]:[[u1,y0,p],[u0,y0,p],[u0,y1,p],[u1,y1,p]]:s>0?[[p,y0,u1],[p,y0,u0],[p,y1,u0],[p,y1,u1]]:[[p,y0,u0],[p,y0,u1],[p,y1,u1],[p,y1,u0]];
  b.quad(...q,c,fa&&[[0,0,fa,sd],[w,0,fa,sd],[w,h,fa,sd],[0,h,fa,sd]],[w,h]);};
/* a block of rubble */
const grS=(b,x0,z0,x1,z1,y0,h,c,sd)=>boxB(b,x0,z0,x1,z1,y0,h,c,13,13,13,sd===undefined?.4:sd);
/* a window in a stone wall on the plane p of axis ax, looking towards s: lintel, sill with snow on it, frame, and shutters if they've a colour */
function grWin(b,ax,p,s,u,y,w,h,c,sd,far,fr){grW(b,ax,p+s*.03,s,u-w/2,u+w/2,y,y+h,fr||0xb8b09c,12,sd);if(far)return;
  grB(b,ax,p,s,u-w/2-.14,y+h,0,u+w/2+.14,y+h+.2,.08,GRC.trim,1);grB(b,ax,p,s,u-w/2-.1,y-.13,0,u+w/2+.1,y,.16,GRC.trim,1);grB(b,ax,p,s,u-w/2-.08,y,.03,u+w/2+.08,y+.07,.15,GRC.snow);
  if(c!==null){const D=_gc.set(c).multiplyScalar(.7).clone();for(const k of[-1,1]){const a=u+k*(w/2+.05),e=a+k*w*.5,A=Math.min(a,e),E=Math.max(a,e);grB(b,ax,p,s,A,y-.02,0,E,y+h+.02,.06,c,0);for(const t of[.16,.76])grF(b,ax,p+s*.075,s,A,y+h*t,E,y+h*t+.07,D);}}}
/* a door the same way: boards, a stone lintel, a step */
function grDoor(b,ax,p,s,u,y,w,h,c,far){const D=new THREE.Color(c);if(far){grF(b,ax,p+s*.04,s,u-w/2,y,u+w/2,y+h,D);return;}
  grB(b,ax,p,s,u-w/2,y,0,u+w/2,y+h,.04,D,0);const K=D.clone().multiplyScalar(.5);for(let k=1;k<4;k++)grF(b,ax,p+s*.05,s,u-w/2+k*w/4-.012,y,u-w/2+k*w/4+.012,y+h,K);for(const t of[.16,.76])grF(b,ax,p+s*.06,s,u-w/2,y+h*t,u+w/2-.1,y+h*t+.07,GRC.iron);grB(b,ax,p,s,u+w/2-.16,y+h*.46,.04,u+w/2-.1,y+h*.52,.11,0xb08a4a);
  for(const k of[-1,1])grB(b,ax,p,s,u+k*(w/2+.08)-.08,y,0,u+k*(w/2+.08)+.08,y+h,.08,GRC.trim,0);grB(b,ax,p,s,u-w/2-.2,y+h,0,u+w/2+.2,y+h+.2,.1,GRC.trim,1);grB(b,ax,p,s,u-w/2-.14,y-.5,0,u+w/2+.14,y,.42,0x7a746a);}
/* low snowy roof, the ridge along x from x0 to x1 (or along z, ax 'z'), its middle at c. e0, e1: does that end overhang (a gable), or butt up to next door */
function grRoof(b,o){const{x0,x1,hw,H,rise}=o,c=o.c||0,ov=o.ov??.45,T=o.T??.34,z=o.ax==='z',A=x0-(o.e0?o.eo??.35:0),E=x1+(o.e1?o.eo??.35:0),X=hw+ov,yE=H-rise*ov/hw,yR=H+rise,sd=o.sd||.4,Mp=q=>z?[c+q[2],q[1],q[0]]:[q[0],q[1],c+q[2]],L=E-A,
    /* corners always given as if the ridge ran along x and you were looking at the +z side; turning it over puts them the other way about */
    Q=(f,q,col,fa)=>{if(z)f=!f;const p=q.map(Mp);b.quad(...(f?p:[p[1],p[0],p[3],p[2]]),col,fa&&(f?fa:[fa[1],fa[0],fa[3],fa[2]]),fa&&[99,99]);},sn=o.sn||GRC.snow,bm=0x3a2c22,sl=Math.hypot(X,rise+hw*.01);
  for(const s of[1,-1]){const f=s>0,F=[[0,0,8,sd],[L,0,8,sd],[L,sl,8,sd],[0,sl,8,sd]];
    if(o.far){Q(f,[[A,yE+T,s*X],[E,yE+T,s*X],[E,yR+T,0],[A,yR+T,0]],sn,F);Q(f,[[A,yE-.1,s*X],[E,yE-.1,s*X],[E,yE+T,s*X],[A,yE+T,s*X]],sn);continue;}
    /* boards underneath, the fascia, then a fat rounded edge of snow and the slope */
    Q(!f,[[A,yE-.12,s*X],[E,yE-.12,s*X],[E,yR-.12,0],[A,yR-.12,0]],bm);Q(f,[[A,yE-.12,s*X],[E,yE-.12,s*X],[E,yE+.05,s*X],[A,yE+.05,s*X]],bm);
    Q(f,[[A,yE+.03,s*(X+.03)],[E,yE+.03,s*(X+.03)],[E,yE+T*.75,s*(X-.03)],[A,yE+T*.75,s*(X-.03)]],sn);Q(f,[[A,yE+T*.75,s*(X-.03)],[E,yE+T*.75,s*(X-.03)],[E,yE+T+.34*rise/hw,s*(X-.34)],[A,yE+T+.34*rise/hw,s*(X-.34)]],sn);
    Q(f,[[A,yE+T+.34*rise/hw,s*(X-.34)],[E,yE+T+.34*rise/hw,s*(X-.34)],[E,yR+T,0],[A,yR+T,0]],sn,F);
    /* the ends: a board, and the thickness of the snow */
    for(const[q,k]of[[A,-1],[E,1]]){const g=(s*k>0)!==z,G=(p,col)=>{const P_=p.map(Mp);b.quad(...(g?P_:[P_[1],P_[0],P_[3],P_[2]]),col);};G([[q,yE-.12,s*X],[q,yR-.12,0],[q,yR+.05,0],[q,yE+.05,s*X]],(k<0?o.in0:o.in1)?sn:0x4a3828);G([[q,yE+.05,s*X],[q,yR+.05,0],[q,yR+T,0],[q,yE+T,s*(X-.18)]],sn);}
    /* icicles */
    if(!o.plain&&s>0){const r=mulberry(sd*9999|0);for(let u=A+.3;u<E-.2;u+=.4+r()*1.3){const h=.14+r()*.45,w=.04,t=[[u-w,yE-.02,X],[u,yE-.02-h,X],[u+w,yE-.02,X]].map(Mp);z?b.tri(t[2],t[1],t[0],0xb4cbdc):b.tri(t[0],t[1],t[2],0xb4cbdc);}}}}
/* the triangle of wall under it */
function grGable(b,x,s,hw,H,rise,col,sd,c,ax){c=c||0;const q=[[x,H,c+hw],[x,H,c-hw],[x,H+rise,c]],f=[[0,H,13,sd],[2*hw,H,13,sd],[hw,H+rise,13,sd]];if(ax==='z'){const p=[[c-hw,H,x],[c+hw,H,x],[c,H+rise,x]];s>0?b.tri(p[0],p[1],p[2],col,f,[99,99]):b.tri(p[1],p[0],p[2],col,f,[99,99]);return;}s>0?b.tri(q[0],q[1],q[2],col,f,[99,99]):b.tri(q[1],q[0],q[2],col,f,[99,99]);}
function grChim(b,x,z,y,h,w,d,col,sd,far){grS(b,x-w,z-d,x+w,z+d,y,h,col,sd);flatTop(b,x-w,z-d,x+w,z+d,y+h,0x3a3733);if(far)return;b.box(x-w-.07,y+h-.24,z-d-.07,x+w+.07,y+h-.08,z+d+.07,GRC.trim,true);for(const s of w>d?[-.45,.45]:[0]){b.box(x+s*w-.12,y+h,z-.12,x+s*w+.12,y+h+.34,z+.12,0x7a5140);}b.box(x-w-.05,y+h-.08,z-d-.05,x+w+.05,y+h+.03,z-d*.2,GRC.snow);}

/* a row of miners' cottages: walls a yard thick, one room and a loft, a porch, a big chimney between each two */
MAKE.mcot=function(b,B,r,far){const n=B.u.length,uw=B.w/n,d=B.d/2;
  /* miles off, a row that's more or less level is one long house */
  if(far&&B.u.every(q=>Math.abs(q.dy-B.u[0].dy)<.7&&q.two===B.u[0].two)){const q=B.u[0],H=(q.two?4.75:2.5)+q.dy,rise=q.two?1.9:2.05,st=new THREE.Color(q.st),w=B.w/2;grS(b,-w,-d,w,d,-1,H+1,st,q.sd);for(const s of[-1,1])grGable(b,s*w,s,d,H,rise,st,q.sd);grRoof(b,{x0:-w,x1:w,hw:d,H,rise,e0:1,e1:1,sd:q.sd,far:1});B.u.forEach((o,k)=>grW(b,'x',d+.04,1,-w+(k+.5)*uw-.5,-w+(k+.5)*uw+.5,q.dy+.9,q.dy+1.9,0xb8b09c,12,o.sd));return;}
  B.u.forEach((q,k)=>{const x0=-B.w/2+k*uw,x1=x0+uw,H=q.two?4.75:2.5,rise=q.two?1.9:2.05,Y=q.dy,st=new THREE.Color(q.st),xm=(x0+x1)/2,dx=xm+q.door*(uw/2-1.25),wx=xm-q.door*(uw/2-(uw>7?2.3:1.75)),prev=B.u[k-1],next=B.u[k+1],same=o=>o&&o.two===q.two&&Math.abs(o.dy-Y)<.01;
    const m=b.m,y0=m.y;m.y=y0+Y;
    if(!far){{const a=x0-(k?0:.09),e=x1+(k<n-1?0:.09),c=new THREE.Color(GRC.plinth);m.y-=6;boxB(b,a,-d-.09,e,d+.09,6-(B.fd+Y),B.fd+Y+.14,c,13,13,13,q.sd);m.y+=6;flatTop(b,a,-d-.09,e,d+.09,.14,c);}}grS(b,x0,-d,x1,d,far?-1:0,far?H+1:H,st,q.sd);grGable(b,x0,-1,d,H,rise,st,q.sd);grGable(b,x1,1,d,H,rise,st,q.sd);
    grRoof(b,{x0,x1,hw:d,H,rise,e0:!prev||!same(prev)&&(prev.dy+(prev.two?2.2:0)<Y+(q.two?2.2:0)),e1:!next||!same(next)&&(next.dy+(next.two?2.2:0)<Y+(q.two?2.2:0)),eo:prev&&next?.12:.32,in0:!!prev,in1:!!next,sd:q.sd,far});
    if(q.ch){const s=k===n-1?1:-1;grChim(b,xm+s*(uw/2-.55),0,H+rise*.72,rise*.28+1.45,.46,.36,st,q.sd,far);}
    grWin(b,'x',d,1,wx,.92,.95,.98,q.c,q.sd,far);if(q.two){grWin(b,'x',d,1,wx,3.1,.85,.9,q.c,q.sd*.7,far);grWin(b,'x',d,1,dx,3.1,.75,.9,q.c,q.sd*.45,far);}
    grWin(b,'x',-d,-1,xm+q.door*.6,1.05,.8,.85,null,q.sd*.83,far);if(q.two)grWin(b,'x',-d,-1,xm-q.door*1.1,3.1,.8,.85,null,q.sd*.33,far);
    for(const[o,x,s]of[[prev,x0,-1],[next,x1,1]])if(!o&&!far)grWin(b,'z',x,s,q.door*.7,q.two?3.2:2.62,.55,.72,null,q.sd*.59,far);
    if(!q.two&&q.dorm){const X=xm-q.door*.3,z1=d-.35,w=.72,yb=H+rise*.12,yt=yb+1.05;grS(b,X-w,z1-1.7,X+w,z1,yb-.35,yt-yb+.35,st,q.sd);grGable(b,z1,1,w,yt,.42,st,q.sd,X,'z');grRoof(b,{ax:'z',x0:z1-2.1,x1:z1,c:X,hw:w,H:yt,rise:.42,ov:.2,T:.22,e1:1,eo:.22,sd:q.sd,far,plain:1});grWin(b,'x',z1,1,X,yb+.12,.74,.76,far?null:null,q.sd*.21,far,_gc.set(q.c).multiplyScalar(.9).clone());}
    if(far){m.y=y0;return;}
    /* the door, and the porch most of them have: two thick stone cheeks and a lump of snow on a slab */
    grDoor(b,'x',d,1,dx,.04,.92,1.96,q.d);
    if(q.por){for(const s of[-1,1])grS(b,dx+s*.72-.13,d,dx+s*.72+.13,d+.88,-.9,3.08,st,q.sd);b.box(dx-.95,2.18,d,dx+.95,2.3,d+1.02,GRC.trim,true);b.box(dx-.95,2.3,d,dx+.95,2.5,d+1.05,GRC.snow);b.box(dx-.72,2.5,d,dx+.72,2.62,d+.85,GRC.snow);b.box(dx-.6,-.9,d,dx+.6,.03,d+.95,0x7a746a);}
    else{b.box(dx-.62,2.24,d,dx+.62,2.33,d+.42,GRC.trim,true);b.box(dx-.62,2.33,d,dx+.62,2.47,d+.44,GRC.snow);}
    /* a lantern, a bench, a scuttle, logs under the window */
    if(q.lamp){const X=dx-q.door*1.05;b.box(X-.02,2.0,d,X+.02,2.04,d+.24,GRC.iron,true);b.box(X-.08,1.7,d+.12,X+.08,2.0,d+.28,GRC.iron,true);grW(b,'x',d+.285,1,X-.055,X+.055,1.74,1.94,0xffd9a0,12,.999);}
    if(q.log){boxB(b,wx-.95,d+.02,wx+.95,d+.40,-.3,.88,_gc.set(0x8a6a4a).clone(),11.7,11.7,11.7,q.sd);b.box(wx-1,.58,d,wx+1,.68,d+.44,GRC.snow);}
    else if(q.bench){b.box(wx-.8,.42,d+.12,wx+.8,.48,d+.5,0x6a5038,true);for(const s of[-.6,.6])b.box(wx+s-.09,-.4,d+.14,wx+s+.09,.42,d+.48,GRC.trim);b.box(wx-.8,.48,d+.12,wx+.1,.55,d+.5,GRC.snow);}
    {const X=dx+q.door*1.0;if(Math.abs(X-xm)<uw/2-.2){b.tube([X,-.02,d+.42],[X,.34,d+.42],.12,.17,6,GRC.iron);b.tube([X,.30,d+.42],[X,.38,d+.42],.15,.05,5,0x17171a);}}
    /* the coal shed on the back, with its hatch */
    if(q.shed){const X=xm-q.door*(uw/2-1.5),z0=-d-1.5;grS(b,X-1.15,z0,X+1.15,-d,-1.2,2.5,st,q.sd*.9);const h0=1.3,h1=1.95,sn=GRC.snow;b.quad([X+1.3,h0,z0-.15],[X-1.3,h0,z0-.15],[X-1.3,h1,-d],[X+1.3,h1,-d],sn,[[0,0,8,0],[3,0,8,0],[3,2,8,0],[0,2,8,0]],[9,9]);b.quad([X+1.3,h0-.22,z0-.15],[X-1.3,h0-.22,z0-.15],[X-1.3,h0,z0-.15],[X+1.3,h0,z0-.15],sn);
      for(const s of[-1,1]){const a=[X+s*1.3,h0-.22,z0-.15],c=[X+s*1.3,h1-.22,-d],e=[X+s*1.3,h1,-d],f=[X+s*1.3,h0,z0-.15];s>0?b.quad(c,a,f,e,sn):b.quad(a,c,e,f,sn);}b.box(X-.4,.1,z0-.05,X+.4,.95,z0+.01,GRC.wood,true);for(let i=0;i<2;i++)b.box(X-.5+i*.45,-.3,z0-.34-i*.1,X-.02+i*.45,.10+i*.06,z0-.05,0x1b1b1f);}
    m.y=y0;});
  /* a low wall round the front, where there's room for one */
  if(B.gar&&!far){const g=B.gar,st=new THREE.Color(B.u[0].st),hw=B.w/2;for(const s of[-1,1])grS(b,s*hw-.16-(s>0?.1:-.1)*0,d,s*hw+.16,d+g,-1.2,1.95,st,.3);
    B.u.forEach((q,k)=>{const x0=-hw+k*uw,x1=x0+uw,dx=(x0+x1)/2+q.door*(uw/2-1.25),m=b.m,y0=m.y;m.y+=q.dy;for(const[a,c]of[[x0,dx-.6],[dx+.6,x1]])if(c-a>.3){grS(b,a,d+g-.16,c,d+g+.16,-1.2,1.9,st,.3);b.box(a-.03,.7,d+g-.2,c+.03,.84,d+g+.2,GRC.snow);}for(const s of[-1,1])b.box(dx+s*.68-.14,-1,d+g-.2,dx+s*.68+.14,.98,d+g+.2,GRC.trim);m.y=y0;});for(const s of[-1,1])b.box(s*hw-.2,.75,d,s*hw+.2,.86,d+g,GRC.snow);}
};
/* the manager's house: two tall storeys, a porch on pillars, more chimneys than he had friends */
MAKE.mman=function(b,B,r,far){const w=B.w/2,d=B.d/2,H=6.1,rise=2.5,st=new THREE.Color(0x746e63),c=0x3f5f7a;b.box(-w-.1,-B.fd,-d-.1,w+.1,.3,d+.1,GRC.plinth);grS(b,-w,-d,w,d,0,H,st,.36);for(const s of[-1,1])grGable(b,s*w,s,d,H,rise,st,.36);
  grRoof(b,{x0:-w,x1:w,hw:d,H,rise,e0:1,e1:1,eo:.45,ov:.6,T:.42,sd:.36,far});for(const s of[-1,1])grChim(b,s*(w-1.4),-.4,H+rise*.6,rise*.4+1.9,.75,.42,st,.36,far);
  for(const x of[-4.9,-2.5,2.5,4.9])for(const[y,h]of[[1.0,1.5],[3.85,1.35]]){grWin(b,'x',d,1,x,y,1.05,h,c,Math.abs(x*.031+y*.07)%1,far,0xe2dcc8);grWin(b,'x',-d,-1,x,y,1.0,h,null,Math.abs(x*.043+y*.11)%1,far,0xe2dcc8);}grWin(b,'x',d,1,0,3.85,1.05,1.35,c,.27,far,0xe2dcc8);
  for(const s of[-1,1])for(const z of[-2,1.6])grWin(b,'z',s*w,s,z,z>0?3.85:1.0,1.0,1.35,null,.5+z*.07*s,far,0xe2dcc8);if(far)return;
  if(!far)for(const s of[-1,1])for(const y of[0,2.9])for(let k=0;k<1;k++)b.box(s*w-.35,y+.3,d-.02,s*w+.35,y+2.6,d+.05,GRC.trim);
  b.box(-w-.04,3.0,-d-.04,w+.04,3.2,d+.06,GRC.trim,true);grDoor(b,'x',d,1,0,.32,1.15,2.2,0x2c4a3a);b.box(-1.5,-B.fd,d,1.5,.30,d+1.7,0x7a746a);b.box(-1.2,-B.fd,d+1.7,1.2,.12,d+2.1,0x7a746a);
  for(const s of[-1,1]){b.tube([s*1.25,.3,d+1.4],[s*1.25,2.75,d+1.4],.14,.12,9,GRC.trim);b.box(s*1.25-.2,.3,d+1.2,s*1.25+.2,.45,d+1.6,GRC.trim);}b.box(-1.6,2.75,d,1.6,2.98,d+1.7,GRC.trim,true);b.box(-1.65,2.98,d,1.65,3.24,d+1.76,GRC.snow);b.box(-.08,2.3,d+.6,.08,2.62,d+.76,GRC.iron,true);grW(b,'x',d+.77,1,-.06,.06,2.34,2.58,0xffd9a0,12,.999);
  /* his wall, his gate, and two balls of stone on the gateposts */
  const st2=new THREE.Color(0x6a655c),z=d+6.2;for(const s of[-1,1]){grS(b,s*7.6-.18,d-1.5,s*7.6+.18,z,-1.4,2.5,st2,.3);b.box(s*7.6-.23,1.1,d-1.5,s*7.6+.23,1.24,z,GRC.snow);const a=s>0?1.3:-7.6,e=s>0?7.6:-1.3;grS(b,a,z-.18,e,z+.18,-1.4,2.5,st2,.3);b.box(a,1.1,z-.23,e,1.24,z+.23,GRC.snow);b.box(s*1.3-.28,-1.4,z-.3,s*1.3+.28,1.75,z+.3,GRC.trim);b.geo(new THREE.SphereGeometry(.26,10,8),C=>C.set(GRC.trim),new THREE.Matrix4().setPosition(s*1.3,2.0,z));}
};
/* the miners' chapel: plain, narrow, and a bell under a little roof on the gable */
MAKE.mchap=function(b,B,r,far){const w=B.w/2,d=B.d/2,H=4.6,rise=3.6,st=new THREE.Color(0x6a655c);b.box(-w-.1,-B.fd,-d-.1,w+.1,.25,d+.1,GRC.plinth);grS(b,-w,-d,w,d,0,H,st,.36);grGable(b,d,1,w,H,rise,st,.36,0,'z');grGable(b,-d,-1,w,H,rise,st,.36,0,'z');
  grRoof(b,{ax:'z',x0:-d,x1:d-.3,hw:w,H,rise,e0:1,ov:.5,T:.4,sd:.36,far});
  /* the front gable stands up above the roof, with an open arch in it for the bell */
  for(const s of[-1,1]){grS(b,s*.95-.32,d-.62,s*.95+.32,d+.06,H+rise-1.9,4.0,st,.36);}b.box(-1.35,H+rise+2.1,d-.7,1.35,H+rise+2.35,d+.14,GRC.trim,true);b.box(-1.3,H+rise-.6,d-.66,1.3,H+rise-.05,d+.1,GRC.trim,true);
  grRoof(b,{ax:'z',x0:d-.75,x1:d+.2,hw:1.2,H:H+rise+2.35,rise:.75,ov:.22,e0:1,e1:1,eo:.1,T:.24,sd:.36,far,plain:1});
  for(const s of[-1,1])for(const z of[-5,-1.6,1.8,5]){grWin(b,'z',s*w,s,z,1.5,.85,2.1,null,.985,far,0x9a9284);if(!far)grS(b,s>0?w:-w-.55,z+1.35,s>0?w+.55:-w,z+1.95,-1.2,4.3,st,.36);}
  if(far)return;b.tube([0,H+rise+.5,d-.3],[0,H+rise+1.35,d-.3],.42,.16,12,0xa8843c);b.tube([0,H+rise+.44,d-.3],[0,H+rise+.52,d-.3],.46,.43,12,0x8a6a2c);b.tube([0,H+rise+.28,d-.3],[0,H+rise+.6,d-.3],.07,.05,6,0x3a3430);b.tube([-.65,H+rise+1.45,d-.3],[.65,H+rise+1.45,d-.3],.05,.05,6,0x4a3626);
  grDoor(b,'x',d,1,0,.27,1.5,2.4,0x7a2c2a);for(const s of[-1,1])grS(b,s*1.15-.16,d,s*1.15+.16,d+1.2,-1,3.7,st,.36);for(const s of[-1,1])b.quad(...(s>0?[[1.55,2.65,d+1.4],[1.55,2.65,d],[0,3.75,d],[0,3.75,d+1.4]]:[[-1.55,2.65,d],[-1.55,2.65,d+1.4],[0,3.75,d+1.4],[0,3.75,d]]),GRC.snow);b.tri([-1.5,2.62,d+1.36],[1.5,2.62,d+1.36],[0,3.72,d+1.36],GRC.trim);b.box(-1.5,2.45,d,1.5,2.66,d+1.36,GRC.trim,true);b.box(-1.3,-B.fd,d,1.3,.25,d+1.5,0x7a746a);b.box(-1.0,-B.fd,d+1.5,1.0,.08,d+1.9,0x7a746a);
  /* a round window over the door: a pick and a hammer, crossed, in the leading */
  const Y=5.55;b.tube([0,Y,d],[0,Y,d+.06],.98,.98,20,GRC.trim,true);grW(b,'x',d+.075,1,-.62,.62,Y-.62,Y+.62,0x3a3f48,12,.985);for(const s of[-1,1]){b.tube([-.5*s,Y-.5,d+.1],[.42*s,Y+.42,d+.1],.035,.035,5,0x2a2c30);b.box(s*.42-.2,Y+.34,d+.08,s*.42+.2,Y+.46,d+.13,0x2a2c30,true);}
};
/* the engine house: tall and narrow, arched windows, and a hole in the wall where the rope comes out. The front (+z) looks at the winding tower */
MAKE.meng=function(b,B,r,far){const w=B.w/2,d=B.d/2,H=7.6,rise=2.7,st=new THREE.Color(0x6a655c),br=new THREE.Color(0x7a4a3a);b.box(-w-.12,-B.fd,-d-.12,w+.12,.4,d+.12,GRC.plinth);grS(b,-w,-d,w,d,0,H,st,.36);grGable(b,d,1,w,H,rise,st,.36,0,'z');grGable(b,-d,-1,w,H,rise,st,.36,0,'z');grRoof(b,{ax:'z',x0:-d,x1:d,hw:w,H,rise,e0:1,e1:1,ov:.55,T:.4,sd:.36,far});
  for(const s of[-1,1])for(const z of[-3.9,0,3.9]){grWin(b,'z',s*w,s,z,1.3,1.35,3.6,null,.985,far,0x3a4a44);if(far)continue;const X=s*(w+.05);b.box(X-.05,4.9,z-.95,X+.05,5.25,z+.95,br,true);for(const k of[-1,1])b.box(X-.05,1.2,z+k*.82-.12,X+.05,4.9,z+k*.82+.12,br);}
  grWin(b,'x',-d,-1,0,1.3,1.6,3.6,null,.985,far,0x3a4a44);if(far)return;
  grDoor(b,'x',-d,-1,-2.7,.42,1.1,2.1,0x3f5f7a);for(const s of[-1,1])for(const k of[-1,1])b.box(s*w-.28,.4,k*d-.28,s*w+.28,H-.1,k*d+.28,br);b.box(-w-.06,5.7,-d-.06,w+.06,5.95,d+.06,br,true);
  b.box(-1.1,5.98,d-.02,1.1,7.4,d+.05,0x17150f,true);b.box(-1.3,7.4,d-.02,1.3,7.65,d+.12,GRC.trim,true);grDoor(b,'x',d,1,0,.42,2.2,2.8,0x3f5f7a);
  {const g=st;grS(b,-w-2.6,-d+1,-w,d-4,-1.4,4.6,g,.5);b.quad([-w-2.8,3.1,d-3.8],[-w,4.3,d-3.8],[-w,4.3,-d+.8],[-w-2.8,3.1,-d+.8],GRC.snow,[[0,0,8,0],[3,0,8,0],[3,8,8,0],[0,8,8,0]],[9,9]);b.quad([-w-2.8,2.85,-d+.8],[-w-2.8,2.85,d-3.8],[-w-2.8,3.1,d-3.8],[-w-2.8,3.1,-d+.8],GRC.snow);for(const z of[-d+1,d-4]){const a=[-w-2.6,3.1,z],c=[-w,3.1,z],e=[-w,4.25,z];z>-d+2?b.tri(a,c,e,st):b.tri(c,a,e,st);}}
};
/* the lamp room: where you hand in a token and are given a light */
MAKE.mlamp=function(b,B,r,far){const w=B.w/2,d=B.d/2,H=2.7,rise=1.6,st=new THREE.Color(0x67635b);b.box(-w-.08,-B.fd,-d-.08,w+.08,.14,d+.08,GRC.plinth);grS(b,-w,-d,w,d,0,H,st,.36);for(const s of[-1,1])grGable(b,s*w,s,d,H,rise,st,.36);grRoof(b,{x0:-w,x1:w,hw:d,H,rise,e0:1,e1:1,sd:.36,far});grChim(b,w-.7,-.4,H+rise*.5,rise*.5+1.4,.4,.36,st,.36,far);
  grWin(b,'x',d,1,1.35,.95,2.6,1.15,0xd8a23a,.985,far);grWin(b,'x',-d,-1,1,.95,.9,.95,null,.985,far);if(far)return;grDoor(b,'x',d,1,-2.3,.06,.95,2.0,0xd8a23a);
  /* the shelf under the window, and lamps on it that wanted cleaning */
  b.box(.0,.62,d,2.7,.70,d+.34,0x6a5038,true);for(let k=0;k<6;k++){const x=.25+k*.44;b.box(x-.06,.70,d+.1,x+.06,.74,d+.22,0xb08a4a);b.box(x-.045,.74,d+.115,x+.045,.88,d+.205,k%3?0xffcf7a:0x5a5a58);b.box(x-.06,.88,d+.1,x+.06,.93,d+.22,0xb08a4a);}};

/* A whole town of these is too much to build in one frame when its tile streams in. So the tiles leave them out (BUILDING_HOOK gets nothing
   from these), and js/grubmine.js puts them up once, a few at a time, in handfuls that can be culled. Far off they're in the skyline like the rest */
for(const k of['mcot','mman','mchap','meng','mlamp']){const f=MAKE[k];MAKE[k]=(b,B,r,far)=>{if(far||b.gr)f(b,B,r,far);};}
