/* ---------- people, made here ----------
   Who's about, where, and doing what. Their bodies, clothes and faces are in folk.js, and the paint for those in folkpaint.js.
   A few body types, stamped out many times. Each vertex knows which limb it belongs to and the
   shader bends the limbs, so a street full of walkers is a handful of draw calls.
   iMisc = skin tone, walk phase, stride (0 standing), pose (0 arms by the sides, 1 looking at a phone (or for half of them .7, a book: putPerson decides), .1 hands folded, 1.3 holding an
   umbrella, 2 waving, 6 to 9 a party (see pose), 3 hands at a counter, .3 one hand held still (a dog's lead), 4 an officer talking, 5 mopping, 10 sitting, 10.3 sitting with hands in the lap (20.3: with legs crossed, on a cushion), 11 sitting with a phone)
   iVar  = hair shape, hat, a sum of extras (see variety), build
   aP    = limb (0 trunk, 1 and 3 arms, 5 and 7 legs, 9 head), colour (see tone), and which choice of hair, hat or extra it belongs to */
/* what the pixels are told: where on the person this is, and who they are */
const PPL_VARY=`void folkVary(vec3 p){vD0=vec4(fkD(iFace.x,0.),fkD(iFace.x,1.),fkD(iFace.x,2.),fkD(iFace.y,0.));vD1=vec4(fkD(iFace.y,1.),fkD(iFace.y,2.),fkD(iFace.z,0.),fkD(iFace.z,1.));vD2=vec4(fkD(iFace.z,2.),fkD(iFace.w,0.),mod(floor(fkD(iFace.w,1.)*63.+.5),8.),fkD(iFace.w,2.));vMSm=floor(iBod.y)/63.;
  vR=aP.x>8.5?(p-vec3(0.,FHY,0.))/FHS:p;float ct=fkCat(aP.y);if(abs(aP.y-14.)<.1&&bit(2.)>.5||abs(aP.y-15.)<.1&&bit(3.)>.5)ct=0.;vK=vec4(ct,aP.x,fract(uTime*.23+iMisc.y*3.7)>.972?1.:0.,iVar.x+(bit(14.)>.5?100.:0.)+(bit(15.)>.5?200.:0.));vHr=iHair;vSk=skinTone(iMisc.x);}
`;
const PPL_VERT=FOLK_SHAPE+`attribute vec3 aP;attribute vec3 iTop,iLeg,iHair;attribute vec4 iMisc,iVar;varying vec3 vPC,vWN;
void rx(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p+=o;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void ry(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s);p+=o;n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);}
void rz(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p+=o;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
float bit(float k){return mod(floor(iVar.z/exp2(k)+.001),2.);}
void pose(inout vec3 p,inout vec3 n){float A=iMisc.z,f=iMisc.y,po=iMisc.w,l=aP.x;float sit=step(9.5,po);if(sit>.5)po-=10.;float xl=step(9.5,po);if(xl>.5)po-=10.;   /* 20 and up: the same as 10, cross-legged on a cushion */
#ifdef DOG
  if(l>4.5){float bk=step(6.5,l),sd=mod(l,2.)>.5?1.:-1.;rx(p,n,vec3(0.,.34,bk>.5?.2:-.2),A*.7*sin(f*1.7+(bk>.5?3.14:0.)+(sd>0.?0.:3.14)));}
  else if(l>3.5)p.x+=sin(uTime*9.+f)*.10*max(p.y-.4,0.)*4.;
#else
  /* whatever this person hasn't got folds away to nothing */
  float o=aP.z;if(o>.5){bool on=o<9.5?abs(iVar.x-o)<.55:o<10.5?iVar.x>.5:o<19.5?abs(iVar.y-o+10.)<.5:o<39.5?bit(o-20.)>.5:o<40.5?abs(po-1.)<.1:abs(po-.7)<.05;if(abs(o-25.)<.1&&(sit>.5||po>1.6))on=false;if(!on){p=vec3(0.,1.2,0.);return;}}
  float w=sin(f),c=cos(f),I=1.-min(A,1.),y0=p.y,b=iVar.w,old=bit(6.);
  float br=sin(uTime*1.3+f)*I,ws=clamp(2.6*sin(uTime*.33+f*1.7),-1.,1.)*I*(1.-sit);   /* breathing; weight on one leg, then the other */
  if(l<8.5){p.xz*=mix(b,1.,l<4.5?smoothstep(1.40,1.47,y0):0.);if(l<.5&&p.z<0.)p.z-=max(0.,b-1.)*.42*smoothstep(.92,1.04,y0)*smoothstep(1.32,1.14,y0);}
  float SX=(fract(iBod.y)-.5)*.044;if(l<8.5&&aP.y<99.)fkShape(p,n,l,iBod,SX);else if(l<4.5)p.x+=(p.x<0.?-1.:1.)*SX*smoothstep(.04,.17,abs(p.x));
  if(l>8.5){if(abs(iVar.y)>.5&&aP.y>2.5&&aP.y<3.5&&o<9.5){vec3 q=(p-vec3(0.,FHY+.02*FHS,0.))/FHS;float k=smoothstep(-.01,.05,q.y);q.xz*=mix(1.,.90,k);q.y*=mix(1.,.84,k);p=q*FHS+vec3(0.,FHY+.02*FHS,0.);}if(aP.y<99.&&(o<10.5||abs(o-21.)<.1||abs(o-20.)<.1))fkFaceM(p,n);}
  if(l>.5&&l<4.5||l<.5&&aW.x>.001){float sd=l<.5?(p.x<0.?-1.:1.):l<2.5?-1.:1.,e=l<.5?0.:smoothstep(1.18,1.08,y0),fw=-sd*w*A;
    float sh=.03+fw*.38+br*.012-old*.10,el=.27+.10*A+.17*max(fw,0.),in_=.18,ou=-.030+.06*A+iBod.x*.13+max(0.,iBod.z)*.035,ez=0.;
    if(sit>.5){sh=.62;el=.85;in_=.35;if(po>.2&&po<.5){sh=.50;el=.72;in_=.62;}
      if(po>.6&&po<.8){sh=.36;el=1.62;in_=.38;}else if(po>.5&&po<1.2){if(sd>0.){sh=.72;el=1.52;in_=.45;}else{sh=.50;el=.72;in_=.55;}}if(po>1.2){sh=1.22;el=.22;in_=0.;if(po<1.8&&sd<0.){sh=2.7;el=.3+.3*sin(uTime*9.);}}}
    else if(po>.05&&po<.15){sh=.20;el=.72;in_=1.12-.10*max(sd,0.);}   /* hands folded in front, waiting for nothing in particular */
    else if(po>.6&&po<.8){sh=.36;el=1.62;in_=.38;}   /* a book, in both of them: it lies across the palms (folkBits) */
    else if(po>.2&&po<.5&&sd>0.){sh=.18+fw*.05;el=.35;in_=.12;}   /* a hand with a lead in it doesn't swing */
    else if(po>.5&&po<1.2&&sd>0.){sh=.36;el=1.72;in_=.55;}
    else if(po>1.2&&po<1.5&&sd>0.){sh=.30;el=1.62;in_=.22;}
    else if(po>1.5&&po<2.5&&sd>0.){sh=.10;el=.10;ou=1.55;ez=1.25+.38*sin(uTime*8.5);in_=0.;}
    else if(po>5.5){   /* a party: 6 both arms up, 7 something held high, 8 arms round whoever's either side, 8.6 round somebody in front, 9 just looking up */
      if(po<6.5){sh=2.72+.16*sin(uTime*7.+f*3.);el=.30+.18*sin(uTime*7.3+f);in_=0.;ou=-.30;}else if(po<7.5){if(sd>0.){sh=2.25+.06*sin(uTime*1.7+f);el=.35;in_=0.;ou=-.10;}}
      else if(po<8.3){sh=.12;el=.50;in_=.25;ou=1.12;}else if(po<8.9){sh=1.12;el=.72;in_=.80;ou=.10;}}
    else if(po>4.5){if(sd<0.){sh=.54;el=1.36;in_=.95;ou=.05;}else{sh=.70;el=.32;in_=1.45;ou=-.05;}}   /* both hands on a mop */
    /* 4.3: two people having a natter. Hands low and loose, one of them making the point now and then; some keep the other at their belt. Nothing comes up as high as anybody's hair */
    else if(po>4.2){if(sd<0.){float h=step(.5,fract(f*1.37));sh=mix(.03,-.06,h);el=mix(.20,1.02,h)+.03*sin(uTime*.6+f);in_=mix(.12,.62,h);ou=mix(.03,.10,h);}else{float g=smoothstep(.25,.95,sin(uTime*.7+f))*(.75+.25*sin(uTime*2.2));sh=.03+.13*g;el=.22+.62*g;in_=.22;ou=.03;}}
    else if(po>3.5){if(sd<0.){sh=.34;el=1.30;in_=.85;}else{float g=smoothstep(.1,.8,sin(uTime*.9+f))*(.7+.3*sin(uTime*3.1));sh=.12+.22*g;el=.42+.95*g;in_=.35;}}
    else if(po>2.5){float g=sin(uTime*.7+f*2.+sd*.8);sh=.34+.07*g;el=.98+.10*sin(uTime*1.1+f+sd);in_=.50+.08*g;ou=.10;}
    if(abs(o-25.)<.1)rx(p,n,vec3(0.,.80,0.),-(el+sh)*.85);   /* a bag hangs straight down, whatever the arm's doing */
    /* a hand holding a phone is palm up, with the phone lying in it */
    if((sd>0.||po<.8)&&po>.5&&po<1.2&&o<39.5)ry(p,n,vec3(sd*.214,0.,0.),-1.5708*sd*smoothstep(.94,.895,y0));
    /* waving: the forearm turns over, so it's the palm you see and not the edge of the hand */
    if((sit<.5&&sd>0.&&po>1.5&&po<2.5||sit>.5&&sd<0.&&po>1.2&&po<1.8)&&o<39.5)ry(p,n,vec3(sd*.214,0.,0.),-1.5708*(1.-smoothstep(.89,1.09,y0)));
    if(e>0.){vec3 E=vec3(sd*(.206*b+SX),1.13,0.);rx(p,n,E,el*e);rz(p,n,E,sd*ez*e);ry(p,n,E,sd*in_*e);}
    vec3 S=vec3(sd*(.185*b+SX),1.385,0.);rx(p,n,S,sh*aW.x);rz(p,n,S,sd*ou*aW.x);p.y+=br*.004;}
  else if(l>4.5&&l<8.5){float sd=l<6.5?-1.:1.,un=max(0.,-sd*ws),q=fract((f+(sd>0.?0.:3.14159))/6.28318-.25),g=max(0.,q-.6)/.4,s1=q<.6?1.-q/.3:-cos(3.14159*g),c1=sin(3.14159*g);   /* q: 0 when the foot comes down, on the ground till .6 and going back as fast as the body goes forward, so it doesn't slide; s1: how far forward, c1: how far through the swing */
    float hp=s1*.41*A+.10*un,up=smoothstep(.36,.62,q)*(1.-smoothstep(.62,.86,q)),kn=-A*(.10+.60*c1*(1.-.35*max(s1,0.))+.24*up)-.20*un,ft=A*(.30*(smoothstep(.78,.97,q)+1.-smoothstep(0.,.09,q))-.62*up)-(hp+kn),tw=.10;
    if(sit>.5){hp=po>1.2?1.2:1.5;kn=po>1.2?-1.55:-1.45+sd*.13*sin(f*5.);ft=po>1.2?.2:-(hp+kn);if(xl>.5){hp=1.37+sd*.05;kn=0.;ft=.25;}}
    if(sit*aW.x>.5){float t=smoothstep(.50,.60,y0);p.x=mix(p.x,sd*.09*b,.24*t);p.z*=1.-.24*t;}   /* thighs under a coat or a skirt keep out of its way */
    if(aP.y>3.5&&aP.y<5.5)rx(p,n,vec3(sd*.09*b,.085,.01),clamp(ft,-.8,.8));
    float k=smoothstep(.57,.43,y0);if(k>0.){if(xl>.5)rz(p,n,vec3(sd*.09*b,.50,0.),-sd*(2.34+sd*.10)*k);else rx(p,n,vec3(sd*.09*b,.50,0.),kn*k);}
    rx(p,n,vec3(sd*.09*b,.92,0.),hp*aW.y);if(sit<.5||xl>.5)ry(p,n,vec3(sd*.09*b,0.,0.),-sd*(xl>.5?.86:tw)*aW.y);
    if(sit>.5&&po>1.2)p.x+=sd*.14*smoothstep(0.,.30,-p.z);else if(sit>.5&&xl<.5)p.x+=sd*.035*smoothstep(0.,.35,-p.z);}   /* knees out round the tank */
  else if(l>8.5){vec3 H=vec3(0.,1.50,.012);float t=.38*sin(uTime*.45+f*3.)*sin(uTime*.19+f)*I,d=-.03+.05*sin(uTime*.31+f*2.)*I;
    if(aP.y>8.5&&aP.y<10.5&&fract(uTime*.23+f*3.7)>.972)p.z+=.014;   /* a blink */
    if(po>.5&&po<1.2){d=-.33;t*=.25;t-=.10;}if(po>2.5&&po<3.5)d-=.10+.10*sin(uTime*.5+f);if(sit<.5&&po>5.5)d=po>8.3&&po<8.9?-.10:.36+.05*sin(uTime*.8+f);if(sit>.5&&po>.4&&po<.5){d=-.62;t=.12;}   /* asleep: 10.45 */rx(p,n,H,d+old*.10);ry(p,n,H,-t);}
  /* coat tails: over the lap when sitting, following the thighs when walking */
  if(l<.5&&y0<.94){float k=smoothstep(.94,.70,y0);if(sit>.5){k=smoothstep(.885,.80,y0);if(p.z<.02){rx(p,n,vec3(0.,.92,-.02),1.50*k);p.y=mix(p.y,.92+max(p.y-.92,0.)*.74,k);p.x*=1.+.10*k;{   /* a coat or a skirt lies over the thighs, down the outsides of them, and folds at the knee */
      float ax=abs(p.x),q=max(0.,ax-.135),m=smoothstep(.86,.78,y0);p.x=mix(p.x,(p.x<0.?-1.:1.)*(min(ax,.135)+.62*q+.035*smoothstep(.82,.50,y0)*smoothstep(.02,.135,ax)),m);p.y=mix(p.y,1.030-1.05*q,m);float kz=min(-.480-p.z,.2);if(kz>0.){p.z+=kz*.92;p.y-=kz*.95;}if(xl>.5){p.z=mix(p.z,max(p.z,-.36),k);p.x*=1.+.9*k*smoothstep(-.05,-.36,p.z);p.y=max(p.y,.86);}}}else{p.y=mix(p.y,.845,k);p.z-=(.90-y0)*.9*k;}}else{p.z*=1.+A*.42*k;p.z-=clamp(p.x*9.,-1.,1.)*w*A*.07*k;}}
  if(sit>.5&&po>1.2&&(l<4.5||l>8.5))rx(p,n,vec3(0.,.92,0.),-.24);
  if(l<4.5||l>8.5){float u=l>.5&&l<8.5?1.:smoothstep(1.0,1.35,y0);
    if(old>.5)rx(p,n,vec3(0.,1.02,0.),-.17*u*(1.-sit*.6));
    if(sit<.5&&po>4.5&&po<5.5)ry(p,n,vec3(0.),.42*sin(uTime*1.5)*u);
    if(l<8.5)ry(p,n,vec3(0.),-w*.10*A*u);p.z-=max(p.y-.9,0.)*.035*A;if(l<.5&&y0>1.05&&y0<1.42)p.z*=1.+br*.012;}
  float hi=smoothstep(.08,.92,p.y);p.x-=c*.020*A*hi;p.x+=ws*.026*hi-ws*.014*smoothstep(1.,1.5,p.y);
  if(sit<.5&&po>5.5){if(po<6.5)p.y+=.07*abs(sin(uTime*5.5+f));else if(po>7.5&&po<8.3)p.x+=.045*sin(uTime*1.5)*p.y;}
  p.y-=.80*(1.-cos(.41*A*w))+.006*abs(ws)*hi;p.y-=.355*sit;
#endif
}
vec3 skinTone(float t){return t<.34?mix(vec3(.93,.74,.62),vec3(.86,.63,.49),t*3.):t<.67?mix(vec3(.80,.56,.40),vec3(.62,.41,.28),(t-.34)*3.):mix(vec3(.50,.33,.23),vec3(.33,.21,.15),(t-.67)*3.);}
vec3 tone(float c){if(c>99.5)c-=100.;vec3 sk=skinTone(iMisc.x);
  if(c>20.5){float i=floor(floor(fkD(iFace.w,1.)*63.+.5)/8.);if(c<21.5)return sk;if(c<22.5)return i<.5?vec3(.86,.83,.76):i<1.5?vec3(.42,.52,.62):i<2.5?vec3(.62,.28,.22):i<3.5?vec3(.16,.18,.22):i<4.5?vec3(.74,.58,.24):vec3(.52,.60,.48);
    if(c<23.5)return iTop;if(c<24.5)return iTop*.92;if(c<25.5)return vec3(.75,.77,.78);if(c<26.5)return vec3(.27,.165,.095);if(c<27.5)return iTop*.80;if(c<28.5)return iTop*1.12+.012;if(c<29.5)return vec3(.62,.50,.28);if(c<30.5)return iLeg;
    if(c<31.5)return vec3(.13,.115,.10);if(c<32.5)return iLeg;if(c<33.5)return vec3(.85,.62,.16);if(c<34.5)return iLeg*1.35+.045;if(c<35.5)return iTop*.86;return bit(3.)>.5?sk:iLeg*.45+.015;}
  float h=fract(iVar.w*37.+iMisc.x*3.);
  if(c<.5)return sk;if(c<1.5)return iTop;if(c<2.5)return iLeg;if(c<3.5)return iHair;if(c<4.5)return h>.86?vec3(.62,.61,.58):h>.6?vec3(.20,.12,.075):vec3(.085,.08,.085);
  if(c<5.5)return vec3(.05);if(c<6.5)return vec3(.88,.86,.82);if(c<7.5)return iTop*.66;if(c<8.5)return sk*vec3(.80,.53,.51);if(c<9.5)return vec3(.90,.89,.87);
  if(c<10.5)return iMisc.x<.3&&h>.4?vec3(.17,.27,.34):vec3(.13,.08,.055);if(c<11.5)return .30+.20*cos(6.283*(h+vec3(0.,.36,.62)));if(c<12.5)return vec3(.74,.77,.79);if(c<13.5)return sk*vec3(.80,.72,.68);
  if(c<14.5)return bit(2.)>.5?sk:iTop;if(c<15.5)return bit(3.)>.5?sk:iLeg;if(c<16.5)return bit(4.)>.5?mix(iTop,vec3(.90,.86,.78),.72):iTop;if(c<17.5)return vec3(.065,.075,.125);if(c>19.5)return vec3(.80,.40,.12);if(c>18.5)return sk*vec3(.86,.67,.63);return vec3(.90,.91,.90);}
`+PPL_VARY;
const PPL_MAIN=`{vec3 nn=objectNormal;folkVary(transformed);pose(transformed,nn);vNormal=normalize(normalMatrix*mat3(instanceMatrix)*nn);vWN=mat3(modelMatrix)*mat3(instanceMatrix)*nn;vPC=tone(aP.y);}`;
function peopleMat(indoor,dog){return worldFX(new THREE.MeshPhongMaterial({color:0xffffff,specular:0}),{photo:'own',photoL:'bare',key:'ppl'+(indoor?'I':'')+(dog?'D':''),defs:dog?'#define DOG\n':'',vert:PPL_VERT,vertMain:PPL_MAIN,noFlip:true,
  frag:FOLK_PAINT,beam:!indoor,
  color:`{diffuseColor.rgb=folkCol();${indoor?'vec3 fn=folkN();gIn=diffuseColor.rgb*(.50+.40*clamp(fn.y*.6+.4,0.,1.)+.10*fn.x+.14*abs(fn.z));diffuseColor.rgb*=.12;':''}}`,
  emissive:indoor?'totalEmissiveRadiance+=gIn;':'normal=normalize((viewMatrix*vec4(folkN(),0.)).xyz);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.78,.5)*uNight*.16;',
  ...(indoor?{frag:FOLK_PAINT+'vec3 gIn;'}:{})});}
