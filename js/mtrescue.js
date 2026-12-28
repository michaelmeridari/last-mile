/* ================= mountain rescue at Edelfirn =================
   A hut by the ski hire with a board, a radio and Hedda in it. Calls come in one at a time: you go up (skis, chairlift, bike or
   on foot), Bruno finds them, you put them right with your own two hands, and most of them come home on the sledge.
   A job on shift.js. In this file, in order: small sounds, the hut, who's in trouble and where, the sledge, the person, Bruno,
   putting them right, the man on the chairlift, the goat, the job itself.

   One call is one small object, MR.C, that both riders can change: whoever touched it last sends it (mrPack) and the higher
   version wins. Whoever has the sledge only says so; where it is comes from where they are, on both machines.
     st  0 looking, 1 found, 2 seen to, 3 on the sledge, 4 home
     s,p which step of putting them right, and how far through it; ow how many times they've said so
     hold,brk  the slots of whoever's pushing the sledge and whoever's on the front, -1 for nobody; cup how much cocoa is left */

/* ---- small sounds made here, for what there's no recording of: f to f1 hertz over d seconds ---- */
function synTone(f,f1,d,v,type,at,when){if(!audio||W.mute||!audio.ac)return;const ac=audio.ac,t=ac.currentTime+(when||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1||f),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.02,d*.2));g.gain.setTargetAtTime(0,t+d*.7,d*.12);o.connect(g);
  if(at){const p=makePanner();setPos(p,...at);g.connect(p);p.connect(audio.sfxBus);}else g.connect(audio.sfxBus);o.start(t);o.stop(t+d+.1);}
function synNoise(f,q,d,v,at,when){if(!audio||W.mute||!audio.ac)return;const ac=audio.ac,t=ac.currentTime+(when||0),s=skNoise('bandpass',f,q);s.src.loop=false;s.src.stop(t+d+.1);s.g.gain.setValueAtTime(0,t);s.g.gain.linearRampToValueAtTime(v,t+.01);s.g.gain.setTargetAtTime(0,t+d*.6,d*.18);if(at){const p=makePanner();setPos(p,...at);s.g.disconnect();s.g.connect(p);p.connect(audio.sfxBus);}}
const mrRadio=()=>{if(SFX['rescue-radio']){sfx('rescue-radio',.7);return;}synNoise(1900,1.2,.30,.16);synTone(1180,1180,.09,.05,'square',null,.32);synTone(1480,1480,.09,.05,'square',null,.44);};
/* six blasts on a whistle: what you're meant to do when you're lost */
const mrWhistle=(x,y,z)=>{if(SFX['rescue-whistle']){sfxAt('rescue-whistle',2.2,x,y,z);return;}for(let k=0;k<3;k++){synTone(2350,2480,.34,1.5,'triangle',[x,y,z],k*.52);synTone(2390,2440,.34,.9,'sine',[x,y,z],k*.52);}};

/* a frame like a shop's, for shiftWork and anything else that wants its own space: local -z is the way it faces */
function mrFrame(x,y,z,yaw){const c=Math.cos(yaw),s=Math.sin(yaw);return{x,y,z,rx:c,rz:-s,ox:s,oz:c,open:true,g:{rotation:{y:yaw}}};}

/* ================= the hut ================= */
const MR={C:null,t:0,best:null,brake:0,sp:null,sl:[],who:null,kit:{},cz:{},snd:0,n:0,skis:false};
const MRP={hw:4.4,hd:2.7};
{const q=MRP;[q.x,q.z]=skW(-31,42);q.yaw=SKB.yaw;const co=Math.cos(q.yaw),si=Math.sin(q.yaw);q.W=(x,z)=>[q.x+x*co+z*si,q.z-x*si+z*co];q.L=(x,z)=>{const a=x-q.x,b=z-q.z;return[a*co-b*si,a*si+b*co];};
 let m=-1e9;for(let a=-q.hw-1;a<=q.hw+1;a+=1.2)for(let b=-q.hd-2.6;b<=q.hd+.6;b+=1.2)m=Math.max(m,skiY(...q.W(a,b)));q.y=m+.10;{const[a,b]=q.W(0,-1.0);skDeck(a,b,q.yaw,q.hw+.5,q.hd+1.3,q.y,.45);}q.sh=mrFrame(q.x,q.y,q.z,q.yaw);plotTake(q.x,q.z,12);
 const g=new GB(),{hw,hd}=q,h=2.8,rise=1.7,o=(x,z)=>h+rise*(1-Math.abs(z)/(hd+1.3))-.12,A=()=>g.at(q.x,q.y,q.z,q.yaw),WHT=0xf4f1e6,RED=0xc4281e;A();
 /* a floor of boards, running out to a step at the front */
 for(let k=0;k<29;k++)g.box(-hw-.3,-1.2,-hd-2.0+k*.26,hw+.3,.075,-hd-2.0+k*.26+.245,[0x8a6440,0x80593a,0x946c46][k%3]);g.box(-hw-.3,-1.2,-hd-2.35,hw+.3,-.02,-hd-2.02,0x7a5a3c);
 for(const[a,b,c,d]of[[hw,hd,-hw,hd],[-hw,hd,-hw,-hd],[hw,-hd,hw,hd]])skPlank(g,a,b,c,d,.6,a===c?o:h+.38,true);
 for(const s of[-1,1]){g.box(s*hw-.09,0,-hd,s*hw+.09,.66,hd,STONE);skPlank(g,s>0?3.5:-hw,-hd,s>0?hw:-3.5,-hd,0,h+.38,true);g.cbox(s*3.5,h/2,-hd,.18,h,.2,SK_WOOD2);}g.box(-hw-.09,0,hd-.09,hw+.09,.66,hd+.09,STONE);g.cbox(-.4,h/2,-hd,.18,h,.2,SK_WOOD2);g.box(-3.5,2.42,-hd-.06,3.5,h+.38,-hd+.06,SK_WOOD2);
 skRoof(g,-hw-.9,hw+.9,hd+1.3,h,rise,.46);
 /* the desk with the radio on it, along the back on the right; a lamp, a mug, the log book */
 g.box(1.0,.075,hd-.95,3.9,.86,hd-.15,SK_PINE);g.box(.9,.86,hd-1.05,4.0,.92,hd-.10,0xb98a58,true);
 g.box(2.5,.92,hd-.62,3.3,1.42,hd-.2,0x4a5a4a);g.box(2.54,.98,hd-.635,2.98,1.36,hd-.62,0x2a332c,true);for(let k=0;k<3;k++)g.tube([3.12,1.02+k*.14,hd-.62],[3.12,1.02+k*.14,hd-.66],.035,.03,10,0xd8d4c4,true);for(let k=0;k<6;k++)g.box(2.58,1.02+k*.055,hd-.645,2.94,1.045+k*.055,hd-.635,0x5a6a5c,true);
 g.tube([2.2,.92,hd-.5],[2.2,1.06,hd-.52],.03,.012,8,0x23262c);g.tube([2.2,1.06,hd-.52],[2.2,1.20,hd-.62],.035,.045,10,0x3a3f47,true);g.box(1.3,.92,hd-.75,1.75,.95,hd-.42,WHT,true);g.box(1.52,.95,hd-.75,1.53,.952,hd-.42,0x8a8478,true);g.tube([1.95,.92,hd-.62],[1.95,1.02,hd-.62],.038,.042,10,RED,true);
 /* the stove, a kettle, logs */
 g.box(-3.95,.075,hd-1.0,-3.0,.13,hd-.12,STONE);g.box(-3.8,.22,hd-.85,-3.15,.95,hd-.28,0x2b2d32);g.box(-3.86,.95,hd-.9,-3.09,1.0,hd-.22,0x23252a,true);for(const x of[-3.72,-3.23])for(const z of[hd-.78,hd-.35])g.cbox(x,.17,z,.07,.12,.07,0x23252a);g.box(-3.66,.42,hd-.865,-3.29,.72,hd-.85,0x15161a,true);g.tube([-3.48,1.0,hd-.42],[-3.48,h+1.0,hd-.42],.075,.075,10,0x2b2d32);g.tube([-3.48,h+.7,hd-.42],[-3.48,h+2.5,hd-.42],.10,.10,10,0x3a3d44,true);g.tube([-3.35,1.0,hd-.66],[-3.35,1.17,hd-.66],.10,.075,12,0x2f6f8a,true);g.tube([-3.26,1.10,hd-.70],[-3.17,1.17,hd-.76],.018,.012,5,0x2f6f8a);
 for(let k=0;k<7;k++)g.tube([-2.75+(k%4)*.17+(k>3?.085:0),.16+(k>3?.14:0),hd-.75],[-2.75+(k%4)*.17+(k>3?.085:0),.16+(k>3?.14:0),hd-.2],.075,.075,8,[0x8a6440,0x7a5636,0x9a744c][k%3],true);
 /* a bench with blankets, ropes and helmets on pegs, a stretcher up on the wall, skis */
 g.box(-2.0,.40,hd-.62,.6,.47,hd-.14,SK_PINE,true);for(const x of[-1.8,.4])g.box(x-.05,.075,hd-.56,x+.05,.40,hd-.2,SK_WOOD2);for(let k=0;k<5;k++)g.box(-1.75+(k%2)*.03,.47+k*.075,hd-.56,-1.15+(k%2)*.03,.54+k*.075,hd-.2,[0x8a2436,0xe6c45a,0x3d5a6a,0x8a2436,0xd8d2c0][k]);
 g.box(-2.0,1.62,hd-.12,.7,1.70,hd-.04,SK_WOOD2,true);for(let k=0;k<4;k++){const x=-1.75+k*.7;if(k%2){g.geo(new THREE.SphereGeometry(.15,14,8,0,6.29,0,1.65),k===1?RED:WHT,new THREE.Matrix4().makeRotationX(-.5).setPosition(x,1.50,hd-.2));g.geo(new THREE.TorusGeometry(.148,.014,5,18),0x23262c,new THREE.Matrix4().makeRotationX(Math.PI/2-.5).setPosition(x,1.49,hd-.205));}else for(let i=0;i<4;i++)g.geo(new THREE.TorusGeometry(.17+i*.012,.017,6,20),[0xe8762a,0x3f7fc8][k>>1],new THREE.Matrix4().makeRotationZ(i*.7).setPosition(x,1.40,hd-.13-i*.02));}
 for(let k=0;k<3;k++){const x=hw-.16,z=-hd+.6+k*.34,c=SKIKIT[k%2].c;for(const e of[-.055,.055])g.box(x-.05,.10,z+e-.045,x-.01,1.85,z+e+.045,c[0],true);}
 /* Bruno's bed, with his name on it and a bone */
 g.box(-3.9,.075,-.9,-2.9,.20,.05,0x7a5636);g.box(-3.8,.20,-.8,-3.0,.26,-.05,0xb0463a,true);g.tube([-3.5,.28,-.5],[-3.25,.28,-.42],.022,.022,6,0xf2ead6);for(const[x,z]of[[-3.52,-.49],[-3.52,-.53],[-3.23,-.40],[-3.23,-.44]])g.geo(new THREE.SphereGeometry(.03,7,5),0xf2ead6,new THREE.Matrix4().setPosition(x,.285,z));
 /* a flagpole with the cross on a board, and a bell */
 g.tube([hw+.75,-.6,-hd-1.4],[hw+.75,3.0,-hd-1.4],.05,.045,8,SK_WOOD2,true);
 skMesh(g,skFurn,0);const l=new GB();l.at(q.x,q.y,q.z,q.yaw);l.box(-3.62,.45,hd-.868,-3.33,.69,hd-.864,0xff9a3a,true);l.cbox(1.6,2.42,.4,1.3,.05,.14,0xffffff,true);l.cbox(-2,2.42,.4,1.3,.05,.14,0xffffff,true);l.box(2.56,1.0,hd-.64,2.96,1.34,hd-.637,0x7a9a5a,true);skMesh(l,skLampM,0);
 for(const[x,y,z,r,c]of[[1.6,2.3,-.2,3.4,[.55,.38,.18]],[-2.2,2.3,-.2,3.0,[.5,.33,.15]],[-3.48,.6,hd-1,1.4,[1,.45,.12]]]){const[a,b]=q.W(x,z);(MR.glow=MR.glow||[]).push({x:a,y:q.y+y,z:b,r,c});}MR.glowM=skGlows(MR.glow);
 skSolid(q,0,hd,hw,.15);skSolid(q,-hw,0,.15,hd);skSolid(q,hw,0,.15,hd);for(const s of[-1,1])skSolid(q,s*(hw+3.5)/2,-hd,(hw-3.5)/2,.12);skSolid(q,2.45,hd-.55,1.5,.45);skSolid(q,-3.48,hd-.55,.5,.45);skSolid(q,-.7,hd-.38,1.35,.26);skSolid(q,-3.4,-.42,.5,.42);{const[a,b]=q.W(-.4,-hd);addCirc(a,b,.12);const[c,d]=q.W(0,0);addRoof(c,d,hw+.9,hd+1.2,q.yaw);const[e,f]=q.W(hw+.75,-hd-1.4);addCirc(e,f,.1);}
 skBoard(q,0,3.33,-hd-1.36,4.8,.62,canTex(1024,132,(c,W_,H_)=>{c.fillStyle='#c4281e';c.fillRect(0,0,W_,H_);c.fillStyle='#fff';c.fillRect(44,52,72,28);c.fillRect(66,30,28,72);c.font='italic 900 74px Rubik, sans-serif';c.textBaseline='middle';c.fillText('MOUNTAIN RESCUE',150,H_*.54);}),0,0,.35);
 const cross=canTex(256,256,(c)=>{c.fillStyle='#c4281e';c.fillRect(0,0,256,256);c.fillStyle='#fff';c.fillRect(100,44,56,168);c.fillRect(44,100,168,56);});skBoard(q,hw+.75,2.6,-hd-1.46,.8,.8,cross,0,0,.4);skBoard(q,hw+.75,2.6,-hd-1.34,.8,.8,cross,0,Math.PI,.4);
 /* the board on the back wall: what's going on, and who's brought most people home */
 MR.boardT=canTex(640,400,()=>{});const bd=(x,y,z,w,hh,t)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.42}));const[a,b]=q.W(x,z);m.position.set(a,q.y+y,b);m.rotation.y=q.yaw+Math.PI;SKG[0].add(m);return m;};bd(2.5,2.02,hd-.13,1.6,1.0,MR.boardT);bd(-3.4,.68,hd-3.62,.7,.16,skSignTex('BRUNO','#7a5636','#f6e6c0',256,60));
 const G=new THREE.Group();SKG[0].add(G);MR.hg=G;MR.crew=crowd(BODY.staff,pplMat,1);MR.crew.count=1;G.add(MR.crew);MR.hedda={kind:'staff',top:0xc4281e,leg:0x23262c,hair:0xc9c4bd,skin:.12,size:.98,phase:1.2,va:{x:7,y:0,z:1,w:1.02,s:.98}};
 {const[a,b]=q.W(1.6,.85);putPerson(MR.crew,0,MR.hedda,a,q.y+.08,b,q.yaw,0,3);}
 q.way={name:'Edelfirn mountain rescue',type:'rescue',x:25057,z:-28608,y:surfaceH(25057,-28608)};}
