/* ---------- what only Dalmalio's garage and motorcycle shop fit ----------
   A tall windscreen, a wicker basket, a blue glass eye, whitewall tyres, painted schemes and tank stickers. The same bargain as
   nvextras.js: buy a thing once and it's yours to move from bike to bike for nothing, at any garage. DMX.own is what you've bought,
   DMX.fit what's on each bike (by its id): bits of DMBIT, then which scheme (<<4), then which sticker (<<7). Your mate hears it as key dk.
   For the shop in Portamare: DMSTOCK is what it sells, dmShopIn() says you're in it (its shell needs dms:1 and type 'bikes'), and
   shopMenu() in stable.js then sells the right bikes and all of this. */
const DMBIT={screen:1,basket:2,charm:4,wall:8};
const DMITEM=[
  {k:'screen',n:'Riviera windscreen',s:'Tall and clear, with a striped skirt. Your hair will be just as you left it',p:85},
  {k:'basket',n:'Wicker basket',s:'Comes with lemons, a loaf and a checked cloth',p:45},
  {k:'charm',n:'Blue glass eye',s:'Hangs from the bars and keeps a lookout for you',p:15},
  {k:'wall',n:'Whitewall tyres',s:'For arriving in',p:90}];
/* what they're called, by number: only ever add to the end. 0 is plain */
const DMSCH=[['Plain','Just the one colour'],['Broad stripe','Cream, straight over the middle, edged in gold',110],['Twin stripes','Two thin ones. Quicker than one, obviously',95],['Chequers','A band of black and white from nose to tail',130],['Two-tone','Cream below, your colour above, a gold line between',120],['Terrazzo','Like the floor of a very good café',160]];
const DMSTICK=[['None','Leave it bare'],['Smiling sun','It knows something',12],['Lemon','Ripe',12],['Swallow','For anyone who always comes back',12],['Octopus','Eight hands and no gloves',12],['Dalmalio','The flag, in a shield',12],['Harbour cat','Asleep on your tank, for ever',12],['Number 7','Of course it\'s 7',12],['Anchor','Holds on well',12],...THSTICKS];
const DMSTOCK={name:'Moto Marina',get bikes(){return FLEET.map((b,i)=>i).filter(i=>FLEET[i].dm);},get gauges(){return GAUGES.map((g,i)=>i).filter(i=>GAUGES[i].dm);},get cols(){return DMCOLS.map((c,i)=>8+NVCOLS.length+i);},items:DMITEM,schemes:DMSCH,stickers:DMSTICK,
  /* a place on an ordinary 18 by 14 shop floor for each: x, z, which way it points (as BIKEFLOOR in bikeshop.js) */
  floor:{13:[-6.35,-1.35,-1.95],14:[0,1.05,.6],15:[6.45,-.55,1.95],16:[-5.15,2.75,-2.15]}};
const DMX={own:new Set(),sch:new Set(),stk:new Set(),fit:{}};
const dmTidy=m=>{m=(m|0)&2047;if((m>>4&7)>=DMSCH.length)m&=~112;if((m>>7)>=DMSTICK.length)m&=127;return m;};
try{const o=JSON.parse(localStorage.getItem('lm-dmkit')||'null'),L=v=>Array.isArray(v)?v:[];if(o&&typeof o==='object'){for(const k of L(o.own))if(DMBIT[k])DMX.own.add(k);for(const i of L(o.sch))if(DMSCH[i])DMX.sch.add(i);for(const i of L(o.stk))if(DMSTICK[i])DMX.stk.add(i);
  for(const b in o.fit||{})if(FLEET.some(B=>B.id===b)){const m=dmTidy(+o.fit[b]);let q=0;for(const k of DMX.own)q|=m&DMBIT[k];if(DMX.sch.has(m>>4&7))q|=m&112;if(DMX.stk.has(m>>7))q|=m&~127;DMX.fit[b]=q;}}}catch(_){}
function dmKeep(){try{localStorage.setItem('lm-dmkit',JSON.stringify({own:[...DMX.own],sch:[...DMX.sch],stk:[...DMX.stk],fit:DMX.fit}));}catch(_){}}
const dmBits=()=>DMX.fit[FLEET[FLT.on].id]||0,dmHere=()=>landOf(bodyX(),bodyZ())==='dalmalio',dmShopIn=()=>!!(P.inside&&P.inside.dms);

