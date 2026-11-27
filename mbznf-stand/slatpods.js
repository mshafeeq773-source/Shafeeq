// Folded slat podiums (Rev A): 28 oak-faced ply slats, 43 inch screen sunk in the arm.
// Spec is Z up with the guest on -Y; turned so the guest side faces out of the stand.
window.buildSlatPods=function(THREE,scene){
 const lin=h=>new THREE.Color(h).convertSRGBToLinear();
 const oak=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.82,side:THREE.DoubleSide,emissive:lin('#2c2b29')});
 const frame=new THREE.MeshStandardMaterial({color:lin('#1d1e20'),roughness:0.5,side:THREE.BackSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});frame.visible=false;
 const glass=new THREE.MeshStandardMaterial({color:lin('#26272a'),roughness:0.2,metalness:0.1,emissive:lin('#121315'),side:THREE.BackSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
 const cFace=lin('#f4ebd9'),cEdge=lin('#f4ebd9'),cGap=lin('#3b2c20');
 return fetch('slatpod.obj.txt').then(r=>r.text()).then(t=>{const src=new THREE.OBJLoader().parse(t),grp=new THREE.Group(),backs=[];
  src.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;g.deleteAttribute('uv');g.computeVertexNormals();
   if(/^rib/.test(o.name)){const n=g.attributes.normal,p=g.attributes.position,c=new Float32Array(n.count*3);
    for(let i=0;i<n.count;i++){const side=Math.abs(n.getX(i))>0.7,col=side?cFace:cEdge;c.set([col.r,col.g,col.b],i*3)}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));o.material=oak}
   else{if(o.name==='screen'){const p=g.attributes.position,uv=new Float32Array(p.count*2);
     for(let i=0;i<p.count;i++){uv[i*2]=(p.getX(i)+0.4705)/0.941;uv[i*2+1]=(p.getY(i)+0.61025)/0.48327}
     g.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
    o.material=o.name==='screen'?glass:frame;backs.push(o)}
   o.geometry=g;o.castShadow=o.receiveShadow=true});
  backs.forEach(o=>o.add(new THREE.Mesh(o.geometry,new THREE.MeshStandardMaterial({color:cEdge,roughness:0.82,side:THREE.FrontSide}))));
  // dark core boards filling the gaps between slats (inset 15 mm from the outline)
  src.rotation.x=-Math.PI/2;grp.add(src);
  const TL=new THREE.TextureLoader();window.SLATPODS.forEach(([x,z,yaw],k)=>{const p=grp.clone();
   const tx=TL.load('pod_screen_'+(window.SLATPODS.length-k)+'.jpg');tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;
   const sm=new THREE.MeshBasicMaterial({map:tx,side:THREE.BackSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
   p.traverse(o=>{if(o.isMesh&&o.name==='screen')o.material=sm});p.position.set(x,0.1,z);p.rotation.y=yaw;scene.add(p)});
  return window.SLATPODS.length})};
