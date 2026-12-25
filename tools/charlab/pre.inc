js MSG.step=9;told('tutorial');told('tab');MSG.t=-999;P.foot=true;P.inside=null;HM.cur=null;W.hour=13;W.rain=0;const S=SQUARES.find(s=>s.k==='ald');const[x,z]=SQS.W(S,-6,60);FT.x=x;FT.z=z;FT.y=surfaceH(x,z);P.pos.set(x+30,FT.y,z);W.traffic=0;return [x,z]
step 5
wait
step 5
lab x
js const g=window.G=new THREE.Group();g.position.set(FT.x,FT.y+300,FT.z);scene.add(g);const fl=new THREE.Mesh(new THREE.BoxGeometry(160,.1,60),new THREE.MeshLambertMaterial({color:0x8a8f88}));fl.position.y=-.05;g.add(fl);const bk=new THREE.Mesh(new THREE.BoxGeometry(160,20,.1),new THREE.MeshLambertMaterial({color:0x9fb0b8}));bk.position.set(0,5,3);g.add(bk);window.VW=(px,py,pz,tx,ty,tz,f)=>{const m=new THREE.Matrix4(),w=new THREE.Vector3(px,py,pz).add(g.position);m.lookAt(w,new THREE.Vector3(tx,ty,tz).add(g.position),new THREE.Vector3(0,1,0));m.setPosition(w);camera.updateMatrixWorld=function(){this.fov=f;this.updateProjectionMatrix();this.matrixWorld.copy(m);this.matrixWorldInverse.copy(m).invert();}};return 1
