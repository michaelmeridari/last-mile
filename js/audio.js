/* ---------- audio ----------
   Clips come from sounds/manifest.json (made by tools/sounds/make_sounds.mjs with ElevenLabs).
   Any clip that is missing falls back to a simple synth engine, so the game always has sound. */
let audio=null;const SFX={};const lastPlay={};
/* The short clips are fetched and unpacked when they're first wanted, not at the start: unpacked, all of them together come to
   over 200 MB. SFX[name] is there from the start for every clip there is, as a list that's empty until then, so if(SFX[name]) still
   means "is there a recording of this?". CLIP_FIRST are the ones you'd notice being a moment late. When a lot has been unpacked, the
   ones nobody has asked for in a while go again. */
const CLIP_FIRST=['engine-idle','engine-low','engine-mid','engine-high','engine-start','gear-up','brake-skid','wind-loop','step-pave','step-wood','step-grass','shop-bell','phone-buzz','phone-pop','indicator-tick','crash','car-engine','truck-engine','splash','delivery-done','fuel-pump'];
const CLIPS={get:null,bytes:0,max:90e6};
async function loadClips(ac){
  let man;try{const r=await fetch('sounds/manifest.json');if(!r.ok)return;man=await r.json();}catch(_){return;}
  /* the Claude copy keeps its short clips together in a few big files (tools/sounds/pack.py): _pack says where each one is */
  const pk=man._pack||{},PB={};CLIPS.packed=f=>!!pk[f];delete man._pack;audio.man=man;
  CLIPS.get=async f=>{const p=pk[f];if(p){const b=await(PB[p[0]]||(PB[p[0]]=fetch('sounds/'+p[0]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).catch(e=>{PB[p[0]]=null;throw e;})));return b.slice(p[1],p[1]+p[2]);}const r=await fetch('sounds/'+f);if(!r.ok)throw r.status;return r.arrayBuffer();};
  for(const n in man)if(!n.startsWith('radio-')&&(man[n].files||[]).length)SFX[n]=Object.assign([],{name:n,files:man[n].files,job:null,held:0,at:0});
  if(audio){buildLoops();CLIP_FIRST.forEach(clipWant);}
}
/* have this clip's recordings ready: a promise of the list, empty if they couldn't be had. Asked for again later, it tries again */
function clipWant(name){const b=SFX[name];if(!b)return Promise.resolve([]);b.at=performance.now();if(b.length||!b.files)return Promise.resolve(b);if(b.job)return b.job;
  return b.job=Promise.all(b.files.map(async f=>{try{return await audio.ac.decodeAudioData(await CLIPS.get(f));}catch(e){if(e===404)b.gone=(b.gone||0)+1;return null;}})).then(l=>{l=l.filter(Boolean);b.push(...l);for(const q of l)CLIPS.bytes+=q.length*q.numberOfChannels*4;
    if(!l.length&&b.gone===b.files.length)delete SFX[name];if(CLIPS.bytes>CLIPS.max)clipTidy();if(!l.length)setTimeout(()=>b.job=null,8000);else b.job=null;return b;});}
/* the longest unused go first, but nothing from the last two minutes and nothing that's part of a loop */
function clipTidy(){const now=performance.now();for(const b of Object.values(SFX).filter(b=>b.files&&b.length&&!b.held&&now-b.at>12e4&&!CLIP_FIRST.includes(b.name)).sort((a,b)=>a.at-b.at)){if(CLIPS.bytes<CLIPS.max*.7)break;for(const q of b)CLIPS.bytes-=q.length*q.numberOfChannels*4;b.length=0;}}
const clipPick=b=>b[Math.floor(Math.random()*b.length)];
/* a loop that only sends for its clip when it's first turned up. on(src): once it's there, before it starts; gives back where to start it */
function clipLoop(name,l,on){const b=SFX[name],{src,g}=l;let st=0;src.loop=true;src.stop=()=>{if(st===2){delete src.stop;src.stop();b.held--;}st=3;};
  const go=()=>{if(st)return;st=1;clipWant(name).then(()=>{if(st===3)return;if(!b.length){st=0;return;}b.held++;src.buffer=clipPick(b);const at=on?on(src):0;src.start(0,at);st=2;});};
  if(b.length)go();else{const P_=l.gain=g.gain,f=P_.setTargetAtTime;P_.setTargetAtTime=function(v,t,c){if(v>.0008&&!st)go();return f.call(P_,v,t,c);};}
  return l;}
