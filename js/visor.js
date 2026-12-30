/* ---------- rain on your visor ----------
   Only with a helmet on, and only seen from inside it. Each drop's a little lens: the world upside down in it, so it's dark along the top and has the sky in a crescent along the bottom, with a glint.
   They land, hang there, and once they're heavy enough run down, taking whatever's in the way with them; at speed the wind has them off to the sides.
     lidOn()          have you got one on
     wetTick(dt,k)    once a frame: k how hard it's raining on you, 0 to 1
     wetSplash(k)     a faceful all at once (the boats at Festamar) */
const WETV={k:0,L:[],t:0,s:null,on:false,w:0,h:0};
const lidOn=()=>!P.foot&&AB.bike<0&&!(typeof V3!=='undefined'&&V3.on)&&!(typeof PLN!=='undefined'&&PLN.on)&&HO.me<0&&!SLD.held;
function wetSprites(){return[0,1,2,3].map(v=>{const n=64,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),I=g.createImageData(n,n),q=[[1,1.12],[1.06,1],[.92,1.2],[1,1]][v];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i-n/2+.5)/(n*.42)*q[0],y=(j-n/2+.5)/(n*.42)*q[1],w=1+.05*Math.sin(Math.atan2(y,x)*3+v*2),r=Math.hypot(x,y)/w,o=(j*n+i)*4;if(r>=1.06){I.data[o+3]=0;continue;}
    const e=smooth(1.05,.93,r),z=Math.sqrt(Math.max(0,1-r*r)),rim=smooth(.62,1,r),up=-y,sky=smooth(-.10,-.85,up)*smooth(.99,.70,r),shade=smooth(-.2,.95,up)*rim,gl=Math.exp(-((x+.36)**2+(y+.42)**2)*60);
    const l=clamp(.30+.62*sky+.9*gl-.30*shade,0,1),a=clamp(.10+.42*sky+.46*shade+.85*gl+.16*rim-.05*z,0,.92)*e;I.data[o]=255*l*.96;I.data[o+1]=255*l*.985;I.data[o+2]=255*Math.min(1,l*1.03);I.data[o+3]=255*a;}
  g.putImageData(I,0,0);return c;});}
function wetDrop(big){const r=big?rr(7,15):Math.random()<.72?rr(1.6,4.2):rr(4.2,8.5);WETV.L.push({x:Math.random(),y:Math.random(),r,v:Math.floor(Math.random()*4),a:0,t:0,life:rr(5,16),run:0,vx:0,vy:0});}
function wetSplash(k){for(let i=0;i<46*k;i++)wetDrop(Math.random()<.45);WETV.k=Math.max(WETV.k,.02);}
function wetTick(dt,k){const S=WETV,el=$('wet');S.k=k;if(k<=.01&&!S.L.length){if(S.on){S.on=false;el.style.opacity='0';}return;}
  if(!S.on){S.on=true;el.style.opacity='1';}if(!S.s)S.s=wetSprites();
  const N=95*k;if(k>.01&&S.L.length<N&&Math.random()<dt*(4+26*k))wetDrop(false);const sp=P.foot?0:P.v;
  if((S.t+=dt)<.033)return;const d=Math.min(.1,S.t);S.t=0;const W_=Math.max(320,Math.round(innerWidth*.75)),H=Math.max(200,Math.round(innerHeight*.75));if(el.width!==W_||el.height!==H){el.width=W_;el.height=H;}
  const g=el.getContext('2d');g.clearRect(0,0,W_,H);const u=H/800,wind=clamp((sp-9)/24,0,1);
  for(const p of S.L){p.t+=d;p.a=Math.min(1,p.a+d*9);if(k<=.01||p.t>p.life)p.life=Math.min(p.life,p.t-.001);if(p.t>p.life)p.a-=d*(9+(k<=.01?.0:1.2)+0)+.02;
    /* heavy ones let go, a bit at a time */const heavy=p.r>8.6||wind>.15&&p.r>4.5;if(heavy&&!p.run&&Math.random()<d*(.5+2*wind))p.run=1;if(p.run){const cx=p.x-.5,cy=p.y-.42;p.vx=lerp(p.vx,wind*cx*1.5,d*3);p.vy=lerp(p.vy,(1-wind)*.16*(.3+Math.random()*1.5)+wind*cy*1.1,d*4);p.x+=p.vx*d;p.y+=p.vy*d;p.r-=d*.7;
      for(const q of S.L)if(q!==p&&q.r<p.r&&Math.abs(q.x-p.x)*W_<(p.r+q.r)*u&&Math.abs(q.y-p.y)*H<(p.r+q.r)*u){p.r=Math.min(15,Math.sqrt(p.r*p.r+q.r*q.r*.6));q.a=-1;}}
    if(p.a<=0||p.r<1.2)continue;const x=p.x*W_,y=p.y*H,R=p.r*u*1.25,l=Math.hypot(p.vx*W_,p.vy*H)*.05;g.globalAlpha=clamp(p.a,0,1)*.9;g.save();g.translate(x,y);if(l>1){g.rotate(Math.atan2(p.vy*H,p.vx*W_)-Math.PI/2);g.drawImage(S.s[p.v],-R*.92,-R-l,R*1.84,R*2+l);}else g.drawImage(S.s[p.v],-R,-R,R*2,R*2);g.restore();}
  S.L=S.L.filter(p=>p.a>0&&p.r>=1.2&&p.x>-.03&&p.x<1.03&&p.y<1.04&&p.y>-.05);}
