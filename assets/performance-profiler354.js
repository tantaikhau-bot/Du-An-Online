/* WISH WORLD V35.4: opt-in, bounded frame and asynchronous GPU profiling. */
(function(root){
 'use strict';
 const keys=['physics','hero','npc','peers','combat','effects','streaming','environment','submit'];
 const round=n=>Math.round(n*100)/100;
 function stats(xs){
  if(!xs.length)return null;
  const sorted=xs.slice().sort((a,b)=>a-b),mean=xs.reduce((a,b)=>a+b,0)/xs.length;
  const at=p=>sorted[Math.max(0,Math.ceil(sorted.length*p)-1)];
  return {samples:xs.length,mean:round(mean),p50:round(at(.5)),p95:round(at(.95)),p99:round(at(.99)),max:round(sorted[sorted.length-1])};
 }
 function gpuTimer(gl){
  let ext=null;try{ext=gl?.getExtension('EXT_disjoint_timer_query_webgl2')}catch{}
  let pending=[],active=null,failed=false,invalid=0;
  function clear(){try{if(active){gl.endQuery(ext.TIME_ELAPSED_EXT);gl.deleteQuery(active.q)}}catch{}active=null;for(const v of pending)try{gl.deleteQuery(v.q)}catch{}pending=[];}
  function disjoint(){return gl.isContextLost()||gl.getParameter(ext.GPU_DISJOINT_EXT);}
  function poll(){
   if(!ext||failed)return [];
   try{if(disjoint()){invalid++;clear();return []}const ready=[];
    while(pending.length&&gl.getQueryParameter(pending[0].q,gl.QUERY_RESULT_AVAILABLE)){
     const v=pending.shift(),ns=gl.getQueryParameter(v.q,gl.QUERY_RESULT);gl.deleteQuery(v.q);
     if(Number.isFinite(ns)&&ns>=0)ready.push({ms:ns/1e6,busy:v.busy});
    }
    if(disjoint()){invalid++;clear();return []}return ready;
   }catch{failed=true;clear();return []}
  }
  function begin(busy){
   if(!ext||failed||active||pending.length>=4)return false;
   let q;try{if(disjoint())return false;q=gl.createQuery();if(!q)return false;gl.beginQuery(ext.TIME_ELAPSED_EXT,q);active={q,busy};return true}catch{if(q)try{gl.deleteQuery(q)}catch{}failed=true;clear();return false}
  }
  function end(){if(!active)return;try{gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(active);active=null}catch{failed=true;clear()}}
  return {begin,end,poll,clear,status:()=>({supported:!!ext&&!failed,invalid,pending:pending.length})};
 }
 function create(gl,{clock=()=>performance.now(),duration=20000,onDone=()=>{}}={}){
  let timer=null,record=null,last=null,sequence=0,frame=null,previous=null;
  function start(){
   if(record)finish('restarted');
   timer=gpuTimer(gl);last=null;sequence=0;previous=null;frame=null;
   record={start:clock(),gpu:{explore:[],combat:[]},rows:{explore:[],combat:[]},dropped:0};
  }
  function active(){return !!record}
  function collect(){for(const v of timer.poll()){const a=record.gpu[v.busy?'combat':'explore'];if(a.length<2048)a.push(v.ms)}}
  function beginFrame(busy){
   if(!record)return;collect();const now=clock();
   frame={now,busy:!!busy,elapsed:previous===null?null:now-previous,cost:{}};previous=now;sequence++;
  }
  function mark(){return frame?clock():0}
  function section(key,start){if(frame&&keys.includes(key)&&Number.isFinite(start)){const ms=clock()-start;if(ms>=0)frame.cost[key]=(frame.cost[key]||0)+ms}}
  function measure(key,fn){if(!frame)return fn();const t=clock();try{return fn()}finally{section(key,t)}}
  function beginGPU(){if(frame&&sequence%4===0)timer.begin(frame.busy)}
  function endGPU(){if(frame)timer.end()}
  function endFrame(cpu,report,world=true){
   if(!record||!frame)return;const v=frame;frame=null;
   if(world&&v.elapsed!==null&&v.elapsed>0&&v.elapsed<=2000&&Number.isFinite(cpu)){
    const rows=record.rows[v.busy?'combat':'explore'];
    if(rows.length<2048)rows.push({elapsed:v.elapsed,cpu,cost:v.cost,calls:Number.isFinite(report.drawCalls)?report.drawCalls:null,triangles:Number.isFinite(report.triangles)?report.triangles:null,pixels:Number.isFinite(report.renderPixels)?report.renderPixels:null});
    else record.dropped++;
   }else if(!world)previous=null;
   collect();if(clock()-record.start>=duration)finish('complete');
  }
  function finish(reason='manual'){
   if(!record)return last;
   collect();const result={version:'35.4-profiler',reason,durationMs:round(clock()-record.start),gpuTimer:timer.status(),dropped:record.dropped};
   for(const mode of ['explore','combat']){
    const rows=record.rows[mode],pick=k=>rows.map(v=>v[k]).filter(Number.isFinite),elapsed=pick('elapsed'),ft=stats(elapsed);
    result[mode]={frames:rows.length,fps:elapsed.length?round(1000*elapsed.length/elapsed.reduce((a,b)=>a+b,0)):null,low1Fps:ft?.p99>0?round(1000/ft.p99):null,frameMs:ft,cpuMs:stats(pick('cpu')),gpuMs:stats(record.gpu[mode]),drawCalls:stats(pick('calls')),triangles:stats(pick('triangles')),pixels:stats(pick('pixels')),sections:Object.fromEntries(keys.map(k=>[k,stats(rows.map(v=>v.cost[k]).filter(Number.isFinite))]))};
   }
   timer.clear();record=null;frame=null;previous=null;last=result;try{onDone(result)}catch{}return result;
  }
  return {start,active,beginFrame,mark,section,measure,beginGPU,endGPU,endFrame,finish,last:()=>last};
 }
 const api={create,gpuTimer,stats};
 if(typeof module!=='undefined')module.exports=api;else root.WWProfiler354=api;
})(typeof globalThis!=='undefined'?globalThis:this);
