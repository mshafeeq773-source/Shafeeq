// Natural desert island around the tree foot: sand bed, sandstone boulders, gravel,
// shrubs, dry grasses and two small ghaf-style trees. Procedural, seeded, metres, Y up.
(function(){
window.buildIsland=function(THREE,scene,model,spec){spec=spec||{};const SC=spec.scale||1;
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
// ---------- seeded random + 3D Perlin noise
let _s=spec.seed||20261126;const R=()=>{_s|=0;_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*R();
const P=new Uint8Array(512);{const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(R()*(i+1));[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]}
const fade=t=>t*t*t*(t*(t*6-15)+10),lerp=(a,b,t)=>a+(b-a)*t;
const grad=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:(h===12||h===14?x:z);return((h&1)?-u:u)+((h&2)?-v:v)};
function noise(x,y,z){const X=Math.floor(x)&255,Y=Math.floor(y)&255,Z=Math.floor(z)&255;x-=Math.floor(x);y-=Math.floor(y);z-=Math.floor(z);
 const u=fade(x),v=fade(y),w=fade(z),A=P[X]+Y,AA=P[A]+Z,AB=P[A+1]+Z,B=P[X+1]+Y,BA=P[B]+Z,BB=P[B+1]+Z;
 return lerp(lerp(lerp(grad(P[AA],x,y,z),grad(P[BA],x-1,y,z),u),lerp(grad(P[AB],x,y-1,z),grad(P[BB],x-1,y-1,z),u),v),
  lerp(lerp(grad(P[AA+1],x,y,z-1),grad(P[BA+1],x-1,y,z-1),u),lerp(grad(P[AB+1],x,y-1,z-1),grad(P[BB+1],x-1,y-1,z-1),u),v),w)}
const fbm=(x,y,z,o=4)=>{let a=0,f=1,s=0.5;for(let i=0;i<o;i++){a+=s*noise(x*f,y*f,z*f);f*=2.03;s*=0.5}return a};

// ---------- island frame (plan): long axis along the tree foot, short axis toward the open corner
const FLOOR=0.1;
const U=new THREE.Vector2(0.37,0.93).normalize(),Vv=new THREE.Vector2(-U.y,U.x);
const C=new THREE.Vector2(-0.92,1.87).addScaledVector(Vv,0.60);
const A=2.3,B=1.45;
const outline0=th=>1+0.10*Math.sin(3*th+1.1)+0.06*Math.sin(5*th+2.3)+0.035*Math.sin(9*th+0.4)+0.02*Math.sin(14*th+1.7);
const loc=(x,z)=>{const dx=x-C.x,dz=z-C.y;return[dx*U.x+dz*U.y,dx*Vv.x+dz*Vv.y]};
const inside0=(x,z)=>{const[sm,tm]=loc(x,z),a=sm/A,b=tm/B;return Math.hypot(a,b)/outline0(Math.atan2(b,a))};
// front face of the tree foot (metres, island frame): the island stays in front of it
const back=new Map();
model.traverse(o=>{if(!o.isMesh||!/tree_sheet|trunk_panel/.test(o.name))return;const p=o.geometry.attributes.position;
 for(let i=0;i<p.count;i++){if(p.getY(i)>0.4)continue;const[sm,tm]=loc(p.getX(i),p.getZ(i));if(Math.abs(sm)>4||Math.abs(tm)>3)continue;
  const k=Math.round(sm*10);back.set(k,Math.max(back.has(k)?back.get(k):-9,tm))}});
const backAt=sm=>{const k=Math.round(sm*10);let m=-9;for(let d=-2;d<=2;d++)if(back.has(k+d))m=Math.max(m,back.get(k+d));return m};
const GAP=0.05;
// smoothed front-face profile of the trunk foot, gaps filled, ends eased away from the trunk
const bS=[],S0=-2.4,S1=2.4,DS=0.05;
for(let x=S0;x<=S1+1e-6;x+=DS){bS.push(backAt(x))}
{let last=null;for(let i=0;i<bS.length;i++){if(bS[i]>-8)last=bS[i];else if(last!==null)bS[i]=last-0.0}
 let nxt=null;for(let i=bS.length-1;i>=0;i--){if(bS[i]>-8)nxt=bS[i];else if(nxt!==null)bS[i]=nxt}
 for(let i=0;i<bS.length;i++)if(bS[i]<-8)bS[i]=0;}
const bSm=bS.map((v,i)=>{let a=0,n=0;for(let d=-6;d<=6;d++){const j=Math.min(bS.length-1,Math.max(0,i+d));a+=bS[j];n++}return Math.max(v,a/n)});
const bAt=x=>{const f=(Math.min(S1,Math.max(S0,x))-S0)/DS,i=Math.floor(f),t=f-i;return bSm[i]*(1-t)+(bSm[Math.min(bSm.length-1,i+1)])*t};
// organic depth: generous bay at the left, a waist, then a lobe that runs along the trunk, rounded ends
const SA=-2.05,SB=2.25,depth=x=>{const u=(x-(SA+SB)/2)/((SB-SA)/2);if(Math.abs(u)>=1)return 0;
 const cap=Math.sqrt(1-Math.pow(Math.abs(u),2.4));
 return cap*(0.55+0.75*Math.exp(-(((x+0.55)/0.85)**2))+0.42*Math.exp(-(((x-1.35)/0.55)**2))+0.05*Math.sin(x*4.1+0.7))};
const inReg=(x,z)=>{const[sm,tm]=loc(x,z);const b0=bAt(sm)+GAP;return tm>b0&&tm<b0+depth(sm)};
const dirW=th=>new THREE.Vector2(U.x*Math.cos(th)+Vv.x*Math.sin(th),U.y*Math.cos(th)+Vv.y*Math.sin(th));
const PP=spec.poly;const inPoly=(x,z)=>{let c=false;for(let i=0,j=PP.length-1;i<PP.length;j=i++){const[xi,zi]=PP[i],[xj,zj]=PP[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c&&x<6.54&&z>-6.54};
const C2=PP?(()=>{let sx=0,sz=0,n=0;for(let x=-7;x<7;x+=0.05)for(let z=-7;z<7;z+=0.05)if(inPoly(x,z)){sx+=x;sz+=z;n++}return new THREE.Vector2(sx/n,sz/n)})()
 :new THREE.Vector2(C.x,C.y).addScaledVector(U,-0.15).addScaledVector(Vv,bAt(-0.15)+GAP+depth(-0.15)*0.5);
const NA=720,Rb=new Float32Array(NA);
for(let i=0;i<NA;i++){const d=dirW(i/NA*Math.PI*2);let r=0;const test=PP?inPoly:inReg;while(r<4&&test(C2.x+d.x*(r+0.01),C2.y+d.y*(r+0.01)))r+=0.01;Rb[i]=Math.max(r,0.05)}
{const sm=new Float32Array(NA);for(let i=0;i<NA;i++){let a=0;const W_=PP?4:10;for(let d=-W_;d<=W_;d++)a+=Rb[(i+d+NA)%NA];sm[i]=a/(2*W_+1)}
 for(let i=0;i<NA;i++)Rb[i]=Math.min(Rb[i]+0.02,sm[i])}

const RbAt=th=>{let f=((th/(Math.PI*2))%1+1)%1*NA,i=Math.floor(f),t=f-i;return Rb[i%NA]*(1-t)+Rb[(i+1)%NA]*t};
const outline=th=>1;
const toW=(s_,t_)=>{const th=Math.atan2(t_,s_),rho=Math.hypot(s_,t_),d=dirW(th),r=RbAt(th)*rho;return new THREE.Vector2(C2.x+d.x*r,C2.y+d.y*r)};
function inside(x,z,m=1){const dx=x-C2.x,dz=z-C2.y,sm=dx*U.x+dz*U.y,tm=dx*Vv.x+dz*Vv.y;return Math.hypot(sm,tm)/(RbAt(Math.atan2(tm,sm))*m)}

// ---------- clearance from the sculpture (trunk sheets and panels)
const cell=0.12,grid=new Map();
model.traverse(o=>{if(!o.isMesh||!/tree_sheet|trunk_panel/.test(o.name))return;const p=o.geometry.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>2.4)continue;const x=p.getX(i),z=p.getZ(i);if(inside(x,z,1.6)>1)continue;
  const k=Math.floor(x/cell)+','+Math.floor(z/cell);(grid.get(k)||grid.set(k,[]).get(k)).push(x,y,z)}});
function clear(x,z,r,h){const n=Math.ceil(r/cell)+1,cx=Math.floor(x/cell),cz=Math.floor(z/cell);
 for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const a=grid.get((cx+i)+','+(cz+j));if(!a)continue;
  for(let q=0;q<a.length;q+=3){if(a[q+1]>FLOOR+h)continue;if(Math.hypot(a[q]-x,a[q+2]-z)<r)return false}}return true}

// ---------- 1. SAND BED
const PIT=FLOOR-0.05; // sand bed sits in a 50 mm deep pit cut into the stand floor
const sandH=(x,z)=>{const r=inside(x,z);if(r>=1)return PIT+0.001;
 const m=Math.pow(Math.max(0,1-r*r),1.3);
 const dune=0.026*m+0.010*m*fbm(x*0.9,0,z*0.9,3);
 const ripple=0.003*m*Math.sin((x*0.6+z*0.8)*38+6*fbm(x*1.5,1,z*1.5,2));
 return PIT+0.001+dune+ripple};
const holeR=[];
{const NR=46,NS=320,pos=[],col=[],idx=[];
 const c1=lin('#dcc199'),c2=lin('#c9a26c'),c3=lin('#e9d6b2'),tmp=new THREE.Color();
 for(let i=0;i<=NR;i++){const rho=i/NR;
  for(let j=0;j<NS;j++){const th=j/NS*Math.PI*2,o=outline(th)*rho;
   const w=toW(o*Math.cos(th),o*Math.sin(th));const y=i===NR?PIT+0.001:sandH(w.x,w.y);
   pos.push(w.x,y,w.y);
   const n=fbm(w.x*2.2,3,w.y*2.2,4),g=fbm(w.x*14,5,w.y*14,2);
   tmp.copy(c1).lerp(c2,THREE.MathUtils.clamp(0.5+n*1.6,0,1)).lerp(c3,THREE.MathUtils.clamp(g*1.4,0,0.55)*0.6);
   if(rho>0.9)tmp.lerp(c3,(rho-0.9)*4);col.push(tmp.r,tmp.g,tmp.b)}}
 for(let i=0;i<NR;i++)for(let j=0;j<NS;j++){const a=i*NS+j,b=i*NS+(j+1)%NS,c=(i+1)*NS+(j+1)%NS,d=(i+1)*NS+j;idx.push(a,b,c,a,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));m.receiveShadow=true;m.name='island_sand';scene.add(m);
 var sandMesh=m;}

// ---------- 1b. CUT THE PIT: rebuild the stand floor with the island outline as a hole, plus the pit walls
{const NS=320,ring=[];for(let j=0;j<NS;j++){const th=j/NS*Math.PI*2,w=toW(Math.cos(th),Math.sin(th));ring.push(w)}
 (window.__pitRings=window.__pitRings||[]).push(ring);
  // pit wall (50 mm) and a crisp edge line
  const wp=[],wi=[];ring.forEach(w=>{wp.push(w.x,FLOOR,w.y,w.x,PIT,w.y)});
  for(let j=0;j<NS;j++){const a=j*2,b=((j+1)%NS)*2;wi.push(a,b,b+1,a,b+1,a+1)}
  const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wg.setIndex(wi);wg.computeVertexNormals();
  const wm=new THREE.Mesh(wg,new THREE.MeshStandardMaterial({color:lin('#e9dfcb'),roughness:0.8,side:THREE.DoubleSide}));wm.receiveShadow=true;wm.castShadow=true;scene.add(wm);}
// ---------- 2. SANDSTONE BOULDERS
const rockPal=[['#9a7653','#6f4e35','#c7a77e'],['#8b6a52','#5e4535','#b9a089'],['#a08263','#73563e','#cdb08a'],['#7f7468','#5a5149','#aaa196']];
const rocks=[];
function makeRock(cx,cz,size,squash,rot,pal,detail=5){
 const g=new THREE.IcosahedronGeometry(1,detail),p=g.attributes.position,seed=R()*100,col=[];
 const cA=lin(pal[0]),cB=lin(pal[1]),cC=lin(pal[2]),tmp=new THREE.Color(),v=new THREE.Vector3();
 const sx=size*rr(0.9,1.25),sz=size*rr(0.75,1.05),sy=size*squash;
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);
  let r=1+0.34*fbm(v.x*1.1+seed,v.y*1.1,v.z*1.1,4)+0.07*fbm(v.x*4+seed,v.y*4,v.z*4,3);
  {const q=Math.abs(noise(v.x*1.7+seed,v.y*1.7,v.z*1.7));r+=0.16*(q*q)-0.05;} // blocky fracture planes
  r=Math.round(r*14)/14*0.35+r*0.65; // faint faceting
  r-=0.06*Math.abs(noise(v.x*5+seed,v.y*7,v.z*5));           // weathered cracks
  const strata=Math.sin((v.y*9+2.2*fbm(v.x*1.5+seed,v.y,v.z*1.5,2))*1.0);
  r+=0.018*strata;                                           // sedimentary layering
  v.multiplyScalar(r);if(v.y<-0.35)v.y=-0.35+(v.y+0.35)*0.15; // seated base
  const t=THREE.MathUtils.clamp(0.5+0.9*fbm(v.x*2+seed,v.y*3,v.z*2,3),0,1);
  tmp.copy(cA).lerp(cB,1-t).lerp(cC,THREE.MathUtils.clamp(strata*0.5+0.1,0,0.6)*0.5);
  const cav=THREE.MathUtils.clamp(1-r,0,0.3);tmp.multiplyScalar(1-cav*1.6);
  if(v.y>0.35)tmp.lerp(lin('#d6bd94'),Math.min(0.45,(v.y-0.35)*0.9)); // dust on top
  col.push(tmp.r,tmp.g,tmp.b);p.setXYZ(i,v.x*sx,v.y*sy,v.z*sz)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.93}));
 const y=sandH(cx,cz)+0.35*sy*0.55;m.position.set(cx,y,cz);m.rotation.set(rr(-0.12,0.12),rot,rr(-0.12,0.12));
 m.castShadow=m.receiveShadow=true;m.name='island_rock';scene.add(m);rocks.push({x:cx,z:cz,r:Math.max(sx,sz)*1.1,h:sy*1.2});return m}