const pplMat=peopleMat(false,false),pplInMat=peopleMat(true,false),dogMat=peopleMat(false,true);

class Body extends GB{
  constructor(){super();this.a=[];this.part=0;this.hue=0;this.opt=0;}
  v(x,y,z,nx,ny,nz){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.a.push(this.part,this.hue,this.opt);return this.k++;}
  s(part,hue,opt){this.part=part;this.hue=hue;this.opt=opt||0;return this;}
  tone(h){this.hue=h;return this;}
  /* stacked ellipses: [y, half width, half depth, z offset, x offset] */
  loft(rows,seg,capTop,capBot){const k0=this.k;rows.forEach(([y,rx,rz,oz,ox],i)=>{const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)],sl=(a[1]-b[1])/((b[0]-a[0])||1);
      for(let q=0;q<=seg;q++){const t=q/seg*Math.PI*2,c=Math.cos(t),s=Math.sin(t);let nx=c/Math.max(rx,.01),nz=s/Math.max(rz,.01);const l=Math.hypot(nx,nz);nx/=l;nz/=l;const m=Math.hypot(1,sl);this.v((ox||0)+c*rx,y,(oz||0)+s*rz,nx/m,sl/m,nz/m);
        if(i&&q){const e=k0+i*(seg+1)+q;this.i.push(e-1-seg-1,e-1,e-seg-1,e-seg-1,e-1,e);}}});
    for(const[on,r,u]of[[capTop,rows[rows.length-1],1],[capBot,rows[0],-1]])if(on){const c=this.v(r[4]||0,r[0]+u*.004,r[3]||0,0,u,0);for(let q=0;q<=seg;q++){const t=q/seg*Math.PI*2;this.v((r[4]||0)+Math.cos(t)*r[1],r[0],(r[3]||0)+Math.sin(t)*r[2],0,u,0);if(q)u>0?this.i.push(c,c+q+1,c+q):this.i.push(c,c+q,c+q+1);}}}
  ball(x,y,z,rx,ry,rz,seg,t0,t1){const g=new THREE.SphereGeometry(1,seg||10,Math.round((seg||10)*.7),0,Math.PI*2,t0||0,t1||Math.PI),P=g.attributes.position,k=this.k;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i);this.v(x+X*rx,y+Y*ry,z+Z*rz,X,Y,Z);}for(let i=0;i<g.index.count;i++)this.i.push(k+g.index.getX(i));}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(this.a,3));g.setIndex(this.i);return g;}
}
/* ---- a kit for skin and clothes, shared with the courier (courier.js) ----
   Works on anything with v() and tone(). Rows of points run round from the right (+x) through the back (+z), bottom row first;
   an open patch on the front runs from left to right. */
const pkLin=(x,a)=>{if(x<=a[0][0])return a[0][1];for(let i=1;i<a.length;i++)if(x<=a[i][0])return lerp(a[i-1][1],a[i][1],(x-a[i-1][0])/(a[i][0]-a[i-1][0]));return a[a.length-1][1];};
const pkSe=(v,e)=>e===undefined?v:Math.sign(v)*Math.pow(Math.abs(v),e);
/* a ring: half width, depth in front, depth behind, then offsets and squareness (1 round, .6 boxy) */
function pkRing(n,y,w,f,b,ox,oz,e,tip){const r=[];for(let i=0;i<=n;i++){const t=(i%n)/n*Math.PI*2,c=pkSe(Math.cos(t),e),s=pkSe(Math.sin(t),e),z=s<0?f*s:b*s;r.push([(ox||0)+w*c,y+(tip||0)*z,(oz||0)+z]);}return r;}
/* o: {open, flip, in: a little inside, for a turned-over edge} ; tones: one, or one for each gap between rows */
function pkSheet(b,R,tones,o){o=o||{};const m=R.length,N=R[0].length,fl=o.flip?-1:1,nr=R.map(r=>r.map(()=>null)),sub=(a,c)=>[a[0]-c[0],a[1]-c[1],a[2]-c[2]],T=j=>Array.isArray(tones)?tones[j]:tones;
  for(let j=0;j<m;j++){const lo=R[Math.max(0,j-1)],hi=R[Math.min(m-1,j+1)];let cx=0,cy=0,cz=0;for(let i=0;i<N;i++){const a=j?R[j-1][i]:R[1][i],q=R[j][i];cx+=q[0]-a[0];cy+=q[1]-a[1];cz+=q[2]-a[2];}const cl=Math.hypot(cx,cy,cz)||1;
    for(let i=0;i<N;i++){const d=o.open?sub(R[j][Math.min(N-1,i+1)],R[j][Math.max(0,i-1)]):sub(R[j][i===N-1?1:i+1],R[j][i?i-1:N-2]),v=sub(hi[i],lo[i]);let x=v[1]*d[2]-v[2]*d[1],y=v[2]*d[0]-v[0]*d[2],z=v[0]*d[1]-v[1]*d[0];const l=Math.hypot(x,y,z);
      if(Math.hypot(...d)<1e-5||l<1e-10){x=cx/cl;y=cy/cl;z=cz/cl;nr[j][i]=[x*fl,y*fl,z*fl];if(o.flip)nr[j][i]=[x,y,z];}else nr[j][i]=[x/l*fl,y/l*fl,z/l*fl];}}
  for(const[j,q]of[[0,1],[m-1,m-2]])if(m>2&&!o.open&&Math.hypot(...sub(R[j][0],R[j][N>>1]))<1e-6){let x=0,y=0,z=0;for(const v of nr[q]){x+=v[0];y+=v[1];z+=v[2];}const l=Math.hypot(x,y,z);if(l>.5)nr[j]=nr[j].map(()=>[x/l,y/l,z/l]);}
  let A=0;const row=j=>{const k=b.k;for(let i=0;i<N;i++)b.v(...R[j][i],...nr[j][i]);return k;},same=(p,q)=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])+Math.abs(p[2]-q[2])<1e-6;
  for(let j=0;j<m-1;j++){if(!j||T(j)!==T(j-1)){b.tone(T(j));A=row(j);}const B=row(j+1);
    for(let i=0;i<N-1;i++){const p=R[j][i],q=R[j][i+1],r=R[j+1][i+1],s=R[j+1][i];if(!same(s,r)&&!same(p,s))fl>0?b.i.push(A+i,B+i,B+i+1):b.i.push(A+i,B+i+1,B+i);if(!same(p,q)&&!same(q,r))fl>0?b.i.push(A+i,B+i+1,A+i+1):b.i.push(A+i,A+i+1,B+i+1);}A=B;}}
