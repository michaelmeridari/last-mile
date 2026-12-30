/* ---------- your courier, kept safe, and on more than one computer ----------
   Off until you ask for it. Then everything js/carryfile.js would put in the file is kept on our server as well (worker/kept.js), and every computer you've linked stays in step.
   KP.m, in localStorage lmkept (not lm-, so it's never in a file or a parcel, and stays put when a courier's changed): {k key, by this computer, a, b the numbers of the parcels we had last,
   h, hb what was in them, d seconds ridden since, t when}. The key is twenty letters, and it's the courier code people see: it's good for ever, unless they change it. What the server's told is a scramble of it, and the courier's own number another.
     kpStart()      before anything's read: is there a newer one? The launcher waits for it, and so does the front page on the website
     kpPush(now)    send what's changed. While you ride: every few minutes, when you pause and when you leave
     kpPanel(...)   what's under Your courier, in the launcher and on the front page
   No leaning on the rest of the game in here: the launcher uses it too */
const KP={m:null,busy:null,at:0,off:'',AB:'23456789ABCDEFGHJKLMNPQRSTUVWXYZ',own:/^lm-(gfx|upd|vol|season)$/};try{KP.m=JSON.parse(localStorage.getItem('lmkept')||'null');if(KP.m&&!/^[2-9A-HJ-NP-Z]{20}$/.test(KP.m.k))KP.m=null;}catch(_){}
const kpKeep=()=>{try{KP.m?localStorage.setItem('lmkept',JSON.stringify(KP.m)):localStorage.removeItem('lmkept');}catch(_){}};
const kpHex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join(''),kpSha=async s=>kpHex(await crypto.subtle.digest('SHA-256',typeof s==='string'?new TextEncoder().encode(s):s));
const kpWord=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(v=>KP.AB[v&31]).join('');
const kpZip=async(s,way)=>new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(way?new DecompressionStream('gzip'):new CompressionStream('gzip'))).arrayBuffer());
async function kpAsk(way,path,body,o){const m=KP.m,h={'x-key':await kpSha('key'+m.k),'x-by':m.by,...o&&o.h};const r=await fetch('/courier/'+(await kpSha('id'+m.k)).slice(0,32)+(path?'/'+path:''),{method:way,headers:h,body,cache:'no-store',keepalive:!!(o&&o.last&&body.length<6e4),signal:AbortSignal.timeout?AbortSignal.timeout(o&&o.ms||6e4):undefined});return r;}
/* ---- packing ---- */
const kpLs=()=>{const o={};for(const k of Object.keys(localStorage).sort())if(k.startsWith('lm-')&&!KP.own.test(k))o[k]=localStorage.getItem(k);return o;};
/* the pictures: newest first until there's no more room. cut: some were left out */
async function kpPics(){let room=11e6,cut=0;const o={};for(const n of CYF.db){const d=await cyOpen(n);if(!d)continue;o[n]={};for(const s of d.objectStoreNames){const raw=await new Promise(ok=>{const A=[],r=d.transaction(s).objectStore(s).openCursor(null,'prev');r.onsuccess=()=>{const c=r.result;if(!c){ok(A);return;}A.push([c.key,c.value]);c.continue();};r.onerror=()=>ok(A);}),L=[];for(const[k,v]of raw){const q=[k,await cyOut(v)],z=JSON.stringify(q).length*.78;if(z>room){cut=1;continue;}room-=z;L.push(q);}o[n][s]=L;}d.close();}return{o,cut};}
async function kpUnpack(a,b){if(KP.before)KP.before();/* everything's here before anything's touched */if(b)for(const n of CYF.db){const S=b.o&&b.o[n];if(!S)continue;const d=await cyOpen(n);if(!d)continue;for(const s of d.objectStoreNames){if(!Array.isArray(S[s]))continue;const L=[];for(const[k,v]of S[s])L.push([k,await cyIn(v)]);await new Promise(ok=>{const t=d.transaction(s,'readwrite'),q=t.objectStore(s);if(!b.cut)q.clear();for(const[k,v]of L)try{q.keyPath===null?q.put(v,k):q.put(v);}catch(_){}t.oncomplete=t.onerror=t.onabort=ok;});}d.close();}
  if(a){for(const k of Object.keys(localStorage))if(k.startsWith('lm-')&&!KP.own.test(k))localStorage.removeItem(k);for(const k in a.ls)if(k.startsWith('lm-')&&!KP.own.test(k)&&typeof a.ls[k]==='string')localStorage.setItem(k,a.ls[k]);}}
