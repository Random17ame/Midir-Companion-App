'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
require('../Companion Files/content-movement.js');
require('../Companion Files/content-rush.js');
const R=global.MIDIR_CONTENT_RUSH,G=global.MIDIR_BRI_GUIDE;
function hostDouble(){
 const el={hidden:true,dataset:{},setAttribute(){},removeAttribute(){},set innerHTML(s){this.html=s;this.writes=(this.writes||0)+1;}};
 return {el,host:{querySelector(){return el;}}};
}
const ids=['position','rush','protection','green','red'];
let demos=0;
for(const difficulty of ['normal','veteran','hs'])for(const party of [2,4,8]){
 const r=R.guidedRun({difficulty,party,hsDifficulty:'realistic'},18,'demo'),{el,host}=hostDouble();
 const first=R.guideOverview(r),text=R.guideCopy(r);assert.equal(G.rate(r),1);
 assert.deepEqual(first.rows.map(o=>o.id),ids);assert.equal(first.tip.id,'position');
 G.sync(host,'rush',r,text,first);assert.equal(el.writes,1);assert(!el.html.includes('Pause to read'));assert(el.html.includes('guide:tip-back'));assert(el.html.includes('guide:tip-next'));assert(!el.html.includes('guide:tip-resume'));assert(el.html.includes('data-rush="guide:slow"'));
 const elapsed=r.elapsed,goal=r.clickTarget;
 G.navigateTip(r,first,1,()=>R.buildTipScenes(r));assert(r.paused);
 const review=G.reviewScene(r);assert.notEqual(review,r);assert(review.rushes.some(q=>q.telegraph));assert(review.elapsed>0);assert.equal(r.elapsed,elapsed);assert.equal(r.clickTarget,goal);
 G.sync(host,'rush',r,text,R.guideOverview(r));assert(el.html.includes('guide:tip-resume'));assert(!el.html.includes(first.rows[0].text));
 for(let i=2;i<5;i++){G.navigateTip(r,R.guideOverview(r),1,()=>{throw Error('checkpoints should be cached')});assert.equal(G.reviewTip(r),ids[i]);assert.notEqual(G.reviewScene(r),r);}
 assert(G.reviewScene(r).party.some(p=>!p.alive&&p.demoFailure==='missed-jump'));
 G.navigateTip(r,R.guideOverview(r),-1,()=>{});const green=G.reviewScene(r);assert(green.hazards.some(h=>R.hazardState(green,h)==='green'));if(party>=4)assert(green.party.some(p=>p.alive&&p.crystallized));
 R.step(r,8);assert.equal(r.elapsed,elapsed);G.resumeTip(r);assert.equal(G.reviewScene(r),r);assert(!r.paused);
 const shown=new Set();
 for(let i=0;i<3600&&!r.done;i++){
  R.guidePilot(r);const tree=R.guideOverview(r);assert.deepEqual(tree.rows,first.rows);assert.equal(R.guideCopy(r),text);
  shown.add(tree.tip.id);G.sync(host,'rush',r,text,tree);assert.equal(el.dataset.guideActive,tree.tip.id);
  assert.equal((el.html.match(/data-guide-step=/g)||[]).length,1);
  R.step(r,1/60);
 }
 assert.deepEqual([...shown],ids);assert.equal(r.result,'cleared');assert.equal(r.metrics.completed,2);assert.equal(r.guide.jumps.length,6);demos++;
}
for(const difficulty of ['normal','veteran','hs']){
 const slow=R.guidedRun({difficulty,party:4},18,'slow'),full=R.guidedRun({difficulty,party:4},18,'full');
 assert.equal(G.rate(slow),.5);assert.equal(G.rate(full),1);assert.deepEqual(R.guideOverview(slow).rows,R.guideOverview(full).rows);
 const {el,host}=hostDouble();G.sync(host,'rush',slow,R.guideCopy(slow),R.guideOverview(slow));assert(el.html.includes('guide:tip-next'));assert(!el.html.includes('data-rush="guide:slow"'));
 slow.guide.stage='handoff';assert.equal(R.guideOverview(slow),null);G.sync(host,'rush',slow,R.guideCopy(slow),R.guideOverview(slow));assert(!el.html.includes('guide:tip-next'));assert(el.html.includes('Begin slow practice'));
}
const src=fs.readFileSync(__dirname+'/../Companion Files/content-rush.js','utf8');
assert(src.includes("${G.markup('rush')}<div class=\"bri-arena-slot\"><div class=\"pizza-arena\">"));
assert(src.includes("querySelector('.pizza-actionbar [data-rush=\"pause\"]')"));
console.log('PASS '+demos+' Rush demonstrations: ordered one-tip dialogue, frozen checkpoint navigation, crystallization/death highlights, unchanged cadence and practice speeds');
