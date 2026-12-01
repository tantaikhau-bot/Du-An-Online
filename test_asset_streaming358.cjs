const assert=require('node:assert/strict');
const {fetchVRM3551,textureSize358,optimizeAmbientTextures358}=require('./assets/vrm-character.js');
const valid=new Uint8Array(24);const header=new DataView(valid.buffer);header.setUint32(0,0x46546c67,true);header.setUint32(4,2,true);header.setUint32(8,24,true);
function mock(bytes,length,encoding=null){return async()=>{let i=0;const chunks=[bytes.slice(0,9),bytes.slice(9)];return {ok:true,headers:{get:k=>k==='Content-Length'?length:k==='Content-Encoding'?encoding:null},body:{getReader:()=>({read:async()=>i<chunks.length?{done:false,value:chunks[i++]}:{done:true},releaseLock(){}})}}};}
(async()=>{
 for(const [length,encoding] of [['24',null],[null,null],['11','gzip']])assert.deepEqual(new Uint8Array(await fetchVRM3551('male',{fetcher:mock(valid,length,encoding)})),valid);
 await assert.rejects(fetchVRM3551('male',{fetcher:mock(valid.slice(0,21),'24')}),/incomplete/);
 await assert.rejects(fetchVRM3551('male',{fetcher:mock(valid,'22')}),/size/);
 const bad=valid.slice();bad[0]=0;await assert.rejects(fetchVRM3551('male',{fetcher:mock(bad,'24')}),/Invalid/);
 assert.deepEqual(textureSize358(4096,2048,1024),[1024,512]);assert.equal(textureSize358(512,512,1024),null);
 const t={isTexture:true,image:{width:2048,height:1024},generateMipmaps:true},compressed={isTexture:true,isCompressedTexture:true,image:{width:4096,height:4096}};
 const root={traverse:f=>f({isMesh:true,material:[{map:t},{map:t,normalMap:compressed}]})};
 const audit=optimizeAmbientTextures358(root,1024,()=>({getContext:()=>({drawImage(){}})}));
 assert.equal(audit.resized,1);assert.equal(audit.estimatedBytesSaved,8388608);assert.equal(t.image.width,1024);assert.equal(compressed.image.width,4096);
 console.log('V35.8 direct/chunked/gzip VRM transfer, malformed assets and NPC texture policy PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
