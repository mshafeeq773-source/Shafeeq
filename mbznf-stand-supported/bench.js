// Wave bench, 90 ribs on a foot plate. Spec: x length, y depth (front y=0), z up. Each copy is bent along a plan curve.
window.buildBenches=function(THREE,scene){
 const lin=h=>new THREE.Color(h).convertSRGBToLinear();
 const mat=new THREE.MeshStandardMaterial({color:lin('#f4ebd9'),roughness:0.8,emissive:lin('#2c2b29'),side:THREE.DoubleSide});
 return fetch('bench.obj.txt').then(r=>r.text()).then(t=>{
  const src=new THREE.OBJLoader().parse(t),geos=[];
  src.traverse(o=>{if(o.isMesh){let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;g.deleteAttribute('uv');g.deleteAttribute('normal');geos.push(g)}});
  const base=THREE.BufferGeometryUtils.mergeBufferGeometries(geos);
  const LEN=1.804,DEP=0.5212;
  for(const b of window.BENCHES){
   const curve=new THREE.CatmullRomCurve3(b.pts.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');
   const L=curve.getLength(),s0=(L-LEN)/2,g=base.clone(),p=g.attributes.position;
   // pick the normal sign so the seat front faces b.face
   const tm=curve.getTangentAt(0.5);let sg=(-tm.z*b.face[0]+tm.x*b.face[1])>0?1:-1;
   for(let i=0;i<p.count;i++){
    const u=Math.min(Math.max((s0+p.getX(i)+0.012)/L,0),1),P=curve.getPointAt(u),T=curve.getTangentAt(u);
    const nx=-T.z*sg,nz=T.x*sg,d=DEP/2-p.getY(i); // +d toward the front
    p.setXYZ(i,P.x+nx*d,0.1+p.getZ(i),P.z+nz*d)}
   g.computeVertexNormals();
   const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;scene.add(m)}
  return window.BENCHES.length})};
