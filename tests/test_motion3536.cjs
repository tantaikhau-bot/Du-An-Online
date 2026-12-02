const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('../assets/game-policy.js'),V=require('../assets/vrm-character.js');
for(const weapon of ['sword','great','dual'])for(const tier of [0,1,2])for(const hz of [15,30,60,120]){
 const p=P.bladeTrail3536(weapon,tier),v={samples:new Float32Array(108),times:new Float64Array(18),count:0};
 for(let i=0;i<2*hz;i++){const now=100+i*1000/hz,a={x:Math.sin(i*.1),y:1,z:Math.cos(i*.1)},b={x:a.x,y:2,z:a.z};P.pruneTrail3536(v,now,p.life,p.cap);P.appendTrail3536(v,now,a,b,p.cap);assert(v.count<=p.cap&&v.count>0);assert(now-v.times[0]<=p.life);assert(v.samples.slice(0,v.count*6).every(Number.isFinite));}
 const now=v.times[v.count-1],a={x:50,y:1,z:0},b={x:50,y:2,z:0};assert(P.appendTrail3536(v,now+16,a,b,p.cap));assert.equal(v.count,1);assert(!P.appendTrail3536(v,now+32,a,b,p.cap));assert.equal(v.count,1);assert.equal(P.pruneTrail3536(v,now+1000,p.life,p.cap),0);
 assert(!P.appendTrail3536(v,now+1001,{x:NaN,y:1,z:0},b,p.cap));assert.equal(v.count,0);
}
for(const id of Object.keys(V.signature3534))for(const hz of [15,30,60,120])for(const kind of ['strike','guard','hurt','ultimate']){
 const s={},out={};for(let i=0;i<hz;i++){const a=V.combatFace3536(s,id,{kind,progress:i/hz,impact:.45},1/hz,false,out);assert(Object.values(a).every(x=>Number.isFinite(x)&&x>=0&&x<=1));}
 for(let i=0;i<hz*2;i++)V.combatFace3536(s,id,null,1/hz,false,out);
 assert(out.angry<.001&&out.surprised<.001&&out.relax>.999);
}
const h=fs.readFileSync('index.html','utf8'),v=fs.readFileSync('assets/vrm-character.js','utf8');assert(h.includes("BUILD62='38.1-smart-frame-pacing'"));assert(h.includes('appendTrail3536(v,now,v.a,v.b,cap)'));assert(h.includes('report59.weaponCarry3523?.amount>=.97'));assert(v.includes('combatFace3536(a.face3536'));console.log('Blade ribbon lifetime, teleport rejection, budgets and combat expression transitions passed');
