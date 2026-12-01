const assert=require('node:assert/strict'),fs=require('node:fs');
const {groundedFluid364,fluidTransition364,fluidBody364,combatBody320}=require('./assets/vrm-character.js');
const pose={kind:'strike',weapon:'sword',combo:1,progress:.25,impact:.5,counter:true};
assert.equal(groundedFluid364(pose),true);
for(const p of [{...pose,airborne:true},{...pose,air323:1},{kind:'dodge',roll334:true},{kind:'down'},{kind:'recover'}])assert.equal(groundedFluid364(p),false);
assert.equal(groundedFluid364(pose,true),false);assert.equal(groundedFluid364(pose,false,.02),false);assert.equal(groundedFluid364(pose,false,0,.03),false);
assert.equal(fluidTransition364(pose,1,true),.42);assert.equal(fluidTransition364({kind:'dodge'},1,true),.28);assert.equal(fluidTransition364(pose,1,false),0);
const base=()=>({width:.18,hipYaw:0,chestYaw:0,shoulderYaw:0,wrist:0,drop:0,hipPitch:0,leftKnee:.2,rightKnee:.2});
const b=fluidBody364(pose,base(),true);assert(b.width>.18&&b.width<=.48);assert(b.drop<0);assert(b.leftKnee>.2);
assert.deepEqual(fluidBody364(pose,base(),false),base());
for(const progress of [0,.1,.25,.5,.75,.9,1]){const b=fluidBody364({...pose,progress},base(),true);for(const v of Object.values(b))assert(Number.isFinite(v));assert(Math.abs(b.hipYaw)<=.035);}
assert.equal(fluidBody364({...pose,progress:0},base(),true).hipYaw,0);
const html=fs.readFileSync('index.html','utf8');assert(html.includes("BUILD62='38.0-adaptive-performance'"));assert(html.includes('vrm-character.js?v=3640'));
console.log('V38.0 grounded stance, transition bounds and counterweight PASS');
