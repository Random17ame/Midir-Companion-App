const assert=require('node:assert/strict');
require('../Companion Files/content-movement.js');
const M=global.MIDIR_CONTENT_MOVEMENT;
let events={},deltas=[],captures=[];
const canvas={addEventListener:(name,fn)=>events[name]=fn,setPointerCapture:id=>captures.push(id)};
M.bindCameraDrag(canvas,d=>deltas.push(d));
const send=(name,x,button=2,buttons=2,pointerId=1)=>events[name]({clientX:x,button,buttons,pointerId,preventDefault(){}});
send('pointerdown',100,0,1);send('pointermove',140,0,1);assert.deepEqual(deltas,[]);
send('pointerdown',100);send('pointermove',140);assert.equal(deltas[0],.32);
send('pointermove',110);assert.equal(deltas[1],-.24);
send('pointermove',200,2,2,2);assert.equal(deltas.length,2);
send('pointermove',110);assert.equal(deltas.length,2);
send('pointerup',110);send('pointermove',200);assert.equal(deltas.length,2);
send('pointerdown',150);send('pointermove',175,2,0);send('pointermove',200);assert.equal(deltas.length,2);
for(const type of ['pointercancel','lostpointercapture']){send('pointerdown',150);send(type,150);send('pointermove',200);assert.equal(deltas.length,2);}
assert(captures.length===4);
const fs=require('node:fs');for(const file of ['content-rush.js','content-ddr.js'])assert.match(fs.readFileSync(require('node:path').join(__dirname,'../Companion Files',file),'utf8'),/M\.bindCameraDrag\([^,]+,rotate\)/);
console.log('PASS shared Gate 2 right-drag direction, pointer isolation, left click, release/cancel and both mode bindings');
