/* ---------- a police car for every country ----------
   What js/police.js drives about in. One sort each, all made up, drawn once with the bikes' tools (BB in fleet.js) and kept. Nose along -z, wheels on y=0.
     POLN           the order they're counted in: a number that co-op sends, so only ever add at the end
     POLV[k]        len, wid, r wheel radius, wb wheelbase, ax [front z, back z], door [x,z] where the officer gets out (a country that keeps left sits on
                    the right), look: what the officer wears, glow: the light it throws, L: its lamps [x,y,z,r,when it flashes,spin], build(): the car
     polNat(x,z)    which of them looks after this spot
     polParts(k)    its shapes and paint, made the first time they're wanted
     makePolCar(k)  one of them: {g, ax, L, glow, D}. The shapes, paint and plates are shared
     polFlash(q,on,t)  its lamps, t in seconds
   A car belongs to the country it set out from and keeps its paint until the stop's over, border or no border (js/police.js). */
const POLN=['aldmoor','norvale','dalmalio','tortanya','altanuur','yunhai'];
const polNat=(x,z)=>Math.max(0,POLN.indexOf(landOf(x,z)));
const pcHue=(b,c,g,sh)=>{b.C=new THREE.Color(c);b.fd=[sh||0,g===undefined?.5:g,1,0];return b;};
/* ---- a cabin with round corners: rings from the sills to the roof, [height, half width, front, back, squareness], and windows laid on it ---- */
function pcCab(b,R,n){const F=flMore(R,4),N=n||48,at=y=>{let i=1;while(i<F.length-1&&F[i][0]<y)i++;const a=F[i-1],c=F[i],t=clamp((y-a[0])/(c[0]-a[0]||1),0,1);return a.map((v,k)=>lerp(v,c[k],t));};
  b.loft(F.map(r=>Array.from({length:N},(_,i)=>{const a=-(i+.5)/N*6.28319,e=2/r[4],c=Math.sin(a),k=-Math.cos(a),z=(r[2]+r[3])/2,l=(r[3]-r[2])/2;return[Math.sign(c)*Math.pow(Math.abs(c),e)*Math.max(.001,r[1]),r[0],z+Math.sign(k)*Math.pow(Math.abs(k),e)*l];})),{cap:true});
  const X=(y,z)=>{const r=at(y),q=Math.min(.999,Math.abs(z-(r[2]+r[3])/2)/((r[3]-r[2])/2));return r[1]*Math.pow(1-Math.pow(q,r[4]),1/r[4]);},Z=(y,x,d)=>{const r=at(y),q=Math.min(.999,Math.abs(x)/r[1]);return(r[2]+r[3])/2+d*(r[3]-r[2])/2*Math.pow(1-Math.pow(q,r[4]),1/r[4]);};
  const sq=(u,v,k)=>.5+(v-.5)*Math.pow(Math.max(0,1-Math.pow(Math.abs(u*2-1),k)),1/3),pane=(G,o,nu)=>{b.ink('glass').loft(G,{open:true});const e=[...G[G.length-1],...G[0].slice().reverse(),G[G.length-1][0]];b.ink(o.edge||'blk').pipe(e,o.er||.008,4,nu*3);};
  return{X,Z,
    /* how high the roof is over a spot */
    top(x,z){let lo=F[0][0],hi=F[F.length-1][0];for(let i=0;i<16;i++){const m=(lo+hi)/2,r=at(m);z>r[2]&&z<r[3]&&X(m,z)>=Math.abs(x)?lo=m:hi=m;}return lo;},
    /* a side window: za to zb along the bottom, zc to zd along the top */
    side(za,zb,zc,zd,y0,y1,o){o=o||{};for(const s of[-1,1])pane(Array.from({length:6},(_,j)=>Array.from({length:13},(_,i)=>{const u=i/12,v=sq(u,j/5,o.k||16),y=lerp(y0,y1,v),z=lerp(lerp(za,zb,u),lerp(zc,zd,u),v);return[s*(X(y,z)+.007),y,z];})),o,12);},
    /* one across the front (d -1) or the back (1), half widths w at the bottom and w1 at the top */
    face(d,w,w1,y0,y1,o){o=o||{};pane(Array.from({length:7},(_,j)=>Array.from({length:17},(_,i)=>{const u=i/8-1,v=sq(i/16,j/6,o.k||14),y=lerp(y0,y1,v),x=u*lerp(w,w1,v);return[x,y,Z(y,x,d)+d*.007];})),o,16);}};}
/* ---- bits they share ---- */
/* how far forward (d -1) or back (1) the body reaches at a spot on its face */
const pcNose=(L,x,y,d)=>{const n=L.length-1;let a=d<0?L[0][0]:L[n][0],b=0;for(let k=0;k<20;k++){const m=(a+b)/2,r=flAt(L,m),h=y-r[2];Math.pow(Math.abs(x)/r[1],r[5])+Math.pow(Math.abs(h)/(h>0?r[3]:r[4]),r[5])<1?b=m:a=m;}return b;};
/* the hole a wheel sits in, laid on the body's side, with a lip. lo: as low as the body goes */
const pcArch=(b,L,z,r,R,lip)=>{for(const s of[-1,1]){const q=(a,k)=>{const zz=z-Math.cos(a)*R*k,l=flAt(L,zz),y=Math.max(l[2]-l[4]*.95,r+Math.sin(a)*R*k);return[s*(flSide(L,zz,Math.max(y,l[2]-l[4]*.7))+.010),y,zz];};b.ink('blk').loft([1,.6,.02].map(k=>Array.from({length:28},(_,i)=>q(i/28*6.28319,k))));if(lip)b.ink(lip).pipe(Array.from({length:15},(_,i)=>{const p=q(lerp(-.12,3.26,i/14),1);p[0]+=s*.004;return p;}),.022,6,30);}};
const pcLamp=(b,H,x,y,z,r)=>{for(const s of[-1,1]){b.ink('chr').turn([s*x,y,z+.05],[0,0,-1],[[0,r*1.02],[.045,r*1.16],[.066,r*1.10],[.066,r*.95]],20);H.ink('lens').turn([s*x,y,z],[0,0,-1],[[.010,r*.97],[.024,r*.62],[.030,0]],18);}};
const pcTail=(b,T,x,y,z,w,h)=>{for(const s of[-1,1]){b.ink('blk').cube(s*x,y,z-.02,w+.03,h+.03,.06);T.ink('tail').cube(s*x,y+h*.17,z+.012,w,h*.62,.02);T.ink('amb').cube(s*x,y-h*.34,z+.012,w,h*.28,.02);}};
const pcMirrors=(b,x,y,z,ink)=>{for(const s of[-1,1]){b.ink('blk').rod([s*(x-.34),y-.10,z+.10],[s*x,y-.01,z],.012);b.ink(ink||'blk').cube(s*(x+.04),y+.02,z,.17,.125,.06);b.ink('sil').cube(s*(x+.04),y+.02,z+.033,.14,.095,.006);}};
const pcWipers=(b,C,y,xs)=>{b.ink('blk');for(const x of xs)b.pipe([0,.5,1].map(t=>[x+t*.42,y+t*.05,C.Z(y+t*.05,x+t*.42,-1)-.016]),.007,4,6);};
const pcHandle=(b,L,z,y)=>{for(const s of[-1,1]){const x=flSide(L,z,y);b.ink('chr').pipe([[s*(x-.004),y,z-.075],[s*(x+.024),y,z-.06],[s*(x+.024),y,z+.06],[s*(x-.004),y,z+.075]],.0095,6,10);}};
const pcLines=(b,L,P)=>{b.ink('blk');for(const s of[-1,1])for(const p of P)flLine(b,L,s,p,.0055,.005);};
const pcBumper=(b,z,w,y,d,ink,r,wrap)=>{b.ink(ink).pipe([-1,-.84,-.45,0,.45,.84,1].map(u=>[u*w,y,z-d*(wrap||.22)*Math.pow(Math.abs(u),5)]),r||.05,8,24);};
/* a pair of wheels about their middle. o: {hub, wall: whitewall, knob: blocks of tread, stud: metal ones, disc} */
function pcWheels(D){const b=new BB(),o=D.wheel,r=D.r,h=D.tw/2;for(const s of[-1,1]){const x=s*(D.wid/2-h-.02);b.ink('rub').turn([x,0,0],[1,0,0],[[-h*.8,r*.60],[-h,r*.76],[-h*.94,r*.93],[-h*.62,r*(o.knob?.965:1)],[h*.62,r*(o.knob?.965:1)],[h*.94,r*.93],[h,r*.76],[h*.8,r*.60]],26);
    if(o.knob)for(let k=0;k<20;k++)for(const e of[-1,1]){const a=(k+(e>0?.5:0))/20*6.28319;b.ink('rub').in(new THREE.Matrix4().makeRotationX(a),()=>b.cube(x+e*h*.46,r*.968,0,h*.80,r*.064,r*.19,0,e*.3));if(o.stud)b.ink('sil').in(new THREE.Matrix4().makeRotationX(a),()=>b.cube(x+e*h*.5,r*1.0,0,.016,.012,.016));}
    if(o.wall)b.ink('wht').turn([x,0,0],[s,0,0],[[h*.86,r*.66],[h*1.03,r*.74],[h*1.0,r*.86]],26);pcHue(b,o.disc,.5,o.shine).turn([x,0,0],[s,0,0],[[h*.86,r*.64],[h*.52,r*.57],[h*.60,r*.34],[h*.74,r*.20],[h*.76,0]],24);
    b.ink('blk');if(o.holes)for(let k=0;k<o.holes;k++){const a=k/o.holes*6.28319;b.turn([x+s*h*.545,Math.sin(a)*r*.46,Math.cos(a)*r*.46],[s,0,0],[[.004,r*.075],[.007,0]],8);}
    b.ink(o.cap||'chr').turn([x,0,0],[s,0,0],[[h*.60,r*.24],[h*.92,r*.21],[h*1.02,r*.10],[h*1.03,0]],16);for(let k=0;k<5;k++){const a=k*1.2566+.3;b.ink('nic').rod([x+s*h*.5,Math.sin(a)*r*.32,Math.cos(a)*r*.32],[x+s*h*.78,Math.sin(a)*r*.32,Math.cos(a)*r*.32],.013,.011,5);}}return b.build();}