function loopLayer(name){
  const ac=audio.ac;if(!SFX[name])return null;
  const src=ac.createBufferSource(),g=ac.createGain();g.gain.value=0;src.connect(g);g.connect(audio.sfxBus);return clipLoop(name,{src,g});
}
function buildLoops(){
  audio.L={};for(const n of['engine-idle','engine-low','engine-mid','engine-high','wind-loop','rain-loop','fuel-pump'])audio.L[n]=loopLayer(n);
  engineTone();   /* each bike's own voice: stable.js */
  audio.clipEngine=!!(audio.L['engine-low']||audio.L['engine-mid']);
  if(audio.clipEngine)audio.g.gain.value=0;
  if(!P.foot)sfx('engine-start',.8,0,5);
  audio.voices=[];
  for(const[type,n]of[['car-engine',4],['truck-engine',2]])for(let i=0;i<n;i++){
    if(!SFX[type])continue;const ac=audio.ac;
    const src=ac.createBufferSource();src.loop=true;src.loopStart=0;
    const g=ac.createGain();g.gain.value=0;const pan=makePanner();
    src.connect(g);g.connect(pan);pan.connect(audio.sfxBus);{const b=SFX[type];clipWant(type).then(()=>{if(!b.length)return;b.held++;src.buffer=b[i%b.length];src.start(0,Math.random()*src.buffer.duration);});}
    audio.voices.push({type,src,g,pan,veh:null,lastD:0});
  }
}
function makePanner(){const p=audio.ac.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=6;p.rolloffFactor=1.3;p.maxDistance=400;return p;}
function setPos(node,x,y,z){if(node.positionX){node.positionX.value=x;node.positionY.value=y;node.positionZ.value=z;}else node.setPosition(x,y,z);}
function sfxAt(name,vol,x,y,z,cool){
  if(!audio||W.mute||!SFX[name])return;const now=audio.ac.currentTime;
  if(cool&&lastPlay[name]&&now-lastPlay[name]<cool)return;lastPlay[name]=now;
  clipPlay(name,.5,src=>{const g=audio.ac.createGain();g.gain.value=vol;const pan=makePanner();setPos(pan,x,y,z);
    src.connect(g);g.connect(pan);pan.connect(audio.sfxBus);});
}
/* play one of a clip's recordings, now or as soon as it's come, if that's within `late` seconds: any later and the moment has gone */
function clipPlay(name,late,wire){const b=SFX[name],go=()=>{const src=audio.ac.createBufferSource();src.buffer=clipPick(b);wire(src);src.start();};
  if(b.length){b.at=performance.now();go();return;}const t=performance.now();clipWant(name).then(()=>{if(b.length&&performance.now()-t<late*1000)go();});}
