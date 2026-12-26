/* ---------- the big squares: where they are ----------
   One in the biggest town of each country, for whatever the time of year brings (js/seasons.js). This is the light half, always loaded: the list, the
   level ground under the two that had to be made (Varnholt, Tavrin), and how high you're standing. What stands on them is js/squares.js.
   Like the rest areas it comes after every plot, throws no dice and only adds to PADS, YARDS and the plots that are taken, so nothing else has moved.
     SQUARES      {k,name,land,town,x,z,th,hw,hd,made,Y,paths,floors}
     SQS.loc(S,x,z)  the world in the square's own space: x across it, z towards the way in, y 0 the paving    SQS.W(S,x,z)  and back
     SQS.at(x,z)     the square you're on, or null
   made: we lay the paving; level: only the ground under it; the others are on paving that was there already. */
const SQUARES=[
  {k:'ald',name:'Market Square',land:'aldmoor',town:'Aldbury',x:17243,z:-6893,th:-Math.PI/2,hw:34,hd:26,paved:1},
  {k:'var',name:'Lindenplatz',land:'norvale',town:'Varnholt',x:21229,z:-25104,th:.6986,hw:34,hd:25,made:1,h:78.3,paths:[[[-15,24.9],[-15,27],[-15.8,29.6],[-17.6,31.4],[-20.4,32.3],[-40,31.6],[-55,32.4],[-63,35],[-69,39.4],[-73.4,46],[-75.6,55],[-76.5,64.4]]]},
  {k:'por',name:'Piazza Santa Marina',land:'dalmalio',town:'Portamare',x:38400,z:-7674,th:0,hw:44,hd:36},
  {k:'hal',name:'The Stump Market',land:'tortanya',town:'Halumeca',x:-3411,z:-9051,th:0,hw:29,hd:13,level:1,h:76.72},
  {k:'tav',name:'Three Roads Green',land:'altanuur',town:'Tavrin',x:37042,z:-27082,th:0,hw:34,hd:25,made:1,h:1013.6,paths:[[[0,24],[0,40],[1,67]]]},
  {k:'lan',name:'The Waiting Court',land:'yunhai',town:'Lanshu',x:67063,z:-28624,th:-Math.PI/2,hw:34,hd:26}].filter(S=>S.land==='aldmoor'||LANDS[S.land]);
