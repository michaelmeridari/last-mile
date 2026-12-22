/* ---------- the border ----------
   The kingdom ends at a fence. Where a road goes through there's a border post: other traffic is waved
   on, but a courier licence is only good in Aldmoor, so you're turned round. */
const POSTS=[],SOUTH_X=12350;          /* the southern fence runs as far as the sea */
function borderHold(x,z,R){let hx=x,hz=z;const m=1.1+R;
  if(x<WB.x0+m)hx=WB.x0+m;if(x>WB.x1-m)hx=WB.x1-m;if(z<WB.z0+m)hz=WB.z0+m;if(z>-m&&x<SOUTH_X)hz=-m;if(z>WB.z1-m)hz=WB.z1-m;return{x:hx,z:hz,hit:hx!==x||hz!==z};}
for(const b of MAPDATA.borders){const[bx,bz]=WP(b.at),r=ROADS.find(r=>r.name===b.road&&r.pts.some(p=>Math.hypot(p.x-bx,p.z-bz)<30))||ROADS.find(r=>r.pts.some(p=>Math.hypot(p.x-bx,p.z-bz)<20));if(!r)continue;
  let p=r.pts[0];for(const q of r.pts)if(Math.hypot(q.x-bx,q.z-bz)<Math.hypot(p.x-bx,p.z-bz))p=q;
  const o=bx<1?[-1,0]:bx>WB.x1-1?[1,0]:[0,-1],s=p.tx*o[0]+p.tz*o[1]>0?1:-1,tx=p.tx*s,tz=p.tz*s,rot=Math.atan2(tx,tz),H=r.half,big=H>10;
  const W2=(lx,lz)=>[p.x+lx*tz+lz*tx,p.z-lx*tx+lz*tz];      /* +x: left as you leave, +z: outward */
  const g=new GB();g.at(p.x,p.y,p.z,rot);const CON=0xb9b4a8,NAVY=0x243a5a,CREAM=0xefe8d6,ORG=0xe8812a,DARK=0x24282d;
  /* canopy */
  for(const e of[-1,1]){for(const z of[-3,3]){g.box(e*(H+1.6)-.3,-1,z-.3,e*(H+1.6)+.3,6.3,z+.3,CON);const[x,q]=W2(e*(H+1.6),z);addCirc(x,q,.45);}
    /* booth with glass all round */
    const c=e*(H+4.2);g.box(c-1.5,-1.2,-2,c+1.5,1.05,2,NAVY);g.box(c-1.42,1.05,-1.92,c+1.42,2.35,1.92,0x2b4452);for(const a of[-1.45,1.45])for(const q of[-1.95,1.95])g.cbox(c+a,1.7,q,.12,1.35,.12,CREAM);g.box(c-1.8,2.35,-2.3,c+1.8,2.6,2.3,ORG,true);{const[x,q]=W2(c,0);addRect(x,q,1.55,2.05,rot);}}
  g.box(-H-2.6,6.3,-4.4,H+2.6,7.0,4.4,CREAM,true);g.box(-H-2.7,6.95,-4.5,H+2.7,7.25,4.5,NAVY);for(let x=-H+1;x<=H-1;x+=4)g.cbox(x,6.27,0,1.6,.06,.4,0xfff4dc,true);
  if(big)g.box(-.55,-.2,-7,.55,1.0,7,CON);
  /* stop lines, rumble strips, blocks funnelling the lanes */
  for(const e of[-1,1])g.cbox(e*H/2,.055,-e*4.8,H-.6,.02,.5,0xf0eee4);
  for(let k=0;k<5;k++)for(const e of[-1,1])g.cbox(e*H/2,.055,-e*(26+k*1.6),H-1,.02,.35,0xe0c040);
  for(const e of[-1,1])for(let k=0;k<5;k++){const lx=e*(H+1.2),lz=-e*(9+k*3.4);g.cbox(lx,.35,lz,.5,.8,2.6,k%2?0xf4f1e6:0xc8322a);const[x,q]=W2(lx,lz);addRect(x,q,.3,1.35,rot);}
  /* flags */
  const fl=[[0x243a5a,0xe8812a,0xefe8d6],{Westmark:[0x2f6a4a,0xf4f1e6,0x2f6a4a],Norvale:[0x8a2a3a,0xf0d060,0x8a2a3a],Eastmere:[0x2a6a8a,0xf4f1e6,0xd8503f]}[b.to]];
  for(const e of[0,1]){const lx=(e?-1:1)*(H+7.5),lz=e?6:-6;g.tube([lx,-1,lz],[lx,9.5,lz],.09,.06,7,0xd8d8d4);for(let k=0;k<3;k++)g.box(lx+.1+k*.85,7.6,lz-.03,lx+.95+k*.85,9.3,lz+.03,fl[e][k]);}
  const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=true;scene.add(m);
  const sign=(txt,col,bg,z,ry,w)=>{const t=new THREE.Mesh(new THREE.PlaneGeometry(w,w/6),(q=>new THREE.MeshLambertMaterial({map:q,emissiveMap:q,emissive:0xffffff,emissiveIntensity:.55}))(canTex(1024,170,(c,W_,H_)=>{c.fillStyle=bg;c.fillRect(0,0,W_,H_);c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';let s=96;c.font='900 '+s+'px Rubik, sans-serif';while(c.measureText(txt).width>W_-50)c.font='900 '+(--s)+'px Rubik, sans-serif';c.fillText(txt,W_/2,H_/2+5);})));const[x,q]=W2(0,z);t.position.set(x,p.y+8.15,q);t.rotation.y=rot+ry;scene.add(t);const back=new THREE.Mesh(new THREE.BoxGeometry(w+.2,w/6+.2,.08),furnDark);back.position.set(x-tx*Math.sign(z)*.06,p.y+8.15,q-tz*Math.sign(z)*.06);back.rotation.y=rot;scene.add(back);};
  const sw=Math.min(2*H+3,20);sign('LEAVING ALDMOOR · '+b.to.toUpperCase()+' AHEAD','#fff','#243a5a',-4.45,Math.PI,sw);sign('WELCOME TO ALDMOOR','#1b1230','#f3e6c8',4.45,0,sw);
  /* barrier arms, one for each direction */
  const arms=[];for(const e of[1,-1]){const post=new THREE.Group(),q=new GB(),len=H-(big?1:.2);q.cbox(0,.55,0,.45,1.3,.45,ORG);post.add(new THREE.Mesh(q.build(),furnMat));const a=new GB(),n=Math.round(len/1.1);for(let k=0;k<n;k++)a.cbox(-(k+.5)*len/n,0,0,len/n,.15,.1,k%2?0xf4f1e6:0xc8322a);a.cbox(-len*.55,-.02,0,.7,.7,.06,0xc8322a);a.cbox(.5,0,0,.7,.35,.3,DARK);
    const arm=new THREE.Mesh(a.build(),furnMat);arm.position.y=1.12;post.add(arm);const[x,z]=W2(e*(H+.5),0);post.position.set(x,p.y,z);post.rotation.y=rot+(e>0?0:Math.PI);scene.add(post);addCirc(x,z,.3);arms.push({arm,e,k:0});}
  /* two officers on duty */
  const cw=crowd(BODY.coat,pplMat,2);cw.count=2;[[H+1.9,-5.2,2.6],[-H-1.9,4.6,-.5]].forEach(([lx,lz,y],i)=>{const[x,z]=W2(lx,lz);putPerson(cw,i,{kind:'coat',top:0x243a5a,leg:0x1c2230,hair:0x1c2230,skin:.2+i*.4,size:1,phase:i*2},x,groundH(x,z)+.05,z,rot+y,0,3);});scene.add(cw);
  POSTS.push({x:p.x,z:p.z,y:p.y,tx,tz,H,arms,to:b.to,cw,m});}
/* the fence, streamed with the land */
const fenceWireMat=new THREE.MeshLambertMaterial({color:0x8d939a,transparent:true,alphaTest:.35,side:THREE.DoubleSide,map:canTex(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(w,h);c.moveTo(w,0);c.lineTo(0,h);c.stroke();})});
fenceWireMat.map.wrapS=fenceWireMat.map.wrapT=THREE.RepeatWrapping;
TILE_HOOKS.push({build(ti,tj){
  const x0=ti*TILE,z0=tj*TILE,runs=[];const inZ=z0>=WB.z0-1&&z0<0,inX=x0>=0&&x0<WB.x1;
  if(inZ&&(x0===WB.x0||x0===WB.x1))runs.push(t=>[x0,z0+t]);if(inX&&z0===WB.z0)runs.push(t=>[x0+t,z0]);if(inX&&z0===0&&x0<SOUTH_X)runs.push(t=>[x0+t,0]);if(!runs.length)return null;
  const p=new GB(),pos=[],uv=[],idx=[];
  runs.forEach((f,ri)=>{let last=null;for(let t=0;t<=TILE;t+=4){const[x,z]=f(t),h=groundH(x,z),r=roadAt(x,z,h),ok=h>.9&&!(r&&!r.r.tunnel&&r.d<r.r.half+7)&&waterLevelAt(x,z)===null;
    if(!ok){last=null;continue;}p.box(x-.07,h-.4,z-.07,x+.07,h+2.5,z+.07,0x6f757b);if((t%100)===0)p.box(x-.35,h+1.1,z-.12,x+.35,h+1.75,z+.12,0xe0c040);
    if(last){const k=pos.length/3,u=t/1.1;pos.push(last[0],last[1]+.05,last[2],x,h+.05,z,x,h+2.35,z,last[0],last[1]+2.35,last[2]);uv.push(u-3.6,0,u,0,u,2.1,u-3.6,2.1);idx.push(k,k+1,k+2,k,k+2,k+3);p.tube([last[0],last[1]+2.42,last[2]],[x,h+2.42,z],.035,.035,4,0x565b60);}
    last=[x,h,z];}});
  if(!p.k)return null;const g=new THREE.Group();const a=new THREE.Mesh(p.build(),furnMat);a.userData.own=true;g.add(a);
  if(pos.length){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(idx);q.computeVertexNormals();const w=new THREE.Mesh(q,fenceWireMat);w.userData.own=true;g.add(w);}
  return g;}});
let borderSaid=0;
function borderTold(x,z){const now=performance.now();if(now-borderSaid<7000)return;borderSaid=now;const p=POSTS.find(p=>Math.hypot(p.x-x,p.z-z)<p.H+14);
  if(p)toast('"Courier licence? Aldmoor only, sorry."',p.to+' is closed to you: turn round when you\'re ready');else if(!told('border'))tell('dispatch',['That\'s the border. We\'re not licensed past it, so turn round there.']);}
function updateBorder(dt){const px=bodyX(),pz=bodyZ();for(const p of POSTS){const near=Math.hypot(p.x-px,p.z-pz)<900;p.cw.visible=near;if(!near)continue;
    for(const a of p.arms){let car=false;for(const v of traffic){if(!v.on)continue;const m=v.mesh.position,dx=m.x-p.x,dz=m.z-p.z,al=(dx*p.tx+dz*p.tz)*a.e,lt=(dx*p.tz-dz*p.tx)*a.e;if(lt>-.5&&lt<p.H+1&&al>-(v.halfLen+34)&&al<v.halfLen+3){car=true;break;}}
      a.k=lerp(a.k,car?1:0,Math.min(1,(dt||.1)*3.2));a.arm.rotation.z=-a.k*1.35;}}}