const _f=new THREE.Vector3(),_u=new THREE.Vector3();
function updateTrafficAudio(cam){
  if(!audio||!audio.voices)return;const L2=audio.ac.listener,t=audio.ac.currentTime;
  cam.getWorldDirection(_f);_u.set(0,1,0).applyQuaternion(cam.getWorldQuaternion(new THREE.Quaternion()));
  const cp=cam.getWorldPosition(new THREE.Vector3());
  if(L2.positionX){L2.positionX.value=cp.x;L2.positionY.value=cp.y;L2.positionZ.value=cp.z;L2.forwardX.value=_f.x;L2.forwardY.value=_f.y;L2.forwardZ.value=_f.z;L2.upX.value=_u.x;L2.upY.value=_u.y;L2.upZ.value=_u.z;}
  else{L2.setPosition(cp.x,cp.y,cp.z);L2.setOrientation(_f.x,_f.y,_f.z,_u.x,_u.y,_u.z);}
  for(const type of['car-engine','truck-engine']){
    const vs=audio.voices.filter(v=>v.type===type);if(!vs.length)continue;
    const near=traffic.filter(v=>v.truck===(type==='truck-engine')).map(v=>({v,d:Math.hypot(v.mesh.position.x-cp.x,v.mesh.position.z-cp.z)})).filter(o=>o.d<160).sort((a,b)=>a.d-b.d).slice(0,vs.length).map(o=>o.v);
    for(const vc of vs){if(vc.veh&&!near.includes(vc.veh))vc.veh=null;}
    for(const veh of near){if(vs.some(vc=>vc.veh===veh))continue;const free=vs.find(vc=>!vc.veh);if(free){free.veh=veh;free.lastD=-1;}}
    for(const vc of vs){
      if(!vc.veh){vc.g.gain.setTargetAtTime(0,t,.3);continue;}
      const m=vc.veh.mesh.position;setPos(vc.pan,m.x,1,m.z);
      const d=Math.hypot(m.x-cp.x,m.z-cp.z);const closing=vc.lastD<0?0:(vc.lastD-d)/Math.max(.016,1/60);vc.lastD=d;
      const dop=clamp(343/(343-clamp(closing,-60,60)),.8,1.25);
      vc.src.playbackRate.setTargetAtTime((.75+vc.veh.speed/45)*dop,t,.1);
      vc.g.gain.setTargetAtTime(type==='truck-engine'?1.1:.8,t,.3);
    }
  }
}

/* radio */
/* what's on the dial depends on the country you're in: the same places on it, so whatever you were tuned to turns into somebody local */
const STATION_SETS={aldmoor:[
  {key:'aldmoor',f:88.4,name:'Aldmoor FM',tag:'Night drive synthwave'},
  {key:'kestrel',f:92.1,name:'KBR FM',tag:'Kestrel Bay Radio · chill'},
  {key:'moorland',f:96.7,name:'Moorland Rock',tag:'Road rock'},
  {key:'fenmoor',f:101.3,name:'Fenmoor Country',tag:'Country and Americana'},
  {key:'larch',f:105.6,name:'Larch Classics',tag:'Classical'}],
 norvale:[
  {key:'varnholt',f:88.4,name:'Radio Varnholt',tag:'Northern folk and slow roads'},
  {key:'piste',f:92.1,name:'Piste FM',tag:'Après-ski all day'},
  {key:'klarsee',f:96.7,name:'Klarsee Quiet',tag:'Piano, ice and not much talking'},
  {key:'grubenau',f:101.3,name:'Grubenau Brass',tag:'The miners\' band and friends'}],
 dalmalio:[      /* made from tools/sounds/prompts.json. Until then Aldmoor's come in over the water */
  {key:'portamare',f:88.4,name:'Radio Portamare',tag:'Sun, sea and Giulia\'s uncle'},
  {key:'ondablu',f:92.1,name:'Onda Blu',tag:'Slow. Then slower'},
  {key:'festa',f:96.7,name:'Festa FM',tag:'Live from Festamar'},
  {key:'nonna',f:101.3,name:'Nonna\'s Kitchen',tag:'Recipes, music, disappointment'}],
 yunhai:[
  {key:'lanshu',f:88.4,name:'Radio Lanshu',tag:'Strings, flutes and the time'},
  {key:'cloudsea',f:92.1,name:'Cloud Sea',tag:'Very quiet. It is on'},
  {key:'teahouse',f:101.3,name:'The Tea House',tag:'Stories, and people stirring'}],
 altanuur:[      /* one, for all of it, and for Tamarrakh and Isenhalm if they hold the aerial up. Every note's worked out by tools/folk/folk.c */
  {key:'steppe',f:88.4,name:'Steppe Folk',tag:'Horse-head fiddle, throat singing, wind'}]};
