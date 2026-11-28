// Ginkgo networking sets (Rev A): one high table + 2 high stools each. Stand colour. Long axis tangential to the tree trunk.
window.GINKGO=[[-3.90,-0.98],[1.63,-1.65],[2.64,3.95]];   // supported: 3 sets per plan mark-up
window.buildGinkgo=function(THREE,scene){
 const lin=h=>new THREE.Color(h).convertSRGBToLinear();
 const mat=new THREE.MeshStandardMaterial({color:lin('#f4ebd9'),roughness:0.7,emissive:lin('#2c2b29')});
 return fetch('ginkgo.obj.txt').then(r=>r.text()).then(t=>{
  const src=new THREE.OBJLoader().parse(t);
  src.traverse(o=>{if(o.isMesh){o.geometry.deleteAttribute('normal');o.geometry=THREE.BufferGeometryUtils.mergeVertices(o.geometry,1e-4);o.geometry.computeVertexNormals();o.material=mat;o.castShadow=true;o.receiveShadow=true}});
  // 4 stools: copy stool_1 (at -X, facing the table) to +Z and -Z
  let s1=null;src.traverse(o=>{if(o.isMesh&&/stool_1/.test(o.name))s1=o});
  if(s1)for(const a of [Math.PI/2,-Math.PI/2]){const w=new THREE.Group();w.rotation.y=a;w.add(s1.clone());src.add(w)}
  const TC=[-0.66,0.8];
  for(const [x,z] of window.GINKGO){
   const rx=x-TC[0],rz=z-TC[1],L=Math.hypot(rx,rz),tx=-rz/L,tz=rx/L;
   const g=src.clone();g.position.set(x,0.1,z);g.rotation.y=Math.atan2(-tz,tx);scene.add(g)}
  return window.GINKGO.length})};
