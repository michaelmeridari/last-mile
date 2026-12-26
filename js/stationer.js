/* ---------- the stationers: one each in Aldbury, Varnholt, Portamare and Lanshu ----------
   A small shop of its own with notebooks down one wall and jars of pencils down the other. What they sell is NPCOV and PENCILS in js/notepad.js,
   by country. Tortanya and Altanuur sell theirs over the counter of the general store and the filling stations, as they always have.
     STN_        the shops: where each one stands, what it's called, who's behind the counter, its colours. Found by hand on empty ground after
                 everything else had its plot, so nothing moved for them. gy: the pavement in front; y: the floor
     STNP        the plan they share. Its own axes: x across the front, z out of the front door (0 in the middle), y 0 at the floor
     stnFront[]  the outside, one for each country; stnRoom(S) everything in it */
const STNP={W:4.3,D:3.7,I:.3,CH:3.05,OPS:[[-1.3,2.25,.72,2.5],[2.5,.75,-.02,2.35]]};
const STN_=[
  {k:'aldmoor',name:'Blott & Nibley',town:'Aldbury',x:16988.4,z:-6830,ox:1,oz:0,gy:30.35,y:30.62,sign:{bg:'#173a30',fg:'#f0d890',ed:'#c8a04a'},who:'Ida Blott',
    look:{kind:'staff',top:0x2f5a4a,leg:0x26262c,hair:0xc9c4bd,skin:.14,size:.95,phase:2.7,hs:4},
    F:{wall:0xdfe0cc,dado:[4,0x24483c],floor:[1,0x7a5236],ceil:0xf1ead9,trim:0xf0e8d4,wd:0x5a3624,wd2:0x7a4c2e,cl:0x24483c,rug:[0x6a2f36,0xc8a04a],amb:0x77736a,lamp:0xffe2b8,shade:0x24483c},
    say:['"Mind the pencils. They\'re all pointing the same way and I\'d like it kept."','"We did have a rubber. Somebody used it."','"You never have to charge a notepad. I tell people that. They look at their phones."','"Nibley\'s in the back. He\'s been sharpening since Tuesday."'],
    none:'"No hurry. Paper keeps."'},
  {k:'norvale',name:'Spitz',town:'Varnholt',x:21255.4,z:-25037.1,ox:.51,oz:.86,gy:78.9,y:79.14,sign:{bg:'#5a2a1c',fg:'#ffe9b8',ed:'#d8a848'},who:'Ulla Spitz',
    look:{kind:'staff',her:1,top:0x7a2434,leg:0x24262c,hair:0xd0a860,skin:.08,size:1.03,phase:.9},
    F:{wall:0xe8d8b8,dado:[4,0xa8733f],floor:[1,0x9a6b45],ceil:0xb98a5c,trim:0x7a4a2a,wd:0x9a6a40,wd2:0xb07f4c,cl:0x7a2434,rug:[0x7a2434,0xf0e4c8],amb:0x776c5e,lamp:0xffd8a4,shade:0x8a2436},
    say:['"Every pencil in here was a tree. I knew some of them."','"Snow is the easiest thing to draw. You buy the paper, and then you stop."','"The sharpener is from 1911. Please keep your scarf out of it."','"You want to sit down? Buy a notepad. Then you are not sitting, you are sketching."'],
    none:'"Good. Think about it. The mountain is not going anywhere."'},
  {k:'dalmalio',name:'La Matita',town:'Portamare',x:38374.2,z:-7622.85,ox:.04,oz:.999,gy:4.13,y:4.5,sign:{bg:'#1f5f96',fg:'#fff6dc',ed:'#f0c23a'},who:'Bruna',
    look:{kind:'staff',her:1,top:0xf4f1e6,leg:0x2c3a4c,hair:0x2a1c16,skin:.42,size:.98,phase:1.6},
    F:{wall:0xf8f2e2,dado:[8,0x3f82b8],floor:[2,0xc8a07a],ceil:0xf8f4ea,trim:0xf4f1e6,wd:0x7f4e2c,wd2:0xa06a3c,cl:0x2f6fb0,rug:[0x2f6fb0,0xf0c23a],amb:0x7e7a70,lamp:0xffe8c6,shade:0xd8a63c},
    say:['"Everybody draws the bell tower. The bell tower is tired. Draw a cat."','"The sea is two pencils. Three, if you\'re honest."','"We shut at one. We open again when it isn\'t one any more."','"The lemon paper doesn\'t smell of lemon. I\'ve had letters."'],
    none:'"Look, look. Looking is free. It\'s how I pay for the paper."'},
  {k:'yunhai',name:'The Fifth Treasure',town:'Lanshu',x:66662.2,z:-28286.4,ox:0,oz:-1,gy:491,y:491.26,sign:{bg:'#3a2018',fg:'#e8c060',ed:'#a8301e'},who:'Lio Tan',
    look:{kind:'staff',top:0x2c4a72,leg:0x26262c,hair:0xe0dcd4,skin:.30,size:.94,phase:3.3,hs:1},
    F:{wall:0xeee6d2,dado:[4,0x5a3022],floor:[1,0x6e4630],ceil:0x8a5a38,trim:0x5a2a1e,wd:0x6a3a26,wd2:0x8a5434,cl:0x263a5c,rug:[0x263a5c,0xc8952e],amb:0x7a7060,lamp:0xffd8a8,shade:0xe08a3a},
    say:['"Brush, ink, paper, stone. Those are the four treasures. The fifth is a rubber."','"The brush never makes a mistake. I\'ve asked it."','"Write slowly. The paper has all afternoon."','"A man bought a brush here to write one letter. That was the spring before last. He says it\'s coming on."'],
    none:'"Come back when there is something you\'d like to say."'}];

/* ================= outside ================= */
/* the walls and the shop window. T: how high the front goes; st, wc: what it's made of; fr: the window's frame, pn: the panel under it */
function stnShell(p,T,st,wc,fr,pn){const{W,D,I,OPS}=STNP;p.st(st);for(const[a,b,y0,y1]of hallPieces(OPS,-W,W,-1.2,T))if(b-a>.01&&y1>y0)p.bx(a,b,y0,y1,D-.2,D,wc);
  p.bx(-W,W,-1.2,T,-D,-D+I,wc);for(const s of[-1,1])p.bx(s*W,s*(W-I),-1.2,T,-D+I,D-.2,wc);
  const[[wx,ww,w0,w1],[dx,dw,,dh]]=OPS;p.st(0);for(const e of[-1,1]){p.bx(wx+e*ww,wx+e*(ww-.08),w0,w1,D-.2,D+.05,fr);p.bx(dx+e*(dw+.09),dx+e*(dw-.01),0,dh+.09,D-.21,D+.07,fr);}p.bx(wx-ww-.06,wx+ww+.06,w0-.09,w0+.01,D-.21,D+.16,fr);p.bx(wx-ww,wx+ww,w1-.08,w1,D-.2,D+.05,fr);p.bx(dx-dw-.09,dx+dw+.09,dh-.01,dh+.09,D-.21,D+.07,fr);
  for(const u of[-ww/3,ww/3])p.bx(wx+u-.025,wx+u+.025,w0,w1,D-.17,D-.03,fr);p.bx(wx-ww,wx+ww,w1-.46,w1-.42,D-.17,D-.03,fr);
  if(pn!==undefined)for(let i=0;i<3;i++){const x=wx+(i-1)*ww*2/3,h=ww/3-.08;p.bx(x-h,x+h,.10,w0-.14,D,D+.03,pn);p.bx(x-h+.07,x+h-.07,.17,w0-.21,D+.03,D+.045,fr);}}
/* the stone the walls stand on, all the way round but for the door */
function stnPlinth(p,c){const{W:X,D,OPS}=STNP,[dx,dw]=OPS[1];p.st(2);p.bx(-X-.05,dx-dw-.1,-1.2,.10,D-.1,D+.03,c);p.bx(dx+dw+.1,X+.05,-1.2,.10,D-.1,D+.03,c);p.bx(-X-.05,X+.05,-1.2,.10,-D-.05,-D+.1,c);for(const s of[-1,1])p.bx(s*(X+.05),s*(X-.1),-1.2,.10,-D,D,c);}
/* a pencil you can see from the other end of the street, or a brush. a: the point, b: the other end */
function stnPencil(p,a,b,r,c,brush){const at=t=>a.map((q,i)=>lerp(q,b[i],t));p.st(0);
  if(brush){p.tube(at(.30),b,r*.62,r*.55,10,c,true);p.tube(at(.24),at(.31),r*.80,r*.72,10,0xd0a24a);p.tube(at(.13),at(.25),r*.92,r*.76,10,0x2a2420);p.tube(at(.0),at(.13),.012,r*.92,10,0x1a1614);p.tube(at(.96),b,r*.70,r*.70,10,0xa8301e,true);return;}
  p.tube(at(.05),at(.17),r*.30,r,6,0xe6c491);p.tube(a,at(.06),.008,r*.33,6,0x2a2a2e);p.tube(at(.17),at(.86),r,r,6,c);p.tube(at(.86),at(.92),r*1.04,r*1.04,12,0xc9b26a);p.tube(at(.92),b,r*.98,r*.94,12,0xd88a8a,true);}
