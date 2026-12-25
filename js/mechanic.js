/* ================= in the workshop: Larch Cross Garage and Varnholt Garage =================
   A shift as a mechanic (shift.js). MEK[] has what's different about the two. Both rooms are the ordinary garage from buildings.js: the ramps,
   the counter and the walls stay where they are, and this uses both ramps for bikes and the middle of the floor for the odd car.
   The job card says what's wrong and what to do about it. One thing glows at a time: point at it, the right tool's in your hand, and you hold
   the button, click, or hold and let go in the green. Nothing can be broken or done wrong. When the last thing's ticked it goes home by itself.

   In this file, in order: the two garages, what's wrong and how it's mended, a vehicle, the bike, the workshop, the work, drawing it, and the job itself.

   Every vehicle has a space of its own: x towards its back wheel, y up from whatever it's standing on, z towards you. You always work on its left.
   While you're at it, SHF.work.cu and cw are where your hand is in x and y, and MEV says what there is to look at and from where.
   A vehicle's whole state is how many things have been done to it (o.st) and how far along the next one is (o.p, 0 to 1). What it looks like is
   worked out from those two (meN), so that's all that has to be sent. */

/* ---------- the two garages ---------- */
const MEK=[
 {id:'mechanic',nv:0,place:'Larch Cross',shell:'Larch Cross Garage',cook:'Dot',pal:'dot',ex:[0x2a4468,0xd8b23a],
  boss:{kind:'staff',top:0x2a4468,leg:0x2a4468,hair:0x8e8a86,skin:.16,size:.96,va:{x:4,y:2,z:65,w:1.02,s:.97}},
  hello:['"Mind the oil. And the other oil."','"If it moves and it shouldn\'t, tape. If it doesn\'t and it should, hammer. That\'s the trade."','"Kettle\'s behind the tyres. Milk\'s behind the kettle. Don\'t ask what\'s behind the milk."'],
  start:'"Do the bit that glows. Then the next bit that glows. That\'s the course."',end:['"Everything\'s got the right number of wheels. I\'ll take that."','"I\'d let you near my own bike. Not on it. Near it."','"Not one of them\'s come back yet. Give it a week."'],poor:['"Well, they all left. Some of them under their own steam."','"I\'ve got a bag of bolts here that belong to somebody."'],
  text:['Afternoon. Dot at Larch Cross Garage. Maud says you know one end of a bike from the other.','My lad\'s done his back in reaching for a biscuit. Seven minutes on the spanners, cash in hand. Bring your mate if you like, two on a spanner\'s twice as quick.','Do ten good ones and I\'ll knock something off when it\'s your own bike on the ramp.'],lads:[['Dot',164],['The lad, before his back',121],['A cousin',19]]},
 {id:'mechanic-nv',nv:1,place:'Varnholt',shell:'Varnholt Garage',cook:'Ruedi',pal:'ruedi',ex:[0x4a5a3a,0x8a2436],
  boss:{kind:'staff',top:0x4a5a3a,leg:0x33392c,hair:0xc9c4bd,skin:.10,size:1.0,va:{x:1,y:1,z:66,w:1.08,s:1.01}},
  hello:['"Tools go back where they live. They have families."','"Here we say: tight is tight, and too tight is broken."','"Cold bikes tell lies. Let it warm up, then ask again."'],
  start:'"What glows, you mend. When nothing glows, it is mended."',end:['"Clean, tight, finished. Good."','"The mountain will test it. I think it will hold."','"You may use my good spanner next time."'],poor:['"On Monday we practise with one bolt."','"The bikes were very brave."'],
  text:['Good day. Ruedi, Varnholt Garage. I hear you have hands.','The cold breaks everything and there is one of me. Seven minutes in the workshop, paid in cash. Two people is better. Twice the hands, nobody talks.','Ten good jobs and I make a better price when your own bike comes in.'],lads:[['Ruedi',171],['Ruedi\'s father',158],['A tourist with a spanner',14]]}];
const ME_FOLK=[['Mr Fenn','Nesta','Hamish','Kofi','Old Terry','Wren','Callum','Ada','Ravi','Big Alan','The Vicar','Skipper Nan','A learner','Dr Okafor'],['Liesl','Anton','Greta','Matthias','The Postman','Klara','Emil','Benno','Herr Pohl','Dr Lang','The Bobsleigh Aunt','A lost courier']];
/* what's wrong, and what they say about it. good is what they say when it's mended.
   f: pu puncture, sl slack chain, dr dry chain, br brakes, bu bulb, ba battery, oi oil, ra something daft rattling */
const ME_FAULT={
 pu:{n:'Flat tyre',say:['It\'s gone all wobbly, like a pudding','It\'s slower than it was, and there\'s a hiss. I thought it was me','It was fine when I went to bed'],good:['"Firm as a handshake. Thank you."','"It rolls! I\'d forgotten it did that."']},
 sl:{n:'Slack chain',say:['There\'s a slapping noise. My neighbour\'s complained','It lurches. I open the throttle and it thinks about it','Something down there is hitting something else down there'],good:['"No slapping! The neighbour will have nothing to live for."','"It goes when I ask it to. Marvellous."']},
 dr:{n:'Dry, squeaky chain',say:['It squeaks. I\'ve been greeting mice','It sounds like a gate. I don\'t own a gate','I can hear it over the radio, and I like the radio'],good:['"Silent! I\'ve got to talk to myself now."','"The mice will be heartbroken."']},
 br:{n:'Worn front brake',say:['It stops. Eventually. In the next village, usually','The lever comes all the way back to say hello','There\'s a scraping noise when I\'m trying not to die'],good:['"It STOPPED. I nearly didn\'t. Wonderful."','"I can brake now! I\'ve so much to brake for."']},
 bu:{n:'Dead headlamp',say:['It\'s dark. Not generally. Just in front of me','People flash their lights at me. I thought they were being friendly','I\'ve been following a moth, for the glow'],good:['"I can see! There\'s so much out there!"','"The moth and I both thank you."']},
 ba:{n:'Flat battery',say:['It just clicks at me. Like a disappointed aunt','It\'s dead. Utterly dead. I\'ve said a few words','I pressed the button and it sighed'],good:['"It started first time! I screamed!"','"It lives! Cancel the flowers."']},
 oi:{n:'Old, dirty oil',say:['It\'s drinking oil and it smells like toast','There\'s a light on. A little red teapot','It sounds like it\'s chewing something'],good:['"It\'s purring. It\'s never purred. I didn\'t know it could."','"The little teapot\'s gone out!"']},
 own:{n:'Doing it yourself'},
 ra:{n:'Mystery rattle',say:['There\'s a rattle. It stops when I stop. It knows','Something\'s loose. My husband says it\'s me','It rattles on the left, unless I\'m turning right, when it rattles on the left'],good:['"THAT\'S where that went!"','"I\'ve been blaming the exhaust for eleven years."']}};
/* and what the rattle turns out to be: what it is, what it looks like, what they say about it */
const ME_DAFT=[[['a rubber duck','duck','"Admiral! I thought we\'d lost you at Saltby!"'],['somebody\'s false teeth','teeth','"Those are my husband\'s. He\'s had soup since March."'],['a teaspoon','spoon','"I accused my SISTER of taking that."'],['an egg timer, still going','egg','"So THAT\'S what the ticking was. I\'d called the police."'],['half a sausage roll, not recent','roll','"Oh, brilliant. I\'ll have that later."']],
 [['a cow bell','bell','"Resi\'s bell! She will be so pleased. She\'s a cow."'],['a winter\'s worth of walnuts','nuts','"There is a very angry squirrel in my garage. Now I understand."'],['a teaspoon from a mountain hut','spoon','"We do not speak of this."'],['somebody\'s false teeth','teeth','"Grandfather! He told us they were stolen by a marmot."'],['a rubber duck in a woolly hat','duck','"Klaus! Klaus is alive!"']]];

/* ---------- how each thing's mended ----------
   s: the lines on the card. acts: what you do, one after another, k saying which line each belongs to.
   v where you look from, x y z where it glows, g what you do: hold, click, band (hold, and let go between b[0] and b[1]) or tap; s how long it takes to hold;
   t what's in your hand; h what changes as you hold, c what changes once it's done and a how long that takes; say what the line at the bottom says.
   What h and c change: how far out each bolt is, nl nail (0 in, .5 out, 1 plugged) pr pressure, sk slack, lu oil on the chain, cb caliper off, pd bl bt pads,
   bulb and battery (0 old, .5 none, 1 new), lp lamp open, pa side panel off, pn pan under, od old oil, ol how much oil, wa wheel turned, lit light on, fa the daft thing's fallen, got you've got it */
const ME_BOLT={ax:{v:'ch',s:24,x:.72,y:.33,z:.135},aj:{v:'ch',s:10,x:.835,y:.33,z:.115},c1:{v:'ca',s:14,x:-.578,y:.440,z:.128},c2:{v:'ca',s:14,x:-.560,y:.330,z:.128},tn:{v:'ba',s:10,x:.150,y:.668,z:.150},tp:{v:'ba',s:10,x:.290,y:.668,z:.150},su:{v:'en',s:17,x:-.03,y:.172,z:.115},sc:{v:'la',s:0,x:-.690,y:.945,z:.112}};
const ME_WA=.855;   /* how the wheels stand to start with: the valve's where you can see it */
const ME_N0={nl:1,pr:1,sk:.45,lu:.75,cb:0,pd:1,bl:1,lp:0,pa:0,bt:1,pn:0,od:0,ol:.75,wa:ME_WA,lit:0,fa:1,got:1,...Object.fromEntries(Object.keys(ME_BOLT).map(k=>[k,0]))};
const ME_BAD={pu:{nl:0,pr:.22},sl:{sk:1.12},dr:{lu:.04,sk:.52},br:{pd:0},bu:{bl:0},ba:{bt:0},oi:{od:1,ol:.42},ra:{fa:0,got:0}};
const ME_KNOCK={la:['ca',-.66,.90],ba:['ba',.22,.60],se:['se',.40,.86],ex:['ex',.80,.69],en:['en',-.08,.31],bo:['bo',-1.18,.80],do:['do',.05,.62],bu:['bu',1.28,.62]};
function meActs(T){const A=[],U=(k,b,s)=>({k,g:'hold',b_:b,v:ME_BOLT[b].v,x:ME_BOLT[b].x,y:ME_BOLT[b].y,z:ME_BOLT[b].z,t:ME_BOLT[b].s?'s'+ME_BOLT[b].s:'sd',s:s||2,dir:1,h:{[b]:[0,1]},say:'Hold to undo',snd:'tool-tray'}),D=(k,b,s)=>({...U(k,b,s),dir:-1,h:{[b]:[1,0]},say:'Hold to do up',snd:'wrench-tight'}),
  C=(k,v,x,y,c,say,o)=>({k,v,x,y,g:'click',c,say:'Click: '+say,snd:'part-click',a:.45,...o}),S=(k,w,w0,car)=>C(k,w?'rw':'fw',car?(w?1.45:-1.47):w?.94:-.94,car?.50:.53,{wa:[w0,w0+4.5]},'spin it',{a:2,spin:1,snd:'chain-spin'}),go=k=>C(k,'lv',-.405,1.062,{},'start it',{r:[-.405,1.056,-.245],a:.3});
  const w=T.w,V=w?'rw':'fw',cx=T.car?(w?1.26:-1.28):w?.72:-.72,cy=T.car?.31:.33,rr=cy-.012,a=T.nail,z=T.car?.93:.05,vr=T.car?.150:.208,va=2.1+ME_WA*4.18879;
  return({pu:()=>({s:['Take the nail out','Plug the hole','Pump it up','Give it a spin'],acts:[{k:0,v:V,x:cx+Math.cos(a)*rr,y:cy+Math.sin(a)*rr-.02,z,g:'hold',t:'pl',s:2.4,h:{nl:[0,.499]},c:{nl:[.5,.5]},a:.2,say:'Hold to pull',snd:'tool-tray',pop:1},C(1,V,cx+Math.cos(a)*rr,cy+Math.sin(a)*rr-.02,{nl:[.5,1]},'plug it',{t:'plug',z}),{k:2,v:V,x:cx+Math.cos(va)*vr,y:cy+Math.sin(va)*vr,z,g:'band',b:[.52,.84],t:'pm',s:6.5,h:{pr:[.2,1.4]},say:'Hold for air',snd:'part-click'},S(3,w,ME_WA,T.car)]}),
   sl:()=>({s:['Loosen the wheel nut','Wind the chain tight','Nut back tight','Give it a spin'],acts:[{...U(0,'ax',2.6),h:{ax:[0,.3]}},{...D(1,'aj',4),h:{sk:[1.12,.45]},say:'Hold to tighten'},{...D(2,'ax',2.6),h:{ax:[.3,0]}},S(3,1,ME_WA)]}),
   dr:()=>({s:['Wipe the muck off','Oil it','Give it a spin'],acts:[{k:0,v:'ch',x:.48,y:.405,g:'hold',t:'rg',s:3.6,h:{},say:'Hold to wipe',snd:'part-click'},{k:1,v:'ch',x:.48,y:.405,g:'hold',t:'oc',s:5.5,h:{lu:[.04,.8],wa:[ME_WA,ME_WA-1.5]},say:'Hold to oil it',snd:'part-click'},S(2,1,ME_WA-1.5)]}),
   br:()=>({s:['Undo the two bolts','Swap the pads','Bolt it back on','Squeeze the brake'],acts:[U(0,'c1'),U(0,'c2'),C(1,'ca',-.575,.39,{cb:[0,1]},'lift it off'),C(1,'ca',-.425,.305,{pd:[0,.5]},'old pads out'),C(1,'ca',-.425,.305,{pd:[.5,1]},'new pads',{t:'pads'}),C(2,'ca',-.425,.305,{cb:[1,0]},'put it back'),D(2,'c1'),D(2,'c2'),{k:3,v:'lv',x:-.468,y:1.087,z:.30,g:'hold',s:3,h:{},lever:1,r:[-.468,1.085,-.300],say:'Hold to squeeze',snd:'part-click'}]}),
   bu:()=>({s:['Undo the screw','Swap the bulb','Close it up','Light on'],acts:[U(0,'sc'),C(1,'la',-.655,.90,{lp:[0,1]},'open it'),C(1,'la',-.595,.90,{bl:[0,.5]},'old bulb out',{z:.2}),C(1,'la',-.595,.90,{bl:[.5,1]},'new bulb',{t:'bulb',z:.2}),C(2,'la',-.595,.90,{lp:[1,0]},'shut it',{z:.2}),D(2,'sc'),C(3,'lv',-.44,1.108,{lit:[1,1]},'light on',{r:[-.44,1.120,-.215],a:.3})]}),
   ba:()=>({s:['Panel off','Old battery out','New battery in','Start it up'],acts:[C(0,'ba',.22,.60,{pa:[0,1]},'panel off'),U(1,'tn',1.6),U(1,'tp',1.6),C(1,'ba',.22,.58,{bt:[0,.5]},'lift it out'),C(2,'ba',.22,.58,{bt:[.5,1]},'new battery',{t:'bat'}),D(2,'tn',1.6),D(2,'tp',1.6),C(3,'ba',.045,.52,{pa:[1,0]},'panel on',{z:.2}),go(3)]}),
   oi:()=>({s:['Let the old oil out','Plug back in','Fresh oil, to the green','Start it up'],acts:[C(0,'en',-.03,.05,{pn:[0,1]},'pan under'),{...U(0,'su',2.5),c:{od:[1,0],ol:[.42,0]},a:2.2},D(1,'su',2.5),C(1,'en',-.03,.05,{pn:[1,0]},'pan away'),{k:2,v:'of',x:.10,y:.475,z:.10,g:'band',b:[.44,.74],t:'oil',s:6.5,h:{ol:[0,1.3]},say:'Hold to pour',snd:'part-click'},go(3)]}),
   ra:()=>({s:['Knock it loose','Pick it up','Shake it to make sure'],acts:[{k:0,v:'all',g:'tap',spots:T.spots.map(k=>ME_KNOCK[k].slice(1)),x:0,y:.6,say:'Click: knock on it',c:{fa:[0,1]},a:1.1,snd:'tool-tray'},C(1,'it',0,.03,{got:[0,1]},'pick it up',{z:.28+(T.car?.9:0),a:2.2}),{k:2,v:'all',x:T.car?-.1:.0,y:T.car?.75:.80,g:'hold',s:2.6,shake:1,h:{},say:'Hold to shake',snd:'part-click'}]})})[T.f]();}
