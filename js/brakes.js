/* ---------- what braking sounds like ----------
   A touch on the lever, a proper stop and an emergency aren't the same thing, so they don't sound the same. BRK.w goes up the longer and the faster you're braking:
     a touch         the pads on the discs, a soft breath of a sound, and nothing else
     a proper stop   the pads, louder, and the front tyre starting to work: the skid clip slowed down and muffled
     an emergency    hard, from speed, held: the tyre really complaining. Or the back wheel locked (Space), which always does
   Same recordings as ever (brake-skid), played at another pitch, through a filter, and let go of as soon as the lever is. Called every frame by main.js */
const BRK={w:0,t:0,n:null,s:null,lvl:0,v0:0};
function brakePads(){const ac=audio.ac,b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=b.getChannelData(0);let a=0;for(let i=0;i<d.length;i++){a=a*.6+(Math.random()*2-1)*.4;d[i]=a;}const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.Q.value=.8;g.gain.value=0;s.connect(f);f.connect(g);g.connect(audio.sfxBus);s.start();return{f,g};}
/* a tyre: how hard is 1 for scuffing, 2 for the lot */
function brakeTyre(lvl,v,wet,lock){if(!SFX['brake-skid'])return;clipPlay('brake-skid',.3,src=>{const ac=audio.ac,f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;f.type='lowpass';f.frequency.value=(lvl>1?5200:1150)*(wet?.55:1);src.playbackRate.value=(lvl>1?.86+.16*clamp((v-20)/30,0,1):.60+.10*Math.random())*(lock?.9:1);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((lvl>1?.30+.28*clamp((v-14)/32,0,1):.34)*(wet?.6:1),t+(lvl>1?.05:.16));src.connect(f);f.connect(g);g.connect(audio.sfxBus);BRK.s={g,at:t,lvl};});}
function brakeSnd(dt,brk,hb,v,wet){if(!audio||!audio.sfxBus)return;const ac=audio.ac,t=ac.currentTime,on=brk||hb,B=BRK;if(!B.n)B.n=brakePads();
  if(on&&v>1.5){if(!B.t)B.v0=v;B.t+=dt;}else{B.t=0;B.lvl=0;}
  /* 0 to 1: how much of an emergency it is */const w=on?smooth(12,40,v)*smooth(.10,.85,B.t):0;B.w+=(w-B.w)*Math.min(1,dt*8);
  const k=on&&v>1.5&&!W.mute?(.05+.13*B.w+.05*smooth(0,.3,B.t))*smooth(1.5,9,v):0;B.n.g.gain.setTargetAtTime(k,t,on?.06:.09);B.n.f.frequency.setTargetAtTime(420+v*26,t,.1);
  /* let go, and the tyre stops */if(B.s&&(!on||v<2)){B.s.g.gain.cancelScheduledValues(t);B.s.g.gain.setTargetAtTime(0,t,.07);B.s=null;}
  if(W.mute||!on)return;
  if(hb&&v>5&&B.lvl<2){B.lvl=2;brakeTyre(2,v,wet,true);return;}
  if(!brk)return;
  /* a proper stop has the tyre muttering; only a hard one, from real speed and kept on, has it shouting */
  if(B.lvl<1&&B.t>.42&&v>13&&v<30){B.lvl=1;brakeTyre(1,v,wet);}
  else if(B.lvl<2&&B.v0>27&&B.t>(B.v0>36?.38:.62)&&v>17){B.lvl=2;brakeTyre(2,v,wet);}}
