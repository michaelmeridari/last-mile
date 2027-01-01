/* ---------- countries, and putting them up as you come near ----------
   Everything two riders have to agree on (roads, plots, place names, borders: sums and short lists) is worked out at the start,
   for every country, always in the same order. Everything heavy (meshes, rooms, animals, whole scripts) waits here until you're
   near it, and is then built a few milliseconds a frame. What has or hasn't been built is nobody's business but your own
   computer's: it never changes where a thing is, or the number it goes by.

   TO ADD A COUNTRY (docs/COUNTRIES.md goes through it step by step)
     1. one light script in index.html, after js/am/norvale.js and before js/am/net.js, that calls
          addLand({k:'dalmalio',name:'Dalmalio',x0,x1,z0,z1,       the box it fills, in metres. It has to lie outside x 0 to 30000
            flag:[0x..,0x..,0x..],                                 used on the cover you see if you get there before it's ready
            raw(x,z),                                              the natural ground. The first 1500 m from the border are blended
                                                                   into Aldmoor's hills for you
            colour(x,z,h,slope,col),                               the ground's colour, by col.setRGB
            top:600,                                               the highest thing in it, for the culling
            roads(),                                               called once every other road is down: landRoad() for each of yours
            plots(),                                               called once every other building has its plot: addShell and so on
            items(ti,tj), hedges(ti,tj),                           trees and walls for one 500 m tile, as in towns.js and flora.js
            ground(x,z,m),                                         the ground with its own roads cut in (as nvGround): leave it off for Aldmoor's way
            sea(x,z),shore:[[x,z],...],isles:[[..]],               its sea: metres out on the water, minus inland; its coast from the border on, and islands, for the map
            water(x,z),                                            the level of the water there, or null: rivers and lakes of its own (west of the border)
            fw:-.3,ownSigns:true,farS:160,                         -.3 paints the ground with dalm() in terrain.js; its own town signs; corners of the far sheet
            grass(x,y,z,r,col),                                    how tall the grass is there, 0 for none, and its colour by col.setRGB. r() is its chance
            row(pl,u,R,rand),                                      what stands along its streets: {kind,w,d,h,step} (towns.js)
            open(){return true},closed:'You need ...',             may this rider cross, and what to say if not. A visa check, or leave both out
            secret:true,fine:true,                                 on no map and no list; ground in squares of six metres close to you
            plate:[0x2f6fb0,0xf4f1e6],                             its cars' plates: colour, and a band down the left (or leave it off)
            stuck(){return true},                                  put somebody who's stuck back on their feet there; false to use the hotel
            files:['js/dalmalio2.js',...],                         the heavy scripts: fetched on the way there, run in this order
            stubs:{updateKayak(){},kayakPrompt:p=>p}})             what the rest of the game may call or read before they've come
     2. in the heavy scripts, soon({land:'dalmalio'},fn) for whatever belongs to the whole country, and soon({x,z},fn) for
        whatever stands in one place. For anything that takes long, make fn a generator and put a yield between its parts.

     soon(o,fn)       build something later. o.land: once you're within LAND_NEAR of that country, in the order they were asked for.
                      o.x,o.z: once you're within o.r (900 m) of the spot, and at the latest before you're within o.must (90 m) of it.
                      Both together: the country first. o.far: once that country could show on the horizon, for its far hills only.
                      Gives back the step: step.done, and step.then(fn) to do something after it
     landReady(k)     are its scripts and country-wide steps all done?
     landRoad(...)    one more road, met up with the ones already there
     landsAll()       build the lot, now (for tests); a promise
   Riding up to a border nobody waits: the barrier just stays down until the country behind it is there (border.js). Set down
   somewhere by any other means (a lift to your mate, the hotel, the train coming out of its tunnel) you see the cover until the
   things round you are ready, and only if they aren't already. */
const LBORDERS=[];      /* border posts between two countries that aren't Aldmoor: {at:[km east, km north], road, from, to, dir:[x,z]} (border.js) */
const LAND_NEAR=11000,LAND_FETCH=14000,LAND_FAR=27000;      /* the last: from where its hills show on the horizon (the camera sees 60 km, or mountains get sliced off at the edges as you turn your head) */
const LANDS={aldmoor:{k:'aldmoor',name:'Aldmoor',x0:WB.x0,x1:WB.x1,z0:NV_Z,z1:WB.z1,flag:[0x2e6fbe,0xf28a2e,0xfbf7ee],fl:'h'},
  norvale:{k:'norvale',name:'Norvale',x0:MAPDATA.norvale.bounds[0]*KM,x1:MAPDATA.norvale.bounds[2]*KM,z0:-MAPDATA.norvale.bounds[3]*KM,z1:NV_Z,flag:[0x8a2a3a,0xf0d060,0xf6f1e4],fl:'m'}};
