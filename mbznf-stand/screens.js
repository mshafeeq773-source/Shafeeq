// LED screens along the back and right walls: floor to ceiling, top edge follows the ceiling,
// rounded top ends, wrapped round the back corner on a 0.9 m radius. Placeholder nature content.
window.buildScreens=function(THREE,scene){
 const FLOOR=0.1,TH=0.065,RR=0.45,U={time:{value:0}};
 const led=new THREE.MeshStandardMaterial({color:new THREE.Color('#3a3b3e').convertSRGBToLinear(),roughness:0.4,metalness:0.05,emissive:new THREE.Color('#1c1d1f').convertSRGBToLinear(),side:THREE.DoubleSide});
 const frame=new THREE.MeshStandardMaterial({color:new THREE.Color('#1f2022'),roughness:0.6,side:THREE.DoubleSide});
 // arch holes for the two openings (largest reveal layer: 0.96 half width, spring 1.35, crown 2.71 above floor)
 const OP=[{ax:'x',c:0.32},{ax:'z',c:-1.82}],HW=0.96,SPR=1.35,CR=2.71;
 const archTop=u=>FLOOR+SPR+(CR-SPR)*Math.sqrt(Math.max(0,1-(u/HW)**2));
 const cut=m=>{m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWs;').replace('#include <project_vertex>','#include <project_vertex>\nvWs=(modelMatrix*vec4(transformed,1.0)).xyz;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWs;\nbool inArch(float u,float y){if(abs(u)>0.960)return false;return y<1.450+1.360*sqrt(max(0.0,1.0-(u/0.960)*(u/0.960)));}')
    .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vWs.x>6.3&&inArch(vWs.z-0.32,vWs.y))discard;\nif(vWs.z<-6.3&&inArch(vWs.x+1.82,vWs.y))discard;')};m.needsUpdate=true};

 const tx=new THREE.TextureLoader().load('wide_screen.jpg');tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;tx.wrapS=tx.wrapT=THREE.ClampToEdgeWrapping;
 led.dispose&&0;const ledTex=new THREE.MeshBasicMaterial({map:tx,toneMapped:false,side:THREE.DoubleSide});
 cut(ledTex);cut(frame);
 for(const key in window.SCREENS){
  const S=window.SCREENS[key],n=S.length;
  // arc length, inward normal (towards the stand centre)
  const L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]));const tot=L[n-1];
  const nrm=S.map((p,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(n-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz);let nx=-tz/l,nz=tx/l;if(nx*-p[0]+nz*-p[1]<0){nx=-nx;nz=-nz}return[nx,nz]});
  const top=S.map((p,i)=>{const e=Math.min(L[i],tot-L[i]);let y=p[2];if(e<RR)y-=RR-Math.sqrt(Math.max(0,RR*RR-(RR-e)**2));return y});
  const NV=40,fp=[],fu=[],fi=[],bp=[],bi=[];
  // LED face
  for(let i=0;i<n;i++)for(let j=0;j<=NV;j++){const v=j/NV,y=FLOOR+(top[i]-FLOOR)*v;fp.push(S[i][0]+nrm[i][0]*0.005,y,S[i][1]+nrm[i][1]*0.005);fu.push(L[i]/tot,Math.min(1,(y-FLOOR)/(tot*286/2576)))}
  for(let i=0;i<n-1;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;fi.push(a,b,b+1,a,b+1,a+1)}
  // housing: thin dark rim round top edge and ends, back cabinet
  const ring=[];for(let i=0;i<n;i++)ring.push([S[i][0],top[i],S[i][1],i]);
  const add=(a,b,c,d)=>{const k=bp.length/3;[a,b,c,d].forEach(q=>bp.push(...q));bi.push(k,k+1,k+2,k,k+2,k+3)};
  const P=(i,y,o)=>[S[i][0]-nrm[i][0]*o,y,S[i][1]-nrm[i][1]*o];
  for(let i=0;i<n-1;i++){add(P(i,top[i],0),P(i+1,top[i+1],0),P(i+1,top[i+1],TH),P(i,top[i],TH));add(P(i,FLOOR,TH),P(i+1,FLOOR,TH),P(i+1,top[i+1],TH),P(i,top[i],TH))}
  for(const i of[0,n-1])add(P(i,FLOOR,0),P(i,top[i],0),P(i,top[i],TH),P(i,FLOOR,TH));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));g.setIndex(fi);g.computeVertexNormals();
  const m=new THREE.Mesh(g,ledTex);m.name='screen_'+key;scene.add(m);
  const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));g2.setIndex(bi);g2.computeVertexNormals();
  const m2=new THREE.Mesh(g2,frame);m2.material.side=THREE.DoubleSide;m2.castShadow=true;scene.add(m2)}
 for(const op of OP){const pos=[],idx=[];const W=(u,y,d)=>op.ax==='x'?[d,y,op.c+u]:[op.c+u,y,-d];const ring=[];
  for(let i=0;i<=20;i++)ring.push([-HW,FLOOR+SPR*i/20]);for(let i=1;i<60;i++){const a=Math.PI-Math.PI*i/60;ring.push([HW*Math.cos(a),FLOOR+SPR+(CR-SPR)*Math.sin(a)])}for(let i=20;i>=0;i--)ring.push([HW,FLOOR+SPR*i/20]);
  ring.forEach(([u,y])=>{pos.push(...W(u,y,6.495),...W(u,y,6.575))});for(let i=0;i<ring.length-1;i++){const a=i*2;idx.push(a,a+2,a+3,a,a+3,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();scene.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:new THREE.Color('#1f2022'),roughness:0.6,side:THREE.DoubleSide})))}
 const t0=performance.now();(function tick(){U.time.value=(performance.now()-t0)/1000;requestAnimationFrame(tick)})();
};
