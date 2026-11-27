// "Nature is Life" logo on the header: extruded 3D letters, bright self-lit white with a soft halo.
window.buildLogo=function(THREE,scene){
 return fetch('logo.svg').then(r=>r.text()).then(t=>{
  const data=new THREE.SVGLoader().parse(t),g=new THREE.Group(),S=0.835/385,D=0.035;
  const face=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:2.6,roughness:0.4,toneMapped:false});
  const side=new THREE.MeshStandardMaterial({color:0xf4ebd9,emissive:0xfff3e0,emissiveIntensity:1.0,roughness:0.6});
  for(const p of data.paths)for(const sh of THREE.SVGLoader.createShapes(p)){
   const geo=new THREE.ExtrudeGeometry(sh,{depth:D/S,bevelEnabled:true,bevelThickness:0.6,bevelSize:0.35,bevelSegments:2,curveSegments:8});
   geo.rotateX(Math.PI);geo.scale(S,S,S);
   const m=new THREE.Mesh(geo,[face,side]);m.name="logo";m.castShadow=false;g.add(m)}
  const box=new THREE.Box3().setFromObject(g),c=box.getCenter(new THREE.Vector3());
  g.children.forEach(m=>m.geometry.translate(-c.x,-c.y,-box.min.z));
  const L=window.LOGO_POS||{x:-7.0711,y:3.18,z:5.6,ry:-Math.PI/2};const R=new THREE.Group();R.position.set(L.x,L.y,L.z);R.rotation.y=L.ry;scene.add(R);
  g.position.set(0,0,0.004);R.add(g);
  // soft glow behind the letters, drawn from the same paths
  const W=1024,H2=Math.round(W*(box.max.y-box.min.y+0.16)/(box.max.x-box.min.x+0.16)),cv=document.createElement('canvas');cv.width=W;cv.height=H2;
  const x=cv.getContext('2d'),k=W/((box.max.x-box.min.x+0.16)/S),ox=(box.min.x-0.08)/S,oy=-(box.max.y+0.08)/S;
  x.setTransform(k,0,0,k,-ox*k,-oy*k);x.fillStyle='#fff4e2';x.strokeStyle='#fff4e2';x.lineWidth=7;
  for(const m of t.matchAll(/ d="([^"]+)"/g)){const p=new Path2D(m[1]);x.filter='blur(9px)';x.fill(p);x.stroke(p)}
  const tx=new THREE.CanvasTexture(cv),pw=box.max.x-box.min.x+0.16,ph=box.max.y-box.min.y+0.16;
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:0.95,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  gl.name="logoglow";gl.position.set(0,0,0.006);R.add(gl);
  const halo=new THREE.PointLight(0xfff4e6,1.3,3.5,2);halo.position.set(0,0,0.5);R.add(halo);
  return box})};
