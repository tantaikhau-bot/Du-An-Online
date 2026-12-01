const assert=require('node:assert/strict'),fs=require('node:fs'),V=require('./assets/vrm-character.js');
for(const weapon of ['sword','great','dual','bow','staff'])for(let combo=0;combo<5;combo++)for(const impact of [.18,.45,.82]){
 let previous;
 for(let i=0;i<=200;i++){
  const progress=i/200,g=V.gesture3533({kind:'strike',weapon,combo,progress,impact});
  assert(Object.values(g).every(Number.isFinite));assert(Math.abs(g.wrist)<=.11);assert(Math.abs(g.head)<=.11);assert(Math.abs(g.chest)<=.09);assert(g.shoulder>=0&&g.shoulder<=.10);
  if(weapon==='bow'||weapon==='staff')assert.equal(g.wrist,0);
  if(previous)for(const k of Object.keys(g))assert(Math.abs(previous[k]-g[k])<.03);
  previous=g;
 }
}
for(const phase of ['drawing','stowing']){
 let previous=0;for(let i=0;i<=100;i++){const g=V.gripContact3533({phase,amount:i/100},null);assert(g>=previous&&g<=1);previous=g;}
}
assert.equal(V.gripContact3533({phase:'sheathed',amount:0}),0);assert.equal(V.gripContact3533({phase:'drawn',amount:1}),1);
assert.equal(V.gripContact3533(null),1);
for(let i=0;i<=100;i++){const p=i/100,g=V.gesture3533({kind:'guard',weapon:'sword',progress:p});assert(g.guard>=0&&g.guard<=1);assert.equal(g.wrist,0);}
const h=fs.readFileSync('index.html','utf8'),v=fs.readFileSync('assets/vrm-character.js','utf8');assert(h.includes("BUILD62='38.0-adaptive-performance'"));assert(v.includes('j.weapon307,combat,j.draw3523'));assert(v.includes('gesture3533(!socialBlocked256?combat:null'));assert(h.includes('const legacyAvatar140=false,originalAvatar3524=false,experimentalShape3527=false'));
console.log('Combat gesture phase continuity, guard, ranged isolation and progressive grip passed');
