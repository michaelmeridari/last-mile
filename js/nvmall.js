/* ---------- Varnholt Market Hall ----------
   One great timber roof over a stone floor: a fire and a tall spruce down the middle, shops either side, and a gallery with more
   of them up the stairs at the back. Local axes: the door is at +z, x runs to the right from outside. Posts stand at x 8 either
   side, the gallery floor is 4 m up. Every stretch has a mesh and lamps of its own, so no pixel counts every lamp.
   Downstairs: Firn & Fjell and Edge & Wedge on the left; Crumb & Cocoa, The Tidy Marmot (hair) and the Bank of Norvale on the right.
   Upstairs: Purl & Ply and Edel & Weiss on the left; Pixel Peak and Dome Sweet Dome on the right. */
const HALL={W:20,D:15,EV:7,SL:.42,PX:8,GY:4,z0:-4.6,z1:-11.8,jobs:[],hats:null};
const hallRoof=x=>HALL.EV+(HALL.W-Math.abs(x))*HALL.SL;
/* furniture for shops. All in the building's own space, turned by rot, facing +z before it's turned */
const NF={
  hang(b,x,y,z,rot,i){const J=JACKETS[i],K=new THREE.Color();b.at(x,y,z,rot);b.st(9);b.tube([0,.045,0],[0,.0,0],.006,.006,4,0x9ea3a8);b.st(0);const W=v=>lerp(.205,.180,v),nx=10,ny=12;for(const s of[-1,1])for(let j=0;j<ny;j++)for(let q=0;q<nx;q++){const v0=j/ny,v1=(j+1)/ny,u0=q/nx*2-1,u1=(q+1)/nx*2-1,Y=v=>-.02-v*.50,Z=u=>s*(.062*Math.sqrt(1-u*u*.92)),sh=(u,v)=>v<.01?-.055*u*u:0,um=(u0+u1)/2*.165,ym=.42-(v0+v1)/2*.45,A_=Math.asin(clamp((u0+u1)/2,-1,1));K.copy(ym<.012?J.hem||J.r:J.t(um,ym,-s*.12,s>0?A_:Math.PI-A_)||J.b);const A=[[u0*W(v1),Y(v1)+sh(u0,v1),Z(u0)],[u1*W(v1),Y(v1)+sh(u1,v1),Z(u1)],[u1*W(v0),Y(v0)+sh(u1,v0),Z(u1)],[u0*W(v0),Y(v0)+sh(u0,v0),Z(u0)]];s>0?b.quad(...A,K):b.quad(A[1],A[0],A[3],A[2],K);}
    for(const s of[-1,1])for(let k=0;k<6;k++){const t0=k/6,t1=(k+1)/6,p=t=>[s*(.20+.045*Math.sin(t*2)),-.075-t*.52,.0];K.copy(J.s((t0+t1)/2*.54,.05,0,.6)||J.b);if(k===5)K.copy(J.r);b.tube(p(t0),p(t1),lerp(.054,.044,t0),lerp(.054,.044,t1),7,K);}
    const c=J.fur||J.flc;b.tube([0,-.045,0],[0,.016,0],c?.095:.078,c?.080:.064,10,c?stC(.86,.80,.68):J.c[0]);lcHang(b,J);b.m=null;},
  rail(b,x,z,w,rot,list,rn){const c=Math.cos(rot),s=Math.sin(rot),P2=u=>[x+c*u,z-s*u],a=P2(-w/2),d=P2(w/2);b.st(7);b.tube([a[0],1.66,a[1]],[d[0],1.66,d[1]],.028,.028,7,0x6a4529);for(const q of[a,d]){b.tube([q[0],0,q[1]],[q[0],1.72,q[1]],.035,.03,7,0x5a3822);b.box(q[0]-.24,0,q[1]-.24,q[0]+.24,.05,q[1]+.24,0x5a3822);}
    list.forEach((i,k)=>{const p=P2(lerp(-w/2+.16,w/2-.16,list.length>1?k/(list.length-1):.5));NF.hang(b,p[0],1.60,p[1],rot+Math.PI/2+(rn()-.5)*.10,i);});b.shade(x,z,Math.abs(c)*w+.8,Math.abs(s)*w+.8,.55);b.solid(x,z,Math.abs(c)*w/2+.22,Math.abs(s)*w/2+.22);},
  till(b,x,y,z,rot){b.at(x,y,z,rot).st(0);b.box(-.05,0,.02,.05,.14,.08,0x202226);b.box(-.27,.12,.02,.27,.46,.06,0x202226);b.st(6);b.box(-.25,.14,.0,.25,.44,.02,0x6fb0c8);b.m=null;},
  mirror(b,x,z,rot,w,h,y){b.at(x,y||.25,z,rot).st(7);b.box(-w/2-.09,-.09,0,w/2+.09,h+.09,.05,0x5a3822,true);b.st(6);const a=new THREE.Color(0xa9bcc4),d=new THREE.Color(0xdce8ea);for(let k=0;k<6;k++){const y0=h*k/6,y1=h*(k+1)/6;b.quad([-w/2,y0,.052],[w/2,y0,.052],[w/2,y1,.052],[-w/2,y1,.052],a.clone().lerp(d,k/5));}for(const q of[-.22,.12])b.quad([q*w,0,.054],[(q+.07)*w,0,.054],[(q+.27)*w,h,.054],[(q+.20)*w,h,.054],0xe8f2f4);b.m=null;},
  counter(b,x,z,rot,w,c,top,st){HF.at(b,x,z,rot);b.st(st||4);b.box(-w,0,-.38,w,1.02,.38,c);b.st(7);b.box(-w-.1,1.02,-.48,w+.1,1.09,.5,top||0x7c5232,true);b.st(0);b.box(-w,.02,.38,w,.12,.40,0x2a1c12);b.shade(0,.1,w*2+1,1.8,.6);HF.sol(b,-w-.1,w+.1,-.48,.5);HF.end(b);},
  shelves(b,x,z,rot,w,h,n,c,fill){HF.at(b,x,z,rot);b.st(7);b.box(-w,0,0,w,h,.03,0x4a2f1f);for(const s of[-w,w-.05])b.box(s,0,0,s+.05,h,.42,c,true);for(let k=0;k<n;k++){const y=.10+k*(h-.14)/n;b.st(7);b.box(-w,y-.035,0,w,y,.42,c,true);b.st(0);if(fill)fill(y,(h-.14)/n-.06,k);}b.st(7);b.box(-w-.05,h,0,w+.05,h+.05,.46,c,true);b.shade(0,.2,w*2+.4,1.2,.5);HF.sol(b,-w,w,0,.44);HF.end(b);},
  table(b,x,z,rot,w,d,y,c){HF.at(b,x,z,rot);b.st(7);b.box(-w,y-.06,-d,w,y,d,c||0x8a5f3a,true);for(const q of[-w+.08,w-.08])for(const k of[-d+.08,d-.08])b.box(q-.05,0,k-.05,q+.05,y-.06,k+.05,0x5a3822);b.shade(0,0,w*2+.8,d*2+.8,.5);HF.sol(b,-w,w,-d,d);HF.end(b);},
  bench(b,x,z,rot,w,c,open){HF.at(b,x,z,rot);b.st(7);b.box(-w,.40,-.2,w,.46,.22,c||0x8a5f3a,true);for(const q of[-w+.15,w-.15])b.box(q-.05,0,-.16,q+.05,.40,.18,0x5a3822);const n=Math.max(1,Math.round(w*2/.7));for(let i=0;i<n;i++)b.seat(-w+(i+.5)*2*w/n,0,Math.PI,.46,open===undefined?true:open);b.shade(0,0,w*2+.4,.9,.5);HF.sol(b,-w,w,-.2,.2);HF.end(b);},
  /* an iron and glass lantern on a chain */
  lantern(b,x,y,z,top,s){s=s||1;b.st(9);b.tube([x,y+.34*s,z],[x,top,z],.010,.010,4,0x22201e);b.tube([x,y+.24*s,z],[x,y+.36*s,z],.19*s,.03*s,6,0x26221e);b.tube([x,y-.18*s,z],[x,y-.13*s,z],.15*s,.15*s,6,0x26221e,true);for(let k=0;k<6;k++){const a=k/6*6.283;b.tube([x+Math.cos(a)*.145*s,y-.14*s,z+Math.sin(a)*.145*s],[x+Math.cos(a)*.18*s,y+.25*s,z+Math.sin(a)*.18*s],.010*s,.010*s,4,0x26221e);}b.st(6);b.tube([x,y-.13*s,z],[x,y+.23*s,z],.12*s,.155*s,6,0xffd89a);},
  /* a spruce with snow on it. n layers; lights and baubles if o.lit */
  spruce(b,x,y,z,h,r,o){o=o||{};const q=mulberry(Math.floor(h*77+x*13+z*7)),n=o.n||9,G=[0x24503a,0x2b5a40,0x1f4632],set=k=>b.st&&b.st(k);set(7);b.tube([x,y,z],[x,y+h*.2,z],r*.09,r*.08,8,0x5a3a26);set(0);
    for(let k=0;k<n;k++){const t=k/n,y0=y+h*(.10+.84*t),R=r*Math.pow(1-t,.85)+.05,H=h*(.24-.09*t),m=13;for(let i=0;i<m;i++){const a=(i+(k%2)*.5+q()*.3)/m*6.283,w=.30+.06*q(),l=R*(.86+.28*q()),T=[x,y0+H,z],d=[x+Math.cos(a)*l,y0-R*.18,z+Math.sin(a)*l],e=[x+Math.cos(a-w)*l*.72,y0+R*.02,z+Math.sin(a-w)*l*.72],f=[x+Math.cos(a+w)*l*.72,y0+R*.02,z+Math.sin(a+w)*l*.72],c=G[(i+k)%3];b.tri(d,e,T,c);b.tri(f,d,T,c);
        if(o.snow&&(i+k)%2===0){const u=p=>[lerp(p[0],T[0],.32),lerp(p[1],T[1],.32)+.05,lerp(p[2],T[2],.32)];b.tri([d[0],d[1]+.05,d[2]],u(e),u(f),0xd6deea);}
        if(o.lit){const s=.92,p=[lerp(x,d[0],s),d[1]+.02,lerp(z,d[2],s)];if((i+k)%3===0){const c=[0xb8242c,0xd8a83a,0xb8242c,0xe8e2d4][(i*5+k)%4],R2=.05+.018*q();b.geo(new THREE.SphereGeometry(R2,8,6),C=>C.set(c),new THREE.Matrix4().setPosition(p[0],p[1]-R2,p[2]));}else{set(6);b.cbox(p[0],p[1]+.02,p[2],.045,.045,.045,0xffe6a8,true);set(0);}}}}
    if(o.lit){set(6);const Y=y+h*1.0;for(let k=0;k<5;k++){const a=k/5*6.283,c=(k+.5)/5*6.283,e=(k-.5)/5*6.283,P2=(t,R)=>[x+Math.sin(t)*R,Y+.18+Math.cos(t)*R,z];for(const f of[1,-1]){const A=P2(a,.30),C=P2(c,.13),E=P2(e,.13),M=[x,Y+.18,z+f*.06];f>0?(b.tri(E,A,M,0xffd860),b.tri(A,C,M,0xffc83a)):(b.tri(A,E,M,0xffd860),b.tri(C,A,M,0xffc83a));}}set(0);}}
};
/* ---- who sells what ---- */
function hallBuy(name,cost,warm,done){return()=>{if(P.cash<cost){toast('Not enough cash');return;}P.cash-=cost;ledger(name,-cost);P.warm=Math.min(100,P.warm+warm);note('Bank','£'+cost+' · '+name);closeBoard();if(done)toast(done);};}
function cocoaMenu(){openMenu('Crumb & Cocoa',[
  {label:'Hot chocolate',sub:'Thick enough to stand a spoon in. Warms you right through',price:'£4',act:hallBuy('Hot chocolate',4,100)},
  {label:'Melted cheese roll',sub:'Norvale\'s answer to the bacon roll. A good answer',price:'£7',act:hallBuy('Melted cheese roll',7,100)},
  {label:'Apple strudel',sub:'Warm, with cream. Takes the edge off',price:'£5',act:hallBuy('Apple strudel',5,60)},
  {label:'Cinnamon knot',sub:'One each. Nobody has ever had one each',price:'£3',act:hallBuy('Cinnamon knot',3,35)},
  {label:'A box of chocolates',sub:'For somebody at home, you tell yourself',price:'£9',act:hallBuy('A box of chocolates',9,10,'You\'ve eaten the first layer already')}]);}
const chestnuts=()=>openMenu('Hot chestnuts',[{label:'A bag of chestnuts',sub:'Hot in your pockets, hot in your mouth',price:'£3',act:hallBuy('Bag of hot chestnuts',3,45,'Mind, they\'re hot')},{label:'Just warming my hands',sub:'Nobody minds',act:()=>{P.warm=Math.min(100,P.warm+6);closeBoard();}}]);

