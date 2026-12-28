/* ---------- The Velvet Gasket: a nightclub in Aldbury ----------
   Loaded before buildings.js, which calls furnishClub(). Everything keeps time with CLUB.beat (beats since the
   clock began), which comes from the clock both riders share, so two people hear and see the same beat.
   CLUB.dance is the move you're doing: 0 none, 1 to 8 as in MOVES. */
const CLUB={sh:null,beat:0,party:0,level:0,energy:1,dance:0,third:false,yaw:0,me:null,snd:null,pals:0,dyn:null,calm:false};
const MOVES=['','Two-step','Hands up','The throttle','Disco point','Running man','The robot','The twist','Big box, little box'];
{const q=matchMedia('(prefers-reduced-motion:reduce)');CLUB.calm=q.matches;if(q.addEventListener)q.addEventListener('change',()=>CLUB.calm=q.matches);}
/* the dance floor in the room's own space: middle, half sizes, tiles of 60 cm */
const DFLOOR={x:0,z:-.6,hw:3.3,hd:2.7};
/* how much of a night it is: 0 by day with the cleaning lights on, 1 from about eight until three */
const clubParty=h=>{const t=h<12?h+24:h;return smooth(19.6,20.1,t)*(1-smooth(26.8,27.2,t));};
const clubLevel=h=>{const t=h<12?h+24:h;return pkLin(t,[[19.6,0],[20,.5],[21.8,1],[26.3,1],[27.1,0]]);};

/* ================= the music =================
   Written here and played by Web Audio as it goes along: six tunes of 64 bars each, one after another without a gap, at
   122 beats a minute. clubStep() plays one sixteenth, given its number since the clock began, so whoever asks for the same
   step gets the same music. FORM says what's playing in each 8 bars:
   k kick, h hats, o open hat, c clap, p congas, b bass, C chord stabs, P held chords, l lead, a arpeggio, r a build, v chords opening up */
const CSTEP=15/122,CTUNE=1024;
const CFORM=['hkp|khobp|khocbC|CPrv|khocbCla|khocbClp|bPlhp|khocbp','khP|khobp|khocbCp|khocbCl|PLlr|khocbCap|khocbCla|khbp','hpP|kbPh|khocbP|khocbPl|aPrv|khocbCla|khobCl|khpP'].map(s=>s.split('|'));
/* ch: a bass note and a chord for each of four bars. bass: [step, semitones up, length]. stab: [step, length]. lead: [step in four bars, note, length] */
const CTUNES=[
 {name:'Wet Tarmac',form:0,sw:.10,ch:[[33,[57,60,64,67,71]],[29,[57,60,64,65]],[38,[57,60,62,65]],[28,[55,59,62,64]]],
  bass:[[2,0,1.6],[3,0,.8],[6,12,1.2],[8,0,1.6],[11,7,.9],[14,10,1.5]],stab:[[0,1.2],[3,1],[6,2],[11,1],[14,1.4]],hat:[.5,.2,.8,.3],conga:[3,6,11,14],bs:0,cs:0,ls:0,cf:2600,hue:0,
  lead:[[2,76,2],[5,79,1],[6,76,2],[10,74,2],[13,72,3],[18,72,2],[21,76,1],[22,72,2],[26,69,4],[34,74,2],[37,77,1],[38,74,2],[42,72,2],[45,69,3],[50,71,2],[53,74,1],[54,76,6]]},
 {name:'Second Gear',form:1,sw:.04,ch:[[37,[56,59,61,64]],[30,[57,61,64,66]],[35,[57,59,63,66]],[28,[56,59,63,64]]],
  bass:[[0,0,1.5],[2,12,1.2],[4,0,1.5],[6,12,1.2],[8,0,1.5],[10,12,1.2],[12,7,1.3],[13,10,.8],[14,12,1.4]],stab:[[2,1],[5,1],[7,1.6],[10,1],[13,1],[15,.8]],hat:[.7,.35,.55,.35],conga:[2,5,7,10,13],bs:1,cs:1,ls:1,cf:3200,hue:1,
  lead:[[0,80,3],[4,76,2],[6,78,2],[11,75,1],[12,76,3],[16,81,3],[20,78,2],[22,76,2],[27,73,4],[32,78,3],[36,75,2],[38,73,2],[43,71,4],[48,71,2],[51,75,2],[54,76,2],[57,78,2],[60,80,3]]},
 {name:'Last Ferry Home',form:2,sw:.14,ch:[[38,[60,64,65,69]],[31,[59,62,65,69]],[38,[60,62,65,69]],[36,[59,62,64,67]]],
  bass:[[0,0,3],[3,0,1],[7,12,1],[10,7,2.4],[14,0,1.6]],stab:[[3,2.4],[10,3]],hat:[.35,.2,.7,.25],conga:[3,7,10,15],bs:2,cs:2,ls:2,cf:1900,hue:2,
  lead:[[0,69,6],[8,72,4],[14,74,8],[30,72,2],[32,77,6],[40,76,4],[46,74,8],[56,71,3],[60,67,4]]},
 {name:'Amber Gambler',form:0,sw:.12,ch:[[31,[59,62,65,67]],[36,[58,62,64,67]],[29,[57,60,64,65]],[38,[60,62,67,69]]],
  bass:[[0,0,1.6],[3,12,.8],[4,10,.8],[6,0,1.4],[9,0,.8],[10,3,.8],[11,4,1.2],[14,7,1.4]],stab:[[1,.8],[4,1],[6,.8],[9,.8],[12,1],[15,.8]],hat:[.55,.3,.8,.4],conga:[0,3,6,8,11,13],bs:1,cs:3,ls:0,cf:3000,hue:3,
  lead:[[0,74,1],[2,74,1],[5,77,2],[8,79,2],[13,77,1],[14,74,2],[18,76,2],[21,74,1],[23,72,2],[26,70,1],[27,72,3],[32,72,1],[34,72,1],[37,76,2],[40,77,2],[45,76,1],[46,72,2],[50,69,2],[53,72,1],[55,74,5]]},
 {name:'Cat\'s Eyes',form:2,sw:.02,ch:[[28,[55,59,62,64]],[28,[55,59,62,66]],[36,[55,59,60,64]],[38,[54,57,62,64]]],
  bass:[[0,0,.8],[2,0,.8],[3,12,.8],[5,0,.8],[6,3,.8],[8,0,.8],[10,12,.8],[11,0,.8],[13,7,.8],[14,10,.8]],stab:[[0,1.5],[7,1],[10,2]],hat:[.6,.4,.6,.4],conga:[4,7,12,15],bs:3,cs:2,ls:3,cf:2200,hue:4,
  lead:[[0,71,1],[3,76,1],[6,79,2],[11,78,1],[14,76,2],[19,71,1],[22,74,2],[27,76,3],[32,72,1],[35,76,1],[38,79,2],[43,83,1],[46,79,2],[50,78,2],[54,74,2],[58,69,2],[61,71,3]]},
 {name:'Long Way Round',form:1,sw:.08,ch:[[29,[57,60,64,67]],[31,[55,59,62,67]],[33,[57,60,64,67]],[28,[55,59,62,64]]],
  bass:[[0,0,2],[3,0,1],[6,12,1.4],[8,0,2],[11,0,1],[13,7,1],[14,12,1.4]],stab:[[0,1.6],[3,1.6],[6,1.6],[9,1],[11,1.6],[14,1.4]],hat:[.5,.25,.8,.35],conga:[2,6,9,14],bs:0,cs:4,ls:1,cf:4200,hue:5,
  lead:[[0,79,2],[3,76,1],[4,72,2],[7,76,3],[12,77,2],[14,76,2],[16,74,4],[22,71,2],[24,74,3],[28,79,3],[32,76,2],[35,72,1],[36,69,2],[39,72,3],[44,74,2],[46,76,2],[48,71,4],[54,74,2],[56,76,6]]}];
/* w waveform, d detune in cents, cut and env the filter in Hz, q its ring, a attack, fd filter fall, dec fall to sus, rel release, g loudness */
const CBASS=[{w:['sawtooth','square'],d:[0,-1200],cut:240,env:900,q:3,a:.004,fd:.07,dec:.16,sus:.6,rel:.03,g:.26},{w:['sawtooth','triangle'],d:[0,0],cut:420,env:1500,q:2,a:.003,fd:.05,dec:.12,sus:.55,rel:.025,g:.28},
  {w:['triangle','sine'],d:[0,0],cut:500,env:300,q:.7,a:.008,fd:.1,dec:.3,sus:.8,rel:.05,g:.30},{w:['sawtooth','square'],d:[0,-1200],cut:260,env:1700,q:9,a:.003,fd:.06,dec:.12,sus:.4,rel:.02,g:.20}];
const CCHORD=[{w:['sawtooth','triangle'],d:[-7,7],cut:700,env:2600,q:1.2,a:.004,fd:.09,dec:.14,sus:.35,rel:.07,g:.124},{w:['sawtooth','sawtooth'],d:[-9,9],cut:1500,env:2200,q:.8,a:.012,fd:.12,dec:.2,sus:.5,rel:.08,g:.100},
  {w:['triangle','sawtooth'],d:[0,6],cut:500,env:1500,q:2,a:.005,fd:.16,dec:.25,sus:.4,rel:.14,g:.150},{w:['square','sawtooth'],d:[0,5],cut:900,env:3200,q:4,a:.002,fd:.035,dec:.07,sus:.2,rel:.03,g:.110},{w:['triangle','square'],d:[0,1202],cut:1100,env:3600,q:.6,a:.003,fd:.12,dec:.3,sus:.3,rel:.10,g:.150}];
const CPAD={w:['sawtooth','sawtooth'],d:[-11,11],cut:900,env:0,q:.6,a:.35,fd:.5,dec:1,sus:.9,rel:.25,g:.083};
const CLEAD=[{w:['sawtooth','square'],d:[-5,5],cut:1300,env:2600,q:2.5,a:.006,fd:.10,dec:.2,sus:.55,rel:.06,g:.162},{w:['sawtooth','sawtooth'],d:[-8,8],cut:1900,env:1800,q:1,a:.015,fd:.2,dec:.3,sus:.7,rel:.09,g:.142},
  {w:['sine','sine'],d:[0,1900],cut:5000,env:0,q:.5,a:.004,fd:.2,dec:.28,sus:.25,rel:.22,g:.247},{w:['square','triangle'],d:[0,1200],cut:1000,env:3000,q:5,a:.003,fd:.07,dec:.12,sus:.3,rel:.05,g:.142}];
