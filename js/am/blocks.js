/* ---------- buildings, all made here: houses, shop terraces, offices, towers, sheds ----------
   building() in env.js records each plot. Shapes are built a terrain tile at a time into one mesh;
   the façade shader paints brick, windows, doors, shopfronts and who's still up at night.
   Local axes: +z is the front, facing the road. */
const SHOP_NAMES=['THE COPPER KETTLE','MOSS & DAUGHTERS','ALDMOOR BAKERY','FENN BOOKS',"TULLY'S CHIPPY",'HARBOUR FISH BAR','IRONMONGER','THE WOOL SHOP','BLOOM FLORIST','KESTREL CYCLES','CORNER STORES','PIP & CO GROCERS','LARCH BARBERS','SAFFRON HOUSE','THE FOX & ANCHOR','CLOCK REPAIRS','NOODLE BAR','OLD EDGE ANTIQUES','VINYL VILLAGE','SUNNY LAUNDERETTE','HOLLIN HARDWARE','THE CHEESE BOARD','GLOBE TRAVEL','PENNY TOYS','RED LION','MOORLAND OUTDOORS','DAILY PRESS NEWS','LUNA PIZZA','THE TEA ROOM','CARTER BUTCHERS','NORTHSTAR OPTICIANS','PAPER & INK'];
const fasciaT=(()=>{const c=document.createElement('canvas');c.width=512;c.height=2048;const g=c.getContext('2d');
  const draw=()=>{g.fillStyle='#000';g.fillRect(0,0,512,2048);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';
    SHOP_NAMES.forEach((n,i)=>{const f=['800 {}px Rubik, sans-serif','700 {}px Georgia, serif','italic 700 {}px Georgia, serif','900 {}px Rubik, sans-serif'][i%4];let s=44;g.font=f.replace('{}',s);while(g.measureText(n).width>480){s-=2;g.font=f.replace('{}',s);}g.fillText(n,256,i*64+34);});};
  draw();const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{draw();t.needsUpdate=true;});return t;})();

