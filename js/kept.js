/* ---------- your courier, kept safe, and on more than one computer ----------
   Off until you ask for it. Then everything js/carryfile.js would put in the file is kept on our server as well (worker/kept.js), and every computer you've linked stays in step.
   KP.m, in localStorage lmkept (not lm-, so it's never in a file or a parcel, and stays put when a courier's changed): {k key, by this computer, a, b the numbers of the parcels we had last,
   h, hb what was in them, d seconds ridden since, t when}. The key is twenty letters. What the server's told is a scramble of it, and the courier's own number another.
     kpStart()      before anything's read: is there a newer one? The launcher waits for it, and so does the front page on the website
     kpPush(now)    send what's changed. While you ride: every few minutes, when you pause and when you leave
     kpPanel(...)   what's under Your courier, in the launcher and on the front page
   No leaning on the rest of the game in here: the launcher uses it too */
const KP={m:null,busy:null,at:0,off:'',AB:'23456789ABCDEFGHJKLMNPQRSTUVWXYZ',own:/^lm-(gfx|upd|vol|season)$/};try{KP.m=JSON.parse(localStorage.getItem('lmkept')||'null');if(KP.m&&!/^[2-9A-HJ-NP-Z]{20}$/.test(KP.m.k))KP.m=null;}catch(_){}
const kpKeep=()=>{try{KP.m?localStorage.setItem('lmkept',JSON.stringify(KP.m)):localStorage.removeItem('lmkept');}catch(_){}};
const kpHex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join(''),kpSha=async s=>kpHex(await crypto.subtle.digest('SHA-256',typeof s==='string'?new TextEncoder().encode(s):s));
const kpWord=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(v=>KP.AB[v&31]).join('');
/* 20 letters mixed with a code, and back again: d 1 or -1 */
const kpMix=async(x,c,d)=>{const h=await kpSha('pad'+c);return[...x].map((l,i)=>KP.AB[(KP.AB.indexOf(l)+d*(parseInt(h.substr(i*2,2),16)&31)+32)&31]).join('');};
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
async function kpCode(){const c=kpWord(8),r=await fetch('/courier/code',{method:'POST',body:JSON.stringify({f:await kpSha('find'+c),x:await kpMix(KP.m.k,c,1)})});if(!r.ok)throw r.status;return c;}
/* a code, or the spare key. Gives back what went wrong, or nothing */
async function kpLink(s){s=String(s).toUpperCase().replace(/[^A-Z0-9]/g,'');if(!/^([2-9A-HJ-NP-Z]{8}|[2-9A-HJ-NP-Z]{20})$/.test(s))return'That isn\'t a whole code. It\'s eight letters and numbers, or twenty for a spare key.';let k=s;const was=KP.m;
  try{if(s.length===8){const r=await fetch('/courier/open',{method:'POST',body:JSON.stringify({f:await kpSha('find'+s)})});if(r.status===404)return'There\'s nobody behind that one. A code works once, and only for ten minutes. Ask for a new one on the other computer.';if(r.status===429)return'That\'s a lot of tries. Leave it for ten minutes.';if(!r.ok)throw 0;k=await kpMix((await r.json()).x,s,-1);}
    KP.m={k,by:kpWord(8).toLowerCase(),a:0,b:0,h:'',hb:'',d:0};KP.off='';const r=await kpAsk('GET','');if(r.status===404){KP.m=was;return'Nobody\'s kept under that.';}if(!r.ok)throw 0;await kpPull(await r.json());return'';}catch(_){KP.m=was;return'That didn\'t work. Check your connection and try it again.';}}
async function kpForget(all){if(all)try{const r=await kpAsk('DELETE','');if(!r.ok&&r.status!==404)return false;}catch(_){return false;}KP.m=null;KP.off='';kpKeep();return true;}
const kpWhen=t=>{const d=(Date.now()-t)/6e4;return d<2?'just now':d<90?Math.round(d)+' minutes ago':new Date(t).toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});};
/* which of the two? a small sheet, over whatever's there */
const kpPick=t=>new Promise(ok=>{KP.busyPick=true;const o=document.createElement('div'),c=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:rgba(10,8,24,.86);font:500 16px/1.5 Rubik,sans-serif;color:#fff';o.setAttribute('role','dialog');c.style.cssText='max-width:520px;margin:20px;padding:26px 30px;background:#1d1738;border-radius:16px;user-select:none';const p=(q,s,x)=>{const e=document.createElement(q);e.textContent=s;e.style.cssText=x||'';c.append(e);return e;};
  p('h2','Two of the same courier','margin:0 0 10px;font:italic 800 26px Rubik,sans-serif');p('p','They\'ve been out riding on this computer and on another one, and neither knew. Which one do you want to go on with? The other one\'s day is lost.','margin:0 0 16px;color:#e4e1f4');
  const b=(s,v)=>{const e=p('button',s,'display:block;width:100%;margin:8px 0 0;padding:12px 16px;border:0;border-radius:10px;background:#ffb347;color:#1b1230;font:700 16px Rubik,sans-serif;cursor:pointer;text-align:left');e.type='button';e.onclick=()=>{o.remove();ok(v);};return e;};b('The one from the other computer, last out '+kpWhen(t),true).focus();b('The one on this computer',false);o.append(c);document.body.append(o);});
