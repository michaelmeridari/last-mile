/* ---------- footpaths above Tindal ----------
   Three waymarked walks, for boots only: round the Murmelsee, up the Pfiffhorn, and to a small hut with a stove. Worked out here once, from
   the lie of the land, after every road, plot and animal has its place, so nothing else moves:
     TR.P       the paths: {k, name, pts:[{x,y,z,s,tx,tz,g}], len}, one corner every 1.25 m, g how steep it is there
     nvTrail    called by nvGround: the ground with the paths, the beck and the levelled spots cut into it, for feet and for the ground mesh alike
     TR.dist    metres to the middle of the nearest path (or 99)
   Then the pictures of it: a fine sheet of ground along the paths, painted posts, steps, rails, signs, cairns, the footbridge, the cross and
   the hut. And the guest book: names kept in this browser, and passed along to your mate one at a time (key GB). */
const TR={P:[],G:new Map(),C:16,W:.72,pads:[],beck:null,bridge:[],spots:[],near:null,show:false,ok:false};
const trK=(a,b)=>(a+2048)*8192+b+4096;
{const lake=NVL.find(l=>l.name==='Murmelsee');
/* a line through the points, corners rounded off, one sample every st metres */
const line=(W,st)=>{const cv=new THREE.CatmullRomCurve3(W.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');cv.arcLengthDivisions=W.length*30;const n=Math.max(4,Math.ceil(cv.getLength()/st));return cv.getSpacedPoints(n).map(v=>({x:v.x,z:v.z}));};
const measure=P_=>{let s=0;P_.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-P_[i-1].x,p.z-P_[i-1].z);p.s=s;});P_.forEach((p,i)=>{const a=P_[Math.max(0,i-1)],b=P_[Math.min(P_.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;});return s;};
/* heights: near the ground, never steeper than g, through the pins */
const add=(k,name,W,g,y0,y1)=>{const pts=line(W,1.25),len=measure(pts),n=pts.length,ds=pts.map((p,i)=>i?p.s-pts[i-1].s:0);let t=boxSmooth(pts.map(p=>nvRaw(p.x,p.z)),9);const pins=[];if(y0!=null)pins.push({i:0,y:y0});if(y1!=null)pins.push({i:n-1,y:y1});
  let h=nvGrade(t,ds,t.map(()=>g),pins);for(let q=0;q<3;q++){h=boxSmooth(h,7);if(y0!=null)h[0]=y0;if(y1!=null)h[n-1]=y1;}pts.forEach((p,i)=>{p.y=h[i];});pts.forEach((p,i)=>{const a=pts[Math.max(0,i-2)],b=pts[Math.min(n-1,i+2)];p.g=(b.y-a.y)/((b.s-a.s)||1);});const T={k,name,pts,len,n};TR.P.push(T);return T;};
const near=(T,x,z)=>{let b=null,bd=1e12;T.pts.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=p;}});return b;};
/* zigzags up a line of points: each leg goes across to the other side and just far enough on for it to climb at g */
const zig=(ax,from,amp,g,first)=>{const L=[];{let s=0;ax.forEach((p,i)=>{if(i)s+=Math.hypot(p[0]-ax[i-1][0],p[1]-ax[i-1][1]);L.push(s);});}const len=L[L.length-1],at=(s,o)=>{let i=1;while(i<L.length-1&&L[i]<s)i++;const a=ax[i-1],b=ax[i],l=L[i]-L[i-1],t=clamp((s-L[i-1])/l,0,1),tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;return[lerp(a[0],b[0],t)-tz*o,lerp(a[1],b[1],t)+tx*o];};
  const out=[];let p=from,s=0,sd=first||1,h=nvRaw(...p);for(let k=0;k<40;k++){let q=null,u=s+4;for(;u<len;u+=1){const c=at(u,sd*amp(u/len)),H=nvRaw(...c),d=Math.hypot(c[0]-p[0],c[1]-p[1]);q=c;if(H-h>g*d)break;}
    if(u>=len-9)break;out.push(q);p=q;h=nvRaw(...q);s=u;sd=-sd;}out.push(at(len,0));return out;};