/* at the top: a post with a cross on it, where the other sledge lives */
const MRT={};{[MRT.x,MRT.z]=skW(SKB.L+7,-20);MRT.y=skiY(MRT.x,MRT.z);MRT.yaw=SKB.yaw+Math.PI;const g=new GB(),[a,b]=skW(SKB.L+8.4,-22.2),y=skiY(a,b);g.at(a,y,b,MRT.yaw);g.tube([0,-.4,0],[0,2.3,0],.05,.045,8,SK_WOOD2,true);skMesh(g,skFurn,1);addCirc(a,b,.12);const q={y,yaw:MRT.yaw+Math.PI,W:(u,v)=>{const c=Math.cos(MRT.yaw+Math.PI),s=Math.sin(MRT.yaw+Math.PI);return[a+u*c+v*s,b-u*s+v*c];}};
 const t=canTex(420,160,(c,w,h)=>{c.fillStyle='#c4281e';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(24,66,84,28);c.fillRect(52,38,28,84);c.font='italic 900 50px Rubik, sans-serif';c.textBaseline='middle';c.fillText('SLEDGE',136,84);});skBoard(q,0,2.0,-.08,1.4,.53,t,1,0,.4);skBoard(q,0,2.0,.08,1.4,.53,t,1,Math.PI,.4);}

/* ================= who's in trouble =================
   k: 0 a skier off the piste, 1 lost near the woods, 2 cold at the roadside view, 3 won't get off the chairlift, 4 a goat */
const MR_K=[
 {par:210,wait:430,do:'SWB',sledge:1,name:'Off the piste',n:[
  {w:'Annika',l:[1,5,1,1,3,3,4,0,0,1,0],call:'"Annika has gone off the side of the run after her hat. Her knee says no. Take the lift up, the sledge is by the red cross."',hi:'"I found the hat! I have lost the knee."',by:'"I would do it again for that hat."'},
  {w:'Henrik',l:[0,3,2,1,2,0,4,1,0,1,0],call:'"Henrik took a short cut. It was not one. A sore knee, somewhere beside the piste. The sledge is at the top, by the red cross."',hi:'"In my head this was the quick way."',by:'"Next year, I think, chess."'}]},
 {par:185,wait:400,do:'RBC',sledge:1,name:'Lost near the woods',n:[
  {w:'Professor Amsel',l:[0,10,1,0,0,0,2,2,3,0,3],call:'"Professor Amsel went to look at lichen, and now he is looking at trees. All of them. Take Bruno and the sledge."',hi:'"Ah! Are you also here for the lichen?"',by:'"A wonderful specimen. I left it where it was, along with my glasses."'},
  {w:'Gwen',l:[1,6,3,1,0,4,0,0,2,2,2],call:'"Gwen walked to the shop and turned left. The shop is on the right. She is in the trees, with a whistle and a cold bottom."',hi:'"I\'ve been following my own footprints. We\'re getting on very well."',by:'"I never did get the milk."'}]},
 {par:150,wait:360,do:'BRC',sledge:0,name:'Cold at the view',n:[
  {w:'Mrs Winterbourne',l:[1,10,1,3,0,5,2,0,4,1,4],call:'"Mrs Winterbourne is at the view on the Tindal road. She has been admiring it since breakfast, and now she cannot feel her feet. Take the bike. A blanket and cocoa will do it."',hi:'"It\'s a very good view. I can\'t bend."',by:'"My nephew\'s fetching the car. Lovely hands you have. Freezing."'},
  {w:'Tobias',l:[0,2,0,4,0,1,3,0,0,1,0],call:'"Tobias is on the Tindal road, waiting for the sunrise. It has been and gone. He is in a thin jacket. Take the bike, and be kind."',hi:'"I w-w-wanted to see the light on the p-p-peaks."',by:'"I can feel my ears! Both of them!"'}]},
 {par:85,wait:330,do:'',sledge:0,name:'Still on the chairlift',n:[
  {w:'Clive',l:[0,7,2,2,0,0,2,3,5,0,1],call:'"A man called Clive will not get off the chairlift. He has been round four times. He is waving now. Meet him at the bottom and talk him down."',hi:'"I keep missing it! It\'s very well mannered, it doesn\'t like to interrupt!"',by:'"Would you believe I only wanted to ask the way?"'},
  {w:'Dagmar',l:[1,4,3,2,0,3,5,0,2,1,1],call:'"Dagmar has been on the chairlift since lunch. She says she likes it. She does not like it. Meet her at the bottom."',hi:'"The first two times I was just enjoying the ride."',by:'"I shall take the stairs. Are there stairs?"'}]},
 {par:130,wait:380,do:'',sledge:0,name:'A goat on a ledge',n:[
  {w:'Edeltraud',goat:1,call:'"Edeltraud is on the rock again, behind the café. She is a goat. She got up. She does not believe in down. There are oatcakes in the tin."',hi:'She looks at you. She looks at the oatcake.',by:'Hedda: "Four times this month. I think she likes the attention."'}]}];
const MRK=T=>MR_K[T.k],mrDo=T=>MRK(T).do;
/* places for each, worked out the first time anybody clocks on: the same on every machine */
function mrSpots(){if(MR.cz.done)return MR.cz;const Z=MR.cz,r=mulberry(4177);Z.done=1;for(let k=0;k<5;k++)Z[k]=[];
  const flat=(x,z,m)=>{const h=skiY(x,z);let d=0;for(let a=0;a<6.28;a+=.785)d=Math.max(d,Math.abs(skiY(x+Math.cos(a)*1.6,z+Math.sin(a)*1.6)-h));return d<m;},clear=(x,z)=>!collideWorld(x,z,2.4,skiY(x,z)+.5).hit;
  for(let t=0;t<900&&Z[0].length<14;t++){const s=430+r()*1050,m=r()<.5?-1:1,lat=m*(32+r()*13),p=pistePt(s,lat);if(SKNETS.some(n=>n[2]===m&&s>n[0]-25&&s<n[1]+25)||!flat(p.x,p.z,.62)||!clear(p.x,p.z)||skL(p.x,p.z)[1]*skL(p.x,p.z)[1]<100||Z[0].some(q=>Math.hypot(q.x-p.x,q.z-p.z)<50))continue;Z[0].push({x:p.x,z:p.z,s});}
  for(const w of[.32,.18,.05])for(let t=0;t<2500&&Z[1].length<9;t++){const[x,z]=skW(-150+r()*460,40+r()*230),h=skiG(x,z),d=Math.hypot(x-MRP.x,z-MRP.z);if(d<95||d>290||nvEdge(x,z)<40||nvEdge(x,z)<60&&w>.1)continue;const p=pisteAt(x,z);if(p&&p.d<34||!flat(x,z,.55)||!clear(x,z)||Z[1].some(q=>Math.hypot(q.x-x,q.z-z)<38))continue;
    const sl=Math.hypot(nvRaw(x+7,z)-h,nvRaw(x,z+7)-h)/7;nvRaw(x,z);if(NVI.ice||sl>.36||nvTree(x,z,h,sl)<w)continue;let ok=true;const h0=MRP.y;for(let q=.1;q<1&&ok;q+=.1){const a=lerp(MRP.x,x,q),b=lerp(MRP.z,z,q);if(skSlope(a,b)>.62||Math.abs(skiY(a,b)-h0)>60)ok=false;}if(ok)Z[1].push({x,z});}
  {const R=NVROADS.filter(q=>q.name==='N2'),c=[];for(const q of R)for(let i=12;i<q.n-12;i+=5){const p=q.pts[i],d=Math.hypot(p.x-MRP.x,p.z-MRP.z);if(p.br||p.z>-28500||d<650||d>1700)continue;for(const e of[1,-1]){const o=q.half+3.0,x=p.x-p.tz*e*o,z=p.z+p.tx*e*o,y=groundH(x,z),out=y-groundH(p.x-p.tz*e*(o+30),p.z+p.tx*e*(o+30));if(Math.abs(y-p.y)<.7&&!collideWorld(x,z,.9,y+.5).hit&&!nearRoad(x,z,1.0))c.push({x,z,out,d,yaw:Math.atan2(p.tz*e,-p.tx*e)});}}
   c.sort((a,b)=>b.out-a.out);for(const q of c)if(Z[2].length<3&&!Z[2].some(o=>Math.hypot(o.x-q.x,o.z-q.z)<180))Z[2].push(q);}
  Z[3].push({x:SKB.x,z:SKB.z});Z[4].push({x:MRG.x,z:MRG.z});for(let k=0;k<3;k++)if(!Z[k].length)Z[k].push(k===2?{x:MRP.way.x+6,z:MRP.way.z,yaw:0}:{x:skW(70,70)[0],z:skW(70,70)[1],s:1500});
  for(const k in Z)if(Z[k].forEach)Z[k].forEach(q=>{let m=-1e9;for(let a=0;a<6.28;a+=.785)m=Math.max(m,surfaceH(q.x+Math.cos(a)*.8,q.z+Math.sin(a)*.8));q.y=Math.max(m,surfaceH(q.x,q.z))+.03;if(q.yaw===undefined){const e=2,gx=skiY(q.x+e,q.z)-skiY(q.x-e,q.z),gz=skiY(q.x,q.z+e)-skiY(q.x,q.z-e);q.yaw=Math.atan2(gx,gz)+.35;}});
  return Z;}
/* which sort of call the i'th is: an easy one first, then all the others in an order the shift's own key decides */
function mrTicket(i,r){const S=SHF.on,key=S?S.key:'a',o=[1,3,0,4,2],h=shiftHash(key)%4,k=i?[3,0,4,2,1].slice(h).concat([3,0,4,2,1].slice(0,h))[(i-1)%5]:o[0],N=MR_K[k].n,Z=mrSpots()[k];const T={k,p:Z[Math.floor(r()*Z.length)],c:N[Math.floor(r()*N.length)],wait:MR_K[k].wait,a:r()*6.28,d:.35+.65*r()};
  /* they only know roughly where they are */
  const o_=k<2?T.d*(k?34:38):0;T.gx=T.p.x+Math.cos(T.a)*o_;T.gz=T.p.z+Math.sin(T.a)*o_;const w=T.p.x,wz=T.p.z;T.way={name:MR_K[k].name,type:'rescue',x:k===0?MRT.x:k===2?w-Math.sin(T.p.yaw)*-3:T.gx,z:k===0?MRT.z:k===2?wz+Math.cos(T.p.yaw)*3:T.gz};T.way.y=surfaceH(T.way.x,T.way.z);return T;}

/* ================= the sledge ================= */
/* z runs backwards from the nose; the bar you hold is at +1.12. In its own space, like everybody's, -z is forwards */
const mrTwo=(g,a,b,c,d,col)=>{g.quad(a,b,c,d,col);g.quad(b,a,d,c,col);};
const mrSledG=(()=>{const g=new GB(),R=0xd8331e,Y=0xf0c23a,D=0x2b2f36,S=[[-1.44,.40,.15,.03],[-1.40,.27,.21,.07],[-1.28,.14,.27,.14],[-1.08,.06,.30,.21],[-.8,.03,.31,.25],[-.2,.02,.32,.25],[.5,.02,.32,.25],[.95,.03,.31,.25],[1.02,.05,.30,.25]];
  for(let i=1;i<S.length;i++){const[a,y0,w0,h0]=S[i-1],[b,y1,w1,h1]=S[i],P_=(z,y,w,h)=>[[-w-.03,y+h,z],[-w,y+h*.2,z],[-w*.72,y,z],[w*.72,y,z],[w,y+h*.2,z],[w+.03,y+h,z]],A=P_(a,y0,w0,h0),B=P_(b,y1,w1,h1);if(i===1)g.tube(A[0],A[5],.024,.024,6,Y,true);for(let k=1;k<6;k++)mrTwo(g,A[k-1],A[k],B[k],B[k-1],k===3?0xb82a18:R);for(const k of[0,5]){g.tube(A[k],B[k],.022,.022,6,Y);}}
  g.tube([-.33,.30,1.02],[.33,.30,1.02],.022,.022,6,Y);for(const x of[-.17,.17])g.box(x-.02,-.012,-1.0,x+.02,.03,.95,0x8a9098,true);
  /* the mattress, and a pillow */
  g.box(-.26,.05,-1.02,.26,.15,.90,0x2f4a66,true);for(let k=0;k<5;k++)g.box(-.262,.10,-.8+k*.36,.262,.152,-.78+k*.36,0x243a52,true);g.box(-.22,.15,.46,.22,.24,.86,0xe8e2d2,true);
  /* uprights to a bar at the back, and two shafts folded over the nose */
  for(const s of[-1,1]){g.tube([s*.32,.26,.70],[s*.27,1.00,1.14],.020,.018,7,0xb9bec6);g.tube([s*.31,.28,1.0],[s*.29,.66,.94],.013,.013,5,0xb9bec6);g.tube([s*.31,.26,-.95],[s*.30,.72,-1.55],.017,.017,6,0xb9bec6);g.tube([s*.30,.72,-1.55],[s*.30,.74,-1.72],.024,.024,8,D,true);}
  g.tube([-.30,1.00,1.14],[.30,1.00,1.14],.020,.020,8,D,true);
  /* a tray on the bar for the cocoa */
  g.box(-.09,1.005,1.00,.09,1.02,1.17,SK_PINE,true);g.tube([0,1.02,1.085],[0,1.045,1.085],.050,.050,14,0xb9bec6);
  g.box(-.10,.30,1.035,.10,.50,1.045,0xf4f1e6,true);g.box(-.025,.32,1.046,.025,.48,1.05,0xc4281e,true);g.box(-.08,.375,1.046,.08,.425,1.05,0xc4281e,true);return g.build();})();