const STATIONS=STATION_SETS.aldmoor.slice();let radioLand='aldmoor',radioChk=0;
const onAir=k=>{const fl=radioFiles(k);return!!(fl&&fl.tracks.length);};
function radioCountry(){let l=landOf(bodyX(),bodyZ());if(l==='tamarrakh'||l==='isenhalm')l='altanuur';if(!STATION_SETS[l])l='aldmoor';
  if(l===radioLand||!audio.man)return;
  /* a local station with no music yet leaves its place on the dial to Aldmoor's, coming in over the border */
  const L=l==='altanuur'?(onAir('steppe')?STATION_SETS.altanuur:STATION_SETS.aldmoor).slice(0,1):l==='aldmoor'?STATION_SETS.aldmoor.slice():STATION_SETS.aldmoor.map(a=>STATION_SETS[l].find(s=>s.f===a.f&&onAir(s.key))||(STATION_SETS[l].every(s=>onAir(s.key))?null:a)).filter(Boolean);
  radioHush();radio.st=-1;radio.cur=null;radio.el.pause();radioLand=l;STATIONS.splice(0,STATIONS.length,...L);radio.dirty=true;}
const FMIN=87.5,FMAX=108,OFF_BELOW=87.8;
const radio={st:-1,freq:FMIN,el:null,dialOpen:false,dirty:true,sig:0,stat:0};
function radioFiles(k){const m=audio&&audio.man;if(!m)return null;const tracks=[];for(let i=1;i<=9;i++){const e=m['radio-'+k+'-'+i];if(e)tracks.push(...e.files);}const djs=[];for(let i=1;i<=12;i++){const e=m['radio-'+k+'-dj-'+i];if(e)djs.push(...e.files);}const id=m['radio-'+k+'-ident'];return{tracks,djs,ident:id?id.files:[]};}
function radioSetup(){
  if(radio.el||!audio)return;const ac=audio.ac,el=new Audio();el.preload='auto';radio.el=el;
  const src=ac.createMediaElementSource(el);const f=ac.createBiquadFilter();f.type='peaking';f.frequency.value=2500;f.gain.value=3;
  const sig=ac.createGain();sig.gain.value=0;const g=ac.createGain();g.gain.value=.55;
  radio.inp=f;src.connect(f);f.connect(sig);sig.connect(g);const pn=radio.pan=ac.createStereoPanner?ac.createStereoPanner():null;if(pn){g.connect(pn);pn.connect(audio.master);}else g.connect(audio.master);radio.g=g;radio.sigG=sig;
  /* static between stations: filtered noise */
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ns=ac.createBufferSource();ns.buffer=nb;ns.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=.6;
  const sg=ac.createGain();sg.gain.value=0;ns.connect(bp);bp.connect(sg);sg.connect(g);ns.start();radio.statG=sg;
  el.addEventListener('ended',radioNext);
}
/* A station's on whether anybody's listening or not, and it's the same for everybody: what's playing depends only on the station and what time it really is,
   in six hours at a time, worked out from the length of every file (js/radiolen.js). RCLK.off: how far your computer's clock is from the keeper's (coop.js) */
const DUR={},RCLK={off:0,at:0,fix:0},RPLAN={},RSPAN=21600;
const guessDur=f=>RADIO_LEN[f]||DUR[f]||(f.includes('-dj-')?16:f.includes('-ident')?6:130),radioNow=()=>Date.now()/1000+RCLK.off;
function buildQueue(fl,rnd_){const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd_()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},q=[],sh=mix(fl.tracks),dj=mix(fl.djs);
  for(const tr of sh){q.push(tr);const r=rnd_();
    if(dj.length&&r<.45)q.push(dj.pop());else if(dj.length&&r<.7&&fl.ident.length)q.push(fl.ident[0],dj.pop());else if(fl.ident.length)q.push(fl.ident[0]);}
  return q;}
