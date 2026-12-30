/* ---------- the Fen Canal in Aldbury: from the river up a stair of locks and along to a basin ----------
   Kept out of the rivers' list, which only go downhill evenly.
   reach k lies between C.gates[k-1] and C.gates[k] (metres along); its water's at C.lev[k].
   canalAt(x,z) {d,s}: how far from its middle, how far along    canalLev(s) the water    canalPathH(s) the towpath   js/aldbury.js has its walls, gates and boats */
const CANAL=(()=>{const w=MAPDATA.water.find(w=>w.type==='canal');if(!w)return null;const L=w.line.map(WP),pts=[];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/8));for(let k=i>1?1:0;k<=n;k++)pts.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)]);}
  let s=0;pts.forEach((p,i)=>{if(i)s+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);p.s=s;});
  const rv=riverAt(...pts[0]),low=rv?rv.r.lev[rv.i]:15,top=rawH(...pts[pts.length-1])-1.5,N=5,s0=235,LEN=95,gates=[],lev=[low];for(let k=0;k<=N;k++)gates.push(s0+k*LEN);for(let k=1;k<=N+1;k++)lev.push(low+(top-low)*k/(N+1));
  const b=w.basin,B=[...WP(b),b[2]*1000,b[3]*1000];
  return{name:w.name,pts,len:s,hw:7,gates,lev,low,top,basin:{x:B[0],z:B[1],hw:B[2],hd:B[3]}};})();
const canalReach=s=>{let k=0;while(k<CANAL.gates.length&&s>=CANAL.gates[k])k++;return k;};
/* the nearest spot on it: {d, s}. The basin's inside is d<0 */
const _cg=new Map();if(CANAL)CANAL.pts.forEach((p,i)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=(Math.floor(p[0]/60)+a)+','+(Math.floor(p[1]/60)+b);let l=_cg.get(k);if(!l)_cg.set(k,l=new Set());l.add(i);}});
function canalAt(x,z){if(!CANAL)return null;const B=CANAL.basin,bd=Math.max(Math.abs(x-B.x)-B.hw,Math.abs(z-B.z)-B.hd);let r=bd<40?{d:bd+CANAL.hw,s:CANAL.len,basin:true}:null;
  const l=_cg.get(Math.floor(x/60)+','+Math.floor(z/60));if(l)for(const i of l){if(!i)continue;const a=CANAL.pts[i-1],b=CANAL.pts[i],q=segDist(x,z,a,b);if(!r||q.d<r.d)r={d:q.d,s:lerp(a.s,b.s,q.t),i,t:q.t};}return r;}
const canalD=(x,z)=>{const c=canalAt(x,z);return c?c.d:1e9;};
const canalLev=s=>CANAL.lev[canalReach(s)];
/* the towpath beside it: level along each reach, a ramp up to the top of each gate just before you get to it */
function canalPathH(s){const G=CANAL.gates,k=canalReach(s),h=j=>CANAL.lev[j]+1.05;return k<G.length&&s>G[k]-30?lerp(h(k),h(k+1),smooth(G[k]-30,G[k]-3,s)):h(k);}
/* the ground round it: a bed, a path to 4 m from the edge, and then back to whatever was there. A square of ground is 12.5 m, far too big for that, so tileH holds those well
   down for 30 m either side, and what's between is a mesh of its own (js/aldwater.js), out to CANAL.out */
if(CANAL){CANAL.out=52;const near=(x,z)=>x>15400&&x<16420&&z>-7920&&z<-5200;
  const g0=groundH;groundH=function(x,z){const h=g0(x,z);if(!near(x,z))return h;const c=canalAt(x,z);if(!c||c.d>44)return h;const w=CANAL.hw;if(c.d<w)return Math.min(h,canalLev(c.s)-2.6);
    const rv=riverAt(x,z),wr=rv?smooth(rv.r.hw+4,rv.r.hw+24,rv.d):1,p=canalPathH(c.s),f=roadFlatten&&roadFlatten(x,z),k=(f&&!f.tunnel?1-f.w*smooth(w,w+3,c.d):1)*wr;return lerp(h,lerp(p,h,smooth(w+4.2,w+36,c.d)),k);};
  const t0=tileH;tileH=function(x,z,res){const h=t0(x,z,res);if(!near(x,z))return h;const c=canalAt(x,z);return c&&c.d<30?h-3.4*smooth(30,25,c.d):h;};
  const w0=waterLevelAt,a0=waterAt,wl=(x,z)=>{const c=x>15400&&x<16420&&z>-7920&&z<-5240?canalAt(x,z):null;return c&&c.d<CANAL.hw?canalLev(c.s):null;};
  waterLevelAt=function(x,z){const r=w0(x,z);return r===null?wl(x,z):r;};waterAt=function(x,z){const r=a0(x,z);return r===null?wl(x,z):r;};}

/* what the maps draw as water: the rivers, and the canal with its basin */
const WATERLINES=CANAL?RIVERS.concat([{name:CANAL.name,pts:CANAL.pts,hw:CANAL.hw+2},{name:'',pts:[[CANAL.basin.x-CANAL.basin.hw+CANAL.basin.hd,CANAL.basin.z],[CANAL.basin.x,CANAL.basin.z],[CANAL.basin.x,CANAL.basin.z],[CANAL.basin.x,CANAL.basin.z],[CANAL.basin.x+CANAL.basin.hw-CANAL.basin.hd,CANAL.basin.z]],hw:CANAL.basin.hd}]):RIVERS;
