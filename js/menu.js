/* ---------- the menu, and what goes on behind it ----------
   Somebody new goes straight to the character creator (creator.js); anybody else gets the menu, with their own bike turning slowly behind it, wherever
   they left it. Either way the game is there as soon as its scripts are, and the land is built while you're looking at something.
     1  the land round your bike: until that's up, the button waits
     2  the rest of Aldmoor and Norvale, and every sort of surface in them handed to the graphics card (WARM, gfx.js). You can ride off in the
        middle of it; what's left is then built as you come to it, the way it always was
   FRONT  wide: the second part's going on; all, left: how much there was, and is */
const MENU={k:0,q:1,ready:false,t:0,w:0,pass:false};
const mnBase=k=>!k||k==='aldmoor'||k==='norvale';
function menuTick(){const b=$('go'),fw=folkWarm(),near=terrainQueue>0||roadsBusy()||fw||landMissing(bodyX(),bodyZ())||(FRONT.wide?false:landsBusy());
  if(window.LOAD)LOAD(++MENU.k>2?1:.98,'Nearly there');
  /* your own bike, in your own colour and with your own bits on, before you've got on it */if(OWNBIKE&&MENU.bk!==OWNBIKE.pk){MENU.bk=OWNBIKE.pk;try{paintOwnBike();for(const b of[OWNBIKE.pk,OWNBIKE.fp])fitTune(b,TUNELV);myPlate();}catch(_){}}
  if(!MENU.ready){MENU.q=Math.max(MENU.q,terrainQueue);if(!near&&MENU.k>4){MENU.ready=true;$('startOv').classList.add('ready');
      FRONT.wide=true;LWT.scan=0;const N=LANDS.norvale;if(!N.txt&&N.files.length)landFetch(N);N.on=true;}}
  else{/* things that wait to be asked for */if(LANDS.norvale.ran&&!FRONT.asked){FRONT.asked=true;for(const S of RESTS)if(!S.asked&&mnBase(S.land))rsAsk(S);for(const S of SQUARES)if(!S.asked&&mnBase(S.land))sqAsk(S);LWT.scan=0;}
    const n=LREADY.length||(LANDS.norvale.ran?0:1);FRONT.left=n;FRONT.all=Math.max(FRONT.all,n,1);}
  /* a country you've chosen after all this (startBay, creator.js) */
  /* how far along it all is, for the launcher (LMHOST): the land you're in is the first six tenths, the rest and the graphics card the others */
  const done=MENU.ready&&LANDS.norvale.ran&&!FRONT.left&&!landsBusy()&&!terrainQueue&&!roadsBusy()/* and the country you're in is up all the way round you: what the others brought with them goes on its tiles too */&&!WARM.q.length&&!WARM.pend.length;if(done)MENU.fin=(MENU.fin||0)+1;else MENU.fin=0;MENU.w=Math.max(MENU.w,WARM.q.length);
  window.LMAT={done:MENU.fin>30,p:!LANDS.norvale.ran&&MENU.ready?.6:!MENU.ready?.6*clamp(1-terrainQueue/MENU.q,0,1):.6+.4*(FRONT.left?(1-FRONT.left/FRONT.all)*.7:.7+.3*(1-WARM.q.length/(MENU.w||1))),t:MENU.ready?FRONT.left?'Building the rest of Aldmoor and Norvale':'Nearly there':landsSaid()};
  if(near&&MENU.ready&&terrainQueue>6){MENU.ready=false;MENU.q=terrainQueue;$('startOv').classList.remove('ready');}
  const t=performance.now();if(t<MENU.t)return;MENU.t=t+200;
  b.disabled=!MENU.ready;const el=$('mnLoad'),bar=el.querySelector('b'),say=el.querySelector('span'),sh=WARM.q.length;
  if(!MENU.ready){const p=clamp(1-terrainQueue/MENU.q,0,1);b.textContent=landsSaid()+'…';bar.style.width=(6+p*90)+'%';say.textContent='';el.className='';return;}
  b.textContent='Ride';const p=1-FRONT.left/FRONT.all;if(FRONT.left||sh>3){MENU.w=Math.max(MENU.w,sh);bar.style.width=Math.round(100*(FRONT.left?p*.8:.8+.2*(1-sh/MENU.w)))+'%';say.textContent='You can ride now. Give it a moment and the rest will be ready too, with fewer hiccups on the way.';el.className='';}
  else{say.textContent='Everything\'s ready.';el.className='done';}
  const h=COOP.name?'Welcome back, '+COOP.name:'Courier work for one, or two together',w=$('mnWho');if(w.textContent!==h)w.textContent=h;}
$('go').addEventListener('click',()=>{FRONT.wide=false;LWT.scan=0;$('startOv').classList.remove('ready');});
if(MKR.fresh)openMaker('new');
