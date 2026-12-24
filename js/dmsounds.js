/* What Dalmalio sounds like when you stop: the fountain at Portamare, swifts over the roofs on a hot evening, a scooter somewhere,
   a shutter against a wall, the hens at Mezzaluna and the one who thinks it's his job to wake them, a cat you've made a friend of.
   Each has its own recording (tools/sounds/prompts.json); without one there's just quiet. */
const DMSN={t:0,near:false,pl:null,once:6,crow:0,purr:null};
DMTICKS.push((dt,live)=>{if(!audio||!audio.L)return;const S=DMSN,x=bodyX(),z=bodyZ();
  if((S.t-=dt)<0){S.t=.5;const p=placeOf(x,z);S.pl=landOf(x,z)==='dalmalio'&&Math.hypot(p.x-x,p.z-z)<p.R?p:null;S.f=Math.hypot(x-38400,z+7666);const h=DMHOUSE.dmtrullo;S.h=h?Math.hypot(h.x-x,h.z-z):1e9;}
  const on=live&&!W.mute,H=W.hour,out=P.inside?.25:1,dry=1-W.rain;
  if(S.f<90)dmrdHum('fnt','fountain',38400,DMSQ.S.y+1.6,-7666,on?.55*out:0,1);
  /* swifts, from six until it's nearly dark */
  const sw=smooth(17.2,18.4,H)*smooth(21.3,20.6,H)*dry;if(S.pl&&sw>.02){const a=S.sa=(S.sa||0)+dt*.5;dmrdHum('swf','swifts',x+Math.cos(a)*22,bodyY()+26,z+Math.sin(a*1.3)*22,on?.9*sw*out:0,1);}
  if(S.h<70&&H>6.5&&H<20.5){const h=DMHOUSE.dmtrullo,[a,b]=toWorld(h,13,14);dmrdHum('hen','hens',a,h.y+.4,b,on?.45*dry*out:0,1);}
  if(S.h<160&&on&&H>5.2&&H<10&&(S.crow-=dt)<0){S.crow=25+Math.random()*40;const h=DMHOUSE.dmtrullo,[a,b]=toWorld(h,13,14);sfxAt('cockerel',1.2,a,h.y+.8,b,8);}
  /* a small noise from round a corner, now and then, in the towns */
  if(S.pl&&P.foot&&!P.inside&&on&&H>7&&H<23&&(S.once-=dt)<0){S.once=14+Math.random()*22;const a=Math.random()*6.28,q=Math.random()<.55,d=q?30:15;sfxAt(q?'scooter-pass':'shutter-clack',q?.7:.45,x+Math.cos(a)*d,bodyY()+(q?0:4),z+Math.sin(a)*d);}
  if(S.purr){const p=S.purr;if(performance.now()>p[3])S.purr=null;else dmrdHum('purr','cat-purr',p[0],p[1],p[2],on?.8:0,1);}});