/* a glass mug, so you can see from behind how much is left */
const mrMugG=(()=>{const g=new GB(),W_=0xdfe8ee;g.tube([0,0,0],[0,.008,0],.040,.041,20,0xc4281e,true);for(const y of[.022,.076])g.tube([.043,y,0],[.070,.049+(y>.05?.013:-.013),0],.006,.006,6,W_);g.tube([.070,.036,0],[.070,.062,0],.006,.006,6,W_);g.tube([0,.100,0],[0,.106,0],.0432,.0432,20,W_);return g.build();})(),mrGlassG=(()=>{const g=new GB();g.tube([0,.006,0],[0,.106,0],.040,.043,20,0xffffff);return g.build();})(),mrGlassM=new THREE.MeshPhongMaterial({color:0xcfe4ee,transparent:true,opacity:.26,shininess:90,specular:0xffffff,depthWrite:false,side:THREE.DoubleSide}),mrLiqG=(()=>{const g=new THREE.CylinderGeometry(.0405,.0385,1,20);g.translate(0,.5,0);return g;})();
const mrCocoaM=new THREE.MeshLambertMaterial({color:0x5a3018,emissive:0x2a140a});
/* a blanket over somebody's legs, from their feet (0) up to their waist (1): unrolls along z */
const mrBlankG=(()=>{const g=new GB(),n=14,m=10,P_=(i,j)=>{const t=i/n,a=(j/m-.5)*3.0,f=1+.05*Math.sin(t*31)*Math.cos(a*3),h=lerp(.17,.30,smooth(.1,.9,t)),w=lerp(.24,.33,t);return[Math.sin(a)*w*f,Math.max(.005,Math.cos(a)*h*f+.02),lerp(-1.02,.10,t)];};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const c=i%5===1?0xf0d060:i%5===3?0x6a1c2a:0x9a2a3c;mrTwo(g,P_(i,j),P_(i,j+1),P_(i+1,j+1),P_(i+1,j),j%4===1?new THREE.Color(c).multiplyScalar(.82):c);}return g.build();})();
const mrRollG=(()=>{const g=new GB();for(const[r,c]of[[.075,0x9a2a3c]])g.tube([-.17,.075,0],[.17,.075,0],r,r,14,c,true);for(const x of[-.10,.02,.12])g.tube([x-.018,.075,0],[x+.018,.075,0],.0765,.0765,14,0xf0d060);return g.build();})();
const mrSplintG=(()=>{const g=new GB();for(const s of[-1,1])g.box(-.24,0,s*.062-.010,.24,.085,s*.062+.010,0xd8a868,true);g.box(-.22,.0,-.05,.22,.012,.05,0xe8762a,true);return g.build();})();
const mrStrapG=(()=>{const g=new GB(),n=16;for(let i=0;i<n;i++){const f=t=>[Math.cos(t)*.092,.055+Math.sin(t)*.092],a=f(i/n*6.2832),b=f((i+1)/n*6.2832);mrTwo(g,[-.022,a[1],a[0]],[.022,a[1],a[0]],[.022,b[1],b[0]],[-.022,b[1],b[0]],i%8===2?0x23262c:0xf0c23a);}g.box(-.028,.135,-.02,.028,.155,.02,0x23262c,true);return g.build();})();
const mrFlaskG=(()=>{const g=new GB();g.tube([0,0,0],[0,.23,0],.042,.042,16,0xb03a26,true);g.tube([0,.05,0],[0,.065,0],.0428,.0428,16,0xf0d060);g.tube([0,.18,0],[0,.195,0],.0428,.0428,16,0xf0d060);g.tube([0,.23,0],[0,.26,0],.040,.028,14,0xb9bec6);g.tube([0,.26,0],[0,.31,0],.026,.024,12,0x2b2f36,true);return g.build();})();
const mrRollsG=(()=>{const g=new GB();for(const[x,z]of[[-.045,0],[.045,.01],[0,-.075]])g.tube([x,0,z],[x,.045,z],.040,.040,14,0xf0c23a,true);return g.build();})();
const mrMatG=(()=>{const g=new GB();g.box(-.36,.0,-.17,.36,.012,.17,0xc4281e,true);g.box(-.335,.0125,-.145,.335,.0135,.145,0xa8221a,true);return g.build();})();
const mrMesh=(g,m)=>{const q=new THREE.Mesh(g,m||skFurn);q.castShadow=true;q.frustumCulled=false;return q;};
function mrMug(){const g=new THREE.Group(),l=mrMesh(mrLiqG,mrCocoaM),c=mrMesh(mrGlassG,mrGlassM);c.castShadow=l.castShadow=false;c.renderOrder=2;g.add(mrMesh(mrMugG),l,c);g.set=(k,tx,tz)=>{l.visible=k>.02;l.position.y=.009;l.scale.set(1,lerp(.004,.086,k),1);l.rotation.set((tx||0)*.35,0,(tz||0)*.35);};return g;}
/* two of them: 0 lives by the hut, 1 at the top of the lift */
for(let i=0;i<2;i++){const g=new THREE.Group(),b=mrMesh(mrBlankG),mug=mrMug();g.rotation.order='YXZ';g.add(mrMesh(mrSledG),b,mug);b.visible=false;b.position.set(0,.15,.12);mug.position.set(0,1.02,1.085);mug.set(.9);scene.add(g);g.visible=false;
  const home=i?[MRT.x,MRT.z,MRT.yaw]:(([a,b])=>[a,b,MRP.yaw+.25])(MRP.W(-2.0,-5.6));MR.sl.push({g,b,mug,home,x:home[0],z:home[1],y:0,yaw:home[2],vx:0,vz:0,vy:0,fx:0,fz:0,tx:0,tz:0,k:0,held:false});}
/* lay it on the snow: nose and tail each on whatever's under them */
function mrLay(s){const f=[-Math.sin(s.yaw),-Math.cos(s.yaw)],r=[Math.cos(s.yaw),-Math.sin(s.yaw)],h=(a,b)=>surfaceH(s.x+f[0]*a+r[0]*b,s.z+f[1]*a+r[1]*b,s.y||undefined),a=h(.95,0),b=h(-.85,0),l=h(0,-.28),q=h(0,.28);s.y=Math.max((a+b)/2,(l+q)/2)+.02;s.g.position.set(s.x,s.y,s.z);s.g.rotation.set(Math.atan2(a-b,1.8),s.yaw,Math.atan2(q-l,.56));}
const mrReach=1.62;

/* ================= the person ================= */
function mrPerson(T){const c=T.c;if(MR.cur===c.w)return;MR.cur=c.w;if(c.goat){if(MR.who)MR.who.g.visible=false;return;}const kit=MR.kit[c.w]||(MR.kit[c.w]=courierKit(c.l,[0xd8483a,0x3f7fc8,0xe8b04a,0x4a8a5a][c.w.length%4]));if(!MR.who){MR.who=makeCourier({kit,bag:false,seed:3});scene.add(MR.who.g);MR.pad=new THREE.Mesh((()=>{const g=new GB(),n=18,R=[[0,.02],[.7,.02],[1.05,-.03],[1.5,-.30],[1.9,-.75]];for(let j=1;j<R.length;j++)for(let i=0;i<n;i++){const p=(q,t)=>{const a=t/n*6.2832,w=1+.10*Math.sin(a*3+1)+.06*Math.sin(a*5);return[Math.cos(a)*q[0]*w*1.25,q[1],Math.sin(a)*q[0]*w];};g.quad(p(R[j-1],i+1),p(R[j-1],i),p(R[j],i),p(R[j],i+1),j>2?0xc3cddd:SNOWC);}const q=g.build(),N=q.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);return q;})(),furnMat);MR.pad.castShadow=false;MR.pad.receiveShadow=true;scene.add(MR.pad);}else dressCourier(MR.who,kit);}
const _mrP=new THREE.Vector3();
function mrArm(c,i,x,y,z){const s=i?1:-1;c.wr[i].set(x,y,z);c.mitt[i].visible=true;_mrP.set(s*.9,-.35,.35);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0],ARM[1],_mrP,c.j));}
/* o: {sad 0 to 1, wave, cup: they're holding one, hug: arms round themselves, look: which way their head's turned} */
function mrSit(c,o){const t=FX.time.value,sh=(o.sad||0)*.012*Math.sin(t*31);c.onFoot=true;c.tm=undefined;courierTrunk(c,sh,.15,.02,-.20+.03*Math.sin(t*.8)+(o.hug?.42:0),.05*Math.sin(t*.4),0);
  c.boot[0].rotation.set(.35,.25,0,'YXZ');c.boot[1].rotation.set(1.15,-.12,0,'YXZ');c.an[0].set(-.17,.10,-.56);c.an[1].set(.10,.085,-.86);
  if(o.wave){mrArm(c,1,.42+.10*Math.sin(t*7),1.02,-.10);mrArm(c,0,-.34,.10,.20);}else if(o.cup){mrArm(c,0,-.06,.40,-.36);mrArm(c,1,.10,.40,-.36);}else if(o.hug){mrArm(c,0,.10,.36+sh,-.28);mrArm(c,1,-.10,.33-sh,-.30);}else{mrArm(c,0,-.34,.10,.20);mrArm(c,1,.30,.12,.16);}
  courierLegs(c,.30);mrHead(c,-.05,o.look||0,t);}
function mrRide(c,cup,shock){const t=FX.time.value;c.onFoot=true;c.tm=undefined;courierTrunk(c,0,.30,.28,-.92+.02*Math.sin(t)+shock*.25,0,0);for(const i of[0,1]){const s=i?1:-1;c.boot[i].rotation.set(1.05,-s*.18,0,'YXZ');c.an[i].set(s*.09,.27,-.62);mrArm(c,i,s*(.15+shock*.16),.56+shock*.05,-.02-shock*.1);}courierLegs(c,.10);mrHead(c,.62,.22*Math.sin(t*.37),t);}
function mrHead(c,p,y,t){const lid=c.kit.look[8]===0&&MR.cur!=='Tobias';c.helmet.visible=lid;c.face.visible=!lid||c.kit.open;c.head.rotation.set(p+.04*Math.sin(t*.9),y,0);c.shut.visible=!lid&&(t*.23)%1>.965;}

/* ================= the goat's rock, behind the café, and her pen beside the hut ================= */
const MRG={},MRPEN={};
{const top=(x,z,r)=>{let m=-1e9;for(let a=0;a<6.28;a+=.5)m=Math.max(m,skiY(x+Math.cos(a)*r,z+Math.sin(a)*r));return Math.max(m,skiY(x,z));};
 [MRG.x,MRG.z]=skW(58,64);MRG.yaw=SKB.yaw+2.3;MRG.y=skiY(MRG.x,MRG.z);const g=new GB();g.at(MRG.x,MRG.y,MRG.z,MRG.yaw);
 /* boulders in layers, snow lying on the flat bits. The front (-z) is the way down */
 const rock=(x,y,z,rx,ry,rz,s)=>{const n=11,m=7,q=(i,j)=>{const a=(i%n)/n*6.2832,b=(j/m-.42)*Math.PI*.92,w=1+.26*(vnoise(Math.cos(a)*1.7+s,Math.sin(a)*1.7+j*.8+s)-.5)*2,cy=Math.max(-1,Math.min(.80,Math.sin(b)));return[x+Math.cos(a)*Math.cos(b)*rx*w,y+cy*ry*(1+.1*(vnoise(i*1.3+s,j)-.5)),z+Math.sin(a)*Math.cos(b)*rz*w];};
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){const A=q(i+1,j),B=q(i,j),C=q(i,j+1),D=q(i+1,j+1),up=(C[1]+D[1]-A[1]-B[1])<.34*ry&&j>3,v=vnoise(i*2.1+s,j*1.7);g.quad(A,B,C,D,up?SNOWC:v>.55?0x7d7f86:v>.35?0x6c6e76:0x8a8a8e);}};
 rock(.2,.3,1.6,3.0,2.5,2.1,3);rock(-1.9,.1,.6,1.9,1.5,1.7,8);rock(1.9,.0,.2,1.7,1.25,1.5,13);rock(0,.05,-.1,1.7,1.72,1.35,21);rock(-.9,-.1,-1.6,.9,.7,.8,34);rock(3.6,-.2,1.6,1.3,1.0,1.2,41);
 /* the ledge she likes, with a bit of juniper to pretend she came up for */
 g.box(-1.0,1.28,-.9,1.1,1.50,.75,0x74767d,true);g.box(-.98,1.50,-.86,1.08,1.545,.72,SNOWC,true);for(let k=0;k<16;k++){const a=k*2.4,r=.09+.018*k;g.tube([.86,1.54,.45],[.86+Math.cos(a)*r,1.72+.05*Math.sin(k),.45+Math.sin(a)*r],.018,.008,4,k%2?0x3f5a34:0x4d6a3c);}
 nvBig(skMesh(g,skFurn,0));for(const[a,b,r]of[[.2,1.6,2.4],[-1.9,.7,1.5],[1.9,.3,1.4],[0,-.1,1.35],[3.6,1.6,1.1]]){const c=Math.cos(MRG.yaw),s=Math.sin(MRG.yaw);addCirc(MRG.x+a*c+b*s,MRG.z-a*s+b*c,r);}
 MRG.at=(a,b)=>{const c=Math.cos(MRG.yaw),s=Math.sin(MRG.yaw);return[MRG.x+a*c+b*s,MRG.z-a*s+b*c];};
 [MRPEN.x,MRPEN.z]=skW(-31,53.5);MRPEN.y=top(MRPEN.x,MRPEN.z,2);MRPEN.yaw=SKB.yaw;const p=new GB(),c=Math.cos(MRPEN.yaw),s=Math.sin(MRPEN.yaw),W_=(a,b)=>[MRPEN.x+a*c+b*s,MRPEN.z-a*s+b*c];MRPEN.at=W_;const put=(a,b)=>skiY(...W_(a,b))-MRPEN.y;p.at(MRPEN.x,MRPEN.y,MRPEN.z,MRPEN.yaw);
 const rail=(a,b,d,e)=>{const n=Math.max(1,Math.round(Math.hypot(d-a,e-b)/1.5));for(let i=0;i<=n;i++){const x=lerp(a,d,i/n),z=lerp(b,e,i/n),y=put(x,z);p.cbox(x,y+.45,z,.10,1.2,.10,SK_WOOD2);p.box(x-.07,y+1.05,z-.07,x+.07,y+1.10,z+.07,SK_ICE,true);}for(const h of[.35,.72,1.0])p.tube([a,put(a,b)+h,b],[d,put(d,e)+h,e],.036,.036,5,SK_PINE,true);const[u,v]=W_((a+d)/2,(b+e)/2);addRect(u,v,.07,Math.hypot(d-a,e-b)/2,MRPEN.yaw+Math.atan2(d-a,e-b),MRPEN.y-2,MRPEN.y+1.4);};
 rail(-2.4,2.2,2.4,2.2);rail(-2.4,-2.2,-2.4,2.2);rail(2.4,-2.2,2.4,2.2);rail(-2.4,-2.2,-.8,-2.2);rail(.8,-2.2,2.4,-2.2);
 /* a rack of hay, a bucket, and a little roof she never uses */
 p.box(-1.7,.35,1.45,.1,.40,1.95,SK_PINE,true);for(let k=0;k<46;k++){const r=mulberry(k+5);const x=-1.65+r()*1.7,z=1.5+r()*.42,y=.40+r()*.24;p.tube([x,y,z],[x+(r()-.5)*.42,y+.02+r()*.14,z+(r()-.5)*.3],.008,.005,3,[0xc9ac5a,0xb8963e,0xd8c078][k%3]);}for(const x of[-1.6,0])for(const z of[1.5,1.9])p.cbox(x,.15,z,.06,.42,.06,SK_WOOD2);p.tube([1.5,0,1.5],[1.5,.30,1.5],.13,.17,14,0x8a9098);p.tube([1.5,.24,1.5],[1.5,.25,1.5],.15,.15,14,0x9fb8c8,true);
 skMesh(p,skFurn,0);const q={y:MRPEN.y,yaw:MRPEN.yaw,W:W_};skBoard(q,-1.6,.80,-2.29,1.3,.34,skSignTex('EDELTRAUD','#3a2418','#f0d060',512,134),0,0,.35);}
