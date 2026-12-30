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
/* the towpath beside it: level along each reach, a ramp up beside each gate */
function canalPathH(s){const G=CANAL.gates,k=canalReach(s),h=j=>CANAL.lev[j]+1.05;if(k>0&&s<G[k-1]+22)return lerp(h(k-1),h(k),smooth(G[k-1]-6,G[k-1]+22,s));if(k<G.length&&s>G[k]-6)return lerp(h(k),h(k+1),smooth(G[k]-6,G[k]+22,s));return h(k);}
/* the ground round it: held down under the water and the walls, level with the path beside them, and then back to whatever was there. Its own mesh has the walls and the paths (js/aldbury.js) */
if(CANAL){const g0=groundH;groundH=function(x,z){const h=g0(x,z);if(x<15400||x>16420||z<-7920||z>-5240)return h;const c=canalAt(x,z);if(!c||c.d>46)return h;const rv=riverAt(x,z),wr=rv?smooth(rv.r.hw+2,rv.r.hw+20,rv.d):1;
    const p=canalPathH(c.s),w=CANAL.hw,b=c.d<w+5.2?canalLev(c.s)-2.6:lerp(p-.30,h,smooth(w+12,w+38,c.d));const q=c.d<w+5.2?b:c.d<w+7?lerp(b,p-.3,(c.d-w-5.2)/1.8):b;
    const f=roadFlatten&&roadFlatten(x,z);if(f&&!f.tunnel&&f.w>.02)return Math.min(h,Math.max(q,lerp(q,h,c.d<w+6?0:f.w)));return lerp(h,q,wr);};
  const w0=waterLevelAt,a0=waterAt,wl=(x,z)=>{const c=x>15400&&x<16420&&z>-7920&&z<-5240?canalAt(x,z):null;return c&&c.d<CANAL.hw?canalLev(c.s):null;};
  waterLevelAt=function(x,z){const r=w0(x,z);return r===null?wl(x,z):r;};waterAt=function(x,z){const r=a0(x,z);return r===null?wl(x,z):r;};}