/* rounded hairpins: two points either side of each corner instead of the corner itself */
const round=(W,r)=>W.flatMap((p,i)=>{if(!i||i===W.length-1)return[p];const o=[];for(const q of[W[i-1],W[i+1]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),t=Math.min(r,l*.3)/l;o.push([lerp(p[0],q[0],t),lerp(p[1],q[1],t)]);}const m=[(o[0][0]+o[1][0]+p[0])/3,(o[0][1]+o[1][1]+p[1])/3];return[o[0],m,o[1]];});
if(lake){
  /* 1. from the end of the village, past the marmots, down to the water and right round it */
  const ring=[];{const n=lake.P.length;for(let i=0;i<n;i+=2){const a=lake.P[(i+n-2)%n],b=lake.P[(i+2)%n],p=lake.P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;if(inPoly(p[0]+nx*3,p[1]+nz*3,lake.P)){nx=-nx;nz=-nz;}ring.push([p[0]+nx*8.5,p[1]+nz*8.5]);}}
  const start=[20757,-30911],way=[start,[20750,-30892],[20722,-30856],[20682,-30812],[20650,-30752],[20630,-30690],[20606,-30632]];
  let i0=0,bd=1e9;ring.forEach((p,i)=>{const d=Math.hypot(p[0]-20580,p[1]+30580);if(d<bd){bd=d;i0=i;}});const R=ring.slice(i0).concat(ring.slice(0,i0));
  const V=add('way','To the Murmelsee',way.concat([R[0]]),.16,nvRaw(...start)),j=V.pts[V.n-1],loop=add('loop','Round the Murmelsee',R.concat([R[0]]),.14,j.y,j.y);TR.j1=j;
  /* 2. the Pfiffhorn: along the foot of the hill, then up its north ridge */
  const jb=near(loop,20486,-30486),b0=[20262,-30344],axB=[[20250,-30336],[20236,-30200],[20244,-30060],[20264,-29940],[20296,-29868],[20320,-29794]];
  const top=axB[axB.length-1],zb=zig(axB,b0,u=>lerp(30,13,smooth(.55,1,u)),.36,1);
  const yT=nvRaw(...top);TR.top={x:top[0],z:top[1],y:yT};TR.topM=Math.round(yT).toLocaleString('en-GB')+' m';
  const B=add('horn','Up the Pfiffhorn',round([[jb.x,jb.z],[20440,-30444],[20372,-30404],[20306,-30368],b0,...zb],5.5),.43,jb.y,yT);
  /* 3. the hut, on its own shoulder between the two, with a way across to the other path */
  const jc=near(loop,20622,-30488),H=[20512,-30118],zc=zig([[20662,-30440],[20650,-30300],[20600,-30205],[20524,-30131]],[20664,-30452],()=>26,.36,-1);
  const yH=nvRaw(H[0],H[1]-2.6);TR.hut={x:H[0],z:H[1],y:yH,ox:0,oz:-1};const door=[H[0]+.2,H[1]-5.2];
  const C=add('hut','To the L\u00f6ffel Hut',round([[jc.x,jc.z],[20650,-30474],[20664,-30452],...zc.slice(0,-1),[20526,-30127],door],5.5),.43,jc.y,yH);
  let q=null;for(const p of B.pts)if(p.y>yH-14&&(!q||Math.abs(p.y-yH)+Math.abs(p.x-20262)*.5<Math.abs(q.y-yH)+Math.abs(q.x-20262)*.5))q=p;
  const D=add('across','Across to the ridge',[door,[H[0]-9,H[1]-3.5],[20440,-30104],[20370,-30096],[20310,-30086],[q.x,q.z]],.40,yH,q.y);TR.jb=jb;TR.jc=jc;TR.jd=q;TR.start={x:start[0],z:start[1],y:nvRaw(...start)};
  /* the beck: from a spring in the hillside down to the water, always downhill */
  const bk=line([[20598,-30292],[20605,-30330],[20590,-30372],[20597,-30414],[20586,-30446],[20570,-30478]],2);measure(bk);let lv=1e9;for(const p of bk){lv=Math.min(lv-.02,nvRaw(p.x,p.z)-.55);p.y=Math.max(lv,lake.lev+.02);}TR.beck=bk;
  TR.pads.push({x:H[0],z:H[1],r:5.6,h:yH},{x:top[0],z:top[1],r:5,h:yT,open:1});
}
/* every stretch of path by 16 m cell, with the cells round it */
TR.P.forEach((T,ti)=>{for(let i=1;i<T.n;i++){const a=T.pts[i-1],b=T.pts[i],s={ax:a.x,az:a.z,ay:a.y,dx:b.x-a.x,dz:b.z-a.z,dy:b.y-a.y,t:ti,i};s.l2=s.dx*s.dx+s.dz*s.dz||1;const c=TR.C,r=32;for(let u=Math.floor((Math.min(a.x,b.x)-r)/c);u<=Math.floor((Math.max(a.x,b.x)+r)/c);u++)for(let v=Math.floor((Math.min(a.z,b.z)-r)/c);v<=Math.floor((Math.max(a.z,b.z)+r)/c);v++){const k=trK(u,v);let l=TR.G.get(k);if(!l)TR.G.set(k,l=[]);l.push(s);}}});
{const X=[],Z=[];for(const T of TR.P)for(const p of T.pts){X.push(p.x);Z.push(p.z);}TR.bb=X.length?[Math.min(...X)-60,Math.max(...X)+60,Math.min(...Z)-60,Math.max(...Z)+60]:[0,0,0,0];TR.cx=(TR.bb[0]+TR.bb[1])/2;TR.cz=(TR.bb[2]+TR.bb[3])/2;}
/* the nearest path: d, its height there, which one and where along it */
TR.at=(x,z)=>{const l=TR.G.get(trK(Math.floor(x/TR.C),Math.floor(z/TR.C)));if(!l)return null;let b=null,bd=1e9,bt=0;for(const s of l){let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,d=ex*ex+ez*ez;if(d<bd){bd=d;b=s;bt=t;}}return{d:Math.sqrt(bd),y:b.ay+bt*b.dy,t:b.t,i:b.i};};
TR.dist=(x,z)=>{const b=TR.bb;if(x<b[0]||x>b[1]||z<b[2]||z>b[3])return 99;const q=TR.at(x,z);return q?q.d:99;};
const beckAt=(x,z)=>{const B=TR.beck;if(!B||x<20555||x>20620||z<-30484||z>-30284)return null;let bd=1e9,y=0;for(let i=1;i<B.length;i++){const a=B[i-1],b=B[i],dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(a.x+t*dx-x,a.z+t*dz-z);if(d<bd){bd=d;y=lerp(a.y,b.y,t);}}return{d:bd,y};};TR.beckAt=beckAt;
/* where a path goes over the beck there's a bridge */
if(TR.beck)TR.P.forEach((T,ti)=>{let bi=-1,bd=2;T.pts.forEach((p,i)=>{const q=beckAt(p.x,p.z);if(q&&q.d<bd){bd=q.d;bi=i;}});if(bi>0){const p=T.pts[bi],L=2.9,y=p.y+.12;for(let i=Math.max(0,bi-6);i<=Math.min(T.n-1,bi+6);i++)T.pts[i].y=lerp(y,T.pts[i].y,smooth(3,7,Math.abs(T.pts[i].s-p.s)));TR.bridge.push({x:p.x,z:p.z,y,tx:p.tx,tz:p.tz,L,W:.85,t:ti});}});
TR.G.forEach(l=>{for(const s of l){const a=TR.P[s.t].pts[s.i-1],b=TR.P[s.t].pts[s.i];s.ay=a.y;s.dy=b.y-a.y;}});
nvTrail=(x,z,h,m)=>{const b=TR.bb;if(x<b[0]||x>b[1]||z<b[2]||z>b[3])return h;const l=TR.G.get(trK(Math.floor(x/TR.C),Math.floor(z/TR.C)));let near=99;
  for(const p of TR.pads){const d=Math.hypot(x-p.x,z-p.z);if(d>p.r+30)continue;const e=Math.max(0,d-p.r);h=clamp(h,p.h-e*1.25,p.h+(p.open?e*.08+Math.max(0,e-13)*1.3:e*1.45));near=Math.min(near,e);}
  if(l){let hi=1e9,lo=-1e9,bd=1e9,y=0;for(let i=0;i<l.length;i++){const s=l[i];let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;t=t<0?0:t>1?1:t;const ex=s.ax+t*s.dx-x,ez=s.az+t*s.dz-z,d=Math.sqrt(ex*ex+ez*ez),py=s.ay+t*s.dy,e=Math.max(0,d-TR.W-.18);if(d<bd){bd=d;y=py;}if(e<12){hi=Math.min(hi,py+1.5*e);lo=Math.max(lo,py-1.3*e);}}
    if(bd<14){h=Math.max(lo,Math.min(h,hi));h=lerp(y,h,smooth(TR.W,TR.W+.55,bd));}near=Math.min(near,bd);}
  const k=beckAt(x,z);if(k&&k.d<4)h=Math.min(h,k.y-.25+1.15*Math.max(0,k.d-.55));
  /* the coarse ground goes out of the way beneath the fine */
  if(m>5&&near<30)h-=1.7*smooth(29,29-m*.75,near);return h;};
/* on the bridges you're on the boards, not in the water */
{const d0=deckAt;deckAt=(x,z,y)=>{if(z<TR.bb[3]&&z>TR.bb[2]&&x>TR.bb[0]&&x<TR.bb[1])for(const b of TR.bridge){const dx=x-b.x,dz=z-b.z,u=dx*b.tx+dz*b.tz,v=-dx*b.tz+dz*b.tx;if(Math.abs(u)<b.L&&Math.abs(v)<b.W&&(y===undefined||y>b.y-1.1))return b.y+.05;}return d0?d0(x,z,y):null;};}
TR.ok=TR.P.length>0;}