function*buildNvHall(){
  const{W,D,PX,GY,z0:SZ0,z1:SZ1}=HALL,s0=NVSITES.nvhall,B=nvBuilding('nvhall','Varnholt Market Hall'),g=B.g,rn=mulberry(2505),C=h=>new THREE.Color(h),IX=W-.35,IZ=D-.35,FX_=PX+.32,CH=3.66;
  B.stairs={x0:-1.7,x1:1.7,z0:SZ0,z1:SZ1,ya:.06,yb:GY+.06};
  const tim=0x6e4a2c,timD=0x4a2f1c,timL=0x8a6038,sn=0xb9c4d4,stone=0xa09684,maroon=0x7a2434;
  /* ---- 1. outside ---- */
  const e=new GB(true),seed=.37,tc=C(0x6b4529),gl=new GB(),far=new GB();
  /* front wall: strips between the edges of its holes */
  const holes=[[-2.4,2.4,-9,3.3]];for(const s of[-1,1])for(const[a,c,y0,y1]of[[9.2,13.2,.72,3.1],[14.4,18.6,.72,3.1],[10.4,12.6,5.0,6.7],[14.6,16.8,5.0,6.7]])holes.push([Math.min(s*a,s*c),Math.max(s*a,s*c),y0,y1]);
  const gy0=4.55,gTop=x=>hallRoof(x)-1.5,GX=7.2,xs=[...new Set([-W,W,-8,8,0,...holes.flatMap(h=>[h[0],h[1]]),...Array.from({length:9},(_,i)=>-GX+i*GX/4)])].sort((a,b)=>a-b);
  const frontWall=put=>{for(let i=1;i<xs.length;i++){const a=xs[i-1],c=xs[i],m=(a+c)/2;if(c-a<.01)continue;const H=holes.filter(h=>h[0]<m&&h[1]>m).map(h=>[h[2],h[3]]).sort((p,q)=>p[0]-q[0]);let y=-1.2;for(const[p,q]of H){if(p>y)put(a,c,y,y,p,p);y=q;}if(Math.abs(m)<GX){put(a,c,y,y,gy0,gy0);put(a,c,gTop(a),gTop(c),hallRoof(a),hallRoof(c));}else put(a,c,y,y,hallRoof(a),hallRoof(c));}};
  frontWall((a,c,ya,yc,Ya,Yc)=>{e.quad([a,ya,D],[c,yc,D],[c,Yc,D],[a,Ya,D],tc,[[a+W,Math.max(0,ya),10.9,seed],[c+W,Math.max(0,yc),10.9,seed],[c+W,Math.max(0,Yc),10.9,seed],[a+W,Math.max(0,Ya),10.9,seed]],[2*W,99]);});
  wallQ(e,-W,-D,-W,D,-1.2,HALL.EV+1.2,tc,10.7,seed);wallQ(e,W,D,W,-D,-1.2,HALL.EV+1.2,tc,10.7,seed);wallQ(e,W,-D,-W,-D,-1.2,HALL.EV+1.2,tc,10.4,seed);
  {const f=(u,v)=>[u,v,10.9,seed];e.tri([W,HALL.EV,-D],[-W,HALL.EV,-D],[0,hallRoof(0),-D],tc,[f(0,7),f(2*W,7),f(W,15.4)],[2*W,99]);}
  /* a base of big stones, corner posts, and a beam along the first floor */
  for(const s of[-1,1]){e.box(Math.min(s*W,s*(W+.18)),-1.4,-D-.18,Math.max(s*W,s*(W+.18)),.55,D+.18,0x8b857a,true);for(const z of[-D,D-.45])e.box(s>0?W-.4:-W-.12,0,z-.12,s>0?W+.12:-W+.4,HALL.EV,z+.57,timD);e.box(Math.min(s*2.4,s*W),-1.4,D-.1,Math.max(s*2.4,s*W),.55,D+.18,0x8b857a,true);e.box(Math.min(s*2.4,s*W),3.42,D,Math.max(s*2.4,s*W),3.72,D+.14,timD,true);}
  e.box(-W-.18,-1.4,-D-.2,W+.18,.55,-D+.1,0x8b857a,true);
  yield;
  /* frames, bars and glass */
  const pane=(a,c,y0,y1,n,zz)=>{const z=zz||D;for(const[p,q,r,t]of[[a-.1,a+.03,y0-.1,y1+.1],[c-.03,c+.1,y0-.1,y1+.1],[a,c,y0-.12,y0+.03],[a,c,y1-.03,y1+.12]])e.box(p,r,z-.28,q,t,z+.09,0xe6dfcc,true);for(let i=1;i<n;i++){const x=lerp(a,c,i/n);e.box(x-.03,y0,z-.2,x+.03,y1,z-.06,0xe6dfcc);}e.box(a,lerp(y0,y1,.72)-.025,z-.2,c,lerp(y0,y1,.72)+.025,z-.06,0xe6dfcc);
    gl.quad([a,y0,z-.13],[c,y0,z-.13],[c,y1,z-.13],[a,y1,z-.13],0xffffff);far.quad([a,y0,z-.11],[c,y0,z-.11],[c,y1,z-.11],[a,y1,z-.11],0xffffff);};
  for(const h of holes.slice(1))pane(h[0],h[1],h[2],h[3],h[2]>4?2:3);
  for(let i=0;i<8;i++){const a=-GX+i*GX/4,c=a+GX/4;for(const[G,z]of[[gl,D-.13],[far,D-.11]])G.quad([a,gy0,z],[c,gy0,z],[c,gTop(c),z],[a,gTop(a),z],0xffffff);}
  for(let i=0;i<=8;i++){const x=-GX+i*GX/4;e.box(x-.07,gy0-.1,D-.28,x+.07,gTop(x)+.05,D+.08,timL);}for(const y of[gy0,6.8,9.0])e.box(-Math.min(GX,W-(y+1.5-7)/.42),y-.08,D-.26,Math.min(GX,W-(y+1.5-7)/.42),y+.08,D+.07,timL,true);
  for(const s of[-1,1])e.tube([0,gTop(0),D-.08],[s*GX,gTop(GX),D-.08],.12,.12,5,timL);
  far.quad([-2.4,0,D-.2],[2.4,0,D-.2],[2.4,3.3,D-.2],[-2.4,3.3,D-.2],0xffffff);
  /* the roof: boards below, two feet of snow above, and a fringe of cut boards down the front edges */
  const X=W+1.7,yE=hallRoof(X),yR=hallRoof(0),zf=D+2.9,zb=-D-1.2,T=.55,sf=[[0,0,8,seed],[X,0,8,seed],[X,34,8,seed],[0,34,8,seed]],sC=new THREE.Color(.70,.745,.82);
  for(const s of[-1,1]){const q=(a,c,d,f,col,fa)=>s>0?e.quad(a,c,d,f,col,fa):e.quad(c,a,f,d,col,fa);
    q([s*X,yE+.12,zf],[s*X,yE+.12,zb],[0,yR+.12,zb],[0,yR+.12,zf],timD);e.quad(...(s>0?[[0,yR,zf],[0,yR,zb],[X,yE,zb],[X,yE,zf]]:[[0,yR,zb],[0,yR,zf],[-X,yE,zf],[-X,yE,zb]]),timD);
    q([s*(X-.3),yE+T,zf-.15],[s*(X-.3),yE+T,zb+.15],[0,yR+T+.08,zb+.15],[0,yR+T+.08,zf-.15],sC,sf);q([s*(X+.03),yE+.14,zf],[s*(X+.03),yE+.14,zb],[s*(X-.3),yE+T,zb+.15],[s*(X-.3),yE+T,zf-.15],sC);
    for(const[z,k]of[[zf,1],[zb,-1]]){const a=[s*X,yE-.22,z],c=[0,yR-.22,z],d=[0,yR+.16,z],f=[s*X,yE+.16,z],zz=z-k*.12,h1=[s*(X-.25),yE+T,zz],h2=[0,yR+T+.08,zz];s*k>0?(e.quad(a,f,d,c,0x7a4c2c),e.quad(f,h1,h2,d,sC)):(e.quad(f,a,c,d,0x7a4c2c),e.quad(h1,f,d,h2,sC));}
    for(let i=0;i<48;i++){const x0=X*i/48,x1=X*(i+1)/48,m=(x0+x1)/2,y=hallRoof(m)-.20;s>0?e.tri([x0,hallRoof(x0)-.2,zf+.01],[m,y-.42,zf+.01],[x1,hallRoof(x1)-.2,zf+.01],i%2?0xe6dfcc:maroon):e.tri([-x1,hallRoof(x1)-.2,zf+.01],[-m,y-.42,zf+.01],[-x0,hallRoof(x0)-.2,zf+.01],i%2?0xe6dfcc:maroon);}
    /* icicles along the eaves, brackets under the front, purlin ends */
    for(let i=0;i<46;i++){const z=lerp(zb+.4,zf-.4,(i+rn()*.6)/46),l=.18+.65*rn()*rn();e.tube([s*(X-.02),yE+.02,z],[s*(X-.02),yE-l,z],.045,.004,5,0xc8d8e6);}
    for(const x of[4.5,9.5,14.5,19]){e.box(s*x-.17,hallRoof(x)-.62,D-.1,s*x+.17,hallRoof(x)-.22,zf-.35,timD,true);e.tube([s*x,hallRoof(x)-2.0,D],[s*x,hallRoof(x)-.5,D+1.9],.10,.10,5,timD);}
    /* a snowy lean-to over the shop windows, on carved posts */
    const c0=s>0?3.5:-19.6,c1=s>0?19.6:-3.5;e.quad([c0,3.12,D+2.1],[c1,3.12,D+2.1],[c1,3.82,D],[c0,3.82,D],sC,[[0,0,8,seed],[16,0,8,seed],[16,2,8,seed],[0,2,8,seed]]);e.quad([c1,2.96,D+2.1],[c0,2.96,D+2.1],[c0,3.62,D],[c1,3.62,D],timL);e.quad([c0,2.94,D+2.12],[c1,2.94,D+2.12],[c1,3.14,D+2.12],[c0,3.14,D+2.12],0x7a4c2c);for(const z of[c0,c1])for(const f of[1,-1]){const a=[z,2.96,D+2.1],b=[z,3.1,D+2.1],c=[z,3.82,D],d=[z,3.62,D];f>0?e.quad(a,d,c,b,0x7a4c2c):e.quad(a,b,c,d,0x7a4c2c);}
    for(let i=0;i<26;i++){const x=lerp(c0+.2,c1-.2,(i+rn()*.6)/26),l=.08+.34*rn()*rn();e.tube([x,2.95,D+2.1],[x,2.95-l,D+2.1],.03,.003,4,0xc8d8e6);}
    for(const x of[4.0,8.0,13.8,19.2]){e.box(s*x-.09,0,D+1.86,s*x+.09,2.98,D+2.04,timD);e.tube([s*x,2.3,D+1.95],[s*x+(x>19?-1:1)*s*.6,2.95,D+1.95],.05,.05,5,timD);}}
  yield;
  /* the way in: a stone arch with two great doors standing open */
  for(const s of[-1,1]){e.box(s*2.4-(s>0?0:.55),-1,D-.33,s*2.4+(s>0?.55:0),3.35,D+.42,0xb4ab9a);for(let k=0;k<7;k++)e.box(s*2.4-(s>0?.03:.62),k*.48,D-.36,s*2.4+(s>0?.62:.03),k*.48+.44,D+.46,k%2?0xbdb4a2:0xa89f8e);
    {const x=s*2.42,L=[];e.at(x,0,D+.42,s>0?-1.25:1.25+Math.PI);for(let k=0;k<6;k++)e.box(.05+k*.38,.05,-.05,.05+k*.38+.36,3.15,.05,k%2?0x7a4c2c:0x6e4326);for(const y of[.5,1.6,2.7]){e.box(.05,y,-.075,2.3,y+.14,.075,0x24201c,true);}for(const f of[-1,1])e.tube([1.98,1.45,f*.07],[1.98,1.15,f*.10],.02,.02,6,0xc9a45a);e.m=null;}}
  e.box(-3.0,3.3,D-.36,3.0,3.75,D+.42,0xb4ab9a,true);e.box(-.3,3.2,D-.38,.3,3.85,D+.5,0xc4bba8,true);
  e.box(-2.4,-1,D-.4,2.4,.06,D+.9,0x8b857a,true);
  /* the clock turret, astride the ridge */
  {const z=3,y=yR-.2;e.box(-1.7,y-1.2,z-1.7,1.7,y+2.2,z+1.7,0x6b4529);for(let k=0;k<8;k++)for(const s of[-1,1])e.box(-1.68+k*.42,y-1,z+s*1.7-.02,-1.66+k*.42,y+2.2,z+s*1.7+.02,timD);e.box(-1.95,y+2.2,z-1.95,1.95,y+2.42,z+1.95,0xe6dfcc,true);for(const a of[-1.35,1.35])for(const c of[-1.35,1.35])e.box(a-.13,y+2.4,z+c-.13,a+.13,y+4.0,z+c+.13,timD);e.box(-1.5,y+2.42,z-1.5,1.5,y+2.9,z+1.5,maroon);
    e.tube([0,y+2.95,z],[0,y+3.5,z],.42,.20,12,0xc99a3a);e.tube([0,y+3.5,z],[0,y+3.95,z],.05,.05,5,0x3a2a1c);const R=2.35,p=[[-R,z+R],[R,z+R],[R,z-R],[-R,z-R]];for(let i=0;i<4;i++){const a=p[i],c=p[(i+1)%4];e.tri([a[0],y+3.95,a[1]],[c[0],y+3.95,c[1]],[0,y+7.6,z],sC);e.quad([c[0],y+3.93,c[1]],[a[0],y+3.93,a[1]],[a[0]*.1,y+4,z+(a[1]-z)*.1],[c[0]*.1,y+4,z+(c[1]-z)*.1],timD);}
    e.tube([0,y+7.4,z],[0,y+9.0,z],.05,.03,6,0xc9a45a);e.geo(new THREE.SphereGeometry(.20,10,8),K=>K.set(0xe0b850),new THREE.Matrix4().setPosition(0,y+7.75,z));e.quad([0,y+8.45,z],[.85,y+8.45,z],[.85,y+8.95,z],[0,y+8.95,z],maroon);e.quad([.85,y+8.45,z],[0,y+8.45,z],[0,y+8.95,z],[.85,y+8.95,z],maroon);
    const face=canTex(256,256,(c,w,h)=>{c.fillStyle='#5b1a26';c.fillRect(0,0,w,h);c.fillStyle='#f4ecd8';c.beginPath();c.arc(128,128,112,0,7);c.fill();c.strokeStyle='#c9a45a';c.lineWidth=9;c.stroke();c.fillStyle='#3a1a1e';c.font='700 30px Georgia, serif';c.textAlign='center';c.textBaseline='middle';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{const a=i/12*6.283;c.fillText(t,128+Math.sin(a)*86,128-Math.cos(a)*86);});}),fm=new THREE.MeshLambertMaterial({map:face,emissive:0xffffff,emissiveMap:face,emissiveIntensity:.35});B.hands=[];
    const hm=new THREE.MeshBasicMaterial({color:0x2a1418});for(const s of[1,-1]){const G=new THREE.Group();G.position.set(0,y+.85,z+s*1.73);G.rotation.y=s>0?0:Math.PI;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.3),fm);G.add(m);const H=[[.09,.62],[.06,.92]].map(([w,l])=>{const q=new THREE.BoxGeometry(w,l,.02);q.translate(0,l/2-.12,.03);const k=new THREE.Mesh(q,hm);G.add(k);return k;});B.hands.push(H);g.add(G);}}
  /* the forecourt: flagstones, spruces with lights on, benches and lamps */
  const F1=D+s0.gap-.2,out=[];e.box(-W,-.6,D-.1,W,.045,F1,0x8f897d,true);for(let x=-W+1.6;x<W;x+=1.6)e.box(x-.015,.045,D+.2,x+.015,.048,F1,0x767064);for(let z=D+1.2;z<F1;z+=1.2)e.box(-W,.045,z-.015,W,.048,z+.015,0x767064);
  for(const s of[-1,1]){const x=s*3.15,z=D+3.1;e.box(x-.42,0,z-.42,x+.42,.62,z+.42,0x6a4529);out.push([x-.5,x+.5,z-.5,z+.5]);NF.spruce(e,x,.5,z,2.7,.85,{n:7,snow:1});for(const X0 of[10.9,16.4]){const x=s*X0,z=D+3.3;e.box(x-.95,.40,z-.24,x+.95,.47,z+.22,0x7a4c2c,true);e.box(x-.95,.62,z-.28,x+.95,.95,z-.22,0x7a4c2c,true);for(const q of[-.8,.8])e.box(x+q-.05,0,z-.26,x+q+.05,.62,z+.2,timD);for(const q of[-.45,.45])e.seat(x+q,z,Math.PI,.47);out.push([x-.95,x+.95,z-.3,z+.24]);}for(const x of[4.0,8.0,13.8,19.2])out.push([s*x-.1,s*x+.1,D+1.85,D+2.05]);}
  yield;
  const em=new THREE.Mesh(e.build(),blockMat);em.castShadow=em.receiveShadow=true;g.add(em);B.ext=em;
  yield;
  /* lamps that come on after dark, and the light on the snow */
  {const q=new GB();for(const s of[-1,1]){for(const x of[4.0,8.0,13.8,19.2])q.cbox(s*x,2.55,D+2.16,.16,.26,.16,0xffffff,true);for(let i=0;i<44;i++){const x=X*(i+.5)/44;q.cbox(s*x,hallRoof(x)-.72+.10*Math.sin(i*1.5),zf+.02,.07,.09,.07,0xffffff,true);}{const x=s*3.15,z=D+3.1;for(let k=0;k<26;k++){const t=k/26,a=k*2.4,r=.80*(1-t)+.05;q.cbox(x+Math.cos(a)*r,.95+t*2.1,z+Math.sin(a)*r,.05,.05,.05,0xffffff,true);}}}g.add(new THREE.Mesh(q.build(),lampHeadMat));
   for(const x of[-13,0,13]){const m=new THREE.Mesh(new THREE.PlaneGeometry(16,10),poolMat);m.rotation.x=-Math.PI/2;m.position.set(x,.1,D+3.4);m.renderOrder=2;g.add(m);POOLS.add(m);}}
  const lit=t=>new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.42}),sign=(t,w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),lit(t));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m;};
  sign(nvPaint('Varnholt Market Hall','Open every day. Wipe your feet, mind the dog','#5b1a26','#f0d060',6.9,.98,'#c9a45a'),6.9,.98,0,4.10,D+.56);
  for(const[s,t,sub,c]of[[-1,'Firn & Fjell','Proper cold weather clothes','#1f3f46'],[1,'Crumb & Cocoa','Bread, chocolate, a sit down','#6a3420']])sign(nvPaint(t,sub,c,'#f4e6c4',5.2,.78),5.2,.78,s*13.8,4.32,D+.05);
  const farM=new THREE.Mesh(far.build(),hGlow);g.add(farM);

  yield;
  /* ---- 2. inside: levels, with a mesh for each stretch ---- */
  const LV=(y,ch)=>{const L={y,ch,g:new THREE.Group(),inner:new THREE.Group(),rects:[],wins:[],nv:[],areas:[]};L.g.position.y=y;L.g.add(L.inner);g.add(L.g);B.levels.push(L);return L;},L0=LV(.06,CH),L1=LV(GY+.06,3);
  L0.glass=new THREE.Mesh(gl.build(),paneMat);L0.glass.renderOrder=3;g.add(L0.glass);L0.far=farM;
  const ig=[new GB(),new GB()];let b=null,L=null,li=0;
  const part=function*(l,lamps,win,ch,fn,amb){li=l;L=B.levels[l];b=new Room();yield*fn();yield;nvRoom(b,homeMat({ch,lamps,win,amb:amb||0x8e8370,lamp:0xffdcae}),L.inner);L.rects.push(...b.solids);};
  const box=(a,c,y0,y1,z0,z1,col,o)=>b.box(Math.min(a,c),y0,Math.min(z0,z1),Math.max(a,c),y1,Math.max(z0,z1),col,o);
  const flat=(x0,x1,z0,z1,y,st,c,dn)=>{b.st(st);dn?b.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c):b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],c);};
  /* one face of an inside wall: panelling to a metre, then paint. hs: holes [a,b,y0,y1] */
  const wall=(ax,at,s,a,c,h,o,hs)=>{for(const[u0,u1,y0,y1]of hCut(a,c,0,h,(hs||[]).map(([a,b,y0,y1])=>({a,b,y0,y1})))){const d=o.dh||1.0;if(y0<d){b.st(o.d[0]);hFace(b,ax,at,s,u0,u1,y0,Math.min(y1,d),o.d[1]);}if(y1>d){b.st(o.w[0]);hFace(b,ax,at,s,u0,u1,Math.max(y0,d),y1,o.w[1]);}}b.st(7);if(!hs)hBox(b,ax,at,at+s*.03,a,c,d_(o),d_(o)+.06,o.t||0x5a3822);},d_=o=>o.dh||1.0;
  const pic=(t,w,h,x,y,z,ry)=>picMesh(L.inner,t,w,h,x,y,z,ry);
  /* a shopfront along x=at, facing the middle: low panels, glass, a painted board, and a way in from o0 to o1 */
  const front=(sd,z0,z1,o0,o1,col,name,sub,fg,h)=>{const at=sd*(li?11.2:FX_),H=h||CH,R=(u0,u1,y0,y1,t,c,k)=>{b.st(k===undefined?7:k);b.box(at-t,y0,u0,at+t,y1,u1,c,true);},G=ig[li];
    for(const[u0,u1]of[[z0,o0],[o1,z1]]){if(u1-u0<.05)continue;R(u0,u1,0,.62,.08,col,0);R(u0,u1,.62,.70,.13,timL);const n=Math.max(1,Math.round((u1-u0)/1.3));for(let k=0;k<=n;k++)R(lerp(u0,u1,k/n)-.05,lerp(u0,u1,k/n)+.05,.62,2.62,.07,col,0);R(u0,u1,2.12,2.17,.04,col,0);G.quad([at,.70,u1],[at,.70,u0],[at,2.6,u0],[at,2.6,u1],0xffffff);L.rects.push([at-.1,at+.1,u0,u1]);}
    R(z0,z1,2.60,2.70,.16,timL);R(z0,z1,2.70,H-.01,.10,col,0);R(z0,z1,H-.06,H,.16,timL);for(const u of[o0,o1])R(u-.08,u+.08,0,2.65,.11,timL);
    const w=Math.min(4.6,z1-z0-.6),m=(o0+o1)/2,zc=clamp(m,z0+w/2+.2,z1-w/2-.2);pic(nvPaint(name,sub,'#'+C(col).getHexString(),fg||'#f4e6c4',w,.74),w,.74,at-sd*.115,(2.70+H)/2,zc,sd>0?-Math.PI/2:Math.PI/2);};
  const who=(o,s)=>{if(s)o.stay=1;b.people.push(look(rn,o));if(s)b.solid(o.x,o.z,.17,.17);};
  const lamp=(x,y,z,top,s)=>NF.lantern(b,x,y,z,top,s);

  yield;
  /* ---- the middle ---- */
  yield*part(0,[[0,2.2,6.2,1.9],[0,5.2,6.2,1.5],[0,5.4,-1,1.3],[-5.4,5,10.4,1.4],[5.4,5,10.4,1.4],[-5.4,5,2,1.3],[5.4,5,2,1.3],[-5.4,5,-6.4,1.3],[5.4,5,-6.4,1.3],[0,5,-12.6,1.3]],[[0,7.2,13.8,1.25],[-3.6,6.4,13.6,1.2],[3.6,6.4,13.6,1.2],[0,1.7,13.4,.9]],16,function*(){
    flat(-PX-.3,PX+.3,-IZ,IZ,.03,2,0xb0a591);
    yield;
    /* a border and a big star let into the floor under the tree */
    b.st(2);for(const s of[-1,1])box(s*7.0,s*7.25,.031,.034,-IZ+.6,IZ-.6,0x7a4a40,true);b.st(0);
    yield;
    /* the inside of the front wall */
    b.st(10);frontWall((a,c,ya,yc,Ya,Yc)=>{if(Math.abs((a+c)/2)>PX+.4)return;const z=D-.35,Q=(p,q,P_,Q_,st,col)=>{if(P_<=p&&Q_<=q)return;b.st(st);b.quad([c,q,z],[a,p,z],[a,P_,z],[c,Q_,z],col);};const lo=v=>Math.max(0,v),k=3.75;if(ya<k)Q(lo(ya),lo(yc),Math.min(Ya,k),Math.min(Yc,k),10,stone);if(Ya>k)Q(Math.max(ya,k),Math.max(yc,k),Ya,Yc,4,tim);});
    for(let i=0;i<=8;i++){const x=-GX+i*GX/4;b.st(7);b.box(x-.08,gy0-.1,D-.42,x+.08,gTop(x)+.05,D-.26,timL);}b.box(-GX,gy0-.14,D-.46,GX,gy0+.06,D-.26,timL,true);
    yield;
    /* back wall, stone below and boards above, up into the roof */
    b.st(10);b.quad([-PX-.3,0,-IZ],[PX+.3,0,-IZ],[PX+.3,GY,-IZ],[-PX-.3,GY,-IZ],stone);
    b.st(4);b.quad([-W,GY,-IZ+.01],[W,GY,-IZ+.01],[W,HALL.EV,-IZ+.01],[-W,HALL.EV,-IZ+.01],tim);b.tri([-W,HALL.EV,-IZ+.01],[W,HALL.EV,-IZ+.01],[0,yR,-IZ+.01],tim);
    b.st(4);for(const s of[-1,1]){const a=[s*PX,3.75,D-.36],c=[s*W,3.75,D-.36],d=[s*W,HALL.EV,D-.36],f=[s*PX,hallRoof(PX),D-.36];}
    yield;
    /* boards under the roof, purlins, and seven trusses on posts */
    b.st(4);for(const s of[-1,1])for(let k=0;k<6;k++){const x0=W*k/6,x1=W*(k+1)/6,c=C(tim).multiplyScalar(k%2?.92:1);const q=[[s*x0,hallRoof(x0)-.12,-IZ],[s*x0,hallRoof(x0)-.12,IZ],[s*x1,hallRoof(x1)-.12,IZ],[s*x1,hallRoof(x1)-.12,-IZ]];s>0?b.quad(q[3],q[2],q[1],q[0],c):b.quad(...q,c);}
    b.st(7);for(const s of[-1,1])for(const x of[4,11.5,16])b.box(s*x-.13,hallRoof(x)-.50,-IZ,s*x+.13,hallRoof(x)-.16,IZ,timD,true);b.box(-.16,yR-.62,-IZ,.16,yR-.2,IZ,timD,true);
    const Z=[-14.3,-9.6,-4.8,0,4.8,9.6,14.3];for(const z of Z){const T1=(a,c,r)=>b.tube([a[0],a[1],z],[c[0],c[1],z],r*1.25,r*1.25,4,timD);
      for(const s of[-1,1]){const x=s*PX;b.st(7);b.box(x-.19,.0,z-.19,x+.19,hallRoof(PX)-.1,z+.19,tim);b.st(10);b.box(x-.30,0,z-.30,x+.30,.55,z+.30,stone,true);b.st(7);b.box(x-.25,2.95,z-.25,x+.25,3.15,z+.25,timD,true);T1([x,7.4],[x-s*1.9,9.2],.13);T1([s*W*.99,hallRoof(W)-.25],[0,yR-.35],.17);T1([x,7.6],[x+s*3.4,hallRoof(11.4)-.4],.12);T1([s*.1,9.5],[s*5.2,hallRoof(5.2)-.35],.13);b.solid(x,z,.24,.24);}
      b.box(-PX,9.0,z-.17,PX,9.42,z+.17,timD,true);b.box(-.17,9.42,z-.15,.17,yR-.3,z+.15,timD);b.box(-.26,8.7,z-.24,.26,9.0,z+.24,maroon,true);}
    yield;
    /* the edge of the gallery: a carved and painted beam */
    for(const s of[-1,1]){b.st(7);box(s*(PX-.16),s*(PX+.34),CH-.02,GY+.09,-IZ,IZ,timL,true);b.st(0);for(let z=-14;z<14.4;z+=.8){const c=[maroon,0x2f5a4a,0xc99a3a][Math.round((z+14)/.8)%3];for(let k=0;k<5;k++){const a=k/5*6.283;b.quad([s*(PX-.165),3.86+Math.cos(a)*.10-.045,z+Math.sin(a)*.10-s*.045],[s*(PX-.165),3.86+Math.cos(a)*.10-.045,z+Math.sin(a)*.10+s*.045],[s*(PX-.165),3.86+Math.cos(a)*.10+.045,z+Math.sin(a)*.10+s*.045],[s*(PX-.165),3.86+Math.cos(a)*.10+.045,z+Math.sin(a)*.10-s*.045],c);}}}
    b.st(7);box(-PX,PX,CH-.02,GY+.09,SZ1-.0,SZ1-.3,timL,true);flat(-PX,PX,-IZ,SZ1-.3,CH,4,tim,true);
    yield;
    /* the stairs: wide, stone at the bottom and oak all the way up */
    {const S=B.stairs,n=22,rise=GY;for(let i=0;i<n;i++){const z0=lerp(S.z0,S.z1,i/n),z1=lerp(S.z0,S.z1,(i+1)/n),y=rise*(i+1)/n;b.st(7);b.box(S.x0,y-.05,z1,S.x1,y+.012,z0+.03,i<2?0x9a8f7e:0x8a6242,true);b.box(S.x0,0,z0-.02,S.x1,y-.05,z0,0x5f4028);b.st(3);b.box(S.x0+.5,y+.012,z1,S.x1-.5,y+.024,z0+.035,maroon,true);b.box(S.x0+.5,y-rise/n+.012,z0-.022,S.x1-.5,y-.0,z0+.012,maroon);}
     for(const s of[-1,1]){const x=s*1.78;b.st(4);b.quad(...(s>0?[[x,0,S.z0],[x,0,S.z1],[x,rise,S.z1],[x,.05,S.z0]]:[[x,0,S.z1],[x,0,S.z0],[x,.05,S.z0],[x,rise,S.z1]]),tim);b.st(7);b.tube([x,1.02,S.z0],[x,rise+1.0,S.z1],.06,.06,8,timD);b.box(x-.12,0,S.z0-.02,x+.12,1.25,S.z0+.22,timD);b.ball(x,1.38,S.z0+.10,.14,0xc99a3a);for(let i=1;i<20;i++){const t=i/20,z=lerp(S.z0,S.z1,t);b.box(x-.02,rise*t,z-.055,x+.02,rise*t+1.0,z+.055,i%2?timL:maroon);}L.rects.push([x-.12,x+.12,S.z1,S.z0+.2]);}
     L.rects.push([-1.9,1.9,S.z1-.1,S.z1]);b.st(4);b.quad([1.78,0,S.z1],[-1.78,0,S.z1],[-1.78,rise-.35,S.z1],[1.78,rise-.35,S.z1],tim);}
    yield;
    /* the fire: a round stone hearth, a copper hood on chains, and a ring of benches */
    {const z=6.2;b.st(10);b.tube([0,0,z],[0,.46,z],1.42,1.36,24,0x8f8676);b.tube([0,.46,z],[0,.54,z],1.5,1.5,24,0x6f6a62,true);b.st(0);b.tube([0,.545,z],[0,.55,z],1.12,1.12,20,0x1d1815,true);b.st(7);for(let k=0;k<7;k++){const a=k*.9;b.tube([Math.cos(a)*.75,.60,z+Math.sin(a)*.75],[-Math.cos(a+.5)*.18,.92,z-Math.sin(a+.5)*.18],.085,.07,8,0x3a2418,true);}b.st(6);for(let k=0;k<26;k++){const a=k*2.4,r=.85*Math.sqrt(k/26);b.cbox(Math.cos(a)*r,.565,z+Math.sin(a)*r,.13,.05,.11,k%3?0xff6a20:0xffa040,true);}
     b.st(9);b.tube([0,2.75,z],[0,4.6,z],1.75,.34,24,0xb0643a);b.tube([0,2.62,z],[0,2.78,z],1.78,1.78,24,0xc97a48);b.tube([0,4.6,z],[0,yR-.3,z],.32,.32,14,0x8a4c2c);for(const y of[6.4,8.2,10,12])b.tube([0,y,z],[0,y+.12,z],.37,.37,14,0xc97a48,true);for(let k=0;k<4;k++){const a=k*1.571+.785;b.tube([Math.cos(a)*1.7,2.75,z+Math.sin(a)*1.7],[Math.cos(a)*2.4,8.9,z+Math.sin(a)*2.4],.02,.02,4,0x2a2622);}
     L.rects.push([-1.5,1.5,z-1.1,z+1.1],[-1.1,1.1,z-1.5,z+1.5]);b.shade(0,z,4.2,4.2,.5);
     for(let k=0;k<8;k++){const a=k/8*6.283+.393,x=Math.cos(a)*2.75,zz=z+Math.sin(a)*2.75,rot=Math.atan2(-Math.cos(a),-Math.sin(a));if(k===1||k===5)continue;b.at(x,0,zz,rot).st(7);b.box(-.78,.40,-.2,.78,.47,.22,0x8a5f3a,true);for(const q of[-.6,.6])b.box(q-.06,0,-.15,q+.06,.40,.17,timD);for(const q of[-.38,.38])b.seat(q,0,Math.PI,.47,true);b.st(3);b.box(-.62,.47,-.2,.62,.50,.22,k%2?maroon:0x2f5a4a,true);b.shade(0,0,1.9,.8,.45);b.m=null;b.solid(x,zz,.42,.42);}
     B.fire=fireAt(L.inner,0,.57,z,0,1.55,1.6,{round:6});}
    yield;
    /* the spruce, in a tub, with lights on it */
    {const z=-1.1;b.st(7);for(let k=0;k<18;k++){const a=k/18*6.283;b.at(0,0,z,a);b.box(-.23,0,1.18,.23,.78,1.28,k%2?0x7a4c2c:0x6e4326);b.m=null;}b.st(9);for(const y of[.14,.58])b.tube([0,y,z],[0,y+.07,z],1.31,1.31,24,0x2a2622);b.st(0);b.tube([0,.70,z],[0,.71,z],1.2,1.2,20,0xd6dce6,true);NF.spruce(b,0,.65,z,7.4,2.15,{n:13,lit:1});L.rects.push([-1.35,1.35,z-1.0,z+1.0],[-1,1,z-1.35,z+1.35]);b.shade(0,z,4,4,.6);
     for(const[x,zz,w,h,c]of[[-1.7,-.2,.5,.34,0xb8242c],[1.75,-.5,.42,.42,0x2f5a4a],[1.55,.35,.34,.24,0xd8a83a],[-1.5,.5,.32,.3,0xe8e2d4]])b.parcel(x,.03,zz,w,h,w*.8,x,c);}
    yield;
    /* a chestnut barrow by the door */
    {const x=-5.6,z=11.2;b.at(x,0,z,Math.PI/2).st(7);b.box(-.8,.62,-.45,.8,.72,.45,0x7a2e2c,true);b.box(-.8,.72,-.45,.8,.92,-.40,0x7a2e2c,true);for(const q of[-.7,.7]){b.box(q-.04,0,.34,q+.04,.62,.42,timD);b.box(q-.03,.72,-.42,q+.03,2.1,-.36,timD);b.box(q-.03,.72,.36,q+.03,2.1,.42,timD);}for(const s of[-1,1])b.geo(new THREE.TorusGeometry(.32,.035,6,18),K=>K.set(0xc99a3a),new THREE.Matrix4().makeTranslation(s*.5,.35,-.5));b.st(0);for(let k=0;k<8;k++){const a=-.95+k*.2375;b.quad([a,2.08,.62],[a+.2375,2.08,.62],[a+.2375,2.36,0],[a,2.36,0],k%2?0xf0e6d0:maroon);b.quad([a+.2375,2.08,-.62],[a,2.08,-.62],[a,2.36,0],[a+.2375,2.36,0],k%2?0xf0e6d0:maroon);b.quad([a+.2375,2.06,.62],[a,2.06,.62],[a,2.34,0],[a+.2375,2.34,0],0x7a6a58);}
     b.st(9);b.tube([-.2,.72,0],[-.2,.98,0],.34,.36,16,0x26221e,true);b.st(0);for(let k=0;k<24;k++){const a=k*2.4,r=.30*Math.sqrt(k/24);b.ball(-.2+Math.cos(a)*r,1.0,Math.sin(a)*r,.042,k%3?0x6a3418:0x8a4a24);}for(let k=0;k<4;k++)b.tube([.35+k*.12,.72,.15],[.35+k*.12,.92,.15],.02,.055,8,0xe6d6b4);b.shade(0,0,2.2,1.5,.55);b.m=null;b.solid(x,z,.55,.9);who({kind:'coat',top:0x7a2434,x:x-1.0,z,yaw:-Math.PI/2,pose:3});L.nv.push({x:x+.6,z,r:1.7,p:'E: Hot chestnuts, £3 a bag',f:chestnuts});}
    yield;
    /* a map of who's where */
    b.st(7);b.box(4.75,0,12.20,4.85,2.15,12.30,timD);b.box(6.45,0,12.20,6.55,2.15,12.30,timD);b.box(4.7,.75,12.12,6.6,2.2,12.2,0x5b1a26,true);b.solids.push([4.7,6.6,12.05,12.3]);
    pic(canTex(560,420,(c,w,h)=>{c.fillStyle='#f4ecd8';c.fillRect(0,0,w,h);c.fillStyle='#5b1a26';c.fillRect(0,0,w,64);c.fillStyle='#f0d060';c.font='700 36px Georgia, serif';c.textAlign='center';c.fillText('Where everything is',w/2,45);[['DOWNSTAIRS',['Firn & Fjell','clothes','Edge & Wedge','ski wear','Crumb & Cocoa','bakery','The Tidy Marmot','hair','Bank of Norvale','money']],['UP THE STAIRS',['Purl & Ply','knitwear','Edel & Weiss','souvenirs','Pixel Peak','games','Dome Sweet Dome','helmets']]].forEach(([t,l],i)=>{const x=24+i*274;c.textAlign='left';c.fillStyle='#7a2434';c.font='700 22px Georgia, serif';c.fillText(t,x,102);for(let k=0;k<l.length;k+=2){c.fillStyle='#2a1c18';c.font='700 23px Georgia, serif';c.fillText(l[k],x,140+k*29);c.fillStyle='#7a6a5c';c.font='italic 18px Georgia, serif';c.fillText(l[k+1],x,161+k*29);}});}),1.8,1.35,5.65,1.48,12.108,Math.PI);
    yield;
    /* a few people: some by the fire, some just looking up */
    who({kind:'coat',x:2.54,y:0,z:7.25+.0,yaw:Math.atan2(2.54,1.05),pose:10});who({kind:'casual',x:-2.54,z:5.15,yaw:Math.atan2(-2.54,-1.05),pose:11});who({kind:'coat',x:3.6,z:1.4,yaw:.9,pose:0},1);who({kind:'casual',x:4.3,z:.7,yaw:2.2,pose:0},1);who({kind:'hood',x:-3.4,z:-3.4,yaw:-1.0,pose:0},1);who({kind:'coat',x:-6.3,z:3.2,yaw:1.6,pose:1},1);who({kind:'coat',x:3.4,z:13.2,yaw:.3,pose:0},1);who({kind:'casual',x:5.4,z:-8.4,yaw:-1.6,pose:0},1);
    for(const s of[-1,1])for(const z of[11.6,7.0,2.4,-2.4,-7.2,-12])lamp(s*5.4,5.4,z,hallRoof(5.4)-.3,1.5);
    yield;
    /* flags of the valleys hung from the ties, and a painted panel at the back */
    b.st(0);[-9.6,-4.8,4.8,9.6].forEach((z,i)=>{for(const x of[-4.6,4.6]){const c=[[0x7a2434,0xf0d060,0x7a2434],[0x2f5a4a,0xf0e6d0,0x2f5a4a],[0x24406a,0xf0d060,0xf0e6d0]][(i+(x>0?1:0))%3];for(let k=0;k<3;k++)for(const f of[1,-1]){const a=[x-.75+k*.5,7.1,z],d=[x-.25+k*.5,7.1,z],q=[x-.25+k*.5,9.0,z],r=[x-.75+k*.5,9.0,z];f>0?b.quad(a,d,q,r,c[k]):b.quad(d,a,r,q,c[k]);}}});
    pic(canTex(1024,384,(c,w,h)=>{const r=mulberry(99),tree=alps(c,w,h,r,{rows:3,y:.62,sky:['#24508a','#8cbcd8','#f6d2a0']});c.fillStyle='#f4f8fb';c.fillRect(0,h*.86,w,h);c.strokeStyle='#c9a45a';c.lineWidth=16;c.strokeRect(8,8,w-16,h-16);}),7.2,2.7,0,7.0,-IZ+.05,0);
  },0x84765f);

  yield;
  /* ---- downstairs, on the left: Firn & Fjell, then Edge & Wedge ---- */
  const winF=[[9.2,13.2,.72,3.1],[14.4,18.6,.72,3.1]];
  const shell=(sd,z0,z1,fl,o,h,fr)=>{const x0=sd*FX_,x1=sd*IX,a=Math.min(x0,x1),c=Math.max(x0,x1);flat(a,c,z0,z1,.03,...fl);flat(a,c,z0,z1,h,5,o.c||0xeae0ca,true);wall('z',x1,-sd,z0,z1,h,o);
    if(fr){const H=winF.map(([p,q,y0,y1])=>[Math.min(sd*p,sd*q),Math.max(sd*p,sd*q),y0,y1]);wall('x',z1,-1,a,c,h,o,H);for(const q of H){b.st(7);b.box(q[0]-.1,q[2]-.06,z1-.55,q[1]+.1,q[2],z1+.12,timL,true);}}else wall('x',z1,-1,a,c,h,o);wall('x',z0,1,a,c,h,o);b.st(7);for(let z=z0+1.5;z<z1;z+=2.4)b.box(a,h-.2,z-.09,c,h,z+.09,timD,true);};
  yield*part(0,[[-11,2.7,11.6,1.2],[-16.4,2.7,11.6,1.2],[-11,2.7,7.4,1.2],[-16.4,2.7,7.4,1.2],[-13.6,2.7,3.2,1.2],[-11,2.7,-2.4,1.15],[-16.4,2.7,-2.4,1.15],[-11,2.7,-7.6,1.15],[-16.4,2.7,-7.6,1.15],[-13.6,2.7,-12.4,1.15]],[[-11.2,1.9,13.6,1.2],[-16.5,1.9,13.6,1.2]],CH,function*(){
    shell(-1,.95,IZ,[1,0x96683f],{w:[11,0],d:[4,0x3a5a5e]},CH,true);front(-1,.95,IZ,5.6,9.4,0x24474c,'Firn & Fjell','Proper cold weather clothes');
    yield;const JN=[14,16,17,20,15,19].filter(i=>JACKETS[i]);
    NF.rail(b,-19.0,9.6,6.4,Math.PI/2,Array.from({length:15},(_,k)=>JN[(k*2+(k>7))%6]),rn);yield;NF.rail(b,-13.6,8.9,2.6,0,[14,14,14,16,16,16,16],rn);NF.rail(b,-13.6,5.4,2.6,0,[20,20,20,17,17,17],rn);NF.rail(b,-12.3,11.1,1.9,0,[],rn);   /* skirts: skirtRail in hallStock */
    yield;
    /* folded trousers and boots along the back */
    NF.shelves(b,-16.6,.97,0,2.7,2.5,5,0x7c5232,(y,h,k)=>{for(let q=0;q<9;q++){const x=-2.4+q*.6;if(k<2){const c=[0x3a2a1e,0x7a4a2a,0x24262a,0x8a6a48][(q+k)%4];for(const s of[-.09,.09]){b.box(x+s-.06,y,.06,x+s+.06,y+.30,.20,c);b.box(x+s-.06,y,.06,x+s+.06,y+.11,.36,c);b.box(x+s-.065,y+.27,.055,x+s+.065,y+.33,.21,0xe0d6bc);}}else{const Q=TROUSERS[7+(q+k)%5],n=2+((q*3+k)%3);for(let j=0;j<n;j++)b.box(x-.22,y+j*.085,.05,x+.22,y+.075+j*.085,.38,j%2?Q.b:Q.b.clone().multiplyScalar(.88),true);}}});
    for(const x of[-11.9,-10.2]){b.st(4);b.box(x-.85,0,.97,x-.80,2.4,2.5,0x3a5a5e);b.st(9);b.tube([x-.8,2.3,2.45],[x+.8,2.3,2.45],.015,.015,6,0xb08a4a);b.st(0);for(let k=0;k<(x<-11?12:7);k++)b.tube([x-.76+k*.128,.12,2.45+(k%2)*.04],[x-.76+k*.128,2.28,2.45+(k%2)*.04],.062,.052,6,k%2?0x8a2f3a:0x7a2434);b.solids.push([x-.88,x-.78,.95,2.5]);}b.st(4);b.box(-9.35,0,.97,-9.30,2.4,2.5,0x3a5a5e);b.solids.push([-12.7,-11.1,.95,2.55],[-9.38,-9.28,.95,2.5]);NF.mirror(b,-10.2,.99,0,.8,1.7);
    NF.counter(b,-17.4,3.9,Math.PI/2,1.2,0x24474c);NF.till(b,-17.4,1.09,4.3,-Math.PI/2);who({kind:'staff',top:0x24474c,leg:0x2a2430,x:-18.35,z:3.8,yaw:-Math.PI/2,pose:3});b.st(0);b.box(-17.7,1.09,3.0,-17.2,1.20,3.5,0xe8e2d4);
    yield;
    /* skis and snowshoes crossed on the wall, a rope, ice axes */
    for(const s of[-1,1]){b.st(7);b.tube([-19.6,1.9,2.9+s*.7],[-19.6,3.3,2.9-s*.7],.045,.045,5,s>0?0xb8843a:0x9a6a2c);}b.st(0);for(let k=0;k<4;k++)b.geo(new THREE.TorusGeometry(.22+.02*k,.022,6,20),K=>K.set([0xc4402f,0xd8a23a,0xc4402f,0x2f6a9a][k]),new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(-19.62+.03*k,2.2,5.6));
    HF.rug(b,-15.6,-11.4,6.2,8.1,maroon,0xd9cdb4);NF.bench(b,-13.4,7.1,0,.9,0x8a5f3a);
    b.st(7);b.box(-19.3,.031,13.0,-9.0,.18,14.3,0x8a5f3a,true);b.solids.push([-19.4,-8.9,12.9,14.6]);b.st(0);for(let k=0;k<60;k++)b.cbox(-19.2+rn()*10,.19,13.1+rn()*1.1,.25+rn()*.5,.04,.2+rn()*.3,0xe6ecf4,true);NF.spruce(b,-13.7,.18,13.8,1.9,.55,{n:6,snow:1});
    who({kind:'coat',x:-15.4,z:10.6,yaw:.6,pose:0},1);who({kind:'casual',x:-11.4,z:4.4,yaw:2.6,pose:0},1);
    pic(nvPoster(2),1.0,1.4,-IX+.03,2.55,12.6,Math.PI/2);for(const[x,z]of[[-11,11.6],[-16.4,11.6],[-11,7.4],[-16.4,7.4],[-13.6,3.2]])lamp(x,2.75,z,CH,1);
    L.areas.push({a:[-12.9,-9.3,.95,4.0],p:'E: Go in and change',f:()=>openStyle('wardrobe')});L.areas.push({a:[-19.7,-8.4,.95,IZ],p:'E: Try on something warm',f:()=>openStyle('outdoor')});
    yield;
    /* Edge & Wedge */
    shell(-1,-IZ,.8,[2,0x8a8f94],{w:[5,0xdfe4e6],d:[4,0x24406a]},CH);front(-1,-IZ,.8,-8.9,-5.5,0x24406a,'Edge & Wedge','Ski wear, boots, plasters');
    yield;
    /* a wall of skis, standing in pairs */
    b.st(7);b.box(-19.68,.30,-13.4,-19.4,.42,-2.6,timL,true);b.box(-19.68,1.5,-13.4,-19.5,1.62,-2.6,timL,true);{const S=[0xd8352a,0x2f6ab0,0xf0c23a,0x24282e,0xe8e6de,0x3c8a5a,0xe07a2a,0x7a4a9a];for(let k=0;k<30;k++){const z=-13.2+k*.35,c=S[(k*5)%8],h=1.75+.22*((k*3)%4)/3;b.st(0);for(const q of[-.055,.055]){b.box(-19.52,.05,z+q-.045,-19.47,h,z+q+.045,c,true);b.box(-19.465,h*.45,z+q-.045,-19.46,h*.62,z+q+.045,S[(k*5+3)%8]);b.quad([-19.47,h,z+q+.045],[-19.47,h,z+q-.045],[-19.36,h+.14,z+q-.02],[-19.36,h+.14,z+q+.02],c);b.box(-19.46,h*.44,z+q-.03,-19.38,h*.53,z+q+.03,0x22252a,true);}}}b.solids.push([-19.75,-19.2,-13.5,-2.5]);
    NF.shelves(b,-13.6,-IZ+.02,0,3.6,2.4,4,0x5a6a7a,(y,h,k)=>{for(let q=0;q<12;q++){const x=-3.3+q*.6,c=[0xd8352a,0xe8e6de,0x24282e,0x2f6ab0,0xf0c23a][(q+k*2)%5];for(const s of[-.12,.12]){b.st(9);b.box(x+s-.07,y,.05,x+s+.07,y+.36,.21,c);b.box(x+s-.07,y,.05,x+s+.07,y+.15,.38,c);b.box(x+s-.075,y,.04,x+s+.075,y+.035,.40,0x24282e);for(const z of[.12,.24])b.box(x+s-.05,y+z,.21,x+s+.05,y+z+.03,.225,0xb8bcc2,true);}}});
    NF.rail(b,-13.2,-8.4,2.8,0,[18,18,18,19,19,15,15],rn);NF.rail(b,-13.2,-3.6,2.8,0,[15,15,18,18,19,19,19],rn);
    NF.counter(b,-17.2,-.6,0,1.5,0x24406a,0x5a5f66);NF.till(b,-16.6,1.09,-.6,Math.PI);who({kind:'staff',top:0xd8352a,leg:0x24282e,x:-17.2,z:.35-.0,yaw:0,pose:3});b.solids.push([-18.8,-15.6,-.9,.8]);
    yield;
    /* a workbench with a ski in the vice */
    NF.table(b,-10.2,-12.4,0,1.1,.4,.92,0x7a5a3a);b.st(0);b.box(-11.4,1.02,-12.45,-9.0,1.05,-12.35,0xd8352a,true);b.st(9);b.box(-10.3,.92,-12.5,-10.1,1.03,-12.3,0x3a3d42);NF.bench(b,-10.4,-9.6,0,.9,0x5a6a7a);
    b.st(7);b.box(-10.6,.03,-2.9,-9.2,.22,-1.0,0x5a6a7a,true);b.solids.push([-10.6,-9.2,-2.9,-1.0]);
    who({kind:'hood',x:-15.6,z:-6.0,yaw:1.5,pose:0},1);who({kind:'casual',x:-10.4,y:0,z:-9.62,yaw:Math.PI,pose:10});pic(nvPoster(0),1.0,1.4,-15.4,2.4,.78,Math.PI);NF.mirror(b,-11.2,.78,Math.PI,1.0,1.8);
    for(const[x,z]of[[-11,-2.4],[-16.4,-2.4],[-11,-7.6],[-16.4,-7.6],[-13.6,-12.4]])lamp(x,2.75,z,CH,1);
    L.areas.push({a:[-12.2,-10.2,-1.2,.8],p:'E: Go in and change',f:()=>openStyle('wardrobe')});L.areas.push({a:[-19.7,-8.4,-IZ,.8],p:'E: Try on ski wear',f:()=>openStyle('skiwear')});
  });

  yield;
  /* ---- downstairs, on the right: the bakery, the hairdresser, the bank ---- */
  yield*part(0,[[11,2.7,12.2,1.2],[16.4,2.7,12.2,1.2],[11,2.7,7.8,1.2],[16.4,2.7,8.4,1.3],[11,2.6,2.6,1.2],[16.4,2.6,2.6,1.2],[13.6,2.6,-1.4,1.1],[11,2.7,-7,1.15],[16.4,2.7,-7,1.15],[13.6,2.7,-12,1.15]],[[11.2,1.9,13.6,1.2],[16.5,1.9,13.6,1.2]],CH,function*(){
    shell(1,5.0,IZ,[2,0xb59a7a],{w:[5,0xecdcb8],d:[4,0x7a4a2c]},CH,true);front(1,5.0,IZ,5.6,8.9,0x6a3420,'Crumb & Cocoa','Bread, chocolate, a sit down');
    yield;
    /* the bread oven in the corner, and the counter in front of it */
    b.st(10);b.box(17.0,0,5.02,19.68,2.7,6.4,0x9a7a62);b.box(17.4,2.7,5.02,19.3,CH,6.0,0x9a7a62);b.st(0);b.box(17.8,1.0,6.40,18.9,1.65,6.42,0x1a1210);b.st(6);for(let k=0;k<10;k++)b.cbox(17.95+k*.09,1.05,6.43,.08,.05,.02,k%2?0xff7a2a:0xffb04a,true);b.st(8);b.box(17.6,.86,6.4,19.1,.94,6.7,0xb06a4a,true);b.st(10);for(let k=0;k<9;k++){const a=k/8*Math.PI;b.cbox(18.35-Math.cos(a)*.68,1.6+Math.sin(a)*.30,6.44,.20,.16,.10,k%2?0xc48a68:0xb06a4a,true);}b.solids.push([16.95,19.7,5,6.5]);B.oven=fireAt(L.inner,18.35,1.02,6.45,0,.95,.55,{glow:0,noEmbers:true});
    NF.counter(b,15.0,8.0,Math.PI,2.6,0x7a4a2c,0x5a3420);const zc=8.0;NF.till(b,13.1,1.09,zc,0);who({kind:'staff',top:0xf0ece2,leg:0x6a3420,x:14.6,z:7.0,yaw:Math.PI,pose:3});who({kind:'staff',top:0xf0ece2,leg:0x6a3420,x:17.0,z:7.15,yaw:Math.PI-.4,pose:3});b.solids.push([12.3,12.5,5,7.9],[17.6,19.7,7.5,8.5]);
    b.st(9);b.box(13.7,1.09,zc-.32,17.3,1.13,zc+.36,0x3a3d42);for(const x of[13.7,15.5,17.3])for(const z of[zc-.3,zc+.34])b.tube([x,1.12,z],[x,1.66,z],.012,.012,5,0xc9a45a);b.box(13.7,1.36,zc-.28,17.3,1.372,zc+.3,0xc8d2d4,true);b.box(13.7,1.65,zc-.3,17.3,1.67,zc+.34,0xc9a45a,true);ig[0].quad([13.7,1.13,zc+.36],[17.3,1.13,zc+.36],[17.3,1.65,zc+.36],[13.7,1.65,zc+.36],0xffffff);
    const F=(n,x,y,z,s,r)=>foodAt(L.inner,n,x,y,z,s,r);F('cake',14.1,1.13,zc,.32);F('pie',14.65,1.13,zc,.30);F('cake-slicer',15.2,1.13,zc,.32);for(let k=0;k<4;k++){F('muffin',15.75+k*.2,1.13,zc+(k%2)*.14,.13);F('croissant',14.0+k*.24,1.373,zc+(k%2)*.12,.19,k);F('donut-chocolate',15.1+k*.18,1.373,zc+(k%2)*.12,.13);F('cookie-chocolate',15.95+k*.16,1.373,zc+(k%2)*.12,.12);}
    yield;
    /* bread on the wall behind */
    b.st(7);for(const y of[1.45,1.95,2.45]){b.box(12.7,y,5.02,16.7,y+.04,5.42,0x7a4c2c,true);for(let k=0;k<8;k++)F(k%3===0?'loaf-baguette':'bread',12.95+k*.5,y+.04,5.22,k%3===0?.42:.30,k*.7);}
    yield;
    /* a pyramid of chocolate boxes in the window */
    b.st(7);b.box(9.1,.03,13.3,13.3,.72,14.3,0x7a4a2c,true);b.box(14.3,.03,13.3,18.7,.72,14.3,0x7a4a2c,true);b.solids.push([9.0,18.8,13.2,14.6]);b.st(0);for(const X0 of[10.2,12.1])for(let j=0;j<4;j++)for(let k=0;k<4-j;k++){const x=X0-.42+j*.14+k*.28,c=[maroon,0xd8a83a,0x2f5a4a,0x5a3420][(j+k)%4];b.box(x-.12,.72+j*.13,13.6,x+.12,.83+j*.13,13.84,c,true);b.box(x-.015,.72+j*.13,13.595,x+.015,.835+j*.13,13.845,0xf0e6d0,true);}for(let k=0;k<4;k++)F(['cake','pie','cupcake','loaf-baguette'][k],14.9+k*.95,.72,13.75,[.36,.34,.16,.5][k],k);
    yield;
    /* tables */
    for(const[x,z,n]of[[10.6,11.9,2],[13.5,11.6,3],[16.6,11.4,3]]){b.roundTable(x,z,.45,0x8a5f3a);for(let k=0;k<n;k++){const a=k/n*6.283+.5,r=Math.atan2(Math.cos(a),Math.sin(a));b.chair(x+Math.cos(a)*.76,z+Math.sin(a)*.76,r,0x6a4529);if(k===1)b.people.push(look(rn,{x:x+Math.cos(a)*.72,y:-.01,z:z+Math.sin(a)*.72,yaw:r,pose:11,kind:'coat'}));}F('mug',x+.14,.77,z+.1,.12,1);F('cookie',x-.14,.77,z-.08,.13);}
    b.st(4);b.box(19.0,0,9.6,IX,.42,13.0,0x5a3420);b.st(3);b.soft(18.95,.42,9.6,IX,.52,13.0,maroon,.035,.004,.03);b.soft(19.45,.50,9.6,IX,1.15,13.0,maroon,.05,0,.03);b.solids.push([18.95,19.7,9.6,13]);for(const z of[10.2,11.2,12.2])b.seat(19.15,z,Math.PI/2,.52);
    pic(boardTexC(['HOT','Chocolate  £4','Cheese roll  £7','Strudel  £5']),1.35,1.18,14.0,3.0,5.04,0);for(const[x,z]of[[11,12.2],[16.4,12.2],[11,7.8],[16.4,9.4]])lamp(x,2.75,z,CH,1);
    L.nv.push({x:15,z:8.9,r:2.9,p:'E: Order at the counter',f:cocoaMenu});
    yield;
    /* The Tidy Marmot */
    shell(1,-3.4,4.85,[2,0xcfc6b4],{w:[5,0xe6d3c0],d:[8,0x8fb0a8]},CH);front(1,-3.4,4.85,.6,4.0,0x3f6a62,'The Tidy Marmot','Hair and beards. Hold still');
    b.st(7);b.box(IX-.5,.82,-2.9,IX,.88,4.4,timL,true);b.st(4);b.box(IX-.42,.25,-2.9,IX,.82,4.4,0x3f6a62,true);b.solids.push([IX-.55,IX,-2.95,4.45]);
    for(const z of[-1.6,1.0,3.4]){NF.mirror(b,IX-.02,z,-Math.PI/2,1.1,1.3,1.12);b.st(6);for(const s of[-1,1])for(let k=0;k<4;k++)b.ball(IX-.09,1.25+k*.34,z+s*.70,.045,0xffedc8);b.st(0);for(let k=0;k<6;k++)b.tube([IX-.22,.88,z-.5+k*.19],[IX-.22,1.0+.05*(k%3),z-.5+k*.19],.028,.024,8,[0x2f66b8,0xc4322c,0xe6dcc0,0x3a7a5a,0xb98b4a][k%5],true);
      const x=17.7;b.st(9);b.tube([x,.03,z],[x,.07,z],.34,.32,20,0xc8ccd0,true);b.tube([x,.07,z],[x,.42,z],.065,.055,12,0xc8ccd0);b.at(x,0,z,Math.PI/2+Math.PI);b.st(7);b.box(-.30,.40,-.28,.30,.46,.28,timL,true);b.st(3);b.box(-.27,.46,-.26,.27,.54,.26,0x8a5a3a,true);b.quad([-.26,.54,.24],[.26,.54,.24],[.25,1.16,.36],[-.25,1.16,.36],0x8a5a3a);b.quad([.26,.54,.32],[-.26,.54,.32],[-.25,1.16,.44],[.25,1.16,.44],0x7a4c2e);b.st(7);for(const s of[-1,1])b.box(s*.31-.04,.68,-.26,s*.31+.04,.73,.26,timD,true);b.m=null;b.shade(x,z,1.5,1.5,.5);b.solid(x,z,.40,.38);}
    who({kind:'casual',x:17.72,y:.03,z:1.0,yaw:-Math.PI/2,pose:10.3});who({kind:'staff',top:0x3f6a62,leg:0x2a2430,x:16.75,z:1.05,yaw:-Math.PI/2,pose:3},1);NF.bench(b,12.4,-3.1,0,1.4,0x8a5f3a,false);b.st(0);b.box(11.6,.47,-3.1,11.9,.50,-2.8,0xc4523e);
    pic(canTex(360,420,(c,w,h)=>{c.fillStyle='#22332f';c.fillRect(0,0,w,h);c.strokeStyle='#f0d060';c.lineWidth=6;c.strokeRect(10,10,w-20,h-20);c.fillStyle='#f0d060';c.textAlign='center';c.font='700 40px Georgia, serif';c.fillText('Only here',w/2,66);c.font='600 25px Georgia, serif';c.fillStyle='#fff';[['Crown braid','£28'],['Long plaits','£26'],['Mountain bob','£20'],['Windblown','£18'],['Undercut','£20'],['Beards','from £14']].forEach(([a,d],i)=>{c.textAlign='left';c.fillText(a,34,122+i*48);c.textAlign='right';c.fillText(d,w-34,122+i*48);});}),1.05,1.22,12.4,2.3,-3.37,0);b.plant(9.3,4.3,1.0,rn);b.solids.push([9.1,9.5,4.1,4.5]);HF.rug(b,10.6,14.6,-1.2,2.4,0x3f6a62,0xe6d8b8);HF.stove(b,12.6,4.82,Math.PI,CH);b.solids.push([11.2,13.4,4.0,4.85]);HF.sofa(b,9.6,-2.2,Math.PI*.25,0x8a5a3a,.5);
    b.st(9);b.box(15.0,.72,-3.36,16.4,.90,-2.7,0xf4f4f0,true);b.tube([15.7,0,-3.0],[15.7,.72,-3.0],.1,.13,12,0xf4f4f0);b.tube([15.7,.90,-3.28],[15.7,1.14,-3.28],.02,.02,6,0xc8ccd0);b.tube([15.7,1.14,-3.28],[15.7,1.12,-3.06],.02,.02,6,0xc8ccd0);b.solids.push([14.95,16.45,-3.4,-2.65]);
    for(const[x,z]of[[11,2.6],[15.4,2.6],[13.6,-1.4]])lamp(x,2.75,z,CH,1);L.areas.push({a:[8.4,IX,-3.4,4.85],p:'E: Sit down for a haircut',f:()=>openStyle('nvbarber')});
    yield;
    /* Bank of Norvale */
    shell(1,-IZ,-3.55,[12,0xd6cebc],{w:[5,0xe6dcc6],d:[4,0x4a2f1f]},CH);front(1,-IZ,-3.55,-8.9,-5.5,0x4a1a24,'Bank of Norvale','Safe as mountains','#f0d060');
    HF.at(b,15.4,-9.4,-Math.PI/2);b.st(4);b.box(-4.4,0,-.4,2.6,1.08,.4,0x5a3822);b.st(12);b.box(-4.5,1.08,-.5,2.7,1.15,.52,0x4a1a24,true);b.st(9);for(let k=0;k<=3;k++)b.box(-4.4+k*2.33-.03,1.15,-.03,-4.4+k*2.33+.03,2.5,.03,0xc9a45a);b.box(-4.43,2.46,-.04,2.63,2.52,.04,0xc9a45a,true);b.shade(-1,.1,8,1.9,.6);HF.sol(b,-4.5,2.7,-.5,.52);HF.end(b);
    for(let k=0;k<3;k++){const z=-9.4-4.4+(k+.5)*2.33+.0;ig[0].quad([15.4,1.2,z+1.1],[15.4,1.2,z-1.1],[15.4,2.44,z-1.1],[15.4,2.44,z+1.1],0xffffff);if(k!==1)who({kind:'staff',top:0x4a1a24,leg:0x22252c,x:16.4,z,yaw:Math.PI/2,pose:3});NF.till(b,15.5,1.15,z-.5,Math.PI/2);}b.solids.push([15.2,15.6,-6.8,-3.6]);b.st(4);b.box(15.3,0,-6.75,15.5,1.1,-3.56,0x5a3822);
    yield;
    /* the vault door, in the end wall */
    b.at(17.9,1.75,-3.60,Math.PI).st(9);b.tube([0,0,0],[0,0,.16],1.25,1.25,36,0x55585c,true);b.tube([0,0,.16],[0,0,.27],1.08,1.05,36,0x9ea3a8,true);b.tube([0,0,.27],[0,0,.33],.26,.26,20,0xc9a45a,true);for(let k=0;k<5;k++){const a=k*1.2566;b.tube([0,0,.37],[Math.cos(a)*.56,Math.sin(a)*.56,.37],.03,.03,6,0xc9a45a);b.ball(Math.cos(a)*.56,Math.sin(a)*.56,.37,.055,0xc9a45a);}b.m=null;
    HF.rug(b,9.6,14.2,-11.4,-7.6,0x4a1a24,0xc9a45a);b.at(10.2,0,-13.2,0);b.m=null;NF.table(b,11.4,-13.2,0,1.0,.5,.76,0x5a3822);b.chair(11.4,-14.1,Math.PI,0x4a1a24);b.chair(11.4,-12.3,0,0x4a1a24);b.people.push(look(rn,{x:11.4,y:-.01,z:-14.02,yaw:Math.PI,pose:10,kind:'staff',top:0x4a1a24}));who({kind:'coat',x:13.9,z:-9.2,yaw:-Math.PI/2,pose:0},1);b.plant(9.2,-14.0,1.1,rn);b.solids.push([9,9.4,-14.2,-13.8]);
    pic(canTex(256,312,(c,w,h)=>{c.fillStyle='#e6dcc6';c.fillRect(0,0,w,h);norvCrest(c,w/2,h/2,270);}),1.1,1.35,IX-.03,2.4,-10.6,-Math.PI/2);for(const[x,z]of[[11,-7],[17.4,-8],[13.2,-12]])lamp(x,2.75,z,CH,1);
    L.nv.push({x:14.7,z:-9.6,r:2.6,p:'E: Speak to the bank',f:()=>bankMenu('Bank of Norvale')});
  });
  yield;
  L0.zones=[[-IX,IX,-IZ,IZ],[-2.35,2.35,IZ-.1,D+.3]];L0.ok=(x,z)=>L0.zones.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]);
  L0.rects.push([-W,-2.4,IZ,D],[2.4,W,IZ,D],[-W,W,-D,-IZ],[-W,-IX,-D,D],[IX,W,-D,D],[-IX,-FX_,.8,.95],[-IX,-FX_,-IZ-.1,-IZ],[FX_,IX,4.85,5.0],[FX_,IX,-3.55,-3.4]);

  /* ---- upstairs ---- */