/* ---- out ---- */
function kpPush(o){o=o||{};if(!KP.m||KP.off&&!o.force)return Promise.resolve(false);if(KP.busy)return o.last?KP.busy:KP.busy.then(()=>kpPush(o));return KP.busy=(async()=>{const m=KP.m;try{
    const ls=kpLs(),s=JSON.stringify(ls),h=await kpSha(s);let ok=true;
    if(h!==m.h||!m.a){if(!ls['lm-name'])return false;/* nobody here: that's not a courier, and mustn't be put in place of one */
      const r=await kpAsk('PUT','a',await kpZip(JSON.stringify({game:'Last Mile',v:1,ls})),{h:{'x-base':String(m.a||0)},last:o.last}),q=await r.json();
      if(r.status===409){KP.off='newer';KP.say&&KP.say();return false;}if(r.status===404){KP.off='gone';KP.m=null;kpKeep();return false;}if(!r.ok)throw r.status;m.a=q.a.r;m.t=q.a.t;m.h=h;m.d=0;kpKeep();}
    if(!o.last&&(o.pics||!KP.pt||performance.now()-KP.pt>6e5)){KP.pt=performance.now();const p=await kpPics(),z=JSON.stringify(p),hb=await kpSha(z);if(hb!==m.hb){const r=await kpAsk('PUT','b',await kpZip(z),{h:{'x-base':String(m.b||0)},ms:3e5});if(r.ok){m.b=(await r.json()).b.r;m.hb=hb;kpKeep();}else if(r.status===409){KP.off='newer';return false;}else ok=false;}}
    return ok;}catch(_){return false;}finally{KP.busy=null;}})();}
/* ---- in ---- */
async function kpPull(H){const m=KP.m,A=await kpAsk('GET','a');if(!A.ok)throw A.status;const ra=+A.headers.get('x-rev'),a=JSON.parse(new TextDecoder().decode(await kpZip(await A.arrayBuffer(),1)));if(a.game!=='Last Mile'||!a.ls||!a.ls['lm-name'])throw 0;
  let b=null,rb=m.b||0;if(H.b.r&&H.b.r!==m.b){const B=await kpAsk('GET','b',undefined,{ms:3e5});if(!B.ok)throw B.status;rb=+B.headers.get('x-rev');b=JSON.parse(new TextDecoder().decode(await kpZip(await B.arrayBuffer(),1)));}
  await kpUnpack(a,b);m.a=ra;m.b=rb;m.t=H.a.t;m.d=0;m.h=await kpSha(JSON.stringify(kpLs()));if(b)m.hb='';kpKeep();/* and nothing of the old one gets written over it on the way out */if(typeof P!=='undefined')Storage.prototype.setItem=()=>{};return true;}
/* true: somebody newer has come in, so start again from the top. pick(server's time): which one, when they've both been out; gives back true for the server's */
async function kpStart(pick){if(!KP.m)return false;let r,H;try{r=await kpAsk('GET','',undefined,{ms:2e4});H=await r.json();}catch(_){return false;}const m=KP.m;
  if(r.status===404||r.status===403){KP.off='gone';KP.m=null;kpKeep();return false;}if(!r.ok||!H.a)return false;
  /* the last parcel sent on the way out may have got there without our hearing of it */if(H.a.by===m.by&&H.a.r>m.a){m.a=H.a.r;m.t=H.a.t;m.h='';kpKeep();}if(H.b.by===m.by&&H.b.r>(m.b||0)){m.b=H.b.r;kpKeep();}
  if(typeof started!=='undefined'&&started)return false;
  if(H.a.r===m.a&&H.b.r===(m.b||0)){if(m.d>5)kpPush();return false;}
  try{if(H.a.r===m.a){/* only pictures */if(m.d>20)return false;return await kpPull(H);}
    if(m.d>20&&localStorage.getItem('lm-name')&&!await pick(H.a.t)){m.a=H.a.r;m.b=H.b.r;m.h=m.hb='';kpKeep();await kpPush({pics:1});return false;}
    return await kpPull(H);}catch(_){return false;}}