/* she's one of the ibex from alpwild.js, a size down, with a bell on */
const mrGoat={im:awInst(ibexG.clone(),AWK.ibex.m,1),x:0,z:0,y:0,yaw:0,v:0,ph:0,s:1,q:.4,gz:0,tn:0,hop:0};mrGoat.im.count=0;
const mrBellG=(()=>{const g=new GB(),Y=.86,Z=-.545;for(let i=0;i<14;i++){const f=t=>[Math.sin(t)*.128,Y+Math.cos(t)*.13*.8,Z+Math.cos(t)*.13*.62];g.tube(f(i/14*6.2832),f((i+1)/14*6.2832),.017,.017,5,0xb02a2a);}g.tube([0,Y-.10,Z-.07],[0,Y-.20,Z-.085],.030,.055,10,0xd0a240,true);return g.build();})();
mrGoat.bell=mrMesh(mrBellG);mrGoat.bell.visible=false;mrGoat.bell.rotation.order='YXZ';scene.add(mrGoat.bell);
function mrGoatDraw(on,dt){const o=mrGoat;o.im.visible=o.bell.visible=on;if(!on)return;o.im.count=0;awPut({im:o.im,n:1,size:.92},o,clamp(o.v/1.5,0,.95),o.gz,o.tn,0,o.hop);o.im.instanceMatrix.needsUpdate=o.im.geometry.attributes.iA.needsUpdate=true;o.bell.position.set(o.x,o.y,o.z);o.bell.rotation.set(o.hop+(o.gz>0?-o.gz*.1:0),o.yaw+o.tn*.3,0);o.bell.scale.setScalar(.92);
  if((o.bt=(o.bt||1)-dt*(o.v>.2?1.6:.35))<0){o.bt=1+Math.random()*2;sfxAt('cow-bell',.35,o.x,o.y+.8,o.z,1);}}

/* ================= the call that's on ================= */
const mrOn=()=>SHF.on&&SHF.on.job.id==='rescue'?SHF.on:null;
/* the shift that's going on, mine or the one I'm watching */
function mrShift(){const S=mrOn();if(S)return S;const m=shiftMates(shiftJob('rescue'))[0];if(!m)return null;if(!MR.sp||MR.sp.key!==m.s.key)MR.sp={key:m.s.key,tk:[]};m.s.tk=MR.sp.tk;return m.s;}
const mrSl=T=>MR.sl[T.k===0?1:0];
const mrT=()=>{const S=mrShift(),C=MR.C;return S&&C&&C.i<S.born.length?shiftTicket(S,C.i):null;};
const mrNew=i=>({i,v:0,by:0,st:0,s:0,p:0,x:0,z:0,yaw:0,hold:-1,brk:-1,cup:1,ow:0,k:-1});
const mrAng=a=>((a%6.28319)+6.28319)%6.28319;
const mrPack=C=>c1(C.i)+c2(C.v)+c1(C.by)+c1(C.st)+c1(C.s)+c1(C.p*90)+c2((C.x-24400)*4)+c2((C.z+30300)*4)+c1(mrAng(C.yaw)*14)+c1(C.hold+1)+c1(C.brk+1)+c1(C.cup*90)+c1(C.ow)+c2(C.k+1);
function mrUnpack(s){if(typeof s!=='string'||s.length<18)return null;return{i:d1(s,0),v:d2(s,1),by:d1(s,3),st:Math.min(4,d1(s,4)),s:Math.min(9,d1(s,5)),p:d1(s,6)/90,x:d2(s,7)/4+24400,z:d2(s,9)/4-30300,yaw:d1(s,11)/14,hold:Math.min(9,d1(s,12))-1,brk:Math.min(9,d1(s,13))-1,cup:d1(s,14)/90,ow:Math.min(9,d1(s,15)),k:Math.min(LFT.N-1,d2(s,16)-1)};}
function mrTouch(o){const S=mrOn(),C=MR.C;if(!S||!C)return;Object.assign(C,o||{});C.v++;C.by=S.slot;shiftDirty();}
const mrMate=slot=>{for(const m of shiftMates(shiftJob('rescue')))if(m.s.slot===slot)return m;return null;};
/* where somebody on the shift is, by slot: {x,y,z,yaw,foot,v,lift} */
function mrWhere(slot){const S=mrOn();if(S&&S.slot===slot)return P.foot?{me:1,foot:1,x:FT.x,y:FT.y||0,z:FT.z,yaw:SK.on?SK.yaw:FT.yaw,lift:SK.lift&&SK.lift.stage==='ride'?SK.lift:null}:{me:1,x:P.pos.x,y:P.pos.y,z:P.pos.z,yaw:P.yaw,v:P.v};
  const m=mrMate(slot);if(!m||!m.m)return null;const q=m.st.ski;return m.st.foot?{foot:1,m:m.m,x:m.m.fx,y:m.m.fy,z:m.m.fz,yaw:m.m.fyaw,lift:q&&q.mode===3?q:null}:{m:m.m,x:m.m.x,y:m.m.y,z:m.m.z,yaw:m.m.yaw,v:m.st.v};}
const mrSlots=()=>{const S=mrOn(),L=shiftMates(shiftJob('rescue')).map(m=>m.s.slot);if(S)L.push(S.slot);return L.sort((a,b)=>a-b);};
const mrSay=(w,l)=>{if((MR.sayT||0)>0)return;MR.sayT=4.2;toast(w,l);};
const MR_OW=['"Ow. That bit\'s attached."','"Gently! I only have the two."','"Is that how you wrap parcels?"','"Easy, easy. I am not a tent."'],MR_BUMP=['"Was that a marmot?"','"Mind the cocoa!"','"I felt that one in my teeth."','"Are there two ways down, by any chance?"','"Whee. No. Not whee."'],MR_NICE=['"Oh, this is rather nice."','"I might do my other knee."','"Smoother than the bus, this."','"The dog is on my feet. Leave him there."'];
function mrOw(){const C=MR.C;mrTouch({ow:Math.min(8,C.ow+1)});mrSay(mrT().c.w,pick(MR_OW));}

/* ================= putting them right: hands, on a bench that's a patch of snow ================= */
const MR_IT={S:-.30,W:-.10,B:.10,C:.28},MR_MARK=[.10,.23,.36],MR_LEG=.515;   /* on the red mat, left to right; and along the shin */
const mrTool={};
{for(const[k,g,m]of[['S',mrSplintG],['W',mrRollsG],['B',mrRollG],['C',mrFlaskG],['X',mrStrapG]])mrTool[k]=mrMesh(g,m);MR.mat=mrMesh(mrMatG);MR.spl=mrMesh(mrSplintG);MR.str=[0,1,2].map(()=>mrMesh(mrStrapG));MR.bl=mrMesh(mrBlankG);MR.mug=mrMug();MR.ring=new THREE.Mesh(new THREE.RingGeometry(.055,.072,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,depthTest:false}));MR.ring.renderOrder=6;
 for(const m of[...Object.values(mrTool),MR.mat,MR.spl,...MR.str,MR.bl,MR.mug,MR.ring]){m.visible=false;scene.add(m);}}
function mrWork(T){const F=MR.fr,o=T.p;if(SK.on)skiOff();let tie=null;
  const W=shiftWork({id:'R',sh:F,x:.62,z:-.35,yaw:Math.PI/2,y:0,back:.16,reach:.74,arm:.96,u:[-.62,.72],w:[-.06,.86],cu:.05,cw:.22,eye:[.02,.93,-.05],look:[-.02,.26,.53],fov:72,tool:null,sp:0,
   leave(){for(const k in mrTool)mrTool[k].visible=false;MR.ring.visible=false;},
   down(){const C=MR.C,k=mrDo(T)[C.s],u=W.cu,w=W.cw;W.pu=W.pw=0;if(w<.27)for(const q in MR_IT)if(Math.abs(u-MR_IT[q])<.10&&mrDo(T).includes(q)){W.tool=W.tool===q?null:q;sfx('step-grass',.25);return;}
     if(k==='S'&&W.tool==='S'&&Math.hypot(u-.23,w-MR_LEG)<.10){if(W.sp>.55)mrOw();sfx('step-wood',.3);W.tool=null;mrTouch({s:C.s+1,p:0});return;}
     if(k==='W'&&W.tool==='W'){const n=Math.round(C.p*3);if(Math.abs(u-MR_MARK[n])<.075&&w<MR_LEG+.03&&w>MR_LEG-.20)tie={n,w0:w,top:0};}},
   up(){const C=MR.C,k=mrDo(T)[C.s];tie=null;if(k==='C'&&C.p>.04){if(C.p>=.78){sfx('delivery-done',.18);mrTouch({s:C.s+1,p:0});W.tool=null;}else shiftDirty();}},
   drag(dt,du,dw){const C=MR.C,k=mrDo(T)[C.s];const v=Math.hypot(du,dw)/Math.max(dt,.01);W.sp+=(v-W.sp)*Math.min(1,dt*9);if(!W.held)return;
     if(k==='W'&&tie){tie.top=Math.max(tie.top,W.sp);if(W.cw>MR_LEG+.10){const n=tie.n+1;if(tie.top>1.25)mrOw();tie=null;W.held=false;sfx('curtain',.4);n>=3?(W.tool=null,mrTouch({s:C.s+1,p:0})):mrTouch({p:n/3});}}
     else if(k==='B'&&W.tool==='B'&&Math.abs(W.cw-.55)<.30){const at=clamp((.56-W.cu)/.92,0,1);if(at>C.p&&at<C.p+.22){if(W.sp>1.5&&!(W.ht>0)){W.ht=1.2;mrOw();mrTouch({p:Math.max(0,C.p-.25)});return;}C.p=at;C.v++;C.by=mrOn().slot;if((W.pu+=Math.abs(du))>.16){W.pu=0;sfx('curtain',.25);}if(C.p>.96){W.tool=null;mrTouch({s:C.s+1,p:0});}}}
     else if(k==='R'&&!W.tool&&Math.hypot(W.cu+.07,W.cw-.62)<.17){/* rubbing's quickest, but only holding on warms them too */C.p=Math.min(1,C.p+Math.min(.06,Math.hypot(du,dw)*.9)+dt*.10);W.rb=(W.rb||0)+Math.min(.5,Math.hypot(du,dw)*9)+dt*2;C.v++;C.by=mrOn().slot;if((W.pw+=Math.hypot(du,dw))>.35){W.pw=0;sfx('step-grass',.16);}if(C.p>=1){W.held=false;mrTouch({s:C.s+1,p:0});mrSay(T.c.w,'"Ooh. I remember fingers."');}}
     else if(k==='C'&&W.tool==='C'&&Math.hypot(W.cu-.01,W.cw-.58)<.16){C.p+=dt*.40;C.v++;C.by=mrOn().slot;if(!(W.pt>0)){W.pt=.5;sfx('bath-splash',.10);}W.pt-=dt;if(C.p>1.04){W.held=false;W.tool=null;C.p=1;mrOw();mrTouch({s:C.s+1,p:0});}}
     W.ht=(W.ht||0)-dt;},
   hands(H){const C=MR.C,k=mrDo(T)[C.s],u=W.cu,w=W.cw,h=mrTop(u,w)+(W.held?.02:.055),t=W.tool,yw=F.g.rotation.y+Math.PI/2;mrTool.X.visible=false;H.r=[u,h,w];H.rt=.65;H.l=[-.36,.30,.42];H.lt=.5;
     const put=(m,a,b,c,ry,rz)=>{m.visible=true;m.position.set(...W.at(a,b,c));m.rotation.set(0,yw+(ry||0),rz||0);};
     if(t==='S'){put(mrTool.S,u,h-.03,w);H.r=[u+.12,h+.03,w-.03];H.l=[u-.12,h+.03,w-.03];}
     else if(t==='W'){if(tie){put(mrTool.X,MR_MARK[tie.n],.095,MR_LEG);H.l=[MR_MARK[tie.n]-.03,.14,MR_LEG-.13];}else put(mrTool.W,u,h-.01,w);}
     else if(t==='B'){if(C.p<.02)put(mrTool.B,u,h-.05,w,Math.PI/2);H.l=[u,.36,.40];H.r=[u,.36,.72];H.rt=H.lt=.4;}
     else if(t==='C'){const on=W.held&&Math.hypot(u-.01,w-.58)<.16;put(mrTool.C,u+(on?.27:.12),on?.60:.50,w,0,on?1.95:.25);H.r=[u+(on?.13:.10),.60,w-.05];H.rt=.2;}
     else if(k==='R'&&Math.hypot(u+.07,w-.62)<.24){/* theirs between the two of yours, and yours going past each other */const q=.028*Math.sin((W.rb||0)*2.2),h=W.held?0:.035;H.l=[-.125-h,.385,.605-q];H.r=[-.005+h,.425+h*.4,.600+q];H.lt=.15;H.rt=.45;}
     /* where the next thing goes */
     const R=MR.ring,g=k==='S'?W.tool==='S'?[.23,.20,MR_LEG]:0:k==='W'&&W.tool==='W'?[MR_MARK[Math.round(C.p*3)],.21,tie?MR_LEG+.12:MR_LEG-.07]:k==='B'&&W.tool==='B'?[.56-.92*Math.min(1,C.p+.08),.40,.55]:k==='C'&&W.tool==='C'?[.01,.47,.58]:k==='R'&&!W.tool?[-.07,.42,.62]:0;
     const item=!g&&k&&k!=='R'&&W.tool!==k?[MR_IT[k],.05,.15]:0,G=g||item;R.visible=!!G;if(G){R.position.set(...W.at(...G));R.scale.setScalar((k==='R'?1.7:1)*(1+.08*Math.sin(FX.time.value*5)));}}});
  return W;}
/* how high things are under your hand: legs, lap, or the snow */
const mrTop=(u,w)=>Math.max(.03,.20*Math.exp(-(((w-.56)/.17)**2))*smooth(-.55,-.25,u)*smooth(.62,.48,u)+.16*Math.exp(-(((u+.33)/.17)**2+((w-.62)/.2)**2)));
function mrHint(T,W){const C=MR.C,k=mrDo(T)[C.s],h=W.tool===k;if(!k)return'E: That\'s '+T.c.w+' sorted';
  return{S:h?'Lay it along the sore leg, slowly, and click':'Take the splint from the mat',W:h?'Hold and draw the strap across, slowly. '+(3-Math.round(C.p*3))+' to go':'Take the yellow straps',B:h?'Hold at the feet and draw it up to the chin, slowly':'Take the blanket',R:W.tool?'Empty hands for this one: put that back':'Hold, and rub those hands warm',C:h?C.p>.78?'Let go!':'Hold over the mug, and let go when it\'s full':'Take the flask'}[k]+'  ·  E: Stand up';}

/* ================= Bruno, on duty ================= */
/* off to bed: to the front of the hut, in at the open side, round and down */
function mrBed(b,dt){const[lx,lz]=MRP.L(b.x,b.z),inn=Math.abs(lx)<MRP.hw&&lz>-MRP.hd-1.2&&lz<MRP.hd,[tx,tz]=inn?MRP.W(-3.30,-.40):MRP.W(-1.9,-MRP.hd-1),dx=tx-b.x,dz=tz-b.z,l=Math.hypot(dx,dz);b.pat=Math.max(0,b.pat-dt);if(inn&&l<.06)b.bed=1;else if(l>1)b.bed=0;
  const sp=b.bed?0:Math.min(inn?1.8:5.5,.5+l*1.4);if(sp&&dt>0){const k=Math.min(l,sp*dt);b.x+=dx/(l||1)*k;b.z+=dz/(l||1)*k;}b.v=lerp(b.v||0,sp,Math.min(1,dt*6));if(b.bed)b.v=0;const w=b.bed?MRP.yaw-Math.PI*.5:Math.atan2(-dx,-dz);b.yaw+=Math.atan2(Math.sin(w-b.yaw),Math.cos(w-b.yaw))*Math.min(1,dt*5);b.ph+=dt*(b.v*5.2+.001);
  const gy=inn?MRP.y+(b.bed?.24:.08):surfaceH(b.x,b.z,b.y??99);b.y=Math.abs((b.y??gy)-gy)>3?gy:lerp(b.y??gy,gy,Math.min(1,(dt||1)*10));MR.scent=0;mrBr(b,clamp(b.v/2.4,0,1.2),b.bed?.34:0,0);}