/* the railing stops where the way across the back begins */
  const RZ=SZ1+.07,gal=sd=>{const x0=sd*(PX+.1),x1=sd*11.2;flat(Math.min(x0,x1),Math.max(x0,x1),-IZ,IZ,.03,1,0x8a6242);
    /* the front end of it, floor to rafters */
    {const a=Math.min(sd*PX,x1),c=Math.max(sd*PX,x1),T=x=>hallRoof(x)-GY-.02;b.st(4);b.quad([c,0,IZ],[a,0,IZ],[a,T(a),IZ],[c,T(c),IZ],tim);b.st(7);b.box(a,.03,IZ-.03,c,.17,IZ,timD,true);}
    b.st(7);b.box(sd*PX-.07,1.0,RZ-.14,sd*PX+.07,1.09,IZ,timD,true);b.box(sd*PX-.05,.06,RZ-.12,sd*PX+.05,.14,IZ,timD,true);b.box(sd*PX-.075,.06,SZ1-.075,sd*PX+.075,1.16,SZ1+.075,timD,true);const n=Math.round((IZ-RZ)/.42);for(let i=0;i<n;i++){const z=RZ+.2+i*(IZ-RZ-.3)/n;b.box(sd*PX-.02,.1,z-.075,sd*PX+.02,1.0,z+.075,i%2?timL:tim);if(i%6===3){b.st(0);b.box(sd*PX-.028,.45,z-.05,sd*PX+.028,.65,z+.05,i%12===3?maroon:0x2f5a4a,true);b.st(7);}}};
  const up=(sd,z0,z1,fl,o)=>{const x0=sd*11.2,x1=sd*IX,a=Math.min(x0,x1),c=Math.max(x0,x1);flat(a,c,z0,z1,.032,...fl);wall('z',x1,-sd,z0,z1,2.75,o);const top=x=>hallRoof(x)-GY-.2;
    for(const[z,s]of[[z0,1],[z1,-1]]){const fr=z===IZ&&s<0,H=fr?[[10.4,12.6,.94,2.64],[14.6,16.8,.94,2.64]].map(([p,q,y0,y1])=>[Math.min(sd*p,sd*q),Math.max(sd*p,sd*q),y0,y1]):[];wall('x',z,s,a,c,2.75,o,H.length?H:undefined);b.st(4);const l=[a,2.75,z],r=[c,2.75,z],tr=[c,Math.max(2.75,top(c)),z],tl=[a,Math.max(2.75,top(a)),z];s>0?b.quad(l,r,tr,tl,tim):b.quad(r,l,tl,tr,tim);}
    /* a loft over the shop, so the roof timbers stay warm */
    flat(a,c,z0,z1,2.75,5,o.c||0xe6dcc6,true);b.st(7);for(let z=z0+1.2;z<z1;z+=2.2)b.box(a,2.6,z-.08,c,2.75,z+.08,timD,true);};
  const winU=s=>[[s*11.5,1.8,13.6,.9],[s*15.7,1.8,13.6,.9]];
  const upFront=(sd,...a)=>front(sd,...a,3.3);
  yield*part(1,[[-15.4,2.3,12,1.2],[-15.4,2.3,8,1.2],[-15.4,2.3,3.4,1.2],[-15.4,2.3,-2.4,1.2],[-15.4,2.3,-7,1.2],[-15.4,2.3,-12,1.2],[-9.6,2.6,9,1.1],[-9.6,2.6,0,1.1],[-9.6,2.6,-9,1.1],[0,2.6,-13.4,1.2]],winU(-1),3.4,function*(){gal(-1);
    /* the landing at the top of the stairs, and the way across the back */
    flat(-PX-.1,PX+.1,-IZ,SZ1,.03,1,0x8a6242);b.st(7);for(const[a,c]of[[-PX,-1.8],[1.8,PX]]){b.box(a,1.0,SZ1-.07,c,1.09,SZ1+.07,timD,true);b.box(a,.06,SZ1-.05,c,.14,SZ1+.05,timD,true);const n=Math.round((c-a)/.2);for(let i=0;i<n;i++){const x=lerp(a,c,(i+.5)/n);b.box(x-.075,.1,SZ1-.02,x+.075,1.0,SZ1+.02,i%2?timL:tim);}}NF.bench(b,-5,-IZ+.32,0,1.3,0x8a5f3a,false);NF.bench(b,5,-IZ+.32,0,1.3,0x8a5f3a,false);for(const x of[-5,0,5])lamp(x,2.6,-13.3,hallRoof(x)-GY-.3,1.1);
    yield;
    /* Purl & Ply: a wall of wool in every colour, hats on stands, a rocking chair */
    up(-1,.65,IZ,[3,0xa88a66],{w:[11,0],d:[4,0x8a5a4a]});upFront(-1,.65,IZ,6.2,9.2,0x8a3f4a,'Purl & Ply','Hats, scarves, jumpers');
    NF.shelves(b,-IX+.02,7.6,Math.PI/2,5.6,2.35,6,0x8a6242,(y,h,k)=>{for(let q=0;q<33;q++){const x=-5.4+q*.337,c=new THREE.Color().setHSL(((q*.031+k*.013)%1),.55,.34+.12*((q+k)%3));b.ball(x,y+.13,.20,.135,c,.125);if((q+k)%2)b.ball(x+.16,y+.10,.32,.10,c.clone().multiplyScalar(1.12),.095);}});
    yield;for(let q=1;q<11;q++){HF.at(b,-IX+.02,7.6,Math.PI/2);b.st(7);b.box(-5.6+q*1.12-.02,.05,0,-5.6+q*1.12+.02,2.35,.40,0x7c5232);HF.end(b);}
    NF.counter(b,-13.4,2.4,0,1.5,0x8a3f4a);NF.till(b,-13.9,1.09,2.4,Math.PI);who({kind:'staff',hs:7,top:0xc98a9a,leg:0x4a3a44,hair:0xd8d4cc,x:-13.2,z:1.5,yaw:Math.PI,pose:3});b.st(3);
    /* two folded jumpers, a ball of wool with needles through it. The mittens are laid out beside them (below) */
    for(const[y,c,i]of[[1.09,0x7a2434,0],[1.135,0xe6d8b8,.012]]){b.box(-13.42+i,y,2.24,-13.08+i,y+.042,2.60,c,true);b.box(-13.42+i,y+.004,2.60,-13.08+i,y+.036,2.612,c,true);b.box(-13.29+i,y+.042,2.52,-13.21+i,y+.046,2.60,0x5a3a30,true);}
    b.st(0);b.ball(-12.08,1.155,2.24,.065,0x7a2434);b.st(7);b.tube([-12.20,1.20,2.20],[-11.98,1.115,2.29],.005,.005,5,0xc9a45a);b.tube([-12.17,1.12,2.31],[-11.99,1.20,2.17],.005,.005,5,0xc9a45a);
    NF.table(b,-15.0,6.2,0,1.3,.55,.82);NF.table(b,-15.0,9.6,0,1.3,.55,.82);HF.rug(b,-17.4,-12.8,4.9,11,0x8a3f4a,0xe6dcc0);
    yield;HF.at(b,-13.0,12.7,Math.PI*.8);b.st(7);for(const s of[-.26,.26]){for(let k=0;k<6;k++){const t=k/6,u=(k+1)/6,Y=v=>.02+.16*Math.pow(v*2-1,2);b.tube([s,Y(t),-.5+t*1.1],[s,Y(u),-.5+u*1.1],.022,.022,5,timD);}b.tube([s,.10,.22],[s,.62,.24],.02,.02,5,timD);b.tube([s,.10,-.24],[s,1.15,-.34],.02,.02,5,timD);}b.box(-.28,.42,-.28,.28,.47,.28,0x7c5232,true);b.box(-.28,.95,-.36,.28,1.15,-.32,0x7c5232,true);b.box(-.28,.62,-.32,.28,.70,-.28,0x7c5232,true);b.st(3);b.box(-.24,.47,-.24,.24,.52,.24,0xd8a83a,true);b.seat(0,0,Math.PI,.50);b.shade(0,0,1,1.2,.45);HF.sol(b,-.26,.26,-.3,.28);HF.end(b);
    b.st(0);for(let k=0;k<9;k++){const c=SCARVES[1+k%6].c,x=-12.0-k*.62;b.st(7);b.tube([x,2.1,.72],[x,2.14,.86],.012,.012,5,timD);b.st(3);b.box(x-.10,1.05+.12*(k%3),.72,x+.10,2.12,.80,stC(...c),true);}
    who({kind:'coat',x:-16.0,z:4.6,yaw:-.4,pose:0},1);for(const z of[12,8,3.4])lamp(-15.4,2.1,z,2.75,.9);L.areas.push({a:[-IX,-11.2,.65,IZ],p:'E: Try on hats and scarves',f:()=>openStyle('knits')});
    yield;
    /* Edel & Weiss: bells, cuckoo clocks, chalets the size of a loaf, and things for your phone */
    up(-1,-IZ,.5,[1,0x96683f],{w:[5,0xe6dcc0],d:[4,0x2f5a4a]});upFront(-1,-IZ,.5,-8.6,-5.4,0x2f5a4a,'Edel & Weiss','Souvenirs, and things for your phone');
    {for(let k=0;k<11;k++){const z=-13.6+k*1.2,y=1.35+.30*(k%3);HF.at(b,-IX+.02,z,Math.PI/2);b.st(7);b.box(-.22,y,0,.22,y+.42,.16,k%2?0x6a4028:0x7a4c2c);b.tri([-.32,y+.40,.17],[.32,y+.40,.17],[0,y+.72,.17],0x5a3420);for(const s of[-1,1])b.quad(...(s>0?[[.34,y+.38,.2],[.34,y+.38,0],[0,y+.74,0],[0,y+.74,.2]]:[[-.34,y+.38,0],[-.34,y+.38,.2],[0,y+.74,.2],[0,y+.74,0]]),0x4a2a1a);b.st(0);b.tube([0,y+.2,.165],[0,y+.2,.175],.12,.12,14,0xf0e6d0,true);b.box(-.008,y+.2,.176,.008,y+.29,.18,0x2a1a14);b.box(0,y+.192,.176,.06,y+.208,.18,0x2a1a14);b.box(-.05,y+.44,.17,.05,y+.54,.19,0x24140e);b.st(9);for(const s of[-.08,.08]){b.tube([s,y,.08],[s,y-.45-.06*(k%2),.08],.004,.004,3,0xc9a45a);b.tube([s,y-.58-.06*(k%2),.08],[s,y-.44-.06*(k%2),.08],.02,.014,6,0x7a5a34);}HF.end(b);}
     NF.shelves(b,-15.2,-IZ+.02,0,3.2,2.3,4,0x7c5232,(y,h,k)=>{for(let q=0;q<10;q++){const x=-2.9+q*.64;if(k%2){b.st(9);b.tube([x,y,.2],[x,y+.24,.2],.12,.07,12,q%2?0xc9a45a:0xb0854a);b.st(3);b.box(x-.05,y+.24,.17,x+.05,y+.36,.23,[maroon,0x24406a][q%2]);}else{b.st(7);b.tube([x,y,.2],[x,y+.07,.2],.12,.11,12,0x5a3420,true);b.st(0);b.ball(x,y+.17,.2,.115,0xcfe0ec);b.st(0);b.tri([x-.05,y+.10,.318],[x+.05,y+.10,.318],[x,y+.24,.318],0x2f5a40);}}});
     NF.table(b,-15.0,-9.4,0,1.5,.6,.82);b.at(-15.7,.82,-9.4,.5);toyChalet(b,.085);b.at(-14.4,.82,-9.3,-.4);toyChalet(b,.07);b.m=null;NF.table(b,-15.0,-4.6,0,1.5,.6,.82);
     /* phone cases on a tilted stand, charms on hooks, postcards on a spinner */
     const CC=[0x7a2434,0x2f5a4a,0xe8e6de,0x24406a,0xc99a3a,0x6a4028,0x9ab8cc,0x24282e];for(let j=0;j<2;j++)for(let k=0;k<10;k++){const x=-16.35+k*.30,z=-4.95+j*.45;b.st(0);b.quad([x-.055,.83,z+.10],[x+.055,.83,z+.10],[x+.055,1.03,z-.02],[x-.055,1.03,z-.02],CC[(k*3+j)%8]);b.quad([x+.055,.83,z+.09],[x-.055,.83,z+.09],[x-.055,1.03,z-.03],[x+.055,1.03,z-.03],0x24282e);}
     b.at(-12.4,0,-11.6,0).st(9);b.tube([0,0,0],[0,1.8,0],.02,.02,6,0x3a3d42);b.tube([0,0,0],[0,.04,0],.25,.25,14,0x3a3d42,true);for(let j=0;j<4;j++)for(let k=0;k<6;k++){const a=k/6*6.283,r=.17,x=Math.cos(a)*r,z=Math.sin(a)*r,w=.075,y=.75+j*.26,tx=-Math.sin(a)*w,tz=Math.cos(a)*w;b.st(0);b.quad([x+tx,y,z+tz],[x-tx,y,z-tz],[x-tx,y+.2,z-tz],[x+tx,y+.2,z+tz],[0x8cbcd8,0xf0d2a0,0x9ab8cc,0x7a2434][(j+k)%4]);}b.m=null;b.solid(-12.4,-11.6,.24,.24);
     NF.counter(b,-13.6,-1.0,0,1.5,0x2f5a4a);NF.till(b,-13.0,1.09,-1.0,Math.PI);who({kind:'staff',top:0x2f5a4a,leg:0x2a2430,x:-13.6,z:-.05,yaw:0,pose:3});b.solids.push([-15.2,-12,-1.3,.5]);who({kind:'casual',x:-14.6,z:-6.0,yaw:.1+Math.PI,pose:0},1);
     for(const z of[-2.4,-7,-12])lamp(-15.4,2.1,z,2.75,.9);L.areas.push({a:[-IX,-11.2,-IZ,.5],p:'E: Things for your phone',f:()=>edelMenu()});}
    who({kind:'coat',x:-9.0,z:3.0,yaw:-Math.PI/2,pose:0},1);
  });
  yield;
  yield*part(1,[[15.4,2.3,12,1.1],[15.4,2.3,8,1.1],[15.4,2.3,3.4,1.1],[15.4,2.3,-2.4,1.2],[15.4,2.3,-7,1.2],[15.4,2.3,-12,1.2],[9.6,2.6,9,1.1],[9.6,2.6,0,1.1],[9.6,2.6,-9,1.1]],winU(1),3.4,function*(){gal(1);
    /* Pixel Peak */
    const N=[0x5fe3ff,0xff7ac0,0xffd84a,0x7cf2a0,0xb98aff];up(1,.65,IZ,[3,0x24304a],{w:[5,0x35456a],d:[4,0x1c2440],c:0x2a3452});upFront(1,.65,IZ,6.2,9.2,0x1c2440,'Pixel Peak','Games you can\'t get at home','#5fe3ff');
    [2.0,3.4,4.8,10.4,11.8,13.2].forEach((z,k)=>{const c=[0x7a2434,0x24406a,0x2f5a4a,0x8a5a1a,0x4a2a7a,0x1f6a7a][k],n=N[k%5];b.at(18.95,0,z,-Math.PI/2);b.st(7);b.box(-.44,0,-.5,.44,.92,.35,0x6a4529);b.box(-.44,.92,-.5,.44,1.95,-.12,0x6a4529);b.st(0);b.quad([-.36,.1,.355],[.36,.1,.355],[.36,.82,.355],[-.36,.82,.355],c);b.quad([-.40,.92,.40],[.40,.92,.40],[.40,1.02,.0],[-.40,1.02,.0],0x15131f);for(let q=0;q<4;q++)b.cbox(.02+q*.09,1.0,.2,.045,.03,.045,N[q]);b.tube([-.2,.97,.2],[-.2,1.12,.2],.012,.012,5,0x888888);b.ball(-.2,1.13,.2,.032,0xd03030);
      b.st(6);b.quad([-.34,1.06,.0],[.34,1.06,.0],[.34,1.56,-.11],[-.34,1.56,-.11],0x0c1230);for(let q=0;q<9;q++){const h=.06+.05*((q*7+k*3)%4);b.quad([-.32+q*.071,1.09,.002],[-.32+q*.071+.066,1.09,.002],[-.32+q*.071+.066,1.09+h,-.015],[-.32+q*.071,1.09+h,-.015],0xe6f0fa);}b.cbox(-.1+.05*k%.3,1.42,-.07,.05,.05,.01,n,true);b.quad([-.42,1.66,-.06],[.42,1.66,-.06],[.42,1.93,-.03],[-.42,1.93,-.03],_gc.set(n).clone());b.st(7);b.quad([-.5,1.95,.0],[.5,1.95,.0],[.5,2.0,-.5],[-.5,2.0,-.5],0x6a4529);b.st(0);b.quad([-.52,2.0,.05],[.52,2.0,.05],[.52,2.10,-.5],[-.52,2.10,-.5],0xe6ecf4);b.shade(0,.1,1.2,1.4,.6);b.m=null;b.solid(19.0,z,.5,.46);});
    NF.counter(b,14.2,2.4,0,1.6,0x1c2440,0x24304a);b.st(6);b.box(12.6,.96,2.785,15.8,1.0,2.80,0x5fe3ff);NF.till(b,13.6,1.09,2.4,Math.PI);who({kind:'staff',top:0x5fe3ff,leg:0x1c2440,x:14.4,z:1.5,yaw:Math.PI,pose:3});
    NF.shelves(b,15.0,IZ-.02,Math.PI,2.6,2.2,5,0x3a4a6a,(y,h,k)=>{for(let q=0;q<60;q++)if((q*7+k*3)%11)b.box(-2.5+q*.083,y,.06,-2.5+q*.083+.07,y+.26+.03*((q*5)%3),.30,[0xc4523e,0x2f6a9a,0x3c8a5a,0xd8a23a,0x7a4a9a,0x2a2c30,0xe0dccf][(q*3+k)%7]);});
    ltBar(b,g,IX-.03,7.6,-Math.PI/2,3,{w:1.1,c:0x1c2440,top:0x7c5232,felt:0x35456a,chair:0x6a4529});
    pic(lbNT,1.75,2.18,11.33,1.5,3.4,Math.PI/2);b.st(6);for(const z of[2.48,4.32])b.box(11.30,.38,z-.025,11.36,2.62,z+.025,0x5fe3ff);
    for(const[x,z,c]of[[14.0,8.6,0xff7ac0],[15.4,8.2,0x5fe3ff]]){b.st(3);b.ball(x,.24,z,.46,_gc.set(c).multiplyScalar(.7).clone(),.27);b.ball(x-.27,.42,z,.34,_gc.set(c).multiplyScalar(.62).clone(),.26);b.shade(x,z,1.5,1.5,.5);b.solid(x,z,.3,.3);}who({kind:'hood',x:17.95,z:4.8,yaw:-Math.PI/2,pose:3},1);who({kind:'casual',x:17.95,z:11.8,yaw:-Math.PI/2,pose:3},1);
    b.st(6);b.box(11.4,2.52,.72,IX-.1,2.57,.77,0xff7ac0);b.box(IX-.08,2.52,.7,IX-.03,2.57,IZ,0x5fe3ff);L.areas.push({a:[11.2,IX,.65,IZ],p:'E: Browse games',f:()=>peakMenu()});
    yield;
    /* Dome Sweet Dome */
    up(1,-IZ,.5,[1,0x7a5a3c],{w:[5,0xdfe0dc],d:[4,0x5a3a26]});upFront(1,-IZ,.5,-8.6,-5.4,0x5a3a26,'Dome Sweet Dome','Helmets for steep places');
    HF.at(b,IX-.02,-7.2,-Math.PI/2);b.st(7);b.box(-6.6,0,0,6.6,.5,.5,0x5a3a26);for(const y of[.92,1.50,2.08]){b.st(7);b.box(-6.6,y,0,6.6,y+.05,.46,0x7c5232,true);b.st(6);b.box(-6.6,y-.02,.44,6.6,y,.46,0xffe2ae,true);}HF.sol(b,-6.6,6.6,0,.55);HF.end(b);
    for(const[x,z]of[[13.6,-10.6],[15.4,-10.6],[13.6,-4.4],[15.4,-4.4]]){b.st(7);b.tube([x,0,z],[x,1.0,z],.24,.20,10,0x7c5232);b.st(6);b.tube([x,1.0,z],[x,1.01,z],.20,.20,14,0xfff0d0,true);b.shade(x,z,1.1,1.1,.5);b.solid(x,z,.24,.24);}
    NF.counter(b,13.9,-1.0,0,1.5,0x5a3a26);NF.till(b,14.4,1.09,-1.0,Math.PI);who({kind:'staff',top:0x5a3a26,leg:0x24282e,x:13.9,z:-.05,yaw:0,pose:3});b.solids.push([12.3,15.5,-1.3,.5]);NF.mirror(b,14.5,-IZ+.03,0,1.2,1.4,.8);NF.bench(b,14.5,-13.2,0,.9,0x8a5f3a);who({kind:'casual',x:16.8,z:-7.4,yaw:-1.4,pose:0},1);pic(nvPoster(1),.9,1.26,11.9,1.6,-IZ+.03,0);
    for(const z of[-2.4,-7,-12])lamp(15.4,2.1,z,2.75,.9);L.areas.push({a:[11.2,IX,-IZ,.5],p:'E: Try on a helmet',f:()=>openStyle('nvlids')});
    who({kind:'casual',x:8.9,z:-3.2,yaw:Math.PI/2,pose:0},1);who({kind:'hood',x:9.0,z:-4.0,yaw:Math.PI/2+.3,pose:0},1);
  });
  yield;
  L1.zones=[[-IX,-PX-.38,-IZ,IZ],[PX+.38,IX,-IZ,IZ],[-PX-.5,PX+.5,-IZ,SZ1-.36],[-1.45,1.45,SZ1-.5,SZ1+.05]];L1.ok=(x,z)=>L1.zones.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]);
  L1.rects.push([-IX,-11.2,.5,.65],[11.2,IX,.5,.65],[-IX,-11.2,-IZ-.1,-IZ+.05],[-IX,-11.2,IZ-.05,IZ+.1],[11.2,IX,-IZ-.1,-IZ+.05],[11.2,IX,IZ-.05,IZ+.1]);
  ig.forEach((q,i)=>{const m=new THREE.Mesh(q.build(),paneMat);m.renderOrder=3;B.levels[i].inner.add(m);});
  L0.inner.visible=L1.inner.visible=false;
  nvFinish(B,out,0,D+1.6,[[-W,W,-D,D],[-19.6,19.6,D,D+2.1]]);return B;}

