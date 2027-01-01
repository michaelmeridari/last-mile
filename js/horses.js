/* ---------- the horses at Hawthorn Farm ----------
   Who they are, what they do all day, and riding them. E at the saddle, or at the mounting block, to get on; E again (or B) to get off.
   W and S go up and down through halt, walk, trot, canter and gallop, A and D steer, Space jumps. While you're up, HO.me says
   which horse, main.js leaves your feet alone, and updateHorses() moves you, places the camera and poses your body.
   Horses nobody is riding are only on your own screen. One that's being ridden, or has been left somewhere, is sent to
   your mate as well (state key HO). js/horsemodel.js makes and poses them, js/horserun.js is the timed ride. */

/* who they are. name is only what they're called to begin with: players can rename them (petName in pets.js).
   top speed, acc how readily they go, stop how readily they slow, turn how tight, wind how long before they tire,
   easy: drops back a gait if you leave him be. keen: thinks everything's a race. snack: stops for grass */
const HORSES=[
  {id:'horse-1',name:'Juniper',kind:'horse',pad:0x274a3a,say:'Bay. Steady, honest, does what you ask',top:1,acc:1,stop:1,turn:1,wind:1.15,jump:1,
    c:{c:[.27,.115,.048],c2:[.36,.19,.09],pt:[.022,.018,.017],points:1,mane:[.03,.024,.022],mane2:[.05,.035,.028],sock:[0,0,.22,0],face:1,seed:2}},
  {id:'horse-2',name:'Pewter',kind:'horse',pad:0x2b3a63,say:'Dapple grey. Light on the feet, turns like a cat, knows it',top:1.02,acc:1.15,stop:1.1,turn:1.28,wind:1.05,jump:1.08,proud:1,
    c:{c:[.50,.50,.51],c2:[.66,.655,.64],pt:[.13,.13,.14],dapple:1,mane:[.60,.59,.57],mane2:[.34,.34,.35],seed:5}},
  {id:'horse-3',name:'Marmalade',kind:'horse',pad:0x6a2230,say:'Chestnut. The fastest here, and always thinks it\'s a race',top:1.10,acc:1.35,stop:.72,turn:.90,wind:1.2,jump:1.05,keen:1,
    c:{c:[.40,.165,.055],c2:[.50,.25,.10],pt:[.17,.085,.05],mane:[.56,.33,.13],mane2:[.38,.19,.07],sock:[.24,0,.34,.30],face:2,fw:.021,fl:.60,muz:.45,seed:8,size:1.03}},
  {id:'horse-4',name:'Domino',kind:'cob',pad:0x7a1f2a,say:'Piebald cob. Big, hairy, kind, and never in a hurry',top:.82,acc:.62,stop:1.25,turn:.85,wind:1.6,jump:.92,easy:1,
    c:{c:[.045,.039,.040],c2:[.055,.046,.044],shine:1.7,pt:[.045,.04,.04],mane:[.03,.03,.03],patch:.565,ps:1.9,sock:[.4,.4,.4,.4],face:2,fw:.034,fl:.62,seed:4}},
  {id:'horse-5',name:'Bracken',kind:'pony',pad:0x2f5a34,say:'Dun Highland pony. Small, round and clever. Stops for grass',top:.79,acc:.95,stop:1.2,turn:1.42,wind:1.7,jump:.95,snack:1,
    c:{c:[.44,.335,.20],c2:[.56,.46,.31],pt:[.06,.045,.036],points:.8,mane:[.055,.045,.04],mane2:[.30,.25,.18],dun:1,seed:7,low:.98}},
  /* the Haflingers at Obertrab, in Norvale (js/alpfarm.js): chestnut, flaxen, short, square and dressed for the weather. Only ever add to the end of this list */
  {id:'horse-6',at:'alp',name:'Strudel',kind:'haf',pad:0x8a2a3a,say:'The steady one. Would carry your grandmother, and has',top:.86,acc:.95,stop:1.1,turn:1.2,wind:1.6,jump:1,
    c:{c:[.335,.175,.072],c2:[.50,.32,.17],shine:.75,pt:[.20,.105,.06],mane:[.95,.87,.68],mane2:[.78,.66,.45],face:2,fw:.022,fl:.60,muz:.55,seed:12,low:1.0}},
  {id:'horse-7',at:'alp',name:'R\u00f6sti',kind:'haf',pad:0x274a6a,say:'Golden all over, and goes off like a hot pan',top:.93,acc:1.25,stop:.85,turn:1.1,wind:1.45,jump:1.08,keen:1,
    c:{c:[.43,.255,.120],c2:[.60,.42,.24],shine:.8,pt:[.26,.14,.08],mane:[1.0,.94,.78],mane2:[.84,.73,.53],sock:[0,0,.24,.20],face:1,muz:.5,seed:15,low:1.0,size:1.02}},
  {id:'horse-8',at:'alp',name:'Fondue',kind:'haf',pad:0x3a5a34,say:'Round, warm and slow to get going. Lovely once it has',top:.80,acc:.75,stop:1.2,turn:1.05,wind:1.8,jump:.92,easy:1,
    c:{c:[.245,.112,.048],c2:[.38,.22,.11],shine:.7,pt:[.15,.08,.05],mane:[.92,.83,.64],mane2:[.70,.56,.37],face:2,fw:.034,fl:.62,muz:.6,seed:18,low:1.02}},
  {id:'horse-9',at:'alp',name:'Enzian',kind:'haf',pad:0x5a3a7a,say:'The smallest and the neatest. Aware of it',top:.88,acc:1.1,stop:1.1,turn:1.38,wind:1.4,jump:1.05,proud:1,
    c:{c:[.375,.205,.090],c2:[.55,.37,.20],shine:.85,pt:[.22,.12,.07],mane:[.98,.91,.74],mane2:[.82,.70,.50],sock:[.16,.18,.2,.2],face:1,muz:.5,seed:21,low:1.0,size:.96}},
  /* the ones by the yurt in Altanuur (js/am/alyurt.js). Nobody's horses: small, thick in the neck, dressed for any weather, and they don't live anywhere */
  {id:'horse-10',at:'yurt',name:'Thistle',kind:'pony',pad:0xb8442c,say:'Pale gold, black mane, a stripe down the back. Decides where everybody\'s going',top:.90,acc:1.05,stop:1.05,turn:1.3,wind:2,jump:1,proud:1,
    c:{c:[.60,.47,.27],c2:[.72,.61,.40],pt:[.07,.05,.04],points:.7,mane:[.05,.04,.035],mane2:[.16,.12,.09],dun:1,seed:31,low:1.0}},
  {id:'horse-11',at:'yurt',name:'Smoke',kind:'pony',pad:0x2f5fa0,say:'Grey, and not always there when you look twice',top:.94,acc:1.2,stop:.95,turn:1.35,wind:1.9,jump:1.08,
    c:{c:[.40,.40,.415],c2:[.55,.55,.55],pt:[.09,.09,.10],points:.8,dapple:1,mane:[.12,.12,.13],mane2:[.34,.34,.35],seed:34,low:.98}},
  {id:'horse-12',at:'yurt',name:'Argument',kind:'pony',pad:0xd09a2c,say:'Red, quick, and has a different idea',top:1.0,acc:1.4,stop:.75,turn:1.1,wind:1.7,jump:1.1,keen:1,
    c:{c:[.42,.17,.06],c2:[.54,.28,.12],pt:[.14,.07,.04],mane:[.30,.13,.05],mane2:[.46,.25,.11],face:2,fw:.020,fl:.58,sock:[0,0,.22,.20],seed:37,low:.97}},
  {id:'horse-13',at:'yurt',name:'Button',kind:'pony',pad:0x3f8f86,say:'Patched like a quilt. Will walk to the end of the world, but not trot',top:.80,acc:.75,stop:1.25,turn:1.15,wind:2.2,jump:.92,easy:1,
    c:{c:[.25,.13,.065],c2:[.34,.20,.11],pt:[.06,.045,.04],patch:.56,ps:1.7,mane:[.07,.05,.045],mane2:[.72,.66,.56],sock:[.32,.32,.32,.32],face:1,seed:41,low:1.02}},
  {id:'horse-14',at:'yurt',name:'Moth',kind:'pony',pad:0x7a3a6a,say:'Cream all over. Follows you about, a little way off, and then not so far off',top:.86,acc:1,stop:1.15,turn:1.4,wind:1.8,jump:1,snack:1,
    c:{c:[.74,.67,.54],c2:[.80,.75,.64],pt:[.42,.35,.28],mane:[.84,.79,.68],mane2:[.68,.60,.47],seed:44,low:.96}},
  /* the camels at the well in Tamarrakh (js/am/tamarrakh.js, TMPEN). They trot and canter for hours, and stay where you leave them */
  {id:'camel-1',at:'tam',name:'Duchess',kind:'camel',pad:0x7a1f3a,say:'Pale cream. Looks down on everybody, and has the neck for it',top:.84,acc:.85,stop:1,turn:.95,wind:5,jump:.3,proud:1,
    c:{c:[.66,.56,.41],c2:[.76,.68,.54],pt:[.20,.145,.10],mane:[.54,.42,.27],mane2:[.72,.61,.44],muz:.45,shine:.6,seed:61,size:1.02}},
  {id:'camel-2',at:'tam',name:'Biscuit',kind:'camel',pad:0x1f5a6a,say:'Sandy and steady. Has carried beginners before, and they mostly stayed on',top:.82,acc:.95,stop:1.15,turn:1.1,wind:5.5,jump:.3,
    c:{c:[.50,.385,.245],c2:[.64,.53,.37],pt:[.13,.095,.07],mane:[.34,.235,.13],mane2:[.50,.38,.24],muz:.5,shine:.6,seed:64}},
  {id:'camel-3',at:'tam',name:'Thunder',kind:'camel',pad:0xb0702a,say:'Dark brown and very slow. Named by an optimist',top:.72,acc:.6,stop:1.25,turn:.9,wind:6,jump:.3,easy:1,
    c:{c:[.135,.078,.045],c2:[.22,.14,.085],pt:[.04,.028,.022],mane:[.055,.034,.024],mane2:[.12,.075,.048],muz:.5,shine:.8,seed:68,size:1.05}},
  {id:'camel-4',at:'tam',name:'Rocket',kind:'camel',pad:0x2f4a8a,say:'Rust red and very keen. Goes off first and asks where to afterwards',top:.90,acc:1.25,stop:.8,turn:1.05,wind:4,jump:.3,keen:1,
    c:{c:[.42,.185,.072],c2:[.54,.30,.15],pt:[.13,.065,.04],mane:[.27,.105,.042],mane2:[.42,.20,.09],muz:.5,shine:.7,seed:72,size:.98}},
  /* two ordinary horses, very much not from round here, who turned up at the yurt one spring and like the company */
  {id:'horse-15',at:'yurt',name:'Harvest',kind:'horse',pad:0x35507e,say:'A big palomino. Came for the grass, stayed for the ponies. They come up to his elbow',top:1.03,acc:1.05,stop:1.05,turn:1.05,wind:1.6,jump:1.1,
    c:{c:[.62,.42,.19],c2:[.74,.57,.33],shine:1.2,pt:[.34,.23,.12],mane:[.93,.88,.76],mane2:[.80,.72,.56],sock:[0,.24,.30,.30],face:1,muz:.5,seed:51,size:1.05}},
  {id:'horse-16',at:'yurt',name:'Midnight',kind:'horse',pad:0x8a2a3a,say:'Black, tall and very polite. Stands at the back so everybody can see',top:1.07,acc:1.2,stop:1.05,turn:1.1,wind:1.5,jump:1.12,proud:1,
    c:{c:[.030,.026,.027],c2:[.048,.040,.040],shine:2,pt:[.022,.02,.02],mane:[.018,.016,.017],mane2:[.035,.03,.032],face:3,sock:[0,0,0,.20],seed:55,size:1.04}},
  /* the three at Snow at the Door, in the Hidden Peaks (js/yu/yusnow.js) */
  {id:'horse-17',at:'snow',name:'Inkstone',kind:'horse',pad:0x8a1f26,say:'Black from end to end. Invisible at night, and uses it',top:1.06,acc:1.15,stop:1.05,turn:1.15,wind:1.8,jump:1.1,proud:1,
    c:{c:[.026,.023,.025],c2:[.042,.036,.038],shine:2.1,pt:[.02,.018,.019],mane:[.016,.014,.016],mane2:[.03,.026,.029],seed:77,size:1.0}},
  {id:'horse-18',at:'snow',name:'Persimmon',kind:'horse',pad:0x1f5a4c,say:'Orange, warm, and glad it\'s you. Was hoping it would be',top:1.0,acc:1.05,stop:1.1,turn:1.2,wind:1.9,jump:1.02,
    c:{c:[.46,.20,.065],c2:[.58,.32,.14],shine:1.1,pt:[.20,.09,.045],mane:[.70,.46,.22],mane2:[.50,.27,.11],sock:[.18,0,.22,.22],face:1,muz:.5,seed:81,size:.97}},
  {id:'horse-19',at:'snow',name:'First Snow',kind:'horse',pad:0x35507e,say:'White. You\'ll lose her in the paddock about twice a day',top:.97,acc:.9,stop:1.15,turn:1.1,wind:2,jump:1,easy:1,
    c:{c:[.72,.72,.73],c2:[.82,.81,.80],pt:[.34,.33,.34],mane:[.86,.85,.84],mane2:[.66,.66,.68],seed:84,size:.98}},
  /* and three at the Gathering (js/am/algather.js), for whoever turns up without one */
  {id:'horse-20',at:'gath',name:'Sparrow',kind:'pony',pad:0x2f5fa0,say:'Small, brown and already moving. Has never lost on purpose',top:1.0,acc:1.35,stop:.9,turn:1.25,wind:2.4,jump:1,keen:1,
    c:{c:[.27,.16,.085],c2:[.40,.26,.15],pt:[.06,.045,.04],points:.7,mane:[.06,.045,.04],mane2:[.20,.14,.10],seed:91,low:.97}},
  {id:'horse-21',at:'gath',name:'Kettle',kind:'pony',pad:0xc8452c,say:'Silver grey. Takes a while to warm up, and then there\'s no stopping it',top:1.04,acc:.8,stop:1.1,turn:1.1,wind:2.8,jump:1,
    c:{c:[.50,.50,.51],c2:[.64,.64,.64],pt:[.16,.16,.17],points:.6,dapple:1,mane:[.78,.77,.75],mane2:[.50,.50,.51],seed:94,low:1}},
  {id:'horse-22',at:'gath',name:'Second Thoughts',kind:'pony',pad:0xd09a2c,say:'Spotted, clever, and wants it noted that this was your idea',top:.97,acc:1.1,stop:1.1,turn:1.4,wind:2.6,jump:1,snack:1,
    c:{c:[.62,.55,.45],c2:[.72,.66,.57],pt:[.20,.13,.09],patch:.42,ps:2.6,mane:[.24,.15,.10],mane2:[.60,.52,.42],sock:[.3,0,.3,.3],face:1,seed:97,low:.99}}];