const FACADE_FRAG=`varying vec4 vA;varying vec2 vB;uniform sampler2D uNames;uniform vec3 uSky;vec3 gE;float gT=0.;
float rc(vec2 p,vec2 c,vec2 h,vec2 a){vec2 q=smoothstep(h+a,h-a,abs(p-c))*min(vec2(1.),2.*h/a);return q.x*q.y;}
vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);}
vec3 brick(vec3 c,vec2 p,vec2 a){vec2 q=vec2(p.x/.225,p.y/.075);q.x+=.5*mod(floor(q.y),2.);float r=h21(floor(q)+3.),f=smoothstep(.75,.2,max(a.x/.225,a.y/.075));
  vec2 e=abs(fract(q)-.5);float mo=max(smoothstep(.44,.48,e.x),smoothstep(.36,.44,e.y));c*=1.+(r-.5)*.34*f;if(uPhK>.01){vec2 dx=dFdx(p),dy=dFdy(p);float F=smoothstep(.1,.008,max(length(dx),length(dy)));vec3 g=phG(p+floor(q)*vec2(.71,1.13),.9,dx,dy);c*=1.+uPhK*F*(g.r*.30+g.g*.20);gBp=smoothstep(.020,.004,max(length(dx),length(dy)))*(g.r*.0016+g.g*.0012-.005*mo);}return mix(c,vec3(.62,.6,.56)*(.5+dot(c,vec3(.4))),mo*f*.55);}
/* a pane: sky reflection by day, a warm room at night if someone's in */
vec3 pane(vec3 V,vec3 N,float id,float on,float hgt){float fr=pow(1.-abs(dot(V,N)),2.);vec3 g=mix(vec3(.10,.13,.16),uSky*.8,.22+.6*fr);
  float r=h21(vec2(id*13.7,id*3.1+7.));if(r<on){vec3 w=r<on*.12?vec3(.55,.75,1.):mix(vec3(1.,.72,.38),vec3(1.,.86,.62),fract(r*57.));gE+=w*uNight*(.50+.60*fract(r*131.))*(.75+.25*hgt);g*=1.-.4*uNight;}return g*(1.-.55*uNight);}
vec3 shopfront(vec2 p,float WW,float sd,vec2 a,vec3 V,vec3 N){vec3 c;float k=floor(sd*31.99);vec3 sc=mix(vec3(.13,.15,.16),hue(fract(sd*5.7))*.42+.05,.8);if(fract(sd*3.3)<.25)sc=vec3(.68,.65,.57);if(gT>0.&&fract(sd*3.3)>=.25){float h=fract(sd*5.7);sc=h<.17?vec3(.07,.19,.14):h<.32?vec3(.08,.14,.27):h<.46?vec3(.33,.07,.08):h<.58?vec3(.09,.09,.10):h<.70?vec3(.13,.29,.31):h<.80?vec3(.36,.24,.10):h<.90?vec3(.34,.41,.44):vec3(.24,.16,.24);}
      c=sc;float edge=min(p.x,WW-p.x);float dl=fract(sd*11.)<.5?1.:-1.;float dx=dl>0.?WW-1.15:1.15;
      float gl=rc(p,vec2(WW*.5-dl*.62,1.62),vec2(WW*.5-1.12,1.05),a),dr=rc(p,vec2(dx,1.32),vec2(.46,1.26),a);
      vec3 keep=gE;vec3 room=mix(vec3(1.,.80,.52),vec3(.93,.95,.98),step(.7,fract(sd*41.)));
      /* shelves of goods against a lit back wall */
      vec2 it=vec2(p.x/.34,(p.y-.55)/.52);it.x+=h21(vec2(floor(it.y),sd*61.))*3.;vec2 iq=fract(it)-vec2(.5,.0),ii=floor(it);float ih=.35+.5*h21(ii+sd*77.),iw=.24+.18*h21(ii+sd*33.);vec2 ia=a/vec2(.34,.52);
      float obj=smoothstep(iw+ia.x,iw-ia.x,abs(iq.x))*smoothstep(ih+ia.y,ih-ia.y,iq.y)*step(.18,h21(ii+sd*5.))*step(p.y,2.1);float plank=smoothstep(.10,.06,fract(it.y+.05))*step(p.y,2.2);
      vec3 goods=room*(.52+.30*vn(p*vec2(.7,1.1)+sd*20.)+.22*smoothstep(.8,2.6,p.y));goods=mix(goods,mix(room,hue(h21(ii+sd*9.)),.42)*(.30+.40*h21(ii+sd*3.)),obj*.85);goods*=1.-.45*plank;
      float open=step(fract(sd*91.),mix(1.,.72,uNight));
      float fr=pow(1.-abs(dot(V,N)),2.);vec3 gc=mix(goods*.30,uSky*.8,.12+.5*fr);float m=max(gl*(1.-rc(vec2(mod(p.x-.6,1.7)-.85,0.),vec2(.85,0.),vec2(.035,1.),a)),dr*step(.35,p.y));
      c=mix(c,gc*(1.-.4*uNight),m);gE=keep+goods*m*open*mix(.10,.85,uNight);
      float fa=step(2.82,p.y)*step(p.y,3.52)*step(.12,edge);vec2 tuv=vec2((p.x-WW*.5)/5.4+.5,(p.y-2.83)/.68);float tx=(tuv.x>0.&&tuv.x<1.)?texture2D(uNames,vec2(tuv.x,1.-(k+1.-tuv.y)/32.)).r:0.;
      vec3 bg=mix(sc*1.25,hue(fract(sd*13.))*.35+.05,gT>0.?0.:.4),tc=fract(sd*3.3)<.25?vec3(.12,.1,.12):vec3(.98,.93,.8);c=mix(c,mix(bg,tc,tx),fa);gE+=mix(bg*.25,tc,tx)*fa*uNight*open*.6;
      c*=.85+.15*smoothstep(0.,.2,edge);c=mix(c,vec3(.8,.78,.7),step(3.52,p.y));return c;}
/* ---- Aldbury's stone (js/am/aldhouses.js) ----
   14 sandstone: .0 a shopfront below, .1 .2 .3 a front door below (anywhere, last, first), .4 one face of a bay or a turret, .5 a gablet at the wall head (y from its foot),
   .6 a gable end, .7 a back, .85 a front with no door, .9 no windows. 15 slates, .5 striped awning. 16 concrete: .0 shops and ribbon windows, .4 ribbons, .5 the glazed corner, .9 blank */
#ifdef F_VIC
vec3 sand(vec3 c,vec2 p,vec2 a,float sd,float ro){float ch=mix(.36,.25,ro),row=floor(p.y/ch),k=h21(vec2(row+3.,sd*70.)),wd=mix(.86,.44,ro)*(.75+.6*k),u=p.x/wd+k*5.+.5*mod(row,2.);
  vec2 e=abs(fract(vec2(u,p.y/ch))-.5),s=a/vec2(wd,ch),j=vec2(.011/wd,.011/ch)*(1.+ro*.7);float f=smoothstep(.9,.2,max(s.x,s.y)),r=h21(vec2(floor(u),row)+sd*90.),r2=h21(vec2(floor(u)+7.,row)+sd*50.);
  c*=1.+(r-.5)*mix(.20,.30,ro)*f;c+=(r2-.5)*mix(.05,.06,ro)*f*vec3(1.,.1,-.8);
  float m=max(smoothstep(.5-j.x-s.x,.5-j.x+.002,e.x),smoothstep(.5-j.y-s.y,.5-j.y+.002,e.y));
  /* a photograph of stone, a different part of it for every block, some of them turned over */if(uPhK>.01){vec2 dx=dFdx(p),dy=dFdy(p);float F=smoothstep(.16,.012,max(length(dx),length(dy))),t=r>.5?1.:-1.;vec2 q=vec2(p.x*t,p.y)+vec2(r,r2)*9.;vec3 g=phG(q,mix(1.5,1.9,ro),dx*vec2(t,1.),dy*vec2(t,1.));
    float v=mix(g.b*.30+g.g*.22,g.g*.34+g.r*.26+g.b*.16,ro);c*=1.+uPhK*F*v;gBp=F*(g.g*mix(.0011,.0030,ro)+g.b*.0011-mix(.0035,.0060,ro)*m);}
  return mix(c,c*mix(.70,1.12,ro),m*f*.75)*(.90+.17*vn(p*2.7+sd*30.));}
vec3 vdoor(vec3 c,vec3 ds,vec2 q,float sd,vec2 a,vec3 V,vec3 N){float o=rc(q,vec2(0.,1.50),vec2(.86,1.50),a),i=rc(q,vec2(0.,1.36),vec2(.60,1.36),a),d=rc(q,vec2(0.,1.08),vec2(.50,1.06),a),f=rc(q,vec2(0.,2.45),vec2(.50,.21),a);
  float dk=fract(sd*17.);vec3 dc=dk<.22?vec3(.07,.075,.085):dk<.42?vec3(.07,.17,.13):dk<.60?vec3(.30,.05,.06):dk<.76?vec3(.08,.13,.27):dk<.88?vec3(.27,.15,.08):vec3(.42,.52,.52);c=mix(c,ds*(1.-.22*step(.72,abs(q.x))),o);c=mix(c,ds*1.08,rc(q,vec2(0.,3.02),vec2(1.0,.10),a));c*=1.-.4*rc(q,vec2(0.,2.86),vec2(.95,.05),a);
  c=mix(c,vec3(.80,.78,.72)*.8,i);float pa=rc(vec2(abs(q.x)-.24,q.y),vec2(0.,.55),vec2(.16,.30),a)+rc(vec2(abs(q.x)-.24,q.y),vec2(0.,1.50),vec2(.16,.48),a);dc*=1.-.30*pa;dc=mix(dc,vec3(.75,.6,.25),rc(q,vec2(.38,1.02),vec2(.035,.05),a));c=mix(c,dc,d);
  vec3 k=gE;vec3 g=pane(V,N,sd*9.+3.,.75,1.);vec3 l=gE-k;c=mix(c,g,f);gE=k+l*f;return c;}
vec3 vicFace(vec3 c0,vec2 p,vec2 B,vec2 a,float sub,float sd,vec3 V,vec3 N,float grime){gT=1.;
  bool shop=sub<.05,front=sub<.35||sub>.8&&sub<.875,bay=sub>.35&&sub<.45,att=sub>.45&&sub<.55,side=sub>.55&&sub<.65,back=sub>.65&&sub<.8,blank=sub>.875;
  float ro=side||back||blank?1.:0.;vec3 c=sand(c0,p,a,sd,ro),ds=mix(c0,vec3(.84,.76,.64),.40)*(.92+.14*vn(p*5.+sd*9.))*(.92+.08*grime);c*=grime*(1.-.20*vn(vec2(p.x*1.5,p.y*.15)+sd*60.));
  if(!att)c*=.80+.20*smoothstep(0.,1.2,p.y);if(blank)return c;
  if(shop&&p.y<3.9){gBp=0.;float cw=1.9,n=B.x<13.2?1.:2.,uw=(B.x-cw)/n,x=p.x,k=0.,dx=0.;bool cl=false;if(n<1.5){if(x<cw)cl=true;else x-=cw;}else if(x>uw){if(x<uw+cw){cl=true;dx=uw;}else{x-=uw+cw;k=1.;}}
    if(cl)c=vdoor(c,ds,vec2(x-dx-cw*.5,p.y),sd,a,V,N);
    else{c=shopfront(vec2(x,p.y),uw,fract(sd*3.1+k*.377+.013),a,V,N);float e=min(x,uw-x),pl=1.-smoothstep(.27-a.x,.27+a.x,e);vec3 pc=ds*(1.-.25*smoothstep(.05,.02,abs(e-.13)-.04))*mix(1.,.8,step(2.75,p.y)*step(p.y,2.86));pc*=mix(1.,1.12,step(p.y,.4));c=mix(c,pc,pl);gE*=1.-pl;}
    return mix(c,ds*.9,step(3.56,p.y));}
  float fl=att?9.:p.y<3.9?0.:1.+floor((p.y-3.9)/3.2),y0=att||fl<.5?0.:3.9+(fl-1.)*3.2;bool pr=front&&fract(sd*19.)<.34||att&&B.x>3.1;
  float n=bay||att?1.:max(1.,floor(B.x/(side||back?3.3:pr?3.35:2.55)+.01)),bw=B.x/n,ix=clamp(floor(p.x/bw),0.,n-1.);vec2 q=vec2(p.x-(ix+.5)*bw,p.y-y0);
  /* string courses, a row of little brackets under the eaves, and dressed corners */
  if(front||bay){float sy=(p.y-3.9)/3.2,k=floor(sy+.5),y=p.y-3.9-k*3.2;float on=k>-.5&&(k<.5||bay||fract(sd*13.)<.5)?1.:0.;c=mix(c,ds,on*rc(vec2(0.,y),vec2(0.),vec2(9.,.13),a));c*=1.-.35*on*rc(vec2(0.,y),vec2(0.,-.18),vec2(9.,.05),a);
    if(front){float t=B.y-p.y;c=mix(c,ds,rc(vec2(0.,t),vec2(0.,.42),vec2(9.,.16),a));c*=1.-.45*rc(vec2(fract(p.x/.42)-.5,t),vec2(0.,.42),vec2(.26,.11),vec2(a.x/.42,a.y));}}
  if((front||side)&&p.y>(shop?3.9:0.)){float e=min(p.x,B.x-p.x),r=floor(p.y/.36);float w=mod(r,2.)<.5?.58:.34;c=mix(c,ds*(.92+.14*h21(vec2(r,sd*7.)))*(1.-.25*smoothstep(.46,.5,abs(fract(p.y/.36)-.5))*smoothstep(.3,.05,a.y)),(1.-smoothstep(w-a.x,w+a.x,e))*(side?.8:1.));}
  bool dr=front&&!shop&&fl<.5&&sub<.35&&ix==(sub<.15?floor(sd*n*.999):sub<.25?n-1.:0.)||back&&fl<.5&&ix==floor(sd*n*.999);
  if(dr){gBp*=1.-rc(q,vec2(0.,1.50),vec2(.86,1.50),a);return vdoor(c,ds,q,sd,a,V,N);}
  vec2 wh=bay?vec2(min(.56,B.x*.5-.16),.95):att?vec2(.44,.74):back?vec2(.40,.74):side?vec2(.44,.86):vec2(.52,.93),wc=vec2(0.,att?1.12:1.78);float id=ix+fl*7.+sd*101.;
  if(pr){id+=.5*step(0.,q.x);q.x=abs(q.x)-.56;wh.x=.41;}
  if(att&&B.x>4.4&&p.y>2.9){q=vec2(p.x-B.x*.5,p.y);wc=vec2(0.,3.5);wh=vec2(.24,.42);id=sd*55.;}
  if(side&&h21(vec2(ix+sd*31.,1.))>.62||back&&h21(vec2(ix+sd*31.,fl))>.8||!att&&y0+3.05>B.y+.12)return c;
  float o=rc(q,wc,wh+vec2(.15,.13),a),w=rc(q,wc,wh,a);if(back)o*=.6;gBp*=1.-o;c=mix(c,ds*1.04,o);c=mix(c,ds*1.12,rc(q,wc+vec2(0.,wh.y+.21),vec2(wh.x+.22,.11),a)*(back?.5:1.));
  if(front&&!pr&&fl>.5&&fl<1.5&&fract(sd*43.)<.45){float h=wc.y+wh.y+.33+.36*(1.-abs(q.x)/.86);float t=smoothstep(h+a.y,h-a.y,q.y)*step(wc.y+wh.y+.30,q.y)*step(abs(q.x),.86);c=mix(c,ds*1.1,t);float t2=smoothstep(h-.10+a.y,h-.10-a.y,q.y)*step(wc.y+wh.y+.38,q.y)*step(abs(q.x),.62);c*=1.-.28*t2;}
  c=mix(c,ds*1.15,rc(q,wc-vec2(0.,wh.y+.11),vec2(wh.x+.24,.075),a));c*=1.-.38*rc(q,wc-vec2(0.,wh.y+.25),vec2(wh.x+.20,.065),a);
  vec3 fr=fract(sd*23.)<.84?vec3(.90,.89,.85):vec3(.15,.23,.19);c=mix(c,fr*(.86+.14*grime),w);float gl=rc(q,wc,wh-.065,a);
  vec3 keep=gE;vec3 pn=pane(V,N,id,back?.32:.44,q.y/3.);vec3 lit=gE-keep;vec2 g=q-wc;float cs=step(.36,h21(vec2(id,sd*50.)));float cur=cs*smoothstep(wh.x*.50,wh.x*.62,abs(g.x)+.10*wh.x*(g.y/wh.y));float bl=step(h21(vec2(id*3.,sd*20.)),.35)*step(wh.y*(.15+.7*h21(vec2(id,sd*8.))),g.y);
  cur=max(cur,bl);pn=mix(pn,vec3(.70,.64,.55)*(.42+.38*(1.-uNight)),cur*.75);lit*=1.-.4*cur;pn*=1.-.45*smoothstep(wh.y-.28,wh.y,g.y)*(1.-uNight);
  float mu=rc(q,wc,vec2(wh.x,.036),a);if(fract(sd*37.)<.65)mu=max(mu,rc(q,wc,vec2(.018,wh.y),a));gl*=1.-mu*.95;c=mix(c,pn,gl);gE=keep+lit*gl;return c;}
#endif
#ifdef F_BRUT
vec3 brut(vec3 c,vec2 p,vec2 B,vec2 a,float sub,float sd,vec3 V,vec3 N){gT=1.;
  bool blank=sub>.875,cor=sub>.45&&sub<.6;
  if(sub<.05&&p.y<3.9){float un=max(1.,floor(B.x/7.2)),uw=B.x/un,ix=floor(p.x/uw);if(p.y<3.7)return shopfront(vec2(p.x-ix*uw,p.y),uw,fract(sd*3.1+ix*.377+.013),a,V,N);}
  vec2 u=p/vec2(2.6,1.65),e=abs(fract(u)-.5),s=a/vec2(2.6,1.65);float f=smoothstep(.5,.1,max(s.x,s.y));c*=.92+.13*h21(floor(u)+sd*40.);c*=.93+.13*vn(p*7.)*smoothstep(.3,.05,a.x)+.05*vn(p*.8+sd*20.);
  float st=vn(vec2(p.x*2.3+sd*50.,p.y*.11)),s2=vn(vec2(p.x*.7+sd*20.,p.y*.05+4.));c*=1.-.42*smoothstep(.42,.92,st)*(.35+.65*smoothstep(0.,B.y,p.y));c*=1.-.22*smoothstep(.5,.9,s2);c=mix(c,vec3(.27,.29,.22),.35*smoothstep(1.3,0.,p.y)*st);
  c*=1.-.45*f*max(smoothstep(.492-s.x,.496,e.x),smoothstep(.486-s.y,.492,e.y));if(blank)return c;
  if(cor){vec3 wt=vec3(.80,.79,.74)*(.88+.14*vn(vec2(p.x*1.8+sd*9.,p.y*.2)));c=mix(wt*(1.-.4*smoothstep(.485-s.x,.495,abs(fract(p.x/2.36)-.5))),c,.12);}
  float g=p.y<3.9?0.:1.,fl=floor((p.y-3.9)/3.3),bw=cor?1.18:1.3,ix=floor(p.x/bw);vec2 q=vec2(p.x-(ix+.5)*bw,g<.5?p.y:p.y-3.9-fl*3.3);if(g<.5&&!cor)return c;
  vec2 wc=cor?(g<.5?vec2(0.,1.75):vec2(0.,1.95)):vec2(0.,1.85),wh=vec2(bw*.5-.03,cor?(g<.5?1.55:.92):.78);float ok=step(p.y,B.y-.5)*(cor?1.:step(.45,p.x)*step(p.x,B.x-.45));
  if(!cor&&fract(sd*29.)<.5)c=mix(c,mix(vec3(.24,.38,.40),vec3(.52,.36,.16),step(.25,fract(sd*29.)))*(.85+.2*vn(p*2.)),rc(q,vec2(0.,.62),vec2(bw,.36),a)*ok*.85);
  c=mix(c,vec3(.10,.105,.11),rc(q,wc,vec2(bw,wh.y+.09),a)*ok);float w=rc(q,wc,wh,a)*ok;vec3 k=gE;vec3 pn=pane(V,N,floor(ix/2.)+fl*17.+sd*77.+g*3.+(cor?floor(vWP.x*.5+vWP.z*.37):0.),cor?.60:.34,.8);vec3 l=(gE-k)*vec3(1.,1.02,1.1)*(cor?.62:1.);
  float bl=step(h21(vec2(ix+fl*9.,sd*20.)),.5)*step(.9*h21(vec2(ix,fl+sd*8.)),(q.y-wc.y)/wh.y);if(!cor)pn=mix(pn,vec3(.62,.62,.58)*(.4+.4*(1.-uNight)),bl*.6);c=mix(c,pn,w);gE=k+l*w;
  if(cor)c=mix(c,vec3(.07,.07,.075),step(B.y-.55,p.y));return c;}
#endif
`;
const FACADE_COLOR=`{gE=vec3(0.);float st=floor(vA.z+.01),sub=fract(vA.z+.005),sd=floor(vA.w*8192.+.5)/8192.;vec2 p=vA.xy,a=fwidth(p)*.75+1e-4,B=vB;vec3 c=diffuseColor.rgb;vec3 V=normalize(cameraPosition-vWP),N=normalize(cross(dFdx(vWP),dFdy(vWP))+vec3(1e-9));
  float grime=.84+.16*vn(p*vec2(.35,.5)+sd*40.)+.1*vn(p*vec2(3.,.8)+sd*9.);
  vec2 sfP=p;float sfW=0.,sfS=0.;      /* a shopfront, to be put in once at the end: every place it's called from is another copy of it for the compiler */
  if(st<.5){}
#ifdef F_GEN
  else if(st>0.5&&st<2.5){   /* 1 house, 2 terrace with a shop underneath */
    bool shop=st>1.5&&sub<.3;float g0=shop?3.7:0.,fh=st>1.5?3.05:2.65;
    c=(fract(sd*7.31)<.55||st>1.5&&fract(sd*7.31)<.7)?brick(c,p,a):c*(.95+.1*vn(p*9.));if(gBp==0.)phM(c,p,1,1.);c*=grime;
    if(p.y>g0){float bays=max(1.,floor(B.x/(st>1.5?2.3:3.1)+.01)),bw=B.x/bays,ix=floor(p.x/bw),fl=floor((p.y-g0)/fh);vec2 q=vec2(p.x-(ix+.5)*bw,p.y-g0-fl*fh);
      bool front=sub<.3,side=sub>.6;bool door=st<1.5&&front&&fl<.5&&ix==floor(sd*bays*.999);
      vec2 wh=st>1.5?vec2(.48,.80):vec2(.78,.56);vec2 wc=vec2(0.,st>1.5?1.55:1.5);
      if(side)wh*=step(.5,h21(vec2(ix+sd*31.,fl)))*vec2(.75,.8);
      if(p.y<B.y-.35&&wh.x>.1){
        if(door){float d=rc(q,vec2(0.,1.06),vec2(.5,1.08),a),f=rc(q,vec2(0.,1.1),vec2(.62,1.2),a);gBp*=1.-f;vec3 dc=mix(vec3(.12,.13,.15),hue(fract(sd*17.))*.45+.08,.75);
          c=mix(c,vec3(.86),f);dc*=1.-.25*rc(q,vec2(0.,.6),vec2(.32,.36),a);c=mix(c,dc,d);float fan=rc(q,vec2(0.,1.92),vec2(.42,.16),a);c=mix(c,pane(V,N,sd*9.,.6,1.),fan);}
        else{float o=rc(q,wc,wh+.09,a),w=rc(q,wc,wh,a);gBp*=1.-o;vec3 fr=fract(sd*23.)<.8?vec3(.88,.88,.85):vec3(.2,.24,.27);
          c*=1.-.32*rc(q,wc+vec2(0.,-wh.y-.17),wh*vec2(1.12,0.)+vec2(0.,.05),a);c=mix(c,vec3(.72,.7,.65)*grime,rc(q,wc+vec2(0.,-wh.y-.12),vec2(wh.x+.14,.045),a));
          c=mix(c,fr*(.9+.1*grime),o);vec3 keep=gE;vec3 pn=pane(V,N,ix+fl*7.+sd*101.,st>1.5?.42:.46,q.y/fh);vec3 lit=gE-keep;float cur=step(.42,h21(vec2(ix,fl+sd*50.)))*max(rc(q,wc-vec2(wh.x*.75,0.),vec2(wh.x*.22,wh.y),a),rc(q,wc+vec2(wh.x*.75,0.),vec2(wh.x*.22,wh.y),a));
          pn=mix(pn,vec3(.62,.55,.48)*(.45+.4*(1.-uNight)),cur*.8);lit*=1.-.45*cur;
          float mu=max(rc(q,wc,vec2(.028,wh.y),a),rc(q,wc,vec2(wh.x,.028),a));w*=1.-mu*.95;c=mix(c,pn,w);gE=keep+lit*w;}}
      if(st>1.5&&fl>=0.)c=mix(c,vec3(.7,.68,.62)*grime,rc(vec2(0.,p.y),vec2(0.,g0),vec2(9.,.11),a));}
    else if(shop){gBp=0.;sfP=p;sfW=B.x;sfS=sd;}
  }
  else if(st<3.5&&st>2.5){   /* offices: concrete or stone with ribbon windows */
    float gh=4.4;c*=grime*(.96+.08*vn(p*6.));phM(c,p,8,1.);if(p.y<gh&&sub<.3){float un=max(1.,floor(B.x/7.2)),uw=B.x/un,ix=floor(p.x/uw);if(p.y<3.7){sfP=vec2(p.x-ix*uw,p.y);sfW=uw;sfS=fract(sd*3.1+ix*.377+.013);}else c=mix(c,vec3(.72,.69,.62)*grime,.7);}
    else{float bw=1.55,fh=3.4,ix=floor(p.x/bw),fl=floor((p.y-gh)/fh);vec2 q=vec2(p.x-(ix+.5)*bw,p.y-gh-fl*fh);float top=step(p.y,B.y-.9)*step(.3,p.x)*step(p.x,B.x-.3)*step(1.,p.y);
      float w=rc(q,vec2(0.,1.75),vec2(.64,.92),a)*top;vec3 k=gE;vec3 pn=pane(V,N,floor(ix/3.)+fl*17.+sd*77.,.34,.8);vec3 l=(gE-k)*vec3(.95,1.05,1.25);gE=k+l*w;c=mix(c,pn,w);c*=1.-.18*rc(q,vec2(0.,.42),vec2(.78,.3),a)*top;}
  }
  else if(st<4.5&&st>3.5){   /* glass towers */
    float bw=1.5,fh=3.6,ix=floor(p.x/bw),fl=floor(p.y/fh);vec2 q=vec2(p.x-(ix+.5)*bw,p.y-fl*fh);float w=rc(q,vec2(0.,1.95),vec2(.70,1.55),a);vec3 k=gE;
    float wob=.9+.2*h21(vec2(ix,fl+sd*30.));vec3 pn=pane(V,N,floor(ix/4.)+fl*23.+sd*55.,.30,.9);vec3 l=gE-k;pn=mix(pn,c*.7,.45)*wob+uSky*.22*(1.-uNight);gE=k+l*w*vec3(.95,1.,1.15);c=mix(c*.55,pn,w);
    if(fl<.5){vec3 r=vec3(1.,.88,.66)*(.5+.5*vn(p*.5));c=mix(c,r*.35,w);gE+=r*w*mix(.05,.7,uNight);}}
  else if(st<5.5&&st>4.5){   /* sheds */
    float f=smoothstep(.2,.06,a.x);c*=grime*(1.+.12*sin(p.x*6.2832/.32)*f);phM(c,p,10,1.);c=mix(c,hue(fract(sd*3.7))*.5+.12,step(B.y-1.3,p.y)*.85);c*=1.-.35*step(p.y,.5);
    if(sub<.3){float n=max(1.,floor(B.x/8.)),bw=B.x/n,q=p.x-(floor(p.x/bw)+.5)*bw,ix=floor(p.x/bw);float d=rc(vec2(q,p.y),vec2(0.,2.25),vec2(1.9,2.25),a);vec3 dc=mix(vec3(.62,.64,.66),hue(fract(sd*3.7))*.4+.2,.4)*(1.+.12*sin(p.y*20.)*smoothstep(.12,.03,a.y));
      if(h21(vec2(ix,sd*30.))<.3){dc=vec3(1.,.86,.6)*.3*(.6+.4*vn(p*2.));gE+=vec3(1.,.82,.5)*d*uNight*.6;}c=mix(c,vec3(.85,.72,.15),rc(vec2(q,p.y),vec2(0.,2.35),vec2(2.05,2.4),a));c=mix(c,dc,d);
      float lamp=rc(vec2(q,p.y),vec2(0.,5.3),vec2(.35,.12),a);gE+=vec3(1.,.85,.6)*lamp*uNight*1.5+vec3(1.,.8,.5)*c*uNight*exp(-length((vec2(q,p.y)-vec2(0.,4.6))*vec2(.6,.5)))*.6;}}
  else if(st<6.5&&st>5.5){   /* tiled roofs: p.y runs up the slope */
    vec2 q=vec2(p.x/.3,p.y/.26);q.x+=.5*mod(floor(q.y),2.);float f=smoothstep(.7,.15,max(a.x/.3,a.y/.26));c*=.82+.2*vn(p*.7+sd*30.)+f*((h21(floor(q))-.5)*.22-.30*smoothstep(.2,.0,fract(q.y)));c=mix(c,vec3(.34,.38,.2),smoothstep(.62,.85,vn(p*1.3+sd*11.))*.45);}
  else if(st<7.5&&st>6.5)c=brick(c,p,a)*grime;
  else if(st<8.5&&st>7.5)c*=.8+.25*vn(p*.9)+.1*h21(floor(p*9.))*smoothstep(.1,.02,a.x);
  else if(st<10.5&&st>9.5){   /* chalets: rough stone or whitewash below, timber above */
    float fl=p.y<2.75?0.:1.+floor((p.y-2.75)/2.55),y0=fl<.5?0.:2.75+(fl-1.)*2.55;vec3 stn=fract(sd*5.3)<.55?vec3(.66,.64,.59)*(.9+.14*vn(p*7.)):vec3(.40,.385,.36)*(.75+.5*h21(floor(vec2(p.x/.62+.5*mod(floor(p.y/.31),2.),p.y/.31))));
    float row=floor(p.y/.21),ed=abs(fract(p.y/.21)-.5),af=smoothstep(.6,.12,a.y/.21);vec3 tm=c*(.80+.38*h21(vec2(row,sd*40.)))*(.88+.24*vn(vec2(p.x*.9,row*3.1)))*(1.-.42*af*smoothstep(.40,.5,ed));c=fl<.5?stn*grime:tm;
    if(sub<.8){float bays=max(2.,floor(B.x/2.7+.01)),bw=B.x/bays,ix=floor(p.x/bw);vec2 q=vec2(p.x-(ix+.5)*bw,p.y-y0);bool front=sub<.3;bool door=front&&(fl<.5?ix==floor(bays*.5):fl<1.5&&ix==floor(sd*bays*.999));
      vec3 sh=fract(sd*7.7)<.4?vec3(.42,.10,.10):fract(sd*7.7)<.7?vec3(.13,.28,.20):vec3(.16,.24,.38);
      float on=step(sub<.3?0.:.45,h21(vec2(ix+sd*31.,fl+3.)));
      if(door){float o=rc(q,vec2(0.,1.06),vec2(.62,1.12),a),w=rc(q,vec2(0.,1.45),vec2(.34,.45),a);c=mix(c,vec3(.24,.15,.09)*(1.+.3*step(.5,fract(q.x/.17))),o);vec3 k=gE;vec3 pn=pane(V,N,sd*9.+fl,.75,1.);vec3 l=gE-k;gE=k+l*w;c=mix(c,pn,w);}
      else{vec2 wc=vec2(0.,1.45),wh=vec2(.52,.58);float o=rc(q,wc,wh+.08,a)*on,w=rc(q,wc,wh,a)*on,s=(rc(q,wc+vec2(wh.x+.34,0.),vec2(.24,wh.y+.05),a)+rc(q,wc-vec2(wh.x+.34,0.),vec2(.24,wh.y+.05),a))*on;
        c=mix(c,sh*(.85+.3*step(.5,fract(q.y/.16))*smoothstep(.1,.03,a.y)),s);c=mix(c,vec3(.80,.77,.70),o);vec3 k=gE;vec3 pn=pane(V,N,ix+fl*7.+sd*101.,.66,q.y/2.6);vec3 l=(gE-k)*vec3(1.12,.98,.72);float mu=max(rc(q,wc,vec2(.03,wh.y),a),rc(q,wc,vec2(wh.x,.03),a));w*=1.-mu*.9;c=mix(c,pn,w);gE=k+l*w*1.15;
        /* window boxes, and snow along the sill */
        c=mix(c,vec3(.74,.78,.85),rc(q,wc-vec2(0.,wh.y+.10),vec2(wh.x+.10,.05),a)*on);}}
    c=mix(c,vec3(.23,.15,.09),fl>.5?rc(vec2(0.,p.y),vec2(0.,2.75),vec2(9.,.12),a):0.);}
  else if(st<11.5&&st>10.5){if(sub<.5){   /* balcony boards, and the ends of stacked logs */
      float k=floor(p.x/.24);c*=(.78+.42*h21(vec2(k,sd*9.)))*(1.-.8*smoothstep(.40,.46,abs(fract(p.x/.24)-.5))*smoothstep(.2,.05,a.x));}
    else{vec2 q=vec2(p.x/.25,p.y/.22);q.x+=.5*mod(floor(q.y),2.);float r=length(fract(q)-.5);c*=(.75+.5*h21(floor(q)+sd*20.))*(1.-.75*smoothstep(.38,.48,r)*smoothstep(.3,.05,a.x));}}
  else if(st<9.5&&st>8.5){   /* retail park: glass front, big sign */
    float w=rc(vec2(mod(p.x,2.4)-1.2,p.y),vec2(0.,1.7),vec2(1.12,1.55),a)*step(B.x*.2,p.x)*step(p.x,B.x*.8);vec3 r=vec3(.95,.97,1.)*(.5+.5*h21(floor(p*1.3)));c*=grime;c=mix(c,mix(r*.3,uSky*.7,.3),w);gE+=r*w*mix(.1,.8,uNight);
    float k=floor(sd*31.99);vec2 tuv=vec2((p.x-B.x*.5)/15.+.5,(p.y-4.3)/1.9);float tx=(tuv.x>0.&&tuv.x<1.&&tuv.y>0.&&tuv.y<1.)?texture2D(uNames,vec2(tuv.x,1.-(k+1.-tuv.y)/32.)).r:0.;vec3 bg=hue(fract(sd*13.))*.5+.05;float s=rc(p,vec2(B.x*.5,5.25),vec2(8.2,1.15),a);c=mix(c,mix(bg,vec3(1.),tx),s);gE+=mix(bg*.35,vec3(1.),tx)*s*uNight*.7;}
  /* Grubenau (js/grubenau.js). 12: a small window in a frame of the colour it's given, half a curtain, a lamp behind it. 13: dark rubble, whatever its height */
  else if(st<12.5&&st>11.5){vec2 h=B*.5;float w=rc(p,h,h-.055,a);float mu=max(rc(p,h,vec2(.02,h.y),a),h.y>.7?max(rc(p,vec2(h.x,B.y*.33),vec2(h.x,.018),a),rc(p,vec2(h.x,B.y*.67),vec2(h.x,.018),a)):rc(p,h,vec2(h.x,.018),a));c*=grime;
    vec3 k=gE;vec3 pn=sd>.98?pane(V,N,3.,2.,p.y/B.y):pane(V,N,sd*977.+floor(vA.w*51.),.70,p.y/B.y);vec3 l=(gE-k)*vec3(1.15,.95,.66);if(sd<.97&&fract(sd*61.)<.6){float cu=smoothstep(h.x*.55,h.x*.62,abs(p.x-h.x));pn=mix(pn,vec3(.62,.52,.42)*(.4+.4*(1.-uNight)),cu*.75);l*=1.-.4*cu;}w*=1.-mu*.95;c=mix(c,pn,w);gE=k+l*w*1.2;}
#endif
#ifdef F_BRUT
  else if(st>15.5)c=brut(c,p,B,a,sub,sd,V,N);
#endif
  else if(st>14.5){if(sub>.3)c=mix(c,vec3(.90,.87,.78),step(.5,fract(p.x/.9)))*(.9+.1*vn(p*4.));   /* awnings; slates */
    else{vec2 q=vec2(p.x/.27,p.y/.20);q.x+=.5*mod(floor(q.y),2.);float f=smoothstep(.8,.15,max(a.x/.27,a.y/.20)),r=h21(floor(q)+sd*70.);c*=.80+.22*vn(p*vec2(.5,.35)+sd*30.)+f*((r-.5)*.30-.34*smoothstep(.22,.0,fract(q.y))-.16*smoothstep(.45,.5,abs(fract(q.x)-.5)));c+=f*(h21(floor(q)+5.)-.5)*vec3(.03,.0,.05);
      c=mix(c,vec3(.25,.29,.17),smoothstep(.66,.9,vn(p*.9+sd*11.))*.35);c=mix(c,uSky*.55,uRain*.22);}}
#ifdef F_VIC
  else if(st>13.5)c=vicFace(c,p,B,a,sub,sd,V,N,grime);
#endif
  else if(st>12.5){vec2 q=vec2(p.x/.62,p.y/.31);q.x+=.5*mod(floor(q.y),2.)+h21(vec2(floor(q.y),sd*9.))*.35;float f=smoothstep(.8,.15,max(a.x/.62,a.y/.31));vec2 e=abs(fract(q)-.5);float r=h21(floor(q)+3.);c*=mix(1.,.72+.56*r,f)*(.86+.22*vn(p*3.1+sd*17.))*(.84+.26*vn(p*.42+sd*5.));c*=1.-.38*f*max(smoothstep(.45,.49,e.x),smoothstep(.40,.48,e.y));
    /* damp near the ground */c*=.80+.20*smoothstep(0.,1.1,p.y);}
#ifdef F_GEN
  if(sfW>0.)c=shopfront(sfP,sfW,sfS,a,V,N);
#endif
  /* street light washing up the lowest few metres after dark */
  if(st<5.5||st>6.5&&st<7.5||st>9.5&&!(st>13.5&&(sub>.45&&sub<.55&&st<14.5||st>14.5&&st<15.5&&sub<.3)))gE+=c*vec3(1.,.74,.44)*uNight*.34*smoothstep(7.5,1.,p.y);
  diffuseColor.rgb=c*(1.-uRain*.16);}`;
