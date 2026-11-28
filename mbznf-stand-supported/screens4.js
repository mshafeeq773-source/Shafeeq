// Four 4.0 x 2.5 m LED screens on the back walls (supported version). Bottom 0.3 m above the stand floor.
// [cx, cz, rotY, content] ; north wall face z=-6.5 (faces +z), east wall face x=6.5 (faces -x)
window.WALLSCREENS=[[-4.275,-6.5,0,4],[2.995,-6.5,0,3],[6.5,-2.975,-Math.PI/2,2],[6.5,4.335,-Math.PI/2,1]];
window.buildWallScreens=function(THREE,scene){
 const TL=new THREE.TextureLoader(),W=4.0,H=2.5,Y0=0.1+0.3;
 const frame=new THREE.MeshStandardMaterial({color:0x151515,roughness:0.5,metalness:0.2});
 for(const [x,z,ry,c] of window.WALLSCREENS){
  const g=new THREE.Group();
  const box=new THREE.Mesh(new THREE.BoxGeometry(W+0.06,H+0.06,0.09),frame);box.position.set(0,H/2,0.045);g.add(box);
  const tx=TL.load('wall_screen_'+c+'.jpg');tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;
  const s=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));s.position.set(0,H/2,0.0905);g.add(s);
  g.position.set(x,Y0,z);g.rotation.y=ry;scene.add(g)}
 return window.WALLSCREENS.length};
