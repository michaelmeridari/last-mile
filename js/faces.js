/* ---------- a face and a figure of your own ----------
   Twenty-one dials, 0 to 1. They travel as one short string at the end of a look (LOOK[16]): a 1 for the way it's written, then a letter for
   each dial in the order below, or a dash for one that's never been touched, which is then whatever a man or a woman has without it.
   So an old save or an old copy of the game, which hasn't got the string, shows the same person as before. ONLY EVER ADD DIALS AT THE END.
     dialsOf(look)        every dial as a number        dialSet(look,key,v)   the look with one of them changed (v null: untouched again)
     faceOk(s)            the string if it's a proper one, or ''
     cbFace, cbShape, cbBulk (cbody.js) turn the dials into what the body and the paint want, and that's where the limits are
   The page of the maker with the sliders on is at the bottom. */
const FACE_ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstu';      /* 47 steps, no quotes or backslashes to double up on the way */
/* key, name, the word at each end, his and hers, where to look, and which part of the page it's in */
const DIALS=[['fw','Width','Slim','Wide',.50,.45,'face','Face'],['jaw','Jaw','Narrow','Square',.66,.25,'face','Face'],['chin','Chin','Short','Long',.56,.38,'face','Face'],['cheek','Cheeks','Lean','Full',.40,.66,'face','Face'],
  ['nose','Nose','Small','Big',.50,.27,'nose','Nose and mouth'],['nw','Nose width','Narrow','Wide',.50,.33,'nose','Nose and mouth'],['eyes','Eyes','Small','Big',.42,.76,'eyes','Eyes and brows'],['es','Eye spacing','Close','Apart',.50,.50,'eyes','Eyes and brows'],['et','Eye corners','Down','Up',.50,.56,'eyes','Eyes and brows'],
  ['bt','Eyebrows','Fine','Thick',.61,.31,'eyes','Eyes and brows'],['bh','Eyebrow height','Low','High',.41,.61,'eyes','Eyes and brows'],['mw','Mouth','Narrow','Wide',.45,.45,'nose','Nose and mouth'],['smile','Smile','Serious','Cheerful',.78,.87,'nose','Nose and mouth'],
  ['age','Lines','None','Well earned',.18,0,'face','Skin'],['fr','Freckles','None','Plenty',0,0,'face','Skin'],['st','Stubble','None','Two days',0,0,'nose','Skin'],
  ['ht','Height','Shorter','Taller',.50,.50,'you','Body'],['wt','Build','Slim','Stout',.50,.50,'you','Body'],['sh','Shoulders','Narrow','Broad',.50,.50,'body','Body'],['tum','Tummy','Flat','Round',.04,0,'body','Body'],['hip','Hips','Narrow','Wide',.21,.65,'you','Body']];
const DIALN={};DIALS.forEach((d,i)=>DIALN[d[0]]=i);
const faceOk=s=>typeof s==='string'&&s.length>1&&s.length<=61&&/^1[A-Za-u-]+$/.test(s)&&/[^-]/.test(s.slice(1))?s:'';
const dialV=(s,i)=>{const c=s?s[i+1]:undefined,k=c===undefined||c==='-'?-1:FACE_ABC.indexOf(c);return k<0?undefined:k/(FACE_ABC.length-1);};
const _dials=new Map();
function dialsOf(look){const s=faceOk(look[16]),id=look[0]+'/'+(look[7]===1?1:0)+'/'+(look[14]||0)+s;let D=_dials.get(id);if(D)return D;D={};DIALS.forEach((d,i)=>{const v=dialV(s,i);D[d[0]]=v===undefined?d[4+(look[0]===1?1:0)]:v;});
  if(dialV(s,DIALN.st)===undefined&&look[7]===1)D.st=1;if(dialV(s,DIALN.wt)===undefined)D.wt=[.5,.25,.75][look[14]||0]||.5;if(_dials.size>400)_dials.clear();_dials.set(id,D);return D;}
function dialSet(look,key,v){const l=look.slice(),a=[...(faceOk(l[16])||'1').slice(1).padEnd(DIALS.length,'-')];a[DIALN[key]]=v===null||v===undefined?'-':FACE_ABC[Math.round(clamp(v,0,1)*(FACE_ABC.length-1))];l.length=16;const s=faceOk('1'+a.join(''));if(s)l[16]=s;
  if(key==='wt')l[14]=v===null?0:v<.375?1:v>.625?2:0;return l;}      /* the old three sizes, for an old copy of the game */