/* a patch from f(u -1..1, v 0..1) */
const pkPatch=(b,f,nu,nv,tones,o)=>{const R=[];for(let j=0;j<=nv;j++){const r=[];for(let i=0;i<=nu;i++)r.push(f(i/nu*2-1,j/nv));R.push(r);}pkSheet(b,R,tones,{open:true,...(o||{})});};
const pkBall=(b,x,y,z,rx,ry,rz,n,m,t)=>{const R=[];for(let j=0;j<=m;j++){const a=-Math.PI/2+j/m*Math.PI,c=j&&j<m?Math.cos(a):0;R.push(pkRing(n,y+ry*Math.sin(a),rx*c,rz*c,rz*c,x,z));}pkSheet(b,R,t);};
const pkTube=(b,a,c,r0,r1,n,t,cap)=>{b.tone(t);b.tube(a,c,r0,r1,n,0,cap);};
const pkBox=(b,x0,y0,z0,x1,y1,z1,t)=>{b.tone(t);b.box(x0,y0,z0,x1,y1,z1,0,true);};
/* clothes: a table of [y, half width, front, back, squareness], and a point on the front (or back) of it */
const pkTrunk=(b,T,n,tones,from)=>pkSheet(b,T.map(r=>pkRing(n,r[0],r[1],r[2],r[3],0,0,r[4])),tones);
const pkCol=(T,k,y)=>pkLin(y,T.map(r=>[r[0],r[k]]));
function pkOn(T,x,y,off,back){const w=pkCol(T,1,y),d=pkCol(T,back?3:2,y),e=2/(pkCol(T.map(r=>[r[0],0,0,0,r[4]||1]),4,y)||1),q=Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(x)/w),e)),1/e);return[x,y,(back?1:-1)*(d*q+(off||0))];}

/* the head: centred between the eyes and ears, chin at -.115, crown at .117. [y, half width, front, back] */
const HEADT=[[-.115,.012,.070,-.040],[-.112,.026,.081,-.036],[-.100,.040,.0895,-.004],[-.082,.051,.0915,.034],[-.058,.0605,.0900,.060],[-.030,.0675,.0885,.080],[0,.0725,.0890,.0925],[.030,.0755,.0915,.0985],[.060,.0745,.0870,.0985],[.083,.0690,.0750,.0900],[.100,.0560,.0590,.0740],[.1110,.0370,.0380,.0490],[.1155,.0180,.0180,.0240],[.1165,0,0,0]];
const _g2=v=>Math.exp(-v*v);
const pkDent=(x,y)=>{x=Math.abs(x);return .0075*_g2((x-.032)/.017)*_g2((y-.006)/.013)-.0035*_g2((x-.042)/.020)*_g2((y+.030)/.018)-.003*_g2(x/.024)*_g2((y+.062)/.020)-.003*_g2((x-.028)/.026)*_g2((y-.030)/.010);};
/* a point on the head at angle t (as in pkRing) and height y, grown outwards by g */
function pkHead(t,y,g,jaw){const w0=pkCol(HEADT,1,y)*(y<-.03?lerp(1,jaw||1,Math.min(1,(-.03-y)/.05)):1),f=pkCol(HEADT,2,y),k=pkCol(HEADT,3,y),c=Math.cos(t),s=Math.sin(t),q=g*Math.min(1,w0/.03),z=s<0?(f+q)*s:(k+(k>0?q:0))*s,x=(w0+q)*c;
  return[x,y+g*Math.pow(clamp(y/.1165,0,1),2),z+(s<-.25?pkDent(x,y)*Math.min(1,(-s-.25)*3):0)];}
/* the first thing a line comes to, in what's been built so far: from o along d. Where a flower goes in hair, whichever hair it is */
function pkHit(p,o,d,max){const P=p.p,I=p.i;let b=max;for(let k=0;k<I.length;k+=3){const a=I[k]*3,q=I[k+1]*3,r=I[k+2]*3,ax=P[a],ay=P[a+1],az=P[a+2],ux=P[q]-ax,uy=P[q+1]-ay,uz=P[q+2]-az,vx=P[r]-ax,vy=P[r+1]-ay,vz=P[r+2]-az,hx=d[1]*vz-d[2]*vy,hy=d[2]*vx-d[0]*vz,hz=d[0]*vy-d[1]*vx,e=ux*hx+uy*hy+uz*hz;if(Math.abs(e)<1e-12)continue;
    const sx=o[0]-ax,sy=o[1]-ay,sz=o[2]-az,u=(sx*hx+sy*hy+sz*hz)/e;if(u<0||u>1)continue;const mx=sy*uz-sz*uy,my=sz*ux-sx*uz,mz=sx*uy-sy*ux,w=(d[0]*mx+d[1]*my+d[2]*mz)/e;if(w<0||u+w>1)continue;const t=(vx*mx+vy*my+vz*mz)/e;if(t>0&&t<b)b=t;}
  return b<max?[o[0]+d[0]*b,o[1]+d[1]*b,o[2]+d[2]*b]:null;}
function pkFace(x,y,off,jaw){const w=pkCol(HEADT,1,y)*(y<-.03?lerp(1,jaw||1,Math.min(1,(-.03-y)/.05)):1),f=pkCol(HEADT,2,y);return[x,y,-f*Math.sqrt(Math.max(0,1-(x/w)**2))+pkDent(x,y)-(off||0)];}
/* everything on the front of it. fine: for close-ups. Colours: 0 skin 8 lips 19 a man's lips 13 shaded skin 3 hair 9 white 10 iris 5 black */
function pkFeatures(b,fine,fem,jaw){const n=fine?28:16,H=HEADT;
  pkSheet(b,H.map(r=>{const a=[];for(let i=0;i<=n;i++)a.push(pkHead((i%n)/n*Math.PI*2,r[0],0,jaw));return a;}),0);
  const F=(x,y,o)=>pkFace(x,y,o,jaw);
  for(const s of[-1,1]){const cx=s*.0315,cy=.004,W=fine?.0150:.0155,top=x=>cy+.0076*Math.pow(Math.max(0,1-((x-cx)/W)**2),.6),bot=x=>cy-.0056*Math.pow(Math.max(0,1-((x-cx)/W)**2),.6);
    const k=fine?8:4;pkPatch(b,(u,v)=>{const x=cx+W*u;return F(x,lerp(bot(x),top(x),v),.0012+(fine?.0020*(1-u*u)*Math.sin(v*3.14):.0012));},k,2,9);
    const disc=(r,o,m,t,dx,dy)=>{b.tone(t);const q=F(cx+dx,cy+dy,o),c=b.v(q[0],q[1],q[2],0,0,-1);for(let i=0;i<=m;i++){const a=i/m*6.28319,x=cx+dx+Math.cos(a)*r,y=Math.min(cy+dy+Math.sin(a)*r,top(x)+.001);const p=F(x,y,o);b.v(p[0],p[1],p[2],0,0,-1);if(i)b.i.push(c,c+i+1,c+i);}};
    disc(.0072,fine?.0042:.0038,fine?14:6,10,0,.0010);if(fine){disc(.0036,.0047,10,5,0,.0010);disc(.0013,.0052,6,9,.0024,.0036);}
    /* the lid: a soft fold with lashes along the edge, half way down over the iris */
    const L=u=>cx+(W+.0012)*u,ed=u=>cy+.0006+.0066*Math.pow(Math.max(0,1-u*u),.6);
    pkPatch(b,(u,v)=>F(L(u),ed(u)+v*.0105,[.0060,.0066,.0010][Math.round(v*2)]),k,2,0);
    pkPatch(b,(u,v)=>F(L(u)+(fem?s*.002*Math.max(0,u*s)*(1-v):0),ed(u)-(fem?.0008:.0002)+v*(fem?.0026:.0016),.0070),k,1,fem?5:13);
    if(fine)pkPatch(b,(u,v)=>F(L(u),bot(L(u))-.0032+v*.0034,[.0005,.0036][v]),k,1,0);
    pkPatch(b,(u,v)=>{const q=(u*s+1)/2,x=s*(.0135+.035*q),y=.0290+.0058*Math.sin(q*2.5)-.0030*q,h=(fem?.0040:.0056)*(1-.55*q*q);return F(x,y-h/2+v*h,v===.5?.0050:.0026);},fine?6:3,fine?2:1,3);
    pkBall(b,s*.0755,-.004,.010,.0085,.0265,.0165,fine?12:6,fine?8:4,0);if(fine)pkBall(b,s*.0815,-.003,.006,.0050,.0155,.0085,8,6,13);}
  /* nose, bridge to nostrils */
  {const N=[[-.0435,.0095,.0005],[-.0410,.0135,.0125],[-.0340,.0160,.0205],[-.0230,.0125,.0185],[-.0070,.0085,.0105],[.0080,.0080,.0045],[.0180,.0080,.0010]],k=fine?8:4;pkSheet(b,N.map(([y,w,p])=>{const r=[];for(let i=0;i<=k;i++){const u=i/k*2-1;r.push(F(w*u*(fem?.90:1),y,-.0015+(p*(fem?.88:1)+.0015)*Math.pow(1-u*u,.75)));}return r;}),0,{open:true});if(fine)for(const s of[-1,1])pkBall(b,s*.0062,-.0412,F(0,-.0412,.0075)[2],.0028,.0014,.0030,6,3,13);}
  /* a mouth with a hint of a smile */
  {const k=fine?10:4,m=x=>-.0625+.0042*(x/.022)**2,hw=.0225,th=u=>Math.sqrt(Math.max(0,1-u*u*.96));
    pkPatch(b,(u,v)=>F(hw*u,m(hw*u)-(1-v)*.0062*th(u),[.0006,.0034,.0016][Math.round(v*2)]),k,2,fem?8:19);pkPatch(b,(u,v)=>F(hw*u,m(hw*u)+v*.0045*th(u)*(1-.25*_g2(u*4)),[.0014,.0030,.0006][Math.round(v*2)]),k,2,fem?8:19);
    pkPatch(b,(u,v)=>F((hw+.002)*u,m(hw*u)-.0007+v*.0014,.0032-.0010*u*u),k,1,fine?5:13);}
}
/* a cap of hair, wool or cloth: from the line (height by angle from the front, 0..pi) up to the crown */
const pkAng=t=>Math.acos(clamp(-Math.sin(t),-1,1));
function pkCap(b,line,g0,g1,n,m,t,bump){const R=[];for(let j=-1;j<=m;j++){const r=[];for(let i=0;i<=n;i++){const a=(i%n)/n*Math.PI*2,A=pkAng(a),y0=pkLin(A,line),v=Math.max(0,j)/m,y=lerp(y0,.1165,1-Math.pow(1-v,1.75)),g=j<0?-.004:lerp(g0,g1,smooth(0,.8,v))+(bump&&j<m?bump(i%n,j,A,v):0);r.push(pkHead(a,y,g));}R.push(r);}pkSheet(b,R,t);}
const LINE_M=[[0,.071],[.4,.072],[.8,.060],[1.15,.030],[1.4,-.012],[1.7,-.004],[2.0,-.020],[2.4,-.045],[3.2,-.058]],LINE_F=[[0,.074],[.4,.066],[.8,.044],[1.18,.010],[1.6,-.008],[2.0,-.030],[2.4,-.050],[3.2,-.060]];
/* hair hanging down round the back and sides, inside and out; T: [y, half width, back depth, z of the middle], gap: how much face it leaves */
function pkCurtain(b,T,gap,n,t,th,wave){for(const flip of[false,true]){const R=T.map(([y,w,d,z],j)=>{const r=[];for(let i=0;i<=n;i++){const a=gap+(i/n)*(Math.PI*2-2*gap),q=flip?-(th||.012):0,e=(i===0||i===n)?-(th||.012)*.5:0,wv=wave&&!flip?wave(i,j):0;r.push([Math.sin(a)*(w+q+e+wv),y,(z||0)-Math.cos(a)*(d+q+e+wv)]);}return r;});pkSheet(b,R,t,{open:true,flip});}}
/* a peak: from the cap's front edge outwards, top and underside */
function pkPeak(b,y,z0,w,len,drop,n,t,t2,tp){for(const flip of[false,true])pkPatch(b,(u,v)=>{const a=u*1.15,q=tp?(1-v)*Math.pow(Math.max(0,1-u*u*u*u),.7):1-v;return[Math.sin(a)*w,y-drop*q-.012*u*u*(.4+q)-(flip?.005:0),-z0*Math.cos(a)-len*q*Math.pow(Math.cos(a*1.2),.6)];},n,2,flip?t2:t,{flip});}
/* a full-face helmet round the same head. Colours: K shell, S stripe, D dark, V visor */
const HELMT=[[-.142,.074,.082,.070],[-.128,.094,.122,.092],[-.090,.108,.146,.116],[-.040,.117,.143,.134],[.015,.122,.137,.145],[.065,.118,.124,.142],[.105,.098,.098,.118],[.132,.064,.062,.078],[.146,.028,.027,.034],[.150,0,0,0]];
function pkHelmet(b,n,K,S,D,V){const T=HELMT.map(r=>[r[0],r[1],r[2],r[3]]),on=(a,y,g)=>{const w=pkCol(T,1,y)+g,f=pkCol(T,2,y)+g,k=pkCol(T,3,y)+g;return[Math.sin(a)*w,y,-Math.cos(a)*(Math.cos(a)>0?f:k)];};
  pkTrunk(b,T,n,[D,D,K,K,K,K,K,K,K]);const pt=(A,y0,y1,g,dip)=>(u,v)=>{const a=u*A,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(u),5)),.5),m=(y0+y1)/2;return on(a,lerp(m,lerp(y0,y1,v),.35+.65*e)+(dip||0)*u*u,g*(.4+.6*e));};
  const k=Math.round(n*.6);pkPatch(b,pt(1.36,-.052,.066,.0035),k,2,D);pkPatch(b,pt(1.28,-.044,.058,.0065),k,3,V);
  pkPatch(b,pt(.42,-.108,-.074,.003),6,1,D);
  for(const[a,c]of[[.0,1.]])pkSheet(b,[-1,1].map(s=>{const r=[];for(let i=0;i<=14;i++){const q=i/14,y=lerp(.070,.146,Math.sin(q*3.14159)),f=Math.cos(q*3.14159),w=pkCol(T,2,y),z=q<.5?-pkCol(T,2,y):pkCol(T,3,y);r.push([s*.017,y+.0025+(Math.abs(f)<.02?.004:0),z*(1)-Math.sign(f)*.0025]);}return r;}).reverse(),S,{open:true});
  for(const s of[-1,1])pkTube(b,[s*.108,.004,-.010],[s*.129,.004,-.010],.024,.021,n>20?14:8,D,true);}