/* ---- the paint: one picture 1024 square for each car. Its right side is the top quarter, its left the second, the lower half is for bits and pieces ----
   A face that lights up (lit) is the same without the sides. D.side: [front z, back z, bottom, top] of what the two quarters cover, S(z,y) how far out the body is there.
   bits: [f(u,v) a spot on the body, u along the words and v up them, [x0,y0,x1,y1] in the picture, how many steps each way] */
function pcDecals(D,S,bits){const p=[],n=[],u=[],ix=[],[z0,z1,y0,y1]=D.side,nu=44,nv=6,A=new THREE.Vector3(),B=new THREE.Vector3(),O=new THREE.Vector3();let k=0;
  const grid=(f,U,V,nu,nv,e)=>{for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu,b=j/nv,d=.01,a0=Math.min(a,1-d),b0=Math.min(b,1-d);O.fromArray(f(a0,b0));A.fromArray(f(a0+d,b0)).sub(O);B.fromArray(f(a0,b0+d)).sub(O);A.cross(B).normalize();const q=f(a,b);p.push(q[0]+A.x*e,q[1]+A.y*e,q[2]+A.z*e);n.push(A.x,A.y,A.z);u.push(U(a),V(b));}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=k+j*(nu+1)+i;ix.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1);}k+=(nu+1)*(nv+1);};
  if(S)for(const s of[1,-1])grid((a,b)=>{const z=s>0?lerp(z1,z0,a):lerp(z0,z1,a),y=lerp(y0,y1,b);return[s*S(z,y),y,z];},a=>a,b=>(s>0?.75:.5)+.25*b,nu,nv,.007);
  for(const[f,[a,b,c,d],i,j]of bits)grid(f,t=>lerp(a,c,t)/1024,t=>1-lerp(d,b,t)/1024,i||1,j||1,.007);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g;}
/* paints both sides. fn(g,X,Y,at): X(z) and Y(y) in the picture; at(z,y,f) draws f with a centimetre to the unit and the right way round. Then the wheels are cut out */
function pcSides(D,g,fn){const[z0,z1,y0,y1]=D.side,kx=1024/(z1-z0),ky=256/(y1-y0);for(const s of[1,-1]){const o=s>0?0:256,X=z=>s>0?(z1-z)*kx:(z-z0)*kx,Y=y=>(y1-y)*ky;g.save();g.beginPath();g.rect(0,o,1024,256);g.clip();g.translate(0,o);
    fn(g,X,Y,(z,y,f)=>{g.save();g.translate(X(z),Y(y));g.scale(kx/100,ky/100);f(g);g.restore();},s);g.globalCompositeOperation='destination-out';for(const z of D.ax){g.beginPath();g.ellipse(X(z),Y(D.r),D.cut*kx,D.cut*ky,0,0,7);g.fill();}g.restore();}}