function okRock(x,z,r){if(inside(x,z)>0.86)return false;if(!clear(x,z,r+0.05,1.2))return false;for(const k of rocks)if(Math.hypot(k.x-x,k.z-z)<(k.r+r)*0.78)return false;return true}
// hero cluster front-centre (as in the reference), then supporting rocks
const hero=[[0.02,0.30,0.56,0.62,0],[0.30,0.42,0.40,0.70,1],[-0.22,0.50,0.30,0.75,2],[-0.60,-0.08,0.36,0.6,3],[0.66,0.12,0.32,0.66,0],[0.42,-0.38,0.26,0.7,1],[0.12,0.68,0.18,0.7,2]];
for(const [s,t,sz0,sq,pi] of (PP?hero.slice(0,spec.rocks||4):hero)){const sz=sz0*SC,w=toW(s,t);if(okRock(w.x,w.y,sz))makeRock(w.x,w.y,sz,sq,R()*6.28,rockPal[pi])}
for(let n=0,tries=0;n<Math.round(11*SC)&&tries<400;tries++){const th=R()*6.28,rho=Math.sqrt(R())*0.8,o=outline(th)*rho,w=toW(o*Math.cos(th),o*Math.sin(th)),sz=rr(0.08,0.17)*Math.max(0.7,SC);
 if(okRock(w.x,w.y,sz)){makeRock(w.x,w.y,sz,rr(0.55,0.8),R()*6.28,rockPal[Math.floor(R()*4)],4);n++}}

