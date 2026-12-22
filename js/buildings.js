/* ---------- walk-in buildings: café, depot, games shop ----------
   Hollow shells with a doorway; the room inside is flat unlit colours and only drawn when you're near. */
const SHELLS=[];const SW=18,SD=14,SH=5,ID=12,IH=4.2;
const bm=c=>new THREE.MeshBasicMaterial({color:c});
function box(g,w,h,d,x,y,z,c){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),bm(c));m.position.set(x,y,z);g.add(m);return m;}
function boardTex(lines,bg,fg,w=512,h=160){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  lines.forEach((l,i)=>{g.font=(i?'700 30px':'italic 900 46px')+' Rubik, sans-serif';g.fillText(l,w/2,h*(i+1)/(lines.length+1));});return new THREE.CanvasTexture(c);}
function npc(g,x,z,shirt,hair){const n=new THREE.Group();box(n,.5,.9,.3,0,.45,0,0x2a2a38);const b=new THREE.Mesh(new THREE.CylinderGeometry(.3,.33,.75,10),bm(shirt));b.position.y=1.28;n.add(b);
  const h=new THREE.Mesh(new THREE.SphereGeometry(.22,14,10),bm(0xe0b090));h.position.y=1.85;n.add(h);const hr=new THREE.Mesh(new THREE.SphereGeometry(.23,14,10,0,7,0,1.4),bm(hair));hr.position.y=1.88;n.add(hr);n.position.set(x,0,z);g.add(n);return n;}
const STYLE={
  cafe:{ext:0xc8643c,awn:0xf3e6c8,signC:'#ffd98a',floor:0x6b4a33,ceil:0xf0e6d6,back:0xe8d6b8,side:0xd8c4a4,front:0xcbb796,counter:0x5a3a28,top:0x2e2e2e},
  depot:{ext:0x4a5a7a,awn:0xffb347,signC:'#ffb347',floor:0x5a5d66,ceil:0xd0d4dc,back:0x8a9099,side:0x7a808a,front:0x747a84,counter:0x3a4a6a,top:0x22252e},
  games:{ext:0x5a3db8,awn:0xff5fa8,signC:'#5fe3ff',floor:0x1e1836,ceil:0x15102a,back:0x2a2050,side:0x241a46,front:0x201840,counter:0x3a2a7a,top:0xff5fa8}};