const pcBand=(g,X,Y,za,zb,ya,yb,c)=>{g.fillStyle=c;const a=X(za),b=X(zb);g.fillRect(Math.min(a,b),Y(yb),Math.abs(b-a),Y(ya)-Y(yb));};
const pcPoly=(g,X,Y,c,P)=>{g.fillStyle=c;g.beginPath();for(const[z,y]of P)g.lineTo(X(z),Y(y));g.closePath();g.fill();};
/* words in a box, as big as will go: w wide and h high, about 0,0 */
const PCRUB='900 #px Rubik, sans-serif',PCGEO='700 #px Georgia, serif';
const pcSay=(g,t,w,h,f,col,ls)=>{g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';let s=h;do{g.font=f.replace('#',s.toFixed(1));try{g.letterSpacing=((ls||0)*s).toFixed(1)+'px';}catch(_){}}while(g.measureText(t).width>w&&(s-=h*.02)>h*.2);g.fillText(t,(ls||0)*s/2,s*.06);try{g.letterSpacing='0px';}catch(_){}};
const pcPlaque=(g,[x0,y0,x1,y1],bg,fn)=>{g.save();g.beginPath();g.rect(x0,y0,x1-x0,y1-y0);g.clip();if(bg){g.fillStyle=bg;g.fillRect(x0,y0,x1-x0,y1-y0);}g.translate((x0+x1)/2,(y0+y1)/2);fn(g,x1-x0,y1-y0);g.restore();};
/* places for bits: upright, facing back (d 1) or forward (-1); facing out to one side; and lying on a slice-built bonnet or boot, read from that end */
const pcFlat=(x,y,z,w,h,d)=>(u,v)=>[x+d*(u-.5)*w,y+(v-.5)*h,z],pcOut=(s,x,y,z,w,h)=>(u,v)=>[s*x,y+(v-.5)*h,z-s*(u-.5)*w];
const pcTop=(L,x,z)=>{const r=flAt(L,z);return r[2]+r[3]*Math.pow(1-Math.pow(Math.min(.995,Math.abs(x)/r[1]),r[5]),1/r[5]);},pcLid=(L,za,zb,w)=>{const d=za<zb?1:-1;return(u,v)=>{const x=-d*(u-.5)*w,z=lerp(za,zb,v);return[x,pcTop(L,x,z),z];};};
/* the Wardens' own: a sun coming up behind a hill. There's only the one hill */
function pcSun(c,x,y,s){c.save();c.translate(x,y);c.scale(s/100,s/100);c.fillStyle='#1c2c5c';c.beginPath();c.arc(0,0,49,0,7);c.fill();c.strokeStyle='#efe4c6';c.lineWidth=2.5;c.beginPath();c.arc(0,0,44.5,0,7);c.stroke();c.fillStyle='#e6b04c';for(let i=0;i<9;i++){c.save();c.translate(0,8);c.rotate(-1.4+i*.35);c.beginPath();c.moveTo(-3.6,-24);c.lineTo(0,-46);c.lineTo(3.6,-24);c.fill();c.restore();}c.beginPath();c.arc(0,8,20,0,7);c.fill();c.fillStyle='#efe4c6';c.beginPath();c.moveTo(-41,14);c.quadraticCurveTo(-4,-10,41,14);c.arc(0,0,43.4,.33,Math.PI-.33);c.fill();c.restore();}
/* one ski, lying along the car, its nose turned up */
const pcSki=(b,x,y,z0,z1,c)=>{pcHue(b,c,1).loft([[0,.10,.022],[.03,.055,.036],[.08,.018,.044],[.14,0,.045],[.5,0,.036],[.97,0,.042],[1,0,.030]].map(([t,h,w])=>[[x-w,y+h,lerp(z0,z1,t)],[x+w,y+h,lerp(z0,z1,t)],[x+w,y+h+.014,lerp(z0,z1,t)],[x-w,y+h+.014,lerp(z0,z1,t)]]),{cap:true});b.ink('blk').cube(x,y+.034,lerp(z0,z1,.56),.055,.045,.24);b.ink('sil').cube(x,y+.046,lerp(z0,z1,.50),.066,.035,.035);};
/* a strip of tin bent along [z,y] points, from x0 to x1 */
const pcTin=(b,P,x0,x1,t)=>b.loft(P.map(([z,y])=>[[x0,y,z],[x1,y,z],[x1,y+t,z],[x0,y+t,z]]),{cap:true,hard:()=>true});
const pcSpare=(b,x,y,z,r,t,disc)=>{b.ink('rub').turn([x,y,z],[0,0,1],[[-t/2,r*.6],[-t/2,r*.80],[-t*.42,r*.94],[-t*.28,r],[t*.28,r],[t*.42,r*.94],[t/2,r*.80],[t/2,r*.62]],26);pcHue(b,disc,.5).turn([x,y,z],[0,0,1],[[t*.46,r*.64],[t*.26,r*.56],[t*.32,r*.30],[t*.40,0]],22);b.ink('nic').turn([x,y,z+t*.36],[0,0,1],[[0,r*.14],[.02,r*.12],[.025,0]],10);};

const POLV={
/* the one everybody knows. The estate from cars.js, with the check cut round its wheels */
aldmoor:{len:4.7,wid:1.84,r:.33,wb:2.8,ax:[-1.42,1.4],cut:.43,side:[-2.18,2.24,.48,.90],door:[1.55,.35],glow:0x2a5cff,look:{top:0xd6e01e,leg:0x1a1d26,hair:0x3a2a1e,skin:.3},
  L:[[-.46,1.64,.30,0,0],[-.18,1.64,.30,0,0],[.18,1.64,.30,0,.5],[.46,1.64,.30,0,.5]],bar:[.25,.11,.25],
  paint(g){const D=this;pcSides(D,g,(g,X,Y,at)=>{const[a,c]=D.side,Q=(c-a)/16;for(let i=0;i<16;i++)for(let j=0;j<2;j++)pcBand(g,X,Y,a+i*Q,a+(i+1)*Q,.50+j*.19,.69+j*.19,(i+j)%2?'#1c4aa8':'#d9e021');pcBand(g,X,Y,-.90,.87,.48,.90,'#f4f5f3');at(-.015,.69,g=>pcSay(g,'POLICE',150,34,PCRUB,'#1c4aa8',.04));
      /* the wing slopes away to the nose, and the check with it */g.globalCompositeOperation='destination-out';pcPoly(g,X,Y,'#000',[[-2.3,.95],[-2.3,.70],[-1.95,.765],[-1.1,.893],[-.9,.95]]);});
    pcPlaque(g,[0,512,512,640],null,(g,w,h)=>pcSay(g,'POLICE',w*.9,h*.9,PCRUB,'#1c4aa8',.04));
    pcPlaque(g,[0,648,1024,768],'#1c4aa8',(g,w,h)=>{pcSay(g,'POLICE',w*.42,h*.86,PCRUB,'#f4f5f3',.06);g.fillStyle='#d9e021';for(const s of[-1,1])for(let i=0;i<4;i++){const x=s*(w*.24+i*74);g.beginPath();g.moveTo(x,h/2);g.lineTo(x+s*37,h/2);g.lineTo(x+s*77,-h/2);g.lineTo(x+s*40,-h/2);g.fill();}});},
  build(){const c=carParts('estate'),b=new BB(),R=[[-2.34,.662,.33,.62,.8],[-2.28,.81,.24,.72,.82],[-1.95,.892,.2,.80,.84],[-1.1,.92,.2,.93,.88],[-.75,.92,.2,.96,.9],[1.7,.92,.2,1.0,.9],[2.2,.883,.24,1.0,.88],[2.35,.81,.3,.92,.86]];
    /* the hull in cars.js is flat between its corners. Where its side is, and its top */
    const row=z=>{let i=1;while(i<R.length-1&&R[i][0]<z)i++;const t=clamp((z-R[i-1][0])/(R[i][0]-R[i-1][0]),0,1);return R[i-1].map((v,k)=>lerp(v,R[i][k],t));},S=(z,y)=>{const q=row(z),h=(y-q[2])/(q[3]-q[2]),W=[[0,.86],[.12,.98],[.42,1],[.74,.985],[.97,q[4]],[1.2,q[4]-.3]];let j=1;while(j<5&&W[j][0]<h)j++;return q[1]*lerp(W[j-1][1],W[j][1],clamp((h-W[j-1][0])/(W[j][0]-W[j-1][0]),0,1));},
      lid=(u,v)=>{const x=.40-u*.8,z=lerp(-1.84,-1.44,v),q=row(z),e=q[1]*q[4],h=q[3]-q[2];return[x,lerp(q[3]+.03,q[3]-h*.03,Math.abs(x)/e)+.032,z];};
    b.ink('blk').cube(0,1.560,.30,1.28,.05,.31);b.ink('sil').cube(0,1.635,.30,.10,.09,.24);for(const s of[-1,1]){b.ink('blk').cube(s*.612,1.61,.30,.04,.14,.27);b.rod([s*.50,1.48,.30],[s*.50,1.55,.30],.03);for(const z of[-.10,.86]){const x=S(z,.89);b.ink('blk').pipe([[s*(x-.004),.89,z-.075],[s*(x+.022),.89,z-.06],[s*(x+.022),.89,z+.06],[s*(x-.004),.89,z+.075]],.010,6,10);}}b.ink('blk').pipe([[-.30,1.50,1.62],[-.30,1.60,1.64],[-.31,1.98,1.80]],.007,5,8);
    /* a cone, put up there for a minute in March */
    pcHue(b,0xe2601c,.3);b.cube(.33,1.535,1.30,.26,.02,.26);b.turn([.33,1.54,1.30],[0,1,0],[[0,.095],[.12,.066]],14);b.ink('wht').turn([.33,1.66,1.30],[0,1,0],[[0,.067],[.07,.050]],14);pcHue(b,0xe2601c,.3).turn([.33,1.73,1.30],[0,1,0],[[0,.049],[.12,.020],[.122,0]],14);
    return{body:c.body,mat:paintMat(0xf2f3f1),hg:c.hg,tg:c.tg,ex:b.build(),pl:c.body.pl,dec:pcDecals(this,(z,y)=>S(z,y)+.008,[[lid,[0,512,512,640],4,2],[pcFlat(0,.832,2.352,1.22,.125,1),[0,648,1024,768]]])};}},
/* Norvale: the Talwacht, who look after the valleys. An estate up on winter tyres, with what's needed at the top of a hill to get to the bottom of it */
norvale:{len:4.86,wid:1.97,r:.355,tw:.23,wb:2.87,ax:[-1.45,1.42],cut:.42,side:[-2.16,2.26,.46,.92],door:[1.58,.32],glow:0x2a6cff,look:{top:0x9a3040,leg:0x23262e,hair:0xa8794a,skin:.12},wheel:{knob:1,stud:1,disc:0xd8d9d6,holes:8,cap:'blk'},paintC:0x86283a,
  L:[[-.47,1.625,-.12,0,0],[-.17,1.625,-.12,0,.25],[.17,1.625,-.12,0,.5],[.47,1.625,-.12,0,.75]],bar:[.27,.075,.20],
  paint(g){const D=this;pcSides(D,g,(g,X,Y,at)=>{/* the mountains, all the way along */
      const P=[[-2.2,.60],[-2.0,.70],[-1.86,.66],[-1.62,.80],[-1.48,.74],[-1.24,.90],[-1.10,.82],[-.98,.86],[-.84,.915],[-.70,.86],[-.52,.90],[-.34,.85],[-.10,.90],[.10,.86],[.34,.915],[.52,.86],[.74,.90],[.90,.84],[1.10,.90],[1.30,.78],[1.52,.86],[1.72,.72],[1.94,.80],[2.12,.66],[2.3,.72]];
      pcPoly(g,X,Y,'#c9d2da',[[-2.2,.56],...P.map(([z,y])=>[z+.07,y+.005]),[2.3,.56]]);pcPoly(g,X,Y,'#f6f6f2',[[-2.2,.56],...P.map(([z,y])=>[z,y-.03]),[2.3,.56]]);pcBand(g,X,Y,-2.2,2.3,.535,.565,'#f0d060');
      at(.17,.70,g=>pcSay(g,'TALWACHT',142,21,PCRUB,'#86283a',.05));at(-.80,.72,g=>norvCrest(g,0,0,30));at(.17,.503,g=>pcSay(g,'VALLEY POLICE',100,7.4,PCRUB,'#f6f6f2',.22));});
    pcPlaque(g,[0,512,384,896],null,g=>norvCrest(g,0,0,370));pcPlaque(g,[400,512,1024,600],'#f6f6f2',(g,w,h)=>{pcSay(g,'TALWACHT',w*.9,h*.86,PCRUB,'#86283a',.1);});
    pcPlaque(g,[400,612,720,732],'#f0d060',(g,w,h)=>{g.strokeStyle='#3a2a1c';g.lineWidth=5;g.strokeRect(-w/2+7,-h/2+7,w-14,h-14);g.translate(0,-h*.17);pcSay(g,'MARMOTS',w*.8,h*.40,PCRUB,'#3a2a1c',.03);g.translate(0,h*.36);pcSay(g,'HAVE PRIORITY',w*.8,h*.24,PCRUB,'#3a2a1c',.02);});},
  build(){const b=new BB(),H=new BB(),T=new BB(),P=pcPlates(b),L=[[-2.40,.62,.66,.16,.20,3.6],[-2.35,.80,.68,.205,.27,4.6],[-2.12,.895,.69,.235,.32,6],[-1.45,.925,.70,.275,.34,7.5],[-.85,.93,.70,.30,.34,8],[.9,.93,.70,.31,.34,8],[1.9,.925,.70,.31,.33,7.5],[2.30,.90,.70,.30,.30,6],[2.42,.82,.69,.26,.25,4.6]];
    b.ink('body');flShape(b,L,3,34);const C=pcCab(b.ink('body'),[[.95,.875,-1.04,2.32,7],[1.04,.862,-.92,2.29,7],[1.24,.815,-.62,2.20,7],[1.43,.765,-.36,2.10,6.5],[1.52,.71,-.24,2.02,6],[1.56,.60,-.08,1.90,5],[1.572,.02,.6,1.3,2]]);
    C.face(-1,.72,.62,1.045,1.44);C.face(1,.70,.62,1.08,1.42);C.side(-.70,.10,-.32,.10,1.045,1.455);C.side(.19,1.10,.19,1.08,1.045,1.455);C.side(1.20,2.02,1.18,1.86,1.055,1.45);
    for(const z of this.ax)pcArch(b,L,z,this.r,.425,'blk');pcLines(b,L,[[[-.80,.96],[-.82,.70],[-.74,.42],[-.5,.375],[.10,.375],[.145,.6],[.145,.97]],[[.145,.375],[.72,.385],[.92,.62],[1.12,.88],[1.13,.97]]]);pcHandle(b,L,0,.885);pcHandle(b,L,.98,.885);
    b.ink('blk').cube(0,.70,-2.395,.86,.20,.04);b.ink('chr');for(let k=0;k<4;k++)b.cube(0,.63+k*.045,-2.418,.84,.011,.012);b.ink('gold').turn([0,.70,-2.415],[0,0,-1],[[0,.055],[.012,.05],[.016,0]],16);
    pcLamp(b,H,.60,.71,pcNose(L,.60,.71,-1)-.012,.10);for(const s of[-1,1]){pcHue(b,0x1a1b1f,.4).turn([s*.34,.56,-2.50],[0,0,-1],[[-.05,.03],[-.02,.075],[.03,.082]],16);H.C=new THREE.Color(1,.82,.42);H.turn([s*.34,.56,-2.50],[0,0,-1],[[.028,.076],[.038,.05],[.042,0]],16);}
    pcBumper(b,-2.47,.92,.44,-1,'blk',.062);pcBumper(b,2.49,.90,.46,1,'blk',.062);pcTail(b,T,.72,.74,2.375,.12,.30);pcMirrors(b,1.02,1.12,-.66,'body');pcWipers(b,C,1.055,[-.52,.02]);
    for(const s of[-1,1])for(const z of this.ax){b.ink('blk').cube(s*.83,.30,z+.44,.23,.24,.014,-.12);b.ink('wht').cube(s*.83,.225,z+.462,.23,.025,.01,-.12);}
    /* on top: a rack with two pairs of skis and a sledge, for work */
    b.ink('sil');for(const z of[.42,1.50]){b.rod([-.66,1.655,z],[.66,1.655,z],.014);for(const s of[-1,1])b.rod([s*.62,1.50,z],[s*.62,1.655,z],.013);}
    pcSki(b,-.52,1.672,-.02,1.86,0xf0d060);pcSki(b,-.42,1.672,-.02,1.86,0xf0d060);pcSki(b,-.24,1.672,.06,1.80,0x2f7a8a);pcSki(b,-.14,1.672,.06,1.80,0x2f7a8a);
    for(const s of[-1,1]){b.ink('wood').pipe([[.36+s*.17,1.92,.30],[.36+s*.17,1.72,.26],[.36+s*.17,1.685,.40],[.36+s*.17,1.685,1.62]],.015,6,20);for(const z of[.55,1.40])b.rod([.36+s*.17,1.69,z],[.36+s*.15,1.80,z],.012);}for(let k=0;k<4;k++)b.ink('wood').cube(.36+(k-1.5)*.092,1.81,1.0,.074,.016,1.16);b.ink('red').pipe([[.19,1.91,.30],[.28,1.86,.22],[.42,1.87,.22],[.53,1.91,.30]],.008,5,12);
    b.ink('blk').cube(0,1.575,-.12,1.24,.035,.24);for(const s of[-1,1]){b.cube(s*.63,1.61,-.12,.035,.10,.21);b.rod([s*.50,1.48,-.12],[s*.50,1.57,-.12],.025);}
    P(-2.545,.44);P(2.565,.46,1);
    return{b,H,T,pl:P.L,dec:pcDecals(this,(z,y)=>flSide(L,z,y),[[pcLid(L,-2.00,-1.42,.56),[0,512,384,896],6,4],[pcFlat(0,.875,2.425,1.02,.095,1),[400,512,1024,600]],[pcFlat(-.46,.64,2.425,.29,.11,1),[400,612,720,732]]])};}},
/* Dalmalio: one small round car, one beacon, one officer, and it wouldn't go in with a second */
dalmalio:{len:3.42,wid:1.55,r:.28,tw:.15,wb:2.06,ax:[-1.04,1.02],cut:.335,side:[-1.42,1.40,.36,.82],door:[1.32,.18],glow:0x3a78ff,look:{top:0xf0ece0,leg:0x2f6fb0,hair:0x2a1c14,skin:.38},wheel:{wall:1,disc:0xf4efe2},paintC:0x2f6fb0,
  L:[[0,1.462,.12,.105,0,1]],
  paint(g){const D=this;pcSides(D,g,(g,X,Y,at)=>{/* white over a run of waves */
      const W=[];for(let i=0;i<=80;i++){const z=-1.45+i*.036;W.push([z,.485+.022*Math.sin(z*17)]);}pcPoly(g,X,Y,'#fdfaf0',[...W,[1.45,.725],[-1.45,.725]]);pcPoly(g,X,Y,'#8fc0e4',[...W.map(([z,y])=>[z+.05,y-.022]),...W.slice().reverse()]);pcBand(g,X,Y,-1.45,1.45,.745,.757,'#fdfaf0');
      at(.12,.612,g=>pcSay(g,'PATTUGLIA',88,16.5,PCRUB,'#1f5f96',.03));at(-.47,.612,g=>portArms(g,0,0,23));});
    pcPlaque(g,[0,512,384,896],null,g=>portArms(g,0,0,372));pcPlaque(g,[400,512,1024,600],'#fdfaf0',(g,w,h)=>pcSay(g,'PATTUGLIA',w*.88,h*.86,PCRUB,'#1f5f96',.06));},
  build(){const b=new BB(),H=new BB(),T=new BB(),P=pcPlates(b),white=()=>pcHue(b,0xf6f2e6,1),L=[[-1.66,.30,.50,.09,.14,2.2],[-1.62,.50,.51,.20,.21,2.4],[-1.48,.62,.525,.275,.27,2.7],[-1.20,.685,.535,.345,.32,3],[-.80,.715,.54,.395,.34,3.3],[-.2,.725,.54,.41,.34,3.6],[.6,.725,.54,.415,.34,3.6],[1.1,.705,.54,.385,.34,3.2],[1.42,.65,.53,.32,.31,2.8],[1.60,.52,.51,.20,.21,2.4],[1.66,.31,.49,.10,.14,2.2]];
    b.ink('body');flShape(b,L,3,34);const C=pcCab(white(),[[.84,.68,-.90,1.24,2.9],[.97,.668,-.74,1.17,2.9],[1.14,.634,-.52,.99,2.8],[1.29,.582,-.34,.78,2.7],[1.385,.50,-.21,.60,2.5],[1.43,.33,-.02,.41,2.2],[1.438,.02,.16,.23,2]]),ch={edge:'chr',k:7};
    C.face(-1,.55,.46,.985,1.305,ch);C.face(1,.50,.40,1.01,1.295,ch);C.side(-.42,.28,-.16,.28,.985,1.315,ch);C.side(.37,.86,.37,.66,.995,1.305,ch);
    for(const z of this.ax)pcArch(b,L,z,this.r,.335,'body');pcLines(b,L,[[[-.67,.92],[-.69,.65],[-.64,.36],[-.34,.265],[.22,.265],[.34,.32],[.355,.65],[.35,.935]]]);pcHandle(b,L,.20,.835);
    for(const s of[-1,1]){pcHue(b,0xf6f2e6,1).turn([s*.46,.69,pcNose(L,.46,.66,-1)+.07],[0,0,-1],[[0,.06],[.05,.10],[.09,.108]],18);}pcLamp(b,H,.46,.69,pcNose(L,.46,.66,-1)-.022,.096);b.ink('chr');for(const s of[-1,1])b.pipe([[s*.06,.60,pcNose(L,.06,.60,-1)-.006],[s*.17,.61,pcNose(L,.17,.61,-1)-.006],[s*.29,.63,pcNose(L,.29,.63,-1)-.006]],t=>.010*(1-t*.6),5,8);b.turn([0,.60,pcNose(L,0,.60,-1)],[0,0,-1],[[0,.036],[.012,.033],[.016,0]],14);
    for(const[z,d]of[[-1.72,-1],[1.72,1]]){pcBumper(b,z,.62,.375,d,'chr',.034,.26);b.ink('chr');for(const s of[-1,1])b.ball([s*.33,.39,z+d*.012],.032,1.9,.8,10);}
    for(const s of[-1,1]){const z=pcNose(L,.49,.57,1);b.ink('chr').turn([s*.49,.57,z-.04],[0,0,1],[[0,.056],[.042,.054],[.046,.044]],16);T.ink('tail').turn([s*.49,.57,z],[0,0,1],[[0,.044],[.018,.036],[.028,0]],14);T.ink('amb').turn([s*.49,.47,pcNose(L,.49,.47,1)-.006],[0,0,1],[[0,.030],[.018,.022],[.022,0]],12);}
    b.ink('blk');for(let k=0;k<5;k++)b.pipe([-.24,-.08,.08,.24].map(x=>{const z=1.26+k*.036;return[x,pcTop(L,x,z)+.004,z];}),.0065,4,8);pcMirrors(b,.80,1.06,-.56,'chr');pcWipers(b,C,1.0,[-.40,.02]);
    /* the stand the beacon's on, and a coffee somebody put down for a second, still up there */
    b.ink('chr').turn([0,1.425,.12],[0,1,0],[[0,.155],[.014,.15],[.030,.115],[.040,.112]],22);{const x=.29,z=.36,y=C.top(x,z)+.004;b.in(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.10,0,-.24)).setPosition(x,y,z),()=>{white().turn([0,0,0],[0,1,0],[[0,.030],[.010,.066],[.014,.068],[.012,.034]],18);b.turn([0,.010,0],[0,1,0],[[0,.022],[.022,.034],[.056,.040],[.056,.035],[.044,.032]],16);pcHue(b,0x3a1c0c,.9).turn([0,.052,0],[0,1,0],[[0,.034],[.001,0]],14);white().pipe([[.036,.052,0],[.062,.050,0],[.060,.026,0],[.032,.024,0]],.0055,5,12);});}
    P(-1.775,.40);P(1.775,.40,1);
    return{b,H,T,pl:P.L,dec:pcDecals(this,(z,y)=>flSide(L,z,y),[[pcLid(L,-1.42,-.99,.40),[0,512,384,896],6,6],[(u,v)=>{const x=(u-.5)*.62,y=.655+(v-.5)*.10;return[x,y,pcNose(L,x,y,1)];},[400,512,1024,600],8,2]])};}},
