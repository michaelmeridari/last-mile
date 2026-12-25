/* ---------- the ferry ----------
   Two double-ended boats shuttle between Kestrel Bay and Selkie Isle. Where they are depends only on the
   game's clock, so riders sharing a clock always see the same boat in the same place.
   Everything on deck rides along: each frame the boat's movement is added to whoever is aboard. */
const FERRY_T={dock:34,cross:126,cycle:320};
const BOAT={L:32,W:9.6,ramp:6,arm:4.6};      /* half length, half width, gap bridged by the ramp, half width of the way on */
const boatHW=z=>{const a=Math.abs(z);return a<20?BOAT.W:lerp(BOAT.W,6.6,Math.pow((a-20)/12,1.6));};
const BOATS=[];
{const f=MAPDATA.ferries[0],[A,B]=['a','b'].map(k=>QUAYS.find(q=>q.ferry===f&&q.side===k));
 for(const k of[0,1])BOATS.push({k,A,B,name:['MV SELKIE','MV KESTREL'][k],x:A.x,z:0,y:0,dx:0,dz:0,v:0,open:null,left:0,to:B,g:new THREE.Group(),ramps:[]});}
function boatAt(b,hour){
  const T=((hour/.025+b.k*160)%FERRY_T.cycle+FERRY_T.cycle)%FERRY_T.cycle,D=FERRY_T.dock,C=FERRY_T.cross,za=b.A.z1+b.A.dir*(BOAT.L+BOAT.ramp),zb=b.B.z1+b.B.dir*(BOAT.L+BOAT.ramp);
  if(T<D)return{x:b.A.x,z:za,open:b.A,left:D-T,to:b.B};
  if(T>=D+C&&T<2*D+C)return{x:b.A.x,z:zb,open:b.B,left:2*D+C-T,to:b.A};
  const out=T<D+C,t=(out?T-D:T-2*D-C)/C,a=.2,s=t<a?t*t/(2*a*(1-a)):t>1-a?1-(1-t)*(1-t)/(2*a*(1-a)):(t-a/2)/(1-a);
  /* each keeps to its own side in mid-channel, so they pass */
  return{x:b.A.x+(out?1:-1)*20*Math.sin(Math.PI*s)**2,z:out?lerp(za,zb,s):lerp(zb,za,s),open:null,left:(1-t)*C,to:out?b.B:b.A,t};}
/* seconds until a boat is letting people on at this quay (0: now) */
const nextBoat=q=>Math.min(...BOATS.map(b=>{const s=boatAt(b,W.hour);return s.open===q?(s.left>3?0:FERRY_T.cycle/2-FERRY_T.dock):s.to===q&&!s.open?s.left:1e9;}));
const mmss=s=>Math.floor(Math.max(0,s)/60)+':'+String(Math.floor(Math.max(0,s)%60)).padStart(2,'0');

/* ---- ground under you ---- */
/* Three levels to walk: the car deck, the saloon deck above it, the sun deck on top, and stairs between (local metres).
   A stair climbs from (z0,y0) to (z1,y1) between x0 and x1. */
const D1=7.65,D2=10.4;
const STAIRS=[{x0:7.15,x1:8.75,z0:-19.8,y0:QUAY_H,z1:-12,y1:D1},{x0:-8.75,x1:-7.15,z0:19.8,y0:QUAY_H,z1:12,y1:D1},{x0:2.2,x1:3.8,z0:10.5,y0:D1,z1:8,y1:D2}];
const STAIR_BITS=STAIRS.slice(0,2).map(s=>({x:(s.x0+s.x1)/2,z:(s.z0+s.z1)/2,w:(s.x1-s.x0)/2,d:Math.abs(s.z1-s.z0)/2}));
const inStair=(s,lx,lz,m)=>lx>s.x0-m&&lx<s.x1+m&&(lz-s.z0)*(lz-s.z1)<=0;
const stairH=(s,lz)=>lerp(s.y0,s.y1,clamp((lz-s.z0)/(s.z1-s.z0),0,1));
const lvlOf=y=>y>D2-.7?2:y>D1-1.2?1:0;
function floorAt(lx,lz,y){
  for(const s of STAIRS)if(inStair(s,lx,lz,.05)){const h=stairH(s,lz);if(Math.abs(h-y)<1.1)return h;}
  if(y>D2-.7&&Math.abs(lx)<=8.4&&Math.abs(lz)<=8)return D2;if(y>D1-.7&&Math.abs(lx)<=9.7&&Math.abs(lz)<=12)return D1;return QUAY_H;}
deckAt=(x,z,y)=>{for(const b of BOATS){const lx=x-b.x,lz=z-b.z;if(Math.abs(lx)>BOAT.W+.2)continue;
    if(Math.abs(lz)<=BOAT.L)return Math.abs(lx)<=Math.max(boatHW(lz),y>6?9.7:0)?(P.foot&&y!==undefined?floorAt(lx,lz,y):QUAY_H)+b.y:null;
    if(b.open&&Math.abs(lx)<BOAT.arm+.4&&(z-b.open.z1)*b.open.dir>=0&&(z-b.z)*b.open.dir<0)return QUAY_H;}
  return null;};
/* signs about the ship, all on one sheet: SHIP_SIGNS.at(row, x,y,z, width, facing) */
const SHIP_SIGNS={rows:['Crew only','Engine room','The Galley','The Bridge','Up to the sun deck','Down to the car deck','Life jackets','Stores'],p:[],u:[],i:[],
  at(k,x,y,z,w,ry){const h=w/8,c=Math.cos(ry)*w/2,q=-Math.sin(ry)*w/2,n=this.p.length/3;this.p.push(x-c,y-h/2,z-q,x+c,y-h/2,z+q,x+c,y+h/2,z+q,x-c,y+h/2,z-q);this.u.push(0,1-(k+1)/8,1,1-(k+1)/8,1,1-k/8,0,1-k/8);this.i.push(n,n+1,n+2,n,n+2,n+3);},
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setIndex(this.i);return g;}};
/* deck lamps and the light they throw: {x,y,z,w,d}, all in one mesh */
const BOAT_POOLS=[],BOAT_LAMPS=[];
/* walls, seats and so on upstairs, by level: {x,z,w,d} half sizes */
const UP=[null,[],[]];
/* a walker aboard: stairs are entered from their ends only, upper decks have rails and walls */
function walkDeck(b,lx,lz,R){
  const y=(FT.y||QUAY_H)-b.y,px=FT.lx??lx,pz=FT.lz??lz;let st=FT.stair;
  if(st&&!inStair(st,lx,lz,.4)){if((lz-st.z0)*(lz-st.z1)<=0)lx=clamp(lx,st.x0,st.x1);else st=null;}
  if(!st)for(const s of STAIRS)if(inStair(s,lx,lz,R*.6)){
    const at0=(pz-s.z0)*(s.z1-s.z0)<=0&&Math.abs(y-s.y0)<.8,at1=(pz-s.z1)*(s.z0-s.z1)<=0&&Math.abs(y-s.y1)<.8;
    if(at0||at1)st=s;else if(y<s.y1-.8&&y>s.y0-.8){/* bump into its side */lx=px;if(inStair(s,lx,lz,R*.6))lz=pz;}break;}
  FT.stair=st;
  if(st)lx=clamp(lx,st.x0+R*.7,st.x1-R*.7);
  else{const l=lvlOf(y);
    if(l>0){const W=l===1?9.55:8.3,Z=l===1?11.9:7.9;
      const gap=STAIRS.find(s=>Math.abs((l===1?s.y1:s.y1)-(l===1?D1:D2))<.1&&lx>s.x0+R*.4&&lx<s.x1-R*.4&&Math.sign(s.z0)===Math.sign(lz));
      lx=clamp(lx,-W+R,W-R);if(!(gap&&Math.abs(lz)>Z-R))lz=clamp(lz,-Z+R,Z-R);
      for(const c of UP[l]){const qx=c.w+R-Math.abs(lx-c.x),qz=c.d+R-Math.abs(lz-c.z);if(qx>0&&qz>0){if(qx<qz)lx+=qx*(lx<c.x?-1:1);else lz+=qz*(lz<c.z?-1:1);}}}}
  FT.lx=lx;FT.lz=lz;return[lx,lz,!st&&lvlOf(y)===0];}
