/* ---------- Isenhalm: getting up it, getting down it, and keeping warm ----------
   isWalk() is wrapped round homeWalk(), which has the last word on where your feet go. What it makes of a slope, as rise over run:
     under ISK.scr     walking. Off the trodden snow you sink, unless you've snowshoes on
     under ISK.wall    hands and knees: slow
     over it           ice axes, or you're not going up it. ISC.grip runs down, faster when you hurry. Hold E to hang on a screw and get it back, or stand on something flatter. Out of grip: down you go,
                       as far as your last screw if you put one in, and otherwise as far as the slope does. It costs you nothing but the climb
     ISC.den           you're in out of the wind: the hut, the ice cave. Set by js/island.js and js/ispost.js through ISDENS
   Skis: js/ski.js does all of it; they're yours, so they come out of the pack (F) anywhere there's snow. Warmth is P.warm, as everywhere, and the flask (TMC.water, a quarter a cup) puts it back */
const ISK={scr:.68,wall:.98,up:1.15,fast:1.75,deep:.42,shoe:.95,drain:.0085,work:.0055,back:.16,hang:.20};
const ISC={grip:1,wall:0,hang:false,screw:null,slide:0,sv:0,sx:0,sz:0,sw:0,den:false,gx:0,gz:0,st:0,moved:0,hud:null,arms:null,shoes:null,ski:false,puff:0,t:0,said:{}};
const ISDENS=[];      /* {x,z,r} or {x,z,hw,hd,c,s}: places the wind doesn't get into. warm: and there's a fire */
const isDen=(x,z)=>{for(const d of ISDENS){const u=x-d.x,v=z-d.z;if(d.r?Math.hypot(u,v)<d.r:Math.abs(u*d.c-v*d.s)<d.hw&&Math.abs(u*d.s+v*d.c)<d.hd)return d;}return null;};
const isOnHill=()=>isHere()&&P.foot&&!P.inside&&!SK.held&&!CINE.sit&&!plAboard()&&!SWM.on&&HO.me<0;
{const f=homeWalk;homeWalk=function(x,z,px,pz){if(!isOnHill()||Math.hypot(x-px,z-pz)>3)return f(x,z,px,pz);const p=isWalk(x,z,px,pz);return f(p.x,p.z,px,pz);};}
function isWalk(x,z,px,pz){const dt=Math.min(.05,ISC.dt||.016),C=ISC;let dx=x-px,dz=z-pz;const E=.9,y=surfaceH(px,pz,FT.y),gx=(groundH(px+E,pz)-groundH(px-E,pz))/(2*E),gz=(groundH(px,pz+E)-groundH(px,pz-E))/(2*E),s=C.st=y-groundH(px,pz)>.4?0:Math.hypot(gx,gz);C.gx=gx;C.gz=gz;
  if(C.slide>0){return{x:px+C.sx*dt,z:pz+C.sz*dt};}
  const d=Math.hypot(dx,dz);C.moved=0;C.wall=smooth(ISK.scr,ISK.wall+.1,s);if(s<ISK.wall){C.hang=false;if(s<.75){C.top=null;if(C.screw&&s<.55)C.screw=null;}}
  if(C.hang)return{x:px,z:pz};
  if(d<1e-5){if(s>1.15&&!TMC.own.axes)isSlip(1);return{x,z};}
  if(s<ISK.scr){isRaw(px,pz);const soft=clamp(1-ISF.pack*1.4-ISF.ice-ISF.dark-(ISF.shore<60?1:0),0,1)*(y-groundH(px,pz)>.4?0:1),k=lerp(1,TMC.own.shoes?ISK.shoe:ISK.deep,soft)*(1-.35*clamp((dx*gx+dz*gz)/d/ISK.scr,0,1));C.soft=soft;if(soft>.8&&!TMC.own.shoes&&!C.said.deep){C.said.deep=1;toast('Up to your knees','Snowshoes would be a thing. Ingrid has some. So does the piste, in its way: somebody\'s trodden it');}C.moved=d*k/dt;return{x:px+dx*k,z:pz+dz*k};}
  C.soft=0;
  if(s<ISK.wall){const up=(dx*gx+dz*gz)/s;let k=.40;if(up<0)k=.55;C.moved=d*k/dt;return{x:px+dx*k,z:pz+dz*k};}
  /* a wall */
  const ux=gx/s,uz=gz/s,up=dx*ux+dz*uz,ac=-dx*uz+dz*ux;if(!TMC.own.axes){if(up>0){if(!C.said.axe||performance.now()-C.said.axe>30000){C.said.axe=performance.now();toast('That\'s a wall','You\'d want a pair of ice axes for that, and some screws. Ingrid sells both, and doesn\'t ask');}dx=-uz*ac*.4;dz=ux*ac*.4;return{x:px+dx,z:pz+dz};}isSlip(1);return{x:px+dx*.5,z:pz+dz*.5};}
  /* along the ice, not across the map: the steeper it is the less ground you cover */const v=(keys['shift']?ISK.fast:ISK.up)*(P.warm<25?.75:1),L=Math.hypot(up,ac)||1,w=v*dt,cu=up/L*w/Math.sqrt(1+s*s),ca=ac/L*w*.75;C.moved=v;C.fast=!!keys['shift'];return{x:px+ux*cu-uz*ca,z:pz+uz*cu+ux*ca};}