BRUNO.duty=function(dt,live){const S=mrShift(),b=BRUNO;if(!S){if(b.on){b.on=false;b.away=true;}if(b.away){if(Math.hypot(b.x-bodyX(),b.z-bodyZ())>70||b.x===b.hx){b.x=b.hx;b.z=b.hz;b.y=undefined;b.away=false;}else{/* and he takes himself home: to his bed in the hut */mrBed(b,dt);b.im.visible=true;return true;}}return false;}
  /* nothing on, and you're about the hut: his bed's right there */{const T=mrT();if(!T&&Math.hypot(MRP.x-bodyX(),MRP.z-bodyZ())<40&&!mrSlots().some(s=>(mrWhere(s)||{}).lift)){b.on=true;mrBed(b,dt);b.im.visible=true;return true;}b.bed=0;}
  b.on=true;const T=mrT(),C=MR.C,sl=mrSlots(),L=mrWhere(sl[0])||{x:MRP.x,z:MRP.z,y:MRP.y,yaw:0,foot:1};let px=L.x,pz=L.z,tx,tz,stop=1.7,vmax=5.5,face=null,amp=1,dy=0;
  /* the nearest of you to where he's needed is who he works with */
  if(T&&T.k<3&&C.st<2)for(const s of sl){const w=mrWhere(s);if(w&&Math.hypot(w.x-T.p.x,w.z-T.p.z)<Math.hypot(px-T.p.x,pz-T.p.z)){px=w.x;pz=w.z;}}
  const near=Math.hypot(b.x-bodyX(),b.z-bodyZ())<320;b.im.visible=near;b.pat=Math.max(0,b.pat-dt);
  /* on the sledge, across their feet; on the chair beside you */
  if(T&&C.st===3){const s=mrSl(T),f=.92;b.x=s.x-Math.sin(s.yaw)*f;b.z=s.z-Math.cos(s.yaw)*f;b.y=s.y+.10-Math.sin(s.g.rotation.x)*-f;b.yaw=s.yaw+Math.PI;b.v=0;mrBr(b,0,0,.35*Math.sin(FX.time.value*.7),s.g.rotation.x*-1);return true;}
  if(L.lift&&!L.m||L.lift&&L.m){const k=L.lift.k,seat=1-L.lift.seat,o=liftSeat(k,seat,{});b.x=o.sx;b.z=o.sz;b.y=o.sy+.02;b.yaw=o.yaw;b.v=0;const full=shiftMates(shiftJob('rescue')).some(m=>m.st.ski&&m.st.ski.mode===3&&m.st.ski.k===k&&m.st.ski.seat===seat)||SK.lift&&L.m&&SK.lift.k===k&&SK.lift.seat===seat;b.im.visible=!full;mrBr(b,0,0,.7*Math.sin(FX.time.value*.5));return true;}
  if(!L.foot)vmax=15;else if(L.me?SK.on:L.m&&L.m.s&&L.m.s.ski)vmax=15;
  tx=px;tz=pz;let nose=0;MR.scent=0;
  if(T&&T.k<3){const dx=T.p.x-px,dz=T.p.z-pz,d=Math.hypot(dx,dz);
    if(C.st===0&&d<(T.k===2?26:95)&&(T.k===2||L.foot)){/* he's got it: out in front, nose down, casting from side to side, and he waits for you */
      MR.scent=1;const q=Math.min(d,11),w=Math.sin(FX.time.value*.8)*Math.min(5,d*.12);tx=px+dx/d*q-dz/d*w;tz=pz+dz/d*q+dx/d*w;stop=.5;nose=1;vmax=Math.max(6,vmax*.8);const my=Math.hypot(b.x-px,b.z-pz),far=my>15;if(far){nose=0;/* out in front, he waits. Left behind with the other one of you, he comes */if(Math.hypot(b.x-T.p.x,b.z-T.p.z)<d+3){tx=b.x;tz=b.z;face=[px,pz];}else{tx=px;tz=pz;stop=1.7;vmax=15;MR.scent=0;}}
      if(Math.hypot(b.x-T.p.x,b.z-T.p.z)<4){tx=T.p.x-Math.cos(T.p.yaw)*1.15;tz=T.p.z+Math.sin(T.p.yaw)*1.15;nose=0;}
      if(live&&!far&&(MR.bk=(MR.bk||2)-dt)<0){MR.bk=d<16?1.6:5+Math.random()*3;sfxAt('dog-bark',d<16?1.2:.7,b.x,b.y+.6,b.z,1);}}
    else if(C.st>0&&C.st<3&&d<60){tx=T.p.x-Math.cos(T.p.yaw)*1.05;tz=T.p.z+Math.sin(T.p.yaw)*1.05;stop=.25;face=[T.p.x,T.p.z];
      /* round behind them, not over the top of whoever's kneeling there */
      const c=Math.cos(T.p.yaw),s=Math.sin(T.p.yaw),ex=b.x-T.p.x,ez=b.z-T.p.z,a=ex*c-ez*s,q=ex*s+ez*c;const h=Math.atan2(q,a);if(Math.abs(h)<2.45&&Math.hypot(ex,ez)<6){const w=h+(h<-.6?-.8:.8),x=Math.cos(w)*1.9,z=Math.sin(w)*1.9;tx=T.p.x+x*c+z*s;tz=T.p.z-x*s+z*c;stop=.1;face=null;}}}
  if(T&&T.k===4&&C.st<4&&C.s>0){[tx,tz]=skW(20,34);stop=.4;}   /* he and the goat aren't speaking */
  const dx=tx-b.x,dz=tz-b.z,l=Math.hypot(dx,dz);if(l>(L.foot?75:110)&&dt>0){/* he knows a short cut */const a=L.yaw+Math.PI+.5,r=13;b.x=L.x-Math.sin(a)*r;b.z=L.z-Math.cos(a)*r;b.y=surfaceH(b.x,b.z,L.y);}
  let sp=l>stop+(b.v>.1?0:.6)?clamp(1.0+(l-stop)*1.5,0,vmax):0;if(sp&&dt>0){const k=Math.min(l,sp*dt),X=b.x+dx/l*k,Z=b.z+dz/l*k,c=collideWorld(X,Z,.35,b.y);b.x=c.x;b.z=c.z;}b.v=lerp(b.v||0,sp,Math.min(1,dt*6));
  const f=sp>.2?[tx,tz]:face||[px,pz],w=Math.atan2(-(f[0]-b.x),-(f[1]-b.z));if(Math.hypot(f[0]-b.x,f[1]-b.z)>.3)b.yaw+=Math.atan2(Math.sin(w-b.yaw),Math.cos(w-b.yaw))*Math.min(1,dt*6);b.ph+=dt*(b.v>3?b.v*1.5+5:b.v*5.2+.001);const gy=surfaceH(b.x,b.z,b.y??99);b.y=Math.abs((b.y??gy)-gy)>3?gy:lerp(b.y??gy,gy,Math.min(1,(dt||1)*12));
  mrBr(b,clamp(b.v/2.4,0,b.v>4?1.2:.95),nose*(.55+.25*Math.sin(FX.time.value*3)),sp>.2?0:Math.sin(FX.time.value*.5)*.2);if(live&&near&&Math.hypot(b.x-bodyX(),b.z-bodyZ())<30)sighting('bruno',b.x,b.y+.7,b.z,dt);return true;};
function mrBr(b,amp,gz,turn,pitch){b.im.count=0;awPut({im:b.im,n:1,size:1.12},b,amp,b.pat>0?.05+.05*Math.sin(FX.time.value*7):gz,turn,0,pitch||0);b.im.instanceMatrix.needsUpdate=b.im.geometry.attributes.iA.needsUpdate=true;}

/* ================= drawing whoever it is, where they are ================= */
function mrDraw(T,C,dt){const c=MR.who,p=T.p,near=Math.hypot(p.x-bodyX(),p.z-bodyZ())<260,W=SHF.work,mine=W&&W.id==='R',do_=mrDo(T);mrPerson(T);
  for(const m of[MR.mat,MR.spl,...MR.str,MR.bl,MR.mug,...Object.values(mrTool)])m.visible=false;if(MR.pad)MR.pad.visible=false;for(const s of MR.sl){s.b.visible=false;}
  if(T.k===4||!c)return;const g=c.g,F=MR.fr;g.visible=false;if(c.g.rotation.order!=='YXZ')c.g.rotation.order='YXZ';
  if(T.k===3){mrChairDraw(T,C,c,dt);return;}
  if(C.st===4){/* at the hut, with something hot; or on their feet at the view, waving you off */
    if(T.k===2){g.visible=near;g.position.set(p.x,p.y,p.z);g.rotation.set(0,p.yaw,0);courierWalk(c,0,0,MR.wv>0);c.helmet.visible=false;}else{const[a,b]=MRP.W(-.75,MRP.hd-.42);g.visible=Math.hypot(MRP.x-bodyX(),MRP.z-bodyZ())<120;g.position.set(a,MRP.y+.03,b);g.rotation.set(0,MRP.yaw,0);mrBenchSit(c);}return;}
  if(C.st===3){const s=mrSl(T);g.visible=true;s.b.visible=true;g.position.copy(s.g.position);g.quaternion.copy(s.g.quaternion);mrRide(c,C.cup,s.sh||0);return;}
  if(!near)return;g.visible=true;const k=do_[C.s],up=C.st===0;MR.pad.visible=T.k<2;MR.pad.position.set(p.x,p.y-.015,p.z);
  g.position.set(p.x,p.y-.02,p.z);g.rotation.set(0,p.yaw,0);const d=Math.hypot(p.x-bodyX(),p.z-bodyZ()),done=q=>{const i=do_.indexOf(q);return i>=0&&(C.s>i||C.st>=2);},bl=done('B')?1:k==='B'?C.p:0;
  mrSit(c,{sad:T.k?1-(C.st>=2?1:C.s/3)*.9:.25,wave:up&&d<55&&d>7,cup:k==='C'&&C.st===1||done('C'),hug:T.k>0&&k!=='C'&&!done('C'),look:-.55*(d<8?1:0)});
  if(bl>0){MR.bl.visible=true;const s=Math.max(.05,bl),L=[0,0,-.98+1.02*s*.95],a=[Math.cos(p.yaw),Math.sin(p.yaw)];MR.bl.position.set(p.x+L[2]*a[1],p.y,p.z+L[2]*a[0]);MR.bl.rotation.set(0,p.yaw,0);MR.bl.scale.set(1,1.12,s*.95);}
  if(bl>0||done('S')){/* both legs flat, once there's something on them */c.an[0].lerp(_mrP.set(-.10,.085,-.80),done('S')?.75:Math.min(1,bl*4));courierLegs(c,.18);}
  if(F&&F.i===T.i){const at=(m,u,h,w,ry)=>{m.visible=true;const[a,b]=toWorld(F,.62-w,-.35-u);m.position.set(a,F.y+h,b);m.rotation.set(0,p.yaw+Math.PI/2+(ry||0),0);};
    if(C.st===1){at(MR.mat,0,.004,.15);const free=q=>do_.includes(q)&&!done(q)&&!(mine&&W.tool===q);for(const q in MR_IT)if(free(q)&&!(q==='B'&&k==='B'&&C.p>.02))at(mrTool[q],MR_IT[q],.02,.15,q==='B'?0:q==='S'?Math.PI/2:0);}
    if(done('S'))at(MR.spl,.24,.045,MR_LEG);if(done('S')){const n=done('W')?3:k==='W'?Math.round(C.p*3):0;for(let i=0;i<n;i++)at(MR.str[i],MR_MARK[i],.045+.03*(1-i),MR_LEG);}
    if(k==='C'&&C.st===1||done('C')){at(MR.mug,.005,.365,.62);MR.mug.set(done('C')?.95:C.p);}}
  if(C.st>=2)for(const q in mrTool)mrTool[q].visible=false;}
/* on the bench in the hut with a blanket round them */
function mrBenchSit(c){const t=FX.time.value;c.onFoot=true;c.tm=undefined;courierTrunk(c,0,.52,.05,.10+.02*Math.sin(t*.7),.1*Math.sin(t*.3),0);for(const i of[0,1]){const s=i?1:-1;c.boot[i].rotation.set(0,-s*.12,0,'YXZ');c.an[i].set(s*.12,.12,-.42);mrArm(c,i,s*.05,.86,-.30);}courierLegs(c,.2);mrHead(c,-.02,.35*Math.sin(t*.4),t);}

/* ================= the man on the chairlift =================
   His chair comes in at the bottom, creeps round the wheel and goes up again. Three boards stand where he goes past: at each, E */
const MRL={A:Math.PI*LFT.G,q:[0,0,0],n:['Bar up!','Tips up!','And stand!']};MRL.q=[LFT.C-MRL.A-5.2,LFT.C-MRL.A*.50,LFT.C+3.4];
{MRL.g=new THREE.Group();const o={};MRL.q.forEach((q,i)=>{LFT.at(q,o);const s=i===1?0:1,dx=o.x-SKB.x,dz=o.z-SKB.z,[d,e]=skL(o.x,o.z),[x,z]=i===1?skW(d-2.0,e):skW(d,e+(i?1.35:-1.35)),y=skiY(x,z),g=new GB();g.tube([0,-.3,0],[0,1.5,0],.03,.03,7,0xf0c23a,true);g.tube([0,0,0],[0,.055,0],.24,.22,14,0x2b2f36,true);const m=mrMesh(g.build());m.position.set(x,y,z);MRL.g.add(m);void s;void dx;void dz;
   const t=canTex(256,256,(c)=>{c.fillStyle='#f0c23a';c.beginPath();c.arc(128,128,122,0,7);c.fill();c.fillStyle='#23262c';c.textAlign='center';c.textBaseline='middle';c.font='900 170px Rubik, sans-serif';c.fillText(i+1,128,138);});const B=new THREE.Mesh(new THREE.CircleGeometry(.30,28),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.35,side:THREE.DoubleSide}));B.position.set(x,y+1.75,z);MRL.g.add(B);(MRL.b=MRL.b||[]).push(B);});MRL.g.visible=false;scene.add(MRL.g);}
/* how far his chair has to go to each board, in metres: less than nothing once it's past */
const mrChairQ=C=>{let q=LFT.pos(C.k);if(q<LFT.C/2)q+=LFT.C;return q;};
function mrChairTop(T,C){const q=mrChairQ(C),n=C.s;if(n>2)return null;const [d,e]=skL(FT.x,FT.z);if(d<-9||d>9||Math.abs(e)>9||!P.foot)return q>MRL.q[0]-60?['Get down to the bottom of the lift: '+T.c.w+'\'s nearly round',()=>{}]:null;
  const l=MRL.q[n]-q;if(l>26)return['Here comes '+T.c.w+'. At each numbered board, shout: E  ·  '+Math.ceil(LFT.eta(C.k,MRL.q[0]))+' s',()=>{}];return[l>7?'Wait for board '+(n+1):'E: "'+MRL.n[n]+'"',()=>mrShout(l,n)];}
