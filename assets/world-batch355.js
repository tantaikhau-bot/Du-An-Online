/* V35.5: compact tiny immutable instance batches within an existing spatial cell. */
(function(root){
 'use strict';
 function candidate(T,o){
  if(!o.isInstancedMesh||!o.visible||o.children.length||o.count<1||o.count>4||o.instanceColor||o.morphTexture||o.customDepthMaterial||o.customDistanceMaterial||!o.material||Array.isArray(o.material)||o.material.transparent||o.material.isShaderMaterial||o.material.isRawShaderMaterial||o.material.displacementMap||o.material.normalMap&&o.material.vertexColors)return null;
  const g=o.geometry,a=g.attributes,keys=Object.keys(a).sort().join(',');
  if(keys!=='normal,position,uv'||Object.keys(g.morphAttributes).length||g.drawRange.start!==0||g.drawRange.count<(g.index?.count??a.position.count))return null;
  if(!['position','normal','uv'].every(k=>a[k].isBufferAttribute&&!a[k].normalized&&a[k].array instanceof Float32Array)||a.position.itemSize!==3||a.normal.itemSize!==3||a.uv.itemSize!==2||a.normal.count!==a.position.count||a.uv.count!==a.position.count)return null;
  // Single material draws the full geometry; groups only affect array materials.
  if(o.onBeforeRender!==T.Object3D.prototype.onBeforeRender||o.onAfterRender!==T.Object3D.prototype.onAfterRender)return null;
  if(o.matrixAutoUpdate)o.updateMatrix();
  const matrices=[],m=new T.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const local=new T.Matrix4().multiplyMatrices(o.matrix,m);if(!local.elements.every(Number.isFinite)||local.determinant()<=1e-9)return null;matrices.push(local)}
  return {o,g,matrices,vertices:a.position.count*o.count,indices:(g.index?.count??a.position.count)*o.count};
 }
 function compact(T,cell,{maxVertices=16384,maxIndices=65536}={}){
  maxVertices=Math.min(65535,Math.max(3,maxVertices|0));maxIndices=Math.max(3,maxIndices|0);
  const groups=new Map(),result={before:cell.children.length,after:cell.children.length,merged:0,created:0,saved:0,vertices:0};
  for(const o of cell.children){const v=candidate(T,o);if(!v||v.vertices>maxVertices||v.indices>maxIndices)continue;
   const key=[o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder,o.layers.mask,o.frustumCulled].join(':');
   if(!groups.has(key))groups.set(key,[]);groups.get(key).push(v);
  }
  function flush(rows,n,ni){
   if(rows.length<2)return;
   const pos=new Float32Array(n*3),norm=new Float32Array(n*3),uv=new Float32Array(n*2),idx=new Uint16Array(ni),p=new T.Vector3(),q=new T.Vector3(),nm=new T.Matrix3();let off=0,j=0;
   for(const v of rows){const a=v.g.attributes,k=a.position.count;for(const m of v.matrices){nm.getNormalMatrix(m);
    for(let i=0;i<k;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(m);q.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();p.toArray(pos,(off+i)*3);q.toArray(norm,(off+i)*3);uv[(off+i)*2]=a.uv.getX(i);uv[(off+i)*2+1]=a.uv.getY(i);}
    const index=v.g.index;for(let i=0;i<(index?.count??k);i++)idx[j++]=off+(index?index.getX(i):i);off+=k;
   }}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(norm,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingBox();g.computeBoundingSphere();
   const first=rows[0].o,b=new T.Mesh(g,first.material);b.castShadow=first.castShadow;b.receiveShadow=first.receiveShadow;b.renderOrder=first.renderOrder;b.layers.mask=first.layers.mask;b.frustumCulled=first.frustumCulled;b.name='Static cell merged V35.5';
   b.matrixAutoUpdate=false;b.updateMatrix();cell.add(b);
   for(const v of rows){cell.remove(v.o);v.o.dispose();}
   result.merged+=rows.length;result.created++;result.vertices+=n;
  }
  for(const rows of groups.values()){let chunk=[],n=0,ni=0;for(const v of rows){if(n+v.vertices>maxVertices||ni+v.indices>maxIndices){flush(chunk,n,ni);chunk=[];n=ni=0;}chunk.push(v);n+=v.vertices;ni+=v.indices;}flush(chunk,n,ni)}
  result.after=cell.children.length;result.saved=result.before-result.after;return result;
 }
 const api={compact};if(typeof module!=='undefined')module.exports=api;else root.WWWorldBatch355=api;
})(typeof globalThis!=='undefined'?globalThis:this);