/* ---- flags ---- a country has three colours (flag) and a way of laying them out (fl): 'h' bands lying down, 'v' standing up (what you get if you say nothing),
   'd' the middle one as a sash from the bottom of the pole to the top corner, 's' all the first colour with one thin upright stripe of the second, three quarters of the way along.
   'x' the first colour all over with a cross on it, nearer the pole: the third colour, and the second inside that.
   'm' the first colour with a mountain on it from corner to corner: the third colour, edged along the top in the second.
   'u' the third colour's half sun coming up out of the first colour's sea, on a sky of the second.
   tint, if it has one: three colours for pages and pictures about the country, when its flag's wouldn't do. */
const flagKey=c=>typeof c==='string'?c:Object.keys(LANDS).find(k=>LANDS[k].flag===c||LANDS[k].flag.join()===c.join())||null,FLSTR=[.715,.785],FLCRS=[.285,.325,.395,.435],FLSASH=.17;
function flagCSS(k){const L=LANDS[k]||LANDS.aldmoor,[a,b,c]=L.flag.map(q=>'#'+q.toString(16).padStart(6,'0')),f=L.fl||'v';if(f==='s')return`linear-gradient(90deg,${a} 71.5%,${b} 71.5% 78.5%,${a} 78.5%)`;if(f==='x')return`linear-gradient(90deg,transparent 32.500%,${b} 32.500% 39.500%,transparent 39.500%),linear-gradient(180deg,transparent 44.500%,${b} 44.500% 55.500%,transparent 55.500%),linear-gradient(90deg,transparent 28.500%,${c} 28.500% 43.500%,transparent 43.500%),linear-gradient(180deg,transparent 38%,${c} 38% 62%,transparent 62%),linear-gradient(${a},${a})`;if(f==='u')return`linear-gradient(transparent 64%,${a} 64%),radial-gradient(ellipse 25% 38% at 50% 64%,${c} 98%,transparent),linear-gradient(${b},${b})`;if(f==='m'){const h=q=>`linear-gradient(to bottom ${q},transparent 50%,${b} 50% 62%,${c} 62%)`;return`${h('right')} 0 100%/50.1% 78% no-repeat,${h('left')} 100% 100%/50.1% 78% no-repeat,linear-gradient(${a},${a})`;}if(f==='d')return`linear-gradient(to bottom right,${a} 41%,${b} 41% 59%,${c} 59%)`;return`linear-gradient(${f==='h'?180:90}deg,${a} 33.3%,${b} 33.3% 66.6%,${c} 66.6%)`;}
/* the cloth of one. c: a key or three colours; at(u,v): where a bit of it is, u from the pole outwards, v from the top down; sh(i): lighter and darker along it */
function flagCloth(p,c,at,sh,fine){const k=flagKey(c),L=k&&LANDS[k],C=L?L.flag:c,f=L?L.fl||'v':'v',us=[];const N_=fine?24:12;for(let i=0;i<=N_;i++)us.push(i/N_);if(f==='s')us.push(...FLSTR);if(f==='x')us.push(...FLCRS);if(f==='u')for(let i=1;i<20;i++)us.push(.25+.5*i/20+1e-3);us.sort((a,b)=>a-b);
  for(let i=0;i<us.length-1;i++){const u0=us[i],u1=us[i+1],m=(u0+u1)/2;if(u1-u0<1e-4)continue;const s=sh?sh(Math.floor(m*12)):1,put=(q,a0,b0,a1,b1)=>{if(b0-a0<1e-4&&b1-a1<1e-4)return;/* a corner that comes to nothing has no way it faces, and goes black */if(b0-a0<.003)b0=a0+.003;if(b1-a1<.003)b1=a1+.003;const K=new THREE.Color(q).multiplyScalar(s),A=at(u0,b0),B=at(u1,b1),D=at(u1,a1),E=at(u0,a0);p.quad(A,B,D,E,K);p.quad(B,A,E,D,K);};
    if(f==='u'){const y=u=>.64-.38*Math.sqrt(Math.max(0,1-((u-.5)/.25)**2)),a=y(u0),b=y(u1);put(C[1],0,a,0,b);put(C[2],a,.64,b,.64);put(C[0],.64,1,.64,1);}
    else if(f==='m'){const y=u=>1-.78*(1-Math.abs(2*u-1)),w=u=>Math.min(1,y(u)+.187);put(C[0],0,y(u0),0,y(u1));put(C[1],y(u0),w(u0),y(u1),w(u1));put(C[2],w(u0),1,w(u1),1);}
    else if(f==='x'){const V=m>FLCRS[1]&&m<FLCRS[2]?[[0,1,1]]:m>FLCRS[0]&&m<FLCRS[3]?[[0,.445,2],[.445,.555,1],[.555,1,2]]:[[0,.19,0],[.19,.38,0],[.38,.445,2],[.445,.555,1],[.555,.62,2],[.62,.81,0],[.81,1,0]];for(const[a0,b0,q]of V)put(C[q],a0,b0,a0,b0);}
    else if(f==='h')for(let j=0;j<3;j++)put(C[j],j/3,(j+1)/3,j/3,(j+1)/3);else if(f==='d'){const e=(u,o)=>clamp(1-u+o,0,1);put(C[0],0,e(u0,-FLSASH),0,e(u1,-FLSASH));put(C[1],e(u0,-FLSASH),e(u0,FLSASH),e(u1,-FLSASH),e(u1,FLSASH));put(C[2],e(u0,FLSASH),1,e(u1,FLSASH),1);}
    else{const q=f==='s'?(m>FLSTR[0]&&m<FLSTR[1]?C[1]:C[0]):C[Math.min(2,Math.floor(m*3))];for(let j=0;j<2;j++)put(q,j/2,(j+1)/2,j/2,(j+1)/2);}}}
