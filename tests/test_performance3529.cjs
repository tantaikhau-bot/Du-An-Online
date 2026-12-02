const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('../assets/game-policy.js');
for(const mobile of [true,false]){
 assert.equal(P.optionalVisual3529(mobile,0),0);
 assert.equal(P.optionalVisual3529(mobile,1),33);
 assert.equal(P.optionalVisual3529(mobile,2),66);
 for(let tier=0;tier<3;tier++)assert(P.diagnosticCadence3529(mobile,tier)>=.25);
}
for(const status of [0,429,503])for(let i=1;i<=10;i++){
 const delay=P.audioBackoff3529(i,status);
 assert(delay>=45000&&delay<=600000);
 assert(delay>=P.audioBackoff3529(i-1,status));
}
assert(P.audioBackoff3529(1,429)>P.audioBackoff3529(1,0));
const h=fs.readFileSync('index.html','utf8'),v=fs.readFileSync('assets/vrm-character.js','utf8');
assert(h.includes('s.pending.size<5'));
assert(h.includes('audioBackoff3529(failures,status)'));
assert(h.includes('optionalVisual3529(mobile71,visualTier)'));
assert(h.includes('selected.measureInterval3529=diagnosticCadence3529'));
assert(v.includes('a.measureInterval3529??a.diagnosticInterval140??0'));
assert(h.includes('const legacyAvatar140=false,originalAvatar3524=false,experimentalShape3527=false'));
assert(!h.includes('travelerSwordV5'));
console.log('Performance recovery: cosmetic cadence, bounded audio retries and stable VRM route passed');