const meTitle=T=>T.f==='pu'?'Flat '+(T.w?'back':'front')+' tyre':ME_FAULT[T.f].n;

/* a ticket. f what's wrong; daft and spots for a rattle, and how many knocks it takes; w which wheel (0 front, 1 back); car */
function meTicket(K,i,r){const pk=a=>a[Math.floor(r()*a.length)%a.length],T={seed:r(),who:pk(ME_FOLK[K.nv]),car:0,w:r()<.5?0:1,paint:Math.floor(r()*8)};
  T.f=i===0?pk(['pu','bu']):i===1?pk(['sl','dr']):i===2?pk(['ra','oi']):null;if(!T.f){const L=['br','ba','ra','oi','sl','bu','pu','dr'],k=Math.floor(r()*2);T.f=L[(i*3+k)%8];}
  if(i%5===4){T.car=1;T.f=r()<.55?'pu':'ra';}T.say=pk(ME_FAULT[T.f].say);T.daft=Math.floor(r()*5);T.taps=r()<.5?2:3;T.spots=T.car?['bo','do','bu']:['la','ba','se','ex','en'];while(T.spots.length>3)T.spots.splice(Math.floor(r()*T.spots.length),1);
  T.wait=i<2?270:240;T.nail=-.12-r()*.45;Object.assign(T,meActs(T));T.par=T.acts.reduce((q,a)=>q+(a.s||0)+(a.a||.2)+1.5,4);return T;}

/* ---------- a vehicle ---------- */
/* st how many things have been done, p how far along the next is, ms what's been lost by missing the green, on when somebody started (tenths of a second),
   m which places have been knocked on, and which was last */
const meNew=(id,T)=>({id,v:0,by:0,tk:T.i,pl:'i',since:0,st:0,p:0,ms:0,on:0,m:0});
const mePack=o=>o.id+c2(o.v)+c1(o.by)+c1(o.tk)+o.pl+c2(o.since*10)+c1(o.st)+c1(o.p*90)+c1(o.ms)+c2(o.on)+c1(o.m);
function meUnpack(s){if(!/^v[012]/.test(s)||s.length<15)return null;return{id:s.slice(0,2),v:d2(s,2),by:d1(s,4),tk:d1(s,5),pl:s[6]==='x'?'x':s[6]==='o'?'o':'i',since:d2(s,7)/10,st:d1(s,9),p:d1(s,10)/90,ms:d1(s,11),on:d2(s,12),m:d1(s,14)};}
/* what it all looks like just now. The last thing done is still settling, for as long as its `a` */
function meN(o,T,V){const n=V.n||(V.n={}),A=T.acts;Object.assign(n,ME_N0,ME_BAD[T.f]);
  for(let j=0;j<=o.st&&j<A.length;j++){const a=A[j];if(j===o.st){for(const k in a.h)n[k]=lerp(a.h[k][0],a.h[k][1],V.p);break;}
    const l=a.b?(a.b[0]+a.b[1])/2:1,u=j===o.st-1?clamp(V.t/(a.a||.2),0,1):1,e=a.spin?1-Math.pow(1-u,3):u*u*(3-2*u);for(const k in a.h)n[k]=lerp(a.h[k][0],a.h[k][1],l);for(const k in a.c)n[k]=lerp(a.c[k][0],a.c[k][1],e);}return n;}

/* what there is to look at: the middle of it, how close you get, and how far either way your hand can go. bike and car, or one of them */
const MEV={all:{x:.02,y:.52,d:1.85,h:.30,fov:47,u:[-.98,1.0],w:[-.08,1.18]},
 fw:{x:-.72,y:.33,d:1.05,h:.16,fov:44,u:[-1.20,-.24],w:[-.05,.72]},rw:{x:.76,y:.33,d:1.05,h:.16,fov:44,u:[.28,1.24],w:[-.05,.72]},
 ca:{x:-.585,y:.40,d:.72,h:.16,fov:42,u:[-.85,-.32],w:[.16,.62]},la:{x:-.70,y:.90,d:.70,h:.16,fov:42,u:[-.95,-.45],w:[.68,1.10]},
 lv:{x:-.44,y:1.05,d:.70,h:.26,fov:42,u:[-.70,-.18],w:[.82,1.26]},en:{x:-.02,y:.235,d:.86,h:.12,fov:44,u:[-.36,.34],w:[-.02,.60]},
 ba:{x:.22,y:.60,d:.68,h:.18,fov:42,u:[-.04,.48],w:[.38,.82]},ch:{x:.66,y:.33,d:.84,h:.16,fov:42,u:[.20,1.04],w:[.08,.58]},of:{x:.06,y:.38,d:.84,h:.16,fov:42,u:[-.24,.40],w:[.16,.66]},it:{x:0,y:.14,d:.80,h:.34,fov:42,u:[-.36,.36],w:[-.02,.44]}};
const ME_VK=Object.keys(MEV);
const MEVC={all:{x:-.05,y:.72,d:3.0,h:.55,fov:48,u:[-1.9,1.9],w:[-.1,1.35]},fw:{x:-1.28,y:.31,d:1.10,h:.20,fov:44,u:[-1.74,-.82],w:[-.05,.70]},rw:{x:1.26,y:.31,d:1.10,h:.20,fov:44,u:[.80,1.72],w:[-.05,.70]},it:{x:0,y:.16,d:.95,h:.40,fov:42,u:[-.36,.36],w:[-.02,.44]}};
const meCar=o=>o.id==='v2',ME_ZP=o=>meCar(o)?.90:0,meV=(o,k)=>{const q=meCar(o)?MEVC:MEV;return q[k]||q.all;};

/* ---------- how it went. Quick is good, and so is the green, but nobody goes home with less than 60 ---------- */
function meScore(K,o,T,S){const took=o.on?Math.max(0,S.t-o.on/10):0,q=Math.round(clamp(100-clamp((took-T.par)/(T.par*2),0,1)*28-Math.min(16,o.ms),60,100)),L=ME_FAULT[T.f].good;
  return{q,say:T.f==='ra'?ME_DAFT[K.nv][T.daft][2]:S.t-S.born[T.i]>T.wait*.9?'"Well worth the wait. I\'ve read all your calendars."':L[Math.floor(T.seed*997)%L.length]};}
const mePay=q=>4+q*.06,meTip=q=>q>=90?3:q>=76?2:1;
/* once you've got the hang of it, any garage takes a bit off. garage.js asks */
let _meSk={n:0};try{_meSk=Object.assign(_meSk,JSON.parse(localStorage.getItem('lm-spanner')||'{}'));}catch(_){}
const ME_NEED=10;function mePerk(){return _meSk.n>=ME_NEED?.75:1;}
function meLearn(K,q){if(q<70)return;_meSk.n=Math.min(999,num(_meSk.n,0,999,0)+1);try{localStorage.setItem('lm-spanner',JSON.stringify(_meSk));}catch(_){}if(_meSk.n===ME_NEED)tell(K.pal,[K.nv?'Ten good jobs. You understand what you are paying for now, so you pay less. A quarter off repairs, here and in Aldmoor. Tell nobody.':'That\'s ten good jobs you\'ve done. You know what the work\'s worth now, so I\'m knocking a quarter off your repairs. Any garage, both sides of the border. I\'ve rung round.']);}