/* ---- what it looks like ---- */
Object.assign(NVTR,{cicala:[.232,.050,.232,.050],formica:[.232,.050,.232,.054,.395],fulmine:[.325,.050,.325,.062],balestra:[.330,.048,.330,.052]});
/* bikes with a screen of their own, or nowhere to put one */
const DMNOSCR=new Set(['wayfarer','corvane','ibex','fulmine']);
/* where a basket goes: on the rack in front of a scooter's shield ('f'), or on the left of the carrier */
const DMBASK={hack:[-.330,.655,.720],lapwing:[-.275,.600,.760],pippin:[0,.520,-.640,'f'],nightjar:[-.290,.600,.800],firecrest:[-.300,.660,.790],balestra:[-.300,.655,.780],murmel:[-.255,.590,.780],silberdistel:[-.310,.640,.800],cicala:[0,.472,-.622,'f']};
const _dmTx={};
function dmStickTex(i){if(_dmTx[i])return _dmTx[i];const c=document.createElement('canvas');c.width=c.height=256;const D=c.getContext('2d'),R=(f,o)=>{D.save();D.translate(128,128);f();D.restore();},disc=(r,q)=>{D.fillStyle=q;D.beginPath();D.arc(0,0,r,0,7);D.fill();};
  R([()=>{},
  ()=>{disc(120,'#fffaf0');D.fillStyle='#f0a028';for(let k=0;k<16;k++){const a=k*.3927,l=k%2?90:112;D.beginPath();D.moveTo(Math.cos(a-.15)*62,Math.sin(a-.15)*62);D.quadraticCurveTo(Math.cos(a+(k%2?0:.10))*l*.8,Math.sin(a+(k%2?0:.10))*l*.8,Math.cos(a)*l,Math.sin(a)*l);D.lineTo(Math.cos(a+.15)*62,Math.sin(a+.15)*62);D.fill();}disc(66,'#fbc93a');D.strokeStyle='#8a4416';D.lineWidth=6;D.lineCap='round';for(const s of[-1,1]){D.beginPath();D.arc(s*24,-10,11,Math.PI*1.1,Math.PI*1.9);D.stroke();D.fillStyle='#ee7a3a';D.beginPath();D.arc(s*38,18,11,0,7);D.fill();}D.beginPath();D.moveTo(0,-8);D.quadraticCurveTo(-10,14,3,15);D.stroke();D.beginPath();D.arc(0,14,26,.35,2.79);D.stroke();},
  ()=>{disc(120,'#dff0ea');dmLemonPic(D,-8,14,62,-.45);D.fillStyle='#fff';for(let k=0;k<5;k++){D.beginPath();D.ellipse(66+Math.cos(k*1.2566)*13,58+Math.sin(k*1.2566)*13,11,7.5,k*1.2566,0,7);D.fill();}D.fillStyle='#e8b428';D.beginPath();D.arc(66,58,6,0,7);D.fill();},
  ()=>{disc(120,'#f6ecd0');D.strokeStyle='#23456a';D.lineWidth=6;D.beginPath();D.arc(0,0,108,0,7);D.stroke();dmSwallow(D,-4,2,176,.6,'#23456a','#b0402a');},
  ()=>{disc(120,'#bfe0e4');D.strokeStyle='#c2452e';D.lineCap='round';for(let k=0;k<8;k++){const s=k<4?-1:1,q=k%4,x=s*(8+q*13);for(let i=0;i<14;i++){const u=i/13,v=(i+1)/13,P_=t=>[x+s*(q*22+6)*Math.sin(t*2.2)+s*Math.sin(t*7+q)*9*t,12+t*(82-q*13)-Math.max(0,t-.72)*70];D.lineWidth=17*(1-u*.72);D.beginPath();D.moveTo(...P_(u));D.lineTo(...P_(v));D.stroke();}}D.fillStyle='#d8553a';D.beginPath();D.ellipse(0,-34,46,54,0,0,7);D.fill();D.fillStyle='rgba(255,255,255,.28)';D.beginPath();D.ellipse(-16,-58,13,18,.4,0,7);D.fill();for(const s of[-1,1]){D.fillStyle='#fffaf0';D.beginPath();D.arc(s*18,-14,13,0,7);D.fill();D.fillStyle='#22181a';D.beginPath();D.arc(s*16,-12,6.5,0,7);D.fill();}D.strokeStyle='#7a2414';D.lineWidth=4;D.beginPath();D.arc(0,4,11,.4,2.7);D.stroke();},
  ()=>{const S=()=>{D.beginPath();D.moveTo(-92,-104);D.quadraticCurveTo(0,-122,92,-104);D.lineTo(92,14);D.quadraticCurveTo(84,82,0,118);D.quadraticCurveTo(-84,82,-92,14);D.closePath();};S();D.save();D.clip();['#2f6fb0','#f4f1e6','#c8643c'].forEach((q,i)=>{D.fillStyle=q;D.fillRect(-92+i*61.4,-124,62,250);});D.restore();S();D.strokeStyle='#d8b04a';D.lineWidth=12;D.stroke();dmSwallow(D,0,2,60,0,'#23456a','#b0402a');},
  ()=>{disc(120,'#f3d9b8');D.fillStyle='#d8813a';D.beginPath();D.ellipse(2,30,86,52,0,0,7);D.fill();D.beginPath();D.arc(-50,2,42,0,7);D.fill();for(const s of[-1,1]){D.beginPath();D.moveTo(-50+s*36,-6);D.lineTo(-50+s*38,-58);D.lineTo(-50+s*6,-34);D.fill();}D.strokeStyle='#d8813a';D.lineWidth=20;D.lineCap='round';D.beginPath();D.moveTo(74,44);D.quadraticCurveTo(70,86,0,76);D.stroke();D.strokeStyle='#a4521c';D.lineWidth=8;for(const x of[18,40,62]){D.beginPath();D.moveTo(x,-14+Math.abs(x-30)*.35);D.quadraticCurveTo(x+10,8,x+4,22);D.stroke();}D.strokeStyle='#5a2c12';D.lineWidth=5;for(const s of[-1,1]){D.beginPath();D.arc(-50+s*17,2,9,.3,2.84);D.stroke();}D.fillStyle='#c85a5a';D.beginPath();D.moveTo(-56,14);D.lineTo(-44,14);D.lineTo(-50,21);D.fill();},
  ()=>{disc(120,'#fbfaf4');D.strokeStyle='#17181b';D.lineWidth=7;D.beginPath();D.arc(0,0,108,0,7);D.stroke();gText(D,'7',0,10,190,'#17181b',{w:'italic 900'});},
  ()=>{disc(120,'#2f6fb0');D.strokeStyle='#f4f1e6';D.lineCap='round';D.lineWidth=15;D.beginPath();D.arc(0,-66,17,0,7);D.stroke();D.beginPath();D.moveTo(0,-48);D.lineTo(0,76);D.moveTo(-38,-26);D.lineTo(38,-26);D.stroke();D.beginPath();D.arc(0,4,72,.35,2.79);D.stroke();D.fillStyle='#f4f1e6';for(const s of[-1,1]){D.beginPath();D.moveTo(s*86,8);D.lineTo(s*54,18);D.lineTo(s*82,46);D.fill();}}][i]||(()=>THSTICK[i](D)));
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return _dmTx[i]=new THREE.MeshLambertMaterial({map:t,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});}
/* a patch of the bike's own skin, found by feeling for it: from (o) along (d), n by n points over w metres; right and up say which way it reads */
function dmFeel(geo,o,d,right,up,w){const n=6,m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),rc=new THREE.Raycaster(),p=[],uv=[],ix=[],O=new THREE.Vector3(),D=new THREE.Vector3(...d);if(!geo.boundingSphere)geo.computeBoundingSphere();let hits=0;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=(i/n-.5)*w,b=(j/n-.5)*w;O.set(o[0]+right[0]*a+up[0]*b,o[1]+right[1]*a+up[1]*b,o[2]+right[2]*a+up[2]*b);rc.set(O,D);const h=rc.intersectObject(m)[0];if(h)hits++;const q=h?h.point:null;p.push(q?[q.x-d[0]*.0042,q.y-d[1]*.0042,q.z-d[2]*.0042]:null);uv.push(i/n,j/n);}
  if(hits<(n+1)*(n+1))return null;let sp=[1e9,-1e9];for(const q of p){const k=q[0]*d[0]+q[1]*d[1]+q[2]*d[2];sp=[Math.min(sp[0],k),Math.max(sp[1],k)];}if(sp[1]-sp[0]>w*.7)return null;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+1,a+n+2,a,a+n+2,a+n+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.userData.keep=true;return g;}
