/* ---------- The Royal Fleapit: the cinema at the end of Aldgate Shopping Centre ----------
   The films are in films.js and run round and round on the clock both riders share, so two people in two seats see the same frame.
   cineBuild() is called by mall.js and uses its axes: the way in is at z=-29, the foyer runs back to -37.4, and the screen is at -55.4.
   CINE.sit is your seat while you're in it. */
const CINE={sh:null,sit:null,pop:false,house:0,snd:null,T:0,on:false,now:'',aud:null};
const CROW=k=>-50.2+k*1.4,CROWS=7,CSTEPH=.24,CSEATS=[];
for(let k=0;k<CROWS;k++)for(const s of[-1,1])for(let j=0;j<8;j++)CSEATS.push({x:s*(1.2+j*.62),z:CROW(k)+.1,y:k*CSTEPH,k});
/* the seating goes up in steps from the front; everywhere else is flat */
function cineFloor(sh,x,z){const dx=x-sh.x,dz=z-sh.z,v=dx*sh.ox+dz*sh.oz;if(v>-41)return 0;const u=dx*sh.rx+dz*sh.rz;if(Math.abs(u)>6.4||v<-50.9)return 0;return clamp(Math.floor((v+50.9)/1.4),0,CROWS-1)*CSTEPH;}

/* ================= the sound =================
   Each film's score() is turned into one list of notes and noises, in order; cineSound() plays whatever is coming up in the next third of a
   second. Everything is made here from oscillators and noise. */
const CWHO={KEV:[175,1.5],MAUREEN:[265,1.5],NIGEL:[215,1.4],SANTA:[92,.92],COURIER:[135,1],REG:[108,1],DORIS:[235,1.25],PROFESSOR:[172,1.2],GENERAL:[88,.9],MONSTER:[46,.6],BRENDA:[205,1.2],'MR FENN':[92,.9],MAUD:[230,1.2],NARRATOR:[98,.95],DOG:[150,1.1],NAN:[245,1.15],'':[104,1]};
function filmScore(f){if(f.ev)return f.ev;const ev=[],E={n:(t,m,l,v,w)=>ev.push([t,0,m,l,v,w]),s:(t,n,v,r)=>ev.push([t,1,n,v===undefined?.6:v,r||1])};f.score(E);
  for(const[a,b,w,x]of f.lines){const p=CWHO[w];if(!p||/^[^a-z]*$/i.test(x))continue;ev.push([a+.08,2,Math.min(b-a-.3,x.length*.062+.2),p[0],p[1],x.length]);}
  ev.sort((a,b)=>a[0]-b[0]);return f.ev=ev;}
let _cnoise=null;
function cineDesk(ac,dest){const G=v=>{const g=ac.createGain();g.gain.value=v;return g;},R={ac,live:new Set(),mix:G(.62),wet:G(.5)};
  if(!_cnoise||_cnoise.sampleRate!==ac.sampleRate){_cnoise=new AudioBuffer({length:ac.sampleRate*2,sampleRate:ac.sampleRate,numberOfChannels:1});const d=_cnoise.getChannelData(0),r=mulberry(77);for(let i=0;i<d.length;i++)d[i]=r()*2-1;}
  const cp=ac.createDynamicsCompressor();cp.threshold.value=-15;cp.ratio.value=4;cp.attack.value=.005;cp.release.value=.18;
  /* a small tired hall */
  const n=Math.ceil(ac.sampleRate*.7),ir=ac.createBuffer(2,n,ac.sampleRate),r=mulberry(9);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<n;i++){const t=i/ac.sampleRate;lp+=((r()*2-1)-lp)*.4;d[i]=lp*Math.exp(-t*7)*Math.min(1,t*200);}}
  const cv=ac.createConvolver();cv.buffer=ir;R.mix.connect(cp);R.wet.connect(cv);cv.connect(cp);cp.connect(dest);R.stop=()=>{for(const o of R.live)try{o.onended=null;o.stop();o.disconnect();}catch(_){}R.live.clear();};R.end=()=>{R.stop();for(const q of[R.mix,R.wet,cv,cp])try{q.disconnect();}catch(_){}};return R;}
const cineOut=(R,g,w)=>{g.connect(R.mix);if(w){const q=R.ac.createGain();q.gain.value=w;g.connect(q);q.connect(R.wet);}};
/* w waves, d detune, cut filter, a attack, dec to sus, rel, g loudness, vib, wet */
const CVOX={bass:{w:['triangle','sawtooth'],d:[0,0],cut:480,a:.006,dec:.18,sus:.5,rel:.05,g:.30},lead:{w:['square','sawtooth'],d:[0,6],cut:2300,a:.006,dec:.12,sus:.5,rel:.05,g:.13},mute:{w:['sawtooth','square'],d:[0,-5],cut:1100,q:5,a:.02,dec:.1,sus:.7,rel:.05,g:.15,vib:5,wet:.3},
  str:{w:['sawtooth','sawtooth','sawtooth'],d:[-9,0,9],cut:900,a:.09,dec:.3,sus:.8,rel:.14,g:.105,wet:.5},there:{w:['sine','triangle'],d:[0,3],cut:4000,a:.12,dec:.3,sus:.9,rel:.12,g:.17,vib:22,glide:1,wet:.8},trom:{w:['sawtooth'],d:[0],cut:900,q:2,a:.04,dec:.2,sus:.9,rel:.08,g:.24,vib:12,fall:5},
  organ:{w:['sine','sine','triangle'],d:[0,1200,1902],cut:3000,a:.015,dec:.1,sus:.8,rel:.06,g:.13,vib:6,wet:.4},reed:{w:['sawtooth','square'],d:[-8,7],cut:1500,a:.12,dec:.3,sus:.85,rel:.18,g:.105,vib:5,wet:.6},pluck:{w:['triangle','sawtooth'],d:[0,2],cut:2600,a:.003,dec:.16,sus:.05,rel:.10,g:.27},piano:{w:['triangle','square'],d:[0,7],cut:2600,a:.003,dec:.20,sus:.14,rel:.09,g:.24},whistle:{w:['sine'],d:[0],cut:6000,a:.05,dec:.1,sus:.9,rel:.08,g:.24,vib:14,wet:.7}};
function cineNote(R,t,m,len,v,name){const V=CVOX[name]||CVOX.lead,ac=R.ac,f=ac.createBiquadFilter(),g=ac.createGain(),hz=440*Math.pow(2,(m-69)/12),end=t+len+V.rel*6;f.type='lowpass';f.Q.value=V.q||.8;const cut=Math.max(V.cut,hz*1.6);f.frequency.setValueAtTime(cut*1.7,t);f.frequency.setTargetAtTime(cut,t,.08);
  const p=V.g*v*1.15;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+V.a);g.gain.setTargetAtTime(p*V.sus,t+V.a,V.dec);g.gain.setTargetAtTime(0,t+Math.max(len,V.a+.01),V.rel);f.connect(g);cineOut(R,g,V.wet);let lfo=null,lg=null;
  if(V.vib){lfo=ac.createOscillator();lg=ac.createGain();lfo.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(V.vib,t+Math.min(.35,len*.6));lfo.connect(lg);lfo.start(t);lfo.stop(end);}
  let last=null;for(let i=0;i<V.w.length;i++){const o=ac.createOscillator();o.type=V.w[i];o.detune.value=V.d[i];if(V.glide){o.frequency.setValueAtTime(R.gl||hz,t);o.frequency.exponentialRampToValueAtTime(hz,t+.14);}else o.frequency.setValueAtTime(hz,t);if(V.fall)o.frequency.exponentialRampToValueAtTime(hz*Math.pow(2,-V.fall/12),t+len);if(lg)lg.connect(o.detune);o.connect(f);R.live.add(o);o.start(t);o.stop(end);last=o;o.onended=()=>R.live.delete(o);}if(V.glide)R.gl=hz;
  last.onended=()=>{R.live.delete(last);f.disconnect();g.disconnect();if(lg)lg.disconnect();};}
