/* ---------- how the townspeople are painted: the shader words shared by everybody in people.js ----------
   FOLK_SHAPE  (vertex)  builds and faces: twelve face dials (vD0 to vD2, packed six bits each into iFace) and four for the body (iBod)
   FOLK_PAINT  (pixel)   eyes, brows, lips, stubble, freckles, age and the hairline, all drawn, so they cost no triangles and stay sharp close up;
                         and folds in cloth and stitches in wool, which fade out with distance
   What a material needs: FOLK_PAINT in its frag, folkCol() for the colour and folkN() for the way the surface faces (in the world).
   vK = what it is (0 plain, 1 face, 2 hair, 3 cloth, 4 wool), which limb, a blink, which hair. vR is where on the person, before any pose. */
const FHS=1.27,FHY=1.642;      /* how big a head is, next to the one the hats were made for, and how high its middle stands */
const FOLK_VARY='varying vec3 vR,vHr,vSk;varying vec4 vK,vD0,vD1,vD2;varying float vMSm;';
const FOLK_SHAPE=`#define FHS ${FHS.toFixed(4)}
#define FHY ${FHY.toFixed(4)}
attribute vec2 aW;attribute vec4 iFace,iBod;${FOLK_VARY}
float fkD(float v,float k){return mod(floor(v/exp2(k*6.)+.002),64.)/63.;}
void fkShp0(inout vec3 p,float part,vec4 B,float sx){float y=p.y,ax=abs(p.x),sg=p.x<0.?-1.:1.;
  if(part<.5||part>4.5){float g1=exp(-pow((y-1.035)/.165,2.)),h1=exp(-pow((y-.90)/.12,2.)),w1=exp(-pow((y-1.09)/.075,2.)),fr=smoothstep(.05,-.10,p.z);
    p.z-=B.x*.092*g1*fr*(1.-.45*min(1.,ax/.17));p.z-=B.w*.036*exp(-pow((y-1.262)/.055,2.))*exp(-pow((ax-.070)/.058,2.))*smoothstep(0.,-.06,p.z);p.z+=B.z*.016*h1*(1.-fr);
    p.x*=1.+B.x*.22*g1+B.z*(.10*h1-.09*w1);if(part<.5)p.x+=sg*sx*smoothstep(.04,.17,ax)*smoothstep(1.08,1.33,y);}
  else p.x+=sg*sx;}
void fkFac0(inout vec3 q){float s=q.x<0.?-1.:1.,ax=abs(q.x),low=smoothstep(.005,-.085,q.y),fr=smoothstep(.03,-.05,q.z),age=vD2.y;
  q.x*=1.+(vD0.x-.5)*.36*smoothstep(.030,-.095,q.y);q.x*=1.+(vD0.z-.5)*(.07)*exp(-pow((q.y+.045)/.055,2.));age*=.25;
  float n=exp(-pow(ax/.0165,2.))*smoothstep(-.052,-.034,q.y)*smoothstep(.022,-.028,q.y)*smoothstep(-.070,-.090,q.z);
  q.z-=(vD0.w-.45)*.022*n;q.y-=(vD0.w-.5)*.009*n;q.x*=1.+(vD1.x-.5)*.95*n;
  q.z-=(vD2.w-.5)*.012*exp(-pow((q.y-.026)/.012,2.))*exp(-pow(ax/.045,2.))*fr;
  q.y-=(vD0.y-.5)*.030*smoothstep(-.050,-.100,q.y);q.z-=(vD0.y-.5)*.010*smoothstep(-.075,-.100,q.y)*fr;
  q.x+=s*age*.006*exp(-pow((ax-.044)/.018,2.))*exp(-pow((q.y+.078)/.018,2.))*fr;}
void fkShape(inout vec3 p,inout vec3 n,float l,vec4 B,float sx){vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(n,t),p1=p+t*.004,p2=p+b*.004;fkShp0(p,l,B,sx);fkShp0(p1,l,B,sx);fkShp0(p2,l,B,sx);n=normalize(cross(p1-p,p2-p));}
void fkFaceM(inout vec3 p,inout vec3 n){vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(n,t),q=(p-vec3(0.,FHY,0.))/FHS,q1=q+t*.003,q2=q+b*.003;fkFac0(q);fkFac0(q1);fkFac0(q2);n=normalize(cross(q1-q,q2-q));p=q*FHS+vec3(0.,FHY,0.);}
/* what sort of stuff a colour is (see tone) */
float fkCat(float t){if(t>99.5)return 0.;if(t>20.5&&t<21.5)return 1.;if(t>2.5&&t<3.5)return 2.;if(t>22.5&&t<23.5||t>26.5&&t<27.5||t>15.5&&t<16.5)return 4.;
  return t>.5&&t<2.5||t>6.5&&t<7.5||t>13.5&&t<15.5||t>21.5&&t<22.5||t>27.5&&t<28.5||t>31.5&&t<32.5||t>33.5&&t<35.5?3.:0.;}
`;
const FOLK_PAINT=`varying vec3 vPC,vWN;${FOLK_VARY}
#ifdef DOG
vec3 folkCol(){return vPC*(.93+.12*vn(vWP.xz*30.+vWP.y*40.));}vec3 folkN(){return normalize(vWN);}
#else
float fkSq(float x){return x*x;}
float fkB(float x,float w){return exp(-fkSq(x/w));}
float fkSeg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float fkLine(float A,float fem){return mix(.0730+.0100*smoothstep(.12,.52,A)-.0510*smoothstep(.60,1.10,A)-.0440*smoothstep(1.08,1.36,A)+.0080*smoothstep(1.45,1.7,A)-.0540*smoothstep(1.7,2.7,A),.0790-.0110*smoothstep(.10,.60,A)-.0320*smoothstep(.50,1.0,A)-.0280*smoothstep(.95,1.35,A)-.0080*smoothstep(1.4,1.7,A)-.0560*smoothstep(1.7,2.7,A),fem);}
vec3 fkEye(float k){return k<.5?vec3(.21,.115,.06):k<1.5?vec3(.10,.065,.05):k<2.5?vec3(.21,.36,.50):k<3.5?vec3(.20,.34,.20):k<4.5?vec3(.34,.39,.42):vec3(.36,.25,.10);}
vec3 fkFace(vec3 q,vec3 sk,vec3 hr,float wh){
  float s=abs(q.x),sg=q.x<0.?-1.:1.,y=q.y,aa=(fwidth(q.x)+fwidth(q.y))*.55+1e-5,fr=smoothstep(-.015,-.040,q.z),st=mod(wh,100.),lip=vD2.x,age=vD2.y,fem=step(.45,lip);vec3 c=sk,dk=sk*vec3(.20,.15,.14);
  float open=mix(.78,1.24,vD1.y),thick=vD1.w,bh=(vD1.z-.5);
  vec3 warm=sk*vec3(1.05,.74,.70);
  c=mix(c,sk*vec3(1.03,.83,.79),((.42)*fkB(s-.046,.030)*fkB(y+.031,.024)*smoothstep(.0,-.05,q.z)+.42*fkB(q.x,.013)*fkB(y+.028,.015)*smoothstep(-.080,-.100,q.z)));
c=mix(c,warm,.55*smoothstep(.076,.083,s));
  c*=1.-.10*fkB(s-.0325,.022)*fkB(y-.004,.018)*fr;
  float wx=.0132,ex=(s-.0325)/wx,ey=y-.0030,k=pow(max(0.,1.-ex*ex),.5),top=.0128*open*k*(1.-vK.z)-age*.0016,bot=-.0098*mix(1.,open,.5)*k;
  float in_=smoothstep(-aa,aa,top-ey)*smoothstep(-aa,aa,ey-bot)*step(abs(ex),1.)*fr;vec3 w=vec3(.90,.88,.84)*(.78+.22*smoothstep(0.,.006,top-ey));
  float ix=q.x-sg*.0318,r=length(vec2(ix,(ey-.0008)*.92));vec3 ec=fkEye(vD2.z);vec3 ir=mix(ec*1.35+.02,ec*.45,smoothstep(.0052,.0088,r));w=mix(w,ir,smoothstep(aa,-aa,r-.0088));w=mix(w,vec3(.025),smoothstep(aa,-aa,r-.0050));
  w=mix(w,vec3(1.),smoothstep(aa,-aa,length(vec2(ix-.0030,ey-.0042))-.0024));w=mix(w,vec3(.85),.6*smoothstep(aa,-aa,length(vec2(ix+.0032,ey+.0036))-.0012));c=mix(c,w,in_);
  float lt=mix(.0012,.0030,fem)*(1.+.5*ex);float la=smoothstep(-aa,aa,ey-top)*smoothstep(aa,-aa,ey-top-lt)*step(abs(ex),1.02+.10*fem)*fr;c=mix(c,dk*.7,la);
  float cr=smoothstep(.0008+aa,0.,abs(ey-(.0128*open*k+.0050)))*step(abs(ex),.85)*fr;c*=1.-.28*cr;
  /* brows: one bold stroke */
  float u=(s-.0130)/.0400,yb=.0265+.0075*open*.6+bh*.012+.0065*sin(clamp(u,0.,1.)*2.3)-.0030*u+(vD2.w-.5)*(.5-u)*.012,th=mix(.0022,.0062,thick)*(1.-.50*u*u);float br=smoothstep(aa,-aa,abs(y-yb)-th)*smoothstep(-.02,.03,u)*smoothstep(1.02,.94,u)*fr;c=mix(c,hr*.74+.005,br*.94);
  /* mouth */
  float mw=mix(.0190,.0250,vD1.w*.3+(age>.5?.2:.5)),mx=q.x/mw;float my=-.0600+(vMSm-.42)*.017*(mx*mx-.35),in1=step(abs(mx),1.),t1=sqrt(max(0.,1.-mx*mx));
  if(lip>.45){float up=smoothstep(aa,-aa,y-my-.0050*lip*t1*(1.-.28*fkB(mx,.22)))*smoothstep(-aa,aa,y-my+.0066*lip*t1)*in1*fr;c=mix(c,mix(sk*vec3(.86,.50,.46),vec3(.70,.23,.21)*(sk+.35),(lip-.45)*1.2),up*.85);}
  else c=mix(c,sk*vec3(.86,.62,.58),.6*fkB(y-my+.0050,.0032)*fkB(mx,.55)*fr);
  float ml=smoothstep(.0011+aa,.0011-aa,abs(y-my))*smoothstep(1.04,.98,abs(mx));c=mix(c,dk*1.25,ml*fr*.92);c*=1.-.22*fkB(abs(mx)-1.06,.10)*fkB(y-my,.003)*fr;
  float ag=smoothstep(.35,1.,age);
  ag*=.42;aa+=.0009;
  c*=1.-ag*.30*smoothstep(.0011+aa,0.,abs(fkSeg(vec2(s,y),vec2(.0160,-.030),vec2(.0300,-.054))))*fr;for(int i=0;i<3;i++){float f=float(i)-1.;c*=1.-ag*.28*smoothstep(.0009+aa,0.,fkSeg(vec2(s,y),vec2(.0500,.003+f*.0045),vec2(.0590,.003+f*.0095)))*fr;}
  c*=1.-ag*.16*smoothstep(.0010+aa,0.,abs(y-.0520-.0015*cos(q.x*90.)))*smoothstep(.034,.024,s)*fr;
  /* stubble, freckles */
  float bd=smoothstep(-.022,-.068,
  y+.030*smoothstep(.02,.07,s)-.012*smoothstep(.045,.070,s))*smoothstep(-.005,-.03,q.z+.0)+.7*fkB(y+.050,.0055)*smoothstep(.028,.018,s)*fr;bd*=1.-fkB(s,.016)*fkB(y+.0635,.0080);
  bd*=.62;
  if(wh>99.&&wh<199.)c=mix(c,mix(c,hr*.8,.75),min(1.,bd)*(.34+.30*vn(q.xy*1500.+q.z*900.)));
  if(wh>199.){float f=smoothstep(.76,.86,vn(q.xy*440.+7.))*fkB(s-.028,.026)*fkB(y+.016,.014)*step(q.y,.000);c=mix(c,sk*vec3(.80,.56,.42),.60*f*fr);}
  /* roots: the hair starts in wisps, not along an edge */
  if(st>.2){float A=atan(s,-q.z),L=fkLine(A,fem),j=(vn(vec2(A*60.,q.y*30.+q.z*20.))-.5)*.003,m=smoothstep(-.006,.005,y-L+j);m*=1.-smoothstep(.0780,.0795,s)*step(q.y,.024);if(fem<.5&&st>7.5&&st<8.5)m=m*smoothstep(1.02,1.26,A)*smoothstep(.066,.046,y+j);c=mix(c,hr*(.72+.4*vn(vec2(A*150.,y*20.))),m*(st<.5?.62:st>8.5?.92:.86));}
  return c;}
/* folds in cloth, stitches in wool: heights in metres from where the cloth was cut */
float fkR(float x){float s=.5+.5*sin(x);return s*s;}
float fkFold(vec3 r,float ct,float part){float sg=r.x<0.?-1.:1.,ax=abs(r.x),h=0.,n=vn(r.xy*9.+r.z*7.)*3.+vn(vec2(r.z*11.,r.y*8.)+3.)*2.;
  float am=1.15,fq=.62;
  if(part>.5&&part<4.5){float X=(ax-.206);h+=.0032*am*fkR((r.y+X*.9-r.z*.45*sg)*120.*fq+n)*fkB(r.y-1.120,.055)+.0022*am*fkR((r.y-X*.7)*105.*fq+n*1.3)*fkB(r.y-.955,.040)+.0020*am*fkR((r.y+r.z*.8)*60.*fq+n)*fkB(r.y-1.23,.06);}
  else if(part<.5){float a=atan(1.30-r.y,.17-ax);h+=.0034*am*fkR(a*7.*fq+n)*fkB(length(vec2(ax-.150,r.y-1.265)),.095)*smoothstep(.030,.085,length(vec2(ax-.170,r.y-1.300)))+.0030*am*fkR((r.y+ax*.55*(r.z<0.?1.:-.6))*78.*fq+n*1.2)*fkB(r.y-.985,.060)+.0016*am*fkR((r.y-ax*.8)*45.*fq+n)*fkB(r.y-1.13,.07);if(r.y<.86)h+=.0020*fkR(atan(r.x,r.z)*7.+n*.6)*smoothstep(.88,.60,r.y);}
  else if(part<8.5){float X=ax-.0905;h+=.0034*am*fkR((r.y+X*.8*(r.z<0.?1.:.2)-r.z*.3)*100.*fq+n)*fkB(r.y-.475,.055)*(r.z>0.?1.2:.6)+.0040*am*fkR((r.y+X*.5+r.z*.25)*92.*fq+n*1.4)*fkB(r.y-.135,.050)+.0036*am*fkR(atan(r.y-.80,ax+.01)*6.*fq+n)*fkB(length(vec2(ax-.03,r.y-.80)),.09);h+=.0016*fkR((r.x*.8+r.z)*60.+n)*fkB(r.y-.65,.1);}
  if(ct>3.5){float a=part>.5&&part<4.5?atan(ax-.210,r.z)*.047:atan(r.x,r.z)*.150;
    float w=a*430.,v=r.y*330.;h=h*.6+.0030*(abs(sin(w))*.75+.25*abs(sin(v+w*1.)))*smoothstep(1.3,.45,fwidth(w));
  }
  return h;}
vec3 fkBump(vec3 N,float h,vec3 vv){vec3 vp=-vv,dx=dFdx(vp),dy=dFdy(vp),R1=cross(dy,N),R2=cross(N,dx);float det=dot(dx,R1);vec3 g=sign(det)*(dFdx(h)*R1+dFdy(h)*R2);vec3 v=abs(det)*N-g;return dot(v,v)<1e-20?N:normalize(v);}
/* which way a bit of cloth lies on the person it was cut for */
#ifdef PHGL
vec2 fkP(vec3 r){vec3 n=abs(cross(dFdx(r),dFdy(r)));return n.y>max(n.x,n.z)*1.6?r.xz:n.x>n.z?r.zy:r.xy;}
#endif
float gHr=0.;
vec3 folkCol(){float ct=vK.x;vec3 c=vPC,r=vR;
#ifdef PHGL
  if(uPhK>.01){if(ct>2.5){vec2 q=fkP(r);if(ct>3.5)phM(c,q,14,1.);else phM(c,q,9,1.);}else if(ct<.5&&vK.y>4.5&&vK.y<8.5&&r.y<.32)phM(c,fkP(r),13,1.);}
#endif
  if(ct<.5)return c;if(ct<1.5)return fkFace(r,vSk,vHr,vK.w);if(ct>2.5)return c*(.975+.045*vn(r.xy*160.+r.z*120.));
  /* hair: locks, strands in the locks and single hairs, each fading out when it's too fine to see, combed down the sides and back over the top (tight curls go every way), and the light lying across them in a band, as it does */
  float a=atan(r.x,-r.z),t=smoothstep(.055,.10,r.y),st=mod(vK.w,100.),d=length(vWR),f1=smoothstep(14.,5.,d),f2=smoothstep(4.5,1.2,d),wv=(vn(vec2(a*5.,r.y*26.))-.5)*.16;
  vec2 u=vec2(a+wv,r.y),w=vec2(r.x+wv*.05,r.z);float k,q,z;
  if(st>8.5&&st<9.5){k=vn(r.xy*95.+r.z*70.);q=vn(r.xy*260.-r.z*230.);z=vn(r.zy*620.+r.x*500.);}
  else{k=mix(vn(vec2(u.x*15.,u.y*13.)),vn(vec2(w.x*150.,w.y*18.)),t);q=mix(vn(vec2(u.x*58.+3.,u.y*20.)),vn(vec2(w.x*560.,w.y*22.)),t);z=mix(vn(vec2(u.x*170.,u.y*30.)),vn(vec2(w.x*1700.,w.y*30.)),t);}
  q=mix(.5,q,f1);z=mix(.5,z,f2);float sh=smoothstep(.22,.78,k);gHr=(sh*.0016+q*.0009+z*.00025)*f1;
  c*=(.66+.34*sh+.30*(q-.5)+.34*(z-.5)+.10)*(.82+.23*smoothstep(-.06,.07,r.y));
  {vec3 N=normalize(vWN),V=-vWR/max(d,.01),T=vec3(0.,1.,0.)-N*N.y;T=T/max(length(T),.05)+N*(.30*(q-.5)+.22*(z-.5)+.16);T=normalize(T);vec3 H=normalize(vec3(.28,.90,.22)+V);float x=dot(T,H),g=pow(max(0.,1.-x*x),46.)*smoothstep(-.1,.5,dot(N,H));
    float sn=st>8.5&&st<9.5?.10:.34;c+=(c*1.5+vec3(.095,.082,.070))*g*sn*(.55+.9*sh)*mix(.6,1.,f1);}
  /* no soft roots along the hairline: whatever hangs below that line (a fringe, the sides) got the skin's colour as well */
  return c;}
vec3 folkN(){vec3 N=normalize(vWN);float d=length(vWR),h=0.;if(vK.x>2.5&&d<15.)h=fkFold(vR,vK.x,vK.y)*smoothstep(15.,9.,d);
#ifdef PHGL
  h+=gBp*uPhK;
#endif
  if(vK.x>1.5&&vK.x<2.5&&d<14.)h=gHr;return fkBump(N,h,-vWR);}
#endif
`;