function mrShout(l,n){const C=MR.C,T=mrT();if(l>7)return;const bad=Math.abs(l)>2.3;if(bad)C.ow=Math.min(8,C.ow+2);synTone(bad?300:620,bad?220:930,.16,.12,'triangle');toast(bad?l>0?'Too soon!':'Bit late!':['Bar\'s up!','Tips are up!',(T.c.l[0]?'She':'He')+'\'s off!'][n],bad?T.c.w+' flaps a bit':T.c.w+' looks astonished');mrTouch({s:n+1});if(n===2)MR.off={t:0,ok:!bad,q:mrChairQ(C)};}
function mrChairDraw(T,C,c,dt){const g=c.g;MRL.g.visible=C.st<2;for(let i=0;i<3;i++)MRL.b[i].rotation.y=Math.atan2(bodyX()-MRL.b[i].position.x,bodyZ()-MRL.b[i].position.z),MRL.b[i].material.emissiveIntensity=C.s===i?.75+.25*Math.sin(FX.time.value*6):.15;
  if(C.st===4||C.s>2){/* off: a step, a slide, and either on his feet or sat down */const o=LFT.at(LFT.C+3.4,{}),O=MR.off||(MR.off={t:9,ok:C.ow<2}),t=O.t+=dt,k=smooth(0,1.5,t),d=4+k*4.2,[x,z]=skW(d,LFT.G+k*1.9);void o;g.visible=true;g.position.set(x,skiY(x,z)+(1-smooth(0,.35,t))*.45,z);g.rotation.set(0,SKB.yaw-.6-smooth(1.6,2.4,t)*1.9,0);if(O.ok)courierWalk(c,0,0,t>2.4&&t<6);else mrSit(c,{wave:t>2&&t<6});c.helmet.visible=false;c.face.visible=true;return;}
  if(C.k<0)return;const o=liftSeat(C.k,0,{}),d=Math.hypot(o.sx-bodyX(),o.sz-bodyZ());g.visible=d<420;if(!g.visible)return;courierSit(c);const t=FX.time.value,wv=C.s<1;mrArm(c,1,wv?.44+.10*Math.sin(t*8):.26,wv?1.10:.86,wv?-.05:-.30);if(C.s>1){c.an[0].y+=.16;c.an[1].y+=.16;courierLegs(c,.24);}mrHead(c,-.05,d<14?.5*Math.sin(t*.9):0,t);g.position.set(o.sx,o.sy+.01,o.sz);g.rotation.set(0,o.yaw,0);}

/* ================= the goat =================  s: 0 up on her rock, 1 coming with you, 2 having a think. C.x, C.z is where she is */
function mrGoatTop(T,C){const G=mrGoat,d=Math.hypot(G.x-FT.x,G.z-FT.z);if(!P.foot)return null;if(SK.on)return d<9?['She doesn\'t care for skis. E: Take them off',()=>{if(SK.v<1.5&&skSlope(SK.x,SK.z)<.24)skiOff();else toast('Stop first');}]:null;const me=mrOn().slot;
  if(C.s===0)return d<7?['E: Hold out an oatcake',()=>{MR.hop=0;const[a,b]=MRG.at(-.1,-3.4);mrTouch({s:1,hold:me,x:a,z:b,yaw:MRG.yaw});sfx('step-grass',.6);sfxAt('goat-bleat',1,a,mrGoat.y+.9,b);mrRattle();mrSay('Edeltraud','Down she comes, as if it was her idea');}]:null;
  if(C.s===2&&d<7)return['E: Rattle the tin',()=>{mrRattle();mrTouch({s:1,hold:me});MR.gt=9+Math.random()*7;}];
  if(C.s===1&&d<9)return C.hold===me?[d>5.5?'Wait for her':'She\'s coming. Walk, don\'t run',()=>{mrRattle();}]:null;return null;}
const mrRattle=()=>{for(let k=0;k<4;k++)synNoise(3800,3,.05,.35,null,k*.11);};
function mrGoatTick(T,C,dt,live){const G=mrGoat,me=mrOn(),mine=me&&C.hold===me.slot;
  if(C.st===4){const[a,b]=MRPEN.at(-.6,.9);G.x=lerp(G.x,a,Math.min(1,dt*2));G.z=lerp(G.z,b,Math.min(1,dt*2));G.y=skiY(G.x,G.z);G.v=0;G.gz=lerp(G.gz,1,Math.min(1,dt*2));G.yaw=MRPEN.yaw+Math.PI;G.hop=0;return;}
  if(C.s===0){const[a,b]=MRG.at(0,0);G.x=a;G.z=b;G.y=MRG.y+1.545;const w=Math.atan2(-(bodyX()-a),-(bodyZ()-b));G.yaw=MRG.yaw;G.tn=clamp(Math.atan2(Math.sin(w-G.yaw),Math.cos(w-G.yaw)),-1.2,1.2);G.gz=0;G.v=0;MR.hop=0;return;}
  if((MR.hop=(MR.hop||0)+dt)<.8){const k=MR.hop/.8,[a,b]=MRG.at(-.1*k,-3.4*k),y1=skiY(a,b);G.x=a;G.z=b;G.y=lerp(MRG.y+1.545,y1,k*k)+Math.sin(k*Math.PI)*.35;G.hop=lerp(.35,-.35,k);G.yaw=MRG.yaw;G.v=1.5;return;}G.hop=0;
  const L=mrWhere(C.hold);let tx=C.x,tz=C.z,sp=0;if(L&&C.s===1){const dx=L.x-G.x,dz=L.z-G.z,l=Math.hypot(dx,dz);tx=L.x;tz=L.z;if(l>1.7&&l<14)sp=Math.min(2.35,.5+(l-1.6)*1.1);
      if(mine&&live){const v=MR.pv||0;MR.fast=v>3.2&&l<16?(MR.fast||0)+dt:Math.max(0,(MR.fast||0)-dt);MR.gt=(MR.gt===undefined?12:MR.gt)-dt;if(MR.fast>.9||l>13||MR.gt<0){if(MR.gt>0){C.ow=Math.min(8,C.ow+1);mrSay('Edeltraud',l>13?'She\'s lost sight of the oatcake':'She stops dead. You ran');}else mrSay('Edeltraud',pick(['She stops to think about things','She\'s spotted a very average twig','She\'s forgotten what this was about']));MR.fast=0;MR.gt=11+Math.random()*8;sfxAt('goat-bleat',1,G.x,G.y+.9,G.z,3);mrTouch({s:2,x:G.x,z:G.z,yaw:G.yaw});}}}
  else if(L){const w=Math.atan2(-(L.x-G.x),-(L.z-G.z));G.tn=lerp(G.tn,clamp(Math.atan2(Math.sin(w-G.yaw),Math.cos(w-G.yaw)),-1.2,1.2),Math.min(1,dt*3));}
  if(!mine&&Math.hypot(C.x-G.x,C.z-G.z)>6){G.x=C.x;G.z=C.z;}
  const dx=tx-G.x,dz=tz-G.z,l=Math.hypot(dx,dz)||1;G.v=lerp(G.v,sp,Math.min(1,dt*5));if(sp){G.x+=dx/l*G.v*dt;G.z+=dz/l*G.v*dt;const c=collideWorld(G.x,G.z,.35,G.y+.3);G.x=c.x;G.z=c.z;const w=Math.atan2(-dx,-dz);G.yaw+=Math.atan2(Math.sin(w-G.yaw),Math.cos(w-G.yaw))*Math.min(1,dt*5);G.tn*=Math.exp(-dt*3);}G.gz=lerp(G.gz,C.s===2&&Math.sin(FX.time.value*.7)>.2?1:0,Math.min(1,dt*3));G.ph+=dt*G.v*5.2;const y=surfaceH(G.x,G.z,G.y);G.y=Math.abs(y-G.y)>2.5?y:lerp(G.y,y,Math.min(1,dt*10));
  if(mine){C.x=G.x;C.z=G.z;if((MR.gs=(MR.gs||0)-dt)<0){MR.gs=.5;mrTouch({yaw:G.yaw});}if(Math.hypot(G.x-MRPEN.x,G.z-MRPEN.z)<3.4&&Math.abs(MRPEN_z(G))<2.6&&L&&Math.hypot(L.x-MRPEN.x,L.z-MRPEN.z)<4.6)mrFinish();}}
const MRPEN_z=G=>{const a=G.x-MRPEN.x,b=G.z-MRPEN.z;return a*Math.sin(MRPEN.yaw)+b*Math.cos(MRPEN.yaw);};

/* ================= pushing the sledge ================= */
const MR_SKT={turn:SKT.turn,carve:SKT.carve,drag:SKT.drag,tuck:SKT.tuck,plough:SKT.plough,glide:SKT.glide,hop:SKT.hop,push:SKT.push};
function mrLetGo(quiet){const C=MR.C,S=mrOn(),T=mrT();Object.assign(SKT,MR_SKT);if(!C||!S||!T)return;const s=mrSl(T);if(C.hold===S.slot&&T.k!==4)mrTouch({hold:-1,x:s.x,z:s.z,yaw:s.yaw});MR.onF=false;if(C.brk===S.slot){C.brk=-1;shiftDirty();}if(!quiet)sfx('step-wood',.4);}
/* hands on the bar: on skis, off the poles first */
const _mrM=new THREE.Matrix4(),_mrV=new THREE.Vector3();
function mrGrip(c,s,front){s.g.updateMatrixWorld();c.g.updateMatrixWorld();_mrM.copy(c.g.matrixWorld).invert().multiply(s.g.matrixWorld);if(c.ski)for(const m of[...c.ski.po,...c.ski.fi])m.visible=false;c.gripped=true;for(const i of[0,1]){const q=i?1:-1;/* at the front, the two shafts, behind you */if(front){_mrP.set(0,.12,-.99).transformDirection(_mrM);dmrdHold(c,i,_mrV.set(q*.30,.732,-1.65).applyMatrix4(_mrM),_mrP);continue;}
  _mrP.set(-q,0,0).transformDirection(_mrM);dmrdHold(c,i,_mrV.set(q*.235,1.0,1.14).applyMatrix4(_mrM),_mrP);}c.grAt=FX.time.value;}
/* whoever let go since the last picture */
function mrHandsOff(){const t=FX.time.value,f=c=>{if(c&&c.gripped&&c.grAt!==t)mrUngrip(c);};f(MYSELF&&MYSELF.walk);for(const m of COOP.mates.values())f(m.walk);}
function mrUngrip(c){if(!c.gripped)return;c.gripped=false;dmrdLetGo(c);c.mitt[0].visible=c.mitt[1].visible=true;if(c.ski)for(const m of[...c.ski.po,...c.ski.fi])m.visible=true;}
/* after everybody has moved: the sledge out in front of whoever's pushing, and whoever's on the front in front of that */
function mrSledge(T,C,dt,live){const s=mrSl(T),S=mrOn(),me=S&&C.hold===S.slot,fr=S&&C.brk===S.slot,H=C.hold>=0?mrWhere(C.hold):null;
  if(!H||!H.foot){if(C.v>0&&(C.x||C.z)){s.x=C.x;s.z=C.z;s.yaw=C.yaw;}else{s.x=s.home[0];s.z=s.home[1];s.yaw=s.home[2];}s.k=0;s.vx=s.vz=s.vy=0;s.held=false;s.sh=0;mrLay(s);s.mug.set(C.cup);return;}
  const b=C.brk<0?0:fr?MR.brake:(m=>m?m.s.mrB||0:0)(mrMate(C.brk)),L=C.st===3;if(!s.held){s.held=true;s.k=0;s.fx=s.x;s.fz=s.z;s.fy=s.yaw;}
  s.k=Math.min(1,s.k+dt*2.6);const e=smooth(0,1,s.k);let q=Math.atan2(Math.sin(H.yaw-s.yaw),Math.cos(H.yaw-s.yaw));const y0=s.yaw;s.yaw+=q*Math.min(1,dt*(C.brk>=0?5.5:4.2));const ox=s.x,oz=s.z,oy=s.y;let x=H.x-Math.sin(s.yaw)*mrReach,z=H.z-Math.cos(s.yaw)*mrReach;if(e<1){x=lerp(s.fx,x,e);z=lerp(s.fz,z,e);}s.x=x;s.z=z;mrLay(s);
  /* what it's like to be on it, in m/s²: sideways, back and forth, up and down */
  if(dt>0&&e>=1){const K=Math.min(1,dt*9),vx=(s.x-ox)/dt,vz=(s.z-oz)/dt,vy=(s.y-oy)/dt,X=s.vx,Z=s.vz,Y=s.vy;s.vx+=(vx-s.vx)*K;s.vz+=(vz-s.vz)*K;s.vy+=(vy-s.vy)*K;const ax=(s.vx-X)/dt,az=(s.vz-Z)/dt,ay=(s.vy-Y)/dt,f=[-Math.sin(s.yaw),-Math.cos(s.yaw)],lat=ax*-f[1]+az*f[0],lon=ax*f[0]+az*f[1],kk=Math.min(1,dt*8);s.tx=lerp(s.tx,clamp(-lon*.045,-.5,.5),kk);s.tz=lerp(s.tz,clamp(-lat*.045,-.5,.5),kk);
    const v=Math.hypot(s.vx,s.vz);let j=Math.max(0,Math.abs(lat)-3.0)*.045+Math.max(0,Math.abs(lon)-3.2)*.05+Math.max(0,Math.abs(ay)-7)*.012+(me&&SK.tum>0?.5:0)+(me&&!SK.on&&v>3.4?.03:0);if(b||C.brk>=0)j*=.6;s.j=j;s.sh=lerp(s.sh||0,Math.min(1,j*3),Math.min(1,dt*10));
    if(me&&L&&live&&j>0){C.cup=Math.max(0,C.cup-Math.min(.6,j)*dt*(SK.on?.62:.34));MR.jt=(MR.jt||0)+Math.min(1,j)*dt;if(MR.jt>.16){MR.jt=0;mrSay(T.c.w,C.cup<.05&&!MR.dry?(MR.dry=1,'"Well. That was the cocoa."'):pick(MR_BUMP));sfx('bath-splash',.12,1);shiftDirty();}}else if(MR.jt)MR.jt=Math.max(0,MR.jt-dt*.02);
    if(me&&L&&live&&v>4&&j<=0&&(MR.nice=(MR.nice||0)+dt)>26){MR.nice=0;mrSay(T.c.w,pick(MR_NICE));}}
  s.mug.set(C.cup,s.tx,s.tz);
  if(me){/* it has a mind of its own on a slope: slower to turn, longer to stop. Somebody on the front takes the weight */
    Object.assign(SKT,{turn:MR_SKT.turn*(C.brk>=0?.82:.66),carve:C.brk>=0?9.5:8.2,drag:.0068+.020*b,tuck:.0050+.020*b,plough:MR_SKT.plough*.62+3.4*b,glide:.020+.09*b,hop:.6,push:5.6});
    const nx=s.x-Math.sin(s.yaw)*1.3,nz=s.z-Math.cos(s.yaw)*1.3,c=collideWorld(nx,nz,.25,s.y+.3);if(c.hit&&SK.on&&SK.v>.5){SK.x+=c.x-nx;SK.z+=c.z-nz;const n=c.hit,i=-(SK.vx*n.nx+SK.vz*n.nz);if(i>0){SK.vx+=n.nx*i*1.1;SK.vz+=n.nz*i*1.1;}}
    if(live&&(MR.sd=(MR.sd||0)-dt)<0){MR.sd=.4;C.x=s.x;C.z=s.z;C.yaw=s.yaw;C.v++;C.by=S.slot;}
    /* your hands are on the bar */
    if(MYSELF)mrGrip(MYSELF.walk,s);}
  else{const m=mrMate(C.hold);if(m&&m.m&&m.st.foot&&Math.hypot(m.m.fx-s.x,m.m.fz-s.z)<4)mrGrip(m.m.walk,s);}
  const FX_=s.x-Math.sin(s.yaw)*1.98,FZ_=s.z-Math.cos(s.yaw)*1.98;
  if(fr){if(!P.foot||P.inside||SK.lift||SHF.work){MR.onF=false;C.brk=-1;shiftDirty();return;}const y=surfaceH(FX_,FZ_,s.y),dx=FX_-FT.x,dy=y-(FT.y||0),dz=FZ_-FT.z,k=Math.min(1,dt*9);const ex=dx*k,ey=dy*k,ez=dz*k;FT.x+=ex;FT.z+=ez;FT.y=(FT.y||0)+ey;rig.position.x+=ex;rig.position.y+=ey;rig.position.z+=ez;if(MYSELF){MYSELF.walk.g.position.x+=ex;MYSELF.walk.g.position.y+=ey;MYSELF.walk.g.position.z+=ez;}
    MR.brake=lerp(MR.brake,live&&(keys['s']||keys['arrowdown'])?1:0,Math.min(1,dt*6));if(Math.abs(MR.brake-(MR.bs||0))>.15){MR.bs=MR.brake;shiftDirty();}
    if(SK.on){Object.assign(SK,{x:FT.x,y:FT.y,z:FT.z,fx:FT.x,fz:FT.z,vx:s.vx,vz:s.vz,air:0,tum:0,st:0,yaw:SK.yaw+Math.atan2(Math.sin(s.yaw-SK.yaw),Math.cos(s.yaw-SK.yaw))*Math.min(1,dt*6)});SK.v=Math.hypot(s.vx,s.vz);}else FT.bob+=Math.hypot(s.vx,s.vz)*dt*1.6;if(MYSELF)mrGrip(MYSELF.walk,s,1);}
  else if(C.brk>=0){const m=mrMate(C.brk);if(m&&m.m&&Math.hypot(m.m.fx-FX_,m.m.fz-FZ_)<9){const g=m.m.walk.g;g.position.set(FX_,surfaceH(FX_,FZ_,s.y),FZ_);if(!m.st.ski)g.rotation.y=s.yaw;mrGrip(m.m.walk,s,1);}}}