const _dmSk=new Map(),DMSIDE={cicala:['tail',.455,.545,.13],formica:['tail',.500,.222,.13],pippin:['tail',.545,.560,.12],postillion:['tank',.905,-.300,.085],postillion690:['tank',.905,-.300,.085],bernhard:['tank',.90,-.02,.08]};
function dmPatches(bk){const k=bk.kind||0;let L=_dmSk.get(k);if(L)return L;L=[];const q=DMSIDE[FLEET[k].id],part=q?q[0]:'tank',m=bk.soft[part],g=k?fleetGeo(k)[part]:m.geometry;if(!g||!g.attributes.position||!g.attributes.position.count){_dmSk.set(k,L);return L;}g.computeBoundingBox();const b=g.boundingBox,off=m.position;
  for(const s of[-1,1])for(const f of[1,.78,.58]){const w=(q?q[3]:Math.min(.105,(b.max.y-b.min.y)*.62))*f,y=q?q[1]-off.y:lerp(b.min.y,b.max.y,.50),z=q?q[2]-off.z:lerp(b.min.z,b.max.z,.66);const G=dmFeel(g,[s*.8,y,z],[-s,0,0],[0,0,-s],[0,1,0],w);if(G){L.push([part,G]);break;}}
  /* and one on top of the tank, right way up for whoever's riding */
  if(part==='tank')for(const f of[1,.75])for(const t of[.70,.60,.80]){const G=dmFeel(g,[0,.8,lerp(b.min.z,b.max.z,t)],[0,-1,0],[1,0,0],[0,0,-1],.092*f);if(G){L.push([part,G]);return _dmSk.set(k,L),L;}}
  _dmSk.set(k,L);return L;}
