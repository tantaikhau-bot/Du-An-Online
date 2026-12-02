const assert=require('node:assert/strict'),fs=require('node:fs'),V=require('../assets/vrm-character.js'),M=require('../assets/smooth-motion.js');
for(const id of ['sword','great','dual']){
 for(const len of [.6,1,1.5]){
  let prev;
  for(let i=0;i<=1000;i++){
   const a=i/1000,p=V.carryPath3531(a,len,id);
   assert(Object.values(p).every(Number.isFinite));
   assert(p.hand>=0&&p.hand<=1&&p.rotation>=0&&p.rotation<=1&&p.reach>=0&&p.reach<=1);
   assert(p.axial>=0&&p.axial<=len*.62);
   if(a<=.49)assert.equal(p.rotation,0);
   if(prev)for(const k of Object.keys(p))assert(Math.abs(p[k]-prev[k])<.012);
   prev=p;
  }
  assert.deepEqual(V.carryPath3531(0,len,id),{hand:0,rotation:0,axial:0,reach:0});
  assert.deepEqual(V.carryPath3531(1,len,id),{hand:1,rotation:1,axial:0,reach:0});
 }
 for(const hz of [15,30,60,120]){
  const s={},step=1000/hz;V.carryMotion3531(s,0,id,false,true);
  let prev=0;
  for(let t=step;t<300;t+=step){let q=V.carryMotion3531(s,t,id,true,true,160);assert(q.amount>=prev&&q.amount<=1);if(t>=160)assert.equal(q.amount,1);prev=q.amount;}
  for(let t=300;t<2500;t+=step){let q=V.carryMotion3531(s,t,id,false,true);assert(q.amount<=prev&&q.amount>=0);prev=q.amount;}
  const old=s.amount,q=V.carryMotion3531(s,2500,id,true,true,2660);assert(q.amount>=old);
  assert.equal(V.carryMotion3531(s,2660,id,true,true,2660).amount,1);
  assert.equal(V.carryMotion3531(s,2700,id,false,false).phase,'none');
 }
}
for(const hz of [15,30,60,120]){
 const dt=1/hz,s={},st=M.newState();let prior=0,peak=0;
 for(let i=0;i<hz*2;i++){const v=V.relaxedReady3531(s,dt,true,0,1,false);assert(v>=prior&&v<=1);prior=v;}
 for(let i=0;i<hz;i++){const v=V.relaxedReady3531(s,dt,true,1,1,false);assert(v<=prior&&v>=0);prior=v;}
 assert(prior<.01);assert.equal(V.relaxedReady3531(s,dt,true,0,1,true),0);
 for(let i=0;i<hz*4;i++){const speed=i<hz?3.8:0,p=M.step(st,dt,speed?1:0,{speed},'idle','m1');assert(Object.values(p).every(Number.isFinite));assert(p.kneeL>=0&&p.kneeR>=0&&p.kneeL<=1.12&&p.kneeR<=1.12);peak=Math.max(peak,st.stop3531.amount);}
 assert(peak>.1);assert(st.stop3531.amount<.001);
}
const h=fs.readFileSync('index.html','utf8');assert(h.includes('WWVRM.carryMotion3531'));assert(h.includes('WWVRM.carryPath3531'));assert(h.includes('g.quaternion.slerp(q,1-path.rotation)'));assert(h.includes('carry.amount>.97&&pass'));assert(h.includes('const legacyAvatar140=false,originalAvatar3524=false,experimentalShape3527=false'));assert(!h.includes('travelerSwordV5'));
console.log('Staged weapon path, draw deadline, interruption reversal, stop settling and VRM integration passed');