/* two and a half kilometres off and more: the colour of it, and a grid of windows for the eye to make a town out of */
const FACADE_FAR=`{gE=vec3(0.);float st=floor(vA.z+.01),sub=fract(vA.z+.005),sd=floor(vA.w*8192.+.5)/8192.;vec2 p=vA.xy,a=fwidth(p)*.75+1e-4,B=vB;vec3 c=diffuseColor.rgb*(.90+.10*vn(p*.4+sd*40.));
  if(sub<.85&&!(st>5.5&&st<8.5||st>14.5&&st<15.5||st>10.5&&st<13.5)&&p.y<B.y-.3){vec2 g=st>2.5&&st<4.5?vec2(1.6,3.5):vec2(2.7,3.1),q=fract(p/g)-.5,h=st>2.5&&st<4.5?vec2(.42,.30):vec2(.20,.28),e=a/g,m=smoothstep(h+e,h-e,abs(q));float w=mix(m.x*m.y,4.*h.x*h.y,smoothstep(.25,1.,max(e.x,e.y)));
    vec3 gl=mix(vec3(.10,.13,.16),uSky*.8,.45)*(1.-.55*uNight);c=mix(c,gl,w*.85);gE=vec3(1.,.78,.48)*uNight*w*mix(step(h21(floor(p/g)+sd*99.),.42)*.75,.30,smoothstep(.25,1.,max(e.x,e.y)));}
  gE+=c*vec3(1.,.74,.44)*uNight*.34*smoothstep(7.5,1.,p.y)*(st>5.5&&st<6.5?0.:1.);diffuseColor.rgb=c*(1.-uRain*.16);}`;