const _dmg=new Map(),dmGeo=(k,f)=>{let g=_dmg.get(k);if(!g){const b=new BB();f(b);g=b.build();g.userData.keep=true;_dmg.set(k,g);}return g;};
const dmWall=(R,t)=>dmGeo('w'+R+t,b=>{b.ink('wht');for(const s of[-1,1])b.turn([0,0,0],[s,0,0],[[t*.915,R-t*1.52],[t*1.018,R-t*1.15],[t*.955,R-t*.70]],36);});
/* the basket: woven tapering sides, a rolled rim, two straps, and what's for lunch. f: the one on the front, wider and lower */
const dmBasket=f=>dmGeo('b'+(f?1:0),b=>{const w=f?.135:.088,d=f?.085:.150,h=f?.125:.215,N=f?8:13,rg=(y,k,e)=>Array.from({length:32},(_,i)=>{const a=(i+.5)/32*6.28319,c=Math.cos(a),s=Math.sin(a),q=(i%2?1:-1)*e;return[Math.sign(c)*Math.pow(Math.abs(c),.62)*(w*k+q),y,Math.sign(s)*Math.pow(Math.abs(s),.62)*(d*k+q)];});
  for(let j=0;j<N;j++){const y=j/N*h-h*.5,H=h/N,k=lerp(.80,1,j/N);b.ink('wik');b.C.multiplyScalar(j%2?.88:1.04);const e=j%2?.0028:-.0028;b.loft([rg(y,k,e),rg(y+H*.5,k*1.012,e*1.6),rg(y+H,lerp(.80,1,(j+1)/N),e)],{});}b.ink('brd').loft([rg(-h*.5,.80,0),rg(-h*.5+.001,.10,0)]);b.ink('wik');b.C.multiplyScalar(.80);b.pipe([...rg(h*.5,1.01,0).filter((_,i)=>i%2===0),rg(h*.5,1.01,0)[0]],.0085,7,48);
  for(const s of f?[-1,1]:[]){b.ink('tan').cube(s*w*.5,.02,d*.99,.018,h*1.05,.010);b.ink('brs').cube(s*w*.5,.02,d*1.06,.024,.022,.004);}if(!f)for(const s of[-1,1]){b.ink('tan').cube(-w*1.03,.01,s*d*.45,.010,h*1.06,.020);b.ink('chr').pipe([[w*.9,h*.30,s*d*.45],[w+.05,h*.42,s*d*.45],[w+.13,h*.62,s*d*.45]],.0055,6,8);b.ink('tan');b.ink('brs').cube(-w*1.10,.01,s*d*.45,.004,.024,.026);}
  /* the cloth, spilling over one side in checks */
  const cl=(u,v)=>{const x=lerp(-w*.95,w*.95,u),z=v<.62?lerp(-d*.6,d*.93,v/.62):d*(1.05)+.012,y=v<.62?h*.5+.012+.022*Math.sin(u*9+v*5)*(.6+v):h*.5+.010-(v-.62)*.22-.006*Math.sin(u*16);return f?[x,y,-z]:[-z*w/d,y,x*d/w];},n=10,m=12;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=(i%2)+(j%2);b.ink(a===2?'tom':a?'ter':'ivo');b.loft([[cl(i/n,j/m),cl((i+1)/n,j/m)],[cl(i/n,(j+1)/m),cl((i+1)/n,(j+1)/m)]],{open:true});}
  const L=f?[[-.075,.045],[-.02,.060],[.045,.040]]:[[.02,.09],[-.03,.03],[.03,-.02]];L.forEach(([x,z],k)=>{dmLemon(b,x,h*.5+.032,z*(f?.6:1),k*1.9+.4,k);if(k!==1)dmLeaf(b,x+.01,h*.5+.052,z*(f?.6:1),k*2.2,.5,.065);});
  /* a loaf sticking out at the back */const p=f?[.085,h*.5-.05,.035]:[.02,h*.5-.05,-.095],D=f?[.42,1,.10]:[-.10,1,-.42];b.ink('bir').turn(p,D,[[0,.020],[.05,.027],[.14,.028],[.20,.020],[.222,.008],[.224,0]],12);b.ink('crm');const q=new THREE.Vector3(...D).normalize();for(let k=0;k<4;k++){const t=.075+k*.036;b.ball([p[0]+q.x*t-(f?.012:.0),p[1]+q.y*t+.004,p[2]+q.z*t-(f?.022:-.024)*(f?1:1)],.0125,.45,.7,8);}});