/* what's on at a moment: {f, t0: when it started} */
function radioOn(k,t){const fl=radioFiles(k);if(!fl||!fl.tracks.length)return null;const B=Math.floor(t/RSPAN);let p=RPLAN[k];
  if(!p||p.B!==B||p.n!==fl.tracks.length){const r=mulberry(shiftHash(k)+B*7919);p=RPLAN[k]={B,n:fl.tracks.length,L:[]};let u=0;while(u<RSPAN)for(const f of buildQueue(fl,r)){p.L.push([f,u]);u+=guessDur(f);if(u>=RSPAN)break;}}
  const u=t-B*RSPAN;let i=p.L.length-1;while(i&&p.L[i][1]>u)i--;return{f:p.L[i][0],t0:B*RSPAN+p.L[i][1]};}
/* what's packed (the Claude copy's presenters and jingles) is unpacked and played from memory; everything else streams */
function radioHush(){const b=radio.buf;radio.buf=null;if(b&&b.s){b.s.onended=null;try{b.s.stop();}catch(_){}b.s.disconnect();}}
const radioPos=()=>radio.buf?radio.buf.s?radio.buf.at+audio.ac.currentTime-radio.buf.t0:radio.buf.at:radio.el.currentTime||0;
function playFile(f,at){radioHush();radio.cur=f;
  if(CLIPS.packed&&CLIPS.packed(f)){radio.el.pause();const b=radio.buf={at:at||0,s:null,t0:0};CLIPS.get(f).then(d=>audio.ac.decodeAudioData(d)).then(q=>{DUR[f]=q.duration;if(radio.buf!==b)return;b.at=Math.min(radioWant(b.at),Math.max(0,q.duration-.5));const s=b.s=audio.ac.createBufferSource();s.buffer=q;s.connect(radio.inp);s.onended=()=>{if(radio.buf===b){radio.buf=null;radioNext();}};b.t0=audio.ac.currentTime;s.start(0,b.at);}).catch(()=>setTimeout(()=>{if(radio.buf===b){radio.buf=null;radioNext();}},3000));return;}
  /* the whole file first: only then can it be started part way through, whatever sort of server it comes from */
  radio.el.pause();const go=src=>{if(radio.cur!==f||radio.buf)return;const el=radio.el;if(radio.url)URL.revokeObjectURL(radio.url);radio.url=src.startsWith('blob:')?src:null;el.src=src;
    el.addEventListener('loadedmetadata',()=>{if(radio.cur!==f)return;DUR[f]=el.duration;const w=radioWant(at||0);if(w>.3)try{el.currentTime=Math.min(w,el.duration-.5);}catch(_){}},{once:true});
    el.addEventListener('playing',()=>{if(radio.cur===f)radioTrue(.2);},{once:true});el.play().catch(()=>{});};
  fetch('sounds/'+f).then(r=>r.ok?r.blob():Promise.reject()).then(b=>go(URL.createObjectURL(b.type?b:new Blob([b],{type:'audio/mpeg'})))).catch(()=>go('sounds/'+f));}
/* where it ought to be by now, and putting it there if it's further out than that */
const radioWant=el=>radio.on?Math.max(0,radioNow()-radio.on.t0):el;
function radioTrue(by){const o=radio.on;if(!o||radio.cur!==o.f)return;const w=radioWant(0),n=guessDur(o.f);if(w>n-1.5||Math.abs(radioPos()-w)<by)return;
  if(radio.buf){if(radio.buf.s)playFile(o.f,w);}else if(radio.el.readyState>1)try{radio.el.currentTime=w;}catch(_){}}
function radioNext(){if(radio.st<0)return;/* a file that's done a moment before its time is up is still done */let o=radioOn(STATIONS[radio.st].key,radioNow());if(!o)return;if(radio.cur===o.f&&o.t0+guessDur(o.f)-radioNow()<2.5)o=radioOn(STATIONS[radio.st].key,o.t0+guessDur(o.f)+.05)||o;
  radio.on=o;const at=radioNow()-o.t0;playFile(o.f,at>.3?at:0);}
