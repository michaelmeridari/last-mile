/* ================= things you can stroke =================
   One list for every animal in the game that likes a fuss, so there is one prompt and one way of doing it.
   petAdd({name, at:()=>[x,y,z], r, ok, pat(o), verb, busy}) and it can be petted: on foot, not sat down, E.
     at    where it is now (y at the back or head), or null when it isn't about
     r     how close you need to be (metres, default 1.9)
     ok    extra test, e.g. shy ones that only stand for you when you come up slowly
     use   for a thing rather than an animal: what E does, and nobody's hand comes up
     pat   what happens: the animal's own reaction, sound and words
   Your hand comes up by itself for all of them (petting.js), to wherever at() says. To be more particular about it:
     touch(h,T,u,s,act)  T.p where the palm goes, T.n away from the animal; u 0 to 1 along a stroke, s the side you're on (1: its right)
     react(h,act,dt)     every frame while it's being stroked, act.k 0 to 1 as you begin and stop; pick(x,z) finds h, when there's more than one
     book  what the wildlife book calls it; lines  things to say, dealt out so none comes round again too soon */
const PETS=[],PET={o:null,t:0,show:false,over:false};
function petAdd(o){PETS.push(o);return o;}
function petNear(){if(!P.foot||CINE.sit||PET.t>0||P.job&&P.job.at==='hand')return null;let b=null,bd=9;
  for(const o of PETS){const a=o.at&&o.at();if(!a)continue;const d=Math.hypot(a[0]-FT.x,a[2]-FT.z);if(d<(o.r||1.9)&&d<bd&&Math.abs(a[1]-FT.y)<2.6&&!(o.busy&&o.busy())&&!(o.ok&&!o.ok())){bd=d;b=o;}}return b;}
function petTick(dt){PET.t=Math.max(0,PET.t-dt);}
const petWord=o=>'E: '+(o.verb||'Stroke '+o.name);
/* anything else E would do here comes first */
function petPrompt(pr){const w=shearPrompt();if(w!==null)return w;if(PACT.o){PET.show=PET.over=false;return'';}const o=PET.o=petNear();PET.over=!!o&&!!o.over&&/E: /.test(pr)&&o.over();return(PET.show=!!o&&(PET.over||!/E: |Hold /.test(pr)))?(pr.startsWith('B:')?pr.split('  \u00b7  ')[0]+'  \u00b7  ':'')+petWord(o):pr;}
function petUse(){if(shearUse())return true;const o=PET.o;if(!o||!PET.show||petNear()!==o)return false;if(o.use){PET.t=1;o.use(o);return true;}PET.t=1.6;o.n=(o.n||0)+1;petBegin(o);if(o.pat)o.pat(o);return true;}
/* ---- names of your own ----
   petName(id, usual)  what an animal's called now: whatever it's been renamed, or its usual name
   petRename(id, name) call it something else, kept in this browser. An empty name gives it its usual one back
   askName(title, now, done) a small box to type a name in; done(name) is called with the tidied name when they keep it
   Names are only ever plain letters, numbers and a few marks, and are always put on screen as text. Riding together,
   whoever named an animal last is right for both of you: one name goes along with your state at a time (key PN). */
const PETNAME={n:{},i:0,t:0,cur:null},PETNAME_MAX=16;
const petClean=s=>String(s??'').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} '\u2019._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,PETNAME_MAX).trim();
const petIdOk=s=>typeof s==='string'&&/^[a-z0-9-]{1,20}$/i.test(s);
try{const o=JSON.parse(localStorage.getItem('lm-petnames')||'{}');for(const k of Object.keys(o).slice(0,80))if(petIdOk(k)&&Array.isArray(o[k]))PETNAME.n[k]=[petClean(o[k][0]),+o[k][1]||0];}catch(_){}
function petName(id,usual){const q=Object.prototype.hasOwnProperty.call(PETNAME.n,id)&&PETNAME.n[id];return q&&q[0]||usual;}
function petKeep(id,name,at){PETNAME.n[id]=[name,at];PETNAME.v=(PETNAME.v||0)+1;try{localStorage.setItem('lm-petnames',JSON.stringify(PETNAME.n));}catch(_){}}
function petRename(id,name){if(!petIdOk(id))return;petKeep(id,petClean(name),Math.floor(Date.now()/1000));PETNAME.i=Object.keys(PETNAME.n).indexOf(id);PETNAME.t=0;}
/* for coop.js: one name at a time, a different one every couple of seconds */
function petNameState(){const k=Object.keys(PETNAME.n);if(!k.length)return null;const now=performance.now();if(!PETNAME.cur||now-PETNAME.t>2000){if(PETNAME.t)PETNAME.i=(PETNAME.i+1)%k.length;PETNAME.t=now;const id=k[PETNAME.i%k.length];PETNAME.cur=[id,...PETNAME.n[id]];}return PETNAME.cur;}
function petNameHeard(a){if(!Array.isArray(a)||!petIdOk(a[0])||typeof a[1]!=='string'||typeof a[2]!=='number'||!(a[2]>0)||a[2]>Date.now()/1000+3600)return;const m=Object.prototype.hasOwnProperty.call(PETNAME.n,a[0])&&PETNAME.n[a[0]];if(m?a[2]<=m[1]:Object.keys(PETNAME.n).length>=80)return;petKeep(a[0],petClean(a[1]),Math.floor(a[2]));}
function askName(title,now,done){openMenu(title,[]);const J=$('jobs'),f=document.createElement('form'),i=document.createElement('input'),r=document.createElement('div'),ok=document.createElement('button'),no=document.createElement('button'),nt=$('boardNote'),was=nt.textContent;
  f.className='askn';i.type='text';i.id='askN';i.maxLength=PETNAME_MAX;i.value=now||'';i.autocomplete='off';i.spellcheck=false;i.setAttribute('aria-label',title);ok.type='submit';ok.textContent='Keep this name';no.type='button';no.textContent='Leave it';r.className='bkb';r.append(ok,no);ok.className='go';f.append(i,r);J.append(f);nt.textContent='Up to '+PETNAME_MAX+' letters. Enter to keep it, Esc to leave it as it was';
  const shut=()=>{if(i.isConnected)closeBoard();};
  /* nothing typed here is a key press to the game */
  for(const e of['keydown','keyup','keypress'])i.addEventListener(e,q=>{q.stopPropagation();if(e==='keydown'&&q.key==='Escape'){q.preventDefault();shut();}});
  f.onsubmit=e=>{e.preventDefault();const v=petClean(i.value);shut();done(v);};no.onclick=shut;
  const iv=setInterval(()=>{if(!i.isConnected||$('boardOv').hidden){nt.textContent=was;f.remove();clearInterval(iv);}},150);for(const k in keys)keys[k]=false;setTimeout(()=>{i.focus();i.select();},30);}
{const s=document.createElement('style');s.textContent='.askn input{width:100%;box-sizing:border-box;font:800 24px Rubik,sans-serif;color:#fff;background:rgba(0,0,0,.35);border:2px solid rgba(255,255,255,.3);border-radius:12px;padding:12px 14px;text-align:center}.askn input:focus-visible{outline:2px solid #ffb347;outline-offset:2px}';document.head.appendChild(s);}