// ---------- 3. GRAVEL AND PEBBLES (instanced)
{const pg=new THREE.IcosahedronGeometry(1,2),pp=pg.attributes.position,v=new THREE.Vector3();
 for(let i=0;i<pp.count;i++){v.fromBufferAttribute(pp,i);v.multiplyScalar(1+0.25*noise(v.x*2.3,v.y*2.3,v.z*2.3));v.y*=0.6;pp.setXYZ(i,v.x,v.y,v.z)}pg.computeVertexNormals();
 const N=Math.round(1400*SC*SC),im=new THREE.InstancedMesh(pg,new THREE.MeshStandardMaterial({roughness:0.9}),N),d=new THREE.Object3D(),c=new THREE.Color();
 const pal=['#8d7660','#a89580','#6e5f52','#c2ab8c','#7a6a5c','#b59c7c'].map(lin);let k=0;
 for(let tries=0;k<N&&tries<20000;tries++){
  let x,z;if(R()<0.55&&rocks.length){const rk=rocks[Math.floor(R()*rocks.length)],a=R()*6.28,dd=rk.r*rr(0.85,1.7);x=rk.x+Math.cos(a)*dd;z=rk.z+Math.sin(a)*dd}
  else{const th=R()*6.28,rho=Math.sqrt(R())*0.97,o=outline(th)*rho,w=toW(o*Math.cos(th),o*Math.sin(th));x=w.x;z=w.y}
  if(inside(x,z)>0.98||!clear(x,z,0.04,0.1))continue;let hit=false;for(const rk of rocks)if(Math.hypot(rk.x-x,rk.z-z)<rk.r*0.72){hit=true;break}if(hit)continue;
  const s=R()<0.85?rr(0.008,0.022):rr(0.025,0.05);d.position.set(x,sandH(x,z)+s*0.2,z);d.rotation.set(R()*0.6,R()*6.28,R()*0.6);d.scale.set(s*rr(0.8,1.3),s,s*rr(0.8,1.2));d.updateMatrix();
  im.setMatrixAt(k,d.matrix);im.setColorAt(k,c.copy(pal[Math.floor(R()*pal.length)]).multiplyScalar(rr(0.85,1.1)));k++}
 im.count=k;im.castShadow=true;im.receiveShadow=true;scene.add(im)}