/* Tortanya: Road Rangers. No doors, as they were in the way, and a roof you can hear the rain on. js/police.js puts the officer in the seat */
tortanya:{len:4.36,wid:1.90,r:.42,tw:.25,wb:2.60,ax:[-1.32,1.28],cut:.53,side:[-.58,1.98,.50,1.04],door:[1.62,.05],seat:[.37,.36,.12],glow:0x2f6cff,look:{top:0x8a7a4a,leg:0x5a4c30,hair:0x1a1210,skin:.85},wheel:{knob:1,disc:0xefe0bd,holes:5,cap:'nic'},paintC:0xcaa871,
  L:[[-.50,1.995,-.36,.085,0,1],[.50,1.995,-.36,.085,.5,1]],
  paint(g){const D=this;pcSides(D,g,(g,X,Y,at)=>{pcBand(g,X,Y,-.6,.72,.555,.775,'#1f7f7c');pcBand(g,X,Y,-.6,.72,.535,.550,'#efe0bd');at(.06,.665,g=>pcSay(g,'ROAD RANGERS',110,16,PCRUB,'#f6e8c8',.03));
      pcBand(g,X,Y,.26,2,.865,1.015,'#efe0bd');for(let i=0;i<9;i++){const z=.30+i*.188,c=['#b8562c','#1f7f7c','#e0a024'][i%3];pcPoly(g,X,Y,c,[[z,.94],[z+.094,1.008],[z+.188,.94],[z+.094,.872]]);pcPoly(g,X,Y,'#5a2a18',[[z+.055,.94],[z+.094,.966],[z+.133,.94],[z+.094,.914]]);}
      /* what the road's like */
      const r=mulberry(61);g.fillStyle='#a8763f';for(let i=0;i<1500;i++){const y=.50+Math.pow(r(),2.6)*.42,w=1.5+r()*4;g.fillRect(r()*1024,Y(y),w,w);}});
    pcPlaque(g,[0,512,384,896],null,g=>thArms(g,0,0,372));
    pcPlaque(g,[400,512,900,652],'#efe0bd',(g,w,h)=>{g.strokeStyle='#5a2a18';g.lineWidth=7;g.strokeRect(-w/2+9,-h/2+9,w-18,h-18);g.translate(0,-h*.15);pcSay(g,'GOATS FIRST',w*.82,h*.42,PCRUB,'#5a2a18',.02);g.translate(0,h*.36);pcSay(g,'then you, then us',w*.8,h*.20,'700 #px Rubik, sans-serif','#1d5f64',0);});},
  build(){const b=new BB(),H=new BB(),T=new BB(),P=pcPlates(b),X=.80,L=[[-1.99,.48,.86,.19,.24,6],[-1.93,.56,.86,.235,.28,7],[-1.2,.60,.87,.265,.29,8],[-.60,.63,.88,.285,.30,8]],hide=()=>pcHue(b,0x6a4328,.25);
    b.ink('blk');for(const s of[-1,1])b.cube(s*.40,.42,-.02,.10,.13,3.86);for(const z of this.ax){b.rod([-.68,.42,z],[.68,.42,z],.045);b.ball([.10,.42,z],.13,1,1,10);}
    b.ink('body');flShape(b,L,2,30);b.cube(0,.83,-.60,X*2,.62,.10);b.cube(0,1.125,-.52,X*2-.02,.05,.20);
    /* flat wings you could have a picnic on */
    for(const s of[-1,1]){b.ink('body');pcTin(b,[[-2.02,.72],[-1.99,.90],[-1.90,.965],[-.62,.985],[-.60,.62]],s*.56,s*.945,.030);pcTin(b,[[.72,.72],[.80,.96],[.92,1.0],[1.66,1.0],[1.78,.96],[1.90,.72]],s*(X-.01),s*.945,.028);
      b.cube(s*(X-.02),.775,1.13,.04,.55,1.70);b.cube(s*(X-.02),.645,-.14,.04,.29,.90);b.ink('blk').pipe([[s*X,1.05,1.97],[s*X,1.05,.32],[s*X,.99,.26],[s*X,.80,.24],[s*X,.795,-.50]],.020,7,30);b.cube(s*.80,.41,.02,.24,.035,1.10);b.ink('blk').loft([1,.6,.02].map(k=>Array.from({length:26},(_,i)=>{const a=i/26*6.28319;return[s*(X+.008),Math.max(.50,.42+Math.sin(a)*.53*k),1.28-Math.cos(a)*.53*k];})));}
    b.ink('body').cube(0,.775,1.965,X*2,.55,.04);b.ink('blk').cube(0,.42,.62,1.54,.03,2.70);
    /* a face: slots, two lamps on the wings, a bar for the undergrowth */
    b.ink('blk').cube(0,.86,-1.995,.74,.29,.03);b.ink('body');for(let k=0;k<8;k++)b.cube(-.322+k*.092,.86,-2.010,.038,.29,.03);pcLamp(b,H,.735,.845,-2.045,.092);b.ink('blk');for(const s of[-1,1])b.pipe([[s*.36,.44,-2.12],[s*.36,1.03,-2.13],[s*.30,1.09,-2.12],[0,1.10,-2.12]],.026,8,16);pcBumper(b,-2.12,.92,.50,-1,'blk',.052,.10);pcBumper(b,2.10,.88,.46,1,'blk',.046,.08);
    /* the windscreen's a frame with a pane in it (pane, below). Seats, a wheel, a bench for whoever's been found walking */
    const F=[[-.74,1.15,-.60],[-.74,1.86,-.44],[.74,1.86,-.44],[.74,1.15,-.60]];b.ink('blk');for(let i=0;i<4;i++)b.rod(F[i],F[(i+1)%4],.022);b.rod([-.35,1.17,-.625],[-.12,1.44,-.565],.006);b.rod([.10,1.17,-.625],[.33,1.44,-.565],.006);
    for(const x of[-.37,.37]){hide();flShape(b,[[-.12,.20,.79,.05,.06,5],[-.08,.225,.79,.065,.07,5],[.28,.225,.79,.060,.07,5],[.34,.20,.79,.05,.06,5]],2,20,x);b.in(new THREE.Matrix4().makeRotationX(-1.36).setPosition(x,.82,.36),()=>flShape(b,[[0,.20,0,.05,.05,5],[.05,.22,0,.055,.055,5],[.36,.21,0,.05,.05,5],[.46,.15,0,.04,.04,4]],2,18));b.ink('blk').cube(x,.60,.12,.36,.30,.36);}
    hide();flShape(b,[[.98,.66,.79,.06,.07,5],[1.02,.70,.79,.07,.07,5],[1.36,.70,.79,.07,.07,5],[1.42,.66,.79,.06,.07,5]],2,20);b.cube(0,1.02,1.50,1.38,.36,.08,-.12);b.ink('blk').cube(0,.58,1.22,1.36,.28,.36);
    b.in(new THREE.Matrix4().makeRotationX(-.95).setPosition(.37,1.09,-.27),()=>{b.ink('blk').pipe(Array.from({length:17},(_,i)=>{const a=i/16*6.28319;return[Math.cos(a)*.185,Math.sin(a)*.185,0];}),.014,6,32);for(let k=0;k<3;k++){const a=k*2.094-1.571;b.rod([0,0,0],[Math.cos(a)*.18,Math.sin(a)*.18,0],.009);}});b.rod([.37,1.09,-.27],[.37,.94,-.50],.016);
    /* four poles and some canvas */
    b.ink('blk');for(const s of[-1,1]){b.pipe([[s*.76,1.02,1.90],[s*.75,1.80,1.88],[s*.68,1.89,1.88],[0,1.92,1.88]],.022,7,16);b.pipe([[s*.77,1.02,.36],[s*.75,1.80,.36],[s*.68,1.89,.36],[0,1.92,.36]],.022,7,16);}
    const rf=(u,v)=>{const z=lerp(-.52,1.98,v),q=Math.abs(Math.sin(((z+.44)/.80)*Math.PI*.5));return[u*.80,1.945-.050*Math.pow(Math.abs(u),4)-.022*q*(1-u*u),z];};for(let i=0;i<10;i++){pcHue(b,i%2?0xefe0bd:0xb8562c,.05);const a=i/5-1,c=(i+1)/5-1;b.loft(Array.from({length:13},(_,j)=>[rf(a,j/12),rf((a+c)/2,j/12),rf(c,j/12)]),{open:true});for(const v of[0,1]){const p=rf(a,v),q=rf(c,v);b.loft([[p,q],[[p[0],p[1]-.07,p[2]],[q[0],q[1]-.07,q[2]]],[[lerp(p[0],q[0],.3),p[1]-.105,p[2]],[lerp(p[0],q[0],.7),q[1]-.105,q[2]]]],{open:true});}}for(const s of[-1,1])pcHue(b,0xefe0bd,.05).loft(Array.from({length:13},(_,j)=>{const p=rf(s,j/12);return[p,[p[0]+s*.012,p[1]-.075,p[2]]];}),{open:true});
    b.ink('blk').cube(0,1.955,-.36,1.24,.030,.09);for(const s of[-1,1])b.turn([s*.50,1.965,-.36],[0,1,0],[[0,.105],[.020,.10],[.030,.088]],18);
    /* round the back: the spare, a hat on it that belongs to nobody, water, a notice */
    pcSpare(b,.20,.92,2.12,.40,.23,0x1f7f7c);b.ink('blk').rod([.20,.92,1.97],[.20,.92,2.05],.09);b.in(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(1.42,.18,0)).setPosition(.24,1.10,2.255),()=>{pcHue(b,0xe0bd74,.08).turn([0,0,0],[0,1,0],[[0,0],[-.004,.185],[.008,.190],[.016,.10],[.095,.085],[.110,.05],[.112,0]],20);pcHue(b,0xb8562c,.1).turn([0,.018,0],[0,1,0],[[0,.103],[.030,.099]],20);});
    pcHue(b,0x2f6f9a,.5).cube(-.52,.74,2.045,.34,.28,.12);b.ink('wht').cube(-.52,.895,2.045,.36,.045,.13);b.ink('blk').cube(-.52,.72,2.112,.38,.03,.008);
    pcTail(b,T,.71,.66,2.0,.09,.20);b.ink('blk').pipe([[-.76,1.0,1.93],[-.78,1.7,2.02],[-.80,2.55,2.20]],t=>.010*(1-t*.6),5,12);pcHue(b,0xe0a024,.1).loft([[[-.797,2.44,2.18],[-.797,2.53,2.20]],[[-.80,2.44,2.42],[-.80,2.49,2.43]]],{open:true});pcMirrors(b,.96,1.32,-.58,'blk');
    P(-2.195,.50);P(2.165,.46,1);const pane=new BB();pane.loft([[[-.73,1.16,-.60],[.73,1.16,-.60]],[[-.73,1.85,-.44],[.73,1.85,-.44]]],{open:true});
    return{b,H,T,pane,pl:P.L,dec:pcDecals(this,()=>X+.002,[[pcLid(L,-1.72,-1.14,.52),[0,512,384,896],6,4],[pcFlat(-.52,1.19,2.012,.42,.118,1),[400,512,900,652]]])};}},