function facadeMat(far,defs){return worldFX(new THREE.MeshPhongMaterial({vertexColors:true,specular:0,shininess:1}),{key:'facade'+(far?'F':''),defs,uniforms:{uNames:{value:fasciaT},uSky:skyU.hor},
  vert:'attribute vec4 fA;attribute vec2 fB;'+(far?'attribute vec2 fC;':'')+'varying vec4 vA;varying vec2 vB;',
  vertMain:'vA=fA;vB=fB;'+(far?'if(distance(fC,cameraPosition.xz)<2590.)transformed=vec3(0.,-9999.,0.);':''),
  photo:'own',frag:far?'varying vec4 vA;varying vec2 vB;uniform vec3 uSky;vec3 gE;':FACADE_FRAG,color:far?FACADE_FAR:FACADE_COLOR,emissive:'totalEmissiveRadiance+=gE;',thaw:true,beam:!far});}
/* Three shaders and not one, each with only the kinds it has walls of (it took Windows twice as long as all of them put together): the ordinary ones, Aldbury's stone and Aldbury's concrete.
   A mesh is made with blockMat, and gets the right one on its way into the scene, from the numbers on its corners (LANDMAT, js/am/terrain.js) */
const blockMat=facadeMat(false,'#define F_GEN\n'),blockFarMat=facadeMat(true,'#define F_GEN\n');
for(const[m,far]of[[blockMat,false],[blockFarMat,true]]){const M=new Map([['#define F_GEN\n',m]]);LANDMAT.of.set(m,o=>{if(far||o.userData.facd)return m;const A=o.geometry.attributes.fA;if(!A)return m;o.userData.facd=true;let g=false,v=false,b=false;for(let i=0;i<A.count;i++){const s=A.getZ(i)+.01;if(s<12.5)g=true;else if(s>=16)b=true;else if(s>=14&&s<15)v=true;}
  const d=(b?'#define F_BRUT\n':'')+(g||!b&&!v?'#define F_GEN\n':'')+(v?'#define F_VIC\n':'');let q=M.get(d);if(!q)M.set(d,q=facadeMat(far,d));return q;});}

