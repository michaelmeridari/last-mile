/* ---------- the camera, and the photos you've kept ----------
   K holds the phone up: click takes the picture, the wheel zooms, F turns it round for one of you, K puts it away. Photos live in this
   browser (IndexedDB: a picture's far too big for localStorage), and are looked at in the Photos app, on the phone or the laptop.
     KDO        what K opens: 'photo' here, 'sketch' in the notebook (notepad.js). KPREF is the one you chose
     CAM        on; f how wide it sees, in degrees; self: turned round; want: take one as soon as this frame's drawn
     camTick    after everything has put your eyes somewhere (heads.js calls it): the zoom, and you, with your head on, for a selfie
     PHO        the album: L newest first, {id,t,d: day,h: hour,p: place,u: the picture,s: a small one}. PHO.db is null if it can't be kept */
const KDO={photo:()=>camOn(),sketch:null};let KPREF='photo';try{if(localStorage.getItem('lm-k')==='sketch')KPREF='sketch';}catch(_){}
const setK=v=>{KPREF=v;try{localStorage.setItem('lm-k',v);}catch(_){}};
const CAM={on:false,f:60,z:60,self:false,want:false,me:null,key:'',el:null,wait:0,ty:0},PHO={L:[],db:null,ok:false,max:150};

/* ---- the album ---- */
{let r=null;try{r=indexedDB.open('lm-photos',1);}catch(_){}
 if(r){r.onupgradeneeded=()=>{r.result.createObjectStore('p',{keyPath:'id'});};r.onsuccess=()=>{PHO.db=r.result;const q=PHO.db.transaction('p').objectStore('p').getAll();q.onsuccess=()=>{const have=new Set(PHO.L.map(p=>p.id));PHO.L=PHO.L.concat(q.result.filter(p=>!have.has(p.id))).sort((a,b)=>b.id-a.id);PHO.ok=true;phoDraw();};};r.onerror=()=>{};}}
const phoPut=p=>{try{PHO.db&&PHO.db.transaction('p','readwrite').objectStore('p').put(p);}catch(_){PHO.db=null;}},phoDel=p=>{PHO.L=PHO.L.filter(q=>q!==p);try{PHO.db&&PHO.db.transaction('p','readwrite').objectStore('p').delete(p.id);}catch(_){}};

/* ---- holding it up ---- */
{const s=document.createElement('style');s.textContent=`body.cam .hud,body.cam #phone,body.cam #phone *,body.cam #phMiss{visibility:hidden!important}
#cam{position:fixed;inset:0;z-index:30;pointer-events:none;font-family:Rubik,sans-serif;color:#fff}#cam .fr{position:absolute;border-radius:14px;box-shadow:0 0 0 100vmax rgba(8,6,20,.62),0 0 0 3px rgba(255,255,255,.85)}
#cam .fr i{position:absolute;background:rgba(255,255,255,.22)}#cam .top{position:absolute;left:18px;right:18px;top:14px;display:flex;justify-content:space-between;font:700 15px Rubik,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#cam .bot{position:absolute;left:0;right:0;bottom:16px;text-align:center;font:600 14px Rubik,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.9)}#cam .sh{position:absolute;inset:0;background:#fff;opacity:0;border-radius:14px}#cam .sh.go{animation:camsh .28s ease-out}@keyframes camsh{0%{opacity:.75}100%{opacity:0}}
#cam .last{position:absolute;right:16px;bottom:14px;width:92px;border-radius:8px;border:2px solid #fff;display:block}#cam .last[hidden]{display:none}
@media(prefers-reduced-motion:reduce){#cam .sh.go{animation:none}}
.phg{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:7px;margin-top:10px}.phg button{padding:0;border:0;border-radius:9px;overflow:hidden;background:#0c0a1d;aspect-ratio:3/2;cursor:pointer}.phg img{width:100%;height:100%;object-fit:cover;display:block}.phg button:focus-visible{outline:3px solid #ffb347}
#phoV{position:fixed;inset:0;z-index:95;background:rgba(8,6,20,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:18px;color:#fff;font-family:Rubik,sans-serif}#phoV[hidden]{display:none}#phoV img{max-width:min(94vw,1200px);max-height:74vh;border-radius:6px;border:10px solid #f6f2e6;border-bottom-width:34px;box-sizing:border-box;box-shadow:0 14px 50px #000a}
#phoV .r{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#phoV button{border:0;border-radius:11px;padding:10px 16px;font:700 14px Rubik,sans-serif;background:#2c2650;color:#fff;cursor:pointer}#phoV button.a{background:#ffb347;color:#1b1230}#phoV button:focus-visible{outline:3px solid #fff}#phoV p{margin:0;font-size:15px;text-align:center}`;document.head.append(s);}
const camRect=()=>{const h=Math.min(innerHeight*.84,innerWidth*.94/1.5),w=h*1.5;return[(innerWidth-w)/2,(innerHeight-h)/2,w,h];};
function camUI(){let e=CAM.el;if(!e){e=CAM.el=document.createElement('div');e.id='cam';e.innerHTML='<div class="fr"><i style="left:33.3%;top:0;bottom:0;width:1px"></i><i style="left:66.6%;top:0;bottom:0;width:1px"></i><i style="top:33.3%;left:0;right:0;height:1px"></i><i style="top:66.6%;left:0;right:0;height:1px"></i><div class="top"><span class="w"></span><span class="z"></span></div><div class="bot"></div><img class="last" alt="" hidden><div class="sh"></div></div>';document.body.append(e);}
  const[x,y,w,h]=camRect(),f=e.firstChild;f.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;return e;}
