/* ---------- sled dogs ----------
   Six dogs, a sled and a two kilometre track above Edelfirn (js/am/sledtrack.js), beside Chalet Abendrot. The dogs themselves are
   husky.js. Everything here is written for a "place" (SLSITES), so the same team work, times and races do for another
   one with other dogs and other wheels: see sledlarch.js.
     SLSITES   the places: {k,T track,K yard,dogs,guests,rig,...}
     SLD       you: driving, riding in the sled, or neither. While SLD.held is set main.js leaves your feet alone
     SLBEST    best times and who leads, kept in this browser. Names are petName() in pets.js
   Co-op: one key, SD, a short list of numbers (sledState / sledHeard). */

/* ================= who's who. Change a name, a coat or a pair of eyes here ================= */
/* id keeps a dog's own new name if you give it one, so don't change those. ch: how they are, see SLCHAR */
const SLDOGS=[
  {id:'aldo',n:'Aldo',coat:'old',eyes:'amber',seed:3,size:1.03,ch:'leader',about:'Eleven winters, and knows the way home from anywhere'},
  {id:'juno',n:'Juno',coat:'white',eyes:'ice',seed:5,ch:'clever',about:'Learning Aldo\'s job. Thinks she already has it'},
  {id:'pocket',n:'Pocket',coat:'copper',eyes:'ice/brown',seed:2,size:.94,ch:'clown',about:'If your glove\'s missing, start here'},
  {id:'fennel',n:'Fennel',coat:'silver',eyes:'green',seed:4,ch:'shy',about:'Quiet. Leans on people she likes'},
  {id:'wolfgang',n:'Wolfgang',coat:'black',eyes:'ice',seed:1,size:1.05,ch:'singer',about:'Always starts the singing. Never finishes it first'},
  {id:'biscuit',n:'Biscuit',coat:'sable',eyes:'brown',seed:6,size:1.02,ch:'hungry',about:'Strongest of the six, and has had breakfast. Twice'}];
/* when two of you are out at once, the second team's from over the valley */
const SLGUESTS=[{id:'rook',n:'Rook',coat:'black',eyes:'brown',seed:11},{id:'tansy',n:'Tansy',coat:'sable',eyes:'amber',seed:12},{id:'moss',n:'Moss',coat:'silver',eyes:'ice',seed:13},{id:'bramble',n:'Bramble',coat:'copper',eyes:'amber',seed:14},{id:'ash',n:'Ash',coat:'old',eyes:'ice',seed:15},{id:'midge',n:'Midge',coat:'white',eyes:'brown',seed:16,size:.93}];
const sledDogName=d=>typeof petName==='function'?petName('sled-'+d.id,d.n):d.n;
/* how it drives: everything worth tweaking. Speeds in metres a second */
const SLRUN={call:9.6,trot:4.9,pull:2.35,drag:.25,wind:.0104,push:.95,   /* called on, left to themselves, how hard they pull, what holds it back, a foot pushing */
  foot:3.3,claw:5.6,                    /* braking with S, and with Space */
  grip:4.5,lean:3.2,wrong:1.5,          /* what the runners hold in a bend, what leaning in adds, what leaning out loses */
  swing:.52,gee:2.7,                    /* how quickly the sled comes round behind the team, and the team moves over */
  tire:.072,rest:.020,tip:9.4};
const SLMEDALS=[['Gold',252],['Silver',265],['Bronze',290]];

/* ================= the places ================= */
const SLSITES=[{k:'nv',T:SLT,K:{...SLK,yaw:0},name:'Abendrot Sled Dogs',app:'Kennels',dogs:SLDOGS,guests:SLGUESTS,breed:'husky',har:0xc4281e,cold:true,med:SLMEDALS,veh:'sled',run:SLRUN,
  words:{fetch:'Harness the team',track:'the track',brake:'the hook',on:'on the runners'},start:0}];
const SLBEST={t:{},r:{},v:{},fav:{}};try{const o=JSON.parse(localStorage.getItem('lm-sled')||'{}');for(const k of['t','r','v'])for(const s of['nv','lw'])if(o[k]&&Number.isFinite(o[k][s])&&o[k][s]>0&&o[k][s]<9999)SLBEST[k][s]=o[k][s];for(const s of['nv','lw'])if(o.fav&&typeof o.fav[s]==='string')SLBEST.fav[s]=o.fav[s].slice(0,20);}catch(_){}
const SLRIV={};try{const o=JSON.parse(localStorage.getItem('lm-sled-rivals')||'{}');for(const n of Object.keys(o).slice(0,12)){const k=cleanRival(n);if(k)SLRIV[k]={nv:num(o[n].nv,0,9999,0),lw:num(o[n].lw,0,9999,0)};}}catch(_){}
function slSave(){try{localStorage.setItem('lm-sled',JSON.stringify(SLBEST));}catch(_){}for(const S of SLSITES)slBoardDraw(S);}
const SLD={on:false,held:false,mode:0,S:null,tm:0,x:0,z:0,y:0,s:0,lat:0,yaw:0,v:0,vx:0,vz:0,st:0,tl:0,lean:0,roll:0,pitch:0,tp:0,tum:0,ts:1,hook:true,going:false,brk:0,kick:0,kp:0,stam:1,surge:0,ask:0,hold:0,look:0,lookP:0,lookT:0,sy:0,sp:0,fx:0,fz:0,run:null,top:0,done:0,pas:null,pt0:0,snd:null,idea:40,off:0,tumn:0};
const slTime=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');