/* off you come */
function isSlip(k){const C=ISC;if(C.slide>0||C.grace>0)return;C.slide=9;C.hang=false;C.sv=k?2:4;C.y0=FT.y;sfx(SFX['ski-fall']?'ski-fall':'step-pave',.7);sfx('ty-crumble',.35);P.shake=.5;}
function isSlideTick(dt){const C=ISC,s=C.st,l=Math.hypot(C.gx,C.gz)||1;C.sv=Math.min(17,C.sv+(9.5*Math.min(1,s)-2.6-(s<.62?7:0))*dt);C.sx=-C.gx/l*C.sv/Math.sqrt(1+s*s);C.sz=-C.gz/l*C.sv/Math.sqrt(1+s*s);if((C.puff-=dt)<0){C.puff=.03;for(let i=0;i<3;i++)skPuff(FT.x+(Math.random()-.5),FT.y+.3,FT.z+(Math.random()-.5),(Math.random()-.5)*3,1.5+Math.random()*2,(Math.random()-.5)*3,.14+.2*Math.random(),.8);}
  P.shake=Math.max(P.shake,.10+.012*C.sv);const drop=C.y0-FT.y;
  if(C.screw&&(FT.y<C.screw.y-1.5)){/* the screw holds */FT.x=C.screw.x;FT.z=C.screw.z;FT.y=C.screw.y;C.slide=0;C.grip=.5;C.hang=true;P.shake=.4;sfx('ski-clip',.8);toast('The screw held','They\'re worth every penny. You\'re hanging by it: hold on a moment, and carry on up');return;}
  C.slide-=dt;if(C.sv<1.2||C.slide<=0||s<.30&&C.sv<5){C.slide=0;C.grip=Math.max(C.grip,.55);C.grace=1.2;P.warm=Math.max(4,P.warm-(drop>8?9:2));if(drop>8){sfx('ski-land',.7);toast(Math.round(drop)+' metres','Down, and all in one go. Nothing\'s broken. There\'s snow in places you didn\'t know you had');HINT.t=5;}}}
/* ---- E on a wall ---- */
DMRD.near.push(()=>{const C=ISC;if(!isOnHill()||C.slide>0||C.st<ISK.wall||!TMC.own.axes)return null;return[C.hang?'E: Carry on':'E: Put a screw in, and rest',()=>{if(C.hang){C.hang=false;sfx('ski-clip',.5);return;}C.hang=true;C.screw={x:FT.x,y:FT.y,z:FT.z};sfx('ski-clip',.8);sfx('ty-crumble',.2);if(!told('isscrew'))toast('That\'ll hold','If you come off now, this is as far as you fall. Your arms come back while you hang about');}];});

/* ---- every frame ---- */
ISXT.tick=(dt,T)=>{const C=ISC,x=bodyX(),z=bodyZ(),y=bodyY();C.dt=dt;C.grace=Math.max(0,(C.grace||0)-dt);const dn=P.foot?isDen(x,z):null;C.den=!!dn;
  /* the cold. It's worse up there, at night, and worst of all in a blizzard; a down jacket's most of the answer */
  const fire=T.inn||dn&&dn.warm||P.foot&&isWater(x,z)!==null&&Math.hypot(x-ISSITES.kettle.x,z-ISSITES.kettle.z)<12,n=FX.night.value,b=FX.isbliz||0;if(fire)P.warm=Math.min(100,P.warm+dt*5);else if(!P.inside){const k=(.035+.10*smooth(150,1300,y)+.09*n+.42*b)*(dn?.35:1)*(T.own.down?.45:1)*dressK()*(C.moved>1?.8:1)/restK();P.warm=Math.max(0,P.warm-k*dt);}
  if(P.warm<35&&!T.said.w){T.said.w=1;toast('You can\'t feel your ears','Something hot\'s in the flask, in your pack. Or get in somewhere: the tent, the hut, a hole');}if(P.warm>60)T.said.w=0;
  if(fire&&T.water<1){T.water=1;T.kt=0;}
  /* grip */if(isOnHill()){if(C.slide>0)isSlideTick(dt);else if(C.st>=ISK.wall&&T.own.axes){if(C.hang)C.grip=Math.min(1,C.grip+ISK.hang*dt);else{C.grip-=dt*(ISK.drain+(C.moved>.1?ISK.work*(C.fast?3.4:1):0))*(.55+.45*C.st)*(P.warm<25?1.6:1)*(b>.3?1.25:1);if(C.grip<.22&&!C.said.g){C.said.g=1;toast('Your arms are going','Put a screw in: E');}if(C.grip<=0){C.grip=0;isSlip();}}}else{C.grip=Math.min(1,C.grip+ISK.back*dt);if(C.grip>.6)C.said.g=0;}}else{C.slide=0;C.hang=false;C.st=0;C.grip=Math.min(1,C.grip+ISK.back*dt);}
  isGear(dt);};
