const assert=require('node:assert/strict');
global.document={currentScript:{src:'https://example.invalid/Companion%20Files/content-brontanas.js'}};
let images=[];global.Image=class {constructor(){this.complete=true;this.naturalWidth=512;images.push(this);}decode(){return Promise.resolve();}};
require('../Companion Files/content-brontanas.js');const A=global.MIDIR_BRONTANAS_ART;
A.preload();A.preload();assert.equal(images.length,14);assert.equal(new Set(images.map(x=>x.src)).size,14);
let calls=[];let ctx={save(){},translate(...a){calls.push(['translate',...a]);},scale(...a){calls.push(['scale',...a]);},drawImage(...a){calls.push(['draw',...a]);},restore(){}};
for(const [pose,t,want] of [['idle',0,'idle'],['rear',.5,'rear'],['stomp',.1,'stomp'],['scratch',.3,'scratch'],['breath',.3,'breath'],['run',.2,'gallop-2']]){assert(A.paint(ctx,100,200,2,-1,pose,t));const c=calls.find(x=>x[0]==='draw');assert(c[1].src.endsWith('/'+want+'.png'));assert.deepEqual(c.slice(2),[-94,-(188*1.12)*466/512,188,188*1.12]);assert.deepEqual(calls.find(x=>x[0]==='scale'),['scale',-1,1]);calls=[];}
assert.equal(new Set(Array.from({length:8},(_,i)=>A.frame('gallop',(i+.1)/14))).size,8);
console.log('PASS shared preloading, all six poses, eight gallop frames, facing, common pivot and sprite sizing');