/* ================= the ground: packed snow you can stand on ================= */
/* which bit of track is near a spot, from a coarse grid: quick enough for every footstep */
function slGrid(T){const G=T.grid=new Map(),R=T.half+9;for(let i=1;i<T.pts.length;i++){const a=T.pts[i-1],b=T.pts[i];for(let x=Math.floor((Math.min(a.x,b.x)-R)/16);x<=Math.floor((Math.max(a.x,b.x)+R)/16);x++)for(let z=Math.floor((Math.min(a.z,b.z)-R)/16);z<=Math.floor((Math.max(a.z,b.z)+R)/16);z++){const k=x*65536+z;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(i);}}}
const _slN={s:0,lat:0,y:0,d:0};
function slNear(T,x,z){const l=T.grid&&T.grid.get(Math.floor(x/16)*65536+Math.floor(z/16));if(!l)return null;let bd=1e9;for(let n=0;n<l.length;n++){const p=T.pts[l[n]-1],q=T.pts[l[n]],dx=q.x-p.x,dz=q.z-p.z;let t=((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz);t=t<0?0:t>1?1:t;const ex=p.x+t*dx-x,ez=p.z+t*dz-z,d=ex*ex+ez*ez;if(d<bd){bd=d;const L=q.s-p.s;_slN.s=p.s+L*t;_slN.y=p.y+(q.y-p.y)*t;_slN.lat=(-(x-p.x)*dz+(z-p.z)*dx)/L;}}_slN.d=Math.sqrt(bd);return _slN;}
/* is this spot part of a track? The grass wants to know (flora.js) */
function sledTrod(x,z){for(const S of SLSITES){const b=S.T.bb;if(b&&x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]){const q=slNear(S.T,x,z);if(q&&q.d<S.T.half+.3)return true;if(!S.cold){const[a,c]=slYardL(S,x,z);if(a>-19&&a<21&&c>-9&&c<11)return true;}}}return false;}
/* small rises and dips in the surface, and the edges turned up by a season of runners */
const slSurf=(s,lat)=>.035+.05*Math.sin(s*.31)*Math.sin(s*.083+1)+.022*Math.sin(s*.9+lat*.6)+.10*smooth(2.3,3.1,Math.abs(lat));
for(const S of SLSITES)slGrid(S.T);
for(let i=AWS.length-1;i>=0;i--){const S=AWS[i];if(Math.abs(S.x-23230)>620||Math.abs(S.z+27900)>420)continue;S.a=S.a.filter(a=>{const q=sledAt(SLT,a.hx,a.hz);return!(q&&q.d<11||Math.hypot(a.hx-SLK.x,a.hz-SLK.z)<34);});if(!S.a.length)AWS.splice(i,1);}
const slYardL=(S,x,z)=>{const K=S.K,a=x-K.x,b=z-K.z,c=Math.cos(K.yaw),s=Math.sin(K.yaw);return[a*c-b*s,a*s+b*c];},slYardW=(S,x,z)=>{const K=S.K,c=Math.cos(K.yaw),s=Math.sin(K.yaw);return[K.x+x*c+z*s,K.z-x*s+z*c];};
/* the height of the packed ground on a track here, or null */
function slTrackY(T,x,z){const q=slNear(T,x,z);return q&&q.d<T.half+.35?q.y+slSurf(q.s,q.lat):null;}
{const s0=surfaceH;surfaceH=function(x,z,y){for(let i=0;i<SLSITES.length;i++){const b=SLSITES[i].T.bb;if(x<b[0]||x>b[1]||z<b[2]||z>b[3])continue;const h=slTrackY(SLSITES[i].T,x,z);if(h!==null)return h;}return s0(x,z,y);};}

/* ================= building ================= */
const SLW={ash:0xb98d58,ash2:0xa67a48,hide:0x5d4636,dark:0x3a2a1e,iron:0x33363c,rope:0x2f5f9a,rope2:0xc8b48c};
const slLampM=new THREE.MeshBasicMaterial({color:0xffe2b0}),slWood=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0c0c0c}),{photo:'wood',photoL:1,key:'slwood',color:'diffuseColor.rgb*=.86+.26*vn(vec2(vWP.y*9.,(vWP.x+vWP.z)*31.));',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.1,.80,.50)*uNight*.42;'});
/* a bent strip of wood through a run of points in its own upright plane */
function slBar(g,L,w,h,c){for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],n=(p,q)=>{const dy=q[1]-p[1],dz=q[2]-p[2],l=Math.hypot(dy,dz)||1;return[-dz/l,dy/l];},P0=L[Math.max(0,i-2)],P3=L[Math.min(L.length-1,i+1)],na=n(P0,b),nb=n(a,P3),s=na[0]<0?-1:1,t=nb[0]<0?-1:1,A=[a[0],a[1]+na[0]*s*h,a[2]+na[1]*s*h],B=[b[0],b[1]+nb[0]*t*h,b[2]+nb[1]*t*h];
    const q=(p,x)=>[p[0]+x,p[1],p[2]],f=(p1,p2,p3,p4)=>{g.quad(p1,p2,p3,p4,c);g.quad(p4,p3,p2,p1,c);};f(q(A,-w),q(A,w),q(B,w),q(B,-w));f(q(a,-w),q(a,w),q(b,w),q(b,-w));f(q(a,w),q(b,w),q(B,w),q(A,w));f(q(a,-w),q(b,-w),q(B,-w),q(A,-w));}}