/* a window upstairs */
const stnWin=(p,W,x,y,w,h,f)=>hallWin(p,W,0,STNP.D,x,y,w,h,f);
const stnFront={
 aldmoor(S,g,p,W,l){const{W:X,D}=STNP,BR=0xa4553f,GN=0x1f4a3c,ST=0xf0e8d4,T=6.3,sash=hallSash(p,0xf4f1e8);stnShell(p,T,1,BR,GN,0x2a5e4c);
  /* the shopfront: pilasters, a fascia and a little cornice */
  p.st(0);for(const x of[-4.12,1.30,3.98])p.bx(x-.17,x+.17,-.2,2.66,D,D+.12,GN);p.bx(-X-.02,X+.02,2.62,3.24,D,D+.20,GN);p.bx(-X-.12,X+.12,3.24,3.36,D,D+.34,ST);for(const x of[-4.12,3.98])p.bx(x-.20,x+.20,2.60,3.30,D+.14,D+.36,GN);
  stnPlinth(p,0xbdb4a0);for(const s of[-1,1])for(let k=0;k<6;k++)p.bx(s*(X+.03),s*(X-(k%2?.30:.5)),3.45+k*.47,3.45+k*.47+.42,D-.05,D+.04,ST);
  for(const x of[-2.75,0,2.75])stnWin(p,W,x,3.95,1.0,1.55,(a,y,w,h,d)=>{sash(a,y,w,h,d);p.st(0);p.bx(a-w/2-.16,a+w/2+.16,y-.17,y-.04,d,d+.16,ST);p.bx(a-w/2-.12,a+w/2+.12,y+h+.04,y+h+.26,d,d+.07,ST);});
  /* slates, and the chimney that heats Mr Nibley */
  p.st(0);p.bx(-X-.1,X+.1,T-.2,T,-D-.1,D+.14,ST);{const o=.38,h=2.1,y0=T;p.st(4);p.quad([-X-.15,y0,D+o],[X+.15,y0,D+o],[X+.15,y0+h,0],[-X-.15,y0+h,0],0x4a5058);p.quad([X+.15,y0,-D-o],[-X-.15,y0,-D-o],[-X-.15,y0+h,0],[X+.15,y0+h,0],0x4a5058);p.st(1);for(const s of[-1,1]){const A=[s*X,y0-.02,D],B=[s*X,y0-.02,-D],C=[s*X,y0+h-.12,0];s>0?p.tri(A,B,C,BR):p.tri(B,A,C,BR);}p.st(0);p.bx(-X-.17,X+.17,y0+h-.06,y0+h+.08,-.1,.1,0x3a4046);
   p.st(1);p.bx(X-1.15,X-.35,y0+.6,y0+h+1.0,-1.1,-.35,BR);p.st(0);p.bx(X-1.22,X-.28,y0+h+1.0,y0+h+1.14,-1.17,-.28,ST);for(const u of[-.95,-.55])p.tube([X+u,y0+h+1.1,-.72],[X+u,y0+h+1.5,-.72],.12,.10,8,0xb0683f,true);}
  stnPencil(p,[-1.95,3.62,D+.42],[1.95,6.0,D+.42],.13,0xe0b02c);for(const t of[.3,.7]){const x=lerp(-1.95,1.95,t),y=lerp(3.62,6.0,t);p.tube([x,y,D],[x,y,D+.42],.03,.03,5,0x22262a);}
  /* a lamp over the door */p.bx(2.48,2.52,2.50,2.54,D,D+.5,0x22262a);l.tube([2.5,2.18,D+.45],[2.5,2.46,D+.45],.09,.11,8,0xffffff,true);p.tube([2.5,2.45,D+.45],[2.5,2.56,D+.45],.16,.04,8,0x22262a,true);},

 norvale(S,g,p,W,l){const{W:X,D}=STNP,WD=0x7a4c2e,WD2=0x8a5a34,ST=0xb8b0a2,T=5.0,PK=.62,RY=T+X*PK;stnShell(p,3.1,3,0xeee4cc,0x5a3420,0x7a2434);
  stnPlinth(p,ST);for(const s of[-1,1])for(const z of[-D,D-.5])p.bx(s*(X+.05),s*(X-.28),-.2,3.1,z-(z>0?0:.05),z+.5+(z>0?.05:0),ST);
  /* logs above, up into the gable */
  p.st(5);for(const s of[-1,1])p.bx(s*(X+.04),s*(X-.2),3.1,T,-D,D,WD);for(const z of[D,-D]){const e=z>0?1:-1,q=z+e*.04,A=[-X,3.1,q],B=[X,3.1,q],C=[X,T,q],E=[-X,T,q],G=[0,RY,q];if(e>0){p.quad(A,B,C,E,WD);p.tri(E,C,G,WD);}else{p.quad(B,A,E,C,WD);p.tri(C,E,G,WD);}}
  p.bx(-X-.1,X+.1,3.0,3.18,D-.1,D+.12,WD2);
  /* a balcony, hearts and all, and more geraniums than it was built for */
  {const y=3.32,z1=D+.95;p.bx(-3.5,3.5,y-.14,y,D,z1,WD2);for(const x of[-3.3,-1.1,1.1,3.3])p.bx(x-.07,x+.07,y-.42,y-.14,D,z1-.1,0x5a3420);for(let i=0;i<=22;i++){const x=-3.42+i*.311;p.bx(x-.10,x+.10,y,y+.74,z1-.06,z1-.02,i%2?WD2:WD);}p.bx(-3.55,3.55,y+.74,y+.82,z1-.10,z1+.03,0x5a3420);for(const s of[-1,1])p.bx(s*3.5,s*3.44,y,y+.76,D,z1,WD);
   p.st(0);p.bx(-3.3,3.3,y+.50,y+.70,z1-.01,z1+.20,0x5a3420);for(let i=0;i<30;i++)p.cbox(-3.2+i*.221,y+.76+hallSpeck(i,2,3)*.07,z1+.08+hallSpeck(i,5,1)*.05,.17,.17,.18,[0xc8322a,0x4c6a34,0xe05a5a,0x3f6a3a][i%4],true);}
  const sh=(x,y,w,h,d)=>{p.st(0);for(const s of[-1,1])p.cbox(x+s*w/2,y+h/2,d+.07,.09,h+.08,.1,0xf2ead8,true);for(const v of[0,h])p.cbox(x,y+v,d+.08,w+.12,.09,.12,0xf2ead8,true);p.cbox(x,y+h/2,d+.075,.05,h,.06,0xf2ead8,true);p.cbox(x,y+h*.6,d+.075,w,.045,.06,0xf2ead8,true);for(const s of[-1,1]){const q=x+s*(w/2+.27);p.cbox(q,y+h/2,d+.07,.40,h+.05,.06,0x2f5a48,true);p.cbox(q,y+h*.55,d+.105,.12,.12,.02,0xf0d060,true);}};
  for(const x of[-2.2,2.2])stnWin(p,W,x,3.72,.9,1.25,(a,y,w,h,d)=>sh(a,y,w,h,d));W.at(0,0,.04,0);for(const x of[-2.2,2.2])W.quad([x-.45,3.72,D+.03],[x+.45,3.72,D+.03],[x+.45,4.97,D+.03],[x-.45,4.97,D+.03],0xffffff);W.m=null;
  /* the roof, deep enough to stand under, with last winter's snow along the top */
  {const o=.95,th=.2,Z0=-D-.7,Z1=D+1.35,yb=T-o*PK;for(const s of[-1,1]){const a=[s*(X+o),yb],Q=(A,B,C,E,c)=>s>0?p.quad(A,B,C,E,c):p.quad(B,A,E,C,c),v=(q,h,z)=>[q[0],q[1]+h,z],b=[0,RY],m=[a[0]*.42,lerp(RY,yb,.42)];p.st(4);Q(v(a,th,Z1),v(a,th,Z0),v(b,th,Z0),v(b,th,Z1),0x74402f);p.st(5);Q(v(a,0,Z0),v(a,0,Z1),v(b,0,Z1),v(b,0,Z0),WD2);p.st(0);Q(v(a,0,Z1),v(a,0,Z0),v(a,th,Z0),v(a,th,Z1),0x5a3420);Q(v(m,th+.10,Z1-.1),v(m,th+.10,Z0+.1),v(b,th+.16,Z0+.1),v(b,th+.16,Z1-.1),0xf2f6fa);Q(v(m,th,Z1-.1),v(m,th,Z0+.1),v(m,th+.10,Z0+.1),v(m,th+.10,Z1-.1),0xe2eaf2);
     p.st(5);for(const z of[Z1,Z0]){const f=z>0;const R=(A,B,C,E)=>(s>0)===f?p.quad(A,B,C,E,0x5a3420):p.quad(B,A,E,C,0x5a3420);R(v(a,-.16,z),v(a,th+.04,z),v(b,th+.04,z),v(b,-.16,z));}}
   p.st(0);p.bx(-.12,.12,RY+th-.04,RY+th+.2,Z0,Z1,0xf2f6fa);p.st(5);for(const s of[-1,1])for(const t of[.25,.72]){const x=s*(X+o)*(1-t),y=lerp(yb,RY,t);p.bx(x-.08,x+.08,y-.24,y-.02,D,Z1-.12,0x5a3420);}}
  stnPencil(p,[0,4.25,D+.34],[0,6.85,D+.34],.13,0xb8322a);for(const y of[5.0,6.3])p.tube([0,y,D],[0,y,D+.34],.03,.03,5,0x22262a);
  for(const x of[1.25,3.75]){p.st(0);p.bx(x-.03,x+.03,2.22,2.27,D,D+.3,0x22262a);p.bx(x-.12,x+.12,2.17,2.22,D+.14,D+.38,0x22262a);l.bx(x-.08,x+.08,1.90,2.17,D+.18,D+.34,0xffffff);p.bx(x-.10,x+.10,1.86,1.90,D+.16,D+.36,0x22262a);}},

 dalmalio(S,g,p,W,l){const{W:X,D}=STNP,OC=0xe8b088,WH=0xf6f1e4,BL=0x2f6fa8,T=6.1;stnShell(p,T,3,OC,WH,BL);
  stnPlinth(p,0xd8ccb0);p.st(0);p.bx(-X-.03,X+.03,3.34,3.46,D,D+.08,WH);for(const s of[-1,1])p.bx(s*(X+.02),s*(X-.28),.1,T-.2,D,D+.05,WH);
  /* stone round the door, tiles under the window */
  for(const e of[-1,1])p.bx(2.5+e*.86,2.5+e*1.06,0,2.58,D,D+.10,WH);p.bx(1.40,3.60,2.45,2.66,D,D+.14,WH);
  /* upstairs: blue shutters, a rail, somebody's washing nearly dry */
  const sh=(x,y,w,h,d)=>{p.st(0);p.bx(x-w/2-.12,x+w/2+.12,y+h,y+h+.14,d,d+.09,WH);for(const s of[-1,1]){p.bx(x+s*w/2,x+s*(w/2+.10),y-.05,y+h,d,d+.07,WH);const q=x+s*(w/2+.32);p.cbox(q,y+h/2,d+.05,.42,h,.05,BL,true);for(let k=0;k<9;k++)p.cbox(q,y+.12+k*(h-.24)/8,d+.085,.32,.05,.03,0x255a8c,true);}p.cbox(x,y+h/2,d+.05,.05,h,.05,WH,true);for(const v of[.33,.66])p.cbox(x,y+h*v,d+.05,w,.04,.05,WH,true);
    p.bx(x-.85,x+.85,y-.17,y-.05,d,d+.55,WH);for(let i=0;i<=10;i++)p.tube([x-.8+i*.16,y-.05,d+.5],[x-.8+i*.16,y+.72,d+.5],.012,.012,4,0x22262a);for(const s of[-1,1])for(const v of[.18,.36])p.tube([x+s*.8,y-.05,d+v],[x+s*.8,y+.72,d+v],.012,.012,4,0x22262a);p.bx(x-.83,x+.83,y+.70,y+.75,d+.47,d+.53,0x22262a);for(const s of[-1,1])p.bx(x+s*.83,x+s*.78,y+.70,y+.75,d,d+.5,0x22262a);
    for(let i=0;i<9;i++)p.cbox(x-.68+i*.17,y+.60+hallSpeck(i,x,3)*.18,d+.58,.16,.18,.15,[0xd0407a,0x4a7a3a,0xe06a9a][i%3],true);};
  for(const x of[-2.5,2.5])stnWin(p,W,x,3.75,.95,1.75,sh);
  /* a striped awning over the window */
  {const n=14,x0=-3.75,x1=1.15,y0=3.30,y1=2.72,z=D+1.25;for(let i=0;i<n;i++){const a=lerp(x0,x1,i/n),b=lerp(x0,x1,(i+1)/n),c=i%2?0xf6f1e4:0x2f6fa8;p.quad([a,y1,z],[b,y1,z],[b,y0,D],[a,y0,D],c);p.quad([b,y1-.02,z],[a,y1-.02,z],[a,y0-.02,D],[b,y0-.02,D],0xa8a498);p.quad([a,y1-.2,z],[b,y1-.2,z],[b,y1,z],[a,y1,z],c);p.quad([b,y1-.2,z-.01],[a,y1-.2,z-.01],[a,y1,z-.01],[b,y1,z-.01],0xa8a498);}for(const x of[x0+.05,x1-.05])p.tube([x,2.5,D],[x,y1,z],.018,.018,5,0x3a3a3a);}
  /* round tiles on a low roof */
  {const o=.5,h=1.25,y=T;p.st(0);p.bx(-X-.2,X+.2,T-.14,T,-D-.2,D+.2,WH);const A=[[-X-o,y,D+o],[X+o,y,D+o],[X+o,y,-D-o],[-X-o,y,-D-o]],B=[[-1.0,y+h,0],[1.0,y+h,0]],C=0xc8744a;p.st(4);p.quad(A[0],A[1],B[1],B[0],C);p.quad(A[2],A[3],B[0],B[1],C);p.tri(A[1],A[2],B[1],C);p.tri(A[3],A[0],B[0],C);p.st(0);p.quad(A[3],A[2],A[1],A[0],0xd8ccb0);for(const[a,b]of[[B[0],B[1]],[A[0],B[0]],[A[1],B[1]],[A[2],B[1]],[A[3],B[0]]])p.tube(a,b,.10,.10,6,0xb8663e);}
  stnPencil(p,[0,3.72,D+.30],[0,5.92,D+.30],.13,0x2a7ab8);for(const y of[4.4,5.5])p.tube([0,y,D],[0,y,D+.30],.03,.03,5,0x22262a);
  /* a lemon tree by the door */
  p.tube([3.98,0,D+.75],[3.98,.46,D+.75],.19,.27,12,0xb8663e);p.tube([3.98,.44,D+.75],[3.98,1.15,D+.75],.035,.03,6,0x6a4a30);p.geo(new THREE.SphereGeometry(.40,12,9),C=>C.setRGB(.17,.34+.05*Math.sin(p.k*7.7),.14),new THREE.Matrix4().setPosition(3.98,1.45,D+.75));for(let i=0;i<9;i++){const a=i*2.4,y=1.2+i*.055,r=.39*Math.sqrt(Math.max(.1,1-Math.pow((y-1.45)/.40,2)));p.geo(new THREE.SphereGeometry(.05,7,5),0xf0c830,new THREE.Matrix4().setPosition(3.98+Math.cos(a)*r,y,D+.75+Math.sin(a)*r));}S.out=[[3.98,D+.75,.28]];
  p.bx(1.34,1.38,2.30,2.34,D,D+.32,0x22262a);l.bx(1.28,1.44,1.98,2.24,D+.22,D+.38,0xffffff);p.bx(1.26,1.46,2.24,2.30,D+.20,D+.40,0x22262a);},

 yunhai(S,g,p,W,l){const{W:X,D}=STNP,C=YUC_,b=new GB(true),sd=.41;b.fd=[0,0,0,0];
  yuHall(b,{w:X*2+.12,d:D*2+.12,h:3.35,n:3,m:3,open:true,plinth:0,sd,tile:C.tile,rise:2.5,eave:1.25,lift:.7,bs:.5,t:'gable',end:.8,cr:.16});YUK.box(b,-X-.25,-1.2,-D-.25,X+.25,-.02,D+.25,C.stone,7,sd);
  /* grey brick, with the front in boards and lattice */
  for(const[a,c,y0,y1]of hallPieces(STNP.OPS,-X,X,0,3.25))if(c-a>.01&&y1-y0>.01)YUK.box(b,a,y0,D-.23,c,y1,D,y1<1?C.brick:C.wood2,y1<1?2:12,sd,true);YUK.box(b,-X,0,-D,X,3.25,-D+.23,C.brick,2,sd);for(const s of[-1,1])YUK.box(b,Math.min(s*X,s*(X-.23)),0,-D,Math.max(s*X,s*(X-.23)),3.25,D,C.brick,2,sd);YUK.box(b,-X+.1,3.22,-D+.1,X-.1,3.25,D-.1,C.wood,12,.3,true);
  for(const s of[-1,1])YUK.gable(b,s*(X-.05),D+.05,3.6,2.5,C.wood2,12,sd,s);
  {const[[c,w,y0,y1],[dx,dw,,dh]]=STNP.OPS;YUK.box(b,c-w-.09,y0-.09,D-.2,c+w+.09,y0,D+.16,0x7a4a30,12,.2,true);for(let i=0;i<=7;i++)YUK.box(b,c-w+2*w*i/7-.024,y0,D-.17,c-w+2*w*i/7+.024,y1,D-.09,C.wood,0,0,true);for(const v of[.80,.92])YUK.box(b,c-w,lerp(y0,y1,v)-.022,D-.17,c+w,lerp(y0,y1,v)+.022,D-.09,C.wood,0,0,true);for(const e of[-1,1])YUK.box(b,dx+e*dw-.07,0,D-.02,dx+e*dw+.07,dh+.14,D+.12,C.red,0,0,true);YUK.box(b,dx-dw-.07,dh,D-.02,dx+dw+.07,dh+.14,D+.12,C.red,0,0,true);}
  for(const x of[-3.7,3.9])YUK.lantern(b,x,2.55,D+.85,.8,x>3?C.lan:C.lan2);
  const m=new THREE.Mesh(b.build(),yuMat);m.castShadow=GFX.q>=2;m.receiveShadow=true;g.add(m);
  /* the brush, hung out by its loop */stnPencil(p,[-X-.02,.95,D+.62],[-X-.02,2.95,D+.62],.15,0x8a5a34,true);p.tube([-X-.02,2.95,D+.62],[-X-.02,3.35,D+.62],.012,.012,4,0xa8301e);}};

