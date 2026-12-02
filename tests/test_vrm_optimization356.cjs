const assert=require('node:assert/strict'),fs=require('node:fs'),{ambientFingerStep356}=require('../assets/vrm-character.js');
const hero={},npc={ambient356:true};for(let i=0;i<100;i++)assert.equal(ambientFingerStep356(hero,.016,0,'idle',false),.016);
assert.equal(ambientFingerStep356(npc,.02,1,'idle',false),.02);let total=0,updates=0;
for(let i=0;i<50;i++){const s=ambientFingerStep356(npc,.02,1,'idle',false);if(s!==null){updates++;total+=s;}}
assert(updates<=10&&updates>=9);assert(total<=1.00001&&total>=.9);
assert.equal(ambientFingerStep356(npc,.02,1,'wave',false),.02);assert.equal(ambientFingerStep356(npc,.02,1,'idle',true),.02);assert.equal(ambientFingerStep356(npc,.02,0,'idle',false),.02);
assert.equal(ambientFingerStep356(npc,.02,2,'idle',false),.02);assert.equal(ambientFingerStep356(npc,.02,2,'idle',false),null);
const html=fs.readFileSync('index.html','utf8'),vrm=fs.readFileSync('assets/vrm-character.js','utf8');
const impostor=html.slice(html.indexOf('function makeNPCImpostor108'),html.indexOf('function dropNPCImpostor356'));assert(!impostor.includes('readRenderTargetPixels'));assert(impostor.includes('const tex=rt.texture'));assert(html.includes('sprite.userData.target356?.dispose()'));assert(html.includes('!streamPolicy3542?.busy&&!primaryAvatarPending3551()'));assert(vrm.includes('measure140=!a.ambient356'));assert(vrm.includes('a.boneCache356?.humanoid===vrm.humanoid'));assert(html.includes('v.id275===matched61||v.id275===target61?0:Math.min(1,lod.level)'));
console.log('VRM V35.6: full hero cadence, distant cadence, gestures, combat priority, GPU readback elimination and disposal contracts PASS');