/* one that's out in the wind: a mesh of its own, added to parent, whose vertex shader does the flapping. at(u,v) as above, in the parent's own metres; k: how hard */
let _flagM=null;const flagWaveMat=()=>_flagM||(_flagM=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x080808,side:THREE.DoubleSide}),{key:'flagwave',vert:'attribute vec2 aU;varying float vSh;',frag:'varying float vSh;',
  vertMain:'{float u=aU.x,p=modelMatrix[3].x*.7+modelMatrix[3].z*1.3+aU.y*3.,g=.72+.28*sin(uTime*.37+p)+uRain*.35,w=u*8.2-uTime*(4.4+uRain*2.)+p+position.y*.9,e=smoothstep(0.,.30,u);transformed+=normal*(aU.y*g*e*(.6+.7*u)*(sin(w)+.35*sin(w*1.9+1.3)));transformed.y+=.35*aU.y*u*u*sin(w*.5+uTime*.8)-(1.-g)*u*u*.22;vSh=e*cos(w)*g;}',color:'diffuseColor.rgb*=.95+.13*vSh;',
  /* the light comes through it: a flag against the sun isn't black */emissive:'totalEmissiveRadiance+=diffuseColor.rgb*.34*(1.-uNight)*(1.-uRain*.4);'}));
function flagFly(parent,c,at,k){const pos=[],col=[],au=[],nor=[],a=at(0,.5),b=at(1,.5),d=at(.5,0),e=at(.5,1),X=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=X.clone().cross(new THREE.Vector3(d[0]-e[0],d[1]-e[1],d[2]-e[2])).normalize(),am=(k||1)*.055*X.length();let i=0;
  flagCloth({quad(A,B,D,E,K){if(i++%2)return;for(const q of[A,B,D,A,D,E]){pos.push(q[0],q[1],q[2]);col.push(K.r,K.g,K.b);au.push(q.u,am);nor.push(n.x,n.y,n.z);}}},c,(u,v)=>{const q=at(u,v);q.u=u;return q;},null,true);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aU',new THREE.Float32BufferAttribute(au,2));g.computeBoundingSphere();g.boundingSphere.radius+=.6;const m=new THREE.Mesh(g,flagWaveMat());m.castShadow=true;parent.add(m);return m;}
/* while you're still on the menu there's time to spare: once the land round you is up, everything that stands in Aldmoor and Norvale is built as well
   (menu.js), so it isn't built in front of you later on */
const FRONT={wide:false,all:0,left:0};
const LSTEP=[],LREADY=[];     /* steps still to come; ones whose turn it is */
for(const k in LANDS)Object.assign(LANDS[k],{files:[],on:k==='aldmoor',left:0,got:0,bad:0,ran:k==='aldmoor'});
function addLand(o){const L=LANDS[o.k]=Object.assign({files:[],flag:[0x5a5a7a,0xefe8d6,0x5a5a7a],top:900,on:false,left:0,got:0,bad:0,ran:false},o);L.ran=!L.files.length;L.side=L.x0>=WB.x1?1:-1;
  for(const n in L.stubs||{})if(!(n in window))window[n]=L.stubs[n];LANDX.push(L);
  WW.x0=Math.min(WW.x0,L.x0);WW.x1=Math.max(WW.x1,L.x1);WW.z0=Math.min(WW.z0,L.z0);WW.z1=Math.max(WW.z1,L.z1);return L;}
/* more scripts for a country that's here already, with stand-ins for the names other scripts use */
function landFiles(k,files,stubs){const L=LANDS[k];L.files.push(...files);L.ran=false;for(const n in stubs)window[n]=stubs[n];}
/* metres from a spot to a country, 0 inside it */
const landDist=(L,x,z)=>Math.hypot(Math.max(L.x0-x,0,x-L.x1),Math.max(L.z0-z,0,z-L.z1));
const landReady=k=>{const L=LANDS[k];return!L||L.ran&&!L.left;};

/* ---- the scripts: all fetched at once, run one after another. Whatever doesn't arrive is asked for again, and again ---- */
/* one script's text. The Claude copy may only hold so many files, so there a country's scripts travel together (tools/claudecopy.py): LANDPACK says in which file */
const LANDPK={};
function landText(f,n,signal){const k=(window.LANDPACK||{})[f],q=n?'?again='+n:'';if(!k)return fetch(f+q,{signal}).then(r=>{if(!r.ok)throw 0;return r.text();});
  return(LANDPK[k]||(LANDPK[k]=fetch(k+q).then(r=>{if(!r.ok)throw 0;return r.json();}).catch(e=>{LANDPK[k]=null;throw e;}))).then(o=>{if(typeof o[f]!=='string')throw 0;return o[f];});}
function landFetch(L){if(L.txt)return;L.txt=L.files.map(()=>null);L.files.forEach((f,i)=>{const go=n=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),45000);
    landText(f,n,c.signal).then(s=>{if(/^\s*</.test(s))throw 0;L.txt[i]=s;L.got++;if(n)L.bad--;}).catch(()=>{if(!n)L.bad++;setTimeout(()=>go(n+1),Math.min(12000,800*2**n));}).finally(()=>clearTimeout(t));};go(0);});}