ISXT.bars=()=>{const w=P.warm/100,L=[[w,w>.45?'#e8842c':w>.2?'#7ab0d8':'#4a7ad0']];if(ISC.st>=ISK.wall||ISC.grip<.98)L.push([ISC.grip,ISC.grip>.35?'#8ac05a':ISC.grip>.18?'#e0a030':'#e0502a']);return L;};
ISXT.pack=(L,ri)=>{const c=Math.round(TMC.water*4);L.push({label:'Something hot',sub:c?'Tea, with too much sugar in it. '+(c===1?'One cup':c+' cups')+' left in the flask':'The flask\'s empty. It fills itself wherever there\'s a stove',off:!c,why:'The tent, the hut or Ingrid\'s',act(){TMC.water=Math.max(0,TMC.water-.25);P.warm=Math.min(100,P.warm+38);tmKeep();closeBoard();sfx(SFX['slurp']?'slurp':'cup-saucer',.4);toast('Better',pick(['You can feel your ears. They\'re both there','It\'s mostly sugar. That\'s the good part','Tea\'s never been this good, and it won\'t be again']));}});
  if(TMC.own.skis)L.push({label:'Put your skis on',sub:ISC.st>.55?'Not on this. Find somewhere you can stand up':'Point them down. '+keyLabel('w')+' tucks, '+keyLabel('s')+' brakes, E takes them off when you\'ve stopped',off:ISC.st>.55||!P.foot||y_(FT)<1,why:'Too steep to stand still on',act(){closeBoard();if(SK.kit<0||ISC.ski){SK.kit=Math.max(0,SK.kit);SK.until=1e9;ISC.ski=true;}skiOn();}});};
const y_=q=>groundH(q.x,q.z);
/* hired ones go back to the hut, but these only work where they came from */
{const f=updateTamarrakh;updateTamarrakh=function(dt,live){f(dt,live);const C=ISC;if(!isHere()){if(C.ski){C.ski=false;if(SK.on)skiOff(true);SK.kit=-1;}C.den=false;C.slide=0;C.st=0;if(C.arms)C.arms.visible=false;if(C.shoes)for(const m of C.shoes)m.visible=false;}else C.dt=dt;};}

