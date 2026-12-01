const assert=require('node:assert/strict'),fs=require('node:fs'),V=require('./assets/vrm-character.js');
const html=fs.readFileSync('index.html','utf8'),kits=JSON.parse(html.match(/const characterKits304=(\{[^;]+\});/)[1]),seen=new Set();
assert.equal(Object.keys(V.signature3534).length,20);
for(const [id,kit] of Object.entries(kits)){
 const [weapon,forms]=kit,row=V.signature3534[id];assert.equal(row[0],weapon);assert(!seen.has(row[1]));seen.add(row[1]);
 for(const form of forms)for(const hit of [.18,.45,.82]){
  let prev=null;for(let i=0;i<=200;i++){
   const p=i/200,a=V.signaturePose3534(id,weapon,form,p,hit);assert.equal(a.length,10);assert(a.every(Number.isFinite));
   for(const j of [0,5])assert(a[j]>=0&&a[j]<=1.85);
   for(const j of [1,6])assert(Math.abs(a[j])<=1.18);
   for(const j of [2,7])assert(a[j]>=.30&&a[j]<=1.45);
   for(const j of [3,8])assert(a[j]>=0&&a[j]<=1.5);
   for(const j of [4,9])assert(Math.abs(a[j])<=.82);
   if(prev)assert(a.every((x,j)=>Math.abs(x-prev[j])<.28));prev=a;
   const c={kind:'strike',weapon,combo:form,progress:p,impact:hit,profile334:id},b=V.signatureBody3534(id,c,V.combatBody320(c,0,{}));
   assert(Object.values(b).filter(x=>typeof x==='number').every(Number.isFinite));assert(b.width<=.44&&b.leftKnee<=1.18&&b.rightKnee<=1.18);
  }
  for(const p of [0,1])assert.deepEqual(V.signaturePose3534(id,weapon,form,p,hit),V.weaponKeyframe321(weapon,form,p,hit));
 }
 const fallback=weapon==='sword'?'bow':'sword';assert.deepEqual(V.signaturePose3534(id,fallback,0,.45,.45),V.weaponKeyframe321(fallback,0,.45,.45));
 const ready=V.signatureReady3534(id,weapon,V.combatBody320(null,1,{}));assert(ready.width>=.19&&ready.width<=.44);
 const air={kind:'strike',weapon,combo:0,progress:.4,impact:.45,airborne:true};const base=V.combatBody320(air,0,{});assert.deepEqual(V.signatureBody3534(id,air,{...base}),base);
}
assert.equal(new Set(Object.entries(V.signature3534).map(([id,[w]])=>JSON.stringify(V.signaturePose3534(id,w,0,.45,.45)))).size,20);
assert(html.includes("BUILD62='38.0-adaptive-performance'"));
console.log('Twenty distinct character signatures, equipped weapon mapping, bounded motion and fallback passed');