// ---------- shared helpers: tapered branches and leaf instances
const wood={pos:[],idx:[],col:[]};
function tube(pts,r0,r1,colA,colB,seg=7){const n=pts.length,base=wood.pos.length/3;let nrm=new THREE.Vector3(1,0,0);const T=new THREE.Vector3(),Bn=new THREE.Vector3(),tmp=new THREE.Vector3();
 for(let i=0;i<n;i++){T.subVectors(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]).normalize();
  Bn.crossVectors(T,nrm);if(Bn.lengthSq()<1e-6)Bn.crossVectors(T,new THREE.Vector3(0,0,1));Bn.normalize();nrm.crossVectors(Bn,T).normalize();
  const t=i/(n-1),r=r0+(r1-r0)*Math.pow(t,0.8),cc=colA.clone().lerp(colB,t);
  for(let j=0;j<seg;j++){const a=j/seg*Math.PI*2;tmp.copy(pts[i]).addScaledVector(nrm,Math.cos(a)*r).addScaledVector(Bn,Math.sin(a)*r);wood.pos.push(tmp.x,tmp.y,tmp.z);
   const bark=0.88+0.18*noise(tmp.x*40,tmp.y*60,tmp.z*40);wood.col.push(cc.r*bark,cc.g*bark,cc.b*bark)}}
 for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=base+i*seg+j,b=base+i*seg+(j+1)%seg,c=base+(i+1)*seg+(j+1)%seg,d=base+(i+1)*seg+j;wood.idx.push(a,b,c,a,c,d)}}
