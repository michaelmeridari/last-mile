/* ---------- water: the sea, rivers, lakes, becks and pools ----------
   After the way ORCA does it, cut down to what an ordinary browser can manage:
     the waves   forty-odd of them, running mostly before the wind, added up every frame into one small picture (WTS) that repeats: which way the surface leans (rg), how high
                 it stands (b) and where it's sharpest (a). It's laid over the water at four sizes, from the long swell down to ripples you could cover with your hand
     the mirror  a small picture of the sky, the hills and what stands on them all round you (WTE), one side of it done afresh every so often, so that water has the real place in it
     the bed     how far down it is (WTC): a chart 800 m across that comes along with you. Shallow water's clear and shows you the bottom, deep water keeps its own colour,
                 and there's a line of foam where it meets the shore
   A material that's water: worldFX(m,{water:'calm or not',...}): see waterFX at the bottom. The GLSL is wtLook(), which everything goes through. */
const WT={L:32,N:256,n:96,cell:12.5,cx:1e9,cz:1e9,it:null,frame:0,face:0,near:0,wind:.35,env:null,on:true};
{let q_=20261230;const r=()=>{q_=q_*16807%2147483647;return q_/2147483647;},W=[],A=[],P=[];let s2=0,h2=0;
 for(let i=0;i<48;i++){const m=1.4*Math.pow(26/1.4,(i+r()*.8)/48),a=.35+(r()+r()+r()-1.5)*1.25*(i%5===4?2:1),x=Math.round(Math.cos(a)*m),z=Math.round(Math.sin(a)*m),l=Math.hypot(x,z);if(!l)continue;const s=Math.pow(l,-.12)*(.75+.5*r()),k=6.28319*l/WT.L,h=s/k;s2+=s*s/2;h2+=h*h/2;W.push(new THREE.Vector4(x,z,Math.sqrt(9.81*k),r()*6.28319));A.push(h);}
 WT.hr=Math.sqrt(h2/s2)*2;/* the height that goes with a lean of a half */const S=.5/Math.sqrt(s2);for(let i=0;i<A.length;i++)A[i]*=S;
 WT.rt=new THREE.WebGLRenderTarget(WT.N,WT.N,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,depthBuffer:false});WT.rt.texture.anisotropy=4;
 WT.sim=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uT:FX.time,uW:{value:W},uA:{value:A}},vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 p;uniform float uT;uniform vec4 uW[${W.length}];uniform float uA[${W.length}];void main(){vec4 o=vec4(0.);for(int i=0;i<${W.length};i++){vec4 w=uW[i];float k=6.28319*length(w.xy)/${WT.L}.,a=6.28319*dot(w.xy,p)-w.z*uT+w.w,s=sin(a),c=cos(a);o.xy-=normalize(w.xy)*k*uA[i]*s;o.z+=uA[i]*c;o.w+=k*uA[i]*c;}gl_FragColor=o;}`});
 WT.sc=new THREE.Scene();WT.sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),WT.sim));WT.sc.children[0].frustumCulled=false;WT.cam=new THREE.Camera();
 WT.ch=new THREE.DataTexture(new Uint16Array(WT.n*WT.n*4).fill(THREE.DataUtils.toHalfFloat(-60)),WT.n,WT.n,THREE.RGBAFormat,THREE.HalfFloatType);WT.ch.minFilter=WT.ch.magFilter=THREE.LinearFilter;WT.ch.needsUpdate=true;}
const WTU={uWv:{value:WT.rt.texture},uWCh:{value:WT.ch},uWCo:{value:new THREE.Vector4(0,0,1,0)},uWE:{value:null},uWEk:{value:0},uWH:skyU.hor,uWT:skyU.top,uWS:skyU.sunD,uWC:skyU.sunC,uWM:skyU.moonD,uWw:{value:.35},uPhO:PHOTO.o};
{WT.env=new THREE.WebGLCubeRenderTarget(128,{format:THREE.RGBAFormat,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter});WTU.uWE.value=SHINE.u.uShE.value=WT.env.texture;WTU.uWEk=SHINE.u.uShK;SHINE.u.uShH.value=skyU.hor.value;SHINE.u.uShT.value=skyU.top.value;WT.cube=new THREE.CubeCamera(1.5,60000,WT.env);WT.cube.matrixAutoUpdate=true;}
const WT_VERT='uniform vec3 uPhO;varying vec2 vWt;varying float vWk;attribute float aWk;';
/* where it is, measured from close by; and out at sea it goes up and down */
const WT_MAIN=`vWk=aWk;vWt=(mat3(modelMatrix)*transformed).xz+(modelMatrix[3].xz-uPhO.xz);
 if(aWk>2.5){float d=length(modelMatrix[3].xz+transformed.xz-cameraPosition.xz),f=smoothstep(420.,40.,d);if(f>0.)transformed.y+=f*uWamp*(texture2D(uWv,vWt/32.).z*.30+texture2D(uWv,vWt/128.).z*1.25);}`;
const WT_GL=`uniform sampler2D uWv,uWCh;uniform samplerCube uWE;uniform vec4 uWCo;uniform vec3 uWH,uWT,uWS,uWC,uWM;uniform float uWEk,uWw;varying vec2 vWt;varying float vWk;vec4 gW;float gWp;
/* how deep it is here: 40 where nobody's looked */
float wtDepth(){vec2 q=(vWP.xz-uWCo.xy)*uWCo.z;vec2 e=abs(q-.5);if(max(e.x,e.y)>.49)return 40.;float g=texture2D(uWCh,q).r;return mix(vWP.y-(uWCo.w+g),40.,smoothstep(.42,.49,max(e.x,e.y)));}
vec4 wt4(vec2 p,float w){return texture2D(uWv,p/w);}
/* a: how much of the swell, the waves, the chop and the ripples there is. drift: where the pattern's got to. ap: how clear it is (metres to lose sight of the bottom). d: depth. foam: 0 to 1, how broken it is */
void wtLook(vec2 p,vec4 a,vec3 shal,vec3 deep,float ap,float d,float foam){
 float px=max(length(dFdx(p)),length(dFdy(p)));mat2 R=mat2(.8,.6,-.6,.8),Q=mat2(.6,-.8,.8,.6);vec3 V=normalize(cameraPosition-vWP);float D=distance(cameraPosition,vWP);
 vec4 w0=wt4(p,128.),w1=wt4(p,32.),w2=wt4(R*p,6.4),w3=wt4(Q*p,1.6);float sh=smoothstep(.0,2.2,d);
 vec2 s=w0.xy*a.x*sh+w1.xy*a.y*mix(.35,1.,sh)+(w2.xy*R)*a.z+(w3.xy*Q)*a.w*smoothstep(.12,.01,px);
 /* what's too fine to see from here still blurs the light */float lost=a.w*a.w*smoothstep(.01,.12,px)+a.z*a.z*smoothstep(.04,.5,px)+a.y*a.y*smoothstep(.2,2.5,px)+a.x*a.x*smoothstep(1.,10.,px);
 vec3 N=normalize(vec3(-s.x,1.,-s.y));float nv=max(dot(N,V),.0);N=normalize(N+V*max(0.,.03-nv));nv=max(dot(N,V),.03);
 float F=.02+.98*pow(1.-nv,5.);F=mix(F,F*.62+.015,smoothstep(.0,.10,lost)*.75);
 vec3 r=reflect(-V,N);r.y=abs(r.y)+.012;r=normalize(r);vec3 sky=mix(uWH,uWT,pow(clamp(r.y*1.5,0.,1.),.62));vec3 re=mix(sky,textureCube(uWE,r,1.2+min(5.,lost*26.)).rgb,uWEk);
 float day=smoothstep(-.06,.12,uWS.y);vec3 sun=uWC*day*(1.-uRain*.75),L=(uWH*.62+uWT*.38)*.95+sun*max(uWS.y,0.)*.42;
 vec3 body=mix(shal,deep,1.-exp(-d/(ap*.9)))*L;/* light coming through the top of a wave from behind */float cr=max(0.,w1.z*a.y*2.2+w0.z*a.x*1.2),to=max(0.,dot(normalize(vec3(-V.x,.18,-V.z)),uWS));body+=shal*sun*pow(to,4.)*cr*1.1*(1.-uNight);
 float T=exp(-d/ap*1.5);/* so much of the bottom shows */
 /* the sun on it, and the moon */float al=.0011+lost*.085+.0012*uRain;vec3 H=normalize(uWS+V);float nh=max(dot(N,H),0.),q=nh*nh*(al*al*40.-1.)+1.;float gl=0.;if(uWS.y>-.03){float t=(1.-nh*nh)/(nh*nh+1e-5);gl=exp(-t/(al*2.4))/(al*42.)*(.02+.98*pow(1.-max(dot(V,H),0.),5.));}
 vec3 g=min(gl,2.6)*sun*1.25;{vec3 h=normalize(uWM+V);float n=max(dot(N,h),0.),t=(1.-n*n)/(n*n+1e-5);g+=vec3(.62,.72,.95)*min(1.,exp(-t/(al*3.+.002))*.22)*uNight*(1.-uRain)*smoothstep(-.02,.08,uWM.y);}
 /* foam: where it breaks, along the shore, and off the tops when it blows */
 float lace=clamp(.5+w2.z*2.2/${WT.hr.toFixed(3)}*.35+w3.z*.30/${WT.hr.toFixed(3)}*smoothstep(.12,.01,px)+(vn(p*1.9)-.5)*.5,0.,1.);
 float beat=.5+.5*sin(d*4.6-uTime*.8+vn(p*.05)*6.28),edge=smoothstep(.34+.22*beat,.0,d)*step(-.6,d)+.55*smoothstep(.80,1.,beat)*smoothstep(1.25,.35,d);edge*=clamp(a.y*3.2+.12,0.,1.);
 float wh=smoothstep(.62,1.25,w1.w*.9+w0.w*.5+(lace-.5)*.5)*smoothstep(.45,.9,uWw)*step(.05,a.x)*smoothstep(1.5,.2,px);
 float f=clamp(foam+edge+wh*.8,0.,1.);f=smoothstep(1.-f,1.35-f*.55,lace+.12+(vn(p*6.5+3.)-.5)*.34*smoothstep(.10,.01,px))*step(.004,f);f*=smoothstep(3.5,.6,px)*.5+.5;
 vec3 fc=vec3(.93,.96,.97)*(L*.78+.02);
 float k=(1.-F)*(1.-f);vec3 c=re*F*(1.-f*.8)+body*(1.-T)*k+fc*f+g*(1.-f);float A=1.-T*k;gWp=F;gW=vec4(c/max(A,.02),A);}