/* a relaxed hand hanging from a wrist at (x,y,z): s is the side it's on; fine rounds the fingers */
function pkHand(b,s,x,y,z,k,t,t2,fine){const n=fine?6:3,P=(a,h,c)=>[x-s*a*k,y+h*k,z+c*k];
  pkSheet(b,[[-.094,.0125,.036],[-.070,.0155,.039],[-.040,.0170,.037],[-.012,.0185,.027],[.014,.0215,.0245]].map(([h,w,d])=>pkRing(fine?12:8,y+h*k,w*k,d*k,d*k,x,z,.85)),t);
  [[-.0280,.0098,1],[-.0092,.0102,1.05],[.0098,.0098,.99],[.0275,.0086,.84]].forEach(([c,r,l])=>{const a=P(-.001,-.086,c),q=P(.006,-.086-.038*l,c*.97),e=P(.021,-.086-.066*l,c*.92);pkTube(b,a,q,r*1.06*k,r*k,n,t);pkTube(b,q,e,r*k,r*.80*k,n,t,true);if(fine){pkBall(b,...q,r*k,r*k,r*k,6,4,t);pkBall(b,...e,r*.8*k,r*.8*k,r*.8*k,6,4,t);if(t2!==undefined)pkBall(b,...P(-.0078+c*c*4,-.080,c),.0072*k,.015*k,.0090*k,8,6,t2);}});
  {const a=P(.004,-.026,-.026),q=P(.010,-.062,-.048),e=P(.016,-.088,-.053);pkTube(b,a,q,.0120*k,.0100*k,fine?7:4,t);pkTube(b,q,e,.0100*k,.0080*k,fine?7:4,t,true);if(fine){pkBall(b,...q,.0100*k,.0100*k,.0100*k,6,4,t);pkBall(b,...e,.0080*k,.0080*k,.0080*k,6,4,t);}}}

/* trunks by kind */
const T_MAN=[[.855,.180,.132,.130,.85],[.900,.181,.132,.131,.85],[.910,.177,.128,.128,.85],[1.02,.163,.112,.110,.9],[1.13,.166,.114,.112,.9],[1.23,.178,.122,.120,.9],[1.30,.184,.121,.124,.9],[1.365,.184,.108,.118,.9],[1.412,.158,.086,.100],[1.436,.118,.072,.086],[1.45,.092,.066,.078],[1.475,.064,.058,.064]],
 T_COAT=[[.60,.196,.152,.158],[.74,.186,.146,.152],[.88,.176,.134,.142],[.98,.156,.118,.124],[1.045,.144,.110,.110],[1.085,.146,.112,.110],[1.16,.156,.124,.110],[1.225,.166,.134,.114],[1.30,.170,.122,.118],[1.365,.163,.100,.110],[1.415,.132,.080,.092],[1.45,.088,.064,.076],[1.475,.062,.056,.062]],
 T_COP=[[.80,.182,.136,.138,.9],[.84,.182,.136,.138,.9],[.97,.176,.130,.128,.9],[1.02,.174,.129,.126,.9],[1.17,.182,.132,.126,.9],[1.22,.187,.134,.129,.9],[1.30,.190,.128,.130,.9],[1.365,.180,.110,.120,.9],[1.415,.146,.086,.100],[1.45,.096,.070,.082],[1.475,.066,.060,.066]];
/* a mask round the head: k 0 carved, with a snout, ears and horns; 1 thin, over the eyes, with a crest. g: how far off the skin */
function feFace(b,k,g){const T=(u,v)=>pkHead(-Math.PI/2+u*(k?1.02:1.12),k?lerp(-.018,.092,v):lerp(-.108,.098,v),g+(k?.004:.012));
  if(k){pkPatch(b,T,10,5,[9,9,9,11,11]);for(const s of[-1,1]){pkPatch(b,(u,v)=>pkHead(-Math.PI/2+s*.40+u*.20,lerp(-.006,.020,v)+.006*(1-u*u)*(v>.5?1:-1),g+.009),4,2,5);}for(let i=-2;i<=2;i++){const a=-Math.PI/2+i*.34,q=pkHead(a,.086,g+.006),e=[q[0]*1.0+i*.022,q[1]+.105-.016*i*i,q[2]*.92];pkTube(b,q,e,.011,.020,5,i%2?9:11,true);}return;}
  pkPatch(b,T,12,7,[9,11,11,11,11,11,9]);for(const s of[-1,1]){pkPatch(b,(u,v)=>pkHead(-Math.PI/2+s*.40+u*.19,lerp(-.004,.030,v),g+.018),4,2,[9,9]);pkPatch(b,(u,v)=>pkHead(-Math.PI/2+s*.38+u*.09,lerp(.002,.020,v),g+.021),2,1,5);pkBall(b,s*.052,.052,-(.100+g),.034,.011,.014,8,4,9);
    /* ears, and horns behind them */pkBall(b,s*(.078+g),.090+g*.6,-.020,.018,.044,.030,8,5,11);const h=[s*(.050+g*.5),.112+g,-.004];pkTube(b,h,[h[0]+s*.034,h[1]+.062,.012],.017,.013,6,6);pkTube(b,[h[0]+s*.034,h[1]+.062,.012],[h[0]+s*.022,h[1]+.118,.040],.013,.003,6,6,true);}
  pkBall(b,0,-.032,-(.112+g),.046,.036,.052,10,6,9);pkBall(b,0,-.018,-(.160+g),.018,.013,.014,8,4,5);pkPatch(b,(u,v)=>[u*.030,-.062+.010*v-.010*(1-u*u),-(.150+g)+.030*u*u],4,1,17);}
/* what goes with the people in folk.js: hats, glasses, scarves, bags, masks and what's in the hand, made for a head FHS smaller and fitted there.
   kind: casual (him), coat (her), hood (a rucksack in place of the shopping bag) or police (the cap) */