function camSay(){const e=CAM.el;if(!e)return;e.querySelector('.w').textContent=placeOf(bodyX(),bodyZ()).name;e.querySelector('.z').textContent=(CAM.self?'You · ':'')+(60/CAM.z).toFixed(1)+'x';e.querySelector('.bot').textContent=keyText('Click: Take it  ·  Wheel: zoom  ·  F: '+(CAM.self?'The view':'You')+'  ·  K: Put it away');}
function camOn(){if(CAM.on||!started||paused||boardOpen||LT.on||LWT.on)return;if(SHF.work){toast('You\'ve your hands full','Step away from the bench first');return;}if(P.job&&P.job.at==='hand'){toast('Put the parcel down first');return;}if(!P.foot&&Math.abs(P.v)>1.5){toast('Stop first','Both hands on the bars, please');return;}
  if(phoneOpen)setPhone(false);CAM.on=true;CAM.self=false;CAM.f=CAM.z=60;document.body.classList.add('cam');camUI().hidden=false;camSay();sfx('phone-pop',.35);}
function camOff(){if(!CAM.on)return;CAM.on=CAM.self=CAM.want=false;document.body.classList.remove('cam');CAM.el.hidden=true;camMe(false);}
/* you, from the outside: a courier of your own, with a head, dressed as you are now */
function camMe(on){if(!on){if(CAM.me)CAM.me.g.visible=false;return null;}const k=JSON.stringify([LOOK,COOP.col]);if(CAM.me&&CAM.key!==k){scene.remove(CAM.me.g);CAM.kit.dispose&&CAM.kit.dispose();CAM.me=null;}
  if(!CAM.me){CAM.key=k;CAM.kit=courierKit(LOOK,BIKECOLS[COOP.col][1]);CAM.me=makeCourier({kit:CAM.kit,seed:COOP.hair||1});scene.add(CAM.me.g);}CAM.me.g.visible=true;return CAM.me;}