/* ---- shapes ---- */
const WALLS={house:[0x9c5a42,0xa8674a,0x8d5040,0xb27a58,0xd9cfb8,0xe2dccb,0xc9bfa4,0xb8ab90],terrace:[0x97543e,0x8a4a3a,0xa5694c,0xb98560,0xcabda0,0xd8c9a6,0xa9c0c4,0xd7b0a0,0xc4c9a8,0xe3dcc8],office:[0xb9b2a4,0xa39c90,0xc6bfae,0x8f8d8a,0xa8836a],glass:[0x5f8296,0x4f6f7c,0x6f8a86,0x7b8794],shed:[0x9aa5ad,0x7f8d96,0xb6b5ab,0x6f8a80,0x8c7f78],roof:[0x7a4a38,0x8a5540,0x5a5a60,0x4d5058,0x6a4a40]};
const _p=(r,a)=>a[Math.floor(r()*a.length)];
/* a wall from (x0,z0) to (x1,z1), base y0, height h; outside is to the left when walking along it backwards */
function wallQ(b,x0,z0,x1,z1,y0,h,col,style,seed,W){const L=W||Math.hypot(x1-x0,z1-z0),fb=[L,h+Math.max(0,y0)];
  b.quad([x0,y0,z0],[x1,y0,z1],[x1,y0+h,z1],[x0,y0+h,z0],col,[[0,Math.max(0,y0),style,seed],[L,Math.max(0,y0),style,seed],[L,y0+h,style,seed],[0,y0+h,style,seed]],fb);}
function boxB(b,x0,z0,x1,z1,y0,h,col,sF,sB,sS,seed){wallQ(b,x0,z1,x1,z1,y0,h,col,sF,seed);wallQ(b,x1,z0,x0,z0,y0,h,col,sB,seed);wallQ(b,x1,z1,x1,z0,y0,h,col,sS,seed);wallQ(b,x0,z0,x0,z1,y0,h,col,sS,seed);}
function flatTop(b,x0,z0,x1,z1,y,col){b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],col,[[x0,z1,8,0],[x1,z1,8,0],[x1,z0,8,0],[x0,z0,8,0]],[9,9]);}
/* pitched roof, ridge along x, with overhang, and the gable triangles under it */
function gable(b,x0,z0,x1,z1,y,rise,col,wall,seed,wst,over){const o=over===undefined?.35:over,zm=(z0+z1)/2,hw=(z1-z0)/2+o,sl=Math.hypot(hw,rise*(hw/((z1-z0)/2))),dy=rise*o/((z1-z0)/2),X0=x0-o*.6,X1=x1+o*.6,L=X1-X0;
  const f=[[0,0,6,seed],[L,0,6,seed],[L,sl,6,seed],[0,sl,6,seed]];
  b.quad([X0,y-dy,z1+o],[X1,y-dy,z1+o],[X1,y+rise,zm],[X0,y+rise,zm],col,f);b.quad([X1,y-dy,z0-o],[X0,y-dy,z0-o],[X0,y+rise,zm],[X1,y+rise,zm],col,f);
  const d=z1-z0,A=(u,v)=>[u,v,wst||7,seed];
  b.tri([x1,y,z1],[x1,y,z0],[x1,y+rise,zm],wall,[A(0,y),A(d,y),A(d/2,y+rise)],[d,99]);b.tri([x0,y,z0],[x0,y,z1],[x0,y+rise,zm],wall,[A(0,y),A(d,y),A(d/2,y+rise)],[d,99]);
  /* white boards along the eaves */
  b.quad([X0,y-dy-.16,z1+o],[X1,y-dy-.16,z1+o],[X1,y-dy+.02,z1+o],[X0,y-dy+.02,z1+o],0xd9d6cc);b.quad([X0,y-dy-.16,z1],[X1,y-dy-.16,z1],[X1,y-dy-.16,z1+o],[X0,y-dy-.16,z1+o],0xbdbab0);}