function stnOutside(S){const g=S.g,p=new HallGB(),W=new GB(),l=new HallGB(),{W:X,D,OPS}=STNP;p.st(0);stnFront[S.k](S,g,p,W,l);p.m=null;
  /* the step, and paving out to the street */
  p.st(7);const PV={aldmoor:0x8f8878,norvale:0x7e7a72,dalmalio:0x9c8c6c,yunhai:0x74726a}[S.k],sh=(S.y-S.gy)/2;p.bx(1.35,3.65,-1.2,-.005,D-.02,D+.95,PV);p.bx(1.2,3.8,-1.2,-sh,D,D+1.3,PV);if(S.pave){const n=4;for(let i=0;i<n;i++){const z0=D+1.3+(S.pave-1.3)*i/n,z1=D+1.3+(S.pave-1.3)*(i+1)/n,Y=(x,z)=>groundH(...stnW(S,x,z))-S.y+.035;p.quad([1.4,Y(1.4,z1),z1],[3.6,Y(3.6,z1),z1],[3.6,Y(3.6,z0),z0],[1.4,Y(1.4,z0),z0],PV);}}
  const m=new THREE.Mesh(p.build(),hallMat);m.castShadow=m.receiveShadow=true;g.add(m);const wm=new THREE.MeshBasicMaterial({color:0xffd98a});winMats.push(wm);if(W.k)g.add(new THREE.Mesh(W.build(),wm));if(l.k)g.add(new THREE.Mesh(l.build(),lampHeadMat));
  const fw=new GB();for(const[c,w,y0,y1]of OPS)fw.quad([c-w,Math.max(0,y0),D-.24],[c+w,Math.max(0,y0),D-.24],[c+w,y1,D-.24],[c-w,y1,D-.24],0xffffff);S.sh.farW.add(new THREE.Mesh(fw.build(),wm));{const[c,w,y0,y1]=OPS[0];g.add(glassMesh(w*2,y1-y0,c,(y0+y1)/2,D-.10,0));}
  const N={aldmoor:[0,2.94,D+.212,7.2,.50],norvale:[-1.3,2.82,D+.135,4.4,.40],dalmalio:[2.5,2.98,D+.02,2.3,.48],yunhai:[0,2.90,D+.23,4.3,.50]}[S.k];if(S.k!=='aldmoor'){const q=new HallGB();q.st(0);q.bx(N[0]-N[3]/2-.06,N[0]+N[3]/2+.06,N[1]-N[4]/2-.05,N[1]+N[4]/2+.05,D-.02,N[2]-.012,0x3a2418);const o=new THREE.Mesh(q.build(),hallMat);g.add(o);}
  hallWords(g,S.name,N[0],N[1],N[2],N[3],N[4],{...S.sign,k:.60,ls:S.k==='aldmoor'?8:3,f:S.k==='dalmalio'?'italic 700 #px Georgia, serif':undefined});
  {const q=new THREE.Mesh(new THREE.PlaneGeometry(10,6),poolMat);q.rotation.x=-Math.PI/2;q.position.set(-.4,-sh*2+.09,D+2.2);q.renderOrder=2;g.add(q);POOLS.add(q);}for(const[x,z,r]of S.out||[])addCirc(...stnW(S,x,z),r);}