/* noises. A tone: [wave, from Hz, to Hz, seconds, loudness, delay]; a hiss: [filter, from Hz, to Hz, seconds, loudness, delay, q] */
const CFXS={kick:{o:[['sine',150,44,.20,.9]]},hat:{h:[['highpass',7000,8000,.05,.30]]},snare:{o:[['triangle',220,150,.09,.35]],h:[['bandpass',2200,1800,.16,.7]]},clap:{h:[['bandpass',1500,1300,.14,.8]]},snap:{h:[['bandpass',2600,2300,.05,1.1,0,4]]},tick:{o:[['square',1900,1500,.018,.32]]},thud:{o:[['sine',95,38,.34,1.1]],h:[['lowpass',300,90,.16,.5]]},boom:{o:[['sine',70,28,1.3,1.1],['triangle',52,30,.9,.5]],h:[['lowpass',400,60,.9,.6]]},crash:{h:[['highpass',4200,3000,1.0,.45]]},thunder:{h:[['lowpass',500,70,2.4,1.5],['lowpass',900,100,1.1,.8,.12]]},
  boing:{o:[['triangle',150,420,.16,.55],['triangle',420,180,.30,.5,.16]]},pop:{o:[['sine',300,900,.06,.6]]},smash:{h:[['highpass',3500,6500,.5,.7]],o:[['square',3100,2400,.10,.12],['square',4300,3700,.14,.10,.05],['square',2700,2600,.2,.10,.11]]},snip:{h:[['bandpass',5200,3600,.045,1.1,0,3],['bandpass',4300,6000,.05,1.0,.08,3]]},quack:{o:[['sawtooth',620,380,.13,.30]]},gull:{o:[['sawtooth',1300,1900,.10,.13],['sawtooth',1900,980,.26,.15,.10],['sawtooth',1800,950,.22,.12,.42]]},moo:{o:[['sawtooth',98,128,.35,.5],['sawtooth',128,84,.95,.55,.33]],lp:620},bark:{o:[['sawtooth',420,190,.09,.4],['sawtooth',440,180,.10,.42,.24]],lp:1500},
  honk:{o:[['square',392,392,.32,.22],['square',494,494,.32,.20]],lp:2200},scream:{o:[['sawtooth',820,1250,.30,.16],['sawtooth',990,1480,.34,.14,.04],['sawtooth',1250,700,1.0,.15,.30],['sawtooth',1480,820,1.0,.12,.33]],lp:3200},roar:{o:[['sawtooth',74,42,1.7,.7],['square',61,38,1.7,.4]],h:[['bandpass',420,160,1.6,1.3,0,1.4]],lp:700},deflate:{h:[['bandpass',2600,500,2.2,.9,0,3]],o:[['sawtooth',620,90,2.2,.16]]},ding:{o:[['sine',2093,2093,.9,.32],['sine',4186,4186,.5,.10]]},flap:{h:[['bandpass',900,600,.05,1.2],['bandpass',900,600,.05,1.0,.11],['bandpass',900,600,.05,.8,.2]]},knock:{o:[['sine',210,120,.07,1],['sine',210,120,.07,1,.22],['sine',210,120,.07,1,.44]]},rip:{h:[['bandpass',1800,3800,.55,.9,0,1.5]]},cheer:{h:[['bandpass',900,1300,1.5,.8,0,.7],['bandpass',1700,1500,1.3,.5,.1,.9]]}};
function cineFx(R,t,name,v,rate){const S=CFXS[name],ac=R.ac;if(!S)return;const out=ac.createGain();out.gain.value=v*.62;let node=out,lp=null;if(S.lp){lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=S.lp;lp.Q.value=1.4;lp.connect(out);node=lp;}cineOut(R,out,.25);let left=0;const done=o=>()=>{R.live.delete(o);if(!--left){out.disconnect();lp&&lp.disconnect();}};
  const env=(g,at,d,l)=>{g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(l,at+Math.min(.008,d*.2));g.gain.setTargetAtTime(0,at+d*.45,d*.2);};
  for(const[w,a,b,d,l,dl]of S.o||[]){const o=ac.createOscillator(),g=ac.createGain(),at=t+(dl||0);o.type=w;o.frequency.setValueAtTime(a*rate,at);o.frequency.exponentialRampToValueAtTime(b*rate,at+d);env(g,at,d,l);o.connect(g);g.connect(node);left++;R.live.add(o);o.onended=done(o);o.start(at);o.stop(at+d*1.6+.02);}
  for(const[ty,a,b,d,l,dl,q]of S.h||[]){const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),at=t+(dl||0);o.buffer=_cnoise;o.loop=true;f.type=ty;f.Q.value=q||.7;f.frequency.setValueAtTime(a*rate,at);f.frequency.exponentialRampToValueAtTime(b*rate,at+d);env(g,at,d,l);o.connect(f);f.connect(g);g.connect(node);left++;R.live.add(o);o.onended=done(o);o.start(at,(name.length*.13+t)%1.5);o.stop(at+d*1.6+.02);}}
/* people mumbling: no words, but the right number of them, going up and down as if they meant it */
function cineSay(R,t,dur,hz,form,seed){const ac=R.ac,o=ac.createOscillator(),g=ac.createGain(),out=ac.createGain(),F=[1,2].map(i=>{const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=i===1?5:8;o.connect(f);f.connect(g);return f;});o.type='sawtooth';g.connect(out);out.gain.value=hz<60?1.5:1.05;cineOut(R,out,.2);const n=Math.max(1,Math.round(dur/.155)),r=mulberry(seed*31+Math.round(hz));g.gain.setValueAtTime(0,t);
  for(let i=0;i<n;i++){const a=t+i*dur/n,l=dur/n,k=1+.16*Math.sin(i*1.9+seed)-.22*i/n+(r()-.5)*.1;o.frequency.setTargetAtTime(hz*k,a,.02);F[0].frequency.setTargetAtTime((320+r()*480)*form,a,.018);F[1].frequency.setTargetAtTime((1000+r()*1300)*form,a,.018);const v=r()<.12&&i?.02:.55+.3*r();g.gain.setTargetAtTime(v,a,.012);g.gain.setTargetAtTime(v*.18,a+l*.66,.018);}
  g.gain.setTargetAtTime(0,t+dur,.03);R.live.add(o);o.onended=()=>{R.live.delete(o);out.disconnect();g.disconnect();F.forEach(f=>f.disconnect());};o.start(t);o.stop(t+dur+.25);}