function chimney(b,x,z,y,h,col){b.box(x-.42,y,z-.3,x+.42,y+h,z+.3,col);b.box(x-.48,y+h,z-.36,x+.48,y+h+.14,z+.36,0x9a8a78);for(const s of[-.2,.2])b.box(x+s-.1,y+h+.14,z-.1,x+s+.1,y+h+.5,z+.1,0xb06a48);}

/* does a part of a building, in its own metres, keep off every road and pavement? And off the house next door */
function partFits(B,x0,z0,x1,z1){const c=Math.cos(B.rot),s=Math.sin(B.rot),nx=Math.ceil((x1-x0)/1.2),nz=Math.ceil((z1-z0)/1.2);
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){if(i&&i<nx&&j&&j<nz)continue;const u=lerp(x0,x1,nx?i/nx:0),v=lerp(z0,z1,nz?j/nz:0),x=B.x+u*c+v*s,z=B.z-u*s+v*c;if(kerbHit(x,z,B.y))return false;
    for(const o of bldTiles().get(tileKey(x,z))||[]){if(o===B||Math.abs(o.x-x)>28||Math.abs(o.z-z)>28)continue;const C=Math.cos(o.rot),S=Math.sin(o.rot),dx=x-o.x,dz=z-o.z;if(Math.abs(dx*C-dz*S)<o.w/2+.1&&Math.abs(dx*S+dz*C)<o.d/2+.1)return false;}}
  return true;}
/* ...and solid, the first time it's put up */
/* a garden's front wall or hedge stops a bike, from when the house is first drawn. i: 0 the left half, 1 the right */
function gardenSolid(B,i,x0,x1,z,hd,h){const k='gs'+i;if(B[k])return;B[k]=true;const c=Math.cos(B.rot),s=Math.sin(B.rot),u=(x0+x1)/2;addRect(B.x+u*c+z*s,B.z-u*s+z*c,(x1-x0)/2,hd,B.rot,B.y-2.5,B.y+h);}
function partSolid(B,x0,z0,x1,z1){if(B.solid)return;B.solid=true;const c=Math.cos(B.rot),s=Math.sin(B.rot),u=(x0+x1)/2,v=(z0+z1)/2;addRect(B.x+u*c+v*s,B.z-u*s+v*c,(x1-x0)/2,(z1-z0)/2,B.rot);}