/* ================= inside ================= */
/* every cover there is on one sheet, so all the notebooks on show in a shop are one mesh */
let _stnA=null;function stnSheet(){if(_stnA)return _stnA;const n=NPCOV.length,c=document.createElement('canvas');c.width=128*n;c.height=180;const g=c.getContext('2d');NPCOV.forEach((q,i)=>g.drawImage(npCover(i).image,i*128,0,128,180));const t=new THREE.CanvasTexture(c);t.anisotropy=4;const m=new THREE.MeshBasicMaterial({map:t});m.onBeforeCompile=picSoft;return _stnA=m;}
/* what's pinned up, drawn with what's sold here */
function stnDrawing(k,i){return canTex(256,320,(g,w,h)=>{const r=mulberry(i*17+k.length*5);g.fillStyle=['#f4eedd','#efe9da','#f6f1e4'][i%3];g.fillRect(0,0,w,h);const C={aldmoor:['#b8322a','#3f7f45','#2f5fa0','#7a4e2c','#d9822b'],norvale:['#2f5a40','#6fa8c8','#7a2230','#5a6470','#222226'],dalmalio:['#2a86b0','#b8603c','#e0b428','#7a7f3a','#d07a86'],yunhai:['#1c1a20','#7fae98','#b8301e','#2c4166','#8a6a3a']}[k],ln=(P,c,q)=>{for(let t=0;t<2;t++){g.strokeStyle=c;g.globalAlpha=.75;g.lineWidth=q||3;g.lineCap=g.lineJoin='round';g.beginPath();P.forEach(([x,y])=>g.lineTo(x*w+(r()-.5)*3,y*h+(r()-.5)*3));g.stroke();}g.globalAlpha=1;},ht=(x0,y0,x1,y1,c)=>{for(let x=x0;x<x1;x+=.028)ln([[x,y1],[Math.min(x1,x+.05),y0]],c,2);},ci=(x,y,R,c,q,e)=>ln([...Array(19)].map((_,j)=>[x+Math.cos(j/18*6.4)*R,y+Math.sin(j/18*6.4)*R*w/h*(e||1)]),c,q);
  if(k==='aldmoor'){if(i%3===0){/* a lighthouse */ln([[.4,.8],[.44,.3],[.56,.3],[.6,.8]],C[3]);ht(.42,.45,.58,.55,C[0]);ht(.41,.65,.59,.75,C[0]);ln([[.42,.3],[.42,.2],[.5,.13],[.58,.2],[.58,.3]],C[0]);ln([[.05,.82],[.25,.79],[.45,.83],[.7,.79],[.95,.82]],C[2],4);}else if(i%3===1){/* a mug */ln([[.28,.35],[.32,.75],[.62,.75],[.66,.35],[.28,.35]],C[2],4);ln([[.65,.42],[.82,.45],[.78,.62],[.63,.64]],C[2],4);ht(.31,.45,.63,.70,C[2]);for(const x of[.38,.48,.57])ln([[x,.28],[x+.03,.22],[x-.02,.17],[x+.02,.10]],C[3],2);}else{/* a sheep, with opinions */for(let a=0;a<9;a++)ci(.5+Math.cos(a*.7)*.20,.45+Math.sin(a*.7)*.10,.09,'#8a8578',3);ci(.24,.42,.075,'#3a3630',5);for(const x of[.38,.47,.56,.65])ln([[x,.56],[x,.74]],'#3a3630',5);ht(.1,.74,.9,.80,C[1]);}}
  else if(k==='norvale'){if(i%3===0){ln([[.04,.7],[.28,.3],[.4,.45],[.6,.16],[.96,.7]],C[3],4);ht(.5,.24,.68,.36,C[1]);for(const x of[.15,.3,.74,.86])ln([[x-.06,.84],[x,.62],[x+.06,.84],[x-.06,.84]],C[0],4);}else if(i%3===1){/* a cow, straight on */ci(.5,.45,.2,C[2],5,1.3);ln([[.32,.34],[.2,.24]],C[4],6);ln([[.68,.34],[.8,.24]],C[4],6);ci(.43,.42,.02,C[4],5);ci(.57,.42,.02,C[4],5);ci(.5,.58,.10,C[2],4,.7);ci(.5,.80,.07,'#c8952e',5,1.2);}else{ln([[.2,.8],[.2,.5],[.5,.28],[.8,.5],[.8,.8],[.2,.8]],C[2],4);ht(.24,.55,.76,.78,C[2]);ln([[.12,.52],[.5,.22],[.88,.52]],C[4],6);}}
  else if(k==='dalmalio'){if(i%3===0){ln([[.12,.66],[.88,.66],[.76,.78],[.24,.78],[.12,.66]],C[1],5);ln([[.5,.66],[.5,.18]],C[1],4);ln([[.52,.2],[.8,.6],[.52,.6],[.52,.2]],C[2],4);ht(.55,.36,.72,.58,C[2]);ln([[.03,.82],[.3,.79],[.6,.83],[.97,.79]],C[0],5);}else if(i%3===1){/* the cat */ci(.5,.36,.13,C[1],5);ln([[.39,.28],[.38,.16],[.47,.25]],C[1],5);ln([[.61,.28],[.62,.16],[.53,.25]],C[1],5);ci(.5,.64,.19,C[1],5,1.25);ln([[.68,.76],[.86,.7],[.84,.52]],C[1],7);ci(.45,.35,.014,'#2a2a2a',5);ci(.55,.35,.014,'#2a2a2a',5);}else for(const[x,y]of[[.35,.35],[.65,.45],[.42,.66]]){ci(x,y,.13,C[2],6,.8);ht(x-.09,y-.05,x+.09,y+.05,C[2]);ln([[x,y-.1],[x+.12,y-.2]],C[3],7);}}
  else{if(i%3===0){for(const[x,a]of[[.36,.12],[.5,.2],[.63,.06]]){ln([[x,.95],[x+.02,.6],[x,a]],C[1],9);for(let j=0;j<4;j++)ln([[x,a+.08+j*.14],[x+(j%2?.2:-.2),a+.03+j*.14]],C[0],6);}}else if(i%3===1){ln([[.1,.8],[.2,.4],[.3,.3],[.38,.42],[.42,.8]],C[0],7);ln([[.5,.8],[.6,.25],[.7,.18],[.8,.32],[.86,.8]],C[0],7);for(const y of[.55,.62])ln([[.02,y],[.4,y-.02],[.98,y+.01]],'#c8ccc8',12);}else{/* a carp */ln([[.2,.5],[.4,.36],[.66,.42],[.8,.5],[.66,.58],[.4,.62],[.2,.5]],C[2],7);ln([[.8,.5],[.94,.38],[.9,.5],[.95,.62],[.8,.5]],C[2],6);ci(.3,.48,.015,C[0],6);}g.fillStyle=C[2];g.fillRect(w*.80,h*.86,22,22);}
  });}
