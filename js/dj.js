/* ================= a set at The Velvet Gasket =================
   Two decks, a mixer and a floor full of people. The records are the club's own six tunes (club.js), each written out by clubStep()
   as it goes along, so there's nothing to download and nothing that can fail to turn up. Everything you need to hear, you can see: two
   rows of beats on the little screen, which want to line up. A job on shift.js, started from in front of the stage.
   DJ.t is the set's own clock, in seconds. It follows the sound card, so the music never stutters because the picture did; with a
   mate on it as well it's bent gently towards the shift's clock, which you share.
   Three things are shared, each by itself so two people can have their hands on different ones: deck 0, deck 1 and the mixer.
     deck  tune, r how fast (1 is 122 beats a minute), p where it had got to in sixteenths at time `at`, on, b the bass (0 cut, 1 in)
     mixer x the fader, 0 all left and 1 all right; m the floor's mood, 0 to 100 */
const DJ={t:0,D:null,ac:0,dk:null,late:0,m:null,crate:[0,1],hold:null,flash:0,hit:0,lead:0,poses:null,sent:null};
/* how fast each was pressed, how loud it feels (1 to 3), whether you can sing it, and its colours */
const DJ_T=[{bpm:121.4,e:2,sing:0,c:['#ff2f8f','#3a6bff']},{bpm:124.6,e:3,sing:0,c:['#ffb02e','#ff3d5a']},{bpm:118.8,e:1,sing:1,c:['#2f7bff','#20d0c8']},{bpm:122.8,e:2,sing:1,c:['#ffa51f','#4fd05a']},{bpm:126,e:3,sing:0,c:['#27e08a','#2f5bff']},{bpm:119.9,e:1,sing:1,c:['#ff5fa8','#ffc83a']}];
const DJ_W={up:{t:'something bigger',ok:q=>q.e===3,near:q=>q.e===2,see:'They\'re bouncing on their toes'},sing:{t:'one they can sing',ok:q=>q.sing,near:q=>0,see:'They\'re singing bits of nothing'},calm:{t:'a breather',ok:q=>q.e===1,near:q=>q.e===2,see:'They\'re fanning themselves with coasters'}};
const djOn=()=>SHF.on&&SHF.on.job.id==='dj'?SHF.on:null;
function djShift(){const S=djOn();if(S)return S;const m=shiftMates(shiftJob('dj'))[0];if(!m)return null;if(!DJ.sp||DJ.sp.key!==m.s.key)DJ.sp={key:m.s.key,tk:[]};m.s.tk=DJ.sp.tk;return m.s;}
/* ---- the shared bits ---- */
const djDeck=()=>({v:0,by:0,tune:-1,r:1,p:0,at:0,on:0,b:1});
const djNew=()=>({d:[djDeck(),djDeck()],x:{v:0,by:0,x:0,m:58}});
const djPos=(d,t)=>d.on?d.p+((t===undefined?DJ.t:t)-d.at)/CSTEP*d.r:d.p;
/* change a deck from now on, without its music jumping */
function djSet(i,o){const S=djOn(),d=DJ.D.d[i];if(!S)return;const p=djPos(d);Object.assign(d,{p,at:DJ.t},o||{});d.v++;d.by=S.slot;shiftDirty();}
function djMixer(o){const S=djOn();if(!S)return;Object.assign(DJ.D.x,o);DJ.D.x.v++;DJ.D.x.by=S.slot;shiftDirty();}
const djPack=D=>D.d.map(d=>c2(d.v)+c1(d.by)+c1(d.tune+1)+c2((d.r-.9)*41000)+c2(Math.floor(((d.p%1024)+1024)%1024*8))+c2(((d.p*4096)%512+512)%512)+c2(Math.floor(d.at/8))+c2((d.at%8)*1000)+c1(d.on*2+0)+c1(d.b*90)).join('')+c2(D.x.v)+c1(D.x.by)+c1(D.x.x*90)+c1(D.x.m*.9);
function djUnpack(s){if(typeof s!=='string'||s.length<37)return null;const D=djNew();for(let i=0;i<2;i++){const o=i*16,k=D.d[i];Object.assign(k,{v:d2(s,o),by:d1(s,o+2),tune:Math.min(5,d1(s,o+3)-1),r:clamp(.9+d2(s,o+4)/41000,.9,1.1),p:d2(s,o+6)/8+d2(s,o+8)/4096,at:d2(s,o+10)*8+d2(s,o+12)/1000,on:d1(s,o+14)>1?1:0,b:d1(s,o+15)/90});}
  Object.assign(D.x,{v:d2(s,32),by:d1(s,34),x:d1(s,35)/90,m:d1(s,36)/.9});return D;}
/* how far apart the two are: phase in beats, -.5 to .5 (more than nothing: deck 1 is behind deck 0), and speed as a share */
function djOff(){const[a,b]=DJ.D.d;if(!a.on||!b.on)return null;let f=(djPos(a)-djPos(b))/4;f-=Math.round(f);return{f,r:b.r/a.r-1};}
/* how loud each is: both full in the middle */
const djGain=(x,i)=>Math.min(1,(i?x:1-x)*2);
const djLead=()=>{const D=DJ.D;const a=D.d[0].on?djGain(D.x.x,0):0,b=D.d[1].on?djGain(D.x.x,1):0;return a===b?DJ.lead:DJ.lead=a>b?0:1;};

/* ================= what the club asks (club.js) ================= */
/* 1 while there's a set on: the lights go down whatever the hour, since the windows are painted out anyway */
const djNight=()=>DJ.D&&djShift()?1:0,djCrowd=l=>DJ.D&&djShift()?.34+.66*clamp(DJ.D.x.m/88,0,1):l;
/* where the music has got to, as the club counts it: the same tune and the same sixteenth, somewhere in its own endless list */
const DJ_K=[0,1,2,3,4,5].map(i=>{for(let k=0;k<99;k++)if(clubTune(k*CTUNE)===CTUNES[i])return k;return 0;});
function djClock(){if(!DJ.D||!djShift())return null;const d=DJ.D.d[djLead()];if(d.tune<0||!d.on)return 0;const p=djPos(d);return(DJ_K[d.tune]*CTUNE+((p%CTUNE)+CTUNE)%CTUNE)*CSTEP;}
/* the sound: two of the club's desks, each through its own bass control and fader, into the room. true: we're playing, leave it to us */
function djMix(q,now){const S=djShift();if(!S||!DJ.D){if(DJ.dk)djQuiet();return false;}const ac=q.R.ac;if(!DJ.dk||DJ.dk.q!==q){djQuiet();DJ.dk={q,n:[0,1].map(()=>{const g=ac.createGain(),s=ac.createBiquadFilter();s.type='lowshelf';s.frequency.value=210;g.gain.value=0;s.connect(g);g.connect(q.all[0]);return{g,s,R:clubDesk(ac,s),next:null,tune:-1};})};}
  /* our clock runs with the sound card's */
  for(const i of[0,1]){const d=DJ.D.d[i],k=DJ.dk.n[i];k.g.gain.setTargetAtTime(d.on?djGain(DJ.D.x.x,i)*.94:0,now,.02);k.s.gain.setTargetAtTime(lerp(-34,0,d.b),now,.025);if(!d.on||d.tune<0){k.next=null;continue;}
    const p=djPos(d);if(k.next===null||k.tune!==d.tune||k.next<p-1.5||k.next>p+9){k.next=Math.ceil(p);k.tune=d.tune;}
    for(let c=0;c<6&&k.next<p+.20/CSTEP*d.r;c++){const at=now+(k.next-p)*CSTEP/d.r;if(at>now-.02)clubStep(k.R,DJ_K[d.tune]*CTUNE+((k.next%CTUNE)+CTUNE)%CTUNE,Math.max(at,now+.003));k.next++;}}
  return true;}