/* ---------- what it all looks like ---------- */
const ME_R=.33,ME_FA=[-.72,.33],ME_RA=[.72,.33],ME_SP0=[.02,.345,.046],ME_SP1=[.72,.33,.082],ME_CZ=.112,ME_PAINT=[0x8a2a24,0x24506b,0x2f5f48,0xd8a23a,0x1c1d22,0xe6dcc0,0x5b4a6e,0xb8562a];
let _meG=null;function meGeos(){if(_meG)return _meG;const G=_meG={},A=0xb8bec4,DK=0x24262b,BL=0x141519,CH=0xd4dade;
  const wheel=(p,R,back,car)=>{const tr=car?.085:.062,rr=R-tr;p.geo(new THREE.TorusGeometry(rr,tr,14,48),(C,x,y,z)=>{const d=Math.hypot(x,y),a=Math.atan2(y,x);C.set(BL).multiplyScalar(d>rr+tr*.55&&Math.abs(Math.sin(a*26+(z>0?.7:0)))<.30?.45:1.15);},car?new THREE.Matrix4().makeScale(1,1,1.15):undefined);
    p.geo(new THREE.TorusGeometry(rr-tr*.86,.014,8,44),A);if(car){p.geo(new THREE.CylinderGeometry(rr-tr*.8,rr-tr*.8,.02,36).rotateX(Math.PI/2),0x55595e,new THREE.Matrix4().setPosition(0,0,.03));for(let k=0;k<5;k++){const a=k*1.2566+.3,c=Math.cos(a),q=Math.sin(a);p.tube([c*.03,q*.03,.055],[c*(rr-tr*.8),q*(rr-tr*.8),.045],.030,.022,8,0xc8ccd0);}p.tube([0,0,.04],[0,0,.075],.048,.040,22,0xc8ccd0,true);for(let k=0;k<4;k++){const a=k*1.5708+.6;p.tube([Math.cos(a)*.062,Math.sin(a)*.062,.05],[Math.cos(a)*.062,Math.sin(a)*.062,.072],.010,.010,6,0x8a9096,true);}return;}
    for(let k=0;k<28;k++){const a=k/28*6.28319,b=a+(k%2?.42:-.42),z=(k%4<2?1:-1)*.030;p.tube([Math.cos(a)*.040,Math.sin(a)*.040,z],[Math.cos(b)*(rr-tr*.86),Math.sin(b)*(rr-tr*.86),0],.0021,.0021,4,CH);}
    p.tube([0,0,-.055],[0,0,.055],.040,.040,22,A);for(const z of[-.045,.045])p.tube([0,0,z-.004],[0,0,z+.004],.050,.050,22,A);p.tube([0,0,.055],[0,0,.056],.040,.012,22,0x8a9096,true);
    if(!back){for(const z of[.078]){const r0=.098,r1=.150;p.geo(new THREE.RingGeometry(r0,r1,48),0xc4cace,new THREE.Matrix4().setPosition(0,0,z+.0025));p.geo(new THREE.RingGeometry(r0,r1,48),0xb0b6ba,new THREE.Matrix4().setPosition(0,0,z-.0025));for(let k=0;k<30;k++){const a=k*.2094,r=k%2?.112:.136;p.tube([Math.cos(a)*r,Math.sin(a)*r,z+.0026],[Math.cos(a)*r,Math.sin(a)*r,z+.0030],.0045,.0045,8,0x3a3d42,true);}for(let k=0;k<5;k++){const a=k*1.2566;p.tube([Math.cos(a)*.035,Math.sin(a)*.035,.06],[Math.cos(a+.25)*.104,Math.sin(a+.25)*.104,z],.009,.007,7,DK);}}}
    else{const r=ME_SP1[2];p.geo(new THREE.RingGeometry(.044,r,44),0x9aa0a6,new THREE.Matrix4().setPosition(0,0,ME_CZ));for(let k=0;k<36;k++){const a=k/36*6.283;p.cbox(Math.cos(a)*(r+.002),Math.sin(a)*(r+.002),ME_CZ,.007,.007,.005,0x8a9096,true);}for(let k=0;k<6;k++){const a=k*1.047;p.tube([Math.cos(a)*.060,Math.sin(a)*.060,ME_CZ+.001],[Math.cos(a)*.060,Math.sin(a)*.060,ME_CZ+.0015],.010,.010,12,0x2a2c30,true);}p.tube([0,0,.05],[0,0,ME_CZ],.044,.044,20,A);}
    /* the valve */{const a=2.1;p.tube([Math.cos(a)*(rr-tr*.9),Math.sin(a)*(rr-tr*.9),.012],[Math.cos(a)*(rr-tr*1.7),Math.sin(a)*(rr-tr*1.7),.030],.0048,.0042,8,0xc9a24a);p.tube([Math.cos(a)*(rr-tr*1.7),Math.sin(a)*(rr-tr*1.7),.030],[Math.cos(a)*(rr-tr*1.95),Math.sin(a)*(rr-tr*1.95),.034],.0062,.0062,8,0x1c1d20,true);}};
  G.wf=wkGeo(p=>wheel(p,ME_R,0));G.wr=wkGeo(p=>wheel(p,ME_R,1));G.wc=wkGeo(p=>wheel(p,.31,0,1));
  /* paint: tank, mudguards, side panel, headlamp shell. White here, coloured in for each customer */
  const W0=0xffffff,tk=(p)=>{const N=26,M=14,R=[];for(let j=0;j<=M;j++){const t=j/M,x=lerp(-.40,.10,t),h=.150*Math.pow(Math.sin(Math.PI*Math.pow(lerp(.06,1,t),.78)),.55)*(1-.34*t),w=.135*Math.pow(Math.sin(Math.PI*Math.pow(lerp(.05,.97,t),.72)),.6)*(1-.25*t),r=[];for(let i=0;i<=N;i++){const a=i/N*6.28319,c=Math.cos(a),s=Math.sin(a);r.push([x,.800+h*(s>0?s:s*.42)+(t<.2?.02*(1-t*5):0),w*Math.sign(c)*Math.pow(Math.abs(c),.75)]);}R.push(r);}pkSheet({v:(x,y,z,a,b,c)=>p.v(x,y,z,a,b,c,new THREE.Color(W0)),get k(){return p.k;},i:p.i,tone(){}},R,0);
    for(const e of[0,M]){const r=R[e],k=p.k,c=new THREE.Color(W0);p.v(r[0][0],.80,0,e?1:-1,0,0,c);for(const q of r)p.v(q[0],q[1],q[2],e?1:-1,0,0,c);for(let i=0;i<N;i++)p.i.push(k,k+1+i,k+2+i);}};
  const guard=(p,cx,cy,R,a0,a1,w)=>{const n=20,Q=(a,u,o)=>[cx+Math.cos(a)*(R+o-.018*u*u),cy+Math.sin(a)*(R+o-.018*u*u),u*w];for(let i=0;i<n;i++)for(let j=-3;j<3;j++){const a=lerp(a0,a1,i/n),b=lerp(a0,a1,(i+1)/n);p.quad(Q(a,j/3,0),Q(b,j/3,0),Q(b,(j+1)/3,0),Q(a,(j+1)/3,0),W0);}};
  G.paint=wkGeo(p=>{tk(p);guard(p,...ME_FA,.366,.75,2.75,.062);guard(p,...ME_RA,.375,.35,2.35,.070);p.geo(new THREE.SphereGeometry(.098,24,14,0,6.2832,0,Math.PI*.5),W0,new THREE.Matrix4().makeRotationZ(-Math.PI/2).multiply(new THREE.Matrix4().makeScale(1,1.15,1)).setPosition(-.676,.90,0));});
  G.panel=wkGeo(p=>{const o=[[-.115,-.080],[.105,-.095],[.125,.055],[.060,.105],[-.100,.100],[-.125,.02]],n=o.length;for(let i=0;i<n;i++){const a=o[i],b=o[(i+1)%n];p.tri([0,0,.016],[a[0]*.9,a[1]*.9,.012],[b[0]*.9,b[1]*.9,.012],W0);p.quad([a[0],a[1],0],[b[0],b[1],0],[b[0]*.9,b[1]*.9,.012],[a[0]*.9,a[1]*.9,.012],W0);}});
  /* everything that never comes off */
  G.frame=wkGeo(p=>{const T=(a,b,r,c,q)=>p.tube(a,b,r,q||r,12,c===undefined?DK:c),J=(x,y,z,r,c)=>p.geo(new THREE.SphereGeometry(r,12,9),c===undefined?DK:c,new THREE.Matrix4().setPosition(x,y,z));
    /* frame, swinging arm, dampers */
    T([-.50,1.0,0],[-.45,.82,0],.034);T([-.47,.92,0],[.12,.76,0],.022);for(const s of[-1,1]){T([-.46,.86,0],[-.30,.20,s*.09],.017);T([-.30,.20,s*.09],[.14,.18,s*.09],.017);J(-.30,.20,s*.09,.017);T([.14,.18,s*.09],[.10,.74,s*.085],.017);T([.10,.76,s*.08],[.86,.79,s*.09],.016);T([.13,.42,s*.09],[.66,.74,s*.095],.013);
      T([.12,.36,s*.095],[.80,.33,s*.095],.019);p.box(.66,.312,s*.095-.006,.86,.350,s*.095+.006,0x55595e,true);T([.60,.36,s*.115],[.52,.75,s*.115],.013,CH);T([.592,.40,s*.115],[.545,.63,s*.115],.026,0x3a3d42);for(let k=0;k<9;k++){const t=k/8;p.geo(new THREE.TorusGeometry(.026,.0042,6,16),CH,new THREE.Matrix4().makeRotationX(Math.PI/2).multiply(new THREE.Matrix4().makeRotationY(.20)).setPosition(lerp(.592,.545,t),lerp(.41,.62,t),s*.115));}}
    /* fork */
    for(const s of[-1,1]){T([-.715,.35,s*.100],[-.628,.62,s*.100],.024,A);T([-.628,.62,s*.100],[-.506,1.00,s*.100],.0165,CH);T([-.640,.585,s*.100],[-.622,.64,s*.100],.028,BL);p.tube([-.72,.33,s*.085],[-.72,.33,s*.125],.022,.022,16,A,true);}
    for(const[x,y]of[[-.505,1.0],[-.560,.835]])p.box(x-.040,y-.014,-.125,x+.045,y+.014,.125,A,true);T([-.72,.33,-.14],[-.72,.33,.14],.010,CH);
    /* engine: crankcase, covers, finned barrel, head */
    p.geo(new THREE.CylinderGeometry(.135,.135,.17,28).rotateX(Math.PI/2),A,new THREE.Matrix4().makeScale(1.35,.92,1).setPosition(-.04,.315,0));p.box(-.22,.18,-.075,.16,.30,.075,A,true);p.box(.02,.30,-.08,.18,.46,.08,A,true);
    for(const[x,y,r,z]of[[-.10,.315,.088,.100],[.085,.36,.052,.098]]){p.tube([x,y,.06],[x,y,z],r,r*.96,30,0xc4cacf);p.tube([x,y,z],[x,y,z+.008],r*.96,r*.70,30,0xd4dade,true);for(let k=0;k<6;k++){const a=k*1.047+.3;p.tube([x+Math.cos(a)*r*.86,y+Math.sin(a)*r*.86,z],[x+Math.cos(a)*r*.86,y+Math.sin(a)*r*.86,z+.007],.0052,.0052,8,0x6a7076,true);}}
    p.at(0,0,0,0);const B=(t,w,h,d,c)=>{const x=lerp(-.13,-.21,t),y=lerp(.42,.70,t);p.box(x-w/2,y,-d/2,x+w/2,y+h,d/2,c,true);};B(0,.13,.26,.12,0x8a9096);for(let k=0;k<9;k++)B(.02+k*.085,.190-(k>6?.02:0),.010,.190,A);B(.84,.150,.055,.13,0xc4cacf);p.m=null;p.tube([-.20,.70,.0],[-.20,.735,.0],.050,.040,18,0xc4cacf,true);p.tube([-.215,.665,.060],[-.235,.690,.110],.009,.007,8,0xf0ece2);
    /* carburettor, air box, exhaust going round the far side and up */
    p.tube([-.10,.62,0],[.02,.60,0],.030,.036,16,A);p.box(.02,.50,-.06,.13,.70,.06,DK,true);{const Q=[[-.26,.62,-.02],[-.36,.55,-.05],[-.36,.36,-.11],[-.24,.20,-.135],[.10,.20,-.140],[.36,.36,-.150],[.55,.58,-.150]];for(let i=1;i<Q.length;i++){T(Q[i-1],Q[i],.023,CH);J(...Q[i],.023,CH);}T([.55,.58,-.150],[1.00,.76,-.110],.036,0xc4cacf,.044);p.tube([1.00,.76,-.110],[1.035,.774,-.106],.044,.030,20,0x9aa0a6);T([1.02,.768,-.108],[1.055,.782,-.104],.024,0x55595e);p.tube([1.054,.7815,-.104],[1.0545,.7817,-.104],.021,.021,16,0x0a0a0c,true);}
    /* a spare silencer end where you can see it */
    T([.58,.62,.128],[.99,.745,.120],.034,0xc4cacf,.040);T([.40,.50,.100],[.58,.62,.128],.018,CH,.030);p.tube([.99,.745,.120],[1.020,.754,.119],.040,.028,20,0x9aa0a6);p.tube([1.0185,.7535,.119],[1.0190,.7537,.119],.024,.024,16,0x0a0a0c,true);
    /* the glass that shows the oil, the filler, the plug's boss, footrests, levers */
    p.tube([.045,.262,.075],[.045,.262,.110],.030,.028,24,0x8a9096);p.tube([.10,.44,.07],[.10,.475,.092],.024,.022,16,A);p.tube([-.03,.172,.060],[-.03,.172,.104],.026,.022,16,0x8a9096,true);for(const s of[-1,1])T([.10,.255,s*.09],[.10,.250,s*.235],.013,BL);p.tube([.02,.29,.098],[-.17,.255,.125],.0075,.0075,8,CH);T([-.17,.255,.115],[-.17,.255,.165],.010,BL);
    /* front sprocket, a cover behind the chain */
    p.geo(new THREE.CircleGeometry(ME_SP0[2],28),0x9aa0a6,new THREE.Matrix4().setPosition(ME_SP0[0],ME_SP0[1],ME_CZ));p.tube([ME_SP0[0],ME_SP0[1],.08],[ME_SP0[0],ME_SP0[1],ME_CZ+.008],.016,.016,14,0x6a7076,true);
    /* bars, grips, lever, switches, clocks */
    T([-.50,1.0,0],[-.47,1.075,0],.018,CH);for(const s of[-1,1]){T([-.47,1.075,0],[-.445,1.085,s*.12],.011,CH);T([-.445,1.085,s*.12],[-.400,1.075,s*.34],.011,CH);T([-.422,1.080,s*.235],[-.398,1.0745,s*.35],.0165,BL);p.tube([-.398,1.0745,s*.35],[-.396,1.074,s*.36],.018,.014,12,BL,true);p.box(-.462,1.062,s*.205-.020,-.415,1.102,s*.205+.020,DK,true);T([-.44,1.10,s*.17],[-.47,1.22,s*.20],.0045,CH);p.geo(new THREE.CylinderGeometry(.044,.044,.012,24).rotateZ(Math.PI/2),0x9fb0bc,new THREE.Matrix4().setPosition(-.470,1.25,s*.205));}
    for(const s of[-1,1]){p.tube([-.545,1.045,s*.052],[-.500,1.075,s*.052],.040,.042,22,CH);p.tube([-.500,1.075,s*.052],[-.499,1.0755,s*.052],.037,.037,22,0xf4f1e4,true);}
    /* tail lamp, plate, rack of the seat */
    p.box(.90,.70,-.05,.955,.755,.05,0x3a3d42,true);p.box(.955,.705,-.045,.968,.750,.045,0xb8241c,true);p.box(.955,.545,-.085,.962,.660,.085,0x3a3d42,true);T([.86,.77,0],[.955,.60,0],.010);
    /* tray for the battery */p.box(.10,.505,-.06,.34,.515,.135,0x55595e,true);T([-.12,.20,.09],[-.20,.045,.24],.012,DK);
  });
  G.seat=wkGeo(p=>{const o=[[-.02,.0,.075],[.04,.055,.098],[.30,.060,.112],[.52,.075,.115],[.66,.070,.100],[.70,.030,.080]];for(let i=1;i<o.length;i++){const a=o[i-1],b=o[i],F=(q,k)=>[[q[0],0,-q[2]],[q[0],q[1]*.75,-q[2]],[q[0],q[1],-q[2]*.72],[q[0],q[1]*1.04,0],[q[0],q[1],q[2]*.72],[q[0],q[1]*.75,q[2]],[q[0],0,q[2]]][k];for(let k=0;k<6;k++)p.quad(F(a,k+1),F(b,k+1),F(b,k),F(a,k),i%2?0x3a2a20:0x33241b);}p.quad([.70,0,-.08],[.70,.03,-.08],[.70,.03,.08],[.70,0,.08],0x33241b);for(const z of[-1,1])for(let i=1;i<o.length;i++)p.tube([o[i-1][0],.004,z*(o[i-1][2]+.002)],[o[i][0],.004,z*(o[i][2]+.002)],.004,.004,6,CH);p.box(0,-.012,-.07,.66,.0,.07,0x55595e,true);});
  G.lamp=wkGeo(p=>{p.geo(new THREE.CylinderGeometry(.099,.102,.026,34).rotateZ(Math.PI/2),CH,new THREE.Matrix4());p.geo(new THREE.CircleGeometry(.090,30).rotateY(-Math.PI/2),0xf4f6f0,new THREE.Matrix4().setPosition(-.0135,0,0));for(let k=-3;k<4;k++)p.box(-.0142,-.082,k*.022-.0008,-.0138,.082,k*.022+.0008,0xc8d4d8);p.geo(new THREE.SphereGeometry(.086,22,12,0,6.2832,0,Math.PI/2),0xc4cad0,new THREE.Matrix4().makeRotationZ(-Math.PI/2).multiply(new THREE.Matrix4().makeScale(1,.62,1)).setPosition(.010,0,0));p.geo(new THREE.CylinderGeometry(.026,.030,.014,22).rotateZ(Math.PI/2),0x3a3d42,new THREE.Matrix4().setPosition(.062,0,0));});
  G.bulb=wkGeo(p=>{p.tube([0,0,0],[.022,0,0],.013,.013,16,0xc9a24a);p.tube([.022,0,0],[.026,0,0],.013,.005,16,0x8a7030,true);p.tube([-.004,0,0],[0,0,0],.017,.017,16,0xc9a24a);p.geo(new THREE.SphereGeometry(.015,14,10),0xe8eef0,new THREE.Matrix4().makeScale(1.3,1,1).setPosition(-.018,0,0));});
  G.cal=wkGeo(p=>{p.box(-.036,-.052,-.030,.036,.056,-.012,0xb8362a,true);p.box(-.036,-.052,.012,.036,.056,.040,0xb8362a,true);p.box(.018,-.052,-.030,.040,.056,.040,0xa03024,true);for(const y of[-.028,.028])p.tube([-.004,y,.040],[-.004,y,.047],.018,.016,20,0xc84a3a,true);p.tube([-.022,.052,.022],[-.030,.076,.022],.006,.005,8,CH);p.tube([.030,.050,.018],[.052,.10,.022],.006,.006,8,BL);});
  G.pad=wkGeo(p=>{for(const s of[-1,1]){p.box(-.030,-.040,s*.0095-.0018,.016,.044,s*.0095+.0018,0x8a9096,true);}});G.lining=wkGeo(p=>{for(const s of[-1,1])p.box(-.027,-.036,s*.0075-(s>0?.0045:0),.013,.040,s*.0075+(s>0?0:.0045),0x4a3a30,true);});
  G.bat=wkGeo(p=>{p.box(-.095,0,-.055,.095,.128,.050,0x1c1e24,true);p.box(-.095,.100,-.055,.095,.130,.052,0x2a2d36,true);p.box(-.070,.030,.050,.070,.085,.0515,0xe8c83a);p.box(-.062,.052,.0515,.062,.064,.052,0x1c1e24);for(const s of[-1,1]){p.box(s*.070-.014,.130,-.0,s*.070+.014,.166,.044,0x9aa0a6,true);}p.box(-.082,.166,.010,-.058,.169,.036,0x202226);p.box(.058,.166,.010,.082,.169,.036,0xc42a1e);});
  G.leads=wkGeo(p=>{for(const[s,c]of[[-1,0x17181b],[1,0xc42a1e]]){const x=.22+s*.070;p.tube([x,.668,.128],[x,.668,.136],.013,.013,14,0xb8bec4);p.tube([x+s*.004,.680,.130],[x+s*.050,.745,.10],.0062,.0062,8,c);p.tube([x+s*.050,.745,.10],[x+s*.02,.77,.05],.0062,.0062,8,c);}});
  G.hex=wkGeo(p=>{p.geo(new THREE.CylinderGeometry(1,1,.9,6).rotateX(Math.PI/2),0xc4cacf,new THREE.Matrix4().setPosition(0,0,.45));p.geo(new THREE.CylinderGeometry(1.32,1.32,.22,20).rotateX(Math.PI/2),0x9aa0a6,new THREE.Matrix4().setPosition(0,0,.11));p.tube([0,0,.90],[0,0,.905],.55,.5,14,0x8a9096,true);p.tube([0,0,-2.6],[0,0,0],.48,.48,10,0x8a9096);});
  G.scr=wkGeo(p=>{p.tube([0,0,0],[0,0,.55],1,.85,18,0xc4cacf,true);p.box(-.75,-.14,.551,.75,.14,.56,0x202226);p.box(-.14,-.75,.551,.14,.75,.56,0x202226);p.tube([0,0,-3.2],[0,0,0],.45,.45,8,0x8a9096);});
  G.link=wkGeo(p=>{for(const z of[-.0048,.0048]){p.box(-.0092,-.0040,z-.0011,.0092,.0040,z+.0011,0x9a9ea2,true);for(const s of[-1,1])p.tube([s*.0078,0,z-.0012],[s*.0078,0,z+.0012],.0054,.0054,8,0xa8acb0,true);}p.tube([.0078,0,-.0040],[.0078,0,.0040],.0042,.0042,8,0x6a6e72);});
  G.nail=wkGeo(p=>{p.tube([0,0,0],[.006,0,0],.0105,.0105,12,0xd8dde0,true);p.tube([0,0,0],[-.050,0,0],.0030,.0008,7,0x9aa0a6);p.tube([.006,0,0],[.0062,0,0],.0105,.0105,12,0xf0f4f6,true);});G.plug=wkGeo(p=>p.tube([-.01,0,0],[.003,0,0],.0055,.0050,8,0x5a3a24,true));
  G.pan=wkGeo(p=>{wkLathe(p,[[0,.004],[.135,.004],[.165,.052],[.170,.052],[.142,0],[0,0]],0x3a5f8a,34);});G.disc=wkGeo(p=>p.tube([0,0,0],[0,.0006,0],1,1,30,0xffffff,true));
  return G;}