const stnW=(S,x,z)=>[S.x+x*S.oz+z*S.ox,S.z-x*S.ox+z*S.oz];
function*stnRoom(S){const g=S.sh.inner,b=new Room(),F=S.F,{W:HX,D:HZ,I,CH,OPS}=STNP,X=HX-I-.01,Z=HZ-I-.01,rn=mulberry(S.k.length*41+7),B=(x0,x1,y0,y1,z0,z1,c)=>b.box(Math.min(x0,x1),y0,Math.min(z0,z1),Math.max(x0,x1),y1,Math.max(z0,z1),c,true),A=S.k==='aldmoor',N=S.k==='norvale',V=S.k==='dalmalio',Y=S.k==='yunhai',dh=1.0;
  b.st(F.floor[0]);b.quad([-X,.005,Z],[X,.005,Z],[X,.005,-Z],[-X,.005,-Z],F.floor[1]);b.st(N||Y?7:5);b.quad([-X,CH,-Z],[X,CH,-Z],[X,CH,Z],[-X,CH,Z],F.ceil);
  const wall=(a,c)=>{b.st(F.dado[0]);b.quad([a[0],0,a[1]],[c[0],0,c[1]],[c[0],dh,c[1]],[a[0],dh,a[1]],F.dado[1]);b.st(5);b.quad([a[0],dh,a[1]],[c[0],dh,c[1]],[c[0],CH,c[1]],[a[0],CH,a[1]],F.wall);};wall([-X,-Z],[X,-Z]);wall([-X,Z],[-X,-Z]);wall([X,-Z],[X,Z]);
  for(const[a,c,y0,y1]of hallPieces(OPS,-X,X,0,CH))if(c-a>.01&&y1-y0>.01){b.st(5);b.quad([c,y0,Z],[a,y0,Z],[a,y1,Z],[c,y1,Z],y1<dh?F.dado[1]:F.wall);}
  b.st(0);{const[[wx,ww,w0,w1],[dx,dw,,d1]]=OPS;for(const e of[-1,1]){B(wx+e*ww,wx+e*(ww+.07),w0-.05,w1+.07,Z-.03,Z+.12,F.trim);B(dx+e*dw,dx+e*(dw+.07),0,d1+.07,Z-.03,Z+.12,F.trim);}B(wx-ww,wx+ww,w1,w1+.07,Z-.03,Z+.12,F.trim);B(dx-dw,dx+dw,d1,d1+.07,Z-.03,Z+.12,F.trim);/* the door, open against the wall */b.st(7);B(dx+dw+.02,dx+dw+.07,.02,2.3,Z-1.42,Z-.02,F.cl);b.st(6);B(dx+dw+.005,dx+dw+.018,1.05,2.1,Z-1.25,Z-.20,0xb8c4c8);b.st(9);b.ball(dx+dw-.02,1.0,Z-1.32,.03,0xc9b26a);}
  b.st(7);if(N||Y||V)for(const z of[-2.2,0,2.2])B(-X,X,CH-.17,CH,z-.08,z+.08,Y?0x7e2a22:V?0x8a5c36:F.wd);b.st(0);B(-X,X,CH-.08,CH-.0,-Z,-Z+.05,F.trim);yield;

  /* things a stationer has a lot of */
  const cv=[],books=[];/* cv: covers on show [x,y,z,turn,lean,w,cover] */
  const pal=[...NPCOV.filter(c=>c.land===S.k).map(c=>c.c),0x8a3b32,0x2f5a4a,0x2c4a68,0xc48a35,0x5b4a6e,0xd8cdb4,0x3a3a40],mine=NPCOV.map((c,i)=>c.land===S.k?i:-1).filter(i=>i>=0);
  const book=(x,y,z,rot,w,h,d,c)=>{b.at(x,y,z,rot).st(3);b.box(-w/2,0,-d/2,w/2,h,d/2,c,true);b.st(0);b.box(-w/2+.004,h*.12,-d/2-.001,w/2+.002,h*.88,d/2-.006,0xefe8d6,true);b.m=null;};
  const pen=(x,y,z,dx,dz,L,c,br)=>{const T=[x+dx*L,y+L,z+dz*L],q=t=>[x+dx*L*t,y+L*t,z+dz*L*t];b.tube([x,y,z],q(.80),.0062,.0062,5,c);if(br){b.tube(q(.80),q(.86),.0076,.0076,5,0xc9a24a);b.tube(q(.86),T,.0085,.001,5,0x2a2420);}else{b.tube(q(.80),q(.94),.0062,.0018,5,0xe6c491);b.tube(q(.94),T,.0018,.0004,4,c);}};
  const set=PENCILS.filter(q=>q.land===S.k||q.id==='plain').flatMap(q=>q.c.map(c=>c[1])),rb=[0xb8322a,0xd9822b,0xe0b428,0x8aa83a,0x3f7f45,0x2f8a8a,0x2f5fa0,0x5a4a9a,0x9a4a8a,0xd07a86,0x7a4e2c,0x34353c];
  const jar=(x,y,z,c,cols,n)=>{b.st(9);b.tube([x,y,z],[x,y+.12,z],.050,.055,10,c);b.tube([x,y+.112,z],[x,y+.113,z],.053,.052,10,0x2a2622,true);b.st(0);for(let i=0;i<n;i++){const a=i*2.4+x*9,r=.012+.024*Math.sqrt(i/n);pen(x+Math.cos(a)*r*.7,y+.012,z+Math.sin(a)*r*.7,Math.cos(a)*.16*(.4+i/n),Math.sin(a)*.16*(.4+i/n),.20+.025*rn(),cols[i%cols.length],Y&&i%3===0);}};
  /* a wall of shelves along x=s*X from z0 to z1, open to the room, with n boards. at(tier,u,put) */
  const rack=(s,z0,z1,ys,dp,top)=>{b.st(7);const x0=s*X,x1=s*(X-dp);for(const z of[z0,z1])B(x0,x1,0,top,z-.02,z+.02,F.wd);B(x0,s*(X-.015),0,top,z0,z1,F.wd2);for(const y of ys)B(x0,x1,y-.025,y,z0,z1,F.wd2);B(x0,s*(X-dp-.03),top,top+.06,z0-.05,z1+.05,F.wd);b.solids.push([Math.min(x0,x1),Math.max(x0,x1),z0-.02,z1+.02]);b.shade(s*(X-dp*.6),(z0+z1)/2,dp*2.4,z1-z0+.3,.55);};
  const J={aldmoor:[0xf0e8d4,0x3f6a5a,0xb0683f],norvale:[0xb8b0a2,0x8a2436,0xe8dcc0],dalmalio:[0xf6f3ea,0x2f6fb0,0xf0c23a],yunhai:[0x8fb8a0,0x3a5a7a,0xe6e2d4]}[S.k];
  /* pencils: the right hand wall, four rows of jars, a colour to a jar as you go along */
  {const z0=-3.2,z1=1.15,ys=[.62,1.02,1.42,1.82];rack(1,z0,z1,ys,.30,2.25);b.st(7);for(let i=0;i<6;i++){const a=z0+.05+i*.715,c=a+.675;B(X-.30,X-.34,.08,.30,a,c,F.wd);B(X-.30,X-.34,.33,.56,a,c,F.wd);b.st(9);for(const y of[.19,.45])b.ball(X-.355,y,(a+c)/2,.016,0xc9a24a);b.st(7);}
   ys.forEach((y,t)=>{for(let i=0;i<14;i++){const z=z0+.20+i*.303+(t%2)*.03,c=t===3?null:rb[(i+t)%12];if(t===1&&i%5===3){/* a flat tin of them, open */b.at(X-.15,y,z,-Math.PI/2).st(9);b.box(-.12,0,-.07,.12,.018,.07,0x3a4a5a,true);b.st(0);for(let q=0;q<12;q++)b.tube([-.105+q*.019,.024,.055],[-.105+q*.019,.024,-.055],.007,.007,5,rb[q]);b.m=null;continue;}jar(X-.15,y,z,J[(i+t)%3],c?[c,new THREE.Color(c).multiplyScalar(.8).getHex(),new THREE.Color(c).lerp(new THREE.Color(0xffffff),.25).getHex()]:set,7);}});}
  yield;
  /* notebooks: the left hand wall. Spines in rows, and the covers that are sold here face out */
  {const z0=-1.05,z1=2.55,ys=[.40,.78,1.16,1.54,1.92];rack(-1,z0,z1,ys,.30,2.25);ys.forEach((y,t)=>{let z=z0+.06,i=0;while(z<z1-.10){if((t===2||t===4)&&i%1===0){cv.push([-X+.17,y+.005,z+.10,Math.PI/2,.17,.155,mine[(i+t)%mine.length]]);z+=.265;i++;continue;}if(rn()<.12){for(let q=0;q<4;q++)book(-X+.15,y+q*.027,z+.10,Math.PI/2+(rn()-.5)*.12,.15,.025,.20,pal[Math.floor(rn()*pal.length)]);z+=.23;continue;}const w=.018+rn()*.022,h=.19+rn()*.07;b.at(-X+.15,y,z+w/2,0).st(3);b.box(-.075,0,-w/2,.075,h,w/2,pal[Math.floor(rn()*pal.length)]);b.st(0);if(rn()<.5)b.box(.075,h*.62,-w*.3,.0765,h*.80,w*.3,0xefe8d6);b.m=null;z+=w+.003;i++;}});
   b.st(7);for(let i=0;i<5;i++){const a=z0+.05+i*.70;B(-X+.30,-X+.335,.06,.34,a,a+.66,F.wd);b.st(9);b.ball(-X+.35,.20,a+.33,.016,0xc9a24a);b.st(7);}}
  /* behind the counter: paper by the sheet in pigeonholes, and a rainbow of single pencils */
  {const x0=-3.55,x1=.55,zb=-Z;b.st(7);B(x0,x1,0,2.3,zb,zb+.02,F.wd2);for(let i=0;i<=6;i++)B(x0+i*(x1-x0)/6-.015,x0+i*(x1-x0)/6+.015,0,2.3,zb,zb+.34,F.wd);for(const y of[.06,.44,.82,1.20,2.28])B(x0,x1,y,y+.025,zb,zb+.34,F.wd);B(x0-.04,x1+.04,2.30,2.36,zb,zb+.40,F.wd);
   const P=[0xf6f1e2,0xf0e4c4,0xd8e2e4,0xe8c8b8,0xc8d8b8,0xe8d890,0xd0c0dc];for(let i=0;i<6;i++)for(let j=0;j<3;j++){const a=x0+(i+.5)*(x1-x0)/6,n=3+Math.floor(rn()*5);b.st(0);for(let q=0;q<n;q++)B(a-.27+rn()*.02,a+.27-rn()*.02,.086+j*.38+q*.034,.115+j*.38+q*.034,zb+.03,zb+.31-rn()*.03,P[(i*2+j+(q>>1))%7]);}
   b.st(3);B(x0+.02,x1-.02,1.225,2.27,zb+.02,zb+.05,F.cl);b.st(0);for(let r=0;r<3;r++)for(let i=0;i<46;i++){const x=x0+.12+i*.085,y=1.30+r*.31,c=new THREE.Color().setHSL(i/46*.92,.52-.12*r,.30+.13*r).getHex();b.tube([x,y+.05,zb+.075],[x,y+.23,zb+.075],.009,.009,5,c,true);b.tube([x,y+.05,zb+.075],[x,y+.02,zb+.075],.009,.003,5,0xe6c491);b.tube([x,y+.02,zb+.075],[x,y+.005,zb+.075],.003,.0005,4,c);}
   b.st(7);for(let r=0;r<3;r++)B(x0+.05,x1-.05,1.36+r*.31,1.375+r*.31,zb+.06,zb+.10,F.wd);b.solids.push([x0-.05,x1+.05,-Z,-Z+.36]);b.shade((x0+x1)/2,-Z+.3,4.6,1.0,.55);}
  yield;
  /* the counter, with a flap nobody's ever seen used */
  {const z0=-2.02,z1=-1.46,x0=-3.5,x1=.95,h=.94;b.st(7);B(x0,x1,.06,h-.05,z0+.05,z1-.05,F.wd2);B(x0-.02,x1+.02,0,.08,z0+.07,z1-.07,0x2a201a);B(x0-.05,x1+.05,h-.05,h,z0-.03,z1+.03,F.wd);for(let i=0;i<6;i++){const a=x0+.10+i*.735;B(a,a+.66,.16,h-.13,z1-.05,z1-.03,F.wd);}B(.55,x1,.06,h-.05,-Z+.4,z0+.05,F.wd2);B(.52,x1+.05,h-.05,h,-Z+.4,z0,F.wd);b.solids.push([x0-.05,x1+.05,z0-.03,z1+.03],[.52,x1+.05,-Z,z0]);B(-X,x0,h-.05,h,z0,z1,F.wd2);b.solids.push([-X,x0,z0,z1]);b.shade((x0+x1)/2,-1.7,5,1.5,.5);
   /* a till, a bell, the sharpener with a handle, today's sharpening, wrapping paper on a roll */
   b.at(.05,h,-1.80,Math.PI).st(9);b.box(-.20,0,-.17,.20,.14,.17,0x3a2a22,true);b.box(-.17,.14,-.02,.17,.32,.15,0x6a4a30,true);b.st(6);b.box(-.12,.20,-.026,.12,.28,-.02,0x8fb89a);b.st(9);for(let i=0;i<12;i++)b.ball(-.105+(i%4)*.07,.150+.0*i,-.13+Math.floor(i/4)*.045,.017,0xe8e0cc);b.m=null;
   b.st(9);b.tube([-.75,h,-1.60],[-.75,h+.012,-1.60],.055,.055,14,0x3a2a22,true);b.tube([-.75,h+.012,-1.60],[-.75,h+.05,-1.60],.046,.016,14,0xd0a840,true);b.ball(-.75,h+.062,-1.60,.010,0xe8d8a0);
   b.at(-3.05,h,-1.66,.5);b.box(-.05,0,-.07,.05,.03,.07,0x2a2a2e,true);b.tube([0,.03,0],[0,.075,0],.022,.022,8,0x2a2a2e);b.tube([0,.115,-.055],[0,.115,.05],.047,.047,14,0x3f6a5a,true);b.tube([0,.115,-.055],[0,.115,-.075],.02,.02,8,0xc9a24a,true);b.tube([0,.115,.05],[0,.115,.075],.010,.010,6,0xb8b8bc);b.tube([0,.115,.075],[.045,.150,.075],.007,.007,6,0xb8b8bc);b.tube([.045,.150,.075],[.045,.150,.115],.011,.011,8,0x2a1a12,true);b.m=null;
   b.st(0);for(let i=0;i<26;i++)b.cbox(-2.86+rn()*.16-.08,h+.004+rn()*.006,-1.66+rn()*.14-.07,.016,.004,.010,i%3?0xe6c491:rb[i%12],true);jar(-2.55,h,-1.78,J[1],set,9);jar(-2.40,h,-1.66,J[0],rb,9);
   b.st(5);b.tube([-1.85,h+.085,-1.92],[-1.25,h+.085,-1.92],.06,.06,14,Y?0xa8301e:V?0xf0d890:N?0x8a2436:0xc8a878,true);b.st(9);for(const x of[-1.88,-1.22])b.box(x-.012,h,-1.96,x+.012,h+.11,-1.88,0x2a2a2e);
   for(let q=0;q<4;q++)book(-1.45+rn()*.02,h+q*.026,-1.62,(rn()-.5)*.3,.15,.024,.21,pal[q%pal.length]);cv.push([.62,h+.004,-1.68,0,.22,.155,mine[mine.length-1]]);}
  /* in the window: covers on little easels, and a sketchbook left open */
  {const x0=-3.55,x1=.95,z0=Z-.62,z1=Z-.05,h=.66;b.st(7);B(x0,x1,h-.04,h,z0,z1,F.wd2);B(x0+.04,x1-.04,.0,h-.04,z0+.04,z1,F.dado[1]);b.solids.push([x0,x1,z0,Z]);b.st(3);B(x0+.10,x1-.10,h,h+.006,z0+.06,z1-.06,F.cl);S.win=[];for(let i=0;i<7;i++){const x=-3.25+i*.62;if(i===3){b.at(x,h+.006,Z-.32,.1).st(0);b.box(-.17,0,-.12,-.003,.012,.12,0xf6f1e4,true);b.box(.003,0,-.12,.17,.012,.12,0xf6f1e4,true);b.st(3);b.box(-.178,-.002,-.127,.178,.003,.127,F.cl,true);b.st(0);b.tube([.03,.018,.07],[.15,.018,-.04],.0052,.0052,6,0xb8322a,true);b.m=null;}else{const y=h+.006;b.st(7);b.tube([x-.05,y,Z-.36],[x,y+.17,Z-.40],.006,.005,5,F.wd);b.tube([x+.05,y,Z-.36],[x,y+.17,Z-.40],.006,.005,5,F.wd);cv.push([x,y+.012,Z-.355,0,.20,.175,(mine.concat([0,1,2,3,6]))[i%5],1]);jar(x+.24,y,Z-.24,J[i%3],i%2?set:rb,8);}}}
  /* in the middle: a table with a pad on it to try them out */
  {const x=-.35,z=.62;b.at(x,0,z,0).st(7);for(const s of[-1,1])for(const e of[-1,1])b.tube([s*.52,0,e*.30],[s*.55,.72,e*.32],.022,.028,6,F.wd);b.box(-.64,.72,-.40,.64,.76,.40,F.wd2,true);b.box(-.58,.62,-.34,.58,.72,.34,F.wd,true);b.shade(0,0,1.9,1.4,.5);b.m=null;b.solid(x,z,.64,.40);b.st(0);b.box(x-.25,.76,z-.17,x+.25,.772,z+.17,0xf6f1e4,true);picMesh(g,canTex(384,256,(c,w,h)=>{c.fillStyle='#f6f1e4';c.fillRect(0,0,w,h);const r=mulberry(S.k.length*3+1);c.lineCap='round';for(let i=0;i<13;i++){c.strokeStyle='#'+rb[i%12].toString(16).padStart(6,'0');c.lineWidth=2+r()*3;c.beginPath();let X=20+r()*300,Q=20+r()*200;c.moveTo(X,Q);const m=i%4;for(let j=0;j<16;j++){if(m===0){X+=5;Q+=(j%2?16:-16);}else if(m===1){X+=Math.cos(j*.8)*13;Q+=Math.sin(j*.8)*13;}else if(m===2){X+=5;Q+=Math.sin(j)*8;}else{X+=6;Q-=1;}c.lineTo(X,Q);}c.stroke();}c.fillStyle='#34353c';c.font='italic 24px '+NP_FONT;c.fillText('test',30,48);c.fillStyle='#2f5fa0';c.fillText('it works',246,236);c.fillStyle='#b8322a';c.fillText('hello',230,60);}),.48,.32,x,.7735,z,0).rotation.x=-Math.PI/2;
   jar(x+.45,.76,z-.20,J[2],rb,11);jar(x-.45,.76,z-.18,J[1],set,9);b.st(0);b.tube([x+.10,.780,z+.22],[x+.27,.780,z+.27],.0052,.0052,6,0x3f7f45,true);b.tube([x-.36,.780,z+.24],[x-.20,.780,z+.29],.0052,.0052,6,0xe0b428,true);}
  yield;
  HF.rug(b,-1.65,.95,-.25,1.65,F.rug[0],F.rug[1]);
  /* drawings on the wall, a globe or its equivalent, lamps */
  const pic=(i,x,y,z,ry,w)=>{const h=w*1.25;picMesh(g,stnDrawing(S.k,i),w,h,x,y,z,ry);b.at(x,y,z,ry).st(7);for(const s of[-1,1]){b.box(s*w/2-.015,-h/2-.02,-.02,s*w/2+.015,h/2+.02,.012,F.wd,true);b.box(-w/2-.02,s*h/2-.015,-.02,w/2+.02,s*h/2+.015,.012,F.wd,true);}b.m=null;};
  pic(0,1.75,1.75,-Z+.025,0,.62);pic(1,2.62,1.75,-Z+.025,0,.62);pic(2,-X+.025,1.75,-2.25,Math.PI/2,.62);
  /* the corner past the counter: a plan chest, and what stands on it */
  b.st(7);B(1.35,3.05,0,.86,-Z,-Z+.62,F.wd2);for(let i=0;i<6;i++){B(1.39,3.01,.06+i*.13,.17+i*.13,-Z+.62,-Z+.635,F.wd);b.st(9);for(const x of[1.85,2.55])b.cbox(x,.115+i*.13,-Z+.645,.10,.016,.02,0xc9a24a,true);b.st(7);}b.solids.push([1.35,3.05,-Z,-Z+.64]);b.shade(2.2,-Z+.4,2.2,1.4,.5);
  if(A){b.st(9);b.tube([2.6,.86,-3.05],[2.6,.89,-3.05],.11,.10,14,0x3a2418,true);b.tube([2.6,.89,-3.05],[2.6,.98,-3.05],.012,.012,6,0xc9a24a);b.geo(new THREE.SphereGeometry(.155,18,12),(c,x,y,z)=>{const v=Math.sin(x*31+2)+Math.sin(y*27+z*19);c.set(v>.45?0x8a9a5a:v>.3?0xc8b88a:0x4a7a94);},new THREE.Matrix4().setPosition(2.6,1.13,-3.05));}
  else if(N){b.st(7);b.at(2.6,.86,-3.05,.4);/* a marmot, carved, holding a pencil */b.geo(new THREE.SphereGeometry(.10,12,9),0x9a6a40,new THREE.Matrix4().makeScale(.9,1.35,.9).setPosition(0,.13,0));b.geo(new THREE.SphereGeometry(.068,12,9),0xa8784a,new THREE.Matrix4().setPosition(0,.30,.02));for(const s of[-1,1]){b.ball(s*.045,.355,.0,.017,0x8a5a34);b.ball(s*.025,.315,.082,.008,0x1a1614);}b.ball(0,.292,.088,.012,0x2a1a12);b.st(0);b.tube([.07,.05,.10],[.05,.34,.12],.010,.010,6,0xb8322a);b.tube([.05,.34,.12],[.048,.375,.123],.010,.001,6,0xe6c491);b.m=null;}
  else if(V){b.st(9);b.tube([2.6,.86,-3.05],[2.6,.94,-3.05],.09,.17,14,0xf6f3ea);b.tube([2.6,.94,-3.05],[2.6,.941,-3.05],.16,.16,14,0x2f6fb0,true);for(let i=0;i<7;i++){const a=i*2.4;b.ball(2.6+Math.cos(a)*.08*(i<6?1:0),.965+(i===6?.055:0),-3.05+Math.sin(a)*.08*(i<6?1:0),.048,0xf0c830,.040);}}
  else{/* brushes, hung up by size */b.st(7);for(const s of[-1,1])b.tube([2.5+s*.30,.86,-3.08],[2.5+s*.30,1.32,-3.08],.014,.012,6,0x3a1e14);b.tube([2.14,1.32,-3.08],[2.86,1.32,-3.08],.014,.014,6,0x3a1e14,true);b.box(2.16,.86,-3.18,2.84,.885,-2.98,0x3a1e14);for(let i=0;i<6;i++){const x=2.27+i*.092,L=.17+i*.022,r=.006+i*.0016;b.st(0);b.tube([x,1.31,-3.08],[x,1.285,-3.08],.002,.002,4,0xa8301e);b.tube([x,1.285,-3.08],[x,1.285-L,-3.08],r*.8,r,7,[0x8a5a34,0x2a2420,0xb08a5a][i%3]);b.tube([x,1.285-L,-3.08],[x,1.235-L-i*.006,-3.08],r*1.25,.001,7,0xefe6d2);}}
  jar(1.62,.86,-3.10,J[2],rb,10);for(let q=0;q<5;q++)book(1.95,.86+q*.03,-3.05,(rn()-.5)*.25,.19,.028,.27,pal[(q+2)%pal.length]);
  if(Y){for(const[x,z]of[[-1.3,-1.1],[-.35,.8],[2.5,1.4]]){b.st(6);const r=.17;b.geo(new THREE.SphereGeometry(r,12,9),0xe89a4a,new THREE.Matrix4().makeScale(1,.85,1).setPosition(x,2.42,z));b.st(0);b.tube([x,2.56,z],[x,CH,z],.005,.005,4,0x2a1a12);b.tube([x,2.56,z],[x,2.59,z],.06,.06,8,0x3a1e14,true);b.tube([x,2.28,z],[x,2.25,z],.06,.06,8,0x3a1e14,true);b.tube([x,2.25,z],[x,2.08,z],.012,.018,5,0xa8301e);}}
  else for(const[x,z]of[[-2.3,-1.2],[-.4,-1.2],[-.35,.8],[2.5,1.2]]){b.st(0);b.tube([x,2.36,z],[x,CH,z],.006,.006,4,0x1c1c1c);b.st(9);b.tube([x,2.18,z],[x,2.37,z],.19,.045,16,F.shade);b.st(6);b.quadDisc(x,2.205,z,.15,0xffd08a);}
  b.people.push({...look(rn,S.look),x:-1.0,y:0,z:-2.52,yaw:Math.PI,pose:3});b.m=null;yield;
  for(let i=0;i<NPCOV.length;i++)if(!_npcv[i]){npCover(i);yield;}
  /* the covers, all one mesh */
  {const p=[],u=[],ix=[],n=NPCOV.length;b.st(3);for(const[x,y,z,ry,ln,w,c]of cv){const h=w*1.40,ca=Math.cos(ry),sa=Math.sin(ry),q=(a,v,f)=>{const Yy=v*Math.cos(ln)-f*Math.sin(ln)*0,zz=-v*Math.sin(ln)+f;return[x+a*ca+zz*sa,y+Yy,z-a*sa+zz*ca];},k=p.length/3;for(const[a,v]of[[-1,0],[1,0],[1,1],[-1,1]]){p.push(...q(a*w/2,v*h,.010));u.push((c+(a>0?1:0))/n,v);}ix.push(k,k+1,k+2,k,k+2,k+3);const C=NPCOV[c].c,f=(a,v,e)=>q(a*w/2,v*h,e);b.quad(f(1,0,-.008),f(-1,0,-.008),f(-1,1,-.008),f(1,1,-.008),C);b.quad(f(1,0,.0095),f(1,0,-.008),f(1,1,-.008),f(1,1,.0095),0xefe8d6);b.quad(f(-1,0,-.008),f(-1,0,.0095),f(-1,1,.0095),f(-1,1,-.008),C);b.quad(f(-1,1,.0095),f(1,1,.0095),f(1,1,-.008),f(-1,1,-.008),0xefe8d6);}
   const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G.setIndex(ix);g.add(new THREE.Mesh(G,stnSheet()));}yield;
  nvRoom(b,homeMat({ch:CH,amb:F.amb,lamp:F.lamp,lamps:[[-2.3,1.85,-1.2,.55],[-.4,1.85,-1.2,.55],[-.35,1.85,.8,.75],[2.5,1.85,1.2,.68],[2.4,1.95,-2.2,.5],[-3.0,1.95,1.2,.42]],win:[[-1.3,1.7,HZ-.4,1.3],[2.5,1.4,HZ-.4,.8]]}),g);return b.solids;}