/* ---- what it looks like. T: how to make things {p(text), h(text), b(text,do), i(placeholder), say} from whoever's asking; again(): draw it afresh; fresh(): start from the top ---- */
function kpPanel(T,again,fresh){const any=!!localStorage.getItem('lm-name'),L=[],say=T.say,busy=async(s,f)=>{say(s);try{await f();}catch(_){say('That didn\'t work. Check your connection and try it again.');}};
  if(KP.off==='gone')L.push(T.p('Your courier isn\'t kept on the server any more: somebody pressed the button for that on one of your computers. The one here\'s fine.'));
  if(KP.m){L.push(T.h('Kept safe'),T.p('Your courier\'s on our server as well as here'+(KP.m.t?', last put away '+kpWhen(KP.m.t):'')+'. Every computer you link rides the same one.'));
    if(KP.off==='newer')L.push(T.p('They\'ve been out on another computer since. Start the game again and you\'ll have the newest one.'));
    L.push(T.b('Link another computer',()=>busy('Asking for a code...',async()=>{await kpPush({pics:1});const c=await kpCode();say('');again([T.big(c.slice(0,4)+' '+c.slice(4)),T.p('Type that on the other computer, under Your courier. It works once, and for ten minutes.')]);})),
      T.b('Show the spare key',()=>again([T.big(KP.m.k.match(/.{5}/g).join(' ')),T.p('Write it down and put it somewhere safe. It brings your courier back if this computer breaks, and it goes on working, so whoever has it has your courier. We can\'t look it up for you.'),
        /* in their own post, so nobody here ever learns the address */T.b('Email it to myself',()=>{const k=KP.m.k.match(/.{5}/g).join(' '),a=document.createElement('a');a.href='mailto:?subject='+encodeURIComponent('My Last Mile courier: spare key')+'&body='+encodeURIComponent('The spare key for my courier in Last Mile:\r\n\r\n'+k+'\r\n\r\nTo get them back: open Last Mile, choose Your courier in the launcher (or Ride on another computer on the website), and type it in.\r\nWhoever has this key has my courier, so I\'ll keep it to myself.');document.body.append(a);a.click();a.remove();say('If no email opened, use Copy, and paste it into one.');}),
        T.b('Copy',async()=>{try{await navigator.clipboard.writeText(KP.m.k.match(/.{5}/g).join(' '));say('Copied.');}catch(_){say('That didn\'t copy. Select it and press Ctrl and C.');}})])),
      T.b('Stop, on this computer',async()=>{await kpPush({pics:1});await kpForget(false);again();}),T.b('Take them off the server',()=>again([T.p('They stay on every computer they\'re on now, but those won\'t be in step any more, and the spare key stops working.'),T.b('Yes, take them off',()=>busy('Taking them off...',async()=>{if(await kpForget(true)){say('');again();}else throw 0;}))])));}
  else{L.push(T.h('Keep them safe, and ride them anywhere'),T.p('Your courier only lives on this computer. If you like, we\'ll keep them on our server as well. Then you can ride the same one in the app, on the website and on other computers, and if this one breaks they\'re not lost. No name, no email, no password.'));
    if(any)L.push(T.b('Keep my courier safe',()=>busy('Putting them away...',async()=>{if(!await kpBegin())throw 0;say('');again();})));
    const f=T.i('Code');L.push(T.h('Got a code?'),T.p('On the computer they\'re on now, press Link another computer. Then type in the code you get.'+(any?' They take the place of the courier that\'s on this one, so save that one first if you want to keep it.':'')),f,T.b('Fetch my courier',()=>busy('Looking...',async()=>{const e=await kpLink(f.value);if(e){say(e);return;}fresh();})));}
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
