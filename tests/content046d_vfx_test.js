const assert=require('node:assert/strict');
require('../Companion Files/content-brontanas.js');const V=global.MIDIR_BRONTANAS_VFX;
const rgb=p=>V.tellStyle(p).fill.match(/[\d.]+/g).map(Number);
for(const p of [0,.15]){const [r,g,b]=rgb(p);assert(r>g&&r>b);}
for(const p of [.4,.5,.6]){const [r,g,b]=rgb(p);assert(g>r&&g>b);}
for(const p of [.86,1]){const [r,g,b]=rgb(p);assert(r>g&&g>b);}
assert(rgb(1)[3]>rgb(.5)[3]);assert(V.tellStyle(1).edgeWidth>V.tellStyle(0).edgeWidth);
const calls=[];const ctx={canvas:{width:850,height:540},save(){},restore(){},beginPath(){},moveTo(x,y){calls.push([x,y]);},lineTo(x,y){calls.push([x,y]);},closePath(){},clip(){},stroke(){},fillRect(){}};
const pts=[{x:0,y:0},{x:100,y:0},{x:100,y:20},{x:0,y:20}];
for(const p of [0,.5,.99]){calls.length=0;V.lane(ctx,p=>p,pts,p);assert(calls.every(([x,y])=>x>=0&&x<=100&&y>=0&&y<=20));assert.equal(ctx.fillStyle,V.tellStyle(p).fill);}
V.lane(ctx,p=>p,pts,1,true,.5);assert(calls.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)));
console.log('PASS red/teal/amber-red cue, increasing edge intensity, exact lane bounds and impact drawing');