/* Altanuur: Road Wardens. The next one is two hundred kilometres that way, so it carries what it needs, and a lamp on a stalk that you see coming for ten minutes */
altanuur:{len:4.98,wid:1.98,r:.42,tw:.26,wb:2.98,ax:[-1.52,1.46],cut:.52,side:[-2.26,2.32,.62,1.12],door:[1.64,-.12],glow:0x3a70ff,look:{top:0x26407a,leg:0x3a3226,hair:0x1a1614,skin:.42},wheel:{knob:1,disc:0xefe4c6,holes:6,cap:'nic'},paintC:0x2a4478,
  L:[[-.60,2.82,-.30,.10,0,1],[-.40,.93,-2.475,.048,0,0],[.40,.93,-2.475,.048,.5,0]],
  paint(g){const D=this;pcSides(D,g,(g,X,Y,at)=>{pcBand(g,X,Y,-2.3,2.4,.775,1.035,'#d9a441');pcBand(g,X,Y,-2.3,2.4,.745,.762,'#efe4c6');pcBand(g,X,Y,-2.3,2.4,1.048,1.065,'#efe4c6');at(.17,.907,g=>pcSay(g,'ROAD WARDEN',138,21,PCRUB,'#1c2c5c',.02));at(-.74,.907,g=>pcSun(g,0,0,31));
      /* a day's worth of road */
      const r=mulberry(77);g.fillStyle='#8f8468';for(let i=0;i<1300;i++){const y=.62+Math.pow(r(),2.4)*.30,w=1.5+r()*4;g.fillRect(r()*1024,Y(y),w,w);}});
    pcPlaque(g,[0,512,384,896],null,g=>pcSun(g,0,0,372));['WATER','WATER','TEA'].forEach((t,i)=>pcPlaque(g,[400+i*200,512,590+i*200,640],i===2?'#7a2a1c':'#efe4c6',(g,w,h)=>{pcSay(g,t,w*.84,h*.52,PCRUB,i===2?'#f0d9a0':'#1c2c5c',.02);}));
    pcPlaque(g,[400,652,1000,752],'#d9a441',(g,w,h)=>{g.strokeStyle='#1c2c5c';g.lineWidth=6;g.strokeRect(-w/2+8,-h/2+8,w-16,h-16);pcSay(g,'ROAD WARDEN',w*.86,h*.62,PCRUB,'#1c2c5c',.03);});},
  build(){const b=new BB(),H=new BB(),T=new BB(),P=pcPlates(b),cream=()=>pcHue(b,0xefe4c6,.6),L=[[-2.40,.78,.88,.28,.27,8],[-2.36,.87,.88,.31,.31,10],[-2.0,.905,.89,.32,.34,12],[-.95,.92,.89,.335,.34,12],[2.30,.92,.89,.335,.34,12],[2.40,.885,.89,.32,.32,10]];
    b.ink('blk');for(const s of[-1,1])b.cube(s*.42,.50,0,.11,.14,4.5);for(const z of this.ax){b.rod([-.7,.42,z],[.7,.42,z],.05);b.ball([.12,.42,z],.14,1,1,10);}b.ink('body');flShape(b,L,2,40);
    const C=pcCab(cream(),[[1.20,.885,-.94,2.37,14],[1.32,.88,-.90,2.36,14],[1.62,.85,-.78,2.32,14],[1.84,.81,-.68,2.28,13],[1.92,.76,-.60,2.22,10],[1.935,.02,.5,1.1,2]],56);C.face(-1,.76,.71,1.31,1.77);C.face(1,.66,.62,1.36,1.74);C.side(-.68,.04,-.52,.04,1.31,1.775);C.side(.16,.92,.16,.92,1.31,1.775);C.side(1.06,2.16,1.06,2.12,1.31,1.775);
    for(const z of this.ax)pcArch(b,L,z,this.r,.525,'blk');b.ink('blk').cube(0,.565,-.03,1.82,.05,1.80);for(const s of[-1,1]){b.cube(s*.965,.50,-.03,.17,.035,1.72);for(const z of[-.6,.55])b.rod([s*.80,.56,z],[s*.96,.50,z],.018);}pcLines(b,L,[[[-.92,1.19],[-.94,.90],[-.86,.58]],[[.10,1.20],[.10,.56]],[[.98,1.20],[.98,.92],[.90,.60]]]);pcHandle(b,L,-.04,1.115);pcHandle(b,L,.84,1.115);
    /* front: a flat face, square and honest, with two lamps and a bar */
    b.ink('blk').cube(0,.90,-2.405,1.42,.30,.04);b.ink('sil');for(let k=0;k<9;k++)b.cube(-.36+k*.09,.90,-2.430,.020,.26,.014);pcLamp(b,H,.60,.90,-2.440,.115);b.ink('blk');for(const x of[-.40,.40])b.turn([x,.93,-2.42],[0,0,-1],[[0,.062],[.045,.060],[.050,.050]],14);
    pcBumper(b,-2.50,.96,.58,-1,'blk',.070,.10);pcBumper(b,2.50,.94,.58,1,'blk',.062,.08);b.ink('blk');for(const s of[-1,1])b.pipe([[s*.30,.58,-2.55],[s*.30,1.12,-2.56],[s*.25,1.18,-2.55],[0,1.19,-2.55]],.026,8,16);b.ink('red');for(const s of[-1,1])b.pipe([[s*.74,.60,-2.56],[s*.74,.55,-2.61],[s*.74,.50,-2.57],[s*.74,.545,-2.54]],.014,6,12);
    pcTail(b,T,.80,.98,2.385,.10,.30);pcMirrors(b,1.05,1.40,-.78,'blk');pcWipers(b,C,1.325,[-.56,.04]);
    /* breathing through a chimney, for the fords */
    b.ink('blk').pipe([[.915,1.10,-1.16],[.96,1.14,-1.12],[.965,1.22,-1.04],[.925,1.60,-.88],[.895,1.96,-.76]],.034,8,20);b.cube(.892,2.02,-.79,.085,.13,.13);
    /* the roof: a rack, a bed, a shovel, and three cans */
    b.ink('blk');for(const s of[-1,1])for(const y of[2.00,2.13])b.rod([s*.74,y,-.42],[s*.74,y,2.16],.015);for(const z of[-.42,2.16])for(const y of[2.00,2.13])b.rod([-.74,y,z],[.74,y,z],.015);for(let k=0;k<5;k++){const z=-.42+k*.645;for(const s of[-1,1])b.rod([s*.74,1.86,z],[s*.74,2.13,z],.013);b.rod([-.74,2.00,z],[.74,2.00,z],.011);}
    [0x6a7048,0x6a7048,0x9a3a26].forEach((c,i)=>{const z=1.86-i*.42;pcHue(b,c,.35);b.cube(.61,2.225,z,.15,.42,.33);b.cube(.61,2.455,z+.03,.10,.05,.22);b.ink('blk').cube(.61,2.462,z-.12,.07,.07,.06);b.ink('sil').cube(.61,2.27,z,.162,.025,.336);});
    pcHue(b,0x8a5a34,.1).rod([-.34,2.15,.55],[-.34,2.15,1.95],.145,.145,16);b.ink('lea');for(const z of[.80,1.68])b.rod([-.34,2.15,z],[-.34,2.15,z+.05],.151,.151,16);pcHue(b,0xb23a26,.1).rod([-.02,2.12,.60],[-.02,2.12,1.90],.115,.115,16);b.ink('lea');for(const z of[.80,1.68])b.rod([-.02,2.12,z],[-.02,2.12,z+.05],.121,.121,14);
    b.ink('wood').rod([.24,2.04,-.25],[.24,2.04,1.45],.017);b.ink('iron').cube(.24,2.045,1.62,.21,.018,.30);
    /* the lamp on its stalk, held up with string */
    b.ink('sil').rod([-.60,1.90,-.30],[-.60,2.80,-.30],.024,.018,10);b.ink('blk').turn([-.60,2.78,-.30],[0,1,0],[[0,.05],[.018,.115],[.040,.110]],18);b.ink('cast');for(const[x,z]of[[-.73,.30],[-.10,-.41],[-.74,-.41]])b.rod([-.60,2.62,-.30],[x,2.0,z],.004,.004,4);
    /* the back: a spare, a ladder, and the kettle */
    pcSpare(b,.12,1.02,2.55,.42,.25,0xefe4c6);b.ink('blk').rod([.12,1.02,2.38],[.12,1.02,2.46],.09);b.ink('sil');for(const x of[-.76,-.52])b.pipe([[x,.72,2.47],[x,1.30,2.47],[x,2.02,2.38],[x,2.13,2.24]],.014,6,14);for(let k=0;k<5;k++)b.rod([-.76,.82+k*.26,2.47-(k>2?(k-2)*.035:0)],[-.52,.82+k*.26,2.47-(k>2?(k-2)*.035:0)],.011);
    b.in(new THREE.Matrix4().makeTranslation(-.64,1.06,2.56),()=>{b.ink('chr').turn([0,0,0],[0,1,0],[[0,.070],[.012,.086],[.06,.090],[.12,.066],[.135,.036],[.14,0]],18);b.pipe([[.075,.05,0],[.115,.075,0],[.140,.118,0]],t=>.017-.007*t,7,10);b.ink('blk').ball([0,.147,0],.013,1,1,8);b.pipe([[-.070,.10,0],[-.066,.185,0],[0,.215,0],[.066,.185,0],[.070,.10,0]],.0065,5,16);b.ink('sil').rod([0,.215,0],[0,.27,-.07],.006);});
    P(-2.585,.58);P(2.585,.58,1);
    return{b,H,T,pl:P.L,dec:pcDecals(this,(z,y)=>flSide(L,z,y),[[pcLid(L,-2.05,-1.40,.62),[0,512,384,896],4,2],...[0,1,2].map(i=>[pcOut(1,.688,2.18,1.86-i*.42,.25,.17),[400+i*200,512,590+i*200,640]]),[pcFlat(.50,1.275,2.372,.42,.07,1),[400,652,1000,752]]])};}},
