/* ---------- light switches ----------
   One to a room, by the door, in every home and in your room at the Lantern; the open fires have an option of their own. What's off is kept for you and shared with whoever you're riding with,
   one at a time in turn, the same way as the radios (js/homeradio.js).
     LSW.on    by key, '<building>.<floor>.<which>': {f: 1 when it's off, n: how many times it's been touched}. Rooms count from 0, fires from 40, and floor 9 is the name by the door of a home
     swRoom    a level's rooms as boxes, before its mesh is built: finds each a place for a switch and draws it. swReady once the material's made
   homeMat and roomMat leave the lamps out by uOff, a box for each room that's dark (js/homes.js, js/buildings.js) */
const LSW={on:{},L:[],last:null,lt:0,sig:'',dark:new THREE.MeshBasicMaterial({color:0x26303a})};
try{const o=JSON.parse(localStorage.getItem('lm-lights')||'{}');for(const k in o)if(/^[a-z0-9]{1,14}\.\d\.\d{1,2}$/.test(k)&&Object.keys(LSW.on).length<120)LSW.on[k]={f:o[k]?1:0,n:1};}catch(_){}
const swOff=k=>!!(LSW.on[k]&&LSW.on[k].f);
function swFlip(k){const s=LSW.on[k]||(LSW.on[k]={f:0,n:0});s.f=s.f?0:1;s.n++;LSW.last=k;LSW.lt=performance.now();swKeep();swApply();return s.f;}
function swKeep(){try{const o={};for(const k in LSW.on)if(LSW.on[k].f)o[k]=1;localStorage.setItem('lm-lights',JSON.stringify(o));}catch(_){}}
/* a plate on the wall at x, z, facing (nx, nz) */
function swPlate(b,x,z,nx,nz){const rot=Math.atan2(nx,nz);b.at(x,0,z,rot);b.st(9);b.box(-.045,1.10,0,.045,1.235,.009,0xc9b27a,true);b.st(0);b.box(-.017,1.135,.009,.017,1.20,.017,0xf4efe2,true);b.box(-.017,1.166,.017,.017,1.20,.021,0xe2dccb,true);b.m=null;}
/* L: {rooms:[{x0,x1,z0,z1}], walls:[{ax,at,a,b,t,h}], lamps}. The first door each room has, on the side it opens from, an elbow away from the frame */
function swRoom(b,key,li,L){const S=L.sw=[],R=L.rooms||[],at=(x,z)=>R.findIndex(r=>!r.void&&x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1),has=R.map(r=>(L.lamps||[]).some(l=>l[0]>r.x0-.05&&l[0]<r.x1+.05&&l[2]>r.z0-.05&&l[2]<r.z1+.05));
  for(const pass of[0,1])for(const w of L.walls||[]){const T=w.t||(w.out?.3:.12),H=w.h||[];for(const h of H){if(h.k==='win'||h.k==='lift'||(h.y0||0)>.1||h.k==='glass'&&!h.leaf)continue;if(!pass&&!h.leaf)continue;for(const s of[-1,1]){const p=w.at+s*T/2;for(const u of[h.b+.21,h.a-.21]){const lx=w.ax==='x'?u:p+s*.12,lz=w.ax==='x'?p+s*.12:u,i=at(lx,lz);if(i<0||!has[i]||S.some(q=>q.i===i))continue;
        /* on the wall, not over another opening or round the corner */if(u<w.a+.09||u>w.b-.09||H.some(q=>q!==h&&u>q.a-.12&&u<q.b+.12)||(b.solids||[]).some(q=>lx>q[0]-.02&&lx<q[1]+.02&&lz>q[2]-.02&&lz<q[3]+.02))continue;
        const x=w.ax==='x'?u:p,z=w.ax==='x'?p:u;swPlate(b,x,z,w.ax==='x'?0:s,w.ax==='x'?s:0);S.push({i,x:w.ax==='x'?x:x+s*.05,z:w.ax==='x'?z+s*.05:z,key:key+'.'+li+'.'+i,box:R[i]});}}}}
  /* the top half of a room that goes up through two floors goes by the switch down below */if(li>0&&L.below)R.forEach((r,i)=>{if(!r.void)return;const x=(r.x0+r.x1)/2,z=(r.z0+r.z1)/2,j=L.below.findIndex(q=>x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1);if(j>=0)S.push({i,x:1e6,z:1e6,key:key+'.'+(li-1)+'.'+j,box:r});});
  return S;}