/* ================= what you see ================= */
if(TR.ok){
/* how trodden it is, as a colour: the ground shader reads it back out of the red channel (terrain.js) */
const trod=d=>.695-.6*smooth(1.30,.30,d);
/* the beck: dark water between the ice, and a few stones it goes round */
/* the red of its colour is how white it is */
const beckMat=waterFX(new THREE.MeshPhongMaterial({color:0xffffff,vertexColors:true}),{key:'beck',how:`{float e=vColor.r;wtLook(vec2(vWP.x*.8+vWP.z*.6,vWP.z*.8-vWP.x*.6)+uTime*vec2(-.5,.9)+vWP.y*.7,vec4(0.,.10,.24,.22),vec3(.24,.29,.24),vec3(.055,.095,.100),.8,.35,smoothstep(.25,.95,e)*.9);}`});
const cairnG=(()=>{const p=new GB(),r=mulberry(41);let y=-.1;for(let k=0;k<7;k++){const R=.42-.05*k,h=.13+r()*.05,n=k<3?4:k<5?2:1;for(let i=0;i<n;i++){const a=i/n*6.28+k,o=n>1?R*.55:0,g=new THREE.DodecahedronGeometry(1,0),v=.40+.16*r();p.geo(g,C=>C.setRGB(v*1.02,v,v*.96),new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a)*o,y+h*.5,Math.sin(a)*o),new THREE.Quaternion().setFromEuler(new THREE.Euler(r()*.3,r()*6,r()*.3)),new THREE.Vector3(R*.78,h*.75,R*.70)));}y+=h*.95;}p.geo(new THREE.SphereGeometry(.13,8,5,0,6.29,0,1.5),C=>C.setRGB(.74,.79,.86),new THREE.Matrix4().makeScale(1,.5,1).setPosition(0,y,0));return p.build();})();
const markG=(()=>{const p=new GB();p.tube([0,-.6,0],[0,.72,0],.055,.05,7,0x6a4c32);for(const[a,b,c]of[[.72,.86,0xc4281e],[.86,1.0,0xf2f0ea],[1.0,1.14,0xc4281e]])p.tube([0,a,0],[0,b,0],.056,.056,7,c);p.tube([0,1.14,0],[0,1.19,0],.06,.03,7,0xd4dce8,true);return p.build();})();
const rockG=(()=>{const p=new GB(),g=new THREE.IcosahedronGeometry(1,1),P_=g.attributes.position;for(let i=0;i<P_.count;i++){const x=P_.getX(i),y=P_.getY(i),z=P_.getZ(i),k=.82+.32*vnoise(x*2.3+9,y*2.1+z*1.7+5);P_.setXYZ(i,x*k*.62,y*k*.48+.14,z*k*.44);}g.computeVertexNormals();p.geo(g,(C,x,y,z)=>{const v=.36+.14*vnoise(x*9+30,z*9+y*5);C.setRGB(v*1.03,v,v*.97);if(y>.44)C.setRGB(.74,.79,.86);if(z>.26&&Math.abs(x)<.30&&y>.0&&y<.44)C.set(Math.abs(y-.22)<.075?0xf2f0ea:0xc4281e);});return p.build();})();
const logG=(()=>{const p=new GB();p.tube([-.80,0,0],[.80,0,0],.085,.08,8,0x6f5036,true);p.tube([.80,0,0],[-.80,0,0],.08,.085,8,0x8a6a48,true);p.box(-.72,.055,-.055,.72,.088,.045,0xb9bfc8);return p.build();})();
/* a wooden finger post. arms: [where to, a line under it, towards x, towards z] */
const armT=(a,b)=>canTex(640,120,(g,w,h)=>{g.fillStyle='#7a5636';g.fillRect(0,0,w,h);g.fillStyle='rgba(50,30,16,.35)';for(let k=0;k<9;k++)g.fillRect(0,(k*37%h),w,1.5+k%3);g.fillStyle='#c4281e';g.fillRect(w-74,0,20,h);g.fillRect(w-34,0,34,h);g.fillStyle='#f2f0ea';g.fillRect(w-54,0,20,h);
  g.fillStyle='#fbf2da';g.textBaseline='middle';let px=58;do g.font='800 '+px+'px Rubik, sans-serif';while(g.measureText(a).width>w-110-(b?120:0)&&(px-=2)>18);g.fillText(a,20,h*.53);if(b){g.textAlign='right';g.font='700 40px Rubik, sans-serif';g.fillText(b,w-92,h*.55);}});
function finger(x,z,arms,o){o=o||{};const y=groundH(x,z),g=new THREE.Group(),p=new GB(),H=1.55+.30*arms.length;p.tube([0,-.7,0],[0,H+.12,0],.075,.07,8,0x5f4229);p.tube([0,H+.12,0],[0,H+.26,0],.11,.02,8,0xd4dce8,true);
  arms.forEach(([a,b,tx,tz],k)=>{const yy=H-.10-k*.30,rot=Math.atan2(-(tz-z),tx-x),w=1.42,m=new THREE.MeshLambertMaterial({map:armT(a,b),emissive:0xffffff,emissiveIntensity:.05});m.emissiveMap=m.map;p.at(0,yy,0,rot);p.box(.06,-.13,-.02,w,.13,.02,0x6a4a2e,true);p.tri([w,-.13,.02],[w+.16,0,.02],[w,.13,.02],0xc4281e);p.tri([w,-.13,-.02],[w,.13,-.02],[w+.16,0,-.02],0xc4281e);p.box(.06,.13,-.03,w,.165,.03,0xd4dce8);p.m=null;
    for(const s of[1,-1]){const G=new THREE.PlaneGeometry(w-.06,.26);const q=new THREE.Mesh(G,s>0?m:armBack(a,b)),c=Math.cos(rot),n=Math.sin(rot),X=.06+(w-.06)/2;q.position.set(X*c+s*.024*n,yy,-X*n+s*.024*c);q.rotation.y=rot+(s>0?0:Math.PI);g.add(q);}});
  const M=new THREE.Mesh(p.build(),furnMat);M.castShadow=true;g.add(M);g.position.set(x,y,z);scene.add(g);TR.things.push(g);addCirc(x,z,.12);}
