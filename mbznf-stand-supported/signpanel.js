// Lectern sign panels (Sign_Panel_1100_RevA), one beside each Vision Pro stand, in the stand colour.
// Each panel sits 0.45 m to the side of its stand, on the side away from the bench, facing the same way as the headset glass.
window.buildSignPanels=function(THREE,scene){
 const lin=h=>new THREE.Color(h).convertSRGBToLinear();
 const mat=new THREE.MeshStandardMaterial({color:lin('#f4ebd9'),roughness:0.75,side:THREE.DoubleSide});
 const SIDE=[1,1],GAP=0.45;
 return fetch('signpanel.obj.txt').then(r=>r.text()).then(t=>{
  const src=new THREE.OBJLoader().parse(t);
  src.traverse(o=>{if(o.isMesh){o.geometry.deleteAttribute('normal');o.geometry.computeVertexNormals();o.material=mat;o.castShadow=true;o.receiveShadow=true}});
  (window.VISIONPRO||[]).forEach(([x,z,tx,tz],i)=>{
   const L=Math.hypot(tx-x,tz-z),fx=(tx-x)/L,fz=(tz-z)/L,sx=fz*SIDE[i],sz=-fx*SIDE[i];
   const g=src.clone();g.position.set(x+sx*GAP,0.1,z+sz*GAP);g.rotation.y=Math.atan2(-fx,-fz);g.name='sign_panel';scene.add(g)});
  return (window.VISIONPRO||[]).length})};
