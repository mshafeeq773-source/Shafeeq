// Warm lit lines only on the edges marked in the brief: the lip of each ceiling layer (A to D),
// and the lens S-edge down to the floor.
// Each line holds an even brightness along its run and fades out over the last stretch at both ends.
window.buildEdgeLights=function(THREE,scene,model){
 const pick=window.__pick||{layer_A:[1],layer_B:[1],layer_C:[1],layer_D:[1],tree_sheet_2:[1,2],tree_sheet_1:[0]};
 const lines=[];
 model.traverse(o=>{if(!o.isMesh||!pick[o.name])return;const g=o.geometry,p=g.attributes.position,ix=g.index.array,cnt=new Map();
  for(let i=0;i<ix.length;i+=3)for(let k=0;k<3;k++){const a=ix[i+k],b=ix[i+(k+1)%3],key=a<b?a+'_'+b:b+'_'+a;cnt.set(key,(cnt.get(key)||0)+1)}
  const adj=new Map();for(const [k,n] of cnt){if(n!==1)continue;const [a,b]=k.split('_').map(Number);(adj.get(a)||adj.set(a,[]).get(a)).push(b);(adj.get(b)||adj.set(b,[]).get(b)).push(a)}
  const V=i=>new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i));
  const keep=o.name==='fascia'?(v=>v.y>2.0&&v.y<3.9&&(v.x<-7.0||v.z>7.0)):(v=>Math.abs(v.x)<6.98&&Math.abs(v.z)<6.98&&v.y>0.18&&v.y<3.72);
  const seen=new Set(),runs=[];
  for(const s of adj.keys()){if(seen.has(s))continue;let run=[];let cur=s,prev=-1;
   while(cur!==undefined&&!seen.has(cur)){seen.add(cur);const v=V(cur);if(keep(v))run.push(v);else{if(run.length>4)runs.push(run);run=[]}
    const nx=(adj.get(cur)||[]).find(n=>n!==prev&&!seen.has(n));prev=cur;cur=nx}
   if(run.length>4)runs.push(run)}
  pick[o.name].forEach(i=>{if(runs[i]){runs[i].tag=o.name+i;lines.push(runs[i])}})});
 // split lines at any sharp turn (hooks, hairpins) and keep the longest smooth piece
 function splitSharp(r){const parts=[];let cur=[r[0]];
  for(let k=1;k<r.length;k++){cur.push(r[k]);
   // direction over ~12 cm before and after this point
   let a=k,la=0;while(a>0&&la<0.12){la+=r[a].distanceTo(r[a-1]);a--}
   let b=k,lb=0;while(b<r.length-1&&lb<0.12){lb+=r[b+1].distanceTo(r[b]);b++}
   if(la>0.06&&lb>0.06){const d1=r[k].clone().sub(r[a]).normalize(),d2=r[b].clone().sub(r[k]).normalize();
    if(d1.dot(d2)<0.5){parts.push(cur);cur=[r[k]]}}}
  parts.push(cur);let best=parts[0],bl=-1;
  for(const p of parts){let L=0;for(let i=1;i<p.length;i++)L+=p[i].distanceTo(p[i-1]);if(L>bl){bl=L;best=p}}
  return best}
 for(let i=0;i<lines.length;i++)if(/^layer/.test(lines[i].tag))lines[i]=splitSharp(lines[i]);
 // soft strip: even brightness along the run, fading to nothing over the last 1.4 m at each end
 const FADE=2.6;
 function tube(curve,seg,r,col,peak,L){const g=new THREE.TubeGeometry(curve,seg,r,8,false),p=g.attributes.position,n=p.count,c=new Float32Array(n*4),ctr=new THREE.Vector3(),v=new THREE.Vector3();
  for(let i=0;i<n;i++){const t=Math.min(1,Math.max(0,Math.floor(i/9)/seg)),d=Math.min(t,1-t)*L,e=Math.min(1,d/Math.min(FADE,L*0.45)),s2=e*e*(3-2*e),f=s2*s2*peak;
   // taper the strip width with the fade so the end dissolves into the surface
   curve.getPointAt(t,ctr);v.fromBufferAttribute(p,i).sub(ctr).multiplyScalar(0.25+0.75*s2).add(ctr);p.setXYZ(i,v.x,v.y,v.z);
   c[i*4]=col.r;c[i*4+1]=col.g;c[i*4+2]=col.b;c[i*4+3]=f}
  g.setAttribute('color',new THREE.BufferAttribute(c,4));return g}
 const core=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false});
 const glow=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending});
 const cCore=new THREE.Color('#fff6e8'),cGlow=new THREE.Color('#ffc98a');
 for(const run of lines){let L=0;for(let i=1;i<run.length;i++)L+=run[i].distanceTo(run[i-1]);if(L<0.5)continue;
  const c=new THREE.CatmullRomCurve3(run,false,'centripetal'),seg=Math.max(16,Math.round(L/0.03));
  scene.add(new THREE.Mesh(tube(c,seg,0.011,cCore,1.0,L),core));
  scene.add(new THREE.Mesh(tube(c,seg,0.03,cGlow,0.12,L),glow))}
 return lines.length};