/* tools are held in the plane you're working in: the end that does the work at 0,0,0, and the handle out to the right */
function meToolGeo(t){return wkGeo(p=>{const S=0xc4cacf;
  if(t[0]==='s'&&t!=='sd'){const z=+t.slice(1),a=z*.00105+.0022,L=.075+z*.0056;for(let k=0;k<9;k++){const q=.62+k*.62;p.tube([Math.cos(q)*a*1.45,Math.sin(q)*a*1.45,-.002],[Math.cos(q+.62)*a*1.45,Math.sin(q+.62)*a*1.45,-.002],a*.44,a*.44,8,S);}p.box(a*1.5,-.0068-z*.00010,-.0035,L,.0068+z*.00010,.0035,S,true);p.box(a*2.2,-.0026,.0036,L-.012,.0026,.0038,0x9aa0a6);p.geo(new THREE.TorusGeometry(a*1.35,a*.42,8,20),S,new THREE.Matrix4().setPosition(L+a,0,0));}
  else if(t==='sd'){p.tube([0,0,0],[0,0,.085],.0032,.0032,8,S);p.tube([0,0,.085],[0,0,.095],.0085,.0125,14,0xc4372a);p.tube([0,0,.095],[0,0,.170],.0125,.0140,14,0xc4372a);p.tube([0,0,.170],[0,0,.178],.0140,.0080,14,0x2a2c30,true);}
  else if(t==='hm'){p.tube([.02,0,.0],[.02,0,.10],.024,.026,18,0x22252a,true);p.tube([.02,0,.0],[.02,0,-.012],.026,.022,18,0x3a3d42,true);p.tube([.02,0,.10],[.02,0,.108],.026,.020,18,0x3a3d42,true);p.tube([.03,0,.05],[.25,-.03,.05],.0095,.0125,12,0xa87444);p.tube([.25,-.03,.05],[.262,-.0317,.05],.0135,.010,12,0x8a5a34,true);}
  else if(t==='strap'){const q=[[-.074,.128,0],[-.062,.188,0],[-.040,.205,0],[.040,.205,0],[.062,.188,0],[.074,.128,0]];for(let i=1;i<6;i++)p.tube(q[i-1],q[i],.0075,.0075,9,0x3a3d42,true);}
  else if(t==='pl'){for(const s of[-1,1]){p.tube([0,s*.0035,0],[.045,s*.008,0],.0035,.0075,8,S);p.tube([.045,s*.008,0],[.070,-s*.006,0],.0075,.0065,8,S);p.tube([.070,-s*.006,0],[.170,-s*.024,0],.0070,.0078,8,0x2f6fb0);}p.tube([.056,0,-.008],[.056,0,.009],.009,.009,14,0x9aa0a6,true);}
  else if(t==='pm'){p.tube([0,0,0],[.016,0,.004],.0062,.0072,10,0xc9a24a);p.tube([.016,0,.004],[.045,.004,.010],.0090,.0110,12,0x3a3d42);p.tube([.045,.004,.010],[.13,-.010,.012],.0130,.0150,12,0x3a3d42);p.tube([.13,-.010,.012],[.26,-.10,.02],.0060,.0060,8,0xc42a1e);p.tube([.075,.010,.018],[.075,.042,.022],.006,.006,8,0x9aa0a6);p.geo(new THREE.CylinderGeometry(.030,.030,.012,26).rotateX(Math.PI/2),0xc4cacf,new THREE.Matrix4().setPosition(.075,.070,.026));}
  else if(t==='oc'){p.tube([0,0,0],[.030,.022,0],.0016,.0034,8,0xc42a1e);p.tube([.030,.022,0],[.052,.040,0],.0110,.0240,16,0x2a2c30);p.tube([.052,.040,0],[.130,.100,0],.0250,.0250,18,0xe8b23a);p.tube([.130,.100,0],[.132,.1015,0],.0250,.020,18,0x9aa0a6,true);}
  else if(t==='rg'){for(let k=0;k<7;k++){const a=k*.9;const w=.040-k*.0026,q=(k%2?-1:1)*.08*k,c=Math.cos(q),e=Math.sin(q),P=(x,y,z)=>[x*c-y*e+.006,x*e+y*c,z],col=k%2?0x3f6ea8:0x6a94c4;void a;p.quad(P(-w,-w*.8,.002*k+.003),P(w,-w*.8,.002*k),P(w,w*.8,.002*k+.003),P(-w,w*.8,.002*k),col);p.quad(P(-w*.8,-w*.10,.002*k+.0034),P(w*.8,-w*.10,.002*k+.0034),P(w*.8,w*.10,.002*k+.0034),P(-w*.8,w*.10,.002*k+.0034),0xe8ecf0);}}
  else if(t==='oil'){p.tube([0,0,0],[.018,.026,0],.0080,.0105,12,0xd8b23a);p.tube([.018,.026,0],[.040,.058,0],.0120,.036,16,0x2f5f48);p.tube([.040,.058,0],[.125,.180,0],.044,.044,18,0x2f5f48);p.tube([.125,.180,0],[.127,.183,0],.044,.036,18,0x24452f,true);p.tube([.062,.089,0],[.100,.144,0],.0446,.0446,18,0xf0e6c8);}});}
/* the daft things */
const ME_DGEO={duck:p=>{const S=(x,y,z,r,c,sx)=>p.geo(new THREE.SphereGeometry(r,14,10),c,new THREE.Matrix4().makeScale(sx||1,1,1).setPosition(x/(1),y,z));S(0,.018,0,.020,0xf2c62a,1.3);S(-.016,.044,0,.0135,0xf2c62a);p.tube([-.026,.042,0],[-.040,.040,0],.006,.002,8,0xe8742a,true);for(const z of[-.007,.007])S(-.026,.048,z,.0022,0x141414);p.tube([.022,.022,0],[.034,.036,0],.009,.002,8,0xf2c62a);},
 teeth:p=>{for(const y of[0,.018])for(let k=0;k<9;k++){const a=(k/8-.5)*2.5;p.cbox(Math.sin(a)*.020,y+.005,-Math.cos(a)*.024+.010,.0056,.010,.005,0xf6f2e4,true);p.cbox(Math.sin(a)*.021,y+(y?.012:-.002),-Math.cos(a)*.025+.010,.0078,.007,.007,0xd86a6a,true);}},
 spoon:p=>{p.geo(new THREE.SphereGeometry(.014,14,8),0xc8ced2,new THREE.Matrix4().makeScale(1.4,.45,1).setPosition(-.02,.008,0));p.tube([0,.010,0],[.085,.018,0],.0024,.0044,8,0xc8ced2,true);},
 egg:p=>{p.geo(new THREE.SphereGeometry(.024,18,12),0xf4ecd8,new THREE.Matrix4().makeScale(.92,1.2,.92).setPosition(0,.028,0));p.geo(new THREE.TorusGeometry(.0225,.0018,6,24),0xc42a1e,new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,.028,0));},
 roll:p=>{p.tube([-.032,.012,0],[.026,.012,0],.0130,.0130,14,0xc88a3a);p.tube([.026,.012,0],[.027,.012,0],.0130,.009,14,0xa86a5a,true);p.tube([-.032,.012,0],[-.034,.012,0],.013,.008,14,0xb87a30,true);for(let k=0;k<4;k++)p.box(-.022+k*.013,.0245,-.006,-.019+k*.013,.0255,.006,0x8a5a22);},
 bell:p=>{wkLathe(p,[[.024,0],[.020,.012],[.016,.030],[.008,.036],[0,.037]],0xc9a24a,20);p.geo(new THREE.TorusGeometry(.007,.002,6,12),0x9a7a30,new THREE.Matrix4().setPosition(0,.043,0));p.geo(new THREE.SphereGeometry(.0055,8,6),0x6a5420,new THREE.Matrix4().setPosition(0,-.001,0));},
 nuts:p=>{for(let k=0;k<8;k++){const a=k*2.4,r=.017*Math.sqrt(k/5);p.geo(new THREE.SphereGeometry(.0095,10,8),k%2?0x9a6a3c:0xb48250,new THREE.Matrix4().setPosition(Math.cos(a)*r,.009+(k>5?.012:0),Math.sin(a)*r));}}};

/* ---------- the workshop ---------- */
const ME_BAY=[{x:5.6,y:.52,z:.05},{x:-5.6,y:.52,z:.05},{x:0,y:.03,z:1.10}];
CARRY.tl={w:.05,y:1.05};
for(const K of MEK){K.sh=SHELLS.find(s=>s.type==='garage'&&s.name===K.shell);Object.assign(K,{inner:K.sh&&K.sh.inner,objs:new Map(),q:[],guests:[],tkt:new Map(),veh:[],sl:0,t:0,said:-99,spot:null,spec:null});if(!K.sh)continue;const sh=K.sh;K.way={name:sh.name+(sh.name.includes(K.place)?'':', '+K.place),type:'garage',x:sh.x+sh.ox*9.4,z:sh.z+sh.oz*9.4,y:sh.y};
  sh.room.then(()=>{const g=K.inner;
  /* the ramps are wanted: whatever was standing on them, and whoever was leaning on it */
  wkCarve(sh,[[5.25,5.95,.515,1.05,-.50,.50]]);wkHide(sh,4.55,.2,.4);wkHide(sh,.4,-5.1,.4);for(const c of g.children)if(c.isGroup&&Math.abs(c.position.x+5.6)<.01&&Math.abs(c.position.y-.52)<.01)c.visible=false;
  const b=new Room();K.best=canTex(420,300,()=>{});K.clock=canTex(420,260,()=>{});wkBoard(b,g,K.best,.98,.70,-6.4,2.55,-6.60,0);wkBoard(b,g,K.clock,.92,.57,6.4,2.50,-6.60,0);
  /* a rail along the counter for the job cards */b.st(9);b.box(-3.9,1.62,-3.62,-1.9,1.64,-3.58,0x9ea3a8,true);for(const x of[-3.85,-1.95])b.tube([x,1.07,-3.60],[x,1.63,-3.60],.012,.012,6,0x9ea3a8);g.add(new THREE.Mesh(b.build(),ROOM_MATS.garage));});}
const meOb=(K,i)=>K.objs.get('v'+i),meIn=(K,i)=>{const o=meOb(K,i);return o&&o.pl==='i'?o:null;};
const meTk=(K,o)=>{const S=wkShift(K);return S&&o.tk<S.born.length?shiftTicket(S,o.tk):null;};
const meVid=(i,v)=>String.fromCharCode(48+i*12+ME_VK.indexOf(v)),meBay=m=>m.s.hands?Math.floor((m.s.hands.id.charCodeAt(0)-48)/12):-1;
/* who else is at this one */const meWith=o=>myCrew().filter(m=>meBay(m)===+o.id[1]);
const meR=o=>meCar(o)?.31:ME_R,meC=(o,w)=>meCar(o)?[w?1.26:-1.28,.31]:w?ME_RA:ME_FA;
Object.assign(WK_SND,{'wrench-turn':()=>{wkTick(1300,.022,.10,'square',900);},'wrench-tight':()=>{wkTick(210,.16,.16,'sawtooth',150);},'part-click':()=>{wkTick(520,.05,.20,'square',300);wkTick(180,.09,.24,'sine',90);},'tyre-air':v=>{wkTone('air',.13*v,2600,.7);},'chain-spin':v=>{wkTick(2200+Math.random()*900,.018,.05*v,'square');},'tool-tray':()=>{wkTick(1900+Math.random()*700,.09,.10,'triangle',1500);wkTick(2900,.05,.05,'sine');}});

/* ---- the thing to do next, once the last one's settled ---- */
function meReady(K,o,T){const V=K.veh[+o.id[1]];return V&&o.pl==='i'&&V.tk===o.tk&&V.st===o.st&&V.t>=(o.st?T.acts[o.st-1].a||.2:0)?T.acts[o.st]||null:null;}
function meDid(K,o,q){wkTouch(K,o,{p:0,...q,st:o.st+1});}
/* what happens when something's done, for whoever's in the room */
function meDone(K,o,T,V,a){const last=o.st>=T.acts.length,tick=last||T.acts[o.st].k!==a.k,me=SHF.work&&SHF.work.o===o,v=me?1:.35;if(a.snd)wkSnd(a.snd,.8*v);if(a.pop)wkTick(500,.09,.3*v,'square',1100);
  if(a.spin)for(let i=1;i<9;i++)AMB.later.push([i*i*.021,()=>wkSnd('chain-spin',v)]);if(tick)AMB.later.push([.12,()=>sfx('indicator-tick',.6*v)]);
  if(a.g==='tap'){for(const t of[.32,.62,.8])AMB.later.push([t,()=>wkTick(1500+Math.random()*900,.05,.22*v,'square',800)]);}
  if(a.c&&a.c.got){toast('It\'s '+ME_DAFT[K.nv][T.daft][0]+'!');AMB.later.push([.2,()=>sfx('delivery-done',.25*v)]);}
  if(last)AMB.later.push([a.a||.2,()=>{if(P.inside===K.sh)sfx('engine-start',.45*v);}]);}