function swReady(L,mat,inner,key,li){const U=mat.uniforms;L.lit=U.uL.value.map(v=>v.w);L.swM=mat;L.fires=FIRES.filter(m=>inner&&m.parent===inner).map((m,j)=>({m,x:m.position.x,z:m.position.z,key:key+'.'+li+'.'+(40+j)}));L.pics=inner?inner.children.filter(m=>m.userData.pic):[];LSW.L.push(L);LSW.sig='';}
/* the Lantern's four rooms, once they're drawn */
addEventListener('load',()=>{swReady(HLIT,ROOM_MATS.hotel,null,'inn',0);INN&&INN.inner&&INN.inner.traverse(m=>{if(m.userData.pic)HLIT.pics.push(m);});});
/* leave the lamps on in what's lit, and off in what isn't */
function swApply(){for(const L of LSW.L){const U=L.swM.uniforms,off=(L.sw||[]).filter(s=>swOff(s.key)).slice(0,12);U.uOffN.value=off.length;off.forEach((s,i)=>U.uOff.value[i].set(s.box.x0-.07,s.box.x1+.07,s.box.z0-.07,s.box.z1+.07));
    for(const f of L.fires)f.m.visible=!swOff(f.key);
    U.uL.value.forEach((v,i)=>{const w=L.lit[i];if(!(w>0))return;const f=L.fires.find(f=>Math.hypot(f.x-v.x,f.z-v.z)<1.9&&v.y<1.6);v.w=(f?swOff(f.key):off.some(s=>v.x>s.box.x0-.05&&v.x<s.box.x1+.05&&v.z>s.box.z0-.05&&v.z<s.box.z1+.05))?1e-5:w;});
    /* the pictures on the walls make no light of their own */for(const m of L.pics||[]){const p=m.position;m.material.color.setScalar(off.some(s=>p.x>s.box.x0&&p.x<s.box.x1&&p.z>s.box.z0&&p.z<s.box.z1)?.16:1);}
    if(L.far){if(!L.farM)L.farM=L.far.material;L.far.material=L.sw&&L.sw.length&&off.length===L.sw.length?LSW.dark:L.farM;}}}
/* the rooms go by js/homes.js; this is for the look of them from outside, and for whatever your mate's switched */
function swTick(){const n=FX.night.value;LSW.dark.color.setRGB(lerp(.15,.035,n),lerp(.19,.04,n),lerp(.23,.06,n));const s=LSW.L.length+'|'+Object.keys(LSW.on).map(k=>k+LSW.on[k].f).join();if(s!==LSW.sig){LSW.sig=s;swApply();paintBoards();}}
function swState(){const K=Object.keys(LSW.on);if(!K.length)return null;const k=LSW.last&&performance.now()-LSW.lt<1500?LSW.last:K[LSW.q=((LSW.q||0)+1)%K.length];return[k,LSW.on[k].n,LSW.on[k].f];}
function swHeard(a){if(!Array.isArray(a)||typeof a[0]!=='string'||!/^[a-z0-9]{1,14}\.\d\.\d{1,2}$/.test(a[0])||!LSW.on[a[0]]&&Object.keys(LSW.on).length>=120)return;const n=Math.floor(num(a[1],0,1e6,0)),f=a[2]?1:0,s=LSW.on[a[0]]||(LSW.on[a[0]]={f:0,n:0});if(n>s.n||n===s.n&&f>s.f){s.n=n;s.f=f;swKeep();}}
const swName=h=>'nm'+h.k.replace(/[^a-z0-9]/g,'').slice(0,12)+'.9.0';
const swSay=s=>s.fire?swOff(s.key)?'E: Light the fire':'E: Put the fire out':swOff(s.key)?'E: Lights on':'E: Lights off';
function swUse(s){const f=swFlip(s.key);sfx(s.fire&&!f?'step-wood':'indicator-tick',.6);if(s.fire&&!f&&!told('swfire'))toast('Lit','First match. Nobody saw, but still');}