function cinePlay(R,e,at){if(e[1]===0)cineNote(R,at,e[2],e[3],e[4],e[5]);else if(e[1]===1)cineFx(R,at,e[2],e[3],e[4]);else cineSay(R,at,e[2],e[3],e[4],e[5]);}
/* everything due between two moments of the shared clock */
function cineDue(a,b,fn){let p=filmAt(a),T=a-p.t;for(let guard=0;guard<4&&T<b;guard++){for(const e of filmScore(p.f)){const q=T+e[0];if(q>=b)break;if(q>=a&&e[0]<p.f.dur-.05)fn(e,q);}T+=p.f.dur;p=filmAt(T+.001);}}
function cineSound(inside,T){let q=CINE.snd;const ac=audio&&audio.ac;
  if(!ac||!inside||paused||!started){if(q){q.g.gain.setTargetAtTime(0,q.R.ac.currentTime,.06);q.last=null;if((q.idle=(q.idle||0)+1)>40){q.R.end();q.g.disconnect();CINE.snd=null;}}return;}
  if(ac.state!=='running')return;const now=ac.currentTime;
  if(!q){const g=ac.createGain();g.gain.value=0;g.connect(audio.master);q=CINE.snd={g,R:cineDesk(ac,g),last:null};}q.idle=0;
  /* if the clock has jumped (somebody slept, or it's running fast) drop what was lined up and start from where it is now */
  if(q.last===null||Math.abs((T-q.last)-(now-q.now))>.6){q.R.stop();q.s=T;}q.last=T;q.now=now;
  const to=T+.34;if(to>q.s){cineDue(q.s,to,(e,w)=>cinePlay(q.R,e,now+.03+Math.max(0,w-T)));q.s=to;}
  q.g.gain.setTargetAtTime(VOL.radio*.95,now,.12);}
/* what to leave of the bike's radio: nothing once you're in your seat */
function cineHush(){return CINE.on?0:1;}

