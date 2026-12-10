'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'../Companion Files/ek-pig-pursuit.js'),'utf8').replace('window.MIDIR_PIG={','window.pigTest={updateBalance,nextBalanceDirection,balanceCue,riderLean,balanceDirections};window.MIDIR_PIG={');
const sandbox={window:{addEventListener(){}},document:{addEventListener(){}},localStorage:{getItem(){return null}},console};vm.createContext(sandbox);vm.runInContext(source,sandbox);const {updateBalance,balanceCue,riderLean,balanceDirections}=sandbox.window.pigTest;
const make=(hard=false,i=0)=>({hard,speed:hard?260:135,balanceDirection:i,balancePressure:0,balanceRest:0,balance:1,offsetX:0,offsetY:0,shield:5,invuln:2});
for(const hard of [false,true]){
 for(let i=0;i<(hard?8:4);i++){
  const g=make(hard,i),d=balanceDirections[i];
  for(let n=0;n<25;n++)assert(!updateBalance(g,.02,0,0));
  assert(g.balancePressure>0);assert.equal(balanceCue(g).key,d.key);
  const initial=g.balancePressure;
  updateBalance(g,.1,d.x,d.y);assert(g.balancePressure>initial,'wrong direction should increase lean');
  for(let n=0;n<100&&g.balanceRest===0;n++)assert(!updateBalance(g,.02,-d.x,-d.y));
  assert.equal(g.balancePressure,0);assert.equal(balanceCue(g),null);
  for(let n=0;n<31;n++)updateBalance(g,.02,0,0);
  assert.notEqual(g.balanceDirection,i,'next direction must differ');
 }
 for(const pattern of ['circle','eight','stationary']){
  const g=make(hard,0);let fallen=false;
  for(let i=0;i<250;i++){const t=i*.02;g.heading=t*4;g.x=pattern==='stationary'?0:Math.cos(t*4)*100;g.y=pattern==='stationary'?0:Math.sin(t*(pattern==='eight'?8:4))*100;if(updateBalance(g,.02,0,0)){fallen=true;break;}}
  assert(fallen,pattern+' failed to cause fall');assert.equal(g.balance,0);
 }
 // A player following the cue can survive indefinitely in this isolated model.
 const g=make(hard,0);for(let n=0;n<3000;n++){const d=balanceCue(g);assert(!updateBalance(g,.02,d?-d.x:0,d?-d.y:0));}
}
// Transform screen vector to pig-local frame and back; saddle origin is invariant.
for(const heading of [0,Math.PI/2,Math.PI,-Math.PI/2,.71])for(const [x,y] of [[80,0],[0,80],[-80,0],[40,-40]]){const l=riderLean(heading,x,y),a=heading+Math.PI/2,c=Math.cos(a),s=Math.sin(a);assert(Math.abs((l.side*c-l.fore*s)*100-x)<1e-8);assert(Math.abs((l.side*s+l.fore*c)*100-y)<1e-8);}
console.log('PASS Pig Pursuit: all normal/hard cues, wrong/correct input, changing challenges, circles/eights/stationary fall through shield state, guided survival, screen-local lean conversion');