const slArc=(n,f)=>{const o=[];for(let i=0;i<=n;i++)o.push(f(i/n));return o;},slPipe=(g,L,r,c,seg)=>{for(let i=1;i<L.length;i++)g.tube(L[i-1],L[i],r,r,seg||7,c);};
/* a hide: ragged, thicker in the middle, following whatever it's thrown over */
function slHide(g,cx,cz,l,w,yf,c){const C=new THREE.Color(c),D=C.clone().multiplyScalar(.62),E=C.clone().lerp(new THREE.Color(0xc9b69a),.55),N=30,R=5,pt=(i,k)=>{const a=i/N*Math.PI*2,r=(1+.09*Math.sin(a*3+1)+.05*Math.sin(a*7)+.045*(i%2))*k/R,x=cx+Math.sin(a)*w*r,z=cz+Math.cos(a)*l*r;return[x,yf(x,z)+.035*(1-Math.pow(k/R,4))+.004,z];};
  for(let k=0;k<R;k++)for(let i=0;i<N;i++){const q=new THREE.Color().copy(D).lerp(C,smooth(0,2.6,k+vnoise(i*.55,k*.9)*1.2)).lerp(E,smooth(2.6,4.4,k+vnoise(i*.8+9,k)*.8)).multiplyScalar(.90+.2*vnoise(i*1.7,k*2.3+5));if(!k)g.tri(pt(0,0),pt(i,1),pt(i+1,1),q);else{g.quad(pt(i,k),pt(i,k+1),pt(i+1,k+1),pt(i+1,k),q);}}}
/* the sled: ash, lashed not nailed, with the toe turned up. Nose along -z, runners on y=0, you stand at z=.8 */
const slLash=(g,p)=>g.tube([p[0],p[1]-.022,p[2]],[p[0],p[1]+.022,p[2]],.024,.024,7,SLW.dark);
function slSledGeo(){const g=new GB(),A=SLW.ash,B=SLW.ash2;for(const s of[-1,1]){const x=s*.245;
    slBar(g,[[x,.0,1.18],[x,.0,.4],[x,.0,-.4],[x,.0,-.98],[x,.035,-1.18],[x,.12,-1.36],[x,.24,-1.47],[x,.37,-1.49]],.019,.030,A);slBar(g,[[x,-.004,1.16],[x,-.004,-.98],[x,.030,-1.17]],.021,.006,0x8c949c);
    g.box(x-.045,.031,.52,x+.045,.047,1.14,0x1d1e22);for(let k=0;k<7;k++)g.box(x-.042,.047,.55+k*.085,x+.042,.053,.575+k*.085,0x34363c);
    for(const z of[.40,-.16,-.72]){slPipe(g,[[x,.03,z+.03],[s*.215,.30,z],[s*.21,.30+(z>.3?.02:.155),z-.01]],.0135,B);slLash(g,[s*.215,.30,z]);slLash(g,[x,.05,z+.028]);}
    /* top rails, from the handlebar down to the toe */
    slPipe(g,slArc(8,t=>[s*lerp(.205,.215,t),lerp(.60,.36,Math.pow(t,.6)),lerp(.50,-1.06,t)]),.0135,A);slPipe(g,[[s*.215,.36,-1.06],[s*.20,.37,-1.30],[x*.96,.37,-1.47]],.0125,A);slPipe(g,[[s*.215,.30,.42],[s*.215,.30,-1.05]],.012,A);
    /* handlebar uprights */
    slPipe(g,slArc(6,t=>[s*lerp(.235,.185,t*t),lerp(.03,.96,t),lerp(.34,.60,Math.pow(t,1.2))]),.0145,A);slLash(g,[s*.207,.585,.505]);}
  slPipe(g,slArc(10,t=>{const a=(t-.5)*Math.PI;return[Math.sin(a)*.185,.96+Math.cos(a)*.085,.60+Math.cos(a)*.03];}),.0155,A);for(const s of[-1,1])slPipe(g,slArc(4,t=>[s*lerp(.06,.172,t),lerp(1.045,.995,t*t),.628-.016*t]),.0195,0x2a1c14,9);
  /* the brush bow round the front, cross pieces, slats */
  slPipe(g,slArc(12,t=>{const a=(t-.5)*Math.PI;return[Math.sin(a)*.243,.375,-1.47-Math.cos(a)*.20];}),.0165,A,8);for(const z of[.40,-.16,-.72,-1.04])g.tube([-.215,.29,z],[.215,.29,z],.013,.013,7,B);slPipe(g,[[-.20,.62,.515],[.20,.62,.515]],.0125,B);
  for(let k=0;k<7;k++){const x=-.183+k*.061;g.box(x-.0215,.303,-1.07,x+.0215,.313,.44,k%2?A:B,true);}
  /* the seat: a hide over the slats and up the back, laced to the rail, and a folded blanket on it */
  const back=(x,z)=>z>.10?.318+Math.pow((z-.10)/.36,1.15)*.29:.318;slHide(g,0,-.12,.62,.235,(x,z)=>back(x,Math.min(z,.47)),SLW.hide);
  /* a canvas bag at the front, buckled */
  g.box(-.17,.315,-1.05,.17,.47,-.80,0x6b6a50);g.box(-.174,.47,-1.054,.174,.485,-.796,0x5a5943);for(const x of[-.09,.09])g.box(x-.012,.33,-.798,x+.012,.485,-.79,0x4a2f1f);
  /* a snow hook's rope coiled on the upright */
  for(let k=0;k<3;k++)g.geo(new THREE.TorusGeometry(.052+k*.006,.006,5,14),C=>C.set(SLW.rope2),new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(-.236-k*.008,.56,.47));
  return g.build();}