const camSelfOK=()=>P.foot&&Math.hypot(rig.position.x-FT.x,rig.position.z-FT.z)<.45&&!CLUB.dance&&!(CINE.sit&&CINE.sit.lie);
function camFlip(){if(!CAM.self&&!camSelfOK()){toast(P.foot?'Not from here':'Hop off for a selfie','You\'d only get your chin');return;}CAM.self=!CAM.self;CAM.f=CAM.z=60;sfx('phone-pop',.3);camSay();}
function camTick(dt){if(!CAM.on)return;if(paused||boardOpen||LT.on||phoneOpen||SHF.work||!P.foot&&Math.abs(P.v)>3){camOff();return;}
  if((CAM.ty-=dt)<=0){CAM.ty=.5;camUI();camSay();}CAM.f=lerp(CAM.f,CAM.z,Math.min(1,dt*10));
  if(CAM.self&&!camSelfOK())CAM.self=false;
  if(CAM.self){const c=camMe(true),s=CINE.sit&&CINE.sit.chair?CINE.sit:null,w=MYSELF&&MYSELF.walk,sn=Math.sin(FT.yaw),cs=Math.cos(FT.yaw),y=rig.position.y-1.65*(s?0:1),q=FX.time.value;
    c.sit=0;c.lie=0;c.grab=null;if(s){courierSit(c);c.g.position.set(s.x,s.y+.01,s.z);c.g.rotation.y=s.yaw;}else{courierWalk(c,0,0,false);c.g.position.set(FT.x,y,FT.z);c.g.rotation.y=FT.yaw;}
    /* the arm that's holding the phone goes out of the picture on the right */const P1=c.pole||(c.pole=_V(0,0,0));c.wr[1].set(c.sho[1].x+.30,c.sho[1].y-.06,c.sho[1].z-.42);P1.set(.9,-.5,.2);courierArm(c,1,bend(c.sho[1],c.wr[1],ARM[0],ARM[1],P1,c.j));
    c.helmet.visible=false;c.face.visible=true;c.head.rotation.set(-.02+.02*Math.sin(q*.8),.05*Math.sin(q*.5)-.10,.05);if(w)w.g.visible=false;c.g.updateMatrixWorld(true);
    /* at arm's length, a little above, looking back */const hy=s?s.y+1.17:y+1.62,d=.86,ox=.13;rig.position.set(FT.x-sn*d+cs*ox,hy+.10,FT.z-cs*d-sn*ox);rig.rotation.y=FT.yaw+Math.PI+.13;leanG.rotation.set(0,0,0);head.rotation.set(-.10+FT.pitch*-.35,0,0);}
  else camMe(false);
  camera.fov=2*Math.atan(Math.tan(CAM.f*Math.PI/360)*innerHeight/camRect()[3])*180/Math.PI;camera.updateProjectionMatrix();rig.updateMatrixWorld(true);}
/* the picture is what was just drawn, inside the frame */
{const f=renderFrame;renderFrame=function(n){f(n);if(CAM.on&&CAM.want){CAM.want=false;camGrab();}};}
function camGrab(){const D=renderer.domElement,k=D.width/innerWidth,[x,y,w,h]=camRect(),W_=Math.min(1440,Math.round(w*k)),c=document.createElement('canvas');c.width=W_;c.height=Math.round(W_/1.5);c.getContext('2d').drawImage(D,x*k,y*k,w*k,h*k,0,0,c.width,c.height);if(flCam())flGrain(c);
  const t=document.createElement('canvas');t.width=240;t.height=160;const g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,240,160);const pl=placeOf(bodyX(),bodyZ()).name,ld=LANDS[landOf(bodyX(),bodyZ())];
  const p={id:Date.now(),d:Math.floor(W.day),h:W.hour,p:pl,l:ld&&ld.name!==pl?ld.name:'',u:c.toDataURL('image/jpeg',.88),s:t.toDataURL('image/jpeg',.8)};PHO.L.unshift(p);phoPut(p);sfx('camera-flash',.6);
  const e=CAM.el,s=e.querySelector('.sh'),i=e.querySelector('.last');s.classList.remove('go');void s.offsetWidth;s.classList.add('go');i.src=p.s;i.hidden=false;CAM.shot=(CAM.shot||0)+1;if(!told('photos'))tell('dispatch',['A camera, is it? They\'re all kept in Photos, on your phone. I\'d like one of a cow, if you see one.']);phoDraw();}