/* ---------- Pixel Pit high-score board (one canvas, shown in every shop) ---------- */
const LB_LOCALS=[['Gus at the depot',.9],['Mo from Kestrel Bay',.75],['Fenmoor Phil',.6],['Larch Cross Lou',.45],['Brannock Bea',.3]];
const lbC=document.createElement('canvas');lbC.width=512;lbC.height=640;const lbT=new THREE.CanvasTexture(lbC);
function drawLeaderboard(){
  try{GAMES;BEST;}catch(_){return;}   /* phone.js not loaded yet: main draws it at start */
  const g=lbC.getContext('2d');g.fillStyle='#120c26';g.fillRect(0,0,512,640);
  g.strokeStyle='#5fe3ff';g.lineWidth=6;g.strokeRect(8,8,496,624);
  g.fillStyle='#ff5fa8';g.font='900 40px Rubik, sans-serif';g.textAlign='center';g.fillText('HIGH SCORES',256,62);
  let y=104;
  for(const id in GAMES){
    /* the locals' scores are fixed per game, so the board stays the same in every shop */
    let seed=0;for(const ch of id)seed=(seed*31+ch.charCodeAt(0))%997;
    const top=[10,25,40][Object.keys(GAMES).indexOf(id)%3]+seed%17;
    const rows=LB_LOCALS.slice(0,3).map(([n,f],i)=>[n,Math.max(1,Math.round(top*f))]);
    if(BEST[id])rows.push(['YOU',BEST[id]]);rows.sort((a,b)=>b[1]-a[1]);
    g.fillStyle='#5fe3ff';g.font='800 28px Rubik, sans-serif';g.textAlign='left';g.fillText(GAMES[id].name.toUpperCase(),30,y);y+=10;
    rows.slice(0,4).forEach(([n,s],i)=>{y+=34;const me=n==='YOU';g.fillStyle=me?'#ffb347':'#f3f3f3';g.font=(me?'800 ':'600 ')+'24px Rubik, sans-serif';
      g.textAlign='left';g.fillText((i+1)+'. '+n,44,y);g.textAlign='right';g.fillText(String(s),480,y);});
    y+=44;
  }
  lbT.needsUpdate=true;
}
const FURNISH={
  cafe(g,r){box(g,1.2,.7,.6,-2.5,1.5,-ID/2+2,0xb8bcc8);
    /* the counter: cake under a dome, pastries on plates, cups by the machine */
    {const cz=-ID/2+2,y=1.16;
     foodAt(g,'cake-slicer',2.2,y,cz,.42);
     foodAt(g,'plate',.9,y,cz+.1,.34);foodAt(g,'croissant',.9,y+.03,cz+.1,.2,.4);
     foodAt(g,'plate',3.3,y,cz+.1,.34);foodAt(g,'donut-sprinkles',3.22,y+.03,cz+.05,.12);foodAt(g,'donut-chocolate',3.38,y+.03,cz+.15,.12);
     foodAt(g,'muffin',-.6,y,cz+.2,.12);foodAt(g,'muffin',-.4,y,cz+.05,.12);foodAt(g,'cupcake',-.8,y,cz,.12);
     foodAt(g,'cup-saucer',-1.7,y,cz+.15,.14);foodAt(g,'cup-coffee',-3.3,y,cz+.1,.14);foodAt(g,'soda-bottle',-3.7,y,cz+.25,.26);}npc(g,.5,-ID/2+1.1,0x2a7a5a,0x3a2a1a);
    const mb=new THREE.Mesh(new THREE.PlaneGeometry(6,1.9),new THREE.MeshBasicMaterial({map:boardTex(['MENU','Flat white £4 · Tea £3','Bacon roll £6 · Cake £3'],'#1d2a22','#f3e6c8')}));mb.position.set(0,2.7,-SD/2+.4);g.add(mb);
    for(const[x,z]of[[-5,1],[-5,-2.5],[4.5,1.5],[5.5,-2.5]]){box(g,.12,.75,.12,x,.38,z,0x2e2e2e);const t=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.06,16),bm(0xd8c4a4));t.position.set(x,.78,z);g.add(t);
      box(g,.45,.45,.45,x+.9,.23,z,0x8a5a3a);box(g,.45,.45,.45,x-.9,.23,z,0x8a5a3a);
      const set=pick([['mug','sandwich'],['cup-saucer','cookie-chocolate'],['mug','pancakes'],['cup-coffee','waffle']]);
      foodAt(g,set[0],x+.2,.81,z+.15,.13,rr(0,6));foodAt(g,'plate',x-.18,.81,z-.1,.32);foodAt(g,set[1],x-.18,.83,z-.1,.2,rr(0,6));}
    npc(g,-5.9,1,0xd84a4a,0xe0c070);},
  depot(g,r){npc(g,-.5,-ID/2+1.1,0xf5d000,0x1a1a1a);
    for(const x of[-7,7])for(let y=0;y<3;y++){box(g,.15,.05,4,x,y*1.1+.3,-1,0x4a4f5a);
      for(let k=0;k<4;k++){const w=rr(.5,.9),h=rr(.4,.8);box(g,w,h,w,x+rr(-.2,.2),y*1.1+.35+h/2,-2.6+k*1.1,pick([0xb07a4a,0xc89060,0x9a6a3a]));}}
    const jb=new THREE.Mesh(new THREE.PlaneGeometry(5,1.6),new THREE.MeshBasicMaterial({map:boardTex([r.loc.name.toUpperCase()+' JOBS','Ask at the counter'],'#1a2a4a','#ffb347')}));jb.position.set(0,2.8,-SD/2+.4);g.add(jb);
    for(let k=0;k<5;k++)box(g,rr(.5,1),rr(.4,.8),rr(.5,.9),rr(-5,-3)*(k%2?1:-1),.3,rr(-1,3),pick([0xb07a4a,0xc89060]));},
  games(g,r){npc(g,.3,-ID/2+1.1,0x5fe3ff,0xff5fa8);
    for(const x of[-7.2,7.2])for(let y=0;y<4;y++)for(let k=0;k<7;k++)box(g,.15,.32,.22,x,.5+y*.6,-3.5+k*.8+rr(-.1,.1),pick([0xff5fa8,0x5fe3ff,0xffb347,0x7cf2a0,0xc08aff]));
    box(g,1,1.9,.9,5.5,.95,2.5,0x2a1a5a);box(g,.8,.6,.05,5.5,1.4,2.04,0x5fe3ff);
    const ns=new THREE.Mesh(new THREE.PlaneGeometry(6,1.6),new THREE.MeshBasicMaterial({map:boardTex(['PIXEL PIT','New games for your phone'],'#120c26','#ff5fa8')}));ns.position.set(0,2.8,-SD/2+.4);g.add(ns);
    box(g,SW-1,.06,.06,0,.06,-SD/2+.5,0x5fe3ff);
    /* high-score board on the right wall, facing the room */
    const lb=new THREE.Mesh(new THREE.PlaneGeometry(2.4,3),new THREE.MeshBasicMaterial({map:lbT}));lb.position.set(SW/2-.42,2.2,3.2);lb.rotation.y=-Math.PI/2;g.add(lb);
    drawLeaderboard();}};