/* a lot at once: {jaw:.3,...}. Whatever isn't mentioned goes back to nobody's */
const FACE_KEYS=DIALS.filter(d=>d[7]!=='Body').map(d=>d[0]);
function dialPut(look,o,keys){let l=look;for(const k of keys)l=dialSet(l,k,o[k]===undefined?null:o[k]);return l;}
/* somewhere to start from */
const MKFACES=[['As you were',{}],
  ['Kind',{fw:.62,jaw:.36,chin:.40,cheek:.80,nose:.42,nw:.55,eyes:.66,es:.56,et:.36,bt:.42,bh:.62,mw:.62,smile:1,age:.25}],
  ['Striking',{fw:.30,jaw:.44,chin:.74,cheek:.18,nose:.62,nw:.22,eyes:.60,es:.50,et:.82,bt:.62,bh:.70,mw:.56,smile:.56,age:.05}],
  ['Solid',{fw:.80,jaw:.95,chin:.62,cheek:.50,nose:.70,nw:.78,eyes:.30,es:.44,et:.44,bt:.90,bh:.28,mw:.70,smile:.62,age:.35}],
  ['Mischief',{fw:.44,jaw:.22,chin:.30,cheek:.62,nose:.22,nw:.46,eyes:.86,es:.62,et:.70,bt:.36,bh:.84,mw:.78,smile:.96,age:0,fr:.75}],
  ['Bookish',{fw:.26,jaw:.30,chin:.58,cheek:.34,nose:.76,nw:.32,eyes:.48,es:.34,et:.40,bt:.50,bh:.56,mw:.32,smile:.52,age:.20}],
  ['Weathered',{fw:.56,jaw:.70,chin:.66,cheek:.26,nose:.82,nw:.60,eyes:.26,es:.50,et:.30,bt:.76,bh:.34,mw:.54,smile:.74,age:1}],
  ['Unhurried',{fw:.58,jaw:.46,chin:.34,cheek:.58,nose:.46,nw:.72,eyes:.40,es:.68,et:.54,bt:.40,bh:.50,mw:.50,smile:.70,age:.10}]];

