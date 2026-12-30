/* ---------- the border ----------
   The kingdom ends at a fence. Where a road goes through there's a border post: other traffic is waved
   on, but a courier licence is only good in Aldmoor, so you're turned round. The one exception is Norvale: show the
   officer a visa (visa.js) and the barrier lifts, for you alone. Your mate needs one of their own. */
const POSTS=[],SOUTH_X=12350,NVBO=2.9;          /* the southern fence runs as far as the sea */
/* the line between the two countries. The land may run on past it (WB can grow), but the fence stays here */
const NZ=-20000,NV_BOX=[13000,30000,-33000];
/* side: which country the bike and you are in. pass: the barrier's up for you: {e: whose lane (1 going out, -1 coming in), d: which way you're going (1 out, -1 home), t} */
const BORD={side:{},pass:null,turn:0,wave:0,nod:0,told:0,np:undefined};
const norPost=()=>BORD.np===undefined?BORD.np=POSTS.find(p=>p.to==='Norvale')||null:BORD.np;
const atLocal=(p,x,z)=>{const dx=x-p.x,dz=z-p.z;return[dx*p.tz-dz*p.tx,dx*p.tx+dz*p.tz];};   /* +x: left as you leave, +z: outward */
/* through the lane whose barrier is up for you, and nowhere else */
function postOpen(x,z){const p=norPost(),q=BORD.pass;if(!p||!q)return false;const[lx]=atLocal(p,x,z);if(Math.abs(lx)>p.H+.6)return false;const a=p.arms.find(a=>a.e===q.e);return lx*q.e>-.4&&a.k>.55;}
function borderHold(x,z,R,who){let hx=x,hz=z;const m=1.1+R;
  {const q=LANDX.length&&yuHold(x,z,m,who);if(q)return q;}      /* the great gate of Yunhai: js/am/yunhai.js */
  const G=LANDX.length&&x>WB.x1-60?inlandHold(x,z,m,who):null;if(G){if(G.over)return G;if(G.hit){x=G.x;z=G.z;hx=x;hz=z;}}
  const h=LANDX.length&&(x>WB.x1-m-8||x<WB.x0+m+8)&&landHold(x,z,m,who);if(h&&h.over)return G&&G.hit?{...h,hit:true}:h;      /* the countries to come: js/lands.js */
  if(h)hx=h.x;else if(x<WB.x0+m)hx=WB.x0+m;else if(x>WB.x1-m&&!(G&&G.near))hx=WB.x1-m;if(z>-m&&x<SOUTH_X)hz=-m;if(z>WB.z1-m)hz=WB.z1-m;
  if(!landOpen()||!who){if(z<NZ+m)hz=NZ+m;}
  else{const p=norPost(),L=p&&Math.abs(x-p.x)<40?p.z:NZ,d=z-L;let s=BORD.side[who];
    if(!s||Math.abs(d)>14)s=d<0?'n':'a';   /* carried there some other way */
    const sg=s==='a'?1:-1,M=L===NZ?m:m+1.9;if(d*sg<M){if(!postOpen(x,z))hz=L+sg*M;else if(d*sg<0)s=s==='a'?'n':'a';}
    BORD.side[who]=s;if(s==='n'){hx=clamp(hx,NV_BOX[0]+m,G&&G.near?1e9:NV_BOX[1]-m);if(hz<NV_BOX[2]+m)hz=NV_BOX[2]+m;}}
  return{x:hx,z:hz,hit:hx!==x||hz!==z||!!(G&&G.hit)};}
/* ---- a booth with somebody in it: glass on three sides, a counter behind the front one, a door at the back and a lamp inside. Its own space:
   the front is +z, x along it, y 0 the ground outside; o: {w,d half its width and depth, body, trim, roof, look, snow, clutter}. Gives {g,near,o}: `near`
   is what's only drawn near by, and o is whoever's in it, ready for offTurn ---- */
const boothIn=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x0a0a0a}),{photo:'auto',key:'booth',color:'vec3 base_=diffuseColor.rgb;',emissive:'totalEmissiveRadiance+=base_*vec3(1.,.87,.66)*(.12+.66*uNight);'}),boothLamp=new THREE.MeshBasicMaterial({color:0xfff0cc}),
  boothPane=new THREE.MeshPhongMaterial({color:0x9fb8c4,specular:0x8fa6b2,shininess:80,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide});