/* ================= where they stand ================= */
for(const S of STN_){if(!LANDS[S.k]&&S.k!=='aldmoor')continue;const{W,D,I,OPS}=STNP,l=Math.hypot(S.ox,S.oz),g=S.g=new THREE.Group(),inner=new THREE.Group(),farW=new THREE.Group(),[dx,dw]=OPS[1];S.ox/=l;S.oz/=l;const rot=Math.atan2(S.ox,S.oz);
  S.pave={norvale:4.6,yunhai:5.4}[S.k]||0;g.position.set(S.x,S.y,S.z);g.rotation.y=rot;scene.add(g);g.add(inner,farW);inner.visible=false;const[fx,fz]=stnW(S,dx,D+1.4);
  const sh=S.sh={type:'stationery',stn:S,name:S.name,loc:{name:S.town,type:'shop'},x:S.x,z:S.z,y:S.y,ox:S.ox,oz:S.oz,rx:S.oz,rz:-S.ox,hw:W,hd:D,g,inner,farW,fx,fz,rects:[[-W,W,-D,-D+I],[-W,-W+I,-D,D],[W-I,W,-D,D],[-W,dx-dw,D-I,D],[dx+dw,W,D-I,D]]};
  for(const q of sh.rects)shellSolid(sh,q);addRoof(S.x,S.z,W+.4,D+.4,rot);for(let u=-3;u<=3;u+=3)for(let v=-3;v<=6;v+=3)plotTake(...stnW(S,u,v),4);
  SHELLS.push(sh);soon({land:S.k==='aldmoor'?null:S.k,x:S.x,z:S.z,r:2200,must:260},()=>stnOutside(S));roomLater(sh,130,()=>stnRoom(S));}
