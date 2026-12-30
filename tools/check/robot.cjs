// The robot rider: rides every road there is, both ways, on the game's own bike (its sums are taken out of js/main.js as they stand), keeping left and to the limit, and
// writes down where it bumps into something, gets stuck, falls in the water, leaves the road or drops off a step. No traffic, no pictures.
//   THREE_JS=/path/to/three.min.js node tools/check/robot.cjs aldbury                          the city's streets
//   ... robot.cjs aldmoor | norvale | dalmalio | tortanya | altanuur | yunhai | all             a country, or the lot (minutes)
//   ... robot.cjs road "Fen Walk"                                                             one road by name
//   FAST=1.4 rides at 1.4 times the limit. ONE=1 only one way. Trees, fences and barriers are put up as it goes, as they are in the game
// It has a visa for everywhere, so every officer waves it through and it rides from one country into the next. NOPAPERS=1 leaves the visa at home: it should then get stuck at
// x -4, 29996 and z -19993, on K3 and N5 and at the great gate of Yunhai (Y1), which are the borders doing their job
console.warn=console.error=()=>{};const fs=require('fs'),path=require('path'),N=require('./page.cjs'),err=N.load();if(err.length){console.log('did not load:\n'+err.join('\n'));process.exit(1);}
const src=fs.readFileSync(path.join(process.env.ROOT||path.join(__dirname,'../..'),'js/main.js'),'utf8'),A=src.indexOf('  const RD=nvRoad()'),B=src.indexOf('  /* bike physics */'),C=src.indexOf('  /* follow the ground and the roads (decks'),D=src.indexOf('Math.min(1,(dt||.016)*8));}',C);
if(A<0||B<A||C<B||D<C){console.log('js/main.js has changed shape: the bike\'s sums aren\'t where they were');process.exit(1);}
Object.assign(N.g,{WHAT:process.argv[2]||'aldbury',WHICH:process.argv[3]||'',FAST:+process.env.FAST||1,NOPAPERS:!!process.env.NOPAPERS,ONE:!!process.env.ONE,say:s=>console.log(s),body:src.slice(A,D)+'Math.min(1,(dt||.016)*8));}'});
N.ev(`(()=>{
/* the parts of the game that only make a noise, or a mess of a real courier */
let hits=0,wetN=0;if(!NOPAPERS)borderHold=(x,z)=>({x,z,hit:false});faint=()=>{};bikeHurt=()=>{};sfx=n=>{if(n==='splash')wetN++;};tell=()=>{};toast=()=>{};started=true;P.foot=false;W.rain=0;W.rainT=0;W.hour=12;P.fuel=100;P.dmg=0;P.warm=100;P.limiter=0;P.job=null;
const cw=collideWorld;let bump=null;collideWorld=function(x,z,r,y){const c=cw(x,z,r,y);if(c.hit&&bump!==null)bump=c.hit;return c;};
const step=new Function('dt','now','live',body.replace(/setTimeout\\([^;]*;/g,'0;'));
try{updateFerries(.01,true);}catch(e){}      /* or the boats are all parked at nought */
/* put up whatever stands near here, once */
const done=new Set(),made=new Set(),RG_=new Map();for(const p of ROADP){const k=Math.floor(p.x/400)+','+Math.floor(p.z/400);(RG_.get(k)||RG_.set(k,[]).get(k)).push(p);}let bad=0;
const put=(x,z)=>{const a=Math.floor(x/TILE),b=Math.floor(z/TILE);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const k=i+','+j;if(done.has(k))continue;const dx=Math.max(i*TILE-x,0,x-(i+1)*TILE),dz=Math.max(j*TILE-z,0,z-(j+1)*TILE);if(Math.hypot(dx,dz)>60)continue;done.add(k);for(const H of TILE_HOOKS){if(H===BUILDING_HOOK)continue;try{const o=H.build(i,j);if(o&&typeof o.next==='function')while(!o.next().done);}catch(e){bad++;}}}
  const c=Math.floor(x/400),d=Math.floor(z/400);for(let i=c-1;i<=c+1;i++)for(let j=d-1;j<=d+1;j++)for(const p of RG_.get(i+','+j)||[]){if(made.has(p)||Math.hypot(p.x-x,p.z-z)>p.r+90)continue;made.add(p);try{p.make();}catch(e){bad++;}}};
const L=ROADS.filter(r=>{if(r.tunnel&&0||r.rope||r.len<25||['ferry','trail','yustair','yupath','alpath','track','pad'].includes(r.cls))return false;if(WHAT==='road')return r.name===WHICH;const p=r.pts[r.n>>1];if(WHAT==='aldbury')return r.city||r.town==='Aldbury';return WHAT==='all'||landOf(p.x,p.z)===WHAT;});
const out=[],dt=.033;let km=0;const note=(what,r,p,x)=>{const o=out.find(o=>o.what===what&&Math.hypot(o.x-p.x,o.z-p.z)<18);if(o){o.n++;return;}out.push({what,r:r.name,x:Math.round(p.x),z:Math.round(p.z),n:1,x_:x});};
for(const r of L)for(const dir of r.cls==='slip'||r.cls==='roundabout'||ONE?[1]:[1,-1]){const at=s=>{if(r.closed)s=(s%r.len+r.len)%r.len;const p=roadAlong(r,clamp(s,.01,r.len-.01)),k=dir,h=(r.cls==='motorway'||r.cls==='dual'?r.half*.62:r.cls==='slip'||r.cls==='roundabout'||r.cls==='pedestrian'?0:r.half*.46);return{x:p.x+p.tz*k*h,z:p.z-p.tx*k*h,y:p.y,tx:p.tx*k,tz:p.tz*k,i:p.i};};
  const S=u=>dir>0?u:r.len-u;let u=3;const place=()=>{const p=at(S(u));P.pos.set(p.x,p.y,p.z);P.pos.y=surfaceH(p.x,p.z,p.y);P.yaw=Math.atan2(-p.tx,-p.tz);P.v=Math.min(6,P.v);P.steer=0;P.slide=0;P.lean=0;P.crashT=0;P.pitch=0;};P.v=0;place();put(P.pos.x,P.pos.z);let still=0,last=P.pos.y,far=0,T=0,off=0;
  while(u<r.len-4&&T++<r.len*12+4000){const x=P.pos.x,z=P.pos.z,o=S(u);if(T%6===0)put(x,z);
    /* how far along: the nearest spot a little ahead of where it was */{let b=1e9,q=u;for(let k=-2;k<=10;k+=.5){const p=at(S(clamp(u+k,0,r.len))),d=(p.x-x)**2+(p.z-z)**2;if(d<b){b=d;q=u+k;}}far=Math.sqrt(b);if(q>u+.02){still=0;km+=(q-u)/1000;u=q;}else still+=dt;}
    const a=at(S(Math.min(r.len,u+5+P.v*.55))),w=Math.atan2(-(a.x-x),-(a.z-z)),e=Math.atan2(Math.sin(w-P.yaw),Math.cos(w-P.yaw));
    /* as fast as the limit, or as the bend ahead lets it */let lim=(limOf(roadAlong(r,clamp(S(u),0,r.len)).lim)||30)/3.6*FAST;for(let k=4;k<14+P.v*2.6;k+=6){const p=at(S(u+k)),q=at(S(u+k+8)),t=Math.abs(Math.atan2(p.tx*q.tz-p.tz*q.tx,p.tx*q.tx+p.tz*q.tz)),v=Math.sqrt(4.2*8/Math.max(t,.004));lim=Math.min(lim,Math.sqrt(v*v+2*4*k));}if(u>r.len-30&&!r.closed)lim=Math.min(lim,6+(r.len-u)*.4);
    for(const k of['w','a','s','d'])keys[k]=false;if(P.v<lim)keys.w=true;else if(P.v>lim+1.2)keys.s=true;if(e>.035)keys.a=true;else if(e<-.035)keys.d=true;
    const v0=P.v,y0=P.pos.y,w0=wetN;bump=0;P.crashT=Math.max(0,P.crashT-dt);step(dt,T*33,true);const b=bump;bump=null;
    if(b&&v0-P.v>.5&&v0>1.5)note('bump',r,P.pos,Math.round(v0*3.6)+' km/h, '+far.toFixed(1)+' m off line');if(wetN>w0){note('in the water',r,{x,z});u+=20;place();continue;}
    const g=surfaceH(P.pos.x,P.pos.z,P.pos.y);if(Math.abs(g-last)>.55&&T>4&&Math.hypot(P.pos.x-x,P.pos.z-z)<2)note('step of '+(g-last).toFixed(1)+' m',r,P.pos);last=g;
    if(far>r.half*1.1+2){off+=dt;if(off>.8){note('off the road',r,P.pos,far.toFixed(1)+' m');off=0;u+=15;place();}}else off=0;
    if(still>5){note('stuck',r,P.pos,far.toFixed(1)+' m off line');still=0;u+=15;place();}}
  if(T>=r.len*12+4000)note('never got there',r,P.pos);}
out.sort((a,b)=>b.n-a.n);say(L.length+' roads, '+Math.round(km)+' km ridden, '+out.length+' things to look at'+(bad?' ('+bad+' bits of scenery wouldn\\'t go up without a screen)':''));const by={};for(const o of out){const k=o.what.split(' of')[0];by[k]=(by[k]||0)+1;}say(JSON.stringify(by));for(const o of out.slice(0,+'${process.env.TOP||60}'))say('  '+o.what+' at '+o.x+', '+o.z+'  '+o.r+(o.x_?'  '+o.x_:'')+(o.n>1?'  x'+o.n:''));
})()`,'robot');process.exit(0);