const SQS={C:new Map(),K:64,key:(a,b)=>(a+2000)*8192+b+4096,PW:3.6,
  loc(S,x,z){const dx=x-S.x,dz=z-S.z,c=Math.cos(S.th),s=Math.sin(S.th);return[dx*c-dz*s,dx*s+dz*c];},
  W(S,x,z){const c=Math.cos(S.th),s=Math.sin(S.th);return[S.x+x*c+z*s,S.z-x*s+z*c];},
  near(x,z){return SQS.C.get(SQS.key(Math.floor(x/SQS.K),Math.floor(z/SQS.K)))||null;},
  at(x,z){const S=SQS.near(x,z);if(!S)return null;const[a,b]=SQS.loc(S,x,z);return Math.abs(a)<S.hw&&Math.abs(b)<S.hd?S:null;},
  /* the paved way in: how far along the nearest leg, how far off its middle, how high */
  path(S,a,b){let r=null;for(const P_ of S.paths||[])for(let i=1;i<P_.length;i++){const p=P_[i-1],q=P_[i],dx=q[0]-p[0],dz=q[1]-p[1],t=clamp(((a-p[0])*dx+(b-p[1])*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(a-p[0]-dx*t,b-p[1]-dz*t);if(!r||d<r.d)r={d,y:lerp(p[2],q[2],t)};}return r;},
  /* what you stand on: a floor or a step, our own paving. null: nothing of ours */
  h(x,z){const S=SQS.near(x,z);if(!S||S.Y===undefined)return null;const[a,b]=SQS.loc(S,x,z);
    for(const f of S.floors)if(f.r?Math.hypot(a-f.x,b-f.z)<f.r:Math.abs(a-f.x)<f.hw&&Math.abs(b-f.z)<f.hd)return S.Y+f.y;
    if(!S.made&&!S.paved)return null;if(Math.abs(a)<S.hw&&Math.abs(b)<S.hd)return S.Y;const p=SQS.path(S,a,b);return p&&p.d<SQS.PW?p.y:null;}};
for(const S of SQUARES){S.floors=[];const R=S.made?110:Math.hypot(S.hw,S.hd)+8;
  for(let a=Math.floor((S.x-R)/SQS.K);a<=Math.floor((S.x+R)/SQS.K);a++)for(let b=Math.floor((S.z-R)/SQS.K);b<=Math.floor((S.z+R)/SQS.K);b++)if(!SQS.C.has(SQS.key(a,b)))SQS.C.set(SQS.key(a,b),S);
  if(!S.made&&!S.level)continue;S.Y=S.h;
  /* level ground, a round pad at a time, and nobody's tree in the middle of it */
  for(let u=-S.hw+4;u<=S.hw-3;u+=13)for(let v=-S.hd+4;v<=S.hd-3;v+=8.4){const[x,z]=SQS.W(S,u,v);addPad(x,z,9.5,S.Y-(S.made?.2:0));YARDS.push({x,z,r:3,rest:1});plotTake(x,z,10);}
  for(const P_ of S.paths||[]){const e=P_[P_.length-1],[ex,ez]=SQS.W(S,...e),r=roadAt(ex,ez),y1=r&&r.d<16?r.y+.1:S.Y;let L=0;const at=P_.map((p,i)=>i?L+=Math.hypot(p[0]-P_[i-1][0],p[1]-P_[i-1][1]):0);P_.forEach((p,i)=>p[2]=lerp(S.Y,y1,at[i]/L));
    for(let i=1;i<P_.length;i++){const p=P_[i-1],q=P_[i],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/5);for(let k=i>1?1:0;k<=n;k++){const t=k/n,[x,z]=SQS.W(S,lerp(p[0],q[0],t),lerp(p[1],q[1],t)),o=roadAt(x,z);if(o&&o.d<o.r.half+3)continue;addPad(x,z,4.6,lerp(p[2],q[2],t)-.2);YARDS.push({x,z,r:1,rest:1});plotTake(x,z,5);}}}}
/* the middle of Aldbury is paved right over the river. The paving holds you up there too, instead of letting you through into the water */
const SQOVER=PADS.filter(p=>p.square).map((p,i)=>({x:p.x,z:p.z,r:p.r,y:p.h+.07,P:PEDS[i]}));
for(const S of SQUARES)if(S.paved)S.Y=(SQOVER.find(q=>Math.hypot(q.x-S.x,q.z-S.z)<q.r)||{y:30.45}).y;
function sqOver(x,z){for(const q of SQOVER)if(Math.abs(x-q.x)<q.r&&Math.abs(z-q.z)<q.r&&inPoly(x,z,q.P)&&groundH(x,z)<q.y-.4)return q.y;return null;}
/* where it's a hand's breadth over the ground (Fenmoor, round its shops) you walk on it too, not in it up to the shins; and a shop standing on it has its floor on top, or the slabs come up through the boards */
function sqPaved(x,z,h){for(const q of SQOVER)if(Math.abs(x-q.x)<q.r&&Math.abs(z-q.z)<q.r&&h<q.y-.10&&h>q.y-.45&&inPoly(x,z,q.P)){const r=roadAt(x,z,q.y);if(!r||r.d>r.r.half)return q.y;}return null;}
{const f=surfaceH;surfaceH=function(x,z,y){const h=f(x,z,y),q=y===undefined||Math.abs(y-h)<3?sqPaved(x,z,h):null;return q===null?h:q;};}
function sqFloor(r){if(r.y===undefined)return;for(const q of SQOVER)if(r.y<q.y+.035&&r.y>q.y-.45&&inPoly(r.x,r.z,q.P)){r.y=q.y+.04;/* clear of the kerbstones as well */return;}}
/* as a court (towns.js), so horses and bikes take it for a road */
{const c0=courtAt;courtAt=(x,z)=>{if(SQS.near(x,z)){const h=SQS.h(x,z);if(h!==null){const r=roadAt(x,z);if(!r||r.d>r.r.half+(SQS.at(x,z)?0:.2))return{kind:'square',s:{y:h-.07}};}}const c=c0?c0(x,z):null;if(c)return c;const y=sqOver(x,z);return y===null?null:{kind:'square',s:{y:y-.07}};};}
/* the verge and the ploughed snow beside a road give way to the path */
{const cut=(x,z,h)=>{const S=SQS.near(x,z);if(!S||!S.made)return h;const[a,b]=SQS.loc(S,x,z);if(Math.abs(a)<S.hw+1&&Math.abs(b)<S.hd+1)return Math.min(h,S.Y-.18);const p=SQS.path(S,a,b);return p&&p.d<SQS.PW+1?Math.min(h,p.y-.18):h;};
 const n0=nvGround;nvGround=function(x,z,m){return cut(x,z,n0(x,z,m));};for(const L of LANDX)if(L.ground&&SQUARES.some(S=>S.made&&S.land===L.k)){const g0=L.ground;L.ground=(x,z,m)=>cut(x,z,g0(x,z,m));}}