/* ================= the page =================
   One slider for each dial. Moving one brings the camera to that part of you. Everything goes through mkPut's draft, so nothing's kept until you say so */
{const e=document.createElement('style');e.textContent=`
#mkIn .sl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 30px}#mkIn .sl label{display:grid;grid-template-columns:auto 1fr auto;gap:0 10px;align-items:baseline;font:600 15px/1.25 Rubik,sans-serif}#mkIn .sl label b{font-weight:700}#mkIn .sl label small{font:500 14px/1.25 Rubik,sans-serif;color:#d6d2ee}#mkIn .sl label small:first-of-type{text-align:right}#mkIn .sl label small+small::before{content:'to ';color:#a9a4c8}
#mkIn .sl input{grid-column:1/-1;-webkit-appearance:none;appearance:none;width:100%;height:34px;min-height:0;margin:0;padding:0;border:0;background:none;cursor:pointer;border-radius:10px}
#mkIn .sl input::-webkit-slider-runnable-track{height:8px;border-radius:4px;background:linear-gradient(90deg,#ffb347 var(--v,50%),#4a4376 var(--v,50%))}#mkIn .sl input::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-9px;border-radius:50%;background:#fff;border:4px solid #ffb347;box-shadow:0 1px 4px rgba(0,0,0,.5)}
#mkIn .sl input::-moz-range-track{height:8px;border-radius:4px;background:#4a4376}#mkIn .sl input::-moz-range-progress{height:8px;border-radius:4px;background:#ffb347}#mkIn .sl input::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:#fff;border:4px solid #ffb347}
#mkIn .act{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:9px;position:sticky;top:-20px;z-index:1;margin:-20px -28px 0;padding:14px 28px 10px;background:#17122e}#mkIn .act button{min-height:44px;border:0;border-radius:10px;background:#3a3363;color:#fff;font:700 15px Rubik,sans-serif;padding:0 16px;cursor:pointer}#mkIn .act button:hover{background:#4c4380}#mkIn .act button:disabled{background:#221c3f;color:#9b95bd;cursor:default}
#mkIn .sl input:focus-visible{outline-offset:-3px}
@media(max-height:680px){#mkIn .act{top:-13px;margin-top:-13px;padding:8px 28px}#mkIn .sl{gap:6px 24px}}
@media(max-width:760px){#mkIn .act{margin:-14px -16px 0;top:-14px;padding:9px 16px}}
@media(max-width:480px){#mkIn .sl{grid-template-columns:1fr}}`;document.head.appendChild(e);}
/* what's been done, so it can be undone: a drag counts as one thing */
function mkKeepFor(what){const H=MKR.hist||(MKR.hist=[]),t=performance.now();if(what&&MKR.hw===what&&t-MKR.ht<1200){MKR.ht=t;return;}MKR.hw=what;MKR.ht=t;H.push(MKR.d.look.slice());if(H.length>60)H.shift();}
function mkFacePage(){const I=$('mkIn'),D=MKR.d,act=hmk('div','act'),B=(t,f)=>{const b=hmk('button','',t);b.type='button';b.onclick=()=>{f();mkMark();};act.append(b);return b;},all=DIALS.map(d=>d[0]);
  B('Surprise me',()=>{mkKeepFor('');const o={},r=()=>(Math.random()+Math.random()+Math.random())/3,wide=()=>clamp(.5+(r()-.5)*1.9,0,1);for(const d of DIALS)if(d[0]!=='fr'&&d[0]!=='st'&&d[0]!=='age')o[d[0]]=d[7]==='Body'?clamp(d[4+D.look[0]]+(r()-.5)*1.2,0,1):wide();o.age=Math.random()<.6?0:Math.random();o.fr=Math.random()<.7?0:Math.random();if(D.look[0]===0&&Math.random()<.3)o.st=Math.random();D.look=dialPut(D.look,o,all);mkLook('face');});
  const u=B('Undo',()=>{const l=(MKR.hist||[]).pop();if(l)D.look=l;MKR.hw='';}),z=B('Start again',()=>{mkKeepFor('');D.look=dialPut(D.look,{},all);});act._mark=()=>{u.disabled=!(MKR.hist||[]).length;z.disabled=!faceOk(D.look[16]);};I.append(act);
  mkGroup('start','Start from',MKFACES.map((f,i)=>[i,f[0]]),()=>{const s=faceOk(D.look[16]),F=k=>faceOk(dialPut(D.look,MKFACES[k][1],FACE_KEYS)[16]);return MKFACES.findIndex((f,k)=>F(k)===s);},v=>{mkKeepFor('');D.look=dialPut(D.look,MKFACES[v][1],FACE_KEYS);},{wide:1,view:'face',close:1,pic:v=>{const l=dialPut(D.look,MKFACES[v][1],FACE_KEYS);l[8]=0;return l;}});
  for(const part of['Face','Eyes and brows','Nose and mouth','Skin','Body']){const s=hmk('div','s w'),h=hmk('div','h',part),g=hmk('div','sl');h.id='mk-p'+part[0];g.setAttribute('role','group');g.setAttribute('aria-labelledby',h.id);
    DIALS.forEach((d,i)=>{if(d[7]!==part)return;const l=hmk('label'),r=hmk('input');r.type='range';r.min=0;r.max=FACE_ABC.length-1;r.step=1;r._k=d[0];l.append(hmk('b','',d[1]),hmk('small','',d[2]),hmk('small','',d[3]),r);r.setAttribute('aria-label',d[1]+', '+d[2].toLowerCase()+' to '+d[3].toLowerCase());
      const look=()=>{if(MKR.view!==d[6])mkLook(d[6]);};r.onfocus=()=>{if(r.matches(':focus-visible'))look();};r.oninput=()=>{look();mkKeepFor(d[0]);D.look=dialSet(D.look,d[0],r.value/(FACE_ABC.length-1));mkSlid(r);MKR.warn='';act._mark();};r.onchange=()=>mkMark();g.append(l);});
    s._mark=()=>{const V=dialsOf(D.look);for(const l of g.children){const r=l.lastChild;r.value=Math.round(V[r._k]*(FACE_ABC.length-1));mkSlid(r);}};s.append(h,g);I.append(s);}}
const mkSlid=r=>{const v=r.value/r.max;r.style.setProperty('--v',(v*100).toFixed(1)+'%');const d=DIALS[DIALN[r._k]];r.setAttribute('aria-valuetext',v<.12?d[2]:v<.40?'More '+d[2].toLowerCase()+' than not':v<.60?'In between':v<.88?'More '+d[3].toLowerCase()+' than not':d[3]);};
/* Maud mentions it, once, to anybody who was here before there were sliders */
let _mfT=0;function faceNews(dt){if((_mfT+=dt||0)<4)return;_mfT=0;if(MSG.told.faces||MSG.step!==9||(P.done||0)<1||P.job||P.inside||COOP.ride||SHF.on||MSG.q.dispatch.length||MSG.opt.dispatch.length)return;told('faces');if(faceOk(LOOK[16]))return;
  tell('dispatch',['The mirror at the town hall does faces now. Noses, eyebrows, the lot. It\'s free, and nobody watches.','Yours is fine as it is. I only mention it because Bev went in for a chin and came out with cheekbones.']);}