/* ================= the building ================= */
const CLIT={uScr:{value:new THREE.Color(0,0,0)},uDim:{value:.1},uDir:{value:new THREE.Vector3(0,0,-1)}};
let cineC=null,cineT=null;
function cineBuild(M){const{inner,r,rects,solids,SF,HW,HB,IH2,H}=M,C=h=>new THREE.Color(h),RED=0x7a1a2a,GOLD=0xc9a45a,rn=mulberry(1913);
  const mk=(par,fn,mat)=>{const b=new Room();fn(b);par.add(new THREE.Mesh(b.build(),mat));const p=[],uv=[],idx=[];b.sh.forEach(([x,z,w,d],k)=>{const y=.05+(k%60)*.0004;p.push(x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2);uv.push(0,0,1,0,1,1,0,1);const q=k*4;idx.push(q,q+1,q+2,q,q+2,q+3);});if(p.length){const S=new THREE.BufferGeometry();S.setAttribute('position',new THREE.Float32BufferAttribute(p,3));S.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));S.setIndex(idx);const m=new THREE.Mesh(S,roomShade);m.renderOrder=1;par.add(m);}if(b.people.length)standing(b.people,par,true);solids.push(...b.solids);return b;};
  /* ---- the front, seen all the way down the arcade ---- */
  const FM=mallMat_([[0,2.9,-27.6,1.0],[-4,2.9,-28,.8],[4,2.9,-28,.8],[-7.5,3.6,-31.5,1],[-2.5,3.6,-33.2,1.05],[2.8,3.6,-33.2,1.05],[7.6,3.6,-31.6,1],[7.5,3.4,-35.4,1.1],[-8,3.4,-35.2,1.05]],true),z0=-29.1,FB=-37.35,FX=11;
  mk(inner,b=>{
    b.st(5);for(const s of[-1,1])b.box(s<0?-SF:2.3,0,z0-.2,s<0?-2.3:SF,IH2,z0,0x5a1522,true);b.box(-2.3,3.0,z0-.2,2.3,IH2,z0,0x5a1522,true);b.box(-SF,IH2,z0-.2,SF,H+2.1,z0,0x4a1220);
    for(const s of[-1,1]){b.st(0);b.box(s*2.42-.12,0,z0-.24,s*2.42+.12,3.0,z0+.10,GOLD,true);b.box(s*5.36-.1,0,z0,s*5.36+.1,IH2,z0+.12,GOLD,true);b.st(9);b.box(s*3.9-.80,.68,z0,s*3.9+.80,2.72,z0+.06,GOLD,true);b.st(6);for(let k=0;k<6;k++)b.ball(s*3.9-.9,.8+k*.36,z0+.07,.035,0xffe0a0),b.ball(s*3.9+.9,.8+k*.36,z0+.07,.035,0xffe0a0);rects.push([s<0?-SF:2.3,s<0?-2.3:SF,z0-.25,z0+.05]);}
    /* the canopy: a board with what's on, and bulbs all round it */
    b.st(9);b.box(-4.5,3.05,z0,4.5,4.02,z0+1.15,0x5a1522,true);b.st(0);b.box(-4.6,4.02,z0,4.6,4.12,z0+1.25,GOLD,true);b.box(-4.6,2.97,z0,4.6,3.05,z0+1.25,GOLD,true);b.st(6);for(let k=0;k<=30;k++)for(const y of[3.01,4.07])b.ball(-4.5+k*.3,y,z0+1.27,.04,k%2?0xffe8b0:0xffc860);for(let k=0;k<4;k++)for(const s of[-1,1])b.ball(s*4.62,3.05+k*.33,z0+.2+k*.28,.04,0xffe8b0);for(let i=0;i<9;i++)for(let j=0;j<3;j++)b.quadDisc(-4+i,2.965,z0+.25+j*.38,.07,0xffe8b0);
    b.st(9);b.box(-4.1,4.35,z0,4.1,5.55,z0+.10,0x2a0a14,true);
    /* ---- the foyer ---- */
    b.st(0);const F=(x0,x1,a,c,col,y)=>b.quad([x0,y,c],[x1,y,c],[x1,y,a],[x0,y,a],col);F(-FX,FX,FB,z0+.05,0x5a1420,.03);for(let i=0;i<28;i++)for(let j=0;j<10;j++){const x=-FX+.4+i*.79,z=z0-.4-j*.8,q=(i+j)%2?.13:.07;b.quad([x,.032,z+q],[x+q,.032,z],[x,.032,z-q],[x-q,.032,z],(i+j)%2?0xb8862e:0x7a2a34);}
    b.st(5);b.quad([-FX,IH2,FB],[FX,IH2,FB],[FX,IH2,z0-.2],[-FX,IH2,z0-.2],0x3a1420);const wall=(x0,a,x1,c)=>{b.st(4);b.quad([x0,0,a],[x1,0,c],[x1,1.0,c],[x0,1.0,a],0x3a1a14);b.st(5);b.quad([x0,1.0,a],[x1,1.0,c],[x1,IH2,c],[x0,IH2,a],0x9a3a40);b.st(0);};
    wall(-FX,z0-.2,-FX,FB);wall(FX,FB,FX,z0-.2);wall(-FX,z0-.21,-SF,z0-.21);wall(SF,z0-.21,FX,z0-.21);wall(-FX,FB,-8.7,FB);wall(-6.8,FB,FX,FB);b.st(5);b.quad([-8.7,2.5,FB],[-6.8,2.5,FB],[-6.8,IH2,FB],[-8.7,IH2,FB],0x9a3a40);for(const[x0,x1,a,c]of[[-FX,FX,z0-.23,z0-.21]])b.st(0);
    rects.push([-FX-.3,-FX,FB,z0],[FX,FX+.3,FB,z0],[-FX,-SF,z0-.4,z0],[SF,FX,z0-.4,z0],[-FX,-8.7,FB-.25,FB],[-6.8,FX,FB-.25,FB]);
    b.st(0);for(const[x0,x1]of[[-FX,-8.7],[-6.8,FX]])b.box(x0,1.0,FB,x1,1.07,FB+.04,GOLD,true);for(const s of[-1,1])b.box(Math.min(s*FX,s*(FX-.04)),1.0,FB,Math.max(s*FX,s*(FX-.04)),1.07,z0-.2,GOLD,true);
    /* the door to the only screen, with a heavy curtain pulled half back */
    b.st(0);for(const x of[-8.78,-6.72])b.box(x-.1,0,FB-.1,x+.1,2.6,FB+.08,GOLD,true);b.box(-8.9,2.5,FB-.1,-6.6,2.68,FB+.08,GOLD,true);for(let k=0;k<4;k++)for(const s of[-1,1])b.tube([-7.75+s*(.52+k*.115),.05,FB-.14+(k%2)*.05],[-7.75+s*(.52+k*.115),2.5,FB-.14+(k%2)*.05],.07,.055,7,k%2?RED:0x5a1220);b.st(6);b.box(-8.6,2.78,FB+.02,-6.9,3.16,FB+.06,0x1a0a0e);
    /* the kiosk */
    b.st(4);b.box(4.4,0,-34.4,10.2,1.04,-33.6,0x5a1a22);b.st(7);b.box(4.3,1.04,-34.5,10.3,1.12,-33.48,0x2a1210,true);b.st(6);b.box(4.4,.12,-33.595,10.2,.16,-33.58,0xffc860);b.shade(7.3,-33.9,7,1.8,.6);b.solids.push([4.3,10.3,-34.5,-33.48]);b.solids.push([10.2,11,-34.5,-33.5]);
    b.st(9);const px=5.4;b.box(px-.5,1.12,-34.35,px+.5,1.3,-33.75,0xc0282e);b.box(px-.5,2.2,-34.35,px+.5,2.45,-33.75,0xc0282e,true);for(const x of[-.47,.47])for(const z of[-34.32,-33.78])b.box(px+x-.03,1.3,z-.03,px+x+.03,2.2,z+.03,GOLD);b.st(6);for(let k=0;k<90;k++){const x=px+(rn()-.5)*.82,z=-34.05+(rn()-.5)*.42,h=.42*(1-Math.abs(x-px)*1.3);b.ball(x,1.32+rn()*h,z,.045+rn()*.025,k%3?0xf8e4a8:0xe8c878);}b.st(9);b.tube([px,2.0,-34.05],[px,2.2,-34.05],.16,.05,12,0x9ea3a8);
    for(let k=0;k<3;k++){const x=6.9+k*.36,c=[0xe8812a,0x2f86c8,0x7a3a9a][k];b.box(x-.16,1.12,-34.35,x+.16,1.85,-33.95,0xd8dcde,true);b.st(6);b.box(x-.13,1.55,-33.95,x+.13,1.8,-33.94,c);b.st(9);b.tube([x,1.5,-33.92],[x,1.42,-33.92],.02,.02,6,0x4a4c50);}for(let k=0;k<4;k++){b.st(0);const x=8.3+k*.2;b.tube([x,1.12,-33.75],[x,1.34,-33.75],.055,.075,10,k%2?0xf4f0e6:0xc0282e);b.st(6);for(let j=0;j<4;j++)b.ball(x+(j%2-.5)*.05,1.36,-33.75+(j>1?.03:-.03),.035,0xf8e4a8);}b.st(0);b.at(9.4,1.12,-34.0,Math.PI);b.box(-.05,0,.02,.05,.14,.08,0x202226);b.box(-.27,.12,.02,.27,.46,.06,0x202226);b.st(6);b.box(-.25,.14,.0,.25,.44,.02,0x6fb0c8);b.m=null;
    b.st(7);b.box(4.6,0,FB+.02,10.6,.95,FB+.5,0x3a1a14);b.st(0);for(let k=0;k<26;k++){const x=4.8+k*.225;b.box(x-.08,.95,FB+.2,x+.08,1.2+rn()*.12,FB+.35,_c([0xc0282e,0xf0c040,0x2f86c8,0x3a9a5a,0xe8812a],rn));}
    b.people.push(look(rn,{kind:'staff',top:0xc0282e,leg:0x26262c,x:7.6,z:-35.3,yaw:Math.PI,pose:3}));
    /* somewhere to sit and regret it, and a rope for the crowds */
    for(const[x,z,rot]of[[-8.95,-31.6,Math.PI/2],[-8.95,-33.9,Math.PI/2]]){b.at(x,0,z,rot).st(0);b.box(-.9,0,-.28,.9,.14,.36,0x1c0a0e);b.box(-.95,.14,-.36,.95,.42,.36,0x4a1220);b.box(-.93,.42,-.36,.93,.53,.28,0xa82a3a,true);b.box(-.95,.14,.24,.95,1.0,.44,0xa82a3a,true);for(const s of[-1,1])b.box(s<0?-1.05:.88,.14,-.38,s<0?-.88:1.05,.66,.42,0x8a2030,true);b.shade(0,0,2.6,1.4,.5);for(const u of[-.45,.45])b.seat(u,-.06,0,.53);b.m=null;b.solid(x,z,.45,1.05);}
    b.st(9);for(const x of[-5.6,-4.2])for(const z of[-34.6,-36.2]){b.tube([x,.03,z],[x,.95,z],.025,.025,8,GOLD);b.tube([x,.03,z],[x,.06,z],.16,.15,14,GOLD,true);b.ball(x,.98,z,.045,GOLD);b.solid(x,z,.06,.06);}b.st(0);for(const x of[-5.6,-4.2])for(let k=0;k<8;k++){const y=t=>.86-.2*Math.sin(t*Math.PI);b.tube([x,y(k/8),-34.6-k/8*1.6],[x,y((k+1)/8),-34.6-(k+1)/8*1.6],.022,.022,6,0x7a2430);}b.plant(-3.0,-36.7,1.2,rn);b.plant(10.3,-30.0,1.4,rn);
    for(const[x,z]of[[-7.5,-31.5],[-2.5,-33.2],[2.8,-33.2],[7.6,-31.6],[-8,-35.2]]){b.st(9);b.tube([x,IH2-.02,z],[x,IH2-.16,z],.42,.34,20,GOLD);b.st(6);b.quadDisc(x,IH2-.165,z,.32,0xffe2ae);}
    b.people.push(look(rn,{kind:'coat',x:2.2,z:-32.6,yaw:-1.2,pose:0}),look(rn,{kind:'casual',x:1.3,z:-32.3,yaw:1.4,pose:0}),look(rn,{kind:'hood',x:7.0,z:-32.4,yaw:.1,pose:0}));for(const[x,z]of[[2.2,-32.6],[1.3,-32.3],[7.0,-32.4]])b.solid(x,z,.16,.16);},FM);
  const pic=(w,h,W_,H_,x,y,z,ry,fn)=>picMesh(inner,canTex(w,h,fn),W_,H_,x,y,z,ry);
  pic(1024,150,8.0,1.17,0,4.95,z0+.115,0,(c,w,h)=>{c.fillStyle='#2a0a14';c.fillRect(0,0,w,h);c.font='italic 900 94px Rubik, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#b8321e';c.lineWidth=12;c.strokeText('THE ROYAL FLEAPIT',w/2,h/2+6);c.fillStyle='#ffd98a';c.fillText('THE ROYAL FLEAPIT',w/2,h/2+6);});
  pic(512,110,1.62,.35,-7.75,2.97,FB+.07,0,(c,w,h)=>{c.fillStyle='#1a0a0e';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#ffd98a';c.font='italic 900 50px Rubik, sans-serif';c.fillText('SCREEN ONE',w/2,54);c.font='600 26px Rubik, sans-serif';c.fillText('there is no screen two',w/2,90);});
  pic(640,330,2.6,1.34,1.6,2.35,FB+.05,0,(c,w,h)=>{c.fillStyle='#1c1012';c.fillRect(0,0,w,h);c.strokeStyle='#c9a45a';c.lineWidth=8;c.strokeRect(12,12,w-24,h-24);c.textAlign='center';c.fillStyle='#ffd98a';c.font='italic 900 64px Rubik, sans-serif';c.fillText('ADMISSION FREE',w/2,104);c.fillStyle='#fff';c.font='600 32px Rubik, sans-serif';c.fillText('Refunds also free',w/2,162);c.fillText('Films all day and all night',w/2,212);c.font='600 24px Rubik, sans-serif';c.fillStyle='#d8b0a8';c.fillText('Walk in whenever you like. It won\'t help.',w/2,268);});
  pic(700,300,3.3,1.41,7.6,2.75,FB+.05,0,(c,w,h)=>{c.fillStyle='#c0282e';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.font='italic 900 54px Rubik, sans-serif';c.fillText('KIOSK',w/2,64);c.font='700 32px Rubik, sans-serif';[['Popcorn','£4'],['Fizzy drink','£3'],['Hot chocolate','£3'],['Tub of something','£3']].forEach(([a,b],i)=>{c.textAlign='left';c.fillText(a,60,122+i*46);c.textAlign='right';c.fillText(b,w-60,122+i*46);});});
  /* posters: two by the way in that change with the programme, and one of everything in the foyer */
  const film=FILM.filter(f=>f.kind==='film'),frame=(x,y,z,ry,w,k)=>{const b=new GB(),h=w*430/300;b.at(x,y,z,ry);b.box(-w/2-.07,-h/2-.07,-.03,w/2+.07,h/2+.07,-.005,GOLD,true);const m=new THREE.Mesh(b.build(),new THREE.MeshBasicMaterial({vertexColors:true}));m.material.color.setScalar(.8);inner.add(m);};
  const poster=(f,w,x,y,z,ry)=>{frame(x,y,z,ry,w);const m=pic(300,430,w,w*430/300,x+Math.sin(ry)*.01,y,z+Math.cos(ry)*.01,ry,(c,W,H_)=>filmPoster(c,W,H_,f));m.material.color.setScalar(.92);return m;};
  film.forEach((f,i)=>i<2?poster(f,1.25,FX-.05,2.15,-31.1-i*1.7,-Math.PI/2):poster(f,1.25,-FX+.05,2.55,-30.7-(i-2)*1.75,Math.PI/2));
  CINE.show=[-1,1].map(s=>{const c=document.createElement('canvas');c.width=300;c.height=470;const t=new THREE.CanvasTexture(c);t.anisotropy=8;picMesh(inner,t,1.28,2.0,s*3.9,1.70,z0+.075,0);return{c,t,s};});
  {const c=document.createElement('canvas');c.width=1024;c.height=110;const t=new THREE.CanvasTexture(c);t.anisotropy=8;CINE.board={c,t,m:picMesh(inner,t,8.8,.94,0,3.535,z0+1.165,0).material};}
  /* a cardboard monster to have your picture taken with */
  {const m=pic(340,460,1.6,2.16,-1.2,1.1,-36.5,.12,(c,w,h)=>{c.clearRect(0,0,w,h);c.save();c.scale(1,1);fCone(c,170,440,2.2,{eye:1.2,arm:.4,talk:.8});c.restore();});m.material.transparent=true;m.material.alphaTest=.4;m.material.side=THREE.DoubleSide;solids.push([-1.9,-.5,-36.7,-36.35]);}

  /* ---- the auditorium ---- */
  const A=CINE.aud=new THREE.Group();inner.add(A);A.visible=false;const AX=9,ZB=-37.6,ZF=-55.6,AH=7.9;
  const S_=[];for(const s of[-1,1])for(const z of[-41,-45.5,-50])S_.push([s*8.55,2.9,z,.62]);S_.push([0,7.2,-45,.8],[-7.7,2.6,-38.6,.5]);
  const mat=roomMat({amb:0x3a2c30,lamp:0xffa468,lamps:S_});for(const[a,c]of[['*(1.-uNight)*.95*nl','*0.*nl'],['*(1.-uNight)*.38','*0.'],['8.62-abs(p.x)','9.1-abs(p.x)'],['6.66-abs(p.z)','50.'],['4.2-p.y','8.2-p.y'],['uniform float uNight,uTime;','uniform float uNight,uTime;uniform vec3 uScr;'],['/* corners and undersides','{vec3 d=vec3(clamp(p.x,-4.,4.),4.,-55.2)-p;float r2=dot(d,d);L+=uScr*(.10+.90*clamp(dot(n,d/sqrt(r2)),0.,1.))*11./(5.+r2*.42);}\n   /* corners and undersides']]){if(!mat.fragmentShader.includes(a))console.warn('cinema shader',a);mat.fragmentShader=mat.fragmentShader.replace(a,c);}mat.uniforms.uScr=CLIT.uScr;CINE.mat=mat;
  mk(A,b=>{
    b.st(0);b.quad([-AX,.03,ZB],[-AX,.03,ZF],[AX,.03,ZF],[AX,.03,ZB],0x3a1420);b.quad([-8.7,.03,-37.34],[-8.7,.03,ZB],[-6.8,.03,ZB],[-6.8,.03,-37.34],0x3a1420);
    const W1=0x5a1e28,W2=0x4a1822;for(const s of[-1,1]){b.st(5);b.quad([s*AX,0,s<0?ZB:ZF],[s*AX,0,s<0?ZF:ZB],[s*AX,AH,s<0?ZF:ZB],[s*AX,AH,s<0?ZB:ZF],W1);b.st(0);for(let z=ZB-.6;z>ZF+1;z-=.34){if(Math.abs((z+41)%4.5)<.5)continue;b.tube([s*(AX-.06),.9,z],[s*(AX-.06),AH-.7,z],.17,.15,6,Math.round(z/.34)%2?0x6a1a28:0x561420);}b.st(4);b.box(s<0?-AX:AX-.1,0,ZF,s<0?-AX+.1:AX,.95,ZB,0x2a120e);b.st(0);b.box(s<0?-AX:AX-.13,.95,ZF,s<0?-AX+.13:AX,1.02,ZB,GOLD,true);
      for(const z of[-41,-45.5,-50]){b.st(0);b.box(s<0?-AX:AX-.12,1.02,z-.32,s<0?-AX+.12:AX,AH-.6,z+.32,W2,true);b.st(9);b.tube([s*(AX-.12),2.55,z],[s*(AX-.32),2.62,z],.03,.03,6,GOLD);b.st(6);b.tube([s*(AX-.34),2.62,z],[s*(AX-.34),2.95,z],.05,.15,10,0xffb478);}}
    b.st(5);b.quad([-AX,0,ZB],[AX,0,ZB],[AX,AH,ZB],[-AX,AH,ZB],W1);b.quad([-AX,0,ZF],[AX,0,ZF],[AX,AH,ZF],[-AX,AH,ZF],0x160a0e);b.quad([-AX,AH,ZF],[AX,AH,ZF],[AX,AH,ZB],[-AX,AH,ZB],0x2a1420);b.st(0);for(let z=-40;z>-54;z-=3.4)b.box(-AX,AH-.35,z-.2,AX,AH,z+.2,0x3a1a24,true);
    /* the way out, as seen from in here */
    b.st(0);b.quad([-8.6,0,ZB-.01],[-6.9,0,ZB-.01],[-6.9,2.5,ZB-.01],[-8.6,2.5,ZB-.01],0x2a0a10);for(let k=0;k<5;k++)for(const s of[-1,1])b.tube([-7.75+s*(.42+k*.11),.05,ZB-.1-(k%2)*.05],[-7.75+s*(.42+k*.11),2.5,ZB-.1-(k%2)*.05],.07,.055,7,k%2?RED:0x5a1220);b.st(6);b.box(-8.25,2.62,ZB-.12,-7.25,2.90,ZB-.05,0x1f8a4a,true);
    /* steps, with a light in each, and a wall down either side of the seats */
    for(let k=0;k<CROWS;k++){const y=k*CSTEPH,a=CROW(k)-.7,z1=k===CROWS-1?-41.0:CROW(k)+.7;b.st(0);if(k){b.quad([-6.4,y-CSTEPH,a],[-6.4,y,a],[6.4,y,a],[6.4,y-CSTEPH,a],0x2a0e16);b.st(6);b.box(-.72,y-.05,a-.012,.72,y-.02,a,0xffc070,true);b.st(0);}b.quad([-6.4,y+.03,z1],[6.4,y+.03,z1],[6.4,y+.03,a],[-6.4,y+.03,a],0x3a1420);b.quad([-.75,y+.034,z1],[.75,y+.034,z1],[.75,y+.034,a],[-.75,y+.034,a],0x5a1a26);
      if(k)for(const s of[-1,1]){b.st(4);b.box(s*6.4-.06,0,a,s*6.4+.06,y+.72,z1,0x2a120e);b.st(0);b.box(s*6.4-.09,y+.72,a,s*6.4+.09,y+.77,z1,GOLD,true);}}
    b.solids.push([-6.5,-6.3,CROW(1)-.7,-41],[6.3,6.5,CROW(1)-.7,-41]);
    /* the box at the back, where whoever it is runs the films */
    b.st(5);b.box(-6.4,0,-41,6.4,AH,ZB,0x3a1620);b.solids.push([-6.5,6.5,-41,ZB]);b.st(6);b.box(-.35,5.1,-41.03,.35,5.5,-41.0,0xfff0d0);b.st(0);b.box(1.2,5.0,-41.03,2.4,5.6,-41.0,0x0a0608);
    /* the stage and the frame round the screen, with the curtains drawn back */
    b.st(4);b.box(-AX,0,ZF,AX,.75,ZF+1.4,0x2a120e);b.st(7);b.box(-AX,.75,ZF,AX,.80,ZF+1.5,0x4a2418,true);b.solids.push([-AX,AX,ZF,ZF+1.5]);b.st(0);b.box(-6.1,.8,ZF+.02,6.1,7.5,ZF+.10,0x0a0608,true);for(const s of[-1,1])b.box(s*5.95-.14,.8,ZF+.1,s*5.95+.14,7.55,ZF+.3,GOLD,true);b.box(-6.1,7.35,ZF+.1,6.1,7.62,ZF+.3,GOLD,true);
    for(const s of[-1,1])for(let k=0;k<11;k++){const x=s*(6.2+k*.26);b.tube([x,.8,ZF+.5+(k%2)*.12],[x,AH-.2,ZF+.5+(k%2)*.12],.17,.14,7,k%2?0x9a2234:0x7a1828);}for(let k=0;k<34;k++){const x=-8.8+k*.533;b.tube([x,AH-.95+.16*Math.sin(k*1.1),ZF+.72],[x,AH-.05,ZF+.72],.29,.24,7,k%2?0x9a2234:0x7a1828);}
    /* the seats */
    const seat=(x,y,z)=>{b.st(0);b.box(x-.25,y+.03,z-.05,x+.25,y+.40,z+.18,0x1c0c10);b.box(x-.26,y+.38,z-.24,x+.26,y+.49,z+.22,0x9a2032,true);b.quad([x-.26,y+.46,z+.18],[x+.26,y+.46,z+.18],[x+.25,y+1.02,z+.32],[x-.25,y+1.02,z+.32],0xa8263a);b.quad([x+.26,y+.30,z+.27],[x-.26,y+.30,z+.27],[x-.25,y+1.02,z+.41],[x+.25,y+1.02,z+.41],0x4a1018);b.box(x-.25,y+1.0,z+.31,x+.25,y+1.05,z+.42,0xa8263a);for(const s of[-1,1])b.box(x+s*.285-.03,y+.30,z-.18,x+s*.285+.03,y+.66,z+.30,0x2a120e);};
    for(const q of CSEATS)seat(q.x,q.y,q.z);for(let k=0;k<CROWS;k++)for(const s of[-1,1]){const x0=s*.89,x1=s*5.87;b.solids.push([Math.min(x0,x1),Math.max(x0,x1),CROW(k)-.12,CROW(k)+.5]);}
    for(let k=0;k<20;k++){const q=CSEATS[Math.floor(rn()*CSEATS.length)];b.st(6);b.ball(q.x+(rn()-.5)*.8,q.y+.05,q.z-.6+rn()*.2,.03,0x8a7a50);}},mat);
  solids.push([-AX-.3,-AX+.1,ZF,ZB],[AX-.1,AX+.3,ZF,ZB],[-AX,-8.55,ZB-.05,ZB+.1],[-6.95,AX,ZB-.05,ZB+.1]);
  cineC=document.createElement('canvas');cineC.width=FLW;cineC.height=FLH;cineT=new THREE.CanvasTexture(cineC);cineT.minFilter=THREE.LinearFilter;cineT.generateMipmaps=false;
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(11.4,6.41),new THREE.MeshBasicMaterial({map:cineT}));m.position.set(0,4.1,ZF+.13);A.add(m);CINE.screen=m;
   /* dust in the beam */
   const v=[],i=[],O=[0,5.3,-41.05],Q=[[-5.6,1.0],[5.6,1.0],[5.6,7.2],[-5.6,7.2]];for(let k=0;k<4;k++){const a=Q[k],c=Q[(k+1)%4],n=v.length/3;v.push(...O,a[0],a[1],ZF+.2,c[0],c[1],ZF+.2);i.push(n,n+1,n+2);}const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));bg.setIndex(i);CINE.beam=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.02,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));CINE.beam.renderOrder=4;A.add(CINE.beam);}
  /* the rest of the audience: six people who came in out of the rain */
  {const L=[[2,-1,3,10],[2,-1,4,10],[4,1,2,10.3],[5,1,6,11],[3,1,6,10.3],[6,-1,5,10]].map(([k,s,j,pose])=>{const q=CSEATS.find(q=>q.k===k&&Math.abs(q.x-s*(1.2+j*.62))<.01);q.taken=true;return look(rn,{x:q.x,y:q.y,z:q.z+.02,yaw:0,pose:pose});});
   const pm=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0}),{key:'pplF',vert:PPL_VERT,vertMain:PPL_MAIN,noFlip:true,beam:false,uniforms:CLIT,frag:'varying vec3 vPC,vWN;varying float vAcc;vec3 gIn;uniform vec3 uScr,uDir;uniform float uDim;',color:'{float f=clamp(dot(normalize(vWN),uDir),0.,1.);gIn=vPC*(vec3(1.,.72,.55)*uDim*.55+uScr*(.03+.34*f));diffuseColor.rgb=vPC*.01;}',emissive:'totalEmissiveRadiance+=gIn;'});
   for(const k in BODY){const l=L.filter(p=>p.kind===k);if(!l.length)continue;const m=crowd(BODY[k],pm,l.length);l.forEach((p,i)=>putPerson(m,i,p,p.x,p.y,p.z,p.yaw,0,p.pose));m.count=l.length;A.add(m);}}
  CLIT.uDir.value.set(-r.ox,0,-r.oz);}
