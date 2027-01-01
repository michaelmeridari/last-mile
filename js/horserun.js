/* ---------- The Hawthorn Ride ----------
   Once round the sandy track, from the white gate back to the white gate: just ride it, against the clock, or against your
   mate. Every jump cleared takes two seconds off a timed round, and there's always a way round one. Best times are kept in
   this browser and shared with whoever you ride with, like the ski board's. */
const HRUN={run:null,hud:null,hudT:0,ds:0},HRJ=2;
const HRBEST={t:0,d:0,j:0,h:'',sp:null};try{Object.assign(HRBEST,JSON.parse(localStorage.getItem('lm-hride')||'{}'));}catch(_){}
const HRRIV={};try{const o=JSON.parse(localStorage.getItem('lm-hride-rivals')||'{}');for(const n of Object.keys(o).slice(0,12)){const k=cleanRival(n);if(k)HRRIV[k]={t:skOk(o[n].t),d:skOk(o[n].d)};}}catch(_){}
const HR_MEDALS=[['Gold',118],['Silver',136],['Bronze',160]];
/* the same rules for the ride at Obertrab, in the snow. T the track, best yours, riv theirs, med the medals, k its two letters in the co-op list */
const HRC={haw:{name:'The Hawthorn Ride',app:'Hawthorn Stables',T:HTK,best:HRBEST,riv:HRRIV,med:HR_MEDALS,key:'lm-hride',k:['hr','hd'],where:'through the woods and back',far:9,get gate(){return HYG.gate;},board:()=>hrunBoard()},
  alp:{name:'The Suppenritt',app:'Obertrab',T:AF.T,best:{t:0,d:0,j:0,h:'',sp:null},riv:{},med:[['Gold',72],['Silver',82],['Bronze',98]],key:'lm-aride',k:['ar','ad'],where:'through the snow, round by the hot spring and home',gate:null,board:()=>afRunBoard()},
  yurt:{name:'The Long Way Round',app:'The wild ones',T:AY.T,best:{t:0,d:0,j:0,h:'',sp:null},riv:{},med:[['Gold',148],['Silver',168],['Bronze',198]],key:'lm-yride',k:['yr','yd'],where:'along the shelf, down to the river and back',gate:null,board:()=>{if(AY.best)hrunBoard(AY.best,HRC.yurt);}},
  gath:{name:'The Round',app:'The Gathering',T:GA.T,best:{t:0,d:0,j:0,h:'',sp:null},riv:{},med:[['Gold',103],['Silver',110],['Bronze',122]],key:'lm-gride',k:['gr','gd'],others:true,where:'over the open grass and back to the poles',gate:null,board:()=>{if(GA.best)hrunBoard(GA.best,HRC.gath);}}};
for(const C of[HRC.alp,HRC.yurt,HRC.gath]){try{Object.assign(C.best,JSON.parse(localStorage.getItem(C.key)||'{}'));}catch(_){}try{const o=JSON.parse(localStorage.getItem(C.key+'-rivals')||'{}');for(const n of Object.keys(o).slice(0,12)){const k=cleanRival(n);if(k)C.riv[k]={t:skOk(o[n].t),d:skOk(o[n].d)};}}catch(_){}}
const hrC=()=>HRUN.run?HRUN.run.C:HRC[HO.me>=0?HSS[HO.me].S.k:'haw']||HRNONE,HRNONE={gate:null,board(){}};
function hrunSave(){const C=hrC();try{localStorage.setItem(C.key,JSON.stringify(C.best));}catch(_){}C.board();}
/* ours go at the end of the list phone.js sends, theirs come out of it */
function hrunBestState(a){const o={};for(const c in HRC){const C=HRC[c];if(C.best.t)o[C.k[0]]=C.best.t;if(C.best.d)o[C.k[1]]=C.best.d;}if(!Object.keys(o).length)return a;if((o.hr||o.hd)&&!o.hr)o.hr=0;return[...(a||Object.keys(GAMES).map(()=>0)),o];}
function hrunHeardBest(n,a){for(const c in HRC){const C=HRC[c],q=a.find(v=>v&&typeof v==='object'&&(C.k[0]in v||C.k[1]in v));if(!q)continue;const m=C.riv[n]||(Object.keys(C.riv).length<12?C.riv[n]={t:0,d:0}:null);if(!m)continue;let ch=false;
  for(const[k,f]of[['t',C.k[0]],['d',C.k[1]]]){const v=skOk(q[f]);if(v&&(!m[k]||v<m[k]-.004)){if(m[k]&&C.best[k]&&v<C.best[k]&&m[k]>=C.best[k])note(C.app,n+' has beaten your '+(k==='t'?'round':'race')+' time: '+skTime(v));m[k]=v;ch=true;}}
  if(ch){try{localStorage.setItem(C.key+'-rivals',JSON.stringify(C.riv));}catch(_){}C.board();}}}