const MAKE={
  house(b,B,r,far){const w=B.w/2,d=B.d/2,eave=5.1,f=B.fd||1.2,seed=r(),wall=new THREE.Color(_p(r,WALLS.house)),roof=new THREE.Color(_p(r,WALLS.roof)),rise=B.d*.36+r()*.5;
    boxB(b,-w,-d,w,d,0,eave,wall,1,1.4,1.7,seed);gable(b,-w,-d,w,d,eave,rise,roof,wall,seed);if(far)return;
    b.box(-w-.05,-f,-d-.05,w+.05,.12,d+.05,0x7a766c);      /* the plinth, down into the ground */
    chimney(b,(r()<.5?-1:1)*(w-.9),0,eave+rise-.5,1.3,wall);if(r()<.5)chimney(b,0,-.4,eave+rise-.6,1.2,wall);
    /* porch over the front door */
    {const n=Math.max(2,Math.floor(B.w/3.1)),bw=B.w/n,x=-w+(Math.floor(seed*n*.999)+.5)*bw;b.box(x-.95,2.45,d,x+.95,2.6,d+1,0xd9d6cc,true);for(const s of[-.8,.8])b.box(x+s-.05,0,d+.85,x+s+.05,2.45,d+.95,0xe6e3da);b.box(x-.8,-f,d,x+.8,.14,d+.9,0x8a8880);b.box(x-.6,-f,d+.9,x+.6,-.06,d+1.25,0x9a978e);}
    /* bay window or a lean-to garage */
    if(r()<.45){const x=(r()<.5?-1:1)*(w-1.9);b.box(x-1.05,-f,d,x+1.05,.75,d+.75,wall);b.box(x-1,.75,d,x+1,2.15,d+.7,0x2a3440);for(const s of[-1,-.33,.33,1])b.box(x+s-.05,.75,d+.66,x+s+.05,2.15,d+.74,0xe6e3da);b.box(x-1.15,2.15,d,x+1.15,2.35,d+.85,roof);}
    else if(r()<.5){/* on whichever side there's room for it: not over the pavement of a side street */const s0=r()<.5?-1:1,s=[s0,-s0].find(s=>partFits(B,s>0?w+.1:-w-3.1,-d+.9,s>0?w+3.1:-w-.1,d+.2)),x0=s>0?w:-w-2.9,x1=x0+2.9;if(s){partSolid(B,x0,-d+1,x1,d-1.2);b.box(x0,-f,-d+1,x1,2.6,d-1.2,wall);b.box(x0-.1,2.6,-d+.9,x1+.1,2.75,d-1.1,0x5a5a60);b.box(x0+.3,0,d-1.22,x1-.3,2.2,d-1.15,0xd8d8d2);}}
    /* garden wall or hedge out front, gap for the path */
    {const z=d+3.1,y=.75,c=r();for(let[x0,x1]of[[-w-1,-.8],[.8,w+1]]){/* as far as the side street, if there is one */if(x0<0)while(x0<-1.6&&!partFits(B,x0,z-.4,Math.min(x0+1.2,x1),z+.4))x0+=.3;else while(x1>1.6&&!partFits(B,Math.max(x1-1.2,x0),z-.4,x1,z+.4))x1-=.3;if(x1-x0<=.82){if(c>=.55&&c<.85)r();continue;}if(c<.85)gardenSolid(B,x0<0?0:1,x0,x1,z,c<.55?.12:.34,c<.55?1.0:1.35);if(c<.55)b.box(x0,-f-.3,z-.12,x1,y,z+.12,wall);else if(c<.85)b.box(x0,-f-.3,z-.4,x1,y+.35,z+.4,_gc.set(0x4c6a32).multiplyScalar(.8+r()*.3));}}
  },
  /* Norvale's chalets: stone below, dark timber above, a balcony or two, and a broad low roof under a foot of snow. The gable faces the road */
  chalet(b,B,r,far){const w=B.w/2,d=B.d/2,seed=r(),fl=B.h>13?4:B.h>9.8?3:2,H=2.75+(fl-1)*2.55,tim=new THREE.Color(_p(r,[0x5a3a26,0x6b4529,0x4a3020,0x7a5230,0x553523])),sn=new THREE.Color(.70,.745,.82),beam=0x3c2718,f=B.fd||1.5,rise=w*.42,ov=1.15,of=1.75,yR=H+rise;
    boxB(b,-w,-d,w,d,0,H,tim,10,10.4,10.7,seed);b.box(-w-.06,-f,-d-.06,w+.06,.1,d+.06,0x77726a);
    for(const s of[1,-1]){const z=s*d,A=(u,v)=>[u,v,10.9,seed];s>0?b.tri([-w,H,z],[w,H,z],[0,yR,z],tim,[A(0,H),A(2*w,H),A(w,yR)],[2*w,99]):b.tri([w,H,z],[-w,H,z],[0,yR,z],tim,[A(0,H),A(2*w,H),A(w,yR)],[2*w,99]);}
    /* the roof: boards underneath, snow on top, rounded off a little at the eaves */
    const X=w+ov,yE=H-rise*ov/w,z0=-d-1,z1=d+of,T=.42,sf=[[0,0,8,seed],[X,0,8,seed],[X,B.d,8,seed],[0,B.d,8,seed]];
    for(const s of[-1,1]){const q=(a,c,e,g,col,fa)=>s>0?b.quad(a,c,e,g,col,fa):b.quad(c,a,g,e,col,fa);
      q([s*X,yE,z1],[s*X,yE,z0],[0,yR+.02,z0],[0,yR+.02,z1],beam);b.quad(...(s>0?[[0,yR-.12,z1],[0,yR-.12,z0],[X,yE-.14,z0],[X,yE-.14,z1]]:[[0,yR-.12,z0],[0,yR-.12,z1],[-X,yE-.14,z1],[-X,yE-.14,z0]]),beam);
      q([s*(X-.25),yE+T,z1-.12],[s*(X-.25),yE+T,z0+.12],[0,yR+T+.06,z0+.12],[0,yR+T+.06,z1-.12],sn,sf);q([s*(X+.02),yE+.03,z1],[s*(X+.02),yE+.03,z0],[s*(X-.25),yE+T,z0+.12],[s*(X-.25),yE+T,z1-.12],sn);
      for(const[z,k]of[[z1,1],[z0,-1]]){const a=[s*X,yE-.14,z],c=[0,yR-.12,z],e=[0,yR+.05,z],g=[s*X,yE+.05,z],zz=z-k*.1,h1=[s*(X-.2),yE+T,zz],h2=[0,yR+T+.06,zz];s*k>0?(b.quad(a,g,e,c,0x6e4a2c),b.quad(g,h1,h2,e,sn)):(b.quad(g,a,c,e,0x6e4a2c),b.quad(h1,g,e,h2,sn));}}
    if(far)return;
    /* balconies along the front, with a rail of flat boards, and posts down to the ground */
    for(let k=1;k<fl;k++){const y=2.75+(k-1)*2.55,x0=-w+.25,x1=w-.25;b.box(x0,y-.12,d,x1,y+.02,d+1.15,beam,true);b.box(x0,y+.92,d+1.06,x1,y+1.02,d+1.18,beam,true);for(const[z,a,c]of[[d+1.13,x0,x1],[d+1.09,x1,x0]])wallQ(b,a,z,c,z,y+.06,.84,0x74502f,11,seed);
      for(const x of[x0,x1])b.box(x-.03,y+.02,d,x+.03,y+1,d+1.1,beam);b.box(x0,y+1.02,d+1.05,x1,y+1.1,d+1.19,sn);}
    for(const x of[-w+.3,w-.3])b.box(x-.09,-f,d+.98,x+.09,H+rise*.3/w-.1,d+1.16,beam);
    b.box(-.75,-f,d,.75,.08,d+1.5,0x8a857b);chimney(b,(seed<.5?-1:1)*w*.45,-d*.3,H+rise*.42,1.9,0x857f75);
    /* a woodpile down one side */
    {const s=seed<.6?-1:1,z=-d*.4,X0=s*(w+.35);boxB(b,X0-.3,z-.15,X0+.3,z+1.95,0,1.16,0x93704c,11.7,11.7,11.7,seed);b.box(s*(w+.35)-.36,1.15,z-.25,s*(w+.35)+.36,1.36,z+2.1,sn);}},
  low(b,B,r,far){   /* a stretch of terrace, two to four storeys, shops below */
    const n=far?1:Math.max(2,Math.round(B.w/7)),uw=B.w/n,d=B.d/2,st0=B.h>18?3:B.h>13?2:1.6,shops=!B.res;let x=-B.w/2;
    for(let k=0;k<n;k++,x+=uw){const seed=r(),fl=Math.max(1,Math.round(st0+(r()-.35)*1.1)),H=3.7+fl*3.05+.35,wall=new THREE.Color(_p(r,WALLS.terrace)),roof=new THREE.Color(_p(r,WALLS.roof)),st=2;
      boxB(b,x,-d,x+uw,d,0,H,wall,2,2.4,7,seed);
      b.box(x,-(B.fd||1.5),-d,x+uw,0,d,0x6a6760);
      const par=r()<.3;
      if(par){b.quad([x,H,d],[x+uw,H,d],[x+uw,H,-d],[x,H,-d],0x6a6862,[[0,0,8,0],[uw,0,8,0],[uw,B.d,8,0],[0,B.d,8,0]]);if(!far){b.box(x,H,d-.25,x+uw,H+.7,d+.12,wall);b.box(x,H+.7,d-.3,x+uw,H+.82,d+.2,0xc9c2b2);}}
      else{gable(b,x,-d,x+uw,d,H,B.d*.3,roof,wall,seed,7,.25);if(!far&&r()<.4){const zx=x+uw/2,y=H+1;b.box(zx-.8,y-.6,d-2.9,zx+.8,y+1.1,d-1.1,0xd9d6cc);b.box(zx-.6,y-.1,d-1.12,zx+.6,y+.9,d-1.06,0x2a3440);b.box(zx-.95,y+1.1,d-3,zx+.95,y+1.24,d-.9,roof);}
        if(!far&&(k%2===0))chimney(b,x+.5,0,H+B.d*.3-.4,1.3,wall);}
      if(far)continue;
      /* a striped awning over some of the shops, and hanging signs */
      if(r()<.42){const c=_p(r,[0x8a2f2a,0x2f5a48,0x2c4668,0xb8812e,0x5a3a5a]),z=d,m=Math.max(6,Math.round(uw/.55));for(let q=0;q<m;q++){const a=x+.35+(uw-.7)*q/m,e=x+.35+(uw-.7)*(q+1)/m,C=q%2?0xe8e2d2:c;b.quad([a,2.35,z+1.35],[e,2.35,z+1.35],[e,2.85,z+.05],[a,2.85,z+.05],C);b.quad([a,2.15,z+1.35],[e,2.15,z+1.35],[e,2.35,z+1.35],[a,2.35,z+1.35],C);b.quad([e,2.33,z+1.33],[a,2.33,z+1.33],[a,2.83,z+.05],[e,2.83,z+.05],0x3a3a3a);}}
      else if(r()<.4){const X=x+uw-.4;b.box(X-.03,3.9,d,X+.03,3.96,d+1,0x222222);b.box(X-.04,3.1,d+.25,X+.04,3.85,d+.95,_p(r,[0x7a2a24,0x234a3a,0x24385a,0xc9a040]),true);}
    }},
  office(b,B,r,far){const w=B.w/2,d=B.d/2,seed=r(),wall=new THREE.Color(_p(r,WALLS.office)),H=4.4+Math.max(2,Math.round((B.h-5)/3.4))*3.4+.9;
    b.box(-w,-(B.fd||1.5),-d,w,0,d,0x6a6760);boxB(b,-w,-d,w,d,0,H,wall,3,3.4,3.4,seed);flatTop(b,-w,-d,w,d,H-.02,0x77746c);if(far)return;
    b.box(-w-.12,H-.35,-d-.12,w+.12,H+.25,-d+.3,wall);b.box(-w-.12,H-.35,d-.3,w+.12,H+.25,d+.12,wall);b.box(-w-.12,H-.35,-d,-w+.3,H+.25,d,wall);b.box(w-.3,H-.35,-d,w+.12,H+.25,d,wall);
    if(r()<.6){const k=3+r()*2;boxB(b,-w+k,-d+k,w-k,d-k,H,3.4,wall,3.4,3.4,3.4,seed*.7);flatTop(b,-w+k,-d+k,w-k,d-k,H+3.4,0x77746c);}
    for(let k=0;k<3;k++){const x=(r()-.5)*w,z=(r()-.5)*d;b.box(x-1.2,H,z-.9,x+1.2,H+1.5,z+.9,0x9a9c9e);}},
  tower(b,B,r,far){const w=B.w/2,d=B.d/2,seed=r(),glass=r()<.6,col=new THREE.Color(_p(r,glass?WALLS.glass:WALLS.office)),st=glass?4:3.4,T=1+Math.floor(r()*3),H=B.h;
    b.box(-w,-(B.fd||1.5),-d,w,0,d,0x6a6760);boxB(b,-w,-d,w,d,0,9.2,_gc.set(0xb0a898).clone(),3,3.4,3.4,seed*.6);flatTop(b,-w,-d,w,d,9.2,0x77746c);
    let y=9.2,k=2.2;for(let t=0;t<T;t++){const h=(H-9.2)*(T===1?1:t===0?.55:.45/(T-1)),hh=Math.round(h/3.6)*3.6;boxB(b,-w+k,-d+k,w-k,d-k,y,hh,col,st,st,st,seed);y+=hh;flatTop(b,-w+k,-d+k,w-k,d-k,y,0x77746c);k+=2+r()*1.2;if(k>Math.min(w,d)-4)break;}
    if(far)return;const q=k-1.2;b.box(-w+q+1,y,-d+q+1,w-q-1,y+2.6,d-q-1,0x55585c);b.tube([0,y+2.6,0],[0,y+9,0],.14,.05,5,0x888a8c);AVLIGHTS.push([B,y+9]);},
  ind(b,B,r,far){const w=B.w/2,d=B.d/2,seed=r(),wall=new THREE.Color(_p(r,WALLS.shed)),H=Math.min(B.h*.75,10);b.box(-w,-(B.fd||1.5),-d,w,0,d,0x6a6760);
    boxB(b,-w,-d,w,d,0,H,wall,5,5.5,5.5,seed);const n=B.w>28?2:1,uw=B.w/n;for(let k=0;k<n;k++){const x=-w+k*uw;const m=x+uw/2,rise=1.7;   /* shallow gable, ridge front to back */
      for(const s of[-1,1]){const a=s<0?[[x,H,d],[m,H+rise,d],[m,H+rise,-d],[x,H,-d]]:[[m,H+rise,d],[x+uw,H,d],[x+uw,H,-d],[m,H+rise,-d]];b.quad(...a,0x8d9498,[[0,0,5.5,seed],[uw/2,0,5.5,seed],[uw/2,0,5.5,seed],[0,0,5.5,seed]],[99,99]);}
      b.tri([x,H,d],[x+uw,H,d],[m,H+rise,d],wall);b.tri([x+uw,H,-d],[x,H,-d],[m,H+rise,-d],wall);}
    if(far)return;let s=r()<.5?-1:1,D=0;/* the office on the front, as deep as there's room for before the pavement */for(const e of[s,-s]){if(D)break;for(const q of[3.2,2.6,2,1.5])if(partFits(B,e>0?w-7:-w,d+.3,e>0?w:-w+7,d+q)){D=q;s=e;break;}}if(D){partSolid(B,s>0?w-7:-w,d,s>0?w:-w+7,d+D);boxB(b,s>0?w-7:-w,d,s>0?w:-w+7,d+D,0,3.4,new THREE.Color(0xb8ab98),1,7,7,seed*.9);flatTop(b,s>0?w-7:-w,d,s>0?w:-w+7,d+D,3.4,0x66645e);}
    for(let k=0;k<2;k++){const x=(r()-.5)*w;b.tube([x,H,(r()-.5)*d],[x,H+3,(r()-.5)*.1],.35,.35,7,0xa9adb0);}},
  retail(b,B,r,far){const w=B.w/2,d=B.d/2,seed=r(),wall=new THREE.Color(_p(r,[0xb8b4aa,0xa8a49c,0x8f9aa0,0xc4b49c]));b.box(-w,-(B.fd||1.5),-d,w,0,d,0x6a6760);boxB(b,-w,-d,w,d,0,7,wall,9,5.5,5.5,seed);flatTop(b,-w,-d,w,d,7,0x77746c);
    if(!far){b.box(-w*.62,3.45,d,w*.62,3.75,d+2.4,0x4a4d52,true);for(const x of[-w*.6,-w*.2,w*.2,w*.6])b.box(x-.12,0,d+2,x+.12,3.45,d+2.24,0x4a4d52);}}
};
/* Aldbury's own, vic, villa, riverhotel and its concrete offices, are in js/am/aldhouses.js */
const AVLIGHTS=[];
const makerOf=B=>B.kind==='tall'?(B.h>40?'tower':'office'):MAKE[B.kind]?B.kind:'low';
function rngFor(B){let h=0;for(const ch of((B.x0??B.x).toFixed(1)+(B.z0??B.z).toFixed(1)))h=(h*31+ch.charCodeAt(0))>>>0;return mulberry(h);}
/* tile index for a world position (same tiles as the terrain) */
const tileKey=(x,z)=>Math.floor(x/500)+','+Math.floor(z/500);
let BLDT=null;
function bldTiles(){if(BLDT)return BLDT;BLDT=new Map();for(const b of BLDS){const k=tileKey(b.x,b.z);let l=BLDT.get(k);if(!l)BLDT.set(k,l=[]);l.push(b);}return BLDT;}
const BUILDING_HOOK={build(ti,tj){
  const l=bldTiles().get(ti+','+tj);if(!l)return null;const ox=ti*500,oz=tj*500,b=new GB(true);AVLIGHTS.length=0;
  for(const B of l){b.at(B.x-ox,B.y+.2,B.z-oz,B.rot);MAKE[makerOf(B)](b,B,rngFor(B),false);}if(!b.k)return null;
  const g=new THREE.Group();g.position.set(ox,0,oz);const m=new THREE.Mesh(b.build(),blockMat);m.castShadow=GFX.q>=2;m.receiveShadow=GFX.q>=2;m.userData.own=true;g.add(m);
  if(AVLIGHTS.length){const a=new GB();for(const[B,y]of AVLIGHTS){a.at(B.x-ox,B.y+y,B.z-oz,0);a.cbox(0,0,0,.5,.5,.5,0xffffff);}const q=new THREE.Mesh(a.build(),avMat);q.userData.own=true;g.add(q);}
  return g;}};