/* what to call one, what it eats out of your hand, and its voice: never a horse's from a camel */
const horseCamel=i=>HORSES[i].kind==='camel',horseWord=i=>horseCamel(i)?'camel':HORSES[i].kind==='pony'?'pony':'horse',horseVoice=(q,n)=>q.d.kind!=='camel'?n:SFX['camel-groan']?'camel-groan':'';
const SNOWY=(x,z,y)=>{if(z>-36000||x<30000)return false;const l=landOf(x,z),w=x<62700?anW(x,z):0;/* in the wild north of Altanuur it starts higher up: js/am/alnorth.js */return l==='yunhai'?(y??groundH(x,z))>1240+anLift(x)*w:l==='altanuur'&&w>.4&&(y??groundH(x,z))>1680;};
const inTam=(x,z)=>landOf(x,z)==='tamarrakh';
const horseName=i=>petName(HORSES[i].id,HORSES[i].name);
/* HO: you. me which horse you're on (-1 none), fav your favourite (chosen: whether you chose), carrots in your pocket */
const HO={me:-1,fav:0,chosen:false,carrots:0,gt:0,st:0,held:0,shold:0,look:0,lookP:0,lookT:0,sy:0,sp:0,fx:0,fz:0,t:0,ja:0,jq:0,jv:0,tired:0,lead:0,leadT:0,off:false,hudT:0,on:false,kind:'grass',far:0,nag:0,v:0,cy:0,near:false,sig:'',lone:0,eager:0,left:-1,rein:0,refuse:0,last:-1};
/* each horse. mode: stall, paddock, tied (saddled by the block), out (left somewhere), home (on the way back), me, mate */
const HSS=HORSES.map((d,i)=>({i,d,H:null,mode:'stall',x:0,y:0,z:0,yaw:0,v:0,g:0,ph:Math.random(),lead:0,st:0,t:Math.random()*8,tx:0,tz:0,graze:0,look:0,lookP:0,blink:0,bt:Math.random()*4,sw:0,swt:3,ear:[0,0],et:[0,0],pat:0,munch:0,left:0,way:null,ja:0,own:null,rest:0,rt:5,seed:i*7.3+1,land:[0,0,0,0]}));
/* where they live. Every horse knows its own (q.S): the same things in the same words, so the rest of this file needn't know which farm it is.
   n: how many boxes along; box, tied, block: places, in the farm's own metres; yaw: which way they look out; flat: the yard's height, or null */
const HSITE={haw:{k:'haw',F:HY,name:'Hawthorn Stables',yaw:HY?HY.rot:0,pad:HY&&HY.pad,get ring(){return HYG.ring;},tied:[2.32,31.5],box:n=>[HYG.box[n].x,HYG.box[n].z+.98],flat:hyFlat,out:[-15.5,33,-Math.PI/2],get block(){return HYG.spots.block;},get tack(){return HYG.tack;},get carrots(){return HYG.spots.carrots;},key:'lm-horse',T:HTK,box0:[-20,16,16,50],
    /* the way home, once it's in sight of the place. in: is it in the yard already? */
    home(u,v,in_,to,n){const L=[],b=HYG.box[n];if(!in_){if(v<16)L.push([.4,12.5]);if(v<22)L.push([.4,17],[.4,24]);else if(u>14)L.push([22,38],[15,36.2],[11,35.5]);else L.push([22,38],[15,36.2],[11,35.5]);}
      if(to==='tied')L.push([5.2,37],[2.6,36.4],this.tied);else if(to==='stall')L.push([b.x,b.z-4.2],[b.x,b.z-1.6],[b.x,b.z+2.6]);else L.push([-13,33],[-17.5,33],[-24,33],[-30,36]);return L;}},
  alp:{k:'alp',F:AF.ok?AF:null,name:'Obertrab',yaw:AF.rot+Math.PI,pad:AF.pad,ring:[45,-8],tied:[-3.4,-10.3],box:n=>[2.1+n*3.6,-15.0],flat:(x,z)=>AF.ok&&AF.inR(x,z,AF.yard,0)?surfaceH(x,z):null,out:[21.5,-4.3,Math.PI/2],block:[-2.25,-10.2],tack:[16.6,-13.2],carrots:[14.6,-13.0],key:'lm-horse-alp',T:AF.T,box0:[-12,24,-16,2],
    home(u,v,in_,to,n){const L=[],x=this.box(n)[0];if(!in_){if(v<-12)L.push([22.5,-28],[22.5,-12],[20,-8]);else L.push([-24,14.5],[-4,8]);}
      if(to==='tied')L.push([-3.6,-4],this.tied);else if(to==='stall')L.push([x,-9],[x,-12.4],[x,-15.2]);else L.push([20,-4.3],[26,-4.3],[34,-5],[38,-3]);return L;}},
  /* wild: there's no stall and no fence. pad: how far they wander; ring, rr: the yurt, which they go round; tied, block: the hitching line and the stone beside it */
  yurt:{k:'yurt',wild:true,far:26000/* they know the way across: js/am/alnorth.js */,F:AY.lane?AY:null,name:'The wild ones',yaw:Math.PI/2,pad:[-46,50,-44,40],ring:[0,1.5],rr:8.6,tied:[11.6,5.2],box:n=>[18+n*3,-14],flat:()=>null,out:[14,6,0],block:[11.9,6.75],tack:[14.6,4.0],carrots:[8.4,8.2],key:'lm-horse-yurt',T:AY.T,box0:[-12,20,-12,16],
    home(u,v,in_,to,n){return to==='tied'?[[u>9?16:5,12],[13.5,8],this.tied]:[[Math.sign(u||1)*(13+n*4),10+n*3]];}},
  /* three boxes under a roof with its corners up, and a paddock in the snow. SNF's in js/am/yupark.js */
  snow:{k:'snow',far:26000,F:typeof SNF!=='undefined'&&LANDS.yunhai?SNF:null,name:'Snow at the Door',yaw:195*Math.PI/180+Math.PI,pad:[-10,5.5,4.4,19],ring:[-2.5,12],tied:[7.8,2.5],box:n=>[-3.6+n*3,-1.25],flat:(x,z)=>{const[u,v]=SNF.L(x,z);return u>-5.6&&u<5.6&&v>-5&&v<3.6?SNF.y:null;},out:[2,3.1,Math.PI/2],block:[8.95,2.6],tack:[4.75,-.9],carrots:[5.9,1.0],key:'lm-horse-snow',T:null,box0:[-8,11,-6,6],
    home(u,v,in_,to,n){const L=[],x=this.box(n)[0];if(!in_)L.push([9.5,9]);if(to==='tied')L.push([7.8,6.4],[7.8,4],this.tied);else if(to==='stall')L.push([x,3.1],[x,1.4],[x,-1.3]);else L.push([2,3.1],[2,7],[0,9]);return L;}},
  /* the Gathering's: GA's in js/am/algather.js. They wander east of the tents, and the line is beside the start */
  gath:{k:'gath',wild:true,far:26000,F:typeof GA!=='undefined'&&GA.lane?GA:null,name:'The Gathering',yaw:0,pad:[58,96,-22,10],ring:[38,10],rr:6.5,tied:[36.6,-17.2],box:n=>[62+n*5,-8],flat:()=>null,out:[40,-13,0],block:[35.2,-16.2],tack:[44.5,-15.6],carrots:[31,-15.2],key:'lm-horse-gath',T:GA.T,box0:[26,70,-22,0],
    home(u,v,in_,to,n){return to==='tied'?[[u>40?52:24,-8],[36.6,-9],this.tied]:[[64+n*5,-6+n*3]];}},
  /* the camels: the same idea, nearer together, by the well. Nothing at all until its country's there */
  tam:{k:'tam',wild:true,F:typeof TMPEN!=='undefined'?TMPEN:null,name:'The camels',yaw:Math.PI/2,pad:[-18,18,-18,18],ring:[0,0],rr:7.2,tied:[6,0],box:n=>[10+n*2.8,-9],flat:()=>null,out:[9,2,0],block:[6.3,1.6],tack:[8.9,-1.4],carrots:[8.6,1.6],key:'lm-horse-tam',T:null,box0:[-4,14,-6,8],
    home(u,v,in_,to,n){return to==='tied'?[[u>5?11:4,8],[9.4,3],this.tied]:[[Math.sign(u||1)*(10+n*2),6+n*2]];}}};
for(const k in HSITE){const S=HSITE[k];S.H=HSS.filter(q=>(q.d.at||'haw')===k);S.H.forEach((q,n)=>{q.S=S;q.n=n;});S.fav=S.H[0].i;S.chosen=false;S.W=(a,b)=>S.F.W(a,b);S.L=(x,z)=>S.F.L(x,z);S.TW=()=>S.F.W(...S.tied);S.kinds=[...new Set(S.H.map(q=>q.d.kind))];S.made=S.set=false;
  try{const f=localStorage.getItem(S.key),q=S.H.find(q=>q.d.id===f);if(q){S.fav=q.i;S.chosen=true;}}catch(_){}}
const HSL=Object.values(HSITE).filter(S=>S.F);
/* the farm you're nearest to, or the one your horse belongs to */
const horseSite=()=>{if(HO.me>=0)return HSS[HO.me].S;let b=HSL[0],bd=1e12;for(const S of HSL){const d=(bodyX()-S.F.x)**2+(bodyZ()-S.F.z)**2;if(d<bd){bd=d;b=S;}}return b;};
if(HY)buildHorseYard();
const _hv=new THREE.Vector3(),_hv2=new THREE.Vector3(),_hv3=new THREE.Vector3();

/* ================= the ground, and what's in the way ================= */
/* the ground as you see it: the yard and roads where there are any, and otherwise the land as it's drawn */
function horseY(x,z,y){if(AF.near(x,z))return surfaceH(x,z,y);const f=hyFlat(x,z);if(f!==null)return f;const d=deckAt?deckAt(x,z,y):null;if(d!==null)return d;if(courtAt&&courtAt(x,z)||onQuay(x,z))return surfaceH(x,z,y);const r=roadAt(x,z,y);if(r&&r.d<r.r.half+3.2)return surfaceH(x,z,y);if(z<NV_Z&&nvEdge(x,z)<33)return groundH(x,z);/* where the ground's drawn in fine squares, that's the ground */const L=LANDX.length?landX(x,z):null;if(L&&L.edge&&L.ground&&L.edge(x,z)<33)return groundH(x,z);return meshH(x,z)??groundH(x,z);}
/* no way through for a horse at this height: '' if it's clear. hop is how far off the ground its feet are */
function horseBar(x,z,y,hop,R){const c=collideWorld(x,z,R||.42,y+(hop||0));if(c.hit)return'wall';if(skHitTree(x,z,.42))return'tree';if(!hop&&deep(x,z,surfaceH(x,z,y)))return'water';
  if(deckAt&&deckAt(x,z,y)!==null||shellAt(x,z)||HBLD.some(b=>Math.abs(b.x-x)<26&&Math.abs(b.z-z)<26&&b.levels[0].ok(...toLocal(b,x,z))))return'wall';
  if(borderHold(x,z,.9,'foot').hit||trackHold('foot',x,z,.6))return'wall';const b=HY&&HY.block;if(b&&Math.abs(x-HY.x)<80&&Math.abs(z-HY.z)<80){const[u,v]=HY.L(x,z);if(u>b[0]-.3&&u<b[1]+.3&&v>b[2]-.55&&v<b[3]+.3)return'wall';}
  if(railDist(x,z)<4.5){const r=roadAt(x,z,y);if(!(r&&r.on))return'rail';}return'';}
/* low enough to jump: solid at your feet and clear over the top */
const horseHop=(x,z,y)=>!!collideWorld(x,z,.30,y+.05).hit&&!collideWorld(x,z,.30,y+.62).hit&&!skHitTree(x,z,.3);
function horseFloor(x,z,y){if(inTam(x,z))return'sand';if(SNOWY(x,z,y)){const r=roadAt(x,z,y);return r&&r.on&&r.r.cls!=='yupath'&&!r.r.wild?'road':'snow';}if(landOf(x,z)==='norvale'){const r=roadAt(x,z,y);return r&&r.on&&r.r.cls!=='lane'?'road':'snow';}const f=hyFlat(x,z);if(f!==null)return'sand';const n=HTK.near(x,z);if(n&&n.d<HTK.wide(n.s)+.2){const r=roadAt(x,z,y);if(!(r&&r.d<r.r.half))return'sand';}const r=roadAt(x,z,y);if(r&&r.on&&r.r.cls!=='algrass'&&!r.r.wild||courtAt&&courtAt(x,z))return'road';return'grass';}
/* ================= sounds made from nothing =================
   There are no recordings of a horse yet, so these are worked out here: thumps, clicks and filtered breath, a few takes of
   each, put in SFX under the names a recording would have. If one is ever made, loadClips() puts it in the same place. */
const HSND={
  /* a shoe on stone: a hollow knock with a click on the front of it */
  'hoof-road':[4,.13,(t,N,r)=>.55*N.ring(780*r,.013)+.34*N.ring(1650*r,.007)+.16*N.ring(2900*r,.004)+.55*N.ring(128*r,.030)+.35*N.band(2400,.8)*Math.exp(-t/.004)],
  'hoof-grass':[4,.22,(t,N,r)=>.95*N.ring(72*r*(1+.5*Math.exp(-t/.02)),.042)+.60*N.low(420)*Math.exp(-t/.034)+.10*N.band(2600,.7)*Math.exp(-Math.abs(t-.03)/.03)],
  'hoof-sand':[4,.20,(t,N,r)=>.62*N.ring(84*r*(1+.5*Math.exp(-t/.02)),.034)+.55*N.band(1100*r,.7)*Math.min(1,t/.006)*Math.exp(-t/.040)],
  /* breath down the nose, with the lips going */
  'horse-snort':[2,.62,(t,N,r)=>{const e=Math.min(1,t/.045)*Math.exp(-Math.max(0,t-.10)/.17),q=.5+.5*Math.sin(6.283*(26*r*t-9*t*t));return e*(1.1*N.band(760*r,.9)+.5*N.band(1900,.8))*(.30+.70*q*q);}],
  'horse-nicker':[2,.85,(t,N,r)=>{const e=Math.sin(Math.PI*Math.min(1,t/.85))**1.4;return e*(.9*N.low(620*r)+.35*N.band(1300,.9))*(.72+.28*Math.sin(6.283*13*r*t));}],
  /* a carrot */
  'horse-munch':[2,1.5,(t,N,r)=>{const k=t%.36,on=t<1.44?Math.min(1,k/.012)*Math.exp(-k/.060):0,on2=k>.10?Math.exp(-(k-.10)/.05)*.45:0;return(on+on2)*(N.band(1750*r,1.1)*(N.grain(170)>.35?1.5:.25)+.5*N.low(500));}],
  'horse-land':[2,.34,(t,N,r)=>{const u=t-.075;return .95*N.ring(62*r,.055)+.6*N.low(380)*Math.exp(-t/.045)+(u>0?.75*Math.sin(6.283*70*u)*Math.exp(-u/.05)+.5*N.band(900,.7)*Math.exp(-u/.05):0);}],
  /* leather taking somebody's weight: it sticks and slips */
  'horse-mount':[2,.62,(t,N,r)=>{const f=34*r+46*Math.sin(Math.PI*t/.62),ph=(N.ph=(N.ph||0)+f/N.sr)%1,e=Math.sin(Math.PI*Math.min(1,t/.62))**1.3;return e*(.8*N.reson(560*r,9,Math.exp(-ph*16))+.5*N.reson2(1180*r,8,Math.exp(-ph*16)))+.10*e*N.low(700);}]};
