'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('../Companion Files/content-movement.js');require('../Companion Files/content-bastion.js');
const M=global.MIDIR_CONTENT_MOVEMENT,C=global.MIDIR_BASTION_CORE;
let time=0,cost=2,draws=0;const budget=M.createRenderBudget(true,{clock:()=>time,mobile:()=>true});
function paint(n,gap=1000/60,idle=false){for(let i=0;i<n;i++){time+=gap;budget.paint(time,()=>{time+=cost;draws++},idle)}}
paint(120);assert(draws>=115);assert.equal(budget.hz,60);assert.equal(budget.quality,1.25);
cost=18;paint(60);assert.equal(budget.quality,.8);assert.equal(budget.hz,30);
cost=2;paint(700);assert.equal(budget.quality,1.25);assert.equal(budget.hz,60);const before=draws;paint(60,1000/60,true);assert(draws-before<15);
budget.reset();assert.equal(budget.hz,60);
const desktop=M.createRenderBudget(true,{clock:()=>time,mobile:()=>false});let d=0;for(let i=0;i<20;i++)desktop.paint(i,()=>d++);assert.equal(d,20);
// Independent original collision implementation. Check open and closed gates; no approximation allowed.
const inside=(p,r,pad=0)=>Math.abs(p.x-r.x)<=r.w/2-pad&&Math.abs(p.y-r.y)<=r.h/2-pad;
function legacy(s,p,radius=3){const points=[p,{x:p.x+radius,y:p.y},{x:p.x-radius,y:p.y},{x:p.x,y:p.y+radius},{x:p.x,y:p.y-radius}];return points.every(q=>s.geo.all.some(r=>inside(q,r)))&&!s.geo.halls.some(e=>!C.open(s,e)&&inside(p,e.gate,-radius));}
let seed=20261226,random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
let checks=0;
for(let floor=1;floor<=10;floor++){
 const s=C.makeRun(floor,'ag');for(const allOpen of [false,true]){
  if(allOpen){for(const e of s.geo.halls){if(e.kind==='combat')s.enc[e.a].remaining=0;else s.solved.add(e.puzzle);}}
  for(const r of s.geo.all){for(let n=0;n<40;n++){const p={x:r.x+(random()-.5)*(r.w+20),y:r.y+(random()-.5)*(r.h+20)};for(const rad of [0,3,8,11]){assert.equal(C.walkable(s,p,rad),legacy(s,p,rad));checks++;}}}
  for(const e of s.geo.halls)for(const rad of [0,3,8,11])for(const dx of [-e.gate.w/2-rad,0,e.gate.w/2+rad]){const pt={x:e.gate.x+dx,y:e.gate.y};assert.equal(C.walkable(s,pt,rad),legacy(s,pt,rad));checks++;}
 }
}
// Compare conservative culling on the actual draw routine using a canvas double.
const source=fs.readFileSync(__dirname+'/../Companion Files/content-bastion.js','utf8'),sb={console,matchMedia:()=>({matches:true}),devicePixelRatio:3};vm.createContext(sb);vm.runInContext(source.replace('g.MIDIR_BASTION={','g.drawing=draw;g.MIDIR_BASTION={'),sb);
const run=sb.MIDIR_BASTION_CORE.makeRun(10,'ag');let calls=0;
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{calls++}),set:(o,k,v)=>(o[k]=v,true)});
const cv={width:0,height:0,getBoundingClientRect:()=>({width:390,height:550})};sb.drawing(ctx,cv,run,1);assert.equal(cv.width,390);assert.equal(cv.height,550);const baseline=calls;
for(let i=0;i<150;i++)run.effects.push({x:10000+i,y:10000,life:.4,max:.4,color:'#ff3333',radius:10,text:'10'});
calls=0;sb.drawing(ctx,cv,run,.8);assert.equal(cv.width,312);assert.equal(cv.height,440);assert.equal(calls,baseline,'offscreen effects should issue no draw calls');
run.effects.push({x:run.player.x,y:run.player.y,life:.4,max:.4,color:'#ff3333',radius:10,text:'10'});calls=0;sb.drawing(ctx,cv,run);assert(calls>baseline,'visible effect retained');
const css=fs.readFileSync(__dirname+'/../Companion Files/styles.css','utf8'),bri=fs.readFileSync(__dirname+'/../Companion Files/vertrag-survival.css','utf8');
assert(css.includes('grid-template-columns:var(--left-rail) minmax(0,1fr) var(--right-rail)'));
assert(css.includes('height:100vh;height:100dvh;min-height:0'));assert(bri.includes('width:min(100cqw,157.4074cqh)'));assert(bri.includes('container-type:size'));
for(const game of ['content-pizza','content-rush','content-ddr','content-gate3','vertrag-survival']){const text=fs.readFileSync(__dirname+'/../Companion Files/'+game+'.js','utf8');assert(text.includes('bri-arena-slot'),game);assert(text.includes('renderBudget.paint(now,draw)'),game);}
console.log('PASS adaptive 60/30 fps pacing, resolution reduction/recovery, idle budget, desktop bypass, '+checks+' collision equivalence checks, visible/offscreen effects and explicit arena tracks');
