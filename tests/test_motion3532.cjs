const assert=require('node:assert/strict'),fs=require('node:fs'),V=require('../assets/vrm-character.js'),M=require('../assets/smooth-motion.js');
for(const hz of [15,30,60,120])for(const direction of [-1,1]){
 const s={},dt=1/hz;let left=0,right=0;
 for(let i=0;i<hz*2;i++){
  const v=M.pivot3532(s,dt,direction*3.5,.12,true);
  assert(Object.values(v).every(Number.isFinite));
  assert(v.weight>=0&&v.weight<=1);
  assert(v.kneeL>=0&&v.kneeL<=.15&&v.kneeR>=0&&v.kneeR<=.15);
  assert(v.kneeL*v.kneeR===0);assert(Math.abs(v.toeL)<=.14&&Math.abs(v.toeR)<=.14);
  assert(Math.abs(v.shift)<=.016&&Math.abs(v.yaw)<=.09&&v.drop<=.012);
  assert(v.direction*direction>=0);left=Math.max(left,v.kneeL);right=Math.max(right,v.kneeR);
 }
 assert(left>.06&&right>.06);
 for(let i=0;i<hz;i++)M.pivot3532(s,dt,0,0,true);
 assert(s.weight<.005);
 const q=M.pivot3532(s,dt,8,0,false);assert.equal(q.weight,0);assert.equal(q.toeL,0);assert.equal(q.kneeR,0);
 const fast={};for(let i=0;i<hz;i++)M.pivot3532(fast,dt,8,4,true);assert.equal(fast.weight,0);
}
for(const weapon of ['sword','great','dual'])for(const hz of [15,30,60,120]){
 const s={},dt=1/hz,move={kind:'strike',weapon};assert.equal(V.recovery3532(s,move,dt,false,0).weight,0);
 let p=V.recovery3532(s,null,dt,false,0);assert(p.capture&&p.weight>0&&p.weight<1);
 let last=p.weight;for(let i=0;i<hz;i++){p=V.recovery3532(s,null,dt,false,0);assert(!p.capture&&p.weight<=last&&p.weight>=0);last=p.weight;}assert.equal(last,0);
 V.recovery3532(s,move,dt,false,0);assert(V.recovery3532(s,null,dt,false,0).capture);
 assert.equal(V.recovery3532(s,{kind:'dodge',weapon},dt,false,0).weight,0);
 assert.equal(V.recovery3532(s,null,dt,false,0).weight,0);
 V.recovery3532(s,move,dt,false,0);assert.equal(V.recovery3532(s,null,dt,true,0).weight,0);
}
const h=fs.readFileSync('index.html','utf8'),v=fs.readFileSync('assets/vrm-character.js','utf8');
assert(h.includes("BUILD62='38.1-smart-frame-pacing'"));assert(v.includes('WWMotion.pivot3532'));assert(v.includes('recoveryPhase.capture'));assert(v.includes('item.node.quaternion.slerp(item.recovery3532,recoveryPhase.weight)'));
console.log('Pivot weight transfer, alternate foot lift, interruption and melee recovery passed');