const CARP={w:['triangle','square'],d:[0,4],cut:1200,env:2000,q:2,a:.003,fd:.05,dec:.08,sus:.15,rel:.05,g:.105};
/* which tune is on: all six before any comes round again, and in a different order after */
const clubTune=n=>{const k=Math.floor(n/CTUNE);return CTUNES[(((k*5+Math.floor(k/6))%6)+6)%6];};
const clubPlaying=n=>{const T=clubTune(n),s=((n%CTUNE)+CTUNE)%CTUNE,bar=s>>4;return{T,s,bar,L:CFORM[T.form][bar>>3],next:CFORM[T.form][(bar>>3)+1]||'k'};};
let _cbuf=null;
/* drums, made once as short recordings */
function clubDrums(sr){
  if(_cbuf&&_cbuf.sr===sr)return _cbuf;const r=mulberry(1220),N=()=>r()*2-1,B={sr};
  const mk=(name,len,f)=>{const n=Math.ceil(len*sr),b=new AudioBuffer({length:n,sampleRate:sr,numberOfChannels:1}),d=b.getChannelData(0);let hp=0,px=0;const H=(x,k)=>{hp=k*(hp+x-px);px=x;return hp;};for(let i=0;i<n;i++)d[i]=f(i/sr,H)*Math.min(1,(n-i)/(sr*.004));B[name]=b;};
  let ph=0;mk('kick',.34,t=>{ph+=(47+120*Math.exp(-t*34)+260*Math.exp(-t*160))/sr*6.28318;return Math.tanh(1.5*Math.sin(ph)*Math.exp(-t*9.5)*Math.min(1,t*900))*.95+N()*.12*Math.exp(-t*420);});
  mk('clap',.26,(t,H)=>{const e=(t<.011?Math.exp(-t*220):t<.022?Math.exp(-(t-.011)*220):t<.031?Math.exp(-(t-.022)*200):Math.exp(-(t-.031)*23));let v=H(N(),.80);return v*e*.62;});
  mk('hat',.07,(t,H)=>H(N(),.42)*Math.exp(-t*75)*.62);mk('open',.26,(t,H)=>H(N(),.45)*Math.exp(-t*13)*.5);
  let ps=0;mk('snare',.18,(t,H)=>{ps+=(185+90*Math.exp(-t*60))/sr*6.28318;return Math.sin(ps)*.4*Math.exp(-t*28)+H(N(),.7)*.45*Math.exp(-t*22);});
  let pc=0;mk('conga',.22,t=>{pc+=(232+60*Math.exp(-t*50))/sr*6.28318;return Math.sin(pc)*Math.exp(-t*17)*.7*Math.min(1,t*700);});
  mk('crash',1.7,(t,H)=>H(N(),.6)*Math.exp(-t*2.6)*.4);mk('noise',2.2,()=>N()*.5);
  {const n=Math.ceil(1.1*sr),b=new AudioBuffer({length:n,sampleRate:sr,numberOfChannels:2});for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/sr;lp+=(N()-lp)*(.5*Math.exp(-t*1.8)+.06);d[i]=lp*Math.exp(-t*4.6)*Math.min(1,t*300);}}B.room=b;}
  return _cbuf=B;}
/* the desk: drums straight through; bass, chords and lead dip a little under each kick; an echo and a room on the last two */
function clubDesk(ac,dest){
  const G=v=>{const g=ac.createGain();g.gain.value=v;return g;},F=(t,f,q)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;if(q)b.Q.value=q;return b;};
  const R={ac,B:clubDrums(ac.sampleRate),live:new Set(),out:G(1),drum:G(.82),duck:G(1),ch:F('lowpass',3000,.7),lead:G(1),send:G(1)};
  const cp=ac.createDynamicsCompressor();cp.threshold.value=-13;cp.knee.value=10;cp.ratio.value=3.5;cp.attack.value=.006;cp.release.value=.16;
  const mix=G(.62);R.drum.connect(mix);R.ch.connect(R.duck);R.lead.connect(R.duck);R.duck.connect(mix);mix.connect(cp);cp.connect(R.out);R.out.connect(dest);
  const s1=G(.30),s2=G(.42);R.ch.connect(s1);R.lead.connect(s2);s1.connect(R.send);s2.connect(R.send);
  const dl=ac.createDelay(1),fb=G(.36),df=F('lowpass',2600),dg=G(.42);dl.delayTime.value=CSTEP*3;R.send.connect(dl);dl.connect(df);df.connect(fb);fb.connect(dl);df.connect(dg);dg.connect(mix);
  const cv=ac.createConvolver();cv.buffer=R.B.room;const cg=G(.55);R.send.connect(cv);cv.connect(cg);cg.connect(mix);
  R.stop=()=>{for(const o of R.live)try{o.onended=null;o.stop();o.disconnect();}catch(_){}R.live.clear();for(const n of[R.out,R.drum,R.duck,R.ch,R.lead,R.send,cp,mix,s1,s2,dl,fb,df,dg,cv,cg])try{n.disconnect();}catch(_){}};
  return R;}
function clubHit(R,name,t,v,rate,dest){const s=R.ac.createBufferSource(),g=R.ac.createGain();s.buffer=R.B[name];if(rate)s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(dest||R.drum);R.live.add(s);s.onended=()=>{g.disconnect();R.live.delete(s);};s.start(t);return g;}
function clubNote(R,V,bus,t,notes,len,vel,cut){
  const ac=R.ac,f=ac.createBiquadFilter(),g=ac.createGain(),c=cut||V.cut,end=t+len+V.rel*6;f.type='lowpass';f.Q.value=V.q;f.frequency.setValueAtTime(Math.min(16000,c+V.env*vel),t);f.frequency.setTargetAtTime(c,t+V.a,V.fd);
  const p=V.g*vel;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+V.a);g.gain.setTargetAtTime(p*V.sus,t+V.a,V.dec);g.gain.setTargetAtTime(0,t+Math.max(len,V.a+.01),V.rel);f.connect(g);g.connect(bus);let last=null;
  for(const m of notes)for(let i=0;i<V.w.length;i++){const o=ac.createOscillator();o.type=V.w[i];o.frequency.value=440*Math.pow(2,(m-69)/12);o.detune.value=V.d[i];o.connect(f);R.live.add(o);o.onended=()=>R.live.delete(o);o.start(t);o.stop(end);last=o;}
  if(last)last.onended=()=>{R.live.delete(last);f.disconnect();g.disconnect();};}
function clubStep(R,n,t){
  const{T,s,bar,L,next}=clubPlaying(n),st=s&15,has=c=>L.includes(c),b8=bar&7,last=b8===7,build=has('r'),S=CSTEP,[root,chord]=T.ch[bar&3];if(st&1)t+=T.sw*S;
  /* drums */
  if(has('k')&&!(st&3)&&!(last&&st===12&&next.includes('k'))){clubHit(R,'kick',t,.86);const d=R.duck.gain;d.setTargetAtTime(.38,t,.008);d.setTargetAtTime(1,t+.07,.075);}
  if(has('h')){const v=T.hat[st&3];clubHit(R,'hat',t,v*(.80+.10*((n*7)%3)),.94+.03*(st%5));}
  if(has('o')&&(st&3)===2)clubHit(R,'open',t,.62);
  if(has('c')&&(st&7)===4)clubHit(R,'clap',t,.80);
  if(has('p')&&T.conga.includes(st))clubHit(R,'conga',t,st%3?.32:.42,[1,1.33,.84][(st+bar)%3]);
  if(st===0&&b8===0&&has('k'))clubHit(R,'crash',t,.30);
  if(last&&!build&&has('c')&&(st===10||st>=13))clubHit(R,'snare',t,.22+.05*(st-10),st&1?1.12:1);
  if(build){
    if(b8>=4&&!(last&&st>=14)){const e=b8<6?4:b8===6?2:1;if(st%e===0)clubHit(R,'snare',t,.14+.34*((bar&7)*16+st-64)/64,1+.25*((b8*16+st-64)/64));}
    if(st===0){const ns=R.ac.createBufferSource(),f=R.ac.createBiquadFilter(),g=R.ac.createGain(),e=t+16*S,F=k=>300*Math.pow(2,k*4.4),A=k=>.015+.11*k*k;ns.buffer=R.B.noise;f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(F(b8/8),t);f.frequency.exponentialRampToValueAtTime(F((b8+1)/8),e);
      g.gain.setValueAtTime(A(b8/8),t);g.gain.linearRampToValueAtTime(A((b8+1)/8),e-.02);g.gain.linearRampToValueAtTime(0,e);ns.connect(f);f.connect(g);g.connect(R.drum);R.live.add(ns);ns.onended=()=>{f.disconnect();g.disconnect();R.live.delete(ns);};ns.start(t);ns.stop(e+.01);}}
  /* chords open up through a build, and close down again as a tune goes out */
  if(st===0)R.ch.frequency.setTargetAtTime(has('v')?lerp(500,7000,Math.pow((b8+1)/8,2)):bar>=56?lerp(T.cf,600,(bar-55)/8):T.cf*(1+.25*Math.sin(bar*.7)),t,.6);
  if(has('b'))for(const[a,up,len]of T.bass)if(a===st){const V=CBASS[T.bs];clubNote(R,V,R.duck,t,[root+up],len*S,st===0?1:.88,V.cut*(T.bs===3?1+1.6*(.5+.5*Math.sin(bar*.39)):1));}
  if(has('C'))for(const[a,len]of T.stab)if(a===st)clubNote(R,CCHORD[T.cs],R.ch,t,chord,len*S,a%4?.85:1);
  if(has('P')&&st===0)clubNote(R,CPAD,R.ch,t,chord,15*S,build?1.25:1);
  /* the tune, with the second time round ending higher */
  if(has('l')){const q=s&63,alt=b8>=4;for(const[a,m,len]of T.lead)if(a===q)clubNote(R,CLEAD[T.ls],R.lead,t,[alt&&q>=48&&m<76?m+12:m],len*S*.9,q%4?.85:1);}
  if(has('a')&&(st%3===0||st%4===2)){const k=(st*5+bar)%chord.length;clubNote(R,CARP,R.lead,t,[chord[k]+12+(st>8?12:0)],S*.8,.9);}
}
/* ---- playing it ----
   pos is where the music has got to, in seconds since the clock began. Riding alone it simply runs on. With a mate about it's bent
   towards the shared clock, by no more than 3%, and if it's miles out it skips to the right bar at the end of the one it's in. */
