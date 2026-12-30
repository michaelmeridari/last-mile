/* ---------- photographed surfaces ----------
   The grain of real things, laid over the colours and patterns the shaders work out for themselves, with the little hollows and bumps catching the light.
   Four pictures, each holding three photographs, one in each colour. Mid grey is no change. All are from ambientCG.com and free of any rights (CC0):
     grain.jpg    red tarmac (Asphalt031), green stone with the marks of the tools on it (Concrete048), blue stone with its beds showing (Travertine009)
     ground.jpg   red grass (Ground037), green a cliff (Rock023), blue sand and earth (their old "sand")
     wood.jpg     red boards, their grain going up the picture (WoodFloor040), green plaster (Plaster001), blue bark (Bark014)
     cloth.jpg    red linen, green leather, blue wool (rough_linen, brown_leather and wool_boucle from polyhaven.com, CC0 as well)
     leaf.jpg     red leaves, green broken stone (Rocks07), blue rough grass (both from the old cc0textures.com, now ambientCG)
   PHOTO.k      0 as it always was, 1 photographed ('lm-photo' keeps it). The buttons are in the pause menu
   To use it, give worldFX (geo.js) a photo: what to do after the colour's settled. It can be one of PHOTOK's names, or some GLSL of its own that uses
     vPH                  where you are in metres, measured from close by (far out east the world's own numbers are too long for a millimetre)
     phP()                the two of them that lie along the face you're looking at (up is .y on a wall)
     phM(c,p,kind,amt)    lays kind over the colour c. 1 plaster 2 wood 3 cut stone 4 cliff 5 earth 6 grass 7 bark 8 concrete 9 cloth 10 old metal 11 leaves 12 broken stone 13 leather 14 wool
     phAuto(c)            works out from the colour what a painted thing is probably made of, for furniture and odds and ends. The way the grain runs is hidden in how long the
                          normal is (GB.quad and GB.tube, geo.js)
     gBp                  how high the surface stands, in metres, for the light */
const PHOTO={k:{value:0},T:{},asked:false,o:{value:new THREE.Vector3()},far:{value:1}};
for(const k of['uPh','uPh2','uPh3','uPh4','uPh5']){const t=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1,THREE.RGBAFormat);t.needsUpdate=true;PHOTO.T[k]={value:t};}
PHOTO.u={...PHOTO.T,uPhK:PHOTO.k,uPhO:PHOTO.o};
/* what each kind is: v how much lighter or darker, h how high. dx, dy: how it runs across the screen; f, m, l: how near it is */
const PHKIND={1:'vec3 g=phG3(p,2.56,dx,dy);v=g.g*.20*m;h=g.g*.0011*f;if(f>0.){float q=phG(p,1.024,dx,dy).r;v+=q*.05*f;h+=q*.0006*f;}',
  2:'vec3 g=phG3(p,1.6,dx,dy);v=g.r*.42*m;h=g.r*.0011*f;',
  3:'vec3 g=phG(p,1.6,dx,dy);v=(g.b*.30+g.g*.24)*m;h=(g.g*.0010+g.b*.0008)*f;',
  4:'vec3 g=phG2(p,4.096,dx,dy),q=phG2(p*1.25+3.,16.,dx*1.25,dy*1.25);float w=smoothstep(.9,.06,l);v=(g.g*.55*m+q.g*.42*w);h=g.g*.018*m;if(f>0.){float r=phG(p,1.6,dx,dy).r;v+=r*.16*f;h+=r*.0016*f;}',
  5:'mat2 R=mat2(.8,.6,-.6,.8);vec3 g=phG2(p,2.048,dx,dy),q=phG2(R*p,8.192,R*dx,R*dy);v=(g.b*.40+q.r*.16)*m;h=(g.b*.0035)*f;',
  6:'mat2 R=mat2(.8,.6,-.6,.8);vec3 g=phG2(p,2.048,dx,dy),q=phG2(R*p,8.192,R*dx,R*dy);v=(g.r*.52+q.r*.34)*m;h=g.r*.0050*f;',
  7:'vec3 g=phG3(p,1.024,dx,dy);v=g.b*.55*m;h=g.b*.006*f;',
  8:'vec3 g=phG(p,2.048,dx,dy),q=phG3(p,4.096,dx,dy);v=(g.g*.20+g.r*.13+q.g*.15)*m;h=(g.g*.0008+g.r*.0008)*f;',
  9:'vec3 g=phG5(p,.32,dx,dy);float w=smoothstep(.016,.002,l);v=g.r*.30*w;h=g.r*.00022*smoothstep(.006,.001,l);',
  13:'vec3 g=phG5(p,.256,dx,dy);float w=smoothstep(.012,.0015,l);v=g.g*.34*w;h=g.g*.00030*smoothstep(.005,.0008,l);',
  14:'vec3 g=phG5(p,.40,dx,dy);float w=smoothstep(.016,.002,l);v=g.b*.34*w;h=g.b*.00050*smoothstep(.007,.001,l);',
  10:'vec3 g=phG3(p,1.024,dx,dy);v=(g.g*.13)*m;',
  11:'vec3 g=phG4(p,1.024,dx,dy),q=phG4(p.yx+.3,2.56,dx.yx,dy.yx);v=g.r*.70*m+q.r*.45*smoothstep(.5,.05,l);h=g.r*.0022*f;gLf=(g.r+q.r*.8)*m;',
  12:'vec3 g=phG4(p,2.56,dx,dy);v=g.g*.55*m;h=g.g*.012*f;'};