/* carry, then hold: keeps a rider or walker inside the rails, and only lets them cross when a boat's ramp is down */
const AB={bike:-1,foot:-1};
const DECK_BITS=[];   /* solid things on deck, both boats alike: {x,z,w,d} half sizes */
function holdOnFerry(who,x,z,R){
  let i=AB[who],b=i>=0?BOATS[i]:null;const x0=x,z0=z;
  if(b&&(Math.abs(x-b.x)>16||Math.abs(z-b.z)>BOAT.L+16)){b=null;i=-1;}
  if(!b){const q=onQuay(x,z)||QUAYS.find(q=>Math.abs(x-q.x)<QUAY_HW&&(z-q.z1)*q.dir>0&&(z-q.z1)*q.dir<9);
    if(q){x=clamp(x,q.x-QUAY_HW+1+R,q.x+QUAY_HW-1-R);
      if((z-q.z1)*q.dir>-R){i=BOATS.findIndex(o=>o.open===q);if(i>=0&&BOATS[i].left>2.5&&Math.abs(x-q.x)<BOAT.arm-R*.4)b=BOATS[i];else{i=-1;z=q.z1-q.dir*R;}}}
    else{i=BOATS.findIndex(o=>Math.abs(x-o.x)<boatHW(z-o.z)&&Math.abs(z-o.z)<BOAT.L);b=i>=0?BOATS[i]:null;}}
  if(b&&who==='foot'){const[lx,lz,car]=walkDeck(b,x-b.x,z-b.z,R);x=b.x+lx;z=b.z+lz;if(!car){AB.foot=i;return{x,z,hit:true};}}else if(who==='foot')FT.stair=FT.lx=FT.lz=undefined;
  if(b){let lx=x-b.x,lz=z-b.z;const out=b.open?-b.open.dir:0,opened=b.open&&b.left>2.5,e=Math.sign(lz);
    if(out&&(z-b.open.z1)*b.open.dir<-R)i=-1;                              /* back on the quay */
    else if(Math.abs(lz)>BOAT.L-1-R){if(opened&&e===out)lx=clamp(lx,-BOAT.arm+R*.4,BOAT.arm-R*.4);else lz=e*(BOAT.L-1-R);}
    if(i>=0){const hw=boatHW(lz)-.7-R;lx=clamp(lx,-hw,hw);
      for(const c of who==='bike'?DECK_BITS.concat(STAIR_BITS):DECK_BITS){const qx=c.w+R-Math.abs(lx-c.x),qz=c.d+R-Math.abs(lz-c.z);if(qx>0&&qz>0){if(qx<qz)lx+=qx*(lx<c.x?-1:1);else lz+=qz*(lz<c.z?-1:1);}}
      x=b.x+lx;z=b.z+lz;if(who==='foot'){FT.lx=lx;FT.lz=lz;}}}
  AB[who]=i;return{x,z,hit:Math.hypot(x-x0,z-z0)>.002};}
const aboard=()=>P.foot?AB.foot:AB.bike;

