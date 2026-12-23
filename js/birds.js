/* ---------- birds ----------
   Puffins by Selkie Light, a kestrel hanging over the verge, buzzards wheeling on the thermals, rooks on the
   stubble that go up when you come past, and starlings over Kestrel Bay as the sun goes down. */
Object.assign(WILD_SEEN,{gull:['Herring gulls',90],puffin:['Puffins',55],kestrel:['A kestrel',110],buzzard:['Buzzards',230],rook:['Rooks',80],starling:['A starling murmuration',900]});
/* flying birds: wings along x, flapped in the shader. beat: flaps, amp: how deep, glide: share of the time held still */
const birdMat=(k,beat,amp,glide,lift)=>worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,side:THREE.DoubleSide}),{key:'bird'+k,vertMain:`{float ph=float(gl_InstanceID)*2.4,ax=abs(position.x),on=${glide?`smoothstep(${(glide-.12).toFixed(2)},${(glide+.12).toFixed(2)},.5+.5*sin(uTime*.7+ph))`:'1.'},f=sin(uTime*${beat.toFixed(1)}+ph)*${amp.toFixed(2)}*on+${lift.toFixed(2)};transformed.y+=ax*f;}`});
function flyer(o){const p=new GB(),L=o.len;body(p,L,o.shape||[[0,.004,.004,0],[.07,.10*o.fat,.10*o.fat,0],[.16,.13*o.fat,.14*o.fat,0],[.38,.17*o.fat,.17*o.fat,0],[.68,.10*o.fat,.09*o.fat,0],[.80,.09*o.fat,.03*o.fat,0],[1,o.tail,.006,0]],o.col,10);
  const W=o.span/2,n=6;for(const s of[-1,1])for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,c=x=>o.chord*(1-Math.pow(x,o.taper||2.4)*.75),z=x=>-L*.10+(o.sweep||0)*x*x-Math.sin(x*3)*.05*W,q=(x,e)=>[s*x*W,.01,z(x)+e*c(x)/2],col=o.wing(a);p.quad(q(a,-1),q(b,-1),q(b,1),q(a,1),col);
    if(o.fingers&&i===n-1)for(let k=0;k<5;k++){const z0=z(1)+(k/4-.5)*c(1)*1.1;p.quad([s*W,.01,z0-.02],[s*(W+o.fingers),.05,z0-.02+k*.03-.03],[s*(W+o.fingers),.05,z0+.01+k*.03-.03],[s*W,.01,z0+.03],col);}}
  return p.build();}
const _K=new THREE.Color(.07,.07,.085),_Wh=new THREE.Color(.94,.93,.90),_Or=new THREE.Color(.92,.42,.10);
const buzzG=flyer({len:.62,fat:.62,span:1.25,chord:.34,tail:.13,fingers:.16,col:(C,t,a)=>C.setRGB(.30,.21,.13).lerp(_Wh,a>.6&&t<.6?.45:0),wing:a=>new THREE.Color(.34,.25,.16).lerp(_Wh,a>.35&&a<.8?.35:0)}),
 kestG=flyer({len:.40,fat:.40,span:.74,chord:.15,tail:.055,sweep:.06,col:(C,t,a)=>{if(t>.93)C.copy(_K);else if(t>.72||t<.18)C.setRGB(.50,.54,.60);else C.setRGB(.60,.33,.16);if(a>.6)C.setRGB(.86,.74,.56);},wing:a=>a>.5?new THREE.Color(.16,.13,.12):new THREE.Color(.60,.33,.16)}),
 rookG=flyer({len:.50,fat:.48,span:.88,chord:.24,tail:.09,fingers:.08,col:(C,t)=>C.copy(t<.08?new THREE.Color(.62,.60,.56):_K),wing:()=>_K}),
 puffFlyG=flyer({len:.30,fat:.62,span:.52,chord:.10,tail:.03,taper:1.8,col:(C,t,a)=>C.copy(t<.10?_Or:a>.45||t<.2&&a>.25?_Wh:_K),wing:()=>_K});