function folkBits(kind){
  const b=new Body(),hood=kind==='hood',cop=kind==='police',fem=kind==='coat',staff=false,T=fem?T_COAT:cop?T_COP:T_MAN,on=(x,y,o,bk)=>pkOn(T,x,y,o,bk);
  /* the phone in their right hand, shown only when they're looking at it */
  b.s(3,5,40);pkBox(b,.168,.735,-.043,.236,.880,-.034,5);b.s(3,12,40);b.tone(12);b.quad([.231,.742,-.0438],[.173,.742,-.0438],[.173,.873,-.0438],[.231,.873,-.0438],0);
  /* or a book, open in front of them, which goes with the body and not with either hand (pose .7) */
  {const X=.108,sp=[1.281,-.362],at=(x,v,o)=>{/* v: up the page, o: off it */const t=.40,e=.016*(1-Math.pow(1-Math.min(1,Math.abs(x)/X*3),2));return[x,sp[0]+v*Math.sin(t)+(o+e)*Math.cos(t),sp[1]-v*Math.cos(t)+(o+e)*Math.sin(t)];};
   for(const s of[-1,1])for(const[t,o,g]of[[11,-.004,1],[9,.006,.93]]){b.s(0,t,41);b.tone(t);const E=[0,.33,1].map(k=>s*X*k*g);for(let i=1;i<3;i++){const a=E[i-1],c=E[i],Q=[at(a,-.078*g,o),at(c,-.078*g,o),at(c,.078*g,o),at(a,.078*g,o)];b.quad(...(s>0?Q:Q.slice().reverse()),0);if(t===11)b.quad(...(s>0?Q.slice().reverse():Q),0);}}}
  if(fem){b.s(0,11,27);pkSheet(b,[[1.425,.088,.072,.084],[1.445,.104,.088,.094],[1.478,.098,.086,.090],[1.500,.078,.070,.076]].map(([y,w,f,k])=>pkRing(16,y,w,f,k,0,.004,undefined,-.06)),11);pkPatch(b,(u,v)=>on(.034+u*.024,lerp(1.16,1.44,v),.020),2,3,11);
    b.s(1,11,25);{const x=-.222;pkBox(b,x-.040,.42,-.135,x+.040,.68,.135,11);for(const q of[-1,1])for(const z of[-.055,.055])pkTube(b,[x+q*.036,.68,z],[x+q*.004,.800,z*.3],.0055,.0055,3,5);}}
  if(hood){b.s(0,11,25);pkSheet(b,[[.985,.02,.02],[.985,.115,.052],[1.10,.135,.066],[1.28,.130,.064],[1.40,.095,.046],[1.425,.02,.01]].map(([y,w,d],i)=>pkRing(12,y,w,d,d,0,.172,.7)),11);pkPatch(b,(u,v)=>[u*.092,lerp(1.02,1.17,v),.240+.004*(1-u*u)],2,2,7,{flip:true});for(const s of[-1,1]){pkPatch(b,(u,v)=>on(s*lerp(.128,.108,v)+u*.017,lerp(1.02,1.40,v),.009),1,5,5);b.s(0,5,25);pkSheet(b,[[-.118,-.030],[-.100,.012],[-.045,.040],[.03,.044],[.09,.018],[.13,-.022]].map(([z,h])=>[-1,1].map(u=>[s*(.128-Math.abs(z)*.12)+u*.017,1.420+h,z])).map((r,i)=>s?r:r),5,{open:true,flip:false});b.s(0,11,25);}}
  const y0=1.635;{const v=b.v;b.v=(x,y,z,...n)=>v.call(b,x,y+y0,z,...n);}
  /* hats: 1 woolly, 2 cap with a peak */
  if(!cop&&!staff){b.s(9,11,11);const L=[[0,.040],[1.57,.018],[3.2,-.010]];pkCap(b,L,.0135,.024,16,4,11);pkSheet(b,[[0,.012],[.004,.024],[.030,.027],[.037,.018]].map(([h,g])=>{const r=[];for(let i=0;i<=16;i++){const a=(i%16)/16*6.28319;r.push(pkHead(a,pkLin(pkAng(a),L)+h,g));}return r;}),7);
    if(!fem){b.s(9,11,12);pkCap(b,[[0,.054],[1.57,.036],[3.2,.012]],.014,.021,16,4,11);b.s(9,11,12);pkPeak(b,.068,.096,.074,.064,.012,10,11,5,1);}
    else{b.s(9,11,12);pkSheet(b,[[.050,.078,.092,.100],[.052,.088,.102,.110],[.074,.112,.110,.128],[.100,.108,.100,.124],[.128,.060,.052,.070],[.134,0,0,0]].map(([y,w,f,k])=>pkRing(14,y,w,f,k,0,.004)),11);}}
  if(cop){b.s(9,17);const g=.014,band=(y,q)=>{const r=[];for(let i=0;i<=24;i++)r.push(pkHead((i%24)/24*6.28319,y,q));return r.map(p=>[p[0],y+.010*(-p[2]/.1),p[2]]);};
    pkSheet(b,[band(.034,-.002),band(.034,g),band(.072,g+.003)],5);const B0=band(.040,g+.0015),B1=band(.053,g+.0025),B2=band(.066,g+.0035);
    for(let i=0;i<24;i++)for(let j=0;j<2;j++){const lo=j?B1:B0,hi=j?B2:B1;pkSheet(b,[[lo[i],lo[i+1]],[hi[i],hi[i+1]]],(i+j)%2?18:17,{open:true});}
    const cr=(y,w,f,k)=>pkRing(24,y,w,f,k).map(p=>[p[0],p[1]-.12*p[2]+(p[2]<0?-.22*p[2]*Math.max(0,1-Math.abs(p[0])/.12)*(y>.09?1:0):0),p[2]]);
    pkSheet(b,[band(.070,g+.002),cr(.097,.121,.130,.127),cr(.107,.124,.133,.130),cr(.117,.116,.124,.122),cr(.131,.066,.070,.070),cr(.1375,0,0,0)],17);
    pkPeak(b,.063,.100,.079,.045,.020,10,5,5,1);{const q=band(.080,g+.012)[18];pkBall(b,0,.090,q[2]-.010,.014,.017,.006,8,5,12);}}
  /* for a party: a paper hat (and something for the right hand, below) */
  if(!cop){b.s(9,11,13);pkSheet(b,[[.074,.066,.066,.068],[.080,.062,.062,.064],[.255,.004,.004,.004]].map(([y,w,f,k])=>pkRing(12,y,w,f,k,0,.004)),11);b.s(9,9,13);pkBall(b,0,.262,.004,.019,.019,.019,8,5,9);}
  if(!cop){b.s(9,5,20);for(const s of[-1,1]){pkSheet(b,[0,1].map(q=>{const r=[];for(let i=0;i<=10;i++){const a=-i/10*6.28319,R=q?.0165:.0200;const x=s*.0315+Math.cos(a)*R*1.08;r.push([x,.002+Math.sin(a)*R*.92,-.1050+.46*Math.abs(x)]);}return r;}),5,{flip:true});pkPatch(b,(u,v)=>{const q=(u*s+1)/2;return[s*(.0525+.026*Math.sqrt(q)),.0045+v*.004+.001,lerp(-.080,.002,q)-(1-q)*.001];},3,1,5);}pkPatch(b,(u,v)=>[u*.012,.004+v*.004,-.1000-.0020*(1-u*u)],2,1,5);}
  /* a ring of flowers (hat 4) */
  if(!cop){for(let i=0;i<15;i++){const a=i/15*6.28319,q=pkHead(a,.070+.010*Math.sin(a),.020);b.s(9,i%3===1?9:11,14);pkBall(b,q[0],q[1]+.012,q[2],.017,.015,.017,6,4,i%3===1?9:i%3?11:6);}}
  /* a straw hat with a wide brim (hat 5) */
  if(!cop){b.s(9,6,15);pkSheet(b,[[.052,.068,.076,.080],[.054,.158,.166,.170],[.062,.160,.168,.172],[.068,.090,.100,.106],[.100,.084,.094,.100],[.136,.062,.070,.076],[.146,0,0,0]].map(([y,w,f,k])=>pkRing(18,y,w,f,k,0,.004)),6);pkSheet(b,[[.070,.0925,.1025,.1085],[.092,.0885,.0985,.1045]].map(([y,w,f,k])=>pkRing(18,y,w,f,k,0,.004)),11);}
  /* the top of a pumpkin, stalk and all (hat 6) */
  if(!cop){b.s(9,20,16);pkSheet(b,[[.050,.088,.100,.106],[.078,.104,.114,.120],[.110,.094,.104,.110],[.140,.056,.062,.066],[.146,.018,.018,.018]].map(([y,w,f,k])=>{const r=pkRing(20,y,w,f,k,0,.004);return r.map((p,i)=>{const q=1-.07*(i%2);return[p[0]*q,p[1],p[2]*q];});}),20);pkTube(b,[0,.140,.004],[.014,.196,-.008],.017,.010,6,10,true);}
  /* for the Shooing: a carved face (4096), or one that only covers the top half (8192): js/festival.js */
  if(!cop){b.s(9,11,32);feFace(b,0,.010);b.s(9,11,33);feFace(b,1,.010);}
  delete b.v;
  /* for the right hand. Modelled hanging down, so it's the right way up when the arm is */
  if(!cop){const H=.214;b.s(3,12,28).loft([[.630,.029,.029,0,H],[.720,.028,.028,0,H],[.770,.012,.012,0,H],[.785,.005,.005,0,H],[.890,.005,.005,0,H],[.893,.030,.030,0,H]],9);b.s(3,16,28).loft([[.652,.025,.025,0,H],[.655,.025,.025,0,H]],9,false,true);
    b.s(3,12,29).loft([[.540,.0045,.0045,0,H],[.900,.0045,.0045,0,H]],4);b.s(3,5,30).loft([[.560,.015,.015,0,H],[.650,.015,.015,0,H],[.700,.036,.036,0,H],[.900,.037,.037,0,H]],9,true);b.s(3,11,31).ball(H,.700,0,.105,.115,.105,10);b.s(3,10,31).loft([[.800,.03,.03,0,H],[.880,.014,.014,0,H]],6);}
  return b.build();
}
/* the kinds of people there are. What each one's actually wearing is worked out in folk.js, which also makes and draws them: these only say which */
const BODY={};for(const k of['casual','coat','hood','staff','rider','police']){const g=BODY[k]=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(9),3));g.setIndex([0,1,2]);g.folk=k;}
const dogG=(()=>{const b=new Body();b.s(0,3);pkBall(b,0,.405,-.155,.082,.110,.150,10,7,3);pkBall(b,0,.425,.060,.071,.082,.220,10,7,3);pkBall(b,0,.420,.205,.076,.090,.100,10,6,3);pkTube(b,[0,.440,-.215],[0,.610,-.335],.066,.050,9,3);b.ball(0,.64,-.36,.062,.06,.085,10);b.ball(0,.615,-.45,.032,.03,.055,8);b.s(0,5).ball(0,.625,-.50,.014,.012,.01,6);for(const s of[-1,1]){b.s(0,3).ball(s*.05,.685,-.33,.02,.05,.03,6);b.s(0,5).ball(s*.03,.655,-.435,.008,.009,.007,5);}
  for(const[f,z]of[[5,-.2],[7,.2]])for(const s of[-1,1])b.s(f+(s>0?1:0),3).loft([[0,.026,.036,z-.01,s*.055],[.12,.022,.026,z,s*.055],[.30,.032,.044,z,s*.054],[.40,.030,.050,z,s*.046]],7,true,true);
  b.s(4,3).loft([[.44,.022,.022,.27],[.56,.018,.02,.36],[.66,.01,.012,.40]],6,true);
  b.s(0,1).loft([[.535,.064,.072,-.283],[.560,.062,.074,-.300]],10);
  /* the lead, up to the owner's hand */
  const A=[0,.55,-.235],B=[-.435,.868,.215],n=8;for(let i=0;i<n;i++){const p=t=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t)-.22*Math.sin(t*3.14),lerp(A[2],B[2],t)],u=p(i/n),v=p((i+1)/n),k=b.k;for(const q of[u,v]){b.v(q[0],q[1],q[2],0,1,0);b.v(q[0],q[1]+.013,q[2],0,1,0);}b.i.push(k,k+2,k+1,k+1,k+2,k+3,k,k+1,k+2,k+1,k+3,k+2);}
  return b.build();})();
const TOPS=[0x27415f,0x7a2e2b,0x3a5a45,0xc9b48a,0x2a2b30,0x8a8f96,0xb96a34,0x5a3c66,0xd6cfc0,0x3f7686,0x9a3f55,0xd0a236,0x55606b],LEGS=[0x232a3a,0x2f3e57,0x1d1d20,0x6b5b45,0x4a4d52,0x39404a,0x7d6f58],HAIRS=[0x1b1512,0x33231a,0x5a3a22,0x8a5a2c,0xb98d4f,0x8e8a86,0xc9c4bd,0x6e2f1c],DOGS=[0x5a3a22,0x1d1a18,0xb98a52,0xd9cdb8,0x7a6a58];
const _pc=new THREE.Color();
const landCold=(x,z)=>{const l=landOf(x,z);return l==='norvale'||l==='altanuur'||l==='aldmoor'&&typeof seasonNow==='function'&&/winter|quiet/.test(seasonNow().k);};      /* short sleeves in Aldmoor wait for spring */
/* a person's looks from a random function */
function look(r,o){const p={kind:pick2(r,['casual','casual','coat','coat','hood']),top:pick2(r,TOPS),leg:pick2(r,LEGS),hair:pick2(r,HAIRS),skin:Math.pow(r(),1.4),size:.93+r()*.13,phase:r()*6.28};return Object.assign(p,o||{});}
function pick2(r,a){return a[Math.floor(r()*a.length)%a.length];}
/* the rest of them, worked out from what look() rolled so nobody else's dice are disturbed: hair shape, hat, extras, build.
   Extras add up: 1 glasses 2 beard 4 short sleeves 8 bare shins 16 a striped top 32 a bag 64 getting on a bit 128 a scarf */
const GREYS=[0x8e8a86,0xc9c4bd,0xf4f1e6];
function variety(p){let k=0;const s=(p.size||1)*317.3+(p.phase||0)*91.7+(p.hair||0)%977,H=()=>{const v=Math.sin(s+(++k)*12.9898)*43758.5453;return v-Math.floor(v);},K=p.kind,grey=GREYS.includes(p.hair),old=grey&&H()<.7;
  if(K==='police'||K==='rider')return{x:1,y:0,z:0,w:1.04,s:1};
  if(p.skin>.5&&HAIRS.includes(p.hair)&&!grey)p.hair=HAIRS[H()<.6?0:1];   /* dark skin, dark hair */
  const f=K==='coat'||K==='staff'&&H()<.5,q=H(),hr=f?(K==='staff'?(q<.4?7:q<.75?4:1):old?(q<.45?4:q<.8?1:7):q<.28?4:q<.62?5:q<.83?6:7):old?(q<.35?0:1):q<.10?0:q<.52?1:q<.82?2:3;
  let hat=H()<(K==='staff'?0:K==='hood'?.34:.2)?(H()<.5?1:2):0;if(hr===7||hr===3)hat=0;let z=0;
  if(H()<(old?.5:.2))z+=1;if(!f&&H()<(old?.4:.27))z+=2;if(K==='casual'&&H()<.30||K==='staff'&&H()<.5)z+=4;if(K==='coat'?H()<.35:K==='casual'&&H()<.10)z+=8;if(K==='casual'&&!(z&4)&&H()<.3)z+=16;if(K!=='casual'&&H()<.45)z+=32;if(old&&H()<.55)z+=64;if(K==='coat'&&H()<.35)z+=128;
  /* dressed for snow: long sleeves, long legs, a scarf with the coat and more woolly hats */
  if(p.hike)z=z&~8|(K==='coat'?0:32);if(p.warm&&K==='casual')z|=12;if(p.warm&&K==='coat')z|=8;if(p.cold){z&=~12;if(K==='coat')z|=128;if(!hat&&hr!==7&&hr!==3&&H()<.4)hat=1;}
  return{x:p.hs!==undefined?p.hs:hat&&hr===2?1:hr,y:hat,z,w:(f?.95:1)+(H()+H()-1)*.10+(H()<.16?.11:0),s:f?.965:1.01};}
/* an instanced crowd of up to n of one body type */
function crowd(geo,mat,n){const g=new THREE.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(geo.index);
  for(const[k,s]of[['iTop',3],['iLeg',3],['iHair',3],['iMisc',4],['iVar',4]])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(n*s),s));
  const m=new THREE.InstancedMesh(g,mat,n);m.frustumCulled=false;m.count=0;if(geo.folk)folkCrowd(m,geo.folk);return m;}
const _pm4=new THREE.Matrix4(),_pq=new THREE.Quaternion(),_pv=new THREE.Vector3(),_ps=new THREE.Vector3(),_pY=new THREE.Vector3(0,1,0);
/* half of whoever would be looking at a phone has a book instead, and always the same half */
const bookish=p=>p.bk===undefined?(p.bk=Math.random()<.5):p.bk;
/* how far to the side the dog goes, so the end of its lead is in its owner's hand however wide they are (the arm: pose .3 in PPL_VERT) */
function leadOff(w){const f=w.fk;if(!f||!f.var||!f.body)return .62;const b=f.var[3]||1,B=f.body,SX=(B[1]-Math.floor(B[1])-.5)*.044,s=w.size*((w.va&&w.va.s)||1);return .435+(.206*b+SX-.028+.49*(.03+B[0]*.13+Math.max(0,B[2])*.035))*s;}
function putPerson(m,i,p,x,y,z,yaw,stride,pose){if(!m)return;if((pose===1||pose===11)&&bookish(p))pose-=.3;_pm4.compose(_pv.set(x,y,z),_pq.setFromAxisAngle(_pY,yaw),_ps.setScalar(p.size*(p.kind?(p.va||(p.va=variety(p))).s:1)));m.setMatrixAt(i,_pm4);const a=m.geometry.attributes,W_=m.who||(m.who=[]),q=W_[i]||(W_[i]={});
  /* their shape and colours only go over when it's somebody new in this place, or they've changed */
  if(m.folk)m.folk.rev++;if(q.p!==p||q.t!==p.top||q.l!==p.leg||q.h!==p.hair||q.v!==p.va){q.p=p;q.t=p.top;q.l=p.leg;q.h=p.hair;q.v=p.va;if(m.folk)folkDress(q,p,m.folk.kind);if(p.kind)a.iVar.setXYZW(i,p.va.x,p.va.y,p.va.z,p.va.w);
    _pc.set(p.top);a.iTop.setXYZ(i,_pc.r,_pc.g,_pc.b);_pc.set(p.leg);a.iLeg.setXYZ(i,_pc.r,_pc.g,_pc.b);_pc.set(p.hair);a.iHair.setXYZ(i,_pc.r,_pc.g,_pc.b);a.iVar.needsUpdate=a.iTop.needsUpdate=a.iLeg.needsUpdate=a.iHair.needsUpdate=true;}
  a.iMisc.setXYZW(i,p.skin,p.phase,stride,pose);}