const LANDRAN=new Set();      /* two countries may ask for the same script: it runs for whichever's first */
/* long before anybody needs them: every country's scripts, one country after another, once the land round you is up. In the desktop app and in a browser alike; a second
   visit gets them from the computer itself. On the menu they're run as well, one a frame, so that's not left for the road either */
const LAHEAD={k:null,t:0};
function landsAhead(dt){if(LAHEAD.k==='done'||(LAHEAD.t+=dt)<1)return;LAHEAD.t=.4;const L=LAHEAD.k&&LANDS[LAHEAD.k];if(L&&L.txt&&L.got<L.files.length)return;
  const n=Object.values(LANDS).filter(q=>q.files.length&&!q.txt).sort((a,b)=>landDist(a,bodyX(),bodyZ())-landDist(b,bodyX(),bodyZ()))[0];if(!n){LAHEAD.k='done';return;}LAHEAD.k=n.k;landFetch(n);}
function landRun(L){const i=L.at||0;if(L.txt[i]==null)return false;
  if(LANDRAN.has(L.files[i])){L.txt[i]='';L.at=i+1;L.ran=L.at>=L.files.length;return true;}LANDRAN.add(L.files[i]);
  const s=document.createElement('script');s.textContent=L.txt[i]+'\n//# sourceURL='+L.files[i];document.head.appendChild(s);s.remove();L.txt[i]='';L.at=i+1;L.ran=L.at>=L.files.length;return true;}

/* ---- the queue ---- */
function soon(o,fn){const s={land:o.land||null,far:o.far||null,x:o.x,z:o.z,r:o.r||900,must:o.must||90,fn,it:null,done:false,after:[],then(f){if(s.done)f();else s.after.push(f);return s;}};
  if(s.land&&s.x===undefined)LANDS[s.land].left++;LSTEP.push(s);LWT.scan=0;return s;}
function stepRun(s,all){   /* one slice of it; true when it's finished */
  if(!s.it){const r=s.fn();if(r&&typeof r.next==='function')s.it=r;else return stepEnd(s);}
  do if(s.it.next().done)return stepEnd(s);while(all);return false;}
function stepEnd(s){s.done=true;s.it=s.fn=null;let i=LSTEP.indexOf(s);if(i>=0)LSTEP.splice(i,1);i=LREADY.indexOf(s);if(i>=0)LREADY.splice(i,1);if(s.land&&s.x===undefined)LANDS[s.land].left--;for(const f of s.after)f();s.after=[];return true;}
const LWT={on:false,t:0,scan:0,x:1e9,z:1e9,jump:false,el:null,since:0,longest:0};
/* one odd job at a time: whatever's heavy but can't be cut up (a mannequin, a bike for a shop floor) asks here first, so two never land in the
   same frame, nor in the next few. */
const ODD={k:99};      /* frames since the last one */
function oddJob(){if(ODD.k<7&&started&&!LWT.on)return false;ODD.k=0;return true;}
/* is anything missing that you'd bump into, or see the lack of, from here? */
function landMissing(x,z){if(!landReady(landOf(x,z)))return true;
  for(const s of LSTEP)if(s.x!==undefined&&Math.abs(s.x-x)<s.must&&Math.abs(s.z-z)<s.must)return true;return false;}