/* the other face of the arm, where the point is on the left */
const armBack=(a,b)=>{const t=canTex(640,120,(g,w,h)=>{g.fillStyle='#74512f';g.fillRect(0,0,w,h);g.fillStyle='rgba(50,30,16,.35)';for(let k=0;k<9;k++)g.fillRect(0,(k*41%h),w,1.5+k%3);g.fillStyle='#c4281e';g.fillRect(54,0,20,h);g.fillRect(0,0,34,h);g.fillStyle='#f2f0ea';g.fillRect(34,0,20,h);g.fillStyle='#fbf2da';g.textBaseline='middle';let px=58;do g.font='800 '+px+'px Rubik, sans-serif';while(g.measureText(a).width>w-110-(b?120:0)&&(px-=2)>18);g.fillText(a,90,h*.53);if(b){g.textAlign='right';g.font='700 40px Rubik, sans-serif';g.fillText(b,w-18,h*.55);}}),m=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveIntensity:.05});m.emissiveMap=t;return m;};
TR.things=[];
const big=(g,m,sh)=>{const M=new THREE.Mesh(g,m);M.receiveShadow=true;if(sh)M.castShadow=GFX.q>=2;return nvBig(M);},T_=k=>TR.P.find(T=>T.k===k),mins=m=>Math.max(1,Math.round(m/1.9/60))+' min';
soon({land:'norvale',x:TR.cx,z:TR.cz,r:2400,must:900},function*(){
  /* 1. the sheet: a corner every 2 m for 30 m either side, in blocks of 80 m */
  const S=2,N=40,bb=TR.bb;for(let X=Math.floor(bb[0]/80)*80;X<bb[1];X+=80)for(let Z=Math.floor(bb[2]/80)*80;Z<bb[3];Z+=80){const near=[];let any=false;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const d=TR.dist(X+i*S,Z+j*S);near.push(d);if(d<30)any=true;}if(!any)continue;yield;
    const H=new Float32Array((N+3)*(N+3)),at=new Int32Array((N+1)*(N+1)).fill(-1),pos=[],nor=[],col=[],aF=[],idx=[],ice=[];for(let j=0;j<=N+2;j++){for(let i=0;i<=N+2;i++){const x=X+(i-1)*S,z=Z+(j-1)*S;H[j*(N+3)+i]=TR.dist(x,z)<34?groundH(x,z):NaN;}if(j%8===7)yield;}
    for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const d=near[j*(N+1)+i];if(d>=30)continue;const k=(j+1)*(N+3)+i+1,x=X+i*S,z=Z+j*S;let h=H[k];const dx=(H[k+1]-H[k-1])||0,dz=(H[k+N+3]-H[k-N-3])||0,l=Math.hypot(dx,2*S,dz);nvRaw(x,z);const bk=TR.beckAt(x,z);h-=1.2*smooth(3.3,2.9,d)+(NVI.ice?.5:0)+(d>28?1.1*smooth(28,30,d):0)-(bk&&bk.d<2.6?-.3:0);at[j*(N+1)+i]=pos.length/3;pos.push(i*S,h,j*S);nor.push(-dx/l,2*S/l,-dz/l);col.push(.7,.74,.8);aF.push(-1-nvTree(x,z,h,Math.hypot(dx,dz)/(2*S)));}
    for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const a=at[(j-1)*(N+1)+i-1],b=at[(j-1)*(N+1)+i],c=at[j*(N+1)+i-1],d=at[j*(N+1)+i];if(a>=0&&b>=0&&c>=0)idx.push(a,c,b);if(b>=0&&c>=0&&d>=0)idx.push(b,c,d);}
    if(!idx.length)continue;const g=new THREE.BufferGeometry();for(const[k,A,s]of[['position',pos,3],['normal',nor,3],['color',col,3],['aF',aF,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(A,s));g.setIndex(idx);const m=new THREE.Mesh(g,terrainMat);m.position.set(X,0,Z);m.receiveShadow=true;nvBig(m);}
  /* 2. the path itself, and the snow to either side of it, following your feet exactly */
  const O=[-5.9,-4.7,-3.6,-2.5,-1.7,-1.25,-.95,-.72,-.45,-.15,.15,.45,.72,.95,1.25,1.7,2.5,3.6,4.7,5.9],ribbon=(P_,o)=>{const pos=[],nor=[],col=[],aF=[],idx=[],n=O.length,x0=P_[0].x,z0=P_[0].z,G=(x,z)=>groundH(x,z);
    P_.forEach((p,i)=>{for(let k=0;k<n;k++){const x=p.x-p.tz*O[k],z=p.z+p.tx*O[k],h=G(x,z)-(k&&k<n-1?0:.30),hx=G(x+.4,z)-G(x-.4,z),hz=G(x,z+.4)-G(x,z-.4),l=Math.hypot(hx,.8,hz);pos.push(x-x0,h+(o||0),z-z0);nor.push(-hx/l,.8/l,-hz/l);col.push(trod(TR.dist(x,z)),.74,.8);aF.push(-1);if(i&&k){const a=(i-1)*n+k-1,c=i*n+k-1;idx.push(a,a+1,c,a+1,c+1,c);}}});
    const g=new THREE.BufferGeometry();for(const[k,A,s]of[['position',pos,3],['normal',nor,3],['color',col,3],['aF',aF,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(A,s));g.setIndex(idx);const m=new THREE.Mesh(g,terrainMat);m.position.set(x0,0,z0);m.receiveShadow=true;nvBig(m);};
  for(const T of TR.P)for(let i=0;i<T.n-1;i+=40){yield;ribbon(T.pts.slice(i,Math.min(T.n,i+41)));}
  yield;
  /* 3. steps where it's steep, a rope where there's a drop on a bend, and red and white all the way */
  const logs=[],marks=[],rocks=[],cairns=[],inst=(geo,mat,L,sh)=>{if(!L.length)return;const m=new THREE.InstancedMesh(geo,mat,L.length);L.forEach((q,i)=>{_gp.set(q.x,q.y,q.z);_ge.set(q.rx||0,q.rot,0);_gq.setFromEuler(_ge);_gm.compose(_gp,_gq,_gs.setScalar(q.s||1));m.setMatrixAt(i,_gm);});m.frustumCulled=false;m.castShadow=!!sh;m.receiveShadow=true;scene.add(m);TR.things.push(m);};
  for(const T of TR.P){let ls=-9,lm=20,c=0;for(let i=2;i<T.n-2;i++){const p=T.pts[i],g=Math.abs(p.g);if(g>.27&&p.s-ls>.95){ls=p.s;logs.push({x:p.x,y:p.y+.0,z:p.z,rot:Math.atan2(-p.tz,p.tx)+Math.PI/2});}
      if(p.s-lm>46&&p.s<T.len-14&&!TR.bridge.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<6)){lm=p.s;const up=nvRaw(p.x-p.tz*3,p.z+p.tx*3)>nvRaw(p.x+p.tz*3,p.z-p.tx*3)?1:-1,o=up*1.45,x=p.x-p.tz*o,z=p.z+p.tx*o,q={x,y:groundH(x,z),z,rot:Math.atan2(p.tz*o,-p.tx*o)};
        if(T.k==='way'||T.k==='loop'||c%3===0)marks.push(q);else if(c%3===1)rocks.push({...q,y:q.y+.04,s:.95});else cairns.push({...q,x:p.x+p.tz*o,z:p.z-p.tx*o,y:groundH(p.x+p.tz*o,p.z-p.tx*o)});c++;}}}
  inst(logG,furnMat,logs);inst(markG,furnMat,marks,true);inst(rockG,furnMat,rocks,true);inst(cairnG,furnMat,cairns,true);for(const q of cairns)addCirc(q.x,q.z,.34);yield;
  for(const T of TR.P){if(T.k==='way'||T.k==='loop')continue;const need=T.pts.map((p,i)=>{const a=T.pts[Math.max(0,i-4)],b=T.pts[Math.min(T.n-1,i+4)],k=Math.atan2(a.tx*b.tz-a.tz*b.tx,a.tx*b.tx+a.tz*b.tz);if(Math.abs(k)<.45&&!(T.k==='horn'&&p.s>T.len-46&&p.s<T.len-5))return 0;const s=Math.abs(k)>=.45?(k>0?-1:1):groundH(p.x-p.tz*3,p.z+p.tx*3)<groundH(p.x+p.tz*3,p.z-p.tx*3)?1:-1;return groundH(p.x-p.tz*s*3.2,p.z+p.tx*s*3.2)<p.y-1.1?s:0;});
    const p=new GB(),o=T.pts[0];let last=null;const f=(q,s,y)=>[q.x-q.tz*s*1.12-o.x,y-o.y,q.z+q.tx*s*1.12-o.z];for(let i=0;i<T.n;i++){let s=0;for(let k=-5;k<=5;k++)s=s||need[i+k]||0;if(!s){last=null;continue;}const q=T.pts[i];if(last&&last.s===s&&q.s-last.q.s<2.3)continue;const y=groundH(q.x-q.tz*s*1.12,q.z+q.tx*s*1.12);
      p.tube(f(q,s,y-.6),f(q,s,y+1.02),.05,.045,6,0x6a4c32);p.tube(f(q,s,y+1.02),f(q,s,y+1.07),.055,.02,6,0xd4dce8,true);if(last&&last.s===s)for(const h of[.52,.94]){let A=f(last.q,s,last.y+h);for(let k=1;k<=4;k++){const t=k/4,E=f(q,s,y+h),B0=f(last.q,s,last.y+h),B_=[lerp(B0[0],E[0],t),lerp(B0[1],E[1],t)-.10*Math.sin(t*Math.PI),lerp(B0[2],E[2],t)];p.tube(A,B_,.016,.016,5,0xc9b283);A=B_;}}last={q,s,y};}
    if(p.k){const m=new THREE.Mesh(p.build(),furnMat);m.position.set(o.x,o.y,o.z);m.castShadow=GFX.q>=2;nvBig(m);}yield;}
  /* 4. the beck, and the footbridge over it */
  {const B=TR.beck,pos=[],nor=[],col=[],idx=[],W=[-1.05,-.62,0,.62,1.05],n=W.length;B.forEach((p,i)=>W.forEach((w,k)=>{const q=.8+.35*vnoise(p.s*.35,3+k);pos.push(p.x-p.tz*w*q-B[0].x,p.y+.02-B[0].y,p.z+p.tx*w*q-B[0].z);nor.push(0,1,0);const e=k===0||k===4?1:k===2?.02:.22+.3*vnoise(p.s*.6,9);col.push(e,e,e);if(i&&k){const a=(i-1)*n+k-1,c=i*n+k-1;idx.push(a,a+1,c,a+1,c+1,c);}}));
    const g=new THREE.BufferGeometry();for(const[k,A,s]of[['position',pos,3],['normal',nor,3],['color',col,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(A,s));g.setIndex(idx);const m=big(g,beckMat);m.position.set(B[0].x,B[0].y,B[0].z);m.updateMatrix();m.updateMatrixWorld(true);
    const L=[],r=mulberry(77);for(let i=3;i<B.length-2;i+=2){const p=B[i],o=(r()<.5?-1:1)*(1.0+r()*.9),x=p.x-p.tz*o,z=p.z+p.tx*o;if(TR.dist(x,z)<1.8)continue;L.push({x,y:groundH(x,z)-.05,z,rot:r()*6,s:.35+r()*.5});}inst(cairnStone,furnMat,L);}
  for(const b of TR.bridge){const p=new GB(),L=b.L;for(let u=-L+.02;u<L-.1;u+=.26)p.box(-.85,-.03,u,.85,.05,u+.235,Math.round(u/.26)%2?0x7d5c3e:0x8a6846,true);for(const s of[-1,1]){p.tube([s*.62,-.13,-L-.2],[s*.62,-.13,L+.2],.11,.11,7,0x5f4229);for(const u of[-L+.15,0,L-.15])p.tube([s*.80,-.1,u],[s*.80,1.0,u],.045,.045,6,0x6a4c32);p.tube([s*.80,.98,-L],[s*.80,.98,L],.045,.045,6,0x8a6846,true);p.tube([s*.80,.52,-L],[s*.80,.52,L],.03,.03,6,0x8a6846);p.box(s*.80-.05,1.02,-L,s*.80+.05,1.06,L,0xd4dce8);const x=b.x-b.tz*s*.85,z=b.z+b.tx*s*.85;addRect(x,z,.05,L,Math.atan2(b.tx,b.tz),b.y-1.5,b.y+1);}
    const m=big(p.build(),furnMat,true);m.position.set(b.x,b.y,b.z);m.rotation.y=Math.atan2(b.tx,b.tz);m.updateMatrix();m.updateMatrixWorld(true);}
  yield;
  /* 5. signs. Times are at a walk, worked out from the real lengths */
  const W=T_('way'),R=T_('loop'),U=T_('horn'),C=T_('hut'),A=T_('across'),ls=(T,p)=>{let b=T.pts[0];for(const q of T.pts)if(Math.hypot(q.x-p.x,q.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z))b=q;return b.s;},sb=ls(R,TR.jb),sc=ls(R,TR.jc),way=(a,b)=>Math.min(Math.abs(a-b),R.len-Math.abs(a-b)),pa=(T,s)=>{let i=0;while(i<T.n-1&&T.pts[i].s<s)i++;return[T.pts[i].x,T.pts[i].z];},side=(T,s,o)=>{const q=T.pts.find(q=>q.s>=s)||T.pts[T.n-1];return[q.x-q.tz*o,q.z+q.tx*o];},sj=ls(U,TR.jd),up=U.len;
  {const[x,z]=side(W,9,1.9);finger(x,z,[['Murmelsee',mins(W.len),...pa(W,30)],['Pfiffhorn '+TR.topM,mins(W.len+way(sb,0)+up),...pa(W,30)],['L\u00f6ffel Hut',mins(W.len+way(sc,0)+C.len),...pa(W,30)]]);}
  {const[x,z]=side(W,W.len-6,1.9);finger(x,z,[['Tindal',mins(W.len),...pa(W,W.len-40)],['Round the lake',mins(R.len),...pa(R,26)],['Pfiffhorn',mins(way(sb,0)+up),...pa(R,sb<R.len/2?26:R.len-26)],['L\u00f6ffel Hut',mins(way(sc,0)+C.len),...pa(R,sc<R.len/2?26:R.len-26)]]);}
  {const[x,z]=side(U,5,1.8);finger(x,z,[['Pfiffhorn',mins(up),...pa(U,40)],['Tindal',mins(way(sb,0)+W.len),...pa(R,sb<R.len/2?sb-25:sb+25)]]);}
  {const[x,z]=side(C,5,1.8);finger(x,z,[['L\u00f6ffel Hut',mins(C.len),...pa(C,24)],['Tindal',mins(way(sc,0)+W.len),...pa(R,sc<R.len/2?sc-25:sc+25)]]);}
  {const[x,z]=side(C,C.len-3.5,2.1);finger(x,z,[['Ridge path',mins(A.len),...pa(A,30)],['Pfiffhorn',mins(A.len+up-sj),...pa(A,30)],['Murmelsee',mins(C.len),...pa(C,C.len-20)]]);}
  {const[x,z]=side(A,A.len-4,1.9);finger(x,z,[['Pfiffhorn',mins(up-sj),...pa(U,sj+16)],['L\u00f6ffel Hut',mins(A.len),...pa(A,A.len-30)],['Murmelsee',mins(sj),...pa(U,sj-16)]]);}
  yield;
  /* the board at the start, and two bollards a motorcycle won't go between */
  {const[x,z]=side(W,12,-2.2),q=W.pts[10],y=groundH(x,z),g=new THREE.Group(),p=new GB();for(const s of[-.82,.82])p.tube([s,-.6,0],[s,1.95,0],.06,.055,7,0x5f4229);p.box(-.80,.78,-.04,.80,1.78,.03,0x6a4a2e,true);nvTrap(p,'x',.16,1,-.98,0,1.80,1.80,1.84,2.12,0x5f4229);
    for(const s of[-1,1]){const a=[-.98*s,1.80,.22],c=[-.98*s,1.80,-.22],d=[0,2.14,-.22],e=[0,2.14,.22];s>0?p.quad(a,e,d,c,0xcfd8e6):p.quad(e,a,c,d,0xcfd8e6);s>0?p.quad(e,a,c,d,0x5f4229):p.quad(a,e,d,c,0x5f4229);}g.add(new THREE.Mesh(p.build(),furnMat));
    const t=canTex(1024,640,(c,w,h)=>{c.fillStyle='#efe6cc';c.fillRect(0,0,w,h);c.fillStyle='#7a2434';c.fillRect(0,0,w,96);c.fillStyle='#fff';c.font='800 54px Rubik, sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText('FOOTPATHS OF TINDAL',w/2,50);
      const X=q=>560+(q-TR.bb[0])/(TR.bb[1]-TR.bb[0])*430,Z=q=>112+(q-TR.bb[2])/(TR.bb[3]-TR.bb[2])*512,k=Math.min(430/(TR.bb[1]-TR.bb[0]),512/(TR.bb[3]-TR.bb[2])),PX=x=>775+(x-TR.cx)*k,PZ=z=>368+(z-TR.cz)*k;c.fillStyle='#d9d6c4';c.fillRect(550,108,460,520);c.fillStyle='#9cc4d8';c.beginPath();NVL.find(l=>l.name==='Murmelsee').P.forEach((q,i)=>i?c.lineTo(PX(q[0]),PZ(q[1])):c.moveTo(PX(q[0]),PZ(q[1])));c.fill();c.lineJoin='round';for(const T of TR.P){c.beginPath();T.pts.forEach((q,i)=>i?c.lineTo(PX(q.x),PZ(q.z)):c.moveTo(PX(q.x),PZ(q.z)));c.strokeStyle='#c4281e';c.lineWidth=6;c.setLineDash([12,7]);c.stroke();}c.setLineDash([]);
      c.fillStyle='#2a2018';c.font='700 24px Rubik, sans-serif';c.fillText('Pfiffhorn',PX(TR.top.x)+4,PZ(TR.top.z)-16);c.fillText('Hut',PX(TR.hut.x)+44,PZ(TR.hut.z));c.fillText('Tindal',PX(TR.start.x)-60,PZ(TR.start.z)+8);
      c.textAlign='left';const L=[['Round the Murmelsee','Flat. Suitable for grandmothers, though ours prefer the other one.'],['The Pfiffhorn','Not flat.'],['The L\u00f6ffel Hut','A stove, a bench and a kettle. In that order.']];let y=140;for(const[a,b]of L){c.fillStyle='#7a2434';c.font='800 32px Rubik, sans-serif';c.fillText(a,28,y);c.fillStyle='#2a2018';c.font='500 25px Rubik, sans-serif';let s='',yy=y+36;for(const w_ of b.split(' ')){if(c.measureText(s+w_).width>490){c.fillText(s,28,yy);s='';yy+=31;}s+=w_+' ';}c.fillText(s,28,yy);y=yy+58;}
      c.font='italic 500 23px Rubik, sans-serif';c.fillText('Follow the red and white. Times are at a walk.',28,556);c.fillText('No motorcycles. We\'ll hear you.',28,592);});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.52,.95),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.12}));m.position.set(0,1.28,.036);g.add(m);const f=pa(W,3);g.position.set(x,y,z);g.rotation.y=Math.atan2(f[0]-x,f[1]-z);scene.add(g);TR.things.push(g);addRect(x,z,.9,.08,g.rotation.y);
    TR.spots.push({x,z,y,r:2.1,p:'E: Read the board',f:trBoard});
    const bp=new GB();for(const o of[-.52,.52]){const[a,b]=side(W,16,o),yy=groundH(a,b);bp.tube([a-x,yy-.5-y,b-z],[a-x,yy+.85-y,b-z],.075,.07,8,0x6a4c32);bp.tube([a-x,yy+.62-y,b-z],[a-x,yy+.72-y,b-z],.078,.078,8,0xf2f0ea);bp.tube([a-x,yy+.85-y,b-z],[a-x,yy+.92-y,b-z],.075,.03,8,0xd4dce8,true);addCirc(a,b,.09);}const bm=new THREE.Mesh(bp.build(),furnMat);bm.position.set(x,y,z);scene.add(bm);TR.things.push(bm);}
  /* 6. benches where you'd want one: two by the water, two on the way up */
  const benchAt=(T,s,o,lx,lz)=>{const[x,z]=side(T,s,o),q=T.pts.find(q=>q.s>=s),y=groundH(x,z),rot=Math.atan2(-(lx-x),-(lz-z))+Math.PI,p=new GB();p.at(0,0,0,0);p.box(-.8,.42,-.2,.8,.48,.2,0x8a6846,true);p.box(-.8,.62,-.26,.8,.86,-.20,0x8a6846,true);p.box(-.8,.86,-.27,.8,.90,-.19,0xd4dce8);for(const e of[-.62,.62]){p.box(e-.05,-.5,-.16,e+.05,.42,.16,0x5f4229);p.box(e-.04,.42,-.26,e+.04,.86,-.2,0x5f4229);}for(const e of[-.36,.36])p.seat(e,.02,Math.PI,.48);const m=new THREE.Mesh(p.build(),furnMat);m.castShadow=true;m.position.set(x,y,z);m.rotation.y=rot;scene.add(m);TR.things.push(m);addRect(x,z,.8,.26,rot);
    for(const e of[-.36,.36])SEATS.push({x:x+Math.cos(rot)*e,y:y+.005,z:z-Math.sin(rot)*e,yaw:rot+Math.PI});};
  {const l=NVL.find(l=>l.name==='Murmelsee'),lx=(l.bb[0]+l.bb[1])/2,lz=(l.bb[2]+l.bb[3])/2;benchAt(R,22,2.0*(inPoly(...side(R,22,6),l.P)?-1:1),lx,lz);benchAt(R,R.len*.36,2.0*(inPoly(...side(R,R.len*.36,7),l.P)?-1:1),lx,lz);const v=(T,s)=>{const q=T.pts.find(q=>q.s>=s),o=groundH(q.x-q.tz*4,q.z+q.tx*4)>groundH(q.x+q.tz*4,q.z-q.tx*4)?1.75:-1.75;benchAt(T,s,o,q.x+q.tz*Math.sign(o)*50,q.z-q.tx*Math.sign(o)*50);};v(A,A.len*.45);}
  /* 7. the top: a cross on its stays, a bench, and a tin box with the book in it */
  {const t=TR.top,p=new GB(),D=0x6a4a30,q=U.pts[U.n-8],ax=Math.atan2(20900-t.x,-30880-t.z);p.at(0,0,0,ax);p.box(-.13,-.8,-1.63,.13,4.5,-1.37,D);p.box(-1.15,3.15,-1.61,1.15,3.40,-1.39,D,true);p.box(-.16,4.5,-1.66,.16,4.58,-1.34,0xd4dce8);p.box(-1.15,3.40,-1.62,1.15,3.46,-1.38,0xd4dce8);for(const s of[[-1.5,-2.6],[1.5,-2.6],[0,.35-1]])p.tube([0,2.9,-1.5],[s[0],-.35,s[1]],.014,.014,5,0x8d949b);
    for(let k=0;k<9;k++){const a=k*.7;p.geo(new THREE.DodecahedronGeometry(.27+.06*(k%3),0),C=>C.setRGB(.42,.41,.40),new THREE.Matrix4().setPosition(Math.cos(a)*.42,.03,-1.5+Math.sin(a)*.42));}
    p.box(-.30,.95,-1.36,.30,1.32,-1.12,0x5d646b,true);p.box(-.33,1.32,-1.38,.33,1.36,-1.06,0x7a8188,true);p.box(-.20,1.36,-1.36,.24,1.40,-1.10,0x8a2a3a,true);p.box(-.19,1.40,-1.35,.23,1.41,-1.11,0xf4eedc,true);p.m=null;const m=big(p.build(),furnMat,true);m.position.set(t.x,t.y,t.z);m.updateMatrix();m.updateMatrixWorld(true);const c=Math.cos(ax),s=Math.sin(ax),w=(a,b)=>[t.x+a*c+b*s,t.z-a*s+b*c];{const[a,b]=w(0,-1.5);addCirc(a,b,.4);}const[a,b]=w(0,-1.0);TR.spots.push({x:a,z:b,y:t.y,r:1.9,p:'E: Sign the guest book',f:trBook});
    {const[x,z]=w(-2.3,-.6),B=new GB();B.box(-.8,.40,-.2,.8,.46,.2,0x8a6846,true);for(const e of[-.6,.6])B.box(e-.18,-.4,-.17,e+.18,.40,.17,0x77726a);const M=new THREE.Mesh(B.build(),furnMat),rot=ax;M.position.set(x,groundH(x,z),z);M.rotation.y=rot;scene.add(M);TR.things.push(M);addRect(x,z,.8,.22,rot);for(const e of[-.36,.36])SEATS.push({x:x+Math.cos(rot)*e,y:groundH(x,z)-.015,z:z-Math.sin(rot)*e,yaw:rot+Math.PI});}}
  yield;yield*trHut();
  for(const m of TR.things)if(m.isInstancedMesh)m.updateMatrixWorld();TR.up=true;});
