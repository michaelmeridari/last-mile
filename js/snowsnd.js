/* ---------- what snow sounds like under skis ----------
   The recordings were a hiss (nearly all of it up where a radio's static is) and a scrape that came and went by itself, whatever you were doing. This is made here instead, once: noise for the slide, and thousands of tiny
   grains breaking, which is what makes it snow and not wind. Three loops: 'run' packed snow, 'edge' an edge biting, 'deep' off the piste. skiSound (js/ski.js) plays them by speed, by how hard you turn, and lower and duller for a board */
const SNW={b:{}};
function snowBuf(kind){if(SNW.b[kind])return SNW.b[kind];const ac=audio.ac,sr=ac.sampleRate,n=Math.floor(sr*4.2),fd=Math.floor(sr*.2),x=new Float32Array(n+fd),r=mulberry(kind.length*977+kind.charCodeAt(0));
  const K={run:{lo:240,hi:2300,g:.55,n:900,gf:[700,2600],ga:.50,body:.35,bf:170},edge:{lo:420,hi:3600,g:.62,n:1700,gf:[1100,3900],ga:.70,body:.30,bf:230},deep:{lo:90,hi:760,g:.95,n:260,gf:[260,900],ga:.30,body:.70,bf:110}}[kind];
  /* the slide: noise between two corners, breathing a little */const a1=1-Math.exp(-6.2832*K.hi/sr),a0=1-Math.exp(-6.2832*K.lo/sr),ab=1-Math.exp(-6.2832*K.bf/sr);let l1=0,l2=0,h=0,b1=0,b2=0,br=1,bt=1;
  for(let i=0;i<x.length;i++){if(i%512===0)bt=.80+.40*r();br+=(bt-br)*.0006;const w=r()*2-1;l1+=(w-l1)*a1;l2+=(l1-l2)*a1;h+=(l2-h)*a0;b1+=(w-b1)*ab;b2+=(b1-b2)*ab;x[i]=((l2-h)*K.g*2.2+b2*K.body*5)*br;}
  /* the grains: each one a click with a pitch, gone in a few thousandths of a second */
  const N=Math.floor(K.n*x.length/sr);for(let k=0;k<N;k++){const at=Math.floor(r()*(x.length-900)),f=K.gf[0]*Math.pow(K.gf[1]/K.gf[0],r()),d=.0012+.0045*r()*r(),am=K.ga*.16*Math.exp(1.1*(r()+r()+r()-1.5)),w=6.2832*f/sr,m=Math.min(900,Math.floor(d*6*sr)),p=r()*6.28;for(let i=0;i<m;i++)x[at+i]+=am*Math.sin(p+w*i)*Math.exp(-i/(d*sr))*Math.min(1,i/6);}
  const b=ac.createBuffer(1,n,sr),o=b.getChannelData(0);let e=0;for(let i=0;i<n;i++){const q=i<fd?i/fd:1;o[i]=x[i]*Math.sqrt(q)+(q<1?x[n+i]*Math.sqrt(1-q):0);e+=o[i]*o[i];}e=.16/Math.sqrt(e/n);for(let i=0;i<n;i++)o[i]=Math.tanh(o[i]*e);return SNW.b[kind]=b;}
function snowLoop(kind){const ac=audio.ac,src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=snowBuf(kind);src.loop=true;f.type='lowpass';f.frequency.value=3000;f.Q.value=.3;g.gain.value=0;src.connect(f);f.connect(g);g.connect(audio.sfxBus);src.start(0,Math.random()*3);return{src,f,g};}