/* every shader gets the kinds it uses and no others, each as a thing of its own. One that could do the lot, asked for by number, was put into the shader again at every place it was
   used, fourteen kinds and all, and Windows (which turns GLSL into something else first) could be so long about it that it took the graphics card away */
/* No bare 'return;' in any of this: one inside a function that's used within an if within an if makes Windows' shader compiler fall over, and the whole picture with it (30 December 2026) */
const phLean=f=>{if(!f.includes('//PHM'))return f;const i=f.indexOf('//PHA'),j=f.indexOf('//PHZ');if(!/phAuto\(/.test(f.slice(0,i)+f.slice(j)))f=f.slice(0,i)+f.slice(j);const U=new Set();
  let o='',a=0;for(let q;(q=f.indexOf('phM(',a))>=0;){let d=0,n=0,b=q+4,c0=-1,c1=-1;for(;b<f.length;b++){const c=f[b];if(c==='(')d++;else if(c===')'){if(!d)break;d--;}else if(c===','&&!d){n++;if(n===2)c0=b;else if(n===3)c1=b;}}const k=f.slice(c0+1,c1).trim();if(!PHKIND[k])throw new Error('photo: a kind has to be a plain number: '+f.slice(q,b+1));U.add(k);o+=f.slice(a,q)+'phM'+k+'('+f.slice(q+4,c0);a=c1;}f=o+f.slice(a);
  return f.replace('//PHM',[...U].map(k=>`void phM${k}(inout vec3 c,vec2 p,float A){vec2 dx=dFdx(p),dy=dFdy(p);float l=max(length(dx),length(dy)),f=smoothstep(.045,.004,l),m=smoothstep(.22,.02,l),v=0.,h=0.;if(m>0.&&uPhK>.01&&A>0.){${PHKIND[k]}c*=max(.0,1.+uPhK*A*v);gBp+=A*h;}}\n`).join(''));};
const PHOTO_GL=`#define PHGL
uniform sampler2D uPh,uPh2,uPh3,uPh4,uPh5;uniform float uPhK;
#ifndef PHBARE
varying vec3 vPH;varying float vPL;
#endif
float gBp=0.,gLf=0.;
vec3 phG(vec2 p,float s,vec2 dx,vec2 dy){return texture2DGradEXT(uPh,p/s,dx/s,dy/s).rgb*2.-1.;}
vec3 phG2(vec2 p,float s,vec2 dx,vec2 dy){return texture2DGradEXT(uPh2,p/s,dx/s,dy/s).rgb*2.-1.;}
vec3 phG3(vec2 p,float s,vec2 dx,vec2 dy){return texture2DGradEXT(uPh3,p/s,dx/s,dy/s).rgb*2.-1.;}
vec3 phG4(vec2 p,float s,vec2 dx,vec2 dy){return texture2DGradEXT(uPh4,p/s,dx/s,dy/s).rgb*2.-1.;}
vec3 phG5(vec2 p,float s,vec2 dx,vec2 dy){return texture2DGradEXT(uPh5,p/s,dx/s,dy/s).rgb*2.-1.;}
vec3 phLift(vec3 N,float h,vec3 vp){vec3 X=dFdx(-vp),Y=dFdy(-vp),A=cross(Y,N),B=cross(N,X);float d=dot(X,A);vec3 g=sign(d)*(dFdx(h)*A+dFdy(h)*B)*smoothstep(.03,.30,abs(dot(N,normalize(vp))));return normalize(abs(d)*N-g);}
vec3 phLiftO(vec3 N,float h,vec3 p){vec3 X=dFdx(p),Y=dFdy(p),A=cross(Y,N),B=cross(N,X);float d=dot(X,A);return normalize(abs(d)*N-sign(d)*(dFdx(h)*A+dFdy(h)*B));}
#ifndef PHBARE
vec3 phN(){vec3 n=cross(dFdx(vPH),dFdy(vPH));return abs(n)/(length(n)+1e-12);}
vec2 phP(){vec3 n=phN();return n.y>max(n.x,n.z)?vPH.xz:n.x>n.z?vPH.zy:vPH.xy;}
#endif
//PHM
#ifndef PHBARE
/* the grain's way: vPL is how long the normal is. 1 nobody's said; .90 up the wall; .92 along it; .94 to .98 flat, turned that far round */
vec2 phW(){vec3 n=phN();float k=vPL;if(n.y>max(n.x,n.z)){if(k<.935||k>.985)return vPH.zx;float a=floor((k-.94)/.04*32.+.5)/32.*3.14159265;return vec2(cos(a)*vPH.x-sin(a)*vPH.z,sin(a)*vPH.x+cos(a)*vPH.z);}
  vec2 p=n.x>n.z?vPH.zy:vPH.xy;return k>.91&&k<.985?p.yx:p;}
//PHA
void phAuto(inout vec3 c){if(uPhK>.01){float M=max(c.r,max(c.g,c.b)),m=min(c.r,min(c.g,c.b)),s=(M-m)/(M+.001);
  float wd=smoothstep(.04,.14,(c.r-c.g)/(M+.001))*smoothstep(.06,.20,(c.g-c.b)/(M+.001))*smoothstep(.93,.80,c.r)*smoothstep(.09,.15,c.r)*smoothstep(.86,.72,s);
  if(wd>.02)phM(c,phW(),2,wd);
  float gr=(1.-wd)*smoothstep(.24,.12,s);if(gr>.02){vec2 q=phP();if(M>.72)phM(c,q,1,gr*.85);else phM(c,q,8,gr*(M<.2?.35:.85));}
  float ot=(1.-wd)*(1.-gr)*.5;if(ot>.02)phM(c,phP(),1,ot);}}
//PHZ
#endif
`;
/* in a shader's emissive part, which comes after the normal's settled and before the light falls on it */
const PHOTO_LIFT='if(uPhK>.01)normal=phLift(normal,gBp*uPhK,vViewPosition);';
const PHOTOK={own:'',auto:'phAuto(diffuseColor.rgb);',wood:'phM(diffuseColor.rgb,phW(),2,1.);'};
['','plaster','','stone','cliff','earth','grass','bark','concrete','cloth','metal','leaf','scree','leather','wool'].forEach((n,k)=>{if(n)PHOTOK[n]='phM(diffuseColor.rgb,phP(),'+k+',1.);';});
/* what worldFX adds for a material that has photo set. here: where vPH comes from (local 'l': the thing's own space, for whatever moves) */
function photoFX(mat,o){const L=o.photoL;/* 'bare': it says for itself where it is (people), and has no room for two more things to hand over */if(L==='bare')return{u:PHOTO.u,vert:'',vertMain:'',vertEnd:'',frag:'#define PHBARE\n'+PHOTO_GL,color:'',emissive:''};return{u:PHOTO.u,vert:'uniform vec3 uPhO;varying vec3 vPH;varying float vPL;',
  vertMain:'vPL=length(normal);',vertEnd:L?'vPH=position;':'{vec4 q_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq_=instanceMatrix*q_;\n#endif\nvPH=mat3(modelMatrix)*q_.xyz+(modelMatrix[3].xyz-uPhO);}',
  frag:PHOTO_GL,color:o.photo==='own'?'':'\nif(uPhK>.01){'+(PHOTOK[o.photo]||o.photo)+'}\n',emissive:mat.isMeshPhongMaterial||mat.isMeshStandardMaterial?PHOTO_LIFT:''};}
/* for the rooms (buildings.js, homes.js), which light themselves: each style of surface has its photograph. PHOTO_ROOM goes after the styles */
const PHOTO_RVS=['varying vec3 vPH;varying float vPL;','vPH=position;vPL=length(normal);'],PHOTO_ROOM=`if(uPhK>.01&&glow<.5){if(s==0.)phAuto(c);else if(s==1.)phM(c,p.xz,2,.85);else if(s==2.)phM(c,fl,8,1.);else if(s==3.)phM(c,abs(n.y)>.6?fl:wl,9,1.3);else if(s==4.)phM(c,wl,2,.40);else if(s==5.||s==11.)phM(c,wl,1,.75);else if(s==7.)phM(c,phW(),2,1.);else if(s==9.)phM(c,phP(),10,.8);else if(s==10.)phM(c,wl,3,1.);else if(s==13.)phM(c,wl.yx,2,1.);n=phLiftO(n,gBp*uPhK,p);}
`;
/* every frame: a kilometre and a bit at a time, so that the photographs don't move when it does (their sizes all go into 1024) */
function photoHere(x,z){PHOTO.o.value.set(Math.round(x/1024)*1024,0,Math.round(z/1024)*1024);}
function photoSet(on){PHOTO.k.value=on?1:0;try{localStorage.setItem('lm-photo',on?'1':'0');}catch(_){}
  if(on&&!PHOTO.asked){PHOTO.asked=true;const L=new THREE.TextureLoader();for(const[k,n]of[['uPh','grain'],['uPh2','ground'],['uPh3','wood'],['uPh4','leaf'],['uPh5','cloth']])L.load('img/photo/'+n+'.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;PHOTO.T[k].value=t;});}}
{let v='1';try{v=localStorage.getItem('lm-photo')||'1';}catch(_){}photoSet(v==='1');}
/* the pair of buttons in the pause menu */
{const B=[...document.querySelectorAll('#phoBtns button')],show=()=>B.forEach(b=>{const on=(b.dataset.ph==='1')===(PHOTO.k.value>0);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});B.forEach(b=>b.addEventListener('click',()=>{photoSet(b.dataset.ph==='1');show();}));show();}

/* ---------- what shines ----------
   Paint, chrome and glass show the place they're in: the sky, the hills and the trees, off the same mirror the water has (js/water.js fills these in and keeps it fresh).
     SHINE.u, SHINE_GL   for a shader that wants it. shEnv(r,blur): what's to be seen that way, r in the world. shR(): where the eye bounces off to from here
     shineFX(mat,f0,k)   for a plain Phong material: so much of it seen straight on, and so much more at a glance */
const SHINE={u:{uShE:{value:null},uShK:{value:0},uShO:{value:1},uShH:{value:new THREE.Color(.8,.85,.9)},uShT:{value:new THREE.Color(.3,.5,.8)}}};
const SHINE_GL=`uniform samplerCube uShE;uniform float uShK,uShO;uniform vec3 uShH,uShT;
vec3 shEnv(vec3 r,float b){vec3 s=mix(uShH,uShT,pow(clamp(r.y*1.5,0.,1.),.62)),g=(uShH*.55+uShT*.2)*vec3(.34,.33,.30),e=mix(g,s,smoothstep(-.05,.07,r.y));return mix(e,textureCube(uShE,r,b).rgb,uShK*smoothstep(-.75,-.35,r.y))*mix(.35,1.,uShO);}
vec3 shR(vec3 V,vec3 N){return normalize((vec4(reflect(-V,N),0.)*viewMatrix).xyz);}
float shF(vec3 V,vec3 N){return pow(1.-clamp(abs(dot(V,N)),0.,1.),5.);}
`;
const shineFX=(m,f0,k,o)=>worldFX(m,{beam:false,...o,key:'shine'+((o||{}).key||'')+f0+'_'+k,uniforms:{...SHINE.u,...((o||{}).uniforms||{})},frag:SHINE_GL+((o||{}).frag||''),emissive:((o||{}).emissive||'')+`{vec3 sV=normalize(vViewPosition);totalEmissiveRadiance+=shEnv(shR(sV,normal),1.)*mix(vec3(1.),diffuseColor.rgb*1.6,${(f0>.2?1:0).toFixed(1)})*(${f0.toFixed(3)}+${k.toFixed(3)}*shF(sV,normal));}`});