function horseSounds(){if(HO.snd||!audio||!audio.ac)return;HO.snd=true;const ac=audio.ac,sr=ac.sampleRate,rnd_=mulberry(77);
  for(const k in HSND){if(SFX[k])continue;const[n,len,f]=HSND[k],L=[];for(let a=0;a<n;a++){const M=Math.floor(sr*len),b=ac.createBuffer(1,M,sr),d=b.getChannelData(0),r=.90+.20*rnd_();let t=0,w=0;
      /* small filters, each remembering where it had got to */
      const S={},bq=(id,x,f0,Q)=>{const s=S[id]||(S[id]=[0,0]),g=2*Math.sin(Math.PI*Math.min(.22,f0/sr)),h=x-s[0]-s[1]/Q;s[1]+=g*h;s[0]+=g*s[1];return s;};
      const N={sr,ring:(f0,tau)=>Math.sin(6.28319*f0*t)*Math.exp(-t/tau),low:f0=>bq('l'+f0,w,f0,.8)[0]*2.2,band:(f0,Q)=>bq('b'+f0,w,f0,Q)[1]*1.1,reson:(f0,Q,x)=>bq('r',x,f0,Q)[1],reson2:(f0,Q,x)=>bq('s',x,f0,Q)[1],grain:g=>{if(!(N.gt>t)){N.gt=t+1/g;N.gv=rnd_();}return N.gv;}};
      let pk=0;for(let i=0;i<M;i++){t=i/sr;w=rnd_()*2-1;const v=f(t,N,r)*Math.min(1,(M-i)/(sr*.012));d[i]=isFinite(v)?v:0;pk=Math.max(pk,Math.abs(d[i]));}const g=.82/(pk||1);for(let i=0;i<M;i++)d[i]*=g;L.push(b);}
    if(!SFX[k])SFX[k]=L;}}

const HNAMES={snow:['hoof-snow','hoof-sand',.24],grass:['hoof-grass','step-grass',.30],sand:['hoof-sand','step-grass',.22],road:['hoof-road','step-pave',.42]};
function hoofSound(q,kind,mine,v){/* no shoes on a camel, only cushions */const cam=q.d.kind==='camel';if(cam&&kind!=='snow')kind='sand';const[n,f,k]=HNAMES[kind],own=!!SFX[n],vol=(own?.50:k)*(cam?.55:1)*(.45+.55*clamp(v/8,0,1))*(.85+.3*Math.random());if(mine)sfx(own?n:f,vol*(own?.7:1));else sfxAt(own?n:f,vol*1.8,q.x,q.y+.1,q.z);}

/* ================= standing them up ================= */
const horseTaken=i=>{for(const m of COOP.mates.values())if(m.s.ho&&m.s.ho.i===i&&awake(m.s))return m;return null;};
/* where each belongs when nobody has it: your favourite tied up saddled by the block, one or two in their boxes, the rest out at grass; all in at night */
function horsePost(i){if(HSS[i].S.wild)return HSS[i].S.chosen&&i===HSS[i].S.fav?'tied':'paddock';const n=W.hour>20.6||W.hour<6.2;if(i===HSS[i].S.fav)return'tied';return n?'stall':HSS[i].d.snack||(HSS[i].n+Math.floor(W.day||0))%5<3?'paddock':'stall';}
function horseSettle(q){const S=q.S,HYL=S.W,m=q.mode=horsePost(q.i);q.v=0;q.g=0;q.graze=0;q.way=null;q.own=null;q.ja=0;q.left=0;q.st=0;
  if(m==='tied'){[q.x,q.z]=S.TW();q.yaw=S.yaw;}
  else if(m==='stall'){[q.x,q.z]=HYL(...S.box(q.n));q.yaw=S.yaw;}
  else{const p=S.pad,r=mulberry(q.i*77+(W.day|0)*13+5);[q.x,q.z]=HYL(lerp(p[0]+5,p[1]-5,r()),lerp(p[2]+5,p[3]-6,r()));q.yaw=r()*6.28;q.tx=q.x;q.tz=q.z;q.t=r()*9;}
  q.y=horseY(q.x,q.z);q.tack=m==='tied'&&!q.bare;}
function horseReady(q){if(q.H)return true;const H=q.H=makeHorse(q.d.kind,q.d.c,q.d.pad);H.rein=horseReins();H.g.add(H.rein.m);H.in=false;return true;}

/* ---- the reins: from the bit to your hands, and a loop between ---- */
function horseReins(){const N=9,n=(N*2+5)*2,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),nn=new Float32Array(n*3),I=[];for(let i=1;i<n*3;i+=3)nn[i]=1;const st=(o,k)=>{for(let i=1;i<k;i++)I.push(o+i*2-2,o+i*2-1,o+i*2,o+i*2-1,o+i*2+1,o+i*2);};st(0,N);st(N*2,N);st(N*4,5);
  g.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setIndex(I);const m=new THREE.Mesh(g,horseReins.m||(horseReins.m=worldFX(new THREE.MeshPhongMaterial({color:0x2a170c,specular:0x181410,side:THREE.DoubleSide}),{key:'hrein',beam:false,emissive:BEAM_SOFT})));m.frustumCulled=false;return{m,p,N};}
/* hands: two points in the horse's own space. slack: how much they hang */
function horseReinTo(H,hands,slack,loop){const R=H.rein,p=R.p,N=R.N,bit=H.B.o.bit,J=H.J;let o=0;const put=(x,y,z,w)=>{p[o++]=x;p[o++]=y-w;p[o++]=z;p[o++]=x;p[o++]=y+w;p[o++]=z;};H.b.head.updateWorldMatrix(true,false);const M=_hrm.copy(H.g.matrixWorld).invert().multiply(H.b.head.matrixWorld);
  for(const s of[0,1]){const e=s?1:-1;_hv.set(e*(bit[0]+.008)-J.head[0],bit[1]-J.head[1],bit[2]-.0-J.head[2]).applyMatrix4(M);const h=hands[s];for(let i=0;i<N;i++){const t=i/(N-1),q=Math.sin(Math.PI*t);/* round the neck, not through it */const x=lerp(_hv.x,h[0],t),w=q*.085;put(x+e*w*(1-.4*t),lerp(_hv.y,h[1],t)-q*slack,lerp(_hv.z,h[2],t),.0085);}}
  const a=hands[0],b=hands[1];for(let i=0;i<5;i++){const t=i/4,q=Math.sin(Math.PI*t);put(lerp(a[0],b[0],t),lerp(a[1],b[1],t)-q*(loop??.13),lerp(a[2],b[2],t)+q*.03,.0085);}
  R.m.geometry.attributes.position.needsUpdate=true;}
const _hrm=new THREE.Matrix4();

/* ================= a horse with nothing to do ================= */
/* anybody it might take an interest in: people on foot close by */
function horseFolk(){const L=[];if(P.foot&&!P.inside&&HO.me<0)L.push([FT.x,FT.z,FT.y||0]);for(const m of COOP.mates.values())if(m.s.foot&&!m.s.inside&&!(m.s.ho&&m.s.ho.on))L.push([m.fx,m.fz,m.fy]);return L;}
const _hturn=(q,a,rate)=>{const d=Math.atan2(Math.sin(a-q.yaw),Math.cos(a-q.yaw));q.yaw+=clamp(d,-rate,rate);return d;};
/* walk or trot towards a spot; true once there. free: through doors and gates that would stop anybody else */
function horseGo(q,x,z,v,dt,free){const dx=x-q.x,dz=z-q.z,l=Math.hypot(dx,dz);if(l<.35){q.want=0;return true;}const d=_hturn(q,Math.atan2(-dx,-dz),dt*(1.5+(l<3?1:0)));q.want=Math.abs(d)>1.1?.35:Math.min(v,.5+l*.9);
  if(!free&&q.v>.05){const fx=-Math.sin(q.yaw),fz=-Math.cos(q.yaw);if(horseBar(q.x+fx*1.5,q.z+fz*1.5,q.y,0,.4)){q.want=.4;q.yaw+=dt*1.6*(q.i%2?1:-1);q.bar=(q.bar||0)+dt;}else q.bar=0;}return false;}
function horseIdle(q,dt,folk,near){const S=q.S,HYL=S.W,o=q.H.o,T=FX.time.value;q.t-=dt;q.want=0;let gz=0,lk=null;
  let f=null,fd=9;for(const p of folk){const d=Math.hypot(p[0]-q.x,p[1]-q.z);if(d<fd){fd=d;f=p;}}
  if(q.mode==='paddock'){const p=S.pad,[u,v]=S.L(q.x,q.z);
    /* somebody at the fence: over to see if they've brought anything */
    if(f&&fd<8.5&&q.shy!==1){const[a,b]=S.L(f[0],f[1]),ta=clamp(a,p[0]+1.5,p[1]-1.5),tb=clamp(b,p[2]+1.5,p[3]-1.5),out=a<p[0]||a>p[1]||b<p[2]||b>p[3],[x,z]=HYL(ta,tb),l=Math.hypot(x-q.x,z-q.z);if(HSS.some(h=>h!==q&&h.mode==='paddock'&&Math.hypot(h.x-x,h.z-z)<1.5&&Math.hypot(h.x-x,h.z-z)<l)){lk=f;}else if(out&&l>.7)horseGo(q,x,z,1.5,dt,true);else if(!out&&fd>2.6)horseGo(q,f[0],f[1],1.4,dt,true);else _hturn(q,Math.atan2(-(f[0]-q.x),-(f[1]-q.z)),fd>1.5?dt*1.2:0);lk=f;q.t=Math.max(q.t,2);}
    else{if(q.t<0){const r=Math.random();q.t=r<.62?14+Math.random()*22:5+Math.random()*7;q.gz=r<.75;if(r<.75||r>.9){const a=Math.random()*6.28,l=r>.95?26:3+Math.random()*7,[x,z]=[u+Math.cos(a)*l,v+Math.sin(a)*l];let X=clamp(x,p[0]+2,p[1]-2),Z=clamp(z,p[2]+2,p[3]-2);const g=S.ring;{const R=S.rr||2.3,l=Math.hypot(X-g[0],Z-g[1]);if(l<R+.4){if(S.rr){const k=(R+2)/(l||1);X=g[0]+(X-g[0]||1)*k;Z=g[1]+(Z-g[1])*k;}else X=g[0]+3;}}[q.tx,q.tz]=HYL(X,Z);q.go=r>.95?3.6:.9;q.moving=true;}}
      if(q.moving){const g=HYL(...S.ring);if(Math.hypot(q.x-g[0],q.z-g[1])<(S.rr||2.3)&&!q.dodge)q.dodge=1;if(horseGo(q,q.tx,q.tz,q.go,dt,true)||q.t<0)q.moving=false;const[a,b]=S.L(q.x,q.z),dx=a-S.ring[0],dz=b-S.ring[1],l=Math.hypot(dx,dz);const R=S.rr||2.2;if(l<R){const[x,z]=HYL(S.ring[0]+dx/l*R,S.ring[1]+dz/l*R);q.x=x;q.z=z;}}
      gz=q.gz&&(!q.moving||q.go<1)?1:0;
      for(const h of S.H)if(h!==q&&h.mode==='paddock'){const dx=q.x-h.x,dz=q.z-h.z,l=Math.hypot(dx,dz);if(l<2.3&&l>.01){const[a,b]=S.L(q.x+dx/l*dt*.7,q.z+dz/l*dt*.7);if(a>p[0]+1.5&&a<p[1]-1.5&&b>p[2]+1.5&&b<p[3]-1.5)[q.x,q.z]=HYL(a,b);}}}}
  else if(q.mode==='out'&&q.d.kind==='camel'&&inTam(q.x,q.z)){/* where you left it is where it is, for as long as you're in the desert as well */
    if(f&&fd<7)lk=f;if(q.come)horseCome(q,dt);q.left=inTam(bodyX(),bodyZ())||q.own!=='me'?0:q.left+dt;if(q.left>20)horseSettle(q);}
  else if(q.mode==='out'){if(!P.inside)q.left+=dt;const d=HO.me<0&&P.foot?Math.hypot(FT.x-q.x,FT.z-q.z):99;gz=horseFloor(q.x,q.z,q.y)==='grass'&&d>3?1:0;if(f&&fd<6)lk=f;
    /* it waits a good while for you, and less long if you've gone right off */
    if(q.left>(d>90?35:S.flat(q.x,q.z)!==null?25:110)&&d>4){q.mode='home';q.left=0;q.way=null;if(q.own==='me'&&S.flat(q.x,q.z)===null)toast(horseName(q.i),'Off home. They know the way');}}
  else if(q.mode==='home')horseHome(q,dt,folk);
  if(q.mode==='stall'||q.mode==='tied'){if(f&&fd<7)lk=f;}
  if(q.eat>0){q.eat-=dt;}
  /* there's nothing to graze on in a desert, so a camel has its breakfast again instead */
  if(q.d.kind==='camel'){gz=0;q.cud=(q.cud??q.seed%9)-dt;if(q.cud<-14)q.cud=4+Math.random()*12;}
  /* heads: graze, or look at whoever's there, or at nothing in particular */
  q.graze=lerp(q.graze,gz&&!(q.pat>0)?1:0,1-Math.exp(-dt*(gz?1.1:2)));
  let ly=0,lp=0;if(lk){const a=Math.atan2(-(lk[0]-q.x),-(lk[1]-q.z))-q.yaw;ly=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.35,1.35);if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>2.3)ly=0;const near2=Math.hypot(lk[0]-q.x,lk[1]-q.z);lp=near2<2.6?-.22:.05;}
  else ly=.55*Math.sin(T*.13+q.seed)*Math.max(0,Math.sin(T*.071+q.seed*2))+.1*Math.sin(T*.5+q.seed);
  if(q.mode==='stall')ly=clamp(ly,-.75,.75);q.look=lerp(q.look,ly*(1-q.graze*.8),1-Math.exp(-dt*2.4));q.lookP=lerp(q.lookP,lp*(1-q.graze),1-Math.exp(-dt*2.2));
  q.rt-=dt;if(q.rt<0){q.rt=9+Math.random()*16;q.restT=Math.random()<.65?(Math.random()<.5?1:-1):0;}q.rest=lerp(q.rest,q.want>.05||q.graze>.6?0:q.restT||0,Math.min(1,dt*1.6));}