function curve(a,dir,len,bend,steps=8,droop=0){const pts=[a.clone()],p=a.clone(),d=dir.clone().normalize();const axis=new THREE.Vector3(R()-0.5,0,R()-0.5).normalize();
 for(let i=1;i<=steps;i++){d.applyAxisAngle(axis,bend/steps);d.y-=droop/steps;d.normalize();p.addScaledVector(d,len/steps);pts.push(p.clone())}return pts}
// leaf geometries
function leafGeo(w,pointed){const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(w,0.35,0,1);s.quadraticCurveTo(-w,0.35,0,0);
 const g=new THREE.ShapeGeometry(s,4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i);p.setZ(i,-0.12*y*y+0.08*x*x*(pointed?2:1))}g.computeVertexNormals();return g}
const leafSets=[];
function leafSet(geo,mat,max){const im=new THREE.InstancedMesh(geo,mat,max);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(max*3),3);im.count=0;im.castShadow=true;im.receiveShadow=true;leafSets.push(im);scene.add(im);return im}
const leafMat=new THREE.MeshStandardMaterial({roughness:0.75,side:THREE.DoubleSide});
const LS_broad=leafSet(leafGeo(0.42,false),leafMat,26000);
const LS_fine=leafSet(leafGeo(0.22,true),leafMat,60000);
const dummy=new THREE.Object3D(),cc=new THREE.Color();
function addLeaf(im,pos,out,size,color){if(im.count>=im.instanceMatrix.count)return;dummy.position.copy(pos);
 const tgt=pos.clone().add(out.clone().multiplyScalar(0.6)).add(new THREE.Vector3(R()-0.5,R()*0.6-0.1,R()-0.5));dummy.lookAt(tgt);dummy.rotateZ(R()*6.28);dummy.rotateX(rr(-0.5,0.5));
 dummy.scale.setScalar(size);dummy.updateMatrix();im.setMatrixAt(im.count,dummy.matrix);im.setColorAt(im.count,color);im.count++}