/* ---- beginning, linking, stopping ---- */
async function kpBegin(){KP.m={k:kpWord(20),by:kpWord(8).toLowerCase(),a:0,b:0,h:'',hb:'',d:0};KP.off='';if(await kpPush({pics:1})||KP.m&&KP.m.a){kpKeep();return true;}KP.m=null;kpKeep();return false;}
/* the code, four fives */
const kpShow=()=>KP.m.k.match(/.{5}/g).join(' ');
/* in with somebody's code. Gives back what went wrong, or nothing */
async function kpLink(s){const k=String(s).toUpperCase().replace(/[^A-Z0-9]/g,'');if(!/^[2-9A-HJ-NP-Z]{20}$/.test(k))return'That isn\'t a whole code. It\'s twenty letters and numbers, in four lots of five.';const was=KP.m;
  try{KP.m={k,by:kpWord(8).toLowerCase(),a:0,b:0,h:'',hb:'',d:0};KP.off='';const r=await kpAsk('GET','');if(r.status===404){KP.m=was;return'Nobody\'s kept under that code. Have another look at it.';}if(!r.ok)throw 0;await kpPull(await r.json());return'';}catch(_){KP.m=was;return'That didn\'t work. Check your connection and try it again.';}}
async function kpForget(all){if(all)try{const r=await kpAsk('DELETE','');if(!r.ok&&r.status!==404)return false;}catch(_){return false;}KP.m=null;KP.off='';kpKeep();return true;}
const kpWhen=t=>{const d=(Date.now()-t)/6e4;return d<2?'just now':d<90?Math.round(d)+' minutes ago':new Date(t).toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});};
/* which of the two? a small sheet, over whatever's there */
const kpPick=t=>new Promise(ok=>{KP.busyPick=true;const o=document.createElement('div'),c=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:rgba(10,8,24,.86);font:500 16px/1.5 Rubik,sans-serif;color:#fff';o.setAttribute('role','dialog');c.style.cssText='max-width:520px;margin:20px;padding:26px 30px;background:#1d1738;border-radius:16px;user-select:none';const p=(q,s,x)=>{const e=document.createElement(q);e.textContent=s;e.style.cssText=x||'';c.append(e);return e;};
  p('h2','Two of the same courier','margin:0 0 10px;font:italic 800 26px Rubik,sans-serif');p('p','They\'ve been out riding on this computer and on another one, and neither knew. Which one do you want to go on with? The other one\'s day is lost.','margin:0 0 16px;color:#e4e1f4');
  const b=(s,v)=>{const e=p('button',s,'display:block;width:100%;margin:8px 0 0;padding:12px 16px;border:0;border-radius:10px;background:#ffb347;color:#1b1230;font:700 16px Rubik,sans-serif;cursor:pointer;text-align:left');e.type='button';e.onclick=()=>{o.remove();ok(v);};return e;};b('The one from the other computer, last out '+kpWhen(t),true).focus();b('The one on this computer',false);o.append(c);document.body.append(o);});