function camShoot(){if(PHO.L.length>=PHO.max){camOff();toast('The album\'s full','Take a few out in Photos');return;}if(performance.now()<CAM.wait)return;CAM.wait=performance.now()+350;CAM.want=true;}
/* the keys and buttons, before the game sees them */
addEventListener('keydown',e=>{if(!CAM.on)return;const k=gameKey(e);if(/^(w|a|s|d|shift|arrow.*|t|n|\[|\])$/.test(k)||/^F\d+$/.test(e.key))return;e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;if(k===' '||e.key==='Enter')camShoot();else if(k==='f')camFlip();else if(k==='k'||e.key==='Escape')camOff();else if(k==='tab'){camOff();setPhone(true);openApp('photos');}},true);
addEventListener('mousedown',e=>{if(!CAM.on||e.target&&e.target.closest&&e.target.closest('#phoV'))return;if(e.button===2){e.preventDefault();e.stopImmediatePropagation();camFlip();return;}if(e.button===0&&(locked||!canvas.requestPointerLock)){e.stopImmediatePropagation();camShoot();}},true);
addEventListener('wheel',e=>{if(!CAM.on)return;e.preventDefault();e.stopImmediatePropagation();CAM.z=clamp(CAM.z*(e.deltaY<0?.88:1/.88),CAM.self?42:8,CAM.self?74:74);camSay();},{passive:false,capture:true});
addEventListener('resize',()=>{if(CAM.on)camUI();});
/* K, from anywhere */
addEventListener('keydown',e=>{if(e.repeat||!started||paused||boardOpen||LT.on||e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||gameKey(e)!=='k')return;(KPREF==='sketch'&&KDO.sketch||KDO.photo)();});

