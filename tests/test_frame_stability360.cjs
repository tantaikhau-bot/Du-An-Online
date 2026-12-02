const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
function get(name){const line=html.split('\n').find(l=>l.trimStart().startsWith('function '+name+'('));assert(line);return new Function(line+'\nreturn '+name)();}
const gate=get('frameGate76'),cpu=get('cpuPressure360');
for(const [hz,cap] of [[60,30],[60,45],[60,60],[60,90],[90,60],[120,90],[144,60],[144,90]]){
 let next=0,draws=0;for(let i=0;i<hz*10;i++){const g=gate(100+i*1000/hz,next,cap);next=g.next;if(g.draw)draws++;}
 assert(Math.abs(draws-Math.min(hz,cap)*10)<=2,hz+'/'+cap+': '+draws);
}
assert.equal(gate(2000,100,60).draw,true);assert.equal(gate(2000,100,60).next,2000+1000/60);
const state={high:0,good:0,limited:false};
for(let i=0;i<5;i++)assert.equal(cpu(state,15,60,true),false);
assert.equal(cpu(state,15,60,true),true);
for(let i=0;i<50;i++)assert.equal(cpu(state,1,60,false),true);
for(let i=0;i<44;i++)assert.equal(cpu(state,5,60,true),true);
assert.equal(cpu(state,5,60,true),false);
assert(html.includes('if(!cpuBudget360.limited)desktopPixelState3541='));
assert(html.includes('if(frameWorld3548){tuneFX297'));
assert(html.includes('cpu3514-(Number.isFinite(submitCPU360)?submitCPU360:0)'));
console.log('V36.0 frame gate, CPU hysteresis and preview isolation PASS');