/* ---- at the ramp ---- */
function meView(o,W,k,a,now){const v=meV(o,k);W.view=k;W.id=meVid(+o.id[1],k);W.u=v.u;W.w=v.w;const t=a&&!a.spots?a:v,s=t.x>v.x?-1:1;W.cu=clamp(t.x+s*v.d*.15,...v.u);W.cw=clamp(t.y+v.d*(a?-.09:0),...v.w);W.speed=k==='all'?meCar(o)?1.6:1.05:.75;W.vt=now?1:0;W.mu=W.mw=0;shiftDirty();if(!now)sfx('step-wood',.14);}
/* the view leans a little with your hand, and leaves room for the card on the left; shiftEye adds its own bit of lean, which is taken off again here */
function meLook(W,dt){const v=meV(W.o,W.view),zp=ME_ZP(W.o),s=smooth(0,1,W.vt=Math.min(1,W.vt+dt*2.8)),lean=(W.cu-v.x)*.06-v.d*(innerWidth>innerHeight?.12:.05),E=[v.x+lean,v.y+v.h,-(zp+v.d)],L=[v.x+lean,v.y-.02,-zp-.03];W.ee=W.ee||E.slice();W.ll=W.ll||L.slice();if(W.vt<=dt*2.8+.001){W.e0=W.ee.slice();W.l0=W.ll.slice();W.f0=W.ff||v.fov;}
  for(let i=0;i<3;i++){W.ee[i]=W.e0?lerp(W.e0[i],E[i],s):E[i];W.ll[i]=W.l0?lerp(W.l0[i],L[i],s):L[i];}W.ff=W.f0?lerp(W.f0,v.fov,s):v.fov;W.fov=W.ff;W.eye[0]=W.ee[0]-W.cu*.10;W.eye[1]=W.ee[1];W.eye[2]=W.ee[2];W.back=Math.max(.95,.06-W.ee[2]);W.look[0]=W.ll[0]-W.cu*.10;W.look[1]=W.ll[1];W.look[2]=(W.ll[2]-.10*W.cw)/.90;}
function meBench(K,i){const S=wkOn(K),o=meIn(K,i),T=o&&meTk(K,o);if(!S||!T||o.st>=T.acts.length)return;const B=ME_BAY[i],a=T.acts[o.st],W=shiftWork({id:meVid(i,a.v),sh:K.sh,x:B.x,z:B.z,yaw:-Math.PI/2,y:B.y,reach:.80,back:meCar(o)?1.75:1.0,u:[-1,1],w:[-.1,1.2],eye:[0,.8,-1.9],look:[0,.5,0],fov:47,cu:0,cw:.6,o,vt:1,sw:0,kn:0,hh:null,
   leave(){meToolsOff(K);},down(){meDown(K,W);},up(){meUp(K,W);},drag(dt,du,dw){meLook(W,dt);meDrag(K,W,dt);},hands(H){meHands(K,W,H);}});
  meView(o,W,a.v,a,true);meLook(W,0);if(!o.on)wkTouch(K,o,{on:Math.round(S.t*10)});}
/* whether your hand's on it. Generous. For knocking, which of the places it's on */
function meNear(W,a){W.sp=-1;if(!a)return false;const r=W.view==='all'?meCar(W.o)?.34:.20:.085;if(!a.spots)return Math.hypot(W.cu-a.x,W.cw-a.y)<r;let b=r;a.spots.forEach((q,i)=>{const d=Math.hypot(W.cu-q[0],W.cw-q[1]);if(!(W.o.m>>i&1)&&d<b){b=d;W.sp=i;}});return W.sp>=0;}
function meDown(K,W){const o=W.o,T=meTk(K,o),a=T&&meReady(K,o,T);W.held=false;if(!a||W.vt<.5||!meNear(W,a))return;W.held=true;W.kn=1;
  if(a.g==='click'){W.held=false;meDid(K,o);}
  else if(a.g==='tap'){W.held=false;const m=o.m&7|1<<W.sp,k=[0,1,2].filter(i=>m>>i&1).length;wkTick(190,.09,.4,'sine',90);wkTick(1900+Math.random()*500,.04,.22,'square',900);if(k>=T.taps)meDid(K,o,{m:m|W.sp<<3});else{wkTouch(K,o,{m});toast(['Clunk. Something moved','Rattle rattle. Not there','A spider, rather put out'][Math.floor(T.seed*91+k)%3]);}}
  else{W.grip=a;W.out=a.b&&o.p>a.b[1];}}
/* the two of you on one thing: whoever's got the lower place on the shift counts for both, at twice the speed */
const meHelp=W=>meWith(W.o).filter(m=>m.s.hands.held&&m.s.hands.id===W.id);
function meUp(K,W){const o=W.o,a=W.grip;W.grip=null;if(!a||!a.b||meHelp(W).length)return;const T=meTk(K,o);if(!T||T.acts[o.st]!==a)return;
  if(o.p>=a.b[0]&&o.p<=a.b[1])meDid(K,o);else if(o.p>.06)wkTouch(K,o,{ms:Math.min(24,o.ms+(o.p>a.b[1]?8:3))});}
function meDrag(K,W,dt){const o=W.o,T=meTk(K,o),S=wkOn(K);if(!S||!T||o.pl!=='i'||S.res.has(T.i)){leaveWork();return;}const V=K.veh[+o.id[1]],a=W.act=meReady(K,o,T),v=meV(o,W.view),L=meWith(o),two=L.some(m=>m.s.slot<S.slot);
  /* side by side if there are two of you */{const f=W.at(v.x*.55+(L.length?two?.42:-.30:0),0,-W.back);FT.x=f[0];FT.z=f[2];}
  const want=a?a.v:o.st>=T.acts.length&&V&&V.st===o.st&&V.t>(T.acts[o.st-1].a||.2)?'all':W.view;if(want!==W.view)meView(o,W,want,a);
  W.kn=Math.max(0,W.kn-dt*4);W.near=meNear(W,a);if(W.grip&&W.grip!==a)W.grip=null;if(!W.grip)W.held=false;if(!W.held)W.grip=null;   /* so `held`, which your mate gets, always means you've really got hold of it */
 
  if(T.f==='pu'&&o.st<2&&V)wkTone('hiss',V.n.nl<.4?.02:.05,4600,1.3);if(!W.grip)return;
  W.sw+=dt;const H=meHelp(W),n=Math.floor(W.sw*1.9);if(a.dir&&n!==W.swn){W.swn=n;wkSnd('wrench-turn',.7);}if(a.t==='pm')wkSnd('tyre-air',.8);if(a.t==='oil')wkTone('milk',.05,420,.9);if(a.t==='rg')wkTone('rub',.05,1800,.8);if(a.t==='oc'&&n!==W.swn){W.swn=n;wkSnd('chain-spin',.8);}if(a.shake&&n!==W.swn){W.swn=n;wkTick(240,.06,.12,'sine',120);}
  if(H.some(m=>m.s.slot<S.slot)){W.df=V.pm>0?0:(W.df||0)+dt;if(W.df<.6)return;}
  const f=dt/a.s*(1+(a.b&&o.p>a.b[0]-.12?0:H.length)),p0=o.p;o.p=clamp(o.p+(W.out?-f:f),0,1);if(!a.b&&o.p>=1){W.grip=null;W.held=false;meDid(K,o);return;}
  if((K.pT=(K.pT||0)-dt)<0&&o.p!==p0){K.pT=.12;wkTouch(K,o);}}

/* ---- your hands, and what's in them ---- */
/* put tool m to work at q {x,y,z, s the size of a nut, dir which way it's turning, rz} and close your hand on it. sw: how long you've been at it; G: working;
   kn: a blow, 1 as it lands. The end that does the work is at the tool's own 0,0,0. A turn's as much as a wrist can do, then it goes back for another */
function meHold(m,t,q,Q,G,H,kn){let X=q.x,Y=q.y,Z=q.z,rz=q.rz===undefined?-.5:q.rz,rx=0,p=null,ax=null,r=.014,o={};const f=Q.sw*1.9%1,st=G?(f<.62?smooth(0,.62,f):1-smooth(.62,1,f))-.5:-.1,w=Q.sw*1.5,wf=w%1,tw=G?(wf<.6?smooth(0,.6,wf):1-smooth(.6,1,wf))-.5:0,d=q.dir||1;
  if(t==='sd'){Z+=G?.008:.028;rz=d*(Math.floor(w)+(wf<.6?smooth(0,.6,wf):1))*1.25;p=[0,0,.156];ax=[0,0,-1];r=.0135;o={hi:1.0,roll:-tw*d*1.1};}
  else if(t[0]==='s'){Z+=G?.006:.022;rz=-.35+st*d*.95;p=[.062+q.s*.0044,0,0];ax=[-1,0,0];r=.0085;}
  else if(t==='hm'){const u=1-kn;rx=0;Z+=.012+(kn>0?.10*Math.sin(Math.min(1,u*1.2)*Math.PI*.5):.09);rz=-.42;p=[.185,-.021,.05];ax=[-1,.136,0];r=.0118;}
  else if(t==='pl'){p=[.124,-.0,0];ax=[-1,0,0];r=.0205;}
  else if(t==='pm'){rz=-.2;p=[.108,-.0065,.0117];ax=[-1,.11,0];r=.0145;}
  else if(t==='oc'){rz=G?-.35:0;X+=G?Math.sin(Q.sw*1.6)*.05:0;Y+=.02;Z+=q.z<.12?.02:0;p=[.094,.0725,0];ax=[-.793,-.61,0];r=.0255;}
  else if(t==='oil'){p=[.066,.095,0];ax=[-.573,-.82,0];r=.0445;}
  else if(t==='rg'){rz=0;Z+=.02;X+=G?Math.sin(Q.sw*8)*.075:0;Y+=G?Math.cos(Q.sw*8)*.02:0;}
  else if(t==='bat'){rz=0;p=[.0,.205,0];ax=[-1,0,0];r=.0095;}
  else{rz=0;p=t==='bulb'?[0,0,0]:t==='pads'?[.012,.0,0]:[.004,0,0];o={k:'pinch'};}
  m.position.set(X,Y,Z);m.rotation.set(rx,t==='bulb'?-Math.PI/2:0,rz,'YXZ');const c=Math.cos(rz),s=Math.sin(rz),V=(a,k)=>[a[0]*c-a[1]*s+(k?X:0),a[0]*s+a[1]*c+(k?Y:0),-(a[2]+(k?Z:0))];
  if(!p){H.r=[X+.012,Y+.02,-(Z+.026)];H.rt=.06;return;}if(t==='bulb')p=[0,0,.020];H.r=V(p,1);H.rg={p:H.r,ax:ax&&V(ax,0),r,...o};}
function meToolsOff(K){for(const k in K.ht||{})K.ht[k].visible=false;if(K.stm)K.stm.visible=false;if(K.prop)K.prop.visible=false;}
function meTool(K,t){const G=meGeos(),H=K.ht||(K.ht={});if(!H[t]){const m=H[t]=new THREE.Mesh({plug:G.plug,pads:G.pad,bulb:G.bulb,bat:G.bat}[t]||meToolGeo(t),t==='rg'||t==='pm'||t==='oc'||t==='oil'?wkMat():wkShine());m.frustumCulled=false;if(t==='bat'){const q=new THREE.Mesh(meToolGeo('strap'),wkShine());q.frustumCulled=false;m.add(q);}if(t==='plug'||t==='rg')m.scale.setScalar(1.6);}return H[t];}
function meHands(K,W,H){const o=W.o,V=K.veh[+o.id[1]];if(!V)return;const T=meTk(K,o),n=V.n,v=meV(o,W.view),zp=ME_ZP(o),x=W.cu,y=W.cw,a=W.act,G=W.grip,on=a&&(W.near||G);let R=[x+v.d*.03,y-v.d*.05,-(zp+.17)],L=[v.x-.26,v.y-.10,-(zp+.24)],rt=.05,lt=.2;
  for(const k in K.ht||{})K.ht[k].visible=false;if(K.stm)K.stm.visible=false;
  if(W.view==='all'||W.view==='it'){/* held out in front of you, over whatever you're pointing at */const E=W.ee,put=(q,D)=>{const a=q[0]-E[0],b=q[1]-E[1],c=q[2]-E[2],l=Math.hypot(a,b,c),k=Math.min(1,D/l);return[E[0]+a*k,E[1]+b*k,E[2]+c*k];};R=put([x,y-(a?.05:.55),-(zp+.24)],.66+W.kn*.05);L=put(G?[v.x-.5,v.y+.1,-zp-.2]:[v.x-.95,v.y-.42,-zp-.2],.60);rt=.12;}
  else if(on&&a.t){const t=a.t,m=meTool(K,t),B=a.b_&&ME_BOLT[a.b_];if(m.parent!==V.g)V.g.add(m);m.visible=true;let X=a.x,Y=a.y,Z=zp+.125,rz=-.5;
    if(t==='pl'){const c=meC(o,T.w),A=T.nail,q=meR(o)+.010+n.nl*.12;rz=A+(G?Math.sin(W.sw*22)*.05:0);X=c[0]+Math.cos(A)*q;Y=c[1]+Math.sin(A)*q-.018;Z=zp+.045;}
    else if(t==='pm')Z=zp+.04;else if(t==='oil'){Y=.490;Z=.115;rz=G&&!W.out?.62:.2;}else if(t==='bat'){Y-=.08;Z=.22;}else if(t!=='rg'&&t!=='oc'&&!B)Z=zp+(t==='bulb'?.24:.16);
    meHold(m,t,{x:X,y:Y,z:B?B.z+(a.b_==='aj'?0:n[a.b_]*.030):Z,s:B&&B.s,dir:a.dir,rz},W,G,H,0);R=H.r.slice();rt=.06;if(B&&t!=='sd'){L=[B.x-.10,B.y-.03,-(zp+.17)];lt=.05;}else if(W.view==='fw'||W.view==='rw')L=[v.x-.24,v.y+.10,-(zp+.13)];}
  else if(on&&a.r){R=a.r.slice();if(a.lever){const u=G?Math.abs(Math.sin(V.p*Math.PI*3)):0;H.rg={p:[-.424,1.079,-.292],ax:[-.21,.05,1],r:lerp(.034,.026,u),hi:.3};}}
  const h=W.hh||(W.hh=R.slice());for(let j=0;j<3;j++)h[j]+=(R[j]-h[j])*(G?.7:.4);H.r=h.slice();H.r[2]+=W.kn*.03;H.rt=rt;H.l=L;H.lt=lt;
  /* oil on its way */if(G&&(a.t==='oc'||a.t==='oil'&&!W.out)){if(!K.stm){K.stm=new THREE.Mesh(baToolGeo({nv:0},'str'),new THREE.MeshBasicMaterial({color:0xd8a030}));K.stm.frustumCulled=false;}if(K.stm.parent!==V.g)V.g.add(K.stm);K.stm.visible=true;if(a.t==='oil'){K.stm.position.set(.10,.462,.100);K.stm.scale.set(1.6,.030,1.6);}else{K.stm.position.set(a.x+Math.sin(W.sw*1.6)*.05,a.y-.008,.118);K.stm.scale.set(.5,.030,.5);}}}

function meHint(K,W){const o=W.o,T=meTk(K,o),a=W.act;if(!T)return'';if(o.st>=T.acts.length)return'All done';if(!a)return'';
  if(a.b){const u=a.t==='pm'?'let some out':'take some out';return W.grip?W.out?o.p>a.b[1]?'Bit less':'Let go':o.p>=a.b[0]?o.p<=a.b[1]?'Let go':'Too much. Let go':'Let go in the green':o.p>a.b[1]?'Hold to '+u:o.p>.06?'Bit more':a.say;}
  return W.grip?'':a.say+(W.near?'':'  ·  E: Step back');}

