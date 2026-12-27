/* ---------- eight apps, not seventeen ----------
   Everything the phone does is still an app of its own (APPS in phone.js, and the laptop still has them all), but on its home screen the ones that go
   together are one icon, with tabs along the top once you're in. An icon goes to whichever of its tabs you had last. The weather's behind the weather
   on the home screen. The Winkle (flip.js) has its own short list and none of this.
     PHG     [the icon it goes by, its name, [[app, what the tab says]...]]
     phGo    which app an icon opens just now: a message waiting comes before anything, then an alert */
const PHG=[['msg','Messages',[['msg','Chats'],['crew','Crew'],['bells','Alerts']]],['jobs','Jobs',[['jobs','Work'],['todo','To do'],['note','Jotter']]],['gps','GPS',[['gps','']]],['bike','Bike',[['bike','']]],
  ['wallet','Wallet',[['wallet','Cards'],['bank','Bank'],['homes','Homes']]],['me','Me',[['me','You'],['look','Style'],['ach','Achieved']]],['photos','Photos',[['photos','']]],['games','Games',[['games','']]]],PHL={};
try{const o=JSON.parse(localStorage.getItem('lm-phtabs')||'{}');for(const[k,,L]of PHG)if(L.some(t=>t[0]===o[k]))PHL[k]=o[k];}catch(_){}
const phNew=()=>[Math.max(0,unread()-KEPT.un),KEPT.un],phIn_=id=>PHG.find(g=>g[2].length>1&&g[2].some(t=>t[0]===id));
function phGo(g){if(g[0]==='msg'){const[u,b]=phNew();if(u)return'msg';if(b)return'bells';}return PHL[g[0]]||g[2][0][0];}
/* the icons, for phoneHTML */
const phIcons=()=>{const[u,b]=phNew();return PHG.map(g=>{const a=APPS.find(q=>q.id===g[0]),n=g[0]==='msg'?u+b:0;return`<button class="app" data-app="${phGo(g)}">${a.icon}${g[1]}${n?'<em>'+n+'</em>':''}</button>`;}).join('');};
{const s=document.createElement('style');s.textContent=`#phTabs{display:none;flex:none;gap:4px;align-items:center;padding:2px 10px 7px 6px}#phone.tabs #phTabs{display:flex}#phone.tabs .back[data-act="home"],#phone.tabs #phW .mtop>[data-app="bells"]{display:none}
#phTabs button{position:relative;flex:1;min-width:0;min-height:36px;padding:0 5px;border:0;border-radius:11px;background:#221d40;color:#cfcae6;font:700 12.5px Rubik,sans-serif;cursor:pointer;white-space:nowrap}#phTabs button.on{background:#7cf2a0;color:#10241a}#phTabs .h{flex:0 0 34px;display:grid;place-items:center;background:none;color:#5fe3ff}#phone.tabs #phW .mtop{margin-bottom:7px}#phTabs button:focus-visible{outline:2px solid #fff;outline-offset:1px}#phTabs em{position:absolute;top:-4px;right:-2px;margin:0}
#phone .wxb{background:none;border:0;padding:4px 4px 4px 14px;margin:-4px -4px -4px 0;color:inherit;font:inherit;text-align:right;cursor:pointer;border-radius:10px}#phone .wxb:hover{background:rgba(255,255,255,.09)}#phone .wxb:focus-visible{outline:2px solid #fff}#phone.home .apps{gap:15px 2px}`;document.head.append(s);
 const e=document.createElement('div');e.id='phTabs';e.setAttribute('role','tablist');$('phC').before(e);}
function phTabs(){const g=phoneOpen&&!LT.on&&FLIP.on<0?phIn_(phApp):null,p=$('phone'),e=$('phTabs');p.classList.toggle('tabs',!!g);if(!g){e.sig='';return;}const[u,b]=phNew(),sig=phApp+u+','+b;if(e.sig===sig)return;e.sig=sig;const f=e.contains(document.activeElement);e.textContent='';
  const B=(t,c,l)=>{const q=document.createElement('button');q.type='button';q.textContent=t;if(c)q.className=c;if(l)q.setAttribute('aria-label',l);e.append(q);return q;};{const q=B('','h','Home');q.dataset.act='home';q.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8M6 9.500V20h12V9.500"/></svg>';}
  for(const[id,n]of g[2]){const q=B(n,id===phApp?'on':''),k=id==='msg'?u:id==='bells'?b:0;q.dataset.app=id;q.setAttribute('role','tab');q.setAttribute('aria-selected',id===phApp);if(k&&id!==phApp){const m=document.createElement('em');m.textContent=k;q.append(m);}if(f&&id===phApp)q.focus();}}
{const f=openApp;openApp=function(id,...a){f(id,...a);if(LT.on)return;const g=phIn_(phApp);if(g&&FLIP.on<0&&PHL[g[0]]!==phApp){PHL[g[0]]=phApp;try{localStorage.setItem('lm-phtabs',JSON.stringify(PHL));}catch(_){}}phTabs();};}
setInterval(()=>{if(phoneOpen||$('phone').classList.contains('tabs'))phTabs();},700);

/* ---- a notepad for everybody, whichever phone you've got: the plain one. The shops still have the good covers ---- */
if(!NPAD.own){NPAD.own=1;NPAD.cov=0;npKeep();const t=setInterval(()=>{if(!started||paused)return;clearInterval(t);setTimeout(()=>note('Notepad','There\'s one in your pocket now. '+keyLabel('h')+' on foot, then 4, or from the Jotter on your phone'),25000);},4000);}
/* and a way to it from the notes on the phone */
{const f=jotDraw;jotDraw=function(){f();const b=document.createElement('button');b.type='button';b.className='tog wide';b.style.cssText='flex:none;min-height:38px';b.textContent='Get your real notepad out';b.onclick=e=>{e.stopPropagation();setPhone(false);npOut();};$('phK').append(b);};}
