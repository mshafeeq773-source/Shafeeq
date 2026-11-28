// Side wall extensions (supported version): close the far end of each open side.
// Flat walls under the header, same fluted finish and flute pitch as the header; rounded end follows the opening.
window.buildWallExt=function(THREE,scene,mat,plain){
 const mk=(XC,TOP)=>{const X1=6.54,Y0=0.1,UP=3.95,R=(TOP-Y0)/2,YC=Y0+R,Z1=7.068,T=0.14;
  const s=new THREE.Shape();s.moveTo(XC,UP);s.lineTo(X1,UP);s.lineTo(X1,Y0);s.lineTo(XC,Y0);
  s.absarc(XC,YC,R,-Math.PI/2,Math.PI/2,false);s.lineTo(XC,UP);
  const g=new THREE.ExtrudeGeometry(s,{depth:T,bevelEnabled:false,curveSegments:96});g.translate(0,0,Z1-T);return g};
 // south side, east end
 const gs=mk(2.4,3.24),ps=gs.attributes.position,us=gs.attributes.uv;
 for(let i=0;i<ps.count;i++)us.setXY(i,573.06-16.673*ps.getX(i),ps.getY(i));
 // west side, north end: same shape, a = -z, depth into +x
 const gw=mk(2.4,3.38),pw=gw.attributes.position,uw=gw.attributes.uv;
 for(let i=0;i<pw.count;i++){const a=pw.getX(i),zl=pw.getZ(i);pw.setXYZ(i,-zl,pw.getY(i),-a);uw.setXY(i,805.06-16.673*(-a),pw.getY(i))}
 // mirrored: flip triangle winding so the normals face out again
 for(const at of [pw,uw]){const a=at.array,n=at.itemSize;for(let t=0;t<at.count;t+=3)for(let k=0;k<n;k++){const i1=(t+1)*n+k,i2=(t+2)*n+k,tmp=a[i1];a[i1]=a[i2];a[i2]=tmp}}
 gw.computeVertexNormals();
 // rounded corner shells, radius 0.53 like the header corner, flutes continue round the bend
 const RC=0.528,C=6.54,H0=0.1,H1=3.95;
 const cyl=()=>{const g=new THREE.CylinderGeometry(RC,RC,H1-H0,48,1,true,0,Math.PI/2);g.translate(C,(H0+H1)/2,C);return g};
 const cs=cyl(),pc=cs.attributes.position,uc=cs.attributes.uv;
 for(let i=0;i<pc.count;i++)uc.setXY(i,573.06-16.673*(C+uc.getX(i)*Math.PI/2*RC),pc.getY(i));
 const cw=cyl(),pq=cw.attributes.position,uq=cw.attributes.uv;
 for(let i=0;i<pq.count;i++){const s0=uq.getX(i)*Math.PI/2*RC,x=pq.getX(i),z=pq.getZ(i);pq.setXYZ(i,-z,pq.getY(i),-x);uq.setXY(i,805.06-16.673*(C+s0),pq.getY(i))}
 const ix=cw.index.array;for(let t=0;t<ix.length;t+=3){const a=ix[t+1];ix[t+1]=ix[t+2];ix[t+2]=a}
 cs.computeVertexNormals();cw.computeVertexNormals();
 for(const g of [cs,cw]){const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;scene.add(m)}
 for(const g of [gs,gw]){const m=new THREE.Mesh(g,[mat,plain]);m.castShadow=true;m.receiveShadow=true;m.name='wall_ext';scene.add(m)}
 return 2};