/* Yunhai: a saloon with no hurry in it. The lantern on the roof does the asking */
yunhai:{len:4.56,wid:1.88,r:.325,tw:.18,wb:2.76,ax:[-1.40,1.36],cut:.40,side:[-2.02,2.02,.42,.90],door:[1.54,.28],glow:0x3a72ff,look:{top:0x7a2226,leg:0x2a2a30,hair:0x1a1614,skin:.36},wheel:{wall:1,disc:0x7a1c20},paintC:0x7a1c20,
  L:[[-.365,1.545,.24,.070,0,1],[.365,1.545,.24,.070,.5,1]],
  paint(g){const D=this;pcSides(D,g,(g,X,Y,at)=>{const c='#f3e8cf',G='#c99a3a',end=(y0,y1,q,f)=>{g.fillStyle=f;g.beginPath();const a=Math.min(X(-1.9+q),X(1.9-q)),b=Math.max(X(-1.9+q),X(1.9-q)),r=(Y(y0)-Y(y1))/2;g.moveTo(a+r,Y(y1));g.lineTo(b-r,Y(y1));g.arc(b-r,Y((y0+y1)/2),r,-1.571,1.571);g.lineTo(a+r,Y(y0));g.arc(a+r,Y((y0+y1)/2),r,1.571,4.712);g.fill();};
      end(.535,.815,0,G);end(.547,.803,.03,c);at(.16,.675,g=>pcSay(g,'POLICE',108,22,PCGEO,'#7a1c20',.16));at(-.64,.675,g=>ykArms(g,0,0,23));at(1.13,.675,g=>0);});
    pcPlaque(g,[0,512,384,896],null,g=>ykArms(g,0,0,376));pcPlaque(g,[400,512,912,640],'#ffe9bd',(g,w,h)=>pcSay(g,'POLICE',w*.86,h*.90,PCGEO,'#8e1f22',.06));
    pcPlaque(g,[400,652,912,740],'#f3e8cf',(g,w,h)=>{g.strokeStyle='#7a1c20';g.lineWidth=5;g.strokeRect(-w/2+7,-h/2+7,w-14,h-14);pcSay(g,'After you',w*.8,h*.62,PCGEO,'#7a1c20',.03);});},
  build(){const b=new BB(),H=new BB(),T=new BB(),P=pcPlates(b),cream=()=>pcHue(b,0xf3e8cf,1),lit=pcDecals(this,null,[1,-1].map(d=>[pcFlat(0,1.61,.24+d*.056,.50,.125,d),[400,512,912,640]])),L=[[-2.22,.42,.56,.14,.18,2.6],[-2.17,.62,.57,.25,.25,3],[-1.98,.77,.585,.33,.31,3.6],[-1.45,.855,.60,.37,.35,4.2],[-.85,.885,.605,.385,.36,4.8],[.6,.89,.605,.39,.36,5],[1.3,.875,.605,.385,.36,4.4],[1.85,.80,.59,.34,.33,3.6],[2.14,.64,.57,.25,.25,3],[2.22,.44,.555,.15,.18,2.6]];
    b.ink('body');flShape(b,L,3,36);const C=pcCab(cream(),[[.90,.80,-1.02,1.66,3.4],[1.02,.79,-.86,1.56,3.4],[1.20,.75,-.60,1.34,3.3],[1.37,.695,-.38,1.08,3.1],[1.47,.60,-.20,.86,2.8],[1.515,.40,.04,.60,2.4],[1.525,.02,.28,.36,2]]),ch={edge:'chr',k:9};
    C.face(-1,.61,.50,1.035,1.395,ch);C.face(1,.62,.50,1.045,1.375,ch);C.side(-.50,.14,-.19,.14,1.03,1.40,ch);C.side(.24,1.02,.24,.80,1.03,1.395,ch);
    for(const z of this.ax)pcArch(b,L,z,this.r,.40,'body');pcLines(b,L,[[[-.82,.96],[-.84,.68],[-.76,.34],[-.4,.265],[.14,.265],[.19,.6],[.19,.985]],[[.19,.265],[.70,.27],[.90,.44],[1.04,.72],[1.08,.965]]]);pcHandle(b,L,.02,.875);pcHandle(b,L,.90,.870);
    /* an oval mouth, bars standing up in it, and eyebrows */
    const mz=(x,y)=>pcNose(L,x,y,-1)-.006,ov=(a,k)=>{const x=Math.cos(a)*.34*k,y=.60+Math.sin(a)*.115*k;return[x,y,mz(x,y)-.004];};b.ink('blk').loft([1,.6,.02].map(k=>Array.from({length:28},(_,i)=>ov(-i/28*6.28319,k))));b.ink('chr').pipe(Array.from({length:29},(_,i)=>{const p=ov(i/28*6.28319,1);p[2]-=.008;return p;}),.014,6,56);for(let k=-6;k<=6;k++){const x=k*.048,h=.105*Math.sqrt(1-Math.pow(x/.34,2));b.rod([x,.60-h,mz(x,.60-h)-.012],[x,.60+h,mz(x,.60+h)-.012],.0060,.0060,5);}
    for(const s of[-1,1])b.ink('body').turn([s*.60,.69,mz(.60,.66)+.12],[0,0,-1],[[0,.05],[.06,.105],[.11,.118]],20);pcLamp(b,H,.60,.69,mz(.60,.66)-.008,.105);for(const s of[-1,1])b.ink('chr').pipe([0,.25,.5,.75,1].map(t=>{const a=lerp(.35,2.79,t);return[s*.60+Math.cos(a)*.128,.69+Math.sin(a)*.128,mz(.60,.66)-.052-.018*Math.sin(a)];}),.0095,6,16);
    for(const[z,d]of[[-2.29,-1],[2.29,1]]){pcBumper(b,z,.80,.40,d,'chr',.042,.34);b.ink('chr');for(const s of[-1,1])b.ball([s*.42,.415,z+d*.012],.036,1.9,.8,10);}b.ink('chr');for(const s of[-1,1])flLine(b,L,s,[[-1.95,.845],[-1.2,.880],[0,.895],[1.2,.880],[1.95,.835]],.0075,.009);
    for(const s of[-1,1]){const z=pcNose(L,.60,.66,1);b.ink('chr').turn([s*.60,.66,z-.05],[0,0,1],[[0,.070],[.055,.066],[.060,.054]],18);T.ink('tail').turn([s*.60,.66,z+.006],[0,0,1],[[0,.054],[.022,.042],[.032,0]],16);T.ink('amb').turn([s*.58,.545,pcNose(L,.58,.545,1)-.004],[0,0,1],[[0,.034],[.018,.026],[.022,0]],12);}pcMirrors(b,.98,1.09,-.70,'chr');pcWipers(b,C,1.05,[-.50,.02]);
    /* the lantern: a lit paper box with a little roof, and a blue lamp each side of it */
    b.ink('blk').cube(0,1.526,.24,.92,.026,.17);H.C=new THREE.Color(1,.90,.68);H.cube(0,1.610,.24,.52,.135,.11);b.ink('red');for(const s of[-1,1])b.cube(s*.268,1.610,.24,.018,.150,.13);b.cube(0,1.538,.24,.55,.014,.13);b.loft([[-.31,0,.022],[-.27,.0,.0],[.27,0,0],[.31,0,.022]].map(([x,,h])=>[[x,1.678+h,.24-.10],[x,1.725+h,.24],[x,1.678+h,.24+.10]]),{open:true});b.ink('gold').ball([0,1.733,.24],.016,1,1,8);b.ink('chr');for(const s of[-1,1])b.turn([s*.365,1.532,.24],[0,1,0],[[0,.084],[.012,.081],[.018,.072]],16);
    /* an umbrella, for whoever they stop */
    {const y=pcTop(L,0,1.90)+.035,U=(t,r)=>[t,r];pcHue(b,0xc8452c,.25).turn([-.44,y,1.90],[1,0,0],[U(0,.010),U(.05,.016),U(.52,.036),U(.60,.030),U(.62,.012)],14);b.ink('wood').pipe([[.18,y,1.90],[.36,y,1.90],[.41,y,1.915],[.42,y,1.955],[.385,y,1.975]],.011,7,16);b.ink('nic').rod([-.44,y,1.90],[-.52,y,1.90],.006,.004,6);b.ink('chr');for(const x of[-.18,.22])b.pipe([[x,y-.045,1.86],[x,y+.035,1.875],[x,y+.040,1.925],[x,y-.045,1.94]],.007,5,10);}
    P(-2.350,.42);P(2.350,.42,1);
    return{b,H,T,lit,pl:P.L,dec:pcDecals(this,(z,y)=>flSide(L,z,y),[[pcLid(L,-1.90,-1.40,.44),[0,512,384,896],6,6],[(u,v)=>{const x=(u-.5)*.60,y=.675+(v-.5)*.105;return[x,y,pcNose(L,x,y,1)];},[400,652,912,740],6,2]])};}}
};
/* the dark surround of a number plate. The plates themselves are stamped on every frame, see PLATES in cars.js */
function pcPlates(b){const f=(z,y,back)=>{f.L.push(new THREE.Matrix4().makeRotationY(back?0:Math.PI).setPosition(0,y,z+(back?.016:-.016)));b.ink('blk').cube(0,y,z,.57,.16,.018);};f.L=[];return f;}
const _polG={},_polM=new Map(),polPaint=c=>{let m=_polM.get(c);if(!m)_polM.set(c,m=fleetMat(c));return m;};
function polParts(k){let q=_polG[k];if(q)return q;const D=POLV[k],P=D.build();if(P.b)Object.assign(P,{body:P.b.build(),mat:polPaint(D.paintC),hg:P.H.build(),tg:P.T.build(),wh:pcWheels(D),pane:P.pane&&P.pane.build(),b:null,H:null,T:null});
  P.map=canTex(1024,1024,g=>{g.clearRect(0,0,1024,1024);D.paint(g);});P.dm=worldFX(new THREE.MeshPhongMaterial({map:P.map,alphaTest:.5,specular:0x141414,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),{key:'pol',emissive:'totalEmissiveRadiance+=diffuseColor.rgb*.05*uNight;'});
  if(P.lit)P.lm=new THREE.MeshBasicMaterial({map:P.map});
  P.lamp=D.L.map(([,,,r])=>{if(D.bar&&!r)return new THREE.BoxGeometry(...D.bar);const b=new BB(),up=D.L[0][3]===r;b.turn([0,0,0],up?[0,1,0]:[0,0,-1],up?[[-.01,r],[r*.95,r*.94],[r*1.45,r*.66],[r*1.62,0]]:[[0,r],[r*.4,r*.8],[r*.6,0]],16);return b.build();});return _polG[k]=P;}
let _polHT=null;const polHaloT=()=>_polHT||(_polHT=canTex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,31);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(.18,'rgba(255,255,255,.42)');q.addColorStop(.5,'rgba(255,255,255,.10)');q.addColorStop(1,'rgba(255,255,255,0)');g.clearRect(0,0,64,64);g.fillStyle=q;g.fillRect(0,0,64,64);}));
function makePolCar(k){const D=POLV[k],P=polParts(k),g=new THREE.Group(),ax=[],L=[],add=(G,m)=>{const q=new THREE.Mesh(G,m);g.add(q);return q;};add(P.body,P.mat);add(P.hg,headM);add(P.tg,tailM);add(P.dec,P.dm);if(P.lit)add(P.lit,P.lm);if(P.ex)add(P.ex,polPaint(0xffffff));
  for(const z of D.ax){const a=P.wh?new THREE.Mesh(P.wh,polPaint(0xffffff)):axle(D.r,D.wid/2-.075,.22);a.position.set(0,D.r,z);g.add(a);ax.push(a);}
  D.L.forEach(([x,y,z,r],i)=>{const m=add(P.lamp[i],new THREE.MeshBasicMaterial({color:0x10205a}));m.position.set(x,y,z);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:polHaloT(),color:0x4a80ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));h.position.set(x,y+(r||0)*.6,z-(r&&i&&!D.L[i][5]?.06:0));h.visible=false;g.add(h);L.push([m,h,D.L[i]]);});
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});if(P.pane){const p=add(P.pane,flPaneM);p.renderOrder=3;}
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(26,26),poolMat.clone());glow.material.color.setHex(D.glow);glow.rotation.x=-Math.PI/2;glow.position.y=.14;glow.renderOrder=2;glow.visible=false;g.add(glow);const hp=new THREE.Mesh(hpG,hpMat);hp.position.z=-D.len/2;hp.renderOrder=2;g.add(hp);
  plateOn(g,{pl:P.pl},{nv:k==='aldmoor'?0:k==='norvale'?1:2+LANDX.indexOf(LANDS[k]),on:true});return{g,ax,L,glow,hp,D};}