const _c=(a,r)=>a[Math.floor(r()*a.length)];

/* ================= taking your seat ================= */
/* sitting: hips on the cushion, knees over the edge, hands in the lap (or round the popcorn) */
function courierSit(c){if(c.lie)return courierLie(c,LIES[c.lie]);c.onFoot=true;c.tm=undefined;const tm=FX.time.value,q=Math.sin(tm*.31+c.seed);courierTrunk(c,.012*q,.50,.10,-.10,.02*q,0);c.boot.forEach((b,i)=>b.rotation.set(0,(i?-1:1)*.14,0,'YXZ'));
  for(const i of[0,1]){const s=i?1:-1;c.an[i].set(s*.125,.105,-.40);c.wr[i].set(s*(c.pop?.115:.13),c.pop?.70:.575,c.pop?-.17:-.22);c.mitt[i].visible=true;const p=c.pole||(c.pole=_V(0,0,0));p.set(s*.8,-.5,.5);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0],ARM[1],p,c.j));}
  courierLegs(c,.10);if(c.head){c.helmet.visible=false;c.face.visible=true;c.head.rotation.set(-.10+.03*Math.sin(tm*.7+c.seed),.05*q,0);c.shut.visible=(tm*.23+c.seed*.37)%1>.968;}}
let _tubG=null;
function popTub(g,on){let m=g.userData.tub;if(!on){if(m)m.visible=false;return;}if(!m){if(!_tubG){const p=new GB(),r=mulberry(5);for(let k=0;k<16;k++){const a=k/16*6.2832,b=(k+1)/16*6.2832;p.quad([Math.cos(b)*.065,0,Math.sin(b)*.065],[Math.cos(a)*.065,0,Math.sin(a)*.065],[Math.cos(a)*.092,.19,Math.sin(a)*.092],[Math.cos(b)*.092,.19,Math.sin(b)*.092],k%2?0xc0282e:0xf4f0e6);}for(let k=0;k<34;k++){const a=k*2.4,q=.082*Math.sqrt(k/34);p.geo(new THREE.SphereGeometry(.018+r()*.008,6,5),C=>C.set(k%3?0xf8e8b8:0xeccf88),new THREE.Matrix4().setPosition(Math.cos(a)*q,.19+.03*(1-k/34),Math.sin(a)*q));}_tubG=p.build();}m=g.userData.tub=new THREE.Mesh(_tubG,courierMat);m.position.set(0,.585,-.235);g.add(m);}m.visible=true;}
const mateSeat=(x,z)=>{for(const m of COOP.mates.values())if(m.s.sit&&Math.hypot(m.s.fx-x,m.s.fz-z)<.42)return true;return false;};
function cineSeat(lx,lz){let b=null,bd=1.2;for(const q of CSEATS){if(q.taken)continue;const d=Math.hypot(q.x-lx,(q.z-.45-lz)*1.1);if(d<bd){const[x,z]=toWorld(CINE.sh,q.x,q.z);if(mateSeat(x,z))continue;bd=d;b=q;}}return b;}
function cineSpot(lx,lz){if(CINE.sit)return'up';if(lz>-37.5)return lx>3.6&&lz<-31.6&&lz>-33.6?'kiosk':'foyer';return cineSeat(lx,lz)?'seat':'film';}
function cinePrompt(s){return s==='kiosk'?'E: Popcorn and drinks':s==='seat'?'E: Take a seat':s==='up'&&CINE.sit.t<9?'E: Stand up  ·  Right click: '+(CINE.zoom?'back to your seat':'closer to the screen'):'';}
function cineUse(s){if(s==='up')return cineUp();if(s==='kiosk')return cineKiosk();if(s!=='seat')return;
  if(P.job&&P.job.at==='hand'){toast('Not with a parcel in your arms');return;}
  const[lx,lz]=toLocal(CINE.sh,FT.x,FT.z),q=cineSeat(lx,lz);if(!q)return;const[x,z]=toWorld(CINE.sh,q.x,q.z);CINE.sit={x,z,y:CINE.sh.y+q.y,yaw:Math.atan2(CINE.sh.ox,CINE.sh.oz),q,t:0};FT.x=x;FT.z=z;FT.y=CINE.sit.y;FT.yaw=CINE.sit.yaw;FT.pitch=.10;sfx('step-wood',.35);}