/* a plain boulder for the beck */
const cairnStone=(()=>{const p=new GB(),g=new THREE.IcosahedronGeometry(.6,1);p.geo(g,(C,x,y,z)=>{const v=.30+.15*vnoise(x*5+9,z*5+y*4);C.setRGB(v,v,v*1.02);if(y>.28)C.setRGB(.72,.77,.85);},new THREE.Matrix4().makeScale(1.2,.7,1));return p.build();})();

/* ---- the L\u00f6ffel Hut. One room, one of the homes' sort of building (nvtown.js) with no doors to shut ---- */
function*trHut(){const h=TR.hut;NVSITES.trhut={x:h.x,z:h.z,ox:h.ox,oz:h.oz,y:h.y,front:{x:h.x,z:h.z-5}};const B=nvBuilding('trhut','The L\u00f6ffel Hut'),W=[13,0xa87c4e],RF={w:3.0,H:2.52,rise:1.55};B.seed=.63;B.wallC=new THREE.Color(0x6b4a30);B.wallS=10.9;
  B.levels=[{y:.12,fy:.4,ch:2.3,trim:0x7a5636,amb:0x6a5842,lampC:0xffcf94,rooms:[{x0:-2.3,x1:2.3,z0:-1.9,z1:1.9,floor:[1,0x8a6242],wall:W,ceil:0xb98f60}],
    walls:[{ax:'x',at:2.05,a:-2.3,b:2.3,ea:.3,eb:.3,out:1,y0:-1.4,top:2.4,h:[{a:1.05,b:1.95,y0:0,y1:2.05,k:'gap'},hWin(-1.75,.35,.85,1.95,{n:2})]},{ax:'x',at:-2.05,a:-2.3,b:2.3,ea:.3,eb:.3,out:-1,y0:-1.4,top:2.4},{ax:'z',at:-2.45,a:-1.9,b:1.9,out:-1,y0:-1.4,top:2.4,h:[hWin(-.5,.8,.95,1.95)]},{ax:'z',at:2.45,a:-1.9,b:1.9,out:1,y0:-1.4,top:2.4}],
    zones:[[-2.3,2.3,-1.9,1.9],[1.05,1.95,1.85,2.45]],lamps:[[-.8,1.9,.2,1.2],[1.6,1.0,-1.0,1.0]],
    nv:[{x:1.55,z:-.95,r:1.35,p:'E: Put the kettle on',f:trTea},{x:.75,z:1.2,r:.95,p:'E: Read the hut rules',f:trRules}],
    furnish(b,g,e,r){HF.stove(b,2.28,-1.15,-Math.PI/2,2.3);
      /* the kettle that lives on it, and mugs on a shelf over the logs */
      b.st(9);b.tube([1.92,.82,-1.15],[1.92,1.02,-1.15],.12,.09,14,0x3f5f7a,true);b.tube([1.92,1.02,-1.15],[1.92,1.06,-1.15],.03,.02,8,0x22252a,true);b.tube([1.82,.88,-1.15],[1.72,1.02,-1.15],.022,.014,6,0x3f5f7a);b.tube([1.92,1.0,-1.24],[1.92,1.16,-1.15],.008,.008,4,0x22252a);b.tube([1.92,1.16,-1.15],[1.92,1.0,-1.06],.008,.008,4,0x22252a);
      b.st(7);b.box(.1,1.45,-1.9,1.2,1.48,-1.68,0x7c5232,true);for(let k=0;k<6;k++){b.st(0);b.tube([.22+k*.17,1.48,-1.79],[.22+k*.17,1.57,-1.79],.04,.045,10,[0xc4523e,0xf0ece2,0x3f7686,0xd8a23a,0x5a7a4a,0xf0ece2][k],true);}
      b.st(9);for(let k=0;k<9;k++){const x=.18+k*.12;b.tube([x,1.40,-1.88],[x,1.24,-1.88],.006,.006,4,0xc9ccd0);b.ball(x,1.22,-1.88,.024,0xc9ccd0,.03);}   /* the spoons */
      HFN.stamm(b,-2.28,-1.88,2.1,2.5,0x9a3f34);HF.table(b,-.95,-.55,.52,.62,0x9a7048);foodAt(g,'mug',-1.1,.77,-.75,.12);foodAt(g,'mug',-.75,.77,-.3,.12);foodAt(g,'cookie-chocolate',-.9,.77,-.5,.16);HFN.lampM(b,-1.25,.77,-.2);HF.lamp(b,-.9,-.4,1.75,2.3,0x9a3f34);
      HF.rug(b,.0,1.5,.2,1.3,0x7a2434,0xd9c9a0);HFN.logs(b,.25,-1.88,0,.35,.8);HFN.skis(b,-2.27,1.55,1.25,Math.PI/2,0x9a5a34);
      picMesh(g,canTex(512,420,(c,w,h)=>{c.fillStyle='#efe6cc';c.fillRect(0,0,w,h);c.fillStyle='#7a2434';c.font='800 46px Georgia, serif';c.textAlign='center';c.fillText('Hut Rules',w/2,58);c.fillStyle='#2a2018';c.textAlign='left';c.font='24px Georgia, serif';['1. Wipe your boots.','2. Shut the door.','3. If you find the door, tell Gretl.','4. Last one out feeds the stove.','5. Spoons are counted.'].forEach((s,i)=>c.fillText(s,34,118+i*56));}),.62,.51,.62,1.5,1.885,Math.PI);}}];
  buildLevel(B,0);yield;
  const p=new GB(true);nvRoof(p,{...RF,z0:-2.95,z1:3.55,ov:.55,seed:.63,T:.44});p.box(-2.66,-3.2,-2.26,2.66,.06,2.26,NVH.stone);const col=new THREE.Color(0x6b4a30);for(const[z,s]of[[2.20,1],[-2.20,-1]])for(const[a,c]of[[-2.6,0],[0,2.6]])nvTrap(p,'x',z,s,a,c,2.38,2.38,nvRoofY(RF,a),nvRoofY(RF,c),col,[10.9,.63,.5]);
  nvChim(p,B,1.95,-1.15,2.9,1.45,.26);for(const s of[-1,1])p.tube([s*2.5,2.36,2.2],[s*2.5,1.75,2.2],.05,.05,5,NVH.beam);
  /* a step, a bench against the wall with the whole pass in front of it, wood under the eaves and the sign */
  p.box(.95,-.5,2.2,2.05,.06,2.95,0x8a857b);p.box(-1.75,.42,2.32,.45,.48,2.74,0x8a6846,true);for(const q of[-1.6,.3])p.box(q-.05,-.4,2.36,q+.05,.42,2.70,0x5f4229);for(const q of[-1.35,-.65,.05])p.seat(q,2.55,Math.PI,.48);
  boxB(p,2.66,-1.9,3.05,1.2,-.6,1.35,new THREE.Color(0x93704c),11.7,11.7,11.7,.37);p.box(2.62,1.34,-1.95,3.10,1.46,1.25,NVH.snow);const m=new THREE.Mesh(p.build(),blockMat);m.castShadow=m.receiveShadow=true;B.g.add(m);
  {const s=signBoard('L\u00d6FFEL HUT  '+Math.round(h.y)+' m','#fbf2da','#4a2c1c',1.7,.30,0,[]);s.position.set(-.7,2.05,2.26);B.g.add(s);const q=new GB();q.cbox(1.5,2.22,2.36,.12,.18,.12,0xffffff,true);B.g.add(new THREE.Mesh(q.build(),lampHeadMat));const o=new THREE.Mesh(new THREE.PlaneGeometry(6,5),poolMat);o.rotation.x=-Math.PI/2;o.position.set(1.2,.10,4.2);o.renderOrder=2;B.g.add(o);POOLS.add(o);}
  nvFinish(B,[[-1.75,.45,2.3,2.74],[2.6,3.05,-1.9,1.2]],1.5,3.6,[[-2.9,2.9,-2.5,3.2]]);}