/* whistle, and the camel you last rode comes to you. i: a particular one. False if there's nobody to come */
function horseWhistle(i){const S=HSITE.tam;if(!S.F||!P.foot||P.inside||HO.me>=0)return false;if(i===undefined||!HSS[i]||!horseCamel(i))i=HO.last>=0?HO.last:S.fav;const q=HSS[i],m=horseTaken(i);
  if(m&&m.s.ho.on){toast(m.name+' has '+horseName(i)+' out');return false;}if(!inTam(FT.x,FT.z)){toast(horseName(i),'Too far off to hear you');return false;}const d=Math.hypot(q.x-FT.x,q.z-FT.z);if(HO.left>=0&&HO.left!==i)HSS[HO.left].come=0;
  q.mode='out';q.own='me';q.left=0;q.way=null;q.tack=true;q.rider=null;q.graze=0;HO.left=i;if(d<=6){toast(horseName(i),'Is right here, and looks at you to say so');return true;}
  /* a long way off: over the last dune behind you, where you aren't looking */
  if(d>60||!q.H||!q.H.in){let k=null;for(const r of[25,18,12])for(const a of[0,.5,-.5,1,-1,1.6,-1.6]){if(k)break;const A=FT.yaw+a,x=FT.x+Math.sin(A)*r,z=FT.z+Math.cos(A)*r;if(!horseBar(x,z,horseY(x,z),0,.5))k=[x,z];}if(k)[q.x,q.z]=k;else{q.x=FT.x+Math.sin(FT.yaw)*5;q.z=FT.z+Math.cos(FT.yaw)*5;}
    q.y=horseY(q.x,q.z);q.yaw=Math.atan2(-(FT.x-q.x),-(FT.z-q.z));q.v=0;q.gyT=undefined;q.gf=q.gb=undefined;}
  q.come=1;q.bar=0;return true;}
function horseCome(q,dt){const d=Math.hypot(FT.x-q.x,FT.z-q.z);q.come+=dt;if(!P.foot||P.inside||HO.me>=0||d<4.2||q.come>90){q.come=0;return;}horseGo(q,FT.x,FT.z,d>9?5.5:2,dt);
  /* something's in the way: it's always been good at turning up */
  if((q.bar||0)>4||q.come>45){for(let k=0;k<8;k++){const A=FT.yaw+2.4+k*.785,x=FT.x+Math.sin(A)*5,z=FT.z+Math.cos(A)*5;if(horseBar(x,z,horseY(x,z),0,.5))continue;q.x=x;q.z=z;q.y=horseY(x,z);q.gyT=undefined;q.v=0;break;}q.come=0;}}
/* are you on a camel? */
const camelSpec=()=>HO.me>=0&&HORSES[HO.me].kind==='camel';
/* the way home: straight there across country, walking round things, then through its own door and about turn */
function horseHome(q,dt,folk){const S=q.S,HYL=S.W;const seen=folk.concat(HO.me>=0?[[HSS[HO.me].x,HSS[HO.me].z]]:[]).some(p=>Math.hypot(p[0]-q.x,p[1]-q.z)<75)||Math.hypot(bodyX()-q.x,bodyZ()-q.z)<75;q.left+=dt;
  if(!seen&&(q.left>12||Math.hypot(bodyX()-q.x,bodyZ()-q.z)>240)||q.left>150){horseSettle(q);return;}
  if(!q.way){const m=horsePost(q.i),[u,v]=S.L(q.x,q.z),L=S.home(u,v,S.flat(q.x,q.z)!==null,m,q.n);q.way=L.map(p=>HYL(...p));q.to=m;q.k=0;}
  const w=q.way[q.k];if(w){const far=Math.hypot(w[0]-q.x,w[1]-q.z);if(horseGo(q,w[0],w[1],far>14?3.6:1.55,dt,S.flat(q.x,q.z)!==null||q.k>0||far<4)||far<1.1&&q.k<q.way.length-1)q.k++;if((q.bar||0)>5){horseSettle(q);}return;}
  if(q.to==='paddock'){q.mode='paddock';q.tx=q.x;q.tz=q.z;q.t=3;q.tack=false;q.way=null;return;}
  const d=_hturn(q,S.yaw,dt*1.3);q.want=0;q.spin=1;if(Math.abs(d)<.03){const[tx,tz]=q.to==='tied'?S.TW():HYL(...S.box(q.n)),k=1-Math.exp(-dt*1.4);q.x=lerp(q.x,tx,k);q.z=lerp(q.z,tz,k);if(Math.hypot(q.x-tx,q.z-tz)<.08){q.mode=q.to;q.way=null;q.tack=q.to==='tied'&&!q.bare;q.yaw=S.yaw;}}}

/* ---- ears, eyes, tail, breath: always going, whoever has the horse ---- */
function horseLife(q,dt,busy){const o=q.H.o,T=FX.time.value,b=1-Math.exp(-dt*7);
  if((q.bt-=dt)<0){q.bt=q.bt<-.16?(Math.random()<.2?.25:1.5+Math.random()*5):q.bt;}const sleepy=q.mode==='stall'&&(W.hour>21||W.hour<5.5)&&!busy?.62:0;o.blink=Math.max(sleepy,q.pat>.5?.62:0,q.bt<0?Math.sin(Math.PI*clamp(-q.bt/.16,0,1)):0);
  for(const e of[0,1]){if((q.et[e]-=dt)<0){q.et[e]=.7+Math.random()*4;const r=Math.random();q.ear[e]=q.pat>0?.35:busy?(q.tiredE?.5:r<.6?0:.55*Math.random()):r<.55?.02:r<.85?.5*Math.random():.7;q.earY=q.earY||[0,0];q.earY[e]=(Math.random()-.5)*.5;}o.ear[e]=lerp(o.ear[e],q.ear[e],b);o.earY[e]=lerp(o.earY[e],q.earY?q.earY[e]:0,b);}
  if((q.swt-=dt)<0){q.swt=busy?5+Math.random()*7:2.5+Math.random()*7;q.sw=1;q.swd=Math.random()<.5?1:-1;}q.sw=Math.max(0,q.sw-dt*1.05);const sw=Math.sin((1-q.sw)*9.4)*q.sw*(q.swd||1);o.tailX=lerp(o.tailX,sw*.85+.10*Math.sin(T*.9+q.seed)+(q.v>1?.10*Math.sin(o.ph*12.566):0),b);
  o.tail=lerp(o.tail,clamp((q.g-1.6)*.34,0,.85)+(q.d.proud?.22:0)*clamp(q.g,0,1)+(q.ja>0?.35:0),Math.min(1,dt*3));
  const h=q.H.M.hr;h.x=lerp(h.x,sw*.5-q.st*clamp(q.v/6,0,1)*1.4,b);h.y=lerp(h.y,clamp(q.v/11,0,1)*1.1+(q.H.lastB!==undefined&&dt>0?clamp((q.H.lastB-q.H.bob)/dt*.35,-1,1.2):0),Math.min(1,dt*9));h.z=lerp(h.z,clamp(q.v/9,0,1.2)*2.6,Math.min(1,dt*4));h.w=clamp(q.v/7,0,1);q.H.lastB=q.H.bob;}
/* its bones, from where it is and what it's up to */
function horsePlace(q,dt,D){const H=q.H,o=H.o,T=FX.time.value,sc=H.scale;q.g=lerp(q.g,q.gi??0,1-Math.exp(-dt*3.4));o.g=q.g;o.v=q.v/sc;o.lead=q.lead;o.step=lerp(o.step,q.spin?1:0,Math.min(1,dt*5));horseGait(H,o.g,o.lead);
  if(dt>0&&(Math.abs(q.v)>.02||o.step>.05)){q.ph=(q.ph+horseFreq(H)*dt*(Math.abs(q.v)>.02?Math.sign(q.v):1)*clamp(Math.abs(q.v)/.6+o.step*.7,0,1)+1)%1;}o.ph=q.ph;
  const fx=-Math.sin(q.yaw),fz=-Math.cos(q.yaw);let hy=q.y;if(D<70&&(Math.abs(q.v)>.02||q.gyT===undefined||q.mode==='me')){const a=horseY(q.x+fx*.55*sc,q.z+fz*.55*sc,q.y),b=horseY(q.x-fx*.6*sc,q.z-fz*.6*sc,q.y),k=q.gyT===undefined?1:1-Math.exp(-dt*12);q.gf=lerp(q.gf??a,a,k);q.gb=lerp(q.gb??b,b,k);q.gyT=1;}
  const gf=q.gf??q.y,gb=q.gb??q.y;hy=q.ja>0||q.air?q.y:(gf+gb)/2;q.by=hy;const sl=Math.atan2(gf-gb,1.15*sc);o.pitch=(q.pitch||0)+sl*.8;o.gy[0]=o.gy[1]=q.ja>0?0:(gf-hy)/sc;o.gy[2]=o.gy[3]=q.ja>0?0:(gb-hy)/sc;o.roll=q.roll||0;o.bend=clamp(q.st*-.9,-1,1);
  const gz=q.graze,ch=q.munch>0||gz>.85?1:0;o.graze=gz;o.neck=q.lookP*(q.lookP<0?1.5:1)+(q.nk||0)+.012*Math.sin(T*1.1+q.seed);o.head=-q.lookP*.8+(q.hd||0)+gz*.05*Math.sin(T*2.1+q.seed);
  o.neckY=q.look*.72+gz*.16*Math.sin(T*.4+q.seed);o.headY=q.look*.32;o.headT=q.pat>0?.10*Math.sin(T*1.2):0;o.neckT=0;o.jaw=ch?-.05-.045*Math.sin(T*8.5+q.seed):0;if(q.d.kind==='camel'){const k=ch||q.cud<0&&q.v<3?1:0,a=T*6.2+q.seed;o.jaw=-.045*k*(1+Math.cos(a));o.jy=.075*k*Math.sin(a);if(q.fd||q.munch>0)o.neck-=.42;}o.rest=q.rest||0;o.jw=q.ja>0?smooth(0,.10,q.ja)*smooth(1,.90,q.ja):0;o.jt=q.ja;o.sit=0;
  if(q.pat>0){q.pat-=dt;o.head+=-.10*Math.sin(clamp(q.pat,0,1)*3.14);}if(q.munch>0)q.munch-=dt;
  horsePose(H);H.g.position.set(q.x,hy,q.z);H.g.rotation.set(0,q.yaw,0);}

/* ================= getting on and off ================= */
/* where you'd stand to get on: beside the saddle, either side */
function horseSide(q){if(!q.H||q.mode==='me'||q.mode==='mate'||q.mode==='stall'||!P.foot)return 0;const dx=FT.x-q.x,dz=FT.z-q.z;if(Math.abs((FT.y||0)-q.y)>1.4||dx*dx+dz*dz>5)return 0;const c=Math.cos(q.yaw),s=Math.sin(q.yaw),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lz+.1)<.62&&Math.abs(lx)>.2&&Math.abs(lx)<1.55?Math.sign(lx):0;}
const horseHead=q=>{const f=.98*q.H.scale*(q.H.B.o.len);return[q.x-Math.sin(q.yaw+q.look*.6)*f,q.y+1.4,q.z-Math.cos(q.yaw+q.look*.6)*f];};
function horseBusy(){return PACT.o?'One thing at a time':P.job&&P.job.at==='hand'?'Put the parcel down first':SK.on||SK.held?'Not in ski boots':'';}
function horseMount(i,side,at){const w=horseBusy(),q=HSS[i],m=horseTaken(i);if(w){toast(w);return false;}if(m){toast(m.name+' has '+horseName(i)+' out');return false;}if(!q.H)return false;if(CINE.sit)CINE.sit=null;
  if(HO.left>=0&&HO.left!==i&&HSS[HO.left].mode==='out')HSS[HO.left].left=horseCamel(HO.left)?0:999;
  if(horseCamel(i))HO.last=i;q.come=0;HO.me=i;HO.left=-1;q.mode='me';q.own='me';q.tack=true;q.bare=false;q.want=q.v=0;q.graze=0;q.way=null;q.spin=0;q.rest=0;q.air=false;q.gyT=undefined;Object.assign(HO,{gt:0,st:0,held:0,shold:0,look:0,lookP:0,lookT:0,ja:0,jq:0,off:false,t:0,lead:0,tired:Math.min(HO.tired,.5),eager:0,far:0,refuse:0,sf:null,esc:undefined,slow:0,cap:99,bar:'',ast:0,lt:0});
  HO.from=at?null:[FT.x,(FT.y||0)+1.65,FT.z,Math.atan2(Math.sin(FT.yaw-q.yaw),Math.cos(FT.yaw-q.yaw)),FT.pitch];HO.cy=0;FT.x=HO.fx=q.x;FT.z=HO.fz=q.z;FT.y=q.y;FT.yaw=HO.sy=q.yaw;FT.pitch=HO.sp=0;FT.hop=0;sfx('horse-mount',.7);if(!SFX['horse-mount'])sfx('step-wood',.35);
  if(horseCamel(i)){if(!told('horsecamel'))tell('dispatch',['That\'s a camel. {w} for more, {s} for less, {a} and {d} to steer. It goes both left legs and then both right, so you\'ll sway a bit. Everybody does. Lean with it and look as if you meant to.','{e} gets you off. It won\'t go home without you. It\'ll stand exactly where you left it, thinking about you.']);told('horse');return true;}
  if(q.S.k==='gath'){if(!told('horsegath'))tell('dispatch',['You\'re at the Gathering, on somebody\'s horse, and nobody minds. That\'s how it works. {w} for more, {s} for less, {a} and {d} to steer.','Ride up to the two tall poles and press {e} if you\'d like to race. Hold something back for the last bend. They all go off too fast.']);told('horse');return true;}
  if(q.S.wild){if(!told('horsewild'))tell('dispatch',['Is that one of the wild ones? And it let you? {w} for more, {s} for less, {a} and {d} to steer, Space to jump. Nobody\'s taught them any of that. They just seem to know.','{e} gets you off. Leave it anywhere. It\'ll go back to the others when it feels like it, which is how it does everything.']);told('horse');return true;}
  if(q.S.k==='alp'){if(!told('horsealp'))tell('dispatch',['You\'re on a Haflinger! {w} for more, {s} for less, {a} and {d} to steer, Space to jump. They\'re built like a small wardrobe and about as easy to upset.','{e} gets you off. Leave them where you like, they know the way home and they know when supper is. The forest ride starts under the blue gate, past the barn.']);told('horse');return true;}
  if(!told('horse'))tell('dispatch',['Is that you on a horse? Good for you. {w} asks for more: walk, trot, canter, gallop. {s} asks for less. {a} and {d} steer, and Space jumps. They\'ll pick the right moment, so ask early.','{e} gets you off again, wherever you like. Leave them anywhere, they know their own way home. There\'s a sandy track through the woods, start under the white gate.']);return true;}
/* from the block or the book: that one, saddled, by the mounting block */
function horseBring(i){const m=horseTaken(i);if(m){toast(m.name+' has '+horseName(i)+' out');return;}const w=horseBusy();if(w){toast(w);return;}closeBoard();blackout(()=>{const q=HSS[i],S=q.S;if(!q.H||!P.foot||P.inside)return;for(const h of S.H)if(h!==q&&(h.mode==='tied'||h.mode==='out'&&Math.hypot(...((p)=>[h.x-p[0],h.z-p[1]])(S.TW()))<3)&&h.mode!=='mate'){h.mode=S.wild?'paddock':'stall';[h.x,h.z]=S.W(...S.box(h.n));h.yaw=S.yaw;h.tack=false;h.way=null;if(S.wild){h.y=horseY(h.x,h.z);h.tx=h.x;h.tz=h.z;h.t=3;}}
    [q.x,q.z]=S.TW();q.yaw=S.yaw;q.y=horseY(q.x,q.z);horseMount(i,-1,true);});}
