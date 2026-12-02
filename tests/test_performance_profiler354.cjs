const assert=require('node:assert/strict'),fs=require('node:fs');
const {create,gpuTimer,stats}=require('../assets/performance-profiler354.js');
const ext={TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2};
let disjoint=false,available=false,lost=false,deleted=0,reads=0,started=0,ended=0;
const gl={QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,getExtension:()=>ext,isContextLost:()=>lost,getParameter:()=>disjoint,createQuery:()=>({}),beginQuery(){started++},endQuery(){ended++},deleteQuery(){deleted++},getQueryParameter(q,k){if(k===3)return available;reads++;return 8000000}};
const t=gpuTimer(gl);for(let i=0;i<4;i++){assert(t.begin(false));t.end()}assert(!t.begin(false));assert.equal(t.poll().length,0);assert.equal(reads,0);available=true;assert.equal(t.poll().length,4);assert.equal(deleted,4);assert(t.begin(true));t.end();disjoint=true;assert.equal(t.poll().length,0);assert.equal(t.status().pending,0);disjoint=false;
assert(t.begin(false));t.end();lost=true;assert.equal(t.poll().length,0);assert.equal(t.status().pending,0);lost=false;
const off=gpuTimer({getExtension:()=>null});assert(!off.begin(false));assert(!off.status().supported);
assert.deepEqual(stats([1,2,3,100]),{samples:4,mean:26.5,p50:2,p95:100,p99:100,max:100});assert.equal(stats([]),null);
let now=0,result;const p=create(gl,{clock:()=>now,duration:200,onDone:r=>result=r});assert(!p.active());p.start();for(let i=0;i<12;i++){now=i*20;p.beginFrame(i>=6);const start=p.mark();now+=2;p.section('hero',start);p.beginGPU();now+=3;p.endGPU();p.endFrame(5,{drawCalls:600,triangles:100000,renderPixels:1000000});}
assert(result);assert.equal(result.reason,'complete');assert.equal(result.explore.fps,50);assert.equal(result.combat.low1Fps,50);assert.equal(result.combat.sections.hero.mean,2);assert.equal(result.combat.gpuMs.mean,8);assert.equal(result.explore.pixels.mean,1000000);assert(!p.active());
p.start();now+=10;p.beginFrame(false);now+=4;p.endFrame(4,{},false);assert.equal(p.finish('hidden').reason,'hidden');assert(!p.active());assert.equal(started,ended);
const h=fs.readFileSync('index.html','utf8');for(const key of ['physics','hero','npc','peers','combat','effects','streaming','environment','submit'])assert(h.includes("section('"+key+"'"),key);assert(h.includes('profiler354?.beginGPU()'));assert(h.includes("profiler354?.finish(reason)"));assert(h.includes('Ghi hiệu suất 20 giây'));
console.log('Profiler regression: delayed GPU readback, bounded queries, context loss, disjoint, unsupported GPU, phase split, percentiles, cleanup and integration PASS');