/* ================= what E does up there ================= */
var trTea=()=>{const mk=(l,s,f)=>({label:l,sub:s,price:'Free',act:()=>{closeBoard();f();}});openMenu('The kettle\'s on',[mk('Tea','Black. The milk went up the hill in 1987 and never came down',()=>{P.warm=100;sfx('phone-pop',.6);toast('That\'s better','Tea tastes twice as good at nine hundred metres. Nobody knows why');}),mk('Tea, and dry your gloves on the stove','They\'ll smell of smoke until about Thursday',()=>{P.warm=100;sfx('phone-pop',.6);toast('Warm all the way through','Gloves included');}),{label:'Just warming my hands',sub:'No charge for that either',act:closeBoard}]);};
var trRules=()=>toast('Hut rules','Rule two is "Shut the door". There is no door. Rule three explains');
var trBoard=()=>{const T=k=>TR.P.find(T=>T.k===k),m=l=>Math.max(1,Math.round(l/1.9/60))+' min',w=T('way').len,s=(l,sub,p)=>({label:l,sub,price:p,act:closeBoard});openMenu('Footpaths of Tindal',[s('Round the Murmelsee','There and back, all of it flat. Go quietly past the marmots: they whistle, and then everybody knows',m(w*2+T('loop').len)),s('Up the Pfiffhorn, '+TR.topM,'Up, mostly. A cross, a book to sign and all of Norvale to look at',m(w+90+T('horn').len)),s('To the L\u00f6ffel Hut','A stove, a bench and a kettle. Named after its first spoon',m(w+90+T('hut').len))]);const n=$('boardNote');if(n)n.textContent='One way, at a walk. Halve it if you\'re late';};
}
/* ---- the guest book: [name, when in seconds]. Everybody's, with whatever your mate has heard of as well ---- */
const GBK={l:[],i:0,t:0,cur:null,max:40};
try{const a=JSON.parse(localStorage.getItem('lm-guestbook')||'[]');if(Array.isArray(a))for(const q of a.slice(-GBK.max))if(Array.isArray(q)&&cleanName(q[0])&&q[1]>0)GBK.l.push([cleanName(q[0]),Math.floor(q[1])]);}catch(_){}
function gbkAdd(n,t){if(!n||!(t>0)||GBK.l.some(q=>q[0]===n&&Math.abs(q[1]-t)<2))return false;GBK.l.push([n,t]);GBK.l.sort((a,b)=>a[1]-b[1]);if(GBK.l.length>GBK.max)GBK.l.splice(0,GBK.l.length-GBK.max);try{localStorage.setItem('lm-guestbook',JSON.stringify(GBK.l));}catch(_){}return true;}
/* for coop.js: one entry at a time, a different one every couple of seconds */
function gbkState(){if(!GBK.l.length)return null;const n=performance.now();if(!GBK.cur||n-GBK.t>2000){GBK.t=n;GBK.i=(GBK.i+1)%GBK.l.length;GBK.cur=GBK.l[GBK.l.length-1-GBK.i];}return GBK.cur;}
function gbkHeard(a){if(!Array.isArray(a)||typeof a[0]!=='string'||typeof a[1]!=='number'||a[1]>Date.now()/1000+3600)return;gbkAdd(cleanName(a[0]),Math.floor(a[1]));}
const GBK_OLD=[['Father Anselm, Tindal','"Nearer to Him, and further from the bishop."'],['Mountain Rescue','"Came up for a hat. Found the hat."'],['Gretl, the Pass Caf\u00e9','"Forgot the sandwiches. Went back. Came up again."']];
var trBook=()=>{const me=COOP.name||'Rider',mine=GBK.l.filter(q=>q[0]===me),day=t=>new Date(t*1000).toLocaleDateString('en-GB',{day:'numeric',month:'long'}),last=mine[mine.length-1],again=last&&Date.now()/1000-last[1]<600,nth=q=>{const k=GBK.l.filter(o=>o[0]===q[0]&&o[1]<=q[1]).length;return k===1?'"'+['Made it.','Good view. Bad knees.','Would come again. Not today.','Worth it.'][(q[1]>>3)%4]+'"':'"Up again. That\'s '+k+' times now."';};
  openMenu('Guest book, the Pfiffhorn',[{label:again?'You\'ve signed it':'Sign your name',sub:again?'The ink\'s still wet':'The pen\'s on a string. It\'s been stolen before',off:again,why:'Once is enough for one visit',act:()=>{closeBoard();gbkAdd(me,Math.floor(Date.now()/1000));GBK.i=-1;GBK.t=0;sfx('phone-pop',.4);toast('Signed',mine.length?'That\'s '+(mine.length+1)+' times you\'ve been up here':'You\'re in the book now, '+me);}},
    ...GBK.l.slice(-4).reverse().map(q=>({label:q[0],sub:nth(q),price:day(q[1]),act:closeBoard})),...GBK_OLD.slice(0,Math.max(1,3-Math.floor(GBK.l.length/2))).map(q=>({label:q[0],sub:q[1],price:'Before you',act:closeBoard}))]);};
