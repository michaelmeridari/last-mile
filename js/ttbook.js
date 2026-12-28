/* ---------- Tortanya's wildlife book, and the binoculars ----------
   Light and always loaded, so that the book on the phone has its pages wherever you are. A kind is ticked off by sighting() in js/wildlife.js:
   in plain view, near the middle of what you're looking at, for half a second. TWBK: [region, what the book says about it]. */
const TWBK={elephant:['sav','Remembers everything. Holds one grudge, against a wheelbarrow.'],giraffe:['sav','Six foot of neck and still can\'t see what\'s in front of its feet.'],zebra:['sav','A horse that got dressed in the dark. No two the same. Nobody\'s checked them all.'],antelope:['sav','Ninety per cent legs, ten per cent doubt.'],
  lion:['sav','Asleep for twenty hours a day. Calls the other four "work".'],warthog:['sav','Runs with its tail up so the children can follow. The children think it\'s the radio.'],ostrich:['sav','Doesn\'t bury its head. Does look like it\'s thinking about it.'],hippo:['sav','A bath with opinions. Give it the bath.'],
  ttflamingo:['sav','Stands on one leg because standing on none didn\'t work.'],stork:['sav','Dressed for a wedding, up to its knees in a pond.'],vulture:['sav','Not waiting for you in particular. Try not to take it personally.'],
  monkey:['jun','Has your snack. Had it before you did.'],macaw:['jun','Always in pairs, always mid-argument.'],toucan:['jun','The beak weighs nothing. The self-regard weighs plenty.'],jaguar:['jun','You\'ve seen one. It has seen you eleven times.'],sloth:['jun','Moving as you read this. Probably.'],
  tapir:['jun','Part pig, part elephant, all apology.'],morpho:['jun','Blue on top, brown underneath. Shuts itself like a book when it\'s been looked at enough.'],ants:['jun','Carry fifty times their own weight and never once mention it.'],treefrog:['jun','Red eyes, orange feet, blue trousers. Hopes nobody notices.']};
if(LANDS.altanuur)Object.assign(WILD_SEEN,ALSEEN);
Object.assign(WILD_SEEN,{elephant:['Elephants',330],giraffe:['Giraffes',420],zebra:['Zebras',260],antelope:['Antelope',210],lion:['Lions',170],warthog:['Warthogs',110],ostrich:['Ostriches',220],hippo:['Hippos',170],ttflamingo:['Waterhole flamingos',170],stork:['A saddle-billed stork',110],vulture:['Vultures',420],
  monkey:['Monkeys',55],macaw:['Scarlet macaws',110],toucan:['A toucan',45],jaguar:['A jaguar',90],sloth:['A sloth',34],tapir:['A tapir',80],morpho:['A blue morpho',16],ants:['Leafcutter ants',6],treefrog:['A red-eyed tree frog',5]});
const TWREG={sav:['The Kiroto plains',600,'The savanna\'s full set. Kestrel Books want it for the shelf by the till.'],jun:['The jungle',900,'Every page of the jungle. Nobody at Kestrel Books believed there\'d be a jaguar.']};
let TWGOT={};try{TWGOT=JSON.parse(localStorage.getItem('lm-twbook')||'{}')||{};}catch(_){}
const twSaveBook=()=>{try{localStorage.setItem('lm-twbook',JSON.stringify(TWGOT));}catch(_){}};
const twKinds=r=>Object.keys(TWBK).filter(k=>TWBK[k][0]===r),twSeenN=r=>twKinds(r).filter(k=>WBOOK[k]).length;
/* a region finished: paid once */
function twRegions(quiet){for(const r in TWREG){if(TWGOT[r]||twSeenN(r)<twKinds(r).length)continue;TWGOT[r]=1;twSaveBook();const[n,p,s]=TWREG[r];P.cash+=p;ledger('Wildlife book: '+n.toLowerCase(),p);sfx('delivery-done',.7);note('Wildlife book',n+' complete');note('Bank','£'+p+' · '+s);}}
{const f=sighting;sighting=function(k,x,y,z,dt){const had=WBOOK[k];f(k,x,y,z,dt);if(!had&&WBOOK[k]&&TWBK[k]){toast(WILD_SEEN[k][0],TWBK[k][1]);HINT.t=5.5;twRegions();}};}
function twBook(){const h=r=>{const L=twKinds(r),n=twSeenN(r);return`<div class="row" style="margin-top:8px"><b>${TWREG[r][0]}</b><span class="dim">${n} of ${L.length}${TWGOT[r]?' · complete':''}</span></div>`+L.map(k=>WBOOK[k]?`<div class="row"><span>${WILD_SEEN[k][0]}</span><b>${WBOOK[k]} time${WBOOK[k]>1?'s':''}</b></div><div class="dim" style="margin:-3px 0 6px">${TWBK[k][1]}</div>`:`<div class="row"><span class="dim">Not spotted yet</span></div>`).join('');};
  return C('WILDLIFE BOOK: TORTANYA',h('sav')+h('jun'));}

/* ---- binoculars, from the ranger station: the right mouse button already looks closer, and with these on your neck it looks a lot closer ---- */
const TWBIN={has:false,el:null,on:0};try{TWBIN.has=localStorage.getItem('lm-twbin')==='1';}catch(_){}
const twBinOn=()=>(TWBIN.has||TWBIN.lent)&&P.foot&&!P.inside;
const twFov=()=>twBinOn()?8.5:30;
/* how far a push of the mouse turns you, looking through them */
const twAim=()=>twBinOn()&&zoomF>.05?clamp(camera.fov/62,.14,1):1;
function twBinTick(){const on=twBinOn()&&zoomF>.55;if(!on&&!TWBIN.on)return;if(!TWBIN.el){const e=TWBIN.el=document.createElement('div');e.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity .12s';e.innerHTML='<svg width="100%" height="100%" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice"><defs><filter id="twb"><feGaussianBlur stdDeviation="1.1"/></filter><mask id="twm"><rect x="-100" y="-100" width="400" height="300" fill="#fff"/><g filter="url(#twb)" fill="#000"><circle cx="72" cy="50" r="42"/><circle cx="128" cy="50" r="42"/></g></mask></defs><rect x="-100" y="-100" width="400" height="300" fill="#050403" mask="url(#twm)"/></svg>';document.body.appendChild(e);}
  if(on!==!!TWBIN.on){TWBIN.on=on?1:0;TWBIN.el.style.opacity=on?1:0;}}
/* what lives on Isenhalm (js/isbeasts.js) only gets a page once you've been: nobody's told you there's anywhere to go */
try{if(localStorage.getItem('lm-isb'))Object.assign(WILD_SEEN,{isbear:['A polar bear and her cubs',340],iswalrus:['Walruses',150],isfox:['An arctic fox',75],isnarwhal:['Narwhals',380],isgull:['Ivory gulls',190]});}catch(_){}
