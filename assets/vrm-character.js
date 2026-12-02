/* V11.7: skinned VRM avatar pipeline. CC0 VRoid sample models, not original game artwork. */
(function(){
 const sources={male:'Sakurada_Fumiriya',female:'Sendagaya_Shino',male2:'HairSample_Male',female2:'HairSample_Female',female3:'Sendagaya_Shibu',female4:'Vivi'};
 const roster=[
 {id:'m1',gender:'male',name:'Lữ khách',source:'male',hair:0xffffff,cloth:0xffffff,height:1},
 {id:'m2',gender:'male',name:'Kiếm sĩ',source:'male2',hair:0x3c4259,cloth:0x7395d9,height:1.06},
 {id:'m3',gender:'male',name:'Phong Vân',source:'male',hair:0xb8c6e5,cloth:0x80bdad,height:1.03},
 {id:'m4',gender:'male',name:'Hỏa Vũ',source:'male2',hair:0xc37c50,cloth:0xd19b76,height:.97},
 {id:'m5',gender:'male',name:'Dạ Hành',source:'male',hair:0x57556e,cloth:0x717bba,height:1.08},
 {id:'f1',gender:'female',name:'Nguyệt Hoa',source:'female',hair:0xffffff,cloth:0xffffff,height:1},
 {id:'f2',gender:'female',name:'Lam Ngọc',source:'female2',hair:0x7a9bd8,cloth:0x89c4e5,height:1.02},
 {id:'f3',gender:'female',name:'Ánh Mai',source:'female4',hair:0xe9b66c,cloth:0xe4c17c,height:.96},
 {id:'f4',gender:'female',name:'Tử Vân',source:'female3',hair:0xb799da,cloth:0xbaa3d8,height:1.04},
 {id:'f5',gender:'female',name:'Bạch Linh',source:'female',hair:0xd0e0ee,cloth:0x93c4bd,height:1.06},
 {"id":"m6","gender":"male","name":"Băng Kiếm","source":"male2","hair":10337752,"cloth":10012120,"height":1.05},
 {"id":"m7","gender":"male","name":"Lâm Vũ","source":"male","hair":6707015,"cloth":9088629,"height":1.01},
 {"id":"m8","gender":"male","name":"Thiên Quang","source":"male2","hair":14992530,"cloth":14996909,"height":1.09},
 {"id":"m9","gender":"male","name":"Hắc Phong","source":"male","hair":3881288,"cloth":8551569,"height":0.99},
 {"id":"m10","gender":"male","name":"Hải Đăng","source":"male2","hair":8303542,"cloth":8497100,"height":1.04},
 {"id":"f6","gender":"female","name":"Hồng Liên","source":"female2","hair":14385804,"cloth":14261167,"height":0.99},
 {"id":"f7","gender":"female","name":"Thanh Trúc","source":"female4","hair":8101509,"cloth":10148279,"height":1.03},
 {"id":"f8","gender":"female","name":"Băng Tâm","source":"female2","hair":13229286,"cloth":11196399,"height":1.07},
 {"id":"f9","gender":"female","name":"Dạ Nguyệt","source":"female3","hair":5854323,"cloth":9207995,"height":1.01},
 {"id":"f10","gender":"female","name":"Kim Vũ","source":"female2","hair":14992257,"cloth":15126948,"height":0.97}
 ];
 function preset(id,gender='male'){return roster.find(p=>p.id===id)||roster.find(p=>p.gender===gender)||roster[0]}
 function heightFactor(p){return p.height*(p.gender==='female'?.92:1)}
 // V34.2: material-safe portrait finish. Preserve authored maps, alpha, shader and skinning.
 const appearance342=Object.freeze({
 m1:[1.00,.96,.98,.70],m2:[.98,.91,1.02,.63],m3:[1.02,.93,.96,.68],m4:[1.03,.98,.93,.72],m5:[.97,.89,1.01,.61],
 m6:[1.00,.92,1.03,.64],m7:[1.02,.98,.95,.73],m8:[1.03,.96,.93,.67],m9:[.97,.90,.98,.60],m10:[1.01,.95,.98,.71],
 f1:[1.02,.97,1.01,.66],f2:[.99,.96,1.04,.63],f3:[1.03,.99,.94,.71],f4:[1.00,.94,1.03,.65],f5:[1.02,.99,1.04,.62],
 f6:[1.03,.95,.96,.69],f7:[1.01,.98,.94,.72],f8:[1.00,.97,1.04,.61],f9:[.98,.93,1.01,.64],f10:[1.03,.98,.96,.68]
 });
 function materialRole342(name){
  const n=String(name||'').toLowerCase();
  if(/eyelash|lash|eyebrow|brow|まつげ|眉/.test(n))return 'detail';
  if(/eye|iris|瞳|白目|highlight/.test(n))return 'eye';
  if(/mouth|teeth|tooth|tongue|lip|口|歯/.test(n))return 'detail';
  if(/hair|bang|髪/.test(n))return 'hair';
  if(/skin|face|body|肌|顔/.test(n)&&!/cloth|suit|armor|dress|shirt/.test(n))return 'skin';
  if(/cloth|wear|dress|coat|shirt|skirt|pants|shoe|boot|uniform|jacket|armor|costume|fabric|衣装|服|靴/.test(n))return 'cloth';
  return 'unknown';
 }
 function materialPolicy342(role,id){
  const d=appearance342[id]||appearance342.m1;
  return role==='skin'?{rgb:[d[0],d[1]+.025,d[2]],roughness:.82,metalness:0,toon:.94,outline:.72}:role==='hair'?{rgb:[1,1,1],roughness:d[3],metalness:0,toon:.92,outline:.80}:role==='cloth'?{rgb:[1,1,1],roughness:.88,metalness:0,toon:.96,outline:.90}:role==='eye'?{rgb:[1,1,1],roughness:.35,metalness:0,toon:1,outline:1}:{rgb:[1,1,1],roughness:null,metalness:null,toon:1,outline:1};
 }
 function snapshotMaterial342(m){return {roughness:m.roughness,metalness:m.metalness,shadingToonyFactor:m.shadingToonyFactor,outlineWidthFactor:m.outlineWidthFactor};}
 function finishMaterial342(T,record,p){
  const {material:m,base,role}=record,original=record.original342??=snapshotMaterial342(m),q=materialPolicy342(role,p.id);
  m.color.copy(base);
  if(role==='hair'||role==='cloth')m.color.multiply(new T.Color(role==='hair'?p.hair:p.cloth));
  else if(role==='skin'){m.color.r*=q.rgb[0];m.color.g*=q.rgb[1];m.color.b*=q.rgb[2];}
  if(m.isMeshStandardMaterial&&q.roughness!==null&&Number.isFinite(original.roughness))m.roughness=Math.max(.20,Math.min(1,original.roughness*.35+q.roughness*.65));
  if(m.isMeshStandardMaterial&&q.metalness!==null&&Number.isFinite(original.metalness))m.metalness=Math.min(original.metalness,.08);
  if(Number.isFinite(original.shadingToonyFactor))m.shadingToonyFactor=Math.max(0,Math.min(1,original.shadingToonyFactor*q.toon));
  if(Number.isFinite(original.outlineWidthFactor))m.outlineWidthFactor=original.outlineWidthFactor*q.outline;
  return m;
 }
 // V35.2.9: independent rest-mesh silhouettes, not root height or material tint.
 const bodyShapes3523=Object.freeze({
 m1:[1,.98,1,1,1,1,1],m2:[1.24,.98,1.11,1.12,1.08,.94,1.10],m3:[.90,.86,.92,.88,.94,1.06,.92],m4:[1.13,1.08,1.15,1.08,1.05,1.04,1.12],m5:[1.15,.87,.94,1.02,1.08,.90,.96],
 m6:[1.07,.91,1.05,.97,.92,.94,1.06],m7:[1.02,1.12,1.18,1.14,1.12,1.08,1.03],m8:[1.20,.92,1.02,1.06,.96,1.02,1.14],m9:[.94,.94,.88,.95,1.02,.92,1.03],m10:[1.12,1.15,1.12,1.06,1.04,1.12,.94],
 f1:[.98,.91,1.06,.98,1.01,1.04,.98],f2:[.89,.85,.96,.92,.92,1.02,1.05],f3:[.95,1.04,1.11,1.05,1.10,1.14,.94],f4:[1.12,.89,1.09,1.02,1.04,.94,1.07],f5:[1.05,.98,1.20,1.14,1.08,1.06,1.03],
 f6:[1.18,1.05,1.13,1.11,1.12,.98,1.12],f7:[.88,.91,.98,.91,.96,1.09,.90],f8:[1.03,.86,1.01,.96,.90,.92,1.09],f9:[1.10,.93,1.16,1.06,1.02,.96,.94],f10:[.96,1.10,1.08,1.10,1.06,1.12,1.08]
 });
 function shapePoint3523(x,y,z,p,out=[]){
  const [shoulder,waist,hip,leg,depth,head,jaw]=p,clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+(b-a)*clamp(t),h=y/1.68;
  const knots=[[0,1],[.25,leg],[.40,leg],[.53,hip],[.65,waist],[.79,shoulder],[.86,jaw],[.97,head],[1.1,head]];let width=1;
  for(let i=1;i<knots.length;i++){const a=knots[i-1],b=knots[i];width=mix(a[1],b[1],(h-a[0])/(b[0]-a[0]));if(h<=b[0])break;}
  const arm=clamp((Math.abs(x)-.29)/.27);width=mix(width,1,arm*.95);const volume=mix(1,depth,clamp((h-.12)/.18)*clamp((.86-h)/.13));
  out[0]=x*width;out[1]=y;out[2]=z*volume;return out;
 }
 function captureShape3523(T,a){
  const root=a.root,inv=root.matrixWorld.clone().invert(),seen=new Set(),records=[];
  a.vrm.scene.traverse(o=>{const g=o.geometry,pos=g?.attributes?.position;if(!o.isMesh||!pos||seen.has(g))return;seen.add(g);const matrix=inv.clone().multiply(o.matrixWorld),back=matrix.clone().invert(),original=new Float32Array(pos.count*3);for(let i=0;i<pos.count;i++){original[i*3]=pos.getX(i);original[i*3+1]=pos.getY(i);original[i*3+2]=pos.getZ(i)}records.push({g,matrix,back,original});});a.shapeRecords3523=records;
 }
 function applyShape3523(T,a,id){
  const profile=bodyShapes3523[id];if(!profile||!a.shapeRecords3523)return;const v=new T.Vector3(),out=[],scale=a.baseScale;
  for(const r of a.shapeRecords3523){const pos=r.g.attributes.position;for(let i=0;i<pos.count;i++){v.fromArray(r.original,i*3).applyMatrix4(r.matrix).multiplyScalar(scale);shapePoint3523(v.x,v.y,v.z,profile,out);v.fromArray(out).multiplyScalar(1/scale).applyMatrix4(r.back);pos.setXYZ(i,v.x,v.y,v.z)}pos.needsUpdate=true;r.g.computeBoundingBox();r.g.computeBoundingSphere();}
  a.shape3523={id,profile:[...profile],meshes:a.shapeRecords3523.length};
 }
 function stanceSpread3523(leftX,rightX,width){const sign=Number.isFinite(leftX)&&Number.isFinite(rightX)&&Math.abs(leftX-rightX)>.001?Math.sign(leftX-rightX):1;return sign*Math.max(.08,Math.min(.42,Number.isFinite(width)?width:.19));}
 function carry3523(state,now,id,active,valid,deadline=Infinity){
  if(!valid||!['sword','great','dual'].includes(id)){state.id=null;state.amount=0;state.last=now;state.active=-Infinity;return {amount:1,phase:'none'};}
  if(state.id!==id){state.id=id;state.amount=0;state.last=now;state.active=-Infinity;}
  const dt=Math.max(0,Math.min(100,now-state.last));state.last=now;if(active)state.active=now;const want=active||now-state.active<1800;
  const speed=want?Math.min(160,Math.max(35,deadline-now+dt)):380;state.amount=Math.max(0,Math.min(1,state.amount+(want?dt/speed:-dt/speed)));if(active&&now>=deadline)state.amount=1;
  return {amount:state.amount,phase:state.amount<=0?'sheathed':state.amount>=1?'drawn':want?'drawing':'stowing'};
 }
 function applyPreset(T,a,p){
  if(a.applied===p.id)return;
  a.root.scale.setScalar(a.baseScale*heightFactor(p));if(a.experimentalShape3527)applyShape3523(T,a,p.id);
  const roles342={};for(const record of a.colors){finishMaterial342(T,record,p);roles342[record.role]=(roles342[record.role]||0)+1;}a.appearance342={preset:p.id,roles:roles342,base:a.kind,geometry:a.original?'original-skinned-mesh':a.experimentalShape3527?'rest-mesh-silhouette':'authored-vrm-mesh',shape:a.shape3523||null,finish:'authored-shader'};
  if(a.vrm&&!a.original&&typeof WWIdentity!=='undefined'){try{a.vrm.humanoid.resetNormalizedPose?.();a.vrm.humanoid.update();WWIdentity.apply(T,a,p)}catch(e){WWIdentity.clear(a);console.warn('Optional wearable fallback',e)}}
  a.applied=p.id;a.motionProfile=p.id;a.fingerBudget356=null;a.fingersResult356=null;a.snapshot362=null;a.lastDiagnostic140=undefined;a.rawDiagnostics140=null;a.action132={};a.secondary132={};a.combatFilter308=null;a.massCombat396=null;a.flowTransition3526=null;a.ready3531=null;a.travel3535=null;a.face3536=null;a.recovery3532=null;a.pivot3532=null;a.support3525=null;a.stanceVectors3525=null;a.kinetic341=null;a.idleCombat341=null;if(a.spring316?.active)springMotion316(a,{},false);if(a.fingers163)for(const side of ['left','right'])for(const f of a.fingers163[side]){f.node.quaternion.copy(f.rest);f.curl=0;f.spread=0}a.idleGroundWeight=0;a.idleAnchor1170=null;a.contacts={};a.contactFrame=null;if(typeof WWMotion!=='undefined')a.motion=WWMotion.newState();
 }
 const remote='https://raw.githubusercontent.com/madjin/vrm-samples/master/vroid/beta/';
 let lib;
 // V35.8: resolve the original asset directory on both Pages and Render.
 const assetBase358=typeof document!=='undefined'&&document.currentScript?.src?new URL('.',document.currentScript.src).href:'/assets/';
 function textureSize358(w,h,max){if(!Number.isFinite(w)||!Number.isFinite(h)||w<1||h<1||Math.max(w,h)<=max)return null;const scale=max/Math.max(w,h);return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))];}
 // Only optional mobile actors use smaller textures. Never modify the primary avatar.
 function optimizeAmbientTextures358(root,max,makeCanvas=()=>document.createElement('canvas')){
  const textures=new Set(),done=new Map();let resized=0,saved=0;
  root.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))for(const t of Object.values(m||{}))if(t?.isTexture)textures.add(t);});
  for(const t of textures){if(t.isCompressedTexture||t.isDataTexture||t.isVideoTexture||t.isRenderTargetTexture||t.isCubeTexture)continue;const im=t.image,key=t.source||t;if(done.has(key)){t.needsUpdate=true;continue;}const dims=textureSize358(im?.width,im?.height,max);if(!dims)continue;
   try{const cv=makeCanvas();cv.width=dims[0];cv.height=dims[1];const ctx=cv.getContext('2d');if(!ctx)continue;ctx.drawImage(im,0,0,...dims);t.image=cv;t.needsUpdate=true;done.set(key,cv);resized++;saved+=(im.width*im.height-dims[0]*dims[1])*4*(t.generateMipmaps?4/3:1);}catch(e){/* preserve original texture on unsupported image types */}
  }return {resized,estimatedBytesSaved:Math.round(saved)};
 }
 // Bounded LRU of compressed source bytes. In-flight requests are deduplicated, never cancelled by eviction.
 function createBufferCache140(fetcher,maxBytes,maxEntries){
  const entries=new Map();
  function trim(){let bytes=0,count=0;for(const e of entries.values())if(e.size!==null){bytes+=e.size;count++}
   for(const [key,e] of entries){if(bytes<=maxBytes&&count<=maxEntries)break;if(e.size===null)continue;entries.delete(key);bytes-=e.size;count--}}
  function get(key){let e=entries.get(key);if(e){entries.delete(key);entries.set(key,e);return e.promise}
   e={size:null,promise:null};entries.set(key,e);
   e.promise=Promise.resolve().then(()=>fetcher(key)).then(data=>{e.size=data.byteLength;trim();return data},err=>{if(entries.get(key)===e)entries.delete(key);throw err});return e.promise
  }
  return {get,stats:()=>({entries:entries.size,bytes:[...entries.values()].reduce((n,e)=>n+(e.size||0),0),pending:[...entries.values()].filter(e=>e.size===null).length})}
 }
 const mobile140=typeof window!=='undefined'&&(window.matchMedia('(pointer:coarse)').matches||Math.min(screen.width,screen.height)<700);
 // Allow slow transfers as long as data keeps arriving, with a bounded overall deadline.
 async function fetchVRM3551(kind,{fetcher=fetch,headerMs=75000,idleMs=45000,totalMs=180000,url=null,cache='default'}={}){
  if(!Object.hasOwn(sources,kind))throw Error('Unknown VRM source');
  const controller=new AbortController(),limit=40*1024*1024;let idleTimer,reason='',reader;
  const abort=why=>{if(!reason){reason=why;controller.abort();}};
  const arm=ms=>{clearTimeout(idleTimer);idleTimer=setTimeout(()=>abort('Không nhận được dữ liệu VRM'),ms);};
  const totalTimer=setTimeout(()=>abort('Vượt thời gian tải VRM'),totalMs);
  try{
   arm(headerMs);
   const r=await fetcher(url||assetBase358+sources[kind]+'.vrm',{signal:controller.signal,cache});
   if(!r.ok){const e=Error('VRM HTTP '+r.status);e.status=r.status;throw e;}
   const size=Number(r.headers.get('Content-Length'));if(size>limit)throw Error('VRM size');
   arm(idleMs);let data;
   if(r.body?.getReader){
    reader=r.body.getReader();const exact=Number.isSafeInteger(size)&&size>=20&&!r.headers.get('Content-Encoding');const direct=exact?new Uint8Array(size):null,parts=[];let count=0;
    while(true){const part=await reader.read();if(part.done)break;if(!part.value?.byteLength)continue;const next=count+part.value.byteLength;if(next>limit||direct&&next>direct.length)throw Error('VRM size');if(direct)direct.set(part.value,count);else parts.push(part.value);count=next;arm(idleMs);}
    if(size>0&&!r.headers.get('Content-Encoding')&&count!==size)throw Error('VRM incomplete');
    if(count<20)throw Error('VRM size');if(direct)data=direct.buffer;else{const joined=new Uint8Array(count);let offset=0;for(const chunk of parts){joined.set(chunk,offset);offset+=chunk.byteLength;}data=joined.buffer;}
   }else{arm(totalMs);data=await r.arrayBuffer();}
   if(data.byteLength<20||data.byteLength>limit)throw Error('VRM size');
   const view=new DataView(data);if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==data.byteLength)throw Error('Invalid VRM GLB');
   return data;
  }catch(e){if(!controller.signal.aborted)controller.abort();if(reason){const err=Error(sources[kind]+': '+reason);err.code='VRM_TIMEOUT';throw err;}throw e;}
  finally{clearTimeout(idleTimer);clearTimeout(totalTimer);try{reader?.releaseLock();}catch{}}
 }
 const avatarDelivery382=new Map();
 function avatarURLs382(kind,base=assetBase358){if(!Object.hasOwn(sources,kind))throw Error('Unknown VRM source');const name=sources[kind]+'.vrm?v=3820';const urls=[base+name];if(base.startsWith('https://wish-world.onrender.com/'))urls.push('https://tantaikhau-bot.github.io/Du-An-Online/assets/'+name);else if(base.startsWith('https://tantaikhau-bot.github.io/'))urls.push('https://wish-world.onrender.com/assets/'+name);return [...new Set(urls)];}
 async function fetchAvatar382(kind,{urls=avatarURLs382(kind),fetcher=fetch}={}){let last;for(let i=0;i<urls.length;i++){const url=urls[i];try{avatarDelivery382.set(kind,{status:'loading',source:url,attempt:i+1});const data=await fetchVRM3551(kind,{fetcher,url,cache:i?'reload':'default'});avatarDelivery382.set(kind,{status:'ready',source:url,attempt:i+1,bytes:data.byteLength});return data;}catch(e){last=e;avatarDelivery382.set(kind,{status:'failed',source:url,attempt:i+1,error:String(e?.message||e).slice(0,160)});}}throw last||Error('No avatar asset source');}
 const buffers=createBufferCache140(fetchAvatar382,(mobile140?24:80)*1024*1024,mobile140?3:6);
 function modelBuffer(kind){return buffers.get(kind)}

 // V33.5: serialize expensive VRM decoding on mobile; local avatar jumps ahead of optional actors.
 function createLoadQueue335(limit=1,maxPending=12){let active=0,peak=0,seq=0,skipped=0;const pending=[];function pump(){while(active<limit&&pending.length){pending.sort((a,b)=>b.priority-a.priority||a.seq-b.seq);const q=pending.shift();if(q.valid&&!q.valid()){skipped++;q.reject(Error('Avatar request obsolete'));continue;}active++;peak=Math.max(peak,active);Promise.resolve().then(q.run).then(q.resolve,q.reject).finally(()=>{active--;pump();});}}return {enqueue(run,priority=0,valid=null){return new Promise((resolve,reject)=>{if(pending.length>=maxPending){let index=-1;for(let i=0;i<pending.length;i++)if(pending[i].priority<priority&&(index<0||pending[i].priority<pending[index].priority))index=i;if(index<0){reject(Error('Avatar load queue full'));return;}pending.splice(index,1)[0].reject(Error('Avatar request superseded'));skipped++;}pending.push({run,priority,valid,resolve,reject,seq:seq++});pump();});},stats:()=>({active,pending:pending.length,peak,skipped,limit,maxPending})};}
 const loadQueue335=createLoadQueue335(mobile140?1:2,mobile140?6:12),playerQueue3527=createLoadQueue335(1,3);
 function modelKey3524(p,original=false){return original?'original-'+p.id:p.source;}
 function load(T,kind,options={}){return (options.priority>=3?playerQueue3527:loadQueue335).enqueue(async()=>{if(kind.startsWith('original-')){const p=roster.find(q=>q.id===kind.slice(9));if(!p||typeof WWOriginal==='undefined')throw Error('Original model unavailable');const a=WWOriginal.build(T,p);try{WWFootIK.calibrateSoles(T,a)}catch{}return a}return loadWithFallback335(T,kind,options)},options.priority||0,options.valid||null);}
 function fallbackSources3527(kind){const list=kind.startsWith('female')?['female','female2','female3','female4']:['male','male2'];return Object.hasOwn(sources,kind)?[kind,...list.filter(x=>x!==kind)]:[];}
 async function loadWithFallback335(T,kind,options={}){let last;const candidates=fallbackSources3527(kind).slice(0,options.priority>=3?3:2);for(const source of candidates){if(options.valid&&!options.valid())throw Error('Avatar request obsolete');try{const a=await loadBase(T,source,!!options.experimentalShape,options);if(source!==kind)a.fallbackBase=kind;return a}catch(e){if(options.valid&&!options.valid())throw Error('Avatar request obsolete');last=e;console.warn('VRM source unavailable',source,String(e?.message||e));}}throw last||Error('Unknown VRM source');}
 async function loadBase(T,kind,experimentalShape=false,options={}){
  lib??=Promise.all([import('three/addons/loaders/GLTFLoader.js'),import(assetBase358+'three-vrm.module.js').catch(()=>import('https://cdn.jsdelivr.net/npm/@pixiv/three-vrm@2.1.2/lib/three-vrm.module.js'))]);
  let modules;try{modules=await lib}catch(e){lib=null;throw e}const [{GLTFLoader},{VRMLoaderPlugin,VRMUtils}]=modules;
  const loader=new GLTFLoader();loader.register(parser=>new VRMLoaderPlugin(parser));
  let gltf;
  const bytes=await modelBuffer(kind);if(options.valid&&!options.valid())throw Error('Avatar request obsolete');
  gltf=await loader.parseAsync(bytes,assetBase358);
  if(options.valid&&!options.valid()){if(gltf.scene)VRMUtils.deepDispose(gltf.scene);throw Error('Avatar request obsolete');}
  const vrm=gltf.userData.vrm;if(!vrm?.humanoid){if(gltf.scene)VRMUtils.deepDispose(gltf.scene);throw Error('Invalid VRM')}
  VRMUtils.rotateVRM0(vrm);VRMUtils.removeUnnecessaryVertices(vrm.scene);VRMUtils.removeUnnecessaryJoints(vrm.scene);
  vrm.humanoid.update();vrm.scene.updateMatrixWorld(true);const box=new T.Box3().setFromObject(vrm.scene,true),size=box.getSize(new T.Vector3());if(!Number.isFinite(size.y)||size.y<.5||size.y>5){VRMUtils.deepDispose(vrm.scene);throw Error('Invalid avatar scale')}
  const root=new T.Group();root.add(vrm.scene);root.rotation.y=Math.PI;root.scale.setScalar(1.68/size.y);vrm.scene.position.y-=box.min.y;
  vrm.scene.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false}});
  const armDown={};for(const side of ['left','right']){const lower=vrm.humanoid.getNormalizedBoneNode(side+'LowerArm');armDown[side]=lower&&Math.abs(lower.position.x)>.01?-Math.sign(lower.position.x):(side==='left'?1:-1)}
  const colors=[],seen=new Set();vrm.scene.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m?.color||seen.has(m))continue;seen.add(m);const role=materialRole342(m.name);colors.push({material:m,base:m.color.clone(),role,original342:snapshotMaterial342(m)})}});
  vrm.humanoid.update();root.updateMatrixWorld(true);
  // VRM0 and VRM1 may have opposite normalized local forward axes. Read toe direction in rest pose.
  let legSign=1;for(const side of ['left','right']){let toe=vrm.humanoid.getNormalizedBoneNode(side+'Toes');if(toe&&Math.abs(toe.position.z)>.015){legSign=Math.sign(toe.position.z);break}}
  let modelForward=new T.Vector3(0,0,1);
  for(const side of ['left','right']){const foot=vrm.humanoid.getRawBoneNode(side+'Foot'),toe=vrm.humanoid.getRawBoneNode(side+'Toes');if(foot&&toe){const d=root.worldToLocal(toe.getWorldPosition(new T.Vector3())).sub(root.worldToLocal(foot.getWorldPosition(new T.Vector3())));d.y=0;if(d.length()>.015){modelForward=d.normalize();break}}}
  const soleHeight=Object.fromEntries(['left','right'].map(side=>{let n=vrm.humanoid.getRawBoneNode(side+'Foot');return [side,n?Math.max(.015,Math.min(.24,n.getWorldPosition(new T.Vector3()).y)):.06]}));
  const a={root,vrm,kind,phase:0,weight:0,elapsed:0,baseScale:root.scale.x,colors,armDown,legSign,modelForward,motionProfile:kind.startsWith('female')?'f1':'m1',motion:WWMotion.newState(),hipsRest:vrm.humanoid.getNormalizedBoneNode('hips')?.position.clone(),springReady:false,T,dispose:()=>VRMUtils.deepDispose(vrm.scene),soleHeight};
  if(mobile140&&options.priority===0)a.textureAudit358=optimizeAmbientTextures358(vrm.scene,1024);
  a.experimentalShape3527=experimentalShape;if(experimentalShape)captureShape3523(T,a);try{WWFootIK.calibrateSoles(T,a)}catch(e){console.warn('Sole calibration fallback',e);a.soleSamples=null}return a;
 }
 // V16.3: normalized VRM finger joints, independent per hand with eased transitions.
 const digits163=['Index','Middle','Ring','Little'];
 function fingerTargets163(mode,gait,jump,time,side,turn=0,result={}){
  const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),g=clamp(Number(gait)||0),j=clamp(Number(jump)||0),t=Number(time)||0;
  let grip=.15+.16*g+.10*j+.018*Math.sin(t*1.6+(side==='left'?0:.8))*(1-g),spread=.030;
  if(mode==='ride'){grip=.80+.012*Math.sin(t*2+(side==='left'?.4:1.1))+.07*clamp(Math.abs(turn));spread=.009}
  else if(mode==='wave'||mode==='cheer'){grip=mode==='wave'&&side==='left'?.25:.075;spread=mode==='wave'&&side==='left'?.028:.062}
  else if(mode==='hand'||mode==='hug')grip=.40;
  else if(mode==='dance'||mode==='duet')grip=.17+.09*Math.sin(t*3);
  else if(mode==='sit')grip=.22;
  const set=(key,c,s)=>{const row=result[key]??=[0,0];row[0]=c;row[1]=s;};for(let i=0;i<4;i++){const digit=digits163[i],k=clamp(grip+(i-1.5)*.045);const ride=mode==='ride';set(digit+'Proximal',k*(ride?.94:.83),spread*(i-1.5));set(digit+'Intermediate',k*(ride?1.27:1.08),0);set(digit+'Distal',k*(ride?.76:.62),0)}
  set('ThumbMetacarpal',grip*(mode==='ride'?.53:.40),grip*(mode==='ride'?.29:.20));set('ThumbProximal',grip*.64,0);set('ThumbDistal',grip*.47,0);return result
 }
 function setupFingers163(a){
  const {T,vrm}=a,h=vrm.humanoid,out={left:[],right:[]};
  for(const side of ['left','right']){
   const get=name=>h.getNormalizedBoneNode(side+name),index=get('IndexProximal'),little=get('LittleProximal'),middle=get('MiddleProximal'),next=get('MiddleIntermediate');
   let palm=new T.Vector3(0,-1,0);
   if(index&&little&&middle&&next){const direction=next.position.clone().normalize(),across=index.position.clone().sub(little.position).normalize(),n=new T.Vector3().crossVectors(direction,across).normalize();if(n.lengthSq()>.5){if(n.dot(palm)<0)n.negate();if(Math.abs(n.dot(palm))>.25)palm.copy(n)}}
   const names=Object.keys(fingerTargets163('idle',0,0,0,side));
   for(const name of names){const node=get(name);if(!node)continue;const follow=name.endsWith('Proximal')?name.replace('Proximal','Intermediate'):name.endsWith('Intermediate')?name.replace('Intermediate','Distal'):name==='ThumbMetacarpal'?'ThumbProximal':name==='ThumbProximal'?'ThumbDistal':null;
    let d=follow&&get(follow)?get(follow).position.clone():node.position.clone();if(name==='ThumbProximal'&&get('ThumbDistal'))d=get('ThumbDistal').position.clone();if(d.lengthSq()<1e-7)d.set(side==='left'?1:-1,0,0);d.normalize();
    let inward=palm.clone();if(name.startsWith('Thumb')&&middle){const across=middle.position.clone().sub(get('ThumbMetacarpal')?.position||new T.Vector3());if(across.lengthSq()>.00001)inward.lerp(across.normalize(),.38)}
    const axis=new T.Vector3().crossVectors(d,inward);if(axis.lengthSq()<1e-6)axis.set(0,0,side==='left'?-1:1);axis.normalize();out[side].push({name,node,axis,spreadAxis:palm.clone(),rest:node.quaternion.clone(),curl:0,spread:0})
   }
  }return out
 }
 function fingerResponse251(f,curl,spread,dt,mode){
  const seconds=Math.max(0,Math.min(.35,Number.isFinite(dt)?dt:0));f.curl=Number.isFinite(f.curl)?f.curl:0;f.spread=Number.isFinite(f.spread)?f.spread:0;
  curl=Number.isFinite(curl)?Math.max(0,Math.min(1.35,curl)):f.curl;spread=Number.isFinite(spread)?Math.max(-.25,Math.min(.25,spread)):f.spread;
  const closing=curl>f.curl,distal=f.name.endsWith('Distal'),middle=f.name.endsWith('Intermediate'),rate=(mode==='combatGrip'?30:mode==='ride'?9:7)*(closing?1:.82)*(distal?.72:middle?.87:1);
  f.curl+=(curl-f.curl)*(1-Math.exp(-seconds*rate));f.spread+=(spread-f.spread)*(1-Math.exp(-seconds*(mode==='combatGrip'?18:6)));return f;
 }
 // V31.2: grip targets by handle and role, including bow release and support hand.
 function combatGrip312(weapon,side,combat,out={}){
  if(!weapon)return null;
  const p=Math.max(0,Math.min(1,Number(combat?.progress)||0)),impact=Math.max(.1,Math.min(.9,combat?.impact??.45)),draw=weapon==='bow'&&side==='right'&&['strike','ultimate'].includes(combat?.kind)&&p<impact;
  const release=weapon==='bow'&&side==='right'&&['strike','ultimate'].includes(combat?.kind)&&p>=impact&&p<impact+.24;if(weapon==='bow'&&side==='right'&&!draw&&!release)return null;
  if(side==='left'&&(!['bow','dual','great'].includes(weapon)||weapon==='great'&&combat&&!['strike','spin','ultimate','guard'].includes(combat.kind)))return null;
  const roles={sword:[.82,1.13,.68,.44],dual:[.88,1.17,.73,.46],great:[.72,1.02,.64,.39],staff:[.70,.98,.60,.40],bow:[.71,1.01,.62,.36]};
  const a=draw||release?[.68,.94,.51,.24]:weapon==='great'&&side==='left'?[.79,1.08,.67,.42]:roles[weapon];if(!a)return null;const clamp=v=>Math.max(0,Math.min(1,v)),squeeze=['strike','spin','ultimate','guard'].includes(combat?.kind)?Math.max(0,1-Math.abs(p-impact)/.24):0,releaseBlend=release?Math.max(.12,1-clamp((p-impact)/.12)) :1,force=(draw? .72+.28*clamp(p/Math.max(.08,impact)):1+.10*squeeze)*releaseBlend;const result=out,set=(k,c,s)=>{const row=result[k]??=[0,0];row[0]=Math.min(1.35,Math.max(0,c));row[1]=s;};for(let i=0;i<4;i++){const digit=digits163[i],f=draw||release?(i===3?.30:1):[.92,.98,1.03,1.06][i];set(digit+'Proximal',a[0]*f*force,.006*(i-1.5));set(digit+'Intermediate',a[1]*f*force,0);set(digit+'Distal',a[2]*f*force,0);}set('ThumbMetacarpal',a[3]*force,.19*releaseBlend);set('ThumbProximal',a[3]*1.35*force,0);set('ThumbDistal',a[3]*.93*force,0);return result;
 }
 function animateFingers163(a,dt,mode,gait,jump,time,turn,weapon=null,combat=null,draw=null){
  a.fingers163??=setupFingers163(a);const {T}=a;let count=0,grip=0;const rot=a.fingerQuat163??=new T.Quaternion();
  a.gripTargets336??={left:{},right:{}};a.relaxedTargets3512??={left:{},right:{}};for(const side of ['left','right']){const grasp=combatGrip312(weapon,side,combat,a.gripTargets336[side]),target=fingerTargets163(mode,gait,jump,time,side,turn,a.relaxedTargets3512[side]),contact=grasp?gripContact3533(draw,combat):0;for(const f of a.fingers163[side]){const relaxed=target[f.name],held=grasp?.[f.name]||relaxed,curl=relaxed[0]+(held[0]-relaxed[0])*contact,spread=relaxed[1]+(held[1]-relaxed[1])*contact;fingerResponse251(f,curl,spread,dt,contact>.3?'combatGrip':mode);f.node.quaternion.copy(f.rest).multiply(rot.setFromAxisAngle(f.spreadAxis,f.spread)).multiply(rot.setFromAxisAngle(f.axis,f.curl));count++;grip+=f.curl}}
  return {joints:count,meanCurl:count?grip/count:0,mode}
 }

 // V33.7: preserve authored collider/drag/stiffness; apply bounded world-space inertia to native spring joints.
 function springMotion316(a,secondary,enabled){
  const manager=a.vrm.springBoneManager;if(!manager?.joints)return 0;
  if(!a.spring316){
   const records=[],counts={hair:0,cloth:0,other:0},seen=new Set();
   for(const joint of manager.joints){const s=joint.settings;if(!s||seen.has(s)||!s.gravityDir?.isVector3||!Number.isFinite(s.gravityPower))continue;seen.add(s);
    const n=(joint.bone?.name||joint.node?.name||'').toLowerCase(),role=/hair|bang|pony|fringe|braid|kami|髪/.test(n)?'hair':/skirt|cloth|cape|coat|dress|ribbon|scarf|sleeve|スカート/.test(n)?'cloth':'other';counts[role]++;records.push({s,gravity:s.gravityDir.clone(),power:s.gravityPower,role});}
   a.spring316={records,counts,dir:new a.T.Vector3(),forward:new a.T.Vector3(),right:new a.T.Vector3(),q:new a.T.Quaternion(),active:false};
  }
  const cache=a.spring316;if(!enabled&&!cache.active)return cache.records.length;
  if(enabled){a.root.getWorldQuaternion(cache.q);cache.forward.copy(a.modelForward).applyQuaternion(cache.q);cache.forward.y=0;if(cache.forward.lengthSq()<1e-6)cache.forward.set(0,0,1);else cache.forward.normalize();cache.right.set(-cache.forward.z,0,cache.forward.x);}
  for(const {s,gravity,power,role} of cache.records){
   if(!enabled){s.gravityDir.copy(gravity);s.gravityPower=power;continue;}
   const hair=role==='hair',cloth=role==='cloth',pitch=hair?secondary.hairPitch:secondary.clothPitch,roll=hair?secondary.hairRoll:secondary.clothRoll;
   const gain=hair?.23:cloth?.27:.085,side=hair?.18:cloth?.22:.065,max=hair?.15:cloth?.19:.065;
   cache.dir.copy(cache.forward).multiplyScalar(-(Number.isFinite(pitch)?pitch:0)*gain).addScaledVector(cache.right,(Number.isFinite(roll)?roll:0)*side);cache.dir.y=-(Number.isFinite(secondary.flutter)?secondary.flutter:0)*(cloth?.07:.035);const len=cache.dir.length();if(len>max)cache.dir.multiplyScalar(max/len);
   s.gravityDir.copy(gravity).multiplyScalar(power).add(cache.dir);const magnitude=s.gravityDir.length();if(magnitude>1e-6){s.gravityDir.divideScalar(magnitude);s.gravityPower=Math.min(Math.max(0,power)+max,magnitude);}else{s.gravityDir.copy(gravity);s.gravityPower=power;}
  }
  cache.active=!!enabled;return cache.records.length;
 }
 // Original character-specific movement profiles: reach, turn direction, flourish.
 const danceProfiles320={m1:[1,1,.82],m2:[.80,1,.66],m3:[1.18,-1,1],m4:[.87,-1,.72],m5:[1.13,1,.94],m6:[.93,-1,.86],m7:[.75,1,.70],m8:[.84,1,.77],m9:[1.20,-1,.99],m10:[.72,-1,.79],f1:[.98,-1,.98],f2:[.76,1,.83],f3:[.73,-1,.86],f4:[.79,-1,.92],f5:[1.10,1,.96],f6:[1.16,1,1],f7:[.78,-1,.82],f8:[.85,-1,.75],f9:[1.06,1,.91],f10:[.90,1,.87]};
 // V33.4: authored motion envelopes; profile variations share safe joint limits.
 function dodgePose334(p,forward,side,roll,out={}){const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},t=clamp(p),f=Number.isFinite(forward)?Math.max(-1,Math.min(1,forward)):-1,s=Number.isFinite(side)?Math.max(-1,Math.min(1,side)):0,len=Math.hypot(f,s)||1,tuck=ease(t/.24)*ease((1-t)/.24);out.tuck=tuck;out.angle=roll?Math.PI*2*ease((t-.12)/.76):0;out.axisX=-f/len;out.axisZ=-s/len;out.lean=roll?.15*tuck:.30*tuck;out.drop=(roll?-.22:-.13)*tuck;return out;}
 function actionFootwork320(move,p,profile='m1',out={}){
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},t=clamp(Number(p)||0),hit=Math.max(.18,Math.min(.82,Number(move?.impact)||.45)),form=Math.max(0,Math.min(4,move?.combo|0)),weapon=move?.weapon||'sword',kind=move?.kind,style=danceProfiles320[profile]||danceProfiles320.m1,melee=['sword','great','dual'].includes(weapon),sign=style[1]*(form%2?-1:1);
  let distance=0,lateral=0,turn=0,hop=0,gesture=0;const approach=ease((t-.07)/Math.max(.15,hit-.07)),recover=ease((t-hit)/Math.max(.15,1-hit)),arc=Math.sin(Math.PI*t);
  if(kind==='strike'&&melee){distance=[.34,.40,.63,.48,.51][form]*style[0]*(weapon==='great'?.80:weapon==='dual'?1.10:1);lateral=[.06,-.07,0,.05,.17][form]*style[0]*style[1];turn=form===4?sign*Math.PI*2*ease((t-.12)/.77):0;gesture=style[2]*arc;if(form===3&&!move?.airborne)hop=.33* Math.pow(Math.sin(Math.PI*ease(t)),1.15);}
  else if(kind==='spin'&&melee){distance=.24*style[0];lateral=.14*style[1];turn=sign*Math.PI*2*ease((t-.10)/.83);gesture=style[2]*arc;}
  else if(kind==='dodge'){const f=Number.isFinite(move?.dodgeForward328)?move.dodgeForward328:-1,side=Number.isFinite(move?.dodgeSide328)?move.dodgeSide328:0;distance=1.30*Math.max(-1,Math.min(1,f));lateral=1.30*Math.max(-1,Math.min(1,side));hop=move?.roll334?0:.08*arc;gesture=arc;}
  else if(kind==='strike'){distance=weapon==='bow'?-.13:.12;gesture=style[2]*arc;}
  if(move?.airborne)hop=0;if(move?.air323===2&&melee)turn=sign*Math.PI*2*ease((t-.10)/.82);if(move?.air323===3)turn=0;
  out.forward=distance*(kind==='dodge'?ease(t):approach);out.side=lateral*(kind==='dodge'?ease(t):Math.sin(Math.PI*approach*.5));out.turn=turn;out.hop=Math.max(0,hop);out.gesture=gesture;out.recovery=recover;out.melee=melee?1:0;return out;
 }
 function boundedFootwork320(previous,desired,maxStep=.18,out={}){
  let x=desired.forward-previous.forward,z=desired.side-previous.side;const len=Math.hypot(x,z);if(!Number.isFinite(len)||len<1e-7){out.forward=0;out.side=0;return out;}const k=Math.min(1,maxStep/len);out.forward=x*k;out.side=z*k;return out;
 }
 // V32.1 authored keyframes: upper arm pitch/yaw/down, elbow curl, wrist roll, repeated for each arm.
 const tracks321={
 sword:[[.16,0,1.36,.30,0,.10,0,1.38,.22,0],[.78,-.58,.91,.80,-.38,.38,.18,1.12,.53,.12],[1.08,-.88,.66,1.08,-.48,.62,.35,.85,.67,.18],[1.38,.78,.46,.30,.48,.43,-.30,1.04,.48,-.12],[.86,1.02,.70,.53,.68,.30,-.42,1.12,.40,-.20],[.22,.12,1.24,.36,.10,.15,0,1.35,.30,0]],
 great:[[.22,0,1.34,.48,0,.24,0,1.24,.56,0],[1.05,-.40,.78,1.03,-.18,.82,.22,.70,.97,.16],[1.67,-.34,.48,1.30,-.20,1.25,.16,.52,1.22,.16],[1.34,.35,.58,.44,.24,1.08,-.20,.61,.55,-.18],[.74,.55,.82,.65,.34,.66,-.27,.82,.75,-.18],[.27,.06,1.25,.56,0,.30,0,1.18,.64,0]],
 dual:[[.20,0,1.30,.32,0,.20,0,1.30,.32,0],[.91,-.71,.72,.81,-.40,.64,.58,.78,.68,.35],[1.20,-.67,.58,1.02,-.48,.92,.77,.56,.97,.40],[1.32,.72,.48,.38,.58,1.21,-.67,.53,.39,-.49],[.86,1.01,.72,.58,.58,.99,-.84,.65,.67,-.57],[.25,.10,1.20,.42,.08,.25,-.10,1.20,.42,-.08]],
 bow:[[.18,0,1.32,.32,0,.30,0,1.17,.46,0],[.82,-.16,.73,.64,-.12,.95,.27,.53,.41,.06],[1.00,-.45,.60,1.23,-.14,1.12,.39,.38,.24,.08],[.96,-.53,.67,1.04,.08,1.11,.36,.39,.22,.05],[.60,-.34,.93,.52,.16,.92,.28,.66,.35,.04],[.19,-.02,1.30,.32,0,.32,.02,1.15,.46,0]],
 staff:[[.23,0,1.32,.44,0,.12,0,1.38,.25,0],[.89,-.50,.80,.83,-.28,.55,.37,.80,.64,.14],[1.38,-.28,.55,1.03,-.38,.89,.43,.62,.81,.24],[1.41,.48,.56,.34,.45,1.05,-.37,.64,.40,-.15],[.86,.68,.83,.60,.60,.64,-.44,.83,.49,-.20],[.27,.12,1.22,.44,.08,.18,0,1.31,.30,0]]
 };
 const variations321=[[1,.0,.0,.0],[ -1,.06,.07,.02],[1,-.24,-.10,.09],[-1,.31,-.10,.18],[1,.18,-.05,.24]];
 const times321=[0,.38,.76,1,1.45,2];
 const clips321={};for(const [weapon,base] of Object.entries(tracks321)){clips321[weapon]=variations321.map(([dir,lift,spread,flourish],form)=>base.map((frame,i)=>{const p=frame.slice(),active=i===0||i===5?0:i===1?.65:1,range=weapon==='bow'?.18:weapon==='great'?.65:1;
 for(const k of [0,5])p[k]=Math.max(0,Math.min(1.85,p[k]+lift*active*range*(k===5?.64:1)));
 for(const k of [1,6])p[k]=Math.max(-1.18,Math.min(1.18,p[k]*(weapon==='bow'?1:dir)+(form===2&&i===3?(k===1?.22:-.16)*range:0)));
 for(const k of [2,7])p[k]=Math.max(.30,Math.min(1.45,p[k]+spread*active*range));
 for(const k of [4,9])p[k]=Math.max(-.82,Math.min(.82,p[k]*(weapon==='bow'?1:dir)+(k===4?1:-1)*flourish*active*range*(i===4?1:.55)));
 if(weapon==='dual'&&form===1){for(let k=0;k<5;k++){const tmp=p[k];p[k]=p[k+5];p[k+5]=tmp;}p[1]*=-1;p[6]*=-1;}
 return p;}));}
 // V35.3.4: individually authored wind-up, impact and follow-through poses.
 // Each row: weapon, name, three [right pitch,yaw,elbow,left pitch,yaw,elbow] keys,
 // then [stance addition, knee load, torso twist, lateral weight transfer].
 const signature3534=Object.freeze({
 m1:['sword','Lữ hành liên trảm',[[.85,-.65,.94,.40,.28,.52],[1.31,.59,.33,.31,-.36,.54],[.68,.77,.72,.52,-.25,.48]],[.025,.05,.075,.012]],
 m2:['great','Sơn hà trọng trảm',[[1.65,-.32,1.25,1.28,.16,1.15],[1.45,.28,.42,1.19,-.18,.57],[.52,.45,.79,.48,-.25,.83]],[.045,.09,.035,.006]],
 m3:['dual','Phong vũ luân kiếm',[[.98,-.85,.88,.65,.76,.59],[1.35,.92,.35,1.10,-.89,.43],[.79,1.03,.62,1.10,-.56,.78]],[.015,.035,.12,.016]],
 m4:['great','Hỏa vũ bổ kiếm',[[1.78,-.20,1.38,1.50,.12,1.30],[1.58,.13,.28,1.23,-.14,.45],[.85,.36,.54,.74,-.30,.71]],[.045,.075,.055,.008]],
 m5:['dual','Dạ hành giao kích',[[.61,-.97,1.05,.80,.55,.89],[1.18,.81,.30,1.46,-.73,.24],[.48,.42,.97,.75,-1.05,.75]],[.032,.085,.09,.015]],
 m6:['sword','Băng nhận xuyên tâm',[[.65,-.31,1.15,.51,.12,.55],[1.48,.15,.19,.35,-.26,.34],[.91,.34,.67,.28,-.18,.48]],[.018,.07,.035,.009]],
 m7:['bow','Lâm phong định tiễn',[[.91,-.34,1.18,1.15,.31,.22],[1.02,-.48,.98,1.14,.34,.19],[.40,-.24,.49,.98,.25,.30]],[.035,.04,.035,.006]],
 m8:['great','Thiên quang phán trảm',[[1.43,-.16,1.32,1.34,.14,1.27],[1.60,.19,.35,1.38,-.10,.48],[.93,.22,.80,.90,-.19,.88]],[.055,.10,.025,.004]],
 m9:['dual','Hắc phong xoáy kiếm',[[1.15,-1.05,.91,.92,.84,.84],[1.39,1.04,.30,1.30,-1.04,.36],[1.02,.90,.63,.73,-.68,.91]],[.05,.055,.14,.017]],
 m10:['staff','Hải triều dẫn pháp',[[.71,-.64,.91,.62,.35,.77],[1.22,.56,.40,1.01,-.28,.53],[.83,.70,.71,.47,-.51,.60]],[.025,.055,.08,.008]],
 f1:['sword','Nguyệt hoa bán nguyệt',[[.72,-.52,.86,.68,.37,.53],[1.23,.87,.38,.64,-.48,.45],[1.03,.64,.60,.39,-.32,.57]],[.018,.045,.09,.012]],
 f2:['staff','Lam ngọc kết ấn',[[1.32,-.20,1.01,.76,.23,.92],[1.49,.25,.37,1.18,-.18,.43],[.86,.34,.75,.80,-.32,.66]],[.015,.035,.04,.006]],
 f3:['bow','Ánh mai lưu tiễn',[[.87,-.43,1.17,1.05,.38,.30],[.98,-.55,1.02,1.12,.42,.21],[.52,-.48,.57,.86,.33,.41]],[.012,.035,.05,.009]],
 f4:['staff','Tử vân lôi ấn',[[1.51,-.42,1.19,.52,.40,.72],[1.62,.37,.26,1.22,-.35,.39],[.98,.60,.57,.60,-.45,.57]],[.03,.055,.08,.01]],
 f5:['sword','Bạch linh hồi vũ',[[.58,-.82,.85,.55,.54,.62],[1.18,.93,.27,.78,-.65,.37],[.92,.94,.64,.51,-.46,.58]],[.008,.025,.11,.013]],
 f6:['dual','Hồng vũ liên hoa',[[1.24,-.73,1.03,.78,.92,.78],[1.49,.79,.27,1.34,-.85,.29],[.95,1.01,.67,1.08,-.67,.64]],[.035,.05,.11,.015]],
 f7:['bow','Thanh trúc tĩnh xạ',[[.78,-.28,1.22,1.14,.23,.18],[.92,-.43,1.10,1.18,.29,.16],[.38,-.20,.62,1.02,.20,.25]],[.025,.065,.025,.005]],
 f8:['staff','Băng tâm tụ linh',[[.94,-.25,1.15,1.07,.18,.88],[1.38,.19,.40,1.20,-.16,.49],[.66,.29,.89,.74,-.26,.77]],[.04,.075,.035,.005]],
 f9:['dual','Dạ nguyệt nghịch kiếm',[[.83,-.95,.80,1.12,.68,1.08],[1.45,.83,.22,1.19,-1.02,.38],[.70,.78,.87,.94,-.89,.69]],[.026,.06,.12,.014]],
 f10:['bow','Kim vũ xuyên tiễn',[[1.03,-.38,1.29,1.22,.35,.27],[1.09,-.50,.96,1.23,.38,.23],[.63,-.32,.47,1.01,.31,.32]],[.03,.05,.045,.007]]
 });
 const signatureClips3534={};
 // Build once. Keep original start/end poses and the weapon-specific hold/aim constraints.
 for(const [id,[weapon,name,keys]] of Object.entries(signature3534)){
  signatureClips3534[id]=clips321[weapon].map((clip,form)=>clip.map((frame,i)=>{
   if(i===0||i===5)return frame.slice();
   const target=keys[i===1||i===2?0:i===3?1:2],p=frame.slice(),channels=[0,1,3,5,6,8],mix=i===1?.32:.53;
   // Reverse forms mirror yaw for melee/staff; preserve the right-hand bow draw.
   const dir=(form===1||form===3)&&weapon!=='bow'?-1:1;
   for(let j=0;j<channels.length;j++){const k=channels[j],v=target[j]*(j===1||j===4?dir:1);p[k]+=mix*(v-p[k]);}
   return p;
  }));
  // Spread the lateral swing across anticipation keys instead of concentrating it immediately before impact.
  if(weapon!=='bow')for(const clip of signatureClips3534[id])for(const k of [1,6])clip[2][k]+=(clip[3][k]-clip[2][k])*.32;
 }
 function signaturePose3534(id,weapon,form,progress,impact,out=[]){
  const row=signature3534[id];if(!row||row[0]!==weapon)return weaponKeyframe321(weapon,form,progress,impact,out);
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),p=clamp(Number.isFinite(progress)?progress:0,0,1),h=clamp(Number.isFinite(impact)?impact:.45,.18,.82),t=p<=h?p/h:1+(p-h)/(1-h),clip=signatureClips3534[id][clamp(form|0,0,4)];
  let k=0;while(k<4&&t>times321[k+1])k++;const u=clamp((t-times321[k])/(times321[k+1]-times321[k]),0,1);
  for(let n=0;n<10;n++)out[n]=u===0?clip[k][n]:u===1?clip[k+1][n]:smoothKey339(clip,k,n,u);return out;
 }
 // V35.3.5: grounded weapon carry, sprint and jump poses. Keys use the same
 // normalized arm channels as combat clips; no world-space displacement.
 const carryStyles3535=Object.freeze({
 sword:[[.14,.08,1.32,.36,.08,.10,0,1.38,.25,0],[.25,.10,1.26,.51,.13,.18,-.08,1.34,.32,0],[.42,-.12,1.20,.72,.15,.30,.08,1.24,.64,-.08],[.48,.12,1.16,.64,.08,.34,-.08,1.25,.45,0]],
 great:[[.20,.05,1.14,.75,.04,.29,-.08,1.10,.77,-.04],[.29,.08,1.12,.84,.08,.38,-.11,1.05,.86,-.06],[.48,.08,1.07,.96,.08,.55,-.10,1.04,.98,-.08],[.55,.10,1.03,.88,.07,.60,-.12,1.02,.90,-.07]],
 dual:[[.20,.14,1.30,.45,.12,.20,-.14,1.30,.45,-.12],[.30,.17,1.23,.57,.16,.31,-.17,1.23,.55,-.16],[.44,.24,1.15,.70,.19,.43,-.23,1.15,.72,-.19],[.48,.20,1.11,.62,.15,.47,-.20,1.11,.64,-.15]],
 bow:[[.10,0,1.38,.25,0,.32,.11,1.18,.45,.04],[.14,0,1.36,.34,0,.40,.14,1.13,.53,.05],[.30,-.08,1.26,.61,0,.55,.18,1.07,.64,.06],[.35,-.10,1.23,.55,0,.60,.15,1.05,.56,.05]],
 staff:[[.22,.06,1.28,.48,.08,.10,0,1.38,.25,0],[.34,.10,1.23,.60,.10,.18,-.05,1.35,.36,0],[.50,.15,1.17,.77,.12,.31,-.08,1.25,.62,-.05],[.55,.13,1.15,.70,.10,.34,-.08,1.22,.47,-.04]]
 });
 function travelCarry3535(st,id,weapon,dt,gait,air,amount,enabled,combat,out={}){
  const rows=carryStyles3535[weapon],h=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),g=Math.max(0,Math.min(1,Number(gait)||0)),lift=Math.max(0,Math.min(1,Number(air)||0));
  const valid=!!rows&&enabled&&!combat,goal=valid?ease3526((Math.max(0,Math.min(1,Number(amount)||0))-.55)/.43):0;
  if(!valid||st.weapon!==weapon||!Number.isFinite(st.weight)){st.weight=0;st.weapon=weapon;st.gait=g;st.air=lift;}
  st.weight+=(goal-st.weight)*(1-Math.exp(-h/(goal>st.weight?.10:.14)));st.gait+=(g-st.gait)*(1-Math.exp(-h/.11));st.air+=(lift-st.air)*(1-Math.exp(-h/.07));
  out.weight=st.weight;out.pose??=[];
  if(!rows){out.weight=0;return out;}
  const u=ease3526(st.gait/.60),r=ease3526((st.gait-.60)/.40),f=ease3526(st.air),row=signature3534[id],own=row?.[0]===weapon?row:null;
  for(let k=0;k<10;k++){let p=rows[0][k]+(rows[1][k]-rows[0][k])*u;p+=(rows[2][k]-p)*r;p+=(rows[3][k]-p)*f;out.pose[k]=p;}
  if(own){const key=own[2][0],gain=.10*(1-.45*r)*(1-.65*f);for(const [j,k] of [[0,0],[1,1],[2,3],[3,5],[4,6],[5,8]]){if((weapon==='bow'&&k<5)||((weapon==='sword'||weapon==='staff')&&k>=5))continue;out.pose[k]+=(key[j]-out.pose[k])*gain;}}
  // One free hand stays on the native locomotion solver.
  out.right=weapon==='bow'?0:out.weight;out.left=['great','dual','bow'].includes(weapon)?out.weight:0;
  return out;
 }
 // Weapon-specific defensive body language, only visual; guard timing is unchanged.
 function defense3535(id,combat,out={}){
  const w=combat?.weapon,row=signature3534[id],p=Math.max(0,Math.min(1,Number(combat?.progress)||0)),guard=combat?.kind==='guard',dodge=combat?.kind==='dodge';
  const env=guard||dodge?ease3526(p/.15)*ease3526((1-p)/.18):0,heavy=w==='great',dual=w==='dual',ranged=w==='bow'||w==='staff',dir=Math.max(-1,Math.min(1,Number(combat?.dodgeSide328)||0)),style=row?.[0]===w?row[3][1]:.05;
  out.weight=env;out.chest=env*(guard?(heavy?.055:ranged?-.035:.025):-.025);out.shoulder=env*(heavy?.07:dual?.045:.025);out.wrist=env*(dual?.10:heavy?.035:ranged?.02:.055);out.head=env*(dodge?dir*.09:0);out.knee=env*(style+.025);return out;
 }
 // V35.3.6: time-based facial effort; only use available standard VRM expressions.
 function combatFace3536(st,id,combat,dt,blocked,out={}){
  const h=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),p=Math.max(0,Math.min(1,Number(combat?.progress)||0)),hit=Math.max(.18,Math.min(.82,Number(combat?.impact)||.45)),row=signature3534[id],kind=combat?.kind;
  const active=!!combat&&!blocked,attack=active&&['strike','spin','ultimate','fire','ice','storm'].includes(kind),guard=active&&kind==='guard',hurt=active&&['hurt','stagger'].includes(kind);
  const env=attack?ease3526(p/.12)*ease3526((1-p)/.20):0,peak=env*Math.exp(-Math.pow((p-hit)/.19,2)),effort=row?row[3][1]*1.5:.075;
  const angry=attack?env*(.14+effort)+peak*.22:guard?Math.sin(Math.PI*p)*.18:0;
  const surprised=hurt?Math.sin(Math.PI*p)*.32:0,relax=active?1-(attack?.65*env:guard?.32*Math.sin(Math.PI*p):.15):1;
  for(const [key,goal,tau] of [['angry',angry,.065],['surprised',surprised,.075],['relax',relax,.13]]){const old=Number.isFinite(st[key])?st[key]:key==='relax'?1:0;st[key]=old+(goal-old)*(1-Math.exp(-h/tau));out[key]=Math.max(0,Math.min(1,st[key]));}
  return out;
 }
 function signatureReady3534(id,weapon,b){
  const row=signature3534[id];if(!row||row[0]!==weapon)return b;
  const w=Math.max(0,Math.min(1,b.weight||0)),heavy=weapon==='great',bow=weapon==='bow',dual=weapon==='dual';
  b.width=Math.min(.44,.19+row[3][0]+(heavy?.065:bow?.035:dual?.025:0));
  const lead=bow?-.14:heavy?.13:dual?.08:.10;
  b.leftHip=-.12+lead;b.rightHip=-.12-lead;
  b.leftKnee=.18+row[3][1]*.8;b.rightKnee=.18+row[3][1]*.5;
  b.leftFoot=-b.leftKnee*.57;b.rightFoot=-b.rightKnee*.57;b.hipYaw=lead*.42;b.chestYaw=-lead*.25;b.drop=-.025-row[3][1]*.1*w;return b;
 }
 function signatureBody3534(id,combat,b){
  const row=signature3534[id];if(!row||row[0]!==combat?.weapon||!['strike','spin'].includes(combat.kind)||combat.airborne||combat.air323)return b;
  const [width,knee,twist,shift]=row[3],p=Math.max(0,Math.min(1,Number(combat.progress)||0)),env=ease3526(p/.12)*ease3526((1-p)/.18),dir=(combat.combo|0)%2?-1:1,load=env*(.45+.55*(b.load||0)),cut=env*(b.cut||0);
  b.width=Math.min(.44,b.width+width*env);b.leftKnee=Math.min(1.18,b.leftKnee+knee*load*(dir>0?1:.5));b.rightKnee=Math.min(1.18,b.rightKnee+knee*load*(dir<0?1:.5));
  b.leftFoot=-b.leftKnee*.57;b.rightFoot=-b.rightKnee*.57;b.chestYaw+=dir*twist*cut;b.hipYaw+=dir*twist*.35*cut;b.shift+=dir*shift*cut;return b;
 }
 // V33.9: monotonic cubic interpolation preserves impact keys without stopping at every intermediate key.
 function smoothKey339(clip,k,n,u){
  const t0=times321[k],t1=times321[k+1],h=t1-t0,a=clip[k][n],b=clip[k+1][n],d=(b-a)/h;
  const slope=(left,right)=>left*right<=0?0:2*left*right/(left+right);
  const m0=k>0?slope((a-clip[k-1][n])/(t0-times321[k-1]),d):0;
  const m1=k+2<clip.length?slope(d,(clip[k+2][n]-b)/(times321[k+2]-t1)):0;
  const u2=u*u,u3=u2*u,v=(2*u3-3*u2+1)*a+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*b+(u3-u2)*h*m1;
  return Math.max(Math.min(a,b),Math.min(Math.max(a,b),v));
 }
 function blendRate339(dt,weapon,kind,p,impact,leg=false){
  const seconds=Math.max(0,Math.min(.10,Number.isFinite(dt)?dt:0)),t=Math.max(0,Math.min(1,Number.isFinite(p)?p:0)),hit=Math.max(.18,Math.min(.82,Number.isFinite(impact)?impact:.45));
  const action=!!kind,near=action?Math.max(0,1-Math.abs(t-hit)/.18):0;
  let tau=action?(weapon==='great'?.084:weapon==='dual'?.054:.066):.095;
  if(leg)tau*=1.15*(1-.18*near);else tau*=1-.30*near;
  if(['hurt','stagger','down'].includes(kind))tau=.030;
  return 1-Math.exp(-seconds/tau);
 }
 function weaponKeyframe321(weapon,form,progress,impact,out=[]){
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),p=clamp(Number.isFinite(progress)?progress:0,0,1),h=clamp(Number.isFinite(impact)?impact:.45,.18,.82),t=p<=h?p/h:1+(p-h)/(1-h),clip=(clips321[weapon]||clips321.sword)[clamp(form|0,0,4)];
  let k=0;while(k<4&&t>times321[k+1])k++;const u=clamp((t-times321[k])/(times321[k+1]-times321[k]),0,1),a=u*u*(3-2*u);
  for(let n=0;n<10;n++)out[n]=u===0?clip[k][n]:u===1?clip[k+1][n]:smoothKey339(clip,k,n,u);
  return out;
 }
 // Authored pose targets: stance width, lead stride, pelvis yaw, lean, knee loading, wrist arc.
 const forms320=[
 [.22,.33,.49,.19,.38,.36], // diagonal cut
 [.25,.31,-.56,.15,.33,.42], // reverse cut
 [.17,.47,.22,.25,.42,.18], // forward thrust
 [.28,.24,-.34,.12,.48,.48], // rising cut
 [.34,.42,.64,.29,.57,.56]  // sweeping finisher
 ];
 // V33.8: signature choreography shared by pose, camera and bounded visual pool.
 // [motif, direction, lift, twist, stance, flourish, spread, focus]
 const ultimate338=Object.freeze({
 m1:['orbit',1,.72,.58,.26,.65,2.4,.44],m2:['cleave',1,.36,.42,.68,.30,2.9,.62],m3:['vortex',-1,.66,1.12,.35,.88,2.1,.38],m4:['phoenix',1,.92,.67,.48,.92,2.8,.56],m5:['cross',-1,.42,1.03,.48,.64,1.8,.36],
 m6:['crescent',1,.55,.66,.42,.53,2.5,.50],m7:['volley',-1,.78,.30,.28,.35,3.1,.57],m8:['judgment',1,.64,.50,.74,.44,3.2,.72],m9:['vortex',1,.48,1.24,.54,.94,2.7,.48],m10:['tide',1,.40,.62,.39,.78,3,.42],
 f1:['crescent',-1,.82,.58,.22,.81,2.6,.43],f2:['prism',1,.92,.24,.28,.47,2.4,.56],f3:['bloom',1,.72,.40,.20,.84,2.5,.40],f4:['thunder',-1,.83,.52,.38,.61,2.7,.68],f5:['orbit',-1,.95,.44,.18,.76,2.1,.34],
 f6:['phoenix',-1,.76,.86,.46,.95,2.5,.51],f7:['volley',1,.63,.42,.25,.62,2.8,.45],f8:['prism',-1,.68,.37,.52,.38,3.2,.64],f9:['cross',1,.62,.93,.33,.87,2.9,.53],f10:['bloom',-1,.88,.36,.31,.72,3.3,.59]
 });
 function ultimateFrame338(id,p,impact,out={}){
  const d=ultimate338[id]||ultimate338.m1,c=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=c(x);return x*x*(3-2*x)};
  p=c(Number.isFinite(p)?p:0);impact=Math.max(.18,Math.min(.82,Number.isFinite(impact)?impact:.5));
  const pre=c(p/impact),post=c((p-impact)/(1-impact)),charge=ease(pre),release=ease(post),env=ease(p/.11)*ease((1-p)/.19);
  out.motif=d[0];out.dir=d[1];out.charge=charge;out.release=release;out.envelope=env;out.load=Math.sin(Math.PI*pre)*env;out.cut=(p<impact?ease((pre-.44)/.56):1-release)*env;out.follow=Math.sin(Math.PI*post)*env;out.lift=d[2]*charge*(1-release)*env;out.twist=d[1]*d[3]*(out.cut-.55*out.load+.30*out.follow);out.stance=d[4]*env;out.flourish=d[5]*out.follow;out.spread=d[6];out.focus=d[7]*env;return out;
 }
 function ultimatePath338(id,i,n,p,impact,yaw,out={}){
  const f=ultimateFrame338(id,p,impact,out),d=ultimate338[id]||ultimate338.m1,c=x=>Math.max(0,Math.min(1,x)),q=f.charge,r=f.release,angle=2*Math.PI*i/Math.max(1,n),a=angle+d[1]*(p*3.2+d[3]*q),s=d[6];let x=0,z=0,y=1,tilt=0,scale=1,alpha=(.18+.72*q)*(1-r),asset='blade';
  switch(d[0]){
   case 'orbit':{const rad=s*(.22+.35*q+.48*r);x=Math.cos(a)*rad;z=Math.sin(a)*rad;y=1.2+d[2]*Math.sin(a)*.5+q*.8;tilt=1.12;break;}
   case 'cleave':case 'judgment':{const rad=s*(.28+.52*q);x=Math.cos(angle)*rad;z=Math.sin(angle)*rad;y=Math.max(.22,1+q*(d[0]==='judgment'?5.1:3.8)-r*6);tilt=Math.PI;scale=1.2+d[4]*.45;break;}
   case 'vortex':{const rad=s*(.2+.48*q+.55*r);x=Math.cos(a+d[1]*r*3)*rad;z=Math.sin(a+d[1]*r*3)*rad;y=.65+(i%3)*.38+Math.sin(a)*.28;tilt=1.45;scale=.9;break;}
   case 'phoenix':{const rad=s*(.2+.38*q+.68*r);x=Math.sin(angle)*rad;z=Math.cos(angle)*rad*.7;y=.8+q*.85+Math.sin(Math.PI*r)*2.1+Math.abs(Math.sin(angle))*.5;asset='orb';scale=.7+q*.55;break;}
   case 'cross':{const lane=(i%2?1:-1),rad=s*(.30+.44*q+.32*r);x=lane*rad;z=(i/Math.max(1,n-1)-.5)*s*1.2;y=1.1+q*.5+(i%2)*.55;tilt=lane*1.1;break;}
   case 'crescent':{const arc=-1.35+2.7*i/Math.max(1,n-1)+d[1]*r*1.3,rad=s*(.32+.5*q+.4*r);x=Math.sin(arc)*rad;z=-Math.cos(arc)*rad;y=1.1+.65*Math.cos(arc)+q*.5;tilt=.9;break;}
   case 'volley':{const lane=(i/Math.max(1,n-1)-.5);x=lane*s*1.2;z=-s*(.25+.65*q+.4*r);y=Math.max(.3,1+q*3.6-r*4.5);asset='arrow';tilt=1.2;scale=1.25;break;}
   case 'tide':{const rad=s*(.18+.48*q+.62*r);x=Math.cos(a)*rad;z=Math.sin(a)*rad;y=.45+Math.sin(angle*2-r*4)*.28+q*.65;asset='orb';scale=1.15;break;}
   case 'prism':{const rad=s*(.25+.52*q+.2*r);x=Math.cos(angle)*rad;z=Math.sin(angle)*rad;y=.5+q*(1.6+(i%2)*.8)-r*.5;asset='ice';scale=.85+q*.65;break;}
   case 'bloom':{const rad=s*(.18+.45*q+.55*r)*(1+.13*Math.cos(angle*3));x=Math.cos(a)*rad;z=Math.sin(a)*rad;y=.5+q*.9+Math.sin(Math.PI*r)*1.2;asset='arrow';tilt=.75;scale=.9;break;}
   case 'thunder':{const rad=s*(.22+.48*q);x=Math.cos(a)*rad;z=Math.sin(a)*rad;y=Math.max(.3,.8+q*4.8-r*5.2);asset='ice';scale=.8;break;}
  }
  yaw=Number.isFinite(yaw)?yaw:0;out.x=x*Math.cos(yaw)+z*Math.sin(yaw);out.z=-x*Math.sin(yaw)+z*Math.cos(yaw);out.y=Math.max(.15,y);out.angle=a+yaw;out.tilt=tilt;out.scale=scale;out.alpha=c(alpha);out.asset=asset;return out;
 }
 function combatBody320(combat,ready=0,out={}){
  const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const kind=combat?.kind||'ready',weapon=combat?.weapon||'sword',form=clamp((combat?.combo|0),0,4),r=forms320[form],p=clamp(Number(combat?.progress)||0),hit=clamp(Number(combat?.impact)||.45,.18,.82);
  const load=p<hit?smooth(p/(hit*.70))*(1-smooth((p-hit*.70)/(hit*.30))):0,cut=p<hit?smooth((p-hit*.48)/(hit*.52)):1-smooth((p-hit)/(1-hit)),follow=p>=hit?Math.sin(Math.PI*clamp((p-hit)/(1-hit))):0;
  if(['hurt','stagger','down','recover'].includes(kind)){out.ultimate338=null;const side=combat.side329||1,fall=kind==='down'?smooth(p):kind==='recover'?1-smooth(p):0,flinch=kind==='hurt'||kind==='stagger'?Math.sin(Math.PI*p)*(kind==='stagger'?1:.55):0,crouch=fall*.44+flinch*.25;return Object.assign(out,{weight:1,width:.19+flinch*.10,leftHip:-.12-crouch,rightHip:-.12-crouch*.65,leftKnee:.15+crouch*1.4,rightKnee:.15+crouch*.95,leftFoot:-.10-crouch*.5,rightFoot:-.10-crouch*.4,hipYaw:side*flinch*.16,hipRoll:side*flinch*.22,hipPitch:-flinch*.24+fall*.12,drop:-crouch*.15,shift:side*flinch*.04,spineYaw:side*flinch*.18,chestYaw:side*flinch*.12,shoulderYaw:0,headYaw:-side*flinch*.14,wrist:0,offhand:0,cut:0,load:0,follow:0});}const active=!!combat,w=active?smooth(p/.10)*smooth((1-p)/.17):0,hold=clamp(ready),stance=Math.max(w,hold*.78);
  const ranged=weapon==='bow'||weapon==='staff',heavy=weapon==='great',dual=weapon==='dual',dodge=kind==='dodge',cast=['fire','ice','storm','ultimate'].includes(kind),spin=kind==='spin';
  const style=danceProfiles320[combat?.profile334]||danceProfiles320.m1,dir=ranged?(weapon==='bow'?-1:1):form%2?-1:1,travel=dodge?.32:cast?.15:spin?.33:r[1]*(ranged?.53:heavy?.80:1)*style[0];
  const turn=(dodge?.1:cast?.25:spin?.70:Math.abs(r[2]))*(ranged?.55:1),twist=dir*(-turn*.65*load+turn*cut+.14*follow);
  const width=(.19+(active?(dodge?.17:cast?.11:r[0])*.58:0))*(heavy?1.14:1),lead=travel*(.30*load+.86*cut+.32*follow),bend=.15+(active?(dodge?.36:cast?.24:r[4])*(.62*load+.82*cut+.28*follow):0);
  const stride=kind==='guard'?.18:dir*lead,shift=dir*(-.035*load+.075*cut+.025*follow);
  out.weight=stance;out.width=width;out.leftHip=-.12+stride;out.rightHip=-.12-stride;out.leftKnee=bend+Math.max(0,-stride)*.54;out.rightKnee=bend+Math.max(0,stride)*.54;
  // A staggered weight transfer: bend the loaded leg and let the trailing heel release.
  if(active&&!dodge&&!cast){const transfer=clamp(cut+.34*follow,0,1),bias=dir*(transfer-load*.65);out.leftKnee=clamp(out.leftKnee+bias*.12,.12,1.18);out.rightKnee=clamp(out.rightKnee-bias*.12,.12,1.18);}
  out.leftFoot=-out.leftKnee*.57;out.rightFoot=-out.rightKnee*.57;out.hipYaw=twist;out.hipRoll=dir*(.09*cut-.06*load);out.hipPitch=.045+(dodge?.24:r[3])*(load*.5+cut*.62);
  out.drop=-.020-(bend-.15)*.12;out.shift=shift;out.spineYaw=-twist*.36;out.chestYaw=twist*.48;out.shoulderYaw=twist*.26;out.headYaw=-twist*.32;
  out.wrist=dir*r[5]*(cut-.40*load)*(.6+follow*.4);out.offhand=(dual?.24:ranged?.08:.30)*dir*(cut-load*.5);out.cut=cut;out.load=load;out.follow=follow;if(kind==='ultimate'){const f=ultimateFrame338(combat.profile334,p,hit,out.ultimate338??={});out.width+=f.stance*.12;out.hipYaw=f.twist*.56;out.spineYaw=-f.twist*.22;out.chestYaw=f.twist*.48;out.shoulderYaw=f.twist*.24;out.headYaw=-f.twist*.18;out.hipPitch=.04+f.stance*.20*f.load-f.lift*.14+f.cut*.13;out.drop=-.02-f.stance*.09*f.load;out.shift=f.dir*(f.cut-f.load)*.035;out.leftHip+=f.dir*f.stance*.12*f.cut;out.rightHip-=f.dir*f.stance*.12*f.cut;out.leftKnee+=f.stance*.20*f.load;out.rightKnee+=f.stance*.16*f.load;out.leftFoot=-out.leftKnee*.57;out.rightFoot=-out.rightKnee*.57;}else out.ultimate338=null;if(dodge){const d=dodgePose334(p,combat.dodgeForward328,combat.dodgeSide328,combat.roll334);out.leftHip=-.12-d.tuck*.70;out.rightHip=-.12-d.tuck*.52;out.leftKnee=.15+d.tuck*.98;out.rightKnee=.15+d.tuck*.85;out.leftFoot=-out.leftKnee*.48;out.rightFoot=-out.rightKnee*.48;out.hipPitch=d.lean;out.hipRoll=-(combat.dodgeSide328||0)*d.tuck*.16;out.drop=d.drop;out.shift=0;}return out;
 }
 // V34.1: kinetic chain with anticipatory pelvis, delayed shoulders and settling wrists.
 // reach, anticipation, follow-through, stance, breathing; each character has a distinct profile.
 const expression341=Object.freeze({
 m1:[.85,.76,.75,.72,.72],m2:[.68,.94,.52,.94,.54],m3:[1.04,.60,1.04,.68,.79],m4:[.92,.88,.87,.88,.63],m5:[.96,.52,.92,.62,.43],
 m6:[.78,.81,.72,.76,.52],m7:[.73,.72,.68,.62,.83],m8:[.70,1,.58,1,.58],m9:[1.06,.83,1.10,.86,.49],m10:[.82,.79,.88,.74,.81],
 f1:[.92,.63,.99,.54,.90],f2:[.80,.85,.84,.66,.73],f3:[.77,.56,.92,.51,1],f4:[.86,.76,.94,.63,.77],f5:[.88,.57,1.06,.49,.86],
 f6:[1.09,.73,1.09,.78,.84],f7:[.79,.62,.82,.56,.94],f8:[.73,.93,.68,.81,.59],f9:[1,.66,1.02,.65,.68],f10:[.83,.72,.95,.61,.89]
 });
 function kineticFrame341(id,combat,out={}){
  const d=expression341[id]||expression341.m1,clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),finite=(v,f=0)=>Number.isFinite(v)?v:f,ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const kind=combat?.kind,weapon=combat?.weapon||'sword',form=clamp(combat?.combo|0,0,4),p=clamp(finite(combat?.progress)),h=clamp(finite(combat?.impact,.45),.18,.82),dir=(form%2?-1:1)*(danceProfiles320[id]||danceProfiles320.m1)[1];
  const enabled=['strike','spin','ultimate','fire','ice','storm'].includes(kind),ranged=weapon==='bow'||weapon==='staff',heavy=weapon==='great',dual=weapon==='dual',env=enabled?ease(p/.09)*ease((1-p)/.19):0;
  const local=(offset)=>clamp((p+offset)/h),advance=local(.055),late=local(-.035),post=clamp((p-h)/(1-h));
  const load=Math.sin(Math.PI*advance)*env,release=(p<h?ease((advance-.46)/.54):1-ease(post))*env,shoulder=(p<h?ease((late-.42)/.58):1-ease(post))*env,follow=Math.sin(Math.PI*post)*env;
  const factor=heavy?.83:dual?1.08:ranged?.58:1,turn=dir*factor*d[0]*(-.18*load+.25*release+.12*follow);
  out.env=env;out.pelvis=turn;out.chest=turn*.62+dir*.07*shoulder;out.neck=-turn*.48;out.load=load;out.release=release;out.follow=follow;out.shift=dir*d[3]*(.016*release-.014*load);
  out.knee=clamp(d[3]*(.10*load+.075*release),0,.22);out.heel=clamp(d[4]*.12*follow,0,.16);out.shoulder=clamp(d[1]*(.10*load+.14*shoulder),0,.25);out.wrist=dir*d[2]*factor*.15*follow;out.offhand=d[2]*factor*.19*follow;out.dir=dir;out.ranged=ranged;return out;
 }
 // Keep a chained attack's recovery connected to the next wind-up, without changing hit timing.
 function comboEnvelope353(weapon,progress,chained=false,queued=false){
  const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0)),ease=v=>{v=clamp(v);return v*v*(3-2*v)};
  const p=clamp(progress),wind=weapon==='great'?.115:weapon==='dual'?.065:.09,recovery=weapon==='great'?.20:weapon==='dual'?.12:.16;
  const entry=chained?.32+.68*ease(p/wind):ease(p/wind);
  const exit=queued? .32+.68*ease((1-p)/recovery):ease((1-p)/recovery);
  return entry*exit;
 }
 // V35.2.9: phase-driven secondary motion and bounded transitions between actual displayed poses.
  // R15.3: asymmetric grapple choreography; angles in radians.
 // pelvis, spine, chest, head, twist, roll, right reach/elbow, left reach/elbow,
 // right/left thigh and knee, arm spread, ankle, compression, wrist.
 const grappleKeys407={
 aim:[[0,[.02,.13,.08,-.07,.12,-.035,1.38,.50,.42,.61,-.14,.20,-.10,.23,.43,0,0,.03]]],
 cast:[[0,[0,.06,.04,0,0,0,.45,1.12,.26,.55,-.16,.25,-.22,.35,.75,0,0,.10]],[.38,[-.05,-.16,-.08,.09,-.19,.05,.85,1.24,.36,.64,-.28,.48,-.17,.32,.62,.12,.035,.24]],[1,[.10,.27,.18,-.13,.16,-.06,1.65,.28,.72,.65,.18,.38,-.34,.73,.45,.22,0,-.14]]],
 pull:[[0,[.10,.27,.18,-.13,.16,-.06,1.65,.28,.72,.65,.18,.38,-.34,.73,.45,.22,0,-.14]],[.23,[.24,.48,.24,-.24,.12,-.10,1.72,.25,.48,.70,.36,.40,-.38,.76,.48,.24,0,-.10]],[.56,[.17,.36,.20,-.18,-.10,.08,1.47,.41,.82,.52,.22,.48,-.15,.68,.50,.16,0,.08]],[.82,[.02,.12,.06,-.05,.07,-.05,1.35,.56,1.04,.56,-.42,.85,-.67,1.05,.51,-.08,0,.12]],[1,[-.03,.05,.03,-.04,0,0,1.42,.46,1.26,.54,-.55,.88,-.68,.99,.46,-.20,0,.04]]],
 land:[[0,[-.03,.05,.03,-.04,0,0,1.42,.46,1.26,.54,-.55,.88,-.68,.99,.46,-.20,0,.04]],[.28,[-.13,.39,.18,-.13,.07,.045,.48,.80,.38,.72,-.67,1.20,-.76,1.28,.72,-.45,.16,.11]],[.66,[.02,.17,.09,-.08,0,-.025,.23,.50,.19,.46,-.28,.56,-.34,.64,1.02,-.19,.055,.04]],[1,[0,.03,0,0,0,0,.08,.24,.08,.24,0,.10,0,.10,1.25,0,0,0]]],
 grab:[[0,[-.03,.05,.03,-.04,0,0,1.42,.46,1.26,.54,-.55,.88,-.68,.99,.46,-.20,0,.04]],[.35,[-.08,.16,.12,-.10,.06,.04,1.64,.74,1.44,.67,-.66,1.10,-.83,1.24,.38,-.18,.035,.12]],[1,[0,.08,.06,-.06,0,0,1.52,.63,1.46,.62,-.52,.91,-.56,.94,.40,-.13,0,.04]]],
 climb:[[0,[0,.08,.06,-.06,0,0,1.52,.63,1.46,.62,-.52,.91,-.56,.94,.40,-.13,0,.04]]]};
 function grappleMotion407(state,gp,dt,climbSpeed=0){
 const sec=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),phase=gp?.phase,keys=grappleKeys407[phase],p=Math.max(0,Math.min(1,Number(gp?.progress)||0));
 state.weight=(state.weight||0)+((keys?1:0)-(state.weight||0))*(1-Math.exp(-sec/(keys ? .045 : .10)));if(!keys)return state;
 let i=0;while(i+1<keys.length&&p>keys[i+1][0])i++;const a=keys[i],b=keys[Math.min(i+1,keys.length-1)],u=a===b?0:ease3526((p-a[0])/(b[0]-a[0]));
 const speed=Math.max(0,Math.min(1,Number(gp.speed407)||0)),slope=Math.max(-1,Math.min(1,Number(gp.slope407)||0)),pull=phase==='pull'?Math.sin(Math.PI*p):0,stepSpeed=Math.max(-1,Math.min(1,Number(climbSpeed)/2.5||0));
 state.cycle=((state.cycle||0)+sec*8*stepSpeed)%(2*Math.PI);state.climb=(state.climb||0)+((phase==='climb'?Math.abs(stepSpeed):0)-(state.climb||0))*(1-Math.exp(-sec*12));const step=Math.sin(state.cycle)*state.climb;
 const v=state.pose??=a[1].slice();const response=1-Math.exp(-sec/.078);
 for(let j=0;j<v.length;j++){let target=a[1][j]+(b[1][j]-a[1][j])*u;if(j===0)target+=pull*.06*Math.sin(p*Math.PI*2);if(j===1)target+=pull*(speed*.13+slope*.12);if(j===2)target+=pull*slope*.09;if(j===3)target-=pull*slope*.10;if(j===4)target+=pull*.07*Math.sin(p*Math.PI*2);if(j===5)target+=pull*.045*Math.sin(p*Math.PI*3);if(j===8)target+=pull*.10*Math.sin(p*Math.PI*2-.4);if(j===10)target+=pull*.12*Math.sin(p*Math.PI*2-.6);if(j===12)target-=pull*.11*Math.sin(p*Math.PI*2-.3);if(j===11)target+=pull*.10*Math.sin(p*Math.PI*2-1);if(j===13)target-=pull*.08*Math.sin(p*Math.PI*2-.7);if(j===6)target+=step*.44;if(j===8)target-=step*.44;if(j===7)target-=step*.20;if(j===9)target+=step*.20;if(j===10)target-=step*.39;if(j===12)target+=step*.39;if(j===11)target+=step*.27;if(j===13)target-=step*.27;if(j===1)target+=state.climb*.045*Math.sin(state.cycle*2);if(j===4)target+=step*.10;if(j===5)target+=step*.08;v[j]+=(target-v[j])*response;}state.phase=phase;return state;}
 // R15.5 sword arts: right shoulder, elbow, wrist roll, chest twist, lean, free arm, knee L/R.
 const swordKeys409={
 advance:[[0,[.55,1.05,-.65,-.45,-.08,.44,.25,.12]],[.34,[1.00,.85,-.85,-.75,.20,.57,.48,.14]],[.52,[1.40,.25,.85,.78,.34,.38,.30,.48]],[1,[.48,.72,.08,.05,.03,.34,.12,.14]]],
 spinHand:[[0,[.65,.80,.10,.16,.03,.46,.22,.18]],[.25,[1.18,.62,-1.15,-.65,.14,.65,.22,.45]],[.54,[1.20,.35,1.80,.52,.16,.74,.42,.21]],[.76,[.90,.58,3.10,.36,.08,.44,.25,.15]],[1,[.45,.75,0,0,.03,.32,.12,.10]]],
 airHorizontal:[[0,[.48,1.0,-.40,-.34,-.10,.48,.48,.62]],[.30,[1.35,.70,-.85,-.60,.08,.85,.82,.52]],[.56,[1.60,.21,.82,.85,.28,.76,.70,.98]],[.80,[.82,.58,.40,.25,.30,.62,.98,1.03]],[1,[.45,.72,0,0,.03,.34,.12,.12]]],
 upcut:[[0,[.08,1.12,-.40,-.18,.25,.35,.44,.30]],[.34,[-.38,.66,-.60,-.36,.36,.46,.55,.38]],[.55,[1.12,.28,.25,.38,.06,.65,.30,.48]],[1,[.45,.74,0,0,.03,.34,.12,.12]]],
 thrust:[[0,[.72,1.35,.12,-.30,-.10,.46,.24,.28]],[.37,[.84,1.25,.10,-.36,.10,.50,.46,.20]],[.52,[1.52,.12,.02,.14,.30,.37,.26,.56]],[1,[.45,.74,0,0,.03,.34,.12,.12]]],
 airVertical:[[0,[.64,1.12,.12,-.12,-.08,.48,.45,.60]],[.35,[2.42,.85,.08,-.13,-.12,1.08,.85,.62]],[.60,[.38,.26,-.24,.18,.52,.48,.86,.94]],[.80,[.22,.65,0,.06,.30,.42,.98,1.05]],[1,[.45,.74,0,0,.03,.34,.12,.12]]],
 waveH:[[0,[.65,1.10,-.75,-.65,-.06,.45,.30,.20]],[.30,[1.05,.95,-.85,-.80,.14,.65,.52,.28]],[.53,[1.48,.20,.78,.90,.27,.52,.30,.58]],[1,[.45,.74,0,0,.03,.34,.12,.12]]],
 waveV:[[0,[.65,1.12,0,0,-.10,.48,.32,.26]],[.30,[2.48,.92,.10,-.12,-.14,1.05,.44,.48]],[.52,[.30,.28,-.25,.10,.49,.44,.60,.66]],[1,[.45,.74,0,0,.03,.34,.12,.12]]],
 chainCyclone:[[0,[.85,1.04,-.50,-.50,.05,.52,.32,.28]],[.25,[1.22,.45,-1.1,-.65,.15,.82,.46,.42]],[.48,[1.52,.23,1.3,.75,.22,.75,.38,.55]],[.73,[1.35,.35,2.9,-.28,.18,.80,.58,.35]],[1,[.45,.74,0,0,.03,.34,.12,.12]]],
 chainRise:[[0,[.05,1.05,-.50,-.24,.32,.45,.52,.34]],[.28,[-.25,.70,-.62,-.38,.38,.50,.58,.38]],[.54,[2.08,.28,1.1,.40,-.10,.94,.36,.51]],[.76,[1.62,.51,2.6,-.22,.12,.78,.52,.34]],[1,[.45,.74,0,0,.03,.34,.12,.12]]]
 };
 function swordPose409(id,p){const keys=swordKeys409[id];if(!keys)return null;p=Math.max(0,Math.min(1,p||0));let i=0;while(i+1<keys.length&&p>keys[i+1][0])i++;const a=keys[i],b=keys[Math.min(i+1,keys.length-1)],u=a===b?0:ease3526((p-a[0])/(b[0]-a[0]));return a[1].map((v,j)=>{let target=b[1][j];if(j===2)target=v+Math.atan2(Math.sin(target-v),Math.cos(target-v));return v+(target-v)*u;});}
 // R15.6: delayed linked body motion, bounded independently of refresh rate.
 function actionFlow410(state,combat,dt){const sec=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),p=Math.max(0,Math.min(1,combat?.progress||0)),hit=Math.max(.18,Math.min(.82,combat?.impact||.45)),active=!!combat&&['strike','spin','fire','ice','storm','ultimate'].includes(combat.kind),pre=active&&p<hit?Math.sin(Math.PI*p/hit):0,post=active&&p>=hit?Math.sin(Math.PI*(p-hit)/(1-hit)):0,side=combat?.mouseSide384==='right'?-1:1,strength=combat?.weapon==='great'?1.15:.85;const goals=[(post*.16-pre*.09)*strength,(post*.20-pre*.12)*side,(post*.11-pre*.08)*side,post*.12*strength,pre*.09+post*.045];const v=state.v??=[0,0,0,0,0];for(let i=0;i<5;i++)v[i]+=(goals[i]-v[i])*(1-Math.exp(-sec/[.065,.085,.105,.12,.09][i]));return v;}
 function ease3526(x){x=Math.max(0,Math.min(1,Number.isFinite(x)?x:0));return x*x*(3-2*x);}
 function flow3526(weapon,form,p,impact,id='m1',out={}){
  p=Math.max(0,Math.min(1,Number.isFinite(p)?p:0));const hit=Math.max(.18,Math.min(.82,Number.isFinite(impact)?impact:.45)),style=expression341[id]||expression341.m1,melee=['sword','great','dual'].includes(weapon),i=Math.max(0,Math.min(4,form|0)),dir=i%2?-1:1,heavy=weapon==='great',dual=weapon==='dual';
  const pre=p<hit?Math.sin(Math.PI*ease3526(p/hit)):0,post=p>hit?Math.sin(Math.PI*ease3526((p-hit)/(1-hit))):0,env=ease3526(p/.10)*ease3526((1-p)/.17),f=melee?env*(heavy?.65:dual?1.12:1):0;
  out.shoulder=f*style[0]*(.085*pre+.10*post);out.elbow=f*style[1]*(.065*pre-.055*post);out.wrist=f*style[2]*dir*(.06*pre+.16*post);out.offhand=f*(dual?.075:.16)*style[2]*post;out.torso=f*dir*(.06*pre+.11*post);out.head=-out.torso*.40;return out;
 }
 // V36.4: grounded transitions keep a small amount of the displayed leg pose.
 function groundedFluid364(pose,blocked=false,airHeight=0,hop=0){
  return !blocked&&!(airHeight>.006)&&!(hop>.012)&&(!pose||(!pose.airborne&&!pose.air323&&!pose.roll334&&['strike','spin','guard','dodge','fire','ice','storm','ultimate'].includes(pose.kind)));
 }
 function fluidTransition364(pose,weight,grounded){return grounded&&pose?Math.max(0,Math.min(.42,(Number(weight)||0)*(pose.kind==='dodge'?.28:.42))):0;}
 function fluidBody364(pose,b,grounded){
  if(!pose||!grounded||!['strike','spin','guard','dodge'].includes(pose.kind))return b;
  const p=Math.max(0,Math.min(1,Number(pose.progress)||0)),h=Math.max(.18,Math.min(.82,Number(pose.impact)||.45)),melee=['sword','great','dual'].includes(pose.weapon);
  const env=ease3526(p/.12)*ease3526((1-p)/.19),pre=p<h?Math.sin(Math.PI*p/h):0,post=p>=h?Math.sin(Math.PI*(p-h)/(1-h)):0,dir=(pose.combo|0)%2?-1:1;
  const counter=pose.counter&&pose.kind==='strike'&&melee?1:0;
  const turn=melee&&['strike','spin'].includes(pose.kind)?dir*env*(-.025*pre+.035*post):0;
  b.width=Math.min(.48,Math.max(b.width,.20+env*(pose.kind==='dodge'?.09:pose.kind==='spin'?.08:.04)));
  b.hipYaw+=turn;b.chestYaw-=turn*.35;b.shoulderYaw+=turn*.55;b.wrist+=turn*.40;
  if(counter){b.drop-=.018*env*pre;b.hipPitch+=.035*env*(post-pre);b.leftKnee=Math.min(1.18,b.leftKnee+.065*env*pre);b.rightKnee=Math.min(1.18,b.rightKnee+.045*env*pre);}
  return b;
 }
 function transition3526(state,pose,dt,blocked=false){
  const eligible=!blocked&&pose&&['strike','spin','guard','fire','ice','storm','ultimate','dodge'].includes(pose.kind),key=eligible?(pose.kind+':'+(pose.sequence3526??pose.combo??0)+':'+pose.weapon):null;
  if(!eligible){state.key=null;state.age=0;return {capture:false,weight:0};}
  const capture=state.key!==key; if(capture){state.key=key;state.age=0;}
  state.age=(state.age||0)+Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
  const duration=pose.kind==='dodge'?.070:pose.kind==='guard'?.095:pose.counter?.080:pose.weapon==='great'?.150:pose.weapon==='dual'?.100:.135;
  const p=Math.max(0,Math.min(1,Number.isFinite(pose.progress)?pose.progress:0)),hit=Math.max(.18,Math.min(.82,Number.isFinite(pose.impact)?pose.impact:.45));
  return {capture,weight:(1-ease3526(state.age/duration))*(1-ease3526(p/(hit*.65)))};
 }
 function sheathPath3526(amount,bladeLength,out={}){const a=Math.max(0,Math.min(1,Number.isFinite(amount)?amount:0)),len=Math.max(.1,Math.min(1.6,Number.isFinite(bladeLength)?bladeLength:1));out.hand=ease3526(a);out.axial=Math.sin(Math.PI*a)*len*.30;out.reach=Math.sin(Math.PI*a)*.85;return out;}
 // V35.3.1: staged reach, axial release and recovery; continuous on reversal.
 function carryPath3531(amount,bladeLength,weapon,out={}){
  const a=Math.max(0,Math.min(1,Number.isFinite(amount)?amount:0)),len=Math.max(.1,Math.min(1.6,Number.isFinite(bladeLength)?bladeLength:1));
  const limit=weapon==='great'?.46:weapon==='dual'?.55:.62;
  const lift=ease3526((a-.12)/.39),exit=ease3526((a-.48)/.52);
  out.hand=ease3526((a-.25)/.75);out.rotation=ease3526((a-.49)/.51);
  out.axial=len*limit*lift*(1-exit);out.reach=ease3526(a/.16)*(1-ease3526((a-.78)/.22));
  return out;
 }
 function carryMotion3531(state,now,id,active,valid,deadline=Infinity){
  if(!Number.isFinite(now))now=Number.isFinite(state.last)?state.last:0;
  if(!valid||!['sword','great','dual'].includes(id)){state.id=null;state.amount=0;state.last=now;state.active=-Infinity;return {amount:1,phase:'none'};}
  if(state.id!==id){state.id=id;state.amount=0;state.last=now;state.active=-Infinity;}
  const dt=Math.max(0,Math.min(100,now-state.last));state.last=Math.max(now,state.last);
  if(active)state.active=now;
  const want=active||now-state.active<1800,draw=id==='great'?245:id==='dual'?190:210,stow=id==='great'?680:id==='dual'?480:540;
  if(want){const remaining=Number.isFinite(deadline)?Math.max(1,deadline-now+dt):Infinity;
   state.amount=Math.min(1,state.amount+Math.max(dt/draw,(1-state.amount)*Math.min(1,dt/remaining)));
   if(active&&now>=deadline)state.amount=1;
  }else state.amount=Math.max(0,state.amount-dt/stow);
  return {amount:state.amount,phase:state.amount<=0?'sheathed':state.amount>=1?'drawn':want?'drawing':'stowing'};
 }
 function relaxedReady3531(state,dt,armed,moving,ready,blocked){
  const goal=armed&&!blocked?ease3526((.43-moving)/.34)*Math.max(0,Math.min(1,Number(ready)||0)):0;
  if(blocked){state.value=0;return 0;}
  const old=Number.isFinite(state.value)?state.value:0;
  state.value=old+(goal-old)*(1-Math.exp(-Math.max(0,Math.min(.1,Number(dt)||0))/(goal>old?.095:.16)));
  if(state.value<.001)state.value=0;return state.value;
 }
 // V35.3.2: retain the displayed upper-body pose briefly when a melee sequence ends.
 function recovery3532(st,combat,dt,blocked,moving,out={}){
  const h=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)),melee=!!combat&&['strike','spin'].includes(combat.kind)&&['sword','great','dual'].includes(combat.weapon);
  out.capture=false;out.weight=0;
  if(blocked){st.wasMelee=false;st.age=1;return out;}
  if(combat){st.wasMelee=melee;st.weapon=combat.weapon;st.age=1;return out;}
  if(st.wasMelee){st.wasMelee=false;st.age=0;out.capture=true;}
  st.age=(Number.isFinite(st.age)?st.age:1)+h;
  const length=st.weapon==='great'?.24:st.weapon==='dual'?.13:.19;
  out.weight=(1-ease3526(st.age/length))*(1-.65*ease3526((Number(moving)||0)/.8));return out;
 }
 // V35.3.3: weapon-aware follow-through, a stable guard, and progressive hand contact.
 function gesture3533(combat,out={}){
  const p=Math.max(0,Math.min(1,Number(combat?.progress)||0)),hit=Math.max(.18,Math.min(.82,Number(combat?.impact)||.45)),id=combat?.weapon,melee=['sword','great','dual'].includes(id),kind=combat?.kind;
  const active=melee&&['strike','spin'].includes(kind),dir=(combat?.combo|0)%2?-1:1,heavy=id==='great',dual=id==='dual';
  const load=active&&p<hit?Math.sin(Math.PI*ease3526(p/hit)):0,follow=active&&p>hit?Math.sin(Math.PI*ease3526((p-hit)/(1-hit))):0,env=ease3526(p/.09)*ease3526((1-p)/.16);
  const f=env*(heavy?.74:dual?1.1:1);
  out.shoulder=f*(.055*load+.085*follow);out.wrist=dir*f*(.04*load+.09*follow)||0;out.head=dir*f*(.095*load-.035*follow)||0;out.chest=dir*f*(-.05*load+.075*follow)||0;
  out.guard=kind==='guard'?ease3526(p/.14)*ease3526((1-p)/.15):0;
  return out;
 }
 function gripContact3533(draw,combat){
  if(!draw||draw.phase==='none'||draw.phase==='drawn')return 1;
  if(draw.phase==='sheathed')return 0;
  return ease3526((Math.max(0,Math.min(1,Number(draw.amount)||0))-.035)/.20);
 }
 function readyWeight359(armed,moving,ready){return armed&&Number.isFinite(moving)&&moving<.25?Math.max(0,Math.min(1,Number.isFinite(ready)?ready:0)):0;}
 function idleStance352(weight,id,t){const w=Math.max(0,Math.min(1,Number.isFinite(weight)?weight:0)),d=expression341[id]||expression341.m1,phase=Number.isFinite(t)?t:0;return {spread:.055*w,toe:.035*w,lead:.018*w*Math.sin(phase*.72+d[3])};}
 function idleCombat341(id,weapon,t,weight,out={}){
  const d=expression341[id]||expression341.m1,t0=Number.isFinite(t)?t:0,w=Math.max(0,Math.min(1,Number.isFinite(weight)?weight:0)),seed=id?.charCodeAt?.(0)||109,phase=t0*.9+seed*.19+(parseInt(id?.slice(1),10)||1)*.71;
  const breath=Math.sin(t0*2.15+phase*.17)*d[4]*w,shift=Math.sin(phase)*d[3]*w,heavy=weapon==='great',ranged=weapon==='bow'||weapon==='staff';
  out.breath=breath*.028;out.shift=shift*.014;out.roll=shift*.025;out.width=(heavy?.28:ranged?.20:.23)*w;out.knee=(heavy?.22:.17)*w;out.lead=shift*.035;return out;
 }
 function ambientFingerStep356(a,dt,detail,mode,important){const step=Number.isFinite(dt)?Math.max(0,Math.min(.35,dt)):0;const state=a.fingerBudget356??={elapsed:0,mode:null,detail:null};const changed=state.mode!==mode||state.detail!==detail;state.mode=mode;state.detail=detail;if(!a.ambient356||detail===0||important||!['idle','walk','run'].includes(mode)){state.elapsed=0;return step}state.elapsed=Math.min(.35,state.elapsed+step);if(!changed&&state.elapsed<(detail>=2?.15:.10))return null;const elapsed=state.elapsed;state.elapsed=0;return elapsed}
 // V36.2: retain live pose evaluation, but sample expensive diagnostic snapshots for distant ambient actors.
 function poseSnapshotDue362(a,t,detail,mode,important){if(!a.ambient356||detail===0||important||!['idle','walk','run'].includes(mode))return true;const state=a.snapshot362;if(!state||state.mode!==mode||state.detail!==detail||!Number.isFinite(t)||t<state.time||t-state.time>=.25){a.snapshot362={time:t,mode,detail};return true;}return false;}
 function animate(a,dt,gait,mode='idle',jump=0,detail=0,ground=null){
  const {vrm}=a,cache=a.boneCache356?.humanoid===vrm.humanoid?a.boneCache356:(a.boneCache356={humanoid:vrm.humanoid,nodes:Object.create(null)}),boneNode356=name=>Object.hasOwn(cache.nodes,name)?cache.nodes[name]:(cache.nodes[name]=vrm.humanoid.getNormalizedBoneNode(name));if(a.idleOffset1170){a.root.position.x-=a.idleOffset1170.x;a.root.position.z-=a.idleOffset1170.z;a.idleOffset1170=null}dt=Number.isFinite(dt)?Math.min(.35,Math.max(0,dt)):0;a.elapsed=(a.elapsed||0)+dt;a.motion??=WWMotion.newState();let j=jump&&typeof jump==='object'?jump:{height:Number.isFinite(jump)?jump:0,velocity:0},v=WWMotion.step(a.motion,dt,gait,j,mode,a.motionProfile),t=a.elapsed;
  a.weight=a.motion.walk+a.motion.run;const settle=mode==='idle'&&!WWMotion.phaseOf(j)?Math.max(0,1-(a.weight+a.motion.jump)*5):0;
  if(settle>0){v={...v};const blend=(x,y)=>x+(y-x)*settle;v.hipSide=blend(v.hipSide,v.hipSide*.22);v.hipYaw=blend(v.hipYaw,v.hipYaw*.35);v.hipRoll=blend(v.hipRoll,v.hipRoll*.30);v.hipX=blend(v.hipX,.012);v.hipY=blend(v.hipY,-.022);for(const side of ['L','R']){v['hip'+side]=blend(v['hip'+side],-.11);v['knee'+side]=blend(v['knee'+side],.22);v['ankle'+side]=blend(v['ankle'+side],-.11)}}
  const pivot=WWMotion.pivot3532(a.pivot3532??={},dt,j.turn,j.speed,detail===0&&Number.isFinite(j.turn)&&Number.isFinite(j.speed)&&!j.combat291&&!WWMotion.phaseOf(j)&&['idle','walk','run'].includes(mode));
  function bone(name,x=0,y=0,z=0){let b=boneNode356(name);if(b)b.rotation.set(x,y,z)}
  const left=a.armDown?.left??1,right=a.armDown?.right??-1,sign=a.legSign||1;
  const hips=boneNode356('hips');if(hips&&a.hipsRest){hips.position.copy(a.hipsRest);hips.position.y+=v.hipY-pivot.drop;hips.position.x+=(v.hipSide||0)+pivot.shift}
  bone('hips',sign*v.hipX,v.hipYaw+pivot.yaw,v.hipRoll);bone('spine',sign*v.spineX,v.spineYaw,v.spineRoll);bone('chest',sign*v.spineX*.3,-v.shoulderY,v.spineRoll*.3);
  bone('leftShoulder',0,v.shoulderY,0);bone('rightShoulder',0,-v.shoulderY,0);
  bone('leftUpperArm',sign*v.armL,0,left*(Math.PI/2-v.spread));bone('rightUpperArm',sign*v.armR,0,right*(Math.PI/2-v.spread));
  bone('leftLowerArm',-sign*v.elbowL,0,0);bone('rightLowerArm',-sign*v.elbowR,0,0);
  // Relax the standing silhouette slightly; locomotion and action overlays retain their authored targets.
  const relaxed352=idleStance352(settle,a.motionProfile,t),legL3523=boneNode356('leftUpperLeg'),legR3523=boneNode356('rightUpperLeg'),legDir3523=Math.sign(stanceSpread3523(legL3523?.position.x,legR3523?.position.x,.2));
  bone('leftUpperLeg',sign*(v.hipL+relaxed352.lead+pivot.hipL),relaxed352.toe+pivot.toeL,legDir3523*relaxed352.spread);bone('rightUpperLeg',sign*(v.hipR-relaxed352.lead+pivot.hipR),-relaxed352.toe+pivot.toeR,-legDir3523*relaxed352.spread);
  bone('leftLowerLeg',sign*Math.min(1.12,v.kneeL+pivot.kneeL));bone('rightLowerLeg',sign*Math.min(1.12,v.kneeR+pivot.kneeR));bone('leftFoot',sign*v.ankleL);bone('rightFoot',sign*v.ankleR);
  // Distribute head motion over neck and head; counter the chest without snapping.
  const neck=boneNode356('neck');
  if(neck){bone('neck',sign*v.headX*.35,v.headY*.30,v.headZ*.35);bone('head',sign*v.headX*.65,v.headY*.70,v.headZ*.65)}else bone('head',sign*v.headX,v.headY,v.headZ);
  bone('upperChest',sign*v.spineX*.09,-v.shoulderY*.30,v.spineRoll*.18);
  // Locomotion stays on the established arm solver. Blend action targets over its output.
  WWArms.apply(a,v,dt);
  // Mild wrist follow-through; riding wrist orientation is still solved by the rein IK.
  a.wrist251??={left:{x:0,y:0,z:0},right:{x:0,y:0,z:0}};
  for(const side of ['left','right']){const hand=boneNode356(side+'Hand');if(hand){const jolt=a.motion.jump||0,sg=side==='left'?1:-1,sm=a.wrist251[side],swing=side==='left'?v.armL:v.armR,walk=Math.min(1,a.weight),k=1-Math.exp(-dt/.075);
   const x=mode==='ride'?0:Math.max(-.13,Math.min(.13,-swing*.13-.09*jolt*Math.max(0,Math.min(1,(j.velocity||0)/4)))),y=mode==='ride'?0:sg*(.035+.035*walk),z=mode==='ride'?0:sg*(Math.sin(t*1.8)*.035*(1-walk)+.06*jolt+.025*walk);
   sm.x+=(x-sm.x)*k;sm.y+=(y-sm.y)*k;sm.z+=(z-sm.z)*k;hand.rotation.set(sm.x,sm.y,sm.z);
  }}
  a.action132??={};const weights=WWMotion.actionBlend132(a.action132,WWMotion.phaseOf(j)?'idle':mode,dt);const socialBlocked256=mode==='ride'||(!!WWMotion.phaseOf(j)&&!j.grapple393&&!(j.combat291?.kind==='strike'&&j.combat291?.airborne));
  function overlay(name,x,y,z,w){if(!w||!Number.isFinite(w))return;w=Math.max(0,Math.min(1,w));const b=boneNode356(name);if(b){b.rotation.x+=(x-b.rotation.x)*w;b.rotation.y+=(y-b.rotation.y)*w;b.rotation.z+=(z-b.rotation.z)*w}}
  const sitting=WWMotion.phaseOf(j)?0:(weights.sit||0)+(weights.ride||0),dancing=(weights.dance||0)+(weights.duet||0);
  if(sitting){for(const side of ['left','right']){overlay(side+'UpperLeg',-sign*1.1,0,0,sitting);overlay(side+'LowerLeg',sign*1.2,0,0,sitting);overlay(side+'UpperArm',-.35,0,(side==='left'?left:right)*1.25,sitting)}}
  // V14.9: independent pelvis, lumbar, chest and head response. Keep contact targets in the mount solver.
  if(j.mountHorse&&mode==='ride'){
   const phase=Number(j.mountPhase)||0,state=j.mountState||'ride_idle',blend=Math.max(0,Math.min(1,j.mountBlend??1)),gait=Math.max(0,Math.min(1,Number(j.mountGait)||0));
   // forward lean, pelvic pitch/roll, lumbar response, chest response, thigh/knee/elbow targets
   const poses={ride_idle:[.025,.025,.012,.025,.015,.66,.86,.72],ride_walk:[.055,.11,.055,.085,.06,.69,.89,.76],ride_trot:[.12,.19,.075,.14,.10,.76,.96,.79],ride_gallop:[.29,.24,.095,.19,.13,.88,1.04,.88],mount_start:[.20,.04,.03,.06,.03,.75,.94,.76],dismount:[.18,.04,.03,.06,.03,.72,.91,.74]};
   const target=poses[state]||poses.ride_idle,sm=a.mountMotion149??={pose:target.slice(),pitch:0,roll:0,breath:0};const alpha=1-Math.exp(-dt*7);
   sm.pose=sm.pose.map((x,i)=>x+(target[i]-x)*alpha);const m=sm.pose;
   const p=Math.sin(phase),p2=Math.sin(phase*2-.35),turn=Math.max(-1,Math.min(1,Number(j.mountTurn??j.turn)||0)),brake=Math.max(0,Math.min(1,Number(j.mountBrake)||0));
   const pelvisPitch=p*m[1]*gait,pelvisRoll=Math.cos(phase)*m[2]*gait;
   sm.pitch+=(pelvisPitch-sm.pitch)*(1-Math.exp(-dt*13));sm.roll+=(pelvisRoll-sm.roll)*(1-Math.exp(-dt*11));
   const idle=Math.max(0,Math.min(1,Number(j.mountIdle)||0)),scan=(Math.sin(t*.47)*.075+Math.sin(t*.19)*.055)*idle,settle=Math.sin(t*.85)*.018*idle;const breath=Math.sin(t*1.75)*(.016+.018*idle)*(1-gait*.6),lumbar=-sm.pitch*.62+Math.sin(phase-.55)*m[3]*gait,chest=-lumbar*.45+Math.sin(phase*2-.8)*m[4]*gait*.45;
   overlay('hips',sign*(sm.pitch-.025)*blend,Math.sin(phase)*.045*gait,(sm.roll+settle*.4)*blend,1);
   overlay('spine',sign*(m[0]*blend+lumbar+breath-brake*.19),-turn*.12+scan*.20,-sm.roll*.7+turn*.12+settle,1);
   overlay('chest',sign*(chest+breath*.8-brake*.055),turn*.08+scan*.26,-sm.roll*.25+settle*.5,1);
   overlay('upperChest',-sign*chest*.35,0,sm.roll*.12,1);
   overlay('neck',-sign*(lumbar+chest)*.32,turn*.045+scan*.40,sm.roll*.1+settle*.35,1);
   overlay('head',-sign*(lumbar+chest)*.42,turn*.08+scan,sm.roll*.25+settle*.6,1);
   for(const side of ['left','right']){const lateral=side==='left'?1:-1,down=side==='left'?left:right,shift=Math.sin(phase+lateral*.4)*gait+Math.sin(t*1.13+lateral*.5)*.09*idle;
    overlay(side+'UpperLeg',-sign*(m[5]+.045*shift)*blend,0,lateral*.65*blend,1);
    overlay(side+'LowerLeg',sign*(m[6]+.065*p2*gait)*blend,0,0,1);
    overlay(side+'UpperArm',-sign*(.50+m[0]*.75+.065*shift)*blend,0,down*(1.30+.045*shift)*blend,1);
    overlay(side+'LowerArm',-sign*(m[7]+.12*p2*gait+breath)*blend,0,0,1);
    overlay(side+'Hand',sign*(.035*shift-brake*.10),turn*.06,lateral*.035*shift,1);
    overlay(side+'Foot',-sign*(.08+.065*p2*gait),0,0,1)
   }
   if(state==='mount_start'||state==='dismount'){overlay('rightUpperLeg',-sign*(.5+Math.sin(Math.PI*blend)*.85),0,-Math.sin(Math.PI*blend)*.8,1);overlay('spine',sign*(.15+.28*Math.sin(Math.PI*blend)),0,.12*Math.sin(Math.PI*blend),1)}
  }else a.mountMotion149=null;
  if(!socialBlocked256){const clocks=a.action132.clocks255||{},danceTime=(weights.duet||0)>(weights.dance||0)?(clocks.duet||0):(clocks.dance||0),waveTime=clocks.wave||0;
  if(dancing){overlay('leftUpperArm',Math.sin(danceTime*4)*.4,0,left*.85,dancing);overlay('rightUpperArm',-Math.sin(danceTime*4)*.4,0,right*.85,dancing);overlay('spine',0,Math.sin(danceTime*2)*.15,Math.sin(danceTime*4)*.09,dancing)}
  overlay('rightUpperArm',-.25,0,-right*.25,weights.wave);overlay('rightLowerArm',-.8,0,Math.sin(waveTime*5)*.35,weights.wave);
  overlay('spine',sign*.27,0,0,weights.bow);overlay('head',sign*.12,0,0,weights.bow);
  for(const side of ['left','right']){const down=side==='left'?left:right;
   overlay(side+'UpperArm',-sign*.85,0,down*.45,weights.cheer);overlay(side+'LowerArm',-sign*.65,0,0,weights.cheer);
   overlay(side+'UpperArm',-sign*.70,0,down*1.12,weights.hug);overlay(side+'LowerArm',-sign*.48,0,0,weights.hug);
  }
  overlay('rightUpperArm',-sign*.22,0,right*1.05,weights.hand);
  overlay('rightLowerArm',-sign*.35,0,0,weights.hand);
  overlay('head',-.04,0,.075,(weights.photo||0)+(weights.portrait||0));}
  // V29.1: combat overlay on the actual skinned avatar, before humanoid/IK update.
  const combat=j.combat291;
  // V30.7: blend locomotion and combat through a persistent pose filter.
  const names308=['hips','spine','chest','upperChest','neck','head','leftShoulder','rightShoulder','leftUpperArm','rightUpperArm','leftLowerArm','rightLowerArm','leftHand','rightHand','leftUpperLeg','rightUpperLeg','leftLowerLeg','rightLowerLeg','leftFoot','rightFoot'];
  const filter308=a.combatFilter308??={bones:names308.map(name=>{const node=boneNode356(name);return {node,leg:/Leg|Foot/.test(name),q:node?node.quaternion.clone():new a.T.Quaternion()}}),weight:0};
  const armed308=!!j.weapon307&&(j.draw3523?.amount??1)>.65&&!socialBlocked256&&['idle','walk','run'].includes(mode);
  const travel=travelCarry3535(a.travel3535??={},a.motionProfile,j.weapon307,dt,a.weight,a.motion.jump,j.draw3523?.amount??1,detail===0&&['idle','walk','run'].includes(mode)&&!['drawing','stowing'].includes(j.draw3523?.phase),combat,a.travelOut3535??={});
  if(detail>0&&armed308&&!combat){const bow=j.weapon307==='bow',dual=j.weapon307==='dual',great=j.weapon307==='great',hold=.30+.20*(1-Math.min(1,a.weight));overlay('rightLowerArm',-sign*.24,0,0,bow?0:hold);overlay('rightUpperArm',sign*.06,0,right*1.43,bow?0:hold);if(bow||dual||great){overlay('leftLowerArm',-sign*(great?.48:.28),0,0,hold);overlay('leftUpperArm',sign*.04,0,left*1.42,hold)}}
  if(travel.weight>.001){const k=travel.pose;overlay('rightUpperArm',-sign*k[0],k[1],right*k[2],travel.right*.76);overlay('rightLowerArm',-sign*k[3],0,0,travel.right*.82);overlay('rightHand',0,0,k[4],travel.right*.65);overlay('leftUpperArm',-sign*k[5],k[6],left*k[7],travel.left*.76);overlay('leftLowerArm',-sign*k[8],0,0,travel.left*.82);overlay('leftHand',0,0,k[9],travel.left*.65);}
  if(combat&&!socialBlocked256){
   const p=Math.max(0,Math.min(1,combat.progress)),smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},impact=Math.max(.18,Math.min(.82,combat.impact??.45)),w=smooth(p/.13)*smooth((1-p)/.24),sweep=p<impact?smooth((p-impact*.40)/(impact*.60)):1-smooth((p-impact)/(1-impact)),wind=Math.sin(Math.PI*Math.min(1,p/impact)),cast=combat.kind==='fire'||combat.kind==='ice'||combat.kind==='storm';
   if(['hurt','stagger','down','recover'].includes(combat.kind)){const side=combat.side329||1,fall=combat.kind==='down'?smooth(p):combat.kind==='recover'?1-smooth(p):0,flinch=['hurt','stagger'].includes(combat.kind)?Math.sin(Math.PI*p)*(combat.kind==='stagger'?1:.55):0,amount=Math.max(fall,flinch);overlay('rightUpperArm',-sign*(.16+amount*.64),side*.20*flinch,right*(1.35-amount*.50),amount);overlay('leftUpperArm',-sign*(.22+amount*.72),side*.20*flinch,left*(1.35-amount*.55),amount);overlay('rightLowerArm',-sign*(.28+amount*.62),0,0,amount);overlay('leftLowerArm',-sign*(.28+amount*.84),0,0,amount);overlay('head',sign*.20*amount,-side*.12*amount,side*.12*amount,amount);}else if(combat.kind==='strike'||combat.kind==='spin'){
    const form=combat.kind==='spin'?4:combat.combo|0,weapon=combat.weapon||'sword',k=signaturePose3534(a.motionProfile,weapon,form,p,impact,a.keyPose321??=[]),weight=comboEnvelope353(weapon,p,combat.chain334,combat.queued334);
    overlay('rightUpperArm',-sign*k[0],k[1],right*k[2],weight);overlay('rightLowerArm',-sign*k[3],0,0,weight);overlay('rightHand',0,0,k[4],weight);
    overlay('leftUpperArm',-sign*k[5],k[6],left*k[7],weight);overlay('leftLowerArm',-sign*k[8],0,0,weight);overlay('leftHand',0,0,k[9],weight);
    const turn=(form%2?-1:1)*(.16*wind+.28*sweep);overlay('spine',sign*(.07*wind+.10*sweep),turn,turn*.15,weight*.65);overlay('chest',sign*.08*sweep,turn*.60,0,weight*.65);
    const flow=flow3526(weapon,form,p,impact,a.motionProfile,a.flow3526??={});const add=(name,x,y,z)=>{const node=boneNode356(name);if(node){node.rotation.x+=x;node.rotation.y+=y;node.rotation.z+=z;}};add('rightShoulder',-sign*flow.shoulder,0,right*flow.shoulder*.25);add('rightLowerArm',-sign*flow.elbow,0,0);add('rightHand',0,flow.wrist*.30,flow.wrist);add('leftShoulder',-sign*flow.offhand*.35,0,left*flow.offhand*.30);add('leftLowerArm',-sign*flow.offhand*.50,0,0);add('chest',0,flow.torso,0);add('neck',0,flow.head,0);
   }else if(combat.kind==='ultimate'){
    const rise=p<impact?smooth(p/impact):1-smooth((p-impact)/.25),release=p<impact?0:Math.sin(Math.PI*Math.min(1,(p-impact)/(1-impact))),bow=combat.weapon==='bow',staff=combat.weapon==='staff',dual=combat.weapon==='dual',great=combat.weapon==='great';
    overlay('rightShoulder',-sign*.15*rise,0,0,w);overlay('leftShoulder',-sign*.12*rise,0,0,w);
    if(bow){overlay('leftUpperArm',-sign*(.7+.5*rise),.25*rise,left*.65,w);overlay('rightUpperArm',-sign*.8,-.35*rise,right*.65,w);overlay('rightLowerArm',-sign*(.55+.8*rise),0,0,w);overlay('leftLowerArm',-sign*.35,0,0,w);overlay('chest',0,.28*rise,0,w);}
    else if(staff){overlay('rightUpperArm',-sign*(.9+.65*rise),0,right*.8,w);overlay('leftUpperArm',-sign*(.45+.35*release),0,left*.9,w);overlay('rightLowerArm',-sign*.65,0,0,w);}
    else if(dual){overlay('rightUpperArm',-sign*(.5+.7*release),.45*release,right*(.85-.25*rise),w);overlay('leftUpperArm',-sign*(.5+.7*release),-.45*release,left*(.85-.25*rise),w);overlay('rightLowerArm',-sign*.65,0,0,w);overlay('leftLowerArm',-sign*.65,0,0,w);}
    else {
    overlay('rightUpperArm',-sign*(.65+rise*.90+release*.48),-.30*release,right*(.65-.32*rise),w);
    overlay('rightLowerArm',-sign*(.45+rise*.55),0,0,w);
    overlay('leftUpperArm',-sign*(.45+rise*.72),.25*release,left*(.85-.25*rise),w);
    overlay('leftLowerArm',-sign*(.55+rise*.40),0,0,w);
    overlay('spine',sign*(-.12*rise+.24*release),.28*release,0,w);overlay('chest',sign*.10*release,.18*release,0,w);overlay('head',-sign*.14*rise,0,0,w);if(great)overlay('chest',sign*.12*release,.16*rise,0,w);}
    const u=ultimateFrame338(a.motionProfile,p,impact,a.ultimateFrame338??={});const add=(name,x,y,z)=>{const n=boneNode356(name);if(n){n.rotation.x+=x*u.envelope;n.rotation.y+=y*u.envelope;n.rotation.z+=z*u.envelope;}};
    add('rightUpperArm',-sign*(u.lift*.40-u.cut*.24),u.twist*.22,u.dir*u.flourish*.18);add('leftUpperArm',-sign*u.lift*.22,-u.twist*.20,-u.dir*u.flourish*.18);add('rightLowerArm',-sign*u.load*.18,0,0);add('chest',sign*(u.cut*.13-u.lift*.10),u.twist*.25,0);add('head',-sign*u.lift*.10,-u.twist*.10,0);
   }else if(cast){
    overlay('rightUpperArm',-sign*(.85+sweep*.48),-right*.12,right*.72,w);overlay('rightLowerArm',-sign*(.45+wind*.65),0,0,w);
    overlay('leftUpperArm',-sign*.72,0,left*.85,w);overlay('leftLowerArm',-sign*.55,0,0,w);
    overlay('spine',sign*(-.08+sweep*.17),.16*sweep,0,w);
   }else if(combat.kind==='guard'){const g322=smooth(p/.10)*smooth((1-p)/.12);overlay('rightUpperArm',-sign*.85,.30,right*.82,g322);overlay('rightLowerArm',-sign*1.20,0,-.16,g322);overlay('leftUpperArm',-sign*.65,-.22,left*.88,g322);overlay('leftLowerArm',-sign*1.02,0,.12,g322);overlay('rightHand',.10,0,.36,g322);overlay('spine',sign*.15,.10,0,g322);
   }else if(combat.kind==='dodge'){
    overlay('spine',-sign*.24*sweep,0,0,w);overlay('rightUpperArm',sign*.30,0,right*1.15,w);overlay('leftUpperArm',-sign*.35,0,left*1.1,w);
   }else{
    const i=combat.kind==='spin'?4:Math.max(0,Math.min(4,combat.combo|0)),poses=[[.65,.55,.75,.92,.48,.42,.58,.30],[.72,.62,.82,.90,.43,.44,.62,.34],[.42,.84,.36,1.02,.38,.62,.43,.18],[.93,.38,.25,.80,.28,.50,.65,.24],[.90,.60,.95,.87,.50,.55,.72,.45]],v=poses[i];
    const swing=(p<impact*.55?-smooth(p/(impact*.55)):2*smooth((p-impact*.55)/(impact*.45))-1)*(i%2?-1:1);
    overlay('rightUpperArm',-sign*(v[0]+v[1]*sweep),swing*v[2],right*(v[3]-v[4]*sweep),w);
    overlay('rightLowerArm',-sign*(v[5]+v[6]*wind),0,0,w);
    overlay('leftUpperArm',-sign*(i===4?.65:.30),0,left*(i===4?.78:1.04),w);overlay('leftLowerArm',-sign*.40,0,0,w);
    overlay('spine',sign*(i===3?.22:.12)*sweep,-swing*v[7],.055*swing,w);overlay('chest',sign*.08*sweep,-swing*v[7]*.8,0,w);
   }
  }
  // V31.9: full-body choreography with asymmetric stance and continuous follow-through.
  const ready320=relaxedReady3531(a.ready3531??={},dt,armed308,a.weight,j.ready320,socialBlocked256||!['idle','walk','run'].includes(mode)),body320=combatBody320(!socialBlocked256?combat:null,ready320,a.body320??={}),bw320=body320.weight;if(!combat&&ready320>0&&!socialBlocked256)signatureReady3534(a.motionProfile,j.weapon307,body320);if(!socialBlocked256)signatureBody3534(a.motionProfile,combat,body320);const grounded364=groundedFluid364(combat,socialBlocked256,j.height,j.hop320);if(detail===0)fluidBody364(combat,body320,grounded364);
  if(bw320>.001){
   const b=body320,w=bw320,dir=(combat?.combo|0)%2?-1:1,step=actionFootwork320(combat,combat?.progress,a.motionProfile,a.dance320??={});
   if(hips){hips.position.y+=b.drop*w;hips.position.x+=b.shift*w;}
   overlay('hips',sign*b.hipPitch,b.hipYaw,b.hipRoll,w);
   const airborneSlash=combat?.kind==='strike'&&(combat.airborne||step.hop>.025);const airStage=combat?.air323||0,airArc=Math.sin(Math.PI*Math.max(0,Math.min(1,combat?.progress||0)));const tuck=airborneSlash?Math.min(.62,(step.hop+(j.height||0))*.58+(airStage===2?.24:airStage===1?.15:0)*airArc):0;overlay('leftUpperLeg',sign*(b.leftHip-tuck),.10*w,legDir3523*(b.width+.045),w);
   overlay('rightUpperLeg',sign*(b.rightHip-tuck*.45),-.10*w,-legDir3523*(b.width+.045),w);
   overlay('leftLowerLeg',sign*Math.min(1.25,b.leftKnee+tuck*.65),0,0,w);overlay('rightLowerLeg',sign*Math.min(1.25,b.rightKnee+tuck*.8),0,0,w);
   overlay('leftFoot',sign*b.leftFoot,-.08,-legDir3523*b.width*.65,w);overlay('rightFoot',sign*b.rightFoot,.08,legDir3523*b.width*.65,w);
   const additive=(name,x,y,z)=>{const n=boneNode356(name);if(n){n.rotation.x+=x*w;n.rotation.y+=y*w;n.rotation.z+=z*w}};
   additive('spine',sign*b.hipPitch*.35,b.spineYaw,-b.hipRoll*.45);additive('chest',sign*b.cut*.10,b.chestYaw,-b.hipRoll*.28);additive('upperChest',0,b.shoulderYaw,0);
   additive('leftShoulder',-sign*b.load*.10,b.offhand*.42,0);additive('rightShoulder',-sign*b.cut*.12,b.shoulderYaw*.55,0);
   additive('neck',-sign*b.hipPitch*.28,b.headYaw,0);additive('head',0,b.headYaw*.35,0);
   if(combat){const sword=['sword','dual','great'].includes(combat.weapon),contact=combat.contact?b.cut*.10:0;additive('rightHand',-b.load*.12+b.cut*.17,0,sword?b.wrist*.46:0);additive('leftHand',b.follow*.10,0,-b.wrist*.20);
    if(combat.kind==='strike'&&combat.weapon==='sword'){additive('leftUpperArm',-sign*(.16*b.load+.28*b.follow),b.offhand,left*-.16*b.cut);additive('leftLowerArm',-sign*.24*b.follow,0,0);}if(step.melee&&(combat.kind==='strike'||combat.kind==='spin')){additive('rightUpperArm',-sign*.07*step.gesture,dir*.08*step.gesture,0);additive('rightLowerArm',-sign*.05*b.load,0,0);additive('rightHand',sign*.06*step.gesture,0,dir*.07*b.follow);}if(combat.kind==='dodge'){const d=dodgePose334(combat.progress,combat.dodgeForward328,combat.dodgeSide328,combat.roll334,a.dodge334??={});overlay('leftUpperArm',-sign*(.45+.50*d.tuck),.22,left*.85,w);overlay('leftLowerArm',-sign*(.65+.48*d.tuck),0,0,w);overlay('rightUpperArm',-sign*(.40+.40*d.tuck),-.18,right*.80,w);overlay('rightLowerArm',-sign*(.60+.45*d.tuck),0,0,w);}
    if(combat.kind==='dodge'){const d=a.dodge334,side=combat.dodgeSide328||0;additive('spine',sign*.20*d.tuck,0,-side*.12*d.tuck);additive('neck',sign*.18*d.tuck,0,0);}if(airStage){additive('spine',sign*(airStage===3?.32:-.12)*airArc,dir*.18*airArc,0);additive('chest',sign*(airStage===3?.18:-.08)*airArc,dir*.24*airArc,0);additive('rightUpperArm',-sign*(airStage===3?.36:.12)*airArc,0,0);additive('leftUpperArm',-sign*.16*airArc,0,left*.13*airArc);}if(contact){additive('rightLowerArm',-sign*contact,0,0);additive('rightShoulder',sign*contact*.45,0,0);}
   }
  }
  // Layer before quaternion damping and IK: never modify world-space root movement.
  if(!socialBlocked256&&detail===0){
   const k=kineticFrame341(a.motionProfile,combat,a.kinetic341??={});
   const add341=(name,x,y,z)=>{const n=boneNode356(name);if(n){n.rotation.x+=x;n.rotation.y+=y;n.rotation.z+=z;}};
   if(k.env>.001){
    if(hips)hips.position.x+=k.shift;
    add341('hips',sign*k.load*.045,k.pelvis,k.shift*.8);add341('spine',sign*(k.release*.04-k.load*.055),-k.pelvis*.32,0);add341('chest',sign*k.release*.035,k.chest,0);add341('upperChest',0,k.chest*.22,0);add341('neck',-sign*k.release*.035,k.neck,0);
    if(!combat.airborne&&!combat.air323&&combat.kind!=='ultimate'){const lead=k.dir>0?'left':'right',trail=lead==='left'?'right':'left';add341(lead+'LowerLeg',sign*k.knee,0,0);add341(trail+'Foot',-sign*k.heel,0,0);}
    add341('rightShoulder',-sign*k.shoulder,0,right*k.shoulder*.20);add341('leftShoulder',-sign*k.shoulder*.65,0,left*k.shoulder*.20);
    if(!k.ranged){add341('rightHand',0,0,k.wrist);if(combat.weapon==='dual')add341('leftHand',0,0,-k.wrist*.85);else if(combat.weapon==='sword'){add341('leftUpperArm',-sign*k.offhand,0,left*-.12*k.follow);add341('leftLowerArm',-sign*k.offhand*.7,0,0);}}
   }else if(!combat&&armed308&&mode==='idle'){
    const f=idleCombat341(a.motionProfile,j.weapon307,t,Math.max(0,1-a.weight*4),a.idleCombat341??={});
    if(hips)hips.position.x+=f.shift;add341('spine',sign*f.breath,0,f.roll);add341('chest',sign*f.breath*.65,0,-f.roll*.5);add341('neck',-sign*f.breath*.4,0,0);add341('leftUpperLeg',sign*f.lead,0,legDir3523*f.width*.18);add341('rightUpperLeg',-sign*f.lead,0,-legDir3523*f.width*.18);
   }
  }
  // Small anticipatory head/shoulder lead and follow-through before quaternion filtering.
  const gesture=gesture3533(!socialBlocked256?combat:null,a.gesture3533??={});
  if(!socialBlocked256&&detail===0&&combat){const add=(name,x,y,z)=>{const n=boneNode356(name);if(n){n.rotation.x+=x;n.rotation.y+=y;n.rotation.z+=z;}};add('neck',0,gesture.head*.45,0);add('head',0,gesture.head*.55,0);add('chest',0,gesture.chest,0);add('rightShoulder',-sign*gesture.shoulder,0,right*gesture.shoulder*.18);add('rightHand',0,gesture.wrist*.25,gesture.wrist);if(combat.weapon==='dual')add('leftHand',0,-gesture.wrist*.25,-gesture.wrist);if(gesture.guard>0&&!combat.airborne){const w=gesture.guard;if(hips)hips.position.y-=.012*w;add('spine',-sign*.045*w,0,0);add('leftLowerLeg',sign*.055*w,0,0);add('rightLowerLeg',sign*.085*w,0,0);}}
  if(!socialBlocked256&&detail===0&&combat&&!combat.roll334&&!combat.airborne){const d=defense3535(a.motionProfile,combat,a.defense3535??={});if(d.weight>.001){const add=(name,x,y,z)=>{const n=boneNode356(name);if(n){n.rotation.x+=x;n.rotation.y+=y;n.rotation.z+=z;}};add('chest',sign*d.chest,0,0);add('head',0,d.head,0);add('rightShoulder',-sign*d.shoulder,0,0);add('rightHand',0,0,d.wrist);if(combat.weapon==='dual')add('leftHand',0,0,-d.wrist);add('leftLowerLeg',sign*d.knee*.65,0,0);add('rightLowerLeg',sign*d.knee*.85,0,0);}}
  // R7 vertical mouse chain: distinct overhead preparation and downward release.
  if(!socialBlocked256&&combat?.kind==='strike'&&!combat.art409&&combat.mouseSide384==='right'&&['sword','great','dual'].includes(combat.weapon)){const p=Math.max(0,Math.min(1,combat.progress||0)),hit=Math.max(.18,Math.min(.82,combat.impact||.45)),smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},weight=smooth(p/.12)*smooth((1-p)/.2),raise=smooth(p/(hit*.72)),cut=smooth((p-hit*.68)/(hit*.45)),lift=raise*(1-cut),heavy=combat.weapon==='great',finish=(combat.combo|0)===3;overlay('rightUpperArm',-sign*(.6+1.1*lift+.42*(1-cut)),.10*(1-cut),right*(.46+.32*cut),weight*.85);overlay('rightLowerArm',-sign*(.35+.85*lift),0,0,weight*.85);overlay('rightHand',-sign*.25*lift,0,.12*cut,weight*.65);if(heavy||combat.weapon==='dual'){overlay('leftUpperArm',-sign*(.58+1.02*lift),-.08,left*(.5+.26*cut),weight*.8);overlay('leftLowerArm',-sign*(.42+.68*lift),0,0,weight*.8);}overlay('spine',sign*(.24*cut-.12*lift),0,0,weight*.55);}
  // Damp bone rotations on entry, release and recovery, rather than snapping to each procedural pose.
  if(!socialBlocked256&&['drawing','stowing'].includes(j.draw3523?.phase)){const t=j.draw3523.amount,path=carryPath3531(t,1,j.weapon307,a.drawPose3531??={}),weight=path.reach*.82,release=path.rotation,reach=path.hand;overlay('rightUpperArm',-sign*(.30+.55*reach),-.35*(1-release),right*(1.20-.42*reach),weight);overlay('rightLowerArm',-sign*(.70+.25*reach),0,0,weight);overlay('rightHand',-sign*.12*(1-release),.13*(1-release),-.10*reach,weight*.65);if(j.weapon307==='dual'){overlay('leftUpperArm',-sign*(.30+.55*reach),.35*(1-release),left*(1.20-.42*reach),weight);overlay('leftLowerArm',-sign*(.70+.25*reach),0,0,weight);overlay('leftHand',-sign*.12*(1-release),-.13*(1-release),.10*reach,weight*.65)}}
  const support3525=typeof WWFootIK.supportPhase3525==='function'?WWFootIK.supportPhase3525(combat,ready320,a.support3525??={}):null;
  if(!socialBlocked256&&support3525?.active&&bw320>.05){const q=support3525,w=bw320,bias=q.bias*w;if(hips){hips.position.x+=legDir3523*bias*.025;hips.position.y-=Math.abs(bias)*.012;}const add=(name,x,y,z)=>{const n=boneNode356(name);if(n){n.rotation.x+=x;n.rotation.y+=y;n.rotation.z+=z;}};add('leftLowerLeg',sign*bias*.10,0,0);add('rightLowerLeg',-sign*bias*.10,0,0);add('leftFoot',-sign*bias*.055,0,0);add('rightFoot',sign*bias*.055,0,0);add('spine',sign*q.load*w*-.025,0,-bias*.025);add('chest',sign*q.transfer*w*.035,0,bias*.018);}
  // R9: crouch is a locomotion layer, not a combat lock. Keep weapon arm motion intact.
  const crouchGoal389=j.crouch389&&!socialBlocked256&&!['down','recover','dodge'].includes(combat?.kind)&&!combat?.airborne?1:0;a.crouch389=(a.crouch389||0)+(crouchGoal389-(a.crouch389||0))*(1-Math.exp(-Math.max(0,dt)*13));const crouchWeight389=a.crouch389;if(crouchWeight389>.001){if(hips)hips.position.y-=.28*crouchWeight389;for(const side of ['left','right']){const upper=boneNode356(side+'UpperLeg'),lower=boneNode356(side+'LowerLeg'),foot=boneNode356(side+'Foot');if(upper)upper.rotation.x-=sign*.62*crouchWeight389;if(lower)lower.rotation.x+=sign*1.20*crouchWeight389;if(foot)foot.rotation.x-=sign*.52*crouchWeight389;}const spine=boneNode356('spine');if(spine)spine.rotation.x+=sign*.32*crouchWeight389;}
  // R15.3: phase changes retain previous joint targets, including release.
  const gp=j.grapple393,grabGoal390=gp&&mode!=='ride'&&!combat?1:0,flow407=grappleMotion407(a.grappleMotion407??={},grabGoal390?gp:null,dt,j.climbSpeed391),grab390=a.grab390=flow407.weight;
  if(grab390>.001&&flow407.pose){const q=flow407.pose,w=grab390,aim407=flow407.phase==='aim',roll=q[5],twist=q[4];if(hips)hips.position.y-=q[16]*w;
   overlay('hips',sign*q[0],twist*.28,roll*.60,w*.86);overlay('spine',sign*q[1],twist*.55,roll,w*.96);overlay('chest',sign*q[2],twist*.45,-roll*.35,w*.92);overlay('upperChest',sign*q[2]*.25,twist*.18,-roll*.15,w*.80);overlay('neck',sign*q[3]*.45,-twist*.15,-roll*.25,w*.85);overlay('head',sign*q[3]*.55,-twist*.12,-roll*.25,w*.86);
   overlay('rightUpperArm',-sign*q[6],-.10*twist,right*q[14],w);overlay('rightLowerArm',-sign*q[7],0,0,w);overlay('rightHand',sign*q[17],-.08*twist,right*.08,w*.82);overlay('leftUpperArm',-sign*q[8],.13*twist,left*(q[14]+.10),w);overlay('leftLowerArm',-sign*q[9],0,0,w);overlay('leftHand',-sign*q[17]*.45,.08*twist,left*.06,w*.75);
   if(!aim407){overlay('rightUpperLeg',sign*q[10],-.05,-legDir3523*.11,w);overlay('rightLowerLeg',sign*q[11],0,0,w);overlay('leftUpperLeg',sign*q[12],.05,legDir3523*.12,w);overlay('leftLowerLeg',sign*q[13],0,0,w);overlay('rightFoot',sign*q[15],0,0,w*.9);overlay('leftFoot',sign*(q[15]-.04),0,0,w*.9);}
  }
  // Weapon family overlays: keep legacy impact and combo timing while varying the silhouettes.
  if(!socialBlocked256&&combat?.kind==='strike'&&combat.variant393&&!combat.art409){const p=Math.max(0,Math.min(1,combat.progress||0)),hit=Math.max(.18,Math.min(.82,combat.impact||.45)),load=ease3526(p/Math.max(.1,hit*.8)),cut=ease3526((p-hit*.65)/Math.max(.1,hit*.5)),w=ease3526(p/.10)*(1-ease3526((p-.78)/.22)),variant=combat.variant393,vertical=combat.mouseSide384==='right';
   if(['spear','dualhalberd','staff','horseblade'].includes(variant)){const thrust=variant==='spear'||variant==='dualhalberd',reach=load*(1-cut);overlay('rightUpperArm',-sign*(.50+reach*.55+cut*(thrust?.75:.45)),thrust?.16:0,right*(.60-cut*.22),w*.64);overlay('rightLowerArm',-sign*(.95-.68*cut),0,0,w*.74);overlay('spine',sign*(.10+cut*.18),vertical?0:.15*(1-2*cut),0,w*.45);}
   else if(['dagger','fist','nunchaku','fan','throwknife','chainblade'].includes(variant)){const punch=variant==='fist',throwing=variant==='throwknife',whip=variant==='nunchaku'||variant==='chainblade',extend=load*(1-cut);overlay('rightUpperArm',-sign*(.48+extend*(throwing?1.15:.65)+cut*(punch?1.0:.48)),vertical?0:.26*(1-2*cut),right*(.78-.37*cut),w*.72);overlay('rightLowerArm',-sign*(1.25-.96*cut),0,0,w*.80);overlay('rightHand',-sign*(whip?.46:throwing?.28:.15)*cut,0,(vertical?-.1:.28)*cut,w*.85);if(punch||variant==='nunchaku')overlay('leftUpperArm',-sign*(.65+.35*(1-cut)),0,left*.50,w*.50);}
  }
  // R14.2: bounded, time-based momentum layer before the existing quaternion filter and foot IK.
  const mass396=a.massCombat396??={hip:0,chest:0,lean:0,wrist:0,knee:0};
  const attack396=detail===0&&!socialBlocked256&&combat?.kind==='strike'&&!!combat.variant393;
  const weight396=attack396?(['horseblade','greatblade','umbrella'].includes(combat.variant393)?1.35:['dagger','fist','nunchaku'].includes(combat.variant393)?.65:1):0;
  const p396=Math.max(0,Math.min(1,combat?.progress||0)),h396=Math.max(.18,Math.min(.82,combat?.impact||.45)),dir396=(combat?.combo|0)%2?-1:1;
  const load396=ease3526(p396/Math.max(.1,h396*.7))*(1-ease3526((p396-h396*.65)/.22)),cut396=ease3526((p396-h396*.65)/.22)*(1-ease3526((p396-.72)/.28));
  const air396=!!(combat?.airborne||combat?.air323||gp),response396=1-Math.exp(-Math.max(0,Math.min(.1,dt))/(weight396>1?.085:.055));
  mass396.hip+=(weight396*dir396*(cut396*.13-load396*.10)-mass396.hip)*response396;mass396.chest+=(weight396*dir396*(cut396*.20-load396*.13)-mass396.chest)*response396;mass396.lean+=(weight396*(load396*.06+cut396*.12)-mass396.lean)*response396;mass396.wrist+=(weight396*dir396*(cut396*.19-load396*.09)-mass396.wrist)*response396;mass396.knee+=((air396?0:weight396*(load396*.10+cut396*.045))-mass396.knee)*response396;
  if(!socialBlocked256&&(attack396||Math.max(Math.abs(mass396.hip),Math.abs(mass396.chest),Math.abs(mass396.lean),Math.abs(mass396.wrist),Math.abs(mass396.knee))>.002)){const add396=(name,x,y,z)=>{const n=boneNode356(name);if(n){n.rotation.x+=x;n.rotation.y+=y;n.rotation.z+=z;}};add396('hips',0,mass396.hip,0);add396('spine',sign*mass396.lean,-mass396.hip*.45,0);add396('chest',0,mass396.chest,0);add396('rightShoulder',-sign*mass396.lean*.5,mass396.chest*.24,0);add396('rightLowerArm',-sign*mass396.lean*.45,0,0);add396('rightHand',0,0,mass396.wrist);if(combat?.weapon==='dual')add396('leftHand',0,0,-mass396.wrist*.7);if(!air396&&grounded364&&hips){hips.position.y-=Math.max(0,mass396.knee)*.12;for(const side of ['left','right'])add396(side+'LowerLeg',sign*mass396.knee,0,0);}}
  // R15.5: authored sword choreography layered before quaternion smoothing.
  if(!socialBlocked256&&combat?.art409){const p=Math.max(0,Math.min(1,combat.progress||0)),q=swordPose409(combat.art409,p),w=ease3526(p/.14)*(1-ease3526((p-.82)/.18));if(q){const air=!!combat.artHop409;
   overlay('hips',sign*q[4]*.22,q[3]*.38,q[3]*.045,w*.84);overlay('spine',sign*q[4],q[3]*.48,0,w*.95);overlay('chest',sign*q[4]*.44,q[3]*.64,-q[3]*.06,w);overlay('head',-sign*q[4]*.35,-q[3]*.19,0,w*.75);
   overlay('rightUpperArm',-sign*q[0],q[3]*.52,right*(.64-.15*Math.min(1,q[0])),w);overlay('rightLowerArm',-sign*q[1],0,0,w);overlay('rightHand',-.12*sign,q[2]*.60,q[2]*.35,w);overlay('leftUpperArm',-sign*q[5],-q[3]*.22,left*.76,w*.78);overlay('leftLowerArm',-sign*(.55+q[5]*.22),0,0,w*.82);
   if(air){overlay('leftUpperLeg',-sign*q[6]*.65,0,legDir3523*.14,w);overlay('rightUpperLeg',-sign*q[7]*.52,0,-legDir3523*.14,w);overlay('leftLowerLeg',sign*q[6],0,0,w);overlay('rightLowerLeg',sign*q[7],0,0,w);overlay('leftFoot',-sign*.12,0,0,w);overlay('rightFoot',-sign*.20,0,0,w);}
  }}
  // R15.6: follow-through propagates pelvis → chest → shoulder → wrist, not a rigid block.
  const f410=actionFlow410(a.actionFlow410??={},socialBlocked256?null:combat,dt);
  if(!socialBlocked256&&!gp&&f410.some(x=>Math.abs(x)>.002)){const add410=(n,x,y,z)=>{const b=boneNode356(n);if(b){b.rotation.x+=x;b.rotation.y+=y;b.rotation.z+=z;}};add410('hips',sign*f410[0]*.45,f410[1]*.34,0);add410('spine',sign*f410[0],f410[1]*.40,f410[2]*.22);add410('chest',sign*f410[0]*.45,f410[1]*.55,f410[2]*.35);add410('neck',-sign*f410[0]*.40,-f410[1]*.22,0);add410('rightShoulder',-sign*f410[3]*.6,0,f410[2]*.3);add410('rightLowerArm',-sign*f410[3]*.48,0,0);add410('rightHand',0,f410[2]*.45,f410[3]);if(grounded364&&hips){hips.position.y-=f410[4]*.08;add410('leftLowerLeg',sign*f410[4],0,0);add410('rightLowerLeg',sign*f410[4]*.7,0,0);}}
  // R14.4: landing absorption based on measured fall impact, before pose filtering.
  if(detail===0&&mode!=='ride'&&!combat&&!gp&&(j.land||0)>0&&(j.height||0)<.02){
   const impact398=Math.max(0,Math.min(1,j.landingImpact392||0)),env398=WWMotion.landingEnvelope252(j.land),moving398=(j.speed||0)>1.1,heavy398=impact398>.55,lead398=(j.turn||0)<0?'left':'right';
   const crouch398=env398*(heavy398?.16:.055+.045*impact398);
   if(hips)hips.position.y-=crouch398;
   const add398=(name,x,y,z)=>{const b=boneNode356(name);if(b){b.rotation.x+=x;b.rotation.y+=y;b.rotation.z+=z;}};
   add398('spine',sign*env398*(heavy398?.32:.12),0,0);add398('chest',sign*env398*(heavy398?.15:.06),0,0);
   for(const side of ['left','right']){const bias=moving398&&!heavy398?(side===lead398?1.2:.55):1;add398(side+'UpperLeg',-sign*crouch398*2.4*bias,0,0);add398(side+'LowerLeg',sign*crouch398*4.1*bias,0,0);add398(side+'Foot',-sign*crouch398*1.2*bias,0,0);}
  }
  // R14.6: directional recoil supplements the existing hurt/stagger/down/recover clips.
  if(detail===0&&!socialBlocked256&&['hurt','stagger'].includes(combat?.kind)&&Number.isFinite(combat.force400)){
   const p400=Math.max(0,Math.min(1,combat.progress||0)),strength400=Math.max(.25,Math.min(1,combat.force400)),env400=ease3526(p400/.16)*(1-ease3526((p400-.30)/.70))*strength400,front400=combat.front400||0,side400=combat.lateral400||0;
   const add400=(name,x,y,z)=>{const n=boneNode356(name);if(n){n.rotation.x+=x;n.rotation.y+=y;n.rotation.z+=z;}};
   add400('hips',-sign*front400*.10*env400,side400*.12*env400,side400*.08*env400);
   add400('spine',-sign*front400*.24*env400,side400*.15*env400,side400*.14*env400);
   add400('chest',-sign*front400*.16*env400,side400*.12*env400,side400*.08*env400);
   add400('neck',sign*front400*.12*env400,-side400*.10*env400,-side400*.10*env400);
   if(grounded364){add400('leftLowerLeg',sign*.13*env400,0,0);add400('rightLowerLeg',sign*.13*env400,0,0);}
  }
  const engaged308=(!!combat||bw320>.005||grab390>.005||crouchWeight389>.005||['drawing','stowing'].includes(j.draw3523?.phase))&&!socialBlocked256,blend308=1-Math.exp(-Math.min(dt,.08)/(engaged308?(combat?.weapon==='great'?.060:combat?.weapon==='dual'?.030:.043):.10));
  const transition=transition3526(a.flowTransition3526??={},combat,dt,socialBlocked256),recoveryPhase=recovery3532(a.recovery3532??={},combat,dt,socialBlocked256||!['idle','walk','run'].includes(mode)||['drawing','stowing'].includes(j.draw3523?.phase),a.weight,a.recoveryOut3532??={});
  if(engaged308||filter308.weight>.001||recoveryPhase.weight>0){filter308.weight=engaged308?1:filter308.weight*(1-blend308);for(const item of filter308.bones){if(!item.node)continue;if(transition.capture)(item.from3526??=new a.T.Quaternion()).copy(item.q);const transitionWeight=item.leg?fluidTransition364(combat,transition.weight,grounded364):transition.weight;if(transitionWeight>0&&item.from3526)item.node.quaternion.slerp(item.from3526,transitionWeight);if(!item.leg){if(recoveryPhase.capture)(item.recovery3532??=new a.T.Quaternion()).copy(item.q);if(recoveryPhase.weight>0&&item.recovery3532)item.node.quaternion.slerp(item.recovery3532,recoveryPhase.weight);}const recovery=!combat&&!engaged308;const alpha=!combat&&(grab390>.005||crouchWeight389>.005)?1-Math.exp(-Math.min(.1,dt)/(item.leg?.072:.082)):recovery?1-Math.exp(-Math.min(.1,dt)/(item.leg?.12:.15)):blendRate339(dt,combat?.weapon,combat?.kind,combat?.progress,combat?.impact,item.leg);item.q.slerp(item.node.quaternion,alpha);item.node.quaternion.copy(item.q)}}else for(const item of filter308.bones)if(item.node)item.q.copy(item.node.quaternion);
  if(socialBlocked256&&!j.grapple393){filter308.weight=0;for(const item of filter308.bones)if(item.node)item.q.copy(item.node.quaternion)}
  if(grounded364&&bw320>.08&&legL3523&&legR3523){const minimum=(combat?.kind==='dodge'?.055:.08)*Math.min(1,bw320*2);for(const [node,dir] of [[legL3523,legDir3523],[legR3523,-legDir3523]]){node.rotation.z=dir*Math.max(minimum,Math.min(.48,node.rotation.z*dir));const item=filter308.bones.find(q=>q.node===node);if(item)item.q.copy(node.quaternion);}}
  let stance3525=null;
  if(detail===0&&ground&&grounded364&&bw320>.08&&(!combat||support3525?.active||combat.kind==='dodge'||combat.kind==='spin')&&typeof WWFootIK.enforceStance3525==='function'){stance3525=WWFootIK.enforceStance3525(a.T,a,bw320);if(stance3525?.corrected)for(const item of filter308.bones)if(item.node===legL3523||item.node===legR3523)item.q.copy(item.node.quaternion);}
  const look=WWMotion.socialLook255(a.look255??={},mode==='ride'||WWMotion.phaseOf(j)?0:j.lookYaw,dt);
  if(!socialBlocked256&&Math.abs(look)>.001){const n=boneNode356('neck'),hd=boneNode356('head');if(n)n.rotation.y+=look*.35;if(hd)hd.rotation.y+=look*(n?.65:1)}
  a.secondary132??={};const secondary=j.physics316&&typeof WWMotion.secondary337==='function'?WWMotion.secondary337(a.secondary132,dt,{gait:a.weight,speed:j.speed,turn:j.turn,wind:j.wind,vertical:j.velocity,landing:(j.landingImpact392||0)*WWMotion.landingEnvelope252(j.land||0),massRoll:a.motion.mass392?.roll||0,combat:socialBlocked256?null:combat,reduce:j.reduce316}):j.physics316&&typeof WWMotion.secondary316==='function'?WWMotion.secondary316(a.secondary132,dt,{gait:a.weight,speed:j.speed,turn:j.turn,wind:j.wind,vertical:j.velocity,combat,reduce:j.reduce316}):WWMotion.secondary132(a.secondary132,dt,a.weight,a.motion.turn,j.wind);
  a.physicsTier317=Math.max(detail>0?2:0,j.physicsTier317??0);if(typeof WWIdentity!=='undefined'&&!a.identityFailed317){try{WWIdentity.animate(a,t,a.weight,secondary)}catch(e){a.identityFailed317=true;console.warn('Optional cloth motion disabled',e)}}
  const em=vrm.expressionManager,seed255=a.expressionSeed255??=Array.from(a.motionProfile||'m1').reduce((n,c)=>n+c.charCodeAt(0),0)%13,face=WWMotion.expression132(a.action132,mode,dt,t,seed255);
  const effort=combatFace3536(a.face3536??={},a.motionProfile,combat,dt,socialBlocked256,a.faceOut3536??={});if(!socialBlocked256){face.angry=Math.max(face.angry||0,effort.angry);face.surprised=Math.max(face.surprised||0,effort.surprised);face.relaxed=(face.relaxed||0)*effort.relax;}if(em){for(const k of ['happy','angry','surprised','blink','relaxed'])if(em.getExpression(k))em.setValue(k,face[k]||0)}
  const fingerStep356=ambientFingerStep356(a,dt,detail,mode,!!combat||!!j.weapon307||!!j.mountHorse);let fingers=a.fingersResult356;if(fingerStep356!==null||!fingers){fingers=animateFingers163(a,fingerStep356??dt,mode,a.weight,a.motion.jump,t,j.mountHorse?Math.max(Math.abs(j.mountTurn||0),j.mountBrake||0):j.turn,mode==='ride'||(j.draw3523?.phase==='sheathed'&&!combat)?null:j.weapon307,combat,j.draw3523);a.fingersResult356=fingers;}const grappleAir408=grab390>.05&&flow407.phase!=='aim',airborne=!!(WWMotion.phaseOf(j)||a.motion.jump>.12||grappleAir408),offGround=grappleAir408||['down','recover'].includes(combat?.kind)||!!combat?.roll334||(j.height||0)>.006||(j.velocity||0)>.01||(j.hop320||0)>.012;
  if(detail===0&&ground&&bw320<.05&&!grappleAir408&&crouchWeight389<.05&&!(mode==='idle'&&gait<.15)){vrm.humanoid.update();a.footIK=WWFootIK.apply(a.T,a,ground,dt,gait,airborne,mode)}else{WWFootIK.reset(a);a.footIK=null}
  let springCount316=0;if(!a.springFailed317){try{springCount316=springMotion316(a,secondary,!!j.physics316&&detail===0&&!j.reduce316&&a.physicsTier317<2);}catch(e){a.springFailed317=true;try{springMotion316(a,secondary,false)}catch{}console.warn('Optional spring bias disabled',e)}}
  if(detail===0){for(let remain=dt;remain>0;){let d=Math.min(.033,remain);vrm.update(d);remain-=d}}else{vrm.humanoid.update();vrm.expressionManager?.update();}
  if(detail<=1&&!grappleAir408&&!['down','recover'].includes(combat?.kind)&&!combat?.roll334){const contact=bw320>.05&&!offGround&&ground&&typeof WWFootIK.groundCombat320==='function'?WWFootIK.groundCombat320(a.T,a,ground,bw320,combat):WWFootIK.groundIdle(a.T,a,ground,dt,gait,offGround,mode);if(contact)a.footIK=contact;}
  a.motionState=a.motion.state;if(!a.poseCheck||poseSnapshotDue362(a,t,detail,mode,!!combat||!!j.weapon307||!!j.mountHorse))a.poseCheck={motionVersion:'36.4',flow3526:{transition:transition.weight,groundedLegBlend:fluidTransition364(combat,transition.weight,grounded364),phase:a.flow3526||null},stance3525,support3525:support3525?{...support3525}:null,appearance342:a.appearance342||null,kinetic341:detail===0?{...a.kinetic341}:null,combatBody320:{...body320},face255:{...face},lookYaw255:look,brake250:a.motion.brake250||0,turnBody250:a.motion.turnBody250||0,drive250:a.motion.drive250||0,grapple407:flow407.weight>.005?{phase:flow407.phase,weight:flow407.weight,pose:flow407.pose?.slice()}:null,fingers163:fingers,actionWeights:{...weights},secondary:{...secondary},springCount316,wearables337:{tier:a.physicsTier317,springBias:!!a.spring316?.active,roles:a.spring316?.counts||null,clothPanels:a.identityMotion?.length||0},targetHeight:1.68*heightFactor(preset(a.motionProfile)),original:!!a.original,measuredSpeed:a.motion.speed,turn:a.motion.turn,identity:a.identityType||null,fallbackBase:a.fallbackBase||null,cycle:a.motion.cycle,walkWeight:a.motion.walk,runWeight:a.motion.run,profile:a.motionProfile,legSign:sign,hip:[v.hipL,v.hipR],knee:['left','right'].map(side=>(boneNode356(side+'LowerLeg')?.rotation.x||0)*sign),ankle:[v.ankleL,v.ankleR],jumpWeight:a.motion.jump};
  const measureInterval3529=a.measureInterval3529??a.diagnosticInterval140??0,measure140=!a.ambient356&&(!measureInterval3529||!Number.isFinite(a.lastDiagnostic140)||t-a.lastDiagnostic140>=measureInterval3529||a.lastMode140!==a.motion.state);const previousRaw140=a.rawDiagnostics140;if(previousRaw140){a.poseCheck.rawArm=previousRaw140.arm;a.poseCheck.rawLeg=previousRaw140.leg}
  if(detail===0&&measure140&&['idle','walk','run'].includes(mode)){a.lastDiagnostic140=t;a.lastMode140=a.motion.state;
   a.root.updateWorldMatrix(true,true);
   const forward=a.modelForward.clone().applyQuaternion(a.root.getWorldQuaternion(new a.T.Quaternion()));
   a.poseCheck.rawArm=WWArms.measure(a);a.poseCheck.rawLeg=['left','right'].map(side=>{
    const get=n=>vrm.humanoid.getRawBoneNode(side+n)?.getWorldPosition(new a.T.Vector3()),A=get('UpperLeg'),B=get('LowerLeg'),C=get('Foot');if(!A||!B||!C)return null;
    const thigh=B.clone().sub(A),shin=C.clone().sub(B),axis=C.clone().sub(A).normalize(),bend=B.clone().sub(A);bend.addScaledVector(axis,-bend.dot(axis));
    return {flex:thigh.angleTo(shin),forward:bend.dot(forward),lateral:bend.clone().addScaledVector(forward,-bend.dot(forward)).length(),thigh:thigh.length(),shin:shin.length()};
   });a.rawDiagnostics140={arm:a.poseCheck.rawArm,leg:a.poseCheck.rawLeg};
  }
  if(measure140&&mode==='idle'&&a.weight<.05&&!WWMotion.phaseOf(j)){vrm.scene.updateMatrixWorld(true);const h=vrm.humanoid.getRawBoneNode('head'),l=vrm.humanoid.getRawBoneNode('leftHand'),r=vrm.humanoid.getRawBoneNode('rightHand'),ls=vrm.humanoid.getRawBoneNode('leftUpperArm'),rs=vrm.humanoid.getRawBoneNode('rightUpperArm');if(h&&l&&r&&ls&&rs){const hy=h.matrixWorld.elements[13];a.handsBelowHead=l.matrixWorld.elements[13]<hy&&r.matrixWorld.elements[13]<hy;a.handsDown=l.matrixWorld.elements[13]<ls.matrixWorld.elements[13]&&r.matrixWorld.elements[13]<rs.matrixWorld.elements[13]}}
 }
 function release(a){if(!a||a.released335)return;a.released335=true;try{if(a.spring316?.active)springMotion316(a,{},false)}catch{}try{if(typeof WWIdentity!=='undefined')WWIdentity.clear(a)}finally{a.root.removeFromParent();try{a.dispose?.()}finally{a.contacts={};a.combatFilter308=null;a.dispose=null;}}}
 const api={actionFlow410,swordPose409,grappleMotion407,groundedFluid364,fluidTransition364,fluidBody364,poseSnapshotDue362,fetchVRM3551,avatarURLs382,fetchAvatar382,avatarDelivery382:()=>Object.fromEntries(avatarDelivery382),textureSize358,optimizeAmbientTextures358,ambientFingerStep356,combatFace3536,defense3535,travelCarry3535,carryStyles3535,signatureReady3534,signature3534,signaturePose3534,signatureBody3534,gesture3533,gripContact3533,recovery3532,carryPath3531,carryMotion3531,relaxedReady3531,fallbackSources3527,flow3526,transition3526,sheathPath3526,modelKey3524,bodyShapes3523,shapePoint3523,stanceSpread3523,carry3523,readyWeight359,comboEnvelope353,idleStance352,appearance342,materialRole342,materialPolicy342,snapshotMaterial342,finishMaterial342,expression341,kineticFrame341,idleCombat341,smoothKey339,blendRate339,ultimate338,ultimateFrame338,ultimatePath338,createLoadQueue335,loadQueueStats335:()=>({...loadQueue335.stats(),player:playerQueue3527.stats()}),dodgePose334,weaponKeyframe321,clips321,actionFootwork320,boundedFootwork320,danceProfiles320,combatBody320,combatGrip312,fingerTargets163,fingerResponse251,setupFingers163,animateFingers163,load,animate,sources,roster,preset,applyPreset,release,heightFactor,createBufferCache140,bufferStats140:()=>buffers.stats()};if(typeof module!=='undefined')module.exports=api;else window.WWVRM=api;
})();