/* after being set down somewhere: the ground, the roads and what stands on them for the first few hundred metres */
function groundMissing(x,z){for(const a of[-250,0,250])for(const b of[-250,0,250]){if(!landReady(landOf(x+a,z+b)))continue;if((x+a<WB.x0-1500||x+a>WB.x1+1500||z+b<WB.z0-1500||z+b>WB.z1+1500)&&!landX(x+a,z+b))continue;      /* over the open sea, on the way to Tamarrakh: there's nothing to wait for */const t=TILES.get(Math.floor((x+a)/TILE)+','+Math.floor((z+b)/TILE));if(!t||t.extras.length<TILE_HOOKS.length)return true;}
  return ROADQ.length>0&&ROADQ[ROADQ.length-1].d-ROADQ[ROADQ.length-1].r<350;}
/* one more script of a country that's all here but not wanted yet. False if there's none, true if it ran one */
function LANDS_RUN(){for(const k in LANDS){const L=LANDS[k];if(L.ran||L.on||!L.txt||L.got<L.files.length)continue;return !landRun(L);}return true;}
/* every frame, before the ground is streamed. now: your scene hasn't started yet, so take all the time there is */
function updateLands(now){ODD.k++;const x=bodyX(),z=bodyZ(),t0=performance.now();
  if(Math.hypot(x-LWT.x,z-LWT.z)>400){LWT.jump=true;LWT.scan=0;}LWT.x=x;LWT.z=z;
  if(t0>LWT.scan){LWT.scan=t0+300;
    for(const k in LANDS){const L=LANDS[k];if(L.on&&L.ran)continue;const d=landDist(L,x,z);
      if(!L.txt&&L.files.length&&(d<LAND_FETCH||[...COOP.mates.values()].some(m=>landDist(L,m.x,m.z)<LAND_NEAR)))landFetch(L);if(d<LAND_NEAR)L.on=true;}
    LREADY.length=0;for(const s of LSTEP)if((!s.far||landDist(LANDS[s.far],x,z)<(LANDS[s.far].secret?12000:LAND_FAR))&&(!s.land||LANDS[s.land].on&&LANDS[s.land].ran)&&(s.x===undefined||Math.abs(s.x-x)<s.r&&Math.abs(s.z-z)<s.r||FRONT.wide&&(!s.land||s.land==='norvale')))LREADY.push(s);
    /* what you'll come to first, first */const D=s=>s.x===undefined?0:Math.hypot(s.x-x,s.z-z);LREADY.sort((a,b)=>D(a)-D(b));}
  const miss=landMissing(x,z),far=LWT.jump&&started&&groundMissing(x,z);if(!miss&&!far)LWT.jump=false;
  if(started){if(LWT.jump&&!LWT.on)landCover(true);else if(LWT.on&&!miss&&!far)landCover(false);else if(miss&&!LWT.on&&!landReady(landOf(x,z)))landCover(true);}
  /* a country's scripts first, one a frame; then whole steps, or slices of them */
  const ms=now?(MKR.on||window.LMIN&&!LMIN.LMSHOWN?26:FRONT.wide?60:120):LWT.on?40:miss?25:LREADY.length&&LREADY[0].x===undefined&&!LANDX.some(L=>landDist(L,x,z)<4500&&!landReady(L.k))?2.5:4;
  for(const k in LANDS){const L=LANDS[k];if(L.on&&!L.ran&&L.txt){if(landRun(L)){LWT.scan=0;}break;}}
  if(MENU.ready&&!LWT.on){landsAhead(1/60);if((!started||ODD.k>40)&&!LANDS_RUN())if(started)ODD.k=0;}
  /* what you're nearly standing in comes before anything else, and all of it now */
  if(miss&&!LWT.on)for(const s of LREADY.slice())if(s.x!==undefined&&(!s.land||landReady(s.land))&&Math.abs(s.x-x)<s.must&&Math.abs(s.z-z)<s.must)stepRun(s,true);
  if(LWT.rest>0&&started&&!LWT.on&&!miss){LWT.rest--;return;}
  while(LREADY.length){const s=LREADY[0],a=performance.now();stepRun(s,false);const e=performance.now();if(e-a>LWT.longest)LWT.longest=e-a;if(e-a>7)LWT.rest=2;if(e-t0>ms)break;}
  if(LWT.on)landCoverTick();}
/* what the loading bar says while that's going on */
const landsSaid=()=>{const L=LANDS[landOf(bodyX(),bodyZ())];return L.bad>0?'Part of '+L.name+' hasn\'t arrived. Trying again. If this goes on, check your connection':'Building '+L.name;};
const landsBusy=()=>LREADY.length>0||landMissing(bodyX(),bodyZ());

