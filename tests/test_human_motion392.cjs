const assert=require('node:assert/strict'),fs=require('node:fs'),M=require('../assets/smooth-motion.js'),V=require('../assets/vrm-character.js'),F=require('../assets/foot-ik.js');
const h=fs.readFileSync('index.html','utf8'),v=fs.readFileSync('assets/vrm-character.js','utf8'),f=fs.readFileSync('assets/foot-ik.js','utf8');
let mass=[];
for(const hz of [30,60,90,120,200]){
 const dt=1/hz,s={};for(let i=0;i<hz;i++)M.humanMass392(s,dt,3.8,2,4,true);
 assert(s.roll<-.08&&s.roll>=-.18&&s.pitch>0&&s.pitch<=.08);mass.push(s.roll);
 for(let i=0;i<hz;i++)M.humanMass392(s,dt,3.8,-2,-4,true);assert(s.roll>.08&&s.pitch<0);
 for(let i=0;i<hz*2;i++)M.humanMass392(s,dt,0,0,0,false);assert(Math.abs(s.roll)<.001&&Math.abs(s.pitch)<.001);
 for(const id of Object.keys(M.profiles)){let depths=[];for(const impact of [0,1]){let st=M.newState(),depth=0;for(let i=0;i<hz*.34;i++){const p=M.step(st,dt,0,{speed:0,land:.34-i*dt,landingImpact392:impact},'idle',id);assert(Object.values(p).every(Number.isFinite));assert(p.kneeL>=0&&p.kneeL<=1.12&&p.kneeR>=0&&p.kneeR<=1.12);depth=Math.max(depth,-p.hipY);}depths.push(depth);}assert(depths[1]>depths[0]*1.5);}
 const secondary={};for(let i=0;i<hz;i++)M.secondary337(secondary,dt,{speed:3.8,turn:2,gait:1,vertical:-3,landing:1,massRoll:-.1});assert(Object.values(secondary).every(Number.isFinite));assert(Math.abs(secondary.hairPitch)<=.65&&Math.abs(secondary.clothPitch)<=.75);
 for(const kind of ['strike','guard','dodge','ultimate']){const q={},pose={kind,weapon:'great',sequence3526:1,impact:.45,progress:0};assert(V.transition3526(q,pose,dt).capture);for(let i=1;i<=hz;i++){pose.progress=i/hz;const z=V.transition3526(q,pose,dt);assert(z.weight>=0&&z.weight<=1);if(pose.progress>=.45)assert.equal(z.weight,0);}}
}
assert(Math.max(...mass)-Math.min(...mass)<1e-9);
assert(F.support252(.15,.9,.8).active);assert(!F.support252(.4,.9,.8).active);assert(f.includes("phase>.22||Math.abs(a.motion?.turn||0)>1.2"));assert(f.includes("running?-.024:-.055"));
assert(h.includes("landingImpact392=Math.max"));assert(v.includes("path=carryPath3531(t,1,j.weapon307"));assert(v.includes("massRoll:a.motion.mass392?.roll||0"));
console.log('R12: 20 avatar profiles, 5 simulation rates, mass response, landing compression, stance bounds, transition envelopes and secondary-motion integration PASS');
