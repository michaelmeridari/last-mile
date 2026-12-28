/* ---------- pictures in every home ----------
   Any picture hanging in a home is yours to change once the home's yours (or belongs to somebody you're riding with): stand in front of it, look at it, E. And every home has
   a set of three, hung by hpHang (js/homes.js calls it once a room's furnished) wherever there's a stretch of wall with nothing on it or against it.
     L.hang       what's hanging on a floor, in order: {m the mesh, w wide, x,y,z,ry, t what it came with, set: one of the three}
     HPX.M        what's been put in: 'home.floor.number' -> {id, v when, u the picture}. Kept in its own drawer of the browser, lm-frames, as they add up
     YFSET()      which pictures the two of you should be comparing just now (the talking's done in js/yurtpics.js) */
const HPX={M:new Map(),db:null,T:new Map(),t:0,W:512,H:358};
{let r=null;try{r=indexedDB.open('lm-frames',1);}catch(_){}
 if(r){r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>{HPX.db=r.result;const q=HPX.db.transaction('f').objectStore('f').getAll();q.onsuccess=()=>{for(const p of q.result)if(p&&typeof p.id==='string'&&yfOk(p.u)&&!HPX.M.has(p.id))HPX.M.set(p.id,{id:p.id,v:+p.v||0,u:p.u});HPX.t=0;};};}}
const hpKey=(B,lv,i)=>B.k+'.'+lv+'.'+i,hpGet=k=>HPX.M.get(k)||{v:0,u:''};
/* what's in a frame: a sheet of its own the first time you put something in it, and the picture it came with again when you take that out */
function hpShow(B,lv,i){const q=B.levels[lv].hang[i],k=hpKey(B,lv,i),s=hpGet(k),M=q.m.material;if(q.v===s.v)return;q.v=s.v;if(!s.u){M.map=q.t;M.needsUpdate=true;return;}
  let t=HPX.T.get(k);if(!t){const c=document.createElement('canvas');c.width=HPX.W;c.height=HPX.H;t=new THREE.CanvasTexture(c);t.anisotropy=8;HPX.T.set(k,t);}
  const m=new Image();m.onload=()=>{if(hpGet(k)!==s)return;t.image.getContext('2d').drawImage(m,0,0,HPX.W,HPX.H);t.needsUpdate=true;M.map=t;M.needsUpdate=true;};m.src=s.u;}
function hpPut(k,u,v){const s={id:k,v:v||Math.max(Math.round(Date.now()/1000),hpGet(k).v+1),u};HPX.M.set(k,s);HPX.t=0;try{HPX.db.transaction('f','readwrite').objectStore('f').put(s);}catch(_){toast('It won\'t keep','This browser won\'t hold on to pictures. It\'ll be there until you close the game');}}
{const f=updateHomes;updateHomes=function(dt,live){f(dt,live);if((HPX.t-=dt)>0)return;HPX.t=1;const x=bodyX(),z=bodyZ();for(const B of HBLD)if(Math.abs(B.x-x)<130&&Math.abs(B.z-z)<130)B.levels.forEach((L,lv)=>{if(L.hang&&L.ok)for(let i=0;i<L.hang.length;i++)if((L.hang[i].v||0)!==hpGet(hpKey(B,lv,i)).v)hpShow(B,lv,i);});};}
/* the one you're looking at, if it's yours to change */
function hpSee(B,L,h,see){if(!L.hang||!L.hang.length||!homeOurs(h||L.home||B.levels[0].home||{})||FT.pitch<-.42)return;const[lx,lz]=toLocal(B,FT.x,FT.z),fx=-Math.sin(FT.yaw),fz=-Math.cos(FT.yaw),u=fx*B.rx+fz*B.rz,v=fx*B.ox+fz*B.oz;let b=null,bd=1.9;
  L.hang.forEach((q,i)=>{const dx=q.x-lx,dz=q.z-lz,d=Math.hypot(dx,dz);if(d<bd&&d>.1&&(dx*u+dz*v)/d>.90&&-(dx*Math.sin(q.ry)+dz*Math.cos(q.ry))>.15){bd=d;b=i;}});
  if(b===null)return;const q=L.hang[b],lv=B.levels.indexOf(L);see(B,'nv',lx+u*Math.max(.1,bd-.55),lz+v*Math.max(.1,bd-.55),2,{nv:{p:q.set?'E: Change the pictures':'E: Change the picture',f:()=>hpMenu(B,lv,b)}});}
function hpMenu(B,lv,i){const P_=B.levels[lv].hang;/* side by side, or up and down */const up=P_.filter(q=>q.set&&Math.abs(q.y-1.62)<.05).length<3;if(!P_[i].set){yfAsk(hpFrame(B,lv,i,'The picture'));return;}const N=up?['The top one','The middle one','The bottom one']:['The left one','The middle one','The right one'],S=[];P_.forEach((q,k)=>{if(q.set)S.push(k);});
  const pic=k=>{const s=hpGet(hpKey(B,lv,k));return s.u?'url('+s.u+') center/cover':'#c8a868';};openMenu('Pictures',[...S.map((k,j)=>({label:N[j],sub:hpGet(hpKey(B,lv,k)).u?'One of yours':'The picture it came with',pic:pic(k),act:()=>yfAsk(hpFrame(B,lv,k,N[j],()=>hpMenu(B,lv,i)))})),{label:'Leave them be',sub:'They\'re nearly straight',act:closeBoard}]);}
const hpFrame=(B,lv,i,n,back)=>{const k=hpKey(B,lv,i);return{n,size:[HPX.W,HPX.H],u:()=>hpGet(k).u,put:(u,v)=>hpPut(k,u,v),back};};