function hrunBoard(b_,C_){const b=b_||HYG.best;if(!b)return;const HC=C_||HRC.haw,HRBEST=HC.best,HRRIV=HC.riv,HR_MEDALS=HC.med,g=b.g,w=640,h=448,R='Rubik, sans-serif';g.fillStyle='#d9cfb2';g.fillRect(0,0,w,h);g.fillStyle='#7a2a34';g.fillRect(0,0,w,82);g.fillStyle='#f4ecd4';g.textAlign='center';g.textBaseline='middle';g.font='700 46px Georgia, serif';g.fillText('Best rounds',w/2,44);
  const L=[];if(HRBEST.t||HRBEST.d)L.push({n:COOP.name||'You',t:HRBEST.t,d:HRBEST.d});for(const n in HRRIV)if(n!==COOP.name&&(HRRIV[n].t||HRRIV[n].d))L.push({n,...HRRIV[n]});L.sort((a,c)=>(a.t||9e3)-(c.t||9e3));
  g.font='700 22px '+R;g.fillStyle='#6a5a44';g.textAlign='left';g.fillText('Rider',34,112);g.textAlign='right';g.fillText('Timed',450,112);g.fillText('Race',606,112);
  L.slice(0,5).forEach((r,i)=>{const y=152+i*42;g.fillStyle='#2a2420';g.font='800 30px '+R;g.textAlign='left';let s=r.n;while(g.measureText(s).width>250&&s.length>3)s=s.slice(0,-1);g.fillText(s,34,y);g.textAlign='right';g.fillText(r.t?skTime(r.t):'',450,y);g.fillText(r.d?skTime(r.d):'',606,y);});
  if(!L.length){g.fillStyle='#6a5a44';g.font='italic 700 28px Georgia, serif';g.textAlign='center';g.fillText('Nobody yet. Go on then',w/2,220);}
  g.font='700 22px '+R;g.fillStyle='#7a2a34';g.textAlign='center';g.fillText(HR_MEDALS.map(m=>m[0]+' '+skTime(m[1]).replace('.00','')).join('   '),w/2,h-58);g.fillStyle='#6a5a44';g.fillText(HC.T.jumps.length?'Two seconds off for every jump cleared':'Once round, from the poles to the poles',w/2,h-26);b.t.needsUpdate=true;}

/* ---- picking one, from the saddle, by the gate ---- */
function hrunSpot(){if(HO.me<0||HRUN.run||!hrC().gate)return false;const q=HSS[HO.me],G=hrC().gate;return Math.hypot(q.x-G[0],q.z-G[1])<8&&Math.abs(q.v)<2.6;}
function hrunPrompt(){const r=HRUN.run;if(r)return r.stage==='set'&&!r.t0?'E: Stop waiting':'';return hrunSpot()?'E: '+hrC().name:'';}
function hrunUse(){const r=HRUN.run;if(r){if(r.stage==='set'&&!r.t0)hrunOver();return true;}if(hrunSpot()){hrunMenu();return true;}return false;}
function hrunMenu(){const C=hrC(),HTK=C.T,HR_MEDALS=C.med,HRBEST=C.best;const m=[...COOP.mates.values()][0];HO.gt=0;openMenu(C.name,[{label:'Just ride',sub:'No clock. '+(HTK.len/1000).toFixed(1)+' km '+C.where+(HTK.jumps.length?', with '+HTK.jumps.length+' small jumps if you fancy them':'. Nothing to jump but to conclusions'),act:()=>{hrunOver();closeBoard();}},...(C.others?[{label:'Race the riders',sub:'Five of them, once round, first past the poles. '+(C.best.w?'You\'ve won '+C.best.w+(C.best.w>1?' times':' time'):'They\'ve all won it before. They\'ll tell you'),act:()=>{closeBoard();hrunStart('o');}}]:[]),
    {label:'Timed round',sub:'Once round. '+(HTK.jumps.length?'Two seconds off for every jump. ':'')+'Gold is '+skTime(HR_MEDALS[0][1]).replace('.00','')+(HRBEST.t?'. Your best is '+skTime(HRBEST.t):''),act:()=>{closeBoard();hrunStart('t');}},
    {label:m?'Race '+m.name:'Race your mate',sub:m?'Side by side out of the gate, first back under it wins. They\'ll need to pick it too':'You\'ll need somebody riding with you',off:!m,why:'Nobody\'s with you yet',act:()=>{closeBoard();hrunStart('d');}}]);}
