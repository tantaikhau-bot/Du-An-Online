const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const h=fs.readFileSync('index.html','utf8'),vrm=fs.readFileSync('assets/vrm-character.js','utf8');const fn=n=>new Function(h.match(new RegExp('function '+n+'\\([^\\n]+'))[0]+'\nreturn '+n)();const charges=fn('dashCharge390'),box=fn('grappleBox390');let e=100;for(let n=6;n>0;n--){assert.equal(charges(e),n);e=Math.max(0,e-100/6);}assert.equal(charges(e),0);assert.equal(charges(16),0);assert.equal(charges(17),1);assert.equal(charges(100),6);const min={x:-1,y:0,z:4},max={x:1,y:6,z:6};assert.equal(box({x:0,y:3,z:0},{x:0,y:0,z:1},min,max),4);assert.equal(box({x:2,y:3,z:0},{x:0,y:0,z:1},min,max),null);assert.equal(box({x:0,y:8,z:0},{x:0,y:0,z:1},min,max),null);assert.equal(box({x:0,y:3,z:0},{x:0,y:0,z:-1},min,max),null);assert.equal(box({x:0,y:8,z:5},{x:0,y:-1,z:0},min,max),2);assert(h.includes("moveOrbit390.yaw=cameraYaw"));assert(h.includes("screenDirection(dx,dy,movementYaw)"));assert(!h.includes("heading=angle141(heading,-cameraYaw,dt,22)"));assert(h.includes("dashQueue390={until:now+1250,roll:true,stopRun}"));assert(h.includes("dash384=Math.max(0,dash384-100/6)"));assert(h.includes("grid-template-columns:repeat(6,minmax(0,1fr))"));assert(h.includes("dashBar.classList.toggle('unready'"));assert(h.includes("climb390:'tree'"));assert(h.includes("climb390:'wall'"));assert(h.includes("jumpHeight42=Math.max(0,y-ground)"));assert(h.includes("!segment4(p,q)"));assert(vrm.includes("grabGoal390=gp&&mode!=='ride'"));assert(vrm.includes("hips.position.y-=.28*crouchWeight389"));for(const m of h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!m[1]&&m[2])new vm.Script(m[2]);new vm.Script(vrm);console.log('R10: six charges, ray bounds, free orbit, queued rolls, climb and low crouch source contracts PASS');

const step391=fn('footStep391'),ease391=fn('easeTravel391');const drive=()=>({x:0,z:0,dx:0,dz:0});let results=[];for(const hz of [30,60,90,120,200]){const d=drive();let distance=0;for(let i=0;i<hz;i++){step391(d,3.8,0,1000/hz);distance+=d.dx;assert(d.x>=0&&d.x<=3.8);}assert(Math.abs(d.x-3.8)<.001);results.push(distance);let brake=0;for(let i=0;i<hz;i++){step391(d,0,0,1000/hz);brake+=d.dx;}assert(d.x===0);assert(brake>0&&brake<.17);step391(d,-1.65,0,1000/hz);assert(d.x<0); }assert(Math.max(...results)-Math.min(...results)<.000001);assert.equal(ease391(0),0);assert.equal(ease391(1),1);assert.equal(ease391(.5),.5);let prior=0;for(let i=0;i<=100;i++){const e=ease391(i/100);assert(e>=prior&&e<=1);prior=e;}assert(h.includes("if(actionLocked320)footDrive391.x=footDrive391.z=0"));assert(h.includes("climbSpeed391:climb390?.speed||0"));assert(vrm.includes("state.cycle=((state.cycle||0)+sec*8*stepSpeed)"));assert(vrm.includes("!grappleAir408&&crouchWeight389<.05"));console.log('R11: 30/60/90/120/200 Hz acceleration consistency, braking distance, direction reversal, easing and animation integration PASS');

const gm=require('../assets/vrm-character.js').grappleMotion407;
for(const hz of [15,30,60,90,120])for(const slope of [-1,0,1])for(const arrival of ['land','grab']){
 const state={};let last=null,max=0;
 for(const [phase,duration] of [['cast',.18],['pull',1.4],[arrival,.42],...(arrival==='grab'?[['climb',.7]]:[])]){
 const n=Math.ceil(duration*hz);for(let i=0;i<=n;i++){gm(state,{phase,progress:i/n,speed407:Math.sin(Math.PI*i/n),slope407:slope},1/hz,phase==='climb'?2:0);if(last)max=Math.max(max,...state.pose.map((x,j)=>Math.abs(x-last[j])));last=state.pose.slice();}}
 assert(state.pose.every(Number.isFinite));assert(max<.72);assert(state.weight>.95);const lastPose=state.pose.slice();for(let i=0;i<hz;i++)gm(state,null,1/hz);assert(state.weight<.001);assert.deepEqual(state.pose,lastPose);
}
const speed407=fn('hookSpeed407'),arc407=fn('hookArc407');assert.equal(speed407(0),0);assert.equal(speed407(1),0);assert.equal(arc407(0,18),0);assert(Math.abs(arc407(1,18))<1e-10);console.log('R15.3: 30 grapple pose profiles, smooth arc and phase release PASS');