/* ---- what glows: a soft ring facing you, which fills up as you hold. Green is where to let go ---- */
function meRing(V,i){const L=V.rg||(V.rg=[]);if(!L[i]){const m=L[i]=new THREE.Mesh(PZ_TG,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{t:FX.time,p:{value:0},b:{value:new THREE.Vector2()},h:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float t,p,h;uniform vec2 b;varying vec2 q;float rg(float r,float c,float w){return smoothstep(w,w*.55,abs(r-c));}
   void main(){float r=length(q),a=fract(atan(q.x,q.y)/6.28319),u=.5+.5*sin(t*4.2),R=.70+.05*u*(1.-h);vec4 o=vec4(1.,.76,.28,exp(-r*r*5.)*(.34+.22*u)*(1.-.6*h)*smoothstep(1.,.7,r));
   float k=rg(r,R,.15);o=mix(o,vec4(.08,.07,.06,.55),k*(.35+.65*h));k=rg(r,R,.085)*(.55+.45*u)*(1.-h);o=mix(o,vec4(1.,.80,.34,1.),k);
   if(b.y>0.){k=rg(r,R,.11)*step(b.x,a)*step(a,b.y);o=mix(o,vec4(.30,.80,.36,1.),k*.95);}
   float g=b.y>0.&&p>=b.x&&p<=b.y?1.:0.;k=rg(r,R,b.y>0.?.055:.09)*step(a,p);o=mix(o,mix(vec4(1.,.93,.70,1.),vec4(.85,1.,.85,1.),g),k);if(b.y>0.&&p>0.){k=rg(r,R,.17)*smoothstep(.014,.008,abs(a-p));o=mix(o,vec4(1.),k);}gl_FragColor=o;}`}));m.renderOrder=40;m.frustumCulled=false;V.g.add(m);}return L[i];}
const _mqa=new THREE.Quaternion(),_mqb=new THREE.Quaternion();
function meRings(K,V,o,T,W,me){for(const m of V.rg||[])m.visible=false;if(P.inside!==K.sh||!me)return;const set=(i,x,y,z,s,p,b)=>{const m=meRing(V,i),U=m.material.uniforms;m.visible=true;m.position.set(x,y,z);m.scale.setScalar(s);U.p.value=p;U.b.value.set(b?b[0]:0,b?b[1]:0);U.h.value=b||p>0?1:0;m.quaternion.copy(V.g.getWorldQuaternion(_mqa).invert()).multiply(camera.getWorldQuaternion(_mqb));};
  const zp=ME_ZP(o);if(!W){const c=!SHF.work&&meReady(K,o,T);if(c&&!V.move)set(0,0,V.car?.8:.62,zp+.2,.42,0);return;}
  const a=W.act;if(!a||W.vt<.4)return;if(a.spots)a.spots.forEach((q,i)=>{if(!(o.m>>i&1))set(i,q[0],q[1],zp+.12,V.car?.40:.24,0);});else set(0,a.x,a.y,a.z||zp+.10,a.b?.26:a.v==='all'?.34:.15,V.p,a.b);}

/* ---------- where everything is drawn ---------- */
function meBuild(K,i){const B=ME_BAY[i],G=meGeos(),V={g:new THREE.Group(),i,car:i===2,b:{},n:{},p:0,t:9,st:0,tk:-1};V.g.position.set(B.x,B.y,B.z);V.g.rotation.y=-Math.PI/2;K.inner.add(V.g);const add=(g,m,x,y,z,par)=>{const q=new THREE.Mesh(g,m||wkShine());q.position.set(x||0,y||0,z||0);q.frustumCulled=false;(par||V.g).add(q);return q;};
  if(V.car){const C=carParts('hatch');V.shell=new THREE.Group();V.shell.rotation.y=Math.PI/2;V.g.add(V.shell);V.body=new THREE.Mesh(C.body,paintMat(PAINTS[4]));V.shell.add(V.body);V.shell.add(new THREE.Mesh(C.hg,new THREE.MeshBasicMaterial({color:0xe8ecec})),new THREE.Mesh(C.tg,new THREE.MeshBasicMaterial({color:0x8a1c16})));V.w=[-1.28,1.26].map(x=>add(G.wc,0,x,.31,.868));for(const x of[-1.28,1.26])add(G.wc,0,x,.31,-.868).rotation.y=Math.PI;
    add(wkGeo(p=>{p.tube([1.70,.25,.64],[2.125,.262,.66],.034,.034,18,0xb8bec4);p.tube([2.124,.262,.66],[2.125,.262,.66],.028,.028,18,0x0a0a0c,true);}));}
  else{V.fr=add(G.frame);const pg=()=>{const g=G.paint.clone();return g;};V.paint=add(pg());V.panel=add(G.panel.clone());V.seat=add(G.seat,0,.06,.795,0);V.w=[add(G.wf,0,...ME_FA,0),add(G.wr,0,...ME_RA,0)];V.lamp=add(G.lamp);V.bulb=add(G.bulb);V.cal=new THREE.Group();V.g.add(V.cal);add(G.cal,0,0,0,.078,V.cal);V.pad=add(G.pad,0,0,0,.078,V.cal);V.lin=add(G.lining,0,0,0,.078,V.cal);V.bat=add(G.bat,0,.22,.515,.075);V.leads=add(G.leads);V.pan=add(G.pan,wkShine(),-.03,-.0,.05);V.pool=add(G.disc,wkMat());V.pool.material=warmMat({gl:0});
    for(const k in ME_BOLT){const B0=ME_BOLT[k],m=V.b[k]=add(B0.s?G.hex:G.scr,0,B0.x,B0.y,B0.z);m.scale.setScalar(B0.s?B0.s*.00062+.0012:.0085);}
    V.ch=new THREE.InstancedMesh(G.link,wkShine(),96);V.ch.frustumCulled=false;V.g.add(V.ch);
    /* the glass that shows the oil: how high, and what colour */V.gls=add(new THREE.CircleGeometry(.0235,24),new THREE.MeshBasicMaterial({color:0x2a2418}),.045,.262,.1105);V.oil=add(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0xd8a030}),.045,.262,.1110);V.lines=add(wkGeo(p=>{for(const y of[-.006,.010])p.box(.0215,y,.1115,.031,y+.0014,.1118,0xc42a1e);p.geo(new THREE.TorusGeometry(.0245,.0028,8,26),0xd4dade,new THREE.Matrix4().setPosition(0,0,.1108));}),0,.045,.262,0);
    /* controls on the bar nearest you */V.lev=add(wkGeo(p=>{p.tube([0,0,0],[-.020,-.004,.040],.007,.0065,9,0xd4dade);p.tube([-.020,-.004,.040],[-.012,-.010,.150],.0065,.0055,9,0xd4dade);p.geo(new THREE.SphereGeometry(.0085,10,8),0xd4dade,new THREE.Matrix4().setPosition(-.012,-.010,.152));}),0,-.455,1.090,.205);V.sw=add(wkGeo(p=>{p.box(-.010,0,-.008,.010,.012,.008,0xe8c83a,true);}),0,-.440,1.102,.205);add(wkGeo(p=>p.tube([0,0,0],[.004,-.004,.012],.0105,.0100,16,0xc42a1e,true)),0,-.415,1.070,.222);}
  V.beam=new THREE.Mesh(PZ_SHG,new THREE.MeshBasicMaterial({map:poolT,color:0xfff0c8,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));V.beam.visible=false;V.beam.scale.set(1.7,1,1.0);V.g.add(V.beam);V.sh=new THREE.Mesh(PZ_SHG,PZ_SHM);V.sh.position.set(0,.004,0);V.sh.scale.set(V.car?4.6:2.5,1,V.car?2.4:.75);V.sh.renderOrder=1;V.g.add(V.sh);
  return V;}
/* the chain: over the top, round the back sprocket, along the bottom with whatever slack there is, and round the front */
const _mq=new THREE.Quaternion(),_ms=new THREE.Vector3(1,1,1),_mv=new THREE.Vector3(),_mm=new THREE.Matrix4(),_mz=new THREE.Vector3(0,0,1),_mP=new Float32Array(400);
function meChain(V,n){const sag=.004+n.sk*.050,[x0,y0,r0]=ME_SP0,[x1,y1,r1]=ME_SP1,sg=[Math.round(n.sk*60),Math.round(n.wa*400),Math.round(n.lu*20)].join();if(V.cs===sg)return;V.cs=sg;let k=0;const pt=(x,y)=>{_mP[k++]=x;_mP[k++]=y;};
  for(let i=0;i<=26;i++){const t=i/26;pt(lerp(x0,x1,t),lerp(y0+r0,y1+r1,t)-Math.sin(Math.PI*t)*sag*.45);}for(let i=1;i<14;i++){const a=Math.PI/2-i/14*Math.PI;pt(x1+Math.cos(a)*r1,y1+Math.sin(a)*r1);}for(let i=0;i<=26;i++){const t=i/26;pt(lerp(x1,x0,t),lerp(y1-r1,y0-r0,t)-Math.sin(Math.PI*t)*sag);}for(let i=1;i<10;i++){const a=-Math.PI/2-i/10*Math.PI;pt(x0+Math.cos(a)*r0,y0+Math.sin(a)*r0);}
  const N=k/2;let L=0;for(let i=0;i<N;i++){const j=(i+1)%N;L+=Math.hypot(_mP[j*2]-_mP[i*2],_mP[j*2+1]-_mP[i*2+1]);}const m=Math.min(96,Math.round(L/.0205)),st=L/m;let s=((n.wa*4.18879*r1)%st+st)%st,i=0,acc=0,c=0;s=st-s;
  while(c<m&&i<N){const j=(i+1)%N,ax=_mP[i*2],ay=_mP[i*2+1],dx=_mP[j*2]-ax,dy=_mP[j*2+1]-ay,l=Math.hypot(dx,dy)||1e-6;while(s<=acc+l&&c<m){const t=(s-acc)/l;_mm.compose(_mv.set(ax+dx*t,ay+dy*t,ME_CZ),_mq.setFromAxisAngle(_mz,Math.atan2(dy,dx)),_ms);V.ch.setMatrixAt(c++,_mm);s+=st;}acc+=l;i++;}V.ch.count=c;V.ch.instanceMatrix.needsUpdate=true;
  if(!V.chm){V.chm=1;V.ch.material=warmMat({gl:0});V.ch.material.vertexShader=V.ch.material.vertexShader.replace('modelMatrix*vec4(position,1.)','modelMatrix*instanceMatrix*vec4(position,1.)').replace('mat3(modelMatrix)*normal','mat3(modelMatrix)*mat3(instanceMatrix)*normal').replace('modelViewMatrix*vec4(position,1.)','modelViewMatrix*instanceMatrix*vec4(position,1.)');V.ch.material.fragmentShader=wkBright(V.ch.material.fragmentShader).replace('float wet=smoothstep(.12,.42,c.r-c.b)*uGl;','float wet=uGl;c*=mix(vec3(1.15,.80,.58),vec3(.80,.78,.74),min(1.,uGl));');}V.ch.material.uniforms.uGl.value=clamp(n.lu,0,1.3);}
function mePaint(V,T){const s=T.who+T.paint;if(V.pt===s)return;V.pt=s;if(V.car){V.body.material=paintMat(PAINTS[(T.paint*3+1)%PAINTS.length]);return;}const c=new THREE.Color(ME_PAINT[T.paint%ME_PAINT.length]),cr=new THREE.Color(0xf0e6cc);for(const m of[V.paint,V.panel]){const C=m.geometry.attributes.color,P0=m.geometry.attributes.position;for(let i=0;i<C.count;i++){const y=P0.getY(i),x=P0.getX(i),z=Math.abs(P0.getZ(i)),st=m===V.paint&&x>-.41&&x<.11&&y>.825&&y<.842&&z>.03;const q=st?cr:c;C.setXYZ(i,q.r,q.g,q.b);}C.needsUpdate=true;}}
/* wheeled in by whoever it belongs to, and out again */
function mePos(K,V,o,T){const g=K.guests.find(g=>g.T.i===o.tk),B=ME_BAY[V.i];let x=B.x,y=B.y,z=B.z,rot=-Math.PI/2,on=true,roll=0;if(g&&(g.st==='in'||g.st==='out')){const d=g.d,R=g.ride;if(V.car){z=lerp(10.8,B.z,smooth(0,1,clamp(d/R,0,1)));roll=z;if(z>10)on=false;}
    else if(d<R){let q=d,i=1;const P_=g.path;for(;i<P_.length-1;i++){const l=Math.hypot(P_[i][0]-P_[i-1][0],P_[i][1]-P_[i-1][1]);if(q<l)break;q-=l;}const a=P_[i-1],b=P_[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;let tx=lerp(a[0],b[0],q/l)-uz*.70+ux*.25,tz=lerp(a[1],b[1],q/l)+ux*.70+uz*.25,tr=Math.atan2(uz,-ux);const k=smooth(R-2.2,R-.3,d);x=lerp(tx,B.x,k);z=lerp(tz,B.z,smooth(R-1.2,R,d));y=lerp(.03,B.y,smooth(2.4,1.3,z));V.rr=V.rr===undefined?tr:V.rr;let e=tr-V.rr;e=Math.atan2(Math.sin(e),Math.cos(e));V.rr+=e*.10;rot=V.rr;roll=d;if(d<.2)on=false;}else V.rr=-Math.PI/2;}
  else if(o.pl==='o'){on=false;}else V.rr=-Math.PI/2;V.g.visible=on;V.g.position.set(x,y,z);V.g.rotation.y=rot;V.roll=roll;V.move=!!(g&&(g.st==='in'||g.st==='out')&&g.d<g.ride);void T;}
/* how far off where it lives a part is while it's coming out (k 0 to 1) or going in: towards you and down */
const meFly=(m,x,y,z,k,w)=>{m.visible=k<.97;m.position.set(x+k*k*.10,y-k*k*(w||.22),z+k*.26);};
function mePlace(K,S,dt){const me=wkOn(K);for(let i=0;i<3;i++){const o=meOb(K,i);let V=K.veh[i];if(!o||o.pl==='x'){if(V)V.g.visible=false;continue;}const T=meTk(K,o);if(!T)continue;if(!V)V=K.veh[i]=meBuild(K,i);mePaint(V,T);
  /* something's been done since last time: by you, or by your mate */
  V.t+=dt;if(V.tk!==o.tk||o.st<V.st||o.st>V.st+1){V.tk=o.tk;V.st=o.st;V.t=9;V.p=o.p;}else if(o.st>V.st){V.st=o.st;V.t=0;V.p=0;if(P.inside===K.sh)meDone(K,o,T,V,T.acts[o.st-1]);}
  V.pm=Math.abs(o.p-V.p)>.0005&&o.p>0?.25:Math.max(0,(V.pm||0)-dt);V.p=me&&o.by===me.slot?o.p:lerp(V.p,o.p,Math.min(1,dt*12));
  mePos(K,V,o,T);if(!V.g.visible)continue;const n=meN(o,T,V),W=me&&SHF.work&&SHF.work.o===o?SHF.work:null,t=FX.time.value,wa=n.wa*4.18879,A=T.acts,cur=A[o.st],end=o.st>=A.length&&V.t>(A[A.length-1].a||.2);
  const flat=k=>T.f==='pu'&&T.w===k?clamp(1-n.pr/.7,0,1):0,rl=V.move?V.roll*3:0,only=T.f==='pu';V.w.forEach((m,k)=>{m.rotation.z=(only&&k!==T.w?ME_WA*4.18879:wa)+rl;m.position.y=(V.car?.31:.33)-flat(k)*.022;});
  /* the nail, then the hole, then the plug: it goes round with the wheel. T.nail is where it is before anybody spins it */
  if(only){if(!V.nail){const G=meGeos();V.nail=new THREE.Mesh(G.nail,wkShine());V.hole=new THREE.Mesh(G.plug,wkMat());V.nail.frustumCulled=V.hole.frustumCulled=false;V.nail.scale.setScalar(1.9);V.g.add(V.nail,V.hole);}const c=meC(o,T.w),a=T.nail+wa-ME_WA*4.18879+rl,q=meR(o)-.002+Math.min(n.nl,.5)*.12,q1=meR(o)-.004+(n.nl>.5?(1-n.nl)*.10:0);V.nail.visible=n.nl<.4995;V.hole.visible=!V.nail.visible;const zz=V.car?.905:.030;V.nail.position.set(c[0]+Math.cos(a)*q,c[1]+Math.sin(a)*q-flat(T.w)*.022,zz);V.hole.position.set(c[0]+Math.cos(a)*q1,c[1]+Math.sin(a)*q1-flat(T.w)*.022,zz);V.nail.rotation.z=V.hole.rotation.z=a;V.hole.scale.setScalar(n.nl>.51?1.6:.9);}else if(V.nail)V.nail.visible=V.hole.visible=false;
  /* it shakes when it's shaken, and shivers when it's running */
  V.g.rotation.x=0;if(!V.move){if(cur&&cur.shake&&V.pm>0)V.g.rotation.x=Math.sin(t*24)*.020;if(end){V.g.position.y+=Math.sin(t*70)*.0022;if(P.inside===K.sh&&Math.random()<dt*9){const q=V.car?meRm(K,V,2.16,.26,.66):meRm(K,V,1.04,.76,.12);wkPuff(q[0],q[1],q[2],{op:.10,s0:.03,s1:.16,l:.9,vy:.12});}}}
  if(!V.car){V.panel.position.set(lerp(.22,.045,n.pa),lerp(.60,.52,n.pa),lerp(.140,.185,n.pa)+Math.sin(n.pa*Math.PI)*.06);V.panel.rotation.set(-.25*n.pa,0,.35*n.pa);
    V.lamp.position.set(lerp(-.690,-.595,n.lp),.90,lerp(0,.125,n.lp));V.lamp.rotation.y=-Math.PI/2*n.lp;V.bulb.rotation.set(0,-Math.PI/2,0);meFly(V.bulb,-.595,.90,.190,n.bl<.5?n.bl*2:2-n.bl*2);if(n.lp<.6)V.bulb.visible=false;
    V.cal.position.set(lerp(-.575,-.46,n.cb),lerp(.390,.30,n.cb),lerp(0,.075,n.cb)+Math.sin(n.cb*Math.PI)*.07);V.cal.rotation.set(0,(Math.PI/2-.25)*n.cb,.12*(1-n.cb),'YXZ');
    {const k=n.pd<.5?n.pd*2:2-n.pd*2;V.pad.visible=V.lin.visible=k<.97;for(const m of[V.pad,V.lin])m.position.set(-k*.26,-k*k*.16,.078);V.lin.scale.z=n.pd>.5?1:.45;}
    meFly(V.bat,.22,.515,.075,n.bt<.5?n.bt*2:2-n.bt*2,.30);{const u=n.bt>.03&&n.bt<.97?.03:0;V.leads.position.set(0,u,u);}
    V.pan.visible=n.pn>.02;V.pan.position.z=.05+(1-n.pn)*.40;V.pool.visible=n.pn>.02&&n.od<.95;if(V.pool.visible){V.pool.position.set(-.03,.006+.03*(1-n.od),V.pan.position.z);V.pool.scale.setScalar(.140+.02*(1-n.od));if(!V.pc){V.pc=1;const C=V.pool.geometry=V.pool.geometry.clone(),a=C.attributes.color;for(let j=0;j<a.count;j++)a.setXYZ(j,.06,.045,.03);}}
    for(const k in V.b){const B=ME_BOLT[k],m=V.b[k],ou=k==='aj'?0:n[k],off=(k==='tn'||k==='tp')&&(n.pa<.5||n.bt>.03&&n.bt<.97)||k==='sc'&&n.lp>.1||(k==='c1'||k==='c2')&&n.cb>.1;m.visible=ou<.98&&!off;m.position.z=B.z+ou*.030;m.rotation.z=ou*6.5+(k==='aj'?-n.sk*9:0);}
    meChain(V,n);
    /* oil in the little window */{const h=clamp(n.ol/1.3,0,1)*.042;V.oil.visible=h>.002;V.oil.position.y=.262-.0215+h/2;V.oil.scale.set(.034,h,1);V.oil.material.color.setHex(n.od>.3?0x140f0a:0xd8a030);}
    V.lev.rotation.y=cur&&cur.lever?-.26*Math.abs(Math.sin(V.p*Math.PI*3)):0;
    if(P.inside===K.sh&&n.su>.9&&n.od>.04&&n.od<.99&&Math.random()<dt*20){const q=meRm(K,V,-.03+(Math.random()-.5)*.01,.15,.10);wkPuff(q[0],q[1],q[2],{c:0x0e0a06,op:.95,s0:.016,s1:.018,vy:-.42,l:.32});}
    V.beam.visible=n.lit>.5;V.beam.position.set(-1.55,.02,0);}
  /* whatever was rattling: out it drops, bounces, and up it comes for a look */
  if(T.f==='ra'){const D=ME_DAFT[K.nv][T.daft];if(!V.item||V.ik!==D[1]){if(V.item)V.g.remove(V.item);V.ik=D[1];V.item=new THREE.Mesh(wkGeo(ME_DGEO[D[1]]),wkShine());V.item.frustumCulled=false;V.item.scale.setScalar(1.9);V.g.add(V.item);}const it=V.item,z=ME_ZP(o)+.28;it.visible=o.st===1||o.st===2&&V.t<2.2;
    if(o.st===1){const s=A[0].spots[o.m>>3]||A[0].spots[0],u=clamp(V.t/1.1,0,1),f=u/.42;it.position.set(lerp(s[0],0,smooth(.1,1,u)),f<1?s[1]*(1-f*f):Math.abs(Math.sin((u-.42)/.58*Math.PI*2))*.16*(1-u),z);it.rotation.set(0,.6+(1-u)*9,(1-u)*3);}
    else if(o.st===2){const k=smooth(0,.5,V.t),v=meV(o,'it');it.position.set(0,lerp(0,v.y,k),lerp(z,ME_ZP(o)+v.d*.45,k));it.rotation.set(0,.6+V.t*2.4,0);}}else if(V.item)V.item.visible=false;
  meRings(K,V,o,T,W,me);}}
/* a spot on a vehicle, in the world */
function meRm(K,V,x,y,z){const p=V.g.position,c=Math.cos(V.g.rotation.y),s=Math.sin(V.g.rotation.y),X=p.x+x*c+z*s,Z=p.z-x*s+z*c,[a,b]=toWorld(K.sh,X,Z);return[a,K.sh.y+p.y+y,b];}

/* ---- job cards, clipped along the counter, and one held up beside what you're working on ---- */
function meCard(K,g,w,h,T,o){const fit=(s,x,y,W_,f,st)=>{do g.font=st+f+'px Rubik, sans-serif';while(g.measureText(s).width>W_&&--f>11);g.fillText(s,x,y);};
  g.fillStyle='#f4ecd2';g.fillRect(0,0,w,h);g.fillStyle=K.nv?'#8a2436':'#2a4468';g.fillRect(0,0,w,40);g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='left';fit(T.who,14,22,w-90,23,'800 ');g.textAlign='right';fit(T.car?'CAR':'BIKE',w-14,22,60,20,'800 ');g.textAlign='left';g.fillStyle='#22242a';fit(meTitle(T),14,68,w-28,30,'800 ');
  let y=108;T.s.forEach((s,i)=>{const ok=i<o.k,now=i===o.k;if(now){g.fillStyle='#ffd980';g.fillRect(6,y-18,w-12,36);}g.strokeStyle=ok?'#2f7a55':'#6a6250';g.lineWidth=2.5;g.strokeRect(15,y-10,20,20);if(ok){g.strokeStyle='#2f7a55';g.lineWidth=5;g.beginPath();g.moveTo(17,y);g.lineTo(24,y+8);g.lineTo(39,y-13);g.stroke();}g.fillStyle=ok?'#4c5a48':'#22242a';fit(s,46,y,w-58,21,'700 ');y+=39;});
  g.font='italic 17px Georgia, serif';g.fillStyle='#3e3524';y+=2;let l='';const L=[];for(const s of('"'+T.say+'"').split(' ')){if(g.measureText(l+s).width>w-28){L.push(l);l='';}l+=s+' ';}L.push(l);for(const s of L.slice(0,4)){g.fillText(s,14,y);y+=20;}
  g.fillStyle='#e0d6b4';g.fillRect(0,h-30,w,30);g.fillStyle=o.left>.5?'#5aa04a':o.left>.22?'#e0a030':'#d03a24';g.fillRect(0,h-30,w*clamp(o.left,0,1),6);if(o.by){g.fillStyle='#4a4438';fit(o.by,12,h-11,w-24,17,'700 ');}}
function meCards(K,S,dt){const open=[],me=wkOn(K);for(let i=0;i<S.born.length;i++)if(S.born[i]<=S.t&&!S.res.has(i))open.push(i);const W=SHF.work&&SHF.work.o&&SHF.work.sh===K.sh?SHF.work:null;if(W&&!open.includes(W.o.tk)&&W.o.tk<S.born.length)open.push(W.o.tk);
  for(const[i,o]of K.tkt)if(!open.includes(i)||o.key!==S.key){K.inner.remove(o.m);o.m.material.map.dispose();o.m.material.dispose();K.tkt.delete(i);}
  let k=0;for(const i of open){const T=shiftTicket(S,i);let o=K.tkt.get(i);if(!o){const c=document.createElement('canvas');c.width=300;c.height=390;const m=new THREE.Mesh(PZ_TG,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide}));m.material.map.anisotropy=8;m.scale.set(.27,.35,1);K.inner.add(m);o={m,c,key:S.key,sig:''};K.tkt.set(i,o);}
    o.m.position.set(-3.72+k*.30,1.45,-3.56);k++;const v=[0,1,2].map(q=>meOb(K,q)).find(q=>q&&q.tk===i&&q.pl!=='x'),left=1-(S.t-S.born[i])/T.wait,a=v&&T.acts[v.st],n=v?a?a.k:T.s.length:0,m=v&&me?meWith(v)[0]:null,who=!v?'Waiting for a ramp':m?m.name+(W&&W.o===v?' is helping':' is on it'):'',sig=Math.ceil(left*24)+who+n;
    if(sig!==o.sig&&(!(K.tkD>0)||o.n!==n)){o.sig=sig;o.n=n;K.tkD=.07;meCard(K,o.c.getContext('2d'),300,390,T,{left,by:who,k:n});o.m.material.map.needsUpdate=true;}o.m.material.color.setScalar(.88);}
  K.tkD=(K.tkD||0)-dt;const o=W?K.tkt.get(W.o.tk):null;if(!K.prop){K.prop=new THREE.Mesh(PZ_TG,new THREE.MeshBasicMaterial({depthTest:false,depthWrite:false,transparent:true,color:0xc4c4c4}));K.prop.renderOrder=41;K.prop.frustumCulled=false;K.prop.rotation.z=.025;camera.add(K.prop);}
  K.prop.visible=!!o&&W.t>.3;if(K.prop.visible){if(K.prop.material.map!==o.m.material.map){K.prop.material.map=o.m.material.map;K.prop.material.needsUpdate=true;}const D=.5,hh=D*Math.tan(camera.fov*Math.PI/360),hw=hh*camera.aspect,H=Math.min(hh*1.06,hw*.95),w=H*300/390;K.prop.scale.set(w,H,1);K.prop.position.set(-hw+w*.5+hh*.07,.10*hh,-D);}}

/* ---------- people, and what E would do ---------- */
function meRoute(K){return T=>{const v=[0,1,2].map(q=>meOb(K,q)).find(q=>q&&q.tk===T.i),i=v?+v.id[1]:0,s=[-1.2,.4,1.7,3.0],k=s.findIndex((x,j)=>!K.guests.some(g=>g.slot===j&&g.st!=='out')),j=k<0?1:k,end=[s[j],-2.75];const P_=i===2?[[0,12.2],[0,7.0],[-1.45,5.0],[-1.6,1.4],[-1.3,-1.6],end]:i===1?[[0,8.4],[0,5.4],[-5.5,3.9],[-6.3,2.5],[-6.35,.2],[-6.2,-2.2],[-4.4,-2.6],end]:[[0,8.4],[0,5.4],[4.2,3.9],[4.90,2.5],[4.88,.2],[4.4,-1.8],end];let ride=0;const m=i===2?1:4;for(let q=1;q<=m;q++)ride+=Math.hypot(P_[q][0]-P_[q-1][0],P_[q][1]-P_[q-1][1]);return{path:P_,yaw:0,slot:j,ride};};}
function meSpot(K){const S=wkOn(K),sh=K.sh;if(!P.foot||SHF.work||CINE.sit||P.inside!==sh)return null;const[lx,lz]=toLocal(sh,FT.x,FT.z),a=FT.yaw-sh.g.rotation.y,fz=-Math.cos(a),fx=-Math.sin(a),front=lz>-3.6&&lz<-1.6&&Math.abs(lx)<4.5&&fz<-.3;
  if(!S)return front?['E: Talk to '+K.cook,()=>meMenu(K)]:null;
  let next=null;for(let i=0;i<3;i++){const o=meIn(K,i);if(!o)continue;const B=ME_BAY[i],g=K.guests.find(g=>g.T.i===o.tk),T=meTk(K,o),it=T&&T.who+'\'s '+(T.car?'car':'bike');if(!T||S.res.has(o.tk)||o.st>=T.acts.length||g&&g.st==='in'&&g.d<g.ride+.5)continue;const w=i===2?1.7:1.05,hl=i===2?2.4:1.7,dx=lx-B.x,dz=lz-B.z,m=meWith(o)[0];
    if(Math.abs(dx)<w+.9&&Math.abs(dz)<hl)return[m?'E: Lend '+m.name+' a hand':'E: '+it,()=>meBench(K,i)];if(!m&&!next)next=it+' is waiting '+(i===2?'in the middle':'on the '+(i?'left':'right')+' ramp');}
  return front?['E: A word with '+K.cook,()=>meMenu(K)]:next?[next,null]:null;}
function meMenu(K){const S=wkOn(K),v=wkShift(K),b=shiftBoard(K.id),R=[];
  if(!S)R.push({label:'About my own bike',sub:mePerk()<1?'A quarter off, since you know how it\'s done':'Repairs, tuning, paint, gauges',act:()=>{closeBoard();garageMenu();}},{label:v?'Put some overalls on and join in':'Do a shift on the spanners',sub:v?'One each, or both on the same one: twice as quick':'About seven minutes. Do whatever glows',price:K.job.pay,act:()=>{closeBoard();clockOn(K.id);}});
  else R.push({label:'How are we doing?',sub:S.res.size+' done, '+openTickets().length+' to go, '+(S.t<K.job.len?fmtTime(K.job.len-S.t)+' left':'just finishing off'),price:'£'+shiftSum(S).pay,act:closeBoard},{label:'Call it a day early',sub:'You\'re paid for what you\'ve done',act:()=>{closeBoard();clockOff('off');}});
  if(mePerk()===1&&_meSk.n)R.push({label:'Good jobs so far: '+_meSk.n+' of '+ME_NEED,sub:'After that you get a quarter off repairs to your own bike',act:closeBoard});
  if(b.length)R.push({label:'Best shifts',sub:b.slice(0,4).map(r=>r[0]+' £'+r[1]).join(' · '),act:closeBoard});R.push({label:S?'Back to it':'Never mind',sub:'',act:closeBoard});openMenu(K.sh.name,R);}
/* that's it mended: off it goes */
function meGive(K,o){const S=wkOn(K),T=meTk(K,o);if(!S||!T||S.res.has(T.i)||o.st<T.acts.length)return;const j=meScore(K,o,T,S);if(SHF.work&&SHF.work.o===o)leaveWork();if(!shiftDone(T.i,j.q,mePay(j.q),meTip(j.q)))return;wkTouch(K,o,{pl:'o',since:S.t});toast(starTxt(j.q)+'  '+T.who,j.say);meLearn(K,j.q);const g=K.guests.find(g=>g.T.i===T.i);if(g)g.hi=2.4;}

/* ---------- every frame, when you're near ---------- */
function meTick(K,dt,live){const sh=K.sh,me=wkOn(K),S=wkShift(K);K.t+=dt;if(!K.set){K.set=1;wkBest(K.best,K.id,K.lads);K.job.board=()=>wkBest(K.best,K.id,K.lads);K.began=i=>{const S=wkShift(K);if(!S)return;const o=[0,1,2].map(q=>meOb(K,q)).find(q=>q&&q.tk===i&&q.pl!=='x');return o?o.since:undefined;};}
  if(!S&&(K.objs.size||K.tkt.size)){K.objs.clear();K.q.length=0;for(const o of K.tkt.values()){K.inner.remove(o.m);o.m.material.map.dispose();o.m.material.dispose();}K.tkt.clear();for(const V of K.veh)if(V)V.g.visible=false;meToolsOff(K);}
  if(me&&live)meMind(K,me,dt);const inn=P.inside===sh;K.spot=live&&inn?meSpot(K):null;const d=Math.hypot(sh.x-bodyX(),sh.z-bodyZ());if(d>60||!inn&&d>34&&!S)return;
  /* a car in the middle of the floor is something to walk round */
  {const o=S&&meIn(K,2),g=o&&K.guests.find(g=>g.T.i===o.tk),on=!!o&&!(g&&g.st!=='wait'&&g.st!=='stay');if(on&&!K.rec){K.rec=[-.95,.95,-1.0,3.2];sh.rects.push(K.rec);}else if(!on&&K.rec){const i=sh.rects.indexOf(K.rec);if(i>=0)sh.rects.splice(i,1);K.rec=null;}}
  for(const g of K.guests)if(g.st==='in'||g.st==='out'){g.d+=dt*(g.st==='in'?.7:-.7);g.ph+=dt*2.6;}   /* nobody dawdles with a bike to push */
  wkGuests(K,S,dt,K.rt||(K.rt=meRoute(K)));wkBoss(K,.4,-5.1,Math.PI);if(S){mePlace(K,S,dt);meCards(K,S,dt);}wkPuffs(dt);wkHush();K.clkT=(K.clkT||0)-dt;if(K.clkT<0){K.clkT=.25;wkClock(K,S,!!me,K.job,['Shutters down in','Finishing off','mended']);}
  if(inn&&live){if(!K.inside){K.inside=true;if(!S&&K.t-K.said>60){K.said=K.t;AMB.later.push([1.6,()=>{if(P.inside===sh&&!wkShift(K))toast(K.cook,pick(K.hello));}]);}}}else K.inside=false;}
function meMind(K,S,dt){
  /* finished ones go back by themselves, a moment after they've started up. Whoever did the last bit hands it over */
  for(let i=0;i<3;i++){const o=meIn(K,i),T=o&&meTk(K,o),V=K.veh[i];if(!T||!V||V.tk!==o.tk||V.st!==o.st||o.st<T.acts.length)continue;const t=V.t-(T.acts[o.st-1].a||.2);if(t>1.9&&(o.by===S.slot||iLead()&&t>5))meGive(K,o);}
  K.mT=(K.mT||0)-dt;if(K.mT>0||!iLead())return;K.mT=.4;
  /* somebody who's given up takes it away with them */
  for(let i=0;i<3;i++){const o=meOb(K,i);if(!o)continue;if(o.pl==='i'&&S.res.has(o.tk))wkTouch(K,o,{pl:'o',since:S.t});if(o.pl==='o'){const g=K.guests.find(g=>g.T.i===o.tk&&g.key===S.key);if(S.t-o.since>3&&!g||S.t-o.since>26)wkTouch(K,o,{pl:'x'});}}
  /* a ramp's free: next, please */
  const used=new Set([0,1,2].map(i=>meOb(K,i)).filter(o=>o&&o.pl!=='x').map(o=>o.tk));for(const T of openTickets()){if(used.has(T.i))continue;for(const i of T.car?[2]:[0,1]){const c=meOb(K,i);if(c&&c.pl!=='x')continue;const o=meNew('v'+i,T);o.v=c?(c.v+1)%8200:0;o.since=Math.round(S.t*10)/10;K.objs.delete('v'+i);K.objs.set('v'+i,o);wkTouch(K,o);used.add(T.i);break;}}}

/* ---------- the job ---------- */
PLK.mechanic={name:'Garage shifts',near:'Garage shift',col:'#2a4468',fg:'#ffd84a',pri:4.1};
PLG.mechanic={f:'M12 7.200a4.800 4.800 0 1 1 0 9.600a4.800 4.800 0 0 1 0-9.600zM10.700 3.200h2.600l.4 3.400h-3.400zM10.700 20.800h2.600l.4-3.400h-3.400zM3.200 10.700v2.600l3.400.4v-3.400zM20.800 10.700v2.600l-3.400.4v-3.400zM5 6.800L6.800 5l2.700 2.100-2.400 2.400zM19 17.200L17.200 19l-2.700-2.100 2.400-2.400zM17.200 5L19 6.800l-2.100 2.700-2.400-2.400zM6.800 19L5 17.200l2.100-2.700 2.400 2.400z',c:'M14.200 12a2.200 2.200 0 1 1-4.400 0a2.200 2.200 0 1 1 4.400 0'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('garage')+1,0,'mechanic');
PALS.dot={name:'Dot',sub:'Larch Cross Garage',col:'#2a4468',i:'D',opts:()=>meChat(MEK[0])};PALS.ruedi={name:'Ruedi',sub:'Varnholt Garage',col:'#4a5a3a',i:'R',opts:()=>meChat(MEK[1])};
for(const p of['dot','ruedi']){MSG.th[p]=[];MSG.opt[p]=[];MSG.q[p]=[];MSG.un[p]=0;}
function meChat(K){const p=K.pal;return[['Where are you?',()=>{setWay(K.way);tell(p,[K.nv?'In Varnholt. Red and grey, big sign, sound of hammering. It is on your GPS.':'Larch Cross, just off the main road. If you get to the border you\'ve gone too far. It\'s on your GPS.']);}],['How does it work?',()=>tell(p,[K.nv?'Something glows. You mend it. Then something else glows.':'Point at whatever glows and hold the button. That\'s it, that\'s the trade.'])]];}
function meInvite(K){if(MSG.told[K.id]||MSG.step!==9||!P.done||P.job||SHF.on||MSG.q.dispatch.length||!K.sh||Math.hypot(K.sh.x-bodyX(),K.sh.z-bodyZ())>(K.nv?1300:2200))return;told(K.id);tell(K.pal,K.text,[['On my way',()=>{setWay(K.way);tell(K.pal,[K.nv?'Good. It is on your GPS. Old trousers.':'Good. It\'s on your GPS. Don\'t wear anything you like.']);},'me'],['Maybe later',()=>tell(K.pal,[K.nv?'Things will still be broken.':'It\'ll keep. Nothing here\'s going anywhere, that\'s the whole trouble.']),'me']]);}
let _meI=14;
addJob({flour:false,bib:'blue',len:420,more:110,pay:'£800 to £2,200',
  ticket(i,r){return meTicket(this.K,i,r);},/* there's always one waiting, and never a queue */
  due(i){const S=SHF.on,crew=1+myCrew().length;return i?S.t-S.born[i-1]>(crew>1?24:30)&&openTickets().length<=crew:S.t>1.5;},
  near(){const K=this.K;if(!K.sh)return false;if(K===MEK[0]&&(_meI-=.016)<0){if(!K.plc){K.plc=1;for(const q of MEK)if(q.sh)wkPlace(q.sh,'mechanic');}_meI=5;for(const q of MEK)meInvite(q);}return K.sh.room.done&&(SHF.on&&SHF.on.job===this||Math.abs(K.sh.x-bodyX())<80&&Math.abs(K.sh.z-bodyZ())<80);},
  far(){const K=this.K;K.inside=false;K.spot=null;for(const q of WKP){q.t=9;q.s.visible=false;}wkHush(true);if(K.rec){const i=K.sh.rects.indexOf(K.rec);if(i>=0)K.sh.rects.splice(i,1);K.rec=null;}},
  at(){return this.K.sh;},way(){return this.K.way;},home(){return P.inside===this.K.sh||P.foot&&Math.hypot(this.K.sh.x-bodyX(),this.K.sh.z-bodyZ())<14;},
  tick(dt,live){meTick(this.K,dt,live);},
  prompt(){const K=this.K,W=SHF.work;if(W&&W.o&&W.sh===K.sh)return meHint(K,W);if(K.spot)return K.spot[0];return wkOn(K)&&P.inside===K.sh?'':undefined;},
  use(){const K=this.K,W=SHF.work;if(W&&W.o&&W.sh===K.sh){if(W.t<.25)return true;const T=meTk(K,W.o);if(T&&W.o.st>=T.acts.length&&W.o.by===SHF.on.slot)meGive(K,W.o);else leaveWork();return true;}if(K.spot&&K.spot[1]){const f=K.spot[1];K.spot=null;f();return true;}return !!wkOn(K)&&P.inside===K.sh;},   /* on a shift, E never opens the garage's own menu by accident */
  start(joined){const K=this.K;if(!joined)K.objs.clear();K.q.length=0;toast(K.cook,joined?K.nv?'"A second one. Good. One each, or both on one."':'"Two of you! One each, or both on the same one."':K.start);},
  stop(why,R){const K=this.K;if(why==='left'){note(K.sh.name,'Your shift\'s over. '+K.cook+' has put your tools away');return;}
    const inn=P.inside===K.sh,bits=[{label:starTxt(R.q)+'  '+(R.q>=88?'Superb':R.q>=72?'Very good':R.q>=55?'Decent':R.n?'Room to improve':'Oh dear'),sub:pick(R.q>=55?K.end:K.poor),act:closeBoard},{label:R.n+(R.n===1?' job':' jobs')+' done',sub:(R.lost?R.lost+' took it elsewhere':'Nobody took it elsewhere')+(R.top?'. Best one: '+meTitle(R.top).toLowerCase()+' for '+R.top.who:''),act:closeBoard},{label:R.best?'Your best shift yet':'Takings',sub:'£'+(R.pay-R.tip)+' and £'+R.tip+' in tips',price:'£'+R.pay,act:closeBoard}];
    if(inn&&!phoneOpen&&why==='done')openMenu('That\'s the shift done',bits);else note(K.sh.name,'Shift done: '+starTxt(R.q)+', '+R.n+' mended, £'+R.pay);},
  quit(){return{q:0,pay:0};},hold(T){const S=SHF.on,W=SHF.work,K=this.K,over=S.t-S.born[T.i]-T.wait;const at=W&&W.o&&W.o.tk===T.i||myCrew().some(m=>{if(!m.s.hands)return false;const o=meIn(K,Math.floor((m.s.hands.id.charCodeAt(0)-48)/12));return o&&o.tk===T.i;})||[0,1,2].some(i=>{const o=meIn(K,i);return o&&o.tk===T.i&&o.st>=T.acts.length;});return over<(at?75:0);},
  fresh(T){const K=this.K;if(P.inside===K.sh)sfx('ticket-print',.35);if(!SHF.work&&T.i<3)toast(K.cook,'"'+T.who+'. Says: '+T.say[0].toLowerCase()+T.say.slice(1)+'."');},
  mateDid(T,r,name){const K=this.K;if(r.lost){note(K.sh.name,T.who+' took it elsewhere');return;}note(K.sh.name,name+' finished '+T.who+'\'s '+(T.car?'car':'bike')+': '+starTxt(r.q));const g=K.guests.find(g=>g.T.i===T.i);if(g)g.hi=2.4;},
  out(){return wkOut(this.K,mePack);},heard(s,str){wkHear(this.K,str&&meUnpack(str),6);},
  mateHands(m,s){const K=this.K,c=s.hands.id.charCodeAt(0)-48,i=Math.floor(c/12),v=ME_VK[c%12],B=ME_BAY[i];if(!B||!v)return null;const o=meOb(K,i),zp=i===2?.95:.14,V=o?meV(o,v):MEV.all,q=m.fyaw,/* they stand back to see: seen from outside, a step nearer, or their hands don't get there */nr=i===2?.42:.16,mx=m.fx-Math.sin(q)*nr,mz=m.fz-Math.cos(q)*nr,p=(x,y,z)=>{const[a,b]=toWorld(K.sh,B.x-z,B.z+x),dx=a-mx,dz=b-mz;return[dx*Math.cos(q)-dz*Math.sin(q),clamp(B.y+y,.55,1.75),dx*Math.sin(q)+dz*Math.cos(q)];};m.walk.g.position.set(mx,m.fy,mz);return[p(clamp(V.x*.6-.16,-.7,.7),V.y,zp+.12),p(clamp(s.hands.u*.6,-.7,.7),s.hands.w,zp+.06)];}},
 {id:'mechanic',K:MEK[0],pal:'dot',who:'Dot',name:'Mechanic at Larch Cross Garage',what:'Larch Cross. Punctures, brakes, batteries, and rattles that turn out to be a duck'},
 {id:'mechanic-nv',K:MEK[1],pal:'ruedi',who:'Ruedi',name:'Mechanic at Varnholt Garage',what:'Varnholt. Cold bikes, tight bolts and a man who counts his spanners'});
for(const K of MEK)K.job=shiftJob(K.id);