const rookSitG=(()=>{const p=new GB();body(p,.44,[[0,.006,.006,.14],[.10,.018,.02,.13],[.14,.042,.045,.13],[.24,.045,.055,.10],[.45,.085,.085,0],[.75,.055,.045,-.05],[1,.035,.01,-.08]],(C,t)=>C.copy(t<.11?new THREE.Color(.62,.60,.56):_K),10);const q=new GB();q.geo(p.build(),(C)=>C.copy(_K),new THREE.Matrix4().makeTranslation(0,.24,0));for(const s of[-1,1])q.tube([s*.035,.20,.02],[s*.04,0,0],.009,.008,4,_K);q.tube([0,.373,-.20],[0,.355,-.245],.012,.004,5,0xb0aa9e);return q.build();})();
const puffSitG=(()=>{const p=new GB(),O=new THREE.Color(.90,.36,.08),Y=new THREE.Color(.95,.75,.25),S=new THREE.Color(.33,.38,.46);blob(p,[0,.155,.012],[.066,.100,.070],_K);blob(p,[0,.150,-.016],[.057,.090,.058],_Wh);blob(p,[0,.268,-.006],[.046,.050,.052],_K);for(const s of[-1,1]){blob(p,[s*.022,.266,-.018],[.030,.034,.036],_Wh);blob(p,[s*.047,.276,-.030],[.006,.008,.008],O);blob(p,[s*.050,.277,-.031],[.004,.005,.005],new THREE.Color(.02,.02,.02));blob(p,[s*.064,.155,.022],[.014,.072,.040],_K);p.tube([s*.022,.07,-.005],[s*.026,.012,-.01],.008,.008,5,O);p.cbox(s*.028,.007,-.030,.034,.010,.05,O);}
  blob(p,[0,.258,-.062],[.010,.030,.016],S);blob(p,[0,.257,-.074],[.0095,.029,.008],Y);blob(p,[0,.255,-.088],[.009,.025,.020],O);blob(p,[0,.250,-.104],[.006,.015,.010],O);return p.build();})();
const inst=(g,m,n)=>{const i=new THREE.InstancedMesh(g,m,n);i.frustumCulled=false;i.count=0;scene.add(i);return i;};
const sitMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x111111}),{key:'sit',vertMain:'{float ph=float(gl_InstanceID)*3.7;transformed.xz+=vec2(sin(uTime*.9+ph),0.)*.10*position.y*position.y;transformed.y*=1.+.025*sin(uTime*2.+ph);}'});
const pose1=(im,x,y,z,yaw,pitch,roll,s)=>{_gp.set(x,y,z);_ge.set(pitch,yaw,roll);_gq.setFromEuler(_ge);_gm.compose(_gp,_gq,_gs.setScalar(s));im.setMatrixAt(im.count++,_gm);};