const dmScreen=()=>dmGeo('scr',b=>{const R=[],rows=[[.02,.205,.0],[.10,.215,-.012],[.20,.205,.012],[.30,.180,.048],[.38,.130,.085],[.405,.070,.100]];for(const[y,w,z]of rows)R.push(Array.from({length:15},(_,i)=>{const u=i/7-1;return[u*w,y+.055,z+.085*u*u-.02];}));
  b.ink('chr').pipe([...R.map(r=>r[0]),...R[5].slice(3,12,3),...R.slice().reverse().map(r=>r[14])],.0058,7,60);for(const s of[-1,1]){b.rod([s*.150,.090,.045],[s*.100,-.03,.060],.0062);b.ball([s*.150,.090,.038],.012);}
  /* a skirt under it in deck-chair stripes */for(let i=0;i<14;i++){b.ink(i%2?'ivo':'sea');const c=u=>[u*.205,.075,.085*u*u-.024],e=u=>[u*.165,-.045,.070*u*u-.010],a=i/7-1,q=(i+1)/7-1,mm=(a+q)/2;b.loft([[c(a),c(mm),c(q)],[e(a),[e(mm)[0],e(mm)[1]-.014,e(mm)[2]],e(q)]],{open:true});}});
const dmScreenPane=()=>dmGeo('scrp',b=>{const rows=[[.02,.205,.0],[.10,.215,-.012],[.20,.205,.012],[.30,.180,.048],[.38,.130,.085],[.405,.070,.100]];b.ink('glass').loft(rows.map(([y,w,z])=>Array.from({length:15},(_,i)=>{const u=i/7-1;return[u*w,y+.055,z+.085*u*u-.02];})),{open:true});});
const dmCharm=()=>dmGeo('eye',b=>{b.ink('lea').turn([0,.018,0],[1,0,0],[[-.008,.0175],[-.008,.0210],[.008,.0210],[.008,.0175]],14);b.ink('tan').rod([0,-.002,0],[0,-.050,0],.0022,.0022,5);const e=(z,s)=>{b.ink('sea').turn([0,-.082,z*0],[0,0,s],[[0,.030],[.006,.031],[.010,.026]],24);b.ink('wht').turn([0,-.082,0],[0,0,s],[[.0092,.0245],[.0112,.020],[.0118,0]],22);b.ink('sky').turn([0,-.082,0],[0,0,s],[[.0114,.0145],[.0132,.012],[.0138,0]],18);b.ink('blk').turn([0,-.082,0],[0,0,s],[[.0134,.0070],[.0148,.005],[.0150,0]],14);};e(0,1);e(0,-1);b.ink('sea').ball([0,-.052,0],.0055);b.ink('tom');for(let k=0;k<5;k++)b.rod([(k-2)*.0012,-.112,0],[(k-2)*.0045,-.146,0],.0014,.0010,4);b.ink('gold').ball([0,-.113,0],.0052);});
function dmDress(bk,m){m=dmTidy(m);if(bk.dmQ===m||bk.dmQ===undefined&&!m)return;bk.dmQ=m;for(const q of bk.dmM||[])q.parent&&q.parent.remove(q);bk.dmM=[];bk.dmEye=null;const id=FLEET[bk.kind||0].id,T=NVTR[id]||NVTR.hack,put=(par,g,mat)=>{const q=new THREE.Mesh(g,mat||nvMat());q.castShadow=GFX.q>=2&&!mat;par.add(q);bk.dmM.push(q);return q;};
  if(bk.bodyMat.userData.sch)bk.bodyMat.userData.sch.value=m>>4&7;
  if(m&8){put(bk.front,dmWall(T[0],T[1]));for(const x of T[4]?[-T[4],T[4]]:[0])put(bk.rear,dmWall(T[2],T[3])).position.x=x;}
  if(m&1&&!DMNOSCR.has(id)){put(bk.soft.hl,dmScreen());put(bk.soft.hl,dmScreenPane(),flPaneM).renderOrder=3;}
  if(m&2&&DMBASK[id]){const B=DMBASK[id];put(bk.g,dmBasket(!!B[3])).position.set(B[0],B[1],B[2]);}
  if(m&4){const M=bk.gripM?bk.gripM[1]:null,p=new THREE.Vector3(.215,.064,.080);if(M)p.applyMatrix4(M);const q=put(bk.yoke,dmCharm());q.position.copy(p);bk.dmEye=q;}
  const s=m>>7;if(s)for(const[part,g]of dmPatches(bk)){const q=put(bk.soft[part],g,dmStickTex(s));q.castShadow=false;}}