function hrunStart(kind){const C=hrC(),HTK=C.T;const m=kind==='d'?[...COOP.mates.values()][0]:null,q=HSS[HO.me];if(!q)return;const lat=m?(skFirst(m.s)?-1.25:1.25):0,p=HTK.at(-1.6,lat);q.x=p.x;q.z=p.z;q.yaw=Math.atan2(-p.tx,-p.tz);q.y=horseY(q.x,q.z);q.v=0;q.gyT=undefined;HO.gt=0;HO.st=0;q.st=0;HO.tired=0;HO.puff=false;HO.look=HO.lookP=0;HO.cy=0;FT.x=HO.fx=q.x;FT.z=HO.fz=q.z;
  HRUN.run={C,kind,stage:'set',t0:kind!=='d'?TT()+4.2:0,t:0,s:0,ls:HTK.len-1.6,off:0,beep:9,fin:0,jumps:0,ft:0,flash:'',good:1,sp:[],mate:m?m.name:'',done:new Set()};
  if(m&&!(m.s.ho&&m.s.ho.run))note(C.app,m.name+' needs to pick Race at the gate as well');}
function hrunOver(msg){const r=HRUN.run;if(!r)return;HRUN.run=null;if(msg&&r.stage==='go')note(r.C.app,msg);}
const hrunMate=()=>{for(const m of COOP.mates.values())if(m.s.ho&&m.s.ho.run&&awake(m.s)&&HRC[HSS[m.s.ho.i].S.k]===hrC())return m;return null;};
/* [1 waiting 2 off 3 done, when it starts, how far round, finishing time] */
function hrunState(){const r=HRUN.run;return r&&r.kind==='d'?[r.stage==='set'?1:r.stage==='go'?2:3,Math.round(r.t0*100)/100,Math.round(r.s),r.fin||0]:null;}
function hrunHeard(d){return Array.isArray(d)?{st:Math.round(num(d[0],1,3,1)),t0:num(d[1],0,1e10,0),s:num(d[2],0,9999,0),fin:num(d[3],0,9999,0)}:null;}
/* over one, cleanly. Called as you land */
function hrunJumped(q){const HTK=q.S.T;if(!HTK)return;const n=HTK.near(q.x,q.z);if(!n)return;for(const j of HTK.jumps){const b=((n.s-j.s+HTK.len*1.5)%HTK.len)-HTK.len/2;if(b>0&&b<10&&Math.abs(n.lat-j.lat)<1.9){const r=HRUN.run;if(r&&r.stage==='go'&&!r.done.has(j)){r.done.add(j);r.jumps++;if(r.kind==='t'){r.flash='-'+HRJ+'.00';r.good=1;r.ft=2;}sfx('ski-gate',.4);}else if(!r&&!told('horsejump'))toast('Clear!','There\'s '+HTK.jumps.length+' of those on the way round');}}}
const HRSPLIT=[.25,.5,.75],NTH=['','First','Second','Third','Fourth','Fifth','Last'];
function hrunTick(dt){const r=HRUN.run,q=HSS[HO.me];if(!r)return;if(!q){hrunOver();return;}const HTK=r.C.T,HRBEST=r.C.best;r.ft-=dt;
  if(r.stage==='set'){q.v=0;if(r.kind==='d'){const m=hrunMate(),d=m&&m.s.ho.run;if(d&&(d.st===1||d.t0)){if(!r.t0&&skFirst(m.s))r.t0=TT()+4.6;if(!skFirst(m.s)&&d.t0&&Math.abs(d.t0-TT())<9)r.t0=d.t0;}}
    if(r.t0){const l=r.t0-TT();if(l>12||l<-6){r.t0=r.kind!=='d'?TT()+4.2:0;return;}const n=Math.ceil(l);if(n!==r.beep&&n<=3&&n>0){r.beep=n;sfx('race-beep',.7);}if(l<=0){r.stage='go';r.t=-l;sfx('ski-go',.8);HO.gt=2;q.v=1.2;}}return;}
  if(r.stage==='go'){r.t+=dt;const n=HTK.near(q.x,q.z);if(!n||n.d>16){if((r.off+=dt)>9){hrunOver('That round\'s over: you\'re a long way off the track');return;}}else{r.off=0;const d=((n.s-r.ls+HTK.len*1.5)%HTK.len)-HTK.len/2;if(Math.abs(d)<26){const s0=r.s;r.s=Math.max(r.s,r.s+d);if(d>0||true)r.ls=n.s;if(d<0)r.s=s0+d;
        HRSPLIT.forEach((f,i)=>{const p=f*HTK.len;if(s0<p&&r.s>=p&&!r.sp[i]){const t=r.t-(r.kind==='t'?r.jumps*HRJ:0);r.sp[i]=t;const b=HRBEST.sp&&r.kind==='t'?HRBEST.sp[i]:0;r.flash=b?(t<=b?'-':'+')+Math.abs(t-b).toFixed(2):skTime(t);r.good=b?t<=b:1;r.ft=2.6;}});
        if(r.s>=HTK.len+1.6)hrunDone(r);}}}
  if(r.stage==='done'&&r.kind==='d'){const m=hrunMate(),d=m&&m.s.ho.run;r.since=(r.since||0)+dt;if(d&&d.fin&&!r.told){r.told=1;const won=r.fin<=d.fin;note(r.C.app,(won?'You beat '+m.name+' by ':m.name+' beat you by ')+Math.abs(r.fin-d.fin).toFixed(2)+' seconds');racePrize(r.C.k[0]==='ar'?'Snow race':'Horse race',won);if(won)sfx('race-cheer',.7);r.result=won?'YOU WON':m.name.toUpperCase()+' WON';}
    else if(!r.told&&r.since>1&&(!d||r.since>120)){r.told=1;r.result='FINISHED';}if(r.told&&(r.end=(r.end||0)+dt)>8)HRUN.run=null;}
  else if(r.stage==='done'&&(r.end=(r.end||0)+dt)>8)HRUN.run=null;}
