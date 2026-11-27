// White neon chapter marks on the slat podiums (shapes from Shapes.pdf). Mounted on the inner face of the leg.
// Chapter order: 1 Seed (Legacy podium) ... 4 Pods & New Seeds (Protecting Life podium).
window.buildNeon=function(THREE,scene){
 return fetch('neon_shapes.svg').then(r=>r.text()).then(t=>{
  const ds=[...t.matchAll(/ d="([^"]+)"/g)].map(m=>m[1]),ORDER=[3,0,1,2],S=0.30/67;
  const tube=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:3,roughness:0.3,toneMapped:false});
  const n=window.SLATPODS.length,yC=-0.484,zC=0.44,uy=new THREE.Vector3(0,-0.307,0.952),nz=new THREE.Vector3(0,0.952,0.307);
  window.SLATPODS.forEach(([x,z,yaw],k)=>{
   const d=ds[ORDER[n-1-k]],data=new THREE.SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="'+d+'"/></svg>');
   const N=new THREE.Group(),geos=[];
   for(const p of data.paths)for(const sh of THREE.SVGLoader.createShapes(p))
    geos.push(new THREE.ExtrudeGeometry(sh,{depth:0.4,bevelEnabled:true,bevelThickness:0.5,bevelSize:0.4,bevelSegments:3,curveSegments:24}));
   const g=THREE.BufferGeometryUtils.mergeBufferGeometries(geos);g.computeBoundingBox();
   const bb=g.boundingBox,cx=(bb.min.x+bb.max.x)/2,cy=(bb.min.y+bb.max.y)/2;g.translate(-cx,-cy,0);g.scale(S,-S,S);
   N.add(new THREE.Mesh(g,tube));
   // glow
   const w=(bb.max.x-bb.min.x+40),h=(bb.max.y-bb.min.y+40),R=6,cv=document.createElement('canvas');cv.width=Math.round(w*R);cv.height=Math.round(h*R);
   const c=cv.getContext('2d');c.setTransform(R,0,0,R,(20-bb.min.x)*R,(20-bb.min.y)*R);c.fillStyle=c.strokeStyle='#fff6e8';c.lineWidth=3;c.filter='blur(14px)';
   const P=new Path2D(d);c.fill(P);c.stroke(P);c.filter='blur(5px)';c.fill(P);c.stroke(P);
   const gl=new THREE.Mesh(new THREE.PlaneGeometry(w*S,h*S),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
   gl.position.set(((bb.min.x-20+w/2)-cx)*S,-((bb.min.y-20+h/2)-cy)*S,-0.002);N.add(gl);
   const lt=new THREE.PointLight(0xfff4e6,0.35,1.2,2);lt.position.set(0,0,0.25);N.add(lt);
   // basis: local x = obj x, local y = up the leg face, local z = out of the face
   N.matrixAutoUpdate=false;N.matrix.makeBasis(new THREE.Vector3(-1,0,0),uy,nz).setPosition(0,yC+nz.y*0.004,zC+nz.z*0.004);
   const inner=new THREE.Group();inner.rotation.x=-Math.PI/2;inner.add(N);
   const G=new THREE.Group();G.position.set(x,0.1,z);G.rotation.y=yaw;G.add(inner);scene.add(G)});
  return n})};