function slBlanketGeo(on){const g=new GB(),R=0x8a2a3a,W=0xe6dcc4;if(!on){for(let k=0;k<4;k++)g.box(-.17,.352+k*.026,-.50,.17,.377+k*.026,-.24,k%2?R:W,true);return g.build();}
  /* tucked round somebody's legs */
  const N=14,M=10,pt=(i,j)=>{const t=i/N,u=j/M*2-1,z=lerp(.02,-1.02,t),h=.34+.235*Math.pow(Math.max(0,1-u*u),.55)*(1-.25*t)+(t>.88?-.06*(t-.88)/.12:0)+.05*Math.max(0,1-Math.abs(t-.45)*4)*(1-Math.abs(Math.abs(u)-.42));return[u*.245,Math.max(.315,h-(Math.abs(u)>.98?.05:0)),z];};
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const c=i<2?W:i%5===3?W:R;g.quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),c);g.quad(pt(i+1,j),pt(i+1,j+1),pt(i,j+1),pt(i,j),c);}return g.build();}
function slBrakeGeo(){const g=new GB();g.box(-.215,-.012,-.02,.215,.012,.02,SLW.iron,true);for(const s of[-1,1]){g.box(s*.14-.012,-.012,-.26,s*.14+.012,.008,.0,SLW.iron,true);for(const x of[.10,.18])g.tube([s*x,0,0],[s*x,-.075,.035],.010,.002,5,0x6d747c);}g.box(-.10,.012,-.05,.10,.020,.045,0x1d1e22,true);return g.build();}
function slHookGeo(){const g=new GB();for(const s of[-1,1]){slPipe(g,[[s*.02,.26,0],[s*.075,.20,0],[s*.085,.06,.02],[s*.085,-.09,-.05],[s*.085,-.13,-.12]],.0085,0x7d858e);}g.tube([-.085,.06,.02],[.085,.06,.02],.008,.008,6,0x7d858e);g.tube([-.03,.265,0],[.03,.265,0],.010,.010,6,0x7d858e);return g.build();}
/* a lantern: also on the posts */
function slLantern(g,l,x,y,z,k){k=k||1;const q=(a,b)=>[x+a*k,y+b*k,z];g.tube(q(0,-.105),q(0,-.085),.05*k,.045*k,8,SLW.iron,true);g.tube(q(0,.055),q(0,.105),.052*k,.014*k,8,SLW.iron);g.tube(q(0,.105),q(0,.135),.008*k,.008*k,5,SLW.iron,true);for(const s of[-1,1])for(const t of[-1,1])g.tube([x+s*.031*k,y-.09*k,z+t*.031*k],[x+s*.031*k,y+.06*k,z+t*.031*k],.0045*k,.0045*k,4,SLW.iron);l.tube(q(0,-.085),q(0,.055),.027*k,.027*k,8,0xffffff,true);}
/* one sled in the world: what moves on it is separate */
function slVehicle(S){if(S.mkVeh)return S.mkVeh();const g=new THREE.Group(),tilt=new THREE.Group();g.add(tilt);const M=(G,m)=>{const q=new THREE.Mesh(G,m||slWood);q.castShadow=true;q.receiveShadow=true;q.frustumCulled=false;tilt.add(q);return q;},f=new GB(),l=new GB();slLantern(f,l,.262,.60,.52,1);
  const V={g,tilt,body:M(S.geo||(S.geo=slSledGeo())),fold:M(S.geoF||(S.geoF=slBlanketGeo(false))),tuck:M(S.geoT||(S.geoT=slBlanketGeo(true))),brake:M(S.geoB||(S.geoB=slBrakeGeo())),hook:M(S.geoH||(S.geoH=slHookGeo())),fr:M(f.build()),lamp:M(l.build(),slLampM),glow:skGlows([{x:.262,y:.60,z:.52,r:1.3,c:[.95,.66,.32]}])};
  scene.remove(V.glow);tilt.add(V.glow);V.tuck.visible=false;V.brake.position.set(0,.13,.86);g.visible=false;scene.add(g);V.toe=[0,.375,-1.67];
  /* foot brake down, hook in the snow or hung up, who's under the blanket */
  V.pose=(o,dt)=>{V.brake.rotation.x=0;V.brake.position.y=lerp(V.brake.position.y,o.brk>.05?.062-.018*o.brk:.13,Math.min(1,dt*14));const h=o.hook;V.hook.position.set(h?.42:.215,h?.02:.66,h?.62:.60);V.hook.rotation.set(h?-.35:0,h?.3:1.57,0);V.tuck.visible=!!o.pas;V.fold.visible=!o.pas;};return V;}