function horseDismount(quick){const i=HO.me;if(i<0)return;const q=HSS[i],sc=q.H?q.H.scale:1;HO.me=-1;HO.off=false;HO.ja=0;q.ja=0;q.air=false;q.v=0;q.gi=0;q.want=0;q.mode='out';q.left=0;q.own='me';HO.left=i;q.roll=q.pitch=0;q.nk=q.hd=0;if(typeof hrunOver==='function')hrunOver();
  if(MYSELF)horseGearOff(MYSELF.walk);leanG.rotation.x=leanG.rotation.z=0;
  if(!quick){/* off on the left, or the right if there's something there */let ok=false;for(const s of[-1,1]){const x=q.x+Math.cos(q.yaw)*s*.98*sc,z=q.z-Math.sin(q.yaw)*s*.98*sc;if(!collideWorld(x,z,.3,q.y).hit&&!deep(x,z,surfaceH(x,z,q.y))){FT.x=x;FT.z=z;ok=true;break;}}if(!ok){FT.x=q.x;FT.z=q.z;}FT.y=surfaceH(FT.x,FT.z,q.y);FT.yaw=q.yaw+HO.look*.5;FT.pitch=-.05;FT.hop=0;FT.held=true;sfx('step-grass',.8);const[u,v]=q.S.L(q.x,q.z);if(Math.hypot(u-q.S.tied[0],v-q.S.tied[1])<2.2&&i===q.S.fav){q.mode='tied';HO.left=-1;}}}
/* something else has taken you off somewhere: the hotel, your mate, the truck, the bike. The horse sees itself home */
function horsePutAway(){const i=HO.me;if(i<0)return;horseDismount(true);const q=HSS[i];if(horseCamel(i)&&inTam(q.x,q.z))return;q.mode='home';q.left=0;q.way=null;}
/* B: called first by toggleFoot() */
function horseB(){if(HO.me<0)return false;if(HO.ja>0)return true;const q=HSS[HO.me];if(Math.abs(q.v)<.9)horseDismount();else{HO.off=true;HO.gt=0;}return true;}

/* ================= the book: who to ride, whose favourite, what they're called ================= */
/* the ones still wearing a saddle near here, that nobody's on */
const horseWorn=S=>S.H.filter(q=>q.tack&&q.H&&q.H.in&&!horseTaken(q.i)&&q.i!==HO.me&&Math.hypot(q.x-FT.x,q.z-FT.z)<70);
function horseBare(q){q.tack=false;q.bare=true;const w=q.S.wild;if(w&&(q.mode==='tied'||q.mode==='out'||q.mode==='home')){if(HO.left===q.i)HO.left=-1;q.mode='paddock';q.own=null;q.left=0;q.way=null;q.tx=q.x;q.tz=q.z;q.t=2;}closeBoard();sfx('horse-mount',.5);const n=horseVoice(q,'horse-snort');if(n)setTimeout(()=>sfx(n,.5),700);toast('Saddle off '+horseName(q.i),pick(w?['A shake from the ears to the tail, and off to the others','Scratches the place it was with a tree that isn\'t there','Hangs the saddle on you, more or less, and goes']:['A long shake, and a longer sigh','Leans on you while you do it. That\'s thank you']));}
function horseBook(){const w=horseBusy();if(w){toast(w);return;}const S=horseSite();openMenu(S.name==='Obertrab'?'Obertrab Stables':S.name,[{label:'Saddle, blanket and riding hat',sub:'Colours, for every horse you ride',act:()=>hwMenu(horseBook)}].concat(horseWorn(S).filter(()=>S.k!=='tam').map(q=>({label:'Take the saddle off '+horseName(q.i),sub:S.wild?'And let them go back to being nobody\'s':'They\'ll stay where they are, only lighter',act:()=>horseBare(q)}))).concat(S.H.map(({d,i})=>{const m=horseTaken(i);return{label:horseName(i)+(HSS[i].S.chosen&&HSS[i].S.fav===i?'  \u2665':''),sub:m?'Out with '+m.name:d.say,price:HSS[i].S.chosen&&HSS[i].S.fav===i?'Your favourite':'',act:()=>horseCard(i)};})));}
function horseCard(i){const m=horseTaken(i),fav=HSS[i].S.chosen&&HSS[i].S.fav===i;openMenu(horseName(i),[{label:'Ride '+horseName(i),sub:m?m.name+' has this one out':HORSES[i].say,off:!!m,why:'Back soon',act:()=>horseBring(i)},
    {label:fav?'Your favourite':'Make '+horseName(i)+' your favourite',sub:fav?HSS[i].S.wild?'Usually hanging about by the line':'Saddled and waiting whenever you come':'They\'ll be saddled and waiting whenever you come',off:fav,why:'Already is',act:()=>{horseFav(i);horseCard(i);}},
    {label:'Change the name',sub:'Whatever you like, and you can change it again',act:()=>askName('What should we call this '+horseWord(i)+'?',horseName(i),v=>{petRename(HORSES[i].id,v);HO.sig='';note(HSS[i].S.name,v?horseName(i)+(HSS[i].S.wild?' it is. An ear went round':' it is. It\'s on the door already'):'Back to '+horseName(i));})},
    {label:'Back',sub:'See the others',act:horseBook}]);}
function horseFav(i){const S=HSS[i].S,was=S.fav;S.fav=i;S.chosen=true;HO.sig='';try{localStorage.setItem(S.key,HORSES[i].id);}catch(_){}
  for(const k of new Set([was,i])){const q=HSS[k];if(!['me','mate','out'].includes(q.mode)&&q.H)horseSettle(q);}{const n=horseVoice(HSS[i],'horse-snort');if(n)sfx(n,.5);}note(HSS[i].S.name,horseName(i)+' will be saddled and waiting whenever you come');}

/* ================= riding ================= */
const HGN=['Halt','Walk','Trot','Canter','Gallop'];
function horseRide(q,dt,live){const d=q.d,H=q.H,K=live&&!phoneOpen&&!HO.off?keys:{},w=K['w']||K['arrowup']||HO.tw?1:0,s=K['s']||K['arrowdown']||HO.ts?1:0,jp=K[' ']||HO.tj,inp=((K['d']||K['arrowright'])?1:0)-((K['a']||K['arrowleft'])?1:0),run=typeof HRUN!=='undefined'?HRUN.run:null,setR=run&&run.stage==='set';
  const cam=d.kind==='camel',GT=H.gait;HO.t+=dt;HO.tw=HO.ts=HO.tj=0;const fx=-Math.sin(q.yaw),fz=-Math.cos(q.yaw);
  /* asking for more, or less. A tap is one gait, and holding the key keeps asking */
  if(w){if(!HO.held||HO.held>.95){if(HO.held)HO.held=.35;if(HO.gt<4&&!setR){HO.gt++;HO.eager=0;HO.nag=0;}}HO.held+=dt||.001;}else HO.held=0;
  if(s){if(!HO.shold||HO.shold>.7&&HO.gt>0){if(HO.shold)HO.shold=.2;if(HO.gt>0)HO.gt--;}HO.shold+=dt||.001;}else HO.shold=0;
  if(setR)HO.gt=0;
  /* sitting back on it till it's stopped, or you've asked for something else */if(HO.halt){HO.gt=0;HO.held=0;q.hdT=Math.max(q.hdT||0,.55);if(q.v<.15||w&&HO.tw!==0&&HO.halt>1.2)HO.halt=0;else HO.halt+=dt;if(q.v>2.5&&HO.kind!=='road'&&Math.random()<dt*14)horseClod(q,2+(Math.random()*2|0),.7);}
  q.pull=lerp(q.pull||0,HO.halt?1:s&&!HO.off?.52:0,1-Math.exp(-dt*(HO.halt?13:8)));
  /* what the ground, the legs and the horse itself have to say about it */
  if(!(HO.kt>0)){HO.kt=.18;HO.kind=horseFloor(q.x,q.z,q.y);HO.slope=(horseY(q.x+fx*2.4,q.z+fz*2.4,q.y)-horseY(q.x-fx*1.6,q.z-fz*1.6,q.y))/4;}HO.kt-=dt;
  /* a camel is made for a long way, and for dunes */let top=4;const FAR=q.S.far||2000,home=cam?0:Math.hypot(q.x-q.S.F.x,q.z-q.S.F.z);if(HO.tired>1)HO.puff=true;if(HO.tired<.45)HO.puff=false;q.tiredE=HO.puff;if(HO.puff)top=2;if(HO.kind==='road')top=Math.min(top,3);if(home>FAR)top=Math.min(top,2);if(Math.abs(HO.slope)>(cam?.42:.30))top=Math.min(top,2);if(Math.abs(HO.slope)>(cam?.72:.48))top=1;
  if(HO.gt>top){HO.gt=top;if(HO.puff&&HO.nag<=0){HO.nag=20;toast(horseName(q.i),'Needs a breather. A walk will do it');}else if(home>FAR&&HO.nag<=0){HO.nag=25;toast(horseName(q.i),'Keeps an ear turned for home. It\'s a long way');}}HO.nag-=dt;
  HO.tired=clamp(HO.tired+dt*((q.g>3.5?1/62/d.wind:q.g>2.6?1/900/(cam?d.wind/2:1):q.g>1.6?-1/70:-1/24)),0,1.05);
  HO.eager+=dt;if(d.easy&&HO.gt>=(cam?4:3)&&HO.eager>(HO.gt===4?11:30)){HO.gt--;HO.eager=0;}if(d.keen&&HO.gt===3&&q.g>2.8&&HO.eager>9&&HO.kind!=='road'&&!run&&top>3){HO.gt=4;HO.eager=0;if(HO.nag<=0){HO.nag=40;toast(horseName(q.i),'Has decided it\'s a race');}}
  if(d.snack&&HO.gt===0&&Math.abs(q.v)<.05&&!run){HO.lone+=dt;q.graze=lerp(q.graze,HO.lone>5&&HO.kind==='grass'?1:0,1-Math.exp(-dt*1.2));}else{HO.lone=0;q.graze=lerp(q.graze,0,1-Math.exp(-dt*4));}
  /* over 2.6 km from home it wants to turn round, and kindly insists */
  if(home>FAR+600){const a=Math.atan2(-(q.S.F.x-q.x),-(q.S.F.z-q.z)),e=Math.atan2(Math.sin(a-q.yaw),Math.cos(a-q.yaw));if(Math.abs(e)>1){HO.gt=Math.min(HO.gt,1);q.yaw+=Math.sign(e)*dt*(home>FAR+750?1.1:.45);if(HO.nag<=0){HO.nag=16;toast(horseName(q.i),'That\'s far enough. Home\'s this way');}}}
  const slow=cam?(1-.48*clamp(HO.slope,0,.75))*(HO.slope<-.2?1-clamp(-HO.slope-.2,0,.5)*.9:1):(1-.55*clamp(HO.slope,0,.6)*1.5)*(HO.slope<-.12?1-clamp(-HO.slope-.12,0,.4)*1.4:1)*(HO.kind==='sand'?1:.96);
  let vt=HO.gt?GT[HO.gt].v*d.top*H.scale*slow*(1-.16*Math.abs(q.st)*(HO.gt>2?1:0)):0;if(HO.gt===0&&s&&HO.shold>.45&&!HO.off&&!setR&&!HO.halt)vt=-.85;if(HO.sf&&HO.sf.boost)vt*=1;
  /* looking where it's going */
  HO.lt=(HO.lt||0)-dt;let bar=HO.bar||'',cap=HO.cap??99,assist=HO.ast||0;if(HO.ja||vt<0){bar='';cap=99;assist=0;HO.lt=0;}else if(HO.lt<=0){HO.lt=.055;bar='';cap=99;assist=0;const v=Math.max(0,q.v),R=.44,look=[1.45,2.2+v*.25,2.2+v*.6,2.6+v*1.05],armed=HO.jq>0;let fence=0;
    for(let k=0;k<4;k++){const L=look[k],x=q.x+fx*L,z=q.z+fz*L,b=horseBar(x,z,q.y,0,R);if(!b)continue;if(b==='wall'&&horseHop(x,z,horseY(x,z,q.y))){if(!fence)fence=L;if(armed&&v>2.3)continue;}
      /* a way past on one side or the other? */
      let l=0,r=0;for(const a of[.16,.32,.5]){for(const e of[-1,1]){const A=q.yaw-e*a;if((e>0?r:l))continue;if(!horseBar(q.x-Math.sin(A)*L,q.z-Math.cos(A)*L,q.y,0,R))e>0?r=a:l=a;}}
      if(l||r){const e=r&&(!l||r<=l)?1:-1;if(!(inp&&inp!==e&&(inp>0?r:l)))assist=e*(.55+.45*(1-k/4));else assist=inp;if(k<2)cap=Math.min(cap,2.6);}else{bar=b;cap=Math.min(cap,Math.sqrt(Math.max(0,2*5.2*(L-1.35))));if(k===0&&L<1.6)cap=0;}break;}
    /* cars: wait for them rather than step out */
    if(!bar&&live)for(const c of traffic){if(!c.on)continue;const m=c.mesh.position,dx=m.x-q.x,dz=m.z-q.z;if(dx*dx+dz*dz>1600)continue;const cv=c.speed||0,cx=-Math.sin(c.yaw),cz=-Math.cos(c.yaw);for(const t of[0,.8,1.6]){const ex=dx+cx*cv*t-fx*(2+q.v*t),ez=dz+cz*cv*t-fz*(2+q.v*t);if(ex*ex+ez*ez<(3+(c.halfLen||2)*.6)**2&&(dx*fx+dz*fz)>-1&&!(roadAt(q.x,q.z,q.y)||{}).on){cap=0;bar='car';break;}}if(cap===0)break;}
    HO.fence=fence;HO.bar=bar;HO.cap=cap;HO.ast=assist;}
  if(bar&&vt>0&&q.v<.5){HO.gt=Math.min(HO.gt,HO.held?1:0);if(HO.refuse<=0){HO.refuse=6;q.hdT=1;{const n=horseVoice(q,'horse-snort');if(n)sfx(n,.7);}toast(horseName(q.i),bar==='water'?'Doesn\'t fancy a swim':bar==='car'?'Waits for the traffic':bar==='rail'?'Not over the railway':bar==='tree'?'Can\'t see a way through':HO.fence?'That one wants jumping: Space, from a trot or faster':'No way through there');}}HO.refuse-=dt;
  vt=Math.min(vt,cap);
  /* stood in a thicket and still being asked: it finds its own way round, towards the nearest gap */
  if(!HO.ja&&Math.abs(q.v)<.6&&(HO.gt>0||w)&&!setR&&bar!=='car'&&bar!=='water'&&bar!=='rail'&&!(HO.fence&&bar))HO.slow=(HO.slow||0)+dt;else HO.slow=Math.max(0,(HO.slow||0)-dt*2);
  if(HO.slow>.75&&HO.esc===undefined){for(const a of[.4,.75,1.1,1.5,2,2.6]){for(const e of q.st<0?[-1,1]:[1,-1]){const A=q.yaw-e*a;if([1.2,2,3].every(L=>!horseBar(q.x-Math.sin(A)*L,q.z-Math.cos(A)*L,q.y,0,.4))){HO.esc=A;break;}}if(HO.esc!==undefined)break;}if(HO.esc===undefined)HO.slow=.3;HO.escT=2.6;}
  if(HO.esc!==undefined){const e=Math.atan2(Math.sin(HO.esc-q.yaw),Math.cos(HO.esc-q.yaw));q.yaw+=clamp(e,-1.7*dt,1.7*dt);q.spin=1;HO.escT-=dt;if(Math.abs(e)<.25)vt=Math.max(vt,1.3);if(HO.escT<0||s||Math.abs(e)<.1&&q.v>.9){HO.esc=undefined;HO.slow=0;HO.lt=0;}}
  /* speed */
  if(!HO.ja){const up=vt>q.v,a=up?(q.v<1?1.7:2.9)*d.acc*(HO.gt===4?1.15:1):(HO.halt?8.6:cap<q.v-.3?7.5:HO.gt===0?3.4:2.7)*(HO.halt?Math.max(.9,d.stop):d.stop);q.v+=clamp(vt-q.v,-a*dt,a*dt);}
  const gi=cam?(v=>v<.12&&!HO.gt?0:v<3.3?1:v<9.8?2:v<13.1?3:4)(Math.abs(q.v)/(HO.gt>1||Math.abs(q.v)>2?d.top*H.scale*Math.max(.55,slow):1)):Math.abs(q.v)<.12&&!HO.gt?0:Math.abs(q.v)/(d.top*H.scale)<2.35?1:q.v/(d.top*H.scale)<4.75?2:q.v/(d.top*H.scale)<8.3?3:4;q.gi=gi;
  /* steering: on the spot when standing, wide at a gallop */
  const steer=setR?0:clamp(inp+(assist&&!(inp&&Math.sign(inp)===Math.sign(assist))?assist:0),-1,1),rate=Math.min(1.75,4.7*d.turn/Math.max(1.6,Math.abs(q.v)))*(Math.abs(q.v)<.4?.72:1)*(HO.ja?.25:1);q.st+=(steer-q.st)*Math.min(1,dt*(steer?5:6.5));q.yaw-=q.st*rate*dt*(q.v<-.1?-1:1)*(HO.esc!==undefined?0:1);q.spin=HO.esc!==undefined||Math.abs(q.v)<.3&&Math.abs(q.st)>.15?1:0;
  q.roll=lerp(q.roll||0,-Math.atan(q.v*q.st*rate/9.81)*.42,Math.min(1,dt*6));
  /* the leading leg: whichever way you're turning, changed in the air */
  if(gi<3)HO.lead=q.st>.2?1:q.st<-.2?0:HO.lead;else if(Math.abs(q.st)>.45&&(q.st>0?1:0)!==HO.lead){HO.leadT+=dt;if(HO.leadT>.7){HO.lead=q.st>0?1:0;HO.leadT=0;}}else HO.leadT=0;q.lead=lerp(q.lead,HO.lead,Math.min(1,dt*6));
  /* jumping: ask, and it takes off where it ought to */
  if(jp&&!HO.spc){HO.spc=true;if(!HO.ja){if(q.v<2.2){toast('Trot on first, then ask');}else HO.jq=1.5;}}if(!jp)HO.spc=false;
  if(HO.jq>0&&!HO.ja){HO.jq-=dt;let at=0;const reach=q.v*1.5+5;for(let L=.7;L<reach;L+=.35){const x=q.x+fx*L,z=q.z+fz*L;if(horseHop(x,z,horseY(x,z,q.y))){at=L;break;}if(horseBar(x,z,q.y,.7,.3))break;}if(at)HO.jq=Math.max(HO.jq,.4);
    const off=clamp(.95+q.v*.17,1.25,3.0);if(at?at<=off+q.v*dt:HO.jq<1.36){const h=(at?.92:.62)*d.jump*Math.min(1,.7+q.v*.06);HO.jT=2*Math.sqrt(2*h/9.81)*.98;HO.jh=h;HO.ja=.001;HO.jq=0;HO.jv=q.v=Math.max(q.v,at?3.2:q.v);HO.jy=q.y;HO.over=at>0;sfx('step-grass',.7);}}
  /* off we go */
  const vx=fx*q.v,vz=fz*q.v,ox=q.x,oz=q.z;q.x+=vx*dt;q.z+=vz*dt;
  if(HO.ja){HO.ja+=dt/HO.jT;const t=Math.min(1,HO.ja),gy=horseY(q.x,q.z,q.y);HO.jy=lerp(HO.jy,gy,Math.min(1,dt*7));q.y=Math.max(gy,HO.jy+4*HO.jh*t*(1-t));q.air=true;q.ja=t;q.pitch=.36*Math.cos(Math.PI*Math.pow(t,.9))*smooth(0,.12,t)*smooth(1.0,.88,t);
    if(t>=1){HO.ja=0;q.ja=0;q.air=false;q.pitch=0;q.y=gy;q.gyT=undefined;q.ph=.72;HO.land=1;sfx('horse-land',.8);if(!SFX['horse-land'])sfx('step-grass',1.1);for(let k=0;k<5;k++)horseClod(q,k%4,1.4);if(typeof hrunJumped==='function'&&HO.over)hrunJumped(q);}}
  const hop=HO.ja?q.y-horseY(q.x,q.z,q.y):0,c=collideWorld(q.x,q.z,.42,horseY(q.x,q.z,q.y)+hop),tr=c.hit?null:skHitTree(q.x,q.z,.36);
  if(c.hit||tr){const h=c.hit||tr;q.x=(c.hit?c:tr).x;q.z=(c.hit?c:tr).z;const into=-(vx*h.nx+vz*h.nz);if(into>.3)q.v=Math.max(0,q.v-into*.9);if(into>1.5)HO.gt=Math.min(HO.gt,1);}
  else if(!HO.ja){const b=horseBar(q.x,q.z,q.y,0,.3);if(b&&b!=='tree'){q.x=ox;q.z=oz;q.v=Math.min(q.v,0);HO.stuck=(HO.stuck||0)+dt;if(HO.stuck>1.2&&(w||s||HO.gt)){/* wedged somewhere it shouldn't be: the way it came */const p=HO.safe;if(p){q.x=p[0];q.z=p[1];}HO.stuck=0;}}else{HO.stuck=0;if((HO.safeT=(HO.safeT||0)-dt)<0){HO.safeT=1.5;HO.safe=HO.safe2;HO.safe2=[q.x,q.z];}}}
  if(!HO.ja)q.y=horseY(q.x,q.z,q.y);
  if(HO.off&&Math.abs(q.v)<.5&&!HO.ja){horseDismount();return;}
  /* head: up when it's told no, ears round when it's asked */
  q.hdT=Math.max(0,(q.hdT||0)-dt*1.1);q.nk=lerp(q.nk||0,q.hdT*.30+(HO.puff?-.14:0)+(d.proud?.08:0),Math.min(1,dt*6));q.look=lerp(q.look,clamp(-q.st*.30,-.4,.4),Math.min(1,dt*4));q.lookP=lerp(q.lookP,0,Math.min(1,dt*3));}