/* ---- the cover ---- */
function landCover(on){LWT.on=on;if(on){LWT.since=performance.now();const k=landOf(bodyX(),bodyZ()),L=LANDS[k]||LANDS.aldmoor,pl=placeOf(bodyX(),bodyZ()),near=pl&&Math.hypot(pl.x-bodyX(),pl.z-bodyZ())<pl.R*1.6,fk=L.k;
    if(!LWT.el){const e=LWT.el=document.createElement('div');e.id='landOv';e.setAttribute('role','status');e.innerHTML='<style>#landOv{position:fixed;inset:0;z-index:4;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 38%,#2c2452,#120f26 75%);color:#fff;font-family:Rubik,sans-serif;transition:opacity .35s}#landOv.off{opacity:0;pointer-events:none}#landOv>div{width:min(440px,78vw);text-align:center}#landOv i{display:block;height:52px;border-radius:6px;margin:0 auto 26px;width:84px;border:1px solid rgba(255,255,255,.25)}#landOv b{display:block;font:italic 900 clamp(34px,7vw,54px)/1.05 Rubik,sans-serif;color:#ffb347}#landOv small{display:block;font-size:17px;color:#d8d4ee;margin-top:4px;min-height:1.4em}#landOv u{display:block;height:6px;border-radius:3px;background:#2f2956;margin:26px 0 12px;overflow:hidden}#landOv u s{display:block;height:100%;width:0;background:#ffb347;transition:width .2s}#landOv p{margin:0;font-size:15px;color:#c9c6e4;min-height:1.5em}</style><div><i></i><b></b><small></small><u><s></s></u><p></p></div>';document.body.appendChild(e);}
    const q=s=>LWT.el.querySelector(s);q('i').style.background=flagCSS(fk);q('b').textContent=near?pl.name:L.name;q('small').textContent=near?L.name:'';q('p').textContent='Nearly there';LWT.all=0;LWT.el.className='';LWT.el.style.transition='none';LWT.el.style.opacity=1;}
  else{LWT.jump=false;if(LWT.el){LWT.el.style.transition='';LWT.el.style.opacity='';LWT.el.className='off';}}}
function landCoverTick(){const L=LANDS[landOf(bodyX(),bodyZ())],n=(L.files.length-(L.at||0))*4+L.left+LREADY.length+Math.min(9,terrainQueue/8);LWT.all=Math.max(LWT.all||0,n,1);
  LWT.el.querySelector('s').style.width=Math.max(4,100*(1-n/LWT.all))+'%';const w=(performance.now()-LWT.since)/1000;
  LWT.el.querySelector('p').textContent=L.bad>0&&w>2?'Part of '+L.name+' hasn\'t arrived. Trying again. If this goes on, check your connection':w>9?'Still on its way. It\'s a slow connection today':'Nearly there';}

/* ---- the borders of the countries to come. Norvale's own is in border.js, with its officer and his visas ---- */
const LSIDE={};      /* which side of each line your bike and you are on: LSIDE['bike dalmalio'] is true over there */
const landPost=(L,x,z)=>POSTS.filter(p=>p.land===L).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]||null;      /* the nearest of its posts */
const landOpenTo=L=>!L.open||!!L.open();
/* is a barrier up for somebody of ours in lane e (1 going out, -1 coming home)? It lifts once you've slowed down for the line, and the country's there */
function landPass(p,e){const L=p.land,B=p.from&&LANDS[p.from.toLowerCase()],on=(x,z)=>{const[lx,lz]=atLocal(p,x,z);return lx*e>-.4&&lx*e<p.H+1&&lz*e>-19&&lz*e<9;};
  if(!L)return false;return on(bodyX(),bodyZ())&&(P.foot||P.v<12)&&(e<0?!B||landReady(B.k)&&(B.k!=='norvale'||visaOk()):landOpenTo(L)&&landReady(L.k))||[...COOP.mates.values()].some(m=>on(m.s.foot?m.fx:m.x,m.s.foot?m.fz:m.z));}
/* countries that lie behind the others (inland:true in addLand): a box with a border on every side, and a way through only where there's a post
   with its barrier up. Inside one, over is true and nothing else has to look at it. null if you're nowhere near */
function inlandHold(x,z,m,who){let res=null;for(const L of LANDX){if(!L.inland||x<L.x0-60||x>L.x1+60||z<L.z0-60||z>L.z1+60)continue;const key=(who||'')+' '+L.k,O=[L.x0-x,x-L.x1,L.z0-z,z-L.z1],st=i=>{const k=key+i;return who&&Math.abs(O[i])<=14&&LSIDE[k]!==undefined?LSIDE[k]:O[i]<0;},S=[0,1,2,3].map(st),IN=S[0]&&S[1]&&S[2]&&S[3];
    let hx=x,hz=z,near=false;for(let i=0;i<4;i++){const others=S.every((s,j)=>j===i||s);if(!others){if(who)LSIDE[key+i]=S[i];continue;}const e=S[i]?O[i]:-O[i];let q=S[i],M=m;      /* e: how far past the line, seen from where you are (minus: still to go) */
      if(e>-m-2){near=true;let gap=who==='foot'&&i<2&&anGap(x,z);if(who&&!gap){const p=POSTS.filter(p=>p.land===L||p.from===L.name).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];if(p&&Math.hypot(x-p.x,z-p.z)<p.H+30){M=m+1.9;const out=(p.land===L)!==IN,a=p.arms.find(a=>a.e===(out?1:-1)),[lx]=atLocal(p,x,z);gap=!!a&&a.k>.55&&lx*a.e>-.4&&Math.abs(lx)<p.H+.6;}}
        if(e>-M){if(gap){if(e>0)q=!S[i];}else{const w=[L.x0,L.x1,L.z0,L.z1][i],s=(i%2?1:-1)*(S[i]?-1:1);if(i<2)hx=w+s*M;else hz=w+s*M;}}}
      if(who)LSIDE[key+i]=q;S[i]=q;}
    const r={x:hx,z:hz,hit:hx!==x||hz!==z,over:S[0]&&S[1]&&S[2]&&S[3],near};if(r.over)return r;if(!res||r.hit)res=r;}
  return res;}