/* ---- building the boats ---- */
const ORG_=0xe8812a,furnDark=new THREE.MeshLambertMaterial({color:0x24282d});
const boatGlass=new THREE.MeshPhongMaterial({color:0x5a7a8c,specular:0x88aabb,shininess:80,emissive:0xffc878,emissiveIntensity:0,transparent:true,opacity:.26,depthWrite:false}),boatLamp=new THREE.MeshBasicMaterial({color:0xfff0d0,vertexColors:true});
const boatPaint=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x222222,shininess:30}),{key:'boat',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.88,.66)*uNight*.38*step(2.5,vWP.y)*smoothstep(8.2,6.,vWP.y)+diffuseColor.rgb*vec3(1.,.86,.64)*uNight*.17*smoothstep(7.5,7.8,vWP.y)*smoothstep(16.,11.,vWP.y);'});
const boatG=(()=>{
  const p=new GB(),NAVY=0x213f5e,RED=0x7c2f2a,CREAM=0xefe8d6,ORG=0xe8812a,DECK=0x4d5a55,GREY=0x8b9196,DARK=0x24282d;
  /* hull: station by station, waterline tucked in, a cream line along the top */
  const Z=[];for(let z=-BOAT.L;z<=BOAT.L;z+=2)Z.push(z);
  for(let i=1;i<Z.length;i++){const a=Z[i-1],b=Z[i],wa=boatHW(a),wb=boatHW(b),la=wa*(1-.16*Math.pow(Math.abs(a)/32,4)),lb=wb*(1-.16*Math.pow(Math.abs(b)/32,4));
    for(const s of[-1,1]){const q=(xa,ya,xb,yb,col)=>{const A=[s*xa[0],ya,a],B=[s*xb[0],ya,b],C=[s*xb[1],yb,b],D=[s*xa[1],yb,a];s>0?p.quad(B,A,D,C,col):p.quad(A,B,C,D,col);};
      q([la*.93,la],-2.4,[lb*.93,lb],.5,RED);q([la,wa],.5,[lb,wb],3.0,NAVY);q([wa,wa],3.0,[wb,wb],3.3,ORG);q([wa,wa],3.3,[wb,wb],3.95,CREAM);
      const I=(ya,yb,col)=>{const A=[s*(wa-.3),ya,a],B=[s*(wb-.3),ya,b],C=[s*(wb-.3),yb,b],D=[s*(wa-.3),yb,a];s>0?p.quad(A,B,C,D,col):p.quad(B,A,D,C,col);};I(QUAY_H,3.95,CREAM);
      p.quad(...(s>0?[[wa-.3,3.95,a],[wb-.3,3.95,b],[wb,3.95,b],[wa,3.95,a]]:[[-wa,3.95,a],[-wb,3.95,b],[-wb+.3,3.95,b],[-wa+.3,3.95,a]]),0x9a6a40);}
    p.quad([-wa,QUAY_H,a],[-wb,QUAY_H,b],[wb,QUAY_H,b],[wa,QUAY_H,a],DECK);}
  for(const e of[-1,1]){const z=e*BOAT.L,w=boatHW(z),f=(x0,x1,y0,y1,c)=>e>0?p.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],c):p.quad([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z],c);
    f(-w*.93,w*.93,-2.4,.5,RED);f(-w,w,.5,QUAY_H,NAVY);for(const s of[-1,1])p.box(Math.min(s*5,s*w),QUAY_H,z-(e>0?.3:0),Math.max(s*5,s*w),4.0,z+(e>0?0:.3),CREAM);
    for(const s of[-1,1]){p.box(s*5.2-.3,QUAY_H,z-e*.7-.3,s*5.2+.3,6.4,z-e*.7+.3,ORG);p.cbox(s*5.2,6.5,z-e*.7,.8,.2,.8,DARK);}}
  /* lanes painted on deck */
  for(const x of[-3.55,3.55])for(let z=-29;z<29;z+=4)p.cbox(x,QUAY_H+.012,z+1.2,.12,.02,2.4,0xe6e2d2);
  /* side houses, the bridge deck across them, saloon, wheelhouse */
  for(const s of[-1,1]){p.box(s>0?7.1:-9.35,QUAY_H,-11,s>0?9.35:-7.1,7.3,11,CREAM);p.box(s>0?7.2:-9.4,QUAY_H,-11.05,s>0?9.4:-7.2,QUAY_H+.7,11.05,NAVY);for(const[a,b]of[[-11.05,-5.62],[-4.38,3.38],[4.62,11.05]])p.box(s>0?7.05:-7.2,QUAY_H,a,s>0?7.2:-7.05,QUAY_H+.7,b,NAVY);DECK_BITS.push({x:s*8.2,z:0,w:1.15,d:11});
    /* doors: a frame standing out from the wall, the leaf inside it, a window, a handle and a sill; the blue band stops either side */
    for(const z of[-5,4]){const B=(o0,o1,y0,y1,a,b,c)=>p.box(s>0?7.1-o1:-7.1+o0,QUAY_H+y0,z+a,s>0?7.1-o0:-7.1+o1,QUAY_H+y1,z+b,c,true);
      for(const e of[-1,1])B(-.05,.15,0,2.24,e*.55-.07,e*.55+.07,0xf4f1e6);B(-.05,.15,2.1,2.24,-.48,.48,0xf4f1e6);B(-.05,.17,0,.07,-.48,.48,GREY);
      B(-.05,.07,.07,2.1,-.48,.48,ORG);B(.07,.11,1.22,1.86,-.25,.25,0xf4f1e6);B(.11,.12,1.28,1.80,-.19,.19,DARK);B(.07,.1,.14,.42,-.4,.4,GREY);
      B(.07,.14,.98,1.03,.33,.37,DARK);B(.14,.17,.97,1.04,.2,.38,0xd8dade);B(-.05,.1,2.36,2.62,-.8,.8,DARK);
      SHIP_SIGNS.at(z>0?1:s>0?0:7,s*(7.1-.13),QUAY_H+2.49,z,1.5,-s*Math.PI/2);}}
  for(const s of[-1,1])for(let z=-9;z<=9;z+=3){p.cbox(s*9.38,5.6,z,.12,.96,.96,0x9a6a40,true);p.cbox(s*9.44,5.6,z,.1,.8,.8,DARK,true);}p.box(-9.7,7.3,-12,9.7,7.65,12,GREY,true);p.box(-8.4,10.2,-8,8.4,10.4,8,GREY,true);p.box(-5.1,12.5,-4.1,5.1,12.75,4.1,ORG,true);
  /* a wall run with a sill, pillars and a head, leaving the window band open; gap = a doorway round 0 */
  const wall=(ax,at,a,b,y0,sill,head,y1,step,gap)=>{const B=(u0,u1,ya,yb)=>ax==='x'?p.box(u0,ya,at-.07,u1,yb,at+.07,CREAM,true):p.box(at-.07,ya,u0,at+.07,yb,u1,CREAM,true);
    for(const[u,v]of gap?[[a,-gap],[gap,b]]:[[a,b]]){B(u,v,y0,sill);const n=Math.max(1,Math.round((v-u)/step));for(let i=0;i<=n;i++){const c=lerp(u+.08,v-.08,i/n);B(c-.08,c+.08,sill,head);}}B(a,b,head,y1);};
  for(const s of[-1,1]){wall('z',s*7.8,-7.5,7.5,D1,D1+.85,9.75,10.2,2.4);wall('x',s*7.5,-7.8,7.8,D1,D1+.85,9.75,10.2,2.4,.85);UP[1].push({x:s*7.8,z:0,w:.08,d:7.5});for(const e of[-1,1])UP[1].push({x:e*4.33,z:s*7.5,w:3.47,d:.08});
    wall('z',s*4.6,-3.6,3.6,D2,D2+.8,12.3,12.5,3.6);UP[2].push({x:s*4.6,z:0,w:.08,d:3.6},{x:s*6.3,z:0,w:.95,d:1.75});}
  wall('x',-3.6,-4.6,4.6,D2,D2+.8,12.3,12.5,2.3);wall('x',3.6,-4.6,4.6,D2,D2+.8,12.3,12.5,2.3,.7);UP[2].push({x:0,z:-3.6,w:4.6,d:.08});for(const e of[-1,1])UP[2].push({x:e*2.65,z:3.6,w:1.95,d:.08});
  /* the saloon and bridge doorways: a frame, and glazed doors hooked back against the wall outside */
  for(const[z,e,g,y0,y1,yh]of[[7.5,1,.85,D1,9.75,9.98],[-7.5,-1,.85,D1,9.75,9.98],[3.6,1,.7,D2,12.3,12.4]]){const zb=(o0,o1)=>e>0?[z+o0,z+o1]:[z-o1,z-o0],B=(u0,u1,ya,yb,o0,o1,c)=>{const[a,b]=zb(o0,o1);p.box(Math.min(u0,u1),ya,a,Math.max(u0,u1),yb,b,c,true);};
    for(const s of[-1,1]){B(s*(g-.03),s*(g+.07),y0,y1+.03,-.1,.11,0xf4f1e6);const a=g+.1,b=2*g+.02;
      B(s*a,s*b,y0+.05,y0+.88,.09,.14,ORG);B(s*a,s*b,y1-.12,y1-.02,.09,.14,ORG);B(s*a,s*(a+.1),y0+.88,y1-.12,.09,.14,ORG);B(s*(b-.1),s*b,y0+.88,y1-.12,.09,.14,ORG);
      B(s*(b-.08),s*(b-.04),y0+.95,y0+1.2,.14,.19,0xd8dade);}
    B(-g-.07,g+.07,y1-.05,y1+.05,-.1,.115,0xf4f1e6);const w=y0===D1?2.0:1.2;if(y0===D1)B(-w/2-.06,w/2+.06,yh-w/16-.03,yh+w/16+.03,.05,.12,DARK);SHIP_SIGNS.at(y0===D1?2:3,0,yh,z+e*.15,w,e>0?0:Math.PI);}
  /* deck lamps under the overhangs, a lantern at the foot of each stair, and the light they throw */
  for(const s of[-1,1]){for(const z of[-5,0,5]){BOAT_LAMPS.push([s*8.12,10.16,z,.16,.08,.5]);BOAT_POOLS.push([s*8.78,D1,z,1.75,5]);}
    for(const x of[-5,5]){BOAT_LAMPS.push([x,10.16,s*7.78,.5,.08,.16]);BOAT_POOLS.push([x,D1,s*9.75,8.6,4.2]);}
    for(const x of[-3,3]){BOAT_LAMPS.push([x,12.46,s*3.88,.5,.08,.16]);BOAT_POOLS.push([x*1.5,D2,s*5.85,7,4]);}}
  for(const s of STAIRS){const d=Math.sign(s.z0-s.z1),x=Math.abs(s.x0)<Math.abs(s.x1)?s.x0:s.x1;p.tube([x,s.y0,s.z0],[x,s.y0+2.35,s.z0],.04,.035,6,0xf4f1e6);p.cbox(x,s.y0+2.53,s.z0,.24,.05,.24,DARK,true);BOAT_LAMPS.push([x,s.y0+2.42,s.z0,.16,.17,.16]);
    BOAT_POOLS.push(s.y0===D1?[3,D1,11,4,1.7]:[(s.x0+s.x1)/2,QUAY_H,s.z0+d*.9,2.4,4]);}
  /* which way: on the rail by the stairs down, and hung from the lantern by the stairs up */
  for(const[s,e]of[[STAIRS[0],-1],[STAIRS[1],1]]){const x=e<0?s.x0-1.05:s.x1+1.05;p.cbox(x,D1+.8,e*11.86,1.76,.28,.05,DARK,true);SHIP_SIGNS.at(5,x,D1+.8,e*11.80,1.68,e>0?Math.PI:0);}
  p.box(2.17,D1+1.98,9.0,2.23,D1+2.2,10.47,DARK,true);SHIP_SIGNS.at(4,2.13,D1+2.09,9.735,1.4,-Math.PI/2);SHIP_SIGNS.at(4,2.27,D1+2.09,9.735,1.4,Math.PI/2);
  /* life jacket lockers fill the pinch between the bridge and the funnels */
  for(const s of[-1,1]){p.box(s>0?4.66:-5.42,D2,-1.45,s>0?5.42:-4.66,D2+.9,1.45,CREAM);p.box(s>0?4.66:-5.42,D2+.9,-1.5,s>0?5.42:-4.66,D2+.97,1.5,ORG,true);UP[2].push({x:s*5.02,z:0,w:.42,d:1.5});for(const e of[-1,1])SHIP_SIGNS.at(6,s*5.04,D2+.55,e*1.48,.68,e>0?0:Math.PI);}
  /* stairs: treads, strings and handrails */
  for(const s of STAIRS){const n=Math.round((s.y1-s.y0)/.21),c=(s.x0+s.x1)/2;for(let i=0;i<n;i++){const z=lerp(s.z0,s.z1,(i+.5)/n),y=lerp(s.y0,s.y1,(i+1)/n);const q=Math.min(.2,Math.abs(s.z1-s.z0)/n*.75);p.box(s.x0,y-.06,z-q,s.x1,y,z+q,GREY,true);}
    for(const x of[s.x0,s.x1]){p.tube([x,s.y1-.05,s.z1],[x,s.y0-.02,s.z0],.07,.07,6,ORG,true);p.cbox(x,s.y0+.05,s.z0,.2,.1,.26,GREY);p.tube([x,s.y0+.95,s.z0],[x,s.y1+.95,s.z1],.035,.035,6,0xf4f1e6);for(let i=0;i<=5;i++){const z=lerp(s.z0,s.z1,i/5),y=lerp(s.y0,s.y1,i/5);p.tube([x,y,z],[x,y+.95,z],.03,.03,5,0xf4f1e6);}}}
  if(0)for(const x of[-4.6,4.6])for(const z of[-3.6,0,3.6])p.cbox(x,11.85,z,.14,1.4,.14,CREAM);
  for(const s of[-1,1]){p.box(s*6.3-.9,10.4,-1.7,s*6.3+.9,14.2,1.7,ORG);p.box(s*6.3-.95,13.1,-1.75,s*6.3+.95,13.7,1.75,CREAM);p.box(s*6.3-.92,14.2,-1.72,s*6.3+.92,14.55,1.72,DARK);}
  p.tube([0,12.7,0],[0,18,0],.12,.06,7,GREY);p.cbox(0,15.2,0,2.6,.12,.12,GREY);p.cbox(0,16.1,.2,1.5,.22,.18,CREAM);
  /* rails round the upper decks, lifeboats, life rings */
  const rail=(x0,z0,x1,z1,y)=>{const n=Math.max(1,Math.round(Math.hypot(x1-x0,z1-z0)/2));for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);p.tube([x,y,z],[x,y+1.05,z],.035,.035,5,0xf4f1e6);}for(const h of[.55,1.05])p.tube([x0,y+h,z0],[x1,y+h,z1],.032,.032,5,0xf4f1e6);};
  for(const s of[-1,1]){rail(s*9.55,-11.9,s*9.55,11.9,7.65);{const a=s<0?STAIRS[0]:STAIRS[1];rail(-9.55,s*11.9,a.x0,s*11.9,D1);rail(a.x1,s*11.9,9.55,s*11.9,D1);}rail(s*8.3,-7.9,s*8.3,7.9,D2);if(s<0)rail(-8.3,-7.9,8.3,-7.9,D2);else{rail(-8.3,7.9,2.2,7.9,D2);rail(3.8,7.9,8.3,7.9,D2);}
    /* lifeboats, slung from davits clear of the rail */
    for(const z of[-9.5,9.5]){p.geo(new THREE.SphereGeometry(1,12,8),ORG,new THREE.Matrix4().makeScale(.85,.75,2.2).setPosition(s*10.8,8.75,z));p.geo(new THREE.CylinderGeometry(1,1,.1,18),CREAM,new THREE.Matrix4().makeScale(.91,1,2.27).setPosition(s*10.8,8.95,z));
      for(const o of[-1.3,1.3]){const c=0xf4f1e6;p.cbox(s*9.66,D1+.05,z+o,.24,.12,.24,GREY);p.tube([s*9.66,D1,z+o],[s*9.7,10.1,z+o],.07,.06,7,c);p.tube([s*9.7,10.08,z+o],[s*10.05,10.55,z+o],.06,.055,7,c);p.tube([s*10.04,10.54,z+o],[s*10.86,10.6,z+o],.055,.05,7,c,true);p.tube([s*10.8,10.58,z+o],[s*10.8,9.3,z+o],.018,.018,4,DARK);p.cbox(s*10.8,9.42,z+o,.1,.16,.1,DARK,true);}}
    for(const z of[-18,18])p.geo(new THREE.TorusGeometry(.34,.09,6,14),ORG,new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(s*(boatHW(z)-.36),3.35,z));
    for(const z of[-15,-24,15,24]){const x=s*(boatHW(z)-1.0);if(z>0===s>0){p.cbox(x,QUAY_H+.45,z,.5,.08,2.6,0x9a6a40);for(const o of[-1,1])p.cbox(x,QUAY_H+.22,z+o,.4,.44,.1,GREY);DECK_BITS.push({x,z,w:.25,d:1.3});}}
    /* hangers for the signs over the car deck */
    {const z=s*11.95;for(const x of[-2.6,2.6])p.box(x-.12,7.35,Math.min(z,s*12.05),x+.12,7.6,Math.max(z,s*12.05),DARK,true);const x=-s*5.85;p.box(x-1.34,5.99,s*12.0-.04,x+1.34,6.71,s*12.0+.04,DARK,true);for(const o of[-1,1])p.box(x+o-.03,6.7,z-.03,x+o+.03,7.34,z+.03,DARK);}}
  return p.build();})();