// ---------- 4. SHRUBS (three species)
const species={
 saltbush:{leaf:LS_broad,size:[0.028,0.042],cols:['#8f9a6d','#a3ac80','#7d8a5c','#b2b48d'],stem:'#6b5642',density:5200},
 sidr:{leaf:LS_broad,size:[0.032,0.048],cols:['#4f6b36','#5f7d3e','#3f5a2b','#6e8a48'],stem:'#5a4433',density:4600},
 rimth:{leaf:LS_fine,size:[0.036,0.058],cols:['#7f8f55','#93a062','#6c7c46','#a7ad73'],stem:'#7a6550',density:6500}};
const flowers=[];
function shrub(x,z,w,h,sp){const S=species[sp],base=new THREE.Vector3(x,sandH(x,z)-0.01,z),ctr=base.clone();ctr.y+=h*0.55;
 const nL=Math.max(450,Math.round(S.density*w*w*h*1.6)),cols=S.cols.map(lin),sa=lin(S.stem),sb=sa.clone().multiplyScalar(1.15);
 const stems=6+Math.floor(w*14);
 for(let i=0;i<stems;i++){const a=R()*6.28,d=new THREE.Vector3(Math.cos(a)*rr(0.3,0.9),1,Math.sin(a)*rr(0.3,0.9));
  const pts=curve(base,d,h*rr(0.55,0.9),rr(-0.5,0.5),6,0.1);tube(pts,0.006+w*0.012,0.002,sa,sb,5);
  const tip=pts[pts.length-1];for(let k=0;k<3;k++){const p2=curve(tip,new THREE.Vector3(R()-0.5,0.6,R()-0.5),h*rr(0.15,0.3),rr(-0.6,0.6),4,0.1);tube(p2,0.003,0.0012,sb,sb,4)}}
 for(let i=0;i<nL;i++){// leaves in a lumpy dome shell, denser outside
  const th=R()*6.28,ph=Math.acos(rr(-0.25,1)),shell=Math.pow(R(),0.35);
  const lump=1+0.22*fbm(Math.cos(th)*2+x*3,Math.cos(ph)*2,Math.sin(th)*2+z*3,3);
  const o=new THREE.Vector3(Math.sin(ph)*Math.cos(th)*w*0.5,Math.cos(ph)*h*0.55,Math.sin(ph)*Math.sin(th)*w*0.5).multiplyScalar(shell*lump);
  const p=ctr.clone().add(o);if(p.y<base.y+0.03)p.y=base.y+0.03+R()*0.04;if(inside(p.x,p.z)>1.02)continue;if(!clear(p.x,p.z,0.03,p.y-FLOOR+0.05))continue;
  const c=cols[Math.floor(R()*cols.length)].clone().multiplyScalar(0.55+0.5*shell);addLeaf(S.leaf,p,o.clone().normalize(),rr(...S.size),c)}
 if(sp==='saltbush'||sp==='rimth')for(let i=0;i<Math.round(60*w);i++){const th=R()*6.28,ph=Math.acos(rr(0.1,1));
  flowers.push(ctr.clone().add(new THREE.Vector3(Math.sin(ph)*Math.cos(th)*w*0.52,Math.cos(ph)*h*0.56,Math.sin(ph)*Math.sin(th)*w*0.52)))}}

// ---------- 5. SMALL GHAF-STYLE TREES (twisted trunk, drooping fine foliage)
function tree(x,z,H,lean){window.buildGhaf(THREE,scene,{x,y:sandH(x,z)-0.01,z,H,lean,R,noise,clear:(px,pz,py)=>clear(px,pz,0.05,py-FLOOR+0.1)})}