/* ================= you, up there ================= */
function horseFists(c){const id=c.kit.look[3];let h=c.hfist;if(!h){h=c.hfist={id:-1,m:[0,1].map(()=>{const m=new THREE.Mesh(skFist(id),skFurn);m.frustumCulled=false;m.castShadow=true;c.g.add(m);return m;})};}if(h.id!==id){h.id=id;for(const m of h.m)m.geometry=skFist(id);}return h.m;}
function horseGearOff(c){if(c.rhat){hwHatOff(c);c.head.remove(c.rhat);c.rhat=null;if(c.helmet)c.helmet.visible=true;}if(c.hfist){for(const m of c.hfist.m)c.g.remove(m);c.hfist=null;}const y=c.g.rotation.y;c.g.rotation.set(0,y,0);}
/* sit somebody in the saddle. Everything's in the horse's space, scaled up to the world. hands comes back in the horse's own */
const _hh=[[0,0,0],[0,0,0]];
/* a quick tap counts, however few frames there are */
addEventListener('keydown',e=>{if(HO.me<0||e.repeat||!started||paused||boardOpen||phoneOpen||e.target&&e.target.tagName==='INPUT')return;const k=gameKey(e);if(k==='w'||k==='arrowup')HO.tw=1;if(k==='s'||k==='arrowdown'){HO.ts=1;const n=performance.now(),q=HSS[HO.me];/* twice, quickly: stop, now */if(n-(HO.sAt||0)<330&&q.v>1.1&&!HO.ja&&!HO.halt){HO.halt=1;HO.gt=0;HO.jq=0;q.hdT=1;const v=horseVoice(q,'horse-snort');if(v)sfx(v,.8);}HO.sAt=n;}if(k===' ')HO.tj=1;});
function riderPose(c,q,wave){const H=q.H,o=H.o,sc=H.scale,F=c.fp?1:0,g=o.g,ph=o.ph*6.28319,mv=clamp(o.v/1.5,0,1),jw=o.jw,cam=!!H.rig.cam,sw=H.sway||0,tr=clamp(1-Math.abs(g-2),0,1)*(cam?.25:1),cn=clamp(g-2,0,1)*clamp(5-g,0,1),gl=clamp(g-3,0,1),st=q.st||0,B=H.B.o;
  c.onFoot=true;c.tm=undefined;
  /* rising to the trot, going with the canter, up off the saddle in a gallop and over a fence */
  const rise=tr*mv*(.045-.055*Math.cos(ph))*(F?.45:1.25),two=Math.max(gl*.75,jw),bt=(H.bob||0)*(F?.75:.94),pit=H.pit||0,zs=-.075*B.len;
  const hy=(H.seat+bt+zs*-Math.sin(pit)*.9)*sc+.085+Math.max(0,rise)+two*(F?.05:.12),hz=(zs)*sc+two*.05-Math.max(0,rise)*.4+(F?.12:0),lean=F?-.02+gl*.10+jw*.08:lerp(.03,.06,mv)+tr*.10+cn*.05*Math.sin(ph+1)+gl*.50+jw*.62;   /* your own trunk stays back out of your way */
  const pl=q.pull||0;courierTrunk(c,(q.roll||0)*-.12-sw*(H.seat-H.J.body[1])*sc*(F?.5:1),hy,hz,lean+(F?0:pit*.35)-pl*(F?.03:.20),-st*.14,(q.roll||0)*.35-sw*.45,-st*.06,(q.roll||0)*.5+sw*.8);
  const P1=c.pole||(c.pole=_V(0,0,0)),nod=(H.b.neck1.rotation.x-(o.neck||0)*.46)*.10,fists=horseFists(c);
  for(const i of[0,1]){const s=i?1:-1,up=wave&&!i,hx=s*((F?.128:.105)+.02*Math.abs(st)),hh=H.seat+(F?.335:.235)+bt*.8+two*.02-jw*.03+(s*st>0?.02:0)+pl*(F?.045:.075),hzz=pl*(F?.20:.25)-(F?.58:.40)*B.len-two*(F?.05:.10)-jw*.16-nod+(s*st>0?.05*Math.abs(st):0);c.wr[i].set(hx*sc,hh*sc,hzz*sc);_hh[i][0]=hx;_hh[i][1]=hh+.0;_hh[i][2]=hzz-.055/sc;
    if(up){c.wr[0].set(-.52+.07*Math.sin(FX.time.value*9),hy+.78,hz-.16);}
    P1.set(s*(F?.55:.42),-.85,.45);const e=bend(c.sho[i],c.wr[i],ARM[0]*(F?1.30:1.08),ARM[1]*(F?1.30:1.08),P1,c.j);c.mitt[i].visible=up;fists[i].visible=!up;courierArm(c,i,e);
    if(!up){const f=fists[i];_sv1.subVectors(c.wr[i],e).normalize();_sv2.set(s*.12,-.95,-.20).normalize();_sZ.copy(_sv1).multiplyScalar(-1);_sX.crossVectors(_sv3.copy(_sv2).multiplyScalar(-1),_sZ).normalize();_sv3.crossVectors(_sZ,_sX);_sM.makeBasis(_sX,_sv3,_sZ);f.position.copy(c.wr[i]).addScaledVector(_sv1,.085);f.quaternion.setFromRotationMatrix(_sM);f.scale.set(s,1,1);_hh[i][0]=f.position.x/sc;_hh[i][1]=(f.position.y-.01)/sc;_hh[i][2]=f.position.z/sc-.02;}
    c.an[i].set(s*(B.iron+.012)*sc,(B.stirrup+bt*.55)*sc+.118,(-.150*B.len+two*.03+Math.sin(ph*2)*.008*tr)*sc);c.boot[i].rotation.set(.16,-s*.20,0,'YXZ');}
  c.skA=2;courierLegs(c,.62);
  if(c.head){c.helmet.visible=true;c.face.visible=!!c.kit.open;if(!H.rig.cam)hwHat(c,q);c.head.rotation.set(lean*.55-.04,-st*.32+(q.rlook||0)*.8,0);}
  return hy;}
function horseEye(q){/* your eyes: most of the bounce is taken out, and nearly all of the tipping */const H=q.H,sc=H.scale;const e=H.seat*sc+.80,b=(H.bob||0)*sc*.42*VIEWK.k;HO.cy=HO.cy?lerp(HO.cy,q.by,1-Math.exp(-(HO.dt||.016)*(HO.ja?18:11))):q.by;return HO.cy+e+b;}

/* ---- clods and sand thrown up behind ---- */
const HCL={n:60,i:0,p:[],im:null,live:0};
{const g=new THREE.TetrahedronGeometry(.035);HCL.im=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:0xffffff}),HCL.n);HCL.im.frustumCulled=false;HCL.im.visible=false;HCL.im.setColorAt(0,new THREE.Color());for(let i=0;i<HCL.n;i++){HCL.p.push({t:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:1});HCL.im.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0));}scene.add(HCL.im);}
const _hcc=new THREE.Color();
function horseClod(q,leg,k){const kind=q===HSS[HO.me]?HO.kind:q.kind||'grass';if(kind==='road')return;const c=HCL.p[HCL.i],hz=(leg<2?-.55:.55),sx=(leg&1?1:-1)*.15,co=Math.cos(q.yaw),si=Math.sin(q.yaw);c.x=q.x+sx*co+hz*si;c.z=q.z-sx*si+hz*co;c.y=(q.by??q.y)+.04;const v=q.v*.16;c.vx=si*v+(Math.random()-.5)*1.2;c.vz=co*v+(Math.random()-.5)*1.2;c.vy=(1.1+Math.random()*1.5)*k;c.t=.9;c.s=.5+Math.random()*.9;kind==='snow'?_hcc.setRGB(.86,.90,.96):kind==='sand'?_hcc.setRGB(.66,.54,.36):_hcc.setRGB(.24,.19,.11);HCL.im.setColorAt(HCL.i,_hcc);HCL.im.instanceColor.needsUpdate=true;HCL.i=(HCL.i+1)%HCL.n;HCL.live=1;}
function horseClods(dt){if(HCL.live<=0){HCL.im.visible=false;return;}HCL.live-=dt;HCL.im.visible=true;for(let i=0;i<HCL.n;i++){const c=HCL.p[i];if(c.t<=0)continue;c.t-=dt;c.vy-=9.8*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;_o.position.set(c.x,c.y,c.z);_o.rotation.set(c.t*9,c.t*7,0);_o.scale.setScalar(c.t>0&&!(c.vy<0&&c.t<.45)?c.s:0);_o.updateMatrix();HCL.im.setMatrixAt(i,_o.matrix);}_o.rotation.set(0,0,0);HCL.im.instanceMatrix.needsUpdate=true;}

