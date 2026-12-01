const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),hud=fs.readFileSync('assets/ww346-hud.js','utf8'),server=fs.readFileSync('server.py','utf8');
const name='Advanced Animation & Combat Performance';
for(const file of ['index.html','landing.html','admin.html']){const s=fs.readFileSync(file,'utf8').replaceAll('&amp;','&');assert(s.includes('V36.2'));assert(s.includes(name));}
assert(html.includes("BUILD62='36.2-combat-animation'"));assert(server.includes("RELEASE_VERSION='36.2'"));assert(server.includes("RELEASE_BUILD='36.2-combat-animation'"));assert(server.includes("RELEASE_NAME='"+name+"'"));assert(hud.includes('V36.2'));
const line=html.split('\n').find(l=>l.includes('function groundShardCount361('));const count=new Function(line+'\nreturn groundShardCount361')();
for(const kind of ['fire','ice','storm'])assert.deepEqual([0,1,2].map(t=>count(kind,t)),[5,3,1]);
for(const kind of ['spin','ultimate','dodge','strike'])for(let tier=0;tier<=2;tier++)assert.equal(count(kind,tier),0);
assert(html.includes('new T.InstancedMesh(shardGeo,material(),5)'));assert(html.includes('o.setMatrixAt(j,dummy.matrix)'));assert(html.includes('o.instanceMatrix.needsUpdate=true'));assert(html.includes('estimatedDrawCallsSaved:shardInstances-shardBatches'));
const block=html.slice(html.indexOf('function ensureGroundPool3537'),html.indexOf('// V33.6: contact effects only'));
assert.equal((block.match(/new T.InstancedMesh/g)||[]).length,1);assert.equal((block.match(/const tier=combatExtraTier3538\(\)/g)||[]).length,2);
console.log('V36.2 release identity, shard capacity and instanced pool contracts PASS');