// ---------- 6. DRY GRASS TUFTS
const blades={pos:[],col:[],idx:[]};
function tuft(x,z,h,n){const y0=sandH(x,z)-0.005,c1=lin('#c8b487'),c2=lin('#9a8a5c'),c3=lin('#a6a26a');
 for(let i=0;i<n;i++){const a=R()*6.28,lean=rr(0.15,0.75),len=h*rr(0.6,1.1),w=rr(0.004,0.007),base=blades.pos.length/3;
  const dx=Math.cos(a),dz=Math.sin(a),px=x+dx*rr(0,0.03),pz=z+dz*rr(0,0.03),cb=c2.clone().lerp(c3,R()),ct=c1.clone().multiplyScalar(rr(0.9,1.1));
  for(let k=0;k<=4;k++){const t=k/4,bend=lean*t*t,yy=y0+len*t*(1-0.35*bend),ox=dx*len*bend*0.6,oz=dz*len*bend*0.6,ww=w*(1-t*0.9);
   blades.pos.push(px+ox-dz*ww,yy,pz+oz+dx*ww,px+ox+dz*ww,yy,pz+oz-dx*ww);const cc2=cb.clone().lerp(ct,t);blades.col.push(cc2.r,cc2.g,cc2.b,cc2.r,cc2.g,cc2.b)}
  for(let k=0;k<4;k++){const q=base+k*2;blades.idx.push(q,q+1,q+3,q,q+3,q+2)}}}

// ---------- layout
function free(x,z,r,h){if(inside(x,z)>0.82||!clear(x,z,r,h))return false;for(const k of rocks)if(Math.hypot(k.x-x,k.z-z)<k.r*0.8+r*0.4)return false;return true}
// trees at the two ends of the island
(spec.trees||[[-0.78,0.18,1.75,[0.15,-0.1]],[0.80,-0.05,1.35,[-0.12,0.08]]]).forEach(([s,t,H,l])=>{const w=toW(s,t);tree(w.x,w.y,H,new THREE.Vector2(...l))});
// shrubs: hug the rocks and the tree foot, leave the hero rocks readable
const shrubPlan=[[-0.35,0.55,0.55,0.45,'sidr'],[0.52,0.48,0.42,0.38,'saltbush'],[-0.05,-0.15,0.5,0.55,'rimth'],[0.32,-0.62,0.45,0.42,'saltbush'],
 [-0.55,-0.5,0.4,0.36,'sidr'],[0.88,0.42,0.32,0.3,'rimth'],[-0.92,-0.25,0.36,0.32,'saltbush'],[-0.22,0.82,0.3,0.24,'saltbush'],[0.62,-0.18,0.34,0.4,'sidr'],[-0.68,0.62,0.28,0.25,'rimth']];
for(const [s,t,w0,h0,sp] of shrubPlan.slice(0,spec.shrubs||10)){const w=w0*Math.max(0.65,SC),h=h0*Math.max(0.7,SC);let p=toW(s,t),ok=free(p.x,p.y,w*0.45,h);for(let k=0;!ok&&k<30;k++){p=toW(s+rr(-0.18,0.18),t+rr(-0.18,0.18));ok=free(p.x,p.y,w*0.45,h)}if(ok)shrub(p.x,p.y,w,h,sp)}
for(let n=0,tries=0;n<Math.round(9*SC)&&tries<300;tries++){const th=R()*6.28,rho=Math.sqrt(R())*0.85,o=outline(th)*rho,w=toW(o*Math.cos(th),o*Math.sin(th)),ww=rr(0.16,0.26);if(free(w.x,w.y,ww*0.5,0.25)){shrub(w.x,w.y,ww,ww*rr(0.75,1),['saltbush','rimth','sidr'][n%3]);n++}}
for(let n=0,tries=0;n<Math.round(55*SC*SC)&&tries<900;tries++){const th=R()*6.28,rho=Math.pow(R(),0.4)*0.95,o=outline(th)*rho,w=toW(o*Math.cos(th),o*Math.sin(th));if(free(w.x,w.y,0.06,0.3)){tuft(w.x,w.y,rr(0.18,0.4)*(spec.grassH||1),Math.floor(rr(14,30)));n++}}