function djQuiet(){const K=DJ.dk;if(!K)return;DJ.dk=null;for(const k of K.n){k.R.stop();for(const n of[k.g,k.s])try{n.disconnect();}catch(_){}}}

/* ================= the gear: lies over what's modelled into the room =================
   Bench space: u to your right, w away from you towards the floor, 0 the near edge of the desk. Behind it you face the room, so u is -x */
const DJ_PL=[-.79,.91],DJ_SL=[-.505,1.205],DJ_PW=.35,DJ_CR=[-1.33,1.37],DJ_KN=[-.175,.175];
const djXY=(u,h,w)=>[-u,1.32+h,-4.52+w];   /* in the club's own space: the desk stands on the stage */
function djSleeve(g,i,W_){const T=DJ_T[i],n=CTUNES[i].name;const gr=g.createLinearGradient(0,0,W_,W_);gr.addColorStop(0,T.c[0]);gr.addColorStop(1,T.c[1]);g.fillStyle=gr;g.fillRect(0,0,W_,W_);g.save();g.globalAlpha=.55;g.strokeStyle='#fff';g.lineWidth=5;
  /* a picture for each: rain, a gear, a boat, a light, two eyes, a road */
  g.translate(W_/2,W_*.42);if(i===0)for(let k=0;k<26;k++){const x=(k*53%W_)-W_/2,y=(k*97%120)-70;g.beginPath();g.moveTo(x,y);g.lineTo(x-8,y+26);g.stroke();}else if(i===1){g.lineWidth=13;g.beginPath();g.arc(0,0,42,0,7);g.stroke();for(let k=0;k<8;k++){const a=k*.785;g.beginPath();g.moveTo(Math.cos(a)*46,Math.sin(a)*46);g.lineTo(Math.cos(a)*64,Math.sin(a)*64);g.stroke();}}else if(i===2){g.beginPath();g.moveTo(-70,10);g.lineTo(70,10);g.lineTo(48,40);g.lineTo(-48,40);g.closePath();g.stroke();g.strokeRect(-26,-24,52,34);for(let k=0;k<3;k++){g.beginPath();g.moveTo(-100,58+k*14);g.quadraticCurveTo(0,44+k*14,100,58+k*14);g.stroke();}}else if(i===3){g.lineWidth=8;g.strokeRect(-28,-66,56,132);for(let k=0;k<3;k++){g.beginPath();g.arc(0,-42+k*42,15,0,7);k===1?g.fill():g.stroke();}}else if(i===4){for(const s of[-1,1]){g.beginPath();g.ellipse(s*44,0,34,24,0,0,7);g.stroke();g.beginPath();g.arc(s*44,0,9,0,7);g.fill();}}else{g.beginPath();g.moveTo(-16,-60);g.bezierCurveTo(60,-20,-90,10,-40,66);g.moveTo(8,-60);g.bezierCurveTo(110,-10,-20,16,46,66);g.stroke();}g.restore();
  g.fillStyle='rgba(12,8,18,.72)';g.fillRect(0,W_*.72,W_,W_*.28);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';let f=30;do g.font='italic 900 '+f+'px Rubik, sans-serif';while(g.measureText(n).width>W_-20&&--f>12);g.fillText(n,10,W_*.79);g.font='800 22px Rubik, sans-serif';g.fillStyle='#ffd98a';g.fillText('▮'.repeat(T.e)+'▯'.repeat(3-T.e)+(T.sing?'  ♪ sing':''),10,W_*.92);g.textAlign='right';g.fillStyle='#d8d4e4';g.fillText(Math.round(T.bpm),W_-10,W_*.92);}
const djLab=i=>canTex(128,128,(g,w)=>{const T=DJ_T[i];g.fillStyle=T.c[0];g.fillRect(0,0,w,w);g.fillStyle=T.c[1];g.beginPath();g.moveTo(w/2,w/2);g.arc(w/2,w/2,w*.7,-.5,1.1);g.fill();g.fillStyle='#fff';g.font='900 18px Rubik, sans-serif';g.textAlign='center';g.fillText(CTUNES[i].name.split(' ')[0].toUpperCase(),w/2,40);g.fillStyle='#17121d';g.beginPath();g.arc(w/2,w/2,7,0,7);g.fill();});
function djBuild(){const G=DJ.g=new THREE.Group();CLUB.sh.g.add(G);const M=new THREE.MeshBasicMaterial({vertexColors:true}),at=(m,u,h,w)=>{m.position.set(...djXY(u,h,w));G.add(m);return m;},mk=f=>{const g=new GB();f(g);const m=new THREE.Mesh(g.build(),M);return m;};
  /* fixed parts: mixer top, slider slots, buttons, crates. x runs the other way in the room, so everything's given in room terms */
  const f=new GB(),P0=(u0,h0,w0,u1,h1,w1,c)=>f.box(-u1,h0,w0-.35,-u0,h1,w1-.35,c,true);P0(-.30,.085,.055,.30,.112,.585,0x25222e);P0(-.29,.112,.065,.29,.114,.575,0x1a1822);P0(-.20,.114,.150,.20,.1155,.166,0x0a090d);for(let k=0;k<=8;k++)P0(-.18+k*.045-.001,.1145,.175,-.18+k*.045+.001,.1155,k%4?.185:.195,0x8a86a0);
  for(const i of[0,1]){const s=DJ_SL[i];P0(s-.045,.072,.03,s+.045,.080,.60,0x2a2734);P0(s-.006,.080,.20,s+.006,.0815,.56,0x08070a);for(let k=-4;k<=4;k++)P0(s-(k?.022:.032),.080,.38+k*.04-.0012,s+(k?.022:.032),.0812,.38+k*.04+.0012,k?0x6a6680:0xffb347);
    f.tube([-DJ_SL[i],.080,.10-.35],[-DJ_SL[i],.088,.10-.35],.036,.036,20,0x4a465a,true);
    /* a crate on a stand at each end, sleeves on edge */
    const c=DJ_CR[i];P0(c-.125,-.30,.16,c+.125,-.02,.52,0x6b4a2c);P0(c-.112,-.03,.175,c+.112,-.015,.505,0x1a120a);for(let k=0;k<14;k++){const w=.30+k*.0145;P0(c-.105,-.10,w,c+.105,.055+(k*7%5)*.003,w+.007,[0xff5fa8,0x2f5bff,0xffb02e,0x27c2b8,0x8a3cff,0xd8d4e0,0xc8321f][k*5%7]);}P0(c-.10,-1.02,.18,c-.07,-.30,.21,0x3a3644);P0(c+.07,-1.02,.18,c+.10,-.30,.21,0x3a3644);P0(c-.10,-1.02,.47,c-.07,-.30,.50,0x3a3644);P0(c+.07,-1.02,.47,c+.10,-.30,.50,0x3a3644);}
  /* the screen's case, on two legs */
  for(const s of[-1,1])P0(s*.32-.012,.08,.64,s*.32+.012,.20,.67,0x35313d);const F=new THREE.Mesh(f.build(),M);F.position.set(0,1.32,-4.17);G.add(F);
  const cs=mk(g=>g.box(-.47,-.165,-.012,.47,.165,.020,0x141119,true));at(cs,0,.335,.675);cs.rotation.x=.30;DJ.case=cs;
  /* the discs, their labels and the dots round the edge */
  DJ.disc=[0,1].map(i=>{const m=mk(g=>{g.tube([0,0,0],[0,.004,0],.186,.186,48,0x100f14,true);for(const r of[.075,.10,.125,.15,.17]){const n=40;for(let k=0;k<n;k++){const a=k/n*6.2832,b=(k+1)/n*6.2832;g.quad([Math.cos(a)*r,.0046,Math.sin(a)*r],[Math.cos(b)*r,.0046,Math.sin(b)*r],[Math.cos(b)*(r+.004),.0046,Math.sin(b)*(r+.004)],[Math.cos(a)*(r+.004),.0046,Math.sin(a)*(r+.004)],0x2a2833);g.quad([Math.cos(a)*(r+.004),.0046,Math.sin(a)*(r+.004)],[Math.cos(b)*(r+.004),.0046,Math.sin(b)*(r+.004)],[Math.cos(b)*r,.0046,Math.sin(b)*r],[Math.cos(a)*r,.0046,Math.sin(a)*r],0x2a2833);}}
      for(let k=0;k<32;k++){const a=k/32*6.2832;g.cbox(Math.cos(a)*.194,-.002,Math.sin(a)*.194,.008,.010,.008,k%8?0x8a86a0:0xffb347);}});at(m,DJ_PL[i],.092,DJ_PW);const l=new THREE.Mesh(new THREE.CircleGeometry(.062,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xd8d4d0}));l.position.y=.0052;m.add(l);m.l=l;const mk2=mk(g=>g.box(-.004,.0048,-.182,.004,.0056,-.072,0xf4f1ea,true));m.add(mk2);return m;});
  DJ.labs=[0,1,2,3,4,5].map(djLab);
  DJ.cap=mk(g=>{g.box(-.013,0,-.026,.013,.026,.026,0xe8e4f0,true);g.box(-.002,.026,-.026,.002,.0275,.026,0xff4fa3,true);});G.add(DJ.cap);
  DJ.sl=[0,1].map(()=>{const m=mk(g=>{g.box(-.030,0,-.012,.030,.020,.012,0xe8e4f0,true);g.box(-.030,.020,-.0015,.030,.0212,.0015,0xffb347,true);});G.add(m);return m;});
  DJ.kn=[0,1].map(i=>{const m=mk(g=>{g.tube([0,0,0],[0,.030,0],.030,.026,20,0x8a86a0,true);g.box(-.003,.030,.0,.003,.032,.026,0xffffff,true);});at(m,DJ_KN[i],.114,.335);return m;});
  DJ.bt=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.026,.028,.012,20),new THREE.MeshBasicMaterial({color:0x2a8a5a}));at(m,DJ_SL[i],.094,.10);return m;});
  DJ.pads=[0,1,2].map(k=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.075,.012,.055),new THREE.MeshBasicMaterial({color:0x4a2060}));at(m,-.10+k*.10,.120,.505);return m;});
  /* writing round the knobs and buttons */
  {const t=canTex(768,768,(g,w)=>{g.clearRect(0,0,w,w);g.fillStyle='#c8c2dc';g.textAlign='center';g.textBaseline='middle';g.font='800 34px Rubik, sans-serif';g.fillText('BASS',150,480);g.fillText('BASS',618,480);g.fillText('LIGHTS',384,190);g.font='800 30px Rubik, sans-serif';g.fillText('L',92,628);g.fillText('R',676,628);g.fillStyle='#8a84a0';g.font='800 24px Rubik, sans-serif';g.fillText('fader',384,708);});const m=new THREE.Mesh(new THREE.PlaneGeometry(.58,.52).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));at(m,0,.1165,.32);m.rotation.y=Math.PI;}
  /* the screen: beats scrolling past a line, made in the shader so it costs nothing to keep moving */
  DJ.u={pa:{value:0},pb:{value:0},ga:{value:1},gb:{value:0},ca:{value:new THREE.Color()},cb:{value:new THREE.Color()},ok:{value:0},ph:{value:0},on:{value:new THREE.Vector2()},ta:{value:new THREE.Vector2(1,1)}};
  const s=DJ.scr=new THREE.Mesh(new THREE.PlaneGeometry(.90,.185),new THREE.ShaderMaterial({uniforms:DJ.u,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float pa,pb,ga,gb,ok,ph;uniform vec2 on;uniform vec3 ca,cb;varying vec2 q;
     vec3 lane(float p,float y,vec3 c,float g,float live){float b=p/4.+(q.x-.5)*6.,i=floor(b+.5),f=abs(b-i),bar=step(abs(mod(i,4.)),.1),w=bar>.5?.13:.085,h=bar>.5?.94:.62;float env=exp(-fract(b)*5.)*.75+.18;float wave=smoothstep(env+.05,env-.05,abs(y)*1.25)*.30;float t=smoothstep(w,w-.03,f)*step(abs(y),h);return live*(c*(wave+t*1.05)*(.42+.58*g)+vec3(.35)*t*bar);}
     void main(){float y=q.y*2.-1.;vec3 c=vec3(.035,.03,.05);vec3 A=lane(pa,(y-.52)/.42,ca,ga,on.x),B=lane(pb,(y+.40)/.42,cb,gb,on.y);c+=y>.06?A:y>-.86?B:vec3(0.);
      /* the phrase, along the bottom: when the end comes round, so does the drop */
      if(y<-.88)c=mix(vec3(.13,.11,.18),vec3(1.,.70,.28),step(q.x,ph));
      float l=abs(q.x-.5);c=mix(c,mix(vec3(1.),vec3(.35,1.,.55),ok),smoothstep(.0045,.0025,l)*step(-.86,y));c+=vec3(.1,.8,.35)*ok*.20*smoothstep(.12,.0,l)*step(-.86,y);gl_FragColor=vec4(c,1.);}`}));
  const c=document.createElement('canvas');c.width=1024;c.height=136;DJ.txt=new THREE.CanvasTexture(c);const t=new THREE.Mesh(new THREE.PlaneGeometry(.90,.1195),new THREE.MeshBasicMaterial({map:DJ.txt}));for(const[m,y]of[[s,-.058],[t,.098]]){m.rotation.y=Math.PI;m.position.set(0,y,-.0135);cs.add(m);}
  /* the sleeve at the front of the crate, and the one in your hand */
  DJ.slC=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=new THREE.CanvasTexture(c);x.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(.215,.215),new THREE.MeshBasicMaterial({map:x,side:THREE.DoubleSide}));m.c=c;m.k=-1;G.add(m);return m;});
  DJ.ring=new THREE.Mesh(new THREE.RingGeometry(.040,.052,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,depthTest:false}));DJ.ring.renderOrder=6;DJ.ring.visible=false;G.add(DJ.ring);
  /* a request slate on the front of the stage, so the crowd's wishes are there for anybody to read */
  G.visible=false;}
function djSleevePut(m,k){if(m.k===k)return;m.k=k;djSleeve(m.c.getContext('2d'),k,256);m.material.map.needsUpdate=true;}
let _djS='';
function djText(T){const D=DJ.D,o=djOff(),W_=T?DJ_W[T.want]:null,bp=d=>d.tune<0?'':(122*d.r).toFixed(1),s=[bp(D.d[0]),bp(D.d[1]),D.d[0].tune,D.d[1].tune,D.d[0].on,D.d[1].on,T?T.want:'',Math.round(D.x.m/6),DJ.msg||'',o?Math.abs(o.r)<.0012?'=':o.r>0?'>':'<':''].join('|');if(s===_djS)return;_djS=s;
  const g=DJ.txt.image.getContext('2d');g.fillStyle='#0a080e';g.fillRect(0,0,1024,136);g.textBaseline='middle';const L=(i,x,al)=>{const d=D.d[i];g.textAlign=al;g.fillStyle=d.tune<0?'#5a5470':DJ_T[d.tune].c[0];g.font='italic 900 34px Rubik, sans-serif';g.fillText(d.tune<0?'Empty deck':CTUNES[d.tune].name,x,30);g.fillStyle=o&&Math.abs(o.r)<.0012?'#6af08a':'#e8e4f0';g.font='800 40px Rubik, sans-serif';g.fillText(d.tune<0?'':bp(d)+(d.on?'':'  stopped'),x,76);};L(0,16,'left');L(1,1008,'right');
  g.textAlign='center';g.fillStyle='#ffd98a';g.font='800 27px Rubik, sans-serif';g.fillText(DJ.msg||(W_?'They want '+W_.t:'Let it play'),512,116);
  /* how the floor is, as a row of little people */
  const n=Math.round(D.x.m/100*7);for(let k=0;k<7;k++){const x=425+k*29,up=k<n;g.fillStyle=g.strokeStyle=up?'#ff6fc0':'#3a3448';g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(x,34,6,0,7);g.fill();g.beginPath();g.moveTo(x,43);g.lineTo(x,62);g.moveTo(x,48);g.lineTo(x-9,up?34:58);g.moveTo(x,48);g.lineTo(x+9,up?34:58);g.moveTo(x,62);g.lineTo(x-6,76);g.moveTo(x,62);g.lineTo(x+6,76);g.stroke();}
  DJ.txt.needsUpdate=true;}

/* ================= hands on it ================= */
/* where you stand to ask for a go, in the club's own space */
const djFront=(lx,lz)=>Math.abs(lx)<1.75&&lz>-3.6&&lz<-2.35;
const djTk=()=>openTickets()[0]||null;
const djFree=()=>{const D=DJ.D,T=SHF.on&&djOn()?djTk():null;if(T&&T.from!==undefined&&D.d[0].on&&D.d[1].on)return 1-T.from;return D.d[0].on&&!D.d[1].on?1:D.d[1].on&&!D.d[0].on?0:DJ.D.x.x>.5?0:1;};
function djWork(side){const s=CLUB.sh,F={x:s.x,z:s.z,y:s.y+.35,ox:s.ox,oz:s.oz,rx:s.rx,rz:s.rz,g:s.g,in:s};let sl=0;CLUB.dance&&clubStop();
  return shiftWork({id:'D',sh:F,x:0,z:-4.52,yaw:Math.PI,y:.97,back:.47,u:[-1.5,1.5],w:[0,.62],cu:side*.8,cw:.2,eye:[0,.70,-.36],look:[0,.02,.52],fov:63,speed:1.15,reach:1.1,
   leave(){DJ.hold=null;if(DJ.ring){DJ.ring.visible=false;for(const m of DJ.slC)m.visible=false;}const x=side*-1.0||.6;[FT.x,FT.z]=toWorld(s,x,-2.95);FT.y=s.y;FT.yaw=s.g.rotation.y;},
   down(W){const u=W.cu,w=W.cw,n=(a,b,r)=>Math.hypot(u-a,w-b)<r,D=DJ.D;W.on=null;if(Math.abs(u-djFadeU())<.05&&w<.24&&Math.abs(u)<.24){W.on='x';return;}
     for(const i of[0,1]){const d=D.d[i];if(n(DJ_CR[i],.33,.15)){DJ.hold={k:DJ.crate[i],from:i,t:0};W.on='c';return;}if(n(DJ_SL[i],.10,.055)){djStart(i);return;}if(Math.abs(u-DJ_SL[i])<.06&&w>.19){W.on='s'+i;sl=0;return;}if(n(DJ_PL[i],DJ_PW,.21)){W.on='p'+i;if(d.on)synNoise(2600,2,.05,.05);return;}if(n(DJ_KN[i],.335,.055)){W.on='b'+i;W.b0=d.b;return;}}
     for(let k=0;k<3;k++)if(n(-.10+k*.10,.505,.05)){djPad(k);return;}},
   up(W){const o=W.on,h=DJ.hold,D=DJ.D;W.on=null;if(o==='c'&&h){DJ.hold=null;const i=[0,1].find(i=>Math.hypot(W.cu-DJ_PL[i],W.cw-DJ_PW)<.27);if(i===undefined){if(h.t<.35)DJ.crate[h.from]=(DJ.crate[h.from]+1)%6;sfx('step-grass',.25);return;}djLoad(i,h.k);}
     else if(o&&o[0]==='s'){const x=djOff();if(x&&Math.abs(x.r)<.0065){const i=+o[1];djSet(i,{r:D.d[1-i].r});sfx('indicator-tick',.5);}}
     else if(o&&o[0]==='p'){const x=djOff();if(x&&Math.abs(x.r)<.0012&&Math.abs(x.f)<.045)djSnap(+o[1]);}
     else if(o&&o[0]==='b'){const i=+o[1],d=D.d[i],b=Math.abs(d.b-W.b0)<.12?W.b0>.5?0:1:d.b>.5?1:0;djBass(i,b);}},
   drag(dt,du,dw){const W=SHF.work,D=DJ.D,o=W.on;W.eye[0]=lerp(W.eye[0],W.cu*.40,Math.min(1,dt*6));W.look[0]=lerp(W.look[0],W.cu*.62,Math.min(1,dt*6));if(DJ.hold)DJ.hold.t+=dt;if(!W.held||!o||!du&&!dw)return;
     if(o==='x')djMixer({x:clamp(D.x.x+du/.36,0,1)});
     else if(o[0]==='s'){const i=+o[1],d=D.d[i];if(d.tune<0)return;djSet(i,{r:clamp(d.r-dw*.44,.925,1.075)});}   /* towards you is faster, as on the real thing */
     else if(o[0]==='p'){const i=+o[1],d=D.d[i];if(d.tune<0)return;/* round the disc one way pushes it on, the other holds it back */const x=W.cu-DJ_PL[i],z=W.cw-DJ_PW,q=x*dw-z*du;const l=Math.max(.05,Math.hypot(x,z)),k=clamp(-q/l*5.2,-1.2,1.2);djSet(i);D.d[i].p+=k;if(D.d[i].p<0)D.d[i].p+=16;}
     else if(o[0]==='b')djSet(+o[1],{b:clamp(D.d[+o[1]].b+(du+dw)*5,0,1)});},
   hands(H){const W=SHF.work,u=W.cu,w=W.cw,o=W.on||'',D=DJ.D;H.r=[u,.125,w];/* the other one leans on the mixer */H.l=[clamp(u-.45,-.24,.05),.132,.095];if(u<0){const t=H.r;H.r=[clamp(u+.55,-.05,.24),.132,.095];H.l=t;}const K=u<0?H.l:H.r,T=u<0?'lt':'rt';H.lt=H.rt=.45;H[T]=.75;
     if(o==='x')K.splice(0,3,djFadeU(),.150,.150);else if(o[0]==='s')K.splice(0,3,DJ_SL[+o[1]],.110,djSlW(+o[1]));else if(o[0]==='b')K.splice(0,3,DJ_KN[+o[1]],.150,.330);else if(o[0]==='p')K[1]=.102;else if(DJ.hold)K[1]=.20;
     djSleeves(W);}});}
const djFadeU=()=>lerp(-.18,.18,DJ.D.x.x),djSlW=i=>.38-(DJ.D.d[i].r-1)/.075*.17;
/* the front sleeves in the crates, and the one you've picked up */
function djSleeves(W){for(const i of[0,1]){const m=DJ.slC[i],near=Math.abs(W.cu-DJ_CR[i])<1.1;m.visible=near;if(!near)continue;const h=DJ.hold&&DJ.hold.from===i;djSleevePut(m,h?(DJ.crate[i]+1)%6:DJ.crate[i]);m.position.set(...djXY(DJ_CR[i],.125,.265));m.rotation.set(-.62,Math.PI,0,'YXZ');}
  const m=DJ.slC[2];m.visible=!!DJ.hold;if(DJ.hold){djSleevePut(m,DJ.hold.k);m.position.set(...djXY(W.cu,.24,W.cw+.04));m.rotation.set(-.80,Math.PI,.06*Math.sin(DJ.t*5),'YXZ');}
  /* what next */
  const D=DJ.D,T=djTk(),R=DJ.ring,f=djFree(),d=D.d[f],o=djOff();let g=null;if(T&&!W.held){if(d.tune<0)g=[DJ_CR[f],.24,.27,2.4];else if(!d.on)g=[DJ_SL[f],.115,.10,1];else if(o){if(Math.abs(o.r)>.0012)g=[DJ_SL[f],.12,djSlW(f),1];else if(Math.abs(o.f)>.045)g=[DJ_PL[f],.12,DJ_PW,4.3];else if(d.b>.5&&!DJ.dropd)g=[DJ_KN[f],.16,.335,1];else if((f?D.x.x:1-D.x.x)<.93)g=[djFadeU(),.155,.158,1];else if(d.b<.5)g=[DJ_KN[f],.16,.335,1.25];}}
  R.visible=!!g;if(g){R.position.set(...djXY(g[0],g[1],g[2]));R.scale.setScalar(g[3]*(1+.05*Math.sin(DJ.t*5)));}}
/* the other way round to a slider: how fast for a place on it */
function djLoad(i,k){const D=DJ.D,d=D.d[i];if(d.on&&djGain(D.x.x,i)>.04){toast('That one\'s playing!','The other deck');return;}if(D.d[1-i].tune===k&&D.d[1-i].on){toast('That\'s the one that\'s on','Even you can\'t mix it with itself');return;}djSet(i,{tune:k,r:DJ_T[k].bpm/122,p:0,on:0,b:1});sfx('step-wood',.35);synNoise(700,1,.12,.10);DJ.crate[0]=(DJ.crate[0]+(DJ.crate[0]===k?1:0))%6;DJ.crate[1]=(DJ.crate[1]+(DJ.crate[1]===k?1:0))%6;}
function djStart(i){const D=DJ.D,d=D.d[i];if(d.tune<0){toast('Nothing on that deck','Drag a sleeve over from the crate');return;}if(d.on){if(djGain(D.x.x,i)>.3){toast('They\'d notice');return;}djSet(i,{on:0});sfx('indicator-tick',.6);return;}
  /* everybody's thumb is a little late */
  DJ.dropd=0;djSet(i,{on:1,p:0});sfx('indicator-tick',.6);const o=djOff();if(o&&Math.abs(o.f)<.07&&Math.abs(o.r)<.0012)djSnap(i);}
/* near enough: it settles the last little bit by itself */
function djSnap(i){const a=DJ.D.d[1-i],b=DJ.D.d[i];let f=(djPos(a)-djPos(b))/4;f-=Math.round(f);djSet(i);b.p+=f*4;if(b.p<0)b.p+=16;}
function djBass(i,b){const D=DJ.D,d=D.d[i],was=d.b;djSet(i,{b});sfx('indicator-tick',.35);const S=djOn(),T=djTk();if(!S)return;
  if(b<.5&&djGain(D.x.x,i)<.5)DJ.dropd=.5;   /* cut on the way in */
  /* put it back on the first beat of a phrase and the floor goes up */
  if(b>.5&&was<=1&&d.on&&djGain(D.x.x,i)>.6&&DJ.dropd===.5){DJ.dropd=1;const p=djPos(d),q=Math.abs(p/128-Math.round(p/128))*128,bar=Math.abs(p/16-Math.round(p/16))*16;const g=q<2.4?3:bar<2?2:Math.abs(p/4-Math.round(p/4))<.3?1:0;DJ.drop=g;if(D.d[1-i].on&&djGain(D.x.x,1-i)>.2&&D.d[1-i].b>.5)DJ.drop=Math.max(0,g-1);if(g>=2){DJ.flash=1;DJ.hit=g===3?5:3;djMixer({m:Math.min(100,D.x.m+(g===3?9:5))});djCheer(g===3?.55:.3);DJ.msg='';toast(g===3?'THE DROP':'Dropped it',g===3?'The whole floor goes up':'Bang on the bar');}else toast(g?'On the beat':'Bit early, bit late',g?'The bar would be better, the phrase better still':'They all jumped at different times');if(T)DJ.last=T.i;}}
function djPad(k){DJ.flash=Math.max(DJ.flash,.75);DJ.padT=k;const p=djPos(DJ.D.d[djLead()])/4,f=Math.abs(p-Math.round(p));if(f<.13&&(DJ.pads_=(DJ.pads_||0)+1)<=8)djMixer({m:Math.min(100,DJ.D.x.m+.8)});DJ.pk=[k,DJ.t];sfx('indicator-tick',.15);}

/* ================= keeping an eye on it ================= */
/* every frame, whoever's on: what's clashing, when a change-over is finished, and how the floor feels about it */
function djMind(S,dt){const D=DJ.D,T=djTk(),o=djOff(),x=D.x.x,g=[djGain(x,0)*D.d[0].on,djGain(x,1)*D.d[1].on],both=Math.min(g[0],g[1]);
  const M=DJ.m||(DJ.m={e:0,t:0,sil:0,bb:0});
  if(o&&both>.12){const c=Math.min(1,Math.abs(o.f)*4.4+Math.min(.5,Math.abs(o.r)*30));M.e+=c*dt*both;M.t+=dt*both;if(D.d[0].b>.5&&D.d[1].b>.5)M.bb+=dt*both;if(c>.35){DJ.clash=(DJ.clash||0)+dt;if(iLead())D.x.m=Math.max(4,D.x.m-dt*5*c);}DJ.msg=c>.35?'Out of step! Nudge the platter':'';}else DJ.msg='';
  if(!g[0]&&!g[1]||g[0]+g[1]<.05){M.sil+=dt;DJ.msg='Silence. They\'ve noticed';if(iLead())D.x.m=Math.max(4,D.x.m-dt*7);}
  /* all the way over: the old one comes off, and that's a mix */
  if(T&&T.from===undefined)T.from=djLead();
  if(T&&S===djOn()){const i=1-T.from,d=D.d[i];if(d.on&&d.tune>=0&&djGain(x,T.from)<.10&&djGain(x,i)>.9&&DJ.D.x.by===S.slot){DJ.ov=(DJ.ov||0)+dt;/* a moment to put the bass back */if(DJ.ov>(d.b>.5?.7:17)||DJ.dropd===1&&DJ.ov>1.2)djJudge(T,i);}else DJ.ov=0;}
  if((DJ.mt=(DJ.mt||0)-dt)<0){DJ.mt=2;if(iLead()){/* a tune outstays its welcome */const d=D.d[djLead()],p=djPos(d);if(d.on&&p>900)djMixer({m:Math.max(8,D.x.m-3)});else shiftDirty();}}}
function djJudge(T,i){const S=djOn(),D=DJ.D,d=D.d[i],M=DJ.m||{e:0,t:0,sil:0,bb:0},W_=DJ_W[T.want],q=DJ_T[d.tune],match=M.t>.15?clamp(1-M.e/M.t*1.6,0,1):.55,pick_=W_.ok(q)?1:W_.near(q)?.55:.15,dr=DJ.dropd===1?[.35,.6,.85,1][DJ.drop||0]:d.b<.5?.1:.4,sm=clamp(1-Math.max(0,.8-M.t)*.6-M.sil*.25-M.bb*.12,0,1);
  const s=100*(.42*match+.24*pick_+.20*dr+.14*sm);if(D.d[1-i].on)djSet(1-i,{on:0,tune:-1});if(d.b<.5)djSet(i,{b:1});djMixer({m:lerp(D.x.m,s,.45)});DJ.m=null;DJ.dropd=0;DJ.ov=0;DJ.pads_=0;
  if(!shiftDone(T.i,s,8+s*.19,s>=90?8:s>=76?5:s>=60?2:0))return;
  const say=match<.45?'"It sounded like two washing machines arguing."':pick_<.3?'"They wanted '+W_.t+'. That wasn\'t it."':DJ.drop===3&&s>=85?'"I felt that in my fillings. Do it again."':s>=88?'"I didn\'t hear the join. Nobody did."':s>=70?'"Nice. Very nice."':'"We got there. Mostly together."';toast(starTxt(s)+'  Roz',say);if(s>=80)djCheer(.35);DJ.drop=0;}
const djCheer=v=>sfx(SFX['club-cheer']?'club-cheer':'race-cheer',v);
/* the dancers: hands up when it's going well, propping up each other's drinks when it isn't */
function djFloor(on){const L=CLUB.folk;if(!L)return;if(!on){if(!DJ.poses)return;L.forEach((p,i)=>{p.pose=DJ.poses[i][0];p.amp=DJ.poses[i][1];p.t=DJ.poses[i][2];});DJ.poses=null;CLUB.stocked=0;return;}
  if(!DJ.poses){DJ.poses=L.map(p=>[p.pose,p.amp,p.t]);const k=L.find(p=>p.pose===26);if(k)k.t=9;CLUB.stocked=0;}
  const m=DJ.D.x.m,hit=DJ.hit>0;L.forEach((p,i)=>{const o=DJ.poses[i];if(o[0]<20||o[0]>25)return;const h=(i*37%17)/17;let q=o[0];if(hit)q=21;else if(m>76&&h<(m-60)/45)q=h<.7?21:23;else if(m<40&&h<(44-m)/36)q=24;const T=DJ.D&&djShiftWant();if(!hit&&T&&h>.86)q=T==='up'?21:T==='calm'?24:22;p.pose=q;p.amp=o[1]*(hit?1.35:lerp(.45,1.18,clamp(m/90,0,1)));});}
const djShiftWant=()=>{const S=djShift();if(!S)return null;for(let i=0;i<S.born.length;i++)if(!S.res.has(i))return shiftTicket(S,i).want;return null;};

/* ================= every frame ================= */
const _djc=new THREE.Color(1,1,1);
function djTick(dt,live){const S=djShift(),me=djOn();if(!CLUB.sh)return;if(!S||!DJ.D){if(!S)DJ.D=null;if(DJ.g)DJ.g.visible=false;djFloor(false);return;}if(!DJ.g){if(!CLUB.dyn)return;djBuild();}
  /* our own clock: by the sound card if it's going, or by the frame */
  {const ac=audio&&audio.ac;let d=dt;if(ac&&ac.state==='running'&&CLUB.snd){const n=ac.currentTime;d=DJ.ac?clamp(n-DJ.ac,0,.4):dt;DJ.ac=n;if(!live)d=0;}else DJ.ac=0;const pair=!me||myCrew().length;if(pair){const e=(me?S.t:S.t+Math.min(1,performance.now()/1000-S.stamp))-DJ.t;if(Math.abs(e)>1.3)DJ.t+=e;else d*=1+clamp(e*.3,-.03,.03);}DJ.t+=d;}
  const D=DJ.D,u=DJ.u,x=D.x.x,o=djOff();DJ.g.visible=true;DJ.flash=Math.max(0,DJ.flash-dt*1.6);DJ.hit=Math.max(0,DJ.hit-dt);
  /* the gear */
  for(const i of[0,1]){const d=D.d[i],m=DJ.disc[i],p=djPos(d);m.visible=d.tune>=0;if(d.tune>=0){m.rotation.y=-p*CSTEP*3.49;m.l.material.map!==DJ.labs[d.tune]&&(m.l.material.map=DJ.labs[d.tune],m.l.material.color.setHex(0xffffff),m.l.material.needsUpdate=true);}DJ.sl[i].position.set(...djXY(DJ_SL[i],.081,djSlW(i)));DJ.kn[i].rotation.y=lerp(-2.2,.6,d.b);DJ.bt[i].material.color.setHex(d.on?0x4dff9a:d.tune>=0&&DJ.t%1<.5?0xffb347:0x3a4a42);}
  DJ.cap.position.set(...djXY(djFadeU(),.115,.158));DJ.pads.forEach((m,k)=>{const on=DJ.pk&&DJ.pk[0]===k&&DJ.t-DJ.pk[1]<.2;m.material.color.setHex(on?0xffffff:[0xff4fa3,0x35c8ff,0xffb03a][k]);if(!on)m.material.color.multiplyScalar(.45);});
  /* the screen */
  const L=D.d[djLead()];u.pa.value=((djPos(D.d[0])%1024)+1024)%1024;u.pb.value=((djPos(D.d[1])%1024)+1024)%1024;u.on.value.set(D.d[0].tune>=0?1:0,D.d[1].tune>=0?1:0);u.ga.value=djGain(x,0);u.gb.value=djGain(x,1);if(D.d[0].tune>=0)u.ca.value.set(DJ_T[D.d[0].tune].c[0]);if(D.d[1].tune>=0)u.cb.value.set(DJ_T[D.d[1].tune].c[0]);u.ok.value=o&&Math.abs(o.f)<.045&&Math.abs(o.r)<.0012?1:0;
  {const inn=D.d[djFree()],w=inn.on&&o?inn:L;u.ph.value=w.on?((djPos(w)%128)+128)%128/128:0;}
  if((DJ.xt=(DJ.xt||0)-dt)<0){DJ.xt=.1;djText(me?djTk():S.born.length&&!S.res.has(S.born.length-1)?shiftTicket(S,S.born.length-1):null);}
  if((DJ.ft=(DJ.ft||0)-dt)<0){DJ.ft=DJ.hit>0?.1:.5;djFloor(true);}
  CLUB.energy=lerp(CLUB.energy,.35+.65*D.x.m/100+(DJ.hit>0?.3:0),Math.min(1,dt*3));
  if(me&&live)djMind(me,dt);}
/* once the club has set its lights: a flash on top, and only a glow if you've asked your computer for less movement */
function djLate(){if(!DJ.D||!DJ.g||!DJ.g.visible||DJ.flash<=0)return;const k=DJ.flash*(CLUB.calm?.25:.85),U=CFX;for(let i=0;i<4;i++)U.uP.value[i].lerp(_djc,k*(DJ.padT!==undefined&&DJ.padT>=0?(i%3===DJ.padT?1:.25):1)*.5);U.uFC.value.lerp(_djc,k*.35);if(DJ.flash<.1)DJ.padT=undefined;}

/* ================= what E does ================= */
function djTop(){const S=djOn(),W=SHF.work,s=CLUB.sh;if(!s||P.inside!==s||!P.foot)return null;if(W&&W.id==='D')return[djHint(W),()=>{if(W.t>.25)leaveWork();}];if(CLUB.dance)return null;const[lx,lz]=toLocal(s,FT.x,FT.z);if(!djFront(lx,lz))return S?['Your decks are waiting: up at the stage',()=>{}]:null;
  if(!S)return[djShift()?'E: Get up there with them':'E: Ask Roz for a go on the decks',djMenu];return['E: Back to the decks',()=>djUp()];}
function djUp(){const m=myCrew().find(m=>m.s.hands&&m.s.hands.id==='D');djWork(m?m.s.hands.u>0?-1:1:djFree()?1:-1);}
function djHint(W){const D=DJ.D,T=djTk(),o=djOff(),f=djFree(),d=D.d[f],x=D.x.x,sd=f?'right':'left',up='  ·  E: Step down';if(DJ.hold)return'On to the '+sd+' deck with it, and let go';if(!T)return'Let it play. They like this one'+up;
  if(d.tune<0)return'They want '+DJ_W[T.want].t+'. Click to flick through the '+sd+' crate, drag to the deck';if(!d.on)return'Press the button by the '+sd+' deck, on the beat';if(!o)return'';
  if(Math.abs(o.r)>.0012){const slow=f?o.r<0:o.r>0;return'The '+sd+' one\'s too '+(slow?'slow: pull its slider down':'fast: push its slider up');}
  if(Math.abs(o.f)>.045){const late=f?o.f>0:o.f<0;return'Hold the mouse on the '+sd+' record and drag it '+(late?'clockwise':'anticlockwise')+', till the two rows of beats on the screen line up';}
  const g=djGain(x,f);if(d.b>.5&&DJ.dropd!==1&&g<.5)return'In step! Cut the '+sd+' bass, then bring the fader over';if(g<.93||djGain(x,1-f)>.09)return'Bring the fader over to the '+sd;
  if(d.b<.5){const p=djPos(d),n=128-((p%128)+128)%128,s=n*CSTEP;return s<9.5?'Bass back in '+Math.ceil(s/(4*CSTEP))+'...  click the '+sd+' bass on the 1':'When the bar along the bottom fills, click the '+sd+' bass';}return'That\'s the mix'+up;}
function djMenu(){const S=djOn(),v=djShift(),b=shiftBoard('dj'),R=[],C=(label,sub,act,price)=>R.push({label,sub,price,act:()=>{closeBoard();act&&act();}});
  if(!S)C(v?'Get up there with them':'Do a set',v?'A deck each. Or one on the lights':'Six records, about six minutes. Two decks, one floor',()=>{blackout(()=>{if(clockOn('dj'))djUp();});},shiftJob('dj').pay);
  if(b.length)C('Best sets',b.slice(0,4).map(r=>r[0]+' £'+r[1]).join(' · '));C('Just listening','"Suit yourself. Mind the cable"');openMenu('Roz, at the desk',R);}

/* ================= the job ================= */
PALS.roz={name:'Roz',sub:'The Velvet Gasket',col:'#6a2fd0',i:'R',opts:()=>[['Where are you?',()=>{const p=placeList().find(q=>q.k==='club');if(p)setWay(p.way);tell('roz',['Middle of Aldbury. Pink sign, big gasket, a man called Terrence on the door. He\'s lovely.']);}],['How does it work?',()=>tell('roz',['One record\'s playing. Look at what they want, drag a sleeve on to the empty deck, press its button.','Two rows of beats on the screen. Slider till the numbers match, then turn the record till the beats line up. Then the fader.','If you\'re feeling brave, cut the new one\'s bass on the way in and put it back when the bar along the bottom fills. You\'ll see why.'])]]};
MSG.th.roz=[];MSG.opt.roz=[];MSG.q.roz=[];MSG.un.roz=0;
let _djI=13;
function djInvite(){const s=CLUB.sh;if(!s||MSG.told.dj||!MSG.told.club||MSG.step!==9||(P.done||0)<2||P.job||SHF.on||MSG.q.dispatch.length||!(W.hour>18.6||W.hour<2)||Math.hypot(s.x-bodyX(),s.z-bodyZ())>1800)return;told('dj');tell('roz',['Hiya. Roz, I run The Velvet Gasket. My DJ\'s got his arm stuck in a vending machine. Long story. He\'s fine.','Fancy a set? Six records, and I\'ll show you which end\'s which. Come and find me at the stage.'],[['On my way',()=>{const p=placeList().find(q=>q.k==='club');if(p)setWay(p.way);tell('roz',['You star. Wear something you can sweat in.']);},'dj'],['Maybe later',()=>tell('roz',['We\'re here every night. So is the vending machine.']),'dj']]);}
const DJ_ORD=['calm','up','sing','up','calm','sing'];
addJob({},{id:'dj',who:'Roz',name:'DJ at The Velvet Gasket',what:'Aldbury. Two decks, a mixer and whoever\'s on the floor',pay:'£800 to £1,900',apron:false,flour:false,len:350,more:70,
  at:()=>CLUB.sh||SHELLS.find(q=>q.type==='club')||{x:0,z:0},way(){const p=placeList().find(q=>q.k==='club');return p?p.way:START;},
  ticket(i,r){const o=Math.floor(shiftHash(SHF.on?SHF.on.key:'a')%3)*2;return{want:DJ_ORD[(i+o)%6],wait:92};},gap:()=>1e9,
  near(){if((_djI-=.016)<0){_djI=5;djInvite();}const s=CLUB.sh;return SHF.on&&SHF.on.job===this||!!s&&Math.abs(s.x-bodyX())<95&&Math.abs(s.z-bodyZ())<95;},
  far(){djFloor(false);if(DJ.g)DJ.g.visible=false;DJ.D=null;},tick:djTick,late:djLate,top:djTop,prompt:()=>undefined,use:()=>false,
  home:()=>P.inside===CLUB.sh,
  start(joined){DJ.ac=0;DJ.t=SHF.on.t;DJ.m=null;DJ.dropd=0;DJ.ov=0;DJ.hold=null;DJ.hit=DJ.flash=0;if(!joined||!DJ.D){DJ.D=djNew();const k=[0,2,3][shiftHash(SHF.on.key)%3];Object.assign(DJ.D.d[0],{v:1,by:SHF.on.slot,tune:k,r:DJ_T[k].bpm/122,p:128,at:DJ.t,on:1});DJ.crate=[(k+1)%6,(k+3)%6];if(joined&&DJ.sent)DJ.D=djUnpack(DJ.sent)||DJ.D;}
    toast('Roz',joined?'"A deck each. No elbows."':'"That one\'s mine. The next one\'s yours."');if(!told('djfirst'))tell('roz',['Everything you need\'s on the little screen. Line the beats up, bring the fader over.','{e} steps down off the stage if you need a breather. The floor won\'t wait for ever, though.']);},
  stop(why,R){DJ.hold=null;djFloor(false);if(DJ.g)DJ.g.visible=false;DJ.D=djShift()?DJ.D:null;if(why==='left'){note('The Velvet Gasket','Roz has put her own records on');return;}const bits=[{label:starTxt(R.q)+'  '+(R.q>=88?'They\'re chanting':R.q>=72?'What a set':R.q>=55?'Decent':'They danced. Some of them'),sub:pick(R.q>=60?['"Same time tomorrow? I\'ll hide the vending machine."','"I haven\'t seen Terrence dance since his wedding."']:['"Everybody\'s got to start somewhere. That was somewhere."','"Bold. I\'ll say that. Bold."']),act:closeBoard},{label:R.n+(R.n===1?' mix':' mixes'),sub:R.lost?R.lost+' they got tired of waiting for':'Never a gap',act:closeBoard},{label:R.best?'Your best set yet':'Takings',sub:'£'+(R.pay-R.tip)+' and £'+R.tip+' in the bucket',price:'£'+R.pay,act:closeBoard}];
    if(why==='done'&&!phoneOpen)openMenu('Lights up',bits);else note('The Velvet Gasket','Set over: '+starTxt(R.q)+', £'+R.pay);},
  quit(T){DJ.m=null;if(iLead())djMixer({m:Math.max(10,DJ.D.x.m-14)});toast('Roz','"They\'re drifting to the bar, love."');return{q:8,pay:2};},
  hold(T){const S=SHF.on,o=DJ.D&&djOff();return !!o&&S.t-S.born[T.i]-T.wait<30;},
  fresh(T){DJ.m=null;DJ.dropd=0;DJ.drop=0;const w=DJ_W[T.want];sfx('phone-pop',.3);toast('They want '+w.t,w.see);},
  mateDid(T,r,name){DJ.m=null;DJ.dropd=0;DJ.ov=0;if(!r.lost)note('The Velvet Gasket',name+' brought that one in: '+starTxt(r.q));},
  out(){return DJ.D?djPack(DJ.D):0;},heard(s,str){if(!str)return;DJ.sent=str;const o=djUnpack(str);if(!o)return;const me=djOn();if(me&&me.key!==s.key)return;if(!DJ.D){DJ.D=o;DJ.t=s.t;return;}const D=DJ.D,W_=SHF.work;for(const i of[0,1])if(o.d[i].v>D.d[i].v||o.d[i].v===D.d[i].v&&o.d[i].by<D.d[i].by)D.d[i]=o.d[i];if(o.x.v>D.x.v||o.x.v===D.x.v&&o.x.by<D.x.by)D.x=o.x;void W_;},
  mateHands(m,s){if(s.hands.id!=='D'||!CLUB.sh)return null;
    /* they go along the desk with whatever they're reaching for, and never stand where you are */const W=SHF.work,me=W&&W.id==='D'?W.cu*.40:null,hu=s.hands.u;let to=hu*.55;if(me!==null&&Math.abs(to-me)<.74)to=me+((hu>=W.cu?1:-1)*.74);m.dju=m.dju===undefined?to:lerp(m.dju,to,.12);
    const q=m.fyaw,mx=m.fx+Math.cos(q)*m.dju,mz=m.fz-Math.sin(q)*m.dju,p=(u,h,w)=>{const[a,b]=toWorld(CLUB.sh,-u,-4.52+w),dx=a-mx,dz=b-mz;return[dx*Math.cos(q)-dz*Math.sin(q),h,dx*Math.sin(q)+dz*Math.cos(q)];},u=s.hands.u*1,w=s.hands.w;m.walk.g.position.set(mx,m.fy,mz);return u<0?[p(u,1.10,w),p(u+.5,1.08,.08)]:[p(u-.5,1.08,.08),p(u,1.10,w)];}});