/* ================= doing it ================= */
/* home, and how it went: half of it's time, half of it's how gently */
function mrFinish(){const S=mrOn(),C=MR.C,T=mrT();if(!S||!C||!T||C.st===4)return;const K=MRK(T),t=S.t-S.born[C.i],tq=t<=K.par?1:lerp(1,.35,clamp((t-K.par)/(K.wait-K.par),0,1)),h=Math.max(0,1-C.ow*.13),gq=K.sledge?.45*h+.55*C.cup:h,q=100*(.45*tq+.55*gq);
  if(C.hold===S.slot||C.brk===S.slot)Object.assign(SKT,MR_SKT);if(SHF.work)leaveWork();MR.onF=false;mrTouch({st:4,hold:-1,brk:-1});shiftDone(C.i,q,12+q*.34,q>=90?9:q>=78?6:q>=60?3:0);MR.last={q,t,cup:C.cup};
  toast(starTxt(q)+'  '+T.c.w,T.c.by);sfx('delivery-done',.6);AMB.later.push([3.6,()=>{if(mrOn())mrSay('Hedda',q>=88?pick(['"Beautiful. I have written it in the book, in pen."','"That is how it is done. Bruno agrees."']):q>=70?pick(['"Good. Warm, dry, complaining. All good signs."','"Nicely done."']):K.sledge&&C.cup<.3?'"Alive and well. A little shaken. The cocoa did not make it."':'"They are in, and that is what counts."');}]);mrBoard();}
/* the first thing that E would do, whatever else is about. null: nothing of ours */
/* stood by a sledge that isn't for now: why not, rather than nothing at all. E still does whatever it would have done */
function mrIdle(){if(!P.foot||P.inside||SK.lift||SHF.work)return null;const q=MR.sl.find(q=>q.g.visible&&Math.hypot(q.x-FT.x,q.z-FT.z)<2.4);if(!q||SK.on&&SK.v>2)return null;const S=mrOn(),C=MR.C,T=mrT(),f=()=>{skiUse();};if(!S)return['The rescue sledge. Talk to Hedda at the hut at the bottom to go on duty',f];if(!C||!T||C.st===4)return['Nobody needs the sledge just now. The next call comes over the radio',f];
  if(!MRK(T).sledge)return[T.c.w+' doesn\'t need a sledge. Follow the arrow at the top of the screen',f];if(q!==mrSl(T))return['For '+T.c.w+' it\'s the other sledge, '+(T.k===0?'at the top of the lift':'outside Hedda\'s hut'),f];return null;}
function mrTop1(){const S=mrOn(),W=SHF.work,[lx,lz]=MRP.L(bodyX(),bodyZ());
  const desk=P.foot&&!P.inside&&!SK.lift&&Math.hypot(lx-1.6,lz-.4)<2.1&&(!SK.on||SK.v<1.5)?['E: '+(S?'A word with Hedda':'Talk to Hedda'),mrMenu]:null;if(!S)return desk||mrIdle();
  const C=MR.C,T=mrT();if(!C||!T||C.st===4||S.res.has(C.i))return desk||mrIdle();const p=T.p,K=MRK(T),me=S.slot,d=Math.hypot(p.x-bodyX(),p.z-bodyZ()),slow=!SK.on||SK.v<2.2;
  if(W&&W.id==='R')return[mrHint(T,W),()=>{if(W.t<.25)return;if(!mrDo(T)[C.s]){leaveWork();mrDone(T);}else leaveWork();}];
  if(SK.lift||P.inside)return null;
  if(!P.foot)return null;if(T.k===3)return mrChairTop(T,C)||desk||mrIdle();if(T.k===4)return mrGoatTop(T,C)||desk||mrIdle();
  const s=mrSl(T),f=[-Math.sin(s.yaw),-Math.cos(s.yaw)],dr=Math.hypot(s.x-f[0]*1.5-FT.x,s.z-f[1]*1.5-FT.z),df=Math.hypot(s.x+f[0]*1.9-FT.x,s.z+f[1]*1.9-FT.z);
  if(C.brk===me)return['Hold S: Brake  ·  E: Let go of the front',()=>mrLetGo()];
  if(C.hold===me){const v=SK.on?SK.v:0;if(C.st===3&&Math.hypot(lx,lz+MRP.hd+2)<7)return v<3.5?['E: Hand '+T.c.w+' over to Hedda',mrFinish]:['Slow down now',()=>{}];
    if(C.st===2&&Math.hypot(s.x-p.x,s.z-p.z)<4.2&&v<1.5)return['E: Lift '+T.c.w+' on to the sledge',mrLoad];return v<1.2&&(SK.on||(MR.pv||0)<.35)?['E: Let go of the sledge',()=>mrLetGo()]:null;}
  if(C.st===1&&d<2.6&&slow){const m=myCrew().find(m=>m.s.hands&&m.s.hands.id==='R');return m?[m.name+' is seeing to '+T.c.w,()=>{}]:['E: See to '+T.c.w,()=>mrStart(T)];}
  if(C.st===2&&K.sledge&&d<3){const n=Math.hypot(s.x-p.x,s.z-p.z)<4.2;return n?['E: Lift '+T.c.w+' on to the sledge',mrLoad]:['Bring the sledge alongside',()=>{}];}
  if(K.sledge&&slow){if(C.hold<0&&(dr<2||Math.hypot(s.x-FT.x,s.z-FT.z)<2.1))return['E: Take the sledge',()=>{if(SK.on&&SK.run)runOver();mrSkis(T,s);mrTouch({hold:me});MR.nice=0;MR.dry=0;mrTold(T);sfx('step-wood',.5);}];if(C.hold>=0&&C.brk<0&&df<1.9)return['E: Take the front, and be the brake',()=>{mrSkis(T,s);MR.onF=true;MR.brake=0;C.brk=me;shiftDirty();sfx('step-wood',.5);}];}
  return desk;}
/* off the piste it's a job for skis: they go on as you take hold */
function mrSkis(T,s){if(T.k||SK.on||SK.kit<0||!P.foot)return;FT.yaw=s.yaw;FT.pitch=0;skiOn();}
/* the first time you take it: how it handles */
function mrTold(T){if(T.k===0)setWay({...T.way,x:T.gx,z:T.gz,name:'Somewhere near '+T.c.w});if(told('mrsledge'))return;tell('hedda',['The sledge goes in front of you. Big slow turns, {s} to brake, and begin before you need to.','There is a mug of cocoa on the bar. Whatever happens to the cocoa is happening to your passenger.']);}
function mrStart(T){const p=T.p;if(SK.on&&SK.v>2.2)return;MR.fr=mrFrame(p.x,p.y,p.z,p.yaw);MR.fr.i=T.i;if(SHF.hand)SHF.hand=null;mrWork(T);}
function mrDone(T){if(MRK(T).sledge){mrTouch({st:2});sfx('fleece',.4);if(!told('mrload'))toast('Now the sledge','Bring it alongside, then E');}else{mrTouch({st:2});MR.wv=6;mrFinish();}}
function mrLoad(){const C=MR.C,T=mrT();mrTouch({st:3,cup:1});MR.dry=0;MR.nice=8;sfx('fleece',.6);sfx('step-wood',.4);mrSay(T.c.w,pick(['"Is the dog coming? The dog is coming. Good."','"Oh! It has a pillow!"','"No hurry. Really. None at all."']));setWay(MRP.way);}

/* ---- at the desk ---- */
function mrMenu(){const S=mrOn(),v=mrShift(),b=shiftBoard('rescue'),R=[];const C=(label,sub,act,price)=>R.push({label,sub,price,act:()=>{closeBoard();act&&act();}});
  if(!S)C(v?'Go out with them':'Go on call',v?'One steers, one brakes. Or look from both ends':'About ten minutes. Skis, sledge and dog provided',()=>clockOn('rescue'),shiftJob('rescue').pay);
  else{C('How are we doing?',S.res.size+' home, '+(S.t<S.job.len?fmtTime(S.job.len-S.t)+' to go':'last call'),null,'£'+shiftSum(S).pay);C('Call it a day','You\'re paid for what you\'ve done',()=>clockOff('off'));}
  if(b.length)C('Best days',b.slice(0,4).map(r=>r[0]+' £'+r[1]).join(' · '));C(S?'Back to it':'Just warming my hands','The stove\'s for everybody');openMenu('Edelfirn mountain rescue',R);}
/* the board on the wall */
function mrBoard(){const t=MR.boardT,g=t.image.getContext('2d'),S=mrShift(),T=S&&MR.C&&MR.C.st<4?mrT():null,L=shiftBoard('rescue');g.fillStyle='#22302b';g.fillRect(0,0,640,400);g.textBaseline='middle';g.textAlign='center';g.fillStyle='#f2b95a';g.font='italic 700 40px Georgia, serif';g.fillText(T?'Out now':'On call',320,42);g.fillStyle='#f3ecd8';
  if(T){g.font='800 46px Rubik, sans-serif';g.fillText(T.c.w,320,104);g.font='600 30px Rubik, sans-serif';g.fillStyle='#c9d4c8';g.fillText(MRK(T).name,320,150);}else{g.font='600 32px Rubik, sans-serif';g.fillText('Bruno, and whoever\'s willing',320,104);g.fillStyle='#c9d4c8';g.font='600 26px Rubik, sans-serif';g.fillText('Ask Hedda at the desk',320,148);}
  g.strokeStyle='#5a6a5c';g.lineWidth=2;g.beginPath();g.moveTo(40,184);g.lineTo(600,184);g.stroke();const H=[['Hedda',212],['Old Seppi',164],['Bruno, on his own',90]].map(r=>[...r,false]);[...L,...H].sort((a,b)=>b[1]-a[1]).slice(0,4).forEach(([n,v,me],i)=>{const y=222+i*44;g.fillStyle=me?'#ffb347':'#d8dccf';g.font=(me?'800 ':'600 ')+'28px Rubik, sans-serif';g.textAlign='left';g.fillText((i+1)+'. '+n,50,y);g.textAlign='right';g.fillText('£'+v,590,y);});t.needsUpdate=true;}

/* ---- every frame, when you're near ---- */
function mrTick(dt,live){const S=mrShift(),me=mrOn();MR.t+=dt;MR.sayT=(MR.sayT||0)-dt;MR.wv=(MR.wv||0)-dt;if(MYSELF)MYSELF.walk.grab=null;if(!MR.board){MR.board=1;mrBoard();}
  MR.glowM.visible=FX.night.value>.04;const hx=bodyX()-MRP.x,hz=bodyZ()-MRP.z,close=hx*hx+hz*hz<9000;MR.hg.visible=close;
  if(live&&P.foot&&!P.inside&&hx*hx+hz*hz<40){P.warm=Math.min(100,P.warm+dt*1.2);if(!MR.hi&&!S){MR.hi=1;mrSay('Hedda',pick(['"Come in, come in. Stand by the stove, you look like a fish."','"If it is not an emergency, there is tea. If it is, there is also tea."','"That is Bruno\'s bed. He will allow you to look at it."']));}}else if(hx*hx+hz*hz>400)MR.hi=0;
  if(live)MR.pv=dt>0?lerp(MR.pv||0,Math.min(20,Math.hypot(FT.x-(MR.px??FT.x),FT.z-(MR.pz??FT.z))/dt),Math.min(1,dt*6)):MR.pv;MR.px=FT.x;MR.pz=FT.z;
  if(!S){MR.C=null;return;}
  /* the call that's on is the newest one */
  const n=S.born.length-1;if(n>=0&&S.born[n]<=S.t&&(!MR.C||MR.C.i<n)){if(MR.C&&me&&(MR.C.hold===me.slot||MR.C.brk===me.slot))Object.assign(SKT,MR_SKT);MR.C=mrNew(n);MR.off=null;MR.hop=0;MR.gt=undefined;for(const s of MR.sl)s.held=false;}
  const C=MR.C,T=mrT();if(!C||!T)return;
  /* whoever's on the front says so for themselves, along with how hard they're braking */
  if(C.hold<0||C.st===4||!me||C.hold===me.slot)MR.onF=false;C.brk=MR.onF?me.slot:-1;for(const m of shiftMates(shiftJob('rescue')))if(m.s.mrF&&m.s.slot!==C.hold&&(C.brk<0||m.s.slot<C.brk))C.brk=m.s.slot;if(MR.onF&&C.brk!==me.slot)MR.onF=false;
  if(!me||!live)return;
  if(S.res.has(C.i)&&C.st<4){C.st=4;C.hold=C.brk=-1;}if(C.st===4)return;
  /* Bruno, or you, right on top of them: found */
  if(C.st===0&&T.k<3){const d=Math.hypot(T.p.x-bodyX(),T.p.z-bodyZ()),v=P.foot?SK.on?SK.v:0:P.v;if(d<(T.k===2?7:8)&&v<9){mrTouch({st:1});if(Math.hypot(BRUNO.x-T.p.x,BRUNO.z-T.p.z)<30)sfxAt('dog-bark',1.2,BRUNO.x,BRUNO.y+.6,BRUNO.z);mrSay(T.c.w,T.c.hi);if(T.k<2)setWay({...T.way,x:T.p.x,z:T.p.z,name:T.c.w});}
    if((MR.wh=(MR.wh||4)-dt)<0){MR.wh=11;if(d<190&&T.k<2)mrWhistle(T.p.x,T.p.y+1,T.p.z);}}
  if(T.k===3&&iLead()&&C.st<4){if(C.k<0){let b=-1,be=1e9;for(let k=0;k<LFT.N;k++){if(LFT.taken(k))continue;const e=LFT.eta(k,MRL.q[0]-9);if(e>38&&e<be){be=e;b=k;}}mrTouch({k:b});}
    /* he goes past whether you say anything or not */
    else{const q=mrChairQ(C);if(C.s<3&&q>MRL.q[C.s]+2.6&&q<MRL.q[C.s]+30){C.ow=Math.min(8,C.ow+2);mrTouch({s:C.s+1});if(C.s===3){MR.off={t:0,ok:false};toast(T.c.w,'Lets go, all on '+(T.c.l[0]?'her':'his')+' own. Into the snowbank');}}}}
  if(T.k===3&&C.s>=3){if(!MR.off)MR.off={t:0,ok:C.ow<3};if(MR.off.t>2.6&&iLead())mrFinish();}
  if(iLead()&&T.k!==4){const L=mrSlots();if(C.hold>=0&&!L.includes(C.hold)){const s=mrSl(T);mrTouch({hold:-1,x:s.x,z:s.z,yaw:s.yaw});}}
  if(C.hold===me.slot&&T.k!==4&&(!P.foot||P.inside||SK.lift||SHF.work))mrLetGo(true);}
