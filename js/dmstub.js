/* a stand-in for Dalmalio, only so that Festamar (js/dmpark.js and friends) can be built and tested on its own branch. Dropped at the merge */
addLand({k:'dalmalio',name:'Dalmalio',x0:30000,x1:46000,z0:-22000,z1:3000,flag:[0x2f6fb0,0xf4f1e6,0xc8643c],top:1000,plate:[0x2f6fb0,0xf4f1e6],
  raw(x,z){const co=-7350+Math.sin(x/700)*60,d=co-z,n=(fbm(x/420,z/420,3)-.4)*90*smooth(300,2600,d);let h=d<0?Math.max(-16,d*.06):Math.min(9,d*.035)+n*smooth(1500,2600,d)+smooth(3000,9000,d)*220;
    const q=Math.max(Math.abs(x-43600)-260,Math.abs(z+8300)-190);return q<60?lerp(9,h,smooth(0,60,q)):h;},
  colour(x,z,h,s,c){const v=vnoise(x/60,z/60);if(h<3)c.setRGB(.80,.72,.52);else c.setRGB(.55+v*.08,.50+v*.05,.28);if(s>.6)c.setRGB(.72,.68,.60);},
  roads(){landRoad('S9','a',[[43.6,8.51],[43.62,8.9],[43.4,9.6]],{land:'dalmalio',lim:50});},
  files:['js/dmpark.js','js/dmrides.js','js/dmfun.js','js/dmghost.js','js/dmshows.js']});