function cineUp(){const s=CINE.sit;if(!s)return;CINE.sit=null;[FT.x,FT.z]=toWorld(CINE.sh,s.q.x,CROW(s.q.k)-.53);FT.y=s.y;}
function cineKiosk(){const D=(label,sub,cost,fn)=>({label,sub,price:'£'+cost,act:()=>{if(P.cash<cost){toast('Not enough cash');return;}P.cash-=cost;ledger('Cinema: '+label.toLowerCase(),-cost);note('Bank','£'+cost+' · '+label);fn();closeBoard();}});
  openMenu('The Royal Fleapit: kiosk',[D('Popcorn','Salted, sweet, or whatever happened to this one',4,()=>{CINE.pop=true;}),D('Fizzy drink','Large. They only do large',3,()=>{P.warm=Math.max(0,P.warm-3);}),D('Hot chocolate','The best thing in the building',3,()=>{P.warm=100;}),D('Tub of something','Pink. Comes with a wooden spoon',3,()=>{})]);}
/* couriers in the dark are lit by the film and nothing else: twins of their materials, swapped in and out as at the club */
const _cinT=new Map();
function cineTwin(m){let t=_cinT.get(m);if(t)return t;t=m.clone();const was=m.onBeforeCompile,key=m.customProgramCacheKey();t.customProgramCacheKey=()=>'cine'+key;
  t.onBeforeCompile=(sh,g)=>{was.call(m,sh,g);Object.assign(sh.uniforms,CLIT);sh.fragmentShader='uniform vec3 uScr,uDir;uniform float uDim;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
    {vec3 cn=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz);gl_FragColor.rgb=diffuseColor.rgb*(vec3(1.,.72,.55)*uDim*(.45+.2*cn.y)+uScr*(.04+.40*clamp(dot(cn,uDir),0.,1.)));}`);};
  t.userData={cineOf:m};_cinT.set(m,t);return t;}
function cineLit(g,on){if(!on&&!g.userData.cine)return;g.userData.cine=on;g.traverse(o=>{const m=o.isMesh&&o.material;if(!m||!m.isMeshPhongMaterial||m.transparent)return;if(on){if(!m.userData.cineOf)o.material=cineTwin(m);}else if(m.userData.cineOf)o.material=m.userData.cineOf;});}

/* ================= every frame, after the camera's been put where you're looking from ================= */
let _cineAt=0;const _cineV=new THREE.Vector3();
function updateCinema(dt,live){
  const sh=CINE.sh||(CINE.sh=MALLS[0]||null);if(!sh||!sh.room.done)return;const T=TT(),x=bodyX(),z=bodyZ(),[lx,lz]=toLocal(sh,x,z),here=P.inside===sh&&P.foot,deep=here&&lz<-37.5;
  if(CINE.sit&&!CINE.sit.chair){CINE.sit.t+=dt;if(!here||live&&CINE.sit.t>.3&&!LT.on&&!(phoneOpen&&snek.on)&&(keys['w']||keys['a']||keys['s']||keys['d']||keys['arrowup']||keys['arrowdown']||keys['arrowleft']||keys['arrowright']||keys[' '])){if(here)cineUp();else CINE.sit=null;}}
  CINE.on=deep;if(!deep)CINE.zoom=false;CINE.board.m.color.setScalar(1-.42*FX.night.value);cineSound(deep,T);if(!deep&&CINE.pop&&P.inside!==sh)CINE.pop=false;
  const p=filmAt(T);CINE.p=p;
  /* what it says outside */
  if(Math.hypot(sh.x-x,sh.z-z)<120&&CINE.now!==p.i+'/'+p.round){CINE.now=p.i+'/'+p.round;const f=p.f.kind==='film'?p.f:null,g=CINE.board.c.getContext('2d');g.fillStyle='#fff6dc';g.fillRect(0,0,1024,110);fk.tx(g,f?'NOW SHOWING: '+f.title.toUpperCase():'NEXT: '+p.next.title.toUpperCase(),512,38,46,'#1a1012',{st:'900',max:980});fk.tx(g,f?'Next: '+p.next.title:'Now: adverts. Take your time',512,85,28,'#a02a2a',{st:'700',max:980});CINE.board.t.needsUpdate=true;
    for(const q of CINE.show){const c=q.c.getContext('2d'),w=q.s<0?f||p.next:f?p.next:FILM.filter(o=>o.kind==='film')[(FILM.filter(o=>o.kind==='film').indexOf(p.next)+1)%FILM.filter(o=>o.kind==='film').length];c.fillStyle='#1a0a0e';c.fillRect(0,0,300,470);fk.tx(c,q.s<0?(f?'NOW SHOWING':'STARTING SOON'):f?'COMING NEXT':'AFTER THAT',150,21,24,'#ffd98a',{st:'900'});c.save();c.translate(0,40);c.beginPath();c.rect(0,0,300,430);c.clip();filmPoster(c,300,430,w);c.restore();q.t.needsUpdate=true;}}
  /* you and your mate, seated and lit */
  if(MYSELF){const w=MYSELF.walk;w.sit=!!CINE.sit;w.lie=CINE.sit&&CINE.sit.lie||0;w.pop=CINE.pop;popTub(w.g,!!CINE.sit&&CINE.pop);if(CINE.sit){const s=CINE.sit;w.g.position.set(s.x,s.y+.01,s.z);w.g.rotation.y=s.yaw;courierSit(w);}cineLit(w.g,deep);}
  for(const m of COOP.mates.values()){const q=m.s.foot&&m.s.inside?toLocal(sh,m.fx,m.fz):null,d=!!q&&Math.abs(q[0])<9.3&&q[1]<-37.5&&q[1]>-56;m.walk.pop=m.s.pop;popTub(m.walk.g,m.s.sit&&m.s.pop);cineLit(m.walk.g,d);}
  const seen=here&&(deep||lz<-29.6);if(CINE.aud.visible!==seen||CINE.deep!==(deep&&lz<-39.5)){CINE.aud.visible=seen;CINE.deep=deep&&lz<-39.5;for(const o of sh.inner.children)if(o!==CINE.aud)o.visible=!CINE.deep;}
  if(!seen)return;
  if(CINE.sit&&!CINE.sit.chair){const s=CINE.sit;rig.position.set(s.x-Math.sin(s.yaw)*.10,s.y+1.17,s.z-Math.cos(s.yaw)*.10);}
  /* right click: the screen fills your view, and stays there till you right click again */
  CINE.zk=lerp(CINE.zk||0,CINE.zoom?1:0,Math.min(1,(dt||.016)*6));if(CINE.zk>.004){const k=CINE.zk*CINE.zk*(3-2*CINE.zk),p=CINE.screen.getWorldPosition(_cineV),D=10,yw=Math.atan2(sh.ox,sh.oz);let a=(yw-FT.yaw)%6.28319;if(a>Math.PI)a-=6.28319;if(a<-Math.PI)a+=6.28319;
    rig.position.x=lerp(rig.position.x,p.x+sh.ox*D,k);rig.position.z=lerp(rig.position.z,p.z+sh.oz*D,k);rig.position.y=lerp(rig.position.y,p.y,k);rig.rotation.y=FT.yaw+a*k;head.rotation.x=lerp(FT.pitch,0,k);
    camera.fov=lerp(camera.fov,2*Math.atan(Math.max(3.36,5.85/camera.aspect)/D)*180/Math.PI,k);camera.updateProjectionMatrix();}
  /* the picture, 24 times a second, and the light it throws */
  const n=Math.floor(T*24);if(n!==_cineAt){_cineAt=n;filmDraw(cineC.getContext('2d'),p.f,p.t);cineT.needsUpdate=true;}
  const g=_gc.set(p.f.glow(p.t)),e=Math.min(1,p.t/.8,(p.f.dur-p.t)/.8),k=Math.min(1,(dt||.016)*7);CLIT.uScr.value.lerp(g.multiplyScalar(Math.max(.05,e)),k);CINE.house=lerp(CINE.house,p.f.house?1:0,k*.12);CLIT.uDim.value=.15+.55*CINE.house;
  CINE.mat.uniforms.uLC.value.setRGB(1,.62,.38).multiplyScalar(.26+.7*CINE.house);CINE.mat.uniforms.uAmb.value.setRGB(.13,.095,.115).multiplyScalar(1+3*CINE.house);CINE.beam.material.color.copy(CLIT.uScr.value);}
