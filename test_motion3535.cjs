const assert=require('node:assert/strict'),fs=require('node:fs'),V=require('./assets/vrm-character.js');
const seen=new Set();
for(const [id,[weapon]] of Object.entries(V.signature3534))for(const hz of [15,30,60,120]){
 const dt=1/hz,st={},out={};let prior;
 for(let i=0;i<hz*4;i++){
  const gait=i<hz?0:i<hz*2?.6:i<hz*3?1:0,air=i>=hz*3?1:0,p=V.travelCarry3535(st,id,weapon,dt,gait,air,1,true,null,out);
  assert(p.weight>=0&&p.weight<=1);assert(p.pose.length===10&&p.pose.every(Number.isFinite));
  for(const j of [0,5])assert(p.pose[j]>=0&&p.pose[j]<=1.85);for(const j of [1,6])assert(Math.abs(p.pose[j])<=1.18);
  for(const j of [2,7])assert(p.pose[j]>=.30&&p.pose[j]<=1.45);for(const j of [3,8])assert(p.pose[j]>=0&&p.pose[j]<=1.5);
  for(const j of [4,9])assert(Math.abs(p.pose[j])<=.82);
  if(prior)assert(p.pose.every((x,j)=>Math.abs(x-prior[j])<.45));prior=p.pose.slice();
  assert.equal(p.right,weapon==='bow'?0:p.weight);
  assert.equal(p.left,['great','dual','bow'].includes(weapon)?p.weight:0);
  if(i===hz-1&&hz===60)seen.add(JSON.stringify(p.pose));
 }
 for(const enabled of [false,true])assert.equal(V.travelCarry3535(st,id,weapon,dt,0,0,1,enabled,{kind:'strike'},out).weight,0);
 assert.equal(V.travelCarry3535(st,id,weapon,dt,0,0,0,true,null,out).weight,0);
 assert.equal(V.travelCarry3535(st,id,'unknown',dt,0,0,1,true,null,out).weight,0);
 for(const kind of ['guard','dodge','strike'])for(let i=0;i<=100;i++){const d=V.defense3535(id,{kind,weapon,progress:i/100,dodgeSide328:1});assert(Object.values(d).every(Number.isFinite));assert(d.weight>=0&&d.weight<=1&&Math.abs(d.wrist)<=.1&&d.knee<=.125);if(kind==='strike')assert.equal(d.weight,0);}
}
assert.equal(seen.size,20);
const h=fs.readFileSync('index.html','utf8'),v=fs.readFileSync('assets/vrm-character.js','utf8');assert(h.includes("BUILD62='38.0-adaptive-performance'"));assert(v.includes("!['drawing','stowing'].includes(j.draw3523?.phase)"));assert(v.includes('travelCarry3535(a.travel3535'));assert(v.includes('defense3535(a.motionProfile,combat'));console.log('Weapon-specific travel, air, guard, and interruption passed');