const stnNear=(x,z,r)=>{for(const S of STN_)if(S.sh&&Math.abs(x-S.x)<r&&Math.abs(z-S.z)<r)return S;return null;};
/* the floor, and the step up to it */
{const c0=courtAt;courtAt=(x,z)=>{const c=c0&&c0(x,z);if(c)return c;const S=stnNear(x,z,9);if(!S)return null;const[u,v]=toLocal(S.sh,x,z),{W,D}=STNP;if(Math.abs(u)<W&&v>-D&&v<D||u>1.35&&u<3.65&&v>=D&&v<D+.95)return{kind:'stationery',s:{y:S.y-.07}};return u>1.2&&u<3.8&&v>=D&&v<D+1.3?{kind:'stationery',s:{y:(S.y+S.gy)/2-.07}}:null;};}
/* bikes stay outside */
{const f=holdOnFerry;holdOnFerry=(who,x,z,R)=>{if(who==='bike'){const S=stnNear(x,z,8);if(S){const[u,v]=toLocal(S.sh,x,z),{D,OPS}=STNP,[dx,dw]=OPS[1];if(Math.abs(u-dx)<dw+.15&&v>D-1.6&&v<D+.6){const p=stnW(S,u,D+.62);return{x:p[0],z:p[1],hit:true};}}}return f(who,x,z,R);};}
{const f=footing;footing=()=>P.inside&&P.inside.stn&&P.inside.type==='stationery'?P.inside.stn.k==='dalmalio'?['step-pave',.34]:['step-wood',.45]:f();}