/* people who stay put (indoors): list of {x,y,z,yaw,pose,...looks} in the group's own space.
   hrs: they go home for the night, all but the staff, anybody behind a counter, and whoever has `stay` (they're solid). Nobody's seen to go: only while you're elsewhere */
const STAYERS=[];let _stI=0,_stT=0;
const stayDay=()=>{const h=W.hour;return clamp(Math.min(smooth(5.5,9.5,h),smooth(23.8,19.5,h)),.08,1);};
function stayTick(dt,x,z){_stT-=dt;if(_stT>0||!STAYERS.length)return;_stT=.12;const s=STAYERS[_stI=(_stI+1)%STAYERS.length],k=Math.round(stayDay()*20)/20;if(s.k===k)return;
  if(!s.at){s.m.updateWorldMatrix(true,false);s.at=_pv.set(s.l[0].x,0,s.l[0].z).applyMatrix4(s.m.matrixWorld).clone();}if(s.k!==null&&Math.hypot(s.at.x-x,s.at.z-z)<75)return;
  s.k=k;let n=0;for(const p of s.l)if(p.stay||p.pose===3||p.kind==='staff'||p.kind==='police'||(p.phase*7.3)%1<k)s.put(p,n++);s.m.count=n;s.m.instanceMatrix.needsUpdate=true;for(const a of['iTop','iLeg','iHair','iMisc','iVar'])s.m.geometry.attributes[a].needsUpdate=true;}
function standing(list,g,indoor,hrs){for(const k in BODY){const l=list.filter(p=>p.kind===k);if(!l.length)continue;const m=crowd(BODY[k],indoor?pplInMat:pplMat,l.length);{m.updateWorldMatrix(true,false);g.updateWorldMatrix(true,false);const L=landOf(...[0,2].map(c=>_pv.set(l[0].x,0,l[0].z).applyMatrix4(g.matrixWorld).getComponent(c)));if(L==='norvale'||L==='altanuur')for(const p of l)if(p.kind!=='staff')p.cold=true;}const put=(p,i)=>putPerson(m,i,p,p.x,p.y||0,p.z,p.yaw||0,0,!indoor&&p.pose===10?10.3:p.pose||0);l.forEach(put);m.count=l.length;g.add(m);if(hrs)STAYERS.push({m,l,put,k:null});}}

/* ---------- out on the streets ----------
   Walkers follow the pavement round their block, turning at each corner so nobody steps into the
   road, and appear and disappear out of sight. More by day and in the middle of town, fewer in rain. */
const PN=140,WG=new Map(),WG_S=150;
const hikeRoad=r=>!r.wild&&(r.cls==='trail'&&r.name!=='Kiroto Loop'||r.cls==='alpath'||r.cls==='yupath'||r.cls==='plank');      /* footpaths out in the wild: somebody with a rucksack now and then */
const pedRoad=r=>hikeRoad(r)||r.cls==='beach'||r.cls==='pedestrian'||r.cls==='promenade'||r.cls==='paved'||r.cls==='dust'||r.cls==='yustone',walkable=e=>e.r.cls==='street'||pedRoad(e.r);      /* paved: Dalmalio's narrow streets */
for(const e of GEDGES){if(!walkable(e)||e.len<26)continue;for(let s=e.s0;s<e.s1;s+=WG_S*.6){const m=roadPointAt(e.r,s),k=Math.floor(m.x/WG_S)+','+Math.floor(m.z/WG_S);let l=WG.get(k);if(!l)WG.set(k,l=[]);if(!l.includes(e))l.push(e);}}
const roadIsBridge=(r,s)=>!!r.pts[roadIndexAt(r,s)].br;
/* villages have no pavements: along a lane, a B road or a track people keep to the verge, as far as the houses go. VERGE: a stretch -> the bit of it that's walked */
const VERGE=new Map(),VEND={out:[]},vergeOf=e=>walkable(e)?e:VERGE.get(e)||null;
for(const e of GEDGES){if(walkable(e)||!/^(lane|a|b|altrk)$/.test(e.r.cls)||e.len<40)continue;let on=null,bs=0,b0=0,b1=0;const n=Math.ceil(e.len/20);
  for(let i=0;i<=n+1;i++){const s=lerp(e.s0,e.s1,Math.min(1,i/n)),q=i<=n&&roadPointAt(e.r,s),ok=q&&!roadIsBridge(e.r,s)&&PLACES.some(p=>p.type!=='city'&&Math.abs(q.x-p.x)<p.R&&Math.hypot(q.x-p.x,q.z-p.z)<p.R*(p.type==='town'?.6:.85));
    if(ok){if(on===null)on=s;if(s-on>bs){bs=s-on;b0=on;b1=s;}}else on=null;}
  if(bs<40)continue;const v={...e,s0:b0,s1:b1,len:bs,a:b0<=e.s0+.01?e.a:VEND,b:b1>=e.s1-.01?e.b:VEND,verge:true};VERGE.set(e,v);
  for(let s=b0;s<b1;s+=WG_S*.3){const m=roadPointAt(e.r,s),k=Math.floor(m.x/WG_S)+','+Math.floor(m.z/WG_S);let l=WG.get(k);if(!l)WG.set(k,l=[]);if(!l.includes(v))l.push(v);}}
const walkers=[];for(let k=0;k<PN;k++)walkers.push({on:false});
const OUT={};for(const k of['casual','coat','hood']){OUT[k]=crowd(BODY[k],pplMat,PN+60);scene.add(OUT[k]);}
const dogs=crowd(dogG,dogMat,24);scene.add(dogs);
const umbG=(()=>{const p=new GB(),W=new THREE.Color(1,1,1),D=new THREE.Color(.3,.3,.3);p.tube([0,-.95,0],[0,.06,0],.009,.009,5,D);for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+Math.PI/4,q=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r],s=_pc.setScalar(k%2?.9:1).clone();p.tri(q(b,.34,-.05),q(a,.34,-.05),[0,.04,0],s);p.quad(q(b,.56,-.2),q(a,.56,-.2),q(a,.34,-.05),q(b,.34,-.05),s);p.tri(q(a,.56,-.2),q(b,.56,-.2),[0,.02,0],D);}return p.build();})();
const umbMat=worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0x222222,side:THREE.DoubleSide}),{key:'umb'});
const umbs=new THREE.InstancedMesh(umbG,umbMat,PN);umbs.frustumCulled=false;umbs.setColorAt(0,_pc);umbs.count=0;scene.add(umbs);
/* a soft shadow under each pair of feet */
const blobMat=new THREE.MeshBasicMaterial({map:poolT,color:0x000000,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-40});
const blobG=new THREE.PlaneGeometry(1,1);blobG.rotateX(-Math.PI/2);
const blobs=new THREE.InstancedMesh(blobG,blobMat,PN);blobs.frustumCulled=false;blobs.renderOrder=1;blobs.count=0;scene.add(blobs);
function inOtherRoad(x,z,self,y){const l=NG.get(Math.floor(x/NG_S)+','+Math.floor(z/NG_S));if(!l)return false;for(let k=0;k<l.length;k+=2){const o=l[k];if(o===self||pedRoad(o))continue;const i=l[k+1],a=o.pts[i-1],b=o.pts[i],q=segDist(x,z,[a.x,a.z],[b.x,b.z]);if(q.d<o.half+.2&&Math.abs(lerp(a.y,b.y,q.t)-y)<2.5)return true;}return false;}
const sideX=(p,o)=>p.x-p.tz*o,sideZ=(p,o)=>p.z+p.tx*o;
/* how far from the end of a stretch the pavement corner is */
function cornerInset(e,end){const n=end?e.b:e.a;let w=0;for(const o of n.out)if(o.r!==e.r)w=Math.max(w,o.r.half);return w?w:0;}
/* is that where you're looking? People come and go behind you, or a long way off */
const pplSeen=(dx,dz,d)=>{const a=P.foot?FT.yaw:P.yaw+lookYaw;return(-Math.sin(a)*dx-Math.cos(a)*dz)/(d||1)>.45;};
function spawnWalker(w,x,z,minD,maxD){const a=Math.floor(x/WG_S),b=Math.floor(z/WG_S);
  for(let t=0;t<26;t++){const l=WG.get((a+Math.floor(rnd()*3)-1)+','+(b+Math.floor(rnd()*3)-1));if(!l)continue;const e=pick(l),ped=pedRoad(e.r),hike=hikeRoad(e.r);const bch=e.r.cls==='beach'?beachMood():null;if((hike||bch)&&(W.hour<6.5||W.hour>(bch?20.5:19.5))||bch&&rnd()>.75)continue;const s=lerp(e.s0+8,e.s1-8,rnd()),p=roadPointAt(e.r,s),d=Math.hypot(p.x-x,p.z-z);if(d<minD||d>maxD||minD>20&&d<120&&pplSeen(p.x-x,p.z-z,d))continue;
    const pl=placeOf(p.x,p.z);if(pl.type!=='city'&&roadIsBridge(e.r,s)&&rnd()>.12)continue;const u=Math.hypot(p.x-pl.x,p.z-pl.z)/pl.R;if(!ped&&rnd()>smooth(.95,.2,u)*(e.verge?.6:.85)+.10)continue;
    Object.assign(w,look(rnd),{on:true,va:undefined,e,s,dir:rnd()<.5?-1:1,side:rnd()<.5?-1:1,dg:0,dgT:0,gy:undefined,lane:ped?-rr(.6,e.r.half>4?3.2:1.7):e.verge?rr(.6,.95):rnd()<.5?rr(.6,1.05):rr(2.55,2.8),v:rr(1.05,1.65),x:0,z:0,yaw:0,amp:1,pose:0,stop:0,leap:0,hi:0,look:rnd(),line:undefined,sn:undefined,met:false,dgG:0,gt:0,rd:0,ed:0,xg:null,xing:0,noX:0,slow:1,sl:1,turned:0,phone:!hike&&rnd()<.12,dog:rnd()<(bch?bch.dog:hike?.2:.1),cold:landCold(p.x,p.z)||!!bch&&!!bch.cold,hike,warm:!!bch&&!!bch.warm,dogC:pick(DOGS),umb:pick([0x23262c,0x23262c,0x7a2430,0x274a6a,0xc9a83a,0x3c6a4a])});
    if(bch&&w.cold&&w.kind==='casual')w.kind=w.look<.5?'coat':'hood';const q=roadPointAt(e.r,s),o=w.side*(e.r.half+w.lane);w.x=sideX(q,o);w.z=sideZ(q,o);w.y=surfaceH(w.x,w.z,q.y+.6);w.jam=0;w.yaw=Math.atan2(-q.tx*w.dir,-q.tz*w.dir);if(inOtherRoad(w.x,w.z,e.r,q.y)){w.on=false;continue;}return true;}
  return false;}
/* at the corner: carry on round the same block, or turn back if the pavement ends */
/* straight over instead, now and then: they wait at the kerb till there's a gap, and drivers who see somebody crossing let them (XERS, roadUsers in coop.js) */
const XERS=[];
function crossTo(w,n,dx,dz){for(const q0 of n.out){const o=vergeOf(q0);if(!o||o===w.e||pedRoad(o.r)||o.len<40)continue;for(const d of[1,-1]){if((d>0?o.a:o.b)!==n)continue;const q=roadPointAt(o.r,d>0?o.s0+.5:o.s1-.5);if((q.tx*dx+q.tz*dz)*d<.9)continue;
  const side=w.side*w.dir*d,ins=cornerInset(o,d<0)+Math.max(.4,w.lane),s=d>0?o.s0+ins:o.s1-ins,p=roadPointAt(o.r,s),l=o.verge?.8:clamp(w.lane,.6,2.7),x=sideX(p,side*(o.r.half+l)),z=sideZ(p,side*(o.r.half+l)),L=Math.hypot(x-w.x,z-w.z);if(L<5||L>26)return null;return{o,d,s,side,l,x,z,L,t:0,c:.4};}}return null;}
function crossOK(w){const X=w.xg,mx=(w.x+X.x)/2,mz=(w.z+X.z)/2,T=X.L/w.v+1.5,far=(x,z,v,fx,fz)=>{const a=mx-x,b=mz-z,d=Math.hypot(a,b);return d>X.L/2+3+(a*fx+b*fz>0?v*T:0);};
  for(const v of traffic){if(!v.on)continue;const p=v.mesh.position;if(Math.abs(p.x-mx)>150||Math.abs(p.z-mz)>150)continue;if(!far(p.x,p.z,v.speed,-Math.sin(v.mesh.rotation.y),-Math.cos(v.mesh.rotation.y)))return false;}
  return P.foot||far(P.pos.x,P.pos.z,Math.abs(P.v),-Math.sin(P.yaw),-Math.cos(P.yaw));}
