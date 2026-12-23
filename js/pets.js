/* ================= things you can stroke =================
   One list for every animal in the game that likes a fuss, so there is one prompt and one way of doing it.
   petAdd({name, at:()=>[x,y,z], r, ok, pat(o), verb, busy}) and it can be petted: on foot, not sat down, E.
     at    where it is now (y at the back or head), or null when it isn't about
     r     how close you need to be (metres, default 1.9)
     ok    extra test, e.g. shy ones that only stand for you when you come up slowly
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
function petUse(){if(shearUse())return true;const o=PET.o;if(!o||!PET.show||petNear()!==o)return false;PET.t=1.6;o.n=(o.n||0)+1;petBegin(o);if(o.pat)o.pat(o);return true;}