function makeBooth(o){const w=o.w,d=o.d,G=new THREE.Group(),near=new THREE.Group(),g=new GB(),b=new GB(),l=new GB(),q=new GB(),T=.07,S=1.00,HD=2.24,H=2.44,DK=0x24282d,WD=0x8a5a34;
  /* walls to the sill, corner posts, a head all round, the roof */
  g.box(-w-.10,-.9,-d-.10,w+.10,.10,d+.10,0x8f8b82);
  for(const s of[-1,1])g.box(s*w-(s>0?T:0),.10,-d,s*w+(s>0?0:T),S,d,o.body);g.box(-w+T,.10,d-T,w-T,S,d,o.body);g.box(-w+T,.10,-d,w-T,H,-d+T,o.body);
  for(const x of[-w,w])for(const z of[-d,d])g.cbox(x-Math.sign(x)*.05,(S+H)/2,z-Math.sign(z)*.05,.12,H-S,.12,o.trim);
  g.box(-w-.02,HD,d-.11,w+.02,H,d+.02,o.trim,true);for(const s of[-1,1])g.box(s>0?w-.11:-w-.02,HD,-d,s>0?w+.02:-w+.11,H,d,o.trim,true);
  g.box(-w-.04,S-.03,d-.12,w+.04,S+.03,d+.16,o.trim,true);for(const s of[-1,1])g.box(s>0?w-.10:-w-.05,S-.03,-d,s>0?w+.05:-w+.10,S+.03,d-.12,o.trim,true);
  g.box(-w-.34,H,-d-.30,w+.34,H+.17,d+.42,o.roof,true);if(o.snow)g.box(-w-.28,H+.17,-d-.24,w+.28,H+.36,d+.36,0xe4ebf4);
  /* the band and a slim bar either side of the hatch; the door, round the back */
  g.box(-w+.02,.30,d,w-.02,.36,d+.012,o.band||o.trim,true);for(const s of[-1,1])g.cbox(s*.46,(S+HD)/2,d-.05,.05,HD-S,.06,o.trim);g.box(-.46,S+.34,d-.075,.46,S+.375,d-.035,o.trim,true);
  g.box(-.42,.10,-d-.035,.42,2.10,-d,o.door||o.trim,true);g.box(-.30,1.20,-d-.05,.30,1.95,-d-.034,0x2b4452,true);g.cbox(.33,1.05,-d-.06,.05,.12,.05,0xc9a24a,true);
  /* inside: floor, lining, the counter, pigeonholes with papers in, a stool, a lamp and a mug */
  const I=w-T-.005,J=d-T-.005;b.quad([-I,.112,J],[I,.112,J],[I,.112,-J],[-I,.112,-J],0x7d5c3c);b.quad([-I,.11,-J],[I,.11,-J],[I,H,-J],[-I,H,-J],0xeadfc2);b.quad([I,.11,J],[-I,.11,J],[-I,S,J],[I,S,J],0xb98f62);b.quad([I,.11,-J],[I,.11,J],[I,S,J],[I,S,-J],0xb98f62);b.quad([-I,.11,J],[-I,.11,-J],[-I,S,-J],[-I,S,J],0xb98f62);b.quad([-I,H-.01,-J],[I,H-.01,-J],[I,H-.01,J],[-I,H-.01,J],0xf1ead9);
  b.box(-I,.94,J-.42,I,1.0,J,WD,true);b.box(-I,.86,J-.42,I,.94,J-.39,0x5f3d26,true);
  b.box(-I+.06,1.12,-J,I-.06,1.16,-J+.24,WD,true);b.box(-I+.06,1.86,-J,I-.06,1.90,-J+.24,WD,true);{const n=Math.max(4,Math.round(I*2/.24));for(let i=0;i<=n;i++)b.box(lerp(-I+.06,I-.09,i/n),1.16,-J,lerp(-I+.06,I-.09,i/n)+.025,1.86,-J+.22,WD,true);b.box(-I+.06,1.49,-J,I-.06,1.515,-J+.22,WD,true);
    for(let i=0;i<n;i++)for(const y of[1.16,1.515]){const x=lerp(-I+.06,I-.09,i/n)+.05,h=.10+.14*((i*37+y*100|0)%5)/5;b.box(x,y,-J+.02,x+(I*2-.15)/n-.06,y+h,-J+.17,[0xf4efe0,0xd8c9a0,0x8a2a3a,0x3a5a78,0xe8dcc0,0x3f6a55][(i*5+(y>1.3?2:0))%6],true);}}
  b.box(I-.62,1.0,J-.36,I-.26,1.02,J-.10,0xfaf6ea,true);b.box(I-.60,1.02,J-.34,I-.30,1.03,J-.12,0xe8e0cc,true);b.tube([-I+.22,1.0,J-.20],[-I+.22,1.10,J-.20],.042,.046,10,o.mug||0xc8322a);b.tube([.20,1.0,J-.26],[.20,1.05,J-.26],.05,.05,10,0x5a3420,true);b.tube([.20,1.05,J-.26],[.20,1.15,J-.26],.018,.026,8,0x8a5a34,true);
  b.tube([-I+.46,1.0,J-.24],[-I+.46,1.02,J-.24],.075,.065,12,0xc9a24a,true);b.tube([-I+.46,1.02,J-.24],[-I+.46,1.26,J-.24],.01,.01,6,0xc9a24a);b.tube([-I+.46,1.24,J-.24],[-I+.46,1.35,J-.24],.12,.05,14,0x2f6a50,true);l.cbox(-I+.46,1.255,J-.24,.13,.03,.13,0xffffff,true);
  b.tube([I-.30,.11,-J+.42],[I-.30,.66,-J+.42],.03,.03,8,DK);b.tube([I-.30,.66,-J+.42],[I-.30,.72,-J+.42],.17,.17,14,0x7a2434,true);b.tube([I-.30,.11,-J+.42],[I-.30,.14,-J+.42],.17,.12,14,DK,true);
  l.box(-I*.6,H-.05,-.09,I*.6,H-.02,.09,0xffffff,true);
  /* glass, with a gap under the hatch to talk through */
  const Q=(...a)=>q.quad(...a,0xffffff);Q([-I,S,d-.05],[-.46,S,d-.05],[-.46,HD,d-.05],[-I,HD,d-.05]);Q([.46,S,d-.05],[I,S,d-.05],[I,HD,d-.05],[.46,HD,d-.05]);Q([-.46,S+.37,d-.05],[.46,S+.37,d-.05],[.46,HD,d-.05],[-.46,HD,d-.05]);for(const s of[-1,1])Q([s*(w-.05),S,d],[s*(w-.05),S,-d],[s*(w-.05),HD,-d],[s*(w-.05),HD,d]);
  const M=(k,m,to,sh)=>{const e=new THREE.Mesh(k.build(),m);if(sh)e.castShadow=true;e.receiveShadow=!!sh;to.add(e);return e;};M(g,furnMat,G,true);M(b,boothIn,near);M(l,boothLamp,near);M(q,boothPane,near).renderOrder=3;
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(6,6),poolMat);m.rotation.x=-Math.PI/2;m.position.set(0,.06,d+1.5);m.renderOrder=2;near.add(m);POOLS.add(m);}
  const m=crowd(BODY.coat,pplInMat,1);m.count=1;near.add(m);G.add(near);
  return{g:G,near,o:{m,look:o.look,x:0,y:.11,z:J-.72,home:Math.PI,yaw:Math.PI,max:1.25,pose:-1,nod:0}};}
