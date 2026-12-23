/* ================= things you can stroke =================
   One list for every animal in the game that likes a fuss, so there is one prompt and one way of doing it.
   petAdd({name, at:()=>[x,y,z], r, ok, pat(o), verb, busy}) and it can be petted: on foot, not sat down, E.
     at    where it is now (y at the back or head), or null when it isn't about
     r     how close you need to be (metres, default 1.9)
     ok    extra test, e.g. shy ones that only stand for you when you come up slowly
     pat   what happens: the animal's own reaction, sound and words */
const PETS=[],PET={o:null,t:0};
function petAdd(o){PETS.push(o);return o;}
function petNear(){if(!P.foot||CINE.sit||PET.t>0||P.job&&P.job.at==='hand')return null;let b=null,bd=9;
  for(const o of PETS){const a=o.at&&o.at();if(!a)continue;const d=Math.hypot(a[0]-FT.x,a[2]-FT.z);if(d<(o.r||1.9)&&d<bd&&Math.abs(a[1]-FT.y)<2.6&&!(o.busy&&o.busy())&&!(o.ok&&!o.ok())){bd=d;b=o;}}return b;}
function petTick(dt){PET.t=Math.max(0,PET.t-dt);}
const petWord=o=>'E: '+(o.verb||'Stroke '+o.name);
/* anything else E would do here comes first */
function petPrompt(pr){const o=PET.o=petNear();return o&&!/E: |Hold /.test(pr)?(pr.startsWith('B:')?pr.split('  \u00b7  ')[0]+'  \u00b7  ':'')+petWord(o):pr;}
function petUse(){const o=PET.o;if(!o||petNear()!==o||!$('prompt').textContent.includes(o.verb||'Stroke '+o.name))return false;PET.t=1.6;o.n=(o.n||0)+1;o.pat(o);return true;}
