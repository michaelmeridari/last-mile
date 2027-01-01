// Every road, lane and path there is, looked at the way somebody walking it would: does it hang in the air, is it under the ground or under water, does it stop in the middle of nowhere or a few
// steps short of what it was going to, is it too steep, does something stand on it. No pictures, and nothing's ridden (that's robot.cjs, which can't do footpaths).
//   THREE_JS=/path/to/three.min.js node tools/check/paths.cjs all                   every country (a few minutes)
//   ... paths.cjs aldmoor | norvale | dalmalio | tortanya | altanuur | yunhai | ...  one of them
//   ... paths.cjs yunhai feet                                                        only what's walked: paths, trails, steps, stone streets
//   ... paths.cjs road "Pilgrims' Path"                                              one, by name
//   TOP=200 more lines of each sort. JSON=1 the lot, for a machine
// What it says: buried (the ground as it's drawn comes up through it), hangs (the ground beside it is that far down, and it isn't a bridge), under water, short of (an end that stops a little way
// before a road it's plainly heading for), nowhere (an end with nothing at it at all), steep, blocked (something solid in the middle of it), sheer (a jump in the height of it)
console.warn=console.error=()=>{};const N=require('./page.cjs'),err=N.load();if(err.length){console.log('did not load:\n'+err.join('\n'));process.exit(1);}
Object.assign(N.g,{WHAT:process.argv[2]||'all',WHICH:process.argv[3]||'',TOPN:+process.env.TOP||14,ASJSON:!!process.env.JSON,say:s=>console.log(s)});
N.ev(`(()=>{
const FEET=new Set(['trail','yupath','alpath','yustair','plank','promenade','pedestrian','yustone','track']),R1=v=>Math.round(v*10)/10;
/* what's put up later: decks, bridges and steps are made by the same jobs that draw them */
let bad=0;for(const k in LANDS)LANDS[k].on=true;for(let k=0;LSTEP.length&&k<2e4;k++){const s=LSTEP.shift();if(WHAT!=='all'&&WHAT!=='road'&&s.land&&s.land!==WHAT){if(s.x===undefined)LANDS[s.land].left--;continue;}try{stepRun(s,true);}catch(e){bad++;s.after=[];}}
/* and whatever goes up as you come near */const done=new Set(),made=new Set(),RG_=new Map();for(const p of ROADP){const k=Math.floor(p.x/400)+','+Math.floor(p.z/400);(RG_.get(k)||RG_.set(k,[]).get(k)).push(p);}
const put=(x,z)=>{const a=Math.floor(x/TILE),b=Math.floor(z/TILE);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const k=i+','+j;if(done.has(k))continue;const dx=Math.max(i*TILE-x,0,x-(i+1)*TILE),dz=Math.max(j*TILE-z,0,z-(j+1)*TILE);if(Math.hypot(dx,dz)>40)continue;done.add(k);for(const H of TILE_HOOKS){try{const o=H.build(i,j);if(o&&typeof o.next==='function')while(!o.next().done);}catch(e){bad++;}}}
  const c=Math.floor(x/400),d=Math.floor(z/400);for(let i=c-1;i<=c+1;i++)for(let j=d-1;j<=d+1;j++)for(const p of RG_.get(i+','+j)||[]){if(made.has(p)||Math.hypot(p.x-x,p.z-z)>p.r+60)continue;made.add(p);try{p.make();}catch(e){bad++;}}};
/* where roads begin and end, ropes and tunnels too: one that's in two pieces for a bridge or a tunnel isn't broken */const SPOTS=[];for(const S of[typeof YUSITES!=='undefined'&&YUSITES,typeof TTSITES!=='undefined'&&TTSITES,typeof ALSITES!=='undefined'&&ALSITES,typeof DMSITES!=='undefined'&&DMSITES,typeof NVSITES!=='undefined'&&NVSITES,typeof PLACES!=='undefined'&&PLACES,typeof LOCS!=='undefined'&&LOCS,typeof HOMES!=='undefined'&&HOMES.map(h=>DMHOUSE[h.b]),typeof TR!=='undefined'&&TR.spots])if(S)for(const q of Object.values(S))if(q&&isFinite(q.x)&&isFinite(q.z))SPOTS.push([q.x,q.z,Math.max(q.hw||0,q.hd||0,q.R||0)]);const ENDS=[];for(const r of ROADS)for(const e of[0,r.n-1])ENDS.push([r,r.pts[e].x,r.pts[e].z]);
const L=ROADS.filter(r=>{if(r.rope||r.closed||r.len<8||['ferry','pad','ring'].includes(r.cls))return false;const p=r.pts[r.n>>1];if(WHAT==='road')return r.name===WHICH;if(WHICH==='feet'&&!FEET.has(r.cls))return false;return WHAT==='all'||landOf(p.x,p.z)===WHAT;});
/* the ground as it's drawn: squares of 12.5 m, 6.25 where the country says so, two triangles each */
const HC=new Map(),hat=(i,j,s)=>{const k=i+','+j+','+s;let v=HC.get(k);if(v===undefined)HC.set(k,v=tileH(i*s,j*s,s));return v;};
const drawn=(x,z)=>{const s=LANDX.length&&(landX(x,z)||0).fine?6.25:12.5,u=x/s,v=z/s,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return a+b<1?hat(i,j,s)+(hat(i+1,j,s)-hat(i,j,s))*a+(hat(i,j+1,s)-hat(i,j,s))*b:hat(i+1,j+1,s)+(hat(i,j+1,s)-hat(i+1,j+1,s))*(1-a)+(hat(i+1,j,s)-hat(i+1,j+1,s))*(1-b);};
const out=[],note=(what,r,x,z,v,say)=>{const o=out.find(o=>o.what===what&&(o.r===r||o.r.name===r.name&&r.cls==='deck')&&Math.hypot(o.x-x,o.z-z)<40);if(o){o.n++;if(Math.abs(v)>Math.abs(o.v)){o.v=v;o.x=x;o.z=z;o.say=say;}return;}out.push({what,r,x,z,v,say,n:1});};
const near=(x,z,m,self,y)=>{let b=null;const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return null;for(let k=0;k<l.length;k+=2){const o=l[k];if(o===self||o.rope)continue;const i=l[k+1],a=o.pts[i-1],c=o.pts[i],q=segDist(x,z,[a.x,a.z],[c.x,c.z]);if(q.d-o.half<m&&Math.abs(lerp(a.y,c.y,q.t)-y)<4&&(!b||q.d-o.half<b.d))b={o,d:q.d-o.half,x:lerp(a.x,c.x,q.t),z:lerp(a.z,c.z,q.t),y:lerp(a.y,c.y,q.t)};}return b;};
/* and these have been looked at: they're meant to give out (0 the near end, 1 the far one) */const MEANT=new Set(['Not on the map0','Not on the map1','Gathering Track1','The Round0','The Round1','Driftwood Lane1','Pilgrims\\' Path1','Quiet Way1']);let km=0;
for(const r of L){km+=r.len/1000;const st=r.stub||[0,r.n-1],i0=Math.ceil(st[0]),i1=Math.floor(st[1]);
 for(let i=Math.max(1,i0);i<=i1;i++){const a=r.pts[i-1],b=r.pts[i],l=Math.hypot(b.x-a.x,b.z-a.z),m=Math.max(1,Math.ceil(l/3));
  if(l>.2){const g=(b.y-a.y)/l;if(Math.abs(g)>.6&&r.cls!=='yustair')note('sheer',r,b.x,b.z,g,R1(b.y-a.y)+' m in '+R1(l));else if(Math.abs(g)>(FEET.has(r.cls)?.42:.25)&&r.cls!=='yustair')note('steep',r,b.x,b.z,g,Math.round(g*100)+'%');}
  if(b.br||b.tun||a.br||a.tun||r.tunnel||r.cls==='bridge'||r.cls==='yustair'||r.cls==='plank')continue;
  for(let k=0;k<m;k++){const t=k/m,x=lerp(a.x,b.x,t),z=lerp(a.z,b.z,t),y=lerp(a.y,b.y,t),nx=-lerp(a.tz,b.tz,t),nz=lerp(a.tx,b.tx,t);
   for(const o of[-.85,0,.85]){const X=x+nx*o*r.half,Z=z+nz*o*r.half;const h=drawn(X,Z)-y;if(h>.12)note('buried',r,X,Z,h,R1(h)+' m under');}
   {const w=waterAt(x,z);if(w!==null&&w!==undefined&&w>y+(['trail','yupath','alpath'].includes(r.cls)?.3/* a stream you wade: over your ankles */:.05))note('under water',r,x,z,w-y,R1(w-y)+' m deep');}
   if(!['motorway','dual','slip','a','roundabout'].includes(r.cls))for(const s of[-1,1]){let w=0;for(const e of[.6,1.6,3]){const X=x+nx*s*(r.half+e),Z=z+nz*s*(r.half+e);if(near(X,Z,1.2,r,y)||deckAt&&deckAt(X,Z,y)!==null){w=0;break;}w=Math.min(w,groundH(X,Z)-y+(e>2?1.1:e>1?.55:0));}if(w<-1.2/* a small wall holds it up to there */&&!(typeof yuCutAt==='function'&&landOf(x,z)==='yunhai'&&yuCutAt(x+nx*s*(r.half+3),z+nz*s*(r.half+3))<4)/* a quay */){const X=x+nx*s*(r.half+.6),Z=z+nz*s*(r.half+.6);if(waterAt(X,Z)===null)note('hangs',r,X,Z,w,R1(w)+' m beside it');}}
   if(FEET.has(r.cls)&&k===0){if(i%4===1)put(x,z);const c=collideWorld(x,z,.3,y+.1);if(c.hit&&Math.hypot(c.x-x,c.z-z)>.05)note('blocked',r,x,z,Math.hypot(c.x-x,c.z-z),'');}}}
 /* the ends. A street in a town may stop at a wall or a hedge */if(['roundabout','slip','link','street'].includes(r.cls))continue;
 for(const e of[0,1]){if(r.stub&&Math.abs(r.stub[e]-(e?r.n-1:0))>.01)continue;const p=r.pts[e?r.n-1:0],hx=p.tx*(e?1:-1),hz=p.tz*(e?1:-1);let ok=false;
  if(ENDS.some(q=>q[0]!==r&&Math.hypot(q[1]-p.x,q[2]-p.z)<4))continue;put(p.x,p.z);
  const q=near(p.x,p.z,40,r,p.y);if(q&&q.d<.9)continue;for(const u of[1.5,3.5,6])if(deckAt&&deckAt(p.x+hx*u,p.z+hz*u,p.y+1.5)!==null)ok=true;if(ok)continue;
  /* something to arrive at: a house, a shop, a yard, a jetty, a boat, the edge of the map */
  for(let u=2;u<34&&!ok;u+=2)for(const w of[-9,-4,0,4,9]){const c=collideWorld(p.x+hx*u-hz*w,p.z+hz*u+hx*w,.6,p.y+.6);if(c.hit&&!c.jmp){ok=true;break;}}
  if(q&&q.d<16&&((q.x-p.x)*hx+(q.z-p.z)*hz)/(Math.hypot(q.x-p.x,q.z-p.z)||1)>.5){note('short of',r,p.x,p.z,q.d,R1(q.d)+' m short of '+q.o.name);continue;}
  if(!ok)ok=SPOTS.some(q=>Math.hypot(q[0]-p.x,q[1]-p.z)<q[2]+45);if(!ok)for(let u=3;u<30&&!ok;u+=3)for(let a=0;a<6.28;a+=.5){const c=collideWorld(p.x+Math.cos(a)*u,p.z+Math.sin(a)*u,.8,p.y+.6);if(c.hit&&!c.jmp){ok=true;break;}}
  if(!ok&&!MEANT.has(r.name+e))note('nowhere',r,p.x,p.z,q?q.d:99,(q?R1(q.d)+' m from '+q.o.name:'nothing within 40 m')+(e?', far end':', near end'));}
}
/* boardwalks and steps, which aren't roads: the hill mustn't come up through them */if(typeof YVDG!=='undefined'&&(WHAT==='all'||WHAT==='yunhai')&&!WHICH){const S=new Set();for(const l of YVDG.values())for(const d of l)S.add(d);let n=0;for(const d of S){n++;for(const t of[.1,.35,.6,.9]){const x=lerp(d.a[0],d.b[0],t),z=lerp(d.a[2],d.b[2],t),h=Math.max(groundH(x,z),drawn(x,z))-lerp(d.a[1],d.b[1],t);if(h>.12&&h<6)note('buried',{name:'a boardwalk',cls:'deck'},x,z,h,R1(h)+' m under');}}say(n+' lengths of boardwalk and floor as well');}
if(ASJSON){say(JSON.stringify(out.map(o=>({what:o.what,name:o.r.name,cls:o.r.cls,x:Math.round(o.x),z:Math.round(o.z),v:R1(o.v),n:o.n}))));return;}
say(L.length+' roads and paths, '+Math.round(km)+' km, '+out.length+' places to look at'+(bad?' ('+bad+' jobs need a screen)':''));
const by={};for(const o of out)(by[o.what]=by[o.what]||[]).push(o);for(const k of['nowhere','short of','buried','under water','hangs','blocked','sheer','steep']){const l=by[k];if(!l)continue;l.sort((a,b)=>k==='nowhere'||k==='short of'?b.v-a.v:Math.abs(b.v)-Math.abs(a.v));say('\\n'+k+': '+l.length);for(const o of l.slice(0,TOPN))say('   '+Math.round(o.x)+', '+Math.round(o.z)+'  '+landOf(o.x,o.z)+'  '+o.r.name+' ('+o.r.cls+')  '+o.say+(o.n>1?'  x'+o.n:''));}
})()`,'paths');process.exit(0);