/* ---- every frame, from updateBikes in stable.js ---- */
let _dmA=0;
function dmFitTick(dt,live){const m=dmBits();if(OWNBIKE)for(const b of[OWNBIKE.pk,OWNBIKE.fp]){dmDress(b,m);if(b.dmEye){_dmA=P.foot?_dmA*.98:lerp(_dmA,P.lean*.8,Math.min(1,dt*6));b.dmEye.rotation.z=_dmA+Math.sin(FX.time.value*8.3)*.06*Math.min(1,Math.abs(P.v)/14);b.dmEye.rotation.x=-.05*Math.min(6,P.v/9);}}
  for(const q of COOP.mates.values())dmDress(q.bk,num(q.s.raw&&q.s.raw.dk,0,2047,0));}

/* ---- at the garage, and in the shop ---- */
const dmGarageRow=()=>{const here=dmHere();return here||DMX.own.size||DMX.sch.size||DMX.stk.size?[{label:here?'Dress it up':'Your Dalmalio extras',sub:here?'Screens, baskets, whitewalls, painted schemes, stickers. Only done over here':'Move what you bought in Dalmalio on or off this bike',price:here?'From £12':'Free',act:()=>dmMenu()}]:[];};
const _dmSet=(n,back,msg)=>{DMX.fit[FLEET[FLT.on].id]=dmTidy(n);dmKeep();back(msg);};
const _dmPay=(n,p)=>{P.cash-=p;ledger(n,-p);};
const dmPicks=(L,own,cur,shift,mask,back,off)=>L.map((q,i)=>{const on=cur===i,mine=!i||own.has(i);if(!mine&&!(q[3]?thHere():dmHere()))return null;return{label:q[0],sub:on?'That\'s how it is now':off&&i?off:q[1],price:on?'On it':mine?'Free':'£'+q[2],off:on||!!(off&&i)||!mine&&P.cash<q[2],why:on||off&&i?'':'Not enough cash',act:()=>{if(!mine){_dmPay(q[0],q[2]);own.add(i);}sfx('gear-up',.6);_dmSet(dmBits()&~mask|i<<shift,back,i?q[0]+', done':'All cleaned off');}};}).filter(Boolean);
function dmMenu(msg){const m=dmBits(),here=dmHere(),id=FLEET[FLT.on].id,no={screen:DMNOSCR.has(id)&&'This one won\'t take it',basket:!DMBASK[id]&&'There\'s nowhere to hang one on this'},back=dmShopIn()?()=>shopMenu():()=>garageMenu();
  const L=DMITEM.filter(q=>here||DMX.own.has(q.k)).map(q=>{const on=!!(m&DMBIT[q.k]),own=DMX.own.has(q.k),n=!on&&no[q.k];return{label:q.n,sub:n||q.s,price:on?'Take off':own?'Fit it':'£'+q.p,off:!!n||!own&&P.cash<q.p,why:n?'':'Not enough cash',act:()=>{if(!own){_dmPay(q.n,q.p);DMX.own.add(q.k);}sfx('gear-up',.6);_dmSet(m^DMBIT[q.k],dmMenu,q.n+(on?' off again. We\'ll keep it for you':' fitted'));}};});
  if(here||DMX.sch.size)L.push({label:'Painted schemes',sub:DMSCH[m>>4&7][0]+' at the moment',price:here?'From £95':'Free',act:()=>dmSchemes()});if(here||DMX.stk.size)L.push({label:'Tank stickers',sub:(m>>7?DMSTICK[m>>7][0]:'None')+' at the moment',price:here?'£12':'Free',act:()=>dmStickers()});
  L.push({label:'Back',sub:'',act:back});openMenu(msg||'Dress it up',L);}