/* outside seating: parasol tables on the services forecourt, bistro tables under the awning in town */
function parasol(g,x,z,c){const p=new GB();p.tube([0,0,0],[0,2.7,0],.04,.03,6,0xd8d4c8);p.tube([0,.72,0],[0,.78,0],.62,.62,16,0x8a6a4a,true);
  for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+Math.PI/4,C=k%2?0xefe8d8:c,A=[Math.cos(a)*1.5,2.2,Math.sin(a)*1.5],B=[Math.cos(b)*1.5,2.2,Math.sin(b)*1.5];p.tri(B,A,[0,2.75,0],C);p.tri(A,B,[0,2.72,0],0x8a8478);p.quad([B[0],2.02,B[2]],[A[0],2.02,A[2]],A,B,C);}
  for(let k=0;k<3;k++){const a=k*2.1+.4;p.cbox(Math.cos(a)*1.15,.45,Math.sin(a)*1.15,.4,.06,.4,0x8a6a4a);p.cbox(Math.cos(a)*1.15,.22,Math.sin(a)*1.15,.08,.44,.08,0x3a3a3a);}
  const m=new THREE.Mesh(p.build(),furnMat);m.position.set(x,0,z);g.add(m);}
function cafeTerrace(g,r){
  g.updateMatrixWorld(true);
  const solid=(x,z,rad)=>{const p=g.localToWorld(new THREE.Vector3(x,0,z));addCirc(p.x,p.z,rad);};
  const chair=(x,z)=>{box(g,.42,.45,.42,x,.23,z,0x2e2e2e);box(g,.42,.5,.06,x,.7,z+(z>0?.2:-.2),0x2e2e2e);};
  if(r.loc.type==='services'){
    for(const[x,z]of[[-6,SD/2+4.5],[6,SD/2+4.5],[-6.5,SD/2+8.5],[6.5,SD/2+8.5]]){
      parasol(g,x,z,pick([0xc4523e,0x2f6a5a,0xd8a23a]));solid(x,z,.9);}
  } else {
    for(const x of[-5.2,5.2]){const z=SD/2+1.3;
      box(g,.08,.72,.08,x,.36,z,0x2e2e2e);const t=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.04,14),new THREE.MeshLambertMaterial({color:0xe8e8e8}));t.position.set(x,.74,z);g.add(t);
      chair(x-.75,z);chair(x+.75,z);foodAt(g,pick(['mug','cup-saucer','cup-coffee']),x+.1,.76,z,.13,rr(0,6));solid(x,z,.5);}
  }
}
function makeShell(r){
  const st=STYLE[r.type],g=new THREE.Group();if(r.y===undefined)r.y=typeof groundH==='function'?groundH(r.x,r.z):0;g.position.set(r.x,r.y,r.z);g.rotation.y=Math.atan2(r.ox,r.oz);scene.add(g);
  const ext=worldFX(new THREE.MeshPhongMaterial({color:st.ext,specular:0x0c0c0c}),{key:'shellx',color:`{float u=abs(normalize(vNormal).y)>2.?0.:vWP.x*.77+vWP.z*.64,a=fwidth(u);float f=smoothstep(.12,.03,a),b=abs(fract(u/.42)-.5);
    diffuseColor.rgb*=(1.-.34*smoothstep(.44,.5,b)*f)*(.88+.10*h21(vec2(floor(u/.42),4.))+.14*vn(vec2(u*1.5,vWP.y*.5)));}`});
  const Wl=(w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),ext);m.position.set(x,y,z);g.add(m);};
  const fw=SW/2-1.2,fz=SD/2-.15;
  Wl(SW,SH,.3,0,SH/2,-SD/2+.15);Wl(.3,SH,SD,-SW/2+.15,SH/2,0);Wl(.3,SH,SD,SW/2-.15,SH/2,0);
  Wl(fw,SH,.3,-(1.2+fw/2),SH/2,fz);Wl(fw,SH,.3,1.2+fw/2,SH/2,fz);Wl(2.4,SH-2.8,.3,0,2.8+(SH-2.8)/2,fz);Wl(SW,.4,SD,0,SH+.2,0);
  for(const x of[-5,5]){const w=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.2),new THREE.MeshBasicMaterial({color:0xffd98a}));w.position.set(x,1.9,SD/2+.02);g.add(w);winMats.push(w.material);}
  const aw=new THREE.Mesh(new THREE.BoxGeometry(SW-2,.25,2.4),new THREE.MeshLambertMaterial({color:st.awn}));aw.position.set(0,3.25,SD/2+1.1);aw.rotation.x=.25;g.add(aw);
  const sign=signBoard(r.name.toUpperCase(),st.signC,'#140e30',9,1.4,0,[]);sign.position.set(0,3.45,SD/2+.06);g.add(sign);
  if(r.type==='cafe')cafeTerrace(g,r);
  /* inside: one room, drawn only when you're close */
  const inner=new THREE.Group();g.add(inner);const iw=SW-.7,idp=SD-.7,ifz=SD/2-.33;
  box(inner,iw,.06,idp,0,.03,0,st.floor);box(inner,iw,.05,idp,0,IH,0,st.ceil);
  box(inner,iw,IH,.04,0,IH/2,-SD/2+.33,st.back);box(inner,.04,IH,idp,-SW/2+.33,IH/2,0,st.side);box(inner,.04,IH,idp,SW/2-.33,IH/2,0,st.side);
  box(inner,fw-.2,IH,.04,-(1.2+fw/2),IH/2,ifz,st.front);box(inner,fw-.2,IH,.04,1.2+fw/2,IH/2,ifz,st.front);box(inner,2.4,IH-2.8,.04,0,2.8+(IH-2.8)/2,ifz,st.front);
  for(const lx of[-4,0,4])box(inner,2.4,.05,.6,lx,IH-.06,0,0xfff6dc);
  box(inner,8,1.1,1,0,.55,-ID/2+2,st.counter);box(inner,8.2,.08,1.15,0,1.12,-ID/2+2,st.top);
  FURNISH[r.type](inner,r);
  const rx=r.oz,rz=-r.ox,rot=Math.atan2(r.ox,r.oz);
  for(const[x0,x1,z0,z1]of[[-SW/2,SW/2,-SD/2,-SD/2+.35],[-SW/2,-SW/2+.35,-SD/2,SD/2],[SW/2-.35,SW/2,-SD/2,SD/2],[-SW/2,-1.2,SD/2-.35,SD/2],[1.2,SW/2,SD/2-.35,SD/2],[-4.1,4.1,-ID/2+1.5,-ID/2+2.5]]){
    const lx=(x0+x1)/2,lz=(z0+z1)/2;addRect(r.x+lx*rx+lz*r.ox,r.z+lx*rz+lz*r.oz,(x1-x0)/2,(z1-z0)/2,rot);}
  addRoof(r.x,r.z,SW/2,SD/2,rot);{const az=SD/2+1.2;addRoof(r.x+az*r.ox,r.z+az*r.oz,SW/2-1,1.2,rot);}
  SHELLS.push({...r,g,inner,rx,rz,
    rects:[[-SW/2,SW/2,-SD/2,-SD/2+.35],[-SW/2,-SW/2+.35,-SD/2,SD/2],[SW/2-.35,SW/2,-SD/2,SD/2],[-SW/2,-1.2,SD/2-.35,SD/2],[1.2,SW/2,SD/2-.35,SD/2],[-4.1,4.1,-ID/2+1.5,-ID/2+2.5]],
    fx:r.x+r.ox*(SD/2+1.5),fz:r.z+r.oz*(SD/2+1.5)});
}
for(const r of SHELL_REQ)makeShell(r);
const toLocal=(sh,x,z)=>{const dx=x-sh.x,dz=z-sh.z;return[dx*sh.rx+dz*sh.rz,dx*sh.ox+dz*sh.oz];};
const toWorld=(sh,lx,lz)=>[sh.x+lx*sh.rx+lz*sh.ox,sh.z+lx*sh.rz+lz*sh.oz];
/* push a walker out of walls and counters */
function collideShells(x,z){
  const R=.35;
  for(const sh of SHELLS){if(Math.abs(sh.x-x)>16||Math.abs(sh.z-z)>16)continue;let[lx,lz]=toLocal(sh,x,z);let moved=false;
    for(const[x0,x1,z0,z1]of sh.rects){if(lx>x0-R&&lx<x1+R&&lz>z0-R&&lz<z1+R){const pl=lx-(x0-R),pr=(x1+R)-lx,pb=lz-(z0-R),pf=(z1+R)-lz,m=Math.min(pl,pr,pb,pf);
      if(m===pl)lx=x0-R;else if(m===pr)lx=x1+R;else if(m===pb)lz=z0-R;else lz=z1+R;moved=true;}}
    if(moved)[x,z]=toWorld(sh,lx,lz);}
  return[x,z];
}
function shellAt(x,z){for(const sh of SHELLS){if(Math.abs(sh.x-x)>12||Math.abs(sh.z-z)>12)continue;const[lx,lz]=toLocal(sh,x,z);if(Math.abs(lx)<SW/2-.3&&Math.abs(lz)<SD/2-.3)return sh;}return null;}
function nearShellFront(x,z,r){let b=null,bd=r;for(const sh of SHELLS){const d=Math.hypot(sh.fx-x,sh.fz-z);if(d<bd){bd=d;b=sh;}}return b;}
function roomSpot(){if(!P.inside)return null;const[lx,lz]=toLocal(P.inside,FT.x,FT.z);return Math.abs(lx)<4.5&&lz<.5?'counter':null;}