const boatWinG=(()=>{const p=new GB(),c=new THREE.Color(1,1,1);
  for(const s of[-1,1]){p.cbox(s*7.8,9.125,0,.03,1.27,14.9,c);for(const e of[-1,1]){p.cbox(e*4.33,9.125,s*7.5,6.8,1.27,.03,c);p.cbox(e*1.335,9.08,s*7.615,.6,1.16,.02,c);p.cbox(e*1.11,11.73,3.715,.46,.96,.02,c);};for(let z=-9;z<=9;z+=3)p.cbox(s*9.54,5.6,z,.03,.78,.78,c);
    p.cbox(s*4.6,11.75,0,.03,1.12,7.1,c);}p.cbox(0,11.75,-3.6,9.1,1.12,.03,c);for(const e of[-1,1])p.cbox(e*2.65,11.75,3.6,3.8,1.12,.03,c);return p.build();})();
/* what's inside: saloon tables and benches, the tea counter, the bridge */
const SEAT_AT=[];
/* the benches one at a time, in the boat's own space: [x, where your feet are, z, yaw, how far off you can be]. js/sit.js sits you down on them */
const FERSITS=[];for(const s of[-1,1])for(const z of[-24,-15,15,24])if(z>0===s>0)for(const o of[-.6,.6])FERSITS.push([s*(boatHW(z)-1.0),QUAY_H+.015,z+o,s*Math.PI/2]);
const boatInG=(()=>{const p=new GB(),WOOD=0x9a6a40,RED=0xa83a32,NAVY=0x2b4a68,CREAM=0xefe8d6,DARK=0x23272c,BR=0xc9a24a;const solid=(l,x,z,w,d)=>UP[l].push({x,z,w,d});
  p.box(-7.7,D1+.005,-7.4,7.7,D1+.03,7.4,0x6b4a3a);p.box(-1,D1+.03,-7.4,1,D1+.055,7.4,0x8c2f2a);p.box(-7.7,10.16,-7.4,7.7,10.19,7.4,0xf6f0e0,true);
  for(const s of[-1,1])for(const z of s<0?[-5.2,-1.7,1.8,5.3]:[-5.2,-1.9]){for(const o of[-.95,.95]){const x0=s*7.5-(s>0?2.6:0),x1=s*7.5+(s>0?0:2.6),zb=z+o*1.28,q=Math.sign(o);p.box(x0+.04,D1+.03,z+o-.16,x1-.04,D1+.13,z+o+.16,DARK);p.box(x0,D1+.13,z+o-.21,x1,D1+.40,z+o+.21,WOOD);p.soft(x0,D1+.40,z+o-.24,x1,D1+.505,z+o+.24,RED,.035,.006,.03);p.soft(x0,D1+.42,zb-.06,x1,D1+1.0,zb+.06,RED,.035,0,.02);for(let k=0;k<4;k++)p.soft(x0+.03+k*.64,D1+.56,Math.min(zb-q*.10,zb-q*.05),x0+.61+k*.64,D1+.94,Math.max(zb-q*.10,zb-q*.05),0xb8443c,.018,0,.02);FERSITS.push([s*5.4,D1+.03,z+o*.93,o<0?Math.PI:0],[s*6.35,D1+.03,z+o*.93,o<0?Math.PI:0,2.3]);solid(1,s*6.2,z+o*1.1,1.3,.32);}
    p.box(s*6.3-.9,D1+.70,z-.36,s*6.3+.9,D1+.75,z+.36,WOOD,true);p.cbox(s*6.3,D1+.38,z,.1,.7,.1,DARK);solid(1,s*6.3,z,.9,.36);SEAT_AT.push([s*4.6,z]);
    p.tube([s*6.3,D1+.75,z],[s*6.3,D1+.86,z],.04,.045,8,CREAM,true);p.cbox(s*6.75,D1+.80,z+.1,.12,.1,.08,0xc8322a);}
  /* counter */
  p.box(3.6,D1+.03,1.6,4.3,D1+1.02,6.4,NAVY);p.box(3.5,D1+1.02,1.5,4.4,D1+1.08,6.5,WOOD,true);solid(1,3.95,4,.45,2.5);p.box(7.1,D1+.03,1.4,7.65,D1+.9,6.8,CREAM);p.box(7.2,D1+1.9,1.6,7.6,D1+1.95,6.6,WOOD,true);solid(1,6,1.4,1.7,.1);p.box(4.3,D1+.03,1.35,7.7,D1+2.0,1.45,NAVY);
  p.box(3.85,D1+.12,6.5,3.93,D1+1.0,7.43,WOOD,true);solid(1,3.9,6.97,.06,.47);   /* staff gate */
  p.tube([7.35,D1+.9,3],[7.35,D1+1.45,3],.2,.2,12,0xb9bec4,true);p.tube([7.35,D1+1.45,3],[7.35,D1+1.55,3],.2,.05,12,BR,true);p.cbox(3.95,D1+1.28,2.4,.5,.4,.7,0xdce4e6);for(let k=0;k<3;k++)p.geo(new THREE.SphereGeometry(.09,8,6),[0xc98a4a,0xe8c890,0x7a4a2a][k],new THREE.Matrix4().setPosition(3.95,D1+1.18,2.2+k*.2));
  for(let k=0;k<7;k++)p.tube([7.4,D1+1.95,2+k*.6],[7.4,D1+2.08,2+k*.6],.05,.055,8,[CREAM,ORG_,NAVY][k%3],true);for(let k=0;k<3;k++)p.tube([3.8,D1+1.08,5+k*.3],[3.8,D1+1.2,5+k*.3],.045,.05,8,CREAM,true);
  for(const x of[-4,0,4])for(const z of[-5,0,5])p.cbox(x,10.13,z,1.3,.05,.3,0xfff2d4,true);
  /* the bridge: console, wheel, levers, chart table */
  p.box(-4.5,D2+.005,-3.5,4.5,D2+.03,3.5,0x5a6a62);p.box(-3.2,D2+.03,-3.3,3.2,D2+.95,-2.4,WOOD);p.quad([-3.2,D2+.95,-2.4],[3.2,D2+.95,-2.4],[3.2,D2+1.15,-3.3],[-3.2,D2+1.15,-3.3],DARK);solid(2,0,-2.85,3.2,.45);
  for(let k=0;k<7;k++)p.cbox(-2.6+k*.85,D2+1.09,-2.85,.42,.03,.3,[0x7cf2a0,0x5fe3ff,0xffb347][k%3]);p.geo(new THREE.TorusGeometry(.42,.045,7,20),WOOD,new THREE.Matrix4().makeTranslation(0,D2+1.05,-2.2));for(let k=0;k<4;k++){const a=k*Math.PI/4,c=Math.cos(a)*.56,q=Math.sin(a)*.56;p.tube([-c,D2+1.05-q,-2.2],[c,D2+1.05+q,-2.2],.022,.022,5,BR);}p.tube([0,D2+1.05,-2.4],[0,D2+1.05,-2.15],.07,.07,8,BR,true);
  for(const x of[1.5,1.8]){p.tube([x,D2+1.0,-2.6],[x,D2+1.35,-2.45],.025,.025,5,0xd8d8d4);p.geo(new THREE.SphereGeometry(.05,8,6),RED,new THREE.Matrix4().setPosition(x,D2+1.36,-2.45));}
  p.box(-4.4,D2+.03,1.2,-3.0,D2+.92,3.2,WOOD);p.box(-4.3,D2+.93,1.3,-3.1,D2+.94,3.1,0xe9e2cc);solid(2,-3.7,2.2,.72,1.02);p.box(-3.9,D2+.94,1.8,-3.5,D2+.965,2.7,0xa9cbd8);
  /* benches on the sun deck */
  for(const s of[-1,1])for(const z of[-6.6,6]){if(z>0&&s>0)continue;p.cbox(s*5,D2+.45,z,2.8,.08,.5,WOOD);for(const o of[-1.1,1.1])p.cbox(s*5+o,D2+.22,z,.1,.44,.4,0x8b9196);solid(2,s*5,z,1.4,.25);SEAT_AT.push([s*5,z,2]);for(const o of[-.75,.75])FERSITS.push([s*5+o,D2+.015,z,z>0?Math.PI:0]);}
  return p.build();})();
const boatInMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x111111}),{key:'boatin',beam:false,emissive:'totalEmissiveRadiance+=diffuseColor.rgb*(.10+uNight*.62)*vec3(1.,.86,.62);'});
const boatLampG=(()=>{const p=new GB(),c=new THREE.Color(1,1,1);for(const x of[-4.5,0,4.5])for(const z of[-8,0,8])p.cbox(x,7.26,z,1.4,.08,.3,c,true);for(const s of[-1,1])for(const e of[-1,1])p.cbox(s*5.2,6.3,e*30.9,.5,.2,.5,c,true);p.cbox(0,18.1,0,.25,.25,.25,c);for(const[x,y,z,w,h,d]of BOAT_LAMPS)p.cbox(x,y,z,w,h,d,c,true);
  for(const s of[-1,1])for(const z of[-5,4])p.cbox(s*(7.1-.145),QUAY_H+1.54,z,.02,.46,.32,new THREE.Color(.95,.66,.34));return p.build();})();
const shipSignG=SHIP_SIGNS.build(),shipSignMat=new THREE.MeshBasicMaterial({color:0xe6e0d4,map:canTex(1024,1024,(c,w,h)=>{SHIP_SIGNS.rows.forEach((t,k)=>{const y=k*128;c.fillStyle=k===6?'#1f6b45':'#213f5e';c.fillRect(0,y,w,128);c.strokeStyle='#f3e6c8';c.lineWidth=5;c.strokeRect(9,y+9,w-18,110);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f3e6c8';c.font=(k===2?'italic ':'')+'800 74px Rubik, sans-serif';c.fillText(t,w/2,y+68);});})});
const boatPoolG=(()=>{const p=[],u=[],i=[];BOAT_POOLS.forEach(([x,y,z,w,d],k)=>{y+=.03+k%3*.004;w/=2;d/=2;p.push(x-w,y,z+d,x+w,y,z+d,x+w,y,z-d,x-w,y,z-d);u.push(0,0,1,0,1,1,0,1);k*=4;i.push(k,k+1,k+2,k,k+2,k+3);});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(i);return g;})();
const rampG=(()=>{const p=new GB();p.box(-5,-.14,0,5,0,7.6,0x6b7278,true);for(const s of[-1,1])p.box(s*5-.12,0,0,s*5+.12,.4,7.4,0xe8812a);for(let z=.5;z<7.4;z+=.55)p.cbox(0,.012,z,9.4,.025,.08,0x8d949a);return p.build();})();
const wakeT=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d'),d=g.createImageData(64,256);for(let y=0;y<256;y++)for(let x=0;x<64;x++){const f=y/255,s=Math.abs(x-31.5)/31.5,e=.35+.6*f,n=.6+.4*Math.sin(x*1.7+y*.43)*Math.sin(x*.9-y*.71),v=(Math.exp(-(((s-e)/.12)**2))*.9+Math.exp(-s*s*9)*.7*(1-f*.5))*(1-f)**1.2*n,i=(y*64+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=255*clamp(v,0,1);}g.putImageData(d,0,0);return new THREE.CanvasTexture(c);})();
const wakeMat=new THREE.MeshLambertMaterial({map:wakeT,color:0xe8f2f4,transparent:true,depthWrite:false});
const wakeG=new THREE.PlaneGeometry(1,1,1,1);wakeG.rotateX(-Math.PI/2);wakeG.translate(0,0,.5);
for(const b of BOATS){const g=b.g;
  const hull=new THREE.Mesh(boatG,boatPaint);hull.castShadow=hull.receiveShadow=true;g.add(hull,new THREE.Mesh(boatInG,boatInMat),new THREE.Mesh(boatWinG,boatGlass),new THREE.Mesh(boatLampG,boatLamp),new THREE.Mesh(shipSignG,shipSignMat));{const l=new THREE.Mesh(boatPoolG,poolMat);l.renderOrder=2;g.add(l);POOLS.add(l);}
  for(const e of[-1,1]){const r=new THREE.Mesh(rampG,boatPaint);r.position.set(0,QUAY_H+.01,e*(BOAT.L-.4));r.rotation.order='YXZ';r.rotation.y=e>0?0:Math.PI;g.add(r);b.ramps.push([r,e]);
    const nm=new THREE.Mesh(new THREE.PlaneGeometry(7,1.05),new THREE.MeshLambertMaterial({map:signTex(b.name,'#f6efdc','#213f5e')}));nm.position.set(0,8.35-.05,0);nm.position.set(e*(BOAT.W+.05),1.75,0);nm.rotation.y=e*Math.PI/2;g.add(nm);}
  /* regulars: a couple of cars that never seem to get off, and people leaning on the rail */
  const bays=[[-5.15,-19],[5.15,-25.4],[5.15,18]];bays.forEach(([x,z],i)=>{const v={mesh:new THREE.Group()};makeOwnCar(v,['hatch','estate','van'][(i+b.k)%3] in CAR_TYPES?['hatch','estate','van'][(i+b.k)%3]:Object.keys(CAR_TYPES)[i]);v.pool.visible=false;v.mesh.position.set(x,QUAY_H,z);v.mesh.rotation.y=x<0?0:Math.PI;g.add(v.mesh);if(!b.k)DECK_BITS.push({x,z,w:v.halfWid,d:v.halfLen});});
  const r=mulberry(77+b.k),kinds=['casual','coat','hood'],who=[[8.0,-27,-1.6,0],[-8.2,-21.6,1.57,0],[8.3,16,-1.3,0],[8.35,24,-1.57,10],[-8.35,-15.6,1.57,10],[-6.2,4.25,3.14,10,D1],[-6.9,6.25,0,10,D1],[6.3,-4.25,0,10,D1],[-9.0,-2+b.k*4,1.57,0,D1],[-5.6,-6.6,3.14,10,D2],[7.6,-5,-1.57,0,D2]];
  b.crowds=kinds.map(k=>{const m=crowd(BODY[k],pplMat,who.length);m.count=0;g.add(m);return m;});
  {const m=crowd(BODY.staff,pplMat,2);m.count=2;putPerson(m,0,look(r,{}),5.4,D1+.03,4,Math.PI/2,0,3);putPerson(m,1,{kind:'staff',top:0x213f5e,leg:0x1c2230,hair:0xf4f1e6,skin:.3,size:1,phase:1},0,D2+.03,-1.75,0,0,3);g.add(m);}
  who.forEach(([x,z,yaw,pose,up])=>{const o=look(r,{}),i=Math.floor(r()*3);if(!up)x=Math.sign(x)*Math.min(Math.abs(x),boatHW(z)-.95);putPerson(b.crowds[i],b.crowds[i].count++,o,x,(up||QUAY_H)+(pose===10?.03:0),z,yaw,0,pose);});
  /* where to and how long: over the car deck at both ends, and above the saloon doors */
  {const c=document.createElement('canvas');c.width=768;c.height=160;const t=new THREE.CanvasTexture(c);t.anisotropy=8;b.sign={c,t,s:''};const m=new THREE.MeshBasicMaterial({map:t});
   for(const e of[-1,1]){const bk=new THREE.Mesh(new THREE.BoxGeometry(6.9,1.55,.14),furnDark);bk.position.set(0,6.95,e*12.1);const f=new THREE.Mesh(new THREE.PlaneGeometry(6.7,1.396),m);f.position.set(0,6.95,e*12.21);f.rotation.y=e>0?0:Math.PI;const i=new THREE.Mesh(new THREE.PlaneGeometry(2.0,.417),m);i.position.set(0,9.97,e*7.36);i.rotation.y=e>0?Math.PI:0;g.add(bk,f,i);}}
  /* the café: its name over the counter, a menu board, food out, and signs on the car deck saying where it is */
  {const pic=(w,h,t,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,color:0xe6e0d4}));m.position.set(x,y,z);m.rotation.y=ry;g.add(m);};
   const plate=(t,sub)=>canTex(768,192,(c,w,h)=>{c.fillStyle='#213f5e';c.fillRect(0,0,w,h);c.strokeStyle='#f3e6c8';c.lineWidth=6;c.strokeRect(10,10,w-20,h-20);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f3e6c8';c.font='italic 900 84px Rubik, sans-serif';c.fillText(t,w/2,sub?76:h/2+4);if(sub){c.fillStyle='#ffb347';c.font='700 42px Rubik, sans-serif';c.fillText(sub,w/2,146);}});
   const nm=plate('The Galley','Café');pic(1.6,.40,nm,3.395,9.94,4,-Math.PI/2);const bk=new THREE.Mesh(new THREE.BoxGeometry(.06,.44,1.66),furnDark);bk.position.set(3.46,9.94,4);g.add(bk);pic(2.9,.725,nm,6,D1+1.45,1.32,Math.PI);
   pic(1.9,1.66,boardTexC(['The Galley','Flat white  £4','Pot of tea  £3','Bacon roll  £6','Cake  £3']),7.70,D1+1.62-.02,5.2,-Math.PI/2);
   const up=plate('Café','up the stairs');for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.65),new THREE.MeshBasicMaterial({map:up,color:0xe6e0d4}));m.position.set(s*5.85,6.35,-s*12.08);m.rotation.y=s>0?Math.PI:0;g.add(m);}
   const F=(n,x,y,z,k,r)=>foodAt(g,n,x,D1+y,z,k,r);F('cake',3.95,1.09,3.15,.34);F('croissant',3.92,1.09,3.62,.2,.6);F('muffin',4.05,1.09,3.9,.13);F('donut-chocolate',3.85,1.09,4.0,.14);F('sandwich',3.95,1.09,4.4,.22,1);F('cup-coffee',3.8,1.09,4.8,.13);F('mug',7.35,.91,3.6,.13);F('bread',7.35,.91,2.1,.34,.4);F('soda-bottle',7.4,.91,6.2,.24);F('soda-can',7.35,.91,5.9,.13);
   for(const[x,z,n]of[[-6.4,-5.1,'cup-saucer'],[-6.0,-1.6,'cake-slicer'],[-6.5,1.9,'mug'],[-6.1,5.2,'pancakes'],[-6.6,5.45,'cup-coffee'],[6.1,-5.3,'sandwich'],[6.5,-1.8,'cup-saucer']])F(n,x,.755,z,n==='pancakes'||n==='sandwich'||n==='cake-slicer'?.2:.13,z);}
  b.wake=[-1,1].map(e=>{const w=new THREE.Mesh(wakeG,wakeMat);w.position.set(0,.06,e*28);w.rotation.y=e>0?0:Math.PI;w.scale.set(26,1,150);w.renderOrder=1;g.add(w);return[w,e];});
  scene.add(g);}

/* ---- the quays: slab, bollards, railings, kiosk, lamps, a gate and a live departures board ---- */
const quayMat=worldFX(new THREE.MeshPhongMaterial({color:0x7d7a72,specular:0x0a0a0a}),{key:'quay',color:`{vec2 q=vWP.xz/vec2(3.2,3.2);float a=max(fwidth(q.x),fwidth(q.y));vec2 e=abs(fract(q)-.5);
  diffuseColor.rgb*=(.90+.14*h21(floor(q)))*(.88+.12*vn(vWP.xz*.7)+.10*vn(vWP.xz*6.)*smoothstep(.3,.0,a))*(1.-.35*smoothstep(.485-a,.5,max(e.x,e.y))*smoothstep(.5,.06,a))*(1.-uRain*.3);diffuseColor.rgb*=mix(1.,.55,smoothstep(1.6,.2,vWP.y));}`}),GATES=[],BOARDS=[];
/* words and arrows on the quay: two lanes to queue in on the left as you face the sea, two for coming off on the right */
const quayWordMat=worldFX(new THREE.MeshLambertMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-20,map:canTex(1024,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#e9e6da';c.textAlign='center';c.textBaseline='middle';c.font='900 150px Rubik, sans-serif';['1','2'].forEach((t,k)=>c.fillText(t,128+k*256,136));
  c.beginPath();c.moveTo(640,18);c.lineTo(700,118);c.lineTo(658,118);c.lineTo(658,238);c.lineTo(622,238);c.lineTo(622,118);c.lineTo(580,118);c.fill();c.font='900 74px Rubik, sans-serif';c.save();c.translate(896,128);c.scale(1,2.1);c.fillText('FERRY',0,4);c.restore();})}),{key:'quayword'});