/* ---- flocks that sit until you're close, then go up, wheel round and settle again ---- */
class Flock{constructor(kind,sitG,flyG,mat,n,o){Object.assign(this,{kind,n,...o});this.sit=inst(sitG,sitMat,n);this.fly=inst(flyG,mat,n);this.b=[];this.up=0;this.busy=0;}
  settle(x,z,seed){const r=mulberry(seed);this.x=x;this.z=z;this.b=[];for(let k=0;k<this.n;k++){const d=Math.sqrt(r())*this.spread,a=r()*6.283,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;this.b.push({x:X,z:Z,y:groundH(X,Z),yaw:r()*6.283,h:r(),up:0});}this.up=0;this.busy=0;}
  hide(){this.sit.count=this.fly.count=0;this.x=undefined;}
  update(dt,live,px,pz){if(this.x===undefined)return;const d=Math.hypot(px-this.x,pz-this.z),t=FX.time.value;
    if(d<this.spread+(P.foot?this.shy:this.shy*2.1)){if(!this.busy&&live)sfxAt(this.snd||(this.kind==='rook'?'rooks':'puffin'),1.3,this.x,this.b[0].y+4,this.z,4);this.busy=9+Math.random()*3;}else if(this.busy>0)this.busy=Math.max(0,this.busy-dt);
    this.sit.count=this.fly.count=0;let seen=false;
    for(const b of this.b){const w=this.busy>0?1:0;b.up=clamp(b.up+(w?1:-1)*dt*(w?.55+b.h*.6:.22+b.h*.10),0,1);
      if(b.up<=0){if(b.y>1.2)pose1(this.sit,b.x,b.y,b.z,b.yaw+Math.sin(t*.3+b.h*20)*.5,0,0,this.size);continue;}
      const e=smooth(0,1,b.up),a=t*(.55+b.h*.18)*(b.h<.5?1:-1)+b.h*20,R=this.ring*(.6+b.h*.9),tx=this.x+Math.cos(a)*R,tz=this.z+Math.sin(a)*R,x=lerp(b.x,tx,e),z=lerp(b.z,tz,e),y=lerp(b.y+.2,this.b[0].y+this.high*(.6+b.h*.8)+Math.sin(t+b.h*9)*1.5,e),dx=x-(b.lx??x),dz=z-(b.lz??z);if(dx*dx+dz*dz>1e-6)b.fy=Math.atan2(-dx,-dz);b.lx=x;b.lz=z;pose1(this.fly,x,y,z,b.fy||0,w?.12*(1-e):0,(b.h<.5?-1:1)*.35*e,this.size);if(this.fly.count<3)sighting(this.kind,x,y,z,live?dt*.4:0);}
    if(live&&this.sit.count&&d<90)sighting(this.kind,this.x,this.b[0].y+.4,this.z,dt);this.sit.instanceMatrix.needsUpdate=this.fly.instanceMatrix.needsUpdate=true;
    if(this.kind==='puffin'&&live&&d<60&&(this.call=(this.call||4)-dt)<0){this.call=5+Math.random()*9;sfxAt('puffin',.8,this.x,this.b[0].y+.5,this.z,3);}}}
const rooks=new Flock('rook',rookSitG,rookG,birdMat('r',9,.42,.35,.10),16,{spread:15,shy:24,ring:26,high:15,size:1.15}),puffins=new Flock('puffin',puffSitG,puffFlyG,birdMat('p',26,.55,0,.12),22,{spread:9,shy:3.2,ring:24,high:9,size:1.25});
/* puffins nest on the grassy edge by the lighthouse */
const PUFF_AT=(()=>{const g=LIGHT.g.position;for(const a of[2.5,2.9,2.1,.6,.2,3.4])for(const r of[34,26,44]){const x=g.x+Math.cos(a)*r,z=g.z+Math.sin(a)*r;if(groundH(x,z)>2.2&&!nearRoad(x,z,8))return[x,z];}return[g.x-30,g.z-30];})();
/* rooks: the nearest ploughed or stubble field that has a flock */
let _rk='',_rq=0;
function findRooks(px,pz){let best=null,bd=230;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const c=fieldCell(px+a*150,pz+b*130);if(ftab(c.i*3+2,c.j*5+1,2)>.34)continue;const[mx,mz]=fieldInv((c.i+.5)*FW-rowOff(c.j),(c.j+.5)*FH),k=cropAt(mx,mz)[5];if(k!=='plough'&&k!=='barley'&&k!=='roots')continue;const d=Math.hypot(mx-px,mz-pz),h=groundH(mx,mz);if(d<bd&&fieldW(mx,mz,h)>.9&&waterAt(mx,mz)===null&&!nearRoad(mx,mz,14)){bd=d;best=[mx,mz,c.i+','+c.j,c.i*77+c.j*13];}}return best;}