/* ================= buying things ================= */
/* what's in reach: the counter and both walls are the same stock; the pad on the table is there to be scribbled on */
function stnSpot(){const S=P.foot&&!CINE.sit&&P.inside&&P.inside.type==='stationery'&&P.inside.stn;if(!S)return null;const[x,z]=toLocal(S.sh,FT.x,FT.z);
  if(z>-1.45&&z<-.25&&x<1.3)return{w:'shop',S,say:'E: See what '+S.who+'\'s got'};if(x>2.55&&z<1.3&&z>-2.9)return{w:'shop',S,say:'E: Look at the pencils'};if(x<-2.55&&z>-1.05&&z<2.6)return{w:'shop',S,say:'E: Look at the notepads'};if(Math.hypot(x+.35,(z-.62)*1.2)<1.35)return{w:'pad',S,say:'E: Try a pencil'};return null;}
const STNPAD=['You\'ve drawn a line. It\'s a good line.','Somebody\'s written "test". Somebody else has written "it works".','You do a loop, then another loop. Everybody does loops.','A child has drawn a horse. Or a table. You leave it alone.','You write your own name, slightly better than usual.'];
{const f=borderPrompt;borderPrompt=()=>{const q=started&&stnSpot();return q?q.say:f();};}
{const f=borderUse;borderUse=()=>{const q=started&&!boardOpen&&!phoneOpen&&stnSpot();if(!q)return f();if(q.w==='pad'){STNPAD.i=((STNPAD.i===undefined?-1:STNPAD.i)+1)%STNPAD.length;sfx('step-grass',.10);toast('The scribbling pad',STNPAD[STNPAD.i]);return true;}npShelf(q.S.name,q.S.k,q.S.none);return true;};}
/* a word from behind the counter when you come in, but not every time you turn round */
function stnTick(){const S=P.foot&&P.inside&&P.inside.type==='stationery'?P.inside.stn:null;if(S&&S!==STNPAD.in&&performance.now()-(S.t||-1e9)>120000){S.t=performance.now();S.n=(S.n===undefined?0:S.n+1)%S.say.length;toast(S.who,S.say[S.n]);}STNPAD.in=S;}
setInterval(()=>{try{if(started)stnTick();}catch(_){}},400);
ROOM_LOOP.stationery=['cafe-room',.22];
PLK.stationery={name:'Stationery',near:'Stationery',col:'#e0b02c',fg:'#2a2420',pri:4.2};
PLG.stationery={f:'M15.600 3.200l5.200 5.200L9 20.200l-6.200 1.200L4 15.200z',c:'M14 6.600l3.400 3.400-1 1L13 7.600z'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('hotel'),0,'stationery');