function quayWords(q,L){const g=new THREE.BufferGeometry(),p=[],n=[],u=[],i=[];
  /* k: which picture, (x,z) quay metres, up: 1 reads as you ride out, -1 as you ride in */
  const A=(k,x,z,w,d,up)=>{const b=p.length/3;for(const[a,e]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const lx=x-a*w/2*up,lz=z+e*d/2*up,s=q.dir>0?1:-1;p.push(q.x+lx*s,QUAY_H+.03,q.z0+lz*q.dir);n.push(0,1,0);u.push((k+(a+1)/2)/4,(e+1)/2);}i.push(b,b+1,b+2,b,b+2,b+3);};
  for(const[z,o]of[[34,0],[L-52,0],[L-24,1]]){[2.25,6.75].forEach((x,k)=>{A(3,x,z,3.2,3.2,1);A(2,x,z+5,2.6,3.4,1);if(o)A(1-k,x,z-5,2.2,3,1);});for(const x of[-2.25,-6.75])A(2,x,z+2,2.6,3.4,-1);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(i);const m=new THREE.Mesh(g,quayWordMat);m.renderOrder=1;m.receiveShadow=true;scene.add(m);
  /* light from the gantry on the gate, and from the shelter */
  for(const[x,z,w,d]of[[0,L-6,17,12],[-16,L-34,9,13]]){const l=new THREE.Mesh(new THREE.PlaneGeometry(w,d),poolMat);l.rotation.x=-Math.PI/2;l.position.set(q.x+x*(q.dir>0?1:-1),QUAY_H+(x?.19:.05),q.z0+z*q.dir);l.renderOrder=2;scene.add(l);POOLS.add(l);}}
for(const q of QUAYS){const L=q.len,mid=q.z0+q.dir*L/2,slab=new THREE.Mesh(new THREE.BoxGeometry(QUAY_HW*2,11,L),quayMat);slab.position.set(q.x,QUAY_H-5.5,mid);slab.receiveShadow=true;scene.add(slab);
  const p=new GB();p.at(q.x,QUAY_H,q.z0,q.dir>0?0:Math.PI);         /* local +z runs out to sea */
  for(const s of[-1,1]){p.box(s*QUAY_HW-.5,0,0,s*QUAY_HW+.5,.35,L,0xa7a297);for(let z=6;z<L;z+=12){p.tube([s*(QUAY_HW-1.2),0,z],[s*(QUAY_HW-1.2),.7,z],.2,.16,8,0x2a2d31,true);p.geo(new THREE.SphereGeometry(.26,8,6),0x2a2d31,new THREE.Matrix4().setPosition(s*(QUAY_HW-1.2),.75,z));}
    for(let z=0;z<=L;z+=3)p.tube([s*(QUAY_HW-.1),.35,z],[s*(QUAY_HW-.1),1.35,z],.045,.045,5,0xe9e6da);for(const h of[.85,1.35])p.tube([s*(QUAY_HW-.1),h,0],[s*(QUAY_HW-.1),h,L],.04,.04,5,0xe9e6da);
    p.box(Math.min(s*5.4,s*QUAY_HW),0,L-.6,Math.max(s*5.4,s*QUAY_HW),1.1,L-.1,0xa7a297);
    for(let k=0;k<4;k++)p.cbox(s*(6+k*4.4),.9,L+.12,.5,3.4,.3,0x15171a);}
  /* waiting lanes, a stop line, and a boat drawn on the ground */
  for(const x of[-9,-4.5,0,4.5,9])for(let z=30;z<L-20;z+=5)p.cbox(x,.014,z+1.3,.13,.028,2.6,0xe9e6da);p.cbox(4.5,.014,L-14,9,.028,.45,0xe9e6da);for(const x of[-9,9])p.cbox(x,.014,L-15.5,.13,.028,9,0xe9e6da);p.cbox(0,.014,L-15.5,.13,.028,9,0xe9e6da);
  quayWords(q,L);
  /* shelter and kiosk */
  const kx=-16,kz=L-34;p.box(kx-3,0,kz-5,kx+1.8,.15,kz+5,0x8f8b80);p.box(kx-3,.15,kz-5,kx-2.8,2.7,kz+5,0x213f5e);p.box(kx-3,.15,kz-5,kx+1,2.7,kz-4.8,0x213f5e);p.box(kx-3,.15,kz+4.8,kx+1,2.7,kz+5,0x213f5e);p.box(kx-3.3,2.7,kz-5.4,kx+2.2,2.95,kz+5.4,0xe8812a,true);p.cbox(kx-2.3,.6,kz,.55,.09,8.4,0x9a6a40);for(const o of[-3.5,0,3.5])p.cbox(kx-2.3,.36,kz+o,.45,.42,.12,0x55596a);
  const W2=(lx,lz)=>[q.x+lx*(q.dir>0?1:-1),q.z0+lz*q.dir];
  {const[x,z]=W2(kx-.6,kz);addRoof(x,z,2.7,5.4,0);const[a,b]=W2(kx-2.9,kz);addRect(a,b,.15,5,0);}
  p.box(15,0,L-36,19,2.8,L-31,0xefe8d6);p.box(14.7,2.8,L-36.3,19.3,3.05,L-30.7,0x213f5e,true);p.cbox(14.98,1.7,L-33.5,.06,1,2.4,0x22323c);{const[x,z]=W2(17,L-33.5);addRect(x,z,2.05,2.55,0);}
  /* lobster pots and crates */
  {const r=mulberry(q.x+L);for(let k=0;k<14;k++){const s=k%2?1:-1,z=12+r()*(L-60),x=s*(19.4+r()*1.4);if(k%3)p.cbox(x,.3,z,.9,.6,.7,[0x9a6a40,0x3f6f8c,0xb0502f][k%3]);else{p.geo(new THREE.CylinderGeometry(.35,.35,.9,9,1),0x6d6a4a,new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(x,.35,z));}const[a,b]=W2(x,z);addCirc(a,b,.5);}}
  const m=new THREE.Mesh(p.build(),furnMat);m.castShadow=true;scene.add(m);
  for(let z=10;z<L-8;z+=26)for(const s of[-1,1]){const[x,zz]=W2(s*(QUAY_HW-2.4),z);bucket(LAMPS,x,zz,{x,z:zz,y:QUAY_H,rot:-s*(q.dir>0?1:-1)*Math.PI/2});addCirc(x,zz,.25);}
  /* gate arms across the way on */
  for(const s of[-1,1]){const a=new GB();a.cbox(0,.5,0,.5,1.1,.5,0x55596a);const post=new THREE.Mesh(a.build(),furnMat);post.position.set(...(c=>[c[0],QUAY_H,c[1]])(W2(s*5.4,L-1.6)));scene.add(post);
    const w=new GB();for(let k=0;k<6;k++)w.cbox(.45+k*.85,0,0,.85,.14,.1,k%2?0xf4f1e6:0xc8322a);const arm=new THREE.Mesh(w.build(),furnMat);arm.position.set(0,1.0,0);post.add(arm);post.rotation.y=(-s*(q.dir>0?1:-1)>0)?0:Math.PI;GATES.push({q,arm,k:0});}
  YARDS.push({x:q.x,z:q.z0+q.dir*L*.25,r:26},{x:q.x,z:q.z0+q.dir*L*.75,r:26});
  /* departures */
  const c=document.createElement('canvas');c.width=512;c.height=256;const t=new THREE.CanvasTexture(c);t.anisotropy=8;const B=new THREE.Group(),bp=new GB();for(const x of[-2,2])bp.box(x-.09,0,-.09,x+.09,4.6,.09,0x55596a);bp.box(-2.75,1.95,-.14,2.75,4.7,-.02,0x213f5e);B.add(new THREE.Mesh(bp.build(),furnMat));
  /* and again, big, on a gantry over the gate */
  {const G=new GB(),[gx,gz]=W2(0,L-2.4);G.at(gx,QUAY_H,gz,q.dir>0?0:Math.PI);for(const s of[-1,1])G.box(s*6.6-.18,0,-.18,s*6.6+.18,8.3,.18,0x55596a);G.box(-6.9,8.1,-.2,6.9,8.4,.2,0x55596a,true);G.box(-3.9,4.75,-.12,3.9,8.15,.12,0x213f5e,true);const gm=new THREE.Mesh(G.build(),furnMat);gm.castShadow=true;scene.add(gm);for(const s of[-1,1]){const[a,b]=W2(s*6.6,L-2.4);addCirc(a,b,.25);}
   {const w=new GB(),c=new THREE.Color(1,1,1);w.at(gx,QUAY_H,gz,q.dir>0?0:Math.PI);for(const x of[-5.2,5.2])w.cbox(x,8.06,0,1.2,.08,.26,c,true);scene.add(new THREE.Mesh(w.build(),boatLamp));}
   const F=new THREE.Mesh(new THREE.PlaneGeometry(6.6,3.3),new THREE.MeshBasicMaterial({map:t}));const[fx,fz]=W2(0,L-2.54);F.position.set(fx,QUAY_H+6.45,fz);F.rotation.y=q.dir>0?Math.PI:0;scene.add(F);}
  const f=new THREE.Mesh(new THREE.PlaneGeometry(5.2,2.6),new THREE.MeshBasicMaterial({map:t}));f.position.set(0,3.32,.0);B.add(f);const[bx,bz]=W2(-10.5,16);B.position.set(bx,QUAY_H,bz);B.rotation.y=q.dir>0?Math.PI:0;scene.add(B);for(const o of[-2,2])addCirc(bx+o,bz,.2);BOARDS.push({q,c,t,s:''});}
/* one fuel pump on the island, by the harbour, so nobody is stranded */
{const q=QUAYS.find(q=>q.side==='b'),x=q.x+13,z=q.z0+q.dir*22,p=new GB();p.at(x,QUAY_H,z,0);p.box(-1.1,0,-.8,1.1,.18,.8,0xb7b2a6);p.box(-.5,.18,-.35,.5,1.95,.35,0xd84a4a);p.cbox(0,1.5,.36,.7,.4,.04,0x10151c);p.cbox(0,2.05,0,1.1,.2,.8,0xefe8d6);scene.add(new THREE.Mesh(p.build(),furnMat));addRect(x,z,.6,.45,0);PUMPS.push({x,z,loc:LOCS.find(l=>/Selkie/.test(l.name))||LOCS[0]});}

/* ---- Selkie Light ---- */
const LIGHT={};
{const r=ROADS.find(r=>r.name==='Lighthouse Lane'),e=r.pts[r.n-1],x=e.x+e.tx*13,z=e.z+e.tz*13,y=Math.max(1.2,groundH(x,z))-.4,p=new GB();p.at(x,y,z,.4);
 p.tube([0,-3,0],[0,1.4,0],5.4,5.2,20,0x9b9688,true);for(let k=0;k<6;k++)p.tube([0,1.4+k*3.6,0],[0,1.4+(k+1)*3.6,0],3.1-k*.22,3.1-(k+1)*.22,20,k%2?0xc23a2c:0xf4f0e4);
 p.tube([0,23,0],[0,23.5,0],2.9,2.9,18,0x2a2d31,true);for(let k=0;k<14;k++){const a=k*Math.PI/7;p.tube([Math.cos(a)*2.75,23.5,Math.sin(a)*2.75],[Math.cos(a)*2.75,24.6,Math.sin(a)*2.75],.04,.04,4,0x2a2d31);}
 for(let k=0;k<8;k++){const a=k*Math.PI/4;p.tube([Math.cos(a)*1.5,23.5,Math.sin(a)*1.5],[Math.cos(a)*1.5,26.4,Math.sin(a)*1.5],.06,.06,4,0xf4f0e4);}p.tube([0,26.4,0],[0,28.2,0],1.9,.15,14,0xc23a2c,true);p.tube([0,28.1,0],[0,29.4,0],.05,.03,5,0x2a2d31);
 p.box(-1,1.4,2.7,1,3.8,3.25,0x213f5e);p.box(6.5,-1.5,-3,13,3.0,3,0xf4f0e4);p.quad([6.2,3,3.3],[13.3,3,3.3],[13.3,5.2,0],[6.2,5.2,0],0x55606a);p.quad([13.3,3,-3.3],[6.2,3,-3.3],[6.2,5.2,0],[13.3,5.2,0],0x55606a);p.tri([13,3,3],[13,3,-3],[13,5.1,0],0xf4f0e4);p.tri([6.5,3,-3],[6.5,3,3],[6.5,5.1,0],0xf4f0e4);for(const q of[8,11])p.cbox(q,1.7,3.03,1,1.1,.06,0x22323c);p.cbox(9.6,1.2,3.03,.9,2.1,.06,0xc23a2c);
 const m=new THREE.Mesh(p.build(),furnMat);m.castShadow=true;scene.add(m);addCirc(x,z,5.3);{const c=Math.cos(.4),s=Math.sin(.4);addRect(x+9.75*c,z-9.75*s,3.4,3.1,.4);}
 const lens=new THREE.Mesh(new THREE.SphereGeometry(1.0,12,10),new THREE.MeshBasicMaterial({color:0xfff4d0}));lens.position.set(x,y+25,z);scene.add(lens);
 const g=new THREE.Group();g.position.copy(lens.position);const bt=(()=>{const c=document.createElement('canvas');c.width=128;c.height=32;const q=c.getContext('2d'),d=q.createImageData(128,32);for(let j=0;j<32;j++)for(let i=0;i<128;i++){const s=(j-15.5)/15.5,k=(j*128+i)*4,v=Math.exp(-s*s*5)*(1-i/127)**1.15;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=255*v;}q.putImageData(d,0,0);return new THREE.CanvasTexture(c);})();
 LIGHT.mat=new THREE.MeshBasicMaterial({map:bt,color:0xfff0c8,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:0,fog:false});
 for(const s of[0,Math.PI])for(const t of[0,Math.PI/2]){const q=new THREE.PlaneGeometry(700,95,1,1),P0=q.attributes.position;for(let i=0;i<P0.count;i++)if(P0.getX(i)<0)P0.setY(i,P0.getY(i)*.03);q.translate(350,0,0);q.rotateX(t);const b=new THREE.Mesh(q,LIGHT.mat);b.rotation.y=s;g.add(b);}
 scene.add(g);LIGHT.g=g;}

boatCover=(x,z)=>{const up=P.foot&&AB.foot>=0&&(FT.y||0)>D2-.5;for(const b of BOATS){const lx=Math.abs(x-b.x),lz=Math.abs(z-b.z);if(up?lx<5.1&&lz<4.1:lx<9.7&&lz<12)return true;}return false;};
/* ---- every frame ---- */
function updateFerries(dt,live){
  const night=FX.night.value;boatGlass.emissiveIntensity=night*(P.ferryNow>=0?.12:.8);boatGlass.opacity=.26+(P.ferryNow>=0?0:night*.35);boatLamp.color.setScalar(.55+.45*Math.min(1,night*2));LIGHT.g.rotation.y+=dt*.55;LIGHT.mat.opacity=clamp(night*1.4-.15,0,1)*.42;LIGHT.g.visible=night>.12;
  const px=bodyX(),pz=bodyZ();
  for(const b of BOATS){const s=boatAt(b,W.hour),t=FX.time.value,mv=s.open?0:1,was=b.open,first=!b.set;b.set=true;
    b.dx=first?0:s.x-b.x;b.dz=first?0:s.z-b.z;b.x=s.x;b.z=s.z;b.open=s.open;b.left=s.left;b.to=s.to;b.v=dt>0?lerp(b.v,b.dz/dt,.1):b.v;b.y=mv*Math.sin(t*.9+b.k)*.05;
    if(AB.bike===b.k){P.pos.x+=b.dx;P.pos.z+=b.dz;}
    if(AB.foot===b.k&&P.foot){FT.x+=b.dx;FT.z+=b.dz;}
    b.g.position.set(b.x,b.y,b.z);
    for(const[r,e]of b.ramps){const down=b.open&&-b.open.dir===e&&b.left>1.5;const a=down?.0:-1.25;r.rotation.x=lerp(r.rotation.x,a,Math.min(1,(dt||.1)*1.6));}
    for(const[w,e]of b.wake){const f=clamp(-b.v*e/12,0,1);w.visible=f>.04;w.scale.z=30+130*f;}
    /* horn as she leaves, engines, the ramp coming down */
    if(live&&!first){const d=Math.hypot(b.x-px,b.z-pz);if(was&&!b.open&&d<1500)sfxAt('ferry-horn',3.2,b.x,16,b.z,4);if(!was&&b.open&&d<250)sfxAt('ferry-ramp',1.6,b.x,3,b.open.z1,3);}
    if(typeof audio!=='undefined'&&audio&&audio.L){if(!b.eng)b.eng=ambLoop('ferry-engine',true);if(b.eng){const on=P.ferryNow===b.k;setPos(b.eng.pan,on?px:b.x,on?bodyY()-2:3,on?pz+(pz<b.z?6:-6):b.z);b.eng.g.gain.setTargetAtTime(live&&!W.mute?(.5+.5*mv)*(on?.55:1.1):0,audio.ac.currentTime,.4);}}}
  P.ferryNow=aboard();
  /* the sound of the café, and a hello as you walk in */
  if(audio&&audio.L){const b=P.foot&&AB.foot>=0?BOATS[AB.foot]:null,near=b&&lvlOf((FT.y||0)-b.y)===1&&Math.abs(FT.x-b.x)<7.8&&Math.abs(FT.z-b.z)<7.5;if(!BOATS.room)BOATS.room=ambLoop('cafe-room');
    if(BOATS.room)BOATS.room.g.gain.setTargetAtTime(live&&near&&!W.mute?.55:0,audio.ac.currentTime,.4);
    if(live&&near&&!BOATS.inCafe&&performance.now()-(BOATS.hello||-1e6)>90000){BOATS.hello=performance.now();sayAt('staff-cafe',b.x+5.4,b.y+D1+1.6,b.z+4,1.8);}BOATS.inCafe=near;}
  for(const g of GATES){const open=BOATS.some(b=>b.open===g.q&&b.left>2.5);g.k=lerp(g.k,open?1:0,Math.min(1,(dt||.1)*2.5));g.arm.rotation.z=g.k*1.35;}
  BOARDS.t=(BOARDS.t||0)-Math.max(dt,.016);if(BOARDS.t<0){BOARDS.t=.5;for(const B of BOARDS){if(Math.abs(B.q.x-px)>500||Math.abs(B.q.z0-pz)>500)continue;const n=nextBoat(B.q),b=BOATS.find(b=>b.open===B.q),to=QUAYS.find(q=>q!==B.q).name,s=b&&b.left>3?'NOW BOARDING · '+mmss(b.left-3):'Next boat  '+mmss(n);if(s===B.s)continue;B.s=s;
    const g=B.c.getContext('2d');g.fillStyle='#0b0f16';g.fillRect(0,0,512,256);g.fillStyle='#ffb347';g.font='900 34px Rubik, sans-serif';g.textAlign='left';g.textBaseline='middle';g.fillText('SELKIE FERRY',24,36);g.textAlign='right';g.fillStyle='#fff';g.font='700 34px Rubik, sans-serif';g.fillText(to,488,36);
    g.textAlign='center';g.fillStyle=b?'#7cf2a0':'#fff';g.font='900 128px Rubik, sans-serif';g.fillText(b?mmss(b.left-3):mmss(n),256,138);g.font='800 32px Rubik, sans-serif';g.fillStyle=b?'#7cf2a0':'#5fe3ff';g.fillText(b?'NOW BOARDING: leaves in':'NEXT FERRY IN',256,226);B.t.needsUpdate=true;}
    for(const b of BOATS){if(Math.abs(b.x-px)>300||Math.abs(b.z-pz)>300)continue;const go=b.open&&b.left>3,L1=b.open?b.open.name.toUpperCase():b.to.name.toUpperCase(),L2=b.open?(go?'Leaving in '+mmss(b.left-3):'Casting off'):'Arriving in '+mmss(b.left),s=L1+L2;if(s===b.sign.s)continue;b.sign.s=s;
      const g=b.sign.c.getContext('2d');g.fillStyle='#0b0f16';g.fillRect(0,0,768,160);g.textBaseline='middle';g.textAlign='center';g.fillStyle='#ffb347';g.font='900 58px Rubik, sans-serif';g.fillText(L1,384,46);g.fillStyle=go?'#7cf2a0':'#5fe3ff';g.font='800 62px Rubik, sans-serif';g.fillText(L2,384,114);b.sign.t.needsUpdate=true;}}
}
/* resting on the way over, when you're the only one keeping time */
const canNap=()=>{const i=aboard();return i>=0&&!BOATS[i].open&&BOATS[i].left>30&&(P.foot||P.v<.5)&&!([...COOP.peers.values()].some(awake));};
function nap(){if(!canNap())return false;const b=BOATS[aboard()],s=b.left-20;W.hour=(W.hour+s*.025)%24;if(P.job)P.job.left-=s;P.warm=Math.min(100,P.warm+s*.4);toast('You doze off to the engines','Nearly at '+b.to.name);return true;}
/* things to do aboard: tea at the counter, a rest on a bench, and the horn if the captain's not looking */
function ferrySpot(){if(!P.foot||AB.foot<0)return'';const b=BOATS[AB.foot],lx=FT.x-b.x,lz=FT.z-b.z,l=lvlOf((FT.y||0)-b.y);
  if(l===1&&lx>2.2&&lx<3.6&&lz>1.2&&lz<6.8)return'tea';if(l===2&&Math.abs(lx)<2.6&&lz<-1.2&&lz>-3)return'horn';
  if(SEAT_AT.some(([x,z,k])=>(k||1)===l&&Math.hypot(lx-x,lz-z)<1.6)||l===0&&lx*lz>0&&[15,24].some(z=>Math.hypot(Math.abs(lx)-boatHW(z)+1,Math.abs(lz)-z)<1.9))return canNap()&&!seatNear()?'rest':'';return'';}
function ferryUse(){const s=ferrySpot();if(s==='tea'){cafeMenu('The Galley Café');return true;}if(s==='horn'){const b=BOATS[AB.foot],now=performance.now();if(now-(b.hornAt||0)>5000){b.hornAt=now;sfxAt('ferry-horn',2.2,b.x,16,b.z);toast('BWAAAARP','"Oi, hands off," says the captain');}return true;}if(s==='rest')return nap();return false;}
function ferryPrompt(){return{tea:'E: Order at the counter',horn:'E: Sound the horn',rest:'E: Rest until '+(AB.foot>=0?BOATS[AB.foot].to.name:'')}[ferrySpot()]||'';}
/* ---- the sea is wet ---- */
const DRY={x:START.x,z:START.z,yaw:START.yaw,t:0};
/* standing at (x,z) with your feet at y: is the water over your knees? */
const deep=(x,z,y)=>{if(deckAt(x,z)!==null||onQuay(x,z))return false;const w=waterAt(x,z);return w!==null&&w-y>.55;};
const wet=(x,z,y)=>{const w=waterAt(x,z);return w!==null&&w>y-.1;};
/* ---- on the ferry: any bench. The boat's moving, so the seat is kept in the boat's space and put back in the world's as she goes ----
   While you're the only one awake, E in a seat rests till you're nearly there, as it did on your feet; walking gets you up */
const ferSat=()=>CINE.sit&&CINE.sit.fer;
/* the regulars who are always on that bench */
const FERREG=[[8.35,24],[-8.35,-15.6],[-6.2,4.25],[-6.9,6.25],[6.3,-4.25],[-5.6,-6.6]];
{const f=findSeats;findSeats=()=>{f();if(!P.foot||AB.foot<0)return;const b=BOATS[AB.foot];for(const[x,y,z,yaw,far]of FERSITS){if(Math.abs(b.x+x-FT.x)>6||Math.abs(b.z+z-FT.z)>6||FERREG.some(q=>Math.hypot(q[0]-x,q[1]-z)<.62))continue;SITS.list.push({x:b.x+x,y:b.y+y,z:b.z+z,yaw,far,open:true,fer:[AB.foot,x,y,z]});}};}
{const f=updateFerries;updateFerries=(dt,live)=>{f(dt,live);for(const q of SITS.list)if(q.fer){const b=BOATS[q.fer[0]];q.x=b.x+q.fer[1];q.y=b.y+q.fer[2];q.z=b.z+q.fer[3];}
  const s=ferSat();if(!s)return;const b=BOATS[s.k];CINE.sit.x=FT.x=b.x+s.x;CINE.sit.y=FT.y=b.y+s.y;CINE.sit.z=FT.z=b.z+s.z;CINE.sit.from=[b.x+s.u,b.z+s.v];};}
{const f=sitUse;sitUse=()=>{if(ferSat()&&canNap())return nap();const q=SITS.near,x=FT.x,z=FT.z,r=f();if(r&&q&&q.fer&&CINE.sit){const b=BOATS[q.fer[0]];CINE.sit.fer={k:q.fer[0],x:q.fer[1],y:q.fer[2],z:q.fer[3],u:x-b.x,v:z-b.z};}return r;};}
{const f=sitPrompt;sitPrompt=(pr,live)=>live&&ferSat()&&canNap()?'E: Rest until '+BOATS[CINE.sit.fer.k].to.name:f(pr,live);}