/* like borderHold: where you end up. null if none of this concerns you */
function landHold(x,z,m,who){for(const L of LANDX){if(L.inland)continue;const line=L.side>0?WB.x1:WB.x0,d=(x-line)*L.side,key=(who||'')+' '+L.k;if(who&&d<-30){LSIDE[key]=false;continue;}
    if(Math.abs(d)<=14&&(z<L.z0-40||z>L.z1+40)){if(who)LSIDE[key]=false;continue;}      /* on that line, but nowhere near that country: you came round through another one, so which side you were on last time means nothing */
    const over=who&&Math.abs(d)<=14&&LSIDE[key]!==undefined?LSIDE[key]:d>0;if(!over&&z<L.z0-40||!over&&z>L.z1+40)continue;let hx=x,hz=z,s=over;
    if(who){const p=landPost(L,x,z),sg=over?1:-1,near=p&&Math.hypot(x-p.x,z-p.z)<p.H+30,M=near?m+1.9:m;
      if(d*sg<M){const a=near&&p.arms.find(a=>a.e===(over?-1:1)),[lx]=near?atLocal(p,x,z):[0];if(a&&a.k>.55&&lx*a.e>-.4&&Math.abs(lx)<p.H+.6){if(d*sg<0)s=!over;}else hx=line+L.side*sg*M;}
      LSIDE[key]=s;}
    if(s){hx=clamp(hx,L.side>0?-1e9:L.x0+m,L.side>0?L.x1-m:1e9);hz=clamp(z,LANDX.some(q=>q.inland&&q.z1===L.z0&&x>q.x0&&x<q.x1)?-1e9:L.z0+m,L.z1-m);}
    return{x:hx,z:hz,hit:hx!==x||hz!==z,over:s};}
  return null;}
/* what's said when you come up against one of them. true if there was something to say */
function landTold(p,x,z){const L=p&&p.land;if(p&&p.from){const out=atLocal(p,x,z)[1]<0,B=LANDS[p.from.toLowerCase()];
    if(!L){toast('Yunhai border: opens soon','"They\'re still sweeping the other side. They\'re very thorough about it."');return true;}
    if(!out&&B&&B.k==='norvale'&&!visaOk()){toast('Officer','"Norvale still wants a visa, even round the back. I do them here: press E."');return true;}
    if(!landReady(out?L.k:B.k)){toast('Officer','"One moment. They\'re just opening up on the other side."');return true;}return true;}
  if(L&&LANDX.includes(L)){if(!landOpenTo(L)){toast('Officer',L.closed||'"'+L.name+' isn\'t open to you yet."');return true;}
    if(!landReady(L.k)){toast('Officer','"One moment, please. They\'re just opening up on the other side."');return true;}return true;}
  if(landX(x,z)&&landX(x,z).secret){toast('It goes on','And on. You don\'t, not with that much water. Turn round');return true;}
  if(landX(x,z)&&landX(x,z).inland){toast(...(x>landX(x,z).x1-90?['That\'s the fence','The way through is the gate at the end of the AN1']:['Too steep','Nobody goes that way. The horses looked into it']));return true;}
  if(landX(x,z)){toast('That\'s as far as it goes','The way home is back the way you came');return true;}return false;}
/* may you be sent there: by the GPS, a job, or your mate's side? */
const landBars=(x,z)=>{const L=landX(x,z);if(L&&L.bars)return L.bars(x,z);return!!L&&!landOpenTo(L)&&landOf(bodyX(),bodyZ())!==L.k;};

/* ---- for countries to come: a road, met up with the others, and the far-off view ---- */
/* the nearest finished road to a spot. heightOnDone (net.js) is quicker, but loses count on roads that were shortened after they were finished */
function roadEnd(x,z,max){let b=null,bd=max;for(const r of ROADS)if(r.pts[0].y!==undefined&&r.cls!=='motorway')for(let i=1;i<r.n;i++){const a=r.pts[i-1],c=r.pts[i];if(Math.abs(a.x-x)>max+60||Math.abs(a.z-z)>max+60)continue;const q=segDist(x,z,[a.x,a.z],[c.x,c.z]);if(q.d<bd){bd=q.d;b={r,y:lerp(a.y,c.y,q.t),d:q.d};}}
  if(b)return b;for(const r of MW)for(const e of[0,r.n-1]){const p=r.pts[e],d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;b={r,y:p.y,d};}}return b;}