/* ---- what you've got in your hands, and on your feet ---- */
function isAxeG(){const b=new GB(),S=0xb9c2ca,H=0xc8322a;b.tube([0,-.34,0],[0,.20,0],.013,.012,7,0x2a2f36,true);b.tube([0,-.34,0],[0,-.12,0],.017,.016,7,H,true);b.tube([0,-.40,0],[0,-.34,0],.003,.011,6,S);/* the pick, curving down, with teeth, and the hammer behind it */let p=[0,.205,-.01];for(let i=1;i<=6;i++){const q=[0,.205-.0032*i*i*.75,-.01-i*.030];b.tube(p,q,.012-.0014*(i-1),.012-.0014*i,5,S);p=q;}b.tube([0,.205,.0],[0,.205,.055],.013,.017,7,S,true);b.soft(-.016,.19,-.02,.016,.222,.02,S,.004);b.tube([.012,-.30,.0],[.03,-.38,.03],.004,.004,4,0xe0b030);return b.build();}
function isGear(dt){const C=ISC,w=MYSELF&&MYSELF.walk;C.t+=dt;if(!w)return;
  /* snowshoes */const son=isOnHill()&&TMC.own.shoes&&C.soft>.25&&C.st<ISK.scr;if(son&&!C.shoes){const b=new GB(),W_=0x8a5a30;let p=null;for(let i=0;i<=20;i++){const a=i/20*6.283,q=[Math.sin(a)*.135*(1-.18*Math.cos(a)),.012+.03*Math.max(0,Math.cos(a))**3,-Math.cos(a)*.34+.02];if(p)b.tube(p,q,.012,.012,5,W_);p=q;}for(let i=-3;i<=3;i++){b.tube([-.12,.014,i*.075],[.12,.014,i*.075+.05],.004,.004,3,0xe6d9b8);b.tube([.12,.014,i*.075],[-.12,.014,i*.075+.05],.004,.004,3,0xe6d9b8);}b.box(-.06,.02,-.09,.06,.035,.10,0xc8322a,true);const g=b.build();C.shoes=[0,1].map(()=>{const m=new THREE.Mesh(g,yaM);m.frustumCulled=false;return m;});}
  if(C.shoes){C.shoes.forEach((m,i)=>{if(m.parent!==w.g)w.g.add(m);m.visible=son;if(son){const a=w.an[i];m.position.set(a.x+(i?.05:-.05),a.y-.135,a.z-.06);m.rotation.copy(w.boot[i].rotation);}});}
  /* axes: they go in one after the other as you go up */const on=isOnHill()&&TMC.own.axes&&(C.st>=ISK.scr||C.slide>0);if(on&&!C.arms){const g=C.arms=new THREE.Group(),A=isAxeG();g.h=[0,1].map(i=>{const h=new THREE.Group(),a=new THREE.Mesh(A,skFurn),f=new THREE.Mesh(skFist(w.kit.look[3]),skFurn);f.position.y=-.20;f.scale.x=i?1:-1;h.add(a,f);for(const m of[a,f]){m.frustumCulled=false;m.renderOrder=4;}g.add(h);return h;});camera.add(g);g.k=0;g.gl=w.kit.look[3];}
  const g=C.arms;if(!g)return;g.k+=((on?1:0)-g.k)*Math.min(1,dt*6);g.visible=g.k>.03;if(!g.visible)return;if(g.gl!==w.kit.look[3]){g.gl=w.kit.look[3];for(const h of g.h)h.children[1].geometry=skFist(g.gl);}
  const mv=C.moved>.1&&C.st>=ISK.wall*.8&&!C.hang&&!(C.slide>0);const was=C.sw;if(mv)C.sw+=dt*(C.fast?1.9:1.25);const a=C.sw%2,b=was%2;if(mv&&((b<.42&&a>=.42)||(b<1.42&&a>=1.42))){sfx('ty-crumble',.22);sfx('ski-clip',.30);const h=a>=1?1:0,q=_isw.set(h?.24:-.24,.05,-.62).applyMatrix4(camera.matrixWorld);for(let i=0;i<5;i++)skPuff(q.x,q.y,q.z,(Math.random()-.5)*1.4-camera.matrixWorld.elements[8]*-.6,.3+Math.random(),(Math.random()-.5)*1.4,.03+.05*Math.random(),.6);}
  g.h.forEach((h,i)=>{const p=((C.sw+(i?1:0))%2)/2,/* back, in, and hold while the other one goes */back=smooth(0,.12,p)*(1-smooth(.14,.21,p)),up=smooth(.0,.18,p)*(1-smooth(.25,1,p)),sl=C.slide>0?.25*Math.sin(C.t*17+i*2):0;h.position.set((i?1:-1)*(.24+.03*up),-.60+.42*g.k+.13*up-.02*Math.sin(C.t*1.3+i)*(C.hang?1:0)+sl*.3,-.52+.12*back);h.rotation.set(.12+.95*back+sl,(i?1:-1)*.10,(i?-1:1)*(.10+.05*up));});}
const _isw=new THREE.Vector3();
/* and the bike's opinion of it all */
{const f=nvRoad;nvRoad=function(){const r=f();if(!isHere()||P.foot)return r;const S=ISSTRIP;isRaw(P.pos.x,P.pos.z);const F=ISF,on=F.pis<4.6||Math.abs(P.pos.z-S.z)<72&&Math.abs(P.pos.x-S.x)<S.hw+18||Math.abs(P.pos.x-ISSITES.post.x)<70&&Math.abs(P.pos.z-ISSITES.post.z)<50,s=on?0:1-.6*F.ice;if(s>.6&&P.v>1&&!told('issnow'))toast('That\'s deep','It\'s fine on the poles\' side of the poles. After that it\'s a very heavy sledge');return{...r,o:(r.o||1)*(on?2.0:lerp(1.2,.36,s)),m:(r.m||1)*(on?.10:lerp(.3,1.35,s)),g:(r.g||1)*(on?.84:.6)};};}
