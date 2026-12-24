/* ---------- what you can bring home from the pyramid at Quemataya ----------
   Light and always loaded, before style.js, whose lists take these on at their ends: only ever add to the ends of them. None of it's for sale
   (nv 'q' is no shop's letter). TyG is GB with a few more shapes; the frog's here because it turns up at home and on the bike as well. */
const _tyBm=new THREE.Matrix4(),_tyBe=new THREE.Euler();
class TyG extends GB{st(){return this;}
  /* a ring of points joined to the next, [[r,y],...] turned round an upright line, n sides */
  turn(x,z,L,n,c,o){o=o||{};const a0=o.a||0,C=c.isColor?c:new THREE.Color(c);for(let k=1;k<L.length;k++){const[r0,y0]=L[k-1],[r1,y1]=L[k];if(o.smooth){const nr=y1-y0,ny=r0-r1,l=Math.hypot(nr,ny)||1,b=this.k;for(let i=0;i<=n;i++){const a=a0+i/n*6.28319,s=Math.sin(a),e=Math.cos(a);this.v(x+s*r0,y0,z+e*r0,s*nr/l,ny/l,e*nr/l,C);this.v(x+s*r1,y1,z+e*r1,s*nr/l,ny/l,e*nr/l,C);if(i){const q=b+i*2;this.i.push(q-2,q,q-1,q-1,q,q+1);}}}
      else for(let i=0;i<n;i++){const a=a0+i/n*6.28319,b=a0+(i+1)/n*6.28319,P=(q,r,y)=>[x+Math.sin(q)*r,y,z+Math.cos(q)*r];if(r1<.001)this.tri(P(a,r0,y0),P(b,r0,y0),P(a,0,y1),c);else if(r0<.001)this.tri(P(a,0,y0),P(b,r1,y1),P(a,r1,y1),c);else this.quad(P(a,r0,y0),P(b,r0,y0),P(b,r1,y1),P(a,r1,y1),c);}}return this;}
  /* an egg of any proportions, its corners shared: a for x, b for y, c for z */
  ball(x,y,z,a,b,c,col,o){o=o||{};if(b===undefined)b=a;if(c===undefined)c=a;if(typeof col==='function'){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')).multiply(new THREE.Matrix4().makeScale(a,b,c)).setPosition(x,y,z);this.geo(new THREE.SphereGeometry(1,o.n||14,o.m||10),col,m);return this;}
    const n=o.n||14,m=o.m||10,e=_tyBm.makeRotationFromEuler(_tyBe.set(o.rx||0,o.ry||0,o.rz||0,'YXZ')).elements,C=col.isColor?col:new THREE.Color(col),k=this.k;
    for(let j=0;j<=m;j++){const f=j/m*Math.PI,sf=Math.sin(f),cf=Math.cos(f);for(let i=0;i<=n;i++){const t=i/n*6.283185,u=-Math.cos(t)*sf,v=cf,w=Math.sin(t)*sf,X=u*a,Y=v*b,Z=w*c;let p=u/a,q=v/b,r=w/c;const l=Math.hypot(p,q,r)||1;p/=l;q/=l;r/=l;
      this.v(x+e[0]*X+e[4]*Y+e[8]*Z,y+e[1]*X+e[5]*Y+e[9]*Z,z+e[2]*X+e[6]*Y+e[10]*Z,e[0]*p+e[4]*q+e[8]*r,e[1]*p+e[5]*q+e[9]*r,e[2]*p+e[6]*q+e[10]*r,C);if(i&&j){const d=k+j*(n+1)+i,g=d-1,h=d-n-1,o2=h-1;if(j>1)this.i.push(h,o2,d);if(j<m)this.i.push(o2,g,d);}}}
    return this;}}
/* the builders' favourite animal, sitting: s how big, the nose towards -z. eye: what the eyes are made of */
function tyFrog(b,x,y,z,s,ry,c,o){o=o||{};const M=b.m,co=Math.cos(ry||0),si=Math.sin(ry||0),P=(u,v,w)=>[x+(u*co+w*si)*s,y+v*s,z+(-u*si+w*co)*s],B=(u,v,w,a,e,d,col,q)=>{const p=P(u,v,w);b.ball(...p,a*s,e*s,d*s,col,{ry:(ry||0)+(q&&q.ry||0),rx:q&&q.rx||0,rz:q&&q.rz||0,n:o.lo?8:16,m:o.lo?6:11});},T=(a,e,r,r2,col)=>b.tube(P(...a),P(...e),r*s,r2*s,o.lo?5:8,col,true);const m=b.mt||0,k=o.c2||c;
  B(0,.40,.10,.40,.33,.46,c,{rx:-.42});B(0,.66,-.24,.33,.22,.29,c,{rx:-.08});b.st(o.mouth||m);B(0,.585,-.285,.325,.035,.285,k,{rx:.02});b.st(m);for(const e of[-1,1]){B(e*.19,.86,-.20,.115,.115,.115,c);b.st(o.eye===undefined?m:o.eye);B(e*.225,.87,-.27,.072,.072,.06,o.ec===undefined?k:o.ec);b.st(m);
    T([e*.24,.46,-.22],[e*.33,.06,-.34],.085,.065,c);for(const q of[-.5,0,.5])T([e*.33,.05,-.34],[e*.33+q*.16,.03,-.50],.035,.028,c);
    B(e*.36,.24,.22,.15,.22,.34,c,{ry:e*.25});T([e*.42,.10,.40],[e*.44,.06,-.02],.07,.055,c);for(const q of[-.5,0,.5])T([e*.44,.05,.0],[e*.46+q*.18,.03,-.20],.035,.028,c);}
  b.m=M;return b;}
function tyHelmets(H){const C=stC,st=C(.66,.58,.44),dk=C(.40,.34,.25),tl=C(.15,.52,.48),gd=C(.84,.64,.24);
  return[H('Quemataya',400,'Carved, or as good as. Whoever wears it looks as though they know where they\'re going',{nv:'q',c:st,v:C(.10,.34,.32),ys:[-.072,-.060,.066,.074,.092,.100],f:(a,y)=>y<-.072?dk:y<-.060?gd:y>.066&&y<.074||y>.092&&y<.100?gd:y>=.074&&y<=.092?tl:null,
    x:lay=>{/* steps down each side, and an eye at the front of it */for(const s of[-1,1])for(let i=0;i<5;i++)lay((u,v)=>[s*(1.35+i*.30+u*.13),-.045+v*(.020+.016*(2-Math.abs(i-2)))],2,2,i%2?tl:dk,.0016,s>0?{}:{flip:true});lay((u,v)=>{const q=u*Math.PI,R=v*.020;return[Math.sin(q)*R*1.7/.125,.083+Math.cos(q)*R*.62];},16,2,gd,.0024);lay((u,v)=>{const q=u*Math.PI,R=v*.0075;return[Math.sin(q)*R/.125,.083+Math.cos(q)*R];},12,2,dk,.0034);}})];}
const TY_CAPS=[{n:'Frog hat',p:120,w:3,nv:'q',k:'tyfrog',d:'Green wool, two eyes. Twelve stone frogs think it\'s about time'}];
const TY_SCARVES=[{n:'The other half',p:90,w:3,nv:'q',c:[.12,.44,.42],c2:[.86,.68,.30],c3:[.92,.88,.76],st:5,d:'Half a frog. Your mate has the rest of him'}];
/* called from winterHat, which lends its helpers */
function tyHat(p,K,o){if(K!=='tyfrog')return;const{crown,band}=o,C=stC,G=C(.36,.56,.22),D=C(.26,.42,.16),kn=(c,x,y,z)=>new THREE.Color().copy(c).multiplyScalar(.88+.2*vnoise(x*170+y*50,z*170+y*120)),L=[[0,.056],[.9,.040],[1.57,.010],[2.3,-.018],[3.2,-.030]];
  crown(L,.022,.027,.012,(x,y,z)=>kn(G,x,y,z),(i,j)=>i%2?.0014:-.0014);band(L,.028,.028,(x,y,z)=>kn(D,x,y,z),64,.0018);
  for(const s of[-1,1]){const x=s*.052,y=.150,z=-.050;pkBall(p,x,y,z,.031,.030,.030,16,12,G);pkBall(p,x+s*.003,y+.003,z-.016,.021,.022,.018,14,10,C(.93,.92,.86));pkBall(p,x+s*.004,y+.004,z-.029,.0105,.0125,.008,12,8,C(.05,.05,.06));}
  /* a smile, in thread */for(let i=0;i<10;i++){const q=t=>pkHead(-Math.PI/2+(t-.5)*1.15,.062-.016*Math.sin(t*Math.PI),.0325);pkTube(p,q(i/10),q((i+1)/10),.0026,.0026,5,C(.14,.22,.09));}}