/* once everybody's been moved and the camera's placed */
function mrLate(dt,live){const S=mrShift(),C=MR.C,T=mrT(),on=!!(S&&C&&T);const fa=Math.hypot(bodyX()-SKB.x,bodyZ()-SKB.z);
  
  if(!on){for(const s of MR.sl){s.x=s.home[0];s.z=s.home[1];s.yaw=s.home[2];s.g.visible=Math.hypot(s.x-bodyX(),s.z-bodyZ())<340;if(s.g.visible){if(s.lx!==s.x){s.lx=s.x;mrLay(s);}s.mug.set(.9);s.b.visible=false;}}mrHandsOff();if(MR.who)MR.who.g.visible=false;if(MR.pad)MR.pad.visible=false;for(const m of[MR.mat,MR.spl,...MR.str,MR.bl,MR.mug,...Object.values(mrTool)])m.visible=false;MRL.g.visible=false;MR.C&&(MR.C=null);
    const G=mrGoat,near=fa<420;if(near){const[a,b]=MRPEN.at(-.6,.9);G.x=a;G.z=b;if(G.set!==1){G.set=1;G.y=skiY(a,b);}G.yaw=MRPEN.yaw+Math.PI+.2*Math.sin(FX.time.value*.1);G.v=0;G.hop=0;G.gz=smooth(-.2,.4,Math.sin(FX.time.value*.23));G.tn=0;}mrGoatDraw(near,dt);return;}
  const other=MR.sl[T.k===0?0:1];if(MRK(T).sledge&&C.st<4)mrSledge(T,C,dt,live);else other.x=other.home[0];for(const s of MR.sl){if(s===mrSl(T)&&MRK(T).sledge&&C.st<4){s.g.visible=true;s.lx=undefined;continue;}s.x=s.home[0];s.z=s.home[1];s.yaw=s.home[2];s.held=false;if(s.lx!==s.x){s.lx=s.x;mrLay(s);}s.mug.set(.9);s.b.visible=false;s.g.visible=Math.hypot(s.x-bodyX(),s.z-bodyZ())<340;}
  mrHandsOff();mrDraw(T,C,dt);if(T.k===4)mrGoatTick(T,C,dt,live);else{const[a,b]=MRPEN.at(-.6,.9);mrGoat.x=a;mrGoat.z=b;mrGoat.y=skiY(a,b);mrGoat.yaw=MRPEN.yaw+Math.PI;mrGoat.v=mrGoat.tn=mrGoat.hop=0;mrGoat.gz=.8;mrGoat.set=1;}mrGoatDraw(Math.hypot(mrGoat.x-bodyX(),mrGoat.z-bodyZ())<260,dt);
  /* the light on your helmet, once it's getting dark: at the snow you're looking at */
  const n=FX.night.value;if(mrOn()&&P.foot&&!P.inside&&n>.3&&!(_sll>.45)){MR.lamp=true;/* a soft wide glow, not a searchlight: at close quarters that turned everybody white */hl.intensity=(SHF.work?.5:.24)*n;hl.distance=48;hl.angle=1.0;hl.penumbra=1;hl.position.set(0,.05,-.1);hlT.position.set(0,SHF.work?-5.5:-1.2,-14);FX.hlI.value=.34*n;FX.hlL.value=26;}else if(MR.lamp){MR.lamp=false;hl.penumbra=.6;if(!SK.lamp){hl.angle=.38;hl.position.set(0,-.8,-1);hlT.position.set(0,-1.6,-40);}}}

/* ================= the job ================= */
PLK.rescue={name:'Mountain rescue',near:'Rescue post',col:'#c4281e',fg:'#fff',pri:4.8};PLG.rescue={f:'M9.400 4h5.200v5.400H20v5.200h-5.400V20H9.400v-5.400H4V9.400h5.400z'};NEAR_ORDER.push('rescue');
PALS.hedda={name:'Hedda',sub:'Edelfirn mountain rescue',col:'#c4281e',i:'H',opts:()=>[['Where are you?',()=>{setWay(MRP.way);tell('hedda',['By the ski hire in Edelfirn. Red board, white cross, large dog. It is on your GPS.']);}],['How does it work?',()=>tell('hedda',['A call comes in. You go and look, and Bruno finds them: watch his nose. Then you see to them with your own hands, slowly.','Most of them come home on the sledge. Quick is good. Gentle is better.','With two of you, one steers and the other takes the front and brakes.'])]]};
MSG.th.hedda=[];MSG.opt.hedda=[];MSG.q.hedda=[];MSG.un.hedda=0;
let _mrI=9;
function mrInvite(){if(MSG.told.rescue||MSG.step!==9||!P.done||P.job||SHF.on||MSG.q.dispatch.length||visaBars(MRP.x,MRP.z)||Math.hypot(MRP.x-bodyX(),MRP.z-bodyZ())>2400)return;told('rescue');tell('hedda',['Good day. Hedda, mountain rescue at Edelfirn. Maud says you are careful with parcels. I have people.','Nobody is badly hurt. They are cold, or stuck, or embarrassed. Skis, a sledge and a dog are provided. It pays.'],[['On my way',()=>{setWay(MRP.way);tell('hedda',['Good. Bruno is already standing up.']);},'mr'],['Maybe later',()=>tell('hedda',['The mountain is not going anywhere.']),'mr']]);}
addJob({},{id:'rescue',who:'Hedda',name:'Mountain rescue at Edelfirn',what:'Edelfirn. Skis, a sledge and a dog who knows where they are',pay:'£1,200 to £2,300',apron:false,flour:false,len:600,more:330,
  at:()=>MRP,way:()=>MRP.way,ticket:mrTicket,gap:()=>1e9,
  near(){if((_mrI-=.016)<0){_mrI=5;mrInvite();}return SHF.on&&SHF.on.job===this||bodyZ()<NV_Z-3000&&Math.hypot(bodyX()-MRP.x,bodyZ()-MRP.z)<(shiftMates(this).length?3500:480)||Math.hypot(bodyX()-MRT.x,bodyZ()-MRT.z)<300;},
  far(){for(const s of MR.sl)s.g.visible=false;if(MR.who)MR.who.g.visible=false;MR.hg.visible=MR.glowM.visible=MRL.g.visible=false;mrGoatDraw(false);if(MR.pad)MR.pad.visible=false;for(const m of[MR.mat,MR.spl,...MR.str,MR.bl,MR.mug])m.visible=false;MR.C=null;},
  tick:mrTick,late(dt){mrLate(dt,started&&!paused&&!boardOpen);},top:mrTop1,prompt:()=>undefined,use:()=>false,
  home(){return aboard()<0&&landOf(bodyX(),bodyZ())==='norvale'&&Math.hypot(bodyX()-MRP.x,bodyZ()-MRP.z)<4200&&(!P.inside||Math.hypot(bodyX()-MRP.x,bodyZ()-MRP.z)<900);},
  start(joined){mrSpots();MR.C=null;MR.onF=false;MR.brake=0;if(SK.kit<0){SK.kit=0;SK.until=W.day*24+W.hour+40;MR.skis=true;}mrSay('Hedda',joined?'"Two of you. One steers, one brakes. Discuss it now, not later."':'"Good. Here are skis. Sit by the radio, it will not be long."');mrBoard();
    if(!told('mrfirst'))tell('hedda',['When a call comes I will send it here, with the place on your GPS. Bruno goes where you go. When he runs ahead with his nose down, follow him.']);},
  stop(why,R){mrLetGo(true);Object.assign(SKT,MR_SKT);MR.C=null;if(MYSELF)MYSELF.walk.grab=null;if(MR.skis){MR.skis=false;if(SK.on)SK.until=W.day*24+W.hour+3;else SK.kit=-1;}if(MSG.way&&MSG.way.type==='rescue')MSG.way=null;mrBoard();
    if(why==='left'){note('Mountain rescue','Hedda has signed you off for the day');return;}const near=Math.hypot(MRP.x-bodyX(),MRP.z-bodyZ())<16,bits=[{label:starTxt(R.q)+'  '+(R.q>=88?'Superb':R.q>=72?'Very good':R.q>=55?'Decent':R.n?'They\'re all home, anyway':'A quiet day'),sub:pick(R.q>=60?['"Come back tomorrow. Bruno has asked."','"I would let you rescue me. I would not enjoy it, but I would let you."']:['"Everybody is home. The rest is manners."','"The mountain is patient. So am I, mostly."']),act:closeBoard},{label:R.n+(R.n===1?' person':' people')+' home',sub:(R.lost?R.lost+' went to the other team':'Nobody left out in it')+(R.top?'. Best one: '+R.top.c.w:''),act:closeBoard},{label:R.best?'Your best day yet':'Takings',sub:'£'+(R.pay-R.tip)+' and £'+R.tip+' in thanks',price:'£'+R.pay,act:closeBoard}];
    if(near&&!phoneOpen&&why==='done')openMenu('That\'s us stood down',bits);else note('Mountain rescue','Off duty: '+starTxt(R.q)+', '+R.n+' home, £'+R.pay);},
  quit(T){note('Mountain rescue','Old Seppi has fetched '+T.c.w+' on the piste machine');return{q:12,pay:5};},
  hold(T){const S=SHF.on,C=MR.C;return !!C&&C.i===T.i&&(C.st>0||T.k===4&&C.s>0||T.k===3)&&C.st<4&&S.t-S.born[T.i]-T.wait<260;},
  fresh(T){mrRadio();setWay(T.way);tell('hedda',[T.c.call.replace(/^"|"$/g,'')]);toast('On the radio',T.c.w+': '+MRK(T).name.toLowerCase());mrBoard();if(!coopGuest()&&T.k<2&&T.a>4.6&&W.rainT<.3){W.rainT=.65;W.wxTimer=130;}
    if(T.k===0&&FX.night.value>.3)AMB.later.push([6,()=>mrSay('Hedda','"Mind yourself, it\'s getting dark. The light\'s on your helmet."')]);},
  mateDid(T,r,name){const C=MR.C;if(C&&C.i===T.i){C.st=4;if(mrOn()&&(C.hold===SHF.on.slot||C.brk===SHF.on.slot))Object.assign(SKT,MR_SKT);C.hold=C.brk=-1;if(SHF.work)leaveWork();}if(!r.lost)note('Mountain rescue',name+' brought '+T.c.w+' home: '+starTxt(r.q));mrBoard();},
  out(){return MR.C?mrPack(MR.C)+c1(MR.onF?1+MR.brake*89:0):0;},heard(s,str){if(!str||str.length<19)return;{const f=d1(str,18);s.mrF=f>0;s.mrB=f?(f-1)/89:0;}const o=mrUnpack(str),C=MR.C;if(!o)return;o.brk=C&&C.i===o.i?C.brk:-1;
    /* things only ever get further on: whatever else was going on at the same moment, that stands */
    if(C&&o.i===C.i&&o.st>C.st&&o.st<4&&(o.v<C.v||o.v===C.v&&o.by>=C.by)){C.st=o.st;C.s=o.s;C.p=0;if(o.st===3)C.cup=1;C.v++;shiftDirty();return;}if(C&&(o.i<C.i||o.i===C.i&&(o.v<C.v||o.v===C.v&&o.by>=C.by)))return;const me=mrOn();if(me&&C&&C.hold===me.slot&&o.i===C.i&&o.hold!==me.slot&&o.hold>=0)Object.assign(SKT,MR_SKT);
    /* I know best where the sledge is while I've got it, and how much cocoa */
    if(me&&C&&o.i===C.i&&C.hold===me.slot&&o.hold===me.slot){o.cup=C.cup;o.x=C.x;o.z=C.z;o.yaw=C.yaw;}if(!C||C.i!==o.i){MR.off=null;MR.hop=0;}MR.C=o;},
  mateHands(m,s){const F=MR.fr,T=mrT();if(!T||s.hands.id!=='R')return null;const G=mrFrame(T.p.x,T.p.y,T.p.z,T.p.yaw),p=(u,h,w)=>{const[a,b]=toWorld(G,.62-w,-.35-u),dx=a-m.fx,dz=b-m.fz,q=m.fyaw;void F;return[dx*Math.cos(q)-dz*Math.sin(q),h,dx*Math.sin(q)+dz*Math.cos(q)];};/* down on one knee: they're lying on the ground */
    const c=m.walk,H=[p(s.hands.u-.2,.42,Math.max(.15,s.hands.w-.05)),p(s.hands.u,.40,Math.max(.12,s.hands.w))];c.onFoot=true;c.tm=undefined;courierTrunk(c,0,.52,.10,.74,.08*Math.sign(s.hands.u),0);
    c.an[0].set(-.14,.10,-.20);c.an[1].set(.14,.15,.30);c.boot[0].rotation.set(0,.10,0,'YXZ');c.boot[1].rotation.set(-.55,-.14,0,'YXZ');for(const i of[0,1]){c.wr[i].set(...H[i]);c.mitt[i].visible=true;_mrP.set((i?1:-1)*.8,-.35,.4);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0]*1.1,ARM[1]*1.1,_mrP,c.j));}courierLegs(c,.35);return null;},
  board:mrBoard,place(add,way){add('rescue','Edelfirn mountain rescue',MRP.x,MRP.z,MRP.way);}});