/* ---- the marks they leave in snow: the last few hundred, a horseshoe each ---- */
const HPR={n:320,i:0,im:null,b:['hoofL','hoofR','hhoofL','hhoofR']},_hpm=new THREE.Matrix4(),_hpv=new THREE.Vector3(),_hpn=new THREE.Vector3(),_hpx=new THREE.Vector3(),_hpz=new THREE.Vector3();
function hoofPrint(q,leg){if(!HPR.im){const N=14,p=[],ix=[];for(let i=0;i<=N;i++){const a=(i/N-.5)*5.1,s=Math.sin(a),c=Math.cos(a);p.push(s*.030,0,-c*.034,s*.068,0,-c*.076);if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
    const m=HPR.im=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:0x5f7086,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-30}),HPR.n);m.frustumCulled=false;m.renderOrder=1;_hpm.makeScale(0,0,0);for(let i=0;i<HPR.n;i++)m.setMatrixAt(i,_hpm);scene.add(m);}
  const b=q.H.b[HPR.b[leg]];_hpv.setFromMatrixPosition(b.matrixWorld);const x=_hpv.x-Math.sin(q.yaw)*.05,z=_hpv.z-Math.cos(q.yaw)*.05,y=horseY(x,z,q.y),hx=horseY(x+.3,z,q.y)-horseY(x-.3,z,q.y),hz=horseY(x,z+.3,q.y)-horseY(x,z-.3,q.y);if(Math.abs(y-(q.by??q.y))>.6)return;
  _hpn.set(-hx,.6,-hz).normalize();_hpz.set(Math.sin(q.yaw),0,Math.cos(q.yaw));_hpx.crossVectors(_hpn,_hpz).normalize();_hpz.crossVectors(_hpx,_hpn);_hpm.makeBasis(_hpx,_hpn,_hpz).setPosition(x,y+.022,z);HPR.im.setMatrixAt(HPR.i,_hpm);HPR.im.instanceMatrix.needsUpdate=true;HPR.i=(HPR.i+1)%HPR.n;}

/* ================= co-op ================= */
/* [which, x,y,z, yaw, v, gait, stride, steer, jump, on it 1 or left somewhere 0, looking, lead, roll] and a run: [stage, start, how far, finish] */
function horseState(){const i=HO.me>=0?HO.me:HO.left>=0&&['out','home'].includes(HSS[HO.left].mode)?HO.left:-1;if(i<0)return null;const q=HSS[i],r=(v,k)=>Math.round(v*k)/k,o=[i,r(q.x,100),r(q.y,100),r(q.z,100),r(((q.yaw%6.28319)+6.28319)%6.28319,1000),r(q.v,100),r(q.g,10),r(q.ph,100),r(q.st||0,10),r(q.ja,100),HO.me>=0?1:0,r(HO.me>=0?HO.look:0,10),HO.lead,r(q.roll||0,100)];const R=typeof hrunState==='function'?hrunState():null;if(R)o.push(R);return o;}
function horseHeard(a){if(!Array.isArray(a))return null;const n=(k,lo,hi,d)=>num(a[k],lo,hi,d||0),i=Math.round(n(0,0,HORSES.length-1,-1));if(i<0)return null;return{i,x:n(1,WW.x0-900,WW.x1+900),y:n(2,-50,FAR_Y),z:n(3,FAR_Z-900,WW.z1+900),yaw:n(4,-7,7),v:n(5,-2,16),g:n(6,0,4),ph:n(7,0,1),st:n(8,-1,1),ja:n(9,0,1),on:a[10]===1,look:n(11,-2.5,2.5),lead:a[12]===1?1:0,roll:n(13,-.6,.6),run:typeof hrunHeard==='function'?hrunHeard(a[14]):null};}
function horseMates(dt,live){const now=performance.now()/1000,seen=new Set();
  for(const[id,m]of COOP.mates){const s=m.s.ho,c=m.walk;if(!s||!awake(m.s)&&!s.on){if(m.hr){m.hr=false;horseGearOff(c);}continue;}const q=HSS[s.i];
    /* the same horse at the same moment: whoever arrived first keeps it */
    if(HO.me===s.i&&s.on){if(skFirst(m.s))continue;horseDismount();toast(m.name+' got there first');}
    if(q.mode==='me'||q.mode==='out'&&q.own==='me'&&!s.on)continue;if(!s.on&&HO.me!==s.i&&q.mode!=='mate'&&q.own==='me')continue;
    seen.add(s.i);const age=clamp(now-m.s.at,0,.6),fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw),tx=s.x+fx*s.v*(age+.04),tz=s.z+fz*s.v*(age+.04);
    if(q.mode!=='mate'||Math.hypot(tx-q.x,tz-q.z)>14){q.mode='mate';q.x=tx;q.z=tz;q.y=s.y;q.yaw=s.yaw;q.ph=s.ph;q.gyT=undefined;q.graze=0;q.way=null;q.rest=0;}q.own=id;q.tack=true;const k=1-Math.exp(-dt*9);
    q.v=lerp(q.v,s.v,Math.min(1,dt*8));q.x+=fx*q.v*dt;q.z+=fz*q.v*dt;q.x+=(tx-q.x)*k;q.z+=(tz-q.z)*k;q.yaw=turn_(q.yaw,s.yaw,k);q.st=lerp(q.st,s.st,k);q.roll=lerp(q.roll||0,s.roll,k);q.lead=lerp(q.lead,s.lead,Math.min(1,dt*6));q.gi=s.g;q.look=lerp(q.look,s.on?-s.st*.3:0,k);q.rlook=lerp(q.rlook||0,s.look,k);
    {let e=s.ph+age*(q.H?horseFreq(q.H):1)-q.ph;e-=Math.round(e);if(Math.abs(s.v)>.3)q.ph=(q.ph+e*Math.min(1,dt*2)+1)%1;}
    if(s.ja>0&&!(q.jn>0)){q.jn=1;q.ja=Math.max(.001,s.ja);}if(q.jn>0){q.ja+=dt/.85;if(q.ja>=1){q.ja=0;q.jn=s.ja>0?1:0;if(s.ja>0)q.ja=.99;q.air=false;q.pitch=0;}else{q.pitch=.36*Math.cos(Math.PI*q.ja)*smooth(0,.12,q.ja)*smooth(1,.88,q.ja);q.air=true;}}if(!(q.ja>0))q.jn=0;
    const g=horseY(q.x,q.z,s.y);q.y=q.ja>0?Math.max(g,lerp(q.y,s.y,1-Math.exp(-dt*16))):g;q.rider=s.on?m:null;m.hr=s.on;if(!s.on&&c.hfist)horseGearOff(c);}
  for(const q of HSS)if(q.mode==='mate'&&!seen.has(q.i)){q.rider=null;q.ja=q.jn=0;q.air=false;q.roll=q.pitch=0;const d=Math.hypot(q.x-bodyX(),q.z-bodyZ());q.own=null;if(horseCamel(q.i)&&inTam(q.x,q.z)&&inTam(bodyX(),bodyZ())){q.mode='out';q.left=0;}else if(d<90){q.mode='home';q.left=0;q.way=null;}else horseSettle(q);}}

/* ================= stroking and feeding ================= */
/* your hand (petting.js) goes down the neck, or down the face from between the eyes; with a carrot it's flat under the nose.
   The places are found on the skin once for each build, and go with whichever bone they're on */
const _hTq=new THREE.Vector3(),_hTn=new THREE.Vector3(),_hTm=new THREE.Vector3();
function horseTouch(q,T,u,s,A){const H=q.H;if(!H||q.rider||q.mode==='me')return false;const B=H.B,J=B.J,h=B.o.head,hp=(y,z)=>[J.head[1]+(y-1.925)*h,J.head[2]+(z+1.185)*h*B.o.len],Y=y=>hmY(y,B.o),Z=z=>z*B.o.len;
  if(!B.touch&&B.o.camel){const on=(b,x,y,z)=>{const p=hmOn(B.S,[x,y,z],.006),r=J[b];return{b,p:[p[0]-r[0],p[1]-r[1],p[2]-r[2]],n:[p[3],p[4],p[5]]};},H0=J.head;B.touch={neck:[on('neck3',.14,Y(1.50),-1.24),on('neck2',.15,Y(1.27),-1.04),on('neck1',.18,Y(1.25),-.76)],face:[[.04,-.22],[.01,-.30],[-.02,-.38]].map(p=>on('head',.004,H0[1]+p[0],H0[2]+p[1])),nose:[on('head',.004,H0[1]-.11,H0[2]-.47)]};}
  if(!B.touch){const on=(b,x,y,z)=>{const p=hmOn(B.S,[x,y,z],.006),r=J[b];return{b,p:[p[0]-r[0],p[1]-r[1],p[2]-r[2]],n:[p[3],p[4],p[5]]};};B.touch={neck:[on('neck2',.14,Y(1.59),Z(-.92)),on('neck2',.15,Y(1.49),Z(-.80)),on('neck1',.18,Y(1.37),Z(-.66))],face:[[1.80,-1.46],[1.71,-1.53],[1.61,-1.60]].map(p=>on('head',.004,...hp(...p))),nose:[on('head',.004,...hp(1.45,-1.60))]};}
  /* the face only if you're standing in front of it */
  if(A.o){const lz=(A.x-q.x)*Math.sin(q.yaw)+(A.z-q.z)*Math.cos(q.yaw);const lx=(A.x-q.x)*Math.cos(q.yaw)-(A.z-q.z)*Math.sin(q.yaw);if(A.face===undefined)A.face=Math.abs(lx)<.58&&lz<-(B.o.camel?1.5:.9)*H.scale*B.o.len;}
  const L=q.fd?B.touch.nose:A.face?B.touch.face:B.touch.neck,k=Math.min(L.length-1.001,u*(L.length-1)),i=Math.max(0,Math.floor(k)),f=clamp(k-i,0,1),side=L===B.touch.neck?s:1,at=(o,P_,N)=>{P_.set(o.p[0]*side,o.p[1],o.p[2]).applyMatrix4(H.b[o.b].matrixWorld);N.set(o.n[0]*side,o.n[1],o.n[2]).transformDirection(H.b[o.b].matrixWorld);};
  if(A.o)H.g.updateMatrixWorld(true);at(L[i],T.p,T.n);if(L[i+1]){at(L[i+1],_hTq,_hTn);T.p.lerp(_hTq,f);T.n.lerp(_hTn,f).normalize();}if(q.fd){T.p.y-=.015;T.n.set(0,-1,0);}}
const HBOOK=['The bay horse','The dapple grey','The chestnut','The piebald cob','The Highland pony','The steady Haflinger','The golden Haflinger','The round Haflinger','The small Haflinger','The pale one by the yurt','The grey one by the yurt','The red one by the yurt','The patched one by the yurt','The cream one by the yurt','The pale camel','The sandy camel','The dark camel','The red camel','The palomino by the yurt','The black one by the yurt','The black horse in the snow','The orange horse in the snow','The white horse in the snow'],HLINES=['Leans into your hand and breathes out','Snuffles your sleeve for a carrot','Ears forward. You\'re all right, you are','Warm, and smells of hay and Sunday mornings','Rests a chin on your shoulder. It weighs more than you\'d think','Lower lip gone slack. That\'s the spot','Blows down your collar, to see what you\'re made of'];
const HCLINES=['Shuts one set of eyelashes, then the other','Hums. It may be a tune','Looks over your head at something much more interesting','Lets go a long sigh that smells of old hay','Softer than it looks. Nobody mention it','Chews to the left, chews to the right, considers you'];
for(const q of HSS){const own=[q.d.keen?['Can\'t stand still, but would like you to carry on','One eye on the track the whole time']:q.d.easy?['Asleep. Definitely asleep. Still enjoying it','Shifts a hoof the size of a dinner plate, very politely']:q.d.snack?['Goes straight for your pocket','Has already checked whether you shut the gate']:q.d.proud?['Allows it. Holds still for the other side as well','Knows exactly which side the light is better']:['Eyes half shut. Could do this all day','Nods, as if you\'d said something sensible']].flat(),L=q.d.kind==='camel'?HCLINES:own.concat(HLINES),bite=q.d.kind==='camel'?' a date':' a carrot';
  petAdd({get name(){return horseName(q.i);},get verb(){return(HO.carrots>0?'Give '+horseName(q.i)+bite:'Stroke '+horseName(q.i));},book:HBOOK[q.i],r:1.35,len:4.6,gap:.60,at:()=>q.H&&q.H.in&&q.mode!=='me'&&!q.rider&&HO.me<0?horseHead(q):null,ok:()=>!horseSide(q),busy:()=>q.munch>1.5,
    get lines(){return HO.carrots>0||q.fd?null:L;},pick:()=>q,side:(h,x,z)=>(PACT.face=undefined,(x-q.x)*Math.cos(q.yaw)-(z-q.z)*Math.sin(q.yaw)<0?-1:1),touch:horseTouch,
    look(h,A,v){v.copy(PT.p);if(!q.fd&&!A.face){const e=horseHead(q);v.lerp(_hTm.set(e[0],q.y+1.65*q.H.scale*(q.d.kind==='pony'?.86:q.d.kind==='camel'?1.15:1),e[2]),.5);}return v;},
    react(h,A){q.pat=Math.max(q.pat,A.k*1.4);q.petT=A.t;if(q.fd&&A.t>.9&&q.munch<=0)q.munch=3.2;if(A.k>.5&&!q.nick&&A.t>1.6){q.nick=1;const e=horseHead(q);const n=horseVoice(q,q.i%2?'horse-snort':'horse-nicker');if(n)sfxAt(n,.7,e[0],e[1],e[2]);}},done(){q.fd=0;q.nick=0;q.pat=Math.min(q.pat,.3);},
    pat(){const e=horseHead(q),n=horseName(q.i);if(HO.carrots>0){HO.carrots--;q.fd=1;q.fed=(q.fed||0)+1;sfxAt('horse-munch',1,e[0],e[1],e[2]);if(!SFX['horse-munch'])sfxAt('step-grass',.5,e[0],e[1],e[2]);toast(n,q.d.snack?['Gone before you\'d let go of it','Checks your other hand. And your pockets'][q.fed%2]:q.fed>2?q.d.kind==='camel'?'Your friend for life, or until the dates run out':'Your friend for life, or until the carrots run out':['Whiskers, warm breath, crunch','Very carefully, just with the lips'][q.fed%2]);}}});}