/* the lamps: a bar flickers in two halves, a beacon goes round, and its light goes round with it */
const _polA=new THREE.Color(0x10205a),_polB=new THREE.Color(0x6a9aff);
function polFlash(q,on,t){const n=FX.night.value;let best=0,ang=null;for(const[m,h,[,,,r,ph,spin]]of q.L){const a=(t*1.5+ph)%1,b=!on?0:spin?Math.pow(.5+.5*Math.cos(a*6.28319),2):(t*2.6+ph)%1<.42&&(t*13)%1<.6?1:0;m.material.color.copy(_polA).lerp(_polB,b);h.visible=b>.08;if(h.visible){h.scale.setScalar((r?.55+r*5:.62)*(1+n*.8));h.material.opacity=b*(.35+.55*n);}if(spin&&!ph)ang=a*6.28319;best=Math.max(best,b);}
  q.glow.visible=!!on;if(!on)return;q.glow.material.opacity=ang===null?(.10+n*.55)*((t*2.6)%.5<.22?1:.15):(.07+n*.42);if(ang!==null)q.glow.position.set(Math.sin(ang)*5.5,.14,Math.cos(ang)*5.5);}

/* ================= parked ================= */
/* One each side of every border post, nose to nose across the line, and one near the town hall. Scenery: nobody's in them, they never move and never look
   up. Built when you come near, and only drawn from POLFAR metres in. They're solid. A post on a slope gets a walled shelf to stand its car on */