/* ---- looking at them ---- */
const phoWhen=p=>ltDay(p.d)+', '+String(Math.floor(p.h)).padStart(2,'0')+':'+String(Math.floor(p.h%1*60)).padStart(2,'0');
function phoGrid(el){el.textContent='';const n=PHO.L.length,c=document.createElement('div');c.className='dim';c.style.marginTop='8px';c.textContent=n?n+(n===1?' photo':' photos')+' of '+PHO.max+(PHO.db?'':'. This browser won\'t keep them once you close the game: save the ones you like'):'Nothing yet. '+keyText('Press K')+' anywhere, and click.';el.append(c);
  const g=document.createElement('div');g.className='phg';PHO.L.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',p.p+', '+phoWhen(p));const m=document.createElement('img');m.src=p.s;m.alt='';m.loading='lazy';b.append(m);b.onclick=e=>{e.stopPropagation();phoView(i);};g.append(b);});el.append(g);}
function phoPage(el){el.innerHTML=BACK;const mk=(t,f,on)=>{const b=document.createElement('button');b.type='button';b.className='tog wide'+(on?' call':'');b.textContent=t;b.onclick=e=>{e.stopPropagation();f();};return b;},r=document.createElement('div');r.className='c';r.append(mk('Take a photo',()=>{setPhone(false);camOn();},true));el.append(r);const d=document.createElement('div');d.className='phb';el.append(d);phoGrid(d);
  if(KDO.sketch){const c=document.createElement('div');c.className='c';const h=document.createElement('div');h.className='h';h.textContent='THE '+keyLabel('k')+' KEY OPENS';const q=document.createElement('div');q.className='row';for(const[v,n]of[['photo','Camera'],['sketch','Notebook']])q.append(mk(n,()=>{setK(v);phoDraw();},KPREF===v));c.append(h,q);el.append(c);}}
function phoDraw(){if(phoneOpen&&phApp==='photos')phoPage($('phK'));for(const w of LT.wins||[])if(w.id==='photos'&&w.pg)phoGrid(w.pg);else if(w.id==='pics'&&w.rt&&!w.one)LTA.pics.all(w);if(PHO.at>=0)phoView(Math.min(PHO.at,PHO.L.length-1));}
APPS.push({id:'photos',name:'Photos',icon:ICON('#2f7f8f','<rect x="3" y="7" width="18" height="12.5" rx="2.5"/><path d="M8.500 7l1.500-2.500h4L15.500 7"/><circle cx="12" cy="13" r="3.500"/>')});
{const f=openApp;openApp=function(id){f(id);if(id==='photos'){$('phC').hidden=true;$('phK').hidden=false;$('phK').scrollTop=0;phoPage($('phK'));}};}
/* on the laptop they're in Pictures (laptop.js), with everything else */
LTA.photos={secret:true,name:'Photos',icon:APPS[APPS.length-1].icon,w:640,h:470,make(w){w.pg=ltEl('div','ltsc');w.pg.style.cssText='flex:1;min-height:0;overflow:auto;padding:6px 14px 14px;color:#3a2c1c';w.b.append(w.pg);phoGrid(w.pg);}};
/* one of them, large */
PHO.at=-1;function phoView(i){let e=$('phoV'),one=null;if(typeof i==='object'){one=i;i=PHO.L.indexOf(i);}if(!one&&(i<0||!PHO.L[i])){if(e)e.hidden=true;PHO.at=-1;return;}PHO.at=Math.max(0,i);const p=one||PHO.L[i];if(!e){e=document.createElement('div');e.id='phoV';e.setAttribute('role','dialog');e.setAttribute('aria-label','Photo');for(const t of['click','mousedown','pointerdown','wheel'])e.addEventListener(t,q=>q.stopPropagation());document.body.append(e);}
  e.hidden=false;e.textContent='';const m=document.createElement('img');m.src=p.u;m.alt='Photo from '+p.p;const t=document.createElement('p');t.textContent=p.p+(p.l?', '+p.l:'')+' · '+phoWhen(p);const r=document.createElement('div');r.className='r';const B=(n,f,a,off)=>{const b=document.createElement('button');b.type='button';b.textContent=n;if(a)b.className='a';b.disabled=!!off;if(off)b.style.opacity=.4;b.onclick=f;r.append(b);return b;};
  if(i>=0){B('‹ Newer',()=>phoView(i-1),0,i<=0);B('Older ›',()=>phoView(i+1),0,i>=PHO.L.length-1);}{const n=COOP.mates.size,w=document.createElement('p');w.id='phoS';w.setAttribute('aria-live','polite');SHP.say=SHP.out?SHP.say:'';w.textContent=SHP.say;B(n===1?'Send to '+[...COOP.mates.values()][0].name:'Send to friends',()=>{phoSend(p);w.textContent=SHP.say;},0,!n).title=n?'':'Nobody\'s riding with you just now';var said=w;}B('Phone wallpaper',()=>{phoWall(p);t.textContent='It\'s on your phone. Pick another in Style to change back';});B('Save to this computer',()=>{const a=document.createElement('a');a.href=p.u;a.download=('last-mile-'+p.p+'-'+p.id).toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.jpg';a.click();});
  let sure=false;const del=B('Take it out',()=>{if(!sure){sure=true;del.textContent='Really? It\'s gone for good';return;}phoDel(p);const n=PHO.L.length;PHO.at=-1;phoView(n?Math.min(i,n-1):-1);phoDraw();});const x=B('Close',()=>phoView(-1),1);if(i<0)del.hidden=true;e.append(m,t,said,r);x.focus();}
addEventListener('keydown',e=>{if(PHO.at<0)return;e.stopImmediatePropagation();if(e.key==='Tab'||e.key==='Enter'||e.key===' ')return;e.preventDefault();if(e.key==='Escape')phoView(-1);else if(e.key==='ArrowLeft')PHO.at>0&&phoView(PHO.at-1);else if(e.key==='ArrowRight')PHO.at<PHO.L.length-1&&phoView(PHO.at+1);},true);
/* one of your own behind the apps, until you choose a wallpaper in Style again */
let PWALL=null;try{PWALL=JSON.parse(localStorage.getItem('lm-photowall')||'null');}catch(_){}
{const f=wearLook;wearLook=function(){f();if(PWALL&&PWALL.w!==LOOKS.wall){PWALL=null;try{localStorage.removeItem('lm-photowall');}catch(_){}}if(PWALL)document.documentElement.style.setProperty('--wall','url('+PWALL.u+') center/cover padding-box');};wearLook();}
function phoWall(p){const m=new Image();m.onload=()=>{const c=document.createElement('canvas');c.width=300;c.height=620;const h=m.height,w=h*300/620;c.getContext('2d').drawImage(m,(m.width-w)/2,0,w,h,0,0,300,620);PWALL={w:LOOKS.wall,u:c.toDataURL('image/jpeg',.82)};try{localStorage.setItem('lm-photowall',JSON.stringify(PWALL));}catch(_){}wearLook();};m.src=p.u;}