function crossWait(w,dt){const X=w.xg;X.t+=dt;if((X.c-=dt)>0)return;X.c=.35;if(crossOK(w)){w.e=X.o;w.dir=X.d;w.s=X.s;w.side=X.side;w.lane=X.l;w.dg=w.dgG=0;w.xg=null;w.xing=1;}else if(X.t>13){w.xg=null;w.noX=1;}}
function turnCorner(w){const e=w.e,n=w.dir>0?e.b:e.a,p=roadPointAt(e.r,w.dir>0?e.s1-.5:e.s0+.5),dx=p.tx*w.dir,dz=p.tz*w.dir,sx=-p.tz*w.side,sz=p.tx*w.side;if(!w.noX&&w.near&&!pedRoad(e.r)&&rnd()<.45&&(w.xg=crossTo(w,n,dx,dz)))return;w.noX=0;let best=null,bd=.45;
  for(const q0 of n.out){const o=vergeOf(q0);if(!o||o===e||o.r===e.r||o.len<26)continue;for(const d of[1,-1]){if((d>0?o.a:o.b)!==n)continue;const q=roadPointAt(o.r,d>0?o.s0+.5:o.s1-.5),hx=q.tx*d,hz=q.tz*d,m=hx*sx+hz*sz;if(m>bd){bd=m;best=[o,d,q];}}}
  if(!best){w.dir=-w.dir;return;}
  const[o,d,q]=best,ax=-q.tz,az=q.tx;w.side=(ax*-dx+az*-dz)>0?1:-1;const ins=cornerInset(o,d<0)+Math.max(.4,w.lane);w.e=o;w.dir=d;w.s=d>0?o.s0+ins:o.s1-ins;if(pedRoad(o.r)){if(w.lane>0||w.lane<-o.r.half+.5)w.lane=-rr(.6,o.r.half>4?3:1.7);}else if(o.verge)w.lane=w.lane>0?Math.min(w.lane,.95):rr(.6,.95);else if(w.lane<0)w.lane=rr(.6,2.7);}
/* how many to have about: a crowd in the middle of Aldbury, a few in the towns, hardly anybody in a village, and never
   more than the pavements nearby would hold */
/* the footpaths above Tindal aren't roads (trails.js, which comes later): they join in the first time they're wanted */
let _trIn=false;
function trailsIn(){_trIn=true;if(typeof TR==='undefined')return;for(const T of TR.P){if(!T.pts||T.pts.length<30)continue;const r={name:T.name,cls:'trail',pts:T.pts,n:T.pts.length,len:T.len,half:.72,feet:1},e={r,s0:6,s1:T.len-6,len:T.len-12,a:VEND,b:VEND};
  for(let s=0;s<T.len;s+=60){const m=roadPointAt(r,s),k=Math.floor(m.x/WG_S)+','+Math.floor(m.z/WG_S);let l=WG.get(k);if(!l)WG.set(k,l=[]);if(!l.includes(e))l.push(e);}}}
/* along the beaches of Aldmoor and Dalmalio: a line a little way up from the water, in pieces, each worked out when you're somewhere near */
{const line=(W_,tone)=>{/* W_: [x,z, inland x, inland z] every 6 m */let c=null;for(let i=0;i<W_.length;i+=100){const L=W_.slice(i,i+102);if(L.length<20)continue;c=L[L.length>>1];soon({x:c[0],z:c[1],r:800},function*(){
    const P_=[];for(let k=0;k<L.length;k++){const[x,z,nx,nz]=L[k];let b=null;for(let d=4;d<46;d+=3){const X=x+nx*d,Z=z+nz*d,h=groundH(X,Z);if(h>1){if(h<3)b=[X,Z,d];break;}}P_.push(b);if(k%12===11)yield;}
    let run=[];const put=()=>{const R=run;run=[];if(R.length<16)return;/* smoothed, so nobody zigzags */const at=i=>{let a=0,b=0,n=0;for(let j=Math.max(0,i-3);j<=Math.min(R.length-1,i+3);j++){a+=R[j][0];b+=R[j][1];n++;}return[a/n,b/n];},pts=[];let s=0;
      R.forEach((_,i)=>{const[x,z]=at(i),q=pts[pts.length-1];if(q){const l=Math.hypot(x-q.x,z-q.z);if(l<2)return;s+=l;}pts.push({x,z,y:groundH(x,z),s});});if(pts.length<12)return;pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;p.tx=(b.x-a.x)/l;p.tz=(b.z-a.z)/l;});
      let nr=9e9;const m=pts[pts.length>>1];for(const p of PLACES)nr=Math.min(nr,Math.hypot(p.x-m.x,p.z-m.z)-p.R);
      const r={name:'the beach',cls:'beach',pts,n:pts.length,len:s,half:3.5,feet:1,far:nr>1500?.3:1},e={r,s0:3,s1:s-3,len:s-6,a:VEND,b:VEND};for(let q=0;q<s;q+=50){const o=roadPointAt(r,q),k=Math.floor(o.x/WG_S)+','+Math.floor(o.z/WG_S);let l=WG.get(k);if(!l)WG.set(k,l=[]);if(!l.includes(e))l.push(e);}_pwK='';};
    for(let k=0;k<P_.length;k++){const b=P_[k];let ok=!!b;if(ok){const[x,z]=b,h=groundH(x,z),rd=roadAt(x,z,h),q=run[run.length-1];ok=!(rd&&rd.d<rd.r.half+5)&&!onQuay(x,z)&&!collideWorld(x,z,2.5,h+.3).hit&&Math.abs(groundH(x+3,z)-h)+Math.abs(groundH(x,z+3)-h)<1.5&&(!q||Math.hypot(x-q[0],z-q[1])<17);}
      if(ok)run.push(b);else put();if(k%8===7)yield;}put();});}};
 const walk=(P_,cl,ring,inl)=>{let W_=[];const n=P_.length;for(let i=0;i<(ring?n:n-1);i++){const a=P_[i],b=P_[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1)continue;const tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l,sg=inl((a[0]+b[0])/2,(a[1]+b[1])/2,-tz,tx)?1:-1;
    for(let d=0;d<l;d+=6){const x=a[0]+tx*d,z=a[1]+tz*d;if(cl(a,b,d/l,x,z)){line(W_);W_=[];}else W_.push([x,z,-tz*sg,tx*sg]);}}line(W_);};
 for(const P_ of TER.sea.concat(TER.isle.map(i=>i.P)))walk(P_,(a,b,t,x,z)=>x<WB.x0+20||x>WB.x1-20||z>WB.z1-20||z<WB.z0+20,true,(x,z,nx,nz)=>seaSD0(x+nx*6,z+nz*6)<seaSD0(x-nx*6,z-nz*6));
 if(typeof DMC!=='undefined')walk(DMC,(a,b,t,x)=>lerp(a[2],b[2],t)>.35||x<WB.x1+60,false,(x,z,nx,nz)=>inPoly(x+nx*8,z+nz*8,DMLAND));}
/* what the beach is for, by the time of year (seasons.js): dogs and coats, or a paddle */
const beachMood=()=>{const k=typeof seasonNow==='function'?seasonNow().k:'spring';return k==='summer'?{n:11,dog:.14,warm:true}:k==='spring'?{n:6,dog:.35}:{n:5,dog:.5,cold:k!=='autumn'};};
let _pwK='',_pwN=PN,_pwH=0,_pwB=0;
function crowdFor(x,z){const a=Math.floor(x/WG_S),b=Math.floor(z/WG_S),pl=placeOf(x,z),u=pl?Math.hypot(x-pl.x,z-pl.z)/pl.R:9,k=a+','+b+','+Math.round(u*12);if(k===_pwK)return _pwN;_pwK=k;if(!_trIn)trailsIn();let hl=0,bl=0;
  const seen=new Set();let len=0;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const e of WG.get(i+','+j)||[]){if(seen.has(e))continue;seen.add(e);if(e.r.cls==='beach')bl+=Math.min(e.len,WG_S*3)*e.r.far;else if(hikeRoad(e.r))hl+=Math.min(e.len,WG_S*3);else len+=Math.min(e.len,WG_S*2);}_pwH=Math.min(2,hl/380);_pwB=Math.min(1,bl/420)*beachMood().n*(landOf(x,z)==='dalmalio'?1.3:1);
  const t=pl?pl.type:'',per=t==='city'?9:t==='town'?24:44,cap=t==='city'?PN:t==='town'?62:16;return _pwN=Math.round(Math.min(cap,len/per)*smooth(1.15,.55,u)*(landOf(x,z)==='altanuur'?.45:1));}
/* who's about, hour by hour: hardly anybody at three in the morning, nobody at all in a village. In the south they're out till late, and a town of lanterns isn't in a hurry to bed */
function pplDay(x,z){const h=W.hour,l=landOf(x,z),L=l==='dalmalio'?1.6:l==='yunhai'?.8:0,pl=placeOf(x,z),t=pl?pl.type:'';return Math.max(t==='city'?.06:t==='town'?.035:0,Math.min(h<4?1:smooth(5.2,8.5,h),smooth(23.4+L,18.5+L,h<4?h+24:h)));}
const WDODGE=[0,.5,-.5,1,-1,1.5,-1.5],_wN=[];
/* a look a couple of strides ahead, a few times a second: step round whoever and whatever's there, hang back behind somebody slower, or turn round if there's no way by */
function walkAhead(w){const hx=-Math.sin(w.yaw),hz=-Math.cos(w.yaw),p=roadPointAt(w.e.r,clamp(w.s+w.dir*1.5,w.e.s0,w.e.s1)),o0=walkOff(w,w.dg);let n=0;
  /* everybody near enough to matter: how far ahead, how far to the right, and what room they want */
  const see=(x,z,r,v)=>{const dx=x-w.x,dz=z-w.z;if(dx*dx+dz*dz>10)return;const a=dx*hx+dz*hz,l=dz*hx-dx*hz,to=v&&v.on&&Math.sin(v.yaw)*hx+Math.cos(v.yaw)*hz>0;if(a<-.05||a>(to?3.2:1.9)||Math.abs(l)>2.4)return;const q=_wN[n]||(_wN[n]=[0,0,0,0]);q[0]=a;q[1]=l;q[2]=r;q[3]=to?1:v&&v.on?2:0;n++;};
  for(const v of walkers)if(v!==w&&v.on&&Math.abs(v.x-w.x)<3.2)see(v.x,v.z,.58,v);
  if(P.foot){if(!P.inside)see(FT.x,FT.z,.8);see(P.pos.x,P.pos.z,1.1);}else if(P.v<2)see(P.pos.x,P.pos.z,1.1);for(const m of COOP.mates.values()){if(m.s.foot)see(m.fx,m.fz,.8);see(m.x,m.z,1.1);}
  w.slow=1;let wall=false;const was=w.dgG||0;for(let k=was?-1:0;k<WDODGE.length;k++){const d=k<0?0:k===0&&was?was:WDODGE[k],o=walkOff(w,d),sh=(o-o0)*w.dir;let ok=true;for(let i=0;i<n&&ok;i++)ok=Math.abs(_wN[i][1]-sh)>=_wN[i][2];if(!ok)continue;
    if(collideWorld(sideX(p,o),sideZ(p,o),.24,w.y+.1).hit){wall=wall||d===0;continue;}w.dgG=d;return;}
  if(wall&&!n){if(!w.turned){w.dir=-w.dir;w.turned=5;}return;}
  for(let i=0;i<n;i++)if(_wN[i][3]===2&&_wN[i][0]<1.1&&Math.abs(_wN[i][1])<.5)w.slow=.45;}
/* how far from the middle of the road, with d metres of stepping aside to their own right: never off the kerb, nor through the shop fronts */
const walkOff=(w,d)=>{const H=w.e.r.half,o=w.side*(H+w.lane)+d*w.dir;return pedRoad(w.e.r)?clamp(o,-H+.5,H-.5):w.side*clamp(o*w.side,H+.35,H+(w.e.verge?1.6:2.95));};
let pplFill=true,pplX=0,pplZ=0;const SEATS=[];   /* outdoor café chairs: filled in by buildings.js */
let sitKey='',sitters=[];const SITHERE=new Map();
/* a seat on somebody's plot is theirs: nobody who's only passing sits in a garden, on a veranda or in a tub */
const monkWear=r=>{const c=[0x8a5426,0x9a4a22,0x74392a,0xa06a2c][Math.floor(r()*4)];return{kind:'coat',top:c,leg:0x4a2c20,shv:1,her:r()<.4?1:0,hair:0x2a211c};};
const seatHome=q=>{for(const h of HOMES){const s=DMHOUSE[h.b];if(!s||Math.abs(s.x-q.x)>40||Math.abs(s.z-q.z)>40)continue;const dx=q.x-s.x,dz=q.z-s.z;if(Math.abs(dx*s.rx+dz*s.rz)<(s.hw||12)+3&&Math.abs(dx*s.ox+dz*s.oz)<(s.hd||12)+3)return true;}return false;};
function findSitters(x,z){sitters=[];const tx=Math.floor(x/500),tz=Math.floor(z/500);
  for(let a=tx-1;a<=tx+1;a++)for(let b=tz-1;b<=tz+1;b++)for(const q of BENCHES.get(a+','+b)||[]){const r=mulberry(Math.floor(q.x*7+q.z*13));if(r()>.4)continue;for(const o of r()<.35?[-.45,.45]:[r()<.5?-.4:.35])sitters.push(look(r,{cold:landCold(x,z),x:q.x+Math.cos(q.rot)*o,z:q.z-Math.sin(q.rot)*o,y:q.y-.02,yaw:q.rot+Math.PI,pose:r()<.35?11:10.3,when:r()}));}
  for(const q of SEATS){if(q.tk||q.mine||Math.hypot(q.x-x,q.z-z)>700||seatHome(q))continue;const r=mulberry(Math.floor(q.x*11+q.z*5));if(q.mk){/* in the temple: monks mostly, and nobody with a phone */if(r()<.55)sitters.push(look(r,{...(r()<.8?monkWear(r):{}),x:q.x,y:q.y,z:q.z,yaw:q.yaw,pose:r()<.2?20.7:20.3,when:r()*.3}));continue;}if(r()<.5)sitters.push(look(r,{cold:landCold(x,z),x:q.x,y:q.y,z:q.z,yaw:q.yaw,pose:q.low<.42?20.3:r()<.25?11:10.3,when:r()}));}}