/* somebody at a desk or in a booth: looks at `at` ([x,z] in their own space, or null for nobody), in this pose, and nods while o.nod runs down */
const _otM=new THREE.Matrix4();
function offTurn(o,dt,at,pose){o.nod=Math.max(0,(o.nod||0)-dt);const d=at?clamp(turn_(0,Math.atan2(-(at[0]-o.x),-(at[1]-o.z))-o.home,1),-(o.max||3.2),o.max||3.2):0,a=turn_(o.yaw,o.home+d,Math.min(1,dt*5)),n=o.nod>0?Math.sin((1.1-o.nod)/1.1*Math.PI*2)**2*.12:0;
  if(o.set&&Math.abs(turn_(0,a-o.yaw,1))<.001&&pose===o.pose&&n===o.n)return;o.set=1;o.yaw=a;o.pose=pose;o.n=n;putPerson(o.m,0,o.look,o.x,o.y||0,o.z,a,0,pose);if(n){o.m.getMatrixAt(0,_bm);_bm.multiply(_otM.makeRotationX(-n));o.m.setMatrixAt(0,_bm);}
  o.m.instanceMatrix.needsUpdate=true;for(const k of['iTop','iLeg','iHair','iMisc','iVar'])o.m.geometry.attributes[k].needsUpdate=true;}