/* ---------- parked bike (seen when on foot) ---------- */
const parked=new THREE.Group();
{
  const body=new THREE.MeshLambertMaterial({color:0xd84a4a}),blk=new THREE.MeshLambertMaterial({color:0x17181f}),chrome=new THREE.MeshLambertMaterial({color:0xb8bcc8});
  for(const z of[-.72,.72]){const w=new THREE.Mesh(new THREE.TorusGeometry(.32,.1,8,20),blk);w.rotation.y=Math.PI/2;w.position.set(0,.33,z);parked.add(w);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.12,10),chrome);hub.rotation.z=Math.PI/2;hub.position.set(0,.33,z);parked.add(hub);}
  const frame=new THREE.Mesh(new THREE.BoxGeometry(.22,.3,1.1),blk);frame.position.set(0,.55,0);parked.add(frame);
  const tank=new THREE.Mesh(new THREE.BoxGeometry(.38,.28,.55),body);tank.position.set(0,.85,-.2);parked.add(tank);
  const seat=new THREE.Mesh(new THREE.BoxGeometry(.3,.1,.6),blk);seat.position.set(0,.86,.35);parked.add(seat);
  const tail=new THREE.Mesh(new THREE.BoxGeometry(.26,.18,.35),body);tail.position.set(0,.8,.72);tail.rotation.x=-.3;parked.add(tail);
  const fair=new THREE.Mesh(new THREE.BoxGeometry(.5,.4,.3),body);fair.position.set(0,.95,-.68);fair.rotation.x=.35;parked.add(fair);
  const fork=new THREE.Mesh(new THREE.BoxGeometry(.08,.6,.08),chrome);fork.position.set(0,.6,-.66);fork.rotation.x=.3;parked.add(fork);
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.7,6),blk);bar.rotation.z=Math.PI/2;bar.position.set(0,1.08,-.5);parked.add(bar);
  const lamp=new THREE.Mesh(new THREE.BoxGeometry(.18,.1,.05),new THREE.MeshBasicMaterial({color:0xfff1d6}));lamp.position.set(0,.95,-.85);parked.add(lamp);
  const tl=new THREE.Mesh(new THREE.BoxGeometry(.14,.06,.04),tailM);tl.position.set(0,.84,.9);parked.add(tl);
  const box=new THREE.Mesh(new THREE.BoxGeometry(.42,.32,.4),blk);box.position.set(0,1.02,.62);parked.add(box);
}
/* the real dash on the parked bike, same live screen as when riding */
{const pd=new THREE.Mesh(new THREE.PlaneGeometry(.36,.18),new THREE.MeshBasicMaterial({map:dashT}));pd.position.set(0,1.16,-.52);pd.rotation.x=-.6;parked.add(pd);pd.userData.keep=1;
 const hood=new THREE.Mesh(new THREE.BoxGeometry(.42,.03,.14),new THREE.MeshLambertMaterial({color:0x111111}));hood.position.set(0,1.24,-.59);hood.rotation.x=-.35;parked.add(hood);hood.userData.keep=1;}
parked.visible=false;scene.add(parked);
const FT={x:0,z:0,yaw:0,pitch:0,bob:0};
function bodyX(){return P.foot?FT.x:P.pos.x;}function bodyZ(){return P.foot?FT.z:P.pos.z;}
function toggleFoot(){
  if(!started||paused||boardOpen)return;
  if(P.inside){toast('You\'re indoors','Head outside to your bike first');return;}
  if(!P.foot){
    if(P.v>2){toast('Stop first','Come to a stop before getting off');return;}
    P.foot=true;P.v=0;P.rev=0;P.revHold=0;const rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);
    FT.x=P.pos.x-rx*1.1;FT.z=P.pos.z-rz*1.1;FT.yaw=P.yaw+lookYaw;FT.pitch=lookPitch;
  } else {
    if(Math.hypot(FT.x-P.pos.x,FT.z-P.pos.z)>3.2){toast('Too far from the bike','Walk back to it, it\'s on your map');return;}
    P.foot=false;lookYaw=0;lookPitch=0;
  }
}