const POLPARK=[],POLFAR=420;
function polPark(k,x,z,yaw,o){o=o||{};const D=POLV[k];soon({x,z,r:700,must:150},function*(){if(!_polG[k]){polParts(k);yield;}const q=makePolCar(k),g=q.g,white=polPaint(0xffffff),dull=k==='aldmoor'?wheelMat:white;g.remove(q.glow,q.hp);for(const[,h]of q.L)g.remove(h);g.traverse(m=>{if(m.isMesh&&(m.material===headM||m.material===tailM))m.material=dull;if(m.isMesh)m.castShadow=GFX.q>=2&&m.material!==flPaneM;});
  const c=Math.cos(yaw),s=Math.sin(yaw),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];let y;
  if(o.y!==undefined){y=o.y;const b=new GB(),W=1.95,L=3.5,ST=0x9a9184;let lo=y;for(const u of[-W,0,W])for(const v of[-L,0,L])lo=Math.min(lo,groundH(...at(u,v)));b.at(x,0,z,yaw);b.box(-W,lo-1,-L,W,y,L,ST);for(const e of[-1,1]){b.box(e*W-(e>0?.28:0),y,-L,e*W+(e>0?0:.28),y+.32,L,0xb0a798);b.box(-W,y,e*L-(e>0?.28:0),W,y+.32,e*L+(e>0?0:.28),0xb0a798);}
    for(let h=y-.7,j=0;h>lo;h-=.7,j++)for(const e of[-1,1]){b.box(e*(W+.015)-.02,h,-L,e*(W+.015)+.02,h+.05,L,0x7d7568);b.box(-W,h,e*(L+.015)-.02,W,h+.05,e*(L+.015)+.02,0x7d7568);}const m=new THREE.Mesh(b.build(),furnMat);m.castShadow=m.receiveShadow=true;scene.add(m);POLPARK.push({g:m,x,z});addRect(x,z,W,L,yaw);g.rotation.set(0,yaw,0);}
  else{/* sits as the ground does under its wheels */const h=(u,v)=>surfaceH(...at(u,v),o.near),w=D.wid/2-.15,F=(h(-w,D.ax[0])+h(w,D.ax[0]))/2,B=(h(-w,D.ax[1])+h(w,D.ax[1]))/2,R=(h(w,D.ax[0])+h(w,D.ax[1]))/2,l=(h(-w,D.ax[0])+h(-w,D.ax[1]))/2;y=(F+B)/2;g.rotation.order='YXZ';g.rotation.set(Math.atan2(F-B,D.wb),yaw,Math.atan2(R-l,w*2));addRect(x,z,D.wid/2+.03,D.len/2+.05,yaw);}
  g.position.set(x,y,z);scene.add(g);POLPARK.push({g,x,z,k});g.updateMatrixWorld(true);});}
let _polPT=0;function polParkTick(){const c=camera.matrixWorld.elements,q=POLPARK[_polPT=(_polPT+1)%Math.max(1,POLPARK.length)];if(q)q.g.visible=Math.hypot(q.x-c[12],q.z-c[14])<POLFAR/(1-.6*zoomF);}
/* beside the long road there's nowhere flat: there they have a bay of their own, level with the road, with its mouth open to it and the field wall going round behind.
   POLBAY: {r, s (along it), e (side), pts}; js/alland.js leaves its wall out in front of one */
const POLBAY=[],PBL=11,PBW=5.9,pbOut=q=>PBW*smooth(PBL,PBL-5.5,Math.abs(q));
function polBay(r,s,e){const B={r,s,e,pts:[]};for(let q=-PBL;q<=PBL;q+=1){const p=roadAlong(r,s+q);B.pts.push({...p,q});}B.x=B.pts[PBL].x;B.z=B.pts[PBL].z;POLBAY.push(B);
  soon({x:B.x,z:B.z,r:700,must:150},()=>{const g=new GB(),X=B.x,Z=B.z,nv=Z<NV_Z&&X<ALB.x0,ST=nv?0x77777c:0x8d8574,TOP=nv?0xe4e9f2:0xa79d89,at=(p,o,y)=>[p.x-p.tz*e*(r.half+o)-X,p.y+y,p.z+p.tx*e*(r.half+o)-Z],quad=(a,b,c,d,k)=>e>0?g.quad(a,b,c,d,k):g.quad(b,a,d,c,k);
    for(let i=1;i<B.pts.length;i++){const a=B.pts[i-1],b=B.pts[i],oa=pbOut(a.q),ob=pbOut(b.q),n=4,I=-.35;for(let j=0;j<n;j++){const u=j/n,w=(j+1)/n,c=[0x67676a,0x6d6d6f,0x626266][(i*7+j*3)%3];quad(at(a,I+(oa-I)*u,.03),at(b,I+(ob-I)*u,.03),at(b,I+(ob-I)*w,.03),at(a,I+(oa-I)*w,.03),c);}
      if(Math.max(oa,ob)<.8)continue;/* the wall round the back, and what holds it up */const h=.72;quad(at(a,oa,-.1),at(b,ob,-.1),at(b,ob,h),at(a,oa,h),ST);quad(at(a,oa,h),at(b,ob,h),at(b,ob+.42,h),at(a,oa+.42,h),TOP);quad(at(b,ob+.42,-6),at(a,oa+.42,-6),at(a,oa+.42,h),at(b,ob+.42,h),ST);
      const A=at(a,oa+.2,0),C=at(b,ob+.2,0);addRect((A[0]+C[0])/2+X,(A[2]+C[2])/2+Z,.22,Math.hypot(C[0]-A[0],C[2]-A[2])/2+.1,Math.atan2(C[0]-A[0],C[2]-A[2]),a.y-2,a.y+3);}
    const M=furnMat.clone();M.side=THREE.DoubleSide;const m=new THREE.Mesh(g.build(),M);m.position.set(X,0,Z);m.receiveShadow=true;scene.add(m);POLPARK.push({g:m,x:X,z:Z});});return B;}
{const f=surfaceH;surfaceH=function(x,z,y){const h=f(x,z,y);for(const B of POLBAY){const dx=x-B.x,dz=z-B.z;if(dx*dx+dz*dz>260)continue;let p=null,d=1e9;for(const q of B.pts){const l=(q.x-x)**2+(q.z-z)**2;if(l<d){d=l;p=q;}}const o=((x-p.x)*-p.tz+(z-p.z)*p.tx)*B.e-B.r.half;if(o>-.3&&o<pbOut(p.q)+.3&&(y===undefined||y>p.y-3))return Math.max(h,p.y+.03);}return h;};}
for(const p of POSTS){const a=(p.from||'Aldmoor').toLowerCase(),b=p.to.toLowerCase(),out=Math.atan2(-p.tx,-p.tz),steep=b==='altanuur';if(!POLV[a]||!POLV[b])continue;
  for(const[k,lx,lz,yaw]of a==='norvale'&&steep?[[a,-p.H-4.2,-20,out],[b,p.H+4.2,20,out+Math.PI]]:steep?[[a,-p.H-4.2,-16,out],[b,p.H+4.2,20,out+Math.PI]]:[[a,-p.H-4.8,-13.5,out-.12],[b,p.H+4.6,20.5,out+Math.PI-.12]]){let[x,z]=p.W2(lx,lz),r=steep&&roadAt(...p.W2(0,lz),p.y),w=yaw;
    /* Norvale's is in a cutting for the first ninety metres of Altanuur, with nowhere to stand: that one waits where the rock stops */
    if(a==='norvale'&&k===b&&r){const s=lerp(r.r.pts[r.i-1].s,r.r.pts[r.i].s,r.t),d=r.tx*p.tx+r.tz*p.tz>0?1:-1,q=roadAlong(r.r,s+d*80),o=(p.H+4.2)*d;x=q.x+q.tz*o;z=q.z-q.tx*o;w=Math.atan2(q.tx*d,q.tz*d);}
    if(steep&&r){/* where along the road that is, and which side */let i=0,d=1e9;r.r.pts.forEach((q,j)=>{const l=Math.hypot(q.x-x,q.z-z);if(l<d){d=l;i=j;}});const q=r.r.pts[i],s0=q.s+(x-q.x)*q.tx+(z-q.z)*q.tz,e=(x-q.x)*-q.tz+(z-q.z)*q.tx>0?1:-1;polBay(r.r,s0,e);const c=roadAlong(r.r,s0),o=e*(r.r.half+3.3);polPark(k,c.x-c.tz*o,c.z+c.tx*o,w,{near:c.y+.5});}
    else polPark(k,x,z,w,{near:p.y+1});}}
for(const[k,x,z,yaw]of[['aldmoor',17020.5,-6967,1.571],['norvale',21333.7,-25061.1,.628],['dalmalio',38384.7,-7623.4,-3.10],['tortanya',-3392,-9086,3.142],['altanuur',37023.4,-26994,-1.358],['yunhai',66877,-28316,3.142]])polPark(k,x,z,yaw);
/* the one that comes after you: drawn ahead of time, with the country */
for(const k of POLN)if(k!=='aldmoor')soon({land:k},()=>{polParts(k);});