function hrunDone(r){const HRBEST=r.C.best,HR_MEDALS=r.C.med;r.stage='done';r.fin=Math.max(20,Math.round((r.t-(r.kind==='t'?r.jumps*HRJ:0))*100)/100);sfx('race-cheer',.6);const h=horseName(HO.me);
  if(r.kind==='t'){const md=HR_MEDALS.find(m=>r.fin<=m[1]),was=HRBEST.t,pb=!was||r.fin<was;r.medal=md?md[0]:'';r.result=md?md[0].toUpperCase():'FINISHED';if(pb){HRBEST.t=r.fin;HRBEST.j=r.jumps;HRBEST.h=HORSES[HO.me].id;HRBEST.sp=r.sp.slice();hrunSave();}
    note(r.C.app,h+', once round in '+skTime(r.fin)+(r.jumps?', with '+r.jumps+' jump'+(r.jumps>1?'s':''):'')+'. '+(md?md[0]+' medal!':'Bronze is '+skTime(HR_MEDALS[2][1]).replace('.00',''))+(pb&&was?' Your best yet':''));sportPrize(r.C.k[0]==='ar'?'The Suppenritt':'Timed round',r.medal,pb&&was);}
  else if(r.kind==='o'){const p=gaPlace(HTK.len+1.6,r.fin);r.medal=['Gold','Silver','Bronze'][p-1]||'';r.result=p===1?'YOU WON':NTH[p].toUpperCase();if(p===1){HRBEST.w=(HRBEST.w||0)+1;hrunSave();}gaDone(p,h);sportPrize('The Gathering, '+NTH[p],r.medal,false);}
  else{if(!HRBEST.d||r.fin<HRBEST.d){HRBEST.d=r.fin;hrunSave();}const m=hrunMate();if(m&&!m.s.ho.run.fin)toast('First back to the gate!');}}