const HELLOS=['Lovely day for it.','Mind how you go on that thing!','Chippy closes at nine, you know.','You the courier? My parcel\'s late.','That\'s a smart orange bike.','Watch the tractors on the B roads.','They say the moor road ices over.','I\'d avoid J4 at teatime.','My cousin rides. Never delivers on time.','The cakes at the services are worth the trip.','Heard the harbour\'s busy today.','Nice weather, for Aldmoor.'];
let nearW=null;
function talk(){if(!P.foot||P.inside||!nearW)return false;const w=nearW;w.hi=2.6;if(AMB.sayT>0)return true;AMB.sayT=2.8;const p=whoIs(w);
  if(W.rain>.4){toast(p.name,STORM.k>.4?pick(['"Did you count? I got to four."','"That one was close. I\'m going home."','"Under a tree? No. Under a roof."']):'"Lovely weather. For ducks."');sayAt('say-'+p.v+'-rain',w.x,w.y+1.6,w.z);return true;}
  if(landOf(w.x,w.z)==='altanuur'){w.line=w.line===undefined?Math.floor(w.look*997)%AL_HELLOS.length:(w.line+1)%AL_HELLOS.length;toast(p.name.replace(/^(Old|Mr) /,''),'"'+AL_HELLOS[w.line]+'"');return true;}
  if(landOf(w.x,w.z)==='tortanya'){w.line=w.line===undefined?Math.floor(w.look*997)%TT_HELLOS.length:(w.line+1)%TT_HELLOS.length;toast(p.name.replace(/^(Old|Mr) /,''),'"'+TT_HELLOS[w.line]+'"');return true;}
  if(landOf(w.x,w.z)==='yunhai'){w.line=w.line===undefined?Math.floor(w.look*997)%YU_HELLOS.length:(w.line+1)%YU_HELLOS.length;toast(p.name.replace(/^(Old|Mr) /,''),'"'+YU_HELLOS[w.line]+'"');return true;}
  if(landOf(w.x,w.z)==='dalmalio'){w.line=w.line===undefined?Math.floor(w.look*997)%DM_HELLOS.length:(w.line+1)%DM_HELLOS.length;toast(p.name.replace(/^(Old|Mr) /,''),'"'+DM_HELLOS[w.line]+'"');return true;}
  /* everyone has half a dozen things to say, and works through them */
  if(w.line===undefined)w.line=Math.floor(w.look*61)%6;else w.line=(w.line+1)%6;const i=w.line*2+p.par;toast(p.name,'"'+HELLOS[i]+'"');sayAt('say-'+p.v+'-'+i,w.x,w.y+1.6,w.z);return true;}
function updatePeople(dt,live){
  const x=bodyX(),z=bodyZ(),n={casual:0,coat:0,hood:0};let nd=0,nu=0,ns=0;
  if(Math.hypot(x-pplX,z-pplZ)>220)pplFill=true;pplX=x;pplZ=z;
  stayTick(dt,x,z);const day=pplDay(x,z),cf=crowdFor(x,z),hk=_pwH*Math.min(smooth(6.5,9,W.hour),smooth(20,17,W.hour))*(1-W.rain*.8)*(1-STORM.k),bk=_pwB*Math.min(smooth(6,8.5,W.hour),smooth(21,17,W.hour))*(1-W.rain*.6)*(1-STORM.k),want=Math.round(cf*(GFX.q<1?.6:1)*day*(1-W.rain*.45)*(1-STORM.k*.5)+hk+bk);
  const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),px=P.pos.x,pz=P.pos.z;nearW=null;let nb=2.6,tries=0;
  XERS.length=0;walkers.forEach((w,i)=>{
    if(w.on){const dx=w.x-x,dz=w.z-z,d=Math.hypot(dx,dz);if(d>165||i>=want&&d>45&&!w.gos&&!(d<135&&pplSeen(dx,dz,d)))w.on=false;}
    if(!w.on){if(i>=want||!pplFill&&tries>1)return;tries++;if(!spawnWalker(w,x,z,pplFill?7:60,pplFill?120:150))return;}
    const far=Math.abs(w.x-x)>48||Math.abs(w.z-z)>48,ped=pedRoad(w.e.r),dxb=w.x-px,dzb=w.z-pz,al=dxb*fx+dzb*fz,lt=dxb*-fz+dzb*fx,db=Math.hypot(dxb,dzb);
    /* the bike's coming along the pavement: hop out of the way */
    if(live&&!P.foot&&P.v>2.5&&w.leap<=0&&al>-1&&al<3+P.v*.55&&Math.abs(lt)<1.15){w.leap=1.1;w.lx=-fz*(lt>=0?1:-1);w.lz=fx*(lt>=0?1:-1);if(db<9&&(P.oiT||0)<=0){P.oiT=6;const q=Math.floor(Math.random()*3);toast(['"Oi!"','"Watch it!"','"Pavement\'s for walking!"'][q],'Keep to the road');sayAt('oi-'+sexOf(w)+'-'+q,w.x,w.y+1.6,w.z,2.4);}}
    w.near=!far;let go=w.stop>0?0:1;if(w.xg){go=0;crossWait(w,dt);}else if(w.xing&&!far&&XERS.length<4)XERS.push(w);
    if(P.foot&&!P.inside){const d=Math.hypot(w.x-FT.x,w.z-FT.z);if(d<.95)go=0;if(d<nb){nb=d;nearW=w;}if(w.gos)go=0;else if(d<4.5&&!w.met&&rnd()<dt*.8){w.met=true;if(rnd()<.35)w.hi=1.6;}}
    if(w.hi>0){w.hi-=dt;go=0;const a=Math.atan2(-(x-w.x),-(z-w.z));let dy=a-w.yaw;w.yaw+=Math.atan2(Math.sin(dy),Math.cos(dy))*Math.min(1,dt*7);}
    if(w.gos){/* stopped for a word: js/deeds.js */go=0;if(!(w.hi>0)){const a=Math.atan2(-(w.gos.x-w.x),-(w.gos.z-w.z));w.yaw+=Math.atan2(Math.sin(a-w.yaw),Math.cos(a-w.yaw))*Math.min(1,dt*6);}}
    w.stop-=dt;if(w.stop<-14&&rnd()<dt*.03)w.stop=rr(2,7);
    if(w.leap>0){w.leap-=dt;const k=Math.max(0,w.leap-.45)*7*dt;w.x+=w.lx*k;w.z+=w.lz*k;go=0;}
    w.amp+=(go-w.amp)*Math.min(1,dt*6);w.sl=(w.sl||1)+((w.slow||1)-(w.sl||1))*Math.min(1,dt*4);
    const sp=w.v*w.amp*w.sl;w.phase+=sp*dt*4.1;if(!(w.ed>1.2))w.s+=sp*dt*w.dir;
    const ins=cornerInset(w.e,w.dir>0)+(w.lane>0?w.lane:0);if(!w.xg&&!w.xing&&(w.dir>0?w.s>w.e.s1-ins:w.s<w.e.s0+ins))turnCorner(w);
    /* another road cutting across the pavement: turn back rather than step into it */
    if(go&&!w.xing&&(w.rt=(w.rt||0)-dt)<=0){w.rt=far?.35:.12;const a=roadPointAt(w.e.r,clamp(w.s+w.dir*1.4,w.e.s0,w.e.s1)),u=w.side*(w.e.r.half+w.lane);if(inOtherRoad(sideX(a,u),sideZ(a,u),w.e.r,a.y)){if(inOtherRoad(w.x,w.z,w.e.r,w.y)&&(w.jam=(w.jam||0)+1)>12)w.on=false;w.dir=-w.dir;w.s+=w.dir*1.4;}}
    if(w.turned>0&&(w.turned-=dt)<=0)w.turned=0;if(go&&!w.xing&&(w.dgT-=dt)<=0){w.dgT=(.30+.12*w.look)*(far?5:1);if(!far||w.dgG)walkAhead(w);}w.dg+=clamp((w.dgG||0)-w.dg,-dt*.9,dt*.9);
    const q=roadPointAt(w.e.r,w.s),o=walkOff(w,w.dg),tx=sideX(q,o),tz=sideZ(q,o),ex=tx-w.x,ez=tz-w.z,ed=Math.hypot(ex,ez);w.ed=ed;if(ed<1)w.xing=0;
    if(w.leap<=0&&go){const m=Math.min(ed,Math.max(sp*(ed>1.2?1:1.35),.01)*dt+(ed>6&&!w.xing&&(far||pplFill)?ed*.5:0));if(ed>1e-4){w.x+=ex/ed*m;w.z+=ez/ed*m;}
      const a=ed>.5?Math.atan2(-ex,-ez):Math.atan2(-q.tx*w.dir,-q.tz*w.dir);let dy=a-w.yaw;w.yaw+=Math.atan2(Math.sin(dy),Math.cos(dy))*Math.min(1,dt*6);}
    if((w.gt=(w.gt||0)-dt)<=0||w.gy===undefined){w.gt=(.22+.1*w.look)*(far?5:1);{if(w.xing||!inOtherRoad(w.x,w.z,w.e.r,w.y))w.rd=0;else if((w.rd=(w.rd||0)+w.gt)>5&&!pplSeen(w.x-x,w.z-z,Math.hypot(w.x-x,w.z-z)))w.on=false;}w.gy=surfaceH(w.x,w.z,w.y+.6)-q.y;if(Math.abs(w.gy)>1.2)w.gy=0;}w.y=lerp(w.y,q.y+w.gy,Math.min(1,dt*9));
    const hop=w.leap>.45?Math.sin((1.1-w.leap)/.65*3.14)*.28:0,wet=W.rain>.25&&!w.dog&&!underRoof(w.x,w.z)&&(w.phone||w.umb!==0x23262c||i%2);
    const pose=w.hi>0?2:wet?1.3:w.gos?4.3:w.dog?.3:w.phone?1:0;putPerson(OUT[w.kind],n[w.kind]++,w,w.x,w.y+hop,w.z,w.yaw,w.amp,pose);
    _pm4.compose(_pv.set(w.x,w.y+.02,w.z),_pq.setFromAxisAngle(_pY,w.yaw),_ps.set(.95,1,1.15));blobs.setMatrixAt(ns++,_pm4);
    if(wet&&w.hi<=0){const c=Math.cos(w.yaw),s=Math.sin(w.yaw),ox=.160,oz=-.365;_pm4.compose(_pv.set(w.x+ox*c+oz*s,w.y+2.12*w.size,w.z-ox*s+oz*c),_pq.setFromAxisAngle(_pY,w.yaw),_ps.setScalar(1.08));umbs.setMatrixAt(nu,_pm4);umbs.setColorAt(nu,_pc.set(w.umb));nu++;}
    if(w.dog&&nd<24){const c=Math.cos(w.yaw),s=Math.sin(w.yaw),ox=leadOff(w),oz=-.45;putPerson(dogs,nd++,{size:1,top:0xb02a2a,leg:0,hair:w.dogC,skin:0,phase:w.phase},w.x+ox*c+oz*s,w.y+(w.size*((w.va&&w.va.s)||1)-1)*.6,w.z-ox*s+oz*c,w.yaw,w.amp,0);}
  });
  if(pplFill)pplFill=false;P.oiT=(P.oiT||0)-dt;
  const sk=Math.floor(x/250)+','+Math.floor(z/250);if(sk!==sitKey){sitKey=sk;findSitters(x,z);}
  for(const s of sitters){s.on=false;{/* nobody's seen to come or go */const want=s.when<=day*(1-W.rain*1.6),k=s.sk||(s.sk=Math.round(s.x*10)+','+Math.round(s.z*10)),dx=s.x-x,dz=s.z-z,d=Math.hypot(dx,dz);let h=SITHERE.get(k);if(h===undefined||h!==want&&(d>150||d>12&&!pplSeen(dx,dz,d)))SITHERE.set(k,h=want);if(!h)continue;}if(Math.abs(s.x-x)>170||Math.abs(s.z-z)>170||n[s.kind]>=PN+59||satOn(s.x,s.z))continue;s.on=true;putPerson(OUT[s.kind],n[s.kind]++,s,s.x,s.y,s.z,s.yaw,0,s.pose);}
  for(const k in OUT){const m=OUT[k];m.count=n[k];m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iMisc.needsUpdate=true;}
  blobs.count=ns;blobs.instanceMatrix.needsUpdate=true;
  dogs.count=nd;dogs.instanceMatrix.needsUpdate=true;for(const a of['iTop','iLeg','iHair','iMisc'])dogs.geometry.attributes[a].needsUpdate=true;
  umbs.count=nu;umbs.instanceMatrix.needsUpdate=true;if(umbs.instanceColor)umbs.instanceColor.needsUpdate=true;
}
