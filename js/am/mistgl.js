/* ---------- the mist in Yunhai, as sums ----------
   The sea of cloud is three sheets (js/yuland.js), and a sheet that goes into a hillside leaves a line on it as sharp as a pencil's, which jumps about when the two are nearly level. So the hill does its share: whatever
   stands just out of the mist has some of it on (YUMS_LAST, on the ground and on the stone peaks), in the same colour, and there's no telling where the one stops and the other starts.
   Both use these. d: metres off. The heaps go flat before the squares of the sheet are too big to show them, or they'd change shape as you move */
const YUMS_U={uMs:FX.yuM={value:0},uMsC:skyU.sunC,uMsH:skyU.hor,uMsD:skyU.sunD};
const YUMS_GL=`uniform float uMs;uniform vec3 uMsC,uMsH,uMsD;
 float msH(vec2 w,float k,float d){float t=uTime,h=mix(.5,vn(w*.00155+vec2(t*.0028,0.)),smoothstep(7600.,4600.,d))*1.1+.405;float a=smoothstep(1750.,850.,d),b=smoothstep(470.,240.,d);
  if(a>0.)h+=(vn(w*.0046+vec2(t*.006,k*3.))-.5)*.55*a;if(b>0.)h+=(vn(w*.0125-vec2(t*.008,0.))-.5)*.26*b;return h;}
 float msY(vec2 w){return 640.+mix(0.,mix(228.,518.,smoothstep(65100.,64200.,w.x)),smoothstep(-37900.,-40300.,w.y));}
 float msUp(float h,float k){return (h-.95)*84.+k*13.-13.;}
 /* the grain in it. px: metres to a dot on the screen: grain finer than that only glitters */
 float msN(vec2 w,float k,float D,float px){return mix(.5,vn(w*.0125+uTime*.01),smoothstep(40.,14.,px))*.55+mix(.5,vn(w*.041+k*5.),smoothstep(12.,4.,px))*.30+mix(.5,vn(w*.13-uTime*.03),smoothstep(4.,1.2,px))*.15*smoothstep(900.,200.,D);}
 float msA(vec2 w,float k,float h,float n,float d,float D){return smoothstep(.12,.42,n+h*.35-.12-k*.10)*smoothstep(18.,190.,D)*mix(.90,.62,k*.5)*smoothstep(15500.,12500.,d)
  /* it stops at the hills all round, not at the edge of a sheet of paper */*smoothstep(57600.,58600.,w.x)*smoothstep(76500.,74500.,w.x)*smoothstep(-46900.,-45300.,w.y)*smoothstep(-18200.,-19600.,w.y);}
 vec3 msCol(vec3 N,float h,float n,float d){float l=clamp(dot(N,normalize(uMsD+vec3(0.,.25,0.)))*.55+.48,0.,1.),cr=smoothstep(.55,1.45,h+n*.35);
  vec3 c=mix(vec3(.60,.68,.76),vec3(1.0,.985,.96),clamp(cr*.65+l*.45,0.,1.));c=mix(c,c*uMsC*1.05,.45);c=mix(c,uMsH,smoothstep(2500.,13000.,d)*.62);c=mix(c,mix(uMsH,vec3(1.),.35)*mix(.80,1.06,l),.55*(1.-uNight*.4));c*=mix(1.,.24,smoothstep(.75,1.,uNight));
  return min(max(c,mix(uMsH,vec3(dot(uMsH,vec3(.33))),.45)*mix(.80,.62,uNight)),vec3(.97));}
`;
const YUMS_LAST=`if(uMs>.02){vec2 w=vWP.xz;float y=vWP.y-msY(w);if(abs(y)<150.){float d=length(vWR.xz),D=length(vWR),px=max(length(dFdx(vWR.xz)),length(dFdy(vWR.xz))),A=0.,H=0.,G=0.;
 for(int i=0;i<3;i++){float k=float(i),h=msH(w,k,d),e=y-msUp(h,k),s=smoothstep(38.,1.,e)*smoothstep(-22.,-3.,e);if(s>0.){float n=msN(w,k,D,px);A=1.-(1.-A)*(1.-msA(w,k,h,n,d,D)*s*uMs);H=h;G=n;}}
 if(A>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,msCol(vec3(0.,1.,0.),H,G,d),A);}}
`;
