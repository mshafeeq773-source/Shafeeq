// Apple Vision Pro display stands (Vision_Pro_Stand_1400_RevA), placed at the cyan plan marks next to the bench ends.
// [x, z, face-target x, face-target z]: the headset glass turns toward the target (the trunk, where the benches look).
window.VISIONPRO=[[0.10,-2.09,-0.4,0.9],[2.14,2.16,-0.4,0.9]];
window.buildVisionPro=function(THREE,scene){
 const lin=h=>new THREE.Color(h).convertSRGBToLinear();
 const M=(c,r,m,o)=>new THREE.MeshStandardMaterial(Object.assign({color:lin(c),roughness:r,metalness:m||0},o||{}));
 const stand=M('#f4ebd9',0.8),felt=M('#3a3a3a',1),rubber=M('#151515',0.9),alu=M('#c9cacc',0.32,0.55),
  glass=M('#0b0c0e',0.06,0.1,{emissive:lin('#050608')}),lens=M('#16181c',0.15),dark=M('#2b2c2f',0.6),
  fabric=M('#b9b8b3',0.95),knit=M('#9d9c98',0.95),seal=M('#d8d7d3',0.9),housing=M('#d0d1d3',0.4,0.2);
 const pick=n=>/Front_Glass/.test(n)?glass:/Lens_Glass/.test(n)?lens:/Lens_Bezel|Speaker_Grille/.test(n)?dark:
  /Frame|Crown|Top_Button|Latch|Fit_Dial/.test(n)?alu:/Rear_Housing/.test(n)?housing:/Knit_Band|Pull_Tab/.test(n)?knit:
  /Audio_Strap/.test(n)?fabric:/Light_Seal/.test(n)?seal:/Felt/.test(n)?felt:/Rubber/.test(n)?rubber:/Tether|Fixing_Cap/.test(n)?alu:stand;
 return fetch('visionpro.obj.txt').then(r=>r.text()).then(t=>{
  const src=new THREE.OBJLoader().parse(t);
  src.traverse(o=>{if(!o.isMesh)return;let g=o.geometry;g.deleteAttribute('normal');
   if(!/Base_Plate|Rubber_Pad/.test(o.name))g=THREE.BufferGeometryUtils.mergeVertices(g,1e-5);
   g.computeVertexNormals();o.geometry=g;o.material=pick(o.name);o.castShadow=true;o.receiveShadow=true});
  for(const [x,z,tx,tz] of window.VISIONPRO){const g=src.clone();g.position.set(x,0.1,z);g.rotation.y=Math.atan2(tx-x,tz-z);g.name='vision_pro_stand';scene.add(g)}
  return window.VISIONPRO.length})};
