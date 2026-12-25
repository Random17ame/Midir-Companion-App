'use strict';
const assert=require('node:assert/strict');
require('../Companion Files/content-movement.js');
require('../Companion Files/content-ddr.js');
const D=global.MIDIR_CONTENT_DDR,G=global.MIDIR_BRI_GUIDE;
const cell=(r,p)=>D.worldCell(D.rock(r.player.assigned),p);
const same=(a,b)=>a.x===b.x&&a.y===b.y;
function fixture(from,home,axis='x',block=[]){
 const r=D.guidedRun({party:4,layout:'clear'},7,'slow'),k=D.rock(r.player.assigned);
 const point=c=>D.sectionCenters(k).find(p=>same(cell(r,p),c));
 Object.assign(r.player,point(from));r.guide.start={...point(home)};
 D.newLine(r,{axis,target:r.player,spawn:r.phaseTime});
 for(const coord of block)D.newLine(r,{axis,target:r.player,coord:k[axis]+coord*2*D.T.rockRadius/3,spawn:r.phaseTime});
 return r;
}
const a={x:-1,y:-1},b={x:1,y:-1},top={x:0,y:-1},middle={x:0,y:0};
for(const home of [a,b]){
 const r=fixture(top,home),opts=D.guideOptions(r);
 assert.equal(opts.length,2);assert(opts[0].towardHome&&opts[0].returnHome);assert.deepEqual(cell(r,opts[0].p),home);
 // If only one direction is safe, take it, not a preference for home.
 const forced=fixture(top,home,'x',[home.x]),one=D.guideOptions(forced);
 assert.equal(one.length,1);assert(!one[0].towardHome&&!one[0].returnHome);assert.equal(cell(forced,one[0].p).x,-home.x);
 const forcedHome=fixture(top,home,'x',[-home.x]),onlyHome=D.guideOptions(forcedHome);
 assert.equal(onlyHome.length,1);assert(!onlyHome[0].towardHome&&!onlyHome[0].returnHome);assert.deepEqual(cell(forcedHome,onlyHome[0].p),home);
}
// Both safe: prefer the nearer starting square even when neither destination is home.
for(const home of [a,b,{x:-1,y:1},{x:1,y:1}]){
 for(const axis of ['x','y']){
  const r=fixture(middle,home,axis),opts=D.guideOptions(r);assert.equal(opts.length,2);
  assert(opts[0].towardHome&&!opts[0].returnHome);
  assert.equal(cell(r,opts[0].p)[axis],home[axis]);
 }
}
// Equally close: either direction is valid, with no home preference.
for(const axis of ['x','y']){
 const home=axis==='x'?top:{x:-1,y:0},r=fixture(middle,home,axis),opts=D.guideOptions(r);
 assert.equal(opts.length,2);assert(opts.every(o=>!o.towardHome&&!o.returnHome));
}
assert.equal(D.guideOptions(fixture(top,a,'x',[-1,1])).length,0,'no diagonal or two-cell fallback');
let runs=0,returns=0,closer=0;
for(const party of [4,5,6,7,8])for(const layout of ['clear','standard','compact'])for(const primary of [0,1,2,3])for(const seed of [1,3,8,12]){
 const r=D.guidedRun({party,layout,primary},seed,'demo'),home=cell(r,r.guide.start);let last=null;
 const el={hidden:true,dataset:{},setAttribute(){},removeAttribute(){},set innerHTML(x){this.html=x;this.writes=(this.writes||0)+1;}},host={querySelector(){return el;}};
 const initial=D.guideOverview(r).rows,branches=new Set(),shown=new Set();assert(!initial.some(row=>/If equal|either/i.test(row.text)));
 for(let i=0;i<1500&&!r.done;i++){
  const available=D.guideOptions(r);D.guidePilot(r);const t=r.guide.trace;
  if(t&&t!==last){
   last=t;const from=cell(r,t.from),to=cell(r,t.to),cross=t.axis==='x'?'y':'x';
   assert.equal(Math.abs(from[t.axis]-to[t.axis]),1);assert.equal(from[cross],to[cross]);assert(available.some(o=>same(cell(r,o.p),to)));
   const distance=q=>Math.abs(q.x-home.x)+Math.abs(q.y-home.y);
   const distances=available.map(o=>distance(cell(r,o.p)));
   if(available.length===2&&distances[0]!==distances[1]){
    assert.equal(distance(to),Math.min(...distances));assert(t.towardHome);
    if(same(to,home)){assert(t.returnHome);returns++;}else{assert(!t.returnHome);closer++;}
   }else assert(!t.towardHome&&!t.returnHome);
  }
  const tree=D.guideOverview(r);assert.deepEqual(tree.rows,initial);branches.add(tree.active);
  G.sync(host,'ddr',r,D.guideCopy(r),tree);shown.add(tree.tip.id);assert.equal(el.dataset.guideActive,tree.tip.id);assert.equal((el.html.match(/data-guide-step=/g)||[]).length,1);
  D.step(r);
 }
 assert.equal(r.result,'cleared');assert.deepEqual(cell(r,last.to),home,'default example demonstrates a return to the starting square');
 assert(last.returnHome);assert.equal(r.guide.dodges,4);assert.deepEqual([...shown],['wait','dodge','choice','protected']);assert.equal(el.writes,4);assert.deepEqual(branches,new Set(['wait','dodge','choice','protected']));runs++;
}
const review=D.guidedRun({party:4,layout:'clear'},7,'demo'),initial=D.guideOverview(review);
G.navigateTip(review,initial,1,()=>D.buildTipScenes(review));assert(review.paused);assert.equal(G.reviewTip(review),'dodge');assert(G.reviewScene(review).lines.length);
const elapsed=review.elapsed;D.step(review);assert.equal(review.elapsed,elapsed);
G.navigateTip(review,D.guideOverview(review),1,()=>{throw Error('cached')});assert.equal(G.reviewTip(review),'choice');
G.navigateTip(review,D.guideOverview(review),1,()=>{throw Error('cached')});assert.equal(G.reviewTip(review),'protected');assert(D.protectedAt(G.reviewScene(review),G.reviewScene(review).player));
G.navigateTip(review,D.guideOverview(review),-1,()=>{});assert.equal(G.reviewTip(review),'choice');G.resumeTip(review);assert.equal(G.reviewScene(review),review);assert(!review.paused);
console.log('PASS 2x2 closer-to-home choice only when two safe adjacent directions, '+runs+' complete instructor paths, '+closer+' moves toward start, '+returns+' direct returns and ordered single-tip decision tree and paused review checkpoints');
