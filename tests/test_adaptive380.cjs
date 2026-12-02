const assert=require('node:assert/strict'),fs=require('node:fs'),policy=require('../assets/game-policy.js');
const html=fs.readFileSync('index.html','utf8');
const line=n=>html.split('\n').find(l=>l.trimStart().startsWith('function '+n+'('));
const pixel=new Function(line('desktopPixel3541')+'\nreturn desktopPixel3541')();
let s={cap:1,slow:0,good:0,last:0};for(let i=1;i<=20;i++)s=pixel(s,35,32,60,i*1000,true,'balanced');assert.equal(s.cap,.90);
for(let i=21;i<=180;i++)s=pixel(s,60,17,60,i*1000,true,'balanced');assert.equal(s.cap,1);
assert.equal(pixel(s,10,100,60,200000,false,'balanced').cap,3);
assert.equal(pixel(s,10,100,60,200000,true,'sharp').cap,3);
let q={quality:2,tier:0,scale:1,slow:0,good:0,last:0};for(let i=1;i<=8;i++)q=policy.desktopDetail3522(q,40,28,60,500,'balanced',i*1000);assert.equal(q.tier,2);
const busy=new Function('pvpEnabled370','onlineUser','pvp370',line('combatBusy380')+'\nreturn combatBusy380');
const c={allowed317:false,mobs:[],move:{kind:'strike',pvpTarget370:'x'}};assert(busy(true,{}, {self:{hp:100}})(c,100));assert(!busy(false,{}, {self:{hp:100}})(c,100));assert(!busy(true,{}, {self:{hp:0}})(c,100));
assert(html.includes('if(!cpuBudget360.limited)desktopPixelState3541='));
assert(html.includes('!streamPolicy3542?.busy&&!vrmPending106.size'));
assert(html.includes('key!==wanted&&a!==active'));
assert(html.includes("BUILD62='38.1-smart-frame-pacing'"));
console.log('V38 adaptive policy, recovery, manual override, PvP and avatar protection passed');

let clear={cap:1,slow:0,good:0,last:0};for(let i=1;i<=3;i++)clear=pixel(clear,35,45,60,i*1000,true,'balanced');assert.equal(clear.cap,1);for(let i=4;i<=40;i++)clear=pixel(clear,15,80,60,i*1000,true,'balanced');assert.equal(clear.cap,.90);let low={cap:.9,slow:0,good:0,last:0};for(let i=1;i<=40;i++)low=pixel(low,15,80,60,i*1000,true,'low');assert.equal(low.cap,.58);assert(html.includes("preset77==='balanced'?viewport344(w,h,Math.max(1,Math.min(devicePixelRatio||1,1.25))"));assert(html.includes("&&!(!mobile71&&preset77==='low')"));assert(html.includes("desktopPixelState3541.cap=Math.max(.90,Math.min(desktopPixelState3541.cap,1))"));console.log('Balanced clarity floor and low preset separation PASS');