/* ---- the stock: real clothes on dummies, real helmets, frozen into one mesh a level the first time you come near, one a frame ---- */
function hallStock(B){const D0=new Room(),D1=new Room(),J=HALL.jobs;D0.st(0);D1.st(0);const M=(...a)=>J.push(()=>mannequin(D0,...a)),PI=Math.PI;
  /* [body, jacket, trousers, gloves, helmet, hair, colour, beard, hat, eyes, scarf] */
  skirtRail(j=>J.push(j),D0,skirtsFor('o'),-12.3,1.60,11.1,1.9,0);
  M([1,14,18,8,0,0,0,0,0,0,0],-18.0,.18,13.6,PI-.2);M([0,17,10,7,0,0,0,0,0,0,1],-16.0,.18,13.7,PI+.15);M([1,16,22,8,0,0,0,0,0,0,2],-12.0,.18,13.7,PI-.1);M([0,20,10,6,0,0,0,0,0,0,0],-10.0,.18,13.6,PI+.2);
  M([0,18,9,10,0,0,0,0,0,0,0],-9.9,.22,-2.4,-PI/2-.2);M([1,19,8,9,0,0,0,0,0,0,0],-9.9,.22,-1.5,-PI/2+.2);
  const hat=(b,c,x,y,z,ry)=>J.push(()=>{const t=new Tint();winterHat(t,[0,0,0,0,0,0,0,0,c,0,0]);const G=t.build();b.st(7);b.tube([x,y,z],[x,y+.16,z],.05,.035,10,0x7c5232);b.tube([x,y,z],[x,y+.02,z],.10,.10,12,0x7c5232,true);b.st(0);b.ball(x,y+.255,z,.074,0xd9c9a8,.095);bakeInto(b,G,new THREE.Matrix4().makeRotationY(ry).setPosition(x,y+.22,z));G.dispose();});
  [2,3,4,5,6,7].forEach((c,i)=>{hat(D1,c,-16.0+(i%3)*1.0,.82,i<3?6.2:9.6,PI/2+PI+.3*(i%3-1));hat(D1,[4,2,6,3,7,5][i],-15.6+(i%3)*.9,.82,i<3?6.45:9.35,-PI/2+.4);});
  let mts=0;GLOVES.forEach((G,i)=>{if(!G.mt)return;const n_=mts++;J.push(()=>{for(const s of[-1,1]){const g=courierGeo('mitt',[0,0,0,i,0,0,0,0,0,0,0]),m=new THREE.Matrix4().makeRotationZ(-PI/2*.98).premultiply(new THREE.Matrix4().makeRotationY(PI/2+s*.16)).setPosition(-12.84+(n_%3)*.33+s*.07,1.125,2.62-.26*Math.floor(n_/3));bakeInto(D1,g,m);g.dispose();}});});
  for(const a of[[[1,21,23,8,0,0,0,0,0,0,0],-12.5,.03,5.0,-PI/2+.3],[[0,22,5,8,0,0,0,0,0,0,4],-12.5,.03,10.6,-PI/2-.3]])J.push(()=>mannequin(D1,...a));
  const lid=(i,x,y,z,ry)=>J.push(()=>{const G=helmetGeo(i,BIKECOLS[(i*3+COOP.col)%8][1]);bakeInto(D1,G,new THREE.Matrix4().makeRotationY(ry).setPosition(x,y+.142,z));G.dispose();});
  const nv=HELMETS.map((h,i)=>i).filter(i=>HELMETS[i].nv&&HELMETS[i].nv!=='q'),all=nv.length?nv:[0,1,2,3];for(let r=0;r<3;r++)for(let k=0;k<8;k++)lid(all[(k+r*3)%all.length],19.42,.97+r*.58,-13.0+k*1.66,PI/2+PI+.12*Math.sin(k*3+r));[[13.6,-10.6],[15.4,-10.6],[13.6,-4.4],[15.4,-4.4]].forEach(([x,z],i)=>lid(all[i%all.length],x,1.01,z,PI/2+PI+.3*(i%2?1:-1)));
  const mt=(ch,lamps)=>homeMat({ch,lamps,amb:0x8a8074,lamp:0xffe4bc});
  J.push(()=>B.levels[0].inner.add(new THREE.Mesh(D0.build(),mt(3.7,[[-17,2.7,12,1.2],[-11,2.7,12,1.2],[-11.5,2.7,-2,1.2]]))));J.push(()=>B.levels[1].inner.add(new THREE.Mesh(D1.build(),mt(3,[[-15,2.3,8,1.3],[-12.4,2.3,7.6,.9],[-13,2.3,4,1],[17.6,2.2,-3.5,1.1],[17.6,2.2,-8,1.1],[17.6,2.2,-12.5,1.1],[14.5,2.2,-10,.9],[14.5,2.2,-4.8,.9]]))));}
function hallTick(dt){const B=NVIN.hall,d=Math.hypot(B.x-bodyX(),B.z-bodyZ());if(d>400)return;for(const H of B.hands){H[0].rotation.z=-W.hour/12*6.28319;H[1].rotation.z=-(W.hour%1)*6.28319;}
  if(d<260&&!B.stock){B.stock=true;hallStock(B);}if(HALL.jobs.length&&oddJob())HALL.jobs.shift()();
  /* standing by the fire is as good as a cup of tea */
  if(HM.cur===B&&!HM.lv){const[x,z]=toLocal(B,FT.x,FT.z);if(Math.hypot(x,z-6.2)<3.6)P.warm=Math.min(100,P.warm+dt*4);}}
/* until the new things are in: see looks.js and phone.js */
function edelMenu(){openMenu('Edel & Weiss',LOOK_KINDS.map(([k,l,sub])=>({label:l,sub,act:()=>lookShelf(k,'nv')})));}
function peakMenu(){gameShelf('nv');}
