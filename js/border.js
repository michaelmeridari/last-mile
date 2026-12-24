/* ---------- the border ----------
   The kingdom ends at a fence. Where a road goes through there's a border post: other traffic is waved
   on, but a courier licence is only good in Aldmoor, so you're turned round. The one exception is Norvale: show the
   officer a visa (visa.js) and the barrier lifts, for you alone. Your mate needs one of their own. */
const POSTS=[],SOUTH_X=12350;          /* the southern fence runs as far as the sea */
/* the line between the two countries. The land may run on past it (WB can grow), but the fence stays here */
const NZ=-20000,NV_BOX=[13000,30000,-33000];
/* side: which country the bike and you are in. pass: the barrier's up for you: {e: whose lane (1 going out, -1 coming in), t} */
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
for(const b of[...MAPDATA.borders,...LBORDERS]){const FROM=b.from||'Aldmoor';const[bx,bz]=WP(b.at),r=ROADS.find(r=>r.name===b.road&&r.pts.some(p=>Math.hypot(p.x-bx,p.z-bz)<30))||ROADS.find(r=>r.pts.some(p=>Math.hypot(p.x-bx,p.z-bz)<20));if(!r)continue;
  let p=r.pts[0];for(const q of r.pts)if(Math.hypot(q.x-bx,q.z-bz)<Math.hypot(p.x-bx,p.z-bz))p=q;
  const o=b.dir||(bx<1?[-1,0]:bx>WB.x1-1?[1,0]:[0,-1]),s=p.tx*o[0]+p.tz*o[1]>0?1:-1,tx=p.tx*s,tz=p.tz*s,rot=Math.atan2(tx,tz),H=r.half,big=H>10;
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
  const fl=[[0x243a5a,0xe8812a,0xefe8d6],{Tortanya:[0x1d6f74,0xf0c04a,0xb24a2a],Norvale:[0x8a2a3a,0xf0d060,0x8a2a3a],Dalmalio:[0x2a6a8a,0xf4f1e6,0xd8503f]}[b.to]];if(b.from){fl[0]=LANDS[b.from.toLowerCase()].flag;fl[1]=(LANDS[b.to.toLowerCase()]||{flag:[0xa8322a,0xe8c45a,0x1f4a44]}).flag;}
  for(const e of[0,1]){const lx=(e?-1:1)*(H+7.5),lz=e?6:-6;g.tube([lx,-1,lz],[lx,9.5,lz],.09,.06,7,0xd8d8d4);for(let k=0;k<3;k++)g.box(lx+.1+k*.85,7.6,lz-.03,lx+.95+k*.85,9.3,lz+.03,fl[e][k]);}
  /* railings from the booths out to the fence, so there's no strolling round the end */
  if(b.to==='Norvale')for(const e of[-1,1]){const x0=e*(H+5.6),x1=e*(H+11),z1=(NZ-p.z+x1*tx)/tz,n=22,at=t=>[lerp(x0,x1,t),z1*t],h=t=>groundH(...W2(...at(t)))-p.y;for(let k=0;k<=n;k++){const[x,z]=at(k/n),y=h(k/n);g.tube([x,y-.3,z],[x,y+2.15,z],k%7?.022:.06,k%7?.022:.06,5,NAVY,true);}for(const q of[.25,1.95])for(let k=0;k<n;k+=2){const a=at(k/n),c=at((k+2)/n);g.tube([a[0],h(k/n)+q,a[1]],[c[0],h((k+2)/n)+q,c[1]],.035,.035,5,NAVY);}}
  const m=new THREE.Mesh(g.build(),furnMat);m.castShadow=true;scene.add(m);
  const sign=(txt,col,bg,z,ry,w)=>{const t=new THREE.Mesh(new THREE.PlaneGeometry(w,w/6),(q=>new THREE.MeshLambertMaterial({map:q,emissiveMap:q,emissive:0xffffff,emissiveIntensity:.55}))(canTex(1024,170,(c,W_,H_)=>{c.fillStyle=bg;c.fillRect(0,0,W_,H_);c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';let s=96;c.font='900 '+s+'px Rubik, sans-serif';while(c.measureText(txt).width>W_-50)c.font='900 '+(--s)+'px Rubik, sans-serif';c.fillText(txt,W_/2,H_/2+5);})));const[x,q]=W2(0,z);t.position.set(x,p.y+8.15,q);t.rotation.y=rot+ry;scene.add(t);const back=new THREE.Mesh(new THREE.BoxGeometry(w+.2,w/6+.2,.08),furnDark);back.position.set(x-tx*Math.sign(z)*.06,p.y+8.15,q-tz*Math.sign(z)*.06);back.rotation.y=rot;scene.add(back);};
  const sw=Math.min(2*H+3,20);sign('LEAVING '+FROM.toUpperCase()+' · '+b.to.toUpperCase()+' AHEAD','#fff','#243a5a',-4.45,Math.PI,sw);sign('WELCOME TO '+FROM.toUpperCase(),'#1b1230','#f3e6c8',4.45,0,sw);
  /* barrier arms, one for each direction */
  const arms=[];for(const e of[1,-1]){const post=new THREE.Group(),q=new GB(),len=H-(big?1:.2);q.cbox(0,.55,0,.45,1.3,.45,ORG);post.add(new THREE.Mesh(q.build(),furnMat));const a=new GB(),n=Math.round(len/1.1);for(let k=0;k<n;k++)a.cbox(-(k+.5)*len/n,0,0,len/n,.15,.1,k%2?0xf4f1e6:0xc8322a);a.cbox(-len*.55,-.02,0,.7,.7,.06,0xc8322a);a.cbox(.5,0,0,.7,.35,.3,DARK);
    const arm=new THREE.Mesh(a.build(),furnMat);arm.position.y=1.12;post.add(arm);const[x,z]=W2(e*(H+.5),0);post.position.set(x,p.y,z);post.rotation.y=rot+(e>0?0:Math.PI);scene.add(post);addCirc(x,z,.3);arms.push({arm,e,k:0});}
  /* two officers on duty */
  const cw=crowd(BODY.coat,pplMat,2);cw.count=2;const off=[];(b.to==='Norvale'?[[H-.75,-1.0,2.6],[-H+.75,1.0,-.5]]:[[H+1.9,-5.2,2.6],[-H-1.9,4.6,-.5]]).forEach(([lx,lz,y],i)=>{const[x,z]=W2(lx,lz),o={look:{kind:'coat',top:!i&&b.to==='Norvale'?0x7a2434:0x243a5a,leg:0x1c2230,hair:0x1c2230,skin:.2+i*.4,size:1,phase:i*2},x,y:groundH(x,z)+.05,z,yaw:rot+y,home:rot+y};off.push(o);putPerson(cw,i,o.look,x,o.y,z,o.yaw,0,3);});scene.add(cw);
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
  if(p&&p===norPost()&&landOpen()){if(borderAt()||BORD.pass||HOLD.on)return;borderSaid=now;toast('"One moment, please."',visaOk()?'Stop at the line and show him your '+visaWord():'Stop at the line for a word with him');return;}
  if(p&&p.from){borderSaid=now;landTold(p,x,z);return;}
  borderSaid=now;if(landOpen()&&inNorvale(x,z-9)){if(Math.abs(z-NZ)>40)toast('Too steep','Nobody gets over those mountains');else toast('That\'s the fence','The way through is the border post on the A5');return;}
  if(p&&p===norPost()&&visaOk())toast('"Your visa\'s in order. The road isn\'t."','Norvale is still clearing the snow: turn round when you\'re ready');
  else if(p)toast('"Courier licence? Aldmoor only, sorry."',p.to+' is closed to you: turn round when you\'re ready');else if(!told('border'))tell('dispatch',['That\'s the border. We\'re not licensed past it, so turn round there.']);}

/* ---------- the Norvale post ---------- */
/* a board on the way in, so nobody's surprised */
function visaBoard(add,W2,y,rot,H){const[x,z]=W2(H+3.0,-25),h=groundH(x,z),g=new THREE.Group(),p=new GB();for(const s of[-1,1])p.tube([s*1.15,-.6,0],[s*1.15,2.75,0],.05,.05,7,0x8a8f94);p.cbox(0,1.95,.03,2.7,1.5,.05,0x5c1826,true);g.add(new THREE.Mesh(p.build(),furnMat));
  const t=canTex(512,280,(c,w,h)=>{c.fillStyle=NVC.redS;c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=7;c.strokeRect(12,12,w-24,h-24);norvCrest(c,86,h/2,170);c.fillStyle='#fff';c.textAlign='left';c.font='800 50px Rubik, sans-serif';c.fillText('Visa control',168,98);c.font='600 32px Rubik, sans-serif';c.fillText('Stop at the line and',168,156);c.fillText('have your phone ready',168,200);c.fillStyle=NVC.yelS;c.font='600 25px Rubik, sans-serif';c.fillText('No visa? Office on the left',168,244);});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(2.62,1.43),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3}));f.position.set(0,1.95,-.002);f.rotation.y=Math.PI;g.add(f);g.position.set(x,h,z);g.rotation.y=rot;add(g);addCirc(x,z,.9);}
const borderWay=()=>{const p=norPost();if(!p)return null;return p.way||(p.way={name:'Norvale border',type:'border',x:p.x+p.tz*p.H/2-p.tx*9,z:p.z-p.tx*p.H/2-p.tz*9,y:p.y});};
/* where you are in the post: {p, lx, lz, out} when you're in a lane, stopped or on foot, and it's your turn */
function borderAt(){if(!landOpen())return null;const p=norPost();if(!p||P.inside||AB.bike>=0&&!P.foot)return null;const x=bodyX(),z=bodyZ();if(Math.abs(x-p.x)>40||Math.abs(z-p.z)>40)return null;const[lx,lz]=atLocal(p,x,z),s=BORD.side[P.foot?'foot':'bike']||(z<p.z?'n':'a');
  if(Math.abs(lx)>p.H+1.4||s==='a'&&(lz<-13||lz>1)||s==='n'&&(lz>16||lz<-1))return null;return{p,lx,lz,out:s==='a'};}
const borderIdle=()=>!BORD.pass&&!BORD.turn&&!HOLD.on;
/* showing your visa: look at the officer (or his booth) and hold the right mouse button while he checks it, five seconds */
const CHK={up:false,off:0,t:0,held:false,said:0,tick:0},CHKT=5,_chA=new THREE.Vector3(),_chB=new THREE.Vector3();
const chkDown=()=>zoomHeld||!!keys['e'];
function chkAim(){const p=norPost(),o=p&&p.off[0];if(!o)return false;camera.getWorldPosition(_chA);camera.getWorldDirection(_chB);const e=o.x===undefined?0:Math.sign(atLocal(p,o.x,o.z)[0])||1,b=p.W2(e*(p.H+4.2),0);
  for(const[x,y,z,c]of[[o.x,o.y+1.45,o.z,.955],[o.x,o.y+.8,o.z,.965],[b[0],p.y+1.6,b[1],.93]]){const dx=x-_chA.x,dy=y-_chA.y,dz=z-_chA.z,l=Math.hypot(dx,dy,dz)||1;if((dx*_chB.x+dy*_chB.y+dz*_chB.z)/l>(CHK.held?c-.06:c))return true;}return false;}
function borderReady(){const q=borderAt();return!(!q||!q.out||!borderIdle()&&!CHK.held&&!CHK.up||!P.foot&&P.v>1.2||P.foot&&byBike()&&q.lz<-9)&&q;}
function borderPrompt(){if(!borderReady())return'';if(!visaOk())return'E: Speak to the officer';
  if(CHK.held)return'He\'s checking your '+visaWord()+'  '+'●'.repeat(Math.min(5,Math.floor(CHK.t/CHKT*5+.001)))+'○'.repeat(5-Math.min(5,Math.floor(CHK.t/CHKT*5+.001)));
  return CHK.up?'Hold the right mouse button: turn your phone to him':'Look at the officer to get your '+visaWord()+' out';}
/* CHK.up: the phone's out, facing you. CHK.held: turned round to him, and he's reading it */
function chkTick(dt){const q=started&&!paused&&visaOk()&&!phoneOpen&&borderReady(),aim=!!q&&(CHK.up||borderIdle())&&chkAim(),on=aim&&CHK.up&&chkDown();
  if(aim){CHK.off=0;if(!CHK.up&&showVisa(null)){CHK.up=true;HOLD.keep=true;HOLD.face=false;}}else if(CHK.up&&(!q||(CHK.off+=dt)>.7)){CHK.up=false;HOLD.keep=false;HOLD.face=false;}
  CHK.near=!!q;
  if(on&&!CHK.held){CHK.held=true;CHK.t=0;CHK.tick=0;HOLD.face=true;if(!P.foot)P.v=0;}
  if(!CHK.held)return;lastLook=performance.now();   /* your head stays where you put it */
  if(!on){CHK.held=false;HOLD.face=false;if(CHK.t>.6&&q&&performance.now()-CHK.said>3000){CHK.said=performance.now();say_(pick(['Hold it up a moment longer, please.','I hadn\'t finished reading.','Nearly. Keep it still for me.']),2.6);}return;}
  CHK.t+=dt;if(Math.floor(CHK.t)>CHK.tick){CHK.tick=Math.floor(CHK.t);sfx('indicator-tick',.45);}
  if(CHK.t<CHKT)return;
  /* he doesn't lift the barrier on a country that isn't there yet (js/lands.js) */
  if(!landReady('norvale')){if(performance.now()-CHK.said>6000){CHK.said=performance.now();say_(pick(['All in order. They\'re just sweeping the snow off the road for you. One moment.','Fine. I\'m waiting for the all clear from the other side.']),4);}return;}CHK.held=CHK.up=false;HOLD.keep=false;BORD.nod=1.1;BORD.pass={e:q.lx>=0?1:-1,t:0};sfx('phone-pop',.5);const first=!told('norvale');
  say_(nvCit()?pick(['Ah, one of ours! Welcome home. Mind the cows.','Home again. Your mother rang. She rings everybody.','Good photo. You look cold. Good.']):first?'First time? '+['Parcels. Good. We like parcels.','Look at the mountains from the lay-by, please, not the bends.','Skiing! Bend your knees.','For the cheese? A sensible answer.'][VISA.p]+' Welcome to Norvale.':pick(['That\'s all in order. Safe travels.','You again! Through you go.','Lovely photo. Mind the hairpins.','Thank you. Snow higher up, so go gently.','All good. Give my love to the cows.']),4.6);}
const say_=(s,t)=>{toast('Officer','"'+s+'"');HINT.t=t||4;};
/* E at the line, on the bike or on foot. true if it was for the border */
function borderUse(){if(!started||!borderPrompt())return false;const q=borderAt(),e=q.lx>=0?1:-1;if(!P.foot)P.v=0;
  if(visaOk())return true;   /* held up to him instead: chkTick */
  say_(told('novisa')?'The office is just behind you, on the left as you came in. It has the flag on it.':'No visa? No trouble. There\'s a small office just behind you, on the left as you came in. They\'ll do you one while you wait.',5.2);told('novisa');
  return true;}
/* put you back the way you came (nothing asks for it now there's an office to go to: BORD.turn) */
function borderTurn(){const p=norPost(),q=borderAt();if(!q||!q.out)return;blackout(()=>{if(P.foot){[FT.x,FT.z]=p.W2(clamp(q.lx,-p.H,p.H),-9);FT.yaw=Math.atan2(p.tx,p.tz);FT.pitch=0;}else{const[x,z]=p.W2(-p.H*.5,-16);P.pos.set(x,surfaceH(x,z,p.y),z);P.yaw=Math.atan2(p.tx,p.tz);P.v=P.rev=P.steer=0;lookYaw=lookPitch=0;}});}
function borderState(){return visaOk()||BORD.pass||HOLD.on?[visaOk()?1:0,BORD.pass?BORD.pass.e:0,HOLD.on?1:0]:null;}
const borderHeard=a=>Array.isArray(a)?{ok:a[0]===1,e:a[1]===1||a[1]===-1?a[1]:0,up:a[2]===1}:null;
function tickPost(dt){const p=norPost();if(!p||!landOpen())return;const x=bodyX(),z=bodyZ(),near=Math.hypot(x-p.x,z-p.z);
  if(!P.foot)BORD.side.foot=BORD.side.bike;
  if(BORD.turn>0&&(BORD.turn-=dt)<=0){BORD.turn=0;borderTurn();}
  /* the barrier comes down behind you, or when you've changed your mind */
  if(BORD.pass){const b=BORD.pass,lz=atLocal(p,x,z)[1]*b.e;b.t+=dt;if(lz>7||lz<-24||b.t>60||near>60)BORD.pass=null;}
  /* on the way home it's a glance and a wave: just slow down for the line */
  const q=near<60&&borderIdle()&&borderAt();const yw=P.foot?FT.yaw:P.yaw,home=Math.sin(yw)*p.tx+Math.cos(yw)*p.tz>.25;if(q&&!q.out&&home&&q.lz>0&&(P.foot||P.v<5)&&dt>0){BORD.pass={e:q.lx>=0?1:-1,t:0};BORD.wave=2.8;say_(NATION!=='aldmoor'?(told('home1'),pick(['Welcome to Aldmoor. Keep left. It\'s flatter from here.','No visa needed. We\'re just pleased somebody came.','In you come. Anything to declare? Weather? We\'ve got our own, thanks.'])):told('home1')?pick(['Home again? Through you go.','Evening. Or morning. Through you go.','Bring me any cheese? No? Next time.','Welcome back. It\'s flat from here.']):'Welcome home. Anything to declare? Only snow? Through you go.',3.6);}
  if(near>400)return;
  for(const v of traffic)if(v.on&&near<40)v.heldT=0;   /* nobody hoots at a border */
  for(const m of COOP.mates.values())if(m.s.vis&&m.s.vis.up)m.wv=Math.max(m.wv,.2);
  /* the officers look at whoever's there, nod, and wave you on */
  BORD.wave=Math.max(0,BORD.wave-dt);BORD.nod=Math.max(0,BORD.nod-dt);let ch=false;p.off.forEach((o,i)=>{const mine=near<17&&(BORD.side[P.foot?'foot':'bike']==='n')===(i===1),d=Math.atan2(-(x-o.x),-(z-o.z)),want=mine?d:o.home,a=turn_(o.yaw,want,Math.min(1,dt*5)),pose=i&&BORD.wave>0?2:!i&&BORD.pass?2:!i&&(HOLD.on||BORD.turn)?4:3,nod=!i&&BORD.nod>0?Math.sin((1.1-BORD.nod)/1.1*Math.PI*2)**2*.10:0;
    if(Math.abs(a-o.yaw)>.001||pose!==o.pose||nod!==o.nod){o.yaw=a;o.pose=pose;o.nod=nod;ch=true;putPerson(p.cw,i,o.look,o.x,o.y,o.z,a,0,pose);if(nod){p.cw.getMatrixAt(i,_bm);_bm.multiply(_bn.makeRotationX(-nod));p.cw.setMatrixAt(i,_bm);}}});
  if(ch){p.cw.instanceMatrix.needsUpdate=true;p.cw.geometry.attributes.iMisc.needsUpdate=true;}}
/* somebody waiting at the line keeps it down for the cars behind them: how far back they are, or -99 */
function postQueue(p,e){if(!landOpen())return -99;let w=-99;const one=(x,z,ok)=>{if(ok)return;const[lx,lz]=atLocal(p,x,z),l=lz*e;if(lx*e>-.4&&lx*e<p.H+1&&l>-16&&l<0)w=Math.max(w,l);};
  one(bodyX(),bodyZ(),!!BORD.pass);for(const m of COOP.mates.values())one(m.s.foot?m.fx:m.x,m.s.foot?m.fz:m.z,m.s.vis&&m.s.vis.e);return w;}
const _bm=new THREE.Matrix4(),_bn=new THREE.Matrix4();
function updateBorder(dt){chkTick(dt||0);holdTick(dt||0);tickPost(dt||0);const px=bodyX(),pz=bodyZ();for(const p of POSTS){const near=Math.hypot(p.x-px,p.z-pz)<900;p.cw.visible=near;if(!near)continue;const nv=p===norPost();
    for(const a of p.arms){let car=nv&&(BORD.pass&&BORD.pass.e===a.e||[...COOP.mates.values()].some(m=>m.s.vis&&m.s.vis.e===a.e&&Math.hypot(m.x-p.x,m.z-p.z)<80));const w=nv?postQueue(p,a.e):-99;if(p.land&&!nv&&LANDX.length&&landPass(p,a.e))car=true;if(!car)for(const v of traffic){if(!v.on)continue;const m=v.mesh.position,dx=m.x-p.x,dz=m.z-p.z,al=(dx*p.tx+dz*p.tz)*a.e,lt=(dx*p.tz-dz*p.tx)*a.e;if(lt>-.5&&lt<p.H+1&&al>-(v.halfLen+34)&&al>w&&al<v.halfLen+3){car=true;break;}}
      a.k=lerp(a.k,car?1:0,Math.min(1,(dt||.1)*3.2));a.arm.rotation.z=-a.k*1.35;}}}