function nearestStation(f){let b=-1,bd=1e9;STATIONS.forEach((s,i)=>{const d=Math.abs(s.f-f);if(d<bd){bd=d;b=i;}});return{i:b,d:bd};}
function tune(df){radio.freq=Math.round(clamp(radio.freq+df,FMIN,FMAX)*10)/10;radio.dirty=true;}
/* called every frame: which station the dial is on, and how clean the signal is */
function updateRadio(dt){
  if(!audio)return;radioSetup();if(!radio.el)return;
  hrTick();swTick();if((radioChk-=dt)<0){radioChk=.5;radioCountry();}
  const off=radio.freq<OFF_BELOW,n=nearestStation(radio.freq);
  const st=!off&&n.d<.6?n.i:-1;
  if(st!==radio.st){radio.st=st;radio.cur=null;radio.dirty=true;
    radioHush();if(st>=0)radioNext();else radio.el.pause();}
  /* it drifts, if your computer's had a hard time of it, or been asleep */if(st>=0&&(RCLK.at-=dt)<0){RCLK.at=3;if(performance.now()-RCLK.fix>15000&&radio.cur&&(radio.buf?radio.buf.s:!radio.el.paused)&&Math.abs(radioPos()-radioWant(0))>1){RCLK.fix=performance.now();const o=radioOn(STATIONS[st].key,radioNow());if(o&&o.f!==radio.cur)radioNext();else radioTrue(.8);}}
  const t=audio.ac.currentTime;
  let clean=st>=0?1-clamp((n.d-.12)/.45,0,1):0,air=radioAir();      /* Tortanya: how much signal there is, coming and going */
  if(air<1)air*=1-(1-air)*.75*Math.pow(.5+.5*Math.sin(t*1.7+Math.sin(t*.61)*3),2);clean*=air;
  radio.sigG.gain.setTargetAtTime(st>=0?(.25+.75*clean)*Math.min(1,air*1.6):0,t,.08);
  radio.statG.gain.setTargetAtTime(off?0:(st>=0?(1-clean)*.35:.28),t,.08);
}
function radioLabel(){
  if(radio.freq<OFF_BELOW)return'Radio off';
  if(radioAir()<.06)return'Nothing but static';
  return radio.st>=0?STATIONS[radio.st].name:radio.freq.toFixed(1)+' FM';
}
/* on foot there's no dial: Q hops to the next station */
/* it's bolted to the bike: 1 beside it, nothing by twenty metres off, and a wall or a floor in between takes most of it */
function radioNear(){if(!P.foot)return 1;if(HR.live)return hrNear();const d=Math.hypot(P.pos.x-FT.x,P.pos.z-FT.z),k=1-smooth(1.5,20,d);return k*k*(P.inside||HM.cur?.3:1)*(Math.abs(P.pos.y-(FT.y||0))>2.4?.4:1);}
function radioHop(){const n=nearestStation(radio.freq);const i=radio.freq<OFF_BELOW?0:(radio.st>=0?radio.st+1:n.i);
  if(i>=STATIONS.length){radio.freq=FMIN;toast('Radio off');}else{radio.freq=STATIONS[i].f;}radio.dirty=true;}
