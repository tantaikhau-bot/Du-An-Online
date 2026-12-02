const assert=require('node:assert/strict'),T=require('three'),{compact}=require('../assets/world-batch355.js');
const cell=new T.Group(),mat=new T.MeshStandardMaterial(),other=new T.MeshStandardMaterial({transparent:true});
function batch(geo,material,n,offset,shadow=true){
 const mesh=new T.InstancedMesh(geo,material,n);
 mesh.castShadow=shadow;mesh.receiveShadow=true;
 for(let i=0;i<n;i++){const m=new T.Matrix4().compose(new T.Vector3(offset+i*2,1,0),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),.2*i),new T.Vector3(1,2,1));mesh.setMatrixAt(i,m)}
 mesh.computeBoundingBox();cell.add(mesh);return mesh;
}
const a=batch(new T.BoxGeometry(1,1,1),mat,2,0),b=batch(new T.SphereGeometry(1,8,6),mat,1,5),large=batch(new T.BoxGeometry(),mat,5,10),transparent=batch(new T.BoxGeometry(),other,1,25),shadowOff=batch(new T.BoxGeometry(),mat,1,30,false);
const bounds=new T.Box3().setFromObject(cell),expectedTriangles=(a.geometry.index.count*2+b.geometry.index.count)/3;
const r=compact(T,cell);assert.equal(r.saved,1);assert.equal(r.merged,2);assert.equal(r.created,1);assert.equal(r.before,5);assert.equal(r.after,4);
const merged=cell.children.find(o=>o.name==='Static cell merged V35.5');assert(merged);assert.equal(merged.material,mat);assert(merged.castShadow&&merged.receiveShadow);assert.equal(merged.geometry.index.count/3,expectedTriangles);
assert(cell.children.includes(large)&&cell.children.includes(transparent)&&cell.children.includes(shadowOff));
const now=new T.Box3().setFromObject(cell);assert(now.min.distanceTo(bounds.min)<1e-4);assert(now.max.distanceTo(bounds.max)<1e-4);
assert.equal(compact(T,cell).saved,0);
const normals=merged.geometry.attributes.normal;for(let i=0;i<normals.count;i++)assert(Math.abs(new T.Vector3().fromBufferAttribute(normals,i).length()-1)<1e-5);
assert.equal(compact(T,new T.Group()).saved,0);
console.log('World batching V35.5: preserved triangle count, bounds, normals, materials, shadow flags, excluded large/transparent batches, idempotence PASS');