/* pts: map points in km, as in MAPDATA. o: {lim, land, step}. Its ends meet whatever finished road is within 30 m of them */
function landRoad(name,cls,line,o){o=o||{};const rc=RC[cls],L=line.map(WP),st=o.step||STEP,cv=L.length>2?new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'):new THREE.LineCurve3(new THREE.Vector3(L[0][0],0,L[0][1]),new THREE.Vector3(L[1][0],0,L[1][1])),n=Math.max(8,Math.ceil(cv.getLength()/st));
  const r={name,cls,half:rc.half,pri:rc.pri,land:o.land,pts:cv.getSpacedPoints(n).map(v=>{const pl=PLACES.find(q=>Math.hypot(v.x-q.x,v.z-q.z)<q.R);return{x:v.x,z:v.z,lim:pl?Math.min(50,o.lim||rc.lim):o.lim||rc.lim,ped:false,br:false};})};remeasure(r);
  const pins=[];for(const e of[0,1]){const p=r.pts[e?n:0],m=roadEnd(p.x,p.z,30);if(m)for(let i=0;i<=Math.ceil((m.r.half+1)/st);i++)pins.push({i:e?n-i:i,y:m.y});}
  const h=easeProfile(gradeLimit(boxSmooth(r.pts.map(p=>rawH(p.x,p.z)),4),st,rc.grade),EASE[cls]||160,pins);r.pts.forEach((p,i)=>p.y=h[i]);markDone(r);ROADS.push(r);return r;}
/* its hills as seen from beyond the streamed tiles: a sheet like Aldmoor's, one strip at a time */
/* Aldmoor's sheet and Norvale's both run on for a few kilometres past the border, with hills of their own that aren't there. Once a country has a sheet itself, those
   go down out of the way: left standing, they're mountains on a plain, sliced off where the sheet stops */
const LANDSUNK=[];function sheetSink(L){for(const m of[farSheet,nvSheet])if(m){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(z>L.z0&&z<L.z1&&(L.side<0?x<L.x1-170:x>L.x0+170))p.setY(i,-60);}p.needsUpdate=true;}}
/* a sheet goes on for three kilometres past its country. If that's nobody's, it's sea: the sums there still give the hills of somewhere else, and those lay in front of the water as
   dark slabs. So whatever stands at the border goes down into it, and what's sea at the border stays sea */
function landSkirt(L,x,z,h){if(landX(x,z)||x>WB.x0-1500&&x<WB.x1+1500&&z>WB.z0-1500&&z<WB.z1+1500)return h;const X=clamp(x,L.x0,L.x1),Z=clamp(z,L.z0,L.z1),d=Math.hypot(x-X,z-Z),b=rawH(X,Z);return b<=2||!d?Math.min(h,d?-60:b):lerp(b,-60,smooth(0,2400,d));}
function*landFar(L){LANDSUNK.push(L);sheetSink(L);
  const S=L.farS||160,x0=L.x0-(L.side<0||L.secret?3200:0),nx=Math.ceil((L.x1-L.x0+3200)/S)+1,z0=L.z0-3200,nz=Math.ceil((L.z1-L.z0+6400)/S)+1,pos=new Float32Array(nx*nz*3),col=new Float32Array(nx*nz*3),aF=new Float32Array(nx*nz),idx=[];
  for(let j=0;j<nz;j++){for(let i=0;i<nx;i++){const x=Math.min(x0+i*S,L.side<0?L.x1:1e9),z=z0+j*S,k=j*nx+i,h=landSkirt(L,x,z,rawH(x,z)),c=colourAt(x,z,h,0);aF[k]=landFw(L,x,z);pos.set([x,h-2.5,z],k*3);col.set([c.r,c.g,c.b],k*3);if(i&&j)idx.push(...cutSq(pos,k-nx-1,k-nx,k-1,k,S));}yield;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aF',new THREE.BufferAttribute(aF,1));g.setIndex(idx);g.computeVertexNormals();
  /* it's painted as this country and nobody else's: the rest is skirt */const m=new THREE.Mesh(g,farMat);m.userData.land=L.k;farAdd(m);}

async function landsAll(){for(const k in LANDS){const L=LANDS[k];L.on=true;if(L.files.length)landFetch(L);while(!L.ran){if(!landRun(L))await new Promise(r=>setTimeout(r,30));}}
  while(LSTEP.length)stepRun(LSTEP[0],true);for(const p of ROADP)if(!p.m)roadMake(p);}