// tall grass band in the gap between the hero rocks and the trunk foot (front centre)
{let n=0,rj=[0,0,0];const tall=[];for(let tries=0;n<Math.round((spec.tallN||22)*SC*SC)&&tries<4000;tries++){const s_=rr(-0.6,0.6),t_=PP?rr(-0.9,0.9):rr(-0.98,-0.15),w=toW(s_,t_);if(tall.some(q=>Math.hypot(q.x-w.x,q.y-w.y)<0.12))continue;
  if(inside(w.x,w.y)>0.95){rj[0]++;continue}if(!clear(w.x,w.y,0.035,0.12)){rj[1]++;continue}let hit=false;for(const k of rocks)if(Math.hypot(k.x-w.x,k.z-w.y)<k.r*0.5){hit=true;break}if(hit){rj[2]++;continue}tall.push(w);
  if((window.__treeBases||[]).some(b=>Math.hypot(b[0]-w.x,b[1]-w.y)<b[2]))continue;tuft(w.x,w.y,rr(0.55,0.95)*(spec.grassH||1),Math.floor(rr(26,40)));n++;
  if(R()<0.45){const y0=sandH(w.x,w.y),hh=rr(0.75,1.05)*(spec.grassH||1),c=lin('#e6d6b0');for(let k=0;k<Math.floor(rr(2,5));k++){// seed plumes
    const a=R()*6.28,lean=rr(0.05,0.18),bx=w.x+Math.cos(a)*lean*0.3,bz=w.y+Math.sin(a)*lean*0.3;flowers.push(new THREE.Vector3(bx,y0+hh,bz));
    const base=blades.pos.length/3;for(let q=0;q<=6;q++){const t=q/6,yy=y0+hh*(0.82+0.18*t),ww=0.012*Math.sin(Math.PI*t)+0.002;
     blades.pos.push(bx-ww,yy,bz,bx+ww,yy,bz);blades.col.push(c.r,c.g,c.b,c.r,c.g,c.b)}for(let q=0;q<6;q++){const p=base+q*2;blades.idx.push(p,p+1,p+3,p,p+3,p+2)}
    const sb=blades.pos.length/3,c2=lin('#b9a77a');for(let q=0;q<=4;q++){const t=q/4,yy=y0+hh*0.82*t;blades.pos.push(bx-0.002,yy,bz,bx+0.002,yy,bz);blades.col.push(c2.r,c2.g,c2.b,c2.r,c2.g,c2.b)}for(let q=0;q<4;q++){const p=sb+q*2;blades.idx.push(p,p+1,p+3,p,p+3,p+2)}}}}
 }
// ---------- build merged meshes
{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(wood.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(wood.col,3));g.setIndex(wood.idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.95}));m.castShadow=m.receiveShadow=true;scene.add(m)}
{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(blades.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(blades.col,3));g.setIndex(blades.idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.9,side:THREE.DoubleSide}));m.castShadow=true;scene.add(m)}
{const fg=new THREE.SphereGeometry(1,6,4),im=new THREE.InstancedMesh(fg,new THREE.MeshStandardMaterial({roughness:0.6}),flowers.length),c=[lin('#efe3a6'),lin('#f4f0de'),lin('#e8c97a')];
 flowers.forEach((p,i)=>{dummy.position.copy(p);dummy.rotation.set(0,0,0);dummy.scale.setScalar(rr(0.0028,0.0048));dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);im.setColorAt(i,c[i%3])});scene.add(im)}
for(const im of leafSets){im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}
// soft contact shading: darken sand under rocks and plants
{const g=sandMesh.geometry,p=g.attributes.position,c=g.attributes.color;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let o=0;for(const k of rocks){const d=Math.hypot(k.x-x,k.z-z)/k.r;if(d<1.3)o=Math.max(o,(1.3-d)/1.3)}
  const f=1-0.35*o;c.setXYZ(i,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*f)}c.needsUpdate=true}
window.__islandMeshes=(window.__islandMeshes||0)+1;
return{leaves:LS_broad.count+LS_fine.count,rocks:rocks.length};
};
window.buildPitFloor=function(THREE,scene,model){let floor=null;model.traverse(o=>{if(o.isMesh&&o.name==='floor')floor=o});if(!floor)return;
 const p=floor.geometry.attributes.position,pts=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(Math.hypot(x,z)>5.5)pts.push([Math.atan2(z,x),x,z])}
 pts.sort((a,b)=>a[0]-b[0]);const shape=new THREE.Shape(),uniq=[];
 for(const q of pts){const l=uniq[uniq.length-1];if(!l||Math.hypot(l[1]-q[1],l[2]-q[2])>1e-4)uniq.push(q)}
 uniq.forEach((q,i)=>i?shape.lineTo(q[1],-q[2]):shape.moveTo(q[1],-q[2]));
 for(const ring of window.__pitRings||[]){const h=new THREE.Path();ring.forEach((w,j)=>j?h.lineTo(w.x,-w.y):h.moveTo(w.x,-w.y));shape.holes.push(h)}
 const g=new THREE.ShapeGeometry(shape,1);g.rotateX(-Math.PI/2);g.translate(0,0.1,0);
 const nf=new THREE.Mesh(g,floor.material);nf.receiveShadow=true;nf.name='floor_with_pit';scene.add(nf);floor.visible=false};
})();
