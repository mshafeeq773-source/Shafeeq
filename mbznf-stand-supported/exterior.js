// Exterior of the back walls (supported version): round LED screens, white neon pattern (Pattern.pdf).
// The logo placements on these walls live in LOGO_PLACES (logo.js).
// Faces: north outer face z=-7.0711 (faces -z), east outer face x=7.0711 (faces +x). 'a' = position along the face.
window.EXT_SCREENS=[['N',3.70,1],['N',1.64,2],['E',-1.415,3],['E',-3.475,4]];   // [face, along, content]
window.EXT_PATTERNS=[['N',-4.74],['E',4.50]];
window.buildExterior=function(THREE,scene){
 const HH=7.0711,YC=1.85,RS=0.915,DEP=0.05;
 const face=(f,a,y)=>{const g=new THREE.Group();
  if(f==='N'){g.position.set(a,y,-HH);g.rotation.y=Math.PI}else{g.position.set(HH,y,a);g.rotation.y=Math.PI/2}
  scene.add(g);return g};
 // round screens: slim dark bezel, image disc flush on the front
 const TL=new THREE.TextureLoader();
 const bez=new THREE.MeshStandardMaterial({color:0x1c1c1c,roughness:0.45,metalness:0.3});
 const cyl=new THREE.CylinderGeometry(RS+0.012,RS+0.012,DEP,128,1,false);cyl.rotateX(Math.PI/2);cyl.translate(0,0,DEP/2);
 const disc=new THREE.CircleGeometry(RS,128),uv=disc.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,0.5+(uv.getX(i)-0.5)*0.994,0.5+(uv.getY(i)-0.5)*0.994);
 for(const [f,a,c] of window.EXT_SCREENS){const g=face(f,a,YC);g.name='ext_screen';
  g.add(new THREE.Mesh(cyl,bez));
  const tx=TL.load('ext_screen_'+c+'.jpg');tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;
  const s=new THREE.Mesh(disc,new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));s.position.z=DEP+0.001;g.add(s)}
 // neon pattern: crisp core texture + soft additive glow, both drawn from the PDF artwork
 return fetch('pattern_neon.svg').then(r=>r.text()).then(t=>{
  const vb=t.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number),d=t.match(/ d="([^"]+)"/)[1],P=new Path2D(d);
  const WM=3.73,S=WM/vb[2],HM=vb[3]*S,pad=8;                       // metres per artwork unit
  const draw=(px,blur,lw,col)=>{const k=px/(vb[2]+2*pad),cv=document.createElement('canvas');cv.width=px;cv.height=Math.round((vb[3]+2*pad)*k);
   const c=cv.getContext('2d');c.setTransform(k,0,0,k,(pad-vb[0])*k,(pad-vb[1])*k);c.fillStyle=c.strokeStyle=col;c.lineJoin=c.lineCap='round';
   for(const [b,w] of blur){c.filter=b?'blur('+b+'px)':'none';c.lineWidth=w;c.fill(P);c.stroke(P)}
   const tx=new THREE.CanvasTexture(cv);tx.anisotropy=8;return tx};
  const core=draw(3072,[[0,0.8]],0,'#ffffff');                    // ~10 mm neon flex
  const glow=draw(1024,[[7,1.6]],0,'#fff3e0');
  const PW=(vb[2]+2*pad)*S,PH=(vb[3]+2*pad)*S,geo=new THREE.PlaneGeometry(PW,PH);
  const PO={polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-24};   // the wall finish is itself pulled forward; win the depth test at grazing angles
  const mCore=new THREE.MeshBasicMaterial({map:core,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,...PO});
  const mGlow=new THREE.MeshBasicMaterial({map:glow,transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,...PO});
  for(const [f,a] of window.EXT_PATTERNS){const g=face(f,a,1.95);g.name='ext_neon';
   const gl=new THREE.Mesh(geo,mGlow);gl.position.z=0.018;gl.renderOrder=2;g.add(gl);
   const co=new THREE.Mesh(geo,mCore);co.position.z=0.022;co.renderOrder=3;g.add(co)}
  return [PW,PH]})};