function trNear(){if(!TR.ok||!P.foot||P.inside||CINE.sit||P.job&&P.job.at==='hand')return null;let b=null,bd=9;for(const s of TR.spots){const d=Math.hypot(s.x-FT.x,s.z-FT.z);if(d<s.r&&d<bd&&Math.abs(s.y-(FT.y||0))<2.5&&s.p){bd=d;b=s;}}return b;}
function trPrompt(pr,live){TR.near=live?trNear():null;TR.show=!!TR.near&&!/E: |Hold /.test(pr);return TR.show?(pr.startsWith('B:')?pr.split('  \u00b7  ')[0]+'  \u00b7  ':'')+TR.near.p:pr;}
function trUse(){const s=TR.near;if(!s||!TR.show||trNear()!==s)return false;s.f();return true;}
/* ---- every frame: the small things only when you're near, a word at the top, and Maud, once ---- */
let _trT=0;function updateTrails(dt,live){if(!TR.ok||(_trT-=dt)>0)return;_trT=.5;const x=bodyX(),z=bodyZ(),d=Math.hypot(x-TR.cx,z-TR.cz),on=d<1500;if(TR.on!==on&&TR.things){TR.on=on;for(const m of TR.things)m.visible=on;}
  if(!live||!on)return;
  /* boots only: a motorcycle bogs down on the path, past the bollards */
  if(!P.foot&&P.v>2.2&&TR.dist(x,z)<1.7&&Math.hypot(x-TR.start.x,z-TR.start.z)>24){P.v=2;if(!TR.bog)toast('Footpath','No motorcycles, it says. The snow agrees');TR.bog=true;}
  if(P.foot&&!TR.said&&Math.hypot(x-TR.top.x,z-TR.top.z)<4){TR.said=true;toast('The Pfiffhorn, '+TR.topM,'That\'s the top. There isn\'t any more of it');}
  if(MSG.told.trails||MSG.step>0&&MSG.step<9||P.job||P.inside||Math.hypot(x-TR.start.x,z-TR.start.z)>420||MSG.q.dispatch.length||MSG.opt.dispatch.length)return;told('trails');
  tell('dispatch',['You\'re in Tindal. If you\'ve half an hour, there are footpaths behind the village. A little lake, a hut with a stove, and a hill called the Pfiffhorn that I went up once.','Red and white paint marks all the way. Leave the bike at the bottom, it won\'t enjoy it.'],[['Put it on my GPS',()=>{const p=placeList().find(p=>p.k==='trail');if(p){setWay(p.way);tell('dispatch',['Done. Take a hat. I say that every time and I\'m always right.']);}},'trails'],['What\'s at the top?',()=>tell('dispatch',['A cross, a book, and a strong wish to sit down.']),'trails']]);}
