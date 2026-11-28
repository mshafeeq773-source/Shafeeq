// Detailed miniature ghaf (Prosopis cineraria): braided multi-strand trunk with flared roots,
// sinuous limbs that split into branches and twigs, each twig ending in a puff of fine
// bipinnate sprigs; the puffs together form a wide, slightly drooping umbrella crown.
window.buildGhaf=function(THREE,scene,o){
 const R=o.R,rr=(a,b)=>a+(b-a)*R(),H=o.H,lin=h=>new THREE.Color(h).convertSRGBToLinear();
 const base=new THREE.Vector3(o.x,o.y,o.z),up=new THREE.Vector3(0,1,0);
 // ---------- bark geometry (one merged mesh per tree)
 const bp=[],bc=[],bi=[];
 const cDark=lin('#4a3626'),cMid=lin('#6b4f37'),cLight=lin('#8f7052');
 function frames(P){const n=P.length,T=[],N=[],B=[];let nr=new THREE.Vector3(1,0,0);
  for(let i=0;i<n;i++){const t=new THREE.Vector3().subVectors(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)]).normalize();
   let b=new THREE.Vector3().crossVectors(t,nr);if(b.lengthSq()<1e-8)b=new THREE.Vector3().crossVectors(t,new THREE.Vector3(0,0,1));b.normalize();nr=new THREE.Vector3().crossVectors(b,t).normalize();T.push(t);N.push(nr.clone());B.push(b)}return{T,N,B}}
 function tube(P,rad,seg,seed){const n=P.length,{N,B}=frames(P),b0=bp.length/3;let L=0;
  for(let i=0;i<n;i++){if(i)L+=P[i].distanceTo(P[i-1]);const r=rad(i/(n-1));
   for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    // furrowed bark: radial ridges that drift along the length
    const furrow=0.5+0.5*Math.cos(a*5+L*9+seed*7),k=0.92+0.08*furrow;
    const v=P[i].clone().addScaledVector(N[i],c*r*k).addScaledVector(B[i],s*r*k);bp.push(v.x,v.y,v.z);
    const n2=o.noise(v.x*30+seed,v.y*55,v.z*30),col=cDark.clone().lerp(cMid,furrow).lerp(cLight,Math.max(0,n2)*0.9+0.15*furrow);bc.push(col.r,col.g,col.b)}}
  for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=b0+i*(seg+1)+j,b=a+1,c=a+seg+2,d=a+seg+1;bi.push(a,b,c,a,c,d)}
  // cap the open end
  const e=P[n-1],ci=bp.length/3;bp.push(e.x,e.y,e.z);bc.push(cMid.r,cMid.g,cMid.b);for(let j=0;j<seg;j++){const a=b0+(n-1)*(seg+1)+j;bi.push(a,a+1,ci)}}
 function bez(A,c1,c2,B,n){const P=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;P.push(new THREE.Vector3().addScaledVector(A,u*u*u).addScaledVector(c1,3*u*u*t).addScaledVector(c2,3*u*t*t).addScaledVector(B,t*t*t))}return P}
 // sinuous path from A to B leaving A along dirA
 function path(A,dirA,B,wob,n=14){const d=B.clone().sub(A),L=d.length(),side=new THREE.Vector3().crossVectors(d,up).normalize();if(side.lengthSq()<1e-6)side.set(1,0,0);
  const c1=A.clone().addScaledVector(dirA,L*0.38).addScaledVector(side,L*wob*rr(-1,1));
  const c2=B.clone().addScaledVector(d,-0.32).addScaledVector(side,L*wob*rr(-1,1)).addScaledVector(up,L*rr(-0.05,0.12));
  return bez(A,c1,c2,B,n)}
 // braid: several strands twisting round a path
 function braid(P,ns,rS,spread,turns,seed){const n=P.length,{N,B}=frames(P);
  for(let k=0;k<ns;k++){const Q=[];for(let i=0;i<n;i++){const t=i/(n-1),a=k/ns*Math.PI*2+turns*Math.PI*2*t+seed,s=spread(t);
    Q.push(P[i].clone().addScaledVector(N[i],Math.cos(a)*s).addScaledVector(B[i],Math.sin(a)*s))}
   tube(Q,t=>rS(t)*(0.9+0.2*((k*37)%5)/5),9,seed+k)}}

 // ---------- crown plan: puff centres over a wide, low dome
 const Ht=0.36*H,CY=0.74*H,RX=0.62*H,RZ=0.56*H,RY=0.22*H;
 const lean=new THREE.Vector3(o.lean.x,0,o.lean.y).multiplyScalar(H*0.35);
 const F=base.clone().add(lean).add(new THREE.Vector3(0,Ht,0));
 const NP=o.puffs||28,puffs=[];
 for(let i=0;i<NP;i++){const az=i*2.39996+rr(-0.25,0.25),w=Math.min(1,Math.sqrt((i+0.6)/NP)*rr(0.9,1.08));
  const p=new THREE.Vector3(base.x+lean.x*1.3+Math.cos(az)*RX*w,base.y+CY+RY*Math.sqrt(Math.max(0,1-w*w))*0.95-0.08*H*w*w*w+rr(-0.03,0.03)*H,base.z+lean.z*1.3+Math.sin(az)*RZ*w);
  puffs.push({p,r:H*rr(0.12,0.17)*(1.05-0.2*w),az:Math.atan2(p.z-F.z,p.x-F.x),w})}
 // ---------- trunk: 5 braided strands on an S-curved spine, flared into roots
 const sw=new THREE.Vector3(R()-0.5,0,R()-0.5).normalize().multiplyScalar(0.09*H);
 const spine=bez(base.clone().add(new THREE.Vector3(0,-0.03,0)),base.clone().add(sw).add(new THREE.Vector3(0,Ht*0.4,0)),F.clone().sub(sw).add(new THREE.Vector3(0,-Ht*0.35,0)),F,24);
 // core tapers into the limbs; strands twist round it and gather at the fork
 tube(spine,t=>H*(0.026+0.042*(1-t)**2+0.035*(1-t)**6),16,1.3);
 braid(spine,7,t=>H*(0.018+0.016*(1-t)+0.014*(1-t)**5),t=>H*(0.014+0.042*(1-t)**1.5+0.035*(1-t)**6),1.1,0.7);
 braid(spine,4,t=>H*(0.012+0.01*(1-t)**3),t=>H*(0.02+0.035*(1-t)**2),-0.6,2.1);
 // surface roots diving into the sand
 for(let k=0;k<5;k++){const a=k/5*Math.PI*2+0.4+rr(-0.2,0.2),A=base.clone().add(new THREE.Vector3(Math.cos(a)*0.05*H,0.03*H,Math.sin(a)*0.05*H));
  const Bp=base.clone().add(new THREE.Vector3(Math.cos(a)*rr(0.14,0.22)*H,-0.04,Math.sin(a)*rr(0.14,0.22)*H));
  tube(path(A,new THREE.Vector3(Math.cos(a),-0.4,Math.sin(a)).normalize(),Bp,0.15,8),t=>0.018*H*(1-0.75*t),8,k*3.1)}
 {const g=new THREE.CircleGeometry(1,48,0,Math.PI*2);g.rotateX(-Math.PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),h=Math.pow(Math.max(0,1-r*r),1.6)*(0.9+0.2*o.noise(x*3,1,z*3));p.setXYZ(i,x*0.30*H*(1+0.15*o.noise(x*2,2,z*2)),h*0.055*H,z*0.26*H)}
  g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:lin('#d6b88a'),roughness:1}));m.position.copy(base).add(new THREE.Vector3(0,0.006,0));m.receiveShadow=true;scene.add(m)}
 // ---------- limbs > branches > twigs, grown towards the puffs
 const NL=4;puffs.sort((a,b)=>a.az-b.az);
 const groups=[...Array(NL)].map(()=>[]);const off=R()*NL|0;puffs.forEach((p,i)=>groups[(Math.floor(i*NL/puffs.length)+off)%NL].push(p));
 const tipsOut=[];
 const mean=g=>g.reduce((s,p)=>s.add(p.p),new THREE.Vector3()).multiplyScalar(1/g.length);
 groups.forEach((g,gi)=>{if(!g.length)return;const M=mean(g);
  const E1=F.clone().lerp(M,rr(0.42,0.52));E1.y=Math.min(E1.y+0.05*H,M.y-0.08*H);
  const dir0=M.clone().sub(F).setY(0).normalize().multiplyScalar(0.55).add(new THREE.Vector3(0,0.85,0)).normalize();
  const P1=path(F.clone().addScaledVector(dir0,-0.05*H),dir0,E1,0.18,16);
  braid(P1,2,t=>0.014*H*(1-0.35*t),t=>0.012*H*(1-0.7*t),0.6,gi*1.7);tube(P1,t=>H*(0.022-0.008*t),10,gi);
  const d1=P1[P1.length-1].clone().sub(P1[P1.length-3]).normalize();
  // split into 2-3 branches
  const nb=g.length>=7?3:2,sub=[...Array(nb)].map(()=>[]);g.forEach((p,i)=>sub[Math.floor(i*nb/g.length)].push(p));
  sub.forEach((s,si)=>{if(!s.length)return;const Ms=mean(s),E2=E1.clone().lerp(Ms,rr(0.48,0.6));E2.y=Math.min(E2.y,Ms.y-0.05*H);
   const P2=path(E1,d1,E2,0.22,12);tube(P2,t=>0.012*H*(1-0.4*t),8,gi*10+si);
   const d2=P2[P2.length-1].clone().sub(P2[P2.length-3]).normalize();
   s.forEach((pf,k)=>{const end=pf.p.clone().add(new THREE.Vector3(0,-pf.r*0.25,0));
    const P3=path(E2,d2,end,0.25,10);tube(P3,t=>0.0068*H*(1-0.55*t),6,gi*100+si*10+k);
    // a couple of side twiglets into the puff
    for(let q=0;q<3;q++){const a=R()*6.28,tip=end.clone().add(new THREE.Vector3(Math.cos(a)*pf.r*0.6,rr(-0.1,0.35)*pf.r,Math.sin(a)*pf.r*0.6));
     tube(path(P3[7],P3[8].clone().sub(P3[6]).normalize(),tip,0.2,6),t=>0.0035*H*(1-0.6*t),5,q*9+k)}
    tipsOut.push(pf)})})});
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));g.setAttribute('color',new THREE.Float32BufferAttribute(bc,3));g.setIndex(bi);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.92}));m.castShadow=m.receiveShadow=true;m.name='ghaf_wood';scene.add(m)}
 // ---------- foliage: bipinnate sprigs (stem + 6 pairs of tiny leaflets), instanced
 if(!window.__ghafSprig){const pos=[],idx=[];const quad=(a,b,c,d)=>{const i=pos.length/3;pos.push(...a,...b,...c,...d);idx.push(i,i+1,i+2,i,i+2,i+3)};
  quad([-0.012,0,0],[0.012,0,0],[0.006,1,0],[-0.006,1,0]);
  for(let k=0;k<6;k++){const y=0.18+k*0.14,len=0.30-k*0.025,w=0.07;
   for(const s of[-1,1]){const tx=s*len*0.85,ty=y+len*0.5;quad([0,y,0],[s*len*0.45,y+len*0.25-w,0.02],[tx,ty,0],[s*len*0.4,y+len*0.25+w,-0.02])}}
  const tip=pos.length/3;pos.push(0,1,0, -0.08,1.18,0, 0.08,1.18,0);idx.push(tip,tip+2,tip+1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();window.__ghafSprig=g}
 const cols=['#46552b','#56662f','#647338','#727f43','#86904f','#9aa060'].map(lin);
 const nPer=o.sprigs||380,count=tipsOut.length*nPer;
 const im=new THREE.InstancedMesh(window.__ghafSprig,new THREE.MeshStandardMaterial({roughness:0.78,side:THREE.DoubleSide}),count);
 im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(count*3),3);
 const d=new THREE.Object3D(),q=new THREE.Quaternion(),c=new THREE.Color();let k=0;
 for(const pf of tipsOut){for(let i=0;i<nPer;i++){
   // lumpy puff: biased to the outer shell, flattened underneath
   const th=R()*6.28,ph=Math.acos(rr(-0.55,1)),sh=Math.pow(R(),0.35),lump=1+0.25*o.noise(Math.cos(th)*2+pf.p.x*5,Math.cos(ph)*2,Math.sin(th)*2+pf.p.z*5);
   const dir=new THREE.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph)*0.72,Math.sin(ph)*Math.sin(th));
   const p=pf.p.clone().addScaledVector(dir,pf.r*sh*lump);
   if(o.clear&&!o.clear(p.x,p.z,p.y))continue;
   const out=dir.clone().normalize().multiplyScalar(0.8).add(new THREE.Vector3(rr(-0.4,0.4),rr(-0.15,0.45),rr(-0.4,0.4))).normalize();
   if(dir.y<-0.2)out.y-=0.6;out.normalize();
   q.setFromUnitVectors(up,out);d.quaternion.copy(q);d.rotateY(R()*6.28);d.position.copy(p);d.scale.setScalar(H*rr(0.03,0.046));d.updateMatrix();
   im.setMatrixAt(k,d.matrix);
   const light=Math.max(0,dir.y)*0.5+sh*0.5,ci=Math.min(cols.length-1,Math.floor(light*cols.length*rr(0.75,1.1)));
   c.copy(cols[ci]).multiplyScalar(0.55+0.5*sh);im.setColorAt(k,c);k++}}
 im.count=k;im.castShadow=true;im.receiveShadow=true;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;im.name='ghaf_foliage';scene.add(im);
 (window.__treeBases=window.__treeBases||[]).push([o.x,o.z,0.32*H]);return k};