function dmSchemes(msg){openMenu(msg||'Painted schemes',[...dmPicks(DMSCH,DMX.sch,dmBits()>>4&7,4,112,dmSchemes,FLT.on?'':'Not on the depot\'s own bike. They\'d want it back as it was'),{label:'Back',sub:'',act:()=>dmMenu()}]);}
function dmStickers(msg){openMenu(msg||'Tank stickers',[...dmPicks(DMSTICK,DMX.stk,dmBits()>>7,7,~127,dmStickers,''),{label:'Back',sub:'',act:()=>thHere()?garageMenu():dmMenu()}]);}
/* the phone's Bike app */
const dmPhone=()=>{const m=dmBits(),L=DMITEM.filter(q=>m&DMBIT[q.k]).map(q=>q.n.toLowerCase());if(m>>4&7)L.push(DMSCH[m>>4&7][0].toLowerCase());if(m>>7)L.push('a sticker ('+DMSTICK[m>>7][0].toLowerCase()+')');return L.length?'<div class="dim" style="margin-top:4px">Dressed up with: '+L.join(', ')+'</div>':'';};

/* what there is to spot over there, so that the wildlife book has a page for it from the start (js/dmanimals.js) */
Object.assign(WILD_SEEN,{cat:['Harbour cats',28],donkey:['Donkeys',110],goat:['Goats on the terraces',150],tortoise:['A tortoise',16],flamingo:['Flamingos',190],heron:['A grey heron',90],pelican:['The quay pelican',55],gecko:['A gecko',9],swift:['Swifts',150]});