/* ---- the yard: kennels, the feed store, the harness rail, the board ---- */
function slSignTex(t,bg,fg,w,h,sz){return canTex(w||512,h||96,(g,W_,H_)=>{const s=typeof t==='function'?t():t;g.fillStyle=bg;g.fillRect(0,0,W_,H_);let q=H_*(sz||.66);do{g.font='italic 900 '+q+'px Rubik, sans-serif';q-=2;}while(g.measureText(s).width>W_*.9&&q>10);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(s,W_/2,H_*.54);});}
const slBoardMat=(t,e)=>new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:e||.10});
/* a kennel: raised off the ground, a doorway to curl up in, a roof that keeps the snow on. x across, open to -z */
function slKennel(g,x,z,o){const w=.66,d=.86,h=.86,r=.46,y0=.16,F=0x8a5c36,G=0x7a4f2e,D=0x3b2718,sn=o.snow,q=(a,b,c,e,col)=>g.quad(a.map((v,i)=>i===0?v+x:i===2?v+z:v),b.map((v,i)=>i===0?v+x:i===2?v+z:v),c.map((v,i)=>i===0?v+x:i===2?v+z:v),e.map((v,i)=>i===0?v+x:i===2?v+z:v),col);
  for(const s of[-1,1])g.box(x+s*w*.8-.05,-.5,z-d,x+s*w*.8+.05,y0,z+d,D);g.box(x-w,y0-.04,z-d,x+w,y0,z+d,F,true);
  const n=5;for(let k=0;k<n;k++){const y=y0+k*(h/n),t=y+h/n-.012,c=k%2?F:G;for(const s of[-1,1])g.box(x+s*w-(s>0?.035:0),y,z-d,x+s*w+(s>0?0:.035),t,z+d,c,true);g.box(x-w,y,z+d-.035,x+w,t,z+d,c,true);
    /* the front, round an arched door */
    const a=k<3?.27:k===3?.20:0;if(a){g.box(x-w,y,z-d,x-a,t,z-d+.035,c,true);g.box(x+a,y,z-d,x+w,t,z-d+.035,c,true);}else g.box(x-w,y,z-d,x+w,t,z-d+.035,c,true);}
  for(const s of[-1,1]){g.box(x+s*.29-.022,y0,z-d-.012,x+s*.29+.022,y0+.62,z-d+.01,D,true);}g.box(x-.27,y0+.60,z-d-.012,x+.27,y0+.645,z-d+.01,D,true);
  for(const e of[-1,1])for(let k=0;k<4;k++){const y=y0+h+k*r/4,t=y+r/4,a=w*(1-k/4),b=w*(1-(k+1)/4),Z=e*(d-.0);e<0?q([a,y0+h+k*r/4,Z],[-a,y0+h+k*r/4,Z],[-b,t,Z],[b,t,Z],k%2?G:F):q([-a,y,Z],[a,y,Z],[b,t,Z],[-b,t,Z],k%2?G:F);}
  const X=w+.17,Y=y0+h-.17*r/w,T=y0+h+r,Z=d+.16;for(const s of[-1,1]){const f=(a,b,c,e,col)=>s>0?q(a,b,c,e,col):q(b,a,e,c,col);f([s*X,Y,Z],[s*X,Y,-Z],[0,T,-Z],[0,T,Z],D);f([s*X,Y-.03,-Z],[s*X,Y-.03,Z],[0,T-.03,Z],[0,T-.03,-Z],D);
    if(sn){f([s*(X-.02),Y+.15,Z-.03],[s*(X-.02),Y+.15,-Z+.03],[0,T+.18,-Z+.03],[0,T+.18,Z-.03],SNOWC);f([s*X,Y+.01,Z],[s*X,Y+.01,-Z],[s*(X-.02),Y+.15,-Z+.03],[s*(X-.02),Y+.15,Z-.03],SNOWC);}
    else for(let k=0;k<5;k++){const a=k/5,b=(k+1)/5,P1=(t,o_)=>[s*X*(1-t),lerp(Y,T,t)+.02+o_,0];const A=P1(a,.025),B=P1(b,.0);f([A[0],A[1],Z],[A[0],A[1],-Z],[B[0],B[1],-Z],[B[0],B[1],Z],k%2?0x5a6a52:0x506048);}
    for(const e of[-1,1]){const f2=(a,b,c,d_,col)=>(s>0)===(e>0)?q(a,b,c,d_,col):q(b,a,d_,c,col);f2([s*X,Y-.03,e*Z],[s*X,Y+(sn?.01:.03),e*Z],[0,T+(sn?.01:.03),e*Z],[0,T-.03,e*Z],0x6b4529);f2([0,T-.03,e*Z],[0,T+.02,e*Z],[s*X,Y+.02,e*Z],[s*X,Y-.03,e*Z],0x6b4529);if(sn)f2([s*X,Y+.01,e*Z],[s*(X-.02),Y+.15,e*(Z-.03)],[0,T+.18,e*(Z-.03)],[0,T+.01,e*Z],SNOWC);}}
  /* dark inside, and straw */
  q([-.27,y0+.005,-d+.05],[-.27,y0+.005,d-.06],[.27,y0+.005,d-.06],[.27,y0+.005,-d+.05],0x2a1c12);slStraw(g,x,y0+.02,z-.1,.5,.62,46,o.seed);slStraw(g,x+.1,.05,z-d-.42,.62,.40,26,o.seed+7);}