const SNB=[];      /* the names over the three boxes at Snow at the Door */
/* ================= prompts ================= */
function horseSpot(){if(!P.foot||P.inside||!HO.near||HO.me>=0||CINE.sit||PACT.o)return null;const x=FT.x,z=FT.z;let b=null;const S=horseSite();for(const q of S.H){const s=horseSide(q);if(s&&!horseTaken(q.i)){const d=Math.hypot(q.x-x,q.z-z);if(!b||d<b.d)b={k:'on',q,d,s};}}if(b)return b;
  const[u,v]=S.L(x,z),B=S.box0;if(u<B[0]||u>B[1]||v<B[2]||v>B[3])return null;const d=(p,r)=>Math.hypot(u-p[0],v-p[1])<r,T=S.tack,C=S.carrots;if(d(C,1.25)&&Math.hypot(u-C[0],v-C[1])<Math.hypot(u-T[0],v-T[1]))return{k:'carrot'};if(d(S.block,1.7)){const t=S.H.find(q=>q.mode==='tied'||q.mode==='out'&&Math.hypot(...(p=>[q.x-p[0],q.z-p[1]])(S.TW()))<1);return t&&t.H&&!horseTaken(t.i)?{k:'on',q:t,s:-1}:{k:'book'};}if(d(T,1.7))return{k:'book'};return null;}
function horsePrompt(pr,live){if(!live||!HSL.length)return pr;if(HO.me>=0){const r=typeof hrunPrompt==='function'&&!camelSpec()?hrunPrompt():'';if(r)return r;const q=HSS[HO.me];return HO.off||typeof HRUN!=='undefined'&&HRUN.run?'':HO.t<7&&Math.abs(q.v)<.2?'W: Walk on  \u00b7  E: Get off':Math.abs(q.v)<.2&&HO.gt===0?'E: Get off':'';}
  const s=HO.spot=horseSpot();if(!s||/Hold /.test(pr))return pr;const b=pr.startsWith('B:')?pr.split('  \u00b7  ')[0]+'  \u00b7  ':'';
  return b+(s.k==='on'?'E: Get on '+horseName(s.q.i):s.k==='book'?horseSite().wild?'E: Whistle for a '+(horseSite().k==='tam'?'camel':'horse')+(horseSite().k==='yurt'?', or see to the saddles':''):'E: Look in the stable book':horseSite().k==='tam'?HO.carrots<3?'E: Take a date'+(HO.carrots?' ('+HO.carrots+' in your pocket)':''):'Your pockets are full of dates':HO.carrots<3?'E: Take a carrot'+(HO.carrots?' ('+HO.carrots+' in your pocket)':''):'Your pockets are full of carrots');}
/* called first by interact(): true if E was for us */
function horseUse(){if(!HSL.length)return false;if(HO.me>=0){/* E gets off as well as on, unless there's a race to start here */if(typeof hrunUse!=='function'||camelSpec()||!hrunUse())horseB();return true;}const s=horseSpot();if(!s||!P.foot||boardOpen)return false;
  if(s.k==='on'){if(s.q.tack)horseMount(s.q.i,s.s);else{const w=horseBusy();if(w){toast(w);return true;}const q=s.q;blackout(()=>{if(P.foot&&!P.inside&&HO.me<0&&Math.hypot(FT.x-q.x,FT.z-q.z)<5){if(q.mode==='paddock'&&!q.S.wild){/* out through the gate */const S=q.S;[q.x,q.z]=S.W(S.out[0],S.out[1]);q.yaw=S.F.rot+S.out[2];q.y=horseY(q.x,q.z);}horseMount(q.i,s.s,true);}});}return true;}
  if(s.k==='book'){horseBook();return true;}if(HO.carrots<3){HO.carrots++;sfx('step-grass',.4);toast(horseSite().k==='tam'?HO.carrots===1?'A date, for whoever asks nicely':HO.carrots+' dates':HO.carrots===1?'A carrot, for whoever asks nicely':HO.carrots+' carrots');}return true;}
PLK.stable={name:'Stables',near:'Stables',col:'#2c4a3e',fg:'#f4ecd4',pri:5.1};
PLG.stable={s:'M7 19.500C4.500 15.500 4.200 4.600 12 4.600s7.500 10.900 5 14.900M5.600 19.700h3.600M14.800 19.700h3.600'};
if(HY)NEAR_ORDER.splice(NEAR_ORDER.indexOf('hotel'),0,'stable');
function horsePlaces(add,way){if(typeof GA!=='undefined'&&GA.lane){const e=GA.lane.pts[GA.lane.n-1],[x,z]=GA.W(4,20);add('stable','The Gathering, north of Ondolai',x,z,{name:'The Gathering, north of Ondolai',type:'stable',x:e.x,z:e.z,y:e.y});}if(AY.lane){const e=AY.lane.pts[AY.lane.n-1],[x,z]=AY.W(12,6);add('stable','Wild horses, above the Plaits',x,z,{name:'Wild horses, above the Plaits',type:'stable',x:e.x,z:e.z,y:e.y});}if(!HY)return;const[x,z]=HY.W(-1,33),[a,b]=HY.W(.4,14.6);add('stable','Hawthorn Stables',x,z,way('Hawthorn Stables','stable',a,b,surfaceH(a,b)));}

/* ================= every frame, from main.js, after the skis ================= */
function updateHorses(dt,live){if(!HSL.length)return;const c=camera.getWorldPosition(_hv3),cx=c.x,cz=c.z;HO.dt=dt;
  /* somebody has put you somewhere else, or on the bike, or you've gone indoors */
  if(HO.me>=0&&(!P.foot||P.inside||SK.held||CINE.sit||AB.foot>=0||trainOn('foot')||Math.hypot(FT.x-HO.fx,FT.z-HO.fz)>3))horsePutAway();
  HO.near=false;let any=false;for(const S of HSL){const D0=S.D=Math.hypot(cx-S.F.x,cz-S.F.z);if(S.k==='haw')HYG.g.visible=D0<1500;
    const busy=S.H.some(q=>q.mode==='me'||q.mode==='mate'||q.mode==='out')||[...COOP.mates.values()].some(m=>m.s.ho&&HSS[m.s.ho.i].S===S);S.near=D0<430;if(S.near)HO.near=true;S.on=false;
    if(!S.near&&!busy){if(S.up){S.up=false;for(const q of S.H)if(q.H&&q.H.in){scene.remove(q.H.g);q.H.in=false;}}if(D0<900&&live)horseMake(S,2);continue;}
    if(!horseMake(S,HO.me>=0?20:3))continue;S.up=S.on=any=true;
    if(!S.set){S.set=true;for(const q of S.H)if(q.mode!=='mate'&&!(q.mode==='out'&&q.come))horseSettle(q);}
    /* night and morning: in and out, when nobody's near enough to see it done */
    if(live&&(S.nt=(S.nt||0)-dt)<0){S.nt=4;for(const q of S.H)if((q.mode==='stall'||q.mode==='paddock')&&q.mode!==horsePost(q.i)&&(D0>110||!S.near))horseSettle(q);}
    {const sig=S.H.map(q=>horseName(q.i)).join('|')+(S.chosen?S.fav:-1);if(sig!==S.sig||!HO.sig){S.sig=sig;const n=S.H.map(q=>horseName(q.i)),f=S.chosen?HSS[S.fav].n:-1;S.wild||(S.k==='haw'?drawStallBoards(n,f):S.k==='snow'?drawStallBoards(n,f,SNB):afBoards(n,f));}}}
  if(!any){HCL.im.visible=false;return;}if(HO.near)horseSounds();if(HSL.every(S=>S.sig||!S.on))HO.sig='1';
  horseMates(dt,live);const folk=horseFolk();
  /* a horse is a solid thing to walk into */
  if(P.foot&&!P.inside&&HO.me<0&&!CINE.sit&&!PACT.o&&!(HO.from))for(const q of HSS){if(!q.S.on||!q.H)continue;const dx=FT.x-q.x,dz=FT.z-q.z;if(q.mode==='stall'||dx*dx+dz*dz>4||Math.abs((FT.y||0)-q.y)>1.6)continue;const c=Math.cos(q.yaw),s=Math.sin(q.yaw),lx=dx*c-dz*s,lz=dx*s+dz*c,l=q.H.B.o.len,pz=clamp(lz,-(q.d.kind==='camel'?1.12:.85)*l,.70*l),ex=lx,ez=lz-pz,d=Math.hypot(ex,ez),R=.62*q.H.scale;if(d<R&&d>.001){const k=(R-d)/d;FT.x+=(ex*c+ez*s)*k;FT.z+=(-ex*s+ez*c)*k;}}
  if(HO.me>=0&&live&&dt>0){const q=HSS[HO.me];/* the mouse turned FT: take that as looking about */
    const dy=FT.yaw-HO.sy,dp=FT.pitch-HO.sp;if(dy||dp){/* as far round as a neck goes, and the further round the less far down: over your shoulder there's only the inside of your own collar */const T3=V3.mt;HO.look=T3?HO.look+dy:clamp(HO.look+dy,-1.62,1.62);HO.lookP=clamp(HO.lookP+dp,T3?-.9:lerp(-.92,-.38,smooth(.55,1.35,Math.abs(HO.look))),.8);HO.lookT=T3?2.2:.9;}if(!W.lookLock&&(HO.lookT-=dt)<0){const f=Math.exp(-dt*3);if(V3.mt)HO.look=Math.atan2(Math.sin(HO.look),Math.cos(HO.look));else HO.look=clamp(HO.look,-1.62,1.62);HO.look*=f;HO.lookP*=f;}
    const n=Math.max(1,Math.ceil(dt/.026));for(let i=0;i<n&&HO.me>=0;i++)horseRide(q,dt/n,live);}
  for(const q of HSS){if(!q.S.on||!q.H)continue;const H=q.H,D=Math.hypot(q.x-cx,q.z-cz),show=D<330;if(!show){if(H.in){scene.remove(H.g);H.in=false;}if(q.mode==='out'||q.mode==='home')horseIdle(q,dt,folk);if(q.v){q.x-=Math.sin(q.yaw)*q.v*dt;q.z-=Math.cos(q.yaw)*q.v*dt;}continue;}if(!H.in){scene.add(H.g);H.in=true;q.gyT=undefined;}
    const me=q.mode==='me',mate=q.mode==='mate';
    /* far off, a rougher copy, moved every other frame */
    const lo=D>42;if(H.lo!==lo){H.lo=lo;H.skin.geometry=lo?H.B.lo:H.B.hi;}if(D>70&&!me&&((q.i+(HO.fr=(HO.fr||0)+1))&1)&&!mate){q.owe=(q.owe||0)+dt;continue;}const t=dt+(q.owe||0);q.owe=0;
    if(!me&&!mate&&live){horseIdle(q,t,folk);if(q.mode!=='home')q.spin=0;const w=q.want||0;q.v+=clamp(w-q.v,-2.6*t,1.5*t);q.gi=q.v<.1&&w<.1?0:q.v<(q.d.kind==='camel'?2.9:2.5)?1:2;q.x-=Math.sin(q.yaw)*q.v*t;q.z-=Math.cos(q.yaw)*q.v*t;q.st=lerp(q.st,0,Math.min(1,t*4));if(q.v>.02||q.mode==='home')q.y=horseY(q.x,q.z,q.y);}
    if(H.tack.visible!==!!q.tack)H.tack.visible=!!q.tack;if(q.tack)hwTick(q);horseLife(q,t,me||mate);horsePlace(q,t,D);
    /* hooves: heard as each one lands */
    if(live)for(let i=0;i<4;i++){const l=H.land[i];if(l&&!q.land[i]&&Math.abs(q.v)>.25&&!(q.ja>0)&&D<60){const k=me?HO.kind:(q.kt=(q.kt||0)-1)<0?(q.kt=5,q.kind=horseFloor(q.x,q.z,q.y)):q.kind||'grass';hoofSound(q,k,me,q.v);if(k==='snow'){if(D<45&&q.d.kind!=='camel')hoofPrint(q,i);if(q.v>2.4&&D<40&&Math.random()<.8)horseClod(q,i,.8);}else if(q.v>5&&D<30&&Math.random()<.6)horseClod(q,i,1);}q.land[i]=l;}
    H.rein.m.visible=H.tack.visible&&D<60;
    if(me)continue;
    if(q.rider&&q.rider.walk){const w=q.rider.walk;H.g.updateMatrixWorld(true);riderPose(w,q,q.rider.wv>0);w.g.position.set(q.x,q.by,q.z);w.g.rotation.set(0,q.yaw,0);w.g.visible=true;w.g.scale.setScalar(1);q.rider.fx=q.x;q.rider.fz=q.z;q.rider.fy=q.by;q.rider.fyaw=q.yaw;if(D<60)horseReinTo(H,_hh,.035);}
    else if(H.rein.m.visible){const s=H.seat;horseReinTo(H,[[-.05,s+(H.rig.cam?.09:.05),(H.rig.cam?-.36:-.44)*H.B.o.len],[.05,s+(H.rig.cam?.09:.05),(H.rig.cam?-.36:-.44)*H.B.o.len]],.10,.02);}}
  if(HO.me>=0&&MYSELF){const q=HSS[HO.me],H=q.H,w=MYSELF.walk;w.sit=w.lie=0;if(w===V3.me)w.g.scale.setScalar(1);H.g.updateMatrixWorld(true);riderPose(w,q,COOP.waveT>0);w.g.position.set(q.x,q.by,q.z);w.g.rotation.set(0,q.yaw,0);w.g.visible=true;horseReinTo(H,_hh,.035);
    const ey=horseEye(q),sc=H.scale,fw=-.02+.10*clamp(q.g-3,0,1)+(HO.ja?.08*Math.sin(Math.PI*HO.ja):0),ex=q.x-Math.sin(q.yaw)*fw,ez=q.z-Math.cos(q.yaw)*fw;let k=1;rig.position.set(ex,ey,ez);let yaw=q.yaw,lp=HO.lookP,ly=HO.look;
    if(HO.from){k=smooth(0,.85,HO.t);const f=HO.from;rig.position.set(lerp(f[0],ex,k),lerp(f[1],ey,k)+.22*Math.sin(Math.PI*k),lerp(f[2],ez,k));ly=lerp(f[3],ly,k);lp=lerp(f[4],lp,k);if(k>=1)HO.from=null;}
    rig.rotation.y=yaw;leanG.rotation.x=(H.pit||0)*.16+(q.pitch||0)*.25;leanG.rotation.z=((q.roll||0)+(H.sway||0)*.6)*(W.horizon?0:.45);head.rotation.set(clamp(-.165+lp,-1.25,1),ly,0);camera.fov+=clamp((q.v-5)/9,0,1)*6;camera.updateProjectionMatrix();
    FT.x=q.x;FT.z=q.z;FT.y=q.y;FT.yaw=HO.sy=q.yaw;FT.pitch=HO.sp=0;FT.hop=0;HO.fx=q.x;HO.fz=q.z;
    /* no lamp of its own: it hung from your eyes, and lit a bright round patch wherever you looked. litHere (js/wear.js) sees to you, and the moon to the rest */if(HO.lamp)horseLampOff();}
  else if(HO.lamp)horseLampOff();
  horseClods(dt);if(typeof updateHrun==='function')updateHrun(dt,live);}
function horseLampOff(){HO.lamp=false;hl.angle=.38;hl.position.set(0,-.8,-1);hlT.position.set(0,-1.6,-40);}
/* the three builds, a few milliseconds a frame, then the horses one at a time. True when they're all here */
function horseMake(S,ms){if(S.made)return true;for(const k of S.kinds)if(!hmBuild(k,ms))return false;for(const q of S.H)if(!q.H){horseReady(q);return S.H.every(h=>h.H)&&(S.made=true);}return S.made=true;}