function sfx(name,vol=1,cool=0,late=.5){
  if(!audio||W.mute||!SFX[name])return;const now=audio.ac.currentTime;
  if(cool&&lastPlay[name]&&now-lastPlay[name]<cool)return;lastPlay[name]=now;
  clipPlay(name,late,src=>{const g=audio.ac.createGain();g.gain.value=vol;src.connect(g);g.connect(hpOn()?audio.phones:audio.sfxBus);});
}
/* headphones, plugged into the laptop: while you're at it you hear that and nothing else (js/laptop.js has the button) */
const HPH={on:false};try{HPH.on=localStorage.getItem('lm-headph')==='1';}catch(_){}
const hpOn=()=>HPH.on&&typeof LT!=='undefined'&&LT.on&&LT.up;
function initAudio(){
  try{const ac=new (window.AudioContext||window.webkitAudioContext)();
    const master=ac.createGain();master.connect(ac.destination);const sfxBus=ac.createGain();sfxBus.connect(master);const phones=ac.createGain();phones.connect(ac.destination);
    const o1=ac.createOscillator(),o2=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();
    o1.type='sawtooth';o2.type='square';o2.detune.value=-1200;f.type='lowpass';f.frequency.value=600;g.gain.value=0;
    o1.connect(f);o2.connect(f);f.connect(g);g.connect(sfxBus);o1.start();o2.start();
    audio={ac,master,phones,sfxBus,o1,o2,f,g,L:{},clipEngine:false};ac.resume?.();loadClips(ac);
  }catch(_){audio=null;}
}
function updateAudio(dt,thr,gear,frac,live,refuel){
  if(!audio)return;const t=audio.ac.currentTime,on=!W.mute&&live;
  audio.master.gain.setTargetAtTime(W.mute||hpOn()?0:VOL.master,t,.08);audio.phones.gain.value=W.mute?0:VOL.master*VOL.sfx;audio.sfxBus.gain.setTargetAtTime(live?VOL.sfx:0,t,.08);
  const set=(n,v,rate)=>{const l=audio.L[n];if(!l)return;l.g.gain.setTargetAtTime(v,t,.12);if(rate)l.src.playbackRate.setTargetAtTime(rate,t,.08);};
  const eng=P.foot?0:1;
  if(audio.clipEngine){
    const e=clamp(P.v/BT.rev,0,1)*.75+thr*.25;const sp=FLEET[FLT.on].snd.p||1,rate=(.85+frac*.4)*sp;
    const w=c=>Math.max(0,1-Math.abs(e-c)/.34);
    set('engine-idle',eng*.55*(P.v<2?1:w(0)),sp);set('engine-low',eng*.6*w(.33),rate);set('engine-mid',eng*.6*w(.66),rate);set('engine-high',eng*.6*w(1),rate);
    if(FLT.on)toneTick(e,t);
  } else {
    const fq=48+frac*90+gear*8;
    audio.o1.frequency.setTargetAtTime(fq,t,.05);audio.o2.frequency.setTargetAtTime(fq,t,.05);
    audio.f.frequency.setTargetAtTime(400+thr*900+P.v*8,t,.08);audio.g.gain.setTargetAtTime(eng*(.035+thr*.05),t,.1);
  }
  set('wind-loop',Math.max(.7*Math.pow(clamp(P.v/58,0,1),1.6),.34*Math.max(0,STORM.gust)*(P.inside?.12:1)));
  set('rain-loop',(typeof snowPart==='function'?.5*(1-snowPart(bodyX(),bodyY(),bodyZ())):.5)*W.rain*(1+.45*STORM.k)*(P.inside?.35:CPK.down?.2:1));
  set('fuel-pump',refuel?.5:0);
  updateRadio(dt);
  if(radio.g)radio.g.gain.setTargetAtTime(VOL.radio*1.5*(P.foot?.9*radioNear():1-.2*clamp(P.v/58,0,1))*clubHush()*cineHush(),t,.2);
  if(radio.pan){let p=0;if(P.foot){const R=HR.live?HR.at:P.pos,x=R.x-FT.x,z=R.z-FT.z,l=Math.hypot(x,z);p=l<.5?0:(Math.cos(FT.yaw)*x-Math.sin(FT.yaw)*z)/l*.7*smooth(.5,4,l);}radio.pan.pan.setTargetAtTime(p,t,.12);}
  if(radio.held&&!paused){const h=radio.held;radio.held=null;if(radio.st>=0&&radio.cur===h[0])playFile(...h);}else if(radio.buf&&paused){radio.held=[radio.cur,radioPos()];radioHush();}
  if(radio.el&&radio.st>=0&&!radio.buf&&!radio.held){if(paused&&!radio.el.paused)radio.el.pause();else if(!paused&&radio.el.paused&&radio.el.src)radio.el.play().catch(()=>{});}
  if(radio.statG&&paused)radio.statG.gain.setTargetAtTime(0,t,.05);
}