/* ---- soaring and hovering: one per stretch of country, found from a grid so they're always in the same places ---- */
const buzz=inst(buzzG,birdMat('b',3.2,.22,.82,.16),8),kest=inst(kestG,birdMat('k',21,.34,.22,.10),4);
let _buzzT=9,_kestT=5,_st=null;
/* starlings: one mesh, every bird's path worked out in the shader */
const starG=(()=>{const p=new GB(),D=new THREE.Color(.07,.07,.09);p.tri([0,0,-.16],[-.30,.05,.05],[0,0,.13],D);p.tri([0,0,-.16],[0,0,.13],[.30,.05,.05],D);return p.build();})();
const starMat=new THREE.MeshBasicMaterial({color:0x14141c,side:THREE.DoubleSide,transparent:true});
starMat.onBeforeCompile=sh=>{sh.uniforms.uTime=FX.time;sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat fl=float(gl_InstanceID);transformed.y+=abs(position.x)*sin(uTime*17.+fl)*.9;').replace('#include <project_vertex>',`
  vec3 q=instanceMatrix[3].xyz;float t=uTime*.5,l=length(q);
  vec3 S=vec3(86.+38.*sin(t*.41),24.+15.*sin(t*.63+1.),66.+32.*sin(t*.37+2.));float tw=sin(t*.52)*1.7+q.y*1.9*sin(t*.31)+l*1.4*sin(t*.83);float c=cos(tw),s=sin(tw);q.xz=mat2(c,-s,s,c)*q.xz;
  q.y+=.55*sin(q.x*2.6+t*2.3)+.35*sin(q.z*3.1-t*1.9);q*=S;q+=vec3(sin(t*.29)*105.,sin(t*.47)*17.,cos(t*.23)*80.);q+=vec3(sin(uTime*1.3+fl),cos(uTime*1.1+fl*1.7),sin(uTime*.9+fl*2.3))*1.4;
  float h=uTime*.4+l*3.+q.x*.01;vec3 w=transformed*3.1;w.xz=mat2(cos(h),-sin(h),sin(h),cos(h))*w.xz;vec4 mvPosition=modelViewMatrix*vec4(q+w,1.);gl_Position=projectionMatrix*mvPosition;`);};
const STARN=2200,stars=new THREE.InstancedMesh(starG,starMat,STARN);{const r=mulberry(12);for(let i=0;i<STARN;i++){let x,y,z;do{x=r()*2-1;y=r()*2-1;z=r()*2-1;}while(x*x+y*y+z*z>1);stars.setMatrixAt(i,_gm.makeTranslation(x,y,z));}}stars.frustumCulled=false;stars.visible=false;stars.position.set(25790,88,-3080);scene.add(stars);
function updateBirds(dt,live){
  const px=bodyX(),pz=bodyZ(),h=W.hour,t=FX.time.value,day=h>5.5&&h<20.6&&W.rain<.6;
  /* puffins */
  if(day&&Math.hypot(px-PUFF_AT[0],pz-PUFF_AT[1])<420){if(puffins.x===undefined)puffins.settle(PUFF_AT[0],PUFF_AT[1],8);puffins.update(dt,live,px,pz);}else if(puffins.x!==undefined)puffins.hide();
  /* rooks */
  if((_rq-=dt)<0||dt===0&&!_rk){_rq=1.2;const f=day?findRooks(px,pz):null;if(!f){if(rooks.x!==undefined&&(!day||Math.hypot(px-rooks.x,pz-rooks.z)>260)){rooks.hide();_rk='';}}else if(f[2]!==_rk&&(rooks.x===undefined||!rooks.busy&&Math.hypot(px-rooks.x,pz-rooks.z)>150)){_rk=f[2];rooks.settle(f[0],f[1],f[3]);}}
  rooks.update(dt,live,px,pz);
  /* buzzards and kestrels */
  buzz.count=kest.count=0;_buzzT-=dt;_kestT-=dt;
  if(day&&W.rain<.3&&landOf(px,pz)!=='norvale'){const G=1400,gi=Math.floor(px/G),gj=Math.floor(pz/G);
    for(let a=gi-1;a<=gi+1;a++)for(let b=gj-1;b<=gj+1;b++){const q=hash2(a*3+11,b*7+5);if(q>.62)continue;const cx=(a+.2+.6*hash2(a,b+99))*G,cz=(b+.2+.6*hash2(a+77,b))*G,pl=placeOf(cx,cz);if(seaSD(cx,cz)>-150||pl.type!=='village'&&Math.hypot(cx-pl.x,cz-pl.z)<pl.R*1.1)continue;const n=q<.25?2:1,y=groundH(cx,cz)+46+q*30;
      for(let k=0;k<n&&buzz.count<8;k++){const w=.20,A=t*w+k*2.6+q*9,R=34+k*13,x=cx+Math.cos(A)*R+Math.sin(t*.03+q*9)*60,z=cz+Math.sin(A)*R,Y=y+k*7+Math.sin(t*.11+k)*5;pose1(buzz,x,Y,z,Math.atan2(Math.sin(A),-Math.cos(A)),0,-.36,1.35);if(live){sighting('buzzard',x,Y,z,dt);if(_buzzT<0&&Math.hypot(x-px,z-pz)<260){_buzzT=16+Math.random()*28;sfxAt('buzzard',4,x,Y,z);}}}}
    /* a kestrel over the verge, head to wind, sliding off now and then to try another spot */
    const K=800,ki=Math.floor(px/K),kj=Math.floor(pz/K);for(let a=ki-1;a<=ki+1&&kest.count<4;a++)for(let b=kj-1;b<=kj+1&&kest.count<4;b++){const bay=Math.hypot((a+.5)*K-25200,(b+.5)*K+4000)<1500,q=hash2(a*5+3,b*3+8);if(q>(bay?.75:.30))continue;const s=(t+q*90)/14,n=Math.floor(s),f=smooth(.80,1,s-n),at=m=>[(a+.25+.5*hash2(a+m*13,b))*K,(b+.25+.5*hash2(a,b+m*17))*K],A=at(n%6),B=at((n+1)%6),D=Math.min(1,55/Math.hypot(B[0]-A[0],B[1]-A[1]));
      const ox=(a+.5)*K,oz=(b+.5)*K,x=ox+(lerp(A[0],B[0],f)-ox)*.14,z=oz+(lerp(A[1],B[1],f)-oz)*.14;if(seaSD(x,z)>-40)continue;const y=groundH(x,z)+15+Math.sin(t*1.1+q*9)*.35-Math.sin(f*Math.PI)*3;pose1(kest,x,y,z,.9+Math.sin(t*.2+q)*.2,.20*(1-Math.sin(f*Math.PI)),0,1.7);if(live){sighting('kestrel',x,y,z,dt);if(_kestT<0&&Math.hypot(x-px,z-pz)<140){_kestT=14+Math.random()*22;sfxAt('kestrel',2.4,x,y,z);}}}}
  buzz.instanceMatrix.needsUpdate=kest.instanceMatrix.needsUpdate=true;
  if(live&&h>5.5&&h<21&&gulls.visible){gulls.getMatrixAt(live?Math.floor(t)%GULLN:0,_gm);sighting('gull',_gm.elements[12],_gm.elements[13],_gm.elements[14],dt);}
  /* starlings come in to roost */
  const s=smooth(17.6,18.2,h)*smooth(20.6,20.0,h)*(1-W.rain),d=Math.hypot(px-stars.position.x,pz-stars.position.z);stars.visible=s>.02&&d<2600;starMat.opacity=s*.95;
  if(live&&stars.visible)sighting('starling',stars.position.x+Math.sin(t*.145)*105,stars.position.y,stars.position.z+Math.cos(t*.115)*80,dt);
  if(audio&&audio.L){if(!_st)_st=ambLoop('starlings');if(_st)_st.g.gain.setTargetAtTime(live&&!W.mute&&!P.inside?s*smooth(620,140,d)*.6*(P.foot?1:.4*(1-clamp(P.v/20,0,1))):0,audio.ac.currentTime,.8);}
}
