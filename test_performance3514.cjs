const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');const html=fs.readFileSync('index.html','utf8');const source=html.match(/function frameGate76\(now,next,cap\)[^\n]+/)[0];const gate=vm.runInNewContext('('+source+')');for(const cap of [30,45,60,90]){const step=1000/cap;let first=gate(100,0,cap);assert(first.draw);assert.equal(gate(100+step/2,first.next,cap).draw,false);let late=gate(first.next+step*.9,first.next,cap);assert(late.draw);assert(Math.abs(late.next-(first.next+step))<1e-8);assert(!gate(late.next-step*.05,late.next,cap).draw||step*.05<=.7);assert(gate(10000,late.next,cap).draw);}assert(gate(0,0,0).draw);assert(html.includes('if(cameraOffset3514)'));assert(html.includes('fpsText3514!==lastFpsText3514'));console.log('frame pacing and performance integration assertions passed');
// Hybrid R2: repeated 21 FPS under frame pressure lowers only the desktop canvas.
const pixel=vm.runInNewContext('('+html.match(/function desktopPixel3541\(state,rate,p95,target,now,automatic,preset\)[^\n]+/)[0]+')');
let budget={cap:1,slow:0,good:0,last:0};
for(let i=1;i<=12;i++)budget=pixel(budget,21,50,60,i*1000,true,'balanced');
assert.equal(budget.cap,.64);
for(let i=13;i<=180;i++)budget=pixel(budget,60,17,60,i*1000,true,'balanced');
assert.equal(budget.cap,1);
assert.equal(pixel(budget,12,100,60,181000,false,'balanced').cap,3);
assert.equal(pixel(budget,12,100,60,181000,true,'sharp').cap,3);
assert(html.includes('mobile71?view344.ratio:Math.min(view344.ratio,desktopPixelState3541.cap)'));
console.log('Hybrid R2 adaptive resolution and manual/HD protection passed');