/* paint on the road at a post: it has to win over the road's own surface, as the give-way lines do in net.js */
const postLines=new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-130});
for(const b of[...MAPDATA.borders,...LBORDERS]){const FROM=b.from||'Aldmoor';const[bx,bz]=WP(b.at),r=ROADS.find(r=>r.name===b.road&&r.pts.some(p=>Math.hypot(p.x-bx,p.z-bz)<30))||ROADS.find(r=>r.pts.some(p=>Math.hypot(p.x-bx,p.z-bz)<20));if(!r)continue;
  let p=r.pts[0];for(const q of r.pts)if(Math.hypot(q.x-bx,q.z-bz)<Math.hypot(p.x-bx,p.z-bz))p=q;
  const o=b.dir||(bx<1?[-1,0]:bx>WB.x1-1?[1,0]:[0,-1]),s=p.tx*o[0]+p.tz*o[1]>0?1:-1,tx=p.tx*s,tz=p.tz*s,rot=Math.atan2(tx,tz),H=r.half,big=H>10;
  const W2=(lx,lz)=>[p.x+lx*tz+lz*tx,p.z-lx*tx+lz*tz];      /* +x: left as you leave, +z: outward */
  const g=new GB();g.at(p.x,p.y,p.z,rot);const CON=0xb9b4a8,NAVY=0x243a5a,CREAM=0xefe8d6,ORG=0xe8812a,DARK=0x24282d;
  /* canopy */
  for(const e of[-1,1]){for(const z of[-3,3]){g.box(e*(H+1.6)-.3,-7,z-.3,e*(H+1.6)+.3,6.3,z+.3,CON);const[x,q]=W2(e*(H+1.6),z);addCirc(x,q,.45);}
    /* booth with glass all round. Norvale's have the officers in them, and are put up below */
    if(b.to==='Norvale')continue;const c=e*(H+4.2);g.box(c-1.5,-7,-2,c+1.5,1.05,2,NAVY);g.box(c-1.42,1.05,-1.92,c+1.42,2.35,1.92,0x2b4452);for(const a of[-1.45,1.45])for(const q of[-1.95,1.95])g.cbox(c+a,1.7,q,.12,1.35,.12,CREAM);g.box(c-1.8,2.35,-2.3,c+1.8,2.6,2.3,ORG,true);{const[x,q]=W2(c,0);addRect(x,q,1.55,2.05,rot);}}
  g.box(-H-2.6,6.3,-4.4,H+2.6,7.0,4.4,CREAM,true);g.box(-H-2.7,6.95,-4.5,H+2.7,7.25,4.5,NAVY);for(let x=-H+1;x<=H-1;x+=4)g.cbox(x,6.27,0,1.6,.06,.4,0xfff4dc,true);
  if(big)g.box(-.55,-.2,-7,.55,1.0,7,CON);
  /* stop lines, rumble strips, blocks funnelling the lanes */
  /* the road up to a post may climb or fall: everything lies on it, wherever it's got to by then */
  const onRoad=(lx,lz)=>{const[x,z]=W2(lx,lz),q=roadAt(x,z,p.y);return q&&q.d<q.r.half+4?q.y-p.y:0;},
    gl=new GB(),I0=big?1.3:0/* the grass down the middle of a motorway */,line=(lx,lz,w,d,c)=>{const a=onRoad(lx,lz-d/2)+.065,b_=onRoad(lx,lz+d/2)+.065;gl.quad([lx-w/2,b_,lz+d/2],[lx+w/2,b_,lz+d/2],[lx+w/2,a,lz-d/2],[lx-w/2,a,lz-d/2],c);};
  gl.at(p.x,p.y,p.z,rot);for(const e of[-1,1])line(e*(H+I0)/2,-e*4.8,H-.6-I0,.5,0xf0eee4);
  for(let k=0;k<5;k++)for(const e of[-1,1])line(e*(H+I0)/2,-e*(26+k*1.6),H-1-I0,.35,0xe0c040);
  {const M=new THREE.Mesh(gl.build(),postLines);M.receiveShadow=true;scene.add(M);}
  for(const e of[-1,1])for(let k=0;k<5;k++){const lx=e*(H+1.2),lz=-e*(9+k*3.4),y=onRoad(lx,lz);/* a stone wall stands here already, where there's a drop (js/alland.js) */if(b.to==='Altanuur'&&[[4.5,2.2],[7,2.8],[12,5]].some(([o,h])=>p.y+y-groundH(...W2(e*(H+o),lz))>h))continue;g.cbox(lx,y+.35,lz,.5,.8,2.6,k%2?0xf4f1e6:0xc8322a);const[x,q]=W2(lx,lz);addRect(x,q,.3,1.35,rot);}
  /* flags */
  const fk=n=>LANDS[(n||'').toLowerCase()]?n.toLowerCase():[0x8e1f22,0xe8c45a,0x1f4a44],fl=[fk(b.from||'Aldmoor'),fk(b.to)];
  for(const e of[0,1]){const lz=e?6:-6;let lx=(e?-1:1)*(H+7.5);/* in a cutting they'd be in the rock: in as far as it takes for the cloth to hang clear */while(Math.abs(lx)>H+2.4&&[-.6,1.2,3].some(u=>groundH(...W2(lx+u,lz))>p.y+6.2))lx-=Math.sign(lx)*.6;g.tube([lx,Math.min(-1,groundH(...W2(lx,lz))-p.y-.5),lz],[lx,9.5,lz],.09,.06,7,0xd8d8d4);{const G=new THREE.Group();G.position.set(p.x,p.y,p.z);G.rotation.y=rot;scene.add(G);flagFly(G,fl[e],(u,v)=>[lx+.08+u*2.6,9.35-v*1.75-.10*u*u,lz]);}}
  /* railings from the booths out to the fence, so there's no strolling round the end */
  if(b.to==='Norvale')for(const e of[-1,1]){const x0=e*(H+NVBO+1.55),x1=e*(H+11),z1=(NZ-p.z+x1*tx)/tz,n=22,at=t=>[lerp(x0,x1,t),z1*t],h=t=>groundH(...W2(...at(t)))-p.y;for(let k=0;k<=n;k++){const[x,z]=at(k/n),y=h(k/n);g.tube([x,y-.3,z],[x,y+2.15,z],k%7?.022:.06,k%7?.022:.06,5,NAVY,true);}for(const q of[.25,1.95])for(let k=0;k<n;k+=2){const a=at(k/n),c=at((k+2)/n);g.tube([a[0],h(k/n)+q,a[1]],[c[0],h((k+2)/n)+q,c[1]],.035,.035,5,NAVY);}}
  const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=true;scene.add(m);
  const sign=(txt,col,bg,z,ry,w)=>{const t=new THREE.Mesh(new THREE.PlaneGeometry(w,w/6),(q=>new THREE.MeshLambertMaterial({map:q,emissiveMap:q,emissive:0xffffff,emissiveIntensity:.55}))(canTex(1024,170,(c,W_,H_)=>{c.fillStyle=bg;c.fillRect(0,0,W_,H_);c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';let s=96;c.font='900 '+s+'px Rubik, sans-serif';while(c.measureText(txt).width>W_-50)c.font='900 '+(--s)+'px Rubik, sans-serif';c.fillText(txt,W_/2,H_/2+5);})));const[x,q]=W2(0,z);t.position.set(x,p.y+8.15,q);t.rotation.y=rot+ry;scene.add(t);const back=new THREE.Mesh(new THREE.BoxGeometry(w+.2,w/6+.2,.08),furnDark);back.position.set(x-tx*Math.sign(z)*.06,p.y+8.15,q-tz*Math.sign(z)*.06);back.rotation.y=rot;scene.add(back);};
  const sw=Math.min(2*H+3,20);sign('LEAVING '+FROM.toUpperCase()+' · '+b.to.toUpperCase()+' AHEAD','#fff','#243a5a',-4.45,Math.PI,sw);sign('WELCOME TO '+FROM.toUpperCase(),'#1b1230','#f3e6c8',4.45,0,sw);
  /* barrier arms, one for each direction */
  const arms=[];for(const e of[1,-1]){const post=new THREE.Group(),q=new GB(),len=H-(big?1:.2);q.cbox(0,.55,0,.45,1.3,.45,ORG);post.add(new THREE.Mesh(q.build(),furnMat));const a=new GB(),n=Math.round(len/1.1);for(let k=0;k<n;k++)a.cbox(-(k+.5)*len/n,0,0,len/n,.15,.1,k%2?0xf4f1e6:0xc8322a);a.cbox(-len*.55,-.02,0,.7,.7,.06,0xc8322a);a.cbox(.5,0,0,.7,.35,.3,DARK);
    const arm=new THREE.Mesh(a.build(),furnMat);arm.position.y=1.12;post.add(arm);const[x,z]=W2(e*(H+.5),0);post.position.set(x,p.y,z);post.rotation.y=rot+(e>0?0:Math.PI);scene.add(post);addCirc(x,z,.3);arms.push({arm,e,k:0});}
  /* two officers on duty: at Norvale's post each is inside a booth, at the counter, looking out over the lane */
  let cw,off=[];if(b.to==='Norvale'){cw=new THREE.Group();scene.add(cw);for(const e of[1,-1]){const B=makeBooth({w:1.85,d:1.35,body:0x243a5a,trim:0xefe8d6,roof:0xe8812a,door:0x1b2c46,band:0xe8812a,snow:true,mug:e>0?0xf0d060:0xe8812a,look:{kind:'coat',top:e>0?0x7a2434:0x243a5a,leg:0x1c2230,hair:0x1c2230,skin:e>0?.2:.6,size:1,phase:e>0?0:2}}),[x,z]=W2(e*(H+NVBO),0),ry=rot-e*Math.PI/2;
      B.g.position.set(x,p.y,z);B.g.rotation.y=ry;scene.add(B.g);cw.add(B.near);B.near.position.copy(B.g.position);B.near.rotation.y=ry;addRect(x,z,1.9,1.4,ry);addRoof(x,z,2.1,1.7,ry);const c=Math.cos(ry),q=Math.sin(ry),o=B.o;o.L=(X,Z)=>{const u=X-x,v=Z-z;return[u*c-v*q,u*q+v*c];};o.at=[x+o.x*c+o.z*q,p.y+o.y,z-o.x*q+o.z*c];off.push(o);
      /* what it is, over the glass, the way the traffic comes */
      const sg=signBoard(e>0?'VISAS':'ALDMOOR','#ffffff',e>0?'#8a2a3a':'#243a5a',e>0?1.7:2.6,.40,0,[]);sg.position.set(0,2.86,1.42);cw.children[cw.children.length-1].add(sg);}}
  else{cw=crowd(BODY.coat,pplMat,2);cw.count=2;[[H+1.9,-5.2,2.6],[-H-1.9,4.6,-.5]].forEach(([lx,lz,y],i)=>{const[x,z]=W2(lx,lz),y0=Math.max(groundH(x,z)-p.y,onRoad(lx-Math.sign(lx)*2.4,lz))+.10,o={look:{kind:'coat',top:0x243a5a,leg:0x1c2230,hair:0x1c2230,skin:.2+i*.4,size:1,phase:i*2},x,y:p.y+y0,z,yaw:rot+y,home:rot+y};/* a slab to stand on, so it doesn't matter how the bank falls away */{const s=new GB();s.at(p.x,p.y,p.z,rot);s.box(lx-.75,y0-3.2,lz-.75,lx+.75,y0,lz+.75,CON,true);const M=new THREE.Mesh(s.build(),furnMat);M.receiveShadow=true;scene.add(M);}off.push(o);putPerson(cw,i,o.look,x,o.y,z,o.yaw,0,3);});scene.add(cw);}
  POSTS.push({from:b.from,land:Object.values(LANDS).find(L=>L.name===b.to)||null,x:p.x,z:p.z,y:p.y,tx,tz,H,arms,to:b.to,cw,m,off,W2,rot});
  if(b.to==='Norvale')visaBoard(g=>scene.add(g),W2,p.y,rot,H);}
/* the fence, streamed with the land */
const fenceWireMat=new THREE.MeshLambertMaterial({color:0x8d939a,transparent:true,alphaTest:.35,side:THREE.DoubleSide,map:canTex(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(w,h);c.moveTo(w,0);c.lineTo(0,h);c.stroke();})});
fenceWireMat.map.wrapS=fenceWireMat.map.wrapT=THREE.RepeatWrapping;
TILE_HOOKS.push({build(ti,tj){
  const x0=ti*TILE,z0=tj*TILE,runs=[];const inZ=z0>=NZ-1&&z0<0,inX=x0>=0&&x0<WB.x1;
  if(inZ&&(x0===WB.x0||x0===WB.x1))runs.push(t=>[x0,z0+t]);if(inX&&z0===NZ)runs.push(t=>[x0+t,z0]);if(LANDS.altanuur&&x0===ALB.x1&&z0>=-35000&&z0<-24000)runs.push(t=>[x0,z0+t]);if(inX&&z0===0&&x0<SOUTH_X)runs.push(t=>[x0+t,0]);if(!runs.length)return null;
  const p=new GB(),pos=[],uv=[],idx=[];
  runs.forEach((f,ri)=>{let last=null;for(let t=0;t<=TILE;t+=4){const[x,z]=f(t),h=groundH(x,z),r=roadAt(x,z,h),ok=h>.9&&!(r&&!r.r.tunnel&&r.d<r.r.half+7)&&waterLevelAt(x,z)===null&&railDist(x,z)>6;
    if(!ok){last=null;continue;}p.box(x-.07,h-.4,z-.07,x+.07,h+2.5,z+.07,0x6f757b);if((t%100)===0)p.box(x-.35,h+1.1,z-.12,x+.35,h+1.75,z+.12,0xe0c040);
    if(last){const k=pos.length/3,u=t/1.1;pos.push(last[0],last[1]+.05,last[2],x,h+.05,z,x,h+2.35,z,last[0],last[1]+2.35,last[2]);uv.push(u-3.6,0,u,0,u,2.1,u-3.6,2.1);idx.push(k,k+1,k+2,k,k+2,k+3);p.tube([last[0],last[1]+2.42,last[2]],[x,h+2.42,z],.035,.035,4,0x565b60);}
    last=[x,h,z];}});
  if(!p.k)return null;const g=new THREE.Group();const a=new THREE.Mesh(p.build(),furnMat);a.userData.own=true;g.add(a);
  if(pos.length){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(idx);q.computeVertexNormals();const w=new THREE.Mesh(q,fenceWireMat);w.userData.own=true;g.add(w);}
  return g;}});
let borderSaid=0;
function borderTold(x,z){const now=performance.now();if(now-borderSaid<7000||BORD.turn)return;if(LANDX.length&&yuTold(x,z)){borderSaid=now;return;}const p=POSTS.find(p=>Math.hypot(p.x-x,p.z-z)<p.H+14);
  if(LANDX.length&&landTold(p,x,z)){borderSaid=now;return;}
  if(p&&p===norPost()&&landOpen()){if(borderAt()||BORD.pass||HOLD.on)return;borderSaid=now;toast('"One moment, please."',visaOk()?'Stop at the line and hold your '+visaWord()+' up to the booth':'Stop at the line for a word with the officer in the booth');return;}
  if(p&&p.from){borderSaid=now;landTold(p,x,z);return;}
  borderSaid=now;if(landOpen()&&inNorvale(x,z-9)){if(Math.abs(z-NZ)>40)toast('Too steep','Nobody gets over those mountains');else toast('That\'s the fence','The way through is the border post on the A5');return;}
  if(p&&p===norPost()&&visaOk())toast('"Your visa\'s in order. The road isn\'t."','Norvale is still clearing the snow: turn round when you\'re ready');
  else if(p)toast('"Courier licence? Aldmoor only, sorry."',p.to+' is closed to you: turn round when you\'re ready');else if(!told('border'))tell('dispatch',['That\'s the border. We\'re not licensed past it, so turn round there.']);}

/* ---------- the Norvale post ---------- */
/* a board on the way in, so nobody's surprised */
function visaBoard(add,W2,y,rot,H){const[x,z]=W2(H+3.0,-25),h=groundH(x,z),g=new THREE.Group(),p=new GB();for(const s of[-1,1])p.tube([s*1.15,-.6,0],[s*1.15,2.75,0],.05,.05,7,0x8a8f94);p.cbox(0,1.95,.03,2.7,1.5,.05,0x5c1826,true);g.add(new THREE.Mesh(p.build(),furnMat));
  const t=canTex(512,280,(c,w,h)=>{c.fillStyle=NVC.redS;c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=7;c.strokeRect(12,12,w-24,h-24);norvCrest(c,86,h/2,170);c.fillStyle='#fff';c.textAlign='left';c.font='800 50px Rubik, sans-serif';c.fillText('Visa control',168,98);c.font='600 32px Rubik, sans-serif';c.fillText('Stop at the line and',168,156);c.fillText('hold your phone up to the booth',168,200);c.fillStyle=NVC.yelS;c.font='600 25px Rubik, sans-serif';c.fillText('No visa? Office on the left',168,244);});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(2.62,1.43),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3}));f.position.set(0,1.95,-.002);f.rotation.y=Math.PI;g.add(f);g.position.set(x,h,z);g.rotation.y=rot;add(g);addCirc(x,z,.9);}
const borderWay=()=>{const p=norPost();if(!p)return null;return p.way||(p.way={name:'Norvale border',type:'border',x:p.x+p.tz*p.H/2-p.tx*9,z:p.z-p.tx*p.H/2-p.tz*9,y:p.y});};
/* where you are in the post: {p, lx, lz, out} when you're in a lane, stopped or on foot, and it's your turn */
function borderAt(){if(!landOpen())return null;const p=norPost();if(!p||P.inside||AB.bike>=0&&!P.foot)return null;const x=bodyX(),z=bodyZ();if(Math.abs(x-p.x)>40||Math.abs(z-p.z)>40)return null;const[lx,lz]=atLocal(p,x,z),s=BORD.side[P.foot?'foot':'bike']||(z<p.z?'n':'a');
  if(Math.abs(lx)>p.H+1.4||s==='a'&&(lz<-13||lz>1)||s==='n'&&(lz>16||lz<-1))return null;return{p,lx,lz,out:s==='a'};}
const borderIdle=()=>!BORD.pass&&!BORD.turn&&!HOLD.on;
/* ---- showing your papers, the same way everywhere: look at the officer, or his booth or desk, and your phone comes out by itself; hold the right mouse
   button (or E) and it's turned round to him while he reads it, five seconds. Each place that checks adds a function to CHKAT, which gives null, or:
     {id, at:[[x,y,z,how near the middle of your view (a cosine)],...], seen:'the officer in the booth', word:'visa', ok (have you got it), no: the prompt if you haven't,
      ask(): E if you haven't, show(): puts the phone up, wait(): true if he can't let you by yet, done()} ---- */
const CHK={up:false,off:0,t:0,held:false,said:0,tick:0,id:''},CHKT=5,CHKAT=[],_chA=new THREE.Vector3(),_chB=new THREE.Vector3();
const chkDown=()=>zoomHeld||!!keys['e'];
function chkAt(){for(const f of CHKAT){const q=f();if(q)return q;}return null;}
function chkAim(q){camera.getWorldPosition(_chA);camera.getWorldDirection(_chB);
  for(const[x,y,z,c]of q.at){const dx=x-_chA.x,dy=y-_chA.y,dz=z-_chA.z,l=Math.hypot(dx,dy,dz)||1;if((dx*_chB.x+dy*_chB.y+dz*_chB.z)/l>(CHK.held?c-.06:c))return true;}return false;}
const chkBusy=()=>CHK.held||CHK.up;
function chkReady(){if(P.inside&&CINE.sit||!P.foot&&P.v>1.2)return null;const q=chkAt();return q&&(chkBusy()?q.id===CHK.id:!HOLD.on)?q:null;}
CHKAT.push(()=>{const q=borderAt();if(!q||!q.out||BORD.pass||BORD.turn||P.foot&&byBike()&&q.lz<-9)return null;const p=q.p,a=p.off[0].at,e=q.lx>=0?1:-1;
  return{id:'norvale',at:[[a[0],a[1]+1.45,a[2],.955],[a[0],a[1]+.8,a[2],.955]],seen:'the officer in the booth',word:visaWord(),ok:visaOk(),no:'E: Speak to the officer in the booth',
    ask:()=>{say_(told('novisa')?'The office is just behind you, on the left as you came in. It has the flag on it.':'No visa? No trouble. There\'s a small office just behind you, on the left as you came in. They\'ll do you one while you wait.',5.2);told('novisa');},
    show:()=>showVisa(null),
    /* he doesn't lift the barrier on a country that isn't there yet (js/lands.js) */
    wait:()=>{if(landReady('norvale'))return false;if(performance.now()-CHK.said>6000){CHK.said=performance.now();say_(pick(['All in order. They\'re just sweeping the snow off the road for you. One moment.','Fine. I\'m waiting for the all clear from the other side.']),4);}return true;},
    done(){BORD.nod=1.1;p.off[0].nod=1.1;BORD.pass={e,d:1,t:0};const first=!told('norvale');
      say_(nvCit()?pick(['Ah, one of ours! Welcome home. Mind the cows.','Home again. Your mother rang. She rings everybody.','Good photo. You look cold. Good.']):first?'First time? '+['Parcels. Good. We like parcels.','Look at the mountains from the lay-by, please, not the bends.','Skiing! Bend your knees.','For the cheese? A sensible answer.'][VISA.p]+' Welcome to Norvale.':pick(['That\'s all in order. Safe travels.','You again! Through you go.','Lovely photo. Mind the hairpins.','Thank you. Snow higher up, so go gently.','All good. Give my love to the cows.']),4.6);}};});
function borderPrompt(){const q=chkReady();if(!q)return'';if(!q.ok)return q.no;
  if(CHK.held){const n=Math.min(5,Math.floor(CHK.t/CHKT*5+.001));return'He\'s checking your '+q.word+'  '+'●'.repeat(n)+'○'.repeat(5-n);}
  return CHK.up?'Hold the right mouse button or E: show them your phone':'Look at '+q.seen+' to get your '+q.word+' out';}
/* CHK.up: the phone's out, facing you. CHK.held: turned round to him, and he's reading it */
function chkTick(dt){const r=started&&!paused&&!phoneOpen&&!boardOpen?chkReady():null,q=r&&r.ok?r:null,aim=!!q&&chkAim(q),on=aim&&CHK.up&&chkDown();
  if(aim){CHK.off=0;if(CHK.up)lastLook=performance.now();   /* your head stays where you put it, on the bike as well */
    if(!CHK.up&&q.show()){CHK.up=true;CHK.id=q.id;HOLD.keep=true;HOLD.face=false;}}else if(CHK.up&&(!q||(CHK.off+=dt)>.7)){CHK.up=false;HOLD.keep=false;HOLD.face=false;}
  CHK.near=!!q;
  if(on&&!CHK.held){CHK.held=true;CHK.t=0;CHK.tick=0;HOLD.face=true;if(!P.foot)P.v=0;}
  if(!CHK.held)return;lastLook=performance.now();   /* your head stays where you put it */
  if(!on){CHK.held=false;HOLD.face=false;if(CHK.t>.6&&q&&performance.now()-CHK.said>3000){CHK.said=performance.now();say_(pick(['Hold it up a moment longer, please.','I hadn\'t finished reading.','Nearly. Keep it still for me.']),2.6);}return;}
  CHK.t+=dt;if(Math.floor(CHK.t)>CHK.tick){CHK.tick=Math.floor(CHK.t);sfx('indicator-tick',.45);}
  if(CHK.t<CHKT||q.wait&&q.wait())return;CHK.held=CHK.up=false;HOLD.keep=false;sfx('phone-pop',.5);q.done();}
const say_=(s,t)=>{toast('Officer','"'+s+'"');HINT.t=t||4;};
/* E where somebody checks your papers, on the bike or on foot. true if it was for them */
function borderUse(){if(!started)return false;const q=chkReady();if(!q)return false;if(!P.foot)P.v=0;if(!q.ok)q.ask();return true;}   /* if you've got it, it's held up to him instead: chkTick */
/* put you back the way you came (nothing asks for it now there's an office to go to: BORD.turn) */
function borderTurn(){const p=norPost(),q=borderAt();if(!q||!q.out)return;blackout(()=>{if(P.foot){[FT.x,FT.z]=p.W2(clamp(q.lx,-p.H,p.H),-9);FT.yaw=Math.atan2(p.tx,p.tz);FT.pitch=0;}else{const[x,z]=p.W2(-p.H*.5,-16);P.pos.set(x,surfaceH(x,z,p.y),z);P.yaw=Math.atan2(p.tx,p.tz);P.v=P.rev=P.steer=0;lookYaw=lookPitch=0;}});}
function borderState(){return visaOk()||BORD.pass||HOLD.on?[visaOk()?1:0,BORD.pass?BORD.pass.e:0,HOLD.on?1:0]:null;}
const borderHeard=a=>Array.isArray(a)?{ok:a[0]===1,e:a[1]===1||a[1]===-1?a[1]:0,up:a[2]===1}:null;
function tickPost(dt){const p=norPost();if(!p||!landOpen())return;const x=bodyX(),z=bodyZ(),near=Math.hypot(x-p.x,z-p.z);
  if(!P.foot)BORD.side.foot=BORD.side.bike;
  if(BORD.turn>0&&(BORD.turn-=dt)<=0){BORD.turn=0;borderTurn();}
  /* the barrier comes down behind you, or when you've changed your mind */
  if(BORD.pass){const b=BORD.pass,lz=atLocal(p,x,z)[1]*b.d;b.t+=dt;if(lz>7||lz<-24||b.t>60||near>60)BORD.pass=null;}
  /* on the way home it's a glance and a wave: just slow down for the line */
  const q=near<60&&borderIdle()&&borderAt();const yw=P.foot?FT.yaw:P.yaw,home=Math.sin(yw)*p.tx+Math.cos(yw)*p.tz>.25;if(q&&!q.out&&home&&q.lz>0&&(P.foot||P.v<5)&&dt>0){BORD.pass={e:q.lx>=0?1:-1,d:-1,t:0};BORD.wave=2.8;say_(NATION!=='aldmoor'?(told('home1'),pick(['Welcome to Aldmoor. Keep left. It\'s flatter from here.','No visa needed. We\'re just pleased somebody came.','In you come. Anything to declare? Weather? We\'ve got our own, thanks.'])):told('home1')?pick(['Home again? Through you go.','Evening. Or morning. Through you go.','Bring me any cheese? No? Next time.','Welcome back. It\'s flat from here.']):'Welcome home. Anything to declare? Only snow? Through you go.',3.6);}
  if(near>400)return;
  for(const v of traffic)if(v.on&&near<40)v.heldT=0;   /* nobody hoots at a border */
  /* the officers look at whoever's there, nod, and wave you on, all from behind their counters */
  BORD.wave=Math.max(0,BORD.wave-dt);BORD.nod=Math.max(0,BORD.nod-dt);const out=BORD.side[P.foot?'foot':'bike']!=='n',mt=[...COOP.mates.values()].find(m=>Math.hypot((m.s.foot?m.fx:m.x)-p.x,(m.s.foot?m.fz:m.z)-p.z)<17);
  p.off.forEach((o,i)=>{const mine=near<17&&out===(i===0),g=mine?[x,z]:mt?[mt.s.foot?mt.fx:mt.x,mt.s.foot?mt.fz:mt.z]:null;offTurn(o,dt,g&&o.L(...g),mine&&(i?BORD.wave>0:BORD.pass&&!(BORD.nod>0))?2:mine&&!i&&CHK.held?4:3);});}
/* somebody waiting at the line keeps it down for the cars behind them: how far back they are, or -99 */
function postQueue(p,e){if(!landOpen())return -99;let w=-99;const one=(x,z,ok)=>{if(ok)return;const[lx,lz]=atLocal(p,x,z),l=lz*e;if(lx*e>-.4&&lx*e<p.H+1&&l>-16&&l<0)w=Math.max(w,l);};
  one(bodyX(),bodyZ(),!!BORD.pass);for(const m of COOP.mates.values())one(m.s.foot?m.fx:m.x,m.s.foot?m.fz:m.z,m.s.vis&&m.s.vis.e);return w;}
const _bm=new THREE.Matrix4();
function updateBorder(dt){for(const m of COOP.mates.values())if(m.s.vis&&m.s.vis.up)m.wv=Math.max(m.wv,.2);chkTick(dt||0);holdTick(dt||0);tickPost(dt||0);const px=bodyX(),pz=bodyZ();for(const p of POSTS){const near=Math.hypot(p.x-px,p.z-pz)<900;p.cw.visible=near;if(!near)continue;const nv=p===norPost();
    for(const a of p.arms){let car=nv&&(BORD.pass&&BORD.pass.e===a.e||[...COOP.mates.values()].some(m=>m.s.vis&&m.s.vis.e===a.e&&Math.hypot(m.x-p.x,m.z-p.z)<80));const w=nv?postQueue(p,a.e):-99;if(p.land&&!nv&&LANDX.length&&landPass(p,a.e))car=true;if(!car)for(const v of traffic){if(!v.on)continue;const m=v.mesh.position,dx=m.x-p.x,dz=m.z-p.z,al=(dx*p.tx+dz*p.tz)*a.e,lt=(dx*p.tz-dz*p.tx)*a.e;if(lt>-.5&&lt<p.H+1&&al>-(v.halfLen+34)&&al>w&&al<v.halfLen+3){car=true;break;}}
      a.k=lerp(a.k,car?1:0,Math.min(1,(dt||.1)*3.2));a.arm.rotation.z=-a.k*1.35;}}}