function slStraw(g,x,y,z,w,d,n,seed){const r=mulberry(seed*77+5);for(let k=0;k<n;k++){const a=r()*3.14,l=.07+r()*.10,X=x+(r()*2-1)*w,Z=z+(r()*2-1)*d,h=y+r()*.05,c=_gc.set(0xd8b765).multiplyScalar(.72+r()*.42).clone(),dx=Math.cos(a)*l,dz=Math.sin(a)*l,wx=-Math.sin(a)*.008,wz=Math.cos(a)*.008,t=(r()-.3)*.05;g.quad([X-dx-wx,h,Z-dz-wz],[X-dx+wx,h,Z-dz+wz],[X+dx+wx,h+t,Z+dz+wz],[X+dx-wx,h+t,Z+dz-wz],c);g.quad([X+dx-wx,h+t,Z+dz-wz],[X+dx+wx,h+t,Z+dz+wz],[X-dx+wx,h,Z-dz+wz],[X-dx-wx,h,Z-dz-wz],c);}}
/* where things stand in the yard, in its own space: x along it, -z towards the track */
const slKx=i=>-15.4+i*3.25,SLYARD={kz:6.2,store:[7.4,5.6],rail:[12.6,4.6],park:[15.7,1.0],board:[18.2,3.8]};
function slYard(S){const nv=S.k==='nv',K=S.K,Y=K.y+.05,G=S.G=new THREE.Group(),g=new GB(),l=new GB(),at=()=>g.at(K.x,Y,K.z,K.yaw);G.visible=false;scene.add(G);S.glows=[];S.names=[];
  const mesh=(b,m)=>{const q=new THREE.Mesh(b.build(),m||slWood);q.castShadow=q.receiveShadow=true;G.add(q);return q;},board=(tex,x,y,z,w,h,ry,e)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),slBoardMat(tex,e)),[a,b]=slYardW(S,x,z);q.position.set(a,Y+y,b);q.rotation.y=K.yaw+Math.PI+(ry||0);G.add(q);return q;},solid=(x,z,hw,hd)=>{const[a,b]=slYardW(S,x,z);addRect(a,b,hw,hd,K.yaw,Y-2,Y+3);},glow=(x,y,z,r,c)=>{const[a,b]=slYardW(S,x,z);S.glows.push({x:a,y:Y+y,z:b,r:r||1.6,c:c||[.95,.64,.30]});};
  at();S.dogs.forEach((d,i)=>{const x=slKx(i),z=SLYARD.kz;slKennel(g,x,z,{snow:nv,seed:i+1});solid(x,z,.72,.92);
    /* the name over the door, painted by hand: it changes when they're renamed */
    g.box(x-.44,1.055,z-.905,x+.44,1.255,z-.875,nv?0x8a2a3a:0x2f4a3a,true);const t=slSignTex(()=>sledDogName(d),nv?'#8a2a3a':'#2f4a3a','#f3e7c8',384,80);S.names.push(t);board(t,x,1.155,z-.909,.84,.175,0,.12);
    /* a post with a ring, and a bowl */
    g.tube([x+1.35,-.4,z-1.6],[x+1.35,.62,z-1.6],.045,.040,7,0x6b4529,true);g.tube([x-.92,.0,z-1.15],[x-.92,.075,z-1.15],.13,.155,14,0xb4bcc4);g.tube([x-.92,.055,z-1.15],[x-.92,.056,z-1.15],.01,.142,14,0x7d99b4);});
  /* ---- the feed store: planks, a stable door open at the top, sacks and a scoop */
  {const[x,z]=SLYARD.store,w=1.9,d=1.45,h=2.2,rz=.85;const pl=(x0,z0,x1,z1,y0,y1)=>{skPlank(g,x0+x,z0+z,x1+x,z1+z,y0,typeof y1==='function'?(a,b)=>y1(a-x,b-z):y1,true);},ro=(a,b)=>h+rz*(1-Math.abs(a)/(w+.35))-.05;g.box(x-w,-.6,z-d,x+w,.06,z+d,0x77726a,true);
   pl(w,d,-w,d,.05,ro);pl(-w,d,-w,-d,.05,h);pl(w,-d,w,d,.05,h);pl(-w,-d,-.55,-d,.05,ro);pl(.55,-d,w,-d,.05,ro);pl(-.55,-d,.55,-d,1.98,ro);g.box(x-.55,.06,z-d-.03,x+.55,1.02,z-d+.03,nv?0x8a2a3a:0x2f4a3a,true);g.box(x-.58,1.02,z-d-.05,x+.58,1.07,z-d+.07,0x6b4529,true);
   for(const s of[-1,1]){const X=w+.4,yE=h-.18,f=(a,b,c,e,col)=>s>0?g.quad(a,b,c,e,col):g.quad(b,a,e,c,col),p=(a,y,b)=>[x+a,y,z+b],Z=d+.4,T=h+rz;f(p(s*X,yE,Z),p(s*X,yE,-Z),p(0,T,-Z),p(0,T,Z),0x523420);f(p(s*X,yE-.05,-Z),p(s*X,yE-.05,Z),p(0,T-.05,Z),p(0,T-.05,-Z),0x6b4529);for(const e of[-1,1]){const k=(s>0)===(e>0),u=[p(s*X,yE-.05,e*Z),p(s*X,yE+.02,e*Z),p(0,T+.02,e*Z),p(0,T-.05,e*Z)];g.quad(...u,0x7a5230);g.quad(...u.slice().reverse(),0x7a5230);if(nv){const v=[p(s*X,yE+.02,e*Z),p(s*(X-.04),yE+.30,e*(Z-.05)),p(0,T+.34,e*(Z-.05)),p(0,T+.02,e*Z)];g.quad(...(k?v:v.slice().reverse()),SNOWC);}}
     if(nv){f(p(s*(X-.04),yE+.30,Z-.05),p(s*(X-.04),yE+.30,-Z+.05),p(0,T+.34,-Z+.05),p(0,T+.34,Z-.05),SNOWC);f(p(s*X,yE+.02,Z),p(s*X,yE+.02,-Z),p(s*(X-.04),yE+.30,-Z+.05),p(s*(X-.04),yE+.30,Z-.05),SNOWC);}else for(let k=0;k<7;k++){const a=k/7,b=(k+1)/7,A=lerp(yE,T,a)+.05,B=lerp(yE,T,b)+.02;f(p(s*X*(1-a),A,Z),p(s*X*(1-a),A,-Z),p(s*X*(1-b),B,-Z),p(s*X*(1-b),B,Z),k%2?0x5a6a52:0x506048);}}
   /* inside: shelves of tins, sacks, a barrel */
   g.box(x-w+.05,1.15,z+d-.42,x+w-.05,1.20,z+d-.06,0x8a6440,true);for(let k=0;k<9;k++)g.tube([x-1.5+k*.36,1.20,z+d-.24],[x-1.5+k*.36,1.20+.16+(k%3)*.05,z+d-.24],.075,.075,10,[0xc4322c,0xe6dcc0,0x2c4a68][k%3],true);
   const sack=(a,b,y,r)=>{g.geo(new THREE.SphereGeometry(1,12,9),C=>C.set(0xb79c6c),new THREE.Matrix4().compose(new THREE.Vector3(x+a,y+.20,z+b),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,r,0)),new THREE.Vector3(.34,.21,.22)));};sack(-1.3,.55,.06,.2);sack(-.75,.75,.06,-.3);sack(-1.05,.62,.42,.5);sack(1.3,.6,.06,1.2);
   sack(-1.45,-d-.45,-.02,.4);sack(-1.0,-d-.62,-.02,1.0);g.tube([x+1.35,0,z-d-.42],[x+1.35,.74,z-d-.42],.25,.27,14,0x7a5230,true);for(const y of[.15,.55])g.tube([x+1.35,y,z-d-.42],[x+1.35,y+.05,z-d-.42],.275,.28,14,SLW.iron);
   solid(x,z+.1,w,d-.1);solid(x-1.2,z-d-.5,.55,.32);addCirc(...slYardW(S,x+1.35,z-d-.42),.3);board(slSignTex(nv?'FEED STORE':'FEED AND WATER',nv?'#8a2a3a':'#2f4a3a','#f3e7c8',512,84),x,2.18,z-d-.44,1.7,.28,0,.14);g.box(x-.88,2.03,z-d-.435,x+.88,2.335,z-d-.40,0x523420,true);
   g.tube([x+.95,2.05,z-d-.02],[x+.95,2.05,z-d-.30],.012,.012,5,SLW.iron);l.at(K.x,Y,K.z,K.yaw);slLantern(g,l,x+.95,1.88,z-d-.30,1.25);glow(x+.95,1.88,z-d-.30,2.0);glow(x,1.6,z,1.6,[.5,.34,.16]);}
  /* ---- the harness rail: a harness on a peg for each, lines, booties, a second hook */
  {const[x,z]=SLYARD.rail;for(const s of[-1,1]){g.tube([x+s*1.7,-.5,z],[x+s*1.7,1.75,z],.06,.05,8,0x6b4529,true);solid(x+s*1.7,z,.08,.08);}g.box(x-1.85,1.55,z-.045,x+1.85,1.68,z+.045,0x7a5230,true);if(nv)g.box(x-1.87,1.68,z-.06,x+1.87,1.76,z+.06,SNOWC);g.box(x-1.7,.85,z-.03,x+1.7,.93,z+.03,0x7a5230,true);
   S.rack=[];for(let k=0;k<6;k++){const X=x-1.42+k*.52,h=new GB();h.at(K.x,Y,K.z,K.yaw);g.tube([X,1.60,z-.03],[X,1.63,z-.16],.012,.012,5,0x3a2a1e);const c=S.har;for(const s of[-1,1]){slPipe(h,slArc(8,t=>[X+s*.080*Math.sin(t*Math.PI),1.60-.26*t,z-.13]),.013,c,5);slPipe(h,slArc(10,t=>[X+s*(.115*Math.sin(t*Math.PI)+.012*Math.sin(t*9+k)),1.34-.47*t,z-.128+.01*Math.sin(t*5+k)]),.013,c,5);slPipe(h,slArc(6,t=>[X+s*lerp(.10,-.085,t),lerp(1.20,1.0,t),z-.135]),.011,c,5);}h.tube([X,.87,z-.12],[X,.78,z-.12],.016,.016,8,0x9aa0a8);S.rack.push(mesh(h));}
   for(let k=0;k<4;k++)g.geo(new THREE.TorusGeometry(.13+k*.006,.008,5,20),C=>C.set(k%2?SLW.rope:0x3f74b4),new THREE.Matrix4().setPosition(x+1.45,1.22-k*.012,z-.10-k*.016));for(let k=0;k<6;k++)g.box(x+1.28+(k%3)*.10,.93,z-.03+(k>2?.05:-.04),x+1.36+(k%3)*.10,1.0,z+.01+(k>2?.05:-.04),[0xc4322c,0x2f66b8,0xf0a82a][k%3],true);}
  /* ---- the board: who's done it quickest, and which way round it goes */
  {const[x,z]=SLYARD.board;for(const s of[-1,1])g.box(x+s*1.12-.05,-.5,z-.05,x+s*1.12+.05,2.35,z+.05,0x6b4529);g.box(x-1.2,.92,z-.04,x+1.2,2.28,z+.03,0x523420,true);g.box(x-1.32,2.30,z-.16,x+1.32,2.38,z+.14,0x6b4529,true);if(nv)g.box(x-1.34,2.38,z-.18,x+1.34,2.50,z+.16,SNOWC);solid(x,z,1.2,.1);S.bestT=canTex(512,440,(c,w,h)=>slBestDraw(S,c,w,h));board(S.bestT,x+.57,1.63,z-.045,1.04,.90,0,.22);board(canTex(512,440,(c,w,h)=>slMapDraw(S,c,w,h)),x-.57,1.63,z-.045,1.04,.90,0,.22);board(slSignTex(S.name.toUpperCase(),nv?'#8a2a3a':'#2f4a3a','#f0d060',1024,92),x,1.055,z-.045,2.2,.20,0,.18);}
  /* ---- lamps on posts, bales, a heap of straw */
  for(const[x,z]of[[-9.0,2.4],[3.0,2.6],[15.0,5.6]]){g.tube([x,-.5,z],[x,2.55,z],.055,.045,8,0x6b4529,true);g.box(x-.03,2.42,z-.42,x+.03,2.48,z+.05,0x6b4529,true);l.at(K.x,Y,K.z,K.yaw);slLantern(g,l,x,2.24,z-.36,1.35);glow(x,2.24,z-.36,2.4);const[a,b]=slYardW(S,x,z);addCirc(a,b,.12);if(nv)g.tube([x,2.55,z],[x,2.61,z],.075,.03,8,SNOWC,true);}
  for(const[x,z,r,y]of[[3.9,7.6,.1,0],[4.0,8.3,.0,0],[4.0,7.9,.15,.42]]){const c=Math.cos(r),s=Math.sin(r);g.m=null;const[a,b]=slYardW(S,x,z);g.at(a,Y+y,b,K.yaw+r);g.box(-.55,0,-.28,.55,.40,.28,0xcfae5e,true);for(const q of[-.25,.25])g.box(q-.012,-.002,-.285,q+.012,.405,.285,0x8a6a3a);if(nv&&y)g.box(-.55,.40,-.28,.55,.47,.28,SNOWC);at();}solid(3.95,7.95,.62,.68);slStraw(g,3.7,.04,6.9,.8,.5,60,31);
  /* ---- the start: two posts and a board over the track */
  {const p=sledPt(S.T,3),yw=Math.atan2(-p.tx,-p.tz);g.at(p.x,p.y,p.z,yw);const H=3.0,w=S.T.half+.75;for(const s of[-1,1]){g.tube([s*w,-1.0,0],[s*w,H+.25,0],.085,.07,9,0x6b4529,true);l.at(p.x,p.y,p.z,yw);slLantern(g,l,s*(w-.32),H-.42,0,1.4);g.tube([s*(w-.32),H-.23,0],[s*(w-.32),H,0],.006,.006,4,SLW.iron);const c=Math.cos(yw),n=Math.sin(yw);S.glows.push({x:p.x+s*(w-.32)*c,y:p.y+H-.42,z:p.z-s*(w-.32)*n,r:2.2,c:[.95,.64,.30]});addCirc(p.x+s*w*c,p.z-s*w*n,.12);}
   g.box(-w-.25,H-.02,-.05,w+.25,H+.42,.05,0x523420,true);if(nv)g.box(-w-.28,H+.42,-.09,w+.28,H+.53,.09,SNOWC);for(const f of[0,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w*2-.6,.34),slBoardMat(slSignTex(f?S.name.toUpperCase():'START AND FINISH',nv?'#8a2a3a':'#2f4a3a','#f3e7c8',1024,60),.16)),o=f?-.056:.056;q.position.set(p.x+Math.sin(yw)*o,p.y+H+.20,p.z+Math.cos(yw)*o);q.rotation.y=yw+(f?Math.PI:0);G.add(q);}g.m=null;}
  mesh(g);S.lampM=mesh(l,slLampM);S.lampM.castShadow=false;}