const avMat=new THREE.MeshBasicMaterial({color:0xff3322});
/* every building in the kingdom as a plain block, for skylines beyond the streamed tiles */
/* the far-off view of every building, in 2 km squares made as they come into sight (roadPiece in net.js) */
function buildSkyline(){const G=new Map();for(const B of BLDS){const k=Math.floor(B.x/2000)+','+Math.floor(B.z/2000);let l=G.get(k);if(!l)G.set(k,l=[]);l.push({x:B.x,z:B.z,B});}
  for(const l of G.values())roadPiece(l,0,l.length-1,40,()=>skylineBit(l),l[0].z<NV_Z?13500:8200);}
function skylineBit(l){const b=new GB(true);for(const{B}of l){b.ce=[(Math.floor(B.x/500)+.5)*500,(Math.floor(B.z/500)+.5)*500];b.at(B.x,B.y+.2,B.z,B.rot);const m=makerOf(B);
    if(m==='house'){const r=rngFor(B);r();b.box(-B.w/2,0,-B.d/2,B.w/2,5,B.d/2,_p(r,WALLS.house));const c=_p(r,WALLS.roof),w=B.w/2,d=B.d/2;b.quad([-w,5,d],[w,5,d],[w,8.2,0],[-w,8.2,0],c);b.quad([w,5,-d],[-w,5,-d],[-w,8.2,0],[w,8.2,0],c);}
    else MAKE[m](b,B,rngFor(B),true);}
  const m=new THREE.Mesh(b.build(),blockFarMat);return m;}

/* ---- odds and ends in the same style: tanks, containers, chimneys, planters ---- */
const BITS={
  /* a village church: white, with a tall shingled spire; the door is at +z */
  church(p,r){const W=0xe6e2d8,S=0xcfd8e6,D=0x54402f;p.box(-4.2,-3,-9,4.2,6,6,W);p.box(-4.35,-3,-9.15,4.35,.5,6.15,0x8a857b);for(const s of[-1,1]){const q=(a,b,c,d,k)=>s>0?p.quad(a,b,c,d,k):p.quad(b,a,d,c,k);q([s*5,5.6,6.6],[s*5,5.6,-9.6],[0,10.9,-9.6],[0,10.9,6.6],D);q([s*4.8,6.0,6.5],[s*4.8,6.0,-9.5],[0,11.3,-9.5],[0,11.3,6.5],S);
      for(const z of[-6.5,-3,.5])p.box(s*4.2-(s<0?.06:0),1.8,z-.45,s*4.2+(s>0?.06:0),4.4,z+.45,0x3a4a5c);}
    p.tri([-4.2,6,6],[4.2,6,6],[0,10.6,6],W);p.tri([4.2,6,-9],[-4.2,6,-9],[0,10.6,-9],W);
    p.box(-2.1,-3,5.4,2.1,13.5,9.6,W);p.box(-2.25,-3,5.25,2.25,.6,9.75,0x8a857b);for(const y of[6.4,12.9])p.box(-2.3,y,5.2,2.3,y+.3,9.8,0xb8b2a4);
    p.box(-.85,0,9.6,.85,2.6,9.68,0x5a3422);p.box(-.6,9.6,9.6,.6,11.7,9.66,0x2c3440);for(const s of[-1,1])p.box(s*2.1-(s<0?.06:0),9.6,6.9,s*2.1+(s>0?.06:0),11.7,8.1,0x2c3440);p.tube([0,8.4,9.55],[0,8.4,9.72],.8,.8,18,0xf4f0e2,true);p.box(-.04,8.4,9.72,.04,9,9.75,0x22242a);p.box(-.03,8.36,9.72,.42,8.44,9.75,0x22242a);
    p.tube([0,13.6,7.5],[0,15.6,7.5],3.1,1.75,8,0x4a3a30);p.tube([0,15.6,7.5],[0,25,7.5],1.75,.06,8,0x57432f);p.tube([0,24.8,7.5],[0,26.6,7.5],.05,.04,5,0xd8b04a);p.box(-.45,25.7,7.46,.45,25.8,7.54,0xd8b04a);p.tube([0,13.75,7.5],[0,14.7,7.5],3.12,2.42,8,S);},
  /* the old winding gear over Grubenau's shaft */
  minehead(p,r){const I=0x4a3a30;for(const s of[-1,1]){p.tube([s*2.2,-2,2.4],[s*1.1,14,0],.24,.18,5,I);p.tube([s*2.2,-2,-2.4],[s*1.1,14,0],.24,.18,5,I);p.tube([s*1.2,-2,9.5],[s*.9,13.6,.6],.22,.17,5,I);for(const y of[4,8,11.5]){const u=1-y/16;p.box(s*(1.1+1.1*u)-.1,y-.1,-2.1*u,s*(1.1+1.1*u)+.1,y+.1,2.1*u,I,true);}}
    for(const y of[4,8,11.5]){const u=1-y/16;for(const s of[-1,1])p.box(-(1.1+1.1*u),y-.1,s*2.1*u-.1,(1.1+1.1*u),y+.1,s*2.1*u+.1,I,true);}for(const s of[-.45,.45])p.tube([s-.07,14.6,0],[s+.07,14.6,0],1.7,1.7,20,0x33363c,true);p.box(-1.6,13.7,-1.4,1.6,13.95,1.4,I,true);p.box(-3.2,-2,-3,3.2,3.2,3,0x6b4529);p.quad([-3.6,3.2,3.4],[3.6,3.2,3.4],[3.6,5.2,0],[-3.6,5.2,0],0xcfd8e6);p.quad([3.6,3.2,-3.4],[-3.6,3.2,-3.4],[-3.6,5.2,0],[3.6,5.2,0],0xcfd8e6);
    p.box(4.5,-2,2,10.5,3.6,12,0x5f4630);p.quad([4.2,3.6,12.4],[7.5,5.8,12.4],[7.5,5.8,1.6],[4.2,3.6,1.6],0xcfd8e6);p.quad([7.5,5.8,12.4],[10.8,3.6,12.4],[10.8,3.6,1.6],[7.5,5.8,1.6],0xcfd8e6);p.tri([4.5,3.6,12],[10.5,3.6,12],[7.5,5.7,12],0x5f4630);},
  'detail-tank'(p,r){p.tube([0,0,0],[0,4.4,0],2,2,14,0xb9bdbd,true);p.tube([0,4.4,0],[0,5,0],2,.4,14,0xa9adad,true);p.box(1.9,0,-.25,2.1,5,.25,0x6a6e70);},
  'detail-tank-large'(p,r){p.tube([0,0,0],[0,6.5,0],3.4,3.4,18,0xd2d0c6,true);p.tube([0,6.5,0],[0,7.2,0],3.4,1,18,0xc0beb4,true);p.tube([0,5.2,0],[0,5.6,0],3.45,3.45,18,0x3f6a86);},
  'shipping-container-a'(p,r){cont(p,0,0,0,0xa84a32);if(r()<.5)cont(p,0,2.6,0,0x3a6a8a);},
  'shipping-container-b'(p,r){cont(p,0,0,0,0x3f6f5a);if(r()<.4)cont(p,.3,2.6,.2,0xc49a3a);},
  'chimney-large'(p,r){p.tube([0,0,0],[0,22,0],1.5,1,12,0x9a6a52,true);p.tube([0,19.5,0],[0,20.6,0],1.16,1.12,12,0xe0dccf);}
};
function cont(p,x,y,z,c){p.cbox(x,y+1.3,z,2.44,2.6,6.06,c);for(let k=0;k<12;k++)for(const s of[-1,1])p.cbox(x+s*1.23,y+1.3,z-2.75+k*.5,.05,2.3,.16,_gc.set(c).multiplyScalar(.8));for(const s of[-.6,.6])p.cbox(x+s,y+1.3,z+3.04,.06,2.3,.05,0xd8d8d0);}