function clubSound(dt,live,d,inside){
  let q=CLUB.snd;const far=d>75&&!inside,ac=audio&&audio.ac;
  if(!ac||far||paused||!started){if(q){q.idle=(q.idle||0)+(dt||.016);q.in.gain.setTargetAtTime(0,q.R.ac.currentTime,.05);q.og.gain.setTargetAtTime(0,q.R.ac.currentTime,.05);q.at=0;if(q.idle>.6){q.R.stop();for(const n of q.all)try{n.disconnect();}catch(_){}CLUB.snd=null;}}return;}
  if(ac.state!=='running'&&!q)return;
  const now=ac.currentTime,want=TT();
  if(!q){const inn=ac.createGain(),fi=ac.createBiquadFilter(),f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),og=ac.createGain(),pan=makePanner(),bus=ac.createGain();inn.gain.value=og.gain.value=0;fi.type=f1.type=f2.type='lowpass';fi.frequency.value=16000;f1.frequency.value=f2.frequency.value=200;
    q=CLUB.snd={R:clubDesk(ac,bus),in:inn,fi,f1,f2,og,pan,all:[bus,inn,fi,f1,f2,og,pan],at:0};bus.connect(fi);fi.connect(inn);inn.connect(audio.master);bus.connect(f1);f1.connect(f2);f2.connect(og);og.connect(pan);pan.connect(audio.master);const s=CLUB.sh;setPos(pan,s.fx-s.ox*1.2,s.y+1.7,s.fz-s.oz*1.2);}
  q.idle=0;
  const own=djMix(q,now);   /* somebody's doing a set: dj.js plays the records */
  /* the next step to play, and when. After a pause, or a hitch longer than what was lined up, start again from the clock */
  if(!q.at||q.at<now-.25){q.n=Math.ceil(want/CSTEP+.3);q.at=now+.03+Math.max(0,q.n*CSTEP-want);q.rate=1;q.err=0;}
  const pos=q.n*CSTEP-(q.at-now)*q.rate,mate=mateNear(bodyX(),bodyZ(),110);q.err+=((want-pos)-q.err)*Math.min(1,(dt||.016)*3);
  q.rate=mate?1+clamp(q.err*.25,-.03,.03):1;
  for(let k=0;k<8&&!own&&q.at<now+.32;k++){
    if((q.n&15)===0&&Math.abs(want-pos)>(mate?1.1:12)){q.n+=Math.round((want-pos)/(16*CSTEP))*16;q.err=0;q.at=Math.max(q.at,now+.01);clubStep(q.R,q.n,q.at);q.n++;q.at+=CSTEP/q.rate;break;}
    clubStep(q.R,q.n,Math.max(q.at,now+.002));q.n++;q.at+=CSTEP/q.rate;}
  /* full inside, loudest on the floor; thumping through the wall outside */
  const p=CLUB.party,vol=VOL.radio*lerp(.26,1,p),[lx,lz]=toLocal(CLUB.sh,bodyX(),bodyZ()),fd=Math.hypot(Math.max(0,Math.abs(lx)-3.3),Math.max(0,Math.abs(lz+.6)-2.7));
  q.in.gain.setTargetAtTime(inside?vol*lerp(1.05,.66,clamp(fd/5,0,1)):0,now,.12);q.fi.frequency.setTargetAtTime(lerp(2600,16000,p),now,.3);
  const w=clamp((d-1)/26,0,1);q.og.gain.setTargetAtTime(inside?0:vol*.75*(1-smooth(35,72,d)),now,.15);for(const f of[q.f1,q.f2])f.frequency.setTargetAtTime(lerp(620,170,Math.sqrt(w)),now,.12);
  CLUB.heard=own?djClock():pos-(ac.outputLatency||0);
}
/* what to leave of the bike's radio: nothing in the club, less at the door */
function clubHush(){if(!CLUB.sh||!CLUB.snd)return 1;if(P.inside===CLUB.sh)return 0;return lerp(.25,1,smooth(4,32,Math.hypot(CLUB.sh.fx-bodyX(),CLUB.sh.fz-bodyZ())));}

/* ================= the room ================= */
/* values the club's own materials share. uFC is the colour coming off the floor just now; uBO and uBT are where the beams come from and point */
const CFX={uBeat:{value:0},uParty:{value:0},uPulse:{value:1},uSpin:{value:0},uFC:{value:new THREE.Color(.6,.2,.6)},uP:{value:[0,1,2,3].map(()=>new THREE.Color())},uBO:{value:[[-3.2,-2.9],[3.2,-2.9],[-3.2,1.7],[3.2,1.7]].map(q=>new THREE.Vector3(q[0],3.86,q[1]))},uBT:{value:[0,1,2,3].map(()=>new THREE.Vector3())}};
const CLUBPAL=[[0xff2f8f,0x3a6bff,0xffa02e,0x8a3cff],[0xffb02e,0xff3d5a,0x27c2b8,0xff6fc0],[0x2f7bff,0x20d0c8,0x7a4bff,0xd8e4ff],[0xffa51f,0x4fd05a,0xff5a2e,0x2f9bff],[0x27e08a,0x2f5bff,0xc23cff,0x20c8ff],[0xff5fa8,0xffc83a,0x4aa8ff,0xff7a3a]].map(l=>l.map(c=>new THREE.Color(c)));
const CGLSL=`uniform float uBeat,uParty,uPulse,uSpin;uniform vec3 uFC,uP[4],uBO[4],uBT[4];`;
/* the room's shader is everybody's: this adds the coloured lights, the mirror ball's specks, and turns the ceiling strips off at night */
function clubRoomMat(m){m.uniforms.uNight={value:1};Object.assign(m.uniforms,CFX);
  m.fragmentShader=(CGLSL+m.fragmentShader).replace('if(glow>.5){','if(glow>.5)c*=p.y>4.05?1.-.96*uParty:mix(.45,1.,uParty);if(glow>.5){')
   .replace('vec3 o=c*L*ao;',`if(uParty>.01){vec3 A=vec3(0.);
     for(int k=0;k<4;k++){vec3 ax=normalize(uBT[k]-uBO[k]),d=p-uBO[k];float al=dot(d,ax),q=length(d-ax*al)/(.10+.13*max(al,0.));A+=uP[k]*smoothstep(1.25,.45,q)*step(0.,al)*(.35+.65*clamp(-dot(n,ax),0.,1.))*1.5;}
     {vec2 q=max(abs(p.xz-vec2(0.,-.6))-vec2(3.3,2.7),0.);A+=uFC*(.16+.75*exp(-length(vec3(q.x,p.y*.8,q.y))*.75))*(1.-.45*max(n.y,0.));}
     {vec3 d=p-vec3(0.,3.3,-.6);float R=length(d),el=asin(clamp(d.y/R,-1.,1.))*9.55,row=floor(el),N=floor(26.*cos((row+.5)/9.55))+3.,az=(atan(d.x,d.z)/6.28318+uSpin)*N,c0=floor(az);vec2 q=vec2(fract(az),fract(el))-.5;float id=mod(c0,N),h=h21(vec2(id,row+40.));q+=(vec2(h,h21(vec2(row+9.,id)))-.5)*.4;q.y*=1.3;A+=vec3(1.,.95,.88)*smoothstep(.17,.07,length(q))*step(.35,h)*(.4+.6*h)*clamp(-dot(n,d/R)+.25,0.,1.)*.85;}
     L+=A*uParty;}
   vec3 o=c*L*ao;`);}
/* the crowd: the townspeople's bodies with some dancing of their own (poses 20 and up), lit by the club */
const CLUB_POSE=`uniform float uBeat;
void cpose(inout vec3 p,inout vec3 n){if(iMisc.w<19.5){pose(p,n);return;}
  float l=aP.x,k=floor(iMisc.w-19.5),E=iMisc.z,f=iMisc.y,bb=uBeat+sin(f*5.)*.05,o=aP.z,y0=p.y,b=iVar.w;
  if(o>.5){bool on=o<9.5?abs(iVar.x-o)<.55:o<10.5?iVar.x>.5:o<19.5?abs(iVar.y-o+10.)<.5:o<39.5?bit(o-20.)>.5:false;if(abs(o-25.)<.1)on=false;if(!on){p=vec3(0.,1.2,0.);return;}}
  float q=sin(3.14159*bb+(fract(f)>.5?3.14159:0.)),D=.5+.5*cos(6.28318*bb),th=E*(.12+.20*D),qs=sin(1.5708*bb+f),tw=0.,ln=.05,sway=.05,lk=.30;
  if(k<.5){tw=.18*q;sway=.08;}else if(k<1.5){lk=.12;sway=.05;}else if(k<2.5){tw=-.25*qs;lk=.15;sway=.07;}else if(k<3.5){lk=.62;tw=.22*q;ln=.12;}else if(k<4.5){lk=.05;sway=.04;}else if(k<5.5){tw=.45*q;lk=.08;sway=.02;}else{lk=.04;ln=.14;sway=.03;}
  float SX=(fract(iBod.y)-.5)*.044;if(l>8.5){if(abs(iVar.y)>.5&&aP.y>2.5&&aP.y<3.5&&o<9.5){vec3 h=(p-vec3(0.,FHY+.02*FHS,0.))/FHS;float r=smoothstep(-.01,.05,h.y);h.xz*=mix(1.,.90,r);h.y*=mix(1.,.84,r);p=h*FHS+vec3(0.,FHY+.02*FHS,0.);}if(aP.y<99.&&(o<10.5||abs(o-21.)<.1||abs(o-20.)<.1))fkFaceM(p,n);}
  if(l<8.5){p.xz*=mix(b,1.,l<4.5?smoothstep(1.40,1.47,y0):0.);if(aP.y<99.)fkShape(p,n,l,iBod,SX);if(l<.5&&p.z<0.)p.z-=max(0.,b-1.)*.42*smoothstep(.92,1.04,y0)*smoothstep(1.32,1.14,y0);}
  if(l>.5&&l<4.5||l<.5&&aW.x>.001){float sd=l<.5?(p.x<0.?-1.:1.):l<2.5?-1.:1.,e=l<.5?0.:smoothstep(1.18,1.08,y0),sh=.4,el=1.2,in_=.25,ou=.12;
    if(k<.5){sh=.35+.38*sd*q;el=1.25+.2*D;}
    else if(k<1.5){sh=2.55+.20*D;el=.55-.30*D;in_=0.;ou=-.22-.1*sin(1.5708*bb);}
    else if(k<2.5){if(sd>0.){sh=mix(.55,2.65,smoothstep(-.4,.4,qs));el=.25;in_=0.;ou=mix(-.45,-.35,smoothstep(-.4,.4,qs));}else{sh=-.15;el=1.35;in_=.9;ou=.55;}}
    else if(k<3.5){sh=.25+.75*sd*q;el=1.55;in_=.15;}
    else if(k<4.5){if(sd>0.){sh=.42+.05*D;el=1.55;in_=.45;}else{sh=.12+.12*q;el=.45;}}
    else if(k<5.5){sh=.62;el=1.05+.25*sd*q;in_=.2;ou=.25;}
    else{if(sd>0.){sh=1.05;el=2.25;in_=.25;ou=.75;}else{sh=.66+.05*sin(uTime*2.1);el=.78+.1*sin(uTime*1.3);in_=.1+.15*sin(uTime*.9);}}
    if(e>0.){vec3 X=vec3(sd*(.206*b+SX),1.13,0.);rx(p,n,X,el*e);ry(p,n,X,sd*in_*e);}vec3 S=vec3(sd*(.185*b+SX),1.385,0.);rx(p,n,S,sh*aW.x);rz(p,n,S,sd*ou*aW.x);}
  else if(l>4.5&&l<8.5){float sd=l<6.5?-1.:1.,lf=max(0.,-sd*q)*lk*E,hp=th+lf,kn=-2.*th-2.1*lf;
    if(aP.y>3.5&&aP.y<5.5)rx(p,n,vec3(sd*.09*b,.085,.01),clamp(-(hp+kn),-.8,.8));
    float kk=smoothstep(.57,.43,y0);if(kk>0.)rx(p,n,vec3(sd*.09*b,.50,0.),kn*kk);rx(p,n,vec3(sd*.09*b,.92,0.),hp*aW.y);rz(p,n,vec3(sd*.09*b,.92,0.),sd*.06*aW.y);}
  else if(l>8.5){vec3 H=vec3(0.,1.50,.012);rx(p,n,H,-.04-.16*D*E);ry(p,n,H,.22*qs-tw*.5);}
  if(l<.5&&y0<.94){float u=smoothstep(.94,.70,y0),kn=max(0.,(p.x<0.?1.:-1.)*q)*lk*E;p.z*=1.+.45*E*u;if(p.z<0.)p.z-=(.10*kn+sin(th)*.30)*u;}   /* coats swing clear of knees */
  if(l<4.5||l>8.5){float u=l>.5&&l<8.5?1.:smoothstep(.95,1.35,y0);ry(p,n,vec3(0.),tw*u*E);rx(p,n,vec3(0.,.95,0.),-ln*u);}
  float hi=smoothstep(.08,.92,p.y);p.x+=sway*q*E*hi;p.y-=.84*(1.-cos(th));}
`;
const clubPpl=worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0}),{key:'pplC',vert:PPL_VERT+CLUB_POSE,vertMain:PPL_MAIN.replace('pose(','cpose('),noFlip:true,beam:false,uniforms:CFX,
  frag:FOLK_PAINT+'vec3 gIn;uniform float uParty;uniform vec3 uFC,uP[4];',
  color:`{vec3 fn=folkN(),fc=folkCol();vec3 day=vec3(.50+.40*clamp(fn.y*.6+.4,0.,1.)+.10*fn.x+.14*abs(fn.z)),nt=vec3(.19,.155,.23)+uFC*(.30-.22*fn.y)+uP[0]*.42*max(0.,fn.x)+uP[1]*.42*max(0.,-fn.x)+vec3(.30,.28,.32)*max(0.,fn.y);gIn=fc*mix(day,nt,uParty);diffuseColor.rgb=fc*.06;}`,
  emissive:'totalEmissiveRadiance+=gIn;'});
