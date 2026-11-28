// Curved corner wall at the open south-west corner (supported version).
// One fluted shell wraps the R 0.53 m corner; each open side keeps a large opening whose edge runs
// from the header edge, round a continuous-curvature end, into the floor (data: cornercurves.js).
window.buildCornerWall=function(THREE,scene,mat,plain){
 const CC=window.CORNER_CURVES,HH=7.0711,C=6.5411,RO=0.531,T=0.14,Y0=0.1,TOPY=4.0,INTOP=3.55;
 const S=CC.S,W=CC.W,tEndS=S.td+0.25,tEndW=W.td+0.25;
 const LS=tEndS-0.53,LA=Math.PI/2*RO,LW=tEndW-0.53,ST=LS+LA+LW,sc1=LS,sc2=LS+LA;
 // plan position at path s, d metres inward from the outer face
 function P(s,d){let x,z,nx,nz;
  if(s<=sc1){x=-HH+tEndS-s;z=HH;nx=0;nz=1}
  else if(s<=sc2){const a=(s-sc1)/RO;nx=-Math.sin(a);nz=Math.cos(a);x=-C+nx*RO;z=C+nz*RO}
  else{x=-HH;z=C-(s-sc2);nx=-1;nz=0}
  const off=0.001-d; return [x+nx*off,z+nz*off]}       // outer face 1 mm proud of the header so the edge is ours
 const tOf=s=>s<sc1?['S',tEndS-s]:s>sc2?['W',0.53+(s-sc2)]:null;
 const sOf=(side,t)=>side==='S'?tEndS-t:sc2+(t-0.53);
 function interp(arr,t){let lo=0,hi=arr.length-1;if(t<=arr[0][0])return arr[0][1];if(t>=arr[hi][0])return arr[hi][1];
  while(hi-lo>1){const m=(lo+hi)>>1;if(arr[m][0]<=t)lo=m;else hi=m}const a=arr[lo],b=arr[hi];return a[1]+(b[1]-a[1])*(t-a[0])/((b[0]-a[0])||1)}
 function open(s){const q=tOf(s);if(!q)return null;const D=CC[q[0]],t=q[1];if(t<=D.E[0])return null;
  let y0=t<D.tf?interp(D.lower,t):Y0, y1=t<D.td?interp(D.upper,t):interp(D.fb,t);
  if(y0-Y0<0.0015)y0=Y0; return [y0,Math.min(y1,TOPY),q[0],t]}
 const split=s=>s<=sc1?S.E[1]:s>=sc2?W.E[1]:S.E[1]+(W.E[1]-S.E[1])*(s-sc1)/LA;
 // column breaks: uniform + every sample of both edge curves (dense where the edge turns vertical)
 const br=[];for(let s=0;s<ST;s+=0.02)br.push(s);br.push(ST,sc1,sc2);
 for(const side of ['S','W']){const D=CC[side];for(const arr of [D.lower,D.upper,D.fb])for(const p of arr){const s=sOf(side,p[0]);if(s>=0&&s<=ST)br.push(s)}br.push(sOf(side,D.E[0]),sOf(side,D.tf),sOf(side,D.td))}
 br.sort((a,b)=>a-b);const cols=[];for(const s of br)if(!cols.length||s-cols[cols.length-1]>1e-6)cols.push(s);
 // flute mapping copied from the header mesh so the ribs run on without a seam
 function UV(s,y){if(s<=sc1){const x=-HH+tEndS-s;return [573.0597-16.67299*x,1.02908*y-0.12998]}
  if(s>=sc2){const z=C-(s-sc2);return [805.0597-16.67299*z,1.01319*y-0.06527]}
  const a=(s-sc1)/RO,f=a/(Math.PI/2);return [682.1194+8.83668*a,(1.02908*(1-f)+1.01319*f)*y-(0.12998*(1-f)+0.06527*f)]}
 function faces(d,maxY,flip,onlyRound){const pos=[],uv=[],idx=[];
  const v=(s,y)=>{const [x,z]=P(s,d);pos.push(x,y,z);uv.push(...UV(s,y));return pos.length/3-1};
  const iv=s=>{const o=open(s);if(!o){const m=split(s);return [[Y0,m],[m,Math.min(TOPY,maxY)]]}
   return [[Y0,o[0]],[Math.min(o[1],maxY),Math.min(TOPY,maxY)]]};
  for(let i=0;i<cols.length-1;i++){const sa=cols[i],sb=cols[i+1];
   if(onlyRound){const q=tOf((sa+sb)/2);if(q&&q[1]>CC[q[0]].td+0.01)continue}
   const A=iv(sa),B=iv(sb);
   for(let k=0;k<2;k++){const a=A[k],b=B[k];if(a[1]-a[0]<1e-5&&b[1]-b[0]<1e-5)continue;if(a[1]<a[0]||b[1]<b[0])continue;
    const p0=v(sa,a[0]),p1=v(sb,b[0]),p2=v(sa,a[1]),p3=v(sb,b[1]);
    flip?idx.push(p0,p2,p1,p1,p2,p3):idx.push(p0,p1,p2,p1,p3,p2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const g2=THREE.BufferGeometryUtils.mergeVertices(g,1e-6);g2.computeVertexNormals();return g2}
 // edge return (wall thickness) along each opening edge, floor -> extreme -> header edge
 function band(side){const D=CC[side],pts=[...D.lower].reverse().concat(D.upper.slice(1)),pos=[],idx=[];
  for(const p of pts){const s=sOf(side,p[0]);for(const d of [0,T]){const [x,z]=P(s,d);pos.push(x,p[1],z)}}
  const m=Math.floor(pts.length/3),p=pts[m],q=pts[m+1],tx=q[0]-p[0],ty=q[1]-p[1],L=Math.hypot(tx,ty);
  // in-plane normal of the edge curve; flip so it points into the opening
  let nt=ty/L,ny=-tx/L;const tt=p[0]+nt*0.05,yy=p[1]+ny*0.05,lo=tt<D.tf?interp(D.lower,tt):Y0,hi=tt<D.td?interp(D.upper,tt):interp(D.fb,tt);
  const inside=tt>D.E[0]&&yy>lo&&yy<hi;
  // a/b/c winding: geometric normal = (inner-outer) x (next-outer); decide by testing one triangle
  const A=new THREE.Vector3(pos[6*m],pos[6*m+1],pos[6*m+2]),B=new THREE.Vector3(pos[6*m+3],pos[6*m+4],pos[6*m+5]),Cn=new THREE.Vector3(pos[6*m+6],pos[6*m+7],pos[6*m+8]);
  const gn=new THREE.Vector3().subVectors(B,A).cross(new THREE.Vector3().subVectors(Cn,A));
  const s0=sOf(side,p[0]),s1=sOf(side,p[0]+nt*0.05);const [x0,z0]=P(s0,0),[x1,z1]=P(s1,0);
  const want=new THREE.Vector3((x1-x0),ny*0.05,(z1-z0));if(!inside)want.negate();
  const flipB=gn.dot(want)<0;
  for(let i=0;i<pts.length-1;i++){const a=2*i;flipB?idx.push(a,a+2,a+1,a+1,a+2,a+3):idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
 const add=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;o.name='corner_wall';scene.add(o)};
 add(faces(0,TOPY,true,false),mat);             // outer fluted face, normals outward
 add(faces(T,INTOP,false,true),mat);            // inner fluted face, normals into the stand
 add(band('S'),plain);add(band('W'),plain);
 return ST};
