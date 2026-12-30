/* ---------- photographed surfaces ----------
   The grain of real tarmac and real cut stone, laid over the colours and patterns the shaders work out for themselves, with the little hollows and bumps catching the light.
   img/photo/grain.jpg holds three photographs, one in each colour: red tarmac, green stone with the marks of the tools on it, blue stone with its beds showing. All three are
   from ambientCG.com (Asphalt031, Concrete048, Travertine009), which are free of any rights (CC0). Mid grey is no change.
     PHOTO.k      0 as it always was, 1 photographed ('lm-photo' keeps it). The tick box is in the pause menu
     PHOTO_GL     for a shader's frag: phG(metres, how many metres the photo covers, dx, dy) gives the three, and phLift(normal, height in metres) tilts the light with it
   Anything that uses it adds ...PHOTO.u to its uniforms. */
const PHOTO={k:{value:0},t:{value:new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1,THREE.RGBAFormat)},asked:false};PHOTO.t.value.needsUpdate=true;PHOTO.u={uPh:PHOTO.t,uPhK:PHOTO.k};
const PHOTO_GL=`uniform sampler2D uPh;uniform float uPhK;float gBp=0.;
vec3 phG(vec2 p,float s,vec2 dx,vec2 dy){return texture2DGradEXT(uPh,p/s,dx/s,dy/s).rgb*2.-1.;}
vec3 phLift(vec3 N,float h,vec3 vp){vec3 X=dFdx(-vp),Y=dFdy(-vp),A=cross(Y,N),B=cross(N,X);float d=dot(X,A);vec3 g=sign(d)*(dFdx(h)*A+dFdy(h)*B);return normalize(abs(d)*N-g);}
`;
/* in a shader's emissive part, which comes after the normal's settled and before the light falls on it */
const PHOTO_LIFT='if(uPhK>.01)normal=phLift(normal,gBp*uPhK,vViewPosition);';
function photoSet(on){PHOTO.k.value=on?1:0;try{localStorage.setItem('lm-photo',on?'1':'0');}catch(_){}
  if(on&&!PHOTO.asked){PHOTO.asked=true;new THREE.TextureLoader().load('img/photo/grain.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;PHOTO.t.value=t;});}}
{let v='1';try{v=localStorage.getItem('lm-photo')||'1';}catch(_){}photoSet(v==='1');}
/* the pair of buttons in the pause menu */
{const B=[...document.querySelectorAll('#phoBtns button')],show=()=>B.forEach(b=>{const on=(b.dataset.ph==='1')===(PHOTO.k.value>0);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});B.forEach(b=>b.addEventListener('click',()=>{photoSet(b.dataset.ph==='1');show();}));show();}