/* ---- the small screen in the corner, only while you're on the clock ---- */
{const st=document.createElement('style');st.textContent='#hrHud{right:16px;top:16px;width:180px;height:180px;border-radius:22px;border:5px solid #23202f;background:#0c0a1d;display:none}body.hriding #hrHud{display:block}body.hriding #gpsHud{display:none!important}';document.head.appendChild(st);const c=document.createElement('canvas');c.id='hrHud';c.className='hud';c.width=c.height=256;document.body.appendChild(c);HRUN.hud=c;}
function hrunHud(dt){const r=HRUN.run,show=!!r&&HO.me>=0&&!phoneOpen&&started;if(document.body.classList.contains('hriding')!==show)document.body.classList.toggle('hriding',show);if(!show||(HRUN.hudT-=dt)>0)return;HRUN.hudT=.08;const g=HRUN.hud.getContext('2d'),F=(s,y,c,z)=>{g.fillStyle=c;do g.font='italic 900 '+z+'px Rubik, sans-serif';while(g.measureText(s).width>240&&--z>12);g.fillText(s,128,y);};g.fillStyle='#0c0a1d';g.fillRect(0,0,256,256);g.textAlign='center';g.textBaseline='alphabetic';
  const N=r.kind==='t'?'TIMED ROUND':r.kind==='o'?'THE ROUND':'RACE',q=HSS[HO.me],HTK=r.C.T,HRBEST=r.C.best;
  if(r.stage==='set'){F(N,46,'#5fe3ff',26);if(r.t0){const l=Math.ceil(r.t0-TT());F(l>3?'READY':String(Math.max(1,l)),l>3?148:170,'#ffb347',l>3?52:120);}else{F('Waiting for',120,'#fff',30);F(r.mate||'your mate',158,'#ffb347',30);}return;}
  F(r.stage==='done'?r.result||'FINISHED':N,42,r.medal==='Gold'?'#ffd84a':r.medal==='Silver'?'#dfe6ee':r.medal==='Bronze'?'#e0935a':'#5fe3ff',r.stage==='done'?30:26);F(skTime(r.fin||Math.max(0,r.t-(r.kind==='t'?r.jumps*HRJ:0))),106,'#fff',52);
  if(r.kind==='t'){if(r.ft>0&&r.stage==='go')F(r.flash,152,r.good?'#7cf2a0':'#ff8a7a',36);else F(HTK.jumps.length?r.jumps+' / '+HTK.jumps.length+' JUMPS':Math.max(0,Math.round(HTK.len-r.s))+' m TO GO',150,'#ffb347',26);F(HRBEST.t?'BEST '+skTime(HRBEST.t):HGN[Math.round(clamp(q.g,0,4))].toUpperCase(),228,'#c9c6ff',21);}
  else if(r.kind==='o'){const p=gaPlace(r.s,r.fin);F(NTH[p]+' of 6',152,p<4||r.fin?'#7cf2a0':'#ffb347',36);F(HRBEST.w?'WON '+HRBEST.w:HGN[Math.round(clamp(q.g,0,4))].toUpperCase(),228,'#c9c6ff',21);}
  else{const m=hrunMate(),d=m&&m.s.ho.run;if(d){const s=d.fin?HTK.len:d.s,df=Math.round(r.s-s);F(r.stage==='done'&&!d.fin?m.name+' is still coming':d.fin&&!r.fin?m.name+' is home':df>=0?df+' m AHEAD':-df+' m BEHIND',152,df>=0||r.fin?'#7cf2a0':'#ff8a7a',r.stage==='done'||d.fin?20:30);}F(HRBEST.d?'BEST '+skTime(HRBEST.d):'',228,'#c9c6ff',21);}
  /* how much puff is left, and how far there is to go */
  g.fillStyle='rgba(255,255,255,.16)';g.fillRect(38,174,180,8);g.fillRect(38,192,180,8);g.fillStyle=HO.puff?'#ff8a7a':'#7cf2a0';g.fillRect(38,174,180*clamp(1-HO.tired,0,1),8);g.fillStyle='#5fe3ff';g.fillRect(38,192,180*clamp(r.s/HTK.len,0,1),8);}
function updateHrun(dt,live){if(live&&dt>0)hrunTick(dt);if(!HRUN.drawn&&HYG.best){HRUN.drawn=true;hrunBoard();}hrunHud(Math.max(dt,.016));}