/* ---- what it looks like. T: how to make things {p(text), h(text), b(text,do), i(placeholder), say} from whoever's asking; again(): draw it afresh; fresh(): start from the top ---- */
function kpPanel(T,again,fresh){const any=!!localStorage.getItem('lm-name'),L=[],say=T.say,busy=async(s,f)=>{say(s);try{await f();}catch(_){say('That didn\'t work. Check your connection and try it again.');}};
  if(KP.off==='gone')L.push(T.p('Your courier isn\'t kept on the server any more: somebody pressed the button for that on one of your computers. The one here\'s fine.'));
  if(KP.m){L.push(T.h('Your courier code'),T.big(kpShow()),T.p('Type that on another computer, in the app or on the website, and you\'ll have the same courier there. They stay in step by themselves after that. It never runs out, so keep it somewhere: it\'s what brings them back if this computer breaks, and we can\'t look it up for you.'),
      /* in their own post, so nobody here ever learns the address */T.b('Email it to myself',()=>{const a=document.createElement('a');a.href='mailto:?subject='+encodeURIComponent('My Last Mile courier code')+'&body='+encodeURIComponent('My courier code for Last Mile:\r\n\r\n'+kpShow()+'\r\n\r\nTo use it: open Last Mile, choose Your courier in the launcher (or Ride on another computer on the website), and type it in.\r\nWhoever has this code has my courier, so I\'ll keep it to myself.');document.body.append(a);a.click();a.remove();say('If no email opened, use Copy, and paste it into one.');}),
      T.b('Copy',async()=>{try{await navigator.clipboard.writeText(kpShow());say('Copied.');}catch(_){say('That didn\'t copy. Select it and press Ctrl and C.');}}),
      T.p('Whoever has the code has your courier, so don\'t pass it round.'+(KP.m.t?' Last put away '+kpWhen(KP.m.t)+'.':'')));
    if(KP.off==='newer')L.push(T.p('They\'ve been out on another computer since. Start the game again and you\'ll have the newest one.'));
    L.push(T.b('Change the code',()=>again([T.p('For when somebody\'s seen it. You get a new one, and the old one stops working. Your other computers keep the courier as they are now, and need the new code to be in step again.'),T.b('Yes, change it',()=>busy('Changing it...',async()=>{const was=KP.m;if(!await kpBegin()){KP.m=was;kpKeep();throw 0;}const now=KP.m;KP.m=was;const ok=await kpForget(true);KP.m=now;kpKeep();say(ok?'That\'s the new one.':'That\'s the new one, but the old one couldn\'t be thrown away just now.');again();}))])),
      T.b('Stop, on this computer',async()=>{await kpPush({pics:1});await kpForget(false);again();}),T.b('Take them off the server',()=>again([T.p('They stay on every computer they\'re on now, but those won\'t be in step any more, and the code stops working.'),T.b('Yes, take them off',()=>busy('Taking them off...',async()=>{if(await kpForget(true)){say('');again();}else throw 0;}))])));}
  else{L.push(T.h('Keep them safe, and ride them anywhere'),T.p('Your courier only lives on this computer. If you like, we\'ll keep them on our server as well, and give you a code. With that you can ride the same one in the app, on the website and on other computers, and if this one breaks they\'re not lost. No name, no email, no password.'));
    if(any)L.push(T.b('Keep my courier safe',()=>busy('Putting them away...',async()=>{if(!await kpBegin())throw 0;say('');again();})));
    const f=T.i('Your code');L.push(T.h('Got a code already?'),T.p('Type it in, and they\'ll come here as well.'+(any?' They take the place of the courier that\'s on this one, so save that one first if you want to keep it.':'')),f,T.b('Fetch my courier',()=>busy('Looking...',async()=>{const e=await kpLink(f.value);if(e){say(e);return;}fresh();})));}
  return L;}
/* on the way out: send what there is, but don't keep anybody waiting */
const kpBye=f=>{if(!KP.m||KP.off||!(KP.m.d>5)){f();return;}kpKeep();Promise.race([kpPush(),new Promise(r=>setTimeout(r,2500))]).then(f,f);};
addEventListener('storage',e=>{if(e.key==='lmkept')try{const m=JSON.parse(e.newValue||'null');if(!m!==!KP.m||m&&m.k!==KP.m.k){KP.m=m;KP.off='';}}catch(_){}});
/* ---- while you ride ---- */
function kpRide(){const live=()=>started&&KP.m&&!KP.off;let was=false;
  setInterval(()=>{if(!live())return;const m=KP.m;if(!paused&&!document.hidden){m.d=(m.d||0)+5;if(m.d%30<5)kpKeep();}
    const go=paused&&!was||performance.now()-KP.at>18e4;was=paused;if(go&&m.d>5){KP.at=performance.now();kpPush();}},5000);
  KP.say=()=>{if(started)toast('Your courier\'s out on another computer as well','What you do here from now on stays here, till you start the game again');HINT.t=9;};
  addEventListener('visibilitychange',()=>{if(document.hidden&&live()&&KP.m.d>5)kpPush({last:true});});addEventListener('pagehide',()=>{if(live()){kpKeep();if(KP.m.d>5)kpPush({last:true});}});}
/* on the website: before the game's so much as fetched, is there a newer one? If so, and nobody's set off yet, start again with that one. In the app the launcher's seen to it */
const KPWEB=!window.LANDPACK&&!window.LMIN&&!window.LMHOST&&!window.LMAPP&&!!document.getElementById('kpB')&&!!(window.crypto&&crypto.subtle&&window.CompressionStream);
if(KPWEB)kpStart(kpPick).then(v=>{if(v)location.reload();});