/* ---- the map ---- */
PLK.trail={name:'Footpaths',near:'Footpaths',col:'#6a4a2e',fg:'#fbf2da',pri:5.05};
PLG.trail={s:'M12 3.600v17.600',f:'M5.600 5h9.800l3.200 2.400l-3.200 2.400H5.600zM18.400 11.400H9.200L6 13.800l3.200 2.400h9.200z'};
NEAR_ORDER.splice(NEAR_ORDER.indexOf('hotel'),0,'trail');
function trailPlaces(add,way){if(!TR.ok)return;const n='Tindal footpaths',s=TR.start;add('trail',n,s.x,s.z,way(n,'trail',s.x,s.z-6,s.y));}
/* the paths themselves, in red and white, once you're anywhere near. g canvas, T world to screen, sc metres a pixel, u pixels to a pixel */
function drawTrails(g,T,sc,u){if(!TR.ok||sc/u>9||Math.hypot(bodyX()-TR.cx,bodyZ()-TR.cz)>4000)return;g.save();g.lineCap='butt';g.lineJoin='round';for(const P_ of TR.P){g.beginPath();for(let i=0;i<P_.n;i+=2){const p=P_.pts[i],[a,b]=T(p.x,p.z);i?g.lineTo(a,b):g.moveTo(a,b);}{const p=P_.pts[P_.n-1];g.lineTo(...T(p.x,p.z));}g.setLineDash([]);g.strokeStyle='#f6f2e6';g.lineWidth=3.6*u;g.stroke();g.strokeStyle='#c4281e';g.lineWidth=2.4*u;g.setLineDash([5*u,4*u]);g.stroke();}g.setLineDash([]);
  if(sc/u<4){g.textAlign='center';g.textBaseline='middle';g.font='800 '+11*u+'px Rubik, sans-serif';g.lineWidth=3*u;g.strokeStyle='rgba(12,10,29,.85)';g.fillStyle='#fbf2da';const l=NVL.find(l=>l.name==='Murmelsee');for(const[n,x,z,o]of[['Pfiffhorn '+TR.topM,TR.top.x,TR.top.z,11],['L\u00f6ffel Hut',TR.hut.x+12,TR.hut.z,10],['Murmelsee',(l.bb[0]+l.bb[1])/2,(l.bb[2]+l.bb[3])/2,0]]){const[a,b]=T(x,z);g.strokeText(n,a,b+o*u);g.fillText(n,a,b+o*u);}}g.restore();}
