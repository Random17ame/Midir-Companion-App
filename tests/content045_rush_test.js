const assert=require('node:assert/strict');
require('../Companion Files/content-movement.js');
require('../Companion Files/content-rush.js');
const R=global.MIDIR_CONTENT_RUSH;
const TAU=Math.PI*2;
function near(a,b,eps=1e-6){assert(Math.abs(a-b)<=eps,`${a} !~= ${b}`);}
function polar(a,r){return {x:Math.cos(a)*r,y:Math.sin(a)*r};}

// Basic run construction and HP countdown into the first mechanic.
let run=R.makeRun({difficulty:'normal',party:4,guided:true,strategy:'standard',zoom:1.18,pitch:.76,camera:'center'});
assert.equal(run.phase.label,'90%');
assert.equal(run.stage,'waiting');
R.step(run,8.1);assert.equal(run.hp,100);assert(!run.boss.visible);
Object.assign(run.player,{x:0,y:100});R.step(run,.1);assert.equal(run.stage,'prep');assert(run.boss.visible);
R.step(run,20.1);
assert.equal(run.phase.label,'90%');
assert.equal(run.stage,'mechanic');
assert(run.stackLocked!==null,'stack angle locked when rush starts');

// Diagonal rushes preserve NESW cardinal lanes for 50%.
run=R.makeRun({difficulty:'normal',party:4,guided:true,strategy:'compact',zoom:1.18,pitch:.76,camera:'center'});
R.spawnRush(run,-Math.PI*3/4,0);
assert.deepEqual(run.metrics.cardinals,{north:true,east:true,south:true,west:true});
R.spawnRush(run,Math.PI/2,1);
assert.equal(run.metrics.cardinals.south,false);
assert.equal(run.metrics.preserved,false);

// Breath targeting appears on 40% and respects its lane geometry.
run=R.makeRun({difficulty:'veteran',party:4,guided:false,strategy:'standard',zoom:1.18,pitch:.76,camera:'center'});
R.setupPhase(run,3); // 40%
assert.equal(run.phase.label,'40%');
R.handleMechanicEvent(run,{type:'center-land'});
R.handleMechanicEvent(run,{type:'breath-lock'});
assert(run.breath,'40% phase creates breath targeting');
const inside={x:200,y:0};
run.breath.angle=0;
assert.equal(R.breathContains(run,inside,true),true);
assert.equal(R.breathContains(run,{x:200,y:400},true),false);

// Final breath tick is lethal when you remain in the lane.
run.player.x=200; run.player.y=0; run.player.alive=true; run.done=false; run.result=null;
R.handleMechanicEvent(run,{type:'breath-tick',tick:3});
assert.equal(run.player.alive,false);
assert.equal(run.done,true);
assert.equal(run.result,'failed');

console.log('PASS content045_rush_test');