function furnishClub(b,g,r,rn){
  clubRoomMat(ROOM_MATS.club);const X=-8.66,V=0x5a1c44,PK=0xff4fa3,CY=0x35c8ff;
  /* the stage: decks in the middle, a wall of lights behind, speakers either side */
  b.st(0);b.box(-4.1,0,-6.66,4.1,.35,-3.5,0x141118);b.st(6);b.box(-4.1,.30,-3.5,4.1,.345,-3.485,PK);b.solids.push([-4.1,4.1,-6.68,-3.5]);
  b.st(9);b.box(-1.35,.35,-4.45,1.35,1.28,-3.85,0x1b1822);b.st(6);for(const x of[-.9,0,.9])b.box(x-.34,.55,-3.848,x+.34,1.1,-3.84,[0x5a1f7a,0x7a1f5a,0x5a1f7a][Math.round(x/.9)+1]);
  b.st(9);b.box(-1.42,1.28,-4.52,1.42,1.32,-3.80,0x2a2632,true);for(const x of[-.85,.85]){b.box(x-.36,1.32,-4.42,x+.36,1.39,-3.92,0x111015);b.tube([x-.06,1.39,-4.17],[x-.06,1.405,-4.17],.2,.2,24,0x0a0a0c,true);b.st(6);b.tube([x-.06,1.405,-4.17],[x-.06,1.409,-4.17],.06,.06,14,x<0?PK:CY,true);b.st(9);b.tube([x+.26,1.41,-4.32],[x+.12,1.42,-4.06],.008,.008,5,0xb8bcc8);}
  b.box(-.3,1.32,-4.42,.3,1.40,-3.95,0x17151c);for(let k=0;k<4;k++)for(let j=0;j<3;j++)b.tube([-.2+k*.13,1.40,-4.33+j*.1],[-.2+k*.13,1.42,-4.33+j*.1],.017,.017,8,0xc8ccd8,true);b.st(6);for(let k=0;k<6;k++)b.box(-.2+k*.075,1.40,-4.02,-.16+k*.075,1.405,-3.98,k>4?0xff5a3a:0x4aff9a);
  for(const s of[-1,1]){const x=s*3.25;b.st(0);b.box(x-.62,.35,-5.2,x+.62,1.25,-4.2,0x17141b);b.box(x-.5,1.27,-5.1,x+.5,2.75,-4.25,0x1c1822);const co=(y,R)=>{b.st(9);b.tube([x,y,-4.255],[x,y,-4.19],R,R*.96,24,0x35313d);b.st(0);b.tube([x,y,-4.27],[x,y,-4.215],R*.92,R*.92,24,0x0b0a0d,true);b.st(9);b.tube([x,y,-4.215],[x,y,-4.19],R*.3,R*.22,14,0x4a4654,true);};co(1.72,.33);co(2.4,.2);b.st(9);b.tube([x,.8,-4.21],[x,.8,-4.15],.36,.35,26,0x35313d);b.st(0);b.tube([x,.8,-4.21],[x,.8,-4.17],.33,.33,26,0x0b0a0d,true);}
  /* the floor's metal edge, the rig overhead and its lamps, the ball's rod */
  b.st(9);{const x=3.38,z0=-3.38,z1=2.18;for(const[a,c,d,e]of[[-x,x,z1-.08,z1],[-x,x,z0,z0+.08],[-x,-x+.08,z0,z1],[x-.08,x,z0,z1]])b.box(a,.03,d,c,.062,e,0x6a6672);}
  for(const z of[-2.9,1.7]){for(const y of[3.94,4.1])b.tube([-3.6,y,z],[3.6,y,z],.022,.022,6,0x4a4852);for(let k=0;k<18;k++)b.tube([-3.6+k*.4,k%2?3.94:4.1,z],[-3.2+k*.4,k%2?4.1:3.94,z],.011,.011,4,0x4a4852);}for(const x of[-3.4,3.4])for(const y of[3.94,4.1])b.tube([x,y,-2.9],[x,y,1.7],.022,.022,6,0x4a4852);
  for(const o of CFX.uBO.value){b.tube([o.x,4.0,o.z],[o.x,3.80,o.z],.13,.16,14,0x17151c);b.st(6);b.quadDisc(o.x,3.802,o.z,.12,0xe8e0ff);b.st(9);}b.tube([0,3.7,-.6],[0,IH,-.6],.012,.012,6,0x8a8894);
  /* the bar down the left, with bottles lit from behind */
  b.st(4);b.box(-6.75,0,-4.4,-6.1,1.06,2.3,0x2c1a30);b.st(7);b.box(-6.85,1.06,-4.5,-5.95,1.12,2.4,0x3a2030,true);b.st(6);b.box(-6.099,.12,-4.4,-6.085,.16,2.3,CY);b.box(-5.952,1.075,-4.5,-5.945,1.10,2.4,PK);b.shade(-6.3,-1,1.9,7.6,.6);b.solids.push([-6.85,-5.95,-4.5,2.4]);b.solids.push([-8.68,-6.85,2.2,2.4]);b.solids.push([-8.68,-6.85,-4.6,-4.4]);
  b.st(0);b.box(X,0,-4.4,-8.25,1.0,2.2,0x1a151f);b.st(6);b.quad([X+.01,1.15,2.1],[X+.01,1.15,-4.3],[X+.01,2.95,-4.3],[X+.01,2.95,2.1],0x4a1c5c);b.st(9);for(const y of[1.18,1.74,2.30])b.box(X,y,-4.3,-8.32,y+.03,2.1,0x3a3644,true);
  const BT=[0x3f9a5a,0xc8782a,0x3f7fc8,0xd8d4e0,0xb8354a,0xe0b83a,0x7a4bc0];for(const y of[1.21,1.77,2.33])for(let z=-4.15;z<2.05;z+=.155+rn()*.09){const h=.2+rn()*.1,q=.032+rn()*.014,c=BT[Math.floor(rn()*7)];b.st(rn()<.5?9:6);const C=new THREE.Color(c).multiplyScalar(.62);b.tube([-8.46,y,z],[-8.46,y+h*.66,z],q,q,7,C);b.tube([-8.46,y+h*.66,z],[-8.46,y+h,z],q*.8,q*.32,6,C,true);}
  b.st(9);for(const z of[-3.1,-.2]){b.tube([-6.55,1.12,z],[-6.55,1.42,z],.03,.03,8,0xb8a468);b.box(-6.62,1.40,z-.22,-6.48,1.46,z+.22,0xb8a468,true);for(const q of[-.15,0,.15])b.tube([-6.52,1.40,z+q],[-6.42,1.35,z+q],.012,.01,5,0xb8a468);}b.box(-6.65,1.12,1.3,-6.3,1.32,1.65,0x1c1a22);b.st(6);b.quad([-6.66,1.15,1.33],[-6.66,1.15,1.62],[-6.66,1.30,1.62],[-6.66,1.30,1.33],0x4aa8c8);
  const glass=(x,y,z,c)=>{b.st(6);b.tube([x,y,z],[x,y+.10,z],.024,.03,8,new THREE.Color(c).multiplyScalar(.8),true);b.st(0);b.tube([x+.01,y+.08,z],[x+.025,y+.19,z],.004,.004,4,0xf0f0f0);};
  for(const[z,c]of[[-3.6,0xffa03a],[-1.7,0xff5f8a],[.7,0x6ad08a]])glass(-6.12,1.12,z,c);
  const stool=(x,z,h)=>{b.st(9);b.tube([x,.03,z],[x,.055,z],.2,.19,16,0x4a4852,true);b.tube([x,.05,z],[x,h-.06,z],.026,.026,8,0x8a8894);b.tube([x,.26,z],[x,.28,z],.15,.15,14,0x6a6874);b.st(7);b.tube([x,h-.07,z],[x,h,z],.18,.19,18,V,true);if(Math.abs(z+2.7)>.1)b.seat(x-.02,z,Math.PI/2,h);b.shade(x,z,.7,.7,.4);b.solid(x,z,.13,.13);};
  for(const z of[-3.7,-2.7,-1.7,-.7,.3,1.3])stool(-5.45,z,.76);
  /* booths down the right */
  for(let k=0;k<3;k++){const z=-4.6+k*2.75;b.st(7);b.box(6.2,.0,z-1.22,8.66,.45,z-.72,0x2a1422);b.st(3);b.soft(6.2,.42,z-1.24,8.66,.53,z-.69,V,.035,.004,.03);b.soft(6.2,.45,z-1.38,8.66,1.25,z-1.22,V,.04,0,.03);b.st(7);b.box(6.2,0,z+.72,8.66,.45,z+1.22,0x2a1422);b.st(3);b.soft(6.2,.42,z+.69,8.66,.53,z+1.24,V,.035,.004,.03);b.soft(6.2,.45,z+1.22,8.66,1.25,z+1.37,V,.04,0,.03);
    for(let q=0;q<6;q++)for(const[zz,s]of[[z-1.215,1],[z+1.215,-1]]){const x=6.4+q*.41;b.soft(x,.58,Math.min(zz,zz+s*.05),x+.36,1.2,Math.max(zz,zz+s*.05),0x6a2450,.020,0,.02);}b.st(7);
    b.box(6.7,.70,z-.34,8.6,.74,z+.34,0x1c161f,true);b.st(9);b.tube([7.6,.03,z],[7.6,.70,z],.05,.05,8,0x6a6874);b.st(6);b.tube([7.65,.74,z],[7.65,.84,z],.05,.045,12,0xffa860,true);b.quad([8.655,1.55,z+.8],[8.655,1.55,z-.8],[8.655,1.62,z-.8],[8.655,1.62,z+.8],k%2?CY:PK);
    b.shade(7.4,z,2.9,3,.6);b.solids.push([6.2,8.68,z-1.38,z-.70],[6.2,8.68,z+.70,z+1.38],[6.7,8.68,z-.34,z+.34]);if(k<2)glass(7.2,.74,z-.12,0xffc23a);glass(7.25,.74,z+.2,0x8ad8ff);}
  for(const[k,x,s]of[[0,8.0,-1],[1,8.1,-1],[1,7.95,1],[2,6.7,-1],[2,8.05,1]])b.seat(x,-4.6+k*2.75+s*.93,s<0?Math.PI:0,.53);
  /* high tables by the front, the windows painted out, and what's on */
  for(const[x,z]of[[-5.1,4.7],[-2.7,5.1],[4.6,5.0]]){b.st(9);b.tube([x,.03,z],[x,.06,z],.26,.25,18,0x4a4852,true);b.tube([x,.06,z],[x,1.06,z],.03,.03,8,0x8a8894);b.st(7);b.tube([x,1.05,z],[x,1.09,z],.34,.34,22,0x1c161f,true);b.shade(x,z,1,1,.5);b.solid(x,z,.24,.24);glass(x+.12,1.09,z-.08,0xff6f9a);glass(x-.14,1.09,z+.06,0x9ae0ff);}
  b.st(5);for(const s of[-1,1])b.box(s*5-2.45,.78,6.56,s*5+2.45,3.12,6.66,0x17121d);
  const tn=['HOUSE & DISCO','SOFT DRINKS & MOCKTAILS'],tn2=['Every night, eight till three','Riders welcome. Mind the bikes'];for(const s of[-1,1])picMesh(g,canTex(1024,480,(c,w,h)=>{const k=s<0?0:1,gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#2a0f38');gr.addColorStop(1,k?'#0f2440':'#4a1238');c.fillStyle=gr;c.fillRect(0,0,w,h);c.globalAlpha=.5;for(let q=0;q<9;q++){c.strokeStyle=q%2?'#ff4fa3':'#35c8ff';c.lineWidth=5;c.beginPath();c.arc(w*(k?.86:.14),h*.5,40+q*34,0,7);c.stroke();}c.globalAlpha=1;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';let fs=104;do c.font='italic 900 '+(fs-=4)+'px Rubik, sans-serif';while(c.measureText(tn[k]).width>w*.86);c.fillText(tn[k],w/2,h*.42);c.fillStyle='#ffb8dc';c.font='700 46px Rubik, sans-serif';c.fillText(tn2[k],w/2,h*.68);}),4.55,2.13,s*5,1.95,6.83,0);
  /* a gasket on the wall by the door, since people ask */
  picMesh(g,canTex(512,300,(c,w,h)=>{c.fillStyle='#17121d';c.fillRect(0,0,w,h);c.strokeStyle='#c9a45a';c.lineWidth=7;c.strokeRect(8,8,w-16,h-16);clubGasket(c,w/2,h*.43,150,'#d8a878',10,0);c.fillStyle='#c9a45a';c.font='700 26px Rubik, sans-serif';c.textAlign='center';c.fillText('The original. Lined in velvet since 1974.',w/2,h*.88);}),1.5,.88,8.62,2.45,4.6,-Math.PI/2);
}
/* a head gasket, which is what the place is named after: an outline, four bores and some bolt holes */
function clubGasket(c,x,y,w,col,lw,glow){const h=w*.42;c.save();c.translate(x,y);c.strokeStyle=c.shadowColor=col;c.shadowBlur=glow||0;c.lineWidth=lw;c.lineJoin='round';c.beginPath();for(let i=0;i<=60;i++){const a=i/60*6.28318,q=1+.05*Math.cos(a*8),X=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.35)*w*q,Y=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.35)*h*q;i?c.lineTo(X,Y):c.moveTo(X,Y);}c.closePath();c.stroke();for(let k=0;k<3;k++){c.beginPath();c.arc((k-1)*w*.58,0,w*.24,0,7);c.stroke();}c.fillStyle=col;for(let k=0;k<4;k++)for(const s of[-1,1]){c.beginPath();c.arc((k-1.5)*w*.58,s*h*.78,lw*.75,0,7);c.fill();}c.restore();}

/* everything that moves, made the first time you're within sight of the place */
function clubOpen(){
  const s=CLUB.sh,g=s.g,D=new THREE.Group(),add=(q,p)=>{(p||D).add(q);return q;};g.add(D);CLUB.dyn=D;if(typeof ROOM_LOOP==='object')ROOM_LOOP.club=['cafe-room',.4];
  /* the dance floor. Each tile keeps a colour for a bar and swells gently with the beat, never faster than twice a second */
  const F=add(new THREE.Mesh(new THREE.PlaneGeometry(DFLOOR.hw*2,DFLOOR.hd*2),new THREE.ShaderMaterial({uniforms:CFX,vertexShader:'varying vec2 q;void main(){q=vec2(uv.x*11.,uv.y*9.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:CGLSL+'varying vec2 q;'+GLSL_NOISE+`vec3 pc(float h){return h<.28?uP[0]:h<.53?uP[1]:h<.76?uP[2]:uP[3];}
     void main(){vec2 i=floor(q),f=fract(q)-.5;float r=length(i-vec2(5.,4.)),bar=floor(uBeat/4.),t=smoothstep(0.,.9,uBeat-bar*4.),h0=h21(i+mod(bar-1.,64.)*3.1),h1=h21(i+mod(bar,64.)*3.1);vec3 c=mix(pc(h0),pc(h1),t);
      float w=.5+.5*cos(6.28318*(uBeat-r*.045)),lit=mix(.30+.30*h1,.36+.12*h1+.42*w*w*step(.3,h1),uPulse);
      float e=max(abs(f.x),abs(f.y)),a=fwidth(q.x)+.004,in_=smoothstep(.465+a,.455-a,e);c*=lit*(1.12-.9*dot(f,f));c+=vec3(.05)*lit;c=mix(vec3(.17,.165,.18)*(.9+.2*h21(i)),c,.08+.92*uParty);gl_FragColor=vec4(mix(vec3(.035),c,in_),1.);}`,extensions:{derivatives:true}})));F.rotation.x=-Math.PI/2;F.position.set(DFLOOR.x,.066,DFLOOR.z);
  /* beams you can see in the haze */
  {const c=new THREE.CylinderGeometry(.09,.66,1,28,1,true);c.translate(0,-.5,0);const m=new THREE.ShaderMaterial({uniforms:CFX,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying vec3 vN,vV,vC;varying float vY;void main(){vC=instanceColor;vY=-position.y;vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.);vV=-w.xyz;vN=mat3(modelViewMatrix)*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*w;}',
     fragmentShader:'uniform float uParty;varying vec3 vN,vV,vC;varying float vY;void main(){float f=abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(vC,f*f*.20*(1.-vY*.85)*uParty);}'});
   const im=add(new THREE.InstancedMesh(c,m,4));im.frustumCulled=false;im.renderOrder=5;for(let k=0;k<4;k++)im.setColorAt(k,CLUBPAL[0][k]);CLUB.beams=im;}
  /* the mirror ball */
  {const m=new THREE.ShaderMaterial({uniforms:CFX,vertexShader:'varying vec3 o;varying vec3 vV,vN;void main(){o=position;vN=normalMatrix*normal;vec4 w=modelViewMatrix*vec4(position,1.);vV=w.xyz;gl_Position=projectionMatrix*w;}',fragmentShader:CGLSL+GLSL_NOISE+'varying vec3 o,vV,vN;void main(){vec3 d=normalize(o);float el=asin(clamp(d.y,-1.,1.))*9.,r=floor(el),N=floor(56.*cos((r+.5)/9.))+4.,az=atan(d.x,d.z)/6.28318*N;vec2 q=abs(vec2(fract(az),fract(el))-.5);float h=h21(vec2(mod(floor(az),N),r+30.)),tw=.5+.5*sin(h*40.+uSpin*60.);vec3 c=mix(vec3(.30,.31,.36),mix(uP[0],uP[1],step(.5,h)),.45*uParty)*(.35+.65*h);c+=vec3(1.,.97,.92)*pow(tw,9.)*.8*(.35+.65*uParty);c*=.45+.75*clamp(normalize(vN).z,0.,1.);gl_FragColor=vec4(c*smoothstep(.49,.40,max(q.x,q.y)),1.);}'});
   const b=add(new THREE.Mesh(new THREE.SphereGeometry(.42,40,28),m));b.position.set(0,3.3,-.6);CLUB.ball=b;}
  /* the wall of lights behind the decks: bars that rise and fall, and the name of the tune under them */
  {const m=add(new THREE.Mesh(new THREE.PlaneGeometry(5.0,1.75),new THREE.ShaderMaterial({uniforms:CFX,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:CGLSL+GLSL_NOISE+`varying vec2 q;void main(){vec2 u=q*vec2(60.,21.),i=floor(u),f=fract(u)-.5;float x=floor(i.x/3.),h=.5+.5*sin(uBeat*1.5708+x*1.9)*sin(uBeat*.7854+x*.73),top=.12+.62*h*(.6+.4*sin(3.14159*(x+.5)/20.));float on=step(q.y,top);vec3 c=mix(uP[0],uP[1],smoothstep(.0,.8,q.y))*on*.8+uP[3]*.10;c*=smoothstep(.46,.30,length(f));gl_FragColor=vec4(mix(vec3(.03),c,.05+.95*uParty)+.012,1.);}`})));m.position.set(0,2.72,-6.6);
   const cv=document.createElement('canvas');cv.width=1024;cv.height=96;CLUB.nowT=new THREE.CanvasTexture(cv);const n=add(new THREE.Mesh(new THREE.PlaneGeometry(5,.47),new THREE.MeshBasicMaterial({map:CLUB.nowT})));n.position.set(0,1.60,-6.59);}
  /* people. t: how full the place has to be before they turn up; day: here by day instead */
  const rn=mulberry(818),L=CLUB.folk=[],put=o=>{const p=look(rn,o);p.on=false;p.dx=p.dz=0;L.push(p);return p;},O='open';
  const spots=[];for(let k=0;k<900&&spots.length<27;k++){const x=(rn()*2-1)*3.0,z=-.6+(rn()*2-1)*2.4;if(z>.7&&Math.abs(x)<.9||spots.some(q=>Math.hypot(q[0]-x,q[1]-z)<.86))continue;spots.push([x,z]);}
  spots.forEach(([x,z],k)=>{const near=spots.find(q=>q!==spots[k]&&Math.hypot(q[0]-x,q[1]-z)<1.15),yaw=near&&rn()<.6?Math.atan2(-(near[0]-x),-(near[1]-z)):(rn()-.5)*1.5+(rn()<.15?Math.PI:0);put({x,z,yaw,t:.12+.88*k/27,pose:20+[0,0,1,1,2,3,4,5][Math.floor(rn()*8)],amp:.75+rn()*.35,y:.05,size:.94+rn()*.1});});
  put({kind:'hood',top:0x2a2136,x:0,z:-5.0,y:.35,yaw:Math.PI,pose:26,amp:.8,t:.02});
  for(const[z,t]of[[-2.6,.02],[.5,.3]])put({kind:'staff',top:0x1c1a22,leg:0x17161a,x:-7.5,z,yaw:-Math.PI/2,pose:3,t});
  for(const[z,t]of[[-3.7,.35],[-1.7,.15],[.3,.5],[1.3,.75]])put({x:-5.45,z,y:.29,yaw:Math.PI/2,pose:t>.4?10:10.3,t});
  for(const[k,x,s,t]of[[0,7.1,-1,.25],[0,7.2,1,.25],[0,8.0,1,.6],[1,7.3,-1,.45],[1,7.1,1,.45],[2,7.6,-1,.8],[2,7.2,1,.8]])put({x,z:-4.6+k*2.75+s*.93,y:.05,yaw:s<0?Math.PI:0,pose:10.3,t});
  for(const[x,z,yaw,t,po]of[[-5.7,4.5,-Math.PI/2,.2,4],[-4.5,4.9,Math.PI/2,.2,24],[-2.7,5.7,0,.55,4],[-2.2,4.6,2.6,.55,24],[4.0,4.8,-Math.PI/2,.4,24],[5.2,5.2,Math.PI/2,.4,4]])put({x,z,yaw,pose:po,amp:.7,t});
  put({kind:'staff',top:0x1c1a22,x:-7.5,z:-1.2,yaw:-Math.PI/2,pose:3,day:1});put({x:-5.45,z:-2.7,y:.29,yaw:Math.PI/2,pose:11,day:1});put({kind:'staff',top:0x3f7686,x:2.1,z:3.2,yaw:.6,pose:5,day:1,mop:1});
  CLUB.im={};for(const p of L)(CLUB.im[p.kind]=CLUB.im[p.kind]||{n:0}).n++;for(const k in CLUB.im)CLUB.im[k]=add(crowd(BODY[k],clubPpl,CLUB.im[k].n));
  /* the mop turns with the shoulders of whoever's holding it (pose 5, people.js); a bucket with a handle, and a sign that stands up */
  {const dim=c=>new THREE.Color(c).multiplyScalar(.42),G=CLUB.mop=new THREE.Group(),mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),p=new GB(),A=[-.03,1.42,-.24],B=[.26,.05,-.66];g.add(G);
   p.tube(B,A,.014,.014,8,dim(0xc8a878),true);p.tube([.255,.075,-.653],[.245,.13,-.638],.05,.028,10,dim(0x3f7ac0));for(let k=0;k<22;k++){const a=k*.2856,r=.10+.05*((k*7)%3)/2;p.tube([.255+Math.cos(a)*.03,.085,-.653+Math.sin(a)*.03],[.26+Math.cos(a)*r,.014,-.66+Math.sin(a)*r],.013,.017,5,dim(k%3?0xc8c4b8:0xa8a49a));}
   const m=CLUB.mopM=new THREE.Mesh(p.build(),mat);m.position.set(2.1,0,3.2);G.add(m);
   const q=new GB(),R=[2.78,3.45],Y=dim(0xd8a828),Y2=dim(0x94701c);q.tube([R[0],.0,R[1]],[R[0],.30,R[1]],.125,.165,20,Y);q.tube([R[0],.012,R[1]],[R[0],.30,R[1]],.118,.157,20,Y2);q.geo(new THREE.CircleGeometry(.125,20),C=>C.copy(Y2),new THREE.Matrix4().makeRotationX(-Math.PI/2).setPosition(R[0],.012,R[1]));q.geo(new THREE.CircleGeometry(.148,20),C=>C.copy(dim(0x6a8a94)),new THREE.Matrix4().makeRotationX(-Math.PI/2).setPosition(R[0],.23,R[1]));q.geo(new THREE.TorusGeometry(.165,.009,6,24),C=>C.copy(Y),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(R[0],.30,R[1]));q.geo(new THREE.TorusGeometry(.165,.006,6,16,Math.PI),C=>C.copy(dim(0xb0b4b8)),new THREE.Matrix4().makeRotationX(-1.15).setPosition(R[0],.30,R[1]));
   const T=canTex(192,360,(c,w,h)=>{c.fillStyle='#8a6a14';c.fillRect(0,0,w,h);c.strokeStyle='#1a1408';c.lineWidth=7;c.strokeRect(9,9,w-18,h-18);c.fillStyle='#16110a';c.beginPath();c.moveTo(96,52);c.lineTo(156,156);c.lineTo(36,156);c.closePath();c.fill();c.fillStyle='#8a6a14';c.fillRect(90,86,12,38);c.fillRect(90,132,12,12);c.fillStyle='#16110a';c.textAlign='center';c.font='900 34px Rubik, sans-serif';c.fillText('MIND',96,212);c.fillText('THE WET',96,252);c.font='700 19px Rubik, sans-serif';c.fillText('It\'s mostly gin',96,298);});
   for(const e of[-1,1]){const M=new THREE.Matrix4().makeRotationY(.5+(e<0?Math.PI:0)).multiply(new THREE.Matrix4().makeRotationX(-.24)).setPosition(1.25+Math.sin(.5)*e*.085,.315,4.0+Math.cos(.5)*e*.085);q.geo(new THREE.BoxGeometry(.32,.62,.014),C=>C.copy(Y2),M);const f=new THREE.Mesh(new THREE.PlaneGeometry(.31,.61),new THREE.MeshBasicMaterial({map:T}));f.matrixAutoUpdate=false;f.matrix.copy(M).multiply(new THREE.Matrix4().makeTranslation(0,0,.009));G.add(f);}
   G.add(new THREE.Mesh(q.build(),mat));}
  /* ---- outside ---- */
  const E=CLUB.ext=new THREE.Group();g.add(E);
  const neon=canTex(1024,300,(c,w,h)=>{c.clearRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const T=(t,x,y,fs,col)=>{c.font='italic 900 '+fs+'px Rubik, sans-serif';c.shadowColor=col;c.strokeStyle=col;c.shadowBlur=26;c.lineWidth=9;c.strokeText(t,x,y);c.shadowBlur=8;c.lineWidth=3;c.strokeStyle='#fff';c.strokeText(t,x,y);};c.textAlign='left';T('The Velvet',300,86,84,'#35c8ff');T('GASKET',296,204,150,'#ff4fa3');clubGasket(c,146,150,112,'#ffb03a',9,24);clubGasket(c,146,150,112,'#fff2d0',3,6);});
  const back=new GB();back.box(-4.7,5.3,6.55,4.7,8.05,6.75,0x15101c,true);for(const x of[-4.2,0,4.2]){back.tube([x,5.3,6.6],[x,5.3,4.6],.05,.05,6,0x3a3a42);back.tube([x,7.6,6.55],[x,5.35,4.6],.05,.05,6,0x3a3a42);}
  /* the rope: brass posts and a red rope along the front */
  for(const x of[2.1,3.9,5.7,7.5]){back.tube([x,.02,8.9],[x,.95,8.9],.028,.028,8,0xb08a4a);back.tube([x,.02,8.9],[x,.06,8.9],.17,.16,14,0xb08a4a,true);back.tube([x,.95,8.9],[x,1.0,8.9],.045,.03,10,0xb08a4a,true);const[a,c]=toWorld(s,x,8.9);addCirc(a,c,.1);}
  for(let j=0;j<3;j++)for(let k=0;k<8;k++){const x=2.1+j*1.8,y=t=>.88-.22*Math.sin(t*Math.PI),a=k/8,c=(k+1)/8;back.tube([x+a*1.8,y(a),8.9],[x+c*1.8,y(c),8.9],.024,.024,6,0x7a1838);}
  E.add(new THREE.Mesh(back.build(),furnMat));
  CLUB.neon=new THREE.MeshBasicMaterial({map:neon,transparent:true,depthWrite:false});const nm=new THREE.Mesh(new THREE.PlaneGeometry(9.0,2.64),CLUB.neon);nm.position.set(0,6.68,6.78);nm.renderOrder=3;E.add(nm);
  /* tubes round the door and along the edge of the roof */
  const tb=(c,l)=>{const p=new GB();for(const[a,d]of l)p.tube(a,d,.03,.03,6,0xffffff,true);const m=new THREE.MeshBasicMaterial({color:c});m.userData.c=new THREE.Color(c);E.add(new THREE.Mesh(p.build(),m));return m;};
  CLUB.tubes=[tb(PKC,[[[-1.32,.1,7.08],[-1.32,2.86,7.08]],[[-1.32,2.86,7.08],[1.32,2.86,7.08]],[[1.32,2.86,7.08],[1.32,.1,7.08]]]),tb(CYC,[[[-9.1,5.42,7.2],[9.1,5.42,7.2]],[[-9.08,.2,7.06],[-9.08,5.42,7.06]],[[9.08,.2,7.06],[9.08,5.42,7.06]]])];
  /* somebody on the door, and a short queue once it gets going */
  const nq=(l)=>{const q=new THREE.Group();standing(l,q,false);E.add(q);return q;};
  CLUB.door=nq([{...look(rn,{kind:'coat',top:0x17161c,leg:0x17161a,x:-1.95,z:8.0,yaw:Math.PI+.5,pose:3,size:1.07})}]);
  CLUB.queue=[[2.5,.0],[3.2,.12],[3.9,-.08],[4.75,.1],[5.4,-.1]].map(([x,o],k)=>nq([look(rn,{x,z:8.15+o,yaw:Math.PI/2+(k===3?Math.PI:0)+(rn()-.5)*.5,pose:[0,1,4,4,1][k]})]));
  for(const w of s.farW.children){const i=winMats.indexOf(w.material);if(i>=0)winMats.splice(i,1);w.material.color.set(0x3a1a4a);}
}
const PKC=0xff4fa3,CYC=0x35c8ff;

/* ================= dancing =================
   A move is a list of numbers for a moment in the beat: the trunk (x, height, z, lean, turn, tilt, hip turn, hip tilt), the two
   wrists, the two ankles, how each boot is pitched and turned, and the head. Everything joins up through the courier's own joints. */
const _cw=[],_ce8=x=>{const v=Math.sin(x);return Math.sign(v)*Math.pow(Math.abs(v),.55);};
const C_REST=[0,1.005,0,.015,0,0,0,0, -.25,.90,-.06,.25,.90,-.06, -.105,.10,0,.105,.10,0, 0,0,.18,-.18, 0,0,0];
/* hold each of these for a beat, moving smartly between them */
const _ck=(K,b,sp)=>{const n=K.length,i=((Math.floor(b)%n)+n)%n,f=smooth(0,1,Math.min(1,(b-Math.floor(b))*sp)),A=K[(i+n-1)%n],B=K[i];return j=>lerp(A[j],B[j],f);};
const C_BOT=[[-.44,1.42,-.10,.30,1.05,-.42,.3],[-.44,1.42,-.10,.44,1.66,-.06,.3],[-.30,1.05,-.42,.44,1.42,-.10,-.3],[-.44,1.72,-.06,.44,1.10,-.12,-.3]];
const C_BOX=[[-.38,1.26,-.36,.38,1.26,-.36,0],[-.13,1.26,-.40,.13,1.26,-.40,0],[-.36,1.66,-.30,.36,1.66,-.30,.16],[-.13,1.66,-.34,.13,1.66,-.34,-.16]];
function clubMove(m,b,o){
  const pi=Math.PI,q=Math.sin(pi*b),D=.5+.5*Math.cos(2*pi*b),h=Math.sin(pi*b/2),dip=.975-.045*D,s2=[-1,1];for(let i=0;i<C_REST.length;i++)o[i]=C_REST[i];if(!m)return o;
  const W=(i,x,y,z)=>{o[8+i*3]=x;o[9+i*3]=y;o[10+i*3]=z;},A=(i,x,y,z,p,t)=>{o[14+i*3]=x;o[15+i*3]=y;o[16+i*3]=z;o[20+i]=p||0;if(t!==undefined)o[22+i]=t;};
  o[1]=dip;o[24]=-.05-.10*D;
  if(m===1){o[0]=.10*q;o[4]=-.16*q;o[5]=-.05*q;o[7]=.07*q;for(const i of[0,1]){const s=s2[i],lf=Math.max(0,-s*q);W(i,s*.26+.06*q,1.22+.05*D+.05*s*q,-.30-.10*s*q);A(i,s*(.16-.07*lf),.10+.06*lf,0,-.25*lf);}}
  else if(m===2){o[0]=.06*h;o[5]=-.05*h;o[7]=.06*h;for(const i of[0,1]){const s=s2[i],lf=Math.max(0,-s*q);W(i,s*(.27+.03*D)+.05*h,1.86-.13*D,-.20);A(i,s*.15,.10+.03*lf,0,-.22*lf);}o[24]=.10-.10*D;}
  else if(m===3){const rv=Math.pow(Math.max(0,Math.sin(2*pi*b)),2);o[1]=.90-.03*D;o[2]=.10;o[3]=.30;o[5]=-.17*h;o[0]=.09*h;o[7]=.08*h;W(0,-.36+.05*h,1.20+.05*h,-.40);W(1,.36+.05*h,1.20-.05*h+.055*rv,-.40+.045*rv);for(const i of[0,1])A(i,s2[i]*.24,.10,.02,0,-s2[i]*.35);o[24]=.10-.10*D;o[26]=.10*h;}
  else if(m===4){const e=.5+.5*_ce8(pi*b+pi/2);W(1,lerp(-.16,.46,e),lerp(.98,1.86,e),lerp(-.30,-.16,e));W(0,-.27,1.04,.01);o[4]=lerp(.25,-.22,e);o[0]=lerp(-.05,.06,e);o[5]=lerp(.03,-.08,e);o[7]=lerp(-.08,.10,e);o[25]=lerp(.2,-.45,e);o[24]=lerp(-.2,.18,e);A(0,-.14,.10,0,0);A(1,.20,.10,-.03,-.20*(1-e),-.5);}
  else if(m===5){o[1]=.955+.02*D;o[3]=.10;o[4]=.12*q;for(const i of[0,1]){const s=s2[i],u=s*q,up=Math.max(0,u);W(i,s*.24,1.20+.12*-u,-.18+.20*u);A(i,s*.10,.10+.26*up*up,-.14*up+.20*Math.max(0,-u),-.35*Math.max(0,-u)-.15*up);}}
  else if(m===6){const g=_ck(C_BOT,b,4),j=Math.exp(-(b-Math.floor(b))*5);o[1]=.985-.012*j;W(0,g(0),g(1),g(2));W(1,g(3),g(4),g(5));o[4]=g(6);o[25]=g(6)*1.5;o[24]=0;}
  else if(m===7){const t=.5*q;o[1]=.93-.02*D;o[6]=t;o[4]=-t*.7;o[3]=.06;for(const i of[0,1]){const s=s2[i];W(i,s*.27,1.18,-.30-.13*s*q);A(i,s*.10,.105,-.02,-.10,-s*.16+t*1.3);}}
  else if(m===8){const g=_ck(C_BOX,b,2.6);W(0,g(0),g(1),g(2));W(1,g(3),g(4),g(5));o[4]=g(6);o[0]=.05*q;o[7]=.05*q;for(const i of[0,1]){const s=s2[i],lf=Math.max(0,-s*q);A(i,s*.15,.10+.03*lf,0,-.2*lf);}}
  return o;}
/* called first thing by courierWalk(): takes over the pose while somebody's dancing (c.dance), easing in, out and between moves */
function clubPose(c){
  const m=c.dance||0;if(!m&&!(c.dk>0)){c.dm=0;return false;}
  const tm=FX.time.value,dt=c.dt0===undefined?0:clamp(tm-c.dt0,0,.1);c.dt0=tm;
  if(m!==c.dm){c.df=(c.dv||C_REST).slice();c.dx=0;c.dm=m;c.e0=tm;}c.dx=Math.min(1,(c.dx||0)+dt*3.2);c.dk=m?1:c.dx<1?1:0;if(!c.dk){c.tm=c.dt0=c.dv=undefined;return false;}
  const b=!emoClub()?TT()*1.95%4096:CLUB.calm?CLUB.beat/2:CLUB.beat,T=m>8?emoMove(m,tm-c.e0,_cw,c):clubMove(m,b,_cw),k=smooth(0,1,c.dx),v=c.dv||(c.dv=C_REST.slice());for(let i=0;i<v.length;i++)v[i]=lerp(c.df[i],T[i],k);
  c.onFoot=true;c.tm=undefined;courierTrunk(c,v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7]);
  const pole=c.pole||(c.pole=_V(0,0,0)),fp=c.fp?1:0,st=fp?1.22:1;
  for(const i of[0,1]){const s=i?1:-1;c.an[i].set(v[14+i*3],v[15+i*3],v[16+i*3]);c.boot[i].rotation.set(v[20+i],v[22+i],0,'YXZ');
    /* through your own eyes the hands come up and out a touch, so you can see them */
    {let X=v[8+i*3],Y=v[9+i*3],Z=v[10+i*3];if(fp&&m){const up=Math.max(0,Y-1.5);X*=.88;Y+=.13*smooth(1.5,1.2,Y)-up*.45;Z-=.15+.6*up;}c.wr[i].set(X,Y,Z);}c.mitt[i].visible=true;pole.set(s*.75,-.55,.3);courierArm(c,i,bend(c.sho[i],c.wr[i],ARM[0]*st,ARM[1]*st,pole,c.j));}
  if(m===13)for(const i of[0,1])mittPalm(c,i,1.5*k);else if(m===15)for(const i of[0,1])mittPalm(c,i,-1.4*k);
  courierLegs(c,m===15?lerp(.22,2.6,k):.22);
  if(c.head){c.helmet.visible=false;c.face.visible=true;c.head.rotation.set(v[24],v[25],v[26]);c.shut.visible=(tm*.23+c.seed*.37)%1>.968;}
  return true;}
function clubStop(){if(CLUB.third){FT.yaw=CLUB.yaw;FT.pitch=-.05;}CLUB.dance=0;CLUB.third=false;CLUB.pals=0;}
/* the way your body faces, which isn't the way you're looking while you're watching yourself */
const clubYaw=()=>CLUB.third?CLUB.yaw:FT.yaw;
addEventListener('keydown',e=>{if(!CLUB.dance||e.repeat||!started||paused||boardOpen||phoneOpen||e.target&&e.target.tagName==='INPUT')return;const k=gameKey(e);
  if(/^[1-8]$/.test(k))CLUB.dance=+k;
  if(k==='v'){if(CLUB.third){FT.yaw=CLUB.yaw;FT.pitch=-.05;CLUB.third=false;}else{CLUB.yaw=FT.yaw;CLUB.third=true;FT.yaw+=Math.PI-.45;FT.pitch=-.14;}}});

/* ---- what E does ---- */
function clubSpot(lx,lz){if(lx<-4.6&&lz>-4.6&&lz<2.5)return'bar';if(Math.abs(lx-DFLOOR.x)<DFLOOR.hw&&Math.abs(lz-DFLOOR.z)<DFLOOR.hd)return'floor';return null;}
function clubPrompt(sp){if(CLUB.dance)return MOVES[CLUB.dance]+'  ·  1 to 8: Change move  ·  V: '+(CLUB.third?'Your own eyes':'See yourself')+'  ·  E: Stop';return sp==='bar'?'E: Order at the bar':sp==='floor'?'E: Dance':'';}
function clubUse(sp){
  if(CLUB.dance){clubStop();return;}
  if(sp==='bar')return clubMenu();if(sp!=='floor')return;
  if(P.job&&P.job.at==='hand'){toast('Not with a parcel in your arms');return;}
  CLUB.dance=1+Math.floor(Math.random()*2);CLUB.yaw=FT.yaw;}
function clubMenu(){
  const D=(label,sub,cost,warm)=>({label,sub,price:cost?'£'+cost:'Free',act:()=>{if(P.cash<cost){toast('Not enough cash');return;}if(cost){P.cash-=cost;ledger(label,-cost);note('Bank','£'+cost+' · '+label);}else note('The Velvet Gasket','A pint of tap water. Very wise');P.warm=clamp(P.warm+warm,0,100);closeBoard();}});
  openMenu('The Velvet Gasket',[D('Hot blackcurrant','In a proper mug. Warms you up a fair bit',3,45),D('Ginger fizz','Fiery, and warms you a little',4,20),D('Head Gasket','Mango, lime and chilli. No alcohol, mild alarm',6,25),D('Slow Puncture','Coconut, pineapple and a tiny umbrella',6,5),D('Cherry cola float','Two scoops. Purely for fun',5,0),D('Tap water','You\'re riding, after all',0,0)]);}

/* ================= every frame ================= */
let _clubSeen=0;
function updateClub(dt,live){
  const s=CLUB.sh||(CLUB.sh=SHELLS.find(q=>q.type==='club')||null);if(!s)return;
  const x=bodyX(),z=bodyZ(),d=Math.hypot(s.fx-x,s.fz-z),inside=P.inside===s;CLUB.heard=null;
  if(CLUB.mopM)CLUB.mopM.rotation.y=.6+.42*Math.sin(FX.time.value*1.5);
  if(started){clubSound(dt,live,d,inside);clubMaud(dt);}
  if(CLUB.dance&&(!inside||!P.foot||live&&(keys['w']||keys['a']||keys['s']||keys['d']||keys['arrowup']||keys['arrowdown']||keys['arrowleft']||keys['arrowright'])))clubStop();
  if(MYSELF){MYSELF.walk.dance=CLUB.dance||EMO.m;clubLit(MYSELF.walk.g,inside&&CLUB.party>0);}
  for(const m of COOP.mates.values())clubLit(m.walk.g,CLUB.party>0&&m.s.foot&&m.s.inside&&Math.hypot(m.fx-s.x,m.fz-s.z)<11);
  if(d>190){if(CLUB.dyn)CLUB.dyn.visible=CLUB.ext.visible=false;clubFigure(0);return;}
  if(!CLUB.dyn)clubOpen();
  /* the beat, from what's coming out of the speakers if anything is */
  const pos=CLUB.heard!==null?CLUB.heard:djClock()??TT(),n=Math.floor(pos/CSTEP),pl=clubPlaying(n);CLUB.beat=(pos/CSTEP/4)%4096;
  const h=W.hour,pt=CLUB.party=Math.max(clubParty(h),djNight()),lv=CLUB.level=djCrowd(clubLevel(h)),nt=FX.night.value;
  CLUB.ext.visible=true;CLUB.neon.color.setScalar(lerp(.45,1,Math.max(nt,pt)));for(const m of CLUB.tubes)m.color.copy(m.userData.c).multiplyScalar(lerp(.35,1,Math.max(nt,pt)));
  CLUB.door.visible=pt>.05;CLUB.queue.forEach((q,k)=>q.visible=lv>.3+k*.16&&W.rain<.7);
  const seen=inside||d<34;CLUB.dyn.visible=seen;if(!seen){clubFigure(0);return;}
  /* lights: the palette goes with the tune, moving round one place every eight bars, easing over a bar */
  const E=pl.L.includes('k')?1:pl.L.includes('r')?.6+.35*(pl.bar&7)/7:.5;CLUB.energy+=(E-CLUB.energy)*Math.min(1,(dt||.016)*2);
  const pal=CLUBPAL[pl.T.hue],rot=pl.bar>>3,k1=Math.min(1,(dt||.016)*2.2),U=CFX,first=!CLUB.lit;CLUB.lit=1;for(let k=0;k<4;k++)U.uP.value[k].lerp(pal[(k+rot)%4],first?1:k1);
  U.uBeat.value=CLUB.beat;U.uParty.value=pt;U.uPulse.value=CLUB.calm?0:.45+.55*CLUB.energy;U.uSpin.value=(FX.time.value*.012)%1;
  const D=CLUB.calm?.5:.5+.5*Math.cos(CLUB.beat*6.28318),fc=U.uFC.value;fc.setRGB(0,0,0);for(let k=0;k<4;k++)fc.add(U.uP.value[k]);fc.multiplyScalar(.25*(.72+.28*D)*(.75+.25*CLUB.energy));
  const RM=ROOM_MATS.club.uniforms;RM.uAmb.value.setRGB(lerp(.62,.22,pt),lerp(.61,.17,pt),lerp(.60,.29,pt));RM.uLC.value.setRGB(lerp(.95,.10,pt),lerp(.97,.06,pt),lerp(1,.14,pt));
  CLUB.ball.rotation.y=U.uSpin.value*6.28318*6;
  {const im=CLUB.beams,q=CLUB.beat*(CLUB.calm?.12:.3927);im.visible=pt>.02;for(let k=0;k<4;k++){const O=U.uBO.value[k],T=U.uBT.value[k],a=q*(k%2?1:-1)+k*1.7;T.set(Math.sin(a)*3.6,.05,-.6+Math.cos(a*.75+k)*2.9);_pv.subVectors(O,T);const l=_pv.length();_pv.divideScalar(l);_pq.setFromUnitVectors(_pY,_pv);_pm4.compose(_pv.copy(O),_pq,_ps.set(1,l,1));im.setMatrixAt(k,_pm4);im.setColorAt(k,U.uP.value[k]);}im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;}
  if(CLUB.nowN!==pl.T.name){CLUB.nowN=pl.T.name;const c=CLUB.nowT.image.getContext('2d');c.fillStyle='#0a080e';c.fillRect(0,0,1024,96);c.fillStyle='#ff8ac0';c.font='800 44px Rubik, sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText('NOW PLAYING: '+pl.T.name.toUpperCase(),512,50);CLUB.nowT.needsUpdate=true;}
  clubFolk(dt,s,inside,pt,lv);clubFigure(dt);
  if(CLUB.dance&&!CLUB.calm&&!CLUB.third&&live){const q=CLUB.beat*Math.PI;rig.position.y-=VIEWK.k*.022*(.5+.5*Math.cos(q*2));rig.position.x+=VIEWK.k*Math.cos(FT.yaw)*.016*Math.sin(q);rig.position.z-=VIEWK.k*Math.sin(FT.yaw)*.016*Math.sin(q);leanG.rotation.z=VIEWK.k*.006*Math.sin(q);}
  /* a quiet word when you've danced with your mate a while */
  if(CLUB.dance&&live){let m=null;for(const q of COOP.mates.values())if(q.s.dance&&Math.hypot(q.fx-FT.x,q.fz-FT.z)<3)m=q;CLUB.pals=m?CLUB.pals+dt:0;if(CLUB.pals>8&&!told('dancefloor'))note('Crew','You and '+m.name+' own that floor');}
}
/* couriers wear materials lit by the sky, which leaves them black in here: while they're in the club at night each of
   those is swapped for a twin that also takes the room's colours, and swapped back after */
const _ctw=new Map();
function clubTwin(m){let t=_ctw.get(m);if(t)return t;t=m.clone();const was=m.onBeforeCompile,key=m.customProgramCacheKey();t.customProgramCacheKey=()=>'club'+key;
  t.onBeforeCompile=(sh,g)=>{was.call(m,sh,g);Object.assign(sh.uniforms,{uCLit:CFX.uParty,uCFl:CFX.uFC,uCPa:CFX.uP});sh.fragmentShader='uniform float uCLit;uniform vec3 uCFl,uCPa[4];\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    {vec3 cn=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz);totalEmissiveRadiance+=uCLit*.70*diffuseColor.rgb*(vec3(.30,.27,.36)+uCFl*(.55-.25*cn.y)+uCPa[0]*.55*max(0.,cn.x)+uCPa[1]*.55*max(0.,-cn.x)+vec3(.34,.32,.36)*max(0.,cn.y));}`);};
  t.userData={clubOf:m};_ctw.set(m,t);return t;}
function clubLit(g,on){if(!on&&!g.userData.club)return;g.userData.club=on;g.traverse(o=>{const m=o.isMesh&&o.material;if(!m||!m.isMeshPhongMaterial)return;if(on){if(!m.userData.clubOf)o.material=clubTwin(m);}else if(m.userData.clubOf)o.material=m.userData.clubOf;});}
/* people come and go behind your back, and budge up if you stand among them */
const _cf=new THREE.Frustum(),_cS=new THREE.Sphere(new THREE.Vector3(),1.1);
function clubFolk(dt,s,inside,pt,lv){
  const L=CLUB.folk,[mx,mz]=toLocal(s,bodyX(),bodyZ()),av=[];if(inside)av.push([mx,mz,.95]);for(const m of COOP.mates.values())if(m.s.foot&&Math.hypot(m.fx-s.x,m.fz-s.z)<11)av.push([...toLocal(s,m.fx,m.fz),.75]);
  /* nobody stands between you and the camera either */
  const see=CLUB.third&&CLUB.eye?toLocal(s,CLUB.eye.x,CLUB.eye.z):null;
  let chg=!CLUB.stocked;if((_clubSeen-=dt)<0||chg){_clubSeen=.4;camera.updateMatrixWorld();_cf.setFromProjectionMatrix(_pm4.multiplyMatrices(camera.projectionMatrix,_pm4.copy(camera.matrixWorld).invert()));let mv=inside?4:99;
    for(const p of L){const w=p.day?pt<.5:lv>p.t;if(w===p.on)continue;if(CLUB.stocked&&(mv<=0||inside&&_cf.intersectsSphere((_cS.center.set(...(([a,b])=>[a,s.y+1,b])(toWorld(s,p.x,p.z))),_cS))))continue;p.on=w;mv--;chg=true;}CLUB.stocked=1;CLUB.mop.visible=L.some(p=>p.mop&&p.on);}
  const n={};for(const k in CLUB.im)n[k]=0;
  for(const p of L){if(!p.on)continue;if(p.pose>=20&&p.pose<26){let tx=0,tz=0;if(see){const ux=mx-see[0],uz=mz-see[1],t=clamp(((p.x+p.dx-see[0])*ux+(p.z+p.dz-see[1])*uz)/(ux*ux+uz*uz+.01),-.15,1),a=see[0]+ux*t,b=see[1]+uz*t,ex=p.x+p.dx-a,ez=p.z+p.dz-b,q=Math.hypot(ex,ez);if(q<.8){const f=(.8-q)/Math.max(q,.05);tx+=ex*f;tz+=ez*f;}else if(q<1.1)p.hold=1;}
      for(const[a,b,r]of av){const ex=p.x+p.dx-a,ez=p.z+p.dz-b,q=Math.hypot(ex,ez);if(q<r+.05){const f=(r-q)/Math.max(q,.05);tx+=ex*f;tz+=ez*f;}else if(Math.hypot(p.x-a,p.z-b)<r)p.hold=1;}
      if(tx||tz){p.dx+=tx*Math.min(1,dt*5);p.dz+=tz*Math.min(1,dt*5);}else if(!p.hold){const q=Math.exp(-dt*1.5);p.dx*=q;p.dz*=q;}p.hold=0;}
    putPerson(CLUB.im[p.kind],n[p.kind]++,p,p.x+p.dx,p.y||0,p.z+p.dz,p.yaw||0,p.pose>=20?p.amp*(p.pose===26?1:.55+.45*CLUB.energy):0,p.pose);}
  for(const k in CLUB.im){const m=CLUB.im[k];m.count=n[k];m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iMisc.needsUpdate=true;if(chg)for(const a of['iTop','iLeg','iHair','iVar'])m.geometry.attributes[a].needsUpdate=true;}
}
/* you, as others see you, and a camera that goes round you with the mouse */
function clubFigure(dt){
  const on=CLUB.third&&CLUB.dance>0;if(!on){if(CLUB.me)CLUB.me.g.visible=false;CLUB.eye=null;return;}
  const key=COOP.col+'/'+LOOK.join();if(CLUB.meKey!==key){if(CLUB.me)scene.remove(CLUB.me.g);CLUB.meKey=key;{const kit=courierKit(LOOK,BIKECOLS[COOP.col][1]);CLUB.me=makeCourier({kit,seed:0});CLUB.me.g.scale.setScalar(cbTall(LOOK));}scene.add(CLUB.me.g);}
  const c=CLUB.me;c.g.visible=true;c.dance=CLUB.dance;clubLit(c.g,CLUB.party>0);c.g.position.set(FT.x,(FT.y||0)+.03,FT.z);c.g.rotation.y=CLUB.yaw;courierWalk(c,0,0,false);if(MYSELF)MYSELF.walk.g.visible=false;
  FT.pitch=clamp(FT.pitch,-.9,.45);const s=CLUB.sh,cp=Math.cos(FT.pitch),fx=-Math.sin(FT.yaw)*cp,fy=Math.sin(FT.pitch),fz=-Math.cos(FT.yaw)*cp,ty=(FT.y||0)+1.22;let r=2.7;
  for(;r>.9;r-=.1){const y=ty-fy*r-(FT.y||0),[a,b]=toLocal(s,FT.x-fx*r,FT.z-fz*r);if(Math.abs(a)<8.3&&b<6.3&&b>-6.3&&y>.35&&y<3.75&&(b>-3.3||y>1.6&&b>-3.8))break;}
  CLUB.eye=CLUB.eye||new THREE.Vector3();CLUB.eye.set(FT.x-fx*r,ty-fy*r,FT.z-fz*r);rig.position.copy(CLUB.eye);leanG.rotation.z=0;}
/* Maud mentions it, one evening once you've a few deliveries behind you */
function clubMaud(dt){
  if(MSG.step!==9||(P.done||0)<3||MSG.told.club||P.job||COOP.ride||MSG.q.dispatch.length||MSG.opt.dispatch.length||!(W.hour>19.2&&W.hour<24))return;
  if((CLUB.mt=(CLUB.mt||0)+dt)<14)return;told('club');if(P.inside===CLUB.sh)return;
  tell('dispatch',['That\'s plenty for one day, if you ask me. There\'s a club in the middle of Aldbury, The Velvet Gasket. Proper light-up dance floor, open till three.','Nothing stronger than ginger fizz while you\'ve got the bike, mind.'],[['Put it on my GPS',()=>{const p=placeList().find(q=>q.k==='club');if(p)MSG.way=p.way;tell('dispatch',['Done. Have a dance for me.']);},'club'],['My dancing days are over',()=>tell('dispatch',['Nonsense. Nobody\'s looking.']),'club']]);}
