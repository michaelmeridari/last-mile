/* STAND-IN for js/am/dalmalio.js, only on this branch: dropped at the merge. A gentle country with a town or two so the cars and animals have somewhere to be */
{const T=(x,z)=>-z-7400+Math.sin(x/900)*120,H=(x,z)=>{const d=T(x,z);return d<0?Math.max(-14,d*.05-.4):Math.min(4+d*.02,46)+(d>1200?Math.sin(x/420)*Math.sin(z/380)*6:0);};
 addLand({k:'dalmalio',name:'Dalmalio',x0:30000,x1:46000,z0:-22000,z1:3000,flag:[0x2f6fb0,0xf4f1e6,0xc8643c],top:200,raw:H,
  colour(x,z,h,sl,c){c.setRGB(.62,.54,.33);if(h<3)c.setRGB(.80,.72,.52);if(h<-.3)c.setRGB(.30,.62,.62);},plate:[0x2f6fb0,0xf4f1e6],files:['js/dmcars.js','js/dmanimals.js'],
  roads(){for(const[n,e,k,R]of[['Portamare',38.4,8.2,520],['Oliveto',33.0,13.2,260],['Castelvento',35.4,12.4,260],['Cala Serena',41.7,8.6,200],['Rocca Bianca',41.0,14.2,220],['Vignola',37.4,15.4,240]]){const[x,z]=WP([e,k]);PLACES.push({name:n,type:'town',land:'dalmalio',x,z,R,at:[e,k],r:R/1000,base:H(x,z)});}
   landRoad('S2','a',[[30.983,10.891],[31.6,11.2],[33,11.6],[35,10.6],[36.8,9.4],[37.6,8.6],[38.4,8.2],[39.6,8.5],[41.7,8.6],[43.6,8.9]],{land:'dalmalio',lim:90});landRoad('S4','b',[[38.4,8.2],[38.2,10.4],[37.6,13],[37.4,15.4]],{land:'dalmalio',lim:90});landRoad('S3','b',[[33,11.6],[33,13.2],[35.4,12.4],[37.6,13]],{land:'dalmalio',lim:90});
   landRoad('Via Uno','street',[[38.2,8.02],[38.5,7.9],[38.8,8.05],[38.9,8.3]],{land:'dalmalio',lim:50});landRoad('Via Due','street',[[38.4,8.2],[38.5,7.9]],{land:'dalmalio',lim:50});},
  plots(){}});}