function slMapDraw(S,g,w,h){const T=S.T,b=T.bb,nv=S.k==='nv';g.fillStyle=nv?'#dfe9f3':'#cdd8b4';g.fillRect(0,0,w,h);const r=mulberry(4);g.fillStyle=nv?'#4d7a68':'#5d7a44';const sc=Math.min((w-90)/(b[1]-b[0]-100),(h-130)/(b[3]-b[2]-100)),X=x=>w/2+(x-(b[0]+b[1])/2)*sc,Y=z=>h/2+22+(z-(b[2]+b[3])/2)*sc;for(let k=0;k<120;k++){const x=r()*w,y=70+r()*(h-80);if(T.pts.some((p,i)=>i%6===0&&Math.hypot(X(p.x)-x,Y(p.z)-y)<22))continue;g.beginPath();g.moveTo(x,y-10);g.lineTo(x+5,y);g.lineTo(x-5,y);g.fill();}
  g.lineJoin=g.lineCap='round';for(const[c,l]of[['#ffffff',15],[nv?'#c8242e':'#7a4a24',8]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();T.pts.forEach((p,i)=>i?g.lineTo(X(p.x),Y(p.z)):g.moveTo(X(p.x),Y(p.z)));g.stroke();}
  g.fillStyle=nv?'#8a2a3a':'#2f4a3a';g.fillRect(0,0,w,54);g.fillStyle='#fff';g.textAlign='center';g.font='italic 900 32px Rubik, sans-serif';g.fillText((T.len/1000).toFixed(1)+' KM ROUND',w/2,39);const p=T.pts[0];g.fillStyle='#1c2430';g.beginPath();g.arc(X(p.x),Y(p.z),10,0,7);g.fill();for(let k=1;k<6;k++){const q=sledPt(T,T.len*k/6);g.save();g.translate(X(q.x),Y(q.z));g.rotate(Math.atan2(q.tz,q.tx));g.fillStyle='#fff';g.beginPath();g.moveTo(6,0);g.lineTo(-4,-5);g.lineTo(-4,5);g.fill();g.restore();}}
function slRows(S){const L=[];if(SLBEST.t[S.k])L.push({name:COOP.name||'You',me:true,t:SLBEST.t[S.k]});for(const n in SLRIV)if(n!==COOP.name&&SLRIV[n][S.k])L.push({name:n,t:SLRIV[n][S.k]});return L.sort((a,b)=>a.t-b.t);}
function slBestDraw(S,g,w,h){g.fillStyle='#16202c';g.fillRect(0,0,w,h);g.fillStyle=S.k==='nv'?'#8a2a3a':'#2f4a3a';g.fillRect(0,0,w,54);g.fillStyle='#fff';g.textAlign='center';g.font='italic 900 34px Rubik, sans-serif';g.fillText('BEST TIMES',w/2,40);const L=slRows(S);g.font='800 27px Rubik, sans-serif';if(!L.length){g.fillStyle='#c9c6ff';g.fillText('Nobody yet.',w/2,130);g.fillText('Have a go.',w/2,166);}
  L.slice(0,4).forEach((r,i)=>{const y=100+i*46;g.textAlign='left';g.fillStyle=r.me?'#ffd84a':'#fff';g.fillText((i+1)+'  '+r.name,28,y);g.textAlign='right';g.fillText(slTime(r.t),w-28,y);});g.textAlign='center';g.font='800 24px Rubik, sans-serif';S.med.forEach((m,i)=>{g.fillStyle=['#ffd84a','#dfe6ee','#e0935a'][i];g.fillText(m[0],w*(.2+i*.3),h-88);g.fillText(slTime(m[1]).slice(0,-3),w*(.2+i*.3),h-54);});}
function slBoardDraw(S){const t=S.bestT;if(!t)return;slBestDraw(S,t.image.getContext('2d'),t.image.width,t.image.height);t.needsUpdate=true;}