`;
/* turn a material into water. how: GLSL that calls wtLook(). The colour's all in the glow of it, so that nothing else lights it twice */
const waterFX=(m,o)=>{m.transparent=true;return worldFX(m,{key:'w'+o.key,uniforms:{...WTU,uWamp:WT.amp||(WT.amp={value:1}),...(o.uniforms||{})},vert:'uniform sampler2D uWv;uniform float uWamp;'+WT_VERT+(o.vert||''),vertMain:(o.vertMain||'')+WT_MAIN,frag:WT_GL+(o.frag||''),
  color:o.how+'\ndiffuseColor.rgb=vec3(0.);diffuseColor.a=gW.a;',emissive:'normal=vec3(0.,0.,1.);specularStrength=0.;totalEmissiveRadiance+=gW.rgb;',beam:false});};
/* the grid the sea's drawn on: fine round you, coarser and coarser out to sixty kilometres */
function seaGrid(){const pos=[0,0,0],ix=[],n=112,R=[];let r=.6;while(r<62000){R.push(r);r*=r<260?1.062:1.32;}R.push(70000);R.forEach((r,j)=>{for(let i=0;i<n;i++){const a=(i+(j&1)*.5)/n*6.283185;pos.push(Math.cos(a)*r,0,Math.sin(a)*r);}});
  for(let i=0;i<n;i++)ix.push(0,1+(i+1)%n,1+i);for(let j=1;j<R.length;j++)for(let i=0;i<n;i++){const a=1+(j-1)*n+i,b=1+(j-1)*n+(i+1)%n,c=1+j*n+i,d=1+j*n+(i+1)%n;if((j-1)&1)ix.push(a,b,d,a,d,c);else ix.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((v,i)=>i%3===1?1:0),3));g.setAttribute('aWk',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3).fill(3),1));g.setIndex(ix);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);return g;}
/* the chart, a few rows a frame. It's the height the ground's drawn at, on the same corners */
function*wtChart(x0,z0){const n=WT.n,c=WT.cell,D=new Uint16Array(n*n*4),H=THREE.DataUtils.toHalfFloat,y0=waterAt(x0+n*c/2,z0+n*c/2)??groundH(x0+n*c/2,z0+n*c/2);let near=0;
  for(let j=0;j<n;j++){for(let i=0;i<n;i++){const x=x0+i*c,z=z0+j*c,h=tileH(x,z,c);D[(j*n+i)*4]=H(clamp(h-y0,-60,60));if(!(i%6)&&!(j%6)&&waterAt(x,z)!==null)near++;if(i%16===15)yield;}}
  WT.ch.image.data.set(D);WT.ch.needsUpdate=true;WTU.uWCo.value.set(x0-c/2,z0-c/2,1/(n*c),y0);WT.near=near;WT.cx=x0+n*c/2;WT.cz=z0+n*c/2;}
function wtTick(){WT.frame++;SHINE.u.uShO.value+=((P.inside?0:1)-SHINE.u.uShO.value)*.1;const x=camera.matrixWorld.elements[12],y=camera.matrixWorld.elements[13],z=camera.matrixWorld.elements[14];
  WTU.uWw.value+=((.30+.55*FX.rain.value)-WTU.uWw.value)*.02;WT.amp.value=.55+.75*WTU.uWw.value;
  if(!WT.it&&started&&terrainQueue<60&&Math.max(Math.abs(x-WT.cx),Math.abs(z-WT.cz))>150){const c=WT.cell,h=WT.n/2;WT.it=wtChart((Math.round(x/c)-h)*c,(Math.round(z/c)-h)*c);}
  if(WT.it){const t0=performance.now();try{do{if(WT.it.next().done){WT.it=null;break;}}while(performance.now()-t0<.7);}catch(e){WT.it=null;WT.cx=x;WT.cz=z;}}
  const t=renderer.getRenderTarget(),sa=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
  renderer.setRenderTarget(WT.rt);renderer.render(WT.sc,WT.cam);
  /* one side of the mirror. The bottom's never wanted */
  if(started&&GFX.q>=1&&!P.inside&&(WT.near?WT.frame%9===0:WT.frame%(P.foot?48:20)===0)||WT.all){const n=WT.all?5:1;for(let k=0;k<n;k++){const F=[0,1,2,4,5][WT.face%5];WT.face++;wtSide(F,x,y,z);if(WT.face>=5)WTU.uWEk.value=1;}WT.all=false;}
  else if(GFX.q<1)WTU.uWEk.value=0;
  renderer.setRenderTarget(t);renderer.shadowMap.autoUpdate=sa;}
function wtSide(F,x,y,z){const all=scene.children,L=[],ex=new Set();for(const t of TILES.values()){ex.add(t.m);if(Math.hypot(t.m.position.x-x,t.m.position.z-z)<1400||t.m.position.x===0&&t.m.position.z===0)for(const o of t.extras)if(o)ex.add(o);}
  for(const o of all)if(o===sky||o.isLight||o===sun.target||o.renderOrder<=-58||ex.has(o)||o.material===floraMat&&o.visible)L.push(o);
  const c=WT.cube.children[F],f=scene.fog,g=renderer.autoClear;WT.cube.position.set(x,Math.max(y,1)+.6,z);WT.cube.updateMatrixWorld(true);const sp=sky.position.clone();sky.position.copy(WT.cube.position);sky.updateMatrixWorld(true);
  const off=SEE.off;SEE.off=true;renderer.setRenderTarget(WT.env,F);try{scene.children=L;renderer.render(scene,c);}finally{scene.children=all;SEE.off=off;sky.position.copy(sp);sky.updateMatrixWorld(true);}}
