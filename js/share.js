/* ---------- photos to friends, through Natter ----------
   A photo goes to whoever's riding with you, a piece at a time, in the same messages that say where you are (state.PX), and they say back how
   much they've got (state.PA). It turns up as a picture in the Mates chat, and in their own album. Never in the Everyone chat.
     SHP.out   {id, d: the picture as text, off: how much everybody has, p: place, at, wait: Map(peer -> how much), t0}
     SHP.in    Map(peer -> {id, d, tot, p, t}) */
const SHP={out:null,in:new Map(),done:new Map(),say:''},SHRMAX=600000;
const shrMates=()=>[...COOP.peers].filter(([,s])=>awake(s));
/* smaller for the trip: a good size on the web, a postcard on the Claude page, where there's a thousand characters a time for everything */
function shrPack(p,f){const m=new Image();m.onload=()=>{const W_=COOP.web?1200:420,k=Math.min(1,W_/m.width),c=document.createElement('canvas');c.width=Math.max(1,Math.round(m.width*k));c.height=Math.max(1,Math.round(m.height*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(m,0,0,c.width,c.height);
  let q=COOP.web?.82:.6,u=c.toDataURL('image/jpeg',q);while(u.length>(COOP.web?380000:22000)&&q>.25)u=c.toDataURL('image/jpeg',q-=.12);f(u);};m.onerror=()=>f(null);m.src=p.u;}
function phoSend(p){if(SHP.out){SHP.say='One at a time. The last one\'s still going';return;}const l=shrMates();if(!l.length){SHP.say='Nobody\'s riding with you just now';return;}SHP.say='Sending…';
  SHP.out={id:Math.random().toString(36).slice(2,10),d:'',off:0,p:p.p,wait:new Map(l.map(([i])=>[i,0])),t:performance.now(),sent:-1,st:0};const o=SHP.out;
  shrPack(p,u=>{if(SHP.out!==o)return;if(!u){SHP.out=null;SHP.say='That one wouldn\'t go';return;}o.d=u.slice(23);o.t=performance.now();shrBub(true,COOP.name||'You',p);});}
/* into the chat */const shrWord=p=>/of a notepad$/.test(p.p)?'Sent a page from the notepad':'Sent a photo: '+p.p;
function shrBub(me,n,p){pushMsg('mates',true,me?shrWord(p):'');const l=MSG.th.mates,m=l[l.length-1];m.pic=p;if(!me){m.me=false;m.n=n;m.s=shrWord(p);}MSG.dirty=true;}
{const f=myState;myState=function(){const s=f(),o=SHP.out,now=performance.now();
  /* the Claude page takes a thousand characters: on a busy shift, best scores wait until there's room */if(!COOP.web&&s.H&&JSON.stringify(s,(k,v)=>v===null?undefined:v).length>930)s.H=null;
  if(o&&o.d){/* send a piece once, and again only if nobody's answered for a bit: on the Claude page the latest message is all that's kept, so it stays in */
    if(COOP.web?o.sent!==o.off||now-o.st>900:true){let room=5200;if(!COOP.web){const no=(k,v)=>v===null?undefined:v;let n=JSON.stringify(s,no).length;if(s.k)while(n>700&&s.k.length>8){const c=s.k.splice(-6);n-=JSON.stringify(c).length-1;}room=915-n-o.p.length;}
      if(room>60){s.PX=[o.id,o.off,o.d.length,o.d.slice(o.off,o.off+room),o.p];o.sent=o.off;o.st=now;SHP.had=true;}else if(SHP.had)s.PX=null;}}
  else if(SHP.had){s.PX=null;SHP.had=false;}
  const a=[...SHP.in.values()].concat([...SHP.done.values()]).filter(q=>now-q.t<12000).slice(-3).map(q=>[q.id,q.n]);if(a.length){s.PA=a;SHP.hadA=true;}else if(SHP.hadA){s.PA=null;SHP.hadA=false;}return s;};}
{const f=heard;heard=function(id,s){f(id,s);if(!COOP.peers.has(id)||!s)return;const o=SHP.out,now=performance.now();
  if(o&&o.wait.has(id)&&Array.isArray(s.PA))for(const a of s.PA.slice(0,3))if(Array.isArray(a)&&a[0]===o.id){const n=Math.round(num(a[1],0,o.d.length,0));if(n>o.wait.get(id)){o.wait.set(id,n);o.t=now;shrOn();}}
  const x=s.PX;if(!Array.isArray(x)||typeof x[0]!=='string'||!/^[a-z0-9]{4,8}$/.test(x[0])||typeof x[3]!=='string'||!/^[A-Za-z0-9+/=]*$/.test(x[3]))return;const tot=Math.round(num(x[2],0,SHRMAX,0)),off=Math.round(num(x[1],0,SHRMAX,0));if(tot<100||x[2]>SHRMAX)return;
  const D=SHP.done.get(id);if(D&&D.id===x[0]){D.t=now;return;}let q=SHP.in.get(id);if(!q||q.id!==x[0]){if(off)return;q={id:x[0],d:'',n:0,tot};SHP.in.set(id,q);}q.t=now;
  if(off<=q.n&&off+x[3].length>q.n){q.d+=x[3].slice(q.n-off);q.n=q.d.length;if(q.n>=q.tot){SHP.in.delete(id);SHP.done.set(id,{id:q.id,n:q.n,t:now});shrGot(COOP.peers.get(id).name,q.d.slice(0,q.tot),String(x[4]||'').replace(/[<>&\u0000-\u001f]/g,'').slice(0,40)||'somewhere');}}};}
/* everybody who's still here has this much */
function shrOn(){const o=SHP.out;if(!o||!o.d)return;for(const k of[...o.wait.keys()])if(!COOP.peers.has(k)||!awake(COOP.peers.get(k)))o.wait.delete(k);if(!o.wait.size){SHP.out=null;SHP.say='They\'ve gone before it got there';return;}
  o.off=Math.min(...o.wait.values());SHP.say=o.off>=o.d.length?'Sent':'Sending, '+Math.floor(o.off/o.d.length*100)+'%';if(o.off>=o.d.length)SHP.out=null;}
/* one's arrived: check that it's a picture, make it our own copy, and keep it */
function shrGot(name,d,pl){const m=new Image();m.onload=()=>{if(m.width<8||m.height<8||m.width>4000||m.height>4000)return;const C=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(m,0,0,w,h);return c;};
  const p={id:Date.now(),d:Math.floor(W.day),h:W.hour,p:pl,l:'from '+name,u:C(m.width,m.height).toDataURL('image/jpeg',.88),s:C(240,Math.max(1,Math.round(240*m.height/m.width))).toDataURL('image/jpeg',.8)};
  if(PHO.L.length<PHO.max){PHO.L.unshift(p);phoPut(p);phoDraw();}const n=MSG.un.mates;shrBub(false,name,p);MSG.un.mates=n;rang('mates',name,shrWord(p),true);if(!reading('mates'))bellRing('mates');};m.src='data:image/jpeg;base64,'+d;}
/* once a second, and the words on the viewer */
setInterval(()=>{const o=SHP.out,now=performance.now();if(o){shrOn();if(SHP.out&&now-o.t>25000){SHP.out=null;SHP.say='That didn\'t get through. Try again in a bit';}}for(const[k,q]of SHP.in)if(now-q.t>40000)SHP.in.delete(k);const e=document.getElementById('phoS');if(e&&SHP.say)e.textContent=SHP.say;},500);
/* the picture in the chat: press it to see it properly */
function shrPic(m){const b=document.createElement('button');b.type='button';b.className='shp'+(m.me?' me':'');b.setAttribute('aria-label','Open the photo of '+m.pic.p);b.style.cssText='display:block;flex:none;border:0;padding:0;background:none;cursor:pointer;margin:3px 0;max-width:78%;'+(m.me?'align-self:flex-end;margin-left:auto;':'align-self:flex-start;');const i=document.createElement('img');i.src=m.pic.s;i.alt='';i.style.cssText='display:block;width:100%;max-width:240px;border-radius:12px;box-shadow:0 1px 5px rgba(0,0,0,.3)';b.append(i);b.onclick=e=>{e.stopPropagation();phoView(m.pic);};return b;}