const sag=fn('hookRopeSag408');for(const length of [.05,1,8,18])for(const cast of [true,false])for(const p of [0,.25,.5,.75,1]){assert.equal(sag(0,length,cast,p),0);assert.equal(sag(1,length,cast,p),0);assert(sag(.5,length,cast,p)>=0&&sag(.5,length,cast,p)<=.42);assert(sag(.5,length,cast,p)>=sag(.5,length,cast,1));}
const aimState={};for(let i=0;i<30;i++)gm(aimState,{phase:'aim',progress:1},1/60);assert(aimState.weight>.95);assert.equal(aimState.phase,'aim');gm(aimState,{phase:'cast',progress:0},1/60);assert(aimState.pose.every(Number.isFinite));
assert(h.includes("if(hookKey405===null||!hookAim389){hookMarker405.hidden=true;return;}"));
assert(h.includes("if(!on){hookKey405=null;hookMarker405.hidden=true;}"));
assert(h.includes("hookGear408.userData.muzzle.getWorldPosition(v.muzzle)"));
assert(h.includes("hookHead408.quaternion.setFromUnitVectors(v.axis,v.dir)"));
assert(h.includes("const rings=17,sides=6"));
console.log('R15.4: Q-only marker contract, aim pose, cable sag bounds and fixed mesh budget PASS');

const choice410=fn('climbChoice410'),step410=fn('climbStep410'),rescue410=fn('frameRescue410');
const tree410={x:1.1,z:0,r:.5},opposite410={x:-1.1,z:0,r:.5};
assert.equal(choice410({x:0,z:0},{x:1,z:0},[tree410,opposite410],.3),tree410);
assert.equal(choice410({x:0,z:0},{x:0,z:1},[tree410],.3),null);
assert.equal(choice410({x:-5,z:0},{x:1,z:0},[tree410],.3),null);
assert.equal(choice410({x:.8,z:0},{x:1,z:0},[tree410],.3),null);
for(const hz of [20,30,60,90,120]){let speed=0,dist=0;for(let i=0;i<hz;i++){const q=step410(speed,1,1000/hz);speed=q.speed;dist+=q.delta;}assert(speed>3.1&&speed<=3.15);assert(dist>2.7&&dist<3.15);for(let i=0;i<hz;i++)speed=step410(speed,0,1000/hz).speed;assert(speed<.001);for(let i=0;i<hz;i++)speed=step410(speed,-1,1000/hz).speed;assert(speed< -2.39&&speed>=-2.4);}
const rescueState410={};assert.equal(rescue410(rescueState410,0),true);assert.equal(rescue410(rescueState410,1000),true);assert.equal(rescue410(rescueState410,2000),false);assert.equal(rescue410(rescueState410,33000),true);
const flow410=require('../assets/vrm-character.js').actionFlow410;
for(const hz of [20,30,60,120])for(const kind of ['strike','spin','fire','ice','storm','ultimate']){const st={};for(let i=0;i<=hz;i++){const v=flow410(st,{kind,progress:i/hz,impact:.5,weapon:'sword'},1/hz);assert(v.every(x=>Number.isFinite(x)&&Math.abs(x)<.25));}for(let i=0;i<hz;i++)flow410(st,null,1/hz);assert(st.v.every(x=>Math.abs(x)<.001));}
assert(h.includes("iterations410++<24"));assert(h.includes("trackSteps410++<24"));assert(h.includes("now-stability410.lastCallback>2200"));assert(h.includes("leaveClimb410(performance.now(),true)"));
console.log('R15.6: climb proximity/direction, 5 refresh rates, retry budget and 24 skill flow profiles PASS');

 // Execute the real shared movement function WITHOUT the inner 3D scope.
 const movementStart41061=h.indexOf('function updatePlayer('),movementEnd41061=h.indexOf('\nfunction bindDirectionButton',movementStart41061);
 const movementCode41061=h.slice(movementStart41061,movementEnd41061);
 assert(!/combatAvailable292|mouseLocked383/.test(movementCode41061));
 const movementRun41061=new Function('footStep391',movementCode41061+`
 let pvpEnabled370=false,onlineUser=null,onboardingPending351=false,buildApi47=null,window={},document={querySelector:()=>null},keys=new Set(),heldDirections=new Map(),riding53=false,bike80=false,motor88=false,car90=false,crouch389=false,sprint=false,actionSprint389=false,nextPhysics=true,cameraYaw=0,moveOrbit390={key:'',yaw:0},keyboardWalking=false,footDrive391={x:0,z:0},waypoints=[],player={x:490,y:575},target={...player};
 function mobileMove73(){return null}function stopMovement(){keys.clear()}function cancelRoute72(){}function boundPosition(x,y){return {x,y}}function resolveStep4(old,next){return next}
 function screenDirection(dx,dy,a){let l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;return {x:dx*Math.cos(a)-dy*Math.sin(a),z:-dx*Math.sin(a)-dy*Math.cos(a)}}
 updatePlayer();const idle={...player};keys.add('w');for(let i=0;i<60;i++)updatePlayer(1000/60);const straight={...player};cameraYaw=Math.PI/2;for(let i=0;i<60;i++)updatePlayer(1000/60);const fixed={...player};for(let i=0;i<60;i++)updatePlayer(1000/60,true);const relative={...player};keys.clear();for(let i=0;i<60;i++)updatePlayer(1000/60,true);return {idle,straight,fixed,relative,final:{...player},speed:Math.hypot(footDrive391.x,footDrive391.z)};
 `)(fn('footStep391'));
 assert.deepEqual(movementRun41061.idle,{x:490,y:575});
 assert(movementRun41061.straight.y>575&&Math.abs(movementRun41061.straight.x-490)<.001);
 assert(Math.abs(movementRun41061.fixed.x-490)<.001);
 assert(movementRun41061.relative.x>movementRun41061.fixed.x+20);
 assert(movementRun41061.speed<.035);
 assert(h.includes('updatePlayer(step,mouseLocked383&&combatAvailable292())'));
 console.log('R15.6.1: real movement execution in isolated outer scope, first idle frame, camera rotation, and release PASS');
