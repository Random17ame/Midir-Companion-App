'use strict';
const assert=require('node:assert/strict');
require('../Companion Files/content-movement.js');
require('../Companion Files/content-ddr.js');
const D=global.MIDIR_CONTENT_DDR,G=global.MIDIR_BRI_GUIDE;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),near=(a,b)=>assert(distance(a,b)<1e-6);
let demos=0,arrows=0;
for(const party of [1,2,3,4,5,6,7,8])for(const layout of ['clear','compact','standard'])for(const protection of [5,7,9])for(const primary of [0,1,2,3])for(const marchEnabled of [true,false]){
 const r=D.guidedRun({party,layout,protection,primary,marchEnabled},3,'demo'),slow=D.guidedRun(r.guide.selectedConfig,3,'slow');
 assert.equal(G.rate(r),1);assert.equal(G.rate(slow),.5);assert.equal(D.requirement(r),protection);assert.equal(D.requirement(slow)/G.rate(slow),protection*2);
 near(r.player,slow.player);const rock=D.rock(r.player.assigned),centers=D.sectionCenters(rock);
 let last=null;const axes=new Set();
 for(let i=0;i<1500&&!r.done;i++){
  D.guidePilot(r);const t=r.guide.trace;
  if(t&&t!==last){
   last=t;axes.add(t.axis);assert(centers.some(q=>distance(t.to,q)<1e-6),'centered dodge');
   const l=r.lines.find(l=>l.id===t.line);assert(l&&D.hit(l,t.from)&&!D.hit(l,t.to),'move out of actual threatening lane');
   assert(D.guideCopy(r).includes(t.axis==='x'?'Vertical Rush':'Horizontal Rush'));
   // The painted arrow tip must follow the actual destination under a rotated projection.
   const project=q=>({x:400-q.y,y:300+q.x*.62}),pts=[];
   const ctx={save(){},restore(){},beginPath(){},moveTo(){},lineTo(x,y){pts.push({x,y})},stroke(){},fill(){},closePath(){},measureText(){return {width:40}},fillRect(){},strokeRect(){},fillText(){}};
   D.paintGuide(ctx,r,project);assert(pts.length>=3);near(pts[0],project(t.to));arrows++;
  }
  D.step(r);
 }
 assert.deepEqual(axes,new Set(['x','y']));assert.equal(r.result,'cleared',JSON.stringify(r.guide.selectedConfig));demos++;
}
console.log('PASS '+demos+' DDR demonstrations with centered destinations and '+arrows+' correctly projected arrows');
